// v2.20.3 (the user, 2026-12-28: "in shafts and stairs, make sure the encasements are flush with the walls. if they sit proud into the shaft slightly thats fine too, but they dont need to be inset at all"; RULES 174):
// finds every shaft and stair of B6, B5, B4, B3 and B2 (closed spaces in plan whose floor or roof is open) and measures from its middle outward, inch by inch of height, what stands back from the wall's face at each floor.
// usage: npx esbuild tools/plans/shaft_flush.ts --bundle --platform=node --format=esm --outfile=<tmp>/flush.mjs --loader:.json=json ; [OUT=<json>] node --max-old-space-size=8192 <tmp>/flush.mjs
import { buildSite } from '../../src/scenes/site';
import { solidAABB, dirToWorld, type Solid } from '../../src/world/world';
import fs from 'node:fs';
const CS = 3, C = 0.25, R = 104, n = Math.round(2 * R / C), H = new Map<number, number[]>(), key = (i: number, j: number, k: number) => ((i + 64) * 256 + j + 64) * 256 + k + 64;
interface P { s: Solid; pl: number[][] } const L: P[] = [];
for (const s of buildSite({ faces: false }).world.solids) {
  if (!/^(arch:(b\dw|b[1-5]:|door|pit|fdn|flush)|col:|str:|brace:|strut:|elev:fe50:(door|frame|header|fascia|panel|curb|saddle))/.test(s.tag)) continue;
  const b = solidAABB(s); if (b.max[1] < 240 - 302 || b.min[1] > 296 - 302 || b.min[0] > 108 || b.max[0] < -108 || b.min[2] > 108 || b.max[2] < -108) continue;
  const pl: number[][] = []; for (let a = 0; a < 3; a++) { const v = s.basis[a], d = v[0] * s.c[0] + v[1] * s.c[1] + v[2] * s.c[2]; pl.push([...v, d + s.h[a]], [-v[0], -v[1], -v[2], s.h[a] - d]); }
  for (const c of s.cuts) { const m = dirToWorld(s, [c[0], c[1], c[2]] as never); pl.push([...m, c[3] + m[0] * s.c[0] + m[1] * s.c[1] + m[2] * s.c[2]]); }
  const id = L.push({ s, pl }) - 1, lo = b.min.map(v => Math.floor(Math.max(v, -117) / CS)), hi = b.max.map(v => Math.floor(Math.min(v, 117) / CS));
  for (let i = lo[0]; i <= hi[0]; i++) for (let j = lo[1]; j <= hi[1]; j++) for (let k = lo[2]; k <= hi[2]; k++) { const q = key(i, j, k), l = H.get(q); if (l) l.push(id); else H.set(q, [id]); }
}
/** from o along x or z (a) by sign g: how far to the first thing within `most` ft; -1: it starts inside something */
function ray(o: number[], a: number, g: number, most: number): [number, P | null] {
  let best = most, who: P | null = null; const c = o.map(v => Math.floor(v / CS));
  for (let t = 0; t <= Math.ceil(most / CS) + 1; t++) {
    for (const id of H.get(key(c[0], c[1], c[2])) ?? []) { const p = L[id]; let u = -1e9, v = best; for (const q of p.pl) { const dn = g * q[a], e = q[3] - (o[0] * q[0] + o[1] * q[1] + o[2] * q[2]); if (Math.abs(dn) < 1e-9) { if (e <= 1e-6) { v = -1e9; break; } } else if (dn > 0) v = Math.min(v, e / dn); else u = Math.max(u, e / dn); if (u >= v) break; }
      if (u < v && v > 1e-6) { if (u < 1e-6) return [-1, p]; if (u < best) { best = u; who = p; } } }
    c[a] += g; if ((g > 0 ? c[a] * CS - o[a] : o[a] - (c[a] + 1) * CS) > best) break;
  }
  return [best, who];
}
const at = (i: number) => -R + (i + 0.5) * C + 0.0137, out: Record<string, unknown>[] = [];
// (a storey's height to look at its walls; the floors under and over it: from where to where, and the height at which one sees whether it is open)
for (const [name, eye, bands] of ([['B6', 246.2, [[250, 254.6, 253]]], ['B5', 257.7, [[250, 254.6, 253], [260.4, 264.1, 263.4]]], ['B4', 268.3, [[260.4, 264.1, 263.4], [270.8, 273.95, 273.7]]], ['B3', 278.3, [[270.8, 274.1, 273.8], [280.8, 283.95, 283.8]]], ['B2', 288.3, [[280.8, 284.1, 283.8], [290.8, 293.95, 293.8]]]] as [string, number, number[][]][]).filter(q => !process.env.LEVEL || process.env.LEVEL.split(',').includes(q[0]))) {
  const free = new Uint8Array(n * n), wall = [new Float32Array(n * n), new Float32Array(n * n)], id = new Int32Array(n * n).fill(-1);
  for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const o = [at(i), eye - 302, at(k)]; for (const a of [0, 1]) { const [d] = ray(o, a * 2, 1, C); wall[a][i * n + k] = d; if (d >= 0) free[i * n + k] = 1; } }
  let rooms = 0;
  for (let q0 = 0; q0 < n * n; q0++) {
    if (!free[q0] || id[q0] >= 0) continue; const cells = [q0]; id[q0] = q0;
    for (let h = 0; h < cells.length; h++) { const q = cells[h], i = Math.floor(q / n), k = q % n; for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i1 = i + di, k1 = k + dk; if (i1 < 0 || k1 < 0 || i1 >= n || k1 >= n) continue; const p = i1 * n + k1; if (!free[p] || id[p] >= 0) continue; const e = di + dk > 0 ? q : p; if (wall[di ? 0 : 1][e] < C) continue; id[p] = q0; cells.push(p); } }
    const area = cells.length * C * C; if (area < 0.7 || area > 900) continue;
    for (const [y0, y1, slab] of bands) {
      const open = cells.filter(q => ray([at(Math.floor(q / n)), slab - 302, at(q % n)], 0, 1, 0.01)[0] >= 0).length / cells.length; if (open < 0.25) continue; rooms++;
      const T = new Map<string, { u: number[]; y: number[]; by: number; what: string }>();
      for (const q of cells) { const i = Math.floor(q / n), k = q % n, o = [at(i), eye - 302, at(k)];
        for (const a of [0, 2]) for (const g of [1, -1]) { const [d, w] = ray(o, a, g, C); if (!w || d < 0 || /^arch:door|^elev/.test(w.s.tag)) continue;
          for (let y = y0; y <= y1; y += 1 / 12) { const [e, p] = ray([o[0], y - 302 + 0.004, o[2]], a, g, d + 1.2), by = e - d; if (e < 0 || by < 0.011) continue;
            const u = o[2 - a], t = `${a ? 'z' : 'x'}${g > 0 ? '+' : '-'} ${(o[a] + g * d).toFixed(3)} | ${p ? p.s.tag.replace(/:\d+/g, ':#') : 'open'}`, m = T.get(t); if (m) { m.u[0] = Math.min(m.u[0], u); m.u[1] = Math.max(m.u[1], u); m.y[0] = Math.min(m.y[0], y); m.y[1] = Math.max(m.y[1], y); m.by = Math.max(m.by, by); } else T.set(t, { u: [u, u], y: [y, y], by, what: w.s.src }); } } }
      const xs = cells.map(q => at(Math.floor(q / n))), zs = cells.map(q => at(q % n)), box = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
      const found = [...T].filter(([, v]) => v.u[1] - v.u[0] > 0.2);
      console.log(`${name} ${found.length ? 'BACK' : 'ok  '} ${area.toFixed(0)} sq ft, x ${box[0].toFixed(1)} .. ${box[1].toFixed(1)}, z ${box[2].toFixed(1)} .. ${box[3].toFixed(1)}, floor at ${slab} open ${(open * 100).toFixed(0)}%`);
      for (const [t, v] of found.sort((p, q) => q[1].by - p[1].by)) { console.log(`       ${t}: back ${(v.by * 12).toFixed(2)}", ${v.u.map(x => x.toFixed(2)).join(' .. ')}, El ${v.y.map(x => x.toFixed(2)).join(' - ')} | ${v.what.split(':')[0].slice(0, 60)}`); out.push({ name, slab, box, t, ...v }); }
    }
  }
  console.log(`${name}: ${rooms} shafts and stairs`);
}
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(out));
