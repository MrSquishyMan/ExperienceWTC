// TOWER A, B1 (v2.23.4): the fixtures of its two toilets, by 604 - 707: how many and where A-A-17 rev 20's (scaled), with P-A-8 rev 12 and P-A-75 rev 11; marks and heights P-A-1 rev 6, P-A-95.  The men's: two closets on the north wall, two urinals
//   and three basins on the east one; the women's: two closets and two basins on the west one.  Their makes, the mirrors, cabinets and stalls as on B2 and B3 (sanitary.ts, after A-AB-214): ASSUMED.  Ids CW-B1-C1-FLUSH .., CW-B1-U1-FLUSH .., CW- and HW-B1-M1-TAP .., -W1-TAP ..
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import { Kit } from '../gen/kit';
import { World } from '../world/world';
import { floorDrain } from './floor_drain';
import { basin, closet, mirror, soap, stalls, towels, urinal, vendor, type Ctx } from './sanitary';

const C = 103.583, FL = 294 + 0.125 / 12, E: V3 = [1, 0, 0], W: V3 = [-1, 0, 0], N: V3 = [0, 0, -1], S: V3 = [0, 0, 1];
/** which closets, urinals and basins there are, for the water's net (tools/plans/b6_net.py counts the same) */
export const FIX = { mc: [80.5, 77.7], mu: [123.9, 121.9], mb: [117.8, 115.7, 113.6], wc: [125.6, 122.8], wb: [119.3, 117.2] };
export function buildB1Sanitary(w: World): { notes: string[] } {
  const y = yOf(FL), at = (e: number, n: number): V3 => [C - e, y, C - n], ctx = (what: string): Ctx => ({ w, src: `${what} (A-A-17 rev 20, P-A-8 rev 12; the fixtures' make ASSUMED)`, lv: 'b1', up: 'B1' }); let c = 0;
  const flush = (K: Ctx, o: V3, z: V3, d: V3, name: string) => closet(K, o, z, d, `${name}, closet ${++c}`, `CW-B1-C${c}-FLUSH`, true);
  const wash = (K: Ctx, o: V3, z: V3, d: V3, name: string, id: string) => { basin(K, o, z, d, `${name}, basin ${id.slice(1)}`, id); soap(K, o, z, d); };
  { const K = ctx("the men's toilet"), T = "the men's toilet", n = 125 + 10 / 12, e = 72, f = 121; for (const v of FIX.mc) flush(K, at(v, n), W, S, T);
    FIX.mu.forEach((v, k) => urinal(K, at(e, v), N, W, `${T}, urinal ${k + 1}`, 13.4, `CW-B1-U${k + 1}-FLUSH`)); FIX.mb.forEach((v, k) => wash(K, at(e, v), N, W, T, `M${k + 1}`));
    stalls(K, at(81 + 2.5 / 12, f), E, S, [0, 81 + 2.5 / 12 - 78.9, 81 + 2.5 / 12 - 76.3], n - f, 'its stalls', 0.001, [1, 0]); mirror(K, at(e, 115.7), N, W, 4, 6, 6); towels(K, at(75.9, 111 + 8 / 12), E, N, 6, 1); }
  { const K = ctx("the women's toilet"), T = "the women's toilet", e = 54, b = 54.5, f = e - 5; for (const v of FIX.wc) flush(K, at(e, v), S, E, T); FIX.wb.forEach((v, k) => wash(K, at(b, v), S, E, T, `W${k + 1}`));
    stalls(K, at(f, 121 + 4 / 12), N, E, [0, 124.2 - 121 - 4 / 12, 127.1247 - 121 - 4 / 12], 5, 'its stalls', 0, [1, 0], true); mirror(K, at(b, 118.25), S, E, 4, 6, 4); towels(K, at(b, 115.5), S, E, 5, -1); vendor(K, at(50.3, 120 + 9.5 / 12), W, S); }
  // ---- the southern half's seven 2" drains (P-A-8 rev 12, note 6: Josam 3612, a flat grate)
  for (const [e, n] of [[178.6, 61.6], [178.6, 38], [160.6, 46], [144.6, 46], [124.6, 45.6], [141.6, 25], [106.6, 41]]) { const o: V3 = [C - e, yOf(294), C - n]; w.drains.push(o); floorDrain(w, new Kit(w, { o, z: [0, 0, 1], y: [0, 1, 0], d: [1, 0, 0] }, 'P-A-8 rev 12: 2" floor drain, Josam 3612 (its form ASSUMED)', 'plumb:b1:drain'), 2, /^arch:b1(:slab|c:finish)/); }
  return { notes: [`B1's toilets: ${c} closets, two urinals, five basins; seven floor drains in its southern half`] };
}
