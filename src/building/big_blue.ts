// TOWER A, B2: "Big Blue" (v2.22.5; made anew in v2.22.11 after the user's stills), the central control panel of the complex's fans, in the electrical shop.
//   WHAT IT IS: E-A-107 rev 1 has in every fan's starter "REMOTE START-STOP" and "REMOTE PILOT LT."; WTC-499.18 E-27 "Honeywell enclosure", a key switch RESET - AUTO - PURGE with its indicator light.  This is the other end of those wires.
//   It is not the "Remote Central Control Panel (CXL)" of WTC-499.18 E-1, as v2.22.5 had it: that is Pyrotronics' computer (a terminal, a printer, a modem) on the north wall of the electrical operations shop: not built.
//   PLACE: the lease plan of B2 of about 2001, "CONTROL PANEL", by column 507, a foot off the core's north wall (the user, 2027-01-01: it stays).
//   FACE: 37 stills of B. Levin's film of January 3, 1996 (the user's folder "big-blue"), read lamp by lamp; order and names of the sections: the user's list 17a - e.  Read at a slant only (ASSUMED where two stills differ): leaf 1's sections 75 (from its
//   fourth row) and 41, leaf 2's SUBGRADE NORTH, leaf 3's 41; the keys of 4 WTC 2 & B1 after the user's drawn layout.
//   SIZE: by the man who stands beside it in the film (one floor line), its key rings and handles: five leaves of 30", 7'-0" high (4 percent more or less); the plan's 9'-2" had been scaled off a photograph.
//   CONTROLS: what each colour does is in ONE table, MEANING, below: the page's colours, the game's lights, buttons and hints all come from it.  Three caps over one another in a silver housing that stands proud of the face (the stills; the user, v2.22.12).
//   Counted against the units (v2.22.12): a floor's third row, white, has one for each A.C. supply unit; its fourth, dark blue, one for each supply that draws on the common return and spill plenum (7: 10, 41 and 75: 14, 108: 9), which are those with a smoke purge
//   relay at their dampers (O&M Manual No. 15, figures 4.14, 4.25); its sixth its pumps, and the whites under them one for each secondary water pump (4, 8, 8, 6).  UNITS: the annunciator schedules WTC-499.18 E-15 to E-26 (the first row of a floor its return fans, the second its supplies, the fifth its exhausts: as many lamps as there are units), B6's motor
//   control centers E-A-104.  Where no sheet says whose a control is, it bears no name.
//   ASSUMED besides: the depth, the inside, which key purges which units of B6, its 120 volts from RPCSL1A-8 (a spare there).
import { World } from '../world/world';
import type { Board, Solid } from '../world/world';
import type { Plane } from '../world/cutgeom';
import type { P2 } from '../gen/plate';
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import { Kit } from '../gen/kit';
import { gorton, letter, textWidth } from '../gen/lettering';
import { mover, type Door } from '../gen/door';
import { conduitRun, feed, front } from './b6_elec';
import { hangLater } from '../gen/mep';
import WAYS from '../../data/tower_a/fa_ways.json';

const i = (v: number) => v / 12, C = 103.583, O: V3 = [0, 0, 0], UP: V3 = [0, 1, 0], Q2 = Math.SQRT1_2, FILM = "B. Levin's film of 1996", SRC = `"Big Blue", the central control panel of the fans (${FILM}; E-A-107 rev 1, "remote start-stop", "remote pilot light"; the lease plan of B2)`;
const BLUE = 'panel_blue', BLK = 'breaker', CHROME = 'satin_chrome', CREAM = 'casing_cream', LW = 2.5, N = 5;
/** its west end (E 52'-9"), its face (N 149'-3"), its floor; its length, height, depth */
export const BIG_BLUE = { x: C - 52.75, z: C - 149.25, y: yOf(284), W: N * LW, H: 7, D: 1.5 };
/** a control's pitch along a row, from row to row; a cap's half width; the three caps of a control: their middles over its own, their half heights; how far the silver housing stands out, the black behind the caps, the caps (ASSUMED but for their order) */
const P = i(1.515), RP = 1.39 * P, HW = 0.4 * P, PARTS = { start: [0.307 * P, 0.11 * P], status: [0.012 * P, 0.165 * P], stop: [-0.292 * P, 0.123 * P] } as const, BEZEL = i(0.42), SEAT = i(0.48) /* (v2.22.12: the black clear of the silver by more than the game's rounding) */, UPTO = i(0.66);
/** the first column's left edge from its leaf's */
const X0 = 1.03 * P, zOf = (col: number) => X0 + (col - 0.55) * P;
type Role = keyof typeof PARTS;

/** WHAT EACH COLOUR DOES: the one place to change once the panel's engineer has been asked.  By letter as in the rows below; of its three caps, top, middle, foot:
 *    push    true: the top one and the foot are buttons, momentary (M-A-150 to 154: "M.O., momentary contact start stop button"); false: an INDICATOR, nothing on it can be pressed
 *    shows   what its lights follow: 'fan' the unit, 'detector' its smoke detectors, 'damper' its dampers (the purge keys), 'film' nothing: as it stood on January 3, 1996
 *    says    what is engraved on the top and the foot (the middle has the unit's name); page: the caps' materials, dark and lit; game: their colour (linear) and how much of it is left unlit
 *    burns   how bright each cap shines: off, on, alarm; states: what the hint says then */
type Three<T> = [T, T, T];
interface Meaning { what: string; push: boolean; shows: 'fan' | 'detector' | 'damper' | 'film'; says: [string, string]; dark: Three<string>; lit: Three<string>; game: Three<[number, number, number, number]>; burns: Three<Three<number>>; states: Three<string> }
const RED: [number, number, number, number] = [0.85, 0.1, 0.05, 0.2], WHITE: [number, number, number, number] = [0.92, 0.75, 0.68, 0.32], PALE: typeof WHITE = [0.92, 0.75, 0.68, 0.45], NAVY: [number, number, number, number] = [0.1, 0.16, 0.6, 0.12];
const MEANING: Record<'g' | 'w' | 'p' | 'b' | 'n', Meaning> = {
  // KNOWN: START is read on the stills, the unit's name too; lit green while it runs (the pumps' row: every other one, duty and stand-by).  STOP after the user
  g: { what: '', push: true, shows: 'fan', says: ['START', 'STOP'], dark: ['lens_green', 'lens_green', 'lens_red'], lit: ['lens_green_lit', 'lamp_green', 'lamp_red'], game: [[0.25, 0.7, 0.06, 0.13], [0.25, 0.7, 0.06, 0.13], RED],
    burns: [[0, 0, 0.85], [0.35, 1, 0], [0, 0, 0.85]], states: ['stopped', 'running', 'stopped by the fire alarm'] },
  // KNOWN: one line of small writing along its top, about a short word, a single sign, two longer words; white lit, its red never; one for each A.C. supply unit.
  // ASSUMED (the user and a friend): that it is the unit's smoke detector: white, on line; red, tripped; its words.  AGAINST it: the return and ventilating fans have detectors and no such light, and every A.C. supply has a freezestat and a coil freeze pump
  // (Manual No. 15; E-A-107: "low temp alarm"): if it is that: what: 'the freeze protection of', says: ['LOW TEMP ALARM', ''], shows: 'film', states: ['dark', 'normal', 'low temperature']
  w: { what: 'the smoke detector of', push: false, shows: 'detector', says: ['FIRE & SMOKE ALARM', ''], dark: ['lens_cream', 'lens_cream', 'lens_red'], lit: ['casing_cream', 'lamp_white', 'lamp_red'], game: [PALE, PALE, RED],
    burns: [[0, 0, 0], [0.4, 1, 0], [0.4, 1, 1]], states: ['not on line', 'on line, no smoke', 'SMOKE'] },
  // KNOWN: the same lamp under a floor's pumps, one for each secondary water pump, the first of every two lit, whichever pump of the two runs.  ASSUMED: its words (E-A-107: "flow alarm")
  p: { what: 'the flow alarm of', push: false, shows: 'film', says: ['FLOW ALARM', ''], dark: ['lens_milk', 'lens_milk', 'lens_red'], lit: ['casing_cream', 'lamp_white', 'lamp_red'], game: [WHITE, WHITE, RED],
    burns: [[0, 0, 0], [0.4, 1, 0], [0.4, 1, 1]], states: ['dark', 'lit, no alarm', 'no flow'] },
  // KNOWN: two dark blue caps over a red one, none ever lit, nothing legible; which units have it.  ASSUMED: that it shows the unit's dampers on smoke purge
  b: { what: 'the dampers of', push: false, shows: 'damper', says: ['', ''], dark: ['lens_blue', 'lens_blue', 'lens_red'], lit: ['lens_blue', 'lens_blue', 'lamp_red'], game: [NAVY, [0.2, 0.34, 0.95, 0.06], RED],
    burns: [[0, 0, 0], [0.45, 1, 0], [0, 0, 1]], states: ['normal: return air is mixed with outside air', 'SMOKE PURGE: the spill is open, the return shut, outside air alone comes in', 'fault'] },
  // KNOWN (v2.22.12, film 18:38:49 and 18:39:02): a dark blue cap over a cream one over a red one, never lit; four on the whole panel: two on the 108th floor of 1 WTC, the fifth of B6's return fans' row, the first of its ventilating fans'.  What it does nobody knows: nothing is engraved on it here, nothing said
  n: { what: 'a control of', push: false, shows: 'film', says: ['', ''], dark: ['lens_blue', 'lens_cream', 'lens_red'], lit: ['lens_blue', 'lamp_white', 'lamp_red'], game: [NAVY, PALE, RED],
    burns: [[0, 0, 0], [0, 1, 0], [0, 0, 1]], states: ['not lit: what it shows is not known', 'lit', 'lit red'] } };
const KINDS = Object.keys(MEANING) as (keyof typeof MEANING)[];

/** g green, w white, p the pumps' white: lit; G, c and K (both the white one, dark: cream by the room's light, v2.22.12), P, B (dark blue), N (dark blue over cream): not, as the film has them; t a blank tag half as high; `.` nothing */
interface Group { name: string; plate: number; rows: [number, string, string[]?][]; keys?: [number, number, string[]] }
interface Leaf { title: string; groups: Group[]; notice?: { at: [number, number, number, number]; words: string[]; left?: boolean }[]; tags?: [number, number, number][] }
const run = (u: string, a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => `${u}-${a + k}`), QUARTERS = ['NORTH EAST', 'NORTH WEST', 'SOUTH EAST', 'SOUTH WEST'];
/** the 108th floor's pumps that are on the secondary water: 5 and 6 are the interior reheat's (the daily log sheets in O&M Manual No. 15) */
const SEC108 = [1, 2, 3, 4, 7, 8].map(n => `P-108-${n}`);
const LOBBY = ['RUN LOBBY FANS', '24 HRS A DAY', 'WINTER WU. CO.', 'WHEN OUTSIDE AIR', 'TEMPERATURE IS', 'BELOW 40°F'];
/** the floors 75 and 41 of either tower: the same machines, the same lamps but for the third row from the end */
const mid = (f: string, at: number, back: string, ex: [string, string[]], alt: string, tail: string): Group => ({ name: `${f} MECH ROOM`, plate: at - 1, rows: [[at, back, run(`ACR-${f}`, 1, 12)], [at + 1, 'g'.repeat(16), run(`ACS-${f}`, 1, 16)], [at + 2, 'w'.repeat(16), run(`ACS-${f}`, 1, 16)], [at + 3, 'B'.repeat(14), run(`ACS-${f}`, 1, 14)], [at + 4, ...ex], [at + 5, alt, run(`P-${f}`, 1, 8)], [at + 6, tail, run(`P-${f}`, 1, 8)]], keys: [at + 6, 4, QUARTERS] });
const LEAVES: Leaf[] = [
  { title: '1 WTC', groups: [
    { name: '108 MECH ROOM', plate: -1, rows: [[0, 'GgggggggGG', [...run('ACR-108', 1, 8), 'ACR-106-T1', 'ACR-107-T1']], [1, 'gggggggggggGgGGG', [...run('ACS-108', 1, 13), 'ACS-106-T1', 'ACS-107-T1', 'ACS-107-T2']], [2, 'wwwwwwwwwww..NN', run('ACS-108', 1, 11)], [3, 'BBBBBBBBB', run('ACS-108', 1, 9)], [4, 'gggggggGGGGGGGGG', run('E-108', 9, 15)], [5, 'GgGgGgGG..GGGGGG', run('P-108', 1, 8)], [6, 'pPpPpP', SEC108]], keys: [6, 5, QUARTERS] },
    mid('75', 8, 'g'.repeat(12), ['g'.repeat(10), run('E-75', 13, 22)], 'gGgGgGgG', 'pPpPpPpP'), mid('41', 16, 'g'.repeat(12), ['g'.repeat(9), run('E-41', 13, 21)], 'gGgGgGgG', 'pPpPpPpPBB')] },
  { title: '1 WTC & SUBGRADE NORTH', notice: [{ at: [13.5, 4.8, 4.4, 3.85], words: LOBBY }], tags: [[1.5, 11, 14]], groups: [
    { name: '1 WTC 7 MECH ROOM', plate: -1, rows: [[0, 'g'.repeat(13), run('ACR-7', 1, 13)], [1, 'g'.repeat(14), run('ACS-7', 1, 14)], [2, 'w'.repeat(14), run('ACS-7', 1, 14)], [3, 'BBBBBBBBBBccwc', run('ACS-7', 1, 10)], [4, 'g'.repeat(8), run('E-7', 14, 21)], [5, 'gGgG', run('P-7', 1, 4)], [6, 'pPpP', run('P-7', 1, 4)]], keys: [6, 4, QUARTERS] },
    { name: '1 WTC B6 MECH ROOM', plate: 7, rows: [[8, 'ggggN.........gg', ['ACR-S5-1', 'ACR-S5-2', 'ACR-S5-3', 'ACR-S5-5', '', 'E-S5-7', 'E-S5-8']], [9, 'gw.gwgwggwgKgKgK', ['ACS-S5-1', 'ACS-S5-1', 'ACS-S5-2', 'ACS-S5-2', 'ACS-S5-3', 'ACS-S5-3', '', 'ACS-S5-5', 'ACS-S5-5'] /* (each white one beside its fan) */], [10, 'NgggGgggGGggg', [...run('VS-S5', 1, 8), 'VS-S5-9A', 'VS-S5-9B', 'VS-S5-9C', 'VS-S5-10', 'VS-S5-11']], [11, 'GGgGGg']], keys: [11, 3, ['NORTH', 'SOUTH', 'EAST']] },
    { name: 'SUBGRADE NORTH B1 THRU B6', plate: 12, rows: [[13, 'gGg'], [14, 'ggg'], [15, 'Gggg'], [16, 'KB'], [18, 'GGgggG']], keys: [18, 2, []] }] },
  { title: '2 WTC', groups: [
    { name: '108 MECH ROOM', plate: -1, rows: [[0, 'g'.repeat(10), [...run('ACR-108', 1, 8), 'ACR-107-T1', 'ACR-107-T2']], [1, 'gggggggggggGg', [...run('ACS-108', 1, 11), 'ACS-107-T1', 'ACS-107-T2']], [2, 'w'.repeat(13), [...run('ACS-108', 1, 11), 'ACS-107-T1', 'ACS-107-T2']], [3, 'BBBBBBBBB.BBB', run('ACS-108', 1, 9)], [4, 'g'.repeat(8), run('E-108', 9, 15)], [5, 'GgGgGgGG', run('P-108', 1, 8)], [6, 'pPpPpP', SEC108]], keys: [6, 5, QUARTERS] },
    mid('75', 8, 'g'.repeat(12), ['ggggggGggg', run('E-75', 13, 22)], 'gGgGgGgG', 'pPpPpPpP'), mid('41', 16, 'ggggggggGggg', ['g'.repeat(9), run('E-41', 13, 21)], 'gGgGgGgG', 'pPpPpPpPBB')] },
  { title: '2 WTC & SUBGRADE SOUTH', notice: [{ at: [13.5, 4.8, 4.4, 3.85], words: LOBBY }], tags: [[0.5, 11, 14]], groups: [
    { name: '2 WTC 7 MECH ROOM', plate: -1, rows: [[0, 'g'.repeat(13), run('ACR-7', 1, 13)], [1, 'g'.repeat(15), run('ACS-7', 1, 14)], [2, 'w'.repeat(14), run('ACS-7', 1, 14)], [3, 'BBBBBBBBBBcwcc', run('ACS-7', 1, 10)], [4, 'GgGg....gggggggg', [...run('P-7', 1, 4), ...run('E-7', 14, 21)]], [5, 'pPpP', run('P-7', 1, 4)]], keys: [5, 4, QUARTERS] },
    { name: '2 WTC B6 MECH ROOM', plate: 6, rows: [[7, 'ggggggg.......gw'], [8, 'gw.gwtgKgw.gw.gw'], [9, 'gG.gggGgg.gGg..t']] },
    { name: 'SUBGRADE SOUTH B1 THRU B6', plate: 10, rows: [[11, 'Gg'], [12, 'GgGgGg'], [13, 'gGGG'], [14, 'KB'], [16, 'ggGgGGGgG']], keys: [16, 2, []] }] },
  { title: '4 & 5 WTC', notice: [{ at: [8.7, -6.42, 2.2, 1.2 * 1.39], words: ['ACS-S3-4N', 'RUN FAN 24 HRS', 'WHEN O.A. 40F', 'OR LOWER'], left: true }], tags: [[18.5, 14, 16]], groups: [
    { name: '5 WTC 9 MECH ROOM', plate: -1, rows: [[0, 'gggggggg..ggGggg'], [1, 'g'.repeat(14)], [2, 'w'.repeat(13)], [3, 'B'.repeat(13)], [4, 'gGgGpPpP']], keys: [4, 2, []] },
    { name: '5 WTC 3 & B1 MECH ROOM', plate: 5, rows: [[6, 'gggg...gggggggGG'], [7, 'ggGGG......ggGGG'], [8, 'g.gwG.gwG.gwG'], [9, 'gGgggg....gggggg'], [10, 'GGgGgGGGG']], keys: [10, 2, []] },
    { name: '4 WTC 9 MECH ROOM', plate: 11, rows: [[12, 'gggggG'], [13, 'gggggtgg.GGGg'], [14, 'wBwBKBwwc.wBwB'], [15, 'ggggggggg.gg'], [16, 'gGgGpPpP']], keys: [16, 3, []] },
    { name: '4 WTC 2 & B1 MECH ROOM', plate: 17, rows: [[18, 'ggggg'], [19, 'gggg.ggg.g...GGG'], [20, 'wBBwB.BwB'], [21, 'GGGgGgGGGgGGGG'], [22, 'gggg.ggcc']], keys: [22, 3, []] }] }];
/** how high a row's middle stands */
const yRow = (n: number) => BIG_BLUE.H - 4.8 * P - (1.47 + 0.79 + n) * RP, yPlate = (n: number) => (n < 0 ? BIG_BLUE.H - 4.8 * P - 1.47 * RP : yRow(n));
/** B6's machines: their starters stand in the plant: those controls are theirs (the lights say how they really stand) */
const LIVE = /^(ACS|ACR|E|VS)-S5-/;
/** which units of B6 each of its three keys keeps going in smoke: those of its three motor control centers, north, south and east (ASSUMED) */
const PURGES: Record<string, string[]> = { NORTH: ['ACS-S5-1', 'ACS-S5-2', 'ACS-S5-3', 'ACR-S5-1', 'ACR-S5-2', 'ACR-S5-3', 'E-S5-7', 'E-S5-8', ...run('VS-S5', 1, 6)], SOUTH: ['ACS-S5-5', 'ACR-S5-5', 'VS-S5-7', 'VS-S5-8', 'VS-S5-9A', 'VS-S5-9B', 'VS-S5-9C', 'VS-S5-10', 'VS-S5-11'], EAST: ['ACS-S5-S6', 'ACS-S5-S7', 'ACR-S5-S6', 'ACR-S5-S7', 'VS-S5-S11'] };

/** which units each quarter's key purges on a mechanical floor: a quarter's return fans with the supplies interlocked with them (O&M Manual No. 15, tables 4.1 to 4.5; the same units on WTC-499.18 E-2 and E-3), by 1 WTC's quarters; the core's unit by both of its quarters; 2 WTC
 *  stands a quarter turn round: what is northwest in 1 is southwest there (that manual, 4-36).  That the keys of this panel go by the same quarters: their four names on WTC-499.18 E-15 */
const quarter = (f: string, acs: number[], acr: number[], more: string[] = []) => [...acs.map(n => `ACS-${f}-${n}`), ...acr.map(n => `ACR-${f}-${n}`), ...more];
const FLOORS: Record<string, Record<string, string[]>> = {
  '7': { NW: quarter('7', [5, 1, 9], [1, 2]), NE: quarter('7', [6, 2], [3, 4]), SE: quarter('7', [7, 3, 10], [5, 6]), SW: quarter('7', [8, 4], [7, 8]) },
  '41': { NW: quarter('41', [5, 9, 1, 13], [1, 2, 3]), NE: quarter('41', [10, 6, 2], [4, 5, 6]), SE: quarter('41', [7, 11, 3, 14], [7, 8, 9]), SW: quarter('41', [12, 8, 4], [10, 11, 12]) },
  '75': { NW: quarter('75', [5, 9, 1, 13], [1, 2, 3]), NE: quarter('75', [10, 6, 2], [4, 5, 6]), SE: quarter('75', [7, 11, 3, 14], [7, 8, 9]), SW: quarter('75', [8, 12, 4], [10, 11, 12]) },
  '108': { NW: quarter('108', [5, 1, 9], [1, 2]), NE: quarter('108', [6, 2], [3, 4]), SE: quarter('108', [7, 3], [5, 6]), SW: quarter('108', [8, 4], [7, 8]) } };
/** ... by a key's name, its section's, and the tower it is in */
const purged = (key: string, group: string, two: boolean): string[] => {
  if (group === '1 WTC B6 MECH ROOM') return PURGES[key] ?? []; const f = /(\d+) MECH ROOM$/.exec(group)?.[1] ?? '', q = key.split(' ').map(t => t[0]).join('');
  return FLOORS[f]?.[two ? ({ SW: 'NW', NW: 'NE', NE: 'SE', SE: 'SW' } as Record<string, string>)[q] : q] ?? [];
};

/** flat words on a face `d` out of the leaf, their own tag: as an engraving machine cuts them (the plates of the stills: Gorton) */
const words = (K: Kit, s: string, z: number, y: number, h: number, room: number, d: number, mat: string, tag = 'text', left = false, off = i(0.07)) => { const t = gorton(s), F = new Kit(K.w, { ...K.f, o: K.at(0, 0, d + off) }, K.src, K.tag), k = Math.min(h, room / textWidth(t)); letter(F, t, z, y - k / 2, k, off, mat, 'its letters', tag, false, left, true); };
/** one of a control's three caps about (z, y): its edges eased */
const lens = (K: Kit, z: number, y: number, h: number, mat: string, what: string, tag: string) => { const e = i(0.05), c = (v: number): number => (v + UPTO - e) * Q2, more: Plane[] = [[Q2, 0, Q2, c(HW)], [-Q2, 0, Q2, c(HW)], [0, Q2, Q2, c(h)], [0, -Q2, Q2, c(h)]]; return K.prism([z, y, 0], [1, 0, 0], UP, [0, 0, 1], [[-HW, -h], [HW, -h], [HW, h], [-HW, h]] as P2[], SEAT, UPTO, mat, what, tag, more); };
/** the word on a cap: small, as wide as the cap lets it be (START's height off the stills) */
const engrave = (K: Kit, t: string, z: number, y: number, tag: string) => { if (t) words(K, t, z, y, i(0.14), 1.66 * HW, UPTO, BLK, tag, false, i(0.045)); };   // (close to the cap: one reads it from a hand's breadth, at a slant)
/** a key's cylinder about (z, y), its slot upright: AUTO */
const cylinder = (K: Kit, z: number, y: number, tag: string) => { K.turn([z, y, 0], 'd', [[i(0.182), 0.17 * P], [i(0.2), 0.17 * P], [i(0.24), 0.14 * P]], 'brass', 'a smoke purge key switch: its cylinder', tag); K.box(z - 0.03 * P, y - 0.1 * P, i(0.24), z + 0.03 * P, y + 0.1 * P, i(0.3), 'black_paint', 'its keyway', tag); };
const light = (K: Kit, z: number, y: number, tag: string, mat = 'lens_amber') => K.box(z - 0.2 * P, y - 0.2 * P, 0, z + 0.2 * P, y + 0.2 * P, i(0.12), mat, "the key switch's indicator light", tag);
const LIGHT = -0.72 * P;

/** the leaves' controls are too many for a door's piece each (src/world/world.ts Board): one of each part, about its own middle, that the game copies */
function parts(K: Kit): Board['parts'] {
  const out: Board['parts'] = []; const one = (kind: number, role: string, off: [number, number], half: [number, number], f: (k: Kit) => void) => { const w = new World('part'); f(new Kit(w, { ...K.f, o: O }, K.src, K.tag)); out.push({ kind, role, off: K.dir(off[0], off[1], 0), half, solids: w.solids as Solid[] }); };
  KINDS.forEach((c, n) => (Object.entries(PARTS) as [Role, readonly [number, number]][]).forEach(([role, [y, h]], j) => one(n, role, [0, y], [HW, h], k => { lens(k, 0, 0, h, MEANING[c].dark[j], "a control's cap", 'part'); engrave(k, [MEANING[c].says[0], '', MEANING[c].says[1]][j], 0, 0, 'part'); })));
  one(-1, 'key', [0, 0], [0.43 * P, 0.43 * P], k => cylinder(k, 0, 0, 'part')); one(-1, 'light', [0, LIGHT], [0.2 * P, 0.2 * P], k => { light(k, 0, 0, 'part'); }); return out;
}

/** what is behind a leaf: on the back panel two wire ducts, five rows of relays with the ducts between them, the terminal strips of the field wiring at the foot, the wires from one to the next (ASSUMED) */
function inside(K: Kit, z0: number, n: number) {
  const D = -BIG_BLUE.D, b = D + i(1.2), z1 = z0 + LW, duct = (a: number, y0: number, c: number, y1: number) => { K.box(a, y0, b, c, y1, b + i(2.6), 'conduit_paint', 'a wire duct, slotted', 'inside'); K.box(a - i(0.06), y0 - i(0.06), b + i(2.6), c + i(0.06), y1 + i(0.06), b + i(2.75), 'panel_grey', "its wire duct's cover", 'inside'); };
  K.box(z0 + i(1.5), i(6), D + i(1), z1 - i(1.5), BIG_BLUE.H - i(6), b, 'enamel', 'its back panel', 'inside'); duct(z0 + i(2), i(7), z0 + i(4), BIG_BLUE.H - i(7)); duct(z1 - i(4), i(7), z1 - i(2), BIG_BLUE.H - i(7));
  const a = z0 + i(4.2), w = LW - i(8.4), top = BIG_BLUE.H - i(9);
  for (let r = 0; r < 6; r++) duct(a, top - r * i(9.2) - i(1.6), a + w, top - r * i(9.2));
  for (let r = 0; r < 5; r++) for (let k = 0; k < 9; k++) { const z = a + (k + 0.5) * w / 9, y = top - r * i(9.2) - i(5.4); K.box(z - i(0.95), y - i(2.6), b, z + i(0.95), y + i(2.6), b + i(0.9), BLK, 'a relay socket', 'inside'); K.box(z - i(0.72), y - i(1.35), b + i(0.9), z + i(0.72), y + i(1.35), b + i(2.9), (r + k + n) % 7 ? 'lens_milk' : 'casing_cream', 'a control relay in its clear cover', 'inside'); for (const e of [-1, 1]) K.box(z - i(0.7), y + e * i(2.15) - i(0.14), b + i(0.9), z + i(0.7), y + e * i(2.15) + i(0.14), b + i(1), 'brass', "its socket's terminals", 'inside'); }
  for (let s = 0; s < 2; s++) { const y = i(18.5) - s * i(7.6); K.box(a, y - i(1.5), b, a + w, y + i(1.5), b + i(1.1), BLK, 'a terminal strip of the field wiring', 'inside'); K.box(a, y - i(0.34), b + i(1.1), a + w, y + i(0.34), b + i(1.16), 'enamel', "its terminal strip's numbers", 'inside'); for (let k = 0; k < 20; k++) for (const e of [-1, 1]) { const z = a + (k + 0.5) * w / 20; K.box(z - i(0.3), y + e * i(0.9) - i(0.28), b + i(1.1), z + i(0.3), y + e * i(0.9) + i(0.28), b + i(1.22), 'brass', 'a terminal', 'inside'); } duct(a, y - i(4.7), a + w, y - i(3)); }
  // the loom to the leaf: out of the left duct at two heights, to the hinge, where the leaf's own begins
  for (const y of LOOMS) { K.turn([z0 + i(1.1), y, 0], 'd', [[b + i(0.9), i(0.5)], [-i(3.25), i(0.5)]], 'rubber', 'the wires to its leaf, in a spiral sleeve', 'inside'); K.turn([0, y, b + i(1.4)], 'z', [[z0 + i(1.6), i(0.45)], [z0 + i(1.93), i(0.45)]], 'rubber', 'the wires to its leaf, in a spiral sleeve', 'inside'); }
}
const LOOMS = [5.1, 2.6];

/** the panel's conduits and those of the first fire alarm's devices on B6 (tools/plans/fa_ways.ts) */
function ways(w: World, errors: string[]) {
  const W = WAYS as unknown as { racks: number[][]; runs: { name: string; size: string; lv: string; src: string; pts: number[][]; hang?: number; bare?: boolean; tight?: number }[] };
  for (const r of W.runs) { const tag = r.lv === 'b6' ? 'fa:b6:wire' : `fa:${r.lv}:conduit`; conduitRun(w, r, `${r.src}: ${r.name}`, `${tag}:${r.name.replace(/[^\w-]+/g, '_')}`, tag, { clip: true, hang: r.hang ?? 9, close: true, bare: r.bare }, errors); }
  // the five side by side on trapezes (theirs as the telephone bank's: ASSUMED); in the shaft a channel from its north wall, which the risers are strapped to
  for (const [k, c, wide, a, b, el] of W.racks) { const l = b - a, m = Math.max(1, Math.round(l / 8)); for (let j = 0; j < m; j++) { const s = a + l * (j + 0.5) / m, r = Math.min(3, l * 0.5 / m - 0.3); hangLater(w, { src: `${SRC}: a trapeze under its conduits (ASSUMED)`, tag: 'fa:b2:conduit:hanger', p: k ? [c, yOf(el), s] : [s, yOf(el), c], d: k ? [0, 0, 1] : [1, 0, 0], side: k ? [1, 0, 0] : [0, 0, 1], a: wide, b: i(1.9), from: -r, to: r, only: 'hung' }); } }
  for (const el of [292.6, 294.4]) { const K = new Kit(w, { o: [4.42, yOf(el), 32.79], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, `${SRC}: a channel out of the A.C. pipe shaft's north wall, the risers strapped to it (ASSUMED)`, 'fa:b2:conduit'), t = i(1.9) / 2; K.box(t + 0.004, -i(0.8), 0.02, t + i(1.62), i(0.8), 0.95, 'galv_deck', 'its channel', 'hanger'); K.box(t - i(1), -i(3), 0.002, t + i(2.6), i(3), 0.02, 'galv_deck', 'its plate', 'hanger'); }
}

/** its leaves, its box, its inside; the controls' list for the game (WTCBoard) */
export function buildBigBlue(w: World, errors: string[]): string {
  const B = BIG_BLUE, K = front(w, [B.x + B.W, B.y, B.z], [0, 0, -1], SRC, 'bigblue', 'fa:b2'), T = i(0.12), BASE = i(3), F = i(1.5), GAP = i(0.06), D = -B.D, items: Board['items'] = [], leaves: Door[] = []; K.collide = true;
  // ---- its box: a black plinth set back, sides, back, top, foot; the posts between its five bays behind the leaves' edges
  K.box(i(1), 0, D + i(1), B.W - i(1), BASE, -i(2.5), BLK, 'its plinth', 'base');
  for (const [z0, y0, d0, z1, y1, d1, what] of [[0, BASE, D, T, B.H, -i(1), 'its east side'], [B.W - T, BASE, D, B.W, B.H, -i(1), 'its west side'], [T, BASE, D, B.W - T, B.H, D + T, 'its back'], [T, B.H - T, D + T, B.W - T, B.H, -i(1), 'its top'], [T, BASE, D + T, B.W - T, BASE + T, -i(1), 'its foot']] as [number, number, number, number, number, number, string][]) K.box(z0, y0, d0, z1, y1, d1, BLUE, what, 'box');
  K.collide = false; for (let k = 0; k <= N; k++) { const z = k * LW, a = Math.max(0, z - i(1.05)), b = Math.min(B.W, z + i(1.05)); K.box(a, BASE, -i(1), b, B.H, -i(0.72), BLUE, 'a post between its bays', 'box'); if (k && k < N) K.box(z - T / 2, BASE + T, D + T, z + T / 2, B.H - T, -i(1), BLUE, 'the sheet between two bays', 'box'); }
  for (let k = 0; k < N; k++) for (const [y0, y1] of [[B.H - F, B.H], [BASE, BASE + i(0.5)]]) K.box(k * LW + i(1.05), y0, -i(1), (k + 1) * LW - i(1.05), y1, -i(0.72), BLUE, "its frame over and under a leaf's opening", 'box');
  // ---- the leaves, left to right as one stands before them
  const Y0 = BASE + GAP, Y1 = B.H - i(0.12), W = LW - 2 * GAP;
  LEAVES.forEach((L, n) => {
    inside(K, n * LW, n); const leaf = new World('door'), E = new Kit(leaf, { ...K.f, o: O }, K.src, K.tag), z0 = GAP /* (its own edge; the hinge's pin stands in the gap) */, at = (u: number) => X0 + u * P;
    E.collide = true; E.box(z0, Y0, -i(0.1), z0 + W, Y1, 0, BLUE, 'its leaf', 'leaf'); E.collide = false; for (const [a0, b0, a1, b1] of [[z0, Y0, z0 + i(0.1), Y1], [z0 + W - i(0.1), Y0, z0 + W, Y1], [z0 + i(0.1), Y0, z0 + W - i(0.1), Y0 + i(0.1)], [z0 + i(0.1), Y1 - i(0.1), z0 + W - i(0.1), Y1]]) E.box(a0, b0, -i(0.68), a1, b1, -i(0.1), BLUE, "its leaf's turned edge", 'leaf');
    K.turn([n * LW, 0, 0], 'y', [[Y0, i(0.055)], [Y1, i(0.055)]], BLUE, 'its piano hinge, about the line it turns on', 'hinge'); E.box(z0, Y0, 0, z0 + i(0.62), Y1, i(0.05), BLUE, "its piano hinge's leaf", 'leaf');
    // the words: the leaf's title, its sections, its notices
    const plate = (a: number, b: number, y: number, h: number, t: string, k: number) => { E.box(at(a), y - h / 2, 0, at(b), y + h / 2, i(0.06), BLK, 'an engraved plate', 'plate'); words(E, t, at((a + b) / 2), y, k, (b - a) * P * 0.94, i(0.06), 'sign_cream'); };
    plate(4.95, 11.8, B.H - 4.8 * P, 0.62 * P, L.title, 0.38 * P); for (const g of L.groups) plate(5.4, 11.1, yPlate(g.plate), 0.5 * P, g.name, 0.27 * P);
    for (const q of L.notice ?? []) { const top = q.at[1] < 0 ? yRow(-q.at[1]) : B.H - q.at[1] * P, h = q.at[3] * P, a = at(q.at[0]), wd = q.at[2] * P, m = q.words.length, k = Math.min(h / m * 0.56, (wd - 0.3 * P) / Math.max(...q.words.map(t => textWidth(gorton(t))))); E.box(a, top - h, 0, a + wd, top, i(0.06), BLK, 'an engraved notice', 'plate'); q.words.forEach((t, j) => words(E, t, q.left ? a + 0.14 * P : a + wd / 2, top - h * (j + 0.5) / m, k, wd, i(0.06), 'sign_cream', 'text', q.left)); }
    const tag = (z: number, y: number, hw: number, hh: number) => E.box(z - hw, y - hh, 0, z + hw, y + hh, i(0.06), CREAM, 'a blank tag', 'plate'); for (const [r, a, b] of L.tags ?? []) tag((zOf(a) + zOf(b)) / 2, yRow(r), (b - a + 0.9) * P / 2, 0.13 * P);
    // the controls
    for (const g of L.groups) for (const [r, s, names] of g.rows) { let k = 0; [...s].forEach((c, col) => {
      if (c === '.') return; const z = zOf(col + 1), y = yRow(r); if (c === 't') { tag(z, y, 0.43 * P, 0.22 * P); return; }
      const unit = names?.[k++] ?? '', live = LIVE.test(unit), colour = c === 'c' || c === 'K' ? 'w' : c.toLowerCase() as keyof typeof MEANING, M = MEANING[colour], on = live && colour === 'g' || c === c.toLowerCase() && c !== 'c', burns = M.burns[on ? 1 : 0];
      E.box(z - 0.455 * P, y - 0.462 * P, 0, z + 0.455 * P, y + 0.462 * P, BEZEL, CHROME, "a control's housing, silver, proud of the face", 'control'); E.box(z - 0.417 * P, y - 0.435 * P, BEZEL, z + 0.417 * P, y + 0.435 * P, SEAT, BLK, 'the black between its caps', 'control'); E.box(z - 0.4 * P, y - 0.4 * P, -i(1.9), z + 0.4 * P, y + 0.4 * P, -i(0.1), BLK, "a control's switch and lamps, behind the leaf", 'control');
      (Object.entries(PARTS) as [Role, readonly [number, number]][]).forEach(([role, [v, h]], j) => { const t = [M.says[0], '', M.says[1]][j]; lens(E, z, y + v, h, (burns[j] > 0 ? M.lit : M.dark)[j], `${M.push && j !== 1 ? `the ${t} button` : `a light${M.what ? `: ${M.what}` : ' of'}`}${M.push && j !== 1 && unit ? ' of' : ''} ${unit || 'a unit not known'}`.replace(/ button a unit not known$/, ' button'), 'ctl'); engrave(E, t, z, y + v, 'ctl'); });
      if (unit) engrave(E, unit, z, y + PARTS.status[0], 'text'); items.push({ leaf: n, kind: KINDS.indexOf(colour), at: E.at(z, y, 0), on, unit: live ? unit : '', name: unit, where: g.name.startsWith('1 ') || g.name.includes('WTC') || g.name.startsWith('SUB') ? g.name : `${L.title} ${g.name}`, purges: [] }); }); }
    // the smoke purge key switches and the blank plate at the right
    for (const g of L.groups) if (g.keys) { const [r, m, which] = g.keys, y = yRow(r), c0 = 16 - m; plate(c0 - 1 + 0.05 - (c0 > 13 ? 0.9 : 0), 15.9, y + 0.72 * P, 0.34 * P, 'SMOKE PURGE', 0.2 * P);
      for (let k = 0; k <= m; k++) { const z = zOf(c0 + k); E.box(z - 0.43 * P, y - 0.43 * P, 0, z + 0.43 * P, y + 0.43 * P, i(0.06), CREAM, k < m ? "a key switch's plate" : 'a blank plate', 'plate'); if (k === m) break;
        E.turn([z, y, 0], 'd', [[i(0.06), 0.27 * P], [i(0.14), 0.27 * P], [i(0.18), 0.24 * P]], CHROME, "its key switch's ring", 'ring'); E.turn([z, y, 0], 'd', [[-i(1.6), 0.24 * P], [-i(0.1), 0.24 * P]], CHROME, "its key switch's body, behind the leaf", 'control'); cylinder(E, z, y, 'ctl'); light(E, z, y + LIGHT, 'ctl');
        const q = which[k] ?? ''; items.push({ leaf: n, kind: -1, at: E.at(z, y, 0), on: false, unit: '', name: q, where: g.name.includes('WTC') || g.name.startsWith('SUB') ? g.name : `${L.title} ${g.name}`, purges: purged(q, g.name, L.title.startsWith('2')) }); } }
    // its handle: a long plate, a lever, a lock under it
    { const z = at(17.25), y = yRow(11.5); E.box(z - 0.42 * P, y - 1.9 * P, 0, z + 0.42 * P, y + 1.9 * P, i(0.12), CHROME, "its handle's plate", 'handle'); E.turn([z, y + 1.1 * P, 0], 'd', [[i(0.12), i(0.42)], [i(1.1), i(0.36)], [i(1.25), i(0.3)]], CHROME, "its handle's neck", 'handle'); E.prism([z, y + 1.1 * P, 0], [1, 0, 0], UP, [0, 0, 1], [[-i(0.34), i(0.4)], [-i(0.26), -3 * P + i(0.2)], [-i(0.12), -3 * P], [i(0.12), -3 * P], [i(0.26), -3 * P + i(0.2)], [i(0.34), i(0.4)]], i(1.05), i(1.42), CHROME, 'its lever handle', 'handle');
      E.turn([z, y + 1.55 * P, 0], 'd', [[i(0.12), i(0.3)], [i(0.2), i(0.27)]], 'brass', "its lock's cylinder", 'handle'); E.box(z - i(0.03), y + 1.55 * P - i(0.16), i(0.2), z + i(0.03), y + 1.55 * P + i(0.16), i(0.26), 'black_paint', 'its keyway', 'handle'); E.box(z - i(1.2), y + i(0.9), -i(0.6), z + i(1.1), y + i(1.9), -i(0.35), CHROME, "its latch", 'handle'); }
    // behind it: a wire duct down the hinge's side, the wires row by row, the loom to the box
    { const M = (a: number, b0: number, c: number, b1: number) => E.box(a, b0, -i(3.2), c, b1, -i(2), 'conduit_paint', "a wire duct on the leaf's back", 'control'); M(z0 + i(0.9), yRow(22) - P, z0 + i(2.1), yRow(0) + P); const R = new Set(L.groups.flatMap(g => g.rows.map(q => q[0]))); for (const r of R) { const s = L.groups.flatMap(g => g.rows).filter(q => q[0] === r).map(q => q[1].length); E.turn([0, yRow(r), -i(2.25)], 'z', [[z0 + i(2.1), i(0.22)], [zOf(Math.max(...s)) + 0.3 * P, i(0.22)]], 'rubber', 'the wires of a row of controls, laced', 'control'); }
      for (const y of LOOMS) E.turn([0, y, -i(2.7)], 'z', [[i(0.5), i(0.5)], [z0 + i(1), i(0.5)]], 'rubber', 'the wires to its leaf, in a spiral sleeve', 'control'); }
    const p = K.at(n * LW, 0, 0), m = mover(w, leaf, open => ({ p, yaw: -open * Math.PI * 0.54 })), door: Door = { leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: -1, open: 0, target: 0, label: `panel door, "Big Blue", ${L.title}`, locked: '', reach: W, movers: [m], parts: m.parts }; w.doors.push(door); leaves.push(door);
  });
  // ---- what each bay's lamps and wires hang on: a wireway along the top, through all five
  for (let k = 0; k < N; k++) K.box(k ? k * LW + T / 2 + 0.002 : i(2), B.H - i(5.2), D + i(1.2), k < N - 1 ? (k + 1) * LW - T / 2 - 0.002 : B.W - i(2), B.H - i(2.2), D + i(4.2), 'panel_grey', 'a wireway through its five bays', 'inside');
  w.boards.push({ name: 'Big Blue', feed: 'BIG-BLUE', tag: K.tag, right: K.dir(1, 0, 0), out: K.dir(0, 0, 1), up: UPTO, leaves, kinds: KINDS.map(c => { const M = MEANING[c]; return { what: M.what, push: M.push, shows: M.shows, looks: M.game, burns: M.burns, states: M.states }; }), items, parts: parts(K) }); feed(w, 'BIG-BLUE', 'RPCSL1A-8');
  ways(w, errors); const u = items.filter(q => q.kind >= 0), push = u.filter(q => MEANING[KINDS[q.kind]].push).length;
  return `"Big Blue": ${push} remote controls and ${u.length - push} indicators (${u.filter(q => q.name).length} by their units' names, ${u.filter(q => q.unit).length} of them B6's, at work), ${items.length - u.length} purge keys, five leaves`;
}
