// THE SITE: the ground the tower stands in, under the sun and sky of 8:00 AM, September 11, 2001, and what is built of Tower A.
//   grade: the user (v2.0.2): ground level of the site is El 310'-0" (concourse); the west side's grade about El 304-310, rising to
//          about El 320-326 on the east; the fore-plaza steps up to the plaza at El 332.  Here a plane sloping west -> east.
//   the bathtub (the excavation inside the slurry wall): general excavation grades, R-60..R-71 (El 239 under Tower A, ~241 around);
//          its outline is the slurry wall's inside, from the user's site plan 242.dxf (src/building/slurry_wall.ts).
//   rock:  the user (v2.1): the Manhattan schist begins at roughly El 241 - 245; top ASSUMED El 243 (no rock profile on the sheets:
//          R-72 note 1c, sound rock set in the field).  Tower A is cut to El 239 with its footings' pits (src/building/foundations.ts).
import { World } from '../world/world';
import { Terrain } from '../world/terrain';
import { makeSky } from '../world/sky';
import { yOf } from '../core/units';
import { buildSlurryWall, SLURRY } from '../building/slurry_wall';
import { buildTowerA_extWall, EXT } from '../building/tower_a_ext_wall';
import { buildPerimeterColumns, buildCoreColumns, buildInteriorColumns } from '../building/tower_a_columns';
import { cullHidden } from '../world/cull';
import { buildTowerBPerimeter } from '../building/tower_b_columns';
import { buildTowerBExtWall } from '../building/tower_b_ext_wall';
import { buildTowerBCore } from '../building/tower_b_core';
import { buildUpperWall } from '../building/upper_wall';
import { buildFoundations, buildFoundationsArch } from '../building/foundations';
import { layerOf, type Layer } from '../world/layers';
import tb from '../../data/tower_b/columns.json';

export interface BuildReport { notes: string[] }

export const ROCK_TOP_EL = 243;     // ASSUMED (the user: about El 241 - 245)
export const MODEL_BOTTOM_EL = 200; // nothing is seen below this

/** the modelled ground's extent (x, z ft); beyond it the far ground (render only, src/main.ts) carries the grade to the horizon */
export const SITE_EXTENT = { min: [-700, -700] as [number, number], max: [1100, 1100] as [number, number] };
export function gradeEl(x: number): number { return 307 + Math.max(0, Math.min(1, (x + 300) / 1100)) * 16; }

export function buildSite(opts: { hide?: Set<Layer> } = {}): { world: World; report: BuildReport; layers: Set<Layer> } {
  const w = new World('Site');
  // v2.1.2: a hidden layer is not built at all (not drawn, not traced, not walked on: the light and the body follow the menu's
  // layers); `layers` tells which layers the site has, built or not
  const layers = new Set<Layer>();
  w.skip = (tag: string) => { const l = layerOf(tag); layers.add(l); return !!opts.hide?.has(l); };
  const ter = new Terrain({
    min: SITE_EXTENT.min, max: SITE_EXTENT.max, cell: 10, bottom: yOf(MODEL_BOTTOM_EL), texel: 2,
    grade: (x) => yOf(gradeEl(Math.floor(x / 10) * 10 + 5)), rockTop: () => yOf(ROCK_TOP_EL),
    // grade sampled every 10 ft so the bathtub's 2-ft grid still merges into few solids
    src: 'the user v2.0.2: grade El ~304-310 west to ~320-326 east (approximate plane); rock top ASSUMED El ' + ROCK_TOP_EL,
  });
  ter.excavatePoly([SLURRY.outer], yOf(SLURRY.bottomEl), 2, "R-60..R-71 general excavation grade ~El 241, inside the slurry wall (the user's 242.dxf)", true);
  // Tower A: the foundations (v2.1.1): the rock cut to El 239'-0" with the footings' pits, the strip footing under the exterior
  // walls, the footings, grillages, base plates, anchor bolts and the filter stone (src/building/foundations.ts).
  const fdn = buildFoundations(w, ter);
  const BAND = 101.5;
  // Tower B the same (v2.0.16): its perimeter columns' base plates at El 240'-8" as Tower A's (1-B2-2..5); the band and the corners
  {
    const [bx, bz] = tb.centre;
    // out to 105'-6": the cover plates PL3 of types 3000 / 4000 stand up to 5" outside the columns' outside face
    const O = 105.5;
    for (const [x0, z0, x1, z1] of [[-O, -O, O, -BAND], [-O, BAND, O, O], [-O, -BAND, -BAND, BAND], [BAND, -BAND, O, BAND],
      [-O, -O, -95, -95], [95, -O, O, -95], [-O, 95, -95, O], [95, 95, O, O]])
      ter.excavate(bx + x0, bz + z0, bx + x1, bz + z1, yOf(EXT.baseEl), 'Tower B: along the exterior wall, shown at the top of the perimeter base plates, El 240\'-8" (1-B2-2..5, as Tower A\'s)');
  }
  const report: BuildReport = { notes: [...fdn.notes] };
  report.notes.push(...buildTowerA_extWall(w).notes);
  const per = buildPerimeterColumns(w), core = buildCoreColumns(w), inner = buildInteriorColumns(w);
  report.notes.push(...per.notes, ...core.notes, ...inner.notes);
  report.notes.push(...buildSlurryWall(w).notes);
  const perB = buildTowerBPerimeter(w);
  report.notes.push(...perB.notes, ...buildTowerBExtWall(w).notes);
  const coreB = buildTowerBCore(w);
  report.notes.push(...coreB.notes);
  // above the El 318 splice: the exterior wall to the trees' top, both towers (v2.0.21)
  const upA = buildUpperWall(w, 'A'), upB = buildUpperWall(w, 'B');
  report.notes.push(...upA.notes, ...upB.notes);
  // the foundations' architectural concrete (v2.1.2): the encasements, the grade beam and the B6 slab, round the steel built above
  report.notes.push(...buildFoundationsArch(w).notes);
  ter.build(w, { fill: 'fill', rock: 'rock' });
  // the columns' faces nobody can see (against another plate, the ground, a cap, or inside a closed box): not built (RULES 75)
  const cull = cullHidden(w, s => s.tag.startsWith('col:') || s.tag.startsWith('fdn:') || s.tag.startsWith('arch:fdn:'), [...per.cavities, ...core.cavities, ...perB.cavities, ...coreB.cavities, ...upA.cavities, ...upB.cavities]);
  report.notes.push(`Towers A and B columns, trusses and Tower A's foundations: ${cull.hidden} of ${cull.tested} faces hidden (covered or inside a closed box)`);
  w.sky = makeSky();
  w.exposure = 0.002;
  w.spawn = { p: [-85, yOf(opts.hide?.has('architectural') ? 241.5 : 242) + 5.4, 88], yaw: -0.76, pitch: 0.1 };
  return { world: w, report, layers };
}
