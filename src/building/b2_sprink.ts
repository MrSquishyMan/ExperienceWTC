// TOWER A: B2's sprinklers (v2.22.4), as installed: Courter-Sand-Margolin's SP-5 rev 7 and SP-6 rev 8 (contract WTC-510.00, 2-12-75): every head, line, main and size, systems 57 and 58 with their risers' valves; the rings of sidewall heads in the pits of
//   elevators 2 - 5, 8 - 15 and 18 - 23.  Places: data/tower_a/b2_sprink.json (tools/plans/b2_sprink.ts); drawn as B4's (b4_sprink.ts).
import type { World } from '../world/world';
import B2 from '../../data/tower_a/b2_sprink.json';
import { yOf } from '../core/units';
import { openLater } from '../gen/openings';
import { buildSprink, SPRINKLERS, type SprinkLevel } from './b4_sprink';

export const buildB2Sprink = (w: World): string => { if (!SPRINKLERS.b2) return 'no sprinklers';
  { const p = B2.pipes.find(q => q.line === '19' && q.b[2] < -102.1); if (p) openLater(w, { k: 2, c: [p.b[0], yOf(p.b[1]), p.b[2]], from: p.b[2] - 0.06, to: p.b[2] + 0.3, rect: [0.12, 0.12], on: s => /^arch:b2w/.test(s.tag) }); }   // (its plugged end lies in the outer wall)
  return buildSprink(w, { lv: 'b2', D: B2 as unknown as SprinkLevel['D'], floor: 284, cased: 291.35, casing: /^arch:(b1:(casing|beam|band)|b5:edge)/, clip: /^pit/, goesOn: [285.2, 295.2], src: 'SP-5 rev 7, SP-6 rev 8 (WTC-510.00), as installed',
  before: [['riser A, feed', 1, ['B2-SP-A']], ['riser B, feed', 1, ['B2-SP-B']]] }); };
