// Every bolt of a level, one by one (v2.8.5): the line from its head to its nut through the built steel.  Told: a gap between the plies (over 1/16" in all), a head or a nut
// bearing on nothing, a bolt through fewer than two plies, a ply's edge nearer the bolt's axis than 1.12 of its diameter (1966 Manual: 1", 1 1/8", 1 1/4" at a rolled edge for 3/4", 7/8", 1").
// RX picks the bolts (default "^str:b1:"); PART=0/4 takes every fourth (four at once); MAX: the most lines told of each kind (40); ONLY=F3,F4: the columns and those levels alone (v2.11.5).
// usage: npx esbuild tools/plans/bolt_check.ts --bundle --platform=node --format=esm --outfile=bolt_check.mjs --loader:.json=json && node bolt_check.mjs
import { buildSite } from '../../src/scenes/site';
import { lightWorld } from './light_world';
import { solidAABB, type Solid } from '../../src/world/world';
import { insideSolid } from '../../src/world/cull';
type V3 = [number, number, number];
const RX = new RegExp(process.env.RX ?? '^str:b1:'), IN = 1 / 12, w = process.env.ONLY ? lightWorld(process.env.ONLY) : buildSite({ faces: false }).world, S = w.solids;
const isBolt = (s: Solid) => /:(head|nut|end)$/.test(s.tag) && /bolt|anchor/.test(s.tag);
const steel = S.filter(s => !isBolt(s) && /^(str|col|strut|brace|spandrel|corner)/.test(s.tag)), G = new Map<string, Solid[]>(), key = (x: number, z: number) => `${Math.floor(x / 2)},${Math.floor(z / 2)}`;
for (const s of steel) { const b = solidAABB(s); for (let x = Math.floor(b.min[0] / 2); x <= Math.floor(b.max[0] / 2); x++) for (let z = Math.floor(b.min[2] / 2); z <= Math.floor(b.max[2] / 2); z++) { const k = `${x},${z}`; if (!G.has(k)) G.set(k, []); G.get(k)!.push(s); } }
let n = 0, at_ = 0; const [PART, OF] = (process.env.PART ?? '0/1').split('/').map(Number), bad: Record<string, string[]> = { gap: [], 'head or nut on nothing': [], 'fewer than two plies': [], 'near an edge': [] }, plies: Record<number, number> = {};
for (let i = 0; i + 1 < S.length; i++) {
  const h = S[i], t = S[i + 1]; if (!/:head$/.test(h.tag) || !/:nut$/.test(t.tag) || !isBolt(h) || !RX.test(h.tag)) continue; if (at_++ % OF !== PART) continue; n++;
  const d: V3 = [t.c[0] - h.c[0], t.c[1] - h.c[1], t.c[2] - h.c[2]], L = Math.hypot(...d), A = d.map(v => v / L) as V3;
  const half = (s: Solid) => [0, 1, 2].reduce((v, k) => v + Math.abs(s.basis[k][0] * A[0] + s.basis[k][1] * A[1] + s.basis[k][2] * A[2]) * s.h[k], 0);
  const a = half(h), b = L - half(t), at = (q: number, u: V3 = [0, 0, 0]): V3 => [h.c[0] + A[0] * q + u[0], h.c[1] + A[1] * q + u[1], h.c[2] + A[2] * q + u[2]];
  const near = [...new Set([h, t].flatMap(b => [-0.2, 0.2].flatMap(x => [-0.2, 0.2].flatMap(z => G.get(key(b.c[0] + x, b.c[2] + z)) ?? []))))].filter(s => { const q = solidAABB(s), e = 0.15; return [0, 1, 2].every(k => q.min[k] - e < Math.max(h.c[k], t.c[k]) && q.max[k] + e > Math.min(h.c[k], t.c[k])); });
  const in_ = (p: V3) => near.find(s => insideSolid(s, p, -1e-4))          /* (a plate or web built in pieces is one: its seams count as steel) */;
  const N = Math.max(24, Math.ceil((b - a) / IN * 32)), runs: { s: Solid; q: number; n: number }[] = []; let empty = 0;
  // (a plate built in pieces counts once: plies are the runs of steel between which the piece changes)
  for (let k = 0; k < N; k++) { const q = a + (b - a) * (k + 0.5) / N, s = in_(at(q)); if (!s) { empty++; continue; } const r = runs[runs.length - 1]; if (r && r.s === s) { r.n++; r.q = q; } else runs.push({ s, q, n: 1 }); }
  const gap = empty / N * (b - a) / IN, ti = `${h.tag.replace(/:head$/, '')} at ${h.c[0].toFixed(3)}, El ${(h.c[1] + 302).toFixed(3)}, ${h.c[2].toFixed(3)} (${((b - a) / IN).toFixed(2)}" grip) ${h.src.slice(0, 90)}`;
  plies[runs.length] = (plies[runs.length] ?? 0) + 1;
  if (gap > 1 / 16) bad.gap.push(`${gap.toFixed(3)}" ${ti} | ${runs.map(r => r.s.tag).join(' + ')}`);
  if (!in_(at(a + 0.02 * IN)) || !in_(at(b - 0.02 * IN))) bad['head or nut on nothing'].push(ti);
  if (runs.length < 2) bad['fewer than two plies'].push(`${ti} | ${runs.map(r => r.s.tag).join(' + ')}`);
  const AF = Math.max(...[0, 1, 2].map(k => h.h[k])) * Math.sqrt(3) / IN, D = ([[1.0625, .625], [1.25, .75], [1.4375, .875], [1.625, 1], [1.8125, 1.125], [2, 1.25], [2.375, 1.5]].reduce((v, q) => Math.abs(q[0] - AF) < Math.abs(v[0] - AF) ? q : v)[1]) * IN, X0: V3 = Math.abs(A[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], xa = X0[0] * A[0] + X0[1] * A[1] + X0[2] * A[2], xl = Math.sqrt(1 - xa * xa), X = X0.map((v, j) => (v - xa * A[j]) / xl) as V3 /* (square to a slanted bolt too) */, Y: V3 = [A[1] * X[2] - A[2] * X[1], A[2] * X[0] - A[0] * X[2], A[0] * X[1] - A[1] * X[0]];
  for (const r of runs) {
    const q = r.q - (b - a) * (r.n - 1) / 2 / N;
    // (marched outward 1/32" at a time in 16 directions: the nearest place with no steel at the ply's middle)
    let e = 9; for (let k = 0; k < 16; k++) { const f = k * Math.PI / 8; for (let t = 1 / 32; t < e; t += 1 / 32) { const u = [0, 1, 2].map(j => (X[j] * Math.cos(f) + Y[j] * Math.sin(f)) * t * IN) as V3;
      if (!near.some(s => insideSolid(s, at(q, u), -1e-4))) { e = t; break; } if (t > 1.6 * D / IN) break; } }
    if (e < D / IN * 1.12) bad['near an edge'].push(`${e.toFixed(2)}" (${(D / IN).toFixed(2)}" bolt) ${ti} | ${r.s.tag}`);
  }
}
console.log(n, 'bolts; plies', JSON.stringify(plies)); for (const k in bad) { console.log(`${k}: ${bad[k].length}`); for (const l of bad[k].slice(0, +(process.env.MAX ?? 40))) console.log('  ', l); }
