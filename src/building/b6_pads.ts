// THE MECHANICAL ROOMS' CONCRETE PADS AT B6, El 242, both towers (v2.14.9, the user's item 20: "Similar to 7th Floor"): A-A-8 rev 6 and A-B-8 rev 6 draw every pad's outline;
// the sections M-A-4 / M-A-5 their heights: 10" under the units' casings, 4" under a fan that stands open (its spring base on it), 8" under the two angle iron frames.
// `tools/plans/b6_pads.py`, `docs/readings/b6_pads.md`.  Cast after everything else on the floor: round the columns, their casings and whatever else stands in a pad's place.
// Tags: arch:fdn:pad
import POWER from '../../data/tower_a/b6_power.json';
import padsA from '../../data/tower_a/b6_pads.json';
import padsB from '../../data/tower_b/b6_pads.json';
import cols from '../../data/tower_b/columns.json';
import { yOf } from '../core/units';
import { dirToWorld, solidAABB, type Solid, type World } from '../world/world';
import { polyPlate, type P2 } from '../gen/plate';

const IN = 1 / 12;
/** the part of a convex outline where s * (p[k] - v) >= 0 */
const half = (p: P2[], k: 0 | 1, s: number, v: number): P2[] => {
  const o: P2[] = [];
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], x = (a[k] - v) * s, y = (b[k] - v) * s; if (x >= 0) o.push(a); if (x * y < 0) { const t = x / (x - y); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } });
  return o;
};
/** v2.14.13: whether a solid's own footprint, turned as it stands, comes over the rectangle lo .. hi (the slanted slurry wall's upright box lies over the whole southwest corner: it took two pads away) */
const over = (s: Solid, lo: number[], hi: number[]): boolean => {
  const E = [0, 1, 2].map(i => { const l: [number, number, number] = [0, 0, 0]; l[i] = s.h[i]; const d = dirToWorld(s, l); return [d[0], d[2]]; });
  return E.every(e => {
    const L = Math.hypot(e[0], e[1]); if (L < 1e-6) return true; const n = [-e[1] / L, e[0] / L];
    const m = n[0] * s.c[0] + n[1] * s.c[2], r = E.reduce((t, q) => t + Math.abs(n[0] * q[0] + n[1] * q[1]), 0), p = [0, 1, 2, 3].map(k => n[0] * (k & 1 ? hi[0] : lo[0]) + n[1] * (k & 2 ? hi[1] : lo[1]));
    return Math.max(...p) > m - r && Math.min(...p) < m + r;
  });
};
const area = (p: P2[]) => Math.abs(p.reduce((t, a, i) => { const b = p[(i + 1) % p.length]; return t + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
const wide = (p: P2[]) => p.length > 2 && [0, 1].every(k => Math.max(...p.map(q => q[k])) - Math.min(...p.map(q => q[k])) > 0.02);

/** v2.18.0 (the user's picture: a fan's base frame out over its pad): where a fan's steel base (src/gen/fan.ts) reaches beyond the pad the architect draws, or has none drawn, the pad goes on under it, 2"
 *  past the frame, as high as the fan's own: name, x0, z0, x1, z1 of the frame, height (in).  ASSUMED: A-A-8 rev 6 draws the pads smaller than the bases of M-A-2 rev 4 */
const FANS: [string, number, number, number, number, number][] = [['VS-S5-2', -75.10, -70.15, -69.37, -61.80, 4], ['VS-S5-3', -58.40, -65.68, -47.50, -58.70, 4], ['VS-S5-6', 71.38, -71.89, 87.70, -62.18, 4], ['VS-S5-7', 69.60, 55.75, 80.20, 62.73, 4],
  ['ACS-S5-1', -68.53, -55.83, -63.22, -47.80, 4], ['ACS-S5-5', 27.60, 64.05, 38.60, 71.03, 4], ['E-S5-7', -48.88, -100.95, -39.52, -92.50, 4], ['E-S5-8', 44.97, -101.00, 56.63, -90.30, 4], ['ACR-S5-3', 31.35, -70.60, 37.60, -66.37, 4],
  ['ACS-S5-S6', 47.2, -15.74, 61.3, -7.65, 4], ['ACR-S5-S7', 92.37, 11.0, 98.45, 19.4, 4]];
/** v2.19.2: how high the pads of Tower A stand over the floor at a place (ft), 0 beside them */
export function padAt(x: number, z: number): number {
  let h = 0; for (const q of padsA.pads) { let into = false; const P = q.pts as P2[]; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if ((a[1] > z) !== (b[1] > z) && x < a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])) into = !into; }); if (into) h = Math.max(h, q.h * IN); }
  for (const [, x0, z0, x1, z1, high] of FANS) if (x > x0 - 2 * IN && x < x1 + 2 * IN && z > z0 - 2 * IN && z < z1 + 2 * IN) h = Math.max(h, high * IN);
  return h;
}
export function buildB6Pads(w: World): { notes: string[] } {
  const [CX, CZ] = cols.centre, notes: string[] = [], y0 = yOf(242);
  // what stands on the floor within a pad's height
  const on = w.solids.filter(s => { const r = Math.hypot(s.h[0], s.h[1], s.h[2]); return s.c[1] + r > y0 + 0.01 && s.c[1] - r < y0 + 10 * IN; }).map(s => ({ s, ...solidAABB(s) })).filter(b => b.max[1] > y0 + 0.01 && b.min[1] < y0 + 10 * IN - 0.002);
  for (const [T, D] of [['Tower A', padsA], ['Tower B', padsB]] as const) {
    let n = 0; const names = new Set<string>();
    for (const q of D.pads) {
      const P = (q.pts as P2[]).map(([x, z]): P2 => T === 'Tower A' ? [x, z] : [CX + z, CZ - x]), h = q.h * IN; names.add(q.name);
      const lo = [0, 1].map(k => Math.min(...P.map(p => p[k]))), hi = [0, 1].map(k => Math.max(...P.map(p => p[k])));
      let parts = [P];
      for (const b of on) {
        if (b.max[0] < lo[0] || b.min[0] > hi[0] || b.max[2] < lo[1] || b.min[2] > hi[1] || b.min[1] > y0 + h - 0.002 || !over(b.s, lo, hi)) continue;
        parts = parts.flatMap(p => {
          const m = half(half(p, 0, 1, b.min[0]), 0, -1, b.max[0]); if (!wide(half(half(m, 1, 1, b.min[2]), 1, -1, b.max[2]))) return [p];
          return [half(p, 0, -1, b.min[0]), half(p, 0, 1, b.max[0]), half(m, 1, -1, b.min[2]), half(m, 1, 1, b.max[2])].filter(wide);
        });
      }
      const left = parts.reduce((t, p) => t + area(p), 0) / area(P);
      if (left < 0.85) throw new Error(`${T}'s pad of ${q.name}: ${Math.round(left * 100)}% of its outline left after what stands in it`);   // (columns and casings take a few hundredths)
      for (const p of parts) if (polyPlate(w, [0, y0 + h / 2, 0], [1, 0, 0], [0, 0, 1], p, h, { mat: 'equip_blue', src: `${D.sheet}: the pad of ${q.name}, ${q.h}" over the floor, painted (2WTC-M1, -M4)`, tag: 'arch:fdn:pad', texel: 1 })) n++;
    }
    if (T === 'Tower A') for (const [name, x0, z0, x1, z1, high] of FANS) {
      const m = 2 * IN, P: P2[] = [[x0 - m, z0 - m], [x1 + m, z0 - m], [x1 + m, z1 + m], [x0 - m, z1 + m]], F = 2.5 * IN, h = high * IN, blocks = [...on.map(b => [b.min[0], b.min[2], b.max[0], b.max[2], b.min[1] > y0 + h - 0.002 || !over(b.s, [x0 - m, z0 - m], [x1 + m, z1 + m]) ? 0 : 1]), ...D.pads.map(q => { const a = q.pts as P2[]; return [Math.min(...a.map(p => p[0])), Math.min(...a.map(p => p[1])), Math.max(...a.map(p => p[0])), Math.max(...a.map(p => p[1])), 1]; })];
      for (const { at: [sx, , sz] } of POWER.stands) blocks.push([sx - F, sz - F, sx + F, sz + F, 1]);   // (round a motor's stand on the floor in it)
      let parts = [P]; for (const [a0, b0, a1, b1, ok] of blocks) if (ok) parts = parts.flatMap(p => { const c = half(half(p, 0, 1, a0), 0, -1, a1); if (!wide(half(half(c, 1, 1, b0), 1, -1, b1))) return [p]; return [half(p, 0, -1, a0), half(p, 0, 1, a1), half(c, 1, -1, b0), half(c, 1, 1, b1)].filter(wide); });
      for (const p of parts) if (polyPlate(w, [0, y0 + h / 2, 0], [1, 0, 0], [0, 0, 1], p, h, { mat: 'equip_blue', src: `the pad of ${name}, ${high}" over the floor, on under its fan's base (ASSUMED: ${D.sheet} draws it smaller)`, tag: 'arch:fdn:pad', texel: 1 })) n++;
    }
    notes.push(`${T}: ${names.size} concrete pads in the lower mechanical room, El 242 (${n} pieces)`);
  }
  return { notes };
}
