// v2.15.10: the sprayed fireproofing's check: where its coat would come out through a wall, a slab or a casing it should be hidden in, and which steel stands bare -> data/tower_a/b6_spray.json, the faces where the coat stops (-1: a piece wholly built in).
// usage: npx esbuild tools/plans/b6_spray.ts --bundle --platform=node --format=esm --outfile=<tmp>/spray.mjs --loader:.json=json ; node --max-old-space-size=8192 <tmp>/spray.mjs data/tower_a/b6_spray.json [<tmp>/seen.json]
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
// v2.20.6: B4's bracing (v2.21.7: and B3's, the same rule): from points down the middle of each piece between the level's floor and the next, a look into the building and out of it: where no block (nor concrete) stands within 1'-9" it is open to a room, a shaft or the sub-grade
const open: Record<number, string[]> = {}, mk = (x: number, z: number) => Math.floor(x / CS + 64) * 256 + Math.floor(z / CS + 64);
for (const [LV, EL, WALLS] of [[4, 264, /^arch:(b4w|b3:(slab|band|casing))/], [3, 274, /^arch:(b3w|b2:(slab|band|casing))/], [2, 284, /^arch:(b2w|b1:(slab|band|casing))/]] as [number, number, RegExp][]) {
const list: string[] = open[LV] = [], bays = new Map<string, number>(), M4 = new Map<number, Solid[]>();
for (const s of w.solids) { if (!WALLS.test(s.tag) || /door/.test(s.tag)) continue; const b = solidAABB(s); for (let i = Math.floor(b.min[0] / CS); i <= Math.floor(b.max[0] / CS); i++) for (let k = Math.floor(b.min[2] / CS); k <= Math.floor(b.max[2] / CS); k++) { const q = (i + 64) * 256 + k + 64, L = M4.get(q); if (L) L.push(s); else M4.set(q, [s]); } }
const block = (x: number, y: number, z: number) => (M4.get(mk(x, z)) ?? []).some(s => { const b = solidAABB(s); return x > b.min[0] && x < b.max[0] && y > b.min[1] && y < b.max[1] && z > b.min[2] && z < b.max[2]; });
for (const s of w.solids) {
  if (!/^brace:/.test(s.tag) || !sprayOf(s, true)) continue; const b = solidAABB(s); if (b.max[1] < EL + 1 - 302 || b.min[1] > EL + 9.3 - 302) continue;
  const a = s.h.indexOf(Math.max(...s.h)), v = s.basis[a], wall = Math.abs(s.c[0]) > Math.abs(s.c[2]) ? 0 : 2, sg = Math.sign(s.c[wall]); let n = 0, free = 0;
  const o = [0, 1, 2].filter(k => k !== a).sort((p, q) => s.h[q] - s.h[p])[0], edge = s.h[o] * 0.99;   // (down the middle and along both edges: a stub under the slab over it shows its lower edge alone)
  for (const e of [-edge, 0, edge]) for (let t = -s.h[a]; t <= s.h[a]; t += e ? 0.08 : 0.5) { const p = [0, 1, 2].map(k => s.c[k] + v[k] * t + s.basis[o][k] * e); if (p[1] < EL + 0.6 - 302 || p[1] > EL + 9.05 - 302) continue; n++; for (const way of [-1, 1]) { let hit = false; for (let d = 0.15; d < 1.75 && !hit; d += 0.1) { const q = [...p]; q[wall] = sg * (103.583 + way * 1.1) + sg * way * d * 1; hit = block(q[0], q[1], q[2]); } if (!hit) { free++; break; } } }
  if (n && free) { list.push(sprayKey(s)); if (hold[sprayKey(s)] === -1) delete hold[sprayKey(s)]; const g = s.tag.split(':').slice(1, 3).join(' '); bays.set(g, (bays.get(g) ?? 0) + 1); }
}
console.log(`B${LV}'s bracing open to a room or a shaft: ${list.length} pieces: ${[...bays].map(([g, n]) => `${g} (${n})`).join(', ')}`);
}
if (new Set(w.solids.filter(s => hold[sprayKey(s)] !== undefined).map(sprayKey)).size !== Object.keys(hold).length) throw new Error('keys');
const seen2 = process.argv[3] ? (JSON.parse(fs.readFileSync(process.argv[3], 'utf8')) as { tag: string; key: string }[]).filter(q => !/^col:|:platform:/.test(q.tag)).map(q => q.key) : (JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) as { seen2?: string[] }).seen2 ?? [];   // (v2.22.2: argv 3: what tools/plans/seen_steel.ts found on B2; without it the list is kept)
const seen3 = (JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) as { seen3?: string[] }).seen3 ?? [], keys = new Set(w.solids.map(sprayKey)); for (const k of [...seen3, ...seen2]) if (!keys.has(k)) throw new Error(`seen3: no such piece ${k}`);   // (v2.21.7: kept: found by a ray count)
fs.writeFileSync(process.argv[2], JSON.stringify({ src: 'tools/plans/b6_spray.ts: the faces of the sprayed steel that lie against a wall, a slab or a casing (bits); -1: built in all round', open4: open[4], open3: open[3], seen3, open2: open[2], seen2, hold }).replace(/,"/g, ',\n"'));
console.log(`${n} pieces sprayed; ${none} built in all round, ${part} with a face against a wall or a slab; coat passing the edge of something on a part of a face:`); for (const [k, v] of [...left].sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(v, k, '|', eg.get(k));
