// TOWER A, B2: "Big Blue" (v2.22.5), the remote central control panel of the smoke detection in the electrical shop.
//   WTC-499.18 E-1 (1990): "Remote Central Control Panel (CXL)", drawn between B-1 and B-2, its 1 1/2" conduit "in A.C. pipe shaft".  The user: "in the north half at the electrical shop".
//   Place, length, depth: the lease plan of B2 of about 2001, "CONTROL PANEL", by column 507, a foot off the core's north wall, just east of the door to the pit of 22 and 23 (the plan's scale off a photograph: 9'-2" x 1'-6"; 1'-10" east of the scaled place, clear of that door).
//   Its face: B. Levin's tour of January 3, 1996 (film): five leaves with lever handles, split lamps (green, white or blue over red), engraved labels, "SMOKE PURGE" key switches, two notices.
//   READ there: the words written below.  Words that cannot be read are left off their plates; the leaf at the west end has none that can.  ASSUMED: the height, the leaves' 22", the lamps' pitch (scaled off the film), group 41 and 108's names (the mechanical floors), the first tower's side like the second's,
//   what stands under the edge of a picture.  The terminal, the printer and the modem of E-1 are on no picture: not built.
import type { World } from '../world/world';
import { yOf } from '../core/units';
import { plug } from '../gen/hardware';
import { feed, front, handle, text } from './b6_elec';

const i = (v: number) => v / 12, C = 103.583, SRC = `"Big Blue", the central control panel of the smoke detection (WTC-499.18 E-1; the lease plan of B2; B. Levin's film, 1996)`, LEAF = 22, H = 84, BASE = 3, DEEP = 18, BLUE = 'panel_blue', BLK = 'breaker', CHROME = 'satin_chrome';
/** its west end (E 52'-9"), its face (N 149'-3"), its floor */
export const BIG_BLUE = { x: C - 52.75, z: C - 149.25, y: yOf(284), W: i(5 * LEAF), H: i(H), D: i(DEEP) };
/** a lamp: g green, G green and dark, w white, c white and dark, b blue (dark), t a blank plate; under each its red half; `.` a space */
const TOP: Record<string, string> = { g: 'lamp_green', G: 'lens_green', w: 'lamp_white', c: 'lens_milk', b: 'lens_blue', t: 'casing_cream' };
const P = 0.935, ROW = 1.5, LH = 0.8;      // (a lamp's pitch, a row's, a lamp's height, inches)
/** what a leaf bears: rows of lamps [x of the first, y of the row's middle, lamps], plates [x middle, y, width, height, words], key switches [x of the first, y, how many, words over them] */
interface Leaf { rows: [number, number, string][]; plates: [number, number, number, number, string[]][]; keys: [number, number, number, string][] }
const Y = 62, y = (n: number) => Y - n * ROW, L0 = 1.2;
const purge: string = 'SMOKE PURGE', fans = ['RUN LOBBY FANS', '24 HRS A DAY', 'WINTER MODE', 'WHEN OUTSIDE AIR', 'TEMPERATURE IS', 'BELOW 40°F'];
/** the tower's upper mechanical floors, three groups alike */
const tower = (n: string): Leaf => { const L: Leaf = { rows: [], plates: [[8.6, Y + 5.75, 7.6, 1.15, [n]]], keys: [] };
  ['41 MECH ROOM', '75 MECH ROOM', '108 MECH ROOM'].forEach((name, k) => { const a = k * 9.55; L.plates.push([8.6, y(a) + 2.25, 6.4, 0.72, [name]]);
    const R = [['gggggggggggg', 'gggggggggggggg', 'wwwwwwwwwwwwww', 'bbbbbbbbb.bbb', 'gggggggg', 'GgGgGgGG', 'wcwcwcc'], ['gggggggggggg', 'ggggggggggggggg', 'wwwwwwwwwwwwwww', 'bbbbbbbbbbbbbb', 'ggggggg', 'GgGgGG', 'wcwcw'], ['ggggggggggg', 'gggggggggggggg', 'wwwwwwwwwwwwwww', 'bbbbbbbbbbbbbbb', 'gggggggg', 'GgGgGg', 'wcwcwc']][k];
    R.forEach((s, j) => L.rows.push([L0, y(a + j), s])); L.keys.push([14.1 - (k === 2 ? 1 : 0), y(a + 6) + 0.2, 5, purge]); });
  return L; };
/** the tower's 7th floor, its lobby and its subgrade */
const low = (n: string, sub: string, first: boolean): Leaf => ({
  rows: [[L0, y(0), first ? 'ggggggggggggg' : 'gggggggggggg'], [L0, y(1), 'gggggggggggggg'], [L0, y(2), first ? 'wwwwwwwwwwwwww' : 'wwwwwwwwwwwww'], [L0, y(3), first ? 'bbbbbbbbbccwc' : 'bbbbbbbbbcccc'], ...(first ? [[L0, y(4), 'ggggggg'], [L0, y(5), 'GgG'], [L0, y(6), 'cwc']] : [[L0, y(4), 'gGg'], [L0 + 7 * P, y(4), 'ggggggg'], [L0, y(5), 'wwc']]) as [number, number, string][],
    [L0, y(8.4), 'ggggggg'], [L0, y(9.6), 'gw'], [L0 + 3.2 * P, y(9.6), 'gwtgtgw'], [L0 + 11 * P, y(9.6), 'gw'], [L0 + 14 * P, y(8.9), 'gw'], [L0 + 14 * P, y(10.1), 'gw'], [L0, y(10.8), 'gG'], [L0 + 3.2 * P, y(10.8), 'gggGgg'], [L0 + 10.4 * P, y(10.8), 'gGg'],
    [L0, y(13.4), 'Gg'], [L0, y(14.6), 'GgGgGg'], [L0, y(15.8), 'gGGG'], [L0, y(17), 'wc'], [L0, y(19.4), 'gg.g.gG'], [L0 + 7.8 * P, y(19.1), 'g']],
  plates: [[9.4, Y + 5.75, 9.4, 1.15, [n]], [9.2, Y + 2.35, 8, 0.78, [`${n[0]} WTC 7 MECH ROOM`]], [18.7, Y + 3.1, 5.4, 4.9, fans], [8.9, y(7.3), 6, 0.72, []], [9.6, y(12.2), 6.2, 0.72, [sub]]],
  keys: [[13.6, y(first ? 6.4 : 5.4), 4, ''], [13.6, y(19.6), 3, '']] });
const west: Leaf = {
  rows: [[L0, y(0), 'gggggggg'], [L0 + 10 * P, y(0), 'ggwwgg'], [L0, y(1), 'ggggggggggggggg'], [L0, y(2), 'wwwwwwwwwwwwww'], [L0, y(3.2), 'GGGGGGGGGGGGGG'], [L0, y(4.4), 'ggwwwg'], [L0, y(6.6), 'gggg'], [L0 + 6.6 * P, y(6.6), 'ggggggggGG'], [L0, y(7.7), 'ggGGG'], [L0 + 10.2 * P, y(7.9), 'ggGGG'], [L0, y(8.8), 'gww'], [L0 + 5 * P, y(8.9), 'ww'], [L0 + 9.2 * P, y(9), 'wwc'], [L0, y(10), 'gggggg'], [L0 + 9.2 * P, y(10.4), 'gggggggg'], [L0, y(11.1), 'GggGGGGG'],
    [L0, y(13.4), 'gggggg'], [L0, y(14.4), 'gggggg'], [L0 + 7.4 * P, y(14.4), 'ggg'], [L0 + 10.8 * P, y(14.6), 'GGGg'], [L0, y(15.5), 'wwgwwc'], [L0 + 9.4 * P, y(15.7), 'wwc'], [L0, y(16.5), 'gggggggggggg'], [L0, y(17.6), 'gggwwg'], [L0 + 9.4 * P, y(17.6), 'ggg'], [L0, y(20), 'gggggg'], [L0, y(21), 'ggggg'], [L0 + 6 * P, y(21), 'gggg'], [L0, y(22), 'wcw'], [L0 + 5.4 * P, y(22), 'wc'], [L0, y(23), 'gGgg'], [L0 + 5.4 * P, y(23), 'gG']],
  plates: [[8.6, Y + 5.75, 7.6, 1.15, []], [8.6, Y + 2.35, 6.4, 0.72, []], [7.6, y(5.55), 5.4, 0.68, []], [8.4, y(12.3), 5.4, 0.72, []], [8.4, y(18.8), 5.4, 0.72, []], [9.6, y(7.9), 1.9, 1.7, []]],
  keys: [[16.6, y(4.8), 3, ''], [16.2, y(12), 4, ''], [14, y(19.2), 4, ''], [14, y(23), 4, '']] };
const LEAVES: Leaf[] = [tower('1 WTC'), low('1 WTC & SUBGRADE NORTH', 'SUBGRADE NORTH B1 THRU B6', true), tower('2 WTC'), low('2 WTC & SUBGRADE SOUTH', 'SUBGRADE SOUTH B1 THRU B6', false), west];
export function buildBigBlue(w: World): string {
  // (seen from the north: z to the reader's right, west)
  const B = BIG_BLUE, K = front(w, [B.x + B.W, B.y, B.z], [0, 0, -1], SRC, 'bigblue', 'fa:b2'), W = 5 * LEAF, box = (a: number, b: number, c: number, d: number, e: number, f: number, m: string, what: string, tag: string) => K.box(i(a), i(b), i(c), i(d), i(e), i(f), m, what, tag);
  K.collide = true; box(0.6, 0, -DEEP + 0.6, W - 0.6, BASE, -1.4, BLK, 'its base, set back', 'base'); box(0, BASE, -DEEP, W, H, -0.75, BLUE, 'its body', 'body'); K.collide = false;
  const cap = (z: number, yy: number, r: number, d: number) => K.turn([i(z), i(yy), i(d)], 'd', [[0, i(r)], [i(0.05), i(r)], [i(0.09), i(r * 0.8)]], CHROME, "a plate's screw", 'plate');
  let lamps = 0, keys = 0;
  LEAVES.forEach((L, n) => {
    const x0 = n * LEAF, F = 0;
    box(x0 + 0.14, BASE + 0.25, -0.75, x0 + LEAF - 0.14, H - 0.25, F, BLUE, 'a leaf', 'leaf'); for (const v of [12, 44, 76]) K.turn([i(x0), i(v), i(-0.12)], 'y', [[-i(1.5), i(0.135)], [i(1.5), i(0.135)]], CHROME, "a leaf's hinge", 'hinge');
    for (const [x, yy, s] of L.rows) { let k = 0; while (k < s.length) { if (s[k] === '.') { k++; continue; } let e = k; while (e < s.length && s[e] !== '.') e++; const a = x0 + x + k * P, b = x0 + x + e * P;
      box(a - 0.05, yy - LH / 2 - 0.05, F, b, yy + LH / 2 + 0.05, F + 0.1, BLK, "a row of lamps' frame, black", 'frame'); box(b, yy - LH / 2 - 0.05, F, b + 0.07, yy + LH / 2 + 0.05, F + 0.26, CHROME, "a row of lamps' end", 'frame');
      for (let j = k; j < e; j++) { const p = x0 + x + j * P, m = s[j]; lamps++; if (m === 't') { box(p, yy - LH / 2, F + 0.1, p + P - 0.05, yy + LH / 2, F + 0.24, TOP.t, 'a blank in the row', 'lamp'); continue; } box(p, yy - LH / 2 + 0.33, F + 0.1, p + P - 0.05, yy + LH / 2, F + 0.24, TOP[m], `a lamp's upper half, ${m === 'g' ? 'green, lit' : m === 'G' ? 'green, dark' : m === 'w' ? 'white, lit' : m === 'b' ? 'blue, dark' : 'white, dark'}`, 'lamp'); box(p, yy - LH / 2, F + 0.1, p + P - 0.05, yy - LH / 2 + 0.31, F + 0.24, 'sign_red', "a lamp's lower half, red, dark", 'lamp'); }
      k = e; } }
    for (const [x, yy, pw, ph, words] of L.plates) { const z = x0 + x; box(z - pw / 2, yy - ph / 2, F, z + pw / 2, yy + ph / 2, F + 0.07, BLK, words.length ? `an engraved plate: ${words.join(' ')}` : 'an engraved plate (its words cannot be read in the film)', 'plate'); const lh = words.length > 1 ? 0.42 : ph * 0.58; words.forEach((t, j) => text(K, t, i(z), i(yy + ((words.length - 1) / 2 - j) * 0.76 - lh / 2), i(lh), i(pw - 0.7), i(F + 0.07))); }
    for (const [x, yy, q, words] of L.keys) { const p = 1.12, a = x0 + x; const m = q === 5 ? 'brass' : 'casing_cream';
      if (q === 5 || words) { box(a + 0.5, yy + 0.72, F, a + 0.5 + 4.6, yy + 1.24, F + 0.07, BLK, `an engraved plate: ${words}`, 'plate'); text(K, words, i(a + 2.8), i(yy + 0.84), i(0.28), i(4.2), i(F + 0.07)); } else box(a + 0.4, yy + 0.72, F, a + p * q - 0.1, yy + 1.2, F + 0.07, BLK, 'an engraved plate (its words cannot be read in the film)', 'plate');
      for (let k = 0; k <= q; k++) { const z = a + k * p; if (z + p > x0 + LEAF - 0.3) break; box(z, yy - 0.56, F, z + p - 0.05, yy + 0.56, F + 0.16, m, k < q ? "a key switch's plate" : 'a blank beside the key switches', 'keys'); if (k === q) { cap(z + p / 2, yy + 0.4, 0.07, F + 0.16); cap(z + p / 2, yy - 0.4, 0.07, F + 0.16); continue; } keys++;
        K.turn([i(z + p / 2 - 0.03), i(yy), i(F + 0.16)], 'd', [[0, i(0.36)], [i(0.14), i(0.36)], [i(0.2), i(0.3)]], CHROME, "a key switch's ring", 'keys'); box(z + p / 2 + 0.38, yy - 0.05, F + 0.16, z + p - 0.07, yy + 0.05, F + 0.18, 'enamel', "a key switch's mark", 'keys');
        handle(w, K, i(z + p / 2 - 0.03), i(yy), i(F + 0.36), T => { T.turn([0, 0, 0], 'd', [[-i(0.02), i(0.24)], [i(0.07), i(0.24)]], CHROME, "a key switch's cylinder", 'keys'); plug(T, 0, 0, i(0.07), 1, 0.15, 0.03, 'brass', "a key switch's cylinder", 'keys'); }, 'd', 0.25, words ? `the smoke purge, ${n < 2 ? '1' : '2'} WTC, key switch ${k + 1}` : `a key switch of the control panel`, `CXL-${n + 1}-${keys}`, 'switch', true, 'FA'); feed(w, `PURGE-${n + 1}-${keys}`, `CXL-${n + 1}-${keys}`);   // (the fans it speaks to stand on floors not built yet)
        box(z + 0.3, yy - 1.2, F, z + 0.76, yy - 0.74, F + 0.06, BLK, "a key switch's little plate", 'plate'); } }
    // its lever handle: a cylinder over a lever that hangs, at the leaf's west side
    const hz = x0 + LEAF - 1.7, hy = n === 4 ? 40.4 : 42.6; box(hz - 0.55, hy - 1.7, F, hz + 0.55, hy + 1.9, F + 0.18, CHROME, "a leaf's handle, its plate", 'handle'); K.turn([i(hz), i(hy + 0.9), i(F + 0.18)], 'd', [[0, i(0.42)], [i(0.5), i(0.42)], [i(0.6), i(0.36)]], CHROME, "a leaf's handle, its lock", 'handle'); plug(K, i(hz), i(hy + 0.9), i(F + 0.78), 1, 0.2, 0.063, 'brass', "a leaf's lock", 'handle');
    K.turn([i(hz), i(hy - 0.5), i(F + 0.18)], 'd', [[0, i(0.36)], [i(0.75), i(0.36)]], CHROME, "a leaf's handle, its shaft", 'handle'); K.prism([i(hz), i(hy - 0.5), i(F + 0.93)], [1, 0, 0], [0, 1, 0], [0, 0, 1], [[-i(0.46), i(0.45)], [-i(0.3), -i(4.6)], [i(0.3), -i(4.6)], [i(0.46), i(0.45)]], 0, i(0.34), CHROME, "a leaf's lever handle", 'handle');
  });
  // the lifting eyes on its top, the angle that ties it
  for (const z of [3, W / 2, W - 3]) for (const d of [-3, -DEEP + 3]) { K.turn([i(z), i(H), i(d)], 'y', [[0, i(0.75)], [i(0.25), i(0.75)]], 'steel', 'a lifting eye, its foot', 'eye'); K.turn([i(z), i(H + 1.15), i(d)], 'z', [[-i(0.2), i(0.9)], [i(0.2), i(0.9)]], 'steel', 'a lifting eye', 'eye'); }
  return `"Big Blue": ${lamps} lamps, ${keys} key switches on five leaves`;
}

