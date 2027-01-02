// v2.22.2: which steel stands bare in view on a level: from standing places every 3 ft over its floor (and its pits' floors), rays to points along every piece of the framing, the bracing and the columns that has no coat of
// sprayed fireproofing there.  B3's list (seen3) came from a script of the day; this one is kept.  Doors count as open; ladders, stairs, rails and the elevators' steel are not looked at (they are painted, not sprayed).
// usage: node node_modules/esbuild/bin/esbuild tools/plans/seen_steel.ts --bundle --platform=node --format=esm --outfile=<tmp>/seen.mjs --loader:.json=json; EL=284 TOP=293.35 node --max-old-space-size=12000 <tmp>/seen.mjs <out.json>
import { buildSite } from '../../src/scenes/site';
import { solidAABB, dirToWorld, type Solid } from '../../src/world/world';
import { sprayKey } from '../../src/building/b6_spray';
import type { V3 } from '../../src/core/math';
import fs from 'node:fs';
const EL = Number(process.env.EL ?? 284), TOP = Number(process.env.TOP ?? EL + 9.35), PIT = Number(process.env.PIT ?? 3), Y0 = EL - 302, Y1 = TOP - 302, CS = 3, FAR = Number(process.env.FAR ?? 34), TRIED = Number(process.env.TRIED ?? 60) /* (v2.22.7: a plate lying over a beam's flange is seen from far off only: 600) */, WHAT = new RegExp(process.env.WHAT ?? '^(brace|strut|str|col):');
interface P { s: Solid; pl: number[][] } const L: P[] = [], H = new Map<number, number[]>(), key = (i: number, j: number, k: number) => ((i + 64) * 256 + j + 64) * 256 + k + 64;
const S = buildSite({ faces: false }).world.solids;
for (const s of S) {
  if (s.dynamic || s.glass || /^(slurry|arch:door|item)|:clip$/.test(s.tag)) continue; const b = solidAABB(s); if (b.max[1] < Y0 - PIT - 0.5 || b.min[1] > Y1 + 3 || b.min[0] > 118 || b.max[0] < -118 || b.min[2] > 118 || b.max[2] < -118) continue;
  const pl: number[][] = []; for (let a = 0; a < 3; a++) { const v = s.basis[a], d = v[0] * s.c[0] + v[1] * s.c[1] + v[2] * s.c[2]; pl.push([...v, d + s.h[a]], [-v[0], -v[1], -v[2], s.h[a] - d]); }
  for (const c of s.cuts) { const m = dirToWorld(s, [c[0], c[1], c[2]] as never); pl.push([...m, c[3] + m[0] * s.c[0] + m[1] * s.c[1] + m[2] * s.c[2]]); }
  const id = L.push({ s, pl }) - 1, lo = b.min.map(v => Math.floor(Math.max(v, -120) / CS)), hi = b.max.map(v => Math.floor(Math.min(v, 120) / CS));
  for (let i = lo[0]; i <= hi[0]; i++) for (let j = lo[1]; j <= hi[1]; j++) for (let k = lo[2]; k <= hi[2]; k++) { const q = key(i, j, k), l = H.get(q); if (l) l.push(id); else H.set(q, [id]); }
}
const inside = (p: V3, self?: Solid) => (H.get(key(...p.map(v => Math.floor(v / CS)) as V3)) ?? []).some(id => L[id].s !== self && L[id].pl.every(q => q[0] * p[0] + q[1] * p[1] + q[2] * p[2] <= q[3]));
/** is anything between a and b */
function blocked(a: V3, b: V3, self: Solid): boolean {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], c = a.map(v => Math.floor(v / CS)), e = b.map(v => Math.floor(v / CS)), st = d.map(v => Math.sign(v)), t = d.map((v, i) => (v ? ((st[i] > 0 ? (c[i] + 1) * CS : c[i] * CS) - a[i]) / v : 1e9)), dt = d.map(v => (v ? CS / Math.abs(v) : 1e9));
  for (let n = 0; n < 80; n++) {
    for (const id of H.get(key(c[0], c[1], c[2])) ?? []) { const p = L[id]; if (p.s === self) continue; let u = 0, v = 1; for (const q of p.pl) { const dn = d[0] * q[0] + d[1] * q[1] + d[2] * q[2], g = q[3] - (a[0] * q[0] + a[1] * q[1] + a[2] * q[2]); if (Math.abs(dn) < 1e-9) { if (g < 0) { v = -1; break; } } else if (dn > 0) v = Math.min(v, g / dn); else u = Math.max(u, g / dn); if (u >= v) break; } if (u < v) return true; }
    if (c[0] === e[0] && c[1] === e[1] && c[2] === e[2]) return false; const m = t[0] <= t[1] && t[0] <= t[2] ? 0 : t[1] <= t[2] ? 1 : 2; if (t[m] > 1) return false; c[m] += st[m]; t[m] += dt[m];
  }
  return false;
}
// the standing places: clear at the eye, a floor under it
const V: V3[] = []; for (let x = -103; x <= 103; x += 2.9) for (let z = -103; z <= 103; z += 2.9) for (const f of [Y0, Y0 - PIT]) { const p: V3 = [x + 0.013, f + 5.4, z + 0.017], foot: V3 = [p[0], f - 0.15, p[2]], knee: V3 = [p[0], f + 1.2, p[2]]; if (!inside(p) && inside(foot) && !inside(knee)) V.push(p); }
console.log(V.length, 'standing places,', L.length, 'solids');
const out: { tag: string; key: string; n: number; at: number[]; h: number[] }[] = [], by = new Map<string, number>(); let looked = 0;
for (const { s } of L) {
  if (!/^steel/.test(s.mat) || !WHAT.test(s.tag) || /:(stud|anchor)(:|$)/.test(s.tag) || Math.max(Math.abs(s.c[0]), Math.abs(s.c[2])) > 106) continue; const b = solidAABB(s); if (b.max[1] < Y0 + 0.05 || b.min[1] > Y1) continue;
  if (s.spray && s.spray.hold !== -1 && (s.spray.top ?? 1e9) > Y1 - 0.5 && (s.spray.foot ?? -1e9) < Math.max(Y0 + 0.2, b.min[1] + 0.2)) continue; looked++;
  const [t, m, a] = [0, 1, 2].sort((p, q) => s.h[p] - s.h[q]) /* (a cube too) */, C = [s.basis[a], s.basis[m], s.basis[t]]; let got = 0, at: V3 = s.c, from: V3 = s.c;
  const near = V.map(v => [Math.hypot(v[0] - s.c[0], v[2] - s.c[2]), v] as [number, V3]).filter(q => q[0] < FAR + s.h[a]).sort((p, q) => p[0] - q[0]);
  for (let u = -s.h[a] + Math.min(0.1, s.h[a] * 0.5); u <= s.h[a] && !got; u += Math.max(0.6, s.h[a] / 8)) for (const [e, w] of [[m, 0], [m, 0.8], [m, -0.8]] as [number, number][]) { for (const sd of [1, -1]) for (const f of a === t || m === t ? [2] : [2, 1]) {      // (on the two broad faces, on the two edges)
    const ax = f === 2 ? 2 : 1, off = (f === 2 ? s.h[t] : s.h[m]) + 0.02, p = [0, 1, 2].map(i => s.c[i] + C[0][i] * u + (f === 2 ? s.basis[e][i] * s.h[m] * w : s.basis[t][i] * s.h[t] * w) + C[ax][i] * off * sd) as V3; if (p[1] < Y0 + 0.02 || p[1] > Y1 || inside(p)) continue;
    let tried = 0; for (const [d, v] of near) { if (tried > TRIED) break; const q = [v[0] - p[0], v[1] - p[1], v[2] - p[2]], n = C[ax]; if (sd * (q[0] * n[0] + q[1] * n[1] + q[2] * n[2]) < 0.02 * d) continue; tried++; if (!blocked(p, v, null as never)) { got++; at = p; from = v; break; } } if (got) break; } if (got) break; }
  if (got) { const g = s.tag.split(':').slice(0, 4).join(':').replace(/\d{3,}/g, '#'); by.set(g, (by.get(g) ?? 0) + 1); out.push({ tag: s.tag, key: sprayKey(s), n: got, at: [+(103.583 - at[0]).toFixed(2), +(103.583 - at[2]).toFixed(2), +(at[1] + 302).toFixed(2)], h: s.h.map(v => +v.toFixed(3)), from: [+from[0].toFixed(2), +(from[1] + 302).toFixed(2), +from[2].toFixed(2)], x: +at[0].toFixed(2), z: +at[2].toFixed(2) }); }
}
console.log(looked, 'pieces without a coat looked at,', out.length, 'in view'); for (const [g, n] of [...by].sort((a, b) => b[1] - a[1]).slice(0, 60)) console.log(n, g, out.find(o => o.tag.split(':').slice(0, 4).join(':').replace(/\d{3,}/g, '#') === g)!.at.join(' '));
fs.writeFileSync(process.argv[2], JSON.stringify(out));
