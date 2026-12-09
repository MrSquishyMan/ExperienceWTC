// BOTH TOWERS — THE EXTERIOR WALL FROM THE EL 318 SPLICE TO THE TOP OF THE TREES (El 418'-11 1/2"), plate by plate (v2.0.21).
// Data: data/upper.json from tools/plans/upper.py (its header lists the sheets).  Readings: docs/readings/upper_to_floor9.md.
//
// EL 318 - 363 (Drawing Book 1, 1-A2 / 1-B2 -7, 8 schedules; types 1-A2-23 .. 33 / 1-B2-27 .. 38; 1-A2-41, 58, 59):
//   one piece per column, boxes as below: 6000 / 7000 2'-8" x 2'-3" (PL2 T2 the faces, PL1 T1 the sides), 5000 (x01, x59) 1'-6 3/4"
//   x 1'-8 1/2" (1'-1 1/2" inside the reference line, 7" outside).
//   Floor 2 spandrel (El 332): PL8 2" on the reference line between the columns, top 6" under the floor, 4'-6" deep, with 1'-0" x 2"
//   flanges PL9 at top and bottom; inside each column a PL8 piece and diaphragms T10 at the spandrel's top and bottom.
//   El 350'-3" spandrel (the "bow tie"): PL5 (T5) on both faces, 3'-4" high across the column, bent at the column's edges (1-A2-58)
//   and tapering in plan to 1'-0" deep 8 1/2" short of the splice, and in elevation on a 11'-9 3/4" radius to 2'-2" high at the
//   splice (1-A2-59: 5'-0" from a 7000 column; 4'-0" from a 6000 on its corner side, 2'-8" from a 5000); top and bottom plates PL6
//   (T6); inside the column the faces are PL5 (PL1 notched, detail 1) with diaphragms T7 1'-4 1/2" above and below the centre.
//   PL6 is laid over the PL5 edges (section c-c draws it between them: ASSUMED, to keep the bends exact).
// EL 363 - 418'-11 1/2": THE TREES (Drawing Book 2): one panel per three columns (x03 .. x57), 2-AB2-2 levels:
//   F 363 - 372'-4" (9'-4"): the 2'-8" x 2'-3" box, F1 sides, F2 faces (2-AB2-16).
//   E 372'-4" - 383'-8" (11'-4"): the trident.  Faces E2 a trapezoid from 2'-8" to 8'-2 3/4" wide, with the two forks cut out: 4'-9"
//   deep, 1'-0" straight down the outer prongs' inner edges, then a 14'-2" radius to a 3" round 3" off the middle prong (2-AB2-12);
//   sides E1 (below the diaphragm E4 at dim A) and E5 (above) along the slope; E8 the bottom; above E4 (+ dim B) the prongs' inner
//   sides E6, the middle prong's sides E7 and the web E3 on the reference line between them (2-AB2-13).  Plates 2-AB2-14.
//   D 383'-8" - 391'-2" (7'-6", Floor 7 1'-2" under its top): three boxes 1'-6 3/4" x 2'-3" at 3'-4" (D1 sides, D2 faces, D5 / D6
//   diaphragms) and the spandrel PL D4 1 1/2" on the reference line from splice to splice through them, flanges D7 / D8 1'-1 1/2"
//   wide at its top and bottom between the boxes (2-AB2-8, 9; TD7 3/4", TD8 1" ASSUMED: the schedules give 1/2" .. 1").
//   C 391'-2" - 408'-7 1/2" (17'-5 1/2"): the boxes 1'-6 3/4" wide, their depth tapering from 2'-3" to 1'-3 3/4" (2-AB2-7).
//   B 408'-7 1/2" - 418'-11 1/2": the spandrel PL B4 1 3/8" on the outside, 6'-6" high (Floor 9 1'-1 1/2" under its top), the
//   columns narrowing from 1'-6 3/4" to 1'-2" behind it (B1 sides, B2 inside face, B6 diaphragm), then the 3'-10" stubs 1'-2" x
//   1'-1 1/2" (7" inside, 6 1/2" outside; B1, B2, B3) to the splice (2-AB2-4, 5); a 1" butt plate there (ASSUMED thickness).
//   The B inside face is kept vertical at 7" (the drawing slopes it 7/8" over the spandrel: ASSUMED).
//   Corner panels (2-AB2-17 .. 22): columns 1 and 3 (the x01 / x59 columns carried up, 1'-6 3/4" x 1'-8 1/2", D1 / D2 to Floor 7,
//   C1 / C2 to the B level, B1 .. B3 above), the chamfer plates TE4 3/4" (6'-0" at 1'-0" over El 363), TD4 1 1/2" (Level D), TB4
//   1 3/8" (Level B) from inner corner to inner corner with 4" stiffener plates 2" in from their edges, and column 2 on the chamfer
//   (1'-10" x 6", PL1 2 1/2", PL2 / PL3 3/4"; panels 100 / 300 down to Level D, 200 / 400 the B level only).
import { yOf } from '../core/units';
import { boxMinMax, type World } from '../world/world';
import { polyPlate, type P2 } from '../gen/plate';
import { plateAlong } from '../gen/steel';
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
  ae(f: F, poly: [number, number][], d0: number, d1: number, src: string, tag: string) {
    if (d1 - d0 < 1e-6) return;
    const dm = (d0 + d1) / 2, O: V3 = [f.x + f.n[0] * dm * IN, 0, f.z + f.n[1] * dm * IN];
    if (polyPlate(this.w, O, [f.u[0], 0, f.u[1]], [0, 1, 0], poly.map(([a, e]) => [a * IN, yOf(e)] as P2), (d1 - d0) * IN, { mat: MAT, src, tag })) this.n++;
  }
  /** a plate whose outline lies in the plane across the wall (d inches, e ft), from a0 to a1 (inches) */
  de(f: F, poly: [number, number][], a0: number, a1: number, src: string, tag: string) {
    if (a1 - a0 < 1e-6) return;
    const am = (a0 + a1) / 2, O: V3 = [f.x + f.u[0] * am * IN, 0, f.z + f.u[1] * am * IN];
    if (polyPlate(this.w, O, [f.n[0], 0, f.n[1]], [0, 1, 0], poly.map(([d, e]) => [d * IN, yOf(e)] as P2), (a1 - a0) * IN, { mat: MAT, src, tag })) this.n++;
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
      const z0 = E350 - 20 / 12, z1 = E350 + 20 / 12;
      for (const [e0, e1] of [[318, z0], [z1, E_F0]]) {
        b.box(f, -hw, hw, dOut - t.t2, dOut, e0, e1, `${src}; PL2 ${t.t2}" outside face`, `${tag}:pl2`);
        b.box(f, -hw, hw, dIn, dIn + t.t2, e0, e1, `${src}; PL2 ${t.t2}" inside face`, `${tag}:pl2`);
        b.box(f, -hw, -hw + t.t1, dIn + t.t2, dOut - t.t2, e0, e1, `${src}; PL1 ${t.t1}"`, `${tag}:pl1`);
        b.box(f, hw - t.t1, hw, dIn + t.t2, dOut - t.t2, e0, e1, `${src}; PL1 ${t.t1}"`, `${tag}:pl1`);
      }
      // the El 350 zone: the faces are PL5 (built with the spandrel), PL1 notched to them (detail 1), diaphragms T7
      // notched clear of PL5's bend (its inside face dips up to ~0.3" below the flat at the column's edge, 1-A2-58)
      const nb = 0.4;
      b.box(f, -hw, -hw + t.t1, dIn + t.t5 + nb, dOut - t.t5 - nb, z0, z1, `${src}; PL1 ${t.t1}" at the El 350 spandrel, notched to PL5 (detail 1)`, `${tag}:pl1`);
      b.box(f, hw - t.t1, hw, dIn + t.t5 + nb, dOut - t.t5 - nb, z0, z1, `${src}; PL1 ${t.t1}" at the El 350 spandrel, notched to PL5 (detail 1)`, `${tag}:pl1`);
      for (const [e0, e1] of [[E350 + 16.5 / 12 - t.t7 * IN, E350 + 16.5 / 12], [E350 - 16.5 / 12, E350 - 16.5 / 12 + t.t7 * IN]])
        b.box(f, -hw + t.t1, hw - t.t1, dIn + t.t5, dOut - t.t5, e0, e1, `${src}; diaphragm T7 ${t.t7}" 1'-4 1/2" from the El 350'-3" centre`, `${tag}:dia`);
      // Floor 2 spandrel inside the column: diaphragms T10 at its top and bottom, PL8 between them
      b.box(f, -hw + t.t1, hw - t.t1, dIn + t.t2, dOut - t.t2, E332T - t.t10 * IN, E332T, `${src}; diaphragm T10 ${t.t10}" (Floor 2 spandrel top)`, `${tag}:dia`);
      b.box(f, -hw + t.t1, hw - t.t1, dIn + t.t2, dOut - t.t2, E332B, E332B + t.t10 * IN, `${src}; diaphragm T10 ${t.t10}" (Floor 2 spandrel bottom)`, `${tag}:dia`);
      b.box(f, -hw + t.t1, hw - t.t1, -t.t8 / 2, t.t8 / 2, E332B + t.t10 * IN, E332T - t.t10 * IN, `${src}; PL8 ${t.t8}" inside the column (1-A2-29 section a-a)`, `${tag}:pl8`);
      const ti = Math.max(t.t2, t.t5);
      pushCav(f, -hw + t.t1, hw - t.t1, dIn + ti, dOut - ti, 318, E_F0, `${c.id}${T} El 318 - 363: closed above by the tree's E8 / the corner column's cap`);
    }
    // ------------------------------------------------------------------ Floor 2 spandrel (El 332) between neighbouring columns
    for (let i = 0; i + 1 < cols.length; i++) {
      const c1 = cols[i], c2 = cols[i + 1], g1 = geo(c1), g2 = geo(c2), L = (c2.s - c1.s) * 12, f = c1.f;
      const src = `${SRC1(T)}: Floor 2 spandrel ${c1.id}${T} - ${c2.id}${T} (1-A2-26, 29, 33)`, tag = `${tg}:sp332:${c1.id}`;
      b.box(f, g1.hw, L - g2.hw, -6, 6, E332T - 2 * IN, E332T, `${src}; PL9 2" x 1'-0" top flange`, tag);
      b.box(f, g1.hw, L - g2.hw, -6, 6, E332B, E332B + 2 * IN, `${src}; PL9 2" x 1'-0" bottom flange`, tag);
      b.box(f, g1.hw, L - g2.hw, -1, 1, E332B + 2 * IN, E332T - 2 * IN, `${src}; PL8 2" on the reference line, 4'-6" deep, top 6" under El 332`, tag);
    }
    // ------------------------------------------------------------------ El 350'-3" spandrel: PL5 strips per column face, PL6 top / bottom
    for (let i = 0; i < cols.length; i++) {
      const c = cols[i], g = geo(c), f = c.f, tag = `${tg}:sp350:${c.id}`;
      const corner = (side: number) => (side < 0 ? i === 0 : i === cols.length - 1);
      const Lside = (side: number): number | null => {
        if (corner(side)) return null;
        if (g.narrow) return 32;
        if (g.t.type.startsWith('6') && ((side < 0 && i === 1) || (side > 0 && i === cols.length - 2))) return 48;
        return 60;
      };
      const src = `${SRC1(T)}: El 350'-3" spandrel at column ${c.id}${T} (type ${g.t.type}; 1-A2-25, 28, 31, 32, 58, 59)`;
      // the points along a (inches) for one side: [a, depth fraction 0 (column) .. 1 (1'-0" deep), height h (inches)]
      const sidePts = (L: number): [number, number, number][] => {
        const R = ((L - g.hw) ** 2 + 49) / 14, h = (a: number) => 20 - (R - Math.sqrt(Math.max(0, R * R - (a - g.hw) ** 2)));
        const pts: [number, number, number][] = [], aT = L - 8.5, NT = 4;
        for (let j = 1; j <= NT; j++) { const a = g.hw + (aT - g.hw) * j / NT; pts.push([a, j / NT, h(a)]); }
        pts.push([L, 1, 13]);
        return pts;
      };
      for (const face of ['out', 'in'] as const) {
        const d0 = face === 'out' ? g.dOut : g.dIn, d1 = face === 'out' ? 6 : -6, inward = face === 'out' ? -1 : 1, t5 = g.t.t5;
        // the polyline (a, d, h) from the left end to the right end
        const pl: [number, number, number][] = [];
        const Ll = Lside(-1), Lr = Lside(1);
        if (Ll !== null) for (const [a, fr, h] of sidePts(Ll).reverse()) pl.push([-a, d0 + (d1 - d0) * fr, h]);
        pl.push([-g.hw, d0, 20], [g.hw, d0, 20]);
        if (Lr !== null) for (const [a, fr, h] of sidePts(Lr)) pl.push([a, d0 + (d1 - d0) * fr, h]);
        // a strip piece's top: the full 20" over the column; elsewhere under PL6 (its thickness below the edge)
        const segs = pl.length - 1;
        const dirOf = (k: number): V3 => norm(sub(P(f, pl[k + 1][0], pl[k + 1][1], 0), P(f, pl[k][0], pl[k][1], 0)));
        for (let k = 0; k < segs; k++) {
          const [a0, dd0, h0] = pl[k], [a1, dd1, h1] = pl[k + 1];
          const overCol = Math.abs(a0) <= g.hw + 1e-6 && Math.abs(a1) <= g.hw + 1e-6;
          const tt = overCol ? 0 : g.t.t6;   // PL6 over the spandrel's edges
          const K0 = P(f, a0, dd0, 0), K1 = P(f, a1, dd1, 0), X = dirOf(k), len = Math.hypot(K1[0] - K0[0], K1[2] - K0[2]);
          // inward normal in plan
          const nIn: V3 = [f.n[0] * inward, 0, f.n[1] * inward];
          let N: V3 = [-X[2], 0, X[0]]; if (dot(N, nIn) < 0) N = [X[2], 0, -X[0]];
          const yT0 = yOf(E350 + (h0 - tt) / 12), yT1 = yOf(E350 + (h1 - tt) / 12), yB0 = yOf(E350 - (h0 - tt) / 12), yB1 = yOf(E350 - (h1 - tt) / 12);
          const prevKink = k > 0 && Math.abs(dot(dirOf(k - 1), X) - 1) > 1e-9, nextKink = k + 1 < segs && Math.abs(dot(dirOf(k + 1), X) - 1) > 1e-9;
          const ext0 = prevKink ? 2 * t5 * IN : 0, ext1 = nextKink ? 2 * t5 * IN : 0;
          const ymin = Math.min(yB0, yB1), ymax = Math.max(yT0, yT1);
          const M: V3 = [(K0[0] + K1[0]) / 2 + N[0] * t5 * IN / 2, (ymin + ymax) / 2, (K0[2] + K1[2]) / 2 + N[2] * t5 * IN / 2];
          const c0: V3 = [M[0] + X[0] * (ext1 - ext0) / 2, M[1], M[2] + X[2] * (ext1 - ext0) / 2];
          const planes: [V3, V3][] = [];
          // top / bottom (planes containing the inward normal)
          const tN = norm(cross(sub([K1[0], yT1, K1[2]], [K0[0], yT0, K0[2]]), N)); planes.push([dot(tN, [0, 1, 0]) > 0 ? tN : [-tN[0], -tN[1], -tN[2]], [K0[0], yT0, K0[2]]]);
          const bN = norm(cross(sub([K1[0], yB1, K1[2]], [K0[0], yB0, K0[2]]), N)); planes.push([dot(bN, [0, 1, 0]) < 0 ? bN : [-bN[0], -bN[1], -bN[2]], [K0[0], yB0, K0[2]]]);
          if (prevKink) { const nb = norm([dirOf(k - 1)[0] + X[0], 0, dirOf(k - 1)[2] + X[2]]); planes.push([[-nb[0], 0, -nb[2]], K0]); }
          if (nextKink) { const nb = norm([X[0] + dirOf(k + 1)[0], 0, X[2] + dirOf(k + 1)[2]]); planes.push([nb, K1]); }
          b.cut(c0, X, [len / 2 + (ext0 + ext1) / 2, (ymax - ymin) / 2, t5 * IN / 2], planes,
            `${src}; PL5 ${t5}" ${face === 'out' ? 'outside' : 'inside'} face` + (overCol ? ' across the column' : ', bent and tapered to the splice'), `${tag}:pl5`);
        }
        void d1;
      }
      // PL6 over the strips, one piece per interval, bounded by the two faces' outer lines (they meet the next piece's exactly)
      for (const side of [-1, 1]) {
        const L = Lside(side); if (L === null) continue;
        const pts: [number, number, number][] = [[g.hw, 0, 20], ...sidePts(L)];
        for (let k = 0; k + 1 < pts.length; k++) {
          const [a0, f0, h0] = pts[k], [a1, f1, h1] = pts[k + 1];
          const A0 = side * a0, A1 = side * a1;
          const dO0 = g.dOut + (6 - g.dOut) * f0, dO1 = g.dOut + (6 - g.dOut) * f1, dI0 = g.dIn + (-6 - g.dIn) * f0, dI1 = g.dIn + (-6 - g.dIn) * f1;
          for (const sgn of [1, -1]) {
            const t6 = g.t.t6, e0 = E350 + sgn * h0 / 12, e1 = E350 + sgn * h1 / 12, g0 = E350 + sgn * (h0 - t6) / 12, g1 = E350 + sgn * (h1 - t6) / 12;
            const X: V3 = norm([f.u[0] * side, 0, f.u[1] * side]);
            const Q0o = P(f, A0, dO0, 0), Q1o = P(f, A1, dO1, 0), Q0i = P(f, A0, dI0, 0), Q1i = P(f, A1, dI1, 0);
            const yE0 = yOf(e0), yE1 = yOf(e1), yG0 = yOf(g0), yG1 = yOf(g1);
            const ymin = Math.min(yE0, yE1, yG0, yG1), ymax = Math.max(yE0, yE1, yG0, yG1);
            const xs = [Q0o, Q1o, Q0i, Q1i];
            const cx = xs.reduce((s, q) => s + q[0], 0) / 4, cz = xs.reduce((s, q) => s + q[2], 0) / 4;
            const c0: V3 = [cx, (ymin + ymax) / 2, cz];
            const halfLen = Math.abs(a1 - a0) * IN / 2, halfW = Math.max(...xs.map(q => Math.abs(dot(sub(q, c0), cross(X, [0, 1, 0])))));
            const across: V3 = [f.n[0], 0, f.n[1]];
            const lo = (p: V3, q: V3): V3 => { let n = norm(cross(sub(q, p), [0, 1, 0])); if (dot(n, across) < 0) n = [-n[0], -n[1], -n[2]]; return n; };
            const nOut = lo(Q0o, Q1o), nInn = lo(Q0i, Q1i);
            const up1 = norm(cross(sub([Q1o[0], yE1, Q1o[2]], [Q0o[0], yE0, Q0o[2]]), across));
            const upN: V3 = dot(up1, [0, 1, 0]) > 0 ? up1 : [-up1[0], -up1[1], -up1[2]];
            const planes: [V3, V3][] = [[nOut, Q0o], [[-nInn[0], -nInn[1], -nInn[2]], Q0i]];
            if (sgn > 0) planes.push([upN, [Q0o[0], yE0, Q0o[2]]], [[-upN[0], -upN[1], -upN[2]], [Q0o[0], yG0, Q0o[2]]]);
            else planes.push([[-upN[0], -upN[1], -upN[2]], [Q0o[0], yE0, Q0o[2]]], [upN, [Q0o[0], yG0, Q0o[2]]]);
            b.cut(c0, X, [halfLen, (ymax - ymin) / 2, halfW + 1e-4], planes, `${src}; PL6 ${t6}" ${sgn > 0 ? 'top' : 'bottom'} plate (laid over PL5's edges: ASSUMED)`, `${tag}:pl6`);
          }
        }
      }
    }
    // ------------------------------------------------------------------ THE TREES, x03 .. x57
    const panels = (up.panels as Record<string, Record<string, PanelT>>)[T];
    for (const c of cols.slice(1, -1)) {
      const p = panels[c.id]; if (!p) throw new Error('no tree panel ' + c.id);
      buildPanel(b, c, p, T, `${tg}:tree:${c.id}`, pushCav);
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

interface PanelT { cols: { b1: number; b2: number; b6: number; name: string }[]; D: { d1: number; d2: number; d5: number; d6: number; name: string };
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
  const eA = E_F1 + E.dimA / 12, eP = eA + E.dimB / 12, eSlot = E_E1 - 57 / 12;
  const w1 = E.e1 / cosT, w5 = E.e5 / cosT, dI = -13.5 + E.e2, dO = 13.5 - E.e2;
  // the fork: the slot's edges at r inches under the top; the arc (radius 14'-2") through (-15 3/8, 54) and (-30 5/8, 12)
  const A0: [number, number] = [-15.375, -54], A1: [number, number] = [-30.625, -12], R = 170;
  const mx = (A0[0] + A1[0]) / 2, my = (A0[1] + A1[1]) / 2, ab = Math.hypot(A1[0] - A0[0], A1[1] - A0[1]);
  const off = Math.sqrt(R * R - (ab / 2) ** 2), nx = (A1[1] - A0[1]) / ab, ny = -(A1[0] - A0[0]) / ab;
  const cx = mx + nx * off, cy = my + ny * off;   // the centre up and to the right
  const xL = (r: number) => (r <= 12 ? -30.625 : r <= 54 ? cx - Math.sqrt(R * R - (-r - cy) ** 2) : -12.375 - Math.sqrt(Math.max(0, 9 - (r - 54) ** 2)));
  const xR = (r: number) => (r <= 54 ? -9.375 : -12.375 + Math.sqrt(Math.max(0, 9 - (r - 54) ** 2)));
  for (const [d0, d1, nm] of [[13.5 - E.e2, 13.5, 'outside'], [-13.5, -13.5 + E.e2, 'inside']] as [number, number, string][]) {
    const src = `${SE}: PL E2 ${E.e2}" ${nm} face`;
    b.ae(f, [[-aOut(E_F1), E_F1], [aOut(E_F1), E_F1], [aOut(eSlot), eSlot], [-aOut(eSlot), eSlot]], d0, d1, src, `${tag}:E2`);
    const rs = [57, 55.5, 54, 47, 40, 33, 26, 19, 12, 0];
    for (let j = 0; j + 1 < rs.length; j++) {
      const r0 = rs[j], r1 = rs[j + 1], e0 = E_E1 - r0 / 12, e1 = E_E1 - r1 / 12;
      for (const sg of [-1, 1]) {   // the outer pieces (left, mirrored right)
        const q: [number, number][] = [[-aOut(e0), e0], [xL(r0), e0], [xL(r1), e1], [-aOut(e1), e1]];
        b.ae(f, (sg < 0 ? q : q.map(([a, e]) => [-a, e] as [number, number]).reverse()), d0, d1, src + ' (beside the fork)', `${tag}:E2`);
      }
      b.ae(f, [[xR(r0), e0], [-xR(r0), e0], [-xR(r1), e1], [xR(r1), e1]], d0, d1, src + ' (the middle prong)', `${tag}:E2`);
    }
  }
  for (const sg of [-1, 1]) {
    const m = (q: [number, number][]) => (sg < 0 ? q : q.map(([a, e]) => [-a, e] as [number, number]).reverse());
    b.ae(f, m([[-aOut(E_F1), E_F1], [-aOut(E_F1) + w1, E_F1], [-aOut(eA) + w1, eA], [-aOut(eA), eA]]), dI, dO, `${SE}: PL E1 ${E.e1}" side, on the slope (to E4)`, `${tag}:E1`);
    b.ae(f, m([[-aOut(eA), eA], [-aOut(eA) + w5, eA], [-aOut(E_E1) + w5, E_E1], [-aOut(E_E1), E_E1]]), dI, dO, `${SE}: PL E5 ${E.e5}" side, on the slope (above E4)`, `${tag}:E5`);
    b.ae(f, m([[-30.625 - E.e6, eP], [-30.625, eP], [-30.625, E_E1], [-30.625 - E.e6, E_E1]]), dI, dO, `${SE}: PL E6 ${E.e6}" outer prong's inner side`, `${tag}:E6`);
    b.ae(f, m([[-9.375, eP], [-9.375 + E.e7, eP], [-9.375 + E.e7, E_E1], [-9.375, E_E1]]), dI, dO, `${SE}: PL E7 ${E.e7}" middle prong's side`, `${tag}:E7`);
    b.ae(f, m([[-30.625, eP], [-9.375, eP], [-9.375, E_E1], [-30.625, E_E1]]), -E.e3 / 2, E.e3 / 2, `${SE}: PL E3 ${E.e3}" web on the reference line, in the fork`, `${tag}:E3`);
  }
  b.ae(f, [[-9.375 + E.e7, eP], [9.375 - E.e7, eP], [9.375 - E.e7, E_E1], [-9.375 + E.e7, E_E1]], -E.e3 / 2, E.e3 / 2, `${SE}: PL E3 ${E.e3}" in the middle prong`, `${tag}:E3`);
  const e8 = E_F1 + E.e8 / 12, e4 = eA + E.e4 / 12;
  b.ae(f, [[-aOut(E_F1) + w1, E_F1], [aOut(E_F1) - w1, E_F1], [aOut(e8) - w1, e8], [-aOut(e8) + w1, e8]], dI, dO, `${SE}: PL E8 ${E.e8}" bottom diaphragm (details 24, 26)`, `${tag}:E8`);
  b.ae(f, [[-aOut(eA) + w5, eA], [aOut(eA) - w5, eA], [aOut(e4) - w5, e4], [-aOut(e4) + w5, e4]], dI, dO, `${SE}: PL E4 ${E.e4}" diaphragm at dim A ${E.dimA.toFixed(3)}" (detail 21)`, `${tag}:E4`);
  // ---------------------------------------------------------------- D (the Floor 7 band)
  const D = p.D, SD = `${S}, Level D type ${D.name} (2-AB2-8, 9)`, TD4 = 1.5, TD7 = 0.75, TD8 = 1, h4 = TD4 / 2;
  b.box(f, -60, 60, -h4, h4, E_E1, E_D1, `${S}: spandrel PL D4 ${TD4}" on the reference line, splice to splice, through the columns (2-AB2-9)`, `${tag}:D4`);
  for (const ac of [-40, 0, 40]) {
    const a0 = ac - 9.375, a1 = ac + 9.375;
    b.box(f, a0, a1, 13.5 - D.d2, 13.5, E_E1, E_D1, `${SD}: PL D2 ${D.d2}" outside face`, `${tag}:D`);
    b.box(f, a0, a1, -13.5, -13.5 + D.d2, E_E1, E_D1, `${SD}: PL D2 ${D.d2}" inside face`, `${tag}:D`);
    for (const [d0, d1] of [[-13.5 + D.d2, -h4], [h4, 13.5 - D.d2]]) {
      b.box(f, a0, a0 + D.d1, d0, d1, E_E1, E_D1, `${SD}: PL D1 ${D.d1}" (in two, D4 through it)`, `${tag}:D`);
      b.box(f, a1 - D.d1, a1, d0, d1, E_E1, E_D1, `${SD}: PL D1 ${D.d1}" (in two, D4 through it)`, `${tag}:D`);
      b.box(f, a0 + D.d1, a1 - D.d1, d0, d1, E_D1 - D.d5 * IN, E_D1, `${SD}: PL D5 ${D.d5}" top diaphragm`, `${tag}:D`);
      b.box(f, a0 + D.d1, a1 - D.d1, d0, d1, E_E1, E_E1 + D.d6 * IN, `${SD}: PL D6 ${D.d6}" bottom diaphragm`, `${tag}:D`);
    }
  }
  for (const [a0, a1] of [[-60, -49.375], [-30.625, -9.375], [9.375, 30.625], [49.375, 60]])
    for (const [d0, d1] of [[-6.75, -h4], [h4, 6.75]]) {
      b.box(f, a0, a1, d0, d1, E_D1 - TD7 * IN, E_D1, `${S}: spandrel D top flange D7 (1'-1 1/2" wide; 3/4" ASSUMED)`, `${tag}:D7`);
      b.box(f, a0, a1, d0, d1, E_E1, E_E1 + TD8 * IN, `${S}: spandrel D bottom flange D8 (1'-1 1/2" wide; 1" ASSUMED)`, `${tag}:D8`);
    }
  // ---------------------------------------------------------------- C (tapering in depth) and B (the Floor 9 band and the stubs)
  const TB4 = 1.375;
  b.box(f, -60, 60, 6.5, 6.5 + TB4, E_C1, E_B1, `${S}: spandrel PL B4 ${TB4}" on the outside, 6'-6" high (2-AB2-4, 22)`, `${tag}:B4`);
  p.cols.forEach((k, i) => {
    const ac = -40 + 40 * i, a0 = ac - 9.375, a1 = ac + 9.375, SC = `${S}, column ${i + 1}: Level C type C${k.name.slice(1)} (2-AB2-7)`, SB = `${S}, column ${i + 1}: Level B type ${k.name} (2-AB2-4, 5)`;
    const c2 = k.b2, c1 = k.b1;
    b.de(f, [[13.5 - c2, E_D1], [13.5, E_D1], [7.875, E_C1], [7.875 - c2, E_C1]], a0, a1, `${SC}: PL C2 ${c2}" outside face, the depth tapering 2'-3" to 1'-3 3/4"`, `${tag}:C`);
    b.de(f, [[-13.5, E_D1], [-13.5 + c2, E_D1], [-7.875 + c2, E_C1], [-7.875, E_C1]], a0, a1, `${SC}: PL C2 ${c2}" inside face`, `${tag}:C`);
    for (const [s0, s1] of [[a0, a0 + c1], [a1 - c1, a1]])
      b.de(f, [[-13.5 + c2, E_D1], [13.5 - c2, E_D1], [7.875 - c2, E_C1], [-7.875 + c2, E_C1]], s0, s1, `${SC}: PL C1 ${c1}" side`, `${tag}:C`);
    const e6 = E_C1 + k.b6 * IN;
    b.box(f, a0, a1, -7.875, 6.5, E_C1, e6, `${SB}: PL B6 ${k.b6}" diaphragm over Level C`, `${tag}:B`);
    b.ae(f, [[a0, e6], [a1, e6], [ac + 7, E_B1], [ac - 7, E_B1]], -7, -7 + k.b2, `${SB}: PL B2 ${k.b2}" inside face, narrowing to 1'-2" (kept vertical at 7" inside: ASSUMED)`, `${tag}:B`);
    for (const sg of [-1, 1]) {
      const q: [number, number][] = [[a0, e6], [a0 + c1, e6], [ac - 7 + c1, E_B1], [ac - 7, E_B1]];
      b.ae(f, sg < 0 ? q : q.map(([a, e]) => [2 * ac - a, e] as [number, number]).reverse(), -7 + k.b2, 6.5, `${SB}: PL B1 ${c1}" side behind the spandrel`, `${tag}:B`);
    }
    // the stub
    b.box(f, ac - 7, ac + 7, -7, -7 + k.b2, E_B1, E_TOP, `${SB}: PL B2 ${k.b2}" inside face (stub to the splice)`, `${tag}:B`);
    b.box(f, ac - 7, ac + 7, 6.5 - k.b2, 6.5, E_B1, E_TOP, `${SB}: PL B3 ${k.b2}" outside face`, `${tag}:B`);
    b.box(f, ac - 7, ac - 7 + c1, -7 + k.b2, 6.5 - k.b2, E_B1, E_TOP, `${SB}: PL B1 ${c1}" side`, `${tag}:B`);
    b.box(f, ac + 7 - c1, ac + 7, -7 + k.b2, 6.5 - k.b2, E_B1, E_TOP, `${SB}: PL B1 ${c1}" side`, `${tag}:B`);
    b.box(f, ac - 7, ac + 7, -7, 6.5, E_TOP, E_TOP + IN, `${SB}: butt plate at the splice 3'-10" over the spandrel (1" ASSUMED); the column carries on`, `${tag}:B`);
    pushCav(f, ac - 7 + c1, ac + 7 - c1, -7 + k.b2, 6.5 - k.b2, E_B1, E_TOP, `tree ${c.id}${T} column ${i + 1} stub: closed by the butt plate`);
  });
}

function buildCorner(b: B, c1: Col, c3: Col, wall: number, T: string, tag: string, pushCav: (f: F, a0: number, a1: number, d0: number, d1: number, e0: number, e1: number, why: string) => void) {
  const k = (up.corner as Record<string, Record<string, { c1: Record<string, number>; c3: Record<string, number>; col2: Record<string, number> }>>)[T][String(wall)];
  const S = `${SRC2(T)}: corner panel ${wall}${T} (2-AB2-17 .. 22)`;
  // the corner columns 1 and 3 (x01, the previous wall's x59), 1'-6 3/4" x 1'-8 1/2" as below, carried to the splice
  for (const [c, pl, nm, side] of [[c1, k.c1, 'column 1', 1], [c3, k.c3, 'column 3', -1]] as [Col, Record<string, number>, string, number][]) {
    const f = c.f, hw = 9.375, dI = -13.5, dO = 7;
    for (const [e0, e1, s, f2, f3, f1] of [[E_F0, E_D1, 'D', pl.d2, pl.d2, pl.d1], [E_D1, E_C1, 'C', pl.c2, pl.c2, pl.c1], [E_C1, E_TOP, 'B', pl.b2, pl.b3, pl.b1]] as [number, number, string, number, number, number][]) {
      const src = `${S}, ${nm} (${c.id}${T}), Level ${s}`;
      b.box(f, -hw, hw, dI, dI + f2, e0, e1, `${src}: PL ${s}2 ${f2}" inside face`, `${tag}:col`);
      b.box(f, -hw, hw, dO - f3, dO, e0, e1, `${src}: PL ${s === 'B' ? 'B3' : s + '2'} ${f3}" outside face`, `${tag}:col`);
      b.box(f, -hw, -hw + f1, dI + f2, dO - f3, e0, e1, `${src}: PL ${s}1 ${f1}" side`, `${tag}:col`);
      b.box(f, hw - f1, hw, dI + f2, dO - f3, e0, e1, `${src}: PL ${s}1 ${f1}" side`, `${tag}:col`);
      pushCav(f, -hw + f1, hw - f1, dI + f2, dO - f3, e0, e1, `corner column ${c.id}${T}: closed by its cap`);
    }
    b.box(f, -hw, hw, dI, dO, E_TOP, E_TOP + IN, `${S}, ${nm}: splice at the trees' top, a 1" cap ASSUMED (the column carries on)`, `${tag}:col`);
    // the Level D and B spandrels along the wall, from the column to the splice 1'-8" off (where the next panel's begin)
    const a0 = side > 0 ? hw : -20, a1 = side > 0 ? 20 : -hw;
    b.box(f, a0, a1, -0.75, 0.75, E_E1, E_D1, `${S}, ${nm}: spandrel PL D4 1 1/2" to the splice 1'-8" off`, `${tag}:D4`);
    b.box(f, a0, a1, 6.5, 6.5 + 1.375, E_C1, E_B1, `${S}, ${nm}: spandrel PL B4 1 3/8" to the splice 1'-8" off`, `${tag}:B4`);
  }
  // the chamfer: from the inner corner of column 1 to that of column 3 (6'-11" each way from the reference lines)
  const ca = P(c1.f, -9.375, -13.5, 0), cb = P(c3.f, 9.375, -13.5, 0);
  const dx = cb[0] - ca[0], dz = cb[2] - ca[2], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
  let iv: V3 = [-uz, 0, ux];
  // inward: towards column 1's inside (-n)
  if (iv[0] * -c1.f.n[0] + iv[2] * -c1.f.n[1] < 0) iv = [uz, 0, -ux];
  const p = (t: number, o: number, el: number): V3 => [ca[0] + ux * t + iv[0] * o, yOf(el), ca[2] + uz * t + iv[2] * o];
  const mid = L / 2, h2 = 11 * IN, hasCol2 = wall === 100 || wall === 300, col2Bot = hasCol2 ? E_E1 : E_C1;
  const plateC = (t0: number, t1: number, o: number, e0: number, e1: number, th: number, src: string) =>
    plateAlong(b.w, p(t0, o, (e0 + e1) / 2), p(t1, o, (e0 + e1) / 2), iv, e1 - e0, th, { mat: MAT, src, tag: `${tag}:chamfer` });
  const flangeC = (t0: number, t1: number, o0: number, w: number, el: number, th: number, src: string) =>
    plateAlong(b.w, p(t0, o0 + w / 2, el), p(t1, o0 + w / 2, el), [0, 1, 0], w, th, { mat: MAT, src, tag: `${tag}:chamfer` });
  const spans = (e0: number, e1: number): [number, number][] => (e1 > col2Bot + 1e-6 && e0 < E_TOP ? [[0, mid - h2], [mid + h2, L]] : [[0, L]]);
  // Floor 2 (1-A2-41 a-a, El 332): 1" plate 4'-8" with 3/4" plates; El 350 (a-a): 1/2" plate 3'-2" with 3/4" plates 2 1/2" in
  const S1 = `${SRC1(T)}: corner ${wall}${T} chamfer (1-A2-41 section A-A)`;
  plateC(0, L, 0.5 * IN, 332 - (5 + 56) / 12, 332 - 5 / 12, IN, `${S1}: Floor 2 plate 1" x 4'-8" (its top 5" under El 332 ASSUMED)`);
  for (const el of [332 - 5 / 12 - 1 / 12 - 0.375 / 12, 332 - (5 + 56) / 12 + 1 / 12 + 0.375 / 12]) flangeC(0, L, IN, 3 * IN, el, 0.75 * IN, `${S1}: Floor 2 3/4" plate 1" in from the edge (width 3" ASSUMED)`);
  plateC(0, L, 0.25 * IN, E350 - 19 / 12, E350 + 19 / 12, 0.5 * IN, `${S1}: El 350'-3" plate 1/2" x 3'-2"`);
  for (const el of [E350 + (19 - 2.5 - 0.375) / 12, E350 - (19 - 2.5 - 0.375) / 12]) flangeC(0, L, 0.5 * IN, 3 * IN, el, 0.75 * IN, `${S1}: El 350'-3" 3/4" plate 2 1/2" in from the edge (width 3" ASSUMED)`);
  // the corner panel's spandrels: E (TE4 3/4", 6'-0" at El 364 - 370), D (TD4 1 1/2"), B (TB4 1 3/8"); 4" stiffener plates 2" in
  for (const [e0, e1, th, st, nm] of [[364, 370, 0.75, 0.75, 'E: PL TE4 3/4" (sections w-w, x-x)'], [E_E1, E_D1, 1.5, 0.875, 'D: PL TD4 1 1/2" (sections s-s, t-t)'], [E_C1, E_B1, 1.375, 0.875, 'B: PL TB4 1 3/8" (sections 1-1, 2-2)']] as [number, number, number, number, string][]) {
    for (const [t0, t1] of spans(e0, e1)) {
      plateC(t0, t1, th / 2 * IN, e0, e1, th * IN, `${S}: chamfer spandrel Level ${nm}`);
      // the stiffeners stop clear of column 2's faces (they run 1 1/2" past its sides)
      const f0 = Math.abs(t0 - (mid + h2)) < 1e-9 ? t0 + 1.5 * IN : t0, f1 = Math.abs(t1 - (mid - h2)) < 1e-9 ? t1 - 1.5 * IN : t1;
      for (const el of [e1 - (2 + st / 2) / 12, e0 + (2 + st / 2) / 12]) flangeC(f0, f1, th * IN, 4 * IN, el, st * IN, `${S}: Level ${nm.slice(0, 1)} stiffener 4" x ${st}" 2" in from the edge`);
    }
  }
  // column 2 on the chamfer (section h-h): 1'-10" x 6", PL1 2 1/2" sides, PL2 / PL3 3/4" faces 1 1/2" past them
  const c2 = k.col2, oc = 0.75 * IN, dep = 3 * IN + c2.p2 * IN;   // centred on the chamfer plates
  const S2 = `${S}: column 2 (section h-h; ${hasCol2 ? 'down to Level D' : 'the B level only'}, 2-AB2-17)`;
  plateC(mid - h2 - 1.5 * IN, mid + h2 + 1.5 * IN, oc - dep + c2.p2 * IN / 2, col2Bot, E_TOP, c2.p2 * IN, `${S2}: PL2 ${c2.p2}" face`);
  plateC(mid - h2 - 1.5 * IN, mid + h2 + 1.5 * IN, oc + dep - c2.p3 * IN / 2, col2Bot, E_TOP, c2.p3 * IN, `${S2}: PL3 ${c2.p3}" face`);
  for (const [t0, t1] of [[mid - h2, mid - h2 + c2.p1 * IN], [mid + h2 - c2.p1 * IN, mid + h2]])
    plateC(t0, t1, oc, col2Bot, E_TOP, 2 * dep - (c2.p2 + c2.p3) * IN, `${S2}: PL1 ${c2.p1}" side`);
  plateC(mid - h2 - 1.5 * IN, mid + h2 + 1.5 * IN, oc, E_TOP, E_TOP + IN, 2 * dep, `${S2}: cap at the splice (1" ASSUMED)`);
  void pushCav;
}
