// TOWER B — THE EXTERIOR WALL BELOW THE TREES (v2.0.17): struts C / D / E / F / H, the bracing G, the PATH trusses T, the Floor 1
// spandrels and the corners, plate by plate.  The members' plates are worked out in the wall's plane by tools/plans/towerb_extwall.py
// (data/tower_b/ext_wall.json; its header lists the rules each joint follows and the details they come from): this file only
// places them.  Face plates PL1 lie on the outside of the columns, one unit across them (the user, as Tower A's); webs, stems and
// flanges PL2 only between the column faces.  Sources: Drawing Book 1, 1-B2-9 .. 18 schedules, 1-B2-51 .. 68 types, 1-B2-69 .. 102
// details; SB-125 .. 128 elevations.
import { yOf } from '../core/units';
import type { World } from '../world/world';
import { polyPlate, type P2 } from '../gen/plate';
import { plateAlong } from '../gen/steel';
import type { V3 } from '../core/math';
import { boltAlong } from '../gen/bolt';
import data from '../../data/tower_b/ext_wall.json';
import { wallWelds, type WeldFace } from './wall_welds';
import { wallCorners } from './wall_corners';
import { FACE } from '../world/world';
import welds from '../../data/tower_b/welds.json';
import cols from '../../data/tower_b/columns.json';

const IN = 1 / 12;
const MAT = 'steel_primer';
const SRC = 'Drawing Book 1 (Tower B, 1-B2) + SB-125 .. 128';
const S_COL = [-96.667, ...Array.from({ length: 19 }, (_, i) => -90 + 10 * i), 96.667];
const colW = (i: number) => (i === 0 || i === 20 ? 1.5625 : 2.6667);

interface Face { k: 'face'; w: number; O: number[]; a: number[]; poly: number[][]; d0: number; d1: number; src: string; tag: string }
interface Web { k: 'web'; w: number; O: number[]; a: number[]; off: number; poly: number[][]; t: number; src: string; tag: string }
interface BoltP { k: 'bolt'; w: number; O: number[]; a: number[]; t: number; g: number; d: number; src: string; tag: string }
interface Span { k: 'span'; w: number; name: string; type: string; s0: number; s1: number; top: number; bot: number; t1: number; flange: number[]; pipes: number[][]; src: string; tag: string }

export function buildTowerBExtWall(w: World): { notes: string[] } {
  const F = cols.frames as Record<string, { u: number[]; n: number[]; R: number }>, [CX, CZ] = cols.centre;
  const frame = (wall: number) => {
    const f = F[String(wall)];
    const at = (s: number, e: number, d: number): V3 => [CX + s * f.u[0] + (f.R + d * IN) * f.n[0], yOf(e), CZ + s * f.u[1] + (f.R + d * IN) * f.n[1]];
    const dir = (as: number, ae: number): V3 => [as * f.u[0], ae, as * f.u[1]];
    return { f, at, dir, N: [f.n[0], 0, f.n[1]] as V3 };
  };
  let nFace = 0, nWeb = 0, nBolt = 0;
  for (const p of data.plates as (Face | Web | Span | BoltP)[]) {
    const { at, dir, N } = frame(p.w);
    if (p.k === 'face') {
      const X = dir(p.a[0], p.a[1]), V = dir(-p.a[1], p.a[0]);
      if (polyPlate(w, at(p.O[0], p.O[1], (p.d0 + p.d1) / 2), X, V, p.poly as P2[], (p.d1 - p.d0) * IN, { mat: MAT, src: `${SRC}: ${p.src}`, tag: p.tag })) nFace++;
    } else if (p.k === 'web') {
      const X = dir(p.a[0], p.a[1]), Pv = dir(-p.a[1], p.a[0]), o = at(p.O[0], p.O[1], 0);
      const O: V3 = [o[0] + Pv[0] * p.off, o[1] + Pv[1] * p.off, o[2] + Pv[2] * p.off];
      if (polyPlate(w, O, X, N, p.poly as P2[], p.t, { mat: MAT, src: `${SRC}: ${p.src}`, tag: p.tag })) nWeb++;
    } else if (p.k === 'bolt') {
      // through both web halves at the lap (they sit either side of the axis, t2 each): head on one face, nut on the other
      const X = dir(p.a[0], p.a[1]), Pv = dir(-p.a[1], p.a[0]), o = at(p.O[0], p.O[1], 0);
      const p0: V3 = [o[0] + X[0] * p.t + Pv[0] * p.g, o[1] + X[1] * p.t + Pv[1] * p.g, o[2] + X[2] * p.t + Pv[2] * p.g];
      boltAlong(w, p0, [-Pv[0], -Pv[1], -Pv[2]], X, 2 * p.g, p.d, { mat: MAT, src: `${SRC}: ${p.src}`, tag: p.tag }); nBolt++;
    } else buildSpandrel(w, p as Span, at, dir, N);
  }
  buildCorners(w);
  const nWeld = buildWelds(w, frame);
  return { notes: [`Tower B exterior wall: ${nWeld} fillets of weld no. 1 (1-B2-10 .. 18); ${nFace} face plates, ${nWeb} webs / stems, ${nBolt} lap bolts, the Floor 1 spandrels and corners (1-B2-9 .. 102)`, ...data.report] };
}

// ------------------------------------------------------------------ THE WELDS (v2.14.7, the user's item 4: "Tower 2 to Tower 1's level")
// Weld no. 1 of every face plate to the columns, its size by 1-B2-10 .. 17 (the PATH trusses' by 1-B2-18, "weld 1"), the butt seams (details 1-B2-69 .. 99), and the webs' and stems' fillets to
// the face plates as Tower A's typical plans (1-A2-46 .. 57).  Not laid where a cover plate PL3 / PL4 covers the column's face (types 3000, 4000); the trusses' welds 2 (to those) are not built.
function buildWelds(w: World, frame: (wall: number) => { f: { u: number[]; n: number[]; R: number }; at: (s: number, e: number, d: number) => V3; dir: (as: number, ae: number) => V3; N: V3 }): number {
  const WD = welds as unknown as Record<string, Record<string, number>> & { trusses: Record<string, number[]> }, S_COL = [-96.667, ...Array.from({ length: 19 }, (_, i) => -90 + 10 * i), 96.667], hd = 13.5 * IN; let n = 0;
  const pers = cols.perimeter as unknown as { id: string; pieces: { el0: number; el1: number; t3?: number; pl3top?: number }[] }[], P2w = (p: Face): P2[] => (p.poly as P2[]).map(([x, y]) => [p.O[0] + p.a[0] * x - p.a[1] * y, p.O[1] + p.a[1] * x + p.a[0] * y]);
  const BEAD = FACE.PZ | FACE.NZ;
  for (const wall of [100, 200, 300, 400]) {
    const { at, dir, N } = frame(wall), idOf = (i: number) => `${wall / 100}${String(i === 0 ? 1 : i === 20 ? 59 : 3 * i).padStart(2, '0')}`;
    const bare = (i: number) => { const c = pers.find(q => q.id === idOf(i))!; return c.pieces.map(q => [q.t3 && q.pl3top ? q.pl3top : q.el0, q.el1] as [number, number]); };
    const faces: WeldFace[] = [];
    for (const p of data.plates as (Face | Web | Span | BoltP)[]) {
      if (p.w !== wall || (p.k !== 'face' && p.k !== 'span') || (p.k === 'face' && p.d0 < 0)) continue;
      const nm = p.tag.split(':')[2], k = nm.replace(/B$/, ''), poly: P2[] = p.k === 'span' ? [[p.s0, p.bot], [p.s1, p.bot], [p.s1, p.top], [p.s0, p.top]] : P2w(p);
      const cx = poly.reduce((v, q) => v + q[0], 0) / poly.length, tr = WD.trusses[k], row = WD[k] ?? WD[k.slice(0, 2)];
      faces.push({ poly, t: (p.k === 'span' ? p.t1 : p.d1 - p.d0) * IN, nm: `${p.k === 'span' ? 'spandrel' : nm[0] === 'G' ? 'brace' : nm[0] === 'T' ? 'truss' : 'strut'} ${nm}`, tag: `towerB:wall${wall}:${nm}:weld`,
        sz: i => (tr ? (S_COL[i] < cx ? tr[0] : tr[1]) || 8 : row?.[idOf(i)] || 6) });
    }
    n += wallWelds(w, faces, { P: (s, e, off) => at(s, e, off / IN), v3: d => dir(d[0], d[1]), U3: dir(1, 0), N, hd, S_COL, colW: i => (i === 0 || i === 20 ? 1.5625 : 2.6667), src: SRC, det: '1-B2-69 .. 99', colName: i => `${idOf(i)}B`, st: { mat: MAT }, bare });
  }
  // the webs' and stems' fillets along the face plates: 5/8" over the last 2'-0" (F's stems 1'-0"), 5/16" between
  for (const p of data.plates as (Face | Web | Span | BoltP)[]) {
    if (p.k !== 'web') continue;
    const { at, dir, N } = frame(p.w), X = dir(p.a[0], p.a[1]), Pv = dir(-p.a[1], p.a[0]), o = at(p.O[0], p.O[1], 0), O: V3 = [o[0] + Pv[0] * p.off, o[1] + Pv[1] * p.off, o[2] + Pv[2] * p.off];
    const e = (p.poly as P2[]).filter(q => Math.abs(Math.abs(q[1]) - hd) < 1e-3); if (e.length !== 2 || O[1] + X[1] * Math.max(e[0][0], e[1][0]) < yOf(242)) continue;
    const x0 = Math.min(e[0][0], e[1][0]), x1 = Math.max(e[0][0], e[1][0]), sg = Math.sign(e[0][1]), L = x1 - x0, eL = /:[FC]\d/.test(p.tag) ? 1 : 2;
    const runs: [number, number, number][] = L <= 2 * eL + 0.1 ? [[x0, x1, 10]] : [[x0, x0 + eL, 10], [x0 + eL, x1 - eL, 5], [x1 - eL, x1, 10]];
    for (const [r0, r1, sz] of runs) for (const side of [-1, 1]) {
      const a = sz / 192, xm = (r0 + r1) / 2, q = side * p.t / 2;
      polyPlate(w, [O[0] + X[0] * xm, O[1] + X[1] * xm, O[2] + X[2] * xm], N, Pv, [[sg * hd, q], [sg * (hd - a), q], [sg * hd, q + side * a]], r1 - r0,
        { mat: MAT, faces: BEAD, src: `${SRC}: ${p.src.split(';')[0]}: its fillet weld to the face plate, ${sz === 10 ? '5/8" at the ends' : '5/16"'} (as Tower A's typical plans, 1-A2-46 .. 57)`, tag: p.tag.replace(/:\w+$/, ':weld') });
    }
  }
  return n;
}

// ------------------------------------------------------------------ SPANDREL C (Floor 1; 1-B2-55 .. 57, 100 .. 102)
// PL1 (1", C46 1 1/4") on the outside of the columns from column centre to column centre (details 1 .. 3), El 304.25 - 309.25;
// PL2 flanges (5" x 1 3/8": C11 / C21 / C41 / C411 / C413; 6" x 1 1/4": C45 .. C459, C46 6" x 1 1/2") 3" in from the top and bottom
// edges, stopping 3" short of the columns with a 5" taper; pipe sleeves through both plates, 3" proud of each face (18" O.D.;
// C411's 20" and 24" by sections g-g, h-h), their wall 3/8" ASSUMED.  C46's insert plates at 142 / 145 (1-B2-57 section d-d) not yet.
function buildSpandrel(w: World, p: Span, at: (s: number, e: number, d: number) => V3, dir: (a: number, b: number) => V3, N: V3) {
  const U = dir(1, 0), UP: V3 = [0, 1, 0], NS = 96, src = `${SRC}: ${p.src}`, tag = p.tag;
  const lo = Math.min(p.s0, p.s1), hi = Math.max(p.s0, p.s1), hd = 13.5;
  const wallPlate = (poly: P2[], off: number, t: number, s: string, tg: string, texel?: number) => polyPlate(w, at(0, 0, off), U, UP, poly, t, { mat: MAT, src: s, tag: tg, texel });
  const holes = (p.pipes ?? []).map(([s, dep, od]) => [s, p.top - dep, od / 24] as [number, number, number]).sort((a, b) => a[0] - b[0]);
  for (const sg of [-1, 1]) {
    const off = sg * (hd + p.t1 / 2), t = p.t1 * IN, s1 = `${src}; face plate PL1 ${p.t1}"`;
    const rect = (x0: number, x1: number, e0: number, e1: number) => { if (x1 - x0 > 1e-5 && e1 - e0 > 1e-5) wallPlate([[x0, e0], [x1, e0], [x1, e1], [x0, e1]], off, t, s1, tag + ':pl1'); };
    let cur = lo;
    for (const [hs, he, R] of holes) {
      rect(cur, hs - R, p.bot, p.top); rect(hs - R, hs + R, p.bot, he - R); rect(hs - R, hs + R, he + R, p.top);
      for (let j = 0; j < NS; j++) {   // the plate round the hole in 96 sectors, each closed by the sleeve's chord
        const t0 = (2 * Math.PI * j) / NS, t1 = (2 * Math.PI * (j + 1)) / NS;
        const sqr = (a: number): P2 => { const c = Math.cos(a), sn = Math.sin(a), m = R / Math.max(Math.abs(c), Math.abs(sn)); return [hs + c * m, he + sn * m]; };
        const tm = Math.round(((t0 + t1) / 2 - Math.PI / 4) / (Math.PI / 2) - 0.5) * (Math.PI / 2) + Math.PI / 4;
        const pts: P2[] = [[hs + R * Math.cos(t0), he + R * Math.sin(t0)], sqr(t0)];
        if (tm > t0 + 1e-9 && tm < t1 - 1e-9) pts.push(sqr(tm));
        pts.push(sqr(t1), [hs + R * Math.cos(t1), he + R * Math.sin(t1)]);
        wallPlate(pts, off, t, s1 + ' (round the pipe)', tag + ':pl1', 1 / 12);
      }
      cur = hs + R;
    }
    rect(cur, hi, p.bot, p.top);
  }
  for (const [hs, he, R] of holes) for (const sg of [-1, 1]) {
    const ctr = at(hs, he, sg * (hd + p.t1 / 2)), tw = 0.375 * IN, ri = R - tw, cs = Math.cos(Math.PI / NS), sn = Math.sin(Math.PI / NS);
    for (let j = 0; j < NS; j++) {
      const th = (2 * Math.PI * (j + 0.5)) / NS, rad = dir(Math.cos(th), Math.sin(th)), tan = dir(-Math.sin(th), Math.cos(th));
      polyPlate(w, ctr, tan, rad, [[-sn * ri, cs * ri], [sn * ri, cs * ri], [sn * R, cs * R], [-sn * R, cs * R]], (p.t1 + 6) * IN,
        { mat: MAT, src: `${src}; ${Math.round(R * 24)}" O.D. pipe sleeve (1-B2-56 / 57 / 102; wall 3/8" ASSUMED), 3" proud of each face`, tag: tag + ':pipe', texel: 1 / 12 });
    }
  }
  // the flanges between the columns
  const [fw, ft] = p.flange;
  for (let i = 0; i + 1 < S_COL.length; i++) {
    if (S_COL[i] < lo - 1e-3 || S_COL[i + 1] > hi + 1e-3) continue;
    const s0 = S_COL[i] + colW(i) / 2, s1 = S_COL[i + 1] - colW(i + 1) / 2, L = s1 - s0, g = 3 * IN, lt = 5 * IN, Wd = fw * IN, Fd = hd * IN;   // typical plan: 3" off, 5" corner cut (v2.2.9)
    for (const el of [p.top - 3 * IN - ft * IN / 2, p.bot + 3 * IN + ft * IN / 2]) for (const sg of [-1, 1]) {
      const poly: P2[] = sg > 0 ? [[g, Fd], [L - g, Fd], [L - g - lt, Fd - Wd], [g + lt, Fd - Wd]] : [[g, -Fd], [g + lt, -Fd + Wd], [L - g - lt, -Fd + Wd], [L - g, -Fd]];
      polyPlate(w, at(s0, el, 0), U, N, poly, ft * IN, { mat: MAT, src: `${src}; flange PL2 ${fw}" x ${ft}", 3" from the edge, 3" off the column faces with its corners cut back 5" (the typical plan; v2.2.9, the user)`, tag: tag + ':fl' });
    }
  }
}

// ------------------------------------------------------------------ THE CORNERS (1-B2-51 .. 53 sections A-A, B-B, C-C)
// Across each chamfer, from the inner corner of the x01 column to that of the next wall's x59, 6'-11" each way from the reference
// lines (as Tower A's): channels at H, X, E, D, turned out with returns and 3/8" fillets (v2.14.7; src/building/wall_corners.ts; sizes: "see elev. SB-125 .. 128", not legible on the scans: Tower A's 12C20.7 at H,
// 18C42.7 above, ASSUMED); the Floor 1 corner plate 1" with 3/4" plates 1" in from its edges, turned in (section B-B), top 9" under
// Floor 1; its depth "see elev. SB-125 .. 128" (v2.0.40, read off them at the user's call): the north wall's (200, SB-126) two corners
// 1'-0", drawn short in revision clouds at both ends of SB-126 and at SB-125's right end (as Tower A's NE, SA-125 / 126); SB-127's
// left end draws the NE one full depth, SB-126 governs (the north wall's own sheet, and the user); the south corners (SB-127 right /
// SB-128, SB-125 left / SB-128 right) the spandrel's full 5'-0".
function buildCorners(w: World) {
  const F = cols.frames as Record<string, { u: number[]; n: number[]; R: number }>, [CX, CZ] = cols.centre, LV = data.levels as Record<string, number>;
  const walls = [100, 200, 300, 400].map(id => { const f = F[String(id)]; return { id, u: f.u, n: f.n, p: (s: number): [number, number] => [CX + s * f.u[0] + f.R * f.n[0], CZ + s * f.u[1] + f.R * f.n[1]] }; });
  wallCorners(w, { walls, centre: [CX, CZ], S_COL, colW, D: 27 * IN, levels: [LV.H, LV.X, LV.E, LV.D], src: SRC, secB: '1-B2-52', secC: '1-B2-53', depth: id => (id === 200 || id === 300 ? 1 : 5),
    dpS: d => (d === 1 ? `1'-0" deep (the north wall's corners: SB-126 both ends, SB-125 right, in revision clouds)` : `5'-0" deep (SB-125 .. 128)`), tag: (id, part) => `towerB:corner:${id}:${part.replace(/^f1/, '')}` });
}
