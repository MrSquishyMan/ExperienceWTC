// TOWER A: the masonry of B4 (Sub-level 3, El 264'-0"), its openings and doors (v2.20.1), its paint (v2.20.2).
//   data/tower_a/b4_walls.json (tools/plans/b4_walls.py; the sheets and what was read on them: docs/readings/b4_architecture.md): the corridor's walls of glazed face block, the pits, shafts and stairs of the core,
//   3" block round every column, the fresh air plenums' 1'-0" double walls, the A.C. shafts along the outer wall, the outer wall; the doors: src/building/door_set.ts (A-A-6 rev 33).  Built as B6's are (b6_walls.ts).
//   data/tower_a/b4_paint.json (tools/plans/b4_paint.py): each face's finish by the room before it (A-A-4 rev 19).  The corridor's glazed block is blue over a band as the orange elevator lobby has it (the user,
//   2026-12-28; the photograph: 8" x 16" units in stack bond, the band four courses ("bring the gray tile up one more row too"), a gray slate with a little blue: the flash made it bluer), up to +8'-0" (A-A-10, section C), plain block over the ceiling.
import data from '../../data/tower_a/b4_walls.json';
import paint from '../../data/tower_a/b4_paint.json';
import type { World } from '../world/world';
import { buildWalls, type Paint, type WallData } from './b6_walls';

export const PAINT: Paint = { ...paint, mats: ['glazed_blue', 'cmu_cream', 'concrete'], band: { el: 264 + 4 * 8 / 12, mat: 'glazed_slate' }, top: 272, rooms: [{ at: [103.583 - 128 - 8 / 12, 103.583 - 85 - 6.5 / 12, 103.583 - 118 - 5.5 / 12, 103.583 - 80 - 0.5 / 12], mat: 'spray_glaze' }],
  round: { r: 1 / 12, at: [[100.58333, 197.58333, -1, -1], [106.58333, 14.25, 1, 1], [106.58333, 80.20833, 1, -1], [106.58333, 96.08333, 1, 1]].map(([e, n, sx, sz]): [number, number, number, number] => [103.58333 - e, 103.58333 - n, sx, sz]) } };   // (the photograph, 1 WTC no. 20: "rounded at outside corners"; 1" ASSUMED)
  // (A-A-4: the janitor's closet: "spray glazed coating")
export function buildB4Walls(w: World): { notes: string[] } { return buildWalls(w, data as unknown as WallData, 'arch:b4w', 'B4', PAINT); }
