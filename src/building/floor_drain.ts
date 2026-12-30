// TOWER A: a floor drain (v2.20.18; the user: "Floor drains, flashlight, and the breakers themselves could use sprucing up, improved models, etc."): a cast-iron body let into the slab, a frame about it, beveled to the floor, and
//   a round strainer with true slots through which one sees down into the bowl and its pipe; two screws hold it.  The form ASSUMED (the common one of 1970; P-J-2 gives the drains' kinds and sizes only).
import type { V3 } from '../core/math';
import type { Kit } from '../gen/kit';
import { openLater } from '../gen/openings';
import type { P2 } from '../gen/plate';
import type { World } from '../world/world';

const i = (v: number) => v / 12, O: V3 = [0, 0, 0], IRON = 'cast_iron';
/** K stands on the floor in the drain's middle, y up; `size` its pipe's, inches; `on`: the slab it is let into */
export function floorDrain(w: World, K: Kit, size: number, on: RegExp) {
  const R = size / 2 + 2.5, G = R - 0.75, a1 = G - 0.42, a0 = Math.max(0.6, a1 * 0.24), m0 = a1 * 0.57, m1 = m0 + 0.2, low = -1.45, pipe = size / 2 + 0.42, N = 24;
  /** a ring of `n` straight pieces: its section (from the middle, up), each mitred against the next */
  const ring = (n: number, sec: P2[], what: string, mat = IRON, off = 0) => { for (let k = 0; k < n; k++) { const t = 2 * Math.PI * (k + off) / n, c = Math.cos(Math.PI / n), s = Math.sin(Math.PI / n), far = Math.max(...sec.map(p => p[0])) * s / c;
    K.prism(O, [Math.cos(t), 0, Math.sin(t)], [0, 1, 0], [-Math.sin(t), 0, Math.cos(t)], sec.map(p => p.map(i) as P2), -i(far), i(far), mat, what, 'drain', [[-s, 0, c, 0], [-s, 0, -c, 0]]); } };
  const poly = (r: number) => Array.from({ length: N }, (_, k): P2 => { const t = 2 * Math.PI * (k + 0.5) / N, q = i(r / Math.cos(Math.PI / N)); return [q * Math.cos(t), q * Math.sin(t)]; });
  openLater(w, { k: 1, c: K.at(0, 0, 0), from: K.at(0, 0, 0)[1] + i(low - 0.16), to: K.at(0, 0, 0)[1] + i(0.05), round: { n: 24, r: i(G + 0.02) }, on: s => on.test(s.tag) });
  // the body: its wall, its floor falling to the pipe
  ring(N, [[G - 0.22, low], [G - 0.02, low], [G - 0.02, -0.3], [G - 0.22, -0.3]], "the floor drain's body"); ring(N, [[pipe, low - 0.14], [G - 0.22, low], [G - 0.22, low + 0.14], [pipe, low]], "the floor drain's body, falling to its pipe");
  // the frame on the floor
  ring(24, [[G, 0], [R, 0], [R, 0.03], [R - 0.3, 0.1], [G, 0.1]], "the floor drain's frame");
  // the strainer: an outer band, a ring, a middle; bars between them, open slots between those
  const y0 = -0.24, y1 = 0.075, bar = (t: number, r0: number, r1: number, h: number) => K.prism(O, [Math.cos(t), 0, Math.sin(t)], [0, 1, 0], [-Math.sin(t), 0, Math.cos(t)], [[r0, y0], [r1, y0], [r1, y1], [r0, y1]].map(p => p.map(i) as P2), -i(h), i(h), IRON, "its strainer's bar", 'drain');
  ring(N, [[a1, -0.3], [G - 0.05, -0.3], [G - 0.05, y1], [a1, y1]], "its strainer's rim"); ring(N, [[m0, y0], [m1, y0], [m1, y1], [m0, y1]], "its strainer's ring");
  K.prism(O, [1, 0, 0], [0, 0, 1], [0, 1, 0], poly(a0), i(y0), i(y1), IRON, "its strainer's middle", 'drain');
  for (let k = 0; k < N; k++) { const t = 2 * Math.PI * k / N; bar(t, m1, a1, m1 * Math.tan(Math.PI / N) * 0.62); if (!(k % 2)) bar(t, a0, m0, a0 * Math.tan(Math.PI / N) * 0.95); }
  for (const e of [1, -1]) for (const s of [1, -1]) { const r = (a1 + G - 0.05) / 2, d = 0.13; K.prism([i(e * r * Math.SQRT1_2), 0, i(e * r * Math.SQRT1_2)], [1, 0, 0], [0, 0, 1], [0, 1, 0], Array.from({ length: 7 }, (_, k): P2 => { const u = Math.PI * k / 6; return [i(d * Math.cos(u)), i(s * (0.02 + (d - 0.02) * Math.sin(u)))]; }), i(y1), i(y1 + 0.06), 'satin_chrome', "its strainer's screw, slotted", 'drain'); }
}
