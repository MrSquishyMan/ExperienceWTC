// TOWER A: the second freight elevator, by column 708 (v2.21.6; the user, 2026-12-30: "that should be added to the elevator round ... We did forget the pit on b4 for the hydraulic freight elevator").
//   It came after the construction sheets and stands on none of them: its places are the later plans' (the lease exhibits, the REOA plans of 2002, WTC-581's M-3: docs/readings/b3_pits.md); its walls and doors:
//   tools/plans/b4_walls.py, b3_walls.py; its hoistway through the slabs: fe2_data.py.  All its machinery is ASSUMED: a hydraulic elevator as the trade builds them, two telescoping jacks standing in the pit, one on each side (no
//   casing for a jack goes down through B4's floor on any plan), so that B5 and B6 have nothing of it.  Its car stands at a floor over B3 and comes with that level; until then its jacks stand drawn out, its doors shut.
//   Everything ends under B2's floor, as in the other shafts.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { Kit } from '../gen/kit';
import { boltAlong } from '../gen/bolt';
import { pipeRun } from '../gen/mep';
import { conduitRun, feed, front, mitred, toggleSwitch } from './b6_elec';
import { lampholder } from './b6_lights';

const IN = 1 / 12, i = (v: number) => v * IN, UP: V3 = [0, 1, 0], C = 103.583, BK = 'black_paint', ST = 'steel', HI = 283.3;
/** the clear hoistway (x, z), its middle, the jacks' and rails' line */
const X0 = C - 28 - 4 / 12, X1 = C - 15 - 8 / 12, Z0 = -19.323, Z1 = -10.677, XM = (X0 + X1) / 2, ZR = C - 118.2, ZJ = ZR - 1.3;
/** the machine room's inside faces */
const MW = C - 40 - 8 / 12, ME = C - 29, A = 'ASSUMED';

export function buildFe2(w: World): { notes: string[] } {
  const n0 = w.solids.length, errors: string[] = [], kit = (tag: string, src: string) => new Kit(w, { o: [0, 0, 0], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, `the second freight elevator: ${src}`, `elev:fe2:${tag}`);
  const B = (k: Kit, x0: number, e0: number, z0: number, x1: number, e1: number, z1: number, mat: string, what: string, t: string) => k.box(x0, yOf(e0), z0, x1, yOf(e1), z1, mat, what, t);
  const bolt = (p: V3, a: V3, x: V3, grip: number, d: number, what: string, tapped = false) => boltAlong(w, [p[0], yOf(p[1]), p[2]], a, x, grip, d, { mat: BK, src: `the second freight elevator: ${what} (${A})`, tag: 'elev:fe2:bolt', tapped });
  // ---------------------------------------------------------------- the pit (B4): a channel across its floor, on it the jacks, the rails, the buffers
  const P = kit('pit', `its pit (${A}: a hydraulic elevator's, two telescoping jacks beside the car)`), F = 264, FC = F + i(4); P.fine = true;
  for (const s of [-1, 1]) { const z = ZR + s * 0.62 - 0.1; B(P, X0 + 0.04, F, z, X1 - 0.04, FC, z + i(0.35), BK, 'a pit channel across its floor, under rails and buffers', 'channel'); for (const e of [F, FC - i(0.35)]) B(P, X0 + 0.04, e, z + (s < 0 ? i(0.35) : -i(1.6)), X1 - 0.04, e + i(0.35), z + (s < 0 ? i(1.95) : 0), BK, 'a pit channel across its floor, under rails and buffers', 'channel'); }
  const LV = [267.4, 271.4, 275.6, 279.8];
  for (const s of [-1, 1]) {
    const wall = s < 0 ? X0 : X1, q = (a: number) => wall - s * a, name = s < 0 ? 'the west' : 'the east';      // (a: from the wall into the shaft)
    // the rail: a T, its back to the wall on brackets, its nose toward the car
    const back = i(4.5), foot = FC + i(0.6), rail = (a0: number, z0: number, a1: number, z1: number, what: string) => B(P, q(a0), foot, ZR + z0, q(a1), HI, ZR + z1, ST, `${name} rail, a 15 lb T: ${what}`, 'rail');
    B(P, q(back - i(1)), FC, ZR - 0.6, q(back + i(5)), foot, ZR + 0.6, BK, `${name} rail's foot, a plate over the pit channels`, 'bracket'); P.collide = true; rail(back, -i(2.5), back + i(0.5), i(2.5), 'its back'); P.collide = false; rail(back + i(0.5), -i(0.16), back + i(2), i(0.16), 'its web'); rail(back + i(2), -i(0.31), back + i(3.5), i(0.31), 'its nose');
    // the jack: the outer cylinder from the floor to B3's, the plunger's first stage out of it, on up: the car stands over B3
    const xj = q(0.72), J = (e0: number, r0: number, e1: number, r1: number, mat: string, what: string) => P.turn([xj, 0, ZJ], 'y', [[yOf(e0), r0], [yOf(e1), r1]], mat, `${name} jack: ${what}`, 'jack');
    B(P, xj - 0.6, F, ZJ - 0.6, xj + 0.6, F + i(1), ZJ + 0.55, BK, `${name} jack's base plate`, 'jack'); for (const a of [-1, 1]) for (const b of [-1, 1]) bolt([xj + a * 0.5, F + i(1), ZJ + b * 0.48], [0, -1, 0], [1, 0, 0], i(1), 0.75, "an anchor of a jack's base", true);
    P.collide = true; J(F + i(1), 0.42, 273.1, 0.42, BK, 'its cylinder, 10"'); P.collide = false; J(273.1, 0.5, 273.35, 0.5, BK, 'its packing head'); J(273.35, 0.37, 273.45, 0.335, BK, 'its packing head'); J(273.45, 0.31, HI, 0.31, ST, 'the plunger, 7 1/2", drawn out: the car stands at a floor over B3'); for (let k = 0; k < 8; k++) { const f = Math.PI / 4 * k + 0.2; bolt([xj + 0.435 * Math.cos(f), 273.35, ZJ + 0.435 * Math.sin(f)], [0, -1, 0], [Math.cos(f), 0, Math.sin(f)], i(1.2), 0.625, "a bolt of a jack's packing head", true); }
    for (const e of LV) {
      B(P, q(i(0.375)), e, ZR - 0.42, wall, e + i(5), ZR + 0.42, BK, `${name} rail's bracket, on the wall`, 'bracket'); B(P, q(back), e, ZR - 0.42, q(back - i(0.375)), e + i(5), ZR + 0.42, BK, `${name} rail's bracket`, 'bracket'); B(P, q(i(0.375)), e + i(2.3), ZR - 0.42, q(back - i(0.375)), e + i(2.7), ZR + 0.42, BK, `${name} rail's bracket, its arm`, 'bracket');
      for (const z of [-0.33, 0.33]) bolt([q(i(0.375)), e + i(1.2), ZR + z], [s, 0, 0], UP, i(0.375), 0.625, 'an anchor of a rail\'s bracket', true);
      if (e < 273) { B(P, q(0), e, ZJ - 0.52, q(0.72 - 0.425), e + i(3), ZJ - 0.44, BK, `${name} jack's stay to the wall`, 'bracket'); B(P, q(0.295), e, ZJ - 0.52, q(1.15), e + i(3), ZJ - 0.44, BK, `${name} jack's stay, its strap`, 'bracket'); }
    }
  }
  // two spring buffers on pipe stands: the car's bottom at B3's floor comes down to them
  for (const s of [-1, 1]) {
    const x = XM + s * 2.4, t = (e0: number, r: number, e1: number, mat: string, what: string) => P.turn([x, 0, ZR], 'y', [[yOf(e0), r], [yOf(e1), r]], mat, `a buffer: ${what}`, 'buffer');
    B(P, x - 0.55, FC, ZR - 0.6, x + 0.55, FC + i(0.75), ZR + 0.6, BK, 'a buffer: its base plate, on the pit channels', 'buffer'); P.collide = true; t(FC + i(0.75), 0.27, 270.2, BK, 'its stand, a 6" pipe'); P.collide = false; t(270.2, 0.42, 270.2 + i(0.75), BK, 'the plate on its stand');
    const y0 = 270.2 + i(0.75), N = 6, H = 1.15;
    // (the spring: a coil of 1" bar: mitred round)
    const pts: V3[] = []; for (let k = 0; k <= N * 14; k++) { const f = 2 * Math.PI * k / 14; pts.push([x + 0.3 * Math.cos(f), yOf(y0 + i(0.62) + (H - i(1.3)) * k / (N * 14)), ZR + 0.3 * Math.sin(f)]); }
    mitred(w, pts, i(0.5), BK, `the second freight elevator: a buffer's spring (${A})`, 'elev:fe2:buffer'); t(y0 + H, 0.4, y0 + H + i(0.6), BK, 'the plate on its spring');
  }
  // ---------------------------------------------------------------- the machine room (B4): the power unit: a tank on two channels, on its top the motor and the pump; the valve; the oil line to the jacks
  const M = kit('machine', `its machine room (the later plans' room right west of the pit; what stands in it ${A})`), tx0 = ME - 3.75, tx1 = ME - 1.15, tz0 = C - 121.4, tz1 = C - 116.2, tc = (tx0 + tx1) / 2, turned = (z: number) => tz0 + tz1 - z /* (the unit is drawn from its north end and turned round: its valve lies north) */, U = new Kit(w, { ...M.f, o: [0, 0, tz0 + tz1], d: [0, 0, -1] }, M.src, M.tag), T0 = F + 0.42, T1 = T0 + 2.6, GR = 'panel_grey'; M.fine = U.fine = true;
  for (const z of [tz0 + 0.6, tz1 - 0.6]) B(U, tx0 - 0.1, F, z - i(2), tx1 + 0.1, T0, z + i(2), BK, 'a channel under its tank', 'unit'); U.collide = true; B(U, tx0, T0, tz0, tx1, T1, tz1, GR, 'the oil tank of its power unit, about 250 gallons', 'unit'); U.collide = false;
  B(U, tx0 - i(0.8), T1, tz0 - i(0.8), tx1 + i(0.8), T1 + i(0.25), tz1 + i(0.8), GR, 'its cover', 'unit'); B(U, tx0 + 0.55, T1 + i(0.25), tz0 + 0.5, tx1 - 0.5, T1 + i(3.25), tz1 - 1.6, BK, 'the bedplate of motor and pump', 'unit');
  const ax = T1 + i(3.25) + 0.66, turn = (z0: number, r0: number, z1: number, r1: number, mat: string, what: string) => U.turn([tc, yOf(ax), 0], 'd', [[z0, r0], [z1, r1]], mat, what, 'unit'), m0 = tz0 + 0.62;
  turn(m0, 0.44, m0 + 0.12, 0.56, GR, 'the motor, 30 hp: its end bell'); turn(m0 + 0.12, 0.58, m0 + 1.55, 0.58, GR, 'the motor, 30 hp'); turn(m0 + 1.55, 0.56, m0 + 1.67, 0.44, GR, 'the motor: its end bell'); turn(m0 + 1.67, 0.09, m0 + 1.8, 0.09, ST, 'the shaft'); turn(m0 + 1.98, 0.09, m0 + 2.1, 0.09, ST, 'the shaft'); turn(m0 + 1.8, 0.2, m0 + 1.98, 0.2, BK, 'the coupling'); turn(m0 + 2.1, 0.26, m0 + 2.2, 0.36, BK, 'the screw pump'); turn(m0 + 2.2, 0.36, m0 + 2.85, 0.36, BK, 'the screw pump');
  for (const [z, r] of [[m0 + 0.35, 0.58], [m0 + 1.32, 0.58], [m0 + 2.5, 0.36]] as const) B(U, tc - r * 0.85, T1 + i(3.25), z - 0.08, tc + r * 0.85, ax - r, z + 0.08, BK, 'a foot', 'unit'); B(U, tc + 0.585, ax - 0.22, m0 + 0.6, tc + 0.8, ax + 0.22, m0 + 1.05, GR, "the motor's terminal box", 'unit');
  const vz = tz1 - 0.75, ve = T1 + i(0.25); B(U, tc - 0.5, ve, vz - 0.38, tc + 0.4, ve + 0.75, vz + 0.38, 'valve_iron', 'the control valve: a block with its solenoids', 'valve'); for (const x of [-0.3, 0, 0.25]) U.turn([tc + x, yOf(ve), vz], 'y', [[0.75, 0.07], [1.02, 0.07]], BK, 'a solenoid of the control valve', 'valve');
  U.turn([tc - 0.62, yOf(ve), vz], 'y', [[0, 0.035], [0.95, 0.035]], ST, "the gauge's pipe", 'valve'); U.turn([tc - 0.62, yOf(ve + 1.12), vz], 'd', [[-0.05, 0.17], [0.05, 0.17]], BK, 'the pressure gauge', 'gauge'); U.turn([tc - 0.62, yOf(ve + 1.12), vz], 'd', [[0.05, 0.15], [0.055, 0.15]], 'enamel', "the gauge's face", 'gauge');
  U.turn([tx0 + 0.35, yOf(ve), tz0 + 0.3], 'y', [[0, 0.14], [0.3, 0.14], [0.36, 0.1]], BK, "the tank's filler cap and breather", 'unit'); B(U, tx0 - i(0.35), T0 + 0.5, tz1 - 0.9, tx0, T1 - 0.4, tz1 - 0.78, 'glass', "the tank's oil level glass", 'unit');
  // the line: 2 1/2", from the valve down beside the tank, a shutoff cock, through the wall into the pit, along its north wall to the east jack, a tee to the west one
  const oil = (pts: number[][], what: string) => pipeRun(w, { src: `the second freight elevator: ${what} (${A})`, tag: 'elev:fe2:oil', size: 2.5, ins: 0, mat: BK, pts: pts.map(p => [p[0], yOf(p[1]), p[2]] as V3), rs: pts.slice(2).map(() => 0.31), valves: [], what: 'the oil line, 2 1/2"' }), R = i(1.4375), zo = tz0 - 0.55, vw = turned(vz), xc = tx1 + 0.38, eo = 265.3, xw = X0 + 0.72, xe = X1 - 0.72, zn = Z0 + 0.5;
  oil([[tc + 0.1, ve + 0.4, vw - 0.38], [tc + 0.1, ve + 0.4, zo], [tc + 0.1, eo, zo], [xc - 0.24, eo, zo]], 'the oil line, 2 1/2", from the control valve to its cock'); oil([[xc + 0.24, eo, zo], [xw, eo, zo], [xw, eo, ZJ - 0.42]], 'the oil line, 2 1/2", from its cock through the wall to the west jack');
  oil([[xw, 264.75, ZJ - 0.42], [xw, 264.75, zn], [xe, 264.75, zn], [xe, 264.75, ZJ - 0.42]], 'the oil line on to the east jack, along the north wall');
  { M.turn([xc, yOf(eo), zo], 'z', [[-0.24, 0.2], [0.24, 0.2]], 'valve_iron', 'the shutoff cock in the oil line', 'cock'); M.turn([xc, yOf(eo), zo], 'y', [[0.2, 0.06], [0.42, 0.06]], ST, "the shutoff cock's stem", 'cock'); B(M, xc - 0.62, eo + 0.42, zo - 0.06, xc + 0.06, eo + 0.47, zo + 0.06, 'safety_yellow', "the shutoff cock's handle", 'cock'); }
  for (const x of [X0 + 2.6, XM, X1 - 2.6]) { B(P, x - i(0.6), F, zn - i(2.2), x + i(0.6), 264.75 - R, zn + i(2.2), BK, 'a foot under the oil line', 'oil'); }
  // the controller, the disconnect switch by the door, their conduits
  const cz0 = C - 122.6, cz1 = C - 119.6; B(M, MW, F, cz0, MW + 1.05, F + i(3), cz1, 'concrete', 'the controller\'s pad', 'controller'); M.collide = true; B(M, MW, F + i(3), cz0, MW + 1, F + 6.6, cz1, GR, 'the controller, in its cabinet', 'controller'); M.collide = false;
  for (const [a, b] of [[cz0 + 0.06, (cz0 + cz1) / 2 - 0.02], [(cz0 + cz1) / 2 + 0.02, cz1 - 0.06]]) B(M, MW + 1, F + 0.4, a, MW + 1.05, F + 6.5, b, GR, 'a door of the controller', 'controller'); B(M, MW + 1.05, F + 3.5, (cz0 + cz1) / 2 + 0.1, MW + 1.12, F + 3.9, (cz0 + cz1) / 2 + 0.17, BK, "the controller's handle", 'controller');
  const dx = C - 38.6, dz = Z1, DS = kit('switch', `the disconnect switch of its motor, 200 A, by the door (${A})`); B(DS, dx - 0.55, F + 3.6, dz - 0.62, dx + 0.55, F + 6, dz, GR, 'its box', 'box'); B(DS, dx - 0.5, F + 3.68, dz - 0.66, dx + 0.5, F + 5.92, dz - 0.62, GR, 'its cover', 'box'); B(DS, dx + 0.55, F + 4.6, dz - 0.45, dx + 0.62, F + 5.3, dz - 0.2, BK, 'its handle', 'handle'); B(DS, dx + 0.62, F + 5.1, dz - 0.38, dx + 0.95, F + 5.2, dz - 0.27, 'fa_red', 'its handle, thrown on', 'handle');
  const run = (name: string, size: string, pts: number[][], hang?: number) => conduitRun(w, { name, size, pts }, `the second freight elevator: ${name} (${A})`, 'elev:fe2:conduit', 'elev:fe2:conduit', { hang, clip: true }, errors);
  run("the feeder of its disconnect switch, up out of the floor", '2', [[dx - 0.25, F, dz - 0.3], [dx - 0.25, F + 3.6, dz - 0.3]]); run('the conduit from its disconnect switch to its controller', '2', [[dx, F + 6, dz - 0.3], [dx, 271.3, dz - 0.3], [MW + 0.5, 271.3, dz - 0.3], [MW + 0.5, 271.3, C - 120.6], [MW + 0.5, F + 6.6, C - 120.6]]);
  run("the conduit from its controller to its motor", '1.5', [[MW + 0.5, F + 6.6, C - 121.6], [MW + 0.5, 271.62, C - 121.6], [tc + 0.69, 271.62, C - 121.6], [tc + 0.69, 271.62, turned(m0 + 0.82)], [tc + 0.69, ax + 0.22, turned(m0 + 0.82)]], 6);
  // ---------------------------------------------------------------- the pit's light: a lampholder over its switch by the south door, fed from the machine room's light
  const xs = C - 27.4, KL = new Kit(w, { o: [xs, yOf(270.3), Z1 - i(1.7)], z: [-1, 0, 0], y: UP, d: [0, 0, 1] }, `the second freight elevator's pit: its light (${A}, as the other pits')`, 'arch:light');
  KL.box(-i(2.04), -i(2.04), 0.002, i(2.04), i(2.04), i(1.7), 'conduit_paint', 'its outlet box, 4", on the wall', 'box'); lampholder(KL, 'd');
  { const K = front(w, [xs, yOf(268), Z1 - i(2)], [0, 0, -1], `the second freight elevator's pit: its switch (${A}, as the other pits')`, 'switch', 'elec:b4'); K.box(-i(1.4), -i(2.3), -i(2) + 0.002, i(1.4), i(2.3), 0.002, 'conduit_paint', 'its box, on the wall', 'box'); toggleSwitch(w, K, 0, 0, 0.002, "the light in the second freight elevator's pit", 'FE2-PIT-SW', true); feed(w, 'FE2-PIT', 'FE2-PIT-SW'); feed(w, 'FE2-PIT-SW', 'LPCSL3A-10'); }
  w.emitter({ c: KL.at(0, 0, -i(7.3)), u: [i(1), 0, 0], v: [0, i(1), 0], n: [0, 0, -1], lumens: 1600, color: [1.25, 0.93, 0.7], circuit: 'FE2-PIT', src: "the second freight elevator's pit: its light" });
  run("the light of its pit, from its switch", '0.75', [[xs, 268 + i(2.3), Z1 - i(1)], [xs, 270.3 - i(2.04), Z1 - i(1)]]); run('the feed of its pit\'s light, from the box of the machine room\'s', '0.75', [[xs, 270.3 + i(2.04), Z1 - i(1)], [xs, 272.09, Z1 - i(1)], [C - 36.3, 272.09, Z1 - i(1)], [C - 36.3, 272.09, -17.233 + 2 / 12]], 8);
  // ---------------------------------------------------------------- B3: its freight doors, shut: two panels that part up and down
  const FL = 274, D = new Kit(w, { o: [C - 22, yOf(FL), C - 113.593], z: [1, 0, 0], y: UP, d: [0, 0, -1] }, `the second freight elevator: its doors on B3 (the later plans: the opening to the south, about 9' wide; two steel panels that part up and down, 8'-0" high: ${A})`, 'elev:fe2'), W2 = 4.5, H2 = 8, TW = 8 / 12, t = i(0.3);
  for (const s of [-1, 1]) { D.collide = true; D.box(s * (W2 - t), 0, -i(0.3), s * W2, H2 - t, TW, BK, 'a jamb, bent plate', 'frame'); D.collide = false; D.box(s * W2, 0, -i(0.3), s * (W2 + i(3)), H2 + i(3), -0.002, BK, 'a jamb, bent plate', 'frame'); }
  D.box(-W2, H2 - t, -i(0.3), W2, H2 - 0.001, TW, BK, 'the head, bent plate', 'frame'); D.box(-W2, H2 - 0.001, -i(0.3), W2, H2 + i(3), -0.002, BK, 'the head, bent plate', 'frame');
  D.box(-W2 + t, 0, -i(0.3), W2 - t, i(0.35), TW, ST, 'the sill, a checkered plate', 'sill'); D.box(-W2 - 0.3, -i(5), TW + 0.002, W2 + 0.3, i(0.35), TW + i(0.4), ST, 'the sill, its angle on the slab\'s edge', 'sill');
  const d0 = TW + i(1.1), d1 = d0 + i(0.12), d2 = d0 + i(2.4), PW = W2 + i(2.2), EN = 'panel_grey';
  const panel = (y0: number, y1: number, what: string, win?: [number, number, number, number]) => {
    D.collide = true; if (!win) D.box(-PW, y0, d0, PW, y1, d1, EN, what, 'door'); else { const [a, b, c, e] = win; D.box(-PW, y0, d0, a, y1, d1, EN, what, 'door'); D.box(b, y0, d0, PW, y1, d1, EN, what, 'door'); D.box(a, y0, d0, b, c, d1, EN, what, 'door'); D.box(a, e, d0, b, y1, d1, EN, what, 'door'); } D.collide = false;
    for (const y of [y0, y1 - i(0.3)]) D.box(-PW, y, d1, PW, y + i(0.3), d2, EN, `${what}: an edge of its frame`, 'door'); for (const x of [-PW, -PW / 2, 0, PW / 2, PW - i(0.3)]) if (!win || x + i(0.3) < win[0] || x > win[1]) D.box(x, y0 + i(0.3), d1, x + i(0.3), y1 - i(0.3), d2, EN, `${what}: a stiffener of its back`, 'door');
  };
  panel(-i(2.5), 3.98, 'the lower panel'); /* (v2.21.9: laps past the sill, as at the jambs and the head: one had seen into the shaft over the sill) */ const V: [number, number, number, number] = [1.35, 2.05, 5.0, 5.9]; panel(4.03, H2 + i(2), 'the upper panel', V);
  D.box(V[0] - i(0.6), V[2] - i(0.6), d1, V[1] + i(0.6), V[3] + i(0.6), d1 + i(0.25), 'glass', 'the upper panel\'s window, wired glass', 'window'); for (const [a, b, c, e] of [[V[0] - i(0.8), V[0], V[2] - i(0.8), V[3] + i(0.8)], [V[1], V[1] + i(0.8), V[2] - i(0.8), V[3] + i(0.8)], [V[0], V[1], V[2] - i(0.8), V[2]], [V[0], V[1], V[3], V[3] + i(0.8)]]) D.box(a, c, d0 - i(0.15), b, e, d0 - 0.001, BK, 'the window\'s frame', 'window');
  D.box(-PW + 0.02, 3.98, d0 + i(0.3), PW - 0.02, 4.03, d0 + i(1.6), 'rubber', 'the rubber between the two panels', 'door'); D.box(-0.09, 3.2, d0 - i(0.25), 0.09, 3.9, d0 - 0.001, 'rubber', 'the lower panel\'s pull strap', 'strap');
  for (const s of [-1, 1]) { const x = s * (PW + i(0.35)); D.box(x, -4.2, d0 - i(0.2), x + s * i(0.35), HI - FL, d2 + i(0.4), BK, 'a guide rail of the panels', 'guide'); D.box(x + s * i(0.35), -4.2, d0 - i(0.2), x + s * i(2.6), HI - FL, d0 + i(0.15), BK, 'a guide rail of the panels', 'guide');
    for (const y of [-3.6, 0.8, 4.6, 8.6]) D.box(x + s * i(0.35), y, TW + 0.002, x + s * i(2.6), y + i(4), d0 - i(0.2), BK, 'a clip of the guide rail, on the wall', 'guide'); }
  // its hall station: the call button and the lamp that says the car is there (they work when the car comes, with the levels over this one)
  { const z = W2 + 0.95, y = 4; D.box(z - i(1.5), y - i(5), -i(0.1), z + i(1.5), y + i(5), 0, 'satin_chrome', `its call button's plate (${A})`, 'plate'); D.turn([z, y - i(1.4), 0], 'd', [[-i(0.35), i(0.5)], [-i(0.1), i(0.62)]], BK, 'its call button', 'plate'); D.turn([z, y + i(1.6), 0], 'd', [[-i(0.3), i(0.35)], [-i(0.1), i(0.45)]], 'exit_red', 'the lamp that says the car is there, dark', 'plate'); for (const e of [-1, 1]) D.slotted([z, y + e * i(4.4), -i(0.1)], -1, i(0.32), 'satin_chrome', 'a screw of the plate', 'plate'); }
  if (errors.length) throw new Error(`the second freight elevator: ${errors.join('; ')}`);
  return { notes: [`the second freight elevator: jacks, rails and buffers in its pit on B4, its power unit, its doors on B3 (${w.solids.length - n0} solids)`] };
}
