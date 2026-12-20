// TOWER A — THE EXTERIOR WALL BELOW THE TREES: struts, cross bracing, the Floor 1 spandrel (the perimeter columns themselves:
// src/building/tower_a_columns.ts, v2.0.15).
// Sources (the originals; the user, v2.0.10: plans supersede photos this round):
//   SA-125 .. SA-128  "Exterior wall to Floor 9", elevations of walls 100 (N), 200 (E), 300 (S), 400 (W), seen from inside;
//                      the four are drawn alike: columns at 10'-0" (103 .. 157), 101 / 159 at 6'-8" beyond, the corner 6'-11" further
//   Drawing Book 1, section A2 ("Exterior wall to El. 363"):
//     1-A2-2   column schedule, wall 100: every column in two pieces, El 240.67 (top of base plate) - 287.00 - 318.00
//     1-A2-18 / 19 / 20 / 22  column types: 1000 / 8000 (101, 159) 1'-6 3/4" x 2'-3"; 2000 (the rest) 2'-8" x 2'-3"; plate thicknesses
//     1-A2-10  strut / spandrel schedule (C, D, E, F, H), 1-A2-11 bracing schedule (G101A .. G126A, lengths workpoint to workpoint)
//     1-A2-45 / 46 spandrel C41 (Floor 1): two 1" plates 5'-0" deep on the wall faces, 5" x 1 3/8" flanges top and bottom
//     1-A2-47 .. 55  struts: D41 1'-6" x 1 1/2" flanges, E41/42 and H41 1'-0" x 1 1/2", web 3/4"; F21/22/41 two tees (1'-0" x 1 1/4"
//                    on the faces, 4" x 3/4" stems), all 2'-3" overall (the columns' depth)
//     1-A2-56 / 57  bracing type G: built-up H, 1'-6" flanges on the wall faces (1 1/4" .. 1 1/2"), 3/4" web, 2'-3" overall
// Workpoints (SA-125's dimensions under each level, checked against every length in 1-A2-11 to under 1/2"):
//   H El 242 - 8" = 241.333, the X crossings El 262.083 (264 - 1'-11"), E El 284 - 1'-4" = 282.667, D El 294 - 1'-0 1/2" = 292.958.
//   The X's cross on columns 106, 118, 130, 142, 154; their arms reach H and E on columns 112, 124, 136, 148; the long arms carry on
//   past E to D (G102A, G104A, G107A, G109A, 43'-0 9/16"), with short V's (G111A .. G116A) up to D beside them.
// v2.6.9: walls 200 .. 400 by their own schedules (1-A2-12 .. 17) and elevations (SA-126 .. 128): walls 300 and 400 carry wall 100's
// braces; wall 200's differ at 224, where the long arm falls from D at 221 (G205A, G204A and G213A clouded on SA-126), and each wall has
// its own running diagonals at the X's (details 17 .. 20).  The columns' plates follow each wall's own schedule (1-A2-2..5, v2.0.15).
// v2.6.9, the joints' welds.  Nothing at these joints is bolted but the web laps: the face plates are fillet-welded to the columns
// (Weld No. 1, its size per column in the schedules; on the column's face along the plate's edges, and along the column's two sides
// behind the plate), butted to each other with full-penetration groove welds (details 1 .. 23), and the webs, stems and spandrel
// flanges are fillet-welded to them both sides (5/16", 5/8" at the ends: 24" for D and G, 12" for C and F; E and H as D, ASSUMED).
// The face plates (PL1) of the struts, the spandrel and the braces sit on the outside of the columns (the user, v2.0.11; the typical
// plans 1-A2-46 .. 57 draw them past the column faces), so a brace reads as one unit across the columns; webs, stems and inner
// flanges (PL2) fill only the gaps between the columns.  Brace flanges 1 1/2" (the user); where brace arms meet they are cut to the
// joint details (1-A2-60 .. 66, v2.0.13).
import { yOf } from '../core/units';
import { FACE, type World } from '../world/world';
import { plateAlong } from '../gen/steel';
import { polyPlate, clip2, type P2 } from '../gen/plate';
import type { V3 } from '../core/math';
import { boltAlong } from '../gen/bolt';

export const EXT = { baseEl: 240 + 8 / 12, topEl: 318, H: 241 + 4 / 12, X: 262 + 1 / 12, E: 282 + 8 / 12, D: 292 + 11.5 / 12 };
const SRC = 'SA-125..128 + Drawing Book 1 (1-A2)';
const IN = 1 / 12;
/** a fillet weld's built faces: its sloping face (a cut, always built) and its two ends; the two legs lie on the steel */
const BEAD = FACE.PZ | FACE.NZ;

const S_COL = [-96.667, ...Array.from({ length: 19 }, (_, i) => -90 + 10 * i), 96.667];   // 101, 103 .. 157, 159

// the walls: p(s) along the wall seen from inside (101 at the left), n = outward normal
const WALLS = [
  { id: 100, p: (s: number): [number, number] => [s, -103.5838], u: [1, 0], n: [0, -1] },
  { id: 200, p: (s: number): [number, number] => [103.5835, s], u: [0, 1], n: [1, 0] },
  { id: 300, p: (s: number): [number, number] => [-s, 103.5838], u: [-1, 0], n: [0, 1] },
  { id: 400, p: (s: number): [number, number] => [-103.5835, -s], u: [0, -1], n: [-1, 0] },
];

// bracing, wall 100 (1-A2-11): [name, s0, level0, s1, level1, PL1 thickness"]
type L = 'H' | 'X' | 'E' | 'D';
const BRACES: [string, number, L, number, L, number][] = [
  ['G101A', -96.667, 'E', -80, 'X', 1.25], ['G102A', -80, 'X', -50, 'D', 1.25], ['G103A', -60, 'E', -40, 'X', 1.25], ['G104A', -40, 'X', -10, 'D', 1.25],
  ['G105A', -20, 'E', 0, 'X', 1.25], ['G106A', 0, 'X', 20, 'E', 1.25], ['G107A', 10, 'D', 40, 'X', 1.375], ['G108A', 40, 'X', 60, 'E', 1.25],
  ['G109A', 50, 'D', 80, 'X', 1.5], ['G110A', 80, 'X', 96.667, 'E', 1.25],
  ['G111A', -96.667, 'E', -90, 'D', 1.25], ['G112A', -70, 'D', -60, 'E', 1.25], ['G113A', -30, 'D', -20, 'E', 1.25], ['G114A', 20, 'E', 30, 'D', 1.25],
  ['G115A', 60, 'E', 70, 'D', 1.25], ['G116A', 90, 'D', 96.667, 'E', 1.25],
  ['G117A', -96.667, 'H', -80, 'X', 1.25], ['G118A', -80, 'X', -60, 'H', 1.25], ['G119A', -60, 'H', -40, 'X', 1.25], ['G120A', -40, 'X', -20, 'H', 1.25],
  ['G121A', -20, 'H', 0, 'X', 1.25], ['G122A', 0, 'X', 20, 'H', 1.25], ['G123A', 20, 'H', 40, 'X', 1.25], ['G124A', 40, 'X', 60, 'H', 1.375],
  ['G125A', 60, 'H', 80, 'X', 1.25], ['G126A', 80, 'X', 96.667, 'H', 1.5],
];

// wall 200 (1-A2-13, SA-126): as wall 100 but these three
const BRACES_200: typeof BRACES = BRACES.map(b => b[0] === 'G104A' ? ['G104A', -40, 'X', -20, 'E', 1.25] : b[0] === 'G105A' ? ['G105A', -30, 'D', 0, 'X', 1.375] : b[0] === 'G113A' ? ['G113A', -20, 'E', -10, 'D', 1.25] : b);

// Weld No. 1 in sixteenths of an inch, at columns x01, x03 .. x57, x59 (1-A2-10, 12, 14, 16); 0: no column of that member listed there
const wd = (t: string) => t.split(' ').map(Number);
const WELD1: Record<number, Record<'C' | 'D' | 'E' | 'F', number[]>> = {
  100: { C: wd('8 8 11 12 12 14 18 16 13 16 19 16 13 14 16 14 11 12 11 8 8'), D: wd('8 8 9 8 9 8 11 9 9 9 11 9 9 9 11 9 9 8 9 8 8'),
    E: wd('10 6 6 6 10 8 8 8 10 8 8 8 10 8 8 8 10 6 6 6 10'), F: wd('5 5 0 6 8 8 0 8 8 8 0 8 8 8 0 8 8 6 0 5 5') },
  200: { C: wd('8 8 10 10 10 12 13 13 12 13 15 14 12 13 15 13 10 10 10 8 8'), D: wd('10 8 10 8 8 8 11 9 9 9 12 10 9 10 12 10 9 8 9 8 10'),
    E: wd('10 6 6 6 8 6 6 6 8 6 6 6 8 6 6 6 8 6 6 6 10'), F: wd('5 5 0 5 5 5 0 5 5 5 0 5 5 5 0 5 5 5 0 5 5') },
  300: { C: wd('8 8 11 11 11 14 16 15 13 16 19 16 13 16 18 15 12 12 11 8 8'), D: wd('8 8 8 8 8 9 10 9 9 10 11 9 9 9 11 9 9 8 9 8 8'),
    E: wd('10 6 6 6 10 8 8 8 10 8 8 8 10 8 8 8 10 6 6 6 10'), F: wd('5 5 0 6 8 8 0 8 8 8 0 8 8 8 0 8 8 6 0 5 5') },
  400: { C: wd('8 8 10 10 10 13 15 14 12 14 15 13 12 13 14 12 10 10 10 8 8'), D: wd('8 8 9 8 9 11 12 9 9 9 12 9 9 9 11 8 10 8 10 8 10'),
    E: wd('10 6 6 6 8 6 6 6 8 6 6 6 8 6 6 6 8 6 6 6 10'), F: wd('5 5 0 5 5 5 0 5 5 5 0 5 5 5 0 5 5 5 0 5 5') },
};
// the braces' (1-A2-11, 13, 15, 17): G#01A .. G#16A, at each column from the arm's left end to its right end; G#17A .. G#26A by column
const WELD_G: Record<number, string> = {
  100: '10 6 6|6 6 10 8|10 8 8|8 8 10 9|10 8 8|8 8 10|9 10 8 8|8 8 10|9 10 6 6|6 6 10|10 8|8 10|9 10|10 9|10 8|8 10',
  200: '10 6 6|6 6 8 6|8 6 6|6 6 8|9 8 6 6|6 6 8|10 8 6 6|6 6 8|10 8 6 6|6 6 10|10 8|8 8|8 9|8 10|8 8|8 10',
  300: '10 6 6|6 6 10 9|10 8 8|8 8 10 10|10 8 8|8 8 10|9 10 8 8|8 8 10|9 10 6 6|8 8 10|10 8|8 10|9 10|10 9|10 8|8 10',
  400: '10 6 6|6 6 8 11|8 6 6|6 6 8 9|8 6 6|6 6 8|9 8 6 6|6 6 8|8 8 6 6|6 6 10|10 8|8 8|9 8|8 9|8 8|8 10',
};
const WELD_LOW = wd('6 6 6 6 6 8 8 8 8 8 8 8 8 8 8 8 8 6 6 6 6');   // walls 100, 300: 3/8" at 103 .. 109 and 151 .. 157, 1/2" between; 200, 400: 3/8"

export function buildTowerA_extWall(w: World) {
  const Y = yOf;
  const D = 2.2495;                 // the wall's depth: the columns' (2'-3")
  const notes: string[] = [];
  const colW = (i: number) => (i === 0 || i === 20 ? 1.5625 : 2.6667);   // along the wall
  let nBrace = 0, nStrut = 0, nWeld = 0;
  for (const W of WALLS) {
    const P = (s: number, el: number, off = 0): V3 => { const [x, z] = W.p(s); return [x + W.n[0] * off, Y(el), z + W.n[1] * off]; };
    const N: V3 = [W.n[0], 0, W.n[1]];
    // the columns themselves: src/building/tower_a_columns.ts (v2.0.15)
    const hd = D / 2, TW = 0.75 * IN, BW = 1.5, BTF = 1.5 * IN;   // web 3/4"; brace flanges 1'-6" x 1 1/2" (the user)
    const U3: V3 = [W.u[0], 0, W.u[1]], UP: V3 = [0, 1, 0];
    const v3 = (p: P2): V3 => [U3[0] * p[0], p[1], U3[2] * p[0]];   // a direction in the wall's plane
    const ST = { mat: 'steel_primer' };
    // ---------------------------------------------------------------- the joints (1-A2-60 .. 66, details 1 .. 23), in the wall's plane (s, El)
    type HP = [P2, number];   // keep n·p <= c
    type Arm = { name: string; a: P2; b: P2; d: P2; e: P2 };
    const arms = new Map<string, Arm>();
    for (const [name, s0, l0, s1, l1] of W.id === 200 ? BRACES_200 : BRACES) {
      const A: P2 = [s0, EXT[l0]], B: P2 = [s1, EXT[l1]], l = Math.hypot(B[0] - A[0], B[1] - A[1]), d: P2 = [(B[0] - A[0]) / l, (B[1] - A[1]) / l];
      arms.set(name, { name, a: A, b: B, d, e: [-d[1], d[0]] });
    }
    const near = (p: P2, q: P2) => Math.abs(p[0] - q[0]) < 1e-3 && Math.abs(p[1] - q[1]) < 1e-3;
    const away = (arm: Arm, m: P2): P2 => (near(arm.a, m) ? arm.d : [-arm.d[0], -arm.d[1]]);
    const armsAt = (m: P2) => [...arms.values()].filter(r => near(r.a, m) || near(r.b, m));
    /** the side of an arm's edge that q is on, the arm itself excluded */
    const outside = (arm: Arm, q: P2): HP => {
      const sg = Math.sign((q[0] - arm.a[0]) * arm.e[0] + (q[1] - arm.a[1]) * arm.e[1]), n: P2 = [-sg * arm.e[0], -sg * arm.e[1]];
      return [n, n[0] * arm.a[0] + n[1] * arm.a[1] - BW / 2];
    };
    const ends = new Map<string, HP[]>([...arms.keys()].map(k => [k, []]));
    const cut = (name: string, h: HP) => ends.get(name)!.push(h);
    const CF = 97.448 - 7 * IN;   // the vertical cut at the corner columns: 7" in from their corner-side face (details 11, 12, 21, 22)
    // corner columns 101 / 159 at E (details 11, 12): the arms stop at the E strut's top and bottom edges and 7" in from the corner face
    for (const [sx, up, dn] of [[-96.667, 'G111A', 'G101A'], [96.667, 'G116A', 'G110A']] as [number, string, string][]) {
      const v: HP = sx < 0 ? [[-1, 0], CF] : [[1, 0], CF];
      cut(up, [[0, -1], -(EXT.E + 0.5)]); cut(up, v); cut(dn, [[0, 1], EXT.E - 0.5]); cut(dn, v);
    }
    // corner columns at H (details 21, 22): cut at the finish line (El 240'-8", the base plate) and 7" in from the corner face
    for (const [sx, nm] of [[-96.667, 'G117A'], [96.667, 'G126A']] as [number, string][]) { cut(nm, [[0, -1], -EXT.baseEl]); cut(nm, sx < 0 ? [[-1, 0], CF] : [[1, 0], CF]); }
    // the V's at H on 112, 124, 136, 148 (detail 23): the two arms butt on the column centre line, cut at the finish line
    for (const sx of [-60, -20, 20, 60]) for (const r of armsAt([sx, EXT.H])) {
      const dir = away(r, [sx, EXT.H]); cut(r.name, dir[0] < 0 ? [[1, 0], sx] : [[-1, 0], -sx]); cut(r.name, [[0, -1], -EXT.baseEl]);
    }
    // tops at D (details 7 .. 10): cut along the D strut's underside (D41 1'-6" deep)
    for (const r of arms.values()) if (r.a[1] === EXT.D || r.b[1] === EXT.D) cut(r.name, [[0, 1], EXT.D - 0.75]);
    // the X's (details 17 .. 20): one diagonal runs through (its two arms mitred on the workpoint), the other's arms stop at its edges
    // (the schedules' details at 106, 118, 130, 142, 154: wall 100 17 19 20 19 18, wall 200 17 19 19 19 18, walls 300 and 400 17 20 20 20 18)
    const XD = W.id === 100 ? [19, 20, 19] : W.id === 200 ? [19, 19, 19] : [20, 20, 20];
    const XS: [number, 'rise' | 'fall'][] = [[-80, 'fall'], ...XD.map((d, i) => [-40 + 40 * i, d === 19 ? 'rise' : 'fall'] as [number, 'rise' | 'fall']), [80, 'rise']];
    const rising = (r: Arm) => r.d[0] * r.d[1] > 0;
    for (const [sx, cont] of XS) {
      const m: P2 = [sx, EXT.X], at = armsAt(m), C = at.filter(r => rising(r) === (cont === 'rise')), O2 = at.filter(r => !C.includes(r));
      const [c1, c2] = C, d1 = away(c1, m), d2 = away(c2, m);
      for (const [r, da, db] of [[c1, d1, d2], [c2, d2, d1]] as [Arm, P2, P2][]) {
        const nn: P2 = [db[0] - da[0], db[1] - da[1]], l = Math.hypot(...nn); cut(r.name, [[nn[0] / l, nn[1] / l], (nn[0] * m[0] + nn[1] * m[1]) / l]);
      }
      for (const r of O2) { const dq = away(r, m), q: P2 = [m[0] + dq[0] * 3, m[1] + dq[1] * 3]; for (const c of C) cut(r.name, outside(c, q)); }
    }
    // the E crossings (details 13, 14) on 112, 124 (G102A, G104A run through), 136, 148 (G107A, G109A)
    const EX: [number, string][] = [[-60, 'G102A'], [-20, W.id === 200 ? 'G105A' : 'G104A'], [20, 'G107A'], [60, 'G109A']];
    for (const [sx, through] of EX) {
      const m: P2 = [sx, EXT.E], C = arms.get(through)!;
      for (const r of armsAt(m)) { const dq = away(r, m), q: P2 = [m[0] + dq[0] * 3, m[1] + dq[1] * 3]; cut(r.name, outside(C, q)); }
    }
    // a strut's end at a node: the arms on its side cut it (details 13, 17 .. 23); none where it ends on a column centre line
    const strutEnd = (lv: 'H' | 'X' | 'E' | 'D', sx: number, side: number): HP[] => {
      const m: P2 = [sx, EXT[lv]], q: P2 = [sx + side * 3, EXT[lv]];
      if (lv === 'D' || (lv === 'E' && Math.abs(sx) > 90)) return [];
      if (lv === 'X' && Math.abs(sx) > 90) return [];
      const at = armsAt(m).filter(r => away(r, m)[0] * side > 0);
      const thr = lv === 'E' ? EX.find(([x]) => x === sx) : undefined;
      if (thr) at.push(arms.get(thr[1])!);
      return at.map(r => outside(r, q));
    };
    // a plate from a 2D polygon in the wall's plane (s, El), `off` out from the wall's centre plane
    const wallPlate = (poly: P2[], off: number, t: number, src: string, tag: string, texel?: number) => polyPlate(w, P(0, 0, off), U3, UP, poly, t, { ...ST, src, tag, texel });
    const clipAll = (poly: P2[], hps: HP[]) => hps.reduce((pl, [n, c]) => (pl.length >= 3 ? clip2(pl, n, c) : pl), poly);
    // a web half / stem / inner flange: welded to the face plate at v = sg * F, between two column faces L apart; stops g short of each
    // and widens over lt to Wd (the typical plans' 3" + 9 1/4", 4" or 5"); one piece, its tapers exact
    const taper = (O3: V3, X3: V3, V3d: V3, L: number, g: number, lt: number, Wd: number, F: number, sg: number, t: number, src: string, tag: string) => {
      const poly: P2[] = sg > 0 ? [[g, F], [L - g, F], [L - g - lt, F - Wd], [g + lt, F - Wd]] : [[g, -F], [g + lt, -F + Wd], [L - g - lt, -F + Wd], [L - g, -F]];
      polyPlate(w, O3, X3, V3d, poly, t, { ...ST, src, tag });
      // its fillet welds to the face plate, both sides
      if (Math.max(O3[1], O3[1] + X3[1] * L) < Y(242)) return;   // H's, in the encasement
      const Z: V3 = [X3[1] * V3d[2] - X3[2] * V3d[1], X3[2] * V3d[0] - X3[0] * V3d[2], X3[0] * V3d[1] - X3[1] * V3d[0]];
      const eL = /:(F|C):/.test(tag) ? 1 : 2, runs: [number, number, number][] = L - 2 * g <= 2 * eL + 0.1 ? [[g, L - g, 10]] : [[g, g + eL, 10], [g + eL, L - g - eL, 5], [L - g - eL, L - g, 10]];
      const wt = tag.replace(/:(web|stem|fl)$/, ':weld');
      for (const [x0, x1, sz] of runs) for (const side of [-1, 1]) {
        const a = sz / 192, xm = (x0 + x1) / 2, q = side * t / 2;
        polyPlate(w, [O3[0] + X3[0] * xm, O3[1] + X3[1] * xm, O3[2] + X3[2] * xm], V3d, Z, [[sg * F, q], [sg * (F - a), q], [sg * F, q + side * a]], x1 - x0,
          { ...ST, faces: BEAD, src: `${src.split(';')[0]}: its fillet weld to the face plate, ${sz === 10 ? '5/8" at the ends' : '5/16"'} (typical plans 1-A2-46 .. 57)`, tag: wt });
      }
    };
    // the face plates as built, for Weld No. 1 and the butt seams (below)
    type Face = { poly: P2[]; t: number; nm: string; tag: string; sz: (i: number) => number };
    const faces: Face[] = [];
    const PIECES = [[0, 4], [4, 8], [8, 12], [12, 16], [16, 20]], PIECES_F = [[0, 2], [2, 6], [6, 10], [10, 14], [14, 18], [18, 20]];
    // ---------------------------------------------------------------- STRUTS (1-A2-10; D41 1-A2-47/48, E41/42 49/50, F21/22/41 51..53, H41 54/55)
    const struts: ['D' | 'E' | 'X' | 'H', string, number, number, boolean][] = [['D', 'D', 1.5, 1.5, false], ['E', 'E', 1.0, 1.5, false], ['X', 'F', 1.0, 1.25, true], ['H', 'H', 1.0, 1.5, false]];
    for (const [lv, nm, h, tfi, tee] of struts) {
      const el = EXT[lv], tf = tfi * IN;
      (tee ? PIECES_F : PIECES).forEach(([i0, i1], k) => {
        const sa = S_COL[i0], sb = S_COL[i1];
        const poly = clipAll([[sa, el - h / 2], [sb, el - h / 2], [sb, el + h / 2], [sa, el + h / 2]], [...strutEnd(lv, sa, 1), ...strutEnd(lv, sb, -1)]);
        const id = `${nm}${W.id / 100}${String(k + 1).padStart(2, '0')}A`;
        if (nm !== 'H') faces.push({ poly, t: tf, nm: `strut ${id}`, tag: `strut:${W.id}:${nm}:weld`, sz: i => WELD1[W.id][nm as 'D' | 'E' | 'F'][i] || 6 });
        for (const sg of [-1, 1]) wallPlate(poly, sg * (hd + tf / 2), tf, `${SRC}: strut ${id} face plate PL1 ${h * 12}" x ${tfi}", outside the columns; its ends as details 4 .. 23`, `strut:${W.id}:${nm}:pl`);
      });
      for (let i = 0; i + 1 < S_COL.length; i++) {
        const s0 = S_COL[i] + colW(i) / 2, s1 = S_COL[i + 1] - colW(i + 1) / 2, L = s1 - s0;
        // the lap's bolts (section b-b, typical plan): 3/4" A325 in 1" x 1 3/4" slots (friction), on the strut's centre line, the first
        // 3" past the corner cut (3" + 9 1/4" + 3" = 1'-3 1/4" from each column face), 5 equal spaces for 10'-0" columns, 3 for 6'-8"
        if (!tee) {
          const n = S_COL[i + 1] - S_COL[i] > 8 ? 5 : 3, a0 = 15.25 * IN, sp = (L - 2 * a0) / n;
          for (let k = 0; k <= n; k++) boltAlong(w, P(s0 + a0 + k * sp, el + TW, 0), [0, -1, 0], U3, 2 * TW, 0.75,
            { ...ST, src: `${SRC}: strut ${nm} web lap, 3/4" A325 in 1" x 1 3/4" slotted holes (friction), ${n} equal spaces (typical plan)`, tag: `strut:${W.id}:${nm}:bolt` });
        }
        if (!tee) for (const sg of [-1, 1])   // section b-b: the web in two halves lapped 2 1/2" past the centre, one on the other
          taper(P(s0, el + (sg > 0 ? -TW / 2 : TW / 2), 0), U3, [W.n[0], 0, W.n[1]], L, 3 * IN, 9.25 * IN, hd + 2.5 * IN, hd, sg, TW, `${SRC}: strut ${nm} web half 3/4" (PL2), lapped and bolted at the centre; typical plan (1-A2-48 / 50 / 55): 3" off the column face at the face plate, its corner cut back 9 1/4" to the lap`, `strut:${W.id}:${nm}:web`);
        else for (const sg of [-1, 1])        // F: two tees, no web between them (1-A2-53 section b-b)
          taper(P(s0, el, 0), U3, [W.n[0], 0, W.n[1]], L, 3 * IN, 4 * IN, 4 * IN, hd, sg, TW, `${SRC}: strut F stem 4" x 3/4" (PL2; no web: 1-A2-53); typical plan: 3" off the column face, its corner cut back 4"`, `strut:${W.id}:F:stem`);
      }
    }
    // ---------------------------------------------------------------- SPANDREL C (Floor 1; 1-A2-45 / 46 / 67, SA-125)
    // top 9" under Floor 1 (El 309'-3"), 5'-0" deep; PL1 1" on the faces outside the columns, pieces C#01A .. C#05A (ends on the column
    // centre lines, details 1 .. 3); PL2 5" x 1 3/8" inside each, 3" in from its top and bottom edges, stopping 3" short of the columns
    // with a 5" taper; no web.  Types C411 .. C414 carry 18" O.D. standard pipe sleeves through both plates, 3" proud of each face.
    const SP_TOP = 309.25, SP_BOT = SP_TOP - 5, R = 0.75, NS = 96;
    const HOLES: Record<number, Record<number, [number, number][]>> = {   // wall -> piece -> [s, El of the hole's centre]
      200: { 0: [[-85, SP_TOP - 2.5], [-75, SP_TOP - 2.5], [-65, SP_TOP - 2.5]] },
      400: {
        1: [-36.667, -33.333, -26.667, -23.333].map(x => [x, SP_TOP - 34 / 12] as [number, number]),
        2: [-16.667, -13.333, -6.667, -3.333, 3.333, 6.667, 13.333, 16.667].map(x => [x, SP_TOP - 34 / 12] as [number, number]),
        3: [23.333, 26.667, 33.333, 36.667, 45].map(x => [x, SP_TOP - 34 / 12] as [number, number]),
      },
    };
    const TYPE_C: Record<string, string> = { '200:0': 'C411', '400:1': 'C412', '400:2': 'C413', '400:3': 'C414' };
    PIECES.forEach(([i0, i1], k) => {
      const holes = (HOLES[W.id]?.[k] ?? []).slice().sort((x, y) => x[0] - y[0]);
      const type = TYPE_C[`${W.id}:${k}`] ?? 'C41', nm = `C${W.id / 100}0${k + 1}A`;
      const src = `${SRC}: spandrel ${nm} type ${type} face plate PL1 1"`, tag = `spandrel:${W.id}:${nm}:pl`;
      faces.push({ poly: [[S_COL[i0], SP_BOT], [S_COL[i1], SP_BOT], [S_COL[i1], SP_TOP], [S_COL[i0], SP_TOP]], t: IN, nm: `spandrel ${nm}`, tag: `spandrel:${W.id}:${nm}:weld`, sz: i => WELD1[W.id].C[i] });
      for (const sg of [-1, 1]) {
        const off = sg * (hd + 0.5 * IN);
        const rect = (x0: number, x1: number, e0: number, e1: number) => { if (x1 - x0 > 1e-5 && e1 - e0 > 1e-5) wallPlate([[x0, e0], [x1, e0], [x1, e1], [x0, e1]], off, IN, src, tag); };
        let cur = S_COL[i0];
        for (const [hs, he] of holes) {
          rect(cur, hs - R, SP_BOT, SP_TOP);
          rect(hs - R, hs + R, SP_BOT, he - R); rect(hs - R, hs + R, he + R, SP_TOP);
          // the plate round the 18" hole: the square about it in 96 sectors, each closed against the hole by its chord (the sleeve's
          // own 96 sides, so plate and sleeve meet face to face)
          for (let j = 0; j < NS; j++) {
            const t0 = (2 * Math.PI * j) / NS, t1 = (2 * Math.PI * (j + 1)) / NS;
            const sqr = (t: number): P2 => { const c = Math.cos(t), sn = Math.sin(t), m = R / Math.max(Math.abs(c), Math.abs(sn)); return [hs + c * m, he + sn * m]; };
            const tm = Math.round(((t0 + t1) / 2 - Math.PI / 4) / (Math.PI / 2) - 0.5) * (Math.PI / 2) + Math.PI / 4;   // a square corner inside the sector?
            const pts: P2[] = [[hs + R * Math.cos(t0), he + R * Math.sin(t0)], sqr(t0)];
            if (tm > t0 + 1e-9 && tm < t1 - 1e-9) pts.push(sqr(tm));
            pts.push(sqr(t1), [hs + R * Math.cos(t1), he + R * Math.sin(t1)]);
            wallPlate(pts, off, IN, src + ' (round the pipe)', tag, 1 / 12);   // lit at 1" (small pieces)
          }
          cur = hs + R;
        }
        rect(cur, S_COL[i1], SP_BOT, SP_TOP);
      }
      // the sleeves: standard pipe 18" O.D., wall 3/8" (standard weight ASSUMED; the note's figure is illegible), 3" proud of both faces of each plate
      for (const [hs, he] of holes) for (const sg of [-1, 1]) {
        const ctr = P(hs, he, sg * (hd + 0.5 * IN)), tw = 0.375 * IN, ri = R - tw, cs = Math.cos(Math.PI / NS), sn = Math.sin(Math.PI / NS);
        for (let j = 0; j < NS; j++) {   // its corners on the hole's (the plate's chords), outside and in
          const th = (2 * Math.PI * (j + 0.5)) / NS, rad = v3([Math.cos(th), Math.sin(th)]), tan = v3([-Math.sin(th), Math.cos(th)]);
          polyPlate(w, ctr, tan, rad, [[-sn * ri, cs * ri], [sn * ri, cs * ri], [sn * R, cs * R], [-sn * R, cs * R]], 7 * IN, { ...ST, src: `${SRC}: spandrel ${nm} type ${type}: 18" O.D. pipe sleeve (1-A2-46 section c-c, 1-A2-67)`, tag: `spandrel:${W.id}:${nm}:pipe`, texel: 1 / 12 });
        }
      }
    });
    for (let i = 0; i + 1 < S_COL.length; i++) {
      const s0 = S_COL[i] + colW(i) / 2, s1 = S_COL[i + 1] - colW(i + 1) / 2;
      for (const el of [SP_TOP - 3 * IN - 1.375 * IN / 2, SP_BOT + 3 * IN + 1.375 * IN / 2]) for (const sg of [-1, 1])
        taper(P(s0, el, 0), U3, [W.n[0], 0, W.n[1]], s1 - s0, 3 * IN, 5 * IN, 5 * IN, hd, sg, 1.375 * IN, `${SRC}: spandrel C flange PL2 5" x 1 3/8"; typical plan (1-A2-46): 3" off the column face, its corner cut back 5"`, `spandrel:${W.id}:C:fl`);
    }
    // ---------------------------------------------------------------- BRACING (1-A2-11; type G 1-A2-56 / 57)
    // flanges PL1 1'-6" x 1 1/2" (the user) on the outside of the columns, workpoint to workpoint, their ends as the details cut them;
    // the web in two 3/4" halves lapped 2 1/2" past the centre (section a-a), only between the columns.  v2.2.9 (the user): every
    // web, stem and PL2 flange as the typical plans draw it, 3" off the column faces with its corners cut back (webs 9 1/4", F stems 4",
    // spandrel flanges 5"); v2.1.15 - v2.2.8 ran them square to the faces (wrong)
    const gaps = (a0: number, b0: number): [number, number][] => {
      const lo = Math.min(a0, b0), hi = Math.max(a0, b0), out: [number, number][] = [];
      let cur = lo;
      S_COL.forEach((c, j) => { const l = c - colW(j) / 2, r = c + colW(j) / 2; if (r <= cur || l >= hi) return; if (l > cur) out.push([cur, l]); cur = Math.max(cur, r); });
      if (cur < hi) out.push([cur, hi]);
      return out;
    };
    for (const r of arms.values()) {
      const nm = r.name.replace('1', String(W.id / 100));
      const src = `${SRC}: brace ${nm} type G (1-A2-${9 + W.id / 50}, 1-A2-57)`;
      const L = Math.hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]);
      const strip: P2[] = [[r.a[0] - r.d[0] * 3 - r.e[0] * BW / 2, r.a[1] - r.d[1] * 3 - r.e[1] * BW / 2], [r.b[0] + r.d[0] * 3 - r.e[0] * BW / 2, r.b[1] + r.d[1] * 3 - r.e[1] * BW / 2],
        [r.b[0] + r.d[0] * 3 + r.e[0] * BW / 2, r.b[1] + r.d[1] * 3 + r.e[1] * BW / 2], [r.a[0] - r.d[0] * 3 + r.e[0] * BW / 2, r.a[1] - r.d[1] * 3 + r.e[1] * BW / 2]];
      const poly = clipAll(strip, ends.get(r.name)!);
      const loc = poly.map(p => [(p[0] - r.a[0]) * r.d[0] + (p[1] - r.a[1]) * r.d[1], (p[0] - r.a[0]) * r.e[0] + (p[1] - r.a[1]) * r.e[1]] as P2);
      {
        const k = +r.name.slice(2, 4) - 1, cols = S_COL.map((c, i) => [c, i]).filter(([c]) => c > Math.min(r.a[0], r.b[0]) - 0.01 && c < Math.max(r.a[0], r.b[0]) + 0.01).map(([, i]) => i);
        const row = WELD_G[W.id].split('|')[k]?.split(' ').map(Number);
        if (row && row.length !== cols.length) throw new Error(`weld no. 1 of ${nm}: ${row.length} sizes for ${cols.length} columns`);
        faces.push({ poly, t: BTF, nm: `brace ${nm}`, tag: `brace:${W.id}:${r.name}:weld`, sz: i => row ? row[cols.indexOf(i)] ?? 6 : W.id % 200 === 0 ? 6 : WELD_LOW[i] });
      }
      for (const sg of [-1, 1]) polyPlate(w, P(r.a[0], r.a[1], sg * (hd + BTF / 2)), v3(r.d), v3(r.e), loc, BTF, { ...ST, src: src + ' flange PL1 1\'-6" x 1 1/2"', tag: `brace:${W.id}:${r.name}:pl` });
      void L;
      const elAt = (x: number) => r.a[1] + (r.b[1] - r.a[1]) * (x - r.a[0]) / (r.b[0] - r.a[0]);
      const ax = v3(r.d), N3: V3 = [W.n[0], 0, W.n[1]];
      const Z: V3 = [ax[1] * N3[2] - ax[2] * N3[1], ax[2] * N3[0] - ax[0] * N3[2], ax[0] * N3[1] - ax[1] * N3[0]];
      for (const [ga, gb] of gaps(r.a[0], r.b[0])) {
        const [sa, sb] = r.b[0] > r.a[0] ? [ga, gb] : [gb, ga];
        const pa = P(sa, elAt(sa)), pb = P(sb, elAt(sb)), Lg = Math.hypot(pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]);
        // the typical plan (1-A2-57, section a-a): each web half 3" (horizontally) off the column face at its face plate, its corner
        // cut back 9 1/4" to the lap; along the brace's axis those are 3" / cos and 9 1/4" / cos of its slope, the end square to the brace
        // with its nearest corner 3" off the face ((t/2) tan of the slope).  (v2.2.8 ran them to the faces: wrong, the user)
        const cs = Math.abs(r.d[0]), gEnd = 3 * IN / cs + (TW / 2) * Math.abs(r.d[1] / r.d[0]), lt = Math.min(9.25 * IN / cs, Math.max(0, (Lg - 2 * gEnd) / 2 - 0.05));
        if (Lg - 2 * gEnd < 0.1) continue;
        for (const sg of [-1, 1]) taper([pa[0] + Z[0] * sg * TW / 2, pa[1] + Z[1] * sg * TW / 2, pa[2] + Z[2] * sg * TW / 2], ax, N3, Lg, gEnd, lt, hd + 2.5 * IN, hd, sg, TW,
          src + ' web half 3/4" (PL2), between the columns; typical plan: 3" off the column faces, corners cut back 9 1/4"', `brace:${W.id}:${r.name}:web`);
        // the lap's bolts (1-A2-57 section a-a / typical plan): 3/4" A325 in slots, on the brace's centre line, the first 1'-3 1/4"
        // (horizontally) from each column face, 8 equal spaces for 10'-0" columns, 6 for 6'-8"; square to the web, through both halves
        {
          const n = Math.abs(sb - sa) > 6.2 ? 8 : 6, a0 = 15.25 * IN / cs, sp = (Lg - 2 * a0) / n;
          if (sp > 1.5 * IN) for (let k = 0; k <= n; k++) {
            const t = a0 + k * sp;
            boltAlong(w, [pa[0] + ax[0] * t + Z[0] * TW, pa[1] + ax[1] * t + Z[1] * TW, pa[2] + ax[2] * t + Z[2] * TW], [-Z[0], -Z[1], -Z[2]], ax, 2 * TW, 0.75,
              { ...ST, src: `${src} web lap, 3/4" A325 in slotted holes (friction), ${n} equal spaces (typical plan)`, tag: `brace:${W.id}:${r.name}:bolt` });
          }
        }
      }
      nBrace++;
    }
    // ---------------------------------------------------------------- WELD NO. 1 AND THE BUTT SEAMS (v2.6.9; details 1 .. 23)
    const E0 = 242;   // what is lower is in the encasement and the B6 slab
    /** the part [t0, t1] of a -> b inside a convex polygon */
    const within = (a: P2, b: P2, poly: P2[]): [number, number] | null => {
      let t0 = 0, t1 = 1, ar = 0; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; ar += p[0] * q[1] - q[0] * p[1]; }
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length], sg = ar > 0 ? 1 : -1, n: P2 = [sg * (q[1] - p[1]), sg * (p[0] - q[0])];   // outward
        if (Math.hypot(...n) < 1e-9) continue;
        const fa = n[0] * (a[0] - p[0]) + n[1] * (a[1] - p[1]), fb = n[0] * (b[0] - p[0]) + n[1] * (b[1] - p[1]);
        if (fa > 0 && fb > 0) return null;
        if (fa > 0) t0 = Math.max(t0, fa / (fa - fb)); else if (fb > 0) t1 = Math.min(t1, fa / (fa - fb));
      }
      return t1 - t0 > 1e-6 ? [t0, t1] : null;
    };
    const inch = (v: number): string => { const n = Math.round(v), g = [16, 8, 4, 2, 1].find(k => n % k === 0)!; return n >= 16 ? `1${n % 16 ? '-' + inch(n - 16) : '"'}` : `${n / g}/${16 / g}"`; };
    faces.forEach((F, fi) => {
      const ar = F.poly.reduce((s, p, i) => { const q = F.poly[(i + 1) % F.poly.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
      F.poly.forEach((a, k) => {
        let b = F.poly[(k + 1) % F.poly.length], a2 = a, L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 0.02) return;
        if (a[1] < E0 && b[1] < E0) return;
        if (a[1] < E0) a2 = [a[0] + (b[0] - a[0]) * (E0 - a[1]) / (b[1] - a[1]), E0]; else if (b[1] < E0) b = [b[0] + (a[0] - b[0]) * (E0 - b[1]) / (a[1] - b[1]), E0];
        L = Math.hypot(b[0] - a2[0], b[1] - a2[1]);
        const d: P2 = [(b[0] - a2[0]) / L, (b[1] - a2[1]) / L], m: P2 = ar > 0 ? [d[1], -d[0]] : [-d[1], d[0]];
        const at = (t: number): P2 => [a2[0] + d[0] * t, a2[1] + d[1] * t], off = (p: P2, e: number): P2 => [p[0] + m[0] * e, p[1] + m[1] * e];
        const seams: [number, number][] = [];
        faces.forEach((G, gi) => {
          if (gi === fi) return;
          const iv = within(off(a2, 0.01), off(b, 0.01), G.poly); if (!iv) return;
          const t0 = iv[0] * L, t1 = iv[1] * L; seams.push([t0, t1]);
          if (gi < fi && Math.abs(G.t - F.t) < 1e-6 || t1 - t0 < 0.05) return;   // each seam once
          if (G.t < F.t - 1e-6) return;   // laid from the thinner plate's side
          const step = G.t > F.t + 1e-6, hw = 0.375 * IN, R16 = IN / 16;
          for (const sg of [-1, 1]) {
            const c = at((t0 + t1) / 2);
            polyPlate(w, P(c[0], c[1], sg * (hd + F.t + R16 / 2)), v3(d), v3(m), [[-(t1 - t0) / 2, -hw], [(t1 - t0) / 2, -hw], [(t1 - t0) / 2, step ? 0 : hw], [-(t1 - t0) / 2, step ? 0 : hw]], R16,
              { ...ST, src: `${SRC}: ${F.nm} to ${G.nm}: full-penetration groove weld (details 1-A2-60 .. 66), its face 1/16" proud`, tag: F.tag });
          }
        });
        // the fillet on the column's face, where the edge is free
        S_COL.forEach((c, i) => {
          const x0 = c - colW(i) / 2, x1 = c + colW(i) / 2;
          let lo = 0, hi = L;
          if (Math.abs(d[0]) < 1e-9) { if (a2[0] <= x0 || a2[0] >= x1) return; }
          else { const u = (x0 - a2[0]) / d[0], v = (x1 - a2[0]) / d[0]; lo = Math.max(0, Math.min(u, v)); hi = Math.min(L, Math.max(u, v)); }
          if (hi - lo < 0.05) return;
          let free: [number, number][] = [[lo, hi]];
          for (const [s0, s1] of seams) free = free.flatMap(([p, q]) => [[p, Math.min(q, s0)], [Math.max(p, s1), q]] as [number, number][]).filter(([p, q]) => q - p > 0.02);
          let sz = F.sz(i); if (F.nm.startsWith('spandrel') && m[1] < -0.5) sz = Math.min(sz, 15);   // 1-A2-67 note 1
          const leg = sz / 192;
          for (const [p, q] of free) {
            // interrupted at the corners: 3/8" short of the column's edges and the plate's own corners
            const p1 = seams.some(v => Math.abs(v[1] - p) < 1e-6) ? p : p + 0.03, q1 = seams.some(v => Math.abs(v[0] - q) < 1e-6) ? q : q - 0.03;
            if (q1 - p1 < 0.05) continue;
            const cc = at((p1 + q1) / 2);
            for (const sg of [-1, 1]) polyPlate(w, P(cc[0], cc[1], sg * hd), v3(m), [N[0] * sg, 0, N[2] * sg], [[0, 0], [leg, 0], [0, Math.min(leg, F.t)]], q1 - p1,
              { ...ST, faces: BEAD, src: `${SRC}: ${F.nm} to column ${W.id + (i === 0 ? 1 : i === 20 ? 59 : 3 * i)}A: weld no. 1, fillet ${inch(sz)}`, tag: F.tag });
            nWeld += 2;
          }
        });
      });
      // along the column's two sides, behind the plate
      S_COL.forEach((c, i) => { for (const side of [-1, 1]) {
        const s = c + side * colW(i) / 2, iv = within([s + side * 0.02, E0], [s + side * 0.02, 318], F.poly); if (!iv) continue;
        const e0 = E0 + iv[0] * (318 - E0) + 0.03, e1 = E0 + iv[1] * (318 - E0) - 0.03; if (e1 - e0 < 0.05) continue;
        const leg = F.sz(i) / 192;
        for (const sg of [-1, 1]) polyPlate(w, P(s, (e0 + e1) / 2, sg * hd), U3, N, [[0, 0], [side * leg, 0], [0, -sg * leg]], e1 - e0,
          { ...ST, faces: BEAD, src: `${SRC}: ${F.nm} to column ${W.id + (i === 0 ? 1 : i === 20 ? 59 : 3 * i)}A: weld no. 1 along the column's side, fillet ${inch(F.sz(i))}`, tag: F.tag });
        nWeld += 2;
      } });
    });
    nStrut += 4 * (S_COL.length - 1);
  }
  // THE CORNERS (SA-125; 1-A2-42 section B-B, 1-A2-43 section C-C): across each chamfer, from the inner corner of 101 (201, ...) to the
  // inner corner of the next wall's 459 (159, ...), 6'-11" each way from the column reference lines.  H: 12C20.7; F, E, D: 18C42.7, the
  // back of the web on the line, the flanges turned out to the corner, with a return along each column's side, 2'-3" (C-C, v2.6.9); Floor 1: a 1" plate (top 9" under Floor 1), 3/4" plates 1" in from its top and
  // bottom edges, turned out (the 4" over both drawn in B-B).  Its depth from the elevations (B-B: "see elev. for
  // depth"): the full 5'-0" of the spandrel at the NW (SA-125 / 128), SE (126 / 127) and SW (127 / 128) corners; 1'-0" at the NE only
  // (SA-125 right, SA-126 left, in a revision cloud).
  const inner = (Wd: typeof WALLS[number], i: number): [number, number] => {
    const [x, z] = Wd.p(S_COL[i]); const toward = i === 0 ? -1 : 1, hw = colW(i) / 2;
    return [x + Wd.u[0] * toward * hw - Wd.n[0] * D / 2, z + Wd.u[1] * toward * hw - Wd.n[1] * D / 2];
  };
  for (let k = 0; k < 4; k++) {
    const Wa = WALLS[k], Wb = WALLS[(k + 3) % 4];
    const ca = inner(Wa, 0), cb = inner(Wb, 20);
    const dx = cb[0] - ca[0], dz = cb[1] - ca[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
    let iv: V3 = [-uz, 0, ux]; if (iv[0] * (ca[0] + cb[0]) + iv[2] * (ca[1] + cb[1]) > 0) iv = [uz, 0, -ux];   // towards the tower's centre
    const id = `${Wa.id + 1}`;
    const p = (t: number, off: number, el: number): V3 => [ca[0] + ux * t + iv[0] * off, Y(el), ca[1] + uz * t + iv[2] * off];
    const CS = { mat: 'steel_primer' }, XW: V3 = [1, 0, 0], ZW: V3 = [0, 0, 1];
    // in plan, world (x, z): the two columns' sides towards the corner (the direction q square to the side, off the column)
    const O: P2 = [-iv[0], -iv[2]], ends2 = [[ca, [-Wa.u[0], -Wa.u[1]], Wa.n], [cb, [Wb.u[0], Wb.u[1]], Wb.n]] as [P2, P2, P2][];
    const mitre = (q: P2, b: number): P2 => { const dt = q[0] * O[1] - q[1] * O[0]; return [(b * O[1] - b * q[1]) / dt, (q[0] * b - O[0] * b) / dt]; };   // on both legs' offset lines b
    const add = (a: P2, b: P2, f = 1): P2 => [a[0] + b[0] * f, a[1] + b[1] * f];
    for (const [el, size] of [[EXT.H, 'C12x20.7'], [EXT.X, 'C18x42.7'], [EXT.E, 'C18x42.7'], [EXT.D, 'C18x42.7']] as [number, string][]) {
      const [d, bf, t_f, t_w] = size === 'C12x20.7' ? [12, 2.942, 0.501, 0.282] : [18, 3.95, 0.625, 0.45];
      const legs = (b0: number, b1: number, e0: number, e1: number, what: string, tg: string) => {
        const band = (A: P2, qa: P2, B: P2, qb: P2) => [add(A, mitre(qa, b0)), add(B, mitre(qb, b0)), add(B, mitre(qb, b1)), add(A, mitre(qa, b1))];
        polyPlate(w, [0, Y((e0 + e1) / 2), 0], XW, ZW, band(ca, ends2[0][1], cb, ends2[1][1]), e1 - e0, { ...CS, src: `${SRC}: corner channel ${size} ${what} (1-A2-43 section C-C)`, tag: `strut:corner:${id}:${tg}` });
        for (const [c, q, n] of ends2) {
          const far = add(c, n, D);
          polyPlate(w, [0, Y((e0 + e1) / 2), 0], XW, ZW, [add(c, mitre(q, b0)), add(far, q, b0), add(far, q, b1), add(c, mitre(q, b1))], e1 - e0,
            { ...CS, src: `${SRC}: corner channel ${size} ${what}, its return along the column's side, mitred and butt-welded to the channel (1-A2-43 section C-C)`, tag: `strut:corner:${id}:${tg}` });
        }
      };
      legs(0, t_w * IN, el - (d / 2 - t_f) * IN, el + (d / 2 - t_f) * IN, "web, its back on the columns' inner corners", 'web');
      for (const sg of [-1, 1]) { const ef = el + sg * (d / 2 - t_f / 2) * IN; legs(0, bf * IN, ef - t_f * IN / 2, ef + t_f * IN / 2, 'flange, turned out to the corner', 'fl'); }
      if (el < 242) continue;   // H: in the encasement
      // the returns' 3/8" fillets to the column: along the channel's top and bottom, up its end, and up the column's inner corner
      const a = 0.375 * IN, wsrc = `${SRC}: corner channel ${size} to its column, 3/8" fillet (1-A2-43 section C-C)`, wtg = `strut:corner:${id}:weld`;
      for (const [c, q, n] of ends2) {
        const q3: V3 = [q[0], 0, q[1]], n3: V3 = [n[0], 0, n[1]], mid = add(c, n, D / 2), far = add(c, n, D), dl: P2 = c === ca ? [ux, uz] : [-ux, -uz];
        for (const sg of [-1, 1]) polyPlate(w, [mid[0], Y(el + sg * d / 24), mid[1]], q3, [0, sg, 0], [[0, 0], [a, 0], [0, a]], D - 0.06, { ...CS, faces: BEAD, src: wsrc, tag: wtg });
        polyPlate(w, [c[0], Y(el), c[1]], XW, ZW, [[0, 0], [-q[0] * a, -q[1] * a], [dl[0] * a, dl[1] * a]], d * IN - 0.06, { ...CS, src: wsrc, tag: wtg });
        void far; void n3;
      }
    }
    const top = 309.25, dp = Wa.id === 200 ? 1 : 5, dpS = dp === 1 ? `1'-0" (NE: SA-125 / 126)` : `5'-0" (SA-125 .. 128)`;
    plateAlong(w, p(0, -0.5 * IN, top - dp / 2), p(L, -0.5 * IN, top - dp / 2), iv, dp, 1 * IN, { mat: 'steel_primer', src: `${SRC}: Floor 1 corner plate 1" x ${dpS} (1-A2-42 section B-B)`, tag: `spandrel:corner:${id}:pl` });
    for (const el of [top - 1 * IN - 0.375 * IN, top - dp + 1 * IN + 0.375 * IN])
      plateAlong(w, p(0, -2.5 * IN, el), p(L, -2.5 * IN, el), [0, 1, 0], 3 * IN, 0.75 * IN, { mat: 'steel_primer', src: `${SRC}: Floor 1 corner 3/4" plate, 1" in from the edge, turned out to the corner, 4" over the plate (1-A2-42)`, tag: `spandrel:corner:${id}:fl` });
  }
  notes.push(`exterior wall: ${nStrut} strut bays x 4 levels + Floor 1 spandrels, ${nBrace} braces, 16 corner channels, 4 Floor 1 corner plates, ${nWeld} fillets of weld no. 1`);
  return { notes };
}

function hSectionPlate(w: World, a: V3, b: V3, normal: V3, width: number, t: number, src: string, tag: string) {
  plateAlong(w, a, b, normal, width, t, { mat: 'steel_primer', src, tag });
}
