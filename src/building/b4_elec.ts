// TOWER A: B4's electrical work (v2.20.8).  E-A-4 rev 1 (12-18-67), its marks after E-A-1; closet C after E-A-86 rev 1 ("typical plan, sub-level #3"), its panels after E-A-115 rev 1; places: tools/plans/b4_elec_place.ts.
//   The storage's lights: two-lamp fixtures (type F1; their form B6's, ASSUMED) in pairs end to end, on two stems, one from the outlet box in the slab: the sheet draws their conduit concealed.
//   v2.20.14 (the user: "lights n such are missing conduits again"): the storage is bare, so are its conduits: from box to box over the lights, right under B3's beams (tools/plans/b4_wires.py: which light is joined
//   to which is E-A-4's, the ways ASSUMED); a box on the wall over each switch, one conduit down to it; the receptacles' come up out of the floor ("concealed in floor"); the pits' are exposed on the sheet itself.
//   v2.20.13: the 1967 alarm's devices (its station, its five cables in conduits to the southeast corner, their pull box and terminals) are not built: the whole system was torn out and made new after 1993
//   (WTC-861.082; the user, 2026-12-29).  No sheet of the new one shows B4: its telephone in Stairway B and a manual station at each stair's entrance (NIST NCSTAR 1-4C) are B6's kind, their places ASSUMED.
//   Which lights hang on which switch: the small letters beside them on E-A-4 (LAMPS below).
import D from '../../data/tower_a/b4_elec.json';
import N from '../../data/tower_a/b4_wires.json';
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import type { World } from '../world/world';
import { Kit } from '../gen/kit';
import { letter, textWidth } from '../gen/lettering';
import type { P2 } from '../gen/plate';
import { conduitRun, duplex, facePlate, feed, front, handle, mitred, panel, text, toggleSwitch, type Circuit } from './b6_elec';
import { pullStation, wallPhone } from './b6_fire';
import { keyIn } from '../gen/hardware';
import { COOL, DIM, lampholder, reflector, stemFittings } from './b6_lights';

const IN = 1 / 12, i = (v: number) => v * IN, UP: V3 = [0, 1, 0], O: V3 = [0, 0, 0], WHITE = 'enamel', CHROME = 'satin_chrome', WARM: V3 = [1.25, 0.93, 0.7], E4 = 'E-A-4 rev 1', LAY = 'elec:b4';
interface Light { x: number; z: number; n: number; circuit: string; y: number; stems: number[][] }
interface Wall { kind: string; at: number[]; out: number[]; circuit: string; what: string }
const at = (p: number[]): V3 => [p[0], yOf(p[1]), p[2]];

/** a light on the wall or the ceiling with a bulb: how it shines */
const bulb = (w: World, c: V3, n: V3, r: number, circuit: string, src: string) => { const u: V3 = Math.abs(n[1]) > 0.5 ? [r, 0, 0] : [0, r, 0], v: V3 = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]; w.emitter({ c, u, v, n, lumens: 1600, color: WARM, circuit, src }); };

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
  const errors: string[] = []; let lamps = 0;
  // ---------------------------------------------------------------- the storage's lights
  for (const f of D.lights as Light[]) {
    const src = `${E4}: ${f.n === 2 ? 'a pair of fixtures' : 'a fixture'}, type F1${f.circuit.startsWith('ERPC') ? '-E, on the emergency panel' : ''}, circuit ${f.circuit}`, n0 = w.solids.length;
    for (let k = 0; k < f.n; k++) { const K = new Kit(w, { o: [f.x + (f.n === 2 ? (k ? 1 : -1) * i(25.36) : 0), yOf(f.y), f.z], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, 'arch:light'); reflector(K, w); lamps++; }
    const K = new Kit(w, { o: [f.x, yOf(f.y), f.z], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, 'arch:light');
    if (f.n === 2) K.box(-i(1.27), i(4), -i(1.9), i(1.27), i(5.7), i(1.9), WHITE, 'the coupling between the two housings', 'housing');
    for (const [k, [s, top]] of f.stems.entries()) { const t = yOf(top) - yOf(f.y); K.turn([s, 0, 0], 'y', [[i(6.15), i(0.34)], [t - i(1.95), i(0.34)]], WHITE, 'its stem', 'stem'); K.turn([s, 0, 0], 'y', [[t - i(1), i(1.2)], [t - i(0.4), i(2)], [t, i(2)]], WHITE, k ? "its stem's canopy" : "its stem's canopy, over the outlet box in the slab", 'stem'); stemFittings(K, s, i(5.9), t - i(1)); }
    if (w.solids.length > n0) w.emitter({ c: K.at(0, 0, 0), u: [f.n * i(24.5), 0, 0], v: [0, 0, i(5.9)], n: [0, -1, 0], lumens: 4600 * DIM * f.n, color: COOL, circuit: LAMPS(f.circuit, f.x, f.z), src });
  }
  // ---------------------------------------------------------------- on the undersides: the plenums' vaportight lights, the closets' lampholders
  const VT = new Map((N.vt as number[][]).map(v => [v[0], v]));
  for (const [n, c] of (D.ceil as { kind: string; at: number[]; circuit: string; what: string }[]).entries()) {
    const src = `${E4}: ${c.what}, circuit ${c.circuit} (its form ASSUMED)`, vt = c.kind === 'vt' ? VT.get(n)! : null, p: V3 = vt ? [vt[1], yOf(N.box[2]) - i(1.18), vt[2]] : at(c.at);
    if (vt) { const K = new Kit(w, { o: p, z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, `${LAY}:light`); K.turn(O, 'y', [[-i(1.1), i(2.3)], [i(1.18), i(2.3)]], 'cast_iron', 'its box, on the conduit', 'box'); K.turn(O, 'y', [[-i(2), i(1.9)], [-i(1.1), i(1.9)]], 'cast_iron', 'its collar', 'box'); K.turn(O, 'y', [[-i(5.6), i(1.1)], [-i(4.8), i(1.55)], [-i(2), i(1.6)]], 'lamp', 'its glass globe', 'lamp');
      for (const s of [-1, 1]) { K.box(s * i(1.85) - i(0.09), -i(6), -i(0.09), s * i(1.85) + i(0.09), -i(2), i(0.09), 'galv_deck', "its guard's wire", 'guard'); K.box(-i(0.09), -i(6), s * i(1.85) - i(0.09), i(0.09), -i(2), s * i(1.85) + i(0.09), 'galv_deck', "its guard's wire", 'guard'); } K.box(-i(1.94), -i(6.18), -i(0.09), i(1.94), -i(6), i(0.09), 'galv_deck', "its guard's wire", 'guard'); K.box(-i(0.09), -i(6.18), i(0.09), i(0.09), -i(6), i(1.94), 'galv_deck', "its guard's wire", 'guard'); K.box(-i(0.09), -i(6.18), -i(1.94), i(0.09), -i(6), -i(0.09), 'galv_deck', "its guard's wire", 'guard');
      bulb(w, [p[0], p[1] - i(5.8), p[2]], [0, -1, 0], i(1.2), LAMPS(c.circuit, p[0], p[2]), src); }
    else { const bare = !/janitor/.test(c.what), o: V3 = [p[0], p[1] - i(0.12) - (bare ? i(2.04) : 0), p[2]], K = new Kit(w, { o, z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, 'arch:light'); if (bare) K.box(-i(2.04), i(0.12), -i(2.04), i(2.04), i(2.14), i(2.04), 'conduit_paint', 'its outlet box, 4", on the slab', 'holder'); K.turn(O, 'y', [[0, i(3.05)], [i(0.12), i(3.05)]], WHITE, 'the plate over its outlet box', 'holder'); lampholder(K, 'y'); bulb(w, [p[0], o[1] - i(7.3), p[2]], [0, -1, 0], i(1.3), LAMPS(c.circuit, p[0], p[2]), src); }
  }
  // ---------------------------------------------------------------- on the walls
  for (const [n, s] of (D.wall as Wall[]).entries()) {
    const src = `${E4}: ${s.what}${s.circuit ? `, circuit ${s.circuit}` : ''} (its height ASSUMED)`, bare = BARE(n, s.kind), a0 = at(s.at), K = front(w, bare ? [a0[0] + s.out[0] * i(2), a0[1], a0[2] + s.out[2] * i(2)] : a0, s.out as V3, src, s.kind === 'lamp' ? 'light' : /switch|key|pilot|swrec/.test(s.kind) ? 'switch' : 'receptacle', LAY), id = `B4-SW-${n}`;
    const wide = (hw: number, what: string) => facePlate(K, 0, 0, hw, i(2.2), 0.002, CHROME, what, 'switch');
    if (bare) { const hw = i(/2|swrec|pilot/.test(s.kind) ? 2.25 : 1.4); K.box(-hw, -i(2.3), -i(2) + 0.002, hw, i(2.3), 0.002, 'conduit_paint', 'its box, on the wall', 'box'); }
    if (s.kind === 'duplex') duplex(K, 0, 0, 0.002);
    else if (s.kind === 'clean') {   // E-A-1: "single receptacle, 20A, 125V, grounding type in flush plate with hinged flush flap"
      const f = facePlate(K, 0, 0, i(1.4), i(2.2), 0.002, CHROME, 'its plate', 'outlet'); K.box(-i(1), -i(1.05), f, i(1), i(1.05), f + i(0.09), CHROME, 'its flap, shut', 'outlet'); K.turn([0, i(1.14), f + i(0.09)], 'z', [[-i(0.95), i(0.08)], [i(0.95), i(0.08)]], CHROME, "its flap's hinge", 'outlet'); K.box(-i(0.3), -i(1), f + i(0.09), i(0.3), -i(0.84), f + i(0.17), CHROME, "its flap's lip", 'outlet'); for (const e of [-1, 1]) K.slotted([0, e * i(1.72), f], 1, i(0.27), CHROME, "its plate's screw", 'outlet');
    } else if (s.kind === 'switch') { toggleSwitch(w, K, 0, 0, 0.002, s.what, id, true); }
    else if (s.kind === 'switch2') { for (const e of [-1, 1]) toggleSwitch(w, K, e * i(1.06), 0, 0.002, `${s.what}, ${e < 0 ? 'the south rows' : 'the north rows'}`, `${id}${e < 0 ? 'a' : 'b'}`, true); }
    else if (s.kind === 'swrec') { toggleSwitch(w, K, -i(1.07), 0, 0.002, s.what, id, true); duplex(K, i(1.07), 0, 0.002); }
    else if (s.kind === 'pilot') {   // "SP": switch and pilot light combination
      toggleSwitch(w, K, -i(1.07), 0, 0.002, s.what, id, true); const f = facePlate(K, i(1.07), 0, i(1.02), i(1.95), 0.002, CHROME, "its pilot light's plate", 'switch'); K.turn([i(1.07), 0, f], 'd', [[0, i(0.42)], [i(0.1), i(0.42)], [i(0.16), i(0.36)]], CHROME, "its pilot light's bezel", 'switch'); K.turn([i(1.07), 0, f + i(0.16)], 'd', [[0, i(0.3)], [i(0.12), i(0.27)], [i(0.2), i(0.15)]], 'exit_red', 'its pilot light', `glow:${LAMPS(s.circuit, s.at[0], s.at[2])}`);
    } else if (s.kind === 'key2') {   // "S k S k": two switches worked by a key, their keys in them (as the lock-outs' are)
      const f = wide(i(2.3), "the key switches' plate"); for (const e of [-1, 1]) { const Z = e * i(1.05); K.turn([Z, 0, f], 'd', [[0, i(0.5)], [i(0.12), i(0.5)], [i(0.18), i(0.44)]], CHROME, "a key switch's face", 'switch'); text(K, 'ON', Z, i(0.72), i(0.24), i(0.8), f, 'black_paint'); text(K, 'OFF', Z + i(0.86) * e, -i(0.12), i(0.2), i(0.5), f, 'black_paint');
        handle(w, K, Z, 0, f + i(0.18), H => { H.turn(O, 'd', [[0, i(0.34)], [i(0.06), i(0.34)]], CHROME, "a key switch's plug", 'switch'); keyIn(H, i(0.06), 'brass', 'its key', 'switch'); }, 'd', 0.25 * e, `${s.what}: ${e < 0 ? 'the south part' : 'the north part'}`, `${id}${e < 0 ? 'a' : 'b'}`, 'switch', true); }
      for (const e of [-1, 1]) K.slotted([0, e * i(1.72), f], 1, i(0.27), CHROME, "its plate's screw", 'switch'); }
    else if (s.kind === 'lamp') { K.box(-i(2.04), -i(2.04), 0.002, i(2.04), i(2.04), i(1.7), 'conduit_paint', 'its outlet box, 4"', 'box'); const L = new Kit(w, { ...K.f, o: K.at(0, 0, i(1.7)), d: [-K.f.d[0], 0, -K.f.d[2]] }, src, `${LAY}:light`); lampholder(L, 'd'); bulb(w, K.at(0, 0, i(1.7 + 7.2)), K.f.d, i(1.3), LAMPS(s.circuit, s.at[0], s.at[2]), src); }
    for (const [lampsOf, pole, breaker] of BREAKS[n] ?? []) { feed(w, lampsOf, `${id}${pole}`); feed(w, `${id}${pole}`, breaker); }
    if (/switch|key|pilot|swrec/.test(s.kind) && !BREAKS[n]) errors.push(`${id}, ${s.what}: nothing hangs on it`);
  }
  // ---------------------------------------------------------------- their conduits (tools/plans/b4_wires.py)
  { const [h, b0, b1] = N.box, src = `${E4}: which light is joined to which; exposed, their ways ASSUMED`, box = (x: number, z: number, what: string) => { const K = new Kit(w, { o: [x, yOf(b0), z], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, `${LAY}:wire`); K.box(-h, 0, -h, h, b1 - b0, h, 'conduit_paint', what, 'box'); return K; };
    for (const [k, x, z] of N.lights as number[][]) { const K = box(x, z, "a light's box, 4\" square"), top = yOf((D.lights as Light[])[k].y) + i(5.91); K.turn([0, 0, 0], 'y', [[top - yOf(b0), i(0.52)], [0, i(0.52)]], 'conduit_paint', "a nipple from a light's box down to its housing", 'nipple'); }
    for (const [x, z] of N.walls as number[][]) box(x, z, "a box over a switch"); for (const [x, z] of N.free as number[][]) box(x, z, 'a box');
    for (const [k, [name, pts]] of ([...N.runs, ...N.down] as [string, number[][]][]).entries()) {
      const into = (v: number[]) => (N.walls as number[][]).some(([x, z, n]) => { const o = (D.wall as Wall[])[n].out; return Math.hypot(v[0] - x, v[2] - z) < 0.3 && (v[0] - x) * o[0] + (v[2] - z) * o[2] < -0.1; }); if (into(pts[0])) pts.reverse();   // (out of the back of a box on the wall, straight into the wall: no locknut to be seen)
      const wall = /into the wall/.test(name) || into(pts[pts.length - 1]), [p, q] = pts.slice(-2), l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), e = wall ? q : q.map((v, j) => v + (p[j] - v) / l * i(0.5));
      conduitRun(w, { name, size: '0.75', pts: [...pts.slice(0, -1), e] }, `${src}: ${name}`, `${LAY}:wire:${k}`, `${LAY}:wire`, { hang: 10, clip: true }, errors);
      if (!wall) mitred(w, [at(e), at(q)], i(0.56), 'conduit_paint', `${src}: its locknut and bushing`, `${LAY}:wire:hub`);
    } }
  // ---------------------------------------------------------------- the fire alarm made new after 1993: its telephone in Stairway B, a manual station at each stair's entrance
  wallPhone(w, { at: [25.4163, 268.5, -7.7], out: [-1, 0, 0] }, "E-A-4 rev 1: the fire line's outlying telephone station in Stairway B (its form B6's, ASSUMED)", 'b4', "the fire line's telephone in Stairway B", 'FA-PHONE-B4', ['FIRE LINE', 'TELEPHONE']);
  for (const q of [{ n: 'Stairway B, B4', at: [2.9997, 268, -11.2], out: [-1, 0, 0] }, { n: 'Stair J-4, B4', at: [67.1, 268, -93.5837], out: [0, 0, 1] }]) pullStation(w, q, 'b4');
  // ---------------------------------------------------------------- closet C
  const where = 'closet C, sub-level 3 (E-A-86 rev 1, E-A-115 rev 1)', sp = (n: number[], a = 20): Circuit[] => n.map(k => [k, a, 1, 'spare']), by = (L: Circuit[]) => L.sort((a, b) => a[0] - b[0]);
  panel(w, 'LPCSL3A', 'LPCSL3A', [7.65, yOf(267), 1.965], [0, 0, 1], 1.5, 0.46, by([...[2, 4, 6, 8, 10, 12, 14].map((n): Circuit => [n, 20, 1, 'tenant storage lighting']), ...[1, 3].map((n): Circuit => [n, 20, 1, 'corridor lighting']), ...sp([5, 7, 9, 11, 13, 15, 16, 17, 18])]), '480/277 V, 100 A mains, a 100 A switch with 60 A fuses', 'its main switch, 100 A', 'F-LCAL-5', where);
  panel(w, 'RPCSL3A', 'RPCSL3A', [5.78, yOf(267), 1.965], [0, 0, 1], 1.5, 0.46, by([...[1, 2, 3, 4].map((n): Circuit => [n, 15, 1, 'tenant storage receptacles']), ...[5, 7, 9].map((n): Circuit => [n, 15, 1, 'A.C. plenum lighting']), ...[6, 8, 10].map((n): Circuit => [n, 20, 1, 'cleaning receptacles']), ...sp([11, 12, 13, 15, 17], 15), [14, 50, 3, 'spare']]), '120/208 V, 100 A mains, a 100 A switch with 70 A fuses', 'its main switch, 100 A', 'F-LCAL-15', where);
  for (const n of [4, 5, 6, 7, 9]) feed(w, `ERPCSL2A-${n}`, 'EMERGENCY');
  const K = (o: V3, src: string, tag: string) => new Kit(w, { o, z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, `${LAY}:${tag}`);
  { const B = K([10.17, yOf(270.6), 6.6], `E-A-86 rev 1: the communication pull box (C.P.B.) of ${where} (its height ASSUMED)`, 'pullbox'), h = i(3.8); B.collide = true; B.box(-h, 0, -h, h, 1, h, 'panel_grey', 'its box', 'box'); B.collide = false; B.box(-h + i(0.2), i(0.4), -h - i(0.08), h - i(0.2), 1 - i(0.4), -h, 'panel_grey', 'its cover', 'cover'); for (const a of [-1, 1]) for (const b of [0.1, 0.9]) B.turn([a * (h - i(0.8)), b, -h - i(0.08)], 'd', [[-i(0.1), i(0.2)], [0, i(0.24)]], CHROME, "its cover's screw", 'cover'); }
  const run = (name: string, size: string, pts: number[][], src: string, o: { hang?: number; clip?: boolean } = {}) => conduitRun(w, { name, size, pts }, src, `${LAY}:conduit:${name.replace(/[^\w-]+/g, '_')}`, `${LAY}:conduit`, { clip: false, ...o }, errors);
  run('the communication riser, over', '1.5', [[10.17, 271.6, 6.6], [10.17, 275.2, 6.6]], `E-A-86 rev 1: 1 1/2" conduit from the C.P.B. of ${where}, up`);
  run('the emergency feeder of closet C', '4', [[6.6, 260.1, 3.9], [5.85, 260.1, 3.9], [5.85, 260.1, 5.9], [5.85, 275.2, 5.9]], `E-A-86 rev 1: "4-500 MCM & 1 #2 (grd.) 4" C." through ${where}, from B6's pull box (5" east of its place on the sheet: column 804's block)`);
  for (const [n, x, y, z] of [['LPCSL3A', 8.1, 271.9, 4.35], ['RPCSL3A', 6.2, 271.5, 4.65]] as [string, number, number, number][]) run(`the feeder of ${n}`, '2', [[x, 270.62, 2.18], [x, y, 2.18], [x, y, z], [11.62, y, z], [11.62, 275.2, z]], `E-A-86 rev 1: the feeder ${n[0] === 'L' ? 'F-LCAL-5' : 'F-LCAL-15'} of ${n}, from above (its size and way ASSUMED)`);
  if (errors.length) throw new Error(errors.join('\n')); void letter; void textWidth; void ({} as P2);
  return `B4: ${lamps} lights in the storage, ${(D.ceil as unknown[]).length} on the undersides, ${(D.wall as unknown[]).length} devices on the walls, 2 panelboards`;
}
