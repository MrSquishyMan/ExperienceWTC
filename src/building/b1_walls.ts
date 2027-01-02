// TOWER A: the masonry of B1 (Service Level, El 294'-0"), its openings, its doors and its paint (v2.23.1).
//   data/tower_a/b1_walls.json (tools/plans/b1_walls.py; the sheets and what was read on them: docs/readings/b1_architecture.md): A-A-16 rev 24, A-A-17 rev 20 (core), A-A-18 rev 11 (Stair J-4), A-AB-238 rev 9 (the openings to the loading platform); doors A-A-6 rev 33.  Built as B2's are.
//   data/tower_a/b1_paint.json (tools/plans/b1_paint.py): each face's finish by the room before it (A-A-4 rev 19).  The corridors' glazed block is white over a dark base (the user and their picture); the base is the lowest course, 8" (its height ASSUMED).
import data from '../../data/tower_a/b1_walls.json';
import paint from '../../data/tower_a/b1_paint.json';
import type { World } from '../world/world';
import { yOf } from '../core/units';
import { buildWalls, type Paint, type WallData } from './b6_walls';

const C = 103.583, FL = 294, at = (e0: number, n0: number, e1: number, n1: number): [number, number, number, number] => [C - e0, C - n0, C - e1, C - n1];
/** the two toilets' walls are ceramic tile (A-A-4); the janitorial office area and the janitor's closet have the spray glazed coating; the loading platform's side is face brick */
const TILED = [at(81.55, 127.2, 71.9, 111), at(54.75, 127.2, 49.4, 111), at(54.75, 127.2, 44.95, 115.9)], SPRAY = [at(84.72, 200.63, 44.6, 157.3), at(135.97, 127.2, 125.05, 110.95)];
export const BRICK = at(0.8, 205.95, -4, -5);
export const PAINT: Paint = { ...paint, mats: ['glazed_white', 'cmu_cream', 'concrete'], band: { el: FL + 8 / 12, mat: 'glazed_slate' }, top: FL + 10,
  rooms: [...SPRAY.map(q => ({ at: q, mat: 'spray_glaze' })), ...TILED.map(q => ({ at: q, parge: 'wall_tile' })), { at: BRICK, parge: 'face_brick' }], round: { r: 1 / 12, at: paint.round as [number, number, number, number][] } };
export const buildB1Walls = (w: World): { notes: string[] } => {
  const r = buildWalls(w, data as unknown as WallData, 'arch:b1w', 'B1', PAINT);
  // the lowered slabs' fill (A-A-16, A-A-17: "top of slab el. (-0'-2")", "membrane waterproofing at top of slab with 2" cem. finish over")
  for (const [x0, e0, z0, x1, e1, z1] of data.fill as number[][]) w.solid({ c: [(x0 + x1) / 2, (yOf(e0) + yOf(e1)) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat: 'slab_trowel', seams: 0, src: 'A-A-16 rev 24, A-A-17 rev 20: "membrane waterproofing at top of slab with 2" cem. finish over"', tag: 'arch:b1c:finish' });
  return r;
};
