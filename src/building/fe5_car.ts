// TOWER A: Freight Elevator 5's car, standing at B3, the first floor it serves (v2.21.10; the user, 2026-12-31: "FE5's cab built at the first floor it serves (B3), as FE50's was").
//   Known: B1 to B3, 7,000 lb at 100 feet a minute (the Merritt & Harris inspection); its doors at B1 (the user's two pictures): two dark panels that part up and down, before the car a yellow gate that goes up;
//   the opening some 10' wide (the survey plan of B2, S-002wtc_284); the operating panel on the side wall left of who comes in, the service controls beside the opening on that side, white panelled walls as F.E. 50's (the user).
//   v2.22.11 (the user: "both sides should have the panel things ... just the wall bit"; "far too much of the cab and shaft visible"): 12'-4" wide as the survey of B2 draws it (S-002, on its columns within 0.7"), its opening the hoistway's, 10'-0",
//   a return on either side of it; the rails close to the walls, in the stiles' channels; one telescoping jack under its middle; the gate after the stills: one leaf 6'-0" high, a low rail 2'-2" up, uprights 2'-6" apart, wire mesh.
//   The rest ASSUMED, after F.E. 50's sheets where they give it (A-AB-223, A-AB-224) and as a hydraulic freight car is built: a sling between two jacks, no counterweight, no governor.
//   All in inches in a frame of its own: x east from the entrance's middle, y up from the finished floor, d north from the platform's front edge.
import type { V3 } from '../core/math';
import { World, type Solid } from '../world/world';
import { Kit } from '../gen/kit';
import type { P2 } from '../gen/plate';
import { letter } from '../gen/lettering';
import type { Control } from '../gen/lift';
import { figures, pushPull, READ, stations } from './fe50_car';

const i = (v: number) => v / 12, UP: V3 = [0, 1, 0], SS = 'satin_chrome', BK = 'black_paint', ST = 'steel', LAM = 'cab_panel', RUB = 'rubber', YE = 'safety_yellow', T = 'elev:fe5:car';
/** shaft: the hoistway's half; half: the platform; w0, w1: the car's opening between its returns (the stations stand on the west one); stile: its web's inner face; nose: the rails' noses; foot: the plank's underside; platen: the plate under it that the jack lifts */
export const CAR5 = { shaft: 79, half: 74.2, deep: 92.5, shell: 73, in: 71.5, front: 8, back: 89, w0: -60, w1: 60, head: 96, ceil: 102.125, roof: 104.625, floor: 1.375, rail: 40.28, stile: 74.25, nose: 75.1, foot: -17.5, platen: -18.5, guide: 169 };
const PX = (2 * CAR5.in) / 6, PD = (CAR5.back - CAR5.front) / 4;

export function buildCar5(w: World, o: { o: V3; top: number }): { controls: Control[]; glow: Record<string, Solid[]> } {
  const O = o.o, f = { o: O, z: [1, 0, 0] as V3, y: UP, d: [0, 0, -1] as V3 }, controls: Control[] = [], glow: Record<string, Solid[]> = {}, AS = 'ASSUMED: a hydraulic freight car', AB = 'after F.E. 50\'s, A-AB-223, A-AB-224';
  const kit = (src: string, tag: string) => new Kit(w, f, `Freight Elevator 5's car: ${src}`, `${T}:${tag}`), topY = (o.top - O[1]) * 12;
  const box = (K: Kit, a: V3, b: V3, mat: string, what: string, tag: string) => K.box(i(a[0]), i(a[1]), i(a[2]), i(b[0]), i(b[1]), i(b[2]), mat, what, tag);
  const { half, deep, shell, front, back, w0, w1, head, ceil, roof, floor, rail, nose, in: IN } = CAR5;

  // ---------------------------------------------------------------- the platform: its floor, the underlayment, the steel, a frame of 8" channels
  const P = kit(AS, 'platform'); P.collide = true;
  for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) box(P, [-IN + a * PX + (a ? 0.04 : 0), -0.25, front + b * PD + (b ? 0.04 : 0)], [-IN + (a + 1) * PX - (a < 5 ? 0.04 : 0), 0, front + (b + 1) * PD - (b < 3 ? 0.04 : 0)], RUB, 'the floor\'s finish, as F.E. 50\'s: rubber sheet', 'floor');
  box(P, [-IN, -1.125, front], [IN, -0.25, back], 'plywood', 'the underlayment', 'under');
  { const TH = 'the car\'s sill, steel, ribbed'; box(P, [w0, -1.125, 0], [w1, -0.125, front], ST, TH, 'sill'); for (let k = 0; k < 12; k++) box(P, [w0, -0.125, 0.12 + 0.65 * k], [w1, 0, 0.5 + 0.65 * k], ST, `${TH}: a rib`, 'sill'); } P.collide = false;
  box(P, [-half, -floor, 0], [half, -1.125, deep], ST, 'the platform\'s plate, 1/4"', 'plate');
  const PF = 'the platform\'s frame, 8" channels', fy = -floor - 8;
  for (const s of [-1, 1]) { box(P, [s * half, fy, 0], [s * (half - 0.25), -floor, deep], BK, PF, 'frame'); for (const y of [fy, -floor - 0.4]) box(P, [s * (half - 2.2), y, 0.25], [s * (half - 0.25), y + 0.4, deep - 0.25], BK, PF, 'frame'); }
  for (const [a, b] of [[0, 0.25], [deep - 0.25, deep]]) box(P, [-half + 2.2, fy, a], [half - 2.2, -floor, b], BK, PF, 'frame');
  for (const d of [16, 28, 54, 68, 80]) { box(P, [-half + 2.2, fy + 1, d], [half - 2.2, -floor, d + 0.25], BK, PF, 'frame'); box(P, [-half + 2.2, fy + 1, d + 0.25], [half - 2.2, fy + 1.35, d + 2], BK, PF, 'frame'); }
  box(P, [-w1, -floor - 16, -0.075], [w1, -0.6, 0], 'galv_deck', 'the toe guard under the sill', 'apron'); for (const x of [-52, -18, 18, 52]) P.prism([i(x), 0, 0], [0, 0, 1], UP, [1, 0, 0], [[0.002, i(-floor - 15.5)], [i(1.2), i(fy)], [0.002, i(fy)]], -i(0.1), i(0.1), 'galv_deck', 'a brace of the toe guard', 'apron');

  // ---------------------------------------------------------------- the sling: a stile each side, the crosshead over the cab, the plank under the platform; under its middle the plate the jack lifts
  const S = kit(`${AS}: its sling`, 'sling'), cy0 = 106, cy1 = 114, plank = CAR5.foot;
  for (const s of [-1, 1]) {
    const a = s * CAR5.stile, b = a + s * 0.35;
    box(S, [a, plank, rail - 4], [b, cy1, rail + 4], BK, 'a stile, an 8" channel', 'stile'); for (const e of [-1, 1]) box(S, [b, plank, rail + e * 4], [a + s * 2.3, cy1, rail + e * 3.65], BK, 'a stile, an 8" channel', 'stile');
    for (const e of [-1, 1]) {      // the brace rods, from the stile down to the platform's corners
      const d1 = e < 0 ? 5 : deep - 5, y0 = 0.4, y1 = 66, d0 = rail + e * 2.6, L = Math.hypot(d1 - d0, y1 - y0), u: V3 = [0, (y0 - y1) / L, (d1 - d0) / L], x = s * (half - 0.34);
      S.prism([i(x), i(y1), i(d0)], [1, 0, 0], [0, -u[2], u[1]], u, Array.from({ length: 8 }, (_, k): P2 => [i(0.32) * Math.cos(Math.PI * (k + 0.5) / 4), i(0.32) * Math.sin(Math.PI * (k + 0.5) / 4)]), i(1), i(L - 0.1), ST, 'a brace rod to the platform\'s corner', 'rod', [[0, -u[2], u[1], -i(1.4)], [0, u[2], -u[1], i(y1 - 0.9)]]);
      box(S, [s * (half - 0.95), y1 - 1.4, d0 - 1.2], [a, y1 + 1.6, d0 + 1.2], BK, 'a brace rod\'s bracket on the stile', 'stile'); box(S, [s * (half - 1.1), -1.125, d1 - 1.5], [s * (half - 0.1), 0.9, d1 + 1.5], BK, 'a brace rod\'s foot on the platform', 'stile');
    }
    for (const [yy, up] of [[cy1, 1], [plank, -1]] as const) {      // the guide shoes: three rollers a rail
      const y1 = yy + up * 0.5, yc = yy + up * 3.2, rx = s * (nose - 1.5); box(S, [s * (nose - 5), yy, rail - 5], [s * (nose - 0.2), y1, rail + 5], BK, 'a guide shoe\'s base', 'shoe'); for (const e of [-1, 1]) box(S, [s * (nose - 0.2), yy, rail + e * 0.9], [s * (nose + 1.6), y1, rail + e * 5], BK, 'a guide shoe\'s base, a side of its notch', 'shoe');
      box(S, [rx - s * 2.6, y1, rail - 0.75], [rx - s * 2, yy + up * 5, rail + 0.75], BK, 'a guide shoe\'s post', 'shoe'); S.turn([i(rx), i(yc), i(rail)], 'd', [[-i(0.55), i(1.48)], [i(0.55), i(1.48)]], RUB, 'a guide shoe\'s roller on the rail\'s nose', 'shoe'); box(S, [rx - s * 2, yc - 0.35, rail + 0.6], [rx + s * 0.3, yc + 0.35, rail + 0.75], BK, 'a guide shoe\'s arm', 'shoe');
      for (const e of [-1, 1]) { S.turn([i(s * (nose + 0.9)), i(yc), i(rail + e * 1.83)], 'z', [[-i(0.5), i(1.48)], [i(0.5), i(1.48)]], RUB, 'a guide shoe\'s roller on the rail\'s side', 'shoe'); box(S, [s * (nose - 1), y1, rail + e * 3.7], [s * (nose + 1.4), yy + up * 4, rail + e * 4], BK, 'a guide shoe\'s post', 'shoe'); box(S, [s * (nose - 0.2), yc - 0.35, rail + e * 3.4], [s * (nose + 1.9), yc + 0.35, rail + e * 3.7], BK, 'a guide shoe\'s arm', 'shoe'); }
    }
  }
  for (const e of [-1, 1]) {
    const d0 = rail + e * 3.2, d1 = rail + e * 3.55, X = CAR5.stile;
    box(S, [-X, cy0, d0], [X, cy1 - 0.4, d1], BK, 'the crosshead, two 8" channels', 'crosshead'); for (const y of [cy0, cy1 - 0.8]) box(S, [-X, y, d1], [X, y + 0.4, d1 + e * 2.4], BK, 'the crosshead, two 8" channels', 'crosshead');
    box(S, [-X, plank, d0], [X, fy - 0.1, d1], BK, 'the plank, two 8" channels', 'plank'); box(S, [-X, plank, d1], [X, plank + 0.4, d1 + e * 2.4], BK, 'the plank, two 8" channels', 'plank');
  }
  for (const x of [-28.8, 28.8]) box(S, [x - 6, plank - 1, rail - 6.2], [x + 6, plank, rail + 6.2], BK, 'the plate that meets a buffer', 'plank');
  box(S, [-9, CAR5.platen, rail - 7], [9, plank, rail + 7], BK, 'the plate the jack lifts the car by, bolted under the plank', 'plank'); for (const x of [-7.6, 7.6]) for (const d of [-4.8, 4.8]) S.turn([i(x), i(CAR5.platen), i(rail + d)], 'y', [[-i(0.5), i(0.56)], [0, i(0.56)]], BK, 'a bolt of the jack\'s plate', 'plank');

  // ---------------------------------------------------------------- the cab's shell: 14 gauge steel stiffened by angles a foot apart
  const C = kit(`${AB}: its shell`, 'shell'), g = 0.1, cs = 'the cab\'s steel shell', ca = 'an angle 1 x 1 x 1/8 that stiffens the shell'; C.collide = true;
  for (const s of [-1, 1]) box(C, [s * shell, -1.125, 3.125], [s * (shell + g), roof - 0.125, 90.5 + g], BK, cs, 'wall'); box(C, [-shell, -1.125, 90.5], [shell, roof - 0.125, 90.5 + g], BK, cs, 'wall');
  box(C, [-shell, -1.125, 3.125], [w0 - 0.12, roof - 0.125, 3.125 + g], BK, `${cs}, its front`, 'wall'); box(C, [w1 + 0.12, -1.125, 3.125], [shell, roof - 0.125, 3.125 + g], BK, `${cs}, its front`, 'wall'); box(C, [w0 - 0.12, head + 0.12, 3.125], [w1 + 0.12, roof - 0.125, 3.125 + g], BK, `${cs}, its front`, 'wall');
  const HX = 22, HO = { d0: back - 23.55, d1: 89.1 }, RF = 'the cab\'s steel roof';
  box(C, [-shell - 1.2, roof - 0.125, 3.2], [shell + 1.2, roof, HO.d0], BK, RF, 'roof'); box(C, [-shell - 1.2, roof - 0.125, HO.d1], [shell + 1.2, roof, 91.9], BK, RF, 'roof'); for (const s of [-1, 1]) box(C, [s * (HX + 0.2), roof - 0.125, HO.d0], [s * (shell + 1.2), roof, HO.d1], BK, RF, 'roof'); C.collide = false;
  { const HL = 'the emergency exit\'s opening, lined'; for (const s of [-1, 1]) box(C, [s * (HX + 0.2), ceil + 1, HO.d0], [s * (HX + 0.3), roof - 0.125, HO.d1], BK, HL, 'roof'); for (const [a, c] of [[HO.d0 - 0.1, HO.d0], [HO.d1, HO.d1 + 0.1]]) box(C, [-HX - 0.3, ceil + 1, a], [HX + 0.3, roof - 0.125, c], BK, HL, 'roof'); }
  for (let y = 11; y < 100; y += 12) {
    for (const s of [-1, 1]) for (const [a, b] of [[4, rail - 4.3], [rail + 4.3, 90.5]]) { box(C, [s * (shell + g), y, a], [s * (shell + g + 0.125), y + 1, b], BK, ca, 'angle'); box(C, [s * (shell + g + 0.125), y, a], [s * (shell + 0.5), y + 0.125, b], BK, ca, 'angle'); }
    box(C, [-shell, y, 90.5 + g], [shell, y + 1, 90.5 + g + 0.125], BK, ca, 'angle'); box(C, [-shell, y, 90.5 + g + 0.125], [shell, y + 0.125, 91.5], BK, ca, 'angle');
  }

  // ---------------------------------------------------------------- the walls inside: removable white panels edged in stainless steel, base, bumper rail, handrail (the user: "the same white paneled walls as FE50")
  const W = kit(`${AB} (the user: white panelled walls as F.E. 50's)`, 'wall'), y0 = 6, y1 = 93.85, PN = 'a removable panel, white', ED = 'a panel\'s stainless steel edge', J = 'the 1/4" joint between two panels';
  const panel = (at: (u: number, v: number, t: number) => V3, u0: number, u1: number) => { box(W, at(u0 + 0.125, y0, 0), at(u1 - 0.125, y1, 0.6), LAM, PN, 'panel'); for (const [a, b] of [[u0, u0 + 0.125], [u1 - 0.125, u1]]) box(W, at(a, y0, 0), at(b, y1, 0.6), SS, ED, 'edge'); };
  const side = (s: number) => (u: number, v: number, t: number): V3 => [s * (IN + t), v, u], rear = (u: number, v: number, t: number): V3 => [u, v, back + t];
  for (const s of [-1, 1]) for (let k = s < 0 ? 1 : 0; k < 4; k++) panel(side(s), front + k * PD + (k ? 0.125 : 0), front + (k + 1) * PD - 0.125); for (let k = 0; k < 6; k++) panel(rear, -IN + k * PX + 0.125, -IN + (k + 1) * PX - 0.125);
  for (const s of [-1, 1]) for (let k = 1; k < 4; k++) box(W, side(s)(front + k * PD - 0.125, y0, 0.45), side(s)(front + k * PD + 0.125, y1, 0.6), BK, J, 'joint'); for (let k = 1; k < 6; k++) box(W, rear(-IN + k * PX - 0.125, y0, 0.45), rear(-IN + k * PX + 0.125, y1, 0.6), BK, J, 'joint');
  for (const s of [-1, 1]) box(W, side(s)(front, 0, 0), side(s)(back, y0, 0.12), SS, 'the stainless steel base, 6"', 'base'); box(W, rear(-IN, 0, 0), rear(IN, y0, 0.12), SS, 'the stainless steel base, 6"', 'base');
  for (const [y, what] of [[8, 'the stainless steel bumper rail, 4" x 3/8"'], [41, 'the stainless steel handrail, 4" x 3/8"']] as const) {
    const wf = y > 20 ? front + PD + 1.5 : front + 0.6, off = 1.25, th = 0.375, br = `${what}: a bracket`; W.collide = true;
    for (const s of [-1, 1]) box(W, side(s)(s < 0 ? wf : front + 0.6, y - 2, -off), side(s)(back - off - th - 0.05, y + 2, -off - th), SS, what, 'rail'); box(W, rear(-IN + 0.25, y - 2, -off), rear(IN - 0.25, y + 2, -off - th), SS, what, 'rail'); W.collide = false;
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const u = k ? front + k * PD + (s < 0 && k === 1 && y > 20 ? 2.2 : 1.2) : front + 2; if (s < 0 && !k && y > 20) continue; for (const e of [-1, 1]) box(W, side(s)(u, y + e - 0.0625, 0), side(s)(u + 1, y + e + 0.0625, -off), SS, br, 'bracket'); }
    for (let k = 1; k < 6; k++) for (const e of [-1, 1]) box(W, rear(-IN + k * PX + 0.6, y + e - 0.0625, 0), rear(-IN + k * PX + 1.6, y + e + 0.0625, -off), SS, br, 'bracket');
    if (y > 20) box(W, side(-1)(wf - 0.375, y - 2, 0), side(-1)(wf, y + 2, -off - th), SS, 'the handrail\'s end, bent back to the wall', 'rail');
  }

  // ---------------------------------------------------------------- the front: the returns beside the opening (the west one in strips round the service cabinet and the telephone's box, the east one plain: the user, v2.22.11), jambs, head, transom with the read-out
  const F = kit(`${AB}: its front`, 'front'), t = 0.12, cab = { x: (w0 - IN) / 2, w: 6.4, y0: 37.6, y1: 55.6 }, tel = { w: 9.6, y0: 22, y1: 35 }, fp = { w: 9.4, y0: 59.6, y1: 76.6 }, c0 = cab.x - cab.w / 2, c1 = cab.x + cab.w / 2, t0 = cab.x - tel.w / 2, t1 = cab.x + tel.w / 2; F.collide = true;
  for (const [a, b, c, e] of [[-shell, 0, w0, tel.y0], [-shell, tel.y0, t0, tel.y1], [t1, tel.y0, w0, tel.y1], [-shell, tel.y1, w0, cab.y0], [-shell, cab.y0, c0, cab.y1], [c1, cab.y0, w0, cab.y1], [-shell, cab.y1, w0, fp.y0], [-shell, fp.y0, cab.x - fp.w / 2, fp.y1], [cab.x + fp.w / 2, fp.y0, w0, fp.y1], [-shell, fp.y1, w0, ceil]]) box(F, [a, b, front - t], [c, e, front], SS, 'the front\'s stainless steel panel, west', 'panel');
  box(F, [w0 - t, 0, 3.125], [w0, head, front - t], SS, 'a stainless steel jamb', 'jamb'); box(F, [w1, 0, 3.125], [w1 + t, head, front - t], SS, 'a stainless steel jamb', 'jamb'); box(F, [w1, 0, front - t], [shell, ceil, front], SS, 'the front\'s stainless steel panel, east', 'panel'); box(F, [w0, head, 3.125], [w1, head + t, front - t], SS, 'the head\'s stainless steel soffit', 'jamb'); box(F, [w0, head, front - t], [w1, ceil, front], SS, 'the stainless steel transom', 'panel'); F.collide = false;
  { const RW = 5.75, RH = 1.95, xm = (w0 + w1) / 2, R = new Kit(w, { o: [O[0] + i(xm), O[1] + i(99.2), O[2] - i(front)], z: [-1, 0, 0], y: UP, d: [0, 0, 1] }, 'Freight Elevator 5\'s car: its floor read-out, as F.E. 50\'s (the user, 2026-12-29)', `${T}:readout`);
    for (const [a, b, c, e] of [[-RW, RH - 0.06, RW, RH], [-RW, -RH, RW, -RH + 0.06], [-RW, -RH + 0.06, -RW + 0.06, RH - 0.06], [RW - 0.06, -RH + 0.06, RW, RH - 0.06]]) R.box(i(a), i(b), -i(READ.line), i(c), i(e), 0, SS, 'the line round its window', 'plate'); R.box(-i(RW - 0.06), -i(RH - 0.06), -i(READ.window), i(RW - 0.06), i(RH - 0.06), 0, BK, 'the read-out\'s window', 'window'); figures(w, R, 1.95, 0, 1.2, 0.58, 2.05, 0.115, READ.bars, glow, 0.16);
    for (const s of [1, -1]) { const o1 = -i(READ.bars + (s > 0 ? 0 : 0.1)), n = w.solids.length, piece = (Q: P2[]) => R.prism([i(-4.1), 0, 0], [1, 0, 0], UP, [0, 0, 1], (s > 0 ? Q : Q.map(([a, b]): P2 => [a, -b]).reverse()).map(([a, b]): P2 => [i(a), i(b)]), o1 - i(0.01), o1, 'lens_amber', 'the arrow of the car\'s way in its read-out', s > 0 ? 'up' : 'down');
      piece([[-0.085, -1.15], [0.085, -1.15], [0.085, 0.95], [-0.085, 0.95]]); piece([[0, 1.32], [-0.7, 0.46], [-0.57, 0.34], [0, 1.06]]); piece([[0, 1.32], [0, 1.06], [0.57, 0.34], [0.7, 0.46]]); glow[s > 0 ? 'readup' : 'readdown'] = w.solids.slice(n); } }

  // ---------------------------------------------------------------- the ceiling, its hinged emergency exit; the light trough on three sides
  const E = kit(`${AB}: its ceiling`, 'ceiling'), CE = 'a ceiling panel, 1", white', h0 = back - 23.2;
  for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) {
    const x0 = a ? -IN + a * PX + 0.05 : -shell, x1 = a < 5 ? -IN + (a + 1) * PX - 0.05 : shell, d0 = front + b * PD + (b ? 0.05 : 0), d1 = b < 3 ? front + (b + 1) * PD - 0.05 : back;
    if (x1 < -HX - 0.1 || x0 > HX + 0.1 || d1 < h0 - 0.3) { box(E, [x0, ceil, d0], [x1, ceil + 1, d1], 'enamel', CE, 'panel'); continue; }
    if (d0 < h0 - 0.4) box(E, [x0, ceil, d0], [x1, ceil + 1, h0 - 0.3], 'enamel', CE, 'panel'); const e0 = Math.max(d0, h0 - 0.3); if (x0 < -HX - 0.1) box(E, [x0, ceil, e0], [-HX - 0.05, ceil + 1, d1], 'enamel', CE, 'panel'); if (x1 > HX + 0.1) box(E, [HX + 0.05, ceil, e0], [x1, ceil + 1, d1], 'enamel', CE, 'panel');
  }
  const l0 = w.solids.length, lid: Solid[] = []; for (const s of [-1, 1]) { box(E, [s * 0.05, ceil, h0 + 0.2], [s * (HX - 0.34), ceil + 1, back - 0.04], 'enamel', 'the hinged emergency exit\'s panel', 'hatch'); for (const d of [h0 + 3, back - 3]) box(E, [s * 17, ceil + 1, d - 0.5], [s * 18, roof, d + 0.5], BK, 'what holds the exit\'s panel under its cover', 'hatch'); } lid.push(...w.solids.slice(l0));
  for (const s of [-1, 1]) box(E, [s * (HX - 0.3), ceil - 0.08, h0 - 0.25], [s * (HX - 0.05), ceil + 1, back], SS, 'the emergency exit\'s stainless steel edging', 'edge'); box(E, [-HX + 0.3, ceil - 0.08, h0 - 0.25], [HX - 0.3, ceil + 1, h0], SS, 'the emergency exit\'s stainless steel edging', 'edge');
  for (const d of [front + 1, front + PD - 0.75, front + 2 * PD - 0.75, h0 - 3]) box(E, [-shell, ceil + 1, d], [shell, roof - 0.125, d + 1.5], BK, 'a furring clip', 'furring');
  const TR = 'the stainless steel light trough, 9" wide, its lip 2 1/4"', ty = 93.85, lx = shell - 9, ld = 90.5 - 9; E.collide = true;
  for (const s of [-1, 1]) { box(E, [s * shell, ty, front], [s * lx, ty + 0.0833, 90.5], SS, TR, 'trough'); box(E, [s * lx, ty + 0.0833, front], [s * (lx + 0.0833), ty + 2.25, ld + 0.0833], SS, TR, 'trough'); } box(E, [-lx, ty, ld], [lx, ty + 0.0833, 90.5], SS, TR, 'trough'); box(E, [-lx, ty + 0.0833, ld], [lx, ty + 2.25, ld + 0.0833], SS, TR, 'trough'); E.collide = false;
  const L = kit(`${AB}: two tubes in the trough`, 'light'), yt = ty + 1.35, tube = (ax: 'z' | 'd', c: number, m: number, len: number) => {
    const h = len / 2, at: V3 = ax === 'd' ? [i(c), i(yt), i(m)] : [i(m), i(yt), i(c)]; L.turn(at, ax, [[-i(h), i(0.75)], [i(h), i(0.75)]], 'lamp', 'a fluorescent tube, T12', 'tube'); for (const e of [-1, 1]) L.turn(at, ax, e < 0 ? [[-i(h + 0.7), i(0.55)], [-i(h), i(0.55)]] : [[i(h), i(0.55)], [i(h + 0.7), i(0.55)]], 'enamel', 'a tube\'s holder', 'holder'); };
  for (const s of [-1, 1]) { for (const q of [2.75, 6.1]) tube('d', s * (shell - q), front + 37, 60); w.emitter({ c: L.at(i(s * (shell - 4.4)), i(ty + 2.3), i(front + 37)), u: [0, 0, i(30)], v: [i(3.2), 0, 0], n: [0, 1, 0], lumens: 5600, color: [1.0, 0.97, 0.88], circuit: 'FE5-CAR', src: 'Freight Elevator 5: its cab\'s light trough' }); }
  for (const q of [2.75, 6.1]) for (const m of [-29.5, 29.5]) tube('z', 90.5 - q, m, 46); w.emitter({ c: L.at(0, i(ty + 2.3), i(90.5 - 4.4)), u: [i(54), 0, 0], v: [0, 0, i(3.2)], n: [0, 1, 0], lumens: 8600, color: [1.0, 0.97, 0.88], circuit: 'FE5-CAR', src: 'Freight Elevator 5: its cab\'s light trough' });

  // ---------------------------------------------------------------- on the roof: the exhaust fan, the exit's cover, the gate's machine, the junction box, the inspection station
  const Q = kit(AS, 'top'), fd = 24; box(Q, [-30.6, roof, fd - 5.6], [-19.4, roof + 12, fd + 5.6], 'galv_deck', 'the exhaust fan\'s housing', 'fan');
  for (const s of [-1, 1]) { Q.turn([-i(25), i(roof + 6), i(fd)], 'z', s < 0 ? [[-i(9.6), i(4.4)], [-i(5.6), i(5.2)]] : [[i(5.6), i(5.2)], [i(9.6), i(4.4)]], 'galv_deck', 'the exhaust fan\'s scroll', 'fan'); Q.turn([-i(25), i(roof + 6), i(fd)], 'z', s < 0 ? [[-i(13), i(2.6)], [-i(9.6), i(2.6)]] : [[i(9.6), i(2.6)], [i(11), i(2.6)]], BK, 'the exhaust fan\'s motor', 'fan'); }
  const l1 = w.solids.length; box(Q, [-HX - 0.8, roof, h0 - 0.8], [HX + 0.8, roof + 0.25, 90.5], BK, 'the emergency exit\'s cover, hinged at the back', 'hatch'); for (const s of [-1, 1]) box(Q, [s * 14, roof + 0.25, 89.5], [s * 18, roof + 0.8, 90.5], ST, 'a hinge of the cover', 'hatch'); box(Q, [-3, roof + 0.25, h0 + 1.5], [3, roof + 1.1, h0 + 2], ST, 'the cover\'s handle', 'hatch'); lid.push(...w.solids.slice(l1));
  { const q = (x: number, y: number, d: number): V3 => [O[0] + i(x), O[1] + i(y), O[2] - i(d)], dn: V3 = [0, -1, 0];
    controls.push({ id: 'hatch', label: 'emergency exit', at: q(0, ceil, back - 7), out: dn, r: i(9), parts: lid, swing: { pivot: q(0, roof + 0.25, 90.5), axis: [-1, 0, 0], angle: 98 * Math.PI / 180 }, both: true, far: 8 });
    controls.push({ id: 'climb', label: 'emergency exit', at: q(0, roof - 1, back - 16), out: dn, r: i(9), parts: [], both: true, far: 8, way3: [q(0, 0, 58), q(0, roof - 30, back - 16), q(38, roof, 74)] }); }
  // the gate's machine: a motor and a gear case, a shaft over the opening, at each end a chain wheel; the chains go round it and down in the gate's guides
  const GM = 'the gate\'s machine'; box(Q, [18, roof, 6.5], [32, roof + 9, 19], BK, `${GM}: its gear case`, 'operator'); Q.turn([i(25), i(roof + 4.5), i(19)], 'd', [[0, i(4)], [i(11), i(4)]], BK, `${GM}: its motor`, 'operator'); box(Q, [28.6, roof + 9, 9], [31, roof + 12, 13], 'galv_deck', `${GM}: its terminal box`, 'operator');
  for (const [a, b] of [[-shell - 0.6, w0 - 3.3], [w0 - 2.7, -41], [-39, -1], [1, 43], [45, w1 + 2.7], [w1 + 3.3, w1 + 3.8]]) Q.turn([0, i(roof + 5), i(5)], 'z', [[i(a), i(0.62)], [i(b), i(0.62)]], ST, `${GM}: its shaft over the opening`, 'operator'); box(Q, [24, roof + 4.2, 5.7], [26, roof + 5.8, 6.5], BK, `${GM}: its chain wheel's hub`, 'operator'); for (const x of [-40, 0, 44]) box(Q, [x - 1, roof, 3.6], [x + 1, roof + 5.9, 6.4], BK, `${GM}: a bearing of its shaft`, 'operator');
  for (const s of [-1, 1]) { const x = s * (w1 + 3); Q.turn([i(x), i(roof + 5), i(5)], 'z', [[-i(0.3), i(2.42)], [i(0.3), i(2.42)]], ST, `${GM}: a chain wheel`, 'operator'); for (const d of [2.55, 7.45]) if (d < 3) box(Q, [x - 0.14, 3, d - 0.25], [x + 0.14, roof + 5, d], BK, `${GM}: a lifting chain, down in the gate's guide`, 'operator'); else box(Q, [x - 0.14, roof + 0.4, d], [x + 0.14, roof + 5, d + 0.25], BK, `${GM}: a lifting chain, its slack end`, 'operator'); box(Q, [x - 0.8, roof, 6.6], [x + 0.8, roof + 0.4, 8], BK, `${GM}: where the slack end is made fast`, 'operator'); }
  // the gate's guides, a channel each side before the shell, up as far as the gate goes: over the roof held by an angle across their heads and a brace each down to the crosshead
  for (const [x, s] of [[w0, -1], [w1, 1]] as const) { const a = x + s * 0.25, b = x + s * 4.2, GD = 'a guide of the gate, a bent channel', gt = CAR5.guide; box(Q, [b - s * 0.12, -1, 0.45], [b, gt, 2.95], BK, GD, 'header'); for (const [d, lo, hi] of [[0.33, -1, gt], [2.95, head, roof + 2.2], [2.95, roof + 7.8, gt]]) box(Q, [a, lo, d], [b, hi, d + 0.12], BK, GD, 'header'); box(Q, [a, head + 0.4, 3.07], [b, head + 3.4, 3.125], BK, 'the guide\'s bracket on the cab\'s front', 'header');
    const xb = x + s * 2.2, y0 = 113.6, d0 = rail - 4.6, L = Math.hypot(156 - y0, d0 - 3.07), uy = (156 - y0) / L, ud = (3.07 - d0) / L; Q.prism([i(xb), i(y0), i(d0)], [1, 0, 0], [0, -ud, uy], [0, uy, ud], [[-i(1), -i(0.1)], [i(1), -i(0.1)], [i(1), i(0.1)], [-i(1), i(0.1)]], -i(0.5), i(L + 0.5), BK, 'a brace of the gate\'s guide, from the crosshead', 'header', [[0, ud, -uy, 0], [0, -uy, -ud, i(d0 - 3.07)]]); }
  box(Q, [w0 - 4.2, CAR5.guide - 2, 3.07], [w1 + 4.2, CAR5.guide, 3.3], BK, 'the angle across the heads of the gate\'s guides', 'header'); box(Q, [w0 - 4.2, CAR5.guide - 0.25, 3.3], [w1 + 4.2, CAR5.guide, 5.1], BK, 'the angle across the heads of the gate\'s guides', 'header');
  for (const x of [w0 + 0.12, w1 - 0.12]) for (const y of [12, 40]) Q.turn([i(x), i(y), i(5.4)], 'z', x < 0 ? [[-i(0.12), i(0.6)], [0, i(0.55)]] : [[0, i(0.55)], [i(0.12), i(0.6)]], BK, 'a photocell of the gate\'s light ray, in the jamb', 'ray');
  box(Q, [-52, roof, 62], [-44, roof + 7, 70], 'galv_deck', 'the car\'s junction box', 'box'); Q.turn([-i(48), i(roof + 0.68), i(62)], 'd', [[-i(32.4), i(0.55)], [0, i(0.55)]], 'galv_deck', 'its conduit, to the fan', 'box'); Q.turn([-i(38), i(roof + 0.68), i(fd + 5.05)], 'z', [[-i(10.55), i(0.55)], [i(7.4), i(0.55)]], 'galv_deck', 'its conduit, to the fan', 'box');
  { const so: V3 = [O[0] + i(24), O[1] + i(cy1), O[2] - i(rail + 3.4)], tk = new Kit(w, { o: so, z: [-1, 0, 0], y: UP, d: [0, 0, 1] }, 'Freight Elevator 5\'s car: the station on its roof, as F.E. 50\'s', `${T}:top`), NO: V3 = [0, 0, -1], flat = new Kit(w, { ...tk.f, o: tk.at(0, 0, -i(0.02)), d: [0, 0, -1] }, tk.src, tk.tag);
    const say = (s: string, x: number, y: number, h: number) => letter(flat, s, i(x), i(y), i(h), i(0.02), 'enamel', 'the roof station: its letters', 'station', false, false, true), ctl = (id: string, label: string, x: number, y: number, u: number, r: number, n: number, more: Partial<Control> = {}) => controls.push({ id, label, at: tk.at(i(x), i(y), -i(u)), out: NO, r: i(r), parts: w.solids.slice(n), ...more });
    box(tk, [-6, 0, 0.1], [6, 9, 3.6], BK, 'the inspection station on the crosshead: its box', 'station'); box(tk, [-5.85, 0.15, 0], [5.85, 8.85, 0.1], BK, 'its cover', 'station'); say('CAR TOP INSPECTION', 0, 7.9, 0.5);
    tk.turn([-i(3.7), i(4), 0], 'd', [[-i(0.14), i(0.42)], [0, i(0.5)]], SS, 'the roof station\'s switch: its nut', 'station'); let n = w.solids.length; box(tk, [-3.83, 3.95, -1], [-3.57, 4.5, -0.14], SS, 'the roof station\'s switch', 'station'); ctl('tinsp', 'inspection from the roof', -3.7, 4, 0.5, 1.2, n); say('INSP', -3.7, 2.75, 0.34); say('NORMAL', -3.7, 5.1, 0.34);
    n = w.solids.length; tk.turn([-i(3.7), i(6.6), 0], 'd', [[-i(0.3), i(0.24)], [-i(0.1), i(0.34)], [0, i(0.34)]], 'lens_milk', 'the roof station\'s lamp: it has the car', 'tlamp'); glow.tlamp = w.solids.slice(n);
    for (const [id, name, y] of [['tup', 'UP', 5.4], ['tdown', 'DOWN', 2.6]] as const) { tk.turn([0, i(y), 0], 'd', [[-i(0.25), i(0.82)], [0, i(0.86)]], SS, `the roof station's ${name}: its ring`, 'station'); n = w.solids.length; tk.turn([0, i(y), 0], 'd', [[-i(0.62), i(0.52)], [-i(0.52), i(0.64)], [-i(0.25), i(0.64)]], id === 'tup' ? 'enamel' : 'casing_cream', `the roof station's ${name} button`, 'station'); ctl(id, name, 0, y, 0.6, 1, n, { way: 0.25 }); say(name, 0, y + 1, 0.34); }
    n = pushPull(w, tk, 3.7, 4, 'the roof station\'s STOP', 'station'); ctl('tstop', 'STOP', 3.7, 4, 1, 1.4, n, { way: 0.4 }); }

  // ---------------------------------------------------------------- under the car: the alarm bell; the travelling cable, from its hanger down in a loop and up the shaft's north wall
  const U = kit(`${AS}: under it`, 'under'); U.turn([-i(24), i(fy), i(8)], 'y', [[-i(2.4), i(3)], [-i(0.4), i(3)], [0, i(1.2)]], 'sign_red', 'the alarm bell under the car', 'bell');
  const TC = 'the travelling cable', rl = 8.2, yl = -62, r = 0.6, N = 18, xc = 20, db = 94.8 - 2 * rl, along = (d: number, a: number, b: number, tag: string) => U.turn([i(xc), 0, i(d)], 'y', [[i(a), i(r)], [i(b), i(r)]], RUB, TC, tag);
  along(94.8, yl, topY - 4, 'cablea'); along(db, yl, fy - 0.9, 'cableb'); box(U, [xc - 1, fy - 0.9, db - 1], [xc + 1, fy, db + 1], BK, 'the travelling cable\'s hanger', 'hanger');
  { const be = Math.PI / N / 2, far = (rl + r) * Math.tan(be), oct = Array.from({ length: 12 }, (_, j): P2 => [i(r) * Math.cos(Math.PI * j / 6), i(r) * Math.sin(Math.PI * j / 6)]);
    for (let k = 0; k <= N; k++) { const m = 2 * be * k, A: V3 = [0, -Math.sin(m), Math.cos(m)], Lg: V3 = [0, -Math.cos(m), -Math.sin(m)], cut = (s: number): [number, number, number, number] => [-Math.sin(be), 0, s * Math.cos(be), i(rl) * Math.sin(be)]; U.prism([i(xc), i(yl) + A[1] * i(rl), i((94.8 + db) / 2) + A[2] * i(rl)], A, [1, 0, 0], Lg, oct, k ? -i(far) : 0, k < N ? i(far) : 0, RUB, TC, 'cableloop', [...(k ? [cut(-1)] : []), ...(k < N ? [cut(1)] : [])]); } }

  // ---------------------------------------------------------------- the stations, in F.E. 50's style: the operating panel is the west wall's first panel, the rest stands on the return beside the opening
  const m = PD / 2; stations(w, O, controls, { cab, tel, fp }, glow, { T, src: 'Freight Elevator 5\'s operating panel, in the style of F.E. 50\'s (the user, 2026-12-31)', src2: 'Freight Elevator 5\'s firemen\'s panel and service cabinet, as F.E. 50\'s (the user, 2026-12-31)', car: 'CAR FE5', in: IN, front, p4: PD, floors: [{ n: 'B3', x: m, y: 55, r: 0.85, h: 0.62 }, { n: 'B2', x: m, y: 59.4, r: 0.85, h: 0.62 }, { n: 'B1', x: m, y: 63.8, r: 0.85, h: 0.62 }], low: 48.6 });
  return { controls, glow };
}

/** the gate, on a workbench whose origin is the car's frame.  After the stills of B1 (v2.22.11): one leaf that goes up whole, yellow: its top rail 6'-0" over the floor, a low rail at 2'-2", five uprights 2'-6" apart, and a close
 *  wire mesh (the man's dark coat and the boxes' shadows are dotted by it); it stands shut while the doors part half way: they go first, the gate after them */
export const GATE5 = { top: 72, mid: 26, up: 95.8 };
export function gate(wb: World) {
  const K = new Kit(wb, { o: [0, 0, 0], z: [1, 0, 0], y: UP, d: [0, 0, -1] }, 'Freight Elevator 5\'s car: its gate (the stills of B1: yellow, one leaf, its rails, uprights and mesh; its make ASSUMED)', `${T}:gate`), { w0, w1 } = CAR5, box = (a: V3, b: V3, mat: string, what: string, tag: string) => K.box(i(a[0]), i(a[1]), i(a[2]), i(b[0]), i(b[1]), i(b[2]), mat, what, tag);
  const y0 = 1.6, y1 = GATE5.top, d0 = 0.85, d1 = d0 + 1.1, a = w0 - 2.2, b = w1 + 2.2, h = 0.62, X = Array.from({ length: 5 }, (_, k) => w0 + 1.4 + (w1 - w0 - 2.8) * k / 4), Y = [y0 + h, GATE5.mid, y1 - h], GT = 'the gate';
  K.collide = true; for (const y of Y) box([y === Y[1] ? X[0] : a, y - h, d0], [y === Y[1] ? X[4] : b, y + h, d1], YE, `${GT}: a rail, 1 1/4" steel tube`, 'frame'); K.collide = false; for (const x of X) for (const [p, q] of [[Y[0], Y[1]], [Y[1], Y[2]]]) box([x - h, p + h, d0], [x + h, q - h, d1], YE, `${GT}: an upright, 1 1/4" steel tube`, 'frame');
  // the mesh: 2", of thin wire, woven: its two ways one behind the other, in every field of the frame (v2.22.12, the stills once more: the boxes, the cart and the man are seen through it almost as if nothing were there, and only what is dark is dotted, every 2" to 2 1/2")
  const wd = (d0 + d1) / 2, t = 0.035; for (let k = 0; k < 4; k++) for (const [p, q] of [[Y[0] + h, Y[1] - h], [Y[1] + h, Y[2] - h]]) {
    const x0 = X[k] + h, x1 = X[k + 1] - h, nx = Math.round((x1 - x0) / 2), ny = Math.round((q - p) / 2), MS = `${GT}: its mesh, 2" of 1/14" wire`;
    for (let j = 1; j < nx; j++) { const x = x0 + (x1 - x0) * j / nx; box([x - t, p, wd], [x + t, q, wd + 2 * t], YE, MS, 'mesh'); } for (let j = 1; j < ny; j++) { const y = p + (q - p) * j / ny; box([x0, y - t, wd - 2 * t], [x1, y + t, wd], YE, MS, 'mesh'); } }
  for (const [x, s] of [[a, -1], [b, 1]] as const) { box([x - s * 1.3, Y[0] + h, d0], [x - s * 0.1, Y[2] - h, d1], YE, `${GT}: its stile in the guide`, 'frame'); for (const y of [y0 + 4, y1 - 4]) K.turn([i(x), i(y), i((d0 + d1) / 2)], 'z', s < 0 ? [[-i(0.9), i(0.62)], [-i(0.1), i(0.62)]] : [[i(0.1), i(0.62)], [i(0.9), i(0.62)]], RUB, `${GT}: a roller in its guide`, 'frame'); }
  box([w0 + 0.3, 0.7, d0 + 0.15], [w1 - 0.3, 1.6, d1 - 0.15], RUB, 'the gate\'s safety edge', 'shoe');
}
