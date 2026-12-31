// TOWER A: B3's sprinklers (v2.21.4).  SP-J-10 rev 1 (the design plan of this floor: every head, size and string, the drops into the elevator pits) and SP-X-23 rev 1 (the two risers' valves); heights as the contractor hung Tower B's
//   B3 (SP-12): lines and mains between the ducts' tops and the encased steel.  The contractor's own SP-3 and SP-4 are not in the archive.  Places: data/tower_a/b3_sprink.json (tools/plans/b3_sprink.ts); drawn as B4's (b4_sprink.ts).
import type { World } from '../world/world';
import B3 from '../../data/tower_a/b3_sprink.json';
import { buildSprink, SPRINKLERS, type SprinkLevel } from './b4_sprink';

export const buildB3Sprink = (w: World): string => !SPRINKLERS.b3 ? 'no sprinklers' : buildSprink(w, { lv: 'b3', D: B3 as unknown as SprinkLevel['D'], floor: 274, cased: 282.05, casing: /^arch:(b2:(casing|pit:(casing|wall))|b5:edge)/, clip: /^pit/, goesOn: [275.2, 285.2], src: 'SP-J-10 rev 1 (its heights as SP-12\'s: ASSUMED)',
  before: [['riser A, on', 1, ['B3-SP-A']], ['riser B, on', 1, ['B3-SP-B']]] });
