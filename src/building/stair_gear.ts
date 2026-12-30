// TOWER A: what the stairs have beside their steps (v2.20.16): the fire extinguishers of the landings, the conduits of the stair lights, of the floor signs' boxes and of the alarm.
//   Extinguishers (the user: "similar to what we see in that 106th floor photo, maybe we need to be adding the extinguishers to each floor landing ... i guess except b5 in stair b"): `106 Floor Stairs.png`: a cabinet
//   on the wall beside the door, grey-green enamel, a rounded frame, a door of a plate over a window over a plate, a black and cream sign, a knob; two extinguishers side by side behind the glass.  No report says
//   where they were (NIST 1-4 .. 1-4D are silent), no sheet has them.  Its measures are scaled off the photograph; the two are taken for 2 1/2 gallon water ones of stainless steel (polished metal behind the
//   glass, a paper label round each): ASSUMED.
//   Conduits (the user: "the stair lights are missing it too. Those will likely need to be routed at the corners of the shaft. It could be what the conduit at the floor number signs are"): the photograph has two
//   conduits, painted as the wall, down behind the floor sign and out under it, each into the wall by an elbow with a cover.  Their ways here: ASSUMED.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import { World } from '../world/world';
import { Kit } from '../gen/kit';
import { mover } from '../gen/door';
import { openLater } from '../gen/openings';
import { printed, textWidth } from '../gen/lettering';
import type { P2 } from '../gen/plate';
import { conduitRun, front } from './b6_elec';

const i = (v: number) => v / 12, UP: V3 = [0, 1, 0], O: V3 = [0, 0, 0], PH = 'the user\'s photograph 106 Floor Stairs.png';
interface Cab { n: string; at: V3; out: V3; hinge: 1 | -1 }
/** where: the wall's face at the cabinet's middle, the landing's El, the way it looks; hinge: on its left (-1) or right as one stands before it */
const CABS: Cab[] = [
  { n: 'Stairway B, B4', at: [8.3, 264, -5.0833], out: [0, 0, -1], hinge: -1 }, { n: 'Stairway B, B6', at: [22.6, 242, 10.7913], out: [0, 0, -1], hinge: -1 },
  { n: 'Stairway J-4, B6', at: [79.9, 242, -94.083], out: [0, 0, -1], hinge: -1 }, { n: 'Stairway J-4, B5', at: [75.6, 253, -94.083], out: [0, 0, -1], hinge: -1 }, { n: 'Stairway J-4, B4', at: [75.6, 264, -94.083], out: [0, 0, -1], hinge: -1 },
];
export const EXT = { r: i(3.5), h: i(24.5), w: i(15.6), H: i(28), d: i(8.2), up: 3 };

export function buildStairGear(w: World): string {
  for (const c of CABS) cabinet(w, c);
  const errors: string[] = [], n = conduits(w, errors); if (errors.length) throw new Error(errors.join('\n'));
  return `the stairs: ${CABS.length} extinguisher cabinets, two extinguishers in each; ${n} conduits of their lights, signs and alarm`;
}

/** a 2 1/2 gallon water extinguisher standing on its foot at the kit's origin: y up, its handle toward d; its hose and its nozzle in kits of their own (in the game the nozzle goes where one looks, the hose after it);
 *  side: to which side of its front the hose comes down (two side by side: in the corner between them, or the one is in the other) */
export function extinguisher(K: Kit, hose: Kit, nozzle: Kit, side: 1 | -1) {
  const S = 'steel_bright', B = 'black_paint', R = i(3.45), hb = i(17.6); K.fine = true;
  K.turn(O, 'y', [[0, R * 0.97], [i(0.25), R], [i(0.9), R], [i(0.9), R * 0.985], [hb, R * 0.985]], S, 'its shell, stainless steel', 'shell');
  K.turn(O, 'y', [[hb, R * 0.985], [hb + i(0.9), R * 0.93], [hb + i(1.7), R * 0.76], [hb + i(2.25), R * 0.5], [hb + i(2.5), R * 0.3]], S, 'its shoulder', 'shell');
  K.turn(O, 'y', [[i(7.4), R + i(0.02)], [i(13.6), R + i(0.02)]], 'gauge_face', 'its label', 'label'); K.turn(O, 'y', [[i(12.1), R + i(0.08)], [i(13.2), R + i(0.08)]], 'fa_red', 'its label, the band', 'label');
  const y0 = hb + i(2.5); K.turn(O, 'y', [[y0, i(1.15)], [y0 + i(0.8), i(1.15)], [y0 + i(0.8), i(0.75)], [y0 + i(2), i(0.75)]], 'satin_chrome', 'its valve', 'valve'); K.fine = false;
  K.turn([0, y0 + i(1.35), 0], 'd', [[i(0.7), i(0.62)], [i(1), i(0.72)], [i(1.12), i(0.62)]], 'gauge_face', 'its gauge', 'valve');
  K.box(-i(0.35), y0 + i(1.9), -i(1.2), i(0.35), y0 + i(2.15), i(3.1), B, 'its carrying handle', 'handle'); K.box(-i(0.35), y0 + i(3), -i(1.3), i(0.35), y0 + i(3.25), i(2.9), B, 'its lever', 'handle'); K.box(-i(0.3), y0 + i(1.9), -i(1.35), i(0.3), y0 + i(3.25), -i(1.1), B, 'the lever\'s pivot', 'handle');
  K.turn([0, y0 + i(2.6), -i(0.5)], 'z', [[-i(0.75), i(0.08)], [i(0.75), i(0.08)]], 'steel', 'its safety pin', 'pin');
  // the hose: out of the valve, over and down along the shell's front corner to its nozzle: a straight stream's, a collar on the hose, a barrel with a grip, its tip
  const U: V3 = [side * 0.66, 0, Math.sqrt(1 - 0.66 ** 2)], A = i(4.03), at = (r: number, y: number): V3 => [U[0] * r, y, U[2] * r], P: V3[] = [at(i(0.7), y0 + i(1.3))]; for (let k = 0; k <= 6; k++) { const a = Math.PI / 2 * k / 6; P.push(at(i(1.68) + i(2.35) * Math.sin(a), y0 + i(1.3) - i(2.35) * (1 - Math.cos(a)))); } P.push(at(A, i(5.2)));
  for (let k = 0; k + 1 < P.length; k++) { const a = P[k], b = P[k + 1], L = [0, 1, 2].map(n => b[n] - a[n]), l = Math.hypot(...L), t = L.map(v => v / l) as V3, s: V3 = [U[2], 0, -U[0]], n: V3 = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]]; hose.prism(a, s, n, t, Array.from({ length: 10 }, (_, q): P2 => [i(0.36) * Math.cos(q * Math.PI / 5), i(0.36) * Math.sin(q * Math.PI / 5)]), -i(0.05), l + i(0.05), 'rubber', 'its hose', 'hose'); }
  nozzle.turn(at(A, 0), 'y', [[i(3.1), i(0.2)], [i(3.25), i(0.27)], [i(4.15), i(0.31)], [i(4.2), i(0.43)], [i(5.05), i(0.45)], [i(5.1), i(0.5)], [i(5.45), i(0.5)]], B, 'its nozzle', 'nozzle'); nozzle.turn(at(A, 0), 'y', [[i(3.02), i(0.15)], [i(3.1), i(0.17)]], 'brass', "its nozzle's tip", 'nozzle');
  return { outlet: P[0], way: U, valve: at(A, i(5.3)), tip: at(A, i(3.02)) };
}

function cabinet(w: World, c: Cab) {
  const M = 'enamel_grey', K = front(w, [c.at[0], yOf(c.at[1]) + EXT.up, c.at[2]], c.out, `${PH}: the fire extinguishers' cabinet, ${c.n} (its measures scaled; its place on this level ASSUMED)`, 'extinguisher', 'plumb:fsp'), W = EXT.w / 2 + i(0.1), H = EXT.H, D = EXT.d, t = i(0.07), F = i(1.7), r = i(0.45);
  // the box: back, sides, head and foot; its front frame, mitred by its rounded edge
  K.collide = true; K.box(-W, 0, 0.004, W, H, t, M, 'its back', 'box'); for (const s of [-1, 1]) K.box(s < 0 ? -W : W - t, 0, t, s < 0 ? -W + t : W, H, D - r, M, 'its side', 'box'); K.collide = false;
  for (const y of [0, H - t]) K.box(-W + t, y, t, W - t, y + t, D - r, M, y ? 'its head' : 'its foot', 'box');
  const bow: P2[] = [[0, D - r], ...Array.from({ length: 6 }, (_, k): P2 => { const a = Math.PI / 2 * k / 5; return [r - r * Math.cos(a), D - r + r * Math.sin(a)]; }), [F, D], [F, D - r]];      // (across the frame: from its outer edge inward, out from the wall)
  const q2 = Math.SQRT1_2, bars: [V3, V3, V3, number][] = [[[-W, 0, 0], [1, 0, 0], UP, H], [[W, 0, 0], [-1, 0, 0], UP, H], [[-W, 0, 0], UP, [1, 0, 0], 2 * W], [[-W, H, 0], [0, -1, 0], [1, 0, 0], 2 * W]];
  for (const [o, a, l, L] of bars) K.prism(o, a, [0, 0, 1], l, bow, 0, L, M, 'its frame, its outer edge rounded', 'frame', [[q2, 0, -q2, 0], [q2, 0, q2, L * q2]]);      // (mitred at the corners)
  // the two of them (each an item one takes: E; the left mouse button lets its water out)
  for (const s of [-1, 1]) { const kits = ['unit', 'hose', 'nozzle'].map(() => new Kit(new World('item'), { ...K.f, o: O }, K.src, 'plumb:fsp:extinguisher:body')), [X, Xh, Xn] = kits, q = extinguisher(X, Xh, Xn, s < 0 ? 1 : -1), p = K.at(s * i(3.72), t + 0.002, t + i(3.75)), parts = kits.flatMap((k, n) => mover(w, k.w, () => ({ p, yaw: 0 })).parts.map(r => ({ ...r, role: ['unit', 'hose', 'nozzle'][n] })));
    w.items.push({ kind: 'extinguisher', name: `the fire extinguisher, ${c.n}, ${s < 0 ? 'left' : 'right'}`, home: p, out: c.out, parts, marks: { outlet: X.at(...q.outlet), way: X.dir(...q.way), valve: X.at(...q.valve), tip: X.at(...q.tip), handle: X.dir(0, 0, 1), grip: X.at(0, i(22.7), i(1.3)) }, holds: 2.5, reach: 0.35, height: EXT.h, tag: 'plumb:fsp:extinguisher:body' }); }
  // the door between the frame's edges: a plate, a window, a plate, in rails; the sign, the knob
  const g = i(0.09), h2 = W - F - g, lo = F + g, Hd = H - 2 * F - 2 * g, Wd = 2 * h2, wb = new World('cabinet'), s = -c.hinge, L = new Kit(wb, { ...K.f, o: O }, K.src, K.tag), T = i(0.75), R = i(1.75), dk = 'enamel_grey';
  const B = (a: number, b0: number, d0: number, e: number, b1: number, d1: number, mat: string, what: string, tag = 'leaf') => L.box(Math.min(s * a, s * e), b0, d0, Math.max(s * a, s * e), b1, d1, mat, what, tag);
  const y1 = Hd * 0.325, y2 = Hd * 0.615; B(0, 0, -T, R, Hd, 0, dk, 'its door, a stile'); B(Wd - R, 0, -T, Wd, Hd, 0, dk, 'its door, a stile'); for (const [a, b] of [[0, R], [y1 - R / 2, y1 + R / 2], [y2 - R / 2, y2 + R / 2], [Hd - R, Hd]]) B(R, a, -T, Wd - R, b, 0, dk, 'its door, a rail');
  B(R, R, -T + i(0.1), Wd - R, y1 - R / 2, -i(0.18), dk, 'its door, the lower plate'); B(R, y2 + R / 2, -T + i(0.1), Wd - R, Hd - R, -i(0.18), dk, 'its door, the upper plate');
  const g0 = wb.solids.length; B(R, y1 + R / 2, -i(0.45), Wd - R, y2 - R / 2, -i(0.3), 'glass', 'its door, the glass', 'glass'); for (let k = g0; k < wb.solids.length; k++) { wb.solids[k].glass = true; wb.solids[k].occluder = false; }
  { const zc = s * Wd / 2, sw = Wd / 2 - R - i(0.7), top = Hd - R - i(0.35), sh = i(5.1), mid = top - sh * 0.47, f = -i(0.18), P = i(0.05), S = 'its sign'; L.box(zc - sw, top - sh, f, zc + sw, top, f + P, 'sign_cream', S, 'sign'); const up = i(0.055) /* (v2.20.18: 0.012 flickered) */; L.box(zc - sw, mid, f + P, zc + sw, top, f + P + up, 'black_paint', S, 'sign');
    // (the letters' frame looks into the wall, as the painted ones on the doors)
    const Q = new Kit(wb, { o: L.at(zc, 0, f + P + up), z: L.f.z, y: UP, d: L.f.d.map(v => -v) as V3 }, K.src, K.tag), room = 2 * sw - i(0.6), into = Q.f.d, fl = -into[2] * Q.f.z[0] + into[0] * Q.f.z[2] < 0, x0 = (fl ? 1 : -1) * (sw - i(0.3)), fit = (h: number, t: string, rm: number) => Math.min(i(h), rm / textWidth(t));
    const hd = fit(0.95, 'EXTINGUISHER', room); printed(Q, 'FIRE', x0, mid + i(1.25), hd, 'sign_cream', `${S}, its letters`, 'sign:letter', fl, true); printed(Q, 'EXTINGUISHER', x0, mid + i(0.22), hd, 'sign_cream', `${S}, its letters`, 'sign:letter', fl, true);
    const lines = ['IN CASE OF FIRE', 'BREAK GLASS', 'AND PULL LATCH'], hs = fit(0.55, 'AND PULL LATCH', room * 0.78); lines.forEach((l, k) => printed(Q, l, x0, mid - i(0.8) - k * i(0.72), hs, 'black_paint', `${S}, its letters`, 'sign:letter', fl, true));
    const ax = -x0 * 0.82, ay = mid - i(1.6), A = new Kit(wb, { ...Q.f, o: Q.at(0, 0, -i(0.055)) }, K.src, K.tag); A.box(ax - i(0.09), ay - i(0.45), 0, ax + i(0.09), ay + i(0.85), i(0.055), 'black_paint', `${S}, its arrow`, 'sign:letter'); A.prism([ax, ay, 0], [1, 0, 0], UP, [0, 0, 1], [[-i(0.38), -i(0.3)], [0, -i(0.8)], [i(0.38), -i(0.3)]], 0, i(0.055), 'black_paint', `${S}, its arrow`, 'sign:letter'); }
  L.turn([s * (Wd - R / 2), Hd * 0.47, 0], 'd', [[0, i(0.55)], [i(0.1), i(0.55)], [i(0.1), i(0.22)], [i(0.55), i(0.22)], [i(0.7), i(0.42)], [i(1), i(0.42)], [i(1.1), i(0.3)]], 'satin_chrome', 'its latch, a knob', 'leaf');
  L.turn([0, 0, 0], 'y', [[i(0.4), i(0.07)], [Hd - i(0.4), i(0.07)]], 'satin_chrome', 'its hinge, along the whole door', 'leaf');
  const p = K.at(-s * h2, lo, D - i(0.02)), m = mover(w, wb, open => ({ p, yaw: -s * open * Math.PI * 0.62 }));
  w.doors.push({ leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: -s, open: 0, target: 0, label: `the fire extinguishers' cabinet, ${c.n}`, locked: '', reach: Wd, movers: [m], parts: m.parts });
}

/** the conduits: each from its box to its box; x, El, z */
function conduits(w: World, errors: string[]): number {
  let n = 0; const E1 = 'ASSUMED: the stair lights\' conduit, down the shaft\'s corner and along its walls (the user, 2026-12-29)', E2 = `${PH}: a conduit down behind the floor sign`, E3 = 'ASSUMED: the fire alarm\'s conduit';
  const run = (sys: 'elec' | 'fa', lv: string, name: string, pts: number[][], src: string, o: { hang?: number; clip?: boolean } = {}) => { n++; conduitRun(w, { name, size: '0.75', pts }, `${src}: ${name}`, `${sys}:${lv}:${sys === 'fa' ? 'conduit' : 'wire'}:${name.replace(/[^\w-]+/g, '_')}`, `${sys}:${lv}:${sys === 'fa' ? 'conduit' : 'wire'}`, { hang: 10, clip: true, ...o }, errors); };
  const box = (sys: 'elec' | 'fa', lv: string, x: number, el: number, z: number, src: string, h = i(2)) => { const K = new Kit(w, { o: [x, yOf(el), z], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, `${sys}:${lv}:${sys === 'fa' ? 'box' : 'wire'}`); K.box(-h, -h, -h, h, h, h, sys === 'fa' ? 'fa_red' : 'conduit_paint', 'a box where the ways part', 'box'); };
  // ---- Stairway B: the southeast corner from B3's floor down to B6's flight; at each light's height a box, from it along the walls
  const X = 25.4163 - i(2.05), Z = 10.6667 - i(2.05), b = i(2);
  /** an elbow with a cover: a conduit from over it (up: 1) or under it (-1) goes into the wall; p: on the wall's face, its middle */
  const elbow = (lv: string, p: number[], out: V3, up: 1 | -1, src: string) => { const L = front(w, [p[0], yOf(p[1]), p[2]], out, `${src}: its elbow with a cover, into the wall`, 'wire', `elec:${lv}`), q = (a: number, b: number): [number, number] => [Math.min(up * a, up * b), Math.max(up * a, up * b)], [a0, a1] = q(-i(2.1), i(1.6)), [c0, c1] = q(-i(1.9), i(1.4));
    L.box(-i(0.62), a0, 0.002, i(0.62), a1, i(1.62), 'conduit_paint', 'its body', 'box'); L.box(-i(0.55), c0, i(1.62), i(0.55), c1, i(1.7), 'conduit_paint', 'its cover', 'box'); for (const e of [-1.65, 1.15]) L.slotted([0, up * i(e), i(1.7)], 1, i(0.13), 'satin_chrome', 'its cover\'s screw', 'box'); };
  box('elec', 'b4', X, 272.15, Z, E1); box('elec', 'b6', X, 262.95, Z, E1);
  run('elec', 'b4', 'Stairway B: from B3 down to B4', [[X, 273.57, Z], [X, 272.15 + b, Z]], `${E1}: out of B3's slab, cast in from closet C (v2.21.7: it had stood out of B3's floor)`); run('elec', 'b4', 'Stairway B: from B4 down to the flights', [[X, 272.15 - b, Z], [X, 262.95 + b, Z]], E1);
  run('elec', 'b4', "Stairway B: to the landing's light, B4", [[X, 272.15, Z - b], [X, 272.15, -6.9], [22.0, 272.15, -6.9], [22.0, 272.15, -8.72]], E1);
  // (v2.21.7: B3's three: under B3's landing on from the light beside it; under B2's landing from a box on the south wall, closet C's side; on the north wall from a box beside it: each box fed out of the wall behind it)
  run('elec', 'b4', "Stairway B: on to the light under B3's floor", [[18.13, 272.25, -8.917], [12, 272.25, -8.917], [12, 273.25, -8.917], [10.61, 273.25, -8.917]], E1);
  { const C = 103.583, zs = C - 108 - 8 / 12 - b - 0.002, zn = C - 126.71 + b + 0.002; box('elec', 'b3', 8.583, 283.16, zs, E1); run('elec', 'b3', "Stairway B: to the light under B2's landing", [[8.583, 283.16, zs - b], [8.583, 283.16, -8.9]], E1);
    box('elec', 'b3', 5.9, 276.5, zn, E1); run('elec', 'b3', 'Stairway B: to the light on the north wall, B3', [[5.9 + b, 276.5, zn], [6.555, 276.5, zn]], E1); }
  box('elec', 'b6', 22.95, 262.95, Z, E1); run('elec', 'b6', 'Stairway B: along the south wall', [[X - b, 262.95, Z], [22.95 + b, 262.95, Z]], E1); run('elec', 'b6', 'Stairway B: to the light on the south wall', [[22.95 - b, 262.95, Z], [22.5, 262.95, Z]], E1);
  // (down in the corner, along the east wall under the landing's beams, down in the other corner)
  run('elec', 'b6', 'Stairway B: to the light on the north wall', [[X, 262.95 - b, Z], [X, 260.4, Z], [X, 260.4, -5.95], [X, 256.6, -5.95], [22.52, 256.6, -5.95]], E1);
  // (the landing at El 255 fills the corner: into the wall over it, out of the wall under it, across to the light's stem)
  run('elec', 'b6', "Stairway B: to B6's light, down to the landing", [[22.95, 262.95 - b, Z], [22.95, 257.6 + i(1.63), Z]], E1); elbow('b6', [22.95, 257.6, 10.6667], [0, 0, -1], 1, E1);
  { const zw = 10.7913; box('elec', 'b6', 21.75, 253.7, zw - b - 0.002, E1); run('elec', 'b6', "Stairway B: to B6's light", [[21.75, 253.7, zw - 2 * b - 0.002], [21.75, 253.7, 8.56]], E1); }
  // ---- Stairway J-4: along the south wall beside the standpipe, a box under each ceiling, from it along the wall to the light's end, on from light to light
  { const x = 72.9, z = -94.42 /* clear of B5's encased beam, which stands out of the wall */, h = b, J = 'Stairway J-4', E = [273.2, 262.62, 252.49]; for (const [k, e] of E.entries()) box('elec', k ? 'b6' : 'b4', x, k === 2 ? e - 0.29 : e - 0.06, z, E1, h);
    box('elec', 'b3', 75.6833, 283.2, z, E1, h); run('elec', 'b4', `${J}: from B3 down to B4`, [[75.6833, 283.2 - h, z], [75.6833, 275.7, z], [x, 275.7, z], [x, E[0] + h, z]], `${E1}: under the hose rack, beside it up to the light`); run('elec', 'b3', `${J}: to the stair's light, B3`, [[75.6833, 283.2, z - h], [75.6833, 283.2, -95.99]], E1); run('elec', 'b4', `${J}: from B4 down to B5`, [[x, E[0] - 0.06 - h, z], [x, E[1] - 0.06 + h, z]], E1); run('elec', 'b6', `${J}: from B5 down to B6`, [[x, E[1] - 0.06 - h, z], [x, E[2] - 0.29 + h, z]], E1);
    for (const y of [253, 264]) openLater(w, { k: 1, c: [x, yOf(y), z], from: yOf(y - 0.3), to: yOf(y + 0.3), rect: [0.09, 0.09], on: q => q.tag === 'arch:stair:J4:coat' });   // (the stair's paint)
    run('elec', 'b4', `${J}: to the stair's light, B4`, [[x + h, E[0], z], [75.6833, E[0], z], [75.6833, E[0], -95.99]], E1); run('elec', 'b4', `${J}: on to the vestibule's light, B4`, [[75.49, E[0], -98], [72.3, E[0], -98], [72.3, 272.25, -98], [68.9, 272.25, -98], [68.9, E[0], -98], [66.53, E[0], -98]], E1);
    run('elec', 'b6', `${J}: to the stair's light, B5`, [[x + h, E[1], z], [75.85, E[1], z], [75.85, E[1], -95.81]], E1); run('elec', 'b6', `${J}: on to the vestibule's light, B5`, [[75.66, E[1], -98.4], [72.65, E[1], -98.4], [72.65, 260.74, -98.4], [68.2, 260.74, -98.4], [68.2, E[1], -98.4], [68.2, E[1], -99.42]], E1);
    run('elec', 'b6', `${J}: to the vestibule's lights, B6`, [[x + h, E[2] - 0.29, -94.5], [74.01, E[2] - 0.29, -94.5]], E1);
    run('elec', 'b6', `${J}: from one of the vestibule's lights to the other, B6`, [[74.04, E[2], -98.39], [74.04, E[2], -98.88]], E1, { hang: undefined });
    run('elec', 'b6', `${J}: through the wall to the stair's light, B6`, [[74.39, E[2], -95.1], [75.1, E[2], -95.1], [75.1, 251.72, -95.1], [78.55, 251.72, -95.1], [78.55, 251.72, -95.75]], E1); }
  // ---- the floor signs' boxes: two conduits from over the ceiling down behind the sign, out under it and into the wall
  { const xs = 3.6663 + i(1.02); for (const [k, zs] of [[1, -10.42], [2, -9.92]] as [number, number][]) { run('elec', 'b4', `the floor sign's, Stairway B, ${k}, over it`, [[xs, 275.2, zs], [xs, 269.4063, zs]], E2); run('elec', 'b4', `the floor sign's, Stairway B, ${k}, under it`, [[xs, 268.5937, zs], [xs, 267.76, zs]], E2);
    elbow('b4', [3.6663, 267.62, zs], [1, 0, 0], 1, E2); } }
  // ---- the alarm on B4: the telephone in Stairway B up to the floor over it; the station by Stair J-4 down to B6's pull box 6j, which has that stair's loop already
  run('fa', 'b4', "the fire line's telephone in Stairway B, up to B3", [[25.4163 - i(0.8), 269.08, -7.7], [25.4163 - i(0.8), 275.2, -7.7]], E3);
  run('fa', 'b4', 'the station by Stair J-4 to the pull box 6j', [[67.1, 267.69, -93.5837 + i(1)], [67.1, 262.3, -93.5837 + i(1)], [67.1, 262.3, -94.75], [69, 262.3, -94.75], [69, 260.82, -94.75]], E3);
  return n;
}
