// Small hardware the hand meets, drawn once for the whole project (v2.20.7, the user: "key holes, buttons, switches, etc all over the project could be improved ... just a rectangle on a cylinder .. keyholes currently appear as a black
// rectangle on a circle"): a pin tumbler lock's plug with its broached keyway, a rotary disconnect's lever, a selector's knob, a key left in its switch.  Sizes ASSUMED from common hardware; inches in, the kit's frame (d toward the reader or
// away from them: `out`, +1 or -1).
import type { V3 } from '../core/math';
import type { P2 } from './plate';
import type { Kit } from './kit';
const i = (v: number) => v / 12, O: V3 = [0, 0, 0];
/** half a circle's points about (x, y), radius r, from angle a to b */
export const arc = (x: number, y: number, r: number, a: number, b: number, n: number): P2[] => Array.from({ length: n + 1 }, (_, k) => { const t = a + (b - a) * k / n; return [x + r * Math.cos(t), y + r * Math.sin(t)]; });
/** a plug of radius r (in) standing `up` out of the face at d (ft), its rim eased, its keyway: a slot with the two wards' steps of a five pin key's section, open at the plug's face, a cone worn round its mouth */
export function plug(K: Kit, z: number, y: number, d: number, out: number, r: number, up: number, mat: string, what: string, tag: string, slot = 'black_paint') {
  const at: V3 = [z, y, d], e = Math.min(0.03, r * 0.12), was = K.fine; K.fine = true;
  K.turn(at, 'd', [[0, i(r)], [out * i(up - e), i(r)], [out * i(up), i(r - e)]], mat, `${what}: its plug`, tag); K.fine = was;
  const h = r * 0.66, w = r * 0.085, f0 = d + out * i(up), f1 = d + out * i(up + 0.006), S = (a0: number, b0: number, a1: number, b1: number) => K.box(z + i(a0), y + i(b0), Math.min(f0, f1), z + i(a1), y + i(b1), Math.max(f0, f1), slot, `${what}: its keyway`, tag);
  S(-w, -h, w, -h * 0.28); S(-w * 2.3, -h * 0.28, w * 0.6, h * 0.12); S(-w * 0.6, h * 0.12, w * 2.1, h * 0.46); S(-w, h * 0.46, w, h);
}
/** a rotary disconnect's handle about O, pointing up (y): a hub with a shoulder, a lever that narrows to a round end with a rib to grip and a hole for the padlock's shackle; its colours: the hub's, the lever's */
export function rotary(K: Kit, l: number, hub: string, bar: string, what: string, tag: string) {
  K.fine = true; K.turn(O, 'd', [[0, i(0.7)], [i(0.1), i(0.72)], [i(0.42), i(0.66)], [i(0.5), i(0.6)]], hub, `${what}'s hub`, tag); K.turn(O, 'd', [[i(0.98), i(0.34)], [i(1.04), i(0.3)], [i(1.07), i(0.2)]], 'satin_chrome', `${what}'s screw cap`, tag); K.fine = false;
  const a = i(0.52), b = i(0.33), L = l - b, t = Math.asin((a - b) / L), lever = (g: number, d0: number, d1: number, m: string) => K.prism(O, [1, 0, 0], [0, 1, 0], [0, 0, 1], [...arc(0, 0, a - g, Math.PI - t, 2 * Math.PI + t, 9), ...arc(0, L, b - g, t, Math.PI - t, 7)], d0, d1, m, what, tag);
  lever(0, i(0.5), i(0.9), bar); lever(i(0.06), i(0.9), i(0.98), bar);
  K.prism(O, [1, 0, 0], [0, 1, 0], [0, 0, 1], [...arc(0, l * 0.36, i(0.13), Math.PI, 2 * Math.PI, 6), ...arc(0, L - i(0.5), i(0.1), 0, Math.PI, 6)], i(0.98), i(1.16), bar, `${what}'s grip`, tag); K.turn([0, L, 0], 'd', [[i(0.98), i(0.13)], [i(0.985), i(0.13)]], 'black_paint', `${what}'s hole for a padlock`, tag);
}
/** a selector's knob about O: a skirted round base, an oval grip across it, a white line at the end that points up */
export function selector(K: Kit, r: number, mat: string, what: string, tag: string) {
  K.fine = true; K.turn(O, 'd', [[0, i(r)], [i(0.16), i(r)], [i(0.22), i(r * 0.92)]], mat, `${what}: its skirt`, tag); K.fine = false; const w = i(r * 0.34), h = i(r * 0.98);
  const grip = (g: number, d0: number, d1: number) => K.prism(O, [1, 0, 0], [0, 1, 0], [0, 0, 1], [...arc(0, -h + w, w - g, Math.PI, 2 * Math.PI, 6), ...arc(0, h - w * 0.7, w * 0.7 - g, 0, Math.PI, 6)], d0, d1, mat, `${what}: its grip`, tag);
  grip(0, i(0.22), i(0.56)); grip(i(0.04), i(0.56), i(0.6)); K.box(-i(0.03), h * 0.35, i(0.6), i(0.03), h * 0.86, i(0.606), 'enamel', `${what}: its pointer's line`, tag);
}
/** a key left in the plug at O: its blade, its round bow with a hole for the ring */
export function keyIn(K: Kit, d: number, mat: string, what: string, tag: string) {
  K.box(-i(0.035), -i(0.15), i(d), i(0.035), i(0.15), i(d + 0.32), mat, `${what}: its shank`, tag);
  const c: V3 = [0, 0, i(d + 0.32 + 0.4)], n = 16; for (let k = 0; k < n; k++) { const p = (r: number, q: number): P2 => [i(r) * Math.cos(2 * Math.PI * q / n), i(r) * Math.sin(2 * Math.PI * q / n)]; K.prism(c, [0, 1, 0], [0, 0, 1], [1, 0, 0], [p(0.14, k), p(0.43, k), p(0.43, k + 1), p(0.14, k + 1)], -i(0.035), i(0.035), mat, `${what}: its bow`, tag); }
}
/** strut channel, 1 5/8" wide, No. 12 metal (v2.20.7, the user: the one behind the fire alarm cabinets, everywhere, "flat side up not open side"): its flat, slotted back in the plane through P, its open side the way `open` looks, two sides
 *  with lips turned in; from l0 to l1 (ft) along `along`, `deep` inches: 1 5/8" or the shallow 13/16".  `slots`: none where nobody sees its back */
export function strutBar(K: Kit, P: V3, along: V3, open: V3, l0: number, l1: number, deep: number, mat: string, what: string, tag: string, slots = true) {
  const S: V3 = [along[1] * open[2] - along[2] * open[1], along[2] * open[0] - along[0] * open[2], along[0] * open[1] - along[1] * open[0]], h = i(0.8125), g = i(0.105), D = i(deep), lip = i(0.375), t = Math.min(lip, D * 0.4);
  const bar = (a0: number, b0: number, a1: number, b1: number, w: string) => K.prism(P, S, open, along, [[a0, b0], [a1, b0], [a1, b1], [a0, b1]], l0, l1, mat, `${what}: ${w}`, tag);
  // (its slots are holes: the back in two strips with the bridges between the slots)
  const n = slots ? Math.floor((l1 - l0 - i(0.6)) / i(2)) : 0, w = i(0.28);
  if (n < 1) bar(-h, 0, h, g, 'its back'); else { bar(-h, 0, -w, g, 'its back'); bar(w, 0, h, g, 'its back'); for (let k = 0; k <= n; k++) { const at = (j: number) => (l0 + l1) / 2 + (j - (n - 1) / 2) * i(2), a = k ? at(k - 1) + i(0.56) : l0, b = k < n ? at(k) - i(0.56) : l1; K.prism(P, S, open, along, [[-w, 0], [w, 0], [w, g], [-w, g]], a, b, mat, `${what}: its back, between two slots`, tag); } }
  for (const s of [-1, 1]) { const q = (a: number, b: number, d0: number, d1: number, w: string) => bar(Math.min(s * a, s * b), d0, Math.max(s * a, s * b), d1, w); q(h - g, h, g, D, 'its side'); q(h - lip, h - g, D - g, D, 'its lip'); q(h - lip, h - lip + g, D - t, D - g, 'its lip, turned in'); }
}
