// TOWER A: the masonry of B4 (Sub-level 3, El 264'-0"), its openings and doors (v2.20.1).
//   data/tower_a/b4_walls.json (tools/plans/b4_walls.py; the sheets and what was read on them: docs/readings/b4_architecture.md): the corridor's walls of glazed face block, the pits, shafts and stairs of the core,
//   3" block round every column, the fresh air plenums' 1'-0" double walls, the A.C. shafts along the outer wall, the outer wall; the doors: src/building/door_set.ts (A-A-6 rev 33).  Built as B6's are (b6_walls.ts).
import data from '../../data/tower_a/b4_walls.json';
import type { World } from '../world/world';
import { buildWalls, type WallData } from './b6_walls';

export function buildB4Walls(w: World): { notes: string[] } { return buildWalls(w, data as unknown as WallData, 'arch:b4w', 'B4'); }
