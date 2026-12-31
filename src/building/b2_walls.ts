// TOWER A: the masonry of B2 (Sub-level 1, El 284'-0"), its openings, its doors and its paint (v2.22.1).
//   data/tower_a/b2_walls.json (tools/plans/b2_walls.py; the sheets and what was read on them: docs/readings/b2_architecture.md): A-A-14 rev 18, A-A-15 rev 12 (core), A-A-18 (Stair J-4), T-A-A-284 rev 15 (the corridors); doors A-A-6 rev 33.  Built as B3's are.
//   data/tower_a/b2_paint.json (tools/plans/b2_paint.py): each face's finish by the room before it (A-A-4 rev 19).  The corridors' glazed block is yellow (the user, 2026-12-31: "a little less vibrant" than their picture of the garage; the photograph of the
//   Merritt & Harris inspection), over the same gray slate band as B4's and B3's, up to +8'-0"; plain block over the ceiling.
import data from '../../data/tower_a/b2_walls.json';
import paint from '../../data/tower_a/b2_paint.json';
import type { World } from '../world/world';
import { buildWalls, type Paint, type WallData } from './b6_walls';

const C = 103.583, at = (e0: number, n0: number, e1: number, n1: number): [number, number, number, number] => [C - e0, C - n0, C - e1, C - n1];
/** the restrooms' walls are glazed ceramic tile (T-A-A-284A, which had their finishes, is not in the archive: as B3's, ASSUMED); the janitor's closet has the spray glazed coating (A-A-4) */
const TILED = [at(45.2, 127.2, 34.5, 110.5), at(87.95, 90, 55.9, 81.4), at(170.1, 54, 139.9, 29.8)];
export const PAINT: Paint = { ...paint, mats: ['glazed_yellow', 'cmu_cream', 'concrete'], band: { el: 284 + 4 * 8 / 12, mat: 'glazed_slate' }, top: 292, over: [at(118.5, 98.5, 99.8, 79.4)], rooms: [{ at: at(128 + 8 / 12, 85 + 10.5 / 12, 118 + 3 / 12, 80 + 0.5 / 12), mat: 'spray_glaze' }, ...TILED.map(q => ({ at: q, parge: 'wall_tile' }))],
  round: { r: 1 / 12, at: ([[100, 7, 199, 6, -1, -1], [106, 7, 152, 10, 1, 1], [106, 7, 146, 10, 1, -1], [100, 7, 175, 2, -1, 1], [100, 7, 169, 2, -1, -1], [43, 9, 197, 10, -1, -1], [47, 11, 199, 6, 1, -1], [106, 7, 86, 6.5, 1, -1], [106, 7, 95, 11.5, 1, 1]] as const).map(([e, ei, n, ni, sx, sz]): [number, number, number, number] => [C - e - ei / 12, C - n - ni / 12, sx, sz]) } };   // (the photograph of 1 WTC's orange lobby: "rounded at outside corners")
/** v2.22.5: two beam seats' stiffeners end a little behind a finished wall's face: grout before them, 1/8" behind the face as the joints beside them, with the wall's finish: x, El, z from .. to, the finish, the side it is seen from */
const BEFORE: [number, number, number, number, number, number, string, -1 | 1][] = [[4.387, 291.335, 7.0315, 4.446, 292.319, 7.113, 'cmu_cream', 1], [-50.022, 291.919, 71.759, -49.978, 292.402, 71.7995, 'wall_tile', -1]];
export const buildB2Walls = (w: World): { notes: string[] } => {
  const r = buildWalls(w, data as unknown as WallData, 'arch:b2w', 'B2', PAINT);
  for (const [x0, e0, z0, x1, e1, z1, mat, s] of BEFORE) w.solid({ c: [(x0 + x1) / 2, (e0 + e1) / 2 - 302, (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat: 'concrete', paint: [{ mat, dirs: [[0, 0, s]] }], seams: 63, src: 'the joint before the beam seat\'s stiffener, filled with grout, 1/8" behind the face (the user, v2.15.5); no sheet: ASSUMED', tag: 'arch:b2w:grout' });
  return r;
};
