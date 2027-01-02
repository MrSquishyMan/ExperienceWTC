// TOWER A, B1 (v2.23.1): what its walls and rooms are fitted with, off A-AB-238 rev 9 ("Miscellaneous Interior Details"), A-A-16 rev 24 and A-A-17 rev 20.
//   The black boards at waist height (the user and their picture; tools/plans/b1_board.py).  Details A, B: over the doors to the loading platform a roll-up curtain in its metal hood, in steel guide angles; 3" x 3" x 3/8" guard angles, 5'-0" high, at the
//   brick corners; 3/4" plaster on metal lath over the recess.  Details C, D: the revolving door, 6'-6" in diameter, in its stainless steel enclosure, 6'-10" high under a 3 1/16" cornice.  Details A1, B1: the same hood between the loading dock vestibule and
//   the corridor.  Details H, J: the bundle and letter box.  The cement base of the pump room and the janitor's closet; the metal partition at Corridor #2's north side (the plans of 1998 and 2001); the janitor's basin, mop, bucket and broom.
import { solidAABB, type World } from '../world/world';
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import { World as Bench } from '../world/world';
import { Kit } from '../gen/kit';
import { openLater } from '../gen/openings';
import { mover, type Door } from '../gen/door';
import type { P2 } from '../gen/plate';
import { mopBasin } from './level_fittings';
import { broom, mopBucket } from './mop_bucket';
import B from '../../data/tower_a/b1_board.json';

const C = 103.583, FL = 294, i = (v: number) => v / 12, E = (f: number, n = 0) => C - f - n / 12, N = E, UP: V3 = [0, 1, 0], T = 'arch:b1c', AB = 'A-AB-238 rev 9';
const BLACK = 'black_paint', ST = 'satin_chrome', STEEL = 'equip_dark', HM = 'enamel_grey';

/** the rooms with the 2" of cement over their lowered slab */
const FILLED = [[44.2, 201.8, 5.5, 157.2], [81.7, 127.3, 71.6, 111.5], [54.9, 127.3, 44.8, 111.5], [136.1, 127.3, 124.9, 111.5]].map(q => q.map(v => C - v));
/** a straight run on a wall's face: its section [out from the face, up from `y0`], from u0 to u1 */
function along(w: World, [ax, sg, n, u0, u1]: number[], y0: number, sec: P2[], mat: string, src: string, what: string, tag: string) {
  const K = new Kit(w, { o: ax === 0 ? [n, yOf(y0), 0] : [0, yOf(y0), n], z: ax === 0 ? [0, 0, 1] : [1, 0, 0], y: UP, d: ax === 0 ? [sg, 0, 0] : [0, 0, sg] }, src, T); K.collide = true;
  K.prism([0, 0, 0], [0, 0, 1], UP, [1, 0, 0], sec, u0, u1, mat, what, tag);
}
/** details A, B / A1, B1: the hood, its curtain's foot and the guides beside a doorway: x the wall's face, s the side it hangs on, z the doorway's middle, w its width, h its head */
function rollUp(w: World, x: number, s: number, z: number, wd: number, h: number, det: string) {
  const K = new Kit(w, { o: [x, yOf(FL), z], z: [0, 0, 1], y: UP, d: [s, 0, 0] }, `${AB}, ${det}`, T), g = wd / 2 + i(2.75), L = g + i(3.05), H0 = h + i(2.2), D = i(12.625), R = i(6.6); K.collide = true;
  // the hood: bent sheet, its back open to the wall: a flat foot, its nose round; two end plates
  const mid: P2 = [D - R, H0 + i(1.2) + R], arc: P2[] = []; for (let k = 0; k <= 9; k++) { const a = -Math.PI / 2 + Math.PI * k / 9; arc.push([mid[0] + R * Math.cos(a), mid[1] + R * Math.sin(a)]); }
  const out: P2[] = [[mid[0] - i(1.4), H0], ...arc.slice(1), [i(0.06), mid[1] + R]], t = i(0.075);
  const inn: P2[] = out.map((p, k) => k === 0 ? [p[0], p[1] + t] : k === out.length - 1 ? [p[0], p[1] - t] : [mid[0] + (p[0] - mid[0]) * (R - t) / R, mid[1] + (p[1] - mid[1]) * (R - t) / R]);      // (its inner side, mitred at every bend)
  for (let k = 0; k + 1 < out.length; k++) K.prism([0, 0, 0], [0, 0, 1], UP, [1, 0, 0], [out[k], out[k + 1], inn[k + 1], inn[k]], -L, L, HM, 'the metal hood', 'hood');
  const end: P2[] = [[i(0.06), H0], [mid[0] - i(1.4), H0], ...arc.slice(1), [i(0.06), mid[1] + R]];
  for (const e of [-1, 1]) K.prism([0, 0, 0], [0, 0, 1], UP, [1, 0, 0], end, e < 0 ? -L - i(0.19) : L, e < 0 ? -L : L + i(0.19), HM, "the hood's end plate", 'hood');
  // the curtain, rolled up on its barrel; its last slats and the bottom bar look out under the hood
  K.fine = true; K.turn([0, mid[1], mid[0]], 'z', [[-L + i(0.1), R - i(1.3)], [L - i(0.1), R - i(1.3)]], 'galv_sheet', 'the curtain, rolled up on its barrel', 'curtain'); K.fine = false;
  K.box(-g + i(0.3), H0 - i(1.2), i(2.35), g - i(0.3), H0 + i(1.1), i(2.47), 'galv_sheet', "the curtain's last slat", 'curtain');
  for (const d of [i(2.22), i(2.47)]) K.box(-g + i(0.3), H0 - i(1.5), d, g - i(0.3), H0 - i(0.1), d + i(0.13), STEEL, 'the bottom bar, two angles', 'curtain');
  // the guides: at each jamb a wall angle and two angles with the groove between them
  for (const e of [-1, 1]) {
    const b = (a: number, c: number, d0: number, d1: number, what: string) => K.box(e < 0 ? -c : a, 0, d0, e < 0 ? -a : c, H0 - i(0.05), d1, STEEL, what, 'guide');
    b(g, g + i(3), i(0.02), i(0.25), 'the steel guide: its wall angle'); b(g + i(2.75), g + i(3), i(0.25), i(2.9), 'the steel guide: its wall angle'); b(g, g + i(2.7), i(2), i(2.19), 'the steel guide angle'); b(g, g + i(2.7), i(2.71), i(2.9), 'the steel guide angle');
    for (let y = 0.6; y < H0 - 0.3; y += 1.5) K.turn([e * (g + i(1.2)), y, i(0.25)], 'd', [[0, i(0.36)], [i(0.28), i(0.36)]], 'galv_sheet', "an anchor's head", 'bolt');
  }
}
/** details C, D: the revolving door: its middle at x, z; the way through runs along x; s: toward the corridor */
function revolving(w: World, x: number, z: number, s: number, face: number) {
  const src = `${AB}, details C and D: revolving door 6'-6" in diameter, stainless steel enclosure 6'-10" high, 3 1/16" cornice`, K = new Kit(w, { o: [x, yOf(FL), z], z: [0, 0, 1], y: UP, d: [s, 0, 0] }, src, `${T}:revolve`), R = 3.25, H = 6 + 10 / 12, t = i(1.5), a0 = Math.asin(2.2188 / R) + 0.035, M = 14; K.collide = true;
  const pol = (r: number, a: number): P2 => [r * Math.sin(a), r * Math.cos(a)];            // (along z, along the way)
  const sect = (r0: number, r1: number, a: number, b: number, y0: number, y1: number, mat: string, what: string, tag: string) => K.prism([0, 0, 0], [1, 0, 0], [0, 0, 1], UP, [pol(r0, a), pol(r1, a), pol(r1, b), pol(r0, b)], y0, y1, mat, what, tag);
  for (const e of [1, -1]) {
    const A = (k: number) => e * (a0 + (Math.PI - 2 * a0) * k / M);
    for (let k = 0; k < M; k++) { sect(R, R + t, A(k), A(k + 1), 0, i(10), ST, 'the enclosure: its base', 'shell'); sect(R + i(0.5), R + i(0.72), A(k), A(k + 1), i(10), H - i(3), 'glass', 'the enclosure: its curved glass', 'pane'); sect(R, R + t, A(k), A(k + 1), H - i(3), H, ST, 'the enclosure: its head', 'shell'); }
    for (const k of [0, M / 2, M]) { const c = A(k), h = i(1.1) / R; for (const [r0, r1] of [[R, R + i(0.42)], [R + i(0.74), R + t]]) sect(r0, r1, c - h, c + h, i(10), H - i(3), ST, 'the enclosure: a post', 'shell'); }
    // the closure from the enclosure to the wall, at 45 degrees (detail D: 8" wide), as high as the enclosure
    const q = pol(R + t + 0.004, e * (Math.PI - a0 - 0.14)), far = -Math.abs(face - x) + 0.003, l = Math.abs(far - q[1]), c = Math.SQRT1_2 * i(0.25);
    K.prism([0, 0, 0], [1, 0, 0], [0, 0, 1], UP, [q, [q[0] + e * l, far], [q[0] + e * (l + 2 * c), far], [q[0] + e * c, q[1] + c]], 0, H, ST, 'the stainless steel closure to the wall', 'closure');
  }
  // the ceiling, the cornice round it: in twelve segments each way
  // (cut flat at the wall's face; through the opening, 4'-5 1/4" wide, its soffit and cornice go on straight)
  const lim: [number, number, number, number][] = [[0, -1, 0, Math.abs(face - x) - 0.003]], top = (P: P2[], y0: number, y1: number, what: string) => { if (P.every(p => p[1] < -Math.abs(face - x) + 0.01)) return; K.prism([0, 0, 0], [1, 0, 0], [0, 0, 1], UP, P, y0, y1, ST, what, 'top', P.some(p => p[1] < -Math.abs(face - x)) ? lim : []); };
  const n = 24; for (let k = 0; k < n; k++) { const a = 2 * Math.PI * k / n, b = 2 * Math.PI * (k + 1) / n, ring = (r0: number, r1: number): P2[] => [pol(r0, a), pol(r1, a), pol(r1, b), pol(r0, b)]; top([[0, 0], pol(R + t, a), pol(R + t, b)], H + i(0.02), H + i(1), 'its ceiling'); top(ring(R + t + 0.002, R + t + i(0.75)), H + i(0.02), H + i(3.0625), 'the cornice'); top(ring(R - i(3), R + t), H + i(1.02), H + i(3.0625), 'the cornice'); }
  K.box(-2.2188, H + i(0.02), -Math.abs(face - x) - 1, 2.2188, H + i(3.0625), -Math.abs(face - x) - 0.003, ST, 'its soffit through the wall', 'top');
  K.fine = true; K.turn([0, 0, 0], 'y', [[0.002, i(3)], [i(0.5), i(3)]], ST, 'the floor bearing', 'post'); K.fine = false;
  // the four wings: two leaves of two wings each, standing in an X; folded flat to the middle by hand, as such a door's wings are to let large things by
  const o: V3 = [x, yOf(FL), z], leaves: Door[] = [];
  for (const g of [0, 1]) {
    const wb = new Bench('wing'), q = new Kit(wb, { o: [0, 0, 0], z: [0, 0, 1], y: UP, d: [1, 0, 0] }, src, `${T}:revolve`), y0 = i(0.6), y1 = H - i(0.3), G = R - i(0.35), th = i(0.8); q.collide = true;
    for (const e of [-1, 1]) {
      const b = (a: number, c: number, p: number, r: number, h: number, mat: string, what: string, tag: string) => q.box(e < 0 ? -c : a, p, -h, e < 0 ? -a : c, r, h, mat, what, tag), k0 = i(1.35);
      b(k0, k0 + i(2), y0 + i(0.4), y1 - i(0.4), th, ST, "a wing's stile", 'wing'); b(G - i(2.6), G - i(0.6), y0 + i(0.4), y1 - i(0.4), th, ST, "a wing's stile", 'wing'); b(k0 + i(2), G - i(2.6), y0 + i(0.4), y0 + i(8.4), th, ST, "a wing's foot rail", 'wing'); b(k0 + i(2), G - i(2.6), y1 - i(3.4), y1 - i(0.4), th, ST, "a wing's head rail", 'wing');
      b(k0 + i(2), G - i(2.6), y0 + i(8.4), y1 - i(3.4), i(0.125), 'glass', "a wing's glass", 'pane'); b(G - i(0.6), G, y0 + i(0.4), y1 - i(0.4), i(0.15), 'rubber', "a wing's weather strip", 'strip'); b(i(3.1), G - i(0.6), i(0.1), y0 + i(0.4), i(0.15), 'rubber', "a wing's sweep", 'strip');
      for (const f of [-1, 1]) { const d0 = f < 0 ? -th - i(1.9) : th + i(1.1), d1 = f < 0 ? -th - i(1.1) : th + i(1.9), u0 = k0 + i(1), u1 = G - i(1.6); q.box(e < 0 ? -u1 : u0, 3.3, d0, e < 0 ? -u0 : u1, 3.3 + i(1.2), d1, ST, "a wing's push bar", 'bar'); for (const u of [u0, u1 - i(0.8)]) q.box(e < 0 ? -u - i(0.8) : u, 3.3 + i(0.2), f < 0 ? d1 : th, e < 0 ? -u : u + i(0.8), 3.3 + i(1), f < 0 ? -th : d0, ST, "a push bar's bracket", 'bar'); }
    }
    for (const h of g ? [[0.05, 1.6], [3.5, 5]] : [[1.7, 3.3], [5.1, H - 0.04]]) q.turn([0, 0, 0], 'y', [[h[0], i(1.3)], [h[1], i(1.3)]], ST, 'the middle post: this pair of wings\' hinge', 'post');
    const c0 = g ? Math.PI / 4 : -Math.PI / 4, c1 = (g ? 1 : -1) * (Math.PI / 2 - 0.09), m = mover(w, wb, a => ({ p: o, yaw: c0 + (c1 - c0) * a }));
    leaves.push({ leaf: m.parts[0].s, hinge: o, closedYaw: c0, swing: g ? 1 : -1, open: 0, target: 0, label: 'the revolving door', locked: '', reach: 3.3, movers: [m], parts: m.parts });
  }
  leaves[0].mate = leaves[1]; leaves[1].mate = leaves[0]; w.doors.push(...leaves);
}
/** details H, J: the bundle and letter box: x the glazed face, the front from z0 to z1; into the wall toward +x */
function letterBox(w: World, x: number, z0: number, z1: number) {
  const src = `${AB}, details H and J: bundle and letter box at the Service Level`, K = new Kit(w, { o: [x, yOf(FL), z0], z: [0, 0, 1], y: UP, d: [-1, 0, 0] }, src, `${T}:letterbox`), L = z1 - z0, y0 = 2 + 10 / 12 + i(0.3), y1 = 5 + 10 / 12 - i(0.3), A = 'aluminum', e = i(0.3), F = i(0.25), deep = -i(17.4); K.collide = true;
  // the front: a frame, a letter slot with its flap on the left, the bundles' hopper door on the right (their places ASSUMED: the detail shows the front whole)
  const a = e, b = L - e, m = L * 0.42, fr = i(1.5), f = (p: number, q: number, r: number, s: number, d: number, what: string, tag = 'front') => K.box(p, q, 0.002, r, s, d, A, what, tag);
  f(a, y0, b, y0 + fr, F, 'its aluminum front: the frame'); f(a, y1 - fr, b, y1, F, 'its aluminum front: the frame'); for (const [p, q] of [[a, a + fr], [m - fr / 2, m + fr / 2], [b - fr, b]]) f(p, y0 + fr, q, y1 - fr, F, 'its aluminum front: the frame');
  const sl = [a + fr + i(4), m - fr / 2 - i(4)], sy = 4.72, P = F - i(0.09);
  f(a + fr, y0 + fr, m - fr / 2, sy - i(1.1), P, 'its aluminum front'); f(a + fr, sy + i(1.1), m - fr / 2, y1 - fr, P, 'its aluminum front'); f(a + fr, sy - i(1.1), sl[0], sy + i(1.1), P, 'its aluminum front'); f(sl[1], sy - i(1.1), m - fr / 2, sy + i(1.1), P, 'its aluminum front');
  K.box(sl[0] + i(0.05), sy - i(1), -i(0.1), sl[1] - i(0.05), sy + i(1), 0.001, A, "the letter slot's flap", 'flap'); K.turn([sl[0], sy + i(1.25), F + i(0.12)], 'z', [[0, i(0.2)], [sl[1] - sl[0], i(0.2)]], A, "the flap's hinge", 'flap');
  const h0 = m + fr / 2 + i(0.12), h1 = b - fr - i(0.12), hy0 = y0 + fr + i(0.12), hy1 = y1 - fr - i(0.12); K.box(h0, hy0, 0.002, h1, hy1, F + i(0.06), A, "the bundles' hopper door", 'hopper');
  K.turn([h0 + i(1), hy0 + i(0.3), F + i(0.32)], 'z', [[0, i(0.25)], [h1 - h0 - i(2), i(0.25)]], A, "the hopper door's hinge, at its foot", 'hopper');
  const hz = (h0 + h1) / 2; for (const s of [-1, 1]) K.box(hz + s * i(4) - i(0.35), hy1 - i(4.4), F + i(0.06), hz + s * i(4) + i(0.35), hy1 - i(3.6), i(1.5), A, "the hopper door's handle", 'hopper'); K.box(hz - i(5), hy1 - i(4.4), i(1.5), hz + i(5), hy1 - i(3.6), i(1.9), A, "the hopper door's handle", 'hopper');
  // its metal box, back through the wall and the 10" behind it
  const g = i(0.06), G = 'galv_sheet', bx = (p: number, q: number, d0: number, r: number, s: number, d1: number, what: string) => K.box(p, q, d0, r, s, d1, G, what, 'box');
  bx(a, y0, deep, b, y0 + g, -i(0.15), 'its metal box'); bx(a, y1 - g, deep, b, y1, -i(0.15), 'its metal box'); bx(a, y0 + g, deep, a + g, y1 - g, -i(0.15), 'its metal box'); bx(b - g, y0 + g, deep, b, y1 - g, -i(0.15), 'its metal box'); bx(a + g, y0 + g, deep, b - g, y1 - g, deep + g, 'its metal box');
}
/** the metal partition with its shuttered counter (the plans of 1998 and 2001; make and sizes ASSUMED): along x from x0 to x1, its south face at z, up to the ceiling */
function partition(w: World, x0: number, x1: number, z: number, c0: number, c1: number) {
  const src = "the plans of 1998 and 2001: a metal partition with a counter opening on Corridor #2's north side; its make and heights ASSUMED", K = new Kit(w, { o: [0, yOf(FL), z], z: [1, 0, 0], y: UP, d: [0, 0, -1] }, src, `${T}:partition`), H = 9 + i(0.5), t = i(2), y0 = 3.5, y1 = 7; K.collide = true;
  const P = (a: number, p: number, b: number, q: number) => K.box(a, p, i(0.12), b, q, t - i(0.12), HM, 'a flush metal panel', 'panel'), cut = (a: number, b: number) => { const n = Math.max(1, Math.round((b - a) / 3)), q = (b - a) / n; for (let k = 0; k < n; k++) P(a + k * q + 0.004, i(4), a + (k + 1) * q - 0.004, H); for (let k = 0; k < n; k++) for (const d of [0, t - i(0.12)]) if (k) K.box(a + k * q - i(0.8), i(4), d, a + k * q + i(0.8), H, d + i(0.12), HM, 'the cover strip over a joint', 'strip'); };
  cut(x0, c0); cut(c1, x1); P(c0 + 0.004, i(4), c1 - 0.004, y0 - i(1)); P(c0 + 0.004, y1 + i(9), c1 - 0.004, H);
  K.box(x0, 0, i(0.3), x1, i(4) - 0.002, t - i(0.3), BLACK, 'its recessed base', 'base');
  K.box(c0 - i(1), y0 - i(1) + 0.002, -i(8), c1 + i(1), y0 + i(0.25), 0 - 0.002, ST, 'the counter', 'counter'); K.box(c0 + 0.004, y0 - i(1) + 0.002, 0, c1 - 0.004, y0 + i(0.25), t + i(6), ST, 'the counter', 'counter');
  for (const s of [-1, 1]) { const u = (c0 + c1) / 2 + s * (c1 - c0) * 0.36; K.prism([u, y0 - i(1), 0], [0, 0, -1], UP, [1, 0, 0], [[0.002, -i(7)], [0.002, 0], [i(6.5), 0]], -i(0.1), i(0.1), HM, "the counter's bracket", 'counter'); }
  for (const u of [c0, c1 - i(1.5)]) K.box(u + (u === c0 ? 0.004 : 0), y0 + i(0.25) + 0.002, 0, u + i(1.5) - (u === c0 ? 0 : 0.004), y1 + i(9) - 0.002, t, ST, "the shutter's guide", 'shutter');
  const n = 20, q = (y1 - y0 - i(0.25) - 0.004) / n; for (let k = 0; k < n; k++) K.prism([0, y0 + i(0.25) + 0.003 + k * q, i(1)], [0, 0, 1], UP, [1, 0, 0], [[-i(0.3), 0], [-i(0.05), 0], [i(0.2), q * 0.5], [-i(0.05), q - 0.001], [-i(0.3), q - 0.001], [-i(0.05), q * 0.5]].slice(0, 5) as P2[], c0 + i(1.52), c1 - i(1.52), 'galv_sheet', "the shutter's slat", 'shutter');
  K.box(c0 + i(1.52), y1 + 0.002, -i(3), c1 - i(1.52), y1 + i(9) - 0.002, t - 0.002, HM, "the shutter's box", 'shutter');
}
export function buildB1Fittings(w: World): { notes: string[] } {
  // (beam seats' plates and the columns' welds stand up into the cement fill by a hair: it is hollowed over them, as B2's)
  for (let k = 0, n0 = w.solids.length; k < n0; k++) { const q = w.solids[k]; if (!/^str:b1:conn:|^col:|^arch:b5:edge/.test(q.tag)) continue; const b = solidAABB(q); if (b.max[1] < yOf(FL - i(2)) + 1e-4 || b.min[1] > yOf(FL) || !FILLED.some(r => b.max[0] > r[0] && b.min[0] < r[2] && b.max[2] > r[1] && b.min[2] < r[3])) continue;
    const [X0, Z0] = [b.min[0], b.min[2]].map(v => Math.floor((v - 1e-3) * 200) / 200), [X1, Z1] = [b.max[0], b.max[2]].map(v => Math.ceil((v + 1e-3) * 200) / 200); openLater(w, { k: 1, c: [(X0 + X1) / 2, 0, (Z0 + Z1) / 2], from: yOf(FL - i(2)) - 0.01, to: Math.min(b.max[1] + 1e-3, yOf(FL) + 0.01), rect: [(X1 - X0) / 2, (Z1 - Z0) / 2], on: s => s.tag === 'arch:b1c:finish' }); }
  // (the primary pull chamber by column 1004: its east wall stands on the sweeps of the feeders (E-A-128 B-B, 3 ft) where they come up out of the floor: its foot built round them)
  openLater(w, { k: 0, c: [0, yOf(294.35), 46.05], from: -5.62, to: -5.04, rect: [0.36, 1.68], on: s => /^arch:b1w/.test(s.tag) });
  const t = B.t, c = i(0.25);
  for (const b of B.boards) along(w, b, B.lo, [[0.0015, 0], [t - c, 0], [t, c], [t, 1 - c], [t - c, 1], [0.0015, 1]], BLACK, 'the user and their picture of B1: "a solid black board ~12" high at waist height" along the glazed corridors (its middle 3\'-0" up, 1" proud: ASSUMED)', 'the board', 'board');
  for (const b of B.base) along(w, b, FL, [[0, 0], [B.base_t, 0], [B.base_t, B.base_h - c], [B.base_t - c, B.base_h], [0, B.base_h]], 'concrete', 'A-A-16 rev 24, A-A-17 rev 20: "membrane to turn up 6" at all curbs and partitions with 2" cement finish over"', 'the cement base', 'base');
  const P = E(0, 9), L = E(24, 2), DN = [N(138, 7), N(88, 7)], DR = N(118, 7);
  for (const z of DN) rollUp(w, P + i(0.55), 1, z, 5, 7, 'details A and B: the roll-up door between the loading platform and the corridor');
  rollUp(w, P, 1, DR, 4.5208, 6 + 10 / 12, 'details C and D: the roll-up door outside the revolving door');
  for (const z of [N(43), N(25, 6)]) rollUp(w, L + i(0.55), 1, z, 5, 7, 'details A1 and B1: the roll-up door between the loading dock vestibule and the corridor');
  revolving(w, E(4, 2.375), DR, -1, E(1, 9));
  // the five openings to the platform: guard angles at the brick corners; plaster over the three recesses
  const G = new Kit(w, { o: [0, yOf(FL), 0], z: [0, 0, 1], y: UP, d: [1, 0, 0] }, `${AB}, details B and D`, T), X = E(-2, -1), g = i(3), gt = i(0.375); G.collide = true;
  const open = [[141, 10.5, 135, 3.5], [121, 10.5, 115, 3.5], [91, 10.5, 85, 3.5], [51, 10.5, 45, 3.5], [31, 10.5, 25, 3.5]].map(q => [N(q[0], q[1]), N(q[2], q[3])]);
  for (const [a, b] of open) for (const [z, s] of [[a, 1], [b, -1]]) { const lo = Math.min(z, z + s * gt), hi = Math.max(z, z + s * gt); G.box(lo, 0, X - g, hi, 5, X, STEEL, '3" x 3" x 3/8" guard angle, 5\'-0" high', 'guard'); G.box(Math.min(z + s * gt, z - s * (g - gt)), 0, X + 0.001, Math.max(z + s * gt, z - s * (g - gt)), 5, X + gt, STEEL, '3" x 3" x 3/8" guard angle, 5\'-0" high', 'guard'); }
  for (const [a, b] of open.slice(0, 3)) G.box(a, 10, P + 0.001, b, 10 + i(0.75), E(-1, -3) - 0.001, 'paint', '3/4" plaster on metal lath over the recess', 'soffit');
  letterBox(w, E(100, 7), N(105, 9), N(99, 5));
  partition(w, E(203, 9), E(194, 6), N(102, 3), E(197, 4), E(194, 6) - 0.25);
  // the janitor's closet: "M.R." in the niche between two shafts
  const bx = E(133, 6), bz = N(127, 1.5); mopBasin(w, { x: bx, z: bz, el: FL, turned: true, src: 'A-A-17 rev 20: the sink in the janitor\'s closet\'s niche, 3\'-0" x 2\'-0"; the user: "the same white fiberglass as normal ones"', tag: T });
  return { notes: [`B1: ${B.boards.length} black boards, ${B.base.length} pieces of cement base, five roll-up doors, the revolving door, the letter box, the metal partition; ${mopBucket(w, [E(134, 6), FL, N(118)], 'b1', [bx + 0.5, bz - 0.5])}, ${broom(w, [E(126, 2), FL, N(111, 8) - 0.612], [E(126, 2), N(111, 8)], 'b1')}`] };
}
