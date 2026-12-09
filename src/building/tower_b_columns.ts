// TOWER B — THE PERIMETER COLUMNS BELOW FLOOR 1 AND THE PATH TRUSSES IN THE EXTERIOR WALL, plate by plate (v2.0.16).
// Data: data/tower_b/columns.json, written by tools/plans/towerb_columns.py from Drawing Book 1 section 1-B2 (see its header).
//   Tower B's frame is Tower A's turned a quarter: wall 100 faces west, 200 north, 300 east, 400 south (the 11 columns the trusses
//   carry are the 11 the site plan leaves out).
//   COLUMNS (1-B2-2 .. 5 schedules; 1-B2-19 types 1000 / 8000 / 2000, 1-B2-24 .. 26 types 3000 / 4000): welded boxes as Tower A's,
//     2'-3" deep on the exterior column reference line, 2'-8" (2000 .. 4000) or 1'-6 3/4" (1000 / 8000) along the wall; 8000 above
//     the corner splice as Tower A's.  3000 / 4000: PL3 (T3 x 28 / 29") on the outside of both face plates and, for 4000, PL4
//     (T4 x 18") on the outside of both side plates, from the bottom of the piece up to the truss node named in the schedule (the details show the node, not where the plates stop).  139 / 148 splice at El 290 (not 287).
//     The 11 carried columns (142, 145, 230, 233, 245, 251, 315, 318, 409, 427, 430) start on a bearing plate on the truss
//     (details 81 / 82, 89 / 90, 93, 98, 181 / 182) and run up to the El 318 splice.
//   The PATH trusses themselves are members of the exterior wall: src/building/tower_b_ext_wall.ts (v2.0.17).
import { yOf } from '../core/units';
import { boxMinMax, type World } from '../world/world';
import type { Cavity } from '../world/cull';
import data from '../../data/tower_b/columns.json';

const IN = 1 / 12;
const MAT = 'steel_primer';
const SRC = 'Drawing Book 1 (Tower B, 1-B2)';
type Box = [number, number, number, number, number, number];
function plate(w: World, b: Box, src: string, tag: string) {
  if (b[3] - b[0] < 1e-6 || b[4] - b[1] < 1e-6 || b[5] - b[2] < 1e-6) return;
  w.solid({ ...boxMinMax([b[0], b[1], b[2]], [b[3], b[4], b[5]]), mat: MAT, src, tag });
}

interface Piece { el0: number; el1: number; type: string; t1: number; t2: number; t1a?: number; t2a?: number; t3?: number; w3?: number; t4?: number; w4?: number; pl3top?: number; det?: string;
  base?: { det: string; sheet: string; along: number; t: number; across: number; fy: number } }
interface Col { id: string; wall: number; s: number; x: number; z: number; u: number[]; n: number[]; pieces: Piece[] }

export function buildTowerBPerimeter(w: World): { notes: string[]; cavities: Cavity[] } {
  const cavities: Cavity[] = [], Y = yOf, D = 27, HD = D / 2;
  for (const c of data.perimeter as Col[]) {
    const narrow = c.pieces[0].type.startsWith('1'), HW = (narrow ? 18.75 : 32) / 2;
    // a box in the column's frame: a along the wall (in), d across, outward + (in), between two elevations (ft)
    const box = (a0: number, a1: number, d0: number, d1: number, e0: number, e1: number): Box => {
      const p = [c.x + (c.u[0] * a0 + c.n[0] * d0) * IN, c.z + (c.u[1] * a0 + c.n[1] * d0) * IN];
      const q = [c.x + (c.u[0] * a1 + c.n[0] * d1) * IN, c.z + (c.u[1] * a1 + c.n[1] * d1) * IN];
      return [Math.min(p[0], q[0]), Y(e0), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Y(e1), Math.max(p[1], q[1])];
    };
    const tag = `col:towerB:perimeter:${c.id}`;
    const where = (pc: Piece, e0: number, e1: number, what: string) => `${SRC}: 1-B2-${2 + Math.floor(c.wall / 100) - 1} column ${c.id}B, ${what}type ${pc.type}, El ${e0.toFixed(2)} - ${e1.toFixed(2)}`;
    const boxCol = (pc: Piece, e0: number, e1: number, what: string) => {
      const src = where(pc, e0, e1, what);
      plate(w, box(-HW, HW, HD - pc.t2, HD, e0, e1), `${src}; PL2 ${pc.t2}" outside face`, `${tag}:pl2`);
      plate(w, box(-HW, HW, -HD, -HD + pc.t2, e0, e1), `${src}; PL2 ${pc.t2}" inside face`, `${tag}:pl2`);
      plate(w, box(-HW, -HW + pc.t1, -HD + pc.t2, HD - pc.t2, e0, e1), `${src}; PL1 ${pc.t1}" side`, `${tag}:pl1`);
      plate(w, box(HW - pc.t1, HW, -HD + pc.t2, HD - pc.t2, e0, e1), `${src}; PL1 ${pc.t1}" side`, `${tag}:pl1`);
      if (pc.t3) {   // types 3000 / 4000 (1-B2-25, 26)
        const top = pc.pl3top!, h3 = pc.w3! / 2, sd = `${where(pc, e0, top, what)}: up to the truss node (detail ${pc.det}): the underside of its chord, where the truss's face plates take over (ASSUMED)`;
        plate(w, box(-h3, h3, HD, HD + pc.t3, e0, top), `${sd}; PL3 ${pc.t3}" x ${pc.w3}" on the outside face (1-B2-25)`, `${tag}:pl3`);
        plate(w, box(-h3, h3, -HD - pc.t3, -HD, e0, top), `${sd}; PL3 ${pc.t3}" x ${pc.w3}" on the inside face (1-B2-25)`, `${tag}:pl3`);
        if (pc.t4) {
          const h4 = pc.w4! / 2;
          plate(w, box(HW, HW + pc.t4, -h4, h4, e0, top), `${sd}; PL4 ${pc.t4}" x ${pc.w4}" on the side (1-B2-26)`, `${tag}:pl4`);
          plate(w, box(-HW - pc.t4, -HW, -h4, h4, e0, top), `${sd}; PL4 ${pc.t4}" x ${pc.w4}" on the side (1-B2-26)`, `${tag}:pl4`);
        }
      }
    };
    const pcs = c.pieces, last = pcs[pcs.length - 1];
    if (last.base) {   // carried by a truss: the bearing plate under it (the connection detail)
      const b = last.base, e = last.el0;
      plate(w, box(-b.along / 2, b.along / 2, -b.across / 2, b.across / 2, e - b.t * IN, e),
        `${SRC}: ${b.sheet} detail ${b.det}, column ${c.id}B on the truss: bearing plate PL ${b.along} x ${b.t} x ${Math.floor(b.across / 12)}'-${b.across % 12}" (Fy ${b.fy} ksi), centred under the column (across the wall ASSUMED)`, `${tag}:bearing`);
    }
    if (!last.type.startsWith('8')) {
      for (const pc of pcs) boxCol(pc, pc.el0, pc.el1, pcs.length > 1 ? (pc === last ? 'upper piece, ' : 'lower piece, ') : 'on the truss, ');
      const b = box(-HW + last.t1, HW - last.t1, -HD + last.t2, HD - last.t2, pcs[0].el0, last.el1);
      cavities.push({ min: [b[0], b[1], b[2]], max: [b[3], b[4], b[5]], why: `${c.id}B: closed by the ground / its bearing plate and the cap` });
      plate(w, box(-HW, HW, -HD, HD, last.el1, last.el1 + IN), `${SRC}: splice El 318.00, the column carries on as the tree (not built yet): a 1" cap here ASSUMED`, `${tag}:cap`);
      continue;
    }
    // type 8000 above the corner splice (1-B2-21, 22; as Tower A's 1-A2-20, 21)
    const lo = pcs[0], up = last, SPL = 310 - 0.5, t1a = up.t1a!, t2a = up.t2a!, OUT = 7, BUTT = 5 / 8;
    boxCol(lo, lo.el0, lo.el1, 'lower piece, ');
    boxCol(up, up.el0, SPL, 'upper piece (below the splice 6" under El 310), ');
    plate(w, box(-HW + up.t1, HW - up.t1, OUT - t2a, OUT, SPL - 2, SPL), `${SRC}: column ${c.id}B type ${up.type}: PL2A ${t2a}" carried 2'-0" below the splice (as 1-A2-21 section b-b)`, `${tag}:pl2a`);
    plate(w, box(-HW + up.t1, HW - up.t1, -HD + up.t2, OUT - t2a, SPL - BUTT * IN, SPL), `${SRC}: column ${c.id}B type ${up.type}: butt plate 5/8" at the splice`, `${tag}:butt`);
    const s8 = `${SRC}: column ${c.id}B type ${up.type} above the splice El ${SPL} - 318: 1'-6 3/4" x 1'-8 1/2", 7" outside the reference line`;
    plate(w, box(-HW, HW, OUT - t2a, OUT, SPL, up.el1), `${s8}; PL2A ${t2a}" outside face`, `${tag}:pl2a`);
    plate(w, box(-HW, HW, -HD, -HD + t2a, SPL, up.el1), `${s8}; PL2A ${t2a}" inside face`, `${tag}:pl2a`);
    plate(w, box(-HW, -HW + t1a, -HD + t2a, OUT - t2a, SPL, up.el1), `${s8}; PL1A ${t1a}" side`, `${tag}:pl1a`);
    plate(w, box(HW - t1a, HW, -HD + t2a, OUT - t2a, SPL, up.el1), `${s8}; PL1A ${t1a}" side`, `${tag}:pl1a`);
    const v1 = box(-HW + t1a, HW - t1a, -HD + t2a, OUT - t2a, SPL, up.el1);
    cavities.push({ min: [v1[0], v1[1], v1[2]], max: [v1[3], v1[4], v1[5]], why: `${c.id}B above the splice: closed by the butt plate and the cap` });
    plate(w, box(-HW, HW, -HD, OUT, up.el1, up.el1 + IN), `${SRC}: splice El 318.00, the column carries on as the tree (not built yet): a 1" cap here ASSUMED`, `${tag}:cap`);
  }
  const carried = (data.perimeter as Col[]).filter(c => c.pieces[c.pieces.length - 1].base).map(c => c.id);
  return { notes: [`Tower B: 84 perimeter columns plate by plate (1-B2-2..5), ${carried.length} on the PATH trusses (${carried.join(', ')})`], cavities };
}

