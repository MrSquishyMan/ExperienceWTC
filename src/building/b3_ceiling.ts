// TOWER A: B3's corridor, its lobby and the passage to Stair J-4: the suspended ceiling, its light fixtures, the vinyl asbestos floor (v2.21.1).
//   data/tower_a/b3_ceiling.json (tools/plans/b3_ceiling.py): heights and steps off A-A-13 rev 9 (core) and A-A-12 rev 17, fixtures A-A-12 and E-A-5 rev 1.  How it is made: corridor_ceiling.ts.
import type { World } from '../world/world';
import { buildCorridorCeiling, type CeilingData } from './corridor_ceiling';
import D from '../../data/tower_a/b3_ceiling.json';

/** E-A-5 rev 1: four fixtures "FC1-E" on the emergency panel, by no switch: N 192', N 152', N 92' in the corridor, one in the passage at E 49' */
const EMERGENCY: [number, number][] = [[0, -88.25], [0, -48.25], [0, 11.75], [55, -97.9]];
const lamps = (x: number, z: number) => (EMERGENCY.some(q => Math.hypot(q[0] - x, q[1] - z) < 1) ? 'B3-corridor-e' : 'B3-corridor');
export const buildB3Ceiling = (w: World): { notes: string[] } => buildCorridorCeiling(w, D as unknown as CeilingData, { T: 'arch:b3c', name: 'B3', FL: 274, lamps, step: 'A-A-13 rev 9 (A-A-12 rev 17 in the lobby and the passage): where the suspended ceiling steps', light: 'A-A-12 rev 17: light fixture, 1\'-0" x 4\'-0"; E-A-5 rev 1: FC1' });
