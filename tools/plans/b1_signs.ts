// v2.23.2: the lights of B1's stairs, its exit lights and signs -> data/tower_a/b1_signs.json.  As tools/plans/b2_signs.ts does B2's (level_signs.ts).
//   E-A-7 rev 1, the exit lights: "X" on its bracket by Stair 3's door in the corridor (x 1.5, z -10); "X-2" by Stair J-4's door (x 69.9, z -99.6); the one north of the tower's columns (x 82, z -111.5) and Stair K-1's: outside, not built.
//   Type FE over Stair 3's landing and by Stair J-4's (there the floor above is 15 ft up: on the north wall): as on B2 (ASSUMED); E-A-6 rev 1: the two over the platforms between El 284 and 294, 7'-6" over them, on B1's walls.
// usage: node <rts.mjs> tools/plans/b1_signs.ts data/tower_a/b1_signs.json
import { buildSite } from '../../src/scenes/site';
import { solidAABB } from '../../src/world/world';
import WALLS from '../../data/tower_a/b1_walls.json';
import { signPlacer, type Dr, type Sign } from './level_signs';
import fs from 'node:fs';
const IN = 1 / 12, R4 = (v: number) => +v.toFixed(4), FL = 294, w = buildSite({ faces: false }).world, C = 103.58333; let bad = 0;
const P = signPlacer(w, 'B1', FL, (WALLS as unknown as { doors: Dr[] }).doors, /^arch:b1w/, /^arch:(light|sign|b1c:tee)|:clip$/), { fixtures } = P.out;
P.exits([['Stair 3', -7.45867, 1, 'STAIR-3', -1], ['Stair J-4', -100.00033, -1, 'STAIR-J4', 0]]);
const CEIL = 5.9 * IN, all = w.solids.filter(s => !/^arch:(light|sign)|:clip$|sprinkler:head/.test(s.tag)).map(s => ({ t: s.tag, b: solidAABB(s) })).filter(q => q.b.max[1] > 284 - 302 && q.b.min[1] < 308 - 302);
for (const [what, e, n, along, circuit] of [['Stair 3', 95, 112.667, 'x', 'STAIR-3']] as [string, number, number, string, string][]) {
  const x = C - e, z = C - n, hx = along === 'x' ? 2.05 : 0.25, hz = along === 'x' ? 0.25 : 2.05, on = all.filter(q => q.b.min[0] < x + hx && q.b.max[0] > x - hx && q.b.min[2] < z + hz && q.b.max[2] > z - hz && q.b.max[1] > FL + 6 - 302 && q.b.min[1] < FL + 14 - 302 && q.b.min[1] > FL + 4 - 302), top = Math.min(...on.map(q => q.b.min[1]));
  if (!isFinite(top)) { bad++; console.log('nothing over the light in', what); continue; }
  console.log('light in', what, `E ${e} N ${n}: under`, on.find(q => q.b.min[1] === top)!.t, `El ${(top + 302).toFixed(2)}, ${(top + 302 - FL - CEIL).toFixed(2)} ft over the floor`); fixtures.push({ level: 'B1', x: R4(x), z: R4(z), along, type: 'FE', circuit, y: R4(top + 302 - CEIL), stems: [] });
}
for (const [what, k, sg, a, circuit] of [["Stair 3's north platform", 2, -1, C - 95, 'STAIR-3'], ["Stair J-4's east platform", 0, 1, -97.94, 'STAIR-J4'], ["Stair J-4's landing", 2, -1, 74.1, 'STAIR-J4']] as [string, number, number, number, string][]) {
  // the platform's floor, and the wall's face past it: the first block out from the platform's middle
  const at = (d: number, u: number): [number, number] => (k === 0 ? [d, u] : [u, d]), here = /landing/.test(what), from = here ? -103 : k === 0 ? 87.5 : -20.5, [px, pz] = at(from, a), el = here ? FL : Math.max(...all.filter(q => /^arch:stair:/.test(q.t) && q.b.min[0] <= px && q.b.max[0] >= px && q.b.min[2] <= pz && q.b.max[2] >= pz && q.b.max[1] < 291 - 302).map(q => q.b.max[1])) + 302;
  let f = NaN; for (let d = 0; d < 6 && isNaN(f); d += 0.01) { const [x, z] = at(from + sg * d, a), hit = all.find(q => /^arch:b1w/.test(q.t) && q.b.min[0] <= x && q.b.max[0] >= x && q.b.min[2] <= z && q.b.max[2] >= z && q.b.min[1] < el + 7.4 - 302 && q.b.max[1] > el + 7.6 - 302); if (hit) f = sg > 0 ? hit.b.min[k] : hit.b.max[k]; }
  const y = el + 7.5, [x0, z0] = at(f - sg * 0.36, a - 2.05), [x1, z1] = at(f - sg * 0.005, a + 2.05), lo = [Math.min(x0, x1), y - 302.2, Math.min(z0, z1)], hi = [Math.max(x0, x1), y - 301.8, Math.max(z0, z1)], no = all.find(q => [0, 1, 2].every(c => q.b.min[c] < hi[c] && q.b.max[c] > lo[c]))?.t;
  console.log('light over', what, `(El ${el.toFixed(2)}): El ${y.toFixed(2)}, the wall's face ${f.toFixed(3)}`, no ? `IN THE WAY: ${no}` : ''); if (no || isNaN(f)) { bad++; continue; }
  fixtures.push({ level: here ? 'B1' : 'B2', x: R4(k === 0 ? f - sg * 0.2 : a), z: R4(k === 0 ? a : f - sg * 0.2), along: k === 0 ? 'z' : 'x', type: 'FE', circuit, wall: (sg > 0 ? '+' : '-') + 'xyz'[k], face: R4(f), y: R4(y) });
}
// ---- the signs: [door, its middle, the side it is read from, kind, lines, on the leaf] (Stair 3 of the sheets is Stairway B on its signs: RULES 192)
const pit = (no: string, side: number): Sign => [`the pit of elevators ${no}`, -5.45867, side, 'room', ['ELEVATOR PIT'], 'door'], ss = ['ELECTRICAL', 'SUBSTATION'];
P.signs([
  ['Stair 3', -7.45867, -1, 'room', ['STAIR B']], ['Stair 3', -7.45867, 1, 'stair', ['STAIRWAY B', 'FLOOR', 'B1']], ['Stair 3', -7.45867, -1, 'exit', ['B1', 'B', '294'], 'door'], ['Stair 3', -7.45867, 1, 'reentry', ['B1', 'B'], 'door'],
  ['Stair J-4', -100.00033, -1, 'room', ['STAIR J-4']], ['Stair J-4', -100.00033, 1, 'stair', ['STAIRWAY J-4', 'FLOOR', 'B1'], undefined, 1.5], ['Stair J-4', -100.00033, 1, 'reentry', ['B1', 'J-4'], 'door'], ['Stair J-4', -100.00033, -1, 'exit', ['B1', 'J-4', '294'], 'door'],
  ['the Electric Sub-Station', -78.167, 1, 'room', ss], ['the Electric Sub-Station', -86.417, 1, 'room', ss, 'door'], ['the Primary Pull Chamber', -46.417, 1, 'room', ['ELECTRICAL']], ['the Primary Pull Chamber', 47.833, 1, 'room', ['ELECTRICAL']],
  ['Electric Closet C', 7.833, 1, 'room', ['ELECTRICAL']], ["Janitor's Closet", -26.917, 1, 'room', ['JANITOR']], ["Men's Toilet", 24.49967, 1, 'room', ['MEN'], 'door'], ["Women's Toilet", 56.16633, 1, 'room', ['WOMEN'], 'door'], ['Elevator Pad Storage', -53.542, 1, 'room', ['STORAGE'], 'door'],
  ['Telephone Closet N.W.', -11.33367, -1, 'room', ['TELEPHONE']], ['Telephone Closet S.E.', 10.583, 1, 'room', ['TELEPHONE']], ['the Pump Room', 94.49967, 1, 'room', ['PUMP ROOM'], 'door'], ['the U.S. Mail Room', 46.583, 1, 'room', ['MAIL ROOM'], 'door'], ['the A.C. Fan Room', -78.917, 1, 'room', ['MECHANICAL'], 'door'],
  ['the Compressor Room', 84.083, -1, 'room', ['MECHANICAL'], 'door'], ['Maintenance Storage', -88.667, 1, 'room', ['STORAGE'], 'door'],
  pit('37 and 38', -1), pit('39 and 40', 1), pit('43 and 44', -1), pit('45 and 46', 1), pit('33 and 34', -1), pit('31 and 32', 1), pit('27 and 28', -1), pit('25 and 26', 1)]);
fs.writeFileSync(process.argv[2], JSON.stringify({ src: 'tools/plans/b1_signs.ts: E-A-7 rev 1, E-A-6 rev 1', fixtures, signs: P.out.signs }).replace(/\},\{/g, '},\n{')); console.log(fixtures.length, 'lights,', P.out.signs.length, 'signs,', bad + P.out.bad, 'without a place');
