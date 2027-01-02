// TOWER A: a level's electrical work as its sheet draws it, off its own data (v2.21.5: B4's code of v2.20.8 - 18, made fit for B3): the storage's lights, the vaportight lights and lampholders, the devices on the walls, their conduits, those cast in
//   the slab.  Places: tools/plans/elec_place.ts; ways: wire_kit.py, floor_kit.py.
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import type { World } from '../world/world';
import { Kit } from '../gen/kit';
import { conduitRun, duplex, facePlate, feed, front, graved, handle, mitred, toggleSwitch } from './b6_elec';
import { keyIn } from '../gen/hardware';
import HOMES from '../../data/tower_a/home_runs.json';
import { COOL, DIM, lampholder, reflector, stemFittings } from './b6_lights';

const IN = 1 / 12, i = (v: number) => v * IN, UP: V3 = [0, 1, 0], O: V3 = [0, 0, 0], WHITE = 'enamel', CHROME = 'satin_chrome', WARM: V3 = [1.25, 0.93, 0.7];
export interface Light { x: number; z: number; /** v2.22.5: it runs north and south */ along?: 'z'; n: number; circuit: string; y: number; stems: number[][]; /** v2.22.11: in a hung ceiling at this El (corridor_ceiling.ts draws it; y: where its box's whip ends) */ ceil?: number }
export interface Wall { kind: string; at: number[]; out: number[]; circuit: string; what: string }
export interface ElecData { lights: Light[]; ceil: { kind: string; at: number[]; circuit: string; what: string }[]; wall: Wall[] }
export interface WireData { box: number[]; lights: (number | null)[][]; vt: number[][]; walls: number[][]; free: number[][]; /** (v2.22.5) boxes on the underside of a beam's concrete: x, El, z */ low?: number[][]; runs: [string, number[][]][]; down: [string, number[][]][] }
export interface LevelElec {
  /** B4, B3 .. */ lv: string; /** the floor, El */ FL: number; sheet: string; D: ElecData; N: WireData; SLAB: { runs: [string, number[][]][] };
  /** the lamps by the switch they hang on, not by the breaker alone */ lamps: (circuit: string, x: number, z: number) => string;
  /** a device in a bare room, its box on the wall */ bare: (n: number, kind: string) => boolean;
  /** what each switch breaks: [the lamps, the pole of its own id, its breaker] */ breaks: Record<number, [string, string, string][]>;
  /** what the two of a double switch are for */ rows: [string, string];
}
export const at = (p: number[]): V3 => [p[0], yOf(p[1]), p[2]];

/** a light on the wall or the ceiling with a bulb: how it shines */
const bulb = (w: World, c: V3, n: V3, r: number, circuit: string, src: string) => { const u: V3 = Math.abs(n[1]) > 0.5 ? [r, 0, 0] : [0, r, 0], v: V3 = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]; w.emitter({ c, u, v, n, lumens: 1600, color: WARM, circuit, src }); };
export function levelElec(w: World, lvl: LevelElec, errors: string[]): number {
  const { D, N, SLAB } = lvl, LAY = `elec:${lvl.lv.toLowerCase()}`; let lamps = 0;
  // ---------------------------------------------------------------- the storage's lights
  for (const f of D.lights) { if (f.ceil) continue;   // (v2.22.11: in a hung ceiling: corridor_ceiling.ts draws it)
    const src = `${lvl.sheet}: ${f.n === 2 ? 'a pair of fixtures' : 'a fixture'}, type F1${f.circuit.startsWith('ERPC') ? '-E, on the emergency panel' : ''}, circuit ${f.circuit}`, n0 = w.solids.length;
    const T = f.along === 'z', ax: V3 = T ? [0, 0, 1] : [1, 0, 0], sd: V3 = T ? [1, 0, 0] : [0, 0, 1];
    for (let k = 0; k < f.n; k++) { const m = f.n === 2 ? (k ? 1 : -1) * i(25.36) : 0, K = new Kit(w, { o: [f.x + ax[0] * m, yOf(f.y), f.z + ax[2] * m], z: ax, y: UP, d: sd }, src, 'arch:light'); reflector(K, w); lamps++; }
    const K = new Kit(w, { o: [f.x, yOf(f.y), f.z], z: ax, y: UP, d: sd }, src, 'arch:light');
    if (f.n === 2) K.box(-i(1.27), i(4), -i(1.9), i(1.27), i(5.7), i(1.9), WHITE, 'the coupling between the two housings', 'housing');
    for (const [k, [s, top]] of f.stems.entries()) { const t = yOf(top) - yOf(f.y); K.turn([s, 0, 0], 'y', [[i(6.15), i(0.34)], [t - i(1.95), i(0.34)]], WHITE, 'its stem', 'stem'); K.turn([s, 0, 0], 'y', [[t - i(1), i(1.2)], [t - i(0.4), i(2)], [t, i(2)]], WHITE, k ? "its stem's canopy" : "its stem's canopy, over the outlet box in the slab", 'stem'); stemFittings(K, s, i(5.9), t - i(1)); }
    if (w.solids.length > n0) w.emitter({ c: K.at(0, 0, 0), u: T ? [0, 0, f.n * i(24.5)] : [f.n * i(24.5), 0, 0], v: T ? [i(5.9), 0, 0] : [0, 0, i(5.9)], n: [0, -1, 0], lumens: 4600 * DIM * f.n, color: COOL, circuit: lvl.lamps(f.circuit, f.x, f.z), src });
  }
  // ---------------------------------------------------------------- on the undersides: the plenums' vaportight lights, the closets' lampholders
  const VT = new Map(N.vt.map(v => [v[0], v]));
  for (const [n, c] of D.ceil.entries()) {
    const src = `${lvl.sheet}: ${c.what}, circuit ${c.circuit} (its form ASSUMED)`, vt = c.kind === 'vt' ? VT.get(n)! : null, p: V3 = vt ? [vt[1], yOf(N.box[2]) - i(1.18), vt[2]] : at(c.at);
    if (vt) { const K = new Kit(w, { o: p, z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, `${LAY}:light`); K.turn(O, 'y', [[-i(1.1), i(2.3)], [i(1.18), i(2.3)]], 'cast_iron', 'its box, on the conduit', 'box'); K.turn(O, 'y', [[-i(2), i(1.9)], [-i(1.1), i(1.9)]], 'cast_iron', 'its collar', 'box'); K.turn(O, 'y', [[-i(5.6), i(1.1)], [-i(4.8), i(1.55)], [-i(2), i(1.6)]], 'lamp', 'its glass globe', 'lamp');
      for (const s of [-1, 1]) { K.box(s * i(1.85) - i(0.09), -i(6), -i(0.09), s * i(1.85) + i(0.09), -i(2), i(0.09), 'galv_deck', "its guard's wire", 'guard'); K.box(-i(0.09), -i(6), s * i(1.85) - i(0.09), i(0.09), -i(2), s * i(1.85) + i(0.09), 'galv_deck', "its guard's wire", 'guard'); } K.box(-i(1.94), -i(6.18), -i(0.09), i(1.94), -i(6), i(0.09), 'galv_deck', "its guard's wire", 'guard'); K.box(-i(0.09), -i(6.18), i(0.09), i(0.09), -i(6), i(1.94), 'galv_deck', "its guard's wire", 'guard'); K.box(-i(0.09), -i(6.18), -i(1.94), i(0.09), -i(6), -i(0.09), 'galv_deck', "its guard's wire", 'guard');
      bulb(w, [p[0], p[1] - i(5.8), p[2]], [0, -1, 0], i(1.2), lvl.lamps(c.circuit, p[0], p[2]), src); }
    else { const bare = !/janitor/.test(c.what), o: V3 = [p[0], p[1] - i(0.12) - (bare ? i(2.04) : i(0.0625) /* (under the ceiling's tees) */), p[2]], K = new Kit(w, { o, z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, 'arch:light'); if (bare) K.box(-i(2.04), i(0.12), -i(2.04), i(2.04), i(2.14), i(2.04), 'conduit_paint', 'its outlet box, 4", on the slab', 'holder'); K.turn(O, 'y', [[0, i(3.05)], [i(0.12), i(3.05)]], WHITE, 'the plate over its outlet box', 'holder'); lampholder(K, 'y'); bulb(w, [p[0], o[1] - i(7.3), p[2]], [0, -1, 0], i(1.3), lvl.lamps(c.circuit, p[0], p[2]), src); }
  }
  // ---------------------------------------------------------------- on the walls
  for (const [n, s] of D.wall.entries()) {
    const src = `${lvl.sheet}: ${s.what}${s.circuit ? `, circuit ${s.circuit}` : ''} (its height ASSUMED)`, bare = lvl.bare(n, s.kind), a0 = at(s.at), K = front(w, bare ? [a0[0] + s.out[0] * i(2), a0[1], a0[2] + s.out[2] * i(2)] : a0, s.out as V3, src, /^(lamp|vt)$/.test(s.kind) ? 'light' : /switch|key|pilot|swrec/.test(s.kind) ? 'switch' : 'receptacle', LAY), id = `${lvl.lv}-SW-${n}`;
    const wide = (hw: number, what: string) => facePlate(K, 0, 0, hw, i(2.2), 0.002, CHROME, what, 'switch');
    if (bare) { const hw = i(/2|swrec|pilot/.test(s.kind) ? 2.25 : 1.4); K.box(-hw, -i(2.3), -i(2) + 0.002, hw, i(2.3), 0.002, 'conduit_paint', 'its box, on the wall', 'box'); }
    if (s.kind === 'duplex') duplex(K, 0, 0, 0.002);
    else if (s.kind === 'clean') {   // E-A-1: "single receptacle, 20A, 125V, grounding type in flush plate with hinged flush flap"
      const f = facePlate(K, 0, 0, i(1.4), i(2.2), 0.002, CHROME, 'its plate', 'outlet'); K.box(-i(1), -i(1.05), f, i(1), i(1.05), f + i(0.09), CHROME, 'its flap, shut', 'outlet'); K.turn([0, i(1.14), f + i(0.09)], 'z', [[-i(0.95), i(0.08)], [i(0.95), i(0.08)]], CHROME, "its flap's hinge", 'outlet'); K.box(-i(0.3), -i(1), f + i(0.09), i(0.3), -i(0.84), f + i(0.17), CHROME, "its flap's lip", 'outlet'); for (const e of [-1, 1]) K.slotted([0, e * i(1.72), f], 1, i(0.27), CHROME, "its plate's screw", 'outlet');
    } else if (s.kind === 'switch') { toggleSwitch(w, K, 0, 0, 0.002, s.what, id, true); }
    else if (s.kind === 'switch2') { for (const e of [-1, 1]) toggleSwitch(w, K, e * i(1.06), 0, 0.002, `${s.what}, ${e < 0 ? lvl.rows[0] : lvl.rows[1]}`, `${id}${e < 0 ? 'a' : 'b'}`, true); }
    else if (s.kind === 'swrec') { toggleSwitch(w, K, -i(1.07), 0, 0.002, s.what, id, true); duplex(K, i(1.07), 0, 0.002); }
    else if (s.kind === 'pilot') {   // "SP": switch and pilot light combination
      toggleSwitch(w, K, -i(1.07), 0, 0.002, s.what, id, true); const f = facePlate(K, i(1.07), 0, i(1.02), i(1.95), 0.002, CHROME, "its pilot light's plate", 'switch'); K.turn([i(1.07), 0, f], 'd', [[0, i(0.42)], [i(0.1), i(0.42)], [i(0.16), i(0.36)]], CHROME, "its pilot light's bezel", 'switch'); K.turn([i(1.07), 0, f + i(0.16)], 'd', [[0, i(0.3)], [i(0.12), i(0.27)], [i(0.2), i(0.15)]], 'exit_red', 'its pilot light', `glow:${lvl.lamps(s.circuit, s.at[0], s.at[2])}`);
    } else if (s.kind === 'key2' || s.kind === 'key1') {   // "S k S k": two switches worked by a key, their keys in them (as the lock-outs' are)
      const one = s.kind === 'key1', f = wide(i(one ? 1.4 : 2.3), one ? "the key switch's plate" : "the key switches' plate"); for (const e of one ? [1] : [-1, 1]) { const Z = one ? -i(0.2) : e * i(1.05); K.turn([Z, 0, f], 'd', [[0, i(0.5)], [i(0.12), i(0.5)], [i(0.18), i(0.44)]], CHROME, "a key switch's face", 'switch'); graved(K, 'ON', Z, i(0.72), i(0.24), i(0.8), f, 'black_paint'); graved(K, 'OFF', Z + i(0.86) * e, -i(0.12), i(0.2), i(0.5), f, 'black_paint');
        handle(w, K, Z, 0, f + i(0.18), H => { H.turn(O, 'd', [[0, i(0.34)], [i(0.06), i(0.34)]], CHROME, "a key switch's plug", 'switch'); keyIn(H, i(0.06), 'brass', 'its key', 'switch'); }, 'd', 0.25 * e, one ? s.what : `${s.what}: ${e < 0 ? 'the south part' : 'the north part'}`, `${id}${one ? '' : e < 0 ? 'a' : 'b'}`, 'switch', true); }
      for (const e of [-1, 1]) K.slotted([0, e * i(1.72), f], 1, i(0.27), CHROME, "its plate's screw", 'switch'); }
    else if (s.kind === 'lamp') { K.box(-i(2.04), -i(2.04), 0.002, i(2.04), i(2.04), i(1.7), 'conduit_paint', 'its outlet box, 4"', 'box'); const L = new Kit(w, { ...K.f, o: K.at(0, 0, i(1.7)), d: [-K.f.d[0], 0, -K.f.d[2]] }, src, `${LAY}:light`); lampholder(L, 'd'); bulb(w, K.at(0, 0, i(1.7 + 7.2)), K.f.d, i(1.3), lvl.lamps(s.circuit, s.at[0], s.at[2]), src); }
    else if (s.kind === 'vt') {   // (v2.23.5: a vaportight light on a wall: its box on the wall, collar, globe and guard looking out of it)
      const V = new Kit(w, K.f, src, `${LAY}:light`), T = (z0: number, r0: number, z1: number, r1: number, mat: string, what: string, part: string) => V.turn(O, 'd', [[i(z0), i(r0)], [i(z1), i(r1)]], mat, what, part), W = i(0.09);
      T(0.03, 2.3, 2.3, 2.3, 'cast_iron', 'its box, on the wall', 'box'); T(2.3, 1.9, 3.2, 1.9, 'cast_iron', 'its collar', 'box'); V.turn(O, 'd', [[i(3.2), i(1.6)], [i(6), i(1.55)], [i(6.8), i(1.1)]], 'lamp', 'its glass globe', 'lamp');
      for (const e of [-1, 1]) { V.box(e * i(1.85) - W, -W, i(3.2), e * i(1.85) + W, W, i(7.2), 'galv_deck', "its guard's wire", 'guard'); V.box(-W, e * i(1.85) - W, i(3.2), W, e * i(1.85) + W, i(7.2), 'galv_deck', "its guard's wire", 'guard'); }
      V.box(-i(1.94), -W, i(7.2), i(1.94), W, i(7.38), 'galv_deck', "its guard's wire", 'guard'); V.box(-W, W, i(7.2), W, i(1.94), i(7.38), 'galv_deck', "its guard's wire", 'guard'); V.box(-W, -i(1.94), i(7.2), W, -W, i(7.38), 'galv_deck', "its guard's wire", 'guard');
      bulb(w, K.at(0, 0, i(7)), K.f.d, i(1.2), lvl.lamps(s.circuit, s.at[0], s.at[2]), src); }
    for (const [lampsOf, pole, breaker] of lvl.breaks[n] ?? []) { feed(w, lampsOf, `${id}${pole}`); feed(w, `${id}${pole}`, breaker); }
    if (/switch|key|pilot|swrec/.test(s.kind) && !lvl.breaks[n]) errors.push(`${id}, ${s.what}: nothing hangs on it`);
  }
  // ---------------------------------------------------------------- their conduits (tools/plans/b4_wires.py)
  { const [h, b0, b1] = N.box, src = `${lvl.sheet}: which light is joined to which; exposed, their ways ASSUMED`, box = (x: number, z: number, what: string) => { const K = new Kit(w, { o: [x, yOf(b0), z], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, `${LAY}:wire`); K.box(-h, 0, -h, h, b1 - b0, h, 'conduit_paint', what, 'box'); return K; };
    for (const [k, x, z, rod] of N.lights as [number, number, number, number | null][]) {   // (v2.20.16, the user: "theyd have still been mounted to the ceiling": the box beside the light on its own rod, a whip to it)
      const K = box(x, z, "a light's box, 4\" square"), L = D.lights[k], T = L.along === 'z', M = (p: V3): V3 => (T ? [p[2], p[1], p[0]] : p) /* (v2.22.5: a light that runs north and south: the same, turned) */, [ux, uz] = T ? [z, x] : [x, z], [lx, lz] = T ? [L.z, L.x] : [L.x, L.z], s = Math.sign(lz - uz), X = ux + (ux > lx ? -1 : 1) * 0.108 /* (beside the conduit that leaves the same face) */, a: V3 = [X, yOf((b0 + b1) / 2), uz + s * h], b: V3 = [X, yOf(L.y) + i(5), lz - s * i(2.125)], r = i(0.4), F = 'galv_deck', W = `${lvl.sheet}: a flexible whip from its box to the light (ASSUMED)`;
      if (rod) { K.turn(O, 'y', [[b1 - b0 + i(0.25), i(0.19)], [rod - b0, i(0.19)]], F, "a light's box's rod to the slab", 'hanger'); K.turn(O, 'y', [[b1 - b0, i(0.4)], [b1 - b0 + i(0.25), i(0.4)]], F, "its rod's nut", 'hanger'); }
      const g = Math.abs(b[2] - a[2]), e = Math.min(i(0.7), g / 5), drop = a[1] - b[1], p: V3[] = [];
      if (drop > 0.4) {   // (a light hung lower: out of the box's bottom, down, round into the light's side)
        a[1] = yOf(b0); a[2] = uz; const l = Math.abs(b[2] - uz) - e - i(0.5), R = Math.min(0.3, l, a[1] - b[1] - e - 0.02); p.push([X, a[1] - e, uz]); for (let q = 0; q <= 6; q++) { const t = Math.PI / 12 * q; p.push([X, b[1] + R * (1 - Math.sin(t)), uz + s * R * (1 - Math.cos(t))]); }
      } else if (drop < -0.6 || T && drop < -0.1 && g < 0.45) {   // (v2.21.5: a light hung higher than its box, or right beside it: out of the box's top, up beside the hood, round over it into the light's side)
        a[1] = yOf(b1); a[2] = uz; const l = Math.abs(b[2] - uz) - e - i(0.5), R = Math.min(0.3, l, b[1] - a[1] - e - 0.02); p.push([X, a[1] + e, uz]); for (let q = 0; q <= 6; q++) { const t = Math.PI / 12 * q; p.push([X, b[1] - R * (1 - Math.sin(t)), uz + s * R * (1 - Math.cos(t))]); }
      } else { p.push([X, a[1], a[2] + s * e]); for (let q = 0; q <= 6; q++) { const t = q / 6, v = t * t * (3 - 2 * t); p.push([X, a[1] - drop * v, a[2] + s * (e + i(0.3) + (g - 2 * e - i(0.6)) * t)]); } }
      p.push([X, b[1], b[2] - s * e]);
      mitred(w, p.map(M), r, F, W, `${LAY}:wire:whip`); mitred(w, [M(a), M(p[0])], r * 1.35, 'conduit_paint', `${W}: its connector`, `${LAY}:wire:hub`); mitred(w, [M(p[p.length - 1]), M(b)], r * 1.35, 'conduit_paint', `${W}: its connector`, `${LAY}:wire:hub`);
    }
    for (const [x, z] of N.walls) box(x, z, "a box over a switch"); for (const [x, z] of N.free) box(x, z, 'a box');
    for (const [x, y, z] of N.low ?? []) { const K = new Kit(w, { o: at([x, y, z]), z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, `${LAY}:wire`), h = i(2.04); K.box(-h, -i(2.14), -h, h, -0.002, h, 'conduit_paint', "a 4\" box on the beam's concrete, where the line parts", 'box'); K.box(-h - i(0.06), -i(2.2), -h - i(0.06), h + i(0.06), -i(2.14), h + i(0.06), 'conduit_paint', 'its cover', 'box'); }
    for (const [k, [name, pts]] of [...N.runs, ...N.down].entries()) { if (/into the wall/.test(name)) continue;   // (v2.22.11: home through the slab, below)
      const into = (v: number[]) => N.walls.some(([x, z, n]) => { const o = D.wall[n].out; return Math.hypot(v[0] - x, v[2] - z) < 0.3 && (v[0] - x) * o[0] + (v[2] - z) * o[2] < -0.1; }); if (into(pts[0])) pts.reverse();   // (out of the back of a box on the wall, straight into the wall: no locknut to be seen)
      const wall = into(pts[pts.length - 1]), [p, q] = pts.slice(-2), l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), e = wall ? q : q.map((v, j) => v + (p[j] - v) / l * i(0.5));
      conduitRun(w, { name, size: '0.75', pts: [...pts.slice(0, -1), e] }, `${src}: ${name}`, `${LAY}:wire:${k}`, `${LAY}:wire`, { hang: 10, clip: true }, errors);
      if (!wall) mitred(w, [at(e), at(q)], i(0.56), 'conduit_paint', `${src}: its locknut and bushing`, `${LAY}:wire:hub`);
    } }
  // v2.22.11 (the user: "everything NEEDS to have a beginning and end point ... appropriate connections and origins/destinations"): each circuit's way home: up into the slab, in it to closet C, into its panel or the wireway over it (tools/plans/home_runs.py)
  { const WAY = `${lvl.sheet}: the circuits' numbers and their panel; the way ASSUMED`, H2 = HOMES as unknown as Record<string, [string, number[][], string][]> & { gutters: Record<string, number[]> };
    for (const [k, [name, pts]] of ((globalThis as { NO_HOMES?: boolean }).NO_HOMES /* (tools/plans/b6_dump.ts: the walls are not fitted to them) */ ? [] : H2[lvl.lv.toLowerCase()] ?? []).entries()) { if (!pts.length) continue; const [p, q] = pts.slice(-2), e = q.map((v, j) => v + (p[j] - v) / Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) * i(0.5));
      conduitRun(w, { name, size: '0.75', pts: [...pts.slice(0, -1), e] }, `${WAY}: ${name}`, `${LAY}:wire:home:${k}`, `${LAY}:wire`, { clip: false }, errors); mitred(w, [at(e), at(q)], i(0.56), 'conduit_paint', `${WAY}: its locknut and bushing`, `${LAY}:wire:hub`); }
    for (const [panel, [x0, y0, z0, x1, y1, z1]] of Object.entries(H2.gutters)) { if (y0 < lvl.FL || y0 > lvl.FL + 9) continue; const K = new Kit(w, { o: [0, 0, 0], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, `a wireway over ${panel}, where its circuits come down from the slab before the beam's concrete (the trade's auxiliary gutter; ASSUMED)`, `${LAY}:gutter`), t = i(0.06), a = yOf(y0), b = yOf(y1);
      K.collide = true; K.box(x0, a, z0, x1, b, z1 - t, 'conduit_paint', 'a wireway over the panel', 'box'); K.collide = false; K.box(x0 - i(0.05), a - i(0.05), z1 - t, x1 + i(0.05), b + i(0.05), z1, 'conduit_paint', 'its cover', 'cover');
      for (const x of [x0 + 0.08, (x0 + x1) / 2, x1 - 0.08]) for (const y of [a + 0.06, b - 0.06]) K.slotted([x, y, z1], 1, i(0.3), 'satin_chrome', "its cover's screw", 'cover');
      for (const x of [x0 + (x1 - x0) * 0.3, x0 + (x1 - x0) * 0.7]) mitred(w, [[x, yOf(y0 - 0.3), z0 + 0.25], [x, a, z0 + 0.25]], i(1.1), 'conduit_paint', 'a nipple from the wireway down into the panel', `${LAY}:gutter`); } }
  // v2.20.16 (the user: "the outlets that have conduits dropping to the floor are properly run through encased ... conduit lines"): the receptacles' circuits, cast in the slab from outlet to outlet (tools/plans/b4_floor.py)
  for (const [k, [name, pts]] of SLAB.runs.entries()) conduitRun(w, { name, size: '0.75', pts }, `${lvl.sheet}: "conduit run concealed in floor": the receptacles', ${name} (its way ASSUMED)`, `${LAY}:wire:floor:${k}`, `${LAY}:wire`, { clip: false, bare: pts[0][1] < lvl.FL + 0.1 }, errors);
  return lamps;
}
/** v2.21.5: E-A-1's "recessed ceiling speaker" (its form ASSUMED: a round white baffle over the hole in the tile, its holes in rings); p: its middle on the ceiling's underside, El */
export function speaker(w: World, p: number[], src: string, lay: string, out?: V3 /* (v2.22.5: in a wall, looking out along it) */) {
  const y: V3 = out ? [-out[0], 0, -out[2]] : UP, z: V3 = out ? [Math.abs(out[2]), 0, Math.abs(out[0])] : [1, 0, 0], K = new Kit(w, { o: at(p), z, y, d: [z[1] * y[2] - z[2] * y[1], z[2] * y[0] - z[0] * y[2], z[0] * y[1] - z[1] * y[0]] }, `${src} (its form ASSUMED)`, `${lay}:speaker`), R = i(5.25), t = i(0.16); K.fine = true;
  K.turn(O, 'y', [[-t, R - i(0.3)], [-t * 0.5, R - i(0.08)], [-0.001, R]], WHITE, 'its baffle, 10 1/2" round', 'baffle'); K.fine = false;
  for (let r = 0; r <= 6; r++) for (let k = 0; k < (r ? 6 * r : 1); k++) { const u = 2 * Math.PI * k / (6 * r || 1), q = r * i(0.62), h = i(0.13); K.box(q * Math.cos(u) - h, -t - i(0.05) /* (v2.22.12: any nearer and the game's rounding swallows them) */, q * Math.sin(u) - h, q * Math.cos(u) + h, -t, q * Math.sin(u) + h, 'black_paint', "its baffle's holes", 'hole'); }
  for (let k = 0; k < 4; k++) { const u = Math.PI / 4 + Math.PI / 2 * k; K.turn([i(4.45) * Math.cos(u), 0, i(4.45) * Math.sin(u)], 'y', [[-t - i(0.07), i(0.13)], [-t, i(0.17)]], CHROME, "its baffle's screw", 'baffle'); }
}
