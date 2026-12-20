// v2.7.4: node tools/unreal/export.mjs  ->  unreal/import/site.glb + site.json (tools/unreal/export.ts, bundled for Node first)
import * as esbuild from 'esbuild';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const tmp = path.join(root, 'unreal', 'import', 'export.mjs'); fs.mkdirSync(path.dirname(tmp), { recursive: true });
await esbuild.build({ entryPoints: [path.join(root, 'tools/unreal/export.ts')], bundle: true, platform: 'node', format: 'esm', outfile: tmp, logLevel: 'warning' });
execFileSync('node', ['--max-old-space-size=8192', tmp, path.join(root, 'unreal', 'import')], { stdio: 'inherit', cwd: root });
fs.unlinkSync(tmp);
