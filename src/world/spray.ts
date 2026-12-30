// v2.15.10: sprayed fireproofing: a coat of a real thickness round a piece of steel.  The steel itself does not change (its place, its faces, the checks): the coat is drawn
// from it, every face out by the coat's thickness, so the plates of one beam close into one coat and the bolts under it show as lumps.
import type { V3 } from '../core/math';
import type { Solid } from './world';
import type { Plane } from './cutgeom';
export interface Spray {
  /** thickness, ft */
  t: number;
  /** the faces that lie against a wall, a slab or a casing (bits as Solid.faces): the coat stops there */
  hold: number;
  /** the coat ends at this height (world y): the member runs on through a floor */
  top?: number;
  /** it begins at this height: under it the member is walled in */
  foot?: number }
/** the coat round a solid, as a solid of its own to draw */
export function coatOf(s: Solid): Solid {
  const { t, hold, top, foot } = s.spray!, h = [...s.h] as V3, o: V3 = [0, 0, 0], g = (k: number) => ((hold >> k) & 1 ? 0 : t);
  for (let a = 0; a < 3; a++) { const p = g(2 * a), m = g(2 * a + 1); h[a] += (p + m) / 2; o[a] = (p - m) / 2; }
  const c = s.c.map((v, i) => v + s.basis[0][i] * o[0] + s.basis[1][i] * o[1] + s.basis[2][i] * o[2]) as V3;
  const cuts = s.cuts.map((q, k): Plane => [q[0], q[1], q[2], q[3] + g(6 + k) - (q[0] * o[0] + q[1] * o[1] + q[2] * o[2])]);
  if (top !== undefined) cuts.push([s.basis[0][1], s.basis[1][1], s.basis[2][1], top - c[1]]);   // (its own face is not built: in the floor)
  if (foot !== undefined) cuts.push([-s.basis[0][1], -s.basis[1][1], -s.basis[2][1], c[1] - foot]);
  return { ...s, c, h, cuts, mat: 'sfrm', spray: undefined, paint: undefined, ...(s.round ? { round: { ...s.round, r: s.round.r + t } } : {}) };
}
