// v2.23.5: B1's lights, receptacles, switches -> data/tower_a/b1_elec.json (src/building/b1_elec.ts draws them).
//   E-A-7 rev 1 (12-18-67), every device as drawn there (read off the sheet with a 10-ft grid over it, +-0.3 ft), E-A-1's symbols, E-A-115 rev 1's circuits: LPCSLA 1, 3, 5 corridors, lobbies, toilets; 2, 4, 6 the mail room; 7 pump room and SS-PA;
//   RPCSLA 1, 2, 3, 5, 7 receptacles, 4, 6, 8, 10, 14 cleaning, 11 - 19 the plenums; ERPC1A (on the Concourse) 8, 10 emergency fixtures, 12 SS-PA's receptacles, 13 - 16 the pits.
//   Heights: "FD" 10'-0", the plenums' 7'-6", the pits' lampholders 3'-9" (the sheet's notes); the rest E-A-1's or ASSUMED as on B2.
//   ASSUMED, on no sheet: lights in the rooms E-A-7 leaves "unassigned" (#1: the commissary; #2: the maintenance storage), the office, the fan room and the compressor room: hung fixtures as B2's, on the panel's spare circuits 9 - 14, switches by the doors;
//   the janitorial office (its ceiling's fixtures) on 8.  The switches' heights 4'-0".
// usage: node <rts.mjs> tools/plans/b1_elec_place.ts data/tower_a/b1_elec.json
import { buildSite } from '../../src/scenes/site';
import { place, type Row, type W } from './elec_place';
import CEIL from '../../data/tower_a/b1_ceiling.json';
import PAN from '../../data/tower_a/b1_pan.json';
import { lampsB1 } from '../../src/building/b1_ceiling';
const L = (n: number) => `LPCSLA-${n}`, R = (n: number) => `RPCSLA-${n}`, E = (n: number) => `ERPC1A-${n}`;
/** the circuit of a fixture in a ceiling, by the lamps it belongs to */
const CIRC: Record<string, string> = { 'B1-a': L(1), 'B1-b': L(3), 'B1-c': L(5), 'B1-MEN': L(5), 'B1-WOMEN': L(5), 'B1-LOADING': L(1), 'B1-MAIL-1': L(2), 'B1-MAIL-2': L(4), 'B1-MAIL-3': L(6), 'B1-JANITORIAL': L(8), 'B1-E': E(8), 'B1-LOCK-W': E(10), 'B1-LOCK-E': E(10) };
const RECESSED = [...CEIL.fixtures as number[][], ...PAN.fixtures as number[][]].map(([x0, z0, x1, z1, h]) => { const x = (x0 + x1) / 2, z = (z0 + z1) / 2, g = lampsB1(x, z); if (!CIRC[g]) throw new Error(`no circuit for ${g}`); return { x, z, ...(z1 - z0 > x1 - x0 ? { along: 'z' as const } : {}), circuit: CIRC[g], ceil: h }; });
/** "FD": north and south, 10'-0" up: z's at one x */
const fd = (x: number, c: string, ...z: (number | [number, string])[]): Row => [x, z.map((q): [number, 1, string] => (Array.isArray(q) ? [q[0], 1, q[1]] : [q, 1, c])), 10, 'z'];
const ew = (z: number, c: string, n: 1 | 2, ...x: number[]): Row => [z, x.map((q): [number, 1 | 2, string] => [q, n, c]), 9.5];
const F7 = L(7), FE = E(10);
const ROWS: Row[] = [
  // ---- SS-PA: twenty "FD", six of them "FD-E"; the one drawn at (-14.8, -94.7) stands in the 4000 A bus: turned, 1 ft north of it (note 11: "contractor shall relocate")
  fd(-46.2, F7, -99.6), fd(-24.9, F7, -99.6), fd(-35.1, FE, -99.6), fd(8.3, F7, -94.7, [-88.4, FE]), fd(-0.6, FE, -94.7), [-95.6, [[-14.8, 1, F7]], 10],
  fd(-49.2, F7, -88.4), fd(-34.9, F7, -88.4, [-78.4, FE]), fd(-14.8, F7, -88.4, -78.4), fd(-0.5, F7, -88.4), fd(-41.9, FE, -88.4), fd(-24.7, FE, -88.4, [-78.4, F7]), fd(-7.6, FE, -88.4), fd(-49, F7, -78.4), fd(8.4, F7, -78.4), fd(-4.2, FE, -78.4),
  // ---- the pump room: nine, the one by its door "FD-E"
  fd(65.5, F7, -87.8, -73.7, -59.6), fd(78.8, F7, -87.8, -73.7, -59.6), fd(92.3, F7, -87.8, -73.7, [-59.6, FE]),
  // ---- the two primary pull chambers: one "FD-E" each
  fd(9, FE, -43), fd(-10, FE, 43.3),
  // ---- ASSUMED: unassigned space #2 (the maintenance storage: west and north-west), #1 (the commissary: south-west), the office, the fan room, the compressor room
  ...[-64.5, -54].map(z => ew(z, L(9), 2, -91, -77, -63, -49, -35, -21, -9)), ...[-42, -30, -18, -6].map(z => ew(z, L(10), 2, -93, -79)),
  ...[31, 43.5, 56, 68.5, 82].map((z, k) => ew(z, L(k % 2 ? 12 : 11), 2, ...(z < 40 ? [-86, -75] : [-86, -72, -58, -44, -30, -16]), ...(z > 74 ? [-2, 12, 26, 40, 54] : []))), ew(94.5, L(12), 2, -26, -14, -2, 40),
  [-71, [[2.3, 2, L(13)]], 9.5, 'z'], ew(-79, L(14), 2, -66), ew(-76.5, L(14), 1, -93, -80), ew(84, L(14), 1, 88.5)];
const VT: [number, number, string][] = [];
const ROSE: [number, number, string, string][] = [[-13, -39.9, R(2), 'telephone closet N.W.'], [9.5, 39.3, R(2), 'telephone closet S.E.'], [6.2, 3.8, R(2), 'electric closet C'], [21.6, -40.5, R(2), 'the closet by column 506, west'], [29.3, -40.6, R(2), 'the closet by column 506, east'], [51.7, -40.6, R(2), 'the closet by column 507'], [-53.4, -16, R(2), 'the elevator pad storage'], [-26.8, -16, R(2), "the janitor's closet"]];
const duplex = (c: string, ...p: [number, number, W[3]][]) => p.map(([x, z, d]): W => ['duplex', x, z, d, 1.5, c, 'a duplex receptacle, 15 A']), clean = (x: number, z: number, d: W[3], n: number): W => ['clean', x, z, d, 1.5, R(n), 'a cleaning receptacle, 20 A, single, its plate with a hinged flap'];
const sw = (x: number, z: number, d: W[3], c: string, what: string, kind = 'switch'): W => [kind, x, z, d, 4, c, what];
/** the pits: by their elevators, the wall of the closet between (x), the way the lamps look, the circuit: two lampholders 3'-9" up, the switch with a receptacle inside the door */
const PITS: [string, number, 'x' | '-x', number][] = [['37 and 38', -58.9, '-x', 13], ['39 and 40', -47.6, 'x', 13], ['43 and 44', -33.3, '-x', 15], ['45 and 46', -20.9, 'x', 15], ['33 and 34', 21.5, '-x', 14], ['31 and 32', 33.3, 'x', 14], ['27 and 28', 47.6, '-x', 16], ['25 and 26', 59.3, 'x', 16]];
const pits = PITS.flatMap(([p, x, d, c]): W[] => [-20.7, -11.2].map((z): W => ['lamp', x, z, d, 3.75, E(c), `a lampholder in the pit of elevators ${p}, mounted horizontally`]).concat([['swrec', x, -8.2, d, 4, E(c), `the lights of the pit of elevators ${p}`]]));
const vt = (x: number, z: number, d: W[3], n: number, which: string): W => ['vt', x, z, d, 7.5, R(n), `the A.C. plenum's vaportight light, ${which}`];
const WALL: W[] = [
  ...duplex(R(7), [-100.7, -70, 'x'], [-100.6, -31.4, 'x'], [-100.6, -0.3, 'x'], [-68.1, -21.2, '-x'], [-42.5, -44.2, '-z'], [-24, -70.4, 'z'], [-64.5, -88.8, 'z']), ...duplex(R(1), [-54, 39.5, 'z'], [-85.2, 20, 'z'], [-95.6, 53.8, 'x'], [-84, 77.3, '-z'], [-72.5, 88.9, '-z']),
  ...duplex(R(3), [-8, 51.2, 'z'], [-9.6, 100.7, '-z'], [33.5, 74.9, 'z'], [34.8, 39, 'z'], [54.2, 39, 'z'], [17, 43.8, 'z'], [69.8, 57.8, '-x'], [61.4, 71.9, '-z']), ...duplex(R(5), [4.3, 60.3, 'x'], [39, 71.9, '-z'], [80, 54.2, 'x'], [80, 70, 'x'], [80, 89, 'x']), ...duplex(E(12), [-30.2, -101.6, 'z'], [-4.2, -72.3, '-z']),
  ['duplex', 32.4, -11.8, '-x', 3.75, E(14), "a duplex receptacle, 15 A, mounted horizontally, in the men's toilet"],
  clean(1.7, -23.2, '-x', 4), clean(40.4, 8.5, 'z', 6), clean(68, -16.8, 'x', 8), clean(-98.9, 40.5, '-x', 8), clean(-36.5, 22.3, '-z', 10), clean(1.7, 40.4, '-x', 10), clean(72.6, 56.9, 'x', 8), clean(42.1, -98.6, '-z', 14), clean(17, -71.2, '-x', 14),
  // ---- the corridors' three circuits by key, by the communication pull box: "a b c", S K, S K, S K
  sw(-5.3, 7.3, 'z', L(1), "the corridors' lights, circuit a, by key", 'key1'), sw(-4.5, 7.3, 'z', L(3), "the corridors' lights, circuit b, by key", 'key1'), sw(-3.7, 7.3, 'z', L(5), "the corridors' lights, circuit c, by key", 'key1'),
  sw(12.4, -80.2, 'x', F7, "the substation's lights"), sw(12.4, -81.3, 'x', FE, "the substation's emergency lights", 'pilot'), sw(90.9, -54.9, '-z', F7, "the pump room's lights"), sw(91.7, -54.9, '-z', FE, "the pump room's emergency light", 'pilot'),
  sw(4.5, 51.6, 'x', L(2), "the mail room's lights, the two rows in the north", 'switch2'), sw(4.5, 52.3, 'x', L(6), "the mail room's lights, the two rows in the south"), sw(100.9, 77.3, '-z', L(1), "the loading dock vestibule's lights"),
  sw(81.3, 47.6, 'z', FE, "the west air lock's lights", 'pilot'), sw(94.4, 47.6, 'z', FE, "the east air lock's lights", 'pilot'), sw(26.2, -9.7, '-z', L(5), "the men's toilet's lights, by key", 'key1'), sw(54.5, -9.7, '-z', L(5), "the women's toilet's lights"),
  sw(10, -47.5, 'z', FE, "the primary pull chamber's light, north", 'swrec'), sw(-10.6, 48.8, '-z', FE, "the primary pull chamber's light, south", 'swrec'), sw(-13, -41.9, 'z', R(2), "telephone closet N.W.'s light", 'swrec'), sw(9.5, 41.6, '-z', R(2), "telephone closet S.E.'s light", 'swrec'), sw(6.2, 5.9, '-z', R(2), "electric closet C's light", 'swrec'),
  sw(21.5, -42.3, 'z', R(2), "the light of the closet by column 506, west"), sw(29, -42.3, 'z', R(2), "the light of the closet by column 506, east"), sw(51.5, -42.3, 'z', R(2), "the light of the closet by column 507"), sw(-55, -8.3, '-z', R(2), "the elevator pad storage's light"), sw(-28.5, -8.3, '-z', R(2), "the janitor's closet's light"), ...pits,
  vt(-67.6, -103.4, 'x', 15, 'north-west'), vt(-53.3, -103.4, '-x', 15, 'north-west'), vt(-65, -90.4, '-z', 17, 'north-west'), vt(-54.9, -90.4, '-z', 17, 'north-west'), sw(-57.3, -89.3, 'z', R(15), "the north-west plenum's lights", 'pilot'),
  vt(-97, 79.9, 'z', 11, 'south-west'), vt(-86, 79.9, 'z', 11, 'south-west'), vt(-74, 89.9, 'z', 13, 'south-west'), vt(-90, 101.2, '-z', 13, 'south-west'), vt(-70, 101.2, '-z', 13, 'south-west'), sw(-74, 88.9, '-z', R(11), "the south-west plenum's lights", 'pilot'),      // (the plenum as A-A-16 rev 24 has it stands farther west than E-A-7's: its five lamps on its own walls; no door of it is drawn: its switch outside, in the unassigned space: ASSUMED)
  vt(92.5, 78.4, 'z', 19, 'south-east'), vt(92, 89.9, 'x', 19, 'south-east'), vt(92, 96, 'x', 19, 'south-east'), vt(98.3, 102, '-z', 19, 'south-east'), sw(91.1, 89.9, '-x', R(19), "the south-east plenum's lights", 'pilot'),
  // ---- ASSUMED: the rooms without a switch on the sheet
  sw(52.6, -54.1, '-z', L(8), "the janitorial office's lights"), sw(-71.5, -3.1, '-z', L(9), "the maintenance storage's lights, north"), sw(-72.5, -3.1, '-z', L(10), "the maintenance storage's lights, west"), sw(-40, 38.5, 'z', L(11), "the commissary's lights, circuit 11"), sw(-41, 38.5, 'z', L(12), "the commissary's lights, circuit 12"),
  sw(-74.9, 1.3, 'x', L(13), "the office's light"), sw(-77, -73.8, '-z', L(14), "the fan room's lights"), sw(79.4, 86.9, 'x', L(14), "the compressor room's light"),
];
place({ src: 'E-A-7 rev 1 (12-18-67), E-A-115 rev 1; tools/plans/b1_elec_place.ts', floor: 294, roof: 15.4, build: () => buildSite({ faces: false }).world, own: /^elec:b1:(?!bank)/, ownSrc: /^E-A-7 rev 1: (a pair of fixtures|a fixture, type|the lampholder)/, slab: /^arch:f1:(slab|casing|band)/, over: /^arch:f1/, faces: /^arch:(b1w|f1:casing|tile|ceil)|^arch:b1/,
  rows: [[ROWS, 1]], recessed: RECESSED, vt: VT, rose: ROSE, wall: WALL });
