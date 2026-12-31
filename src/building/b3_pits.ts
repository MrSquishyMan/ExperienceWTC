// TOWER A: the ten elevator pits on B3 (v2.21.6): PE 24, 29, 30, 35, 36, 41, 42, 47 and F.E. 48, 49: the tie-down channels on the support steel, a buffer under the car and one under the counterweight, the rails,
//   the compensating wheel, the governor's and the tape's weights, the ladder.  Strings, scaled figures and what is assumed: data/tower_a/b3_pits.json.  (v2.22.6) On up through B2, under B1's floor: the buffers' cylinders, heads and plungers (L-A-5; L-A-14), rails and brackets, ropes, tape, ladders.
//   Each car has a frame of its own: u from the car's buffer toward the counterweight's line, y up, v across (the passenger cars': north).
import D from '../../data/tower_a/b3_pits.json';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import type { Plane } from '../world/cutgeom';
import { Kit } from '../gen/kit';
import { boltAlong } from '../gen/bolt';
import type { P2 } from '../gen/plate';
import { yOf } from '../core/units';
import { tension, wheel } from './shuttle_pits';

const IN = 1 / 12, i = (v: number) => v * IN, UP: V3 = [0, 1, 0], O: V3 = [0, 0, 0], X: V3 = [1, 0, 0], N: V3 = [0, 0, 1], BK = 'black_paint', E0 = 103 + 7 / 12;
const CH = { d: 1.5, bf: i(3.95), tw: i(0.45), tf: i(0.625) }, BEAR = i(0.5), PIPE = i(4.3125), P0 = D.steel + BEAR, PT = P0 + CH.d, HI = D.top;   // MC18x42.7; an 8" pipe
interface Pit { no: number; name: string; o: V3; u: V3; v: V3; C: number; V: number; /** half the clear between the channels */ half: number; /** the channels past the car's line, past the counterweight's */ past: [number, number];
  /** the car's rails: their noses' v; the wall's faces behind them */ rails: [number, number]; walls: [number, number]; /** the counterweight's wall, from the car's line */ back: number; /** the blocking's top */ joint: number; /** the cylinders' top, with a head round it or not; the plungers' top */ cyl: number; head: boolean; top: number;
  /** where the governor's weight and the selector's tape stand: [u, v, the way to the wall] */ gov: [number, number, V3]; tape: [number, number, V3]; src: string; /** the compensating wheel's plane, turned out of the buffers' line (degrees); its radius at the ropes, where it is not L-A-5's */ turn: number; wheel?: number }

export function buildB3Pits(w: World): { notes: string[] } {
  const n0 = w.solids.length, x = (e: number) => E0 - e;
  for (const c of D.pe) {
    const [e, n] = c.car, s = Math.sign(c.car[0] - c.cw[0]), nose = 4.0625 + i(1.25), m = c.mid - n, a = c.ends[1] - n, b = c.ends[0] - n;   // (the platform 8'-1 1/2" long, L-A-3)
    pit(w, { no: c.no, name: `elevator ${c.no}`, o: [x(e), 0, x(n)], u: [s, 0, 0], v: [0, 0, -1], C: Math.abs(c.cw[0] - e), V: c.cw[1] - n, half: 0.896, past: [0.85, 0.52], rails: [m - nose, m + nose], walls: [b, a], back: Math.abs(c.wall - e), joint: 279.6, cyl: 286.3, head: true, top: 292.1,
      gov: [c.no === 29 ? -1.5 : -1.62 /* (29: its wall is nearer) */, a - i(7), [0, 0, 1]], tape: [-1.95, b + i(4), [0, 0, -1]], src: 'L-A-2 rev 2, L-A-5 rev 2', turn: c.no === 35 ? 18 : 0 });
  }
  for (const c of D.fe) {
    const [e, n] = c.car, v = (q: number) => e - q, w48 = c.no === 48, W = v(c.ends[1]), E = v(c.ends[0]);   // (v: east)
    pit(w, { no: c.no, name: `freight elevator ${c.no}`, o: [x(e), 0, x(n)], u: [0, 0, 1], v: [1, 0, 0], C: n - c.cw[1], V: 0, half: 1.083, past: [1.08, 0.52], rails: [-c.reach[0] - i(1.25), c.reach[1] + i(1.25)], walls: [W, E], back: n - c.wall, joint: w48 ? 282.3 : 278.64 /* (v2.22.6: section 18-18 has 49's blocking shorter than 48's) */, cyl: w48 ? 287.75 : 286.1, head: false, top: 291.8,
      gov: w48 ? [2.0, W + i(7), [0, 0, -1]] : [-1.75, W + i(7), [0, 0, -1]], tape: w48 ? [2.6, E - i(4), [0, 0, 1]] : [-1.9, E - i(4), [0, 0, 1]], src: `L-A-2 rev 2, L-A-14 rev 3 section ${w48 ? '17-17' : '18-18'}`, turn: w48 ? 29 : 27, wheel: (n - c.cw[1]) / 2 });
  }
  return { notes: [`B3's elevator pits: ${[...D.pe, ...D.fe].map(c => c.no).join(', ')}: tie-down channels, buffers, rails, compensating wheels, weights, ladders (${w.solids.length - n0} solids)`] };
}

function pit(w: World, p: Pit) {
  const tag = `elev:b3pit${p.no}`, kit = (src: string) => new Kit(w, { o: p.o, z: p.u, y: UP, d: p.v }, `${p.name}: ${src}`, tag);
  const E = (k: Kit, u0: number, e0: number, v0: number, u1: number, e1: number, v1: number, mat: string, what: string, t: string) => k.box(u0, yOf(e0), v0, u1, yOf(e1), v1, mat, what, t);
  const bolt = (k: Kit, q: V3, A: V3, Z: V3, grip: number, d: number, what: string, tapped = false) => boltAlong(w, k.at(q[0], yOf(q[1]), q[2]), k.dir(...A), k.dir(...Z), grip, d, { mat: BK, src: `${k.src}: ${what}`, tag: `${tag}:bolt`, tapped });
  const { C, V, half } = p, L = Math.hypot(C, V), l: P2 = [C / L, V / L], q: P2 = [-V / L, C / L], M: P2 = [C / 2, V / 2];      // (l: from buffer to buffer, q across)
  // ---------------------------------------------------------------- the tie-down channels: from buffer to buffer, their ends square to the building; on plates on the two support beams
  const TD = `the tie-down channels (${p.src}: "18""; 42.7 lb: ASSUMED)`, T = kit(TD), G = new Kit(w, { o: T.at(M[0], 0, M[1]), z: T.dir(l[0], 0, l[1]), y: UP, d: T.dir(q[0], 0, q[1]) }, T.src, tag);
  const ends: Plane[] = [[0, q[0], l[0], C + p.past[1] - M[0]], [0, -q[0], -l[0], M[0] + p.past[0]]];      // (u = M + l0 a + q0 b, over the prism's own axes: up, across, along)
  for (const s of [-1, 1]) {
    const beam = (a: number, b: number, y0: number, y1: number, k: string) => { const [d0, d1] = [s * a, s * b].sort((g, h) => g - h); G.prism(O, UP, N, X, [[yOf(y0), d0], [yOf(y1), d0], [yOf(y1), d1], [yOf(y0), d1]], -L, L, BK, `one of the pair: its ${k}`, 'tiedown', ends); };
    G.collide = true; beam(half, half + CH.tw, P0 + CH.tf, PT - CH.tf, 'web'); G.collide = false; beam(half, half + CH.bf, P0, P0 + CH.tf, 'flange'); beam(half, half + CH.bf, PT - CH.tf, PT, 'flange');
    for (const [u, k] of [[0, 'car'], [C, 'counterweight']] as [number, string][]) { const v = (k === 'car' ? 0 : V) + s * (half + CH.bf / 2) / l[0]; E(T, u - 0.27, D.steel, v - i(2.6), u + 0.27, P0, v + i(2.6), BK, `a bearing plate on the support beam under the ${k}'s line`, 'tiedown'); }
  }
  // ---------------------------------------------------------------- the buffers: a plate over the two channels, the pipe ("buffer blocking"), its flanged joint, the buffer's cylinder
  const B = kit(`a buffer (${p.src}: one under the car, one under the counterweight; "buffer blocking", an 8" pipe; its joint and plates ASSUMED)`); B.fine = true;
  for (const [u, v, k, h] of [[0, 0, "the car's", 0.5], [C, V, "the counterweight's", 0.44]] as [number, number, string, number][]) {
    const e1 = PT + i(1), J = p.joint, over = (half + CH.bf - i(0.4)) / l[0];
    E(B, u - h, PT, v - over, u + h, e1, v + over, BK, `${k}: its base, a plate over the two channels`, 'buffer');
    for (const s of [-1, 1]) for (const g of [-1, 1]) bolt(B, [u + g * (h - i(1.5)), e1, v + s * ((half + i(2)) / l[0]) + g * (h - i(1.5)) * (V / C)], [0, -1, 0], [1, 0, 0], i(1) + CH.tf, 0.75, "its base's bolt to a channel");
    for (const [a, b] of [[e1 + i(1.6), J - i(1)], [J + i(1), p.cyl - (p.head ? 0.92 : 0.2)]]) B.turn([u, 0, v], 'y', [[yOf(a), PIPE], [yOf(b), PIPE]], BK, a < J ? `${k}: the blocking` : `${k}: the buffer's cylinder`, 'buffer');
    B.turn([u, 0, v], 'y', [[yOf(e1), PIPE + i(0.9)], [yOf(e1) + i(0.6), PIPE + i(0.9)], [yOf(e1) + i(0.6), PIPE + i(0.4)], [yOf(e1) + i(1.6), PIPE + i(0.02)]], BK, `${k}: the blocking's foot, welded`, 'buffer');
    for (const [a, b] of [[J - i(1), J - i(0.05)], [J + i(0.05), J + i(1)]]) B.turn([u, 0, v], 'y', [[yOf(a), PIPE + i(1.9)], [yOf(b), PIPE + i(1.9)]], BK, `${k}: a flange of the joint`, 'buffer');
    // (v2.22.6: over B2's floor: L-A-5: a head 1'-1" across and 11" high round the cylinder's end; out of it the plunger, 7 1/2" thick; the freight cars' without a head: a gland)
    if (p.head) { B.turn([u, 0, v], 'y', [[yOf(p.cyl - 0.92), PIPE + i(0.4)], [yOf(p.cyl - 0.84), i(6.5)], [yOf(p.cyl - 0.06), i(6.5)], [yOf(p.cyl), i(6)]], BK, `${k}: the cylinder's head`, 'buffer'); for (let a = 0; a < 6; a++) { const f = Math.PI / 3 * a + 0.3, r = i(5.2); bolt(B, [u + r * Math.cos(f), p.cyl, v + r * Math.sin(f)], [0, -1, 0], [Math.cos(f), 0, Math.sin(f)], i(1), 0.625, "a bolt of the cylinder's head", true); } }
    else B.turn([u, 0, v], 'y', [[yOf(p.cyl - 0.2), PIPE + i(0.7)], [yOf(p.cyl), PIPE + i(0.7)]], BK, `${k}: the ring at the cylinder's end`, 'buffer');
    B.turn([u, 0, v], 'y', [[yOf(p.cyl), i(4.35)], [yOf(p.cyl) + i(1.2), i(4.35)]], BK, `${k}: the gland`, 'buffer'); B.turn([u, 0, v], 'y', [[yOf(p.cyl) + i(1.2), i(3.75)], [yOf(p.top) - i(0.8), i(3.75)]], 'steel', `${k}: the plunger`, 'buffer'); B.turn([u, 0, v], 'y', [[yOf(p.top) - i(0.8), i(3.6)], [yOf(p.top), i(3)]], 'rubber', `${k}: the pad on the plunger`, 'buffer');
    B.turn([u, 0, v], 'y', [[yOf(J) - i(0.05), PIPE], [yOf(J) + i(0.05), PIPE]], 'rubber', `${k}: the joint's gasket`, 'buffer');
    for (let a = 0; a < 8; a++) { const f = Math.PI / 8 + Math.PI / 4 * a, r = PIPE + i(1.05); bolt(B, [u + r * Math.cos(f), J + i(1), v + r * Math.sin(f)], [0, -1, 0], [Math.cos(f), 0, Math.sin(f)], i(2), 0.625, 'a bolt of the joint'); }
  }
  // ---------------------------------------------------------------- the rails: on the support beams, a bracket to the wall at two heights
  const rail = (k: Kit, u: number, v: number, along: 'u' | 'v', n: number, b: number, d: number, t: number) => {      // (its nose at u, v, looking along n)
    const at = (a: number, s: number, e: number): V3 => along === 'v' ? [u + s, e, v - n * (d - a)] : [u - n * (d - a), e, v + s], bx = (a0: number, s0: number, e0: number, a1: number, s1: number, e1: number, mat: string, what: string, t2 = 'rail') => { const A = at(a0, s0, e0), Z = at(a1, s1, e1); E(k, A[0], A[1], A[2], Z[0], Z[1], Z[2], mat, what, t2); };
    const f = D.steel + i(0.75), h = i(1.6); bx(-i(0.5), -b / 2 - i(1), D.steel, d + i(0.6), b / 2 + i(1), f, BK, 'its foot, a plate on the support beam');
    k.collide = true; bx(0, -b / 2, f, i(0.5), b / 2, HI, 'steel', 'its back'); k.collide = false; bx(i(0.5), -t / 4, f, d - h, t / 4, HI, 'steel', 'its web'); bx(d - h, -t / 2, f, d, t / 2, HI, 'steel', 'its nose'); return bx;
  };
  const RC = kit(`the car's rail (${p.src}: on the car's line of buffers; a 5 1/2" x 4 1/4" T, 22 1/2 lb: ASSUMED: a deeper one has no room before the south wall)`), RW = kit(`the counterweight's rail (${p.src}; a 5" x 3 1/2" T: ASSUMED)`), LV = [277.9, 281.5, 285.6, 289.2, 291.8 /* (under B1's beams' concrete) */];
  for (const s of [-1, 1]) {
    const nose = p.rails[s < 0 ? 0 : 1], wall = p.walls[s < 0 ? 0 : 1], d = i(4.2), bx = rail(RC, 0, nose, 'v', -s, i(5.5), d, i(0.75)), gap = Math.abs(wall - nose) - d;
    for (const e of LV) { if (gap < i(0.8)) { bx(-gap, -i(4.2), e, 0, i(4.2), e + i(5), BK, 'the plate between it and the wall', 'bracket'); continue; } bx(-i(0.375), -i(4.2), e, 0, i(4.2), e + i(5), BK, "a bracket's plate behind it", 'bracket'); bx(-gap, -i(4.2), e, -gap + i(0.375), i(4.2), e + i(5), BK, "a bracket's plate on the wall", 'bracket'); if (gap > i(1)) bx(-gap + i(0.375), -i(4.2), e + i(2.3), -i(0.375), i(4.2), e + i(2.7), BK, "a bracket's arm", 'bracket'); }
    // the counterweight's: 4'-1" between their noses (L-A-2: its outline 4'-1" long); each held to the wall behind it by an angle
    rail(RW, C, V + s * 2.07, 'v', -s, i(5), i(3.5), i(0.625));
    for (const e of LV) { const u0 = C - i(2.5), u1 = p.back, v0 = V + s * (2.07 + i(3.5)); E(RW, u0, e, v0, u1, e + i(5), v0 + s * i(0.375), BK, "a bracket's arm, back to the wall", 'bracket'); E(RW, u1 - i(0.375), e, v0 + s * i(0.375), u1, e + i(5), v0 + s * i(4), BK, "a bracket's plate on the wall", 'bracket'); }
  }
  // ---------------------------------------------------------------- the compensating wheel, between the two buffers in their own line
  // (v2.21.10, the user: "don't shrink those sorts of things just because you may have done it wrong. try multiple solutions": 2'-5" at all eight, as the one elevation of them has it; where the two buffers stand too close for it (35) its plane is
  //  turned out of their line, as F.E. 50's is; the freight cars', which no sheet draws: as wide as from the car's line to the counterweight's, so that the ropes hang plumb: 48's 4'-2", 49's 4'-5")
  const R = p.wheel ?? 14.5 / 12, f = p.turn * Math.PI / 180, c = Math.cos(f), g = Math.sin(f), a: P2 = [l[0] * c + l[1] * g, l[1] * c - l[0] * g], F: V3 = T.at(C / 2 - a[0] * R, 0, V / 2 - a[1] * R);
  wheel(w, { K: new Kit(w, { o: F, z: p.u, y: UP, d: p.v }, `${p.name}: the compensating wheel (${p.wheel ? 'on no sheet but as "RR", the up-pull on the middle: L-A-2; its size, from the car\'s line to the counterweight\'s,' : 'L-A-5 "compensation sheave", 2\'-5" at its ropes, its axle 4\'-1" over the floor; L-A-2: the up-pull on the middle;'} its make as the shuttles': ASSUMED)`, tag), of: p.name, C: 2 * R * a[0], vm: 2 * R * a[1], YA: p.wheel ? Math.max(D.axle, PT + R + i(1.25)) : D.axle, PT, tops: [HI, HI], slant: null, reach: (half + CH.bf - i(0.3)) / c - i(4) * g / c, mat: BK, carTag: 'rope', cwTag: 'rope' });
  // ---------------------------------------------------------------- the ladder: its foot on the door's side, leaning toward the car's buffer; two bars to the joint of its pipe hold it
  const top = p.cyl - (p.head ? 1 : 0.3), u0 = -2.17, lean = (-u0 - PIPE - i(1.6)) / (top - 274) /* (v2.22.6: to the cylinder's end, under its head: L-A-5, L-A-14) */, len = Math.hypot(1, lean), LL = (top - 274) * len, hw = i(8.6);
  const Q = new Kit(w, { o: T.at(u0, yOf(274), 0), z: T.dir(0, 0, 1), y: T.dir(lean / len, 1 / len, 0), d: T.dir(1 / len, -lean / len, 0) }, `${p.name}: the ladder to the car's buffer (L-A-2 note 2, "buffer steel rung ladders by others"; 1'-6" wide by L-A-2, its foot and lean by ${p.no > 47 ? 'L-A-14' : 'L-A-5'}; its iron ASSUMED)`, tag);
  for (const s of [-1, 1]) { Q.collide = true; Q.box(s * hw, i(0.9), -i(1), s * (hw + i(0.375)), LL, i(1), 'steel_primer', 'a side bar', 'ladder'); Q.collide = false; }
  for (let y = 1; y < LL - 0.2; y += 1) Q.turn([0, y, 0], 'z', [[-hw, i(0.4)], [hw, i(0.4)]], 'steel_primer', 'a rung', 'ladder');
  const H = kit("what holds the ladder to the buffer's pipe (ASSUMED)"), he = p.joint - 1.2, bh = i(2.5), ql = (he - 274) * len, front = (y: number) => u0 + (y - 274) * lean + i(1.37) * len;
  for (const s of [-1, 1]) { const v0 = Math.min(s * (PIPE + i(0.05)), s * (PIPE + i(0.4))), v1 = Math.max(s * (PIPE + i(0.05)), s * (PIPE + i(0.4)));
    H.prism(O, X, UP, N, [[front(he), yOf(he)], [PIPE * 0.6, yOf(he)], [PIPE * 0.6, yOf(he + bh)], [front(he + bh), yOf(he + bh)]], v0, v1, BK, 'a bar beside the pipe', 'ladder'); Q.box(Math.min(s * (PIPE + i(0.05)), s * (hw + i(0.375))), ql, i(1), Math.max(s * (PIPE + i(0.05)), s * (hw + i(0.375))), ql + bh, i(1.36), BK, 'its foot on the side bar', 'ladder'); bolt(H, [-0.62, he + i(1.25), s * (PIPE + i(0.4))], [0, 0, -s], UP, i(0.35), 0.625, 'a bolt', true); }
  // ---------------------------------------------------------------- at the walls: the governor's rope with its weight in a frame, the selector's tape with its own
  { const [gu, gv, out] = p.gov, gy = 278.7, a = T.dir(...out), src = `${p.name}: the governor rope's tension weight (Manual No. 20, figures 1.12 and 1.13; as the shuttles', 3' high, 20" wide; its place by the car's rail ASSUMED)`, F2 = new Kit(w, { o: T.at(gu, yOf(gy), gv), z: T.dir(1, 0, 0), y: UP, d: a }, src, tag); tension(F2, 7, 'governor');
    for (const s of [-1, 1]) F2.turn(O, 'd', s < 0 ? [[-i(1.7), i(0.6)], [-i(0.65), i(0.6)]] : [[i(0.65), i(0.6)], [i(1.7), i(0.6)]], 'steel', 'the pin', 'governor'); F2.fine = true;
    F2.turn(O, 'd', [[-i(0.65), i(6.4)], [-i(0.3), i(5.8)], [i(0.3), i(5.8)], [i(0.65), i(6.4)]], 'steel', 'the wheel', 'governor'); F2.fine = false;
    for (const s of [-1, 1]) F2.turn([s * i(6.03), 0, 0], 'y', [[0, i(0.22)], [HI - gy, i(0.22)]], 'steel', "the governor's rope", 'rope'); }
  { const [tu, tv, out] = p.tape, S = new Kit(w, { o: T.at(tu, yOf(274), tv), z: T.dir(1, 0, 0), y: UP, d: T.dir(...out) }, `${p.name}: the selector's driving tape with its weight (Manual No. 20, figure 4.25; a post by the wall; place and sizes ASSUMED)`, tag), W = i(4);      // (d: to the wall, 4" behind the tape)
    S.box(-i(2.5), 0, W - i(0.3), i(2.5), 4.6, W, BK, 'the post', 'tape'); for (const s of [-1, 1]) S.box(s * i(2.2), 0, W - i(1.9), s * i(2.5), 4.6, W - i(0.3), BK, "the post's flange", 'tape');
    S.box(-i(2), 1.6, -i(1), i(2), 2.7, i(1), BK, 'the weight', 'tape'); S.box(-i(0.6), 2.7, -i(0.2), i(0.6), 3.05, i(0.2), 'steel', 'its hook', 'tape'); S.box(-i(0.6), 3.05, -i(0.03), i(0.6), HI - 274, i(0.03), 'steel', 'the tape', 'rope'); S.box(-i(0.8), 1.9, i(1), i(0.8), 2.4, W - i(0.3), BK, "the weight's shoe on the post", 'tape'); }
}
