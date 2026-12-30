// v2.20.6: B4's signs and its stairs' exit lights -> data/tower_a/b4_signs.json.  The exit lights: E-A-4 rev 1 (beside Stair 3's door in the corridor, "X", with its arrow to the door; "X-2" three times at Stair J-4:
//   over its own door, and outside both doors of its vestibule).  The signs as B6's and B5's (tools/plans/b6_light_place.ts: the user's rules of v2.15.22: simple names, not on every door, none for the
//   corridor and the plenums; the emergency plate outside a stair's vestibule; the re-entry sign on the stair's side).  The storage rooms have none: their layouts come later (the user, 2026-12-28).
// usage: npx esbuild tools/plans/b4_signs.ts --bundle --platform=node --format=esm --outfile=<tmp>/s.mjs --loader:.json=json; node --max-old-space-size=8192 <tmp>/s.mjs data/tower_a/b4_signs.json
import { buildSite } from '../../src/scenes/site';
import { solidAABB } from '../../src/world/world';
import { roomSize } from '../../src/building/b6_lights';
import WALLS from '../../data/tower_a/b4_walls.json';
import fs from 'node:fs';
const IN = 1 / 12, R4 = (v: number) => +v.toFixed(4), w = buildSite({ faces: false }).world;
const S = w.solids.filter(s => !/^arch:(light|sign|b4c:tee)|:clip$/.test(s.tag)).map(s => ({ t: s.tag, b: solidAABB(s) })).filter(q => q.b.max[1] > 264 - 302 && q.b.min[1] < 273 - 302 && q.b.min[0] < 108 && q.b.max[0] > -108 && q.b.min[2] < 108 && q.b.max[2] > -108);
interface Dr { name: string; axis: string; n: number[]; m: number; w: number; h: number; base: number; curb: number; hinge: number; leaves: number }
const doors = (WALLS as unknown as { doors: Dr[] }).doors; let bad = 0;
/** a plate a0..a1 along the wall's face f by y0..y1, `deep` before it: wall behind all of it, nothing before it */
const why = (k: number, sg: number, f: number, a0: number, a1: number, y0: number, y1: number, deep: number): string => {
  for (let i = 0; i <= 8; i++) for (let j = 0; j <= 4; j++) { const a = a0 + (a1 - a0) * i / 8, y = y0 + (y1 - y0) * j / 4, d = f + sg * 0.04, p = k === 0 ? [d, y, a] : [a, y, d]; if (!S.some(q => /^arch:(b4w|b6w)/.test(q.t) && [0, 1, 2].every(c => q.b.min[c] <= p[c] && q.b.max[c] >= p[c]))) return 'no wall behind it'; }
  const lo = Math.min(f - sg * deep, f - sg * 0.002), hi = Math.max(f - sg * deep, f - sg * 0.002), A = k === 0 ? [lo, y0, a0] : [a0, y0, lo], B = k === 0 ? [hi, y1, a1] : [a1, y1, hi]; return S.find(q => [0, 1, 2].every(c => q.b.min[c] < B[c] && q.b.max[c] > A[c]))?.t ?? ''; };
const find = (name: string, m: number) => { const d = doors.find(q => q.name === name && Math.abs(q.m - m) < 0.02); if (!d) throw new Error('no such door: ' + name); return d; };
// ---- the exit lights: [door, the side it is read from (+1: the wall's higher face), circuit, on a bracket beside the door: which way from it]
const fixtures: unknown[] = [], signs: unknown[] = [];
for (const [name, m, side, circuit, flag] of [['Stair 3', -7.45867, -1, 'STAIR-3', -1], ['Stair J-4', -100.00033, -1, 'STAIR-J4', 0], ['Tenant Storage', 63.583, 1, 'STAIR-J4', 0], ['the space north of Stair J-4', 66.41667, -1, 'STAIR-J4', 0]] as [string, number, number, string, number][]) {
  const d = find(name, m), k = d.axis === 'x' ? 2 : 0, sg = -side, f = side > 0 ? d.n[1] : d.n[0], head = d.base + d.curb + d.h - 302, by = name === 'Tenant Storage' /* (v2.20.15: the return duct passes over this door: on the wall beside it, under the duct; ASSUMED) */, at = by ? d.m + d.w / 2 + 10 * IN : flag ? d.m + flag * (d.w / 2 + 5 * IN) : d.m, half = flag ? 2.4 : 6.3, deep = flag ? 14.5 : 3.6; let y = head + (flag ? 1 : 2.5) * IN, n = 0, no = '';
  while ((no = why(k, sg, f, at - half * IN, at + half * IN, y, y + 7.6 * IN, deep * IN)) && n++ < 14) y += flag || by ? -IN : IN;
  if (no) { bad++; console.log('NO PLACE for the exit light at', name, m, no); continue; }
  console.log('exit light', flag ? 'on a bracket beside' : by ? 'beside' : 'over', name, `El ${(y + 302).toFixed(2)}`); fixtures.push({ level: 'B4', x: k === 0 ? f : at, z: k === 0 ? at : f, along: '', type: 'X-2', circuit, wall: (sg > 0 ? '+' : '-') + 'xyz'[k], face: f, at: R4(at), y: R4(y + 302), ...(flag ? { flag: 1 } : {}) });
}
// ---- v2.20.7 (the user: "you didn't add the lights to the stairwells yet"): the stairs' own, type FE, E-A-4 rev 1: over Stair 3's landing two (E 95'-0" and 83'-4", N 112'-6"), on the south wall over its platform below El 264 one;
// in Stair J-4's vestibule one and over its landing one.  Two more stand on the sheet on the walls over the platforms between El 264 and 274 (Stair 3's north, J-4's east): 7'-6" over those they hang on B3's walls: with B3.
// Hung: tight under what is over them (as B5's); on a wall: 7'-6" over the platform (as B6's).  Their conduits come with B4's power
const CEIL = 5.9 * IN, all = w.solids.filter(s => !/^arch:(light|sign)|:clip$|sprinkler:head/.test(s.tag)).map(s => ({ t: s.tag, b: solidAABB(s) }));
for (const [what, e, n, along, circuit] of [['Stair 3', 95, 112.5, 'x', 'STAIR-3'], ['Stair 3', 83.33, 112.5, 'x', 'STAIR-3'], ["the refrigeration plant's vestibule (v2.20.16, the user: on no sheet as A-A-10 has the room)", 121.0833, 11.2833, 'z', 'B4-corridor-a'], ["Stair J-4's vestibule", 37.25, 201.6, 'z', 'STAIR-J4'], ['Stair J-4', 27.9, 201.6, 'z', 'STAIR-J4']] as [string, number, number, string, string][]) {
  const x = 103.58333 - e, z = 103.58333 - n, hx = along === 'x' ? 2.05 : 0.25, hz = along === 'x' ? 0.25 : 2.05, on = all.filter(q => q.b.min[0] < x + hx && q.b.max[0] > x - hx && q.b.min[2] < z + hz && q.b.max[2] > z - hz && q.b.max[1] > 270 - 302 && q.b.min[1] < 275 - 302 && q.b.min[1] > 268 - 302), top = Math.min(...on.map(q => q.b.min[1]));
  if (!isFinite(top)) { bad++; console.log('nothing over the light in', what); continue; }
  console.log('light in', what, `E ${e} N ${n}: under`, on.find(q => q.b.min[1] === top)!.t, `El ${(top + 302).toFixed(2)}, ${(top + 302 - 264 - CEIL).toFixed(2)} ft over the floor`); fixtures.push({ level: 'B4', x: R4(x), z: R4(z), along, type: 'FE', circuit, y: R4(top + 302 - CEIL), stems: [] });
}
// (on the walls, 7'-6" over their platforms or as high as the wall lets them: Stair 3's south platform, El 255.2; Stair J-4's east one, El 258.82, off E-A-3, left out of B5's for want of a wall there then)
for (const [what, k, sg, f, a, el, circuit, level] of [["Stair 3's south platform", 2, 1, 103.58333 - 92 - 11 * IN, 103.58333 - 83 - 1.5 * IN, 255.2, 'STAIR-3', 'B4'], ["Stair J-4's east platform", 0, 1, 103.58333 - 14 - 1 * IN, -97.94, 258.8235, 'STAIR-J4', 'B5']] as [string, number, number, number, number, number, string, string][]) {
  const free = (y: number) => { const at = (d: number, u: number): [number, number] => (k === 0 ? [d, u] : [u, d]); for (const u of [-2, -1, 0, 1, 2]) for (const v of [-0.2, 0, 0.2]) { const [x, z] = at(f + sg * 0.05, a + u), Y = y + v - 302; if (!all.some(q => /^arch:(b4w|b6w|flush|b4:slab|b4:casing)/.test(q.t) && q.b.min[0] <= x && q.b.max[0] >= x && q.b.min[1] <= Y && q.b.max[1] >= Y && q.b.min[2] <= z && q.b.max[2] >= z)) return 'no wall'; }
    const [x0, z0] = at(f - sg * 0.36, a - 2.05), [x1, z1] = at(f - sg * 0.005, a + 2.05), lo = [Math.min(x0, x1), y - 302.2, Math.min(z0, z1)], hi = [Math.max(x0, x1), y - 301.8, Math.max(z0, z1)]; return all.find(q => [0, 1, 2].every(c => q.b.min[c] < hi[c] && q.b.max[c] > lo[c]))?.t ?? ''; };
  let y = el + 7.5, no = ''; while ((no = free(y)) && y > el + 6.4) y -= IN; if (no) { bad++; console.log('NO PLACE for the light over', what, no); continue; }
  console.log('light over', what, `El ${y.toFixed(2)}, ${(y - el).toFixed(2)} ft over it`); fixtures.push({ level, x: R4(k === 0 ? f - sg * 0.2 : a), z: R4(k === 0 ? a : f - sg * 0.2), along: k === 0 ? 'z' : 'x', type: 'FE', circuit, wall: (sg > 0 ? '+' : '-') + 'xyz'[k], face: R4(f), y: R4(y) });
}
// ---- the signs: [door, side it is read from, kind, lines, on the leaf]
// (Stair 3 of the sheets is Stairway B on its signs: the user, 2026-12-28; RULES 192)
const LIST: [string, number, number, 'room' | 'stair' | 'exit' | 'reentry', string[], 'door'?][] = [
  ['Stair 3', -7.45867, -1, 'room', ['STAIR B']], ['Stair 3', -7.45867, 1, 'stair', ['STAIRWAY B', 'FLOOR', 'B4']], ['Stair 3', -7.45867, -1, 'exit', ['B4', 'B', '264'], 'door'], ['Stair 3', -7.45867, 1, 'reentry', ['B4', 'B'], 'door'],
  ['Stair J-4', -100.00033, 1, 'stair', ['STAIRWAY J-4', 'FLOOR', 'B4']], ['Stair J-4', -100.00033, 1, 'reentry', ['B4', 'J-4'], 'door'], ['Stair J-4', -100.00033, -1, 'exit', ['B4', 'J-4', '264'], 'door'],   // (v2.20.7, the user: the emergency plate on the stair's own door too, and on the vestibule's doors toward it)
  ['Tenant Storage', 63.583, 1, 'room', ['STAIR J-4']], ['Tenant Storage', 63.583, 1, 'exit', ['B4', 'J-4', '264'], 'door'], ['the space north of Stair J-4', 66.41667, -1, 'room', ['STAIR J-4']], ['the space north of Stair J-4', 66.41667, -1, 'exit', ['B4', 'J-4', '264'], 'door'],
  ['Electric Closet C', 8.208, 1, 'room', ['ELECTRICAL']], ["Janitor's Closet", 20.04133, 1, 'room', ['JANITOR']],
  ['the elevator lobby', 14.99967, 1, 'room', ['ELEVATOR', 'LOBBY'], 'door'], ['A.C. Fan Room', 95.583, 1, 'room', ['MECHANICAL'], 'door'] /* (v2.20.18: the user) */, ['the refrigeration plant', -16.29183, -1, 'room', ['REFRIGERATION', 'PLANT'], 'door'],
  ['the pit of elevators 16 and 17', -12.167, -1, 'room', ['ELEVATOR PIT'], 'door'], ['the pit of elevators 7 and 6', -12.20867, -1, 'room', ['ELEVATOR PIT'], 'door'], ['the pit of elevator 5', 21.25013, -1, 'room', ['ELEVATOR PIT'], 'door']];
for (const [name, m, side, kind, lines, on] of LIST) {
  const d = find(name, m); if (on) { signs.push({ kind, lines, on, door: name, base: d.base, m: d.m, side }); continue; }
  const k = d.axis === 'x' ? 2 : 0, sg = -side, f = side > 0 ? d.n[1] : d.n[0], [rw, rh] = roomSize(lines), W = kind === 'stair' ? 12 * IN : rw, H = kind === 'stair' ? 9.75 * IN : rh, y = d.base + d.curb - 302 + 5, latch = d.leaves === 2 ? 1 : -d.hinge; let got = NaN, no = '';
  for (let j = 0; j <= 60 && isNaN(got); j++) for (const e of [latch, -latch]) { const c = d.m + e * (d.w / 2 + 4 * IN + W / 2 + j * IN); no = why(k, sg, f, c - W / 2 - IN / 2, c + W / 2 + IN / 2, y - H / 2 - IN / 2, y + H / 2 + IN / 2, 2 * IN) || ''; if (!no) { got = c; break; } }
  if (isNaN(got)) { bad++; console.log('NO PLACE for the sign', name, side, lines, no); continue; }
  console.log('sign', lines.join(' '), 'by', name, `${((Math.abs(got - d.m) - d.w / 2 - W / 2) * 12).toFixed(0)}" from the opening, ${(got > d.m) === (latch > 0) ? 'latch' : 'hinge'} side`); signs.push({ kind, lines, k, sg, face: f, at: R4(got), y: R4(y + 302 + (name === 'Stair J-4' && kind === 'stair' ? 1.5 : 0)) /* (as at B5: over the hose rack beside it) */, w: R4(W), h: R4(H), door: name });
}
fs.writeFileSync(process.argv[2], JSON.stringify({ src: 'tools/plans/b4_signs.ts: E-A-4 rev 1; the user, 2026-12-28: "add all appropriate signage"', fixtures, signs }).replace(/\},\{/g, '},\n{')); console.log(fixtures.length, 'exit lights,', signs.length, 'signs,', bad, 'without a place');
