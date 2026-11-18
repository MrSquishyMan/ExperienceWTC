// TOWER A — B6 + B5 (Sub-Levels 5 and 4, El 242'-0" / 253'-0"), STRUCTURAL: foundations, concrete, framing.
// One double-height mechanical level (the user, v2.0.2), built together.
//
// Sources (the user's, v2.0.2):
//   positions and sizes:  data/tower_a/b6b5_rvt.json, read off the user's Revit sheets S-A-1 / S-A-2 / S-A-3 (tools/plans/extract_b6b5.py)
//   checked against:      originals SA-1, SA-2, SA-3, SCA-1, SCA-2 (1966-68), R-72 / R-73 (Tower A excavation, anchorage), A-A-8, A-A-9
//   B6 slab on grade:     SCA-1 note 1: 6" stone concrete over filter stone, top El 242'-0"
//   base plates:          SA-1: top of base plate El 240.67 (exterior columns), 241.00 (core columns) "except as noted"
//   B5 framing:           SA-3 / S-A-3 note 1: beams +13'-2" above reference El 242 except as noted; sizes per S-A-3
//   B5 slab:              SCA-2 note 4: slab +13'-6" (the user: main part +13'-6"; roofs over the plenums lower)
//   exterior bracing:     SA-125..128 (struts H at El 242, F at El 264; diagonals G from work points at El 242 on columns
//                         x01, x12, x24, x36, x48, x59 to crossings at El 264 on x06, x18, x30, x42, x54); section: type G, 1-A2-57
// Coordinates: feet, origin = tower centre = Port Authority N4800.00 W10063.00 (R-64); +x east, +z south; y = El - 302.
import data from '../../data/tower_a/b6b5_rvt.json';
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import { FACE, boxMinMax, type World } from '../world/world';
import type { Terrain } from '../world/terrain';
import { wideFlange, hSection, shapeFt } from '../gen/steel';
import { B5_AREAS, B5_EXTRA_BEAMS } from '../../data/tower_a/b5_sca2';

interface Col { id: string; x: number; z: number; sx: number; sz: number; kind: 'perimeter' | 'core' | 'intermediate' | 'post'; wall?: number; top?: number }
interface Beam { x0: number; z0: number; x1: number; z1: number; size: string; top: number; src: string }

export const EL = {
  slabTop: 242, slabT: 0.5, basePlateExt: 240 + 0.67, basePlateCore: 241.0, storeyTop: 264,
  b5BeamTop: 242 + 13 + 2 / 12, b5SlabT: 4.5 / 12, b5SlabOverBeam: 4 / 12,
};
const SRC_RVT = 'S-A-1/S-A-2/S-A-3 (user Revit) via data/tower_a/b6b5_rvt.json';

export interface BuildReport { columns: number; footings: number; beams: number; braces: number; slabPanels: number; notes: string[] }

export function buildTowerA_B6B5(w: World, ter: Terrain): BuildReport {
  const notes: string[] = [];
  const BURIED = 2;   // ft: lightmap texel for what lies under the slab on grade (seen only by flying through the ground)
  const Y = yOf;
  const cols: Col[] = [
    ...data.perimeter_columns.map(c => ({ ...c, kind: 'perimeter' as const })),
    ...data.core_columns.map(c => ({ id: c.id, x: c.x, z: c.z, sx: c.sx, sz: c.sz, kind: 'core' as const })),
    ...data.intermediate_columns.map(c => ({ id: c.id, x: c.x, z: c.z, sx: c.sx, sz: c.sz, kind: 'intermediate' as const })),
  ];
  // ---------------------------------------------------------------- B5 framing first: it decides where columns are cut by slabs
  // beams: S-A-3 (Revit) plus what only SCA-2 shows; an untagged beam takes the top of the highest slab area it lies in (+4" below it)
  const inTower = (b: { x0: number; z0: number; x1: number; z1: number }) => Math.max(Math.abs(b.x0), Math.abs(b.x1), Math.abs(b.z0), Math.abs(b.z1)) < 104;
  const dropped = data.b5_beams.filter(b => !inTower(b));
  if (dropped.length) notes.push(`${dropped.length} S-A-3 beams outside the tower's walls left out (subgrade, not this round)`);
  const areaTop = (mx: number, mz: number) => {
    let best: number | null = null;
    for (const A of B5_AREAS) for (const [x0, z0, x1, z1] of A.rects) if (mx > x0 - 0.3 && mx < x1 + 0.3 && mz > z0 - 0.3 && mz < z1 + 0.3) best = Math.max(best ?? -1, A.top);
    return best;
  };
  // S-A-3 reading checked against SCA-2: the '+8'-10"' the extraction attached to the 12B16.5 on x -14.38 is a stray label
  // (SCA-2 shows no elevation on it, and a pipe post carries it from below): it takes the core's +13'-2"
  const STRAY = (b: { x0: number; z0: number; top_rel: number | null }) => b.top_rel != null && Math.abs(b.x0 + 14.375) < 0.01 && Math.abs(b.z0 - 7.708) < 0.01;
  notes.push('S-A-3: 12B16.5 on x -14.38 (z 7.7..24.8) read as +8\'-10" but taken at +13\'-2" (no elevation on SCA-2, pipe post under it): to confirm');
  const beamsIn: Beam[] = [
    ...data.b5_beams.filter(inTower).map(b0 => {
      const b = STRAY(b0) ? { ...b0, top_rel: null } : b0;
      const at = areaTop((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2);
      return { x0: b.x0, z0: b.z0, x1: b.x1, z1: b.z1, size: b.size!, top: 242 + (b.top_rel ?? (at != null ? at - EL.b5SlabOverBeam : EL.b5BeamTop - 242)), src: SRC_RVT + ' B5 beam ' + b.size + (b.top_rel != null ? '' : at != null ? ` (top from its slab area, +${(at * 12 - 4) / 12})` : '') };
    }),
    ...B5_EXTRA_BEAMS.map(b => ({ x0: b.x0, z0: b.z0, x1: b.x1, z1: b.z1, size: b.size, top: 242 + b.top_rel, src: b.src })),
  ];
  // pipe posts (3 1/2" std pipe, SA-3 note 3) from the slab on grade up to the highest beam they carry; lower beams frame into their sides
  const posts: Col[] = data.pipe_posts.map((p, i) => {
    let top = 0;
    for (const b of beamsIn) if (segDist(p.x, p.z, b) < 1.0) top = Math.max(top, b.top - shapeFt(b.size).d);
    return { id: 'PP' + (i + 1), x: p.x, z: p.z, sx: 4 / 12, sz: 4 / 12, kind: 'post' as const, top: top || EL.b5BeamTop - 1 };
  });
  // slab areas, each rectangle notched round the columns standing on its edge, its edges kept clear of higher beams
  const slabs: { x0: number; z0: number; x1: number; z1: number; top: number; name: string; src: string }[] = [];
  for (const A of B5_AREAS) for (const r0 of A.rects) {
    let [x0, z0, x1, z1] = r0;
    const bt = 242 + A.top - EL.b5SlabOverBeam;
    const higher = (alongX: boolean, c: number, a: number, b: number) => {
      let inset = 0;
      for (const bm of beamsIn) {
        const hx = Math.abs(bm.z1 - bm.z0) < 0.1, vz = Math.abs(bm.x1 - bm.x0) < 0.1;
        if (alongX ? !(hx && Math.abs(bm.z0 - c) < 0.08) : !(vz && Math.abs(bm.x0 - c) < 0.08)) continue;
        const lo = alongX ? Math.min(bm.x0, bm.x1) : Math.min(bm.z0, bm.z1), hi = alongX ? Math.max(bm.x0, bm.x1) : Math.max(bm.z0, bm.z1);
        if (hi < a + 0.1 || lo > b - 0.1 || bm.top <= bt + 0.05) continue;
        inset = Math.max(inset, shapeFt(bm.size).bf / 2 + 0.003);
      }
      return inset;
    };
    const iz0 = higher(true, z0, x0, x1), iz1 = higher(true, z1, x0, x1), ix0 = higher(false, x0, z0, z1), ix1 = higher(false, x1, z0, z1);
    x0 += ix0; x1 -= ix1; z0 += iz0; z1 -= iz1;
    slabs.push({ x0, z0, x1, z1, top: 242 + A.top, name: A.name, src: A.src });
  }
  // ---------------------------------------------------------------- columns: base plate -> slab on grade -> (B5 slab) -> El 264
  const strictlyIn = (c: Col, p: { x0: number; z0: number; x1: number; z1: number }) => c.x > p.x0 + 0.01 && c.x < p.x1 - 0.01 && c.z > p.z0 + 0.01 && c.z < p.z1 - 0.01;
  for (const c of cols) {
    const plateTop = c.kind === 'perimeter' ? EL.basePlateExt : EL.basePlateCore;
    const cuts: [number, number][] = [[EL.slabTop - EL.slabT, EL.slabTop]];
    for (const p of slabs) if (strictlyIn(c, p)) cuts.push([p.top - EL.b5SlabT, p.top]);
    cuts.sort((a, b) => a[0] - b[0]);
    let y0 = plateTop;
    const runs: [number, number][] = [];
    for (const [a, b] of cuts) { if (a > y0) runs.push([y0, a]); y0 = Math.max(y0, b); }
    runs.push([y0, EL.storeyTop]);
    runs.forEach(([a, b], i) => {
      const faces = FACE.SIDES | (i === runs.length - 1 ? FACE.PY : 0);
      w.solid({ ...boxMinMax([c.x - c.sx / 2, Y(a), c.z - c.sz / 2], [c.x + c.sx / 2, Y(b), c.z + c.sz / 2]), mat: 'steel_primer', faces, texel: b <= EL.slabTop - EL.slabT + 0.01 ? BURIED : undefined, src: SRC_RVT + ` col ${c.id}`, tag: `col:${c.kind}:${c.id}` });
    });
  }
  for (const p of posts) {
    const r = p.sx / 2;   // 3 1/2" std pipe: 4.0" OD (drawn square until a round-section generator exists)
    w.solid({ ...boxMinMax([p.x - r, Y(EL.slabTop), p.z - r], [p.x + r, Y(p.top!), p.z + r]), mat: 'steel_primer', faces: FACE.SIDES, src: 'SA-1 (PP) / SA-3 note 3: 3 1/2" std pipe post; top under the highest beam it carries', tag: 'post' });
  }
  // ---------------------------------------------------------------- footings, base plates, grillages (all below the slab on grade)
  let nf = 0;
  for (const f of data.footings) {
    const top = f.top!, bottom = top - 3;   // R-73: depth of footing 3'-0" min.; R-72 gives deeper bottoms for some (to add)
    w.solid({ ...boxMinMax([f.x - f.sx / 2, Y(bottom), f.z - f.sz / 2], [f.x + f.sx / 2, Y(top), f.z + f.sz / 2]), mat: 'concrete', faces: FACE.ALL & ~FACE.NY, src: 'S-A-1 footing (top El per plan); bottom ASSUMED top - 3\'-0" (R-73 min.)', tag: 'footing', texel: BURIED });
    ter.excavate(f.x - f.sx / 2, f.z - f.sz / 2, f.x + f.sx / 2, f.z + f.sz / 2, Y(bottom), 'footing pit');
    nf++;
  }
  for (const c of cols) {
    const f = data.footings.find(f => Math.abs(f.x - c.x) < f.sx / 2 && Math.abs(f.z - c.z) < f.sz / 2);
    if (!f) { notes.push(`column ${c.id}: no footing under it on S-A-1`); continue; }
    const plateTop = c.kind === 'perimeter' ? EL.basePlateExt : EL.basePlateCore;
    const px = c.sx / 2 + 0.5, pz = c.sz / 2 + 0.5;   // SA-1 typical detail: 6" each side
    const pb = Math.max(plateTop - (c.kind === 'perimeter' ? 0.5 : 0.333), f.top!);   // plate T ASSUMED (SA-152 base plate schedule to read)
    w.solid({ ...boxMinMax([c.x - px, Y(pb), c.z - pz], [c.x + px, Y(plateTop), c.z + pz]), mat: 'steel', faces: FACE.ALL & ~FACE.NY, src: 'SA-1 typical base plate detail; T ASSUMED', tag: 'baseplate', texel: BURIED });
    const gap = pb - f.top!, gs = shapeFt('14WF43'), gd = gs.d;
    if (gap > 2 * gd + 0.02) {
      // grillage (SA-151/152 typical): two tiers of beams crossing, upper tier under the plate; ASSUMED up to 6 beams a tier, 14WF43
      for (let t = 0; t < 2; t++) {
        const yTop = pb - t * gd, alongX = t === 0;
        const span = Math.min(alongX ? f.sx : f.sz, (alongX ? c.sx : c.sz) + 3), cr = Math.min((alongX ? f.sz : f.sx) * 0.8, 6 * 0.75);
        const nb = Math.max(2, Math.min(6, Math.floor(cr / (gs.bf + 0.08))));
        for (let i = 0; i < nb; i++) {
          const off = -cr / 2 + (i + 0.5) * cr / nb;
          const a: V3 = alongX ? [c.x - span / 2, Y(yTop), c.z + off] : [c.x + off, Y(yTop), c.z - span / 2];
          const b: V3 = alongX ? [c.x + span / 2, Y(yTop), c.z + off] : [c.x + off, Y(yTop), c.z + span / 2];
          wideFlange(w, a, b, '14WF43', { mat: 'steel', src: 'SA-151/152 typical grillage; count and size ASSUMED', tag: 'grillage', texel: BURIED });
        }
      }
      const gb = pb - 2 * gd;   // concrete pier from the footing up to the lower tier
      w.solid({ ...boxMinMax([c.x - f.sx * 0.42, Y(f.top!), c.z - f.sz * 0.42], [c.x + f.sx * 0.42, Y(gb), c.z + f.sz * 0.42]), mat: 'concrete', faces: FACE.ALL & ~FACE.NY, src: 'SA-1 grillage detail: concrete to the grillage (pier height = footing top to grillage, from S-A-1 tops)', tag: 'grillage:bed', texel: BURIED });
    } else if (gap > 0.005) {
      w.solid({ ...boxMinMax([c.x - px, Y(f.top!), c.z - pz], [c.x + px, Y(pb), c.z + pz]), mat: 'concrete', faces: FACE.SIDES, src: 'SA-1: grout under the base plate', tag: 'grout', texel: BURIED });
    }
  }
  // ---------------------------------------------------------------- slab on grade (B6), over the tower's footprint to the perimeter columns' outer faces
  const per = data.perimeter_columns;
  const xMin = Math.min(...per.map(c => c.x - c.sx / 2)), xMax = Math.max(...per.map(c => c.x + c.sx / 2));
  const zMin = Math.min(...per.map(c => c.z - c.sz / 2)), zMax = Math.max(...per.map(c => c.z + c.sz / 2));
  w.solid({ ...boxMinMax([xMin, Y(EL.slabTop - EL.slabT), zMin], [xMax, Y(EL.slabTop), zMax]), mat: 'slab', faces: FACE.ALL & ~FACE.NY, src: 'SCA-1 note 1: 6" slab on filter stone, top El 242\'-0"', tag: 'slab:b6' });
  notes.push('B6 slab: pits and trenches (condensate pump pit, elevator pit, pipe trench) not yet cut: positions to register from SCA-1 / A-A-8');
  // ---------------------------------------------------------------- B5 beams
  let nb = 0;
  for (const b of beamsIn) {
    const s = shapeFt(b.size);
    const ends = [[b.x0, b.z0], [b.x1, b.z1]] as const;
    const dir = norm2(b.x1 - b.x0, b.z1 - b.z0);
    const copes: [number, number][] = [[0, 0], [0, 0]];
    const trims = ends.map(([ex, ez], k) => {
      // into a column: trim everything to the column's face (distance from this end, along the beam, to the face it meets)
      // (an end set off the column's centre line, its flange still reaching the column, frames into the column's side as well)
      const sgn = k === 0 ? 1 : -1, dx = dir[0] * sgn, dz = dir[1] * sgn, ax = Math.abs(dx) > 0.5;
      for (const c of [...cols, ...posts]) if ((c.top ?? EL.storeyTop) > b.top - s.d + 0.01 && Math.abs(ex - c.x) < c.sx / 2 + (ax ? 0.05 : s.bf / 2) && Math.abs(ez - c.z) < c.sz / 2 + (ax ? s.bf / 2 : 0.05)) {
        const half = ax ? c.sx / 2 : c.sz / 2;
        const t = (c.x - ex) * dx + (c.z - ez) * dz + half + 0.005;
        return [t, t] as [number, number];
      }
      // onto a girder (an end lying on another beam's line): flanges coped to its flange edge, web to its web
      // the nearest perpendicular beam at an overlapping depth whose line the end lies on
      let g: Beam | null = null, gBest = 0.3;
      for (const h of beamsIn) {
        if (h === b) continue;
        const hd = norm2(h.x1 - h.x0, h.z1 - h.z0);
        if (Math.abs(hd[0] * dir[0] + hd[1] * dir[1]) > 0.2) continue;
        if (Math.min(h.top, b.top) - Math.max(h.top - shapeFt(h.size).d, b.top - s.d) < 0.05) continue;
        const dd = segDist(ex, ez, h); if (dd < gBest) { gBest = dd; g = h; }
      }
      if (g) {
        // trims measured from the girder's centre line (an end may be drawn past it, to the far flange)
        const gs = shapeFt(g.size), back = ax ? (g.x0 - ex) * dx : (g.z0 - ez) * dz;
        // cope the web clear of the girder's flanges (tops may differ)
        const dTop = Math.max(0, (b.top - s.tf) - (g.top - gs.tf) + 0.005), dBot = Math.max(0, (g.top - gs.d + gs.tf + 0.005) - (b.top - s.d + s.tf));
        copes[k] = [dTop, dBot];
        return [back + gs.bf / 2 + 0.01, back + gs.tw / 2 + 0.003] as [number, number];
      }
      return [0, 0] as [number, number];
    });
    wideFlange(w, [b.x0, Y(b.top), b.z0], [b.x1, Y(b.top), b.z1], b.size, { mat: 'steel_primer', src: b.src, tag: 'beam:b5', trimA: trims[0], trimB: trims[1], copeA: copes[0], copeB: copes[1] });
    nb++;
  }
  // ---------------------------------------------------------------- B5 slabs
  // a column standing on an area's edge is not cut: the slab is notched around it (the column runs through)
  for (const p of slabs) {
    let rects: R4[] = [[p.x0, p.z0, p.x1, p.z1]];
    for (const c of cols) if (!strictlyIn(c, p)) rects = rects.flatMap(r => subRect(r, [c.x - c.sx / 2, c.z - c.sz / 2, c.x + c.sx / 2, c.z + c.sz / 2]));
    for (const [x0, z0, x1, z1] of rects) w.solid({ ...boxMinMax([x0, Y(p.top - EL.b5SlabT), z0], [x1, Y(p.top), z1]), mat: 'slab', src: `${p.src}; 4 1/2" (SCA-2 note 1), the beams' top flanges cast 1/2" into it`, tag: 'slab:b5:' + p.name });
  }
  notes.push('B5 slab: small openings inside the core (pipe and duct sleeves, hatches marked X on SCA-2) not yet cut');
  // ---------------------------------------------------------------- exterior wall bracing (below grade): struts + diagonals, per wall
  let nbr = 0;
  const walls = [100, 200, 300, 400];
  for (const wall of walls) {
    const wc = per.filter(c => c.wall === wall);
    const alongX = wall === 100 || wall === 300;
    const u = (c: { x: number; z: number }) => alongX ? c.x : c.z;
    wc.sort((a, b) => u(a) - u(b));
    const line = alongX ? wc[0].z : wc[0].x;
    const depth = alongX ? wc[0].sz : wc[0].sx;
    const normal: V3 = alongX ? [0, 0, 1] : [1, 0, 0];
    const P = (uu: number, el: number): V3 => alongX ? [uu, Y(el), line] : [line, Y(el), uu];
    const byNo = (n: number) => wc.find(c => c.id === String(wall + n));
    const faces = (uu0: number, uu1: number) => wc.filter(c => u(c) > Math.min(uu0, uu1) + 0.1 && u(c) < Math.max(uu0, uu1) - 0.1);
    // struts at El 242 (H, 8" deep, sitting on the slab) and El 264 (F, 1'-1" deep, centred): column face to column face
    for (const [elC, hgt, nm] of [[242 + 4 / 12, 8 / 12, 'H'], [264, 13 / 12, 'F']] as [number, number, string][]) {
      for (let i = 0; i + 1 < wc.length; i++) {
        const a = u(wc[i]) + (alongX ? wc[i].sx : wc[i].sz) / 2, b = u(wc[i + 1]) - (alongX ? wc[i + 1].sx : wc[i + 1].sz) / 2;
        if (b - a < 0.05) continue;
        hSection(w, P(a, elC), P(b, elC), normal, { width: hgt, depth: depth - 0.02, tf: 0.75 / 12, tw: 0.5 / 12, mat: 'steel_primer', src: `SA-125..128 strut ${nm}; section ASSUMED (1-A2 spandrel/strut types to read)`, tag: `strut:${nm}` });
      }
    }
    // diagonals between El 242 work points and El 264 crossings, cut at every column they pass
    const pairs: [number, number][] = [[1, 6], [12, 6], [12, 18], [24, 18], [24, 30], [36, 30], [36, 42], [48, 42], [48, 54], [59, 54]];
    for (const [lo, hi] of pairs) {
      const A = byNo(lo), B = byNo(hi); if (!A || !B) { notes.push(`wall ${wall}: brace ${lo}->${hi} column missing`); continue; }
      const u0 = u(A), u1 = u(B), e0 = 242, e1 = 264;
      const elAt = (uu: number) => e0 + (e1 - e0) * (uu - u0) / (u1 - u0);
      const stops = [u0, ...faces(u0, u1).map(u), u1].sort((a, b) => (u1 > u0 ? a - b : b - a));
      for (let i = 0; i + 1 < stops.length; i++) {
        const ca = wc.find(c => Math.abs(u(c) - stops[i]) < 0.01)!, cb = wc.find(c => Math.abs(u(c) - stops[i + 1]) < 0.01)!;
        const half = (c: Col | typeof ca) => (alongX ? c.sx : c.sz) / 2;
        const sg = Math.sign(stops[i + 1] - stops[i]);
        const ua = stops[i] + sg * half(ca), ub = stops[i + 1] - sg * half(cb);
                // the square-cut end runs into the column until its far corner reaches the face (no wedge of light at the joint):
        // a shift of (w/2) cos(theta) along the wall, theta = the brace's angle from vertical; the near corner is then 2x that inside
        const cosT = (e1 - e0) / Math.hypot(e1 - e0, u1 - u0);
        const ext = 0.75 * cosT + 0.02;
        // at the low end the lower corner must stay on the slab on grade (it sits in the strut there): beside a narrow corner column
        // the full run-in would put it into the slab
        const L = Math.hypot(u1 - u0, e1 - e0), sinT = Math.abs(u1 - u0) / L, slope = (e1 - e0) / Math.abs(u1 - u0);
        const extA = Math.max(0, Math.min(ext, (elAt(ua) - 0.75 * sinT - (EL.slabTop + 0.01)) / slope));
        const pa = P(ua - sg * extA, elAt(ua - sg * extA)), pb = P(ub + sg * ext, elAt(ub + sg * ext));
        hSection(w, pa, pb, normal, { width: 1.5, depth: depth - 0.02, tf: 1.25 / 12, tw: 0.75 / 12, mat: 'steel_primer', src: `SA-125..128 brace ${wall + lo}->${wall + hi}; type G section 1-A2-57 (PL1 1 1/4", PL2 3/4")`, tag: 'brace:G' });
        nbr++;
      }
    }
  }
  notes.push('exterior wall: corner channels (18[42.7, 12[20.7 at x01/459 etc.) and strut sections to read from Book 1 (1-A2-45..55)');
  return { columns: cols.length, footings: nf, beams: nb, braces: nbr, slabPanels: slabs.length, notes };
}

type R4 = [number, number, number, number];
/** rectangle a minus rectangle b (x0,z0,x1,z1), as up to 4 rectangles */
function subRect(a: R4, b: R4): R4[] {
  const [ax0, az0, ax1, az1] = a, [bx0, bz0, bx1, bz1] = b;
  if (bx0 >= ax1 || bx1 <= ax0 || bz0 >= az1 || bz1 <= az0) return [a];
  const out: R4[] = [], cz0 = Math.max(az0, bz0), cz1 = Math.min(az1, bz1);
  if (bz0 > az0) out.push([ax0, az0, ax1, bz0]);
  if (bz1 < az1) out.push([ax0, bz1, ax1, az1]);
  if (bx0 > ax0) out.push([ax0, cz0, bx0, cz1]);
  if (bx1 < ax1) out.push([bx1, cz0, ax1, cz1]);
  return out.filter(r => r[2] - r[0] > 0.01 && r[3] - r[1] > 0.01);
}
function norm2(x: number, z: number): [number, number] { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; }
function segDist(px: number, pz: number, b: { x0: number; z0: number; x1: number; z1: number }): number {
  const dx = b.x1 - b.x0, dz = b.z1 - b.z0, L2 = dx * dx + dz * dz;
  const t = Math.max(0, Math.min(1, ((px - b.x0) * dx + (pz - b.z0) * dz) / L2));
  return Math.hypot(px - (b.x0 + t * dx), pz - (b.z0 + t * dz));
}

