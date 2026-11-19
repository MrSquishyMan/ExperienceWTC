// TOWER A — B6 + B5 (Sub-Levels 5 and 4, El 242'-0" / 253'-0"), STRUCTURAL: foundations, concrete, framing.
// One double-height mechanical level (the user, v2.0.2), built together.
//
// Sources:
//   positions and sizes:  data/tower_a/b6b5_rvt.json, read off the user's Revit sheets S-A-1 / S-A-2 / S-A-3 (tools/plans/extract_b6b5.py)
//   checked against:      originals SA-1, SA-2, SA-3, SCA-1, SCA-2 (1966-68), R-72 / R-73, A-A-8, A-A-9 (the originals govern)
//   concrete details:     Drawing Book WTCI-1064-L, 8-AB4 (Sub-Level 5 encasement, condensate pits & trenches, elevator pits;
//                         Sub-Level 4 sections): data/tower_a/b6_sca1.ts
//   B6 slab on grade:     SCA-1 note 1: 6" stone concrete over filter stone, top El 242'-0"
//   base plates:          SA-1: top of base plate El 240.67 (exterior), 241.00 (core) "except as noted"; pit columns on their footings
//   B5 framing:           SA-3 / S-A-3 note 1: beams +13'-2" above El 242 except as noted (a beam with no elevation takes the note's)
//   B5 slab:              SCA-2: 4 1/2", +13'-6" except as shown; plenum roofs lower (the user's markups); data/tower_a/b5_sca2.ts
//   encasement:           framing members are encased in concrete (the user, v2.0.3); columns only where specified
//                         8-AB4-8.1/8.2: 2" around the steel (not less than 1'-0" wide), into the slab above or rising to the
//                         higher slab at a step; 8-AB4-2.1: base plates (3" around) and grillages (6" around) encased to the slab;
//                         8-AB4-2.3 D-D: the struts at the foot of the exterior columns in a grade beam 8'-0" wide, El 240'-8"..242'-0"
//   exterior bracing:     SA-125..128 (struts H at El 242, F at El 264; diagonals G from work points at El 242 on columns
//                         x01, x12, x24, x36, x48, x59 to crossings at El 264 on x06, x18, x30, x42, x54); section: type G, 1-A2-57
// Coordinates: feet, origin = tower centre = Port Authority N4800.00 W10063.00 (R-64); +x east, +z south; y = El - 302.
import data from '../../data/tower_a/b6b5_rvt.json';
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import { FACE, boxMinMax, type World } from '../world/world';
import type { Terrain } from '../world/terrain';
import { wideFlange, hSection, shapeFt } from '../gen/steel';
import { planCells, subRect, clipToWells, type R4 } from '../gen/plan';
import { B5_AREAS, B5_EXTRA_BEAMS, B5_CORE_OPENINGS } from '../../data/tower_a/b5_sca2';
import { TRENCH, TRENCH_VOIDS, COND_PIT, COND_PITS, ELEV_PIT, GRADE_BEAM } from '../../data/tower_a/b6_sca1';

interface Col { id: string; x: number; z: number; sx: number; sz: number; kind: 'perimeter' | 'core' | 'intermediate' | 'post'; wall?: number; top?: number }
interface Beam { x0: number; z0: number; x1: number; z1: number; size: string; top: number; src: string }

export const EL = {
  slabTop: 242, slabT: 0.5, basePlateExt: 240 + 0.67, basePlateCore: 241.0, storeyTop: 264,
  b5BeamTop: 242 + 13 + 2 / 12, b5SlabT: 4.5 / 12, b5SlabOverBeam: 4 / 12, wallSlabT: 11 / 12, cover: 2 / 12,
};
const SRC_RVT = 'S-A-1/S-A-2/S-A-3 (user Revit) via data/tower_a/b6b5_rvt.json';
const HIDDEN = { faces: 0, occluder: false, collide: false } as const;   // steel cast in concrete: built, not drawn or traced
const WALL_IN = 103.583 - 2.2495 / 2;     // inner face of the exterior wall (perimeter column inner face)

export interface BuildReport { columns: number; footings: number; beams: number; braces: number; slabPanels: number; extended: number; notes: string[] }

export function buildTowerA_B6B5(w: World, ter: Terrain, upper?: { slabs: { r: R4; top: number; t: number }[]; top: number }): BuildReport {
  const notes: string[] = [];
  const BURIED = 2;   // ft: lightmap texel for what lies under the slab on grade (seen only by flying through the ground)
  const Y = yOf;
  const cols: Col[] = [
    ...data.perimeter_columns.map(c => ({ ...c, kind: 'perimeter' as const })),
    ...data.core_columns.map(c => ({ id: c.id, x: c.x, z: c.z, sx: c.sx, sz: c.sz, kind: 'core' as const })),
    ...data.intermediate_columns.map(c => ({ id: c.id, x: c.x, z: c.z, sx: c.sx, sz: c.sz, kind: 'intermediate' as const })),
  ];
  const per = data.perimeter_columns;
  const fp = (c: Col): R4 => [c.x - c.sx / 2, c.z - c.sz / 2, c.x + c.sx / 2, c.z + c.sz / 2];

  // ================================================================ B5 framing
  const inTower = (b: { x0: number; z0: number; x1: number; z1: number }) => Math.max(Math.abs(b.x0), Math.abs(b.x1), Math.abs(b.z0), Math.abs(b.z1)) < 104;
  const dropped = data.b5_beams.filter(b => !inTower(b));
  if (dropped.length) notes.push(`${dropped.length} S-A-3 beams outside the tower's walls left out (subgrade, not this round)`);
  const areaTop = (mx: number, mz: number) => {
    let best: number | null = null;
    for (const A of B5_AREAS) for (const [x0, z0, x1, z1] of A.rects) if (mx > x0 - 0.3 && mx < x1 + 0.3 && mz > z0 - 0.3 && mz < z1 + 0.3) best = Math.max(best ?? -1, A.top);
    return best;
  };
  // the '+8'-10"' the extraction attached to the 12B16.5 on x -14.38 is a stray label: no elevation on SCA-2 -> the note's +13'-2"
  const STRAY = (b: { x0: number; z0: number; top_rel: number | null }) => b.top_rel != null && Math.abs(b.x0 + 14.375) < 0.01 && Math.abs(b.z0 - 7.708) < 0.01;
  const beams: Beam[] = clipToWells([
    ...data.b5_beams.filter(inTower).map(b0 => {
      const b = STRAY(b0) ? { ...b0, top_rel: null } : b0;
      const at = areaTop((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2);
      return { x0: b.x0, z0: b.z0, x1: b.x1, z1: b.z1, size: b.size!, top: 242 + (b.top_rel ?? (at != null ? at - EL.b5SlabOverBeam : EL.b5BeamTop - 242)), src: SRC_RVT + ' B5 beam ' + b.size + (b.top_rel != null ? '' : at != null ? ` (top from its slab area's labels, +${(at * 12 - 4) / 12})` : ' (note 1: +13\'-2")') };
    }),
    ...B5_EXTRA_BEAMS.map(b => ({ x0: b.x0, z0: b.z0, x1: b.x1, z1: b.z1, size: b.size, top: 242 + b.top_rel, src: b.src })),
  ], [[77.0, -102.46, 89.5, -94.6]]);   // stair J-4 well (A-A-18 El 253)
  const sh = (b: Beam) => shapeFt(b.size);
  const encW = (b: Beam) => Math.max(sh(b).bf + 2 * EL.cover, 1.0);
  const encBot = (b: Beam) => b.top - sh(b).d - EL.cover;

  // pipe posts (3 1/2" std pipe, SA-3 note 3) up to the encasement of the highest beam they carry; lower beams frame into their sides
  const posts: Col[] = data.pipe_posts.map((p, i) => {
    let top = 0;
    for (const b of beams) if (segDist(p.x, p.z, b) < 1.0) top = Math.max(top, encBot(b));
    return { id: 'PP' + (i + 1), x: p.x, z: p.z, sx: 4 / 12, sz: 4 / 12, kind: 'post' as const, top: top || EL.b5BeamTop - 1.5 };
  });
  const colTop = upper?.top ?? EL.storeyTop;
  const reach = (c: Col) => c.top ?? colTop;

  // ---------------------------------------------------------------- ends drawn short of what they frame into
  // On the framing plans a beam line stopping short of a column or a girder is the drafting sign of a connection (the user, v2.0.3);
  // a line running on past it, or meeting another line against a face, is not connected.  Such ends are carried to the column face
  // or the girder's centre line (no further than 2'-0").
  let extended = 0;
  const MAXGAP = 2.0;
  const perp = (a: Beam, b: Beam) => { const da = norm2(a.x1 - a.x0, a.z1 - a.z0), db = norm2(b.x1 - b.x0, b.z1 - b.z0); return Math.abs(da[0] * db[0] + da[1] * db[1]) < 0.2; };
  const depthsMeet = (a: Beam, b: Beam) => Math.min(a.top, b.top) - Math.max(encBot(a), encBot(b)) > -0.01;   // their casings meet
  for (const b of beams) {
    for (const k of [0, 1]) {
      const ex = k === 0 ? b.x0 : b.x1, ez = k === 0 ? b.z0 : b.z1;
      const d = norm2(k === 0 ? b.x0 - b.x1 : b.x1 - b.x0, k === 0 ? b.z0 - b.z1 : b.z1 - b.z0);   // outward at this end
      const ax = Math.abs(d[0]) > 0.5, s = sh(b), bot = b.top - s.d;
      let best = Infinity, connected = false;
      for (const c of [...cols, ...posts]) {
        if (reach(c) < bot + 0.01) continue;
        const along = (c.x - ex) * d[0] + (c.z - ez) * d[1], hA = (ax ? c.sx : c.sz) / 2, lat = ax ? Math.abs(c.z - ez) : Math.abs(c.x - ex), hL = (ax ? c.sz : c.sx) / 2;
        if (lat > hL + s.bf / 2) continue;
        const t = along - hA;
        if (t <= 0.02 && along + hA > -0.05) connected = true;
        else if (t > 0.02 && t <= MAXGAP) best = Math.min(best, t);
      }
      for (const g of beams) {
        if (g === b || !perp(b, g) || !depthsMeet(b, g)) continue;
        const t = ax ? (g.x0 - ex) * d[0] : (g.z0 - ez) * d[1];
        const lo = ax ? Math.min(g.z0, g.z1) : Math.min(g.x0, g.x1), hi = ax ? Math.max(g.z0, g.z1) : Math.max(g.x0, g.x1), v = ax ? ez : ex;
        if (v < lo - 0.3 || v > hi + 0.3) continue;
        if (Math.abs(t) <= 0.3) connected = true;
        else if (t > 0.3 && t <= MAXGAP) best = Math.min(best, t);
      }
      if (connected || !isFinite(best)) continue;
      if (k === 0) { b.x0 += d[0] * best; b.z0 += d[1] * best; } else { b.x1 += d[0] * best; b.z1 += d[1] * best; }
      extended++;
    }
  }
  notes.push(`${extended} beam ends drawn short of a column or girder carried to it (the drafting sign of a connection)`);

  // ---------------------------------------------------------------- end conditions: steel trims, encasement ends
  type End = { trim: [number, number]; cope: [number, number]; enc: number };
  const ends = new Map<Beam, End[]>();
  for (const b of beams) {
    const s = sh(b), dir = norm2(b.x1 - b.x0, b.z1 - b.z0);
    ends.set(b, [0, 1].map(k => {
      const ex = k === 0 ? b.x0 : b.x1, ez = k === 0 ? b.z0 : b.z1;
      const sgn = k === 0 ? 1 : -1, dx = dir[0] * sgn, dz = dir[1] * sgn, ax = Math.abs(dx) > 0.5;   // (dx, dz) points into the beam
      for (const c of [...cols, ...posts]) if (reach(c) > b.top - s.d + 0.01 && Math.abs(ex - c.x) < c.sx / 2 + (ax ? 0.05 : s.bf / 2) && Math.abs(ez - c.z) < c.sz / 2 + (ax ? s.bf / 2 : 0.05)) {
        const t = (c.x - ex) * dx + (c.z - ez) * dz + (ax ? c.sx / 2 : c.sz / 2) + 0.005;
        return { trim: [t, t], cope: [0, 0], enc: t } as End;
      }
      let g: Beam | null = null, gBest = 0.3;
      for (const h of beams) {
        if (h === b || !perp(b, h) || !depthsMeet(b, h)) continue;
        const dd = segDist(ex, ez, h); if (dd < gBest) { gBest = dd; g = h; }
      }
      if (g) {
        const gs = sh(g), back = ax ? (g.x0 - ex) * dx : (g.z0 - ez) * dz;
        const dTop = Math.max(0, (b.top - s.tf) - (g.top - gs.tf) + 0.005), dBot = Math.max(0, (g.top - gs.d + gs.tf + 0.005) - (b.top - s.d + s.tf));
        return { trim: [back + gs.bf / 2 + 0.01, back + gs.tw / 2 + 0.003], cope: [dTop, dBot], enc: back + encW(g) / 2 } as End;
      }
      // a collinear beam continuing from this end: the casing runs on into it; otherwise the casing closes 2" past the steel
      const abut = beams.some(h => h !== b && !perp(b, h) && (Math.hypot(h.x0 - ex, h.z0 - ez) < 0.05 || Math.hypot(h.x1 - ex, h.z1 - ez) < 0.05));
      return { trim: [0, 0], cope: [0, 0], enc: abut ? 0 : -EL.cover } as End;
    }));
  }

  // ---------------------------------------------------------------- B5 slab rectangles; casing pieces and their tops
  // A casing reaches up to the slab over it; at a step or a slab's edge it rises to the higher slab's top; where a beam passes
  // through a lower slab (a +13'-2" beam into a plenum roof: the user's markup) it rises to its own level's top and the lower slab
  // is cut round it; with no slab at all it closes 2" over the steel.
  const rectsOf = B5_AREAS.flatMap(A => A.rects.map(r => ({ r, top: 242 + A.top, name: A.name, src: A.src })));
  type Slab = { r: R4; top: number; t: number; name: string; src: string };
  const slabs: Slab[] = rectsOf.flatMap(R => R.r[0] < -WALL_IN - 0.01
    ? [{ r: [R.r[0], R.r[1], -WALL_IN, R.r[3]] as R4, top: R.top, t: EL.wallSlabT, name: R.name, src: R.src }, { r: [-WALL_IN, R.r[1], R.r[2], R.r[3]] as R4, top: R.top, t: EL.b5SlabT, name: R.name, src: R.src }]
    : [{ r: R.r, top: R.top, t: EL.b5SlabT, name: R.name, src: R.src }]);
  type Piece = { r: R4; y0: number; y1: number; b: Beam };
  const pieces: Piece[] = [];
  for (const b of beams) {
    const [A, B] = ends.get(b)!;
    const L = Math.hypot(b.x1 - b.x0, b.z1 - b.z0), d = norm2(b.x1 - b.x0, b.z1 - b.z0), hw = encW(b) / 2;
    const alongX = Math.abs(d[0]) > 0.5, line = alongX ? b.z0 : b.x0;
    const s0 = alongX ? b.x0 + d[0] * A.enc : b.z0 + d[1] * A.enc, s1 = alongX ? b.x0 + d[0] * (L - B.enc) : b.z0 + d[1] * (L - B.enc);
    const lo = Math.min(s0, s1), hi = Math.max(s0, s1);
    if (hi - lo < 0.02) continue;
    // split where slab rectangles' edges cross the beam
    const cutsAt = [...new Set(rectsOf.flatMap(R => alongX ? [R.r[0], R.r[2]] : [R.r[1], R.r[3]]).filter(v => v > lo + 0.05 && v < hi - 0.05))].sort((p, q) => p - q);
    const stops = [lo, ...cutsAt, hi];
    for (let i = 0; i + 1 < stops.length; i++) {
      const a = stops[i], c = stops[i + 1], m = (a + c) / 2;
      const mx = alongX ? m : line, mz = alongX ? line : m;
      let top = -Infinity;
      for (const R of rectsOf) {
        const [x0, z0, x1, z1] = R.r;
        const e0 = alongX ? z0 : x0, e1 = alongX ? z1 : x1, s0r = alongX ? x0 : z0, s1r = alongX ? x2(R.r) : z2(R.r);
        if (m < s0r - 0.01 || m > s1r + 0.01) continue;
        if (Math.abs(line - e0) < 0.1 || Math.abs(line - e1) < 0.1) top = Math.max(top, R.top);                    // on its edge
        else if (line > e0 && line < e1 && mx >= x0 - 0.01 && mx <= x1 + 0.01 && mz >= z0 - 0.01 && mz <= z1 + 0.01) {
          const under = R.top - EL.b5SlabT;
          top = Math.max(top, under >= b.top - 0.5 / 12 - 0.01 ? under : b.top + EL.b5SlabOverBeam);              // under it / through it
        }
      }
      if (!isFinite(top)) top = b.top + EL.cover;
      const r: R4 = alongX ? [a, line - hw, c, line + hw] : [line - hw, a, line + hw, c];
      pieces.push({ r, y0: encBot(b), y1: top, b });
    }
  }
  // casings stop at the columns they meet and at casings already placed (crossing / side-by-side beams share one casing)
  const casingsB5: Piece[] = [];
  for (const p of pieces) {
    let rs: R4[] = [p.r];
    for (const c of [...cols, ...posts]) if (reach(c) > p.y0) rs = rs.flatMap(q => subRect(q, fp(c)));
    for (const o of casingsB5) if (o.y1 > p.y0 + 0.01 && o.y0 < p.y1 - 0.01) rs = rs.flatMap(q => subRect(q, o.r));
    for (const r of rs) casingsB5.push({ r, y0: p.y0, y1: p.y1, b: p.b });
  }

  // ================================================================ exterior wall bracing geometry (needed by the slabs it passes)
  type Brace = { wall: number; pa: V3; pb: V3; normal: V3; depth: number; src: string; u0: number; u1: number; e0: number; e1: number };
  const braces: Brace[] = [];
  const struts: { a: V3; b: V3; normal: V3; depth: number; nm: string; el: number; hgt: number }[] = [];
  for (const wall of [100, 200, 300, 400]) {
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
    // struts: H at the foot, inside the grade beam (8-AB4-2.3 D-D: just under the slab's top), F at El 264
    for (const [elC, hgt, nm] of [[241 + 1 / 12, 8 / 12, 'H'], [264, 13 / 12, 'F']] as [number, number, string][]) {
      for (let i = 0; i + 1 < wc.length; i++) {
        const a = u(wc[i]) + (alongX ? wc[i].sx : wc[i].sz) / 2, b = u(wc[i + 1]) - (alongX ? wc[i + 1].sx : wc[i + 1].sz) / 2;
        if (b - a < 0.05) continue;
        struts.push({ a: P(a, elC), b: P(b, elC), normal, depth, nm, el: elC, hgt });
      }
    }
    const pairs: [number, number][] = [[1, 6], [12, 6], [12, 18], [24, 18], [24, 30], [36, 30], [36, 42], [48, 42], [48, 54], [59, 54]];
    for (const [lo, hi] of pairs) {
      const A = byNo(lo), B = byNo(hi); if (!A || !B) { notes.push(`wall ${wall}: brace ${lo}->${hi} column missing`); continue; }
      const u0 = u(A), u1 = u(B), e0 = 242, e1 = 264;
      const elAt = (uu: number) => e0 + (e1 - e0) * (uu - u0) / (u1 - u0);
      const stops = [u0, ...faces(u0, u1).map(u), u1].sort((a, b) => (u1 > u0 ? a - b : b - a));
      for (let i = 0; i + 1 < stops.length; i++) {
        const ca = wc.find(c => Math.abs(u(c) - stops[i]) < 0.01)!, cb = wc.find(c => Math.abs(u(c) - stops[i + 1]) < 0.01)!;
        const half = (c: typeof ca) => (alongX ? c.sx : c.sz) / 2;
        const sg = Math.sign(stops[i + 1] - stops[i]);
        const ua = stops[i] + sg * half(ca), ub = stops[i + 1] - sg * half(cb);
        // the square-cut end runs into the column until its far corner reaches the face (no wedge of light at the joint)
        const cosT = (e1 - e0) / Math.hypot(e1 - e0, u1 - u0);
        const ext = 0.75 * cosT + 0.02;
        // at the low end the lower corner stays on the grade beam's top (El 242)
        const L = Math.hypot(u1 - u0, e1 - e0), sinT = Math.abs(u1 - u0) / L, slope = (e1 - e0) / Math.abs(u1 - u0);
        const extA = Math.max(0, Math.min(ext, (elAt(ua) - 0.75 * sinT - (EL.slabTop + 0.01)) / slope));
        const pa = P(ua - sg * extA, elAt(ua - sg * extA)), pb = P(ub + sg * ext, elAt(ub + sg * ext));
        braces.push({ wall, pa, pb, normal, depth, src: `SA-125..128 brace ${wall + lo}->${wall + hi}; type G section 1-A2-57 (PL1 1 1/4", PL2 3/4")`, u0: ua - sg * extA, u1: ub + sg * ext, e0: elAt(ua - sg * extA), e1: elAt(ub + sg * ext) });
      }
    }
  }
  /** plan rectangles a brace occupies through an elevation band (the slab it passes through), across the full wall depth */
  const braceCuts = (y0: number, y1: number): R4[] => braces.flatMap(B => {
    const lo = Math.min(B.e0, B.e1), hi = Math.max(B.e0, B.e1);
    if (hi < y0 || lo > y1) return [];
    const uAt = (el: number) => B.u0 + (B.u1 - B.u0) * (Math.max(lo, Math.min(hi, el)) - B.e0) / (B.e1 - B.e0);
    const cosV = Math.abs(B.e1 - B.e0) / Math.hypot(B.e1 - B.e0, B.u1 - B.u0), hw = 0.75 / cosV + 0.02;
    const ua = Math.min(uAt(y0), uAt(y1)) - hw, ub = Math.max(uAt(y0), uAt(y1)) + hw;
    const line = B.wall === 100 || B.wall === 300 ? B.pa[2] : B.pa[0], hd = B.depth / 2 + 0.02;
    return B.wall === 100 || B.wall === 300 ? [[ua, line - hd, ub, line + hd] as R4] : [[line - hd, ua, line + hd, ub] as R4];
  });

  // ================================================================ B6: the slab on grade and what is cast in it (plan layers)
  const GB_OUT = 103.583 + GRADE_BEAM.half, GB_IN = 103.583 - GRADE_BEAM.half;
  const grow = (r: R4, d: number): R4 => [r[0] - d, r[1] - d, r[2] + d, r[3] + d];
  const pitCols = cols.filter(c => ELEV_PIT.colEncase.includes(c.id));
  const layers: { r: R4; cls: string }[] = [
    { r: [-GB_OUT, -GB_OUT, GB_OUT, GB_OUT], cls: 'band' },
    { r: [-GB_IN, -GB_IN, GB_IN, GB_IN], cls: 'slab' },
    ...COND_PITS.map(p => ({ r: grow(p.inner, COND_PIT.wall), cls: 'cpWall' })),
    ...TRENCH_VOIDS.map(t => ({ r: grow(t.r, TRENCH.wall), cls: 'tWall' })),
    ...TRENCH_VOIDS.map(t => ({ r: t.r, cls: 'tVoid' })),
    ...COND_PITS.map(p => ({ r: p.inner, cls: 'cpFloor' })),
    ...COND_PITS.map(p => ({ r: p.sump, cls: 'cpSump' })),
    { r: ELEV_PIT.outer, cls: 'epWall' },
    ...pitCols.map(c => ({ r: [c.x - c.sx / 2 - EL.cover, c.z - c.sz / 2 - EL.cover, Math.min(c.x + c.sx / 2 + EL.cover, ELEV_PIT.inner[0]), c.z + c.sz / 2 + EL.cover] as R4, cls: 'epWall' })),
    { r: ELEV_PIT.inner, cls: 'epFloor' },
    { r: [ELEV_PIT.sump.c[0] - ELEV_PIT.sump.half, ELEV_PIT.sump.c[1] - ELEV_PIT.sump.half, ELEV_PIT.sump.c[0] + ELEV_PIT.sump.half, ELEV_PIT.sump.c[1] + ELEV_PIT.sump.half], cls: 'epSump' },
    ...cols.map(c => ({ r: fp(c), cls: 'hole' })),   // every column stands through the B6 concrete: no face is laid under it
  ];
  const cpBot = EL.slabTop - COND_PIT.depth - COND_PIT.sumpDepth - COND_PIT.floor;   // floor thickened to take the sump
  const tBot = EL.slabTop - TRENCH.depth - TRENCH.floor;
  const CLS: Record<string, { y0: number; y1: number; src: string; open?: boolean }> = {
    band: { y0: GRADE_BEAM.bot, y1: EL.slabTop, src: GRADE_BEAM.src },
    slab: { y0: EL.slabTop - EL.slabT, y1: EL.slabTop, src: 'SCA-1 note 1: 6" slab on filter stone, top El 242\'-0"' },
    tWall: { y0: tBot, y1: EL.slabTop, src: '8-AB4-3.2 sect. C-C: trench, 6" walls, 2\'-1" deep, 6" floor' },
    tVoid: { y0: tBot, y1: EL.slabTop - TRENCH.depth, src: '8-AB4-3.2 sect. C-C: trench floor' },
    cpWall: { y0: cpBot, y1: EL.slabTop, src: '8-AB4-3.1/3.2: condensate pit, 1\'-0" walls' },
    cpFloor: { y0: cpBot, y1: EL.slabTop - COND_PIT.depth, src: '8-AB4-3.2 sect. B-B: condensate pit floor, 5\'-7" below El 242' },
    cpSump: { y0: cpBot, y1: EL.slabTop - COND_PIT.depth - COND_PIT.sumpDepth, src: '8-AB4-3.1 detail A: sump pit 1\'-2" deep' },
    epWall: { y0: ELEV_PIT.floorBot, y1: EL.slabTop, src: ELEV_PIT.src },
    epFloor: { y0: ELEV_PIT.floorBot, y1: ELEV_PIT.floorTop, src: ELEV_PIT.src },
    epSump: { y0: ELEV_PIT.floorBot, y1: ELEV_PIT.sump.top, src: '8-AB4-4.1: sump pit 1\'-6" dia. to El 225\'-10" (drawn square)' },
  };
  const cells = planCells(layers);
  // a cell's side is built only where some of it looks onto something lower (a trench, a pit, the ground past the slab's edge):
  // sides against equal or higher concrete, or against a column standing through, are never seen
  const topAt = (x: number, z: number): number => {
    for (const [cls, rects] of cells) for (const q of rects) if (x > q[0] && x < q[2] && z > q[1] && z < q[3]) return CLS[cls] ? CLS[cls].y1 : Infinity;
    return -Infinity;
  };
  const sideOpen = (r: R4, y1: number, side: 'px' | 'nx' | 'pz' | 'nz') => {
    const e = 0.01, n = Math.max(2, Math.ceil(((side === 'px' || side === 'nx') ? r[3] - r[1] : r[2] - r[0]) / 0.25));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const [x, z] = side === 'px' ? [r[2] + e, r[1] + t * (r[3] - r[1])] : side === 'nx' ? [r[0] - e, r[1] + t * (r[3] - r[1])]
        : side === 'pz' ? [r[0] + t * (r[2] - r[0]), r[3] + e] : [r[0] + t * (r[2] - r[0]), r[1] - e];
      if (topAt(x, z) < y1 - 0.01) return true;
    }
    return false;
  };
  for (const [cls, rects] of cells) {
    const C = CLS[cls]; if (!C) continue;   // 'hole': a column standing through
    for (const r of rects) {
      const faces = FACE.PY | (sideOpen(r, C.y1, 'px') ? FACE.PX : 0) | (sideOpen(r, C.y1, 'nx') ? FACE.NX : 0) | (sideOpen(r, C.y1, 'pz') ? FACE.PZ : 0) | (sideOpen(r, C.y1, 'nz') ? FACE.NZ : 0);
      w.solid({ ...boxMinMax([r[0], Y(C.y0), r[1]], [r[2], Y(C.y1), r[3]]), mat: 'slab', faces, src: C.src, tag: 'b6:' + cls });
      if (C.y0 < EL.slabTop - EL.slabT - 0.01) ter.excavate(r[0], r[1], r[2], r[3], Y(C.y0), 'under ' + cls);
    }
  }
  /** the lowest underside of B6 concrete over a plan rectangle (where a casing below it must stop) */
  const b6Under = (r: R4) => {
    let y = EL.slabTop - EL.slabT;
    for (const [cls, rects] of cells) { const C = CLS[cls]; if (!C) continue; for (const q of rects) if (q[0] < r[2] - 1e-3 && q[2] > r[0] + 1e-3 && q[1] < r[3] - 1e-3 && q[3] > r[1] + 1e-3) y = Math.min(y, C.y0); }
    return y;
  };

  // ================================================================ columns: base -> (hidden in concrete) -> B6 -> B5 slab -> El 264
  const strictlyIn = (c: Col, r: R4) => c.x > r[0] + 0.01 && c.x < r[2] - 0.01 && c.z > r[1] + 0.01 && c.z < r[3] - 0.01;
  const footingOf = (c: Col) => data.footings.find(f => Math.abs(f.x - c.x) < f.sx / 2 && Math.abs(f.z - c.z) < f.sz / 2);
  const PIT_LEVEL = 228;   // footings this deep carry their column straight from the footing (elevator pit floor)
  for (const c of cols) {
    const f = footingOf(c);
    const pitCol = !!f && f.top! < PIT_LEVEL;
    const plateTop = pitCol ? f!.top! + 1 / 3 : c.kind === 'perimeter' ? EL.basePlateExt : EL.basePlateCore;
    const vis = ELEV_PIT.colInPit.includes(c.id) ? ELEV_PIT.floorTop : EL.slabTop;
    w.solid({ ...boxMinMax([c.x - c.sx / 2, Y(plateTop), c.z - c.sz / 2], [c.x + c.sx / 2, Y(vis), c.z + c.sz / 2]), mat: 'steel_primer', ...HIDDEN, src: SRC_RVT + ` col ${c.id} (cast in the concrete below the floor)`, tag: `col:${c.kind}:${c.id}:cast` });
    const cuts: [number, number][] = vis < EL.slabTop ? [[EL.slabTop, EL.slabTop]] : [];   // a column rising out of a pit: its run splits at the floor
    for (const p of [...slabs, ...(upper?.slabs ?? [])]) if (strictlyIn(c, p.r)) cuts.push([p.top - p.t, p.top]);
    cuts.sort((a, b) => a[0] - b[0]);
    let y0 = vis;
    const runs: [number, number][] = [];
    for (const [a, b] of cuts) { if (a > y0) runs.push([y0, a]); y0 = Math.max(y0, b); }
    if (colTop - y0 > 0.01) runs.push([y0, colTop]);
    runs.forEach(([a, b], i) => {
      const faces = FACE.SIDES | (i === runs.length - 1 ? FACE.PY : 0);
      w.solid({ ...boxMinMax([c.x - c.sx / 2, Y(a), c.z - c.sz / 2], [c.x + c.sx / 2, Y(b), c.z + c.sz / 2]), mat: 'steel_primer', faces, src: SRC_RVT + ` col ${c.id}`, tag: `col:${c.kind}:${c.id}` });
    });
  }
  for (const p of posts) {
    const r = p.sx / 2;   // 3 1/2" std pipe: 4.0" OD (drawn square until a round-section generator exists)
    w.solid({ ...boxMinMax([p.x - r, Y(EL.slabTop), p.z - r], [p.x + r, Y(p.top!), p.z + r]), mat: 'steel_primer', faces: FACE.SIDES, src: 'SA-1 (PP) / SA-3 note 3: 3 1/2" std pipe post; on a 14x14 pier (8-AB4-2.3 E-E); top under the casing of the highest beam it carries', tag: 'post' });
  }

  // ================================================================ footings, base plates, grillages and their casings
  let nf = 0;
  for (const f of data.footings) {
    const top = f.top!, bottom = top - 3;   // R-73: depth of footing 3'-0" min.; R-72 gives deeper bottoms for some (to add)
    w.solid({ ...boxMinMax([f.x - f.sx / 2, Y(bottom), f.z - f.sz / 2], [f.x + f.sx / 2, Y(top), f.z + f.sz / 2]), mat: 'concrete', faces: FACE.ALL & ~FACE.NY, src: 'S-A-1 footing (top El per plan); bottom ASSUMED top - 3\'-0" (R-73 min.)', tag: 'footing', texel: BURIED });
    ter.excavate(f.x - f.sx / 2, f.z - f.sz / 2, f.x + f.sx / 2, f.z + f.sz / 2, Y(bottom), 'footing pit');
    nf++;
  }
  const casings: R4[] = [];
  for (const c of cols) {
    const f = footingOf(c);
    if (!f) { notes.push(`column ${c.id}: no footing under it on S-A-1`); continue; }
    const fr: R4 = [f.x - f.sx / 2, f.z - f.sz / 2, f.x + f.sx / 2, f.z + f.sz / 2];
    const px = c.sx / 2 + 0.5, pz = c.sz / 2 + 0.5;   // SA-1 typical detail: base plate 6" past the column each side
    if (f.top! < PIT_LEVEL) {   // pit columns: plate straight on the footing, in the pit's floor
      w.solid({ ...boxMinMax([c.x - px, Y(f.top!), c.z - pz], [c.x + px, Y(f.top! + 1 / 3), c.z + pz]), mat: 'steel', ...HIDDEN, src: 'SA-1 base plate on the footing (pit level); T ASSUMED', tag: 'baseplate' });
      continue;
    }
    const plateTop = c.kind === 'perimeter' ? EL.basePlateExt : EL.basePlateCore;
    const pb = Math.max(plateTop - (c.kind === 'perimeter' ? 0.5 : 1 / 3), f.top!);   // plate T ASSUMED (SA-152 base plate schedule to read)
    w.solid({ ...boxMinMax([c.x - px, Y(pb), c.z - pz], [c.x + px, Y(plateTop), c.z + pz]), mat: 'steel', ...HIDDEN, src: 'SA-1 typical base plate detail; T ASSUMED', tag: 'baseplate' });
    const gs = shapeFt('14WF43'), gd = gs.d;
    const grill = pb - f.top! > 2 * gd + 0.02;
    if (grill) {
      // grillage (SA-151/152 typical): two tiers of beams crossing under the plate; ASSUMED up to 6 beams a tier, 14WF43, on a pier
      for (let t = 0; t < 2; t++) {
        const yTop = pb - t * gd, alongX = t === 0;
        const span = Math.min(alongX ? f.sx : f.sz, (alongX ? c.sx : c.sz) + 3), cr = Math.min((alongX ? f.sz : f.sx) * 0.8, 6 * 0.75);
        const nb = Math.max(2, Math.min(6, Math.floor(cr / (gs.bf + 0.08))));
        for (let i = 0; i < nb; i++) {
          const off = -cr / 2 + (i + 0.5) * cr / nb;
          const a: V3 = alongX ? [c.x - span / 2, Y(yTop), c.z + off] : [c.x + off, Y(yTop), c.z - span / 2];
          const b: V3 = alongX ? [c.x + span / 2, Y(yTop), c.z + off] : [c.x + off, Y(yTop), c.z + span / 2];
          wideFlange(w, a, b, '14WF43', { mat: 'steel', src: 'SA-151/152 typical grillage; count and size ASSUMED', tag: 'grillage', hidden: true });
        }
      }
    }
    // the casing: 8-AB4-2.1 B-B (grillage: 6" in from the footing's edge) or A-A (base plate: 3" around), up to the concrete above
    let r: R4 = grill ? [fr[0] + 0.5, fr[1] + 0.5, fr[2] - 0.5, fr[3] - 0.5] : [c.x - px - 0.25, c.z - pz - 0.25, c.x + px + 0.25, c.z + pz + 0.25];
    r = [Math.max(r[0], fr[0]), Math.max(r[1], fr[1]), Math.min(r[2], fr[2]), Math.min(r[3], fr[3])];
    for (const q of casings) {   // two casings meeting: the later one stops at the earlier one's face (along the shorter overlap)
      if (q[0] >= r[2] || q[2] <= r[0] || q[1] >= r[3] || q[3] <= r[1]) continue;
      const ox = Math.min(q[2], r[2]) - Math.max(q[0], r[0]), oz = Math.min(q[3], r[3]) - Math.max(q[1], r[1]);
      if (ox < oz) { if (c.x > (q[0] + q[2]) / 2) r[0] = q[2]; else r[2] = q[0]; } else { if (c.z > (q[1] + q[3]) / 2) r[1] = q[3]; else r[3] = q[1]; }
    }
    const top = Math.min(c.kind === 'perimeter' ? GRADE_BEAM.bot : EL.slabTop - EL.slabT, b6Under(r));
    if (top - f.top! > 0.01 && r[2] - r[0] > 0.05 && r[3] - r[1] > 0.05) {
      w.solid({ ...boxMinMax([r[0], Y(f.top!), r[1]], [r[2], Y(top), r[3]]), mat: 'concrete', faces: FACE.ALL & ~FACE.NY, src: grill ? '8-AB4-2.1 sect. B-B: grillage encased, 6" inside the footing\'s edge, to the slab' : '8-AB4-2.1 sect. A-A: base plate encased (3" around), to the slab', tag: 'casing:base', texel: BURIED });
      casings.push(r);
    }
  }

  // ================================================================ B5 beams (steel cast in) and their casings
  let nb = 0;
  for (const b of beams) {
    const [A, B] = ends.get(b)!;
    wideFlange(w, [b.x0, Y(b.top), b.z0], [b.x1, Y(b.top), b.z1], b.size, { mat: 'steel_primer', src: b.src, tag: 'beam:b5', trimA: A.trim, trimB: B.trim, copeA: A.cope, copeB: B.cope, hidden: true });
    nb++;
  }
  for (const p of casingsB5) w.solid({ ...boxMinMax([p.r[0], Y(p.y0), p.r[1]], [p.r[2], Y(p.y1), p.r[3]]), mat: 'concrete', src: `${p.b.src}; encased (the user v2.0.3; 8-AB4-8.1/8.2: 2" around, 1'-0" min. wide)`, tag: 'casing:b5' });

  // ================================================================ B5 slabs
  // a column standing on a slab's edge is notched round (it runs through); in the exterior wall the diagonals pass through it
  let nPanels = 0;
  for (const p of slabs) {
    let rects: R4[] = [p.r];
    for (const c of cols) if (!strictlyIn(c, p.r)) rects = rects.flatMap(q => subRect(q, fp(c)));
    for (const q of B5_CORE_OPENINGS) rects = rects.flatMap(r => subRect(r, q.r));
    if (p.r[0] < -WALL_IN + 0.01) for (const cut of braceCuts(p.top - p.t, p.top)) rects = rects.flatMap(q => subRect(q, cut));
    for (const k of casingsB5) if (k.y1 > p.top - p.t + 0.01 && k.y0 < p.top - 0.01) rects = rects.flatMap(q => subRect(q, k.r));
    for (const [x0, z0, x1, z1] of rects) { w.solid({ ...boxMinMax([x0, Y(p.top - p.t), z0], [x1, Y(p.top), z1]), mat: 'slab', src: `${p.src}; ${p.t > 0.5 ? '11" in the exterior wall (8-AB4-8.4 P-P)' : '4 1/2" (SCA-2 note 1)'}`, tag: 'slab:b5:' + p.name }); nPanels++; }
  }
  notes.push('B5 slab: small openings inside the core (pipe and duct sleeves, hatches marked X on SCA-2) not yet cut');

  // ================================================================ exterior wall bracing: build
  for (const s of struts) {
    hSection(w, s.a, s.b, s.normal, { width: s.hgt, depth: s.depth - 0.02, tf: 0.75 / 12, tw: 0.5 / 12, mat: 'steel_primer', src: `SA-125..128 strut ${s.nm}; section ASSUMED (1-A2 spandrel/strut types to read)${s.nm === 'H' ? '; in the grade beam (8-AB4-2.3 D-D)' : ''}`, tag: `strut:${s.nm}`, hidden: s.nm === 'H' });
  }
  for (const B of braces) hSection(w, B.pa, B.pb, B.normal, { width: 1.5, depth: B.depth - 0.02, tf: 1.25 / 12, tw: 0.75 / 12, mat: 'steel_primer', src: B.src, tag: 'brace:G' });
  notes.push('exterior wall: corner channels (18[42.7, 12[20.7) and strut sections to read from Book 1 (1-A2-45..55); the grade beam\'s corners (8-AB4-2.6 K1..K5, top El 243\'-6") not yet shaped');
  return { columns: cols.length, footings: nf, beams: nb, braces: braces.length, slabPanels: nPanels, extended, notes };
}

function x2(r: R4) { return r[2]; }
function z2(r: R4) { return r[3]; }
function norm2(x: number, z: number): [number, number] { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; }
function segDist(px: number, pz: number, b: { x0: number; z0: number; x1: number; z1: number }): number {
  const dx = b.x1 - b.x0, dz = b.z1 - b.z0, L2 = dx * dx + dz * dz;
  const t = Math.max(0, Math.min(1, ((px - b.x0) * dx + (pz - b.z0) * dz) / L2));
  return Math.hypot(px - (b.x0 + t * dx), pz - (b.z0 + t * dz));
}
