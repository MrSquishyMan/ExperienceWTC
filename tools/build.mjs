// Builds the whole project into ONE self-contained HTML file: dist/wtc_v<version>.html (v2.7.3: the plain-colour viewer)
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const dev = process.argv.includes('--dev');
// (v2.7.3: the browser build is the plain-colour viewer: no texture generator, no workers; the lit renderer is at the tag v2.7.2)

import { bakedCullFile } from './baked_cull.mjs';
const cullPlugin = { name: 'baked-cull', setup(b) {
  b.onResolve({ filter: /^baked:cull$/ }, a => ({ path: a.path, namespace: 'baked' }));
  b.onLoad({ filter: /.*/, namespace: 'baked' }, async () => ({ contents: `export default ${JSON.stringify(fs.readFileSync(await bakedCullFile(), 'utf8'))};`, loader: 'js' }));
} };

const t0 = Date.now();
const r = await esbuild.build({
  entryPoints: [path.join(root, 'src/main.ts')], bundle: true, write: false, format: 'esm', target: 'es2022',
  minify: !dev, sourcemap: false, plugins: [cullPlugin], loader: { '.webp': 'dataurl' }, define: { __VERSION__: JSON.stringify(pkg.version) }, logLevel: 'warning',
});
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = fs.readFileSync(path.join(root, 'src/index.html'), 'utf8')
  .replace('%VERSION%', pkg.version).replace('/*%SCRIPT%*/', () => js);
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const out = path.join(root, 'dist', `wtc_v${pkg.version}.html`);
fs.writeFileSync(out, html);
fs.copyFileSync(out, path.join(root, 'dist', 'index.html'));
// the playable build kept in the repository (the user downloads it from GitHub and opens it in Chrome): one file, overwritten
fs.mkdirSync(path.join(root, 'release'), { recursive: true });
fs.copyFileSync(out, path.join(root, 'release', 'WTC1.html'));
console.log(`built ${path.relative(root, out)}  ${(html.length / 1048576).toFixed(2)} MB  ${Date.now() - t0} ms`);
