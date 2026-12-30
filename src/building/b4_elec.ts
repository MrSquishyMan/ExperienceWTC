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
import { conduitRun, duplex, facePlate, feed, front, handle, mitred, panel, text, toggleSwitch, tsc, type Circuit } from './b6_elec';
import { breakGlass } from './break_glass';
import { wallPhone } from './b6_fire';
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
    for (const [k, x, z, rod] of N.lights as (number | null)[][] as [number, number, number, number | null][]) {   // (v2.20.16, the user: "theyd have still been mounted to the ceiling": the box beside the light on its own rod, a whip to it)
      const K = box(x, z, "a light's box, 4\" square"), L = (D.lights as Light[])[k], s = Math.sign(L.z - z), X = x + (x > L.x ? -1 : 1) * 0.108 /* (beside the conduit that leaves the same face) */, a: V3 = [X, yOf((b0 + b1) / 2), z + s * h], b: V3 = [X, yOf(L.y) + i(5), L.z - s * i(2.125)], r = i(0.4), F = 'galv_deck', W = `${E4}: a flexible whip from its box to the light (ASSUMED)`;
      if (rod) { K.turn(O, 'y', [[b1 - b0 + i(0.25), i(0.19)], [rod - b0, i(0.19)]], F, "a light's box's rod to the slab", 'hanger'); K.turn(O, 'y', [[b1 - b0, i(0.4)], [b1 - b0 + i(0.25), i(0.4)]], F, "its rod's nut", 'hanger'); }
      const g = Math.abs(b[2] - a[2]), e = Math.min(i(0.7), g / 5), drop = a[1] - b[1], p: V3[] = [];
      if (drop > 0.4) {   // (a light hung lower: out of the box's bottom, down, round into the light's side)
        a[1] = yOf(b0); a[2] = z; const l = Math.abs(b[2] - z) - e - i(0.5), R = Math.min(0.3, l, a[1] - b[1] - e - 0.02); p.push([X, a[1] - e, z]); for (let q = 0; q <= 6; q++) { const t = Math.PI / 12 * q; p.push([X, b[1] + R * (1 - Math.sin(t)), z + s * R * (1 - Math.cos(t))]); }
      } else { p.push([X, a[1], a[2] + s * e]); for (let q = 0; q <= 6; q++) { const t = q / 6, v = t * t * (3 - 2 * t); p.push([X, a[1] - drop * v, a[2] + s * (e + i(0.3) + (g - 2 * e - i(0.6)) * t)]); } }
      p.push([X, b[1], b[2] - s * e]);
      mitred(w, p, r, F, W, `${LAY}:wire:whip`); mitred(w, [a, p[0]], r * 1.35, 'conduit_paint', `${W}: its connector`, `${LAY}:wire:hub`); mitred(w, [p[p.length - 1], b], r * 1.35, 'conduit_paint', `${W}: its connector`, `${LAY}:wire:hub`);
    }
    for (const [x, z] of N.walls as number[][]) box(x, z, "a box over a switch"); for (const [x, z] of N.free as number[][]) box(x, z, 'a box');
    for (const [k, [name, pts]] of ([...N.runs, ...N.down] as [string, number[][]][]).entries()) {
      const into = (v: number[]) => (N.walls as number[][]).some(([x, z, n]) => { const o = (D.wall as Wall[])[n].out; return Math.hypot(v[0] - x, v[2] - z) < 0.3 && (v[0] - x) * o[0] + (v[2] - z) * o[2] < -0.1; }); if (into(pts[0])) pts.reverse();   // (out of the back of a box on the wall, straight into the wall: no locknut to be seen)
      const wall = /into the wall/.test(name) || into(pts[pts.length - 1]), [p, q] = pts.slice(-2), l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), e = wall ? q : q.map((v, j) => v + (p[j] - v) / l * i(0.5));
      conduitRun(w, { name, size: '0.75', pts: [...pts.slice(0, -1), e] }, `${src}: ${name}`, `${LAY}:wire:${k}`, `${LAY}:wire`, { hang: 10, clip: true }, errors);
      if (!wall) mitred(w, [at(e), at(q)], i(0.56), 'conduit_paint', `${src}: its locknut and bushing`, `${LAY}:wire:hub`);
    } }
  // v2.20.16 (the user: "the outlets that have conduits dropping to the floor are properly run through encased ... conduit lines"): the receptacles' circuits, cast in the slab from outlet to outlet (tools/plans/b4_floor.py)
  for (const [k, [name, pts]] of (SLAB.runs as unknown as [string, number[][]][]).entries()) conduitRun(w, { name, size: '0.75', pts }, `${E4}: "conduit run concealed in floor": the receptacles', ${name} (its way ASSUMED)`, `${LAY}:wire:floor:${k}`, `${LAY}:wire`, { clip: false, bare: pts[0][1] < 264.1 }, errors);
  // ---------------------------------------------------------------- the fire alarm made new after 1993: its telephone in Stairway B
  wallPhone(w, { at: [25.4163, 268.5, -7.7], out: [-1, 0, 0] }, "E-A-4 rev 1: the fire line's outlying telephone station in Stairway B (its form B6's, ASSUMED)", 'b4', "the fire line's telephone in Stairway B", 'FA-PHONE-B4', ['FIRE LINE', 'TELEPHONE']);
  // v2.20.16 (the user: "you can restore the B4 alarm stuff"): E-A-1's "flush wall mounted outlying public fire alarm communication station" in the corridor (E-A-4 rev 1)
  breakGlass(w, { at: [2.9997, 268.5, -14.1], out: [-1, 0, 0] }, 'b4', 'FA-STATION-B4', "the fire alarm's break-glass station, B4");
  // v2.20.18 (the user: "thought we said since subgrade was 0% it did not?"): no newer pull stations below grade: NIST NCSTAR 1-4C has the subgrade's part of the new system at 0 % on Sept 11, 2001; the break-glass station of 1967 stays
  // ---------------------------------------------------------------- closet C
  // ---------------------------------------------------------------- v2.20.16 (the user: "the ref plant vest has no light in it"): the vestibule before the refrigeration plant's stair, as A-A-10 has it (E-A-4 is older): one fixture on
  // its ceiling as in the stairs' vestibules (data/tower_a/b4_signs.json), burning with the corridor's; its conduit over the lobby's ceiling to the lobby's own fixture (ASSUMED)
  conduitRun(w, { name: "the vestibule's light", size: '0.75', pts: [[-17.32, 273.2, 93.2], [-12.35, 273.2, 93.2], [-12.35, 272.24, 93.2], [-10, 272.24, 93.2]] }, "ASSUMED: the conduit of the light in the refrigeration plant's vestibule", `${LAY}:conduit:the_vestibule_s_light`, `${LAY}:conduit`, { hang: 10, clip: true }, errors);
  const where = 'closet C, sub-level 3 (E-A-86 rev 1, E-A-115 rev 1)', sp = (n: number[], a = 20): Circuit[] => n.map(k => [k, a, 1, 'spare']), by = (L: Circuit[]) => L.sort((a, b) => a[0] - b[0]);
  panel(w, 'LPCSL3A', 'LPCSL3A', [7.65, yOf(267), 1.965], [0, 0, 1], 1.5, 0.46, by([...[2, 4, 6, 8, 10, 12, 14].map((n): Circuit => [n, 20, 1, 'tenant storage lighting']), ...[1, 3].map((n): Circuit => [n, 20, 1, 'corridor lighting']), ...sp([5, 7, 9, 11, 13, 15, 16, 17, 18])]), '480/277 V, 100 A mains, a 100 A switch with 60 A fuses', 'its main switch, 100 A', 'F-LCAL-5', where);
  panel(w, 'RPCSL3A', 'RPCSL3A', [5.78, yOf(267), 1.965], [0, 0, 1], 1.5, 0.46, by([...[1, 2, 3, 4].map((n): Circuit => [n, 15, 1, 'tenant storage receptacles']), ...[5, 7, 9].map((n): Circuit => [n, 15, 1, 'A.C. plenum lighting']), ...[6, 8, 10].map((n): Circuit => [n, 20, 1, 'cleaning receptacles']), ...sp([11, 12, 13, 15, 17], 15), [14, 50, 3, 'spare']]), '120/208 V, 100 A mains, a 100 A switch with 70 A fuses', 'its main switch, 100 A', 'F-LCAL-15', where);
  for (const n of [4, 5, 6, 7, 9]) feed(w, `ERPCSL2A-${n}`, 'EMERGENCY');
  const K = (o: V3, src: string, tag: string) => new Kit(w, { o, z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, `${LAY}:${tag}`);
  { const B = K([10.17, yOf(270.6), 6.6], `E-A-86 rev 1: the communication pull box (C.P.B.) of ${where} (its height ASSUMED)`, 'pullbox'), h = i(3.8); B.collide = true; B.box(-h, 0, -h, h, 1, h, 'panel_grey', 'its box', 'box'); B.collide = false; B.box(-h + i(0.2), i(0.4), -h - i(0.08), h - i(0.2), 1 - i(0.4), -h, 'panel_grey', 'its cover', 'cover'); for (const a of [-1, 1]) for (const b of [0.1, 0.9]) B.turn([a * (h - i(0.8)), b, -h - i(0.08)], 'd', [[-i(0.1), i(0.2)], [0, i(0.24)]], CHROME, "its cover's screw", 'cover'); }
  const run = (name: string, size: string, pts: number[][], src: string, o: { hang?: number; clip?: boolean } = {}) => conduitRun(w, { name, size, pts }, src, `${LAY}:conduit:${name.replace(/[^\w-]+/g, '_')}`, `${LAY}:conduit`, { clip: false, ...o }, errors);
  run('the communication riser, over', '1.5', [[10.17, 271.6, 6.49], [10.17, 275.2, 6.49]], `E-A-86 rev 1: 1 1/2" conduit from the C.P.B. of ${where}, up`);
  run('the emergency feeder of closet C', '4', [[6.6, 260.1, 3.9], [5.85, 260.1, 3.9], [5.85, 260.1, 5.9], [5.85, 275.2, 5.9]], `E-A-86 rev 1: "4-500 MCM & 1 #2 (grd.) 4" C." through ${where}, from B6's pull box (5" east of its place on the sheet: column 804's block)`);
  for (const [n, x, y, z] of [['LPCSL3A', 8.1, 271.9, 4.35], ['RPCSL3A', 6.2, 271.5, 4.65]] as [string, number, number, number][]) run(`the feeder of ${n}`, '2', [[x, 270.62, 2.18], [x, y, 2.18], [x, y, z], [11.62, y, z], [11.62, 275.2, z]], `E-A-86 rev 1: the feeder ${n[0] === 'L' ? 'F-LCAL-5' : 'F-LCAL-15'} of ${n}, from above (its size and way ASSUMED)`);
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
