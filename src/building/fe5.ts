// TOWER A: Freight Elevator 5, by column 708 (v2.21.6; the user, 2026-12-30: "that should be added to the elevator round ... We did forget the pit on b4 for the hydraulic freight elevator").
//   It came after the construction sheets and stands on none of them: its places are the later plans' (the lease exhibits, the REOA plans of 2002, WTC-581's M-3, the survey plan of B2, S-002wtc_284: docs/readings/b3_pits.md); its walls and
//   doors: tools/plans/b4_walls.py, b3_walls.py; its hoistway through the slabs: fe5_data.py.  v2.21.10: Freight Elevator 5 of the Merritt & Harris inspection: B1 to B3, 7,000 lb, 100 feet a minute; its car (fe5_car.ts), working doors, its
//   machine room in full.  v2.22.6: its landing on B2 (the lease exhibit of El 284, the REOA plan: open to the south), its rails up to B1.  Its machinery is ASSUMED: a hydraulic elevator as the trade builds them, two telescoping jacks standing in the pit, one on each side (no casing for a jack goes down through B4's floor on any plan), so that B5 and
//   B6 have nothing of it.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import { World, type Solid } from '../world/world';
import { Kit } from '../gen/kit';
import { boltAlong } from '../gen/bolt';
import { pipeRun } from '../gen/mep';
import { conduitRun, feed, front, mitred, toggleSwitch } from './b6_elec';
import { mover, placeDoor, type Door } from '../gen/door';
import { atRest, type Control } from '../gen/lift';
import { FLOOR_EL } from '../../data/floors';
import { buildCar5, CAR5, gate } from './fe5_car';
import { controller5, disconnect5 } from './fe5_room';
import { lampholder } from './b6_lights';

const IN = 1 / 12, i = (v: number) => v * IN, UP: V3 = [0, 1, 0], C = 103.583, BK = 'black_paint', ST = 'steel', HI = 293.3, HR = 294.9;      // (HR: the rails' top, just over B1's floor: the car's upper shoes run on it at B2)
/** the clear hoistway (x, z), its middle, the jacks' and rails' line */
const X0 = C - 28 - 4 / 12, X1 = C - 15 - 8 / 12, Z0 = -19.323, Z1 = -10.677, XM = (X0 + X1) / 2, ZR = C - 118.2, ZJ = ZR - 1.3;
/** the machine room's inside faces */
const MW = C - 40 - 8 / 12, ME = C - 29, A = 'ASSUMED';

export function buildFe5(w: World): { notes: string[] } {
  const n0 = w.solids.length, errors: string[] = [], kit = (tag: string, src: string) => new Kit(w, { o: [0, 0, 0], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, `Freight Elevator 5: ${src}`, `elev:fe5:${tag}`);
  const B = (k: Kit, x0: number, e0: number, z0: number, x1: number, e1: number, z1: number, mat: string, what: string, t: string) => k.box(x0, yOf(e0), z0, x1, yOf(e1), z1, mat, what, t);
  const bolt = (p: V3, a: V3, x: V3, grip: number, d: number, what: string, tapped = false) => boltAlong(w, [p[0], yOf(p[1]), p[2]], a, x, grip, d, { mat: BK, src: `Freight Elevator 5: ${what} (${A})`, tag: 'elev:fe5:bolt', tapped });
  // ---------------------------------------------------------------- the pit (B4): a channel across its floor, on it the jacks, the rails, the buffers
  const P = kit('pit', `its pit (${A}: a hydraulic elevator's, two telescoping jacks beside the car)`), F = 264, FC = F + i(4); P.fine = true;
  for (const s of [-1, 1]) { const z = ZR + s * 0.62 - 0.1; B(P, X0 + 0.04, F, z, X1 - 0.04, FC, z + i(0.35), BK, 'a pit channel across its floor, under rails and buffers', 'channel'); for (const e of [F, FC - i(0.35)]) B(P, X0 + 0.04, e, z + (s < 0 ? i(0.35) : -i(1.6)), X1 - 0.04, e + i(0.35), z + (s < 0 ? i(1.95) : 0), BK, 'a pit channel across its floor, under rails and buffers', 'channel'); }
  const LV = [267.4, 271.1, 275.6, 279.8, 285.6, 289.8], V = kit('car', `its car (${A})`);
  for (const s of [-1, 1]) {
    const wall = s < 0 ? X0 : X1, q = (a: number) => wall - s * a, name = s < 0 ? 'the west' : 'the east';      // (a: from the wall into the shaft)
    // the rail: a T, its back to the wall on brackets, its nose toward the car
    const back = i(4.5), foot = FC + i(0.6), rail = (a0: number, z0: number, a1: number, z1: number, what: string) => B(P, q(a0), foot, ZR + z0, q(a1), HR, ZR + z1, ST, `${name} rail, a 15 lb T: ${what}`, 'rail');
    B(P, q(back - i(1)), FC, ZR - 0.6, q(back + i(5)), foot, ZR + 0.6, BK, `${name} rail's foot, a plate over the pit channels`, 'bracket'); P.collide = true; rail(back, -i(2.5), back + i(0.5), i(2.5), 'its back'); P.collide = false; rail(back + i(0.5), -i(0.16), back + i(2), i(0.16), 'its web'); rail(back + i(2), -i(0.31), back + i(3.5), i(0.31), 'its nose');
    // the jack: the outer cylinder from the floor to B3's, the plunger's first stage out of it, on up: the car stands over B3
    const xj = q(0.72), J = (e0: number, r0: number, e1: number, r1: number, mat: string, what: string) => P.turn([xj, 0, ZJ], 'y', [[yOf(e0), r0], [yOf(e1), r1]], mat, `${name} jack: ${what}`, 'jack');
    B(P, xj - 0.6, F, ZJ - 0.6, xj + 0.6, F + i(1), ZJ + 0.55, BK, `${name} jack's base plate`, 'jack'); for (const a of [-1, 1]) for (const b of [-1, 1]) bolt([xj + a * 0.5, F + i(1), ZJ + b * 0.48], [0, -1, 0], [1, 0, 0], i(1), 0.75, "an anchor of a jack's base", true);
    P.collide = true; J(F + i(1), 0.42, 271.85, 0.42, BK, 'its cylinder, 10"'); P.collide = false; J(271.85, 0.5, 272.1, 0.5, BK, 'its packing head'); J(272.1, 0.4, 272.2, 0.365, BK, 'its packing head');      /* (six inches and more under the plunger's head: the car can run past its lowest floor onto its buffers) */ for (let k = 0; k < 8; k++) { const f = Math.PI / 4 * k + 0.2; bolt([xj + 0.45 * Math.cos(f), 272.1, ZJ + 0.45 * Math.sin(f)], [0, -1, 0], [Math.cos(f), 0, Math.sin(f)], i(1.2), 0.625, "a bolt of a jack's packing head", true); }
    // (its two plungers, one out of the other, bright steel: they go up with the car, the outer one half as far; the head bolted under the car's arm: v2.21.10)
    { const top = 274 + CAR5.arm / 12, up = (e0: number, r0: number, e1: number, mat: string, what: string, tag: string) => V.turn([xj, 0, ZJ], 'y', [[yOf(e0), r0], [yOf(e1), r0]], mat, `${name} jack: ${what}`, tag); up(272.2, 0.345, 272.29, ST, 'its outer plunger', 'plungerb'); up(272.29, 0.29, top - i(0.6), ST, 'its inner plunger, 7"', 'plunger'); up(top - i(0.6), 0.46, top, BK, 'the plunger\'s head', 'head'); }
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
    mitred(w, pts, i(0.5), BK, `Freight Elevator 5: a buffer's spring (${A})`, 'elev:fe5:buffer'); t(y0 + H, 0.4, y0 + H + i(0.6), BK, 'the plate on its spring');
  }
  // ---------------------------------------------------------------- the machine room (B4): the power unit: a tank on two channels, on its top the motor and the pump; the valve; the oil line to the jacks
  const M = kit('machine', `its machine room (the later plans' room right west of the pit; what stands in it ${A})`), tx0 = ME - 3.75, tx1 = ME - 1.15, tz0 = C - 121.4, tz1 = C - 116.2, tc = (tx0 + tx1) / 2, turned = (z: number) => tz0 + tz1 - z /* (the unit is drawn from its north end and turned round: its valve lies north) */, U = new Kit(w, { ...M.f, o: [0, 0, tz0 + tz1], d: [0, 0, -1] }, M.src, M.tag), T0 = F + 0.42, T1 = T0 + 2.6, GR = 'panel_grey'; M.fine = U.fine = true;
  for (const z of [tz0 + 0.6, tz1 - 0.6]) B(U, tx0 - 0.1, F, z - i(2), tx1 + 0.1, T0, z + i(2), BK, 'a channel under its tank', 'unit'); U.collide = true; B(U, tx0, T0, tz0, tx1, T1, tz1, GR, 'the oil tank of its power unit, about 250 gallons', 'unit'); U.collide = false;
  B(U, tx0 - i(0.8), T1, tz0 - i(0.8), tx1 + i(0.8), T1 + i(0.25), tz1 + i(0.8), GR, 'its cover', 'unit'); B(U, tx0 + 0.55, T1 + i(0.25), tz0 + 0.5, tx1 - 0.5, T1 + i(3.25), tz1 - 1.6, BK, 'the bedplate of motor and pump', 'unit');
  const ax = T1 + i(3.25) + 0.66, turn = (z0: number, r0: number, z1: number, r1: number, mat: string, what: string) => U.turn([tc, yOf(ax), 0], 'd', [[z0, r0], [z1, r1]], mat, what, 'unit'), m0 = tz0 + 0.62;
  turn(m0, 0.44, m0 + 0.12, 0.56, GR, 'the motor, 50 hp: its end bell'); turn(m0 + 0.12, 0.58, m0 + 1.55, 0.58, GR, 'the motor, 50 hp'); turn(m0 + 1.55, 0.56, m0 + 1.67, 0.44, GR, 'the motor: its end bell'); const s0 = w.solids.length; turn(m0 + 1.67, 0.09, m0 + 1.8, 0.09, ST, 'the shaft'); turn(m0 + 1.98, 0.09, m0 + 2.1, 0.09, ST, 'the shaft'); turn(m0 + 1.8, 0.2, m0 + 1.98, 0.2, BK, 'the coupling'); for (let k = 0; k < 4; k++) { const f = Math.PI / 2 * k; for (const [a, b] of [[m0 + 1.775, m0 + 1.8], [m0 + 1.98, m0 + 2.005]]) U.turn([tc + 0.145 * Math.cos(f), yOf(ax) + 0.145 * Math.sin(f), 0], 'd', [[a, 0.028], [b, 0.028]], ST, 'a bolt of the coupling', 'unit'); } const spun = w.solids.slice(s0); turn(m0 + 2.1, 0.26, m0 + 2.2, 0.36, BK, 'the screw pump'); turn(m0 + 2.2, 0.36, m0 + 2.85, 0.36, BK, 'the screw pump');
  for (const [z, r] of [[m0 + 0.35, 0.58], [m0 + 1.32, 0.58], [m0 + 2.5, 0.36]] as const) B(U, tc - r * 0.85, T1 + i(3.25), z - 0.08, tc + r * 0.85, ax - r, z + 0.08, BK, 'a foot', 'unit'); B(U, tc + 0.585, ax - 0.22, m0 + 0.6, tc + 0.8, ax + 0.22, m0 + 1.05, GR, "the motor's terminal box", 'unit');
  const vz = tz1 - 0.75, ve = T1 + i(0.25); B(U, tc - 0.5, ve, vz - 0.38, tc + 0.4, ve + 0.75, vz + 0.38, 'valve_iron', 'the control valve: a block with its solenoids', 'valve'); for (const x of [-0.3, 0, 0.25]) U.turn([tc + x, yOf(ve), vz], 'y', [[0.75, 0.07], [1.02, 0.07]], BK, 'a solenoid of the control valve', 'valve');
  U.turn([tc - 0.62, yOf(ve), vz], 'y', [[0, 0.035], [0.95, 0.035]], ST, "the gauge's pipe", 'valve'); U.turn([tc - 0.62, yOf(ve + 1.12), vz], 'd', [[-0.05, 0.17], [0.05, 0.17]], BK, 'the pressure gauge', 'gauge'); U.turn([tc - 0.62, yOf(ve + 1.12), vz], 'd', [[0.05, 0.15], [0.055, 0.15]], 'enamel', "the gauge's face", 'gauge');
  U.turn([tx0 + 0.35, yOf(ve), tz0 + 0.3], 'y', [[0, 0.14], [0.3, 0.14], [0.36, 0.1]], BK, "the tank's filler cap and breather", 'unit'); B(U, tx0 - i(0.35), T0 + 0.5, tz1 - 0.9, tx0, T1 - 0.4, tz1 - 0.78, 'glass', "the tank's oil level glass", 'unit');
  // the line: 2 1/2", from the valve down beside the tank, a shutoff cock, through the wall into the pit, along its north wall to the east jack, a tee to the west one
  const oil = (pts: number[][], what: string) => pipeRun(w, { src: `Freight Elevator 5: ${what} (${A})`, tag: 'elev:fe5:oil', size: 2.5, ins: 0, mat: BK, pts: pts.map(p => [p[0], yOf(p[1]), p[2]] as V3), rs: pts.slice(2).map(() => 0.31), valves: [], what: 'the oil line, 2 1/2"' }), R = i(1.4375), zo = tz0 - 0.55, vw = turned(vz), xc = tx1 + 0.38, eo = 265.3, xw = X0 + 0.72, xe = X1 - 0.72, zn = Z0 + 0.5;
  oil([[tc + 0.1, ve + 0.4, vw - 0.38], [tc + 0.1, ve + 0.4, zo], [tc + 0.1, eo, zo], [xc - 0.24, eo, zo]], 'the oil line, 2 1/2", from the control valve to its cock'); oil([[xc + 0.24, eo, zo], [xw, eo, zo], [xw, eo, ZJ - 0.42]], 'the oil line, 2 1/2", from its cock through the wall to the west jack');
  oil([[xw, 264.75, ZJ - 0.42], [xw, 264.75, zn], [xe, 264.75, zn], [xe, 264.75, ZJ - 0.42]], 'the oil line on to the east jack, along the north wall');
  { M.turn([xc, yOf(eo), zo], 'z', [[-0.24, 0.2], [0.24, 0.2]], 'valve_iron', 'the shutoff cock in the oil line', 'cock'); M.turn([xc, yOf(eo), zo], 'y', [[0.2, 0.06], [0.42, 0.06]], ST, "the shutoff cock's stem", 'cock'); B(M, xc - 0.62, eo + 0.42, zo - 0.06, xc + 0.06, eo + 0.47, zo + 0.06, 'safety_yellow', "the shutoff cock's handle", 'cock'); }
  for (const x of [X0 + 2.6, XM, X1 - 2.6]) { B(P, x - i(0.6), F, zn - i(2.2), x + i(0.6), 264.75 - R, zn + i(2.2), BK, 'a foot under the oil line', 'oil'); }
  // the controller, the disconnect switch by the door (fe5_room.ts), their conduits
  const cz0 = C - 122.6, cz1 = C - 119.6; M.collide = true; B(M, MW, F, cz0, MW + 1.05, F + i(3), cz1, 'concrete', 'the controller\'s pad', 'controller'); M.collide = false; const way = controller5(w, [MW, F + i(3), (cz0 + cz1) / 2], 6.35);
  const dx = C - 38.6, dz = Z1; disconnect5(w, [dx, F + 3.6, dz], [0, 0, -1]);
  const run = (name: string, size: string, pts: number[][], hang?: number, bare = false) => conduitRun(w, { name, size, pts }, `Freight Elevator 5: ${name} (${A})`, 'elev:fe5:conduit', 'elev:fe5:conduit', { hang, clip: true, bare }, errors);
  run("the feeder of its disconnect switch, up out of the floor", '2', [[dx - 0.25, F, dz - 0.3], [dx - 0.25, F + 3.6, dz - 0.3]]); run('the conduit from its disconnect switch to its controller', '2', [[dx, F + 6, dz - 0.3], [dx, 271.3, dz - 0.3], [MW + 0.5, 271.3, dz - 0.3], [MW + 0.5, 271.3, C - 120.6], [MW + 0.5, F + 6.6, C - 120.6]]);
  run("the conduit from its controller to its motor", '1.5', [[MW + 0.5, F + 6.6, C - 121.6], [MW + 0.5, 271.62, C - 121.6], [tc + 0.69, 271.62, C - 121.6], [tc + 0.69, 271.62, turned(m0 + 0.82)], [tc + 0.69, ax + 0.22, turned(m0 + 0.82)]], 6);
  // ---------------------------------------------------------------- the pit's light: a lampholder on the west wall, clear of the lower door panel when that is down; its switch by the south door; fed from the machine room's light
  const xs = C - 27.4, zl = -12.2, xw1 = X0 + i(1), KL = new Kit(w, { o: [X0 + i(1.7), yOf(270.3), zl], z: [0, 0, 1], y: UP, d: [-1, 0, 0] }, `Freight Elevator 5's pit: its light (${A}, as the other pits')`, 'arch:light');
  KL.box(-i(2.04), -i(2.04), 0.002, i(2.04), i(2.04), i(1.7), 'conduit_paint', 'its outlet box, 4", on the wall', 'box'); lampholder(KL, 'd');
  { const K = front(w, [xs, yOf(268), Z1 - i(2)], [0, 0, -1], `Freight Elevator 5's pit: its switch (${A}, as the other pits')`, 'switch', 'elec:b4'); K.box(-i(1.4), -i(2.3), -i(2) + 0.002, i(1.4), i(2.3), 0.002, 'conduit_paint', 'its box, on the wall', 'box'); toggleSwitch(w, K, 0, 0, 0.002, "the light in Freight Elevator 5's pit", 'FE5-PIT-SW', true); feed(w, 'FE5-PIT', 'FE5-PIT-SW'); feed(w, 'FE5-PIT-SW', 'LPCSL3A-10'); }
  w.emitter({ c: KL.at(0, 0, -i(7.3)), u: [0, 0, i(1)], v: [0, i(1), 0], n: [1, 0, 0], lumens: 1600, color: [1.25, 0.93, 0.7], circuit: 'FE5-PIT', src: "Freight Elevator 5's pit: its light" });
  run("the light of its pit, from its switch", '0.75', [[xs, 268 + i(2.3), Z1 - i(1)], [xs, 269.2, Z1 - i(1)], [xw1, 269.2, Z1 - i(1)], [xw1, 269.2, zl], [xw1, 270.3 - i(2.04), zl]]); run('the feed of its pit\'s light, from the box of the machine room\'s', '0.75', [[X0 - 0.002, 270.3, zl], [74.0, 270.3, zl], [74.0, 272.09, zl], [C - 36.3, 272.09, zl], [C - 36.3, 272.09, -17.233 + 2 / 12]], 8, true);
  // ---------------------------------------------------------------- the landings: two panels that part up and down, each hung on the other by a chain on either side; the lower one's top is the bridge to the car
  const what = (n: string) => `Freight Elevator 5: its doors on ${n} (the opening some 10' wide: the survey plan of B2; 8'-0" high; their make ${A})`, lift = landing(w, what('B3'), { el: 274, name: 'B3', at: 0, top: 5.64, low: 0.4 }), b2 = landing(w, what('B2'), { el: 284, name: 'B2', at: 1, top: 10.9, low: 0.95 }), O5: V3 = [XM, yOf(274), lift.front], car = buildCar5(w, { o: O5, top: yOf(HI) }), pair = lift.pair;
  for (const k of [0, 1] as const) { const wb = new World('gate'); gate(wb, k); const rise = (k ? 53.4 : 94.6) / 12, m = mover(w, wb, open => ({ p: [O5[0], O5[1] + open * rise, O5[2]], yaw: 0 })); m.car = true; pair[k].movers.push(m); pair[k].parts!.push(...m.parts.filter(q => q.s.collide)); }
  for (const d of [...pair, ...b2.pair]) { d.lift = true; d.closer = false; d.rate = 0.24; placeDoor(d); w.doors.push(d); }
  const of = (q: RegExp) => w.solids.filter(s => q.test(s.tag)), pilot = of(/^elev:fe5:car:service:pilot$/), PL = (k: number) => pilot.slice(2 * k, 2 * k + 2);
  w.lifts.push({ tag: 'elev:fe5', name: 'Freight Elevator 5', fast: 100 / 60, power: 'FE5-MOTOR', controls: [...lift.controls, ...car.controls, ...b2.controls], doors: pair, landings: [{ floor: 1, doors: b2.pair }], circuit: 'FE5-CAR', state: atRest(), floors: [-3, -2, -1].map(n => ({ n: `B${-n}`, y: FLOOR_EL[n] - FLOOR_EL[-3], stop: true })),
    spins: [{ parts: spun, at: [tc, yOf(ax), turned(m0 + 1.89)], axis: [0, 0, 1], r: 0.04, up: true }], pump: [tc, yOf(ax), turned(m0 + 1.5)], lights: 'FE5-LIGHTS', glow: { ...car.glow, lanpu: way.up, lanpd: way.down, lantern: lift.lamp, 'lanu@1': b2.lamp.slice(0, 1), 'land@1': b2.lamp.slice(1), up: of(/^elev:fe5:car:service:dirup$/), down: of(/^elev:fe5:car:service:dirdown$/), pfan: PL(0), plight: PL(1), pann: PL(2), patt: PL(3), precall: PL(4) } });
  if (errors.length) throw new Error(`Freight Elevator 5: ${errors.join('; ')}`);
  return { notes: [`Freight Elevator 5: jacks, rails and buffers in its pit on B4, its machine room, its doors on B3 and B2, its car, ${car.controls.length} controls (${w.solids.length - n0} solids)`] };
}

/** its landings, B3 (v2.22.6: and B2): the frame, the sill, the two panels with their guides and chains, the call station west of it (left as one stands before it: the user); front: where the car's platform begins.  at: the floor's place in the elevator's; top: how high the panels' guides go
 *  (B3's to where B2's begin); low: where the chains begin (B2's over B3's wheels).  B2 is between two: a button and a lamp for each way */
function landing(w: World, src: string, q: { el: number; name: string; at: number; top: number; low: number }): { pair: Door[]; controls: Control[]; lamp: Solid[]; front: number } {
  const FL = q.el, D = new Kit(w, { o: [XM, yOf(FL), C - 113.593], z: [1, 0, 0], y: UP, d: [0, 0, -1] }, src, 'elev:fe5'), W2 = 5, H2 = 8, TW = 8 / 12, t = i(0.3), PW = W2 + i(2.2), FR = TW + i(7);
  for (const s of [-1, 1]) { D.collide = true; D.box(s * (W2 - t), 0, -i(0.3), s * W2, H2 - t, TW, BK, 'a jamb, bent plate', 'frame'); D.collide = false; D.box(s * W2, 0, -i(0.3), s * (W2 + i(3)), H2 + i(3), -0.002, BK, 'a jamb, bent plate', 'frame'); }
  D.box(-W2, H2 - t, -i(0.3), W2, H2 - 0.001, TW, BK, 'the head, bent plate', 'frame'); D.box(-W2, H2 - 0.001, -i(0.3), W2, H2 + i(3), -0.002, BK, 'the head, bent plate', 'frame');
  D.box(-W2 + t, 0, -i(0.3), W2 - t, i(0.35), TW, ST, 'the sill, a checkered plate', 'sill'); D.box(-W2 - 0.3, -i(5), TW + 0.002, W2 + 0.3, i(0.35), TW + i(0.4), ST, "the sill, its angle on the slab's edge", 'sill');
  // two planes, that a panel raised here passes the lower one of the landing over it (B3 to B2 is 11 feet: "pass type" doors): the upper runs next the wall, the lower next the car
  const plane = (upper: boolean) => { const d0 = TW + i(upper ? 1.1 : 3.7); return [d0, d0 + i(0.12), d0 + i(2.4)] as const; }, MID = 4, pair: Door[] = [], first: V3 = D.at(0, 0, TW + i(3.6)), SEAM = 2.45;
  for (const up of [true, false]) {
    const wb = new World('panel'), K = new Kit(wb, { o: [0, 0, 0], z: [1, 0, 0], y: UP, d: [0, 0, -1] }, src, 'elev:fe5'), [d0, d1, d2] = plane(up), y0 = up ? MID + i(0.6) : -i(2.5), y1 = up ? H2 + i(2) : MID - i(0.6), what = up ? 'the upper panel' : 'the lower panel', V = [-3.95, -3.6, 4.75, 5.65] as const;
    const skin = (a: number, b: number, c: number, e: number) => K.box(a, b, d0, c, e, d1, BK, what, 'door'); K.collide = true;
    if (up) { skin(-PW, y0, V[0], y1); skin(V[1], y0, SEAM, y1); skin(V[0], y0, V[1], V[2]); skin(V[0], V[3], V[1], y1); } else skin(-PW, y0, SEAM, y1); skin(SEAM + i(0.06), y0, PW, y1); K.collide = false;
    for (const y of [y0, y1 - i(0.3)]) K.box(-PW, y, d1, PW, y + i(0.3), d2, BK, `${what}: an edge of its frame`, 'door'); for (const x of [-PW, -2.5, 0, SEAM - i(1), PW - i(0.3)]) { K.box(x, y0 + i(0.3), d1, x + i(0.3), y1 - i(0.3), d2, BK, `${what}: a stiffener of its back`, 'door'); K.box(x, y0 + i(0.3), d2 - i(0.2), x + i(x === SEAM - i(1) ? 2 : 1.4) * (x > 4 ? -1 : 1), y1 - i(0.3), d2, BK, `${what}: a stiffener of its back`, 'door'); }
    K.box(SEAM - i(0.6), y0 + i(0.3), d1, SEAM + i(0.7), y1 - i(0.3), d1 + i(0.15), BK, `${what}: the plate behind its seam`, 'door');
    for (const s of [-1, 1]) for (const y of [y0 + 0.5, y1 - 0.5]) { K.box(s * PW, y - i(2), d0 + i(0.4), s * (PW + i(0.3)), y + i(2), d2, ST, `${what}: a guide shoe`, 'door'); K.turn([s * (PW + i(0.3)), y, (d0 + d2) / 2], 'z', s < 0 ? [[-i(1.1), i(0.7)], [0, i(0.7)]] : [[0, i(0.7)], [i(1.1), i(0.7)]], 'rubber', `${what}: its roller in the guide`, 'door'); }
    if (up) {
      K.box(V[0] - i(0.6), V[2] - i(0.6), d1, V[1] + i(0.6), V[3] + i(0.6), d1 + i(0.25), 'glass', "the upper panel's window, wired glass", 'window'); for (const [a, b, c, e] of [[V[0] - i(0.8), V[0], V[2] - i(0.8), V[3] + i(0.8)], [V[1], V[1] + i(0.8), V[2] - i(0.8), V[3] + i(0.8)], [V[0], V[1], V[2] - i(0.8), V[2]], [V[0], V[1], V[3], V[3] + i(0.8)]]) K.box(a, c, d0 - i(0.12), b, e, d0, BK, "the frame of the upper panel's window", 'window');
      K.box(-PW + 0.02, y0 - i(0.55), d0 + i(0.3), PW - 0.02, y0, d0 + i(1.8), 'rubber', "the rubber on the upper panel's edge", 'door');
      // the keyhole for the lunar key; behind it the lever that lets the doors' lock go, for whoever is in the shaft
      K.fine = true; K.turn([-4.6, 5.2, d0], 'd', [[-i(0.07), i(0.42)], [0, i(0.5)]], 'satin_chrome', "the hoistway door's keyhole: its escutcheon", 'key'); K.turn([-4.6, 5.2, d0], 'd', [[-i(0.085), i(0.2)], [-i(0.07), i(0.2)]], BK, "the hoistway door's keyhole, for the lunar key", 'key'); K.fine = false;
      K.box(-4.72, 5.05, d1, -4.48, 5.4, d1 + i(0.35), 'galv_deck', "the doors' lock, on the panel's back: its plate", 'release'); K.box(-4.63, 4.7, d1 + i(0.35), -4.57, 5.25, d1 + i(0.6), 'safety_yellow', "the lever that lets the doors' lock go, from the shaft", 'release');
    } else {
      // its top: the plate that bridges from the sill to the car's when the panel is down; the strap one pulls it by
      K.collide = true; K.box(-W2 + 0.06, y1, TW + i(0.55), W2 - 0.06, y1 + i(0.4), d2 + i(0.35), ST, 'the lower panel\'s top, a checkered plate: the bridge to the car when it is down', 'sill'); K.collide = false; for (let x = -4.5; x <= 4.6; x += 1.5) K.prism([x, 0, 0], [0, 0, 1], UP, [1, 0, 0], [[TW + i(0.6), y1], [d0, y1], [d0, y1 - 0.3]], -i(0.15), i(0.15), ST, 'a bracket of that plate', 'sill');
      K.box(0.66, 3.2, d0 - i(0.25), 0.84, 3.8, d0 - 0.001, 'rubber', "the lower panel's pull strap", 'strap');
    }
    // (the upper one goes up till the opening is clear, the lower one down till its plate lies level with the sill)
    const way = up ? H2 - y0 + i(0.7) : i(0.35) - (y1 + i(0.4)), o = D.at(0, 0, 0), m = mover(w, wb, open => ({ p: [o[0], o[1] + open * way, o[2]], yaw: 0 }));
    pair.push({ leaf: m.parts[0].s, hinge: first, closedYaw: 0, swing: up ? 1 : -1, open: 0, target: 0, label: q.at ? `Freight Elevator 5, hoistway doors, ${q.name}` : 'Freight Elevator 5, hoistway doors', locked: '', closer: false, reach: W2, movers: [m], parts: m.parts.filter(p => p.s.collide) });
  }
  pair[0].mate = pair[1]; pair[1].mate = pair[0];
  // the guides: a rail each side for the two planes, clipped to the wall; the chains over their wheels, that hang the one panel on the other
  for (const s of [-1, 1]) {
    const x = s * (PW + i(1.55)), a = plane(true)[0] - i(0.2), b = plane(false)[2] + i(0.4), g = 'a guide rail of the panels', TP = q.top; for (const [u, v] of [[a, a + i(0.35)], [plane(true)[2] + i(0.02), plane(false)[0] - i(0.02)], [b - i(0.35), b]]) D.box(s * (PW + i(0.45)), -4.35, u, x, TP, v, BK, g, 'guide'); D.box(x, -4.35, a, x + s * i(0.35), TP, b, BK, g, 'guide');
    for (const y of [-3.6, 0.8, 4.6, 8.6]) if (y < TP - 0.4) D.box(x + s * i(0.35), y, TW + 0.002, x + s * i(3), y + i(4), a + i(0.6), BK, 'a clip of the guide rail, on the wall', 'guide');
    const xc = x + s * i(1.5), dc = TW + i(4.4), top = 10.4; D.fine = true; D.turn([xc, top, dc], 'z', [[-i(0.4), i(2.44)], [i(0.4), i(2.44)]], ST, "the wheel of the panels' chain", 'chain'); D.fine = false; D.turn([xc, top, dc], 'z', s < 0 ? [[i(0.4), i(0.5)], [i(1.15), i(0.5)]] : [[-i(1.15), i(0.5)], [-i(0.4), i(0.5)]], ST, "its pin, in the guide rail", 'chain');
    for (const e of [-1, 1]) D.box(xc - i(0.18), q.low, dc + e * i(2.7) - i(0.2), xc + i(0.18), top, dc + e * i(2.7) + i(0.2), BK, 'the chain that hangs the one panel on the other', 'chain'); for (let k = 0; k < 8; k++) { const h = Math.PI / 16, f = Math.PI * (k + 0.5) / 8, r = i(2.7); D.prism([xc, top, dc], [0, Math.sin(f), Math.cos(f)], [1, 0, 0], [0, Math.cos(f), -Math.sin(f)], [[r - i(0.2), -i(0.18)], [r + i(0.2), -i(0.18)], [r + i(0.2), i(0.18)], [r - i(0.2), i(0.18)]], -(r + i(0.2)) * Math.tan(h), (r + i(0.2)) * Math.tan(h), BK, 'the chain, over its wheel', 'chain', [[-Math.sin(h), 0, Math.cos(h), 0], [-Math.sin(h), 0, -Math.cos(h), 0]]); }
  }
  // the call station, on the wall left of the frame: a bright plate, the button, the lamp that says the car is there; a screw at each end
  const z = -W2 - 0.85, y = 4, bt = 'its call station, on the left (the user, 2026-12-31), as F.E. 50\'s', dd = -i(0.1); D.box(z - i(1.5), y - i(5), dd, z + i(1.5), y + i(5), 0, 'satin_chrome', `${bt}: its plate, 3" x 10"`, 'button');
  const controls: Control[] = [], id = (k: string) => q.at ? `${k}@${q.at}` : k; let n = 0;
  for (const [k, yb, says] of (q.at ? [['hall', y + i(1.1), 'up'], ['halld', y - i(1.6), 'down']] : [['hall', y - i(0.6), '']]) as [string, number, string][]) {
    D.turn([z, yb, 0], 'd', [[dd - i(0.07), i(0.74)], [dd, i(0.78)]], BK, `${bt}: the ring round the button`, 'button'); n = w.solids.length; D.turn([z, yb, 0], 'd', [[dd - i(0.3), i(0.5)], [dd - i(0.22), i(0.5625)], [dd - i(0.07), i(0.5625)]], 'enamel', `${bt}: its button, ${says && `${says}, `}1 1/8"`, 'button');
    controls.push({ id: id(k), label: 'call the elevator', at: D.at(z, yb, -i(0.4)), out: [0, 0, 1], r: i(1.2), parts: w.solids.slice(n) });
  }
  const lamp: Solid[] = []; for (const [x, yl, says] of (q.at ? [[-0.6, 3.1, 'the car is there and goes up'], [0.6, 3.1, 'the car is there and goes down']] : [[0, 1.9, 'the car is there']]) as [number, number, string][]) { n = w.solids.length; const g = q.at ? 0.8 : 1; D.turn([z + i(x), y + i(yl), 0], 'd', [[dd - i(0.25), i(0.32 * g)], [dd - i(0.12), i(0.42 * g)], [dd, i(0.42 * g)]], 'lens_milk', `${bt}: its lamp, ${says}`, 'indicator'); lamp.push(...w.solids.slice(n)); }
  for (const e of [-1, 1]) D.slotted([z, y + e * i(4.4), dd], -1, i(0.32), 'satin_chrome', `${bt}: a screw`, 'button');
  const way: V3 = [0, H2 - MID, 0], hole = (k: string, yy: number, d: number, out: V3): Control => ({ id: id(k), label: 'hoistway door', at: D.at(-4.6, yy, d), out, r: k === 'hin' ? i(3.5) : i(1.2), parts: [], slide: way }), U = plane(true);
  controls.push(hole('hkey', 5.2, U[0], [0, 0, 1]), hole('hin', 4.9, U[1] + i(0.6), [0, 0, -1])); for (const x of [-3, 0, 3]) controls.push({ id: id('hin'), label: 'hoistway door', at: D.at(x, 5.4, U[1] - 0.1), out: [0, 0, -1], r: 0.95, parts: [], slide: way });
  return { pair, controls, lamp, front: D.at(0, 0, FR)[2] };
}
