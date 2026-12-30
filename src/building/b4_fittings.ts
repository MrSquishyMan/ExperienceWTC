// TOWER A, B4 (v2.20.5): the louver between the storage and the A.C. fan room, the mop receptor of the janitor's closet.
//   The louver: A-A-10 rev 14: 9'-0" long, N 194'-8" to 185'-8", in the 6" wall E 14'-1" / 13'-7"; "top of louver frame to underside of beam above".  ASSUMED: its foot 8" over the floor, its make (galvanized steel, a
//   channel frame round it and in its middle, fixed blades 4" deep at 45 degrees, 3 1/2" apart).
//   The receptor: A-A-11 draws "M.R." (A-A-5: mop receptor) in the closet's northwest corner, 3'-0" x 2'-0".  The user, 2026-12-28, with pictures of the usual ones: "that tub in the jan closet is the same white fiberglass
//   as normal ones": a molded basin, 36" x 24" x 10" high, a rolled rim, an apron on four short feet, its sides leaning in, its floor falling to a strainer.  Its faucet and drain pipe come with the plumbing.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { P2 } from '../gen/plate';
import { Kit } from '../gen/kit';
import type { World } from '../world/world';
import { mopBucket } from './mop_bucket';

const i = (v: number) => v / 12, C = 103.583, UP: V3 = [0, 1, 0];
export function buildB4Fittings(w: World): { notes: string[] } {
  // ---- the louver: z along the wall from its north end, d eastward from the wall's west face
  const L = 9, foot = 264 + 8 / 12, H = 272.4167 - foot, G = 'galv_sheet', K = new Kit(w, { o: [C - 14 - i(1), yOf(foot), C - 194 - i(8)], z: [0, 0, 1], y: UP, d: [1, 0, 0] }, 'A-A-10 rev 14: "louver", 9\'-0" long, "top of louver frame to underside of beam above"', 'arch:b4c'); K.collide = true;
  const t = i(0.125), leg = i(1.5), D0 = i(0.5), D1 = i(5.5), fr = 'its channel frame';
  K.box(0, 0, D0, L, t, D1, G, fr, 'louver'); K.box(0, H - t, D0, L, H, D1, G, fr, 'louver'); for (const z of [0, L - t]) K.box(z, t, D0, z + t, H - t, D1, G, fr, 'louver');
  for (const d of [D0, D1 - t]) { K.box(t, t, d, L - t, leg, d + t, G, fr, 'louver'); K.box(t, H - leg, d, L - t, H - t, d + t, G, fr, 'louver'); for (const [a, b] of [[t, leg], [L - leg, L - t], [L / 2 - i(1), L / 2 + i(1)]]) K.box(a, leg, d, b, H - leg, d + t, G, fr, 'louver'); }
  K.box(L / 2 - t / 2, leg, D0 + t, L / 2 + t / 2, H - leg, D1 - t, G, 'its middle bar', 'louver');
  const n = Math.floor((H - 2 * leg - i(4)) / i(3.5)), p = (H - 2 * leg - i(4.2)) / n, b: P2[] = [[i(1), i(4.1)], [i(1), i(4)], [i(5), 0], [i(5), i(0.1)]];
  for (let k = 0; k <= n; k++) for (const [a, e] of [[t, L / 2 - t / 2], [L / 2 + t / 2, L - t]]) K.prism([0, leg + k * p, 0], [0, 0, 1], UP, [-1, 0, 0], b, -e, -a, G, 'a fixed blade, 4" deep', 'louver');
  // ---- the receptor: z eastward from the closet's west wall, d southward from its north wall; each side a molding along its edge (a: inward, in inches; b: up), mitred with its neighbours
  const M = new Kit(w, { o: [C - 128 - i(8), yOf(264), C - 85 - i(6.5)], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, 'A-A-11: "M.R.", 3\'-0" x 2\'-0"; the user: "the same white fiberglass as normal ones"', 'arch:b4c'), T = 'mop basin, white fiberglass', F = 'enamel', q = Math.SQRT1_2; M.collide = true;
  const inch = (P: P2[]): P2[] => P.map(([a, h]) => [i(a), i(h)]);
  for (const [O, A, Lx, len] of [[[0, 0, 0], [1, 0, 0], [0, 0, 1], 36], [[2, 0, 0], [-1, 0, 0], [0, 0, 1], 36], [[0, 0, 0], [0, 0, 1], [1, 0, 0], 24], [[0, 0, 3], [0, 0, -1], [1, 0, 0], 24]] as [V3, V3, V3, number][]) {
    const side = (P: P2[], what: string) => M.prism(O, A, UP, Lx, inch(P), 0, i(len), F, `${T}: ${what}`, 'receptor', [[q, 0, -q, 0], [q, 0, q, i(len) * q]]);
    side([[0, 9], [0, 9.65], [0.3, 10], [1.1, 10], [1.35, 9.7], [1.4, 9]], 'its rim'); side([[0.25, 1.2], [0.25, 9], [1.4, 9], [2.4, 3.2], [2.4, 1.2]], 'its side'); side([[2.4, 1.2], [2.4, 3.2], [12, 2.7], [12, 1.2]], 'its floor, falling to the drain');
    for (const e of [0, 1]) M.prism(O, Lx, UP, A, inch([[0.5, 1.2], [4, 1.2], [1.5, 0], [0.5, 0]].map(([l, h]) => [e ? len - l : l, h] as P2)), i(0.25), i(0.5), F, `${T}: its foot`, 'receptor');
  }
  M.collide = false; M.turn([1, 0, 1.5], 'y', [[i(2.83), i(2.4)], [i(2.92), i(2.3)]], 'satin_chrome', `${T}: its strainer`, 'receptor');
  for (let k = 0; k < 12; k++) { const g = k * Math.PI / 6; M.turn([1 + i(1.5) * Math.cos(g), 0, 1.5 + i(1.5) * Math.sin(g)], 'y', [[i(2.92), i(0.2)], [i(2.975), i(0.2)]], 'black_paint', `${T}: a hole of its strainer`, 'receptor'); }
  return { notes: [`B4: the fan room's louver, ${2 * (n + 1)} blades; the janitor's mop basin; ${mopBucket(w, [-20.6, 264, 22.55])}`] };
}
