// BOTH TOWERS — THE EXTERIOR WALL FROM THE EL 318 SPLICE TO THE TOP OF THE TREES (El 418'-11 1/2"), plate by plate (v2.0.21).
// Data: data/upper.json from tools/plans/upper.py (its header lists the sheets).  Readings: docs/readings/upper_to_floor9.md.
//
// EL 318 - 363 (Drawing Book 1, 1-A2 / 1-B2 -7, 8 schedules; types 1-A2-23 .. 33 / 1-B2-27 .. 38; 1-A2-41, 58, 59):
//   one piece per column, boxes as below: 6000 / 7000 2'-8" x 2'-3" (PL2 T2 the faces, PL1 T1 the sides), 5000 (x01, x59) 1'-6 3/4"
//   x 1'-8 1/2" (1'-1 1/2" inside the reference line, 7" outside).
//   Floor 2 spandrel (El 332): PL8 2" on the reference line between the columns, top 6" under the floor, 4'-6" deep, with 1'-0" x 2"
//   flanges PL9 at top and bottom; inside each column a PL8 piece and diaphragms T10 at the spandrel's top and bottom.
//   El 350'-3" spandrel, side by side from its type's sheet (v2.0.23; no shared builder):
//   - the bow tie (the 5'-0" sides: 6000 1-A2-28, 7016 / 7217 / 7318 / 7419 1-A2-31, 7005 .. 7013 1-A2-32): PL5 (T5) on both faces,
//     3'-4" high over the column, bent at its edges (1-A2-58), tapering in plan to 1'-0" deep 8 1/2" short of the splice and, developed
//     (1-A2-59), from 1'-8" each side at the column to 1'-1" at the splice on an 11'-9 3/4" radius centred over the splice;
//   - the plain spandrel (x01 - x03, x57 - x59: 1-A2-25 the 5000's 2'-8", 1-A2-28 the 6000's 4'-0" corner side): 3'-2" high, the
//     inner face straight 1'-1 1/2" inside the reference line, the outer one straight from the 5000's 7" face to the 6000's 1'-1 1/2"
//     (9 5/8" at the splice);
//   - PL6 (T6) top and bottom between the PL5s (section c-c), a 1" stiffener 8 1/2" from each splice; inside the column PL5 faces,
//     PL1 notched (detail 1), diaphragms T7 1'-4 1/2" above and below the centre;
//   - splices: bow ties 2 PL 1'-2 1/2" x 1" x 2'-2" (1-A2-38, A11 - A13), plain 1'-2 1/2" x 1" outside on the slope and x 3/4" inside,
//     3'-2" (1-A2-39, A14); the Floor 2 spandrel 2 PL 1'-4" x 1" x 3'-8" on PL8 (1-A2-40, B11 - B13).  Bolts are not drawn.
// EL 363 - 418'-11 1/2": THE TREES (Drawing Book 2): one panel per three columns (x03 .. x57), 2-AB2-2 levels:
//   Which plate runs through at each corner follows each section (v2.0.30): F faces F2 full width (2-AB2-16 a-a); E faces E2 full
//   width (13 c-c); D faces D2 full width (8 a-a); C sides C1 full depth (7 plan); B and the stubs sides B1 full depth (4 c-c, d-d, 5 b-b).
//   F 363 - 372'-4" (9'-4"): the 2'-8" x 2'-3" box, F1 sides, F2 faces (2-AB2-16).
//   E 372'-4" - 383'-8" (11'-4"): the trident.  Faces E2 a trapezoid from 2'-8" to 8'-2 3/4" wide, with the two forks cut out: a
//   14'-2" radius from the top of the outer prongs' inner edges (its centre 8'-2 13/16" past the far column line, 1'-2" over the top) into a 3" round
//   centred 4'-9" down, 3" off the middle prong (2-AB2-12; v2.12.7: the 1'-0" there is a weld's length, 2-AB2-13 note 1, not a straight edge);
//   sides E1 (to dim A) and E5 (above it) along the slope; E8 the bottom (1" up), the diaphragm E4 dim B under E1's top; above that the prongs'
//   inner sides E6, the middle prong's sides E7 and the web E3 on the reference line from E5 to E5 (2-AB2-13).  Plates 2-AB2-14.
//   D 383'-8" - 391'-2" (7'-6", Floor 7 1'-2" under its top): three boxes 1'-6 3/4" x 2'-3" at 3'-4" (D2 faces, D1 sides, D5 / D6
//   diaphragms 1" in) and the spandrel PL D4 1 1/2" on the reference line from splice to splice through them, flanges D7 / D8 1'-1 1/2"
//   wide 1" in from its top and bottom between the boxes (2-AB2-8 - 11; TD7 3/4", TD8 1" ASSUMED: the schedules give 1/2" .. 1").
//   C 391'-2" - 408'-7 1/2" (17'-5 1/2"): the boxes 1'-6 3/4" wide, their depth tapering from 2'-3" to 1'-3 3/4" (2-AB2-7).
//   B 408'-7 1/2" - 418'-11 1/2": the spandrel PL B4 1 3/8" on the INSIDE face (v2.0.23: the 6 1/2" side of 2-AB2-4 c-c / d-d is
//   the side away from the building's corner in 2-AB2-18), 6'-6" high (Floor 9 1'-1 1/2" under its top); the columns narrowing from
//   1'-6 3/4" to 1'-2" behind it: sides B1 from B4 to the outside edge (7 7/8" sloping to 7"), the face B2 between them sloping in to
//   4 1/2" + B2 at the top, B6 diaphragms 1" in at both ends; then the 3'-10" stubs (B1 6 1/2" in to 7" out, B2 between them 4 1/2"
//   out, B3 on B4's line 7/8" wider than the sides) to the splice (2-AB2-4, 5): butt PL 1 3/8" Fy 50 flush, the hand hole in B3
//   (2-AB2-25 splices 102 / 103); the spandrel splice plates 1'-8" off the outer columns (2-AB2-23, 24).
//   Corner panels (2-AB2-17 .. 22): columns 1 and 3 (the x01 / x59 columns carried up, 1'-6 3/4" wide, 7" outside the reference
//   line; Level D 1'-1 1/2" inside, Level C the inside tapering to 7 3/8" (19 g-g), Level B as the tree columns with the outside kept
//   at 7" (19 p-p), the stub as the typical one with B5 3/8" 4" under its top); the chamfer plates (TE4 3/4", TD4 1 1/2" 5" inside the reference lines
//   on the columns' faces (20 j-j, k-k), TB4 1 3/8" on the walls' B4 line) mitred to the columns, 4" stiffener plates 2" in from
//   their edges; column 2 on the chamfer's inside: 6" deep, PL1 2 1/2" sides 1'-10" apart over (1'-4" above Floor 9's spandrel),
//   PL2 / PL3 3/4" faces 1 1/2" past them (19 h-h, b-b, q-q, r-r); panels 100 / 300 from Level D, 200 / 400 the B level only.
import seats9 from '../../data/tower_a/f9_seats.json';
import seats9B from '../../data/tower_b/f9_seats.json';
import { LUG_PROUD, LUG_SRC, lugStubs } from './erection';
import { yOf } from '../core/units';
import { boxMinMax, FACE, type World } from '../world/world';
import { polyPlate, type P2 } from '../gen/plate';
import { plateAlong } from '../gen/steel';
import { boltAlong } from '../gen/bolt';
import type { Plane } from '../world/cutgeom';
import type { Cavity } from '../world/cull';
import type { V3 } from '../core/math';
import up from '../../data/upper.json';
import colsA from '../../data/tower_a/columns.json';
import colsB from '../../data/tower_b/columns.json';

const IN = 1 / 12, MAT = 'steel_primer';
const SRC1 = (T: string) => `Drawing Book 1 (1-${T}2-7, 8; types 1-${T}2-23 .. 33 / 1-B2-27 .. 38)`;
const SRC2 = (T: string) => `Drawing Book 2 (2-${T}1 schedules; 2-AB2-2 .. 22)`;
const WALLF: Record<number, { u: [number, number]; n: [number, number] }> = {
  100: { u: [1, 0], n: [0, -1] }, 200: { u: [0, 1], n: [1, 0] }, 300: { u: [-1, 0], n: [0, 1] }, 400: { u: [0, -1], n: [-1, 0] },
};
// levels (2-AB2-2): Floor 7 El 390, Floor 9 El 414
const E_F0 = 363, E_F1 = 372 + 4 / 12, E_E1 = 383 + 8 / 12, E_D1 = 391 + 2 / 12, E_C1 = 408 + 7.5 / 12, E_B1 = 415 + 1.5 / 12, E_TOP = 418 + 11.5 / 12;
const E332T = 331.5, E332B = 327, E350 = 350.25;

/** v2.10.2a: the splice details' bolts (diameters, in): El 350 1-A2-38 / 39 (32 a face; A14 48), Floor 2 1-A2-40 (44), Level B 2-AB2-23 (25 each side of
 *  the line), Level D 2-AB2-24 (44 each side) */
const SPB: Record<string, number> = { A11: 1.25, A12: 1.125, A13: 1, A14: 1.125, A15: 1.25, A16: 0.875, B11: 1.25, B12: 1.125, B13: 1, B14: 1.25, B15: 1.25, B16: 1.125 };
const TREEB: Record<string, number> = { B11: 0.875, B12: 1, B13: 1.125, D11: 1, D12: 1.125, D13: 1.125, D14: 1.25 };
const inch = (d: number) => ({ 0.875: '7/8"', 1: '1"', 1.125: '1 1/8"', 1.25: '1 1/4"' } as Record<number, string>)[d] ?? `${d}"`;
/** each splice's detail by the column (panel) on its left (1-A2-7, 8; 2-A1-2 .. 13): Tower A only so far */
const SPL = (up as unknown as { splices: Record<string, Record<string, { e350: string; e332: string; treeB?: string; treeD?: string }> | undefined> }).splices;
const GAP = 0.25;   // the spandrels' ends stop 1/4" each side of the splice line (1-A2-38 .. 40, 2-AB2-23, 24)
interface F { x: number; z: number; u: [number, number]; n: [number, number] }
interface Col { id: string; wall: number; s: number; f: F }
type T318 = { type: string; t1: number; t2: number; t5: number; t6: number; t7: number; t8: number; t9: number; t10: number };

const P = (f: F, a: number, d: number, e: number): V3 => [f.x + (f.u[0] * a + f.n[0] * d) * IN, yOf(e), f.z + (f.u[1] * a + f.n[1] * d) * IN];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };

class B {
  n = 0;
  constructor(public w: World) {}
  box(f: F, a0: number, a1: number, d0: number, d1: number, e0: number, e1: number, src: string, tag: string) {
    if (a1 - a0 < 1e-6 || d1 - d0 < 1e-6 || e1 - e0 < 1e-6) return;
    const p = P(f, a0, d0, e0), q = P(f, a1, d1, e1);
    this.w.solid({ ...boxMinMax([Math.min(p[0], q[0]), p[1], Math.min(p[2], q[2])], [Math.max(p[0], q[0]), q[1], Math.max(p[2], q[2])]), mat: MAT, src, tag }); this.n++;
  }
  /** a plate whose outline lies in the wall plane (a inches, e ft), from d0 to d1 (inches) */
  ae(f: F, poly: [number, number][], d0: number, d1: number, src: string, tag: string, seams = 0) {
    if (d1 - d0 < 1e-6) return;
    const dm = (d0 + d1) / 2, O: V3 = [f.x + f.n[0] * dm * IN, 0, f.z + f.n[1] * dm * IN];
    if (polyPlate(this.w, O, [f.u[0], 0, f.u[1]], [0, 1, 0], poly.map(([a, e]) => [a * IN, yOf(e)] as P2), (d1 - d0) * IN, { mat: MAT, src, tag, seams })) this.n++;
  }
  /** a plate whose outline lies in the plane across the wall (d inches, e ft), from a0 to a1 (inches) */
  de(f: F, poly: [number, number][], a0: number, a1: number, src: string, tag: string) {
    if (a1 - a0 < 1e-6) return;
    const am = (a0 + a1) / 2, O: V3 = [f.x + f.u[0] * am * IN, 0, f.z + f.u[1] * am * IN];
    if (polyPlate(this.w, O, [f.n[0], 0, f.n[1]], [0, 1, 0], poly.map(([d, e]) => [d * IN, yOf(e)] as P2), (a1 - a0) * IN, { mat: MAT, src, tag })) this.n++;
  }
  /** a level plate, its outline in plan (a, d inches, convex), from e0 to e1 (ft) */
  ad(f: F, poly: [number, number][], e0: number, e1: number, src: string, tag: string) {
    if (polyPlate(this.w, [f.x, yOf((e0 + e1) / 2), f.z], [f.u[0], 0, f.u[1]], [f.n[0], 0, f.n[1]], poly.map(([a, d]) => [a * IN, d * IN] as P2), e1 - e0, { mat: MAT, src, tag })) this.n++;
  }
  /** a prism with its outline in the wall plane (a inches, e ft, convex) between d0 and d1, trimmed by planes linear in e across the wall:
   *  each [eB, dB, eT, dT, keep] keeps d <= (keep = 1) or d >= (keep = -1) the line through (eB, dB), (eT, dT) (the sloping faces) */
  prism(f: F, poly: [number, number][], d0: number, d1: number, slopes: [number, number, number, number, number][], src: string, tag: string) {
    const X: V3 = [f.u[0], 0, f.u[1]], Y: V3 = [0, 1, 0], Z = cross(X, Y), n3: V3 = [f.n[0], 0, f.n[1]], sg = dot(Z, n3) > 0 ? 1 : -1;
    const P2s = poly.map(([a, e]) => [a * IN, e] as [number, number]);
    const x0 = Math.min(...P2s.map(q => q[0])), x1 = Math.max(...P2s.map(q => q[0])), y0 = Math.min(...P2s.map(q => q[1])), y1 = Math.max(...P2s.map(q => q[1]));
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, dc = (d0 + d1) / 2;
    let area = 0; for (let i = 0; i < P2s.length; i++) { const a = P2s[i], q = P2s[(i + 1) % P2s.length]; area += a[0] * q[1] - q[0] * a[1]; }
    const cuts: Plane[] = [], eps = 1e-6;
    for (let i = 0; i < P2s.length; i++) {
      const a = P2s[i], q = P2s[(i + 1) % P2s.length];
      if ((Math.abs(a[0] - q[0]) < eps && (Math.abs(a[0] - x0) < eps || Math.abs(a[0] - x1) < eps)) || (Math.abs(a[1] - q[1]) < eps && (Math.abs(a[1] - y0) < eps || Math.abs(a[1] - y1) < eps))) continue;
      let nn: [number, number] = area > 0 ? [q[1] - a[1], a[0] - q[0]] : [a[1] - q[1], q[0] - a[0]];
      const l = Math.hypot(nn[0], nn[1]); nn = [nn[0] / l, nn[1] / l];
      cuts.push([nn[0], nn[1], 0, nn[0] * (a[0] - cx) + nn[1] * (a[1] - cy)]);
    }
    for (const [eB, dB, eT, dT, keep] of slopes) {
      // keep*(d - dB - k (e - eB)) <= 0, d = dc + 12 sg lz, e = cy + ly
      const k = (dT - dB) / (eT - eB), nv: V3 = [0, -keep * k, keep * 12 * sg], l = Math.hypot(nv[1], nv[2]);
      cuts.push([0, nv[1] / l, nv[2] / l, keep * (dB + k * (cy - eB) - dc) / l]);
    }
    const O = P(f, cx / IN, dc, cy);
    this.w.solid({ c: O, h: [(x1 - x0) / 2, (y1 - y0) / 2, (d1 - d0) * IN / 2], axes: [X, Y, Z], cuts, mat: MAT, src, tag }); this.n++;
  }
  /** a bolt through the wall (v2.10.2a): at a, e, its head's bearing face at d0, running to d1 (inches) */
  bolt(f: F, a: number, e: number, d0: number, d1: number, d: number, src: string, tag: string) {
    const s = Math.sign(d1 - d0); boltAlong(this.w, P(f, a, d0, e), [f.n[0] * s, 0, f.n[1] * s], [0, 1, 0], Math.abs(d1 - d0) * IN, d, { mat: MAT, src, tag: `${tag}:bolt` }); this.n++;
  }
  /** a solid: box (in its own frame X, Y up, Z = X x Y, centred at c, half extents h) trimmed by world planes (normal, point; kept: n.(p - q) <= 0) */
  cut(c: V3, X: V3, h: V3, planes: [V3, V3][], src: string, tag: string) {
    const Y: V3 = [0, 1, 0], Z = cross(X, Y);
    const cuts: Plane[] = planes.map(([nW, q]) => { const nl: V3 = [dot(nW, X), dot(nW, Y), dot(nW, Z)]; const ql = sub(q, c); return [nl[0], nl[1], nl[2], dot(nW, ql)]; });
    this.w.solid({ c, h, axes: [X, Y, Z], cuts, mat: MAT, src, tag }); this.n++;
  }
}

function columnsOf(T: 'A' | 'B'): Col[] {
  if (T === 'A') return (colsA.perimeter as { id: string; wall: number; s: number; x: number; z: number }[]).map(c => ({ id: c.id, wall: c.wall, s: c.s, f: { x: c.x, z: c.z, u: WALLF[c.wall].u, n: WALLF[c.wall].n } }));
  return (colsB.perimeter as { id: string; wall: number; s: number; x: number; z: number; u: number[]; n: number[] }[]).map(c => ({ id: c.id, wall: c.wall, s: c.s, f: { x: c.x, z: c.z, u: c.u as [number, number], n: c.n as [number, number] } }));
}

export function buildUpperWall(w: World, T: 'A' | 'B'): { notes: string[]; cavities: Cavity[] } {
  const b = new B(w), cav: Cavity[] = [];
  const all = columnsOf(T), byId = new Map(all.map(c => [c.id, c]));
  const t318 = (up.col318 as Record<string, Record<string, T318>>)[T];
  const tg = T === 'A' ? 'col:upper' : 'col:towerB:upper';
  const pushCav = (f: F, a0: number, a1: number, d0: number, d1: number, e0: number, e1: number, why: string) => {
    const p = P(f, a0, d0, e0), q = P(f, a1, d1, e1);
    cav.push({ min: [Math.min(p[0], q[0]), p[1], Math.min(p[2], q[2])], max: [Math.max(p[0], q[0]), q[1], Math.max(p[2], q[2])], why });
  };
  for (const wall of [100, 200, 300, 400]) {
    const cols = all.filter(c => c.wall === wall).sort((p, q) => p.s - q.s);
    // ------------------------------------------------------------------ EL 318 - 363 columns
    const geo = (c: Col) => { const t = t318[c.id], narrow = t.type.startsWith('5'); return { t, hw: narrow ? 9.375 : 16, dIn: -13.5, dOut: narrow ? 7 : 13.5, narrow }; };
    for (const c of cols) {
      const { t, hw, dIn, dOut } = geo(c), f = c.f, tag = `${tg}:${c.id}`;
      const src = `${SRC1(T)}: column ${c.id}${T} type ${t.type}, El 318 - 363`;
      const hz = t.type.startsWith('5') ? 19 : 20, z0 = E350 - hz / 12, z1 = E350 + hz / 12;   // PL5's height over the column (1-A2-25 / 28, 31, 32)
      for (const [e0, e1] of [[318, z0], [z1, E_F0]]) {
        b.box(f, -hw, hw, dOut - t.t2, dOut, e0, e1, `${src}; PL2 ${t.t2}" outside face`, `${tag}:pl2`);
        b.box(f, -hw, hw, dIn, dIn + t.t2, e0, e1, `${src}; PL2 ${t.t2}" inside face`, `${tag}:pl2`);
        b.box(f, -hw, -hw + t.t1, dIn + t.t2, dOut - t.t2, e0, e1, `${src}; PL1 ${t.t1}"`, `${tag}:pl1`);
        b.box(f, hw - t.t1, hw, dIn + t.t2, dOut - t.t2, e0, e1, `${src}; PL1 ${t.t1}"`, `${tag}:pl1`);
      }
      // the El 350 zone: the faces are PL5 (built with the spandrel), PL1 notched to them (detail 1), diaphragms T7
      // notched clear of PL5's bend (its inside face dips up to ~0.3" below the flat at the column's edge, 1-A2-58)
      // (v2.14.6, the user: "a sliver gap at the corner perimeter columns on their side faces": on the corner's side of x01 / x59 PL5 ends flat at the column: no notch)
      const nb = 0.4, nL = c.s < -96 ? 0 : nb, nR = c.s > 96 ? 0 : nb;
      b.box(f, -hw, -hw + t.t1, dIn + t.t5 + nL, dOut - t.t5 - nL, z0, z1, `${src}; PL1 ${t.t1}" at the El 350 spandrel, notched to PL5 (detail 1)`, `${tag}:pl1`);
      b.box(f, hw - t.t1, hw, dIn + t.t5 + nR, dOut - t.t5 - nR, z0, z1, `${src}; PL1 ${t.t1}" at the El 350 spandrel, notched to PL5 (detail 1)`, `${tag}:pl1`);
      for (const [e0, e1] of [[E350 + 16.5 / 12 - t.t7 * IN, E350 + 16.5 / 12], [E350 - 16.5 / 12, E350 - 16.5 / 12 + t.t7 * IN]])
        b.box(f, -hw + t.t1, hw - t.t1, dIn + t.t5, dOut - t.t5, e0, e1, `${src}; diaphragm T7 ${t.t7}" 1'-4 1/2" from the El 350'-3" centre`, `${tag}:dia`);
      // Floor 2 spandrel inside the column: diaphragms T10 at its top and bottom, PL8 between them
      b.box(f, -hw + t.t1, hw - t.t1, dIn + t.t2, dOut - t.t2, E332T - t.t10 * IN, E332T, `${src}; diaphragm T10 ${t.t10}" (Floor 2 spandrel top)`, `${tag}:dia`);
      b.box(f, -hw + t.t1, hw - t.t1, dIn + t.t2, dOut - t.t2, E332B, E332B + t.t10 * IN, `${src}; diaphragm T10 ${t.t10}" (Floor 2 spandrel bottom)`, `${tag}:dia`);
      b.box(f, -hw + t.t1, hw - t.t1, -t.t8 / 2, t.t8 / 2, E332B + t.t10 * IN, E332T - t.t10 * IN, `${src}; PL8 ${t.t8}" inside the column (1-A2-29 section a-a)`, `${tag}:pl8`);
      // v2.10.2a: the splice to the tree at El 363 (1-A2-7, 8 "UCS"; 2-AB2-29 details 701 .. 704, 2-AB2-30 501): the tree's plates bevelled and
      // welded on back-up bars, full penetration on the sides PL1, weld #4 on the faces PL2; 1/16" proud; the erection lugs' stubs as below (ASSUMED)
      {   // (v2.14.7: Tower B's too, 1-B2-7, 8: 7114, 7115 are 704, 7020, 7021 are 705, 6024 and 7028 are 702)
        const n2 = +t.type.slice(2), five = t.type[0] === '5';
        const [det, w4, wn]: [string, number, string] = five ? ['501', 7 / 16, '7/16"'] : n2 === 20 || n2 === 21 ? ['705', 1.5, '1 1/2"'] : n2 >= 14 && n2 < 20 ? ['704', 1.25, '1 1/4"'] : n2 === 13 ? ['703', 1.125, '1 1/8"'] : (n2 >= 9 && n2 <= 11) || (T === 'B' && (n2 === 24 || n2 === 28)) ? ['702', 1, '1"'] : ['701', 0.75, '3/4"'];
        const R = 1 / 16, ws = `${SRC2(T)}: column ${c.id}${T}, splice ${det} at El 363 (${five ? '2-AB2-30' : '2-AB2-29'}): `, wt = `${tag}:weld`;
        for (const sd of [-1, 1]) {
          b.box(f, sd > 0 ? hw : -hw - R, sd > 0 ? hw + R : -hw, dIn, dOut, E_F0, E_F0 + t.t1 * IN, `${ws}full penetration bevel weld on the side, its face 1/16" proud`, wt);
          const fc = sd > 0 ? dOut : dIn, q = (v: number): [number, number] => (sd > 0 ? [fc, fc + v] : [fc - v, fc]);
          b.box(f, -hw, hw, ...q(R), E_F0, E_F0 + w4 * IN, `${ws}bevel weld #4 ${wn} on the face, its face 1/16" proud`, wt);
          for (const [u0, u1, e0, e1] of lugStubs(2 * hw, w4))
            b.box(f, u0, u1, ...q(LUG_PROUD), E_F0 + e0 * IN, E_F0 + e1 * IN, `${ws}${LUG_SRC}`, `${tag}:lug`);
        }
      }
      const ti = Math.max(t.t2, t.t5);
      pushCav(f, -hw + t.t1, hw - t.t1, dIn + ti, dOut - ti, 318, E_F0, `${c.id}${T} El 318 - 363: closed above by the tree's E8 / the corner column's cap`);
    }
    // ------------------------------------------------------------------ Floor 2 spandrel (El 332) between neighbouring columns
    // v2.10.2a: in two at the splice, 1/4" each side of its line (1-A2-40)
    for (let i = 0; i + 1 < cols.length; i++) {
      const c1 = cols[i], c2 = cols[i + 1], g1 = geo(c1), g2 = geo(c2), L = (c2.s - c1.s) * 12, f = c1.f, Ls = side350(c1, i, 1, cols.length, g1)!.L;
      const src = `${SRC1(T)}: Floor 2 spandrel ${c1.id}${T} - ${c2.id}${T} (1-A2-26, 29, 33)`, tag = `${tg}:sp332:${c1.id}`;
      for (const [a0, a1] of [[g1.hw, Ls - GAP], [Ls + GAP, L - g2.hw]]) {
        b.box(f, a0, a1, -6, 6, E332T - 2 * IN, E332T, `${src}; PL9 2" x 1'-0" top flange`, tag);
        b.box(f, a0, a1, -6, 6, E332B, E332B + 2 * IN, `${src}; PL9 2" x 1'-0" bottom flange`, tag);
        b.box(f, a0, a1, -1, 1, E332B + 2 * IN, E332T - 2 * IN, `${src}; PL8 2" on the reference line, 4'-6" deep, top 6" under El 332`, tag);
      }
    }
    // ------------------------------------------------------------------ El 350'-3" spandrel, side by side as its type sheet draws it
    // bow ties only where the sheets draw them (the 5'-0" sides: 1-A2-28, 31, 32, 59); the x01 - x03 and x57 - x59 intervals are plain
    // spandrels 3'-2" high (1-A2-25 the 5000 side 2'-8", 1-A2-28 the 6000 corner side 4'-0"), their outer face one straight slope
    // from the 5000 column's 7" face to the 6000's 1'-1 1/2" (9 5/8" at the splice), the inner face straight at 1'-1 1/2"
    const sides = cols.map((c, i) => ({ l: side350(c, i, -1, cols.length, geo(c)), r: side350(c, i, 1, cols.length, geo(c)) }));
    for (let i = 0; i < cols.length; i++) {
      const c = cols[i], g = geo(c), f = c.f, tag = `${tg}:sp350:${c.id}`, t5 = g.t.t5, t6 = g.t.t6;
      const hc = g.narrow ? 19 : 20;   // over the column: 3'-2" on the 5000 (1-A2-25), 3'-4" on the 6000 / 7000 (1-A2-28, 31, 32, 59)
      const src = `${SRC1(T)}: El 350'-3" spandrel at column ${c.id}${T} (type ${g.t.type}; ${[sides[i].l?.sheet, sides[i].r?.sheet].filter(Boolean).join(', ')}, 1-A2-58)`;
      for (const face of ['out', 'in'] as const) {
        const dCol = face === 'out' ? g.dOut : g.dIn, inward = face === 'out' ? -1 : 1;
        const dd = (p: P350) => (face === 'out' ? p.dO : p.dI);
        // the face as segments: [a0, d0, h0, a1, d1, h1]
        const seg: [number, number, number, number, number, number][] = [];
        const slim = (S: Side350 | null) => (!S ? null : S.kind === 'bow' || face === 'out' ? S.pts : [S.pts[0], S.pts[S.pts.length - 1]]);   // (a plain side's inner face is one straight plate)
        const L = slim(sides[i].l), R = slim(sides[i].r);
        if (L) for (let k = L.length - 1; k > 0; k--) seg.push([-L[k].a, dd(L[k]), L[k].h, -L[k - 1].a, dd(L[k - 1]), L[k - 1].h]);
        seg.push([-g.hw, dCol, hc, g.hw, dCol, hc]);
        if (R) for (let k = 0; k + 1 < R.length; k++) seg.push([R[k].a, dd(R[k]), R[k].h, R[k + 1].a, dd(R[k + 1]), R[k + 1].h]);
        const dirOf = (k: number): V3 => norm(sub(P(f, seg[k][3], seg[k][4], 0), P(f, seg[k][0], seg[k][1], 0)));
        for (let k = 0; k < seg.length; k++) {
          const [a0, dd0, h0, a1, dd1, h1] = seg[k];
          const overCol = Math.abs(a0) <= g.hw + 1e-6 && Math.abs(a1) <= g.hw + 1e-6;
          const K0 = P(f, a0, dd0, 0), K1 = P(f, a1, dd1, 0), X = dirOf(k), len = Math.hypot(K1[0] - K0[0], K1[2] - K0[2]);
          const nIn: V3 = [f.n[0] * inward, 0, f.n[1] * inward];
          let N: V3 = [-X[2], 0, X[0]]; if (dot(N, nIn) < 0) N = [X[2], 0, -X[0]];
          const yT0 = yOf(E350 + h0 / 12), yT1 = yOf(E350 + h1 / 12), yB0 = yOf(E350 - h0 / 12), yB1 = yOf(E350 - h1 / 12);
          const prevKink = k > 0 && Math.abs(dot(dirOf(k - 1), X) - 1) > 1e-9, nextKink = k + 1 < seg.length && Math.abs(dot(dirOf(k + 1), X) - 1) > 1e-9;
          const ext0 = prevKink ? 2 * t5 * IN : 0, ext1 = nextKink ? 2 * t5 * IN : 0;
          const ymin = Math.min(yB0, yB1), ymax = Math.max(yT0, yT1);
          const M: V3 = [(K0[0] + K1[0]) / 2 + N[0] * t5 * IN / 2, (ymin + ymax) / 2, (K0[2] + K1[2]) / 2 + N[2] * t5 * IN / 2];
          const c0: V3 = [M[0] + X[0] * (ext1 - ext0) / 2, M[1], M[2] + X[2] * (ext1 - ext0) / 2];
          const planes: [V3, V3][] = [];
          if (Math.abs(h0 - h1) > 1e-9) {   // a sloping edge (the bow tie's arc, as chords)
            const tN = norm(cross(sub([K1[0], yT1, K1[2]], [K0[0], yT0, K0[2]]), N)); planes.push([dot(tN, [0, 1, 0]) > 0 ? tN : [-tN[0], -tN[1], -tN[2]], [K0[0], yT0, K0[2]]]);
            const bN = norm(cross(sub([K1[0], yB1, K1[2]], [K0[0], yB0, K0[2]]), N)); planes.push([dot(bN, [0, 1, 0]) < 0 ? bN : [-bN[0], -bN[1], -bN[2]], [K0[0], yB0, K0[2]]]);
          }
          if (prevKink) { const nb = norm([dirOf(k - 1)[0] + X[0], 0, dirOf(k - 1)[2] + X[2]]); planes.push([[-nb[0], 0, -nb[2]], K0]); }
          if (nextKink) { const nb = norm([X[0] + dirOf(k + 1)[0], 0, X[2] + dirOf(k + 1)[2]]); planes.push([nb, K1]); }
          b.cut(c0, X, [len / 2 + (ext0 + ext1) / 2, (ymax - ymin) / 2, t5 * IN / 2], planes,
            `${src}; PL5 ${t5}" ${face === 'out' ? 'outside' : 'inside'} face` + (overCol ? ' across the column' : ', bent at the column (R = 5 t5) and run to the splice'), `${tag}:pl5`);
        }
      }
      for (const side of [-1, 1]) {
        const S = side < 0 ? sides[i].l : sides[i].r; if (!S) continue;
        const ssrc = `${src}; ${S.kind === 'bow' ? 'bow tie' : 'plain spandrel'} side, ${S.L / 12 >= 1 ? fmtFt(S.L) : S.L + '"'} to the splice (${S.sheet})`;
        // PL6 top and bottom, between the PL5s (section c-c): straight from the diaphragm T7's level at the column (their outer faces 1'-4 1/2" from
        // the centre) to 11 1/2" at the stiffener (level on the plain sides, 1-A2-25), where they stop: past it the splice's pocket is open for its
        // bolts (v2.10.2a, the elevations of 1-A2-25, 28, 31 enlarged; before, they followed PL5's edge 1" under it, to the splice)
        const aEnd = S.L - 9, h6 = (a: number) => (S.kind === 'bow' ? 16.5 - 5 * (a - S.pts[0].a) / (aEnd - S.pts[0].a) : 16.5) + 1;
        for (let k = 0; k + 1 < S.pts.length; k++) {
          if (S.pts[k].a > aEnd - 1e-6) break;
          const q0 = S.pts[k], q1 = S.pts[k + 1].a > aEnd ? at350(S, aEnd) : S.pts[k + 1], p0 = { ...q0, h: h6(q0.a) }, p1 = { ...q1, h: h6(q1.a) }, A0 = side * p0.a, A1 = side * p1.a;
          for (const sgn of [1, -1]) {
            const e0 = E350 + sgn * (p0.h - 1) / 12, e1 = E350 + sgn * (p1.h - 1) / 12, g0 = E350 + sgn * (p0.h - 1 - t6) / 12, g1 = E350 + sgn * (p1.h - 1 - t6) / 12;
            const X: V3 = norm([f.u[0] * side, 0, f.u[1] * side]);
            const Q0o = P(f, A0, p0.dO, 0), Q1o = P(f, A1, p1.dO, 0), Q0i = P(f, A0, p0.dI, 0), Q1i = P(f, A1, p1.dI, 0);
            const yE0 = yOf(e0), yE1 = yOf(e1), yG0 = yOf(g0), yG1 = yOf(g1);
            const ymin = Math.min(yE0, yE1, yG0, yG1), ymax = Math.max(yE0, yE1, yG0, yG1);
            const xs = [Q0o, Q1o, Q0i, Q1i];
            const cx = xs.reduce((s, q) => s + q[0], 0) / 4, cz = xs.reduce((s, q) => s + q[2], 0) / 4;
            const c0: V3 = [cx, (ymin + ymax) / 2, cz];
            const halfLen = Math.abs(A1 - A0) * IN / 2, halfW = Math.max(...xs.map(q => Math.abs(dot(sub(q, c0), cross(X, [0, 1, 0])))));
            const across: V3 = [f.n[0], 0, f.n[1]];
            const lo = (p: V3, q: V3): V3 => { let n = norm(cross(sub(q, p), [0, 1, 0])); if (dot(n, across) < 0) n = [-n[0], -n[1], -n[2]]; return n; };
            const nOut = lo(Q0o, Q1o), nInn = lo(Q0i, Q1i);
            const c5 = (t5 + 0.03) * IN;   // (1/32" clear: PL5's chords at a bend are mitred, PL6's pieces end square)
            const oIn: V3 = [Q0o[0] - nOut[0] * c5, 0, Q0o[2] - nOut[2] * c5], iIn: V3 = [Q0i[0] + nInn[0] * c5, 0, Q0i[2] + nInn[2] * c5];
            const planes: [V3, V3][] = [[nOut, oIn], [[-nInn[0], -nInn[1], -nInn[2]], iIn]];
            if (Math.abs(p0.h - p1.h) > 1e-9) {
              const up1 = norm(cross(sub([Q1o[0], yE1, Q1o[2]], [Q0o[0], yE0, Q0o[2]]), across));
              const upN: V3 = dot(up1, [0, 1, 0]) > 0 ? up1 : [-up1[0], -up1[1], -up1[2]];
              if (sgn > 0) planes.push([upN, [Q0o[0], yE0, Q0o[2]]], [[-upN[0], -upN[1], -upN[2]], [Q0o[0], yG0, Q0o[2]]]);
              else planes.push([[-upN[0], -upN[1], -upN[2]], [Q0o[0], yE0, Q0o[2]]], [upN, [Q0o[0], yG0, Q0o[2]]]);
            }
            b.cut(c0, X, [halfLen, (ymax - ymin) / 2, halfW + 1e-4], planes, `${ssrc}; PL6 ${t6}" ${sgn > 0 ? 'top' : 'bottom'} plate between the PL5s`, `${tag}:pl6`);
          }
        }
        // the 1" stiffener 8 1/2" from the splice (1-A2-25, 28, 31, 32: "1" stiffener PL (typ), Fy 36 ksi"; 1-A2-58 its bend)
        const as = S.L - 8.5, hS = Math.min(at350(S, as - 0.5).h, at350(S, as + 0.5).h);   // PL5's full height (v2.10.2a)
        const dO = Math.min(at350(S, as - 0.5).dO, at350(S, as + 0.5).dO) - t5 * 1.01, dI = Math.max(at350(S, as - 0.5).dI, at350(S, as + 0.5).dI) + t5 * 1.01;
        b.box(f, side > 0 ? as - 0.5 : -as - 0.5, side > 0 ? as + 0.5 : -as + 0.5, dI, dO, E350 - hS / 12, E350 + hS / 12, `${ssrc}; 1" stiffener plate 8 1/2" from the splice`, `${tag}:stiff`);
        // the splice plates (built once, at the right-hand splice): one on each side of each PL5 ("2 req"), and through them the bolts, their heads
        // outside the box (ASSUMED; 2-AB2-23 notes it for the trees).  v2.10.2a: the inner plates, the fills where the two PL5s differ, the bolts
        if (side > 0) {
          const L = S.L, tn = geo(cols[i + 1]).t.t5, tm = Math.max(t5, tn), tl = Math.min(t5, tn), rec = SPL[T]?.[c.id];
          const det = rec?.e350 ?? (S.kind === 'bow' ? 'A11 - A13' : 'A14'), db = rec ? SPB[rec.e350] : 0, stag = `${tag}:splice`;
          const sp = `${SRC1(T)}: El 350'-3" spandrel splice ${c.id}${T} - ${cols[i + 1].id}${T}`;
          if (rec && /A1[45]/.test(rec.e350) !== (S.kind === 'plain')) throw new Error(`${c.id}${T}: splice ${rec.e350} on a ${S.kind} spandrel`);
          if (rec?.e350 === 'A16') {
            // Tower B, 315 - 318 only (1-B2-49): no plates outside: the PL5s joined by full-penetration groove welds, a backing PL inside held by bolts till then
            const s1 = `${sp} (1-B2-49, detail A16)`, z0 = E350 - 13 / 12, z1 = E350 + 13 / 12;
            for (const sg of [-1, 1]) {
              const o = (d0: number, d1: number): [number, number] => (sg > 0 ? [d0, d1] : [-d1, -d0]);
              b.box(f, L - GAP, L + GAP, ...o(6 - tm, 6 + 1 / 16), z0, z1, `${s1}: full-penetration groove weld, its face 1/16" proud (ASSUMED)`, `${stag}:weld`);
              b.box(f, L - 4.5, L + 4.5, ...o(6 - tm - 0.5, 6 - tm), z0, z1, `${s1}: backing PL 9" x 1/2" x 2'-2" inside the box`, stag);
              for (const a of [-3, 3]) for (let r = 0; r < 6; r++) b.bolt(f, L + a, E350 + (-11.25 + 4.5 * r) / 12, sg * 6, sg * (6 - tm - 0.5), 0.875, `${s1}: 7/8" A325 bolt, 6 rows at 4 1/2"`, stag);
            }
          } else if (S.kind === 'bow') {
            const s1 = `${sp} (1-A2-38, detail ${det}): splice PL 1'-2 1/2" x 1" x 2'-2", Fy 42 ksi${rec ? `, 32 - ${inch(db)} A490 bolts` : ''}`, z0 = E350 - 13 / 12, z1 = E350 + 13 / 12;
            const [fa0, fa1] = t5 < tn ? [L - 7.25, L - GAP] : [L + GAP, L + 7.25];   // the fill's side: the thinner PL5's
            for (const sg of [-1, 1]) {
              const o = (d0: number, d1: number): [number, number] => (sg > 0 ? [d0, d1] : [-d1, -d0]);
              b.box(f, L - 7.25, L + 7.25, ...o(6, 7), z0, z1, s1, stag);
              b.box(f, L - 7.25, L + 7.25, ...o(6 - tm - 1, 6 - tm), z0, z1, `${s1}, inside the box`, stag);
              if (tm - tl > 1e-6) b.box(f, fa0, fa1, ...o(6 - tm, 6 - tl), z0, z1, `${sp}: fill PL ${tm - tl}" where the PL5s differ (${t5}", ${tn}"; ASSUMED)`, stag);
              if (rec) for (const a of [-5.5, -2, 2, 5.5]) for (let r = 0; r < 8; r++)
                b.bolt(f, L + a, E350 + (-11.375 + 3.25 * r) / 12, sg * 7, sg * (6 - tm - 1), db, `${sp} (1-A2-38, ${det}): ${inch(db)} A490 bolt, 8 rows at 3 1/4"`, stag);
            }
          } else {
            const nb = sides[i + 1].l!, Sp = (cols[i + 1].s - c.s) * 12, dp = rec ? SPB[rec.e350] : 1.125, s2 = `${sp} (${T === 'A' ? '1-A2-39, detail A14' : `1-B2-48, detail ${rec?.e350}`})`, z0 = E350 - 19 / 12, z1 = E350 + 19 / 12;
            if (tm - tl > 1e-6) throw new Error(`${c.id}${T}: the plain spandrel's PL5s differ`);
            const run = (off: number): [V3, V3, V3] => {   // the sloping face's line, `off` outward from it
              const pa = P(f, L - 7.25, at350(S, L - 7.25).dO, E350), pb = P(f, L + 7.25, at350(nb, Sp - L - 7.25).dO, E350);
              const al = norm(sub(pb, pa)); let N: V3 = [-al[2], 0, al[0]]; if (dot(N, [f.n[0], 0, f.n[1]]) < 0) N = [al[2], 0, -al[0]];
              const mv = (q: V3): V3 => [q[0] + N[0] * off * IN, q[1], q[2] + N[2] * off * IN]; return [mv(pa), mv(pb), N];
            };
            // (the two PL5s' slopes differ by 0.3 degrees: the plates lie on them with 1/32" to spare)
            for (const [off, nm] of [[0.5 + 1 / 32, 'outside'], [-tm - 0.5 - 1 / 32, 'inside the box']] as [number, string][]) {
              const [pa, pb, N] = run(off);
              plateAlong(w, pa, pb, N, 38 * IN, IN, { mat: MAT, src: `${s2}: splice PL 1'-2 1/2" x 1" x 3'-2", Fy 42 ksi, on the sloping face, ${nm}${rec ? `; 48 - ${inch(dp)} A490 bolts` : ''}`, tag: stag }); b.n++;
            }
            b.box(f, L - 7.25, L + 7.25, -13.5 - 0.75, -13.5, z0, z1, `${s2}: splice PL 1'-2 1/2" x 3/4" x 3'-2", Fy 50 ksi, on the inside face`, stag);
            b.box(f, L - 7.25, L + 7.25, -13.5 + tm, -13.5 + tm + 0.75, z0, z1, `${s2}: splice PL 1'-2 1/2" x 3/4" x 3'-2", Fy 50 ksi, on the inside face, inside the box`, stag);
            if (rec) {
              const [pa, pb, N] = run(1 + 1 / 32), al = norm(sub(pb, pa)), s3 = `${s2}: ${inch(dp)} A490 bolt, 12 rows at 3"`;
              for (const a of [-5.5, -2, 2, 5.5]) for (let r = 0; r < 12; r++) {
                const e = E350 + (-16.5 + 3 * r) / 12;
                boltAlong(w, [(pa[0] + pb[0]) / 2 + al[0] * a * IN, yOf(e), (pa[2] + pb[2]) / 2 + al[2] * a * IN], [-N[0], 0, -N[2]], [0, 1, 0], (tm + 2 + 1 / 16) * IN, dp, { mat: MAT, src: s3, tag: `${stag}:bolt` }); b.n++;
                b.bolt(f, L + a, e, -14.25, -13.5 + tm + 0.75, dp, s3, stag);
              }
            }
          }
          // the Floor 2 spandrel's splice at the same place (1-A2-40, details B11 - B13): 2 PL 1'-4" x 1" x 3'-8" on PL8, 5" under the spandrel's top
          // (the first bolt 7" under it), 11 rows at 4", four bolts a row
          const s5 = `${SRC1(T)}: Floor 2 spandrel splice ${c.id}${T} - ${cols[i + 1].id}${T} (1-A2-40, detail ${rec?.e332 ?? 'B11 - B13'})`, d2 = rec ? SPB[rec.e332] : 0, t2 = `${tg}:sp332:${c.id}:splice`;
          // Tower B's heavier ones (1-B2-50): B14 13 rows at 3 1/2" in the same plate; B15, B16 a plate 1'-11" x 3'-10", three bolts each side of the line, 13 rows at 3 1/2"
          const k3 = rec?.e332 === 'B15' || rec?.e332 === 'B16', k13 = k3 || rec?.e332 === 'B14', hw2 = k3 ? 11.5 : 8, hp = k3 ? 46 : 44, as = k3 ? [-9.5, -6, -2.5, 2.5, 6, 9.5] : [-6, -2.5, 2.5, 6], nr = k13 ? 13 : 11, pr = k13 ? 3.5 : 4;
          for (const [d0, d1] of [[1, 2], [-2, -1]])
            b.box(f, L - hw2, L + hw2, d0, d1, E332T - (5 + hp) / 12, E332T - 5 / 12, `${s5}: splice PL ${k3 ? "1'-11" : "1'-4"}" x 1" x ${k3 ? "3'-10" : "3'-8"}"${rec ? `, ${as.length * nr} - ${inch(d2)} A490 bolts` : ''}`, t2);
          if (rec) for (const a of as) for (let r = 0; r < nr; r++) b.bolt(f, L + a, E332T - (5 + (hp - (nr - 1) * pr) / 2 + pr * r) / 12, 2, -2, d2, `${s5}: ${inch(d2)} A490 bolt, ${nr} rows at ${pr === 4 ? '4' : '3 1/2'}"`, t2);
        }
      }
    }
    // ------------------------------------------------------------------ THE TREES, x03 .. x57
    const panels = (up.panels as Record<string, Record<string, PanelT>>)[T];
    for (const c of cols.slice(1, -1)) {
      const p = panels[c.id]; if (!p) throw new Error('no tree panel ' + c.id);
      buildPanel(b, c, p, T, `${tg}:tree:${c.id}`, pushCav);
      // the spandrel splices between this panel and the next (the corner panels' own splices are theirs: 2-AB2-22 SCL / SCR)
      if (c.id.slice(1) !== '57') treeSplice(b, c.f, 60, SPL[T]?.[c.id].treeD ?? D_SPLICE_TYP, `${SRC2(T)}: panels ${c.id}${T} - ${+c.id + 3}${T}`, `${tg}:tree:${c.id}`, SPL[T]?.[c.id].treeB);
    }
  }
  // ------------------------------------------------------------------ CORNERS: chamfer plates at Floor 2 and El 350, the corner panels
  for (let k = 0; k < 4; k++) {
    const wa = [100, 200, 300, 400][k], wb = [400, 100, 200, 300][k];
    const c1 = byId.get(`${wa / 100}01`)!, c3 = byId.get(`${wb / 100}59`)!;
    buildCorner(b, c1, c3, wa, T, `${tg}:corner:${wa}`, pushCav);
  }
  return { notes: [`Tower ${T}: the exterior wall from El 318 to the trees' top (El 418'-11 1/2"): 84 columns to El 363 with the Floor 2 and El 350'-3" spandrels, 76 tree panels (Levels F .. B with the Floor 7 and Floor 9 spandrels) and 4 corner panels: ${b.n} plates`], cavities: cav };
}

// ---------------------------------------------------------------- El 350'-3" spandrel sides, from the type sheets
interface P350 { a: number; dO: number; dI: number; h: number }
interface Side350 { kind: 'bow' | 'plain'; L: number; sheet: string; pts: P350[] }
const fmtFt = (inch: number) => `${Math.floor(inch / 12)}'-${+(inch % 12).toFixed(3)}"`;
/** one side of a column's El 350 spandrel: from the column's edge (a = its half width) to the splice (a = L); outer face line dO, inner dI,
 *  half height h (all inches) */
function side350(c: Col, i: number, side: number, n: number, g: { t: T318; hw: number; narrow: boolean }): Side350 | null {
  if ((side < 0 && i === 0) || (side > 0 && i === n - 1)) return null;   // the corner: the chamfer plate (1-A2-41)
  // v2.12.8 (the user: "their plates are at too sharp of angles, primarily at the joints"): the bends are not corners but arcs, "R = 5 x t5" to the plate's inner side of the
  // bend (1-A2-58): at a column's edge the arc starts at the edge; at the splice end it lies over the 1" stiffener, the two straight runs' lines meeting at the stiffener's middle
  const t5 = g.t.t5, NB = 5;
  /** the bend at the column's edge: from the face's level d0 along a line toward (aE, dE), its outer face's radius R; the arc's points past the edge */
  const bend = (d0: number, aE: number, dE: number, R: number) => {
    const s = Math.sign(dE - d0); let th = Math.atan(Math.abs(dE - d0) / (aE - g.hw));
    for (let k = 0; k < 20; k++) th = Math.atan(Math.abs(dE - d0) / (aE - g.hw - R * Math.tan(th / 2)));
    return { th, s, pts: Array.from({ length: NB }, (_, k) => { const f = th * (k + 1) / NB; return [g.hw + R * Math.sin(f), d0 + s * R * (1 - Math.cos(f))] as [number, number]; }) };
  };
  if (g.narrow)   // 1-A2-25: 2'-8" to the splice, 3'-2" high; outer face bent out from the 7" face to 9 5/8" at the splice (1-A2-58)
    return { kind: 'plain', L: 32, sheet: '1-A2-25', pts: [{ a: g.hw, dO: 7, dI: -13.5, h: 19 }, ...bend(7, 32, 9.625, 5 * t5).pts.map(([a, d]) => ({ a, dO: d, dI: -13.5, h: 19 })), { a: 32 - GAP, dO: 9.625 - GAP * 2.625 / (32 - g.hw), dI: -13.5, h: 19 }] };
  const six = g.t.type.startsWith('6'), cornerSide = six && ((side < 0 && i === 1) || (side > 0 && i === n - 2));
  if (cornerSide)   // 1-A2-28, the 4'-0" side: 3'-2" high, the outer face from 1'-1 1/2" in to 9 5/8" at the splice
    return { kind: 'plain', L: 48, sheet: "1-A2-28 (the 4'-0\" side)", pts: [{ a: g.hw, dO: 13.5, dI: -13.5, h: 19 }, ...bend(13.5, 48, 9.625, 6 * t5).pts.map(([a, d]) => ({ a, dO: d, dI: -13.5, h: 19 })), { a: 48 - GAP, dO: 9.625 + GAP * 3.875 / (48 - g.hw), dI: -13.5, h: 19 }] };
  // the bow tie, 5'-0" to the splice: in plan both faces taper from 1'-1 1/2" to 6" at 8 1/2" short of the splice (1-A2-28, 31, 32);
  // developed (1-A2-59) 1'-8" each side at the column's edge to 1'-1" at the splice on a radius of 11'-9 3/4" centred over the splice
  const L = 60, Rb = 141.75, hb = (a: number) => 13 + Rb - Math.sqrt(Rb * Rb - (L - a) ** 2), NT = 12, aT = L - 8.5;   // v2.0.40: 12 chords (was 5: kinks along the edges)
  const pts: P350[] = [];
  const B1 = bend(13.5, aT, 6, 6 * t5), R2 = 5 * t5, tn = R2 * Math.tan(B1.th / 2), a1 = B1.pts[NB - 1], a2: [number, number] = [aT - tn * Math.cos(B1.th), 6 + tn * Math.sin(B1.th)];
  const put = (a: number, d: number) => pts.push({ a, dO: d, dI: -d, h: hb(a) });
  put(g.hw, 13.5); for (const [a, d] of B1.pts) put(a, d);
  for (let j = 1; j <= NT; j++) put(a1[0] + (a2[0] - a1[0]) * j / NT, a1[1] + (a2[1] - a1[1]) * j / NT);
  for (let k = 1; k <= NB; k++) { const f = B1.th * (1 - k / NB); put(aT + tn - R2 * Math.sin(f), 6 + R2 * (1 - Math.cos(f))); }
  pts.push({ a: L - 4.25, dO: 6, dI: -6, h: hb(L - 4.25) }, { a: L - GAP, dO: 6, dI: -6, h: 13 });   // v2.10.2a: 1/4" short of the splice line
  const sheet = six ? '1-A2-28, 59' : ['7016', '7217', '7318', '7419'].includes(g.t.type) ? '1-A2-31, 59' : '1-A2-32, 59';
  void c; return { kind: 'bow', L, sheet, pts };
}
function at350(S: Side350, a: number): P350 {
  const p = S.pts; if (a <= p[0].a) return p[0]; if (a >= p[p.length - 1].a) return p[p.length - 1];
  for (let k = 0; k + 1 < p.length; k++) if (a <= p[k + 1].a) { const t = (a - p[k].a) / (p[k + 1].a - p[k].a), q = p[k], r = p[k + 1]; return { a, dO: q.dO + (r.dO - q.dO) * t, dI: q.dI + (r.dI - q.dI) * t, h: q.h + (r.h - q.h) * t }; }
  return p[p.length - 1];
}

/** a face plate (a -hw .. hw about ac, d0 .. d1, e0 .. e1 ft) with a hand hole 6" wide, round-ended (3" radius), open hB .. hT (ft):
 *  convex pieces (two strips, the parts above and below, and fans from the corners to the arcs) */
function handHolePlate(b: B, f: F, ac: number, hw: number, d0: number, d1: number, e0: number, e1: number, hB: number, hT: number, src: string, tag: string) {
  const r = 3, cT = hT - r / 12, cB = hB + r / 12, why = `${src} with a hand hole 6" x ${Math.round((hT - hB) * 12)}" left open (2-AB2-25)`;
  b.box(f, ac - hw, ac + hw, d0, d1, e0, hB, why, tag);
  b.box(f, ac - hw, ac + hw, d0, d1, hT, e1, why, tag);
  b.box(f, ac - hw, ac - r, d0, d1, hB, hT, why, tag);
  b.box(f, ac + r, ac + hw, d0, d1, hB, hT, why, tag);
  const N = 4;
  for (const [sx, sy, ce, ey] of [[-1, 1, cT, hT], [1, 1, cT, hT], [-1, -1, cB, hB], [1, -1, cB, hB]] as [number, number, number, number][]) {
    const corner: [number, number] = [ac + sx * r, ey];
    for (let k = 0; k < N; k++) {
      const t0 = (Math.PI / 2) * k / N, t1 = (Math.PI / 2) * (k + 1) / N;
      const q0: [number, number] = [ac + sx * r * Math.cos(t0), ce + sy * r * Math.sin(t0) / 12], q1: [number, number] = [ac + sx * r * Math.cos(t1), ce + sy * r * Math.sin(t1) / 12];
      b.ae(f, [corner, q0, q1], d0, d1, why, tag);
    }
  }
}

// ---------------------------------------------------------------- the tree spandrel splices (2-AB2-23, 24), 1'-8" off the columns
// B (2-AB2-23, B11 - B13): 9" x 1/2" x 6'-4" splice PL each side of B4, 1" in from its top and bottom, 25 rows at 3" (the first 3" down), one bolt
// each side of the line at 2 1/2"
// D (2-AB2-24, D11 - D14): 16" x t x 7'-4" splice PL each side of D4, 1" in from the spandrel's top and bottom, 22 rows at 4", two bolts each side
// at 2 1/2" and 6"; t 1/2" (D11, D12), 5/8" (D13), 3/4" (D14).  The spandrels end 1/4" each side of the line; the heads on the outside (note 1).
// v2.10.2a: Tower A's types from 2-A1-2 .. 13 (panels) and 2-AB2-22 (corners), its bolts built; Tower B's panels' types not read (D13: ASSUMED), its
// bolts not built
const D_T: Record<string, number> = { D11: 0.5, D12: 0.5, D13: 0.625, D14: 0.75 };
const D_SPLICE_TYP = 'D13';
// 2-AB2-22: [SCL, SCR] of Level D per corner panel: SCL at column 1, the previous wall's x59, SCR at column 3, this wall's x01 (v2.10.2a: each agrees
// with the panel's beside it, 2-A1-2 .. 13; v2.0.29 had them the other way round).  Level B is B13 at both ends of every corner panel
const D_SPLICE_CORNER: Record<string, Record<string, [string, string]>> = {
  A: { 100: ['D12', 'D13'], 200: ['D13', 'D13'], 300: ['D12', 'D13'], 400: ['D13', 'D12'] },
  B: { 100: ['D13', 'D13'], 200: ['D14', 'D14'], 300: ['D13', 'D13'], 400: ['D13', 'D13'] },
};
function treeSplice(b: B, f: F, a: number, dType: string, S: string, tag: string, bType?: string) {
  const tb = 0.5, td = D_T[dType], bI = -6.5 - 1.375, t2 = `${tag}:splice`, db = bType ? TREEB[bType] : 0, dd = TREEB[dType], gr = dType > 'D12' ? 'A490' : 'A325';
  const sB = `${S}: Floor 9 spandrel splice (2-AB2-23, ${bType ?? 'B11 - B13'})`, sD = `${S}: Floor 7 spandrel splice (2-AB2-24, ${dType}${bType ? '' : ': ASSUMED'})`;
  for (const [d0, d1, sd] of [[bI - tb, bI, 'inside'], [-6.5, -6.5 + tb, 'outside']] as [number, number, string][])
    b.box(f, a - 4.5, a + 4.5, d0, d1, E_C1 + IN, E_B1 - IN, `${sB}: splice PL 9" x 1/2" x 6'-4" (Fy 42 ksi), ${sd} of B4${bType ? `; 25 - ${inch(db)} A325 bolts each side of the splice` : ''}`, t2);
  for (const [d0, d1, sd] of [[-0.75 - td, -0.75, 'inside'], [0.75, 0.75 + td, 'outside']] as [number, number, string][])
    b.box(f, a - 8, a + 8, d0, d1, E_E1 + IN, E_D1 - IN, `${sD}: splice PL 16" x ${fmtIn(td)} x 7'-4" (Fy 42 ksi), ${sd} of D4${bType ? `; 44 - ${inch(dd)} ${gr} bolts each side of the splice` : ''}`, t2);
  if (!bType) return;
  for (const x of [-2.5, 2.5]) for (let r = 0; r < 25; r++) b.bolt(f, a + x, E_B1 - (3 + 3 * r) / 12, -6.5 + tb, bI - tb, db, `${sB}: ${inch(db)} A325 bolt, 25 rows at 3"`, t2);
  for (const x of [-6, -2.5, 2.5, 6]) for (let r = 0; r < 22; r++) b.bolt(f, a + x, E_D1 - (3 + 4 * r) / 12, 0.75 + td, -0.75 - td, dd, `${sD}: ${inch(dd)} ${gr} bolt, 22 rows at 4"`, t2);
}
const fmtIn = (t: number) => ({ 0.5: '1/2"', 0.625: '5/8"', 0.75: '3/4"' } as Record<number, string>)[t] ?? `${t}"`;

interface PanelT { cols: { b1: number; b2: number; b6: number; name: string }[]; D: { d1: number; d2: number; d5: number; d6: number; d7?: number; d8?: number; name: string };
  E: { e1: number; e2: number; e3: number; e4: number; e5: number; e6: number; e7: number; e8: number; dimA: number; dimB: number; name: string }; F: { f1: number; f2: number; name: string } }

function buildPanel(b: B, c: Col, p: PanelT, T: string, tag: string, pushCav: (f: F, a0: number, a1: number, d0: number, d1: number, e0: number, e1: number, why: string) => void) {
  const f = c.f, S = `${SRC2(T)}: tree panel ${c.id}${T}`;
  // ---------------------------------------------------------------- F
  const { f1, f2 } = p.F;
  b.box(f, -16, 16, 13.5 - f2, 13.5, E_F0, E_F1, `${S}, Level F type ${p.F.name}: PL F2 ${f2}" outside face (2-AB2-16)`, `${tag}:F`);
  b.box(f, -16, 16, -13.5, -13.5 + f2, E_F0, E_F1, `${S}, Level F type ${p.F.name}: PL F2 ${f2}" inside face`, `${tag}:F`);
  b.box(f, -16, -16 + f1, -13.5 + f2, 13.5 - f2, E_F0, E_F1, `${S}, Level F type ${p.F.name}: PL F1 ${f1}"`, `${tag}:F`);
  b.box(f, 16 - f1, 16, -13.5 + f2, 13.5 - f2, E_F0, E_F1, `${S}, Level F type ${p.F.name}: PL F1 ${f1}"`, `${tag}:F`);
  pushCav(f, -16 + f1, 16 - f1, -13.5 + f2, 13.5 - f2, E_F0, E_F1, `tree ${c.id}${T} Level F: closed by E8 above`);
  // ---------------------------------------------------------------- E (the trident)
  const E = p.E, SE = `${S}, Level E type ${E.name} (2-AB2-12 .. 15)`;
  const H = (E_E1 - E_F1) * 12, aOut = (e: number) => 16 + (49.375 - 16) * (e - E_F1) * 12 / H, cosT = Math.cos(Math.atan((49.375 - 16) / H));
  // dim A: the top of E1, where E5 and E6 begin; dim B: E4's top under it (2-AB2-15 detail 20; v2.12.7: v2.0.21 - v2.12.6 had E4 at A and the prongs from A + B)
  const eA = E_F1 + E.dimA / 12, eD = eA - E.dimB / 12, e7 = eD + IN, eSlot = E_E1 - 60 / 12;
  const w1 = E.e1 / cosT, w5 = E.e5 / cosT, dI = -13.5 + E.e2, dO = 13.5 - E.e2;
  // the fork (2-AB2-12): its edges at r inches under the top.  The outer prong's: a radius of 14'-2" about (40 + 8'-2 13/16", 1'-2" over the top), from
  // the prong's inner corner at the top to where it runs into the 3" round, centred 4'-9" down and 3" off the middle prong
  const R = 170, CX = 40 + 98.8125, CY = 14, rx = -12.375, ry = -57, dl = Math.hypot(CX - rx, CY - ry), rT = -(ry - 3 * (CY - ry) / dl);
  const xL = (r: number) => (r <= rT ? CX - Math.sqrt(R * R - (r + CY) ** 2) : rx - Math.sqrt(Math.max(0, 9 - (r + ry) ** 2)));
  const xR = (r: number) => (r <= -ry ? -9.375 : rx + Math.sqrt(Math.max(0, 9 - (r + ry) ** 2)));
  const rs = [...Array.from({ length: 15 }, (_, i) => rT * i / 14), 57, ...[15, 30, 45, 60, 75, 90].map(t => 57 + 3 * Math.sin(t * Math.PI / 180))].sort((x, y) => y - x);
  for (const [d0, d1, nm] of [[13.5 - E.e2, 13.5, 'outside'], [-13.5, -13.5 + E.e2, 'inside']] as [number, number, string][]) {
    const src = `${SE}: PL E2 ${E.e2}" ${nm} face`;
    b.ae(f, [[-aOut(E_F1), E_F1], [aOut(E_F1), E_F1], [aOut(eSlot), eSlot], [-aOut(eSlot), eSlot]], d0, d1, src, `${tag}:E2`, FACE.PY);
    for (let j = 0; j + 1 < rs.length; j++) {
      const r0 = rs[j], r1 = rs[j + 1], e0 = E_E1 - r0 / 12, e1 = E_E1 - r1 / 12, seam = j + 2 < rs.length ? FACE.PY | FACE.NY : FACE.NY;   // (one plate: no joints between the strips)
      if (r0 - r1 < 1e-6) continue;
      for (const sg of [-1, 1]) {   // the outer pieces (left, mirrored right)
        const q: [number, number][] = [[-aOut(e0), e0], [xL(r0), e0], [xL(r1), e1], [-aOut(e1), e1]];
        b.ae(f, (sg < 0 ? q : q.map(([a, e]) => [-a, e] as [number, number]).reverse()), d0, d1, src + ' (beside the fork)', `${tag}:E2`, seam);
      }
      b.ae(f, [[xR(r0), e0], [-xR(r0), e0], [-xR(r1), e1], [xR(r1), e1]], d0, d1, src + ' (the middle prong)', `${tag}:E2`, seam);
    }
  }
  for (const sg of [-1, 1]) {
    const m = (q: [number, number][]) => (sg < 0 ? q : q.map(([a, e]) => [-a, e] as [number, number]).reverse());
    b.ae(f, m([[-aOut(E_F1), E_F1], [-aOut(E_F1) + w1, E_F1], [-aOut(eA) + w1, eA], [-aOut(eA), eA]]), dI, dO, `${SE}: PL E1 ${E.e1}" side, on the slope (to dim A)`, `${tag}:E1`);
    b.ae(f, m([[-aOut(eA), eA], [-aOut(eA) + w5, eA], [-aOut(E_E1) + w5, E_E1], [-aOut(E_E1), E_E1]]), dI, dO, `${SE}: PL E5 ${E.e5}" side, on the slope (above dim A)`, `${tag}:E5`);
    b.ae(f, m([[-30.625 - E.e6, eA], [-30.625, eA], [-30.625, E_E1], [-30.625 - E.e6, E_E1]]), dI, dO, `${SE}: PL E6 ${E.e6}" outer prong's inner side`, `${tag}:E6`);
    b.ae(f, m([[-9.375, e7], [-9.375 + E.e7, e7], [-9.375 + E.e7, E_E1], [-9.375, E_E1]]), dI, dO, `${SE}: PL E7 ${E.e7}" middle prong's side, from 1" over E4`, `${tag}:E7`);
    b.ae(f, m([[-30.625, eA], [-9.375, eA], [-9.375, E_E1], [-30.625, E_E1]]), -E.e3 / 2, E.e3 / 2, `${SE}: PL E3 ${E.e3}" web on the reference line, in the fork`, `${tag}:E3`, FACE.NY);
    if (eA - e7 > 1e-6) b.ae(f, m([[-aOut(e7) + w1, e7], [-9.375, e7], [-9.375, eA], [-aOut(eA) + w1, eA]]), -E.e3 / 2, E.e3 / 2, `${SE}: PL E3 ${E.e3}" web on the reference line, between E1 and E7`, `${tag}:E3`, FACE.PY | FACE.NY);
    // and inside the outer prong, from E5 to E6 (2-AB2-13 b-b: E3 runs from E5 to E5, weld #5 at E5)
    b.ae(f, m([[-aOut(eA) + w5, eA], [-30.625 - E.e6, eA], [-30.625 - E.e6, E_E1], [-aOut(E_E1) + w5, E_E1]]), -E.e3 / 2, E.e3 / 2, `${SE}: PL E3 ${E.e3}" web on the reference line, in the outer prong (2-AB2-13 b-b)`, `${tag}:E3`);
  }
  b.ae(f, [[-9.375 + E.e7, e7], [9.375 - E.e7, e7], [9.375 - E.e7, E_E1], [-9.375 + E.e7, E_E1]], -E.e3 / 2, E.e3 / 2, `${SE}: PL E3 ${E.e3}" in the middle prong`, `${tag}:E3`);
  b.ae(f, [[-aOut(eD) + w1, eD], [aOut(eD) - w1, eD], [aOut(e7) - w1, e7], [-aOut(e7) + w1, e7]], -E.e3 / 2, E.e3 / 2, `${SE}: PL E3 ${E.e3}" web, its foot on E4 (2-AB2-12 a-a, weld #8)`, `${tag}:E3`, FACE.PY);
  const e8b = E_F1 + IN, e8 = e8b + E.e8 / 12, e4 = eD - E.e4 / 12;
  b.ae(f, [[-aOut(e8b) + w1, e8b], [aOut(e8b) - w1, e8b], [aOut(e8) - w1, e8], [-aOut(e8) + w1, e8]], dI, dO, `${SE}: PL E8 ${E.e8}" bottom diaphragm 1" over the F / E joint (details 23, 24)`, `${tag}:E8`);
  b.ae(f, [[-aOut(e4) + w1, e4], [aOut(e4) - w1, e4], [aOut(eD) - w1, eD], [-aOut(eD) + w1, eD]], dI, dO, `${SE}: PL E4 ${E.e4}" diaphragm between the sides E1, its top ${E.dimB}" (dim B) under their top (details 20, 21)`, `${tag}:E4`);
  // ---------------------------------------------------------------- D (the Floor 7 band)
  const D = p.D, SD = `${S}, Level D type ${D.name} (2-AB2-8, 9)`, TD4 = 1.5, TD7 = D.d7 ?? 0.75, TD8 = D.d8 ?? 1, h4 = TD4 / 2, as78 = D.d7 ? '2-A1 schedule' : 'ASSUMED', HP = 60 - GAP;
  b.box(f, -HP, HP, -h4, h4, E_E1, E_D1, `${S}: spandrel PL D4 ${TD4}" on the reference line, splice to splice, through the columns (2-AB2-9)`, `${tag}:D4`);
  for (const ac of [-40, 0, 40]) {
    const a0 = ac - 9.375, a1 = ac + 9.375;
    // 2-AB2-8 a-a: the faces D2 run the full 1'-6 3/4" width, the sides D1 between them (in two, D4 through them); the diaphragms D5 / D6
    // 1" in from the top and bottom (2-AB2-10 details 7 - 9, 2-AB2-11 details 13 - 16)
    b.box(f, a0, a1, 13.5 - D.d2, 13.5, E_E1, E_D1, `${SD}: PL D2 ${D.d2}" outside face, the full width`, `${tag}:D`);
    b.box(f, a0, a1, -13.5, -13.5 + D.d2, E_E1, E_D1, `${SD}: PL D2 ${D.d2}" inside face, the full width`, `${tag}:D`);
    for (const [s0, s1] of [[-13.5 + D.d2, -h4], [h4, 13.5 - D.d2]]) {
      b.box(f, a0, a0 + D.d1, s0, s1, E_E1, E_D1, `${SD}: PL D1 ${D.d1}" side, between the faces (in two, D4 through it)`, `${tag}:D`);
      b.box(f, a1 - D.d1, a1, s0, s1, E_E1, E_D1, `${SD}: PL D1 ${D.d1}" side, between the faces (in two, D4 through it)`, `${tag}:D`);
      b.box(f, a0 + D.d1, a1 - D.d1, s0, s1, E_D1 - IN - D.d5 * IN, E_D1 - IN, `${SD}: PL D5 ${D.d5}" top diaphragm, 1" under the top (detail 9)`, `${tag}:D`);
      b.box(f, a0 + D.d1, a1 - D.d1, s0, s1, E_E1 + IN, E_E1 + IN + D.d6 * IN, `${SD}: PL D6 ${D.d6}" bottom diaphragm, 1" over the bottom (detail 15)`, `${tag}:D`);
    }
  }
  // the spandrel's flanges D7 / D8, 1'-1 1/2" wide, between the boxes only (2-AB2-9 b-b, c-c), 1" in from the top / bottom (details 11, 19)
  for (const [a0, a1] of [[-30.625, -9.375], [9.375, 30.625]])
    for (const [d0, d1] of [[-6.75, -h4], [h4, 6.75]]) {
      b.box(f, a0, a1, d0, d1, E_D1 - IN - TD7 * IN, E_D1 - IN, `${S}: spandrel D top flange D7 (1'-1 1/2" wide, ${TD7}" thick: ${as78}; 1" under the top)`, `${tag}:D7`);
      b.box(f, a0, a1, d0, d1, E_E1 + IN, E_E1 + IN + TD8 * IN, `${S}: spandrel D bottom flange D8 (1'-1 1/2" wide, ${TD8}" thick: ${as78}; 1" over the bottom)`, `${tag}:D8`);
    }
  // ---------------------------------------------------------------- C (tapering in depth) and B (the Floor 9 band and the stubs)
  // The Floor 9 spandrel B4 is on the INSIDE face: 2-AB2-4 sections c-c / d-d put it on the 6 1/2" side of the stub, and the corner
  // sections (2-AB2-18 c-c .. f-f, 20) show that side facing away from the building's corner, into the building.  The stub stands 7"
  // outside the reference line and 6 1/2" inside it; the outside face B2 bends at the bottom and top of the spandrel (2-AB2-4 a-a)
  // and slopes from the Level C face (7 7/8") to 7" over the spandrel's height.
  const TB4 = 1.375;
  // v2.1.19 (the user, 2-AB2-6 detail weld #10): under each stub B4's inside face is bevelled 3" up to 1" in, to the stub's B3 3/8"
  // (1 3/8" - 1"; v2.0.30 - 2.1.18 took B3 as B2: ASSUMED, wrong), flush on the box side.  B4 one plate up to the bevel's foot (seamless:
  // v2.1.18 cut it into pieces whose drawn ends showed as splices), then a 3" strip: square between the stubs, bevelled under them.
  const SB4 = `${S}: spandrel PL B4 ${TB4}" on the inside face, 6'-6" high, Floor 9 1'-1 1/2" under its top (2-AB2-4, 18, 22)`, BR = 3 / 12, B3T = 0.375;
  b.box(f, -HP, HP, -6.5 - TB4, -6.5, E_C1, E_B1 - BR, SB4, `${tag}:B4`);
  { let a = -HP;
    for (const ac of p.cols.map((_, i) => -40 + 40 * i)) {
      const s0 = ac - 7.875, s1 = ac + 7.875;
      if (s0 > a) b.box(f, a, s0, -6.5 - TB4, -6.5, E_B1 - BR, E_B1, SB4, `${tag}:B4`);
      b.prism(f, [[s0, E_B1 - BR], [s1, E_B1 - BR], [s1, E_B1], [s0, E_B1]], -6.5 - TB4, -6.5, [[E_B1 - BR, -6.5 - TB4, E_B1, -6.5 - B3T, -1]],
        `${SB4}; under the stub its inside face bevelled 3" up to 1" in, to the stub's B3 3/8" (2-AB2-6 detail weld #10; the user)`, `${tag}:B4`);
      a = s1;
    }
    b.box(f, a, HP, -6.5 - TB4, -6.5, E_B1 - BR, E_B1, SB4, `${tag}:B4`); }
  p.cols.forEach((k, i) => {
    const ac = -40 + 40 * i, a0 = ac - 9.375, a1 = ac + 9.375, SC = `${S}, column ${i + 1}: Level C type C${k.name.slice(1)} (2-AB2-7)`, SB = `${S}, column ${i + 1}: Level B type ${k.name} (2-AB2-4, 5)`;
    const c2 = k.b2, c1 = k.b1, b3 = B3T;   // B3 3/8": 1" thinner than B4 (the user, detail weld #10; was taken as B2)
    // C (2-AB2-7 plan): the sides C1 run the full depth (2'-3" tapering to 1'-3 3/4"), the faces C2 between them
    for (const [s0, s1] of [[a0, a0 + c1], [a1 - c1, a1]])
      b.de(f, [[-13.5, E_D1], [13.5, E_D1], [7.875, E_C1], [-7.875, E_C1]], s0, s1, `${SC}: PL C1 ${c1}" side, the full depth`, `${tag}:C`);
    b.de(f, [[13.5 - c2, E_D1], [13.5, E_D1], [7.875, E_C1], [7.875 - c2, E_C1]], a0 + c1, a1 - c1, `${SC}: PL C2 ${c2}" outside face between the sides, the depth tapering 2'-3" to 1'-3 3/4"`, `${tag}:C`);
    b.de(f, [[-13.5, E_D1], [-13.5 + c2, E_D1], [-7.875 + c2, E_C1], [-7.875, E_C1]], a0 + c1, a1 - c1, `${SC}: PL C2 ${c2}" inside face between the sides`, `${tag}:C`);
    // B, the band (2-AB2-4 a-a, c-c, d-d; 2-AB2-6): the sides B1 (C1 carried on) run from B4 to the outside edge, which slopes from
    // 7 7/8" to 7" and narrows from 1'-6 3/4" to 1'-2"; the face B2 (C2 carried on, bent) between them, its outer face from 7 7/8" at the
    // bottom to 4 1/2" + B2 at the top (d-d: B2's inner face 4 1/2" out), so the sides stand proud of it; B6 diaphragms 1" in from the
    // band's bottom and top, between the sides, from B4 to B2
    // v2.1.19 (the user and his friend): the face B2 (C2 carried on, bent) slopes from the Level C face to the stub's line as before, and
    // the sides B1 stand proud of it from the band's bottom at once, by the stub's 2 1/2" - B2, so past the Level C face below (v2.1.18
    // had B2 stepped back and the sides flush with C2 below; v2.0.23 - 2.1.17 the sides flush with B2 at the bottom: a fading wedge)
    const pB = 2.5 - c2;
    const H = (E_B1 - E_C1), hwB = (e: number) => 9.375 + (7 - 9.375) * (e - E_C1) / H, dB2 = (e: number) => 7.875 + (4.5 + c2 - 7.875) * (e - E_C1) / H;
    for (const sg of [-1, 1]) {
      const q: [number, number][] = [[a0, E_C1], [a0 + c1, E_C1], [ac - 7 + c1, E_B1], [ac - 7, E_B1]];
      b.prism(f, sg < 0 ? q : q.map(([a, e]) => [2 * ac - a, e] as [number, number]).reverse(), -6.5, 7.875 + pB, [[E_C1, 7.875 + pB, E_B1, 7, 1]],
        `${SB}: PL B1 ${c1}" side, from B4 to the outside edge, ${pB.toFixed(3)}" proud of B2 all the way up (past the Level C face at the band's bottom, to 7" at the top)`, `${tag}:B`);
    }
    b.prism(f, [[a0 + c1, E_C1], [a1 - c1, E_C1], [ac + 7 - c1, E_B1], [ac - 7 + c1, E_B1]], 4.5, 7.875, [[E_C1, 7.875, E_B1, 4.5 + c2, 1], [E_C1, 7.875 - c2, E_B1, 4.5, -1]],
      `${SB}: PL B2 ${c2}" outside face between the sides, from the Level C face (7 7/8") to 4 1/2" + B2 at the top (2-AB2-4 d-d)`, `${tag}:B`);
    for (const [e0, e1, nm] of [[E_C1 + IN, E_C1 + IN + k.b6 * IN, 'over the bottom'], [E_B1 - IN - k.b6 * IN, E_B1 - IN, 'under the top']] as [number, number, string][])
      b.ae(f, [[ac - hwB(e0) + c1, e0], [ac + hwB(e0) - c1, e0], [ac + hwB(e1) - c1, e1], [ac - hwB(e1) + c1, e1]], -6.5, dB2(e1) - c2,
        `${SB}: PL B6 ${k.b6}" diaphragm 1" ${nm} of the band (2-AB2-4, 6 details 10, 11)`, `${tag}:B`);
    // the stub (2-AB2-5 b-b): B1 sides 6 1/2" in to 7" out, B2 between them 4 1/2" out (its inner face), B3 inside on B4's line, 7/8"
    // wider than the sides each way; the splice (2-AB2-4 a-a "butt PL Fy 50", the hand hole; 2-AB2-25 splices 102 / 103): butt PL 1 3/8"
    // flush with the splice between the plates; the hand hole 6" wide, 5" - 13" under the splice, in B3 (the elevation's face: ASSUMED
    // the inside, as the elevation shows B3's 7/8" overhang).  The inside is open to it: no cavity.
    handHolePlate(b, f, ac, 7.875, -6.5 - b3, -6.5, E_B1, E_TOP, E_TOP - 13 / 12, E_TOP - 5 / 12, `${SB}: stub PL B3 ${b3}" inside face, 1'-3 3/4" wide (2-AB2-5 b-b)`, `${tag}:B`);
    for (const [s0, s1] of [[ac - 7, ac - 7 + c1], [ac + 7 - c1, ac + 7]])
      b.box(f, s0, s1, -6.5, 7, E_B1, E_TOP, `${SB}: stub PL B1 ${c1}" side, 6 1/2" in to 7" out`, `${tag}:B`);
    b.box(f, ac - 7 + c1, ac + 7 - c1, 4.5, 4.5 + c2, E_B1, E_TOP, `${SB}: stub PL B2 ${c2}" outside face between the sides, 4 1/2" out (2-AB2-5 b-b)`, `${tag}:B`);
    b.box(f, ac - 7 + c1, ac + 7 - c1, -6.5, 4.5, E_TOP - 1.375 * IN, E_TOP, `${SB}: butt PL 1 3/8" (Fy 50 ksi) flush with the splice (2-AB2-4 a-a, 2-AB2-25 splices 102 / 103)`, `${tag}:B`);
    seat9(b, f, ac, (T === 'A' ? SEAT : SEATB).panels[c.id][i], `${S}, column ${i + 1}`, tag, T, `${c.id}/${i + 1}`);
  });
}

// ---------------------------------------------------------------- the seats for Floor 9 on the spandrel's inside face (v2.12.4a; 2-AB2-34, 35, 36 by 2-A1-2 .. 13 and 2-AB2-22)
//   Shop-welded to B4, so there before the floor: Floor 9's trusses and beams come to them with that floor, and with them the bolts in their slots (left out here, as the
//   stiffeners "at the option of the contractor", and the 3/8" plates inside the closed columns).  Tower A only: Tower B's schedule (2-B1-2 .. 13) is not read.
const SEAT = seats9 as unknown as { details: Record<string, Record<string, number>>; panels: Record<string, number[]> };
const SEATB = seats9B as unknown as typeof SEAT, SEAT_K = { ...SEAT.details, ...SEATB.details };      // v2.14.7: Tower B's (2-B1-2 .. 13), with the details 85 - 89 only it has
function seat9(b: B, f: F, ac: number, det: number, who: string, tag: string, T = 'A', at = '') {
  const EL = 414, FC = -7.875, y = (v: number) => EL - v / 12, t2 = `${tag}:seat`, k = SEAT_K[det], src = (n: number, s: string) => `${who}: Floor 9 seat ${det} (2-AB2-${n}): ${s}`;
  if (det === 85 || (det >= 90 && det <= 93)) {
    const { A, t, B: hB, C, D } = k, hw = (e: number) => 9.375 - 2.375 * (e - E_C1) / (E_B1 - E_C1), e1 = y(C + t), e0 = y(C + t + hB);     // (hw: the column's side as it narrows, 9 3/8" to 7": the plates line up with it)
    b.box(f, ac - D - 1.5, ac + D + 1.5, FC - 7, FC, e1, y(C), src(34, `seat plate ${t}" x 7" x ${2 * (D + 1.5)}", its top ${C}" under the floor line`), t2);
    b.box(f, ac - 9.5, ac + 9.5, FC - 2 - t, FC - 2, y(C + t + A), e1, src(34, `plate A ${A}" x ${t}" x 1'-7", 2" off the spandrel`), t2);
    for (const s of [-1, 1]) {
      const q: [number, number][] = [[-hw(e0), e0], [-hw(e0) + 0.5, e0], [-hw(e1) + 0.5, e1], [-hw(e1), e1]];
      b.ae(f, (s < 0 ? q : q.map(([a, e]) => [-a, e] as [number, number]).reverse()).map(([a, e]) => [ac + a, e] as [number, number]), FC - 2, FC, src(34, `PL 1/2" x 2" x ${hB}" (Fy 42) in line with the column's side`), t2);
    }
    b.box(f, ac - 4.25, ac + 4.25, FC - 4.5, FC, y(46.375), y(46), src(34, `PL 3/8" x 4 1/2" x 8 1/2" for the damping unit, its top 3'-10" under the floor line`), t2);
  } else if (det === 94 || det === 95 || (det >= 86 && det <= 89)) {
    const s = src(35, `L 6 x 4 x 5/8 x 0'-9", its top ${k.A}" under the floor line`);
    b.box(f, ac - 4.5, ac + 4.5, FC - 6, FC, y(k.A + 0.625), y(k.A), s, t2); b.box(f, ac - 4.5, ac + 4.5, FC - 0.625, FC, y(k.A + 4), y(k.A + 0.625), s, t2);
  } else if (det >= 96 && det <= 98) {
    const top = 13.5625, bot = y(top + 0.375), s = src(36, `PL 3/8" x 5" x 1'-4", its top 1'-1 9/16" under the floor line` + (det === 98 ? ', notched in the middle to 1" off the spandrel' : ''));
    if (det !== 98) b.box(f, ac - 8, ac + 8, FC - 5, FC, bot, y(top), s, t2);
    else {
      b.box(f, ac - 8, ac + 8, FC - 1, FC, bot, y(top), s, t2);
      for (const q of [-1, 1]) b.ad(f, [[ac + q * 8, FC - 5], [ac + q * 2, FC - 5], [ac + q * 1.5, FC - 1], [ac + q * 8, FC - 1]], bot, y(top), s, t2);
    }
    if (det !== 97) for (const a of det === 96 ? [0] : at === '309/3' && T === 'B' ? [-5.25] : at === '151/1' && T === 'B' ? [5.25] : [-5.25, 5.25]) b.de(f, [[FC, bot], [FC - 4, bot], [FC, bot - 4 / 12]], ac + a - 0.1875, ac + a + 0.1875, src(36, 'stiffener PL 3/8" x 4" x 4" under it'), t2);
  } else throw new Error(`Floor 9 seat ${det}`);
}

function buildCorner(b: B, c1: Col, c3: Col, wall: number, T: string, tag: string, pushCav: (f: F, a0: number, a1: number, d0: number, d1: number, e0: number, e1: number, why: string) => void) {
  const k = (up.corner as Record<string, Record<string, { c1: Record<string, number>; c3: Record<string, number>; col2: Record<string, number> }>>)[T][String(wall)];
  const S = `${SRC2(T)}: corner panel ${wall}${T} (2-AB2-17 .. 22)`;
  // v2.10.2a: 2-AB2-22's column 1 is the previous wall's x59 and its column 3 this wall's x01 (left to right as the panels; D1 1 7/16" stands on the
  // 5022's 1 1/2", 1 3/4" on the 5003's 1 3/4", and SCL / SCR agree with the panels beside): v2.0.21 - 2.10.2 had the two exchanged
  // the corner columns (x01, the previous wall's x59), 1'-6 3/4" wide, 7" outside the reference line (as the 5000 below):
  // Level D 1'-1 1/2" inside (2-AB2-20 j-j, k-k); Level C the inside face tapering to 7 3/8" (2-AB2-19 g-g); Level B as the typical
  // tree column but with the outside face kept at 7" (2-AB2-19 p-p), B4 inside; the stub 1'-2" x 1'-1 1/2" (2-AB2-18 c-c, 1-1)
  for (const [c, pl, nm, side] of [[c1, k.c3, 'column 3', 1], [c3, k.c1, 'column 1', -1]] as [Col, Record<string, number>, string, number][]) {
    const f = c.f, hw = 9.375, src = (s: string) => `${S}, ${nm} (${c.id}${T}), Level ${s}`;
    // D (from El 363; 2-AB2-20 j-j, k-k, 21 m-m, n-n): the faces D2 the full width, the sides D1 between them
    b.box(f, -hw, hw, -13.5, -13.5 + pl.d2, E_F0, E_D1, `${src('D')}: PL D2 ${pl.d2}" inside face, the full width`, `${tag}:col`);
    b.box(f, -hw, hw, 7 - pl.d2, 7, E_F0, E_D1, `${src('D')}: PL D2 ${pl.d2}" outside face, the full width`, `${tag}:col`);
    for (const [s0, s1] of [[-hw, -hw + pl.d1], [hw - pl.d1, hw]]) b.box(f, s0, s1, -13.5 + pl.d2, 7 - pl.d2, E_F0, E_D1, `${src('D')}: PL D1 ${pl.d1}" side, between the faces`, `${tag}:col`);
    pushCav(f, -hw + pl.d1, hw - pl.d1, -13.5 + pl.d2, 7 - pl.d2, E_F0, E_D1, `corner column ${c.id}${T} Level D`);
    // C (2-AB2-19 g-g): the faces C2 the full width (the inside one tapering to 7 3/8"), the sides C1 between them
    b.box(f, -hw, hw, 7 - pl.c2, 7, E_D1, E_C1, `${src('C')}: PL C2 ${pl.c2}" outside face, the full width`, `${tag}:col`);
    b.de(f, [[-13.5, E_D1], [-13.5 + pl.c2, E_D1], [-7.375 + pl.c2, E_C1], [-7.375, E_C1]], -hw, hw, `${src('C')}: PL C2 ${pl.c2}" inside face, the full width, from 1'-1 1/2" to 7 3/8" inside (2-AB2-19 g-g)`, `${tag}:col`);
    for (const [s0, s1] of [[-hw, -hw + pl.c1], [hw - pl.c1, hw]])
      b.de(f, [[-13.5 + pl.c2, E_D1], [7 - pl.c2, E_D1], [7 - pl.c2, E_C1], [-7.375 + pl.c2, E_C1]], s0, s1, `${src('C')}: PL C1 ${pl.c1}" side, between the faces`, `${tag}:col`);
    // B (2-AB2-18 section 2-2, 19 p-p): the sides B1 from B4 to 7" out, narrowing to 1'-2"; B2 between them, from 7" out at the bottom to
    // 4 1/2" + B2 at the top (as 2-AB2-4 d-d); B6 3/4" (Fy 60) 1" in from the band's bottom and top
    // (v2.1.19: B2 sloping from 7" to the stub's line as section 2-2; the sides proud of it by the stub's 2 1/2" - B2 from the band's bottom)
    const pBc = 2.5 - pl.b2;
    const Hb = E_B1 - E_C1, hwB = (e: number) => hw + (7 - hw) * (e - E_C1) / Hb, dB2 = (e: number) => 7 + (4.5 + pl.b2 - 7) * (e - E_C1) / Hb;
    for (const sg of [-1, 1]) {
      const q: [number, number][] = [[-hw, E_C1], [-hw + pl.b1, E_C1], [-7 + pl.b1, E_B1], [-7, E_B1]];
      b.prism(f, sg < 0 ? q : q.map(([a, e]) => [-a, e] as [number, number]).reverse(), -6.5, 7 + pBc, [[E_C1, 7 + pBc, E_B1, 7, 1]],
        `${src('B')}: PL B1 ${pl.b1}" side, from B4 to ${pBc.toFixed(3)}" proud of B2 (narrowing as 2-AB2-4: ASSUMED)`, `${tag}:col`);
    }
    b.prism(f, [[-hw + pl.b1, E_C1], [hw - pl.b1, E_C1], [7 - pl.b1, E_B1], [-7 + pl.b1, E_B1]], 4.5, 7, [[E_C1, 7, E_B1, 4.5 + pl.b2, 1], [E_C1, 7 - pl.b2, E_B1, 4.5, -1]],
      `${src('B')}: PL B2 ${pl.b2}" outside face between the sides, from 7" out at the bottom to 4 1/2" + B2 at the top (section 2-2)`, `${tag}:col`);
    for (const [e0, e1, nm] of [[E_C1 + IN, E_C1 + 1.75 * IN, 'over the bottom'], [E_B1 - 1.75 * IN, E_B1 - IN, 'under the top']] as [number, number, string][])
      b.ae(f, [[-hwB(e0) + pl.b1, e0], [hwB(e0) - pl.b1, e0], [hwB(e1) - pl.b1, e1], [-hwB(e1) + pl.b1, e1]], -6.5, dB2(e1) - pl.b2,
        `${src('B')}: PL B6 3/4" (Fy 60 ksi) diaphragm 1" ${nm} of the band (2-AB2-18 section 2-2, 19 p-p)`, `${tag}:col`);
    // the stub (2-AB2-18 section 1-1): as the typical stub (B3 7/8" wider than the sides, B2 between them 4 1/2" out); the splice 102 / 103
    // (2-AB2-22, 25): butt PL 1 3/8" (Fy 50) flush, the hand hole in B3 (inside: ASSUMED); PL B5 3/8" (Fy 36) 4" under the top (19 p-p)
    handHolePlate(b, f, 0, 7.875, -6.5 - pl.b3, -6.5, E_B1, E_TOP, E_TOP - 13 / 12, E_TOP - 5 / 12, `${src('B')}: stub PL B3 ${pl.b3}" inside face, 1'-3 3/4" wide`, `${tag}:col`);
    for (const [s0, s1] of [[-7, -7 + pl.b1], [7 - pl.b1, 7]]) b.box(f, s0, s1, -6.5, 7, E_B1, E_TOP, `${src('B')}: stub PL B1 ${pl.b1}" side, 6 1/2" in to 7" out`, `${tag}:col`);
    b.box(f, -7 + pl.b1, 7 - pl.b1, 4.5, 4.5 + pl.b2, E_B1, E_TOP, `${src('B')}: stub PL B2 ${pl.b2}" outside face between the sides, 4 1/2" out`, `${tag}:col`);
    b.box(f, -7 + pl.b1, 7 - pl.b1, -6.5, 4.5, E_TOP - 1.375 * IN, E_TOP, `${src('B')}: butt PL 1 3/8" (Fy 50 ksi) flush with the splice (2-AB2-25, splices 102 / 103)`, `${tag}:col`);
    b.box(f, -7 + pl.b1, 7 - pl.b1, -6.5, 4.5, E_TOP - (4 + 0.375) * IN, E_TOP - 4 * IN, `${src('B')}: PL B5 3/8" (Fy 36 ksi) 4" under the stub's top (2-AB2-18 1-1, 19 p-p)`, `${tag}:col`);
    seat9(b, f, 0, 97, `${S}, ${nm} (${c.id}${T})`, tag, T);
    // the wall's Level D and B spandrels: D4 on the reference line from the column to the splice 1'-8" off; B4 inside, from the
    // column's corner-side edge (where the chamfer's B plate takes it on, 2-AB2-18 e-e) to the splice
    const a0 = side > 0 ? hw : -20 + GAP, a1 = side > 0 ? 20 - GAP : -hw;
    b.box(f, a0, a1, -0.75, 0.75, E_E1, E_D1, `${S}, ${nm}: spandrel PL D4 1 1/2" to the splice 1'-8" off (2-AB2-20 k-k)`, `${tag}:D4`);
    const sc = D_SPLICE_CORNER[T][String(wall)][side > 0 ? 1 : 0];
    treeSplice(b, f, side > 0 ? 20 : -20, sc, `${S}, ${nm} side (${side > 0 ? 'SCR' : 'SCL'} ${sc})`, tag, 'B13');
  }
  // the chamfer: the plates run from column 1's corner-side face to column 3's.  o = inches inward, square to the chamfer, from the line
  // through the points 5" inside the reference lines on those faces (2-AB2-20 j-j, k-k "5""; 1-A2-41 A-A 4 3/4" for Book 1's)
  const q1 = P(c1.f, -9.375, -5, 0), q3 = P(c3.f, 9.375, -5, 0);
  const dx = q3[0] - q1[0], dz = q3[2] - q1[2], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
  let iv: V3 = [-uz, 0, ux];
  if (iv[0] * -c1.f.n[0] + iv[2] * -c1.f.n[1] < 0) iv = [uz, 0, -ux];
  // where a line o inward meets the columns' faces (the faces are at 45 degrees to the chamfer: sqrt 2 along them per inch square)
  const p = (t: number, o: number, el: number): V3 => [q1[0] + ux * t + iv[0] * o * IN, yOf(el), q1[2] + uz * t + iv[2] * o * IN];
  // a plate on the chamfer, its ends mitred to the columns' faces (or square at t0 / t1 where given): vertical (o0 .. o0 + th inward,
  // e0 .. e1) or, flat = true, horizontal (o0 .. o0 + th inward, th2 thick about el = e0)
  const u1: V3 = [c1.f.u[0], 0, c1.f.u[1]], u3: V3 = [-c3.f.u[0], 0, -c3.f.u[1]], X: V3 = [ux, 0, uz];
  const cutC = (o0: number, th: number, y0: number, y1: number, src: string, t0?: number, t1?: number) => {
    const a0 = t0 ?? -2, a1 = t1 ?? L + 2, cm = (a0 + a1) / 2, ym = (y0 + y1) / 2;
    const c = p(cm, o0 + th / 2, 0); c[1] = ym;
    const planes: [V3, V3][] = [];
    if (t0 === undefined) planes.push([u1, q1]);
    if (t1 === undefined) planes.push([u3, q3]);
    b.cut(c, X, [(a1 - a0) / 2, (y1 - y0) / 2, th * IN / 2], planes, src, `${tag}:chamfer`);
  };
  const plateC = (o0: number, th: number, e0: number, e1: number, src: string, t0?: number, t1?: number) => cutC(o0, th, yOf(e0), yOf(e1), src, t0, t1);
  // v2.0.29 (2-AB2-18 e-e): at the B level the walls' B4 runs on past the corner columns to a work point 10 1/2" from each column's
  // centre, on B4's outer face line (6 1/2" in); the chamfer's B plate starts there. The two plates meet in a mitre at the W.P.
  const W1 = P(c1.f, -10.5, -6.5, 0), W3 = P(c3.f, 10.5, -6.5, 0), Xc: V3 = [ux, 0, uz];
  const nrm = (v: V3): V3 => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const n1m = nrm([-u1[0] + Xc[0], 0, -u1[2] + Xc[2]]), n3m = nrm([Xc[0] + u3[0], 0, Xc[2] + u3[2]]);
  const oTB4 = ((-10.5 + 9.375) + (6.5 - 5)) / Math.SQRT2;   // W.P. square to the chamfer from the 5"-in reference line (0.265")
  for (const [c, side, W, plane, nm] of [[c1, 1, W1, [n1m, W1], 'column 3'], [c3, -1, W3, [[-n3m[0], -n3m[1], -n3m[2]], W3], 'column 1']] as [Col, number, V3, [V3, V3], string][]) {
    void W;
    const f = c.f, a0 = side > 0 ? -12.5 : -20 + GAP, a1 = side > 0 ? 20 - GAP : 12.5, am = (a0 + a1) / 2;
    const cen = P(f, am, -6.5 - 0.6875, (E_C1 + E_B1) / 2);
    b.cut(cen, [f.u[0], 0, f.u[1]], [(a1 - a0) / 2 * IN, (E_B1 - E_C1) / 2, 0.6875 * IN], [plane],
      `${S}, ${nm}: spandrel PL B4 1 3/8" on the inside, across the column from the splice 1'-8" off to the W.P. 10 1/2" past its centre, mitred there to the chamfer's B plate (2-AB2-18 e-e)`, `${tag}:B4`);
  }
  /** a horizontal plate on the chamfer's inside: from o0 inward w inches wide, th thick, centred on El el */
  const flangeC = (o0: number, w: number, el: number, th: number, src: string, t0?: number, t1?: number) => {
    const a0 = t0 ?? -2, a1 = t1 ?? L + 2, cm = (a0 + a1) / 2;
    const c = p(cm, o0 + w / 2, el);
    const planes: [V3, V3][] = [];
    if (t0 === undefined) planes.push([u1, q1]);
    if (t1 === undefined) planes.push([u3, q3]);
    b.cut(c, X, [(a1 - a0) / 2, th * IN / 2, w * IN / 2], planes, src, `${tag}:chamfer`);
  };
  const mid = L / 2, hasCol2 = wall === 100 || wall === 300;
  // Book 1 (1-A2-41 section A-A, sections a-a): Floor 2 a 1" plate 4'-8" deep, El 350 a 1 1/2" plate 3'-2" deep, each with 3/4" plates
  const S1 = `${SRC1(T)}: corner ${wall}${T} chamfer (1-A2-41 section A-A)`, oB1 = -0.25 / Math.SQRT2;
  plateC(oB1, 1, 332 - (5 + 56) / 12, 332 - 5 / 12, `${S1}: Floor 2 plate 1" x 4'-8", its top 5" under El 332, 4 3/4" inside the reference lines`);
  // v2.10.3: the 3/4" plates stand 4" out on the plaza's side of the web, cut off 6" inside the reference lines (they had been 3" wide on the inside: ASSUMED then; 8-AB3-47.8 S-S
  // draws them there too); inside, a 3/4" stiffener in the corner between the web and each column, out to the column's inner face, at each plate's height
  const edgeC = (el: number, th: number, src: string) => {
    b.cut(p(L / 2, oB1 - 2, el), X, [(L + 24) / 2, 0.375 * IN, 2 * IN], [[[c1.f.n[0], 0, c1.f.n[1]], P(c1.f, 0, -6, 0)], [[c3.f.n[0], 0, c3.f.n[1]], P(c3.f, 0, -6, 0)]], `${src} 3/4" plate, 4" wide on the outside, 1" (2 1/2") in from the edge`, `${tag}:chamfer`);
    for (const [c, s] of [[c1, -1], [c3, 1]] as [Col, number][]) {
      const d0 = 4.75 + th * Math.SQRT2 + 0.02, leg = (13.5 - d0) * IN, O = P(c.f, s * 9.375, -13.5, el);
      polyPlate(b.w, O, [c.f.u[0] * s, 0, c.f.u[1] * s], [c.f.n[0], 0, c.f.n[1]], [[0, 0], [leg, 0], [0, leg]], 0.75 * IN, { mat: 'steel_primer', src: `${src} 3/4" stiffener between the web and the column, inside`, tag: `${tag}:chamfer` });
    }
  };
  for (const el of [332 - 5 / 12 - 1 / 12 - 0.375 / 12, 332 - (5 + 56) / 12 + 1 / 12 + 0.375 / 12]) edgeC(el, 1, `${S1}: Floor 2`);
  plateC(oB1, 1.5, E350 - 19 / 12, E350 + 19 / 12, `${S1}: El 350'-3" plate 1 1/2" x 3'-2"`);
  for (const el of [E350 + (19 - 2.5 - 0.375) / 12, E350 - (19 - 2.5 - 0.375) / 12]) edgeC(el, 1.5, `${S1}: El 350'-3"`);
  // column 2 on the chamfer's inside (2-AB2-19 h-h, b-b, q-q, r-r): 6" deep, PL1 2 1/2" sides, PL2 / PL3 3/4" faces 1 1/2" past them;
  // 1'-10" over the sides up to Floor 9's spandrel top, 1'-4" above; panels 100 / 300 from 1'-8" over Level D's bottom (measured
  // off 2-AB2-17: ASSUMED), 200 / 400 the B level only.  Its outside face PL3 lies on the inside of the D plate (o 1 1/2")
  // v2.0.29 (2-AB2-17): column 2 of panels 100 / 300 stops at the top of the B plate (no stub: the floor above has no post on those
  // corners); panels 200 / 400 carry it on as a 3'-10" stub to the splice (their corners have the post on the floor above). Above
  // Floor 9 the posts alternate floor by floor, the diagonal pairs 100 / 300 and 200 / 400 taking turns (SA-140 .. 143)
  const c2 = k.col2, oC = 1.5, oCi = oC + 6, col2Bot = hasCol2 ? E_E1 + 20 / 12 : E_C1, col2Top = hasCol2 ? E_B1 : E_TOP - 0.75 / 12;   // 200 / 400: the walls end under detail 41's butt PL
  const hW = (e: number) => (e < E_B1 - 1e-6 && hasCol2 ? 11 : 8);   // half width over PL1
  // the chamfer's spandrels: E (TE4 3/4", 6'-0" at El 364 - 370; 5" in ASSUMED as D), D (TD4 1 1/2"), B (TB4 1 3/8", on the inside
  // line of the walls' B4, 6 1/2" inside the reference lines), each with 4" stiffener plates 2" in from its edges (2-AB2-20 t-t)
  for (const [e0, e1, th, st, o0, nm] of [[364, 370, 0.75, 0.75, 0, 'E: PL TE4 3/4" (2-AB2-21 sections w-w, x-x)'], [E_E1, E_D1, 1.5, 0.875, 0, 'D: PL TD4 1 1/2" (2-AB2-20 sections j-j, s-s, t-t)'],
    [E_C1, E_B1, 1.375, 0.875, oTB4, 'B: PL TB4 1 3/8" from W.P. to W.P., mitred to the walls\' B4 (2-AB2-18 sections e-e, f-f, 1-1, 2-2)']] as [number, number, number, number, number, string][]) {
    const isB = e0 === E_C1;
    if (isB) {
      const ym = yOf((e0 + e1) / 2), c = p(mid, o0 + th / 2, (e0 + e1) / 2); c[1] = ym;
      b.cut(c, Xc, [mid + 2, (e1 - e0) / 2, th * IN / 2], [[[-n1m[0], 0, -n1m[2]], W1], [n3m, W3]], `${S}: chamfer spandrel Level ${nm}`, `${tag}:chamfer`);
    } else plateC(o0, th, e0, e1, `${S}: chamfer spandrel Level ${nm}`);
    for (const el of [e1 - (2 + st / 2) / 12, e0 + (2 + st / 2) / 12]) {
      const crosses = el > col2Bot && el < col2Top, hw2 = (hW(el) + 1.5) * IN;
      const pieces: [number | undefined, number | undefined][] = crosses ? [[undefined, mid - hw2], [mid + hw2, undefined]] : [[undefined, undefined]];
      for (const [t0, t1] of pieces) {
        if (!isB) { flangeC(o0 + th, 4, el, st, `${S}: Level ${nm.slice(0, 1)} stiffener 4" x ${st}" 2" in from the edge` + (crosses ? ', stopped at column 2' : ''), t0, t1); continue; }
        // at B the stiffeners run to the walls' B4 (their ends against its inside face, 7 7/8" in)
        const a0 = t0 ?? -2, a1 = t1 ?? L + 2, cm = (a0 + a1) / 2, cc = p(cm, o0 + th + 2, el);
        const planes: [V3, V3][] = [];
        if (t0 === undefined) planes.push([[c1.f.n[0], 0, c1.f.n[1]], P(c1.f, 0, -7.875, 0)]);
        if (t1 === undefined) planes.push([[c3.f.n[0], 0, c3.f.n[1]], P(c3.f, 0, -7.875, 0)]);
        b.cut(cc, Xc, [(a1 - a0) / 2, st * IN / 2, 2 * IN], planes, `${S}: Level B stiffener 4" x ${st}" 2" in from the edge, ending on the walls' B4` + (crosses ? ', stopped at column 2' : ''), `${tag}:chamfer`);
      }
    }
  }
  const S2 = `${S}: column 2 (${hasCol2 ? 'Levels D to B' : 'the B level only'}, 2-AB2-17, 19)`;
  const zones: [number, number][] = [];
  for (const [z0, z1] of [[col2Bot, E_C1], [E_C1, E_B1], [E_B1, col2Top]] as [number, number][]) if (z1 > col2Bot + 1e-6 && z1 > z0 + 1e-6) zones.push([Math.max(z0, col2Bot), z1]);
  for (const [z0, z1] of zones) {
    const hw2 = hW((z0 + z1) / 2) * IN, inBand = z0 >= E_C1 - 1e-6 && z1 <= E_B1 + 1e-6, oF = inBand ? oTB4 + 1.375 : oC + c2.p3;
    if (!inBand) plateC(oC, c2.p3, z0, z1, `${S2}: PL3 ${c2.p3}" outside face (section h-h / b-b)`, mid - hw2 - 1.5 * IN, mid + hw2 + 1.5 * IN);
    plateC(oCi - c2.p2, c2.p2, z0, z1, `${S2}: PL2 ${c2.p2}" inside face`, mid - hw2 - 1.5 * IN, mid + hw2 + 1.5 * IN);
    for (const [t0, t1] of [[mid - hw2, mid - hw2 + c2.p1 * IN], [mid + hw2 - c2.p1 * IN, mid + hw2]])
      plateC(oF, oCi - c2.p2 - oF, z0, z1, `${S2}: PL1 ${c2.p1}" side` + (inBand ? ' (against the B plate, section r-r)' : ''), t0, t1);
    void pushCav;
  }
  // diaphragms 3/4" (Fy 60) at the B plate's top and bottom (2-AB2-19 note), a 3/8" plate at the top (q-q), a closing plate at the bottom
  for (const [el, th, why] of [[E_B1 - 0.75 / 12, 0.75, 'diaphragm 3/4" at the B plate\'s top'], [E_C1, 0.75, 'diaphragm 3/4" at the B plate\'s bottom'], ...(hasCol2 ? [] : [[col2Top - 0.375 / 12, 0.375, '3/8" plate (Fy 36) at the top of the stub (q-q; under detail 41\'s butt PL: ASSUMED)']]),
    ...(hasCol2 ? [[col2Bot, 0.75, 'closing plate 3/4" at the bottom (ASSUMED)']] : [])] as [number, number, string][]) {
    const hw2 = hW(el + 0.01) * IN, oF = el >= E_C1 - 1e-6 && el < E_B1 ? oTB4 + 1.375 : oC + c2.p3;
    plateC(oF, oCi - c2.p2 - oF, el, el + th / 12, `${S2}: ${why}`, mid - hw2 + c2.p1 * IN, mid + hw2 - c2.p1 * IN);
  }
  // v2.12.4a: column 2's seat for Floor 9, detail 99 (2-AB2-22; Floor 7's in panels 100A and 300A is with that floor's joint RR)
  if (T === 'A') plateC(oCi, 5, 414 - (13.5625 + 0.375) / 12, 414 - 13.5625 / 12, `${S2}: Floor 9 seat 99 (2-AB2-36): PL 3/8" x 5" x 6", its top 1'-1 9/16" under the floor line`, mid - 3 * IN, mid + 3 * IN);
  // 200 / 400: the upper splice, detail 41 (2-AB2-28; 2-AB2-22 "41"): butt PL 3/4" (Fy 60) 1'-5 1/4" x 9" on the column, its top at the
  // splice: 5/8" past the sides and the outside face, the rest of the 9" past the inside face (ASSUMED from the plan above the splice)
  if (!hasCol2) plateC(oC - 0.625, 9, col2Top, E_TOP, `${S2}: butt PL 3/4" x 1'-5 1/4" x 9" (Fy 60 ksi) at the splice (2-AB2-28, detail 41)`, mid - (8 + 0.625) * IN, mid + (8 + 0.625) * IN);
}
