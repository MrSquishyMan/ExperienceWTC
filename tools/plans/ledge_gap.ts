// v2.10.11: the wall columns' concrete against the underside of the ledge under the plaza's stairs (8-AB3-47.3 G-G): plumb lines on a 1/2" grid through
// each casing; the top of the casing, the ledge's soffit over it and what is open between.  On the outer face the concrete stops at the stair's seat.
// usage: npx esbuild tools/plans/ledge_gap.ts --bundle --platform=node --format=esm --outfile=OUT.mjs --loader:.json=json && node OUT.mjs
import { buildSite } from '../../src/scenes/site';
import { solidAABB, type Solid } from '../../src/world/world';
const w = buildSite().world, IN = 1 / 12, COL = [106, 109, 112, 115, 118, 121, 124];
/** the piece of the plumb line at (x, z) inside a solid: [El low, El high] */
function inside(s: Solid, x: number, z: number): [number, number] | null {
  const A = s.basis, d = [x - s.c[0], -s.c[1], z - s.c[2]], P = A.map(a => a[0] * d[0] + a[1] * d[1] + a[2] * d[2]), Q = A.map(a => a[1]);
  let lo = -1e9, hi = 1e9;
  const clip = (n: number[], h: number) => { const a = n[0] * Q[0] + n[1] * Q[1] + n[2] * Q[2], b = h - (n[0] * P[0] + n[1] * P[1] + n[2] * P[2]); if (Math.abs(a) < 1e-9) { if (b < 0) hi = -1e9; } else if (a > 0) hi = Math.min(hi, b / a); else lo = Math.max(lo, b / a); };
  for (let i = 0; i < 3; i++) for (const g of [1, -1]) clip([0, 1, 2].map(j => j === i ? g : 0), s.h[i]);
  for (const c of s.cuts ?? []) clip(c, c[3]);
  return hi > lo + 1e-6 ? [lo + 302, hi + 302] : null;
}
const near = w.solids.filter(s => /colcase|:ledge/.test(s.tag) && !/seat|stud/.test(s.tag)).map(s => ({ s, b: solidAABB(s) }));
let worst = 0;
for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) {
  const X = -80 + 10 * i, F: Record<string, number[]> = {};
  for (let x = X - 1.375; x < X + 1.38; x += .5 * IN) for (let q = 102; q < 105.1; q += .5 * IN) {
    const z = sd * q; let top = -1, sof = 1e9;
    for (const { s, b } of near) { if (x < b.min[0] || x > b.max[0] || z < b.min[2] || z > b.max[2]) continue; const r = inside(s, x, z); if (!r) continue; if (/colcase/.test(s.tag)) top = Math.max(top, r[1]); else if (r[1] < 330) sof = Math.min(sof, r[0]); }
    if (top < 0) continue;
    const face = q > 104.7 ? 'outer' : q < 102.47 ? 'inner' : x < X ? 'west' : 'east';
    (F[face] ??= []).push(sof > 1e8 ? NaN : sof - top); if (sof > 1e8) (F[face + ' (nothing over it) top El'] ??= []).push(top);
  }
  const t = Object.entries(F).map(([k, v]) => { const o = v.filter(isFinite); if (k !== 'outer' && !/noth/.test(k)) worst = Math.max(worst, ...o); return `${k} ${o.length ? `${(Math.min(...o) * (/noth/.test(k) ? 1 : 12)).toFixed(2)} - ${(Math.max(...o) * (/noth/.test(k) ? 1 : 12)).toFixed(2)}` : '-'}${v.length > o.length ? ` (${v.length - o.length} of ${v.length} open above)` : ''}`; });
  console.log(sd < 0 ? COL[i] : 460 - COL[i], t.join(' | '));
}
console.log(`the widest gap on the three inner faces: ${(worst * 12).toFixed(2)}"`);
