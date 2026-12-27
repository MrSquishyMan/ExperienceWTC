// Every duct made once, alone: says which cannot be made as written, and where the reheat coils' two connections end (data/tower_a/b6_coils.json, read by b6_pipes.py).
// npx esbuild tools/plans/ducts_check.ts --bundle --platform=node --format=esm --loader:.json=json --outfile=<scratch>/dq.mjs && node <scratch>/dq.mjs
import { writeFileSync } from 'node:fs';
import { World } from '../../src/world/world'; import { buildDucts } from '../../src/building/b6_ducts';
const w = new World('ducts'); let ok = true; try { console.log(buildDucts(w), 'ducts'); } catch (e) { ok = false; console.log((e as Error).message); }
if (ok) { const out: Record<string, Record<string, number[]>> = {};
  w.solids.forEach((s, k) => { const m = /reheat coil RCS-S5-(\d+) .*: the union on it/.exec(s.src); if (!m) return; const c = w.solids[k - 1], v = s.c.map((x, i) => x - c.c[i]), L = Math.hypot(...v), n = v.map(x => x / L), p = s.c.map((x, i) => x + n[i] * 0.0625); (out[m[1]] ??= {})[/steam connection/.test(c.src) ? 'steam' : 'condensate'] = [p[0], p[1] + 302, p[2], ...n].map(x => Math.round(x * 1e4) / 1e4); });
  writeFileSync('data/tower_a/b6_coils.json', JSON.stringify(out, null, 0) + '\n'); console.log(Object.keys(out).length, 'coils'); }
