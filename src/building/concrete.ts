// TOWER A — a framed level's concrete (v2.2.13, B5 first): the slab over the framing and the beams' casings, from the concrete
// plan registered on the columns and read bay by bay (tools/plans/b5_concrete.py -> data/tower_a/b5_concrete.json).
// The slabs and casings are the structure's concrete (tags `arch:`, told apart by src/world/layers.ts CONCRETE, RULES 77); curbs, walls, ramps architectural: hiding it shows the steel, which stays built inside (embedded joints in the checks).
//   slab: 4 1/2" (SCA-2 note 1), its top 4" over the tops of the beams that carry it (+13'-6" main; the plenum roofs +12'-6", +11'-0",
//         +10'-6", +8'-6", +7'-6"), its underside 1/2" under them (RULES 62); cut round every column and the steel passing through it;
//         the crossed bays left open
//   casings (8-AB4-8.1 / 8.2): 2" round the steel, 1'-0" wide at least, up to the slab's underside, or 2" over the steel where the
//         slab is not over it (or the beam does not carry it); each stops at the face of a deeper casing it meets at its height
// v2.2.14 (the user's review): the bays' levels by the beams along most of their edge (and A-A-9's roof outlines); the strips read
//   along their axis (no stair-stepped edges); every edge on its true face; the step walls between the slabs, A-A-9's iron stairs and
//   "STEP UP" steps; the part plan's slab at +9'-0" over the +8'-10" steel by 803; no slab in the NW corner (docs/readings/b5_concrete.md)
// 20-A-73's note on SCA-2: "remove concrete for welding 5 x 5 PLs to undersides of S beams, provide a soffit clip each side of PL and
// restore concrete": the posts' cap plates sit in the casing's soffit with a clip each side (L 2 x 2 x 1/4 x 0'-5": ASSUMED, no size).
import { yOf } from '../core/units';
import { type World, solidAABB } from '../world/world';
import { solidFaces } from '../world/cutgeom';
import b5 from '../../data/tower_a/b5_concrete.json';
import b4 from '../../data/tower_a/b4_concrete.json';
import b3 from '../../data/tower_a/b3_concrete.json';
import b2 from '../../data/tower_a/b2_concrete.json';
import b1 from '../../data/tower_a/b1_concrete.json';
import f1 from '../../data/tower_a/f1_concrete.json';
import f1i from '../../data/tower_a/f1i_concrete.json';
import f2 from '../../data/tower_a/f2_concrete.json';
import f3 from '../../data/tower_a/f3_concrete.json';
import f4 from '../../data/tower_a/f4_concrete.json';
import f5 from '../../data/tower_a/f5_concrete.json';
import f6 from '../../data/tower_a/f6_concrete.json';
import f7 from '../../data/tower_a/f7_concrete.json';
import f8 from '../../data/tower_a/f8_concrete.json';
import f9 from '../../data/tower_a/f9_concrete.json';
import { buildDeck, type Deck } from './deck';
import b5f from '../../data/tower_a/b5_framing.json';
import { buildIronStair, type IronStair } from './iron_stair';
import { stud, type Stud } from './framing';
import { polyPlate, clip2, type P2 } from '../gen/plate';
import { buildGuard, fitGuards, openGuards, type Guard } from './guard_rail';
import { ductLines } from './b6_ducts';
import { pipeCrossings } from './b6_pipes';
import { buildRailing, type Railing } from './setback_rail';
import { buildGratingCover, type GratingCover } from './grating_cover';
import { buildLadder, type Ladder } from './ladder';

interface Slab { x0: number; z0: number; x1: number; z1: number; top: number; t: number }
interface Casing { x0: number; z0: number; x1: number; z1: number; bot: number; top: number; no: number; shape: string; cov?: number; edge?: boolean }
interface Slab2 extends Slab { part?: boolean }
interface Wall { x0: number; z0: number; x1: number; z1: number; bot: number; top: number; layer?: 'cmu4' | 'insul' | 'cmu6'; part?: string }
interface Stair { name: string; x0: number; x1: number; z0: number; z1: number; axis: 'x' | 'z'; up: number; bot: number; top: number }
interface Step { name: string; x0: number; x1: number; z0: number; z1: number; bot: number; top: number }
interface Collar { x: number; z: number; what: string; od: number; heights: [number, number][] }
interface Ramp { x0: number; x1: number; z_low: number; z_high: number; bot: number; rise: number; src: string; axis?: 'x'; z0?: number; z1?: number; x_low?: number; x_high?: number }
interface Poly { pts: [number, number][]; bot: number; top: number; tag: string; src: string }
interface Box { x0: number; x1: number; z0: number; z1: number; bot: number; top: number; tag: string; mat: string; src: string }
interface Prism { pts: [number, number][]; z0: number; z1: number; tag: string; mat: string; src: string }   // (x, El) outline, between two z's
interface Slope { pts: P2[]; bot: number; plane: [number, number, number]; tag: string; src: string }   // a convex plan outline, its top the plane El = c + a x + b z ([a, b, c])
interface Rake { x: number; el: number; slope: number; half: number; t: number; z0: number; z1: number; cuts: [number, number, number, number][]; cham: number; tag: string; mat?: string; src: string }   // v2.10.4: a bar up along the wall, its top through (x, el)
interface Data { level: string; source: string; slopes?: Slope[]; rakes?: Rake[]; studs?: Stud[]; guards?: Guard[]; ladders?: Ladder[]; railing?: Railing; gratings?: GratingCover[]; deck?: Deck; prisms?: Prism[]; polys?: Poly[]; boxes?: Box[]; ramps?: Ramp[]; collars?: Collar[]; slabs: Slab2[]; casings: Casing[]; walls: Wall[]; stairs: Stair[]; steps: Step[]; bays: { opening: boolean; why: string; top: number }[] }
const IN = 1 / 12, MATS = 'steel_primer';
const box = (w: World, x0: number, e0: number, z0: number, x1: number, e1: number, z1: number, mat: string, src: string, tag: string) =>
  w.solid({ c: [(x0 + x1) / 2, (yOf(e0) + yOf(e1)) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat, src, tag });

/**
 * v2.12.6 (every casing's joints, one by one): the slabs, casings and curbs stopped at the line of a core column's side plates, with its 1 1/2" recess (the plate set back
 * between them) left open behind, or up to 1" off a flange.  Concrete is cast on to the column: where a level's concrete stands within 2" of a column the gap is filled, the recess behind it too,
 * as high and as wide as the concrete before it, and of a piece with it.  (Not the ribs in the deck, nor a sloping piece.)
 */
function castToColumns(w: World, lv: string): number {
  type S = World['solids'][number]; const R = 2.1 * IN, MIN = 0.03 * IN;
  const conc: { s: S; b: ReturnType<typeof solidAABB> }[] = [], cols = new Map<string, { s: S; b: ReturnType<typeof solidAABB> }[]>();
  const re = new RegExp(`^arch:${lv}:(slab|strip|casing|curb|fill|pad|band|edge|wall|downstand|sill)$`), rest: { s: S; b: ReturnType<typeof solidAABB> }[] = [];
  for (const s of w.solids) if (re.test(s.tag) && s.cuts.every(c => Math.abs(c[0] * s.basis[0][1] + c[1] * s.basis[1][1] + c[2] * s.basis[2][1]) < 1e-6) && s.basis.some(a => Math.abs(a[1]) > 0.999)) conc.push({ s, b: solidAABB(s) }); else if (s.tag.startsWith(`arch:${lv}:`)) rest.push({ s, b: solidAABB(s) });
  if (!conc.length) return 0;
  const Y0 = Math.min(...conc.map(c => c.b.min[1])), Y1 = Math.max(...conc.map(c => c.b.max[1]));
  for (const s of w.solids) {
    const m = s.tag.match(/^col:(core|interior):(\d+):(pl\w*|flange|web|cover)/); if (!m || s.cuts.length || s.c[1] - s.h[0] - s.h[1] - s.h[2] > Y1 || s.c[1] + s.h[0] + s.h[1] + s.h[2] < Y0) continue;
    const no = m[1] === 'core' ? m[2] : `i${m[2]}`, l = cols.get(no), e = { s, b: solidAABB(s) }; if (l) l.push(e); else cols.set(no, [e]);
  }
  const grid = (v: number[], a: number, b: number) => { const o: number[] = []; for (const q of [a, ...v.filter(x => x > a && x < b), b].sort((x, y) => x - y)) if (!o.length || q - o[o.length - 1] > 2e-5) o.push(q); return o; };
  const at = (G: number[], x: number) => { let i = 0, j = G.length - 1; while (i < j) { const m = (i + j) >> 1; if (G[m] < x) i = m + 1; else j = m; } return i && x - G[i - 1] < G[i] - x ? i - 1 : i; };           // (the nearest line)
  const out: { x: number[]; y: number[]; z: number[]; s: S; no: string }[] = [];
  for (const [no, C] of cols) {
    const deep = (no[0] === 'i' ? 10 : 1.6) * IN;      // the recess behind the outline: 1 1/2" at a core column, half a flange at an interior one (on to its web)
    const lo = [0, 1, 2].map(k => Math.min(...C.map(c => c.b.min[k])) - R * 1.2), hi = [0, 1, 2].map(k => Math.max(...C.map(c => c.b.max[k])) + R * 1.2);
    const K = conc.filter(c => [0, 1, 2].every(k => c.b.min[k] < hi[k] && c.b.max[k] > lo[k])); if (!K.length) continue;
    const ya = Math.min(...K.map(c => c.b.min[1])), yb = Math.max(...K.map(c => c.b.max[1])), O = rest.filter(c => [0, 1, 2].every(k => c.b.min[k] < hi[k] && c.b.max[k] > lo[k])), all = [...K, ...C, ...O];
    const X = grid(all.flatMap(c => [c.b.min[0], c.b.max[0]]), lo[0], hi[0]), Z = grid(all.flatMap(c => [c.b.min[2], c.b.max[2]]), lo[2], hi[2]), Y = grid(all.flatMap(c => [c.b.min[1], c.b.max[1]]), ya, yb);
    const nx = X.length - 1, ny = Y.length - 1, nz = Z.length - 1, A = new Int32Array(nx * ny * nz), id = (i: number, j: number, k: number) => (j * nz + k) * nx + i;   // 0 air, -1 the column, n the concrete K[n - 1]
    const put = (c: { s: S; b: { min: ArrayLike<number>; max: ArrayLike<number> } }, v: number) => {
      const r = [[X, 0], [Y, 1], [Z, 2]].map(([G, a]) => [at(G as number[], Math.max(c.b.min[a as number], (G as number[])[0])), at(G as number[], Math.min(c.b.max[a as number], (G as number[]).at(-1)!))]);
      for (let j = r[1][0]; j < r[1][1]; j++) for (let k = r[2][0]; k < r[2][1]; k++) for (let i = r[0][0]; i < r[0][1]; i++) {
        if (c.s.cuts.length) { const d = [(X[i] + X[i + 1]) / 2 - c.s.c[0], (Y[j] + Y[j + 1]) / 2 - c.s.c[1], (Z[k] + Z[k + 1]) / 2 - c.s.c[2]], p = c.s.basis.map(a => a[0] * d[0] + a[1] * d[1] + a[2] * d[2]); if (c.s.cuts.some(q => q[0] * p[0] + q[1] * p[1] + q[2] * p[2] > q[3])) continue; }
        A[id(i, j, k)] = v;
      }
    };
    K.forEach((c, n) => put(c, n + 1)); for (const c of C) put(c, -1);
    const F = new Int32Array(A.length), near = [0, 2].map(k => [lo[k] + R * 1.2, hi[k] - R * 1.2]);          // (the column's own outline: a piece within 2" of it goes on into the recess behind)
    for (let j = 0; j < ny; j++) for (const ax of [0, 1]) for (let q = 0; q < (ax ? nx : nz); q++) {
      const G = ax ? Z : X, n = G.length - 1, cell = (t: number) => ax ? id(q, j, t) : id(t, j, q);
      for (let t = 1; t < n; t++) {
        if (A[cell(t)] || !A[cell(t - 1)]) continue; let e = t; while (e < n && !A[cell(e)]) e++; if (e === n) break;
        const a = A[cell(t - 1)], b = A[cell(e)], g = G[e] - G[t];
        if ((a < 0) !== (b < 0) && g > MIN && g < R + deep && (a > 0 ? near[ax][0] - G[t] : G[e] - near[ax][1]) < R) for (let u = t; u < e; u++) if (!F[cell(u)]) F[cell(u)] = Math.max(a, b);
        t = e;
      }
    }
    // (what else stands there keeps its place: a sloping piece, by its box)
    A.fill(0); for (const c of O) put({ s: { ...c.s, cuts: [] }, b: c.b }, 1); for (let u = 0; u < A.length; u++) if (A[u]) F[u] = 0;
    // the cells of one piece of concrete in boxes: along x, then z, then up
    for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
      const v = F[id(i, j, k)]; if (!v) continue; let i1 = i + 1, k1 = k + 1, j1 = j + 1;
      while (i1 < nx && F[id(i1, j, k)] === v) i1++;
      const row = (jj: number, kk: number) => { for (let u = i; u < i1; u++) if (F[id(u, jj, kk)] !== v) return false; return true; };
      while (k1 < nz && row(j, k1)) k1++;
      up: while (j1 < ny) { for (let kk = k; kk < k1; kk++) if (!row(j1, kk)) break up; j1++; }
      for (let jj = j; jj < j1; jj++) for (let kk = k; kk < k1; kk++) for (let u = i; u < i1; u++) F[id(u, jj, kk)] = 0;
      if (X[i1] - X[i] > MIN && Z[k1] - Z[k] > MIN && Y[j1] - Y[j] > MIN) out.push({ x: [X[i], X[i1]], y: [Y[j], Y[j1]], z: [Z[k], Z[k1]], s: K[v - 1].s, no });
    }
  }
  // a plate's or a flange's edge in the same plane as the fill's side would flicker (RULES 125): that side 1/32" back
  const near = out.length ? w.solids.filter(s => s.tag.startsWith(`str:${lv}:`) && !/:(bolt|fillet|weld|stud)/.test(s.tag) && s.c[1] - 3 < Y1 && s.c[1] + 3 > Y0).map(solidAABB) : [];
  for (const o of out) for (const b of near) {
    const f = [o.x, o.y, o.z]; if (f.some((q, k) => b.min[k] > q[1] + 1e-3 || b.max[k] < q[0] - 1e-3)) continue;
    for (const k of [0, 1, 2]) if ([0, 1, 2].every(q => q === k || Math.min(b.max[q], f[q][1]) - Math.max(b.min[q], f[q][0]) > 1e-3)) {
      if (Math.abs(b.min[k] - f[k][0]) < 1e-3) f[k][0] += IN / 32; if (Math.abs(b.max[k] - f[k][1]) < 1e-3) f[k][1] -= IN / 32;
    }
  }
  for (const o of out) if ([o.x, o.y, o.z].every(q => q[1] - q[0] > MIN)) w.solid({ c: [(o.x[0] + o.x[1]) / 2, (o.y[0] + o.y[1]) / 2, (o.z[0] + o.z[1]) / 2], h: [(o.x[1] - o.x[0]) / 2, (o.y[1] - o.y[0]) / 2, (o.z[1] - o.z[0]) / 2], mat: o.s.mat, src: `${o.s.src}; cast on to column ${o.no.replace('i', 'interior ')}`, tag: o.s.tag });
  return out.length;
}

// v2.19.4: B5's rails round the plenums' roofs (A-A-9).  The middle rail's height is on no sheet: 1'-8 3/8" (1'-10 3/4" at the roof by ACS-S5-S6), so that the ducts and pipes the sections of M-A-4 and M-A-5 set low
// pass under it.  Where a duct or main is higher than the room between a rail's top and B4's beams the sheets conflict, and the rail is open for it: the 30" and 24" mains, ACS-S5-1's 30 x 42 at column 501, PATH's 96 x 52 and 64 x 24
const midRail = (g: Guard): Guard => ({ ...g, mid: g.base === 255.5 ? 1.7 : g.pts[0][0] === 40.1997 && g.pts[0][1] < 0 ? 1.9 : undefined });
const NO_ROOM = () => [...pipeCrossings().filter(q => q.hw > 1.1), ...ductLines().filter(q => /^(ACS-S5-1, core|ACR-S5-S6, to VS-S5-S11|ACR-S5-S7, to VS-S5-6)$/.test(q.name))];

export function buildConcrete(w: World, level: 'B5' | 'B4' | 'B3' | 'B2' | 'B1' | 'F1' | 'F1I' | 'F2' | 'F3' | 'F4' | 'F5' | 'F6' | 'F7' | 'F8' | 'F9'): { notes: string[] } {
  const D = { B5: b5, B4: b4, B3: b3, B2: b2, B1: b1, F1: f1, F1I: f1i, F2: f2, F3: f3, F4: f4, F5: f5, F6: f6, F7: f7, F8: f8, F9: f9 }[level] as unknown as Data, lv = level.toLowerCase();
  const ft = (e: number) => { const r = e - 242, f = Math.floor(r + 1e-6); return `+${f}'-${Math.round((r - f) * 12)}"`; };
  // v2.2.21, B4 (SCA-4 / SCA-3): the 15" slab, top El 264'-0", its underside on the beams' tops (RULES 62); casings round Stair 3, Stair J-4 and the A.C. shafts (v2.20.3); SCA-3's 13" slab
  // 2" down in the south core; A-A-10's ramp, 6" over 12'-0" across the corridor north of the core, a wedge on the slab
  for (const r of D.ramps ?? []) {
    if (r.axis === 'x') {          // v2.5.9, B3: the passage's ramp, rising along x (from x_low to x_high)
      const L = Math.abs(r.x_high! - r.x_low!), dir = Math.sign(r.x_high! - r.x_low!);
      polyPlate(w, [r.x_low!, yOf(r.bot), (r.z0! + r.z1!) / 2], [dir, 0, 0], [0, 1, 0], [[0, 0], [L, 0], [L, r.rise]], r.z1! - r.z0!,
        { mat: 'slab', src: r.src, tag: `arch:${lv}:ramp`, texel: 1 / 12 });
      continue;
    }
    const L = Math.abs(r.z_high - r.z_low), dir = Math.sign(r.z_high - r.z_low);
    polyPlate(w, [(r.x0 + r.x1) / 2, yOf(r.bot), r.z_low], [0, 0, dir], [0, 1, 0], [[0, 0], [L, 0], [L, r.rise]], r.x1 - r.x0,
      { mat: 'slab', src: r.src, tag: `arch:${lv}:ramp`, texel: 1 / 12 });
  }
  // v2.10.0 (the user: "the z-fighting between the tops of the concourse framing members and the concourse floor slab"): the steel's top stands 1/2" up in the slab, so
  // where a bare beam's top flange is about 1/2" thick its underside and the soffit lay in one plane.  The slab is cast against the flange's edges and on its top
  // (the forms butt the flange): its lowest layer, up to the flange's top, is left out over the flange.  Floor 1 and up: the bare beams only (a cased beam's
  // flange is out of sight in its casing).  Found and checked with zfight_scan.ts GAP=0.06; B1 - B6 are left as they were.
  const cased = (x: number, z: number) => D.casings.some(k => x > k.x0 - 1e-3 && x < k.x1 + 1e-3 && z > k.z0 - 1e-3 && z < k.z1 + 1e-3);
  const fl: { q: P2[]; m: P2; b: number; t: number; lo: number[]; hi: number[] }[] = [];
  // (v2.10.3: a flange with mitred or cut ends too, by its footprint; on Floor 2 also the joints' plates whose underside lies in the soffit's plane)
  if (/^f/.test(lv)) for (const s of w.solids) if (s.tag.startsWith(`str:${lv}:beam:`) && /:(tf|pl1)$/.test(s.tag) || /^f[2-9]$/.test(lv) && s.tag.startsWith(`str:${lv}:conn:`) && (/^f[789]$/.test(lv) ? /:(stub|ledge|topPL|plate|flangePL|splice)$/ : /:(stub|ledge|topPL)$/).test(s.tag)) {
    const down = [0, 1, 2].find(k => Math.abs(s.basis[k][1]) > 0.999); if (down === undefined) continue;
    const face = solidFaces(s.h, s.cuts).find(f => f && f.n[0] * s.basis[0][1] + f.n[1] * s.basis[1][1] + f.n[2] * s.basis[2][1] < -0.999); if (!face) continue;
    const q = face.poly.map((p): P2 => [s.c[0] + s.basis[0][0] * p[0] + s.basis[1][0] * p[1] + s.basis[2][0] * p[2], s.c[2] + s.basis[0][2] * p[0] + s.basis[1][2] * p[1] + s.basis[2][2] * p[2]]);
    const b = solidAABB(s), m: P2 = [q.reduce((v, p) => v + p[0], 0) / q.length, q.reduce((v, p) => v + p[1], 0) / q.length];
    if ([...q, m].every(p => cased(m[0] + (p[0] - m[0]) * 0.95, m[1] + (p[1] - m[1]) * 0.95))) continue;
    fl.push({ q, m, b: b.min[1], t: b.max[1], lo: [b.min[0], b.min[2]], hi: [b.max[0], b.max[2]] });
  }
  let cast = 0;
  /** a slab piece (its convex outline, El bot - top), less the flanges whose underside is within 0.1" of its soffit */
  const slabPiece = (pts: P2[], bot: number, top: number, src: string, tag: string) => {
    const y = yOf(bot), xs = pts.map(p => p[0]), zs = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    const put = (P: P2[], e0: number, e1: number): void => {
      // (a solid carries four cuts: an outline with more slanting sides, a corner cut off by skew flanges, is laid in two; v2.10.3)
      P = P.map((p): P2 => [Math.round(p[0] * 1e4) / 1e4, Math.round(p[1] * 1e4) / 1e4]).filter((p, i, Q) => { const q = Q[(i + 1) % Q.length]; return p[0] !== q[0] || p[1] !== q[1]; });
      if (P.length < 3) return;
      const lim = [0, 1].map(k => [Math.min(...P.map(p => p[k])), Math.max(...P.map(p => p[k]))]), onBox = (p: P2, q: P2) => [0, 1].some(k => Math.abs(p[k] - q[k]) < 1e-6 && lim[k].some(v => Math.abs(p[k] - v) < 1e-6));
      if (P.filter((p, i) => !onBox(p, P[(i + 1) % P.length])).length > 4) { const m = P.length >> 1; put(P.slice(0, m + 1), e0, e1); put([...P.slice(m), P[0]], e0, e1); return; }
      const px = P.map(p => p[0]), pz = P.map(p => p[1]), a = [Math.min(...px), Math.max(...px), Math.min(...pz), Math.max(...pz)], area = Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2, rect = area > (a[1] - a[0]) * (a[3] - a[2]) - 1e-6;
      if (a[1] - a[0] < 1e-3 || a[3] - a[2] < 1e-3 || area < 2e-3 * Math.hypot(a[1] - a[0], a[3] - a[2])) return;   // (v2.10.3: a sliver along a skew flange too)
      if (rect) box(w, a[0], e0, a[2], a[1], e1, a[3], 'slab', src, tag);
      else polyPlate(w, [0, (yOf(e0) + yOf(e1)) / 2, 0], [1, 0, 0], [0, 0, 1], P, e1 - e0, { mat: 'slab', src, tag, texel: 1 / 12, seams: lv === 'f9' ? 15 : 0 });      // (v2.13.5, Floor 9: the pieces round the sleeves and in the corners are one slab with their neighbours: no lines between)
    };
    const hit = fl.filter(f => Math.abs(f.b - y) < 0.1 * IN && f.t > y + 1e-3 && f.t < yOf(top) - 1e-3 && f.lo[0] < x1 - 1e-4 && f.hi[0] > x0 + 1e-4 && f.lo[1] < z1 - 1e-4 && f.hi[1] > z0 + 1e-4);
    if (!hit.length) return put(pts, bot, top);
    const yt = Math.min(...hit.map(f => f.t)), split = bot + (yt - y);
    let P: P2[][] = [pts]; cast++;
    for (const f of hit) {
      const next: P2[][] = [];
      for (let A of P) {
        const parts: P2[][] = [];
        for (let i = 0; i < f.q.length && A.length >= 3; i++) {
          const a = f.q[i], b = f.q[(i + 1) % f.q.length], c = f.m; let n: P2 = [b[1] - a[1], a[0] - b[0]]; const l = Math.hypot(...n); if (l < 1e-5) continue; n = [n[0] / l, n[1] / l];
          if (n[0] * (c[0] - a[0]) + n[1] * (c[1] - a[1]) > 0) n = [-n[0], -n[1]];         // outward
          const d = n[0] * a[0] + n[1] * a[1], out = clip2(A, [-n[0], -n[1]], -d); A = clip2(A, n, d);
          if (out.length >= 3 && Math.max(...out.map(p => n[0] * p[0] + n[1] * p[1])) > d + 1e-4) parts.push(out);
        }
        next.push(...parts);
      }
      P = next;
    }
    put(pts, split, top); for (const q of P) put(q, bot, split);
  };
  for (const s of D.slabs)
    slabPiece([[s.x0, s.z0], [s.x1, s.z0], [s.x1, s.z1], [s.x0, s.z1]], s.top - s.t, s.top, (s as Slab2 & { low?: boolean }).low
      ? `SCA-3: 13" slab, its top 2" under the floor's ("(-2)", "13" sl., #5 @ 11" T&B"), El ${s.top.toFixed(3)}`
      : (s as Slab2 & { src?: string }).src ? `${(s as Slab2 & { src?: string }).src} (El ${(s.top - s.t).toFixed(3)} - ${s.top.toFixed(3)})`
      : level === 'F1' ? `${D.source}: slab 5", top El 309'-6" ("(-6")", note 1)${s.top < 309.5 - 1e-4 ? ', lower here under a part that stands up through it' : ''}`
      : level === 'B4' ? `${D.source}: slab 15", top El 264'-0", on the beams' tops (SA-4 note 1, RULES 62)`
      : level === 'B1' ? (s.top < 294 - 1e-4 ? `${D.source}: the slab lowered here (the "(-2)" of the pump room and the toilets, 8-AB3-4, a hoistway's 8" sill strip, or under a part that stands up through the floor), El ${(s.top - s.t).toFixed(3)} - ${s.top.toFixed(3)}`
        : `${D.source}: slab ${(s.t * 12).toFixed(1)}" (4 1/2" unless the sheet marks the bay; 14 1/2" the conduit banks, 8-AB4-13.3), top El 294'-0"`)
      : level === 'B2' ? (s.top < 284 - 1e-4 ? `${D.source}: the slab lowered here (the pump room's "(-2)", 8-AB3-4, FE 50's 8" sill strip, or under a clip's leg that reaches the floor), El ${(s.top - s.t).toFixed(3)} - ${s.top.toFixed(3)}`
        : `${D.source}: slab ${(s.t * 12).toFixed(1)}" as the sheet marks the bay, top El 284'-0" (8-AB4-12)`)
      : level === 'B3' ? (s.top < 274 - 1e-4 ? `${D.source}: the slab lowered here (FE 50's 8" sill strip "(-2)", or under a clip's leg that reaches the floor), El ${(s.top - s.t).toFixed(3)} - ${s.top.toFixed(3)}`
        : `${D.source}: slab ${(s.t * 12).toFixed(1)}" as the sheet marks the bay (5" core, 4 1/2" floor unless noted: SCA-5 / SCA-6 note 1; 8" in the bays of the (+4) members, whose tops stand 4" over the floor, 8-AB3-8), top El 274'-0" (A-A-12 note 5)`) : s.part
      ? `SCA-2 part plan: slab El (+9'-0"), ${(s.t * 12).toFixed(1)}" (8-AB4-8.2 H-H; the user, v2.4: the +8'-10" part framing's tops 2 1/2" up into it), over the part framing by 803 and on the block walls of its two other pieces`
      : `${D.source}: slab ${(s.t * 12).toFixed(1)}", top El ${s.top.toFixed(3)} (${ft(s.top)})`, `arch:${lv}:slab`);
  // v2.3.2, B4: the slab inside the corner channels (polygons on the chamfer), the band's underside over the perimeter wall (8-AB4-10.1
  // A-A), H-H's down-stands under the (+4) members, the plenums' curbs (G-G) and the corridor's north end at El 264'-6" (each its source)
  for (const p of D.polys ?? [])
    if (p.tag === 'slab') slabPiece(p.pts, p.bot, p.top, p.src, `arch:${lv}:slab`);
    else polyPlate(w, [0, (yOf(p.bot) + yOf(p.top)) / 2, 0], [1, 0, 0], [0, 0, 1], p.pts, p.top - p.bot, { mat: 'slab', src: p.src, tag: `arch:${lv}:${p.tag}`, texel: 1 / 12 });
  // v2.10.3, Floor 2: the lip over the spandrel, pitched to its edge (8-AB3-47.1 B-B): the outline's box, cut by its slanted sides and by the top's plane
  for (const p of D.slopes ?? []) {
    const xs = p.pts.map(q => q[0]), zs = p.pts.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), [a, b, c0] = p.plane;
    const y0 = yOf(p.bot), y1 = yOf(Math.max(...p.pts.map(q => c0 + a * q[0] + b * q[1]))), c: [number, number, number] = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
    const cuts: [number, number, number, number][] = [[-a, 1, -b, yOf(c0 + a * c[0] + b * c[2]) - c[1]]], mx = xs.reduce((s, v) => s + v, 0) / xs.length, mz = zs.reduce((s, v) => s + v, 0) / zs.length;
    p.pts.forEach((q, i) => {
      const r = p.pts[(i + 1) % p.pts.length]; let nx = r[1] - q[1], nz = q[0] - r[0];
      if (Math.abs(nx) < 1e-6 || Math.abs(nz) < 1e-6) return;
      if (nx * (mx - q[0]) + nz * (mz - q[1]) > 0) { nx = -nx; nz = -nz; }
      cuts.push([nx, 0, nz, nx * (q[0] - c[0]) + nz * (q[1] - c[2])]);
    });
    w.solid({ c, h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], cuts, mat: 'slab', src: p.src, tag: `arch:${lv}:${p.tag}` });
  }
  // v2.10.4, Floor 2: the ledges along the wall under the plaza's stairs (8-AB3-47.2 - 47.4; tools/plans/f2_ledge.py)
  for (const r of D.rakes ?? []) {
    const l = Math.hypot(1, r.slope), X: [number, number, number] = [1 / l, r.slope / l, 0], Y: [number, number, number] = [-r.slope / l, 1 / l, 0], Z: [number, number, number] = [0, 0, 1];
    const c: [number, number, number] = [r.x - Y[0] * r.t / 2, yOf(r.el) - Y[1] * r.t / 2, (r.z0 + r.z1) / 2], hz = (r.z1 - r.z0) / 2;
    const cuts: [number, number, number, number][] = r.cuts.map(([px, pe, nx, ny]) => [nx * X[0] + ny * X[1], nx * Y[0] + ny * Y[1], 0, nx * (px - c[0]) + ny * ((pe ? yOf(pe) : c[1]) - c[1])]);
    if (r.cham) cuts.push([0, -Math.SQRT1_2, r.cham * Math.SQRT1_2, (r.t / 2 + hz - 3 * IN) * Math.SQRT1_2]);
    w.solid({ c, h: [r.half, r.t / 2, hz], axes: [X, Y, Z], cuts, mat: r.mat ?? 'slab', src: r.src, tag: `${r.mat === 'steel_primer' ? 'str' : 'arch'}:${lv}:${r.tag}` });
  }
  for (const s of D.studs ?? []) stud(w, s, 'steel_primer', `str:${lv}:ledge:stud`);
  // v2.6.5, B2: the elevator pits' stairs (8-AB4-12.2 D-D), outlines in the x - elevation plane
  for (const p of D.prisms ?? [])
    polyPlate(w, [0, yOf(0), (p.z0 + p.z1) / 2], [1, 0, 0], [0, 1, 0], p.pts, p.z1 - p.z0, { mat: p.mat, src: p.src, tag: `arch:${lv}:${p.tag}`, texel: 1 / 12 });
  for (const b of D.boxes ?? []) box(w, b.x0, b.bot, b.z0, b.x1, b.top, b.z1, b.mat, b.src, `arch:${lv}:${b.tag}`);
  // the step walls between the upper and lower slabs (the user, v2.2.13 review): 8" block on the beam line, from the lower slab's top to
  // the upper's underside, less the casings in that height (ASSUMED 8": A-A-9 draws them heavy, no size)
  // v2.4.4: 12" cavity walls (8-AB4-8.1 B-B; the user: "4" CMU, 2" rigid insul, 6" CMU"), the 6" wythe the interior face (the user, v2.4.5:
  // "the 6" CMU is typically the interior face"): the upper (occupied) side of a step wall, the outside of the part plan's plenum walls
  const LAY = { cmu4: ['cmu', '4" CMU wythe'], insul: ['rigid_insul', '2" rigid insulation'], cmu6: ['cmu', '6" CMU wythe'] } as const;
  for (const k of D.walls ?? []) {
    const [mat, what] = LAY[k.layer ?? 'cmu6'];
    box(w, k.x0, k.bot, k.z0, k.x1, k.top, k.z1, mat, k.part
      ? `SCA-2 part plan ("For block wall see Arch. Dwgs."): ${k.part}, a 12" cavity wall: its ${what}, El ${k.bot.toFixed(3)} - ${k.top.toFixed(3)}`
      : `8-AB4-8.1 B-B / A-A-9: the 12" cavity wall between the slab at ${ft(k.bot)} and the one over it: its ${what}, El ${k.bot.toFixed(3)} - ${k.top.toFixed(3)}`, `arch:${lv}:wall:${k.layer ?? 'cmu6'}`);
  }
  for (const k of D.steps ?? [])
    box(w, k.x0, k.bot, k.z0, k.x1, k.top, k.z1, 'concrete', `A-A-9 "STEP UP": ${k.name}, one 6" step, 3'-0" x 1'-0" (ASSUMED: the sheet draws only the note)`, `arch:${lv}:step`);
  for (const c of D.casings as (Casing & { fill?: boolean })[])
    if (c.top - c.bot > 1e-3)
      box(w, c.x0, c.bot, c.z0, c.x1, c.top, c.z1, 'concrete', c.fill
        ? `${D.source}: the slab's edge and ${c.shape} ${c.no}'s casing filled out in front of the column (cast on the wall below: the user, v2.2.14 review), El ${c.bot.toFixed(3)} - ${c.top.toFixed(3)}`
        : c.edge ? `${D.source}: casing of ${c.shape} ${c.no} on to the opening's edge (its dimension string, or 2" past the flange: RULES 118), El ${c.bot.toFixed(3)} - ${c.top.toFixed(3)}`
        : level === 'F1' ? `${D.source}: casing of ${c.shape} ${c.no} (${(c.no ?? 0) < 5000 ? 'SCA-11 note 6, 8-AB3-2' : 'the dashed pair on SCA-12, 8-AB1-5'}: 2" round the steel, ${c.cov && c.cov > 2.5 / 12 ? '3" under it in the core' : '2" under it'}), El ${c.bot.toFixed(3)} - ${c.top.toFixed(3)}`
        : level === 'B3' || level === 'B2' || level === 'B1' ? `${D.source}: casing of ${c.shape} ${c.no ?? ''} (${level === 'B1' ? 'SCA-9 / SCA-10' : level === 'B2' ? 'SCA-7 / SCA-8' : 'SCA-5 / SCA-6'} note: "beams are encased unless otherwise shown", 8-AB1-5.1 Detail A: 2" round the steel, ${c.cov && c.cov > 2.5 / 12 ? '3" under it in the core, 8-AB3-2.1 note 1' : '2" under it'}, to the slab's underside), El ${c.bot.toFixed(3)} - ${c.top.toFixed(3)}`
        : `${D.source}: casing of ${c.shape} ${c.no} (${/^F[2-9]$/.test(level) ? '8-AB3-2.1 / 2.2' : '8-AB4-8.1 / 8.2'}: 2" round the steel, 1'-0" min., to 2" past its end; ${c.cov && c.cov > 2.5 / 12 ? '3" under it in the core, 8-AB3-2.1 note 1' : '2" under it'}), El ${c.bot.toFixed(3)} - ${c.top.toFixed(3)}`, `arch:${lv}:casing`);
  // the concrete cast tight round the pipes through it (the user, v2.2.15 review: "the concrete floor should surround it"): each pipe's
  // square cut (its O.D.) closed down to the pipe by a collar, 96 pieces on the pipe's own facets (a trapezoid each between the pipe's
  // chord and the square's side), one per height band of concrete beside it
  for (const c of D.collars ?? []) {
    const R = c.od / 2, n = 96;
    for (const [e0, e1] of c.heights)
      for (let i = 0; i < n; i++) {
        const a0 = 2 * Math.PI * i / n, a1 = 2 * Math.PI * (i + 1) / n;
        const sq = (a: number): [number, number] => { const k = R / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); return [k * Math.cos(a), k * Math.sin(a)]; };
        const q: [number, number][] = [[R * Math.cos(a0), R * Math.sin(a0)], sq(a0), sq(a1), [R * Math.cos(a1), R * Math.sin(a1)]];
        polyPlate(w, [c.x, (yOf(e0) + yOf(e1)) / 2, c.z], [1, 0, 0], [0, 0, 1], q, e1 - e0, { mat: e1 - e0 < 0.4 ? 'slab' : 'concrete',
          src: `${D.source}: the concrete closed round the ${c.what}'s pipe (O.D. ${(c.od * 12).toFixed(3)}"), El ${e0.toFixed(3)} - ${e1.toFixed(3)} (the user, v2.2.15 review)`, tag: `arch:${lv}:collar`, texel: 1 / 12 });
      }
  }
  for (const g of lv === 'b5' ? fitGuards(openGuards((D.guards ?? []).map(midRail), NO_ROOM()), [...ductLines(), ...pipeCrossings()]) : D.guards ?? []) buildGuard(w, g, `arch:${lv}:guard`);      // v2.6.7: the guard rails over the plenums' curbs (A-A-12 - A-A-14)
  // the iron stairs (A-A-9; their make after the user's reference photo, v2.2.15: src/building/iron_stair.ts)
  // (v2.6.8: their angles and unpainted steel the user's; a steep one is climbed along its nosing line, as the 16 / 17 shaft's)
  for (const k of (D.stairs ?? []) as (IronStair & { nR?: number; set?: number; tread?: number; mat?: string })[]) {
    buildIronStair(w, k, lv, { nR: k.nR, set: k.set, tread: k.tread, mat: k.mat, make: 'ASSUMED make, the user\'s reference photo; unpainted, the user, v2.6.8' });
    if (k.axis === 'x' && (k.top - k.bot) / (k.x1 - k.x0) > 1.2) {
      const face = k.up > 0 ? k.x1 : k.x0, toe = k.up > 0 ? k.x0 : k.x1, st = k.set ?? 0;
      w.climbs.push({ x0: k.x0 - 1.2, x1: k.x1 + 1.2, z0: k.z0 + 0.2, z1: k.z1 - 0.2, axis: 0, a: [toe, yOf(k.bot)], b: [face - k.up * st, yOf(k.top)], tags: ['stair', 'wall', 'slab', 'casing', 'edge'].map(t => `arch:${lv}:${t}`).concat(`str:${lv}:`), low: ['arch:b6w:'], by: w.solids[w.solids.length - 1] });
    }
  }
  for (const k of D.ladders ?? []) buildLadder(w, k, `arch:${lv}:ladder`);                 // A-A-9's gooseneck ladders (v2.6.8)
  for (const g of D.gratings ?? []) buildGratingCover(w, g, lv);                            // v2.12.4b: the cover of Floor 7's A.C. pipe shaft
  if (D.railing) buildRailing(w, D.railing, lv);                                           // v2.12.4: Floor 7's aluminum railing along the setback
  // 20-A-73's soffit clips
  let clips = 0;
  if (level === 'B5') for (const p of (b5f as unknown as { posts: { x: number; z: number; base: string; cap: { w: number }; carries: number[] }[]; members: { no: number; a: number[]; b: number[] }[] }).posts) {
    if (p.base !== '20-A-73') continue;
    const m = (b5f as unknown as { members: { no: number; a: number[]; b: number[] }[] }).members.find(q => q.no === p.carries[0] && Math.abs(q.a[1] - p.z) < 0.5);
    const along = m && Math.abs(m.a[0] - m.b[0]) > Math.abs(m.a[1] - m.b[1]) ? 0 : 2;   // the beam's axis
    const c = D.casings.find(k => k.no === p.carries[0] && p.x > k.x0 - 1e-3 && p.x < k.x1 + 1e-3 && p.z > k.z0 - 1e-3 && p.z < k.z1 + 1e-3);
    if (!c) continue;
    // v2.4.2 (the user's review: "connectors not touching"): the clip stands against the cap plate's side and under the beam's bottom flange
    // (its up leg from the flange down 2", the casing's cover), its flat leg out along the soffit 1/16" inside the casing's underside;
    // v2.2.16 hung it 1/2" off the plate and below the soffit, touching nothing but the concrete
    const e = c.bot + IN / 16, top = c.bot + (c.cov ?? 2 * IN), L = 5 * IN, t = 0.25 * IN, g = 2 * IN, off = p.cap.w / 2;
    for (const sg of [-1, 1]) {
      const a0 = (along === 0 ? p.x : p.z) + sg * off, a1 = a0 + sg * g;
      const [u0, u1] = [Math.min(a0, a1), Math.max(a0, a1)], [v0, v1] = [(along === 0 ? p.z : p.x) - L / 2, (along === 0 ? p.z : p.x) + L / 2];
      const [w0, w1] = [Math.min(a0, a0 + sg * t), Math.max(a0, a0 + sg * t)];
      const src = `20-A-73 (SCA-2 note): soffit clip each side of the post's PL 5 x 1/2 under ${p.carries[0]}, against the plate's side and the flange, L 2 x 2 x 1/4 x 0'-5" (ASSUMED size: 20-A-73 gives none)`;
      if (along === 0) { box(w, u0, e, v0, u1, e + t, v1, MATS, src, `str:${lv}:clip`); box(w, w0, e + t, v0, w1, top, v1, MATS, src, `str:${lv}:clip`); }
      else { box(w, v0, e, u0, v1, e + t, u1, MATS, src, `str:${lv}:clip`); box(w, v0, e + t, w0, v1, top, w1, MATS, src, `str:${lv}:clip`); }
      clips++;
    }
  }
  castToColumns(w, lv);                                                                     // v2.12.6
  const deck = D.deck ? buildDeck(w, D.deck, lv) : null;      // v2.12.3: Floor 7's steel deck, the slab on it
  const lv2 = new Map<string, number>(); for (const b of D.bays) if (!b.opening) lv2.set(ft(b.top), (lv2.get(ft(b.top)) ?? 0) + 1);
  return { notes: [`${level} concrete: ${(D.walls ?? []).length} step-wall pieces, ${(D.stairs ?? []).length} iron stairs, ${(D.steps ?? []).length} steps, ${D.slabs.length} slab pieces, ${(D.polys ?? []).length} corner pieces, ${(D.boxes ?? []).length} band / down-stand / curb / topping pieces (bays by top: ${[...lv2].map(([k, n]) => `${k} ${n}`).join(', ')}), ${D.bays.filter(b => b.opening).length} openings, ${D.casings.length} casing pieces, ${clips} soffit clips,${deck ? ` ${deck.ribs} deck ribs in ${deck.pieces} folds,` : ''} ${cast} slab pieces cast round the flanges in their soffit`] };
}
