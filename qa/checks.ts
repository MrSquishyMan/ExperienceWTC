// Offline checks (run in Node by tools/test.mjs): data, geometry and the physics of the light engine's processor kernel.
// The GPU kernel is then checked against this one in the browser (qa/run.py).
import { buildLab } from '../src/scenes/lab';
import { buildSite } from '../src/scenes/site';
import { World, FACE, solidAABB, boxMinMax, dirToWorld } from '../src/world/world';
import { solidFace, clipPoly, polyArea, type Plane } from '../src/world/cutgeom';
import { worldFaces, polyDepth, obbDepth } from '../src/world/overlap';
import { prepareLight, buildBVH, chartTexelAt, FACE_UV, type MatLight, type LightScene } from '../src/light/prepare';
import { CpuKernel, resolveCpu } from '../src/light/kernel_cpu';
import { makeUni, dynFloats, writeDyn } from '../src/light/engine_shared';
import { MATS } from '../src/render/mat_defs';
import { FLOOR_EL, FLOORS } from '../data/floors';
import { yOf } from '../src/core/units';
import { solarPosition, SITE } from '../src/world/sky';
import { cctRGB } from '../src/core/math';
import { meshFacePoly } from '../src/render/face_poly';
import { Player } from '../src/engine/player';
import type { Input } from '../src/engine/input';
import type * as THREE from 'three/webgpu';


type SolidT = World['solids'][number];
type V3 = [number, number, number];
const results: { name: string; ok: boolean; info: string }[] = [];
function check(name: string, ok: boolean, info = '') { results.push({ name, ok, info }); }

const MATL = new Map<string, MatLight>(MATS.map(m => [m.id, { albedo: m.glass ? [0, 0, 0] : [0.5, 0.5, 0.5], trans: m.glass ?? [0, 0, 0] }]));

// ------------------------------------------------------------- data
{
  check('floor table: B6 El 242, B5 El 253, 82 El 1312 (legacy datum)', FLOOR_EL[-6] === 242 && FLOOR_EL[-5] === 253 && FLOOR_EL[82] === 1312, `${FLOOR_EL[-6]} ${FLOOR_EL[-5]} ${FLOOR_EL[82]}`);
  let mono = true; for (let i = 1; i < FLOORS.length; i++) if (FLOOR_EL[FLOORS[i]] <= FLOOR_EL[FLOORS[i - 1]]) mono = false;
  check('floor table rises floor by floor', mono);
}
/** every pair of boxes within tol of each other, by 6 ft cells in plan (v2.6.4: the sweep along x alone had grown to minutes) */
type BB = { min: V3; max: V3 };
function pairsNear(bb: BB[], tol: number, f: (i: number, j: number) => void) {
  const C = 6, cells = new Map<string, number[]>(), big: number[] = [], c = (v: number) => Math.floor(v / C);
  bb.forEach((b, i) => {
    if ((b.max[0] - b.min[0]) * (b.max[2] - b.min[2]) > 60 * C * C) { big.push(i); return; }
    for (let x = c(b.min[0] - tol); x <= c(b.max[0] + tol); x++) for (let z = c(b.min[2] - tol); z <= c(b.max[2] + tol); z++) { const k = x + ',' + z, l = cells.get(k); if (l) l.push(i); else cells.set(k, [i]); }
  });
  const near = (a: BB, b: BB) => a.min[0] <= b.max[0] + tol && b.min[0] <= a.max[0] + tol && a.min[1] <= b.max[1] + tol && b.min[1] <= a.max[1] + tol && a.min[2] <= b.max[2] + tol && b.min[2] <= a.max[2] + tol;
  for (const [k, l] of cells) {
    const [x, z] = k.split(',').map(Number); l.sort((i, j) => bb[i].min[1] - bb[j].min[1]);
    for (let q = 0; q < l.length; q++) for (let r = q + 1; r < l.length; r++) {
      const a = bb[l[q]], b = bb[l[r]]; if (b.min[1] > a.max[1] + tol) break;
      if (near(a, b) && x === Math.max(c(a.min[0] - tol), c(b.min[0] - tol)) && z === Math.max(c(a.min[2] - tol), c(b.min[2] - tol))) f(l[q], l[r]);
    }
  }
  const isBig = new Set(big);
  for (const i of big) bb.forEach((b, j) => { if (j !== i && !(isBig.has(j) && j < i) && near(bb[i], b)) f(i, j); });
}
/** joints where one member is meant to sit inside another (hidden), each with its reason */
const EMBED: [RegExp, RegExp, string][] = [
  [/^arch:b5:/, /^(str:b5:|col:|brace:)/, 'the B5 framing cast in its slab and casings: top flanges 1/2" into the slab, the steel inside its casings, the connections, posts\' caps, hangers and 20-A-2\'s post through the slab (SCA-2, 8-AB4-8, v2.2.13)'],
  [/^str:pit16:anchor/, /^arch:b3:(slab|casing)/, 'the 16 / 17 grating\'s anchors set in the shaft\'s casings and slab edge (v2.6.7)'],
  [/^arch:b2:/, /^(str:b2:|str:b3:|col:|brace:|strut:)/, 'the B2 framing cast in its slab, casings and the band over the wall: typical top flanges 1/2" - 14" into the slab, the pits\' 30WF108s through their floors, 4" over them (8-AB4-12.2), the beams hung and passing through the pits\' walls, 3120 in its 6" wall (T-T), the pipe framing at its shafts\' edges; the band cast round the braces and the wall\'s struts (SCA-7 / SCA-8, 8-AB1-5, 8-AB4-12, v2.6.5)'],
  [/^arch:b3:/, /^(str:b3:|str:b4:|col:|brace:|strut:corner:)/, 'the B3 framing cast in its slab, casings and the band over the wall: typical top flanges 1" into the slab, the (+4) members through it, 4" over its top (8-AB3-8.1), the connections inside the casings, the pipe framing at its shafts\' edges; the band cast round the braces (SCA-5 / SCA-6, 8-AB1-5, 8-AB4-11, v2.5.9)'],
  [/^(strut|brace|spandrel):.*:weld$/, /^(strut|brace|spandrel):/, 'the exterior wall\'s weld beads run into each other and into the plates where the joints\' edges meet (1-A2-60 .. 66, v2.6.9)'],
  [/^arch:b4:(band|slab)/, /^strut:\d+:F:weld$/, 'the F struts\' welds cast in the concrete over them (8-AB4-10.4 G-G, v2.6.9)'],
  [/^arch:b4:/, /^(str:b4:|str:b5:|col:|brace:|strut:corner:)/, 'the B4 framing\'s connections and the heavy core members (+4) set up into its 15" slab, their bottom flanges in the H-H down-stands; the slab cast tight to the columns and through the perimeter braces and corner channels, the band over the wall (8-AB4-10.1 A-A) round the braces\' plates (SCA-4 / SCA-3, v2.2.21, v2.3.2)'],
  [/^arch:(b5:stair|pit16:(stair|grating)):rod/, /^arch:(b5:stair|pit16:(stair|grating)):bar/, 'the grating\'s cross rods pressed into its bearing bars (v2.2.15)'],
  [/^(arch:(b\d|pit16):(stair|guard)|fdn:guard):(post|rail)/, /^(arch:(b\d|pit16):(stair|guard)|fdn:guard):(post|rail)/, 'the handrails welded into their posts (v2.2.15)'],
  [/^(arch:(b\d|pit16):(stair|guard|ladder)|fdn:(guard|ladder)):anchor/, /^(arch:b\d:|str:b\d:|arch:fdn:|fdn:(curb|slab|condpit))/, 'the stairs\' anchor bolts set in the slab and the wall (v2.2.15)'],
  [/^stair:.*stringer/, /^(stair:|slab:|casing:|b6:)/, 'a stringer seated on the slab edge / framed into its landing (square-cut end)'],
  [/^fdn:elevpit/, /^(col:|fdn:(plate|anchor))/, 'the elevator pit\'s floor cast round 703 / 704 / 803\'s base plates, its walls round their columns (8-AB4-4.1, v2.1.3)'],
  [/^arch:fdn:/, /^(col:|towerB:(wall|corner)|fdn:(plate|grillage|anchor)|brace|strut|spandrel)/, 'foundation steel encased in its concrete (8-AB4-2.1 - 2.3, v2.1.2)'],
  [/^arch:path:tie/, /^arch:path:slab:/, 'the PATH tracks\' ties set in their concrete slab (v2.1.9)'],
  [/^arch:path:slab250/, /^(arch:path:wall|col:|towerB:(wall|corner)|fdn:)/, 'the El 250 slab borne on the walls, round the columns and the perimeter steel (v2.1.11)'],
  [/^arch:path:wall/, /^(arch:path:wall|arch:fdn:(enc|pier|gradebeam)|col:|fdn:(plate|grillage|anchor)|towerB:(wall|corner))/, 'the PATH side\'s walls, their columns\' bases and fireproofing, round the steel (the posts\' base angles, the perimeter\'s girders at the top) and the encasements (v2.1.10)'],
  [/^arch:path:(ballast|floor)/, /^col:/, 'the PATH side\'s fill and floor round the perimeter columns\' inner plates (v2.1.9)'],
  [/^arch:path:ballast/, /^towerB:wall/, 'the braces\' feet (El 240\'-8") in the ballast between the tracks, where the curbs were cut back (v2.1.16)'],
];
const embedded = (a: string, b: string) => EMBED.some(([p, q]) => (p.test(a) && q.test(b)) || (p.test(b) && q.test(a)));
for (const [name, w] of [['lab', buildLab({ sky: true }).world], ['site', buildSite().world]] as [string, World][]) {
  check(`${name}: every solid and emitter names its source`, w.solids.every(s => s.src.length > 0) && w.emitters.every(e => e.src.length > 0 && e.circuit.length > 0));
  // overlaps: no two static occluders share volume (they may touch), except the listed embedded joints
  let worst = 0, pair = '', n = 0;
  const st = w.solids.filter(s => !s.dynamic && (s.occluder || s.glass));
  const bb = st.map(solidAABB), order = st.map((_, i) => i).sort((i, j) => bb[i].min[0] - bb[j].min[0]);
  pairsNear(bb, 0, (i, j) => {
    const a = bb[i], b = bb[j];
    if (!(Math.min(a.max[0], b.max[0]) - Math.max(a.min[0], b.min[0]) > 1e-4 && Math.min(a.max[1], b.max[1]) - Math.max(a.min[1], b.min[1]) > 1e-4 && Math.min(a.max[2], b.max[2]) - Math.max(a.min[2], b.min[2]) > 1e-4)) return;
    if (embedded(st[i].tag, st[j].tag)) return;
    const dpt = st[i].cuts.length || st[j].cuts.length ? polyDepth(st[i], st[j]) : obbDepth(st[i], st[j]);
    if (dpt > 1e-3) { n++; if ((globalThis as { OVL?: boolean }).OVL) console.log('  overlap', st[i].tag, st[i].c.map(v => v.toFixed(1)).join(','), '|', st[j].tag, st[j].c.map(v => v.toFixed(1)).join(','), (dpt * 12).toFixed(2) + '"'); if (dpt > worst) { worst = dpt; pair = `${st[i].tag || st[i].id} / ${st[j].tag || st[j].id}`; } }
  });
  check(`${name}: no two solids overlap (RULES 22, 24, 25)`, worst === 0, worst ? `${n} pairs, worst ${pair} ${(worst * 12).toFixed(2)}"` : '');
  // v2.0.32: no floating steel.  Every steel piece must reach the ground (a solid whose bottom is at or under El 243: column bases,
  // the slurry wall, the terrain) or a non-steel solid, through pieces that touch it (within 1/32").  A piece hanging in the air is a
  // piece built in the wrong place.  (Only the site; contact by separating axes over every face normal and edge pair, full minimum.)
  if (name === 'site') {
    const TOL = 1 / 32 / 12, all = w.solids.filter(s => !s.dynamic && (s.occluder || s.glass));
    const bbs = all.map(solidAABB), par = all.map((_, i) => i);
    const find = (i: number): number => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
    const uni = (i: number, j: number) => { const a = find(i), b = find(j); if (a !== b) par[a] = b; };
    const isAxis = (s: SolidT) => !s.cuts.length && Math.abs(s.basis[0][0]) > 1 - 1e-9 && Math.abs(s.basis[1][1]) > 1 - 1e-9;
    const contact = (a: SolidT, b: SolidT): boolean => {
      if (isAxis(a) && isAxis(b)) return true;   // their boxes touch: the AABB test below was exact
      const fa = worldFaces(a, false), fb = worldFaces(b, false);
      const va = fa.flatMap(f => f.poly), vb = fb.flatMap(f => f.poly);
      const ed = (fs: { poly: V3[] }[]) => { const d: V3[] = []; for (const f of fs) for (let i = 0; i < f.poly.length; i++) { const p0 = f.poly[i], q = f.poly[(i + 1) % f.poly.length], v: V3 = [q[0] - p0[0], q[1] - p0[1], q[2] - p0[2]], l = Math.hypot(...v); if (l > 1e-9) d.push([v[0] / l, v[1] / l, v[2] / l]); } return d; };
      const axes: V3[] = [...fa.map(f => f.n), ...fb.map(f => f.n)];
      for (const u of ed(fa)) for (const v of ed(fb)) { const c: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...c); if (l > 1e-6) axes.push([c[0] / l, c[1] / l, c[2] / l]); }
      for (const n of axes) {
        let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
        for (const q of va) { const d = q[0] * n[0] + q[1] * n[1] + q[2] * n[2]; if (d < a0) a0 = d; if (d > a1) a1 = d; }
        for (const q of vb) { const d = q[0] * n[0] + q[1] * n[1] + q[2] * n[2]; if (d < b0) b0 = d; if (d > b1) b1 = d; }
        if (Math.min(a1, b1) - Math.max(a0, b0) < -TOL) return false;
      }
      return true;
    };
    pairsNear(bbs, TOL, (i, j) => { if (find(i) !== find(j) && contact(all[i], all[j])) uni(i, j); });
    const yBase = yOf(243), grounded = new Set<number>();
    all.forEach((s, i) => { if (bbs[i].min[1] <= yBase || !s.mat.startsWith('steel')) grounded.add(find(i)); });
    const loose = all.filter((s, i) => s.mat.startsWith('steel') && !grounded.has(find(i)));
    if ((globalThis as { OVL?: boolean }).OVL) for (const s of loose.slice(0, 80)) console.log('  floating', s.tag, s.c.map(v => v.toFixed(2)).join(','), s.src.slice(0, 140));
    check('site: no floating steel (every piece reaches the ground through pieces it touches)', loose.length === 0, loose.length ? `${loose.length} pieces, e.g. ${loose[0].tag}` : '');
  }
  // v2.0.40: nothing is walk-through (the user: the player fell through struts, braces and the slurry wall's top).  (1) Dropped onto
  // the top of a sample of solids, the body lands on it or is pushed off it by something beside it, never sinks through untouched;
  // (2) walked into a sample of the pieces standing on the bathtub floor from four sides, it never comes out the other side.
  if (name === 'site') {
    const cam = { position: { set() { /* */ } }, rotation: { set() { /* */ } } } as unknown as THREE.PerspectiveCamera;
    const inp = { keys: new Set<string>(), pressed: new Set<string>(), lookDX: 0, lookDY: 0, moveX: 0, moveY: 0 } as unknown as Input;
    const pl = new Player(w, cam) as unknown as { p: V3; vy: number; yaw: number; god: boolean; update(dt: number, i: Input): void; span(s: SolidT, x: number, z: number): [number, number] | null };
    const ss = w.solids.filter(s => s.collide && !s.dynamic);
    let drops = 0, sank = 0, ex = '';
    for (let i = 0; i < ss.length; i += Math.floor(ss.length / 150)) {
      const s = ss[i], sp = pl.span(s, s.c[0], s.c[2]); if (!sp) continue;
      pl.p = [s.c[0], sp[1] + 2, s.c[2]]; pl.vy = 0; pl.god = false;
      for (let k = 0; k < 60; k++) pl.update(1 / 60, inp);
      drops++;
      if (pl.p[1] < sp[1] - 0.05 && Math.hypot(pl.p[0] - s.c[0], pl.p[2] - s.c[2]) < 0.05) { sank++; ex ||= s.tag; }
    }
    check('site: the body lands on what it falls onto (a sample of solids\' tops)', sank === 0 && drops > 100, `${drops} drops${sank ? `, ${sank} sank through, e.g. ${ex}` : ''}`);
    const floorY = -61, walkers = ss.filter(s => { if (s.tag.startsWith('terrain')) return false; const b = solidAABB(s); return b.min[1] < floorY + 1.5 && b.max[1] > floorY + 2.5 && b.min[1] > floorY - 3; });   // standing on the bathtub floor (v2.1.3: not Tower B's raised east half)
    (inp as unknown as { keys: Set<string> }).keys.add('KeyW');
    let walks = 0, through = 0; ex = '';
    for (let i = 0; i < walkers.length; i += Math.max(1, Math.floor(walkers.length / 60))) {
      const s = walkers[i], b = solidAABB(s), ext = Math.max(b.max[0] - b.min[0], b.max[2] - b.min[2]) / 2;
      for (let a = 0; a < 4; a++) {
        const yaw = a * Math.PI / 2, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
        pl.p = [s.c[0] - fx * 6, floorY + 0.5, s.c[2] - fz * 6]; pl.yaw = yaw; pl.vy = 0; pl.god = false;
        for (let k = 0; k < 150; k++) pl.update(1 / 60, inp);
        walks++;
        const along = (pl.p[0] - s.c[0]) * fx + (pl.p[2] - s.c[2]) * fz, lateral = Math.abs((pl.p[0] - s.c[0]) * fz - (pl.p[2] - s.c[2]) * fx);
        if (along > ext + 1 && lateral < 0.3 && pl.p[1] < floorY + 3) { through++; ex ||= s.tag; if ((globalThis as { OVL?: boolean }).OVL) console.log("  through", s.tag, s.c.map(v => v.toFixed(2)).join(","), "yaw", a, "end", pl.p.map(v => v.toFixed(2)).join(",")); }
      }
    }
    check('site: nothing is walk-through (walked into a sample of the pieces on the bathtub floor from four sides)', through === 0 && walks > 100, `${walks} walks${through ? `, ${through} through, e.g. ${ex}` : ''}`);
  }
  // what the mesher draws is the solid's own faces: no face of a cut solid drawn where the cuts leave nothing (v2.0.20: full uncut box
  // faces were drawn there, stray strips and hairlines), and every drawn polygon lies on its solid
  {
    let bad = 0, first = '';
    for (const so of w.solids) {
      const cf = so.cuts.length ? Array.from({ length: 6 + so.cuts.length }, (_, k) => solidFace(so.h as V3, so.cuts as Plane[], k)) : null;
      for (let k = 0; k < 6 + so.cuts.length; k++) {
        if (!((so.faces >> k) & 1)) continue;
        const mp = meshFacePoly(so, k, cf), sf = cf ? cf[k] : k < 6 ? true : null;
        const ok = mp === null ? !sf : !!sf && mp.every(l => Math.abs(l[0]) <= so.h[0] + 1e-6 && Math.abs(l[1]) <= so.h[1] + 1e-6 && Math.abs(l[2]) <= so.h[2] + 1e-6 && so.cuts.every(c => c[0] * l[0] + c[1] * l[1] + c[2] * l[2] <= c[3] + 1e-6));
        if (!ok) { bad++; if (!first) first = `${so.tag} face ${k}`; }
      }
    }
    check(`${name}: the mesher draws each solid's own faces only (no uncut box face where the cuts leave none)`, bad === 0, bad ? `${bad} faces, first ${first}` : '');
  }
  // z-fighting: two built faces of different solids in one plane, facing the same way, sharing area (every solid, cut or leaning)
  {
    const faces = new Map<string, { id: number; tag: string; n: V3; poly: V3[]; bb: number[] }[]>();
    for (const so of w.solids) {
      if (so.dynamic || !(so.occluder || so.glass) || !so.faces) continue;
      for (const f of worldFaces(so, true)) {
        const d = f.n[0] * f.poly[0][0] + f.n[1] * f.poly[0][1] + f.n[2] * f.poly[0][2];
        const key = `${f.n.map(x => Math.round(x * 2000)).join(',')}|${Math.round(d * 200)}`;
        if (!faces.has(key)) faces.set(key, []);
        const xs = f.poly.map(p => p[0]), ys = f.poly.map(p => p[1]), zs = f.poly.map(p => p[2]);
        faces.get(key)!.push({ id: so.id, tag: so.tag, n: f.n, poly: f.poly, bb: [Math.min(...xs), Math.min(...ys), Math.min(...zs), Math.max(...xs), Math.max(...ys), Math.max(...zs)] });
      }
    }
    let n = 0, first = '';
    for (const list of faces.values()) {
      if (list.length < 2) continue;
      list.sort((p, q) => p.bb[0] - q.bb[0]);
      for (let i = 0; i < list.length; i++) for (let j2 = i + 1; j2 < list.length; j2++) {
        const p = list[i], q = list[j2]; if (q.bb[0] > p.bb[3] + 1e-3) break;
        if (p.id === q.id || embedded(p.tag, q.tag)) continue;
        if (q.bb[1] > p.bb[4] + 1e-3 || p.bb[1] > q.bb[4] + 1e-3 || q.bb[2] > p.bb[5] + 1e-3 || p.bb[2] > q.bb[5] + 1e-3) continue;
        // clip p by q's edges (q is convex, counter-clockwise about n): the shared area
        let poly = p.poly;
        for (let e = 0; e < q.poly.length && poly.length >= 3; e++) {
          const A = q.poly[e], B = q.poly[(e + 1) % q.poly.length], ed: V3 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
          const o: V3 = [ed[1] * q.n[2] - ed[2] * q.n[1], ed[2] * q.n[0] - ed[0] * q.n[2], ed[0] * q.n[1] - ed[1] * q.n[0]];   // outward in the plane
          const l = Math.hypot(...o);
          poly = clipPoly(poly, [o[0] / l, o[1] / l, o[2] / l, (o[0] * A[0] + o[1] * A[1] + o[2] * A[2]) / l - 5e-4]);   // (v2.1.16: 0.006": faces meeting along a line, float slivers, are no z-fight)
        }
        if (poly.length >= 3 && polyArea(poly) > 1e-5) {
          n++; if (!first) first = `${p.tag} / ${q.tag}`;
          if ((globalThis as { OVL?: boolean }).OVL) console.log('  zfight', p.tag, '|', q.tag, polyArea(poly).toFixed(5), p.n.join(','), p.bb.map(v => v.toFixed(2)).join(','), '/', q.bb.map(v => v.toFixed(2)).join(','));
        }
      }
    }
    check(`${name}: no z-fighting (no two built faces coplanar, same facing, overlapping) (RULES 22)`, n === 0, n ? `${n} pairs, e.g. ${first}` : '');
  }
}
// ------------------------------------------------------------- BVH: closest hits equal brute force
{
  const w = buildLab({ sky: false }).world;
  const ls = prepareLight(w, MATL, { texel: 1, atlasW: 1024, maxChart: 256, maxAtlasH: 4096 });
  const K = kernel(ls, w);
  let bad = 0, n = 0, seed = 7; const r = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const S = new Float64Array(20);
  for (let i = 0; i < 4000; i++) {
    const o = [r() * 60 - 10, r() * 14 - 2, r() * 40 - 8], d0 = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1], l = Math.hypot(...d0), d = d0.map(v => v / l);
    const H = K.closest(o[0], o[1], o[2], d[0], d[1], d[2], 1e6); const t1 = H.id === 0xffffffff ? 1e30 : H.t;
    let t2 = 1e30;
    for (const s of w.solids) { if (s.dynamic || !(s.occluder || s.glass)) continue; K.solid(s.id, S); const t = K.boxHit(S, o[0], o[1], o[2], d[0], d[1], d[2], 1e6); if (t < t2) t2 = t; }
    for (let k = 0; k < ls.counts.dyn; k++) { K.dsolid(k, S); const t = K.boxHit(S, o[0], o[1], o[2], d[0], d[1], d[2], 1e6); if (t < t2) t2 = t; }
    if (!(t1 === t2 || Math.abs(t1 - t2) < 1e-4)) bad++; n++;
  }
  check('BVH + moving solids: closest hit = brute force (4000 random rays)', bad === 0, `${bad} of ${n} differ`);
}

// ------------------------------------------------------------- light physics on the processor kernel
/** a closed box room with one emitter: all its light must land on the room's own surfaces (energy conservation of the direct pass) */
{
  const w = new World('furnace');
  const R = 12, Hh = 9, T = 0.5, src = 'TEST';
  const b = (mn: [number, number, number], mx: [number, number, number], faces = FACE.ALL) => w.solid({ ...boxMinMax(mn, mx), mat: 'paint', faces, src });
  b([-R - T, -T, -R - T], [R + T, 0, R + T]); b([-R - T, Hh, -R - T], [R + T, Hh + T, R + T]);
  b([-R - T, 0, -R - T], [R + T, Hh, -R]); b([-R - T, 0, R], [R + T, Hh, R + T]); b([-R - T, 0, -R], [-R, Hh, R]); b([R, 0, -R], [R + T, Hh, R]);
  const host = w.solid({ ...boxMinMax([-2, Hh - 0.3, -0.4], [2, Hh, 0.4]), mat: 'enamel', faces: FACE.ALL & ~FACE.PY, src });
  w.emitter({ c: [0, Hh - 0.3 - 0.02, 0], u: [1.9, 0, 0], v: [0, 0, 0.3], n: [0, -1, 0], lumens: 5000, color: cctRGB(4100), circuit: 'X', src, host: host.id });
  const ls = prepareLight(w, MATL, { texel: 0.5, atlasW: 1024, maxChart: 256, maxAtlasH: 4096 });
  const K = kernel(ls, w); K.U.flags = 0;   // direct only
  for (let t = 0; t < ls.counts.tex; t++) K.validate(t);
  const N = 48; for (let f = 0; f < N; f++) { K.U.frame = f + 1; for (let t = 0; t < ls.counts.tex; t++) K.trace(t); }
  // flux = Σ E × texel area over every valid texel
  let flux = 0;
  for (const ch of ls.charts) {
    if (ch.texBase === 0xffffffff || ch.grp !== undefined) continue; const ax = ch.face >> 1;   // (a plane group's members: their group counts)
    const sh = ch.plane ? [0, 1, 2].map(i => i === ch.plane!.A ? 0.5 : (FACE_UV[ch.plane!.A][0] === i ? (ch.plane!.u1 - ch.plane!.u0) / 2 : (ch.plane!.v1 - ch.plane!.v0) / 2)) : w.solids[ch.solid].h;
    const [ua, va] = ax === 0 ? [2, 1] : ax === 1 ? [0, 2] : [0, 1], A = (2 * sh[ua] / ch.w) * (2 * sh[va] / ch.h);
    for (let i = 0; i < ch.w * ch.h; i++) { const t = ch.texBase + i; if (K.texFace[t] >>> 31) continue; const b0 = t * 4, n = K.acc[b0 + 3]; flux += A * (0.2126 * K.acc[b0] + 0.7152 * K.acc[b0 + 1] + 0.0722 * K.acc[b0 + 2]) / Math.max(n, 1); }
  }
  check('energy: a closed room receives its fixture\'s lumens (direct, ±3%)', Math.abs(flux / 5000 - 1) < 0.03, `${flux.toFixed(0)} lm of 5000`);
  // with the bounce on (albedo .5 everywhere), the room's mean irradiance approaches E0 / (1 - ρ) — a lit room is brighter than its direct light
  K.U.flags = 4; K.U.cap = 16; for (const a of [K.acc, K.dacc, K.iacc, K.irr]) a.fill(0);   // a short window: the mean follows the converging bounce
  const outL = new Float32Array(ls.atlas.w * ls.atlas.h * 4), outD = new Uint8Array(ls.atlas.w * ls.atlas.h * 4);
  for (let f = 0; f < 80; f++) { K.U.frame = 100 + f; for (let t = 0; t < ls.counts.tex; t++) K.trace(t); resolveCpu(K, 0, ls.counts.tex, outL, outD); }
  let fluxB = 0;
  for (const ch of ls.charts) {
    if (ch.texBase === 0xffffffff || ch.grp !== undefined) continue; const ax = ch.face >> 1;   // (a plane group's members: their group counts)
    const sh = ch.plane ? [0, 1, 2].map(i => i === ch.plane!.A ? 0.5 : (FACE_UV[ch.plane!.A][0] === i ? (ch.plane!.u1 - ch.plane!.u0) / 2 : (ch.plane!.v1 - ch.plane!.v0) / 2)) : w.solids[ch.solid].h;
    const [ua, va] = ax === 0 ? [2, 1] : ax === 1 ? [0, 2] : [0, 1], A = (2 * sh[ua] / ch.w) * (2 * sh[va] / ch.h);
    for (let i = 0; i < ch.w * ch.h; i++) { const t = ch.texBase + i; if (K.texFace[t] >>> 31) continue; fluxB += A * (0.2126 * K.irr[t * 4] + 0.7152 * K.irr[t * 4 + 1] + 0.0722 * K.irr[t * 4 + 2]); }
  }
  // closed room, uniform albedo ρ: total received = Φ / (1 - ρ) at convergence
  check('energy: with inter-reflection (ρ=.5) the room receives Φ/(1-ρ) (±6%)', Math.abs(fluxB / 10000 - 1) < 0.06, `${fluxB.toFixed(0)} lm of 10000`);
}
/** no light without a source: the lab with every circuit off, no sun, no sky */
{
  const L = buildLab({ sky: false }); const w = L.world; for (const e of w.emitters) e.on = false;
  const ls = prepareLight(w, MATL, { texel: 1, atlasW: 1024, maxChart: 256, maxAtlasH: 4096 });
  const K = kernel(ls, w);
  for (let t = 0; t < ls.counts.tex; t++) K.validate(t);
  let mx = 0; for (let f = 0; f < 4; f++) { K.U.frame = f + 1; for (let t = 0; t < ls.counts.tex; t++) K.trace(t); }
  for (let i = 0; i < K.acc.length; i++) mx = Math.max(mx, K.acc[i] && (i % 4 !== 3) ? Math.abs(K.acc[i]) : 0, i % 4 !== 3 ? Math.abs(K.iacc[i]) : 0);
  check('no light without a source (lab dark, sky off): every texel exactly 0', mx === 0, `max ${mx}`);
}
/** a closed door stops light: the lab, LAB-A on, LAB-B off, door shut — room B's far floor gets none of room A's direct light */
{
  const L = buildLab({ sky: false }); const w = L.world;
  const ls = prepareLight(w, MATL, { texel: 1, atlasW: 1024, maxChart: 256, maxAtlasH: 4096 });
  const K = kernel(ls, w); K.U.flags = 0;
  for (let t = 0; t < ls.counts.tex; t++) K.validate(t);
  for (let f = 0; f < 24; f++) { K.U.frame = f + 1; for (let t = 0; t < ls.counts.tex; t++) K.trace(t); }
  const floor = w.solids.find(s => s.tag === 'floor')!;
  const a = chartTexelAt(ls, floor, 2, [12, 0, 12]), bq = chartTexelAt(ls, floor, 2, [36, 0, 20]);
  const Ea = K.acc[a * 4 + 1] / K.acc[a * 4 + 3], Eb = K.acc[bq * 4 + 1] / Math.max(1, K.acc[bq * 4 + 3]);
  check('a shut door stops direct light (room B far corner = 0)', Eb === 0 && Ea > 5, `A ${Ea.toFixed(1)} fc, B ${Eb}`);
}
// ------------------------------------------------------------- sun
{
  const { az, el } = solarPosition(SITE.utc, SITE.lat, SITE.lon);
  // NOAA for New York, 2001-09-11 08:00 EDT: about az 96°, el 15° (sunrise was 6:33 EDT)
  check('sun at 8:00 AM EDT, Sept 11 2001: low in the east', az > 85 && az < 105 && el > 8 && el < 20, `az ${az.toFixed(1)}° el ${el.toFixed(1)}°`);
}

function kernel(ls: LightScene, w: World): CpuKernel {
  const dyn = new Float32Array(dynFloats(ls)); writeDyn(ls, w, dyn);
  const T = ls.counts.tex;
  return new CpuKernel(makeUni(ls, 1, 4096), ls.buf, dyn, ls.texFace.slice(), new Float32Array(T * 4), new Float32Array(T * 4), new Float32Array(T * 4), new Float32Array(T * 4));
}

void buildBVH;
let fail = 0;
for (const r of results) { console.log(`${r.ok ? 'ok  ' : 'FAIL'}  ${r.name}${r.info ? '   (' + r.info + ')' : ''}`); if (!r.ok) fail++; }
console.log(fail ? `\n${fail} FAILED` : `\nall ${results.length} offline checks ok`);
(globalThis as unknown as { process?: { exitCode: number } }).process!.exitCode = fail ? 1 : 0;
