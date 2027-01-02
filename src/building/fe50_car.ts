// TOWER A: freight elevator 50's car, standing at B6 (v2.16.0).
//   Cab: A-AB-224 (plan, reflected ceiling, elevations G, H, J), A-AB-223 (sections J - N, freight), A-AB-222 (general notes: stainless steel #4 finish), A-AB-225 rev 1 (the read-out floor indicator).
//   Car: L-A-14 rev 3: 6000 lb at 1200 feet a minute; platform 8'-0" x 8'-3", 9" to each side wall, 1 1/4" running clearance to the sill, 1'-5 3/4" behind; 10'-4" under the crosshead, 12" deep.
//   Its controls: its own photographs in Manual No. 20 (figures 2.43, 2.44): the car operating panel is the west wall's first panel, the firemen's panel, the service cabinet and the telephone
//   are on the front wall beside it; measured there by the 4" handrail and the handset.
//   ASSUMED (on no sheet at hand): the finishes (A-AB-224 note 1: "see specification"), the sling, the platform's frame, the door operator, ropes and cables, the governor.
//   All in inches in a frame of its own: x east from the entrance's middle, y up from the finished floor, d north from the platform's front edge.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { Solid, World } from '../world/world';
import type { Control } from '../gen/lift';
import type { P2 } from '../gen/plate';
import { Kit } from '../gen/kit';
import { letter } from '../gen/lettering';
import { plug } from '../gen/hardware';
import { barrelNormal } from '../gen/mep';
import { tension } from './shuttle_pits';
import { handset, phoneBase, phoneCord, REST } from '../gen/phone';

const i = (v: number) => v / 12, UP: V3 = [0, 1, 0];
const SS = 'satin_chrome', BK = 'black_paint', ST = 'steel', LAM = 'cab_panel', RUB = 'rubber';
/** the car's own levels and lines, inches */
export const CAR = {
  half: 48, deep: 99, shell: 46, in: 44.5, front: 7.625, back: 95.5, door: 27, head: 90, ceil: 102.125, roof: 104.625, floor: 1.375,
  /** the rails' line behind the platform's front (L-A-2, N 101'-3 3/4": v2.20.18, fe50.ts) */
  rail: (101 + 3.75 / 12 - (97 + 1 / 12 + 2.25 / 12)) * 12,
  /** its foot, under the safety plank */
  foot: -17.5,
};
/** the panels' first width on a side wall: 7'-3 7/8" in four (A-AB-224) */
const P4 = (CAR.back - CAR.front) / 4, X4 = (2 * CAR.in) / 4;


export function buildCar(w: World, o: { x: number; front: number; top: number; pit: number; comp: [number, number] }): { controls: Control[]; glow: Record<string, Solid[]> } {
  const O: V3 = [o.x, yOf(242), o.front], f = { o: O, z: [1, 0, 0] as V3, y: UP, d: [0, 0, -1] as V3 }, controls: Control[] = [];
  const kit = (src: string, tag: string) => new Kit(w, f, src, `elev:fe50:car:${tag}`);
  const box = (K: Kit, a: V3, b: V3, mat: string, what: string, tag: string) => K.box(i(a[0]), i(a[1]), i(a[2]), i(b[0]), i(b[1]), i(b[2]), mat, what, tag);
  const { half, deep, shell, front, back, door, head, ceil, roof, floor, rail } = CAR, IN = CAR.in;

  // ---------------------------------------------------------------- the platform: its finish, the underlayment, the steel, its frame of channels (A-AB-223 K; the frame ASSUMED)
  const P = kit('A-AB-223 K, A-AB-224; L-A-14 rev 3', 'platform'); P.collide = true;
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {   // the floor's joints: four spaces of 7'-5" by four of 7'-3 7/8"
    const x0 = -IN + a * X4 + (a ? 0.04 : 0), x1 = -IN + (a + 1) * X4 - (a < 3 ? 0.04 : 0), d0 = front + b * P4 + (b ? 0.04 : 0), d1 = front + (b + 1) * P4 - (b < 3 ? 0.04 : 0);
    box(P, [x0, -0.25, d0], [x1, 0, d1], RUB, 'the floor\'s finish, joints as drawn (its kind ASSUMED: rubber sheet)', 'floor');
  }
  box(P, [-IN, -1.125, front], [IN, -0.25, back], 'plywood', 'the underlayment', 'under');
  // (v2.20.7, the user: "should the interior aluminum plate of the elevator door threshold be grooved like the outer one": A-AB-223 K says "al. threshold" and draws no profile, A-AB-240 draws the landing's saddle ribbed: the same extrusion ASSUMED:
  //  ribs 0.4" wide, 0.65" from one to the next, the leaves' gibs in a deeper groove)
  { const TH = 'the aluminum threshold'; for (const [a, b] of [[0, 1.5], [1.95, front]]) box(P, [-door, -1.125, a], [door, -0.125, b], 'aluminum', TH, 'sill'); box(P, [-door, -1.125, 1.5], [door, -0.4, 1.95], 'aluminum', `${TH}, the groove the leaves run in`, 'sill');
    for (const [a, b] of [[0, 0.45], [0.7, 1.5], ...Array.from({ length: 8 }, (_, k) => [1.95 + 0.65 * k, 2.35 + 0.65 * k]), [7.15, front]]) box(P, [-door, -0.125, a], [door, 0, b], 'aluminum', `${TH}: its ribs`, 'sill'); } P.collide = false;
  box(P, [-half, -floor, 0], [half, -1.125, deep], ST, 'the platform\'s plate, 1/4"', 'plate');
  const chan = (x0: number, x1: number, d0: number, d1: number, what: string) => {   // a 6" channel laid along x or d, its web on the first line given
    const y0 = -floor - 6, y1 = -floor;
    box(P, [x0, y0, d0], [x1, y1, d1], BK, what, 'frame');
  };
  const PF = 'the platform\'s frame, 6" channels (ASSUMED)';
  for (const s of [-1, 1]) { chan(Math.min(s * half, s * (half - 0.25)), Math.max(s * half, s * (half - 0.25)), 0, deep, PF); for (const y of [-floor - 6, -floor - 0.375]) box(P, [s * (half - 2), y, 0.25], [s * (half - 0.25), y + 0.375, deep - 0.25], BK, PF, 'frame'); }
  for (const [a, b] of [[0, 0.25], [deep - 0.25, deep]]) chan(-half + 2, half - 2, a, b, PF);
  for (const d of [22, 42, 76, 87]) { box(P, [-half + 2, -floor - 5, d], [half - 2, -floor, d + 0.25], BK, PF, 'frame'); box(P, [-half + 2, -floor - 5, d + 0.25], [half - 2, -floor - 4.7, d + 1.8], BK, PF, 'frame'); }
  box(P, [-door - 3, -floor - 14, -0.075], [door + 3, -0.6, 0], 'galv_deck', 'the toe guard under the sill (its depth ASSUMED)', 'apron');

  // ---------------------------------------------------------------- the sling: a stile each side, the crosshead over the cab, the safety plank under the platform (L-A-14: 10'-4" clear, 12" deep)
  const S = kit('L-A-14 rev 3: 10\'-4" under the crosshead, 12" deep; its sections ASSUMED', 'sling'), cy0 = 124 - floor, cy1 = cy0 + 12, plank = CAR.foot;
  for (const s of [-1, 1]) {
    const a = s * 48.1, b = s * 48.4;
    box(S, [a, plank, rail - 4], [b, cy1, rail + 4], BK, 'a stile, an 8" channel', 'stile');
    for (const e of [-1, 1]) box(S, [b, plank, rail + e * 4], [s * 50.4, cy1, rail + e * 3.65], BK, 'a stile, an 8" channel', 'stile');
    // the brace rods, from the stile down to the platform's corners
    for (const e of [-1, 1]) {
      const d1 = e < 0 ? 5 : deep - 5, y0 = 0.4, y1 = 66, d0 = rail + e * 2.6, L = Math.hypot(d1 - d0, y1 - y0), u: V3 = [0, (y0 - y1) / L, (d1 - d0) / L];
      S.prism([i(s * 47.55), i(y1), i(d0)], [1, 0, 0], [0, -u[2], u[1]], u, Array.from({ length: 8 }, (_, k): P2 => [i(0.32) * Math.cos(Math.PI * (k + 0.5) / 4), i(0.32) * Math.sin(Math.PI * (k + 0.5) / 4)]), i(2.6), i(L - 1.4), ST, 'a brace rod to the platform\'s corner', 'rod');
      box(S, [s * 47.15, y1 - 1.4, d0 - 1.2], [s * 48.1, y1 + 1.6, d0 + 1.2], BK, 'a brace rod\'s bracket on the stile', 'stile');
      box(S, [s * 47, -1.125, d1 - 1.5], [s * 48, 0.9, d1 + 1.5], BK, 'a brace rod\'s foot on the platform', 'stile');
    }
    // the guide shoes: three rollers a rail, on a bracket at the crosshead and one under the plank
    for (const [yy, up] of [[cy1, 1], [plank, -1]] as const) {
      const y0 = yy, y1 = yy + up * 0.5, yc = yy + up * 3.2; box(S, [s * 44.5, y0, rail - 5], [s * 50.4, y1, rail + 5], BK, 'a guide shoe\'s base', 'shoe');
      box(S, [s * 46.4, y1, rail - 0.75], [s * 47, yy + up * 5, rail + 0.75], BK, 'a guide shoe\'s post', 'shoe');
      S.turn([i(s * 48.95), i(yc), i(rail)], 'd', [[-i(0.55), i(1.5)], [i(0.55), i(1.5)]], RUB, 'a guide shoe\'s roller on the rail\'s nose', 'shoe');
      box(S, [s * 47, yc - 0.35, rail + 0.6], [s * 49.3, yc + 0.35, rail + 0.75], BK, 'a guide shoe\'s arm', 'shoe');
      for (const e of [-1, 1]) {
        S.turn([i(s * 51.6), i(yc), i(rail + e * 2.02)], 'z', [[-i(0.55), i(1.5)], [i(0.55), i(1.5)]], RUB, 'a guide shoe\'s roller on the rail\'s side', 'shoe');
        box(S, [s * 48.6, y1, rail + e * 3.7], [s * 50.4, yy + up * 4, rail + e * 4], BK, 'a guide shoe\'s post', 'shoe');
        box(S, [s * 50.4, yc - 0.35, rail + e * 3.55], [s * 52.2, yc + 0.35, rail + e * 3.85], BK, 'a guide shoe\'s arm', 'shoe');
      }
    }
    // the safety: a jaw each side of the rail's nose, in its housing on the plank's end
    for (const e of [-1, 1]) box(S, [s * 50.5, plank + 0.5, rail + e * 0.85], [s * 52.4, plank + 7, rail + e * 2.6], BK, 'the safety: a jaw beside the rail', 'safety');
    for (const e of [-1, 1]) box(S, [s * 48.4, plank + 7.1, rail + e * 0.7], [s * 52.4, plank + 7.7, rail + e * 3], BK, 'the safety: its housing', 'safety');
  }
  for (const e of [-1, 1]) {   // the crosshead and the plank, each two channels back to back
    const d0 = rail + e * 3.2, d1 = rail + e * 3.55, d2 = rail + e * 3.65;
    box(S, [-48.1, cy0, d0], [48.1, cy1, d1], BK, 'the crosshead, two 12" channels', 'crosshead');
    for (const y of [cy0, cy1 - 0.5]) box(S, [-48.1, y, d1], [48.1, y + 0.5, d1 + e * 2.7], BK, 'the crosshead, two 12" channels', 'crosshead');
    box(S, [-48.1, plank, d0], [48.1, -floor - 6.1, d1], BK, 'the safety plank, two channels', 'plank'); box(S, [-48.1, plank, d1], [48.1, plank + 0.45, d1 + e * 2.4], BK, 'the safety plank, two channels', 'plank'); void d2;
  }
  box(S, [-7, plank - 1, rail - 6.2], [7, plank, rail + 6.2], BK, 'the plate that meets the buffer', 'plank');
  // the hitch: eight ropes of 5/8", each with its socket and its spring under a plate in the crosshead
  const H = kit('Manual No. 20, figure 1.13 (the ropes straight up to the machine); eight of 5/8" ASSUMED', 'hitch'), hx = [-7.5, -2.5, 2.5, 7.5], topY = (o.top - O[1]) * 12;
  box(H, [-11, cy0 + 7, rail - 3.2], [11, cy0 + 8, rail + 3.2], BK, 'the hitch plate in the crosshead', 'plate');
  for (const x of hx) for (const e of [-1.6, 1.6]) {
    const T = (st: P2[], mat: string, what: string, tag: string) => H.turn([i(x), 0, i(rail + e)], 'y', st.map(([a, r]): P2 => [i(a), i(r)]), mat, what, tag);
    T([[cy0 + 0.6, 0.55], [cy0 + 1.1, 0.55]], ST, 'a rope\'s nut under its spring', 'socket'); T([[cy0 + 1.1, 0.9], [cy0 + 1.4, 0.9]], ST, 'a spring\'s washer', 'socket');
    for (let k = 0; k < 7; k++) T([[cy0 + 1.4 + k * 0.8, 0.85], [cy0 + 1.4 + k * 0.8 + 0.42, 0.85]], BK, 'a rope\'s spring', 'socket');
    T([[cy0 + 8, 0.45], [cy0 + 10, 0.45], [cy0 + 14.5, 0.8], [cy0 + 15, 0.5]], ST, 'a rope\'s socket', 'socket'); T([[cy0 + 15, 0.3125], [topY, 0.3125]], ST, 'a hoist rope, 5/8", up to the machine at the 110th floor', 'rope');
  }

  // ---------------------------------------------------------------- the cab's shell: 14 gauge steel stiffened by 1" x 1" x 1/8" angles a foot apart (A-AB-223 K, N)
  const C = kit('A-AB-223 K, L, M, N; A-AB-224', 'shell'); C.collide = true; const g = 0.1, cs = 'the cab\'s steel shell', ca = 'an angle 1 x 1 x 1/8 that stiffens the shell, 1\'-0" apart';
  for (const s of [-1, 1]) box(C, [s * shell, -1.125, 3.125], [s * (shell + g), roof - 0.125, 97 + g], BK, cs, 'wall');
  box(C, [-shell, -1.125, 97], [shell, roof - 0.125, 97 + g], BK, cs, 'wall');
  for (const s of [-1, 1]) box(C, [s * (door + 0.12), -1.125, 3.125], [s * shell, roof - 0.125, 3.125 + g], BK, 'the cab\'s steel shell, its front', 'wall');
  box(C, [-door - 0.12, head + 0.12, 3.125], [door + 0.12, roof - 0.125, 3.125 + g], BK, 'the cab\'s steel shell, its front', 'wall');
  // (v2.19.1: open under the emergency exit's cover, the opening lined down to the ceiling)
  const HO = { x: X4 + 0.2, d0: back - 23.55, d1: 95.6 }, RF = 'the cab\'s steel roof';
  box(C, [-shell - 1.3, roof - 0.125, 2], [shell + 1.3, roof, HO.d0], BK, RF, 'roof'); box(C, [-shell - 1.3, roof - 0.125, HO.d1], [shell + 1.3, roof, 98.3], BK, RF, 'roof'); for (const s of [-1, 1]) box(C, [s * HO.x, roof - 0.125, HO.d0], [s * (shell + 1.3), roof, HO.d1], BK, RF, 'roof');
  C.collide = false; const HL = 'the emergency exit\'s opening, lined'; for (const s of [-1, 1]) box(C, [s * HO.x, ceil + 1, HO.d0], [s * (HO.x + 0.1), roof - 0.125, HO.d1], BK, HL, 'roof'); for (const [a, c] of [[HO.d0 - 0.1, HO.d0], [HO.d1, HO.d1 + 0.1]]) box(C, [-HO.x - 0.1, ceil + 1, a], [HO.x + 0.1, roof - 0.125, c], BK, HL, 'roof');
  for (let y = 11; y < 100; y += 12) {
    for (const s of [-1, 1]) for (const [a, b] of [[4, rail - 4.3], [rail + 4.3, 97]]) { box(C, [s * (shell + g), y, a], [s * (shell + g + 0.125), y + 1, b], BK, ca, 'angle'); box(C, [s * (shell + g + 0.125), y, a], [s * (shell + 0.98), y + 0.125, b], BK, ca, 'angle'); }
    box(C, [-shell, y, 97 + g], [shell, y + 1, 97 + g + 0.125], BK, ca, 'angle'); box(C, [-shell, y, 97 + g + 0.125], [shell, y + 0.125, 98], BK, ca, 'angle');
  }

  // ---------------------------------------------------------------- the walls inside: four removable panels a side, 1/2", edged in stainless steel, a 1/4" joint; base, bumper rail, handrail
  const W = kit('A-AB-224 elevations G, H, J; A-AB-223 K, N', 'wall'), y0 = 6, y1 = 93.85, PN = 'a removable panel (its finish ASSUMED: a light plastic laminate on 1/2" board)', ED = 'a panel\'s stainless steel edge, 1/8"', J = 'the 1/4" joint between two panels';
  /** a panel in a wall: `at(u, v, t)`: u along the wall, v up, t from its face outwards */
  const panel = (at: (u: number, v: number, t: number) => V3, u0: number, u1: number) => {
    box(W, at(u0 + 0.125, y0, 0), at(u1 - 0.125, y1, 0.6), LAM, PN, 'panel');
    for (const [a, b] of [[u0, u0 + 0.125], [u1 - 0.125, u1]]) box(W, at(a, y0, 0), at(b, y1, 0.6), SS, ED, 'edge');
  };
  const side = (s: number) => (u: number, v: number, t: number): V3 => [s * (IN + t), v, u], rear = (u: number, v: number, t: number): V3 => [u, v, back + t];
  for (const s of [-1, 1]) for (let k = s < 0 ? 1 : 0; k < 4; k++) panel(side(s), front + k * P4 + (k ? 0.125 : 0), front + (k + 1) * P4 - 0.125);
  for (let k = 0; k < 4; k++) panel(rear, -IN + k * X4 + 0.125, -IN + (k + 1) * X4 - 0.125);
  for (const s of [-1, 1]) for (let k = s < 0 ? 1 : 1; k < 4; k++) box(W, side(s)(front + k * P4 - 0.125, y0, 0.45), side(s)(front + k * P4 + 0.125, y1, 0.6), BK, J, 'joint');
  for (let k = 1; k < 4; k++) box(W, rear(-IN + k * X4 - 0.125, y0, 0.45), rear(-IN + k * X4 + 0.125, y1, 0.6), BK, J, 'joint');
  for (const s of [-1, 1]) box(W, side(s)(front, 0, 0), side(s)(back, y0, 0.12), SS, 'the stainless steel base, 6"', 'base');
  box(W, rear(-IN, 0, 0), rear(IN, y0, 0.12), SS, 'the stainless steel base, 6"', 'base');
  // rails: 4" x 3/8", 1 1/4" off the panels on brackets at the joints; the handrail's middle 3'-5" over the floor, the bumper's 8"
  W.collide = true;
  for (const [y, what] of [[8, 'the stainless steel bumper rail, 4" x 3/8"'], [41, 'the stainless steel handrail, 4" x 3/8"']] as const) {
    const west0 = y > 20 ? front + P4 + 1.5 : front + 0.6, off = 1.25, th = 0.375, br = `${what}: a bracket`;
    for (const s of [-1, 1]) box(W, side(s)(s < 0 ? west0 : front + 0.6, y - 2, -off), side(s)(back - off - th - 0.05, y + 2, -off - th), SS, what, 'rail');
    box(W, rear(-IN + 0.25, y - 2, -off), rear(IN - 0.25, y + 2, -off - th), SS, what, 'rail');
    W.collide = false;
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const u = k ? front + k * P4 + 1.2 : s < 0 ? NaN : front + 2; if (Number.isNaN(u) || (s < 0 && k === 1 && y > 20 ? false : u < (s < 0 ? west0 : 0))) continue; for (const e of [-1, 1]) box(W, side(s)(u + (k === 1 && s < 0 && y > 20 ? 1 : 0), y + e * 1 - 0.0625, 0), side(s)(u + 1 + (k === 1 && s < 0 && y > 20 ? 1 : 0), y + e * 1 + 0.0625, -off), SS, br, 'bracket'); }
    for (const u of [-X4, 0, X4]) for (const e of [-1, 1]) box(W, rear(u + 0.6, y + e * 1 - 0.0625, 0), rear(u + 1.6, y + e * 1 + 0.0625, -off), SS, br, 'bracket');
    if (y > 20) box(W, side(-1)(west0 - 0.375, y - 2, 0), side(-1)(west0, y + 2, -off - th), SS, 'the handrail\'s end, bent back to the wall (Manual No. 20, figure 2.43)', 'rail');
    W.collide = true;
  }

  // ---------------------------------------------------------------- the front: stainless panels, jambs, head and transom
  const F = kit('A-AB-224 elevation G, A-AB-223 K', 'front'); F.collide = true; const t = 0.12;
  box(F, [door, 0, front - t], [shell, ceil, front], SS, 'the front\'s stainless steel panel, east', 'panel');
  // (west: in strips round the service cabinet and the telephone's box)
  const cab = { x: -35.5, w: 6.4, y0: 37.6, y1: 55.6 }, tel = { w: 9.6, y0: 22, y1: 35 }, fp = { w: 9.4, y0: 59.6, y1: 76.6 }, glow: Record<string, Solid[]> = {};   // (fp: what the firemen's panel covers: v2.19.13)
  const c0 = cab.x - cab.w / 2, c1 = cab.x + cab.w / 2, t0 = cab.x - tel.w / 2, t1 = cab.x + tel.w / 2, WP = 'the front\'s stainless steel panel, west';
  for (const [a, b, c, e] of [[-shell, 0, -door, tel.y0], [-shell, tel.y0, t0, tel.y1], [t1, tel.y0, -door, tel.y1], [-shell, tel.y1, -door, cab.y0], [-shell, cab.y0, c0, cab.y1], [c1, cab.y0, -door, cab.y1], [-shell, cab.y1, -door, fp.y0], [-shell, fp.y0, cab.x - fp.w / 2, fp.y1], [cab.x + fp.w / 2, fp.y0, -door, fp.y1], [-shell, fp.y1, -door, ceil]]) box(F, [a, b, front - t], [c, e, front], SS, WP, 'panel');
  for (const s of [-1, 1]) box(F, [s * door, 0, 3.125], [s * (door + t), head, front - t], SS, 'a stainless steel jamb, 4 1/2" deep', 'jamb');
  box(F, [-door, head, 3.125], [door, head + t, front - t], SS, 'the head\'s stainless steel soffit', 'jamb'); box(F, [-door, head, front - t], [door, ceil, front], SS, 'the stainless steel transom', 'panel');
  F.collide = false;
  // the read-out (v2.20.7, the user, with two photographs of cars at 56 and 100: "the elevator upgrades that brought the red segmented displays also got rid of the interior up/down arrow lanterns and were implemented into the segmented display"):
  // one black window flush in the transom, a thin bright line round it, the arrow of the car's way at its left, the figures leaning a little, all in red.  Measured on the photographs by the door's leaves: some 11 1/2" x 3 7/8"; till then A-AB-225
  // rev 1's plate of 1968 with its two jewels
  const RW = 5.75, RH = 1.95, R = new Kit(w, { o: [O[0], O[1] + i(96.8), O[2] - i(front)], z: [-1, 0, 0], y: UP, d: [0, 0, 1] }, 'the user, 2026-12-29 (photographs of the cars\' floor displays); its size measured on them', 'elev:fe50:car:readout');
  for (const [x0, y0, x1, y1] of [[-RW, RH - 0.06, RW, RH], [-RW, -RH, RW, -RH + 0.06], [-RW, -RH + 0.06, -RW + 0.06, RH - 0.06], [RW - 0.06, -RH + 0.06, RW, RH - 0.06]]) R.box(i(x0), i(y0), -i(READ.line), i(x1), i(y1), 0, SS, 'the line round its window', 'plate');
  R.box(-i(RW - 0.06), -i(RH - 0.06), -i(READ.window), i(RW - 0.06), i(RH - 0.06), 0, BK, 'the read-out\'s window', 'window'); figures(w, R, 1.95, 0, 1.2, 0.58, 2.05, 0.115, READ.bars, glow, 0.16);   // (v2.20.13, the user: "upper elevator floor display is tweaking": the bars stood 0.02" before the window and the two flickered through each other)

  for (const s of [1, -1]) {   // the arrow: a shaft and a head of two strokes, up and down in one place: the same bars but for the head's, so that only the lit ones are seen
    const o1 = -i(READ.bars + (s > 0 ? 0 : 0.1)), o0 = o1 - i(0.01), A = 'the arrow of the car\'s way in its read-out', x = i(-4.1), piece = (P: P2[]) => R.prism([x, 0, 0], [1, 0, 0], UP, [0, 0, 1], (s > 0 ? P : P.map(([a, b]): P2 => [a, -b]).reverse()).map(([a, b]): P2 => [i(a), i(b)]), o0, o1, 'lens_amber', A, s > 0 ? 'up' : 'down');
    piece([[-0.085, -1.15], [0.085, -1.15], [0.085, 0.95], [-0.085, 0.95]]); piece([[0, 1.32], [-0.7, 0.46], [-0.57, 0.34], [0, 1.06]]); piece([[0, 1.32], [0, 1.06], [0.57, 0.34], [0.7, 0.46]]);
  }

  // ---------------------------------------------------------------- the ceiling: 4 x 4 panels on furring, the hinged emergency exit over the back, the 1 1/2" slot of the exhaust air; the light trough
  const E = kit('A-AB-224 reflected ceiling plan, A-AB-223 K, M', 'ceiling'), CE = 'a ceiling panel, 1", joints as drawn (its finish ASSUMED: white)';
  const hatch = { x: X4, d0: back - 23.2, d1: back };
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
    const mid = a === 1 || a === 2, x0 = a ? -IN + a * X4 + 0.05 : -shell, x1 = a < 3 ? -IN + (a + 1) * X4 - 0.05 : shell, d0 = front + b * P4 + (b ? 0.05 : 0); let d1 = b < 3 ? front + (b + 1) * P4 - 0.05 : back;
    if (mid && b === 3) continue; if (mid && b === 2) d1 = hatch.d0 - 0.3; box(E, [x0, ceil, d0], [x1, ceil + 1, d1], 'enamel', CE, 'panel');
  }
  // (v2.19.1: the ceiling's panel and the roof's cover are one piece, hinged at the back on the roof; it swings up onto the roof)
  const lid0 = w.solids.length, lid: import('../world/world').Solid[] = []; for (const s of [-1, 1]) { box(E, [s * 0.05, ceil, hatch.d0 + 0.2], [s * (hatch.x - 0.34), ceil + 1, hatch.d1 - 0.04], 'enamel', 'the hinged emergency exit\'s panel', 'hatch'); for (const d of [hatch.d0 + 3, hatch.d1 - 3]) box(E, [s * 17, ceil + 1, d - 0.5], [s * 18, roof, d + 0.5], BK, 'what holds the exit\'s panel under its cover', 'hatch'); }
  lid.push(...w.solids.slice(lid0));
  for (const s of [-1, 1]) box(E, [s * (hatch.x - 0.3), ceil - 0.08, hatch.d0 - 0.25], [s * (hatch.x - 0.05), ceil + 1, hatch.d1], SS, 'the emergency exit\'s stainless steel edging', 'edge');
  box(E, [-hatch.x + 0.3, ceil - 0.08, hatch.d0 - 0.25], [hatch.x - 0.3, ceil + 1, hatch.d0], SS, 'the emergency exit\'s stainless steel edging', 'edge');
  for (const d of [front + 1, front + P4 - 0.75, front + 2 * P4 - 0.75, hatch.d0 - 3]) box(E, [-shell, ceil + 1, d], [shell, roof - 0.125, d + 1.5], BK, 'a furring clip', 'furring');
  // the trough on three sides: 9" wide, a 2 1/4" lip, open upwards; two tubes in each run
  const TR = 'the stainless steel light trough, 9" wide, its lip 2 1/4"', ty = 93.85, lx = shell - 9, ld = 97 - 9;
  E.collide = true;
  for (const s of [-1, 1]) { box(E, [s * shell, ty, front], [s * lx, ty + 0.0833, 97], SS, TR, 'trough'); box(E, [s * lx, ty + 0.0833, front], [s * (lx + 0.0833), ty + 2.25, ld + 0.0833], SS, TR, 'trough'); }
  box(E, [-lx, ty, ld], [lx, ty + 0.0833, 97], SS, TR, 'trough'); box(E, [-lx, ty + 0.0833, ld], [lx, ty + 2.25, ld + 0.0833], SS, TR, 'trough'); E.collide = false;
  const L = kit('A-AB-223 K, M: two tubes in the trough (their lengths ASSUMED)', 'light'), yt = ty + 1.35, tube = (ax: 'z' | 'd', c: number, m: number, len: number) => {
    const at = (u: number): V3 => (ax === 'd' ? [i(c), i(yt), i(m + u)] : [i(m + u), i(yt), i(c)]), h = len / 2;
    L.turn(at(0), ax, [[-i(h), i(0.75)], [i(h), i(0.75)]], 'lamp', 'a fluorescent tube, T12', 'tube');
    for (const e of [-1, 1]) L.turn(at(0), ax, e < 0 ? [[-i(h + 0.7), i(0.55)], [-i(h), i(0.55)]] : [[i(h), i(0.55)], [i(h + 0.7), i(0.55)]], 'enamel', 'a tube\'s holder', 'holder');
  };
  for (const s of [-1, 1]) { for (const q of [2.75, 6.1]) tube('d', s * (shell - q), front + 41, 72); w.emitter({ c: L.at(i(s * (shell - 4.4)), i(ty + 2.3), i(front + 41)), u: [0, 0, i(36)], v: [i(3.2), 0, 0], n: [0, 1, 0], lumens: 6600, color: [1.0, 0.97, 0.88], circuit: 'FE50-CAR', src: 'A-AB-223 K: the cab\'s light trough' }); }
  for (const q of [2.75, 6.1]) tube('z', 97 - q, 0, 60);
  w.emitter({ c: L.at(0, i(ty + 2.3), i(97 - 4.4)), u: [i(30), 0, 0], v: [0, 0, i(3.2)], n: [0, 1, 0], lumens: 5400, color: [1.0, 0.97, 0.88], circuit: 'FE50-CAR', src: 'A-AB-223 K: the cab\'s light trough' });

  // ---------------------------------------------------------------- on the roof: the exhaust fan, the exit's cover, the door's operator, the junction box, the inspection station
  const Q = kit('A-AB-224 elevation G ("exhaust fan"), reflected ceiling plan', 'top'), fd = 51.5;
  box(Q, [-5.6, roof, fd - 5.6], [5.6, roof + 15, fd + 5.6], 'galv_deck', 'the exhaust fan\'s housing', 'fan');
  for (const s of [-1, 1]) { Q.turn([0, i(roof + 7), i(fd)], 'z', s < 0 ? [[-i(9.6), i(4.4)], [-i(5.6), i(5.2)]] : [[i(5.6), i(5.2)], [i(9.6), i(4.4)]], 'galv_deck', 'the exhaust fan\'s scroll', 'fan'); Q.turn([0, i(roof + 7), i(fd)], 'z', s < 0 ? [[-i(13), i(2.6)], [-i(9.6), i(2.6)]] : [[i(9.6), i(2.6)], [i(11), i(2.6)]], BK, 'the exhaust fan\'s motor', 'fan'); }
  const T2 = kit('ASSUMED: what stands on a car of the time', 'top');
  const lid1 = w.solids.length; box(T2, [-hatch.x - 0.8, roof, hatch.d0 - 0.8], [hatch.x + 0.8, roof + 0.25, 97], BK, 'the emergency exit\'s cover, hinged at the back', 'hatch'); for (const s of [-1, 1]) box(T2, [s * 14, roof + 0.25, 96], [s * 18, roof + 0.8, 97], ST, 'a hinge of the cover', 'hatch');
  box(T2, [-3, roof + 0.25, hatch.d0 + 1.5], [3, roof + 1.1, hatch.d0 + 2], ST, 'the cover\'s handle', 'hatch'); lid.push(...w.solids.slice(lid1));
  // v2.19.1: the exit's control: open or shut from the cab or from the roof; and the way through it, onto the roof beside the cover (east) or down before the back wall
  { const q = (x: number, y: number, d: number): V3 => [O[0] + i(x), O[1] + i(y), O[2] - i(d)], dn: V3 = [0, -1, 0];
    controls.push({ id: 'hatch', label: 'emergency exit', at: q(0, ceil, 88), out: dn, r: i(9), parts: lid, swing: { pivot: q(0, roof + 0.25, 97), axis: [-1, 0, 0], angle: 98 * Math.PI / 180 }, both: true, far: 8 });
    controls.push({ id: 'climb', label: 'emergency exit', at: q(0, roof - 1, 79), out: dn, r: i(9), parts: [], both: true, far: 8, way3: [q(0, 0, 66), q(0, roof - 30, 79), q(35, roof, 84)] }); }
  box(T2, [20, roof, 6], [34, roof + 11, 20], BK, 'the door operator\'s gear case', 'operator'); for (const e of [-1, 1]) box(T2, [27 + e * 4.4, 99, 1.1], [27 + e * 4.65, roof + 5.5, 1.5], BK, 'the door operator\'s chain, down to the door header', 'operator'); T2.turn([i(27), i(roof + 5.5), i(20)], 'd', [[0, i(4.2)], [i(11), i(4.2)]], BK, 'the door operator\'s motor', 'operator');
  T2.turn([i(27), i(roof + 5.5), i(0.85)], 'd', [[0, i(4.35)], [i(0.95), i(4.35)]], ST, 'the door operator\'s sheave', 'operator'); T2.turn([i(27), i(roof + 5.5), i(1.8)], 'd', [[0, i(0.8)], [i(4.2), i(0.8)]], ST, 'its shaft', 'operator');
  T2.turn([i(27), i(99), i(0.85)], 'd', [[0, i(4.35)], [i(0.95), i(4.35)]], ST, 'the lower sheave of the operator\'s chain', 'operator'); T2.turn([i(27), i(99), i(1.8)], 'd', [[0, i(0.8)], [i(0.85), i(0.8)]], ST, 'its stud, in the door header', 'operator');
  // the car door's header and its track, before the cab's front
  box(T2, [-54, 93.8, 2.65], [54, 100.5, 3], BK, 'the car door\'s header', 'header'); box(T2, [-54, 91.6, 0.95], [54, 92.2, 1.3], 'galv_deck', 'the car door\'s track', 'header'); for (const x of [-52, -0.6, 50.8]) { box(T2, [x, 91.6, 1.3], [x + 1.2, 92.2, 2.95], BK, 'the track\'s bracket', 'header'); box(T2, [x, 92.2, 2.65], [x + 1.2, 93.8, 2.95], BK, 'the track\'s bracket', 'header'); }
  // the photocells in the jambs (Manual No. 20, figure 4.1: "lite ray")
  for (const s of [-1, 1]) for (const y of [12, 40]) T2.turn([i(s * door), i(y), i(5.2)], 'z', s < 0 ? [[0, i(0.6)], [i(0.12), i(0.55)]] : [[-i(0.12), i(0.55)], [0, i(0.6)]], BK, 'a photocell of the door\'s light ray, in the jamb', 'ray');
  box(T2, [-34, roof, 70], [-26, roof + 8, 78], 'galv_deck', 'the car\'s junction box', 'box'); T2.turn([i(-30), i(roof + 8), i(74)], 'y', [[0, i(0.55)], [i(9.9), i(0.55)]], 'galv_deck', 'its conduit', 'box');
  // v2.19.1: the roof's own station, on the crosshead, facing the exit: its switch NORMAL / INSPECTION, UP and DOWN (held), STOP (a red mushroom head), a lamp while it has the car
  { const so: V3 = [O[0] + i(24), O[1] + i(cy1), O[2] - i(rail + 3.4)], tk = new Kit(w, { o: so, z: [-1, 0, 0], y: UP, d: [0, 0, 1] }, 'ASSUMED: what stands on a car of the time', 'elev:fe50:car:top'), NO: V3 = [0, 0, -1], flat = new Kit(w, { ...tk.f, o: tk.at(0, 0, -i(0.02)), d: [0, 0, -1] }, tk.src, tk.tag);
    const say = (s: string, x: number, y: number, h: number) => letter(flat, s, i(x), i(y), i(h), i(0.02), 'enamel', 'the roof station: its letters', 'station', false, false, true), ctl = (id: string, label: string, x: number, y: number, o: number, r: number, first: number, more: Partial<Control> = {}) => controls.push({ id, label, at: tk.at(i(x), i(y), -i(o)), out: NO, r: i(r), parts: w.solids.slice(first), ...more });
    box(tk, [-6, 0, 0.1], [6, 9, 3.6], BK, 'the inspection station on the crosshead: its box', 'station'); box(tk, [-5.85, 0.15, 0], [5.85, 8.85, 0.1], BK, 'its cover', 'station'); say('CAR TOP INSPECTION', 0, 7.9, 0.5);
    tk.turn([-i(3.7), i(4), 0], 'd', [[-i(0.14), i(0.42)], [0, i(0.5)]], SS, 'the roof station\'s switch: its nut', 'station'); let n = w.solids.length; box(tk, [-3.83, 3.95, -1], [-3.57, 4.5, -0.14], SS, 'the roof station\'s switch', 'station'); ctl('tinsp', 'inspection from the roof', -3.7, 4, 0.5, 1.2, n); say('INSP', -3.7, 2.75, 0.34); say('NORMAL', -3.7, 5.1, 0.34);
    tk.turn([-i(3.7), i(6.6), 0], 'd', [[-i(0.3), i(0.24)], [-i(0.1), i(0.34)], [0, i(0.34)]], 'lens_milk', 'the roof station\'s lamp: it has the car', 'tlamp');
    for (const [id, name, y] of [['tup', 'UP', 5.4], ['tdown', 'DOWN', 2.6]] as const) { tk.turn([0, i(y), 0], 'd', [[-i(0.25), i(0.82)], [0, i(0.86)]], SS, `the roof station's ${name}: its ring`, 'station'); n = w.solids.length; tk.turn([0, i(y), 0], 'd', [[-i(0.62), i(0.52)], [-i(0.52), i(0.64)], [-i(0.25), i(0.64)]], id === 'tup' ? 'enamel' : 'casing_cream', `the roof station's ${name} button`, 'station'); ctl(id, name, 0, y, 0.6, 1.1, n, { way: 0.3 }); say(name, 0, y - 1.45, 0.34); }
    n = pushPull(w, tk, 3.7, 4, 'the roof station\'s STOP', 'station'); ctl('tstop', 'STOP', 3.7, 4, 1, 1.4, n, { way: 0.4 }); }

  // ---------------------------------------------------------------- under the car: the travelling cables, the compensating ropes' hitch, the alarm bell; the governor's rope beside it
  const U = kit('ASSUMED: under the car', 'under'), yb = -floor - 6;
  U.turn([i(-24), i(yb), i(20)], 'y', [[-i(2.4), i(3)], [-i(0.4), i(3)], [0, i(1.2)]], 'sign_red', 'the alarm bell under the car (Manual No. 20, p. 2-8)', 'bell'); box(U, [-24.6, yb, 21.8], [-23.4, yb + 6, 22], BK, 'the bell\'s bracket', 'bell');
  // (the two compensating ropes come up beside the plate that meets the buffer, v2.20.18)
  const [cx, cd] = [(o.comp[0] - O[0]) * 12, (O[2] - o.comp[1]) * 12], V = kit('Manual No. 20, figure 1.13; ASSUMED', 'under');
  { const pk = CAR.foot; box(V, [cx - 3.2, pk - 0.75, rail - 6.2], [cx + 3.2, pk, rail + 6.2], BK, 'the compensating ropes\' hitch plate, under the safety plank', 'comp'); for (const e of [-1, 1]) for (const d of [-2.4, 2.4]) V.turn([i(cx + e * 2.4), 0, i(cd + d)], 'y', [[i(pk - 1.2), i(0.55)], [i(pk - 0.75), i(0.55)]], BK, 'its nut', 'comp'); }
  // two travelling cables: from a hanger under the car down in a loop and up the shaft's west side, to a box half way up the building
  const TC = 'a travelling cable (Manual No. 20, p. 4-18: "suspended cables"; its size and place ASSUMED)', rl = 8.6;
  for (const e of [0, 1]) {
    const dq = 80 + e * 3.2, xa = -52.6, xb = xa + 2 * rl, yl = -58 - e * 3, r = 0.6, N = 18;
    const along = (x: number, a: number, b: number) => U.turn([i(x), 0, i(dq)], 'y', [[i(a), i(r)], [i(b), i(r)]], RUB, TC, a === yl && b === topY ? 'cablea' : 'cableb'); along(xa, yl, topY); along(xb, yl, yb - 0.9);   // (v2.18.4: named by how they go with the car: export.ts)
    box(U, [xb - 1, yb - 0.9, dq - 1], [xb + 1, yb, dq + 1], BK, 'a travelling cable\'s hanger', 'hanger');
    const be = Math.PI / N / 2, far = (rl + r) * Math.tan(be), oct = Array.from({ length: 12 }, (_, j): P2 => [i(r) * Math.cos(Math.PI * j / 6), i(r) * Math.sin(Math.PI * j / 6)]);
    for (let k = 0; k <= N; k++) {   // the loop, each length mitred to the next
      const m = 2 * be * k, A: V3 = [Math.cos(m), -Math.sin(m), 0], Lg: V3 = [-Math.sin(m), -Math.cos(m), 0], cut = (s: number): [number, number, number, number] => [-Math.sin(be), 0, s * Math.cos(be), i(rl) * Math.sin(be)];
      U.prism([i((xa + xb) / 2) + A[0] * i(rl), i(yl) + A[1] * i(rl), i(dq)], A, [0, 0, 1], Lg, oct, k ? -i(far) : 0, k < N ? i(far) : 0, RUB, TC, 'cableloop', [...(k ? [cut(-1)] : []), ...(k < N ? [cut(1)] : [])]);
    }
  }
  return { controls: stations(w, O, controls, { cab, tel, fp }, glow), glow };
}

/** v2.22.12 (the user: "F.E. 5 is having clipping issues with the main floor indicator": its window lay 0.015" before the transom, and the steel came through it): how far the parts of a read-out over a car's door stand before the transom, in inches: its window, the bars, the line round it */
export const READ = { window: 0.1, bars: 0.19, line: 0.3 };
/** v2.19.13: three figures of seven bars each, their middle at x, y (inches): h: half a figure's height, u: half its width, g: from figure to figure, th: half a bar's thickness, o: how far the window's face stands out;
 *  the bars of the same place in every read-out of the car light together (src/gen/lift.ts BARS); those that are out are just seen */
export function figures(w: World, K: Kit, x: number, y: number, h: number, u: number, g: number, th: number, o: number, glow: Record<string, Solid[]>, lean = 0) {   // (lean: how far a figure leans to the right, its height by this)
  for (let d = 0; d < 3; d++) for (const [k, dx, dy, up] of [['a', 0, h, 0], ['b', u, h / 2, 1], ['c', u, -h / 2, 1], ['d', 0, -h, 0], ['e', -u, -h / 2, 1], ['f', -u, h / 2, 1], ['g', 0, 0, 0]] as const) {
    const l = (up ? h : u * 2) / 2 - 0.018, P: P2[] = [[-l, 0], [-l + th, -th], [l - th, -th], [l, 0], [l - th, th], [-l + th, th]], n = w.solids.length;
    K.prism([i(x + (d - 1) * g + dx + dy * lean), i(y + dy), 0], up ? [0, 1, 0] : [1, 0, 0], up ? [-1, 0, 0] : [0, 1, 0], [0, 0, 1], P.map(([a, c]): P2 => [i(a), i(up ? c - a * lean : c)]), -i(o + 0.02), -i(o), 'lens_amber', 'a bar of the floor\'s read-out', 'bar'); (glow[`s${d}${k}`] ??= []).push(...w.solids.slice(n));
  }
}
/** one leaf of the car's door, on a workbench whose origin is the opening's middle at the floor, on the platform's front edge (A-AB-223 K: hollow metal, stainless steel to the car, sound deadened) */
export function carLeaf(wb: World, s: number) {
  const K = new Kit(wb, { o: [0, 0, 0], z: [1, 0, 0], y: UP, d: [0, 0, -1] }, 'A-AB-223 K, A-AB-224 elevation G: the car\'s doors', 'elev:fe50:car:door'), W = CAR.door;
  const box = (a: V3, b: V3, mat: string, what: string, tag: string) => K.box(i(a[0]), i(a[1]), i(a[2]), i(b[0]), i(b[1]), i(b[2]), mat, what, tag);
  K.collide = true; box([s * 0.07, 0.25, 1.15], [s * (W + 0.9), 91, 2.3], BK, 'a leaf, hollow metal, sound deadened', 'leaf'); K.collide = false;
  box([s * 0.07, 0.25, 2.3], [s * (W + 0.9), 91, 2.4], SS, 'a leaf\'s stainless steel face to the car', 'face'); box([s * 0.1, 3, 2.4], [s * 1.3, 88, 2.85], RUB, 'the safety shoe on a leaf\'s leading edge', 'shoe');
  for (const e of [5.4, 19.2]) { box([s * e - 1.5, 91, 1.55], [s * e + 1.5, 94, 1.8], ST, 'a leaf\'s hanger', 'hanger'); K.turn([i(s * e), i(93.32), 0], 'd', [[i(0.95), i(1.1)], [i(1.55), i(1.1)]], BK, 'its roller', 'hanger'); }
  for (const e of [4, W - 4]) box([s * e - 1.5, -0.3, 1.6], [s * e + 1.5, 0.25, 1.85], BK, 'a leaf\'s gib, in the threshold\'s groove', 'gib');
  if (s > 0) for (const x of [13, 15.5]) box([x, 58, -0.35], [x + 0.25, 74, 1.15], ST, 'the vane that takes the hoistway door along', 'vane');
}
/** the governor's rope: a loop beside the car, its weighted sheave in the pit, the arm on the crosshead that it is tied to (Manual No. 20, figure 1.13; its sizes ASSUMED) */
/** its tension wheel's pin, El */
export const TENSION = 233.6;
export function governor(w: World, o: { x: number; front: number; top: number; pit: number }) {
  const K = new Kit(w, { o: [o.x, yOf(242), o.front], z: [1, 0, 0], y: UP, d: [0, 0, -1] }, 'Manual No. 20, figure 1.13: the car\'s governor (its place and sizes ASSUMED)', 'elev:fe50:governor'), box = (a: V3, b: V3, mat: string, what: string, tag: string) => K.box(i(a[0]), i(a[1]), i(a[2]), i(b[0]), i(b[1]), i(b[2]), mat, what, tag);
  const x = 53.2, d0 = CAR.rail + 12, r = 6, dm = d0 + r, yc = (TENSION - 242) * 12, top = (o.top - yOf(242)) * 12, cy = 124 - CAR.floor + 6, RP = 'the governor\'s rope, 3/8"';
  for (const d of [d0, d0 + 2 * r]) K.turn([i(x), 0, i(d)], 'y', [[i(yc), i(0.1875)], [i(top), i(0.1875)]], ST, RP, 'rope');
  for (let k = 0; k < 16; k++) {   // under the sheave
    const h = Math.PI / 32, m = Math.PI + 2 * h * (k + 0.5), A: V3 = [0, Math.sin(m), Math.cos(m)], L: V3 = [0, Math.cos(m), -Math.sin(m)], q = i(0.1875), t = Math.tan(h), oct = Array.from({ length: 8 }, (_, j): P2 => [q * Math.cos(Math.PI * (j + 0.5) / 4), q * Math.sin(Math.PI * (j + 0.5) / 4)]), cut = (s: number): [number, number, number, number] => [-Math.sin(h), 0, s * Math.cos(h), i(r) * Math.sin(h)];
    K.prism([i(x), i(yc) + A[1] * i(r), i(dm) + A[2] * i(r)], A, [1, 0, 0], L, oct, -(i(r) + q) * t, (i(r) + q) * t, ST, RP, 'rope', [cut(1), cut(-1)]);
  }
  K.turn([i(x), i(yc), i(dm)], 'z', [[-i(0.5), i(r - 0.25)], [i(0.5), i(r - 0.25)]], BK, 'the governor\'s tension sheave', 'sheave'); for (const s of [-1, 1]) K.turn([i(x), i(yc), i(dm)], 'z', s < 0 ? [[-i(0.6), i(r + 0.7)], [-i(0.5), i(r + 0.7)]] : [[i(0.5), i(r + 0.7)], [i(0.6), i(r + 0.7)]], BK, 'the tension sheave\'s flange', 'sheave');
  K.turn([i(x), i(yc), i(dm)], 'z', [[i(0.6), i(0.6)], [i(1.6), i(0.6)]], ST, 'its pin', 'sheave'); K.turn([i(x), i(yc), i(dm)], 'z', [[-i(1.6), i(0.6)], [-i(0.6), i(0.6)]], ST, 'its pin', 'sheave');
  tension(new Kit(w, { o: K.at(i(x), i(yc), i(dm)), z: K.dir(0, 0, 1), y: UP, d: K.dir(1, 0, 0) }, K.src, K.tag), 57 - x, 'weight');
  // the arm from the crosshead to the rope, its clamp
  box([48.4, cy - 0.5, CAR.rail + 4.1], [49.2, cy + 0.5, d0 + 1], BK, 'the arm to the governor\'s rope, on the stile', 'arm'); box([49.2, cy - 0.5, d0 - 1], [x - 0.6, cy + 0.5, d0 + 1], BK, 'the arm to the governor\'s rope', 'arm');
  for (const s of [-1, 1]) box([x + s * 0.19, cy - 1.2, d0 - 0.8], [x + s * 0.6, cy + 1.2, d0 + 0.8], BK, 'the clamp on the governor\'s rope', 'arm');
}

/** a STOP that is pushed in to stop and pulled out to run: a red mushroom head on its stem, over a bright ring; the cab's and the roof's are the same one (the user, v2.19.15: "should match the one on the roof ... that push-pull
 *  button switch thing"; it goes in 0.4": `way`).  -> its head's first piece */
export function pushPull(w: World, k: Kit, x: number, y: number, what: string, tag: string): number {
  const at: V3 = [i(x), i(y), 0], fine = k.fine; k.fine = true; k.turn(at, 'd', [[-i(0.25), i(0.72)], [0, i(0.78)]], SS, `${what}: its ring`, 'ring'); const n = w.solids.length;
  k.turn(at, 'd', [[-i(1.15), i(0.7)], [-i(1), i(1)], [-i(0.72), i(1.05)], [-i(0.66), i(0.5)]], 'sign_red', `${what}, a mushroom head`, tag); k.turn(at, 'd', [[-i(0.66), i(0.42)], [-i(0.25), i(0.42)]], ST, `${what}: its stem`, tag);
  letter(new Kit(w, { ...k.f, o: k.at(0, 0, -i(1.215)), d: k.f.d.map(v => -v) as V3 }, k.src, k.tag), 'STOP', i(x), i(y - 0.16), i(0.32), i(0.05), 'enamel', `${what}: its name, white, on its head (the user, v2.20.4; Manual No. 20, figure 2.44)`, `${tag}:letter`, false, false, true);
  k.fine = fine; return n;
}

/** the car's stations: the operating panel on the west wall, the firemen's panel, the service cabinet and the telephone on the front wall (Manual No. 20, figures 2.43, 2.44) */
export interface StationsOf { /** the car's tag */ T: string; /** whose panel it is */ src: string; src2: string; /** on the NO SMOKING sign */ car: string; /** the west wall's face and the front's (inches), the wall's first panel */ in: number; front: number; p4: number;
  /** its floors, the lowest first (its home: id b6): their names, places on the panel (from its front corner, over the floor), the buttons' radius, the letters' height; without: the tower's, B6 - 108 */ floors?: { n: string; x: number; y: number; r: number; h: number }[]; /** the height of the four buttons under them */ low?: number }
const OF50: StationsOf = { T: 'elev:fe50:car', src: 'Manual No. 20, figure 2.44: F.E. 50\'s car operating panel', src2: 'Manual No. 20, figure 2.43: F.E. 50\'s firemen\'s emergency panel and service cabinet', car: 'CAR FE50', in: CAR.in, front: CAR.front, p4: P4 };
export function stations(w: World, O: V3, out: Control[], b: { cab: { x: number; w: number; y0: number; y1: number }; tel: { w: number; y0: number; y1: number }; fp: { w: number; y0: number; y1: number } }, glow: Record<string, Solid[]>, q0: StationsOf = OF50): Control[] {
  const { front, in: IN, src, p4: P4 } = q0, Z = 0.07;
  // on the west wall: z north (to the right as it is read), d into the wall; o at the front corner, on the floor
  const face: V3 = [O[0] - i(IN), O[1], O[2] - i(front)], base = { z: [0, 0, -1] as V3, y: UP, d: [-1, 0, 0] as V3 };
  const at = (x: number, y: number, d: number): V3 => [face[0] - i(d), face[1] + i(y), face[2] - i(x)];
  const K = new Kit(w, { o: face, ...base }, src, `${q0.T}:cop`), box = (k: Kit, a: V3, c: V3, mat: string, what: string, tag: string) => k.box(i(a[0]), i(a[1]), i(a[2]), i(c[0]), i(c[1]), i(c[2]), mat, what, tag);
  K.collide = true; box(K, [0, 6, 0], [P4 - 0.125, 93.85, 0.6], SS, 'the panel, stainless steel, as wide as the wall\'s first panel', 'plate'); K.collide = false;
  const add = (id: string, label: string, p: V3, o: V3, r: number, first: number, more: Partial<Control> = {}) => out.push({ id, label, at: p, out: o, r: i(r), parts: w.solids.slice(first), ...more });
  /** v2.19.1 (the user: "curved-recessed buttons with flat text"; FE50_IMG_2028): a bright ring standing proud, in it a black cap hollowed like a dish, its letters painted flat on it.  -> its cap's first piece */
  const dish = (k: Kit, x: number, y: number, r: number, text: string, h: number, what: string, tag: string) => {
    const N = 32, tn = Math.tan(Math.PI / N), at = [i(x), i(y), 0] as V3, sector = (q: number, r0: number, r1: number, front: [number, number], backAt: number, mat: string, w2: string, tg: string) => {   // (its front from front[0] at r0 to front[1] at r1)
      const a = 2 * Math.PI * q / N, sl = (front[1] - front[0]) / (r1 - r0), l = Math.hypot(1, sl); k.prism(at, [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1], [[i(r0), -i(r0) * tn], [i(r1), -i(r1) * tn], [i(r1), i(r1) * tn], [i(r0), i(r0) * tn]], -i(Math.max(...front)), -i(backAt), mat, w2, tg, Math.abs(sl) < 1e-6 ? [] : [[-sl / l, 0, -1 / l, i(front[0] - sl * r0) / l]]);
    };
    for (let q = 0; q < N; q++) { sector(q, r + 0.015, r + 0.1, [0.27, 0.24], 0, SS, `${what}: its ring`, 'ring'); }
    for (const s of w.solids.slice(-N)) s.smooth = barrelNormal(k.at(...at), k.f.d);
    // (v2.20.7, the user: "the inflected elevator buttons still have a countable number of faces": the cap one round piece, its hollow in the way it takes the light: at its rim it leans in 24 degrees, flat in the middle)
    const n = w.solids.length, C = k.at(...at), D3 = k.f.d, was = k.fine; k.fine = true; k.turn(at, 'd', [[-i(0.17), i(r + 0.015)], [-i(0.03), i(r + 0.015)]], BK, `${what}: its cap`, tag); k.fine = was;
    for (const s of w.solids.slice(n)) { s.prof = undefined; s.smooth = (P, Q) => { if (Q[0] * D3[0] + Q[1] * D3[1] + Q[2] * D3[2] > -0.9) return null; const v = [0, 1, 2].map(j => P[j] - C[j]), a = v[0] * D3[0] + v[1] * D3[1] + v[2] * D3[2], e = v.map((q, j) => q - a * D3[j]), l = Math.hypot(...e), t = 0.45 * Math.min(1, l / i(r)) ** 2; if (l < 1e-6) return null; const m = [0, 1, 2].map(j => -D3[j] - t * e[j] / l), h2 = Math.hypot(...m); return m.map(q => q / h2) as V3; }; }
    flat(k, text, x, y - h / 2, h, 0.17, 'enamel', `${what}: its letters`, `${tag}:letter`); return n;
  };
  /** letters painted on a face that stands `o` before the frame's */
  const flat = (k: Kit, s: string, x: number, y: number, h: number, o: number, ink: string, what: string, tag: string) => letter(new Kit(w, { ...k.f, o: k.at(0, 0, -i(o + 0.012)), d: k.f.d.map(v => -v) as V3 }, k.src, k.tag), s, i(x), i(y), i(h), i(0.012), ink, what, tag, false, false, true);
  /** a button that stands out: a ring, a round head on it, its letters flat on its front */
  const proud = (k: Kit, x: number, y: number, r: number, o: number, text: string, h: number, what: string, tag: string) => {
    k.fine = true; k.turn([i(x), i(y), 0], 'd', [[-i(0.2), i(r + 0.1)], [-i(0.14), i(r + 0.16)], [0, i(r + 0.16)]], SS, `${what}: its ring`, 'ring'); const n = w.solids.length, m = BK, R = r;
    k.turn([i(x), i(y), 0], 'd', [[-i(o), i(R - 0.09)], [-i(o - 0.025), i(R - 0.04)], [-i(o - 0.08), i(R)], [-i(0.2), i(R)]], m, `${what}: its head`, tag); k.fine = false;
    const L = text.split('/'); L.forEach((s, j) => flat(k, s, x, y + (L.length - 1 - 2 * j) * h * 0.66 - h / 2, h, o, 'enamel', `${what}: its letters`, `${tag}:letter`)); return n;
  };
  /** a round button: a bright ring, a black cap, its letters */
  const button = (k: Kit, x: number, y: number, r: number, text: string, h: number, what: string, tag: string, cap = BK, ink = 'enamel') => {
    k.turn([i(x), i(y), 0], 'd', [[-i(Z), i(r + 0.1)], [0, i(r + 0.1)]], SS, `${what}: its ring`, 'ring'); const n = w.solids.length;
    k.turn([i(x), i(y), 0], 'd', [[-i(0.2), i(r - 0.05)], [-i(0.17), i(r)], [-i(Z), i(r)]], cap, `${what}: its cap`, tag);
    if (text) { const q = new Kit(w, { o: k.at(0, 0, -i(0.2)), z: k.f.z, y: UP, d: k.f.d }, k.src, k.tag), L = text.split('/'); L.forEach((s, j) => letter(q, s, i(x), i(y + (L.length - 1 - 2 * j) * h * 0.62 - h / 2), i(h), i(Z), ink, `${what}: its letters`, `${tag}:letter`, false)); }
    return n;
  };
  const X = (c: number) => P4 / 2 + (c - 4.5) * 1.55, Y = (r: number) => 45.2 + r * 2.7, OUT: V3 = [1, 0, 0];
  const arrows = (x: number, y: number, tag: string) => { for (const s of [1, -1]) K.prism([i(x - s * 0.32), i(y), 0], [1, 0, 0], UP, [0, 0, 1], [[-i(0.15), -s * i(0.12)], [i(0.15), -s * i(0.12)], [0, s * i(0.14)]], -i(Z), 0, 'lens_amber', 'an arrow over a button: the way the car goes to answer it (Manual No. 20, p. 2-23, figure 2.44; FE50_IMG_2028: dark amber, lit orange)', `${tag}${s > 0 ? '' : 'dn'}`); };
  // v2.19.13 (the user: "just allow me to use all the floor buttons now"): each calls its floor: its number burns until the car is there, and the arrow of the way the car goes to it
  const floorButton = (x: number, y: number, n: string, label: string, h: number) => {
    const a = w.solids.length; dish(K, x, y, 0.52, n, h, `the button for ${label}`, 'floor'); glow[`f${n}`] = w.solids.slice(a).filter(s => /:letter$/.test(s.tag)); const b = w.solids.length; arrows(x, y + 0.98, 'lit'); glow[`u${n}`] = w.solids.slice(b).filter(s => /:lit$/.test(s.tag)); glow[`d${n}`] = w.solids.slice(b).filter(s => /:litdn$/.test(s.tag));
    out.push({ id: `f${n}`, label, at: at(x, y, -0.2), out: OUT, r: i(0.75), parts: [] });
  };
  if (!q0.floors) for (let r = 0; r <= 10; r++) for (let c = 0; c < 10; c++) {
    const n = r * 10 + c + 1; if (n === 8 || n > 108) continue;   // (no stop at Floor 8: the manual, p. 2-23)
    floorButton(X(c), Y(r), String(n), `Floor ${n}`, n > 99 ? 0.32 : 0.38);
  }
  for (const [k, f] of (q0.floors ?? []).entries()) {      // (three floors: each its button, larger, its name)
    const a = w.solids.length, first = dish(K, f.x, f.y, f.r, f.n, f.h, `the button for ${f.n}`, k ? 'floor' : 'b6'), id = k ? `f${f.n}` : 'b6'; glow[id] = w.solids.slice(a).filter(s => /:letter$/.test(s.tag)); const b = w.solids.length; arrows(f.x, f.y + f.r + 0.42, k ? 'lit' : 'b6:arrow');
    glow[k ? `u${f.n}` : 'b6up'] = w.solids.slice(b).filter(s => /:(lit|arrow)$/.test(s.tag)); glow[k ? `d${f.n}` : 'b6dn'] = w.solids.slice(b).filter(s => /:(litdn|arrowdn)$/.test(s.tag)); add(id, f.n, at(f.x, f.y, -0.2), OUT, f.r + 0.25, first, { way: 0.06 });
  }
  if (!q0.floors) for (const [c, name] of [[2, 'B6'], [4, 'B4'], [5, 'B3'], [6, 'B2'], [7, 'B1']] as const) {   // (B5's place is empty: no door there)
    if (name !== 'B6') { floorButton(X(c), Y(-1), name, name, 0.38); continue; }
    const q = dish(K, X(c), Y(-1), 0.52, name, 0.38, `the button for ${name}`, 'b6'); arrows(X(c), Y(-1) + 0.98, 'b6:arrow');
    add('b6', 'B6', at(X(c), Y(-1), -0.2), OUT, 0.75, q, { way: 0.06 });
  }
  // the four below them in one row (v2.19.13, the user: "you changed the configuration of the bottom 4 buttons": Manual No. 20, figure 2.44, measured by the floors' buttons over them): OPEN, CLOSE, EMERG CALL, STOP;
  // STOP is pushed in to stop and pulled out to run
  for (const [k, id, text, label] of [[-1.5, 'open', 'OPEN', 'open the door'], [-0.5, 'close', 'CLOSE', 'close the door'], [0.5, 'call', 'EMERG/CALL', 'emergency call'], [1.5, 'stop', 'STOP', 'stop']] as const) {
    const x = P4 / 2 + 0.08 + k * 1.82, y = q0.low ?? Y(-1) - 3.75;
    if (id !== 'stop') { add(id, label, at(x, y, -0.6), OUT, 0.85, proud(K, x, y, 0.56, 0.62, text, text.length > 6 ? 0.17 : 0.22, `the ${text.replace('/', ' ')} button`, id), { way: 0.28 }); continue; }
    add(id, label, at(x + 0.14, y, -1), OUT, 1.05, pushPull(w, K, x + 0.14, y, 'the STOP button', id), { way: 0.4 });
  }
  // the read-out over the buttons: a dark window 3 1/2" x 1 3/4", in it three red figures of seven bars each (the user: "should utilize a red segmented display"); the bars that are out are just seen
  box(K, [P4 / 2 - 1.95, 76.7, -0.16], [P4 / 2 + 1.95, 78.9, 0], SS, 'the floor indicator\'s frame', 'window'); box(K, [P4 / 2 - 1.75, 76.9, -0.25], [P4 / 2 + 1.75, 78.7, -0.16], BK, 'the floor indicator\'s window', 'window');
  figures(w, K, P4 / 2, 77.8, 0.62, 0.36, 1.08, 0.072, 0.34, glow);
  for (const x of [0.9, P4 - 1.025]) for (const y of [7, 50, 92.8]) K.slotted([i(x), i(y), 0], -1, i(0.3), SS, 'a screw', 'screw');

  // ------------------------------------------------ on the front wall: z west (to the right as it is read), d south into the wall; o in the station's middle, on the floor
  const o2: V3 = [O[0] + i(b.cab.x), O[1], O[2] - i(front)], b2 = { z: [-1, 0, 0] as V3, y: UP, d: [0, 0, 1] as V3 }, S2 = q0.src2, NO: V3 = [0, 0, -1];
  const M = new Kit(w, { o: o2, ...b2 }, S2, `${q0.T}:service`), at2 = (x: number, y: number, d: number): V3 => [o2[0] - i(x), o2[1] + i(y), o2[2] + i(d)], raise = (k: Kit, d: number) => new Kit(w, { o: k.at(0, 0, i(d)), ...b2 }, k.src, k.tag);
  /** a switch turned by a key: a round face, the key's slot on a plug that turns */
  const key = (k: Kit, x: number, y: number, d: number, id: string, label: string, r = 0.36) => {
    k.turn([i(x), i(y), i(d)], 'd', [[-i(Z), i(r - 0.04)], [-i(Z - 0.03), i(r)], [0, i(r)]], SS, `${label}: its keyswitch`, 'key'); const n = w.solids.length;
    plug(k, i(x), i(y), i(d - Z), -1, r * 0.66, 0.06, 'brass', label, id, BK);
    add(id, label, at2(x, y, d - 0.2), NO, 0.7, n);
  };
  const lamp = (k: Kit, x: number, y: number, d: number, id: string, mat = 'lens_milk') => k.turn([i(x), i(y), i(d)], 'd', [[-i(0.15), i(0.12)], [-i(Z), i(0.2)], [0, i(0.2)]], mat, 'a pilot light', id);
  const words = (k: Kit, s: string, x: number, y: number, h: number, d = 0, mat = BK) => letter(raise(k, d), s, i(x), i(y), i(h), i(Z), mat, 'its letters', 'letter', false);
  // the firemen's panel, 10 3/8" wide: the speaker's holes, its name, two keyswitches; v2.19.13 (the user: "the no smoking sign should be ON the FD panel which should be able to swing open"): the sign over the speaker on the same
  // panel (its height for that ASSUMED), hinged on the side of the door; behind it a box with the speaker's back, the keyswitches', a terminal strip, their wires (ASSUMED: the user's own guess)
  const { fp } = b, PY1 = 77, FP = 'the firemen\'s emergency panel, 10 3/8" wide', T1 = raise(M, -0.1), h0 = fp.w / 2, DB = 3.3, IB = 'the box behind the firemen\'s panel (ASSUMED)';
  for (const s of [-1, 1]) box(M, [s * h0, fp.y0, 0], [s * (h0 - 0.06), fp.y1, DB], 'galv_deck', IB, 'fbox'); for (const [a, c] of [[fp.y0, fp.y0 + 0.06], [fp.y1 - 0.06, fp.y1]]) box(M, [-h0 + 0.06, a, 0], [h0 - 0.06, c, DB], 'galv_deck', IB, 'fbox'); box(M, [-h0 + 0.06, fp.y0 + 0.06, DB - 0.06], [h0 - 0.06, fp.y1 - 0.06, DB], 'galv_deck', IB, 'fbox');
  { const Q = raise(M, DB - 0.06), TS = 'the terminal strip: the speaker\'s, the keyswitches\' (ASSUMED)'; box(Q, [-3.6, 71.2, -0.5], [3.6, 72.3, 0], BK, TS, 'fbox'); for (let k = 0; k < 9; k++) for (const y of [71.45, 72.05]) Q.turn([i(-3.2 + 0.8 * k), i(y), 0], 'd', [[-i(0.6), i(0.13)], [-i(0.5), i(0.13)]], 'brass', TS, 'fbox');
    box(Q, [-3.2, 61.2, -1.5], [1.6, 65, 0], 'panel_grey', 'the intercom\'s amplifier (ASSUMED)', 'fbox'); flat(Q, 'INTERCOM', -0.8, 63.6, 0.4, 1.57, 'enamel', 'the intercom\'s amplifier: its name', 'fbox');
    for (let k = 0; k < 6; k++) box(Q, [-3.24 + 0.8 * k, 65, -0.36], [-3.16 + 0.8 * k, 71.2, -0.28], ['black_paint', 'sign_red', 'enamel', 'chw_green', 'sign_red', 'rubber'][k], 'a wire from the amplifier to the strip', 'fbox'); }
  const nf = w.solids.length; box(M, [-5.2, 59.1, -0.1], [5.2, PY1, 0], SS, FP, 'fpanel');
  for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) if (a * a + c * c < 18) box(T1, [a * 0.3 - 0.06, 66.7 + c * 0.3 - 0.06, -Z], [a * 0.3 + 0.06, 66.7 + c * 0.3 + 0.06, 0], BK, 'a hole of the microphone and speaker', 'grille');
  words(T1, 'FIREMEN\'S EMERGENCY'.replace('\'', ''), 0, 62.5, 0.34); words(T1, 'ON', -0.1, 60.55, 0.17); words(T1, 'LIMIT', 2.65, 60.55, 0.17); for (const x of [-4.8, 4.8]) for (const y of [59.5, PY1 - 0.4]) T1.slotted([i(x), i(y), 0], -1, i(0.24), SS, 'a screw', 'screw');
  // (the sign, the user's picture 001712, of car PE3: "NO SMOKING / UNDER PENALTY OF LAW / CAR PE3"; its size ASSUMED against the panel's)
  { const x0 = 4.4, y0 = 71, y1 = 76.2, S = 'the NO SMOKING sign'; box(T1, [-x0 + 0.3, y0 + 0.3, -0.08], [x0 - 0.3, y1 - 0.3, 0], 'enamel', `${S}: its plate`, 'smoking'); for (const s of [-1, 1]) box(T1, [s * x0, y0, -0.2], [s * (x0 - 0.3), y1, 0], SS, `${S}: its frame`, 'smoking'); for (const [a, c] of [[y0, y0 + 0.3], [y1 - 0.3, y1]]) box(T1, [-x0 + 0.3, a, -0.2], [x0 - 0.3, c, 0], SS, `${S}: its frame`, 'smoking');
    for (const [s, y, h] of [['NO SMOKING', 74.3, 0.92], ['UNDER PENALTY OF LAW', 73.1, 0.48], [q0.car, 71.85, 0.6]] as const) flat(T1, s, 0, y, h, 0.1, BK, `${S}: its letters`, 'smoking'); }
  // (its back: the speaker's basket, cone and magnet; the keyswitches' bodies; the wires' bundle to its hinge; the hinge)
  M.fine = true; M.turn([0, i(66.7), 0], 'd', [[0.002, i(1.75)], [i(0.18), i(1.75)], [i(0.2), i(1.6)], [i(1.0), i(0.8)], [i(1.02), i(0.95)], [i(1.7), i(0.95)]], BK, 'the speaker behind the panel (ASSUMED)', 'fpanel'); M.fine = false;
  for (const x of [-0.1, 2.65]) { M.turn([i(x), i(61.4), 0], 'd', [[0.002, i(0.34)], [i(1.1), i(0.34)]], 'brass', 'a keyswitch\'s body (ASSUMED)', 'fpanel'); box(M, [x - 0.4, 61, 1.1 / 1], [x + 0.4, 61.8, 1.6], BK, 'a keyswitch\'s contacts (ASSUMED)', 'fpanel'); }
  for (const [x, y, c] of [[-0.3, 61.9, 'sign_red'], [2.4, 62.1, 'enamel'], [-1.78, 66.5, 'black_paint']] as const) box(M, [-4.42, y, 0.12], [x, y + 0.08, 0.2], c, 'a wire to the panel\'s hinge side (ASSUMED)', 'fpanel'); box(M, [-4.62, 61.9, 0.05], [-4.42, 70.6, 0.25], BK, 'the wires, tied along the hinge (ASSUMED)', 'fpanel');
  for (const y of [61.5, 74]) M.turn([-i(5.3), 0, -i(0.16)], 'y', [[i(y), i(0.09)], [i(y + 1.6), i(0.09)]], SS, 'the panel\'s hinge (ASSUMED)', 'fpanel');
  const n1 = w.solids.length, on: Partial<Control> = { rides: 'fpanel' }; { const own = w.solids.slice(nf, n1); key(T1, -0.1, 61.4, 0, 'fire', 'firemen\'s emergency'); key(T1, 2.65, 61.4, 0, 'limit', 'floor limit (after 6 PM not below B1)'); const rings = w.solids.slice(n1).filter(s => /:key$/.test(s.tag));
    for (const c of out.slice(-2)) Object.assign(c, on); out.push({ id: 'fpanel', label: 'the firemen\'s panel', at: at2(0, 69, -0.1), out: NO, r: i(3), parts: [...own, ...rings], both: true, swing: { pivot: at2(-5.2, 69, -0.16), axis: [0, -1, 0], angle: 100 * Math.PI / 180 } }); }
  // the service cabinet, 6 3/8" x 18", open: its box in the wall, its plate 1" back, its door swung back against the panel
  const CB = 'the service cabinet, 6 3/8" x 18"', { cab, tel } = b, D = 3.4, h = cab.w / 2, dp = 1.1;
  for (const s of [-1, 1]) box(M, [s * h, cab.y0, 0], [s * (h - 0.08), cab.y1, D], ST, `${CB}: its box`, 'cabinet'); box(M, [-h + 0.08, cab.y0, 0], [h - 0.08, cab.y0 + 0.08, D], ST, `${CB}: its box`, 'cabinet'); box(M, [-h + 0.08, cab.y1 - 0.08, 0], [h - 0.08, cab.y1, D], ST, `${CB}: its box`, 'cabinet');
  box(M, [-h + 0.08, cab.y0 + 0.08, dp], [h - 0.08, cab.y1 - 0.08, dp + 0.1], SS, `${CB}: the switches' plate`, 'cabinet'); const G = raise(M, dp), yy = (px: number) => 56 - (px - 452) / 23.5, xx = (k: number) => k * 1.72;
  button(G, 0, yy(485), 0.34, '', 0, 'the fan\'s SPEED switch', 'speed'); { const n = w.solids.length; box(G, [-0.03, yy(485) + 0.02, -0.28], [0.03, yy(485) + 0.23, -0.2], 'enamel', 'the SPEED switch\'s pointer', 'speed'); add('speed', 'fan speed', at2(0, yy(485), dp - 0.3), NO, 0.7, n); } words(G, 'SPEED', 0, yy(485) + 0.5, 0.16);
  lamp(G, -0.55, yy(515), 0, 'pilot'); lamp(G, 0.55, yy(515), 0, 'pilot');
  for (const [k, id, name, label] of [[-1, 'insp', 'INSP', 'inspection'], [0, 'fan', 'FAN', 'fan'], [1, 'light', 'LIGHT', 'car light']] as const) { key(G, xx(k), yy(550), 0, id, label); words(G, name, xx(k), yy(550) + 0.5, 0.16); }
  for (const [k, id, name, label] of [[-1, 'up', 'U', 'up (hold)'], [0, 'nonstop', 'NON/STOP', 'nonstop (hold)'], [1, 'down', 'D', 'down (hold)']] as const) { const n = button(G, xx(k), yy(607), 0.5, name, name.length > 1 ? 0.2 : 0.4, `the ${id.toUpperCase()} button`, id); add(id, label, at2(xx(k), yy(607), dp - 0.2), NO, 0.8, n); }
  for (const s of [1, -1]) G.prism([i(-s * 1.72), i(yy(657)), 0], [1, 0, 0], UP, [0, 0, 1], [[-i(0.28), -s * i(0.22)], [i(0.28), -s * i(0.22)], [0, s * i(0.26)]], -i(Z), 0, 'lens_milk', `the car's direction: ${s > 0 ? 'up' : 'down'}`, s > 0 ? 'dirup' : 'dirdown');
  key(G, 0, yy(657), 0, 'ind', 'independent service'); words(G, 'OFF IND', 0, yy(657) - 0.75, 0.16);
  for (const s of [-1, 1]) lamp(G, xx(s), yy(740), 0, 'pilot');
  for (const [k, id, name, label] of [[-1, 'ann', 'ANN', 'annunciator'], [0, 'gen', 'GEN', 'generator stop / start'], [1, 'att', 'ATT', 'attendant service']] as const) { key(G, xx(k), yy(773), 0, id, label); words(G, name, xx(k), yy(773) + 0.48, 0.16); }
  { const y = yy(806), n0 = w.solids.length; G.turn([i(-1.72), i(y), 0], 'd', [[-i(0.12), i(0.24)], [0, i(0.28)]], SS, 'the recall system\'s toggle: its nut', 'recall'); box(G, [-1.8, y, -0.7], [-1.64, y + 0.14, -0.12], SS, 'the recall system\'s toggle', 'recall'); add('recall', 'elevator recall', at2(-1.72, y, dp - 0.4), NO, 0.7, n0); lamp(G, 1.72, y, 0, 'pilot'); }
  box(G, [-0.75, yy(850), -0.09], [0.75, yy(850) + 1.0, 0], 'enamel', 'the power outlet', 'outlet'); for (const s of [-1, 1]) box(G, [s * 0.24 - 0.04, yy(850) + 0.42, -0.17], [s * 0.24 + 0.04, yy(850) + 0.8, -0.09], BK, 'the power outlet: a slot', 'outlet');
  for (const x of [-2.6, 2.6]) for (const y of [cab.y0 + 0.6, cab.y1 - 0.6]) G.slotted([i(x), i(y), 0], -1, i(0.24), SS, 'a screw', 'screw');
  { const n = w.solids.length; box(M, [h + 0.05, cab.y0, -0.75], [h + 0.13, cab.y1, -0.08], SS, `${CB}: its door, standing open`, 'door'); void n; }
  // the telephone in its open box
  const TB = 'the car telephone\'s box, 9 5/8" x 13"', H = tel.w / 2, DT = 3.6, th = 0.08;
  for (const s of [-1, 1]) box(M, [s * H, tel.y0, 0], [s * (H - th), tel.y1, DT], ST, TB, 'phone'); for (const [a, c] of [[tel.y0, tel.y0 + th], [tel.y1 - th, tel.y1]]) box(M, [-H + th, a, 0], [H - th, c, DT], ST, TB, 'phone'); box(M, [-H + th, tel.y0 + th, DT - th], [H - th, tel.y1 - th, DT], BK, TB, 'phone');
  // (v2.19.1, the user's picture 002554: a white one, its coiled cord hanging out of the box, a bundle of wires at the box's side)
  { const D0 = i(DT - th), py = i(29.1); phoneBase(M, 0, py, D0, -1, 'enamel', 'phone'); const n1 = w.solids.length; handset(M, 0, py, D0 - i(REST), -1, 'enamel', 'handset');
    const own = w.solids.slice(n1), cord = phoneCord(M, 0, py, D0, -1, 'enamel', 'phone', 1, 6.5, 5.3); box(M, [1.72, 24.69, DT - th - REST - 0.72], [2.04, 25.2, DT - th], 'enamel', 'the cord\'s hole, a lug on the base\'s foot', 'phone');
    out.push({ id: 'phone', label: 'car telephone', at: at2(0, 29.1, 1.2), out: NO, r: i(2.6), parts: own, cord });
    for (let k = 0; k < 5; k++) M.turn([-i(4.5 - 0.2 * (k % 3)), 0, i(3.3 - 0.2 * Math.floor(k / 2))], 'y', [[i(tel.y0 + th), i(0.07)], [i(tel.y1 - th), i(0.07)]], ['black_paint', 'sign_red', 'enamel', 'chw_green', 'rubber'][k], 'a wire of the bundle at the box\'s side', 'wire'); }
  return out;
}
