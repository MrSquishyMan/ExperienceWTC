// Builds the whole project into ONE self-contained HTML file: dist/wtc_v<version>.html (v2.7.3: the plain-colour viewer)
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
import crypto from 'node:crypto';
const dev = process.argv.includes('--dev');
// (v2.7.3: the browser build is the plain-colour viewer: no texture generator, no workers; the lit renderer is at the tag v2.7.2)

// v2.6.2: the site's hidden faces (src/world/cull_baked.ts): most of the load's time in the page, the same on every load; worked out here,
// kept in dist/ under a hash of everything it comes from (src/ without the interface and the renderer, data/)
import { execFileSync } from 'node:child_process';
async function bakedCull() {
  const files = [], walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else files.push(p); } };
  for (const d of ['src/building', 'src/core', 'src/gen', 'src/scenes', 'src/world', 'data']) walk(path.join(root, d));
  files.push(path.join(root, 'tools/bake_cull.ts'));
  const h = crypto.createHash('sha1'); for (const f of files) { h.update(path.relative(root, f)); h.update(fs.readFileSync(f)); }
  const dir = path.join(root, 'dist'), out = path.join(dir, `cull_${h.digest('hex').slice(0, 16)}.txt`);
  if (!fs.existsSync(out)) {
    fs.mkdirSync(dir, { recursive: true }); const t = Date.now(), mjs = path.join(dir, 'bake_cull.mjs');
    for (const f of fs.readdirSync(dir)) if (/^cull_.*\.txt$/.test(f)) fs.unlinkSync(path.join(dir, f));
    await esbuild.build({ entryPoints: [path.join(root, 'tools/bake_cull.ts')], bundle: true, platform: 'node', format: 'esm', outfile: mjs, logLevel: 'warning' });
    execFileSync('node', ['--max-old-space-size=6144', mjs, out], { stdio: 'inherit' }); fs.unlinkSync(mjs);
    console.log(`hidden faces worked out  ${(fs.statSync(out).size / 1024).toFixed(0)} KB  ${Date.now() - t} ms`);
  }
  return fs.readFileSync(out, 'utf8');
}
const cullPlugin = { name: 'baked-cull', setup(b) {
  b.onResolve({ filter: /^baked:cull$/ }, a => ({ path: a.path, namespace: 'baked' }));
  b.onLoad({ filter: /.*/, namespace: 'baked' }, async () => ({ contents: `export default ${JSON.stringify(await bakedCull())};`, loader: 'js' }));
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
