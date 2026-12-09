// TOWER B — THE PERIMETER COLUMNS BELOW FLOOR 1 AND THE PATH TRUSSES IN THE EXTERIOR WALL, plate by plate (v2.0.16).
// Data: data/tower_b/columns.json, written by tools/plans/towerb_columns.py from Drawing Book 1 section 1-B2 (see its header).
//   Tower B's frame is Tower A's turned a quarter: wall 100 faces west, 200 north, 300 east, 400 south (the 11 columns the trusses
//   carry are the 11 the site plan leaves out).
//   COLUMNS (1-B2-2 .. 5 schedules; 1-B2-19 types 1000 / 8000 / 2000, 1-B2-24 .. 26 types 3000 / 4000): welded boxes as Tower A's,
//     2'-3" deep on the exterior column reference line, 2'-8" (2000 .. 4000) or 1'-6 3/4" (1000 / 8000) along the wall; 8000 above
//     the corner splice as Tower A's.  3000 / 4000: PL3 (T3 x 28 / 29") on the outside of both face plates and, for 4000, PL4
//     (T4 x 18") on the outside of both side plates, from the bottom of the piece up to the truss node named in the schedule (its
//     chord's top, ASSUMED: the details show the node, not where the plates stop).  139 / 148 splice at El 290 (not 287).
//     The 11 carried columns (142, 145, 230, 233, 245, 251, 315, 318, 409, 427, 430) start on a bearing plate on the truss
//     (details 81 / 82, 89 / 90, 93, 98, 181 / 182) and run up to the El 318 splice.
//   TRUSSES (1-B2-18 schedule, 1-B2-68 type T, connection details 1-B2-92 .. 99, elevations SB-125 .. 128): every member two face
//     plates PL1 (its schedule width in the plane of the wall, flush with the columns' faces 2'-3" apart) and the web PL2 in two
//     halves lapped 2 1/2" at the centre (1-B2-68 section; the halves' lap side ASSUMED).  Members end where the details finish them:
//     at the column faces (weld 1), on the bottom chord, against the bearing plate, against each other on the column centre line,
//     and the V's on the bottom chord (details 80 / 88).
import { yOf } from '../core/units';
import { boxMinMax, type World } from '../world/world';
import { polyPlate, clip2, type P2 } from '../gen/plate';
import type { Cavity } from '../world/cull';
import type { V3 } from '../core/math';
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
        const top = pc.pl3top!, h3 = pc.w3! / 2, sd = `${where(pc, e0, top, what)}: up to the truss node (detail ${pc.det}; its chord's top ASSUMED)`;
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

// ------------------------------------------------------------------ the trusses
interface Member { id: string; type: string; len: string; role: string; w: number; t1: number; t2: number; P: number[]; Q: number[]; clips: [number, number, number, string, number][] }
export function buildTowerBTrusses(w: World): { notes: string[] } {
  const F = data.frames as Record<string, { u: number[]; n: number[]; R: number }>, [CX, CZ] = data.centre;
  let n = 0;
  for (const tr of data.trusses as unknown as { wall: number; members: Member[]; carried: number[] }[]) {
    const fr = F[String(tr.wall)];
    // the wall's plane: (s along the wall ft, e elevation, d across in, outward +) -> world
    const at = (s: number, e: number, d: number): V3 => [CX + s * fr.u[0] + (fr.R + d * IN) * fr.n[0], yOf(e), CZ + s * fr.u[1] + (fr.R + d * IN) * fr.n[1]];
    for (const m of tr.members) {
      const L = Math.hypot(m.Q[0] - m.P[0], m.Q[1] - m.P[1]), a: P2 = [(m.Q[0] - m.P[0]) / L, (m.Q[1] - m.P[1]) / L], p: P2 = [-a[1], a[0]];
      const X: V3 = [a[0] * fr.u[0], a[1], a[0] * fr.u[1]], V: V3 = [p[0] * fr.u[0], p[1], p[0] * fr.u[1]];
      const srcM = `${SRC}: 1-B2-18 truss member ${m.id} (wall ${tr.wall}, SB-12${4 + tr.wall / 100}), ${m.len} workpoint to workpoint, type ${m.type} (1-B2-68), ${m.role}`;
      // a plate: its band across the member's axis [c0, c1] (ft), d0..d1 across the wall (in); clipped at the member's ends
      const part = (c0: number, c1: number, d0: number, d1: number, what: string, sub: string) => {
        const inner = Math.max(d0, -9) < Math.min(d1, 9);   // within PL4's 18" (the column's side plates' cover plates)
        let poly: P2[] = [[-6, c0], [L + 6, c0], [L + 6, c1], [-6, c1]].map(([al, ac]) => [m.P[0] + a[0] * al + p[0] * ac, m.P[1] + a[1] * al + p[1] * ac] as P2);
        const why: string[] = [];
        for (const [ns, ne, c, wh, cIn] of m.clips) { poly = clip2(poly, [ns, ne], inner ? cIn : c); why.push(wh); }
        const loc = poly.map(q => [(q[0] - m.P[0]) * a[0] + (q[1] - m.P[1]) * a[1], (q[0] - m.P[0]) * p[0] + (q[1] - m.P[1]) * p[1]] as P2);
        if (polyPlate(w, at(m.P[0], m.P[1], (d0 + d1) / 2), X, V, loc, (d1 - d0) * IN,
          { mat: MAT, src: `${srcM}; ${what}; ends: ${[...new Set(why)].join(', ')}`, tag: `col:towerB:truss:${m.id}:${sub}` })) n++;
      };
      const W = m.w * IN, H = 13.5;
      // the face plates; where a face plate reaches into PL4's 18", that strip is cut at PL4's face (the bottom chords at 4000 columns)
      for (const [d0, d1, side] of [[H - m.t1, H, 'outside'], [-H, -H + m.t1, 'inside']] as [number, number, string][]) {
        const cutAt = d0 < -9 && d1 > -9 ? -9 : d0 < 9 && d1 > 9 ? 9 : null;
        const spans = cutAt === null ? [[d0, d1]] : [[d0, cutAt], [cutAt, d1]];
        for (const [e0, e1] of spans) part(-W / 2, W / 2, e0, e1, `PL1 ${m.w}" x ${m.t1}" ${side} face plate`, 'pl1');
      }
      // the web in two halves lapped 2 1/2" at the centre line (1-B2-68 section)
      part(-m.t2 * IN, 0, -H + m.t1, 1.25, `PL2 ${m.t2}" web, the inside half (lapped 2 1/2" at the centre, 1-B2-68)`, 'pl2');
      part(0, m.t2 * IN, -1.25, H - m.t1, `PL2 ${m.t2}" web, the outside half (lapped 2 1/2" at the centre, 1-B2-68)`, 'pl2');
    }
  }
  const members = (data.trusses as { members: unknown[] }[]).reduce((k, t) => k + t.members.length, 0);
  return { notes: [`Tower B: the PATH trusses in walls 100 .. 400, ${data.trusses.length} trusses, ${members} members, ${n} plates (1-B2-18, 68, 92..99)`, ...data.notes] };
}
