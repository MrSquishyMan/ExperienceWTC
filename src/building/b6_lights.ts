// TOWER A: the lights and the signs of B6 and B5 (v2.15.7).
//   Places: data/tower_a/b6_lights_hung.json and b6_signs.json (tools/plans/b6_light_place.ts), read off E-A-2 and E-A-3 rev 1, each light on its circuit.
//   The sheets give place, height (10'-0", brackets 7'-6") and circuit, no make or number of tubes ("as specified"); the user (2026-12-24): fluorescent, single or double tube.  So, ASSUMED:
//   FD two 40 W T12 lamps under an open white reflector with round wings (the user's photographs, v2.15.13), on two stems; FE hung in the stairs two lamps on a bare channel; FE and FH on walls one lamp; X-2 a lit box with red letters; R a porcelain lampholder with its bulb.
//   v2.15.20, their small parts, as such fixtures have them (ASSUMED): the lampholders' round tops and the lamps' pins; the ballast cover with its two latches; a knockout in each end; a hex
//   nut where a stem enters, a swivel at its canopy; the exit box's frame and screws; the lampholder's two screws.
//   Signs (the user): inside the stairs a cream plate with black letters, as 106's; at the rooms black with white raised letters and braille.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { Kit } from '../gen/kit';
import { strutBar } from '../gen/hardware';
import { letter, light, braille, brailleWidth, textWidth } from '../gen/lettering';
import L from '../../data/tower_a/b6_lights_hung.json';
import N from '../../data/tower_a/b6_signs.json';
import B4 from '../../data/tower_a/b4_signs.json';
import B3 from '../../data/tower_a/b3_signs.json';
import B2 from '../../data/tower_a/b2_signs.json';
import B1 from '../../data/tower_a/b1_signs.json';
import LP from '../../data/tower_a/b6_lightpower.json';
/** where the lights' conduits end (v2.19.8): a housing's knockout there is open, the conduit in it */
const PIPED = LP.runs.flatMap(r => [r.pts[0], r.pts[r.pts.length - 1]]).map(p => [p[0], p[1] - 302, p[2]]);

interface Fx { level: string; x: number; z: number; along: string; type: string; circuit: string; wall?: string; face?: number; at?: number; y: number; stems?: number[][]; /** v2.19.14: its circuit has a box of its own over it (b6_lay.py): both stems on canopies, inches off its middle, one to each side: the conduit goes straight over it */ off?: number; /** under ductwork: the channels its stems hang from, E-A-2 note 6 */ rails?: { s: number; ax: string; a: number; b: number; y: number; ta: number; tb: number }[]; /** an exit light that stands out from the wall, read from both sides */ flag?: number }
interface Sign { kind: string; lines: string[]; k: number; sg: number; face: number; at: number; y: number; w: number; h: number; door: string; on?: string }
const IN = 1 / 12, i = (v: number) => v * IN, UP: V3 = [0, 1, 0], WHITE = 'enamel', LAMP = 'lamp', COOL: V3 = [0.98, 1.0, 1.06]; export { COOL };
/** depth of a single lamp's channel fixture, from its lamp's front to its back */
export const DIM = 0.9;   // (v2.15.22, the user: "The fluorescents are a tinge on the bright side. maybe dial back 10%")
const STRIP = i(4), RISE = i(5.9), RAISED = i(0.07);   // (letters stand 0.07" proud: the standard's 1/32" would lie in the plate's plane for the viewer)

/** a T12 lamp, 47 1/4" of glass with its caps, in its two holders; the holders' feet at y1 */
function lamp(K: Kit, y: number, d: number, y1: number) {
  K.turn([0, y, d], 'z', [[-i(23.1), i(0.75)], [i(23.1), i(0.75)]], LAMP, 'a 40 W T12 fluorescent lamp, 48"', 'lamp');
  for (const s of [-1, 1]) {
    K.turn([0, y, d], 'z', [[s * i(23.1), i(0.73)], [s * i(23.62), i(0.73)]], 'aluminum', 'its cap', 'cap');
    // (the holder's end is round about the lamp's axis, v2.15.20)
    K.box(s * i(23.68), y, d - i(0.62), s * i(24), y1, d + i(0.62), WHITE, 'its lampholder', 'holder'); K.turn([0, y, d], 'z', [[s * i(23.68), i(0.62)], [s * i(24), i(0.62)]], WHITE, 'its lampholder', 'holder', [1, 0, 0]);
    for (const e of [-1, 1]) K.turn([0, y, d + e * i(0.25)], 'z', [[s * i(23.62), i(0.05)], [s * i(23.68), i(0.05)]], 'brass', 'the lamp\'s pin', 'cap');
  }
}
/** the ballast's cover on the lamps' side of the housing (its face at y), a latch at each third, a knockout in each end (its middle at ym) */
function cover(K: Kit, y: number, ym: number, half: number, L: number) {
  K.box(-L + i(0.6), y - i(0.08), -half + i(0.2), L - i(0.6), y, half - i(0.2), WHITE, 'the ballast\'s cover', 'housing');
  for (const s of [-1, 1]) {
    for (const e of [-1, 1]) K.turn([s * L / 2, 0, 0], 'y', [[y - i(0.18), i(0.26)], [y - i(0.08), i(0.32)]], 'satin_chrome', 'the cover\'s latch, a quarter turn, slotted', 'housing', [e, 0, -i(0.035)]);
    const o = K.at(s * L, ym, 0); if (!PIPED.some(p => Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) < 0.12)) K.turn([0, ym, 0], 'z', [[s * L, i(0.44)], [s * (L + i(0.08)), i(0.42)]], WHITE, 'a knockout for conduit, closed', 'housing');
  }
}
const hex = (r: number): [number, number][] => Array.from({ length: 6 }, (_, k) => [r * Math.cos(k * Math.PI / 3), r * Math.sin(k * Math.PI / 3)]);
/** a stem's fittings: a hex nut on the housing (its back at b), at the canopy (its foot at c) a swivel */
export function stemFittings(K: Kit, z: number, b: number, c: number, d = 0) {
  K.prism([z, 0, d], [1, 0, 0], [0, 0, 1], UP, hex(i(0.55)), b, b + i(0.25), 'steel', 'the stem\'s nut', 'stem');
  K.turn([z, 0, d], 'y', [[c - i(0.95), i(0.34)], [c - i(0.7), i(0.55)], [c - i(0.35), i(0.62)], [c, i(0.55)]], WHITE, 'the stem\'s swivel', 'stem');
}
/** two lamps under a reflector: y = 0 its lip, its back at RISE.  v2.15.13, after the user's two photographs of the hung ones: a round-shouldered wing on each side of the ballast's housing, their
 *  ends open and a little past the housing's */
export function reflector(K: Kit, w: World) {
  const g = i(0.05), W = 'open reflector, white enamelled steel, 12" wide: its wing', y = i(3.9), y0 = i(1), H = i(3.3), B = i(3.875), n = 9, L = i(25.2);
  K.box(-i(24), y, -i(2.125), i(24), RISE, i(2.125), WHITE, 'the housing of its ballast, 4 1/4" x 2"', 'housing');
  cover(K, y, (y + RISE) / 2, i(2.125), i(24));
  const at = (k: number, o: number): [number, number] => { const a = (k / n) * Math.PI / 2; return [i(2.125) + (B - o) * Math.sin(a), y0 + (H - o) * Math.cos(a)]; };
  for (const s of [-1, 1]) {
    for (let k = 0; k < n; k++) {
      const p = [at(k, 0), at(k + 1, 0), at(k + 1, g), at(k, g)].map(([d, h]) => [s * d, h] as [number, number]), from = w.solids.length;
      K.prism([0, 0, 0], [0, 0, 1], UP, [1, 0, 0], p, -L, L, WHITE, W, 'hood'); for (let q = from; q < w.solids.length; q++) w.solids[q].seams = 63;   // (one bent sheet: no lines along its strips)
    }
    K.box(-L, 0, s * (i(6) - g), L, y0, s * i(6), WHITE, `${W}, its lip`, 'hood');
    lamp(K, i(1.7), s * i(2.3), i(2.9));
    for (const e of [-1, 1]) K.box(e * i(23.62), i(2.9), s * i(1.5), e * i(24), y, s * i(2.1), WHITE, 'its lampholder\'s bracket', 'holder');
  }
}
/** the stairs' hung ones (the user, v2.15.13: "the wings taken off and is just the dual bulbs"): two lamps on a channel: y = 0 their underside, its back at STRIP */
function twin(K: Kit) {
  K.box(-i(24.2), i(2), -i(2.125), i(24.2), STRIP, i(2.125), WHITE, 'its channel, the ballast inside, 4 1/4" x 2"', 'housing');
  cover(K, i(2), i(3), i(2.125), i(24.2));
  for (const s of [-1, 1]) lamp(K, i(0.8), s * i(1.25), i(2));
}
/** one lamp on a channel: y = 0 the lamp's front, its back at STRIP */
function strip(K: Kit) {
  K.box(-i(24.2), i(2), -i(2.125), i(24.2), STRIP, i(2.125), WHITE, 'its channel, the ballast inside, 4 1/4" x 2"', 'housing');
  cover(K, i(2), i(3), i(2.125), i(24.2)); lamp(K, i(0.8), 0, i(2));
}

export function buildB6Lights(w: World): { notes: string[] } {
  const shown = () => w.solids.length; let lit = 0;
  const glow = (n0: number, c: V3, u: V3, v: V3, n: V3, lumens: number, color: V3, circuit: string, src: string) => { if (shown() > n0) { w.emitter({ c, u, v, n, lumens, color, circuit, src }); lit++; } };   // (not where the layer is hidden)
  /** an exit light's front: the box's face 3.2" before the kit's plane */
  const exitFace = (K: Kit, k: number, sg: number, n0: number, circuit: string, src: string) => {
    K.box(-i(5.5), i(0.5), -i(3.3), i(5.5), i(7), -i(3.2), 'sign_cream', 'its lens', 'exit');
    for (const [a0, b0, a1, b1] of [[-6, 0, 6, 0.5], [-6, 7, 6, 7.5], [-6, 0.5, -5.5, 7], [5.5, 0.5, 6, 7]]) K.box(i(a0), i(b0), -i(3.4), i(a1), i(b1), -i(3.2), WHITE, 'the frame round its lens', 'exit');
    for (const s of [-1, 1]) K.turn([s * i(5.4), 0, -i(3.3)], 'y', [[-i(0.07), i(0.09)], [0, i(0.13)]], 'satin_chrome', 'a screw that holds the frame', 'exit');
    const F = new Kit(w, { ...K.f, o: K.at(0, 0, -i(3.3)) }, src, 'arch:light'), d = K.f.d;
    { const h = Math.min(i(4), i(10.4) / textWidth('EXIT')); letter(F, 'EXIT', 0, i(3.75) - h / 2, h, RAISED, 'exit_red', 'its letters, lit red from inside', 'exit', flipped(k, sg)); }
    glow(n0, K.at(0, i(3.75), -i(3.4)), k === 0 ? [0, 0, i(5.5)] : [i(5.5), 0, 0], [0, i(3.2), 0], [-d[0], 0, -d[2]], 15, [1, 0.06, 0.04], circuit, src);   // (v2.15.17: the user: "exit signs glow red"; 15 lm ASSUMED)
  };
  /** v2.15.22, the user: "if you generally don't see the stair door head-on ... then the sign should be mounted on its side": out from the wall on a bracket (E-A-1: "surface or bracket"), letters on both sides */
  const flagged = (o: V3, into: V3, src: string, circuit: string, n0: number) => {
    const B = new Kit(w, { o, z: into[0] ? [0, 0, 1] : [1, 0, 0], y: UP, d: into }, src, 'arch:light'), c = i(8), t = i(1.8), k = into[0] ? 2 : 0;
    B.box(-i(2.25), i(1.5), -i(0.3), i(2.25), i(6), 0, WHITE, 'the exit light\'s plate on the wall', 'exit'); B.turn([0, i(3.75), 0], 'd', [[-(c - i(6)), i(0.55)], [-i(0.3), i(0.55)]], WHITE, 'the exit light\'s arm', 'exit');
    for (const y of [2, 5.5]) for (const e of [-1, 1]) B.turn([e * i(1.8), i(y), 0], 'd', [[-i(0.37), i(0.12)], [-i(0.3), i(0.17)]], 'satin_chrome', 'a screw of its plate', 'exit');
    B.box(-t, 0, -c - i(6), t, i(7.5), -c + i(6), WHITE, 'exit light: its box, 12" x 7 1/2", on a bracket', 'exit');
    for (const sg of [-1, 1]) { const d: V3 = k === 0 ? [sg, 0, 0] : [0, 0, sg], m = B.at(0, 0, -c), K = new Kit(w, { o: [m[0] + d[0] * (i(3.2) - t), m[1], m[2] + d[2] * (i(3.2) - t)], z: k === 0 ? [0, 0, 1] : [1, 0, 0], y: UP, d }, src, 'arch:light'); exitFace(K, k, sg, n0, circuit, src); }
  };
  for (const f of [...L.fixtures, ...B4.fixtures, ...B3.fixtures, ...B2.fixtures, ...B1.fixtures] as Fx[]) {
    const src = `E-A-${{ B6: 2, B5: 3, B4: 4, B3: 5, B2: 6, B1: 7 }[f.level]} rev 1: ${f.type}, circuit ${f.circuit}`, X = f.along === 'x', z: V3 = X ? [1, 0, 0] : [0, 0, 1], d: V3 = X ? [0, 0, 1] : [1, 0, 0], n0 = shown();
    if (f.type[0] === 'F' && f.wall) {
      const k = f.wall[1] === 'x' ? 0 : 2, sg = f.wall[0] === '+' ? 1 : -1, into: V3 = k === 0 ? [sg, 0, 0] : [0, 0, sg], out: V3 = [-into[0], 0, -into[2]], v = f.face! - sg * STRIP;
      const K = new Kit(w, { o: k === 0 ? [v, yOf(f.y), f.z] : [f.x, yOf(f.y), v], z, y: into, d: UP }, src, 'arch:light'); strip(K);
      glow(n0, K.at(0, -i(0.1), 0), [z[0] * i(23), 0, z[2] * i(23)], [0, i(0.75), 0], out, 2900 * DIM, COOL, f.circuit, src);
    } else if (f.type[0] === 'F') {
      const one = f.type === 'FE', K = new Kit(w, { o: [f.x, yOf(f.y) + (one ? RISE - STRIP : 0), f.z], z, y: UP, d }, src, 'arch:light');
      if (one) twin(K); else reflector(K, w);
      for (const [k, [s, top]] of (f.stems ?? []).entries()) {
        const t = yOf(top) - yOf(f.y) - (one ? RISE - STRIP : 0), b = one ? STRIP : RISE, own = f.off !== undefined, box = k === 0 && !own, o = own ? (k ? 1 : -1) * i(f.off!) : 0;
        K.turn([i(s), 0, o], 'y', [[b + i(0.25), i(0.34)], [t - i(box ? 3.33 : 1.95), i(0.34)]], WHITE, 'its stem', 'stem'); if (box) { K.box(i(s) - i(2.34), t - i(2.3), -i(2.34), i(s) + i(2.34), t, i(2.34), 'conduit_paint', 'the outlet box its stem hangs from, 4 11/16" square (v2.19.7: its conduits come in here)', 'outlet'); K.box(i(s) - i(2.34), t - i(2.38), -i(2.34), i(s) + i(2.34), t - i(2.3), i(2.34), WHITE, "the outlet box's cover", 'outlet'); } else K.turn([i(s), 0, o], 'y', [[t - i(1), i(1.2)], [t - i(0.4), i(2)], [t, i(2)]], WHITE, 'its stem\'s canopy', 'stem');
        stemFittings(K, i(s), b, t - i(box ? 2.38 : 1), o);
      }
      for (const q of f.rails ?? []) {   // (v2.17.0) E-A-2 note 6: from the structure, not from the ductwork
        const x = f.x + (X ? i(q.s) : 0), z1 = f.z + (X ? 0 : i(q.s)), R = new Kit(w, { o: [x, yOf(q.y), z1], z: q.ax === 'x' ? [1, 0, 0] : [0, 0, 1], y: UP, d: q.ax === 'x' ? [0, 0, 1] : [1, 0, 0] }, `${src}; E-A-2 note 6: the channel under the ductwork`, 'arch:light'), A = -q.a - 0.1, B = q.b + 0.1, C = i(1.625), h = i(0.8125);
        strutBar(R, [0, 0, 0], [1, 0, 0], [0, -1, 0], A, B, 1.625, 'galv_deck', 'a strut channel, 1 5/8"', 'channel');
        for (const [p, t] of [[-q.a, q.ta], [q.b, q.tb]]) { R.turn([p, 0, 0], 'y', [[-C - i(0.6), i(0.1875)], [-C - i(0.45), i(0.1875)]], 'galv_deck', 'its rod', 'channel'); for (const [u, v] of [[-C - i(0.13), -C], [0, i(0.13)]]) R.box(p - i(0.8), u, -h, p + i(0.8), v, h, 'galv_deck', 'its square washer', 'channel'); R.turn([p, 0, 0], 'y', [[i(0.45), i(0.1875)], [yOf(t) - yOf(q.y), i(0.1875)]], 'galv_deck', 'its rod', 'channel'); for (const [u, v] of [[-C - i(0.45), -C - i(0.13)], [i(0.13), i(0.45)]]) R.prism([p, 0, 0], [1, 0, 0], [0, 0, 1], UP, hex(i(0.33)), u, v, 'steel', 'a nut of its rod', 'channel'); }
      }
      glow(n0, K.at(0, one ? -i(0.1) : 0, 0), [z[0] * i(23), 0, z[2] * i(23)], [d[0] * i(one ? 2 : 5.9), 0, d[2] * i(one ? 2 : 5.9)], [0, -1, 0], (one ? 5400 : 4600) * DIM, COOL, f.circuit, src);
    } else if (f.type === 'X-2') {
      const k = f.wall![1] === 'x' ? 0 : 2, sg = f.wall![0] === '+' ? 1 : -1, a = f.at!, into: V3 = k === 0 ? [sg, 0, 0] : [0, 0, sg], o: V3 = k === 0 ? [f.face!, yOf(f.y), a] : [a, yOf(f.y), f.face!];
      if (f.flag) { flagged(o, into, src, f.circuit, n0); continue; }
      const K = new Kit(w, { o, z: k === 0 ? [0, 0, 1] : [1, 0, 0], y: UP, d: into }, src, 'arch:light');
      K.box(-i(6), 0, -i(3.2), i(6), i(7.5), 0, WHITE, 'exit light: its box, 12" x 7 1/2"', 'exit'); exitFace(K, k, sg, n0, f.circuit, src);
    } else {
      const o: V3 = [f.x, yOf(f.y) - i(1.63), f.z], K = new Kit(w, { o, z: [0, 0, 1], y: UP, d: [1, 0, 0] }, src, 'arch:light'); K.box(-i(2.04), 0, -i(2.04), i(2.04), i(1.63), i(2.04), 'conduit_paint', 'its outlet box, 4" (v2.19.7)', 'outlet'); lampholder(K, 'y');
      glow(n0, [f.x, o[1] - i(5.5) * BULB, f.z], [i(1) * BULB, 0, 0], [0, 0, i(1) * BULB], [0, -1, 0], 1600, [1.25, 0.93, 0.7], f.circuit, src);
    }
  }
  for (const s of [...N.signs, ...B4.signs, ...B3.signs, ...B2.signs] as Sign[]) sign(w, s);
  return { notes: [`B6 and B5: ${lit} lights on ${new Set((L.fixtures as Fx[]).map(f => f.circuit)).size} circuits, ${N.signs.length} signs`] };
}
/** a keyless porcelain lampholder with its bulb, fixed at the kit's plane, hanging (y) or standing out from a wall (d).  v2.15.22, the user: "the little light-bulb fixtures are so tiny, maybe scale them up slightly" */
const BULB = 1.3;
export function lampholder(K: Kit, axis: 'y' | 'd') {
  const st = (p: [number, number][]) => p.map(([a, r]) => [i(a) * BULB, i(r) * BULB] as [number, number]), O: V3 = [0, 0, 0];
  K.turn(O, axis, st([[-1.5, 1.25], [-0.6, 1.4], [-0.6, 2.25], [-0.1, 2.25], [0, 2.15]]), 'enamel', 'porcelain lampholder', 'holder');
  for (const s of [-1, 1]) K.turn([s * i(1.84) * BULB, 0, 0], axis, st([[-0.72, 0.12], [-0.6, 0.17]]), 'satin_chrome', 'a screw of the lampholder', 'holder');
  K.turn(O, axis, st([[-5.4, 0.5], [-5.1, 0.95], [-4.3, 1.19], [-3.5, 1.05], [-2.4, 0.6], [-1.5, 0.52]]), LAMP, 'its bulb, 100 W', 'lamp');
}
/** seen from before the wall (its way in: `sg` on x or z), does the frame's z run from right to left?  The reader's right is into x up */
const flipped = (k: number, sg: number) => (k === 0 ? sg < 0 : sg > 0);

function sign(w: World, s: Sign) {
  if (s.on) return;   // (on a door's leaf: b6_walls.ts)
  const into: V3 = s.k === 0 ? [s.sg, 0, 0] : [0, 0, s.sg], stair = s.kind === 'stair', T = i(0.125), src = `the user, 2026-12-24 (${stair ? '106 Floor Stairs.png' : 'black, white letters, braille'}): sign at ${s.door}`;
  const o: V3 = s.k === 0 ? [s.face, yOf(s.y), s.at] : [s.at, yOf(s.y), s.face], z: V3 = s.k === 0 ? [0, 0, 1] : [1, 0, 0], K = new Kit(w, { o, z, y: UP, d: into }, src, 'arch:sign'), W = s.w / 2, H = s.h / 2, fl = flipped(s.k, s.sg);
  const t = stair ? i(0.75) : T, F = new Kit(w, { o: K.at(0, 0, -t), z, y: UP, d: into }, src, 'arch:sign');
  K.box(-W, -H, -t, W, H, 0, stair ? 'sign_cream' : 'black_paint', 'its plate', 'plate');
  if (stair) {   // the photograph's: the stair's name, FLOOR small, the floor's figures large, all from one left edge; a screw at each corner
    const L0 = (fl ? 1 : -1) * (W - i(1.2)), room = s.w - i(2.4), h = Math.min(i(1.5), room / textWidth(s.lines[0]));
    letter(F, s.lines[0], L0, H - i(1.0) - h, h, RAISED, 'black_paint', 'its letters', 'letter', fl, true);
    letter(F, light(s.lines[1]), L0, H - i(3.65), i(0.9), RAISED, 'black_paint', 'its letters', 'letter', fl, true);
    { const t = `${s.lines[0]} FLOOR ${s.lines[2]}`, bw = brailleWidth(t); braille(F, t, L0 - Math.sign(L0) * bw / 2, -H + i(0.78), RAISED, 'sign_cream', 'its braille', 'braille', fl); }   // (v2.20.16, the user: "don't forget the brail (cream too) under the B4 on the floor sign")
    letter(F, s.lines[2], L0, -H + i(1.25), i(4.0), RAISED, 'black_paint', 'its letters', 'letter', fl, true);
    for (const a of [-1, 1]) for (const b of [-1, 1]) F.turn([a * (W - i(0.5)), b * (H - i(0.5)), 0], 'd', [[-RAISED, i(0.12)], [0, i(0.17)]], 'satin_chrome', 'a screw', 'screw');
  } else roomFace(F, s.lines, H, fl);
}
/** a room's name: white raised letters 1" high on black, braille under them */
function roomFace(F: Kit, lines: string[], H: number, fl: boolean) {
  let y = H - i(0.55); for (const l of lines) { y -= i(1); letter(F, l, 0, y, i(1), RAISED, WHITE, 'its letters, 1" high, raised', 'letter', fl); y -= i(0.4); }
  y -= i(0.1); for (const l of lines) { braille(F, l, 0, y, RAISED, WHITE, 'its braille', 'braille', fl); y -= i(0.45); }
}
export const roomSize = (lines: string[]): [number, number] => [Math.max(8 * IN, Math.max(...lines.map(l => Math.max(textWidth(l) * IN, brailleWidth(l)))) + 1.5 * IN), (1.4 * lines.length + 0.45 * lines.length + 1.15) * IN];
/** the same on a door's leaf (v2.15.22) */
export function roomSign(w: World, o: V3, z: V3, into: V3, lines: string[], where: string) {
  const [sw, h] = roomSize(lines), T = i(0.125), fl = -into[2] * z[0] + into[0] * z[2] < 0, src = `the user, 2026-12-25: sign on the door of ${where}`;
  const K = new Kit(w, { o, z, y: UP, d: into }, src, 'arch:sign'), F = new Kit(w, { o: K.at(0, 0, -T), z, y: UP, d: into }, src, 'arch:sign');
  K.box(-sw / 2, -h / 2, -T, sw / 2, h / 2, 0, 'black_paint', 'its plate', 'plate'); roomFace(F, lines, h / 2, fl);
}
