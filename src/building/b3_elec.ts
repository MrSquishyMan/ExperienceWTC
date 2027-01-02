// TOWER A: B3's electrical work (v2.21.5).  E-A-5 rev 1 (12-18-67), its marks after E-A-1; closet C after E-A-86 rev 1 ("typical plan, sub-level #2"), its panels after E-A-115 rev 1; places: tools/plans/b3_elec_place.ts; the conduits' ways:
//   b3_wires.py (over the lights), b3_floor.py (in the slab).  The storage's lights, devices and their conduits: level_elec.ts, as B4's.
//   E-A-5 puts the northeast plenum's lights on the receptacles' circuit 5 (E-A-115 has "6: A.C. plenum ltg."); its two lights where the later toilets stand are not built; no telephone in Stairway B here.
import D from '../../data/tower_a/b3_elec.json';
import N from '../../data/tower_a/b3_wires.json';
import SLAB from '../../data/tower_a/b3_floor.json';
import P6 from '../../data/tower_a/b6_power.json';
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import type { World } from '../world/world';
import { Kit } from '../gen/kit';
import { conduitRun, feed, front, handle, panel, stand, text, type Circuit } from './b6_elec';
import { at, levelElec, speaker, type ElecData, type WireData } from './level_elec';
import { breakGlass } from './break_glass';

const IN = 1 / 12, i = (v: number) => v * IN, UP: V3 = [0, 1, 0], O: V3 = [0, 0, 0], CHROME = 'satin_chrome', E5 = 'E-A-5 rev 1', LAY = 'elec:b3', C = 103.583, FROM = 275.2, TOP = 285.2;
/** the pits with a lampholder: elevator, E, N of the lamp */
const PITS: [number, number, number][] = [[36, 166.3, 97], [41, 147.9, 97], [42, 140, 97], [47, 121.65, 97], [49, 116.75, 112.5], [35, 85.4, 97], [30, 67, 97], [29, 59.3, 97], [24, 40.8, 97], [48, 89.7, 76]];
const pitAt = (x: number, z: number) => PITS.reduce((a, b) => (Math.hypot(C - x - b[1], C - z - b[2]) < Math.hypot(C - x - a[1], C - z - a[2]) ? b : a))[0];
/** the lamps by the switch they hang on, after the sheet's strings and letters */
const LAMPS = (circuit: string, x: number, z: number): string => {
  const n = C - z, e = C - x, c = circuit.replace('ERPCSL2A-', 'E').replace('LPCSL2A-', 'L').replace('RPCSL2A-', 'R');
  return ({ L5: n > 125 ? 'B3-NW' : 'B3-W', L3: 'B3-NE', L6: e < 8 ? 'B3-FAN-ROOM' : 'B3-E', L2: 'B3-SW', L4: 'B3-SE', R11: 'B3-PLENUM-N', R13: 'B3-PLENUM-NW', R7: 'B3-PLENUM-S', R9: 'B3-PLENUM-SW', R5: 'B3-PLENUM-NE', R6: 'B3-JANITOR', R4: 'B3-CLOSET-C', R2: n > 150 ? 'B3-CLOSET-N' : 'B3-CLOSET', E2: `B3-PIT-${pitAt(x, z)}`, E4: `B3-PIT-${pitAt(x, z)}` } as Record<string, string>)[c] ?? circuit;
};
const W = D.wall as { kind: string; at: number[]; circuit: string; what: string }[];
const which = (s: RegExp) => { const n = W.findIndex(q => /^(switch|pilot|swrec|key)/.test(q.kind) && s.test(q.what)); if (n < 0) throw new Error(`B3: no switch for ${s}`); return n; };
/** what each switch breaks: [the lamps, the pole of its own id, its breaker] */
const BREAKS: Record<number, [string, string, string][]> = Object.fromEntries(([
  [/storage's lights, northwest/, ['B3-NW', '', 'LPCSL2A-5']], [/storage's lights, northeast/, ['B3-NE', '', 'LPCSL2A-3']], [/storage's lights, west/, ['B3-W', '', 'LPCSL2A-5']], [/storage's lights, east/, ['B3-E', '', 'LPCSL2A-6']],
  [/storage's lights, south/, ['B3-SW', 'a', 'LPCSL2A-2'], ['B3-SE', 'b', 'LPCSL2A-4']], [/corridor's lights/, ['B3-corridor', '', 'LPCSL2A-1']], [/plenum's lights, north$/, ['B3-PLENUM-N', '', 'RPCSL2A-11']], [/by the outer wall, north/, ['B3-PLENUM-NW', '', 'RPCSL2A-13']],
  [/south, west part/, ['B3-PLENUM-S', '', 'RPCSL2A-7']], [/south, east part/, ['B3-PLENUM-SW', '', 'RPCSL2A-9']], [/northeast A\.C\. plenum/, ['B3-PLENUM-NE', '', 'RPCSL2A-5']], [/fan room's light/, ['B3-FAN-ROOM', '', 'LPCSL2A-6']], [/janitor's closet's light/, ['B3-JANITOR', '', 'RPCSL2A-6']],
  [/^the closet's light/, ['B3-CLOSET', '', 'RPCSL2A-2']], [/closet by columns 133/, ['B3-CLOSET-N', '', 'RPCSL2A-2']], [/closet C's light/, ['B3-CLOSET-C', '', 'RPCSL2A-4']],
  ...PITS.map(([p]): [RegExp, ...[string, string, string][]] => [new RegExp(`pit of elevator ${p}$`), [`B3-PIT-${p}`, '', `ERPCSL2A-${[36, 41, 42, 47, 49].includes(p) ? 2 : 4}`]]),
] as [RegExp, ...[string, string, string][]][]).map(([s, ...b]) => [which(s), b]));
const JAN = which(/janitor's closet's light/);
export function buildB3Elec(w: World): string {
  const errors: string[] = [];
  const lamps = levelElec(w, { lv: 'B3', FL: 274, sheet: E5, D: D as ElecData, N: N as unknown as WireData, SLAB: SLAB as unknown as { runs: [string, number[][]][] }, lamps: LAMPS, bare: (n, kind) => /^(duplex|switch|switch2|pilot|swrec)$/.test(kind) && n !== JAN, breaks: BREAKS, rows: ['the southwest rows', 'the southeast rows'] }, errors);
  feed(w, 'B3-corridor-e', 'ERPCSL2A-1'); feed(w, 'B3-toilets', 'LPCSL2A-7');   // (the corridor's "FC1-E"; the toilets, on no electrical sheet: a spare circuit, ASSUMED)
  // ---------------------------------------------------------------- the fire alarm: E-A-1's "flush wall mounted outlying public fire alarm communication station", two; "recessed ceiling speaker", two
  for (const [n, p, where] of [['', [2.9997, 278.5, -12], 'in the corridor by Stairway B'], ['-2', [34.4997, 278.5, -91.6], 'in the passage to Stair J-4']] as [string, number[], string][]) breakGlass(w, { at: p, out: [-1, 0, 0] }, 'b3', `FA-STATION-B3${n}`, `the fire alarm's break-glass station, B3, ${where}`);
  speaker(w, [-1.5003, 282, -95.917], `${E5}: the recessed ceiling speaker of the lobby`, 'fa:b3'); speaker(w, [-5.5003, 281.5, 16.1455], `${E5}: the recessed ceiling speaker by F.E. 50`, 'fa:b3');
  // ---------------------------------------------------------------- closet C
  const where = 'closet C, sub-level 2 (E-A-86 rev 1, E-A-115 rev 1)', c = (what: string, a: number, ...n: number[]) => n.map((k): Circuit => [k, a, 1, what]), by = (L: Circuit[]) => L.sort((a, b) => a[0] - b[0]);
  panel(w, 'LPCSL2A', 'LPCSL2A', [7.65, yOf(277), 1.965], [0, 0, 1], 1.5, 0.46, by([...c('corridor lighting', 20, 1), ...c('tenant storage lighting', 20, 2, 3, 4, 5, 6), ...c('toilet lighting', 20, 7), ...c('spare', 20, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18)]), '480/277 V, 100 A mains, a 100 A switch with 60 A fuses', 'its main switch, 100 A', 'F-LCAL-5', where);
  panel(w, 'RPCSL2A', 'RPCSL2A', [5.78, yOf(277), 1.965], [0, 0, 1], 1.5, 0.46, by([...c('tenant storage receptacles', 15, 1, 2, 3, 4, 5, 6), ...c('A.C. plenum lighting', 15, 7, 9, 11, 13), ...c('cleaning receptacles', 20, 8), ...c('spare', 15, 10, 12, 15, 17), [14, 50, 3, 'spare']]), '120/208 V, 100 A mains, a 100 A switch with 70 A fuses', 'its main switch, 100 A', 'F-LCAL-15', where);
  panel(w, 'ERPCSL2A', 'ERPCSL2A', [5.38, yOf(277), 4.95], [1, 0, 0], 1.3 /* (no wider: the closet's door) */, 0.46, by([...c('corridor and storage lighting', 20, 1, 3, 7, 8, 9), ...c('elevator pit lighting and receptacles', 20, 2, 4, 5, 6, 10, 11, 12, 13, 14), ...c('battery charger', 20, 15, 16), ...c('stair and exit lighting', 20, 18, 20, 22), ...c('spare', 20, 17, 19, 21, 23, 24)]), '120/208 V, 100 A mains, a 70 A main breaker', 'its main breaker, 70 A', 'EMERGENCY', where);
  const run = (name: string, size: string, pts: number[][], src: string, o: { hang?: number; clip?: boolean; tight?: boolean; bare?: boolean; close?: boolean } = {}) => conduitRun(w, { name, size, pts }, src, `${LAY}:conduit:${name.replace(/[^\w-]+/g, '_')}`, `${LAY}:conduit`, { clip: false, ...o }, errors);
  const box = (p: number[], hx: number, hz: number, h: number, src: string, what: string) => { const B = new Kit(w, { o: at(p), z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, `${LAY}:pullbox`); B.collide = true; B.box(-hx, 0, -hz, hx, h, hz, 'panel_grey', what, 'box'); B.collide = false; return B; };
  { const src = `E-A-86 rev 1: "4-500 MCM & 1 #2 (grd.) 4" C." through ${where}`, h0 = 280.95, h1 = 281.75;   // the emergency feeder, a tap box over the panel (its form ASSUMED)
    run('the emergency feeder of closet C, to its tap box', '4', [[5.85, FROM, 5.9], [5.85, h0, 5.9]], src, { bare: true }); run('the emergency feeder of closet C, on', '4', [[5.85, h1, 5.9], [5.85, TOP, 5.9]], src); run('the tap to ERPCSL2A', '2', [[5.6, 280.62, 5.4], [5.6, h0, 5.4]], `${src}: the tap to ERPCSL2A (its size ASSUMED)`, { tight: true });
    const B = box([5.85, h0, 5.68], 0.42, 0.52, h1 - h0, `${src}: the box where ERPCSL2A is tapped off it (its form ASSUMED)`, 'its tap box'); B.box(0.42, i(0.4), -0.48, 0.42 + i(0.08), 0.8 - i(0.4), 0.48, 'panel_grey', 'its cover', 'cover'); for (const y of [0.1, 0.7]) for (const z of [-0.42, 0.42]) { const S = new Kit(w, { o: B.at(0.42 + i(0.08), y, z), z: [0, 0, -1], y: UP, d: [1, 0, 0] }, B.src, B.tag); S.turn(O, 'd', [[0, i(0.24)], [i(0.1), i(0.2)]], CHROME, "its cover's screw", 'cover'); } }
  for (const [n, x, y, X] of [['LPCSL2A', 8.1, 281.9, 11.62], ['RPCSL2A', 6.2, 281.5, 12.04]] as [string, number, number, number][]) run(`the feeder of ${n}`, '2', [[x, 280.62, 2.18], [x, y, 2.18], [x, y, 4.95], [X, y, 4.95], [X, TOP, 4.95]], `E-A-86 rev 1, E-A-72 rev 1: the feeder ${n[0] === 'L' ? 'F-LCAL-6' : 'F-LCAL-15'} of ${n}, from above (its size and way ASSUMED)`);
  { const h = i(3.8), z = 6.3, B = box([10.17, 280.6, z], h, h, 1, `E-A-86 rev 1: the communication pull box (C.P.B.) of ${where} (its height ASSUMED)`, 'its box'); B.box(-h + i(0.2), i(0.4), -h - i(0.08), h - i(0.2), 1 - i(0.4), -h, 'panel_grey', 'its cover', 'cover'); for (const a of [-1, 1]) for (const b of [0.1, 0.9]) B.turn([a * (h - i(0.8)), b, -h - i(0.08)], 'd', [[-i(0.1), i(0.2)], [0, i(0.24)]], CHROME, "its cover's screw", 'cover');
    const src = `E-A-86 rev 1: 1 1/2" conduit from the C.P.B. of closet C to the C.P.B. of ${where}`; run('the communication riser, from B4', '1.5', [[10.17, FROM, 6.49], [10.17, 280.6, 6.49]], src, { bare: true }); run('the communication riser, on', '1.5', [[10.17, 281.6, 6.49], [10.17, TOP, 6.49]], src); }
  // ---------------------------------------------------------------- what comes up from B4 in the electric shaft and goes on
  const up = (name: string, size: string, x: number, z: number, src: string) => run(`${name}, B3`, size, [[x, FROM, z], [x, TOP, z]], src, { bare: true, close: true });
  for (const r of P6.runs as unknown as { name: string; size: string; pts: number[][] }[]) if (/ up$/.test(r.name)) up(r.name, r.size, r.pts[1][0], r.pts[1][2], `E-A-3 rev 1, E-A-86 rev 1: ${r.name} the electric shaft`);
  for (const [n, z] of [['LPCSL3A', 4.35], ['RPCSL3A', 4.65]] as [string, number][]) up(`the feeder of ${n}`, '2', 11.62, z, `E-A-86 rev 1: the feeder of ${n}, on up (its size and way ASSUMED)`);
  for (let k = 0; k < 5; k++) up(`the fire communication cables ${k + 1}`, '3', 11.72 + 0.4 * k, 5.5, `E-A-4 rev 1: the fire communication cables, from B4's southeast corner on up the electric shaft (3" conduit)`);
  // ---------------------------------------------------------------- the transfer fans' lock-out stations
  const bow = (P: number[][]): number[][] => Array.from({ length: 11 }, (_, k) => { const t = k / 10, u = 1 - t; return [0, 1, 2].map(j => u ** 3 * P[0][j] + 3 * u * u * t * P[1][j] + 3 * u * t * t * P[2][j] + t ** 3 * P[3][j]); });
  stand(w, { unit: 'T-S2-2', src: `${E5} (3'-7" north of its place there, clear of the belts)`, at: [96.95, 274, -90.75], face: [0, 0, 1], jbox: 276.1, side: [-1, 0, 0], flex: bow([[96.79, 276.1, -90.75], [95.6, 276.5, -90.75], [94.88, 276.75, -89.6], [94.88, 275.515, -89.255]]), into: [0, 1, 0], size: '0.75', feeder: 'F-MNS5-6E' });
  stand(w, { unit: 'T-S2-1', src: E5, at: [96.4, 274, -4.5], face: [0, 0, 1], jbox: 280.05, side: [1, 0, 0], flex: bow([[96.56, 280.05, -4.5], [96.95, 280.05, -4.5], [96.6, 280.33, -5.4], [97.01, 280.33, -5.4]]), into: [-1, 0, 0], size: '0.75', feeder: 'F-MNS5-6D' });
  // ---------------------------------------------------------------- the sprinklers' flow detectors, each with its terminal cabinet, on to B4's (as B4's, b4_elec.ts; ways ASSUMED)
  { const SRC = 'NIST NCSTAR 1-4C, 3.5, figure 3-15', fa = (name: string, pts: number[][], o: { clip?: boolean; tight?: boolean; hang?: number; bare?: boolean } = {}) => conduitRun(w, { name, size: '0.75', pts }, `${SRC}: ${name} (its way ASSUMED)`, `fa:b3:conduit:${name.replace(/[^\w-]+/g, '_')}`, 'fa:b3:conduit', { clip: true, hang: 8, ...o }, errors);
    for (const [n, p, d] of [['A', [-10.25, 279.4, -38.5], [0, 0, -1]], ['B', [10.25, 279.4, 43.0833], [0, 0, 1]]] as [string, number[], V3][]) { const K = front(w, at(p), d, `${SRC}: the terminal cabinet of riser ${n}'s flow detector (its form and place ASSUMED)`, 'flowbox', 'fa:b3'), h = 0.25;
      K.collide = true; K.box(-h, -h, 0.003, h, h, 0.32, 'fa_red', 'its box', 'box'); K.collide = false; handle(w, K, 0, 0, 0.32, H => H.box(-h + i(0.15), -h + i(0.15), 0, h - i(0.15), h - i(0.15), i(0.08), 'fa_red', 'its cover', 'cover'), 'd', 1e-4, `the sprinklers' flow alarm, B3, riser ${n}`, `FA-FLOW-B3-${n}`, 'flow', true, 'FA'); for (const e of [-1, 1]) K.slotted([0, e * (h - i(0.55)), 0.32 + i(0.08)], 1, i(0.3), CHROME, "its cover's screw", 'cover');
      text(K, 'SPRINKLER', 0, i(0.55), i(0.55), i(4.6), 0.32 + i(0.08)); text(K, 'FLOW ALARM', 0, -i(0.35), i(0.55), i(4.6), 0.32 + i(0.08)); text(K, `RISER ${n}`, 0, -i(1.4), i(0.7), i(4), 0.32 + i(0.08)); }
    fa("riser A's flow detector to its terminal cabinet, B3", [[-9.9, 282.15, -38.96], [-10.25, 282.15, -38.96], [-10.25, 282.15, -38.65], [-10.25, 279.66, -38.65]], { tight: true }); fa("riser B's flow detector to its terminal cabinet, B3", [[9.9, 282.15, 41.6], [10.25, 282.15, 41.6], [10.25, 282.15, 43.2333], [10.25, 279.66, 43.2333]], { tight: true });
    fa("riser A's flow alarm on to B4's cabinet", [[-10.42, 279.14, -38.65], [-10.42, 269.66, -38.65]]); fa("riser B's flow alarm on to B4's cabinet", [[10.1, 279.14, 43.2333], [10.1, 273.885, 43.2333], [10.1, 273.885, 47.55], [3.9, 273.885, 47.55], [3.9, 269.66, 47.55]], { clip: false }); }
  if (errors.length) throw new Error(errors.join('\n'));
  return `B3: ${lamps} lights in the storage, ${(D.ceil as unknown[]).length} on the undersides, ${W.length} devices on the walls, 3 panelboards, ${(SLAB.runs as unknown[]).length} conduits in the slab, two fans' lock-outs, two alarm stations, two speakers`;
}
