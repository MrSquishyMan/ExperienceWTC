// TOWER A, B6 to B2 (v2.20.3; B2: v2.22.1, tools/plans/b2_fill.py): the floors' concrete in the shafts and stairs out to the faces of the block over and under it (the user: "in shafts and stairs, make sure the encasements are flush with the walls ... they dont
// need to be inset at all": RULES 174).  data/tower_a/shaft_fill.json by tools/plans/shaft_fill.py; measured by tools/plans/shaft_flush.ts.
import { yOf } from '../core/units';
import type { World } from '../world/world';
import LOW from '../../data/tower_a/shaft_fill.json';
import B2 from '../../data/tower_a/b2_fill.json';

export function buildShaftFill(w: World): { notes: string[] } {
  for (const D of [LOW, B2]) for (const [x0, e0, z0, x1, e1, z1, mat, k] of D.boxes as [number, number, number, number, number, number, string, number][])
    w.solid({ c: [(x0 + x1) / 2, (yOf(e0) + yOf(e1)) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat, src: D.srcs[k], tag: 'arch:flush:edge', collide: true });
  return { notes: [`Shafts and stairs: ${LOW.boxes.length + B2.boxes.length} pieces of concrete out to the block's faces`] };
}
