// TOWER A — THE EXTERIOR WALL BELOW THE TREES: perimeter columns, struts, cross bracing, the Floor 1 spandrel.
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
// Walls 200 .. 400 take wall 100's geometry (their sheets are drawn alike) and its plate thicknesses (their schedules 1-A2-3..5 and
// 1-A2-12..17 not read yet; the thicknesses do not show: the columns are closed boxes).
// The face plates (PL1) of the struts, the spandrel and the braces sit on the outside of the columns (the user, v2.0.11; the typical
// plans 1-A2-46 .. 57 draw them past the column faces), so a brace reads as one unit across the columns; webs, stems and inner
// flanges (PL2) fill only the gaps between the columns.  Brace flanges 1 1/2" (the user); where brace arms meet, each family of arms
// stands a further 1/64" out so no two flanges share a plane.
import { yOf } from '../core/units';
import { FACE, boxMinMax, type World } from '../world/world';
import { plateAlong } from '../gen/steel';
import type { V3 } from '../core/math';
import cols0 from '../../data/tower_a/b6b5_rvt.json';

export const EXT = { baseEl: 240 + 8 / 12, topEl: 318, H: 241 + 4 / 12, X: 262 + 1 / 12, E: 282 + 8 / 12, D: 292 + 11.5 / 12 };
const SRC = 'SA-125..128 + Drawing Book 1 (1-A2)';
const IN = 1 / 12;

// column types (1-A2-18): [T1 side plates, T2 face plates] inches; wall 100's schedule (1-A2-2) by position, lower piece
const TYPES: Record<string, [number, number]> = {
  '1002': [1.375, 0.75], '8003': [1.375, 0.75], '2009': [3.375, 1.5], '2013': [4.25, 1.875], '2016': [4.75, 2.25], '2017': [5, 2.75], '2018': [5, 2.875], '2019': [5, 3],
};
const WALL100 = ['1002', '2009', '2013', '2016', '2017', '2017', '2017', '2017', '2017', '2018', '2019', '2019', '2019', '2019', '2018', '2017', '2017', '2016', '2013', '2009', '1002'];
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

export function buildTowerA_extWall(w: World) {
  const Y = yOf;
  const D = 2.2495;                 // the wall's depth: the columns' (2'-3")
  const notes: string[] = [];
  const colW = (i: number) => (i === 0 || i === 20 ? 1.5625 : 2.6667);   // along the wall
  let nBrace = 0, nStrut = 0;
  for (const W of WALLS) {
    const P = (s: number, el: number, off = 0): V3 => { const [x, z] = W.p(s); return [x + W.n[0] * off, Y(el), z + W.n[1] * off]; };
    const N: V3 = [W.n[0], 0, W.n[1]];
    // the columns (1-A2-22 section a-a: the face plates T2 the full width, the side plates T1 between)
    S_COL.forEach((s, i) => {
      const id = String(W.id + [1, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 45, 48, 51, 54, 57, 59][i]);
      const [t1, t2] = TYPES[WALL100[i]].map(v => v * IN);
      const hw = colW(i) / 2, hd = D / 2;
      const [cx, cz] = W.p(s);
      const ux = Math.abs(W.u[0]) > 0.5;   // the wall runs along x
      const box = (a0: number, a1: number, d0: number, d1: number, faces: number, part: string) => {   // a: along the wall, d: across (outward +)
        const p0 = ux ? [cx + a0 * W.u[0], cz + d0 * W.n[1]] : [cx + d0 * W.n[0], cz + a0 * W.u[1]];
        const p1 = ux ? [cx + a1 * W.u[0], cz + d1 * W.n[1]] : [cx + d1 * W.n[0], cz + a1 * W.u[1]];
        w.solid({ ...boxMinMax([Math.min(p0[0], p1[0]), Y(EXT.baseEl), Math.min(p0[1], p1[1])], [Math.max(p0[0], p1[0]), Y(EXT.topEl), Math.max(p0[1], p1[1])]),
          mat: 'steel_primer', faces, src: `${SRC}: column ${id}A type ${WALL100[i]}${W.id === 100 ? '' : ' (wall 100\'s, ASSUMED)'}, El 240.67 to 318.00 (splice 287.00)`, tag: `col:perimeter:${id}:${part}` });
      };
      const side = FACE.PX | FACE.NX | FACE.PZ | FACE.NZ;
      box(-hw, hw, hd - t2, hd, side, 'face');          // outer face plate
      box(-hw, hw, -hd, -hd + t2, side, 'face');        // inner face plate
      box(-hw, -hw + t1, -hd + t2, hd - t2, side, 'side');
      box(hw - t1, hw, -hd + t2, hd - t2, side, 'side');
      // cap at the splice El 318 (the column carries on as the tree: next round)
      w.solid({ ...boxMinMax([cx - (ux ? hw : hd), Y(EXT.topEl), cz - (ux ? hd : hw)], [cx + (ux ? hw : hd), Y(EXT.topEl) + 1 * IN, cz + (ux ? hd : hw)]),
        mat: 'steel', faces: FACE.ALL & ~FACE.NY, src: `${SRC}: splice El 318.00; the column carries on above (the trees, next round): a 1" cap here ASSUMED`, tag: `col:perimeter:${id}:cap` });
    });
    const hd = D / 2, TW = 0.75 * IN;
    const add = (p: V3, d: V3, k: number): V3 => [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];
    // a plate along `ax` from x0 to x1 (measured from `o`), across `vd` from v0 to v1, `t` thick along `nm` (centred on `o`)
    const strip = (o: V3, ax: V3, vd: V3, nm: V3, x0: number, x1: number, v0: number, v1: number, t: number, src: string, tag: string) => {
      if (x1 - x0 < 1e-4 || Math.abs(v1 - v0) < 1e-4) return;
      const m = (v0 + v1) / 2;
      plateAlong(w, add(add(o, ax, x0), vd, m), add(add(o, ax, x1), vd, m), nm, Math.abs(v1 - v0), t, { mat: 'steel_primer', src, tag });
    };
    // a plate (web half, stem, inner flange) welded to the face plate whose inner face is at v = sg * F, running between two column
    // faces L apart: it stops g short of each column and widens over lt to its full width Wd (1-A2-46 .. 57 typical plans: 3" and 9 1/4",
    // 4" or 5" tapers); the taper is built in three steps
    const tapered = (o: V3, ax: V3, vd: V3, nm: V3, L: number, g: number, lt: number, Wd: number, F: number, sg: number, t: number, src: string, tag: string) => {
      const vr = (wd: number): [number, number] => (sg > 0 ? [F - wd, F] : [-F, -F + wd]);
      for (let k = 0; k < 3; k++) {
        const wd = Wd * (2 * k + 1) / 6, xa = g + lt * k / 3, xb = g + lt * (k + 1) / 3;
        strip(o, ax, vd, nm, xa, xb, ...vr(wd), t, src + ' (taper)', tag);
        strip(o, ax, vd, nm, L - xb, L - xa, ...vr(wd), t, src + ' (taper)', tag);
      }
      strip(o, ax, vd, nm, g + lt, L - g - lt, ...vr(Wd), t, src, tag);
    };
    const U: V3 = [W.u[0], 0, W.u[1]], UP: V3 = [0, 1, 0];
    // face plates (PL1) by the schedule's pieces (1-A2-10): butted at the column centres where pieces meet (1-A2-60 detail 3)
    const PIECES = [[0, 4], [4, 8], [8, 12], [12, 16], [16, 20]], PIECES_F = [[0, 2], [2, 6], [6, 10], [10, 14], [14, 18], [18, 20]];
    const faces = (pieces: number[][], el: number, h: number, tf: number, name: string, wid: string) => {
      pieces.forEach(([i0, i1], k) => { for (const sg of [-1, 1])
        plateAlong(w, P(S_COL[i0], el, sg * (hd + tf / 2)), P(S_COL[i1], el, sg * (hd + tf / 2)), N, h, tf,
          { mat: 'steel_primer', src: `${SRC}: ${name.replace('#', String(W.id / 100))}${String(k + 1).padStart(2, '0')}A face plate (PL1 ${h * 12}" x ${(tf * 12).toFixed(3)}"), outside the columns`, tag: `strut:${W.id}:${wid}:pl` }); });
    };
    // STRUTS (1-A2-10; D41 1-A2-47/48, E41/42 49/50, F21/22/41 51..53, H41 54/55)
    const struts: [number, string, number, number, boolean][] = [[EXT.D, 'D#', 1.5, 1.5, false], [EXT.E, 'E#', 1.0, 1.5, false], [EXT.X, 'F#', 1.0, 1.25, true], [EXT.H, 'H#', 1.0, 1.5, false]];
    for (const [el, name, h, tf, tee] of struts) {
      faces(tee ? PIECES_F : PIECES, el, h, tf * IN, name, name[0]);
      for (let i = 0; i + 1 < S_COL.length; i++) {
        const s0 = S_COL[i] + colW(i) / 2, s1 = S_COL[i + 1] - colW(i + 1) / 2, L = s1 - s0, o = P(s0, el);
        if (!tee) {
          // section b-b: the web in two halves, each welded to one face plate and running 2 1/2" past the centre, lapped there one on the
          // other and bolted (3/4" A325 in 1" x 1 3/4" slots); each half stops 3" short of the columns and tapers over 9 1/4"
          const src = `${SRC}: strut ${name[0]} web half 3/4" (PL2)`;
          tapered(add(o, UP, -TW / 2), U, N, UP, L, 3 * IN, 9.25 * IN, hd + 2.5 * IN, hd, 1, TW, src, `strut:${W.id}:${name[0]}:web`);
          tapered(add(o, UP, TW / 2), U, N, UP, L, 3 * IN, 9.25 * IN, hd + 2.5 * IN, hd, -1, TW, src, `strut:${W.id}:${name[0]}:web`);
        } else for (const sg of [-1, 1])
          // F: two tees, no web between them (1-A2-53 section b-b); the 4" x 3/4" stems stop 3" short of the columns, 4" taper
          tapered(o, U, N, UP, L, 3 * IN, 4 * IN, 4 * IN, hd, sg, TW, `${SRC}: strut F stem 4" x 3/4" (PL2; no web: 1-A2-53)`, `strut:${W.id}:F:stem`);
      }
    }
    // SPANDREL C (Floor 1; 1-A2-45 / 46 / 67, SA-125): top 9" under Floor 1 (El 309'-3"), 5'-0" deep; PL1 1" on the faces outside the
    // columns, pieces C#01A .. C#05A; PL2 5" x 1 3/8" inside each, 3" in from its top and bottom edges, stopping 3" short of the columns
    // with a 5" taper; no web (sections b-b, c-c).  Types C411 .. C414 have 18" O.D. standard pipe sleeves through both plates, 3" proud
    // of each face, where 1-A2-67 puts them (C201A: mid-bay, at mid-depth; C402A .. C404A: bay thirds or mid-bay, 2'-10" under the top)
    const SP_TOP = 309.25, SP_BOT = SP_TOP - 5, R = 0.75;
    const HOLES: Record<number, Record<number, [number, number][]>> = {   // wall -> piece -> [s, El]
      200: { 0: [[-85, SP_TOP - 2.5], [-75, SP_TOP - 2.5], [-65, SP_TOP - 2.5]] },
      400: {
        1: [-36.667, -33.333, -26.667, -23.333].map(x => [x, SP_TOP - 34 / 12] as [number, number]),
        2: [-16.667, -13.333, -6.667, -3.333, 3.333, 6.667, 13.333, 16.667].map(x => [x, SP_TOP - 34 / 12] as [number, number]),
        3: [23.333, 26.667, 33.333, 36.667, 45].map(x => [x, SP_TOP - 34 / 12] as [number, number]),
      },
    };
    const TYPE_C: Record<string, string> = { '200:0': 'C411', '400:1': 'C412', '400:2': 'C413', '400:3': 'C414' };
    PIECES.forEach(([i0, i1], k) => {
      const holes = (HOLES[W.id]?.[k] ?? []).slice().sort((a, b) => a[0] - b[0]);
      const type = TYPE_C[`${W.id}:${k}`] ?? 'C41';
      const nm = `C${W.id / 100}0${k + 1}A`;
      for (const sg of [-1, 1]) {
        const off = sg * (hd + 0.5 * IN);
        const pl = (x0: number, x1: number, e0: number, e1: number) => { if (x1 - x0 > 1e-4 && e1 - e0 > 1e-4)
          plateAlong(w, P(x0, (e0 + e1) / 2, off), P(x1, (e0 + e1) / 2, off), N, e1 - e0, 1 * IN, { mat: 'steel_primer', src: `${SRC}: spandrel ${nm} type ${type} face plate PL1 1"`, tag: `spandrel:${W.id}:${nm}:pl` }); };
        let cur = S_COL[i0];
        for (const [hs, he] of holes) {
          pl(cur, hs - R, SP_BOT, SP_TOP);
          const n = 8;
          for (let j = 0; j < n; j++) {   // the plate round the 18" hole, in 2 1/4" strips
            const x0 = hs - R + (2 * R * j) / n, x1 = x0 + (2 * R) / n, xc = (x0 + x1) / 2 - hs, hh = Math.sqrt(Math.max(0, R * R - xc * xc));
            pl(x0, x1, SP_BOT, he - hh); pl(x0, x1, he + hh, SP_TOP);
          }
          cur = hs + R;
        }
        pl(cur, S_COL[i1], SP_BOT, SP_TOP);
      }
      for (const [hs, he] of holes) for (let j = 0; j < 16; j++) {   // the sleeve: standard pipe 18" O.D., wall 3/8", 3" proud both sides of each plate
        const th = (j + 0.5) * Math.PI / 8, r = R - 0.375 * IN / 2;
        const rad: V3 = [W.u[0] * Math.cos(th), Math.sin(th), W.u[1] * Math.cos(th)];
        for (const sg of [-1, 1]) {
          const c = sg * (hd + 0.5 * IN), len = 3.5 * IN;
          const cen = add(P(hs, he, 0), rad, r);
          plateAlong(w, add(cen, N, c - len), add(cen, N, c + len), rad, 2 * R * Math.sin(Math.PI / 16) + 0.05 * IN, 0.375 * IN,
            { mat: 'steel_primer', src: `${SRC}: spandrel ${nm} type ${type}: 18" O.D. standard pipe sleeve (1-A2-46 section c-c, 1-A2-67; wall 3/8" std. weight ASSUMED)`, tag: `spandrel:${W.id}:${nm}:pipe` });
        }
      }
    });
    for (let i = 0; i + 1 < S_COL.length; i++) {
      const s0 = S_COL[i] + colW(i) / 2, s1 = S_COL[i + 1] - colW(i + 1) / 2;
      for (const el of [SP_TOP - 3 * IN - 1.375 * IN / 2, SP_BOT + 3 * IN + 1.375 * IN / 2]) for (const sg of [-1, 1])
        tapered(P(s0, el), U, N, UP, s1 - s0, 3 * IN, 5 * IN, 5 * IN, hd, sg, 1.375 * IN, `${SRC}: spandrel C flange PL2 5" x 1 3/8"`, `spandrel:${W.id}:C:fl`);
    }
    // BRACING (1-A2-11, type G 1-A2-56/57): flanges PL1 1'-6" x 1 1/2" (the user) on the outside of the columns, workpoint to workpoint,
    // one unit across the columns; the web in two 3/4" halves lapped 2 1/2" past the centre (section a-a), only in the gaps between
    // the columns, each stopping 3" short of a column and tapering over 9 1/4" (typical plan).  Where arms meet at a workpoint their
    // flanges overlap: each family stands a further 1/64" out so no two share a plane.
    const gaps = (a0: number, b0: number): [number, number][] => {
      const lo = Math.min(a0, b0), hi = Math.max(a0, b0), out: [number, number][] = [];
      let cur = lo;
      S_COL.forEach((c, j) => { const l = c - colW(j) / 2, r = c + colW(j) / 2; if (r <= cur || l >= hi) return; if (l > cur) out.push([cur, l]); cur = Math.max(cur, r); });
      if (cur < hi) out.push([cur, hi]);
      return out;
    };
    for (const [name, s0, l0, s1, l1] of BRACES) {
      const e0 = EXT[l0], e1 = EXT[l1];
      const rising = (e1 - e0) * (s1 - s0) > 0, lower = l0 === 'H' || l1 === 'H', vee = /G11[1-6]A/.test(name);
      const fam = vee ? (rising ? 5 : 6) : lower ? (rising ? 3 : 4) : (rising ? 1 : 2);
      const off = fam / 64 * IN, tf = 1.5 * IN;
      const nm = name.replace('1', String(W.id / 100));
      const src = `${SRC}: brace ${nm} type G (1-A2-11, 1-A2-57)${W.id === 100 ? '' : " (wall 100's pattern, ASSUMED)"}`;
      for (const sg of [-1, 1]) plateAlong(w, P(s0, e0, sg * (hd + off + tf / 2)), P(s1, e1, sg * (hd + off + tf / 2)), N, 1.5, tf,
        { mat: 'steel_primer', src: src + ' flange PL1 1\'-6" x 1 1/2"', tag: `brace:${W.id}:${name}:pl` });
      const elAt = (x: number) => e0 + (e1 - e0) * (x - s0) / (s1 - s0);
      const A0 = P(s0, e0), A1 = P(s1, e1), dl = Math.hypot(A1[0] - A0[0], A1[1] - A0[1], A1[2] - A0[2]);
      const ax: V3 = [(A1[0] - A0[0]) / dl, (A1[1] - A0[1]) / dl, (A1[2] - A0[2]) / dl];
      const q: V3 = [-W.u[0] * ax[1], Math.hypot(ax[0], ax[2]) * Math.sign((s1 - s0)), -W.u[1] * ax[1]];   // in the wall's plane, across the brace
      const ql = Math.hypot(...q); q[0] /= ql; q[1] /= ql; q[2] /= ql;
      for (const [ga, gb] of gaps(s0, s1)) {
        const [sa, sb] = (s1 > s0) ? [ga, gb] : [gb, ga];
        const pa = P(sa, elAt(sa)), pb = P(sb, elAt(sb)), L = Math.hypot(pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]);
        for (const sg of [-1, 1]) tapered(add(pa, q, sg * TW / 2), ax, N, q, L, 3 * IN, 9.25 * IN, hd + off + 2.5 * IN, hd + off, sg, TW,
          src + ' web half 3/4" (PL2), between the columns', `brace:${W.id}:${name}:web`);
      }
      nBrace++;
    }
    nStrut += 4 * (S_COL.length - 1);
  }
  // THE CORNERS (SA-125; 1-A2-42 section B-B, 1-A2-43 section C-C): across each chamfer, from the inner corner of 101 (201, ...) to the
  // inner corner of the next wall's 459 (159, ...), 6'-11" each way from the column reference lines.  H: 12C20.7; F, E, D: 18C42.7, the
  // back of the web on the line, the flanges turned in; Floor 1: a 1" plate 1'-0" deep (top 9" under Floor 1), 3/4" plates 1" in from its
  // top and bottom edges, turned in (their width ASSUMED 3": the 4" band drawn in B-B).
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
    for (const [el, size] of [[EXT.H, 'C12x20.7'], [EXT.X, 'C18x42.7'], [EXT.E, 'C18x42.7'], [EXT.D, 'C18x42.7']] as [number, string][]) {
      const [d, bf, t_f, t_w] = size === 'C12x20.7' ? [12, 2.942, 0.501, 0.282] : [18, 3.95, 0.625, 0.45];
      plateAlong(w, p(0, t_w * IN / 2, el), p(L, t_w * IN / 2, el), iv, (d - 2 * t_f) * IN, t_w * IN, { mat: 'steel_primer', src: `${SRC}: corner channel ${size} web (1-A2-43)`, tag: `strut:corner:${id}:web` });
      for (const sg of [-1, 1]) plateAlong(w, p(0, bf * IN / 2, el + sg * (d / 2 - t_f / 2) * IN), p(L, bf * IN / 2, el + sg * (d / 2 - t_f / 2) * IN), [0, 1, 0], bf * IN, t_f * IN,
        { mat: 'steel_primer', src: `${SRC}: corner channel ${size} flange, turned in`, tag: `strut:corner:${id}:fl` });
    }
    const top = 309.25;
    plateAlong(w, p(0, 0.5 * IN, top - 0.5), p(L, 0.5 * IN, top - 0.5), iv, 1, 1 * IN, { mat: 'steel_primer', src: `${SRC}: Floor 1 corner plate 1" x 1'-0" (1-A2-42 section B-B; depth SA-125)`, tag: `spandrel:corner:${id}:pl` });
    for (const el of [top - 1 * IN - 0.375 * IN, top - 1 + 1 * IN + 0.375 * IN])
      plateAlong(w, p(0, 2.5 * IN, el), p(L, 2.5 * IN, el), [0, 1, 0], 3 * IN, 0.75 * IN, { mat: 'steel_primer', src: `${SRC}: Floor 1 corner 3/4" plate, 1" in from the edge (1-A2-42 b-b; width 3" ASSUMED)`, tag: `spandrel:corner:${id}:fl` });
  }
  notes.push(`exterior wall: 84 perimeter columns (El 240.67-318), ${nStrut} strut bays x 4 levels + Floor 1 spandrels, ${nBrace} braces, 16 corner channels, 4 Floor 1 corner plates`);
  return { notes };
}

function hSectionPlate(w: World, a: V3, b: V3, normal: V3, width: number, t: number, src: string, tag: string) {
  plateAlong(w, a, b, normal, width, t, { mat: 'steel_primer', src, tag });
}
