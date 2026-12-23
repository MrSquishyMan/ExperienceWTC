// The mechanical floor's railing along the setback (v2.12.4, Floor 7: A-AB-313 E / H, A-AB-314 A / C, A-AB-317 A, A-AB-322 B): two aluminum bars 3/4" x 3/4", the top
// one's top 4'-2" over the structural slab, the other 1'-5" under it, 2" inside the coping's edge (1'-9" from the columns' reference line); a post between them at every
// column, held by an arm on a 1/4" x 6" x 6" bracket plate, four fasteners into a 1/4" x 6" bent plate welded to the column.
//   ASSUMED: the arm's height (scaled, at the posts' middle); the fasteners 3/8"; the columns' covers come with the facade, so the plate lies on the bent plate itself.
//   the last bracket, at the end columns, stands 8" in from the column's middle on the sheet; 5 3/4" here, so that the bent plate still finds the column's steel
// Tags: arch:f7:railing:<part>, and arch:f7:railing:seat (the bent plates, by the structural steel)
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { boltAlong } from '../gen/bolt';

/** top, low: the bars' tops (El); near: the bars' outer face, cover: the bent plate's inner face, steel: the columns' inner face, all from the tower's middle; at: the columns along a wall */
export interface Railing { top: number; low: number; near: number; cover: number; steel: number; at: number[]; end: number; vest?: number; src: string }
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
    // v2.12.4a: at the NE and SW corners, the vestibules' (A-AB-322 A), the bars stop at the end column's cover, no post or bracket there
    const vs = R.vest ? -sg : 0, e0 = vs < 0 ? -R.vest! : -e, e1 = vs > 0 ? R.vest! : e;
    box(e0, e1, top - B, top, far, R.near, alu, 'rail', 'the top bar'); box(e0, e1, low - B, low, far, R.near, alu, 'rail', 'the lower bar');
    for (const u of [-R.end, ...R.at, R.end]) {
      if (vs && u === vs * R.end) continue;
      const last = Math.abs(u) === R.end ? Math.sign(u) : 0, H = 3.5 * IN;
      box(u - B / 2, u + B / 2, low, top - B, far, R.near, alu, 'post', 'post between the bars, at each column');
      box(u - B / 2, u + B / 2, y - B / 2, y + B / 2, R.near, R.cover - T, alu, 'post', 'the arm to the bracket plate');
      box(u - 3 * IN, u + 3 * IN, y - 3 * IN, y + 3 * IN, R.cover - T, R.cover, alu, 'plate', 'bracket plate 1/4" x 6" x 6"');
      const bent = 'bent plate 1/4" x 6", 7" wide, welded to the column';
      box(u - H, u + H, y - 3 * IN, y + 3 * IN, R.cover, R.cover + T, 'steel_primer', 'seat', bent);
      for (const q of [-1, 1]) {
        const a = u + q * H, i = a - q * T;
        box(Math.min(a, i), Math.max(a, i), y - 3 * IN, y + 3 * IN, R.cover + T, R.steel, 'steel_primer', 'seat', bent);
        if (q !== last) box(Math.min(a, a + q * IN), Math.max(a, a + q * IN), y - 3 * IN, y + 3 * IN, R.steel - T, R.steel, 'steel_primer', 'seat', bent);
        for (const v of [-1, 1]) boltAlong(w, ax ? [sg * (R.cover - T), y + v * 1.75 * IN, u + q * 1.75 * IN] : [u + q * 1.75 * IN, y + v * 1.75 * IN, sg * (R.cover - T)], out, along, 2 * T, 0.375, { mat: 'steel', src: `${R.src}: stainless fastener 3/8" (its size ASSUMED)`, tag: `arch:${lv}:railing:bolt` });
      }
    }
  }
  return w.solids.length - n0;
}
