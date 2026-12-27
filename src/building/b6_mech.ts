// TOWER A: the mechanical, plumbing and electrical work of B6 and B5 (v2.17.0): put together here; the parts: b6_units.ts (air handlers, fans) ...
import type { World } from '../world/world';
import { buildUnits } from './b6_units';
import { buildDucts } from './b6_ducts';
import { buildPipes } from './b6_pipes';
import { buildGear } from './b6_gear';
import { buildPlumb } from './b6_plumb';
import { buildElec } from './b6_elec';
import { buildFire } from './b6_fire';
import { hangAll } from '../gen/mep';
import { cutOpenings } from '../gen/openings';
import { placeRibs } from '../gen/ribs';

export function buildB6Mech(w: World): { notes: string[] } {
  const u = buildUnits(w), gear = buildGear(w), ducts = buildDucts(w), pipes = buildPipes(w), plumb = buildPlumb(w), elec = buildElec(w), fire = buildFire(w), open = cutOpenings(w), hung = hangAll(w), ribs = placeRibs(w);
  return { notes: [`B6's machines: ${Object.keys(u.fans).length} fans, ${Object.keys(u.coils).length} air handlers' casings, ${gear}, ${ducts} ducts, ${pipes.pipes} pipes with ${pipes.valves} valves; ${plumb}; ${elec}; ${fire}; ${open.openings} openings through ${open.solids} pieces of wall, slab and casing; ${hung}; ${ribs}`] };
}
