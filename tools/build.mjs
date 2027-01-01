// Builds the page (v2.7.3: the plain-colour viewer): dist/index.html, and beside it the floors it loads, one at a time (v2.22.10: dist/floors/, tools/page_floors.mjs; to v2.22.9 all was in the one file, 60 MB).
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const dev = process.argv.includes('--dev');
// (v2.7.3: the browser build is the plain-colour viewer: no texture generator, no workers; the lit renderer is at the tag v2.7.2)

import { pageFloors } from './page_floors.mjs';

const t0 = Date.now(), floors = await pageFloors();
const r = await esbuild.build({
  entryPoints: [path.join(root, 'src/main.ts')], bundle: true, write: false, format: 'esm', target: 'es2022',
  minify: !dev, sourcemap: false, loader: { '.webp': 'dataurl' }, define: { __VERSION__: JSON.stringify(pkg.version), __FLOORS__: JSON.stringify(floors) }, logLevel: 'warning',
});
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = fs.readFileSync(path.join(root, 'src/index.html'), 'utf8')
  .replace('%VERSION%', pkg.version).replace('/*%SCRIPT%*/', () => js);
const dist = path.join(root, 'dist'), release = path.join(root, 'release'), out = path.join(dist, 'index.html'); fs.mkdirSync(dist, { recursive: true }); fs.writeFileSync(out, html);
// the page kept in the repository, overwritten: GitHub Pages serves it (.github/workflows/pages.yml).  Opened from a disk it cannot load its floors (a browser's rule): it is looked at by its address
fs.mkdirSync(path.join(release, 'floors'), { recursive: true }); fs.copyFileSync(out, path.join(release, 'WTC1.html')); const L = fs.readdirSync(path.join(dist, 'floors')); let sum = 0;
for (const f of fs.readdirSync(path.join(release, 'floors'))) if (!L.includes(f)) fs.unlinkSync(path.join(release, 'floors', f));
for (const f of L) { const a = path.join(dist, 'floors', f), b = path.join(release, 'floors', f); sum += fs.statSync(a).size; if (!fs.existsSync(b) || !fs.readFileSync(a).equals(fs.readFileSync(b))) fs.copyFileSync(a, b); }
console.log(`built ${path.relative(root, out)}  ${(html.length / 1048576).toFixed(2)} MB, its floors ${(sum / 1048576).toFixed(1)} MB in all  ${Date.now() - t0} ms`);
