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
    // struts and the Floor 1 spandrel (1-A2-10, 45 .. 55): the face plates (PL1) on the outside of the columns, column centre to
    // column centre (the user, v2.0.11: "the flanges sit outside the columns"); the web, stems and flanges (PL2) in the gaps only
    const hd = D / 2;
    for (let i = 0; i + 1 < S_COL.length; i++) {
      const c0 = S_COL[i], c1 = S_COL[i + 1];
      const s0 = c0 + colW(i) / 2, s1 = c1 - colW(i + 1) / 2;
      const face = (el: number, h: number, tf: number, name: string) => { for (const sg of [-1, 1])
        plateAlong(w, P(c0, el, sg * (hd + tf / 2)), P(c1, el, sg * (hd + tf / 2)), N, h, tf, { mat: 'steel_primer', src: `${SRC}: ${name} face plate (PL1)`, tag: `strut:${W.id}:${name}:pl` }); };
      const strut = (el: number, name: string, h: number, tf: number, tee = false) => {
        face(el, h, tf * IN, name);
        if (!tee) plateAlong(w, P(s0, el), P(s1, el), [0, 1, 0], D, 0.75 * IN, { mat: 'steel_primer', src: `${SRC}: strut ${name} web 3/4" (PL2)`, tag: `strut:${W.id}:${name}:web` });
        else for (const sg of [-1, 1])   // F21/F22/F41: two tees, 4" x 3/4" stems (1-A2-53)
          plateAlong(w, P(s0, el, sg * (hd - 2 * IN)), P(s1, el, sg * (hd - 2 * IN)), [0, 1, 0], 4 * IN, 0.75 * IN, { mat: 'steel_primer', src: `${SRC}: strut ${name} stem 4" x 3/4"`, tag: `strut:${W.id}:${name}:stem` });
        nStrut++;
      };
      strut(EXT.D, 'D41', 1.5, 1.5);
      strut(EXT.E, 'E41', 1.0, 1.5);
      strut(EXT.X, 'F41', 1.0, 1.25, true);
      strut(EXT.H, 'H41', 1.0, 1.5);
      // spandrel C41 (1-A2-45/46): 1" x 5'-0" face plates; 5" x 1 3/8" flanges (PL2) top and bottom inside each; a web at mid-depth
      // (the typical plan's, as the struts'; 3/4" ASSUMED: section b-b does not show it); top ~10" under Floor 1 (scaled, ASSUMED)
      const top = 309 + 2 / 12, bot = top - 5;
      face((top + bot) / 2, 5, 1 * IN, 'C41');
      for (const sg of [-1, 1]) for (const el of [top - 1.375 * IN / 2, bot + 1.375 * IN / 2])
        plateAlong(w, P(s0, el, sg * (hd - 2.5 * IN)), P(s1, el, sg * (hd - 2.5 * IN)), [0, 1, 0], 5 * IN, 1.375 * IN, { mat: 'steel_primer', src: `${SRC}: spandrel C41 flange 5" x 1 3/8" (PL2)`, tag: `spandrel:${W.id}:C41:fl` });
      plateAlong(w, P(s0, (top + bot) / 2), P(s1, (top + bot) / 2), [0, 1, 0], D, 0.75 * IN, { mat: 'steel_primer', src: `${SRC}: spandrel C41 web at mid-depth (3/4" ASSUMED)`, tag: `spandrel:${W.id}:C41:web` });
    }
    // the bracing (1-A2-11, 1-A2-57): flanges (PL1, 1 1/2") on the outside of the columns, workpoint to workpoint, one unit across the
    // columns; the 3/4" web only in the gaps between them.  Where arms meet at a workpoint their flanges overlap: each family stands
    // out a further 1/64" (upper / lower, rising / falling, the V's) so no two share a plane.
    const gaps = (a: number, b: number): [number, number][] => {
      const lo = Math.min(a, b), hi = Math.max(a, b), out: [number, number][] = [];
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
        { mat: 'steel_primer', src: src + ' flange PL1 1 1/2"', tag: `brace:${W.id}:${name}:pl` });
      const elAt = (s: number) => e0 + (e1 - e0) * (s - s0) / (s1 - s0);
      const dir = [W.u[0] * (s1 - s0), e1 - e0, W.u[1] * (s1 - s0)]; const dl = Math.hypot(...dir);
      const q: V3 = [-W.u[0] * (e1 - e0) / dl, (s1 - s0) / dl, -W.u[1] * (e1 - e0) / dl];   // in the wall's plane, across the brace
      for (const [ga, gb] of gaps(s0, s1)) plateAlong(w, P(ga, elAt(ga)), P(gb, elAt(gb)), q, D + 2 * off, 0.75 * IN,
        { mat: 'steel_primer', src: src + ' web 3/4" (PL2), between the columns', tag: `brace:${W.id}:${name}:web` });
      nBrace++;
    }
  }
  // the corners: across each chamfer, from 101 (etc.) to the next wall's 459 (etc.): 12C20.7 at H, 18C42.7 at F, E, D (SA-125, 1-A2-43)
  const P0 = Object.fromEntries(cols0.perimeter_columns.map(c => [c.id, c]));
  for (const [a, b] of [['101', '459'], ['201', '159'], ['301', '259'], ['401', '359']]) {
    const A = P0[a], B = P0[b];
    // leave each column's box where the centre line crosses its side
    const dx = B.x - A.x, dz = B.z - A.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
    const tA = Math.min(A.sx / 2 / Math.abs(ux), A.sz / 2 / Math.abs(uz)), tB = Math.min(B.sx / 2 / Math.abs(ux), B.sz / 2 / Math.abs(uz));
    const inward: V3 = [-(A.x + B.x) / 2, 0, -(A.z + B.z) / 2]; const il = Math.hypot(inward[0], inward[2]); inward[0] /= il; inward[2] /= il;
    for (const [el, size] of [[EXT.H, 'C12x20.7'], [EXT.X, 'C18x42.7'], [EXT.E, 'C18x42.7'], [EXT.D, 'C18x42.7']] as [number, string][]) {
      const [d, bf, t_f, t_w] = size === 'C12x20.7' ? [12, 2.942, 0.501, 0.282] : [18, 3.95, 0.625, 0.45];
      const p = (t: number, off: number, dy = 0): V3 => [A.x + ux * t + inward[0] * off, Y(el) + dy, A.z + uz * t + inward[2] * off];
      hSectionPlate(w, p(tA, t_w * IN / 2), p(L - tB, t_w * IN / 2), inward, (d - 2 * t_f) * IN, t_w * IN, `${SRC}: corner channel ${size} web`, `strut:corner:${a}:web`);
      for (const sg of [-1, 1]) hSectionPlate(w, p(tA, bf * IN / 2, sg * (d / 2 - t_f / 2) * IN), p(L - tB, bf * IN / 2, sg * (d / 2 - t_f / 2) * IN), [0, 1, 0], bf * IN, t_f * IN,
        `${SRC}: corner channel ${size} flange (turned inward)`, `strut:corner:${a}:fl`);
    }
  }
  notes.push(`exterior wall: 84 perimeter columns (El 240.67-318), ${nStrut} strut bays x 4 levels + Floor 1 spandrels, ${nBrace} braces, 16 corner channels`);
  return { notes };
}

function hSectionPlate(w: World, a: V3, b: V3, normal: V3, width: number, t: number, src: string, tag: string) {
  plateAlong(w, a, b, normal, width, t, { mat: 'steel_primer', src, tag });
}
