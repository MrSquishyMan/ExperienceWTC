// v2.7.4 (the Unreal trial): the world model written out for Unreal.  Run by tools/unreal/export.mjs (bundled for Node).
//   unreal/import/site.glb   every built face of every solid, in metres, glTF axes (y up, right-handed: the same as the model's), one mesh per
//                            layer, material and 96 ft block (the viewer's grouping), plus three axis probes (small cubes at +x 10 m, +y 20 m,
//                            +z 30 m) from which the import script reads how Unreal mapped the axes.  v2.7.5: texture coordinates in metres
//                            along each face's own two axes (so a member's texture runs along it, and the blocks of a slab line up), and the
//                            ground beyond the site out to 60 km (the planet's surface showed as a blue "sea" at the horizon).
//                            v2.14.2: bolts, what lies inside concrete, and the halves of heavy blocks in meshes of their own (below, `isBolt`)
//                            v2.7.13: each trench cover plate a mesh by itself, centred on it (site.json `covers`: where it goes): lifted aside in the game
//   unreal/import/site.json  the materials (flat PBR values), the fixtures (rectangles in lumens), the sun for 2001-09-11 08:00 EDT, the
//                            spawn and the benchmark's six stops, all in the same metres and axes
// Nothing here is hand-placed: everything comes from the world model (src/), as the browser viewer's meshes do.
import { flashlight } from '../../src/building/flashlight';
import { gatesOf } from '../../src/world/water';
import NET from '../../data/tower_a/b6_net.json';
import DUCTS from '../../data/tower_a/b6_ducts.json';
import PIPES from '../../data/tower_a/b6_pipes.json';
import ZONES from '../../data/tower_a/b6_zones.json';
import fs from 'node:fs';
import path from 'node:path';
import { buildSite, BENCH_SPAWN, SITE_EXTENT, gradeEl } from '../../src/scenes/site';
import { carried, lockOf } from '../../src/gen/door';
import { moveOf, TRAVEL } from '../../src/gen/lift';
import { INK, textQuads } from '../../src/gen/lettering';
import { dirToWorld, FACE_UV, solidAABB, faceMat, type Solid } from '../../src/world/world';
import { solidFace } from '../../src/world/cutgeom';
import { coatOf } from '../../src/world/spray';
import { meshFacePoly } from '../../src/render/face_poly';
import { nameOf, systemsMet } from '../../src/world/systems';
import { decodeBaked } from '../../src/world/cull_baked';
import { trueColor, DEV_SKY } from '../../src/render/plain_colour';
import { BENCH_STOPS } from '../../src/ui/diag';
import { underfootOf } from '../../src/ui/synth';
import type { V3 } from '../../src/core/math';

const FT = 0.3048, BLOCK = 96;
const out = process.argv[2] ?? 'unreal/import';

/** flat PBR values per material (linear base colour, roughness, metalness).  The scanned materials' base colour is the mean linear albedo of
 *  their scan (assets/scans/*_a.webp, measured in v2.7.4; tints as in v2.7.2's mat_defs.ts); the others ASSUMED typical values for the
 *  surface.  The trial's first look: flat colours; the scans as world-aligned textures come with the next round if the user takes Unreal. */
const PBR: Record<string, { base: V3; rough: number; metal?: number; alpha?: number }> = {
  concrete: { base: [0.357, 0.332, 0.295], rough: 0.9 }, slab: { base: [0.357, 0.332, 0.295], rough: 0.9 }, slab_trowel: { base: [0.357, 0.332, 0.295], rough: 0.85 }, dustproof: { base: [0.314, 0.296, 0.266], rough: 0.4 },
  concrete_rough: { base: [0.400, 0.394, 0.338], rough: 0.95 }, cmu: { base: [0.359, 0.341, 0.314], rough: 0.95 },
  slurry: { base: [0.43, 0.32, 0.21], rough: 0.95 },   // the concrete scan (0.504, 0.375, 0.249) with v2.7.2's soil stains, about 0.85 overall
  rock: { base: [0.155, 0.110, 0.070], rough: 0.9 }, fill: { base: [0.322, 0.203, 0.100], rough: 0.95 }, filter_stone: { base: [0.325, 0.310, 0.267], rough: 0.95 },
  ballast: { base: [0.260, 0.248, 0.219], rough: 0.95 },   // filter stone x v2.7.2's tint (0.80, 0.80, 0.82)
  steel_primer: { base: [0.170, 0.030, 0.018], rough: 0.65 },
  steel: { base: [0.10, 0.10, 0.105], rough: 0.55 },   // ASSUMED: mill scale (iron oxide), dark grey, dielectric
  enamel_grey: { base: [0.42, 0.44, 0.36], rough: 0.4 }, steel_bright: { base: [0.62, 0.63, 0.64], rough: 0.25, metal: 1 },   // (v2.20.18: they had none and came out plain grey)
  paint: { base: [0.70, 0.69, 0.66], rough: 0.8 }, cab_panel: { base: [0.48, 0.455, 0.40], rough: 0.4 }, rubber: { base: [0.055, 0.055, 0.057], rough: 0.75 }, enamel: { base: [0.80, 0.80, 0.78], rough: 0.3 }, plywood: { base: [0.45, 0.33, 0.20], rough: 0.75 },
  safety_yellow: { base: [0.70, 0.56, 0.084], rough: 0.85 }, black_paint: { base: [0.020, 0.020, 0.021], rough: 0.5 },
  checker_plate: { base: [0.50, 0.50, 0.50], rough: 0.55, metal: 1 }, galv_deck: { base: [0.36, 0.37, 0.375], rough: 0.7 }, aluminum: { base: [0.80, 0.81, 0.82], rough: 0.45, metal: 1 }, satin_chrome: { base: [0.55, 0.555, 0.55], rough: 0.32, metal: 1 }, hm_door: { base: [0.30, 0.31, 0.32], rough: 0.5 },
  fsp_red: { base: [0.45, 0.055, 0.03], rough: 0.45 }, brass: { base: [0.70, 0.50, 0.20], rough: 0.4, metal: 1 }, hose: { base: [0.60, 0.54, 0.42], rough: 0.95 },
  sfrm: { base: [0.285, 0.249, 0.2], rough: 0.98 },
  cmu_yellow: { base: [0.548, 0.394, 0.135], rough: 0.6 }, cmu_cream: { base: [0.638, 0.50, 0.27], rough: 0.6 }, spray_glaze: { base: [0.74, 0.73, 0.67], rough: 0.2 },   // (v2.20.5: spray glazed coating on block, A-A-4: a smooth, hard, shining skin; its white ASSUMED)
 
  glazed_blue: { base: [0.045, 0.16, 0.37], rough: 0.2 }, glazed_orange: { base: [0.62, 0.12, 0.06], rough: 0.2 }, glazed_yellow: { base: [0.60, 0.48, 0.085], rough: 0.2 }, glazed_slate: { base: [0.095, 0.113, 0.132], rough: 0.2 }, glazed_white: { base: [0.74, 0.732, 0.69], rough: 0.2 }, face_brick: { base: [0.21, 0.10, 0.068], rough: 0.86 }, vinyl_tile: { base: [0.05, 0.05, 0.056], rough: 0.35 }, wall_tile: { base: [0.68, 0.665, 0.61], rough: 0.12 }, floor_tile: { base: [0.2, 0.2, 0.195], rough: 0.5 }, acoustic_tile: { base: [0.63, 0.615, 0.555], rough: 0.95 },   // v2.20.2, B4's corridor
  stair_paint: { base: [0.56, 0.455, 0.27], rough: 0.4 }, stair_grey: { base: [0.088, 0.098, 0.115], rough: 0.45 }, glow_paint: { base: [0.72, 0.65, 0.32], rough: 0.5 },
  lamp: { base: [0.90, 0.91, 0.92], rough: 0.3 }, lamp_lens: { base: [0.80, 0.78, 0.66], rough: 0.4 }, lamp_lens_m: { base: [0.80, 0.78, 0.66], rough: 0.4 }, lamp_lens_e: { base: [0.76, 0.73, 0.60], rough: 0.45 }, sign_cream: { base: [0.78, 0.72, 0.50], rough: 0.5 }, sign_red: { base: [0.45, 0.02, 0.025], rough: 0.5 }, exit_red: { base: [0.45, 0.02, 0.025], rough: 0.4 },
  panel_blue: { base: [0.07, 0.15, 0.30], rough: 0.4 }, lamp_green: { base: [0.25, 0.70, 0.06], rough: 0.3 }, lamp_white: { base: [0.92, 0.75, 0.68], rough: 0.3 }, lens_green: { base: [0.015, 0.09, 0.012], rough: 0.25 }, lens_blue: { base: [0.012, 0.02, 0.075], rough: 0.25 }, lens_red: { base: [0.22, 0.012, 0.018], rough: 0.25 },   // v2.22.5: "Big Blue" and its lamps, after the film of 1996
  carpet: { base: [0.028, 0.024, 0.042], rough: 0.97 }, petal_red: { base: [0.46, 0.022, 0.026], rough: 0.55 }, petal_gold: { base: [0.66, 0.36, 0.03], rough: 0.6 }, gold_plate: { base: [0.95, 0.62, 0.3], rough: 0.2, metal: 1 } /* (v2.22.11: the memorial's plate: the user's "light-gold", which is one even tone: its colour and gloss as measured) */, petal_orange: { base: [0.6, 0.17, 0.022], rough: 0.6 }, leaf_green: { base: [0.035, 0.1, 0.025], rough: 0.5 },   // v2.22.2: the memorial on B2
  rigid_insul: { base: [0.50, 0.57, 0.64], rough: 0.9 }, rail: { base: [0.30, 0.18, 0.11], rough: 0.75, metal: 0.4 },
  timber: { base: [0.12, 0.095, 0.075], rough: 0.85 }, porcelain: { base: [0.44, 0.36, 0.29], rough: 0.25 },
  glass: { base: [0.84, 0.87, 0.85], rough: 0.05, alpha: 0.15 }, water_dirty: { base: [0.085, 0.082, 0.07], rough: 0.06 },   // (v2.20.16: the grey water in a mop bucket)
  // v2.18.0: the machine rooms' paints, after the photographs (docs/readings/b6_b5_mep.md)
  lens_amber: { base: [0.11, 0.024, 0.012], rough: 0.3 }, lens_milk: { base: [0.27, 0.262, 0.235], rough: 0.25 },   // (v2.19.1: white plexiglas with its lamp out)
  chw_green: { base: [0.022, 0.235, 0.115], rough: 0.45 }, steam_red: { base: [0.5, 0.085, 0.04], rough: 0.5 }, casing_cream: { base: [0.56, 0.46, 0.285], rough: 0.5 }, equip_blue: { base: [0.105, 0.145, 0.225], rough: 0.5 }, conduit_paint: { base: [0.27, 0.28, 0.285], rough: 0.42 },
  equip_paint: { base: [0.225, 0.27, 0.255], rough: 0.5 }, equip_dark: { base: [0.1, 0.125, 0.135], rough: 0.5 }, belt_guard: { base: [0.62, 0.3, 0.04], rough: 0.55 }, galv_sheet: { base: [0.42, 0.435, 0.45], rough: 0.5 }, duct_canvas: { base: [0.52, 0.48, 0.4], rough: 0.95 }, valve_iron: { base: [0.075, 0.075, 0.08], rough: 0.65 }, valve_wheel: { base: [0.4, 0.05, 0.03], rough: 0.5 }, filter_blue: { base: [0.16, 0.3, 0.42], rough: 0.9 }, filter_media: { base: [0.66, 0.64, 0.56], rough: 0.98 }, coil_fins: { base: [0.6, 0.61, 0.62], rough: 0.5, metal: 1 }, coil_tube: { base: [0.62, 0.3, 0.18], rough: 0.45, metal: 1 }, jacket_white: { base: [0.68, 0.68, 0.65], rough: 0.85 }, jacket_canvas: { base: [0.6, 0.55, 0.44], rough: 0.95 }, pipe_black: { base: [0.04, 0.04, 0.043], rough: 0.6 }, copper: { base: [0.62, 0.3, 0.18], rough: 0.4, metal: 1 }, pipe_galv: { base: [0.4, 0.41, 0.42], rough: 0.55 }, cast_iron: { base: [0.055, 0.052, 0.05], rough: 0.8 }, panel_grey: { base: [0.32, 0.35, 0.36], rough: 0.45 }, conduit: { base: [0.45, 0.46, 0.47], rough: 0.45 }, breaker: { base: [0.03, 0.03, 0.032], rough: 0.4 }, gauge_face: { base: [0.82, 0.82, 0.79], rough: 0.4 }, straw: { base: [0.5, 0.34, 0.12], rough: 0.85 }, china: { base: [0.82, 0.82, 0.79], rough: 0.12 }, mirror: { base: [0.86, 0.87, 0.86], rough: 0.02, metal: 1 }, black_gloss: { base: [0.02, 0.02, 0.021], rough: 0.22 }, glass_dark: { base: [0.04, 0.045, 0.05], rough: 0.1 }, paper_white: { base: [0.78, 0.77, 0.74], rough: 0.9 }, paper_brown: { base: [0.45, 0.31, 0.16], rough: 0.9 }, label_green: { base: [0.012, 0.075, 0.045], rough: 0.45 }, band_green: { base: [0.03, 0.26, 0.1], rough: 0.5 }, band_yellow: { base: [0.75, 0.52, 0.03], rough: 0.5 }, band_orange: { base: [0.72, 0.22, 0.03], rough: 0.5 }, fa_red: { base: [0.5, 0.02, 0.02], rough: 0.4 },
};
const FALLBACK = { base: [0.5, 0.5, 0.5] as V3, rough: 0.8 };
/** v2.7.5: the ground beyond the site (ASSUMED: the city around is not modelled; a plain, rough, grey-brown ground in its place) */
for (const m of ['enamel', 'black_paint', 'sign_cream', 'sign_red', 'fa_red', 'satin_chrome', 'breaker' /* (v2.22.9: the words on F.E. 5's panels) */]) if (PBR[m]) PBR[INK + m] = { base: PBR[m].base, rough: PBR[m].rough };   // v2.20.6: painted words (build_ways.py M_Ink: their shapes off the sheet of letters)
PBR.ground = { base: [0.16, 0.155, 0.145], rough: 0.95 };

/** v2.7.5: the scanned materials (assets/scans, Poly Haven CC0; the values of v2.7.2's mat_defs.ts): which scan, the real size of one
 *  repeat (m), the normal map's relief, the roughness (the scan's own, remapped into [lo, hi]), the specular (1 = a plain dielectric, F0 0.04)
 *  and a tint.  The slurry wall's soil stains (v2.0.41, laid on in world space) are not carried: an overall tint toward them instead. */
const CMU_M = 80 * 0.0254, PAINT_Y = 0.845, GLAZE_Y = 0.85;   // a repeat of the block's scan, 5 blocks (its 8 courses 64"); the painted scan's mean (linear)
const PAINTED = (c: V3): V3 => c.map(v => v / PAINT_Y) as V3;
const MATTE = { rough: [0.9, 1.0] as [number, number], spec: 0.15 };
/** v2.22.11: the dustproofed floors: trowelled hard and sealed: flat, a low sheen under the lamps, no mirror (the user: "smooth over and is more polished so its sweepable") */
const DUSTPROOF = { bump: 0.2, rough: [0.34, 0.52] as [number, number], spec: 0.45, macro: 0.3, tint: [0.88, 0.89, 0.91] as V3 };
const SCANS: Record<string, { scan: string; tile: number; bump?: number; rough?: [number, number]; spec?: number; tint?: V3; scan2?: string; gain?: number; bias?: number; near?: number; macro?: number; /** another scan's normals and roughness with this one's colour */ relief?: string }> = {
  concrete: { scan: 'slab_trowel', tile: 2.5, bump: 1.4, ...MATTE }, slab: { scan: 'slab_trowel', tile: 2.5, bump: 1.4, ...MATTE },
  slab_trowel: { scan: 'slab_trowel', tile: 2.5, bump: 1.4, ...MATTE }, dustproof: { scan: 'slab_trowel', tile: 4, ...DUSTPROOF }, 
  // (v2.15.15: block at its true size, 8" x 16", 80" a repeat (cmuUV), plain-faced (tools/materials/unreal_scans.py), one layer, so the joints run on; the painted walls the same block
  //  under paint, tinted; the sprayed fireproofing)
  cmu: { scan: 'cmu', relief: 'cmu_plain', tile: CMU_M, bump: 1, bias: -20, macro: 0.25, ...MATTE },
  cmu_yellow: { scan: 'cmu_paint', tile: CMU_M, bump: 1, bias: -20, macro: 0.2, tint: PAINTED(PBR.cmu_yellow.base) }, cmu_cream: { scan: 'cmu_paint', tile: CMU_M, bump: 1, bias: -20, macro: 0.2, tint: PAINTED(PBR.cmu_cream.base) }, spray_glaze: { scan: 'cmu_paint', tile: CMU_M, bump: 0.5, bias: -20, macro: 0.05, tint: PAINTED(PBR.spray_glaze.base) },
  // v2.20.2: glazed face block, near white under the glaze's own colour (GLAZE_Y: the scan's mean); the corridor's floor and ceiling tile
  glazed_blue: { scan: 'cmu_glazed', tile: CMU_M, bump: 1, bias: -20, macro: 0.05, tint: PBR.glazed_blue.base.map(v => v / GLAZE_Y) as V3 }, glazed_orange: { scan: 'cmu_glazed', tile: CMU_M, bump: 1, bias: -20, macro: 0.05, tint: PBR.glazed_orange.base.map(v => v / GLAZE_Y) as V3 }, glazed_yellow: { scan: 'cmu_glazed', tile: CMU_M, bump: 1, bias: -20, macro: 0.05, tint: PBR.glazed_yellow.base.map(v => v / GLAZE_Y) as V3 }, glazed_slate: { scan: 'cmu_glazed', tile: CMU_M, bump: 1, bias: -20, macro: 0.05, tint: PBR.glazed_slate.base.map(v => v / GLAZE_Y) as V3 }, glazed_white: { scan: 'cmu_glazed', tile: CMU_M, bump: 1, bias: -20, macro: 0.05, tint: PBR.glazed_white.base.map(v => v / GLAZE_Y) as V3 },
  face_brick: { scan: 'brick', tile: 64 * 0.0254, bump: 1, bias: -20, macro: 0.2, ...MATTE },   // v2.23.1: the loading platform's (tools/materials/unreal_scans.py brick)
  wall_tile: { scan: 'wall_tile', tile: 34.5 * 0.0254, bump: 1, bias: -20, macro: 0.05 }, floor_tile: { scan: 'floor_tile', tile: 25.5 * 0.0254, bump: 1, bias: -20, macro: 0.1 },   // v2.21.2: the toilets' ceramic tile (tools/materials/unreal_scans.py tile)
  vinyl_tile: { scan: 'vinyl', tile: 48 * 0.0254, bump: 1, bias: -20, macro: 0.15 }, acoustic_tile: { scan: 'acoustic', tile: 36 * 0.0254, bump: 1, macro: 0.05, ...MATTE },
  // v2.20.7 (A-AB-238 detail N: "checkered stl. pl."): the trench covers' floor plate, its lugs in the relief
  checker_plate: { scan: 'checker', tile: 12 * 0.0254, bump: 1, bias: -20, macro: 0.15, spec: 1 },
  sfrm: { scan: 'sfrm', tile: 36 * 0.0254, bump: 1, macro: 0.35, ...MATTE },
  steel_primer: { scan: 'steel_primer', tile: 1.0 },
  slurry: { scan: 'concrete', relief: 'concrete_rough', tile: 2.0, bump: 2.6, ...MATTE, tint: [0.85, 0.80, 0.74] },
  rock: { scan: 'rock', tile: 2.0, bump: 1.6, ...MATTE }, fill: { scan: 'fill', tile: 1.3, bump: 1.4, ...MATTE },
  filter_stone: { scan: 'filter_stone', tile: 2.0, bump: 1.6, ...MATTE }, concrete_rough: { scan: 'concrete_rough', tile: 1.23, bump: 1.8, ...MATTE },
  ballast: { scan: 'filter_stone', tile: 3.0, bump: 1.8, ...MATTE, tint: [0.80, 0.80, 0.82] },
};
/** v2.10.9: the user's own textures, where they are on this computer (tools/materials/user_textures.py; they may not be handed on, so git has not got them: without
 *  them the scans above).  One concrete for everything cast (the user), the slurry wall's tinted tan (the user, v2.0.41) till it measured as it did before, in the sun and in the shade (v2.10.10); block stays block.  The red steel in
 *  two states, `scan2` the worn one, laid in patches: `gain` how sharply they part, `bias` how much of the surface they take, `near` 1: patches of some 3 m */
const USER = path.resolve('unreal/user_scans/user_scans.json');
if (fs.existsSync(USER)) {
  const mean = JSON.parse(fs.readFileSync(USER, 'utf8')) as Record<string, { mean_linear: V3 }>, cast = { scan: 'user_concrete', tile: 2.5, bump: 1, ...MATTE };
  for (const m of ['concrete', 'slab', 'slab_trowel', 'concrete_rough']) { SCANS[m] = cast; PBR[m].base = mean.user_concrete.mean_linear; }
  SCANS.dustproof = { ...cast, tile: 4, ...DUSTPROOF }; PBR.dustproof.base = mean.user_concrete.mean_linear.map(v => v * 0.89) as V3;
  // (v2.19.0, the user: "Slurry Wall texture could use more roughness": the rough-cast concrete's relief under the same colour, twice as deep)
  SCANS.slurry = { ...cast, relief: 'concrete_rough', tile: 2.0, bump: 2.6, tint: [1.32, 0.86, 0.50] };
  SCANS.steel_primer = { scan: 'user_primer', scan2: 'user_primer_worn', tile: 2.0, gain: 6, bias: 0.25, near: 1, macro: 0.35 }; PBR.steel_primer.base = mean.user_primer.mean_linear;
  // v2.12.3: the galvanized deck: the streaks run along the ribs (deck.ts), so the second layer, which is turned, is left out (bias: none of the surface)
  if (mean.user_deck) { SCANS.galv_deck = { scan: 'user_deck', tile: 1.5, bias: -20, macro: 0.25 }; PBR.galv_deck.base = mean.user_deck.mean_linear; }
  // v2.12.7: plain unpainted steel (the catwalk's, the user: "you can use the dull metal texture on it")
  if (mean.user_dull) { SCANS.steel = { scan: 'user_dull', tile: 1.2, macro: 0.3 }; PBR.steel.base = mean.user_dull.mean_linear; }
  console.log(`the user's textures: concrete and red primer${mean.user_deck ? ', the steel deck' : ''}${mean.user_dull ? ', the plain steel' : ''}`);
} else console.log('the user\'s textures are not on this computer: the scans in assets/scans');
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

class Grow {
  p = new Float32Array(3 << 12); n = new Float32Array(3 << 12); t = new Float32Array(2 << 12); i = new Uint32Array(3 << 12); nv = 0; ni = 0;
  min: V3 = [Infinity, Infinity, Infinity]; max: V3 = [-Infinity, -Infinity, -Infinity];
  private grow<T extends Float32Array | Uint32Array | Uint16Array>(a: T, need: number): T { if (need <= a.length) return a; const b = new (a.constructor as new (n: number) => T)(Math.max(need, a.length * 2)); b.set(a as never); return b; }
  vert(P: V3, N: V3, U: [number, number]) {
    this.p = this.grow(this.p, (this.nv + 1) * 3); this.n = this.grow(this.n, (this.nv + 1) * 3); this.t = this.grow(this.t, (this.nv + 1) * 2);
    this.t[this.nv * 2] = U[0]; this.t[this.nv * 2 + 1] = U[1];
    const k = this.nv++; for (let a = 0; a < 3; a++) { this.p[k * 3 + a] = P[a]; this.n[k * 3 + a] = N[a]; if (P[a] < this.min[a]) this.min[a] = P[a]; if (P[a] > this.max[a]) this.max[a] = P[a]; }
    return k;
  }
  /** its points measured from another origin */
about(o: V3) {
    this.min = [Infinity, Infinity, Infinity]; this.max = [-Infinity, -Infinity, -Infinity];
    for (let k = 0; k < this.nv; k++) for (let a = 0; a < 3; a++) { const v = (this.p[k * 3 + a] -= o[a], this.p[k * 3 + a]); if (v < this.min[a]) this.min[a] = v; if (v > this.max[a]) this.max[a] = v; }
  }
  tri(a: number, b: number, c: number) { this.i = this.grow(this.i, this.ni + 3); this.i[this.ni++] = a; this.i[this.ni++] = b; this.i[this.ni++] = c; }
}

/** v2.7.5: the terrain's surface is built in 10 ft cells, each flat at the grade of its centre (so they merge into few solids), which leaves
 *  a 0.145 ft step every 10 ft going east; under the low sun each step's shadow drew a line every 3 m.  Here the surface's vertices are laid
 *  on the continuous grade instead (a function of x alone: vertices shared by neighbours move together, and the steps' faces close up).
 *  Only solids whose top is the grade of their cell move; the world model keeps its cells. */
const SURF_TOL = 1e-3;
const onGrade = (s: Solid) => s.tag.startsWith('terrain') && Math.abs(s.c[1] + s.h[1] - (gradeEl(Math.floor(s.c[0] / 10) * 10 + 5) - 302)) < SURF_TOL;
let smoothed = 0;

/** v2.14.3 (the user: "correct all tube steel & stair railings to have proper texturing"): the texture on a round pipe's facets: along the pipe, and round it by the arc
 *  (laid on each of its 24 - 96 facets by itself, every facet showed a strip of its own); null for a facet's sides */
function roundUV(s: Solid, N: V3): ((P: V3) => [number, number]) | null {
  const { p, d, r } = s.round!, q: V3 = [p[0] * FT, p[1] * FT, p[2] * FT], e1 = unit(Math.abs(d[1]) < 0.9 ? cross(d, [0, 1, 0]) : cross(d, [1, 0, 0])), e2 = cross(d, e1);
  const at = (P: V3) => { const v: V3 = [P[0] - q[0], P[1] - q[1], P[2] - q[2]]; return Math.atan2(dot(v, e2), dot(v, e1)); };
  const mid = at([s.c[0] * FT, s.c[1] * FT, s.c[2] * FT]);
  if (Math.abs(dot(N, e1) * Math.cos(mid) + dot(N, e2) * Math.sin(mid)) < 0.7) return null;
  return P => { let a = at(P) - mid; if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; return [dot(P, d), (mid + a) * r * FT]; };
}

/** v2.15.15: block's texture on an upright face: along the wall level (also a wall at 45 deg), its courses by the height: 8" each, a joint on the model's zero (B6's floor is 90 courses under it) */
const BLOCKED = new Set(['cmu', 'cmu_yellow', 'cmu_cream', 'spray_glaze', 'glazed_blue', 'glazed_orange', 'glazed_yellow', 'glazed_slate', 'glazed_white']), JOINT = 67 / 1024;
const cmuUV = (N: V3): ((P: V3) => [number, number]) | null => { const l = Math.hypot(N[0], N[2]); if (l < 0.7) return null; const a: V3 = [N[2] / l, 0, -N[0] / l]; return P => [dot(P, a), P[1] * 80 / 64 + JOINT * CMU_M]; };

/** v2.18.1: is this solid round about one of its axes: a ring of at least six faces, 46 degrees from one to the next at most (flat backs allowed)?  Then each of the ring's faces, by its number, with the
 *  normals of its two neighbours: at an edge the two share, the shading takes the mean of both */
const FLAT_LAYER = /^(str|col|brace|terrain|slurry|fdn|arch:(b\d|f\d|fdn|path|stair)):?/;
function ringOf(s: Solid): Map<number, V3[]> | null {
  if (s.cuts.length < 4 || s.smooth || FLAT_LAYER.test(s.tag)) return null;
  for (const x of [2, 1, 0]) {
    const [u, v] = [0, 1, 2].filter(i => i !== x), L: { k: number; n: V3; a: number }[] = []; let flat = true;
    for (let k = 0; k < 6 + s.cuts.length; k++) { const n: V3 = k < 6 ? [0, 0, 0] : s.cuts[k - 6].slice(0, 3) as V3; if (k < 6) n[k >> 1] = k & 1 ? -1 : 1; if (Math.hypot(n[u], n[v]) < 0.55) continue; L.push({ k, n, a: Math.atan2(n[v], n[u]) }); }
    if (L.length < 6) continue; L.sort((p, q) => p.a - q.a); const gap = L.map((p, i) => { let g = L[(i + 1) % L.length].a - p.a; if (g < 0 || L.length === 1) g += 2 * Math.PI; return g; }), wide = gap.filter(g => g > 0.81);
    if (wide.length > 2 || wide.some(g => g < 1.3)) flat = false; if (!flat) continue;
    const m = new Map<number, V3[]>(); L.forEach((p, i) => { const out: V3[] = [], pre = (i + L.length - 1) % L.length; if (gap[i] <= 0.81) out.push(L[(i + 1) % L.length].n); if (gap[pre] <= 0.81) out.push(L[pre].n); if (out.length) m.set(p.k, out); }); return m;
  }
  return null;
}
let rounded = 0;
/** v2.18.4: turned pieces that meet on one axis with one radius are one surface where they bend by less than 50 degrees: at each such circle the normals (away from the axis, along it) that meet there */
const RIMS = new Map<string, [number, number][]>();
const rim = (s: Solid, e: 1 | -1): { key: string; n: [number, number]; g: number } => {
  const A = s.basis[0], L = s.basis[2], q = s.prof!, r = Math.max(s.h[0] * (q.off ? 2 : 1), 0), rr = q.sl * e > 0 ? r - Math.abs(q.sl) * 2 * s.h[2] : r, g = (Math.abs(L[0]) > 1e-6 ? L[0] : Math.abs(L[1]) > 1e-6 ? L[1] : L[2]) > 0 ? 1 : -1, l = Math.hypot(1, q.sl);
  const p = [0, 1, 2].map(k => s.c[k] + A[k] * q.off + L[k] * e * s.h[2]); return { key: [...p, rr].map(v => (Math.round(v * 2000) / 2000 + 0).toFixed(4)).join() + s.mat, n: [1 / l, g * q.sl / l], g };
};
const allTurned = (L: Solid[]) => { const T = L.filter(s => s.prof);
  for (const s of T) for (const e of [1, -1] as const) { const { key, n } = rim(s, e), v = RIMS.get(key); if (v) v.push(n); else RIMS.set(key, [n]); }
  for (const s of T) s.prof!.ends = ([1, -1] as const).map(e => { const { key, n, g } = rim(s, e), m = RIMS.get(key)!.filter(v => v[0] * n[0] + v[1] * n[1] > 0.64); return [m.reduce((t, v) => t + v[0], 0), m.reduce((t, v) => t + v[1], 0) * g]; }) as [[number, number], [number, number]]; };
const profNormal = (s: Solid, l: V3, nL: V3): V3 | null => {
  const q = s.prof!, a = l[0] - q.off, b = l[1], r = Math.hypot(a, b); if (r < 1e-7) return null; const w = Math.hypot(1, q.sl), here: V3 = [a / r / w, b / r / w, q.sl / w]; if (dot(here, nL) < 0.9) return null;   // (its ends, a flat cut)
  const [x, y] = q.ends?.[l[2] > 0 ? 0 : 1] ?? [1, q.sl]; return unit([a / r * x, b / r * x, y]);
};

/** a solid's built faces into B, in metres (world) */
function addSolid(B: Grow, s: Solid, faces = s.faces, mat = s.mat) {
  if (s.text) {   // (v2.20.6: two triangles to a letter, its place on the sheet for texture coordinates)
    const k = [...Array(6).keys()].find(q => (faces >> q) & 1); if (k === undefined) return; const n: V3 = [0, 0, 0]; n[k >> 1] = k & 1 ? -1 : 1; const N = dirToWorld(s, n);
    for (const q of textQuads(s)) {
      const P = q.p.map(l => { const w = dirToWorld(s, l); return [(w[0] + s.c[0]) * FT, (w[1] + s.c[1]) * FT, (w[2] + s.c[2]) * FT] as V3; }), ids = P.map((p, j) => B.vert(p, N, q.uv[j]));
      const e = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], out = dot(cross(e(P[1], P[0]), e(P[2], P[0])), N) > 0; if (out) { B.tri(ids[0], ids[1], ids[2]); B.tri(ids[0], ids[2], ids[3]); } else { B.tri(ids[0], ids[2], ids[1]); B.tri(ids[0], ids[3], ids[2]); }
    }
    return;
  }
  const smooth = onGrade(s), top = s.c[1] + s.h[1]; if (smooth) smoothed++;
  const cf = s.cuts.length ? Array.from({ length: 6 + s.cuts.length }, (_, k) => solidFace(s.h, s.cuts, k)) : null;
  const lens = s.mat === 'lamp_lens' ? (s.h[0] < s.h[2] ? 0 : 2) : -1;   // (v2.21.10: a lens's light by how far from its middle line: U -1 .. 1 across it)
  const rings = s.prof ? null : ringOf(s); if (rings || s.smooth || s.prof) rounded++;
  for (let k = 0; k < 6 + s.cuts.length; k++) {
    if (!((faces >> k) & 1)) continue;
    const poly = meshFacePoly(s, k, cf); if (!poly) continue;
    let nL: V3, tL: V3, bL: V3;
    if (k < 6) { nL = [0, 0, 0]; nL[k >> 1] = k & 1 ? -1 : 1; const [u, v] = FACE_UV[k >> 1]; tL = [0, 0, 0]; tL[u] = 1; bL = [0, 0, 0]; bL[v] = 1; }
    else {   // a cut's face: its two axes from the solid's axis least along its normal
      nL = cf![k]!.n; const a = [0, 1, 2].reduce((m, i) => (Math.abs(nL[i]) < Math.abs(nL[m]) ? i : m), 0), e: V3 = [0, 0, 0]; e[a] = 1;
      tL = unit(cross(nL, e)); bL = cross(nL, tL);
    }
    const N0 = dirToWorld(s, nL), ring = s.round && Math.abs(dot(N0, s.round.d)) < 0.5 ? roundUV(s, N0) : BLOCKED.has(mat) ? cmuUV(N0) : null;
    const N = N0, T = dirToWorld(s, tL), Bt = dirToWorld(s, bL), ids: number[] = [];
    for (const l of poly) {
      const w = dirToWorld(s, l), x = w[0] + s.c[0]; let y = w[1] + s.c[1];
      if (smooth && Math.abs(y - top) < SURF_TOL) y = gradeEl(x) - 302;
      const P: V3 = [x * FT, y * FT, (w[2] + s.c[2]) * FT];
      let Nv = N; const near = rings?.get(k);
      if (s.smooth) Nv = s.smooth([x, y, w[2] + s.c[2]], N) ?? N;
      else if (s.prof) { const q = profNormal(s, l, nL); if (q) Nv = dirToWorld(s, q); }
      else if (s.round) { const r = s.round, v: V3 = [x - r.p[0], y - r.p[1], w[2] + s.c[2] - r.p[2]], h = dot(v, r.d), q = unit([v[0] - r.d[0] * h, v[1] - r.d[1] * h, v[2] - r.d[2] * h]), c = dot(q, N); if (Math.abs(c) > 0.9) Nv = c < 0 ? [-q[0], -q[1], -q[2]] : q; }   // (rails, tube steel)
      else if (near) {   // (the point lies on the edge to that neighbour whose plane it also meets)
        const off = (j: number, n: V3) => { void j; let d = 0; if (s.cuts.length) { const c = s.cuts.find(q => q[0] === n[0] && q[1] === n[1] && q[2] === n[2]); d = c ? c[3] : Math.abs(n[0]) * s.h[0] + Math.abs(n[1]) * s.h[1] + Math.abs(n[2]) * s.h[2]; } return Math.abs(dot(n, l) - d); };
        const q = near.filter((n, j) => off(j, n) < 1e-5 * (1 + Math.max(...s.h))); if (q.length) Nv = dirToWorld(s, unit([nL[0] + q[0][0], nL[1] + q[0][1], nL[2] + q[0][2]]));
      }
      ids.push(B.vert(P, Nv, lens >= 0 ? [w[lens] / s.h[lens], 0] : ring ? ring(P) : [dot(P, T), dot(P, Bt)]));   // metres along the face's axes, from the world's origin
    }
    for (let i = 1; i + 1 < ids.length; i++) B.tri(ids[0], ids[i], ids[i + 1]);
  }
}

const t0 = Date.now(); process.on('exit', () => console.log(`${rounded} pieces shaded round`));
const cullTxt = process.env.CULL ? fs.readFileSync(process.env.CULL, 'utf8') : '';   // (v2.14.2: the hidden faces as the page gets them: tools/baked_cull.mjs)
const S = buildSite({ baked: cullTxt ? await decodeBaked(cullTxt) : null }), w = S.world; allTurned(w.solids);
console.log(`site built: ${w.solids.length} solids, ${w.emitters.length} emitters (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
const groups = new Map<string, Grow>(), unknown = new Set<string>();
// v2.7.13: the trenches' cover plates, lifted aside in Unreal (WTCCover): each a mesh by itself, centred on the plate, and where it goes
const covers: { mesh: string; c: V3 }[] = [];
// v2.14.2, which mesh a face goes to: <layer>__<material>__<block>[__bolt | __in | __boltin].  Bolts and studs (70% of the triangles, each under 7") by
// themselves, in 48 ft blocks: Unreal keeps them out of the bounced light's rays and the body's way, and draws them no farther than they can be seen
// (unreal/scripts/build_site.py).  `in`: the faces inside the structure's concrete, drawn only while it is hidden (WTCSite); v2.18.0 `base`: those under the framing or the ground, the same.  A 96 ft block of over
// HEAVY triangles is split into 48 ft ones ("_h")
const isBolt = (s: Solid) => /:(bolt|anchor|stud):(head|nut|shank|end|washer)$/.test(s.tag) && Math.max(...s.h) < 0.3;
/** v2.17.2: a lamp's glass by its circuit: the nearest light of the list (a tube, a bulb, an EXIT sign's letters), that its breaker can darken it (WTCPlant) */
const circuitOf = (s: Solid): string => { const own = /:glow:([^:]+)$/.exec(s.tag); if (own) return `_c_${own[1]}`; if (s.mat !== 'lamp' && !s.mat.startsWith('lamp_lens') && s.mat !== 'exit_red') return ''; let best = 9, c = ''; for (const e of w.emitters) { const d = (e.c[0] - s.c[0]) ** 2 + (e.c[1] - s.c[1]) ** 2 + (e.c[2] - s.c[2]) ** 2; if (d < best) { best = d; c = e.circuit; } } return c && `_c_${c}`; };
// v2.22.9: the china of each of the restrooms' fixtures a mesh of its own: Lumen keeps the light of a mesh in at most 12 flat pictures; one made of twenty basins had black patches in the mirrors,
// and so had basins cut in two by a grid of 2 1/2 ft (v2.22.7).  (The chrome stays in the large blocks: by itself it is too small for any such picture, and black in a mirror whatever is set.)  One begins where another's name begins or the first of its pieces comes again: they are built one after another; it is called by the place of its middle
const fixtureAt = new Map<Solid, string>(); { let g: Solid[] = [], first = '', was = '', kind = '';
  const end = () => { if (!g.length) return; const m = [0, 1, 2].map(a => (Math.min(...g.map(s => s.c[a])) + Math.max(...g.map(s => s.c[a]))) / 2); for (const s of g) fixtureAt.set(s, m.map(v => Math.floor(v)).join('_')); g = []; };
  for (const s of w.solids) { const k = /:fixture:(closet|basin|urinal):/.exec(s.tag)?.[1]; if (!k) continue; const own = k + s.src.split(/: a (?:water closet|wash basin|urinal)/)[0]; if (own !== kind || s.src === first && was !== first) { end(); first = s.src; kind = own; } g.push(s); was = s.src; } end(); }
const blockKey = (s: Solid, b: number) => { const f = s.mat === 'china' ? fixtureAt.get(s) : undefined; return `${nameOf(s.tag)}__${s.mat}__${f ? `${f}_f` : `${Math.floor(s.c[0] / b)}_${Math.floor(s.c[1] / b)}_${Math.floor(s.c[2] / b)}`}${circuitOf(s)}`; };
// v2.15.15: the doors (WTCDoor): each group of pieces that moves as one (a leaf with all that is fixed to it, a closer's two arms) a mesh for each of its materials, about its own
// pivot; where that pivot is and how it is turned at 24 steps of the opening, in Unreal's centimetres, axes and degrees
const STEPS = 24, onDoors = new Set<Solid>(), doors: { label: string; layer: string; hinge: V3; reach: number; closer: boolean; rate: number; locked: string; mate: number; lift: boolean; lock: { at: V3; out: V3; back: V3; bar: boolean } | null; keyed: boolean; valve: { axis: V3; turns: number; rest: number; push: number } | null; start: boolean; plant: { id: string; kind: string; system: string; normal: boolean } | null; movers: { meshes: string[]; solid: boolean; at: V3[]; yaw: number[]; press: number; roll: number; key: number; car: boolean }[] }[] = [];
const doorMeshes: { mesh: string; c: V3; yaw: number; leaf: boolean }[] = [], toUE = (p: V3): V3 => [p[0] * 30.48, p[2] * 30.48, p[1] * 30.48];
w.doors.forEach((d, i) => {
  const k = d.lock ? lockOf(d) : null;
  const movers = d.movers.map((m, j) => {
    const by = new Map<string, Grow>(), at: V3[] = [], yaw: number[] = [];
    for (const q of m.parts) { onDoors.add(q.s); if (!q.s.faces || /:ctl$/.test(q.s.tag) /* (v2.22.11: "Big Blue"'s lenses and keys: instances, WTCBoard) */) continue; if (!PBR[q.s.mat]) unknown.add(q.s.mat); let B = by.get(q.s.mat); if (!B) by.set(q.s.mat, (B = new Grow())); addSolid(B, { ...q.s, c: q.o, basis: q.s.own }); }
    for (let k = 0; k <= STEPS; k++) { const a = m.at(k / STEPS); let y = -a.yaw * 180 / Math.PI; if (k) while (Math.abs(y - yaw[k - 1]) > 180) y += y > yaw[k - 1] ? -360 : 360; at.push(toUE(a.p)); yaw.push(y); }
    const meshes = [...by].map(([mat, B]) => { const mesh = `${nameOf(d.leaf.tag)}__${mat}__door_${String(i).padStart(2, '0')}_${j}`, p = m.at(0).p; groups.set(mesh, B); doorMeshes.push({ mesh, c: [p[0] * FT, p[1] * FT, p[2] * FT], yaw: yaw[0], leaf: j === 0 }); return mesh; });
    return { meshes, solid: j === 0, at, yaw, press: (m.press ?? 0) * 180 / Math.PI, roll: (m.roll ?? 0) * 180 / Math.PI, key: (m.key ?? 0) * 180 / Math.PI, ...(m.slide ? { slide: toUE(carried(m.slide, [0, 0, 0], m.at(0).yaw)) } : {}) /* (v2.22.11) */, car: /^elev:fe\d+:car:/.test(m.parts[0]?.s.tag ?? ''), cord: m.cord ? toUE(m.cord.b) : [0, 0, 0], ...(m.snap ? { snap: { axis: [m.snap.axis[0], m.snap.axis[2], m.snap.axis[1]], turns: m.snap.turns, from: m.snap.from, drop: m.snap.drop ? toUE(m.snap.drop) : [0, 0, 0] } } : {}) /* (v2.21.10) */ };
  });
  doors.push({ label: d.label, layer: nameOf(d.leaf.tag), hinge: toUE(d.hinge), reach: (d.reach ?? 3) * 30.48, closer: !!d.closer, rate: d.rate ?? 0.9, locked: d.locked, mate: d.mate ? w.doors.indexOf(d.mate) : -1, lift: !!d.lift, movers,
    // v2.15.23: the key cylinder (the leaf shut) and the valves' wheels
    lock: k ? { at: toUE(k.at), out: [k.out[0], k.out[2], k.out[1]], back: k.back ? toUE(k.back) : [0, 0, 0], bar: !!d.lock!.bar, ...(d.lock!.latch ? { latch: true } : {}) } : null, keyed: !!d.keyed, valve: d.valve ? { axis: [d.valve.axis[0], d.valve.axis[2], d.valve.axis[1]], turns: d.valve.turns, rest: d.valve.rest ?? 0, push: (d.valve.push ?? 0) * 30.48 } : null,
    // v2.17.0: how it stands at the start; its place in the plant (WTCPlant)
    start: !!d.valve && d.open > 0.5, plant: d.plant ? { id: d.plant.id, kind: d.plant.kind, system: d.plant.system, normal: d.plant.normal } : null });
});
// v2.16.0: the elevators (WTCElevator): each control's pieces and each lamp's a mesh of their own, one to a material, about the control's middle
const lifts = w.lifts.map((l, i) => {
  const of = new Map<Solid, string>(), pieces: { mesh: string; control: number; glow: string }[] = [], by = new Map<string, { B: Grow; o: V3; layer: string }>();
  for (const [name, list] of Object.entries(l.glow)) for (const s of list) of.set(s, name);
  const car: typeof pieces = [], put = (s: Solid, control: number, glow: string, o: V3, part = '', into?: { mesh: string }[], body = !!part) => {
    if (onDoors.has(s) || !s.faces) return; onDoors.add(s); if (!PBR[s.mat]) unknown.add(s.mat); const mesh = `${nameOf(s.tag)}__${s.mat}__lift_${i}_${part ? `car_${part}` : `${control < 0 ? 'x' : control}_${(glow || 'x').replace('@', '_')}`}`;
    let g = by.get(mesh); if (!g) { by.set(mesh, (g = { B: new Grow(), o, layer: nameOf(s.tag) })); groups.set(mesh, g.B); (into ? into.push({ mesh }) : (part ? car : pieces).push({ mesh, control, glow })); doorMeshes.push({ mesh, c: [o[0] * FT, o[1] * FT, o[2] * FT], yaw: 0, leaf: body /* (the body stands on the car's floor: v2.18.3) */ }); }
    addSolid(g.B, { ...s, c: [s.c[0] - o[0], s.c[1] - o[1], s.c[2] - o[2]] });
  };
  // v2.19.1: (the emergency exit bears the body, shut or open); a telephone's cord, about its fixed end; what turns with the car, about its axis
  l.controls.forEach((c, j) => { for (const s of c.parts) put(s, j, of.get(s) ?? '', c.at, '', undefined, !!c.swing); });
  const cords = l.controls.map((c, j) => { const L: { mesh: string }[] = []; for (const s of c.cord?.parts ?? []) put(s, j, '', c.cord!.a, `cord_${j}`, L, false); return L.map(q => q.mesh); });
  const spins = l.spins.map((q, j) => { const L: { mesh: string }[] = []; for (const s of q.parts) put(s, -1, '', q.at, `spin_${j}`, L, false); return { meshes: L.map(p => p.mesh), axis: [q.axis[0], q.axis[2], q.axis[1]], r: q.r * 30.48, up: !!q.up }; });
  for (const [s, name] of of) put(s, -1, name, l.controls[0].at);
  const CAR = `${l.tag}:car:`; for (const s of w.solids) if (s.tag.startsWith(`${CAR}light:tube`)) put(s, -1, 'tubes', l.controls[0].at);
  // v2.18.0: the car's own parts, each a mesh by itself: Lumen keeps the lamps' light on a mesh's faces in at most 12 flat pictures of it, and in the merged blocks of 96 ft the car's ceiling had none:
  // the light it throws back was missing, and the car went dark as one looked down (the user).  They are also what moves when the car travels
  // (v2.18.4: what is between the car and something that stays is stretched: a, b: how much of the car's way its foot and its head go: the hoist ropes, the compensating ropes under it, the travelling
  // cables, whose loop goes half as far)
  const WAY: Record<string, [number, number]> = { hoistrope: [1, 0], carrope: [0, 1], cablea: [0.5, 0], cableb: [0.5, 1], cableloop: [0.5, 0.5], cabler: [0.5, 1e-4], plunger: [2 / 3, 1], plungerb: [0, 1 / 3], headb: [1 / 3, 1 / 3], plungerc: [1 / 3, 2 / 3], headc: [2 / 3, 2 / 3] /* (v2.22.11: F.E. 5's jack; as src/render/lift_view.ts) */ }, span = new Map<string, [number, number]>();
  for (const s of w.solids) {
    if (!s.tag.startsWith(`${l.tag}:`)) continue; const m = s.tag.startsWith(CAR) ? /^\w+/.exec(s.tag.slice(CAR.length))?.[0] : undefined, own = /:hitch:rope$/.test(s.tag) ? 'hoistrope' : /:(carrope|cablea|cabler|cableb|cableloop|plungerb?)$/.exec(s.tag)?.[1] ?? (s.tag.startsWith(`${l.tag}:governor:arm`) ? 'governorarm' : m); if (!own || onDoors.has(s)) continue;
    put(s, -1, '', l.controls[0].at, own); if (WAY[own]) { const b = solidAABB(s), q = span.get(own) ?? [1e9, -1e9]; span.set(own, [Math.min(q[0], b.min[1]), Math.max(q[1], b.max[1])]); }
  }
  // v2.20.18: the counterweight, as it hangs with the car at its highest floor: its body; what is stretched: the compensating ropes under it, the hoist ropes over it (as far as the shaft is built)
  const weight: { mesh: string }[] = [], under: { mesh: string }[] = [], over: { mesh: string }[] = [], C = l.weight;
  if (C) { for (const s of w.solids) if (/^elev:fe50:cwrope$/.test(s.tag)) put(s, -1, '', l.controls[0].at, 'cwunder', under, false); for (const s of C.w.solids) /:cwhoist$/.test(s.tag) ? put(s, -1, '', l.controls[0].at, 'cwover', over, false) : put(s, -1, '', l.controls[0].at, 'cweight', weight, true); }
  const way = (mesh: string) => { const n = /_car_(\w+)$/.exec(mesh)![1], [a, b] = WAY[n] ?? [1, 1], [z0, z1] = span.get(n) ?? [0, 1]; return { mesh, a, b, z0: z0 * 30.48, z1: z1 * 30.48 }; };
  return { name: l.name, circuit: l.circuit, fast: l.fast ?? TRAVEL.fast, power: l.power ?? '', oil: l.oil ?? '', lower: l.lower ?? '', lights: l.lights ?? '', pump: l.pump ? toUE(l.pump) : null, half: (l.doors[0].reach ?? 2.25) + 0.35, doors: l.doors.map(d => w.doors.indexOf(d)), spins, controls: l.controls.map((c, j) => ({ id: c.id, label: c.label, move: moveOf(c.id), at: toUE(c.at), out: [c.out[0], c.out[2], c.out[1]], r: c.r * 30.48, way: (c.way ?? 0.067) * 2.54, far: (c.far ?? 5) * 30.48, both: !!c.both, slide: toUE(c.slide ?? [0, 0, 0]),
    pivot: toUE(c.swing?.pivot ?? [0, 0, 0]), axis: c.swing ? [c.swing.axis[0], c.swing.axis[2], c.swing.axis[1]] : [0, 0, 0], swing: (c.swing?.angle ?? 0) * 180 / Math.PI, cord: cords[j], cord_a: toUE(c.cord?.a ?? [0, 0, 0]), cord_b: toUE(c.cord?.b ?? [0, 0, 0]), through: (c.way3 ?? []).map(toUE), rides: c.rides ?? '' })), pieces, car: car.map(p => way(p.mesh)), weight: C ? { meshes: weight.map(p => p.mesh), under: under.map(p => p.mesh), over: over.map(p => p.mesh), low: C.low * 30.48, foot: C.foot * 30.48, head: C.head * 30.48, top: C.top * 30.48 } : null, floors: l.floors, landings: l.landings.map(q => ({ floor: q.floor, doors: q.doors.map(d => w.doors.indexOf(d)) })) };
});
// v2.17.0: the fans' and pumps' turning parts (WTCPlant): a mesh for each material, about a point of its shaft; and the air at the grilles and registers
const rotors = [...w.rotors].sort((a, b) => +!!a.quiet - +!!b.quiet) /* (a machine is heard at its first turning part: its wheel, not its motor's sheave) */.map((r, i) => {
  const by = new Map<string, { B: Grow; layer: string }>();
  // v2.19.12 (a fan's whole housing had been among what turns): what turns is balanced about its shaft, or it is not a rotor
  { let v = 0; const m = [0, 0, 0]; for (const s of r.parts) { const q = s.h[0] * s.h[1] * s.h[2]; v += q; for (let k = 0; k < 3; k++) m[k] += q * (s.c[k] - r.at[k]); } const a = m.reduce((t, x, k) => t + x * r.axis[k], 0), off = Math.hypot(...m.map((x, k) => x - a * r.axis[k])) / v; if (off > 0.03) throw new Error(`${r.label}: what turns is ${(off * 12).toFixed(1)} in off its shaft: is its housing among it?`); }
  for (const s of r.parts) {
    onDoors.add(s); if (!s.faces) continue; if (!PBR[s.mat]) unknown.add(s.mat); const mesh = `${nameOf(s.tag)}__${s.mat}__rotor_${String(i).padStart(2, '0')}`;
    let g = by.get(mesh); if (!g) { by.set(mesh, (g = { B: new Grow(), layer: nameOf(s.tag) })); groups.set(mesh, g.B); doorMeshes.push({ mesh, c: [r.at[0] * FT, r.at[1] * FT, r.at[2] * FT], yaw: 0, leaf: false }); }
    addSolid(g.B, { ...s, c: [s.c[0] - r.at[0], s.c[1] - r.at[1], s.c[2] - r.at[2]] });
  }
  return { label: r.label, unit: r.unit, at: toUE(r.at), axis: [r.axis[0], r.axis[2], r.axis[1]], rpm: r.rpm, reach: r.reach * 30.48, layer: [...by.values()][0]?.layer ?? '', meshes: [...by.keys()] };
});
// v2.18.2: the gauges' pointers, as the wheels: about a point of their pivots (WTCPlant turns them to what they read); what sounds, and where; the pipes as a net (tools/plans/b6_net.py)
const needles = w.needles.map((r, i) => {
  const by = new Map<string, Grow>();
  for (const s of r.parts) { onDoors.add(s); if (!s.faces) continue; if (!PBR[s.mat]) unknown.add(s.mat); const mesh = `${nameOf(s.tag)}__${s.mat}__needle_${String(i).padStart(2, '0')}`; let B = by.get(mesh); if (!B) { by.set(mesh, (B = new Grow())); groups.set(mesh, B); doorMeshes.push({ mesh, c: [r.at[0] * FT, r.at[1] * FT, r.at[2] * FT], yaw: 0, leaf: false }); } addSolid(B, { ...s, c: [s.c[0] - r.at[0], s.c[1] - r.at[1], s.c[2] - r.at[2]] }); }
  return { unit: r.unit, reads: r.reads, at: toUE(r.at), axis: [r.axis[0], r.axis[2], r.axis[1]], meshes: [...by.keys()] };
});
// v2.19.1: (each with what it is shown with, that it is silent when that is hidden); the ducts' and the large pipes' lines, the zones of air (tools/plans/b6_zones.py): WTCPlant's sounds
const sounders = w.sounders.map(s => ({ kind: s.kind, of: s.of, at: toUE(s.at), out: s.out ? [s.out[0], s.out[2], s.out[1]] : [0, 0, 0], layer: nameOf(s.kind === 'horn' ? 'fa:b6:horn' : s.kind === 'panel' ? 'fa:b6:cabinet' : s.kind === 'blow' ? 'mech:pipe:3_vent' : s.kind === 'intake' ? 'mech:ald' : s.kind === 'hum' ? 'elec:b6:mcc' : 'plumb:b6:hb'), size: s.size ?? 0 }));
const lines = [...(DUCTS.ducts as unknown as { name: string; pts: V3[]; size: number[][] }[]).map(d => ({ kind: 'duct', unit: d.name.split(',')[0], layer: nameOf(`mech:duct:${d.name.replace(/[ ,:]+/g, '_')}`), size: Math.max(d.size[0][1], d.size[0][2]) * 12, pts: d.pts.map(toUE), node: -1 })),
  ...(NET.lines as unknown as [number, string, number, string, V3[]][]).map(([node, kind, size, name, pts]) => ({ kind, unit: name, layer: nameOf(`mech:pipe:${name.replace(/["' ,.]+/g, '_')}`), size, node, pts: pts.map(q => toUE([q[0], q[1] - 302, q[2]])) /* (theirs are elevations) */ }))];   // (v2.19.13: stretch by stretch of the pipes' net)
const zones = ZONES.zones.map(z => ({ kind: z.kind, min: toUE([z.x0, z.y0 - 302, z.z0]), max: toUE([z.x1, z.y1 - 302, z.z1]) }));
// (v2.19.8, the user's 13a: the dust at a grille, the water at a bibb are shown and hidden with their own unit)
const vents = w.vents.map(v => ({ unit: v.unit, layer: nameOf(/^HB-/.test(v.unit) ? 'plumb:b6:hb' : /-(JAN|TAP|FLUSH)$/.test(v.unit) ? 'plumb:b4:faucet' : /^SV-/.test(v.unit) ? 'mech:pipe:3_vent' : `mech:duct:${v.unit}`), at: toUE(v.at), out: [v.out[0], v.out[2], v.out[1]], side: [v.side[0], v.side[2], v.side[1]], half: v.half.map(h => h * 30.48), speed: v.v * 30.48, drain: v.drain ? toUE(v.drain) : [0, 0, 0] }));
/** pieces that move as one about a point: a mesh for each material of each of them */
const pieces = (name: string, home: V3, parts: { s: Solid; o: V3; role: string }[]) => {
  const by = new Map<string, Grow>(), roles: string[] = [];
  for (const { s, o, role } of parts) { onDoors.add(s); if (!s.faces) continue; if (!PBR[s.mat]) unknown.add(s.mat); const mesh = `${nameOf(s.tag)}__${s.mat}__${name}_${role}`; if (!by.has(mesh)) roles.push(role); let B = by.get(mesh); if (!B) { by.set(mesh, (B = new Grow())); groups.set(mesh, B); doorMeshes.push({ mesh, c: [home[0] * FT, home[1] * FT, home[2] * FT], yaw: 0, leaf: false }); } addSolid(B, { ...s, c: o, basis: s.own ?? s.basis }); }
  return { meshes: [...by.keys()], roles };
};
// v2.22.11: a panel whose buttons ride on its leaves ("Big Blue", WTCBoard): its controls' places on the leaf, and one of each part, unseen deep under the building, that the game copies
const ue3 = (v: V3): V3 => [v[0], v[2], v[1]], boards = w.boards.map((b, i) => ({ name: b.name, feed: b.feed, layer: nameOf(b.tag), right: ue3(b.right), out: ue3(b.out), up: b.up * 30.48, leaves: b.leaves.map(d => w.doors.indexOf(d)), kinds: b.kinds, items: b.items.map(q => ({ ...q, at: toUE(q.at) })),
  parts: b.parts.map(q => ({ kind: q.kind, role: q.role, off: toUE(q.off), half: q.half.map(h => h * 30.48), meshes: pieces(`board_${i}_${q.kind < 0 ? 'key' : q.kind}_${q.role}`, [0, -150, 0], q.solids.map(o => ({ s: o, o: o.c, role: q.role }))).meshes })) }));
const heads = w.heads.map((h, i) => ({ at: toUE(h.at), out: [h.dir[0], h.dir[2], h.dir[1]], land: toUE(h.land), needs: h.needs, label: h.label, layer: nameOf(h.tag), ...(h.parts ? pieces(`head_${String(i).padStart(3, '0')}`, h.home!, h.parts) : { meshes: [], roles: [] }) }));   // v2.20.15: the sprinklers (WTCWater); v2.20.18: a concealed one's cover, link and deflector
// v2.20.18: the flashlight, about the hand that holds it, its light toward Unreal's +X; its pieces stand unseen, deep under the building: each person's own is made after them (WTCCharacter)
const torch = pieces('torch', [0, -150, 0], flashlight().solids.map(q => ({ s: q, o: q.c, role: 'torch' })));
// v2.20.16: where water leaves a floor and where a door lets it by (src/world/water.ts); what one takes in hand: its pieces a mesh for each material about its foot
const water = { drains: w.drains.map(p => ({ unit: '', at: toUE(p), size: 0 })), sumps: w.sumps.map(s => ({ unit: s.unit, at: toUE(s.at), size: s.gpm })), gates: gatesOf(w).map(g => ({ unit: String(g.door), at: toUE(g.at), size: g.r * 30.48 })) };
const items = w.items.map((r, i) => {
  const by = new Map<string, Grow>(), roles: string[] = [];      // (a mesh for each material of each of its parts: what moves by itself is turned by itself)
  for (const { s, o, role } of [...r.parts, ...(r.aside ?? []).flatMap(a => a.w.solids.map(q => ({ s: q, o: q.c, role: a.role })))]) { onDoors.add(s); if (!s.faces) continue; if (!PBR[s.mat]) unknown.add(s.mat); const mesh = `${nameOf(s.tag)}__${s.mat}__item_${String(i).padStart(2, '0')}_${role}`; if (!by.has(mesh)) roles.push(role); let B = by.get(mesh); if (!B) { by.set(mesh, (B = new Grow())); groups.set(mesh, B); doorMeshes.push({ mesh, c: [r.home[0] * FT, r.home[1] * FT, r.home[2] * FT], yaw: 0, leaf: true }); } addSolid(B, { ...s, c: o, basis: s.own ?? s.basis }); }
  return { name: r.name, kind: r.kind, home: toUE(r.home), holds: r.holds, reach: r.reach * 30.48, height: r.height * 30.48, layer: nameOf(r.tag), meshes: [...by.keys()], roles, marks: Object.fromEntries(Object.entries(r.marks).map(([k, v]) => [k, [v[0] * 30.48, v[2] * 30.48, v[1] * 30.48]])) };
});
const HEAVY = 150000, weight = new Map<string, number>();
for (const s of w.solids) if (!isBolt(s) && !onDoors.has(s)) { let n = 0; for (let f = s.faces; f; f &= f - 1) n += s.cuts.length ? 3 : 2; const k = blockKey(s, BLOCK); weight.set(k, (weight.get(k) ?? 0) + n); }
for (const s of w.solids) {
  if (!s.faces || onDoors.has(s)) continue;
  if (!PBR[s.mat]) unknown.add(s.mat);
  if (s.tag === 'arch:fdn:cover:plate') {
    const B = new Grow(), mesh = `${nameOf(s.tag)}__${s.mat}__cover_${String(covers.length).padStart(2, '0')}`, c: V3 = [s.c[0] * FT, s.c[1] * FT, s.c[2] * FT];
    addSolid(B, s); B.about(c); groups.set(mesh, B); covers.push({ mesh, c });
    continue;
  }
  // (v2.15.9: a painted wall's faces go to their paint's mesh, laid out as the block's: src/world/world.ts `paint`)
  const coats = new Map<string, number>(); if (s.paint) for (let k = 0; k < 6 + s.cuts.length; k++) { if (!((s.faces >> k) & 1)) continue; const f = solidFace(s.h, s.cuts, k); if (!f) continue; const m = faceMat(s, dirToWorld(s, f.n)); if (m !== s.mat) coats.set(m, (coats.get(m) ?? 0) | (1 << k)); }
  let coated = 0; for (const [m, mask] of coats) { coated |= mask; const k = blockKey({ ...s, mat: m }, BLOCK); let B = groups.get(k); if (!B) groups.set(k, (B = new Grow())); addSolid(B, s, mask, m); }
  // (v2.15.10: the sprayed fireproofing: with the architecture, so hiding that shows the steel)
  if (s.spray && s.faces & ~s.inner & ~s.base) { const k = blockKey({ ...s, tag: 'arch:sfrm', mat: 'sfrm' }, BLOCK / 2) + '_h'; let B = groups.get(k); if (!B) groups.set(k, (B = new Grow())); addSolid(B, coatOf(s), s.faces & ~s.inner & ~s.base); }
  const bolt = isBolt(s), key = blockKey(s, BLOCK), half = bolt || weight.get(key)! > HEAVY;
  for (const [faces, inn] of [[s.faces & ~s.inner & ~s.base & ~coated, ''], [s.faces & s.inner & ~coated, 'in'], [s.faces & s.base & ~coated, 'base']] as [number, string][]) {
    if (!faces) continue;
    const k = (half ? blockKey(s, BLOCK / 2) + '_h' : key) + (bolt || inn || s.flat ? `__${bolt ? 'bolt' : s.flat ? 'flat' : ''}${inn}` : '');
    let B = groups.get(k); if (!B) groups.set(k, (B = new Grow()));
    addSolid(B, s, faces);
  }
}
// v2.7.5: the ground beyond the site, out to 60 km (from the site's own extent and grade: ASSUMED level ground at El 315 far out).  Its inner
// edge runs 2 ft under the terrain's edge and 0.3 ft below its surface; the grade's two bends (x -300 and 800 ft) are on it.
{
  const B = new Grow(), [x0, z0] = SITE_EXTENT.min.map(v => v + 2), [x1, z1] = SITE_EXTENT.max.map(v => v - 2), R = 60000 / FT, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const inner: [number, number][] = [[x0, z0], [-300, z0], [800, z0], [x1, z0], [x1, z1], [800, z1], [-300, z1], [x0, z1]];
  const yIn = (x: number) => gradeEl(x) - 302 - 0.3, yOut = 315 - 302;
  const ringV = (x: number, y: number, z: number) => { const P: V3 = [x * FT, y * FT, z * FT]; return B.vert(P, [0, 1, 0], [P[0], P[2]]); };
  const ins = inner.map(([x, z]) => ringV(x, yIn(x), z));
  const outs = inner.map(([x, z]) => { const k = R / Math.max(Math.abs(x - cx), Math.abs(z - cz)); return ringV(cx + (x - cx) * k, yOut, cz + (z - cz) * k); });
  const up = (a: number, b: number, c: number) => {   // wound to face up
    const P = (i: number): V3 => [B.p[i * 3], B.p[i * 3 + 1], B.p[i * 3 + 2]], A = P(a), Bv = P(b), C = P(c);
    const n = cross([Bv[0] - A[0], Bv[1] - A[1], Bv[2] - A[2]], [C[0] - A[0], C[1] - A[1], C[2] - A[2]]);
    if (n[1] >= 0) B.tri(a, b, c); else B.tri(a, c, b);
  };
  for (let i = 0; i < inner.length; i++) { const j = (i + 1) % inner.length; up(ins[i], ins[j], outs[j]); up(ins[i], outs[j], outs[i]); }
  groups.set('site__ground__ring', B);
}
// the axis probes: 1 m cubes, centred 10 / 20 / 30 m along +x / +y / +z
const cube = (c: V3) => { const B = new Grow(); for (let a = 0; a < 3; a++) for (const sg of [-1, 1]) {
  const u = (a + 1) % 3, v = (a + 2) % 3, N: V3 = [0, 0, 0]; N[a] = sg; const ids: number[] = [];
  for (const [du, dv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const P: V3 = [...c] as V3; P[a] += sg * 0.5; P[u] += du * 0.5 * sg; P[v] += dv * 0.5; ids.push(B.vert(P, N, [P[u], P[v]])); }
  B.tri(ids[0], ids[1], ids[2]); B.tri(ids[0], ids[2], ids[3]);
} return B; };
const probes: [string, Grow][] = [['axisprobe_x', cube([10, 0, 0])], ['axisprobe_y', cube([0, 20, 0])], ['axisprobe_z', cube([0, 0, 30])]];

// ---- the GLB: one buffer, two views per mesh (vertices interleaved position + normal + texture coordinates; indices)
const mats = [...new Set([...groups.keys()].map(k => k.split('__')[1]))].sort().concat(['axisprobe']);
type Obj = Record<string, unknown>;
const json = { asset: { version: '2.0', generator: 'ExperienceWTC tools/unreal/export.ts' }, scene: 0, scenes: [{ name: 'Site', nodes: [] as number[] }],
  nodes: [] as Obj[], meshes: [] as Obj[], materials: [] as Obj[], accessors: [] as Obj[], bufferViews: [] as Obj[], buffers: [] as Obj[] };
for (const m of mats) {
  const d = PBR[m] ?? (m === 'axisprobe' ? { base: [1, 0, 1] as V3, rough: 1 } : FALLBACK);
  json.materials.push({ name: m, pbrMetallicRoughness: { baseColorFactor: [...d.base, d.alpha ?? 1], metallicFactor: d.metal ?? 0, roughnessFactor: d.rough }, ...(d.alpha !== undefined ? { alphaMode: 'BLEND', doubleSided: true } : {}) });
}
const chunks: Buffer[] = []; let off = 0, tris = 0;
const add = (b: Buffer) => { const pad = (4 - (b.length % 4)) % 4; chunks.push(b); if (pad) chunks.push(Buffer.alloc(pad)); const at = off; off += b.length + pad; return at; };
const emit = (name: string, mat: string, B: Grow) => {
  if (/[^\w-]/.test(name)) throw new Error(`a mesh's name Unreal would not keep: ${name}`);      // (v2.20.3: a space, an @: written as _ on the disk, and the build does not find it again)
  const vb = Buffer.alloc(B.nv * 32); const f = new Float32Array(vb.buffer, vb.byteOffset, B.nv * 8);
  for (let k = 0; k < B.nv; k++) {
    f.set(B.p.subarray(k * 3, k * 3 + 3), k * 8); f.set(B.n.subarray(k * 3, k * 3 + 3), k * 8 + 3); f.set(B.t.subarray(k * 2, k * 2 + 2), k * 8 + 6);
  }
  const ib = Buffer.from(B.i.buffer, B.i.byteOffset, B.ni * 4);
  const vAt = add(vb), iAt = add(Buffer.from(ib));
  const bv = json.bufferViews.length;
  json.bufferViews.push({ buffer: 0, byteOffset: vAt, byteLength: vb.length, byteStride: 32, target: 34962 }, { buffer: 0, byteOffset: iAt, byteLength: ib.length, target: 34963 });
  const ac = json.accessors.length;
  json.accessors.push({ bufferView: bv, byteOffset: 0, componentType: 5126, count: B.nv, type: 'VEC3', min: B.min, max: B.max },
    { bufferView: bv, byteOffset: 12, componentType: 5126, count: B.nv, type: 'VEC3' },
    { bufferView: bv, byteOffset: 24, componentType: 5126, count: B.nv, type: 'VEC2' },
    { bufferView: bv + 1, componentType: 5125, count: B.ni, type: 'SCALAR' });
  const mesh = json.meshes.length;
  json.meshes.push({ name, primitives: [{ attributes: { POSITION: ac, NORMAL: ac + 1, TEXCOORD_0: ac + 2 }, indices: ac + 3, material: mats.indexOf(mat) }] });
  json.scenes[0].nodes.push(json.nodes.length); json.nodes.push({ name, mesh });
  tris += B.ni / 3;
};
for (const [key, B] of [...groups].sort((a, b) => (a[0] < b[0] ? -1 : 1))) if (B.ni) emit(key, key.split('__')[1], B);
for (const [name, B] of probes) emit(name, 'axisprobe', B);
json.buffers.push({ byteLength: off });
const js = Buffer.from(JSON.stringify(json)), jsPad = Buffer.alloc((4 - (js.length % 4)) % 4, 0x20);
const head = Buffer.alloc(12), jh = Buffer.alloc(8), bh = Buffer.alloc(8);
const total = 12 + 8 + js.length + jsPad.length + 8 + off;
head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(total, 8);
jh.writeUInt32LE(js.length + jsPad.length, 0); jh.writeUInt32LE(0x4e4f534a, 4);
bh.writeUInt32LE(off, 0); bh.writeUInt32LE(0x004e4942, 4);
fs.mkdirSync(out, { recursive: true });
const glb = path.join(out, 'site.glb'), fd = fs.openSync(glb, 'w');
for (const b of [head, jh, js, jsPad, bh, ...chunks]) fs.writeSync(fd, b);
fs.closeSync(fd);

// ---- v2.7.10: the ways the body climbs (the viewer's world.ladders and world.climbs, src/engine/player.ts) and where the metal underfoot is a grating or a
// stair (its sound; the rest of the metal is told in Unreal by its mesh's material): for the walking body in Unreal, put in the map as one AWTCWays actor by
// unreal/scripts/build_ways.py.  Unlike the rest of the JSON, in Unreal's own centimetres and axes (X = x, Y = z, Z = y; the model's feet x 30.48)
const CM = 30.48;
function ways() {
  const ladders = w.ladders.map(l => ({ name: l.name, layer: nameOf(l.by.tag), hang: [l.x * CM, l.z * CM], wall: [l.nx, l.nz], bottom: l.bot * CM, top: l.top * CM,
    foot: [l.foot[0] * CM, l.foot[1] * CM], head: [l.head[0] * CM, l.head[1] * CM], rung: l.rung * CM }));
  const climbs = w.climbs.map(c => ({ layer: nameOf(c.by.tag), min: [c.x0 * CM, c.z0 * CM], max: [c.x1 * CM, c.z1 * CM], axis: c.axis === 0 ? 0 : 1,
    a: [c.a[0] * CM, c.a[1] * CM], b: [c.b[0] * CM, c.b[1] * CM], pace: c.pace ?? 0.4 }));
  // the gratings' and the stairs' (and ladders') solids, those within 6" of each other in one box
  const items: { kind: string; layer: string; min: V3; max: V3 }[] = [];
  for (const so of w.solids) {
    if (!so.collide || so.dynamic) continue;
    const k = underfootOf(so); if (k !== 'grate' && k !== 'stair') continue;
    const b = solidAABB(so); items.push({ kind: k, layer: nameOf(so.tag), min: [...b.min] as V3, max: [...b.max] as V3 });
  }
  items.sort((p, q) => p.min[0] - q.min[0]);
  const up = items.map((_, i) => i), root = (i: number): number => (up[i] === i ? i : (up[i] = root(up[i]))), G = 0.5;
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length && items[j].min[0] <= items[i].max[0] + G; j++) {
    const p = items[i], q = items[j];
    if (p.kind === q.kind && [1, 2].every(a => q.min[a] <= p.max[a] + G && p.min[a] <= q.max[a] + G)) up[root(j)] = root(i);
  }
  const boxes = new Map<number, { kind: string; layer: string; min: V3; max: V3; n: number }>();
  items.forEach((it, i) => { const r = root(i), b = boxes.get(r);
    if (!b) boxes.set(r, { ...it, min: [...it.min] as V3, max: [...it.max] as V3, n: 1 });
    else { for (const a of [0, 1, 2]) { b.min[a] = Math.min(b.min[a], it.min[a]); b.max[a] = Math.max(b.max[a], it.max[a]); } b.n++; } });
  const ue = (v: V3) => [v[0] * CM, v[2] * CM, v[1] * CM];
  const surfaces = [...boxes.values()].map(b => ({ kind: b.kind, layer: b.layer, min: ue(b.min), max: ue(b.max), solids: b.n }));
  return { units: 'Unreal cm and axes', ladders, climbs, surfaces };
}

// ---- the JSON: what is not geometry
const m3 = (v: V3): V3 => [v[0] * FT, v[1] * FT, v[2] * FT];
const sky = w.sky!, lumOf = (c: V3) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], sunLum = lumOf(sky.sunE);
const fwd = (yaw: number, pitch: number): V3 => [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];   // the player's / three's camera forward
const info = {
  version: JSON.parse(fs.readFileSync('package.json', 'utf8')).version, units: 'metres, glTF axes (y up, right-handed); the import maps them with the axis probes',
  materials: Object.fromEntries(mats.filter(m => m !== 'axisprobe').map(m => [m, { ...(PBR[m] ?? FALLBACK), ...(SCANS[m] ? { scanned: SCANS[m] } : {}) }])), unknownMaterials: [...unknown],
  sun: { towardSun: sky.sunDir, illuminanceLux: sunLum / 0.092903, color: sky.sunE.map(c => c / sunLum), label: sky.label },
  emitters: w.emitters.map(e => ({ id: e.id, c: m3(e.c), u: m3(e.u), v: m3(e.v), n: e.n, lumens: e.lumens, color: e.color, circuit: e.circuit, src: e.src, on: e.on })),
  spawn: { eye: m3(BENCH_SPAWN.p), forward: fwd(BENCH_SPAWN.yaw, BENCH_SPAWN.pitch) },   // the benchmark's warm-up and the tests: B6, where the walk began to v2.14.2
  start: { eye: m3(w.spawn.p), forward: fwd(w.spawn.yaw, w.spawn.pitch) },               // v2.14.3: where the walk begins
  stops: BENCH_STOPS.map(([name, p, yaw, pitch]) => ({ name, eye: m3(p), forward: fwd(yaw, pitch) })),
  meshes: json.meshes.length, triangles: tris, solids: w.solids.length,
  // v2.7.9: the plain-colour view's colours (sRGB, before each face's tone): its sky, and each material's (steel's own colours by what a piece
  // is are on its vertices); the menu test reads a plain face's colour off a picture against these
  plain: { sky: DEV_SKY, materials: Object.fromEntries(mats.filter(m => m !== 'axisprobe').map(m => [m, trueColor(m)])) },
  ways: ways(),
  systems: systemsMet(),   // v2.18.5: the visibility menu's
  doors, doorMeshes, lifts,   // v2.15.15; v2.16.0
  screens: w.screens.map(s => ({ of: s.of, own: s.own, at: toUE(s.at), right: [s.right[0], s.right[2], s.right[1]], out: [s.out[0], s.out[2], s.out[1]], w: s.w * 30.48, h: s.h * 30.48, line: s.line * 30.48, layer: nameOf(s.tag) })),   // v2.19.13
  rotors, needles, sounders, lines, zones, net: { ...NET, lines: undefined }, vents, heads, torch, boards, water, items, feeds: w.feeds, alarms: w.alarms,   // v2.17.0
  covers,   // v2.7.13: the trenches' cover plates: each one's mesh and its middle
};
fs.writeFileSync(path.join(out, 'site.json'), JSON.stringify(info, null, 1));
console.log(`terrain on the continuous grade: ${smoothed} solids`);
console.log(`trench covers, each by itself: ${covers.length}`);
console.log(`doors: ${doors.length} leaves, ${doorMeshes.length} meshes`);
console.log(`elevators: ${lifts.map(l => `${l.name}, ${l.controls.length} controls, ${l.pieces.length} meshes, ${l.car.length} of the car's own`).join('; ')}`);
console.log(`the plant: ${doors.filter(d => d.plant).length} valves and switches, ${rotors.length} turning machines, ${needles.length} gauges, ${sounders.length} horns and bibbs, ${NET.valves.length} valves in a net of ${NET.n} stretches, ${vents.length} grilles, ${w.feeds.length} feeds`);
console.log(`ways: ${info.ways.ladders.length} ladders, ${info.ways.climbs.length} steep stairs, ${info.ways.surfaces.length} gratings and stairs that sound (` +
  ['grate', 'stair'].map(k => `${k} ${info.ways.surfaces.filter(b => b.kind === k).length}`).join(', ') + ')');
console.log(`wrote ${glb}: ${json.meshes.length} meshes, ${(tris / 1e6).toFixed(2)} M triangles, ${(total / 1048576).toFixed(0)} MB; materials ${mats.length - 1}` +
  `${unknown.size ? ` (no PBR values for: ${[...unknown].join(', ')})` : ''}; ${w.emitters.length} fixtures; ${((Date.now() - t0) / 1000).toFixed(1)} s`);
