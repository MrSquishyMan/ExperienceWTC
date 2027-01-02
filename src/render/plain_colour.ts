// The viewer's colours (v2.6.2 as the "dev view"; nothing here needs three.js).  v2.14.1 (the user: "a true flat color per geometry, OR true textures
// applied without the ... lighting & shadow components"): the TRUE colours: the browser shows each material's own colour, flat (the mean of the texture
// Unreal lays on it); Unreal's True-Color view shows the textures themselves without light (WTCSite, unreal/scripts/build_plain.py), through the same
// trueTone, so the two agree.  The old colours by what a piece is (columns blue, connections orange, bolts black ..) stay for checking joints: ?code.
// In the browser a face is toned by the way it looks (top lightest, underside darkest), as nothing else parts two faces of one colour.
import type { V3 } from '../core/math';
import { inkOf } from '../gen/lettering';

/** the sky behind the plain-colour view (sRGB) */
export const DEV_SKY = 0xd6e0ea;
/** what the colours mean (the help, H) */
export const TRUE_KEY = "each material's own colour, without light: primed steel red-brown  ·  concrete grey  ·  plain steel dark grey  ·  rails yellow, black or steel";
export const DEV_KEY = 'columns, braces, wall steel: blue-gray  ·  beams, posts, hangers: red  ·  connections: orange  ·  bolts, studs: black\nslabs: light gray  ·  beam casings, curbs: green-gray  ·  foundations: tan  ·  foundation steel: brown  ·  block: terracotta';

const MAT: Record<string, number> = {
  concrete: 0xa9a598, slab: 0xc9c7be, slab_trowel: 0xc9c7be, dustproof: 0xbdbcb7, concrete_rough: 0xb3a78e, cmu: 0xc08a68, slurry: 0xb79f78, rock: 0x77746e, fill: 0x8f7a5c,
  filter_stone: 0x9d9a90, ballast: 0x86868a, steel_primer: 0xb5523f, steel: 0x8b8f96, rail: 0x7a4a33, timber: 0x5d4a3a, safety_yellow: 0xe3b320, black_paint: 0x2f3236, checker_plate: 0x9aa0a6, galv_deck: 0xb4b9bb, aluminum: 0xc3c8cc, rigid_insul: 0xa9c6de,
  enamel_grey: 0xaeb3a2, steel_bright: 0xb9bdbf, paint: 0xd9d6cc, plywood: 0xc7a36b, enamel: 0xe6e6e2, hm_door: 0x8a9094, cab_panel: 0xb9b4a8, rubber: 0x3a3a3c, water_dirty: 0x5f605a, lamp: 0xffffff, lamp_lens: 0xfbf8ea, lamp_lens_m: 0xefebd8, lamp_lens_e: 0xdcd7c2, fsp_red: 0xb5402e, brass: 0xa3783a, hose: 0xcbc1ab, sfrm: 0x978c7f, cmu_yellow: 0xd8c281, cmu_cream: 0xe2d2aa, spray_glaze: 0xeae8df, glazed_blue: 0x4a86bd, glazed_orange: 0xe5704f, glazed_slate: 0x626b74, glazed_white: 0xeae8e0, face_brick: 0x8c5b4a, vinyl_tile: 0x47474b, wall_tile: 0xdcd9ce, floor_tile: 0x7f7f7e, acoustic_tile: 0xdcd9ce, stair_paint: 0xd6c8a6, stair_grey: 0x5d6269, glow_paint: 0xe6dfa8, sign_cream: 0xe9e2c0, sign_red: 0xb3202a, exit_red: 0xb3202a, satin_chrome: 0xb7babd, porcelain: 0x8a6f58, glass: 0x9fc4d4,
  panel_blue: 0x5b83b0, lamp_green: 0x9be34a, lamp_white: 0xf6e0d8, lens_green: 0x2c5c2a, lens_blue: 0x28345e, lens_red: 0x7c2026, lamp_red: 0xff4a40, lens_green_lit: 0x5f9a2e, lens_cream: 0xb9b19a, lens_amber: 0x7a3526, lens_milk: 0x8d8b84, chw_green: 0x38a179, steam_red: 0xd26a4b, casing_cream: 0xd9ccad, equip_blue: 0x74859e, conduit_paint: 0xa3a6a8,
  equip_paint: 0x9eaaa6, equip_dark: 0x717d81, belt_guard: 0xe0b04b, galv_sheet: 0xc6c9cb, duct_canvas: 0xd4cfc3, valve_iron: 0x646467, valve_wheel: 0xc35341, filter_blue: 0x8ab0c6, filter_media: 0xe4e2d9, coil_fins: 0xdedfe0, coil_tube: 0xe0b091, jacket_white: 0xe6e6e3, jacket_canvas: 0xded8c9, pipe_black: 0x4b4b4d, copper: 0xe0b091, pipe_galv: 0xc3c5c6, cast_iron: 0x575553, panel_grey: 0xb4babc, conduit: 0xcbccce, breaker: 0x414143, gauge_face: 0xf2f2f0, straw: 0xc2a05a, china: 0xf0f0ec, mirror: 0xc9d3d6, black_gloss: 0x2a2a2c, glass_dark: 0x3b4144, paper_white: 0xefeeea, paper_brown: 0xb99a6e, band_green: 0x41a771, label_green: 0x1f5c48, band_yellow: 0xedd441, band_orange: 0xea9d41, fa_red: 0xd23535, carpet: 0x2a2733, petal_red: 0xc8232b, gold_plate: 0xe0c07a, petal_gold: 0xe3a92a, petal_orange: 0xd9772a, leaf_green: 0x3f6a35,
};
/** v2.14.1: each material's own colour (linear albedo): the mean of the texture it has in Unreal (the
 *  concretes, the primer, the deck and the plain steel: the user's textures' means), the rest as assumed there */
const CAST: V3 = [0.3317, 0.330, 0.3284];
export const TRUE_BASE: Record<string, V3> = {
  concrete: CAST, slab: CAST, slab_trowel: CAST, dustproof: [0.292, 0.292, 0.289], concrete_rough: CAST, cmu: [0.359, 0.341, 0.314], slurry: [0.438, 0.284, 0.164], rock: [0.155, 0.110, 0.070],
  fill: [0.322, 0.203, 0.100], filter_stone: [0.325, 0.310, 0.267], ballast: [0.260, 0.248, 0.219], ground: [0.16, 0.155, 0.145],
  steel_primer: [0.1234, 0.036, 0.0212], steel: [0.16, 0.16, 0.16], galv_deck: [0.3006, 0.312, 0.3248], aluminum: [0.80, 0.81, 0.82], checker_plate: [0.50, 0.50, 0.50],
  safety_yellow: [0.70, 0.56, 0.084], black_paint: [0.039, 0.039, 0.042], paint: [0.70, 0.69, 0.66], enamel: [0.80, 0.80, 0.78], plywood: [0.45, 0.33, 0.20],
  fsp_red: [0.45, 0.055, 0.03], brass: [0.36, 0.20, 0.06], hose: [0.60, 0.54, 0.42],
  sfrm: [0.285, 0.249, 0.2],
  cmu_yellow: [0.548, 0.394, 0.135], cmu_cream: [0.638, 0.50, 0.27], spray_glaze: [0.74, 0.73, 0.67], glazed_blue: [0.045, 0.16, 0.37], glazed_orange: [0.62, 0.12, 0.06], glazed_yellow: [0.60, 0.48, 0.085], glazed_slate: [0.095, 0.113, 0.132], glazed_white: [0.74, 0.732, 0.69], face_brick: [0.21, 0.10, 0.068], vinyl_tile: [0.05, 0.05, 0.056], wall_tile: [0.68, 0.665, 0.61], floor_tile: [0.2, 0.2, 0.195], acoustic_tile: [0.63, 0.615, 0.555],   // (v2.20.2: blue by the user's word, the shade ASSUMED; the band, the floor and the ceiling after the photograph of the orange elevator lobby)
  stair_paint: [0.56, 0.455, 0.27], stair_grey: [0.088, 0.098, 0.115], glow_paint: [0.72, 0.65, 0.32],
  lamp: [0.95, 0.96, 0.97], sign_cream: [0.78, 0.72, 0.50], sign_red: [0.45, 0.02, 0.025], exit_red: [0.45, 0.02, 0.025],
  enamel_grey: [0.42, 0.44, 0.36], steel_bright: [0.56, 0.57, 0.575], hm_door: [0.30, 0.31, 0.32], cab_panel: [0.48, 0.455, 0.40], rubber: [0.055, 0.055, 0.057], water_dirty: [0.115, 0.112, 0.098], satin_chrome: [0.55, 0.555, 0.55], rigid_insul: [0.50, 0.57, 0.64], rail: [0.30, 0.18, 0.11], timber: [0.12, 0.095, 0.075], porcelain: [0.44, 0.36, 0.29], glass: [0.84, 0.87, 0.85],
  // v2.17.0: the mechanical, plumbing and electrical work (ASSUMED: no sheet names a colour)
  lens_amber: [0.11, 0.024, 0.012], lens_milk: [0.27, 0.262, 0.235], chw_green: [0.022, 0.235, 0.115], steam_red: [0.5, 0.085, 0.04], casing_cream: [0.56, 0.46, 0.285], equip_blue: [0.105, 0.145, 0.225], conduit_paint: [0.27, 0.28, 0.285],   // (v2.18.0: after the photographs)
  equip_paint: [0.225, 0.27, 0.255], equip_dark: [0.1, 0.125, 0.135], belt_guard: [0.62, 0.3, 0.04], galv_sheet: [0.42, 0.435, 0.45], duct_canvas: [0.52, 0.48, 0.4], valve_iron: [0.075, 0.075, 0.08], valve_wheel: [0.4, 0.05, 0.03], filter_blue: [0.16, 0.3, 0.42], filter_media: [0.66, 0.64, 0.56], coil_fins: [0.6, 0.61, 0.62], coil_tube: [0.62, 0.3, 0.18], jacket_white: [0.68, 0.68, 0.65], jacket_canvas: [0.6, 0.55, 0.44], pipe_black: [0.04, 0.04, 0.043], copper: [0.62, 0.3, 0.18], pipe_galv: [0.4, 0.41, 0.42], cast_iron: [0.055, 0.052, 0.05], panel_grey: [0.32, 0.35, 0.36], conduit: [0.45, 0.46, 0.47], breaker: [0.03, 0.03, 0.032], gauge_face: [0.82, 0.82, 0.79], straw: [0.5, 0.34, 0.12], china: [0.82, 0.82, 0.79], mirror: [0.6, 0.66, 0.68], black_gloss: [0.02, 0.02, 0.021], glass_dark: [0.04, 0.045, 0.05], paper_white: [0.78, 0.77, 0.74], paper_brown: [0.45, 0.31, 0.16], band_green: [0.03, 0.26, 0.1], label_green: [0.012, 0.075, 0.045], band_yellow: [0.75, 0.52, 0.03], band_orange: [0.72, 0.22, 0.03], fa_red: [0.5, 0.02, 0.02],
  panel_blue: [0.07, 0.15, 0.30], lamp_green: [0.25, 0.70, 0.06], lamp_white: [0.92, 0.75, 0.68], lens_green: [0.015, 0.09, 0.012], lens_blue: [0.012, 0.02, 0.075], lens_red: [0.22, 0.012, 0.018], lamp_red: [0.95, 0.06, 0.045], lens_green_lit: [0.09, 0.30, 0.02], lens_cream: [0.44, 0.40, 0.30],   // v2.22.5, .11: "Big Blue", after the film of 1996
  carpet: [0.028, 0.024, 0.042], petal_red: [0.46, 0.022, 0.026], gold_plate: [0.72, 0.48, 0.2], petal_gold: [0.66, 0.36, 0.03], petal_orange: [0.6, 0.17, 0.022], leaf_green: [0.035, 0.1, 0.025],   // v2.22.2: the memorial on B2, after its photographs
};
/** how an albedo is shown without light: as evenly lit, a little under white (an albedo shown as it is looks like dusk: paper is 0.8, primer 0.1).  The same in
 *  unreal/scripts/build_plain.py OUT */
export const trueTone = (c: number) => (1.8 * c) / (1 + 0.8 * c);
export function trueColor(mat: string): number {
  mat = inkOf(mat);
  const b = TRUE_BASE[mat] ?? [0.5, 0.5, 0.5], ch = (v: number) => { const l = trueTone(v); return Math.round(255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055)); };
  return (ch(b[0]) << 16) | (ch(b[1]) << 8) | ch(b[2]);
}
/** a solid's colour by what it is (sRGB, 0xrrggbb): the ?code view */
export function devColor(s: { tag: string; mat: string }): number {
  const t = s.tag;
  if (s.mat === 'steel_primer' || s.mat === 'steel') {
    if (/bolt|stud|:head|:nut|shank/.test(t)) return 0x26272b;
    if (t.startsWith('str:')) return /:(conn|clip|angle)\b|:chan:angle/.test(t) ? 0xe08e2b : 0xb5523f;
    if (t.startsWith('fdn:')) return 0x8d5f49;
    if (/^(col|brace|strut|spandrel|truss|towerB)/.test(t)) return /^(col|towerB:col)/.test(t) ? 0x62788f : 0x8199af;
  }
  if (/^arch:b\d:(casing|collar|downstand|curb|hh)/.test(t)) return 0x8c978a;
  return MAT[s.mat] ?? 0xb0b0b0;
}
/** the fixed tone of a face by its world normal (y up): from above 1, sides 0.80 - 0.88, underside 0.62 */
export const devTone = (n: V3) => Math.min(1, 0.8 + 0.2 * Math.max(0, n[1]) - 0.18 * Math.max(0, -n[1]) + 0.08 * Math.abs(n[0]));
/** an sRGB channel (0 .. 1) to linear light (the standard sRGB curve) */
export const srgbToLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
