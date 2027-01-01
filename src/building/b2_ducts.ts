// TOWER A: B2's ducts (v2.22.3): the floor's own from risers VS S7-3, IS S7-3, -10, -11, -14 and -16, its returns RA S7-2, -8, -9 and -11, the toilets' exhaust TX S7-1 and -1A, what goes out to the north garage, B3's risers on up through B1's slab.
//   M-A-11 rev 7, laid by tools/plans/b2_ducts.py; its ceiling diffusers (type DCA, the sheet's table) and PATH's exhaust (section 284-1) are made here.
import type { V3 } from '../core/math';
import { cross, dot, norm as unit, sub } from '../core/math';
import { World } from '../world/world';
import { yOf } from '../core/units';
import { mover } from '../gen/door';
import { Kit } from '../gen/kit';
import type { P2 } from '../gen/plate';
import { openLater } from '../gen/openings';
import { ductLegs, ductRun, hangLater, type DuctDef } from '../gen/mep';
import D from '../../data/tower_a/b2_ducts.json';

type Row = { name: string; what: string; pts: V3[]; size: [number, number, number][]; cfm?: string; cut?: number[][] } & Partial<Omit<DuctDef, 'src' | 'tag' | 'what' | 'pts' | 'size'>>;
const add = (a: V3, b: V3, s = 1): V3 => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
const S = 'M-A-11 rev 7', i = (v: number) => v / 12, C = 103.583, tagOf = (n: string) => `mech:duct:${n.replace(/[ ,:']+/g, '_')}`;
export function buildB2Ducts(w: World): number {
  const bad: string[] = [];
  for (const { cfm, name, what, cut, ...d } of D.ducts as unknown as Row[]) try { for (const [x0, y0, z0, x1, y1, z1] of cut ?? []) openLater(w, { k: 1, c: [(x0 + x1) / 2, 0, (z0 + z1) / 2], from: y0, to: y1, rect: [(x1 - x0) / 2, (z1 - z0) / 2], on: s => /^arch:(b2w|b5:edge)/.test(s.tag) });
    ductRun(w, { ...d, src: `${S}: ${name}`, tag: tagOf(name), what: cfm ? `${what}, ${cfm}` : what }); } catch (e) { bad.push((e as Error).message); }
  for (const q of D.diffusers as Diffuser[]) diffuser(w, q);
  for (const q of D.ceilings as { at: V3; w: number; h: number; cfm: number; where: string; /** v2.22.11: an exhaust register: its neck goes up into the underside (up) of this duct */ up?: number; into?: string }[]) { const [x, y, z] = q.at, name = q.into ? `toilet exhaust register, ${q.where}, B2` : `ceiling transfer grille, ${q.where}, B2`;
    ductRun(w, { src: `${S}: ${name}`, tag: tagOf(name), what: q.into ? `toilet exhaust: a register, type F, ${q.w} x ${q.h}, ${q.cfm} cfm, in the ceiling, its neck from the duct over it` : `transfer air: a ceiling transfer grille, type G, ${q.w} x ${q.h}, ${q.cfm.toLocaleString('en-US')} cfm`, pts: [[x, q.up ?? y + 0.4, z], [x, y, z]], size: [[0, i(q.w), i(q.h)]], side: [1, 0, 0], start: 'plain', end: 'grille', plain: [0], hang: false, mat: 'galv_sheet' });
    openLater(w, { k: 1, c: [x, 0, z], from: y - 0.05, to: y + 0.13, rect: [i(q.w / 2 + 0.05), i(q.h / 2 + 0.05)], on: s => /^arch:b2c:(tile|tee|cross)/.test(s.tag) });
    if (q.into) openLater(w, { k: 1, c: [x, 0, z], from: q.up! - 0.03, to: q.up! + 0.03, rect: [i(q.w / 2 - 0.2), i(q.h / 2 - 0.2)], on: s => s.tag.startsWith(`${tagOf(q.into!)}:`) && /:(duct|taper)$/.test(s.tag) }); }
  pathExhaust(w);
  if (bad.length) throw new Error(bad.join('\n')); return D.ducts.length;
}
/** their straight lengths, for what must keep clear of them */
export const b2DuctLines = () => (D.ducts as unknown as Row[]).flatMap(q => ductLegs(q).map(l => ({ ...l, name: q.name })));

// ---------------------------------------------------------------- the ceiling diffusers: "type DCA (Anemostat as std.)", 6 x 6 or 4 x 4 cores, "4S4T" and so on: its sides that throw, its tiers
interface Diffuser { at: V3; core: number; cfm: number; throw: string; low: number; duct: string; wide: number }
/** a neck out of the duct's underside and flat louvres round a core, one frame inside the other, each a little lower: a tier's width 1 1/2", its frame's lip 1" (ASSUMED: the maker's flat pattern) */
function diffuser(w: World, q: Diffuser) {
  const [x, y, z] = q.at, src = `${S}: a ceiling diffuser, type DCA, ${q.core} x ${q.core}, ${q.cfm} cfm, ${q.throw} (Anemostat, the sheet's table)`, tag = tagOf(q.duct), K = new Kit(w, { o: [x, 0, z], z: [1, 0, 0], y: [0, 1, 0], d: [0, 0, 1] }, src, tag), a = i(q.core) / 2, n = +q.throw[2], out = a + i(1.5) * Math.min(n, 3), t = i(0.05), lo = q.low;
  const ring = (r: number, y0: number, y1: number, th: number, mat: string, what: string, kind = 'grille') => { for (const s of [-1, 1]) { K.box(s < 0 ? -r : r - th, y0, -r, s < 0 ? -r + th : r, y1, r, mat, what, kind); K.box(-r + th, y0, s < 0 ? -r : r - th, r - th, y1, s < 0 ? -r + th : r, mat, what, kind); } };
  const nk = Math.min(out, i(q.wide) / 2 - i(0.6));   // (its neck no wider than the duct)
  ring(nk, lo + (nk < out ? i(1.9) : i(0.4)), y, t * 2, 'galv_sheet', 'its neck, up into the duct', 'neck'); if (nk < out) { ring(out, lo + i(0.4), lo + i(1.8), t * 2, 'galv_sheet', 'its pan', 'neck'); ring(out, lo + i(1.8), lo + i(1.9), out - nk + t * 2, 'galv_sheet', 'its pan', 'neck'); }
  // v2.22.11 (the user, on the diffusers in the hung ceilings: "spruce up"): a pressed frame with a turned edge, flat against the ceiling; in it the tiers, sheets sloping up and inward from a rolled lip, each tier's lip a little lower than the one outside it; in the
  // middle a closed plate of the core's size with its own rolled edge, on a stem up into the neck.  (A side's sheet runs on past the corner: the next side's, lower there, hides it, as a mitre would.)
  ring(out + i(1), lo + i(0.28), lo + i(0.4), i(1) + t * 2, 'enamel', 'its frame, flat against the ceiling'); ring(out + i(1), lo + i(0.16), lo + i(0.28), i(0.12), 'enamel', "its frame's turned edge"); ring(out + i(0.06), lo + i(0.16), lo + i(0.28), i(0.12), 'enamel', "its frame's inner edge");
  const tiers = Math.min(n, 3), pitch = (out - a) / tiers, drop = i(0.14);
  for (let k = 0; k < tiers; k++) {
    const R = out - i(0.12) - pitch * k - (k ? i(0.1) : 0), y0 = lo + i(0.1) - drop * k, run = Math.min(pitch * 1.15, R - i(0.4)), rise = run * 0.62; ring(R, y0 - i(0.07), y0 + i(0.07), i(0.15), 'enamel', 'a tier of its louvres, its rolled lip');
    for (const [A, N] of [[[0, 0, 1], [1, 0, 0]], [[0, 0, 1], [-1, 0, 0]], [[1, 0, 0], [0, 0, 1]], [[1, 0, 0], [0, 0, -1]]] as [V3, V3][]) K.prism([0, y0, 0], N, [0, 1, 0], A, [[R, 0], [R - i(0.055), -i(0.03)], [R - run - i(0.055), rise - i(0.03)], [R - run, rise]], -R + i(0.02), R - i(0.02), 'enamel', 'a tier of its louvres, a sheet sloping up', 'grille');
  }
  const yc = lo + i(0.1) - drop * tiers; K.box(-a + i(0.35), yc, -a + i(0.35), a - i(0.35), yc + i(0.06), a - i(0.35), 'enamel', "its core's plate, closed", 'grille'); ring(a - i(0.3), yc - i(0.07), yc + i(0.13), i(0.14), 'enamel', "its core's plate, the rolled edge"); K.turn([0, yc + i(0.06), 0], 'y', [[0, i(0.3)], [i(1.9), i(0.3)]], 'galv_sheet', "the stem its core hangs by", 'grille');
  const y0 = lo + i(1.9); K.box(-nk + t * 2, y0, -nk + t * 2, nk - t * 2, y0 + t, nk - t * 2, 'black_paint', 'the dark up its neck', 'grille');
  openLater(w, { k: 1, c: [x, 0, z], from: y - i(0.25), to: y + i(0.25), rect: [nk - i(0.4), nk - i(0.4)], on: s => s.tag.startsWith(`${tag}:`) && /:(duct|taper)$/.test(s.tag) });
  openLater(w, { k: 1, c: [x, 0, z], from: lo - i(2), to: y - i(0.3), rect: [out + i(0.12), out + i(0.12)], on: s => /^arch:b2c:(tile|tee|carrier|cross)/.test(s.tag) });
}

// ---------------------------------------------------------------- PATH's exhaust on through B2 ("35" x 12" B.I. duct dn. Provide 2" mag. block and (2) - 1" layers vermiculite per spec.")
/** M-A-11 rev 7 and its section 284-1: up by column 239 (b4_ducts.ts, from B4's floor), south along the east wall, round shaft S7-10, west along the south wall and out between columns 312 and 315 to the "44" x 10" B.I. up".  #10 gage black iron, 2" magnesia block, two 1" layers of vermiculite;
 *  "A.D. in bottom and standard open sprinkler head in top of B.I. duct. Typical", 18 x 18 doors in a frame of 4" channels with lugs, retaining bolts, bar handles and safety chains; "2" threaded capped drain. Typical"; on angles hung from the steel.
 *  Its heights ASSUMED: its covering right under B1's encased steel, as the section draws it; lower where the primary feeders' concrete envelope comes down at the east wall (El 291.67: b1_concrete.json) and where it goes out under the strut ("dn"). */
function pathExhaust(w: World) {
  const SRC = `${S}, section 284-1: PATH's exhaust, 35 x 12 black iron, covered with 2" magnesia block and two 1" layers of vermiculite`, tag = 'mech:duct:PATH_exhaust', HI = 291.45, LO = 290.77, OUT = 291.24, a = i(17.5), b = i(6);
  const E = (e: number, n: number, el: number): V3 => [C - e, yOf(el), C - n];
  /** a turn of 90 degrees as a tinsmith makes it: in five gores, its middle line on a radius r */
  const turn = (p: V3, u: V3, v: V3, r: number, m = 4): V3[] => Array.from({ length: m }, (_, k) => { const c = add(add(p, u, -r), v, r), t = (k + 0.5) * Math.PI / 2 / m, q = r / Math.cos(Math.PI / 4 / m); return add(add(c, v, -q * Math.cos(t)), u, q * Math.sin(t)); });
  const P: V3[] = [[100.14, yOf(285.2), 32.375], [100.14, yOf(HI), 32.375], E(3.443, 69.3, HI), E(4.55, 67.5, HI), E(4.55, 55.2, HI), E(4.55, 53.2, LO), E(4.55, 42.7, LO), E(4.55, 40.7, HI), E(4.55, 34.4, HI), E(5.4, 32.3, HI), E(9.77, 27.93, HI), E(10.65, 25.8, HI),
    ...turn(E(10.65, 4.87, HI), [0, 0, 1], [-1, 0, 0], 2.7), E(39.4, 4.87, HI), E(42.6, 4.87, OUT), ...turn(E(47.0, 4.87, OUT), [-1, 0, 0], [0, 0, 1], 2.7), E(47.0, -3.247, OUT)];
  const T = P.slice(1).map((q, k) => unit(sub(q, P[k]))), LAY: [number, number, string, string, string][] = [[0, 0.15, 'pipe_black', 'the duct, #10 gage black iron', 'duct'], [0.15, 2, 'jacket_white', 'its covering, 2" magnesia block', 'cover'], [2.15, 1, 'sfrm', 'its covering, vermiculite, the first inch', 'cover'], [3.15, 1, 'sfrm', 'its covering, vermiculite, the second inch', 'cover']];
  let side: V3 = [1, 0, 0]; const SIDE: V3[] = T.map(t => { if (Math.abs(t[1]) < 0.95) { const s = unit(cross([0, 1, 0], t)); side = s; } return side; });
  T.forEach((t, k) => {
    const s = SIDE[k], up = cross(t, s), O = P[k], l = Math.hypot(...sub(P[k + 1], O)), K = new Kit(w, { o: O, z: s, y: up, d: t }, SRC, tag); K.collide = true; const more: [number, number, number, number][] = []; let e0 = 0, e1 = 0;
    if (k) { const n = unit(add(t, T[k - 1])); more.push([-dot(n, s), -dot(n, up), -dot(n, t), 0]); e0 = 1.9 * Math.sqrt(Math.max(0, 1 - dot(n, t) ** 2)) / dot(n, t) + 0.01; }
    if (k + 1 < T.length) { const n = unit(add(t, T[k + 1])); more.push([dot(n, s), dot(n, up), dot(n, t), dot(n, t) * l]); e1 = 1.9 * Math.sqrt(Math.max(0, 1 - dot(n, t) ** 2)) / dot(n, t) + 0.01; }
    for (const [g, th, mat, what, kind] of LAY) { const A = a + i(g), B = b + i(g), h = i(th), q = kind === 'cover' && k + 1 === T.length ? -0.03 : 0;
      for (const [x0, y0, x1, y1] of [[-A - h, -B - h, -A, B + h], [A, -B - h, A + h, B + h], [-A, -B - h, A, -B], [-A, B, A, B + h]]) K.prism([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] as P2[], -e0, l + e1 + q, mat, what, kind, more); }
  });
  const mid = (e: number, n: number): { c: V3; t: V3; s: V3 } => { let best = { f: 1e9, c: P[0], t: T[0], s: SIDE[0] }; T.forEach((t, k) => { if (Math.abs(t[1]) > 0.5) return; const p: V3 = [C - e, P[k][1], C - n], l = Math.hypot(...sub(P[k + 1], P[k])), m = Math.max(0, Math.min(l, dot(sub(p, P[k]), t))), c = add(P[k], t, m), f = Math.hypot(c[0] - p[0], c[2] - p[2]); if (f < best.f) best = { f, c, t, s: SIDE[k] }; }); return best; };
  // through B1's work and the south wall: its opening an inch larger all round, an angle round it on the inside
  const H = b + i(4.15), W = a + i(4.15), xo = C - 47.0, yo = yOf(OUT); openLater(w, { k: 2, c: [xo, yo, 0], from: C - 2.4, to: C + 2.4, rect: [W + i(1), H + i(1)], on: s => /^arch:(b2w|b5:edge|b2:(edge|curb)|b1:band)/.test(s.tag) });
  openLater(w, { k: 2, c: [C - 3.443, yOf(HI), 0], from: C - 70.4, to: C - 69.6, rect: [W + i(0.5), H + i(0.5)], on: s => /^arch:b2w/.test(s.tag) });   // (its shaft's south wall)
  // the access doors in its underside, the sprinkler nozzle over each (its steam: b2_pipes.py); the capped drains
  // v2.22.11 (the user: "the vent hatches on the insulated duct are not usable"): each door hangs by one edge in two hinges and comes down when its nuts are off, its chain unhooked; the sheet has it bolted all round ("1/2" retaining bolts"), no hinge: ASSUMED
  for (const [no, [e, n]] of [[4.55, 66.4], [4.55, 56.4], [4.55, 47.4], [4.55, 37.3], [10.65, 17.7], [10.65, 9.6], [20.4, 4.87], [31.8, 4.87]].entries()) {
    const { c, t, s } = mid(e, n), K = new Kit(w, { o: c, z: s, y: [0, 1, 0], d: t }, `${S}, "Plan - horizontal access door" and section 284-1: "18" x 18" access door consisting of a 10 gage B.I. enclosure around 1 1/2 hour fire rated door and 2" magnesia block"`, tag), r = i(9), f = i(9.35), y0 = -b - i(0.15), y1 = -b - i(4.2), ch = i(1.6), tk = i(0.25);
    openLater(w, { F: [s, t, [0, 1, 0]], k: 2, c: [dot(c, s), dot(c, t), 0], from: c[1] + y1 - 0.05, to: c[1] - b + 0.004, rect: [f + ch, f + ch], on: q => /^mech:duct:PATH_exhaust:cover/.test(q.tag) }); openLater(w, { F: [s, t, [0, 1, 0]], k: 2, c: [dot(c, s), dot(c, t), 0], from: c[1] - b - i(0.3), to: c[1] - b + 0.004, rect: [i(8), i(8)], on: q => /^mech:duct:PATH_exhaust:duct/.test(q.tag) });
    for (const g of [-1, 1]) { const o = (v0: number, v1: number): [number, number] => g < 0 ? [-v1, -v0] : [v0, v1];
      for (const [u0, u1, v0, v1] of [[...o(f, f + tk), -f, f], [-f - tk, f + tk, ...o(f, f + tk)]] as number[][]) K.box(u0, y1, v0, u1, y0, v1, 'pipe_black', 'its frame, a 4" channel, welded: the web', 'access');
      for (const [y2, y3] of [[y1, y1 + i(0.3)], [y0 - i(0.3), y0]]) for (const [u0, u1, v0, v1] of [[...o(f + tk, f + ch - 0.004), -f - tk, f + tk], [-f - ch + 0.004, f + ch - 0.004, ...o(f + tk, f + ch - 0.004)]] as number[][]) K.box(u0, y2, v0, u1, y3, v1, 'pipe_black', 'its frame, a 4" channel: a flange', 'access'); }
    // (the door: the kit B, its zero on the hinges' pins: along the duct 10.2" from the door's middle, 0.3" under the frame.  Its block 3.1" thick: so its far edge passes the frame)
    const vh = -i(10.2), yh = y1 - i(0.3), h = K.at(0, yh, vh), wb = new World('access'), B = new Kit(wb, { ...K.f, o: [-yh * K.f.y[0] - vh * t[0], -yh * K.f.y[1] - vh * t[1], -yh * K.f.y[2] - vh * t[2]] }, K.src, tag);
    B.box(-r, y1, -r, r, y0 - i(1), r, 'pipe_black', 'the door: 10 gage black iron round its block', 'access');
    for (const g of [-1, 1]) { B.fine = true; B.turn([g * i(3.6), y1 - i(1.4), 0], 'd', [[-i(3), i(0.25)], [i(3), i(0.25)]], 'steel', 'a bar handle, 1/2"', 'access'); for (const v of [-1, 1]) B.turn([g * i(3.6), 0, v * i(2.75)], 'y', [[y1 - i(1.15), i(0.25)], [y1, i(0.25)]], 'steel', 'a bar handle, its leg', 'access'); B.fine = false;
      B.box(g * i(5.5) - i(1), y1 - i(0.12), vh + i(0.3), g * i(5.5) + i(1), y1, -i(6.6), 'steel', 'a hinge, its strap on the door', 'access'); B.box(g * i(5.5) - i(1), yh - i(0.06), vh + i(0.2), g * i(5.5) + i(1), y1 - i(0.12), vh + i(0.42), 'steel', 'a hinge, its strap bent to the pin', 'access');
      K.fine = true; K.turn([g * i(5.5), yh, vh], 'z', [[-i(1.1), i(0.2)], [i(1.1), i(0.2)]], 'steel', "a hinge's pin", 'access'); K.fine = false; K.box(g * i(5.5) - i(1.1), yh, vh - i(0.5), g * i(5.5) + i(1.1), y1, vh - i(0.2), 'steel', 'a hinge, its leaf welded to the frame', 'access');
      for (const x of [0, 1]) { if (x && g < 0) continue; const q = (k: Kit, u0: number, v0: number, u1: number, v1: number, lo: number, hi: number, m: string, wh: string) => { const [p0, p1] = g < 0 ? [-u1, -u0] : [u0, u1]; if (x) k.box(v0, lo, p0, v1, hi, p1, m, wh, 'access'); else k.box(p0, lo, v0, p1, hi, v1, m, wh, 'access'); };
        q(B, i(5.6), -i(1), i(10.7), i(1), y1 - i(0.3), y1, 'steel', 'a plate lug'); B.turn(x ? [0, 0, g * i(10.2)] : [g * i(10.2), 0, 0], 'y', [[y1 - i(0.95), i(0.42)], [y1 - i(0.3), i(0.42)]], 'steel', 'a 1/2" retaining bolt, its nut', 'access');
        for (let j = 0; j < 7; j++) { const u = i(8.2) + i(0.42) * j, v = i(5.5) * (x ? 1 : -1); q(B, u, v - i(j % 2 ? 0.1 : 0.22), u + i(0.42), v + i(j % 2 ? 0.1 : 0.22), y1 - i(j % 2 ? 0.42 : 0.3) - i(0.12), y1 - i(j % 2 ? 0.42 : 0.3) + i(j % 2 ? 0.28 : 0.16), 'steel', 'a safety chain, 3/16"'); if (j % 6 === 0) q(j ? K : B, u + i(0.08), v - i(0.1), u + i(0.34), v + i(0.1), y1 - i(0.14), y1, 'steel', "a safety chain's eye"); } } }
    const m = mover(w, wb, () => ({ p: h, yaw: 0 })); w.doors.push({ leaf: m.parts[0].s, hinge: h, closedYaw: 0, swing: 1, open: 0, target: 0, label: `access door in PATH's exhaust, no. ${no + 1}`, locked: '', reach: 1.6, movers: [m], parts: m.parts, valve: { axis: cross([0, -1, 0], t), turns: -0.255 }, plant: { id: `AD-PATH_exhaust-B2-${no + 1}`, kind: 'access', system: 'AD', normal: false } });
  }
  for (const [e, n] of [[4.55, 35.4], [10.65, 12.6], [36.9, 4.87]]) { const { c } = mid(e, n), K = new Kit(w, { o: c, z: [1, 0, 0], y: [0, 1, 0], d: [0, 0, 1] }, `${S}: "2" threaded capped drain. Typical"`, tag); K.fine = true; K.turn([0, 0, 0], 'y', [[-b - i(6.4), i(1.19)], [-b - i(0.15), i(1.19)]], 'pipe_black', 'a nipple welded into its underside', 'drain'); K.turn([0, 0, 0], 'y', [[-b - i(8.1), i(1.2)], [-b - i(7.9), i(1.5)], [-b - i(6.4), i(1.5)]], 'pipe_black', 'its threaded cap', 'drain'); openLater(w, { k: 1, c: [c[0], 0, c[2]], from: c[1] - b - i(4.3), to: c[1] - b - i(0.14), round: { n: 16, r: i(1.21) }, on: q => /^mech:duct:PATH_exhaust:cover/.test(q.tag) }); }
  // hung on angles from the steel (section 284-1: "hanger")
  T.forEach((t, k) => { const l = Math.hypot(...sub(P[k + 1], P[k])); if (Math.abs(t[1]) > 0.05 || l < 3) return; const m = Math.max(1, Math.round(l / 8)); for (let j = 0; j < m; j++) { const at = l * (j + 0.5) / m; hangLater(w, { src: SRC, tag, p: add(P[k], t, at), d: t, side: SIDE[k], a: 2 * W, b: 2 * H, from: -Math.min(3, at - 0.5), to: Math.min(3, l - at - 0.5) }); } });
}
