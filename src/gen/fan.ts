// Generator: a centrifugal fan (v2.17.0): scroll housing, inlet cones, the wheel with its shaft (what turns: World.rotors), bearings on pedestals, motor, belt guard, a steel base on spring isolators.
//   Proportions off M-A-4 rev 4 and M-A-5 rev 5 (Westinghouse Series 8000; the scroll of VS-S5-9B and VS-S5-3 as section S5-4 and S5-1 draw them) in wheel diameters: the scroll 1.06 on the
//   outlet's side, .96 a quarter turn on, .86, .76 at the cut-off; the outlet 1.06 long (VS-S5-3: 64" of 60, VS-S5-4: 58 of 54, VS-S5-2: 48 of 45); the housing .8 wide with one inlet, 1.44 with two (36" of 45, 78 of 54).
//   v2.19.2 (the user's items 15, 16, 20): a base of channels with a beam under everything that bears on it, plates and bolts, open springs down to the pad or the floor, whichever is under them; slide rails across the
//   shaft; the motor's sheave, V-belts, a guard with a face of expanded metal on legs; the wheel fills its housing as such wheels do (its tips 1.16 x the schedule's wheel, up to the cones: the user's "too small").
//   The wheel's blades (12, backward), bearings, pedestals, guards, motors by horsepower, isolators: as such fans have them, ASSUMED.
import { printed, textWidth } from './lettering';
import type { V3 } from '../core/math';
import type { Solid, World } from '../world/world';
import { motorBody } from './motor';
import { Kit } from './kit';
import type { P2 } from './plate';
import { barrelNormal, dot, sub, unit } from './mep';

const IN = 1 / 12, i = (v: number) => v * IN;
export interface FanDef {
  tag: string; src: string; label: string;
  /** the shaft's middle; the shaft's way in plan (toward the drive); the way in plan that the outlet's side of an up blast fan lies */
  at: V3; shaft: [number, number]; out: [number, number];
  /** wheel (ft); two inlets; how far the discharge is turned from up blast toward `-out` over the top (90: top horizontal) */
  D: number; dw: boolean; turn: number;
  rpm: number; hp: number; motorRpm: number;
  /** the motor's middle from the shaft's, along `out` (ft); the base's underside over which it stands (y) */
  motor: number; base: number; pad: number;
  /** the base's frame under the housing ends here on the motor's side (ft from the shaft along `out`), only the motor's part goes on: a column's block stands beside it */
  step?: number;
  /** the base's end on the outlet's side, nearer than the housing's: a wall stands before it (ft along `out`) */
  front?: number;
  /** the housing's feet, in wheel diameters along `out`: where its stiffening angles leave room */
  feet?: [number, number];
  vanes?: boolean;
  /** the outlet's edge over the shaft, in wheel diameters (.82); closed: its one inlet is behind a canvas connection or a duct */
  high?: number; closed?: boolean; /** its inlet is on a duct, not in a casing */ ducted?: boolean;
  /** v2.19.13 (the user: "the stand-alone fans lack labels"): its name and what it serves, stencilled on its housing's sides that are seen, as on the casings */
  stencil?: string[];
  /** v2.21.3: hung in a cabinet of its own (b3_fans.ts): its housing and wheel alone, no base, bearings, motor or guard */ hung?: boolean;
  /** v2.19.2: what it stands on at a place in plan (y): its pad, or the floor beside it */
  under?: (x: number, z: number) => number;
}
export interface FanOut { /** the outlet: its middle, the way the air leaves, its size along the scroll and along the shaft */ outlet: V3; dir: V3; len: number; width: number; rotor: Solid[]; W: number; }
/** a motor's frame by horsepower: half height of its shell, its length (in) */
const FRAME = (hp: number): [number, number] => (hp <= 3 ? [3.6, 12] : hp <= 7.5 ? [4.6, 15] : hp <= 10 ? [5.4, 18] : hp <= 20 ? [6.4, 21] : hp <= 40 ? [8, 26] : hp <= 50 ? [9, 28] : [10.5, 32]);

/** v2.19.2: the faces of a sheave 4" wide with its middle at z about [y, d]: a hub, holes in its web when it is large */
export function sheaveFaces(k: Kit, z: number, y: number, d: number, r: number) { for (const s of [-1, 1]) { k.turn([z, y, d], 'z', [[s * i(2), Math.min(i(2.2), r * 0.45)], [s * i(2.15), Math.min(i(2.2), r * 0.45)]], 'equip_dark', "a sheave's hub", 'sheave'); if (r > i(6)) for (let j = 0; j < 5; j++) { const a = 2 * Math.PI * j / 5; k.turn([z, y + r * 0.6 * Math.cos(a), d + r * 0.6 * Math.sin(a)], 'z', [[s * i(2), r * 0.2], [s * i(2.05), r * 0.2]], 'black_paint', 'a hole in a sheave\'s web', 'sheave'); } else if (s > 0) k.box(z + i(2.15), y - i(0.25), d, z + i(2.2), y + i(0.25), d + Math.min(i(2.2), r * 0.45) * 0.9, 'steel', "a sheave's key", 'sheave'); } }
/** V-belts from a sheave about the frame's shaft (radius sr) to another about v (along d, y; radius s2), nb side by side about z */
export function belts(K: Kit, zg: number, v: P2, sr: number, s2: number, nb: number) {
  const A: V3 = [0, 0, 1], B: V3 = [0, 1, 0], L: V3 = [1, 0, 0], O: V3 = [0, 0, 0], l = Math.hypot(...v), base = Math.atan2(v[1], v[0]), da = Math.acos((sr - s2) / l), U = (o: P2, r: number, t: number): P2 => [o[0] + r * Math.cos(t), o[1] + r * Math.sin(t)], in1 = i(0.04), out1 = i(0.14), Z0: P2 = [0, 0], BT = 'a V-belt';
  for (let k = 0; k < nb; k++) { const z = zg + i(0.92) * (k - (nb - 1) / 2), put = (q: P2[], smooth?: Solid['smooth']) => { K.prism(O, A, B, L, q, z - i(0.3), z + i(0.3), 'rubber', BT, 'belt').smooth = smooth; };
    for (const s of [-1, 1]) { const t = base + s * da; put([U(Z0, sr + in1, t), U(v, s2 + in1, t), U(v, s2 + out1, t), U(Z0, sr + out1, t)]); }
    const arc = (o: P2, r: number, t0: number, t1: number, n: number) => { for (let j = 0; j < n; j++) { const a = t0 + (t1 - t0) * j / n, b = t0 + (t1 - t0) * (j + 1) / n, c = Math.cos((b - a) / 2); put([U(o, (r + in1) / c, a), U(o, (r + out1) / c, a), U(o, (r + out1) / c, b), U(o, (r + in1) / c, b)], barrelNormal(K.at(0, o[1], o[0]), K.f.z)); } };
    arc(Z0, sr, base + da, base + 2 * Math.PI - da, 14); arc(v, s2, base - da, base + da, 7); }
}
/** a belt guard's face, z2 .. z3 along the shaft: a frame round its outline G (along d, y), behind it expanded metal, strands both ways 1 1/2" apart; `base`: the way from the one sheave to the other */
export function meshFace(K: Kit, G: P2[], z2: number, z3: number, base: number) {
  const A: V3 = [0, 0, 1], B: V3 = [0, 1, 0], L: V3 = [1, 0, 0], O: V3 = [0, 0, 0], GD = 'the belt guard (M-A-4: "belt guard")', cG: P2 = [G.reduce((s, p) => s + p[0], 0) / G.length, G.reduce((s, p) => s + p[1], 0) / G.length];
  const nG = G.map((p, k): P2 => { const q = G[(k + 1) % G.length], l2 = Math.hypot(q[0] - p[0], q[1] - p[1]), n: P2 = [(q[1] - p[1]) / l2, -(q[0] - p[0]) / l2]; return n[0] * (p[0] - cG[0]) + n[1] * (p[1] - cG[1]) > 0 ? n : [-n[0], -n[1]]; }), inset = (e: number) => G.map((p, k): P2 => { const a = nG[(k + G.length - 1) % G.length], b = nG[k], m = 1 + a[0] * b[0] + a[1] * b[1]; return [p[0] - (a[0] + b[0]) / m * e, p[1] - (a[1] + b[1]) / m * e]; });
  const I1 = inset(i(1)); G.forEach((a, k) => { const j = (k + 1) % G.length; K.prism(O, A, B, L, [a, G[j], I1[j], I1[k]], z2, z3, 'belt_guard', `${GD}: the frame of its face`, 'guard'); });
  const I = inset(i(0.4)); for (const [e, z] of [[base + 0.52, z2 - i(0.07)], [base - 0.52, z2 - i(0.14)]] as P2[]) { const u: P2 = [Math.cos(e), Math.sin(e)], n: P2 = [-u[1], u[0]], c = I.map(p => p[0] * n[0] + p[1] * n[1]), lo = Math.min(...c), hi = Math.max(...c), m = Math.floor((hi - lo) / i(1.5));
    for (let k = 1; k < m; k++) { const o = lo + (hi - lo) * k / m, X: number[] = []; I.forEach((p, j) => { const q = I[(j + 1) % I.length], a = c[j] - o, b = c[(j + 1) % I.length] - o; if (a * b < 0) { const t = a / (a - b); X.push((p[0] + (q[0] - p[0]) * t) * u[0] + (p[1] + (q[1] - p[1]) * t) * u[1]); } }); if (X.length !== 2 || Math.abs(X[0] - X[1]) < i(1)) continue; const [a, b] = X[0] < X[1] ? X : [X[1], X[0]], P = (s: number, w2: number): P2 => [u[0] * s + n[0] * (o + w2), u[1] * s + n[1] * (o + w2)];
      K.prism(O, A, B, L, [P(a, -i(0.11)), P(b, -i(0.11)), P(b, i(0.11)), P(a, i(0.11))], z, z + i(0.07), 'belt_guard', `${GD}: its expanded metal`, 'guard'); } }
}

/** how far under its shaft a scroll reaches, turned so far, in wheel diameters */
export const lowest = (turn: number) => 1.06 - 0.30 * (90 + turn) / 270;
export function fanWidth(D: number, dw: boolean) { return D * (dw ? 1.44 : 0.8); }
export function buildFan(w: World, f: FanDef): FanOut {
  const { D } = f, W = fanWidth(D, f.dw), PT = 'equip_paint', /* v2.18.0: the housing cream as 1MVC-010X, its base and pedestals grey-blue as 2WTC-M1, -M4 */ HS = 'casing_cream', BS = 'equip_blue', T = i(0.25), K = new Kit(w, { o: f.at, z: [f.shaft[0], 0, f.shaft[1]], y: [0, 1, 0], d: [f.out[0], 0, f.out[1]] }, f.src, f.tag);
  const rad = Math.PI / 180, rot = (p: P2): P2 => { const c = Math.cos(f.turn * rad), s = Math.sin(f.turn * rad); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  const A: V3 = [0, 0, 1], B: V3 = [0, 1, 0], L: V3 = [1, 0, 0], O: V3 = [0, 0, 0];
  const pr = (poly: P2[], l0: number, l1: number, mat: string, what: string, tag: string) => K.prism(O, A, B, L, poly.map(rot), l0, l1, mat, what, tag);
  // ---------------------------------------------------------------- the scroll's outline, against the way it opens: from the outlet's outer edge down round to the cut-off, and up its inner edge
  const H = (f.high ?? 0.82) * D, U0 = 1.06 * D, U1 = 0, R = (s: number) => (1.06 - 0.30 * s / 270) * D, N = 36;
  const line: P2[] = [[U0, H], [U0, 0.41 * D]]; for (let k = 0; k <= N; k++) { const s = 270 * k / N, t = -s * rad; line.push([R(s) * Math.cos(t), R(s) * Math.sin(t)]); } line.push([U1, H]);
  const all: P2[] = [...line, [0.5 * U0, H]], an = (p: P2) => Math.atan2(p[1], p[0]);
  const side = (z0: number, z1: number, ri: number, what: string) => {   // a side plate: sectors from the inlet's edge to the outline
    for (let k = 0; k < all.length; k++) { const a = all[k], b = all[(k + 1) % all.length]; if (Math.abs(a[0] * b[1] - a[1] * b[0]) < 1e-6) continue; pr([[ri * Math.cos(an(a)), ri * Math.sin(an(a))], a, b, [ri * Math.cos(an(b)), ri * Math.sin(an(b))]], z0, z1, HS, what, 'side'); }
  };
  const eye = 0.46 * D, open = (s: number) => f.dw || s < 0;   // (one inlet: on the side away from the drive)
  for (const s of [-1, 1]) side(...(s < 0 ? [-W / 2, -W / 2 + T] : [W / 2 - T, W / 2]) as [number, number], open(s) ? eye : Math.max(i(1.2), 0.032 * D) + i(0.8), 'its housing, a side plate');
  const nor = line.map((_, k): P2 => { const e = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }; const p = k ? e(line[k - 1], line[k]) : e(line[0], line[1]), q = k + 1 < line.length ? e(line[k], line[k + 1]) : p, m = 1 + p[0] * q[0] + p[1] * q[1]; return [(p[0] + q[0]) / m, (p[1] + q[1]) / m]; });
  for (let k = 0; k + 1 < line.length; k++) { const a = line[k], b = line[k + 1], g = (p: P2, n: P2, t: number): P2 => [p[0] + n[0] * t, p[1] + n[1] * t]; const q = pr([a, b, g(b, nor[k + 1], T), g(a, nor[k], T)], -W / 2, W / 2, HS, 'its housing, the scroll', 'scroll');
    if (k && k + 2 < line.length) {   // (v2.18.1: its true curve's normals: those of its two ends, from the one to the other; the two flats keep theirs)
      const e = (p: P2, r: P2): P2 => { const l = Math.hypot(r[0] - p[0], r[1] - p[1]); return [-(r[1] - p[1]) / l, (r[0] - p[0]) / l]; }, n0 = rot(k === 1 ? e(line[0], line[1]) : nor[k]), n1 = rot(k + 3 === line.length ? e(line[k + 1], line[k + 2]) : nor[k + 1]), a1 = rot(a), b1 = rot(b), l2 = (b1[0] - a1[0]) ** 2 + (b1[1] - a1[1]) ** 2;
      q.smooth = (P, N) => { const v = sub(P, f.at), x = dot(v, K.f.d), y = dot(v, K.f.y), t = Math.min(1, Math.max(0, ((x - a1[0]) * (b1[0] - a1[0]) + (y - a1[1]) * (b1[1] - a1[1])) / l2)), n = unit(K.dir(0, n0[1] + (n1[1] - n0[1]) * t, n0[0] + (n1[0] - n0[0]) * t)), c = dot(n, N); return Math.abs(c) < 0.9 ? null : c < 0 ? [-n[0], -n[1], -n[2]] : n; };
    } }
  // stiffening angles on the sides, the outlet's flange
  for (const s of [-1, 1]) for (const t of [-20, -65, -115, -160, -205]) { const a = t * rad, r0 = (open(s) ? Math.max(0.47 * D, eye + i(2.2)) : 0.2 * D), r1 = R(-t) - i(1), c = Math.cos(a), q = Math.sin(a), h = i(0.75); pr([[r0 * c - h * q, r0 * q + h * c], [r1 * c - h * q, r1 * q + h * c], [r1 * c + h * q, r1 * q - h * c], [r0 * c + h * q, r0 * q - h * c]], ...(s < 0 ? [-W / 2 - i(1.5), -W / 2] : [W / 2, W / 2 + i(1.5)]) as [number, number], HS, 'a stiffening angle', 'angle'); }
  const F = i(1.5), F2 = i(0.19); for (const [a, b, z0, z1] of [[U0 + T, U0 + T + F, -W / 2 - F, W / 2 + F], [U1 - T - F, U1 - T, -W / 2 - F, W / 2 + F], [U1 - T, U0 + T, -W / 2 - F, -W / 2], [U1 - T, U0 + T, W / 2, W / 2 + F]]) pr([[a, H - F2], [b, H - F2], [b, H], [a, H]], z0, z1, HS, 'the outlet\'s flange', 'flange');
  /** (v2.18.1) the true normals of a cone about the shaft whose wall runs cz along the shaft and cr outward */
  const coneNormal = (cz: number, cr: number): Solid['smooth'] => (P, N) => { const v = sub(P, f.at), y = dot(v, K.f.y), d = dot(v, K.f.d), l = Math.hypot(y, d); if (l < 1e-6) return null; const n = unit(K.dir(-cr, cz * y / l, cz * d / l)), c = dot(n, N); return Math.abs(c) < 0.9 ? null : c < 0 ? [-n[0], -n[1], -n[2]] : n; };
  // the inlets: a rolled ring standing out, and the cone behind it, in to the wheel
  const ring = (z0: number, r0: number, z1: number, r1: number, t: number, what: string) => { const n = 48; for (let k = 0; k < n; k++) { const a = 2 * Math.PI * k / n, b = 2 * Math.PI * (k + 1) / n, m = (a + b) / 2, c = Math.cos(m), s = Math.sin(m), h = Math.tan(Math.PI / n), len = Math.hypot(z1 - z0, r1 - r0), cz = (z1 - z0) / len, cr = (r1 - r0) / len, ax: V3 = [cz, cr * s, cr * c], tn: V3 = [0, c, -s], o = Math.sign(cz), nn: V3 = [-cr * o, cz * s * o, cz * c * o];
    // (a flat facet: its corners on the two circles)
    K.prism([z0, r0 * s, r0 * c], ax, tn, nn, [[0, -r0 * h], [len, -r1 * h], [len, r1 * h], [0, r0 * h]], 0, t, HS, what, 'inlet').smooth = coneNormal(cz, cr); } };
  for (const s of [-1, 1]) if (open(s)) { ring(s * (W / 2 + i(1.5)), eye + i(1.6), s * (W / 2 + i(0.13)), eye + i(0.1), i(0.12), 'the inlet\'s rolled edge'); ring(s * (W / 2 - T - i(0.13)), eye - i(0.1), s * (W / 2 - 0.13 * D), 0.43 * D, i(0.12), 'the inlet cone'); }
  // v2.19.13 (the user: "fans with open sides like this need technically a grating type cover to allow air in but prevent a person from getting hurt"): a guard over each open inlet: a flat ring screwed to its rolled edge, wire mesh both ways 1 1/2" apart as the belt guards', cut out round the shaft within a collar (ASSUMED)
  //  (v2.19.13, the review: "fans inside plenum casings also need intake guards. someone inside the casing is at just as much risk": those behind a canvas connection too; not where a duct brings the air: nobody gets in there)
  if (!f.ducted) for (const s of [-1, 1]) if (open(s)) {
    const GD = 'the guard over its open inlet (the user; its form ASSUMED)', M = 'galv_deck', TG = 'inlet_guard', zf = W / 2 + i(1.53), r1 = eye + i(1.75), r0 = eye + i(0.35), hole = f.dw ? Math.max(i(1.2), 0.032 * D) + i(0.9) : 0, n = 48;
    const zz = (a: number, b: number): [number, number] => (s > 0 ? [zf + i(a), zf + i(b)] : [-zf - i(b), -zf - i(a)]), hoop = (a: number, b: number, z: [number, number], what: string, m: number) => { const c = Math.cos(Math.PI / m), q = (r: number, k: number): P2 => [r / c * Math.cos(2 * Math.PI * (k + 0.5) / m), r / c * Math.sin(2 * Math.PI * (k + 0.5) / m)]; for (let k = 0; k < m; k++) K.prism(O, A, B, L, [q(a, k), q(b, k), q(b, k + 1), q(a, k + 1)], ...z, M, what, TG); };
    hoop(r0, r1, zz(0, 0.18), `${GD}: its ring`, n); if (hole) hoop(hole, hole + i(0.55), zz(0.02, 0.48), `${GD}: the collar round the shaft`, 24);
    for (const [e, za, zb] of [[0, 0.19, 0.31], [1, 0.32, 0.44]]) { const R1 = eye + i(1.1), m = Math.floor(2 * R1 / i(1.5) / 2); for (let k = -m; k <= m; k++) { const o = k * i(1.5), x = Math.sqrt(Math.max(0, R1 * R1 - o * o)); if (x < i(3)) continue; const h = i(0.09), hw = hole ? (hole + i(0.56)) / Math.cos(Math.PI / 24) : 0, y = Math.abs(o) - h < hw ? Math.sqrt(hw * hw - Math.max(0, Math.abs(o) - h) ** 2) : 0;
      for (const [a, b] of y > 0 ? [[-x, -y], [y, x]] : [[-x, x]]) K.prism(O, A, B, L, e ? [[o - h, a], [o + h, a], [o + h, b], [o - h, b]] : [[a, o - h], [b, o - h], [b, o + h], [a, o + h]], ...zz(za, zb), M, `${GD}: its wire mesh`, TG); } }
    for (let k = 0; k < 8; k++) { const a = Math.PI * (k + 0.5) / 4; K.turn([0, (eye + i(1.42)) * Math.sin(a), (eye + i(1.42)) * Math.cos(a)], 'z', [[s * (zf + i(0.18)), i(0.24)], [s * (zf + i(0.34)), i(0.24)]], 'steel', `${GD}: a screw`, TG); }
  }
  if (f.vanes) for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const a = 2 * Math.PI * k / 9, r0 = 0.09 * D, r1 = eye - i(0.6), c = Math.cos(a), q = Math.sin(a), h = 0.1 * D; pr([[r0 * c - 0.02 * D * q, r0 * q + 0.02 * D * c], [r1 * c - h * q, r1 * q + h * c], [r1 * c + h * q, r1 * q - h * c], [r0 * c + 0.02 * D * q, r0 * q - 0.02 * D * c]], s * (W / 2 + i(1.6)) - i(0.06), s * (W / 2 + i(1.6)) + i(0.06), 'galv_deck', 'a variable inlet vane (M-A-139 rev 6), shut for the picture of it: they turn with the load', 'vane'); }
  // ---------------------------------------------------------------- the wheel: all that turns
  const n0 = w.solids.length, RT = `${f.tag}:rotor`, KR = new Kit(w, K.f, `${f.src}: the wheel, ${Math.round(D * 12)}", ${f.rpm} rpm`, RT) /* (its thick turned pieces with 48 sides) */, rs = Math.max(i(1.2), 0.032 * D), half = W / 2, end0 = half + Math.max(0.34 * D, 0.2 * D + i(8.8)), end = f.front === undefined ? end0 : Math.max(end0, half + i(FRAME(f.hp)[1] + 1.5));   // (end: on the drive's side, where the motor stands beside the housing)
  const hub = f.dw ? 0 : 0.2 * D, wh = f.dw ? 0.525 * D : 0.405 * D, RW = 0.58 * D;                     // the back plate's place; a blade's length; the wheel's own radius
  const zs = end + i(5);
  for (const [a, b] of [[-(f.dw ? end0 + i(2.5) : half - 0.1 * D), hub - 0.1 * D], [hub + (f.dw ? 0.1 * D : i(0.15)), zs - i(2.15)]]) KR.turn(O, 'z', [[a, rs], [b, rs]], 'steel', 'the shaft', 'shaft');
  KR.fine = true;
  KR.turn([hub, 0, 0], 'z', [[-i(0.15), RW], [i(0.15), RW]], PT, 'the back plate', 'plate');
  for (const s of f.dw ? [-1, 1] : [-1]) {
    KR.turn([hub, 0, 0], 'z', [[s * i(0.15), 0.1 * D], [s * 0.1 * D, 0.075 * D]], 'steel', 'the hub', 'hub');
    for (let k = 0; k < 12; k++) { const a = 2 * Math.PI * k / 12 + (s > 0 ? Math.PI / 12 : 0), p: P2 = [0.33 * D * Math.cos(a), 0.33 * D * Math.sin(a)], b = a + 0.66, q: P2 = [0.575 * D * Math.cos(b), 0.575 * D * Math.sin(b)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: P2 = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l], h = i(0.45);
      const m: P2 = [p[0] + (q[0] - p[0]) * 0.3, p[1] + (q[1] - p[1]) * 0.3];
      KR.prism([hub, 0, 0], A, B, L, [p, [m[0] + n[0] * h, m[1] + n[1] * h], q, [m[0] - n[0] * h, m[1] - n[1] * h]], ...(s > 0 ? [i(0.15), wh] : [-wh, -i(0.15)]) as [number, number], PT, 'a blade, backward, hollow', 'blade'); }
    const nr = 48, z0 = s * wh, z1 = s * (wh + 0.05 * D);                                               // the shroud: a flat cone from the blades' ends in to the eye
    for (let k = 0; k < nr; k++) { const a = 2 * Math.PI * (k + 0.5) / nr, c = Math.cos(a), q = Math.sin(a), h = Math.tan(Math.PI / nr), len = Math.hypot((RW - 0.44 * D), z1 - z0), cz = (z1 - z0) / len, cr = -(RW - 0.44 * D) / len; KR.prism([hub + z0, RW * q, RW * c], [cz, cr * q, cr * c], [0, c, -q], [s * -cr, s * cz * q, s * cz * c], [[0, -RW * h], [len, -0.44 * D * h], [len, 0.44 * D * h], [0, RW * h]], 0, i(0.15), PT, 'the shroud', 'shroud').smooth = coneNormal(cz, cr); }
  }
  // the fan's sheave, inside the guard
  /** (a sheave's hub and the holes in its web, on both faces) */
  const spokes = (k: Kit, z: number, y: number, d: number, r: number) => sheaveFaces(k, z, y, d, r);
  const [mr, ml] = FRAME(f.hp), sr = Math.min(0.24 * D, i(3.1) * f.motorRpm / f.rpm), zg = zs; KR.turn([zg, 0, 0], 'z', [[-i(2), sr], [i(2), sr]], 'steel', 'the fan\'s sheave', 'sheave'); spokes(KR, zg, 0, 0, sr);
  const rotor = w.solids.slice(n0);
  w.rotors.push({ label: f.label, unit: f.label, parts: rotor, at: f.at, axis: [f.shaft[0], 0, f.shaft[1]], rpm: f.rpm * Math.sign(f.out[1] * f.shaft[0] - f.out[0] * f.shaft[1]) /* the way its scroll opens */, reach: D });
  if (f.hung) { const o = rot([(U0 + U1) / 2, H]), dr = rot([0, 1]); return { outlet: K.at(0, o[1], o[0]), dir: K.dir(0, dr[1], dr[0]), len: 1.06 * D, width: W, rotor, W }; }
  // ---------------------------------------------------------------- the base: a frame of channels, a beam under each thing that bears on it; open springs under its edges
  const yb = f.base - f.at[1], yp = f.pad - f.at[1], bh = yb - yp - i(1.6), d0 = f.front ?? Math.min(-0.9 * D, f.motor - i(12)), d1 = Math.max((f.front === undefined ? 1.0 : 0.92) * D, f.motor + i(12)), zA = f.dw ? -end0 : -(half + i(3)), zB = end + i(12), CH = 'the base: a channel', ch = i(2.6);
  const tw = i(0.3), tf = i(0.44), chan = (z0: number, d0: number, z1: number, d1: number, web: 'z0' | 'z1' | 'd0' | 'd1') => {   // web on the side named, both flanges the other way
    if (z1 - z0 < i(0.5) || d1 - d0 < i(0.5)) return; const wz0 = web === 'z1' ? z1 - tw : z0, wz1 = web === 'z0' ? z0 + tw : z1, wd0 = web === 'd1' ? d1 - tw : d0, wd1 = web === 'd0' ? d0 + tw : d1;
    K.box(wz0, yb - bh + tf, wd0, wz1, yb - tf, wd1, BS, CH, 'base'); for (const y of [yb - bh, yb - tf]) K.box(z0, y, d0, z1, y + tf, d1, BS, CH, 'base');
  };
  const ds = f.motor > 0 ? d0 : f.step ?? d0, dt = f.motor > 0 ? f.step ?? d1 : d1 /* (v2.20.8: the motor on the other side) */, zi = half - i(0.2), z1st = half + 0.2 * D + i(1), brg = f.dw ? [-z1st, z1st] : [z1st, end - i(1.5)];
  chan(zA, ds, zA + ch, dt, 'z0'); chan(zB - ch, d0, zB, d1, 'z1'); chan(ds === d0 ? zA + ch : zi, d0, zB - ch, d0 + ch, 'd0'); if (ds !== d0) chan(zA + ch, ds, zi, ds + ch, 'd0'); chan(dt === d1 ? zA + ch : zi, d1 - ch, zB - ch, d1, 'd1'); if (dt !== d1) chan(zA + ch, dt - ch, zi, dt, 'd1');
  /** the beams between the two long edges: under the housing's feet, under the bearings' pedestals: [from, to] along the shaft */
  const beams: P2[] = [...(f.dw ? [[-half - i(3), -half] as P2] : []), [half, half + i(3)] as P2, ...brg.map((z): P2 => [z - i(1.5), z + i(1.5)])].sort((a, b) => a[0] - b[0]);
  for (const [a, b] of beams) chan(a, (b < 0 ? ds : d0) + ch, b, (b < 0 ? dt : d1) - ch, b < 0 ? 'z0' : 'z1');
  /** a bolt standing up out of a plate at y: washer, nut, the end of its thread */
  const bolt = (z: number, y: number, d: number, r: number, what: string, tag: string) => K.turn([z, y, d], 'y', [[0, r * 1.7], [r * 0.3, r * 1.7], [r * 0.3, r * 1.25], [r * 1.9, r * 1.25], [r * 1.9, r * 0.7], [r * 2.9, r * 0.7]], 'steel', what, tag);
  const IS = 'a spring isolator (M-A-139: minimum static deflection 3/8", 1" for the largest)';
  for (const z of [zA + ch / 2, zB - ch / 2]) {
    const a = (z < 0 ? ds : d0) + i(6), b = (z < 0 ? dt : d1) - i(6), n = Math.max(2, Math.ceil((b - a) / 3));
    for (let k = 0; k <= n; k++) { const d = a + (b - a) * k / n, q = K.at(z, 0, d), y0 = f.under ? Math.min(yp, f.under(q[0], q[2]) - f.at[1]) : yp, y1 = yb - bh, h = y1 - y0, s = z < 0 ? -1 : 1;
      K.box(z - i(2.2), y0, d - i(3.4), z + i(2.2), y0 + i(0.3), d + i(3.4), 'steel', `${IS}: its plate, on a ribbed pad`, 'isolator'); for (const e of [-1, 1]) bolt(z, y0 + i(0.3), d + e * i(2.7), i(0.25), `${IS}: an anchor bolt`, 'isolator');
      if (h > i(4)) K.turn([z, 0, d], 'y', [[y0 + i(0.3), i(1.5)], [y1 - i(1.4), i(1.5)]], BS, `${IS}: its post, down to the floor`, 'isolator');   // (beside the pad: down to what is there)
      const f0 = h > i(4) ? y1 - i(1.4) : y0 + i(0.3), m = 4, dy = (y1 - f0) / m; for (let j = 0; j < m; j++) K.turn([z, 0, d], 'y', [[f0 + dy * j, i(1.05)], [f0 + dy * (j + 0.2), i(1.35)], [f0 + dy * (j + 0.5), i(1.35)], [f0 + dy * (j + 0.7), i(1.05)], [f0 + dy * (j + 1), i(1.05)]], 'black_paint', `${IS}: its coil`, 'isolator');
      // (its levelling bolt, where no foot stands on the channel over it)
      if (s > 0 ? [0.22, 0.8].every(t => Math.abs(d - f.motor * t) > i(2.3)) : f.dw || (f.feet ?? [-0.62, 0.72]).every(v => Math.abs(d - v * D) > i(4))) bolt(z, yb, d, i(0.32), `${IS}: its levelling bolt`, 'isolator'); }
  }
  // the housing's feet: angles bolted to its sides and to the beam under them
  for (const s of [-1, 1]) for (const d of (f.feet ?? [-0.62, 0.72]).map(v => v * D)) { const top = -0.5 * D, x = (a: number, b: number): P2 => (s > 0 ? [half + a, half + b] : [-half - b, -half - a]), FT = 'the housing\'s foot, an angle', tk = i(0.35), B1 = (a: number, b: number, y0: number, y1: number, e0: number, e1: number, w2: string) => { const [p, q] = x(a, b); K.box(p, y0, e0, q, y1, e1, BS, w2, 'foot'); };
    B1(0, i(3), yb, yb + tk, d - i(3.2), d + i(3.2), `${FT}: its plate`); B1(0, tk, yb + tk, top, d - i(1.7), d + i(1.7), FT); B1(tk, i(2.7), yb + tk, top, d - i(1.7), d - i(1.7) + tk, FT);
    for (const e of [-1, 1]) bolt(s * (half + i(1.6)), yb + tk, d + e * i(2.45), i(0.28), `${FT}: a bolt`, 'foot');
    for (const y of [top - i(1.5), top - i(4.5)]) K.turn([0, y, d + i(0.5)], 'z', [[s * (half + tk), i(0.45)], [s * (half + tk + i(0.35)), i(0.45)]], 'steel', `${FT}: a bolt`, 'foot'); }
  const bearing = (z: number) => {
    const PD = 'the bearing\'s pedestal', rb = rs + i(2.1), ap = rb * Math.cos(Math.PI / 16), foot = -ap - i(0.9), top = foot - i(0.5), PB = 'a pillow block bearing';
    const xi = 0.3 * D - i(1.2), xt = i(2.8), yt = yb + (top - yb) * 0.42, inner = (y: number) => xi + (xt - xi) * (y - yb) / (top - yb);
    const pl = yb + i(0.4), at = (y: number) => xi + (xt - xi) * (y - yb) / (top - yb);   // (its legs' inner edge at a height)
    for (const s of [-1, 1]) {
      const leg = (a: number, b: number, l0: number, l1: number) => K.prism([z, 0, 0], A, B, L, [[s * (at(pl) + a), pl], [s * (at(pl) + b), pl], [s * (xt + b), top], [s * (xt + a), top]], l0, l1, BS, PD, 'pedestal');
      leg(0, i(2.4), -i(1.5), -i(1.15)); leg(0, i(0.35), -i(1.15), i(1.5)); leg(i(2.05), i(2.4), -i(1.15), i(1.5));   // (a channel: its web and its two flanges)
      const m = s * (xi + i(1.2)); K.box(z - i(1.5), yb, m - i(3.6), z + i(1.5), pl, m + i(3.6), BS, `${PD}, a foot plate`, 'pedestal'); for (const e of [-1, 1]) bolt(z, pl, m + e * i(2.7), i(0.3), `${PD}, a bolt`, 'pedestal');
    }
    K.prism([z, 0, 0], A, B, L, [[-inner(yt), yt], [inner(yt), yt], [inner(yt + i(2)), yt + i(2)], [-inner(yt + i(2)), yt + i(2)]], -i(1.5), i(1.5), BS, `${PD}, its tie`, 'pedestal');
    K.box(z - i(1.8), top, -i(6.4), z + i(1.8), foot, i(6.4), BS, `${PD}, its plate`, 'pedestal');
    K.box(z - i(1.4), foot, -i(5.6), z + i(1.4), -ap, i(5.6), 'equip_dark', `${PB}, its foot`, 'bearing');
    for (let k = 0; k < 16; k++) { const a = Math.PI * (2 * k - 1) / 16, b = a + Math.PI / 8, r0 = (rs / Math.cos(Math.PI / 24) + i(0.02)) / Math.cos(Math.PI / 16), p = (r: number, t: number): P2 => [r * Math.sin(t), r * Math.cos(t)]; K.prism([z, 0, 0], A, B, L, [p(r0, a), p(rb, a), p(rb, b), p(r0, b)], -i(1.6), i(1.6), 'equip_dark', PB, 'bearing').smooth = barrelNormal(K.at(z, 0, 0), K.f.z); }
    for (const s of [-1, 1]) K.turn([z, foot + i(0.9), s * i(4.6)], 'y', [[0, i(0.55)], [i(0.5), i(0.55)]], 'steel', `${PB}, a bolt`, 'bearing');
    K.turn([z, 0, 0], 'y', [[ap, i(0.25)], [ap + i(0.7), i(0.25)]], 'brass', 'its grease fitting', 'bearing');
  };
  for (const z of brg) bearing(z);
  const my = yb + i(1) + i(mr) * 1.12, mz = zg - i(3) - i(ml), KM = new Kit(w, K.f, `${f.src}: its motor, ${f.hp} HP, ${f.motorRpm} rpm`, f.tag), MO: V3 = [0, my, f.motor]; KM.fine = true;
  const f0 = mz + Math.min(i(2.6), i(ml) * 0.2) + i(0.1), f1 = mz + i(ml) - Math.min(i(2.6), i(ml) * 0.2) * 0.8 - i(0.1), rl = Math.min(i(mr) * 1.35, i(11.6)), rz = [f0 + i(1.6), f1 - i(1.6)], yr = yb + i(1), wo = Math.min(i(mr) * 1.16, rl - i(0.8)), wb = wo - i(0.55), wi = Math.min(i(mr) * 0.95, wb - i(0.6));
  { const all2: P2[] = [[zA, zA + ch] as P2, ...beams, [zB - ch, zB] as P2], from = Math.max(0, all2.reduce((b, q, k) => (q[1] <= rz[0] - i(1.2) ? k : b), 0));   // (from the last beam before the motor to the frame's edge)
    for (const s of [-1, 1]) { const d = f.motor + s * i(mr) * 0.8; if (d - i(1.2) < d0 + ch || d + i(1.2) > d1 - ch) continue; for (let k = from; k + 1 < all2.length; k++) if (all2[k + 1][1] < 0 || all2[k][0] > 0 || f.step === undefined) chan(all2[k][1], d - i(1.2), all2[k + 1][0], d + i(1.2), s < 0 ? 'd0' : 'd1'); } }
  for (const z of rz) { KM.box(z - i(1), yb, f.motor - rl, z + i(1), yr, f.motor + rl, 'steel', 'a slide rail', 'motor');
    const e = Math.sign(f.motor) || 1, x = f.motor + e * wo; KM.box(z - i(0.7), yr, Math.min(f.motor + e * rl, f.motor + e * (rl - i(0.6))), z + i(0.7), yr + i(1.1), Math.max(f.motor + e * rl, f.motor + e * (rl - i(0.6))), 'steel', "a slide rail's lug", 'motor'); KM.turn([z, yr + i(0.6), 0], 'd', [[x, i(0.2)], [f.motor + e * (rl - i(0.6)), i(0.2)]], 'steel', 'the screw that draws the belts tight', 'motor');
    for (const s of [-1, 1]) KM.turn([z, yr + i(0.35), f.motor + s * wb], 'y', [[0, i(0.5)], [i(0.1), i(0.5)], [i(0.1), i(0.32)], [i(0.6), i(0.32)]], 'steel', "a bolt of the motor's feet", 'motor'); }
  for (const s of [-1, 1]) { const w0 = f.motor + s * i(mr) * 0.52, w1 = f.motor + s * wi, w2 = f.motor + s * wo; KM.box(f0, yr, Math.min(w0, w1), f1, my - i(mr) * 0.868, Math.max(w0, w1), 'equip_dark', 'its feet', 'motor'); for (const z of rz) KM.box(z - i(1.3), yr, Math.min(w1, w2), z + i(1.3), yr + i(0.35), Math.max(w1, w2), 'equip_dark', 'its feet', 'motor'); }
  motorBody(KM, mz, my, f.motor, i(mr), i(ml), 'its motor', [[Math.PI, 1.3], [Math.PI / 2, Math.asin(Math.min(0.9, 2.6 / mr)) + 0.07]]); KM.turn(MO, 'z', [[mz + i(ml), i(0.8)], [zg - i(2.2), i(0.8)]], 'steel', 'its shaft', 'motor');
  // its sheave (it turns, the faster the smaller), the belts from the one to the other: they stand, as smooth belts seem to
  const s2 = sr * f.rpm / f.motorRpm; { const n1 = w.solids.length, K2 = new Kit(w, K.f, `${f.src}: its motor's sheave`, RT); K2.fine = true; K2.turn([zg, my, f.motor], 'z', [[-i(2), s2], [i(2), s2]], 'steel', "the motor's sheave", 'sheave'); spokes(K2, zg, my, f.motor, s2);
    w.rotors.push({ label: f.label, unit: f.label, parts: w.solids.slice(n1), at: K.at(zg, my, f.motor), axis: [f.shaft[0], 0, f.shaft[1]], rpm: f.motorRpm * Math.sign(f.out[1] * f.shaft[0] - f.out[0] * f.shaft[1]), reach: D, quiet: true }); }
  belts(K, zg, [f.motor, my], sr, s2, f.hp > 30 ? 4 : f.hp > 7.5 ? 3 : 2);
  KM.box(mz + i(ml) * 0.35, my - i(2.5), f.motor + i(mr), mz + i(ml) * 0.35 + i(5), my + i(2.5), f.motor + i(mr) + i(3), 'equip_dark', 'its conduit box', 'conduit_box');
  KM.box(mz + i(ml) * 0.35 + i(5.3), my - i(1), f.motor + i(mr), mz + Math.min(i(ml) * 0.35 + i(8.8), i(ml) - Math.min(i(2.6), i(ml) * 0.2) * 0.8 - i(0.2)), my + i(1), f.motor + i(mr) + i(0.14), 'aluminum', 'its nameplate', 'motor');
  // the belt guard: one box round both sheaves; its face of expanded metal in a frame
  const g0 = sr + i(2.5), g1 = Math.max(i(5.2), i(mr) * 0.6), v: P2 = [f.motor, my], l = Math.hypot(...v), base = Math.atan2(v[1], v[0]), da = Math.acos((g0 - g1) / l), hull: P2[] = [];
  const n8 = 14, n5 = 8; for (let k = 0; k <= n8; k++) { const t = base + da + (2 * Math.PI - 2 * da) * k / n8; hull.push([g0 * Math.cos(t), g0 * Math.sin(t)]); } for (let k = 0; k <= n5; k++) { const t = base - da + 2 * da * k / n5; hull.push([v[0] + g1 * Math.cos(t), v[1] + g1 * Math.sin(t)]); }
  const G = hull, GD = 'the belt guard (M-A-4: "belt guard")', z2 = zg + i(2.4), z3 = zg + i(3);
  meshFace(K, G, z2, z3, base);
  {// its legs: two angles from the frame's edge up to its rim, bolted
    for (const t of [0.22, 0.8]) { const d = f.motor * t, low = Math.min(...G.flatMap((p, k) => { const q = G[(k + 1) % G.length]; return (p[0] - d) * (q[0] - d) <= 0 && p[0] !== q[0] ? [p[1] + (q[1] - p[1]) * (d - p[0]) / (q[0] - p[0])] : []; })), top = Math.min(low + i(2), -i(1)); if (!Number.isFinite(low) || low < yb + i(1)) continue;
      K.box(z3, yb, d - i(1.6), z3 + i(2.6), yb + i(0.3), d + i(1.6), 'belt_guard', `${GD}: a leg's foot`, 'guard'); K.box(z3, yb + i(0.3), d - i(0.75), z3 + i(0.2), top, d + i(0.75), 'belt_guard', `${GD}: a leg, an angle`, 'guard'); K.box(z3 + i(0.2), yb + i(0.3), d - i(0.75), z3 + i(1.5), top, d - i(0.55), 'belt_guard', `${GD}: a leg, an angle`, 'guard'); bolt(z3 + i(1.9), yb + i(0.3), d + i(0.4), i(0.2), `${GD}: a bolt`, 'guard'); K.turn([0, low + i(1), d + i(0.2)], 'z', [[z3 + i(0.2), i(0.35)], [z3 + i(0.45), i(0.35)]], 'steel', `${GD}: a bolt`, 'guard'); } }
  G.forEach((a, k) => { const b = G[(k + 1) % G.length], c: P2 = [G.reduce((s, p) => s + p[0], 0) / G.length, G.reduce((s, p) => s + p[1], 0) / G.length], e = (p: P2): P2 => { const l2 = Math.hypot(p[0] - c[0], p[1] - c[1]); return [p[0] + (c[0] - p[0]) / l2 * i(0.12), p[1] + (c[1] - p[1]) / l2 * i(0.12)]; }; K.prism(O, A, B, L, [a, b, e(b), e(a)], zg - i(2.8), zg + i(2.4), 'belt_guard', 'the belt guard, its rim', 'guard').smooth = k < n8 ? barrelNormal(K.at(0, 0, 0), K.f.z) : k > n8 && k < n8 + 1 + n5 ? barrelNormal(K.at(0, my, f.motor), K.f.z) : undefined; });
  if (f.stencil) for (const s of [1, -1]) {   // on a smooth part of the side, clear of its angles, the inlet, the bearing and the guard before it: as large as there is room for, near eye height
    if (s < 0 && f.closed) continue; const S = f.stencil, tw = S.map(t => textWidth(t)), out2 = line.map(rot), ribs = [-20, -65, -115, -160, -205].map(t => rot([Math.cos(t * rad), Math.sin(t * rad)]));
    const within = (P: P2[], p: P2, m: number) => { let c = false, d = 1e9; P.forEach((a, k) => { const b = P[(k + 1) % P.length], e = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * e[0] + (p[1] - a[1]) * e[1]) / (e[0] ** 2 + e[1] ** 2 || 1))); d = Math.min(d, Math.hypot(p[0] - a[0] - e[0] * t, p[1] - a[1] - e[1] * t)); if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < a[0] + e[0] * (p[1] - a[1]) / e[1]) c = !c; }); return c ? d - m : -d - m; };
    let best = null as { v: number; d: number; y: number; hs: number[]; h: number } | null;
    for (const big of [1, 0.85, 0.7, 0.55]) { for (const n of S.length > 1 ? [S.length, 1] : [1]) { const hs = S.slice(0, n).map((_, k) => i(k ? 2.6 : 4.2) * big), w2 = Math.max(...hs.map((h, k) => h * tw[k])) / 2, ht = hs.reduce((t, h, k) => t + h * (k + 1 < n ? 1.55 : 1), 0);
        for (let y = -D; y <= 1.1 * D; y += 0.04 * D) for (let d = -1.1 * D; d <= 1.1 * D; d += 0.04 * D) { let ok = true; for (let a = 0; a <= 8 && ok; a++) for (let b = 0; b <= 4 && ok; b++) { const p: P2 = [d - w2 + 2 * w2 * a / 8, y + ht * b / 4], r = Math.hypot(...p); ok = within(out2, p, i(1.6)) > 0 && r > (open(s) ? eye + i(3) : 0.24 * D) && !(p[1] < 0 && Math.abs(p[0]) < 0.45 * D) && !(s > 0 && within(G, p, -i(1.5)) > 0) && ribs.every(q => { const t = p[0] * q[0] + p[1] * q[1]; return t < 0 || Math.abs(p[0] * q[1] - p[1] * q[0]) > i(1.6); }); }
          if (ok) { const v = Math.abs(f.at[1] + y + ht / 2 - f.pad - 5.2) + 0.3 * Math.abs(d); if (!best || v < best.v) best = { v, d, y, hs, h: ht }; } } if (best) break; } if (best) break; }
    if (!best) throw new Error(`${f.label}: no room for its name on its side`);
    const zw = K.f.d as V3, ew: V3 = [-s * K.f.z[0], 0, -s * K.f.z[2]], KS = new Kit(w, { o: K.at(s * W / 2, best.y + best.h, best.d), z: zw, y: [0, 1, 0], d: ew }, f.src, f.tag), flip = -ew[2] * zw[0] + ew[0] * zw[2] < 0; let y = 0;
    best.hs.forEach((h, k) => { y -= h; printed(KS, S[k], 0, y, h, 'black_paint', 'its name, stencilled', 'stencil', flip); y -= h * 0.55; });
  }
  const o = rot([(U0 + U1) / 2, H]), dr = rot([0, 1]); return { outlet: K.at(0, o[1], o[0]), dir: K.dir(0, dr[1], dr[0]), len: 1.06 * D, width: W, rotor, W };
}
