// Bare steel: the faces of the steel that stand outside the concrete (v2.4.4, the B5 concrete review: "protruding beams after encased").
// Each steel face is sampled (its centre, its corners and edge midpoints pulled 1/4" in); a sample is covered when it lies inside a
// concrete solid (or against another steel solid: a contact face).  Reported per solid, with the exposed samples' extents.
// usage: npx esbuild tools/plans/bare_check.ts --bundle --platform=node --format=esm --outfile=/tmp/bare_check.mjs --loader:.json=json
//        STEEL='^str:b5:(beam|conn|chan|19a926)' CONC='^arch:b5:' EL='[242,257]' OUT=/tmp/bare.json node /tmp/bare_check.mjs
import { buildSite } from '../../src/scenes/site';
import { lightWorld } from './light_world';
import { solidAABB, type Solid } from '../../src/world/world';
import { solidFaces } from '../../src/world/cutgeom';
import { yOf } from '../../src/core/units';
import fs from 'node:fs';
type V3 = [number, number, number];
const w = process.env.ONLY ? lightWorld(process.env.ONLY, true) : buildSite().world;      // (v2.23.0: ONLY=B1: the columns and that level alone, seconds)
const SR = new RegExp(process.env.STEEL ?? '^str:b5:(beam|conn|chan)'), CR = new RegExp(process.env.CONC ?? '^arch:b5:(slab|casing|wall|band|poly|box)');
const EL = JSON.parse(process.env.EL ?? '[242,257]') as number[];
const y0 = yOf(EL[0]), y1 = yOf(EL[1]);
const TOL = 1 / 32 / 12, PULL = 0.25 / 12;
const steel = w.solids.filter(s => SR.test(s.tag)).filter(s => { const b = solidAABB(s); return b.max[1] > y0 && b.min[1] < y1; });
const conc = w.solids.filter(s => CR.test(s.tag));
const other = w.solids.filter(s => /^(str:|col:)/.test(s.tag) && !/bolt|stud|shank|head/.test(s.tag));
// a coarse grid over plan for the candidates
const CELL = 4, key = (i: number, k: number) => i * 100003 + k;
function index(list: Solid[]) {
  const g = new Map<number, { s: Solid; b: { min: V3; max: V3 } }[]>();
  for (const s of list) {
    const b = solidAABB(s);
    for (let i = Math.floor(b.min[0] / CELL); i <= Math.floor(b.max[0] / CELL); i++)
      for (let k = Math.floor(b.min[2] / CELL); k <= Math.floor(b.max[2] / CELL); k++) {
        const kk = key(i, k); if (!g.has(kk)) g.set(kk, []); g.get(kk)!.push({ s, b });
      }
  }
  return g;
}
const GC = index(conc), GO = index(other);
function inside(s: Solid, q: V3, tol: number) {
  const d = [q[0] - s.c[0], q[1] - s.c[1], q[2] - s.c[2]];
  const p = [0, 1, 2].map(k => s.basis[k][0] * d[0] + s.basis[k][1] * d[1] + s.basis[k][2] * d[2]);
  for (let k = 0; k < 3; k++) if (Math.abs(p[k]) > s.h[k] + tol) return false;
  for (const c of s.cuts) if (c[0] * p[0] + c[1] * p[1] + c[2] * p[2] > c[3] + tol) return false;
  return true;
}
function covered(q: V3, self: Solid): string | null {
  const kk = key(Math.floor(q[0] / CELL), Math.floor(q[2] / CELL));
  for (const { s, b } of GC.get(kk) ?? []) {
    if (q[0] < b.min[0] - TOL || q[0] > b.max[0] + TOL || q[1] < b.min[1] - TOL || q[1] > b.max[1] + TOL || q[2] < b.min[2] - TOL || q[2] > b.max[2] + TOL) continue;
    if (inside(s, q, TOL)) return 'c';
  }
  for (const { s, b } of GO.get(kk) ?? []) {
    if (s === self) continue;
    if (q[0] < b.min[0] - TOL || q[0] > b.max[0] + TOL || q[1] < b.min[1] - TOL || q[1] > b.max[1] + TOL || q[2] < b.min[2] - TOL || q[2] > b.max[2] + TOL) continue;
    if (inside(s, q, TOL)) return 's';
  }
  return null;
}
const out: { tag: string; src: string; n: number; bare: number; lo: number[]; hi: number[]; pts: number[][] }[] = [];
for (const s of steel) {
  let n = 0, bare = 0; const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; const pts: number[][] = [];
  for (const f of solidFaces(s.h, s.cuts)) {
    if (!f) continue;
    const P = f.poly.map(q => [0, 1, 2].map(k => s.c[k] + s.basis[0][k] * q[0] + s.basis[1][k] * q[1] + s.basis[2][k] * q[2]) as V3);
    const C = [0, 1, 2].map(k => P.reduce((a, p) => a + p[k], 0) / P.length) as V3;
    const pull = (p: V3) => { const d = Math.hypot(C[0] - p[0], C[1] - p[1], C[2] - p[2]); const t = d > PULL ? PULL / d : 0.5; return [0, 1, 2].map(k => p[k] + (C[k] - p[k]) * t) as V3; };
    const S: V3[] = [C];
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; S.push(pull(a), pull([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2])); }
    for (const q of S) {
      if (q[1] < y0 || q[1] > y1) continue;
      n++;
      if (!covered(q, s)) { bare++; for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], q[k]); hi[k] = Math.max(hi[k], q[k]); } if (pts.length < 40) pts.push(q.map(v => +v.toFixed(3))); }
    }
  }
  if (bare) out.push({ tag: s.tag, src: s.src, n, bare, lo: lo.map(v => +v.toFixed(3)), hi: hi.map(v => +v.toFixed(3)), pts });
}
fs.writeFileSync(process.env.OUT ?? '/tmp/bare.json', JSON.stringify(out));
console.log(steel.length, 'steel solids,', conc.length, 'concrete;', out.length, 'with bare samples');
