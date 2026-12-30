// TOWER A, B3 (v2.21.4): the fixtures of the toilets east of Stairway B.  How many and where: the REOA plan of 2002 (docs/readings/b3_architecture.md: read off it, on no construction sheet: ASSUMED); tools/plans/b3_plumb.py has the places and
//   the pipes to them.  Their make and shape are on no sheet: the common ones of the time, ASSUMED: white vitreous china; floor-set closets with elongated bowls, black open-front seats and exposed flush valves (11 1/2" over the bowl);
//   wall-hung basins 20" x 18", their rims 31" over the floor; wall-hung urinals with shields, their lips 24" over it; partitions of enameled sheet steel on pilasters, a foot clear of the floor, braced overhead, their doors swinging in.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import { mover } from '../gen/door';
import { Kit } from '../gen/kit';
import type { P2 } from '../gen/plate';
import { World } from '../world/world';
import { mitred } from './b6_elec';
import P from '../../data/tower_a/b3_plumb.json';
// v2.21.7: they work: a basin's two taps turn, a flush valve's handle goes down and comes up again by itself after three seconds (`closer`), the water behind the branch valves CW-B3-WC and HW-B3-WC
//   (tools/plans/b6_net.py; `tap` in src/world/plant.ts): ids CW-B3-C1-FLUSH (closets, the women's first), CW-B3-U1-FLUSH, CW- and HW-B3-W1-TAP (the women's basins), -M1-TAP (the men's).

const C = 103.583, FL = 274 + 0.125 / 12, i = (v: number) => v / 12, CHINA = 'enamel', M = 'satin_chrome', PANEL = 'enamel_grey', X: V3 = [1, 0, 0], Y: V3 = [0, 1, 0], Z: V3 = [0, 0, 1];
const SRC = "the toilets of B3 (REOA plan of 2002: ASSUMED; the fixtures' make ASSUMED)";
type Poly = P2[];
/** an outline round a centre (inches): a half-width, how far to the back and to the front; `n` flats, one of them square to the wall at the back */
const egg = (a: number, back: number, front: number, n = 20): Poly => Array.from({ length: n }, (_, k) => { const t = 2 * Math.PI * (k + 0.5) / n, s = Math.sin(t), c = Math.cos(t), r = 1 / Math.hypot(s / a, c / (c > 0 ? back : front)); return [r * s, -r * c] as P2; });
/** one layer of a hollow shape round the axis (0, d0): between the outline scaled by o0 / o1 (at y0 / y1) and by i0 / i1 (0: solid to the axis); `skip`: facets left out; inches */
function layer(K: Kit, d0: number, S: Poly, y0: number, y1: number, o0: number, o1: number, i0: number, i1: number, mat: string, what: string, tag: string, skip: number[] = [], inner = S) {
  const n = S.length, at = i(d0);
  for (let k = 0; k < n; k++) {
    if (skip.includes(k)) continue; const p = S[k], q = S[(k + 1) % n], u = inner[k], v = inner[(k + 1) % n], O = Math.max(o0, o1), I = Math.min(i0, i1), f = (a: P2, s: number): P2 => [i(a[0] * s), i(a[1] * s)], more: [number, number, number, number][] = [];
    /** the slanted face through an edge scaled by s0 at y0 and s1 at y1 */
    const slope = (a: P2, b: P2, s0: number, s1: number, out: 1 | -1) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); let m: P2 = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L]; if (m[0] * a[0] + m[1] * a[1] < 0) m = [-m[0], -m[1]]; const h = i(m[0] * a[0] + m[1] * a[1]), g = h * (s1 - s0) / i(y1 - y0), l = Math.hypot(1, g); more.push([out * m[0] / l, out * m[1] / l, -out * g / l, out * (h * s0 - g * i(y0)) / l]); };
    if (Math.abs(o0 - o1) > 1e-9) slope(p, q, o0, o1, 1); if (I > 0 && Math.abs(i0 - i1) > 1e-9) slope(u, v, i0, i1, -1);
    K.prism([0, 0, at], X, Z, Y, I > 0 ? [f(p, O), f(q, O), f(v, I), f(u, I)] : [f(p, O), f(q, O), [0, 0]], i(y0), i(y1), mat, what, tag, more).seams = 63;
  }
}
/** an exposed flush valve on a spud at height y0 (inches), 4 3/4" from the wall; the supply comes out of the wall beside it */
/** a valve that the hand works: `b`: its moving part, about the pivot p */
function works(w: World, K: Kit, b: World, p: V3, id: string, label: string, axis: V3, turns: number, spout: V3, half: V3, closer = false) {
  const m = mover(w, b, () => ({ p, yaw: 0 })); w.vents.push({ unit: id, at: spout, out: [0, -1, 0], side: [1, 0, 0], half: [half[0], half[2]], v: 1.6 }); w.sounders.push({ kind: 'water', of: id, at: spout });
  w.doors.push({ leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: 1, open: 0, target: 0, label, locked: '', reach: 0.2, ...(closer ? { closer: true } : {}), movers: [m], parts: m.parts, valve: { axis, turns }, plant: { id, kind: 'valve', system: id.slice(0, 2), normal: false } });
}
function flushValve(K: Kit, y0: number, what: string, r: number, id: string, spout: V3) {
  const D = i(4.75), O: V3 = [0, 0, D], c = y0 + 11.5, W = `${what}'s flush valve`, T = (st: P2[]): P2[] => st.map(([a, b]) => [i(a), i(b)]);
  K.turn(O, 'y', T([[y0, r + 0.45], [y0 + 0.9, r + 0.45], [y0 + 1, r]]), M, `${W}: the nut on the spud`, 'valve'); K.turn(O, 'y', T([[y0 + 1, r], [c - 2.6, r]]), M, `${W}: its flush tube`, 'valve');
  K.turn(O, 'y', T([[c - 2.6, r + 0.3], [c - 1.7, r + 0.3], [c - 1.5, 1.1], [c + 0.9, 1.2], [c + 1, 1.5], [c + 2, 1.5], [c + 2.4, 1.15], [c + 2.6, 0.5]]), M, `${W}: its body and cover`, 'valve');
  K.turn([0, i(c), D], 'z', T([[1.215, 0.8], [2, 0.8], [2.1, 0.52], [3.9, 0.52]]), M, `${W}: its tailpiece and nut`, 'valve'); K.turn([i(4.75), i(c), 0], 'd', T([[0.01, 1.4], [0.12, 1.4], [0.35, 0.8], [0.35, 0.53], [3.6, 0.53], [3.6, 0.82], [6.1, 0.82], [6.3, 0.5]]), M, `${W}: the stop on its supply`, 'valve');
  K.turn([0, i(c), D], 'z', T([[-2.1, 0.55], [-1.215, 0.62]]), M, `${W}: its handle's nut`, 'valve');
  const b = new World('handle'), H = new Kit(b, { ...K.f, o: [0, 0, 0] }, K.src, K.tag); H.turn([0, 0, 0], 'z', T([[-3, 0.24], [-2.8, 0.36], [-0.82, 0.24]]), M, `${W}: its handle`, 'handle');
  const { z, y, d } = K.f, up = (d[1] * z[2] - d[2] * z[1]) * y[0] + (d[2] * z[0] - d[0] * z[2]) * y[1] + (d[0] * z[1] - d[1] * z[0]) * y[2];   // (its outer end goes down)
  works(K.w, K, b, K.at(-i(1.3), i(c), D), id, `the flush valve of ${what}`, d, Math.sign(up) * 0.04, spout, [i(1.2), 0, i(0.4)], true);
}
function closet(w: World, o: V3, z: V3, d: V3, name: string, id: string) {
  const K = new Kit(w, { o, z, y: Y, d }, `${SRC}: ${name}`, 'plumb:b3:fixture:closet'), D0 = 17.2, B = egg(7, 8, 10.8), N = 'a water closet', foot = egg(4.6, 9.2, 8.4); K.collide = true;
  layer(K, 14.6, foot, 0, 1, 1, 1, 0, 0, CHINA, `${N}: its foot`, 'bowl'); layer(K, 14.6, foot, 1, 5.5, 1, 0.84, 0, 0, CHINA, `${N}: its foot`, 'bowl');
  layer(K, D0, B, 5.5, 8.2, 0.55, 0.74, 0, 0, CHINA, `${N}: its bowl`, 'bowl'); layer(K, D0, B, 8.2, 12.6, 0.74, 0.93, 0.5, 0.74, CHINA, `${N}: its bowl`, 'bowl'); layer(K, D0, B, 12.6, 13.4, 0.93, 1, 0.74, 0.76, CHINA, `${N}: its rim`, 'bowl'); layer(K, D0, B, 13.4, 14.8, 1, 1, 0.76, 0.76, CHINA, `${N}: its rim`, 'bowl');
  K.collide = false; layer(K, D0, B, 8.2, 8.8, 0.495, 0.495, 0, 0, 'glass', `${N}: the water in it`, 'water'); K.collide = true;
  // the shelf behind the rim, the spud on it: from the bowl's back flats to 3" from the wall
  const back = B.map((p, k) => [p, B[(k + 1) % B.length]] as const).filter(([p, q]) => p[1] < 0 && q[1] < 0 && Math.abs(p[0]) < 4 && Math.abs(q[0]) < 4), xs = back.flat().map(p => p[0]), lo = Math.min(...xs), hi = Math.max(...xs);
  for (const [p, q] of back) K.prism([0, 0, 0], X, Z, Y, [[i(p[0]), i(3)], [i(q[0]), i(3)], [i(q[0]), i(D0 + q[1])], [i(p[0]), i(D0 + p[1])]], i(13.4), i(14.8), CHINA, `${N}: the shelf behind its rim`, 'bowl').seams = 63;
  K.prism([0, 0, 0], X, Z, Y, [[i(lo), i(3)], [i(hi), i(3)], [i(hi - 0.5), i(8.4)], [i(lo + 0.5), i(8.4)]], i(9), i(13.4), CHINA, `${N}: its inlet`, 'bowl').seams = 63;
  // the seat, open in front, on its hinge
  layer(K, D0, B, 15.1, 15.9, 1.02, 0.99, 0.7, 0.7, 'black_paint', `${N}: its seat, open in front`, 'seat', [9, 10]); for (const s of [-1, 1]) { K.box(i(s * 2.75 - 0.6), i(14.8), i(8.2), i(s * 2.75 + 0.6), i(15.6), i(9.0), M, `${N}: its seat's hinge`, 'seat'); for (const t of [[4.6, 11.5], [4.2, 24.6]]) K.box(i(s * t[0] * 1.27 - 0.5), i(14.8), i(t[1]), i(s * t[0] * 1.27 + 0.5), i(15.1), i(t[1] + 0.9), 'rubber', `${N}: its seat's bumper`, 'seat'); }
  flushValve(K, 14.8, N, 0.75, id, K.at(0, i(12.4), i(D0 - 4.6)));
}
function basin(w: World, o: V3, z: V3, d: V3, name: string, id: string) {
  const K = new Kit(w, { o, z, y: Y, d }, `${SRC}: ${name}`, 'plumb:b3:fixture:basin'), N = 'a wash basin', H = 31, D0 = 10.6, R: [number, number, number, number] = [-10, 0.02 - D0, 10, 18 - D0], n = 20; K.collide = true;
  // round the bowl: from its oval edge out to the rim, cut at the corners' angles too
  const A = [...Array.from({ length: n }, (_, k) => 2 * Math.PI * (k + 0.5) / n), ...[[R[0], R[1]], [R[2], R[1]], [R[2], R[3]], [R[0], R[3]]].map(([a, b]) => (Math.atan2(b, a) + 2 * Math.PI) % (2 * Math.PI))].sort((a, b) => a - b), dir = A.map(t => [Math.cos(t), Math.sin(t)] as P2);
  const oval: Poly = dir.map(([c, s]) => { const r = 1 / Math.hypot(c / 7, s / 5.2); return [r * c, r * s]; }), rim: Poly = dir.map(([c, s]) => { const r = Math.min(c > 1e-9 ? R[2] / c : c < -1e-9 ? R[0] / c : 1e9, s > 1e-9 ? R[3] / s : s < -1e-9 ? R[1] / s : 1e9); return [r * c, r * s]; });
  layer(K, D0, rim, H - 1.1, H, 1, 1, 1, 1, CHINA, `${N}: its top`, 'bowl', [], oval);
  for (const [a0, b0, a1, b1] of [[R[0], 17.1 - D0, R[2], R[3]], [R[0], R[1], R[0] + 0.9, 17.1 - D0], [R[2] - 0.9, R[1], R[2], 17.1 - D0], [R[0] + 0.9, R[1], R[2] - 0.9, R[1] + 0.9]]) K.box(i(a0), i(H - 5), i(D0 + b0), i(a1), i(H - 1.1), i(D0 + b1), CHINA, `${N}: its apron`, 'bowl');
  layer(K, D0, oval, H - 3.6, H - 1.1, 1.0, 1.1, 0.86, 1, CHINA, `${N}: its bowl`, 'bowl'); layer(K, D0, oval, H - 5.6, H - 3.6, 0.62, 1.0, 0.45, 0.86, CHINA, `${N}: its bowl`, 'bowl'); layer(K, D0, oval, H - 6.4, H - 5.6, 0.5, 0.62, 0, 0, CHINA, `${N}: its bowl`, 'bowl');
  const T = (st: P2[]): P2[] => st.map(([a, b]) => [i(a), i(b)]), O: V3 = [0, 0, i(D0)]; K.turn(O, 'y', T([[H - 5.6, 1.15], [H - 5.5, 1.05]]), M, `${N}: its waste`, 'waste'); K.turn(O, 'y', T([[H - 5.5, 0.6], [H - 5.42, 0.6]]), 'black_paint', `${N}: its waste's strainer`, 'waste');
  // the taps, 8" apart, and the spout between them
  for (const s of [-1, 1]) { K.turn([i(s * 4), 0, i(2.6)], 'y', T([[H, 1], [H + 0.3, 0.95], [H + 0.5, 0.6], [H + 1.3, 0.5]]), M, `${N}: a tap`, 'tap');
    const cold = s > 0, b = new World('tap'), L = new Kit(b, { ...K.f, o: [0, 0, 0] }, K.src, K.tag); L.turn([0, 0, 0], 'y', T([[0.01, 0.5], [0.25, 0.62], [0.6, 0.62], [0.78, 0.45]]), M, `${N}: a tap's handle`, 'handle'); L.turn([0, 0, 0], 'y', T([[0.78, 0.36], [0.82, 0.36]]), cold ? 'equip_blue' : 'fa_red', `${N}: a tap's button`, 'handle');
    for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) L.box(i(p ? Math.min(p * 0.6, p * 1.3) : -0.19), i(0.24), i(q ? Math.min(q * 0.6, q * 1.3) : -0.19), i(p ? Math.max(p * 0.6, p * 1.3) : 0.19), i(0.58), i(q ? Math.max(q * 0.6, q * 1.3) : 0.19), M, `${N}: a tap's handle`, 'handle');
    works(w, K, b, K.at(i(s * 4), i(H + 1.3), i(2.6)), `${cold ? 'CW' : 'HW'}-B3-${id}-TAP`, `the ${cold ? 'cold' : 'hot'} water of ${N}`, [0, 1, 0], 0.7 * (cold ? 1 : -1), K.at(0, i(H + 1.45), i(6.75)), [i(0.3), 0, i(0.3)]); }
  K.turn([0, 0, i(2.6)], 'y', T([[H, 1.1], [H + 0.3, 1.05], [H + 0.5, 0.75], [H + 1.6, 0.7]]), M, `${N}: its spout's foot`, 'tap'); mitred(w, [K.at(0, i(H + 1.6), i(2.6)), K.at(0, i(H + 2.3), i(2.6)), K.at(0, i(H + 3), i(3.5)), K.at(0, i(H + 2.75), i(6)), K.at(0, i(H + 2.1), i(6.7)), K.at(0, i(H + 1.5), i(6.75))], i(0.45), M, `${SRC}: ${name}: ${N}: its spout`, 'plumb:b3:fixture:basin:tap');
  // the trap, and the two stops with their tubes
  K.turn(O, 'y', T([[H - 8.4, 0.625], [H - 6.9, 0.625], [H - 6.9, 0.95], [H - 6.4, 0.95]]), M, `${N}: its tailpiece`, 'trap'); const y = H - 11.6; mitred(w, [K.at(0, i(H - 8.4), i(D0)), K.at(0, i(y - 1.2), i(D0)), K.at(0, i(y - 2.2), i(D0 - 0.6)), K.at(0, i(y - 2.2), i(D0 - 2.4)), K.at(0, i(y - 1.2), i(D0 - 3)), K.at(0, i(y - 0.55), i(D0 - 3)), K.at(0, i(y), i(D0 - 3.6)), K.at(0, i(y), i(0.5))], i(0.62), M, `${SRC}: ${name}: ${N}: its trap`, 'plumb:b3:fixture:basin:trap');
  K.turn([0, i(y), 0], 'd', T([[0.01, 1.7], [0.12, 1.7], [0.5, 0.9]]), M, `${N}: the plate round its waste on the wall`, 'plate');
  for (const s of [-1, 1]) { K.turn([i(s * 4), i(y - 1), 0], 'd', T([[0.01, 1.1], [0.1, 1.1], [0.35, 0.55], [0.35, 0.34], [1.6, 0.34], [1.6, 0.5], [2.9, 0.5], [2.9, 0.2], [3.4, 0.2], [3.4, 0.62], [3.75, 0.62]]), M, `${N}: a stop`, 'stop'); K.turn([i(s * 4), 0, i(2.25)], 'y', T([[y - 0.5, 0.19], [H - 1.1, 0.19]]), M, `${N}: the tube to its tap`, 'stop'); }
}
/** `waste`: how high over the floor its waste goes into the wall (inches) */
function urinal(w: World, o: V3, z: V3, d: V3, name: string, waste: number, id: string) {
  const K = new Kit(w, { o, z, y: Y, d }, `${SRC}: ${name}`, 'plumb:b3:fixture:urinal'), N = 'a urinal', T = (st: P2[]): P2[] => st.map(([a, b]) => [i(a), i(b)]), side = (P: P2[], z0: number, z1: number, what: string) => { K.prism([0, 0, 0], Z, Y, X, P.map(([a, b]) => [i(a), i(b)] as P2), i(z0), i(z1), CHINA, `${N}: ${what}`, 'bowl').seams = 63; }; K.collide = true;
  for (const s of [-1, 1]) { const a = Math.min(s * 5.8, s * 7), b = Math.max(s * 5.8, s * 7); side([[0.02, 18], [5, 17], [11, 19.5], [13.5, 24], [13.5, 25], [8, 33], [0.02, 33]], a, b, 'its shield'); side([[0.02, 33], [8, 33], [6.5, 44], [0.02, 44]], a, b, 'its shield'); }
  side([[0.02, 18], [1.6, 17.68], [1.6, 44], [0.02, 44]], -5.8, 5.8, 'its back'); side([[1.6, 17.68], [5, 17], [5, 18.6], [1.6, 20]], -5.8, 5.8, 'its bowl'); side([[5, 17], [11, 19.5], [10.1, 20.8], [5, 18.6]], -5.8, 5.8, 'its bowl'); side([[11, 19.5], [13.5, 24], [12.2, 24.4], [10.1, 20.8]], -5.8, 5.8, 'its bowl'); side([[13.5, 24], [13.5, 25], [12.6, 25], [12.2, 24.4]], -5.8, 5.8, 'its lip'); side([[1.6, 42.8], [6.6636, 42.8], [6.5, 44], [1.6, 44]], -5.8, 5.8, 'its top');
  K.turn([0, 0, i(5)], 'y', T([[18.96, 0.78], [19.1, 0.7]]), M, `${N}: its strainer`, 'waste', undefined); flushValve(K, 44, N, 0.5, id, K.at(0, i(42.6), i(2.6)));
  mitred(w, [K.at(0, i(16.98), i(5.05)), K.at(0, i(waste - 1.3), i(5.05)), K.at(0, i(waste - 2.2), i(4.4)), K.at(0, i(waste - 2.2), i(3.4)), K.at(0, i(waste), i(2.3)), K.at(0, i(waste), i(0.45))], i(0.85), M, `${SRC}: ${name}: ${N}: its trap`, 'plumb:b3:fixture:urinal:trap'); K.turn([0, i(waste), 0], 'd', T([[0.01, 1.95], [0.12, 1.95], [0.45, 1.15]]), M, `${N}: the plate round its waste on the wall`, 'plate');
}
/** a row of stalls along a wall's line: the kit's z along the fronts, d out from the stalls; `cuts`: the ends and the divisions (ft along z); `deep`: from the fronts back to the wall; `free`: the last division is a panel too, its first `free` ft short of the wall */
function stalls(w: World, o: V3, z: V3, d: V3, cuts: number[], deep: number, name: string, free = 0) {
  const K = new Kit(w, { o, z, y: Y, d }, `${SRC}: ${name}`, 'arch:b3c:stall'), t = i(1), y0 = 1, y1 = i(70), TOP = i(76), DW = 2, n = cuts.length - 1, th = i(1.25), g = i(0.19), gh = i(0.4) /* (at the hinges: the leaf's edge, 3/4" thick, turns beside the pilaster) */, dt = i(0.75); K.collide = true; const post: [number, number][] = [], doors: [number, number][] = [];
  for (let k = 0; k < n; k++) { const m = (cuts[k] + cuts[k + 1]) / 2; doors.push([m - DW / 2, m + DW / 2]); }
  for (let k = 0; k <= n; k++) post.push([k ? doors[k - 1][1] + g : cuts[0] + 0.002, k < n ? doors[k][0] - gh : cuts[n] + (free ? t : -0.002)]);
  for (const [a, b] of post) { K.box(a, 0, -th, b, TOP, 0, PANEL, 'a pilaster of the stalls', 'post'); K.box(a - (a < cuts[0] + 0.01 ? 0 : i(0.06)), 0.001, 0, b + i(0.06) > cuts[n] && !free ? b : b + i(0.06), i(3), i(0.06), M, "a pilaster's shoe", 'shoe'); K.box(a, 0.001, -th - i(0.06), b, i(3), -th, M, "a pilaster's shoe", 'shoe'); }
  K.box(cuts[0] + 0.002, TOP, -th - i(0.1), cuts[n] + (free ? t : -0.002), TOP + i(1.6), i(0.1), 'aluminum', "the stalls' head rail", 'rail');
  for (let k = 1; k <= n; k++) { if (k === n && !free) break; const c = cuts[k], a = k === n ? c : c - t / 2, short = k === n ? free : 0; K.box(a, y0, -deep + short + 0.004, a + t, y1, -th - i(0.12), PANEL, 'a partition between the stalls', 'panel'); for (const y of [i(16), i(64)]) { if (!short) for (const s of [0, 1]) K.box(s ? a + t : a - i(0.12), y, -deep + 0.004, s ? a + t + i(0.12) : a, y + i(2.5), -deep + i(1.6), M, "a partition's bracket on the wall", 'bracket'); for (const s of [0, 1]) K.box(s ? a + t : a - i(0.12), y, -th - i(1.6), s ? a + t + i(0.12) : a, y + i(2.5), -th - i(0.062), M, "a partition's bracket on the pilaster", 'bracket'); } }
  doors.forEach(([a, b], k) => {
    const wb = new World('stall'), L = new Kit(wb, { ...K.f, o: [0, 0, 0] }, K.src, K.tag), W = DW, H = y1 - y0, pin = dt / 2, dy = 0.0; L.collide = true;
    L.box(g, 0, -pin - i(0.0), W - g, H, -pin + dt, PANEL, "a stall's door", 'leaf'); for (const [y, v] of [[-i(0.08), i(2.2)], [H - i(2.2), H + i(0.08)]]) L.turn([0, 0, 0], 'y', [[y, i(0.17)], [v, i(0.17)]], M, "a stall's door, its hinge", 'leaf');
    L.box(W - i(4.6), H / 2 + i(1), -pin - i(0.45), W - i(0.6), H / 2 + i(2), -pin - i(0.0), M, "a stall's door, its latch", 'leaf'); L.turn([W - i(3), H / 2 + i(1.5), 0], 'd', [[-pin - i(0.95), i(0.42)], [-pin - i(0.45), i(0.42)]], M, "a stall's door, its latch's knob", 'knob'); L.turn([W - i(2.6), H / 2 - i(2.5), 0], 'd', [[-pin + dt, i(0.7)], [-pin + dt + i(0.12), i(0.7)], [-pin + dt + i(0.7), i(0.3)], [-pin + dt + i(0.95), i(0.55)], [-pin + dt + i(1.2), i(0.45)]], M, "a stall's door, its pull", 'knob');
    const p = K.at(a, y0 + dy, -th / 2), turn = Math.sign(K.f.z[0] * K.f.d[2] - K.f.z[2] * K.f.d[0]), m = mover(w, wb, open => ({ p, yaw: open * Math.PI * 0.47 * turn }));
    w.doors.push({ leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: turn, open: 0, target: 0, label: 'the stall', locked: '', reach: W, movers: [m], parts: m.parts });
    for (const y of [y0 - i(0.6), y1 + i(0.1)]) K.box(a - gh, y, -th / 2 - i(0.3), a + i(0.45), y + i(0.5), -th / 2 + i(0.3), M, "a stall's door, its pivot on the pilaster", 'pivot'); K.box(b + g - 0.0, y0 + H / 2 + i(0.7), -th - i(0.7), b + g + i(1.2), y0 + H / 2 + i(2.3), -th, M, "a stall's door, the keeper of its latch", 'keeper');
  });
}
export function buildB3Sanitary(w: World): { notes: string[] } {
  const y = yOf(FL), at = (e: number, n: number): V3 => [C - e, y, C - n], S: V3 = [0, 0, 1], E: V3 = [1, 0, 0], W: V3 = [-1, 0, 0], N: V3 = [0, 0, -1], T = P.toilets, inch2 = (el: number) => (el - FL) * 12;
  // (walls: the women's north wall N 127'-1 1/2", the men's west wall E 50'-8" by the stalls and 49'-4" by the basins, the women's east wall E 51'-0", the men's east wall E 38'-5")
  T.women.forEach((e, k) => closet(w, at(e, 127.125), W, S, `the women's, closet ${k + 1}`, `CW-B3-C${k + 1}-FLUSH`)); T.men.forEach((n, k) => closet(w, at(50.6667, n), S, E, `the men's, closet ${k + 1}`, `CW-B3-C${T.women.length + k + 1}-FLUSH`));
  T.basins_w.forEach((n, k) => basin(w, at(51, n), N, W, `the women's, basin ${k + 1}`, `W${k + 1}`)); T.basins_m.forEach((n, k) => basin(w, at(49.3333, n), S, E, `the men's, basin ${k + 1}`, `M${k + 1}`)); (T.urinals as [number, number][]).forEach(([n, el], k) => urinal(w, at(38.4167, n), N, W, `the men's, urinal ${k + 1}`, inch2(el), `CW-B3-U${k + 1}-FLUSH`));
  stalls(w, at(59.4167, 121.75), E, S, [0, 59.4167 - 56.25, 59.4167 - 53.0833], 127.125 - 121.75, "the women's stalls"); stalls(w, at(44.8333, 127.125), S, E, [0, 127.125 - 123.9167, 127.125 - 121.1667, 127.125 - 118.6667], 50.6667 - 44.8333, "the men's stalls", 1.3334);
  return { notes: [`B3's toilets: ${T.women.length + T.men.length} closets, ${T.basins_w.length + T.basins_m.length} basins, ${T.urinals.length} urinals, five stalls`] };
}
