// v2.21.1: the overlap and the coplanar-face checks of qa/checks.ts for what a round touched alone, side by side, every pair told; the whole suite (tools/test.mjs) at the round's end.
//   node tools/scoped.mjs '<regex of tags>' [nofaces]      (about 1 1/2 minutes; with the faces some 3, the first time after a change: the hidden faces are worked out anew)
import * as esbuild from 'esbuild';
import { execFile } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bakedCullFile } from './baked_cull.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), t0 = Date.now(), ONLY = process.argv[2]; if (!ONLY) throw new Error('which tags?');
const out = path.join(root, 'qa', 'out', 'scoped.mjs');
await esbuild.build({ entryPoints: [path.join(root, 'qa/checks.ts')], bundle: true, platform: 'node', format: 'esm', outfile: out, logLevel: 'warning', banner: { js: 'globalThis.OVL = true;' } });
const run = (SEC, CULL) => new Promise(res => execFile(process.execPath, ['--max-old-space-size=8192', out], { env: { ...process.env, SEC, ONLY, ...(CULL ? { CULL } : {}) }, maxBuffer: 1 << 28 }, (e, so, se) => { console.log(so.split('\n').filter(l => /^(ok|FAIL)|^ {2}(overlap|zfight)/.test(l)).join('\n') || `FAIL ${SEC}: ${se.slice(-400)}`, `(${((Date.now() - t0) / 1000).toFixed(0)} s)`); res(e ? 1 : 0); }));
const faces = process.argv[3] === 'nofaces' ? [] : [bakedCullFile().then(c => Promise.all([0, 1, 2, 3].map(i => run(`zfight:${i}/4`, c))))];
process.exitCode = (await Promise.all([run('overlap:0/2'), run('overlap:1/2'), ...faces])).flat().some(Boolean) ? 1 : 0;
