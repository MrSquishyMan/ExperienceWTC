// TOWER A, B3 (v2.21.2): the two louvers of its A.C. rooms, the mop receptor of the janitor's closet, made as B4's (level_fittings.ts).
//   A-A-12 rev 17: "louver", 8'-6" long, N 194'-3" - 185'-9", in the northeast plenum's west wall; another, N 111'-7" - 104'-3", in the west wall of the fan room by 227 - 230: "top of louver hard to underside of slab above"
//   (their heads: tools/plans/b3_walls.py, which cuts the openings); their feet 8" over the floor (ASSUMED, as B4's).
//   A-A-13 rev 9: "M.R." in the closet's northwest corner, 2'-0" by 3'-0", between its north wall and the pipe space's.
import type { World } from '../world/world';
import WALLS from '../../data/tower_a/b3_walls.json';
import { yOf } from '../core/units';
import { Kit } from '../gen/kit';
import { louver, mopBasin } from './level_fittings';
import { broom, mopBucket } from './mop_bucket';

const C = 103.583, FL = 274;
export function buildB3Fittings(w: World): { notes: string[] } {
  const src = (what: string) => `A-A-12 rev 17: "louver", ${what}, "top of louver hard to underside of slab above"`, boxes = (WALLS as unknown as { boxes: [number, number, number, number, number, number, string][] }).boxes;
  /** the opening's head as the masonry has it: the lowest piece over the opening's middle (the slab over it, where the wall has none) */
  const head = (x: number, z: number, slab: number) => boxes.reduce((h, b) => (b[0] < x && b[3] > x && b[2] < z && b[5] > z && b[1] > FL + 5 ? Math.min(h, b[1]) : h), slab);
  const n = ([[18, 10.5, 194, 3, 185, 9, 283.4167, '8\'-6" long'], [8, 2, 111, 7, 104, 3, 282.4028, '7\'-4" long']] as const).map(([e, ei, a, ai, b, bi, h, what]) => {
    const x = C - e - ei / 12, z0 = C - a - ai / 12, z1 = C - b - bi / 12; return louver(w, { x, z0, len: z1 - z0, foot: FL + 8 / 12, head: head(x + 0.25, (z0 + z1) / 2, h), src: src(what), tag: 'arch:b3c' });
  });
  mopBasin(w, { x: C - 128 - 8 / 12, z: C - 85 - 10.5 / 12, el: FL, src: 'A-A-13 rev 9: "M.R.", 2\'-0" x 3\'-0"; the user: "the same white fiberglass as normal ones"', tag: 'arch:b3c' });
  // v2.21.3: under the toilets' ceiling the foot of B2's pit wall stood out bare, 2" before their north wall, 4 1/2" high: tiled as the walls (ASSUMED)
  const K = new Kit(w, { o: [0, 0, 0], z: [1, 0, 0], y: [0, 1, 0], d: [0, 0, 1] }, "the toilets' north wall: the foot of the elevator pits' wall over it, tiled", 'arch:b3c'), t = 0.02, zw = C - 127.125, zp = C - 126.958;
  for (const [e1, e0] of [[58 + 5.25 / 12 /* (beside the pit beam's cased end) */, 53 + 1 / 12], [50 + 8 / 12, 40 + 4 / 12]]) { const x0 = C - e1 + 0.002, x1 = C - e0 - 0.002; K.box(x0, yOf(280.625) - t, zp, x1, yOf(280.985), zp + t, 'wall_tile', 'its face', 'band'); K.box(x0, yOf(280.625) - t, zw + 0.002, x1, yOf(280.625) - 0.001, zp, 'wall_tile', 'its underside', 'band'); }
  return { notes: [`B3: its A.C. rooms' louvers, ${n.join(' and ')} blades; the janitor's mop basin; ${mopBucket(w, [-20.6, 274, 22.5], 'b3', [C - 128 - 8 / 12, C - 85 - 10.5 / 12])}, ${broom(w, [-18.3, 274, 22.93], [-18.3, 23.5417], 'b3')}`] };
}
