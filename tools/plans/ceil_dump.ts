// v2.22.12: everything that lies over, in or under the hung ceilings of B2, B3 and B4, at its true size, for tools/plans/level_ceiling.py and the ceilings' check (tools/plans/ceil_check.py): a piece that stands straight as its box; one that leans, slopes or is
// trimmed in parts of 3" x 3" (a duct's slope: 3/4") seen from above, each as high as the piece is there (site_dump.ts's boxes are too large for the sloping pipes and the tapered ducts: whole openings were cut in the tile for what does not come down to it).
// usage: node <rts.mjs> tools/plans/ceil_dump.ts <out.tsv> [b2 b3 b4]      (tag, x0, El0, z0, x1, El1, z1)
import fs from 'node:fs';
import { buildSite } from '../../src/scenes/site';
import { solidFaces } from '../../src/world/cutgeom';
import { solidAABB } from '../../src/world/world';
import type { V3 } from '../../src/core/math';
const BAND: Record<string, [number, number]> = { b1: [301.5, 309.05], b2: [290.5, 293.9], b3: [280.5, 283.9], b4: [270.5, 273.9] }, want = (process.argv.slice(3).length ? process.argv.slice(3) : ['b2', 'b3', 'b4']).map(k => BAND[k].map(v => v - 302)), w = buildSite({ faces: false }).world, T: string[] = [];
const row = (t: string, m: number[], M: number[]) => T.push([t, m[0].toFixed(4), (m[1] + 302).toFixed(4), m[2].toFixed(4), M[0].toFixed(4), (M[1] + 302).toFixed(4), M[2].toFixed(4)].join('\t'));
const clip = (P: V3[], k: number, v: number, s: number): V3[] => { const o: V3[] = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], da = s * (v - a[k]), db = s * (v - b[k]); if (da >= 0) o.push(a); if ((da > 0 && db < 0) || (da < 0 && db > 0)) { const t = da / (da - db); o.push([0, 1, 2].map(q => a[q] + (b[q] - a[q]) * t) as V3); } } return o; };
for (const s of w.solids) {
  const b = solidAABB(s); if (b.min[0] > 112 || b.max[0] < -112 || b.min[2] > 112 || b.max[2] < -112 || !want.some(([a, c]) => b.max[1] > a && b.min[1] < c)) continue;
  const ax = !s.cuts.length && s.basis.every(v => v.some(q => Math.abs(q) > 0.99999)); if (ax) { row(s.tag, b.min, b.max); continue; }
  const G = /:taper$/.test(s.tag) ? 0.0625 : 0.25, F = solidFaces(s.h, s.cuts).filter(f => f).map(f => f!.poly.map(l => [0, 1, 2].map(k => s.c[k] + s.basis[0][k] * l[0] + s.basis[1][k] * l[1] + s.basis[2][k] * l[2]) as V3));
  for (let i = Math.floor(b.min[0] / G); i * G < b.max[0]; i++) { const X = F.map(p => clip(clip(p, 0, i * G, -1), 0, (i + 1) * G, 1)).filter(p => p.length > 2); if (!X.length) continue;
    for (let j = Math.floor(b.min[2] / G); j * G < b.max[2]; j++) { const Q = X.flatMap(p => clip(clip(p, 2, j * G, -1), 2, (j + 1) * G, 1)); if (Q.length < 3) continue; const m = [0, 1, 2].map(k => Math.min(...Q.map(p => p[k]))), M = [0, 1, 2].map(k => Math.max(...Q.map(p => p[k]))); if (want.some(([a, c]) => M[1] > a && m[1] < c)) row(s.tag, m, M); } }
}
fs.writeFileSync(process.argv[2], T.join('\n')); console.log(T.length, 'pieces');
