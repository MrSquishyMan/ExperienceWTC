// v2.7.4: node tools/unreal/export.mjs  ->  unreal/import/site.glb + site.json (tools/unreal/export.ts, bundled for Node first)
// v2.7.9: and the sounds -> unreal/import/sounds/*.wav (tools/unreal/sounds.ts)
import * as esbuild from 'esbuild';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { bakedCullFile } from '../baked_cull.mjs';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const tmp = path.join(root, 'unreal', 'import', 'export.mjs'); fs.mkdirSync(path.dirname(tmp), { recursive: true });
const only = process.argv[2];   // v2.7.14: 'sounds' (or 'export'): that part alone
for (const entry of ['export', 'sounds'].filter(e => !only || e === only)) {
  await esbuild.build({ entryPoints: [path.join(root, `tools/unreal/${entry}.ts`)], bundle: true, platform: 'node', format: 'esm', outfile: tmp, logLevel: 'warning' });
  execFileSync('node', ['--max-old-space-size=8192', tmp, path.join(root, 'unreal', 'import')], { stdio: 'inherit', cwd: root, env: { ...process.env, ...(entry === 'export' ? { CULL: await bakedCullFile() } : {}) } });
  fs.unlinkSync(tmp);
}
