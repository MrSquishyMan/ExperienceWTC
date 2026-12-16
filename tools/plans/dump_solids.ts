// Dump the built site's solids inside given boxes (for the plan tools that cut concrete round what passes through it).
// usage: npx esbuild tools/plans/dump_solids.ts --bundle --platform=node --format=esm --outfile=/tmp/dump_solids.mjs --loader:.json=json
//        Q='[[x0,y0,z0,x1,y1,z1,"name"],...]' OUT=/tmp/dump.json node /tmp/dump_solids.mjs
import { buildSite } from '../../src/scenes/site';
import { solidAABB } from '../../src/world/world';
import fs from 'node:fs';
const w = buildSite().world;
const Q = JSON.parse(process.env.Q!) as [number, number, number, number, number, number, string][];
const out: Record<string, unknown[]> = {};
for (const q of Q) {
  out[q[6]] = w.solids.filter(s => { const b = solidAABB(s); return b.max[0] > q[0] && b.min[0] < q[3] && b.max[1] > q[1] && b.min[1] < q[4] && b.max[2] > q[2] && b.min[2] < q[5]; })
    .map(s => { const b = solidAABB(s); return { tag: s.tag, lo: b.min, hi: b.max }; });
}
fs.writeFileSync(process.env.OUT ?? '/tmp/dump.json', JSON.stringify(out));
