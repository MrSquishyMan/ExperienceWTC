// v2.20.16: what one takes in hand (World.items: extinguishers, the mop and its bucket) against what stands there: npx esbuild tools/plans/item_check.ts --bundle --platform=node --format=esm --loader:.json=json --outfile=... ; node ...
// Every pair of a piece at rest and a solid that is not the item's own, deeper than 0.02" in each other; and its size.
import { buildSite } from '../../src/scenes/site';
import { solidAABB, type Solid } from '../../src/world/world';
import type { V3 } from '../../src/core/math';
const w = buildSite({ faces: false }).world, TOL = 0.02 / 12, dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** a solid's corners as cut: its planes' vertices are near enough its box' ones for this */
const axes = (s: Solid): V3[] => [...s.basis, ...s.cuts.map(c => [0, 1, 2].map(k => s.basis[0][k] * c[0] + s.basis[1][k] * c[1] + s.basis[2][k] * c[2]) as V3)];
const pts = (s: Solid): V3[] => { const P: [V3, number][] = [...[0, 1, 2].flatMap(k => [1, -1].map(q => [[0, 1, 2].map(n => n === k ? q : 0) as V3, s.h[k]] as [V3, number])), ...s.cuts.map(c => [[c[0], c[1], c[2]] as V3, c[3]] as [V3, number])], out: V3[] = [];
  for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) for (let c = b + 1; c < P.length; c++) { const [n1, d1] = P[a], [n2, d2] = P[b], [n3, d3] = P[c], x: V3 = [n2[1] * n3[2] - n2[2] * n3[1], n2[2] * n3[0] - n2[0] * n3[2], n2[0] * n3[1] - n2[1] * n3[0]], D = dot(n1, x); if (Math.abs(D) < 1e-7) continue;
    const y: V3 = [n3[1] * n1[2] - n3[2] * n1[1], n3[2] * n1[0] - n3[0] * n1[2], n3[0] * n1[1] - n3[1] * n1[0]], z: V3 = [n1[1] * n2[2] - n1[2] * n2[1], n1[2] * n2[0] - n1[0] * n2[2], n1[0] * n2[1] - n1[1] * n2[0]], p = [0, 1, 2].map(k => (d1 * x[k] + d2 * y[k] + d3 * z[k]) / D) as V3; if (P.every(([n, d]) => dot(n, p) <= d + 1e-6)) out.push([0, 1, 2].map(k => s.c[k] + s.basis[0][k] * p[0] + s.basis[1][k] * p[1] + s.basis[2][k] * p[2]) as V3); }
  return out; };
const deep = (a: Solid, b: Solid): number => { const A = pts(a), B = pts(b); let m = Infinity; for (const n of [...axes(a), ...axes(b)]) { const pa = A.map(p => dot(p, n)), pb = B.map(p => dot(p, n)); m = Math.min(m, Math.max(...pa) - Math.min(...pb), Math.max(...pb) - Math.min(...pa)); if (m <= TOL) return m; } return m; };
let bad = 0; const all = w.solids.map(s => [s, solidAABB(s)] as const);
for (const it of w.items) {
  const own = new Set(it.parts.map(p => p.s)), B = it.parts.map(p => solidAABB(p.s)), lo = [0, 1, 2].map(k => Math.min(...B.map(b => b.min[k]))), hi = [0, 1, 2].map(k => Math.max(...B.map(b => b.max[k]))), near = all.filter(([s, b]) => !own.has(s) && [0, 1, 2].every(k => b.min[k] < hi[k] && b.max[k] > lo[k])), hits = new Map<string, number>();
  it.parts.forEach(({ s }, n) => { for (const [q, b] of near) if ([0, 1, 2].every(k => b.min[k] < B[n].max[k] - TOL && b.max[k] > B[n].min[k] + TOL)) { const d = deep(s, q); if (d > TOL) { const key = `${s.src.split(': ').pop()} in ${q.tag}: ${q.src.slice(-60)}`; hits.set(key, Math.max(hits.get(key) ?? 0, d)); } } });
  console.log(`${it.name}: ${it.parts.length} pieces, ${(it.aside ?? []).reduce((a, q) => a + q.w.solids.length, 0)} aside; x ${lo[0].toFixed(2)} .. ${hi[0].toFixed(2)}, El ${(lo[1] + 302).toFixed(2)} .. ${(hi[1] + 302).toFixed(2)}, z ${lo[2].toFixed(2)} .. ${hi[2].toFixed(2)}`); for (const [k, d] of hits) { bad++; console.log(`  FAIL ${(d * 12).toFixed(2)}"  ${k}`); }
}
console.log(bad ? `${bad} FAILED` : 'ok     what one takes in hand stands clear'); process.exitCode = bad ? 1 : 0;
