// TOWER A: freight elevator 50 at B6, the only elevator on these levels (v2.15.8): its entrance and what stands in its shaft up to B1 (v2.22.6); the car, the counterweight and working doors
// come with the elevators.  v2.15.19: all black but the rails and the doors' parts (the user); the compensating sheave (fe50_pit.ts); the hoistway doors slide open by hand and shut by their closers.
//   v2.15.24: black; the head and its lantern after A-AB-225 rev 1, the button after Manual No. 20.
//   Entrance (A-AB-240 rev 6, schedule: F.E. 50, sub-level 5: sill N, jamb B, head H): 4'-6" x 7'-6", hollow metal, opening at the middle ("door head @ center").
//   v2.20.3: its entrance at B4 (the same schedule, sub-level 3: sill J, jamb A-1, head G): 4'-6" x 7'-6" in the 8" wall of glazed block; one landing after another by the table AT.  v2.21.6: B3 (sub-level 2: J, A, G); v2.22.6: B2 (sub-level 1: the same).
//   Shaft: A-A-11 rev 9 (sections A, B, plan below 242'-0"): inserts at N 101'-2 1/4" and E 112'-1 3/4", 1'-6" under the floor; tie-down beams in pockets about E 112'-6"; pit El 227'-0"; L-A-2 rev 2 (v2.20.18, below).
//   L-A-14 rev 3 (section 19-19): two buffers on the tie-down channels, a rung ladder to the buffer (note A), two pairs of rails.  Their makes and sizes are on no sheet: ASSUMED.
import { FLOOR_EL, FLOORS } from '../../data/floors';
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import { World, type Solid } from '../world/world';
import type { P2 } from '../gen/plate';
import { Kit } from '../gen/kit';
import { letter, textWidth } from '../gen/lettering';
import { mover, placeDoor, type Door } from '../gen/door';
import { lampholder } from './b6_lights';
import { duplex, feed, front, toggleSwitch } from './b6_elec';
import { wheel } from './shuttle_pits';
import { buildCar, CAR, carLeaf, governor, TENSION } from './fe50_car';
import { atRest, type Control } from '../gen/lift';
import { floorNumber, pathSign } from './path_sign';

const IN = 1 / 12, i = (v: number) => v * IN, UP: V3 = [0, 1, 0], HM = 'black_paint';   // v2.15.24 (the user: "elevator doors below grade are just most commonly black"; Manual No. 20, fig. 4.12: dark doors and head at B1)
/** the walls and the pit stand on one line, 103'-7" (v2.15.18: the pit had stood 1.4" off, on 103.7: docs/readings/b6_b5_architecture.md) */
const wallX = (ft: number) => 103 + 7 / 12 - ft, pit = wallX;
export const FE50 = {
  /** the entrance's middle, the corridor's face of the shaft's south wall (803's block) */
  x: wallX(112), face: wallX(96 + 4.5 / 12), w: 4.5, h: 7.5,
  /** the slab let down for the saddle: x0, z0, x1, z1 (src/building/foundations.ts); on both sides of the opening, as far as the leaves slide, up to the block's inner face */
  sill: [wallX(112) - 2.5, pit(97 + 1 / 12), wallX(112) + 2.5, wallX(96 + 4.5 / 12) + i(0.5) - i(5.75)] as [number, number, number, number],
  get sills(): [number, number, number, number][] { const [a, b, c] = this.sill, z = wallX(96 + 10.5 / 12); return [this.sill, [a - 2.1, b, a, z], [c, b, c + 2.1, z]]; },
};

/** v2.20.3: its landings.  floor: the place in the elevator's floors; face: the wall's face to the corridor; deep: the frame (inches); tile: the floor's tile over the slab (A-AB-240, detail K's note: the saddle
 *  is raised flush with vinyl asbestos tile) */
interface Entry { floor: number; name: string; el: number; tile: number; face: number; deep: number; /** how far the fascia goes down under the sill (B3's: to the head of B4's), how high over the doors */ foot: number; up: number; jamb: string; head: 'H' | 'G'; sill: 'N' | 'J'; src: string }
const AT: Record<'B6' | 'B4' | 'B3' | 'B2', Entry> = {
  B6: { floor: 0, name: 'B6', el: 242, tile: 0, face: FE50.face, deep: 7.75, foot: i(18), up: 0, jamb: 'jamb B: the metal door frame, 7 3/4" deep, 1 1/4" faces, 1/2" proud of the 6" block', head: 'H', sill: 'N', src: 'A-AB-240 rev 6, F.E. 50 at sub-level 5' },
  B4: { floor: 2, name: 'B4', el: 264, tile: i(0.125), face: wallX(96 + 1 / 12), deep: 9.75, foot: i(18), up: 9.36, jamb: 'jamb A-1: the metal door frame, 9 3/4" deep, 1 1/4" faces, 1/2" proud of the 8" wall', head: 'G', sill: 'J', src: 'A-AB-240 rev 6, F.E. 50 at sub-level 3' },
  // (v2.21.6: jamb A, 1 1/2" deeper than B4's A-1: A-A-13's wall stands as much farther south, N "95'-11 1/2"": the doors of the shaft in one line)
  B3: { floor: 3, name: 'B3', el: 274, tile: i(0.125), face: wallX(95 + 11.5 / 12), deep: 11.25, foot: i(7.5), up: 9.36, jamb: 'jamb A: the metal door frame, 11 1/4" deep, 1 1/4" faces, 1/2" proud of the 8" wall with its glazed face', head: 'G', sill: 'J', src: 'A-AB-240 rev 6, F.E. 50 at sub-levels 1 and 2 and the service level' },
  B2: { floor: 4, name: 'B2', el: 284, tile: i(0.125), face: wallX(95 + 11.5 / 12), deep: 11.25, foot: i(7.5), up: 9.66, jamb: 'jamb A: the metal door frame, 11 1/4" deep, 1 1/4" faces, 1/2" proud of the 8" wall with its glazed face', head: 'G', sill: 'J', src: 'A-AB-240 rev 6, F.E. 50 at sub-levels 1 and 2 and the service level' },
};

/** the keyhole's height in the hoistway door */
const KEYHOLE = 80 / 12;
/** the platform's front edge, 1 1/4" from the saddle (L-A-14); the car's line, the counterweight's, the pit's middle; the compensating wheel's axle; its rope's fall under the car */
const FRONT = FE50.face + i(0.5) - i(11.25), MID = pit(112), CARZ = pit(101 + 3.75 / 12), CWZ = pit(107) + i(8.75), AXLE = 231.02, FALL = { x: 1.061, z: 2.763 }, WHEELZ = (CARZ + CWZ) / 2, COMP: P2 = [MID - FALL.x, WHEELZ + FALL.z];
// v2.20.18 (the user: "FE50's pit was modified against what I think is on the plan AND the comp wheel is still the same size instead of at minimum the same size as the ones in CE6 and PE7. All of that hardware needs to be
// confirmed against the plans"): laid out from L-A-2 rev 2 ("part plan sub level no 5, elevator no FE 50") and L-A-14 rev 3 (plan, section 19-19), which agree:
//   one pair of tie-down channels, north to south, about the pit's middle E 112'-0"; one buffer under the car (G) on a cross piece between them, one under the counterweight (H); v2.20.16's pairs of each were wrong
//   the car's rails and buffer 5'-11 1/4" from N 107'-3": N 101'-3 3/4", the middle of the platform (8'-3" from N 97'-3 1/4"); A-A-11's insert is 101'-2 1/4", read as 102'-2 1/4" until now
//   the counterweight's line 11 3/4" from N 107'-3": N 106'-3 1/4"; its outline 4'-0" x 11", behind the car
//   the compensating wheel ("RR", the up-pull) on the middle between the two: no size on the sheet: the shuttles', 5'-11" (cars 6 and 7), its plane turned 21 degrees so that it stands between the two buffers

export function buildFe50(w: World): { notes: string[] } {
  const b6 = entrance(w, AT.B6), b4 = entrance(w, AT.B4), b3 = entrance(w, AT.B3), b2 = entrance(w, AT.B2), halls = b6.controls, pair = b6.pair; shaft(w);
  const o = { x: FE50.x, front: FRONT, top: yOf(SHAFT_TOP), pit: yOf(227), comp: COMP as [number, number] }, car = buildCar(w, o); governor(w, o);
  const of = (q: RegExp) => w.solids.filter(s => q.test(s.tag)), pilot = of(/^elev:fe50:car:service:pilot$/), P = (k: number) => pilot.slice(2 * k, 2 * k + 2);   // (a pilot light: two pieces)
  for (const d of [...pair, ...b4.pair, ...b3.pair, ...b2.pair]) { d.lift = true; d.closer = false; }
  w.lifts.push({ tag: 'elev:fe50', name: 'Freight Elevator 50', controls: [...halls, ...car.controls, ...b4.controls, ...b3.controls, ...b2.controls], doors: pair, landings: [{ floor: AT.B4.floor, doors: b4.pair }, { floor: AT.B3.floor, doors: b3.pair }, { floor: AT.B2.floor, doors: b2.pair }], circuit: 'FE50-CAR', state: atRest(),
    floors: FLOORS.filter(f => f <= 110).map(f => ({ n: f < 0 ? `B${-f}` : String(f), y: FLOOR_EL[f] - 242, stop: f <= 108 && f !== 8 && f !== -5 })),   // (v2.19.13: data/floors.ts; no door at B5 and at 8, none over 108: the manual, p. 2-23, its panel)
    // (v2.19.1, the user: "the actual components should be functioning": the compensating sheave and the governor's: with the car going up the ropes on their south side go up)
    spins: [{ parts: of(/^elev:fe50:comp:wheel$/), at: [MID, yOf(AXLE), WHEELZ], axis: [-FALL.z / Math.hypot(FALL.x, FALL.z), 0, -FALL.x / Math.hypot(FALL.x, FALL.z)], r: Math.hypot(FALL.x, FALL.z) }, { parts: of(/^elev:fe50:governor:sheave$/), at: [o.x + i(53.2), yOf(TENSION), FRONT - i(CAR.rail + 18)], axis: [-1, 0, 0], r: i(6) }], weight: { w: counterweight(), low: yOf(AXLE), foot: yOf(CWLOW), head: yOf(CWLOW) + CWH + i(6), top: yOf(SHAFT_TOP) }, glow: {
    b6: of(/^elev:fe50:car:cop:b6:letter$/), b6up: of(/^elev:fe50:car:cop:b6:arrow$/), b6dn: of(/^elev:fe50:car:cop:b6:arrowdn$/), lantern: b6.lenses, 'lanu@2': b4.lenses.slice(1), 'land@2': b4.lenses.slice(0, 1), 'lanu@3': b3.lenses.slice(1), 'land@3': b3.lenses.slice(0, 1), 'lanu@4': b2.lenses.slice(1), 'land@4': b2.lenses.slice(0, 1), up: of(/^elev:fe50:car:service:dirup$/), down: of(/^elev:fe50:car:service:dirdown$/),
    readup: of(/^elev:fe50:car:readout:up$/), readdown: of(/^elev:fe50:car:readout:down$/), ...car.glow, tlamp: of(/^elev:fe50:car:top:tlamp$/), pfan: P(0), plight: P(1), pann: P(2), patt: P(3), precall: P(4) } });
  return { notes: [`F.E. 50: its entrances at B6, B4, B3 and B2, rails, buffers and tie-down channels; its car, ${car.controls.length} controls`] };
}

function entrance(w: World, E: Entry): { controls: Control[]; pair: Door[]; lenses: Solid[] } {
  const G = E.head === 'G', HN = `head ${E.head}`, SN = `sill ${E.sill}`, FLOOR = yOf(E.el) + E.tile, src = E.src, W = FE50.w / 2, H = FE50.h, TOP = G ? H + i(5.5) : 8 - i(0.05), g = i(0.0747);   // (TOP: B5's concrete over the corridor, El 250'-0"; at head G the lintel)
  // z along the wall (east), y up from the floor, d into the wall from the frame's face, 1/2" before the block
  const K = new Kit(w, { o: [FE50.x, FLOOR, E.face + i(0.5)], z: [1, 0, 0], y: UP, d: [0, 0, -1] }, src, 'elev:fe50'), D = i(E.deep), L = i(1.25);
  const jamb: P2[] = [[L, i(0.5)], [L, 0], [0, 0], [0, D], [L, D], [L, D - i(0.6)]];
  for (const k of [-1, 1]) K.sheet([k * W, 0, 0], [k, 0, 0], [0, 0, 1], UP, jamb, g, 0, TOP, HM, E.jamb, 'frame');
  // head H, G (A-AB-240; A-AB-225 rev 1 in full size): a box 5 1/2" high between the jambs, 1/2" under the concrete, closed; behind it the fire test panel and the bent plate header, all behind metal
  const B = `${HN}: the lantern box, 5 1/2" high (A-AB-225 rev 1)`, HB = H + i(5.5);
  K.box(-W, H, 0, W, H + g, D, HM, B, 'lantern'); K.box(-W, H + g, 0, W, HB, g, HM, B, 'lantern'); K.box(-W, HB - g, g, W, HB, i(0.5), HM, B, 'lantern');
  if (!G) K.box(-W, HB, i(0.5) - g, W, TOP, i(0.5), HM, 'head H: the 1/2" under the concrete, closed (ASSUMED)', 'lantern');
  K.box(-W, H + g, D - i(1.1), W, TOP, D - i(0.1), 'concrete', `${HN}: the fire test panel`, 'panel');
  // (e1, slab: the saddle's edge, 1" over the slab's, N 97'-1"; head G's plate, 8" high off the detail, goes over to the fascia)
  const e1 = E.face + i(0.5) - (wallX(97 + 1 / 12) - i(1)), e0 = e1 - i(4.25), slab = E.face + i(0.5) - FE50.sill[1], HT = G ? H + i(8) : TOP - i(0.2);
  K.box(-W - i(1), H, D, W + i(1), HT, D + i(0.1875), HM, `${HN}: the bent plate header`, 'header');
  K.box(-W - i(1), HT, D, W + i(1), HT + i(0.2), G ? e1 - i(0.1) : D + i(2.1), HM, `${HN}: the bent plate header`, 'header');
  // the typical head lantern: a mirror plate 4 5/8" square, 7/16" from the head's edges, two white lenses one over the other, 1/2" out, a 3/8" bar between them ("bottom landing: two white bulbs"; dark: no car)
  // (between the bottom landing, two white, and the top one, two red: one for each way, the white over the red: ASSUMED; the plexiglas is white)
  const what = `the head lantern (A-AB-225 rev 1, typical; ${E.floor ? 'one bulb for each way' : 'bottom landing: two white'})`, l0 = H + i(7 / 16), lm = l0 + i(4.625 / 2), lw = i(1.4375 / 2);
  K.box(-i(4.625 / 2), l0, -i(0.09), i(4.625 / 2), l0 + i(4.625), 0, 'satin_chrome', `${what}: its plate, stainless, mirror finish`, 'indicator');
  const l1 = w.solids.length; for (const s of [-1, 1]) K.box(-lw, lm + s * i(0.1875), -i(0.5), lw, lm + s * i(2), -i(0.09), 'lens_milk', `${what}: a lens, white plexiglas`, 'indicator');
  const lenses = w.solids.slice(l1);
  K.box(-lw, lm - i(0.1875), -i(0.4), lw, lm + i(0.1875), -i(0.09), 'satin_chrome', `${what}: the bar between the lenses`, 'indicator');
  // v2.18.0, the user: "in the corner it has like a little sticker with the car number": on the head, in its right corner (its size ASSUMED: 3" x 1 1/2")
  { const st = 'the car number\'s sticker (the user, 2026-12-25)', y0 = HB - i(2.2), t = i(0.055); K.box(W - i(4), y0, -t, W - i(1), y0 + i(1.5), 0, 'sign_cream', st, 'sticker'); const S = new Kit(w, { ...K.f, o: K.at(0, 0, -t) }, src, 'elev:fe50'); letter(S, 'CAR 50', W - i(2.5), y0 + i(0.5), Math.min(i(0.55), i(2.6) / textWidth('CAR 50')), i(0.06), 'black_paint', `${st}: its letters`, 'sticker:letter', false); }
  // the doors, shut: two leaves meeting in the middle, running on the saddle behind the frame, hung from a track
  const d0 = D + i(0.25), d1 = d0 + i(1.25), DR = 'the hoistway doors, hollow metal, 4\'-6" x 7\'-6", parting in the middle (A-AB-240 note 1, "door head @ center"; L-A-14)';
  // (v2.15.19: each leaf a group of its own with its hangers, sliding along the track; the pivot: the opening's middle at the floor, in the leaves' plane.  They open by hand: the way out of
  // the pit, whose ladder stands beside them; with the elevators the car opens them)
  const at0 = K.at(0, 0, d0), pair: Door[] = [];
  for (const s of [-1, 1]) {
    const wb = new World('leaf'), k = new Kit(wb, { o: [0, 0, 0], z: [1, 0, 0], y: UP, d: [0, 0, -1] }, src, 'elev:fe50'), T1 = d1 - d0, slide = W + i(0.95);
    k.collide = true; k.box(s * i(1 / 16), i(0.25), 0, s * (W + i(0.9)), H + i(1), T1, HM, DR, 'door'); k.collide = false;
    // its back: the stiffeners and the gibs that run in the saddle's groove; the rubber astragal at its meeting edge
    for (const v of [0.6, H / 2, H - 0.3]) k.box(s * i(2), v - i(1.5), T1, s * (W - i(1)), v + i(1.5), T1 + i(0.4), HM, 'a stiffener on a hoistway door\'s back (ASSUMED)', 'door');
    for (const e of [0.35, W - 0.35]) k.box(s * e - i(1.5), -i(0.11), i(0.52), s * e + i(1.5), i(0.25), i(0.78), 'black_paint', 'a hoistway door\'s gib, in the saddle\'s groove (ASSUMED)', 'door');
    k.box(0, i(0.25), i(0.3), s * i(1 / 16), H + i(1), T1 - i(0.3), 'black_paint', 'the rubber at the leaves\' meeting edges (ASSUMED)', 'door');
    // v2.19.1 (the user: "missing hoistway door key hole"): the keyhole for the lunar key, in the east leaf near its meeting edge, 6'-8" up; behind it the lever that lets the doors' lock go, for whoever is in the shaft (their form and places ASSUMED)
    if (s > 0) {
      k.fine = true; k.turn([i(3.2), KEYHOLE, 0], 'd', [[-i(0.07), i(0.42)], [0, i(0.5)]], 'satin_chrome', 'the hoistway door\'s keyhole: its escutcheon', 'key'); k.turn([i(3.2), KEYHOLE, 0], 'd', [[-i(0.085), i(0.2)], [-i(0.07), i(0.2)]], 'black_paint', 'the hoistway door\'s keyhole, for the lunar key', 'key'); k.fine = false;
      k.box(i(2.2), KEYHOLE - i(1.6), T1, i(4.2), KEYHOLE + i(1.6), T1 + i(0.35), 'galv_deck', 'the doors\' lock, on the leaf\'s back: its plate', 'release'); k.box(i(2.9), KEYHOLE - i(6), T1 + i(0.35), i(3.5), KEYHOLE + i(0.6), T1 + i(0.6), 'safety_yellow', 'the lever that lets the doors\' lock go, from the shaft', 'release'); k.turn([i(3.2), KEYHOLE, 0], 'd', [[T1 + i(0.35), i(0.42)], [T1 + i(0.85), i(0.42)]], 'steel', 'its pin', 'release');
    }
    for (const e of [0.45, 1.6]) {
      k.box(s * e - i(1.5), H + i(1), i(0.4), s * e + i(1.5), H + i(3.6), i(0.65), 'steel', 'a door\'s hanger (ASSUMED)', 'hanger');
      k.turn([s * e, H + i(3.4), 0], 'd', [[i(0.65), i(1.1)], [i(1.15), i(1.1)]], 'black_paint', 'its roller (ASSUMED)', 'hanger');
      for (const g of [-1, 1]) k.turn([s * e + g * i(0.9), H + i(1.6), 0], 'd', [[i(0.28), i(0.3)], [i(0.4), i(0.3)]], 'steel', 'a hanger\'s bolt (ASSUMED)', 'hanger');
    }
    const at = (open: number) => ({ p: [at0[0] + s * open * slide, at0[1], at0[2]] as V3, yaw: 0 }), leaf = mover(w, wb, at), cb = new World('car leaf'); carLeaf(cb, s);
    // (v2.16.0: the car's leaf goes with it, coupled by the vane)
    const cat = (open: number) => ({ p: [FE50.x + s * open * slide, yOf(242), FRONT] as V3, yaw: 0 }), mine = E.floor ? null : mover(w, cb, cat); if (mine) mine.car = true;
    pair.push({ leaf: leaf.parts[0].s, hinge: at0, closedYaw: 0, swing: s, open: 0, target: 0, label: E.floor ? `Freight Elevator 50, hoistway doors, ${E.name}` : 'Freight Elevator 50, hoistway doors', locked: '', closer: true, reach: W, movers: mine ? [leaf, mine] : [leaf], parts: [...leaf.parts, ...(mine?.parts ?? [])].filter(p => p.s.collide) });
  }
  pair[0].mate = pair[1]; pair[1].mate = pair[0]; for (const d of pair) { placeDoor(d); w.doors.push(d); }
  K.box(-4.2, H + i(1.6), d0 + i(0.65), 4.2, H + i(2.2), d0 + i(1), 'galv_deck', 'the doors\' track, as long as both leaves open (ASSUMED)', 'track');
  // sills N, J: a metal saddle flush with the floor, 4 1/4", its edge 1" over the slab's line N 97'-1"; the fascia under it.  N: on grout on a curb; J: on shims in the slab's strip, its top 2" down (SCA-3),
  // filled up behind it and under the wall
  const s0 = FE50.face + i(0.5) - FE50.sill[3], T = i(0.375), sl = `${SN}: the metal saddle, 4 1/4", flush with the finished floor`, far = 4.6, wide = G ? far : 2.5;
  K.collide = true;
  if (G) {
    const low = -E.tile - i(2), in0 = E.face + i(0.5) - (wallX(97 + 1 / 12) + i(8)), J = 'sill J: the slab\'s strip, 2" down, filled up (SCA-3 "(-2)", 8" wide; A-AB-240)';
    K.box(-4.75, low, in0, 4.75, -E.tile, e0, 'concrete', J, 'curb'); K.box(-4.75, low, e0, 4.75, -i(0.5), slab, 'concrete', `${J}: the shims and grout under the saddle`, 'curb');
    K.box(-W - i(0.15), -E.tile, i(0.5), W + i(0.15), 0, e0, 'vinyl_tile', `A-A-4 rev 19, El ${E.el}: corridor: vinyl asbestos tile, 1/8", through the opening to the saddle`, 'tile');
  } else K.box(-2.5, -i(6), s0, 2.5, -i(0.5), slab, 'concrete', 'sill N: the curb and its grout under the saddle', 'curb');
  K.box(-wide, -i(0.5), e0, wide, -i(0.5) + T, e1, 'aluminum', sl, 'saddle'); K.collide = false;
  const gv = d0 + i(0.5); for (const [a, b] of G ? [[e0, e0 + i(0.45)], [e0 + i(0.7), gv - i(0.05)], ...[0, 1, 2].map(k => [gv + i(0.35 + 0.65 * k), gv + i(0.75 + 0.65 * k)]), [gv + i(2.3), e1]] : [[e0, e0 + i(0.45)], ...[0, 1, 2].map(k => [e0 + i(0.7 + 0.65 * k), e0 + i(1.1 + 0.65 * k)]), [e0 + i(2.65), gv - i(0.05)], [gv + i(0.35), e1]]) K.box(-wide, -i(0.125), a, wide, 0, b, 'aluminum', `${sl}: its ribs, and the groove the doors run in`, 'saddle');
  // (v2.15.19: on along the shaft's edge as far as the leaves slide, their gibs in the groove: its length ASSUMED)
  const e2 = i(6.5);
  if (!G) for (const s of [-1, 1]) {
    K.collide = true; K.box(s * 2.5, -i(6), e2, s * far, -i(0.5), slab, 'concrete', 'sill N: the curb and its grout under the saddle', 'curb'); K.box(s * 2.5, -i(0.5), e2, s * far, -i(0.5) + T, e1, 'aluminum', sl, 'saddle'); K.collide = false;
    for (const [a, b] of [[e0 + i(0.7 + 0.65), e0 + i(1.1 + 0.65)], [e0 + i(0.7 + 1.3), e0 + i(1.1 + 1.3)], [e0 + i(2.65), gv - i(0.05)], [gv + i(0.35), e1]]) if (a > e2) K.box(s * 2.5, -i(0.125), a, s * far, 0, b, 'aluminum', `${sl}: its ribs, and the groove the doors run in`, 'saddle');
  }
  K.box(-far, -E.foot, e1 - i(0.1), far, -i(0.5), e1, 'galv_deck', `${SN}: the metal fascia`, 'fascia');
  K.box(-far, -E.foot, slab, far, -E.foot + i(0.1), e1 - i(0.1), 'galv_deck', `${SN}: the fascia's foot, back to the shaft's wall`, 'fascia');
  // the fascia over the doors, up to the concrete of B5
  const f = e1 - i(0.1), c = FE50.face + i(0.5) - 6.5, HF = `${HN}: the metal fascia over the doors, back to the concrete`;
  if (G) { const up = E.up; K.box(-W - i(1), H + i(1.2), f, W + i(1), up, e1, 'galv_deck', HF, 'fascia'); K.box(-W - i(1), up - i(0.1), slab, W + i(1), up, f, 'galv_deck', `${HF}: its head, on the edge of the slab over it`, 'fascia'); } else {
  K.box(-W - i(1), H + i(1.2), f, W + i(1), H + i(14), e1, 'galv_deck', HF, 'fascia');
  K.prism([0, 0, 0], [0, 0, 1], UP, [1, 0, 0], [[f, H + i(14)], [e1, H + i(14)], [c + i(0.1), H + i(16)], [c, H + i(16)]], -W - i(1), W + i(1), 'galv_deck', HF, 'fascia'); }
  // the call button, on the wall by the frame: a freight elevator's below grade (Manual No. 20, fig. 4.13: Tower A at B1): a brushed plate, round buttons one over the other, a screw at each end; here,
  // at the bottom landing, one (up).  A-AB-225's own, an ellipse 2 1/2" x 11 1/4", is for the marble walls
  const bt = 'the call button (Manual No. 20, fig. 4.13; measured on the photograph; its height, 4\'-0", ASSUMED)', bz = W + i(9);
  // (v2.20.3: over the bottom landing two, up over down)
  const at = (id: string) => E.floor ? `${id}@${E.floor}` : id, controls: Control[] = [];
  K.box(bz - i(1.5), 4 - i(5), i(0.5) - i(0.1), bz + i(1.5), 4 + i(5), i(0.5), 'satin_chrome', `${bt}: its plate, 3" x 10"`, 'button');
  for (const [id, y, says] of (E.floor ? [['hall', 4 + i(1.25), 'up'], ['halld', 4 - i(1.25), 'down']] : [['hall', 4, 'up']]) as [string, number, string][]) {
    K.turn([bz, y, 0], 'd', [[i(0.4) - i(0.07), i(0.74)], [i(0.4), i(0.78)]], 'black_paint', `${bt}: the ring round it`, 'button'); const first = w.solids.length;
    K.turn([bz, y, 0], 'd', [[i(0.4) - i(0.3), i(0.5)], [i(0.4) - i(0.22), i(0.5625)], [i(0.4) - i(0.07), i(0.5625)]], 'enamel', `${bt}: ${says}, 1 1/8"`, 'button');
    controls.push({ id: at(id), label: 'call the elevator', at: K.at(bz, y, i(0.1)), out: [0, 0, 1], r: i(1.1), parts: w.solids.slice(first) });
  }
  for (const e of [-1, 1]) K.slotted([bz, 4 + e * i(4.4), i(0.4)], -1, i(0.32), 'satin_chrome', `${bt}: a screw`, 'button');
  // v2.21.10 (the user): over the call button the emergency exit path sign, in each jamb the floor's number
  pathSign(w, K.at(W + i(11), 5.42, i(0.5)), [1, 0, 0], [0, 0, -1], E.name as 'B6'); for (const s of [-1, 1]) floorNumber(w, K.at(s * W, 5.2, D * 0.5), [0, 0, s], [s, 0, 0], E.name, `F.E. 50 on ${E.name}`);
  // (they go with the east leaf)
  const way: V3 = [W + i(0.95), 0, 0], hole = (id: string, d: number, out: V3): Control => ({ id: at(id), label: 'hoistway door', at: K.at(i(3.2), KEYHOLE - (id === 'hin' ? i(2.5) : 0), d), out, r: id === 'hin' ? i(3.5) : i(1), parts: [], slide: way });
  // (v2.20.16, the user: "i can't open hoistway doors in inspection mode": from the shaft, the roof or the open car one works the lock and pushes: anywhere on the leaves' backs; the point lies in the wall's depth, so that the car's
  //  own shut leaf before it hides it)
  const push = [-1, 1].flatMap(s => [1.1, 2.9, 4.7].map((y): Control => ({ id: at('hin'), label: 'hoistway door', at: K.at(s * W / 2, y, d1 - 0.22), out: [0, 0, -1], r: 0.95, parts: [], slide: [s * (W + i(0.95)), 0, 0] })));
  return { controls: [...controls, hole('hkey', d0, [0, 0, 1]), hole('hin', d1 + i(0.6), [0, 0, -1]), ...push], pair, lenses };
}


/** how far its shaft is fitted out: B1's slab (v2.22.6; to B2's before) */
const SHAFT_TOP = 293.3;
/** the tie-down channels: 15" of 40 lb (ASSUMED: the deepest that goes into the pit's pockets, 1'-6" high by 8-AB4-4.1), on 1/2" shims; their webs' inner faces from the middle */
const SHIM = i(0.5), CH = { d: 1.25, bf: i(3.52), tw: i(0.52), tf: i(0.65), in: i(13.2) }, PT = 227 + SHIM + CH.d;
/** the counterweight, when the car stands at its highest floor: its foot, 1'-2" over its buffer; how high it is */
const CWLOW = 240.8, CWH = i(134);

/** v2.20.18 (the user: "FE50s counterweight should also be behind the cab not next to it per the plans"): the counterweight itself, behind the car: L-A-14's and L-A-2's outline, 4'-0" x 11", on the line N 106'-3 1/4",
 *  a frame of channels full of cast iron.  It hangs as far under the top as the car stands over B6: with the car at B6 it is by the 108th floor, over all that is built; it comes down past B4 and B6 as the car goes to the top.
 *  ASSUMED: its make and its height: 9,000 lb of car and half its 6,000 lb load ask for 12,000 lb, which this outline holds in 9 ft of iron */
function counterweight(): World {
  const w = new World('counterweight'), K = new Kit(w, { o: [MID, yOf(CWLOW), CWZ], z: [1, 0, 0], y: UP, d: [0, 0, -1] }, 'the counterweight (L-A-14 rev 3, L-A-2 rev 2: 4\'-0" x 11", N 106\'-3 1/4"; its make and height ASSUMED)', 'elev:fe50:cweight'), BK = 'black_paint', H = CWH * 12;
  const box = (a: V3, b: V3, mat: string, what: string, tag: string) => K.box(i(a[0]), i(a[1]), i(a[2]), i(b[0]), i(b[1]), i(b[2]), mat, what, tag);
  for (const s of [-1, 1]) { K.collide = true; box([s * 23.6, 0, -5], [s * 24, H, 5], BK, 'a stile, a 10" channel', 'frame'); K.collide = false; for (const e of [-1, 1]) box([s * 21, 0, e * 4.5], [s * 23.6, H, e * 5], BK, 'a stile, a 10" channel', 'frame'); }
  for (const e of [-1, 1]) { for (const [y0, y1, what] of [[0, 8, 'the plank at its foot, two 8" channels'], [H - 13, H - 1, 'its crosshead, two 12" channels']] as const) { box([-23.6, y0, e * 4.1], [23.6, y1, e * 4.45], BK, what, 'frame'); for (const y of [y0, y1 - 0.45]) box([-20.9, y, e * 2.3], [20.9, y + 0.45, e * 4.1], BK, what, 'frame'); } }
  // the iron: twenty-one pieces, 5" high, each notched round the stiles' flanges; a bar over them holds them down
  K.collide = true; for (let k = 0; k < 21; k++) box([-23.5, 8.2 + k * 5.1, -4.3], [23.5, 13.2 + k * 5.1, 4.3], 'valve_iron', 'a filler, cast iron, about 550 lb', 'iron'); K.collide = false;
  box([-23.5, 115.4, -1.5], [23.5, 116.2, 1.5], BK, 'the bar that holds the iron down', 'frame'); box([-6, -1, -4.4], [6, 0, 4.4], BK, 'the plate that meets the buffer', 'frame');
  // its shoes on the rails, two on each side: a bracket, three rollers
  for (const s of [-1, 1]) for (const [y0, up] of [[H, 1], [0, -1]] as const) {
    const y = y0 + up * 3; box([s * 20, y0, -4.4], [s * 24.6, y0 + up * 0.5, 4.4], BK, 'a guide shoe\'s base', 'shoe'); box([s * 23.2, y0 + up * 0.5, -0.6], [s * 23.7, y + up * 1.4, 0.6], BK, 'a guide shoe\'s post', 'shoe');
    K.turn([i(s * 25.45), i(y), 0], 'd', [[-i(0.4), i(1.5)], [i(0.4), i(1.5)]], 'rubber', 'a guide shoe\'s roller on the rail\'s nose', 'shoe'); box([s * 23.7, y - 0.3, 0.45], [s * 25.75, y + 0.3, 0.6], BK, 'a guide shoe\'s arm', 'shoe');
  }
  // the ropes: eight of 5/8" up to the machine, as the car's; the compensating ropes' plate under it
  for (const x of [-7.5, -2.5, 2.5, 7.5]) for (const e of [-1.2, 1.2]) { K.turn([i(x), 0, i(e)], 'y', [[i(H - 3), i(0.9)], [i(H - 1), i(0.9)]], BK, 'a rope\'s spring', 'socket'); K.turn([i(x), 0, i(e)], 'y', [[i(H - 0.2), i(0.45)], [i(H + 1), i(0.45)], [i(H + 5.5), i(0.8)], [i(H + 6), i(0.5)]], 'steel', 'a rope\'s socket', 'socket'); K.turn([i(x), 0, i(e)], 'y', [[i(H + 6), i(0.3125)], [yOf(SHAFT_TOP) - yOf(CWLOW), i(0.3125)]], 'steel', 'a hoist rope, 5/8"', 'cwhoist'); }
  box([-11, H - 1, -3.2], [11, H - 0.2, 3.2], BK, 'the hitch plate in its crosshead', 'plate'); { const fx = FALL.x * 12, fd = (CWZ - (WHEELZ - FALL.z)) * 12; box([fx - 3.4, -0.75, Math.min(fd - 3.2, -4.4)], [fx + 3.4, 0, 4.4], BK, 'the compensating ropes\' hitch plate', 'plate'); }
  return w;
}

function shaft(w: World) {
  const PIT = yOf(227), TOP = yOf(SHAFT_TOP), cx = MID, carZ = CARZ, cwX = MID, N0 = pit(107), S0 = pit(97 + 1 / 12), cwZ = CWZ;
  const box = (a: V3, b: V3, mat: string, what: string, tag: string) => w.solid({ c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], h: [Math.abs(b[0] - a[0]) / 2, Math.abs(b[1] - a[1]) / 2, Math.abs(b[2] - a[2]) / 2], mat, src: what, tag: 'elev:fe50:' + tag, collide: false });
  // ---------------------------------------------------------------- the rails: a T each, its back to the wall (or to the counterweight's bracket), on brackets at each floor and at the pit's inserts
  /** a rail with its back at p, its nose toward n (along x or z) */
  const rail = (p: P2, n: P2, B: number, D: number, t: number, src: string, foot = PIT) => {
    const u: P2 = [Math.abs(n[1]), Math.abs(n[0])], q = (a: number, s: number, y: number): V3 => [p[0] + n[0] * a + u[0] * s, y, p[1] + n[1] * a + u[1] * s];
    box(q(0, -B / 2, foot), q(i(0.5), B / 2, TOP), 'steel', src, 'rail'); box(q(i(0.5), -t / 4, foot), q(D - i(1.6), t / 4, TOP), 'steel', src, 'rail'); box(q(D - i(1.6), -t / 2, foot), q(D, t / 2, TOP), 'steel', src, 'rail');
  };
  /** a bracket from the wall's face at `wall` out to the rail's back at p: a plate on the wall, an arm, a plate behind the rail */
  const bracket = (wall: number, p: P2, n: P2, y: number, half: number, src: string) => {
    const k = n[0] ? 0 : 1, at = (a: number, s: number, v: number): V3 => (k === 0 ? [a, v, p[1] + s] : [p[0] + s, v, a]), sg = n[k], T = i(0.375);
    box(at(wall, -half, y - i(3)), at(wall + sg * T, half, y + i(3)), 'black_paint', src, 'bracket'); box(at(wall + sg * T, -half, y - T / 2), at(p[k] - sg * T, half, y + T / 2), 'black_paint', src, 'bracket'); box(at(p[k] - sg * T, -half, y - i(3)), at(p[k], half, y + i(3)), 'black_paint', src, 'bracket');
  };
  const LV = [240.5, 248.5, 258, 269.5, 279.5, 289.5], CR = 'the car\'s rail, N 101\'-3 3/4" (L-A-2: 5\'-11 1/4" from 107\'-3"; A-A-11\'s inserts there; a 5 1/2" x 4 1/4" T, 22 1/2 lb: ASSUMED), to B1 for now', CB = 'a rail\'s bracket (at the pit\'s inserts, 1\'-6" under the floor, A-A-11; above them ASSUMED)';
  for (const s of [-1, 1]) {
    // (v2.16.0: 2 1/4" off the wall, so that the 8'-0" platform (L-A-14) and its sling pass between: 4 1/2" before there was a car)
    const back = (s < 0 ? pit(116.75) : pit(107.25)) - s * i(2.25), n: P2 = [-s, 0]; rail([back, carZ], n, i(5.5), i(4.25), i(1), CR);
    for (const e of LV) bracket(e < 242 ? (s < 0 ? pit(116.75) : pit(107.25)) : (s < 0 ? wallX(116.75) : wallX(107.25)), [back, carZ], n, yOf(e), i(4), CB);
  }
  // (the counterweight's two rails face each other along the north wall; each stands on a bracket out from it)
  const CW = 'the counterweight\'s rail, about E 112\'-0" (L-A-14, L-A-2; their distance, 4\'-11", and a 3 1/2" T, 8 lb: ASSUMED), to B1 for now';
  for (const s of [-1, 1]) {
    const x = cwX + s * i(29.5); rail([x, cwZ], [-s, 0], i(3.5), i(2.45), i(0.62), CW);
    for (const e of LV) { const z0 = e < 242 ? N0 : wallX(107), y = yOf(e), T = i(0.375); box([x, y - i(2), z0], [x + s * T, y + i(2), cwZ + i(1.75)], 'black_paint', CB, 'bracket'); box([x + s * T, y - i(2), z0], [x + s * i(3), y + i(2), z0 + T], 'black_paint', CB, 'bracket'); }
  }
  // ---------------------------------------------------------------- the tie-down channels, north to south in the pockets, the two buffers on cross pieces between them
  const TD = 'the tie-down channels, one pair about E 112\'-0" (L-A-2 rev 2, L-A-14 section 19-19 "tie-down channels", A-A-11 section A; 15" of 40 lb on 1/2" shims: ASSUMED)', z0 = N0 - i(6.5), z1 = S0 + i(6.5), Y0 = PIT + SHIM, Y1 = yOf(PT);
  for (const s of [-1, 1]) {
    const x = cx + s * CH.in; box([x, Y0 + CH.tf, z0], [x + s * CH.tw, Y1 - CH.tf, z1], 'black_paint', TD, 'tiedown'); for (const y of [Y0, Y1 - CH.tf]) box([x, y, z0], [x + s * CH.bf, y + CH.tf, z1], 'black_paint', TD, 'tiedown');
    for (const z of [z0 + i(3), cwZ, carZ, z1 - i(3)]) box([x - s * i(0.5), PIT, z - i(2)], [x + s * (CH.bf + i(0.5)), Y0, z + i(2)], 'black_paint', 'a shim plate under the tie-down channel (ASSUMED)', 'tiedown');
  }
  const BF = 'an oil buffer (L-A-2: G under the car, H under the counterweight; L-A-14 section 19-19: on the tie-down channels, its widths and heights scaled there; the sheet\'s pit is 18\' deep, the pit as built 15\')';
  for (const [z, r, name] of [[carZ, 4.5, 'the car\'s'], [cwZ, 3.75, 'the counterweight\'s']] as [number, number, string][]) {
    const CP = `${name}: the cross piece between the tie-down channels, a 12" channel laid flat (L-A-2; its section ASSUMED)`; box([cx - CH.in, Y1 - i(0.4), z - i(6)], [cx + CH.in, Y1, z + i(6)], 'black_paint', CP, 'tiedown'); for (const e of [-1, 1]) box([cx - CH.in, Y1 - i(3), z + e * i(5.5)], [cx + CH.in, Y1 - i(0.4), z + e * i(6)], 'black_paint', CP, 'tiedown');
    const K = new Kit(w, { o: [cx, Y1, z], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, BF, 'elev:fe50'), c = 235.2 - PT, h = 239.6 - PT; K.fine = true;
    K.box(-i(6.5), 0, -i(5.8), i(6.5), i(0.75), i(5.8), 'black_paint', `${name}: its base plate`, 'buffer'); for (const a of [-1, 1]) for (const b of [-1, 1]) K.turn([a * i(5.6), 0, b * i(4.9)], 'y', [[i(0.75), i(0.55)], [i(1.25), i(0.5)]], 'black_paint', `${name}: a bolt of its base`, 'buffer');
    K.turn([0, 0, 0], 'y', [[i(0.75), i(r + 0.5)], [i(1.5), i(r + 0.5)], [i(1.5), i(r)], [c - i(2), i(r)]], 'black_paint', `${name}: its cylinder`, 'buffer'); K.turn([0, 0, 0], 'y', [[c - i(2), i(r + 0.45)], [c - i(0.3), i(r + 0.45)], [c, i(r)]], 'black_paint', `${name}: its cylinder's gland`, 'buffer');
    K.turn([0, 0, 0], 'y', [[c, i(2.7)], [h - i(3), i(2.7)]], 'steel', `${name}: its plunger`, 'buffer'); K.turn([0, 0, 0], 'y', [[h - i(3), i(2.9)], [h - i(1), i(2.9)], [h, i(2.3)]], 'black_paint', `${name}: its head`, 'buffer');
  }
  // the compensating wheel between them, on plates across the channels
  wheel(w, { K: new Kit(w, { o: [COMP[0], 0, COMP[1]], z: [1, 0, 0], y: UP, d: [0, 0, -1] }, 'the compensating wheel (L-A-2 "RR": the up-pull on the middle between car and counterweight; Manual No. 20, figures 1.12 and 1.13; its size the shuttles\', 5\'-11", and its make, after Roger Morse\'s photographs: ASSUMED here)', 'elev:fe50'), of: 'freight elevator 50',
    C: 2 * FALL.x, vm: 2 * FALL.z, YA: AXLE, PT, tops: [242 - i(18.25), SHAFT_TOP], slant: null, reach: i(17.6), mat: 'black_paint', carTag: 'carrope', cwTag: 'cwrope' });
  // the rung ladder to the car's buffer (L-A-14 note A; L-A-2 note 2 "steel rung ladder"; A-A-11: "iron ladder to buffer"): on the middle line, from the pit's floor up between the channels, leaning on the cylinder's south side
  const a: P2 = [S0 - 1.1, PIT], b: P2 = [carZ + i(4.95) + i(0.8), yOf(235.1)], len = Math.hypot(b[0] - a[0], b[1] - a[1]), up: V3 = [0, (b[1] - a[1]) / len, (b[0] - a[0]) / len], out: V3 = [0, -up[2], up[1]];
  const R = new Kit(w, { o: [cx, a[1], a[0]], z: [1, 0, 0], y: up, d: out }, 'the steel rung ladder to the buffer (L-A-2 note 2, L-A-14 note A and section 19-19, A-A-11; 1\'-5" wide by L-A-2)', 'elev:fe50');
  for (const s of [-1, 1]) R.box(s * i(8), i(0.3), -i(0.75), s * i(8.5), len, i(0.75), 'black_paint', 'a side bar', 'ladder');
  for (let y = i(12); y < len - i(3); y += i(12)) R.turn([0, y, 0], 'z', [[-i(8), i(0.375)], [i(8), i(0.375)]], 'black_paint', 'a rung', 'ladder');
  // the pit's light (E-A-2: R, circuit ERPCSL5A-8): a lampholder on the east wall, over the ladder's side
  const P = new Kit(w, { o: [pit(107.25) - i(1.7), yOf(237), 3.16], z: [0, 0, 1], y: UP, d: [1, 0, 0] }, 'E-A-2 rev 1: R, circuit ERPCSL5A-8, in the pit (its height ASSUMED)', 'arch:light');
  // (v2.15.24, the user: "i think where you put it now is supposed to be a receptacle for the sump pump".  E-A-2 has all three: R in the middle of the shaft at N 100'-4", where the car runs: here on the wall
  // beside that spot; the pump's duplex receptacle on this wall at N 101'-11", 12" over El 242 (note 11); a switch with a single receptacle in the southeast corner, N 97'-10")
  P.box(-i(2.04), -i(2.04), 0.002, i(2.04), i(2.04), i(1.7), 'conduit_paint', 'its outlet box, 4", on the wall', 'box'); lampholder(P, 'd');
  { const K = front(w, [wallX(107.25) - i(2), yOf(243), 1.775], [-1, 0, 0], 'E-A-2 rev 1, note 11: the sump pump\'s duplex receptacle', 'receptacle', 'elec:b6'); K.box(-i(1.4), -i(2.1), -i(2) + 0.002, i(1.4), i(2.1), 0.002, 'conduit_paint', 'its box, on the wall', 'box'); duplex(K, 0, 0, 0.002); }
  // (v2.20.16, the user: "one with a non-functioning switch": it works the pit's light, it did not work before)
  { const K = front(w, [wallX(107.25) - i(2), yOf(246), wallX(97 + 10 / 12)], [-1, 0, 0], 'E-A-2 rev 1: a switch with a single receptacle, for the pit, in reach of the landing and the ladder (4\'-0" over the floor: ASSUMED)', 'switch', 'elec:b6');
    K.box(-i(2.25), -i(2.3), -i(2) + 0.002, i(2.25), i(2.3), 0.002, 'conduit_paint', 'its box, on the wall', 'box'); toggleSwitch(w, K, -i(1.07), 0, 0.002, "the light in freight elevator 50's pit", 'FE50-PIT-SW', true); duplex(K, i(1.07), 0, 0.002, true); feed(w, 'FE50-PIT', 'FE50-PIT-SW'); feed(w, 'FE50-PIT-SW', 'ERPCSL5A-8'); }
  w.emitter({ c: P.at(0, 0, -i(7.3)), u: [0, 0, i(1)], v: [0, i(1), 0], n: [-1, 0, 0], lumens: 1600, color: [1.25, 0.93, 0.7], circuit: 'FE50-PIT', src: 'E-A-2 rev 1: R' });
}
