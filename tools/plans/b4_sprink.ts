// v2.20.9: B4's sprinklers off the contractor's shop drawings, as installed (Courter-Sand-Margolin, contract WTC-510.00, SP-1 rev 6 and SP-2 rev 7, 2-7-75) -> data/tower_a/b4_sprink.json (src/building/b4_sprink.ts draws them).
//   Places from the sheets' strings: lines 10'-0", 9'-0", 11'-0" apart, tied to B3's beams (E 143'-11", 57'-11", 71'-4"), to N 90'-11 1/2", 93'-7", 176'-2" and column 504's and 1005's middles; which head is upright and which hangs, from its symbol
//   (their number checked against the sheets' own tabulation).  Heights: the main's and the lines' "elevation above finished floor", rods 13" to 21" from inserts in the slab.  Where a line would run into something built it hangs lower by the least that will do.
// usage: npx esbuild tools/plans/b4_sprink.ts --bundle --platform=node --format=esm --outfile=<tmp>/b4sp.mjs --loader:.json=json && node --max-old-space-size=8192 <tmp>/b4sp.mjs data/tower_a/b4_sprink.json
import { buildSite } from '../../src/scenes/site';
import { solidAABB, type Solid } from '../../src/world/world';
import { SPRINKLERS } from '../../src/building/b4_sprink';
import fs from 'node:fs';
import CEIL from '../../data/tower_a/b4_ceiling.json';
type P = [number, number, number];                                  // x, El, z
const OD: Record<string, number> = { '1': 1.315, '1.25': 1.66, '1.5': 1.9, '2': 2.375, '2.5': 2.875, '3': 3.5, '4': 4.5, '5': 5.563 }, rad = (s: number) => OD[String(s)] / 24;
interface Pipe { line: string; size: number; a: P; b: P } interface Head { line: string; at: P; kind: 'U' | 'P' | 'F' | 'S'; ceil?: number; dir?: P }
const pipes: Pipe[] = [], heads: Head[] = [], notes: string[] = [];
SPRINKLERS.build = SPRINKLERS.b3 = false; const w = buildSite({ faces: false }).world, OWN = /^plumb:b4:sprinkler/, SKIP = /:hanger$|^slurry|^arch:b4w|^arch:light:|^elec:b4:light|^elec:b4:wire|^arch:(b4|b3):slab|:(coat|line|mark)$/;
const cells = new Map<string, { s: Solid; b: { min: P; max: P } }[]>();
for (const s of w.solids) { if (s.dynamic || OWN.test(s.tag) || SKIP.test(s.tag)) continue; const b = solidAABB(s) as { min: P; max: P }; if (b.max[1] < -34 || b.min[1] > -28.2) continue;
  for (let i = Math.floor(b.min[0] / 4); i <= Math.floor(b.max[0] / 4); i++) for (let k = Math.floor(b.min[2] / 4); k <= Math.floor(b.max[2] / 4); k++) { const c = `${i},${k}`; const l = cells.get(c); if (l) l.push({ s, b }); else cells.set(c, [{ s, b }]); } }
/** what a straight pipe from a to b meets */
function hits(a: P, b: P, r: number): { s: Solid; b: { min: P; max: P } }[] {
  const lo: P = [Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - 302 - r, Math.min(a[2], b[2]) - r], hi: P = [Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) - 302 + r, Math.max(a[2], b[2]) + r], out = new Set<{ s: Solid; b: { min: P; max: P } }>();
  for (let i = Math.floor(lo[0] / 4); i <= Math.floor(hi[0] / 4); i++) for (let k = Math.floor(lo[2] / 4); k <= Math.floor(hi[2] / 4); k++) for (const q of cells.get(`${i},${k}`) ?? []) if ([0, 1, 2].every(j => q.b.min[j] < hi[j] - 1e-3 && q.b.max[j] > lo[j] + 1e-3)) out.add(q);
  return [...out];
}
const G = 0.005, r4 = (v: number) => +v.toFixed(4);
/** a level for a run of straights: the highest at or under `e0` where nothing is in the way, else the one with the fewest */
function level(name: string, e0: number, segs: (e: number) => [P, P, number][], down = 0.34): number {
  let best: [number, number] = [1e9, e0]; for (let e = e0; e >= e0 - down; e -= 0.01) { let n = 0; for (const [a, b, r] of segs(e)) n += hits(a, b, r + G).length; if (n < best[0]) best = [n, e]; if (!n) break; }
  if (best[0]) { const T = new Map<string, number>(); for (const [a, b, r] of segs(best[1])) for (const q of hits(a, b, r + G)) { const k = `${q.s.tag} x ${q.b.min[0].toFixed(2)}..${q.b.max[0].toFixed(2)} z ${q.b.min[2].toFixed(2)}..${q.b.max[2].toFixed(2)} El ${(q.b.min[1] + 302).toFixed(3)}..${(q.b.max[1] + 302).toFixed(3)}`; T.set(k, (T.get(k) ?? 0) + 1); } notes.push(`${name} at ${best[1].toFixed(3)}: ${best[0]} in the way\n      ${[...T.keys()].slice(0, 9).join('\n      ')}`); }
  return r4(best[1]);
}
const L = 272.24;   // (the lines' "+8'-4 1/2"" less 1 5/8": here the steel by the shafts is cased and the ducts' joints stand up under it)
/** a line: north and south at x (or east and west at z), its heads, its feed from a main under (or in) it; sizes: 1" to two heads, 1 1/4" nearer the main (the sheets') */
function branch(name: string, ax: 'z' | 'x', at: number, list: [number, 'U' | 'P'][], feed: number, feedE: number, feedSize: number, o: { ends?: [number, number]; e0?: number; same?: boolean; big?: number } = {}): number {
  const ps = [...list.map(q => q[0]), feed, ...(o.ends ?? [])].sort((a, b) => a - b), lo = ps[0], hi = ps[ps.length - 1], pt = (v: number, e: number): P => ax === 'z' ? [at, e, v] : [v, e, at];
  const e = o.same ? feedE : level(name, o.e0 ?? L, e => [[pt(lo, e), pt(hi, e), rad(1.25)]]);
  const far = (v: number) => list.filter(q => v < feed ? q[0] <= v + 1e-6 : q[0] >= v - 1e-6).length, cuts = [...new Set(ps.map(r4))];
  for (let k = 0; k + 1 < cuts.length; k++) { const [a, b] = [cuts[k], cuts[k + 1]], n = b <= feed + 1e-6 ? far(a) + (o.ends && a <= o.ends[0] + 1e-6 && o.ends[0] < list[0][0] ? 2 : 0) : far(b) + (o.ends && o.ends[1] > list[list.length - 1][0] ? 2 : 0); pipes.push({ line: name, size: n <= 2 ? 1 : o.big ?? 1.25, a: pt(a, e), b: pt(b, e) }); }
  for (const [v, k] of list) heads.push({ line: name, at: pt(v, e), kind: k });
  if (!o.same) pipes.push({ line: name, size: feedSize, a: pt(feed, feedE), b: pt(feed, e) });
  return e;
}
const add = (line: string, size: number, ...pts: P[]) => { for (let k = 0; k + 1 < pts.length; k++) pipes.push({ line, size, a: pts[k].map(r4) as P, b: pts[k + 1].map(r4) as P }); };
const rows = (z: number[], k: string): [number, 'U' | 'P'][] => z.map((v, i) => [v, k[i] as 'U' | 'P']);
// ------------------------------------------------------------------ SP-1, west: mains A and B
const AB = -68.583, MA = 271.833, ME = 271.756, EZ = -46.25, CZ = -66.5, CX = 2.1 /* (the corridor's line: 1'-1" east of its place, between the light fixtures and the ceiling's channels) */, HX = -0.5, R1 = [-92.417, -81.417, -70.417, -59.417, -48.417];
const eW: Record<string, number> = {};
for (const [x, k, f] of [[-61.5, 'PPPUP', 1.25], [-51.5, 'PPPPP', 1], [-42.5, 'PPPPP', 1.25], [-33.333, 'UUPUP', 1.25], [-24.5, 'UUPUU', 1], [-15.5, 'UUPUU', 1.25], [-6.5, 'UUPUU', 1.25]] as [number, string, number][]) {
  const l = rows(R1, k); if (x === -24.5) l.unshift([-103.417, 'U']); const e = eW[x] = branch(`${{ '-61.5': '5', '-51.5': '6', '-42.5': '7', '-33.333': '8 and 3', '-24.5': '9 and 4', '-15.5': '10', '-6.5': '2' }[String(x)]}`, 'z', x, l, AB, MA, f, x === -61.5 || x === -6.5 ? {} : { ends: [R1[4], x === -51.5 ? -41.0 : -47.417] });
  if (x === -51.5) { add('6', 1, [x, e, -41], [-53.667, e, -41]); heads.push({ line: '6', at: [-53.667, e, -41], kind: 'U' }); }
  const to = ({ '-42.5': -48, '-33.333': -38.3, '-24.5': -28 } as Record<string, number>)[String(x)];
  if (to) { add(`${x}`, 1, [x, e, -47.417], [to, e, -47.417], [to, e, -38.417], [to, e, -28.417]); for (const z of [-38.417, -28.417]) heads.push({ line: `${x}`, at: [to, e, z], kind: 'P' }); level(`line at x ${to}`, e, v => [[[x, v, -47.417], [to, v, -47.417], rad(1)], [[to, v, -47.417], [to, v, -28.417], rad(1)]], 0.001); }
  if (x === -15.5) { add('10', 1, [x, e, -47.417], [-12, e, -47.417], [-12, e, -41]); heads.push({ line: '10', at: [-12, e, -41], kind: 'U' }); }
}
{ const e = level('line 1', 272.458, v => [[[-63.5, v, AB], [-63.5, v, -97.083], rad(1.5)], [[-63.5, v, -97.083], [-91.333, v, -97.083], rad(1.5)]]); add('1', 1.5, [-63.5, MA, AB], [-63.5, e, AB], [-63.5, e, -97.083], [-65.833, e, -97.083]); add('1', 1.25, [-65.833, e, -97.083], [-74.333, e, -97.083]); add('1', 1, [-74.333, e, -97.083], [-82.833, e, -97.083], [-91.333, e, -97.083]);
  [[-65.833, 'U'], [-74.333, 'U'], [-82.833, 'P'], [-91.333, 'P']].forEach(([x, k]) => heads.push({ line: '1', at: [x as number, e, -97.083], kind: k as 'U' | 'P' })); }
// ------------------------------------------------------------------ mains: name, size and points; over a duct or the 12" condensate main they rise (section X-X of SP-1: 45 degree elbows, 11" up)
type Q = [number, number];                                           // along, El
/** a main at c along x or z: its points (place, El) and its sizes up to a place; 45 degree elbows where it goes over what lies in its way */
function main(name: string, at: 'x' | 'z', c: number, P0: Q[], sizes: [number, number][]) {
  const D = Math.sign(P0[P0.length - 1][0] - P0[0][0]), pt = (q: Q): P => at === 'x' ? [q[0], q[1], c] : [c, q[1], q[0]], T: Q[] = []; for (let k = 0; k < P0.length; k++) { T.push(P0[k]); const n = P0[k + 1]; if (n) for (const [v] of sizes) if ((v - P0[k][0]) * D > 1e-6 && (n[0] - v) * D > 1e-6) T.push([v, P0[k][1] + (n[1] - P0[k][1]) * (v - P0[k][0]) / (n[0] - P0[k][0])]); }
  T.sort((a, b) => (a[0] - b[0]) * D); let j = 0; const S = new Set<string>();
  for (let k = 0; k + 1 < T.length; k++) { while (j + 1 < sizes.length && (sizes[j][0] - T[k + 1][0]) * D < -1e-6) j++; const z = sizes[j][1], A = pt(T[k]), B = pt(T[k + 1]); add(name, z, A, B);
    const n = Math.max(1, Math.ceil(Math.abs(A[1] - B[1]) / 0.02)); for (let i = 0; i < n; i++) { const f = (t: number): P => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]; for (const q of hits(f(i / n), f((i + 1) / n), rad(z) + G)) S.add(`${q.s.tag.split(':').slice(0, 5).join(':')} x ${q.b.min[0].toFixed(2)}..${q.b.max[0].toFixed(2)} z ${q.b.min[2].toFixed(2)}..${q.b.max[2].toFixed(2)} El ${(q.b.min[1] + 302).toFixed(3)}..${(q.b.max[1] + 302).toFixed(3)}`); } }
  if (S.size) notes.push(`main ${name}: ${S.size} in the way\n      ${[...S].slice(0, 14).join('\n      ')}`);
}
const MX = -38.2, TOP = 272.256;                                    // (2 1/2" west of its place: beside the 42" duct)
main('A and B', 'x', AB, [[-63.5, MA], [-39.203, MA], [-38.78, TOP], [MX, TOP], [-34.2, TOP], [-33.78, MA], [-6.5, MA]], [[-51.5, 1.5], [-24.5, 2], [-6.5, 1.5]]);
main('A, north and south', 'z', MX, [[AB, TOP], [-54.45, TOP], [-53.954, ME], [EZ, ME]], [[EZ, 3]]);
main('A', 'x', EZ, [[MX, ME], [-37.703, 272.25], [-34.75, 272.25], [-34.253, ME], [-11.5, ME]], [[-11.5, 3]]);
main('E', 'x', EZ, [[-11.5, ME], [14.781, ME], [15.34, 272.312], [18.2, 272.312], [18.759, ME], [37, ME]], [[37, 4]]);
main('E, east', 'x', EZ, [[37, ME], [48.5, ME]], [[48.5, 2.5]]); main('E, south', 'z', 48.5, [[EZ, ME], [-27.5, ME]], [[-35, 2.5], [-27.5, 2]]);
main('E to C', 'z', 37, [[EZ, ME], [-53.853, ME], [-54.263, 272.163], [-57.34, 272.163], [-57.75, ME], [CZ, ME]], [[CZ, 3]]);
main('C', 'x', CZ, [[CX, ME], [13.6, ME], [14.087, L], [19.5, L], [19.987, ME], [37, ME]], [[25, 1.5], [37, 2]]); main('D', 'x', CZ, [[37, ME], [95, ME]], [[45, 3], [75, 2.5], [85, 2], [95, 1.5]]);
// ------------------------------------------------------------------ SP-1, east
// (line 13 stands 3 1/2" west of its place: main E rises over a duct there)
const R2 = [-89, -80, -71, -62, -53, -44];
for (const x of [5, 15, 25, 35, 45, 55, 65, 75, 85]) { const l = rows(R2, x === 85 ? 'UUPPUU' : 'UUPUUP'); if (x === 35) l.unshift([-98, 'U']); if (x === 45 || x === 55) l.unshift([-96, 'U']); const e = branch(`x ${x}`, 'z', x === 65 ? 65.09 : x === 15 ? 14.7 : x, l, CZ, x === 15 ? L : ME, x === 25 || x === 35 ? 1 : 1.25, x === 15 ? { same: true, ends: [-96.7, R2[0]] } : x === 65 ? { ends: [-99.417, R2[0]], e0: 272.262 /* (over the return duct's sheet) */ } : {});
  if (x === 15) { const a = tile(13.5, -96.7)[0], b = -96.7 /* (0.1" off its middle, on the line's end) */ /* (the tile beside the line's: under it there is no room for the turn) */; add('13', 1, [14.7, e, b], [a, e, b]); heads.push({ line: '13', at: [a, e, b], kind: 'F', ceil: 272 }); } if (x === 65) { add('17', 1, [65.09, e, -99.417], [66.417, e, -99.417]); heads.push({ line: '17', at: [66.417, e, -99.417], kind: 'P' /* (v2.20.18, the user: no ceiling hangs in J-4's vestibule: an open head) */ }); } }
branch('18', 'z', 95, rows([-79, -71, -62, -53, -44], 'UPPUU'), -66.5, ME, 1.25);
for (const z of [-35, -27.5]) { const l = rows([5, 15, 25, 35, 45, 55, 65, 75, 85, 95], z === -35 ? 'UUPUPUPUUU' : 'UUPUPUUUUU'); if (z === -35) branch('21 and 22', 'x', z, l, 48.5, ME, 2); else {
  const e = branch('21', 'x', z, l.filter(q => q[0] < 60), 48.5, ME, 2, { ends: [5, 63.6] }), n = pipes.length; void n; const j = -28.3; add('23', 1.25, [63.6, e, z], [63.6, e, j], [65, e, j]); add('23', 1, [65, e, j], [72.2, e, j], [72.2, e, z], [75, e, z], [85, e, z], [95, e, z]); heads.push({ line: '23', at: [65, e, j], kind: 'U' }, ...[75, 85, 95].map(x => ({ line: '23', at: [x, e, z] as P, kind: 'U' as const }))); level('line 23', e, v => [[[63.6, v, j], [72.2, v, j], rad(1.25)], [[72.2, v, z], [95, v, z], rad(1)]], 0.001); } }
// (the second line 6" north of its place: columns 606 and 607 stand in it)
// ------------------------------------------------------------------ SP-2: mains F and G
const F1 = 271.88, F2 = 272.265, F3 = F2 /* (on the lobby's ceiling, 8'-0": the concrete round two beams notched 1" for it) */, G1 = 271.68 /* (under the five cable conduits that cross it and H) */, FZ = 1.458, GZ = 12.625, R3 = [-14.96, -4.96, 5.04, 15.04, 25.04, 35.04], OVER = 272.665;
main('F', 'x', FZ, [[-97.875, F1], [-59, F1], [-58.615, F2], [-29.75, F2], [-29.35, OVER], [-25.9, OVER], [-25.5, F2], [-17.875, F2], [-15.5, F3]], [[-77.875, 1.5], [-67.875, 2], [-57.875, 2.5], [-15.5, 3]]);
main('F, south', 'z', -15.5, [[FZ, F3], [GZ, F3]], [[GZ, 3]]); main('G', 'x', GZ, [[-15.5, F3], [7.92, F3], [8.505, G1], [97.083, G1]], [[31.083, 3], [42.083, 4], [64.083, 3], [75.05, 2.5], [97.083, 2]]);
for (const [x, k] of [[-97.875, 'UU'], [-87.875, 'UUUU'], [-77.875, 'UUUU'], [-67.875, 'UUUU'], [-57.875, 'PPPU']] as [number, string][]) branch(`x ${x}`, 'z', x, rows(x === -97.875 ? R3.slice(2, 4) : R3.slice(0, 4), k), FZ, x === -57.875 ? F2 : F1, x === -87.875 ? 1.25 : 1, x === -57.875 ? { same: true } : {});
for (const [x, k] of [[-47.875, 'PPPUPU'], [-37.875, 'UPPUPU'], [-27.875, 'UPPUPU']] as [number, string][]) { branch(`x ${x}`, 'z', x, rows(R3, k), FZ, x === -27.875 ? OVER : F2, 1.25, { ...(x === -27.875 ? { e0: 272.2 } : { same: true }), ...(x === -47.875 ? { ends: [R3[0], 40.54] as [number, number] } : {}) }); if (x !== -27.875) level(`x ${x}`, F2, v => [[[x, v, R3[0]], [x, v, R3[5]], rad(1.25)]], 0.001); if (x === -47.875) { add('33', 1, [x, F2, 40.54], [-55.08, F2, 40.54]); heads.push({ line: '33', at: [-55.08, F2, 40.54], kind: 'U' }); } }
branch('x -17.875', 'z', -17.875, rows([-20.96, -14.96, -4.96, 5.04, 15.04, 21.04], 'UUPPUU'), FZ, F2, 1.25, { same: true }); level('x -17.875', F2, v => [[[-17.875, v, -20.96], [-17.875, v, 21.04], rad(1.25)]], 0.001);
add('27, east', 1.25, [-17.875, F2, -6.75], [-7.875, F2, -6.75]); add('27, east', 1, [-7.875, F2, -6.75], [-7.875, F2, -9.8], [-7.875, F2, -18.46]); for (const z of [-9.8, -18.46]) heads.push({ line: '27, east', at: [-7.875, F2, z], kind: 'U' });
// ------------------------------------------------------------------ SP-2, east of the corridor
const /* (the third line 2 1/2" west of its place: beside a duct) */ R4 = [-17, -8, 1, 10, 19, 28, 37];
for (const [x, k] of [[31.083, 'UUPPPPP'], [42.083, 'UUPUPPP'], [52.88, 'UUUPUPP'], [64.083, 'UUPPPPP'], [75.05, 'PPPPPUU'], [86.083, 'PPPPPPU'], [97.083, 'PPPPPPU']] as [number, string][]) { const e = branch(`x ${x}`, 'z', x, rows(R4, k), GZ, G1, x > 70 ? 1.5 : 1.25);
  if (x === 31.083) { add('31', 1, [x, e, -13], [20.083, e, -13], [20.083, e, -17]); heads.push({ line: '31', at: [20.083, e, -17], kind: 'U' }); } }
{ const e = branch('38', 'z', 9.083, rows([10, 19], 'UU'), GZ, G1, 1, { ends: [10, 19.42], e0: 272.108 }); level('38, on', e, v => [[[9.083, v, 19.42], [8.3, v, 19.42], rad(1)], [[8.3, v, 19.42], [8.3, v, 22.66], rad(1)], [[8.3, 271.82, 22.66], [8.3, 271.82, 28], rad(1)]], 0.001);   // (over a duct, then under the cased beam at N 80'-3")
  add('38', 1, [9.083, e, 19.42], [8.3, e, 19.42], [8.3, e, 22.66], [8.3, 271.82, 22.66], [8.3, 271.82, 28]); heads.push({ line: '38', at: [8.3, 271.82, 28], kind: 'P' }); }
{ branch('39', 'z', 20.083, rows([19], 'U'), GZ, G1, 1); }
// ------------------------------------------------------------------ mains J, K and the feed from riser B to G
const KZ = 66.583, R5 = [48.25, 58.25, 68.25, 78.25, 88.25, 98.25], R6 = [44.583, 53.583, 63.583, 73.583, 83.583, 93.583, 102.583];
main('J', 'x', KZ, [[-63, ME], [-28.597, ME], [-27.756, 272.594], [-24.4, 272.594], [-23.559, ME], [-19.29, ME], [-18.88, 272.163], [-16.16, 272.163], [-15.75, ME], [6.25, ME]], [[-45, 2], [-35, 2.5], [5, 3], [6.25, 4]]);
main('K', 'x', KZ, [[6.25, ME], [15.976, ME], [16.45, 272.23], [19.75, 272.23], [20.224, ME], [94, ME]], [[33, 4], [56, 3], [75, 2.5], [94, 2]]);
main('H, north', 'z', 35, [[GZ, G1], [19.98, G1], [20.54, 272.24], [23.5, 272.24], [23.987, ME], [34.17, ME]], [[34.17, 4]]); add('H', 4, [35, ME, 34.17], [33, ME, 36.17]); main('H, south', 'z', 33, [[36.17, ME], [52.38, ME], [52.94, 272.313], [57.72, 272.313], [58.28, ME], [KZ, ME]], [[KZ, 4]]);
for (const x of [-63, -55, -45, -35, -25]) branch(`x ${x}`, 'z', x, R5.slice(0, x === -45 || x === -35 ? 5 : 6).map(z => [z, 'U'] as [number, 'U']), KZ, x === -25 ? 272.594 : ME, 1.25, x === -25 ? { e0: 272.183 } : {});
branch('44 and 49', 'z', -15, [48.25, 58.25, 68.25, 78.25, 86.25, 95.67].map(z => [z, 'U'] as [number, 'U']), KZ, ME, 1.25); { const e = branch('43 and 50', 'z', -5, [48.25, 58.25, 68.25, 78.25, 86.25].map(z => [z, 'U'] as [number, 'U']), KZ, ME, 1.25, { ends: [48.25, tile(-8.5, 91.5)[1]] }); const [a, b] = tile(-8.5, 91.5); add('50', 1, [-5, e, b], [a, e, b]); heads.push({ line: '50', at: [a, e, b], kind: 'F', ceil: 272 }); }
for (const x of [5, 15, 25, 35, 45, 56, 65, 75, 85]) branch(`x ${x}`, 'z', x, rows(R6.slice(0, x === 56 || x === 65 ? 7 : 6), (x >= 65 ? 'U' : 'P') + 'UU' + (x === 85 ? 'U' : 'P') + 'UUU'), KZ, ME, x === 85 ? 1.5 : 1.25);
{ const e = branch('55 and 58', 'z', 94, [44.583, 53.583, 63.583, 83.583, 102.583].map(z => [z, 'U'] as [number, 'U']), KZ, ME, 1.5); for (const [z, x] of [[73.583, 97], [93.583, 98.5]]) { add('58', 1, [94, e, z], [x, e, z]); heads.push({ line: '58', at: [x, e, z], kind: 'U' }); } }
/** v2.20.18: a head in the ceiling stands in the middle of its tile (the string's place falls within 5" of it; a cover is never let into a tee): the middle of the whole tile at x, z */
function tile(x: number, z: number): [number, number] {
  for (const q of CEIL.zones) for (const [x0, z0, x1, z1] of q.tiles as number[][]) if (x0 - 0.01 <= x && x <= x1 + 0.01 && z0 - 0.01 <= z && z <= z1 + 0.01 && x1 - x0 > 0.9 && z1 - z0 > 0.9) return [r4((x0 + x1) / 2), r4((z0 + z1) / 2)];
  throw new Error(`no whole tile at ${x}, ${z}`);
}
// ------------------------------------------------------------------ the corridor's line, 1'-0" east of its heads; "DN 1 x 1'-0"" to the ceiling
function corridor(name: string, at: number[], feed: number, feedE: number, same: boolean) { const zs = at.map(z => tile(HX, z)[1]), lo = Math.min(...zs, feed), hi = Math.max(...zs, feed), e = same ? feedE : level(name, 272.3, v => [[[CX, v, lo], [CX, v, hi], rad(1.25)], ...zs.map(z => [[CX, v, z], [HX, v, z], rad(1)] as [P, P, number])], 0.5);
  if (same) level(name, e, v => [[[CX, v, lo], [CX, v, hi], rad(1.25)], ...zs.map(z => [[CX, v, z], [HX, v, z], rad(1)] as [P, P, number])], 0.001); const c = [...new Set([...zs, feed].sort((a, b) => a - b))]; for (let k = 0; k + 1 < c.length; k++) { const n = c[k + 1] <= feed ? zs.filter(z => z <= c[k]).length : zs.filter(z => z >= c[k + 1]).length; add(name, n <= 2 ? 1 : 1.25, [CX, e, c[k]], [CX, e, c[k + 1]]); }
  if (!same) add(name, 1.25, [CX, feedE, feed], [CX, e, feed]); for (const z of zs) { add(name, 1, [CX, e, z], [HX, e, z]); heads.push({ line: name, at: [HX, e, z], kind: 'F', ceil: z < -73.9 || z > 89.3 || (z > -43.4 && z < 47.4) ? 272 : 271.5 }); } }
corridor('11 and 19', [-96.5, -86.5, -76.5, -67.42, -57.09, -47.09, -36.5, -26.5], CZ, ME, false); corridor('29 and 37', [-14.5, -2.5, 9.5, 21.5, 33.5], GZ, F3, true); corridor('45 and 51', [45.5, 56.91, 68.91, 80.91, 91.5], KZ, ME, false);
{ const e = F3, X = -7.75, [n, m] = [9.5, 21.5].map(z => tile(-10.5, z)[1]); add('28 and 36', 1, [X, e, n], [X, e, GZ]); add('28 and 36', 1, [X, e, GZ], [X, e, m]); for (const z of [n, m]) { add('28 and 36', 1, [X, e, z], [-10.5, e, z]); heads.push({ line: '28 and 36', at: [-10.5, e, z], kind: 'F', ceil: 272 }); } level('28 and 36', e, v => [[[X, v, n], [X, v, m], rad(1)]], 0.001); add('30', 1, [CX, e, -1.8], [9, e, -1.8]); heads.push({ line: '30', at: [9, e, -1.8], kind: 'U' }); level('30', e, v => [[[3.7, v, -1.8], [9, v, -1.8], rad(1)]], 0.001); }
// ------------------------------------------------------------------ heads dropped beside and under ducts ("DN 1 x 11", "DO 1 x 1-2" ...; where the duct here hangs lower than the sheet's, to just under it)
/** off a line at `p` (its El the line's own): along to `q`, down to `el`, on to `t` */
function drop(line: string, p: [number, number], q: [number, number], el: number, t?: [number, number], down = false) {
  const on = pipes.find(o => { const k = Math.abs(o.a[0] - o.b[0]) < 1e-6 ? 2 : 0, j = 2 - k; return Math.abs(o.a[1] - o.b[1]) < 1e-6 && Math.abs(o.a[j] - p[j ? 1 : 0]) < 0.12 && Math.abs(o.a[k] - o.b[k]) > 0.1 && Math.min(o.a[k], o.b[k]) < p[k ? 1 : 0] + 1e-6 && Math.max(o.a[k], o.b[k]) > p[k ? 1 : 0] - 1e-6; }); if (!on) { notes.push(`${line}: no line at ${p}`); return; }
  const e = on.a[1], P0: P = [Math.abs(on.a[0] - on.b[0]) < 1e-6 ? on.a[0] : p[0], e, Math.abs(on.a[2] - on.b[2]) < 1e-6 ? on.a[2] : p[1]], L: P[] = down ? [P0, [P0[0], el, P0[2]]] : [P0, [q[0], e, q[1]], [q[0], el, q[1]]]; if (t) L.push([t[0], el, t[1]]); add(line, 1, ...L); heads.push({ line, at: L[L.length - 1], kind: 'P' });
  const S = new Set<string>(); for (let k = 0; k + 1 < L.length; k++) for (const h of hits(L[k], L[k + 1], rad(1) + G)) S.add(`${h.s.tag} x ${h.b.min[0].toFixed(2)}..${h.b.max[0].toFixed(2)} z ${h.b.min[2].toFixed(2)}..${h.b.max[2].toFixed(2)} El ${(h.b.min[1] + 302).toFixed(3)}..${(h.b.max[1] + 302).toFixed(3)}`); if (S.size) notes.push(`drop ${line}: ${[...S].slice(0, 6).join('\n      ')}`);
}
drop('3', [-33.333, -91.4], [-33.333, -91.4], 270.85, [-35.167, -91.4], true); drop('14', [25, -88.42], [27.4, -88.42], 271.348); drop('44', [-15, 49.6], [-15.56, 49.6], 270.85); drop('54', [25, 46.5], [23.917, 46.5], 270.85, [22.083, 46.5]); drop('55', [94, 50.42], [95.5, 50.42], 271.015);
// ------------------------------------------------------------------ v2.20.16: F.E. 50's shaft: off line 27 through a 2" x 8" sleeve in its north wall, a sidewall head close behind that wall, turned west
{ const a: P = [-7.875, F2, -6.75], b: P = [-7.875, F2, -3.29]; for (const h of hits(a, b, rad(1) + G)) if (!/^plumb/.test(h.s.tag)) notes.push(`F.E. 50's head: ${h.s.tag}`); add('27, east', 1, a, b); heads.push({ line: "F.E. 50's shaft", at: b.map(r4) as P, kind: 'S', dir: [-1, 0, 0] }); }
// ------------------------------------------------------------------ v2.20.16: the mains' flushing connections ("FC", a plugged nipple in line at the far end); two with a "drain valve c/w hose end connection"
const hoses: { line: string; at: P; dir: P; size: number }[] = [];
for (const [line, size, p, d, hose] of [['A and B', 1.5, [-63.5, MA, AB], [-1, 0, 0], 1], ['A and B', 1.5, [-6.5, MA, AB], [1, 0, 0]], ['D', 1.5, [95, ME, CZ], [1, 0, 0]], ['E, south', 2, [48.5, ME, -27.5], [0, 0, 1]], ['F', 1.5, [-97.875, F1, FZ], [-1, 0, 0], 1], ['G', 2, [97.083, G1, GZ], [1, 0, 0]], ['J', 2, [-63, ME, KZ], [-1, 0, 0]], ['K', 2, [94, ME, KZ], [1, 0, 0]]] as [string, number, P, P, number?][]) {
  const l = line === 'K' ? 0.8 : 0.5 /* (K's plug beyond the fire communication conduit over it) */, q = p.map((v, i) => r4(v + d[i] * l)) as P, far = p.map((v, i) => v + d[i] * (l + 0.25)) as P; for (const h of [...hits(p, far, rad(size) + 0.03), ...(hose ? hits(q, [q[0], q[1] - 0.95, q[2]], 0.12) : [])]) notes.push(`flushing connection ${line}: ${h.s.tag} x ${h.b.min[0].toFixed(2)}..${h.b.max[0].toFixed(2)} z ${h.b.min[2].toFixed(2)}..${h.b.max[2].toFixed(2)} El ${(h.b.min[1] + 302).toFixed(2)}..${(h.b.max[1] + 302).toFixed(2)}`);
  add(line, size, p, q); if (hose) hoses.push({ line, at: q, dir: d, size }); }
// ------------------------------------------------------------------ the elevator pits' sidewall heads: a pipe round the walls, 2 3/4" off them, "DN 1 x 2'-3"" to each head (pit 16 / 17 on SP-1, pits 6 / 7 and 5 on SP-2)
const PE = 269.503, pit = (name: string, sizes: [number, P][], hs: [number, number, P][]) => { const S = new Set<string>(), see = (a: P, b: P, s: number) => { for (const h of hits(a, b, rad(s) + G)) if (!/^str:b3:conn/.test(h.s.tag) || true) S.add(`${h.s.tag} x ${h.b.min[0].toFixed(2)}..${h.b.max[0].toFixed(2)} z ${h.b.min[2].toFixed(2)}..${h.b.max[2].toFixed(2)} El ${(h.b.min[1] + 302).toFixed(3)}..${(h.b.max[1] + 302).toFixed(3)}`); };
  for (let k = 0; k + 1 < sizes.length; k++) { add(name, sizes[k + 1][0], sizes[k][1], sizes[k + 1][1]); see(sizes[k][1], sizes[k + 1][1], sizes[k + 1][0]); } for (const [x, z, dir] of hs) { add(name, 1, [x, ME, z], [x, PE, z]); see([x, ME, z], [x, PE, z], 1); heads.push({ line: name, at: [x, PE, z], kind: 'S', dir }); } if (S.size) notes.push(`${name}: ${[...S].slice(0, 12).join('\\n      ')}`); };
pit('pit 16 and 17', [[0, [-13.4, ME, -37.78]], [1, [-19.4, ME, -37.78]]], [[-19.4, -37.78, [0, 0, 1]]]);
pit('pit 16 and 17', [[0, [-13.4, ME, -37.78]], [1.5, [-9, ME, -37.78]], [1.25, [-3.89, ME, -37.78]], [1.25, [-3.89, ME, -27.55]], [1.25, [-5.72, ME, -27.55]], [1.25, [-5.72, ME, -24.26]], [1.25, [-9, ME, -24.26]], [1, [-19.2, ME, -24.26]]], [[-9, -37.78, [0, 0, 1]], [-9, -24.26, [0, 0, -1]], [-19.2, -24.26, [0, 0, -1]]]);
pit('pit 6 and 7', [[0, [-15.5, F3, GZ]], [1.5, [-15.5, F3, 22.66]], [1.5, [-15.5, ME, 22.66]], [1.5, [-15.5, ME, 24.26]], [1.25, [-19.8, ME, 24.26]], [1.25, [-23.78, ME, 24.26]], [1.25, [-23.78, ME, 27.55]], [1.25, [-24.2, ME, 27.55]], [1.25, [-24.2, ME, 37.49]], [1.25, [-19.7, ME, 37.49]], [1, [-10.6, ME, 37.49]]], [[-19.8, 24.26, [0, 0, 1]], [-19.7, 37.49, [0, 0, -1]], [-10.6, 37.49, [0, 0, -1]]]);
pit('pit 6 and 7', [[0, [-15.5, ME, 24.26]], [1, [-10.4, ME, 24.26]]], [[-10.4, 24.26, [0, 0, 1]]]);
{ const e = heads.find(h => h.line === '39')!.at[1]; pit('39', [[0, [20.083, e, 19]], [1, [20.083, e, 22.7]], [1, [20.083, ME, 22.7]], [1, [18.35, ME, 22.7]], [1, [18.35, ME, 24.26]], [1, [14.64, ME, 24.26]], [1, [14.64, ME, 30.5]]], [[14.64, 30.5, [1, 0, 0]]]); pit('39', [[0, [18.35, ME, 24.26]], [1, [23.03, ME, 24.26]], [1, [23.03, ME, 27.6]], [1, [24.11, ME, 27.6]], [1, [24.11, ME, 30.5]]], [[24.11, 30.5, [-1, 0, 0]]]); }
// ------------------------------------------------------------------ the flush heads' drops: 1" to the ceiling
for (const h of heads) if (h.kind === 'F' && h.at[1] - h.ceil! > 0.5) { add(h.line, 1, h.at, [h.at[0], h.ceil! + 0.2, h.at[2]]); h.at = [h.at[0], r4(h.ceil! + 0.2), h.at[2]]; }
// ------------------------------------------------------------------ riser A by column 504: 4" OS&Y gate, flow detector; what comes to the grid is fitted to it
interface Run { name: string; size: number; pts: P[]; valves: object[]; end?: string; flow?: [number, number]; what: string }
const runs: Run[] = [{ name: 'riser A', size: 5, what: "5\" riser up, off column 504", pts: [[-6.25, 275.2, -38.96], [-6.25, ME, -38.96]], valves: [] },
  { name: 'riser A, feed', size: 4, what: '4" from riser A to mains A and E', pts: [[-6.25, ME, -38.96], [-11.5, ME, -38.96]], valves: [{ id: 'B4-SP-A', label: 'sprinkler control valve A, B4 (4" OS&Y gate)', leg: 0, at: 1.62, up: [0, 0, -1], open: true }], flow: [0, 3.42] },
  { name: 'riser A, on', size: 4, what: '4" to mains A and E', pts: [[-11.5, ME, -38.96], [-11.5, ME, EZ]], valves: [] },
  { name: 'pit 16 and 17, feed', size: 2, what: '2" to the pit of elevators 16 and 17', pts: [[-11.5, ME, -38.96], [-13.4, ME, -38.96], [-13.4, ME, -37.78]], valves: [{ id: 'B4-SP-P', label: 'sprinkler valve, pit of elevators 16 and 17 (2" gate)', leg: 0, at: 1.0, up: [0, 0, -1], open: true }] },
  { name: 'riser A, drain', size: 2, what: '2" drain of riser A, down the shaft', pts: [[-6.25, ME, -38.96], [-6.25, 271.104, -38.96], [-9.2, 271.104, -38.96], [-9.2, 271.104, -39.63], [-6.25, 271.104, -39.63]], valves: [{ id: 'B4-SP-A-D', label: 'sprinkler riser A, drain valve, B4', leg: 1, at: 1.95, up: [0, -1, 0], open: false }] },
  // (v2.21.4: B3's drains come down into them: the drain risers their own runs)
  { name: 'riser A, drain riser', size: 2, what: '2" drain riser by riser A, down the shaft', pts: [[-6.25, 271.104, -39.63], [-6.25, 262.4, -39.63]], valves: [] }, { name: 'riser A, drain riser, up', size: 2, what: '2" drain riser by riser A', pts: [[-6.25, 275.2, -39.63], [-6.25, 271.104, -39.63]], valves: [] },
  { name: 'riser B', size: 5, what: '5" riser up, off column 1005', pts: [[6.25, 275.2, 41.583], [6.25, ME, 41.583]], valves: [] },
  { name: "riser B, garage's feed", size: 4, what: '4" down the shaft to the sprinklers of the Kinney garage (SP-2, plan at El 242: "4" run to feed sprinklers in Kinney, see dwg SP-24"), off the riser\'s 5 x 4 x 5 tee', pts: [[6.25, ME, 41.583], [6.25, 262.4, 41.583]], valves: [] },
  { name: 'riser B, on', size: 5, what: '5" to mains J and K', pts: [[6.25, ME, 47.75], [6.25, ME, 53.41], [6.25, 272.275, 53.935], [6.25, 272.275, 56.75], [6.25, ME, 57.275], [6.25, ME, KZ]], valves: [] },
  { name: 'riser B, feed', size: 5, what: '5" from riser B', pts: [[6.25, ME, 41.583], [6.25, ME, 47.75]], valves: [{ id: 'B4-SP-B', label: 'sprinkler control valve B, B4 (5" OS&Y gate)', leg: 0, at: 2.5, up: [-1, 0, 0], open: true }], flow: [0, 4.5] },
  { name: 'riser B, drain', size: 2, what: '2" drain of riser B, down the shaft', pts: [[6.25, ME, 47.75], [7.6, ME, 47.75], [7.6, ME, 40.92], [6.25, ME, 40.92]], valves: [{ id: 'B4-SP-B-D', label: 'sprinkler riser B, drain valve, B4', leg: 0, at: 0.72, up: [0, 1, 0], open: false }] },
  { name: 'riser B, drain riser', size: 2, what: '2" drain riser by riser B, down the shaft', pts: [[6.25, ME, 40.92], [6.25, 262.4, 40.92]], valves: [] }, { name: 'riser B, drain riser, up', size: 2, what: '2" drain riser by riser B', pts: [[6.25, 275.2, 40.92], [6.25, ME, 40.92]], valves: [] }];
for (const r of runs) { const S = new Set<string>(); for (let k = 0; k + 1 < r.pts.length; k++) for (const h of hits(r.pts[k], r.pts[k + 1], rad(r.size) + G)) S.add(`${h.s.tag} x ${h.b.min[0].toFixed(2)}..${h.b.max[0].toFixed(2)} z ${h.b.min[2].toFixed(2)}..${h.b.max[2].toFixed(2)} El ${(h.b.min[1] + 302).toFixed(3)}..${(h.b.max[1] + 302).toFixed(3)}`); if (S.size) notes.push(`${r.name}: ${[...S].slice(0, 8).join('\n      ')}`); }
fs.writeFileSync(process.argv[2], JSON.stringify({ src: 'tools/plans/b4_sprink.ts', pipes, heads, runs, hoses }));
console.log(notes.join('\n')); const n: Record<string, number> = {}; for (const h of heads) n[h.kind] = (n[h.kind] ?? 0) + 1; console.log(pipes.length, 'lengths', heads.length, 'heads', JSON.stringify(n));
