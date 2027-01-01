// TOWER A: Freight Elevator 5, by column 708 (v2.21.6; the user, 2026-12-30: "that should be added to the elevator round ... We did forget the pit on b4 for the hydraulic freight elevator").
//   It came after the construction sheets and stands on none of them: its places are the later plans' (the lease exhibits, the REOA plans of 2002, WTC-581's M-3, the survey plan of B2, S-002wtc_284: docs/readings/b3_pits.md); its walls and
//   doors: tools/plans/b4_walls.py, b3_walls.py; its hoistway through the slabs: fe5_data.py.  v2.21.10: Freight Elevator 5 of the Merritt & Harris inspection: B1 to B3, 7,000 lb, 100 feet a minute; its car (fe5_car.ts), working doors, its
//   machine room in full.  v2.22.6: its landing on B2 (the lease exhibit of El 284, the REOA plan: open to the south), its rails up to B1.
//   v2.22.11 (the user's corrections of v2.22.10, 22 and 33): the hoistway as the survey S-002 measures it: E 28'-10" - 15'-8" clear, its openings E 27'-3" - 17'-3"; the car in the middle of it, as wide open as they are; the panels thinner
//   and closer together: 5" from the floor's edge to the car (7" before), bridged by the lower panel's plate; they go first, the car's gate after them (the stills); the power unit new (fe5_unit.ts); no current: nothing of it lives.
//   Its machinery is ASSUMED: a hydraulic elevator as the trade builds them; one telescoping jack of three stages standing in the middle of the pit, under the car (4" beside the car is no room for two; no casing for a jack goes down
//   through B4's floor on any plan: that is why its pit is a storey deep), so that B5 and B6 have nothing of it.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import { World, type Solid } from '../world/world';
import { Kit } from '../gen/kit';
import { boltAlong } from '../gen/bolt';
import { pipeRun } from '../gen/mep';
import { conduitRun, feed, front, mitred, text, toggleSwitch } from './b6_elec';
import { powerUnit5 } from './fe5_unit';
import { mover, placeDoor, type Door } from '../gen/door';
import { atRest, KEYED, type Control } from '../gen/lift';
import { FLOOR_EL } from '../../data/floors';
import { buildCar5, CAR5, gate, GATE5 } from './fe5_car';
import { controller5, disconnect5 } from './fe5_room';
import { lampholder } from './b6_lights';

const IN = 1 / 12, i = (v: number) => v * IN, UP: V3 = [0, 1, 0], C = 103.583, BK = 'black_paint', ST = 'steel', HI = 293.3, HR = 294.9;      // (HR: the rails' top, just over B1's floor: the car's upper shoes run on it at B2)
/** the landings' wall (its face), its thickness, how far behind that face the car's platform begins; the clear hoistway (x, z), its middle, the rails' line (the jack stands on it) */
const WALL = C - 113.593, TW = 8 / 12, FR = TW + i(5.05), X0 = C - 28 - 10 / 12, X1 = C - 15 - 8 / 12, Z0 = -19.323, Z1 = -10.677, XM = (X0 + X1) / 2, ZR = WALL - FR - i(CAR5.rail);
/** the machine room's inside faces */
const MW = C - 40 - 8 / 12, ME = C - 29.5, A = 'ASSUMED';
/** how far the hoistway's panels, and the car's gate, have gone when the doors are so far open: the panels first, the gate after them (the stills of B1: the panels half way, the gate still down) */
const PANELS = (o: number) => Math.min(1, o / 0.6), GATE = (o: number) => Math.max(0, Math.min(1, (o - 0.4) / 0.6));

export function buildFe5(w: World): { notes: string[] } {
  const n0 = w.solids.length, errors: string[] = [], kit = (tag: string, src: string) => new Kit(w, { o: [0, 0, 0], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, `Freight Elevator 5: ${src}`, `elev:fe5:${tag}`);
  const B = (k: Kit, x0: number, e0: number, z0: number, x1: number, e1: number, z1: number, mat: string, what: string, t: string) => k.box(x0, yOf(e0), z0, x1, yOf(e1), z1, mat, what, t);
  const bolt = (p: V3, a: V3, x: V3, grip: number, d: number, what: string, tapped = false) => boltAlong(w, [p[0], yOf(p[1]), p[2]], a, x, grip, d, { mat: BK, src: `Freight Elevator 5: ${what} (${A})`, tag: 'elev:fe5:bolt', tapped });
  // ---------------------------------------------------------------- the pit (B4): a channel across its floor, on it the jacks, the rails, the buffers
  const P = kit('pit', `its pit (${A}: a hydraulic elevator's, one telescoping jack under the car)`), F = 264, FC = F + i(4); P.fine = true;
  for (const s of [-1, 1]) { const z = ZR + s * 0.62 - 0.1; B(P, X0 + 0.04, F, z, X1 - 0.04, FC, z + i(0.35), BK, 'a pit channel across its floor, under rails, jack and buffers', 'channel'); for (const e of [F, FC - i(0.35)]) B(P, X0 + 0.04, e, z + (s < 0 ? i(0.35) : -i(1.6)), X1 - 0.04, e + i(0.35), z + (s < 0 ? i(1.95) : 0), BK, 'a pit channel across its floor, under rails, jack and buffers', 'channel'); }
  const LV = [267.4, 271.1, 275.6, 279.8, 285.6, 289.8], V = kit('car', `its car (${A})`);
  for (const s of [-1, 1]) {
    const wall = s < 0 ? X0 : X1, q = (a: number) => wall - s * a, name = s < 0 ? 'the west' : 'the east';      // (a: from the wall into the shaft)
    // the rail: a T, its back to the wall on bracket plates, its nose toward the car, in the channel of the car's stile
    const back = i(0.4), foot = FC + i(0.6), rail = (a0: number, z0: number, a1: number, z1: number, what: string) => B(P, q(a0), foot, ZR + z0, q(a1), HR, ZR + z1, ST, `${name} rail, a 15 lb T: ${what}`, 'rail');
    B(P, q(i(0.1)), FC, ZR - 0.6, q(back + i(5)), foot, ZR + 0.6, BK, `${name} rail's foot, a plate over the pit channels`, 'bracket'); P.collide = true; rail(back, -i(2.5), back + i(0.5), i(2.5), 'its back'); P.collide = false; rail(back + i(0.5), -i(0.16), back + i(2), i(0.16), 'its web'); rail(back + i(2), -i(0.31), back + i(3.5), i(0.31), 'its nose');
    for (const e of LV) {
      B(P, q(back), e, ZR - 0.46, wall, e + i(5), ZR + 0.46, BK, `${name} rail's bracket, a plate on the wall`, 'bracket'); for (const z of [-0.38, 0.38]) bolt([q(back), e + i(1.2), ZR + z], [s, 0, 0], UP, i(0.4), 0.625, 'an anchor of a rail\'s bracket', true);
      for (const z of [-1, 1]) for (const y of [1.4, 3.6]) { B(P, q(back), e + i(y - 0.6), ZR + z * i(2.52), q(back + i(0.5)), e + i(y + 0.6), ZR + z * i(3.5), BK, `${name} rail's bracket: a clip's packing`, 'bracket'); B(P, q(back + i(0.5)), e + i(y - 0.6), ZR + z * i(1.9), q(back + i(0.85)), e + i(y + 0.6), ZR + z * i(3.5), BK, `${name} rail's bracket: a clip on the rail's back`, 'bracket'); bolt([q(back + i(0.85)), e + i(y), ZR + z * i(3)], [s, 0, 0], UP, i(0.85), 0.375, 'a bolt of a rail\'s clip', true); }
    }
  }
  // the jack, under the car's middle: its cylinder on the pit channels up to just under B3's floor, out of it three plungers, one in the other: they go up with the car, the outer one a third of its way, the next two thirds (src/render/lift_view.ts, tools/unreal/export.ts)
  { const J = (k: Kit, st: [number, number][], mat: string, what: string, tag: string) => k.turn([XM, 0, ZR], 'y', st.map(([e, q]): [number, number] => [yOf(e), q]), mat, `the jack: ${what}`, tag), e0 = FC + i(1), top = 274 + CAR5.platen / 12;
    B(P, XM - 0.75, FC, ZR - 0.72, XM + 0.75, e0, ZR + 0.55, BK, "the jack's base plate, on the pit channels", 'jack'); for (const a of [-1, 1]) for (const z of [-0.61, 0.43]) bolt([XM + a * 0.64, e0, ZR + z], [0, -1, 0], [1, 0, 0], i(1.35), 0.75, "a bolt of the jack's base", true);
    P.collide = true; for (const [a, b] of [[e0, 266.2], [266.2 + i(2), 269.6], [269.6 + i(2), 271.2]]) J(P, [[a, 0.53], [b, 0.53]], BK, 'its cylinder, 12 3/4"', 'jack'); P.collide = false; J(P, [[271.2, 0.65], [271.42, 0.65]], BK, 'its packing head', 'jack'); J(P, [[271.42, 0.52], [271.55, 0.5]], BK, 'its packing head, the gland', 'jack');
    for (let k = 0; k < 12; k++) { const a = Math.PI / 6 * (k + 0.5); bolt([XM + 0.585 * Math.cos(a), 271.42, ZR + 0.585 * Math.sin(a)], [0, -1, 0], [Math.cos(a), 0, Math.sin(a)], i(2.6), 0.625, "a bolt of the jack's packing head", true); }
    P.turn([XM, yOf(265.2), ZR], 'd', [[-0.66, 0.17], [-0.53, 0.17]], BK, "the jack: its inlet", 'jack'); for (const e of [266.2, 269.6]) J(P, [[e, 0.55], [e + i(2), 0.55]], BK, 'a collar at a seam of its cylinder', 'jack');
    J(V, [[271.55, 0.448], [271.63, 0.448]], ST, 'its outer plunger, 10 3/4"', 'plungerb'); J(V, [[271.63, 0.5], [271.78, 0.5], [271.81, 0.47]], BK, "its outer plunger's packing head", 'headb'); J(V, [[271.81, 0.36], [271.88, 0.36]], ST, 'its middle plunger, 8 5/8"', 'plungerc'); J(V, [[271.88, 0.41], [272.01, 0.41], [272.04, 0.38]], BK, "its middle plunger's packing head", 'headc');
    J(V, [[272.04, 0.271], [top - i(1), 0.271]], ST, 'its inner plunger, 6 1/2"', 'plunger'); J(V, [[top - i(1), 0.5], [top, 0.5]], BK, "its head, bolted to the car's plate", 'head'); for (let k = 0; k < 4; k++) { const a = Math.PI / 2 * (k + 0.5); V.turn([XM + 0.42 * Math.cos(a), 0, ZR + 0.42 * Math.sin(a)], 'y', [[yOf(top - i(1.45)), i(0.5)], [yOf(top - i(1)), i(0.5)]], BK, "a bolt of the jack's head", 'head'); } }
  // two spring buffers on pipe stands: the car's bottom at B3's floor comes down to them
  for (const s of [-1, 1]) {
    const x = XM + s * 2.4, t = (e0: number, r: number, e1: number, mat: string, what: string) => P.turn([x, 0, ZR], 'y', [[yOf(e0), r], [yOf(e1), r]], mat, `a buffer: ${what}`, 'buffer');
    B(P, x - 0.55, FC, ZR - 0.6, x + 0.55, FC + i(0.75), ZR + 0.6, BK, 'a buffer: its base plate, on the pit channels', 'buffer'); P.collide = true; t(FC + i(0.75), 0.27, 270.2, BK, 'its stand, a 6" pipe'); P.collide = false; t(270.2, 0.42, 270.2 + i(0.75), BK, 'the plate on its stand');
    const y0 = 270.2 + i(0.75), N = 6, H = 1.15;
    // (the spring: a coil of 1" bar: mitred round)
    const pts: V3[] = []; for (let k = 0; k <= N * 14; k++) { const f = 2 * Math.PI * k / 14; pts.push([x + 0.3 * Math.cos(f), yOf(y0 + i(0.62) + (H - i(1.3)) * k / (N * 14)), ZR + 0.3 * Math.sin(f)]); }
    mitred(w, pts, i(0.5), BK, `Freight Elevator 5: a buffer's spring (${A})`, 'elev:fe5:buffer'); t(y0 + H, 0.4, y0 + H + i(0.6), BK, 'the plate on its spring');
  }
  // ---------------------------------------------------------------- the machine room (B4): the power unit (fe5_unit.ts); its oil line through the wall, along the pit's floor to the jack
  const M = kit('machine', `its machine room (the later plans' room right west of the pit; what stands in it ${A})`), unit = powerUnit5(w, { x: ME - 2.45, z: C - 118.8, F, wall: ME }), [lx, ly, lz] = unit.line.from, xw = X0 + 0.5, zn = ZR - 1.15, EL = 302, zo = lz; M.fine = true;
  pipeRun(w, { src: `Freight Elevator 5: the oil line, 2 1/2", from its shutoff valve through the wall along the pit's floor to the jack (${A})`, tag: 'elev:fe5:oil', size: 2.5, ins: 0, mat: BK, what: 'the oil line, 2 1/2"', rs: [1.5, 1.5, 1.5, 1.5, 1.5], pts: [[lx, ly, lz], [xw, ly, lz], [xw, yOf(264.25), lz], [xw, yOf(264.25), zn], [XM, yOf(264.25), zn], [XM, yOf(265.2), zn], [XM, yOf(265.2), ZR - 0.66]] });
  for (const [x, z, along] of [[xw, zo + 1, 0], [X0 + 2.2, zn, 1], [XM - 1.4, zn, 1]] as const) { const a = along ? [i(0.6), i(2.6)] : [i(2.6), i(0.6)], R = i(1.4375); B(P, x - a[0], F, z - a[1], x + a[0], 264.25 - R, z + a[1], BK, 'a foot under the oil line', 'oil'); for (const e of [-1, 1]) { const [dx, dz] = along ? [0, e * i(2.05)] : [e * i(2.05), 0]; P.turn([x + dx, 0, z + dz], 'y', [[yOf(264.25 - R), i(0.19)], [yOf(264.25 + R), i(0.19)]], ST, 'a strap over the oil line: a rod', 'oil'); P.turn([x + dx, 0, z + dz], 'y', [[yOf(264.25 + R + i(0.2)), i(0.22)], [yOf(264.25 + R + i(0.45)), i(0.22)]], ST, 'a strap over the oil line: a nut', 'oil'); } B(P, x - (along ? i(0.5) : i(2.3)), 264.25 + R, z - (along ? i(2.3) : i(0.5)), x + (along ? i(0.5) : i(2.3)), 264.25 + R + i(0.2), z + (along ? i(2.3) : i(0.5)), ST, 'a strap over the oil line', 'oil'); }
  // the controller, the disconnect switch by the door (fe5_room.ts), their conduits
  const cz0 = C - 122.6, cz1 = C - 119.6; M.collide = true; B(M, MW, F, cz0, MW + 1.05, F + i(3), cz1, 'concrete', 'the controller\'s pad', 'controller'); M.collide = false; const way = controller5(w, [MW, F + i(3), (cz0 + cz1) / 2], 6.35);
  const dx = C - 38.6, dz = Z1; disconnect5(w, [dx, F + 3.6, dz], [0, 0, -1]);
  const run = (name: string, size: string, pts: number[][], hang?: number, bare = false) => conduitRun(w, { name, size, pts }, `Freight Elevator 5: ${name} (${A})`, 'elev:fe5:conduit', 'elev:fe5:conduit', { hang, clip: true, bare }, errors);
  // (v2.22.11: every run under the casing of beam 2737, whose bottom is El 272.34, and over the fixtures, El 271.99)
  // v2.22.11 (the user: "the conduit currently hits the floor and goes nowhere"; "make sure the 200A 480V disconnect leads back to an F.E.5 load center or whatever in the SS-PA substation"): its feeder leaves by its top, over the door to
  //   the corner, up the hoistway's west wall through B3 and B2 into B1's slab, where it ends 2 1/2" under the floor, capped (nothing of it shows on B1): v2.23 takes it on to SS-PA.  Its name there is ASSUMED: this elevator came after E-A-72, whose schedules have none for it (F-SSPA-FE5)
  const g = i(1.65), xf = ME - i(3) /* (on strut, in front of the pit light's conduit) */, zf = -15.4, up = 271.75; run("the feeder of its disconnect switch, from B1's slab (to be led to the substation SS-PA: v2.23)", '2', [[dx + 0.27, F + 6, dz - g], [dx + 0.27, up, dz - g], [xf, up, dz - g], [xf, up, zf], [xf, 293.8, zf]]);
  feed(w, 'FE5-DISC', 'F-SSPA-FE5'); feed(w, 'FE5-LIGHTS', 'FE5-DISC');
  run('the conduit from its disconnect switch to its controller', '2', [[dx - 0.27, F + 6, dz - 0.3], [dx - 0.27, 271.3, dz - 0.3], [MW + 0.5, 271.3, dz - 0.3], [MW + 0.5, 271.3, C - 120.6], [MW + 0.5, F + 6.6, C - 120.6]]);
  { const [bx, by, bz] = unit.motorBox, t0 = by + EL, wx = bx, W = `Freight Elevator 5: the flexible conduit to its motor (${A})`; run("the conduit from its controller to its motor", '1.5', [[MW + 0.5, F + 6.6, C - 121.6], [MW + 0.5, 272.24, C - 121.6], [wx, 272.24, C - 121.6], [wx, 272.24, bz], [wx, t0 + 1.75, bz]], 6);
    mitred(w, [[wx, yOf(t0 + 1.75), bz], [wx, yOf(t0 + 1.62), bz]], i(1.25), 'conduit_paint', `${W}: its connector`, 'elev:fe5:conduit:hub'); mitred(w, [[wx, yOf(t0 + 1.62), bz], [wx, yOf(t0 + 1.55), bz], [wx - 0.015, yOf(t0 + 1.2), bz + 0.05], [wx - 0.02, yOf(t0 + 0.8), bz + 0.07], [wx - 0.015, yOf(t0 + 0.42), bz + 0.05], [wx, yOf(t0 + 0.17), bz], [wx, yOf(t0 + 0.1), bz]], i(0.95), 'breaker', W, 'elev:fe5:conduit:flex'); mitred(w, [[wx, yOf(t0 + 0.1), bz], [wx, yOf(t0), bz]], i(1.25), 'conduit_paint', `${W}: its connector`, 'elev:fe5:conduit:hub'); }
  { const [bx, by, bz] = unit.valveBox; run("the conduit from its controller to its valve's solenoids", '0.75', [[MW + 0.5, F + 6.6, C - 122.1], [MW + 0.5, 271.05, C - 122.1], [bx, 271.05, C - 122.1], [bx, 271.05, bz], [bx, by + EL, bz]], 6); }
  // ---------------------------------------------------------------- the pit's light: a lampholder on the west wall, clear of the lower door panel when that is down; its switch by the south door; fed from the machine room's light
  const xs = C - 27.4, zl = -12.2, xw1 = X0 + i(1), KL = new Kit(w, { o: [X0 + i(1.7), yOf(270.3), zl], z: [0, 0, 1], y: UP, d: [-1, 0, 0] }, `Freight Elevator 5's pit: its light (${A}, as the other pits')`, 'arch:light');
  KL.box(-i(2.04), -i(2.04), 0.002, i(2.04), i(2.04), i(1.7), 'conduit_paint', 'its outlet box, 4", on the wall', 'box'); lampholder(KL, 'd');
  { const K = front(w, [xs, yOf(268), Z1 - i(2)], [0, 0, -1], `Freight Elevator 5's pit: its switch (${A}, as the other pits')`, 'switch', 'elec:b4'); K.box(-i(1.4), -i(2.3), -i(2) + 0.002, i(1.4), i(2.3), 0.002, 'conduit_paint', 'its box, on the wall', 'box'); toggleSwitch(w, K, 0, 0, 0.002, "the light in Freight Elevator 5's pit", 'FE5-PIT-SW', true); feed(w, 'FE5-PIT', 'FE5-PIT-SW'); feed(w, 'FE5-PIT-SW', 'LPCSL3A-10'); }
  w.emitter({ c: KL.at(0, 0, -i(7.3)), u: [0, 0, i(1)], v: [0, i(1), 0], n: [1, 0, 0], lumens: 1600, color: [1.25, 0.93, 0.7], circuit: 'FE5-PIT', src: "Freight Elevator 5's pit: its light" });
  run("the light of its pit, from its switch", '0.75', [[xs, 268 + i(2.3), Z1 - i(1)], [xs, 269.2, Z1 - i(1)], [xw1, 269.2, Z1 - i(1)], [xw1, 269.2, zl], [xw1, 270.3 - i(2.04), zl]]); // (v2.22.11: through the wall box to box, up on the machine room's face)
  run('the feed of its pit\'s light, through the wall', '0.75', [[X0 - 0.002, 270.3, zl], [ME + 0.002, 270.3, zl]], undefined, true); { const K = front(w, [ME, yOf(270.3), zl], [-1, 0, 0], `Freight Elevator 5's pit: its light (${A}, as the other pits')`, 'box', 'elev:fe5:conduit'), h = i(2.04); K.box(-h, -h, 0.002, h, h, i(1.6), 'conduit_paint', 'the box its feed comes by, 4"', 'box'); K.box(-h, -h, i(1.6), h, h, i(1.68), 'conduit_paint', 'its blank cover', 'box'); for (const s of [-1, 1]) K.slotted([s * i(1.5), s * i(1.5), i(1.68)], 1, i(0.34), 'satin_chrome', 'a screw of its cover', 'box'); }
  run('the feed of its pit\'s light, from the box of the machine room\'s', '0.75', [[ME - i(0.95), 270.3 + i(2.04), zl], [ME - i(0.95), 272.09, zl], [C - 36.3, 272.09, zl], [C - 36.3, 272.09, -17.233 + 2 / 12]], 8);
  // ---------------------------------------------------------------- the landings: two panels that part up and down, each hung on the other by a chain on either side; the lower one's top is the bridge to the car
  const what = (n: string) => `Freight Elevator 5: its doors on ${n} (the opening 10'-0" wide: the survey plan of B2, S-002; 8'-0" high; black, a window in the upper one: the stills of B1; their make ${A})`, lift = landing(w, what('B3'), { el: 274, name: 'B3', at: 0, top: 5.64, low: 0.4 }), b2 = landing(w, what('B2'), { el: 284, name: 'B2', at: 1, top: 10.9, low: 0.95 }), O5: V3 = [XM, yOf(274), WALL - FR], car = buildCar5(w, { o: O5, top: yOf(HI) }), pair = lift.pair;
  { const wb = new World('gate'); gate(wb); const m = mover(w, wb, open => ({ p: [O5[0], O5[1] + GATE(open) * i(GATE5.up), O5[2]], yaw: 0 })); m.car = true; pair[0].movers.push(m); pair[0].parts!.push(...m.parts.filter(q => q.s.collide)); }
  for (const d of [...pair, ...b2.pair]) { d.lift = true; d.closer = false; d.rate = 0.15; placeDoor(d); w.doors.push(d); }
  const of = (q: RegExp) => w.solids.filter(s => q.test(s.tag)), pilot = of(/^elev:fe5:car:service:pilot$/), PL = (k: number) => pilot.slice(2 * k, 2 * k + 2);
  w.lifts.push({ tag: 'elev:fe5', name: 'Freight Elevator 5', fast: 100 / 60, power: 'FE5-MOTOR', oil: 'FE5-OIL', lower: 'FE5-LOWER', controls: [...lift.controls, ...car.controls, ...b2.controls], doors: pair, landings: [{ floor: 1, doors: b2.pair }], circuit: 'FE5-CAR', state: atRest(), floors: [-3, -2, -1].map(n => ({ n: `B${-n}`, y: FLOOR_EL[n] - FLOOR_EL[-3], stop: true })),
    spins: [{ parts: unit.spun, at: unit.shaft, axis: [0, 0, 1], r: 0.04, up: true }], pump: unit.pump, lights: 'FE5-LIGHTS', glow: { ...car.glow, lanpu: way.up, lanpd: way.down, lantern: lift.lamp, 'lanu@1': b2.lamp.slice(0, 1), 'land@1': b2.lamp.slice(1), up: of(/^elev:fe5:car:service:dirup$/), down: of(/^elev:fe5:car:service:dirdown$/), pfan: PL(0), plight: PL(1), pann: PL(2), patt: PL(3), precall: PL(4) } });
  if (errors.length) throw new Error(`Freight Elevator 5: ${errors.join('; ')}`);
  return { notes: [`Freight Elevator 5: jacks, rails and buffers in its pit on B4, its machine room, its doors on B3 and B2, its car, ${car.controls.length} controls (${w.solids.length - n0} solids)`] };
}

/** its landings, B3 (v2.22.6: and B2): the frame, the sill, the two panels with their guides and chains, the call station west of it (left as one stands before it: the user); front: where the car's platform begins.  at: the floor's place in the elevator's; top: how high the panels' guides go
 *  (B3's to where B2's begin); low: where the chains begin (B2's over B3's wheels).  B2 is between two: a button and a lamp for each way */
function landing(w: World, src: string, q: { el: number; name: string; at: number; top: number; low: number }): { pair: Door[]; controls: Control[]; lamp: Solid[] } {
  const FL = q.el, D = new Kit(w, { o: [XM, yOf(FL), WALL], z: [1, 0, 0], y: UP, d: [0, 0, -1] }, src, 'elev:fe5'), W2 = 5, H2 = 8, t = i(0.3), PW = W2 + i(2.2);
  for (const s of [-1, 1]) { D.collide = true; D.box(s * (W2 - t), 0, -i(0.3), s * W2, H2 - t, TW, BK, 'a jamb, bent plate', 'frame'); D.collide = false; D.box(s * W2, 0, -i(0.3), s * (W2 + i(3)), H2 + i(3), -0.002, BK, 'a jamb, bent plate', 'frame'); }
  D.box(-W2, H2 - t, -i(0.3), W2, H2 - 0.001, TW, BK, 'the head, bent plate', 'frame'); D.box(-W2, H2 - 0.001, -i(0.3), W2, H2 + i(3), -0.002, BK, 'the head, bent plate', 'frame');
  D.box(-W2 + t, 0, -i(0.3), W2 - t, i(0.35), TW, ST, 'the sill, a checkered plate', 'sill'); D.box(-W2 - 0.3, -i(5), TW + 0.002, W2 + 0.3, i(0.35), TW + i(0.4), ST, "the sill, its angle on the slab's edge", 'sill');
  // two planes, that a panel raised here passes the lower one of the landing over it (B3 to B2 is 11 feet: "pass type" doors): each 1 3/4" deep.  v2.22.11 (the user: "gap at the floor is pretty large too for when the door is not open"): the lower one runs next the sill, 1/4" from it, the upper one behind it, next the car
  const plane = (upper: boolean) => { const d0 = TW + i(upper ? 2.55 : 0.65); return [d0, d0 + i(0.12), d0 + i(1.7)] as const; }, MID = 4, pair: Door[] = [], first: V3 = D.at(0, 0, TW + i(2.45)), SEAM = 2.45;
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
      K.collide = true; K.box(-W2 + 0.06, y1, TW + i(0.5), W2 - 0.06, y1 + i(0.4), TW + i(4.45), ST, 'the lower panel\'s top, a checkered plate: the bridge to the car when it is down', 'sill'); K.collide = false; for (let x = -4.5; x <= 4.6; x += 1.5) K.prism([x, 0, 0], [0, 0, 1], UP, [1, 0, 0], [[d2, y1], [TW + i(4.35), y1], [d2, y1 - 0.2]], -i(0.15), i(0.15), ST, 'a bracket of that plate', 'sill');
      K.box(0.66, 3.2, d0 - i(0.2), 0.84, 3.8, d0 - 0.001, 'rubber', "the lower panel's pull strap", 'strap');
    }
    // (the upper one goes up till the opening is clear, the lower one down till its plate lies level with the sill)
    const way = up ? H2 - y0 + i(0.7) : i(0.35) - (y1 + i(0.4)), o = D.at(0, 0, 0), m = mover(w, wb, open => ({ p: [o[0], o[1] + PANELS(open) * way, o[2]], yaw: 0 }));
    pair.push({ leaf: m.parts[0].s, hinge: first, closedYaw: 0, swing: up ? 1 : -1, open: 0, target: 0, label: q.at ? `Freight Elevator 5, hoistway doors, ${q.name}` : 'Freight Elevator 5, hoistway doors', locked: '', closer: false, reach: W2, movers: [m], parts: m.parts.filter(p => p.s.collide) });
  }
  pair[0].mate = pair[1]; pair[1].mate = pair[0];
  // the guides: a rail each side for the two planes, clipped to the wall; the chains over their wheels, that hang the one panel on the other
  for (const s of [-1, 1]) {
    const x = s * (PW + i(1.55)), a = TW + i(0.45), b = TW + i(4.45), g = 'a guide rail of the panels', TP = q.top; for (const [u, v] of [[a, a + i(0.35)], [plane(false)[2] + i(0.02), plane(true)[0] - i(0.02)], [b - i(0.35), b]]) D.box(s * (PW + i(0.45)), -4.35, u, x, TP, v, BK, g, 'guide'); D.box(x, -4.35, a, x + s * i(0.35), TP, b, BK, g, 'guide');
    for (const y of [-3.6, 0.8, 4.6, 8.6]) if (y < TP - 0.4) { D.box(x + s * i(0.35), y, TW + 0.002, x + s * i(0.6), y + i(4), a + i(1.4), BK, 'a clip of the guide rail, on the wall', 'guide'); D.box(x + s * i(0.6), y, TW + 0.002, x + s * i(3), y + i(4), TW + i(0.3), BK, 'a clip of the guide rail, on the wall', 'guide'); }
    const xc = x + s * i(1.5), dc = TW + i(2.45), cr = 1.6, top = 10.4; D.fine = true; D.turn([xc, top, dc], 'z', [[-i(0.4), i(cr - 0.26)], [i(0.4), i(cr - 0.26)]], ST, "the wheel of the panels' chain", 'chain'); D.fine = false; D.turn([xc, top, dc], 'z', s < 0 ? [[i(0.4), i(0.5)], [i(1.15), i(0.5)]] : [[-i(1.15), i(0.5)], [-i(0.4), i(0.5)]], ST, "its pin, in the guide rail", 'chain');
    for (const e of [-1, 1]) D.box(xc - i(0.18), q.low, dc + e * i(cr) - i(0.2), xc + i(0.18), top, dc + e * i(cr) + i(0.2), BK, 'the chain that hangs the one panel on the other', 'chain'); for (let k = 0; k < 8; k++) { const h = Math.PI / 16, f = Math.PI * (k + 0.5) / 8, r = i(cr); D.prism([xc, top, dc], [0, Math.sin(f), Math.cos(f)], [1, 0, 0], [0, Math.cos(f), -Math.sin(f)], [[r - i(0.2), -i(0.18)], [r + i(0.2), -i(0.18)], [r + i(0.2), i(0.18)], [r - i(0.2), i(0.18)]], -(r + i(0.2)) * Math.tan(h), (r + i(0.2)) * Math.tan(h), BK, 'the chain, over its wheel', 'chain', [[-Math.sin(h), 0, Math.cos(h), 0], [-Math.sin(h), 0, -Math.cos(h), 0]]); }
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
  const way: V3 = [0, (H2 - MID) / KEYED, 0] /* (opened with the key the panels are all the way up) */, hole = (k: string, yy: number, d: number, out: V3): Control => ({ id: id(k), label: 'hoistway door', at: D.at(-4.6, yy, d), out, r: k === 'hin' ? i(3.5) : i(1.2), parts: [], slide: way }), U = plane(true);
  controls.push(hole('hkey', 5.2, U[0], [0, 0, 1]), hole('hin', 4.9, U[1] + i(0.6), [0, 0, -1])); for (const x of [-3, 0, 3]) controls.push({ id: id('hin'), label: 'hoistway door', at: D.at(x, 5.4, U[1] - 0.1), out: [0, 0, -1], r: 0.95, parts: [], slide: way });
  return { pair, controls, lamp };
}
