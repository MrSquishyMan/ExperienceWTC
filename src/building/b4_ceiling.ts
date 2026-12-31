// TOWER A: B4's corridor and its two lobbies: the suspended ceiling, its light fixtures, the vinyl asbestos floor (v2.20.2).
//   data/tower_a/b4_ceiling.json (tools/plans/b4_ceiling.py): heights, steps and fixtures off A-A-10 rev 14 (plan, sections A, C, D).  How it is made: corridor_ceiling.ts.
import type { World } from '../world/world';
import { buildCorridorCeiling, type CeilingData, type CeilingOf } from './corridor_ceiling';
import { PAINT } from './b4_walls';
import D from '../../data/tower_a/b4_ceiling.json';

/** v2.20.13 (the user: "does the main corridor not have any lights on the emergency circuit?"): E-A-4 rev 1: four fixtures "FC1-E" on the emergency panel, by no switch; the others by the two key switches: b north of the lobby of F.E. 50 and in it, a south of it */
const EMERGENCY: [number, number, string][] = [[0, -97.7, 'ERPCSL2A-9'], [0, -49.1, 'ERPCSL2A-9'], [0, 11.9, 'ERPCSL2A-7'], [0, 62.9, 'ERPCSL2A-7']];
const corridorLamps = (x: number, z: number) => EMERGENCY.find(q => Math.hypot(q[0] - x, q[1] - z) < 1)?.[2] ?? (z < 25 ? 'B4-corridor-b' : 'B4-corridor-a');
export const buildB4Ceiling = (w: World): { notes: string[] } => buildCorridorCeiling(w, D as unknown as CeilingData, { T: 'arch:b4c', name: 'B4', FL: 264, round: PAINT.round as CeilingOf['round'], lamps: corridorLamps, step: 'A-A-10 rev 14, section D: the ceiling steps from +8\'-0" to +7\'-6"', light: 'A-A-10 rev 14: "fire rated light fixture", 1\'-0" x 4\'-0"; E-A-4 rev 1: FC1' });
