// TOWER A, B2 (v2.22.4): the fixtures of its restrooms: P-A-7 rev 7, details 2 (the men's toilets west of corridor no. 5), 3 (men's, secretaries', women's, off corridor no. 4) and 4 (the security toilet): how many and where are the sheet's; T-A-A-284 has the
//   same rooms.  Their makes and shapes, the mirrors, cabinets and stalls as on B3 (sanitary.ts, after A-AB-214): the finish and accessory sheets of these rooms (T-A-A-284A) are not in the archive: ASSUMED.
//   They work as B3's: ids CW-B2-C1-FLUSH .., CW-B2-U1-FLUSH .., CW- and HW-B2-S1-TAP (security), M, X (secretaries'), W, L (the large ones); behind the branch valves CW-B2-SEC, CW-B2-MEN-1 / 2, CW-B2-WC (tools/plans/b6_net.py).
//   The floor drains B3's sheet P-A-6 takes up to B2, with the hose bibb and the plugged outlets: here too.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import { Kit } from '../gen/kit';
import { openLater } from '../gen/openings';
import { World } from '../world/world';
import { floorDrain } from './floor_drain';
import { access, basin, closet, mirror, soap, stalls, towels, urinal, vendor, type Ctx } from './sanitary';

const C = 103.583, FL = 284 + 0.125 / 12, S: V3 = [0, 0, 1], E: V3 = [1, 0, 0], W: V3 = [-1, 0, 0], N: V3 = [0, 0, -1];
/** which closets, urinals and basins there are, for the water's net (tools/plans/b6_net.py counts the same) */
export const FIX = { sec: { c: [125.9, 123.2, 120.6], b: [117.75, 115.75, 113.5], u: [125.9, 123.85, 121.7] }, big: { c: [52.69, 50.06, 47.4, 44.8, 42.2, 39.6], b: [52.8, 50.65, 48.5, 46.35, 44.2, 42.05], u: [0, 1, 2, 3, 4, 5, 6].map(k => 168.75 - 2.07 * k), s: [151.1, 148.8, 146.5, 144.3, 142.1] } };
const way = (P: number[][]) => P.map(([a, b, c]): V3 => [a, yOf(b), c]);
export function buildB2Sanitary(w: World): { notes: string[] } {
  const y = yOf(FL), at = (e: number, n: number): V3 => [C - e, y, C - n], ctx = (d: number, what: string): Ctx => ({ w, src: `${what} (P-A-7 rev 7, detail ${d}; the fixtures' make ASSUMED)`, lv: 'b2', up: 'B2' }); let c = 0, u = 0;
  const flush = (K: Ctx, o: V3, z: V3, d: V3, name: string) => closet(K, o, z, d, `${name}, closet ${++c}`, `CW-B2-C${c}-FLUSH`, true), uri = (K: Ctx, o: V3, z: V3, d: V3, name: string, waste: number) => urinal(K, o, z, d, `${name}, urinal ${++u}`, waste, `CW-B2-U${u}-FLUSH`);
  const wash = (K: Ctx, o: V3, z: V3, d: V3, name: string, id: string) => { basin(K, o, z, d, `${name}, basin ${id.slice(1)}`, id); soap(K, o, z, d); };
  { // detail 4: the security toilet, its fixtures on the chase E 34'-11", the urinals across on E 45'-2"
    const K = ctx(4, 'the security toilet'), T = 'the security toilet', e = 34 + 11 / 12, q = 45 + 2 / 12; for (const n of FIX.sec.c) flush(K, at(e, n), N, W, T); FIX.sec.b.forEach((n, k) => wash(K, at(e, n), N, W, T, `S${k + 1}`)); for (const n of FIX.sec.u) uri(K, at(q, n), S, E, T, 10.1);
    stalls(K, at(e + 5, 127.1247), S, W, [0, 127.1247 - 124.5, 127.1247 - 121.85, 127.1247 - 119.3], 5, 'its stalls', 0.001, [1, 1, 0]); mirror(K, at(e, 115.7), N, W, 4, 6, 6); mirror(K, at(q, 117), S, E, 1, 6, 2); towels(K, at(e, 111.72), N, W, 6, -1); access(K, at(q, 120.35), S, E, { kind: 'clean', r: 1.43, of: "the cleanout of the security toilet's urinals' waste", from: way([[57.633, 284.85, -17.284], [57.633, 284.85, -16.767], [57.633, 285.94, -16.767], [57.85, 285.94, -16.767]]) });
  }
  { // detail 3: three restrooms on one chase, N 81'-5"
    const n = 81 + 5 / 12, f = n + 5; let K = ctx(3, "the men's restroom off corridor no. 4"), T = "the men's off corridor no. 4";
    wash(K, at(85.55, n), E, N, T, 'M1'); wash(K, at(83.55, n), E, N, T, 'M2'); uri(K, at(80.7, n), E, N, T, 13.4); flush(K, at(77.65, n), E, N, T); stalls(K, at(75.9167, f), W, N, [0, 79.1 - 75.9167], 5, 'its stall', 0.001, [1]);
    mirror(K, at(84.55, n), E, N, 4, 6, 3.8); mirror(K, at(75.9167, 88.2), N, W, 1, 6, 2); towels(K, at(87.2, n), E, N, 5, -1, 0, 0.48);
    K = ctx(3, "the secretaries' restroom"); T = "the secretaries'"; flush(K, at(74.5, n), E, N, T); wash(K, at(71.5, n), E, N, T, 'X1'); stalls(K, at(75.4167, f), E, N, [0, 75.4167 - 73.1], 5, 'its stall', 0.001, [0], true); mirror(K, at(71.5, n), E, N, 4, 6, 2); mirror(K, at(68.4167, 87.6), N, W, 1, 6, 2); towels(K, at(69.25, n), E, N, 5, 1, 0, 0.48); vendor(K, at(68.4167, 84.6), N, W);
    K = ctx(3, "the women's restroom"); T = "the women's"; flush(K, at(66.65, n), E, N, T); flush(K, at(63.95, n), E, N, T); wash(K, at(61.1, n), E, N, T, 'W1'); wash(K, at(59.05, n), E, N, T, 'W2'); stalls(K, at(67.9167, f), E, N, [0, 67.9167 - 65.2, 67.9167 - 62.45], 5, 'its stalls', 0.001, [0, 0], true);
    mirror(K, at(60.075, n), E, N, 4, 6, 4); mirror(K, at(67.9167, 88.2), S, E, 1, 6, 2); towels(K, at(57.2, n), E, N, 5); vendor(K, at(55.9167, 83), N, W);
  }
  { // detail 2: the men's toilets: two rows of six closets, two of six basins, seven urinals and five basins along the south wall
    const K = ctx(2, "the men's toilets"), T = "the men's toilets", a = 169, b = 154 + 2 / 12, d = 152.5, e = 140 + 11 / 12 /* (v2.22.12: this chase and the south one 1'-0" deep, as P-A-7 draws them) */, s = 30 + 2 / 12, cuts = [54, 51.375, 48.75, 46.1, 43.5, 40.9, 38.25].map(v => 54 - v); let k = 0;
    for (const n of FIX.big.c) flush(K, at(a, n), S, E, T); for (const n of FIX.big.c) flush(K, at(b, n), N, W, T); stalls(K, at(a - 5, 54), S, E, cuts, 5, 'its west row of stalls', 0.001, [1, 1, 1, 1, 1, 0]); stalls(K, at(b + 5, 54), S, W, cuts, 5, 'its east row of stalls', 0.001, [1, 1, 1, 1, 1, 0]);
    for (const n of FIX.big.b) wash(K, at(d, n), S, E, T, `L${++k}`); for (const n of FIX.big.b) wash(K, at(e, n), N, W, T, `L${++k}`); for (const v of FIX.big.u) uri(K, at(v, s), E, N, T, 13.1); for (const v of FIX.big.s) wash(K, at(v, s), E, N, T, `L${++k}`);
    for (const n of [50.65, 44.2]) { mirror(K, at(d, n), S, E, 4, 6, 6); mirror(K, at(e, n), N, W, 4, 6, 6); } for (const v of [149.2, 143.9]) mirror(K, at(v, s), E, N, 4, 6, 5);
    // (v2.22.11: the south wall's five basins have a cabinet of their own by the door; the west chase's end is 13" wide: its access door 9")
    towels(K, at(d, 39.6), S, E, 5); towels(K, at(e, 39.6), N, W, 5, -1); towels(K, at(139 + 11 / 12, 32.05), N, W, 3.5, 1, 2.5);
    const drain = (of: string, P: number[][]) => ({ kind: 'drain' as const, r: 0.44, of: `the drain valve of ${of}`, from: way(P) }); access(K, at(153 + 4 / 12, 37 + 10 / 12), W, S, drain("the east row's cold water", [[-50.077, 287.2604, 64.299], [-50.077, 287.2604, 64.85], [-50.077, 285.94, 64.85], [-50.077, 285.94, 65.05]]));
    access(K, at(C + 66, 37 + 10 / 12), W, S, drain("the west row's cold water", [[-65.896, 287.2604, 64.699], [-65.896, 287.2604, 64.85], [-65.896, 285.79, 64.85], [-65.896, 285.79, 65.05]]), 4.5);
  }
  // ---- the floor drains: the pump room's two "C" (P-A-7: 3" F.D.), the men's toilets' (P-A-6 takes a 3" waste up there: ASSUMED), two for the tenants' rooms south of it, whose partitions are not built (P-A-7: "K")
  const D: [number, number, string, RegExp, number][] = [[37.2, 191.6, 'P-A-7 rev 7: 3" floor drain "C", the pump room', /^arch:b2c:finish/, 284], [37.2, 182.2, 'P-A-7 rev 7: 3" floor drain "C", the pump room', /^arch:b2c:finish/, 284],
    [159.6, 53.2, "P-A-6 rev 7: 3\" W. up to the men's toilets: a floor drain (ASSUMED)", /^arch:b2(:slab|c:floor)/, FL], [125, 37, 'P-A-7 rev 7: 3" floor drain "K"', /^arch:b2:slab/, 284], [124.9, 47.5, 'P-A-7 rev 7: floor drain "K"', /^arch:b2:slab/, 284]];
  for (const [e, n, src, on, el] of D) { const o: V3 = [C - e, yOf(el), C - n]; w.drains.push(o); floorDrain(w, new Kit(w, { o, z: [0, 0, 1], y: [0, 1, 0], d: [1, 0, 0] }, `${src} (its form ASSUMED)`, 'plumb:b2:drain'), 3, on);
    openLater(w, { k: 1, c: o, from: yOf(283.8), to: yOf(283.88), round: { n: 16, r: 1.75 / 12 + 0.012 }, on: q => /^arch:b2c:finish/.test(q.tag) }); }
  // ---- "P.O.", "C.O.": the plugged outlets of the lines whose rooms are not built, flush in the floor: a brass plate, its slot
  for (const [e, n, size] of [[111.95, 53.6, 4], [111.2, 49.5, 3], [204.4, 72.5, 2], [127.1, 41, 2], [112.4, 48.4, 1.5]] as const) { const K = new Kit(w, { o: [C - e, yOf(284), C - n], z: [0, 0, 1], y: [0, 1, 0], d: [1, 0, 0] }, `P-A-7 rev 7: ${size}" line, plugged at the floor for a tenant's room that is not built ("P.O.")`, 'plumb:b2:plug'), R = (size / 2 + 1) / 12;
    K.turn([0, 0, 0], 'y', [[0.0004, R], [0.12 / 12, R], [0.2 / 12, R - 0.12 / 12]], 'brass', 'its plate, flush on the floor', 'plug'); K.box(-R * 0.55, 0.2 / 12, -0.08 / 12, R * 0.55, 0.215 / 12, 0.08 / 12, 'black_paint', "its plate's slot", 'plug'); }
  return { notes: [`B2's restrooms: ${c} closets, ${u} urinals, 25 basins; five floor drains`] };
}
