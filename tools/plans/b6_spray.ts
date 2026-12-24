// v2.15.10: the sprayed fireproofing's check: where its coat would come out through a wall, a slab or a casing it should be hidden in, and which steel stands bare -> data/tower_a/b6_spray.json, the faces where the coat stops (-1: a piece wholly built in).
// usage: npx esbuild tools/plans/b6_spray.ts --bundle --platform=node --format=esm --outfile=<tmp>/spray.mjs --loader:.json=json ; node --max-old-space-size=8192 <tmp>/spray.mjs data/tower_a/b6_spray.json
import { buildSite } from '../../src/scenes/site';
import { solidAABB, dirToWorld, type Solid } from '../../src/world/world';
import { solidFace } from '../../src/world/cutgeom';
import type { V3 } from '../../src/core/math';
import { sprayOf, sprayKey } from '../../src/building/b6_spray';
import fs from 'node:fs';
const w = buildSite({ faces: false }).world, Y0 = 241.5 - 302, Y1 = 262.6 - 302, CS = 4, IN = 1 / 12;
const isSteel = (s: Solid) => /^steel/.test(s.mat), H = new Map<number, Solid[]>(), ck = (i: number, j: number, k: number) => ((i + 64) * 256 + j + 64) * 256 + k + 64;
for (const s of w.solids) { if (s.dynamic) continue; const b = solidAABB(s); if (b.max[1] < Y0 - 2 || b.min[1] > Y1 + 4 || b.min[0] > 112 || b.max[0] < -112 || b.min[2] > 112 || b.max[2] < -112) continue;
  const lo = b.min.map((v, a) => Math.floor(Math.max(v, a === 1 ? Y0 - 2 : -112) / CS)), hi = b.max.map((v, a) => Math.floor(Math.min(v, a === 1 ? Y1 + 4 : 112) / CS));
  for (let i = lo[0]; i <= hi[0]; i++) for (let j = lo[1]; j <= hi[1]; j++) for (let k = lo[2]; k <= hi[2]; k++) { const q = ck(i, j, k), L = H.get(q); if (L) L.push(s); else H.set(q, [s]); } }
const at = (p: V3, self: Solid): Solid | null => { for (const s of H.get(ck(Math.floor(p[0] / CS), Math.floor(p[1] / CS), Math.floor(p[2] / CS))) ?? []) { if (s === self) continue; const d = [p[0] - s.c[0], p[1] - s.c[1], p[2] - s.c[2]]; let ok = true; const l: V3 = [0, 0, 0];
  for (let a = 0; a < 3 && ok; a++) { const v = s.basis[a]; l[a] = d[0] * v[0] + d[1] * v[1] + d[2] * v[2]; if (Math.abs(l[a]) > s.h[a]) ok = false; } if (ok && s.cuts.every(c => c[0] * l[0] + c[1] * l[1] + c[2] * l[2] <= c[3])) return s; } return null; };
const hold: Record<string, number> = {}, left = new Map<string, number>(), eg = new Map<string, string>(); let n = 0, none = 0, part = 0;
for (const s of w.solids) {
  const q0 = sprayOf(s); if (!q0) continue; n++; const t = q0.t; let open = 0, mask = 0; const pokes: [number, string][] = [];
  for (let k = 0; k < 6 + s.cuts.length; k++) { const f = solidFace(s.h as V3, s.cuts as never, k); if (!f) continue; const nm = dirToWorld(s, f.n), c = [0, 1, 2].map(m => f.poly.reduce((a, p) => a + p[m], 0) / f.poly.length) as V3;
    const L: V3[] = [c]; for (const p of f.poly) for (const u of [0.35, 0.7, 0.93]) L.push([c[0] + (p[0] - c[0]) * u, c[1] + (p[1] - c[1]) * u, c[2] + (p[2] - c[2]) * u]);
    let e: [V3, V3] = [f.poly[0], f.poly[1]], len = 0; f.poly.forEach((p, i) => { const r = f.poly[(i + 1) % f.poly.length], l = Math.hypot(p[0] - r[0], p[1] - r[1], p[2] - r[2]); if (l > len) { len = l; e = [p, r]; } });
    const m = Math.min(60, Math.floor(len / 0.5)); for (let i = 1; i < m; i++) { const u = (2 * i / m - 1) * 0.98; L.push([0, 1, 2].map(a => c[a] + (e[1][a] - e[0][a]) / 2 * u) as V3); }
    let o = 0, pk = 0, at0 = ''; for (const l of L) { const p = dirToWorld(s, l).map((v, a) => v + s.c[a]) as V3; if (p[1] < Y0 || p[1] > Y1) continue; const q = (d: number) => at([p[0] + nm[0] * d, p[1] + nm[1] * d, p[2] + nm[2] * d], s), a = q(0.03 * IN); if (!a) { o++; continue; } if (!isSteel(a) && !q(t)) { pk++; at0 = `${a.tag} at ${p.map((v, i) => (i === 1 ? v + 302 : v).toFixed(2))}`; } }
    open += o; if (pk && pk >= o) mask |= 1 << k; else if (pk) pokes.push([pk, at0]); }
  if (!open) { if (mask) { hold[sprayKey(s)] = -1; none++; } } else if (mask) { hold[sprayKey(s)] = mask; part++; }
  if (open) for (const [, g] of pokes) { const k = s.tag.replace(/\d+/g, '#') + ' > ' + g.split(' at ')[0]; left.set(k, (left.get(k) ?? 0) + 1); if (!eg.has(k)) eg.set(k, `${s.tag}: ${g}`); }
}
if (new Set(w.solids.filter(s => hold[sprayKey(s)] !== undefined).map(sprayKey)).size !== Object.keys(hold).length) throw new Error('keys');
fs.writeFileSync(process.argv[2], JSON.stringify({ src: 'tools/plans/b6_spray.ts: the faces of the sprayed steel that lie against a wall, a slab or a casing (bits); -1: built in all round', hold }).replace(/,"/g, ',\n"'));
console.log(`${n} pieces sprayed; ${none} built in all round, ${part} with a face against a wall or a slab; coat passing the edge of something on a part of a face:`); for (const [k, v] of [...left].sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(v, k, '|', eg.get(k));
