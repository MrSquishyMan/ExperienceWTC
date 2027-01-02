// TOWER A: B4's electrical work (v2.20.8).  E-A-4 rev 1 (12-18-67), its marks after E-A-1; closet C after E-A-86 rev 1 ("typical plan, sub-level #3"), its panels after E-A-115 rev 1; places: tools/plans/b4_elec_place.ts.
//   The storage's lights: two-lamp fixtures (type F1; their form B6's, ASSUMED) in pairs end to end, on two stems, one from the outlet box in the slab: the sheet draws their conduit concealed.
//   v2.20.14 (the user: "lights n such are missing conduits again"): the storage is bare, so are its conduits: from box to box over the lights, right under B3's beams (tools/plans/b4_wires.py: which light is joined
//   to which is E-A-4's, the ways ASSUMED); a box on the wall over each switch, one conduit down to it; the receptacles' come up out of the floor ("concealed in floor"); the pits' are exposed on the sheet itself.
//   v2.20.16: the five conduits to the southeast corner, their pull box and their terminals stand again (the user).  v2.20.18: the terminals on the east outer wall, where E-A-4 has them.
//   v2.20.13: the 1967 alarm's own devices are not built: the whole system was torn out and made new after 1993
//   (WTC-861.082; the user, 2026-12-29).  No sheet of the new one shows B4: its telephone in Stairway B is B6's kind, their places ASSUMED.
//   Which lights hang on which switch: the small letters beside them on E-A-4 (LAMPS below).
import D from '../../data/tower_a/b4_elec.json';
import N from '../../data/tower_a/b4_wires.json';
import SLAB from '../../data/tower_a/b4_floor.json';
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import type { World } from '../world/world';
import { Kit } from '../gen/kit';
import { openLater } from '../gen/openings';
import { letter, textWidth } from '../gen/lettering';
import type { P2 } from '../gen/plate';
import { conduitRun, feed, front, handle, panel, text, tsc, type Circuit } from './b6_elec';
import { at, levelElec, speaker, type ElecData, type WireData } from './level_elec';
import { breakGlass } from './break_glass';
import { wallPhone } from './b6_fire';

const IN = 1 / 12, i = (v: number) => v * IN, UP: V3 = [0, 1, 0], O: V3 = [0, 0, 0], CHROME = 'satin_chrome', E4 = 'E-A-4 rev 1', LAY = 'elec:b4';
// v2.20.13 (the user: "light switches don't work"): the lamps by the switch they hang on, not by the breaker alone: E-A-4's letters (two rows of letters on circuit 10: e north, d south; the west's switch breaks two circuits, 12 and 14)
const LAMPS = (circuit: string, x: number, z: number): string => {
  const c = circuit.replace('LPCSL3A-', 'L').replace('ERPCSL2A-', 'E').replace('RPCSL3A-', 'R');
  return ({ L8: 'B4-NW', L10: x > 90 && z < -80 ? 'B4-FAN-ROOM' : z < -60 ? 'B4-NE-e' : 'B4-NE-d', L12: 'B4-W-12', L14: 'B4-W-14', L2: 'B4-E', L6: 'B4-SE', L4: 'B4-SW', R7: 'B4-PLENUM-N', R5: 'B4-PLENUM-S', R4: 'B4-CLOSET-C', R2: x < 0 ? 'B4-JANITOR' : 'B4-CLOSET', E4: 'B4-PIT-16', E5: 'B4-PIT-6', E6: 'B4-PIT-5' } as Record<string, string>)[c] ?? circuit;
};
/** a device in a bare room, its box on the wall (flush in the corridor, F.E. 50's lobby and the janitor's closet, which are finished) */
const BARE = (n: number, kind: string) => /^(duplex|switch|switch2|pilot|swrec)$/.test(kind) && n !== 43;
/** what each switch breaks: [the lamps, the pole of its own id, its breaker] */
const BREAKS: Record<number, [string, string, string][]> = {
  33: [['B4-NW', '', 'LPCSL3A-8']], 34: [['B4-NE-d', 'a', 'LPCSL3A-10'], ['B4-NE-e', 'b', 'LPCSL3A-10']], 35: [['B4-W-12', '', 'LPCSL3A-12'], ['B4-W-14', '/2', 'LPCSL3A-14']], 36: [['B4-E', '', 'LPCSL3A-2']], 37: [['B4-SE', '', 'LPCSL3A-6']], 38: [['B4-SW', '', 'LPCSL3A-4']],
  39: [['B4-corridor-a', 'a', 'LPCSL3A-1'], ['B4-corridor-b', 'b', 'LPCSL3A-3']], 40: [['B4-PLENUM-N', '', 'RPCSL3A-7']], 41: [['B4-PLENUM-S', '', 'RPCSL3A-5']], 42: [['B4-FAN-ROOM', '', 'LPCSL3A-10']], 43: [['B4-JANITOR', '', 'RPCSL3A-2']], 44: [['B4-CLOSET', '', 'RPCSL3A-2']], 45: [['B4-CLOSET-C', '', 'RPCSL3A-4']],
  46: [['B4-PIT-16', '', 'ERPCSL2A-4']], 47: [['B4-PIT-6', '', 'ERPCSL2A-5']], 48: [['B4-PIT-5', '', 'ERPCSL2A-6']],
};
export function buildB4Elec(w: World): string {
  const errors: string[] = [];
  const lamps = levelElec(w, { lv: 'B4', FL: 264, sheet: E4, D: D as ElecData, N: N as unknown as WireData, SLAB: SLAB as unknown as { runs: [string, number[][]][] }, lamps: LAMPS, bare: BARE, breaks: BREAKS, rows: ['the south rows', 'the north rows'] }, errors);
  // ---------------------------------------------------------------- the fire alarm made new after 1993: its telephone in Stairway B
  wallPhone(w, { at: [25.4163, 268.5, -7.7], out: [-1, 0, 0] }, "E-A-4 rev 1: the fire line's outlying telephone station in Stairway B (its form B6's, ASSUMED)", 'b4', "the fire line's telephone in Stairway B", 'FA-PHONE-B4', ['FIRE LINE', 'TELEPHONE']);
  // v2.20.16 (the user: "you can restore the B4 alarm stuff"): E-A-1's "flush wall mounted outlying public fire alarm communication station" in the corridor (E-A-4 rev 1)
  breakGlass(w, { at: [2.9997, 268.5, -14.1], out: [-1, 0, 0] }, 'b4', 'FA-STATION-B4', "the fire alarm's break-glass station, B4");
  speaker(w, [-0.5003, 272, -92.7087], `${E4}: the recessed ceiling speaker of the north lobby`, 'fa:b4'); speaker(w, [-4.5003, 272, 15.9163], `${E4}: the recessed ceiling speaker by F.E. 50`, 'fa:b4');   // (v2.21.5)
  // v2.20.18 (the user: "thought we said since subgrade was 0% it did not?"): no newer pull stations below grade: NIST NCSTAR 1-4C has the subgrade's part of the new system at 0 % on Sept 11, 2001; the break-glass station of 1967 stays
  // ---------------------------------------------------------------- closet C
  // ---------------------------------------------------------------- v2.20.16 (the user: "the ref plant vest has no light in it"): the vestibule before the refrigeration plant's stair, as A-A-10 has it (E-A-4 is older): one fixture on
  // its ceiling as in the stairs' vestibules (data/tower_a/b4_signs.json), burning with the corridor's; its conduit over the lobby's ceiling to the lobby's own fixture (ASSUMED)
  conduitRun(w, { name: "the vestibule's light", size: '0.75', pts: [[-17.32, 273.2, 93.2], [-12.35, 273.2, 93.2], [-12.35, 272.24, 93.2], [-12.35, 272.24, 92.4], [-9.9914, 272.24, 92.4]] }, "ASSUMED: the conduit of the light in the refrigeration plant's vestibule", `${LAY}:conduit:the_vestibule_s_light`, `${LAY}:conduit`, { hang: 10, clip: true }, errors);
  const where = 'closet C, sub-level 3 (E-A-86 rev 1, E-A-115 rev 1)', sp = (n: number[], a = 20): Circuit[] => n.map(k => [k, a, 1, 'spare']), by = (L: Circuit[]) => L.sort((a, b) => a[0] - b[0]);
  panel(w, 'LPCSL3A', 'LPCSL3A', [7.65, yOf(267), 1.965], [0, 0, 1], 1.5, 0.46, by([...[2, 4, 6, 8, 10, 12, 14].map((n): Circuit => [n, 20, 1, 'tenant storage lighting']), ...[1, 3].map((n): Circuit => [n, 20, 1, 'corridor lighting']), ...sp([5, 7, 9, 11, 13, 15, 16, 17, 18])]), '480/277 V, 100 A mains, a 100 A switch with 60 A fuses', 'its main switch, 100 A', 'F-LCAL-5', where);
  panel(w, 'RPCSL3A', 'RPCSL3A', [5.78, yOf(267), 1.965], [0, 0, 1], 1.5, 0.46, by([...[1, 2, 3, 4].map((n): Circuit => [n, 15, 1, 'tenant storage receptacles']), ...[5, 7, 9].map((n): Circuit => [n, 15, 1, 'A.C. plenum lighting']), ...[6, 8, 10].map((n): Circuit => [n, 20, 1, 'cleaning receptacles']), ...sp([11, 12, 13, 15, 17], 15), [14, 50, 3, 'spare']]), '120/208 V, 100 A mains, a 100 A switch with 70 A fuses', 'its main switch, 100 A', 'F-LCAL-15', where);
  const K = (o: V3, src: string, tag: string) => new Kit(w, { o, z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, `${LAY}:${tag}`);
  { const B = K([10.17, yOf(270.6), 6.6], `E-A-86 rev 1: the communication pull box (C.P.B.) of ${where} (its height ASSUMED)`, 'pullbox'), h = i(3.8); B.collide = true; B.box(-h, 0, -h, h, 1, h, 'panel_grey', 'its box', 'box'); B.collide = false; B.box(-h + i(0.2), i(0.4), -h - i(0.08), h - i(0.2), 1 - i(0.4), -h, 'panel_grey', 'its cover', 'cover'); for (const a of [-1, 1]) for (const b of [0.1, 0.9]) B.turn([a * (h - i(0.8)), b, -h - i(0.08)], 'd', [[-i(0.1), i(0.2)], [0, i(0.24)]], CHROME, "its cover's screw", 'cover'); }
  const run = (name: string, size: string, pts: number[][], src: string, o: { hang?: number; clip?: boolean } = {}) => conduitRun(w, { name, size, pts }, src, `${LAY}:conduit:${name.replace(/[^\w-]+/g, '_')}`, `${LAY}:conduit`, { clip: false, ...o }, errors);
  run('the communication riser, over', '1.5', [[10.17, 271.6, 6.49], [10.17, 275.2, 6.49]], `E-A-86 rev 1: 1 1/2" conduit from the C.P.B. of ${where}, up`);
  run('the emergency feeder of closet C', '4', [[6.6, 260.1, 3.9], [5.85, 260.1, 3.9], [5.85, 260.1, 5.9], [5.85, 275.2, 5.9]], `E-A-86 rev 1: "4-500 MCM & 1 #2 (grd.) 4" C." through ${where}, from B6's pull box (5" east of its place on the sheet: column 804's block)`);
  for (const [n, x, y, z] of [['LPCSL3A', 8.1, 271.9, 4.35], ['RPCSL3A', 6.2, 271.5, 4.65]] as [string, number, number, number][]) run(`the feeder of ${n}`, '2', [[x, 270.62, 2.18], [x, y, 2.18], [x, y, z], [11.62, y, z], [11.62, 275.2, z]], `E-A-86 rev 1, E-A-72 rev 1: the feeder ${n[0] === 'L' ? 'F-LCAL-6' : 'F-LCAL-15'} of ${n}, from above (its size and way ASSUMED)`);
  // ---------------------------------------------------------------- the five cable conduits to the southeast corner (v2.20.16, the user: "that should have remained. i just wanted you to fix that TSC panel")
  const c0 = (x: number, z: number) => [(x + z), (x - z)], S2 = Math.SQRT1_2, BX = { n: 141.02 - 1.65 - 0.01, o: -0.39, h: 1.65 }, H1 = 272.02, H2 = 273.1667, CAB = ['120 #16 in 3" C.', '120 pairs of cables', '120 pairs of cables', '120 pairs of cables', '48 pairs of cables']; void c0;
  for (let k = 0; k < 5; k++) {
    const xs = 11.72 + 0.4 * k, z1 = 14.95 - 0.46 * k /* (v2.20.9: 1'-5" south of its place on E-A-4, which only draws it: the sprinklers' main lies at N 90'-11 1/2", written) */, X = 90.3335 + k, off = BX.o + (k - 2) * 0.5, zt = X - off / S2, face = BX.n - BX.h, end = [(face + off) * S2, (face - off) * S2], name = `the fire communication cables ${k + 1}`;
    const src = `${E4}: ${CAB[k]}, "run exposed at bottom level of steel", through the beams by their sleeves "10" below ref. fl. 274', 1'-0" O.C." (3" conduit; its height off the encased steel, its way out of the shaft ASSUMED)`;
    run(name, '3', [[xs, 275.2, 5.5], [xs, H1, 5.5], [xs, H1, z1], [X, H1, z1], [X, H1, 23.6], [X, H2, 23.6 + 1.0], [X, H2, 53.4], [X, H1, 54.4], [X, H1, zt], [end[0], H1, end[1]]], src, { hang: 8, clip: k < 4 });
  }
  // v2.20.18 (the user: "SE corner TSC cabinet in the wrong place"): E-A-4 has the terminal strip cabinet on the east outer wall, between columns 257 and 259, and draws nothing to it.  Its wiring, "all fire pump & fire standpipe
  // reserve tank alarm wiring", comes down the tower (E-A-107): with the 120 #16 in the first of the five, the only wires of that kind drawn, and from the pull box over in a conduit of its own (ASSUMED: no sheet draws it)
  const TS = { x: 104.8337, z: 93.35, y: 266.6, W: 2.5 };
  { const X = TS.x - 0.28, u = (BX.n + BX.o + BX.h * 0) * S2, v = (BX.n - BX.o) * S2, d = BX.h * S2, x0 = u + d, z0 = v - d; run("the pumps' and the tanks' alarm wiring", '2', [[x0, H1 - 0.02, z0], [X, H1 - 0.02, z0 - (X - x0)], [X, TS.y + 3.6, z0 - (X - x0)]],
    `${E4} note 7: "terminate all fire pump & fire standpipe reserve tank alarm wiring (as shown in diagram on dwg. E-A-107) at terminal strip cabinet indicated" (its conduit ASSUMED)`, { hang: 8, clip: true }); }
  for (const z of [30, 40, 50]) for (let k = 0; k < 5; k++) openLater(w, { k: 2, c: [90.3335 + k, yOf(H2), z], from: z - 0.75, to: z + 0.75, round: { n: 16, r: i(1.79) }, on: s => /^arch:b3:casing/.test(s.tag) });   // (the steel's concrete poured round their sleeves)
  { // the pull box: "for future extension to control center rm.", set to the corner's skew wall
    const m: V3 = [(BX.n + BX.o) * S2, yOf(271.6), (BX.n - BX.o) * S2], B = new Kit(w, { o: m, z: [S2, 0, -S2], y: UP, d: [S2, 0, S2] }, `${E4}: "pull box for future extension to control center rm., see wiring diagram on dwg. E-A-98" (its height and how it hangs ASSUMED)`, `${LAY}:pullbox`), h = BX.h, H = 0.9;
    B.collide = true; B.box(-h, i(0.1), -h, h, H, h, 'panel_grey', 'its box', 'box'); B.collide = false; for (const s of [-1, 1]) { const a = s < 0 ? -h + i(0.3) : i(0.15), b = s < 0 ? -i(0.15) : h - i(0.3), Q = h - 0.62; B.box(a, 0, -h + i(0.3), b, i(0.1), Q, 'panel_grey', 'its cover', 'cover'); for (const x of [a + i(1.2), b - i(1.2)]) for (const z of [-h + i(1.5), -0.31, Q - i(1.2)]) B.turn([x, 0, z], 'y', [[-i(0.1), i(0.24)], [0, i(0.3)]], CHROME, "a cover's screw", 'cover'); }
    for (const x of [-1, 1]) for (const z of [-1, 1]) B.turn([x * (h - 0.35), 0, z * (h - 0.35)], 'y', [[H, i(0.19)], [yOf(272.58) - m[1], i(0.19)]], 'galv_deck', 'its rod to the slab', 'hanger');
  }
  { // v2.20.16 (the user: "The old build did have flow alarms ... verify in the reports first"): NIST NCSTAR 1-4C, 3.5 with figures 3-15, 3-16: each sprinkler flow detector is wired to a terminal cabinet beside it, that to the
    // annunciator (a flag falls) in the old HVAC computer room on Level B4, which prints it at the police desk on B1.  M-K-7 rev 15 has that room (control room, console, computer, typewriter) just outside the tower's southeast
    // corner.  v2.20.18 (the user: "why? did you confirm this?"): no: the report does not say by which box; now to the terminal strip cabinet, where E-A-4's note 7 ends the fire alarms' wires, no more to the pull box.  Ways: ASSUMED; riser A's goes concealed in the corridor's walls to riser B's cabinet
    const SRC = 'NIST NCSTAR 1-4C, 3.5, figure 3-15', fa = (name: string, pts: number[][], o: { clip?: boolean; tight?: boolean; hang?: number } = {}) => conduitRun(w, { name, size: '0.75', pts }, `${SRC}: ${name} (its way ASSUMED)`, `fa:b4:conduit:${name.replace(/[^\w-]+/g, '_')}`, 'fa:b4:conduit', { clip: true, hang: 8, ...o }, errors);
    for (const [n, p, d] of [['A', [-10.25, 269.4, -38.5], [0, 0, -1]], ['B', [3.667, 269.4, 47.55], [1, 0, 0]]] as [string, number[], V3][]) { const C = front(w, at(p), d, `${SRC}: the terminal cabinet of riser ${n}'s flow detector (its form and place ASSUMED)`, 'flowbox', 'fa:b4'), h = 0.25;
      C.collide = true; C.box(-h, -h, 0.003, h, h, 0.32, 'fa_red', 'its box', 'box'); C.collide = false; handle(w, C, 0, 0, 0.32, H => H.box(-h + i(0.15), -h + i(0.15), 0, h - i(0.15), h - i(0.15), i(0.08), 'fa_red', 'its cover', 'cover'), 'd', 1e-4, `the sprinklers' flow alarm, riser ${n}`, `FA-FLOW-${n}`, 'flow', true, 'FA'); for (const e of [-1, 1]) C.slotted([0, e * (h - i(0.55)), 0.32 + i(0.08)], 1, i(0.3), CHROME, "its cover's screw", 'cover');
      text(C, 'SPRINKLER', 0, i(0.55), i(0.55), i(4.6), 0.32 + i(0.08)); text(C, 'FLOW ALARM', 0, -i(0.35), i(0.55), i(4.6), 0.32 + i(0.08)); text(C, `RISER ${n}`, 0, -i(1.4), i(0.7), i(4), 0.32 + i(0.08)); }
    fa("riser A's flow detector to its terminal cabinet", [[-9.9, 272.15, -38.96], [-10.25, 272.15, -38.96], [-10.25, 272.15, -38.65], [-10.25, 269.66, -38.65]], { tight: true }); fa("riser B's flow detector to its terminal cabinet", [[6.25, 272.33, 46.08], [6.25, 272.64, 46.08], [3.76, 272.64, 46.08], [3.76, 272.64, 47.4], [3.76, 269.66, 47.4]], { tight: true });
    const X = 91.7; fa("the sprinklers' flow alarms to the terminal strip cabinet", [[3.76, 269.66, 47.7], [3.76, 272.36, 47.7], [3.76, 272.36, 50], [X, 272.36, 50], [X, 272.36, 93.9], [TS.x - 0.28, 272.36, 93.9], [TS.x - 0.28, TS.y + 3.6, 93.9]]);
  }
  tsc(w, [TS.x, yOf(TS.y), TS.z], TS.W, `B4's southeast corner (${E4} note 7: the fire pumps' and the reserve tanks' alarm wiring ends here; on the east outer wall between columns 257 and 259 as the sheet has it, its height ASSUMED)`, [-1, 0, 0]);
  if (errors.length) throw new Error(errors.join('\n')); void letter; void textWidth; void ({} as P2);
  return `B4: ${lamps} lights in the storage, ${(D.ceil as unknown[]).length} on the undersides, ${(D.wall as unknown[]).length} devices on the walls, 2 panelboards, the five cable conduits`;
}
