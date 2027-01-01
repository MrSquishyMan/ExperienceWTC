// The enamelled plates on the stairs' doors (v2.15.14; redrawn v2.20.7 after the pictures and the drawing the user gave as the reference for every stair's signs from here on).
//  1. outside a stair's door: "Emergency EXIT", after the user's clean picture of the one from B3, Stairway B: its places and letters measured on the picture, the plate taken as 16" wide (ASSUMED: "not tiny but not huge").
//  2. on the stair's side: after `106 Floor Stairs.png` and the user's photographs and drawing ("manually verified the signs in stairs"): a black head with white bold letters, black bold letters under it, and small and not bold
//     "No Smoking" with its mark and "Stairwells are for emergency use only"; no braille.
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import type { P2 } from '../gen/plate';
import { Kit } from '../gen/kit';
import { light, painted, printed, textWidth } from '../gen/lettering';
import REENTRY from '../../data/tower_a/reentry.json';
const IN = 1 / 12, i = (v: number) => v * IN, UP: V3 = [0, 1, 0], WHITE = 'enamel', RAISED = i(0.07), INK = 'black_paint';
export const EXIT_W = i(16), EXIT_H = i(18.9);
/** an outline from (a0, b0) to (a1, b1) with its corners round: r at the foot's and at the top's */
const rounded = (a0: number, b0: number, a1: number, b1: number, foot: number, top: number): P2[] => ([[a1, b0, foot, -90], [a1, b1, top, 0], [a0, b1, top, 90], [a0, b0, foot, 180]] as number[][]).flatMap(([a, b, r, t]) => r ? [0, 30, 60, 90].map((u): P2 => { const g = (t + u) * Math.PI / 180, sa = a === a1 ? -1 : 1, sb = b === b1 ? -1 : 1; return [a + sa * r + r * Math.cos(g), b + sb * r + r * Math.sin(g)]; }) : [[a, b] as P2]);
/** v2.22.11 (the user, of the sign at F.E. 50: "should be flat not 3D"): what is printed on a plate in several colours, `L` from the top down, each its convex outlines: one skin, no piece over another and no edge to be seen: each colour is cut out of the
 *  ones under it.  `at`: how far it stands before F's face (F looks into the wall) */
export interface Ink { P: P2[][]; mat: string; what: string }
export function skin(F: Kit, L: Ink[], at = RAISED, tag = 'mark') {
  const K = new Kit(F.w, { ...F.f, d: F.f.d.map(v => -v) as V3 }, F.src, F.tag), area = (p: P2[]) => p.reduce((v, a, n) => { const b = p[(n + 1) % p.length]; return v + a[0] * b[1] - b[0] * a[1]; }, 0) / 2, ccw = (p: P2[]) => area(p) < 0 ? [...p].reverse() : p, over: P2[][] = [];
  const half = (p: P2[], a: P2, b: P2, s: number): P2[] => { const f = (q: P2) => s * ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])), O: P2[] = []; p.forEach((q, n) => { const r = p[(n + 1) % p.length], u = f(q), v = f(r); if (u >= 0) O.push(q); if (u * v < 0) O.push([q[0] + (r[0] - q[0]) * u / (u - v), q[1] + (r[1] - q[1]) * u / (u - v)]); }); return O; };
  const minus = (p: P2[], c: P2[]): P2[][] => { const out: P2[][] = []; let rest = p; for (let n = 0; n < c.length && rest.length > 2; n++) { const a = c[n], b = c[(n + 1) % c.length], o = half(rest, a, b, -1); if (o.length > 2 && area(o) > 1e-9) out.push(o); rest = half(rest, a, b, 1); if (rest.length < 3 || area(rest) < 1e-9) return [p]; /* (they do not meet) */ } return out; };
  for (const { P, mat, what } of L) { const own: P2[][] = []; for (const p of P) { let R = [ccw(p)]; for (const c of [...over, ...own]) R = R.flatMap(r => minus(r, c)); for (const r of R) { const so = K.prism([0, 0, 0], [1, 0, 0], UP, [0, 0, 1], r, at - RAISED, at, mat, what, tag); painted(K, so); so.seams = 63; /* (the page draws no line where two pieces of a print meet) */ } own.push(ccw(p)); } over.push(...own); }
}
export const round = (cx: number, cy: number, r: number, n = 24): P2[] => Array.from({ length: n }, (_, k): P2 => { const t = 2 * Math.PI * (k + 0.5) / n, e = r / Math.cos(Math.PI / n); return [cx + e * Math.cos(t), cy + e * Math.sin(t)]; });
/** no smoking: a ring and a bar over a lit cigarette, r its size, seen from the frame's -d; q: which way the reader's left lies on z (v2.22.11: printed, flat) */
export function noSmoking(F: Kit, cx: number, cy: number, r: number, q: number, ring: string, field: string, INK = 'black_paint') {
  const R = RAISED, a = 0.82 * r * Math.SQRT1_2, b = 0.09 * r * Math.SQRT1_2, O = round(cx, cy, r), I = round(cx, cy, 0.82 * r);
  skin(F, [{ P: [O], mat: field, what: 'no smoking: its field' }]);
  skin(F, [{ P: [...O.map((p, n) => { const m = (n + 1) % O.length; return [p, O[m], I[m], I[n]]; }), ([[a - b, -a - b], [a + b, -a + b], [-a + b, a + b], [-a - b, a - b]] as P2[]).map(([u, v]): P2 => [cx - q * u, cy + v])], mat: ring, what: 'no smoking: its ring and its bar' },
    { P: [[-0.65, 0.4], [0.45, 0.52], [0.57, 0.63]].map(([u, v]): P2[] => { const z = [cx - q * u * r, cx - q * v * r], x0 = Math.min(...z), x1 = Math.max(...z), y0 = cy - 0.17 * r; return [[x0, y0], [x1, y0], [x1, cy], [x0, cy]]; }), mat: INK, what: 'no smoking: the cigarette' }], 2 * R);   // (its burning end in two strips)
  printed(new Kit(F.w, { ...F.f, o: F.at(0, 0, -R) }, F.src, F.tag), light('S'), cx - q * 0.3 * r, cy + 0.1 * r, 0.42 * r, INK, 'no smoking: its smoke', 'letter', q > 0, true);
}
/** o: the plate's middle on the face it hangs on; z along it, `into` from the reader to it; lines: floor, stairway, level.  v2.22.11 (the user: "below-grade reentry floors need the Emergency Exit signs on the stair doors to reflect that. The interior ones
 *  do, but the corridor side sign does not"): on a floor of re-entry (reentry.json: B6 and B2, Stairway B) its line says so; their words for that line are not given: ASSUMED after the inner sign's "RE-ENTRY ON THIS FLOOR" */
export function exitSign(w: World, o: V3, z: V3, into: V3, lines: string[], where: string) {
  const src = `the user, 2026-12-29 (picture of the sign from B3, Stairway B): "Emergency EXIT" at ${where}`, T = i(0.06), fl = -into[2] * z[0] + into[0] * z[2] < 0, q = fl ? 1 : -1;   // (fl: z runs from right to left as it is read; the reader's right: into x up)
  const K = new Kit(w, { o, z, y: UP, d: into }, src, 'arch:sign'), F = new Kit(w, { o: K.at(0, 0, -T), z, y: UP, d: into }, src, 'arch:sign'), W = EXIT_W / 2, H = EXIT_H / 2;
  const X = (v: number) => q * (W - i(v)), Y = (v: number) => H - i(v), R = RAISED, c = i(0.18);   // (inches from the plate's left edge, as it is read, and from its top)
  const plate = (y0: number, y1: number, foot: number, top: number, mat: string, what: string) => K.prism([0, 0, 0], [1, 0, 0], UP, [0, 0, 1], rounded(-W, y0, W, y1, foot, top), -T, 0, mat, what, 'plate');
  plate(-H, Y(3.71), c, 0, 'sign_cream', 'its plate, enamelled steel'); plate(Y(3.71), H, 0, c, 'sign_red', 'its plate, the red head');
  const rule = (y: number) => F.box(-W + i(1), Y(y) - i(0.022), -R, W - i(1.05), Y(y) + i(0.022), 0, INK, 'a rule', 'letter');
  const text = (t: string, x: number, y: number, h: number, mat = INK, room = 0) => { const k = room ? Math.min(i(h), i(room) / textWidth(t)) : i(h); printed(F, t, X(x), Y(y), k, mat, 'its letters', 'letter', fl, true); };   // (v2.20.6: enamel is flat: printed)
  const wide = (t: string, h: number) => textWidth(t) * h;   // (inches, its letters h inches high)
  text('Emergency', 1.34, 2.8, 1.89, WHITE, 13.6);
  { const h = 4.49, n = 13.6; let x = 1.19; for (const g of 'EXIT') { text(g, x, 8.51, h, 'sign_red'); x += wide(g, h) + (n - [...'EXIT'].reduce((v, e) => v + wide(e, h), 0)) / 3; } }
  rule(8.91); text(light('No Trespassing-Authorized Personnel Only'), 1, 9.66, 0.46, INK, 12.56); rule(10.03);
  text('Fire door up-to', 1, 11.19, 0.87); text('street level only', 1, 12.29, 0.87); text(reentryHere(lines.slice(0, 2)) ? 'Re-Entry on this floor' : 'No Re-Entry', 1, 13.37, 0.87, INK, 13.9); rule(13.86);
  [['Floor', lines[0], 0], ['Stairway', lines[1], 0.5], ['Level', lines[2], 1]].forEach(([a, b, at]) => { const x = (l: number) => 1 + (13.95 - l) * (at as number), s = light(a as string); text(s, x(wide(s, 0.43)), 14.54, 0.43); text(b as string, x(wide(b as string, 0.86)), 15.57, 0.86); }); rule(15.9);
  ['Use only during emergency', 'Violators will be prosecuted', 'Keep this door closed'].forEach((t, n) => text(light(t), 1, 16.63 + 0.7 * n, 0.44));
  noSmoking(F, X(13.96), Y(17.29), i(0.98), q, 'sign_red', 'sign_cream');
  for (const a of [-1, 1]) for (const y of [0.31, 9.44, 18.55]) F.screw([a * (W - i(0.32)), Y(y), 0], 'd', -1, i(0.32), 'satin_chrome', 'a screw', 'screw');
}
/** What the plate on the stair's side says.  Stairways A, B and C: the user's list of re-entry floors (data/tower_a/reentry.json, 2026-12-29); a stair that is not on it (J-4, K-1): NO RE-ENTRY and no more, as they asked in v2.18.0 */
const RE = REENTRY.floors as unknown as Record<string, Record<string, [number, number]>>, ORDER = Object.keys(RE);
export function reentrySays(floor: string, stair: string): string {
  const own = RE[floor]?.[stair]; if (!own) return 'none'; if (own[0]) return 'here';
  const at = ORDER.indexOf(floor), open = (f: string) => RE[f][stair]?.[0] === 1, up = ORDER.slice(at + 1).find(open), down = ORDER.slice(0, at).reverse().find(open);   // (the upper one first, as "4 AND 2" on the third floor's)
  return up && down ? `${up} AND ${down}` : up ?? down ?? 'none';
}
/** v2.20.8: one may come back in from the stair here (its door is not locked to the stair's side) */
export const reentryHere = (lines: string[]) => ['here', 'concourse', 'plaza'].includes(lines[2] ?? reentrySays(lines[0], lines[1]));
export const RE_W = i(16), RE_H = i(13.75);   // (v2.20.13, the user: "stair signs were rectangular not perfect squares. it was subtle but they were 100%": measured on `106 Floor Stairs.png`, its slant taken out: 1.16 wide to 1 high)
const SAYS = {
  none: ['NO RE-ENTRY', 'NO RE-ENTRY ON', 'THIS FLOOR'], here: ['RE-ENTRY', 'RE-ENTRY ON', 'THIS FLOOR'], concourse: ['EXIT', 'CONCOURSE', 'LEVEL'], plaza: ['EXIT', 'PLAZA', 'LEVEL'],
};
/** lines: floor, stairway, and what it says (none, here, concourse, plaza, or the two floors one can go to: "4 AND 2") */
export function reentrySign(w: World, o: V3, z: V3, into: V3, lines: string[], where: string) {
  const say = lines[2] ?? reentrySays(lines[0], lines[1]), [head, ...body] = SAYS[say as keyof typeof SAYS] ?? ['NO RE-ENTRY', 'NEAREST RE-ENTRY', 'ON THE', `${say} ${say.includes(' AND ') ? 'FLOORS' : 'FLOOR'}`];
  const src = `the user, 2026-12-29 (drawing and photographs of the stairs' signs; 106 Floor Stairs.png): "${head}" at ${where}, Floor ${lines[0]}, Stairway ${lines[1]}`, T = i(0.06), fl = -into[2] * z[0] + into[0] * z[2] < 0, q = fl ? 1 : -1, CREAM = 'sign_cream', R = RAISED;
  const K = new Kit(w, { o, z, y: UP, d: into }, src, 'arch:sign'), F = new Kit(w, { o: K.at(0, 0, -T), z, y: UP, d: into }, src, 'arch:sign'), W = RE_W / 2, H = RE_H / 2, X = (v: number) => q * (W - i(v)), Y = (v: number) => H - i(v);
  const text = (t: string, y: number, h: number, up = R, mat = INK) => printed(F, t, X(0.7), Y(y), i(h), mat, 'its letters', 'letter', fl, true, up), fit = (h: number, ...t: string[]) => Math.min(h, ...t.map(s => 14.6 / textWidth(s)));
  K.prism([0, 0, 0], [1, 0, 0], UP, [0, 0, 1], rounded(-W, -H, W, H, i(0.18), i(0.18)), -T, 0, CREAM, 'its plate', 'plate');
  F.box(-W + i(0.2), Y(4.55), -R, W - i(0.2), Y(0.25), 0, INK, 'its black head', 'letter'); { const h = fit(2.2, head); text(head, 2.4 + h / 2, h, 2 * R, WHITE); }
  { const three = body.length > 2, h = fit(three ? 1.35 : 1.67, ...body), step = three ? 1.8 : 2.1; body.forEach((t, n) => text(t, (three ? 5.05 : 5.57) + h + step * n, h)); }
  text(light('No Smoking.'), 11.45, 0.46); text(light('Stairwells are for emergency use only'), 12.6, 0.46);
  noSmoking(F, X(0.7 + textWidth(light('No Smoking.')) * 0.46 + 0.8), Y(11.24), i(0.46), q, INK, CREAM);
  for (const a of [-1, 1]) for (const b of [-1, 1]) F.screw([a * (W - i(0.5)), b * (H - i(0.55)), 0], 'd', -1, i(0.3), 'satin_chrome', 'a screw', 'screw');
}
