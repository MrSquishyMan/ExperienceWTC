// Generator: signs' lettering (v2.15.7): a bold sans serif capital (the towers' signs: `106 Floor Stairs.png`) in convex pieces that meet and never overlap, and braille.
// A letter is 1 high; its strokes 0.16; text is set in the frame of a Kit: z along the line, y up, d into the wall (raised letters stand at -d).
import type { Kit } from './kit';
import type { P2 } from './plate';
import { FACE, type Solid } from '../world/world';
type Poly = P2[];
const S = 0.16, H = S / 2, T = 1 - H, B = H;
const rect = (x0: number, y0: number, x1: number, y1: number): Poly => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/** the part of a polygon with a x + b y <= c */
function clip(p: Poly, a: number, b: number, c: number): Poly {
  const out: Poly = [], v = (q: P2) => a * q[0] + b * q[1] - c;
  p.forEach((q, i) => { const r = p[(i + 1) % p.length], s = v(q), t = v(r); if (s <= 1e-9) out.push(q); if (s < -1e-9 && t > 1e-9 || s > 1e-9 && t < -1e-9) { const k = s / (s - t); out.push([q[0] + (r[0] - q[0]) * k, q[1] + (r[1] - q[1]) * k]); } });
  return out;
}
const areaOf = (p: Poly) => p.reduce((v, q, i) => { const r = p[(i + 1) % p.length]; return v + q[0] * r[1] - r[0] * q[1]; }, 0) / 2;
const within = (p: Poly, x: number, y: number) => { const t = Math.sign(areaOf(p)); return p.every((a, i) => { const b = p[(i + 1) % p.length]; return t * ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) >= 0; }); };
/** the steps of a rounded corner */
let ARC = 5;
/** a stroke along its middle line, its corners rounded by r, cut square at the ends, mitred where two pieces meet */
function stroke(pts: P2[], closed = false, r = 0.22): Poly[] {
  const n = pts.length, L: P2[] = [];
  pts.forEach((p, i) => {
    if (!closed && (i === 0 || i === n - 1)) { L.push(p); return; }
    const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const q = Math.min(r, la / (closed || i > 1 ? 2 : 1), lb / (closed || i < n - 2 ? 2 : 1)), u: P2 = [(a[0] - p[0]) / la, (a[1] - p[1]) / la], v: P2 = [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb];
    for (let k = 0; k <= ARC; k++) { const t = Math.PI / 2 * k / ARC, s = 1 - Math.sin(t), c = 1 - Math.cos(t); L.push([p[0] + (u[0] * s + v[0] * c) * q, p[1] + (u[1] * s + v[1] * c) * q]); }   // (all its corners are square)
  });
  const M = L.filter((p, i) => i === 0 || Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) > 1e-6), m = M.length;
  if (closed && Math.hypot(M[0][0] - M[m - 1][0], M[0][1] - M[m - 1][1]) < 1e-6) M.pop();
  const N = M.length, dir = (i: number): P2 => { const p = M[i % N], q = M[(i + 1) % N], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  const off = M.map((_, i): P2 => { const a = !closed && i === 0 ? dir(0) : dir(i + N - 1), b = !closed && i === N - 1 ? a : dir(i), k = H / (1 + a[0] * b[0] + a[1] * b[1]); return [-(a[1] + b[1]) * k, (a[0] + b[0]) * k]; });
  return Array.from({ length: closed ? N : N - 1 }, (_, i) => { const j = (i + 1) % N; return [[M[i][0] - off[i][0], M[i][1] - off[i][1]], [M[j][0] - off[j][0], M[j][1] - off[j][1]], [M[j][0] + off[j][0], M[j][1] + off[j][1]], [M[i][0] + off[i][0], M[i][1] + off[i][1]]] as Poly; });
}
/** two legs from the top meeting at the foot (y0), h their width on the level */
function vee(x0: number, w: number, h: number, y0 = 0): Poly[] {
  const m = w / 2, y = y0 + (1 - y0) * (h / 2) / (m - h / 2), a: Poly = [[0, 1], [m - h / 2, y0], [m, y0], [m, y], [h, 1]];
  return [a.map(([x, v]): P2 => [x0 + x, v]), a.map(([x, v]): P2 => [x0 + w - x, v])];
}
/** two bowls one over the other (B, 3): the lower one whole, the upper's end (x0 .. x1) brought down on to its shoulder */
function bowls(up: P2[], low: P2[], x0: number, x1: number): Poly[] {
  const a = stroke(up, false, 0.2), b = stroke(low, false, 0.2), y = up[up.length - 1][1];
  return [...a, ...b, ...b.map(([p, q]): Poly => clip(clip([p, [p[0], y], [q[0], y], q], -1, 0, -x0), 1, 0, x1)).filter((p, i) => b[i][0][1] > 0.4 && b[i][0][0] - b[i][1][0] > 1e-6 && p.length > 2 && Math.abs(p.reduce((v, r, k) => v + r[0] * p[(k + 1) % p.length][1] - p[(k + 1) % p.length][0] * r[1], 0)) > 1e-5)];
}
const turned = (P: Poly[]): Poly[] => P.map(p => p.map(([x, y]): P2 => [x, 1 - y]));
const stem = rect(0, 0, S, 1);
const X = 0.72, XT = X - H, low = (P: Poly[]): Poly[] => P.map(p => p.map(([x, y]): P2 => [x, y * X]));
const G: Record<string, [number, () => Poly[]]> = {
  '&': [0.76, () => { const A = stroke([[0.7, 0.06], [0.2, 0.66], [0.2, T], [0.5, T], [0.5, 0.68], [0.3, 0.547]], false, 0.12), C = stroke([[0.3, 0.547], [H, 0.4], [H, B], [0.48, B]], false, 0.12);   // (its strokes cross: each one crossing ends at the long one's edges)
    A[A.length - 1] = clip(A[A.length - 1], -0.768, -0.64, -0.658); C[0] = clip(C[0], 0.768, 0.64, 0.494); return [...A, ...C, ...stroke([[0.5, 0.11], [0.68, 0.42]]).map(q => clip(q, -0.768, -0.64, -0.658))].filter(q => q.length > 2); }],
  ' ': [0.28, () => []], '"': [0.4, () => [rect(0.02, 0.64, 0.15, 1), rect(0.25, 0.64, 0.38, 1)]], '.': [0.18, () => [rect(0, 0, 0.18, 0.18)]], '-': [0.36, () => [rect(0, 0.38, 0.36, 0.54)]],
  A: [0.76, () => [...turned(vee(0, 0.76, 0.19)), (() => { const e = (y: number) => 0.19 + (0.38 - 0.095) * y; return [[e(0.2), 0.2], [0.76 - e(0.2), 0.2], [0.76 - e(0.35), 0.35], [e(0.35), 0.35]] as Poly; })()]],
  B: [0.68, () => [stem, ...bowls([[S, T], [0.56, T], [0.56, 0.6]], [[S, B], [0.6, B], [0.6, 0.52], [S, 0.52]], 0.48, 0.64)]],
  C: [0.7, () => stroke([[0.62, 0.68], [0.62, T], [H, T], [H, B], [0.62, B], [0.62, 0.32]])],
  D: [0.7, () => [stem, ...stroke([[S, T], [0.62, T], [0.62, B], [S, B]])]],
  E: [0.58, () => [stem, rect(S, 0, 0.58, S), rect(S, 0.42, 0.54, 0.58), rect(S, 1 - S, 0.58, 1)]],
  F: [0.56, () => [stem, rect(S, 0.42, 0.52, 0.58), rect(S, 1 - S, 0.56, 1)]],
  G: [0.72, () => [...stroke([[0.64, 0.7], [0.64, T], [H, T], [H, B], [0.64, B], [0.64, 0.38]]), rect(0.38, 0.38, 0.72, 0.53)]],
  H: [0.7, () => [stem, rect(0.7 - S, 0, 0.7, 1), rect(S, 0.42, 0.7 - S, 0.58)]],
  I: [S, () => [stem]],
  J: [0.58, () => stroke([[0.5, 1], [0.5, B], [H, B], [H, 0.32]])],
  L: [0.56, () => [stem, rect(S, 0, 0.56, S)]],
  M: [0.84, () => [stem, rect(0.84 - S, 0, 0.84, 1), ...vee(0, 0.84, 0.2).map(p => clip(clip(p, -1, 0, -S), 1, 0, 0.84 - S))]],
  N: [0.7, () => [stem, rect(0.7 - S, 0, 0.7, 1), clip(clip([[0, 1], [0.5, 0], [0.7, 0], [0.2, 1]], -1, 0, -S), 1, 0, 0.7 - S)]],
  O: [0.74, () => stroke([[0.66, T], [H, T], [H, B], [0.66, B]], true)],
  P: [0.66, () => [stem, ...stroke([[S, T], [0.58, T], [0.58, 0.46], [S, 0.46]], false, 0.21)]],
  Q: [0.74, () => [...stroke([[0.66, T], [H, T], [H, B], [0.66, B]], true), [[0.34, 0], [0.44, 0], [0.74, -0.15], [0.54, -0.15]]]],
  R: [0.7, () => [stem, ...stroke([[S, T], [0.58, T], [0.58, 0.46], [S, 0.46]], false, 0.21), [[0.3, 0.38], [0.5, 0], [0.7, 0], [0.49, 0.38]]]],
  S: [0.66, () => stroke([[0.58, 0.72], [0.58, T], [H, T], [H, 0.5], [0.58, 0.5], [0.58, B], [H, B], [H, 0.28]], false, 0.2)],
  T: [0.64, () => [rect(0.24, 0, 0.4, 1 - S), rect(0, 1 - S, 0.64, 1)]],
  U: [0.7, () => stroke([[H, 1], [H, B], [0.62, B], [0.62, 1]])],
  V: [0.74, () => vee(0, 0.74, 0.19)],
  W: [1.06, () => [...vee(0, 0.53, 0.175), ...vee(0.53, 0.53, 0.175)]],
  X: [0.72, () => { const b: Poly = [[0, 1], [0.52, 0], [0.72, 0], [0.2, 1]]; return [[[0, 0], [0.2, 0], [0.72, 1], [0.52, 1]], clip(b, 1, -0.52, 0), clip(b, -1, 0.52, -0.2)]; }],
  Z: [0.66, () => [rect(0, 1 - S, 0.66, 1), rect(0, 0, 0.66, S), [[0, S], [0.22, S], [0.66, 1 - S], [0.44, 1 - S]]]],
  Y: [0.72, () => [...vee(0, 0.72, 0.19, 0.4), rect(0.28, 0, 0.44, 0.4)]],
  K: [0.7, () => [stem, [[S, 0.3], [0.68, 1], [0.47, 1], [S, 0.54]], [[0.3, 0.488], [0.48, 0], [0.7, 0], [0.42, 0.65]]]],
  // (v2.15.14: the small letters of the emergency exit's sign, x height 0.72, tails to -0.28)
  a: [0.58, () => [...stroke([[H, 0.5], [H, XT], [0.5, XT], [0.5, 0]], false, 0.18), ...stroke([[0.42, 0.4], [H, 0.4], [H, B], [0.42, B]], false, 0.16)]],
  b: [0.6, () => [stem, ...stroke([[S, XT], [0.52, XT], [0.52, B], [S, B]])]],
  c: [0.58, () => stroke([[0.5, 0.49], [0.5, XT], [H, XT], [H, B], [0.5, B], [0.5, 0.23]])],
  d: [0.6, () => [rect(0.44, 0, 0.6, 1), ...stroke([[0.44, XT], [H, XT], [H, B], [0.44, B]])]],
  e: [0.6, () => [...stroke([[0.52, 0.3], [0.52, XT], [H, XT], [H, B], [0.52, B], [0.52, 0.2]]), rect(S, 0.3, 0.44, 0.43)]],
  f: [0.42, () => [...stroke([[0.2, 0], [0.2, T], [0.42, T]]), rect(0, 0.58, 0.12, X), rect(0.28, 0.58, 0.42, X)]],
  g: [0.6, () => [...stroke([[0.44, XT], [H, XT], [H, B], [0.44, B]]), ...stroke([[0.52, X], [0.52, -0.2], [H, -0.2], [H, -0.08]])]],
  h: [0.6, () => [stem, ...stroke([[S, XT], [0.52, XT], [0.52, 0]])]],
  i: [S, () => [rect(0, 0, S, X), rect(0, 0.84, S, 1)]],
  k: [0.6, () => [stem, [[S, 0.22], [0.58, X], [0.38, X], [S, 0.42]], [[0.26, 0.339], [0.4, 0], [0.6, 0], [0.37, 0.47]]]],
  l: [S, () => [stem]],
  m: [0.92, () => [rect(0, 0, S, X), ...stroke([[S, XT], [0.46, XT], [0.46, 0]], false, 0.18), ...stroke([[0.54, XT], [0.84, XT], [0.84, 0]], false, 0.18)]],
  n: [0.6, () => [rect(0, 0, S, X), ...stroke([[S, XT], [0.52, XT], [0.52, 0]])]],
  o: [0.6, () => stroke([[0.52, XT], [H, XT], [H, B], [0.52, B]], true)],
  p: [0.6, () => [rect(0, -0.28, S, X), ...stroke([[S, XT], [0.52, XT], [0.52, B], [S, B]])]],
  r: [0.38, () => [rect(0, 0, S, X), rect(S, X - S, 0.38, X)]],
  s: [0.54, () => stroke([[0.46, 0.53], [0.46, XT], [H, XT], [H, 0.36], [0.46, 0.36], [0.46, B], [H, B], [H, 0.19]], false, 0.14)],
  t: [0.42, () => [...stroke([[0.2, 0.94], [0.2, B], [0.42, B]], false, 0.14), rect(0, 0.58, 0.12, X), rect(0.28, 0.58, 0.42, X)]],
  u: [0.6, () => [...stroke([[H, X], [H, B], [0.44, B]]), rect(0.44, 0, 0.6, X)]],
  v: [0.6, () => low(vee(0, 0.6, 0.19))],
  w: [0.88, () => low([...vee(0, 0.44, 0.165), ...vee(0.44, 0.44, 0.165)])],
  x: [0.6, () => { const b: Poly = [[0, 1], [0.4, 0], [0.6, 0], [0.2, 1]]; return low([[[0, 0], [0.2, 0], [0.6, 1], [0.4, 1]], clip(b, 1, -0.4, 0), clip(b, -1, 0.4, -0.2)]); }],
  y: [0.6, () => [[[0.41, X], [0.125, -0.28], [0.315, -0.28], [0.6, X]], [[0, X], [0.205, 0], [0.3, 0.334], [0.19, X]]]],
  z: [0.54, () => [rect(0, 0, 0.54, 0.14), rect(0, 0.58, 0.54, X), [[0, 0.14], [0.2, 0.14], [0.54, 0.58], [0.34, 0.58]]]],
  ',': [0.18, () => [[[0.02, -0.18], [0.1, -0.18], [0.18, 0], [0.18, 0.18], [0, 0.18], [0, 0]]]],
  '1': [0.4, () => [rect(0.24, 0, 0.4, 1), [[0, 0.64], [0.24, 0.76], [0.24, 1], [0.2, 1], [0, 0.8]]]],
  '2': [0.64, () => [...stroke([[H, 0.72], [H, T], [0.56, T], [0.56, 0.56]], false, 0.21), [[0.48, 0.56], [0.64, 0.56], [0.24, S], [0, S]], rect(0, 0, 0.64, S)]],
  '3': [0.64, () => bowls([[H, 0.74], [H, T], [0.53, T], [0.53, 0.6]], [[H, 0.26], [H, B], [0.56, B], [0.56, 0.52], [0.24, 0.52]], 0.45, 0.61)],
  '4': [0.68, () => [rect(0.4, 0, 0.56, 1), rect(0, 0.2, 0.4, 0.35), rect(0.56, 0.2, 0.68, 0.35), [[0, 0.35], [0.17, 0.35], [0.4, 0.74], [0.4, 1]]]],
  '5': [0.64, () => [rect(0, 1 - S, 0.6, 1), rect(0, 0.42, S, 1 - S), ...stroke([[S, 0.52], [0.56, 0.52], [0.56, B], [H, B], [H, 0.24]], false, 0.21)]],
  '6': [0.66, () => stroke([[0.58, 0.76], [0.58, T], [H, T], [H, B], [0.58, B], [0.58, 0.54], [S, 0.54]], false, 0.21)],
  '/': [0.5, () => [[[0, 0], [0.15, 0], [0.5, 1], [0.35, 1]]]],
  // (v2.19.13: a keyboard's arrows, solid)
  '<': [0.7, () => [[[0, 0.5], [0.7, 0], [0.7, 1]]]],
  '>': [0.7, () => [[[0, 0], [0.7, 0.5], [0, 1]]]],
  '^': [0.8, () => [[[0, 0], [0.8, 0], [0.4, 0.9]]]],
  // (v2.16.0: for the elevator's floors)
  '7': [0.62, () => [rect(0, 1 - S, 0.62, 1), [[0.14, 0], [0.32, 0], [0.62, 1 - S], [0.44, 1 - S]]]],
  '8': [0.66, () => [...stroke([[0.58, 0.54], [H, 0.54], [H, B], [0.58, B]], true, 0.15), ...stroke([[0.16, 0.62], [0.16, T], [0.5, T], [0.5, 0.62]], false, 0.18)]],
  '9': [0.66, () => stroke([[0.58, 0.76], [0.58, T], [H, T], [H, B], [0.58, B], [0.58, 0.54], [S, 0.54]], false, 0.21).map(p => p.map(([x, y]): P2 => [0.66 - x, 1 - y]))],
  '0': [0.66, () => stroke([[0.58, T], [H, T], [H, B], [0.58, B]], true)],
};
const GAP = 0.13;
const glyph = (c: string) => { const g = G[c]; if (!g) throw new Error(`no letter ${c} (src/gen/lettering.ts)`); return g; };
/** a line's length, its letters 1 high */
export const textWidth = (t: string): number => [...t].reduce((v, c) => v + glyph(c)[0] + GAP, -GAP);
/** a piece made as painted on: its front face alone (toward the frame's d) */
export function painted(K: Kit, so: Solid) { const D = K.f.d, b = so.basis[2]; so.faces = b[0] * D[0] + b[1] * D[1] + b[2] * D[2] > 0 ? FACE.PZ : FACE.NZ; so.flat = true; }
/** a line of letters `h` high, its foot at y, its middle (or, left: its start) at z, standing `up` before the face at d = 0; `flip`: the frame's z runs from right to left as it is read */
export function letter(K: Kit, t: string, z: number, y: number, h: number, up: number, mat: string, what: string, tag: string, flip: boolean, left = false, plain = false) {
  ARC = h < 0.25 / 12 ? 1 : plain ? 2 : h < 0.5 / 12 ? 2 : 5;   // (v2.16.0: the smaller the letter, the fewer the strips of a rounded corner: thinner than a hair they fall under the cuts' own tolerance)
  let x = left ? 0 : -textWidth(t) / 2; const f = flip ? -1 : 1;
  for (const c of t) {
    if (plain) ARC = c === 'S' ? 5 : 2;
    const [w, P] = glyph(c);
    const L = P().filter(p => p.length > 2 && [0, 1].every(k => (Math.max(...p.map(q => q[k])) - Math.min(...p.map(q => q[k]))) * h > 6e-4));
    for (const p of L) {
      const so = K.prism([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], p.map(([a, b]): P2 => [z + f * (x + a) * h, y + b * h]), -up, 0, mat, what, tag);
      // (v2.16.0: the sides that stand inside the letter's own other strokes are not built; the same order of sides as Kit.prism's)
      if (plain) { painted(K, so); continue; }   // (v2.18.5: `plain`: painted, not raised)
      const X0 = Math.min(...p.map(q => q[0])), X1 = Math.max(...p.map(q => q[0])), Y0 = Math.min(...p.map(q => q[1])), Y1 = Math.max(...p.map(q => q[1])), turn = Math.sign(areaOf(p)), on = (a: number, b: number) => Math.abs(a - b) * h < 1e-7; let cut = 0;
      p.forEach((a, i) => {
        const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l * h < 1e-9) return;
        const side = on(a[0], b[0]) && on(a[0], X0) ? (f > 0 ? 1 : 0) : on(a[0], b[0]) && on(a[0], X1) ? (f > 0 ? 0 : 1) : on(a[1], b[1]) && on(a[1], Y0) ? 3 : on(a[1], b[1]) && on(a[1], Y1) ? 2 : 6 + cut++;
        const n = [turn * (b[1] - a[1]) / l * 2e-3, turn * (a[0] - b[0]) / l * 2e-3];
        if ([0.04, 0.25, 0.5, 0.75, 0.96].every(t => L.some(q => q !== p && within(q, a[0] + (b[0] - a[0]) * t + n[0], a[1] + (b[1] - a[1]) * t + n[1])))) so.faces &= ~(1 << side);
      });
    }
    x += w + GAP;
  }
}
const DOTS: Record<string, string> = { A: '1', B: '12', C: '14', D: '145', E: '15', F: '124', G: '1245', H: '125', I: '24', J: '245', K: '13', L: '123', M: '134', N: '1345', O: '135', P: '1234', Q: '12345', R: '1235', S: '234', T: '2345', U: '136', V: '1236', W: '2456', X: '1346', Y: '13456', Z: '1356',
  '#': '3456', '1': '1', '2': '12', '3': '14', '4': '145', '5': '15', '6': '124', '7': '1245', '8': '125', '9': '24', '0': '245', '.': '256', '-': '36', ' ': '' };
/** braille's cells: a number sign before each number */
export const cells = (t: string): string[] => [...t.replace(/\d+/g, '#$&')].map(c => DOTS[c] ?? '');
const IN = 1 / 12, CELL = 0.241 * IN, DOT = 0.092 * IN;
export const brailleWidth = (t: string): number => cells(t).length * CELL - (CELL - DOT);
/** a line of braille (letters one by one; the standard's 0.092" in a cell, 0.241" from cell to cell), its top dots at y */
export function braille(K: Kit, t: string, z: number, y: number, up: number, mat: string, what: string, tag: string, flip: boolean) {
  const f = flip ? -1 : 1, x0 = -brailleWidth(t) / 2;
  cells(t).forEach((c, i) => { for (const n of c) { const k = +n - 1; K.turn([z + f * (x0 + i * CELL + (k > 2 ? DOT : 0)), y - (k % 3) * DOT, 0], 'd', [[-up, 0.017 * IN], [0, 0.031 * IN]], mat, what, tag); } });
}
