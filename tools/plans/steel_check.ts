// Quick steel check (v2.3): the overlap and floating-steel checks of qa/checks.ts on the site alone, overlaps only where a tag matches
// RX (default ":b4:"), every pair printed.  usage: npx esbuild tools/plans/steel_check.ts --bundle --platform=node --format=esm
// --outfile=/tmp/steel_check.mjs --loader:.json=json && RX=':b4:' node /tmp/steel_check.mjs
import { buildSite } from '../../src/scenes/site';
import { lightWorld } from './light_world';
import { World, solidAABB } from '../../src/world/world';
import { worldFaces, polyDepth, obbDepth } from '../../src/world/overlap';
import { yOf } from '../../src/core/units';
type SolidT = World['solids'][number];
type V3 = [number, number, number];
const RX = new RegExp(process.env.RX ?? ':b4:');
const EMBED: [RegExp, RegExp, string][] = [
  [/^arch:b5:/, /^(str:b5:|col:|brace:)/, 'the B5 framing cast in its slab and casings: top flanges 1/2" into the slab, the steel inside its casings, the connections, posts\' caps, hangers and 20-A-2\'s post through the slab (SCA-2, 8-AB4-8, v2.2.13)'],
  [/^str:pit16:anchor/, /^arch:b3:(slab|casing)/, 'the 16 / 17 grating\'s anchors set in the shaft\'s casings and slab edge (v2.6.7)'],
  [/^arch:f2:/, /^(str:f2:|str:f1i:|col:|brace:|strut:|spandrel:)/, 'Floor 2\'s framing cast in its slab, casings, lip and curbs: top flanges 1/2" and more into the slab, the gussets on them, the edge beams\' flanges, the spandrel\'s top flange and splices in the lip, the channels, the backings and the conduit casings at the shafts (8-AB3-47, 2, 17, 18; v2.10.3)'],
  [/^arch:f2:wall:conduit/, /^str:f3:beam:291[78]:/, 'the conduits\' casings on 505 and 1004 run up to Floor 3\'s slab, cast round its 15[40 there (8-AB3-18, v2.11.1)'],
  [/^arch:f1i?:/, /^(str:f1i?:|str:b1:|col:|brace:|strut:|spandrel:)/, 'Floor 1\'s framing and the intermediate level\'s cast in their slab, casings, walls and strips: typical top flanges 1/2" into the slab, the pit\'s 5288s up through it, the band round the spandrel\'s welds and the columns, the backings and the conduit casings round the hangers and the (+18\'-6") joints, the wall columns\' casings round their splices (SCA-11 - 13, 8-AB4-14, 8-AB3-17 / 18, v2.9.3)'],
  [/^arch:f1:colcase/, /^str:f2:conn:842[AB]:stiffener/, 'the stiffeners under girder 842\'s seats at 151 and 309, their lower ends 1/2" - 5/8" into Floor 1\'s column casings, cast round them (v2.10.2)'],
  [/^arch:b1:/, /^(str:b1:|str:b2:|col:|brace:|strut:)/, 'the B1 framing cast in its slab, casings, conduit banks and the band over the wall: typical top flanges 1/2" into the slab, the (+4) beams through it on section V-V\'s angles, the pipe framing at its shaft\'s edges; the band and the banks cast round the braces and the wall\'s struts (SCA-9 / SCA-10, 8-AB1-5, 8-AB4-13, v2.8.3)'],
  [/^arch:b2:/, /^(str:b2:|str:b3:|col:|brace:|strut:)/, 'the B2 framing cast in its slab, casings and the band over the wall: typical top flanges 1/2" - 14" into the slab, the pits\' 30WF108s through their floors, 4" over them (8-AB4-12.2), the beams hung and passing through the pits\' walls, 3120 in its 6" wall (T-T), the pipe framing at its shafts\' edges; the band cast round the braces and the wall\'s struts (SCA-7 / SCA-8, 8-AB1-5, 8-AB4-12, v2.6.5)'],
  [/^arch:b3:/, /^(str:b3:|str:b4:|col:|brace:|strut:corner:)/, 'the B3 framing cast in its slab, casings and the band over the wall: typical top flanges 1" into the slab, the (+4) members through it, 4" over its top (8-AB3-8.1), the connections inside the casings, the pipe framing in its shafts\' edges; the band cast round the braces (SCA-5 / SCA-6, 8-AB1-5, 8-AB4-11, v2.5.9)'],
  [/^(strut|brace|spandrel):.*:weld$/, /^(strut|brace|spandrel):/, 'the exterior wall\'s weld beads run into each other and into the plates where the joints\' edges meet (1-A2-60 .. 66, v2.6.9)'],
  [/^arch:b4:(band|slab)/, /^strut:\d+:F:weld$/, 'the F struts\' welds cast in the concrete over them (8-AB4-10.4 G-G, v2.6.9)'],
  [/^arch:b4:/, /^(str:b4:|str:b5:|col:|brace:|strut:corner:)/, 'the B4 framing\'s connections and the heavy core members (+4) set up into its 15" slab, their bottom flanges in the H-H down-stands; the slab cast tight to the columns and through the perimeter braces and corner channels, the band over the wall (8-AB4-10.1 A-A) round the braces\' plates (SCA-4 / SCA-3, v2.2.21, v2.3.2)'],
  [/^arch:(b5:stair|pit16:(stair|grating)):rod/, /^arch:(b5:stair|pit16:(stair|grating)):bar/, 'the grating\'s cross rods pressed into its bearing bars (v2.2.15)'],
  [/^(arch:(b\d|f1|pit16):(stair|guard)|fdn:guard):(post|rail)/, /^(arch:(b\d|f1|pit16):(stair|guard)|fdn:guard):(post|rail)/, 'the handrails welded into their posts (v2.2.15)'],
  [/^(arch:(b\d|f1|pit16):(stair|guard|ladder)|fdn:(guard|ladder)):anchor/, /^(arch:(b\d|f1i?):|str:b\d:|arch:fdn:|fdn:(curb|slab|condpit))/, 'the stairs\' anchor bolts set in the slab and the wall (v2.2.15)'],
  [/^arch:stair:\w+:anchor/, /^(arch:|fdn:)/, 'Stair 3\'s and J-4\'s anchors set in the slabs\' edges and the B6 slab (v2.9.4)'],
  [/^stair:.*stringer/, /^(stair:|slab:|casing:|b6:)/, 'a stringer seated on the slab edge / framed into its landing (square-cut end)'],
  [/^fdn:elevpit/, /^(col:|fdn:(plate|anchor))/, 'the elevator pit\'s floor cast round 703 / 704 / 803\'s base plates, its walls round their columns (8-AB4-4.1, v2.1.3)'],
  [/^arch:fdn:/, /^(col:|towerB:(wall|corner)|fdn:(plate|grillage|anchor)|brace|strut|spandrel)/, 'foundation steel encased in its concrete (8-AB4-2.1 - 2.3, v2.1.2)'],
  [/^arch:path:tie/, /^arch:path:slab:/, 'the PATH tracks\' ties set in their concrete slab (v2.1.9)'],
  [/^arch:path:slab250/, /^(arch:path:wall|col:|towerB:(wall|corner)|fdn:)/, 'the El 250 slab borne on the walls, round the columns and the perimeter steel (v2.1.11)'],
  [/^arch:path:wall/, /^(arch:path:wall|arch:fdn:(enc|pier|gradebeam)|col:|fdn:(plate|grillage|anchor)|towerB:(wall|corner))/, 'the PATH side\'s walls, their columns\' bases and fireproofing, round the steel (the posts\' base angles, the perimeter\'s girders at the top) and the encasements (v2.1.10)'],
  [/^arch:path:(ballast|floor)/, /^col:/, 'the PATH side\'s fill and floor round the perimeter columns\' inner plates (v2.1.9)'],
  [/^arch:path:ballast/, /^towerB:wall/, 'the braces\' feet (El 240\'-8") in the ballast between the tracks, where the curbs were cut back (v2.1.16)'],
];
const embedded = (a: string, b: string) => EMBED.some(([p, q]) => (p.test(a) && q.test(b)) || (p.test(b) && q.test(a)));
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
    all.forEach((s, i) => { if (bbs[i].min[1] <= yBase || !s.mat.startsWith('steel') || (own && !own[i]) || process.env.ONLY && !/^str:/.test(s.tag)) grounded.add(find(i)); });
    const loose = all.filter((s, i) => s.mat.startsWith('steel') && !grounded.has(find(i)));
    for (const s of loose.slice(0, +(process.env.MAX ?? 120))) console.log('  floating', s.tag, s.c.map(v => v.toFixed(2)).join(','), s.src.slice(0, 140));
    console.log(`floating: ${loose.length}`);
  }
  console.log(`overlaps: ${n}`);
}
