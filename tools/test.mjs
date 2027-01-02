// Offline checks: type check, then qa/checks.ts bundled and run in Node; its sections side by side, one process each (v2.8.8: 4 minutes one after another).
import * as esbuild from 'esbuild';
import { execFile } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { bakedCullFile } from './baked_cull.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), t0 = Date.now();
const SECTIONS = ['overlap:0/3', 'overlap:1/3', 'overlap:2/3', 'float', 'walk', 'faces', 'zfight:0/4', 'zfight:1/4', 'zfight:2/4', 'zfight:3/4', 'data', 'doors', 'grilles', 'wired'], NAMES = 22;   // (every check once: a section that says nothing is a failure)
const run = (cmd, args, env = {}) => new Promise(res => execFile(cmd, args, { cwd: root, env: { ...process.env, ...env }, maxBuffer: 1 << 28 }, (e, out, err) => res({ code: e ? e.code ?? 1 : 0, out, err, s: (Date.now() - t0) / 1000 })));
const out = path.join(root, 'qa', 'out', 'checks.mjs'); fs.mkdirSync(path.dirname(out), { recursive: true });
await esbuild.build({ entryPoints: [path.join(root, 'qa/checks.ts')], bundle: true, platform: 'node', format: 'esm', outfile: out, logLevel: 'warning', ...(process.env.OVL ? { banner: { js: 'globalThis.OVL = true;' } } : {}) });
const doors = path.join(root, 'qa', 'out', 'door_check.mjs');   // (v2.15.1)
await esbuild.build({ entryPoints: [path.join(root, 'tools/plans/door_check.ts')], bundle: true, platform: 'node', format: 'esm', outfile: doors, logLevel: 'warning' });
const grilles = path.join(root, 'qa', 'out', 'grille_check.mjs');   // (v2.19.12)
await esbuild.build({ entryPoints: [path.join(root, 'tools/plans/grille_check.ts')], bundle: true, platform: 'node', format: 'esm', outfile: grilles, logLevel: 'warning', loader: { '.json': 'json' } });
const cull = bakedCullFile();                               // (v2.11.3: the hidden faces as the page gets them, worked out once for the two sections that look at the drawn faces, and for the build)
const wired = path.join(root, 'qa', 'out', 'fed_check.mjs');   // (v2.22.12)
await esbuild.build({ entryPoints: [path.join(root, 'tools/plans/fed_check.ts')], bundle: true, platform: 'node', format: 'esm', outfile: wired, logLevel: 'warning', loader: { '.json': 'json' } });
const [ty, ...rs] = await Promise.all([run(process.execPath, [path.join(root, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', 'tsconfig.json']), ...SECTIONS.map(async s => run(process.execPath, ['--max-old-space-size=8192', s === 'doors' ? doors : s === 'grilles' ? grilles : s === 'wired' ? wired : out], { SEC: s, ...(s === 'faces' || s.startsWith('zfight') ? { CULL: await cull } : {}) }))]);
console.log(`${ty.code ? 'FAIL' : 'ok  '}  type check (strict)${ty.code ? '\n' + ty.out : ''}`);
let bad = ty.code ? 1 : 0, n = 0;
rs.forEach((r, i) => {
  const lines = r.out.split('\n').filter(l => l && !/^all \d+ offline|^\d+ FAILED/.test(l)), told = lines.filter(l => /^(ok|FAIL) /.test(l));
  n += told.length; bad += told.filter(l => l.startsWith('FAIL')).length;
  if (lines.length) console.log(lines.join('\n'));
  if (!told.length || (r.code && !told.some(l => l.startsWith('FAIL')))) { bad++; console.log(`FAIL  section ${SECTIONS[i]} did not finish (exit ${r.code}): ${r.err.slice(-400)}`); }
});
if (n !== NAMES) { bad++; console.log(`FAIL  ${n} checks told their result, ${NAMES} expected`); }
console.log(bad ? `\n${bad} FAILED` : `\nall ${n} offline checks ok`, `(sections: ${rs.map((r, i) => `${SECTIONS[i]} ${r.s.toFixed(0)} s`).join(', ')})`);
process.exitCode = bad ? 1 : 0;
