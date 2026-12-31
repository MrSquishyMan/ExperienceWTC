// TOWER A: the pits of the shuttle elevators: 5, 6, 7, 16 and 17 at B4 (v2.20.15), 1 - 4, 8 - 15 and 18 - 23 at B2 (v2.22.6: the same machinery, seventeen feet higher): the tie-down beams, the buffers' pipes, the rails' feet, the compensating wheel, the governor's and the
//   tape's weights, the ladder.  Sources, strings and what is assumed: data/tower_a/shuttle_pits.json.  (v2.21.6) On up through B3 (L-A-22): the counterweights' buffers, the cars' buffer pipes, rails, ropes, tape, ladder.  (v2.22.6) On up through B2: the cars' buffers' plungers, brackets at the slabs; all end under B1's floor.
//   Each car has a frame of its own: u from the car's middle toward its counterweight's wall, y up, v from the car's line toward the counterweight.
import D from '../../data/tower_a/shuttle_pits.json';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import type { Plane } from '../world/cutgeom';
import { Kit } from '../gen/kit';
import { boltAlong } from '../gen/bolt';
import type { P2 } from '../gen/plate';
import { yOf } from '../core/units';
import { clip, holed } from './fe50_pit';

const IN = 1 / 12, i = (v: number) => v * IN, UP: V3 = [0, 1, 0], BK = 'black_paint', PH = 'Roger Morse\'s photographs of the shuttles\' pits';
const WEB = i(5), CH = { d: 1.5, bf: i(3.95), tw: i(0.45), tf: i(0.625) }, BEAR = i(0.5);   // MC18x42.7, 10" between the webs
/** v2.22.6, B2's pits: up: how much higher; wall2: the wall over the pit's concrete; end: the wall behind the counterweight, by the lower and the upper row; narrow: a column's block beside the counterweight's beams; gov: the
 *  governor's weight [u, v, the wall behind it]; tape: the selector's tape's v; hold: what the rails' brackets hold on to [El, the wall, the divider (0: none), the wall by the counterweight's near rail, by its far one] */
interface Car { no: number; x: number; cw: number; line: number; dv: number; far: number; wall: number; up?: number; wall2?: number; end?: number[]; narrow?: boolean; gov?: number[]; tape?: number; /** (a plate of the steel stands out of the wall there) */ post?: number; hold: number[][] }

/** where a tie-down pair crosses a beam of the grating over 16 / 17: the beam stops there (shaft_grating.ts) */
export const UPPER = { z: D.cars[0].line, half: WEB + CH.bf, web: WEB + CH.tw, top: D.upper.top };

export function buildShuttlePits(w: World): { notes: string[] } {
  const n0 = w.solids.length; for (const c of D.cars as Car[]) pit(w, c);
  return { notes: [`the pits of elevators ${D.cars.map(c => c.no).join(', ')}: tie-down beams, buffers' pipes, compensating wheels, rails, weights, ladders (${w.solids.length - n0} solids)`] };
}

function pit(w: World, c: Car) {
  const m = Math.sign(c.cw - c.x), C = Math.abs(c.cw - c.x), tag = `elev:pit${c.no}`, W1 = c.wall, W2 = c.wall2 ?? c.wall, W0 = -c.far, [VL, VU] = c.end ?? [D.end, D.end], up0 = c.up ?? 0, cweb = c.narrow ? i(4.4) : WEB;
  const O: V3 = [c.x, 0, c.line], Z: V3 = [m, 0, 0], Dv: V3 = [0, 0, c.dv], L2 = 'L-A-2 rev 2, L-A-22 rev 2';
  const kit = (src: string) => new Kit(w, { o: O, z: Z, y: UP, d: Dv }, `elevator ${c.no}: ${src}`, tag);
  const E = (k: Kit, u0: number, e0: number, v0: number, u1: number, e1: number, v1: number, mat: string, what: string, t: string) => k.box(u0, yOf(e0), v0, u1, yOf(e1), v1, mat, what, t);
  const bolt = (k: Kit, p: V3, A: V3, X: V3, grip: number, d: number, what: string, tapped = false) => boltAlong(w, k.at(p[0], yOf(p[1]), p[2]), k.dir(...A), k.dir(...X), grip, d, { mat: BK, src: `${k.src}: ${what}`, tag: `${tag}:bolt`, tapped });
  const STEEL = D.steel + up0, P0 = STEEL + BEAR, PT = P0 + CH.d, UT = D.upper.top + up0, U0 = UT - CH.d, TOP = D.upper.hi, B = D.buffers;
  const T = kit(`the tie-down beams (${L2}; a pair of 18" channels, 42.7 lb: ASSUMED)`);
  /** a pair of channels back to back about the line at `at`, from a to b along `ax` */
  const pair = (ax: 'u' | 'v', at: number, a: number, b: number, e: number, what: string, web = WEB) => {
    for (const s of [-1, 1]) {
      const p = (x: number) => at + s * x, bx = (x0: number, x1: number, e0: number, e1: number, k: string) => ax === 'u' ? E(T, a, e0, p(x0), b, e1, p(x1), BK, `${what}: ${k}`, 'tiedown') : E(T, p(x0), e0, a, p(x1), e1, b, BK, `${what}: ${k}`, 'tiedown');
      T.collide = true; bx(web, web + CH.tw, e + CH.tf, e + CH.d - CH.tf, 'web'); T.collide = false;
      bx(web, web + CH.bf, e, e + CH.tf, 'flange'); bx(web, web + CH.bf, e + CH.d - CH.tf, e + CH.d, 'flange');
    }
  };
  const toe = WEB + CH.bf, ctoe = cweb + CH.bf, gap = i(0.12);
  pair('u', 0, W0 + i(0.6), W1 - i(0.6), P0, 'across under the car\'s rails and buffers'); pair('v', C, toe + gap, VL - i(0.6), P0, 'under the counterweight\'s rails and buffers', cweb);
  pair('u', 0, W0 + i(0.6), W2 - i(0.6), U0, 'the upper row, across'); pair('v', C, toe + gap, VU - i(0.6), U0, 'the upper row, by the counterweight', cweb);
  // their ends: a plate on the wall, bolted; the bearing plates on the support steel
  for (const e of [P0, U0]) {
    for (const [u, s] of [[W0, 1], [e === P0 ? W1 : W2, -1]] as const) {
      E(T, u, e, -toe, u + s * i(0.6), e + CH.d, toe, BK, 'an end plate on the wall', 'tiedown');
      if (s < 0 || c.no === 5) for (const v of [-i(7.6), i(7.6)]) for (const y of [0.4, 1.1]) bolt(T, [u + s * i(0.6), e + y, v], [-s, 0, 0], UP, i(0.6), 0.625, 'an end plate\'s anchor', true);
    }
    { const V1 = e === P0 ? VL : VU; E(T, C - ctoe, e === P0 ? e + 0.16 : e /* (over the end plate of the beam it bears on) */, V1 - i(0.6), Math.min(C + ctoe, e === P0 ? W1 : W2), e + CH.d, V1, BK, 'an end plate on the wall', 'tiedown'); }
  }
  const bear = (u: number, v: number, a: number, b: number) => E(T, u - a, STEEL, v - b, u + a, P0, v + b, BK, 'a bearing plate on the support steel', 'tiedown');
  bear(-3.8, 0, 0.3, toe); bear(0, 0, 0.3, toe); bear(3.2, 0, 0.3, toe); for (const v of [1.25, B.cwMiddle, 5.63]) bear(C, v, ctoe, 0.25);
  // ---------------------------------------------------------------- the buffers' pipes, down between the channels, a collar of two plates on them
  const Q = kit(`a buffer's pipe: "buffer blocking" (L-A-22; ${PH}: a pipe down between the tie-down channels, a collar on them; its size ASSUMED)`); Q.fine = true;
  const bufs: { u: number; v: number; r: number; k: string }[] = [...[-1, 1].map(s => ({ u: s * B.car, v: 0, r: i(4.3125), k: 'the car\'s' })), ...[-1, 1].map(s => ({ u: C, v: B.cwMiddle + s * B.cw, r: i(3.3125), k: 'the counterweight\'s' }))];
  const c0 = PT, c1 = PT + i(1), c2 = PT + i(2.6), c3 = PT + i(3.6);
  for (const q of bufs) {
    const h = q.r + i(2.6), foot = STEEL + i(0.75), f = q.v ? Math.min(i(4.9), cweb - i(0.1)) : i(4.9), head = q.v ? UT : Math.min(TOP, 284.4 + up0);
    E(Q, q.u - f, STEEL, q.v - f, q.u + f, foot, q.v + f, BK, `${q.k}: its base plate, on the support steel`, 'buffer');
    for (const [a, b] of [[foot, c0], [c1, c2], [c3, head]]) Q.turn([q.u, 0, q.v], 'y', [[yOf(a), q.r], [yOf(b), q.r]], BK, `${q.k}: the pipe`, 'buffer');
    for (const [a, b] of [[c0, c1], [c2, c3]]) E(Q, q.u - h, a, q.v - h, q.u + h, b, q.v + h, BK, `${q.k}: a collar plate`, 'buffer');
    for (const a of [-1, 1]) for (const b of [-1, 1]) bolt(Q, [q.u + a * (h - i(1.1)), c3, q.v + b * (h - i(1.1))], [0, -1, 0], [1, 0, 0], c3 - c0, 0.75, 'a collar\'s bolt', true);
    // (v2.22.6: out of the car's pipes their plungers: L-A-22: 7" thick to El 290.2)
    if (!q.v && head < TOP) for (const [a, b, r, k] of [[head, head + i(1.4), 3.95, 'the gland on it'], [head + i(1.4), D.buffers.plunger[0], 3.5, 'its plunger'], [D.buffers.plunger[0], D.buffers.plunger[1], 1.6, 'its bumper']] as const) Q.turn([q.u, 0, q.v], 'y', [[yOf(a), i(r)], [yOf(b), i(r)]], k === 'its plunger' ? 'steel' : BK, `${q.k}: ${k}`, 'buffer');
  }
  // (v2.21.6) the counterweight's two buffers stand on the upper row (L-A-22: a collar 1'-1" wide at El 273.7, a cylinder 11" thick to El 279.4, a head 1'-6" wide, the plunger 6" thick to 284.1)
  const H = kit(`a buffer of the counterweight (L-A-22 rev 2, scaled; its make ASSUMED)`); H.fine = true;
  for (const q of bufs) if (q.v) {
    const h = 0.64, hb = 0.545 /* (clear of the channels' webs) */, e1 = UT + i(1), e2 = 279.4 + up0, e3 = 280.4 + up0, r = 0.46, at = (y: number, p: number, what: string, y2: number) => { if (y < TOP) H.turn([q.u, 0, q.v], 'y', [[yOf(y), p], [yOf(Math.min(y2, TOP)), p]], BK, what, 'buffer'); };
    E(H, q.u - h, UT, q.v - h, q.u + h, e1, q.v + h, BK, 'its base plate on the upper channels', 'buffer');
    for (const a of [-1, 1]) for (const b of [-1, 1]) bolt(H, [q.u + a * hb, e1, q.v + b * hb], [0, -1, 0], [1, 0, 0], i(1) + CH.tf, 0.75, 'a bolt of its base');
    at(e1, r + i(0.6), 'a ring at its foot', e1 + i(0.7)); at(e1 + i(0.7), r, 'its cylinder', e2 - i(1)); at(e2 - i(1), r + i(0.7), 'a ring under its head', e2);
    if (e2 < TOP) E(H, q.u - 0.74, e2, q.v - 0.75, q.u + 0.74, e3, q.v + 0.75, BK, 'its head', 'buffer'); at(e3, 0.36, 'the gland on its head', e3 + i(1.2)); at(e3 + i(1.2), 0.26, 'its plunger', 284.1 + up0);
  }
  // ---------------------------------------------------------------- the rails: each stands on a plate over the channels; a clip behind it at the upper row
  const rail = (k: Kit, p: P2, ax: 'u' | 'v', n: number, b: number, d: number, t: number, foot: number) => {
    const q = (a: number, s: number, e: number): [number, number, number] => ax === 'u' ? [p[0] + n * a, e, p[1] + s] : [p[0] + s, e, p[1] + n * a], bx = (a0: number, s0: number, e0: number, a1: number, s1: number, e1: number, mat: string, what: string) => E(k, ...q(a0, s0, e0), ...q(a1, s1, e1), mat, what, mat === 'steel' ? 'rail' : 'bracket');
    const f = PT + i(0.75), head = i(1.6), wide = Math.min(ctoe, W1 - C - (up0 ? 0.36 : 0));   // (B2's: clear of the sprinklers' ring along the wall)
    if (ax === 'u') bx(-i(2), -toe, PT, d + foot, toe, f, BK, 'its foot, a plate over the channels'); else bx(-i(2), -wide, PT, d + foot, wide, f, BK, 'its foot, a plate over the channels');
    k.collide = true; bx(0, -b / 2, f, i(0.5), b / 2, TOP, 'steel', 'its back'); k.collide = false;
    bx(i(0.5), -t / 4, f, d - head, t / 4, TOP, 'steel', 'its web'); bx(d - head, -t / 2, f, d, t / 2, TOP, 'steel', 'its nose');
    for (const s of [-1, 1]) { bx(i(0.5), s * (t / 4 + i(0.02)), f, i(0.875), s * b / 2, f + i(5), BK, 'an angle, the rail to its foot'); bx(i(0.875), s * (t / 4 + i(0.02)), f, d - head - i(0.05), s * b / 2, f + i(0.375), BK, 'an angle, the rail to its foot'); }
    { const q0 = ax === 'u' ? WEB : cweb; bx(-i(0.375), -q0, U0 + 0.5, 0, q0, U0 + 1, BK, 'the plate between the upper channels that holds it'); }
  };
  const RC = kit('the car\'s rail (L-A-15, L-A-19; a 5 1/2" x 5" T, 30 lb: ASSUMED)'), RW = kit('the counterweight\'s rail (L-A-15, L-A-19; a 5" x 3 1/2" T: ASSUMED)');
  for (const s of [-1, 1]) { rail(RC, [s * 4.217, 0], 'u', -s, i(5.5), i(5), i(0.75), i(1.5)); rail(RW, [C, B.cwMiddle + s * 2.63], 'v', -s, i(5), i(3.5), i(0.625), i(1.5)); }
  // (v2.22.6) over the upper row a bracket at each slab, and halfway where the shaft goes on: the car's rails to the wall and to the beam between two hoistways, the counterweight's to the wall
  for (const [e, wall, div, near, away] of c.hold) {
    for (const [s, to] of [[1, wall], [-1, div]] as const) { if (!to) continue; const b = 4.217, T8 = i(0.375), gap = to - b, X2 = (a: number, v0: number, e0: number, b2: number, v1: number, e1: number, what: string) => E(RC, s * a, e0, v0, s * b2, e1, v1, BK, what, 'bracket');
      X2(b, -i(4.2), e, b + T8, i(4.2), e + i(5), "a bracket's plate behind it"); if (gap > i(1)) { X2(to - T8, -i(4.2), e, to, i(4.2), e + i(5), "a bracket's plate on the wall or the beam"); X2(b + T8, -i(4.2), e + i(2.3), to - T8, i(4.2), e + i(2.7), "a bracket's arm"); } }
    for (const [s, to] of [[-1, near], [1, away]] as const) { const v0 = B.cwMiddle + s * 2.63; E(RW, C - i(2.5), e, v0, to, e + i(5), v0 + s * i(0.375), BK, "a bracket's arm, back to the wall", 'bracket'); E(RW, to - i(0.375), e, v0 + s * i(0.375), to, e + i(5), v0 + s * i(4), BK, "a bracket's plate on the wall", 'bracket'); }
  }
  const vm = D.buffers.cwMiddle; wheel(w, { K: kit(`the compensating wheel (L-A-2: the "up-pull" between car and counterweight; Manual No. 20, figures 1.12, 1.13; ${PH}; its make scaled off them)`), of: `elevator ${c.no}`, C, vm, YA: D.axis + up0, PT, tops: [TOP, TOP], slant: P0, mat: 'steel', carTag: 'rope',
    bars: near => near ? [[D.buffers.car, 0, i(4.3125)], [C, vm - D.buffers.cw, i(3.3125)]] : [[-D.buffers.car, 0, i(4.3125)], [C, vm + D.buffers.cw, i(3.3125)]] });
  // ---------------------------------------------------------------- the ladder (L-A-22 "steel rung ladder", L-A-2 note 2): from the floor up to a pair of angles off the upper channels
  const fy = 264 + up0, ey = Math.min(TOP, 284.4 + up0) - 0.05, lu = c.no === 17 ? -i(2.5) : 0 /* (clear of the grating's east beam) */, lean = 0.1875, v0 = -4.25, len = Math.hypot(1, lean), up: V3 = [0, 1 / len, lean / len * c.dv], out: V3 = [0, -lean / len, c.dv / len], LL = (ey - fy) * len;
  const R = new Kit(w, { o: [c.x + lu * m, yOf(fy), c.line + v0 * c.dv], z: Z, y: up, d: out }, `elevator ${c.no}: the steel rung ladder to the head of the car's buffers (${L2}; its width and its iron ASSUMED; red primer as at car 23 A, ${PH})`, tag), hw = i(8);
  for (const s of [-1, 1]) { R.collide = true; R.box(s * hw, i(0.9), -i(1), s * (hw + i(0.375)), LL, i(1), 'steel_primer', 'a side bar', 'ladder'); R.collide = false; }
  for (let y = 1; y < LL - 0.2; y += 1) R.turn([0, y, 0], 'z', [[-hw, i(0.4)], [hw, i(0.4)]], 'steel_primer', 'a rung', 'ladder');
  const LK = kit('the angles that hold the ladder\'s top to the upper channels (ASSUMED)'), LE = U0 + CH.tf, vt = v0 + (LE + 0.1 - fy) * lean;
  for (const s of [-1, 1]) {
    const a = lu + s * (hw + i(0.4)), b = lu + s * (hw + i(0.65)), d = lu + s * (hw + i(2.9)), e = -(WEB + CH.tw) - i(0.25);
    E(LK, a, LE, vt - i(3), b, LE + 0.24, e, BK, 'its upright leg', 'ladder'); E(LK, b, LE, vt - i(3), d, LE + i(0.25), e, BK, 'its flat leg', 'ladder');
    bolt(LK, [lu + s * (hw + i(1.8)), LE + i(0.25), -toe + i(1.6)], [0, -1, 0], [1, 0, 0], i(0.25) + CH.tf, 0.625, 'its bolt to the channel\'s flange');
  }
  // ---------------------------------------------------------------- at the wall: the governor's rope with its weight in a frame, the selector's tape with its own
  const G = kit(`the governor rope's tension weight (Manual No. 20, figures 1.12 and 1.13; ${PH}: a casting 3' high and 20" wide with the rope's wheel in its upper half, between two guides; its place at the wall ASSUMED)`), [gu, gv, gw] = c.gov ?? [W1 - i(7), -1.803, W1], gy = 268.7 + (up0 ? up0 - 0.3 /* (its bracket under the sprinklers' ring) */ : 0);
  const TG = new Kit(w, { o: G.at(gu, yOf(gy), gv), z: G.dir(0, 0, 1), y: UP, d: G.dir(1, 0, 0) }, G.src, tag); tension(TG, 7, 'governor', undefined, c.gov ? 7 : 7 + (W2 - gw) * 12, up0 ? 12.55 : undefined);
  for (const s of [-1, 1]) TG.turn([0, 0, 0], 'd', s < 0 ? [[-i(1.7), i(0.6)], [-i(0.65), i(0.6)]] : [[i(0.65), i(0.6)], [i(1.7), i(0.6)]], 'steel', 'the pin', 'governor'); TG.fine = true;
  TG.turn([0, 0, 0], 'd', [[-i(0.65), i(6.4)], [-i(0.3), i(5.8)], [i(0.3), i(5.8)], [i(0.65), i(6.4)]], 'steel', 'the wheel', 'governor'); TG.fine = false;
  for (const s of [-1, 1]) G.turn([gu, 0, gv + s * i(6.03)], 'y', [[yOf(gy), i(0.22)], [yOf(TOP), i(0.22)]], 'steel', 'the governor\'s rope', 'rope');
  const S = kit(`the selector's driving tape with its weight (Manual No. 20, figure 4.25; ${PH}: a post by the wall; place and sizes ASSUMED)`), tv = c.tape ?? -3.157, WT = c.post ?? W1, tu = WT - i(4), y0 = 264 + up0, lift = up0 ? up0 + 0.8 /* (its weight over the ring) */ : 0, fl = i(up0 ? 0.6 : 1.9), hp = i(up0 ? 2.4 : 2.5);
  E(S, WT - i(0.3), y0, tv - hp, WT, 268.6 + lift, tv + hp, BK, 'the post', 'tape'); for (const s of [-1, 1]) E(S, WT - fl, y0, tv + s * (hp - i(0.3)), WT - i(0.3), 268.6 + lift, tv + s * hp, BK, 'the post\'s flange', 'tape');
  E(S, tu - i(1), 265.6 + lift, tv - i(2), tu + i(1), 266.7 + lift, tv + i(2), BK, 'the weight', 'tape'); E(S, tu - i(0.2), 266.7 + lift, tv - i(0.6), tu + i(0.2), 267.05 + lift, tv + i(0.6), 'steel', 'its hook', 'tape');
  E(S, tu - i(0.03), 267.05 + lift, tv - i(0.6), tu + i(0.03), TOP, tv + i(0.6), 'steel', 'the tape', 'rope'); E(S, tu + i(1), 265.9 + lift, tv - i(0.8), WT - i(0.3), 266.4 + lift, tv + i(0.8), BK, 'the weight\'s shoe on the post', 'tape');
}

/** v2.20.18 (the user: "still never enlarged any counter weights"): a governor rope's tension weight as Roger Morse's photographs have it (car 1 A: beside its block's 8" courses 3' high, 20" wide): two plates with the rope's wheel
 *  between them, four round holes about its pin, a toothed edge down each side; under it a solid casting with a sunk panel; two guides, barred at foot and head, held off the wall `wall` inches behind it.  Its thickness, 4", ASSUMED.
 *  F: about the wheel's pin: z along the wall, d toward it */
export function tension(F: Kit, wall: number, tag: string, src = 'the governor rope\'s tension weight', high = wall /* (the wall behind its upper bracket) */, foot = 13.4 /* (how far its brackets' plates reach) */) {
  const X: V3 = [1, 0, 0], N: V3 = [0, 0, 1], O: V3 = [0, 0, 0], b = (z0: number, y0: number, d0: number, z1: number, y1: number, d1: number, what: string) => F.box(i(z0), i(y0), i(d0), i(z1), i(y1), i(d1), BK, `${src}: ${what}`, tag);
  for (const s of [-1, 1]) for (const t of [-1, 1]) for (const q of holed([[Math.min(0, s * 10), Math.min(0, t * 9)], [Math.max(0, s * 10), Math.min(0, t * 9)], [Math.max(0, s * 10), Math.max(0, t * 9)], [Math.min(0, s * 10), Math.max(0, t * 9)]], [s * 3.1, t * 2.9], 1.15, 12)) F.prism(O, X, UP, N, q.map(([z, y]): P2 => [i(z), i(y)]), -i(2.1), -i(1.7), BK, `${src}: its front plate, four holes about the pin`, tag);
  b(-10, -9, 1.7, 10, 9, 2.1, 'its back plate'); b(-0.35, -9, -2.35, 0.35, 9, -2.1, 'a rib'); for (const s of [-1, 1]) { b(s * 0.35, -0.35, -2.35, s * 10, 0.35, -2.1, 'a rib'); b(s * 9.6, -9, -1.7, s * 10, 9, 1.7, 'its side'); }
  F.turn(O, 'd', [[-i(2.95), i(0.8)], [-i(2.35), i(0.95)]], BK, `${src}: the pin's head`, tag);
  F.collide = true; b(-10, -27, -1.9, 10, -9, 2.1, 'its lower half, solid'); F.collide = false; b(-10, -10.6, -2.3, 10, -9, -1.9, 'the edge of its panel'); b(-10, -27, -2.3, 10, -25.4, -1.9, 'the edge of its panel'); for (const s of [-1, 1]) b(s * 8.6, -25.4, -2.3, s * 10, -10.6, -1.9, 'the edge of its panel');
  for (const s of [-1, 1]) {
    for (let y = -26; y < 7; y += 1.5) F.prism(O, X, UP, N, ([[10, y], [10.45, y + 0.35], [10, y + 1.1]] as P2[]).map(([z, v]): P2 => [i(s * z), i(v)]), -i(2.1), -i(1.5), BK, `${src}: a tooth of its edge`, tag);
    for (const y of [-26, 6.5]) b(s * 10, y, -0.9, s * 10.8, y + 1.8, 0.9, 'a shoe on its guide');
    b(s * 10.85, -41, -1.4, s * 11.25, 24, 1.4, 'a guide'); b(s * 11.25, -41, -0.2, s * 12.6, 24, 0.2, 'a guide'); for (const [y, W] of [[-33.5, wall], [15, high]]) { b(s * 11.25, y, 0.2, s * 11.6, y + 3, W - 0.3, 'a bracket of its guide'); b(s * 9.8, y, W - 0.3, s * foot, y + 3, W, 'a bracket of its guide, on the wall'); }
  }
  for (const y of [-41, 21.5]) b(-12.6, y, -1.8, 12.6, y + 2.5, -1.4, 'the bar across its guides');
}

/** what a wheel needs: K: a kit with its origin on the car's rope (z along u, d along v), the counterweight's rope at (C, vm); YA: the axle's El; PT: the tie-down channels' top;
 *  tops: how high the two ropes go (car, counterweight); slant: the foot of the slanting channels its rails stand on, or null: on plates across to the inner channels, `reach` from its middle;
 *  bars: the two pipes that the flat bar on each side runs between: [u, v, radius] */
export interface Wheel { K: Kit; of: string; C: number; vm: number; YA: number; PT: number; tops: [number, number]; slant: number | null; reach?: number; mat: string; carTag: string; cwTag?: string; bars?: (near: boolean) => [number, number, number][] }
/** the compensating wheel between the car's and the counterweight's falls (v2.20.16: F.E. 50's too, at its own size) */
export function wheel(w: World, q0: Wheel) {
  const { K, C, vm, YA, PT, mat: ST } = q0, len = Math.hypot(C, vm), R = len / 2, M0: V3 = [C / 2, yOf(YA), vm / 2], sc = Math.min(1, R / 2.6);      // (sc: a smaller wheel's housing)
  // l along from the car's fall to the counterweight's, p across; A, B, L of the kit's prisms: (l, y, p)
  const l: V3 = [C / len, 0, vm / len], p: V3 = [-vm / len, 0, C / len], F = new Kit(w, { o: K.at(...M0), z: K.dir(...l), y: UP, d: K.dir(...p) }, K.src, K.tag);
  const X: V3 = [1, 0, 0], N: V3 = [0, 0, 1], O: V3 = [0, 0, 0], r = i(0.625), HW = i(2.4), PG = i(1.9), RO = R + i(0.75), RR = R - r, RI = R - i(3), WB = i(0.6), M = 120 /* (v2.20.18: 60 showed its flats from close by) */, h = Math.PI / M, T9 = Math.tan(h);
  const axes = (a: number): [V3, V3] => [[Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0]], pt = (q: number, a: number): P2 => [q * Math.cos(a), q * Math.sin(a)];
  // the wheel: a rim with two grooves, a disc with ten round holes, ten ribs, a hub
  for (let k = 0; k < M; k++) {
    const [A, B] = axes(2 * h * k), seg = (a: number, b: number): P2[] => [[a, -a * T9], [b, -b * T9], [b, b * T9], [a, a * T9]];
    F.prism(O, A, B, N, seg(RI, RR), -HW, HW, ST, 'the rim', 'comp:wheel');
    for (const [a, b] of [[-HW, -PG / 2 - r], [-PG / 2 + r, PG / 2 - r], [PG / 2 + r, HW]]) F.prism(O, A, B, N, seg(RR, RO), a, b, ST, 'the rim, a groove for each rope', 'comp:wheel');
  }
  const t18 = Math.tan(Math.PI / 10), rc = R - i(8.4), n5 = M / 10, arc: P2[] = [pt(RI, -n5 * h), ...Array.from({ length: n5 }, (_, q) => pt(RI / Math.cos(h), (2 * q + 1 - n5) * h)), pt(RI, n5 * h)], hub = sc < 1 ? i(3.4) : i(7), rb = sc < 1 ? i(0.9) : i(1.2), re = sc < 1 ? RI - i(0.02) : RI, rw = sc < 1 ? 8.8 : 10;
  for (let k = 0; k < 10; k++) {
    const [A, B] = axes(Math.PI * (2 * k + 1) / 10), [E1, F1] = axes(Math.PI * k / 5);
    F.prism(O, A, B, N, [[i(2), -i(2) * t18], [rc, -rc * t18], [rc, rc * t18], [i(2), i(2) * t18]], -WB, WB, ST, 'its disc', 'comp:wheel');
    for (const q of holed([[rc, -rc * t18], ...arc, [rc, rc * t18]], [R - i(5.8), 0], i(1.9), 16)) F.prism(O, A, B, N, q, -WB, WB, ST, 'its disc, round a hole', 'comp:wheel');
    for (const s of [-1, 1]) F.prism(O, E1, F1, N, [[hub + i(0.06), -rb], [re, -i(0.5)], [re, i(0.5)], [hub + i(0.06), rb]], Math.min(s * WB, s * i(1.9)), Math.max(s * WB, s * i(1.9)), ST, 'a rib of its disc', 'comp:wheel');
  }
  F.fine = true; for (const s of [-1, 1]) { F.turn(O, 'd', [[s * WB, hub], [s * i(3.6), hub]], ST, 'the hub', 'comp:wheel'); F.turn(O, 'd', [[s * i(3.6), i(2.2)], [s * i(5), i(2.2)]], 'steel', 'the shaft', 'comp:wheel'); } F.fine = false;
  // the housing: a plate each side with a round opening, a bar across it under the bearing, peaked; a top plate, a guard over the rim on each side, a bottom plate
  const P1 = i(5), T = i(0.5), HD = 0.95 * sc, Y0 = -(YA - PT) - 0.45, YS = R + 0.16, YP = R + 0.32, RP = i(11) * sc, NP = 24, bare: P2[] = [[-HD, Y0], [HD, Y0], [HD, YS], [0, YP], [-HD, YS]];
  const round: P2[] = Array.from({ length: NP }, (_, k) => pt(RP, 2 * Math.PI * k / NP)), bar = clip(clip(round, 0, 1, i(3)), 0, -1, i(3)), W = 'the wheel\'s housing';
  for (const s of [-1, 1]) {
    const z0 = Math.min(s * P1, s * (P1 + T)), z1 = Math.max(s * P1, s * (P1 + T)), o0 = s * (P1 + T), rib = (a: P2, b: P2, t: number, d: number) => {
      const q = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P2 = [(b[1] - a[1]) / q * t / 2, -(b[0] - a[0]) / q * t / 2];
      F.prism(O, X, UP, N, [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], Math.min(o0, o0 + s * d), Math.max(o0, o0 + s * d), BK, `${W}: a rib`, 'comp');
    };
    for (const q of holed(bare, [0, 0], RP, NP)) F.prism(O, X, UP, N, q, z0, z1, BK, `${W}: a side plate, open round the shaft`, 'comp');
    F.prism(O, X, UP, N, bar, z0, z1, BK, `${W}: the bar across the opening`, 'comp');
    const bw = Math.min(i(5.5), HD - i(0.65));   // (a small wheel's: between its side plate's lips)
    F.box(-bw, -i(2.8), o0, bw, i(2.8), o0 + s * i(0.75), BK, 'the shaft\'s bearing', 'comp');
    for (const e of [-1, 1]) {
      F.box(e * HD, Y0, o0, e * (HD - i(0.5)), YS - i(1.5), o0 + s * i(1.5), BK, `${W}: the lip of a side plate`, 'comp');
      rib([e * i(6.5) * sc, i(12) * sc], [e * i(rw) * sc, R - 0.05], i(0.4), i(1)); rib([e * i(6.5) * sc, -i(12) * sc], [e * i(rw) * sc, -R + 0.35], i(0.4), i(1));
      for (const b of [-i(1.7), i(1.7)]) boltAlong(w, F.at(e * (bw - i(1.3)), b, o0 + s * i(0.75)), F.dir(0, 0, -s), UP, i(1.25), 0.75, { mat: BK, src: `${F.src}: a bearing's bolt`, tag: `${F.tag}:bolt`, tapped: true });
    }
  }
  const up = (a: P2, b: P2, t: number): P2[] => [a, b, [b[0], b[1] + t], [a[0], a[1] + t]];
  for (const e of [-1, 1]) {
    F.prism(O, X, UP, N, up([0, YP], [e * HD, YS], i(0.4)), -P1 - T - i(1.4), P1 + T + i(1.4), BK, `${W}: its top plate`, 'comp');
    const g0: P2 = [e * (HD + i(0.05)), YS], g1: P2 = sc < 1 ? [e * (R - 0.3), Math.sqrt((R + 0.16) ** 2 - (R - 0.3) ** 2)] : [e * 2.62, R - 0.9 * sc];
    F.prism(O, X, UP, N, up(g0, g1, i(0.4)), -P1 - T, P1 + T, BK, 'the guard over the rim', 'comp'); for (const s of [-1, 1]) F.prism(O, X, UP, N, up([g0[0], g0[1] - i(3)], [g1[0], g1[1] - i(3)], i(3)), Math.min(s * P1, s * (P1 + T)), Math.max(s * P1, s * (P1 + T)), BK, 'the guard over the rim: its side', 'comp');
  }
  F.box(-HD, Y0 - i(0.5), -P1 - T - i(1.4), HD, Y0, P1 + T + i(1.4), BK, `${W}: its bottom plate`, 'comp');
  // the slanting channels under it, from web to web; what the wheel's frame rides on: a T rail on each side, a bar from each to the buffers' pipes
  const G = new Kit(w, { o: K.at(C / 2, 0, vm / 2), z: K.dir(...l), y: UP, d: K.dir(...p) }, q0.slant === null ? K.src : `${q0.of}: the slanting tie-down channels (L-A-2; 12" channels ASSUMED; ${PH})`, K.tag), g0 = i(7.6), d0 = yOf((q0.slant ?? 0) + CH.tf + i(0.6)), d1 = q0.slant === null ? yOf(PT) : d0 + 1, web = WEB + CH.tw + i(0.1);
  // in the frame's terms v = vm / 2 + l vm / len + p C / len >= web; u = C / 2 + l C / len - p vm / len <= C - web
  const cut: Plane[] = [[0, -C / len, -vm / len, vm / 2 - web], [0, -vm / len, C / len, C / 2 - web]];
  for (const s of [-1, 1]) {
    const beam = (a: number, b: number, y0: number, y1: number) => { const q = [s * a, s * b].sort((x, y) => x - y); G.prism(O, UP, N, X, [[y0, q[0]], [y1, q[0]], [y1, q[1]], [y0, q[1]]], -R, R, BK, 'one of them', 'tiedown', cut); };
    if (q0.slant !== null) { beam(g0, g0 + i(0.4), d0 + i(0.5), d1 - i(0.5)); beam(g0, g0 + i(3), d0, d0 + i(0.5)); beam(g0, g0 + i(3), d1 - i(0.5), d1); }
    // the rail: its foot over the channel, up past the housing; its head piece to its fellow over the peak
    const q = (a: number) => s * a, b0 = i(7.5), top = yOf(YA) + YP + i(1.2), f = d1 + i(0.5);
    G.box(-i(4), d1, q(g0), i(4), f, q(q0.reach ?? g0 + i(3)), BK, 'the guide rail\'s foot', 'comp');
    G.box(-i(2), f, q(b0), i(2), top, q(b0 + i(0.45)), 'steel', 'the wheel\'s guide rail', 'rail'); G.box(-i(0.3), f, q(P1 + T + i(1.6)), i(0.3), top, q(b0), 'steel', 'the wheel\'s guide rail', 'rail');
    for (const y of sc < 1 ? [YA - R + 0.35, YA + R - 0.6] : [YA - 2.35, YA + 2.5]) for (const e of [-1, 1]) G.box(e * i(0.38), yOf(y), q(P1 + T), e * i(1.6), yOf(y) + i(5), q(b0 - i(0.6)), BK, 'a guide shoe\'s jaw', 'comp');
    if (!q0.bars) {   // (F.E. 50: no pipes beside it: two gussets hold the rail upright on its foot)
      G.prism([0, f, 0], [0, 0, s], UP, X, [[b0 + i(0.45), 0], [b0 + i(4), 0], [b0 + i(0.45), 1.1]], -i(0.2), i(0.2), BK, 'a gusset at the guide rail\'s foot', 'comp');
      continue;
    }
    const [pa, pb] = q0.bars(s < 0), at = (u: number, v: number): P2 => [(u - C / 2) * C / len + (v - vm / 2) * vm / len, -(u - C / 2) * vm / len + (v - vm / 2) * C / len];
    const a = at(pa[0], pa[1]), b = at(pb[0], pb[1]), a1: P2 = [a[0], a[1] - s * (pa[2] + i(0.02))], b1: P2 = [b[0], b[1] - s * (pb[2] + i(0.02))], D0 = Math.hypot(b1[0] - a1[0], b1[1] - a1[1]), t: V3 = [(b1[0] - a1[0]) / D0, 0, (b1[1] - a1[1]) / D0], n: V3 = [-t[2] * -s, 0, t[0] * -s], ye = yOf(YA + 1.45 * sc), mid = -a1[0] / t[0], pm = a1[1] + t[2] * mid;
    G.prism([a1[0], 0, a1[1]], n, UP, t, [[0, ye], [i(0.375), ye], [i(0.375), ye + i(3)], [0, ye + i(3)]], -i(4), D0 + i(4), BK, 'the flat bar from the guide rail to the buffers\' pipes', 'comp');
    const gapTo = Math.abs(pm) - i(0.375) / Math.abs(t[0]) - (b0 + i(0.45)) - i(sc < 1 ? 0.2 : 0.07); if (gapTo > 0.006) G.box(-i(1.2), ye, q(b0 + i(0.45)), i(1.2), ye + i(3), q(b0 + i(0.45) + gapTo), BK, 'the block between bar and rail', 'comp');
  }
  G.box(-i(2), yOf(YA) + YP + i(1.2), -i(7.95), i(2), yOf(YA) + YP + i(1.7), i(7.95), BK, 'the head piece across the guide rails\' tops', 'comp');
  // the two ropes: under the wheel, up to the car and to the counterweight
  const RPS = `${q0.of}: a compensating rope (two: Manual No. 20, figure 4.23, ${PH}; 1 1/4": ASSUMED)`, H = new Kit(w, F.f, RPS, F.tag), be = Math.PI / M, oct = Array.from({ length: 12 }, (_, j) => pt(r, Math.PI * j / 6)), far = (R + r) * Math.tan(be);
  for (const g of [-PG / 2, PG / 2]) {
    for (const s of [-1, 1]) H.prism([s * R, 0, g], X, N, UP, oct, 0, q0.tops[s < 0 ? 0 : 1] - YA, 'steel', s < 0 ? 'up to the car' : 'up to the counterweight', s < 0 ? q0.carTag : q0.cwTag ?? 'rope');
    for (let k = 0; k <= M / 2; k++) {
      const a = 2 * be * k, A: V3 = [Math.cos(a), -Math.sin(a), 0], L: V3 = [-Math.sin(a), -Math.cos(a), 0], cutR = (s: number): Plane => [-Math.sin(be), 0, s * Math.cos(be), R * Math.sin(be)];
      H.prism([A[0] * R, A[1] * R, g], A, N, L, oct, k ? -far : 0, k < M / 2 ? far : 0, 'steel', 'round the wheel', 'rope', [...(k ? [cutR(-1)] : []), ...(k < M / 2 ? [cutR(1)] : [])]);
    }
  }
}
