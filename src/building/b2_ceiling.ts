// TOWER A: B2's corridors: the suspended ceiling, its light fixtures, the vinyl asbestos floor; the restrooms' ceramic floor (v2.22.1).
//   data/tower_a/b2_ceiling.json, b2_toilets.json (tools/plans/b2_ceiling.py): heights and steps off A-A-14 rev 18, A-A-15 rev 12 and T-A-A-284 rev 15, fixtures T-A-A-284 and E-A-6 rev 1.  How it is made: corridor_ceiling.ts.
//   v2.22.11 (the user): corridors #3 and #4, the wide part before Freight Elevator 50, the way to the south and the three restrooms on #4 have it too; corridor #5 and the two large toilets do not (tools/plans/b2_ceiling.py says why).
import type { World } from '../world/world';
import { buildCorridorCeiling, type CeilingData, type CeilingOf } from './corridor_ceiling';
import { PAINT } from './b2_walls';
import D from '../../data/tower_a/b2_ceiling.json';
import TOILETS from '../../data/tower_a/b2_toilets.json';

/** E-A-6 rev 1: the fixtures "FC1-E" on the emergency panel, by no switch: N 153', N 122' in the corridor, two in the passage, two in corridor #2 */
const EMERGENCY: [number, number][] = [[0, -50], [0, -18], [24, -98.96], [54, -98.96], [-90.17, -46.25], [-40.17, -46.25],
  // v2.22.11 (the user: "a couple of correctly spaced fixtures as emergency-circuit lights that stay on"): T-A-A-284 marks none in its corridors: every fourth or so of #3, #4 and the way to the south (ASSUMED)
  [-33.5, 10.125], [-4.5, 10.125], [25.5, 10.125], [55.5, 10.125], [1.5, 30.125]];
const lamps = (x: number, z: number) => (EMERGENCY.some(q => Math.hypot(q[0] - x, q[1] - z) < 1) ? 'B2-corridor-e' : z > 13 && z < 23 && x > 15 && x < 48 ? 'B2-toilets' : 'B2-corridor');
const FLOOR = { FL: 284, T: 'arch:b2c', light: 'T-A-A-284 rev 15: light fixture, 1\'-0" x 4\'-0"; E-A-6 rev 1: FC1', step: 'A-A-14 rev 18, T-A-A-284 rev 15: where the suspended ceiling steps' };
export const buildB2Ceiling = (w: World): { notes: string[] } => { const a = buildCorridorCeiling(w, D as unknown as CeilingData, { ...FLOOR, name: 'B2', lamps, round: PAINT.round as CeilingOf['round'] }); buildCorridorCeiling(w, TOILETS as unknown as CeilingData, { ...FLOOR, name: "B2's restrooms", lamps, floor: ['floor_tile', 'the restrooms\' floor: unglazed 2" ceramic mosaic (T-A-A-284A is not in the archive: as B3\'s, ASSUMED)'] }); return a; };
