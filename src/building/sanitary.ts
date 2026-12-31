// TOWER A, the toilets below grade (v2.21.10, the user: "restrooms need work: finishes, fixtures and piping after other bathroom drawings; better toilets, seats, urinals, sinks; mirrors, towel / trash cabinets (tall, in the wall)"):
//   the fixtures and fittings after A-AB-214 rev 7, "Typical Toilet Plans and Elevations": the mirrors in metal frames (2'-0" high from 4'-0" over the basins; the full-length one 2'-0" x 5'-0" from 1'-0"), soap dispensers over the basins,
//   the towel cabinets with their receptacles recessed in the wall (from 1'-3" to 5'-9"), paper holders (2'-2"), napkin vendor and disposals, bumper coat hooks, the stainless access doors (1'-0 3/4" square at 1'-4 3/4"), the 1 1/2" hand rail (2'-9"),
//   the urinals' lips 2'-0" over the floor, the basins' rims 2'-8", the partitions from 1'-0" to 5'-10".  Makes are on no sheet: ASSUMED.  Used by each level (b3_sanitary.ts); a level says where.
import type { V3 } from '../core/math';
import { mover } from '../gen/door';
import { Kit } from '../gen/kit';
import { openLater } from '../gen/openings';
import type { P2 } from '../gen/plate';
import { World } from '../world/world';
import { mitred } from './b6_elec';

const i = (v: number) => v / 12, CHINA = 'china', M = 'satin_chrome', SS = 'satin_chrome', PANEL = 'enamel_grey', X: V3 = [1, 0, 0], Y: V3 = [0, 1, 0], Z: V3 = [0, 0, 1];
export type Poly = P2[];
export interface Ctx { w: World; /** what its sources are */ src: string; /** b3 */ lv: string; /** the letters in its valves' names: CW-B3-... */ up: string }
const T = (st: P2[]): P2[] => st.map(([a, b]) => [i(a), i(b)]);
/** an outline round a centre (inches): a half-width, how far to the back and to the front; `n` flats, one of them square to the wall at the back */
const egg = (a: number, back: number, front: number, n = 28): Poly => Array.from({ length: n }, (_, k) => { const t = 2 * Math.PI * (k + 0.5) / n, s = Math.sin(t), c = Math.cos(t), r = 1 / Math.hypot(s / a, c / (c > 0 ? back : front)); return [r * s, -r * c] as P2; });
/** how far a rounded rectangle [x0, y0, x1, y1] (the axis in it) reaches along a direction; r: its corners' radius at y0 and at y1 */
const reach = ([x0, y0, x1, y1]: number[], r0: number, r1: number, c: number, s: number) => {
  const q = Math.min(c > 1e-9 ? x1 / c : c < -1e-9 ? x0 / c : 1e9, s > 1e-9 ? y1 / s : s < -1e-9 ? y0 / s : 1e9), x = q * c, y = q * s, r = s < 0 ? r0 : r1, cx = c < 0 ? x0 + r : x1 - r, cy = s < 0 ? y0 + r : y1 - r;
  if (r < 1e-6 || (c < 0 ? x > cx : x < cx) || (s < 0 ? y > cy : y < cy)) return q; const b = c * cx + s * cy, d = b * b - (cx * cx + cy * cy - r * r); return d > 0 ? b + Math.sqrt(d) : q;
};
/** the directions at which outlines round one axis are taken: n round about, and each rectangle's corners' ends */
const rays = (n: number, R: number[], r0: number, r1: number) => { const [x0, y0, x1, y1] = R, P: P2[] = [[x0 + r0, y0], [x0, y0 + r0], [x1 - r0, y0], [x1, y0 + r0], [x0 + r1, y1], [x0, y1 - r1], [x1 - r1, y1], [x1, y1 - r1], ...[1, 2, 3].flatMap(k => { const g = k * Math.PI / 8, c = Math.cos(g), s = Math.sin(g); return ([[x0 + r0 - r0 * c, y0 + r0 - r0 * s], [x1 - r0 + r0 * c, y0 + r0 - r0 * s], [x0 + r1 - r1 * c, y1 - r1 + r1 * s], [x1 - r1 + r1 * c, y1 - r1 + r1 * s]] as P2[]); })], A = [...Array.from({ length: n }, (_, k) => 2 * Math.PI * (k + 0.5) / n), ...P.map(([a, b]) => (Math.atan2(b, a) + 2 * Math.PI) % (2 * Math.PI))].sort((a, b) => a - b); return A.filter((a, k) => !k || a - A[k - 1] > 0.02).map(a => [Math.cos(a), Math.sin(a)] as P2); };
type Station = [at: number, outer: number, inner: number, shift?: number];
/** a hollow (or solid) shape round an axis: `ax`: [across, beside, along], O a point of the axis (the kit's, ft); an outline S and an inner one, scaled at each station along the axis (inches), the axis itself moved `shift` beside; shaded as the round
 *  thing it is (Solid.smooth: the game and the page); `skip`: facets left out; `cut`: planes [across, beside, along, c] (inches) beyond which nothing stands */
export function shell(K: Kit, O: V3, ax: [V3, V3, V3], S: Poly, st: Station[], mat: string, what: string, tag: string, o: { inner?: Poly; skip?: number[]; cut?: [number, number, number, number][] } = {}) {
  const In = o.inner ?? S, n = S.length, m2 = (P: Poly, k: number): P2 => { const p = P[k % n], q = P[(k + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]), m: P2 = [(q[1] - p[1]) / L, -(q[0] - p[0]) / L]; return m[0] * (p[0] + q[0]) + m[1] * (p[1] + q[1]) < 0 ? [-m[0], -m[1]] : m; };
  const at = (P: Poly) => P.map((_, k): [P2, P2] => { const a = m2(P, (k + n - 1) % n), b = m2(P, k), c = m2(P, (k + 1) % n), mid = (u: P2, v: P2): P2 => { const x = u[0] + v[0], y = u[1] + v[1], l = Math.hypot(x, y); return [x / l, y / l]; }; return [a[0] * b[0] + a[1] * b[1] > 0.75 ? mid(a, b) : b, b[0] * c[0] + b[1] * c[1] > 0.75 ? mid(b, c) : b]; }), NO = at(S), NI = at(In);   // (each facet's normals at its two edges)
  const w0 = K.at(...O), W = ax.map(v => K.dir(...v)) as [V3, V3, V3], dt = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /** how a wall of the shape leans between two stations: its normal's part along the axis, from its scales and its facet's distance */
  const lean = (h: number, s0: number, s1: number, l0: number, l1: number, my: number, d0: number, d1: number) => { const g = (h * (s1 - s0) + my * (d1 - d0)) / (l1 - l0); return -g / Math.hypot(1, g); };
  for (let j = 0; j + 1 < st.length; j++) {
    const [l0, o0, i0, d0 = 0] = st[j], [l1, o1, i1, d1 = 0] = st[j + 1]; if (l1 - l0 < 1e-6) continue; const hollow = i0 > 0 && i1 > 0;
    for (let k = 0; k < n; k++) {
      if (o.skip?.includes(k)) continue; const p = S[k], q = S[(k + 1) % n], u = In[k], v = In[(k + 1) % n], P = (a: P2, s: number, d: number, l: number): V3 => [i(a[0] * s), i(a[1] * s + d), i(l)];
      const A = [P(p, o0, d0, l0), P(q, o0, d0, l0), P(q, o1, d1, l1), P(p, o1, d1, l1)], B = hollow ? [P(u, i0, d0, l0), P(v, i0, d0, l0), P(v, i1, d1, l1), P(u, i1, d1, l1)] : [P([0, 0], 1, d0, l0), P([0, 0], 1, d1, l1)], all = [...A, ...B], c = [0, 1, 2].map(x => all.reduce((s, a) => s + a[x], 0) / all.length) as V3;
      const lo = [0, 1].map(x => Math.min(...all.map(a => a[x]))), hi = [0, 1].map(x => Math.max(...all.map(a => a[x]))), more: [number, number, number, number][] = [];
      const plane = (a: V3, b: V3, e: V3) => { const f = [0, 1, 2].map(x => b[x] - a[x]), g = [0, 1, 2].map(x => e[x] - a[x]); let N: V3 = [f[1] * g[2] - f[2] * g[1], f[2] * g[0] - f[0] * g[2], f[0] * g[1] - f[1] * g[0]]; const L = Math.hypot(...N); if (L < 1e-12) return; N = N.map(x => x / L) as V3; let h = dt(N, a); if (dt(N, c) > h) { N = N.map(x => -x) as V3; h = -h; } if (Math.max(Math.abs(N[0]), Math.abs(N[1])) > 1 - 1e-9) return; more.push([...N, h]); };
      plane(A[0], A[1], o0 * Math.hypot(...p) > o1 * Math.hypot(...p) ? A[3] : A[2]); if (hollow) plane(B[0], B[1], B[2]); plane(A[0], A[3], hollow ? B[i0 > 1e-6 ? 0 : 3] : B[0]); plane(A[1], A[2], hollow ? B[1] : B[0]);
      if (j === st.length - 2 && o.cut) for (const [a, b, e, h] of o.cut) more.push([a, b, e, i(h)]);
      const so = K.prism(O, ax[0], ax[1], ax[2], [[lo[0], lo[1]], [hi[0], lo[1]], [hi[0], hi[1]], [lo[0], hi[1]]], i(l0), i(l1), mat, what, tag, more); so.seams = 63;
      const mo = m2(S, k), mi = m2(In, k), ho = mo[0] * p[0] + mo[1] * p[1], hi2 = mi[0] * u[0] + mi[1] * u[1], own = (inner: boolean, t: number) => { const a = st[t], b = st[t + 1]; if (!a || !b || b[0] - a[0] < 1e-6 || inner && !(a[2] > 0 && b[2] > 0)) return null; const m = inner ? mi : mo; return lean(inner ? hi2 : ho, a[inner ? 2 : 1], b[inner ? 2 : 1], a[0], b[0], m[1], a[3] ?? 0, b[3] ?? 0); };
      const ends = [false, true].map(inner => { const me = own(inner, j) ?? 0, near = (x: number | null) => x !== null && Math.abs(x - me) < 0.75 ? (x + me) / 2 : me; return [near(own(inner, j - 1)), near(own(inner, j + 1))]; });
      so.smooth = (Q, F) => {
        const r: V3 = [Q[0] - w0[0], Q[1] - w0[1], Q[2] - w0[2]], a = dt(r, W[0]) * 12, l = dt(r, W[2]) * 12, f = Math.max(0, Math.min(1, (l - l0) / (l1 - l0))), b = dt(r, W[1]) * 12 - (d0 + (d1 - d0) * f), g = [dt(F, W[0]), dt(F, W[1]), dt(F, W[2])], flat = Math.hypot(g[0], g[1]); if (flat < 0.15) return null;
        const s = (g[0] * mo[0] + g[1] * mo[1]) / flat, inner = s < 0; if (Math.abs((g[0] * (inner ? mi : mo)[0] + g[1] * (inner ? mi : mo)[1]) / flat) < 0.995 || inner && !hollow || o.cut?.some(e => dt([e[0], e[1], e[2]], g as V3) > 0.995)) return null;
        const e = inner ? u : p, e2 = inner ? v : q, dx = e2[0] - e[0], dy = e2[1] - e[1], den = a * dy - b * dx, t = Math.abs(den) < 1e-9 ? 0.5 : Math.max(0, Math.min(1, (b * e[0] - a * e[1]) / den)), [n0, n1] = (inner ? NI : NO)[k], x = n0[0] * (1 - t) + n1[0] * t, y = n0[1] * (1 - t) + n1[1] * t, h = Math.hypot(x, y), z = ends[inner ? 1 : 0], nz = z[0] * (1 - f) + z[1] * f, c2 = Math.sqrt(Math.max(0, 1 - nz * nz)), sg = inner ? -1 : 1;
        const N = [x / h * c2 * sg, y / h * c2 * sg, nz * sg], R = [0, 1, 2].map(w => W[0][w] * N[0] + W[1][w] * N[1] + W[2][w] * N[2]) as V3; return dt(R, F) > 0.5 ? R : null;
      };
    }
  }
}
/** a valve that the hand works: `b`: its moving part, about the pivot p */
function works(w: World, K: Kit, b: World, p: V3, id: string, label: string, axis: V3, turns: number, spout: V3, half: V3, closer = false, drain?: V3) {
  const m = mover(w, b, () => ({ p, yaw: 0 })); w.vents.push({ unit: id, at: spout, out: [0, -1, 0], side: [1, 0, 0], half: [half[0], half[2]], v: 1.6, ...(drain ? { drain } : {}) }); w.sounders.push({ kind: 'water', of: id, at: spout });
  w.doors.push({ leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: 1, open: 0, target: 0, label, locked: '', reach: 0.2, ...(closer ? { closer: true } : {}), movers: [m], parts: m.parts, valve: { axis, turns }, plant: { id, kind: 'valve', system: id.slice(0, 2), normal: false } });
}
/** an exposed flush valve on a spud at height y0 (inches), 4 3/4" from the wall; the supply comes out of the wall beside it */
function flushValve(K: Kit, y0: number, what: string, r: number, id: string, spout: V3) {
  const D = i(4.75), O: V3 = [0, 0, D], c = y0 + 11.5, W = `${what}'s flush valve`;
  K.turn(O, 'y', T([[y0, r + 0.45], [y0 + 0.9, r + 0.45], [y0 + 1, r]]), M, `${W}: the nut on the spud`, 'valve'); K.turn(O, 'y', T([[y0 + 1, r], [c - 2.6, r]]), M, `${W}: its flush tube`, 'valve');
  K.turn(O, 'y', T([[c - 2.6, r + 0.3], [c - 1.7, r + 0.3], [c - 1.5, 1.1], [c + 0.9, 1.2], [c + 1, 1.5], [c + 2, 1.5], [c + 2.4, 1.15], [c + 2.6, 0.5]]), M, `${W}: its body and cover`, 'valve');
  K.turn([0, i(c), D], 'z', T([[1.215, 0.8], [2, 0.8], [2.1, 0.52], [3.9, 0.52]]), M, `${W}: its tailpiece and nut`, 'valve'); K.turn([i(4.75), i(c), 0], 'd', T([[0.01, 1.4], [0.12, 1.4], [0.35, 0.8], [0.35, 0.53], [3.6, 0.53], [3.6, 0.82], [6.1, 0.82], [6.3, 0.5]]), M, `${W}: the stop on its supply`, 'valve');
  K.turn([0, i(c), D], 'z', T([[-2.1, 0.55], [-1.215, 0.62]]), M, `${W}: its handle's nut`, 'valve');
  const b = new World('handle'), H = new Kit(b, { ...K.f, o: [0, 0, 0] }, K.src, K.tag); H.turn([0, 0, 0], 'z', T([[-3, 0.24], [-2.8, 0.36], [-0.82, 0.24]]), M, `${W}: its handle`, 'handle');
  const { z, y, d } = K.f, up = (d[1] * z[2] - d[2] * z[1]) * y[0] + (d[2] * z[0] - d[0] * z[2]) * y[1] + (d[0] * z[1] - d[1] * z[0]) * y[2];   // (its outer end goes down)
  works(K.w, K, b, K.at(-i(1.3), i(c), D), id, `the flush valve of ${what}`, d, Math.sign(up) * 0.04, spout, [i(1.2), 0, i(0.4)], true);
}
/** a floor-set closet, its bowl elongated, 14 3/4" to the rim, a black seat open in front */
export function closet(C: Ctx, o: V3, z: V3, d: V3, name: string, id: string) {
  const K = new Kit(C.w, { o, z, y: Y, d }, `${C.src}: ${name}`, `plumb:${C.lv}:fixture:closet`), D0 = 17.2, B = egg(7, 8, 10.8), N = 'a water closet', up: [V3, V3, V3] = [X, Z, Y], F = egg(4.7, 10.4, 8.4), at = (v: number): V3 => [0, 0, i(v)]; K.collide = true;
  shell(K, at(15.2), up, F, [[0, 1.1, 0], [0.7, 1.1, 0]], CHINA, `${N}: its foot`, 'bowl'); shell(K, at(15.2), up, F, [[0.7, 0.96, 0], [2, 0.9, 0], [4.5, 0.86, 0, -0.1], [7, 0.86, 0, 0], [9, 0.9, 0, 0.3]], CHINA, `${N}: its foot`, 'bowl');
  for (const s of [-1, 1]) K.turn([i(s * 4.86), 0, i(15)], 'y', T([[0.7, 0.3], [1.15, 0.29], [1.45, 0.16]]), CHINA, `${N}: the cap over a bolt of its foot`, 'bowl');
  shell(K, at(D0), up, B, [[9, 0.57, 0, -0.5], [9.6, 0.615, 0, -0.4]], CHINA, `${N}: its bowl`, 'bowl'); shell(K, at(D0), up, B, [[9.6, 0.615, 0.36, -0.4], [10.6, 0.73, 0.52, -0.2], [11.8, 0.86, 0.655], [13, 0.95, 0.735], [14.1, 1, 0.765], [14.5, 1, 0.77], [14.8, 0.975, 0.79]], CHINA, `${N}: its bowl`, 'bowl');
  K.collide = false; shell(K, at(D0), up, B, [[9.6, 0.13, 0, -2.2], [9.65, 0.13, 0, -2.2]], 'black_paint', `${N}: its outlet, under the water`, 'water'); shell(K, at(D0), up, B, [[9.66, 0.355, 0, -0.4], [10.2, 0.44, 0, -0.3]], 'glass', `${N}: the water in it`, 'water'); K.collide = true;
  // the shelf behind the rim, the spud on it: from the bowl's back flats to 3" from the wall
  const back = B.map((p, k) => [p, B[(k + 1) % B.length]] as const).filter(([p, q]) => p[1] < 0 && q[1] < 0 && Math.abs(p[0]) < 4.4 && Math.abs(q[0]) < 4.4), xs = back.flat().map(p => p[0]), lo = Math.min(...xs), hi = Math.max(...xs);
  for (const [p, q] of back) K.prism([0, 0, 0], X, Z, Y, [[i(p[0]), i(3)], [i(q[0]), i(3)], [i(q[0]), i(D0 + q[1])], [i(p[0]), i(D0 + p[1])]], i(13.4), i(14.8), CHINA, `${N}: the shelf behind its rim`, 'bowl').seams = 63;
  K.prism([0, 0, 0], X, Z, Y, [[i(lo), i(3.2)], [i(lo + 0.5), i(3)], [i(hi - 0.5), i(3)], [i(hi), i(3.2)], [i(hi - 0.5), i(8.4)], [i(lo + 0.5), i(8.4)]], i(9.02), i(13.4), CHINA, `${N}: its inlet`, 'bowl').seams = 63;
  // the seat, open in front, on its hinge
  const cut = [12, 13, 14]; shell(K, at(D0), up, B, [[15.1, 0.99, 0.68], [15.5, 1.03, 0.7], [15.85, 1.0, 0.72], [16, 0.95, 0.77]], 'black_gloss', `${N}: its seat, open in front`, 'seat', { skip: cut });
  for (const s of [-1, 1]) { K.box(i(s * 2.75 - 0.6), i(14.8), i(8.2), i(s * 2.75 + 0.6), i(15.6), i(9.0), M, `${N}: its seat's hinge`, 'seat'); K.turn([i(s * 2.75), i(15.6), i(8.6)], 'y', T([[0, 0.4], [0.2, 0.32], [0.28, 0.15]]), M, `${N}: its seat's hinge, the post's cap`, 'seat'); for (const t of [[4.6, 11.5], [4.2, 24.6]]) K.box(i(s * t[0] * 1.27 - 0.5), i(14.8), i(t[1]), i(s * t[0] * 1.27 + 0.5), i(15.1), i(t[1] + 0.9), 'rubber', `${N}: its seat's bumper`, 'seat'); }
  flushValve(K, 14.8, N, 0.75, id, K.at(0, i(12.4), i(D0 - 4.6)));
}
/** a wall-hung basin 20" x 18", its rim 2'-8" over the floor; its taps (the hot one on the left), its trap and stops */
export function basin(C: Ctx, o: V3, z: V3, d: V3, name: string, id: string, H = 32) {
  const K = new Kit(C.w, { o, z, y: Y, d }, `${C.src}: ${name}`, `plumb:${C.lv}:fixture:basin`), N = 'a wash basin', D0 = 10.6, R = [-10, 0.02 - D0, 10, 18 - D0], dir = rays(32, R, 0.4, 2.4), O: V3 = [0, 0, i(D0)]; K.collide = true;
  const oval: Poly = dir.map(([c, s]) => { const r = 1 / Math.hypot(c / 7, s / 5.2); return [r * c, r * s]; }), rim: Poly = dir.map(([c, s]) => { const r = reach(R, 0.4, 2.4, c, s); return [r * c, r * s]; }), f = (y: number) => H + y, up: [V3, V3, V3] = [X, Z, Y];
  shell(K, O, up, rim, [[f(-6.6), 0.38, 0], [f(-6), 0.46, 0]], CHINA, `${N}: its bowl`, 'bowl', { inner: oval }); shell(K, O, up, rim, [[f(-6), 0.46, 0.48], [f(-5.1), 0.56, 0.68], [f(-4), 0.7, 0.82], [f(-2.6), 0.88, 0.93], [f(-1.3), 0.98, 0.99], [f(-0.5), 1, 1.02], [f(-0.15), 0.997, 1.06], [f(0), 0.985, 1.11]], CHINA, `${N}: its bowl`, 'bowl', { inner: oval });
  // against the wall behind its bowl
  const g = [[-6, 0.46], [-5.1, 0.56], [-4, 0.7], [-2.6, 0.88]].map(([y, s]) => [D0 + R[1] * s, f(y)]); for (let k = 0; k < 3; k++) K.prism([0, 0, 0], Z, Y, X, T([[0.02, g[k][1]], [g[k][0], g[k][1]], [g[k + 1][0], g[k + 1][1]], [0.02, g[k + 1][1]]]), -i(3.75), i(3.75), CHINA, `${N}: its back, on its hanger on the wall`, 'bowl').seams = 63;
  K.turn(O, 'y', T([[f(-6), 1.15], [f(-5.9), 1.05]]), M, `${N}: its waste`, 'waste'); K.turn(O, 'y', T([[f(-5.9), 0.6], [f(-5.82), 0.6]]), 'black_paint', `${N}: its waste's strainer`, 'waste');
  // the taps, 8" apart, and the spout between them
  for (const s of [-1, 1]) { K.turn([i(s * 4), 0, i(2.6)], 'y', T([[H, 1], [H + 0.3, 0.95], [H + 0.5, 0.6], [H + 1.3, 0.5]]), M, `${N}: a tap`, 'tap');
    const cold = s < 0, b = new World('tap'), L = new Kit(b, { ...K.f, o: [0, 0, 0] }, K.src, K.tag); L.turn([0, 0, 0], 'y', T([[0.01, 0.5], [0.25, 0.62], [0.6, 0.62], [0.78, 0.45]]), M, `${N}: a tap's handle`, 'handle'); L.turn([0, 0, 0], 'y', T([[0.78, 0.36], [0.82, 0.36]]), cold ? 'equip_blue' : 'fa_red', `${N}: a tap's button`, 'handle');
    for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v: V3 = [p, 0, q]; L.prism([0, i(0.42), 0], [q, 0, p], Y, v, Array.from({ length: 12 }, (_, k) => [i(0.19) * Math.cos(Math.PI * (k + 0.5) / 6), i(0.17) * Math.sin(Math.PI * (k + 0.5) / 6)] as P2), i(0.59), i(1.2), M, `${N}: a tap's handle`, 'handle'); L.turn([i(p * 1.2), i(0.42), i(q * 1.2)], p ? 'z' : 'd', T((p + q > 0) ? [[0, 0.19], [0.12, 0.24], [0.26, 0.2], [0.34, 0.08]] : [[-0.34, 0.08], [-0.26, 0.2], [-0.12, 0.24], [0, 0.19]]), M, `${N}: a tap's handle, its knob`, 'handle'); }
    works(C.w, K, b, K.at(i(s * 4), i(H + 1.3), i(2.6)), `${cold ? 'CW' : 'HW'}-${C.up}-${id}-TAP`, `the ${cold ? 'cold' : 'hot'} water of ${N}`, [0, 1, 0], 2 * (cold ? 1 : -1), K.at(0, i(H + 1.45), i(6.75)), [i(0.3), 0, i(0.3)], false, K.at(0, i(H - 5.8), i(D0))); }
  K.turn([0, 0, i(2.6)], 'y', T([[H, 1.1], [H + 0.3, 1.05], [H + 0.5, 0.75], [H + 1.6, 0.7]]), M, `${N}: its spout's foot`, 'tap'); mitred(C.w, [K.at(0, i(H + 1.6), i(2.6)), K.at(0, i(H + 2.3), i(2.6)), K.at(0, i(H + 3), i(3.5)), K.at(0, i(H + 2.75), i(6)), K.at(0, i(H + 2.1), i(6.7)), K.at(0, i(H + 1.5), i(6.75))], i(0.45), M, `${C.src}: ${name}: ${N}: its spout`, `plumb:${C.lv}:fixture:basin:tap`);
  // the trap, and the two stops with their tubes
  K.turn(O, 'y', T([[H - 8.4, 0.625], [H - 7.1, 0.625], [H - 7.1, 0.95], [H - 6.6, 0.95]]), M, `${N}: its tailpiece`, 'trap'); const y = 19.4; mitred(C.w, [K.at(0, i(H - 8.4), i(D0)), K.at(0, i(y - 1.2), i(D0)), K.at(0, i(y - 2.2), i(D0 - 0.6)), K.at(0, i(y - 2.2), i(D0 - 2.4)), K.at(0, i(y - 1.2), i(D0 - 3)), K.at(0, i(y - 0.55), i(D0 - 3)), K.at(0, i(y), i(D0 - 3.6)), K.at(0, i(y), i(0.5))], i(0.62), M, `${C.src}: ${name}: ${N}: its trap`, `plumb:${C.lv}:fixture:basin:trap`);
  K.turn([0, i(y), 0], 'd', T([[0.01, 1.7], [0.12, 1.7], [0.5, 0.9]]), M, `${N}: the plate round its waste on the wall`, 'plate');
  for (const s of [-1, 1]) { K.turn([i(s * 4), i(y - 1), 0], 'd', T([[0.01, 1.1], [0.1, 1.1], [0.35, 0.55], [0.35, 0.34], [1.6, 0.34], [1.6, 0.5], [2.9, 0.5], [2.9, 0.2], [3.4, 0.2], [3.4, 0.62], [3.75, 0.62]]), M, `${N}: a stop`, 'stop'); K.turn([i(s * 4), 0, i(2.25)], 'y', T([[y - 0.5, 0.19], [f(-3.6), 0.19]]), M, `${N}: the tube to its tap`, 'stop'); }
}
/** a wall-hung urinal, its flat frame leaning, its lip 2'-0" over the floor (A-AB-214, elevation D); `waste`: how high over the floor its waste goes into the wall (inches) */
export function urinal(C: Ctx, o: V3, z: V3, d: V3, name: string, waste: number, id: string) {
  const K = new Kit(C.w, { o, z, y: Y, d }, `${C.src}: ${name}`, `plumb:${C.lv}:fixture:urinal`), N = 'a urinal', mid = 33.5, O: V3 = [0, i(mid), 0], out: [V3, V3, V3] = [X, Y, Z], R = [-7, -9.5, 7, 9.5], Q = [-5.3, -7.7, 5.3, 7.7], dir = [...rays(28, R, 2.4, 2.4)]; K.collide = true;
  const P: Poly = dir.map(([c, s]) => { const r = reach(R, 2.4, 2.4, c, s); return [r * c, r * s]; }), V: Poly = dir.map(([c, s]) => { const r = reach(Q, 3.6, 4.6, c, s); return [r * c, r * s]; }), k = Math.hypot(1, 4.4 / 19);
  shell(K, O, out, P, [[0.02, 1, 0], [1.6, 1, 0]], CHINA, `${N}: its back`, 'bowl', { inner: V }); shell(K, O, out, P, [[1.6, 1, 0.8], [3, 1, 0.9], [6, 1, 0.965], [15, 1, 1]], CHINA, `${N}: its bowl and its frame`, 'bowl', { inner: V, cut: [[0, 4.4 / 19 / k, 1 / k, 11.4 / k]] });
  { const L = rays(28, [-5.4, -5.18, 5.4, 5.2], 1, 3), W: Poly = L.map(([c, s]) => { const r = reach([-5.4, -5.18, 5.4, 5.2], 1, 3, c, s); return [r * c, r * s]; }); shell(K, [0, 0, i(5.2)], [X, Z, Y], W, [[18.2, 0.34, 0], [18.8, 0.46, 0], [20.2, 0.64, 0], [22, 0.84, 0], [24, 1, 0]], CHINA, `${N}: the body under its bowl`, 'bowl'); }
  K.collide = false; K.turn([0, 0, i(8)], 'y', T([[26.045, 0.95], [26.12, 0.85]]), M, `${N}: its strainer`, 'waste'); for (const [a, b] of [[0, 0], [0.42, 0], [-0.42, 0], [0, 0.42], [0, -0.42]]) K.turn([i(a), 0, i(8 + b)], 'y', T([[26.12, 0.12], [26.13, 0.12]]), 'black_paint', `${N}: a hole of its strainer`, 'waste');
  K.turn([0, 0, i(4.75)], 'y', T([[43, 1.35], [43.35, 1.3], [43.6, 1]]), CHINA, `${N}: its spud`, 'bowl'); flushValve(K, 43.6, N, 0.5, id, K.at(0, i(40), i(2.6)));
  mitred(C.w, [K.at(0, i(18.18), i(5.05)), K.at(0, i(waste - 1.3), i(5.05)), K.at(0, i(waste - 2.2), i(4.4)), K.at(0, i(waste - 2.2), i(3.4)), K.at(0, i(waste), i(2.3)), K.at(0, i(waste), i(0.45))], i(0.85), M, `${C.src}: ${name}: ${N}: its trap`, `plumb:${C.lv}:fixture:urinal:trap`); K.turn([0, i(waste), 0], 'd', T([[0.01, 1.95], [0.12, 1.95], [0.45, 1.15]]), M, `${N}: the plate round its waste on the wall`, 'plate');
}
/** a row of stalls along a wall's line: the kit's z along the fronts, d out from the stalls; `cuts`: the ends and the divisions (ft along z); `deep`: from the fronts back to the wall; `free`: the last division is a panel too, its first `free` ft short of the wall;
 *  `paper`: for each stall the side (0 the lower division, 1 the higher) its paper holder hangs on, `bin`: the napkin disposal on the other */
export function stalls(C: Ctx, o: V3, z: V3, d: V3, cuts: number[], deep: number, name: string, free = 0, paper: (0 | 1)[] = [], bin = false) {
  const w = C.w, K = new Kit(w, { o, z, y: Y, d }, `${C.src}: ${name}`, `arch:${C.lv}c:stall`), t = i(1), y0 = 1, y1 = i(70), TOP = i(76), DW = 2, n = cuts.length - 1, th = i(1.25), g = i(0.19), gh = i(0.4) /* (at the hinges: the leaf's edge, 3/4" thick, turns beside the pilaster) */, dt = i(0.75); K.collide = true; const post: [number, number][] = [], doors: [number, number][] = [];
  for (let k = 0; k < n; k++) { const m = (cuts[k] + cuts[k + 1]) / 2 + (n === 1 ? Math.max(0, i(2.2) - (cuts[1] - cuts[0] - DW) / 2) : 0) /* (v2.22.5: one narrow stall by a wall: room for the open door's hook) */; doors.push([m - DW / 2, m + DW / 2]); }
  for (let k = 0; k <= n; k++) post.push([k ? doors[k - 1][1] + g : cuts[0] + 0.002, k < n ? doors[k][0] - gh : cuts[n] + (free ? t : -0.002)]);
  for (const [a, b] of post) { K.box(a, 0, -th, b, TOP, 0, PANEL, 'a pilaster of the stalls', 'post'); K.box(a - (a < cuts[0] + 0.01 ? 0 : i(0.06)), 0.001, 0, b + i(0.06) > cuts[n] && !free ? b : b + i(0.06), i(3), i(0.06), M, "a pilaster's shoe", 'shoe'); K.box(a, 0.001, -th - i(0.06), b, i(3), -th, M, "a pilaster's shoe", 'shoe'); }
  K.box(cuts[0] + 0.002, TOP, -th - i(0.1), cuts[n] + (free ? t : -0.002), TOP + i(1.6), i(0.1), 'aluminum', "the stalls' head rail", 'rail');
  for (let k = 1; k <= n; k++) { if (k === n && !free) break; const c = cuts[k], a = k === n ? c : c - t / 2, short = k === n ? free : 0; K.box(a, y0, -deep + short + 0.004, a + t, y1, -th - i(0.12), PANEL, 'a partition between the stalls', 'panel'); for (const y of [i(16), i(64)]) { if (short < 0.02) for (const s of [0, 1]) K.box(s ? a + t : a - i(0.12), y, -deep + 0.004, s ? a + t + i(0.12) : a, y + i(2.5), -deep + i(1.6), M, "a partition's bracket on the wall", 'bracket'); for (const s of [0, 1]) K.box(s ? a + t : a - i(0.12), y, -th - i(1.6), s ? a + t + i(0.12) : a, y + i(2.5), -th - i(0.062), M, "a partition's bracket on the pilaster", 'bracket'); } }
  // what hangs on the divisions (or on the walls at the row's ends): the paper holder 2'-2" over the floor, 2'-5" from the wall; the napkin disposal
  const side = (k: number, s: 0 | 1) => { const e = k + s, c = cuts[e], inner = e > 0 && (e < n || free > 0), f = !inner ? c : e === n ? c : s ? c - t / 2 : c + t / 2; return new Kit(w, { o: K.at(f, 0, -deep + i(29)), z: K.dir(0, 0, 1), y: Y, d: K.dir(s ? -1 : 1, 0, 0) }, K.src, `arch:${C.lv}c:stall`); };
  paper.forEach((s, k) => { const Q = side(k, s), W = 'a paper holder (A-AB-214: 2\'-2" over the floor)', yp = i(26); Q.box(-i(2.9), yp - i(1.2), 0.001, i(2.9), yp + i(2.6), i(0.12), M, `${W}: its plate`, 'paper'); for (const e of [-1, 1]) Q.box(e < 0 ? -i(2.75) : i(2.55), yp - i(0.8), i(0.12), e < 0 ? -i(2.55) : i(2.75), yp + i(0.8), i(2.7), M, `${W}: an arm`, 'paper'); Q.turn([0, yp, i(2.05)], 'z', T([[-2.2, 2.05 - 0.15], [2.2, 2.05 - 0.15]]), 'paper_white', `${W}: the roll`, 'paper'); for (const e of [-1, 1]) Q.turn([i(e * 2.55), yp, i(2.05)], 'z', T(e > 0 ? [[-0.35, 0.55], [0, 0.55]] : [[0, 0.55], [0.35, 0.55]]), M, `${W}: its spindle`, 'paper'); Q.box(-i(2.5), yp + i(2.0), i(0.12), i(2.5), yp + i(2.12), i(3.2), M, `${W}: its hood`, 'paper');
    if (bin) { const J = side(k, s ? 0 : 1), U = 'a napkin disposal (A-AB-214: in the women\'s stalls)', yb = i(24); J.box(-i(3.8), yb, 0.001, i(3.8), yb + i(10), i(3.4), SS, `${U}: its box`, 'bin'); J.prism([0, 0, 0], Z, Y, X, [[0.001, yb + i(10)], [i(3.4), yb + i(10)], [i(0.6), yb + i(12.2)], [0.001, yb + i(12.2)]], -i(3.8), i(3.8), SS, `${U}: its lid`, 'bin'); J.box(-i(2.2), yb + i(7), i(3.4), i(2.2), yb + i(8.6), i(3.42), 'black_paint', `${U}: its label`, 'bin'); } });
  doors.forEach(([a, b], k) => {
    const wb = new World('stall'), L = new Kit(wb, { ...K.f, o: [0, 0, 0] }, K.src, K.tag), W = DW, H = y1 - y0, pin = dt / 2, dy = 0.0; L.collide = true;
    L.box(g, 0, -pin - i(0.0), W - g, H, -pin + dt, PANEL, "a stall's door", 'leaf'); for (const [y, v] of [[-i(0.08), i(2.2)], [H - i(2.2), H + i(0.08)]]) L.turn([0, 0, 0], 'y', [[y, i(0.17)], [v, i(0.17)]], M, "a stall's door, its hinge", 'leaf');
    L.box(W - i(4.6), H / 2 + i(1), -pin - i(0.45), W - i(0.6), H / 2 + i(2), -pin - i(0.0), M, "a stall's door, its latch", 'leaf'); L.turn([W - i(3), H / 2 + i(1.5), 0], 'd', [[-pin - i(0.95), i(0.42)], [-pin - i(0.45), i(0.42)]], M, "a stall's door, its latch's knob", 'knob'); L.turn([W - i(2.6), H / 2 - i(2.5), 0], 'd', [[-pin + dt, i(0.7)], [-pin + dt + i(0.12), i(0.7)], [-pin + dt + i(0.7), i(0.3)], [-pin + dt + i(0.95), i(0.55)], [-pin + dt + i(1.2), i(0.45)]], M, "a stall's door, its pull", 'knob');
    // the bumper coat hook (A-AB-214), at the head of the door's inside
    { const x = W / 2, y = H - i(5), f = -pin; L.box(x - i(0.6), y - i(1.1), f - i(0.1), x + i(0.6), y + i(1.1), f, M, "a stall's door: its bumper coat hook, the plate", 'hook'); L.box(x - i(0.2), y + i(0.3), f - i(2.2), x + i(0.2), y + i(0.7), f - i(0.1), M, "a stall's door: its bumper coat hook", 'hook'); L.turn([x, y + i(0.5), 0], 'd', [[f - i(2.75), i(0.36)], [f - i(2.6), i(0.44)], [f - i(2.2), i(0.44)]], 'rubber', "a stall's door: its hook's bumper", 'hook'); L.box(x - i(0.17), y - i(0.8), f - i(1.1), x + i(0.17), y - i(0.45), f - i(0.1), M, "a stall's door: its bumper coat hook, the lower prong", 'hook'); L.box(x - i(0.17), y - i(0.45), f - i(1.1), x + i(0.17), y - i(0.1), f - i(0.8), M, "a stall's door: its bumper coat hook, the lower prong", 'hook'); }
    const p = K.at(a, y0 + dy, -th / 2), turn = Math.sign(K.f.z[0] * K.f.d[2] - K.f.z[2] * K.f.d[0]), m = mover(w, wb, open => ({ p, yaw: open * Math.PI * 0.47 * turn }));
    w.doors.push({ leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: turn, open: 0, target: 0, label: 'the stall', locked: '', reach: W, movers: [m], parts: m.parts });
    for (const y of [y0 - i(0.6), y1 + i(0.1)]) K.box(a - gh, y, -th / 2 - i(0.3), a + i(0.45), y + i(0.5), -th / 2 + i(0.3), M, "a stall's door, its pivot on the pilaster", 'pivot'); K.box(b + g - 0.0, y0 + H / 2 + i(0.7), -th - i(0.7), b + g + i(1.2), y0 + H / 2 + i(2.3), -th, M, "a stall's door, the keeper of its latch", 'keeper');
  });
}
// ---- on the walls: a kit's o on the wall's face at the floor, z along the wall, d out of it
const wall = (C: Ctx, o: V3, z: V3, d: V3, what: string) => new Kit(C.w, { o, z, y: Y, d }, `A-AB-214 rev 7 (typical toilets; for these ${C.src})${what}`, `arch:${C.lv}c`);
/** a mirror in its metal frame: from y0 to y1 (ft), `wide` */
export function mirror(C: Ctx, o: V3, z: V3, d: V3, y0: number, y1: number, wide: number) {
  const K = wall(C, o, z, d, ': the mirror in its metal frame, detail Q'), a = wide / 2, f = i(0.75), t = i(0.6); K.box(-a + f, y0 + f, 0.002, a - f, y1 - f, i(0.3), 'mirror', 'a mirror', 'mirror');
  for (const [p, q, r, s] of [[-a, y0, a, y0 + f], [-a, y1 - f, a, y1], [-a, y0 + f, -a + f, y1 - f], [a - f, y0 + f, a, y1 - f]]) K.box(p, q, 0.002, r, s, t, SS, 'its frame', 'mirror');
}
/** a soap dispenser over a basin */
export function soap(C: Ctx, o: V3, z: V3, d: V3, y = i(39.5)) {
  const K = wall(C, o, z, d, ': a soap dispenser'); K.box(-i(2.6), y, 0.002, i(2.6), y + i(4.6), i(0.1), SS, 'a soap dispenser: its plate', 'soap'); K.box(-i(2.3), y + i(0.9), i(0.1), i(2.3), y + i(4.3), i(2.7), SS, 'a soap dispenser: its tank', 'soap'); K.box(-i(0.35), y + i(1.6), i(2.7), i(0.35), y + i(3.4), i(2.72), 'glass_dark', 'a soap dispenser: its gauge', 'soap');
  K.turn([0, 0, i(1.7)], 'y', [[y - i(0.75), i(0.42)], [y - i(0.6), i(0.5)], [y + i(0.35), i(0.5)], [y + i(0.35), i(0.3)], [y + i(0.9), i(0.3)]], 'black_paint', 'a soap dispenser: its valve, pushed up', 'soap'); K.turn([0, y + i(4.3), i(1.4)], 'y', [[0, i(0.35)], [i(0.12), i(0.28)]], SS, 'a soap dispenser: the cap it is filled by', 'soap');
}
/** the towel cabinet and receptacle, stainless, recessed `deep` (in) into the wall, 1'-5" x 4'-6" from 1'-3" */
export function towels(C: Ctx, o: V3, z: V3, d: V3, deep = 6) {
  const K = wall(C, o, z, d, ': the recessed towel cabinet & receptacle'), a = i(8.5), y0 = 1.25, y1 = 5.75, D = -i(deep), ti = i(0.06), N = 'the towel cabinet and receptacle', f = i(1), k = Math.abs(d[0]) > 0.5 ? 0 : 2, s = Math.sign(d[k]), m = K.at(0, (y0 + y1) / 2, 0);
  { const p = m[k] + 0.01 * s, q = m[k] + (D - 0.004) * s; openLater(C.w, { k: k as 0 | 2, c: m, from: Math.min(p, q), to: Math.max(p, q), rect: k === 0 ? [(y1 - y0) / 2 - i(0.4), a - i(0.4)] : [a - i(0.4), (y1 - y0) / 2 - i(0.4)], on: x => x.tag.startsWith(`arch:${C.lv}w:`) }); }
  const A = a - i(0.42), Y0 = y0 + i(0.42), Y1 = y1 - i(0.42); K.collide = true;
  K.box(-A, Y0, D, A, Y1, D + ti, SS, `${N}: its box`, 'towels'); for (const e of [-1, 1]) K.box(e < 0 ? -A : A - ti, Y0, D + ti, e < 0 ? -A + ti : A, Y1, 0, SS, `${N}: its box`, 'towels'); K.box(-A + ti, Y0, D + ti, A - ti, Y0 + ti, 0, SS, `${N}: its box`, 'towels'); K.box(-A + ti, Y1 - ti, D + ti, A - ti, Y1, 0, SS, `${N}: its box`, 'towels');
  for (const [p, q, r, u] of [[-a, y0, a, y0 + f], [-a, y1 - f, a, y1], [-a, y0 + f, -a + f, y1 - f], [a - f, y0 + f, a, y1 - f]]) K.box(p, q, 0.002, r, u, i(0.5), SS, `${N}: its trim`, 'towels');
  // from the top: the towels' door with its lock, the slot they are drawn from, the open throat over the bin, the bin
  const B = a - f - i(0.06), yT = 4.05, yS = 3.72, yB = 3.05; K.box(-B, yT, i(0.0), B, y1 - f - i(0.06), i(0.12), SS, `${N}: the door before the towels`, 'towels'); K.turn([0, i(66), 0], 'd', [[i(0.12), i(0.45)], [i(0.2), i(0.42)]], SS, `${N}: its lock`, 'towels'); K.box(-i(0.05), i(66) - i(0.22), i(0.2), i(0.05), i(66) + i(0.22), i(0.27), 'black_paint', `${N}: its lock's keyhole`, 'towels');
  K.box(-A + ti, yT - ti, D + ti, A - ti, yT, 0, SS, `${N}: the floor of the towels' part, bent down round their slot`, 'towels'); K.box(-B, yS, -i(0.1), -i(4.6), yT - ti, i(0.1), SS, `${N}: beside the slot`, 'towels'); K.box(i(4.6), yS, -i(0.1), B, yT - ti, i(0.1), SS, `${N}: beside the slot`, 'towels'); K.box(-i(4.6), yS, -i(1.2), i(4.6), yS + i(0.06), -i(0.62), SS, `${N}: the slot's lip`, 'towels');
  K.box(-i(4.4), yS + i(0.06), -i(3.4), i(4.4), yT - ti, -i(1.3), 'paper_brown', `${N}: the towels, folded`, 'towels'); K.prism([0, 0, 0], Z, Y, X, [[-i(1.3), yS + i(1.6)], [-i(1.3), yS + i(1.52)], [i(0.7), yS - i(1.5)], [i(0.77), yS - i(1.45)]], -i(4), i(4), 'paper_brown', `${N}: the next towel, hanging out`, 'towels');
  K.box(-B, y0 + f + i(0.06), -i(0.02), B, yB, i(0.12), SS, `${N}: the bin's front`, 'towels'); K.box(-B, yB, -i(1), B, yB + i(0.12), i(0.12), SS, `${N}: the bin's rolled edge`, 'towels'); K.turn([0, yB - i(3), 0], 'd', [[i(0.12), i(0.45)], [i(0.2), i(0.42)]], SS, `${N}: the bin's lock`, 'towels'); K.box(-A + i(0.3), Y0 + i(0.4), D + i(0.4), A - i(0.3), yB - i(6), -i(0.3), 'black_paint', `${N}: the bag in it`, 'towels'); K.collide = false;
}
/** the napkin vendor on the women's wall: its head 5'-2" over the floor */
export function vendor(C: Ctx, o: V3, z: V3, d: V3) {
  const K = wall(C, o, z, d, ': the napkin vendor'), y0 = i(39), y1 = i(62), a = i(5.5), N = 'the napkin vendor'; K.collide = true; K.box(-a, y0, 0.002, a, y1, i(4), 'enamel', `${N}: its cabinet`, 'vendor'); K.collide = false; K.box(-a + i(0.4), y0 + i(0.4), i(4), a - i(0.4), y1 - i(0.4), i(4.06), SS, `${N}: its door`, 'vendor');
  K.turn([i(2.6), i(54), 0], 'd', [[i(4.06), i(1.1)], [i(4.2), i(1.1)], [i(4.5), i(0.8)]], SS, `${N}: its coin knob`, 'vendor'); K.box(i(2.6) - i(0.85), i(54) - i(0.16), i(4.5), i(2.6) + i(0.85), i(54) + i(0.16), i(5), SS, `${N}: its coin knob's grip`, 'vendor'); K.box(-i(2.6), i(53.2), i(4.06), i(0.4), i(54.8), i(4.08), 'sign_red', `${N}: its label`, 'vendor'); K.box(-i(3.2), i(41), i(4.06), i(3.2), i(44), i(4.08), 'black_paint', `${N}: where it gives`, 'vendor'); K.box(-i(3.4), i(40.8), i(4.08), i(3.4), i(41), i(4.8), SS, `${N}: its tray`, 'vendor'); K.turn([-i(3.2), i(59), 0], 'd', [[i(4.06), i(0.42)], [i(4.2), i(0.4)]], SS, `${N}: its lock`, 'vendor');
}
/** a stainless access door to the pipes, 1'-0 3/4" square, its foot 1'-4 3/4" over the floor (section P) */
export function access(C: Ctx, o: V3, z: V3, d: V3) {
  const K = wall(C, o, z, d, ': an access door, section P'), a = i(6.375), y = i(16.75), f = i(0.9), N = 'an access door to the pipes'; for (const [p, q, r, s] of [[-a - f, y - f, a + f, y], [-a - f, y + 2 * a, a + f, y + 2 * a + f], [-a - f, y, -a, y + 2 * a], [a, y, a + f, y + 2 * a]]) K.box(p, q, 0.002, r, s, i(0.0625) + 0.002, SS, `${N}: its frame`, 'access');
  K.box(-a + i(0.06), y + i(0.06), 0.002, a - i(0.06), y + 2 * a - i(0.06), i(0.1), SS, `${N}: its leaf`, 'access'); K.turn([a - i(1.4), y + a, 0], 'd', [[i(0.1), i(0.42)], [i(0.16), i(0.4)]], SS, `${N}: its cam lock`, 'access'); K.box(a - i(1.4) - i(0.3), y + a - i(0.04), i(0.16), a - i(1.4) + i(0.3), y + a + i(0.04), i(0.23), 'black_paint', `${N}: its cam lock's slot`, 'access');
}
/** the 1 1/2" hand rail in a stall, 2'-9" over the floor, on its escutcheons (detail H); `long` (ft) */
export function handRail(C: Ctx, o: V3, z: V3, d: V3, long = 3.5) {
  const K = wall(C, o, z, d, ': the hand rail (grab bar), details H and K'), y = 2.75, a = long / 2, n = i(3), s = i(1.1); mitred(C.w, [K.at(-a, y, i(0.2)), K.at(-a, y, n - s), K.at(-a + s * 0.29, y, n - s * 0.29), K.at(-a + s, y, n), K.at(a - s, y, n), K.at(a - s * 0.29, y, n - s * 0.29), K.at(a, y, n - s), K.at(a, y, i(0.2))], i(0.75), SS, `${K.src}: 1 1/2" O.D.`, `arch:${C.lv}c:rail`);
  for (const e of [-1, 1]) { K.turn([e * a, y, 0], 'd', [[0.002, i(1.55)], [i(0.2), i(1.5)]], SS, 'an escutcheon of the hand rail', 'rail'); }
}
