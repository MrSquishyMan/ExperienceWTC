// v2.22.12: where no line may go though nothing stands there: the swing of every leaf (doors, the fan casings' and ducts' access doors, cabinets' and panels' doors: as door_check.ts moves them) and the elevators' hoistways and pits, from the pit's floor to B1.
//   A hoistway takes no foreign conduit at all: only its own elevator's, and its pit's light.  Used by device_ways.ts.
import type { World, Solid } from '../../src/world/world';
import { solidAABB } from '../../src/world/world';
import { placeDoor } from '../../src/gen/door';
export interface Closed { t: string; a: number[] }
/** the two freight elevators built: their hoistways' inner faces [x0, El, z0, x1, z1] (fe50.ts, fe5.ts: the walls round the cars) */
const FE: [string, number[]][] = [['fe50', [-13.167, 227, -3.42, -3.667, 6.96]], ['fe5', [74.75, 264, -19.32, 87.9, -10.68]]];
export function closedSpace(w: World): Closed[] {
  const out: Closed[] = [], box = (s: Solid) => { const b = solidAABB(s); return [b.min[0], b.min[1] + 302, b.min[2], b.max[0], b.max[1] + 302, b.max[2]]; }, UP = 294.1;
  for (const [n, d] of w.doors.entries()) { if (d.lift) continue; const was = d.open, seen = new Set<string>(); for (let k = 0; k <= 10; k++) { d.open = k / 10; placeDoor(d); for (const m of d.movers) for (const { s } of m.parts) { if (Math.max(...s.h) < 0.2) continue; const a = box(s); if (a[1] > UP || a[4] < 240) continue; const q = a.map(v => v.toFixed(2)).join(); if (seen.has(q)) continue; seen.add(q); out.push({ t: `swing:${n}`, a: [a[0] - 0.02, a[1] - 0.02, a[2] - 0.02, a[3] + 0.02, a[4] + 0.02, a[5] + 0.02] }); } } d.open = was; placeDoor(d); }
  for (const [n, [x0, y, z0, x1, z1]] of FE) out.push({ t: `shaft:${n}`, a: [x0, y, z0, x1, UP, z1] });
  // the pits' own space below B2's floor; then every hoistway by its elevator's pieces, opened out to the inner faces of the walls round it
  const G = new Map<string, number[]>(), walls: number[][] = [];
  for (const s of w.solids) { const m = /^elev:((?:b3)?pit\d+):/.exec(s.tag); if (m) { const a = box(s), g = G.get(m[1]); if (!g) G.set(m[1], a); else for (let k = 0; k < 3; k++) { g[k] = Math.min(g[k], a[k]); g[k + 3] = Math.max(g[k + 3], a[k + 3]); } } else if (/^arch:b\d:pit:floor/.test(s.tag)) { const a = box(s); out.push({ t: 'shaft:pit', a: [a[0], a[1], a[2], a[3], 283.6, a[5]] }); } else if (/^arch:b\dw:(cmu|grout)/.test(s.tag)) walls.push(box(s)); }
  for (const [n, g] of G) { const a = [...g]; for (const k of [0, 2]) { const j = 2 - k, near = walls.filter(b => Math.min(b[j + 3], g[j + 3]) - Math.max(b[j], g[j]) > 2 && Math.min(b[4], g[4]) - Math.max(b[1], g[1]) > 2); const lo = near.map(b => b[k + 3]).filter(v => v < g[k] + 0.3 && v > g[k] - 3.5), hi = near.map(b => b[k]).filter(v => v > g[k + 3] - 0.3 && v < g[k + 3] + 3.5); if (lo.length) a[k] = Math.max(...lo); if (hi.length) a[k + 3] = Math.min(...hi); }
    out.push({ t: `shaft:${n}`, a: [a[0], a[1], a[2], a[3], UP, a[5]] }); }
  return out;
}
