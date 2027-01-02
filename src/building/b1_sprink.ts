// TOWER A: B1's sprinklers (v2.23.4), as installed: Courter-Sand-Margolin's SP-7 and SP-8 (contract WTC-510.00): the 8" main from the sprinkler pump round the floor, the 6" north loop, both risers' valves, mains A to G with every head inside the tower, the sidewall heads
//   in the pits of elevators 25 to 46.  Places: data/tower_a/b1_sprink.json (tools/plans/b1_sprink.ts); drawn as B4's (b4_sprink.ts), the 6" and 8" with grooved couplings.
import { yOf } from '../core/units';
import { openLater } from '../gen/openings';
import type { World } from '../world/world';
import B1 from '../../data/tower_a/b1_sprink.json';
import { buildSprink, SPRINKLERS, type SprinkLevel } from './b4_sprink';

export function buildB1Sprink(w: World): string {
  if (!SPRINKLERS.b1) return 'no sprinklers';
  openLater(w, { k: 0, c: [103.583 - 96.75, yOf(303.3), 103.583 - 62], from: 103.583 - 97.35, to: 103.583 - 96.1, rect: [0.62, 0.62], on: s => /^arch:b1w:/.test(s.tag) });   // (riser B's elbow stands in its closet's wall)
  return buildSprink(w, { lv: 'b1', D: B1 as unknown as SprinkLevel['D'], floor: 294, cased: 306.9, casing: /^arch:(f1:(casing|beam|band)|b5:edge)/, clip: /^pit/, goesOn: [295.2], open: [[103.583 - 7.2, 306.625, 103.583 - 156.2]], src: 'SP-7 rev 7, SP-8 (WTC-510.00), as installed',
  before: [['main, from the pump', 1, ['SPR-B1-D']], ['B, feed', 1, ['SPR-B1-D', 'B1-SP-A']], ['D, feed', 1, ['SPR-B1-D', 'B1-SP-D']], ['F, feed', 1, ['SPR-B1-D', 'B1-SP-B']], ...(B1.runs as unknown as { name: string; valves: { id: string }[] }[]).filter(r => r.name.startsWith('pit ')).map((r): [string, number, string[]] => [r.name, 1, ['SPR-B1-D', 'B1-SP-B', r.valves[0].id]])] });
}
