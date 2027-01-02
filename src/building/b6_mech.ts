// TOWER A: the mechanical, plumbing and electrical work of B6 and B5 (v2.17.0): put together here; the parts: b6_units.ts (air handlers, fans) ...
import type { World } from '../world/world';
import { buildUnits } from './b6_units';
import { buildDucts } from './b6_ducts';
import { buildB4Ducts } from './b4_ducts';
import { buildPipes } from './b6_pipes';
import { buildGear } from './b6_gear';
import { buildB1Pumps } from './b1_pumps';
import { buildPlumb } from './b6_plumb';
import { buildElec } from './b6_elec';
import { buildB4Elec } from './b4_elec';
import { buildB3Elec } from './b3_elec';
import { buildB2Elec } from './b2_elec';
import { buildStairGear } from './stair_gear';
import { buildB4Fan } from './b4_fan';
import { buildB3Fans } from './b3_fans';
import { buildB2Fans } from './b2_fans';
import { buildB3Ducts } from './b3_ducts';
import { buildB2Ducts } from './b2_ducts';
import { buildB1Ducts } from './b1_ducts';
import { buildFaucets } from './b4_faucet';
import { buildFire } from './b6_fire';
import { buildB4Sprink } from './b4_sprink';
import { buildB3Sprink } from './b3_sprink';
import { buildB2Sprink } from './b2_sprink';
import { buildB1Sprink } from './b1_sprink';
import { buildB1Fans } from './b1_fans';
import { buildDeviceWays } from './device_ways';
import { hangAll } from '../gen/mep';
import { cutOpenings } from '../gen/openings';
import { openCovers } from './grating_cover';
import { placeRibs } from '../gen/ribs';

export function buildB6Mech(w: World): { notes: string[] } {
  const u = buildUnits(w); buildB4Fan(w); buildB3Fans(w); buildB2Fans(w); buildFaucets(w); buildB1Pumps(w); buildB1Fans(w); const gear = buildGear(w), ducts = buildDucts(w) + buildB4Ducts(w) + buildB3Ducts(w) + buildB2Ducts(w) + buildB1Ducts(w), pipes = buildPipes(w), plumb = buildPlumb(w), elec = `${buildElec(w)}; ${buildB4Elec(w)}; ${buildB3Elec(w)}; ${buildB2Elec(w)}`, fire = `${buildFire(w)}; ${buildB4Sprink(w)}; ${buildB3Sprink(w)}; ${buildB2Sprink(w) + '; ' + buildB1Sprink(w)}; ${buildStairGear(w)}; ${buildDeviceWays(w)}`, open = (openCovers(w), cutOpenings(w)), hung = hangAll(w), ribs = placeRibs(w);
  return { notes: [`B6's machines: ${Object.keys(u.fans).length} fans, ${Object.keys(u.coils).length} air handlers' casings, ${gear}, ${ducts} ducts, ${pipes.pipes} pipes with ${pipes.valves} valves; ${plumb}; ${elec}; ${fire}; ${open.openings} openings through ${open.solids} pieces of wall, slab and casing; ${hung}; ${ribs}`] };
}
