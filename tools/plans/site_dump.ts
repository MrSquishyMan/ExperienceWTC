// v2.21.5: every solid between two elevations as boxes, for the tools that lay conduits (wire_kit.py, floor_kit.py): what lies askew in slices of its own frame, 9" at most (as mep_check.ts's fine.tsv, which ends at El 275).
// usage: npx esbuild tools/plans/site_dump.ts --bundle --platform=node --format=esm --outfile=<tmp>/site_dump.mjs --loader:.json=json && node --max-old-space-size=8192 <tmp>/site_dump.mjs <out.tsv> <El from> <El to>
import { writeFileSync } from 'node:fs';
import { buildSite } from '../../src/scenes/site';
import { solidAABB } from '../../src/world/world';
const [out, lo, hi] = [process.argv[2], +process.argv[3] - 302, +process.argv[4] - 302], T: string[] = [], w = buildSite({ faces: false }).world;
for (const s of w.solids) {
  if (!(s.occluder || s.glass)) continue; const b = solidAABB(s); if (b.max[1] < lo || b.min[1] > hi) continue;
  const B = s.basis, ax = B.every(v => v.some(q => Math.abs(q) > 0.9999)), row = (m: number[], M: number[]) => { if (M[1] >= lo && m[1] <= hi) T.push([s.tag, ...m.map(v => v.toFixed(4)), ...M.map(v => v.toFixed(4))].join('\t')); };
  const N = [0, 1, 2].map(k => Math.max(1, Math.ceil(2 * s.h[k] / 0.75))); if (ax || [0, 1, 2].filter(k => b.max[k] - b.min[k] > 1).length < 2 || N[0] * N[1] * N[2] > 6000) { row(b.min, b.max); continue; }
  for (let x = 0; x < N[0]; x++) for (let y = 0; y < N[1]; y++) for (let z = 0; z < N[2]; z++) { const l = [x, y, z].map((q, k) => s.h[k] * ((2 * q + 1) / N[k] - 1)), c = [0, 1, 2].map(k => s.c[k] + B[0][k] * l[0] + B[1][k] * l[1] + B[2][k] * l[2]), e = [0, 1, 2].map(k => Math.abs(B[0][k]) * s.h[0] / N[0] + Math.abs(B[1][k]) * s.h[1] / N[1] + Math.abs(B[2][k]) * s.h[2] / N[2]); row(c.map((v, k) => v - e[k]), c.map((v, k) => v + e[k])); }
}
writeFileSync(out, T.join('\n')); console.log(T.length, 'boxes');
