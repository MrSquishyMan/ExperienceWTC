// TOWER A: B6's plumbing beside its pipes (v2.17.1): the three sump pumps (P-A-94 rev 5: 30 gpm, 25 ft, 1/2 hp in the condensate pits; 20 gpm, 25 ft, 1/3 hp in F.E. 50's pit), the floor drains
//   they spill to, the hose bibbs by the columns (P-A-2 rev 4) and the fire standpipe's sleeves.  The pumps' form (submersible, on three legs) ASSUMED; the pipes: b6_pipes.ts (tools/plans/b6_plumb.py).
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import { World } from '../world/world';
import { Kit } from '../gen/kit';
import { mover } from '../gen/door';
import { inch as i } from '../gen/mep';
import D from '../../data/tower_a/b6_plumb.json';

const O: V3 = [0, 0, 0];
interface Sump { n: string; at: [number, number]; el: number; gpm: number; hp: string; unit: string }
interface Bibb { n: string; at: V3; way: V3; id: string }

export function buildPlumb(w: World): string {
  for (const s of D.sumps as unknown as Sump[]) sump(w, s); for (const b of D.bibbs as unknown as Bibb[]) bibb(w, b);
  // v2.20.16: all of P-J-2 rev 3's floor drains; a hole in the slab under each, its body in it, the pipe up into that (tools/plans/p_j_2.py)
  for (const s of D.sumps as unknown as Sump[]) w.sumps.push({ unit: `RUN-SUMP-${/^F/.test(s.n) ? 'FE50' : /^n/.test(s.n) ? 'north' : 'south'}`, at: [s.at[0], yOf(s.el), s.at[1]], gpm: s.gpm });
  for (const [x, el, z, kind, size] of D.drains as unknown as [number, number, number, string, number][]) {
    w.drains.push([x, yOf(el), z]);
    const K = new Kit(w, { o: [x, yOf(el), z], z: [0, 0, 1], y: [0, 1, 0], d: [1, 0, 0] }, `P-J-2 rev 3: ${size}" floor drain "${kind}" (its form ASSUMED)`, 'plumb:b6:drain'), R = size / 2 + 2.5, S = R - 1.4;
    K.turn(O, 'y', [[0, i(R)], [i(0.12), i(R)]], 'cast_iron', "the floor drain's rim", 'drain'); K.turn(O, 'y', [[i(0.12), i(S)], [i(0.16), i(S)]], 'black_paint', 'the dark of its strainer', 'drain');
    for (let k = -2; k <= 2; k++) { const u = k * S * 0.385, h = Math.sqrt((S * 1.15) ** 2 - u * u) / 12; K.box(-h, i(0.16), i(u) - i(0.16), h, i(0.24), i(u) + i(0.16), 'cast_iron', 'its strainer', 'drain'); }
  }
  return `${D.sumps.length} sump pumps, ${D.bibbs.length} hose bibbs`;
}
function sump(w: World, s: Sump) {
  const K = new Kit(w, { o: [s.at[0], yOf(s.el), s.at[1]], z: [-1, 0, 0], y: [0, 1, 0], d: [0, 0, 1] }, `sump pump, ${s.n} (P-A-2 rev 4, P-A-94 rev 5: ${s.gpm} gpm, 25 ft, ${s.hp} hp; its form ASSUMED)`, 'plumb:b6:sump'), M = 'valve_iron'; K.collide = true;
  for (let k = 0; k < 3; k++) { const a = 2 * Math.PI * k / 3 + 0.5; K.turn([i(3) * Math.cos(a), 0, i(3) * Math.sin(a)], 'y', [[0, i(0.7)], [i(2), i(0.7)]], M, 'a foot', 'sump'); }
  K.turn(O, 'y', [[i(2), i(3.8)], [i(2.6), i(3.8)]], M, 'its strainer', 'sump'); K.turn(O, 'y', [[i(2.6), i(4.6)], [i(6), i(4.6)]], M, 'its volute', 'sump'); K.turn(O, 'y', [[i(6), i(3.7)], [i(15), i(3.7)]], 'equip_dark', 'its motor, sealed', 'sump'); K.turn(O, 'y', [[i(15), i(3.7)], [i(15.7), i(3.5)], [i(16.2), i(3)], [i(16.5), i(2.2)]], 'equip_dark', 'its motor, sealed', 'sump');
  // the discharge beside the volute, up to where its pipe begins
  K.turn([0, i(4.3), 0], 'd', [[i(4.65), i(1.15)], [i(5.9), i(1.2)], [i(6.9), i(1.2)], [i(7.25), i(1)], [i(7.45), i(0.6)]], M, "its discharge's elbow", 'sump'); K.turn([0, 0, i(6.2)], 'y', [[i(5.5), i(1.25)], [i(9), i(1.25)]], M, 'its discharge', 'sump');
}
/** a 3/4" hose bibb at the foot of its drop: a tee's nipple out of the wall's way, the faucet, a handle that turns */
function bibb(w: World, b: Bibb) {
  const [a, , c] = b.way, K = new Kit(w, { o: [b.at[0], yOf(b.at[1]), b.at[2]], z: b.way, y: [0, 1, 0], d: [-c, 0, a] }, `P-A-2 rev 4: 3/4" hose bibb ${b.n}`, 'plumb:b6:bibb'), M = 'brass';
  K.turn(O, 'y', [[-i(1.3), i(0.72)], [i(0.9), i(0.72)]], M, 'its elbow', 'bibb'); K.turn(O, 'z', [[i(0.72), i(0.55)], [i(3), i(0.55)]], M, 'its nipple', 'bibb'); K.turn(O, 'z', [[i(3), i(0.85)], [i(4.6), i(0.85)]], M, 'its body', 'bibb'); K.turn(O, 'z', [[i(4.6), i(0.6)], [i(5.8), i(0.6)]], M, 'its body', 'bibb');
  K.turn([i(5.2), 0, 0], 'y', [[-i(2), i(0.62)], [-i(0.62), i(0.55)]], M, 'its hose thread', 'bibb'); K.turn([i(3.8), 0, 0], 'y', [[i(0.85), i(0.45)], [i(2.2), i(0.3)]], M, 'its bonnet', 'bibb');
  const wb = new World('wheel'), H = new Kit(wb, { ...K.f, o: O }, K.src, K.tag); H.turn(O, 'y', [[0, i(0.35)], [i(0.5), i(0.35)]], 'valve_wheel', "its handle's hub", 'wheel'); for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) H.box(p ? Math.min(p * i(0.33), p * i(1.25)) : -i(0.2), i(0.08), q ? Math.min(q * i(0.33), q * i(1.25)) : -i(0.2), p ? Math.max(p * i(0.33), p * i(1.25)) : i(0.2), i(0.4), q ? Math.max(q * i(0.33), q * i(1.25)) : i(0.2), 'valve_wheel', 'its handle', 'wheel');
  w.vents.push({ unit: b.id, at: K.at(i(5.2), -i(2.1), 0), out: [0, -1, 0], side: [1, 0, 0], half: [i(0.3), i(0.3)], v: 6 }); w.sounders.push({ kind: 'water', of: b.id, at: K.at(i(5.2), -1.4, 0) });   // (v2.18.2: open, water runs out of it: WTCPlant)
  const p = K.at(i(3.8), i(2.2), 0), m = mover(w, wb, () => ({ p, yaw: 0 })); w.doors.push({ leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: 1, open: 0, target: 0, label: `the hose bibb ${b.n}`, locked: '', reach: 0.2, movers: [m], parts: m.parts, valve: { axis: [0, 1, 0], turns: 2 }, plant: { id: b.id, kind: 'valve', system: 'CW', normal: false } });
}
