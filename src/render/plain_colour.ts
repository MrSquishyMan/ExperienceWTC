// The plain-colour view's colours (v2.6.2 as the "dev view"; v2.7.9: out of dev_view.ts, which draws them in the browser, so that the
// Unreal export (tools/unreal/export.ts) gives every face the same colour for Unreal's plain-colour view; nothing here needs three.js).
// Every solid in one flat colour by what it is; the only tone is fixed by the way a face looks (top lightest, underside darkest).
import type { V3 } from '../core/math';

/** the sky behind the plain-colour view (sRGB) */
export const DEV_SKY = 0xd6e0ea;
/** what the colours mean (the help, H) */
export const DEV_KEY = 'columns, braces, wall steel: blue-gray  ·  beams, posts, hangers: red  ·  connections: orange  ·  bolts, studs: black\nslabs: light gray  ·  beam casings, curbs: green-gray  ·  foundations: tan  ·  foundation steel: brown  ·  block: terracotta';

const MAT: Record<string, number> = {
  concrete: 0xa9a598, slab: 0xc9c7be, slab_trowel: 0xc9c7be, concrete_rough: 0xb3a78e, cmu: 0xc08a68, slurry: 0xb79f78, rock: 0x77746e, fill: 0x8f7a5c,
  filter_stone: 0x9d9a90, ballast: 0x86868a, steel_primer: 0xb5523f, steel: 0x8b8f96, rail: 0x7a4a33, timber: 0x5d4a3a, safety_yellow: 0xe3b320, black_paint: 0x2f3236, checker_plate: 0x9aa0a6, galv_deck: 0xb4b9bb, aluminum: 0xc3c8cc, rigid_insul: 0xa9c6de,
  paint: 0xd9d6cc, plywood: 0xc7a36b, enamel: 0xe6e6e2, hm_door: 0x8a9094, porcelain: 0x8a6f58, glass: 0x9fc4d4,
};
/** a solid's colour (sRGB, 0xrrggbb) */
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
