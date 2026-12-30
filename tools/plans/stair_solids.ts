// v2.21.1: the solids round the two stairs of B6 to B3 for tools/plans/stair_floor.py, one line each: lo, hi (of the shape as cut), t its tag, m its material (the pipes and conduits with them: the paint goes round what comes up through the floor).
// usage: npx esbuild tools/plans/stair_solids.ts --bundle --platform=node --format=esm --outfile=<tmp>/ss.mjs --loader:.json=json; node --max-old-space-size=8192 <tmp>/ss.mjs <solids.jsonl>
import { buildSite } from '../../src/scenes/site';
import { solidAABB, dirToWorld } from '../../src/world/world';
import { solidFace } from '../../src/world/cutgeom';
import type { V3 } from '../../src/core/math';
import fs from 'node:fs';
const out: string[] = [];
for (const s of buildSite({ faces: false }).world.solids) {
  const b = solidAABB(s); if (b.max[1] < 241 - 302 || b.min[1] > 276 - 302 || b.max[0] < 0 || b.min[0] > 92 || b.max[2] < -108 || b.min[2] > 14) continue;
  let lo = [...b.min], hi = [...b.max];
  if (s.cuts.length) { lo = [1e9, 1e9, 1e9]; hi = [-1e9, -1e9, -1e9]; for (let k = 0; k < 6 + s.cuts.length; k++) { const f = solidFace(s.h as V3, s.cuts as never, k); for (const p of f?.poly ?? []) { const q = dirToWorld(s, p); for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], q[a] + s.c[a]); hi[a] = Math.max(hi[a], q[a] + s.c[a]); } } } if (lo[0] > hi[0]) continue; }
  out.push(JSON.stringify({ lo: lo.map(v => +v.toFixed(5)), hi: hi.map(v => +v.toFixed(5)), t: s.tag, m: s.mat }));
}
fs.writeFileSync(process.argv[2], out.join('\n')); console.log(out.length, 'solids');
