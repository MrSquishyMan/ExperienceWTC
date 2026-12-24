// THE MECHANICAL ROOMS' CONCRETE PADS AT B6, El 242, both towers (v2.14.9, the user's item 20: "Similar to 7th Floor"): A-A-8 rev 6 and A-B-8 rev 6 draw every pad's outline;
// the sections M-A-4 / M-A-5 their heights: 10" under the units' casings, 4" under a fan that stands open (its spring base on it), 8" under the two angle iron frames.
// `tools/plans/b6_pads.py`, `docs/readings/b6_pads.md`.  Cast after everything else on the floor: round the columns, their casings and whatever else stands in a pad's place.
// Tags: arch:fdn:pad
import padsA from '../../data/tower_a/b6_pads.json';
import padsB from '../../data/tower_b/b6_pads.json';
import cols from '../../data/tower_b/columns.json';
import { yOf } from '../core/units';
import { solidAABB, type World } from '../world/world';
import { polyPlate, type P2 } from '../gen/plate';

const IN = 1 / 12;
/** the part of a convex outline where s * (p[k] - v) >= 0 */
const half = (p: P2[], k: 0 | 1, s: number, v: number): P2[] => {
  const o: P2[] = [];
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], x = (a[k] - v) * s, y = (b[k] - v) * s; if (x >= 0) o.push(a); if (x * y < 0) { const t = x / (x - y); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } });
  return o;
};
const wide = (p: P2[]) => p.length > 2 && [0, 1].every(k => Math.max(...p.map(q => q[k])) - Math.min(...p.map(q => q[k])) > 0.02);

export function buildB6Pads(w: World): { notes: string[] } {
  const [CX, CZ] = cols.centre, notes: string[] = [], y0 = yOf(242);
  // what stands on the floor within a pad's height
  const on = w.solids.filter(s => { const r = Math.hypot(s.h[0], s.h[1], s.h[2]); return s.c[1] + r > y0 + 0.01 && s.c[1] - r < y0 + 10 * IN; }).map(s => solidAABB(s)).filter(b => b.max[1] > y0 + 0.01 && b.min[1] < y0 + 10 * IN - 0.002);
  for (const [T, D] of [['Tower A', padsA], ['Tower B', padsB]] as const) {
    let n = 0; const names = new Set<string>();
    for (const q of D.pads) {
      const P = (q.pts as P2[]).map(([x, z]): P2 => T === 'Tower A' ? [x, z] : [CX + z, CZ - x]), h = q.h * IN; names.add(q.name);
      const lo = [0, 1].map(k => Math.min(...P.map(p => p[k]))), hi = [0, 1].map(k => Math.max(...P.map(p => p[k])));
      let parts = [P];
      for (const b of on) {
        if (b.max[0] < lo[0] || b.min[0] > hi[0] || b.max[2] < lo[1] || b.min[2] > hi[1] || b.min[1] > y0 + h - 0.002) continue;
        parts = parts.flatMap(p => {
          const m = half(half(p, 0, 1, b.min[0]), 0, -1, b.max[0]); if (!wide(half(half(m, 1, 1, b.min[2]), 1, -1, b.max[2]))) return [p];
          return [half(p, 0, -1, b.min[0]), half(p, 0, 1, b.max[0]), half(m, 1, -1, b.min[2]), half(m, 1, 1, b.max[2])].filter(wide);
        });
      }
      for (const p of parts) if (polyPlate(w, [0, y0 + h / 2, 0], [1, 0, 0], [0, 0, 1], p, h, { mat: 'concrete', src: `${D.sheet}: the pad of ${q.name}, ${q.h}" over the floor`, tag: 'arch:fdn:pad', texel: 1 })) n++;
    }
    notes.push(`${T}: ${names.size} concrete pads in the lower mechanical room, El 242 (${n} pieces)`);
  }
  return { notes };
}
