// Generator: a centrifugal fan (v2.17.0): scroll housing, inlet cones, the wheel with its shaft (what turns: World.rotors), bearings on pedestals, motor, belt guard, a steel base on spring isolators.
//   Proportions off M-A-4 rev 4 and M-A-5 rev 5 (Westinghouse Series 8000; the scroll of VS-S5-9B and VS-S5-3 as section S5-4 and S5-1 draw them) in wheel diameters: the scroll 1.06 on the
//   outlet's side, .96 a quarter turn on, .86, .76 at the cut-off; the outlet 1.06 long (VS-S5-3: 64" of 60, VS-S5-4: 58 of 54, VS-S5-2: 48 of 45); the housing .8 wide with one inlet, 1.44 with two (36" of 45, 78 of 54).
//   The wheel's blades (12, backward), bearings, pedestals, guards, motors by horsepower, isolators: as such fans have them, ASSUMED.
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
  high?: number; closed?: boolean;
}
export interface FanOut { /** the outlet: its middle, the way the air leaves, its size along the scroll and along the shaft */ outlet: V3; dir: V3; len: number; width: number; rotor: Solid[]; W: number; }
/** a motor's frame by horsepower: half height of its shell, its length (in) */
const FRAME = (hp: number): [number, number] => (hp <= 3 ? [3.6, 12] : hp <= 7.5 ? [4.6, 15] : hp <= 10 ? [5.4, 18] : hp <= 20 ? [6.4, 21] : hp <= 40 ? [8, 26] : hp <= 50 ? [9, 28] : [10.5, 32]);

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
  const eye = 0.42 * D, open = (s: number) => f.dw || s < 0;   // (one inlet: on the side away from the drive)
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
  for (const s of [-1, 1]) if (open(s)) { ring(s * (W / 2 + i(1.5)), eye + i(1.6), s * (W / 2 + i(0.13)), eye + i(0.1), i(0.12), 'the inlet\'s rolled edge'); ring(s * (W / 2 - T - i(0.13)), eye - i(0.1), s * (W / 2 - 0.13 * D), 0.36 * D, i(0.12), 'the inlet cone'); }
  if (f.vanes) for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const a = 2 * Math.PI * k / 9, r0 = 0.09 * D, r1 = eye - i(0.6), c = Math.cos(a), q = Math.sin(a), h = 0.1 * D; pr([[r0 * c - 0.02 * D * q, r0 * q + 0.02 * D * c], [r1 * c - h * q, r1 * q + h * c], [r1 * c + h * q, r1 * q - h * c], [r0 * c + 0.02 * D * q, r0 * q - 0.02 * D * c]], s * (W / 2 + i(1.6)) - i(0.06), s * (W / 2 + i(1.6)) + i(0.06), 'galv_deck', 'a variable inlet vane (M-A-139 rev 6), shut for the picture of it: they turn with the load', 'vane'); }
  // ---------------------------------------------------------------- the wheel: all that turns
  const n0 = w.solids.length, RT = `${f.tag}:rotor`, KR = new Kit(w, K.f, `${f.src}: the wheel, ${Math.round(D * 12)}", ${f.rpm} rpm`, RT) /* (its thick turned pieces with 48 sides) */, rs = Math.max(i(1.2), 0.032 * D), half = W / 2, end0 = half + Math.max(0.34 * D, 0.2 * D + i(8.8)), end = f.front === undefined ? end0 : Math.max(end0, half + i(FRAME(f.hp)[1] + 1.5));   // (end: on the drive's side, where the motor stands beside the housing)
  const hub = f.dw ? 0 : 0.2 * D, wh = f.dw ? 0.36 * D : 0.3 * D;                                       // the back plate's place; a blade's length
  const zs = end + i(5);
  for (const [a, b] of [[-(f.dw ? end0 + i(2.5) : half - 0.1 * D), hub - 0.1 * D], [hub + (f.dw ? 0.1 * D : i(0.15)), zs - i(2)], [zs + i(2), zs + i(2.2)]]) KR.turn(O, 'z', [[a, rs], [b, rs]], 'steel', 'the shaft', 'shaft');
  KR.fine = true;
  KR.turn([hub, 0, 0], 'z', [[-i(0.15), 0.5 * D], [i(0.15), 0.5 * D]], PT, 'the back plate', 'plate');
  for (const s of f.dw ? [-1, 1] : [-1]) {
    KR.turn([hub, 0, 0], 'z', [[s * i(0.15), 0.1 * D], [s * 0.1 * D, 0.075 * D]], 'steel', 'the hub', 'hub');
    for (let k = 0; k < 12; k++) { const a = 2 * Math.PI * k / 12 + (s > 0 ? Math.PI / 12 : 0), p: P2 = [0.3 * D * Math.cos(a), 0.3 * D * Math.sin(a)], b = a + 0.62, q: P2 = [0.495 * D * Math.cos(b), 0.495 * D * Math.sin(b)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: P2 = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l], h = i(0.45);
      const m: P2 = [p[0] + (q[0] - p[0]) * 0.3, p[1] + (q[1] - p[1]) * 0.3];
      KR.prism([hub, 0, 0], A, B, L, [p, [m[0] + n[0] * h, m[1] + n[1] * h], q, [m[0] - n[0] * h, m[1] - n[1] * h]], ...(s > 0 ? [i(0.15), wh] : [-wh, -i(0.15)]) as [number, number], PT, 'a blade, backward, hollow', 'blade'); }
    const nr = 48, z0 = s * wh, z1 = s * (wh + 0.05 * D);                                               // the shroud: a flat cone from the blades' ends in to the eye
    for (let k = 0; k < nr; k++) { const a = 2 * Math.PI * (k + 0.5) / nr, c = Math.cos(a), q = Math.sin(a), h = Math.tan(Math.PI / nr), len = Math.hypot(0.13 * D, z1 - z0), cz = (z1 - z0) / len, cr = -0.13 * D / len; KR.prism([hub + z0, 0.5 * D * q, 0.5 * D * c], [cz, cr * q, cr * c], [0, c, -q], [s * -cr, s * cz * q, s * cz * c], [[0, -0.5 * D * h], [len, -0.37 * D * h], [len, 0.37 * D * h], [0, 0.5 * D * h]], 0, i(0.15), PT, 'the shroud', 'shroud').smooth = coneNormal(cz, cr); }
  }
  // the fan's sheave, inside the guard
  const [mr, ml] = FRAME(f.hp), sr = Math.min(0.24 * D, i(3.1) * f.motorRpm / f.rpm), zg = zs; KR.turn([zg, 0, 0], 'z', [[-i(2), sr], [i(2), sr]], 'steel', 'the fan\'s sheave', 'sheave');
  const rotor = w.solids.slice(n0);
  w.rotors.push({ label: f.label, unit: f.label, parts: rotor, at: f.at, axis: [f.shaft[0], 0, f.shaft[1]], rpm: f.rpm * Math.sign(f.out[1] * f.shaft[0] - f.out[0] * f.shaft[1]) /* the way its scroll opens */, reach: D });
  // ---------------------------------------------------------------- the base: channels on spring isolators; pedestals and bearings; the motor on its rails
  const yb = f.base - f.at[1], yp = f.pad - f.at[1], bh = yb - yp - i(1.6), d0 = f.front ?? Math.min(-0.9 * D, f.motor - i(12)), d1 = Math.max((f.front === undefined ? 1.0 : 0.92) * D, f.motor + i(12)), zA = f.dw ? -end0 : -(half + i(3)), zB = end + i(12), CH = 'the base: a channel', ch = i(2.6);
  const tw = i(0.3), tf = i(0.44), chan = (z0: number, d0: number, z1: number, d1: number, web: 'z0' | 'z1' | 'd0' | 'd1') => {   // web on the side named, both flanges the other way
    const wz0 = web === 'z1' ? z1 - tw : z0, wz1 = web === 'z0' ? z0 + tw : z1, wd0 = web === 'd1' ? d1 - tw : d0, wd1 = web === 'd0' ? d0 + tw : d1;
    K.box(wz0, yb - bh + tf, wd0, wz1, yb - tf, wd1, BS, CH, 'base'); for (const y of [yb - bh, yb - tf]) K.box(z0, y, d0, z1, y + tf, d1, BS, CH, 'base');
  };
  const ds = f.step ?? d0, zi = half - i(2.7); chan(zA, ds, zA + ch, d1, 'z0'); chan(zB - ch, d0, zB, d1, 'z1'); chan(f.step === undefined ? zA + ch : zi, d0, zB - ch, d0 + ch, 'd0'); if (f.step !== undefined) chan(zA + ch, ds, zi, ds + ch, 'd0'); chan(zA + ch, d1 - ch, zB - ch, d1, 'd1');
  for (const s of [-1, 1]) { const z = s * (half - i(1.4)); chan(z - i(1.3), (s < 0 ? ds : d0) + ch, z + i(1.3), d1 - ch, s < 0 ? 'z0' : 'z1'); }
  for (const z of [zA + ch / 2, zB - ch / 2]) for (const d of [(z < 0 ? ds : d0) + i(6), (d0 + d1) / 2, d1 - i(6)]) { K.box(z - i(2.2), yp, d - i(2.2), z + i(2.2), yp + i(0.25), d + i(2.2), 'steel', 'an isolator\'s plate, on its ribbed pad', 'isolator'); K.turn([z, 0, d], 'y', [[yp + i(0.25), i(1.1)], [yb - bh, i(1.1)]], 'black_paint', 'a spring isolator (M-A-139: minimum static deflection 3/8", 1" for the largest)', 'isolator'); }
  // the housing's feet: angles down to the base
  for (const s of [-1, 1]) for (const d of (f.feet ?? [-0.62, 0.72]).map(v => v * D)) { const top = -0.5 * D; K.box(s * half + (s < 0 ? -i(3) : 0), yb, d - i(1.5), s * half + (s < 0 ? 0 : i(3)), top, d + i(1.5), BS, 'the housing\'s foot, an angle', 'foot'); }
  const bearing = (z: number) => {
    const PD = 'the bearing\'s pedestal', rb = rs + i(2.1), ap = rb * Math.cos(Math.PI / 16), foot = -ap - i(0.9), top = foot - i(0.5), PB = 'a pillow block bearing';
    const xi = 0.3 * D - i(1.2), xt = i(2.8), yt = yb + (top - yb) * 0.42, inner = (y: number) => xi + (xt - xi) * (y - yb) / (top - yb);
    for (const s of [-1, 1]) K.prism([z, 0, 0], A, B, L, [[s * xi, yb], [s * (xi + i(2.4)), yb], [s * (xt + i(2.4)), top], [s * xt, top]], -i(1.5), i(1.5), BS, PD, 'pedestal');
    K.prism([z, 0, 0], A, B, L, [[-inner(yt), yt], [inner(yt), yt], [inner(yt + i(2)), yt + i(2)], [-inner(yt + i(2)), yt + i(2)]], -i(1.5), i(1.5), BS, `${PD}, its tie`, 'pedestal');
    K.box(z - i(1.8), top, -i(6.4), z + i(1.8), foot, i(6.4), BS, `${PD}, its plate`, 'pedestal');
    K.box(z - i(1.4), foot, -i(5.6), z + i(1.4), -ap, i(5.6), 'equip_dark', `${PB}, its foot`, 'bearing');
    for (let k = 0; k < 16; k++) { const a = Math.PI * (2 * k - 1) / 16, b = a + Math.PI / 8, r0 = (rs / Math.cos(Math.PI / 24) + i(0.02)) / Math.cos(Math.PI / 16), p = (r: number, t: number): P2 => [r * Math.sin(t), r * Math.cos(t)]; K.prism([z, 0, 0], A, B, L, [p(r0, a), p(rb, a), p(rb, b), p(r0, b)], -i(1.6), i(1.6), 'equip_dark', PB, 'bearing').smooth = barrelNormal(K.at(z, 0, 0), K.f.z); }
    for (const s of [-1, 1]) K.turn([z, foot + i(0.9), s * i(4.6)], 'y', [[0, i(0.55)], [i(0.5), i(0.55)]], 'steel', `${PB}, a bolt`, 'bearing');
    K.turn([z, 0, 0], 'y', [[ap, i(0.25)], [ap + i(0.7), i(0.25)]], 'brass', 'its grease fitting', 'bearing');
  };
  bearing(half + 0.2 * D + i(1)); if (f.dw) bearing(-(half + 0.2 * D + i(1))); else bearing(end - i(1.5));
  const my = yb + i(1) + i(mr) * 1.12, mz = zg - i(3) - i(ml), KM = new Kit(w, K.f, `${f.src}: its motor, ${f.hp} HP, ${f.motorRpm} rpm`, f.tag), MO: V3 = [0, my, f.motor]; KM.fine = true;
  for (const s of [-1, 1]) KM.box(mz, yb, f.motor + s * i(mr) * 0.8 - i(1), mz + i(ml), yb + i(1), f.motor + s * i(mr) * 0.8 + i(1), 'steel', 'a slide rail', 'motor');
  for (const s of [-1, 1]) KM.box(mz + Math.min(i(2.6), i(ml) * 0.2) + i(0.1), yb + i(1), f.motor + s * i(mr) * 0.52, mz + i(ml) - Math.min(i(2.6), i(ml) * 0.2) * 0.8 - i(0.1), my - i(mr) * 0.868, f.motor + s * i(mr) * 0.95, 'equip_dark', 'its feet', 'motor');
  motorBody(KM, mz, my, f.motor, i(mr), i(ml), 'its motor', [[Math.PI, 1.3], [Math.PI / 2, Math.asin(Math.min(0.9, 2.6 / mr)) + 0.07]]); KM.turn(MO, 'z', [[mz + i(ml), i(0.8)], [zg - i(2.9), i(0.8)]], 'steel', 'its shaft', 'motor');
  KM.box(mz + i(ml) * 0.35, my - i(2.5), f.motor + i(mr), mz + i(ml) * 0.35 + i(5), my + i(2.5), f.motor + i(mr) + i(3), 'equip_dark', 'its conduit box', 'conduit_box');
  KM.box(mz + i(ml) * 0.35 + i(5.3), my - i(1), f.motor + i(mr), mz + Math.min(i(ml) * 0.35 + i(8.8), i(ml) - Math.min(i(2.6), i(ml) * 0.2) * 0.8 - i(0.2)), my + i(1), f.motor + i(mr) + i(0.14), 'aluminum', 'its nameplate', 'motor');
  // the belt guard: one box round both sheaves; its face of expanded metal in a frame
  const g0 = sr + i(2.5), g1 = Math.max(i(5.2), i(mr) * 0.6), v: P2 = [f.motor, my], l = Math.hypot(...v), base = Math.atan2(v[1], v[0]), da = Math.acos((g0 - g1) / l), hull: P2[] = [];
  const n8 = 14, n5 = 8; for (let k = 0; k <= n8; k++) { const t = base + da + (2 * Math.PI - 2 * da) * k / n8; hull.push([g0 * Math.cos(t), g0 * Math.sin(t)]); } for (let k = 0; k <= n5; k++) { const t = base - da + 2 * da * k / n5; hull.push([v[0] + g1 * Math.cos(t), v[1] + g1 * Math.sin(t)]); }
  const G = hull; K.prism(O, A, B, L, G, zg + i(2.4), zg + i(3), 'belt_guard', 'the belt guard (M-A-4: "belt guard")', 'guard');
  G.forEach((a, k) => { const b = G[(k + 1) % G.length], c: P2 = [G.reduce((s, p) => s + p[0], 0) / G.length, G.reduce((s, p) => s + p[1], 0) / G.length], e = (p: P2): P2 => { const l2 = Math.hypot(p[0] - c[0], p[1] - c[1]); return [p[0] + (c[0] - p[0]) / l2 * i(0.12), p[1] + (c[1] - p[1]) / l2 * i(0.12)]; }; K.prism(O, A, B, L, [a, b, e(b), e(a)], zg - i(2.8), zg + i(2.4), 'belt_guard', 'the belt guard, its rim', 'guard').smooth = k < n8 ? barrelNormal(K.at(0, 0, 0), K.f.z) : k > n8 && k < n8 + 1 + n5 ? barrelNormal(K.at(0, my, f.motor), K.f.z) : undefined; });
  const o = rot([(U0 + U1) / 2, H]), dr = rot([0, 1]); return { outlet: K.at(0, o[1], o[0]), dir: K.dir(0, dr[1], dr[0]), len: 1.06 * D, width: W, rotor, W };
}
