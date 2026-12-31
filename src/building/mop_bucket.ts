// TOWER A, B4 (v2.20.16; the user: "here i was thinking we could add a mop bucket to the janitors closet"; "improve the model for the mop and bucket; the bucket should follow you when you have the mop and it should make you
// wring it out after a while"): a yellow plastic mop bucket of 44 quarts on four casters, its down-press wringer hung on one end, a cotton string mop standing in the wringer.  In the game one takes the mop in hand
// (WTCWater: the bucket rolls after one, the mop fills and is wrung out); on the page it stands there.  No sheet has it: everything ASSUMED, after the common janitor's bucket of the time.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { P2 } from '../gen/plate';
import type { Plane } from '../world/cutgeom';
import { Kit } from '../gen/kit';
import { mover } from '../gen/door';
import { printed, textWidth } from '../gen/lettering';
import { World } from '../world/world';

/** the bucket was drawn as one of 35 quarts and stood 16 1/2" high: "that mop bucket looks TINY" (the user); it is the 44 quart one, 23" x 18" and 21" to its rim: all but the mop's handle that much larger */
const SIZE = 1.25, i = (v: number) => v * SIZE / 12, thin = (v: number) => v / SIZE, UP: V3 = [0, 1, 0], SRC = 'the user: "we could add a mop bucket to the janitors closet"; its make and place ASSUMED', T = "the janitor's mop bucket";
/** a rectangle with rounded corners about the middle (half its length along z, half its width along d, the corners' radius; inches), anticlockwise in (d, z) */
const rounded = (hz: number, hd: number, r: number, n = 7): P2[] => ([[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]] as const).flatMap(([a, b, q]) => Array.from({ length: n + 1 }, (_, k): P2 => { const t = (q + k / n) * Math.PI / 2; return [i(a * (hd - r) + r * Math.cos(t)), i(b * (hz - r) + r * Math.sin(t))]; }));
const RIM = { hz: 9.3, hd: 7.2, r: 2.6 };
/** a band round the bucket, bent out of flat strips: `sec` its section (inches: how far in from the rim's outline, how high), the same all round, mitred from strip to strip */
function band(K: Kit, sec: P2[], mat: string, what: string, tag: string) {
  const P = rounded(RIM.hz, RIM.hd, RIM.r), n = P.length, dirs = P.map((p, k) => { const q = P[(k + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l, l]; }), low = Math.min(...sec.map(s => s[0]));
  for (let k = 0; k < n; k++) {
    const [ed, ez, len] = dirs[k], half = (j: number) => { const [ad, az] = dirs[(j + n - 1) % n], [bd, bz] = dirs[j % n]; return Math.tan(Math.acos(Math.min(1, ad * bd + az * bz)) / 2); }, t0 = half(k), t1 = half(k + 1), more: Plane[] = [];
    if (t0 > 1e-6) { const h = Math.hypot(t0, 1); more.push([t0 / h, 0, -1 / h, 0]); } if (t1 > 1e-6) { const h = Math.hypot(t1, 1); more.push([t1 / h, 0, 1 / h, len / h]); }
    K.prism([P[k][1], 0, P[k][0]], [ed, 0, -ez], UP, [ez, 0, ed], sec.map(([a, h]) => [i(a), i(h)]), Math.min(0, i(low) * t0), len - Math.min(0, i(low) * t1), mat, what, tag, more);
  }
}
const disc = (r: number, n = 12) => Array.from({ length: n }, (_, k): P2 => [i(r) * Math.cos(2 * k * Math.PI / n), i(r) * Math.sin(2 * k * Math.PI / n)]);
/** a cord through these points (feet), r inches thick */
function cord(K: Kit, P: V3[], r: number, mat: string, what: string, tag: string) {
  for (let k = 0; k + 1 < P.length; k++) {
    const a = P[k], b = P[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (L < 1e-5) continue; const t = [0, 1, 2].map(n => (b[n] - a[n]) / L) as V3, w: V3 = Math.abs(t[1]) > 0.8 ? [1, 0, 0] : UP, h0: V3 = [w[1] * t[2] - w[2] * t[1], w[2] * t[0] - w[0] * t[2], w[0] * t[1] - w[1] * t[0]], h = Math.hypot(...h0), n1 = h0.map(v => v / h) as V3, n2: V3 = [t[1] * n1[2] - t[2] * n1[1], t[2] * n1[0] - t[0] * n1[2], t[0] * n1[1] - t[1] * n1[0]];
    K.prism(a, n1, n2, t, disc(r, 6), -i(r * 0.4), L + i(r * 0.4), mat, what, tag);
  }
}
/** where things of it are, about its foot (inches: along, up, across): the mop's clamp as it stands in the wringer, the lever's pivot, its water when it is all but empty and when it is full, how far the jaw goes */
export const MOP = { clamp: [-5.3, 18.6, 0], lean: 0.1, pivot: [-5.4, 18.7, 0], low: 4.3, full: 14.2, jaw: 2.0 } as const;

/** at: the middle of its foot on the floor (x, El, z); the wringer stands at its -x end; lv: its level's letters in the tags; basin: the closet's mop basin, its corner at the walls (x, z), 2' by 3' (v2.21.10: any bucket is poured out in any of them) */
export function mopBucket(w: World, at: V3, lv: string, basin: [number, number]) {
  const BASIN: V3 = [basin[0] + 1, yOf(at[1]) + 10 / 12, basin[1] + 1.5];
  const Y = 'safety_yellow', home: V3 = [at[0], yOf(at[1]), at[2]], F = { o: [0, 0, 0] as V3, z: [1, 0, 0] as V3, y: UP, d: [0, 0, 1] as V3 }, kit = () => new Kit(new World('item'), F, SRC, `arch:${lv}c:mop`), roles: [string, Kit][] = [];
  const role = (name: string) => { const K = kit(); roles.push([name, K]); return K; };

  // ---- the bucket: a tub that narrows downward, its rolled rim, a foot with a soft bumper round it, four casters
  const K = role('bucket'), inset = (y: number) => 2.35 * (16.5 - y) / 12.7;
  K.collide = true; band(K, [[inset(3.8), 3.8], [0, 16.5], [0.16, 16.5], [inset(3.8) + 0.16, 3.8]], Y, `${T}: its side`, 'bucket');
  { const b = inset(3.8); K.prism([0, 0, 0], [0, 0, 1], [1, 0, 0], UP, rounded(RIM.hz - b, RIM.hd - b, RIM.r - b + 0.4, 5), i(3.62), i(3.8), Y, `${T}: its bottom`, 'bucket'); } K.collide = false;
  band(K, [[-0.5, 16.3], [-0.42, 16.55], [-0.2, 16.68], [0.08, 16.68], [0.16, 16.55], [0.16, 16.3]], Y, `${T}: its rolled rim`, 'bucket'); band(K, [[-0.5, 15.75], [-0.5, 16.3], [-0.36, 16.3], [-0.36, 15.75]], Y, `${T}: its rolled rim`, 'bucket');
  band(K, [[inset(9.1) - 0.09, 9], [inset(9.4) - 0.09, 9.3], [inset(9.4) + 0.03, 9.3], [inset(9.1) + 0.03, 9]], Y, `${T}: a rib round it`, 'bucket');
  band(K, [[1.2, 2.75], [1.05, 2.95], [1.05, 3.65], [1.2, 3.85], [2.45, 3.85], [2.45, 2.75]], 'rubber', `${T}: the bumper round its foot`, 'bucket');
  for (const a of [-1, 1]) for (const b of [-1, 1]) {      // (each caster trails toward the wringer's end, as it is drawn along)
    const z = a * i(5.7), d = b * i(3.7), W = z - i(0.55), C = 'caster'; K.turn([z, 0, d], 'y', [[i(2.62), i(1.05)], [i(3.62), i(1.05)]], Y, `${T}: a caster's socket`, C); K.turn([z, 0, d], 'y', [[i(2.42), i(0.8)], [i(2.62), i(0.8)]], 'satin_chrome', `${T}: a caster's bearing`, C);
    K.turn([W, i(1.25), d], 'd', [[-i(0.42), i(1.05)], [-i(0.3), i(1.25)], [i(0.3), i(1.25)], [i(0.42), i(1.05)]], 'rubber', `${T}: a caster's wheel`, C); K.turn([W, i(1.25), d], 'd', [[-i(0.46), i(0.55)], [i(0.46), i(0.55)]], 'satin_chrome', `${T}: a caster's hub`, C); K.turn([W, i(1.25), d], 'd', [[-i(0.68), i(0.17)], [i(0.68), i(0.17)]], 'steel', `${T}: a caster's axle`, C);
    for (const s of [-1, 1]) K.prism([W, i(1.25), d + s * i(0.54)], [1, 0, 0], UP, [0, 0, 1], [[-i(0.36), -i(0.36)], [i(0.3), -i(0.36)], [i(1.05), i(1.17)], [-i(0.1), i(1.17)]], -i(0.045), i(0.045), 'satin_chrome', `${T}: a caster's fork`, C);
  }
  for (const s of [-1, 1]) {      // (moulded words on the long sides)
    const dY = 12.7, dA = 2.35, l = Math.hypot(dY, dA), o = K.at(0, i(12.6), s * (i(RIM.hd) - i(inset(12.6)) + 0.0006)) /* (v2.21.10: at the words' own height: till then they stood 2 7/8" off the side) */, S = new Kit(K.w, { o, z: [s, 0, 0], y: [0, dY / l, s * dA / l], d: [0, -s * 0 + -dA / l, s * dY / l] }, SRC, `arch:${lv}c:mop`);
    const Q = new Kit(K.w, { o, z: S.f.z, y: S.f.y, d: S.f.d.map(v => -v) as V3 }, SRC, `arch:${lv}c:mop`), into = Q.f.d, fl = -into[2] * Q.f.z[0] + into[0] * Q.f.z[2] < 0, put = (t: string, h: number, y: number) => printed(Q, t, (fl ? 1 : -1) * textWidth(t) * i(h) / 2, i(y), i(h), 'black_paint', `${T}: its words`, 'letter', fl, true); put('CAUTION', 1.25, 0); put('WET FLOOR', 0.7, -1.05);
  }
  { const P: V3[] = [-1, 1].flatMap(s => { const L: V3[] = [[i(7.4), i(15.9), s * i(7.75)], [i(9.9), i(14.4), s * i(6.6)], [i(10.35), i(14.1), s * i(4.6)]]; return s < 0 ? L : L.reverse(); }); cord(K, P, 0.15, 'steel_bright', `${T}: its wire handle, let down`, 'bucket'); for (const s of [-1, 1]) K.turn([i(7.4), i(15.9), s * i(7.75)], 'd', [[-i(0.3), i(0.32)], [i(0.3), i(0.32)]], Y, `${T}: the wire handle's eye`, 'bucket'); }

  // ---- the wringer: a hopper of slotted plates hung in the rim's end, a jaw that a lever presses
  const G = 'wringer', cheek: P2[] = [[-8.7, 20.4], [-8.7, 16.9], [-7.75, 9.8], [-3.0, 9.8], [-2.0, 16.9], [-2.0, 20.4]]; for (const s of [-1, 1]) K.prism([0, 0, s * i(5.12)], [1, 0, 0], UP, [0, 0, 1], cheek.map(([a, h]) => [i(a), i(h)]), -i(0.14), i(0.14), Y, `${T}: the wringer's cheek`, G);
  for (const [z, l] of [[-8.75, 5.26], [-2.05, 7.5]] as const) K.box(i(z - 0.35), i(16.7), -i(l), i(z + 0.35), i(17.05), i(l), Y, `${T}: the wringer rests on the rim`, G);
  for (const s of [-1, 1]) K.box(i(-8.4), i(16.7), s < 0 ? -i(7.5) : i(5.26), i(-2.4), i(16.95), s < 0 ? -i(5.26) : i(7.5), Y, `${T}: the wringer's shelf on the rim`, G);
  const plate = (J: Kit, top: number, bot: number, y0: number, y1: number, what: string) => {      // (ribs between rails: water runs out between them)
    const at = (y: number) => bot + (top - bot) * (y - y0) / (y1 - y0), bar = (y: number, h: number, d0: number, d1: number, t: number) => J.prism([0, 0, 0], [1, 0, 0], UP, [0, 0, 1], ([[at(y) - t, y], [at(y) + t, y], [at(y + h) + t, y + h], [at(y + h) - t, y + h]] as P2[]).map(([a, b]) => [i(a), i(b)]), i(d0), i(d1), Y, what, G);
    for (let k = 0; k < 13; k++) bar(y0, y1 - y0, -4.72 + k * 0.76, -4.72 + k * 0.76 + 0.34, 0.09); for (let k = 0; k < 6; k++) bar(y0 + k * (y1 - y0 - 0.36) / 5, 0.36, -4.96, 4.96, 0.14);
  };
  plate(K, -8.3, -7.4, 10, 20, `${T}: the wringer's back plate`); const J = role('jaw'); plate(J, -2.35, -3.15, 10.2, 19.6, `${T}: the wringer's jaw`);
  const L = role('lever'), [pz, py] = [i(MOP.pivot[0]), i(MOP.pivot[1])]; for (const s of [-1, 1]) { K.turn([pz, py, s * i(5.26)], 'd', s < 0 ? [[-i(0.5), i(0.75)], [0, i(0.95)]] : [[0, i(0.95)], [i(0.5), i(0.75)]], Y, `${T}: the wringer's bearing`, G); L.prism([pz, py, s * i(5.78)], [1, 0, 0], UP, [0, 0, 1], [[-i(0.5), -i(0.55)], [i(0.4), -i(0.65)], [i(2.9), -i(0.35)], [i(2.9), i(0.35)], [i(0.4), i(0.65)], [-i(0.5), i(0.55)]], -i(0.13), i(0.13), Y, `${T}: the wringer's arm`, 'lever'); }
  { const a = -0.24, D: V3 = [Math.sin(a), Math.cos(a), 0], N: V3 = [Math.cos(a), -Math.sin(a), 0], O: V3 = [pz, py, i(6.35)]; L.prism(O, N, [0, 0, 1], D, disc(0.95, 16), -i(0.7), i(1.6), Y, `${T}: the lever's hub`, 'lever'); L.prism(O, N, [0, 0, 1], D, disc(0.52, 16), i(1.6), i(19), 'steel_bright', `${T}: the wringer's lever`, 'lever'); L.prism(O, N, [0, 0, 1], D, disc(0.7, 16), i(19), i(24.5), 'rubber', `${T}: the lever's grip`, 'lever'); }
  { const Wt = role('water'), b = inset(MOP.low) + 0.2; Wt.prism([0, 0, 0], [0, 0, 1], [1, 0, 0], UP, rounded(RIM.hz - b, RIM.hd - b, RIM.r - b + 0.6, 5), i(MOP.low - 0.05), i(MOP.low), 'water_dirty', `${T}: the water in it`, 'water'); }

  // ---- the mop: a wooden handle, a clamp over the headband, looped cotton strings; standing in the wringer
  const M = role('handle'), c: V3 = [i(MOP.clamp[0]), i(MOP.clamp[1]), 0], D: V3 = [-Math.sin(MOP.lean), Math.cos(MOP.lean), 0], N: V3 = [Math.cos(MOP.lean), Math.sin(MOP.lean), 0], X: V3 = [0, 0, 1], H = 'mop';
  M.prism(c, N, X, D, disc(thin(0.56), 16), i(2.6), i(thin(59)), 'plywood', "the mop's handle, wood", H); M.prism(c, N, X, D, disc(thin(0.45), 16), i(thin(59)), i(thin(59.4)), 'plywood', "the mop's handle, wood", H); M.prism(c, N, X, D, disc(thin(0.72), 16), i(0.9), i(4.6), 'steel_bright', "the mop's socket", H); M.prism(c, N, X, D, disc(thin(0.79), 16), i(3.9), i(4.25), 'steel_bright', "the socket's bead", H);
  M.prism(c, X, D, N.map(v => -v) as V3, [[-i(2.75), -i(0.1)], [i(2.75), -i(0.1)], [i(2.75), i(0.35)], [i(0.9), i(1.35)], [-i(0.9), i(1.35)], [-i(2.75), i(0.35)]], -i(0.52), i(0.52), 'steel_bright', "the mop's clamp", H); for (const s of [-1, 1]) M.prism([c[0], c[1], s * i(2.95)], N, X, D, disc(0.36, 12), -i(0.3), i(0.5), 'satin_chrome', "the clamp's wing nut", H);
  const strings = (S: Kit, pts: (k: number, u: number, s: number, j: number) => V3[]) => { for (let k = 0; k < 40; k++) { const u = (k % 20 - 9.5) / 9.5; cord(S, pts(k, u, k < 20 ? -1 : 1, Math.sin(k * 12.9898)), 0.15, 'duct_canvas', "the mop's strings, cotton", H); } S.box(c[0] - i(0.42), c[1] - i(0.75), -i(2.6), c[0] + i(0.42), c[1] - i(0.05), i(2.6), 'duct_canvas', "the mop's headband", H); };
  strings(role('hang'), (_, u, s, j) => [[c[0] + s * i(0.25), c[1] - i(0.6), u * i(2.4)], [c[0] + s * i(0.75 + 0.2 * j), c[1] - i(3.6), u * i(2.6)], [c[0] + s * i(0.8 + 0.3 * j), c[1] - i(7.2), u * i(2.7) + j * i(0.15)], [c[0] + s * i(0.5 - 0.3 * j), c[1] - i(11.2 + 1.3 * j), u * i(2.5)]]);
  // (and as they lie on the floor under the clamp when one mops: the game's only)
  const lay = kit(), y0 = c[1] - i(5); strings(lay, (k, u, s, j) => { const a = Math.atan2(s * (0.75 + 0.25 * Math.abs(Math.sin(k * 7.7))), u * 1.25), r = 6.6 + 1.5 * j, h = 0.17 + 0.3 * ((k * 7) % 5) / 5, p = (f: number, y: number, b = 0): V3 => [c[0] + s * i(0.25) * (1 - f) + i(r) * f * Math.sin(a + b), y0 + i(y), u * i(2.4) * (1 - f) + i(r) * f * Math.cos(a + b)]; return [p(0, 4.4), p(0.22, 3.1), p(0.45, 1.3), p(0.62, h + 0.25), p(0.82, h, 0.12 * j), p(1, h, 0.3 * j)]; });

  const parts = roles.flatMap(([name, k]) => mover(w, k.w, () => ({ p: home, yaw: 0 })).parts.map(q => ({ ...q, role: name }))), b = inset(MOP.low) + 0.2, f = inset(MOP.full) + 0.2, V = (a: number, y: number, d = 0): V3 => [i(a), i(y), i(d)];
  w.items.push({ kind: 'mop', name: "the janitor's mop", home, out: [0, 0, -1], parts, aside: [{ role: 'splay', w: lay.w }], holds: 1, reach: 0.85, height: 4.8, tag: `arch:${lv}c:mop:mop`,
    marks: { clamp: c, up: D, across: X, foot: [0, i(5), 0], pivot: V(MOP.pivot[0], MOP.pivot[1]), press: V(-MOP.jaw, 0), low: V(0, MOP.low), full: V(0, MOP.full), grow: [(RIM.hz - f) / (RIM.hz - b), 1, (RIM.hd - f) / (RIM.hd - b)],
      // v2.20.18 (the user: "actually dump the mop bucket"): the lip it is poured over, where a hand takes it under each long side; the mop basin (b4_fittings.ts): the middle of its rim, half its size, the way to the wall the mop leans on
      lip: V(RIM.hz + 0.5, 16.68), hold: V(-3.5, 5.5, 5.5), basin: [BASIN[0] - home[0], BASIN[1] - home[1], BASIN[2] - home[2]], size: [1, 0, 1.5], lean: [-1, -0.9, 0] } });
  return "the janitor's mop and bucket";
}
/** v2.21.10 (the user: "a broom in the closet too, with a sweeping sound"): a corn broom, 4'-8" over all, 11 1/2" wide, three rows of red stitches, its straw wired on a wooden handle; it leans on the wall `to` (x, z) from its foot at `at` (x, El, z).  ASSUMED */
export function broom(w: World, at: V3, to: [number, number], lv: string) {
  const u = (v: number) => v / 12, home: V3 = [at[0], yOf(at[1]), at[2]], T = "the janitor's broom", dx = to[0] - at[0], dz = to[1] - at[2], far = Math.hypot(dx, dz), W: V3 = [dx / far, 0, dz / far], a = Math.asin((far - 0.045) / 4.66), D: V3 = [W[0] * Math.sin(a), Math.cos(a), W[2] * Math.sin(a)], X: V3 = [W[2], 0, -W[0]], N: V3 = [W[0] * Math.cos(a), -Math.sin(a), W[2] * Math.cos(a)];
  const K = new Kit(new World('item'), { o: [0, 0, 0], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, `${T} (the user, 2026-12-31; its make ASSUMED)`, `arch:${lv}c:broom`), O: V3 = [0, u(0.12), 0], S = 'straw', wide = (l: number) => l <= 8.6 ? 5.75 - 0.75 * l / 8.6 : l <= 11.6 ? 5 - 1.7 * (l - 8.6) / 3 : 3.3 - 2.25 * (l - 11.6) / 2.6, thick = (l: number) => l <= 8.6 ? 0.72 : l <= 11.6 ? 0.68 : 0.9;
  const n = 26, L = [0, 8.6, 11.6, 14.2]; for (let j = 0; j < 3; j++) for (let k = 0; k < n; k++) for (const s of [-1, 1]) {      // (the straw in twenty-six stalks' bundles before and behind, uneven at the ends)
    const e = [k, k + 1].map(q => 2 * q / n - 1), g = j ? 0 : 0.03, low = j ? L[j] : 0.28 + 0.32 * Math.sin(k * 7.3 + s * 2.1), P = ([[e[0] + g, L[j]], [e[1] - g, L[j]], [e[1], L[j + 1]], [e[0], L[j + 1]]] as P2[]).map(([f, l]): P2 => [u(f * wide(l)), u(l === L[j] ? low : l)]), t = thick(L[j]) * Math.sqrt(1 - 0.55 * ((k + 0.5) * 2 / n - 1) ** 2); K.prism(O, X, D, N, P, s < 0 ? -u(t) : 0, s < 0 ? 0 : u(t), S, `${T}: its straw`, 'straw'); }
  for (const l of [8.9, 9.9, 10.9]) K.prism(O, X, D, N, [[-u(wide(l) + 0.06), u(l - 0.09)], [u(wide(l) + 0.06), u(l - 0.09)], [u(wide(l) + 0.06), u(l + 0.09)], [-u(wide(l) + 0.06), u(l + 0.09)]], -u(0.76), u(0.76), 'fa_red', `${T}: a row of its stitches`, 'straw');
  for (const [l, r] of [[14.2, 1.06], [14.5, 1.1], [14.8, 1.08], [15.1, 1.02], [15.4, 0.92], [15.7, 0.8]]) K.prism(O, N, X, D, Array.from({ length: 20 }, (_, k): P2 => [u(r) * Math.cos(Math.PI * k / 10), u(r) * Math.sin(Math.PI * k / 10)]), u(l), u(l + 0.3), 'steel_bright', `${T}: the wire its straw is bound with`, 'straw');
  const disc2 = (r: number): P2[] => Array.from({ length: 20 }, (_, k): P2 => [u(r) * Math.cos(Math.PI * k / 10), u(r) * Math.sin(Math.PI * k / 10)]); K.prism(O, N, X, D, disc2(0.46), u(16), u(55.4), 'plywood', `${T}: its handle, wood`, 'handle'); K.prism(O, N, X, D, disc2(0.36), u(55.4), u(55.8), 'plywood', `${T}: its handle, wood`, 'handle');
  const c = [0, 1, 2].map(k => O[k] + D[k] * u(14)) as V3, parts = mover(w, K.w, () => ({ p: home, yaw: 0 })).parts.map(q => ({ ...q, role: 'handle' }));
  w.items.push({ kind: 'broom', name: T, home, out: [-W[0], 0, -W[2]], parts, holds: 0, reach: 0.55, height: 4.6, tag: `arch:${lv}c:broom:broom`, marks: { clamp: c, up: D, across: X, foot: [0, u(14), 0] } });
  return 'his broom';
}
