// v2.6.2: the site's hidden faces (src/world/cull_baked.ts): most of the load's time in the page, the same on every load; worked out here,
// kept in dist/ under a hash of everything it comes from (src/ without the interface and the renderer, data/).  v2.11.3: in eight parts side by
// side (each clears the bits of its own solids: the parts' masks ANDed are the whole's), once for the build and the offline checks alike.
import * as esbuild from 'esbuild';
import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), N = 10;
/** the file with "sig|base64 of the deflated masks" for the site as the sources stand now */
export async function bakedCullFile() {
  const files = [], walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else files.push(p); } };
  for (const d of ['src/building', 'src/core', 'src/gen', 'src/scenes', 'src/world', 'data']) walk(path.join(root, d));
  files.push(path.join(root, 'tools/bake_cull.ts'));
  const h = crypto.createHash('sha1'); for (const f of files) { h.update(path.relative(root, f)); h.update(fs.readFileSync(f)); }
  const dir = path.join(root, 'dist'), out = path.join(dir, `cull_${h.digest('hex').slice(0, 16)}.txt`);
  if (fs.existsSync(out)) return out;
  fs.mkdirSync(dir, { recursive: true });
  const t = Date.now(), tmp = fs.mkdtempSync(path.join(dir, 'bake_')), mjs = path.join(tmp, 'bake_cull.mjs');
  await esbuild.build({ entryPoints: [path.join(root, 'tools/bake_cull.ts')], bundle: true, platform: 'node', format: 'esm', outfile: mjs, logLevel: 'warning' });
  const parts = await Promise.all(Array.from({ length: N }, (_, i) => new Promise((ok, no) => {
    const f = path.join(tmp, `${i}.bin`); execFile(process.execPath, ['--max-old-space-size=6144', mjs, f], { env: { ...process.env, PART: `${i}/${N}` } }, (e, so, se) => (e ? no(new Error(`hidden faces, part ${i}: ${se.slice(-600)}`)) : ok(fs.readFileSync(f))));
  })));
  const sig = parts[0].subarray(0, 64).toString(); if (parts.some(p => p.subarray(0, 64).toString() !== sig || p.length !== parts[0].length)) throw new Error('the parts of the hidden faces are not of one site');
  const m = Buffer.from(parts[0].subarray(64)); for (const p of parts) for (let k = 0; k < m.length; k++) m[k] &= p[k + 64];
  for (let k = m.length / 3; k < m.length; k++) m[k] ^= 255;   // (v2.14.2: the faces inside concrete, v2.18.0: under the framing or the ground, came turned round)
  for (const f of fs.readdirSync(dir)) if (/^cull_.*\.txt$/.test(f)) fs.unlinkSync(path.join(dir, f));
  fs.writeFileSync(out, sig.trim() + '|' + zlib.deflateRawSync(m, { level: 9 }).toString('base64')); fs.rmSync(tmp, { recursive: true });
  console.log(`hidden faces worked out  ${(fs.statSync(out).size / 1024).toFixed(0)} KB  ${((Date.now() - t) / 1000).toFixed(0)} s`);
  return out;
}
