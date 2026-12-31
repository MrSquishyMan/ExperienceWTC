// TOWER A: B2's electrical work (v2.22.5).  E-A-6 rev 1 (12-18-67), its marks after E-A-1; the lights of the rooms and of corridors no. 3 - 5 after T-A-A-284 rev 15; closet C after E-A-86 rev 1 ("typical plan, sub-level #1"), its panels after
//   E-A-115 rev 1; places: tools/plans/b2_elec_place.ts; the conduits' ways: b2_wires.ts (over the lights), b2_floor.py (in the slab).  The lights, devices and their conduits are drawn by level_elec.ts, as B4's and B3's.
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import { hangLater } from '../gen/mep';
import { Kit } from '../gen/kit';
import type { World } from '../world/world';
import { conduitRun } from './b6_elec';
import { at } from './level_elec';

const IN = 1 / 12, i = (v: number) => v * IN, C = 103.583, E6 = 'E-A-6 rev 1', LAY = 'elec:b2', TOP = 295.2;
/** a plan's point: E, N (ft), El -> x, El, z */
const P = (e: number, n: number, el: number): number[] => [C - e, el, C - n];

// ---------------------------------------------------------------- the telephone company's empty conduits, "run hard to underside of steel": side by side on trapezes
const OD: Record<string, number> = { '3': 3.5, '4': 4.5 }, T8 = Math.tan(Math.PI / 8);
function banks(w: World, errors: string[]): number {
  let n = 0; const Y = 291.94, tag = `${LAY}:bank`;
  const run = (name: string, size: string, pts: number[][], src: string, bend?: number) => { conduitRun(w, { name, size, pts }, src, `${tag}:${name.replace(/[^\w-]+/g, '_')}`, tag, { clip: false, close: true, bare: true, r: bend }, errors); n++; };
  /** the bushing on a conduit's end and the cap in it: p, the way out of it */
  const cap = (p: number[], d: V3, size: string, src: string) => { const r = i(OD[size] / 2), K = new Kit(w, { o: at(p), z: d[1] ? [1, 0, 0] : [d[2], 0, -d[0]], y: d[1] ? [0, 0, 1] : [0, 1, 0], d }, src, `${tag}:cap`); K.turn([0, 0, 0], 'd', [[0, r * 1.09], [i(0.95), r * 1.09], [i(1.1), r * 1.02]], 'conduit_paint', 'its bushing', 'cap'); K.turn([0, 0, i(1.1)], 'd', [[0, r * 0.93], [i(0.12), r * 0.9]], 'galv_deck', 'its cap', 'cap'); };
  /** trapezes under a straight stretch of conduits side by side: along k (0: east and west, 2: north and south), their middle c, how wide, from a to b */
  const hang = (k: 0 | 2, c: number, wide: number, a: number, b: number, el: number, size: string, src: string) => { const l = Math.abs(b - a), m = Math.max(1, Math.round(l / 9)); for (let j = 0; j < m; j++) { const s = Math.min(a, b) + l * (j + 0.5) / m, r = Math.min(3, l * 0.5 / m - 0.3); hangLater(w, { src: `${src}: a trapeze under them (ASSUMED)`, tag: `${tag}:hanger`, p: at(k ? [c, el, s] : [s, el, c]), d: k ? [0, 0, 1] : [1, 0, 0], side: k ? [1, 0, 0] : [0, 0, 1], a: wide, b: i(OD[size]), from: -r, to: r, only: 'hung' }); } };
  { // ---- ten 4" from the west wall by columns 451 - 454 to the slab's opening by column 501, and up
    const src = `${E6}: '10-4" empty telephone conduits up to 7th fl. (run hard to underside of steel)'`, S = 0.4375, N0 = 140.49;
    for (let k = 0; k < 10; k++) { const nn = N0 - S * k, e = k % 2 ? 171.71 : 172.5; run(`telephone conduit ${k + 1} to the 7th floor, west`, '4', [P(205.8, nn, Y), P(e, nn, Y), P(e, nn, TOP)], src); }
    hang(0, C - (N0 - S * 4.5), S * 9 + i(4.5), C - 204.8, C - 175.6, Y, '4', src); }
  { // ---- ten 4" and three 3" from the west wall by column 442 through the structural shop, over corridors no. 3 and 4, to the telephone splice room; the three to telephone closet S.E.
    const src = `${E6}: '10-4" & 3-3" empty telephone conduits (run hard to underside of steel)'`, D3 = 291.4;
    const L = Array.from({ length: 13 }, (_, k) => { const a = k < 5, s = k < 10 ? 0.45 * k : 4.05 + 0.4 * (k - 9), to = a ? 94.95 - 0.45 * k : 89.70 - (s - 2.25); return { k, from: 101.3 - s, to, bend: (a ? 191.0 : 194.6) + T8 * (a ? s : s - 2.25), four: k < 10 }; });
    for (const { k, from, to, bend, four } of L) {
      const e2 = bend - (from - to), head = [P(205.8, from, Y), P(bend, from, Y), P(e2, to, Y)];
      if (four) { const e = 28.75 + 0.42 * k; run(`telephone conduit ${k + 1} to the splice room`, '4', [...head, P(e, to, Y), P(e, 79.04, Y)], src); cap(P(e, 79.04, Y), [0, 0, 1], '4', `${E6}: 'bush & cap 6" inside tel. splice rm.'`); }
      else { const j = k - 10, e = 103 + 0.35 * j, nn = 67.35 - 0.35 * j, x = 94.05 + 0.35 * j, dd = Y - D3;   // (down under the standpipe by column 1005, then along the A.C. and pipe shaft's south wall: the sheet draws them as one line right there)
        run(`telephone conduit ${j + 1} to telephone closet S.E.`, '3', [...head, P(e, to, Y), P(e, 84.6, Y), P(e, 84.6 - dd, D3), P(e, nn, D3), P(x, nn, D3), P(x, 64.58, D3)], src, 2.4); cap(P(x, 64.58, D3), [0, 0, 1], '3', `${E6}: 'bush & cap 6" inside tel. cl.'`); }
    }
    const mid = (a: number, b: number, f: 'from' | 'to') => C - (L[a][f] + L[b][f]) / 2, wide = (a: number, b: number, f: 'from' | 'to') => Math.abs(L[a][f] - L[b][f]) + i(4.5);
    hang(0, mid(0, 12, 'from'), wide(0, 12, 'from'), C - 204.8, C - 197.6, Y, '4', src);
    for (const [a, b] of [[0, 4], [5, 12]]) { hang(0, mid(a, b, 'to'), wide(a, b, 'to'), C - 182.0, C - 105.6, Y, '4', src); }
    hang(0, mid(0, 4, 'to'), wide(0, 4, 'to'), C - 103, C - 32.5, Y, '4', src); hang(0, mid(5, 9, 'to'), wide(5, 9, 'to'), C - 103, C - 34.8, Y, '4', src); hang(2, C - (28.75 + 0.42 * 4.5), 0.42 * 9 + i(4.5), C - 85.8, C - 80.4, Y, '4', src);
    hang(2, C - 103.35, 0.7 + i(3.5), C - 83.5, C - 68.4, D3, '3', src); }
  { // ---- ten 4" more from the splice room up
    const src = `${E6}: '10-4" empty telephone conduits up to 7th fl.  Bush & cap 6" below underside of 294' slab.'`;
    for (let k = 0; k < 10; k++) { const p = P(k % 2 ? 34.72 : 35.35, k < 3 ? 75.55 - 0.5 * k : 72.62 - 0.53 * (k - 3) /* (a beam between them) */, 293.12); run(`telephone conduit ${k + 1} from the splice room to the 7th floor`, '4', [p, [p[0], TOP, p[2]]], src); cap(p, [0, -1, 0], '4', src); } }
  return n;
}

export function buildB2Elec(w: World): string {
  const errors: string[] = [], n = banks(w, errors);
  if (errors.length) throw new Error(errors.join('\n'));
  return `B2: ${n} of the telephone company's empty conduits`;
}
