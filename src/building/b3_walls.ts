// TOWER A: the masonry of B3 (Sub-level 2, El 274'-0"), its openings, its doors and its paint (v2.21.1).
//   data/tower_a/b3_walls.json (tools/plans/b3_walls.py; the sheets and what was read on them: docs/readings/b3_architecture.md): A-A-12 rev 17, A-A-13 rev 9 (core), A-A-18 (Stair J-4); doors A-A-6 rev 33.  Built as B4's are.
//   data/tower_a/b3_paint.json (tools/plans/b3_paint.py): each face's finish by the room before it (A-A-4 rev 19).  The corridor's glazed block is red-orange (the user, 2026-12-30: "Facing tiles orange on B3 (really looks more
//   like a red-orange to me)"; the photograph of 1 WTC's orange lobby, no. 20, whose red is burnt out by the flash), over the same gray slate band as B4's, up to +8'-0"; plain block over the ceiling.
import data from '../../data/tower_a/b3_walls.json';
import paint from '../../data/tower_a/b3_paint.json';
import type { World } from '../world/world';
import { buildWalls, type Paint, type WallData } from './b6_walls';

const C = 103.583; export const PAINT: Paint = { ...paint, mats: ['glazed_orange', 'cmu_cream', 'concrete'], band: { el: 274 + 4 * 8 / 12, mat: 'glazed_slate' }, top: 282, rooms: [{ at: [C - 128 - 8 / 12, C - 85 - 10.5 / 12, C - 118 - 3 / 12, C - 80 - 0.5 / 12], mat: 'spray_glaze' }, { at: [C - 60, C - 127.2, C - 37.9, C - 110.5], parge: 'wall_tile' }] /* (v2.21.2: in the toilets glazed ceramic tile, ASSUMED; A-A-4: the janitor's closet: "spray glazed coating") */,
  round: { r: 1 / 12, at: ([[100, 7, 193, 5, -1, -1], [95, 4, 197, 7, -1, 1], [73, 7, 197, 7, 1, 1], [69, 1, 197, 4, -1, -1], [53, 7, 201, 7, 1, 1], [106, 7, 95, 11.5, 1, 1]] as const).map(([e, ei, n, ni, sx, sz]): [number, number, number, number] => [C - e - ei / 12, C - n - ni / 12, sx, sz]) } };   // (the photograph: "rounded at outside corners")
/** (v2.21.7) B2's pits hang into the corridor's east wall: their 8" concrete (8-AB4-12.3 G-G) stands in the glazed block's own plane from El 280'-7 1/2" up; the corridor's facing tile runs over it to the ceiling (A-A-4: glazed block; how
 *  it is held there: ASSUMED, on no sheet): the concrete's face there has the tile's finish */
function tileOverPits(w: World) {
  const X = C - 100 - 7 / 12;
  for (const s of w.solids) if (s.tag === 'arch:b2:pit:wall' && Math.abs(s.c[0] - s.h[0] - X) < 0.02) s.paint = [...(s.paint ?? []), { mat: 'glazed_orange', dirs: [[-1, 0, 0]] }];
}
export const buildB3Walls = (w: World): { notes: string[] } => { tileOverPits(w); return buildWalls(w, data as unknown as WallData, 'arch:b3w', 'B3', PAINT); };
