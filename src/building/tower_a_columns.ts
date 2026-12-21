// TOWER A — THE COLUMNS BELOW FLOOR 1, plate by plate (v2.0.15).  Data: data/tower_a/columns.json, written by
// tools/plans/b6_columns.py from the originals and checked plate for plate against the user's Revit B6 plan (TowerA_B6framing.pdf).
//   PERIMETER (Drawing Book 1, 1-A2-2 .. 5 schedules, 1-A2-18 .. 22 types): welded boxes in two pieces, El 240.67 - 287 - 318.
//     Section a-a (1-A2-22) / b-b (1-A2-19): the face plates PL2 (t2) the full width on the inside and outside faces, the side plates
//     PL1 (t1) between them; 1'-6 3/4" (types 1000 / 8000: 101, 159, 201 ...) or 2'-8" (2000) along the wall, 2'-3" deep, centred on
//     the exterior column reference line.
//     Type 8000 (the corner columns above El 287; 1-A2-20, 21): the box as below up to the splice 6" under El 310 (El 309.5); above
//     it the column is 1'-8 1/2" deep, 1'-1 1/2" inside the reference line as before but only 7" outside it (section c-c; Floor 1
//     section B-B, 1-A2-42, draws it so at the corners), plates PL1A (t1A) and PL2A (t2A).  PL2A, the upper outside face, runs on
//     2'-0" below the splice inside the lower box (1-A2-21 section b-b); a 5/8" butt plate closes the lower box under the upper one
//     (section a-a) between its inside face and PL2A; the 6 1/2" outside strip of the lower box stays open at its top, as drawn.
//   CORE (Drawing Book 3, 3-A1-2 .. 48; type 567 3-AB2-18; base 3-AB2-20 / 21; splices 3-AB2-22): pieces El 241.00 (top of base
//     plate, details 601A / 602A) - 277 - 313 (splices 3'-0" over the reference floors 274 and Floor 1, El 310); 703, 704, 803 stand in
//     pits from El 227.00 (detail 603A) with a splice at El 245.  A box: PL2 (T2) the full depth D on the two long sides, PL1 (T1 x W1)
//     between them set 1 1/2" in from the ends; types 567 (two PL3 back to back, 3-AB2-18) and 463 (one PL3) carry PL3 (T3 x W3) on
//     the centre line between the PL1s.  B across x, D along z (the B6 plan).  704: a rolled 14WF (550 / 500 / 455), its depth along x.
//     Base detail 601A (501, 508, 1001, 1008): 3" wing plates on line with the PL2s (their outer faces 1" in), 1'-0" past each end,
//     3'-0" high then tapered over 1'-0" to the column's end at 4'-0".
//   INTERIOR COLUMNS TO FLOOR 1 (Drawing Book 6, 6-A6-2 .. 4): 500, 509, 1000, 1009, 1100 .. 1109, 1200 .. 1209, rolled 14WF in two
//     pieces El 241 - 277 - 309'-1 1/2" (the top of Floor 1's steel, v2.9.1), flanges along x (the B6 plan); AISC 1966 dimensions, fillets at k - tf.
// Each plate is built whole; then src/world/cull.ts turns off every face that lies against another plate, the ground, a cap, or
// looks into a sealed box (the cavities listed here), so only what can be seen is drawn and lit.
import { yOf } from '../core/units';
import { boxMinMax, FACE, type World } from '../world/world';
import { polyPlate, type P2 } from '../gen/plate';
import type { Cavity } from '../world/cull';
import type { V3 } from '../core/math';
import data from '../../data/tower_a/columns.json';
import upper from '../../data/upper.json';

const IN = 1 / 12;
const MAT = 'steel_primer';
export const CORE_BASE_EL = 241;   // top of the core / interior base plates (3-AB2-20, 21)
type Box = [number, number, number, number, number, number];   // world x0, y0, z0, x1, y1, z1

function plate(w: World, b: Box, src: string, tag: string, hide = false) {
  if (b[3] - b[0] < 1e-6 || b[4] - b[1] < 1e-6 || b[5] - b[2] < 1e-6) return;
  w.solid({ ...boxMinMax([b[0], b[1], b[2]], [b[3], b[4], b[5]]), mat: MAT, src, tag, ...(hide ? { faces: 0, occluder: false, collide: false } : {}) });
}

// ------------------------------------------------------------------ rolled 14WF: two flanges, the web, four fillets (8 strips each)
export interface WFDim { d: number; bf: number; tf: number; tw: number; k: number; src: string }
const WF = data.wf as Record<string, WFDim>;
Object.assign(WF, upper.wf);   // 14WF730 / 426 / 287 of the core rows above Floor 1 (v2.0.21)
/** a rolled column about (x, z) from y0 to y1 (ft); `depthAlong` the plan axis its depth runs along (the web's direction) */
function wfColumn(w: World, x: number, z: number, y0: number, y1: number, shape: string, depthAlong: 'x' | 'z', src: string, tag: string, hide = false) {
  const s = WF[shape]; if (!s) throw new Error('no WF ' + shape);
  const d = s.d * IN, bf = s.bf * IN, tf = s.tf * IN, tw = s.tw * IN, r = Math.max(0, (s.k - s.tf) * IN);
  // local (a, b): a across the web (along the flange width), b along the depth
  const toW = (a: number, b: number): [number, number] => (depthAlong === 'z' ? [x + a, z + b] : [x + b, z + a]);
  const rect = (a0: number, b0: number, a1: number, b1: number, part: string) => {
    const [p, q] = [toW(a0, b0), toW(a1, b1)];
    plate(w, [Math.min(p[0], q[0]), y0, Math.min(p[1], q[1]), Math.max(p[0], q[0]), y1, Math.max(p[1], q[1])], `${src}; ${shape} ${part} (${s.src})`, `${tag}:${part}`, hide);
  };
  rect(-bf / 2, d / 2 - tf, bf / 2, d / 2, 'flange'); rect(-bf / 2, -d / 2, bf / 2, -d / 2 + tf, 'flange');
  rect(-tw / 2, -d / 2 + tf, tw / 2, d / 2 - tf, 'web');
  if (r <= 0 || hide) return;
  // each fillet in 8 strips of equal width across the web's face to the flange: strip i runs from the arc (its chord) up to the
  // flange's inside face; neighbouring strips meet face to face along their whole height
  const N = 8, H = y1 - y0;
  for (const sa of [-1, 1]) for (const sb of [-1, 1]) {
    const bF = d / 2 - tf, ca = tw / 2 + r, cb = bF - r;             // the flange's inside face; the fillet's centre (a, b) for sa = sb = +1
    const arcB = (a: number) => cb + Math.sqrt(Math.max(0, r * r - (a - ca) ** 2));   // the arc's b at a (tw/2 <= a <= tw/2 + r)
    for (let i = 0; i < N; i++) {
      const a0 = tw / 2 + (r * i) / N, a1 = tw / 2 + (r * (i + 1)) / N;
      const q: [number, number][] = [[a0, arcB(a0)], [a1, arcB(a1)], [a1, bF], [a0, bF]];
      const poly = q.filter((p, k) => k < 2 || p[1] - q[k === 2 ? 1 : 0][1] > 1e-9).map(([pa, pb]) => toW(sa * pa, sb * pb));
      if (poly.length < 3) continue;
      polyPlate(w, [0, (y0 + y1) / 2, 0], [1, 0, 0], [0, 0, 1], poly.map(([px, pz]) => [px, pz] as P2), H,
        { mat: MAT, src: `${src}; ${shape} fillet, radius k - tf (${s.src})`, tag: `${tag}:fillet`, texel: 1 / 4 });
    }
  }
}

// ------------------------------------------------------------------ PERIMETER
const WALLF: Record<number, { u: [number, number]; n: [number, number] }> = {
  100: { u: [1, 0], n: [0, -1] }, 200: { u: [0, 1], n: [1, 0] }, 300: { u: [-1, 0], n: [0, 1] }, 400: { u: [0, -1], n: [-1, 0] },
};
interface PPiece { el0: number; el1: number; type: string; fy: number; t1: number; t2: number; t1a?: number; t2a?: number }
const SRC_P = 'Drawing Book 1: 1-A2-2..5 (schedules), 1-A2-18..22 (types)';

export function buildPerimeterColumns(w: World): { notes: string[]; cavities: Cavity[] } {
  const cavities: Cavity[] = [];
  const Y = yOf, D = 27, HD = D / 2;   // 2'-3", centred on the exterior column reference line
  for (const c of data.perimeter as { id: string; wall: number; x: number; z: number; pieces: PPiece[] }[]) {
    const F = WALLF[c.wall], wide = c.pieces[0].type.startsWith('2'), HW = (wide ? 32 : 18.75) / 2;
    // a box in the column's frame: a along the wall (in), d across, outward + (in), between two elevations (ft)
    const box = (a0: number, a1: number, d0: number, d1: number, e0: number, e1: number): Box => {
      const p = [c.x + (F.u[0] * a0 + F.n[0] * d0) * IN, c.z + (F.u[1] * a0 + F.n[1] * d0) * IN];
      const q = [c.x + (F.u[0] * a1 + F.n[0] * d1) * IN, c.z + (F.u[1] * a1 + F.n[1] * d1) * IN];
      return [Math.min(p[0], q[0]), Y(e0), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Y(e1), Math.max(p[1], q[1])];
    };
    const tag = `col:perimeter:${c.id}`;
    const boxCol = (pc: PPiece, e0: number, e1: number, hw: number, dIn: number, dOut: number, t1: number, t2: number, what: string) => {
      const src = `${SRC_P}: column ${c.id}A, ${what} type ${pc.type} (Fy ${pc.fy} ksi), El ${e0.toFixed(2)} - ${e1.toFixed(2)}`;
      plate(w, box(-hw, hw, dOut - t2, dOut, e0, e1), `${src}; PL2 ${t2}" outside face`, `${tag}:pl2`);
      plate(w, box(-hw, hw, dIn, dIn + t2, e0, e1), `${src}; PL2 ${t2}" inside face`, `${tag}:pl2`);
      plate(w, box(-hw, -hw + t1, dIn + t2, dOut - t2, e0, e1), `${src}; PL1 ${t1}" side`, `${tag}:pl1`);
      plate(w, box(hw - t1, hw, dIn + t2, dOut - t2, e0, e1), `${src}; PL1 ${t1}" side`, `${tag}:pl1`);
    };
    const [lo, up] = c.pieces;
    // the field splices (1-A2-34 .. 37; the detail numbers of 1-A2-2 .. 5 go by the columns' types), v2.6.9: finished to bear, the upper
    // piece bevelled and groove-welded all round; built as the core's, the weld's face 1/16" proud, its size high on the line.  [PL1, PL2]
    const SP287: Record<string, [string, number, number]> = { 1001: ['101', 1, 7 / 16], 1002: ['101', 1, 7 / 16], 2004: ['201', 9 / 8, 3 / 4], 2005: ['201', 9 / 8, 3 / 4], 2006: ['202', 5 / 4, 3 / 4],
      2007: ['203', 11 / 8, 3 / 4], 2008: ['203', 11 / 8, 3 / 4], 2009: ['204', 11 / 8, 1], 2010: ['205', 3 / 2, 1], 2011: ['205', 3 / 2, 1], 2013: ['206', 13 / 8, 9 / 8],
      2016: ['208', 7 / 4, 5 / 4], 2017: ['208', 7 / 4, 5 / 4], 2018: ['208', 7 / 4, 5 / 4], 2019: ['208', 7 / 4, 5 / 4] };
    const SP318 = (t: string): [string, number] => t.startsWith('8') ? ['501', 7 / 16] : +t <= 2008 ? ['701', 3 / 4] : +t <= 2011 ? ['702', 1] : +t <= 2015 ? ['703', 9 / 8] : ['704', 5 / 4];
    const splice = (det: string, sheet: string, e: number, w3: number, w4: number, fp: boolean, d0: number, d1: number) => {
      const R = 1 / 16, wsrc = `${SRC_P}: column ${c.id}A, splice ${det} at El ${e} (${sheet}): bevel groove weld, ${fp ? 'full penetration' : w3 + '"'} on PL1, ${w4}" on PL2, its face 1/16" proud`;
      const lsrc = `${SRC_P}: column ${c.id}A, splice ${det} at El ${e}: an erection lug's stub, cut off after the splice was welded (3/4" x 1" proud x 8": ASSUMED, as the core columns')`;
      for (const sd of [-1, 1]) {
        plate(w, box(sd > 0 ? HW : -HW - R, sd > 0 ? HW + R : -HW, d0, d1, e, e + w3 * IN), wsrc, `${tag}:weld`);
        const f = sd > 0 ? d1 : d0;
        plate(w, box(-HW, HW, Math.min(f, f + sd * R), Math.max(f, f + sd * R), e, e + w4 * IN), wsrc, `${tag}:weld`);
        // the erection lugs' stubs, as the core columns' (the user, v2.2.5): on the PL2 faces, centred (their size ASSUMED)
        for (const [a, b] of [[(w4 + 0.5) * IN, (w4 + 8.5) * IN], [-8.5 * IN, -0.5 * IN]])
          plate(w, box(-0.375, 0.375, Math.min(f, f + sd), Math.max(f, f + sd), e + a, e + b), lsrc, `${tag}:lug`);
      }
    };
    {
      const sp = SP287[lo.type]; if (!sp) throw new Error(`column ${c.id}A type ${lo.type}: no splice detail`);
      splice(sp[0], sp[0] === '101' ? '1-A2-34' : '1-A2-35', lo.el1, sp[1], sp[2], false, -HD, HD);
      const [d, w4] = SP318(up.type), n = up.type.startsWith('8');
      splice(d, n ? '1-A2-36' : '1-A2-37', up.el1, n ? up.t1a! : up.t1, w4, true, -HD, n ? 7 : HD);
    }
    boxCol(lo, lo.el0, lo.el1, HW, -HD, HD, lo.t1, lo.t2, 'lower piece,');
    if (!up.type.startsWith('8')) {
      boxCol(up, up.el0, up.el1, HW, -HD, HD, up.t1, up.t2, 'upper piece,');
      const b = box(-HW + up.t1, HW - up.t1, -HD + up.t2, HD - up.t2, lo.el0, up.el1);
      cavities.push({ min: [b[0], b[1], b[2]], max: [b[3], b[4], b[5]], why: `${c.id}A: closed by the ground and the cap` });
      continue;
    }
    // type 8000 (1-A2-20, 21)
    const SPL = 310 - 0.5, t1a = up.t1a!, t2a = up.t2a!, OUT = 7, BUTT = 5 / 8;
    boxCol(up, up.el0, SPL, HW, -HD, HD, up.t1, up.t2, 'upper piece (below the splice 6" under El 310),');
    plate(w, box(-HW + up.t1, HW - up.t1, OUT - t2a, OUT, SPL - 2, SPL), `${SRC_P}: column ${c.id}A type ${up.type}: PL2A ${t2a}" (the upper outside face) carried 2'-0" below the splice (1-A2-21 section b-b)`, `${tag}:pl2a`);
    plate(w, box(-HW + up.t1, HW - up.t1, -HD + up.t2, OUT - t2a, SPL - BUTT * IN, SPL),
      `${SRC_P}: column ${c.id}A type ${up.type}: butt plate 5/8" at the splice (1-A2-21 section a-a)`, `${tag}:butt`);
    const src8 = `${SRC_P}: column ${c.id}A type ${up.type}, above the splice El ${SPL} - 318: 1'-6 3/4" x 1'-8 1/2", 7" outside the reference line (1-A2-20 section c-c)`;
    plate(w, box(-HW, HW, OUT - t2a, OUT, SPL, up.el1), `${src8}; PL2A ${t2a}" outside face`, `${tag}:pl2a`);
    plate(w, box(-HW, HW, -HD, -HD + t2a, SPL, up.el1), `${src8}; PL2A ${t2a}" inside face`, `${tag}:pl2a`);
    plate(w, box(-HW, -HW + t1a, -HD + t2a, OUT - t2a, SPL, up.el1), `${src8}; PL1A ${t1a}" side`, `${tag}:pl1a`);
    plate(w, box(HW - t1a, HW, -HD + t2a, OUT - t2a, SPL, up.el1), `${src8}; PL1A ${t1a}" side`, `${tag}:pl1a`);
    const b = box(-HW + t1a, HW - t1a, -HD + t2a, OUT - t2a, SPL, up.el1);
    cavities.push({ min: [b[0], b[1], b[2]], max: [b[3], b[4], b[5]], why: `${c.id}A above the splice: closed by the butt plate and the cap` });
  }
  return { notes: [`Tower A: 84 perimeter columns plate by plate (types per wall, 1-A2-2..5; 8000 at the corners above El 287)`], cavities };
}

// ------------------------------------------------------------------ CORE
interface CPiece { el0: number; el1: number; row: string; shape?: string; type?: string; B?: number; D?: number; T1?: number; W1?: number; T2?: number; W2?: number; T3?: number; W3?: number; n3?: number; det?: string; cover?: { t: number; w: number } }
export interface CoreSet { cols: { id: string; x: number; z: number; pieces: CPiece[] }[]; wf: Record<string, WFDim>; swap: boolean; tower: string; src: string; rowName: (row: string) => string; tag: string }
const SRC_C = 'Drawing Book 3: 3-A1 core column schedule';
const A_CORE: CoreSet = { cols: data.core as CoreSet['cols'], wf: WF, swap: false, tower: 'A', src: SRC_C, tag: 'col:core',
  rowName: r => (r === '1' ? '1 274' : r === '274' ? '274 242' : '242 227') };
/** the core columns of a tower; `swap`: Tower B's frame (Tower A's turned a quarter), the box's B along world z, D along x */
const UPROW: Record<string, string> = { '31': '3 1', '53': '5 3', '75': '7 5', '97': '9 7' };
/** the column's pieces to the Floor 9 splice (El 417): its own (below Floor 1, data/tower_*), then rows "3 1" .. "9 7" of Book 3
 *  (data/upper.json, v2.0.21).  A column whose first row above Floor 1 starts on a truss (507B / 1007B, det A1: "3 1" from El 310)
 *  keeps that piece and runs it on to El 347. */
function allPieces(c: CoreSet['cols'][number], tower: string): CPiece[] {
  const up = ((upper.core as Record<string, Record<string, CPiece[]>>)[tower] ?? {})[c.id] ?? [];
  const own = c.pieces.map(p => ({ ...p }));
  const last = own[own.length - 1];
  if (last && last.row === '3') { last.el1 = 347; return [...own, ...up.filter(p => p.row !== '31')]; }
  return [...own, ...up];
}
/** core splices' weld #1 (inches): 3-AB2-10 (301), 3-AB2-15 (401 / 402), 3-AB2-19 (501A / 502A); 301A is full penetration (its
 *  face taken 1") */
const SPLICE_WELD: Record<string, number> = { '301A': 1, '301B': 5 / 8, '301C': 11 / 16, '301D': 3 / 4, '301E': 13 / 16, '301F': 7 / 8, '301G': 15 / 16,
  '301H': 1, '301J': 17 / 16, '301K': 9 / 8, '301L': 19 / 16, '301M': 11 / 8, '401A': 17 / 16, '401B': 19 / 16, '402A': 17 / 16, '402B': 19 / 16,
  '402C': 11 / 8, '402D': 11 / 8, '501A': 19 / 16, '502A': 19 / 16 };
const fmtWeld = (v: number) => { const n = Math.round(v * 16), whole = Math.floor(n / 16), r = n % 16; if (!r) return `${whole}"`; let a = r, b = 16; while (a % 2 === 0) { a /= 2; b /= 2; } return `${whole ? whole + ' ' : ''}${a}/${b}"`; };
export function buildCoreColumns(w: World, set: CoreSet = A_CORE): { notes: string[]; cavities: Cavity[] } {
  const cavities: Cavity[] = [], Y = yOf, sw = set.swap;
  let welds = 0;
  for (const c0 of set.cols) {
    const c = { ...c0, pieces: allPieces(c0, set.tower) };
    const tag = `${set.tag}:${c.id}`;
    // a box in the column's own frame: a across B (Tower A's x), b along D (Tower A's z), inches
    const B = (x0: number, z0: number, x1: number, z1: number, e0: number, e1: number): Box => sw
      ? [c.x + Math.min(z0, z1) * IN, Y(e0), c.z + Math.min(x0, x1) * IN, c.x + Math.max(z0, z1) * IN, Y(e1), c.z + Math.max(x0, x1) * IN]
      : [c.x + x0 * IN, Y(e0), c.z + z0 * IN, c.x + x1 * IN, Y(e1), c.z + z1 * IN];
    let top = 0, cap: Box | null = null;
    for (const p of c.pieces) {
      // the pit columns (703, 704, 803 from El 227) stand in their pit: Tower A's since v2.1.1 (src/building/foundations.ts); Tower B's
      // pit is not built yet (its foundations: a later round), so its part below El 241 stays hidden
      const parts: [number, number, boolean][] = p.el0 < CORE_BASE_EL && set.tower !== 'A' ? [[p.el0, CORE_BASE_EL, true], [CORE_BASE_EL, p.el1, false]] : [[p.el0, p.el1, false]];
      for (const [e0, e1, hide] of parts) {
        const src = `${set.src} (column ${c.id}${set.tower}, row "${UPROW[p.row] ?? set.rowName(p.row)}"), El ${e0} - ${e1}` + (hide ? ' (below the shown ground, in its pit: hidden, the pit not built)' : '');
        if (p.shape) {
          wfColumnSet(w, set.wf, c.x, c.z, Y(e0), Y(e1), p.shape, sw ? 'z' : 'x', src, tag, hide);
          if (p.cover) {   // types 214 / 215: a cover plate T1 x W1 on each flange, centred (3-AB2-5, as drawn; sizes 3-A1 / 3-B1)
            const s = WF[p.shape] ?? set.wf[p.shape], dd = s.d / 2, t = p.cover.t, hw = p.cover.w / 2;
            for (const sg of [-1, 1]) {
              const a0 = sg > 0 ? dd : -dd - t, a1 = sg > 0 ? dd + t : -dd;   // along the depth (x for Tower A, z for B)
              plate(w, sw ? [c.x - hw * IN, Y(e0), c.z + a0 * IN, c.x + hw * IN, Y(e1), c.z + a1 * IN] : [c.x + a0 * IN, Y(e0), c.z - hw * IN, c.x + a1 * IN, Y(e1), c.z + hw * IN],
                `${src}: type ${p.type}, ${p.shape} + PL ${p.cover.t}" x ${p.cover.w}" on the flange`, `${tag}:cover`);
            }
          }
          continue;
        }
        const b = p.B! / 2, d = p.D! / 2, t1 = p.T1!, t2 = p.T2!, w1 = p.W1!;
        const s0 = `${src}: type ${p.type}, ${p.B}" x ${p.D}"`;
        plate(w, B(-b, -d, -b + t2, d, e0, e1), `${s0}; PL2 ${t2}" x ${p.D}"`, `${tag}:pl2`, hide);
        plate(w, B(b - t2, -d, b, d, e0, e1), `${s0}; PL2 ${t2}" x ${p.D}"`, `${tag}:pl2`, hide);
        plate(w, B(-w1 / 2, -d + 1.5, w1 / 2, -d + 1.5 + t1, e0, e1), `${s0}; PL1 ${t1}" x ${w1}", 1 1/2" in from the end (3-AB2-18)`, `${tag}:pl1`, hide);
        plate(w, B(-w1 / 2, d - 1.5 - t1, w1 / 2, d - 1.5, e0, e1), `${s0}; PL1 ${t1}" x ${w1}", 1 1/2" in from the end (3-AB2-18)`, `${tag}:pl1`, hide);
        const zi = d - 1.5 - t1;
        if (p.T3) {
          const t3 = p.T3;
          if (p.n3 === 2) {   // type 567: two PL3 back to back on the centre line (3-AB2-18: t3 | t3)
            plate(w, B(-t3, -zi, 0, zi, e0, e1), `${s0}; PL3 ${t3}" x ${p.W3}" (one of two, 3-AB2-18)`, `${tag}:pl3`, hide);
            plate(w, B(0, -zi, t3, zi, e0, e1), `${s0}; PL3 ${t3}" x ${p.W3}" (one of two, 3-AB2-18)`, `${tag}:pl3`, hide);
          } else plate(w, B(-t3 / 2, -zi, t3 / 2, zi, e0, e1), `${s0}; PL3 ${t3}" x ${p.W3}"`, `${tag}:pl3`, hide);
        }
        const nextP = c.pieces[c.pieces.indexOf(p) + 1];
        if (nextP && nextP.shape && e1 === p.el1) {   // a rolled piece stands on this box: a 1" plate closes the box under it (ASSUMED)
          plate(w, B(-b + t2, -d + 1.5 + t1, b - t2, d - 1.5 - t1, e1 - IN, e1), `${s0}: splice El ${e1}, ${nextP.shape} above; a 1" plate closes the box (ASSUMED)`, `${tag}:cap`);
          plate(w, B(-w1 / 2, -d, w1 / 2, -d + 1.5, e1 - IN, e1), `${s0}: splice El ${e1}, closing plate past PL1 (ASSUMED)`, `${tag}:cap`);
          plate(w, B(-w1 / 2, d - 1.5, w1 / 2, d, e1 - IN, e1), `${s0}: splice El ${e1}, closing plate past PL1 (ASSUMED)`, `${tag}:cap`);
        }
        // the splice under this piece (3-AB2-10 / 15 / 19, the user's scans v2.2.3): finished to bear, the upper piece's plates bevelled
        // and groove-welded all round outside (301: the PL2s only where D >= 28"); built as the weld's face, its size high on the line,
        // 1/16" proud of the plate
        const prev = c.pieces[c.pieces.indexOf(p) - 1], det = p.det ?? '', ws = SPLICE_WELD[det];
        if (prev && !prev.shape && ws && e0 === p.el0 && !hide) {
          const R = 1 / 16, wsrc = `${s0}: splice ${det} at El ${e0} (Drawing Book 3, ${det.startsWith('301') ? '3-AB2-10' : det.startsWith('40') ? '3-AB2-15' : '3-AB2-19'}): weld #1 ${fmtWeld(ws)}, bevel groove all round, its face ${R * 16}/16" proud`;
          plate(w, B(-b - R, -d, -b, d, e0, e0 + ws * IN), wsrc, `${tag}:weld`);
          plate(w, B(b, -d, b + R, d, e0, e0 + ws * IN), wsrc, `${tag}:weld`);
          if (!(det.startsWith('301') && p.D! >= 28)) {
            plate(w, B(-w1 / 2, -d + 1.5 - R, w1 / 2, -d + 1.5, e0, e0 + ws * IN), wsrc, `${tag}:weld`);
            plate(w, B(-w1 / 2, d - 1.5, w1 / 2, d - 1.5 + R, e0, e0 + ws * IN), wsrc, `${tag}:weld`);
          }
          // the erection lugs (the user, v2.2.5: present after they were cut off once the splice was welded): on each PL2 face, centred,
          // a plate on the lower piece and one on the upper standing square to the face, cut back to a stub.  Their size is not on
          // the drawings: 3/4" thick, 1" proud, 8" tall, 1/2" clear of the weld (ASSUMED, from the user's friend's model)
          const LT = 0.75, LP = 1, LH = 8, lsrc = `${s0}: splice ${det} at El ${e0}: an erection lug's stub, cut off after the splice was welded (3/4" x 1" proud x 8": ASSUMED, not on the drawings)`;
          for (const sx of [-1, 1]) {
            const x0 = sx > 0 ? b : -b - LP, x1 = sx > 0 ? b + LP : -b;
            plate(w, B(x0, -LT / 2, x1, LT / 2, e0 + (ws + 0.5) * IN, e0 + (ws + 0.5 + LH) * IN), lsrc, `${tag}:lug`);
            plate(w, B(x0, -LT / 2, x1, LT / 2, e0 - (0.5 + LH) * IN, e0 - 0.5 * IN), lsrc, `${tag}:lug`);
          }
          welds++;
        }
        if (!hide) { const v = B(-b + t2, -zi, b - t2, zi, e0, e1); cavities.push({ min: [v[0], v[1], v[2]], max: [v[3], v[4], v[5]], why: `${c.id}${set.tower}: closed between its plates, the ground / truss and the cap` }); }
        cap = nextP ? null : B(-b, -d, b, d, e1, e1 + IN);
      }
      top = p.el1;
      // base detail 601A (3-AB2-20): wing plates at the foot of the corner columns
      if (p.det === '601A') {
        const bb = p.B! / 2, dd = p.D! / 2;
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          const a = sx * (bb - 1 - 1.5) * IN, b0 = sz * dd * IN, b1 = sz * (dd + 12) * IN, y0 = Y(CORE_BASE_EL);
          const src = `Drawing Book 3: 3-AB2-20 base detail 601A, column ${c.id}${set.tower}: 3" wing plate (Fy 36), 1'-0" past the end, 3'-0" then 1'-0" taper; its face 1" in from PL2's`;
          if (!sw) polyPlate(w, [c.x + a, 0, 0], [0, 0, 1], [0, 1, 0], [[c.z + b0, y0], [c.z + b1, y0], [c.z + b1, y0 + 3], [c.z + b0, y0 + 4]], 3 * IN, { mat: MAT, src, tag: `${tag}:wing`, texel: 1 / 6 });
          else polyPlate(w, [0, 0, c.z + a], [1, 0, 0], [0, 1, 0], [[c.x + b0, y0], [c.x + b1, y0], [c.x + b1, y0 + 3], [c.x + b0, y0 + 4]], 3 * IN, { mat: MAT, src, tag: `${tag}:wing`, texel: 1 / 6 });
        }
      }
    }
    if (cap) plate(w, cap, `${set.src}: splice El ${top} (3'-0" over Floor 9), the column carries on: a 1" cap here ASSUMED`, `${tag}:cap`);
  }
  return { notes: [`Tower ${set.tower}: ${set.cols.length} core columns plate by plate; ${welds} splices' welds`], cavities };
}
function wfColumnSet(w: World, wf: Record<string, WFDim>, x: number, z: number, y0: number, y1: number, shape: string, depthAlong: 'x' | 'z', src: string, tag: string, hide = false) {
  if (wf === WF) return wfColumn(w, x, z, y0, y1, shape, depthAlong, src, tag, hide);
  const saved = { ...WF }; Object.assign(WF, wf);
  try { wfColumn(w, x, z, y0, y1, shape, depthAlong, src, tag, hide); } finally { for (const k of Object.keys(WF)) if (!(k in saved)) delete WF[k]; Object.assign(WF, saved); }
}

// ------------------------------------------------------------------ INTERIOR COLUMNS TO FLOOR 1
export interface InteriorSet { cols: { id: string; x: number; z: number; pieces: { el0: number; el1: number; shape: string }[] }[]; wf: Record<string, WFDim>; depthAlong: 'x' | 'z'; tower: string; src: string; tag: string }
const A_INT: InteriorSet = { cols: data.interior, wf: WF, depthAlong: 'z', tower: 'A', src: 'Drawing Book 6: 6-A6-2..4 interior columns to Floor 1', tag: 'col:interior' };
export function buildInteriorColumns(w: World, set: InteriorSet = A_INT): { notes: string[] } {
  const Y = yOf;
  for (const c of set.cols)
    for (const p of c.pieces)
      wfColumnSet(w, set.wf, c.x, c.z, Y(p.el0), Y(p.el1), p.shape, set.depthAlong, `${set.src}, column ${c.id}${set.tower}, El ${p.el0} - ${p.el1}` + (p.el1 === 309.125 ? ' (its top level with Floor 1\'s beams\', El 309\'-1 1/2": details 101C / 102C, 6-AB2-2.2 / 3.2)' : ''), `${set.tag}:${c.id}`);
  return { notes: [`Tower ${set.tower}: ${set.cols.length} interior columns to Floor 1 (Drawing Book 6)`] };
}
void FACE;
export type { V3 };
