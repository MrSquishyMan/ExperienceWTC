// v2.22.5: B2's lights, receptacles, switches -> data/tower_a/b2_elec.json (src/building/b2_elec.ts draws them).
//   Lights: T-A-A-284 rev 15 ("for corridor layouts, lighting and sub-division of unassigned spaces #1, 2 and storage area see dwg T-A-A-284"), every one of its rows, also where its partitions are not built; the pump room's, the plenum's, the closets', the
//   pits' off E-A-6 rev 1 (12-18-67).  T-A-A-284 does not say what they are: hung fixtures as E-A-5's and E-A-6's "type F1" (ASSUMED).  Devices: E-A-6 with E-A-1's symbol list; panels: E-A-115 rev 1 (LPCSL1A: 1 corridor, 3 storage, 2 and 4 - 18 "spare": the
//   rooms' lights on those: ASSUMED; RPCSL1A: 1 - 4 receptacles, 5, 7 cleaning, 6 A.C. plenum).  Switches of the rooms that E-A-6 leaves "unassigned": by their doors (ASSUMED).
// usage: node node_modules/esbuild/bin/esbuild tools/plans/b2_elec_place.ts --bundle --platform=node --format=esm --outfile=<tmp>/b2ep.mjs --loader:.json=json && node --max-old-space-size=8192 <tmp>/b2ep.mjs data/tower_a/b2_elec.json
import { buildSite } from '../../src/scenes/site';
import { place, type Row, type W } from './elec_place';
import CEIL from '../../data/tower_a/b2_ceiling.json';
const C = 103.583, L = (n: number) => `LPCSL1A-${n}`, R = (n: number) => `RPCSL1A-${n}`, E = (n: number) => `ERPCSL2A-${n}`, xz = (e: number, n: number): [number, number] => [C - e, C - n];
/** a line of so many 4' fixtures end to end, its middle: hung in pairs, 3" between them */
const PARTS: Record<number, [number, 1 | 2][]> = { 1: [[0, 1]], 2: [[0, 2]], 3: [[-2.233, 2], [4.342, 1]], 4: [[-4.342, 2], [4.342, 2]], 6: [[-8.683, 2], [0, 2], [8.683, 2]] };
type F = [at: number, n: number, circuit?: string];
/** lights that run east and west: a row at N n; E of each one's middle, how many end to end, a circuit of its own */
const ew = (n: number, c: string, ...es: F[]): Row => [C - n, es.flatMap(([e, k, own]) => PARTS[k].map(([d, m]): [number, 1 | 2, string] => [C - e + d, m, own ?? c]))];
/** lights that run north and south: a line at E e */
const ns = (e: number, c: string, ...nn: F[]): Row => [C - e, nn.flatMap(([n, k, own]) => PARTS[k].map(([d, m]): [number, 1 | 2, string] => [C - n + d, m, own ?? c])), undefined, 'z'];
/** v2.22.11: the fixtures in the ceilings of corridors no. 3 and 4, the hall, the way to the south (circuit 1) and of the restrooms on no. 4 (12): south of N 99' */
const RECESSED = (CEIL.fixtures as number[][]).filter(q => q[1] > C - 99).map(([x0, z0, x1, z1, h]) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, ...(z1 - z0 > x1 - x0 ? { along: 'z' as const } : {}), circuit: L(h > 291.32 ? 1 : 12), ceil: h }));
const ROWS: Row[] = [
  // ---- maintenance storage, telephone equipment
  ...[198.2, 188.1].map(n => ew(n, L(3), [164.5, 2], [152.5, 2], [142.5, 1], [134.5, 1], [124.5, 2], [114.5, 1])),
  ...[178, 167.6, 157.6].map(n => ew(n, L(3), [186.5, 1], [176.5, 2], [164.5, 2], [152.5, 2], [142.5, 1], [134.5, 1, n < 160 ? E(7) : undefined], [124.5, 2], [114.5, 1])), ...[178.5, 167.6, 157.6].map(n => ew(n, L(2), [199.5, 1])),
  // ---- structural maintenance shop, the offices beside it
  ...[198.9, 188.75, 178.9].flatMap(e => [ns(e, L(5), [139.1, 3], [125.1, 2], [113.1, 2]), ns(e, L(18), [101, 2], [87, 3])]), ns(168.8, L(5), [119, 3]), ns(158.8, L(5), [114.9, 3]), ns(158.8, L(18), [100.9, 2], [87, 3]), ns(168.8, L(18), [87, 3]),
  ew(123.5, L(7), [143.7, 3]), ew(116.6, L(7), [143.7, 3]), ew(109.5, L(7), [147.8, 1], [139.6, 1]), ew(122.4, L(7), [122.7, 6]), ew(115.4, L(7), [126.7, 4]), ns(128.5, L(7), [103.1, 1]),
  // ---- electrical maintenance shop, its offices
  ns(97.9, L(4), [190.6, 2], [180.6, 1], [164.7, 1], [154.8, 2]), ...[88.65, 78.65, 68.7, 61.7].map(e => ns(e, L(4), [190.6, 2], [178.7, 2], [166.7, 2], [154.8, 2])), ew(190.9, L(6), [54, 2]), ew(185, L(6), [54, 2]), ew(178.8, L(6), [54, 2]), ew(172.4, L(6), [56, 1]), ...[165.7, 158.6, 152.7].map(n => ew(n, L(6), [54, 2], [42.7, 2])),      // (the last row 1'-5" north of E-A-6's: clear of "Big Blue"'s leaves, which open 2'-6" into the shop)
  // ---- the pump room ("FD", "pendant mount at bottom level of beams")
  ...[[29, 191.8, E(7)], [29, 181, L(1)], [14, 191.9, L(1)], [14, 181, L(1)]].map(([e, n, c]): Row => [C - (e as number), [[C - (n as number), 1, c as string]], 7.9, 'z']),
  // ---- the east side: electrical supervisors' offices, mechanical offices, corridor no. 7's (Freight Elevator 5's hoistway came later: what would hang in it is left out)
  ...[23.6, 16.7, 9.7].map(e => ns(e, L(8), [166.7, 3])), ...[155.6, 148].map(n => ew(n, L(8), [20.5, 2], [7.8, 2])), ...[170.5, 160.1, 149.7].map(n => ew(n, L(8), [30, 1])), ...[139, 128.5, 107.5].map(n => ew(n, L(10), [30, 1])),
  ns(22.4, L(10), [133.9, 4]), ns(14.4, L(10), [134.2, 4]), ns(6.5, L(10), [123.1, 6])   /* (6'-8" south: the outside air duct stands in its place) */, ew(111.7, L(10), [20.6, 2], [7.9, 2]), ew(104.8, L(10), [20.6, 2], [7.9, 2]), ...[22.3, 14.4, 6.5].map(e => ns(e, L(17), [87.5, 6])),
  // ---- the janitors' office, the security lockers
  ew(119.8, L(9), [78.5, 2]), ew(115.8, L(9), [80.5, 3]), ew(107.9, L(9), [78.5, 2]), ew(99.7, L(9), [76.5, 1]), ...[66.6, 58.4, 50.6].map(e => ns(e, L(9), [120.4, 1], [114.4, 1], [109.2, 1]))   /* (three on a line, parted by the supply and the sprinklers' lines across them) */, ns(50.4, L(9), [102.2, 2]),
  // ---- the restrooms, the locker rooms and the police register room by them
  ns(40.5, L(12), [120.4, 1], [114.4, 1]), ns(43.4, L(12), [114.4, 1]), ew(87.3, L(12), [92.6, 2]), ew(85.5, L(12), [50.1, 2], [35.8, 2]), ...[165.5, 157.5, 149.5, 143.1].map(e => ns(e, L(12), [46.3, 3])), ew(33.8, L(12), [162.5, 2], [146.3, 2]),
  // ---- corridors no. 3, 4, 5, the hall between them, the way to no. 5
  ns(103.6, L(1), [54.5, 2]),   /* (v2.22.11: no. 3, no. 4, the hall and the way: in their ceiling, b2_ceiling.json) */ ...[163.5, 153.5, 143.5, 133.4, 123.4, 113.4].map(e => ns(e, L(1), [57.7, 1])),
  ...[91.9, 80.3, 68.6].map(e => ns(e, L(15), [54.4, 2])),
  // ---- south: lunch room, lockers, offices, corridor no. 6, mechanical maintenance shop
  ...[199.7, 187.6, 175.6].map(e => ns(e, L(11), [73.8, 2], [62.9, 2], [52.1, 2], [41.2, 2], [30.2, 2])), ...[52.2, 43.2, 34].map(n => ew(n, L(13), [136.1, 1])), ew(47.5, L(13), [122.8, 2]), ew(35.3, L(13), [122.8, 2]), ...[168.7, 160.1, 151.5, 143.1, 134.5, 126, 117.4].map(e => ns(e, L(13), [23.9, 1], [15.8, 1, e === 126 || e === 151.5 ? E(9) : undefined], [7.7, 1])),
  ...[45.1, 37, 29.1, 21, 12.9, 4.9].map(n => ew(n, L(15), [103.6, 3])), ...[44.2, 36.9, 30, 23.1, 16.1, 9.1].map((n, k) => ew(n, L(15), [83.2, 4, k === 3 ? E(9) : undefined])), ...[46.8, 36.8, 26.7, 16.5, 6.7].map(n => ew(n, L(15), [68.6, 1])),
  ...[58.5, 48.5, 38.6].map((e, k) => ns(e, L(14), [55.3, 2], [43.3, 2], [31.2, 2, k === 1 ? E(9) : undefined], [15.3, 4])), ns(28.8, L(16), [55.3, 2], [43.3, 2], [31.2, 2], [15.3, 4]), ns(18.7, L(16), [67.3, 2], [55.3, 2], [43.3, 2], [31.2, 2], [15.3, 4]), ns(8.7, L(16), [67.3, 2], [55.3, 2], [43.3, 2], [33.2, 1], [7.2, 2])];
const VT: [number, number, string][] = [[...xz(177.2, 195.4), R(6)], [...xz(182.6, 185.3), R(6)]];
/** [the pits, their circuit, x of the middle beam, x of the recess's side wall (its face), x of the lamp by the door, the side: -1 north, 1 south] */
const PIT: [string, number, number, number, number, 1 | -1][] = [['12 and 13', 13, -56.167, -60.584, -52.017, -1], ['14 and 15', 13, -35.167, -40, -30.817, -1], ['18 and 19', 12, 14.167, 18.233, 9.483, -1], ['20 and 21', 12, 35.167, 37.5, 30.483, -1], ['22 and 23', 12, 56.167, 60.583, 51.683, -1],
  ['10 and 11', 11, -56.167, -60.584, -51.217, 1], ['8 and 9', 11, -35.167, -40, -30.217, 1], ['3 and 4', 10, 35.167, 40, 30.683, 1], ['1 and 2', 14, 56.167, 60.583, 51.583, 1]];
const ROSE: [number, number, string, string][] = [[...xz(97.5, 100), R(4), 'electric closet C'], [...xz(98.2, 103.9), R(2), 'the closet north of it'], [...xz(122.6, 82.9), R(4), "the janitor's closet"], [...xz(114.3, 144), R(4), 'telephone closet N.W.'], [...xz(93.8, 63.5), E(10), 'telephone closet S.E.'], [...xz(31.9, 73.2), 'ERPC1A-17', 'the telephone splice room'],
  ...PIT.flatMap(([p, c, , side, lamp, s]): [number, number, string, string][] => [side + (side < lamp ? 0.75 : -0.75), lamp].map(x => [x, s * 38.1, E(c), `the pit of elevators ${p}`]))];
const dup = (c: number, ...p: [number, number, W[3]][]) => p.map(([e, n, d]): W => ['duplex', ...xz(e, n), d, 1.5, R(c), 'a duplex receptacle, 15 A']);
/** a pair of pits: its switch with a receptacle by the door; two lampholders on the underside of the beam's concrete before the recess, one over each pit's side; the third on the far wall, under the pits' middle beam.
 *  E-A-6 draws three and one exposed line; their heights and the line's way ASSUMED: one level, straight from one to the next (b2_wires.ts) */
const pit = (name: string, c: number, s: [number, number, W[3]]): W[] => [['swrec', ...xz(s[0], s[1]), s[2], 4, E(c), `the lights of the pit of elevators ${name}`]];
const sw = (e: number, n: number, d: W[3], c: string, what: string, kind = 'switch'): W => [kind, ...xz(e, n), d, 4, c, what];
const WALL: W[] = [
  ...dup(4, [204.5, 168.8, 'x'], [176.5, 154.5, '-z'], [123.2, 154.5, '-z'], [141.5, 198.8, 'z']), ...dup(2, [204.5, 118.4, 'x'], [171.8, 102.2, '-x'], [147.7, 107.8, '-z'], [144.3, 81.3, '-z'], [201.3, 76.3, 'x'], [186.2, 24.8, '-z'], [159.7, 3, '-z'], [140.6, 60, 'z']),
  ...dup(1, [88.7, 114.7, 'x'], [51.5, 126.2, 'z'], [2.9, 118.6, '-x'], [2.9, 157.6, '-x'], [35.8, 167.8, 'x'], [2.9, 88.9, '-x']), ...dup(3, [2.9, 40, '-x'], [36.6, 3, '-z'], [77.5, 5.9, '-z'], [116.7, 3, '-z'], [90.5, 60, 'z'], [45.5, 60, 'z']),
  ...([[102, 144.2, '-x', 5], [86.8, 200.5, '-z', 5], [147.5, 147.9, '-z', 7], [108.7, 81.3, '-z', 7]] as [number, number, W[3], number][]).map(([e, n, d, c]): W => ['clean', ...xz(e, n), d, 1.5, R(c), 'a cleaning receptacle, 20 A, single, its plate with a hinged flap']),
  sw(147.6, 154.2, '-z', L(3), "the storage's lights"), sw(197.4, 154.2, '-z', L(2), "the telephone equipment room's lights"), sw(152.4, 97, '-x', L(5), "the structural shop's lights", 'switch2'), sw(152.4, 97.65, '-x', L(7), "the lights of the offices beside the structural shop"), sw(96.6, 168.6, 'x', L(4), "the electrical shop's lights"), sw(43.4, 169.9, 'z', L(6), "the lights of the electrical shop's offices"),
  ['pilot', ...xz(35.2, 197), 'z', 4, L(1), "the pump room's lights"], sw(34.3, 197, 'z', E(7), "the pump room's emergency light"), sw(36.4, 170.85, 'x', L(8), 'the lights of the east hall, north'), sw(32.5, 109.2, 'x', L(10), 'the lights of the east hall, middle'), sw(31.9, 67.7, 'x', L(17), 'the lights of the east hall, south'), sw(77.6, 97.4, '-z', L(9), "the janitors' office's and the lockers' lights"),
  sw(171.2, 53.6, '-x', L(11), "the lunch room's lights"), sw(139, 31.8, 'x', L(13), "the operators' lockers' lights"), sw(90.1, 60, 'z', L(15), "the maintenance offices' lights"), sw(58.6, 60, 'z', L(14), "the mechanical shop's lights, west"), sw(57.3, 60, 'z', L(16), "the mechanical shop's lights, east"),
  ['key1', ...xz(107.6, 95.9), 'z', 4, L(1), "the corridors' lights, by key"], ['pilot', ...xz(179.9, 183), 'z', 4, R(6), "the A.C. transfer plenum's lights"], sw(119.2, 85.2, 'z', R(4), "the janitor's closet's light"), sw(98.4, 102.6, '-z', R(2), "the closet's light"), ['swrec', ...xz(97.4, 97.4), '-z', 4, R(4), "electric closet C's light"],
  ['swrec', ...xz(116.2, 145), 'z', 4, R(4), "telephone closet N.W.'s light"], ['swrec', ...xz(91.4, 62.2), '-z', 4, E(10), "telephone closet S.E.'s light"], ['swrec', ...xz(29.1, 73.2), '-x', 4, 'ERPC1A-17', "the telephone splice room's light"],
  ...pit('12 and 13', 13, [154.9, 145, 'z']), ...pit('14 and 15', 13, [133.9, 145, 'z']),
  ...pit('18 and 19', 12, [94, 145, 'z']), ...pit('20 and 21', 12, [73.7, 145, 'z']), ...pit('22 and 23', 12, [52.6, 145, 'z']),
  ...pit('10 and 11', 11, [154.8, 62.3, '-z']), ...pit('8 and 9', 11, [133.9, 62.3, '-z']),
  ...pit('3 and 4', 10, [73.4, 62.3, '-z']), ...pit('1 and 2', 14, [52.3, 62.3, '-z']),
];
place({ src: 'T-A-A-284 rev 15, E-A-6 rev 1 (12-18-67), E-A-115 rev 1; tools/plans/b2_elec_place.ts', floor: 284, build: () => buildSite({ faces: false }).world, own: /^elec:b2:(?!bank)/, ownSrc: /^(E-A-6 rev 1|T-A-A-284 rev 15(, E-A-6 rev 1)?): (a pair of fixtures|a fixture, type|the A\.C|the lampholder)/, slab: /^arch:b1:slab/, over: /^arch:b1/, faces: /^arch:(b2w|b1:casing|tile|ceil)|^arch:b2/,
  rows: [[ROWS, 1]], recessed: RECESSED, vt: VT, rose: ROSE, wall: [...WALL, ...PIT.map(([p, c, x, , , s]): W => ['lamp', x, s * 24.04, s < 0 ? '-z' : 'z', 6.5, E(c), `a lampholder in the pit of elevators ${p}`])] });
