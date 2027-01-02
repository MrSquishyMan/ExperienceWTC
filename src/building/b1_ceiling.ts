// TOWER A: B1's suspended ceilings and their light fixtures; the toilets' metal pans; the smooth white ceiling before Freight Elevator 5 (v2.23.1).
//   data/tower_a/b1_ceiling.json, b1_pan.json (tools/plans/b1_ceiling.py): heights A-A-16 rev 24, A-A-17 rev 20, A-AB-238 rev 9, SP-7, SP-8; fixtures E-A-7 rev 1.  How it is made: corridor_ceiling.ts.  No tile on the floors: dustproof concrete.
import type { World } from '../world/world';
import { buildCorridorCeiling, type CeilingData } from './corridor_ceiling';
import D from '../../data/tower_a/b1_ceiling.json';
import PANS from '../../data/tower_a/b1_pan.json';

/** E-A-7 rev 1: the fixtures "FC1-E" on the emergency panel ERPC1A, by no switch (a pair in line counts as one; those in the two air locks: by their own switches, below) */
const EMERGENCY: [number, number][] = [[15, -79.83], [45, -99.83], [8, -52.88], [59.5, -48.33], [0, -18.88], [0, 36.42], [84.5, -36.33], [81.33, -6.5], [84.8, 0.1], [-59, 15.5], [-20, 15.5], [20, 15.5], [59, 15.5], [-79.75, 13.35], [-99.88, 35.08], [75.08, 48.87], [11.37, 53.25], [51.37, 61.25]];
/** the circuits of its panel LPCSLA: a = 1, b = 3, c = 5 (corridors and lobbies), 2, 4 and 6 the mail room (three switches by its west door; which rows each has: ASSUMED), 8 the janitorial office (ASSUMED), c with the toilets (E-A-7: "5"); the loading dock vestibule a (no letter read: ASSUMED) */
export const lampsB1 = (x: number, z: number): string => {
  if (z > 32 && z < 43 && x > 79.5) return x < 90 ? 'B1-LOCK-W' : 'B1-LOCK-E';      // (E-A-7: each air lock's two by its own switch with a pilot light)
  if (z > -25 && z < -6 && x > 21 && x < 34) return 'B1-MEN'; if (z > -25 && z < -6 && x > 47 && x < 60) return 'B1-WOMEN';
  if (EMERGENCY.some(q => Math.abs(q[0] - x) < 2.3 && Math.abs(q[1] - z) < 2.3)) return 'B1-E';
  if (x > 18.5 && x < 59.5 && z < -52) return z < -98 ? 'B1-b' : 'B1-JANITORIAL';
  if (x > 3.5 && x < 71.2 && z > 38 && z < 73.5) return z < 49 ? 'B1-MAIL-1' : z < 57 ? 'B1-MAIL-2' : 'B1-MAIL-3';
  if (z > 48 && x > 79.5) return 'B1-LOADING';
  if (x < -64 || (Math.abs(x) < 3 && z > 20) || (z > 20 && x > 50)) return 'B1-a';
  if (z > 8 && x < 62 && x > 0) return 'B1-a';
  return x > 23 && z > -56 && !(z < -40 && x < 50) ? 'B1-c' : 'B1-b';
};
const FLOOR = { FL: 294, T: 'arch:b1c', light: 'E-A-7 rev 1: FC1, 1\'-0" x 4\'-0"', step: 'A-A-17 rev 20, A-A-16 rev 24; A-AB-238 rev 9, detail P: where the suspended ceiling steps', face: 'as the user\'s picture of the hall before Freight Elevator 5 shows one', lamps: lampsB1 };
export const buildB1Ceiling = (w: World): { notes: string[] } => { const a = buildCorridorCeiling(w, D as unknown as CeilingData, { ...FLOOR, name: 'B1' }); buildCorridorCeiling(w, PANS as unknown as CeilingData, { ...FLOOR, name: "B1's toilets", floor: ['floor_tile', 'the toilets\' floor (A-A-4 rev 19: ceramic tile; A-A-17 rev 20: on 2" of cement and a membrane): unglazed 2" ceramic mosaic, as B2\'s and B3\'s (ASSUMED)'] }); return a; };
