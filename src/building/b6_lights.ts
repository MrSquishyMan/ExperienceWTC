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
import { letter, braille, textWidth } from '../gen/lettering';
import L from '../../data/tower_a/b6_lights_hung.json';
import N from '../../data/tower_a/b6_signs.json';

interface Fx { level: string; x: number; z: number; along: string; type: string; circuit: string; wall?: string; face?: number; at?: number; y: number; stems?: number[][] }
interface Sign { kind: string; lines: string[]; k: number; sg: number; face: number; at: number; y: number; w: number; h: number; door: string; on?: string }
const IN = 1 / 12, i = (v: number) => v * IN, UP: V3 = [0, 1, 0], WHITE = 'enamel', LAMP = 'lamp', COOL: V3 = [0.98, 1.0, 1.06];
/** depth of a single lamp's channel fixture, from its lamp's front to its back */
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
    K.turn([0, ym, 0], 'z', [[s * L, i(0.44)], [s * (L + i(0.08)), i(0.42)]], WHITE, 'a knockout for conduit, closed', 'housing');
  }
}
/** a stem's fittings: a hex nut on the housing (its back at b), at the canopy (its foot at c) a swivel */
function stemFittings(K: Kit, z: number, b: number, c: number) {
  const hex = (r: number): [number, number][] => Array.from({ length: 6 }, (_, k) => [r * Math.cos(k * Math.PI / 3), r * Math.sin(k * Math.PI / 3)]);
  K.prism([z, 0, 0], [1, 0, 0], [0, 0, 1], UP, hex(i(0.55)), b, b + i(0.25), 'steel', 'the stem\'s nut', 'stem');
  K.turn([z, 0, 0], 'y', [[c - i(0.95), i(0.34)], [c - i(0.7), i(0.55)], [c - i(0.35), i(0.62)], [c, i(0.55)]], WHITE, 'the stem\'s swivel', 'stem');
}
/** two lamps under a reflector: y = 0 its lip, its back at RISE.  v2.15.13, after the user's two photographs of the hung ones: a round-shouldered wing on each side of the ballast's housing, their
 *  ends open and a little past the housing's */
function reflector(K: Kit, w: World) {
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
  for (const f of L.fixtures as Fx[]) {
    const src = `E-A-${f.level === 'B6' ? 2 : 3} rev 1: ${f.type}, circuit ${f.circuit}`, X = f.along === 'x', z: V3 = X ? [1, 0, 0] : [0, 0, 1], d: V3 = X ? [0, 0, 1] : [1, 0, 0], n0 = shown();
    if (f.type[0] === 'F' && f.wall) {
      const k = f.wall[1] === 'x' ? 0 : 2, sg = f.wall[0] === '+' ? 1 : -1, into: V3 = k === 0 ? [sg, 0, 0] : [0, 0, sg], out: V3 = [-into[0], 0, -into[2]], v = f.face! - sg * STRIP;
      const K = new Kit(w, { o: k === 0 ? [v, yOf(f.y), f.z] : [f.x, yOf(f.y), v], z, y: into, d: UP }, src, 'arch:light'); strip(K);
      glow(n0, K.at(0, -i(0.1), 0), [z[0] * i(23), 0, z[2] * i(23)], [0, i(0.75), 0], out, 2900, COOL, f.circuit, src);
    } else if (f.type[0] === 'F') {
      const one = f.type === 'FE', K = new Kit(w, { o: [f.x, yOf(f.y) + (one ? RISE - STRIP : 0), f.z], z, y: UP, d }, src, 'arch:light');
      if (one) twin(K); else reflector(K, w);
      for (const [s, top] of f.stems ?? []) {
        const t = yOf(top) - yOf(f.y) - (one ? RISE - STRIP : 0), b = one ? STRIP : RISE;
        K.turn([i(s), 0, 0], 'y', [[b + i(0.25), i(0.34)], [t - i(1.95), i(0.34)]], WHITE, 'its stem', 'stem'); K.turn([i(s), 0, 0], 'y', [[t - i(1), i(1.2)], [t - i(0.4), i(2.1)], [t, i(2.1)]], WHITE, 'its stem\'s canopy', 'stem');
        stemFittings(K, i(s), b, t - i(1));
      }
      glow(n0, K.at(0, one ? -i(0.1) : 0, 0), [z[0] * i(23), 0, z[2] * i(23)], [d[0] * i(one ? 2 : 5.9), 0, d[2] * i(one ? 2 : 5.9)], [0, -1, 0], one ? 5400 : 4600, COOL, f.circuit, src);
    } else if (f.type === 'X-2') {
      const k = f.wall![1] === 'x' ? 0 : 2, sg = f.wall![0] === '+' ? 1 : -1, a = f.at!, into: V3 = k === 0 ? [sg, 0, 0] : [0, 0, sg], K = new Kit(w, { o: k === 0 ? [f.face!, yOf(f.y), a] : [a, yOf(f.y), f.face!], z: k === 0 ? [0, 0, 1] : [1, 0, 0], y: UP, d: into }, src, 'arch:light');
      K.box(-i(6), 0, -i(3.2), i(6), i(7.5), 0, WHITE, 'exit light: its box, 12" x 7 1/2"', 'exit');
      K.box(-i(5.5), i(0.5), -i(3.3), i(5.5), i(7), -i(3.2), 'sign_cream', 'its lens', 'exit');
      for (const [a0, b0, a1, b1] of [[-6, 0, 6, 0.5], [-6, 7, 6, 7.5], [-6, 0.5, -5.5, 7], [5.5, 0.5, 6, 7]]) K.box(i(a0), i(b0), -i(3.4), i(a1), i(b1), -i(3.2), WHITE, 'the frame round its lens', 'exit');
      for (const s of [-1, 1]) K.turn([s * i(5.4), 0, -i(3.3)], 'y', [[-i(0.07), i(0.09)], [0, i(0.13)]], 'satin_chrome', 'a screw that holds the frame', 'exit');
      const F = new Kit(w, { o: K.at(0, 0, -i(3.3)), z: K.f.z, y: UP, d: into }, src, 'arch:light');
      letter(F, 'EXIT', 0, i(1.75), i(4), RAISED, 'exit_red', 'its letters, lit red from inside', 'exit', flipped(k, sg));
      glow(n0, K.at(0, i(3.75), -i(3.4)), k === 0 ? [0, 0, i(5.5)] : [i(5.5), 0, 0], [0, i(3.2), 0], [-into[0], 0, -into[2]], 15, [1, 0.06, 0.04], f.circuit, src);   // (v2.15.17: the user: "exit signs glow red"; 15 lm ASSUMED)
    } else {
      const K = new Kit(w, { o: [f.x, yOf(f.y), f.z], z: [0, 0, 1], y: UP, d: [1, 0, 0] }, src, 'arch:light');
      K.turn([0, 0, 0], 'y', [[-i(1.5), i(1.25)], [-i(0.6), i(1.4)], [-i(0.6), i(2.25)], [-i(0.1), i(2.25)], [0, i(2.15)]], 'enamel', 'porcelain lampholder', 'holder');
      for (const s of [-1, 1]) K.turn([s * i(1.84), 0, 0], 'y', [[-i(0.72), i(0.12)], [-i(0.6), i(0.17)]], 'satin_chrome', 'a screw of the lampholder', 'holder');
      K.turn([0, 0, 0], 'y', [[-i(5.4), i(0.5)], [-i(5.1), i(0.95)], [-i(4.3), i(1.19)], [-i(3.5), i(1.05)], [-i(2.4), i(0.6)], [-i(1.5), i(0.52)]], LAMP, 'its bulb, 100 W', 'lamp');
      glow(n0, [f.x, yOf(f.y) - i(5.5), f.z], [i(1), 0, 0], [0, 0, i(1)], [0, -1, 0], 1600, [1.25, 0.93, 0.7], f.circuit, src);
    }
  }
  for (const s of N.signs as Sign[]) sign(w, s);
  return { notes: [`B6 and B5: ${lit} lights on ${new Set((L.fixtures as Fx[]).map(f => f.circuit)).size} circuits, ${N.signs.length} signs`] };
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
    letter(F, s.lines[0], L0, H - i(1.2) - h, h, RAISED, 'black_paint', 'its letters', 'letter', fl, true);
    letter(F, s.lines[1], L0, H - i(3.9), i(0.95), RAISED, 'black_paint', 'its letters', 'letter', fl, true);
    letter(F, s.lines[2], L0, -H + i(1.2), i(4.4), RAISED, 'black_paint', 'its letters', 'letter', fl, true);
    for (const a of [-1, 1]) for (const b of [-1, 1]) F.turn([a * (W - i(0.5)), b * (H - i(0.5)), 0], 'd', [[-RAISED, i(0.12)], [0, i(0.17)]], 'satin_chrome', 'a screw', 'screw');
  } else {
    let y = H - i(0.55); for (const l of s.lines) { y -= i(1); letter(F, l, 0, y, i(1), RAISED, WHITE, 'its letters, 1" high, raised', 'letter', fl); y -= i(0.4); }
    y -= i(0.1); for (const l of s.lines) { braille(F, l, 0, y, RAISED, WHITE, 'its braille', 'braille', fl); y -= i(0.45); }
  }
}
