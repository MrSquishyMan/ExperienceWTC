// TOWER A: B3's corridor, its lobby and the passage to Stair J-4: the suspended ceiling, its light fixtures, the vinyl asbestos floor (v2.21.1).
//   data/tower_a/b3_ceiling.json (tools/plans/b3_ceiling.py): heights and steps off A-A-13 rev 9 (core) and A-A-12 rev 17, fixtures A-A-12 and E-A-5 rev 1.  How it is made: corridor_ceiling.ts.
import type { World } from '../world/world';
import { buildCorridorCeiling, type CeilingData, type CeilingOf } from './corridor_ceiling';
import { PAINT } from './b3_walls';
import D from '../../data/tower_a/b3_ceiling.json';
import TOILETS from '../../data/tower_a/b3_toilets.json';

/** E-A-5 rev 1: four fixtures "FC1-E" on the emergency panel, by no switch: N 192', N 152', N 92' in the corridor, one in the passage at E 49' */
const EMERGENCY: [number, number][] = [[0, -88.25], [0, -48.25], [-1.5, 11.65] /* (v2.22.12: along the corridor, beside WTC-546's lines) */, [55, -97.9]];
const lamps = (x: number, z: number) => (EMERGENCY.some(q => Math.hypot(q[0] - x, q[1] - z) < 1) ? 'B3-corridor-e' : 'B3-corridor');
export const buildB3Ceiling = (w: World): { notes: string[] } => buildCorridorCeiling(w, D as unknown as CeilingData, { T: 'arch:b3c', name: 'B3', FL: 274, lamps, round: PAINT.round as CeilingOf['round'], step: 'A-A-13 rev 9 (A-A-12 rev 17 in the lobby and the passage): where the suspended ceiling steps', light: 'A-A-12 rev 17: light fixture, 1\'-0" x 4\'-0"; E-A-5 rev 1: FC1' });
/** v2.21.2: the toilets east of Stairway B and their vestibules (no construction sheet has them: tools/plans/b3_walls.py, 6b): all of it ASSUMED */
export const buildB3Toilets = (w: World): { notes: string[] } => buildCorridorCeiling(w, TOILETS as unknown as CeilingData, { T: 'arch:b3c', name: "B3's toilets", FL: 274, lamps: () => 'B3-toilets', step: '', light: 'the toilets\' lights: as the corridor\'s (ASSUMED)', floor: ['floor_tile', 'the toilets\' floor: unglazed 2" ceramic mosaic (ASSUMED)'] });
