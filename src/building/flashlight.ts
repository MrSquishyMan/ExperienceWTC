// The flashlight in the hand of the person one plays (v2.20.18; the user: "Floor drains, flashlight, and the breakers themselves could use sprucing up, improved models"): the machined aluminum one of the time, black, two C cells:
//   a tail cap with its two grooves, a knurled barrel, a rubber button, the head that is turned to focus it, a bezel, and inside it the reflector, its bulb and the glass.  Its make and measures ASSUMED.  In the game only (F).
//   Built about the hand that holds it, its light toward +d, which is +x; the button up.
import type { V3 } from '../core/math';
import { Kit } from '../gen/kit';
import type { P2 } from '../gen/plate';
import { World } from '../world/world';

const c = (v: number) => v / 30.48, O: V3 = [0, 0, 0];      // (centimeters)
export function flashlight(): World {
  const w = new World('torch'), K = new Kit(w, { o: O, z: [0, 0, -1], y: [0, 1, 0], d: [1, 0, 0] }, "the flashlight (its make ASSUMED: the machined aluminum one of the time, two C cells)", 'plumb:fsp:torch'), M = 'black_paint', cm = (P: number[][]) => P.map(p => p.map(c) as P2);
  K.fine = true;
  const T = (P: number[][], mat: string, what: string) => K.turn(O, 'd', cm(P), mat, what, 'torch');
  const ring = (P: number[][], mat: string, what: string, n = 24) => { const t = Math.PI / n, far = Math.max(...P.map(p => p[0])) * Math.tan(t); for (let k = 0; k < n; k++) { const a = 2 * t * k; K.prism(O, [Math.cos(a), Math.sin(a), 0], [0, 0, 1], [Math.sin(a), -Math.cos(a), 0], cm(P), -c(far), c(far), mat, what, 'torch', [[-Math.sin(t), 0, Math.cos(t), 0], [-Math.sin(t), 0, -Math.cos(t), 0]]); } };
  T([[-6.6, 1.2], [-6.45, 1.42], [-6.2, 1.55], [-5.7, 1.6]], M, 'its tail cap'); T([[-5.7, 1.5], [-5.55, 1.5]], M, "its tail cap's groove"); T([[-5.55, 1.62], [-5.0, 1.62]], M, 'its tail cap'); T([[-5.0, 1.5], [-4.85, 1.5]], M, "its tail cap's groove"); T([[-4.85, 1.62], [-4.3, 1.62]], M, 'its tail cap'); T([[-4.3, 1.46], [-4.18, 1.46]], M, 'the joint of its tail cap');
  T([[-4.18, 1.64], [-3.4, 1.64]], M, 'its barrel');
  // the knurling: ribs round it, cut through by rings
  T([[-3.4, 1.58], [5.6, 1.58]], M, 'its barrel, knurled'); for (let k = 0; k < 36; k++) { const a = 2 * Math.PI * k / 36, u: V3 = [Math.cos(a), Math.sin(a), 0], v: V3 = [-Math.sin(a), Math.cos(a), 0]; for (let j = 0; j < 9; j++) K.prism(O, u, v, [0, 0, 1], cm([[1.565, -0.1], [1.645, -0.05], [1.645, 0.05], [1.565, 0.1]]), c(-3.36 + j * 0.99), c(-2.45 + j * 0.99), M, 'its barrel, knurled', 'torch'); }
  T([[5.6, 1.64], [9.0, 1.64]], M, 'its barrel'); K.turn([0, c(1.6), c(7.4)], 'y', cm([[0, 0.74], [0.1, 0.74], [0.13, 0.68]]), 'satin_chrome', "its button's ring", 'torch'); K.turn([0, c(1.6), c(7.4)], 'y', cm([[0.13, 0.55], [0.24, 0.5], [0.3, 0.34]]), 'rubber', 'its button', 'torch');
  T([[9.0, 1.46], [9.15, 1.46]], M, 'the joint of its head'); T([[9.15, 1.78], [9.5, 1.86], [10.4, 1.9]], M, 'its head'); T([[10.4, 1.74], [10.55, 1.74]], M, "its head's groove"); T([[10.55, 1.95], [11.6, 2.3], [12.6, 2.62]], M, 'its head');
  // (from here hollow: the reflector within)
  ring([[2.42, 12.6], [2.62, 12.6], [2.68, 13.0], [2.68, 13.5], [2.42, 13.5]], M, 'its head'); ring([[2.42, 13.5], [2.56, 13.5], [2.56, 13.65], [2.42, 13.65]], M, "its head's groove"); ring([[2.42, 13.65], [2.7, 13.65], [2.72, 14.6], [2.62, 14.8], [2.4, 14.8], [2.4, 14.5], [2.42, 14.5]].slice(0, 5), M, 'its bezel');
  { const n = 24, t = Math.PI / n, S = [[0.42, 12.62], [0.95, 12.75], [1.55, 13.2], [2.05, 13.8], [2.4, 14.45]]; for (let j = 0; j + 1 < S.length; j++) { const [r0, d0] = S[j], [r1, d1] = S[j + 1], l = Math.hypot(r1 - r0, d1 - d0), nr = (d1 - d0) / l * 0.03, nd = -(r1 - r0) / l * 0.03; ring([[r0, d0], [r1, d1], [r1 + nr, d1 + nd], [r0 + nr, d0 + nd]], 'steel_bright', 'its reflector', n); void t; } }
  T([[12.6, 0.42], [12.95, 0.4], [13.05, 0.3]], 'enamel', "its bulb's holder"); T([[13.05, 0.18], [13.2, 0.29], [13.45, 0.3], [13.62, 0.2], [13.66, 0.08]], 'lamp', 'its bulb, lit');
  const g = w.solids.length; T([[14.5, 2.38], [14.56, 2.38]], 'glass', 'its glass'); for (const s of w.solids.slice(g)) { s.glass = true; s.occluder = false; }
  return w;
}
