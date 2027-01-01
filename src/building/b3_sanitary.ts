// TOWER A, B3 (v2.21.4): the fixtures of the toilets east of Stairway B.  How many and where: the REOA plan of 2002 (docs/readings/b3_architecture.md: read off it, on no construction sheet: ASSUMED); tools/plans/b3_plumb.py has the places and
//   the pipes to them.  v2.21.10 (the user's list, 43): their shapes and all that hangs on the walls are in sanitary.ts, after A-AB-214; where the cabinets and mirrors hang is ASSUMED: over the basins, and where a chase behind the wall has room.
// v2.21.7: they work: a basin's two taps turn, a flush valve's handle goes down and comes up again by itself after three seconds (`closer`), the water behind the branch valves CW-B3-WC and HW-B3-WC
//   (tools/plans/b6_net.py; `tap` in src/world/plant.ts): ids CW-B3-C1-FLUSH (closets, the women's first), CW-B3-U1-FLUSH, CW- and HW-B3-W1-TAP (the women's basins), -M1-TAP (the men's).
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import { World } from '../world/world';
import { access, basin, closet, handRail, mirror, soap, stalls, towels, urinal, vendor, type Ctx } from './sanitary';
import P from '../../data/tower_a/b3_plumb.json';

const C = 103.583, FL = 274 + 0.125 / 12;
export function buildB3Sanitary(w: World): { notes: string[] } {
  const K: Ctx = { w, src: "the toilets of B3 (REOA plan of 2002: ASSUMED; the fixtures' make ASSUMED)", lv: 'b3', up: 'B3' };
  const y = yOf(FL), at = (e: number, n: number): V3 => [C - e, y, C - n], S: V3 = [0, 0, 1], E: V3 = [1, 0, 0], W: V3 = [-1, 0, 0], N: V3 = [0, 0, -1], T = P.toilets, inch2 = (el: number) => (el - FL) * 12;
  // (walls: the women's north wall N 127'-1 1/2", the men's west wall E 50'-8" by the stalls and 49'-4" by the basins, the women's east wall E 51'-0", the men's east wall E 38'-5")
  T.women.forEach((e, k) => closet(K, at(e, 127.125), W, S, `the women's, closet ${k + 1}`, `CW-B3-C${k + 1}-FLUSH`)); T.men.forEach((n, k) => closet(K, at(50.6667, n), S, E, `the men's, closet ${k + 1}`, `CW-B3-C${T.women.length + k + 1}-FLUSH`));
  T.basins_w.forEach((n, k) => { basin(K, at(51, n), N, W, `the women's, basin ${k + 1}`, `W${k + 1}`); soap(K, at(51, n), N, W); }); T.basins_m.forEach((n, k) => { basin(K, at(49.3333, n), S, E, `the men's, basin ${k + 1}`, `M${k + 1}`); soap(K, at(49.3333, n), S, E); });
  (T.urinals as [number, number][]).forEach(([n, el], k) => urinal(K, at(38.4167, n), N, W, `the men's, urinal ${k + 1}`, inch2(el), `CW-B3-U${k + 1}-FLUSH`));
  stalls(K, at(59.4167, 121.75), E, S, [0, 59.4167 - 56.25, 59.4167 - 53.0833], 127.125 - 121.75, "the women's stalls", 0, [0, 0], true); stalls(K, at(44.8333, 127.125), S, E, [0, 127.125 - 123.9167, 127.125 - 121.1667, 127.125 - 118.6667], 50.6667 - 44.8333, "the men's stalls", 1.3334, [1, 1, 0]);
  // the women's: the mirror over the two basins, the tall one on the west wall, the towels in the end of the pipe chase, the way to its pipes, the napkin vendor by the door, the rail in the first stall
  const mid = (a: number[]) => (Math.min(...a) + Math.max(...a)) / 2; mirror(K, at(51, mid(T.basins_w)), N, W, 4, 6, 4); mirror(K, at(59.4167, 118.4), S, E, 1, 6, 2);
  // v2.22.11 (the user: "in restrooms, make sure the towel dispenser is always in an accessible location near the sinks"): both cabinets beside the basins, in the south walls' 6" block: 3 1/2" in it, 2 1/2" before it in a collar (till then in the ends of the pipe chases, the men's beside the urinals)
  towels(K, at(53.45, 115.1667), E, N, 3.5, -1, 2.5); vendor(K, at(55.2, 115.1667), W, N);
  access(K, at(53.0833, 120.95), N, W, { kind: 'drain', r: 0.44, of: "the drain valve of B3's toilets' cold water", from: [[51.683, 276.0845, -18.017], [51.683, 275.94, -18.017], [51.683, 275.94, -17.367], [51.25, 275.94, -17.367]].map(([a, b, c]): V3 => [a, yOf(b), c]) }); handRail(K, at(59.4167, 124.35), S, E);
  // the men's: over their three basins, the tall one on the chase by the stalls; the way to the urinals' waste
  mirror(K, at(49.3333, mid(T.basins_m)), S, E, 4, 6, 6); mirror(K, at(40.3333, 124.2), N, W, 1, 6, 2); towels(K, at(46.3, 111.1667), E, N, 3.5, 1, 2.5);
  access(K, at(40.3333, 121), N, W, { kind: 'clean', r: 1.19, of: "the cleanout of B3's urinals' waste", from: [[64.85, 275.168, -17.417], [64.85, 275.94, -17.417], [63.85, 275.94, -17.417]].map(([a, b, c]): V3 => [a, yOf(b), c]) });
  handRail(K, at(47.75, 127.125), E, S);
  return { notes: [`B3's toilets: ${T.women.length + T.men.length} closets, ${T.basins_w.length + T.basins_m.length} basins, ${T.urinals.length} urinals, five stalls; mirrors, soap, towel cabinets, a napkin vendor`] };
}
