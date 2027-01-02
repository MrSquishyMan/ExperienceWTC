// THE SITE: the ground the tower stands in, under the sun and sky of 8:00 AM, September 11, 2001, and what is built of Tower A.
//   grade: the user (v2.0.2): ground level of the site is El 310'-0" (concourse); the west side's grade about El 304-310, rising to
//          about El 320-326 on the east; the fore-plaza steps up to the plaza at El 332.  Here a plane sloping west -> east.
//   the bathtub (the excavation inside the slurry wall): general excavation grades, R-60..R-71 (El 239 under Tower A, ~241 around);
//          its outline is the slurry wall's inside, from the user's site plan 242.dxf (src/building/slurry_wall.ts).
//   rock:  the user (v2.1): the Manhattan schist begins at roughly El 241 - 245; top ASSUMED El 243 (no rock profile on the sheets:
//          R-72 note 1c, sound rock set in the field).  Tower A is cut to El 239 with its footings' pits (src/building/foundations.ts).
import type { V3 } from '../core/math';
import { World } from '../world/world';
import { Terrain } from '../world/terrain';
import { makeSky } from '../world/sky';
import { yOf } from '../core/units';
import { buildSlurryWall, SLURRY } from '../building/slurry_wall';
import { buildTowerA_extWall, EXT } from '../building/tower_a_ext_wall';
import { buildPerimeterColumns, buildCoreColumns, buildInteriorColumns } from '../building/tower_a_columns';
import { cullHidden } from '../world/cull';
import { applyBaked, type BakedCull } from '../world/cull_baked';
import { buildTowerBPerimeter } from '../building/tower_b_columns';
import { buildTowerBExtWall } from '../building/tower_b_ext_wall';
import { buildTowerBCore } from '../building/tower_b_core';
import { buildUpperWall } from '../building/upper_wall';
import { buildPlazaSeats } from '../building/plaza_seats';
import { buildSideBrackets, buildWallSeatsB } from '../building/wall_seats';
import { buildFoundations, buildFoundationsArch, buildPathFloor } from '../building/foundations';
import { buildFraming } from '../building/framing';
import { buildConcrete } from '../building/concrete';
import { buildCatwalk } from '../building/catwalk';
import { buildLouvres } from '../building/louvres';
import { buildB6Pads } from '../building/b6_pads';
import { buildB6Walls } from '../building/b6_walls';
import { buildB4Walls } from '../building/b4_walls';
import { buildB3Walls } from '../building/b3_walls';
import { buildLobbyReveals } from '../building/lobby_reveal';
import { buildB2Walls } from '../building/b2_walls';
import { buildB1Walls } from '../building/b1_walls';
import { buildB1Ceiling } from '../building/b1_ceiling';
import { buildB1Fittings } from '../building/b1_fittings';
import { buildMemorial } from '../building/b2_memorial';
import { buildPitRails } from '../building/b2_rails';
import { buildB2Ceiling } from '../building/b2_ceiling';
import { buildB2Fittings } from '../building/b2_fittings';
import { buildB3Ceiling, buildB3Toilets } from '../building/b3_ceiling';
import { cutTabs } from '../building/b4_tabs';
import { buildShaftFill } from '../building/shaft_fill';
import { keepWebsClear } from '../building/webs';
import { dustproof } from '../building/dustproof';
import { buildB4Ceiling } from '../building/b4_ceiling';
import { buildB4Fittings } from '../building/b4_fittings';
import { buildB3Fittings } from '../building/b3_fittings';
import { buildB3Sanitary } from '../building/b3_sanitary';
import { buildB2Sanitary } from '../building/b2_sanitary';
import { buildB1Sanitary } from '../building/b1_sanitary';
import { buildB6Lights } from '../building/b6_lights';
import { buildDampers } from '../building/dampers';
import { buildFe50 } from '../building/fe50';
import { buildShuttlePits } from '../building/shuttle_pits';
import { buildB3Pits } from '../building/b3_pits';
import { buildFe5 } from '../building/fe5';
import { sprayB6 } from '../building/b6_spray';
import { buildHoseStations } from '../building/hose_station';
import { buildB6Mech } from '../building/b6_mech';
import { buildB6Fence } from '../building/b6_fence';
import { buildShaftGrating } from '../building/shaft_grating';
import { buildPanStairs } from '../building/pan_stair';
import { buildStairFloors } from '../building/stair_floor';
import { buildPumpPlatform } from '../building/pump_platform';
import { layerOf, type Layer } from '../world/layers';
import tb from '../../data/tower_b/columns.json';

export interface BuildReport { notes: string[] }

export const ROCK_TOP_EL = 243;     // ASSUMED (the user: about El 241 - 245)
export const MODEL_BOTTOM_EL = 200; // nothing is seen below this

/** the modelled ground's extent (x, z ft); beyond it the far ground (render only, src/main.ts) carries the grade to the horizon */
export const SITE_EXTENT = { min: [-700, -700] as [number, number], max: [1100, 1100] as [number, number] };
export function gradeEl(x: number): number { return 307 + Math.max(0, Math.min(1, (x + 300) / 1100)) * 16; }

/** v2.14.3 (the user: "move the player spawn point to the concourse entrance looking east"): just inside the west wall, on its middle column's line, on Floor 1's slab
 *  (El 309'-6"; the finish floor to come: 310'-0") */
export const START: { p: V3; yaw: number; pitch: number } = { p: [-98, yOf(309.5) + 5.4, 0], yaw: -Math.PI / 2, pitch: 0.05 };
/** B6 among the columns, where the walk began to v2.14.2: the benchmark's warm-up and the tests keep it; and the walk's start while the concrete is hidden (no floor to stand on
 *  at the concourse) */
export const BENCH_SPAWN: { p: V3; yaw: number; pitch: number } = { p: [-85, yOf(242) + 5.4, 88], yaw: -0.76, pitch: 0.1 };

export function buildSite(opts: { hide?: Set<Layer>; baked?: BakedCull | null; faces?: false; raw?: boolean; cullPart?: [number, number] } = {}): { world: World; report: BuildReport; layers: Set<Layer> } {
  const w = new World('Site');
  // v2.1.2: a hidden layer is not built at all (not drawn, not traced, not walked on: the light and the body follow the menu's
  // layers); `layers` tells which layers the site has, built or not
  const layers = new Set<Layer>(), report0: string[] = [];
  w.skip = (tag: string) => { const l = layerOf(tag); layers.add(l); return !!opts.hide?.has(l); };
  if (!opts.raw) report0.push(keepWebsClear(w));   // v2.22.11: nothing is built into an open web (raw: tools/plans/webs.py's own look at what would be)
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
  // Tower B the same (v2.1.3): its foundations from R-74 and Tower A's design (the user), built in Tower A's frame turned to Tower B;
  // the east half over the PATH keeps its rock at El 243 (src/building/foundations.ts, tools/plans/foundations_b.py)
  const fdnB = buildFoundations(w, ter, 'B');
  const report: BuildReport = { notes: [...report0, ...fdn.notes, ...fdnB.notes] };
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
  // Tower A's floor framing, level by level (v2.2): B5 (SA-3) so far (src/building/framing.ts, tools/plans/b5_framing.py)
  report.notes.push(...buildFraming(w, 'B5').notes);
  report.notes.push(...buildFraming(w, 'B4').notes);   // v2.2.17: B4's steel in place (SA-4 rev 6), connections next
  report.notes.push(...buildFraming(w, 'B3').notes);   // v2.5.1: B3's steel in place (SA-5 rev 5), connections in v2.5.3
  report.notes.push(...buildFraming(w, 'B2').notes);   // v2.6.3: B2's steel in place (SA-6 rev 5), connections in v2.6.4
  report.notes.push(...buildFraming(w, 'B1').notes);   // v2.8.1: B1's steel in place (SA-7 rev 5), connections in v2.8.2
  report.notes.push(...buildFraming(w, 'F1').notes, ...buildFraming(w, 'F1I').notes);   // v2.9.1: Floor 1's steel in place (SA-8 rev 4) and the intermediate level's (SA-9 rev 6)
  report.notes.push(...buildFraming(w, 'F2').notes);   // v2.10.1: the Plaza Level's steel in place (SA-10 rev 5) and the core's first trusses (6-AB5)
  for (const f of ['F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9'] as const) report.notes.push(...buildFraming(w, f).notes);   // v2.11.1: Floors 3 - 6's steel in place (SA-11 - 14 rev 5), the trusses Floor 4 - 5 and 6 - 7 (6-AB5)
  report.notes.push(...buildConcrete(w, 'B5').notes);
  report.notes.push(...buildConcrete(w, 'B4').notes);   // v2.2.21: B4's 15" slab and the corridor's ramp (SCA-4 / SCA-3, A-A-10)   // v2.2.13: B5's slab and casings (SCA-2)
  report.notes.push(...buildConcrete(w, 'B3').notes);   // v2.5.9: B3's slab, casings, band and the corridor's ramps (SCA-5 / SCA-6)
  report.notes.push(...buildConcrete(w, 'B2').notes);   // v2.6.5: B2's slab, casings, band, the nine elevator pits and the ramps (SCA-7 / SCA-8, 8-AB4-12)
  report.notes.push(...buildConcrete(w, 'B1').notes);   // v2.8.3: B1's slab, casings, conduit banks, band and curbs (SCA-9 / SCA-10, 8-AB4-13, A-A-16)
  report.notes.push(...buildConcrete(w, 'F1').notes, ...buildConcrete(w, 'F1I').notes);   // v2.9.3: Floor 1's slab, casings, walls and band (SCA-11 / 12, 8-AB4-14), the intermediate level's (SCA-13)
  report.notes.push(...buildConcrete(w, 'F2').notes);   // v2.10.3: Floor 2's slab, casings, lip, curbs and the shafts' walls up to Floor 3 (SCA-14 / 15, 8-AB3-47)
  for (const f of ['F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9'] as const) report.notes.push(...buildConcrete(w, f).notes);   // v2.11.3: Floors 3 - 6's slab and casings in the core, the shafts' piers and conduit casings up to El 381'-0" (SCA-16, 8-AB3-48); v2.12.3: Floor 7's steel deck, slab, curbs and casings (SCA-17, 18, SA-156), Floor 8's casings, roofs and landings (SCA-19, 143)
  report.notes.push(...buildCatwalk(w).notes);   // v2.12.5: the catwalks under Floor 7 and their steps from Floor 6 (A-AB-271 / 272, A-A-30)
  report.notes.push(...buildLouvres(w).notes);   // v2.14.8: the louvre walls of Floors 7 and 8 (A-AB-313, 314)
  report.notes.push(...buildPlazaSeats(w).notes);   // v2.14.6: the seats on the perimeter columns' plaza side (1-A2-2 .. 8 "PLZ", 1-AB3-51 .. 66)
  report.notes.push(...buildSideBrackets(w, 'A').notes, ...buildSideBrackets(w, 'B').notes);   // v2.14.6: the brackets on the columns' sides under El 264's slab (1-AB3-1, 2)
  report.notes.push(...buildPlazaSeats(w, 'B').notes, ...buildWallSeatsB(w).notes);   // v2.14.7: Tower B's seats (1-B2-2 .. 8)
  report.notes.push(...buildPumpPlatform(w).notes);   // v2.8.4: the pump platform in B1's pump room (6-AB2-30 / 31, 19-A-911)
  report.notes.push(...buildPanStairs(w).notes); report.notes.push(...buildStairFloors(w).notes);   // v2.9.4: Stair No. 3 from the First Floor to B6 and stair J-4 from B1 to B6 (A-A-11 .. 20, A-AB-204 / 205)
  // the foundations' architectural concrete (v2.1.2): the encasements, the grade beam and the B6 slab, round the steel built above
  report.notes.push(...buildFoundationsArch(w).notes, ...buildFoundationsArch(w, 'B').notes);
  report.notes.push(...buildB6Pads(w).notes);   // v2.14.9: the mechanical rooms' concrete pads at B6 (A-A-8, A-B-8)
  report.notes.push(...buildB6Walls(w).notes);   // v2.15.1: the masonry and the doors of B6 and of B5's rooms (A-A-8, 9, 11, 18)
  report.notes.push(...cutTabs(w, 'B4').notes, ...cutTabs(w, 'B3').notes, ...cutTabs(w, 'B2').notes, ...cutTabs(w, 'B1').notes);   // v2.20.3 (B3: v2.21.1): the beam seats' stiffeners back into the columns' block
  report.notes.push(...buildB4Walls(w).notes);   // v2.20.1: B4's masonry and doors (A-A-10, 11, 18)
  buildLobbyReveals(w);   // v2.22.11: the lobbies' raised floors out through their doorways
  report.notes.push(...buildB3Walls(w).notes);   // v2.21.1: B3's masonry and doors (A-A-12, 13, 18)
  report.notes.push(...buildB2Walls(w).notes);   // v2.22.1: B2's masonry and doors (A-A-14, 15, 18, T-A-A-284)
  report.notes.push(...buildB1Walls(w).notes);   // v2.23.1: B1's masonry and doors (A-A-16, 17, 18, A-AB-238)
  report.notes.push(...buildShaftFill(w).notes);   // v2.20.3: the floors' concrete in shafts and stairs flush with the block
  report.notes.push(...buildB4Fittings(w).notes);   // v2.20.5: the fan room's louver, the mop receptor
  report.notes.push(...buildB4Ceiling(w).notes);   // v2.20.2: its corridor's ceiling, fixtures and floor
  report.notes.push(...buildB3Fittings(w).notes, ...buildB3Toilets(w).notes, ...buildB3Sanitary(w).notes);   // v2.21.2: its louvers, its mop receptor; the toilets east of Stairway B
  report.notes.push(...buildB3Ceiling(w).notes);   // v2.21.1: B3's
  report.notes.push(...buildB2Fittings(w).notes, ...buildB2Sanitary(w).notes, ...buildB2Ceiling(w).notes, ...buildPitRails(w).notes, ...buildMemorial(w).notes);   // v2.22.1: B2's pump room floor, mop receptor; its corridors' ceiling, fixtures and floors
  report.notes.push(...buildB1Fittings(w).notes, ...buildB1Ceiling(w).notes, ...buildB1Sanitary(w).notes);   // v2.23.1: B1's boards, roll-up and revolving doors, letter box; its ceilings and light fixtures
  report.notes.push(...buildDampers(w).notes);   // v2.15.26: the dampers in the plenum's openings (M-A-2, M-A-158)
  report.notes.push(...buildB6Lights(w).notes);   // v2.15.7: their lights and signs (E-A-2, E-A-3)
  report.notes.push(...buildFe50(w).notes);   // v2.15.8: F.E. 50's entrance and pit (A-AB-240, A-A-11, L-A-14)
  report.notes.push(...buildShuttlePits(w).notes);   // v2.20.15: the pits of elevators 5, 6, 7, 16, 17 at B4 (L-A-2, L-A-22)
  report.notes.push(...buildB3Pits(w).notes);   // v2.21.6: the ten pits on B3: PE 24 - 47, F.E. 48, 49 (L-A-2, L-A-5, L-A-14)
  report.notes.push(...buildFe5(w).notes);   // v2.21.6: Freight Elevator 5 by column 708: its pit and machine room on B4, its doors on B3 (the later plans)
  report.notes.push(...buildShaftGrating(w).notes);   // v2.6.6: the 16 / 17 shaft's grating floor, iron stair and rail (A-A-13); v2.21.6: after the pits, whose pipes and rails go up through it
  report.notes.push(...buildHoseStations(w).notes);   // v2.15.11: the standpipes' hose stations (P-A-2, P-A-3, P-A-68)
  report.notes.push(...buildB6Fence(w).notes);   // v2.18.0: the wire mesh fence by Stair J-4
  report.notes.push(...buildB6Mech(w).notes);   // v2.17.0: B6's machines, ducts, pipes (M-A-2 .. 5, 139 .. 158)
  // Tower B's PATH side floor (v2.1.9): ballast, the concrete floors, the tracks (src/building/foundations.ts, tools/plans/path_b.py)
  report.notes.push(...buildPathFloor(w).notes);
  ter.build(w, { fill: 'fill', rock: 'rock' });
  // the columns' faces nobody can see (against another plate, the ground, a cap, or inside a closed box): not built (RULES 75)
  // (v2.1.5: the foundations without the columns' closed boxes: a box's cavity reaching down past its plate hid the grout's sides at
  // the corner columns 159 / 259)
  // v2.6.2: worked out when the file was built (tools/bake_cull.ts); here only when that does not fit this site
  // (v2.8.2: `faces: false`: not at all, for a check of the solids alone, tools/plans/steel_check.ts: 37 s of its 52)
  if (opts.faces === false) report.notes.push('hidden faces: not worked out');
  else if (applyBaked(w, opts.baked)) report.notes.push('hidden faces: as worked out when the file was built');
  else {
  const cull = cullHidden(w, s => s.tag.startsWith('col:') || s.tag.startsWith('str:'), [...per.cavities, ...core.cavities, ...perB.cavities, ...coreB.cavities, ...upA.cavities, ...upB.cavities], { part: opts.cullPart });
  const cullF = cullHidden(w, s => s.tag.startsWith('fdn:') || s.tag.startsWith('arch:fdn:') || s.tag.startsWith('arch:path:') || s.tag.endsWith(':B4'), [], { part: opts.cullPart });
  report.notes.push(`Towers A and B columns, trusses and foundations: ${cull.hidden + cullF.hidden} of ${cull.tested + cullF.tested} faces hidden (covered or inside a closed box)`);
  }
  report.notes.push(dustproof(w));   // v2.22.11: the floors' finish
  report.notes.push(...sprayB6(w).notes);   // v2.15.10: the sprayed fireproofing round the bare steel of B6 and B5 (after the hidden faces: a coat is drawn from the steel's own)
  w.sky = makeSky();
  w.exposure = 0.002;
  w.spawn = opts.hide?.has('concrete') ? BENCH_SPAWN : START;
  return { world: w, report, layers };
}
