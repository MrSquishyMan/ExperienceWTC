// The angles that stiffen sheet metal (v2.19.2, the user: casings and ducts are "not just smooth sheet metal but rather should have the appropriate ribs"): noted while the ducts and casings are built,
// put on when all else of the room stands, as a tinsmith does: shifted a few inches where a pipe, a hanger or a box is in the way, on a casing coped round it; left off where there is no room at all.
//   Their size (1", 1 1/8") and their spacing (about 2 ft): ASSUMED, on no sheet at hand.
import type { V3 } from '../core/math';
import { solidAABB, type Solid, type World } from '../world/world';
import type { Kit } from './kit';
import type { P2 } from './plate';

/** a straight bar: a convex outline in A, B through O, from l0 to l1 along L (all in its Kit's frame) */
export interface Bar { K: Kit; O: V3; A: V3; B: V3; L: V3; poly: P2[]; l0: number; l1: number; mat: string; what: string; tag: string }
export interface Rib { bars: Bar[]; /** where it may go, as shifts in the Kit's frame, the best first */ tries?: V3[]; /** cut round what is in its way where no shift helps */ cope?: boolean; /** the sheet it lies on */ own: (s: Solid) => boolean; /** room it keeps (ft; under 0: it may touch) */ gap?: number }
const LIST = new WeakMap<World, Rib[]>();
export const ribLater = (w: World, r: Rib) => { const L = LIST.get(w); if (L) L.push(r); else LIST.set(w, [r]); };
/** a box's bar: along z, y or d, whichever is longest */
export function barOf(K: Kit, z0: number, y0: number, d0: number, z1: number, y1: number, d1: number, mat: string, what: string, tag: string): Bar {
  const lo = [z0, y0, d0], hi = [z1, y1, d1], E: V3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], k = [0, 1, 2].reduce((m, i) => hi[i] - lo[i] > hi[m] - lo[m] ? i : m, 0), [i, j] = [(k + 1) % 3, (k + 2) % 3];
  return { K, O: [0, 0, 0], A: E[i], B: E[j], L: E[k], poly: [[lo[i], lo[j]], [hi[i], lo[j]], [hi[i], hi[j]], [lo[i], hi[j]]], l0: lo[k], l1: hi[k], mat, what, tag };
}
interface Box { c: V3; h: V3; X: [V3, V3, V3] }
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const boxOf = (b: Bar, t: V3): Box => {
  const u = b.poly.map(p => p[0]), v = b.poly.map(p => p[1]), a = [Math.min(...u), Math.max(...u)], c = [Math.min(...v), Math.max(...v)], [A, B, L] = [b.A, b.B, b.L].map(q => b.K.dir(...q)), m = [(a[0] + a[1]) / 2, (c[0] + c[1]) / 2, (b.l0 + b.l1) / 2], o = b.K.at(b.O[0] + t[0], b.O[1] + t[1], b.O[2] + t[2]);
  return { c: [0, 1, 2].map(k => o[k] + A[k] * m[0] + B[k] * m[1] + L[k] * m[2]) as V3, h: [(a[1] - a[0]) / 2, (c[1] - c[0]) / 2, (b.l1 - b.l0) / 2], X: [A, B, L] };
};
/** two boxes, whichever way they lie: nearer than `gap`? */
function meet(p: Box, s: { c: V3; h: V3; basis: [V3, V3, V3] }, gap: number) {
  const d: V3 = [s.c[0] - p.c[0], s.c[1] - p.c[1], s.c[2] - p.c[2]], T: V3[] = [...p.X, ...s.basis]; for (const a of p.X) for (const b of s.basis) { const c = cross(a, b), l = Math.hypot(...c); if (l > 1e-4) T.push([c[0] / l, c[1] / l, c[2] / l]); }
  for (const n of T) { const r = Math.abs(dot(p.X[0], n)) * p.h[0] + Math.abs(dot(p.X[1], n)) * p.h[1] + Math.abs(dot(p.X[2], n)) * p.h[2] + Math.abs(dot(s.basis[0], n)) * s.h[0] + Math.abs(dot(s.basis[1], n)) * s.h[1] + Math.abs(dot(s.basis[2], n)) * s.h[2]; if (Math.abs(dot(d, n)) >= r + gap) return false; }
  return true;
}
export function placeRibs(w: World): string {
  const R = LIST.get(w) ?? []; LIST.delete(w); const G = 4, grid = new Map<string, Solid[]>(); let shifted = 0, coped = 0, left = 0, put = 0; if (!R.length) return 'no ribs';
  // (what stands where the ribs go, by 4 ft cubes)
  const cells = (lo: V3, hi: V3) => { const L: string[] = []; for (let x = Math.floor(lo[0] / G); x <= Math.floor(hi[0] / G); x++) for (let y = Math.floor(lo[1] / G); y <= Math.floor(hi[1] / G); y++) for (let z = Math.floor(lo[2] / G); z <= Math.floor(hi[2] / G); z++) L.push(`${x},${y},${z}`); return L; };
  const want = new Set<string>(); for (const r of R) for (const b of r.bars) { const q = boxOf(b, [0, 0, 0]), a = solidAABB({ c: q.c, h: q.h, basis: q.X }); for (const c of cells([a.min[0] - 1.5, a.min[1] - 1.5, a.min[2] - 1.5], [a.max[0] + 1.5, a.max[1] + 1.5, a.max[2] + 1.5])) want.add(c); }
  const note = (s: Solid) => { const a = solidAABB(s); if (a.max[0] - a.min[0] > 400 || a.max[2] - a.min[2] > 400) return; for (const c of cells(a.min, a.max)) if (want.has(c)) { const L = grid.get(c); if (L) L.push(s); else grid.set(c, [s]); } };
  for (const s of w.solids) if (!/^(terrain|rock|slurry)/.test(s.tag) && s.c[1] > -64 && s.c[1] - s.h[1] < 9 /* (v2.21.3: B3 too; v2.22.3: B2; v2.23.1: B1) */) note(s);
  const hits = (q: Box, r: Rib) => { const a = solidAABB({ c: q.c, h: q.h, basis: q.X }), S = new Set<Solid>(), g = r.gap ?? 0.02; for (const c of cells([a.min[0] - 0.05, a.min[1] - 0.05, a.min[2] - 0.05], [a.max[0] + 0.05, a.max[1] + 0.05, a.max[2] + 0.05])) for (const s of grid.get(c) ?? []) if (!S.has(s) && !r.own(s) && meet(q, s, g)) S.add(s); return S; };
  const build = (b: Bar, t: V3, l0 = b.l0, l1 = b.l1) => { const was = b.K.collide; b.K.collide = false; const s = b.K.prism([b.O[0] + t[0], b.O[1] + t[1], b.O[2] + t[2]], b.A, b.B, b.L, b.poly, l0, l1, b.mat, b.what, b.tag); b.K.collide = was; note(s); };
  for (const r of R) {
    const T = r.tries ?? [[0, 0, 0] as V3], t = T.find(t => r.bars.every(b => !hits(boxOf(b, t), r).size)); if (t) { r.bars.forEach(b => build(b, t)); put++; if (t !== T[0]) shifted++; continue; }
    if (!r.cope) { left++; continue; } coped++;
    for (const b of r.bars) { const q = boxOf(b, T[0]), g = Math.max(0.02, r.gap ?? 0.02); let P: [number, number][] = [[b.l0, b.l1]]; const m = (b.l0 + b.l1) / 2;
      for (const s of hits(q, r)) { const o = m + dot([s.c[0] - q.c[0], s.c[1] - q.c[1], s.c[2] - q.c[2]], q.X[2]), h = Math.abs(dot(s.basis[0], q.X[2])) * s.h[0] + Math.abs(dot(s.basis[1], q.X[2])) * s.h[1] + Math.abs(dot(s.basis[2], q.X[2])) * s.h[2] + g; P = P.flatMap(([l, e]): [number, number][] => o - h >= e || o + h <= l ? [[l, e]] : [[l, o - h], [o + h, e]]).filter(([l, e]) => e - l > 0.25); }
      for (const [l, e] of P) build(b, T[0], l, e); }
  }
  return `${put} stiffening angles on casings and ducts (${shifted} shifted, ${coped} coped, ${left} left off for want of room)`;
}
