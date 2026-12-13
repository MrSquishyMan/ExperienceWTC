// CPU side of the light engine: everything that is built once (or when the static world changes) and handed to the tracer.
//  - the lightmap atlas: one chart per built face of every static solid, texel by texel
//  - the BVH over static solids (binned SAH)
//  - the light grid: per cell, the emitters that can reach it at all
//  - one packed scene buffer (array of vec4<u32>) read by the GPU kernel and by the CPU kernel alike
import type { V3 } from '../core/math';
import { lum } from '../core/math';
import { solidAABB, toLocal, type World, type Solid } from '../world/world';
import { solidFace, type CutFace } from '../world/cutgeom';

export const MAX_DYN = 64;
export const FLAG_OCC = 1, FLAG_GLASS = 2, FLAG_DYN = 4;
export const NO_FACE = 0xffffffff;
/** irradiance below this (fc) can never be seen (display range ~0.01 fc .. 10,000 fc): an emitter is not listed in a cell it cannot light above it */
export const EPS_E = 1e-3;

/** face index k: axis = k>>1, sign = k&1 ? -1 : +1;  chart axes (u, v) per axis */
export const FACE_UV: readonly (readonly [number, number])[] = [[2, 1], [0, 2], [0, 1]];

export interface MatLight { albedo: V3; trans: V3 }

/**
 * A chart: a face's texels.  v2.1.15: coplanar faces square to the world's axes that touch share one chart (a plane group: a
 * floor of many pieces, a wall of many courses), so their light is filtered and interpolated as one surface, without seams.  The
 * group's chart belongs to a virtual box (`solid` >= the world's solids; identity basis; not an occluder) whose face is the
 * group's rectangle; its `plane` gives that rectangle.  A member face's chart has `grp` (the group chart's index): its texels are
 * the group's, its texBase the group's (so 'has a chart' holds), and it carries no texels of its own.
 */
export interface Chart {
  solid: number; face: number; texBase: number; w: number; h: number; ax: number; ay: number;
  grp?: number; plane?: { A: number; sg: number; u0: number; v0: number; u1: number; v1: number };
}
/** a plane group (v2.1.15): its world axis A and side sg, the plane's coordinate, its rectangle on the other two axes, its texels */
interface PlaneGroup { A: number; sg: number; c: number; u0: number; v0: number; u1: number; v1: number; W: number; H: number; members: [number, number][] }

export interface LightScene {
  buf: Uint32Array;              // packed scene (vec4 granularity)
  texFace: Uint32Array;          // per texel: its face record (high bit: invalid, set by validation)
  dynTex: [number, number];      // texel range of the dynamic solids' charts
  off: { node: number; prim: number; solid: number; face: number; mat: number; em: number; cellW: number; listW: number; sky: number; cut: number };
  counts: { nodes: number; solids: number; emitters: number; portals: number; chartTex: number; probeTex: number; tex: number; dyn: number };
  grid: { min: V3; cell: number; dim: [number, number, number] };
  probe: { min: V3; spacing: number; dim: [number, number, number]; atlasY: number };
  atlas: { w: number; h: number; texel: number };
  charts: Chart[];               // by face record index (solid.faceBase + k); k 0..5 the box faces, 6 + j cut j
  /** v2.1.15: the plane groups' virtual boxes (solid ids world.solids.length + i): centre, half sizes; face records from vFaceBase */
  virt: { c: V3; h: V3; faceBase: number }[];
  cutFaces: Map<number, (CutFace | null)[]>;   // per cut solid: its faces (clipped box faces, cut faces), local
  faceBase: Int32Array;          // per solid: index of its first face record, -1 if none
  dynIds: number[];              // solid ids of the dynamic solids (in dyn buffer order)
  dynSlot: Map<number, number>;  // solid id -> dyn slot
  matIndex: Map<string, number>;
  sky: { on: boolean; sunOn: boolean; dir: V3; cosHalf: number; E: V3; w: number; h: number };
  stats: { buildMs: number; bvhLeaves: number };
}

export interface PrepareOpts { texel: number; atlasW: number; maxChart: number; maxAtlasH: number }

export function prepareLight(world: World, mats: Map<string, MatLight>, o: PrepareOpts): LightScene {
  const t0 = performance.now();
  const solids = world.solids;
  // ---------- materials
  const matIndex = new Map<string, number>(); const matList: MatLight[] = [];
  for (const s of solids) if (!matIndex.has(s.mat)) {
    const m = mats.get(s.mat); if (!m) throw new Error(`unknown material ${s.mat}`);
    matIndex.set(s.mat, matList.length); matList.push(m);
  }
  if (matList.length === 0) matList.push({ albedo: [0, 0, 0], trans: [0, 0, 0] });

  // ---------- charts (static solids only; dynamic ones are lit from the probes)
  let texel = o.texel;
  const cutFaces = new Map<number, (CutFace | null)[]>();
  for (const s of solids) if (s.cuts.length) { const fs: (CutFace | null)[] = []; for (let k = 0; k < 6 + s.cuts.length; k++) fs.push(solidFace(s.h, s.cuts, k)); cutFaces.set(s.id, fs); }
  let charts: Chart[] = [], faceBase = new Int32Array(solids.length).fill(-1), atlasH = 0, chartTex = 0, dynStart = -1;
  let virt: { c: V3; h: V3; faceBase: number }[] = [];
  for (let attempt = 0; attempt < 12; attempt++) {
    charts = []; faceBase.fill(-1); chartTex = 0; dynStart = -1; virt = [];
    const groups = planeGroups(solids, cutFaces, texel, o), member = new Map<number, number>();
    groups.forEach((g, gi) => { for (const [id, k] of g.members) member.set(id * 16 + k, gi); });
    const memberCharts: [number, number][] = [];   // [chart index, group index]
    const emitGroups = () => {
      groups.forEach(g => {
        const fb = charts.length, kv = g.A * 2 + (g.sg > 0 ? 0 : 1);
        const c: V3 = [0, 0, 0], h: V3 = [0, 0, 0], [UA, VA] = FACE_UV[g.A];
        c[g.A] = g.c - g.sg * 0.5; h[g.A] = 0.5;   // a 1 ft deep box behind the plane (its depth is never used)
        c[UA] = (g.u0 + g.u1) / 2; h[UA] = (g.u1 - g.u0) / 2; c[VA] = (g.v0 + g.v1) / 2; h[VA] = (g.v1 - g.v0) / 2;
        virt.push({ c, h, faceBase: fb });
        for (let k = 0; k < 6; k++) {
          if (k !== kv) { charts.push({ solid: solids.length + virt.length - 1, face: k, texBase: NO_FACE, w: 0, h: 0, ax: 0, ay: 0 }); continue; }
          charts.push({ solid: solids.length + virt.length - 1, face: k, texBase: chartTex, w: g.W, h: g.H, ax: 0, ay: 0, plane: { A: g.A, sg: g.sg, u0: g.u0, v0: g.v0, u1: g.u1, v1: g.v1 } });
          chartTex += g.W * g.H;
        }
      });
    };
    const order0 = [...solids.filter(s => !s.dynamic), ...solids.filter(s => s.dynamic)];   // dynamic charts last: one texel range to re-check when they move
    for (const s of order0) {
      if (!s.occluder || s.glass) continue;   // glass and non-occluding solids carry no chart (glass is drawn as glass)
      if (s.dynamic && dynStart < 0) { emitGroups(); dynStart = chartTex; }
      faceBase[s.id] = charts.length;
      const cf = s.cuts.length ? cutFaces.get(s.id)! : null;
      for (let k = 0; k < 6 + s.cuts.length; k++) {
        // a solid's own texel (coarse for plain ground, fine for small parts: a pipe sleeve's sector, a fillet), scaled with the atlas
        const tx = s.texel ? s.texel * (texel / o.texel) : texel;
        // at least 2 texels across a face wider than 1": a single texel at a face's centre may fall inside the part that meets it
        // (a flange's underside where the web joins it) and be invalid, leaving the whole face black
        const nmin = (e: number) => (e > 1 / 12 ? 2 : 1);
        let eu: number, ev: number, built: boolean;
        if (k < 6) {
          const [ua, va] = FACE_UV[k >> 1];
          built = ((s.faces >> k) & 1) === 1 && (!cf || cf[k] !== null);
          eu = 2 * s.h[ua]; ev = 2 * s.h[va];
        } else { const f = cf![k]; built = f !== null && ((s.faces >> k) & 1) === 1; eu = f ? f.u1 - f.u0 : 0; ev = f ? f.v1 - f.v0 : 0; }
        const w = built ? Math.min(o.maxChart, Math.max(nmin(eu), Math.ceil(eu / tx - 1e-6))) : 0;
        const h = built ? Math.min(o.maxChart, Math.max(nmin(ev), Math.ceil(ev / tx - 1e-6))) : 0;
        const gi = built && k < 6 ? member.get(s.id * 16 + k) : undefined;
        if (gi !== undefined) { memberCharts.push([charts.length, gi]); charts.push({ solid: s.id, face: k, texBase: NO_FACE, w, h, ax: 0, ay: 0 }); continue; }
        charts.push({ solid: s.id, face: k, texBase: built ? chartTex : NO_FACE, w, h, ax: 0, ay: 0 });
        if (built) chartTex += w * h;
      }
    }
    if (dynStart < 0) { emitGroups(); dynStart = chartTex; }
    // the members point at their group's chart
    for (const [ci, gi] of memberCharts) {
      const G = virt[gi], gc = G.faceBase + groups[gi].A * 2 + (groups[gi].sg > 0 ? 0 : 1);
      charts[ci].grp = gc; charts[ci].texBase = charts[gc].texBase;
    }
    // shelf packing, tallest first; 1 texel of gutter on every side
    const order = charts.filter(c => c.w > 0 && c.grp === undefined && c.texBase !== NO_FACE).sort((a, b) => b.h - a.h || b.w - a.w);
    let x = 0, y = 0, rowH = 0;
    for (const c of order) {
      const W = c.w + 2, H = c.h + 2;
      if (x + W > o.atlasW) { y += rowH; x = 0; rowH = 0; }
      c.ax = x + 1; c.ay = y + 1; x += W; rowH = Math.max(rowH, H);
    }
    atlasH = y + rowH;
    for (const c of charts) if (c.grp !== undefined) { c.ax = charts[c.grp].ax; c.ay = charts[c.grp].ay; }
    const probeRows = probeRowsFor(world, o.atlasW);
    if (atlasH + probeRows <= o.maxAtlasH) { atlasH += probeRows; break; }
    texel *= 1.3;
  }
  // ---------- probes (for dynamic solids)
  const pr = world.probes;
  const pdim: [number, number, number] = pr ? [0, 1, 2].map(k => Math.floor((pr.max[k] - pr.min[k]) / pr.spacing) + 1) as [number, number, number] : [0, 0, 0];
  const probeTex = pdim[0] * pdim[1] * pdim[2] * 6;
  const probeAtlasY = atlasH - Math.ceil(probeTex / o.atlasW);
  atlasH = Math.max(4, Math.ceil(atlasH / 4) * 4);

  // ---------- BVH over static occluders and glass
  const prims = solids.filter(s => !s.dynamic && (s.occluder || s.glass)).map(s => s.id);
  const { nodes, order: primOrder, leaves } = buildBVH(prims.map(id => solidAABB(solids[id])), prims);

  // ---------- dynamic solids
  const dynIds = solids.filter(s => s.dynamic).map(s => s.id);
  if (dynIds.length > MAX_DYN) throw new Error(`more than ${MAX_DYN} dynamic solids`);
  const dynSlot = new Map(dynIds.map((id, i) => [id, i]));
  if (charts.length >= 1 << 28) throw new Error('light: more than 2^28 charts (texFace keeps bits 28 - 31 for the sample point and validity)');
  const texFace = new Uint32Array(chartTex + probeTex);
  charts.forEach((c, i) => { if (c.texBase !== NO_FACE && c.grp === undefined) texFace.fill(i, c.texBase, c.texBase + c.w * c.h); });

  // ---------- portals: every pane of glass is sampled like a light, for what lies beyond it (sky, sunlit ground, a lit room)
  const portals: { c: V3; u: V3; v: V3; n: V3; area: number; L: V3 }[] = [];
  const skyAvg = world.sky ? skyAverage(world.sky.sky, world.sky.skyW, world.sky.skyH) : [0, 0, 0] as V3;
  for (const s of solids) if (s.glass && !s.dynamic) {
    const thin = s.h[0] <= s.h[1] && s.h[0] <= s.h[2] ? 0 : s.h[1] <= s.h[2] ? 1 : 2;
    const [ua, va] = FACE_UV[thin];
    const B = s.basis, rot = (v: V3): V3 => [B[0][0] * v[0] + B[1][0] * v[1] + B[2][0] * v[2], B[0][1] * v[0] + B[1][1] * v[1] + B[2][1] * v[2], B[0][2] * v[0] + B[1][2] * v[1] + B[2][2] * v[2]];
    const e = (i: number, m: number): V3 => { const r: V3 = [0, 0, 0]; r[i] = m; return r; };
    portals.push({ c: [...s.c] as V3, u: rot(e(ua, s.h[ua])), v: rot(e(va, s.h[va])), n: rot(e(thin, 1)), area: 4 * s.h[ua] * s.h[va], L: [Math.max(skyAvg[0], 3), Math.max(skyAvg[1], 3), Math.max(skyAvg[2], 3)] });   // a floor of 3 cd/ft² (a lit room) keeps interior glass sampled
  }
  const nEm = world.emitters.length, nLights = nEm + portals.length;

  // ---------- light grid
  const wb = world.bounds();
  const ext = Math.max(wb.max[0] - wb.min[0], wb.max[1] - wb.min[1], wb.max[2] - wb.min[2]);
  const cell = Math.max(4, ext / 48);
  const gmin: V3 = [wb.min[0] - 1, wb.min[1] - 1, wb.min[2] - 1];
  const gdim = [0, 1, 2].map(k => Math.max(1, Math.ceil((wb.max[k] - wb.min[k] + 2) / cell))) as [number, number, number];
  const cells: number[][] = Array.from({ length: gdim[0] * gdim[1] * gdim[2] }, () => []);
  const pcells: number[][] = Array.from({ length: gdim[0] * gdim[1] * gdim[2] }, () => []);
  const sources = [
    ...world.emitters.map(e => ({ id: e.id, c: e.c, u: e.u, v: e.v, n: e.n, I: e.lumens / Math.PI, two: false })),
    ...portals.map((q, k) => ({ id: nEm + k, c: q.c, u: q.u, v: q.v, n: q.n, I: lum(...q.L) * q.area, two: true })),
  ];
  for (const e of sources) {
    const Lum = e.I;           // = L·A (cd), luminous intensity normal to the face
    const r = Math.hypot(...e.u) + Math.hypot(...e.v);
    for (let z = 0; z < gdim[2]; z++) for (let y = 0; y < gdim[1]; y++) for (let x = 0; x < gdim[0]; x++) {
      const lo = [gmin[0] + x * cell, gmin[1] + y * cell, gmin[2] + z * cell], hi = [lo[0] + cell, lo[1] + cell, lo[2] + cell];
      // cell wholly behind the luminous face?
      let front = e.two;
      for (let k = 0; k < 8 && !front; k++) {
        const p = [k & 1 ? hi[0] : lo[0], k & 2 ? hi[1] : lo[1], k & 4 ? hi[2] : lo[2]];
        if ((p[0] - e.c[0]) * e.n[0] + (p[1] - e.c[1]) * e.n[1] + (p[2] - e.c[2]) * e.n[2] > -r) front = true;
      }
      if (!front) continue;
      let d2 = 0;
      for (let k = 0; k < 3; k++) { const q = Math.max(lo[k] - e.c[k], 0, e.c[k] - hi[k]); d2 += q * q; }
      const d = Math.max(0, Math.sqrt(d2) - r);
      if (Lum / Math.max(d * d, 1e-4) >= EPS_E) (e.two ? pcells : cells)[x + gdim[0] * (y + gdim[1] * z)].push(e.id);
    }
  }
  const listLen = cells.reduce((a, c) => a + c.length, 0) + pcells.reduce((a, c) => a + c.length, 0);

  // ---------- sky
  const sk = world.sky;
  const skyW = sk ? sk.skyW : 1, skyH = sk ? sk.skyH : 1;

  // ---------- pack
  const nNode = nodes.length / 8, nPrimV = Math.ceil(primOrder.length / 4), nSolid = solids.length + virt.length, nFace = charts.length;
  const nCellV = cells.length, nListV = Math.ceil(listLen / 4);   // a cell = [light start, count, portal start, count]
  let at = 0; const take = (n: number) => { const r = at; at += Math.max(1, n); return r; };
  const off = {
    node: take(nNode * 2), prim: take(nPrimV), solid: take(nSolid * 5), face: take(nFace), mat: take(matList.length * 2),
    em: take(nLights * 5), cellW: 0, listW: 0, sky: 0, cut: 0,
  };
  const nCut = solids.reduce((a, s) => a + s.cuts.length, 0); off.cut = take(nCut * 3);
  const cellV = take(nCellV), listV = take(nListV); off.sky = take(skyW * skyH);
  off.cellW = cellV * 4; off.listW = listV * 4;
  const buf = new Uint32Array(at * 4), f = new Float32Array(buf.buffer);
  buf.set(new Uint32Array(nodes.buffer), off.node * 4);
  buf.set(Uint32Array.from(primOrder), off.prim * 4);
  let cutAt = 0;
  for (const s of solids) {
    const b = (off.solid + s.id * 5) * 4, B = s.basis;
    f[b] = s.c[0]; f[b + 1] = s.c[1]; f[b + 2] = s.c[2]; buf[b + 3] = matIndex.get(s.mat)!;
    f[b + 4] = s.h[0]; f[b + 5] = s.h[1]; f[b + 6] = s.h[2]; buf[b + 7] = (s.occluder ? FLAG_OCC : 0) | (s.glass ? FLAG_GLASS : 0) | (s.dynamic ? FLAG_DYN : 0);
    f[b + 8] = B[0][0]; f[b + 9] = B[0][1]; f[b + 10] = B[0][2]; buf[b + 11] = faceBase[s.id] < 0 ? NO_FACE : faceBase[s.id];
    f[b + 12] = B[1][0]; f[b + 13] = B[1][1]; f[b + 14] = B[1][2];
    f[b + 16] = B[2][0]; f[b + 17] = B[2][1]; f[b + 18] = B[2][2];
    buf[b + 15] = s.cuts.length; buf[b + 19] = cutAt;
    s.cuts.forEach((c, j) => {   // a cut: [n, d], [u, u0], [u1, v0, v1, -]: its plane and its face's chart frame (v = n × u)
      const fr = cutFaces.get(s.id)![6 + j], q = (off.cut + (cutAt + j) * 3) * 4;
      f[q] = c[0]; f[q + 1] = c[1]; f[q + 2] = c[2]; f[q + 3] = c[3];
      if (fr) { f[q + 4] = fr.u[0]; f[q + 5] = fr.u[1]; f[q + 6] = fr.u[2]; f[q + 7] = fr.u0; f[q + 8] = fr.u1; f[q + 9] = fr.v0; f[q + 10] = fr.v1; }
    });
    cutAt += s.cuts.length;
  }
  virt.forEach((v, i) => {   // the plane groups' boxes: identity basis, no material use, not occluders, their own face records
    const b = (off.solid + (solids.length + i) * 5) * 4;
    f[b] = v.c[0]; f[b + 1] = v.c[1]; f[b + 2] = v.c[2]; buf[b + 3] = 0;
    f[b + 4] = v.h[0]; f[b + 5] = v.h[1]; f[b + 6] = v.h[2]; buf[b + 7] = 0;
    f[b + 8] = 1; buf[b + 11] = v.faceBase; f[b + 13] = 1; f[b + 18] = 1; buf[b + 15] = 0; buf[b + 19] = 0;
  });
  charts.forEach((c, i) => {
    const b = (off.face + i) * 4;
    const ds = dynSlot.get(c.solid);
    buf[b] = c.texBase; buf[b + 1] = c.w | (c.h << 16); buf[b + 2] = c.grp !== undefined ? (0x80000000 | c.grp) : (c.ax | (c.ay << 16)); buf[b + 3] = (ds !== undefined ? (0x80000000 | (ds << 4)) : (c.solid << 4)) | c.face;
  });
  matList.forEach((m, i) => {
    const b = (off.mat + i * 2) * 4;
    f[b] = m.albedo[0]; f[b + 1] = m.albedo[1]; f[b + 2] = m.albedo[2]; f[b + 4] = m.trans[0]; f[b + 5] = m.trans[1]; f[b + 6] = m.trans[2];
  });
  world.emitters.forEach((e, i) => {
    const b = (off.em + i * 5) * 4, L = e.lumens / (Math.PI * e.area);
    f[b] = e.c[0]; f[b + 1] = e.c[1]; f[b + 2] = e.c[2]; f[b + 3] = e.area;
    f[b + 4] = e.u[0]; f[b + 5] = e.u[1]; f[b + 6] = e.u[2];
    f[b + 8] = e.v[0]; f[b + 9] = e.v[1]; f[b + 10] = e.v[2];
    f[b + 12] = e.n[0]; f[b + 13] = e.n[1]; f[b + 14] = e.n[2];
    f[b + 16] = L * e.color[0]; f[b + 17] = L * e.color[1]; f[b + 18] = L * e.color[2]; f[b + 19] = L * lum(...e.color);
  });
  portals.forEach((q, k) => {
    const b = (off.em + (nEm + k) * 5) * 4;
    f[b] = q.c[0]; f[b + 1] = q.c[1]; f[b + 2] = q.c[2]; f[b + 3] = q.area;
    f[b + 4] = q.u[0]; f[b + 5] = q.u[1]; f[b + 6] = q.u[2]; f[b + 7] = 1;
    f[b + 8] = q.v[0]; f[b + 9] = q.v[1]; f[b + 10] = q.v[2];
    f[b + 12] = q.n[0]; f[b + 13] = q.n[1]; f[b + 14] = q.n[2];
    f[b + 16] = q.L[0]; f[b + 17] = q.L[1]; f[b + 18] = q.L[2]; f[b + 19] = lum(...q.L);
  });
  let li = 0;
  cells.forEach((c, i) => {
    buf[off.cellW + i * 4] = li; buf[off.cellW + i * 4 + 1] = c.length; for (const id of c) buf[off.listW + li++] = id;
    const pc = pcells[i]; buf[off.cellW + i * 4 + 2] = li; buf[off.cellW + i * 4 + 3] = pc.length; for (const id of pc) buf[off.listW + li++] = id;
  });
  if (sk) f.set(sk.sky, off.sky * 4);

  return {
    buf, off, texFace, dynTex: [dynStart, chartTex],
    counts: { nodes: nNode, solids: nSolid, emitters: world.emitters.length, portals: portals.length, chartTex, probeTex, tex: chartTex + probeTex, dyn: dynIds.length },
    grid: { min: gmin, cell, dim: gdim },
    probe: { min: pr ? [...pr.min] as V3 : [0, 0, 0], spacing: pr ? pr.spacing : 1, dim: pdim, atlasY: probeAtlasY },
    atlas: { w: o.atlasW, h: atlasH, texel },
    charts, virt, cutFaces, faceBase, dynIds, dynSlot, matIndex,
    sky: {
      on: !!sk, sunOn: !!sk && sk.sunDir[1] > -0.05, dir: sk ? sk.sunDir : [0, 1, 0], cosHalf: sk ? Math.cos(sk.sunRadius) : 1,
      E: sk ? sk.sunE : [0, 0, 0], w: skyW, h: skyH,
    },
    stats: { buildMs: performance.now() - t0, bvhLeaves: leaves },
  };
}

/**
 * v2.1.15: the plane groups.  Every built box face (k < 6) of a static occluder whose normal is on a world axis, over 1" across,
 * is keyed by its world axis, side, plane and texel size; faces with one key that touch or overlap are joined
 * (sweep over u).  A group of two or more whose rectangle fits a chart and is at least a third covered by its faces shares one chart.
 */
function planeGroups(solids: Solid[], cutFaces: Map<number, (CutFace | null)[]>, texel: number, o: PrepareOpts): PlaneGroup[] {
  type F = { id: number; k: number; r: [number, number, number, number]; area: number };
  const byKey = new Map<string, F[]>();
  for (const s of solids) {
    if (s.dynamic || !s.occluder || s.glass) continue;
    const tx = s.texel ? s.texel * (texel / o.texel) : texel, cf = s.cuts.length ? cutFaces.get(s.id)! : null, B = s.basis;
    for (let k = 0; k < 6; k++) {
      if (((s.faces >> k) & 1) === 0 || (cf && cf[k] === null)) continue;
      // the face's normal on a world axis (its own axes in the plane may be turned: the group's chart is indexed by world position)
      const ax = k >> 1, sk = k & 1 ? -1 : 1, nw = B[ax];
      let A = 0; for (let j = 1; j < 3; j++) if (Math.abs(nw[j]) > Math.abs(nw[A])) A = j;
      if (Math.abs(Math.abs(nw[A]) - 1) > 1e-6) continue;
      const sg = Math.sign(nw[A]) * sk, [ua, va] = FACE_UV[ax], [UA, VA] = FACE_UV[A];
      if (Math.min(2 * s.h[ua], 2 * s.h[va]) < 1 / 12) continue;   // (a member shares its group's texels: any face over 1" across)
      // its rectangle's corners in the world, their extent on the plane's two axes
      let u0 = Infinity, v0 = Infinity, u1 = -Infinity, v1 = -Infinity, c = 0;
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        const p = [0, 1, 2].map(m => s.c[m] + B[ax][m] * sk * s.h[ax] + B[ua][m] * a * s.h[ua] + B[va][m] * b * s.h[va]);
        u0 = Math.min(u0, p[UA]); u1 = Math.max(u1, p[UA]); v0 = Math.min(v0, p[VA]); v1 = Math.max(v1, p[VA]); c = p[A];
      }
      const key = `${A}|${sg}|${Math.round(c * 1024)}|${tx.toFixed(5)}`;
      const L = byKey.get(key) ?? (byKey.set(key, []), byKey.get(key)!);
      L.push({ id: s.id, k, r: [u0, v0, u1, v1], area: 4 * s.h[ua] * s.h[va] });
    }
  }
  const out: PlaneGroup[] = [], e = 1e-3;
  for (const [key, L] of byKey) {
    if (L.length < 2) continue;
    const [As, sgs, cs, txs] = key.split('|'), A = +As, sg = +sgs, c = +cs / 1024, tx = +txs;
    const par = L.map((_, i) => i), find = (i: number): number => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
    const idx = L.map((_, i) => i).sort((a, b) => L[a].r[0] - L[b].r[0]);
    let act: number[] = [];
    for (const i of idx) {
      const r = L[i].r;
      act = act.filter(j => L[j].r[2] >= r[0] - e);
      for (const j of act) { const q = L[j].r; if (q[1] <= r[3] + e && q[3] >= r[1] - e) par[find(i)] = find(j); }
      act.push(i);
    }
    const comp = new Map<number, number[]>();
    L.forEach((_, i) => { const r = find(i); (comp.get(r) ?? (comp.set(r, []), comp.get(r)!)).push(i); });
    for (const m of comp.values()) {
      if (m.length < 2) continue;
      const u0 = Math.min(...m.map(i => L[i].r[0])), v0 = Math.min(...m.map(i => L[i].r[1])), u1 = Math.max(...m.map(i => L[i].r[2])), v1 = Math.max(...m.map(i => L[i].r[3]));
      const W = Math.ceil((u1 - u0) / tx - 1e-6), H = Math.ceil((v1 - v0) / tx - 1e-6);
      if (W > o.maxChart || H > o.maxChart) continue;
      if (m.reduce((a, i) => a + L[i].area, 0) < ((u1 - u0) * (v1 - v0)) / 3) continue;
      out.push({ A, sg, c, u0, v0, u1, v1, W, H, members: m.map(i => [L[i].id, L[i].k] as [number, number]) });
    }
  }
  return out;
}

function probeRowsFor(world: World, atlasW: number): number {
  const pr = world.probes; if (!pr) return 0;
  const n = [0, 1, 2].map(k => Math.floor((pr.max[k] - pr.min[k]) / pr.spacing) + 1).reduce((a, b) => a * b, 1) * 6;
  return Math.ceil(n / atlasW);
}

/** Binned-SAH BVH. Node = 8 words: min.xyz (f32), a, max.xyz (f32), b.  Leaf: a = first prim, b = count (>0).  Inner: a = left child (right = a+1), b = 0. */
export function buildBVH(boxes: { min: V3; max: V3 }[], ids: number[]): { nodes: Float32Array; order: number[]; leaves: number } {
  const n = boxes.length;
  const cen = boxes.map(b => [(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2]);
  const idx = Array.from({ length: n }, (_, i) => i);
  const out: number[] = []; let leaves = 0;
  const nodeF: number[][] = [];
  if (n === 0) { // a single empty leaf far away
    const nf = new Float32Array(8); const nu = new Uint32Array(nf.buffer);
    nf[0] = 1e30; nf[1] = 1e30; nf[2] = 1e30; nu[3] = 0; nf[4] = -1e30; nf[5] = -1e30; nf[6] = -1e30; nu[7] = 0;
    return { nodes: nf, order: [], leaves: 0 };
  }
  const area = (mn: number[], mx: number[]) => { const d = [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]]; return 2 * (d[0] * d[1] + d[1] * d[2] + d[2] * d[0]); };
  type Job = { node: number; a: number; b: number };
  nodeF.push([]);
  const stack: Job[] = [{ node: 0, a: 0, b: n }];
  while (stack.length) {
    const { node, a, b } = stack.pop()!;
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity], cmn = [Infinity, Infinity, Infinity], cmx = [-Infinity, -Infinity, -Infinity];
    for (let i = a; i < b; i++) {
      const bx = boxes[idx[i]], c = cen[idx[i]];
      for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], bx.min[k]); mx[k] = Math.max(mx[k], bx.max[k]); cmn[k] = Math.min(cmn[k], c[k]); cmx[k] = Math.max(cmx[k], c[k]); }
    }
    const cnt = b - a;
    let best = Infinity, bestAxis = -1, bestSplit = 0;
    if (cnt > 2) {
      const NB = 12;
      for (let ax = 0; ax < 3; ax++) {
        const ext = cmx[ax] - cmn[ax]; if (ext < 1e-6) continue;
        const bins = Array.from({ length: NB }, () => ({ n: 0, mn: [Infinity, Infinity, Infinity], mx: [-Infinity, -Infinity, -Infinity] }));
        for (let i = a; i < b; i++) {
          const bi = Math.min(NB - 1, Math.floor(((cen[idx[i]][ax] - cmn[ax]) / ext) * NB)), bx = boxes[idx[i]], B = bins[bi];
          B.n++; for (let k = 0; k < 3; k++) { B.mn[k] = Math.min(B.mn[k], bx.min[k]); B.mx[k] = Math.max(B.mx[k], bx.max[k]); }
        }
        for (let s = 1; s < NB; s++) {
          let nl = 0, nr = 0; const lmn = [Infinity, Infinity, Infinity], lmx = [-Infinity, -Infinity, -Infinity], rmn = [Infinity, Infinity, Infinity], rmx = [-Infinity, -Infinity, -Infinity];
          for (let j = 0; j < NB; j++) {
            const B = bins[j]; if (!B.n) continue;
            const [m0, m1, cn] = j < s ? [lmn, lmx, 0] : [rmn, rmx, 1];
            if (cn === 0) nl += B.n; else nr += B.n;
            for (let k = 0; k < 3; k++) { m0[k] = Math.min(m0[k], B.mn[k]); m1[k] = Math.max(m1[k], B.mx[k]); }
          }
          if (!nl || !nr) continue;
          const cost = nl * area(lmn, lmx) + nr * area(rmn, rmx);
          if (cost < best) { best = cost; bestAxis = ax; bestSplit = cmn[ax] + (ext * s) / NB; }
        }
      }
    }
    const leafCost = cnt * area(mn, mx);
    if (cnt <= 2 || bestAxis < 0 || (cnt <= 4 && best >= leafCost)) {
      nodeF[node] = [mn[0], mn[1], mn[2], out.length, mx[0], mx[1], mx[2], cnt];
      for (let i = a; i < b; i++) out.push(ids[idx[i]]);
      leaves++;
      continue;
    }
    // partition
    let i = a, j = b - 1;
    while (i <= j) { if (cen[idx[i]][bestAxis] < bestSplit) i++; else { [idx[i], idx[j]] = [idx[j], idx[i]]; j--; } }
    let mid = i; if (mid === a || mid === b) mid = (a + b) >> 1;
    const L = nodeF.length; nodeF.push([], []);
    nodeF[node] = [mn[0], mn[1], mn[2], L, mx[0], mx[1], mx[2], 0];
    stack.push({ node: L, a, b: mid }, { node: L + 1, a: mid, b });
  }
  const nf = new Float32Array(nodeF.length * 8), nu = new Uint32Array(nf.buffer);
  nodeF.forEach((q, k) => { for (let m = 0; m < 8; m++) { if (m === 3 || m === 7) nu[k * 8 + m] = q[m]; else nf[k * 8 + m] = q[m]; } });
  return { nodes: nf, order: out, leaves };
}

/** Texel index of the chart texel nearest a point on a face (for QA probes and auto exposure). */
export function chartTexelAt(ls: LightScene, solid: Solid, face: number, p: V3): number {
  const fb = ls.faceBase[solid.id]; if (fb < 0) return -1;
  let ch = ls.charts[fb + face]; if (ch.texBase === NO_FACE) return -1;
  if (ch.grp !== undefined) {   // a plane group's member: the group's texel under p
    ch = ls.charts[ch.grp]; const P = ch.plane!, [UA, VA] = FACE_UV[P.A];
    const iu = Math.min(ch.w - 1, Math.max(0, Math.floor(((p[UA] - P.u0) / (P.u1 - P.u0)) * ch.w)));
    const iv = Math.min(ch.h - 1, Math.max(0, Math.floor(((p[VA] - P.v0) / (P.v1 - P.v0)) * ch.h)));
    return ch.texBase + iv * ch.w + iu;
  }
  const l = toLocal(solid, p);
  const [ua, va] = FACE_UV[face >> 1];
  const iu = Math.min(ch.w - 1, Math.max(0, Math.floor(((l[ua] + solid.h[ua]) / (2 * solid.h[ua])) * ch.w)));
  const iv = Math.min(ch.h - 1, Math.max(0, Math.floor(((l[va] + solid.h[va]) / (2 * solid.h[va])) * ch.h)));
  return ch.texBase + iv * ch.w + iu;
}

/** mean radiance of the upper hemisphere of an equirect sky (rows: zenith first) */
function skyAverage(sky: Float32Array, W: number, H: number): V3 {
  const r: V3 = [0, 0, 0]; let ws = 0;
  for (let j = 0; j < H / 2; j++) { const th = ((j + 0.5) / H) * Math.PI, w = Math.sin(th); for (let i = 0; i < W; i++) { const b = (j * W + i) * 4; r[0] += sky[b] * w; r[1] += sky[b + 1] * w; r[2] += sky[b + 2] * w; ws += w; } }
  return [r[0] / ws, r[1] / ws, r[2] / ws];
}
