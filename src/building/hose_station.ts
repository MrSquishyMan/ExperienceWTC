// The standpipes' hose stations of B6 and B5 (v2.15.11): 4" fire standpipe, 2 1/2" hose valve, 2 1/2" x 1 1/2" adapter, 125 ft of 1 1/2" hose on a rack.
//   Where: P-A-2 rev 4 (by 1101, 509 and 1206, Stair J-4), P-A-3 rev 6 (Stair J-4 at B5), A-A-8 and A-A-18 ("standpipe & hose rack").  P-A-75: one standpipe, SL-3, up through Stair J-4;
//   the other three hang from the main under B4 (SL-1, SL-2): the main itself comes with the piping, a stub stands for it.  Stair K-1's: outside the tower, not built.
//   How: P-A-68 rev 6, "detail of typical hose station": the valve 5'-0" to 6'-0" over the floor (5'-6" here), its handwheel in line with the rack, the rack hung from the adapter, the nozzle at
//   its far end; the proportions are the drawing's (the pipe's 4 1/2" as its scale).  The hose is folded as often as 125 ft need.
//   ASSUMED: the makes, the red (`Miscellaneous Unknown MERs`: the fire pipes there are red), the clamps, the cap under the tee, the main's height.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { P2 } from '../gen/plate';
import { Kit } from '../gen/kit';
import { World } from '../world/world';
import { mover } from '../gen/door';

const i = (v: number) => v / 12, RED = 'fsp_red', BRASS = 'brass', HOSE = 'hose', UP: V3 = [0, 1, 0];
/** a station: the pipe's axis (x, z), the floor (El), z: along the rack, d: out from the wall; from / to: the pipe's ends over the floor (ft; 'cap': 8" under the tee) */
interface Station { name: string; x: number; z: number; el: number; along: V3; out: V3; bottom: 'cap' | 'floor'; top: number; main?: V3; clamp: number[]; arm: (K: Kit, y: number) => void }

/** a flat bar (z0..z1, d0..d1, 1 1/2" high) and its foot on the wall with two bolts */
const bar = (K: Kit, z0: number, z1: number, d0: number, d1: number, y: number, tag = 'clamp') => K.box(i(z0), y - i(0.75), i(d0), i(z1), y + i(0.75), i(d1), RED, 'the pipe clamp\'s arm', tag);
const footD = (K: Kit, z0: number, z1: number, wall: number, y: number, bolts = [z0 + 0.6, z1 - 0.6]) => { K.box(i(z0), y - i(1), i(wall), i(z1), y + i(1), i(wall + 0.25), RED, 'the clamp\'s foot, bolted to the block', 'clamp'); for (const z of bolts) K.turn([i(z), y, 0], 'd', [[i(wall + 0.25), i(0.36)], [i(wall + 0.5), i(0.36)]], RED, 'the foot\'s bolt', 'clamp:bolt'); };

export function buildHoseStations(w: World): { notes: string[] } {
  const N: V3 = [0, 0, -1], S: V3 = [0, 0, 1], E: V3 = [1, 0, 0], W: V3 = [-1, 0, 0], MAIN = 258.75 - 242;
  const L: Station[] = [
    // by 1101: 8" off the block's east face, 4 1/2" past its south corner, the rack north along the face
    { name: 'by column 1101', x: -69.136 + i(8), z: -71.719 + i(4.5), el: 242, along: N, out: E, bottom: 'cap', top: MAIN, main: S, clamp: [8, 13], arm: (K, y) => { bar(K, 2.55, 7, -0.125, 0.125, y); bar(K, 6.75, 7, -7.75, -0.125, y); footD(K, 5.4, 8.4, -8, y); } },
    // by 509: 4 1/2" south of its block, the rack on south along the plenum's wall
    { name: 'by column 509', x: 90.125, z: -39.162 + i(4.5), el: 242, along: S, out: E, bottom: 'cap', top: MAIN, main: E, clamp: [8, 13], arm: (K, y) => { bar(K, -4.25, -2.55, -0.125, 0.125, y); K.box(i(-4.5), y - i(1), i(-1.5), i(-4.25), y + i(1), i(1.5), RED, 'the clamp\'s foot, bolted to the block', 'clamp'); for (const d of [-0.95, 0.95]) K.turn([0, y, i(d)], 'z', [[i(-4.25), i(0.36)], [i(-4), i(0.36)]], RED, 'the foot\'s bolt', 'clamp:bolt'); } },
    // by 1206: 8" south of its block, at its west corner, the rack east along the face
    { name: 'by column 1206', x: 29.104 + i(1), z: 73.448 + i(8), el: 242, along: E, out: S, bottom: 'cap', top: MAIN, main: W, clamp: [8, 13], arm: (K, y) => { bar(K, -0.125, 0.125, -7.75, -2.55, y); footD(K, -0.7, 3.1, -8, y, [0.9, 2.5]); } },
    // Stair J-4: in the vestibule's southwest corner, the rack along the south wall; one floor up the same pipe, the rack along the west wall
    { name: 'Stair J-4, B6', x: 72.05, z: -94.083 - i(5), el: 242, along: E, out: N, bottom: 'cap', top: NaN, clamp: [8], arm: (K, y) => { bar(K, -0.125, 0.125, -4.75, -2.55, y); footD(K, -1.5, 1.5, -5, y); } },
    { name: 'Stair J-4, B5', x: 72.05, z: -94.083 - i(5), el: 253, along: N, out: E, bottom: 'floor', top: 262.75 - 253, clamp: [2, 8.5], arm: (K, y) => { const g = (72.05 - 71.583) * 12; bar(K, -0.125, 0.125, 0.25 - g, -2.55, y); footD(K, -1.5, 1.5, -g, y); } },
  ];
  for (const s of L) station(w, s);
  return { notes: [`B6 / B5 standpipes: ${L.length} hose stations`] };
}

function station(w: World, s: Station) {
  const K = new Kit(w, { o: [s.x, yOf(s.el), s.z], z: s.along, y: UP, d: s.out }, `P-A-68 rev 6, typical hose station; P-A-2 / P-A-3: ${s.name}`, 'plumb:fsp'), Y = 5.5, O: V3 = [0, 0, 0], y = (v: number) => Y + i(v);
  const from = w.solids.length; K.collide = true;
  const top = Number.isNaN(s.top) ? w.solids.filter(q => /^arch:b5:(slab|casing)/.test(q.tag) && Math.abs(q.c[0] - s.x) < q.h[0] + i(2.3) && Math.abs(q.c[2] - s.z) < q.h[2] + i(2.3)).reduce((m, q) => Math.min(m, q.c[1] - q.h[1]), 1e9) - yOf(s.el) : s.top;
  // ---- the pipe: from its cap (or the floor) to the main (or the floor over it); the clamps are swellings of it; the tee
  const R = i(2.25), bend = i(6), end = s.main ? top - bend : top, clampAt = s.clamp.filter(c => c < end - 0.3);
  const run = (a: number, b: number) => { const st: P2[] = [[a, R]]; for (const c of clampAt) if (c > a + 0.1 && c < b - 0.1) st.push([c - i(0.75), R], [c - i(0.75), i(2.55)], [c + i(0.75), i(2.55)], [c + i(0.75), R]); st.push([b, R]); K.turn(O, 'y', st, RED, '4" standpipe', 'pipe'); };
  for (const c of clampAt) s.arm(K, c);
  const plate = (at: number, up: number) => K.turn(O, 'y', up > 0 ? [[at, i(3.7)], [at + i(0.2), i(3.6)], [at + i(0.8), i(2.45)]] : [[at - i(0.8), i(2.45)], [at - i(0.2), i(3.6)], [at, i(3.7)]], 'satin_chrome', up > 0 ? 'floor plate' : 'ceiling plate, cut to the beam\'s concrete beside it', 'plate', up > 0 ? undefined : s.name === 'Stair J-4, B6' ? [-1, 0, i(2.9)] : undefined);
  if (s.bottom === 'cap') { const c = y(-11.1); K.turn(O, 'y', [[c - i(1.9), i(1.9)], [c - i(1.5), i(2.65)], [c, i(2.65)]], RED, 'cap', 'cap'); run(c, y(-3.1)); }
  else { plate(0, 1); run(i(0.8), y(-3.1)); }
  if (s.main) run(y(3.1), end); else { plate(top, -1); run(y(3.1), top - i(0.8)); }
  K.turn(O, 'y', [[y(-3.1), i(3)], [y(-2.5), i(3)]], RED, 'tee', 'tee'); K.turn(O, 'y', [[y(2.5), i(3)], [y(3.1), i(3)]], RED, 'tee', 'tee');
  K.turn(O, 'y', [[y(-2.5), i(2.65)], [y(2.5), i(2.65)]], RED, 'tee', 'tee', [0, 1, i(1.85)]);
  K.turn([0, Y, 0], 'z', [[i(1.85), i(1.65)], [i(3), i(1.65)], [i(3), i(1.95)], [i(3.7), i(1.95)]], RED, 'tee, its 2 1/2" outlet', 'tee');
  if (s.main) elbow(K, end, bend, s.main, s);
  // ---- 2 1/2" nipple, the angle valve, its handwheel in line with the rack
  const V = 10.1, v: V3 = [i(V), 0, 0];
  K.turn([0, Y, 0], 'z', [[i(3.7), i(1.44)], [i(7.2), i(1.44)]], RED, '2 1/2" nipple', 'nipple');
  K.turn([0, Y, 0], 'z', [[i(7.2), i(1.85)], [i(8.4), i(1.85)], [i(8.4), i(1.25)], [i(V - 1.2), i(1.25)]], BRASS, '2 1/2" hose valve', 'valve');
  const ring = (r: number, lo: number, hi: number): P2[] => { const P: P2[] = []; const a0 = Math.acos(hi / r), a1 = Math.acos(lo / r); for (const g of [1, -1]) for (let k = 0; k <= 8; k++) { const t = g > 0 ? a0 + (a1 - a0) * k / 8 : -(a1 - (a1 - a0) * k / 8); P.push([i(r * Math.cos(t)), i(r * Math.sin(t))]); } return P; };
  K.prism([i(V), 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0], ring(1.75, -1.2, 1.45), y(-2), y(1.2), BRASS, '2 1/2" hose valve, its body', 'valve');
  K.turn(v, 'y', [[y(1.2), i(1.18)], [y(1.7), i(0.7)]], BRASS, '2 1/2" hose valve, its body', 'valve');
  K.turn([i(V), Y, 0], 'z', [[i(1.45), i(0.96)], [i(2.2), i(0.96)], [i(2.9), i(0.55)], [i(2.9), i(0.68)], [i(3.5), i(0.68)], [i(3.5), i(0.24)], [i(5.4), i(0.24)]], BRASS, 'the valve\'s bonnet and stem', 'valve');
  // (v2.15.23, the user: "stand-pipe valves should turn": the handwheel a group of its own about the stem; it turns, its valve lets nothing out yet)
  const WZ = V + 5.4, wb = new World('wheel'), H = new Kit(wb, { ...K.f, o: [0, 0, 0] }, K.src, K.tag); H.collide = true;
  H.turn([0, 0, 0], 'z', [[0, i(0.45)], [i(0.5), i(0.45)], [i(0.5), i(0.24)], [i(0.75), i(0.24)]], RED, 'the handwheel\'s hub', 'wheel');
  for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, b = a + Math.PI / 8, p = (r: number, t: number): P2 => [i(r * Math.cos(t)), i(r * Math.sin(t))]; H.prism([0, 0, 0], [0, 1, 0], [0, 0, 1], [1, 0, 0], [p(1.62, a), p(2, a), p(2, b), p(1.62, b)], i(0.05), i(0.42), RED, 'the handwheel\'s rim', 'wheel'); }
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const lo = (q: number) => Math.min(q * 0.45, q * 1.59), hi = (q: number) => Math.max(q * 0.45, q * 1.59); H.box(i(0.1), i(a ? lo(a) : -0.16), i(b ? lo(b) : -0.16), i(0.38), i(a ? hi(a) : 0.16), i(b ? hi(b) : 0.16), RED, 'the handwheel\'s spoke', 'wheel'); }
  { const p = K.at(i(WZ), Y, 0), m = mover(w, wb, () => ({ p, yaw: 0 })); w.doors.push({ leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: 1, open: 0, target: 0, label: `the hose valve ${s.name}`, locked: '', reach: 0.2, movers: [m], parts: m.parts, valve: { axis: s.along, turns: 5 } }); }
  // ---- the adapter and the hose's coupling
  K.turn(v, 'y', [[y(-7.8), i(0.8)], [y(-5.8), i(1)], [y(-5.8), i(1.15)], [y(-4.4), i(1.15)], [y(-4.4), i(1.25)], [y(-3.6), i(1.25)], [y(-3.6), i(1.62)], [y(-2.6), i(1.62)], [y(-2.6), i(1.3)], [y(-2), i(1.3)]], BRASS, '2 1/2" x 1 1/2" adapter, the hose\'s coupling', 'adapter');
  // ---- the rack: two bars with the pins between them, hung from the adapter
  const n = 56, p = 0.32, t = 0.15, z0 = 12.4, zl = z0 + (n - 1) * p, ZE = zl + 0.45, HT = -4.7, HB = -30.5, wd = 1.2, B = 1.45;
  K.box(i(V + 1.25), y(-4.35), i(-B), i(V + 1.75), y(-3.65), i(B), RED, 'the rack\'s bracket, clamped on the adapter', 'rack');
  for (const g of [1, -1]) K.box(i(V + 1.75), y(-5), i(g * (B - 0.12)), i(ZE), y(-3.8), i(g * B), RED, 'hose rack', 'rack');
  K.box(i(ZE), y(-5), i(-B), i(ZE + 0.12), y(-3.8), i(B), RED, 'hose rack', 'rack');
  // ---- the hose, flat, 2.4" wide: down from the coupling, up and over each pin, down to the nozzle
  K.collide = false;
  const leg = (z: number, a: number, b: number) => K.box(i(z - t / 2), y(a), i(-wd), i(z + t / 2), y(b), i(wd), HOSE, '1 1/2" hose, folded flat', 'hose');
  const turnBack = (za: number, zb: number, at: number, up: number, m: number) => { const c = (za + zb) / 2, r = (zb - za) / 2, q = (rr: number, k: number): P2 => [i(c - rr * Math.cos(Math.PI * k / m)), y(at + up * rr * Math.sin(Math.PI * k / m))]; for (let k = 0; k < m; k++) K.prism(O, [1, 0, 0], UP, [0, 0, 1], [q(r - t / 2, k), q(r + t / 2, k), q(r + t / 2, k + 1), q(r - t / 2, k + 1)], i(-wd), i(wd), HOSE, '1 1/2" hose, folded flat', 'hose'); };
  leg(V, HB, -9.3); K.prism([i(V), 0, 0], [1, 0, 0], UP, [0, 0, 1], [[i(-t / 2), y(-9.3)], [i(t / 2), y(-9.3)], [i(0.75), y(-7.8)], [i(-0.75), y(-7.8)]], i(-1), i(1), HOSE, '1 1/2" hose, opening into its coupling', 'hose');
  turnBack(V, z0, HB, -1, 8);
  for (let k = 0; k < n; k++) { const z = z0 + k * p; leg(z, HB, HT); if (k + 1 < n) { if (k % 2 === 0) { turnBack(z, z + p, HT, 1, 4); K.turn([i(z + p / 2), y(HT), 0], 'd', [[i(-B + 0.12), i(0.07)], [i(B - 0.12), i(0.07)]], 'steel', 'the rack\'s pin', 'rack:pin'); } else turnBack(z, z + p, HB, -1, 4); } }
  const ZN = zl + 2; turnBack(zl, ZN, HB, -1, 8); leg(ZN, HB, -19.2);
  K.prism([i(ZN), 0, 0], [1, 0, 0], UP, [0, 0, 1], [[i(-t / 2), y(-19.2)], [i(t / 2), y(-19.2)], [i(0.75), y(-17.7)], [i(-0.75), y(-17.7)]], i(-1), i(1), HOSE, '1 1/2" hose, opening into its coupling', 'hose');
  K.turn([i(ZN), 0, 0], 'y', [[y(-17.7), i(0.85)], [y(-17.3), i(1.1)], [y(-16), i(1.1)], [y(-16), i(0.88)], [y(-4), i(0.42)], [y(-4), i(0.55)], [y(-3.2), i(0.55)]], BRASS, 'nozzle', 'nozzle');
  K.box(i(ZE + 0.12), y(-4.9), i(-0.3), i(ZN - 0.47), y(-4.5), i(0.3), RED, 'the nozzle\'s clip', 'rack');
  for (let k = from; k < w.solids.length; k++) if (w.solids[k].mat === HOSE) w.solids[k].seams = 63;   // (cloth: drawn without edge lines)
}

/** a long 90 deg elbow from the pipe's head into the main's way, and a capped stub of the main */
function elbow(K: Kit, y0: number, r: number, way: V3, s: Station) {
  const dz = way[0] * s.along[0] + way[2] * s.along[2], dd = way[0] * s.out[0] + way[2] * s.out[2], m = 6, st = Math.PI / 2 / m, R = i(2.25), side: V3 = [-dd, 0, dz], poly: P2[] = Array.from({ length: 20 }, (_, k) => { const a = (k + 0.5) * Math.PI / 10; return [R / Math.cos(Math.PI / 20) * Math.cos(a), R / Math.cos(Math.PI / 20) * Math.sin(a)]; });
  for (let k = 0; k < m; k++) {   // one straight piece to each 15 deg, mitred to its neighbours
    const a = (k + 0.5) * st, C = Math.cos(a), Q = Math.sin(a), h = r * Math.tan(st / 2), T = Math.tan(st / 2), L: V3 = [dz * Q, C, dd * Q], A: V3 = [dz * C, -Q, dd * C], u = r / Math.cos(st / 2) * 1, mid: V3 = [dz * (r - r * C), y0 + r * Q, dd * (r - r * C)], e = h + R * T * 1.1, l = Math.hypot(1, T); void u;
    K.prism(mid, A, side, L, poly, -e, e, RED, '4" standpipe, its elbow', 'pipe', [[T / l, 0, 1 / l, h / l], [T / l, 0, -1 / l, h / l]]);
  }
  const ax = Math.abs(dz) > 0.5 ? 'z' : 'd', g = ax === 'z' ? dz : dd, S = (v: number, rr: number): P2 => [g * v, rr];
  K.turn([0, y0 + r, 0], ax, [S(r, R), S(r + i(1.5), R), S(r + i(1.5), i(2.75)), S(r + i(4), i(2.75)), S(r + i(4.3), i(2.1))], RED, 'the main under B4, a capped stub until the piping is built', 'stub');
}
