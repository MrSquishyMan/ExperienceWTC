// Run by tools/build.mjs: the site built in full, its hidden faces worked out, the masks written for the page (src/world/cull_baked.ts).
import { buildSite } from '../src/scenes/site';
import { solidsSig } from '../src/world/cull_baked';
import zlib from 'node:zlib';
import fs from 'node:fs';
const w = buildSite().world, f = new Uint16Array(w.solids.length);
w.solids.forEach((s, i) => { f[i] = s.faces; });
fs.writeFileSync(process.argv[2], solidsSig(w) + '|' + zlib.deflateRawSync(Buffer.from(f.buffer), { level: 9 }).toString('base64'));
