// What held the columns in place until their welds were made (v2.10.8, the user): the stubs of the erection lugs at the splices, and at
// the core columns' feet.  Neither is on the drawings in hand (the fabricators' own, on their shop drawings): shapes from photographs, sizes ASSUMED.
//
// THE SPLICES.  Two L-shaped lugs on each PL2 face of each piece, burnt off once the splice was welded, a low stub of each left on the face: a stem
// up (or down) the column and a leg beside the joint, outward to the column's edge, the four about the joint like two T's on their sides.
//   the arrangement: the user's friend's model (stems near the middle, legs about 0.28 of the face long, ending about 0.13 of it from the edge);
//   the stems: NIST NCSTAR 1-3C Fig. 4-2 (recovered 801B, 15" x 16", the splice at Floor 80): two lines of stubs across the weld, about 8" apart
//   and each 7" to 8" long; the user's photograph of a recovered column end shows the same two strips.
// THE FEET.  The photograph of a grillage being set (Dreier Steel; the 501 group's: nine beams under, 5'-6" x 8'-10" of plate over) shows four plates
// standing on the base plate, one square to the middle of each face of the column to come, about 12" long, 8" to 9" high and 1" thick, about 1 1/2"
// clear of the face, for bolts; the user's drawing of a core column's base shows each bolted to a ply on the column.  They too were cut off once the
// column was welded (the user, v2.10.8): the stubs of both are left.  The core column base in the memorial museum, by its proportions one of the 701 / 503
// kind, has a cut mark at the middle of each of its four faces: so not at the corner columns only.  At the others ASSUMED (columns_below_floor1.md).
import { yOf } from '../core/units';
import type { World } from '../world/world';
import { boxMinMax } from '../world/world';

const IN = 1 / 12, MAT = 'steel_primer';
const T = 0.75, STEM = 8, GAUGE = 4, GAP = 0.5;
export const LUG_PROUD = 1;
export const LUG_SRC = `an erection lug's stub, one of two L's on each side of each piece, cut off after the splice was welded (the user, v2.10.8; as the user's friend's model and NIST NCSTAR 1-3C Fig. 4-2; 3/4" thick, 1" proud, the stem 8", 8" apart: ASSUMED, not on the drawings)`;
/** the stubs on one face, `width` wide (in): rectangles [u0, u1, v0, v1], u along the joint from the face's middle, v up from the joint; `weld` the
 *  splice weld's height on the face */
export function lugStubs(width: number, weld: number): [number, number, number, number][] {
  const u1 = GAUGE + T / 2, leg = Math.min(12, 0.37 * width - u1), out: [number, number, number, number][] = [];
  for (const s of [-1, 1]) for (const up of [1, -1]) {
    const v = (a: number, b: number): [number, number] => (up > 0 ? [weld + GAP + a, weld + GAP + b] : [-GAP - b, -GAP - a]);
    const u = (a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a]);
    out.push([...u(GAUGE - T / 2, u1), ...v(0, STEM)]);
    if (leg > 0.5) out.push([...u(u1, u1 + leg), ...v(0, T)]);
  }
  return out;
}

/** a foot lug's place: the column's face at `f` (in from its centre) along the axis `n`, the column's centre (x, z), its foot El `el`; `edge` the base
 *  plate's edge (in from the centre), 0 where the column stands on plate X in its casing */
export interface FootLug { x: number; z: number; n: [number, number]; f: number; el: number; edge: number; src: string; tag: string }
const LONG = 12, HIGH = 8.5, BASE_T = 1, OFF = 1.5;
/** what is left of one: the stub of the column's lug, upright at the middle of its face, and beside it the stub of the base plate's, square to the face */
export function footStubs(w: World, c: FootLug): void {
  const s: [number, number] = [-c.n[1], c.n[0]];          // along the face
  const put = (ra: number, rb: number, ta: number, tb: number, ea: number, eb: number, src: string) => {
    const p = [c.x + (c.n[0] * ra + s[0] * ta) * IN, c.z + (c.n[1] * ra + s[1] * ta) * IN], q = [c.x + (c.n[0] * rb + s[0] * tb) * IN, c.z + (c.n[1] * rb + s[1] * tb) * IN];
    w.solid({ ...boxMinMax([Math.min(p[0], q[0]), yOf(ea), Math.min(p[1], q[1])], [Math.max(p[0], q[0]), yOf(eb), Math.max(p[1], q[1])]), mat: MAT, src, tag: `${c.tag}:lug` });
  };
  const why = '(the user, v2.10.8; its place and length by the photograph of the 501 group\'s grillage being set, 1" left standing: ASSUMED, not on the drawings)';
  put(c.f, c.f + LUG_PROUD, BASE_T / 2, BASE_T / 2 + T, c.el + 0.5 * IN, c.el + (0.5 + HIGH) * IN, `${c.src}: the stub of the lug that held the column's foot, 3/4" x 8 1/2", cut off after it was welded ${why}`);
  const r0 = c.f + OFF, r1 = Math.min(r0 + LONG, c.edge - 0.5);
  if (r1 - r0 >= 4) put(r0, r1, -BASE_T / 2, BASE_T / 2, c.el, c.el + LUG_PROUD * IN, `${c.src}: the stub of the plate that stood on the base plate and was bolted to the column's lug, 1" x ${(r1 - r0).toFixed(1)}", cut off after the column was welded ${why}`);
}
