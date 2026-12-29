// TOWER A: B4's electrical work (v2.20.8).  E-A-4 rev 1 (12-18-67), its marks after E-A-1; closet C after E-A-86 rev 1 ("typical plan, sub-level #3"), its panels after E-A-115 rev 1; places: tools/plans/b4_elec_place.ts.
//   The storage's lights: two-lamp fixtures (type F1; their form B6's, ASSUMED) in pairs end to end, on two stems, one from the outlet box in the slab: the sheet draws their conduit concealed, so none shows.
//   Exposed is one thing alone, as the sheet has it: the five conduits of the fire communication and alarm cables, "run exposed at bottom level of steel", and from N 53'-7" to N 73'-7" "routed through sleeves in beams, 10" below
//   ref. fl. 274', 1'-0" O.C.": the beams 5705, 5335 and 5339 have these holes (5-AB2-38, a revision after fabrication), to the pull box in the southeast corner.
import D from '../../data/tower_a/b4_elec.json';
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import type { World } from '../world/world';
import { Kit } from '../gen/kit';
import { letter, textWidth } from '../gen/lettering';
import { openLater } from '../gen/openings';
import type { P2 } from '../gen/plate';
import { conduitRun, duplex, facePlate, feed, front, handle, panel, text, toggleSwitch, tsc, type Circuit } from './b6_elec';
import { COOL, DIM, lampholder, reflector, stemFittings } from './b6_lights';

const IN = 1 / 12, i = (v: number) => v * IN, UP: V3 = [0, 1, 0], O: V3 = [0, 0, 0], WHITE = 'enamel', CHROME = 'satin_chrome', WARM: V3 = [1.25, 0.93, 0.7], E4 = 'E-A-4 rev 1', LAY = 'elec:b4';
interface Light { x: number; z: number; n: number; circuit: string; y: number; stems: number[][] }
interface Wall { kind: string; at: number[]; out: number[]; circuit: string; what: string }
const at = (p: number[]): V3 => [p[0], yOf(p[1]), p[2]];

/** a light on the wall or the ceiling with a bulb: how it shines */
const bulb = (w: World, c: V3, n: V3, r: number, circuit: string, src: string) => { const u: V3 = Math.abs(n[1]) > 0.5 ? [r, 0, 0] : [0, r, 0], v: V3 = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]; w.emitter({ c, u, v, n, lumens: 1600, color: WARM, circuit, src }); };

export function buildB4Elec(w: World): string {
  const errors: string[] = []; let lamps = 0; const fed = new Set<string>();
  // ---------------------------------------------------------------- the storage's lights
  for (const f of D.lights as Light[]) {
    const src = `${E4}: ${f.n === 2 ? 'a pair of fixtures' : 'a fixture'}, type F1${f.circuit.startsWith('ERPC') ? '-E, on the emergency panel' : ''}, circuit ${f.circuit}`, n0 = w.solids.length;
    for (let k = 0; k < f.n; k++) { const K = new Kit(w, { o: [f.x + (f.n === 2 ? (k ? 1 : -1) * i(25.36) : 0), yOf(f.y), f.z], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, 'arch:light'); reflector(K, w); lamps++; }
    const K = new Kit(w, { o: [f.x, yOf(f.y), f.z], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, 'arch:light');
    if (f.n === 2) K.box(-i(1.27), i(4), -i(1.9), i(1.27), i(5.7), i(1.9), WHITE, 'the coupling between the two housings', 'housing');
    for (const [k, [s, top]] of f.stems.entries()) { const t = yOf(top) - yOf(f.y); K.turn([s, 0, 0], 'y', [[i(6.15), i(0.34)], [t - i(1.95), i(0.34)]], WHITE, 'its stem', 'stem'); K.turn([s, 0, 0], 'y', [[t - i(1), i(1.2)], [t - i(0.4), i(2)], [t, i(2)]], WHITE, k ? "its stem's canopy" : "its stem's canopy, over the outlet box in the slab", 'stem'); stemFittings(K, s, i(5.9), t - i(1)); }
    if (w.solids.length > n0) w.emitter({ c: K.at(0, 0, 0), u: [f.n * i(24.5), 0, 0], v: [0, 0, i(5.9)], n: [0, -1, 0], lumens: 4600 * DIM * f.n, color: COOL, circuit: f.circuit, src });
  }
  // ---------------------------------------------------------------- on the undersides: the plenums' vaportight lights, the closets' lampholders
  for (const c of D.ceil as { kind: string; at: number[]; circuit: string; what: string }[]) {
    const src = `${E4}: ${c.what}, circuit ${c.circuit} (its form ASSUMED)`, p = at(c.at);
    if (c.kind === 'vt') { const K = new Kit(w, { o: p, z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, `${LAY}:light`); K.turn(O, 'y', [[-i(1.1), i(2.3)], [0, i(2.3)]], 'cast_iron', 'its box', 'box'); K.turn(O, 'y', [[-i(2), i(1.9)], [-i(1.1), i(1.9)]], 'cast_iron', 'its collar', 'box'); K.turn(O, 'y', [[-i(5.6), i(1.1)], [-i(4.8), i(1.55)], [-i(2), i(1.6)]], 'lamp', 'its glass globe', 'lamp');
      for (const s of [-1, 1]) { K.box(s * i(1.85) - i(0.09), -i(6), -i(0.09), s * i(1.85) + i(0.09), -i(2), i(0.09), 'galv_deck', "its guard's wire", 'guard'); K.box(-i(0.09), -i(6), s * i(1.85) - i(0.09), i(0.09), -i(2), s * i(1.85) + i(0.09), 'galv_deck', "its guard's wire", 'guard'); } K.box(-i(1.94), -i(6.18), -i(0.09), i(1.94), -i(6), i(0.09), 'galv_deck', "its guard's wire", 'guard'); K.box(-i(0.09), -i(6.18), i(0.09), i(0.09), -i(6), i(1.94), 'galv_deck', "its guard's wire", 'guard'); K.box(-i(0.09), -i(6.18), -i(1.94), i(0.09), -i(6), -i(0.09), 'galv_deck', "its guard's wire", 'guard');
      bulb(w, [p[0], p[1] - i(5.8), p[2]], [0, -1, 0], i(1.2), c.circuit, src); }
    else { const o: V3 = [p[0], p[1] - i(0.12), p[2]], K = new Kit(w, { o, z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, 'arch:light'); K.turn(O, 'y', [[0, i(3.05)], [i(0.12), i(3.05)]], WHITE, 'the plate over its outlet box', 'holder'); lampholder(K, 'y'); bulb(w, [p[0], o[1] - i(7.3), p[2]], [0, -1, 0], i(1.3), c.circuit, src); }
  }
  // ---------------------------------------------------------------- on the walls
  for (const [n, s] of (D.wall as Wall[]).entries()) {
    const src = `${E4}: ${s.what}${s.circuit ? `, circuit ${s.circuit}` : ''} (its height ASSUMED)`, K = front(w, at(s.at), s.out as V3, src, s.kind === 'lamp' ? 'light' : /switch|key|pilot|swrec/.test(s.kind) ? 'switch' : s.kind === 'station' || s.kind === 'phone' ? 'fire' : 'receptacle', LAY), id = `B4-SW-${n}`;
    const wide = (hw: number, what: string) => facePlate(K, 0, 0, hw, i(2.2), 0.002, CHROME, what, 'switch');
    if (s.kind === 'duplex') duplex(K, 0, 0, 0.002);
    else if (s.kind === 'clean') {   // E-A-1: "single receptacle, 20A, 125V, grounding type in flush plate with hinged flush flap"
      const f = facePlate(K, 0, 0, i(1.4), i(2.2), 0.002, CHROME, 'its plate', 'outlet'); K.box(-i(1), -i(1.05), f, i(1), i(1.05), f + i(0.09), CHROME, 'its flap, shut', 'outlet'); K.turn([0, i(1.14), f + i(0.09)], 'z', [[-i(0.95), i(0.08)], [i(0.95), i(0.08)]], CHROME, "its flap's hinge", 'outlet'); K.box(-i(0.3), -i(1), f + i(0.09), i(0.3), -i(0.84), f + i(0.17), CHROME, "its flap's lip", 'outlet'); for (const e of [-1, 1]) K.slotted([0, e * i(1.72), f], 1, i(0.27), CHROME, "its plate's screw", 'outlet');
    } else if (s.kind === 'switch') { toggleSwitch(w, K, 0, 0, 0.002, s.what, id, true); }
    else if (s.kind === 'switch2') { for (const e of [-1, 1]) toggleSwitch(w, K, e * i(1.06), 0, 0.002, `${s.what}, ${e < 0 ? 'half' : 'the other half'}`, `${id}${e < 0 ? 'a' : 'b'}`, true); }
    else if (s.kind === 'swrec') { toggleSwitch(w, K, -i(1.07), 0, 0.002, s.what, id, true); duplex(K, i(1.07), 0, 0.002); }
    else if (s.kind === 'pilot') {   // "SP": switch and pilot light combination
      toggleSwitch(w, K, -i(1.07), 0, 0.002, s.what, id, true); const f = facePlate(K, i(1.07), 0, i(1.02), i(1.95), 0.002, CHROME, "its pilot light's plate", 'switch'); K.turn([i(1.07), 0, f], 'd', [[0, i(0.42)], [i(0.1), i(0.42)], [i(0.16), i(0.36)]], CHROME, "its pilot light's bezel", 'switch'); K.turn([i(1.07), 0, f + i(0.16)], 'd', [[0, i(0.3)], [i(0.12), i(0.27)], [i(0.2), i(0.15)]], 'exit_red', 'its pilot light', `glow:${s.circuit}`);
    } else if (s.kind === 'key2') { const f = wide(i(2.3), "the key switches' plate"); for (const e of [-1, 1]) { K.turn([e * i(1.05), 0, f], 'd', [[0, i(0.5)], [i(0.12), i(0.5)], [i(0.18), i(0.44)]], CHROME, "a key switch's face", 'switch'); K.box(e * i(1.05) - i(0.035), -i(0.27), f + i(0.18), e * i(1.05) + i(0.035), i(0.27), f + i(0.2), 'black_paint', "a key switch's keyway", 'switch'); text(K, 'ON', e * i(1.05), i(0.72), i(0.24), i(0.8), f, 'black_paint'); text(K, 'OFF', e * i(1.05), -i(0.98), i(0.24), i(0.9), f, 'black_paint'); } for (const e of [-1, 1]) K.slotted([0, e * i(1.72), f], 1, i(0.27), CHROME, "its plate's screw", 'switch'); }
    else if (s.kind === 'lamp') { K.box(-i(2.04), -i(2.04), 0.002, i(2.04), i(2.04), i(1.6), 'conduit_paint', 'its outlet box, 4"', 'box'); const L = new Kit(w, { ...K.f, o: K.at(0, 0, i(1.6)), d: [-K.f.d[0], 0, -K.f.d[2]] }, src, `${LAY}:light`); lampholder(L, 'd'); bulb(w, K.at(0, 0, i(1.6 + 7.2)), K.f.d, i(1.3), s.circuit, src); }
    else if (s.kind === 'station') {   // E-A-1: "flush wall mounted outlying public fire alarm communication station"; its form and words B6's (E-A-98, E-A-130)
      K.box(-0.34, -0.48, 0.003, 0.34, 0.48, i(0.16), 'fa_red', 'its plate, flush on the wall', 'cover'); const f = i(0.16); for (const [t, y] of [['PUBLIC EMERGENCY', 0.36], ['STATION', 0.255]] as [string, number][]) text(K, t, 0, y - i(0.28), i(0.55), i(7), f); K.turn([0, 0.06, f], 'd', [[0, i(1.35)], [i(0.06), i(1.35)]], 'black_paint', "its speaker's screen", 'cover'); for (let a = -3; a <= 3; a++) K.box(-i(1.15), 0.06 + a * i(0.32) - i(0.05), f + i(0.06), i(1.15), 0.06 + a * i(0.32) + i(0.05), f + i(0.11), 'fa_red', "a bar before its speaker", 'cover');
      K.turn([0, -0.2, f], 'd', [[0, i(1.1)], [i(0.15), i(1.1)]], CHROME, "its button's ring", 'button'); handle(w, K, 0, -0.2, f + i(0.15), H => { H.turn(O, 'd', [[0, i(0.8)], [i(0.4), i(0.8)], [i(0.5), i(0.72)]], 'valve_wheel', 'its red button', 'button'); H.box(-i(0.55), -i(0.07), i(0.5), i(0.55), i(0.07), i(0.57), 'enamel', "its button's bar", 'button'); }, 'd', 0.25, 'the public emergency station, B4', 'FA-STATION-B4', 'station', false, 'FA'); for (const a of [-1, 1]) for (const b of [-1, 1]) K.slotted([a * 0.29, b * 0.43, f], 1, i(0.32), CHROME, 'its screw', 'cover');
    } else if (s.kind === 'phone') {   // E-A-1: "standpipe fire line signaling system: outlying station": a telephone behind a red door
      const W2 = 0.33, H2 = 0.43, d0 = 0.36; K.box(-W2, -H2, 0.003, W2, H2, d0 - i(0.12), 'fa_red', 'its cabinet', 'box'); K.box(-W2 + i(0.12), -H2 + i(0.12), d0 - i(0.12), W2 - i(0.12), H2 - i(0.12), d0, 'fa_red', 'its door, shut', 'cover'); for (const e of [-1, 1]) K.turn([-W2 - i(0.18), e * 0.28, d0 - i(0.2)], 'y', [[-i(1), i(0.16)], [i(1), i(0.16)]], CHROME, "its door's hinge", 'cover'); K.turn([W2 - i(1.1), 0, d0], 'd', [[0, i(0.45)], [i(0.12), i(0.45)], [i(0.12), i(0.22)], [i(0.5), i(0.22)], [i(0.62), i(0.3)]], CHROME, "its door's pull", 'cover');
      for (const [t, y, h] of [['FIRE LINE', 0.26, 0.9], ['TELEPHONE', 0.15, 0.9], ['FIRE DEPARTMENT USE ONLY', -0.3, 0.42]] as [string, number, number][]) text(K, t, -i(0.4), y, i(h), i(6), d0);
    }
    if (/switch|pilot|swrec/.test(s.kind) && !fed.has(s.circuit)) fed.add(s.circuit);
  }
  // ---------------------------------------------------------------- closet C
  const where = 'closet C, sub-level 3 (E-A-86 rev 1, E-A-115 rev 1)', sp = (n: number[], a = 20): Circuit[] => n.map(k => [k, a, 1, 'spare']), by = (L: Circuit[]) => L.sort((a, b) => a[0] - b[0]);
  panel(w, 'LPCSL3A', 'LPCSL3A', [7.65, yOf(267), 1.965], [0, 0, 1], 1.5, 0.46, by([...[2, 4, 6, 8, 10, 12, 14].map((n): Circuit => [n, 20, 1, 'tenant storage lighting']), ...[1, 3].map((n): Circuit => [n, 20, 1, 'corridor lighting']), ...sp([5, 7, 9, 11, 13, 15, 16, 17, 18])]), '480/277 V, 100 A mains, a 100 A switch with 60 A fuses', 'its main switch, 100 A', 'F-LCAL-5', where);
  panel(w, 'RPCSL3A', 'RPCSL3A', [5.78, yOf(267), 1.965], [0, 0, 1], 1.5, 0.46, by([...[1, 2, 3, 4].map((n): Circuit => [n, 15, 1, 'tenant storage receptacles']), ...[5, 7, 9].map((n): Circuit => [n, 15, 1, 'A.C. plenum lighting']), ...[6, 8, 10].map((n): Circuit => [n, 20, 1, 'cleaning receptacles']), ...sp([11, 12, 13, 15, 17], 15), [14, 50, 3, 'spare']]), '120/208 V, 100 A mains, a 100 A switch with 70 A fuses', 'its main switch, 100 A', 'F-LCAL-15', where);
  feed(w, 'B4-corridor', 'LPCSL3A-1'); for (const n of [4, 5, 6, 7, 9]) feed(w, `ERPCSL2A-${n}`, 'EMERGENCY');
  const K = (o: V3, src: string, tag: string) => new Kit(w, { o, z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, `${LAY}:${tag}`);
  { const B = K([10.17, yOf(270.6), 6.6], `E-A-86 rev 1: the communication pull box (C.P.B.) of ${where} (its height ASSUMED)`, 'pullbox'), h = i(3.8); B.collide = true; B.box(-h, 0, -h, h, 1, h, 'panel_grey', 'its box', 'box'); B.collide = false; B.box(-h + i(0.2), i(0.4), -h - i(0.08), h - i(0.2), 1 - i(0.4), -h, 'panel_grey', 'its cover', 'cover'); for (const a of [-1, 1]) for (const b of [0.1, 0.9]) B.turn([a * (h - i(0.8)), b, -h - i(0.08)], 'd', [[-i(0.1), i(0.2)], [0, i(0.24)]], CHROME, "its cover's screw", 'cover'); }
  const run = (name: string, size: string, pts: number[][], src: string, o: { hang?: number; clip?: boolean } = {}) => conduitRun(w, { name, size, pts }, src, `${LAY}:conduit:${name.replace(/[^\w-]+/g, '_')}`, `${LAY}:conduit`, { clip: false, ...o }, errors);
  run('the communication riser, over', '1.5', [[10.17, 271.6, 6.6], [10.17, 275.2, 6.6]], `E-A-86 rev 1: 1 1/2" conduit from the C.P.B. of ${where}, up`);
  run('the emergency feeder of closet C', '4', [[6.6, 260.1, 3.9], [5.85, 260.1, 3.9], [5.85, 260.1, 5.9], [5.85, 275.2, 5.9]], `E-A-86 rev 1: "4-500 MCM & 1 #2 (grd.) 4" C." through ${where}, from B6's pull box (5" east of its place on the sheet: column 804's block)`);
  for (const [n, x, y, z] of [['LPCSL3A', 8.1, 271.9, 4.35], ['RPCSL3A', 6.2, 271.5, 4.65]] as [string, number, number, number][]) run(`the feeder of ${n}`, '2', [[x, 270.62, 2.18], [x, y, 2.18], [x, y, z], [11.62, y, z], [11.62, 275.2, z]], `E-A-86 rev 1: the feeder ${n[0] === 'L' ? 'F-LCAL-5' : 'F-LCAL-15'} of ${n}, from above (its size and way ASSUMED)`);
  // ---------------------------------------------------------------- the five cable conduits to the southeast corner
  const c0 = (x: number, z: number) => [(x + z), (x - z)], S2 = Math.SQRT1_2, BX = { n: 141.02 - 1.65 - 0.01, o: -0.39, h: 1.65 }, H1 = 272.02, H2 = 273.1667, CAB = ['120 #16 in 3" C.', '120 pairs of cables', '120 pairs of cables', '120 pairs of cables', '48 pairs of cables']; void c0;
  for (let k = 0; k < 5; k++) {
    const xs = 11.72 + 0.4 * k, z1 = 14.95 - 0.46 * k /* (v2.20.9: 1'-5" south of its place on E-A-4, which only draws it: the sprinklers' main lies at N 90'-11 1/2", written) */, X = 90.3335 + k, off = BX.o + (k - 2) * 0.5, zt = X - off / S2, face = BX.n - BX.h, end = [(face + off) * S2, (face - off) * S2], name = `the fire communication cables ${k + 1}`;
    const src = `${E4}: ${CAB[k]}, "run exposed at bottom level of steel", through the beams by their sleeves "10" below ref. fl. 274', 1'-0" O.C." (3" conduit; its height off the encased steel, its way out of the shaft ASSUMED)`;
    run(name, '3', [[xs, 275.2, 5.5], [xs, H1, 5.5], [xs, H1, z1], [X, H1, z1], [X, H1, 23.6], [X, H2, 23.6 + 1.0], [X, H2, 53.4], [X, H1, 54.4], [X, H1, zt], [end[0], H1, end[1]]], src, { hang: 8, clip: k < 4 });
  }
  for (const z of [30, 40, 50]) for (let k = 0; k < 5; k++) openLater(w, { k: 2, c: [90.3335 + k, yOf(H2), z], from: z - 0.75, to: z + 0.75, round: { n: 16, r: i(1.79) }, on: s => /^arch:b3:casing/.test(s.tag) });   // (the steel's concrete poured round their five sleeves)
  { // the pull box: "for future extension to control center rm.", set to the corner's skew wall
    const m: V3 = [(BX.n + BX.o) * S2, yOf(271.6), (BX.n - BX.o) * S2], B = new Kit(w, { o: m, z: [S2, 0, -S2], y: UP, d: [S2, 0, S2] }, `${E4}: "pull box for future extension to control center rm., see wiring diagram on dwg. E-A-98" (its height and how it hangs ASSUMED)`, `${LAY}:pullbox`), h = BX.h, H = 0.9;
    B.collide = true; B.box(-h, i(0.1), -h, h, H, h, 'panel_grey', 'its box', 'box'); B.collide = false; for (const s of [-1, 1]) { const a = s < 0 ? -h + i(0.3) : i(0.15), b = s < 0 ? -i(0.15) : h - i(0.3); B.box(a, 0, -h + i(0.3), b, i(0.1), h - i(0.3), 'panel_grey', 'its cover', 'cover'); for (const x of [a + i(1.2), b - i(1.2)]) for (const z of [-h + i(1.5), 0, h - i(1.5)]) B.turn([x, 0, z], 'y', [[-i(0.1), i(0.24)], [0, i(0.3)]], CHROME, "a cover's screw", 'cover'); }
    for (const x of [-1, 1]) for (const z of [-1, 1]) B.turn([x * (h - 0.35), 0, z * (h - 0.35)], 'y', [[H, i(0.19)], [yOf(272.58) - m[1], i(0.19)]], 'galv_deck', 'its rod to the slab', 'hanger');
  }
  tsc(w, [102.07, yOf(267), 92.75], 1.7, `B4's southeast corner (${E4} note 7: the fire pumps' and the reserve tanks' alarm wiring ends here)`, [-1, 0, 0]);
  if (errors.length) throw new Error(errors.join('\n')); void letter; void textWidth; void ({} as P2);
  return `B4: ${lamps} lights in the storage, ${(D.ceil as unknown[]).length} on the undersides, ${(D.wall as unknown[]).length} devices on the walls, 2 panelboards, the five cable conduits`;
}
