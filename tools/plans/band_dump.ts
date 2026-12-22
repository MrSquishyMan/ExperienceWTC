// What of the built site passes through a horizontal band (a slab, a fill): each solid's exact footprint inside the band (its faces
// clipped to y0 <= y <= y1, then their plan bounding box), for the concrete tools to cut round.  Unlike dump_solids.ts (whole-solid
// boxes), a brace crossing the band diagonally gives only the small piece that is in it.
// usage: npx esbuild tools/plans/band_dump.ts --bundle --platform=node --format=esm --outfile=/tmp/band_dump.mjs --loader:.json=json
//        Q='[[x0, z0, x1, z1, el0, el1, "name", "tagregex"], ...]' OUT=/tmp/band.json node /tmp/band_dump.mjs
import { buildSite } from '../../src/scenes/site';
import { lightWorld } from './light_world';
import { solidAABB } from '../../src/world/world';
import { solidFaces, clipPoly } from '../../src/world/cutgeom';
import { yOf } from '../../src/core/units';
import fs from 'node:fs';
type V3 = [number, number, number];
const w = process.env.ONLY ? lightWorld(process.env.ONLY, !!process.env.CONC) : buildSite({ faces: false }).world;   // (v2.11.3: ONLY=F3,F4: the columns and those levels' steel alone, a few seconds; CONC=1: their concrete too)
const Q = JSON.parse(process.env.Q!) as [number, number, number, number, number, number, string, string][];
const out: Record<string, { tag: string; lo: number[]; hi: number[] }[]> = {};
for (const [x0, z0, x1, z1, e0, e1, name, rx] of Q) {
  const y0 = yOf(e0), y1 = yOf(e1), R = new RegExp(rx), list: { tag: string; lo: number[]; hi: number[] }[] = [];
  for (const s of w.solids) {
    if (!R.test(s.tag)) continue;
    const b = solidAABB(s);
    if (b.max[0] <= x0 || b.min[0] >= x1 || b.max[2] <= z0 || b.min[2] >= z1 || b.max[1] <= y0 + 1e-6 || b.min[1] >= y1 - 1e-6) continue;
    let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (const f of solidFaces(s.h, s.cuts)) {
      if (!f) continue;
      let p: V3[] = f.poly.map(q => [0, 1, 2].map(k => s.c[k] + s.basis[0][k] * q[0] + s.basis[1][k] * q[1] + s.basis[2][k] * q[2]) as V3);
      p = clipPoly(p, [0, -1, 0, -y0]); p = clipPoly(p, [0, 1, 0, y1]);       // keep y >= y0 and y <= y1 (clipPoly keeps n.p <= d)
      for (const q of p) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], q[k]); hi[k] = Math.max(hi[k], q[k]); }
    }
    if (hi[0] - lo[0] < 1e-6 || hi[2] - lo[2] < 1e-6 || hi[1] - lo[1] < 1e-6) continue;
    if (hi[0] <= x0 || lo[0] >= x1 || hi[2] <= z0 || lo[2] >= z1) continue;
    list.push({ tag: s.tag, lo, hi });
  }
  out[name] = list;
}
fs.writeFileSync(process.env.OUT ?? '/tmp/band.json', JSON.stringify(out));
