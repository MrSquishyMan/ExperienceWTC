// Coplanar overlapping faces between two families of solids (v2.5.11): the site check's z-fight test (qa/checks.ts) skips the embedded
// joints (EMBED), but a steel face lying in a concrete face still flickers on screen.  Lists those pairs.
// usage: npx esbuild tools/plans/zfight_scan.ts --bundle --platform=node --format=esm --outfile=/tmp/zfight_scan.mjs --loader:.json=json
//        A='^arch:b3:' B='^(str:b3:|col:)' node /tmp/zfight_scan.mjs
import { buildSite } from '../../src/scenes/site';
import { lightWorld } from './light_world';
import { clipPoly, polyArea } from '../../src/world/cutgeom';
import { worldFaces } from '../../src/world/overlap';
import { insideSolid } from '../../src/world/cull';
import { solidAABB } from '../../src/world/world';
type V3 = [number, number, number];
// VIS=18 (v2.8.6): only the pairs that can be seen: from a point of the shared face some line of sight within 75 degrees of its normal is free for that many inches
// (a face pressed on a third piece, or in a column's hollow, never shows).
const VIS = Number(process.env.VIS ?? 0);
// GAP=0.06 (v2.10.0): also the pairs that are not in one plane but only this many inches apart: at a distance the depth buffer cannot tell them apart either (Floor 1's
// 21WF55s: the flange's underside 0.022" under the slab's soffit).  VIS then looks from the outer of the two faces.
const GAP = Number(process.env.GAP ?? 0) / 12;
// SELF=1 (v2.12.2): the pairs within A too (without it A is only held against what is not A: one floor's steel against itself gives 0 always).
const w = process.env.ONLY ? lightWorld(process.env.ONLY, true) : buildSite().world;   // (v2.11.3: ONLY=F2,F3: the columns and those levels alone, steel and concrete)
const YR = (JSON.parse(process.env.EL ?? '[-9999,9999]') as number[]).map(e => e - 302);   // (EL='[288,296]': the elevations VIS looks at)
const RA = new RegExp(process.env.A ?? '^arch:b3:'), RB = new RegExp(process.env.B ?? '^(str:b3:|col:)');
const faces = new Map<string, { id: number; tag: string; n: V3; poly: V3[]; bb: number[]; a: boolean; d: number }[]>();
for (const so of w.solids) {
  const a = RA.test(so.tag), b = RB.test(so.tag);
  if (!(a || b) || so.dynamic || !so.faces) continue;
  for (const f of worldFaces(so, true)) {
    const d = f.n[0] * f.poly[0][0] + f.n[1] * f.poly[0][1] + f.n[2] * f.poly[0][2];
    const key = `${f.n.map(x => Math.round(x * 2000)).join(',')}|${Math.round(d * 200)}`;
    if (!faces.has(key)) faces.set(key, []);
    const xs = f.poly.map(p => p[0]), ys = f.poly.map(p => p[1]), zs = f.poly.map(p => p[2]);
    faces.get(key)!.push({ id: so.id, tag: so.tag, n: f.n as V3, poly: f.poly as V3[], bb: [Math.min(...xs), Math.min(...ys), Math.min(...zs), Math.max(...xs), Math.max(...ys), Math.max(...zs)], a, d });
  }
}
let n = 0;
const grid = new Map<string, any[]>(), cell = (x: number, z: number) => `${Math.floor(x / 2)},${Math.floor(z / 2)}`;
if (VIS) for (const so of w.solids) {
  if (so.dynamic) continue; const b = solidAABB(so); if (b.max[0] - b.min[0] > 400 || b.max[1] < YR[0] || b.min[1] > YR[1]) continue;
  for (let x = Math.floor(b.min[0] / 2); x <= Math.floor(b.max[0] / 2); x++) for (let z = Math.floor(b.min[2] / 2); z <= Math.floor(b.max[2] / 2); z++) { const k = `${x},${z}`; if (!grid.has(k)) grid.set(k, []); grid.get(k)!.push(so); }
}
const open = (poly: V3[], nn: V3) => {
  const c = poly.reduce((s, v) => [s[0] + v[0] / poly.length, s[1] + v[1] / poly.length, s[2] + v[2] / poly.length], [0, 0, 0]);
  return [c, ...poly.map(v => v.map((q, k) => q * 0.85 + c[k] * 0.15))].some(v => {
    const hit = (d: V3, l: number) => { const p = v.map((q, k) => q + d[k] * l) as V3; return (grid.get(cell(p[0], p[2])) ?? []).some(so => insideSolid(so, p, 0)); };
    if (hit(nn, 1 / 192)) return false;
    const u: V3 = Math.abs(nn[1]) < 0.9 ? [nn[2], 0, -nn[0]] : [1, 0, 0], t: V3 = [nn[1] * u[2] - nn[2] * u[1], nn[2] * u[0] - nn[0] * u[2], nn[0] * u[1] - nn[1] * u[0]];
    for (const tilt of [0, 25, 50, 75]) for (let a = 0; a < (tilt ? 12 : 1); a++) {
      const ct = Math.cos(tilt * Math.PI / 180), st = Math.sin(tilt * Math.PI / 180), ca = Math.cos(a * Math.PI / 6) * st, sa = Math.sin(a * Math.PI / 6) * st, d = nn.map((q, k) => q * ct + u[k] * ca + t[k] * sa) as V3;
      let ok = true; for (let l = 1 / 64; l < VIS / 12 && ok; l += l < 0.25 ? 1 / 48 : 1 / 16) ok = !hit(d, l);
      if (ok) return true;
    }
    return false;
  });
};
type F = { id: number; tag: string; n: V3; poly: V3[]; bb: number[]; a: boolean; d: number };
const groups: { A: F[]; Bs: F[] }[] = [];
if (!GAP) for (const list of faces.values()) { if (process.env.SELF) list.forEach((f, i) => { if (f.a) groups.push({ A: [f], Bs: list.filter((g, j) => j !== i && (!g.a || j > i) && g.id !== f.id) }); }); else groups.push({ A: list.filter(f => f.a), Bs: list.filter(f => !f.a) }); }
else {
  const by = new Map<string, F[]>(); for (const [k, l] of faces) { const n = k.split('|')[0]; by.set(n, (by.get(n) ?? []).concat(l)); }
  for (const l of by.values()) { const Bs = l.filter(f => !f.a).sort((p, q) => p.d - q.d); for (const p of l) if (p.a) { let i = 0, j = Bs.length; while (i < j) { const m = (i + j) >> 1; if (Bs[m].d < p.d - GAP) i = m + 1; else j = m; } const B: F[] = []; for (; i < Bs.length && Bs[i].d <= p.d + GAP; i++) B.push(Bs[i]); if (B.length) groups.push({ A: [p], Bs: B }); } }
}
const tol = Math.max(1e-3, GAP + 1e-4);
for (const { A, Bs } of groups) {
  for (const p of A) for (const q of Bs) {
    if (q.bb[0] > p.bb[3] + tol || p.bb[0] > q.bb[3] + tol || q.bb[1] > p.bb[4] + tol || p.bb[1] > q.bb[4] + tol || q.bb[2] > p.bb[5] + tol || p.bb[2] > q.bb[5] + tol) continue;
    let poly = p.poly;
    for (let e = 0; e < q.poly.length && poly.length >= 3; e++) {
      const P = q.poly[e], Q = q.poly[(e + 1) % q.poly.length], ed: V3 = [Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]];
      const o: V3 = [ed[1] * q.n[2] - ed[2] * q.n[1], ed[2] * q.n[0] - ed[0] * q.n[2], ed[0] * q.n[1] - ed[1] * q.n[0]];
      const l = Math.hypot(...o);
      poly = clipPoly(poly, [o[0] / l, o[1] / l, o[2] / l, (o[0] * P[0] + o[1] * P[1] + o[2] * P[2]) / l - 5e-4]);
    }
    if (poly.length >= 3 && polyArea(poly) > 1e-5 && (!VIS || open(poly.map(v => v.map((c, k) => c + q.n[k] * Math.max(0, q.d - p.d)) as V3), q.n))) {
      n++;
      const c = poly.reduce((s, v) => [s[0] + v[0] / poly.length, s[1] + v[1] / poly.length, s[2] + v[2] / poly.length], [0, 0, 0]);
      console.log(`zfight ${p.tag} | ${q.tag} n ${q.n.map(v => v.toFixed(2)).join(',')} at ${c[0].toFixed(2)},${(c[1] + 302).toFixed(3)},${c[2].toFixed(2)} area ${(polyArea(poly) * 144).toFixed(1)} sq in${GAP ? ` gap ${((q.d - p.d) * 12).toFixed(3)}"` : ''}`);
    }
  }
}
console.log('pairs:', n);
