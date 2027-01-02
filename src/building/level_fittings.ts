// What a sub-grade level's rooms are fitted with, one maker for every level (v2.21.2; from b4_fittings.ts, v2.20.5): the louver of an A.C. room's wall, the mop receptor of a janitor's closet.
//   The louver, ASSUMED in its make: galvanized steel, a channel frame round it and in its middle, fixed blades 4" deep at 45 degrees, 3 1/2" apart.
//   The receptor (A-A-5: "M.R."; the user, 2026-12-28, with pictures of the usual ones: "the same white fiberglass as normal ones"): a molded basin 24" wide, 10" high, a rolled rim, an apron on four short feet, its sides
//   leaning in, its floor falling to a strainer.  Its faucet and drain pipe come with the plumbing.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { P2 } from '../gen/plate';
import { Kit } from '../gen/kit';
import type { World } from '../world/world';

const i = (v: number) => v / 12, UP: V3 = [0, 1, 0];
/** a louver in a 6" wall that runs north - south: x its west face, z0 its north end, `foot` and `head` elevations; the count of its blades */
export function louver(w: World, o: { x: number; z0: number; len: number; foot: number; head: number; src: string; tag: string }): number {
  const L = o.len, H = o.head - o.foot, G = 'galv_sheet', K = new Kit(w, { o: [o.x, yOf(o.foot), o.z0], z: [0, 0, 1], y: UP, d: [1, 0, 0] }, o.src, o.tag); K.collide = true;
  const t = i(0.125), leg = i(1.5), D0 = i(0.5), D1 = i(5.5), fr = 'its channel frame';
  K.box(0, 0, D0, L, t, D1, G, fr, 'louver'); K.box(0, H - t, D0, L, H, D1, G, fr, 'louver'); for (const z of [0, L - t]) K.box(z, t, D0, z + t, H - t, D1, G, fr, 'louver');
  for (const d of [D0, D1 - t]) { K.box(t, t, d, L - t, leg, d + t, G, fr, 'louver'); K.box(t, H - leg, d, L - t, H - t, d + t, G, fr, 'louver'); for (const [a, b] of [[t, leg], [L - leg, L - t], [L / 2 - i(1), L / 2 + i(1)]]) K.box(a, leg, d, b, H - leg, d + t, G, fr, 'louver'); }
  K.box(L / 2 - t / 2, leg, D0 + t, L / 2 + t / 2, H - leg, D1 - t, G, 'its middle bar', 'louver');
  const n = Math.floor((H - 2 * leg - i(4)) / i(3.5)), p = (H - 2 * leg - i(4.2)) / n, b: P2[] = [[i(1), i(4.1)], [i(1), i(4)], [i(5), 0], [i(5), i(0.1)]];
  for (let k = 0; k <= n; k++) for (const [a, e] of [[t, L / 2 - t / 2], [L / 2 + t / 2, L - t]]) K.prism([0, leg + k * p, 0], [0, 0, 1], UP, [-1, 0, 0], b, -e, -a, G, 'a fixed blade, 4" deep', 'louver');
  return 2 * (n + 1);
}
/** a mop receptor, 24" east - west by 36", in the northwest corner of its closet: x the west wall's face, z the north wall's, el the floor */
export function mopBasin(w: World, o: { x: number; z: number; el: number; src: string; tag: string; /** v2.23.1: 36" east - west, 24" north - south */ turned?: boolean }): void {
  const M = new Kit(w, { o: [o.x, yOf(o.el), o.z], z: o.turned ? [0, 0, 1] : [1, 0, 0], y: UP, d: o.turned ? [1, 0, 0] : [0, 0, 1] }, o.src, o.tag), T = 'mop basin, white fiberglass', F = 'enamel', q = Math.SQRT1_2; M.collide = true;      // (each side a molding along its edge, a inward, b up, in inches, mitred with its neighbours)
  const inch = (P: P2[]): P2[] => P.map(([a, h]) => [i(a), i(h)]);
  for (const [O, A, Lx, len] of [[[0, 0, 0], [1, 0, 0], [0, 0, 1], 36], [[2, 0, 0], [-1, 0, 0], [0, 0, 1], 36], [[0, 0, 0], [0, 0, 1], [1, 0, 0], 24], [[0, 0, 3], [0, 0, -1], [1, 0, 0], 24]] as [V3, V3, V3, number][]) {
    const side = (P: P2[], what: string) => M.prism(O, A, UP, Lx, inch(P), 0, i(len), F, `${T}: ${what}`, 'receptor', [[q, 0, -q, 0], [q, 0, q, i(len) * q]]);
    side([[0, 9], [0, 9.65], [0.3, 10], [1.1, 10], [1.35, 9.7], [1.4, 9]], 'its rim'); side([[0.25, 1.2], [0.25, 9], [1.4, 9], [2.4, 3.2], [2.4, 1.2]], 'its side'); side([[2.4, 1.2], [2.4, 3.2], [12, 2.7], [12, 1.2]], 'its floor, falling to the drain');
    for (const e of [0, 1]) M.prism(O, Lx, UP, A, inch([[0.5, 1.2], [4, 1.2], [1.5, 0], [0.5, 0]].map(([l, h]) => [e ? len - l : l, h] as P2)), i(0.25), i(0.5), F, `${T}: its foot`, 'receptor');
  }
  M.collide = false; M.turn([1, 0, 1.5], 'y', [[i(2.83), i(2.4)], [i(2.92), i(2.3)]], 'satin_chrome', `${T}: its strainer`, 'receptor');
  for (let k = 0; k < 12; k++) { const g = k * Math.PI / 6; M.turn([1 + i(1.5) * Math.cos(g), 0, 1.5 + i(1.5) * Math.sin(g)], 'y', [[i(2.92), i(0.2)], [i(2.975), i(0.2)]], 'black_paint', `${T}: a hole of its strainer`, 'receptor'); }
}
