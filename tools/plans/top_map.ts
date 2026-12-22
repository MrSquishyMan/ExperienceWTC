// Top map (v2.6.9): what is seen looking straight down at a level, 1" a pixel: the highest concrete and the highest steel within the level's band, as two
// Int16 rasters (1/16" over the band's bottom, -1 nothing).  For the casings' tops and joints round the openings (the user, v2.6.9).
// LOW=1: looking straight up instead, the lowest undersides; TAG=regex: only that concrete; COL=1: the .stl raster the columns only.  usage: node /tmp/top_map.mjs b2 279 284.7 /tmp/top_b2   (writes .con and .stl, 2544 x 2544 from x = z = -106)
import { writeFileSync } from 'fs';
import { buildSite } from '../../src/scenes/site';
import { lightWorld } from './light_world';
import { solidAABB, toLocal } from '../../src/world/world';
const w = process.env.ONLY ? lightWorld(process.env.ONLY, true) : buildSite({ faces: false }).world, N = 2544, X0 = -106;
const LOW = !!process.env.LOW;
const args = process.argv.slice(2);
for (let q = 0; q + 3 < args.length; q += 4) {
  const [lv, e0s, e1s, out] = args.slice(q, q + 4), y0 = +e0s - 302, y1 = +e1s - 302;
  const con = new Int16Array(N * N).fill(-1), stl = new Int16Array(N * N).fill(-1);
  for (const s of w.solids) {
    const a = s.tag.startsWith(`arch:${lv}:`) && (!process.env.TAG || new RegExp(process.env.TAG).test(s.tag)) && !/guard|stair|ladder|collar/.test(s.tag), c = !a && (process.env.COL ? /^col:/ : /^(str:(b\d|f1i?|f[2-6]):|col:|strut|brace|arch:(b\d|f1):(slab|band|pad))/).test(s.tag) && !/bolt|stud|anchor/.test(s.tag);
    if (!a && !c) continue;
    const b = solidAABB(s); if (b.max[1] < y0 || b.min[1] > y1) continue;
    const box = !s.cuts.length && [0, 1, 2].every(k => s.basis[k].some(v => Math.abs(Math.abs(v) - 1) < 1e-9)), R = a ? con : stl;
    const i0 = Math.max(0, Math.ceil((b.min[0] - X0) * 12 - 0.5)), i1 = Math.min(N - 1, Math.floor((b.max[0] - X0) * 12 - 0.5)), j0 = Math.max(0, Math.ceil((b.min[2] - X0) * 12 - 0.5)), j1 = Math.min(N - 1, Math.floor((b.max[2] - X0) * 12 - 0.5));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      let top = LOW ? b.min[1] : b.max[1];
      if (!box) {
        const l = toLocal(s, [X0 + (i + 0.5) / 12, s.c[1], X0 + (j + 0.5) / 12]), B = s.basis, d = [B[0][1], B[1][1], B[2][1]]; let lo = -1e9, hi = 1e9, ok = true;
        const pl = (n: number[], c: number) => { const nd = n[0] * d[0] + n[1] * d[1] + n[2] * d[2], r = c - (n[0] * l[0] + n[1] * l[1] + n[2] * l[2]); if (Math.abs(nd) < 1e-9) { if (r < 0) ok = false; } else if (nd > 0) hi = Math.min(hi, r / nd); else lo = Math.max(lo, r / nd); };
        for (let k = 0; k < 3; k++) { const n = [0, 0, 0]; n[k] = 1; pl(n, s.h[k]); n[k] = -1; pl(n, s.h[k]); }
        for (const q of s.cuts) pl([q[0], q[1], q[2]], q[3]);
        if (!ok || lo > hi) continue; top = s.c[1] + (LOW ? lo : hi);
      }
      const v = Math.round((Math.min(Math.max(top, y0), y1) - y0) * 192), o = R[j * N + i]; if (LOW ? o < 0 || v < o : v > o) R[j * N + i] = v;
    }
  }
  writeFileSync(`${out}.con`, Buffer.from(con.buffer)); writeFileSync(`${out}.stl`, Buffer.from(stl.buffer)); console.log(lv, 'done');
}
