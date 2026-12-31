// B2's ducts and fan against themselves in two seconds (v2.22.3), before the whole site's check (tools/scoped.mjs): what overlaps, how deep, where.
//   node node_modules/esbuild/bin/esbuild tools/plans/duct_overlaps.ts --bundle --platform=node --format=esm --loader:.json=json --outfile=$SITE/duct_overlaps.mjs && node $SITE/duct_overlaps.mjs
import { World, solidAABB } from '../../src/world/world';
import { polyDepth, obbDepth } from '../../src/world/overlap';
import { embedded } from '../../qa/embed';
import { cutOpenings } from '../../src/gen/openings';
import { buildB2Ducts } from '../../src/building/b2_ducts';
import { buildB2Fans } from '../../src/building/b2_fans';
const w = new World('t'); buildB2Fans(w); buildB2Ducts(w); cutOpenings(w);
const st = w.solids.filter(s => !s.dynamic && (s.occluder || s.glass)), bb = st.map(solidAABB), o = st.map((_, i) => i).sort((i, j) => bb[i].min[0] - bb[j].min[0]);
const f = (b: any) => `E ${(103.583 - b.max[0]).toFixed(2)}..${(103.583 - b.min[0]).toFixed(2)} N ${(103.583 - b.max[2]).toFixed(2)}..${(103.583 - b.min[2]).toFixed(2)} El ${(b.min[1] + 302).toFixed(2)}..${(b.max[1] + 302).toFixed(2)}`;
const G = new Map<string, any[]>();
for (let a = 0; a < o.length; a++) for (let b = a + 1; b < o.length; b++) { const i = o[a], j = o[b], A = bb[i], B = bb[j]; if (B.min[0] > A.max[0]) break; if (![1, 2].every(k => Math.min(A.max[k], B.max[k]) - Math.max(A.min[k], B.min[k]) > 1e-4) || Math.min(A.max[0], B.max[0]) - B.min[0] < 1e-4) continue; if (embedded(st[i].tag, st[j].tag)) continue;
  const d = st[i].cuts.length || st[j].cuts.length ? polyDepth(st[i], st[j]) : obbDepth(st[i], st[j]); if (d > 1e-3) { const [p, q] = st[i].tag < st[j].tag ? [i, j] : [j, i], k = `${st[p].tag} | ${st[q].tag}`; if (!G.has(k)) G.set(k, []); G.get(k)!.push([d * 12, bb[p], bb[q]]); } }
for (const [k, L] of [...G].sort((a, b) => Math.max(...b[1].map(v => v[0])) - Math.max(...a[1].map(v => v[0])))) { const m = L.reduce((a, b) => b[0] > a[0] ? b : a), M = [0, 1, 2].map(i => [Math.max(m[1].min[i], m[2].min[i]), Math.min(m[1].max[i], m[2].max[i])]); console.log(`${m[0].toFixed(2)}" x${L.length} ${k.replaceAll('mech:duct:', '')}  at ${f({ min: M.map(v => v[0]), max: M.map(v => v[1]) })}`); }
console.log(st.length, 'solids');
