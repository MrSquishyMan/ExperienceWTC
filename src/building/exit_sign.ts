// The enamelled "Emergency EXIT" plate outside a stair's door (v2.15.14).  After the user's photograph of the one from B3, Stairway B: all its places and letters measured on the photograph;
// the plate taken as 16" x 18.6" (ASSUMED: the user: "not tiny but not huge").  Its text where the photograph's is torn away: "Fire door exits to" (the e is there), "street level only".
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { Kit } from '../gen/kit';
import { printed, textWidth } from '../gen/lettering';
const IN = 1 / 12, i = (v: number) => v * IN, UP: V3 = [0, 1, 0], WHITE = 'enamel', RAISED = i(0.07);
export const EXIT_W = i(16), EXIT_H = i(18.6);
/** o: the plate's middle on the face it hangs on; z along it, `into` from the reader to it; lines: floor, stairway, level */
export function exitSign(w: World, o: V3, z: V3, into: V3, lines: string[], where: string) {
  const src = `the user, 2026-12-24 (photograph of the sign from B3, Stairway B): "Emergency EXIT" at ${where}`, T = i(0.06), fl = -into[2] * z[0] + into[0] * z[2] < 0, q = fl ? 1 : -1;   // (fl: z runs from right to left as it is read; the reader's right: into x up)
  const K = new Kit(w, { o, z, y: UP, d: into }, src, 'arch:sign'), F = new Kit(w, { o: K.at(0, 0, -T), z, y: UP, d: into }, src, 'arch:sign'), W = EXIT_W / 2, H = EXIT_H / 2;
  const X = (v: number) => q * (W - i(v)), Y = (v: number) => H - i(v), R = RAISED, INK = 'black_paint';   // (inches from the plate's left edge, as it is read, and from its top)
  K.box(-W, -H, -T, W, Y(3.8), 0, 'sign_cream', 'its plate, enamelled steel', 'plate'); K.box(-W, Y(3.8), -T, W, H, 0, 'sign_red', 'its plate, the red head', 'plate');
  const line = (y: number) => F.box(-W + i(0.9), Y(y) - i(0.02), -R, W - i(0.9), Y(y) + i(0.02), 0, INK, 'a rule', 'letter');
  const text = (t: string, x: number, y: number, h: number, mat = INK, room = 0) => { const k = room ? Math.min(h, i(room) / textWidth(t)) : h; printed(F, t, X(x), Y(y), k, mat, 'its letters', 'letter', fl, true); };   // (v2.20.6: enamel is flat: printed)
  const wide = (t: string, h: number) => (textWidth(t) * h) / IN;
  text('Emergency', 0.95, 2.76, i(1.9), WHITE, 14.1);
  { const h = i(4.62), n = 14.1; let x = 0.95; for (const c of 'EXIT') { printed(F, c, X(x), Y(8.74), h, 'sign_red', 'its letters', 'letter', fl, true); x += wide(c, h) + (n - [...'EXIT'].reduce((v, g) => v + wide(g, h), 0)) / 3; } }
  line(9.05); text('No Trespassing-Authorized Personnel Only', 0.95, 9.87, i(0.5), INK, 13.6); line(10.1);
  text('Fire door exits to', 0.95, 11.3, i(0.87)); text('street level only', 0.95, 12.45, i(0.87)); text('No Re-Entry.', 0.95, 13.6, i(0.87)); line(14.2);
  [['Floor', lines[0], 0], ['Stairway', lines[1], 0.5], ['Level', lines[2], 1]].forEach(([a, b, at]) => { const x = (l: number) => 0.95 + (14.1 - l) * (at as number); text(a as string, x(wide(a as string, i(0.43))), 14.86, i(0.43)); text(b as string, x(wide(b as string, i(0.83))), 15.82, i(0.83)); }); line(16.1);
  ['Use only during emergency', 'Violators will be prosecuted', 'Keep this door closed'].forEach((t, n) => text(t, 0.95, 16.72 + 0.68 * n, i(0.42)));
  // no smoking: a red ring and bar over a cigarette
  const cx = X(14.25), cy = Y(17.35), disc = (r: number, a: number, b: number, mat: string, what: string) => F.turn([cx, cy, 0], 'd', [[-b, i(r)], [-a, i(r)]], mat, what, 'mark');
  disc(0.78, 0, R, 'sign_red', 'no smoking: its ring'); disc(0.62, R, 2 * R, 'sign_cream', 'no smoking: its field'); F.box(cx - i(0.42), cy - i(0.07), -3 * R, cx + i(0.42), cy + i(0.07), -2 * R, INK, 'no smoking: the cigarette', 'mark');
  { const a = i(0.62) * Math.SQRT1_2, b = i(0.075) * Math.SQRT1_2; F.prism([cx, cy, 0], [1, 0, 0], UP, [0, 0, 1], ([[a - b, -a - b], [a + b, -a + b], [-a + b, a + b], [-a - b, a - b]] as [number, number][]).map(([u, v]) => [-q * u, v] as [number, number]), -4 * R, -3 * R, 'sign_red', 'no smoking: its bar', 'mark'); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) F.slotted([a * (W - i(0.4)), b * (H - i(0.4)), 0], -1, i(0.36), 'satin_chrome', 'a screw', 'screw');
}
/** The re-entry sign on the stair's side of a stair's door (v2.15.22; the user: "Stairwell (interior) is missing the sign on the door that says the re-entry data"; "remember i said 106 image is the
 *  most up to date").  After `106 Floor Stairs.png` (Stairway C): a black head with cream letters, black letters under it, "No Smoking" with its mark and "Stairways are for emergency use only." small at the
 *  foot; its places and letters measured on the photograph (the plate 16" x 17" by the door's width).  106 allows re-entry; these say NO RE-ENTRY and no more
 *  (v2.18.0, the user: "just make them all no reentry until I have a list for you"; re-entry is on every third floor, "but some spots are weird") */
export const RE_W = i(16), RE_H = i(17);
export function reentrySign(w: World, o: V3, z: V3, into: V3, lines: string[], where: string) {
  const src = `the user, 2026-12-25 (106 Floor Stairs.png): the re-entry sign at ${where}, Floor ${lines[0]}, Stairway ${lines[1]}; no re-entry until the user has a list of the floors`, T = i(0.06), fl = -into[2] * z[0] + into[0] * z[2] < 0, q = fl ? 1 : -1, INK = 'black_paint', CREAM = 'sign_cream', R = RAISED;
  const K = new Kit(w, { o, z, y: UP, d: into }, src, 'arch:sign'), F = new Kit(w, { o: K.at(0, 0, -T), z, y: UP, d: into }, src, 'arch:sign'), W = RE_W / 2, H = RE_H / 2, X = (v: number) => q * (W - i(v)), Y = (v: number) => H - i(v);
  const text = (t: string, y: number, h: number, room = 14.6, up = R, mat = INK) => printed(F, t, X(0.7), Y(y), Math.min(i(h), i(room) / textWidth(t)), mat, 'its letters', 'letter', fl, true, up);
  K.box(-W, -H, -T, W, H, 0, CREAM, 'its plate', 'plate');
  F.box(-W + i(0.2), Y(5.3), -R, W - i(0.2), Y(0.25), 0, INK, 'its black head', 'letter'); text('NO RE-ENTRY', 3.75, 2.6, 14.6, 2 * R, CREAM);
  text('NO RE-ENTRY ON', 7.7, 1.75); text('THIS FLOOR.', 9.9, 1.75);
  text('No Smoking', 14.55, 0.5); text('Stairways are for emergency use only.', 15.75, 0.5);
  const cx = X(5.4), cy = Y(14.35), disc = (r: number, a: number, b: number, mat: string, what: string) => F.turn([cx, cy, 0], 'd', [[-b, i(r)], [-a, i(r)]], mat, what, 'mark');   // no smoking: a ring and bar over a cigarette
  disc(0.42, 0, R, INK, 'no smoking: its ring'); disc(0.33, R, 2 * R, CREAM, 'no smoking: its field'); F.box(cx - i(0.22), cy - i(0.04), -3 * R, cx + i(0.22), cy + i(0.04), -2 * R, INK, 'no smoking: the cigarette', 'mark');
  { const a = i(0.33) * Math.SQRT1_2, b = i(0.04) * Math.SQRT1_2; F.prism([cx, cy, 0], [1, 0, 0], UP, [0, 0, 1], ([[a - b, -a - b], [a + b, -a + b], [-a + b, a + b], [-a - b, a - b]] as [number, number][]).map(([u, v]) => [-q * u, v] as [number, number]), -4 * R, -3 * R, INK, 'no smoking: its bar', 'mark'); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) F.slotted([a * (W - i(0.5)), b * (H - i(0.55)), 0], -1, i(0.3), 'satin_chrome', 'a screw', 'screw');
}
