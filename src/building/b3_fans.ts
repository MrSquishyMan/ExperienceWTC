// TOWER A: B3's two transfer fans (v2.21.3), M-A-10 rev 9 (their places), M-A-141 rev 12 (their figures):
//   T-S2-2, in the northeast A.C. plenum, on a concrete pad: 14,910 cfm at 1 1/4", 627 rpm, top horizontal, clockwise, a 40" wheel, one inlet (Series 8000, 8040), 7 1/2 hp, motor W, isolators 3/8"; to the northeast garage at El 274.
//     A-A-12's pad says "see mech. dwgs": M-A-10's, 8'-5" x 5'-6"; with the fan it stands 11" west of the sheet, over B3's opening as SCA-6 has it.
//   T-S2-1, in the fan room by 227 - 230, "SUSPENDED": 7,000 cfm at 3/4", 478 rpm, down blast, a 20" wheel, two inlets (Series 16000, H-16216), 2 hp, 1" isolators (type VI: spring hangers); to the east garage at El 279'-3".
//     Its cabinet's size off M-A-10 (6'-1" x 3'-6"), its height and make ASSUMED: sheet steel panels, the intake open to the room behind wire mesh, the motor on a bracket outside, the belts under a guard.
import type { World } from '../world/world';
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import { belts, buildFan, lowest, meshFace, sheaveFaces } from '../gen/fan';
import { motorBody } from '../gen/motor';
import { Kit } from '../gen/kit';
import type { P2 } from '../gen/plate';

const i = (v: number) => v / 12, C = 103.583, FL = 274, PAD = 4 / 12;
/** T-S2-2's shaft: its middle (E, N), El */
const E2 = 11.0, N2 = 190.0, D2 = 40 / 12, Y2 = FL + PAD + i(5.5) + (lowest(90) + 0.03) * D2;
/** T-S2-1's shaft */
const E1 = 3.6033, N1 = 107.1667, D1 = 20 / 12, Y1 = 280.5;
export function buildB3Fans(w: World): string {
  const src2 = 'T-S2-2, M-A-10 rev 9, M-A-141 rev 12', P = [E2 + 1.72, E2 - 3.78, 194.42, 186.0], in2 = (x: number, z: number) => x > C - P[0] && x < C - P[1] && z > C - P[2] && z < C - P[3];
  new Kit(w, { o: [0, 0, 0], z: [1, 0, 0], y: [0, 1, 0], d: [0, 0, 1] }, `${src2}; A-A-12 rev 17: "conc. pad, see mech. dwgs"`, 'arch:b3:pad').box(C - P[0], yOf(FL), C - P[2], C - P[1], yOf(FL + PAD), C - P[3], 'concrete', 'the fan\'s pad, 4" high (its height ASSUMED)', 'fan');
  w.solids[w.solids.length - 1].collide = true;
  buildFan(w, { tag: 'mech:fan:T-S2-2', src: src2, label: 'T-S2-2', at: [C - E2, yOf(Y2), C - N2], shaft: [1, 0], out: [0, 1], D: D2, dw: false, turn: 90, rpm: 627, hp: 7.5, motorRpm: 1750, motor: -3.35, base: yOf(FL + PAD + i(5.5)), pad: yOf(FL + PAD), under: (x, z) => yOf(in2(x, z) ? FL + PAD : FL), stencil: ['T-S2-2', 'TRANSFER FAN', 'TO N.E. GARAGE', 'EL 274'] });
  hungFan(w); return 'T-S2-1 (hung), T-S2-2';
}
function hungFan(w: World) {
  const src = 'T-S2-1, M-A-10 rev 9, M-A-141 rev 12', at: V3 = [C - E1, yOf(Y1), C - N1], tag = 'mech:fan:T-S2-1', shaft: [number, number] = [0, -1], out: [number, number] = [-1, 0], hp = 2, rpm = 478, mrpm = 1750;
  buildFan(w, { tag, src, label: 'T-S2-1', at, shaft, out, D: D1, dw: true, turn: 180, rpm, hp, motorRpm: mrpm, motor: 2.45, base: 0, pad: 0, ducted: true, hung: true });
  // its frame: along the shaft (z, north), up (y), west (d)
  const K = new Kit(w, { o: at, z: [shaft[0], 0, shaft[1]], y: [0, 1, 0], d: [out[0], 0, out[1]] }, src, tag), M = 'casing_cream', A = "its cabinet (Series 16000, H-16216; its make ASSUMED)"; K.collide = true;
  const z0 = -2.56, z1 = 2.36, y0 = -0.82 * D1, y1 = 1.74, d0 = -1.97, d1 = 1.7, t = i(0.9), W = 1.44 * D1 / 2 + i(1.6), O0 = -1.06 * D1 - i(1.85), O1 = i(1.85), so = i(1.35), box = (a: number, b: number, c: number, e: number, f: number, g: number, m: string, what: string, tg = 'cabinet') => K.box(a, b, c, e, f, g, m, `${A}: ${what}`, tg);
  box(z0, y1 - t, d0, z1, y1, d1, M, 'its top'); box(z0, y0, d0, z0 + t, y1 - t, d1, M, 'its south end'); for (const [p, q, r, s] of [[y0, d0, -so, d1], [so, d0, y1 - t, d1], [-so, d0, so, -so], [-so, so, so, d1]]) box(z1 - t, p, q, z1, r, s, M, 'its north end, the shaft through it'); box(z0 + t, y0, d0, z1 - t, y1 - t, d0 + i(0.3), M, 'its back');
  // the bottom, open under the fan's outlet
  for (const [a, b, c, e] of [[z0 + t, -W, d0 + i(0.3), d1], [W, z1 - t, d0 + i(0.3), d1], [-W, W, O1, d1]] as [number, number, number, number][]) box(a, y0, c, b, y0 + t, e, M, 'its bottom');
  if (O0 - d0 - i(0.3) > 0.01) box(-W, y0, d0 + i(0.3), W, y0 + t, O0, M, 'its bottom');
  // the intake: open to the west, a frame round it, wire mesh both ways, a middle post
  const f = i(2.5), a0 = z0 + t, a1 = z1 - t, b0 = y0 + t, b1 = y1 - t, e0 = d1 - i(0.9);
  for (const [p, q, r, s] of [[a0, b0, a1, b0 + f], [a0, b1 - f, a1, b1], [a0, b0 + f, a0 + f, b1 - f], [a1 - f, b0 + f, a1, b1 - f], [-i(1), b0 + f, i(1), b1 - f]] as [number, number, number, number][]) box(p, q, e0, r, s, d1, M, 'the frame of its intake');
  K.collide = false; const G = `${A}: the wire mesh over its intake`;
  for (const [p, q] of [[a0 + f, -i(1)], [i(1), a1 - f]]) { const nz = Math.floor((q - p) / i(1.5)), ny = Math.floor((b1 - b0 - 2 * f) / i(1.5)); for (let k = 1; k < nz; k++) { const z = p + (q - p) * k / nz; K.box(z - i(0.06), b0 + f, e0 + i(0.3), z + i(0.06), b1 - f, e0 + i(0.42), 'galv_deck', G, 'inlet_guard'); } for (let k = 1; k < ny; k++) { const y = b0 + f + (b1 - b0 - 2 * f) * k / ny; K.box(p, y - i(0.06), e0 + i(0.43), q, y + i(0.06), e0 + i(0.55), 'galv_deck', G, 'inlet_guard'); } }
  K.collide = true;
  // the bearings, each on a cross angle at the cabinet's ends
  for (const z of [z0 + t + i(1.9), z1 - t - i(1.9)]) { box(z - i(1.4), -i(4.6), d0 + i(0.3), z + i(1.4), -i(3), e0, 'equip_blue', 'the channel its bearing stands on', 'bearing_frame'); K.box(z - i(1), -i(3), -i(3.4), z + i(1), -i(1.22), i(3.4), 'equip_dark', 'a pillow block bearing', 'bearing'); for (const s of [-1, 1]) K.box(z - i(1), -i(1.22), s > 0 ? i(1.22) : -i(2.5), z + i(1), i(1.22), s > 0 ? i(2.5) : -i(1.22), 'equip_dark', 'a pillow block bearing', 'bearing'); K.box(z - i(1), i(1.22), -i(2), z + i(1), i(2.4), i(2), 'equip_dark', 'a pillow block bearing, its cap', 'bearing'); }
  // its four spring hangers up to B2's deck
  const top = yOf(283.575) - at[1]; for (const z of [z0 + i(3), z1 - i(3)]) { for (const d of [d0 + i(3), d1 - i(3)]) {
    const H = 'a spring hanger (type VI, 1" static deflection, M-A-141)', KF = new Kit(w, K.f, src, tag); KF.fine = true; for (const [p, q] of [[y1 + i(1.6), top - i(10.25)], [top - i(5.75), top - i(0.35)]]) KF.turn([z, 0, d], 'y', [[p, i(0.19)], [q, i(0.19)]], 'steel', `${H}: its rod`, 'hanger'); K.box(z - i(1.5), y1, d - i(1.5), z + i(1.5), y1 + i(0.3), d + i(1.5), 'steel', `${H}: its plate on the cabinet`, 'hanger'); KF.turn([z, 0, d], 'y', [[y1 + i(0.3), i(0.5)], [y1 + i(1.6), i(0.5)]], 'steel', `${H}: its nut`, 'hanger');
    const m = top - i(6); for (const s of [-1, 1]) K.box(z - i(1.4), m - i(4), d + s * i(1.55) - i(0.12), z + i(1.4), m, d + s * i(1.55) + i(0.12), 'steel', `${H}: its box`, 'hanger'); for (const v of [m - i(4.25), m]) K.box(z - i(1.4), v, d - i(1.67), z + i(1.4), v + i(0.25), d + i(1.67), 'steel', `${H}: its box`, 'hanger'); for (let k = 0; k < 5; k++) KF.turn([z, 0, d], 'y', [[m - i(4) + k * i(0.8), i(0.85)], [m - i(3.6) + k * i(0.8), i(1.2)], [m - i(3.2) + k * i(0.8), i(0.85)]], 'black_paint', `${H}: its coil`, 'hanger'); K.box(z - i(2), top - i(0.35), d - i(2), z + i(2), top, d + i(2), 'steel', `${H}: its plate under the deck`, 'hanger'); } }
  // the motor on its bracket west of the cabinet, the belts outside the north end
  const zg = 1.44 * D1 / 2 + 0.2 * D1 + i(8.8) + i(5), sr = Math.min(0.24 * D1, i(3.1) * mrpm / rpm), s2 = sr * rpm / mrpm, md = 2.45, my = -i(2), mr = i(3.6), ml = i(12), mz = zg - i(4.4) - ml, ft = my - Math.sqrt(mr * mr - (mr * 0.75 - i(0.8)) ** 2), KM = new Kit(w, K.f, `${src}: its motor, ${hp} HP, ${mrpm} rpm`, tag); KM.fine = true; KM.collide = true;
  KM.box(mz - i(1), my - mr - i(1.2), d1, mz + ml, my - mr - i(0.6), md + mr + i(1.5), 'equip_blue', 'the bracket it stands on, bolted to the cabinet', 'bracket'); for (const z of [mz - i(1), mz + ml - i(0.4)]) KM.prism([z, my - mr - i(1.2), d1], [0, 0, 1], [0, 1, 0], [1, 0, 0], [[0, 0], [md + mr + i(1) - d1, 0], [0, -i(8)]], 0, i(0.4), 'equip_blue', 'the bracket, its knee', 'bracket');
  for (const s of [-1, 1]) KM.box(mz + i(3), my - mr - i(0.6), md + s * mr * 0.75 - i(0.8), mz + ml - i(3), ft, md + s * mr * 0.75 + i(0.8), 'equip_dark', 'its feet', 'motor');
  motorBody(KM, mz, my, md, mr, ml, 'its motor', [[Math.PI, 1.0]]); KM.turn([0, my, md], 'z', [[mz + ml, i(0.5)], [zg - i(2.2), i(0.5)]], 'steel', 'its shaft', 'motor'); KM.box(mz + i(4), my - i(2), md + mr + i(0.4), mz + i(8), my + i(2), md + mr + i(2.6), 'equip_dark', 'its conduit box', 'conduit_box');
  { const n1 = w.solids.length, KR = new Kit(w, K.f, `${src}: its motor's sheave`, `${tag}:rotor`); KR.fine = true; KR.turn([zg, my, md], 'z', [[-i(2), s2], [i(2), s2]], 'steel', "the motor's sheave", 'sheave'); sheaveFaces(KR, zg, my, md, s2); w.rotors.push({ label: 'T-S2-1', unit: 'T-S2-1', parts: w.solids.slice(n1), at: K.at(zg, my, md), axis: [shaft[0], 0, shaft[1]], rpm: mrpm * Math.sign(out[1] * shaft[0] - out[0] * shaft[1]), reach: 1, quiet: true }); }
  const KB = new Kit(w, K.f, src, tag); belts(KB, zg, [md, my], sr, s2, 2);
  const g0 = sr + i(2.5), g1 = i(5.2), v: P2 = [md, my], l = Math.hypot(...v), base = Math.atan2(v[1], v[0]), da = Math.acos((g0 - g1) / l), hull: P2[] = [], n8 = 14, n5 = 8;
  for (let k = 0; k <= n8; k++) { const q = base + da + (2 * Math.PI - 2 * da) * k / n8; hull.push([g0 * Math.cos(q), g0 * Math.sin(q)]); } for (let k = 0; k <= n5; k++) { const q = base - da + 2 * da * k / n5; hull.push([v[0] + g1 * Math.cos(q), v[1] + g1 * Math.sin(q)]); }
  meshFace(KB, hull, zg + i(2.4), zg + i(3), base); const c: P2 = [hull.reduce((s, p) => s + p[0], 0) / hull.length, hull.reduce((s, p) => s + p[1], 0) / hull.length], inn = (p: P2): P2 => { const r = Math.hypot(p[0] - c[0], p[1] - c[1]); return [p[0] + (c[0] - p[0]) / r * i(0.12), p[1] + (c[1] - p[1]) / r * i(0.12)]; };
  hull.forEach((a, k) => { const b = hull[(k + 1) % hull.length]; KB.prism([0, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0], [a, b, inn(b), inn(a)], z1 + i(0.05), zg + i(2.4), 'belt_guard', 'the belt guard, its rim, on the cabinet\'s end', 'guard'); });
}
