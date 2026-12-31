// TOWER A: the break-glass fire alarm station of the World Trade Center's first fire alarm (v2.20.16; the user: "you can restore the B4 alarm stuff. though those things are push buttons not rotating tabs i thought?").
//   NIST NCSTAR 1-4C, 3.1.1 with its figures 3-1 .. 3-3 (the Port Authority's of 1986): Executone's C3002: a frame flush on the wall, a brushed steel door on a piano hinge, opened by a spring catch at its edge; behind it a
//   plate with a speaker's holes, a glass rod between two moulded guards, and a large round button: pushed in it breaks the rod, and the switch behind the rod lets go.  One speaks with the police desk on B1 through it.
//   "Sub-Grade Levels - 0 percent complete" (1-4C, 1.3): the new alarm had not come to the subgrade by September 2001, so the old stations were still there; the levels under the towers are the subgrade's too ("elevator
//   shafts in WTC 1 on the sub-grade levels", 1-4D; the subgrade's standpipe "riser in stair B", 1-4B).  Which floors' stations hung on which system no report says.
//   Proportions: the figures; its size (8" by 10 3/4") and the red of its bands: ASSUMED (the photographs are grey).
import type { V3 } from '../core/math';
import { cross } from '../core/math';
import { yOf } from '../core/units';
import { mover } from '../gen/door';
import { Kit } from '../gen/kit';
import { openLater } from '../gen/openings';
import type { P2 } from '../gen/plate';
import { World } from '../world/world';
import { front, handle, text } from './b6_elec';

const i = (v: number) => v / 12, O: V3 = [0, 0, 0], UP: V3 = [0, 1, 0], ST = 'satin_chrome', BK = 'black_paint', RED = 'fa_red';
/** a convex outline cut by a line: what lies where a z + b y >= c */
const cut = (P: P2[], a: number, b: number, c: number): P2[] => P.flatMap((p, k) => { const q = P[(k + 1) % P.length], u = a * p[0] + b * p[1] - c, v = a * q[0] + b * q[1] - c, out: P2[] = u >= 0 ? [p] : []; if (u > 0 && v < 0 || u < 0 && v > 0) { const t = u / (u - v); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } return out; });

/** at: its middle on the wall's face; surface: its box stands on the wall (a wall too thin for it), else it is let into it */
export function breakGlass(w: World, s: { at: number[]; out: number[] }, lv: string, id: string, label: string, surface = false) {
  const D = 4.2, src = `NIST NCSTAR 1-4C, 3.1.1, figures 3-1 to 3-3: a break-glass fire alarm station, Executone C3002 (its size and colours ASSUMED)`, d = s.out as V3, a: V3 = [s.at[0], yOf(s.at[1]), s.at[2]], up = surface ? i(D + 0.05) : 0;
  const K = front(w, [a[0] + d[0] * up, a[1], a[2] + d[2] * up], d, src, 'station', `fa:${lv}`), W = 4, H = 5.36, w0 = 3.12, h0 = 4.48 /* (the frame's opening) */, t = 0.07, B = (y: Kit, z0: number, y0: number, d0: number, z1: number, y1: number, d1: number, m: string, what: string, tag = 'box') => y.box(i(z0), i(y0), i(d0), i(z1), i(y1), i(d1), m, what, tag);
  const poly = (y: Kit, P: number[][], d0: number, d1: number, m: string, what: string, tag: string) => y.prism(O, [1, 0, 0], UP, [0, 0, 1], P.map(p => p.map(i) as P2), i(d0), i(d1), m, what, tag);
  if (!surface) { const k = Math.abs(d[0]) > 0.5 ? 0 : 2, hw = i(w0 + 0.32), e = d[k] * i(D + 0.12); openLater(w, { k, c: a, from: Math.min(a[k] - e, a[k] + d[k] * 0.02), to: Math.max(a[k] - e, a[k] + d[k] * 0.02), rect: k === 0 ? [i(h0 + 0.32), hw] : [hw, i(h0 + 0.32)], on: q => /^arch:/.test(q.tag) && !/door|light|sign/.test(q.tag) }); }
  // its back box, its frame: a face, its outer and inner edges beveled
  const b = w0 + 0.14, h = h0 + 0.14, x = surface ? W - 0.1 : b, y1 = surface ? H - 0.1 : h; B(K, -x, -y1, -D, x, y1, -D + t, 'conduit_paint', 'its back box'); for (const e of [-1, 1]) { B(K, e > 0 ? x - t : -x, -y1, -D + t, e > 0 ? x : -x + t, y1, 0, surface ? ST : 'conduit_paint', 'its back box'); B(K, -x + t, e > 0 ? y1 - t : -y1, -D + t, x - t, e > 0 ? y1 : -y1 + t, 0, surface ? ST : 'conduit_paint', 'its back box'); }
  const q2 = Math.SQRT1_2, pr: P2[] = [[0, 0.02], [0.22, 0.22], [W - w0 - 0.1, 0.22], [W - w0, 0.14], [W - w0, 0.02]].map(p => p.map(i) as P2);
  for (const [o, u, l, L] of [[[-W, -H], [1, 0, 0], UP, 2 * H], [[W, -H], [-1, 0, 0], UP, 2 * H], [[-W, -H], UP, [1, 0, 0], 2 * W], [[-W, H], [0, -1, 0], [1, 0, 0], 2 * W]] as [number[], V3, V3, number][]) K.prism([i(o[0]), i(o[1]), 0], u, [0, 0, 1], l, pr, 0, i(L), ST, 'its frame, beveled', 'frame', [[q2, 0, -q2, 0], [q2, 0, q2, i(L) * q2]]);
  // inside: the plate, its screws, the speaker's holes, the guards with the rod between them, the plunger, the words
  const P = -1.65; B(K, -w0, -h0, P - 0.09, w0, h0, P, ST, 'its plate', 'plate'); for (const e of [-1, 1]) for (const g of [-1, 1]) K.slotted([i(e * 2.72), i(g * 4.2), i(P)], 1, i(0.17), ST, "its plate's screw", 'plate');
  for (let r = 0; r <= 5; r++) for (let k = 0; k < (r ? 16 : 1); k++) if (!r || r > 1 || !(k % 2)) { const u = 2 * Math.PI * (k + (r % 2 ? 0 : 0.5)) / 16, R = r * 0.3; K.turn([i(R * Math.cos(u)), i(2.1 + R * Math.sin(u)), i(P)], 'd', [[0, i(0.055)], [i(0.02), i(0.055)]], BK, "its speaker's holes", 'holes'); }
  text(K, 'PUSH BUTTON TO BREAK GLASS', i(0.25), i(-0.1), i(0.2), i(4.6), i(P), BK); text(K, 'AWAIT INSTRUCTIONS', i(0.1), i(-0.55), i(0.2), i(3.2), i(P), BK);
  for (const e of [-1, 1]) { const L = (u: number, v: number): [number, number] => [Math.min(e * u, e * v), Math.max(e * u, e * v)]; for (const [u, v, g, m] of [[1.05, 1.72, 0.5, BK], [0.98, 1.05, 0.34, 'glass']] as [number, number, number, string][]) { const [z0, z1] = L(u, v), n = w.solids.length; B(K, z0, -1.9, P, z1, -0.85, P + g, m, 'a guard at the end of its glass rod, moulded', 'guard'); if (m === 'glass') for (let q = n; q < w.solids.length; q++) { w.solids[q].glass = true; w.solids[q].occluder = false; } } }
  K.turn([i(0.62), i(-1.2), i(P)], 'd', [[0, i(0.13)], [i(0.12), i(0.13)], [i(0.12), i(0.08)], [i(0.2), i(0.06)]], ST, 'the plunger of its switch', 'plate');
  // the button; the glass rod in three lengths that meet, one rod to the eye: pushed in, the button breaks it: its ends hang from their guards, its middle falls to the box's foot (v2.21.10, the user: "the button should break the glass")
  const Y0 = -1.2, RD = i(P) + i(0.27), rod = (z0: number, z1: number, pz: number, turns: number, drop?: V3) => { const g = new World('rod'), G = new Kit(g, { ...K.f, o: O }, K.src, K.tag); G.turn(O, 'z', [[i(z0 - pz), i(0.055)], [i(z1 - pz), i(0.055)]], 'glass', 'its glass rod', 'rod');
    const at = K.at(i(pz), i(Y0), RD), m = mover(w, g, () => ({ p: at, yaw: 0 })); m.snap = { axis: K.f.d, turns, from: 0.55, ...(drop ? { drop: K.dir(...drop.map(i) as V3) } : {}) }; return m; };
  const turned3 = [rod(-0.96, -0.3, -0.96, -0.045), rod(0.34, 0.96, 0.96, 0.05), rod(-0.3, 0.34, 0.02, 0.36, [1.75, -h0 + 1.32, 0.35])];
  handle(w, K, 0, i(-2.55), i(P), Q => { Q.turn(O, 'd', [[0.001, i(0.42)], [i(0.42), i(0.42)], [i(0.5), i(1.02)], [i(0.72), i(1.05)], [i(0.88), i(1)], [i(1), i(0.82)], [i(1.06), i(0.5)]], RED, 'its button', 'button'); text(Q, 'PUSH', 0, i(-0.12), i(0.27), i(1), i(1.065), 'enamel'); }, 'd', 0, label, id, 'station', false, 'FA', i(0.36), q => q.movers.push(...turned3));
  // the door: on its hinge at the right, its catch at the left; what is printed on it, and on its back
  { const wb = new World('station'), hz = w0 - 0.1, L = new Kit(wb, { ...K.f, o: O }, K.src, K.tag), z = (v: number) => v - hz, F = 0.06, wd = -w0 + 0.05, T = 0.09; B(L, z(wd), -h0 + 0.05, -T, -F, h0 - 0.05, 0, ST, 'its door', 'leaf');
    const m = z(0), p0 = 0.055 /* (v2.20.18: 0.012 flickered) */, S = [[z(-1.5), -0.35], [z(1.5), -0.35], [z(1.5), 2.75], [z(-1.5), 2.75]] as P2[]; for (let k = -4; k < 6; k++) { const c = k * 0.86 + z(-1.5); let q = cut(S, q2, -q2, c * q2 - 0.8 * q2); q = q.length ? cut(q, -q2, q2, -(c + 0.43) * q2 + 0.8 * q2) : q; if (q.length > 2) poly(L, q, 0, p0, RED, 'its bands', 'bands'); }
    poly(L, [[z(-1.6), -0.35], [z(2.65), -0.35], [z(2.65), -2.85]].reverse(), 0, p0, RED, 'its bands', 'bands'); poly(L, [[z(-2.85), -1.1], [z(-2.85), -3.75], [z(1.65), -3.75]], 0, p0, RED, 'its bands', 'bands');
    text(L, 'FIRE', i(m), i(3.58), i(0.7), i(1.9), 0, BK); text(L, 'ALARM', i(m), i(2.82), i(0.62), i(3.2), 0, BK); text(L, 'OPEN DOOR', i(z(-0.1)), i(-1.75), i(0.48), i(3.9), i(p0), BK); text(L, 'TO OPERATE', i(z(-0.1)), i(-2.72), i(0.48), i(4), i(p0), BK);
    L.turn([i(z(-2.25)), i(0.6), 0], 'd', [[0, i(0.5)], [i(0.1), i(0.5)], [i(0.16), i(0.42)], [i(0.1), i(0.36)]], ST, 'its catch', 'catch'); L.turn([i(z(-2.25)), i(0.6), i(0.1)], 'd', [[0, i(0.35)], [i(0.055), i(0.33)]], BK, 'its catch', 'catch'); text(L, 'PUSH', i(z(-2.25)), i(-0.1), i(0.17), i(0.7), 0, BK);
    L.turn([0, 0, -i(T / 2)], 'y', [[-i(h0 - 0.1), i(F)], [i(h0 - 0.1), i(F)]], ST, 'its hinge, along the whole door', 'hinge');
    const M = new Kit(wb, { o: L.at(i(m), 0, -i(T)), z: L.f.z.map(v => -v) as V3, y: UP, d: L.f.d.map(v => -v) as V3 }, K.src, K.tag); B(M, -2.05, -3.05, 0, 2.05, 3.05, 0.055, 'gauge_face', 'what is said on its back', 'card'); B(M, -2.05, -0.2, 0.055, 2.05, -0.17, 0.11, BK, 'what is said on its back', 'card');
    const say = (t: string, y: number, h: number, room: number) => text(M, t, 0, i(y), i(h), i(room), i(0.055), BK); say('FIRE ONLY', 2, 0.52, 2.1); say('TO REPORT A FIRE, PUSH', 1.5, 0.27, 3.4); say('BUTTON TO BREAK', 1.02, 0.27, 2.7); say('GLASS ROD.', 0.54, 0.27, 1.7); say('WAIT FOR INSTRUCTIONS.', 0.06, 0.27, 3.4); say('REPORTAR INCENDIO', -0.85, 0.52, 3.8); say('PARA REPORTAR UN INCENDIO,', -1.32, 0.24, 3.8); say('APRETE EL BOTON PARA', -1.75, 0.24, 3.2); say('QUEBRAR EL VIDRIO', -2.18, 0.24, 2.7); say('Y ESPERE INSTRUCCIONES', -2.61, 0.24, 3.4);
    const p = K.at(i(hz), 0, i(0.12)), sw = -Math.sign(cross(K.f.z, K.f.d)[1]), mv = mover(w, wb, open => ({ p, yaw: sw * open * Math.PI * 0.6 })); w.doors.push({ leaf: mv.parts[0].s, hinge: p, closedYaw: 0, swing: sw, open: 0, target: 0, label: `${label}: its door`, locked: '', reach: i(2 * w0), movers: [mv], parts: mv.parts }); }
}
