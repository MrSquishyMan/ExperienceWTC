// THE SEATS' TOOLS (v2.14.6): what stands on the perimeter columns' faces, both towers: src/building/plaza_seats.ts (the plaza side) and wall_seats.ts (the tower side, the
// columns' sides).  A face F has its origin at the column's centre on the reference line, a along it and v out of it (inches); every piece is moved out in v until it is clear of
// the struts', braces' and spandrels' plates that cross the column there, and stands on them.
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import { type World, solidAABB } from '../world/world';
import { solidDepth } from '../world/overlap';
import { polyPlate, type P2 } from '../gen/plate';
import colsB from '../../data/tower_b/columns.json';

type SolidT = World['solids'][number];
export const IN = 1 / 12, MAT = 'steel_primer', B1 = 'Drawing Book 1';
export const S_COL = [-96.667, ...Array.from({ length: 19 }, (_, i) => -90 + 10 * i), 96.667];
export const NO = ['01', '03', ...Array.from({ length: 18 }, (_, k) => String(6 + 3 * k).padStart(2, '0')), '59'];
interface Wall { p: (s: number) => [number, number]; u: [number, number]; n: [number, number] }     // as in tower_a_ext_wall.ts: s along the wall seen from inside
const FR_A: Record<string, { u: number[]; n: number[]; R: number }> = { 100: { u: [1, 0], n: [0, -1], R: 103.5838 }, 200: { u: [0, 1], n: [1, 0], R: 103.5835 }, 300: { u: [-1, 0], n: [0, 1], R: 103.5838 }, 400: { u: [0, -1], n: [-1, 0], R: 103.5835 } };
/** a face to weld on: its origin (the column's centre on the reference line), a along it, v out of it (inches) */
export interface F { o: [number, number]; a: [number, number]; v: [number, number] }
export type Box = [number, number, number, number, number, number];   // a0 a1 v0 v1 (inches) e0 e1 (feet)
export type SeatKit = ReturnType<typeof seatKit>;

export function seatKit(w: World, T: 'A' | 'B') {
  const FR = T === 'A' ? FR_A : (colsB.frames as typeof FR_A), [CX, CZ] = T === 'A' ? [0, 0] : colsB.centre;
  const WALLS: Record<string, Wall> = Object.fromEntries(Object.entries(FR).map(([k, f]) => [k[0], { p: (s: number) => [CX + f.n[0] * f.R + f.u[0] * s, CZ + f.n[1] * f.R + f.u[1] * s], u: f.u, n: f.n } as Wall]));
  const id = (tag: string) => tag.replace(/^str:\w+:/, '');
  const X3 = (d: [number, number]): V3 => [d[0], 0, d[1]];
  // what stands near the wall, by cells of 5 ft: the seats stand on the struts' and braces' plates where one crosses the column
  const cells = new Map<string, SolidT[]>();
  for (const s of w.solids) {
    if (!/^(col|strut|brace|spandrel|str|towerB)/.test(s.tag) || /bolt|weld/.test(s.tag)) continue;
    const b = solidAABB(s), x0 = b.min[0] - CX, x1 = b.max[0] - CX, z0 = b.min[2] - CZ, z1 = b.max[2] - CZ;
    if (x1 < -112 || x0 > 112 || z1 < -112 || z0 > 112 || Math.max(-x0, x1, -z0, z1) < 100) continue;
    for (let i = Math.floor(b.min[0] / 5); i <= Math.floor(b.max[0] / 5); i++) for (let j = Math.floor(b.min[1] / 5); j <= Math.floor(b.max[1] / 5); j++) for (let k = Math.floor(b.min[2] / 5); k <= Math.floor(b.max[2] / 5); k++) {
      const key = `${i},${j},${k}`, l = cells.get(key); if (l) l.push(s); else cells.set(key, [s]);
    }
  }
  const hit = (f: F, [a0, a1, v0, v1, e0, e1]: Box) => {
    const c = pt(f, (a0 + a1) / 2, (v0 + v1) / 2, (e0 + e1) / 2), ha = Math.abs(a1 - a0) / 24 - 2e-4, hv = Math.abs(v1 - v0) / 24 - 2e-4, he = (e1 - e0) / 2 - 2e-4;
    const h: V3 = [Math.abs(f.a[0]) * ha + Math.abs(f.v[0]) * hv, he, Math.abs(f.a[1]) * ha + Math.abs(f.v[1]) * hv];
    const p = { c, h, basis: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], cuts: [] } as unknown as SolidT, seen = new Set<SolidT>();
    for (let i = Math.floor((c[0] - h[0]) / 5); i <= Math.floor((c[0] + h[0]) / 5); i++) for (let j = Math.floor((c[1] - h[1]) / 5); j <= Math.floor((c[1] + h[1]) / 5); j++) for (let k = Math.floor((c[2] - h[2]) / 5); k <= Math.floor((c[2] + h[2]) / 5); k++)
      for (const s of cells.get(`${i},${j},${k}`) ?? []) { if (seen.has(s)) continue; seen.add(s); if (solidDepth(p, s) > 1e-4) return true; }
    return false;
  };
  const pt = (f: F, a: number, v: number, e: number): V3 => [f.o[0] + (f.a[0] * a + f.v[0] * v) * IN, yOf(e), f.o[1] + (f.a[1] * a + f.v[1] * v) * IN];
  const box = (f: F, [a0, a1, v0, v1, e0, e1]: Box, src: string, tag: string) => {
    const p = pt(f, a0, v0, e0), q = pt(f, a1, v1, e1);
    w.solid({ c: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], h: [Math.abs(q[0] - p[0]) / 2, Math.abs(q[1] - p[1]) / 2, Math.abs(q[2] - p[2]) / 2], mat: MAT, src, tag });
  };
  /** a fillet weld: a triangle s x s in the corner at C, its legs along X and V, `len` ft long square to both */
  const bead = (C: V3, X: V3, V: V3, s: number, len: number, src: string, tag: string) => { if (len > 0.02) polyPlate(w, C, X, V, [[0, 0], [s * IN, 0], [0, s * IN]], len, { mat: MAT, src, tag }); };
  const UP: V3 = [0, 1, 0], DN: V3 = [0, -1, 0], neg = (v: V3): V3 => [-v[0], -v[1], -v[2]];
  const taken: Record<string, [number, number][]> = {};   // the wall's stretches a beam's angles take at El 294: P08's angle breaks there
  let n = 0; const miss: string[] = [];
  const refine = (free: (v: number) => boolean, lo: number, hi: number) => { while (hi - lo > 1e-3) { const m = (lo + hi) / 2; if (free(m)) hi = m; else lo = m; } return hi; };
  /** how far a face of width a0 .. a1 over e0 .. e1 lies out from v0: 1/16" steps to 3 1/2", the last one halved down to 0.001" so that the piece touches what it is welded to */
  const stand = (f: F, v0: number, parts: (v: number) => Box[]): number | null => {
    const free = (v: number) => !parts(v).some(b => hit(f, b));
    if (free(v0)) {   // a face set back between its side plates (6-AB1-240), or a truss's thinner web: run in to it; nothing within 1'-0": nothing to stand on
      for (let k = 1; k <= 192; k++) if (!free(v0 - k / 16)) return refine(free, v0 - k / 16, v0 - (k - 1) / 16);
      return null;
    }
    for (let k = 0; k <= (T === 'A' ? 56 : 160); k++) {
      if (!free(v0 + k / 16)) continue;
      return k ? refine(free, v0 + (k - 1) / 16, v0 + k / 16) : v0;
    }
    return null;
  };

  return { WALLS, id, X3, UP, DN, neg, pt, box, bead, hit, stand, angle43, tab, pair, bracket, teeSeat, chanSeat, miss, taken, add: () => { n++; }, count: () => n };

  /** L 4 x 3 x 3/8 x 1'-0" that carries the slab outside: the 4" leg out, level, its underside at e; the 3" leg up the face, in the slab (as P08's, 1-AB3-57) */
  function angle43(f: F, a: number, v0: number, e: number, src: string, tag: string) {
    const z = stand(f, v0, v => [[a - 6, a + 6, v, v + 4, e, e + 3 / 8 * IN], [a - 6, a + 6, v, v + 3 / 8, e, e + 3 * IN]]);
    if (z === null) { miss.push(id(tag)); return; }
    const s = `${src}: L 4 x 3 x 3/8 x 1'-0"${z > v0 + 0.01 ? ` (on the plate that crosses here, ${(z - v0).toFixed(2)}" out)` : ''}`;
    box(f, [a - 6, a + 6, z, z + 4, e, e + 3 / 8 * IN], s, tag); box(f, [a - 6, a + 6, z, z + 3 / 8, e + 3 / 8 * IN, e + 3 * IN], s, tag); n++;
    for (const sg of [-1, 1]) bead(pt(f, a + sg * 6, z, e + 1.5 * IN), sg > 0 ? X3(f.a) : neg(X3(f.a)), X3(f.v), 5 / 16, 3 * IN, `${src}: 5/16" fillet (its size ASSUMED)`, `${tag}:weld`);
  }
  /** PL 5/8" x 4" upright, square to the face, complete-penetration weld (P05C, D, P07): its middle at a, its holes for the beam's bolts not drawn */
  function tab(f: F, a: number, v0: number, top: number, h: number, src: string, tag: string) {
    const z = stand(f, v0, v => [[a - 5 / 16, a + 5 / 16, v, v + 3.75, top - h * IN, top]]);
    if (z === null) { miss.push(id(tag)); return; }
    box(f, [a - 5 / 16, a + 5 / 16, z, z + 3.75, top - h * IN, top], `${src}: PL 5/8" x 3 3/4" x ${h === 12 ? `1'-0"` : `${h}"`}, welded square to the face`, tag); n++;
  }
  /** two angles back to back round the beam's web: out leg, face leg, thickness */
  function pair(f: F, a: number, v0: number, g: number, [lo, lf, t]: [number, number, number], top: number, h: number, ws: number, src: string, tag: string) {
    const z = stand(f, v0, v => [[a - g - lf, a + g + lf, v, v + t, top - h * IN, top], [a - g - t, a + g + t, v, v + lo, top - h * IN, top]]);
    if (z === null) { miss.push(id(tag)); return; }
    if (/:294$/.test(tag)) (taken[id(tag)[0]] ??= []).push([(S_COL[NO.indexOf(id(tag).slice(1, 3))]) * 12 + a - g - lf - 1, S_COL[NO.indexOf(id(tag).slice(1, 3))] * 12 + a + g + lf + 1]);
    for (const sg of [-1, 1]) {
      const b = (p: number, q: number): [number, number] => (sg > 0 ? [a + p, a + q] : [a - q, a - p]), s = `${src}: L ${lo} x ${lf} x ${t}" each side`;
      box(f, [...b(g, g + t), z, z + lo, top - h * IN, top], s, tag); box(f, [...b(g + t, g + lf), z, z + t, top - h * IN, top], s, tag);
      bead(pt(f, a + sg * (g + lf), z, top - h * IN / 2), sg > 0 ? X3(f.a) : neg(X3(f.a)), X3(f.v), ws, h * IN, `${src}: ${ws}" fillet`, `${tag}:weld`);
    }
    n++;
  }
  /** a seat: PL Q level, its top at `top`, PL P square under it, tapering to 1" (1-AB3-61) */
  function bracket(f: F, a: number, v0: number, top: number, d: { A: number; B: number; C: number; P: number; Q: number; E?: number; w?: number; w1?: number; O?: number; cp?: boolean }, src: string, tag: string) {
    const hq = d.E ?? d.C + 1.25, q = d.Q * IN, z = stand(f, v0, v => [[a - hq, a + hq, v, v + (d.O ?? d.B), top - q, top], [a - d.P / 2, a + d.P / 2, v, v + 1, top - q - d.A * IN, top - q]]);
    if (z === null) { miss.push(id(tag)); return; }
    box(f, [a - hq, a + hq, z, z + (d.O ?? d.B), top - q, top], `${src}: seat PL ${2 * hq}" x ${d.O ?? d.B}" x ${d.Q}"${d.E ? '' : ' (its width: the bolts\' gauge and 1 1/4" edges)'}, complete-penetration weld to the wall`, tag);
    polyPlate(w, pt(f, a, z, top - q), X3(f.v), UP, [[0, -d.A * IN], [IN, -d.A * IN], [d.B * IN, 0], [0, 0]], d.P * IN, { mat: MAT, src: `${src}: PL ${d.P}" x ${d.A}" under it`, tag });
    const ws = d.w ?? 5 / 16, wf = Math.max(ws, d.w1 ?? 0);
    for (const sg of [-1, 1]) {
      const A: V3 = sg > 0 ? X3(f.a) : neg(X3(f.a));
      if (!d.cp) bead(pt(f, a + sg * d.P / 2, z, top - q - d.A * IN / 2), A, X3(f.v), d.w1 ?? ws, d.A * IN, `${src}: weld 1, ${d.w1 ?? ws}" fillet`, `${tag}:weld`);
      bead(pt(f, a + sg * d.P / 2, z + wf + (d.B - wf) / 2, top - q), A, DN, ws, (d.B - wf) * IN, `${src}: weld 2, ${ws}" fillet`, `${tag}:weld`);
    }
    n++;
  }
  /** P06D: a piece of ST 12 WF 47, 8" long, its stem on the column's side, half its flange cut off flush with it, a 1/2" PL under the other half */
  function teeSeat(src: string, tag: string, f: F, El: number) {
    const top = El - (4.5 + 18.48) / 12, a0 = 3.5, a1 = 11.5, tf = 0.872, tw = 0.516, hb = 4.53, d = 12.15;
    const z = stand(f, 9.375, v => [[a0, a1, v, v + tw, top - d * IN, top], [a0, a1, v, v + tw / 2 + hb, top - tf * IN, top]]);
    if (z === null) { miss.push(id(tag)); return; }
    box(f, [a0, a1, z, z + tw / 2 + hb, top - tf * IN, top], `${src}: piece of ST 12 WF 47, its flange the seat`, tag); box(f, [a0, a1, z, z + tw, top - d * IN, top - tf * IN], `${src}: piece of ST 12 WF 47, its stem on the column's side`, tag);
    polyPlate(w, pt(f, 7.5, z + tw, top - tf * IN), X3(f.v), UP, [[0, -6 * IN], [IN, -6 * IN], [(hb - tw / 2) * IN, 0], [0, 0]], 0.5 * IN, { mat: MAT, src: `${src}: PL 1/2" x 6" under the seat`, tag });
    for (const [a, sg] of [[a0, -1], [a1, 1]]) bead(pt(f, a, z, top - d * IN / 2), sg > 0 ? X3(f.a) : neg(X3(f.a)), X3(f.v), 0.5, d * IN, `${src}: 1/2" fillet`, `${tag}:weld`);
    n++;
  }
  /** P09C: 15 C 33.9 on the column's side, its web on it, 1'-0" in from the plaza face and 10" past it (scaled), 2'-4 1/2" + a 30 WF 99 under El 310 */
  function chanSeat(f: F, src: string, tag: string) {
    const top = 310 - (28.5 + 29.64) / 12, a0 = 1.5, a1 = 23.5, bf = 3.4, tf = 0.65, tw = 0.4, z = 9.375, b = (v0: number, v1: number, e0: number, e1: number): Box => [a0, a1, v0, v1, top - e0 * IN, top - e1 * IN], s = `${src}: 15 C 33.9 on the column's side, 1'-0" back from its plaza face (its length past the face scaled)`;
    if ([b(z, z + bf, 15, 0)].some(q => hit(f, q))) { miss.push(id(tag)); return; }
    box(f, b(z, z + tw, 15 - tf, tf), s, tag); box(f, b(z, z + bf, tf, 0), s, tag); box(f, b(z, z + bf, 15, 15 - tf), s, tag);
    bead(pt(f, a0, z, top - 7.5 * IN), neg(X3(f.a)), X3(f.v), 5 / 16, 15 * IN, `${src}: 5/16" fillet`, `${tag}:weld`);
    n++;
  }
}
