// The catwalks under Floor 7 (v2.12.5): the hung walks round and across the mechanical floor's underside, top of grating El 381'-6", and the two flights of steps
// up to them from Floor 6.  A-AB-271 rev 3 (framing), A-AB-272 rev 2 (the hangers' supports), A-A-30 rev 17 (the steps).
// data/tower_a/f7_catwalk.json (tools/plans/catwalk.py, its plan tools/plans/catwalk_plan.py) holds every piece; here they are only put up:
//   parts   boxes [x0, y0, z0, x1, y1, z1, tag, src]
//   quads   what is mitred or runs along the chamfered corners [y0, y1, plan outline, tag, src]
//   bars    the bracing angles' legs [centre, half sizes, X, V, tag, src]
//   plates  gussets [origin, X, outline (along X, up), thickness, tag, src]
//   bolts   5/8" A307 [x, y, z, axis (0 x, 2 z), way, grip in, src]
//   grating convex panels [outline, the bearing bars' direction]: 3/4" x 1/8" bars at 1 3/16", cross bars at 4"
// Unpainted dull steel (the user, v2.12.4a).  Tags str:F7:catwalk:<piece>, the grating arch:f7:catwalk:<bar | rod>.
import D from '../../data/tower_a/f7_catwalk.json';
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { clip2, polyPlate, type P2 } from '../gen/plate';
import { boltAlong } from '../gen/bolt';
import { buildIronStair, type IronStair } from './iron_stair';

const IN = 1 / 12, MAT = 'steel', TEX = 1 / 8;

/** where the line p + s d (s along d) is inside a convex outline */
function inside(P: P2[], p: P2, d: P2): [number, number] | null {
  let a = -Infinity, b = Infinity, ar = 0;
  P.forEach((q, i) => { const r = P[(i + 1) % P.length]; ar += q[0] * r[1] - r[0] * q[1]; });
  for (let i = 0; i < P.length; i++) {
    const q = P[i], r = P[(i + 1) % P.length], k = ar > 0 ? 1 : -1, n: P2 = [k * (r[1] - q[1]), -k * (r[0] - q[0])];
    const den = n[0] * d[0] + n[1] * d[1], num = n[0] * (q[0] - p[0]) + n[1] * (q[1] - p[1]);
    if (Math.abs(den) < 1e-9) { if (num < 0) return null; continue; }
    if (den > 0) b = Math.min(b, num / den); else a = Math.max(a, num / den);
  }
  return b > a ? [a, b] : null;
}

export function buildCatwalk(w: World): { notes: string[] } {
  const n0 = w.solids.length, tag = (i: number) => `str:F7:catwalk:${D.tags[i]}`;
  for (const p of D.parts as number[][]) w.solid({ c: [(p[0] + p[3]) / 2, (p[1] + p[4]) / 2, (p[2] + p[5]) / 2], h: [(p[3] - p[0]) / 2, (p[4] - p[1]) / 2, (p[5] - p[2]) / 2], mat: MAT, src: D.srcs[p[7]], tag: tag(p[6]), texel: TEX });
  for (const [y0, y1, pts, t, s] of D.quads as unknown as [number, number, P2[], number, number][])
    polyPlate(w, [0, (y0 + y1) / 2, 0], [1, 0, 0], [0, 0, 1], pts, y1 - y0, { mat: MAT, src: D.srcs[s], tag: tag(t), texel: TEX });
  for (const [c, h, X, V, t, s] of D.bars as unknown as [V3, V3, V3, V3, number, number][])
    w.solid({ c, h, axes: [X, V, [X[1] * V[2] - X[2] * V[1], X[2] * V[0] - X[0] * V[2], X[0] * V[1] - X[1] * V[0]]], mat: MAT, src: D.srcs[s], tag: tag(t), texel: TEX });
  const slants = (P: P2[]) => P.filter((p, i) => { const q = P[(i + 1) % P.length]; return Math.abs(p[0] - q[0]) > 1e-6 && Math.abs(p[1] - q[1]) > 1e-6; }).length;
  for (const [O, X, pts, th, t, s] of D.plates as unknown as [V3, V3, P2[], number, number, number][]) {
    const put = (P: P2[]) => {                                            // (a solid takes four slanted cuts: a plate with more is made in two)
      if (slants(P) > 4) { const m = (Math.min(...P.map(p => p[0])) + Math.max(...P.map(p => p[0]))) / 2; put(clip2(P, [1, 0], m)); put(clip2(P, [-1, 0], -m)); } else polyPlate(w, O, X, [0, 1, 0], P, th, { mat: MAT, src: D.srcs[s], tag: tag(t), texel: TEX });
    };
    put(pts.map(p => [p[0], p[1]] as P2));
  }
  for (const [x, y, z, a, s, g, k] of D.bolts as number[][]) boltAlong(w, [x, y, z], a ? [0, 0, s] : [s, 0, 0], [0, 1, 0], g * IN, 0.625, { mat: MAT, src: D.srcs[k], tag: 'str:F7:catwalk:bolt' });
  // the grating
  const G = D.grating, gt = G.thick * IN, y1 = G.top, y0 = y1 - G.depth * IN; let bars = 0;
  for (const [P, d] of G.panels as unknown as [P2[], P2][]) {
    const n: P2 = [-d[1], d[0]], u = P.map(p => p[0] * n[0] + p[1] * n[1]), a = Math.min(...u), b = Math.max(...u), v = P.map(p => p[0] * d[0] + p[1] * d[1]), e = Math.min(...v), f = Math.max(...v);
    const strip = (o: number, D_: P2, N_: P2, t: number, lo: number, hi: number, part: string, what: string) => {
      const i = inside(P, [N_[0] * (o - t / 2), N_[1] * (o - t / 2)], D_), j = inside(P, [N_[0] * (o + t / 2), N_[1] * (o + t / 2)], D_); if (!i || !j) return;
      const s0 = Math.max(i[0], j[0]), s1 = Math.min(i[1], j[1]); if (s1 - s0 < IN) return;
      const m = (s0 + s1) / 2; bars++;
      w.solid({ c: [D_[0] * m + N_[0] * o, (lo + hi) / 2, D_[1] * m + N_[1] * o], h: [(s1 - s0) / 2, (hi - lo) / 2, t / 2], ...(Math.abs(D_[0]) > 0.999 ? {} : { axes: [[D_[0], 0, D_[1]], [0, 1, 0], [-D_[1], 0, D_[0]]] as [V3, V3, V3] }), mat: MAT, src: `${G.src}: ${what}`, tag: `arch:f7:catwalk:${part}`, texel: TEX });
    };
    const k = Math.floor((b - a - gt) / (G.pitch * IN)), q = (b - a - gt - k * G.pitch * IN) / 2;                   // (the odd inch shared at the two ends)
    for (let i = 0; i <= k; i++) strip(a + gt / 2 + 1e-5 + q + i * G.pitch * IN, d, n, gt, y0, y1, 'bar', 'bearing bar');
    const m = Math.max(1, Math.floor((f - e - 2 * IN) / (G.rods * IN))), r = (f - e - m * G.rods * IN) / 2;
    for (let i = 0; i <= m; i++) strip(e + r + i * G.rods * IN, n, d, IN / 4, y1 - 5 / 16 * IN, y1 - IN / 16, 'rod', 'cross bar');
  }
  // the steps from Floor 6, and its slab carried out under them (ASSUMED: SCA-16 ends the slab 7" before their first riser, over the box beam and the outer channel)
  for (const [x0, x1, e0, e1, z0, z1] of D.slab as number[][]) w.solid({ c: [(x0 + x1) / 2, (yOf(e0) + yOf(e1)) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat: 'slab',
    src: 'A-A-30 rev 17: the recess of the lobby\'s wall under the steps to the catwalk; the slab there ASSUMED as the core\'s, on the box beam and the outer channel (SCA-16 stops it at 170\'-10" / 36\'-4")', tag: 'arch:f6:slab', texel: 1 / 12 });
  for (const k of D.steps as (IronStair & { grip: number })[]) {
    buildIronStair(w, k, 'f6', { mat: MAT, sheet: 'A-A-30 rev 17, A-AB-271 rev 3', make: 'ASSUMED make, as the other iron stairs', nR: 4, topGrip: k.grip });
    const foot = k.up > 0 ? k.x0 : k.x1, face = k.up > 0 ? k.x1 : k.x0;
    w.climbs.push({ x0: k.x0 - 1.2, x1: k.x1 + 1.2, z0: k.z0 + 0.2, z1: k.z1 - 0.2, axis: 0, a: [foot, yOf(k.bot)], b: [face, yOf(k.top)], tags: ['arch:f6:', 'str:F7:catwalk:', 'arch:f7:catwalk:', 'str:F6:'], by: w.solids[w.solids.length - 1] });
  }
  return { notes: [`Floor 7's catwalks: ${D.parts.length + D.quads.length + D.bars.length} pieces, ${D.bolts.length} bolts, ${bars} grating bars, two flights of steps (${w.solids.length - n0} solids)`] };
}
