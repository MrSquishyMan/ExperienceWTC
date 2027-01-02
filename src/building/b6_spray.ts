// The sprayed fireproofing of B6 and B5 (v2.15.10).  The user, 2026-12-24: "it would likely cover all exposed steel", at these levels the asbestos-containing mineral fibre
// (BLAZE-SHIELD D up to Floor 38, NIST NCSTAR 1 ch. 5.6).  A-A-18: "spray-on fireproofing on diagonal bracing".  Colour and grain: 2MVC-007X, 6MVC-008X (Miscellaneous Unknown MERs).
//   thickness   1/2" on beams (the Port Authority's instruction of October 1969, NCSTAR 1 ch. 5.6.2); the bracing 1 3/16", as the columns of 14WF228 and over it stands between
//               (ASSUMED: no sheet or report read gives the bracing's)
//   column 704  (v2.15.20) in F.E. 50's shaft it has block on its north and west only, its flanges' tips stand bare in the shaft: 1 3/16", as a column of 14WF228 and over (14WF550); v2.20.5: on up to B3's slab (A-A-11, sub-level 3, draws the coat round its flanges' tips; the user: "the column has cmu in the webbing and not fireproofing")
//   not sprayed the plenum's pipe posts (v2.15.25, the user: "I don't think the steel posts need fireproofing inside the plenum or a shaft"), the other columns (3" block round every one), stairs, rails, ladders, elevator rails; steel cast in concrete
//   v2.22.11    (the user, 2027-01-01: "if a beam is fireproofed ALL exposed sides should be sprayed, especially in elevator shafts"; RULES 226) the framing of B3, B2 and B1 and the outer wall's struts: every piece that the air of a room or a shaft reaches
//               (`air` in the data, found in a map of the open space: tools/plans/b6_spray.ts), on every side that is not against a wall, a slab or a casing.  The one exception, his: what stands over a floor that lies beside it (the elevators' hardware beams): sprayed up
//               to the slab's underside alone (`over`); in an open shaft, with no floor beside it, all round.
// Where a face lies against a wall, a slab or a casing the coat stops: data/tower_a/b6_spray.json, by tools/plans/b6_spray.ts (run it when the walls or the steel change).
import type { World, Solid } from '../world/world';
import { solidAABB } from '../world/world';
import HOLD from '../../data/tower_a/b6_spray.json';
const SPRAYED = /^(str:b[45]|str:wls|str:plz|strut|brace|col:core:704):/, C903 = /^col:core:903:pl2$/, NOT = /:(stud|clip$)|^str:b5:post:/, BOT = 241.9 - 302, SOFFIT = 262.8 - 302, B3S = 273.3 - 302, FLOOR = 264.05 - 302, F3 = 273.9 - 302, B2S = 283.3 - 302, F2 = 283.9 - 302, B1S = 293.62 - 302, F1 = 293.9 - 302, F1S = 309.08 - 302;   // B4's slab: El 262.75 to 264; B3's to 274; B2's from 283.3 to 284; B1's from 293.62; Floor 1's from 309.08
export const sprayKey = (s: Solid) => `${s.tag}@${s.c.map(v => Math.round(v * 100)).join(',')}`;
/** v2.20.6 (the user: "cross bracing on b4 will be needing fireproofing- only those open to the room or shafts, if they are directly enclosed by CMU on both sides then they do not"): the bracing's pieces that B4's air reaches (tools/plans/b6_spray.ts) */
const SEEN4 = new Set((HOLD as unknown as { seen4?: string[] }).seen4 ?? []), OPEN4 = new Set([...((HOLD as unknown as { open4?: string[] }).open4 ?? []), ...SEEN4]);   // (seen4, v2.22.12: what else is seen from B4's rooms and pits: tools/plans/seen_steel.ts)
/** v2.21.7: the same for B3 */
const SEEN3 = new Set((HOLD as unknown as { seen3?: string[] }).seen3 ?? []), OPEN3 = new Set([...((HOLD as unknown as { open3?: string[] }).open3 ?? []), ...SEEN3]);   // (seen3: what else can be seen from B3's rooms, counted by rays: the outer wall's struts in the open bays, the corner bays' plates)
/** v2.22.2: B2: its bracing open to a room or a shaft (open2), and what else is seen from its floor and its pits: struts, corner bays, B1's few beams and connections without concrete (seen2: tools/plans/seen_steel.ts) */
const SEEN2 = new Set((HOLD as unknown as { seen2?: string[] }).seen2 ?? []), OPEN2 = new Set([...((HOLD as unknown as { open2?: string[] }).open2 ?? []), ...SEEN2]);
/** v2.23.2: the same for B1 (its bracing, open1; what else is seen from its floor, seen1); the framing of Floor 1 with the others' below (`air`) */
const SEEN1 = new Set((HOLD as unknown as { seen1?: string[] }).seen1 ?? []), OPEN1 = new Set([...((HOLD as unknown as { open1?: string[] }).open1 ?? []), ...SEEN1]);
/** v2.22.11: the framing of B3, B2, B1 and the struts: what the air of a room or a shaft reaches; what of it ends at a slab (El) */
const AIR = new Set((HOLD as unknown as { air?: string[] }).air ?? []), OVER = (HOLD as unknown as { over?: Record<string, number> }).over ?? {}, FRAME = /^(str:(b[123]|f1):(beam|conn|bolt|plate)|strut:)/;
/** v2.22.5: beam seats' stiffeners that stand in one of B2's finished walls: no coat; the two that reach its face have the wall's paint on their edge */
const IN_WALL: Record<string, string> = { 'str:b1:conn:3113a:stiffener@-6649,-1006,706': 'glazed_yellow', 'str:b1:conn:3118b:stiffener@6651,-1006,706': 'glazed_yellow', 'str:b1:conn:4903b:stiffener@1454,-1006,699': 'glazed_yellow', 'str:b1:conn:4902b:stiffener@442,-1001,687': '', 'str:b1:conn:5829a:stiffener@-5000,-970,7190': '' };
/** what a piece would have, before the faces against walls are taken off; null: not sprayed */
export function sprayOf(s: Solid, seek = false /* the generator's: any bracing at B4 to B1 */): { t: number; top?: number; foot?: number } | null {
  const b1 = /^str:(b[123]|f1):(beam|conn|bolt|plate|angle)/.test(s.tag) || /^str:plz:/.test(s.tag) && SEEN1.has(sprayKey(s));
  if (/^steel/.test(s.mat) && FRAME.test(s.tag) && !NOT.test(s.tag) && Math.max(Math.abs(s.c[0]), Math.abs(s.c[2])) <= 106) { const k = sprayKey(s); if (seek && solidAABB(s).min[1] < F1S + 1 || AIR.has(k)) return IN_WALL[k] === undefined ? { t: 0.5 / 12, ...(OVER[k] === undefined || SEEN3.has(k) ? {} : { top: OVER[k] - 302 }) } : null; }
  // (v2.22.12: column 903's east plate stands bare in shaft 7 on B4: from that floor to B3's slab)
  if (C903.test(s.tag) && s.c[0] > -24.5 && solidAABB(s).min[1] < BOT && solidAABB(s).max[1] > B3S) return { t: 1.1875 / 12, foot: FLOOR, top: B3S };
  if (!/^steel/.test(s.mat) || !SPRAYED.test(s.tag) && !b1 || NOT.test(s.tag) || Math.max(Math.abs(s.c[0]), Math.abs(s.c[2])) > 106) return null;
  // (v2.22.12: the floor beams that stand up over the floor of a pit on B4: coated over the slab as under it)
  if (/^str:b4:(beam|conn|bolt)/.test(s.tag) && SEEN4.has(sprayKey(s))) return { t: 0.5 / 12 };
  if (b1) return (SEEN1.has(sprayKey(s)) || SEEN2.has(sprayKey(s)) || SEEN3.has(sprayKey(s)) || SEEN4.has(sprayKey(s))) && IN_WALL[sprayKey(s)] === undefined ? { t: 0.5 / 12 } : null;
  const b = solidAABB(s), br = /^(brace|strut)/.test(s.tag), k = br ? sprayKey(s) : '', o4 = br && OPEN4.has(k), o3 = br && OPEN3.has(k), o2 = br && OPEN2.has(k), o1 = br && OPEN1.has(k), low = b.min[1] <= SOFFIT, c704 = /^col:core:704:/.test(s.tag); if (b.max[1] < BOT || !low && !(c704 && b.min[1] < F1S - 1) && !(br && (o4 || o3 || o2 || o1 || seek && b.min[1] < F1S - 1))) return null;   // (the webs between a brace's plates begin over B4's floor)
  const t = (/^(brace|col)/.test(s.tag) ? 1.1875 : 0.5) / 12; if (c704) return { t, ...(b.max[1] > FLOOR ? { top: F1S } : {}) };   // (704: bare to the freight shafts up to Floor 1: v2.23.2)
  if (o1) return { t, ...(b.max[1] > F1S ? { top: F1S } : {}), ...(!o2 && !o3 && !o4 && !low && b.min[1] < F1 ? { foot: F1 } : {}) };
  if (o2) return { t, ...(b.max[1] > B1S ? { top: B1S } : {}), ...(!o3 && !o4 && !low && b.min[1] < F2 ? { foot: F2 } : {}) };
  const top = o3 && (o4 || !low || SEEN3.has(k)) ? B2S : o4 ? B3S : SOFFIT; return { t, ...(b.max[1] > (top === SOFFIT ? FLOOR : top) ? { top } : {}), ...(o3 && !o4 && !low && b.min[1] < F3 ? { foot: F3 } : {}) };
}
export function sprayB6(w: World): { notes: string[] } {
  const H = HOLD.hold as Record<string, number>; let n = 0;
  for (const s of w.solids) { if (/:stiffener$/.test(s.tag)) { const m = IN_WALL[sprayKey(s)]; if (m) s.paint = [{ mat: m, dirs: [[0, 0, 1], [1, 0, 0], [-1, 0, 0], [0, -1, 0]] }]; } const q = sprayOf(s); if (!q) continue; const hold = C903.test(s.tag) ? 44 /* (its broad sides and its south end open, the north end against the wall) */ : H[sprayKey(s)] ?? 0; if (hold < 0) continue; s.spray = { ...q, hold }; n++; }
  return { notes: [`B6 / B5 sprayed fireproofing: ${n} pieces of steel`] };
}
