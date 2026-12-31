// v2.21.1: the lights of B3's stairs, v2.21.2: its exit lights and signs -> data/tower_a/b3_signs.json.  As tools/plans/b4_signs.ts does B4's (level_signs.ts).
//   E-A-5 rev 1, the exit lights: "X" on its bracket north of Stair 3's door in the corridor; "X-2" twice at Stair J-4: on the passage's wall north of its door (N 202'-7"), and over its north door, outside.
//   E-A-5 rev 1, type FE: over Stair 3's landing (E 95'-0", N 112'-8") and over Stair J-4's (E 28'-0", N 201'-7"); E-A-4 rev 1: the two on the walls over the platforms between El 264 and 274, 7'-6" over them, so on B3's
//   walls (E-A-5's own two over the platforms between El 274 and 284 hang on B2's: with B2).
// usage: npx esbuild tools/plans/b3_signs.ts --bundle --platform=node --format=esm --outfile=<tmp>/s.mjs --loader:.json=json; node --max-old-space-size=8192 <tmp>/s.mjs data/tower_a/b3_signs.json
import { buildSite } from '../../src/scenes/site';
import { solidAABB } from '../../src/world/world';
import WALLS from '../../data/tower_a/b3_walls.json';
import { signPlacer, type Dr, type Sign } from './level_signs';
import fs from 'node:fs';
const IN = 1 / 12, R4 = (v: number) => +v.toFixed(4), FL = 274, w = buildSite({ faces: false }).world, C = 103.58333; let bad = 0;
const P = signPlacer(w, 'B3', FL, (WALLS as unknown as { doors: Dr[] }).doors, /^arch:b3w/, /^arch:(light|sign|b3c:tee)|:clip$/), { fixtures } = P.out;
P.exits([['Stair 3', -7.45867, -1, 'STAIR-3', -1], ['Stair J-4', -96.83367, -1, 'STAIR-J4', 0, -1], ['the vestibule', 73.583, -1, 'STAIR-J4', 0]]);
const CEIL = 5.9 * IN, all = w.solids.filter(s => !/^arch:(light|sign)|:clip$|sprinkler:head/.test(s.tag)).map(s => ({ t: s.tag, b: solidAABB(s) })).filter(q => q.b.max[1] > 264 - 302 && q.b.min[1] < 286 - 302);
for (const [what, e, n, along, circuit] of [['Stair 3', 95, 112.667, 'x', 'STAIR-3'], ['Stair J-4', 28, 201.6, 'z', 'STAIR-J4']] as [string, number, number, string, string][]) {
  const x = C - e, z = C - n, hx = along === 'x' ? 2.05 : 0.25, hz = along === 'x' ? 0.25 : 2.05, on = all.filter(q => q.b.min[0] < x + hx && q.b.max[0] > x - hx && q.b.min[2] < z + hz && q.b.max[2] > z - hz && q.b.max[1] > FL + 6 - 302 && q.b.min[1] < FL + 11 - 302 && q.b.min[1] > FL + 4 - 302), top = Math.min(...on.map(q => q.b.min[1]));
  if (!isFinite(top)) { bad++; console.log('nothing over the light in', what); continue; }
  console.log('light in', what, `E ${e} N ${n}: under`, on.find(q => q.b.min[1] === top)!.t, `El ${(top + 302).toFixed(2)}, ${(top + 302 - FL - CEIL).toFixed(2)} ft over the floor`); fixtures.push({ level: 'B3', x: R4(x), z: R4(z), along, type: 'FE', circuit, y: R4(top + 302 - CEIL), stems: [] });
}
for (const [what, k, sg, a, circuit] of [["Stair 3's north platform", 2, -1, C - 95, 'STAIR-3'], ["Stair J-4's east platform", 0, 1, -97.94, 'STAIR-J4']] as [string, number, number, number, string][]) {
  // the platform's floor, and the wall's face past it: the first block out from the platform's middle
  const at = (d: number, u: number): [number, number] => (k === 0 ? [d, u] : [u, d]), from = k === 0 ? 87.5 : -20.5, [px, pz] = at(from, a), el = Math.max(...all.filter(q => /^arch:stair:/.test(q.t) && q.b.min[0] <= px && q.b.max[0] >= px && q.b.min[2] <= pz && q.b.max[2] >= pz && q.b.max[1] < 271 - 302).map(q => q.b.max[1])) + 302;
  let f = NaN; for (let d = 0; d < 6 && isNaN(f); d += 0.01) { const [x, z] = at(from + sg * d, a), hit = all.find(q => /^arch:b3w/.test(q.t) && q.b.min[0] <= x && q.b.max[0] >= x && q.b.min[2] <= z && q.b.max[2] >= z && q.b.min[1] < el + 7.4 - 302 && q.b.max[1] > el + 7.6 - 302); if (hit) f = sg > 0 ? hit.b.min[k] : hit.b.max[k]; }
  const y = el + 7.5, [x0, z0] = at(f - sg * 0.36, a - 2.05), [x1, z1] = at(f - sg * 0.005, a + 2.05), lo = [Math.min(x0, x1), y - 302.2, Math.min(z0, z1)], hi = [Math.max(x0, x1), y - 301.8, Math.max(z0, z1)], no = all.find(q => [0, 1, 2].every(c => q.b.min[c] < hi[c] && q.b.max[c] > lo[c]))?.t;
  console.log('light over', what, `(El ${el.toFixed(2)}): El ${y.toFixed(2)}, the wall's face ${f.toFixed(3)}`, no ? `IN THE WAY: ${no}` : ''); if (no || isNaN(f)) { bad++; continue; }
  fixtures.push({ level: 'B4', x: R4(k === 0 ? f - sg * 0.2 : a), z: R4(k === 0 ? a : f - sg * 0.2), along: k === 0 ? 'z' : 'x', type: 'FE', circuit, wall: (sg > 0 ? '+' : '-') + 'xyz'[k], face: R4(f), y: R4(y) });
}
// ---- the signs: [door, its middle, the side it is read from, kind, lines, on the leaf] (Stair 3 of the sheets is Stairway B on its signs: RULES 192; the closet by it holds panel RP-C on E-A-5)
const pit = (no: number, m: number, side: number): Sign => [`the pit of elevator ${no}`, m, side, 'room', ['ELEVATOR PIT'], 'door'], DP = 103.583 - 101 - 9.25 / 12;
P.signs([
  ['Stair 3', -7.45867, -1, 'room', ['STAIR B']], ['Stair 3', -7.45867, 1, 'stair', ['STAIRWAY B', 'FLOOR', 'B3']], ['Stair 3', -7.45867, -1, 'exit', ['B3', 'B', '274'], 'door'], ['Stair 3', -7.45867, 1, 'reentry', ['B3', 'B'], 'door'],
  ['Stair J-4', -96.83367, -1, 'room', ['STAIR J-4']], ['Stair J-4', -96.83367, 1, 'stair', ['STAIRWAY J-4', 'FLOOR', 'B3'], undefined, 1.5], ['Stair J-4', -96.83367, 1, 'reentry', ['B3', 'J-4'], 'door'], ['Stair J-4', -96.83367, -1, 'exit', ['B3', 'J-4', '274'], 'door'],
  ['the vestibule', 73.583, -1, 'room', ['STAIR J-4']], ['the vestibule', 73.583, -1, 'exit', ['B3', 'J-4', '274'], 'door'], ['the vestibule', 73.583, 1, 'reentry', ['B3', 'J-4'], 'door'],
  ['Electric Closet C', 8, 1, 'room', ['ELECTRICAL']], /* (the closet beside it, with WTC-581's lines, has none: the user, 2026-12-31) */ ["Janitor's Closet", 20.12467, 1, 'room', ['JANITOR']],
  ['the elevator lobby', 5, 1, 'room', ['ELEVATOR', 'LOBBY'], 'door'], ['A.C. Fan Room', 95.583, 1, 'room', ['MECHANICAL'], 'door'], ['A.C. Fan Room', 97.91633, -1, 'room', ['MECHANICAL'], 'door'],
  pit(49, -8.25033, -1), pit(48, 11.91633, -1), pit(36, DP, 1), pit(41, DP, -1), pit(42, DP, 1), pit(47, DP, -1), pit(35, DP, 1), pit(30, DP, -1), pit(29, DP, 1), pit(24, DP, -1),
  ...(['Women', 'Men'] as const).map((who): Sign => { const d = (WALLS as unknown as { doors: Dr[] }).doors.find(q => q.name === `${who}'s Vestibule`)!; return [d.name, d.m, 1, 'room', [who.toUpperCase()], 'door']; })]);
fs.writeFileSync(process.argv[2], JSON.stringify({ src: 'tools/plans/b3_signs.ts: E-A-5 rev 1, E-A-4 rev 1', fixtures, signs: P.out.signs }).replace(/\},\{/g, '},\n{')); console.log(fixtures.length, 'lights,', P.out.signs.length, 'signs,', bad + P.out.bad, 'without a place');
