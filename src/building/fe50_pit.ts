// TOWER A: freight elevator 50's pit hardware (v2.15.19): the compensating sheave in its frame, its guides, stops and switch, its ropes; the rails' clips and splices.
//   Manual No. 20 (The Elevator System, 1986): the pit "houses the blocking supports, the compensation sheaves, and the tie-down beams"; L-A-14 rev 3, section 19-19: the two buffers on the
//   tie-down channels.  The user (2026-12-24): all the elevator's hardware black, but the rails and the doors' parts.
//   Its place follows from what stands there: over the tie-down channels, between the car's buffer and the counterweight's (35" clear between their base plates), the ropes going up to each.
//   Its make (v2.15.21) after the whole Manual No. 20, figure 1.12 ("Elevator Compensating Wheel, Shuttle Elevator Pit", a photo) and 4.23 (its ropes): a disc wheel with ten round holes and
//   ten ribs, thick by the hub; a plate each side with a round opening, the shaft on a bar across it, its edges lipped, two slanting ribs, two bolted legs under it, a slanting guard over the
//   rim on each side; a T rail up the middle of each plate; two thick ropes.  Figure 1.13: the elevators are "arranged basically" alike.  The photo's proportions; the size (28" at the
//   ropes, so that it stands between F.E. 50's buffers; ropes 1") ASSUMED, the photo has none.  Stops and switch as before (after Otis's patent US 2,537,075).
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { Kit } from '../gen/kit';
import { boltAlong } from '../gen/bolt';
import type { P2 } from '../gen/plate';

const IN = 1 / 12, i = (v: number) => v * IN, UP: V3 = [0, 1, 0], BK = 'black_paint';

/** what of a convex outline lies where a x + b y <= c */
export const clip = (P: P2[], a: number, b: number, c: number): P2[] => P.flatMap((p, k) => {
  const q = P[(k + 1) % P.length], u = a * p[0] + b * p[1] - c, v = a * q[0] + b * q[1] - c, X: P2[] = u <= 1e-9 ? [p] : [];
  if (u < -1e-9 && v > 1e-9 || u > 1e-9 && v < -1e-9) { const s = u / (u - v); X.push([p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s]); }
  return X;
});
/** a convex outline with a round hole of radius r about c, in convex pieces: one to each of the hole's n sides */
export const holed = (P: P2[], c: P2, r: number, n: number): P2[][] => Array.from({ length: n }, (_, k) => {
  const a = 2 * Math.PI * k / n, b = 2 * Math.PI * (k + 1) / n, m = (a + b) / 2, A: P2 = [Math.sin(a), -Math.cos(a)], B: P2 = [-Math.sin(b), Math.cos(b)], M: P2 = [-Math.cos(m), -Math.sin(m)], on = (q: P2) => q[0] * c[0] + q[1] * c[1];
  return clip(clip(clip(P, ...A, on(A)), ...B, on(B)), ...M, on(M) - r * Math.cos(Math.PI / n));
}).filter(q => q.length > 2);

/** x: the channels' middle; y: their top; z: the middle between the ropes' falls; car: the ropes' hitch under the car; top: how far the counterweight's fall is drawn (with the car at B6 it hangs at the top of the shaft) */
export function compSheave(w: World, x: number, y: number, z: number, car: number, top: number) {
  const S = 'the compensating sheave (Manual No. 20, figure 1.12; its size ASSUMED)', tag = 'elev:fe50';
  const YC = i(27), R = i(14), RO = i(15), RI = i(12.9), G = 2, PG = i(1.6), HW = i(1.95), r = i(0.5), WB = i(0.5);
  // z along the channels' width (east), y up, d along the channels (north to south)
  const K = new Kit(w, { o: [x, y, z], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, S, tag);
  const bolt = (p: V3, A: V3, X: V3, grip: number, d: number, what: string) => boltAlong(w, K.at(...p), A, X, grip, d, { mat: BK, src: `${S}: ${what}`, tag: `${tag}:comp:bolt` });
  // the wheel: a rim of 40 pieces with a groove for each rope, a disc with ten round holes near the rim, ten ribs on each face between them, a hub on its shaft
  const M = 40, h = Math.PI / M, T9 = Math.tan(h), ridge = [-HW, ...Array.from({ length: G }, (_, g) => (g - (G - 1) / 2) * PG).flatMap(c => [c - i(0.55), c + i(0.55)]), HW];
  const axes = (a: number): [V3, V3] => [[0, Math.cos(a), Math.sin(a)], [0, -Math.sin(a), Math.cos(a)]], C: V3 = [0, YC, 0], Z: V3 = [1, 0, 0];
  for (let k = 0; k < M; k++) {
    const [A, B] = axes(2 * h * k), seg = (r0: number, r1: number): P2[] => [[r0, -r0 * T9], [r1, -r1 * T9], [r1, r1 * T9], [r0, r0 * T9]];
    K.prism(C, A, B, Z, seg(RI, R - r), -HW, HW, BK, 'the rim', 'comp:wheel');
    for (let q = 0; q < ridge.length; q += 2) K.prism(C, A, B, Z, seg(R - r, RO), ridge[q], ridge[q + 1], BK, 'the rim, a groove for each rope', 'comp:wheel');
  }
  const t18 = Math.tan(Math.PI / 10), rc = i(10.3), pt = (rr: number, a: number): P2 => [rr * Math.cos(a), rr * Math.sin(a)], arc: P2[] = [pt(RI, -4 * h), ...[-3, -1, 1, 3].map(q => pt(RI / Math.cos(h), q * h)), pt(RI, 4 * h)];
  for (let k = 0; k < 10; k++) {
    const [A, B] = axes(Math.PI * (2 * k + 1) / 10), [E, F1] = axes(Math.PI * k / 5);
    K.prism(C, A, B, Z, [[i(1), -i(1) * t18], [rc, -rc * t18], [rc, rc * t18], [i(1), i(1) * t18]], -WB, WB, BK, 'its disc', 'comp:wheel');
    for (const q of holed([[rc, -rc * t18], ...arc, [rc, rc * t18]], [i(11.6), 0], i(1.05), 16)) K.prism(C, A, B, Z, q, -WB, WB, BK, 'its disc, round a hole', 'comp:wheel');
    for (const s of [-1, 1]) for (const [r0, r1, b0, b1] of [[3.4, 7.8, 0.7, 0.7], [7.8, 10.2, 0.7, 0.22], [10.2, 12.9, 0.22, 0.22]]) {
      K.prism(C, E, F1, Z, [[i(r0), -i(b0)], [i(r1), -i(b1)], [i(r1), i(b1)], [i(r0), i(b0)]], Math.min(s * WB, s * i(1.4)), Math.max(s * WB, s * i(1.4)), BK, 'a rib of its disc', 'comp:wheel');
    }
  }
  K.fine = true; for (const s of [-1, 1]) K.turn(C, 'z', [[s * WB, i(3.4)], [s * i(3.2), i(3.4)]], BK, 'the hub', 'comp:wheel'); K.fine = false;
  for (const s of [-1, 1]) K.turn(C, 'z', [[s * i(3.2), i(1.25)], [s * i(4.6), i(1.25)]], 'steel', 'the shaft, between the hub and the frame', 'comp:wheel');
  // the frame: a plate each side with a round opening, the bearing on the bar across it; its legs, a plate under and one over the wheel
  const F = i(4.6), T = i(0.5), Y0 = i(7.5), YP = i(16.8), Y1 = i(44.9), HD = i(7.75), RP0 = i(6.4), NP = 24, Dd: V3 = [0, 0, 1];
  const open: P2[] = Array.from({ length: NP }, (_, k) => pt(RP0, 2 * Math.PI * k / NP)), bar = clip(clip(open, 0, 1, i(1.75)), 0, -1, i(1.75));
  for (const s of [-1, 1]) {
    const f = s * (F + T), z0 = Math.min(s * F, f), z1 = Math.max(s * F, f), out = (v: number) => f + s * i(v), X = (a: number, b: number): [number, number] => [Math.min(out(a), out(b)), Math.max(out(a), out(b))];
    for (const q of holed([[-HD, YP - YC], [HD, YP - YC], [HD, Y1 - YC], [-HD, Y1 - YC]], [0, 0], RP0, NP)) K.prism(C, Dd, UP, Z, q, z0, z1, BK, 'the frame: a side plate, open round the shaft', 'comp');
    K.prism(C, Dd, UP, Z, bar, z0, z1, BK, 'the frame: the bar across the opening, under the bearing', 'comp');
    K.box(f, YC - i(1.7), -i(3.6), out(1.25), YC + i(1.7), i(3.6), BK, 'a bearing\'s housing', 'comp');
    K.turn(C, 'z', s < 0 ? [[out(1.55), i(1.4)], [out(1.25), i(1.5)]] : [[out(1.25), i(1.5)], [out(1.55), i(1.4)]], BK, 'its cap', 'comp');
    for (const d of [-i(2.7), i(2.7)]) for (const v of [-i(0.95), i(0.95)]) bolt([out(1.25), YC + v, d], [-s, 0, 0], UP, i(1.75), 0.625, 'a bearing\'s bolt');
    K.turn([out(0.8), YC + i(1.7), 0], 'y', [[0, i(0.16)], [i(0.25), i(0.24)], [i(0.42), i(0.16)]], 'brass', 'its grease fitting', 'comp');
    for (const e of [-1, 1]) {
      const [a0, a1] = X(0, 1.25), [b0, b1] = X(0, 0.75);
      K.collide = true; K.box(a0, YP, e * HD, a1, Y1, e * (HD - i(0.375)), BK, 'the frame: the lip of a side plate', 'comp'); K.collide = false;
      const p0: P2 = [e * i(5.5), i(16.9)], p1: P2 = [e * i(2.7), i(10.2)], L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), n: P2 = [(p1[1] - p0[1]) / L * i(0.19), -(p1[0] - p0[0]) / L * i(0.19)];
      K.prism(C, Dd, UP, Z, [[p0[0] + n[0], p0[1] + n[1]], [p1[0] + n[0], p1[1] + n[1]], [p1[0] - n[0], p1[1] - n[1]], [p0[0] - n[0], p0[1] - n[1]]], b0, b1, BK, 'the frame: a slanting rib of a side plate', 'comp');
      // a leg: an angle bolted to the plate, down to the cross plate under the wheel
      K.box(f, Y0 + i(0.5), e * i(4.3), out(0.375), i(22.2), e * i(7.3), BK, 'the frame: a leg', 'comp'); K.box(out(0.375), Y0 + i(0.5), e * i(4.3), out(2), i(22.2), e * i(4.675), BK, 'the frame: a leg', 'comp');
      for (const v of [17.9, 19.6, 21.3]) bolt([out(0.375), i(v), e * i(6)], [-s, 0, 0], UP, i(0.875), 0.625, 'a leg\'s bolt');
    }
  }
  K.box(-F - T - i(2.1), Y0, -HD, F + T + i(2.1), Y0 + i(0.5), HD, BK, 'the frame: the cross plate under the wheel', 'comp');
  K.box(-F, Y1 - i(0.5), -HD, F, Y1, HD, BK, 'the frame: the cross plate over the wheel', 'comp');
  for (const e of [-1, 1]) {
    K.box(-F, Y0 + i(0.5), e * HD, F, Y0 + i(2.7), e * (HD - i(0.375)), BK, 'the frame: the lip of the cross plate under the wheel', 'comp');
    K.box(-F, Y1 - i(2.7), e * HD, F, Y1 - i(0.5), e * (HD - i(0.375)), BK, 'the frame: the lip of the cross plate over the wheel', 'comp');
    const u0 = HD, u1 = i(13.1), g = (a: number, b: number): P2[] => [[e * u0, i(43.9 - a)], [e * u1, i(41.5 - a)], [e * u1, i(41.5 - b)], [e * u0, i(43.9 - b)]];
    K.prism([0, 0, 0], Dd, UP, Z, g(0, 0.375), -F, F, BK, 'the guard over the rim', 'comp');
    for (const s of [-1, 1]) K.prism([0, 0, 0], Dd, UP, Z, g(0.375, 2), Math.min(s * F, s * (F - i(0.375))), Math.max(s * F, s * (F - i(0.375))), BK, 'the guard over the rim: its lip', 'comp');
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
    for (const [yv, hv] of [[i(18.7), i(1.7)], [Y1 - i(3), i(2.5)]]) {   // a shoe: a block on the plate, a jaw either side of the rail's nose
      K.box(s * (F + T), yv - hv, -i(1.9), q(RD) - s * i(0.12), yv + hv, i(1.9), BK, 'a guide shoe', 'comp');
      for (const d of [-1, 1]) K.box(q(RD) - s * i(0.12), yv - hv, d * i(0.36), q(i(1.45)), yv + hv, d * i(1.1), BK, 'a guide shoe\'s jaw', 'comp');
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
  // the ropes: under the sheave, up to the car on the south and to the counterweight on the north; each length of the bend mitred to the next, on the rim's own 9 degree pieces
  const RP = 'a compensating rope (two: Manual No. 20, figure 4.23; 1": ASSUMED), up to the car, and up the shaft to the counterweight', be = Math.PI / M, oct = Array.from({ length: 12 }, (_, j) => [r * Math.cos(Math.PI * j / 6), r * Math.sin(Math.PI * j / 6)] as [number, number]), far = (R + r) * Math.tan(be);
  for (let g = 0; g < G; g++) {
    const c = (g - (G - 1) / 2) * PG;
    for (const d of [-1, 1]) K.prism([c, 0, d * R], [0, 0, 1], [1, 0, 0], UP, oct, YC, (d > 0 ? car : top) - y, 'steel', RP, d > 0 ? 'carrope' : 'rope');
    for (let k = 0; k <= M / 2; k++) {
      const m = 2 * be * k, A: V3 = [0, -Math.sin(m), Math.cos(m)], L: V3 = [0, -Math.cos(m), -Math.sin(m)], cut = (s: number): [number, number, number, number] => [-Math.sin(be), 0, s * Math.cos(be), R * Math.sin(be)];
      K.prism([c, YC + A[1] * R, A[2] * R], A, [1, 0, 0], L, oct, k ? -far : 0, k < M / 2 ? far : 0, 'steel', RP, 'rope', [...(k ? [cut(-1)] : []), ...(k < M / 2 ? [cut(1)] : [])]);
    }
  }
}
