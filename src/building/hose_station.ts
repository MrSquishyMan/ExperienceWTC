// The standpipes' hose stations of B6 and B5 (v2.15.11): 4" fire standpipe, 2 1/2" hose valve, 2 1/2" x 1 1/2" adapter, 125 ft of 1 1/2" hose on a rack.
//   Where: P-A-2 rev 4 (by 1101, 509 and 1206, Stair J-4), P-A-3 rev 6 (Stair J-4 at B5), A-A-8 and A-A-18 ("standpipe & hose rack").  P-A-75: one standpipe, SL-3, up through Stair J-4;
//   the other three hang from the main under B4 (SL-1, SL-2): the main itself comes with the piping, a stub stands for it.  Stair K-1's: outside the tower, not built.
//   How: P-A-68 rev 6, "detail of typical hose station": the valve 5'-0" to 6'-0" over the floor (5'-6" here), its handwheel in line with the rack, the rack hung from the adapter, the nozzle at
//   its far end; the proportions are the drawing's (the pipe's 4 1/2" as its scale).  The hose is folded as often as 125 ft need.
//   ASSUMED: the makes, the red (`Miscellaneous Unknown MERs`: the fire pipes there are red), the clamps, the cap under the tee, the main's height.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import { openLater } from '../gen/openings';
import type { P2 } from '../gen/plate';
import { Kit } from '../gen/kit';
import { World } from '../world/world';
import { mover } from '../gen/door';
import { printed } from '../gen/lettering';

const C = 103.583, i = (v: number) => v / 12, RED = 'fsp_red', BRASS = 'brass', HOSE = 'hose', UP: V3 = [0, 1, 0];
/** a station: the pipe's axis (x, z), the floor (El), z: along the rack, d: out from the wall; from / to: the pipe's ends over the floor (ft; 'cap': 8" under the tee) */
interface Station { name: string; x: number; z: number; el: number; along: V3; out: V3; bottom: 'cap' | 'floor'; top: number; main?: V3; clamp: number[]; arm: (K: Kit, y: number) => void; /** v2.20.6: how many folds of hose there is room for (56), how far they hang under the valve (30.5"), the riser from where it stands (ft over the floor) */ folds?: number; hang?: number; from?: number;
  /** the rack stands in a cabinet, the riser outside it: the valve's place from the riser along the rack, how far out from it the cabinet's back and the valve's middle are (inches) */ cabinet?: { at: number; back: number; valve: number } }

/** a flat bar (z0..z1, d0..d1, 1 1/2" high) and its foot on the wall with two bolts */
const bar = (K: Kit, z0: number, z1: number, d0: number, d1: number, y: number, tag = 'clamp') => K.box(i(z0), y - i(0.75), i(d0), i(z1), y + i(0.75), i(d1), RED, 'the pipe clamp\'s arm', tag);
const footD = (K: Kit, z0: number, z1: number, wall: number, y: number, bolts = [z0 + 0.6, z1 - 0.6]) => { K.box(i(z0), y - i(1), i(wall), i(z1), y + i(1), i(wall + 0.25), RED, 'the clamp\'s foot, bolted to the block', 'clamp'); for (const z of bolts) K.turn([i(z), y, 0], 'd', [[i(wall + 0.25), i(0.36)], [i(wall + 0.5), i(0.36)]], RED, 'the foot\'s bolt', 'clamp:bolt'); };

export function buildHoseStations(w: World): { notes: string[] } {
  const N: V3 = [0, 0, -1], S: V3 = [0, 0, 1], E: V3 = [1, 0, 0], W: V3 = [-1, 0, 0], MAIN = 257 - 242;   // (from there on: the main itself, tools/plans/b6_plumb.py)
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
  // v2.20.6: B4's.  In the corridor two cabinets (A-A-11 rev 9, 2'-5" wide; A-AB-238 rev 9 detail Q: "met. & glass door"; A-AB-269 rev 4: their head 6'-0" over the floor, 3'-0" high).  The user: "they are
  //   proper cabinets that have walls etc. the pipe is outside the cabinet and the hose rack is in it. the pipe tees off to connect to the rack": SL-1 (by 604) and SL-2 (by 905) stand behind them in their chases,
  //   a 2 1/2" branch comes in through the cabinet's back to the valve.  The box 11" deep, the hose as long as it holds (some 95 and 110 ft): ASSUMED.  Over the tee the risers are capped until B3 is
  //   built.  Stair J-4's as at B5: P-A-75
  const DEEP = 11, by = (x: number, face: number) => { const f = Math.abs(x - face) * 12; return { back: f - DEEP, valve: f - DEEP + 3.2 }; };      // (from the riser out to the box's back, to the valve)
  const C4: Station[] = [
    { name: 'by column 604, B4', x: -4.9, z: -22.69, el: 264, along: S, out: E, main: N, bottom: 'cap', top: 5.5 + i(9), clamp: [2.2], folds: 48, hang: 28.2, from: 1.2, cabinet: { at: 6.5, ...by(-4.9, -3.0003) }, arm: (K, y) => { bar(K, -0.125, 0.125, -3.95, -2.55, y); footD(K, -1.5, 1.5, -4.2, y); } },
    { name: 'by column 905, B4', x: 5.25, z: 22.67, el: 264, along: N, out: W, main: N, bottom: 'cap', top: 5.5 + i(9), clamp: [2.2], folds: 56, hang: 28.2, from: 1.2, cabinet: { at: 0, ...by(5.25, 2.9997) }, arm: (K, y) => { bar(K, -0.125, 0.125, -4.73, -2.55, y); footD(K, -1.5, 1.5, -4.98, y); } },
    { name: 'Stair J-4, B4', x: 72.05, z: -94.083 - i(5), el: 264, along: N, out: E, bottom: 'floor', top: 273.333 - 264, clamp: [2, 6.7], arm: (K, y) => { const g = (72.05 - 71.583) * 12; bar(K, -0.125, 0.125, 0.25 - g, -2.55, y); footD(K, -1.5, 1.5, -g, y); } },
  ];
  // v2.21.4: B3's (P-A-6 rev 7: "4" F.S.P. up & dn."; A-A-13 rev 9: the cabinets where B4's are, the west chase's riser 1'-3 3/4" behind the wall's face); the pipes on up from their tees: tools/plans/b3_plumb.py
  const C3: Station[] = [
    { ...C4[0], name: 'by column 604, B3', x: -4.317, z: -22.687, el: 274, cabinet: { at: 6.5, ...by(-4.317, -3.0003) } },
    { ...C4[1], name: 'by column 905, B3', el: 274, arm: (K, y) => { bar(K, -0.125, 0.125, -2.75, -2.55, y); footD(K, -1.5, 1.5, -3, y); } },
    { ...C4[2], name: 'Stair J-4, B3', el: 274, along: E, out: N, top: 283.4167 - 274, arm: (K, y) => { bar(K, -0.125, 0.125, -4.75, -2.55, y); footD(K, -1.5, 1.5, -5, y); } },      // (along the south wall, as on B6: the vestibule's door opens along the west one)
  ];
  // v2.22.4: B2's (P-A-7 rev 7: "4" F.S.P. dn.", A-A-15 rev 12: the cabinets; Stair J-4: "w/ 125' of 1 1/2" hose on rack", drawn west of the riser); from their tees on: tools/plans/b2_plumb.py
  const C2: Station[] = [
    { ...C3[0], name: 'by column 604, B2', el: 284 }, { ...C3[1], name: 'by column 905, B2', el: 284 },
    { ...C3[2], name: 'Stair J-4, B2', el: 284, along: W, top: 293.4583 - 284 },
  ];
  // v2.23.4: B1's (P-A-8 rev 12, P-A-75 rev 11; A-A-17 rev 20: two cabinets 2'-2" wide in the N - S corridor's west wall, N 149'-7" and 59'-8"): by 504 and by 1004, in Stairway B's vestibule and Stair J-4's; the pipes down to them: tools/plans/b1_plumb.py.
  //   P-A-75 gives Stair J-4's 2 1/2" hose: built with the 1 1/2" one of the floors below (ASSUMED: one kind of rack).  The riser by 1004 .3 ft north of its place, so its valve clears the cabinet's middle
  const C1: Station[] = [
    { ...C3[0], name: 'by column 504, B1', z: C - 147.5, el: 294, along: N, folds: 40, cabinet: { at: 6.5, ...by(-4.317, -3.0003) }, arm: (K, y) => { bar(K, -0.125, 0.125, -10.95, -2.55, y); footD(K, -1.5, 1.5, -11.2, y); } },
    { ...C3[0], name: 'by column 1004, B1', z: C - 59.1, el: 294, along: S, folds: 42, cabinet: { at: 0, ...by(-4.317, -3.0003) }, arm: (K, y) => { bar(K, -0.125, 0.125, -8.95, -2.55, y); footD(K, -1.5, 1.5, -9.2, y); } },
    { ...C3[2], name: 'Stair J-4, B1', el: 294, main: N, from: 1.2, top: 6.25, clamp: [2.2] },
    { ...C3[2], name: 'Stairway B, B1', x: C - 91.3, z: C - 109.75, el: 294, main: N, from: 1.2, top: 6.25, clamp: [2.2], along: N, out: W, arm: (K, y) => { bar(K, -0.125, 0.125, -15.35, -2.55, y); footD(K, -1.5, 1.5, -15.6, y); } },
  ];
  for (const s of [...L, ...C4, ...C3, ...C2, ...C1]) station(w, s);
  openLater(w, { k: 1, c: [72.05, yOf(284), -94.5], from: yOf(283.9), to: yOf(284.2), round: { n: 16, r: i(3.75) }, on: s => s.tag === 'arch:stair:J4:coat' });   // (the stair's paint stops at the floor plate)
  for (const [el, x] of [[264, -4.9], [274, -4.317], [284, -4.317]]) { hoseCabinet(w, { el, face: -3.0003, mid: -(22.7920 + 20.3753) / 2, into: W, hinge: 1, name: 'by column 604', deep: DEEP, pipe: (x < -4.5 ? -22.69 : -22.687) + i(6.5) }); hoseCabinet(w, { el, face: 2.9997, mid: (20.5 + 22.9166) / 2, into: E, hinge: 1, name: 'by column 905', deep: DEEP, pipe: 22.67 }); }
  for (const [mid, pipe, name] of [[148.5, 147.5 + 6.5 / 12, 'by column 504'], [(57.5 + 59.6667) / 2, 59.1, 'by column 1004']] as [number, number, string][]) hoseCabinet(w, { el: 294, face: -3.0003, mid: C - mid, into: W, hinge: 1, name, deep: DEEP, pipe: C - pipe, half: 13 });
  return { notes: [`B6 - B1 standpipes: ${L.length + C4.length + C3.length + C2.length + C1.length} hose stations, eight of them in cabinets`] };
}

/** A hose cabinet in the corridor's wall: a closed steel box (back, sides, head and bottom) through the 8" block and into the chase behind it, a 2" frame on the wall's face, one door of steel and glass
 *  (A-AB-238 rev 9, detail Q); in its back a hole for the branch from the standpipe, a plate round it.  mid: its middle along the wall; into: the way into the wall; deep: inches; pipe: the branch's place along
 *  the wall.  Its make, the pull and the lettering ASSUMED */
function hoseCabinet(w: World, q: { el: number; face: number; mid: number; into: V3; hinge: 1 | -1; name: string; deep: number; pipe: number; /** v2.23.4: half its width, in */ half?: number }) {
  const W2 = i(q.half ?? 14.5), y0 = 3, y1 = 6, K = new Kit(w, { o: [q.face, yOf(q.el), q.mid], z: [0, 0, q.into[0]], y: UP, d: q.into }, `${q.el === 264 ? 'A-A-11 rev 9' : q.el === 274 ? 'A-A-13 rev 9' : q.el === 284 ? 'A-A-15 rev 12' : 'A-A-17 rev 20'}, A-AB-238 rev 9 detail Q, A-AB-269 rev 4: the hose cabinet ${q.name}`, 'plumb:fsp:cabinet'), M = 'satin_chrome', T = i(0.1), D = i(q.deep), F = i(2), P = i(0.35);
  for (const s of [-1, 1]) K.box(s < 0 ? -W2 : W2 - T, y0, 0, s < 0 ? -W2 + T : W2, y1, D, M, 'its side', 'lining'); K.box(-W2 + T, y0, 0, W2 - T, y0 + T, D, M, 'its bottom', 'lining'); K.box(-W2 + T, y1 - T, 0, W2 - T, y1, D, M, 'its head', 'lining');
  { const z = (q.pipe - q.mid) * q.into[0], g = i(1.6), a = -W2 + T, b = W2 - T, lo = y0 + T, hi = y1 - T, B = (z0: number, l: number, z1: number, h: number) => K.box(z0, l, D - T, z1, h, D, M, 'its back', 'back'); B(a, lo, z - g, hi); B(z + g, lo, b, hi); B(z - g, lo, z + g, 5.5 - g); B(z - g, 5.5 + g, z + g, hi);
    for (let k = 0; k < 16; k++) { const u = k * Math.PI / 8, v = u + Math.PI / 8, p = (r: number, a: number): P2 => [i(r * Math.cos(a)), i(r * Math.sin(a))]; K.prism([z, 5.5, 0], [1, 0, 0], UP, [0, 0, 1], [p(1.47, u), p(2.6, u), p(2.6, v), p(1.47, v)], D - T - i(0.09), D - T, M, 'the plate round the branch where it comes in', 'back'); } }
  const E = F - i(0.75); for (const s of [-1, 1]) K.box(s < 0 ? -W2 - E : W2 - i(0.75), y0 - E, -P, s < 0 ? -W2 + i(0.75) : W2 + E, y1 + E, 0, M, 'its frame, 2" on the face of the wall', 'frame'); K.box(-W2 + i(0.75), y0 - E, -P, W2 - i(0.75), y0 + i(0.75), 0, M, 'its frame, 2" on the face of the wall', 'frame'); K.box(-W2 + i(0.75), y1 - i(0.75), -P, W2 - i(0.75), y1 + E, 0, M, 'its frame, 2" on the face of the wall', 'frame');
  // the door, in the frame's opening, flush with it
  const h2 = W2 - i(0.85), lo = y0 + i(0.85), H = y1 - y0 - i(1.7), Wd = 2 * h2, s = -q.hinge, R = i(1.75), wb = new World('cabinet'), PIN = i(0.22), L = new Kit(wb, { ...K.f, o: K.f.d.map(v => v * PIN) as V3 }, K.src, K.tag), B = (a: number, b0: number, d0: number, c: number, b1: number, d1: number, mat: string, what: string, tag = 'leaf') => L.box(Math.min(s * a, s * c), b0, d0, Math.max(s * a, s * c), b1, d1, mat, what, tag), t = i(1);
  B(0, 0, 0, R, H, t, M, "its door, a stile"); B(Wd - R, 0, 0, Wd, H, t, M, "its door, a stile"); B(R, 0, 0, Wd - R, R, t, M, "its door, a rail"); B(R, H - R, 0, Wd - R, H, t, M, "its door, a rail");
  for (const [a, c, e, g] of [[R, R + i(0.3), R, H - R], [Wd - R - i(0.3), Wd - R, R, H - R], [R + i(0.3), Wd - R - i(0.3), R, R + i(0.3)], [R + i(0.3), Wd - R - i(0.3), H - R - i(0.3), H - R]]) B(a, e, i(0.15), c, g, i(0.4), M, "its door, the glass's stop");
  const g0 = wb.solids.length; B(R, R, i(0.4), Wd - R, H - R, i(0.65), 'glass', 'its door, the glass', 'glass'); for (let k = g0; k < wb.solids.length; k++) { wb.solids[k].glass = true; wb.solids[k].occluder = false; }
  L.turn([s * (Wd - R / 2), H / 2, 0], 'd', [[-i(0.12), i(0.55)], [0, i(0.62)]], M, "its door's pull, the rose", 'leaf'); L.turn([s * (Wd - R / 2), H / 2, 0], 'd', [[-i(1.15), i(0.5)], [-i(1), i(0.6)], [-i(0.7), i(0.6)], [-i(0.45), i(0.3)], [-i(0.12), i(0.3)]], M, "its door's pull", 'leaf');
  for (const y of [i(4), H / 2, H - i(4)]) L.turn([0, y, -PIN], 'y', [[-i(1), i(0.2)], [i(1), i(0.2)]], M, "its door's hinge", 'leaf');
  const z1 = -s * h2, p = K.at(z1, lo, -P - PIN) /* (the door turns about its hinges' pins, before the frame's face) */, m = mover(w, wb, open => ({ p, yaw: s * q.into[0] * q.into[0] * open * Math.PI * 0.6 * DIR })); w.doors.push({ leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: s, open: 0, target: 0, label: `the hose cabinet ${q.name}`, locked: '', reach: Wd, movers: [m], parts: m.parts });
  printed(new Kit(w, { ...K.f, o: K.at(0, y1 + E / 2 - i(0.35), -P) }, K.src, K.tag), 'FIRE HOSE', 0, 0, i(0.8), 'fa_red', 'its letters', 'text', q.into[0] * K.f.z[2] < 0);
}
const DIR = -1;   // (a leaf opens toward the corridor)

function station(w: World, s: Station) {
  let K = new Kit(w, { o: [s.x, yOf(s.el), s.z], z: s.along, y: UP, d: s.out }, `P-A-68 rev 6, typical hose station; P-A-2 / P-A-3: ${s.name}`, 'plumb:fsp'); const cab = s.cabinet, Y = 5.5, O: V3 = [0, 0, 0], y = (v: number) => Y + i(v);
  const from = w.solids.length; K.collide = true;
  const top = Number.isNaN(s.top) ? w.solids.filter(q => /^arch:b5:(slab|casing)/.test(q.tag) && Math.abs(q.c[0] - s.x) < q.h[0] + i(2.3) && Math.abs(q.c[2] - s.z) < q.h[2] + i(2.3)).reduce((m, q) => Math.min(m, q.c[1] - q.h[1]), 1e9) - yOf(s.el) : s.top;
  // ---- the pipe: from its cap (or the floor) to the main (or the floor over it); the clamps are swellings of it; the tee
  const R = i(2.25), end = top, clampAt = s.clamp.filter(c => c < end - 0.3);
  const run = (a: number, b: number) => { const st: P2[] = [[a, R]]; for (const c of clampAt) if (c > a + 0.1 && c < b - 0.1) st.push([c - i(0.75), R], [c - i(0.75), i(2.55)], [c + i(0.75), i(2.55)], [c + i(0.75), R]); st.push([b, R]); K.turn(O, 'y', st, RED, '4" standpipe', 'pipe'); };
  for (const c of clampAt) s.arm(K, c);
  const plate = (at: number, up: number) => K.turn(O, 'y', up > 0 ? [[at, i(3.7)], [at + i(0.2), i(3.6)], [at + i(0.8), i(2.45)]] : [[at - i(0.8), i(2.45)], [at - i(0.2), i(3.6)], [at, i(3.7)]], 'satin_chrome', up > 0 ? 'floor plate' : 'ceiling plate, cut to the beam\'s concrete beside it', 'plate', up > 0 ? undefined : s.name === 'Stair J-4, B6' ? [-1, 0, i(2.9)] : undefined);
  if (s.from !== undefined) run(s.from, y(-3.1)); else if (s.bottom === 'cap') { const c = y(-11.1); K.turn(O, 'y', [[c - i(1.9), i(1.9)], [c - i(1.5), i(2.65)], [c, i(2.65)]], RED, 'cap', 'cap'); run(c, y(-3.1)); }
  else { plate(0, 1); run(i(0.8), y(-3.1)); }
  if (s.from !== undefined && !s.main) { run(y(3.1), end - i(1.9)); K.turn(O, 'y', [[end - i(1.9), i(2.65)], [end - i(0.4), i(2.65)], [end, i(1.9)]], RED, 'cap', 'cap'); } else if (s.main) run(y(3.1), end); else { plate(top, -1); run(y(3.1), top - i(0.8)); }
  K.turn(O, 'y', [[y(-3.1), i(3)], [y(-2.5), i(3)]], RED, 'tee', 'tee'); K.turn(O, 'y', [[y(2.5), i(3)], [y(3.1), i(3)]], RED, 'tee', 'tee');
  K.turn(O, 'y', [[y(-2.5), i(2.65)], [y(2.5), i(2.65)]], RED, 'tee', 'tee', cab && !cab.at ? [1, 0, i(1.85)] : [0, 1, i(1.85)]);
  const ahead = cab && !cab.at ? 'd' : 'z'; K.turn([0, Y, 0], ahead, [[i(1.85), i(1.65)], [i(3), i(1.65)], [i(3), i(1.95)], [i(3.7), i(1.95)]], RED, 'tee, its 2 1/2" outlet', 'tee');
  // ---- 2 1/2" nipple, the angle valve, its handwheel in line with the rack; in a cabinet the branch comes in through the back (round an elbow where the riser stands beside), the handwheel toward its door
  const V = 10.1, v: V3 = [i(V), 0, 0], q = cab ? 'd' : 'z', on = (P: P2[]): P2[] => cab ? P.map(([a, r]) => [a - i(V), r]) : P;
  if (cab) {
    if (cab.at) {   // the elbow: in five pieces, mitred
      const R0 = i(2.5), C: V3 = [i(cab.at) - R0, Y, R0], n = 5, h = Math.PI / 4 / n, r = i(1.65), pts = Array.from({ length: 20 }, (_, k): P2 => [R0 * Math.cos(h) + r * Math.cos(k * Math.PI / 10), r * Math.sin(k * Math.PI / 10)]);
      K.turn([0, Y, 0], 'z', [[i(3.7), i(1.44)], [i(cab.at) - R0, i(1.44)]], RED, '2 1/2" nipple', 'nipple');
      for (let k = 0; k < n; k++) { const m = (2 * k + 1) * h; K.prism(C, [Math.sin(m), 0, -Math.cos(m)], UP, [Math.cos(m), 0, Math.sin(m)], pts, -(R0 + r) * Math.tan(h), (R0 + r) * Math.tan(h), RED, 'its elbow', 'elbow', [[-Math.sin(h), 0, Math.cos(h), 0], [-Math.sin(h), 0, -Math.cos(h), 0]]); }
      K.turn([i(cab.at), Y, 0], 'd', [[R0, i(1.95)], [R0 + i(0.7), i(1.95)]], RED, 'its elbow, the end\'s band', 'elbow');
    }
    K.turn([i(cab.at), Y, 0], 'd', [[cab.at ? i(3.2) : i(3.7), i(1.44)], [i(cab.valve - 2.9), i(1.44)]], RED, 'the 2 1/2" branch to the cabinet', 'nipple');
    K = new Kit(w, { ...K.f, o: K.at(i(cab.at - V), 0, i(cab.valve)) }, K.src, K.tag); K.collide = true;
  } else K.turn([0, Y, 0], 'z', [[i(3.7), i(1.44)], [i(7.2), i(1.44)]], RED, '2 1/2" nipple', 'nipple');
  K.turn(cab ? [i(V), Y, 0] : [0, Y, 0], q, on([[i(7.2), i(1.85)], [i(8.4), i(1.85)], [i(8.4), i(1.25)], [i(V - 1.2), i(1.25)]]), BRASS, '2 1/2" hose valve', 'valve');
  const ring = (r: number, lo: number, hi: number): P2[] => { const P: P2[] = []; const a0 = Math.acos(hi / r), a1 = Math.acos(lo / r); for (const g of [1, -1]) for (let k = 0; k <= 8; k++) { const t = g > 0 ? a0 + (a1 - a0) * k / 8 : -(a1 - (a1 - a0) * k / 8); P.push([i(r * Math.cos(t)), i(r * Math.sin(t))]); } return P; };
  K.prism([i(V), 0, 0], cab ? [0, 0, 1] : [1, 0, 0], cab ? [1, 0, 0] : [0, 0, 1], [0, 1, 0], ring(1.75, -1.2, 1.45), y(-2), y(1.2), BRASS, '2 1/2" hose valve, its body', 'valve');
  K.turn(v, 'y', [[y(1.2), i(1.18)], [y(1.7), i(0.7)]], BRASS, '2 1/2" hose valve, its body', 'valve');
  K.turn([i(V), Y, 0], q, [[i(1.45), i(0.96)], [i(2.2), i(0.96)], [i(2.9), i(0.55)], [i(2.9), i(0.68)], [i(3.5), i(0.68)], [i(3.5), i(0.24)], [i(5.4), i(0.24)]], BRASS, 'the valve\'s bonnet and stem', 'valve');
  // (v2.15.23, the user: "stand-pipe valves should turn": the handwheel a group of its own about the stem; it turns, its valve lets nothing out yet)
  const WZ = V + 5.4, wb = new World('wheel'), H = new Kit(wb, cab ? { o: [0, 0, 0], z: s.out, y: UP, d: s.along } : { ...K.f, o: [0, 0, 0] }, K.src, K.tag); H.collide = true;
  H.turn([0, 0, 0], 'z', [[0, i(0.45)], [i(0.5), i(0.45)], [i(0.5), i(0.24)], [i(0.75), i(0.24)]], RED, 'the handwheel\'s hub', 'wheel');
  for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, b = a + Math.PI / 8, p = (r: number, t: number): P2 => [i(r * Math.cos(t)), i(r * Math.sin(t))]; H.prism([0, 0, 0], [0, 1, 0], [0, 0, 1], [1, 0, 0], [p(1.62, a), p(2, a), p(2, b), p(1.62, b)], i(0.05), i(0.42), RED, 'the handwheel\'s rim', 'wheel'); }
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const lo = (q: number) => Math.min(q * 0.45, q * 1.59), hi = (q: number) => Math.max(q * 0.45, q * 1.59); H.box(i(0.1), i(a ? lo(a) : -0.16), i(b ? lo(b) : -0.16), i(0.38), i(a ? hi(a) : 0.16), i(b ? hi(b) : 0.16), RED, 'the handwheel\'s spoke', 'wheel'); }
  { const p = cab ? K.at(i(V), Y, i(WZ - V)) : K.at(i(WZ), Y, 0), m = mover(w, wb, () => ({ p, yaw: 0 })); w.doors.push({ leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: 1, open: 0, target: 0, label: `the hose valve ${s.name}`, locked: '', reach: 0.2, movers: [m], parts: m.parts, valve: { axis: cab ? s.out : s.along, turns: 2 } }); }
  // ---- the adapter and the hose's coupling
  K.turn(v, 'y', [[y(-7.8), i(0.8)], [y(-5.8), i(1)], [y(-5.8), i(1.15)], [y(-4.4), i(1.15)], [y(-4.4), i(1.25)], [y(-3.6), i(1.25)], [y(-3.6), i(1.62)], [y(-2.6), i(1.62)], [y(-2.6), i(1.3)], [y(-2), i(1.3)]], BRASS, '2 1/2" x 1 1/2" adapter, the hose\'s coupling', 'adapter');
  // ---- the rack: two bars with the pins between them, hung from the adapter
  const n = s.folds ?? 56, p = 0.32, t = 0.15, z0 = 12.4, zl = z0 + (n - 1) * p, ZE = zl + 0.45, HT = -4.7, HB = -(s.hang ?? 30.5), wd = 1.2, B = 1.45;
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

