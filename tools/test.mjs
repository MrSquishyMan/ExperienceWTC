// Offline checks: type check, then qa/checks.ts bundled and run in Node.
import * as esbuild from 'esbuild';
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import fs from 'node:fs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
execSync('npx tsc -p tsconfig.json', { cwd: root, stdio: 'inherit' });
console.log('ok    type check (strict)');
const out = path.join(root, 'qa', 'out', 'checks.mjs'); fs.mkdirSync(path.dirname(out), { recursive: true });
await esbuild.build({ entryPoints: [path.join(root, 'qa/checks.ts')], bundle: true, platform: 'node', format: 'esm', outfile: out, logLevel: 'warning' });
if (process.env.OVL) globalThis.OVL = true;
await import(pathToFileURL(out).href);
