// TOWER A: B2's electrical work (v2.22.5).  E-A-6 rev 1 (12-18-67), its marks after E-A-1; the lights of the rooms and of corridors no. 3 - 5 after T-A-A-284 rev 15; closet C after E-A-86 rev 1 ("typical plan, sub-level #1"), its panels after
//   E-A-115 rev 1; places: tools/plans/b2_elec_place.ts; the conduits' ways: b2_wires.ts (over the lights), b2_floor.py (in the slab).  The lights, devices and their conduits are drawn by level_elec.ts, as B4's and B3's.
import { buildPrimaryFeeders } from './primary_feeders';
import D from '../../data/tower_a/b2_elec.json';
import N from '../../data/tower_a/b2_wires.json';
import SLAB from '../../data/tower_a/b2_floor.json';
import P6 from '../../data/tower_a/b6_power.json';
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import { hangLater } from '../gen/mep';
import { Kit } from '../gen/kit';
import type { World } from '../world/world';
import { conduitRun, feed, front, graved, handle, lever, panel, stand, text, type Circuit } from './b6_elec';
import { buildBigBlue } from './big_blue';
import { breakGlass } from './break_glass';
import { at, levelElec, speaker, type ElecData, type WireData } from './level_elec';

const IN = 1 / 12, i = (v: number) => v * IN, C = 103.583, E6 = 'E-A-6 rev 1', LAY = 'elec:b2', FROM = 285.2, TOP = 295.2, CHROME = 'satin_chrome';
/** a plan's point: E, N (ft), El -> x, El, z */
const P = (e: number, n: number, el: number): number[] => [C - e, el, C - n];

// ---------------------------------------------------------------- the telephone company's empty conduits, "run hard to underside of steel": side by side on trapezes
const OD: Record<string, number> = { '3': 3.5, '4': 4.5 }, T8 = Math.tan(Math.PI / 8);
function banks(w: World, errors: string[]): number {
  let n = 0; const Y = 291.94, tag = `${LAY}:bank`;
  const run = (name: string, size: string, pts: number[][], src: string, bend?: number) => { conduitRun(w, { name, size, pts }, src, `${tag}:${name.replace(/[^\w-]+/g, '_')}`, tag, { clip: false, close: true, bare: true, r: bend }, errors); n++; };
  /** the bushing on a conduit's end and the cap in it: p, the way out of it */
  const cap = (p: number[], d: V3, size: string, src: string) => { const r = i(OD[size] / 2), K = new Kit(w, { o: at(p), z: d[1] ? [1, 0, 0] : [d[2], 0, -d[0]], y: d[1] ? [0, 0, 1] : [0, 1, 0], d }, src, `${tag}:cap`); K.turn([0, 0, 0], 'd', [[0, r * 1.09], [i(0.95), r * 1.09], [i(1.1), r * 1.02]], 'conduit_paint', 'its bushing', 'cap'); K.turn([0, 0, i(1.1)], 'd', [[0, r * 0.93], [i(0.12), r * 0.9]], 'galv_deck', 'its cap', 'cap'); };
  /** trapezes under a straight stretch of conduits side by side: along k (0: east and west, 2: north and south), their middle c, how wide, from a to b */
  const hang = (k: 0 | 2, c: number, wide: number, a: number, b: number, el: number, size: string, src: string) => { const l = Math.abs(b - a), m = Math.max(1, Math.round(l / 9)); for (let j = 0; j < m; j++) { const s = Math.min(a, b) + l * (j + 0.5) / m, r = Math.min(3, l * 0.5 / m - 0.3); hangLater(w, { src: `${src}: a trapeze under them (ASSUMED)`, tag: `${tag}:hanger`, p: at(k ? [c, el, s] : [s, el, c]), d: k ? [0, 0, 1] : [1, 0, 0], side: k ? [1, 0, 0] : [0, 0, 1], a: wide, b: i(OD[size]), from: -r, to: r, only: 'hung' }); } };
  { // ---- ten 4" from the west wall by columns 451 - 454 to the slab's opening by column 501, and up
    const src = `${E6}: '10-4" empty telephone conduits up to 7th fl. (run hard to underside of steel)'`, S = 0.4375, N0 = 140.49;
    for (let k = 0; k < 10; k++) { const nn = N0 - S * k, e = k % 2 ? 171.71 : 172.5; run(`telephone conduit ${k + 1} to the 7th floor, west`, '4', [P(205.8, nn, Y), P(e, nn, Y), P(e, nn, TOP)], src); }
    hang(0, C - (N0 - S * 4.5), S * 9 + i(4.5), C - 204.8, C - 175.6, Y, '4', src); }
  { // ---- ten 4" and three 3" from the west wall by column 442 through the structural shop, over corridors no. 3 and 4, to the telephone splice room; the three to telephone closet S.E.
    const src = `${E6}: '10-4" & 3-3" empty telephone conduits (run hard to underside of steel)'`, D3 = 291.57;   // (v2.22.11: between the way's ceiling and the standpipe across it)
   
    const L = Array.from({ length: 13 }, (_, k) => { const a = k < 5, s = k < 10 ? 0.45 * k : 4.05 + 0.4 * (k - 9), to = a ? 94.95 - 0.45 * k : 89.70 - (s - 2.25); return { k, from: 101.3 - s, to, bend: (a ? 191.0 : 194.6) + T8 * (a ? s : s - 2.25), four: k < 10 }; });
    for (const { k, from, to, bend, four } of L) {
      const e2 = bend - (from - to), head = [P(205.8, from, Y), P(bend, from, Y), P(e2, to, Y)];
      if (four) { const e = 28.75 + 0.42 * k; run(`telephone conduit ${k + 1} to the splice room`, '4', [...head, P(e, to, Y), P(e, 79.04, Y)], src); cap(P(e, 79.04, Y), [0, 0, 1], '4', `${E6}: 'bush & cap 6" inside tel. splice rm.'`); }
      else { const j = k - 10, e = 103 + 0.35 * j, nn = 67.35 - 0.35 * j, x = 94.05 + 0.35 * j, dd = Y - D3;   // (down under the standpipe by column 1005, then along the A.C. and pipe shaft's south wall: the sheet draws them as one line right there)
        run(`telephone conduit ${j + 1} to telephone closet S.E.`, '3', [...head, P(e, to, Y), P(e, 84.6, Y), P(e, 84.6 - dd, D3), P(e, nn, D3), P(x, nn, D3), P(x, 64.58, D3)], src, 2.4); cap(P(x, 64.58, D3), [0, 0, 1], '3', `${E6}: 'bush & cap 6" inside tel. cl.'`); }
    }
    const mid = (a: number, b: number, f: 'from' | 'to') => C - (L[a][f] + L[b][f]) / 2, wide = (a: number, b: number, f: 'from' | 'to') => Math.abs(L[a][f] - L[b][f]) + i(4.5);
    hang(0, mid(0, 12, 'from'), wide(0, 12, 'from'), C - 204.8, C - 197.6, Y, '4', src);
    for (const [a, b] of [[0, 4], [5, 12]]) { hang(0, mid(a, b, 'to'), wide(a, b, 'to'), C - 182.0, C - 105.6, Y, '4', src); }
    hang(0, mid(0, 4, 'to'), wide(0, 4, 'to'), C - 103, C - 32.5, Y, '4', src); hang(0, mid(5, 9, 'to'), wide(5, 9, 'to'), C - 103, C - 34.8, Y, '4', src); hang(2, C - (28.75 + 0.42 * 4.5), 0.42 * 9 + i(4.5), C - 85.8, C - 80.4, Y, '4', src);
    for (const e of [103, 103.35, 103.7]) for (const n of [81.2, 76, 70.8]) hangLater(w, { src: `${src}: a clevis hanger (ASSUMED)`, tag: `${tag}:hanger`, p: at([C - e, D3, C - n]), d: [0, 0, 1], side: [1, 0, 0], a: i(3.5), b: i(3.5), pipe: i(1.75), from: -0.6, to: 0.6, only: 'hung' }); }
  { // ---- one 3" from the west wall over corridor no. 2's ceiling, along its north side, into telephone closet N.W.
    const src = `${E6}: '1-3" empty telephone conduit' to telephone closet N.W.`, n2 = 152.43, z = 291.8, e = 112.5;
    run('telephone conduit to telephone closet N.W.', '3', [P(205.8, n2, z), P(128.2, n2, z), P(127.2, n2, 292.09) /* (over the leader by column 502) */, P(125.8, n2, 292.09), P(124.8, n2, z), P(e, n2, z), P(e, 148.9, z), P(e, 148.1, 292.05) /* (over the sprinklers' main) */, P(e, 145.95, 292.05) /* (3" inside: a beam of B1 stands right behind) */], src, 2.4);
    cap(P(e, 145.72, z), [0, 0, 1], '3', `${E6}: 'bush & cap 6" inside tel. cl.'`); hang(0, C - n2, i(3.5), C - 204.8, C - 129, z, '3', src); hang(0, C - n2, i(3.5), C - 124, C - 113.2, z, '3', src); hang(2, C - e, i(3.5), C - 151.9, C - 149.2, z, '3', src); }
  { // ---- ten 4" more from the splice room up
    const src = `${E6}: '10-4" empty telephone conduits up to 7th fl.  Bush & cap 6" below underside of 294' slab.'`;
    for (let k = 0; k < 10; k++) { const p = P(k % 2 ? 34.72 : 35.35, k < 3 ? 75.55 - 0.5 * k : 72.62 - 0.53 * (k - 3) /* (a beam between them) */, 293.12); run(`telephone conduit ${k + 1} from the splice room to the 7th floor`, '4', [p, [p[0], TOP, p[2]]], src); cap(p, [0, -1, 0], '4', src); } }
  return n;
}

// ---------------------------------------------------------------- the lamps, their switches and breakers
const W = D.wall as { kind: string; at: number[]; circuit: string; what: string }[], NEAR = [...W.filter(q => q.kind === 'lamp'), ...(D.ceil as { at: number[]; what: string }[])];
/** the lamps by the switch they hang on */
const LAMPS = (circuit: string, x: number, z: number): string => {
  const n = C - z, c = circuit.replace('ERPCSL2A-', 'E').replace('LPCSL1A-', 'L').replace('RPCSL1A-', 'R'), q = NEAR.find(v => Math.hypot(v.at[0] - x, v.at[2] - z) < 0.05);
  if (q) { const m = /pit of elevators (\d+) and (\d+)$/.exec(q.what); return m ? `B2-PIT-${m[1]}-${m[2]}` : /plenum/.test(q.what) ? 'B2-PLENUM' : `B2-${q.what.replace(/^the lampholder of (the )?/, '').replace(/[^\w]+/g, '-')}`; }
  if (c === 'L1' && Math.hypot(C - x - 133.4, n - 57.7) < 3) return 'B2-corridor-e';   // (v2.22.11, the user: "a couple of correctly spaced fixtures" that stay on: corridor no. 5's middle one; the others: b2_ceiling.ts)
  return c === 'L1' ? (n > 175 ? 'B2-PUMP-ROOM' : 'B2-corridor') : c === 'L12' ? 'B2-toilets' : c === 'E7' ? (n > 180 ? 'B2-PUMP-ROOM-E' : 'B2-STORAGE-E') : c === 'E9' ? 'B2-SOUTH-E' : `B2-${c}`;
};
const which = (s: string) => { const n = W.findIndex(q => /^(switch|pilot|swrec|key)/.test(q.kind) && q.what === s); if (n < 0) throw new Error(`B2: no switch for ${s}`); return n; };
const PITS: [string, number][] = [['12 and 13', 13], ['14 and 15', 13], ['18 and 19', 12], ['20 and 21', 12], ['22 and 23', 12], ['10 and 11', 11], ['8 and 9', 11], ['3 and 4', 10], ['1 and 2', 14]];
/** what each switch breaks: [the lamps, the pole of its own id, its breaker] */
const BREAKS: Record<number, [string, string, string][]> = Object.fromEntries(([
  ["the storage's lights", ['B2-L3', '', 'LPCSL1A-3']], ["the telephone equipment room's lights", ['B2-L2', '', 'LPCSL1A-2']], ["the structural shop's lights", ['B2-L5', 'a', 'LPCSL1A-5'], ['B2-L18', 'b', 'LPCSL1A-18']], ['the lights of the offices beside the structural shop', ['B2-L7', '', 'LPCSL1A-7']],
  ["the electrical shop's lights", ['B2-L4', '', 'LPCSL1A-4']], ["the lights of the electrical shop's offices", ['B2-L6', '', 'LPCSL1A-6']], ["the pump room's lights", ['B2-PUMP-ROOM', '', 'LPCSL1A-1']], ["the pump room's emergency light", ['B2-PUMP-ROOM-E', '', 'ERPCSL2A-7']],
  ['the lights of the east hall, north', ['B2-L8', '', 'LPCSL1A-8']], ['the lights of the east hall, middle', ['B2-L10', '', 'LPCSL1A-10']], ['the lights of the east hall, south', ['B2-L17', '', 'LPCSL1A-17']], ["the janitors' office's and the lockers' lights", ['B2-L9', '', 'LPCSL1A-9']],
  ["the lunch room's lights", ['B2-L11', '', 'LPCSL1A-11']], ["the operators' lockers' lights", ['B2-L13', '', 'LPCSL1A-13']], ["the maintenance offices' lights", ['B2-L15', '', 'LPCSL1A-15']], ["the mechanical shop's lights, west", ['B2-L14', '', 'LPCSL1A-14']], ["the mechanical shop's lights, east", ['B2-L16', '', 'LPCSL1A-16']],
  ["the corridors' lights, by key", ['B2-corridor', '', 'LPCSL1A-1']], ["the A.C. transfer plenum's lights", ['B2-PLENUM', '', 'RPCSL1A-6']], ["the janitor's closet's light", ['B2-janitor-s-closet', '', 'RPCSL1A-4']], ["the closet's light", ['B2-closet-north-of-it', '', 'RPCSL1A-2']], ["electric closet C's light", ['B2-electric-closet-C', '', 'RPCSL1A-4']],
  ["telephone closet N.W.'s light", ['B2-telephone-closet-N-W-', '', 'RPCSL1A-4']], ["telephone closet S.E.'s light", ['B2-telephone-closet-S-E-', '', 'ERPCSL2A-10']], ["the telephone splice room's light", ['B2-telephone-splice-room', '', 'EMERGENCY']] /* (E-A-6: "ERPC1A-17", a panel of the first floor) */,
  ...PITS.map(([p, c]): [string, ...[string, string, string][]] => [`the lights of the pit of elevators ${p}`, [`B2-PIT-${p.replace(' and ', '-')}`, '', `ERPCSL2A-${c}`]]),
] as [string, ...[string, string, string][]][]).map(([s, ...b]) => [which(s), b]));
const JAN = which("the janitor's closet's light");

/** a safety switch, "disconnect switch, 3 P, 250 V, unfused": its foot's middle on the wall facing `d`; `up`: how high its conduit goes before it turns into the wall (its form and height ASSUMED) */
function safetySwitch(w: World, p: number[], d: V3, amp: number, what: string, id: string, from: string, up: number, errors: string[], deep = 1 / 3, way?: number[][]) {
  const src = `${E6}: "${amp}A, 3P, 250V" disconnect switch, unfused, ${what} (its form ASSUMED)`, K = front(w, at(p), d, src, 'disconnect', LAY), hw = i(amp > 60 ? 4.6 : 3.5), H = i(amp > 60 ? 19 : 13.5), dep = i(amp > 60 ? 6 : 5), G = 'panel_grey', t = i(0.3), F = dep + t;
  K.collide = true; K.box(-hw, 0, 0.004, hw, H, dep, G, 'its box', 'box'); K.collide = false; K.box(-hw - i(0.12), -i(0.12), dep, hw + i(0.12), H + i(0.12), F, G, 'its door', 'box'); for (const y of [H * 0.2, H * 0.8]) K.turn([-hw - i(0.29), y, dep + i(0.1)], 'y', [[-i(0.9), i(0.16)], [i(0.9), i(0.16)]], CHROME, "its door's hinge", 'box');
  for (const y of [H * 0.25, H * 0.75]) K.box(hw - i(0.9), y - i(0.5), F, hw - i(0.3), y + i(0.5), F + i(0.22), CHROME, "its door's latch", 'box');
  K.box(-hw + i(0.9), H - i(3.3), F, hw - i(0.9), H - i(1), F + i(0.05), 'breaker', 'its nameplate', 'plate'); graved(K, `${amp} A   250 V`, 0, H - i(1.85), i(0.5), 2 * hw - i(2.4), F + i(0.05)); graved(K, from, 0, H - i(2.85), i(0.5), 2 * hw - i(2.4), F + i(0.05));
  K.box(-i(1.2), i(1.6), F, i(1.2), H - i(4), F + i(0.08), 'breaker', "its handle's plate, black", 'plate'); graved(K, 'ON', 0, H - i(4.75), i(0.36), i(1.6), F + i(0.08)); graved(K, 'OFF', 0, i(1.8), i(0.36), i(1.6), F + i(0.08)); lever(w, K, 0, i(amp > 60 ? 6 : 4.2), F + i(0.08), amp > 60 ? 4 : 3, `the disconnect switch ${what}, ${amp} A`, id, true); feed(w, id, from); feed(w, `${id}/load`, id);   // (what it fed is not on the sheets)
  /* (v2.22.12: on up in the block, `deep` in it, into B1's slab, where SS-PA stands: it had ended in the wall) */ const c = [p[0] + d[0] * i(way ? 3 : 2.4), p[2] + d[2] * i(way ? 3 : 2.4)], y = p[1] + H; conduitRun(w, { name: `the feeder ${from} of the disconnect switch ${what}`, size: amp > 60 ? '1.25' : '1', pts: [[c[0], y, c[1]], ...way ?? [[c[0], y + up, c[1]], [p[0] - d[0] * deep, y + up, p[2] - d[2] * deep], [p[0] - d[0] * deep, 293.8, p[2] - d[2] * deep]]] }, `${E6}: "to load center LCAL in 294 substation SS-PA" (its size and way ASSUMED)`, `${LAY}:conduit:${from}`, `${LAY}:conduit`, { clip: true, tight: true }, errors);
}

export function buildB2Elec(w: World): string {
  const errors: string[] = [], tel = banks(w, errors); buildPrimaryFeeders(w);   // (v2.22.11)
  const lamps = levelElec(w, { lv: 'B2', FL: 284, sheet: 'T-A-A-284 rev 15, E-A-6 rev 1', D: D as ElecData, N: N as unknown as WireData, SLAB: SLAB as unknown as { runs: [string, number[][]][] }, lamps: LAMPS, bare: (n, kind) => /^(duplex|switch|switch2|pilot|swrec)$/.test(kind) && n !== JAN, breaks: BREAKS, rows: ['the north part', 'the south part'] }, errors);
  feed(w, 'B2-corridor-e', 'ERPCSL2A-1'); feed(w, 'B2-toilets', 'LPCSL1A-12'); feed(w, 'B2-STORAGE-E', 'ERPCSL2A-7'); feed(w, 'B2-SOUTH-E', 'ERPCSL2A-9');   // (the corridor's "FC1-E"; the restrooms, the emergency fixtures: no switch on any sheet)
  // ---------------------------------------------------------------- the fire alarm of 1970: "flush wall mounted outlying public fire alarm communication station", two; "recessed ceiling speaker", two
  for (const [n, p, out, where] of [['', [C - 100.5833, 288.5, C - 115.4], [-1, 0, 0], 'in the corridor by Stairway B'], ['-2', [C - 94.42, 288.5, C - 205.5833], [0, 0, 1], 'in the passage to Stair J-4']] as [string, number[], V3, string][]) breakGlass(w, { at: p, out }, 'b2', `FA-STATION-B2${n}`, `the fire alarm's break-glass station, B2, ${where}`);
  speaker(w, [-0.5003, 292, -95.4389], `${E6}: the recessed ceiling speaker of the lobby`, 'fa:b2'); speaker(w, [-5.5003, 291.3333, 15.6247], `${E6}: the "recessed ceiling speaker" by F.E. 50`, 'fa:b2');   // (v2.22.11: each in the middle of a tile; the second in the hall's new ceiling)
  // ---------------------------------------------------------------- closet C
  const where = 'closet C, sub-level 1 (E-A-86 rev 1, E-A-115 rev 1)', c = (what: string, a: number, ...n: number[]) => n.map((k): Circuit => [k, a, 1, what]), by = (L: Circuit[]) => L.sort((a, b) => a[0] - b[0]);
  panel(w, 'LPCSL1A', 'LPCSL1A', [5.53, yOf(287), 1.965], [0, 0, 1], 1.5, 0.46, by([...c('corridor lighting', 20, 1), ...c('storage lighting', 20, 3), ...c('shop and office lighting', 20, 2, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18), ...c('toilet lighting', 20, 12)]), '480/277 V, 225 A mains, a 200 A switch with 125 A fuses', 'its main switch, 200 A', 'F-LCAL-5', where);
  panel(w, 'RPCSL1A', 'RPCSL1A', [7.58, yOf(287), 1.965], [0, 0, 1], 1.5, 0.46, by([...c('receptacles', 15, 1, 2, 3, 4), ...c('cleaning receptacles', 20, 5, 7), ...c('A.C. plenum lighting', 15, 6), ...c('central control panel', 15, 8), ...c('spare', 15, 9, 10, 11, 12, 13, 15, 17), [14, 50, 3, 'spare']]), '120/208 V, 100 A mains, a 100 A switch with 70 A fuses', 'its main switch, 100 A', 'F-LCAL-15', where);
  const run = (name: string, size: string, pts: number[][], src: string, o: { hang?: number; clip?: boolean; tight?: boolean; bare?: boolean; close?: boolean } = {}) => conduitRun(w, { name, size, pts }, src, `${LAY}:conduit:${name.replace(/[^\w-]+/g, '_')}`, `${LAY}:conduit`, { clip: false, ...o }, errors);
  for (const [n, x, y, z] of [['LPCSL1A', 5.98, 291.9, 5.2], ['RPCSL1A', 6.97, 291.695, 5.8]] as [string, number, number, number][]) run(`the feeder of ${n}`, '2', [[x, 290.62, 2.18], [x, y, 2.18], [x, y, z], [11.62, y, z], [11.62, TOP, z]], `E-A-86 rev 1, E-A-72 rev 1: the feeder ${n[0] === 'L' ? 'F-LCAL-6' : 'F-LCAL-15'} of ${n}, from above (its size and way ASSUMED)`);
  { const h = i(3.8), z = 6.3, B = new Kit(w, { o: at([10.17, 290.6, z]), z: [1, 0, 0], y: [0, 1, 0], d: [0, 0, 1] }, `E-A-86 rev 1: the communication pull box (C.P.B.) of ${where} (its height ASSUMED)`, `${LAY}:pullbox`); B.collide = true; B.box(-h, 0, -h, h, 1, h, 'panel_grey', 'its box', 'box'); B.collide = false; B.box(-h + i(0.2), i(0.4), -h - i(0.08), h - i(0.2), 1 - i(0.4), -h, 'panel_grey', 'its cover', 'cover');
    for (const a of [-1, 1]) for (const b of [0.1, 0.9]) B.turn([a * (h - i(0.8)), b, -h - i(0.08)], 'd', [[-i(0.1), i(0.2)], [0, i(0.24)]], CHROME, "its cover's screw", 'cover');
    const src = `E-A-86 rev 1: 1 1/2" conduit from the C.P.B. of closet C to the C.P.B. of ${where}`; run('the communication riser, from B3', '1.5', [[10.17, FROM, 6.49], [10.17, 290.6, 6.49]], src, { bare: true }); run('the communication riser, on', '1.5', [[10.17, 291.6, 6.49], [10.17, TOP, 6.49]], src); }
  // ---------------------------------------------------------------- what comes up from B3 in the electric shaft and goes on
  const up = (name: string, size: string, x: number, z: number, src: string, close = true) => run(`${name}, B2`, size, [[x, FROM, z], [x, TOP, z]], src, { bare: true, close });
  for (const r of P6.runs as unknown as { name: string; size: string; pts: number[][] }[]) if (/ up$/.test(r.name)) up(r.name, r.size, r.pts[1][0], r.pts[1][2], `E-A-3 rev 1, E-A-86 rev 1: ${r.name} the electric shaft`);
  for (const [n, x, z] of [['LPCSL3A', 11.62, 4.35], ['RPCSL3A', 11.62, 4.65], ['LPCSL2A', 11.62, 4.95], ['RPCSL2A', 12.04, 4.95]] as [string, number, number][]) up(`the feeder of ${n}`, '2', x, z, `E-A-86 rev 1: the feeder of ${n}, on up (its size and way ASSUMED)`);
  for (let k = 0; k < 5; k++) up(`the fire communication cables ${k + 1}`, '3', 11.72 + 0.4 * k, 5.5, `E-A-4 rev 1: the fire communication cables, from B4's southeast corner on up the electric shaft (3" conduit)`);
  up('the emergency feeder of closet C', '4', 5.85, 5.9, `E-A-86 rev 1: "4-500 MCM & 1 #2 (grd.) 4" C." through ${where}`, false);
  // ---------------------------------------------------------------- the disconnect switches
  safetySwitch(w, P(99.9167, 156, 288), [1, 0, 0], 60, "in the electrical shop, on the corridor's wall", 'B2-DISC-9', 'F-LCAL-9', 1.6, errors); safetySwitch(w, P(99.9167, 86.25, 287.8), [1, 0, 0], 100, 'in corridor no. 4, by column 805', 'B2-DISC-12', 'F-LCAL-12', 1.4, errors);
  safetySwitch(w, P(125, 86.5417, 287.8), [0, 0, -1], 100, "on the janitor's closet's north wall", 'B2-DISC-11', 'F-LCAL-11', 1.4, errors); safetySwitch(w, P(32, 65.5, 287), [1, 0, 0], 60, 'by column 1008, for the compressor of the air lock doors', 'B2-DISC-1008', 'F-LCAL', 1.2, errors, 0.25, [[71.833, 289.2, 38.083], [71.833, 289.2, 39.1], [71.833, 293.8, 39.1]] /* (beside the toilets' exhaust, that goes through the wall over it) */);
  // ---------------------------------------------------------------- the transfer fan's lock-out station
  const bow = (Q: number[][]): number[][] => Array.from({ length: 11 }, (_, k) => { const t = k / 10, u = 1 - t; return [0, 1, 2].map(j => u ** 3 * Q[0][j] + 3 * u * u * t * Q[1][j] + 3 * u * t * t * Q[2][j] + t ** 3 * Q[3][j]); });
  stand(w, { unit: 'T-S1-1', src: `${E6} (by its motor)`, at: [-54.593, 284, -95.2], face: [0, 0, 1], jbox: 290.1, side: [1, 0, 0], flex: bow([[-54.433, 290.1, -95.2], [-54.04, 290.1, -95.2], [-54.39, 290.45, -95.75], [-53.983, 290.45, -95.75]]), into: [-1, 0, 0], size: '0.75', feeder: 'F-MNS5-7A' });
  // ---------------------------------------------------------------- the sprinklers' flow detectors, each with its terminal cabinet, on to B3's (as B3's; ways ASSUMED)
  { const SRC = 'NIST NCSTAR 1-4C, 3.5, figure 3-15', fa = (name: string, pts: number[][], o: { clip?: boolean; tight?: boolean; hang?: number; bare?: boolean } = {}) => conduitRun(w, { name, size: '0.75', pts }, `${SRC}: ${name} (its way ASSUMED)`, `fa:b2:conduit:${name.replace(/[^\w-]+/g, '_')}`, 'fa:b2:conduit', { clip: true, hang: 8, ...o }, errors);
    for (const [n, p, d] of [['A', [-11.12, 289.4, -38.5], [0, 0, -1]], ['B', [5.53, 289.4, 43.0833], [0, 0, 1]]] as [string, number[], V3][]) { const K = front(w, at(p), d, `${SRC}: the terminal cabinet of riser ${n}'s flow detector (its form and place ASSUMED)`, 'flowbox', 'fa:b2'), h = 0.25;
      K.collide = true; K.box(-h, -h, 0.003, h, h, 0.32, 'fa_red', 'its box', 'box'); K.collide = false; handle(w, K, 0, 0, 0.32, H => H.box(-h + i(0.15), -h + i(0.15), 0, h - i(0.15), h - i(0.15), i(0.08), 'fa_red', 'its cover', 'cover'), 'd', 1e-4, `the sprinklers' flow alarm, B2, riser ${n}`, `FA-FLOW-B2-${n}`, 'flow', true, 'FA'); for (const e of [-1, 1]) K.slotted([0, e * (h - i(0.55)), 0.32 + i(0.08)], 1, i(0.3), CHROME, "its cover's screw", 'cover');
      text(K, 'SPRINKLER', 0, i(0.55), i(0.55), i(4.6), 0.32 + i(0.08)); text(K, 'FLOW ALARM', 0, -i(0.35), i(0.55), i(4.6), 0.32 + i(0.08)); text(K, `RISER ${n}`, 0, -i(1.4), i(0.7), i(4), 0.32 + i(0.08)); }
    fa("riser A's flow detector to its terminal cabinet, B2", [[-10.77, 291.535, -38.96], [-11.12, 291.535, -38.96], [-11.12, 291.535, -38.65], [-11.12, 289.66, -38.65]], { tight: true }); fa("riser B's flow detector to its terminal cabinet, B2", [[6.25, 291.975, 46.313], [6.25, 291.975, 46.7], [5.4, 291.975, 46.7], [5.4, 291.1, 46.7], [5.4, 291.1, 43.2333], [5.4, 289.66, 43.2333]], { tight: true });
    fa("riser A's flow alarm on to B3's cabinet", [[-11, 289.14, -38.65], [-11, 288.6, -38.65], [-10.42, 288.02, -38.65], [-10.42, 279.66, -38.65]]); fa("riser B's flow alarm on to B3's cabinet", [[5.66, 289.14, 43.2333], [5.66, 288.6, 43.2333], [6.583, 288.6, 43.2333], [6.583, 288.6, 42.283], [6.583, 280.6, 42.283], [6.583, 280.6, 43.2333], [10.08, 280.6, 43.2333], [10.08, 279.66, 43.2333]], { clip: false, tight: true }); }
  const blue = buildBigBlue(w, errors);      // (its conduits too, v2.22.11: data/tower_a/fa_ways.json)
  if (errors.length) throw new Error(errors.join('\n'));
  return `B2: ${lamps} lights in the rooms, ${(D.ceil as unknown[]).length} on the undersides, ${W.length} devices on the walls, 2 panelboards, 4 disconnect switches, ${(SLAB.runs as unknown[]).length} conduits in the slab, ${tel} of the telephone company's empty conduits, two alarm stations, two speakers; ${blue}`;
}
