// Run by tools/baked_cull.mjs: the site built in full, one part of its hidden faces worked out (PART "i/n"), the masks written raw after the site's signature.
import { buildSite } from '../src/scenes/site';
import { solidsSig } from '../src/world/cull_baked';
import fs from 'node:fs';
const [i, n] = (process.env.PART ?? '0/1').split('/').map(Number), w = buildSite({ cullPart: [i, n] }).world, n0 = w.solids.length, f = new Uint32Array(3 * n0);
w.solids.forEach((s, k) => { f[k] = s.faces; f[n0 + k] = ~s.inner; f[2 * n0 + k] = ~s.base; });   // (turned round: the parts are ANDed)
fs.writeFileSync(process.argv[2], Buffer.concat([Buffer.from(solidsSig(w).padEnd(64)), Buffer.from(f.buffer)]));
