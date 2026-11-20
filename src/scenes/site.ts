// THE SITE: the ground the tower stands in, under the sun and sky of 8:00 AM, September 11, 2001, and what is built of Tower A.
//   grade: the user (v2.0.2): ground level of the site is El 310'-0" (concourse); the west side's grade about El 304-310, rising to
//          about El 320-326 on the east; the fore-plaza steps up to the plaza at El 332.  Here a plane sloping west -> east.
//   the bathtub (the excavation inside the slurry wall): general excavation grades, R-60..R-71 (El 239 under Tower A, ~241 around).
//          Its outline is APPROXIMATE (Vesey / West / Church / Liberty Streets, from SKA-54); the slurry wall is not built yet.
//   rock:  ASSUMED top El 252 (no rock profile on the sheets: R-72 note 1c, sound rock set in the field).
import { World } from '../world/world';
import { Terrain } from '../world/terrain';
import { makeSky } from '../world/sky';
import { yOf } from '../core/units';
import { buildTowerA_B6B5, type BuildReport } from '../building/tower_a_b6b5';
import { buildTowerA_B4B3 } from '../building/tower_a_b4b3';
import { buildTowerA_B2B1F1 } from '../building/tower_a_b2b1f1';
import { buildTowerA_B6B5_arch } from '../building/tower_a_b6b5_arch';
import { buildTowerA_arch } from '../building/tower_a_arch';

export const ROCK_TOP_EL = 252;     // ASSUMED
export const MODEL_BOTTOM_EL = 200; // nothing is seen below this
export const BATHTUB = { x0: -165, z0: -180, x1: 665, z1: 620, floorEl: 241 };   // APPROXIMATE outline; floor = general excavation grade

export function gradeEl(x: number): number { return 307 + Math.max(0, Math.min(1, (x + 300) / 1100)) * 16; }

export function buildSite(): { world: World; report: BuildReport } {
  const w = new World('Site');
  const ter = new Terrain({
    min: [-700, -700], max: [1100, 1100], cell: 10, bottom: yOf(MODEL_BOTTOM_EL), texel: 2,
    grade: (x) => yOf(gradeEl(x)), rockTop: () => yOf(ROCK_TOP_EL),
    src: 'the user v2.0.2: grade El ~304-310 west to ~320-326 east (approximate plane); rock top ASSUMED El ' + ROCK_TOP_EL,
  });
  ter.excavate(BATHTUB.x0, BATHTUB.z0, BATHTUB.x1, BATHTUB.z1, yOf(BATHTUB.floorEl), 'R-60..R-71 general excavation grade ~El 241 (outline approximate)');
  ter.excavate(-104.9, -104.9, 104.9, 104.9, yOf(241.5), 'R-72: general excavation El 239 inside Tower A, filter stone up to the slab (shown as the ground)');
  const COL_TOP = 310;   // the columns run up to Floor 1 (the ceiling of the service level)
  const up = buildTowerA_B4B3(w, COL_TOP);
  const up2 = buildTowerA_B2B1F1(w, COL_TOP);
  const report = buildTowerA_B6B5(w, ter, { slabs: [...up.slabs, ...up2.slabs], top: COL_TOP });
  report.notes.push(...up.notes, ...up2.notes);
  report.notes.push(...buildTowerA_B6B5_arch(w).notes);   // after the structure: walls rise to it
  report.notes.push(...buildTowerA_arch(w).notes);        // B5 .. B1 walls (after B6's: those standing through B5 are cut out)
  ter.build(w, { fill: 'fill', rock: 'rock' });
  w.sky = makeSky();
  w.exposure = 0.002;
  w.spawn = { p: [-85, yOf(242) + 5.4, 88], yaw: -0.76, pitch: 0.1 };
  return { world: w, report };
}
