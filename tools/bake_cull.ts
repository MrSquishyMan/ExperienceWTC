// Run by tools/baked_cull.mjs: the site built in full, one part of its hidden faces worked out (PART "i/n"), the masks written raw after the site's signature.
import { buildSite } from '../src/scenes/site';
import { solidsSig } from '../src/world/cull_baked';
import fs from 'node:fs';
const [i, n] = (process.env.PART ?? '0/1').split('/').map(Number), w = buildSite({ cullPart: [i, n] }).world, f = new Uint16Array(w.solids.length);
w.solids.forEach((s, k) => { f[k] = s.faces; });
fs.writeFileSync(process.argv[2], Buffer.concat([Buffer.from(solidsSig(w).padEnd(64)), Buffer.from(f.buffer)]));
