// THE MECHANICAL ROOMS' CONCRETE PADS AT B6, El 242, both towers (v2.14.9, the user's item 20: "Similar to 7th Floor"): A-A-8 rev 6 and A-B-8 rev 6 draw every pad's outline;
// the sections M-A-4 / M-A-5 their heights: 10" under the units' casings, 4" under a fan that stands open (its spring base on it), 8" under the two angle iron frames.
// `tools/plans/b6_pads.py`, `docs/readings/b6_pads.md`.  Cast after everything else on the floor: round the columns, their casings and whatever else stands in a pad's place.
// Tags: arch:fdn:pad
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
    notes.push(`${T}: ${names.size} concrete pads in the lower mechanical room, El 242 (${n} pieces)`);
  }
  return { notes };
}
