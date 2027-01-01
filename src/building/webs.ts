// TOWER A (v2.22.11, RULES 225): no wall, grout or concrete in the web of a beam or a column that stands open.  The user, 2027-01-01: "It needs to be a rule that you do not allow the builders to put walls or anything
// else in the webbing of steel beams or columns.  If a wall exists above and below a beam then that means it runs up to the bottom of the flange plate and sits on the top of the flange plate: the beam is a gap in the
// verticality of that wall ... if a column happens to have a slab on both sides of the flanges but the web is open towards a shaft, there should not be concrete in the web unless the slab fully encloses the column."
//   data/tower_a/webs.json (tools/plans/webs.py): 'w': along a beam that stands in a wall: clear of the wall, from flange to flange; 'c': a web whose mouth stands open: clear of concrete too.
// World.solid() builds every straight piece round these places, whichever builder lays it.
import { yOf } from '../core/units';
import type { World } from '../world/world';
import data from '../../data/tower_a/webs.json';

const OF: Record<string, RegExp> = { w: /^arch:(b\dw:(cmu|grout|parge|insul)|b5:edge|flush:edge)$/, c: /^arch:(b\dw:(cmu|grout|parge|insul)|(b\d|f1i?|f\d)(:\w+)*:(casing|slab|edge|downstand|band|pit)|flush:edge)$/ };
export function keepWebsClear(w: World): string {
  for (const [x0, e0, z0, x1, e1, z1, k] of data.clear as [number, number, number, number, number, number, string, string][]) w.clear.push({ lo: [x0, yOf(e0), z0], hi: [x1, yOf(e1), z1], of: OF[k] });
  for (const [x0, e0, z0, x1, e1, z1, why] of data.cover as [number, number, number, number, number, number, string][]) w.solid({ c: [(x0 + x1) / 2, yOf((e0 + e1) / 2), (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat: 'slab', tag: 'arch:b3:casing', collide: true, src: why });
  return `Webs kept clear of walls and concrete: ${w.clear.length} places`;
}
