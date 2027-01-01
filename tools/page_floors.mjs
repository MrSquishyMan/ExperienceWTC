// v2.22.10: the page's floors (tools/pack_floors.ts), worked out when something they come from has changed, kept in dist/floors/ with the hash of it (dist/floors/build.txt): half a minute after the hidden faces, else nothing.
import * as esbuild from 'esbuild';
import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bakedCullFile } from './baked_cull.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), dir = path.join(root, 'dist', 'floors');
/** -> the hash the files were written under: the page's own (__FLOORS__) */
export async function pageFloors() {
  const cull = await bakedCullFile(), h = crypto.createHash('sha1').update(path.basename(cull)), OWN = ['tools/pack_floors.ts', 'src/page/pack.ts', 'src/page/floors.ts', 'src/render/round_face.ts', 'src/render/face_poly.ts', 'src/render/plain_colour.ts'];
  for (const f of OWN) h.update(fs.readFileSync(path.join(root, f))); const build = h.digest('hex').slice(0, 12), mark = path.join(dir, 'build.txt');
  if (fs.existsSync(mark) && fs.readFileSync(mark, 'utf8') === build) return build;
  const t = Date.now(), tmp = path.join(root, 'dist', 'floors_new'), mjs = path.join(tmp, 'pack.mjs'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
  await esbuild.build({ entryPoints: [path.join(root, 'tools/pack_floors.ts')], bundle: true, platform: 'node', format: 'esm', outfile: mjs, logLevel: 'warning' });
  const said = await new Promise((ok, no) => execFile(process.execPath, ['--max-old-space-size=12000', mjs, tmp, cull], { env: { ...process.env, PAGE: build }, maxBuffer: 1 << 26 }, (e, so, se) => e ? no(new Error(`the floors' files: ${e.message}\n${se}`)) : ok(so)));
  fs.rmSync(mjs); fs.rmSync(dir, { recursive: true, force: true }); fs.renameSync(tmp, dir); fs.writeFileSync(mark, build); console.log(`${String(said).trim()}\nthe page's floors written  ${((Date.now() - t) / 1000).toFixed(0)} s`); return build;
}
