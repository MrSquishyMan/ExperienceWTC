// THE SITE: the ground the tower stands in, under the sun and sky of 8:00 AM, September 11, 2001, and what is built of Tower A.
//   grade: the user (v2.0.2): ground level of the site is El 310'-0" (concourse); the west side's grade about El 304-310, rising to
//          about El 320-326 on the east; the fore-plaza steps up to the plaza at El 332.  Here a plane sloping west -> east.
//   the bathtub (the excavation inside the slurry wall): general excavation grades, R-60..R-71 (El 239 under Tower A, ~241 around);
//          its outline is the slurry wall's inside, from the user's site plan 242.dxf (src/building/slurry_wall.ts).
//   rock:  ASSUMED top El 252 (no rock profile on the sheets: R-72 note 1c, sound rock set in the field).
import { World } from '../world/world';
import { Terrain } from '../world/terrain';
import { makeSky } from '../world/sky';
import { yOf } from '../core/units';
import { buildSlurryWall, SLURRY } from '../building/slurry_wall';
import { buildTowerA_extWall, EXT } from '../building/tower_a_ext_wall';
import { buildColumn } from '../gen/column';
import cols0 from '../../data/tower_a/b6b5_rvt.json';

export interface BuildReport { notes: string[] }

export const ROCK_TOP_EL = 252;     // ASSUMED
export const MODEL_BOTTOM_EL = 200; // nothing is seen below this

export function gradeEl(x: number): number { return 307 + Math.max(0, Math.min(1, (x + 300) / 1100)) * 16; }

export function buildSite(): { world: World; report: BuildReport } {
  const w = new World('Site');
  const ter = new Terrain({
    min: [-700, -700], max: [1100, 1100], cell: 10, bottom: yOf(MODEL_BOTTOM_EL), texel: 2,
    grade: (x) => yOf(gradeEl(Math.floor(x / 10) * 10 + 5)), rockTop: () => yOf(ROCK_TOP_EL),
    // grade sampled every 10 ft so the bathtub's 2-ft grid still merges into few solids
    src: 'the user v2.0.2: grade El ~304-310 west to ~320-326 east (approximate plane); rock top ASSUMED El ' + ROCK_TOP_EL,
  });
  ter.excavatePoly([SLURRY.outer], yOf(SLURRY.bottomEl), 2, "R-60..R-71 general excavation grade ~El 241, inside the slurry wall (the user's 242.dxf)", true);
  const COL_TOP = 310;   // the columns run up to Floor 1 (the ceiling of the service level)
  // Tower A: the exterior wall below the trees (perimeter columns, struts, bracing, Floor 1 spandrel; v2.0.10) and the core columns
  // (the user's Revit TowerA_Structural, true size; revised next round).  The ground inside the tower is shown at the top of the
  // perimeter base plates, El 240'-8" (the foundations are not built).
  ter.excavate(-105, -105, 105, 105, yOf(EXT.baseEl), 'Tower A: shown at the top of the base plates, El 240\'-8" (SA-125); foundations not built');
  const report: BuildReport = { notes: [] };
  report.notes.push(...buildTowerA_extWall(w).notes);
  const src = "Tower A core column (the user's Revit TowerA_Structural, true size); El 240.67 (as the perimeter's base plates, ASSUMED) to El 310";
  for (const c of cols0.core_columns) buildColumn(w, { ...c, kind: 'core' }, EXT.baseEl, COL_TOP, src, `col:core:${c.id}`);
  report.notes.push(`Tower A: ${cols0.core_columns.length} core columns`);
  report.notes.push(...buildSlurryWall(w).notes);
  ter.build(w, { fill: 'fill', rock: 'rock' });
  w.sky = makeSky();
  w.exposure = 0.002;
  w.spawn = { p: [-85, yOf(SLURRY.bottomEl) + 5.4, 88], yaw: -0.76, pitch: 0.1 };
  return { world: w, report };
}
