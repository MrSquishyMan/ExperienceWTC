// TOWER A: freight elevator 50's pit hardware (v2.15.19): the compensating sheave in its frame, its guides, stops and switch, its ropes; the rails' clips and splices.
//   Manual No. 20 (The Elevator System, 1986): the pit "houses the blocking supports, the compensation sheaves, and the tie-down beams"; L-A-14 rev 3, section 19-19: the two buffers on the
//   tie-down channels.  The user (2026-12-24): all the elevator's hardware black, but the rails and the doors' parts.
//   Its place follows from what stands there: over the tie-down channels, between the car's buffer and the counterweight's (35" clear between their base plates), the ropes going up to each.
//   Its make is on no sheet: 28" sheave, four 3/4" ropes, a plate frame on two small T rails, stops over it: ASSUMED (the parts after Otis's patent US 2,537,075: side plates, guide shoes top
//   and bottom, two rails braced at the pit, a limit switch struck by an arm on the frame).
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { Kit } from '../gen/kit';
import { boltAlong } from '../gen/bolt';

const IN = 1 / 12, i = (v: number) => v * IN, UP: V3 = [0, 1, 0], BK = 'black_paint';

/** x: the channels' middle; y: their top; z: the middle between the ropes' falls; top: how far the ropes are drawn (the car and the counterweight stand higher: they come later) */
export function compSheave(w: World, x: number, y: number, z: number, top: number) {
  const S = 'the compensating sheave (Manual No. 20: "the compensation sheaves"; its make and size ASSUMED)', tag = 'elev:fe50';
  const YC = i(27), R = i(14), RO = i(15.25), G = 4, PG = i(1.25), HW = i(2.75), r = i(0.375);
  // z along the channels' width (east), y up, d along the channels (north to south)
  const K = new Kit(w, { o: [x, y, z], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, S, tag);
  const bolt = (p: V3, A: V3, X: V3, grip: number, d: number, what: string) => boltAlong(w, K.at(...p), A, X, grip, d, { mat: BK, src: `${S}: ${what}`, tag: `${tag}:comp:bolt` });
  // the sheave: a rim turned with a groove for each rope, a web, a hub on its shaft
  // (a ring of 36 pieces, open between the spokes: its body, and the ridges between and beside the ropes)
  const M = 36, h = Math.PI / M, ridge = [-HW, ...Array.from({ length: G }, (_, g) => (g - (G - 1) / 2) * PG).flatMap(c => [c - i(0.42), c + i(0.42)]), HW];
  for (let k = 0; k < M; k++) {
    const a = 2 * Math.PI * k / M, A: V3 = [0, Math.cos(a), Math.sin(a)], B: V3 = [0, -Math.sin(a), Math.cos(a)], T = Math.tan(h), seg = (r0: number, r1: number): [number, number][] => [[r0, -r0 * T], [r1, -r1 * T], [r1, r1 * T], [r0, r0 * T]];
    K.prism([0, YC, 0], A, B, [1, 0, 0], seg(i(12.2), R - r), -HW, HW, BK, 'the rim', 'comp');
    for (let q = 0; q < ridge.length; q += 2) K.prism([0, YC, 0], A, B, [1, 0, 0], seg(R - r, RO), ridge[q], ridge[q + 1], BK, 'the rim, a groove for each rope', 'comp');
  }
  for (let k = 0; k < 6; k++) {   // six spokes, a rib across each
    const a = Math.PI * k / 3, A: V3 = [0, Math.cos(a), Math.sin(a)], B: V3 = [0, -Math.sin(a), Math.cos(a)];
    K.prism([0, YC, 0], A, B, [1, 0, 0], [[i(3.4), -i(1.6)], [i(12.2), -i(1.05)], [i(12.2), i(1.05)], [i(3.4), i(1.6)]], -i(0.45), i(0.45), BK, 'a spoke', 'comp');
    for (const s of [-1, 1]) K.prism([0, YC, 0], A, B, [1, 0, 0], [[i(3.4), -i(0.2)], [i(12.2), -i(0.2)], [i(12.2), i(0.2)], [i(3.4), i(0.2)]], Math.min(s * i(0.45), s * i(1.4)), Math.max(s * i(0.45), s * i(1.4)), BK, 'a spoke\'s rib', 'comp');
  }
  K.fine = true; K.turn([0, YC, 0], 'z', [[-i(3.2), i(3.4)], [i(3.2), i(3.4)]], BK, 'the hub', 'comp'); K.fine = false;
  for (const s of [-1, 1]) K.turn([0, YC, 0], 'z', [[s * i(3.2), i(1.25)], [s * i(4.6), i(1.25)]], 'steel', 'the shaft, between the hub and the frame', 'comp');
  // the frame: a plate each side, a pair of channels' worth of cross plates over and under the sheave; the bearings on the plates' outside
  const F = i(4.6), T = i(0.5), Y0 = i(7.5), Y1 = i(48), HD = i(4.5);
  for (const s of [-1, 1]) {
    K.collide = true; K.box(s * F, Y0, -HD, s * (F + T), Y1, HD, BK, 'the frame: a side plate', 'comp'); K.collide = false;
    K.box(s * (F + T), YC - i(2.4), -i(3.6), s * (F + T + i(1.25)), YC + i(2.4), i(3.6), BK, 'a bearing\'s housing', 'comp');
    K.turn([0, YC, 0], 'z', s < 0 ? [[-(F + T + i(1.55)), i(2)], [-(F + T + i(1.25)), i(2.1)]] : [[F + T + i(1.25), i(2.1)], [F + T + i(1.55), i(2)]], BK, 'its cap', 'comp');
    for (const d of [-i(2.9), i(2.9)]) for (const v of [-i(1.7), i(1.7)]) bolt([s * (F + T + i(1.25)), YC + v, d], [-s, 0, 0], UP, i(1.75), 0.625, 'a bearing\'s bolt');
    K.turn([s * (F + T + i(0.9)), YC + i(2.4), 0], 'y', [[0, i(0.16)], [i(0.25), i(0.24)], [i(0.42), i(0.16)]], 'brass', 'its grease fitting', 'comp');
  }
  for (const [a, b, what] of [[Y0, Y0 + i(0.5), 'under'], [Y1 - i(3.2), Y1 - i(2.7), 'over']] as [number, number, string][]) {
    K.box(-F, a, -HD, F, b, HD, BK, `the frame: the cross plate ${what} the sheave`, 'comp');
    for (const d of [-1, 1]) K.box(-F, what === 'under' ? b : a - i(2.2), d * HD, F, what === 'under' ? b + i(2.2) : a, d * (HD - i(0.375)), BK, `the frame: the lip of the cross plate ${what} the sheave`, 'comp');
  }
  // the guides: a small T rail each side on a foot on the channels, a head piece across their tops; the shoes gripping their noses
  const RB = i(10.6), RD = i(2.45), H = i(72), RL = 'the frame\'s guide rail (a 3 1/2" T, 8 lb: ASSUMED)';
  for (const s of [-1, 1]) {
    const q = (a: number) => s * (RB - a), f0 = s * i(5.1), f1 = s * i(11.6);
    K.box(f0, 0, -i(3.5), f1, i(0.5), i(3.5), BK, 'a guide rail\'s foot, on the tie-down channels', 'comp');
    for (const d of [-i(2.6), i(2.6)]) bolt([s * i(6.6), i(0.5), d], [0, -1, 0], [1, 0, 0], i(1), 0.625, 'a foot\'s bolt through the channel\'s flange');
    K.collide = true; K.box(q(0), i(0.5), -i(1.75), q(i(0.45)), H, i(1.75), 'steel', RL, 'rail'); K.collide = false;
    K.box(q(i(0.45)), i(0.5), -i(0.16), q(i(1.35)), H, i(0.16), 'steel', RL, 'rail'); K.box(q(i(1.35)), i(0.5), -i(0.31), q(RD), H, i(0.31), 'steel', RL, 'rail');
    for (const d of [-1, 1]) {   // the angles that hold the rail to its foot
      K.box(q(i(0.45)), i(0.5), d * i(0.5), q(i(0.7)), i(3.5), d * i(1.75), BK, 'an angle, the rail to its foot', 'comp');
      K.box(q(i(0.7)), i(0.5), d * i(0.5), q(i(2.4)), i(0.75), d * i(1.75), BK, 'an angle, the rail to its foot', 'comp');
      bolt([q(i(0.7)), i(2.3), d * i(1.12)], [s, 0, 0], UP, i(0.7), 0.625, 'the angle\'s bolt to the rail');
    }
    for (const yv of [Y0 + i(3), Y1 - i(3)]) {   // a shoe: a block on the plate, a jaw either side of the rail's nose
      K.box(s * (F + T), yv - i(2.5), -i(1.9), q(RD) - s * i(0.12), yv + i(2.5), i(1.9), BK, 'a guide shoe', 'comp');
      for (const d of [-1, 1]) K.box(q(RD) - s * i(0.12), yv - i(2.5), d * i(0.36), q(i(1.45)), yv + i(2.5), d * i(1.1), BK, 'a guide shoe\'s jaw', 'comp');
    }
    // the stop: a clamp on the rail 3" over the upper shoe, so that the frame cannot leap when the car or the counterweight stops short: the tie-down
    const ys = Y1 + i(2.5), what = 'the tie-down\'s stop, clamped to the guide rail over the frame';
    for (const d of [-1, 1]) { K.box(q(i(0.45)), ys, d * i(0.34), q(RD + i(1)), ys + i(5), d * i(1.35), BK, what, 'comp'); }
    for (const v of [i(1.3), i(3.7)]) bolt([q(RD + i(0.5)), ys + v, i(1.35)], [0, 0, -1], UP, i(2.7), 0.625, `${what}: its bolt`);
  }
  K.box(-RB - i(0.25), H, -i(1.75), RB + i(0.25), H + i(0.5), i(1.75), BK, 'the head piece across the guide rails\' tops', 'comp');
  for (const s of [-1, 1]) {
    K.box(s * RB, H - i(3.5), -i(1.6), s * (RB + i(0.25)), H, i(1.6), BK, 'the head piece\'s end plate, down the rail\'s back', 'comp');
    for (const d of [-i(0.95), i(0.95)]) bolt([s * (RB + i(0.25)), H - i(1.9), d], [-s, 0, 0], UP, i(0.7), 0.625, 'the head piece\'s bolt');
  }
  // the switch the frame strikes if the ropes stretch or break, on the east rail
  const sx = RB - i(0.45), sy = i(16), SW = 'the compensating sheave\'s switch';
  K.box(sx + i(0.45), sy, -i(1.6), sx + i(2.4), sy + i(5.5), i(1.6), BK, `${SW}: its box`, 'comp');
  K.turn([sx + i(1.4), sy + i(5.5), 0], 'y', [[0, i(0.55)], [i(0.7), i(0.55)], [i(0.7), i(0.42)], [i(9), i(0.42)]], 'galv_deck', `${SW}: its conduit`, 'comp');
  K.box(F + T, sy + i(2.2), -i(2.4), sx + i(1.9), sy + i(2.5), -i(1.9), BK, `${SW}: the frame's arm that strikes it`, 'comp');
  K.box(sx + i(1), sy + i(1.7), -i(2.3), sx + i(1.8), sy + i(2.1), -i(1.6), BK, `${SW}: its lever`, 'comp');
  // the ropes: under the sheave, up to the car on the south and to the counterweight on the north; each length of the bend mitred to the next, on the rim's own 10 degree pieces
  const RP = 'a compensating rope, 3/4" (four: ASSUMED), up to the car and the counterweight, which stand higher (they come later)', be = Math.PI / M, oct = Array.from({ length: 12 }, (_, j) => [r * Math.cos(Math.PI * j / 6), r * Math.sin(Math.PI * j / 6)] as [number, number]), far = (R + r) * Math.tan(be);
  for (let g = 0; g < G; g++) {
    const c = (g - (G - 1) / 2) * PG;
    for (const d of [-1, 1]) K.prism([c, 0, d * R], [0, 0, 1], [1, 0, 0], UP, oct, YC, top - y, 'steel', RP, 'rope');
    for (let k = 0; k <= M / 2; k++) {
      const m = 2 * be * k, A: V3 = [0, -Math.sin(m), Math.cos(m)], L: V3 = [0, -Math.cos(m), -Math.sin(m)], cut = (s: number): [number, number, number, number] => [-Math.sin(be), 0, s * Math.cos(be), R * Math.sin(be)];
      K.prism([c, YC + A[1] * R, A[2] * R], A, [1, 0, 0], L, oct, k ? -far : 0, k < M / 2 ? far : 0, 'steel', RP, 'rope', [...(k ? [cut(-1)] : []), ...(k < M / 2 ? [cut(1)] : [])]);
    }
  }
}
