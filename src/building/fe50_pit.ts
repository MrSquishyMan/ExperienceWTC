// What a wheel's plates are cut with: an outline cut by a line, an outline with a round hole (v2.15.21 for F.E. 50's compensating sheave; since v2.20.16 that is the shuttles' wheel, shuttle_pits.ts).
import type { P2 } from '../gen/plate';

/** what of a convex outline lies where a x + b y <= c */
export const clip = (P: P2[], a: number, b: number, c: number): P2[] => P.flatMap((p, k) => {
  const q = P[(k + 1) % P.length], u = a * p[0] + b * p[1] - c, v = a * q[0] + b * q[1] - c, X: P2[] = u <= 1e-9 ? [p] : [];
  if (u < -1e-9 && v > 1e-9 || u > 1e-9 && v < -1e-9) { const s = u / (u - v); X.push([p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s]); }
  return X;
});
/** a convex outline with a round hole of radius r about c, in convex pieces: one to each of the hole's n sides */
export const holed = (P: P2[], c: P2, r: number, n: number): P2[][] => Array.from({ length: n }, (_, k) => {
  const a = 2 * Math.PI * k / n, b = 2 * Math.PI * (k + 1) / n, m = (a + b) / 2, A: P2 = [Math.sin(a), -Math.cos(a)], B: P2 = [-Math.sin(b), Math.cos(b)], M: P2 = [-Math.cos(m), -Math.sin(m)], on = (q: P2) => q[0] * c[0] + q[1] * c[1];
  return clip(clip(clip(P, ...A, on(A)), ...B, on(B)), ...M, on(M) - r * Math.cos(Math.PI / n));
}).filter(q => q.length > 2);
