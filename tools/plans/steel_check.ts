// Quick steel check (v2.3): the overlap and floating-steel checks of qa/checks.ts on the site alone, overlaps only where a tag matches
// RX (default ":b4:"), every pair printed.  usage: npx esbuild tools/plans/steel_check.ts --bundle --platform=node --format=esm
// --outfile=/tmp/steel_check.mjs --loader:.json=json && RX=':b4:' node /tmp/steel_check.mjs
import { buildSite } from '../../src/scenes/site';
import { lightWorld } from './light_world';
import { World, solidAABB } from '../../src/world/world';
import { worldFaces, polyDepth, obbDepth } from '../../src/world/overlap';
import { embedded } from '../../qa/embed';
import { yOf } from '../../src/core/units';
type SolidT = World['solids'][number];
type V3 = [number, number, number];
const RX = new RegExp(process.env.RX ?? ':b4:');
// (v2.11.1: ONLY=F4,F5: Tower A's columns and those levels' steel alone, a few seconds; what stands on a column or ends on one is held; with CONC=1 their concrete too)
const w = process.env.ONLY ? lightWorld(process.env.ONLY, !!process.env.CONC) : buildSite({ faces: false }).world; const name = 'site';
/** every pair of boxes within tol of each other, by 6 ft cells in plan (v2.6.4: the sweep along x alone had grown to minutes) */
type BB = { min: V3; max: V3 };
function pairs(bb: BB[], tol: number, f: (i: number, j: number) => void) {
  const C = 6, cells = new Map<string, number[]>(), big: number[] = [], c = (v: number) => Math.floor(v / C);
  bb.forEach((b, i) => {
    if ((b.max[0] - b.min[0]) * (b.max[2] - b.min[2]) > 60 * C * C) { big.push(i); return; }
    for (let x = c(b.min[0] - tol); x <= c(b.max[0] + tol); x++) for (let z = c(b.min[2] - tol); z <= c(b.max[2] + tol); z++) { const k = x + ',' + z, l = cells.get(k); if (l) l.push(i); else cells.set(k, [i]); }
  });
  const near = (a: BB, b: BB) => a.min[0] <= b.max[0] + tol && b.min[0] <= a.max[0] + tol && a.min[1] <= b.max[1] + tol && b.min[1] <= a.max[1] + tol && a.min[2] <= b.max[2] + tol && b.min[2] <= a.max[2] + tol;
  for (const [k, l] of cells) {
    const [x, z] = k.split(',').map(Number); l.sort((i, j) => bb[i].min[1] - bb[j].min[1]);
    for (let q = 0; q < l.length; q++) for (let r = q + 1; r < l.length; r++) {
      const a = bb[l[q]], b = bb[l[r]]; if (b.min[1] > a.max[1] + tol) break;
      if (near(a, b) && x === Math.max(c(a.min[0] - tol), c(b.min[0] - tol)) && z === Math.max(c(a.min[2] - tol), c(b.min[2] - tol))) f(l[q], l[r]);
    }
  }
  const isBig = new Set(big);
  for (const i of big) bb.forEach((b, j) => { if (j !== i && !(isBig.has(j) && j < i) && near(bb[i], b)) f(i, j); });
}
{
  // overlaps: no two static occluders share volume (they may touch), except the listed embedded joints
  let worst = 0, pair = '', n = 0;
  const st = w.solids.filter(s => !s.dynamic && (s.occluder || s.glass));
  const bb = st.map(solidAABB);
  if (process.env.PART !== 'float') pairs(bb, 0, (i, j) => {          // (v2.8.2: PART=overlap / float: the two halves side by side)
    const a = bb[i], b = bb[j];
    if (!(Math.min(a.max[0], b.max[0]) - Math.max(a.min[0], b.min[0]) > 1e-4 && Math.min(a.max[1], b.max[1]) - Math.max(a.min[1], b.min[1]) > 1e-4 && Math.min(a.max[2], b.max[2]) - Math.max(a.min[2], b.min[2]) > 1e-4)) return;
    if (!(RX.test(st[i].tag) || RX.test(st[j].tag)) || embedded(st[i].tag, st[j].tag)) return;
    const dpt = st[i].cuts.length || st[j].cuts.length ? polyDepth(st[i], st[j]) : obbDepth(st[i], st[j]);
    if (dpt > 1e-3) { n++; console.log('  overlap', st[i].tag, st[i].c.map(v => v.toFixed(1)).join(','), '|', st[j].tag, st[j].c.map(v => v.toFixed(1)).join(','), (dpt * 12).toFixed(2) + '"', process.env.SRC ? `\n      ${(st[i].src ?? '').slice(0, 130)}\n      ${(st[j].src ?? '').slice(0, 130)}` : ''); }
  });
  // v2.0.32: no floating steel.  Every steel piece must reach the ground (a solid whose bottom is at or under El 243: column bases,
  // the slurry wall, the terrain) or a non-steel solid, through pieces that touch it (within 1/32").  A piece hanging in the air is a
  // piece built in the wrong place.  (Only the site; contact by separating axes over every face normal and edge pair, full minimum.)
  if (name === 'site' && process.env.PART !== 'overlap') {
    const TOL = +(process.env.TOL ?? 1 / 32) / 12,   // (v2.11.1: TOL=0.8 for steel without its connections: the gaps the bolts and angles bridge)
       all = w.solids.filter(s => !s.dynamic && (s.occluder || s.glass));
    const bbs = all.map(solidAABB), par = all.map((_, i) => i);
    const find = (i: number): number => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
    const uni = (i: number, j: number) => { const a = find(i), b = find(j); if (a !== b) par[a] = b; };
    const isAxis = (s: SolidT) => !s.cuts.length && Math.abs(s.basis[0][0]) > 1 - 1e-9 && Math.abs(s.basis[1][1]) > 1 - 1e-9;
    // (v2.8.2: each solid's faces, corners and edge directions worked out once)
    const memo = new Map<SolidT, [ReturnType<typeof worldFaces>, V3[], V3[]]>();
    const ed = (fs: { poly: V3[] }[]) => { const d: V3[] = []; for (const f of fs) for (let i = 0; i < f.poly.length; i++) { const p0 = f.poly[i], q = f.poly[(i + 1) % f.poly.length], v: V3 = [q[0] - p0[0], q[1] - p0[1], q[2] - p0[2]], l = Math.hypot(...v); if (l > 1e-9) d.push([v[0] / l, v[1] / l, v[2] / l]); } return d; };
    const shape = (s: SolidT) => { let q = memo.get(s); if (!q) { const f = worldFaces(s, false); q = [f, f.flatMap(g => g.poly), ed(f)]; memo.set(s, q); } return q; };
    const contact = (a: SolidT, b: SolidT): boolean => {
      if (isAxis(a) && isAxis(b)) return true;   // their boxes touch: the AABB test below was exact
      const [fa, va, ea] = shape(a), [fb, vb, eb] = shape(b);
      const axes: V3[] = [...fa.map(f => f.n), ...fb.map(f => f.n)];
      for (const u of ea) for (const v of eb) { const c: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...c); if (l > 1e-6) axes.push([c[0] / l, c[1] / l, c[2] / l]); }
      for (const n of axes) {
        let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
        for (const q of va) { const d = q[0] * n[0] + q[1] * n[1] + q[2] * n[2]; if (d < a0) a0 = d; if (d > a1) a1 = d; }
        for (const q of vb) { const d = q[0] * n[0] + q[1] * n[1] + q[2] * n[2]; if (d < b0) b0 = d; if (d > b1) b1 = d; }
        if (Math.min(a1, b1) - Math.max(a0, b0) < -TOL) return false;
      }
      return true;
    };
    // (v2.8.2: FAST=1 takes what the pattern does not name as standing, checked in full by qa/run.py: only its own pieces' contacts are worked out)
    const own = process.env.FAST ? all.map(s => RX.test(s.tag)) : null;
    pairs(bbs, TOL, (i, j) => { if (own && !own[i] && !own[j]) return; if (find(i) !== find(j) && contact(all[i], all[j])) uni(i, j); });
    const yBase = yOf(243), grounded = new Set<number>();
    all.forEach((s, i) => { if (bbs[i].min[1] <= yBase || !s.mat.startsWith('steel') || (own && !own[i]) || process.env.ONLY && !/^(str:|arch:stair:)/.test(s.tag)) grounded.add(find(i)); });
    const loose = all.filter((s, i) => s.mat.startsWith('steel') && !grounded.has(find(i)));
    for (const s of loose.slice(0, +(process.env.MAX ?? 120))) console.log('  floating', s.tag, s.c.map(v => v.toFixed(2)).join(','), s.src.slice(0, 140));
    console.log(`floating: ${loose.length}`);
  }
  console.log(`overlaps: ${n}`);
}
