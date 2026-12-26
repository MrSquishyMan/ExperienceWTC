// TOWER A: B6's smaller machines (v2.17.0): the two cabinet units ACS-S5-2, ACS-S5-3 (their casings raised on steel, sections S5-3 and S5-8), the return fan hung for ACR-S5-1, the coil pumps
//   FP-S5-1, 2, 3, 5, the two duplex condensate pumps in their pits, the two flash tanks.
//   Where: M-A-2 rev 4 and M-A-3 rev 7; what: M-A-139 rev 6, M-A-141 rev 12, M-A-156 rev 2, M-A-158.  The makers' forms (pumps, receiver, tank, cabinet) are as such machines are: ASSUMED.
import { worldKit } from '../gen/mep';
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World, Solid } from '../world/world';
import { buildCasing, type AccessDoor, type Coil } from '../gen/ahu';
import { Kit } from '../gen/kit';
import { motorBody } from '../gen/motor';
import { letter } from '../gen/lettering';
import { barrelNormal } from '../gen/mep';

const i = (v: number) => v / 12, FLOOR = yOf(242), O: V3 = [0, 0, 0];
const motor = (K: Kit, x0: number, y: number, z: number, r: number, l: number, what: string, box = 1) => {
  motorBody(K, x0, y, z, r, l, what, [[Math.PI, 0.95], ...(box ? [[box > 0 ? Math.PI / 2 : -Math.PI / 2, Math.asin(Math.min(0.9, i(2.4) / r)) + 0.08]] as [number, number][] : []), [-Math.PI / 2 * (box || 1), Math.asin(Math.min(0.9, i(1.2) / r)) + 0.06]]);
  if (box) K.box(x0 + l * 0.35, y - i(2.2), box > 0 ? z + r : z - r - i(2.6), x0 + l * 0.35 + i(4.4), y + i(2.2), box > 0 ? z + r + i(2.6) : z - r, 'equip_dark', `${what}, its conduit box`, 'conduit_box');
};

/** a casing on the pad at the wall, the rest raised on an angle iron frame, the fan's cabinet at its end */
interface Cabinet { n: string; pad: number; low: { b0: number; b1: number; a: number; roof: number; doors: AccessDoor[] }; up: { b0: number; b1: number; a0: number; a1: number; y0: number; roof: number; filter: [number, number]; coils: [Coil['kind'], number, number][]; doors: AccessDoor[] }; fan: { b0: number; b1: number; a0: number; a1: number; y0: number; y1: number; outlets: number[]; size: [number, number]; out: number; hp: number; motorSide: 1 | -1; rpm: number } }
const CABS: Cabinet[] = [
  { n: 'ACS-S5-2', pad: i(8), low: { b0: -18.98, b1: -11.14, a: 5.3, roof: 7.5, doors: [{ side: 'b1', at: 2.7, w: i(24), h: i(60), foot: i(4) }] },
    up: { b0: -19.9, b1: -10.15, a0: 5.3, a1: 14.2, y0: 3.8, roof: 7.33, filter: [0.9, 2.1], coils: [['preheat', 6.4, 7.1], ['cooling', 7.35, 8.6]], doors: [{ side: 'b1', at: 4.4, w: i(20), h: i(30), foot: i(4) }] },
    fan: { b0: -20.0, b1: -10.05, a0: 14.24, a1: 18.5, y0: 3.8, y1: 6.8, outlets: [-17.35, -12.85], size: [21, 24], out: 17.04, hp: 15, motorSide: 1, rpm: 850 } },
  { n: 'ACS-S5-3', pad: i(8), low: { b0: 29.08, b1: 37.04, a: 5.3, roof: 7.5, doors: [{ side: 'b0', at: 2.7, w: i(24), h: i(60), foot: i(4), flip: true }] },
    up: { b0: 28.1, b1: 37.85, a0: 5.3, a1: 15.6, y0: 3.8, roof: 7.33, filter: [0.9, 2.1], coils: [['preheat', 5.6, 6.3], ['cooling', 6.6, 8.1], ['reheat', 8.9, 9.6]], doors: [{ side: 'b0', at: 4.0, w: i(18), h: i(30), foot: i(4) }] },
    fan: { b0: 27.0, b1: 37.6, a0: 16.1, a1: 20.0, y0: 3.8, y1: 6.8, outlets: [32.3], size: [40, 24], out: 18.64, hp: 20, motorSide: 1, rpm: 771 } },
];
function cabinet(w: World, c: Cabinet) {
  const src = `${c.n} (M-A-2 rev 4, M-A-5 rev 5 S5-3)`, tag = `mech:ahu:${c.n}`, base = { name: c.n, tag, src, label: c.n, a: [0, -1] as [number, number], b: [1, 0] as [number, number], floor: FLOOR };
  buildCasing(w, { ...base, o: [0, -42.959], base: c.pad, sides: [{ a: 0.03, b0: c.low.b0, b1: c.low.b1 }, { a: c.low.a, b0: c.low.b0, b1: c.low.b1 }], roof: [{ a: 0.03, y: c.low.roof - i(2) }, { a: c.low.a, y: c.low.roof - i(2) }], doors: c.low.doors, coils: [], endHoles: [[c.low.b0 + i(4), c.low.b1 - i(4), c.up.y0 + i(3), c.up.roof - i(3)]] });
  const len = c.up.a1 - c.up.a0;
  const r = buildCasing(w, { ...base, o: [0, -42.959 - c.up.a0], base: c.up.y0, sides: [{ a: 0.02, b0: c.up.b0, b1: c.up.b1 }, { a: len, b0: c.up.b0, b1: c.up.b1 }], roof: [{ a: 0.02, y: c.up.roof - i(2) }, { a: len, y: c.up.roof - i(2) }], doors: c.up.doors, filter: { a0: c.up.filter[0], a1: c.up.filter[1], kind: 'rack' },
    coils: c.up.coils.map(([kind, a0, a1]) => ({ kind, a0, a1, sections: 1, tube: c.up.b1 - c.up.b0 - 0.7, rows: kind === 'cooling' ? 4 : 1 })), noEnd: true });
  // the floor of the raised part, its shoulders beside the low part
  const K = worldKit(w, src, tag); K.collide = true; const Z = (a: number) => -42.959 - a, MT = 'casing_cream', P = (x0: number, x1: number, a0: number, a1: number, y0: number, y1: number, what: string, t = 'casing', m = MT) => K.box(x0, FLOOR + y0, Z(a1), x1, FLOOR + y1, Z(a0), m, what, t);
  P(c.up.b0, c.up.b1, c.up.a0 + 0.02, c.up.a1, c.up.y0 - i(2), c.up.y0, 'its casing, the raised floor'); for (const [p, q] of [[c.up.b0 + i(2), c.low.b0], [c.low.b1, c.up.b1 - i(2)]]) if (q - p > 0.05) P(p, q, c.up.a0 + 0.02, c.up.a0 + 0.02 + i(2), c.up.y0, c.up.roof - i(2), 'its casing, a shoulder');
  // ---------------------------------------------------------------- the fan's cabinet, a canvas connection between when they stand apart
  const F = c.fan, W = "the fan's cabinet"; if (F.a0 - c.up.a1 > 0.2) for (const [x0, x1, y0, y1] of [[c.up.b0 + 0.1, c.up.b1 - 0.35, c.up.y0, c.up.y0 + i(0.12)], [c.up.b0 + 0.1, c.up.b1 - 0.35, F.y1 - i(0.4), F.y1 - i(0.28)], [c.up.b0 + 0.1, c.up.b0 + 0.11, c.up.y0 + i(0.12), F.y1 - i(0.4)], [c.up.b1 - 0.36, c.up.b1 - 0.35, c.up.y0 + i(0.12), F.y1 - i(0.4)]]) P(x0, x1, c.up.a1, F.a0, y0, y1, 'the canvas connection', 'flex', 'duct_canvas');
  const T = i(2), EP = 'casing_cream', cab = (x0: number, x1: number, a0: number, a1: number, y0: number, y1: number, what: string) => P(x0, x1, a0, a1, y0, y1, what, 'cabinet', EP);
  cab(F.b0, F.b1, F.a0, F.a1, F.y0, F.y0 + T, `${W}, the floor`); cab(F.b0, F.b1, F.a1 - T, F.a1, F.y0 + T, F.y1 - T, `${W}, the back`); cab(F.b0, F.b0 + T, F.a0, F.a1 - T, F.y0 + T, F.y1 - T, `${W}, a side`); cab(F.b1 - T, F.b1, F.a0, F.a1 - T, F.y0 + T, F.y1 - T, `${W}, a side`);
  // (v2.18.4: the sheet round the connection, on the cabinet's front and on the casing's end: both stood open beside it)
  { const far = F.a0 - c.up.a1 > 0.2, C = far ? [c.up.b0 + 0.1, c.up.b1 - 0.35, c.up.y0, F.y1 - i(0.28)] : [c.up.b0, c.up.b1, c.up.y0, c.up.roof];
    const rim = (x0: number, x1: number, y0: number, y1: number, a0: number, a1: number, what: string, t: string) => { const l = Math.min(Math.max(C[0], x0), x1), r = Math.max(Math.min(C[1], x1), x0), b = Math.min(Math.max(C[2], y0), y1), u = Math.max(Math.min(C[3], y1), y0);
      for (const [p, q, g, h] of [[x0, l, y0, y1], [r, x1, y0, y1], [l, r, y0, b], [l, r, u, y1]]) if (q - p > i(0.05) && h - g > i(0.05)) P(p, q, a0, a1, g, h, what, t); };
    rim(F.b0 + T, F.b1 - T, F.y0 + T, F.y1 - T, F.a0, F.a0 + i(0.5), `${W}, its front round the connection`, 'cabinet'); if (!far) C[3] = F.y1 - T; rim(c.up.b0 + i(2), c.up.b1 - i(2), c.up.y0, c.up.roof - i(2), c.up.a1 - i(0.5), c.up.a1, 'its casing, its end round the connection', 'casing'); }
  { const oy = F.size[1] / 24, ox = F.size[0] / 24, cs = [F.b0, ...F.outlets.flatMap(x => [x - ox, x + ox]), F.b1]; cab(F.b0, F.b1, F.a0, F.out - oy, F.y1 - T, F.y1, `${W}, the top`); cab(F.b0, F.b1, F.out + oy, F.a1, F.y1 - T, F.y1, `${W}, the top`); for (let k = 0; k < cs.length; k += 2) cab(cs[k], cs[k + 1], F.out - oy, F.out + oy, F.y1 - T, F.y1, `${W}, the top`);
    // an outlet's collar, to the canvas over it
    for (const x of F.outlets) for (const [x0, x1, a0, a1] of [[x - ox - i(1), x + ox + i(1), F.out - oy - i(1), F.out - oy], [x - ox - i(1), x + ox + i(1), F.out + oy, F.out + oy + i(1)], [x - ox - i(1), x - ox, F.out - oy, F.out + oy], [x + ox, x + ox + i(1), F.out - oy, F.out + oy]]) P(x0, x1, a0, a1, F.y1, F.y1 + i(1.6), `${W}, an outlet's collar`, 'cabinet', MT); }
  // panels on its back: joints and quarter turn fasteners
  { const n = 3, l = (F.b1 - F.b0) / n; for (let k = 0; k < n; k++) { const x0 = F.b0 + l * k + i(2.5), x1 = F.b0 + l * (k + 1) - i(2.5); P(x0, x1, F.a1, F.a1 + i(0.6), F.y0 + i(3), F.y1 - i(3), `${W}, a panel that comes off`, 'cabinet', EP); for (const x of [x0 + i(2), x1 - i(2)]) for (const y of [F.y0 + i(6), F.y1 - i(6)]) K.turn([x, FLOOR + y, 0], 'd', [[Z(F.a1 + i(0.95)), i(0.55)], [Z(F.a1 + i(0.6)), i(0.55)]], 'steel', 'its fastener', 'cabinet'); } }
  // ---------------------------------------------------------------- the drive on its side: the fan's shaft and sheave (they turn), the motor on a bracket under, the guard
  const s = F.motorSide, xe = s > 0 ? F.b1 : F.b0, ys = F.y0 + (F.y1 - F.y0) * 0.52, zs = Z(F.out), sr = i(5.5), KR = new Kit(w, { o: [xe, FLOOR + ys, zs], z: [s, 0, 0], y: [0, 1, 0], d: [0, 0, s] }, `${src}: ${W}`, tag), from = w.solids.length;
  KR.turn(O, 'z', [[0, i(1)], [i(4.2), i(1)]], 'steel', "the fan's shaft", 'sheave'); KR.turn(O, 'z', [[i(4.2), sr], [i(7.2), sr]], 'steel', "the fan's sheave", 'sheave'); KR.box(i(7.2), -i(0.5), i(1), i(7.4), i(0.5), sr - i(1), 'equip_dark', 'a spoke', 'sheave');
  const parts: Solid[] = w.solids.slice(from); for (const q of parts) q.dynamic = true; w.rotors.push({ label: c.n, unit: c.n, parts, at: [xe, FLOOR + ys, zs], axis: [s, 0, 0], rpm: F.rpm, reach: 1 });
  const KM = new Kit(w, KR.f, `${src}: its motor, ${F.hp} HP, 1750 rpm`, tag); KM.collide = true; const my = -(ys - c.pad) + i(8.2), mr = i(6.2), mz = i(1.4), ml = i(20);   // (the motor on the pad's edge, on a base of its own)
  KM.box(mz - i(0.6), -(ys - 0) + i(8.05), -i(8), mz + ml, -(ys - 0) + i(9), i(8), 'steel', 'its rail base', 'motor'); motor(KM, mz, my + i(1) + i(0.6) - i(0.4), 0, mr, ml * 0.72, 'the motor', -1); for (const e of [-1, 1]) KM.box(mz + i(2), -(ys) + i(9), e * mr * 0.55 - i(1), mz + ml * 0.6, my + i(1.2) - mr * 0.94, e * mr * 0.55 + i(1), 'equip_dark', 'its feet', 'motor');
  // the motor's sheave and the belts' guard over both: two round ends and what lies between
  { const y0 = my + i(1.2), zg0 = i(3.6), zg1 = i(8.2), zm = mz + ml * 0.72 + i(0.9), r0 = sr + i(2), r1 = i(4), G = 'belt_guard', L = -y0, a = Math.asin((r0 - r1) / L), n = 7, hull: [number, number][] = []; for (let k = 0; k <= n; k++) { const u = -a + (Math.PI + 2 * a) * k / n; hull.push([r0 * Math.cos(u), r0 * Math.sin(u)]); } for (let k = 0; k <= n; k++) { const u = Math.PI + a + (Math.PI - 2 * a) * k / n; hull.push([r1 * Math.cos(u), y0 + r1 * Math.sin(u)]); }
    KM.prism(O, [0, 0, 1], [0, 1, 0], [1, 0, 0], hull, Math.max(zg1, zm + i(1.2)), Math.max(zg1, zm + i(1.2)) + i(0.1), G, "the belts' guard", 'guard'); hull.forEach((p, k) => { const q = hull[(k + 1) % hull.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), t: [number, number] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], nn: [number, number] = [-t[1], t[0]], g = i(0.1); KM.prism(O, [0, 0, 1], [0, 1, 0], [1, 0, 0], [p, q, [q[0] + nn[0] * g - t[0] * g * 0.4, q[1] + nn[1] * g - t[1] * g * 0.4], [p[0] + nn[0] * g + t[0] * g * 0.4, p[1] + nn[1] * g + t[1] * g * 0.4]], k >= n && k <= 2 * n + 1 ? Math.max(zm, zg0) : zg0, Math.max(zg1, zm + i(1.2)), G, "the belts' guard", 'guard'); }); }
  return r.coils.length + parts.length;
}

/** the angle iron frame under the raised part and the fan's cabinet (S5-3: "angle iron frame"; its members 3" x 3" x 1/4", the bays ASSUMED) */
function frame(w: World, c: Cabinet) {
  const K = worldKit(w, `${c.n} (M-A-5 rev 5 S5-3): its angle iron frame`, `mech:ahu:${c.n}:frame`); K.collide = true; const Z = (a: number) => -42.959 - a, A = i(3), t = i(0.25), y1 = FLOOR + c.up.y0 - i(2), M = 'steel';
  const x0 = Math.max(c.up.b0, c.fan.b0) + 0.95, x1 = Math.min(c.up.b1, c.fan.b1) - 0.95, As = [c.up.a0 + 0.35, (c.up.a0 + c.fan.a1) / 2, c.fan.a1 - 0.5];
  for (const a of As) for (const [x, g] of [[x0, 1], [x1, -1]] as [number, number][]) { const z = Z(a), foot = FLOOR + c.pad;
    K.box(Math.min(x, x + g * A), foot, z - t, Math.max(x, x + g * A), y1 - A, z, M, 'a leg', 'leg'); K.box(Math.min(x, x + g * t), foot, z, Math.max(x, x + g * t), y1 - A, z + A - t, M, 'a leg', 'leg'); }
  for (const x of [x0, x1]) { const g = x === x0 ? 1 : -1; K.box(Math.min(x, x + g * t), y1 - A, Z(c.fan.a1 - 0.1), Math.max(x, x + g * t), y1, Z(c.up.a0 + 0.08), M, 'a rail', 'rail'); K.box(Math.min(x + g * t, x + g * A), y1 - t, Z(c.fan.a1 - 0.1), Math.max(x + g * t, x + g * A), y1, Z(c.up.a0 + 0.08), M, 'a rail', 'rail'); }
  for (const a of As) { const z = Z(a); K.box(x0 + A, y1 - t - A, z - t, x1 - A, y1 - t, z, M, 'a cross angle', 'rail'); }
  // (the fan's cabinet stands as high as the casing: a filler under it when its floor is on the same level)
}

/** ACR-S5-1's return fan: a wheel in line in a round housing hung between its two ducts */
function inline(w: World) {
  const x = -98.88, y = yOf(259.3), R = i(26), z0 = -39.4, z1 = -30.8, src = 'ACR-S5-1 (M-A-3 rev 7, M-A-141 rev 12): in line, 40 1/4" wheel', K = new Kit(w, { o: [x, y, 0], z: [0, 0, 1], y: [0, 1, 0], d: [-1, 0, 0] }, src, 'mech:fan:ACR-S5-1'), KF = K; K.collide = true;
  const n = 48, round = barrelNormal([x, y, 0], [0, 0, 1]), seg = (r0: number, r1: number, a: number, b: number, mat: string, what: string, t: string) => { for (let k = 0; k < n; k++) { const p = 2 * Math.PI * k / n, q = 2 * Math.PI * (k + 1) / n, P = (r: number, u: number): [number, number] => [r * Math.cos(u), r * Math.sin(u)]; KF.prism(O, [0, 0, 1], [0, 1, 0], [1, 0, 0], [P(r0, p), P(r1, p), P(r1, q), P(r0, q)], a, b, mat, what, t).smooth = round; } };
  seg(R - i(0.25), R, z0, z1, 'casing_cream', 'its housing', 'housing'); for (const z of [z0, (z0 + z1) / 2, z1 - i(0.3)]) seg(R, R + i(1.6), z, z + i(0.3), 'casing_cream', "a ring of its housing", 'housing');
  const from = w.solids.length, KR = new Kit(w, K.f, `${src}: its wheel`, 'mech:fan:ACR-S5-1'), m = (z0 + z1) / 2 + 0.6; KR.turn(O, 'z', [[m - 0.5, i(5)], [m, i(9)]], 'equip_dark', 'its hub', 'wheel'); KR.turn(O, 'z', [[m, i(9)], [m + i(5), i(9)]], 'equip_dark', 'its hub', 'wheel');
  for (let k = 0; k < 9; k++) { const u = 2 * Math.PI * k / 9, e: V3 = [0, Math.cos(u), Math.sin(u)], v: V3 = [0.5, -Math.sin(u) * 0.866, Math.cos(u) * 0.866], nn: V3 = [0.866, Math.sin(u) * 0.5, -Math.cos(u) * 0.5]; KR.prism([m + i(2.5), 0, 0], v, nn, e, [[-i(3.6), -i(0.15)], [i(3.6), -i(0.15)], [i(3.6), i(0.15)], [-i(3.6), i(0.15)]], i(8.4), i(20), 'equip_dark', 'a blade', 'wheel'); }
  const parts = w.solids.slice(from); for (const q of parts) { q.dynamic = true; } w.rotors.push({ label: 'ACR-S5-1', unit: 'ACR-S5-1', parts, at: [x, y, m], axis: [0, 0, 1], rpm: 860, reach: 2 });
  motor(K, (z0 + z1) / 2 - 1.2, R + i(9), 0, i(5.4), i(16), 'its motor on top', 1); K.box((z0 + z1) / 2 - 1.1, R, -i(4), (z0 + z1) / 2 - 1.0, R + i(1.6), i(4), 'steel', "its motor's saddle", 'motor'); K.box((z0 + z1) / 2 - 1.1, R + i(1.6), -i(5), (z0 + z1) / 2 + 0.05, R + i(3.5), i(5), 'steel', "its motor's rails", 'motor');
  // the square ends the canvas is fixed to
  for (const [z, g] of [[z0, -1], [z1, 1]]) { const a = Math.min(z, z + g * i(1.2)), b = Math.max(z, z + g * i(1.2)), H = i(23.6), V = i(17.6), r = R + i(1.6), lo = -i(20.5), hi = i(24.5); for (const [p, q, u, v] of [[-r, -H, lo, hi], [H, r, lo, hi], [-H, H, V, hi], [-H, H, lo, -V]]) K.box(a, u, p, b, v, q, 'equip_paint', 'its end plate', 'housing'); }
}

/** a base mounted end suction pump (M-A-156: "circulating pump"): the motor, the coupling (it turns) under its guard, the volute; `at` the middle of its base, the motor toward -way */
function pump(w: World, n: string, at: [number, number], y0: number, way: [number, number], gpm: number) {
  const src = `${n} (M-A-2 rev 4, M-A-143 rev 5, M-A-156 rev 2): coil pump, ${gpm} gpm (its form ASSUMED)`, K = new Kit(w, { o: [at[0], y0, at[1]], z: [way[0], 0, way[1]], y: [0, 1, 0], d: [-way[1], 0, way[0]] }, src, `mech:pump:${n}`); K.collide = true; const ax = i(11), M = 'valve_iron';
  K.box(-2.1, 0, -0.75, 2.1, i(4), 0.75, 'equip_blue', 'its concrete base, painted (ASSUMED)', 'base'); K.box(-1.85, i(4), -0.5, 1.7, i(5.2), 0.5, 'equip_blue', 'its base plate', 'base'); for (const x of [-1.7, 1.55]) for (const z of [-0.42, 0.42]) K.turn([x, 0, z], 'y', [[i(5.2), i(0.6)], [i(6), i(0.6)]], 'steel', 'an anchor bolt', 'base');
  motor(K, -1.7, ax + i(1.2), 0, i(4.1), i(13.5), 'its motor'); for (const e of [-1, 1]) K.box(-1.45, i(5.2), e * i(2.6) - i(0.8), -0.85, ax + i(1.2) - i(3.85), e * i(2.6) + i(0.8), 'equip_dark', "its motor's feet", 'motor');
  const from = w.solids.length, KR = new Kit(w, K.f, `${src}: the coupling`, K.tag), y = ax + i(1.2); KR.turn([0, y, 0], 'z', [[-0.575, i(0.5)], [-0.3, i(0.5)]], 'steel', 'the shaft', 'coupling'); KR.turn([0, y, 0], 'z', [[-0.3, i(1.7)], [-0.05, i(1.7)]], 'equip_dark', 'the coupling', 'coupling'); KR.box(-0.28, y + i(1.6), -i(0.25), -0.07, y + i(1.85), i(0.25), 'steel', 'its key', 'coupling'); KR.turn([0, y, 0], 'z', [[-0.05, i(0.5)], [0.2, i(0.5)]], 'steel', 'the shaft', 'coupling');
  const parts = w.solids.slice(from); for (const q of parts) q.dynamic = true; const at3 = K.at(0, y, 0); w.rotors.push({ label: n, unit: n, parts, at: at3, axis: [way[0], 0, way[1]], rpm: 1750, reach: 1 });
  for (const e of [-1, 1]) K.box(-0.42, i(5.2), e * i(3) - i(0.08), 0.08, y, e * i(3) + i(0.08), 'belt_guard', "the coupling's guard", 'guard'); { const nn = barrelNormal(K.at(0, y, 0), K.f.z), n = 16, p = (r: number, k: number): [number, number] => [r * Math.cos(Math.PI * k / n), r * Math.sin(Math.PI * k / n)]; for (let k = 0; k < n; k++) K.prism([0, y, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0], [p(i(2.92), k), p(i(3.08), k), p(i(3.08), k + 1), p(i(2.92), k + 1)], -0.42, 0.08, 'belt_guard', "the coupling's guard", 'guard').smooth = nn; }   // (v2.18.4: over the coupling, round; it stood at the shaft's height, the coupling through it)
  K.turn([0, y, 0], 'z', [[0.2, i(2)], [0.23, i(2.4)], [0.38, i(2.5)], [0.46, i(2.8)], [0.52, i(3.5)], [0.55, i(4.5)]], M, 'its bearing frame', 'body'); K.turn([0, y, 0], 'z', [[0.55, i(4.5)], [0.575, i(4.95)], [0.61, i(5.25)], [0.66, i(5.4)], [0.83, i(5.4)], [0.875, i(5.2)], [0.91, i(4.7)], [0.94, i(3.9)], [0.97, i(2.6)]], M, 'its volute', 'body'); K.box(0.6, i(5.2), -i(2), 0.9, y - i(5.6), i(2), M, 'its foot', 'body');
  // suction ahead, discharge up: flanges the pipes end on
  K.turn([0, y, 0], 'z', [[0.97, i(1.6)], [1.17, i(1.6)]], M, 'its suction', 'body'); K.turn([0, y, 0], 'z', [[1.17, i(3)], [1.25, i(3)]], M, "its suction's flange", 'body'); K.turn([0.745, 0, -i(2.2)], 'y', [[y + i(5.41), i(1.5)], [y + i(7.4), i(1.5)]], M, 'its discharge', 'body'); K.turn([0.745, 0, -i(2.2)], 'y', [[y + i(7.4), i(3)], [y + i(8.3), i(3)]], M, "its discharge's flange", 'body');
  K.box(-1.4, y - i(1), -i(4.16), -1.0, y + i(1), -i(4.1), 'aluminum', 'its nameplate', 'motor');
}

/** a duplex condensate pump in its pit: the cast iron receiver, two vertical pumps, the float switches, the control box on the pit's wall */
function condensate(w: World, n: string, box: [number, number, number, number], pumps: [number, number][], inlet: [number, number], floor: number) {
  const src = `${n} (M-A-2 rev 4, M-A-158): duplex condensate pump (its form ASSUMED)`, K = worldKit(w, src, `mech:pump:${n}`); K.collide = true; const [x0, z0, x1, z1] = box, y0 = yOf(floor), M = 'valve_iron', h = 2.45;
  K.box(x0 - 0.15, y0, z0 - 0.15, x1 + 0.15, y0 + i(4), z1 + 0.15, 'concrete', 'its curb (ASSUMED)', 'base'); K.box(x0, y0 + i(4), z0, x1, y0 + i(4) + h, z1, M, 'its receiver', 'receiver');
  K.box(x0 - i(1.2), y0 + i(4) + h - i(1.2), z0 - i(1.2), x1 + i(1.2), y0 + i(4) + h, z0, M, "its receiver's flange", 'receiver'); K.box(x0 - i(1.2), y0 + i(4) + h - i(1.2), z1, x1 + i(1.2), y0 + i(4) + h, z1 + i(1.2), M, "its receiver's flange", 'receiver'); for (const [p, q] of [[x0 - i(1.2), x0], [x1, x1 + i(1.2)]]) K.box(p, y0 + i(4) + h - i(1.2), z0, q, y0 + i(4) + h, z1, M, "its receiver's flange", 'receiver');
  K.box(x0 - i(1.2), y0 + i(4) + h, z0 - i(1.2), x1 + i(1.2), y0 + i(4) + h + i(0.7), z1 + i(1.2), M, "its receiver's cover", 'receiver'); const T = y0 + i(4) + h + i(0.7);
  for (let k = 0; k < 6; k++) for (const z of [z0 - i(0.4), z1 + i(0.4)]) K.turn([x0 + (x1 - x0) * (k + 0.5) / 6, 0, z], 'y', [[T, i(0.55)], [T + i(0.5), i(0.55)]], 'steel', 'a bolt of its cover', 'receiver');
  // the inlet's flange, the vent, the float switches (two, each with its rod's housing), the gauge glass
  K.turn([inlet[0], 0, inlet[1]], 'y', [[T, i(4.4)], [T + i(1.1), i(4.4)]], M, "its inlet's flange", 'receiver'); const vx = x0 + 0.6, vz = z0 + 0.5; K.turn([vx, 0, vz], 'y', [[T, i(1.2)], [yOf(242) + 1.2, i(1.2)]], 'pipe_black', 'its vent, above the floor', 'vent');
  for (const [k, dx] of [[0, 0.7], [1, 1.35]] as [number, number][]) { const x = x1 - dx, z = inlet[1] > (z0 + z1) / 2 ? z0 + 0.55 : z1 - 0.6; K.turn([x, 0, z], 'y', [[T, i(0.9)], [T + i(7), i(0.9)]], M, `its float switch ${k + 1}, the rod's pipe`, 'switch'); K.box(x - i(2.6), T + i(7), z - i(2), x + i(2.6), T + i(13), z + i(2), 'equip_dark', `its float switch ${k + 1} ("M5")`, 'switch'); }
  pumps.forEach(([x, z], k) => { const P = (r0: number, r1: number, a: number, b: number, m: string, what: string, t = 'body') => K.turn([x, 0, z], 'y', [[a, r0], [b, r1]], m, `pump ${k + 1}: ${what}`, t);
    P(i(5.6), i(5.6), y0, y0 + i(1.2), M, 'its foot'); for (const [r0, r1, a, b] of [[4.4, 5, 1.2, 1.8], [5, 5.3, 1.8, 2.8], [5.3, 5.4, 2.8, 4], [5.4, 5.4, 4, 6.4], [5.4, 5.1, 6.4, 7.2], [5.1, 4.4, 7.2, 7.9], [4.4, 3.4, 7.9, 8.6], [3.4, 3, 8.6, 9.6], [3, 3, 9.6, 14], [3, 3.6, 14, 15.4], [3.6, 4.6, 15.4, 16]]) P(i(r0), i(r1), y0 + i(a), y0 + i(b), M, b < 9 ? 'its volute' : "its motor's bracket"); for (let q = 0; q < 6; q++) { const u = q * Math.PI / 3; K.turn([x + i(5.27) * Math.cos(u), 0, z + i(5.27) * Math.sin(u)], 'y', [[y0 + i(1.2), i(0.24)], [y0 + i(1.55), i(0.24)]], 'steel', `pump ${k + 1}: a bolt of its foot`, 'body'); }
    const from = w.solids.length, KR = worldKit(w, `${src}: pump ${k + 1}`, K.tag); KR.turn([x, 0, z], 'y', [[y0 + i(32.4), i(1.2)], [y0 + i(33.6), i(1.2)]], 'steel', "its shaft's end, over the motor", 'coupling'); KR.box(x - i(1.1), y0 + i(33.6), z - i(0.2), x + i(1.1), y0 + i(33.9), z + i(0.2), 'equip_dark', 'its slot', 'coupling'); const parts = w.solids.slice(from); for (const q of parts) q.dynamic = true; w.rotors.push({ label: `${n}, pump ${k + 1}`, unit: `${n}${'AB'[k]}`, parts, at: [x, y0 + i(33), z], axis: [0, 1, 0], rpm: 1750, reach: 1 });
    P(i(4.6), i(4.6), y0 + i(16), y0 + i(17), M, "its motor's flange"); motorBody(new Kit(w, { o: [x, y0, z], z: [0, 1, 0], y: [0, 0, 1], d: [1, 0, 0] }, `${src}: pump ${k + 1}`, K.tag), i(17), 0, 0, i(4.2), i(15.4), 'its motor', [[Math.PI, 0.66]], true, false); K.box(x - i(2.2), y0 + i(20), z - i(6.6), x + i(2.2), y0 + i(24.4), z - i(4.2), 'equip_dark', `pump ${k + 1}: its motor's conduit box`, 'conduit_box'); });
}

/** a flash tank: a horizontal drum with dished ends on two saddles (M-A-156: "flash tank", 18" x 48") */
function flash(w: World, n: string, c: V3, way: 'x' | 'z', foot: number) {
  const src = `flash tank ${n} (M-A-2 rev 4, M-A-3 rev 7, M-A-156 rev 2: 18" x 48")`, K = new Kit(w, { o: c, z: way === 'x' ? [1, 0, 0] : [0, 0, 1], y: [0, 1, 0], d: way === 'x' ? [0, 0, 1] : [-1, 0, 0] }, src, `mech:tank:${n}`); K.collide = true; const R = i(9), L = 1.65, M = 'jacket_canvas';
  // v2.18.4 (the user's picture of it: a dished end in facets, saddles cut to a point): ends of the usual two to one ellipse, a boss where the pipe comes in at the middle; bands about its covering; saddles that
  // lie to the drum: a wear plate round its belly, the web cut to the round, ribs at its edges and its middle, a foot with four bolts
  K.fine = true; const S = L - i(0.5), e = i(4.5); K.turn(O, 'z', [[-S, R], [S, R]], M, 'its shell, covered', 'tank');
  for (const s of [-1, 1]) { const q = [0, 14, 28, 41, 53, 63, 71, 74.5].map((a): [number, number] => [s * (S + e * Math.sin(a * Math.PI / 180)), R * Math.cos(a * Math.PI / 180)]); K.turn(O, 'z', q, M, 'its dished end', 'tank'); const z1 = q[q.length - 1][0]; K.turn(O, 'z', [[z1, i(2.4)], [s * (L + i(4)), i(2.4)]], 'steel', "its end's boss", 'tank'); }
  const ring = (z0: number, z1: number, r0: number, r1: number, a0: number, a1: number, n: number, mat: string, what: string, t: string) => { const nn = barrelNormal(c, K.f.z); for (let k = 0; k < n; k++) { const a = a0 + (a1 - a0) * k / n, b = a0 + (a1 - a0) * (k + 1) / n, p = (r: number, u: number): [number, number] => [r * Math.sin(u), -r * Math.cos(u)]; K.prism(O, [0, 0, 1], [0, 1, 0], [1, 0, 0], [p(r0, a), p(r1, a), p(r1, b), p(r0, b)], z0, z1, mat, what, t).smooth = nn; } }, Rk = R / Math.cos(Math.PI / 48) + i(0.01);
  for (const z of [-S + i(1), 0, S - i(1)]) ring(z - i(0.375), z + i(0.375), Rk, Rk + i(0.06), -Math.PI, Math.PI, 48, 'aluminum', 'a band about its covering', 'tank');
  const f0 = foot - c[1], hw = i(7.4), wr = Rk + i(0.25), ang = Math.asin(hw / wr); for (const s of [-1, 1]) { const z = s * 1.05, n = 16;
    ring(z - i(2.2), z + i(2.2), Rk, wr, -ang, ang, n, 'steel', "its saddle's wear plate", 'saddle');
    for (let k = 0; k < n; k++) { const a = -ang + 2 * ang * k / n, b = -ang + 2 * ang * (k + 1) / n, p = (u: number): [number, number] => [wr * 1.0005 * Math.sin(u), -wr * 1.003 * Math.cos(u)]; K.prism([z, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0], [[p(a)[0], f0 + i(0.5)], [p(b)[0], f0 + i(0.5)], p(b), p(a)], -i(0.19), i(0.19), 'steel', 'its saddle, the web', 'saddle'); }
    for (const [d0, d1] of [[-hw, -hw + i(0.375)], [-i(0.19), i(0.19)], [hw - i(0.375), hw]]) for (const g of [-1, 1]) { const y1 = -Math.sqrt(Math.max(0, (wr * 1.004) ** 2 - Math.min(Math.abs(d0), Math.abs(d1)) ** 2 * (d0 * d1 < 0 ? 0 : 1))); K.box(z + (g < 0 ? -i(2) : i(0.19)), f0 + i(0.5), d0, z + (g < 0 ? -i(0.19) : i(2)), y1, d1, 'steel', 'its saddle, a rib', 'saddle'); }
    K.box(z - i(2.5), f0, -i(8.4), z + i(2.5), f0 + i(0.5), i(8.4), 'steel', "its saddle's foot", 'saddle'); for (const g of [-1, 1]) for (const d of [-1, 1]) { K.turn([z + g * i(1.2), 0, d * i(7.9)], 'y', [[f0 + i(0.5), i(0.42)], [f0 + i(0.85), i(0.42)]], 'steel', 'an anchor bolt, its nut', 'saddle'); K.turn([z + g * i(1.2), 0, d * i(7.9)], 'y', [[f0 + i(0.85), i(0.2)], [f0 + i(1.2), i(0.2)]], 'steel', 'an anchor bolt', 'saddle'); } }
  // its maker's plate on a bracket that stands clear of the covering
  for (const s of [-1, 1]) K.box(i(6) + s * i(2) - i(0.4), -i(0.6), R * 0.99 + i(0.16), i(6) + s * i(2) + i(0.4), i(0.6), R + i(0.55), 'steel', "its maker's plate, the bracket", 'tank'); K.box(i(3), -i(1.6), R + i(0.55), i(9), i(1.6), R + i(0.62), 'aluminum', "its maker's plate", 'tank');
  { const T = new Kit(w, { ...K.f, o: K.at(i(6), 0, R + i(0.62)) }, K.src, K.tag), Tl = new Kit(w, { ...K.f, o: K.at(i(6), 0, R + i(0.69)) }, K.src, K.tag); for (const x of [-1, 1]) for (const y of [-1, 1]) T.turn([x * i(2.7), y * i(1.3), 0], 'd', [[0, i(0.12)], [i(0.06), i(0.09)]], 'steel', "its plate's rivet", 'tank'); letter(Tl, 'FLASH TANK', 0, i(0.5), i(0.55), i(0.07), 'black_paint', 'its letters', 'tank', false, false, true); letter(Tl, '18 X 48', 0, -i(0.9), i(0.5), i(0.07), 'black_paint', 'its letters', 'tank', false, false, true); }
}

export const FT_N: V3 = [-24.45, yOf(257.0), -37], FT_S: V3 = [99.75, yOf(245.2), 31.7];
/** the coil pumps: the middle of the base, the way from the motor to the suction, gpm (M-A-143 rev 5: 30 ft, model 1 1/2 HP-91; E-A-2 calls that schedule's pump 2 of ACS-S5-3 FP-S5-3 and its pump 3 FP-S5-5: kept here, one name to a pump) */
export const PUMPS: { n: string; at: [number, number]; way: [number, number]; y: number; gpm: number }[] = [
  { n: 'FP-S5-1', at: [-78.95, -45.0], way: [1, 0], y: 0, gpm: 40 }, { n: 'FP-S5-2', at: [-11.85, -63.2], way: [1, 0], y: 0, gpm: 20 }, { n: 'FP-S5-3', at: [29.6, -64.6], way: [-1, 0], y: 0, gpm: 20 }, { n: 'FP-S5-5', at: [40.5, 65.0], way: [0, -1], y: 0, gpm: 60 }];
export function buildGear(w: World): string {
  let n = 0; for (const c of CABS) { cabinet(w, c); frame(w, c); n++; }
  inline(w); for (const p of PUMPS) pump(w, p.n, p.at, FLOOR + p.y, p.way, p.gpm);
  condensate(w, 'CP-S5-1', [8.5, -89.0, 13.55, -86.75], [[14.3, -88.55], [14.3, -87.15]], [12.25, -87.6], 236.41667); condensate(w, 'CP-S5-2', [-13.4, 84.1, -8.3, 87.4], [[-7.55, 85.05], [-7.55, 86.75]], [-9.75, 84.9], 236.41667);
  flash(w, 'by 503', FT_N, 'x', yOf(255.5)); flash(w, 'by 610', FT_S, 'z', FLOOR);
  return `${n} cabinet units, ${PUMPS.length} coil pumps, 2 duplex condensate pumps, 2 flash tanks`;
}
