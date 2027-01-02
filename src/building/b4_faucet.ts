// TOWER A: the service faucets over the mop basins of B4's (v2.20.8), B3's (v2.21.4) B2's (v2.22.4) and B1's (v2.23.4) janitor's closets.  P-A-5 rev 5: 1" cold and hot water "up & drop to fixture"; its details' sheet P-A-17 is not at hand: ASSUMED the usual one over such a basin
//   (the user, 2026-12-28: "as normal ones"): rough chrome, two handles 8" apart, 3'-0" over the floor on the wall the lines come through, a vacuum breaker, a spout with a pail hook and a 3/4" hose thread, a brace up to the wall.
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import { mover } from '../gen/door';
import { Kit, type Frame } from '../gen/kit';
import type { P2 } from '../gen/plate';
import { World } from '../world/world';
import { mitred } from './b6_elec';

const i = (v: number) => v / 12, O: V3 = [0, 0, 0];
export function buildFaucets(w: World): void { faucet(w, 'b4', 267, 21.0417, 'P-A-5 rev 5'); faucet(w, 'b3', 277, 20.708, 'P-A-6 rev 7'); faucet(w, 'b2', 287, 20.708, 'P-A-7 rev 7'); faucet(w, 'b1', 297, 0, 'P-A-8 rev 12', { o: [103.583 - 133.5, yOf(297), 103.583 - 126.1], z: [0, 0, -1], y: [0, 1, 0], d: [1, 0, 0] }); }
function faucet(w: World, lv: string, el: number, face: number, sheet: string, f: Frame = { o: [-24.08, yOf(el), face], z: [-1, 0, 0], y: [0, 1, 0], d: [0, 0, -1] }): void {
  const src = `the mop basin's faucet (${sheet}; its form ASSUMED)`, M = 'satin_chrome', K = new Kit(w, f, src, `plumb:${lv}:faucet`), D = i(2.4);
  for (const s of [-1, 1]) { K.turn([s * i(4), 0, 0], 'd', [[0.002, i(1.35)], [i(0.12), i(1.35)], [i(0.4), i(0.8)], [D - i(0.72), i(0.52)]], M, 'its shank, a flange on the wall', 'faucet'); K.turn([s * i(4), 0, D], 'y', [[-i(0.75), i(0.5)], [-i(0.6), i(0.72)], [i(0.6), i(0.72)], [i(0.75), i(0.5)], [i(1.3), i(0.46)], [i(1.5), i(0.3)]], M, "a valve's body and bonnet", 'faucet'); }
  K.turn([0, 0, D], 'z', [[-i(3.27), i(0.5)], [i(3.27), i(0.5)]], M, 'its bridge', 'faucet');
  K.turn([0, 0, D], 'y', [[i(0.5), i(0.5)], [i(0.6), i(0.55)], [i(2.1), i(0.55)], [i(2.15), i(0.85)], [i(3.1), i(0.85)], [i(3.4), i(0.6)], [i(3.5), i(0.2)]], M, 'its vacuum breaker', 'faucet');
  const at = (y: number, d: number) => K.at(0, i(y), i(d)); mitred(w, [at(1.35, 2.96), at(1.35, 8), at(1.05, 8.6), at(0.4, 8.75), at(-0.6, 8.75)], i(0.42), M, `${src}: its spout`, `plumb:${lv}:faucet:spout`);
  K.turn([0, 0, i(8.75)], 'y', [...[0, 1, 2, 3].flatMap((k): P2[] => [[-i(1.75 - k * 0.24), i(0.48)], [-i(1.63 - k * 0.24), i(0.56)]]), [-i(0.79), i(0.48)], [-i(0.6), i(0.5)]], M, 'its hose thread', 'faucet');
  K.box(-i(0.2), i(1.78), i(6.6), i(0.2), i(2.25), i(6.9), M, 'its pail hook', 'faucet'); K.box(-i(0.2), i(1.78), i(7.35), i(0.2), i(2.4), i(7.6), M, 'its pail hook', 'faucet');
  mitred(w, [at(9.36, 0.34), at(2.02, 5.5)], i(0.16), M, `${src}: its brace up to the wall`, `plumb:${lv}:faucet:brace`); K.turn([0, i(9.6), 0], 'd', [[0.002, i(0.9)], [i(0.12), i(0.9)], [i(0.2), i(0.7)]], M, "its brace's foot on the wall", 'faucet');
  for (const [s, sys, name, ink] of [[-1, 'HW', 'hot', 'fa_red'], [1, 'CW', 'cold', 'equip_blue']] as [number, string, string, string][]) {
    const b = new World('wheel'), H = new Kit(b, { ...K.f, o: O }, src, K.tag); H.turn(O, 'y', [[0, i(0.42)], [i(0.5), i(0.42)]], M, "its handle's hub", 'wheel'); H.turn(O, 'y', [[i(0.5), i(0.3)], [i(0.55), i(0.3)]], ink, `its handle's button, ${name}`, 'wheel');
    for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) H.box(p ? Math.min(p * i(0.38), p * i(1.35)) : -i(0.19), i(0.08), q ? Math.min(q * i(0.38), q * i(1.35)) : -i(0.19), p ? Math.max(p * i(0.38), p * i(1.35)) : i(0.19), i(0.42), q ? Math.max(q * i(0.38), q * i(1.35)) : i(0.19), M, `its handle, ${name} water`, 'wheel');
    const id = `${sys}-${lv.toUpperCase()}-JAN`, p = K.at(s * i(4), i(1.5), D), m = mover(w, b, () => ({ p, yaw: 0 })), spout = K.at(0, -i(1.8), i(8.75)); w.vents.push({ unit: id, at: spout, out: [0, -1, 0], side: [1, 0, 0], half: [i(0.3), i(0.3)], v: 6, drain: [f.o[0] + f.d[0] * 1.5, yOf(el - 3) + i(2.95), f.o[2] + f.d[2] * 1.5] }); w.sounders.push({ kind: 'water', of: id, at: K.at(0, -2, i(8.75)) });
    w.doors.push({ leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: 1, open: 0, target: 0, label: `the mop basin's ${name} water`, locked: '', reach: 0.2, movers: [m], parts: m.parts, valve: { axis: [0, 1, 0], turns: 2 }, plant: { id, kind: 'valve', system: sys, normal: false } });
  }
}
