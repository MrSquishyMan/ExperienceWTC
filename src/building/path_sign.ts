// The signs at the elevators (v2.21.10, the user's item 18, after their photographs of the 47th and 107th floors and of a lobby below grade):
//  1. the emergency exit path sign over the call button: a metal head with the building's name and the floor's, a black field, "In Case of Fire / Use Stairs Unless / Otherwise Instructed", no smoking, and on a grey field the way out.  The user:
//     "those exit path signs are very simplified versions, so the floor is a gray tower footprint with chamfered corners, and the white is where the corridors are with arrows leading to exits".
//  2. the floor's number in each jamb of the entrance: a small black plate, white figures.
// Their sizes, measured on the photographs against a door 7'-0" high: 18" x 12" and 3" x 4" (ASSUMED).  North is up: the reader looks north at F.E. 50.
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import type { P2 } from '../gen/plate';
import { Kit } from '../gen/kit';
import { light, printed, textWidth } from '../gen/lettering';
import { noSmoking, round, skin } from './exit_sign';

const i = (v: number) => v / 12, UP: V3 = [0, 1, 0], WHITE = 'enamel', INK = 'black_paint', RED = 'sign_red', R = i(0.07);
type R4 = [number, number, number, number];
/** a level's corridors as the walls stand (x0, z0, x1, z1), where the sign hangs, and the ways out from there: the last point is the stair's door */
interface Way { floor: string; white: R4[]; here: P2; ways: { pts: P2[]; stair: string; /** the name's place from the end of its way */ name: P2 }[] }
export const WAYS: Record<'B6' | 'B4' | 'B3' | 'B2', Way> = {
  B6: { floor: 'B6', white: [[-12.8, 9.8, 27, 16.4], [14.3, 16.4, 20.6, 42]], here: [-6, 12.6], ways: [{ pts: [[-6, 12.6], [17.7, 12.6], [17.7, 1]], stair: 'STAIR B', name: [6, -9] }] },
  B4: { floor: 'B4', white: [[-3, -101.4, 3, 95.3], [3, -101.4, 18.7, -95.4], [-10.9, 89.3, -3, 95.3], [-14.2, 6.3, -3, 23.2]], here: [-6, 12], ways: [{ pts: [[-6, 12], [0, 12], [0, -7.5], [16, -7.5]], stair: 'STAIR B', name: [24, 0] }] },
  B3: { floor: 'B3', white: [[-3, -102, 3, 23.4], [3, -95, 30, -89.8], [30, -102, 70.9, -94.6], [-14, 7.6, -3, 23.4]], here: [-6, 12], ways: [{ pts: [[-6, 12], [0, 12], [0, -7.5], [16, -7.5]], stair: 'STAIR B', name: [24, 0] }, { pts: [[0, -7.5], [0, -92.4], [32, -92.4], [32, -98.3], [77, -98.3]], stair: 'STAIR J-4', name: [-26, 21.5] }] },
  B2: { floor: 'B2', white: [[-3, -102, 3.3, 42], [3.3, -102, 67.9, -96], [55.8, -96, 60, -67.5], [3.3, 7, 75, 13], [-48, 7, -3, 13], [-22, 13, -3, 17], [-103, -49.5, -3, -43]], here: [-6, 12], ways: [{ pts: [[-6, 12], [0, 12], [0, -7.5], [16, -7.5]], stair: 'STAIR B', name: [24, 0] }, { pts: [[0, -7.5], [0, -99], [77, -99]], stair: 'STAIR J-4', name: [-20, 43] }] },
};
const rounded = (a0: number, b0: number, a1: number, b1: number, r: number): P2[] => ([[a1, b0, -90], [a1, b1, 0], [a0, b1, 90], [a0, b0, 180]] as number[][]).flatMap(([a, b, t]) => [0, 30, 60, 90].map((u): P2 => { const g = (t + u) * Math.PI / 180, sa = a === a1 ? -1 : 1, sb = b === b1 ? -1 : 1; return [a + sa * r + r * Math.cos(g), b + sb * r + r * Math.sin(g)]; }));
/** o: the sign's middle on the wall's face; z along it to the reader's right, `into` from the reader to it */
export function pathSign(w: World, o: V3, z: V3, into: V3, lv: keyof typeof WAYS) {
  const S = WAYS[lv], src = `the user, 2026-12-31 (photographs of the 107th floor's and of a lobby below grade): the emergency exit path sign, Floor ${S.floor} (its size ASSUMED)`, W = i(9), H = i(6), T = i(0.12);
  const K = new Kit(w, { o, z, y: UP, d: into }, src, 'arch:sign'), F = new Kit(w, { o: K.at(0, 0, -T), z, y: UP, d: into }, src, 'arch:sign'), X = (v: number) => -W + i(v), Y = (v: number) => H - i(v), HEAD = 2;
  K.box(-W, -H, -T, W, Y(HEAD), 0, INK, 'its plate, black', 'plate'); K.box(-W, Y(HEAD), -T, W, H, 0, 'aluminum', 'its head, metal', 'plate');
  const say = (t: string, x: number, y: number, h: number, mat: string, k = 0) => printed(k ? new Kit(w, { ...F.f, o: F.at(0, 0, -k * R) }, src, 'arch:sign') : F, t, x, Y(y), i(h), mat, 'its letters', 'letter', false, true);
  say(light('1 World Trade Center'), X(0.55), 1.32, 0.66, INK); { const t = `Floor ${S.floor}`, h = 0.92; say(t, W - i(0.6) - textWidth(t) * i(h), 1.4, h, INK); }
  ['In Case of Fire', 'Use Stairs Unless', 'Otherwise Instructed'].forEach((t, n) => say(light(t), X(0.55), 3.2 + 0.86 * n, 0.56, WHITE)); noSmoking(F, X(1.55), Y(10.6), i(0.82), -1, RED, INK, WHITE);
  // the plan: 8 3/4" square, a foot of the tower 0.0385" (212 ft over all)
  const cx = W - i(4.85), cy = Y(HEAD + 5), half = i(4.45), k = i(8.1) / 212, at = ([x, y]: P2): P2 => [cx + x * k, cy - y * k], D = 103.6, c = 6.9;
  // (v2.22.11, the user: "nearest exit sign at F.E. 50 should be flat not 3D": printed: its field, and on that one skin of all the rest; till then each colour a plate on the last one)
  skin(F, [{ P: [rounded(cx - half, cy - half, cx + half, cy + half, i(0.4))], mat: 'gauge_face', what: 'the field of its plan' }], R, 'field');
  const foot = (([[-D, -D + c], [-D + c, -D], [D - c, -D], [D, -D + c], [D, D - c], [D - c, D], [-D + c, D], [-D, D - c]] as P2[]).map(at)), halls: P2[][] = [], red: P2[][] = [];
  const wide = 3.4, D1 = D - 1.2, q = (v: number) => Math.max(-D1, Math.min(D1, v));   // (the corridors broader than they are, as on such signs)
  // (all of them together cut into strips from west to east, none over another)
  const W4 = S.white.map(([x0, y0, x1, y1]): R4 => [q(x0 - wide), q(y0 - wide), q(x1 + wide), q(y1 + wide)]), xs = [...new Set(W4.flatMap(r => [r[0], r[2]]))].sort((a, b) => a - b);
  for (let j = 0; j + 1 < xs.length; j++) { const m = (xs[j] + xs[j + 1]) / 2, L = W4.filter(r => r[0] < m && r[2] > m).map(r => [r[1], r[3]]).sort((a, b) => a[0] - b[0]), U: number[][] = []; for (const [a, b] of L) { const l = U[U.length - 1]; if (l && a <= l[1]) l[1] = Math.max(l[1], b); else U.push([a, b]); }
    for (const [a, b] of U) halls.push(([[xs[j], b], [xs[j + 1], b], [xs[j + 1], a], [xs[j], a]] as P2[]).map(at)); }
  { const [x, y] = at(S.here); red.push(round(x, y, i(0.17))); }   // (where one stands)
  for (const { pts, stair, name } of S.ways) {
    const t = i(0.05), Q = pts.map(at), n = Q.length - 1;
    for (let j = 0; j < n; j++) { const [a, b] = [Q[j], Q[j + 1]], hor = Math.abs(a[1] - b[1]) < 1e-9, s = Math.sign(hor ? b[0] - a[0] : b[1] - a[1]), from = !j && pts[0][0] === S.here[0] && pts[0][1] === S.here[1] ? i(0.17) : t, to = j === n - 1 ? -i(0.34) : t;   // (each leg from the last one's far edge to its own corner's)
      const u0 = (hor ? a[0] : a[1]) + s * from, u1 = (hor ? b[0] : b[1]) + s * to, lo = Math.min(u0, u1), hi = Math.max(u0, u1); red.push(hor ? [[lo, a[1] - t], [hi, a[1] - t], [hi, a[1] + t], [lo, a[1] + t]] : [[a[0] - t, lo], [a[0] + t, lo], [a[0] + t, hi], [a[0] - t, hi]]); }
    const e = Q[n], b = Q[n - 1], l = Math.hypot(e[0] - b[0], e[1] - b[1]), u: P2 = [(e[0] - b[0]) / l, (e[1] - b[1]) / l], g = i(0.34), v = i(0.17); red.push([[e[0] - u[0] * g - u[1] * v, e[1] - u[1] * g + u[0] * v], [e[0] - u[0] * g + u[1] * v, e[1] - u[1] * g - u[0] * v], e]);
    const h = 0.38, [x, y] = at([pts[n][0] + name[0], pts[n][1] + name[1]]); printed(new Kit(w, { ...F.f, o: F.at(0, 0, -2 * R) }, src, 'arch:sign'), stair, x, y - i(h) * 0.36, i(h), INK, 'its letters', 'letter', false);
  }
  skin(F, [{ P: red, mat: RED, what: 'the ways out, their arrows and where one stands' }, { P: halls, mat: WHITE, what: 'the corridors, white' }, { P: [foot], mat: 'panel_grey', what: "the tower's footprint, its corners cut" }], 2 * R);
  for (const a of [-1, 1]) for (const b of [-1, 1]) F.slotted([a * (W - i(0.28)), b * (H - i(0.28)), 0], -1, i(0.26), 'satin_chrome', 'a screw', 'screw');
}
/** the floor's number in an entrance's jamb: 3" x 4", black, white figures; o: its middle on the jamb's face, z to the reader's right, into: from the reader into the jamb */
export function floorNumber(w: World, o: V3, z: V3, into: V3, n: string, where: string) {
  const src = `the user, 2026-12-31 (photograph of the 47th floor's): the floor's number in the jamb of ${where} (its size ASSUMED)`, T = i(0.09), K = new Kit(w, { o, z, y: UP, d: into }, src, 'arch:sign'), F = new Kit(w, { o: K.at(0, 0, -T), z, y: UP, d: into }, src, 'arch:sign');
  K.prism([0, 0, 0], [1, 0, 0], UP, [0, 0, 1], rounded(-i(1.5), -i(2), i(1.5), i(2), i(0.12)), -T, 0, INK, 'its plate, black', 'plate'); const h = Math.min(i(2.3), i(2.4) / textWidth(n)); printed(F, n, 0, -h * 0.36, h, WHITE, 'its figures', 'letter', false);
}
