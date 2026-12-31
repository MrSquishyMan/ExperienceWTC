// TOWER A: B2's transfer fan (v2.22.3), M-A-11 rev 7 (its place), M-A-141 rev 12 (its figures):
//   T-S1-1, in the storage by columns 112 - 115, "SUSPENDED": 3,320 cfm at 1/2", 526 rpm, top horizontal, counter-clockwise, one 15" wheel with two inlets (Series 16000, 16208), 3/4 hp, 1" isolators (type VI: spring hangers); to the north garage, El 284.
//     Its cabinet's plan off M-A-11 (about 2'-7" x 4'-2"), its height and make ASSUMED as T-S2-1's on B3: sheet steel panels, the intake open to the east behind wire mesh, the motor on a bracket outside, the belts under a guard.
import type { World } from '../world/world';
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import { belts, buildFan, meshFace, sheaveFaces } from '../gen/fan';
import { motorBody } from '../gen/motor';
import { Kit } from '../gen/kit';
import type { P2 } from '../gen/plate';

const i = (v: number) => v / 12, C = 103.583;
/** its shaft: E, N, El; its wheel */
const E1 = 155.575, N1 = 200.9, Y1 = 290.7, D = 15 / 12;
export function buildB2Fans(w: World): string {
  const src = 'T-S1-1, M-A-11 rev 7, M-A-141 rev 12', at: V3 = [C - E1, yOf(Y1), C - N1], tag = 'mech:fan:T-S1-1', shaft: [number, number] = [0, 1], out: [number, number] = [1, 0], hp = 0.75, rpm = 526, mrpm = 1750;
  buildFan(w, { tag, src, label: 'T-S1-1', at, shaft, out, D, dw: true, turn: 90, rpm, hp, motorRpm: mrpm, motor: -1.56, base: 0, pad: 0, ducted: true, hung: true });
  // its frame: along the shaft (z, south), up (y), east (d); its outlet on the west side, over the shaft
  const K = new Kit(w, { o: at, z: [shaft[0], 0, shaft[1]], y: [0, 1, 0], d: [out[0], 0, out[1]] }, src, tag), M = 'casing_cream', A = 'its cabinet (Series 16000, 16208; its make ASSUMED)'; K.collide = true;
  const zg = 1.44 * D / 2 + 0.2 * D + i(8.8) + i(5), z0 = -2.17, z1 = zg - 0.323, y0 = -1.2, y1 = 1.56, d0 = -0.82 * D, d1 = 1.575, t = i(0.9), W = 1.44 * D / 2 + i(1.6), O0 = -i(1.85), O1 = 1.06 * D + i(1.85), so = i(1.35);
  const box = (a: number, b: number, c: number, e: number, f: number, g: number, m: string, what: string, tg = 'cabinet') => K.box(a, b, c, e, f, g, m, `${A}: ${what}`, tg);
  box(z0, y1 - t, d0, z1, y1, d1, M, 'its top'); box(z0, y0, d0, z1, y0 + t, d1, M, 'its bottom'); box(z0, y0 + t, d0, z0 + t, y1 - t, d1, M, 'its north end');
  for (const [p, q, r, s] of [[y0 + t, d0, -so, d1], [so, d0, y1 - t, d1], [-so, d0, so, -so], [-so, so, so, d1]]) box(z1 - t, p, q, z1, r, s, M, 'its south end, the shaft through it');
  // its west side, open at the fan's outlet
  for (const [a, b, c, e] of [[z0 + t, -W, y0 + t, y1 - t], [W, z1 - t, y0 + t, y1 - t], [-W, W, y0 + t, O0], [-W, W, O1, y1 - t]] as [number, number, number, number][]) if (e - c > 0.005) box(a, c, d0, b, e, d0 + i(0.3), M, 'its west side, round the outlet');
  // the intake: open to the east, a frame round it, wire mesh both ways, a middle post
  const f = i(2.5), a0 = z0 + t, a1 = z1 - t, b0 = y0 + t, b1 = y1 - t, e0 = d1 - i(0.9);
  for (const [p, q, r, s] of [[a0, b0, a1, b0 + f], [a0, b1 - f, a1, b1], [a0, b0 + f, a0 + f, b1 - f], [a1 - f, b0 + f, a1, b1 - f], [-i(1), b0 + f, i(1), b1 - f]] as [number, number, number, number][]) box(p, q, e0, r, s, d1, M, 'the frame of its intake');
  K.collide = false; const G = `${A}: the wire mesh over its intake`;
  for (const [p, q] of [[a0 + f, -i(1)], [i(1), a1 - f]]) { const nz = Math.floor((q - p) / i(1.5)), ny = Math.floor((b1 - b0 - 2 * f) / i(1.5)); for (let k = 1; k < nz; k++) { const z = p + (q - p) * k / nz; K.box(z - i(0.06), b0 + f, e0 + i(0.3), z + i(0.06), b1 - f, e0 + i(0.42), 'galv_deck', G, 'inlet_guard'); } for (let k = 1; k < ny; k++) { const y = b0 + f + (b1 - b0 - 2 * f) * k / ny; K.box(p, y - i(0.06), e0 + i(0.43), q, y + i(0.06), e0 + i(0.55), 'galv_deck', G, 'inlet_guard'); } }
  K.collide = true;
  // the bearings, each on a cross channel at the cabinet's ends
  for (const z of [z0 + t + i(1.9), z1 - t - i(1.9)]) { box(z - i(1.4), -i(4.6), d0 + i(0.3), z + i(1.4), -i(3), e0, 'equip_blue', 'the channel its bearing stands on', 'bearing_frame'); K.box(z - i(1), -i(3), -i(3.4), z + i(1), -i(1.22), i(3.4), 'equip_dark', 'a pillow block bearing', 'bearing'); for (const s of [-1, 1]) K.box(z - i(1), -i(1.22), s > 0 ? i(1.22) : -i(2.5), z + i(1), i(1.22), s > 0 ? i(2.5) : -i(1.22), 'equip_dark', 'a pillow block bearing', 'bearing'); K.box(z - i(1), i(1.22), -i(2), z + i(1), i(2.4), i(2), 'equip_dark', 'a pillow block bearing, its cap', 'bearing'); }
  // its four spring hangers up to B1's slab, between two beams
  const top = yOf(293.6) - at[1]; for (const z of [z0 + i(3), z1 - i(3)]) for (const d of [d0 + i(3), 0.8]) {
    const H = 'a spring hanger (type VI, 1" static deflection, M-A-141)', KF = new Kit(w, K.f, src, tag); KF.fine = true; for (const [p, q] of [[y1 + i(1.6), top - i(10.25)], [top - i(5.75), top - i(0.35)]]) KF.turn([z, 0, d], 'y', [[p, i(0.19)], [q, i(0.19)]], 'steel', `${H}: its rod`, 'hanger'); K.box(z - i(1.5), y1, d - i(1.5), z + i(1.5), y1 + i(0.3), d + i(1.5), 'steel', `${H}: its plate on the cabinet`, 'hanger'); KF.turn([z, 0, d], 'y', [[y1 + i(0.3), i(0.5)], [y1 + i(1.6), i(0.5)]], 'steel', `${H}: its nut`, 'hanger');
    const m = top - i(6); for (const s of [-1, 1]) K.box(z - i(1.4), m - i(4), d + s * i(1.55) - i(0.12), z + i(1.4), m, d + s * i(1.55) + i(0.12), 'steel', `${H}: its box`, 'hanger'); for (const v of [m - i(4.25), m]) K.box(z - i(1.4), v, d - i(1.67), z + i(1.4), v + i(0.25), d + i(1.67), 'steel', `${H}: its box`, 'hanger'); for (let k = 0; k < 5; k++) KF.turn([z, 0, d], 'y', [[m - i(4) + k * i(0.8), i(0.85)], [m - i(3.6) + k * i(0.8), i(1.2)], [m - i(3.2) + k * i(0.8), i(0.85)]], 'black_paint', `${H}: its coil`, 'hanger'); K.box(z - i(2), top - i(0.35), d - i(2), z + i(2), top, d + i(2), 'steel', `${H}: its plate under the slab`, 'hanger'); }
  // the motor on its bracket west of the cabinet, beside the duct; the belts outside the south end
  const sr = Math.min(0.24 * D, i(3.1) * mrpm / rpm), s2 = sr * rpm / mrpm, my = -i(3), mr = i(3.1), ml = i(9), md = d0 - i(3) - mr, mz = zg - i(4.4) - ml, ft = my - Math.sqrt(mr * mr - (mr * 0.75 - i(0.8)) ** 2), KM = new Kit(w, K.f, `${src}: its motor, 3/4 HP, ${mrpm} rpm`, tag); KM.fine = true; KM.collide = true;
  KM.box(mz - i(1), my - mr - i(1.2), md - mr - i(1.5), mz + ml, my - mr - i(0.6), d0, 'equip_blue', 'the bracket it stands on, bolted to the cabinet', 'bracket'); for (const z of [mz - i(1), mz + ml - i(0.4)]) KM.prism([z, my - mr - i(1.2), d0], [0, 0, -1], [0, 1, 0], [1, 0, 0], [[0, 0], [d0 - md + mr + i(1), 0], [0, -i(6)]], 0, i(0.4), 'equip_blue', 'the bracket, its knee', 'bracket');
  for (const s of [-1, 1]) KM.box(mz + i(2.4), my - mr - i(0.6), md + s * mr * 0.75 - i(0.8), mz + ml - i(2.2), ft, md + s * mr * 0.75 + i(0.8), 'equip_dark', 'its feet', 'motor');
  motorBody(KM, mz, my, md, mr, ml, 'its motor', [[Math.PI, 1.0]]); KM.turn([0, my, md], 'z', [[mz + ml, i(0.35)], [zg - i(2.2), i(0.35)]], 'steel', 'its shaft', 'motor'); KM.box(mz + i(2.6), my - i(2), md - mr - i(2.4), mz + i(6.6), my + i(2), md - mr - i(0.3), 'equip_dark', 'its conduit box', 'conduit_box');
  { const n1 = w.solids.length, KR = new Kit(w, K.f, `${src}: its motor's sheave`, `${tag}:rotor`); KR.fine = true; KR.turn([zg, my, md], 'z', [[-i(2), s2], [i(2), s2]], 'steel', "the motor's sheave", 'sheave'); sheaveFaces(KR, zg, my, md, s2); w.rotors.push({ label: 'T-S1-1', unit: 'T-S1-1', parts: w.solids.slice(n1), at: K.at(zg, my, md), axis: [shaft[0], 0, shaft[1]], rpm: mrpm * Math.sign(out[1] * shaft[0] - out[0] * shaft[1]), reach: 1, quiet: true }); }
  const KB = new Kit(w, K.f, src, tag); belts(KB, zg, [md, my], sr, s2, 1);
  const g0 = sr + i(2.5), g1 = i(4.4), v: P2 = [md, my], l = Math.hypot(...v), base = Math.atan2(v[1], v[0]), da = Math.acos((g0 - g1) / l), hull: P2[] = [], n8 = 14, n5 = 8;
  for (let k = 0; k <= n8; k++) { const q = base + da + (2 * Math.PI - 2 * da) * k / n8; hull.push([g0 * Math.cos(q), g0 * Math.sin(q)]); } for (let k = 0; k <= n5; k++) { const q = base - da + 2 * da * k / n5; hull.push([v[0] + g1 * Math.cos(q), v[1] + g1 * Math.sin(q)]); }
  meshFace(KB, hull, zg + i(2.4), zg + i(3), base); const c: P2 = [hull.reduce((s, p) => s + p[0], 0) / hull.length, hull.reduce((s, p) => s + p[1], 0) / hull.length], inn = (p: P2): P2 => { const r = Math.hypot(p[0] - c[0], p[1] - c[1]); return [p[0] + (c[0] - p[0]) / r * i(0.12), p[1] + (c[1] - p[1]) / r * i(0.12)]; };
  hull.forEach((a, k) => { const b = hull[(k + 1) % hull.length]; KB.prism([0, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0], [a, b, inn(b), inn(a)], z1 + i(0.05), zg + i(2.4), 'belt_guard', "the belt guard, its rim, on the cabinet's end", 'guard'); });
  return 'T-S1-1 (hung)';
}
