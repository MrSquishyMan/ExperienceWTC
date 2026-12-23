// The mechanical floor's railing along the setback (v2.12.4, Floor 7: A-AB-313 E / H, A-AB-314 A / C, A-AB-317 A, A-AB-322 B): two aluminum bars 3/4" x 3/4", the top
// one's top 4'-2" over the structural slab, the other 1'-5" under it, 2" inside the coping's edge (1'-9" from the columns' reference line); a post between them at every
// column, held by an arm on a 1/4" x 6" x 6" bracket plate with four fasteners.
//   v2.12.4b (the user: "there also weren't those extra brackets.  it just mounted to the steel"): the bracket plate lies on the column's own inner face; the bent plate of
//   A-AB-317 A behind the columns' covers is left out, and the rail ends on a post at the end column at all eight ends (A-AB-322 B; at the vestibules it ran past the last post)
//   ASSUMED: the arm's height (scaled, at the posts' middle); the fasteners 3/8", tapped into the steel.  The end post stands 6 1/4" in from the end column's middle (about 8" on the
//   sheet), so that its whole plate lies on the column
// Tags: arch:f7:railing:<part>
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { boltAlong } from '../gen/bolt';

/** top, low: the bars' tops (El); near: the bars' outer face, steel: the columns' inner face, all from the tower's middle; at: the columns along a wall */
export interface Railing { top: number; low: number; near: number; steel: number; at: number[]; end: number; src: string }
const IN = 1 / 12, B = 0.75 * IN, T = 0.25 * IN;

export function buildRailing(w: World, R: Railing, lv: string): number {
  const n0 = w.solids.length, mid = (R.top + R.low - B) / 2, top = yOf(R.top), low = yOf(R.low);
  for (const [ax, sg] of [[0, -1], [0, 1], [1, -1], [1, 1]] as [0 | 1, 1 | -1][]) {
    /** u along the wall, d from the tower's middle to the wall */
    const box = (u0: number, u1: number, y0: number, y1: number, d0: number, d1: number, mat: string, part: string, what: string) => {
      const u = (u0 + u1) / 2, d = sg * (d0 + d1) / 2, hu = (u1 - u0) / 2, hd = Math.abs(d1 - d0) / 2;
      w.solid({ c: ax ? [d, (y0 + y1) / 2, u] : [u, (y0 + y1) / 2, d], h: ax ? [hd, (y1 - y0) / 2, hu] : [hu, (y1 - y0) / 2, hd], mat, src: `${R.src}: ${what}`, tag: `arch:${lv}:railing:${part}`, texel: 1 / 8 });
    };
    const e = R.end + B / 2, far = R.near - B, y = yOf(mid), alu = 'aluminum', out: V3 = ax ? [sg, 0, 0] : [0, 0, sg], along: V3 = ax ? [0, 0, 1] : [1, 0, 0];
    box(-e, e, top - B, top, far, R.near, alu, 'rail', 'the top bar'); box(-e, e, low - B, low, far, R.near, alu, 'rail', 'the lower bar');
    for (const u of [-R.end, ...R.at, R.end]) {
      box(u - B / 2, u + B / 2, low, top - B, far, R.near, alu, 'post', 'post between the bars, at each column');
      box(u - B / 2, u + B / 2, y - B / 2, y + B / 2, R.near, R.steel - T, alu, 'post', 'the arm to the bracket plate');
      box(u - 3 * IN, u + 3 * IN, y - 3 * IN, y + 3 * IN, R.steel - T, R.steel, alu, 'plate', 'bracket plate 1/4" x 6" x 6", on the column\'s steel');
      for (const q of [-1, 1]) for (const v of [-1, 1])
        boltAlong(w, ax ? [sg * (R.steel - T), y + v * 1.75 * IN, u + q * 1.75 * IN] : [u + q * 1.75 * IN, y + v * 1.75 * IN, sg * (R.steel - T)], out, along, T, 0.375, { mat: 'steel', src: `${R.src}: stainless fastener 3/8" into the column's plate (its size ASSUMED)`, tag: `arch:${lv}:railing:bolt`, tapped: true });
    }
  }
  return w.solids.length - n0;
}
