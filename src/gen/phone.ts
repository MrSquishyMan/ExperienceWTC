// Generator: a wall telephone of the sixties to nineties (v2.19.1): its base, tapered toward the front, the handset on it, bowed, with a round cup at each end, and the coiled cord between
// them.  After the freight elevators' own (the user's picture 002554: "a white phone with a rounded handset on a tapered base, its coiled cord hanging out of the box").  Sizes ASSUMED: a
// handset of the time is about 8 1/4" long.  The user: "just need to look like actual phones and need cords".
import type { V3 } from '../core/math';
import type { P2 } from './plate';
import type { Solid } from '../world/world';
import type { Kit } from './kit';

const i = (v: number) => v / 12;
/** o: how far out of the wall (inches) -> the frame's d: s: +1 the frame's d comes out of the wall, -1 it goes in */
const place = (d0: number, s: number) => (o: number) => d0 + s * i(o);

/** the handset, upright, its cups toward the wall; (z, y): its middle, d0: the plane its cups rest on */
export function handset(K: Kit, z: number, y: number, d0: number, s: number, mat: string, tag: string) {
  const D = place(d0, s), W = 'its handset', two = (a: number, b: number): [number, number] => [Math.min(D(a), D(b)), Math.max(D(a), D(b))];
  // the handle: a bow of ten lengths, its edges taken off by a thinner layer each side
  const N = 10, C = (k: number): P2 => { const t = k / N * 2 - 1; return [2.75 * t, 1.62 - 0.62 * t * t]; }, half = (k: number) => 0.36 + 0.07 * Math.abs(k / N * 2 - 1);
  const edge = (k: number, by: number): P2[] => { const [a, o] = C(k), p = C(Math.max(0, k - 0.5)), q = C(Math.min(N, k + 0.5)), l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: P2 = k === 0 || k === N ? [0, 1] : [-(q[1] - p[1]) / l, (q[0] - p[0]) / l], h = half(k) - by; return [[a + n[0] * h, o + n[1] * h], [a - n[0] * h, o - n[1] * h]]; };
  for (let k = 0; k < N; k++) for (const [z0, z1, by] of [[-0.4, 0.4, 0], [0.4, 0.55, 0.07], [-0.55, -0.4, 0.07], [0.55, 0.63, 0.17], [-0.63, -0.55, 0.17]]) {
    const [a0, a1] = edge(k, by), [b0, b1] = edge(k + 1, by);
    K.prism([z, y, d0], [0, 1, 0], [0, 0, s], [1, 0, 0], [a0, b0, b1, a1].map(([u, v]): P2 => [i(u), i(v)]), i(z0), i(z1), mat, W, tag);
  }
  for (const e of [-1, 1]) {   // a cup: a shallow bowl, its rim to the wall, a dark face with its holes behind the rim
    const P: P2[] = [[0.02, 0.78], [0.14, 0.9], [0.55, 0.93], [0.85, 0.86], [1.1, 0.68], [1.24, 0.42]], c: V3 = [z, y + e * i(3.2), 0];
    const flat: [number, number, number] = [0, -e, i(0.45)];   // (cut off flat where the handle comes to it)
    K.turn(c, 'd', P.map(([o, r]): P2 => [D(o), i(r)]), mat, `${W}: ${e > 0 ? 'the receiver' : 'the transmitter'}`, tag, flat); const [f0, f1] = two(-0.02, 0.02); K.turn(c, 'd', [[f0, i(0.62)], [f1, i(0.62)]], 'black_paint', `${W}: a cup's holes`, tag, flat);
  }
  // where the cord goes in, at the foot
  K.turn([z, 0, D(0.55)], 'y', [[y - i(4.45), i(0.14)], [y - i(4.14), i(0.2)]], mat, `${W}: the cord's grommet`, tag);
}
/** its foot, where the cord hangs on */
const foot = (y: number) => y - i(4.53);

/** the base on the wall and its two rests: (z, y): the handset's middle; its cups stand REST out of the wall */
export const REST = 1.35;
export function phoneBase(K: Kit, z: number, y: number, d0: number, s: number, mat: string, tag: string) {
  const D = place(d0, s), W = 'its base';
  const L: [number, number, number, number, number, number][] = [[0, 0.5, 1.7, 1.62, 4.3, 4.2], [0.5, 0.95, 1.62, 1.38, 4.2, 3.9]];   // (two steps, each smaller to its front)
  for (const [o0, o1, w0, w1, h0, h1] of L) {
    const l = o1 - o0, side = (w: number, v: number, n: 0 | 1): [number, number, number, number][] => [1, -1].map(e => { const q = Math.hypot(l, w - v), k = [0, 0, (w - v) / q * s, 0] as [number, number, number, number]; k[n] = e * l / q; k[3] = i(w) * l / q + (w - v) / q * s * D(o0); return k; });
    K.prism([z, y, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [[-i(w0), -i(h0)], [i(w0), -i(h0)], [i(w0), i(h0)], [-i(w0), i(h0)]], Math.min(D(o0), D(o1)), Math.max(D(o0), D(o1)), mat, W, tag, [...side(w0, w1, 0), ...side(h0, h1, 1)]);
  }
  for (const e of [-1, 1]) {   // a rest: a round cup's seat, with an ear each side
    K.turn([z, y + e * i(3.2), 0], 'd', [[D(0.95), i(0.98)], [D(1.18), i(0.86)]], mat, `${W}: a rest for the handset`, tag);
    for (const q of [-1, 1]) K.box(z + q * i(0.98), y + e * i(3.2) - i(0.34), Math.min(D(0.95), D(1.75)), z + q * i(1.12), y + e * i(3.2) + i(0.34), Math.max(D(0.95), D(1.75)), mat, `${W}: an ear of a rest`, tag);
  }
  K.box(z - i(0.18), y + i(1.75), Math.min(D(0.95), D(1.3)), z + i(0.18), y + i(2.05), Math.max(D(0.95), D(1.3)), 'steel', `${W}: its hook switch`, tag);
}
/** the coiled cord, from its hole beside the base's foot to the handset's foot, hanging between them; `down`, `out`: how far its middle hangs (inches).  -> its fixed end and its other one, in the
 *  frame's terms: they lie level along the wall, so that the cord can be drawn out along that line (AWTCLift, AWTCDoor) */
export function phoneCord(K: Kit, z: number, y: number, d0: number, s: number, mat: string, tag: string, side = 1, down = 6, out = 1): { parts: Solid[]; a: V3; b: V3 } {
  const first = K.w.solids.length, D = place(d0, s), O = REST + 0.55, y0 = foot(y), A: V3 = [side * 1.88, 0, 0], R = Math.abs(A[0]) / 2, leg = down - R, all = 2 * leg + Math.PI * R;
  // (two lengths hanging down with a round bend between them, all of it leaning out)
  const q = (t: number): V3 => { const u = Math.max(0, Math.min(1, t)) * all, a = (u - leg) / R, [x, y1] = u <= leg ? [2 * R, u] : u >= all - leg ? [0, all - u] : [R + R * Math.cos(a), leg + R * Math.sin(a)], e = 1 - y1 / down; return [side * x, -y1, out * (1 - e * e)]; };
  // the coil about that line: 34 turns of a wire 1/8" thick, 3/8" across; each eighth of a turn a straight length
  const T = 34, M = T * 8, at = (k: number): V3 => {
    const t = 0.03 + 0.94 * k / M, p = q(t), a = q(t - 0.01), b = q(t + 0.01), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), u: V3 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l];
    const g = Math.hypot(u[1], u[0]), n: V3 = [-u[1] / g, u[0] / g, 0], m: V3 = [u[1] * n[2] - u[2] * n[1], u[2] * n[0] - u[0] * n[2], u[0] * n[1] - u[1] * n[0]], w = 2 * Math.PI * k / 8, r = 0.17 * Math.min(1, k / 8, (M - k) / 8);
    return [0, 1, 2].map(j => p[j] + r * (Math.cos(w) * n[j] + Math.sin(w) * m[j])) as V3;
  };
  const P = [q(0), ...Array.from({ length: M + 1 }, (_, k) => at(k)), q(1)], F = (p: V3): V3 => [z + i(p[0]), y0 + i(p[1]), D(O + p[2])];
  const way = (k: number): V3 => { const a = P[k], b = P[k + 1], v: V3 = [b[0] - a[0], b[1] - a[1], s * (b[2] - a[2])], l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  for (let k = 0; k + 1 < P.length; k++) {
    const a = P[k], b = P[k + 1], v: V3 = [b[0] - a[0], b[1] - a[1], s * (b[2] - a[2])], l = Math.hypot(...v); if (l < 1e-6) continue; const L = v.map(x => x / l) as V3, e: V3 = Math.abs(L[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0];
    const A1: V3 = [L[1] * e[2] - L[2] * e[1], L[2] * e[0] - L[0] * e[2], L[0] * e[1] - L[1] * e[0]], g = Math.hypot(...A1), X = A1.map(x => x / g) as V3, Y: V3 = [L[1] * X[2] - L[2] * X[1], L[2] * X[0] - L[0] * X[2], L[0] * X[1] - L[1] * X[0]];
    // (its ends mitred to the lengths before and after it)
    const mitre = (o: V3): V3 => { const m: V3 = [L[0] + o[0], L[1] + o[1], L[2] + o[2]], h = Math.hypot(...m); return [X, Y, L].map(q => (q[0] * m[0] + q[1] * m[1] + q[2] * m[2]) / h) as V3; }, more: [number, number, number, number][] = [];
    if (k) { const m = mitre(way(k - 1)); more.push([-m[0], -m[1], -m[2], 0]); } if (k + 2 < P.length) { const m = mitre(way(k + 1)); more.push([m[0], m[1], m[2], m[2] * i(l)]); }
    K.prism(F(a), X, Y, L, Array.from({ length: 6 }, (_, j): P2 => [i(0.06) * Math.cos(Math.PI * (j + 0.5) / 3), i(0.06) * Math.sin(Math.PI * (j + 0.5) / 3)]), -i(k ? 0.09 : 0), i(l + (k + 2 < P.length ? 0.09 : 0)), mat, 'its coiled cord', `${tag}:cord`, more);
  }
  return { parts: K.w.solids.slice(first), a: F(q(0)), b: F(q(1)) };
}
