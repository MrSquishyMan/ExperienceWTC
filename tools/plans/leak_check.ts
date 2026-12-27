// v2.19.9 (the user's 7: "light leakage through the perimeter wall of Tower 1 into the mechanical room"): is B6 / B5 shut to the outside?  The air of the machine room is filled, in cells of CELL ft, from its middle; what of it
// comes out beyond the perimeter's outer face got there through a hole.  Each hole is followed back to the wall: the cells of the way out where it is narrowest are told, with what stands beside them.  Solids are
// taken with their cuts (a cell is shut when its middle, or a line from it to its neighbour, meets one): a slit thinner than CELL that a line meets is a hole.
//   npx esbuild tools/plans/leak_check.ts --bundle --platform=node --format=esm --outfile=$S/leak.mjs --loader:.json=json && node $S/leak.mjs [cell]
import { buildSite } from '../../src/scenes/site';
import { solidAABB, type Solid } from '../../src/world/world';
import { DUCTS } from '../../src/gen/mep';
DUCTS.hollow = false;   // (a duct is a full block: what goes out through its air is meant to)
const CELL = Number(process.argv[2] ?? 0.25), X0 = -112, X1 = 112, Y0 = -59.9, Y1 = -36.4, Z0 = -112, Z1 = 112, FACE = 106.2;   // (El 242.1 - 265.6, over the wall's top; the perimeter's outer face is at 104)
const w = (buildSite as any)({ faces: false }).world, all: Solid[] = w.solids.filter((s: Solid) => (s.occluder || s.glass) && !/:paint/.test(s.tag)), NX = Math.round((X1 - X0) / CELL), NY = Math.round((Y1 - Y0) / CELL), NZ = Math.round((Z1 - Z0) / CELL);
const G = 2, gx = Math.ceil((X1 - X0) / G), gz = Math.ceil((Z1 - Z0) / G), gy = Math.ceil((Y1 - Y0) / G), grid: number[][] = Array.from({ length: gx * gz * gy }, () => []), cl = (v: number, m: number) => Math.max(0, Math.min(m - 1, v)), bb = all.map(s => solidAABB(s));
bb.forEach((b, k) => { if (b.max[0] < X0 || b.min[0] > X1 || b.max[1] < Y0 || b.min[1] > Y1 || b.max[2] < Z0 || b.min[2] > Z1) return;
  for (let x = cl(Math.floor((b.min[0] - X0) / G), gx); x <= cl(Math.floor((b.max[0] - X0) / G), gx); x++) for (let y = cl(Math.floor((b.min[1] - Y0) / G), gy); y <= cl(Math.floor((b.max[1] - Y0) / G), gy); y++) for (let z = cl(Math.floor((b.min[2] - Z0) / G), gz); z <= cl(Math.floor((b.max[2] - Z0) / G), gz); z++) grid[x + gx * (y + gy * z)].push(k); });
/** does the line from p along axis a, L long (either way), meet a solid */
function meets(px: number, py: number, pz: number, a: number, L: number): boolean {
  const q = [px, py, pz], e = [px, py, pz]; e[a] += L; const lo = [0, 1, 2].map(k => Math.min(q[k], e[k])), hi = [0, 1, 2].map(k => Math.max(q[k], e[k])), c = [Math.floor((px - X0) / G), Math.floor((py - Y0) / G), Math.floor((pz - Z0) / G)], d = [Math.floor((e[0] - X0) / G), Math.floor((e[1] - Y0) / G), Math.floor((e[2] - Z0) / G)];
  for (const C of c.every((v, k) => v === d[k]) ? [c] : [c, d]) {
    if (C[0] < 0 || C[1] < 0 || C[2] < 0 || C[0] >= gx || C[1] >= gy || C[2] >= gz) continue;
    for (const k of grid[C[0] + gx * (C[1] + gy * C[2])]) {
      const b = bb[k]; if (b.max[0] < lo[0] || b.min[0] > hi[0] || b.max[1] < lo[1] || b.min[1] > hi[1] || b.max[2] < lo[2] || b.min[2] > hi[2]) continue;
      const s = all[k], B = s.basis, o = [px - s.c[0], py - s.c[1], pz - s.c[2]]; let t0 = 0, t1 = 1, ok = true;
      const side = (n: number, v: number, lim: number) => { if (Math.abs(v) < 1e-9) { if (n > lim) ok = false; } else { const t = (lim - n) / v; if (v > 0) t1 = Math.min(t1, t); else t0 = Math.max(t0, t); } };
      const p = [0, 1, 2].map(j => o[0] * B[j][0] + o[1] * B[j][1] + o[2] * B[j][2]), v = [0, 1, 2].map(j => B[j][a] * L);
      for (let j = 0; j < 3 && ok; j++) { side(p[j], v[j], s.h[j]); side(-p[j], -v[j], s.h[j]); }
      for (const u of s.cuts as any[]) { if (!ok || t0 > t1) break; const n = u.n ?? u, D = u.d ?? u[3]; side(p[0] * n[0] + p[1] * n[1] + p[2] * n[2], v[0] * n[0] + v[1] * n[1] + v[2] * n[2], D); }
      if (ok && t0 <= t1) return true;
    }
  }
  return false;
}
// `see`: each face of the perimeter, straight through it (from 99.5 ft to 106.2 ft out), every STEP ft: where nothing stands in the way, in patches
if (process.argv.includes('see')) {
  const D = 1 / 12, U0 = -103, V0 = -59.9, nu = Math.round(206 / D), nv = Math.round(23.4 / D);
  for (const [name, ax, sg] of [['north', 2, -1], ['south', 2, 1], ['west', 0, -1], ['east', 0, 1]] as [string, number, number][]) {
    const open = new Uint8Array(nu * nv); let n = 0;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u = U0 + (i + 0.5) * D, v = V0 + (j + 0.5) * D; let hit = false; for (let r = 99.5; r < 106.2 && !hit; r += 1.9) hit = ax === 2 ? meets(u, v, sg * r, 2, sg * 1.9) : meets(sg * r, v, u, 0, sg * 1.9); if (!hit) { open[i + nu * j] = 1; n++; } }
    console.log(`${name}: ${(n * D * D).toFixed(2)} sq ft open`);
    for (let s = 0; s < open.length; s++) { if (open[s] !== 1) continue; const Q = [s]; open[s] = 2; let i0 = 1e9, i1 = 0, j0 = 1e9, j1 = 0, m = 0; while (Q.length) { const c = Q.pop()!, i = c % nu, j = (c - i) / nu; m++; i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nu || b >= nv) continue; const q = a + nu * b; if (open[q] === 1) { open[q] = 2; Q.push(q); } } }
      if (m >= 3) console.log(`   ${ax === 2 ? 'x' : 'z'} ${(U0 + i0 * D).toFixed(2)} to ${(U0 + (i1 + 1) * D).toFixed(2)}, El ${(302 + V0 + j0 * D).toFixed(2)} to ${(302 + V0 + (j1 + 1) * D).toFixed(2)}: ${m} sq in`); }
  }
  // and B4's floor, from under it (El 261.9) to over it (264.3), the framing and the ducts in it as they stand: where the machine room looks up into the light
  const M = Math.round(2 * 105.4 / D), up = new Uint8Array(M * M); let n = 0;
  for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) { const x = -105.4 + (i + 0.5) * D, z = -105.4 + (j + 0.5) * D; if (!meets(x, -40.1, z, 1, 1.2) && !meets(x, -38.9, z, 1, 1.2)) { up[i + M * j] = 1; n++; } }
  console.log(`B4's floor: ${(n * D * D).toFixed(1)} sq ft open`);
  for (let s = 0; s < up.length; s++) { if (up[s] !== 1) continue; const Q = [s]; up[s] = 2; let i0 = 1e9, i1 = 0, j0 = 1e9, j1 = 0, m = 0; while (Q.length) { const c = Q.pop()!, i = c % M, j = (c - i) / M; m++; i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= M || b >= M) continue; const q = a + M * b; if (up[q] === 1) { up[q] = 2; Q.push(q); } } }
    if (m >= 6) console.log(`   x ${(-105.4 + i0 * D).toFixed(2)} to ${(-105.4 + (i1 + 1) * D).toFixed(2)}, z ${(-105.4 + j0 * D).toFixed(2)} to ${(-105.4 + (j1 + 1) * D).toFixed(2)}: ${(m * D * D).toFixed(2)} sq ft`); }
  process.exit(0);
}
const N = NX * NY * NZ, id = (x: number, y: number, z: number) => x + NX * (y + NY * z), from = new Int32Array(N).fill(-1), at = (c: number) => { const x = c % NX, y = Math.floor(c / NX) % NY, z = Math.floor(c / NX / NY); return [X0 + (x + 0.5) * CELL, Y0 + (y + 0.5) * CELL, Z0 + (z + 0.5) * CELL]; };
const ix = (v: number, o: number) => Math.floor((v - o) / CELL), S0 = [[-60, -57, 20], [60, -57, -40], [0, -57, -70]].map(p => id(ix(p[0], X0), ix(p[1], Y0), ix(p[2], Z0))), Q = new Int32Array(N); let head = 0, tail = 0, inside = 0; for (const s of S0) { from[s] = s; Q[tail++] = s; }
const out = (p: number[]) => Math.max(Math.abs(p[0]), Math.abs(p[2])) > FACE, OUT: number[] = [], STEP = [1, -1, NX, -NX, NX * NY, -NX * NY];
while (head < tail) {
  const c = Q[head++], x = c % NX, y = Math.floor(c / NX) % NY, z = Math.floor(c / NX / NY), p = at(c); if (out(p)) { OUT.push(c); continue; } inside++;   // (it goes no further outside)
  for (let k = 0; k < 6; k++) { const a = k >> 1, s = k & 1 ? -1 : 1, n = [x, y, z]; n[a] += s; if (n[0] < 0 || n[1] < 0 || n[2] < 0 || n[0] >= NX || n[1] >= NY || n[2] >= NZ) continue; const q = c + STEP[k]; if (from[q] >= 0 || meets(p[0], p[1], p[2], a, s * CELL)) continue; from[q] = c; Q[tail++] = q; }
}
console.log(`${(inside * CELL ** 3).toFixed(0)} cu ft of air within; ${OUT.length} cells reached beyond the perimeter`);
// each way out, followed back into the room: where it is narrowest between the wall's outer and inner face, and what stands there
const holes = new Map<string, { n: number; p: number[]; way: string }>(), told = new Map<number, string>();
const tight = (q: number[]) => { let n = 0; for (let a = 0; a < 3; a++) for (const s of [1, -1]) { let d = 0.0625; while (d < 1 && !meets(q[0], q[1], q[2], a, s * d)) d += 0.0625; n += d < 1 ? d * 0.2 : 1; } return n; };
for (const o of OUT) {
  let c = o; const mine: number[] = []; let k = '';
  while (true) { const t = told.get(c); if (t !== undefined) { k = t; break; } const q = at(c); if (Math.max(Math.abs(q[0]), Math.abs(q[2])) < 99.5 || from[c] === c) break; mine.push(c); c = from[c]; }   // (a way that joins one already told is that one's)
  if (!k) { let best = 1e9, p = at(o); const W = mine.map(at).filter(q => Math.max(Math.abs(q[0]), Math.abs(q[2])) < 105); for (const q of W) { const n = tight(q); if (n < best) { best = n; p = q; } } k = p.map(v => Math.round(v / 1.5)).join(); if (!holes.has(k)) holes.set(k, { n: 0, p, way: W.filter((_, j) => j % 4 === 0).slice(0, 8).map(q => q.map(v => v.toFixed(1)).join('/')).join(' ') }); }
  holes.get(k)!.n++; for (const m of mine) told.set(m, k);
}
console.log(holes.size, 'holes');
for (const { n, p, way } of [...holes.values()].sort((a, b) => b.n - a.n).slice(0, 90)) {
  const beside = new Set<string>(); all.forEach((s, k) => { const b = bb[k]; if ([0, 1, 2].every(j => b.min[j] < p[j] + 0.35 && b.max[j] > p[j] - 0.35)) beside.add(s.tag.split(':').slice(0, 3).join(':') + (/^arch|^col/.test(s.tag) ? '' : '')); });
  // how wide it is there, along each axis (inches): from what stands on one side to the other
  const wide = [0, 1, 2].map(a => { const free = (s: number) => { let lo = 0, hi = 4; if (!meets(p[0], p[1], p[2], a, s * 1.9) ) return 1.9; hi = 1.9; for (let k = 0; k < 12; k++) { const m = (lo + hi) / 2; if (meets(p[0], p[1], p[2], a, s * m)) hi = m; else lo = m; } return lo; }; return ((free(1) + free(-1)) * 12).toFixed(1); });
  console.log(`${String(n).padStart(6)}  ${wide.join(' x ').padEnd(20)}  x ${p[0].toFixed(2)}  El ${(p[1] + 302).toFixed(2)}  z ${p[2].toFixed(2)}   ${[...beside].slice(0, 8).join(' ')}${process.argv[3] ? `   | ${way}` : ''}`);
}
