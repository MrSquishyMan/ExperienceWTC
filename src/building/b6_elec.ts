// TOWER A: B6's and B5's power and lighting work (v2.17.2): the two motor control centres (M-A-150 rev 3), the wireways and feeders (E-A-3 rev 1), each motor's lock-out station, junction box and
//   flexible conduit (E-A-2 rev 1, E-A-130), the filters' switches, the temperature control panels, closet C's three panelboards (E-A-86, E-A-115), the casings' lights, switches and receptacles,
//   the sump pumps' starters.  Places and ways: data/tower_a/b6_power.json (tools/plans/b6_power.py).
//   Every handle and breaker is one of World.doors with a place in the plant (gen/door.ts), and w.feeds says what each feeds: motor <- lock-out <- its unit of the control centre <- that one's main.
//   ASSUMED (no maker's sheet at hand): the makers' forms and colours, the depths of cabinets, the conduits' sizes by the motors' power, the lighting circuits' conduits in the slabs (not built).
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { P2 } from '../gen/plate';
import { World } from '../world/world';
import type { Plane } from '../world/cutgeom';
import { Kit } from '../gen/kit';
import { mover, type Door } from '../gen/door';
import { arc, keyIn, plug, rotary, selector, strutBar } from '../gen/hardware';
import { letter, textWidth } from '../gen/lettering';
import { inch as i, add, sub, dot, cross, len, unit, pipeRun, hangLater, OD } from '../gen/mep';
import P from '../../data/tower_a/b6_power.json';
import S from '../../data/tower_a/b6_schedules.json';
import LP from '../../data/tower_a/b6_lightpower.json';

const O: V3 = [0, 0, 0], UP: V3 = [0, 1, 0], RED = 'valve_wheel', ON = 'black_paint', FACE: Record<string, V3> = { N: [0, 0, -1], S: [0, 0, 1], E: [1, 0, 0], W: [-1, 0, 0] };
const at = (p: number[]): V3 => [p[0], yOf(p[1]), p[2]];
/** a frame on a face: its middle, z to the right as one looks at it, y up, d out */
export const front = (w: World, o: V3, d: V3, src: string, tag: string, layer = 'elec:b6') => new Kit(w, { o, z: cross(UP, d), y: UP, d }, src, `${layer}:${tag}`);
/** v2.19.14: is it PATH's (the subgrade's names: S5-S6, S5-S11), or on PATH's own control center */
const PATHS = (n: string) => /-S5-S\d|ME-S5/.test(n);
export const text = (K: Kit, t: string, z: number, y: number, h: number, room: number, d: number, mat = 'enamel') => { const F = new Kit(K.w, { ...K.f, o: K.at(0, 0, d + i(0.07)) }, K.src, K.tag); letter(F, t, z, y, Math.min(h, room / textWidth(t)), i(0.07), mat, 'its letters', 'text', false, false, true); };
type Kind = NonNullable<Door['plant']>['kind'];
/** a handle that turns by E: built standing ON about `p` in the frame `K`, it goes to OFF by `turns` about `axis` */
export function handle(w: World, K: Kit, z: number, y: number, d: number, build: (H: Kit) => void, axis: 'd' | 'z' | V3, turns: number, label: string, id: string, kind: Kind, on: boolean, system = 'E', push = 0) {
  const b = new World('handle'), H = new Kit(b, { ...K.f, o: O }, K.src, K.tag); build(H); const p = K.at(z, y, d), m = mover(w, b, () => ({ p, yaw: 0 }));
  const q: Door = { leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: 1, open: on ? 1 : 0, target: on ? 1 : 0, label, locked: '', reach: 0.2, movers: [m], parts: m.parts, valve: { axis: axis === 'd' ? K.f.d : axis === 'z' ? cross(K.f.d, K.f.y) : K.dir(...axis), turns, rest: push && !on || kind === 'station' ? undefined : 1, ...(push ? { push } : {}) }, plant: { id, kind, system, normal: on } };
  w.doors.push(q);
}
/** v2.18.2: a push button: its ring stays, its cap goes in */
const button = (w: World, K: Kit, z: number, y: number, mat: string, what: string, label: string, id: string, kind: Kind, on: boolean) => {
  K.turn([z, y, 0], 'd', [[0, i(0.76)], [i(0.1), i(0.76)], [i(0.16), i(0.73)], [i(0.2), i(0.66)]], 'satin_chrome', `${what}'s ring`, 'button');
  handle(w, K, z, y, i(0.2), H => { H.turn(O, 'd', [[0, i(0.54)], [i(0.27), i(0.54)], [i(0.32), i(0.515)], [i(0.355), i(0.45)], [i(0.37), i(0.34)]], mat, what, 'button'); }, 'd', 0, label, id, kind, on, 'E', i(0.24));
};
/** v2.18.2: a little lamp that burns while `circuit` does (WTCPlant) */
const pilot = (K: Kit, z: number, y: number, d: number, r: number, circuit: string) => { K.turn([z, y, d], 'd', [[0, r * 1.4], [i(0.14), r * 1.4], [i(0.2), r * 1.25]], 'satin_chrome', "a pilot light's bezel", 'bezel'); K.turn([z, y, d + i(0.2)], 'd', [[0, r], [r * 0.45, r * 0.86], [r * 0.7, r * 0.5]], 'exit_red', `its pilot light: it burns while ${circuit.replace(/^RUN-/, '')} runs`, `glow:${circuit}`); };
/** the button or the selector between a unit of a control centre and its motor */
const CTRL = new Map<string, string>();
/** v2.18.4 (the user's photographs): a little frame of its own on a face, `d` out from it */
const raised = (K: Kit, d: number) => { const R = new Kit(K.w, { ...K.f, o: K.at(0, 0, d) }, K.src, K.tag); R.collide = false; return R; };
/** a fluorescent lamp on two holders before a channel: along z, its half length `hl`; it shines out and down (to: that much out, that much up) */
function strip(w: World, K: Kit, z: number, y: number, d: number, hl: number, circuit: string, src: string, to: [number, number]) {
  K.turn([z, y, d], 'z', [[-hl, i(0.75)], [hl, i(0.75)]], 'lamp', 'a fluorescent lamp, T12', 'lamp');
  for (const s of [-1, 1]) { K.turn([z, y, d], 'z', [[s * hl, i(0.73)], [s * (hl + i(0.5)), i(0.73)]], 'aluminum', 'its cap', 'cap'); K.box(z + s * (hl + i(0.56)), y - i(0.8), d - i(0.9), z + s * (hl + i(0.95)), y + i(0.8), d + i(0.8), 'enamel', 'its lampholder', 'holder'); }
  const l = Math.hypot(...to), n: V3 = [0, to[1] / l, to[0] / l]; w.emitter({ c: K.at(z, y + n[1] * i(1), d + n[2] * i(1)), u: K.dir(hl, 0, 0), v: K.dir(0, n[2] * i(0.7), -n[1] * i(0.7)), n: K.dir(...n), lumens: 2500 * hl / i(23.1), color: [0.98, 1.0, 1.06], circuit, src });
}
/** a disconnect's handle: a lever on a round plate, up: on */
export const lever = (w: World, K: Kit, z: number, y: number, d: number, l: number, label: string, id: string, on: boolean) => {
  K.turn([z, y, d], 'd', [[0, i(1.1)], [i(0.08), i(1.1)], [i(0.12), i(1.04)]], 'satin_chrome', "its handle's plate", 'ring');
  handle(w, K, z, y, d + i(0.13), H => { rotary(H, i(l), ON, RED, 'its handle', 'handle'); }, 'd', 0.25, label, id, 'switch', on);
};
/** v2.18.4: that handle on a black plate, ON over it, OFF under it */
const switchPlate = (w: World, K: Kit, z: number, y: number, l: number, label: string, id: string, on: boolean) => {
  K.box(z - i(1.35), y - i(2.1), 0, z + i(1.35), y + i(l + 1), i(0.1), 'breaker', "its handle's plate, black", 'plate'); for (const e of [-1, 1]) K.slotted([z + e * i(1.05), y - i(1.8), i(0.1)], 1, i(0.24), 'satin_chrome', "its plate's screw", 'plate');
  text(K, 'ON', z, y + i(l + 0.45), i(0.32), i(1.2), i(0.1)); text(K, 'OFF', z, y - i(1.85), i(0.32), i(1.2), i(0.1)); lever(w, K, z, y, i(0.1), l, label, id, on);
};
/** v2.18.4, after the user's photographs: a moulded case breaker of 1 - 3 poles, `t` the side its handle lies to when on (toward the panel's middle): black cases with eased edges, the handle in its slot
 *  between two ribs, its amperes in white on its end, the poles' handles tied by a bar */
function breaker(w: World, K: Kit, z: number, y: number, d: number, wide: number, t: 1 | -1, poles: number, pitch: number, amp: number, label: string, id: string, on: boolean) {
  const hb = pitch / 2 - i(0.02), zc = z + t * wide * 0.22, ys = Array.from({ length: poles }, (_, k) => ((poles - 1) / 2 - k) * pitch), sl = i(0.62), sh = Math.min(i(0.2), hb * 0.5), a = i(0.16), l = i(0.62), c = Math.cos(Math.PI / 6), s = 0.5;
  for (const q of ys) {
    K.prism([0, y + q, d], [0, 0, 1], UP, [1, 0, 0], [[0, -hb], [i(0.3), -hb], [i(0.38), -hb + i(0.07)], [i(0.38), hb - i(0.07)], [i(0.3), hb], [0, hb]], z - wide / 2, z + wide / 2, 'breaker', 'a circuit breaker, its case', 'breaker');
    for (const e of [-1, 1]) K.box(zc - sl, y + q + (e < 0 ? -sh - i(0.09) : sh), d + i(0.38), zc + sl, y + q + (e < 0 ? -sh : sh + i(0.09)), d + i(0.5), 'breaker', "a rib beside its handle's slot", 'breaker');
    K.box(z - t * wide * 0.42, y + q - hb * 0.5, d + i(0.38), z - t * wide * 0.2, y + q + hb * 0.5, d + i(0.45), 'conduit_paint', "the maker's label", 'breaker');
  }
  handle(w, K, zc, y, d + i(0.4), H => {
    const sec = (r0: number, r1: number, b: number): [number, number][] => [[r0 * c + b * s, r0 * s - b * c], [r1 * c + b * s, r1 * s - b * c], [r1 * c - b * s, r1 * s + b * c], [r0 * c - b * s, r0 * s + b * c]], hh = sh - i(0.03);
    for (const q of ys) { H.prism([0, q, 0], [0, 0, 1], [t, 0, 0], UP, [[0, -a], ...sec(0, l, a).slice(1, 3), [0, a]], -hh, hh, 'breaker', "a breaker's handle", 'toggle');
      const n = H.dir(t * s, 0, c); text(new Kit(H.w, { o: H.at(t * s * l, q, c * l), z: cross(UP, n), y: UP, d: n }, H.src, H.tag), String(amp), 0, -i(0.085), i(0.17), i(0.27), 0); }
    for (let k = 0; k + 1 < ys.length; k++) H.prism(O, [0, 0, 1], [t, 0, 0], UP, sec(i(0.3), l - i(0.03), a * 0.75), ys[k + 1] + hh, ys[k] - hh, 'breaker', 'the bar that ties the handles', 'toggle');
  }, [0, t, 0], 1 / 6, label, id, 'breaker', on);
}
/** the main of a panelboard: a wide black case, a raised frame about its handle */
function mainBreaker(w: World, K: Kit, y: number, d: number, amp: number, label: string, id: string) {
  const hw = i(4.4), hh = i(1.65), D = i(0.45), c = Math.cos(Math.PI / 6), s = 0.5, a = i(0.36), l = i(1.05);
  K.prism([0, y, d], [0, 0, 1], UP, [1, 0, 0], [[0, -hh], [D - i(0.1), -hh], [D, -hh + i(0.1)], [D, hh - i(0.1)], [D - i(0.1), hh], [0, hh]], -hw, hw, 'breaker', 'the main, its case', 'breaker');
  for (const [z0, y0, z1, y1] of [[-1.9, 1.05, 1.9, 1.3], [-1.9, -1.3, 1.9, -1.05], [-1.9, -1.05, -1.65, 1.05], [1.65, -1.05, 1.9, 1.05]]) K.box(i(z0), y + i(y0), d + D, i(z1), y + i(y1), d + D + i(0.16), 'breaker', "the main's frame about its handle", 'breaker');
  K.box(i(2.3), y - i(0.8), d + D, i(4), y + i(0.8), d + D + i(0.07), 'conduit_paint', "the maker's label", 'breaker'); for (const e of [-1, 1]) K.slotted([-i(4), y + e * i(1.25), d + D], 1, i(0.3), 'satin_chrome', 'its screw', 'breaker'); K.turn([-i(2.7), y - i(0.8), d + D], 'd', [[0, i(0.2)], [i(0.1), i(0.18)]], 'fa_red', 'its trip button', 'breaker');
  handle(w, K, 0, y, d + D + i(0.03), H => { H.prism(O, [0, 0, 1], [1, 0, 0], UP, [[0, -a], [l * c + a * s, l * s - a * c], [l * c - a * s, l * s + a * c], [0, a]], -i(0.5), i(0.5), 'breaker', "the main's handle", 'toggle'); const n = H.dir(s, 0, c); text(new Kit(H.w, { o: H.at(s * l, 0, c * l), z: cross(UP, n), y: UP, d: n }, H.src, H.tag), String(amp), 0, -i(0.13), i(0.26), i(0.6), 0); }, [0, 1, 0], 1 / 6, label, id, 'breaker', true);
}
export const feed = (w: World, to: string, from: string) => { w.feeds.push({ to, from }); };

/** a run of straight pieces mitred where they meet: a round one (a flexible conduit) or, with `box` its half width and height, a wireway */
export function mitred(w: World, pts: V3[], r: number, mat: string, src: string, tag: string, box?: [number, number], side0?: V3) {
  const T = pts.slice(1).map((q, k) => unit(sub(q, pts[k]))), G = 10; let A: V3 = side0 ?? cross(Math.abs(T[0][1]) > 0.9 ? [1, 0, 0] : UP, T[0]); A = unit(add(A, T[0], -dot(A, T[0])));
  for (let k = 0; k + 1 < pts.length; k++) {
    const t = T[k]; if (box && Math.abs(t[1]) < 0.99) A = unit(cross(UP, t)); else A = unit(add(A, t, -dot(A, t))); const B = cross(t, A), L = len(sub(pts[k + 1], pts[k])), hh = box ? box : [r, r], R = Math.hypot(...(box ?? [r, 0]));
    const m0 = k ? unit(add(T[k - 1], t)) : null, m1 = k + 2 < pts.length ? unit(add(t, T[k + 1])) : null, ex = (m: V3 | null) => { if (!m) return 0; const c = Math.abs(dot(m, t)); return R * Math.sqrt(Math.max(0, 1 - c * c)) / c * 1.01; }, e0 = ex(m0), e1 = ex(m1), c = add(pts[k], t, (L + e1 - e0) / 2), cuts: Plane[] = [];
    if (!box) for (let j = 0; j < G; j++) { const a = 2 * Math.PI * j / G; if (Math.abs(Math.cos(a)) > 1 - 1e-9 || Math.abs(Math.sin(a)) > 1 - 1e-9) continue; cuts.push([Math.cos(a), Math.sin(a), 0, r]); }
    for (const [m, p, s] of [[m0, pts[k], -1], [m1, pts[k + 1], 1]] as [V3 | null, V3, number][]) if (m && Math.abs(dot(m, t)) < 1 - 1e-9) { const n: V3 = [m[0] * s, m[1] * s, m[2] * s]; cuts.push([dot(n, A), dot(n, B), dot(n, t), dot(n, sub(p, c))]); }
    w.solid({ c, h: [hh[0], hh[1], (L + e0 + e1) / 2], axes: [A, B, t], cuts, mat, src, tag, collide: false, texel: 1 / 16 });
  }
}

interface Unit { unit: string; nameplate: string; equipment: string; hp: number | string; switch: string; note: string; /** its switch's fuses (A), E-A-104 rev 1; its service there; what the plate calls it */ fuse?: number; service?: string; says?: string }
interface Mcc { bus: string; sketch: [string, number][][]; units: Unit[]; panel: [number, number, string][] }
export interface Stand { /** the way out of the motor's box, where that is no axis */ into?: number[]; /** the sheet, where it is not B6's */ src?: string; unit: string; at: number[]; /** v2.19.13: the way its plate looks: to where one can stand */ face?: number[]; jbox: number; side: number[]; flex: number[][] | null; nipple?: number[][]; size: string; feeder: string }
interface Spot { at: number[]; out: number[]; foot: number | null }

export function buildElec(w: World): string {
  const errors: string[] = [];
  for (const m of P.mcc) mcc(w, m as never); P.tcp.forEach((t, k) => tcp(w, t as never, k)); for (const q of P.ways) wireway(w, q as never);
  for (const s of P.stands as unknown as Stand[]) stand(w, s); for (const f of P.filters) filter(w, f as never); closet(w); for (const r of P.rooms) room(w, r as never);
  for (const r of P.receptacles as unknown as (Spot & { n: string; circuit: string })[]) { const K = front(w, at(r.at), r.out as V3, `E-A-2 rev 1: a duplex receptacle, ${r.n}, circuit ${r.circuit}`, 'receptacle'); K.box(-i(1.4), -i(2.3), 0, i(1.4), i(2.3), i(1.7), 'conduit_paint', 'its box, on the surface', 'box'); duplex(K, 0, 0, i(1.7)); }
  for (const s of P.sumps) sump(w, s as never);
  bank(w);
  // v2.19.14: E-P-43 rev 7: "PULL BOX" on PATH's feeder and its three long conduits, by column 1109
  { const [x0, y0, z0, x1, y1, z1] = P.pathbox, c = [(x0 + x1) / 2, (z0 + z1) / 2], hx = (x1 - x0) / 2, hz = (z1 - z0) / 2, B = new Kit(w, { o: [c[0], yOf(y0), c[1]], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, "E-P-43 rev 7: the pull box of PATH's feeder F-SNA-1 and its conduits, by column 1109 (its size and height ASSUMED)", 'elec:b6:pullbox'), T = i(0.1); B.collide = true;
    B.box(-hx, T, -hz, hx, y1 - y0, hz, 'panel_grey', 'its body', 'body'); B.collide = false; B.box(-hx + i(0.2), 0, -hz + i(0.2), hx - i(0.2), T, hz - i(0.2), 'panel_grey', 'its cover', 'cover'); for (const a of [-1, 0, 1]) for (const b of [-1, 1]) B.turn([b * (hx - i(1)), 0, a * (hz - i(1.2))], 'y', [[-i(0.1), i(0.28)], [0, i(0.28)]], 'satin_chrome', "its cover's screw", 'cover'); }
  // v2.19.13 (E-A-89, E-A-72 rev 1: F-SPAR-1 and F-SPAL-3 "2 sets of 3-500 MCM & 1#2 grd in 2-3 1/2" C."): laid as one (size 2x3.5), drawn as the two conduits side by side, 5" apart, mitred at each bend
  const twins = (r: { name: string; size: string; pts: number[][]; bend?: number; bank?: number }) => { if (r.size !== '2x3.5') return [r]; const T = r.pts.slice(1).map((q, k) => unit(sub(q as V3, r.pts[k] as V3))); let n: V3 = Math.abs(T[0][0]) > 0.9 ? [0, 0, 1] : [1, 0, 0]; const off: V3[] = [n];
    for (let k = 1; k < T.length; k++) { const a = T[k - 1], b = T[k], m: V3 = Math.abs(dot(n, b)) > 0.9 ? (dot(n, b) > 0 ? [-a[0], -a[1], -a[2]] : a) : n; off.push(m === n ? n : [n[0] + m[0], n[1] + m[1], n[2] + m[2]]); n = m; } off.push(n);
    return [1, -1].map(s => ({ ...r, name: `${r.name}${s < 0 ? ' 2nd set' : ''}`, size: '3.5', pts: r.pts.map((p, k) => p.map((v, z) => v + s * i(2.5) * off[k][z])) })); };
  for (const r of (P.runs as unknown as { name: string; size: string; pts: number[][]; bend?: number; bank?: number }[]).flatMap(twins)) {
    const pts = r.pts.map(at), T = pts.slice(1).map((q, k) => unit(sub(q, pts[k]))), d = i(OD[r.size]); pts[0] = add(pts[0], T[0], i(0.5)); const L = T.map((_, k) => len(sub(pts[k + 1], pts[k])));
    const rr = bendsOf(L, d, +r.size > 2 ? 4.5 : 6), src = (r as { path?: number }).path ? `E-P-39 rev 10, E-P-43 rev 7: ${r.name.replace(/^LP /, 'LP-MES5-1, the filter of ')}, ${r.size}" rigid conduit` : `E-A-3 rev 1: ${r.name.replace(/^LP /, 'the filter of ')}, ${r.size}" rigid conduit (its size ASSUMED by the load)`;
    try { mitred(w, [add(pts[0], T[0], -i(0.5)), pts[0]], d * 0.518, 'conduit_paint', `${src}: its locknut and bushing`, 'elec:b6:conduit:hub'); pipeRun(w, { src, tag: `elec:b6:conduit:${r.name.replace(/ /g, '_')}`, size: +r.size, ins: 0, mat: 'conduit_paint', pts, ...(r.bend ? { r: r.bend / d } : { rs: rr }), what: 'rigid steel conduit', hang: r.bank ? undefined : 10, clip: !r.bank, close: !!r.bank }); } catch (e) { errors.push(`${r.name}: ${(e as Error).message}`); }
  }
  // v2.19.7 (the user: "No lights have conduits or any evidence of supplied power to them, nor do most receptacles"): from light to light and home to closet C (tools/plans/b6_lightpower.py)
  const pull = LP.p as unknown as { at: number[]; out: number[] } | null; if (pull) { const K = front(w, at(pull.at), pull.out as V3, 'E-A-2 rev 1: the pull box P of LPC-1 and LPC-3 (its height and size ASSUMED)', 'pull_p'); K.box(-0.5, -0.5, 0.004, 0.5, 0.5, 0.33, 'panel_grey', 'its box', 'box'); K.box(-0.49, -0.49, 0.33, 0.49, 0.49, 0.34, 'panel_grey', 'its cover', 'cover'); for (const s of [-1, 1]) for (const e of [-1, 1]) K.slotted([s * 0.43, e * 0.43, 0.34], 1, i(0.4), 'satin_chrome', "its cover's screw", 'cover'); }
  // v2.19.13 (the user: the lighting conduits "along the underside of the floor slab above the fixture, and hit a junction box in or near the fixture which has a separate connection to the light"): the boxes, 4" square, on the slab
  for (const b of (LP as unknown as { boxes?: number[][] }).boxes ?? []) { const c = at(b), K = new Kit(w, { o: c, z: [1, 0, 0], y: [0, 1, 0], d: [0, 0, 1] }, "a light's junction box on the conduits' plane over it, right under the beams (the user; its place ASSUMED)", 'elec:b6:jbox'), h = i(2); K.box(-h, -i(0.86), -h, h, (b[3] ?? b[1] + 0.13) - b[1] - 0.002, h, 'conduit_paint', 'its box, 4" square', 'box'); K.box(-h, -i(0.94), -h, h, -i(0.86), h, 'galv_deck', 'its cover', 'cover'); for (const s of [-1, 1]) K.turn([s * i(1.5), 0, s * i(1.5)], 'y', [[-i(1.02), i(0.17)], [-i(0.94), i(0.17)]], 'satin_chrome', "its cover's screw", 'cover'); }
  for (const r of LP.runs as unknown as { name: string; size: string; pts: number[][]; fa?: number; own?: string; drop?: number }[]) {
    const tag = r.fa ? 'fa:b6:wire' : 'elec:b6:wire', src = `${r.own && PATHS(r.own) ? 'E-P-43 rev 7' : r.fa ? 'E-A-2 rev 1, E-A-98, E-A-130' : 'E-A-2 rev 1, E-A-3 rev 1 ("run exposed")'}: ${r.name}, ${r.size}" rigid conduit (its way ASSUMED)`;
    conduitRun(w, r, src, `${tag}:${r.name.replace(/[^\w-]+/g, '_')}`, tag, { hang: r.own || r.drop ? undefined : 10, clip: !r.own }, errors);
  }
  if (errors.length) throw new Error(errors.join('\n'));
  return `${P.mcc.length} motor control centers, ${P.tcp.length} temperature control panels, 3 panelboards, ${P.stands.length} motors' lock-out stations, ${P.runs.length} conduits, ${w.doors.filter(d => d.plant && d.plant.kind !== 'valve').length} switches and breakers`;
}
/** each bend's own radius in outside diameters: `most`, or what its two legs leave room for */
const bendsOf = (L: number[], d: number, most: number) => L.slice(1).map((v, k) => { const room = (l: number, end: boolean) => (l - 0.03) / d / (end ? 1 : 2); return Math.max(1, Math.min(most, room(L[k], k === 0), room(v, k + 2 === L.length))); });
/** a conduit with its locknut and bushing at the first end; every corner a bend (v2.19.14, the user: "im also really tired of seeing the cubes at 90deg square turns in conduits. ALL conduits are bends not sharp corners") */
export function conduitRun(w: World, r: { name: string; size: string; pts: number[][]; tight?: number }, src: string, tag: string, short: string, o: { hang?: number; clip?: boolean; collide?: boolean; tight?: boolean; /** cast in: no locknut at its beginning */ bare?: boolean }, errors: string[]) {
  const pts = r.pts.map(at), n = pts.length, T = pts.slice(1).map((q, k) => unit(sub(q, pts[k]))), d = i(OD[r.size]), a = pts[0]; pts[0] = add(a, T[0], i(0.5)); const L = T.map((_, k) => len(sub(pts[k + 1], pts[k])));
  try {
    if (!o.bare && !(/^the (light of|casing's light)/.test(r.name) && T[0][1] > 0.9)) /* (v2.19.14: up through the roof's sheet from the light's box right under it: nothing of it is seen) */ mitred(w, [a, pts[0]], d * 0.6, 'conduit_paint', `${src}: its locknut and bushing`, `${short}:hub`);
    pipeRun(w, { src, tag, size: +r.size, ins: 0, mat: 'conduit_paint', pts, rs: bendsOf(L, d, o.tight || r.tight ? 1.2 : 4.3 /* 4 1/2" for 3/4" conduit */), what: 'rigid steel conduit', hang: o.hang, clip: o.clip ?? true, collide: o.collide });
  } catch (e) { errors.push(`${r.name}: ${(e as Error).message}`); }
}
/** v2.20.6 (the user: "outlets, switches, etc are all big things"): a sheet metal or bakelite plate with round corners r, its edge eased: z, y its middle, d the face it lies on */
const roundRect = (z: number, y: number, a: number, b: number, r: number): P2[] => ([[1, 1], [-1, 1], [-1, -1], [1, -1]] as P2[]).flatMap(([s, t], q) => [0, 1, 2, 3].map((k): P2 => { const u = Math.PI / 2 * (q + k / 3); return [z + s * (a - r) + r * Math.cos(u), y + t * (b - r) + r * Math.sin(u)]; }));
export const facePlate = (K: Kit, z: number, y: number, a: number, b: number, d: number, mat: string, what: string, tag: string, t = i(0.1), r = i(0.22)) => { K.prism(O, [1, 0, 0], UP, [0, 0, 1], roundRect(z, y, a, b, r), d, d + t * 0.6, mat, what, tag); K.prism(O, [1, 0, 0], UP, [0, 0, 1], roundRect(z, y, a - t * 0.45, b - t * 0.45, r * 0.85), d + t * 0.6, d + t, mat, what, tag); return d + t; };
/** a duplex receptacle, 15 A, 125 V, with its ground (NEMA 5-15): on its plate two faces, round but for a flat top and foot, in each the long slot, the short one and the ground's hole; the screw between them */
export function duplex(K: Kit, z: number, y: number, d: number, one = false /* a single receptacle: one face in the plate's middle */) {
  const f = facePlate(K, z, y, i(1.02), i(1.95), d, 'satin_chrome', "an outlet's plate", 'outlet'), R = 0.67, H = 0.54, c = Math.acos(H / R), out: P2[] = [];
  for (const g of [1, -1]) for (let k = 0; k <= 7; k++) { const a = (g > 0 ? 0 : Math.PI) + c + (Math.PI - 2 * c) * k / 7 - Math.PI / 2; out.push([R * Math.cos(a), R * Math.sin(a)]); }   // (the two round sides)
  for (const s of one ? [0] : [-1, 1]) { const m = y + s * i(0.77), P = (k: number, a: number, b: number): P2 => [z + i(a) * k, m + i(b) * k];
    K.prism(O, [1, 0, 0], UP, [0, 0, 1], out.map(([a, b]) => P(1, a, b)), f, f + i(0.07), 'enamel', 'an outlet', 'outlet'); K.prism(O, [1, 0, 0], UP, [0, 0, 1], out.map(([a, b]) => P(0.955, a, b)), f + i(0.07), f + i(0.1), 'enamel', 'an outlet', 'outlet');
    const e0 = f + i(0.1), e1 = f + i(0.125); K.box(z - i(0.285), m - i(0.02), e0, z - i(0.215), m + i(0.32), e1, 'breaker', "an outlet's slot, the neutral's", 'outlet'); K.box(z + i(0.22), m + i(0.01), e0, z + i(0.28), m + i(0.29), e1, 'breaker', "an outlet's slot", 'outlet');
    K.prism(O, [1, 0, 0], UP, [0, 0, 1], [[-0.095, -0.35], [0.095, -0.35], ...Array.from({ length: 7 }, (_, k): P2 => [0.095 * Math.cos(Math.PI * k / 6), -0.26 + 0.095 * Math.sin(Math.PI * k / 6)])].map(([a, b]) => P(1, a, b)), e0, e1, 'breaker', "an outlet's ground", 'outlet'); }
  for (const e of one ? [-1.19, 1.19] : [0]) K.slotted([z, y + i(e), f], 1, i(0.27), 'satin_chrome', "its plate's screw", 'outlet');
}

function mcc(w: World, m: { id: string; name: string; x: number[]; z: number[]; face: string }) {
  const D = (S.mcc as unknown as Record<string, Mcc>)[m.name], d = FACE[m.face], own = PATHS(m.name), ew = m.face === 'W' || m.face === 'E', W = ew ? m.z[1] - m.z[0] : m.x[1] - m.x[0], dep = ew ? m.x[1] - m.x[0] : m.z[1] - m.z[0], base = 0.33, amps = `${parseInt(D.bus)} A`, foot = 13, yb = base + i(90 - 7) /* (18" pull box, 7" bus, 5'-10" of units, 4 2/3" filler, 8 1/3" foot: M-JK-42 rev 8; M-A-150's sketches are drawn to the same) */, K = front(w, ew ? [m.face === 'W' ? m.x[0] : m.x[1], yOf(242), (m.z[0] + m.z[1]) / 2] : [(m.x[0] + m.x[1]) / 2, yOf(242), m.face === 'N' ? m.z[0] : m.z[1]], d, own ? `motor control center ${m.name}, PATH's (M-JK-42 rev 8, E-P-39 rev 10: ${D.bus}, four sections of 20" like the tower's, 9'-0" with an 18" pull box; its depth and form ASSUMED)` : `motor control centre ${m.name} (M-A-150 rev 3: ${D.bus}, seven sections, 9'-0" with an 18" pull box; its form ASSUMED)`, `mcc:${m.name}`), id = (u: string) => `${m.name}-${u}`;
  const E = i(1), sw = W / D.sketch.length, main = id('MAIN'), brk = /BREAKER/.test(D.bus), hasMain = true /* (v2.19.14, the user: "BOTH showed a disconnect ON the MCC", and the subgrade's) */, lp = id('LP'); K.collide = true;
  K.box(-W / 2, 0, -dep, W / 2, base, -E, 'equip_blue', 'its 4" pad, painted (ASSUMED)', 'pad'); K.box(-W / 2, base, -dep, W / 2, base + 9, -E, 'panel_grey', 'its body', 'body'); K.collide = false;
  const src: Record<string, string> = {}; if (hasMain) feed(w, main, own ? 'F-SNA-1' : m.id === 'MCC-S' ? 'F-SPAL-3' : 'F-SPAR-1'); const LPN = m.name.replace('MCC-', 'LP-').replace('-S5', 'S5'), bus = hasMain ? main : id('BUS'); if (!hasMain) feed(w, bus, own ? 'F-SNA-1' : 'F-SPAR-1'); for (const z of own ? [0] : [-W / 4, W / 4]) w.sounders.push({ kind: 'hum', of: bus, at: K.at(z, base + 4.6, -i(4)) });   // (v2.19.13: its coils and its transformer, while its bus is live)
  const plate = (z: number, y: number, a: string, b: string, room: number) => { { const e = -W / 2 + sw * Math.floor((z + W / 2) / sw), l = Math.max(z - room / 2 - i(0.2), e + i(1.45)), r = Math.min(z + room / 2 + i(0.2), e + sw - i(1.35)); z = (l + r) / 2; room = r - l - i(0.4); } /* (between its door's hinges and latches) */ K.box(z - room / 2 - i(0.2), y - i(0.62), 0, z + room / 2 + i(0.2), y + i(0.62), i(0.05), ON, 'its nameplate', 'plate'); text(K, a, z, b ? y + i(0.08) : y - i(0.2), i(0.4), room, i(0.05)); if (b) text(K, b, z, y - i(0.48), i(0.36), room, i(0.05)); };
  D.sketch.forEach((sec, k) => {
    const z0 = -W / 2 + k * sw, z1 = z0 + sw, g = i(0.1), all = sec.reduce((a, u) => a + u[1], 0); let y = yb;
    // (v2.18.4: its covers' screws; louvres over the bus; the sign on every third section)
    for (const [a, b] of [[g, i(foot - 0.2)], [yb - base + g, i(90) - g], [i(90) + g, 9 - g]]) for (const e of [z0 + i(0.9), z1 - i(0.9)]) for (const q of [a + i(0.8), b - i(0.8)]) K.slotted([e, base + q, 0], 1, i(0.42), 'satin_chrome', "a cover's screw", 'screw');
    if (k % 3 === 0) { const y = (yb + base + i(90)) / 2, c = (z0 + z1) / 2, P = raised(K, i(0.07)); K.box(c - i(3.6), y - i(2.2), 0, c + i(3.6), y + i(2.2), i(0.07), 'enamel', 'a danger sign', 'sign'); K.box(c - i(3.2), y + i(0.35), i(0.07), c + i(3.2), y + i(1.85), i(0.13), 'fa_red', 'a danger sign', 'sign'); text(P, 'DANGER', c, y + i(0.65), i(0.9), i(5.6), i(0.06)); text(P, '480 VOLTS', c, y - i(0.75), i(0.75), i(6), 0, ON); text(P, 'KEEP OUT', c, y - i(1.75), i(0.6), i(6), 0, ON); }
    else for (let j = 0; j < 4; j++) K.box((z0 + z1) / 2 - i(5), yb + i(1.2) + j * i(1), 0, (z0 + z1) / 2 + i(5), yb + i(1.6) + j * i(1), i(0.14), 'equip_paint', 'its louvres', 'louvre');
    K.box(z0 + g, base + i(90) + g, -E, z1 - g, base + 9 - g, 0, 'equip_paint', "its pull box's cover", 'cover'); for (const [a, b] of [[g, i(8.33) - g], [i(8.33) + g, i(foot - 0.2)]]) K.box(z0 + g, base + a, -E, z1 - g, base + b, 0, 'equip_paint', "its foot's or its filler's cover", 'cover'); K.box(z0 + g, yb + g, -E, z1 - g, base + i(90) - g, 0, 'equip_paint', "its bus's cover", 'cover');
    for (const [name, n] of sec) {
      const h = i(70) * n / all, y1 = y, y0 = y - h, u = D.units.find(q => q.unit === name)!, mid = (z0 + z1) / 2, who = u.equipment || (/SPARE|BLANK/.test(u.nameplate) ? u.nameplate : ''), yc = (y0 + y1) / 2; y = y0;
      K.box(z0 + g, y0 + g, -E, z1 - g, y1 - g, 0, 'equip_paint', `${name}, ${u.nameplate}${u.equipment ? ` (${u.equipment})` : ''}: its door`, 'door'); const hz = z1 - i(2.75), room = i(9);
      // (v2.18.4: its hinges and its two latches, a quarter turn each)
      for (const e of [-1, 1]) { const q = e < 0 ? y0 + i(1.9) : y1 - i(1.9); K.turn([z0 + i(0.45), q, i(0.25)], 'y', [[-i(0.8), i(0.17)], [i(0.8), i(0.17)]], 'satin_chrome', "its door's hinge, its pin", 'hinge'); K.box(z0 + i(0.45), q - i(0.75), 0, z0 + i(1.3), q + i(0.75), i(0.06), 'equip_paint', "its door's hinge, a leaf", 'hinge'); K.turn([z1 - i(0.8), q, 0], 'd', [[0, i(0.42)], [i(0.1), i(0.42)]], 'satin_chrome', "its door's latch", 'latch'); K.slotted([z1 - i(0.8), q, i(0.1)], 1, i(0.5), 'satin_chrome', "its door's latch", 'latch'); }
      if (name === '1A') { plate(mid - i(1), y1 - i(2), 'INCOMING SERVICE', '3 PH - 3 W - 480 V', room); { K.box(mid - i(6), yc - i(3.6), 0, Math.min(mid + i(3), hz - i(1.9)), yc + i(2.6), i(0.12), 'breaker', brk ? 'the main breaker, its face' : 'the main disconnect switch, its face', 'plate'); K.box(mid - i(5.4), yc - i(0.2), i(0.12), mid - i(1.6), yc + i(2), i(0.16), 'conduit_paint', "the maker's label", 'plate'); text(K, amps, mid - i(3.5), yc - i(1.6), i(0.8), i(4), i(0.12)); switchPlate(w, K, hz, yc - i(1.8), 4.2, `the main ${brk ? 'breaker' : 'disconnect switch'} of ${m.name}, ${amps}`, main, true); } continue; }
      if (name === '1B') { plate(mid - i(1), y1 - i(2), 'M.C.C. PANEL', 'DISCONNECT SWITCH', room); switchPlate(w, K, hz, yc - i(1), 3, `the M.C.C. panel's disconnect switch of ${m.name}, 20 A fuses`, lp, true); feed(w, lp, bus); continue; }
      if (name === '1C') { const pp = Math.min(i(1.4), (h - i(4.6)) / 6); plate(mid, y1 - i(1.6), `M.C.C. PANEL ${LPN}`, '', room); K.box(mid - i(4.4), y1 - i(3.6) - 5.62 * pp, 0, mid + i(4.4), y1 - i(3.6) + 0.62 * pp, i(0.06), 'panel_grey', 'its dead front', 'plate'); for (const [c, amp, load] of D.panel) { const col = c % 2 ? -1 : 1, row = Math.floor((c - 1) / 2), cid = `${m.name}-LP-${c}`, spare = load === 'SPARE'; breaker(w, K, mid + col * i(2.1), y1 - i(3.6) - row * pp, i(0.06), i(2.9), col < 0 ? 1 : -1, 1, pp, amp, `${LPN} ${c}, ${amp} A: ${load.toLowerCase().replace(/(vs|tcp)/g, q => q.toUpperCase()).replace(/-s(?=\d)/g, '-S').replace(/-sl/g, '-SL')}`, cid, !spare); feed(w, cid, lp); if (/FILTER/.test(load)) src[load.replace(' FILTER', '')] = cid; } continue; }
      if (name === '1D') { plate(mid, y1 - i(2), 'M.C.C. PANEL TRANSFORMER', '3 PH - 480-120/208 V', i(12)); for (let j = 0; j < 7; j++) K.box(mid - i(5), y0 + i(3) + j * i(1), 0, mid + i(5), y0 + i(3.4) + j * i(1), i(0.12), 'panel_grey', 'its louvres', 'louvre'); continue; }
      if (u.nameplate === 'BLANK') continue;
      plate(mid - i(1.5), y1 - i(1.6), who ? `${name}  ${u.says ?? who}` : name, u.service ?? '', room); switchPlate(w, K, hz, yc + i(0.4), Math.min(3, h * 12 * 0.3), u.nameplate === 'SPARE' ? `${m.name} ${name}, spare` : `${m.name} ${name}, ${u.says ?? u.equipment}${u.hp ? ` (${u.hp} hp${u.fuse ? `, ${u.fuse} A fuses` : ''})` : ''}`, id(name), u.nameplate !== 'SPARE'); feed(w, id(name), bus);
      const by = Math.max(y0 + i(2.2), yc - i(1.6)), Q = raised(K, i(0.07));
      if (u.switch === 'MO' || u.switch === 'HOA') { K.box(mid - i(6.3), by - i(1.1), 0, mid + i(0.3), by + i(1.45), i(0.07), 'breaker', "its push buttons' plate, black", 'plate'); for (const [t, z] of (u.switch === 'MO' ? [['START', -5], ['STOP', -2.9], ['RUN', -0.8]] : [['HAND OFF AUTO', -4]]) as [string, number][]) text(K, t, mid + i(z), by + i(1.02), i(0.26), i(u.switch === 'MO' ? 1.5 : 3.6), i(0.07)); }
      if (u.nameplate !== 'SPARE' && h > i(12)) { K.box(z0 + i(2.2), y0 + i(1.3), 0, z0 + i(5.4), y0 + i(3.1), i(0.07), 'gauge_face', "a card, its overload relay's sizes", 'card'); for (let q = 0; q < 4; q++) K.box(z0 + i(2.4), y0 + i(1.55 + q * 0.4), i(0.07), z0 + i(5.2 - (q * 7 % 3) * 0.5), y0 + i(1.61 + q * 0.4), i(0.13), ON, 'a line on the card', 'card'); }
      if (h > i(20)) for (let q = 0; q < 5; q++) K.box(mid - i(4), y0 + i(4.2 + q * 0.9), 0, mid + i(4), y0 + i(4.6 + q * 0.9), i(0.14), 'equip_paint', "its door's louvres", 'louvre');
      if (u.switch === 'MO') { const c = `${id(name)}-STOP`; CTRL.set(id(name), c); feed(w, c, id(name)); feed(w, `RUN-${u.equipment}`, c); button(w, Q, mid - i(5), by, 'band_green', 'its START button', `START, ${u.equipment}`, `${id(name)}-START`, 'start', false); button(w, Q, mid - i(2.9), by, 'fa_red', 'its STOP button', `STOP, ${u.equipment}`, c, 'stop', true); pilot(Q, mid - i(0.8), by, 0, i(0.42), `RUN-${u.equipment}`); }
      if (u.switch === 'HOA') { const c = `${id(name)}-HOA`; CTRL.set(id(name), c); feed(w, c, id(name)); Q.turn([mid - i(4), by, 0], 'd', [[0, i(0.9)], [i(0.15), i(0.9)]], 'satin_chrome', 'its HAND-OFF-AUTO selector', 'button');
        handle(w, Q, mid - i(4), by, i(0.15), H => { selector(H, 0.6, ON, 'its selector, at AUTO', 'button'); }, 'd', 0.125, `the selector of ${u.nameplate || u.equipment} (AUTO, OFF)`, c, 'switch', true); }
    }
  });
  FILTER_FROM.set(m.name, src);
  // v2.18.4 (the user's photograph of such a room: "i'm pretty sure the MCCs have lights too"): two fluorescent lamps along its pull box, under a hood, on the circuit of the sheet's "TCP LIGHTING" (that these hang on it too: ASSUMED)
  for (const s of own ? [0] : [-1, 1]) { const z = s * i(25), y = base + i(97), lit = `${K.src}: a lamp over its front (after a photograph; ASSUMED)`; K.box(z - i(24.1), y - i(1.6), 0, z + i(24.1), y + i(1.6), i(2.2), 'enamel', "a lamp's channel", 'channel'); K.box(z - i(24.1), y + i(1.6), 0, z + i(24.1), y + i(1.7), i(5.4), 'enamel', "a lamp's hood", 'channel'); K.box(z - i(24.1), y + i(0.7), i(5.3), z + i(24.1), y + i(1.6), i(5.4), 'enamel', "a lamp's hood, its lip", 'channel'); strip(w, K, z, y, i(3.4), i(22.6), id(own ? 'LP-2' : 'LP-8'), lit, [0.75, -0.65]); }
}
const FILTER_FROM = new Map<string, Record<string, string>>();

/** what a temperature panel's gauges show of a unit, by the room it has: the air it supplies, its coil's supply, the fan's pressure (WTCPlant reads them off the plant) */
const reads = (u: string): [string, string][] => [['temp', 'TEMP'], ...(/^ACS/.test(u) ? [['chw', 'CHW']] : /^VS/.test(u) ? [['stm', 'STEAM']] : []) as [string, string][], ['air', 'AIR']];
/** a pressure or temperature gauge on a face at depth d: its case, dial, nine strokes, and the pointer that moves (World.needles), built at the middle of its scale */
function dial(w: World, K: Kit, z: number, y: number, d: number, r: number, unit: string, what: string) {
  K.turn([z, y, d], 'd', [[0, r * 1.14], [i(0.38), r * 1.14], [i(0.46), r * 1.06]], ON, "a gauge's case", 'gauge'); K.turn([z, y, d + i(0.46)], 'd', [[0, r], [i(0.05), r]], 'gauge_face', "a gauge's dial", 'gauge'); const f = d + i(0.51);
  for (let k = 0; k < 9; k++) { const a = (k / 8 - 0.5) * Math.PI * 1.5, s = Math.sin(a), c = Math.cos(a), hw = r * (k % 4 ? 0.022 : 0.035), r0 = r * (k % 4 ? 0.8 : 0.7), r1 = r * 0.92, p = (q: number, l: number): [number, number] => [q * c + l * s, l * c - q * s]; K.prism([z, y, f], [1, 0, 0], UP, [0, 0, 1], [p(-hw, r0), p(hw, r0), p(hw, r1), p(-hw, r1)], 0, i(0.045), ON, "its scale's strokes", 'gauge'); }
  const from = w.solids.length; K.prism([z, y, f + i(0.09)], [1, 0, 0], UP, [0, 0, 1], [[-r * 0.055, -r * 0.24], [r * 0.055, -r * 0.24], [r * 0.012, r * 0.84], [-r * 0.012, r * 0.84]], 0, i(0.035), what === 'temp' ? 'fa_red' : ON, "a gauge's pointer", 'needle'); K.turn([z, y, f + i(0.13)], 'd', [[0, r * 0.12], [i(0.06), r * 0.1]], ON, "its pointer's hub", 'needle');
  const parts = w.solids.slice(from); for (const q of parts) q.dynamic = true; w.needles.push({ unit, reads: what, parts, at: K.at(z, y, f), axis: K.f.d });
}

/** the diagram on a panel's door: the unit's duct with its filter, coils and fan in their order, a bulb in the air and its line to the controller, a valve on each coil's pipe (ASSUMED) */
function diagram(K: Kit, u: string, W: number, H: number) {
  const L = i(0.05), T = i(0.03), ink = (z0: number, y0: number, z1: number, y1: number) => K.box(Math.min(z0, z1) - L, Math.min(y0, y1) - L, 0, Math.max(z0, z1) + L, Math.max(y0, y1) + L, T, ON, 'a stroke of the control diagram', 'leaf'), hz = W / 2, top = H * 0.2, bot = -H * 0.1, R = reads(u), supply = R.length > 2, coils = !supply ? [] : R[1][0] === 'chw' ? ['H', 'C'] : ['H'];
  text(K, `${u}  CONTROL DIAGRAM`, 0, H / 2 - i(1.3), i(0.6), W - i(1), 0, ON); ink(-hz, top, hz, top); ink(-hz, bot, hz, bot); const mid = (top + bot) / 2, zs = (k: number) => -hz + W * k;
  if (supply) { for (const k of [0.13, 0.18]) ink(zs(k), bot + 3 * L, zs(k), top - 3 * L); text(K, 'F', zs(0.155), bot - i(0.9), i(0.5), i(1), 0, ON); }
  coils.forEach((c, k) => { const z = zs(0.34 + k * 0.17), w = i(0.55); for (const q of [-w, w]) ink(z + q, bot + 3 * L, z + q, top - 3 * L); for (let e = 1; e < 6; e++) ink(z - w + 3 * L, bot + (top - bot) * e / 6, z + w - 3 * L, bot + (top - bot) * e / 6); ink(z, bot - 3 * L, z, bot - H * 0.13); K.prism([z, bot - H * 0.13 - i(0.5), 0], [1, 0, 0], UP, [0, 0, 1], [[-i(0.4), -i(0.36)], [i(0.4), -i(0.36)], [0, i(0.3)]], 0, T, ON, 'a valve on the control diagram', 'leaf'); text(K, c, z, bot - H * 0.13 - i(1.75), i(0.5), i(1), 0, ON); });
  const zf = zs(0.72), r = Math.min((top - bot) * 0.36, i(1.6)); K.turn([zf, mid, 0], 'd', [[0, r], [T, r]], ON, 'the fan on the control diagram', 'leaf'); K.turn([zf, mid, T], 'd', [[0, r - i(0.12)], [i(0.02), r - i(0.12)]], 'gauge_face', 'the fan on the control diagram', 'leaf');
  const zt = zs(0.9), y1 = -H * 0.36; ink(zt, mid, zt, bot - 3 * L); ink(zt, bot - 5 * L, zt, y1); ink(zt - 3 * L, y1, zs(0.6), y1); K.box(zs(0.6) - i(1.3), y1 - i(0.45), 0, zs(0.6) - 3 * L, y1 + i(0.45), T, ON, 'the controller on the control diagram', 'leaf');
}
/** v2.18.2: a temperature control panel: gauges, a nameplate and a "fan runs" lamp for each unit on a fixed head, doors under it that open (the user: "the temp cabinets don't open"); within, on a
 *  steel back plate: each unit's receiver controllers and relays, their copper and black air tubing, the main air's header with its pressure regulator, gauge and cock (E shuts it: the controllers lose
 *  their air, the coils go to where their springs put them), the terminal strip.  No photograph or shop drawing of these is at hand: the whole of it ASSUMED after pneumatic panels of that time */
function tcp(w: World, t: { units: string[]; x: number[]; z: number[]; face: string }, k: number) {
  const d = FACE[t.face], ew = t.face === 'E' || t.face === 'W', W = ew ? t.z[1] - t.z[0] : t.x[1] - t.x[0], dep = ew ? t.x[1] - t.x[0] : t.z[1] - t.z[0], o: V3 = ew ? [t.face === 'E' ? t.x[1] : t.x[0], yOf(242), (t.z[0] + t.z[1]) / 2] : [(t.x[0] + t.x[1]) / 2, yOf(242), t.face === 'N' ? t.z[0] : t.z[1]];
  const K = front(w, o, d, `temperature control panel of ${t.units.join(', ')} (${PATHS(t.units[0]) ? 'M-J-35 rev 1, E-P-43 rev 7' : 'E-A-3 rev 1'}; its form ASSUMED)`, `tcp:${k + 1}`), H = 6.6, b = 0.33, E = i(1), T = i(0.14), n = Math.max(1, Math.round(W / 2.2)), dw = W / n, hw = W / 2, head = b + i(60), top = b + H, air = `TCP-${k + 1}-AIR`; K.collide = true;
  K.box(-hw, 0, -dep, hw, b, -E, 'equip_blue', 'its 4" pad, painted (ASSUMED)', 'pad');
  K.box(-hw, b, -dep, hw, top, -dep + T, 'equip_blue', 'its back', 'body'); for (const s of [-1, 1]) K.box(s < 0 ? -hw : hw - T, b, -dep + T, s < 0 ? -hw + T : hw, top, -E, 'equip_blue', 'its side', 'body'); for (const [y0, y1] of [[b, b + T], [top - T, top]]) K.box(-hw + T, y0, -dep + T, hw - T, y1, -E, 'equip_blue', y0 > b ? 'its top' : 'its bottom', 'body');
  K.box(-hw, head, -E, hw, top, 0, 'casing_cream', 'its head, with the gauges', 'body'); K.box(-hw, b, -E, hw, b + i(1), 0, 'equip_blue', 'its sill', 'body'); K.collide = false;
  // v2.18.4: the hood over its face with a lamp in it: M-A-150's circuit 8 of each control centre's lighting panel, "TCP LIGHTING"; its form after the user's photograph
  { const y1 = top + i(3.6), G = i(0.1), f0 = -i(3), f1 = i(7), hl = Math.min(i(22.6), hw - i(2.4)), A = 'equip_blue'; K.box(-hw, y1 - G, f0, hw, y1, f1, A, 'its hood', 'hood'); K.box(-hw, top, f1 - G, hw, y1 - G, f1, A, "its hood's front", 'hood'); K.box(-hw, top, f0, hw, y1 - G, f0 + G, A, "its hood's back", 'hood'); for (const s of [-1, 1]) K.box(s < 0 ? -hw : hw - G, top, f0 + G, s < 0 ? -hw + G : hw, y1 - G, f1 - G, A, "its hood's side", 'hood');
    K.box(-hl - i(1.2), y1 - i(1.1), i(1.9), hl + i(1.2), y1 - G, i(5.2), 'enamel', "its lamp's channel", 'hood'); strip(w, K, 0, y1 - i(2.1), i(3.5), hl, PATHS(t.units[0]) ? 'MCC-ME-S5-LP-2' : `${t.z[0] < 0 ? 'MCC-MN-S5' : 'MCC-MS-S5'}-LP-8`, `${K.src}: the lamp in its hood`, [-0.45, -0.9]); }
  // the doors, hinged at their left; the last of two or more at its right
  for (let j = 0; j < n; j++) {
    const right = n > 1 && j === n - 1, z0 = -hw + j * dw + i(0.1), Wd = dw - i(0.2), y0 = b + i(1.1), h = head - i(0.1) - y0, L0 = i(0.7), wb = new World('door'), D = new Kit(wb, { ...K.f, o: O }, K.src, K.tag), s = right ? -1 : 1, X = (a: number, c: number, y1: number, d1: number, y2: number, d2: number, mat: string, what: string) => D.box(Math.min(s * a, s * c), y1, d1, Math.max(s * a, s * c), y2, d2, mat, what, 'leaf');
    X(0, Wd, 0, -L0, h, 0, 'casing_cream', 'its door'); X(Wd - i(1.9), Wd - i(1.1), h * 0.56, 0, h * 0.56 + i(4.2), i(0.16), 'satin_chrome', "its door's handle, its plate"); X(Wd - i(1.72), Wd - i(1.28), h * 0.56 + i(0.5), i(0.16), h * 0.56 + i(3.4), i(0.85), 'satin_chrome', "its door's handle"); for (let q = 0; q < 6; q++) X(Wd / 2 - i(4.5), Wd / 2 + i(4.5), i(4) + q * i(0.9), 0, i(4.4) + q * i(0.9), i(0.12), 'casing_cream', "its door's louvres");
    X(i(2), Wd - i(2), h * 0.62, -L0 - i(0.05), h * 0.9, -L0, 'gauge_face', "the control diagram on its door's inside"); diagram(new Kit(wb, { o: D.at(s * Wd / 2, h * 0.76, -L0 - i(0.05)), z: D.dir(-1, 0, 0), y: UP, d: D.dir(0, 0, -1) }, K.src, K.tag), t.units[Math.min(j, t.units.length - 1)], Wd - i(5), h * 0.28 - i(1));
    const p = K.at(right ? z0 + Wd : z0, y0, 0), m = mover(w, wb, open => ({ p, yaw: -s * open * Math.PI * 0.53 })); w.doors.push({ leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: -s, open: 0, target: 0, label: `panel door, temperature control panel of ${t.units.join(', ')}`, locked: '', reach: Wd, movers: [m], parts: m.parts });
  }
  // within: the back plate, the main air, the terminal strip
  const B = -dep + T, P0 = B + i(0.5), P1 = P0 + i(0.12), yM = b + i(13), g = W / t.units.length; K.box(-hw + i(1), b + i(3), P0, hw - i(1), head - i(1.5), P1, 'enamel', 'its back plate', 'plate'); for (const s of [-1, 1]) K.box(s * (hw - i(4)) - i(0.8), b + i(3.5), B, s * (hw - i(4)) + i(0.8), head - i(2), P0, 'galv_deck', "its back plate's channel", 'plate');
  const hd = P1 + i(1.9), zR = -hw + i(4.6), zC = hw - i(5); K.turn([0, yM, hd], 'z', [[zR + i(1.3), i(0.32)], [zC - i(0.75), i(0.32)]], 'copper', 'the main air header, 1/2"', 'tube'); K.turn([zR, yM, hd], 'y', [[-i(2.6), i(0.75)], [-i(1.1), i(1.15)], [i(0.9), i(1.15)], [i(1.7), i(0.6)], [i(2.6), i(0.6)]], 'cast_iron', "the main air's pressure regulator", 'regulator'); K.box(zR - i(0.5), yM - i(1), P1, zR + i(0.5), yM - i(0.2), hd - i(1.17), 'galv_deck', "its regulator's bracket", 'regulator'); K.turn([zR, yM, hd], 'z', [[i(1.16), i(0.42)], [i(1.3), i(0.42)]], 'brass', "its regulator's outlet", 'regulator');
  dial(w, K, zR, yM - i(4.7), P1 + i(1.6), i(1.05), air, 'main'); K.box(zR - i(0.4), yM - i(5.1), P1, zR + i(0.4), yM - i(4.3), P1 + i(1.6), 'galv_deck', "its gauge's bracket", 'regulator'); K.turn([zR, yM, hd], 'y', [[-i(3.45), i(0.2)], [-i(2.6), i(0.2)]], 'brass', "its gauge's nipple", 'tube');
  K.turn([zC, yM, hd], 'z', [[-i(0.75), i(0.5)], [i(0.75), i(0.5)]], 'brass', 'the main air cock', 'cock'); K.turn([zC + i(0.75), yM, hd], 'z', [[0, i(0.32)], [hw - T - zC - i(0.75), i(0.32)]], 'copper', 'the main air, from the control air compressor (its line outside: not built)', 'tube');
  handle(w, K, zC, yM, hd + i(0.5), Q => { Q.turn(O, 'd', [[0, i(0.3)], [i(0.4), i(0.28)]], 'brass', "its cock's stem", 'cock'); Q.prism(O, [1, 0, 0], [0, 1, 0], [0, 0, 1], [...arc(0, 0, i(0.42), Math.PI, 2 * Math.PI, 8), ...arc(0, i(2.2), i(0.27), 0, Math.PI, 8)], i(0.4), i(0.58), 'valve_wheel', "its cock's lever", 'cock'); Q.turn(O, 'd', [[i(0.58), i(0.2)], [i(0.66), i(0.16)]], 'brass', "its cock's nut", 'cock'); }, 'd', -0.25, `the control air of the panel of ${t.units.join(', ')}`, air, 'switch', true, 'AIR'); text(K, 'MAIN AIR', zC - i(0.5), yM - i(2.4), i(0.5), i(6), P1, ON);
  K.box(-hw + i(3), b + i(5), P1, hw - i(3), b + i(6.6), P1 + i(0.7), ON, 'its terminal strip', 'terminal'); const nt = Math.floor((W * 12 - 7) / 0.75); for (let q = 0; q < nt; q += 2) K.box(-hw + i(3.4 + q * 0.75), b + i(5.3), P1 + i(0.7), -hw + i(3.85 + q * 0.75), b + i(6.3), P1 + i(0.76), 'brass', "its terminals", 'terminal');
  t.units.forEach((u, j) => {
    const c = -hw + (j + 0.5) * g, room = Math.min(g - i(2), i(12)); feed(w, `AIR-${u}`, air);
    K.box(c - room / 2 - i(0.2), b + i(75), 0, c + room / 2 + i(0.2), b + i(76.6), i(0.05), ON, 'a nameplate', 'plate'); text(K, u, c, b + i(75.45), i(0.7), room, i(0.05));
    pilot(K, c - i(1.7), b + i(72.2), 0, i(0.36), `RUN-${u}`); text(K, 'FAN', c + i(0.7), b + i(71.95), i(0.5), i(2.4), 0, ON);
    const R = reads(u), m = Math.max(1, Math.min(R.length, Math.floor((g - i(0.6)) / i(4.9)))); for (let q = 0; q < m; q++) { const z = c + (q - (m - 1) / 2) * i(4.9); dial(w, K, z, b + i(66.6), 0, i(1.75), u, R[q][0]); text(K, R[q][1], z, b + i(62.6), i(0.5), i(3.6), 0, ON); }
    // v2.19.8 (the user: "There is no actual control of temperature in the cabinet"; "the insides of the temp control units are in the manual 15"): after Manual No. 15's figures 4.14 and 4.25, a local control
    //   panel's inside: receiver controllers (a black casting, its bellows, the white scale plate, the set point's slide, a gauge), under them the proportional relays, each with its pair of gauges; the first controller's
    //   knob sets the supply air's temperature.  Which controllers each unit has: ASSUMED after its coils (E-A-3 shows the panels only)
    const NAME: Record<string, string> = { temp: 'SUPPLY AIR', chw: 'COOLING COIL', stm: 'PREHEAT COIL', air: /^AC?S|^VS/.test(u) ? 'DAMPERS' : 'RETURN AIR' }, cols = R.length > 3 ? 2 : Math.max(1, Math.min(2, Math.floor((g - i(1.5)) / i(9.6)))), pitch = i(Math.ceil(R.length / cols) > 2 ? 8.2 : 9.6), cw = Math.min(i(4.1), (g - i(1.2)) / cols / 2 - i(0.35));
    const s0 = Math.min(i(6.4), g / 3.2), sh = Math.min(i(1.3), s0 / 2 - i(0.3)), SW = R.length > 2 ? [-1, 0, 1].map(n => [c + n * s0, sh]) : [];   // (the three relays under them: a gauge's tube over one of them ends in it, and one goes on from it to the main)
    R.forEach((q, k) => {
      const z = c + (k % cols - (Math.min(cols, R.length) - 1) / 2) * (2 * cw + i(1.1)), y = b + i(52.5) - Math.floor(k / cols) * pitch, f = P1, S = cw / i(4.1), X = (v: number) => z + i(v) * S, W2 = `${u}: a receiver controller, ${NAME[q[0]].toLowerCase()}`, set = q[0] === 'temp' && /^ACS|^VS/.test(u);
      K.box(X(-4.1), y - i(2.6), f, X(4.1), y + i(2.2), f + i(1.1), ON, W2, 'controller'); for (let e = 0; e < 3; e++) { const t: [number, number][] = [[-i(0.6), i(0.3) * S]]; for (let v = 0; v < 6; v++) t.push([i(-0.3 + v * 0.5), i(0.38) * S], [i(-0.05 + v * 0.5), i(0.28) * S]); t.push([i(3.1), i(0.24) * S]); K.turn([X(-3.5 + e * 0.95), y, f + i(1.5)], 'y', t, 'brass', "its controller's bellows", 'controller'); }
      K.box(X(-0.6), y - i(0.9), f + i(1.1), X(3.9), y + i(2), f + i(1.18), 'gauge_face', "its controller's scale plate", 'controller'); if (!set) for (const v of [0.3, 1, 1.4]) K.box(X(0), y + i(v), f + i(1.18), X(2.6 + v), y + i(v + 0.12), f + i(1.26), ON, 'its lettering', 'controller');
      K.box(X(-4.3), y - i(2.35), f + i(1.1), X(4.3), y - i(1.75), f + i(1.55), 'aluminum', "its set point's slide", 'controller'); K.box(X(-1.1 + k), y - i(2.5), f + i(1.55), X(-0.5 + k), y - i(1.6), f + i(1.8), 'brass', "its slide's block", 'controller'); for (const e of [-1, 1]) K.slotted([X(e * 3.8), y - i(1.35), f + i(1.1)], 1, i(0.26), 'satin_chrome', 'its screw', 'controller');
      K.box(X(-2.6), y - i(4), f, X(2.6), y - i(3), f + i(0.06), ON, 'its nameplate', 'plate'); text(K, NAME[q[0]], z, y - i(3.75), i(0.5), i(4.9) * S, f + i(0.06));
      if (set) {
        dial(w, K, X(2.2), y + i(0.55), f + i(1.18), i(1.02) * S, u, 'set'); text(K, 'SET', X(0.35), y + i(0.35), i(0.42), i(1) * S, f + i(1.18), ON);
        handle(w, K, X(2.2), y + i(0.55), f + i(1.18) + i(0.75), H => { H.fine = true; H.turn(O, 'd', [[0, i(0.36) * S], [i(0.36), i(0.335) * S], [i(0.42), i(0.29) * S]], ON, "its set point's knob", 'controller'); H.fine = false; H.box(-i(0.035), i(0.02), i(0.42), i(0.035), i(0.3) * S, i(0.45), 'enamel', "its knob's mark", 'controller'); }, 'd', 1 / 12, `the set point of ${u}'s supply air`, `SET-${u}`, 'set', false, 'SET');
      }
      dial(w, K, X(3.1), y + i(3.35), f + i(0.5), i(0.72) * S, u, q[0]); const tube = (zt: number, y0: number, y1: number, r = 0.125) => K.turn([zt, 0, f + i(0.45)], 'y', [[Math.min(y0, y1), i(r)], [Math.max(y0, y1), i(r)]], 'rubber', 'an air tube, 1/4", black', 'tube'); if (Math.floor(k / cols) === 0) for (const v of [-3.4, -2.4, -1.5]) tube(X(v), y + i(2.2), head - i(2));
      // its proportional relay with two gauges
      const zr = c + (k - (R.length - 1) / 2) * Math.min(i(6), (g - i(0.8)) / R.length), rr = Math.min(i(1.7), (g - i(1.2)) / R.length / 2 - i(0.15)), yr = b + i(29), pg = Math.min(i(1.05), rr * 0.53);
      K.turn([zr, yr, f], 'd', [[0, rr * 0.7], [i(0.8), rr * 0.7], [i(0.9), rr], [i(1.5), rr], [i(1.75), rr * 0.82]], 'aluminum', `${u}: a proportional relay, ${NAME[q[0]].toLowerCase()}`, 'relay'); K.turn([zr, yr, f + i(1.75)], 'd', [[0, i(0.22)], [i(0.12), i(0.18)]], 'satin_chrome', "its relay's screw", 'relay'); K.box(zr - i(0.3), yr - i(4), f, zr + i(0.3), yr - rr * 0.7, f + i(0.5), 'aluminum', "its relay's manifold", 'relay');
      K.box(zr - rr * 0.8, yr + rr + i(0.3), f, zr + rr * 0.8, yr + rr + i(0.95), f + i(0.06), ON, 'its nameplate', 'plate'); text(K, NAME[q[0]].split(' ')[0], zr, yr + rr + i(0.45), i(0.36), rr * 1.5, f + i(0.06));
      for (const e of [-1, 1]) { const zg = zr + e * pg * 1.02, yg = yr - i(4); K.turn([zg, yg, f + i(0.5)], 'd', [[0, pg * 0.9], [i(0.3), pg * 0.9], [i(0.36), pg * 0.82]], 'satin_chrome', "a relay's gauge", 'relay'); K.turn([zg, yg, f + i(0.86)], 'd', [[0, pg * 0.76], [i(0.08), pg * 0.76]], 'gauge_face', "a relay's gauge, its dial", 'relay'); K.box(zg - i(0.03), yg - pg * 0.1, f + i(0.94), zg + i(0.03), yg + pg * 0.6, f + i(1.02), ON, "a relay's gauge, its pointer", 'relay'); tube(zg, SW.some(q => Math.abs(q[0] - zg) < q[1] + i(0.15)) ? b + i(20.5) : yM, yg - pg * 0.9); }
    });
    if (R.length > 2) {   // (figure 4.14: the winter / summer relay and the selector relay; the smoke purge relay, added later)
      for (const [n, t] of [[-1, 'WINTER / SUMMER'], [0, 'SELECTOR'], [1, 'SMOKE PURGE']] as [number, string][]) { const z = c + n * s0, y = b + i(19.4), h = sh; K.turn([z, 0, P1 + i(0.45)], 'y', [[yM, i(0.125)], [y - i(1.1), i(0.125)]], 'rubber', 'an air tube, 1/4", black', 'tube'); K.box(z - h, y - i(1.1), P1, z + h, y + i(1.1), P1 + i(1.4), 'black_paint', `${u}: the ${t.toLowerCase()} relay`, 'relay'); K.box(z - h * 0.8, y - i(0.2), P1 + i(1.4), z + h * 0.8, y + i(0.8), P1 + i(1.46), 'brass', "its relay's cap", 'relay'); text(K, t, z, y + i(1.35), i(0.34), 2 * h, P1, ON); }
    }
  });
}

function wireway(w: World, q: { name: string; pts: number[][] }) {
  const src = `E-A-3 rev 1: ${q.name}, 12" x 6" (its size ASSUMED)`, tag = 'elec:b6:wireway', last = q.pts.length - 1, pts = q.pts.map((p, k): V3 => { const a = at(p); if (!(k === last && /MCC/.test(q.name))) a[1] += 0.25; return a; });
  mitred(w, pts, 0, 'panel_grey', src, `${tag}:trough`, [0.5, 0.25]);
  for (let k = 0; k + 1 < pts.length; k++) {
    const t = unit(sub(pts[k + 1], pts[k])), L = len(sub(pts[k + 1], pts[k])); if (Math.abs(t[1]) > 0.05 || L < 3) continue; const A = unit(cross(UP, t));
    const n = Math.floor(L / 5); for (let j = 1; j <= n; j++) { const c = add(pts[k], t, L * (j - 0.5) / n); if (P.ways.some(v => v !== q && Math.hypot(v.pts[0][0] - c[0], v.pts[0][2] - c[2]) < 0.9) || P.runs.some(r => Math.hypot(r.pts[0][0] - c[0], r.pts[0][2] - c[2]) < 0.75)) continue; for (const [a, b, hw, hh, B] of [[A, UP, i(0.05), 0.25, 0.5], [UP, A, i(0.05), 0.5 + i(0.1), 0.25]] as [V3, V3, number, number, number][]) for (const s of [-1, 1]) w.solid({ c: add(c, a, s * (B + hw)), h: [hw, hh, i(0.8)], axes: [a, b, cross(a, b)], cuts: [], mat: 'conduit_paint', src: `${src}: a coupling`, tag: `${tag}:coupling`, collide: false, texel: 1 / 16 }); }
    const m = Math.max(1, Math.round(L / 9)); for (let j = 0; j < m; j++) hangLater(w, { src, tag, p: add(pts[k], t, L * (j + 0.5) / m + 1.2), d: t, side: A, a: 1.0, b: 0.5, from: -3, to: 3 });
  }
}

/** E-A-130: a junction box on a pipe that stands on a floor flange, the lock-out station over it, the conduit down to both, the flexible conduit to the motor's box */
export function stand(w: World, s: Stand) {
  const d: V3 = s.face as V3 | undefined ?? (s.flex ? [-s.side[0], 0, -s.side[2]] : [0, 0, 1]), K = front(w, at(s.at), d, `${s.unit} (${s.src ?? (PATHS(s.unit) ? 'E-P-43 rev 7, E-P-39 rev 10' : 'E-A-2 rev 1')}, E-A-130): its lock-out station and junction box, ${s.feeder}`, `stand:${s.unit}`), y = s.jbox - s.at[1], M = 'conduit_paint' /* (v2.19.0, the user: standard conduit but where a sheet says otherwise) */, h = i(1.9), id = `LOS-${s.unit}`; K.collide = true;
  K.turn(O, 'y', [[0, i(2.4)], [i(0.4), i(2.4)]], 'cast_iron', 'its floor flange', 'flange'); K.turn(O, 'y', [[i(0.4), i(1.3)], [i(1.2), i(1.2)]], 'cast_iron', "its floor flange's hub", 'flange'); const high = y > 5.45; /* (v2.19.2: a motor on top of its cabinet: the junction box over the station) */ K.turn(O, 'y', [[i(1.2), i(0.95)], [high ? 4.6 : y - h, i(0.95)]], M, 'its supporting pipe, 1 1/2"', 'pipe');
  K.box(-h, y - h, -h, h, y + h, h, 'cast_iron', 'its cast junction box', 'jbox'); K.turn(O, 'y', high ? [[5.45, i(0.95)], [y - h, i(0.95)]] : [[y + h, i(0.95)], [4.6, i(0.95)]], M, 'its conduit', 'pipe'); if (high) K.turn(O, 'y', [[y + h, i(1.25)], [y + 0.49, i(1.25)]], 'cast_iron', "the conduit's coupling", 'pipe'); K.box(-i(1.7), 4.6, -i(1.4), i(1.7), 5.12, i(1.4), 'panel_grey', "the lock-out station's box", 'box'); K.turn(O, 'y', [[5.12, i(1.25)], [5.45, i(1.25)]], 'cast_iron', "the conduit's coupling", 'pipe'); K.collide = false;
  K.box(-i(1.55), 4.63, i(1.4), i(1.55), 5.09, i(1.46), 'fa_red', "the station's plate", 'plate'); text(K, s.unit, 0, 5.0, i(0.55), i(2.8), i(1.46)); text(K, 'LOCK-OUT', 0, 4.66, i(0.42), i(2.6), i(1.46));
  K.turn([0, 4.85, i(1.46)], 'd', [[0, i(0.85)], [i(0.15), i(0.85)]], 'satin_chrome', "its key switch's ring", 'plate');
  handle(w, K, 0, 4.85, i(1.62), H => { H.turn(O, 'd', [[0, i(0.52)], [i(0.34), i(0.5)], [i(0.4), i(0.44)]], ON, 'its key-operated stop', 'handle'); plug(H, 0, 0, i(0.4), 1, 0.27, 0.05, 'brass', 'its key-operated stop', 'handle'); keyIn(H, 0.46, 'satin_chrome', 'its key', 'handle'); }, 'd', 0.25, `the lock-out of ${s.unit}`, id, 'switch', true); feed(w, s.unit, id);
  { const [, side, num] = /^F-M(N|S|E)S5-(.+)$/.exec(s.feeder)!, U = (S.mcc as unknown as Record<string, Mcc>)[`MCC-M${side}-S5`].units, own = (u?: Unit) => !!u && (u.equipment !== '' && s.unit.startsWith(u.equipment) && !/^FP/.test(s.unit) || /^FP/.test(s.unit) && u.nameplate.endsWith(s.unit.replace('FP', 'ACS'))),
    // (E-A-2's feeder says the unit; where the control centre's schedule, M-A-150 rev 3, has the motor in another one, that one: E-S5-8 in 5D, not the spare 5B; FP-S5-3 in 7E, not 7B)
    un = `MCC-M${side}-S5-${side === 'E' || own(U.find(u => u.unit === num)) ? num : U.find(own)?.unit ?? num}`; const M = U.find(u => un.endsWith(`-${u.unit}`)), c = M?.switch === 'MO' ? `${un}-STOP` : M?.switch === 'HOA' ? `${un}-HOA` : un; feed(w, id, c); if (CTRL.has(un) && CTRL.get(un) !== c) throw new Error(`${id}: ${c}, not ${CTRL.get(un)}`); }
  if (s.flex) { const F0 = s.flex.map(at), sd = s.side as unknown as V3, a = add(at([s.at[0], s.jbox, s.at[2]]), sd, h), b = s.nipple ? at(s.nipple[0]) : F0[0], r = i(s.size === '0.75' ? 0.5 : s.size === '1' ? 0.62 : s.size === '1.5' ? 0.7 : 0.72); mitred(w, [a, b], r * 1.45, 'cast_iron', `${K.src}: its box's hub`, `${K.tag}:hub`); if (s.nipple) pipeRun(w, { src: K.src, tag: `${K.tag}:through`, size: +s.size, ins: 0, mat: M, pts: s.nipple.map(at), what: 'a conduit through the casing' }); // (its two ends square to the boxes: a short straight piece at each, a connector at the motor's)
    const q = F0[F0.length - 1], e = sub(F0[F0.length - 2], q), ax = [0, 1, 2].reduce((m, k) => Math.abs(e[k]) > Math.abs(e[m]) ? k : m, 0), n: V3 = [0, 0, 0]; n[ax] = Math.sign(e[ax]); if (s.into) s.into.forEach((v, k) => { n[k] = v; }); const f0 = add(F0[0], sd, i(0.7)), f1 = add(q, n, i(1.6)), F = [F0[0], f0, ...F0.slice(1, -1).filter(v => dot(sub(v, f0), sd) > 0.02 && dot(sub(v, f1), n) > 0.02 && len(sub(v, f0)) > 0.04 && len(sub(v, f1)) > 0.04), f1, add(q, n, i(0.9))];
    mitred(w, [F[F.length - 1], q], r * 1.4, 'cast_iron', `${K.src}: the flexible conduit's connector`, `${K.tag}:hub`); mitred(w, F, r, 'rubber', `${K.src}: liquid-tight flexible conduit to the motor`, `${K.tag}:flex`); }
}

function filter(w: World, f: { unit: string; drive: number[]; box: number[]; out: number; axis: number; side: number }) {
  const b = f.box, c = [0, 1, 2].map(k => (b[k] + b[k + 3]) / 2), d: V3 = [0, 0, 0]; d[f.axis] = f.out; const o = at(c); o[f.axis] = f.out > 0 ? b[f.axis] : b[f.axis + 3]; const own = f.unit.startsWith('VS-S5-9') ? 'VS-S5-9A' : f.unit, dep = b[f.axis + 3] - b[f.axis]; void own;
  const K = front(w, o, d, `${f.unit} (${PATHS(f.unit) ? 'E-P-43 rev 7' : 'E-A-2 rev 1'}): the switch of its roll filter's drive`, `filter:${f.unit}`), al = 2 - f.axis, hw = 0.19, hh = 0.27; K.box(-hw, -hh, 0, hw, hh, dep - i(0.2), 'conduit_paint', 'its box', 'box'); K.box(-hw, -hh, dep - i(0.2), hw, hh, dep - i(0.12), 'panel_grey', "its box's plate", 'box');
  toggleSwitch(w, K, 0, 0, dep - i(0.12), `the filter drive of ${f.unit}`, `SW-FILTER-${f.unit}`, true); feed(w, `FILTER ${f.unit}`, `SW-FILTER-${f.unit}`);
  for (const [, m] of FILTER_FROM) if (m[f.unit]) feed(w, `SW-FILTER-${f.unit}`, m[f.unit]);
  const e = [0, 1, 2].map(k => (f.drive[k] + f.drive[k + 3]) / 2), g = Math.sign(e[al] - c[al]) || 1, p = at(c); p[f.axis] += f.out * 0.02; const q: V3 = [...p]; p[al] += g * hw; const src = `${K.src}: its conduit to the drive`;
  if (Math.abs(e[1] - c[1]) < 0.3) { q[al] = g > 0 ? f.drive[al] : f.drive[al + 3]; mitred(w, [p, q], i(0.42), 'conduit_paint', src, `${K.tag}:conduit`); } else { q[al] = e[al]; const t: V3 = [...q]; t[1] = yOf(e[1] > c[1] ? f.drive[1] : f.drive[4]); mitred(w, [p, q, t], i(0.42), 'conduit_paint', src, `${K.tag}:conduit`); }
}
export const toggleSwitch = (w: World, K: Kit, z: number, y: number, d: number, label: string, id: string, on: boolean) => { const f = facePlate(K, z, y, i(1.02), i(1.95), d, 'satin_chrome', "its switch's plate", 'switch'); K.box(z - i(0.2), y - i(0.47), f, z + i(0.2), y + i(0.47), f + i(0.025), 'breaker', "its switch's slot", 'switch'); for (const g of [-1, 1]) K.slotted([z, y + g * i(1.19), f], 1, i(0.27), 'satin_chrome', "its plate's screw", 'switch'); d = f - i(0.06);
  handle(w, K, z, y, d + i(0.05), H => { const a = i(0.17), l = i(0.55), c = Math.cos(Math.PI / 6), s = 0.5; const tip = Array.from({ length: 7 }, (_, k): P2 => { const q = Math.PI / 6 - Math.PI / 2 + Math.PI * k / 6; return [l * c + i(0.115) * Math.cos(q), l * s + i(0.115) * Math.sin(q)]; }); H.prism(O, [0, 0, 1], UP, [1, 0, 0], [[0, -a], ...tip, [0, a]], -i(0.16), i(0.16), 'enamel', "its switch's toggle", 'toggle'); }, 'z', 1 / 6, label, id, 'switch', on); };

/** closet C: LPCSL5A, RPCSL5A and ERPCSL5A after E-A-115 rev 1's schedules (their circuits, breakers and mains), the terminal strip cabinet, the pull box over the riser's opening */
export type Circuit = [n: number, amp: number, poles: 1 | 2 | 3, load: string];
const LTG = 'core and plenum lighting', MER = 'M.E.R. lighting', CR = 'core and M.E.R. lighting and receptacles', ST = 'stair and exit lighting', CMR = 'core and M.E.R. lighting and receptacles', XFER = 'main transfer switch control panel';
const LPC: Circuit[] = [[1, 20, 1, LTG], [2, 20, 1, MER], [3, 20, 1, LTG], [4, 20, 1, MER], [5, 20, 1, `${LTG}, spare`], [6, 20, 1, MER], [7, 20, 1, MER], [8, 20, 1, 'spare'], [9, 20, 1, MER], [10, 20, 1, 'spare'], [11, 20, 1, MER], [12, 20, 1, 'spare'], [13, 20, 1, 'spare'], [14, 20, 1, 'spare'], [15, 20, 1, 'spare'], [16, 20, 1, 'spare'], [17, 20, 1, 'spare'], [18, 20, 1, 'spare'], [19, 15, 3, 'condensate pit sump pump, north'], [20, 15, 3, 'condensate pit sump pump, south'], [21, 30, 3, 'spare'], [22, 50, 3, 'spare']];
const RPC: Circuit[] = [...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((n): Circuit => [n, 15, 1, CR]), [14, 20, 1, 'sump pump, freight elevator 50\'s pit'], [15, 15, 1, CR], ...[16, 17, 18, 19].map((n): Circuit => [n, 15, 1, 'spare']), [20, 50, 3, 'spare'], [21, 15, 1, 'spare'], [23, 15, 1, 'spare']];
const ERPC: Circuit[] = [[1, 15, 1, ST], [2, 15, 1, CMR], [3, 15, 1, ST], [4, 15, 1, CMR], [5, 15, 1, ST], ...[6, 7, 8, 9, 10].map((n): Circuit => [n, 15, 1, CMR]), [11, 15, 1, XFER], [12, 15, 1, 'spare'], [13, 15, 1, XFER], [14, 15, 1, 'spare'], [15, 15, 1, XFER], [16, 20, 2, 'smoke detector control panel'], [17, 15, 1, 'spare'], [18, 15, 1, ST], [19, 15, 1, 'spare'], [20, 15, 1, ST], [21, 15, 1, 'spare'], [22, 15, 1, ST], [23, 15, 1, 'spare']];
/** v2.19.7: E-A-3 rev 1's bank of the emergency feeders: the pull and splice box in the west wall, what holds the two rows under the steel (a channel on two rods, flat bars between the conduits, a plate under them: ASSUMED) */
function bank(w: World) {
  const [x0, y0, z0, x1, y1, z1] = P.splice, B = new Kit(w, { o: [x0, yOf(y0), (z0 + z1) / 2], z: [0, 0, 1], y: UP, d: [1, 0, 0] }, 'E-A-3 rev 1, note 8: "terminate in pull & splice box with provisions for future splice"; the emergency switchboard is beyond it (its depth and height ASSUMED)', 'elec:b6:splice'), H = y1 - y0, W = (z1 - z0) / 2, D = x1 - x0; B.collide = true;
  B.box(-W, 0, 0, W, H, D - i(0.12), 'panel_grey', 'its body', 'body'); B.collide = false; for (const s of [-1, 1]) { const a = s < 0 ? -W + i(0.4) : i(0.2), b = s < 0 ? -i(0.2) : W - i(0.4); B.box(a, i(0.5), D - i(0.12), b, H - 1.15, D, 'panel_grey', 'its cover', 'cover'); for (const z of [a + i(1.2), b - i(1.2)]) for (const y of [i(1.8), (H - 1.15) / 2, H - 1.15 - i(1.3)]) B.turn([z, y, 0], 'd', [[D, i(0.32)], [D + i(0.12), i(0.32)]], 'satin_chrome', "a screw of its cover", 'screw'); }
  const R = P.runs.filter(r => (r as { bank?: number }).bank && r.pts.length === 3) as unknown as { pts: number[][] }[], zs = R.slice(0, 9).map(r => r.pts[0][2]), xs = R.slice(0, 9).map(r => r.pts[1][0]), hi = R[0].pts[0][1], lo = R[9].pts[0][1], r = i(2), W1 = 'what holds the feeders under the steel (ASSUMED)';
  const hold = (o: V3, side: V3, d: V3, m: number[]) => { const K = new Kit(w, { o, z: side, y: UP, d }, 'E-A-3 rev 1: "run up high against ceiling steel"', 'elec:b6:bank'), a = m[0] - 0.24, b = m[8] + 0.24, top = hi + r + i(0.1), t = i(0.12), T = top + i(0.8);
    strutBar(K, [0, yOf(T), 0], [1, 0, 0], [0, -1, 0], a - 0.1, b + 0.1, 0.8, 'galv_deck', `${W1}: a shallow strut channel`, 'hanger'); K.box(a, yOf(lo - r - t), -i(0.8), b, yOf(lo - r), i(0.8), 'galv_deck', `${W1}: a plate`, 'hanger');
    for (let k = 0; k <= 9; k++) { const z = k === 0 ? a + i(0.1) : k === 9 ? b - i(0.1) : (m[k - 1] + m[k]) / 2; K.box(z - i(0.08), yOf(lo - r), -i(0.6), z + i(0.08), yOf(top), i(0.6), 'galv_deck', `${W1}: a flat bar`, 'hanger'); }
    for (const z of [a - 0.05, b + 0.05]) { K.turn([z, 0, 0], 'y', [[yOf(T), i(0.19)], [yOf(262.75), i(0.19)]], 'galv_deck', `${W1}: a rod`, 'hanger'); K.turn([z, 0, 0], 'y', [[yOf(top) - i(0.3), i(0.4)], [yOf(top), i(0.4)]], 'galv_deck', 'its nut', 'hanger'); } };
  for (let x = -96.5; x < 4; x += 9.05) hold([x, 0, 0], [0, 0, 1], [1, 0, 0], zs); hold([0, 0, 8.6], [1, 0, 0], [0, 0, 1], xs);
}
/** v2.19.13 (the user: "this telephone cabinet you have in the b6 elec closet is actually a TSC. also TSCs dont have labels that say theyre a TSC"): the terminal strip cabinet, where the lighting panels' control wires are joined
 *  (E-A-118, as the old project has it): a grey cabinet without a word on it, its door opens onto the strips.  Its insides ASSUMED */
export function tsc(w: World, o: V3, W: number, where: string, d: V3 = [0, 0, 1]) {
  const K = front(w, o, d, `the terminal strip cabinet of ${where} (the user; its form ASSUMED)`, 'panel:TSC'), H = 3.6, dep = 0.55, leaf = i(0.12), t = i(0.12), B = i(0.8), M = 'panel_grey'; K.collide = true;
  K.box(-W / 2, 0, 0, W / 2, H, t, M, "its box's back", 'box'); for (const [z0, y0, z1, y1] of [[-W / 2, 0, -W / 2 + t, H], [W / 2 - t, 0, W / 2, H], [-W / 2 + t, 0, W / 2 - t, t], [-W / 2 + t, H - t, W / 2 - t, H]]) K.box(z0, y0, t, z1, y1, dep - leaf - i(0.05), M, "its box's side", 'box'); K.collide = false;
  K.box(-W / 2 + i(1), i(1.5), t, W / 2 - i(1), H - i(1.5), B, 'galv_deck', 'the plate its strips are screwed to', 'plate');
  const n = 14, hw = W / 2 - i(3.4), p = 2 * hw / n;
  for (let r = 0; r < 5; r++) { const y = 0.5 + r * (H - 1) / 4, D = B + i(0.55); K.box(-hw, y - i(0.85), B, hw, y + i(0.85), D, 'breaker', `terminal strip ${r + 1}`, 'strip');
    for (let k = 0; k <= n; k++) K.box(-hw + k * p - i(0.04), y - i(0.85), D, -hw + k * p + i(0.04), y + i(0.85), D + i(0.28), 'breaker', "a barrier between two terminals", 'strip');
    for (let k = 0; k < n; k++) for (const s of [-1, 1]) K.turn([-hw + (k + 0.5) * p, y + s * i(0.42), 0], 'd', [[D, i(0.2)], [D + i(0.12), i(0.2)]], 'brass', "a terminal's screw", 'strip'); K.box(-hw, y - i(1.45), B, hw, y - i(1), B + i(0.05), 'gauge_face', "the strip's marking", 'strip'); }
  for (const [z, m, r] of [[-W / 2 + i(1.7), 'rubber', 0.42], [-W / 2 + i(2.6), 'fa_red', 0.26], [W / 2 - i(1.8), 'rubber', 0.38]] as [number, string, number][]) { K.turn([z, 0, B + i(0.55)], 'y', [[i(1.6), i(r)], [H - t, i(r)]], m, 'its wires, laced', 'wire'); }
  for (let r = 0; r < 5; r++) { const y = 0.5 + r * (H - 1) / 4 + i(1.35); K.turn([0, y, B + i(0.3)], 'z', [[-hw, i(0.16)], [hw, i(0.16)]], r % 2 ? 'fa_red' : 'rubber', 'its wires, laced', 'wire'); }
  const b = new World('door'), L = new Kit(b, { ...K.f, o: O }, K.src, K.tag), Wd = W - i(0.1); L.box(0, i(0.05), -leaf, Wd, H - i(0.05), 0, 'equip_paint', 'its door', 'leaf'); L.box(Wd - i(2.2), H / 2 - i(1.4), 0, Wd - i(1.2), H / 2 + i(1.4), i(0.35), 'satin_chrome', "its door's lock and pull", 'leaf'); L.turn([Wd - i(1.7), H / 2 + i(0.8), i(0.35)], 'd', [[0, i(0.3)], [i(0.06), i(0.3)]], 'brass', "its lock's cylinder", 'leaf');
  for (const e of [0.17, 0.83]) K.turn([-W / 2 - i(0.2), H * e, dep - i(0.35)], 'y', [[-i(1.2), i(0.2)], [i(1.2), i(0.2)]], 'satin_chrome', "its door's hinge", 'hinge');
  const at0 = K.at(-Wd / 2, 0, dep), m = mover(w, b, open => ({ p: at0, yaw: -open * Math.PI * 0.54 })); w.doors.push({ leaf: m.parts[0].s, hinge: at0, closedYaw: 0, swing: -1, open: 0, target: 0, label: 'panel door, the terminal strip cabinet', locked: '', reach: Wd, movers: [m], parts: m.parts });
}
function closet(w: World) {
  const C = P.closet, s = "closet C, sub-level 5 (E-A-86 rev 1, E-A-115 rev 1)", mid = (a: number[]) => (a[0] + a[1]) / 2;
  panel(w, 'LPCSL5A', 'LPC', [mid(C.lpc), yOf(245), C.z[0]], [0, 0, 1], C.lpc[1] - C.lpc[0], C.z[1] - C.z[0], LPC, '480/277 V, 225 A mains, a 200 A fused switch', 'its main switch, 200 A', 'F-LCAL-5', s);
  panel(w, 'RPCSL5A', 'RPC', [mid(C.rpc), yOf(245), C.z[0]], [0, 0, 1], C.rpc[1] - C.rpc[0], C.z[1] - C.z[0], RPC, '120/208 V, 100 A mains, a 100 A switch with 70 A fuses', 'its main switch, 100 A', 'F-LCAL-15', s);
  panel(w, 'ERPCSL5A', 'ERPCSL5A', [C.erpc.x[0], yOf(245), mid(C.erpc.z)], [1, 0, 0], C.erpc.z[1] - C.erpc.z[0], C.erpc.x[1] - C.erpc.x[0], ERPC, '120/208 V, 100 A mains, a 70 A main breaker', 'its main breaker, 70 A', 'EMERGENCY', s);
  tsc(w, [mid(C.tsc), yOf(245), C.z[0]], C.tsc[1] - C.tsc[0], s);
  const [x0, y0, z0, x1, y1, z1] = C.box, B = new Kit(w, { o: [(x0 + x1) / 2, yOf(y0), (z0 + z1) / 2], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, `E-A-3 rev 1, E-A-86 rev 1: the cable support box over ${s} (its depth and height ASSUMED)`, 'elec:b6:pullbox'), hx = (x1 - x0) / 2, hz = (z1 - z0) / 2, H = y1 - y0; B.collide = true;
  B.box(-hx, 0, -hz, hx, H, hz - i(0.1), 'panel_grey', 'its body', 'body'); B.collide = false;
}
/** v2.18.4: the circuit directory on the inside of a panelboard's door, the warning beside it (after the user's photographs; its words E-A-115's, shortened) */
const LOADS: [RegExp, string][] = [[/^core and plenum lighting, spare/, 'SPARE'], [/^core and plenum/, 'CORE PLENUM LTG'], [/^M\.E\.R\./, 'MER LIGHTING'], [/^core and M/, 'CORE MER LTG REC'], [/^stair/, 'STAIR EXIT LTG'], [/^main transfer/, 'TRANSFER SW CTRL'], [/^smoke/, 'SMOKE DET PANEL'], [/freight elevator/, 'SUMP PUMP FE 50'], [/pump, north/, 'SUMP PUMP N'], [/pump, south/, 'SUMP PUMP S'], [/^tenant storage lighting/, 'TENANT STOR LTG'], [/^corridor lighting/, 'CORRIDOR LTG'], [/^tenant storage recept/, 'TENANT STOR REC'], [/^A\.C\. plenum/, 'AC PLENUM LTG'], [/^cleaning/, 'CLEANING REC']];
function directory(K: Kit, name: string, C: Circuit[]) {
  const hw = i(4.4), hh = i(9.5), t = i(0.03), x0 = -hw + i(1), n = Math.max(...C.map(c => c[0])), rows = Math.ceil(n / 2), top = hh - i(2.6), rh = Math.min(i(1.25), (top + hh - i(0.5)) / rows), bot = top - rows * rh, ink = (z0: number, y0: number, z1: number, y1: number) => K.box(z0, y0, t, z1, y1, t + i(0.02), ON, 'a line of the directory', 'leaf');
  K.box(x0, -hh, 0, hw, hh, t, 'gauge_face', 'the circuit directory', 'leaf'); K.box(-hw, i(0), 0, x0, hh, t, 'fa_red', 'its warning, red', 'leaf'); K.box(-hw, -hh, 0, x0, 0, t, 'belt_guard', 'its warning, orange', 'leaf');
  const V = new Kit(K.w, { o: K.at(-hw + i(0.5), 0, t), z: K.dir(0, 1, 0), y: K.dir(-1, 0, 0), d: K.f.d }, K.src, K.tag); text(V, 'DANGER', hh / 2, -i(0.28), i(0.56), i(6), 0); text(V, 'WARNING', -hh / 2, -i(0.28), i(0.56), i(6), 0, ON);
  text(K, name, (x0 + hw) / 2, hh - i(1.15), i(0.6), i(6), t, ON); text(K, 'CIRCUIT DIRECTORY', (x0 + hw) / 2, hh - i(2), i(0.4), i(6), t, ON);
  const L = i(0.02), m = (x0 + hw) / 2, za = x0 + i(0.2), zb = hw - i(0.2); for (let k = 0; k <= rows; k++) ink(za + L, top - k * rh - L / 2, zb - L, top - k * rh + L / 2); for (const z of [za, m, zb - L]) for (let k = 0; k < rows; k++) ink(z, bot + k * rh + L / 2, z + L, bot + (k + 1) * rh - L / 2);
  for (const [k, , , load] of C) { const e = k % 2 ? za : m, y = top - Math.ceil(k / 2) * rh + rh * 0.3, h = Math.min(i(0.34), rh * 0.45); text(K, String(k), e + i(0.32), y, h, i(0.4), t, ON); text(K, LOADS.find(q => q[0].test(load))?.[1] ?? load.toUpperCase(), e + (m - za) / 2 + i(0.22), y, h, i(2.8), t, ON); }
}
export function panel(w: World, name: string, short: string, o: V3, d: V3, W: number, dep: number, C: Circuit[], volts: string, mainName: string, from: string, where: string) {
  const K = front(w, o, d, `panelboard ${name}, ${where}: ${volts} (its form ASSUMED)`, `panel:${name}`), H = 3.6, main = `${short}-MAIN`, f = dep - i(2.4), leaf = i(0.12); K.collide = true;
  K.box(-W / 2, 0, 0, W / 2, H, f - i(0.3), 'panel_grey', 'its box', 'box'); K.collide = false; K.box(-W / 2 + i(1), i(1), f - i(0.3), W / 2 - i(1), H - i(1), f, 'panel_grey', 'its dead front', 'front');
  for (const [z0, y0, z1, y1] of [[-W / 2, 0, -W / 2 + i(1), H], [W / 2 - i(1), 0, W / 2, H], [-W / 2 + i(1), 0, W / 2 - i(1), i(1)], [-W / 2 + i(1), H - i(1), W / 2 - i(1), H]]) K.box(z0, y0, f - i(0.3), z1, y1, dep - leaf - i(0.05), 'panel_grey', "its box's side", 'box');
  // v2.18.4, after the user's two photographs: the trim about the dead front, its opening with round corners; the two tabs and their knobs; the main, the breakers in two columns (the odd numbers left; two
  // and three poles tied), blank plates in the places without one; the door's keeper
  { const D = f + i(0.3), hx = i(7.2), r = i(2), a0 = i(2), a1 = H - i(2), X = W / 2 - i(1), T = (z0: number, y0: number, z1: number, y1: number) => K.box(z0, y0, f, z1, y1, D, 'panel_grey', 'the trim about its dead front', 'trim'); T(-X, i(1), -hx, H - i(1)); T(hx, i(1), X, H - i(1)); T(-hx, i(1), hx, a0); T(-hx, a1, hx, H - i(1));
    for (const s of [-1, 1]) for (const e of [-1, 1]) for (let k = 0; k < 6; k++) { const c: [number, number] = [s * hx, e > 0 ? a1 : a0], q = (j: number): [number, number] => [s * (hx - r + r * Math.cos(j * Math.PI / 12)), (e > 0 ? a1 - r : a0 + r) + e * r * Math.sin(j * Math.PI / 12)]; K.prism([0, 0, 0], [1, 0, 0], UP, [0, 0, 1], [c, q(k), q(k + 1)], f, D, 'panel_grey', "the trim's round corner", 'trim'); }
    for (const e of [-1, 1]) { const y = e > 0 ? a1 - i(0.75) : a0 + i(0.75); K.box(-i(2.6), y - i(0.7), f, i(2.6), y + i(0.7), f + i(0.1), 'panel_grey', 'a tab of its dead front', 'trim'); K.turn([0, y, f + i(0.1)], 'd', [[0, i(0.36)], [i(0.18), i(0.36)], [i(0.32), i(0.2)]], 'satin_chrome', "its knob", 'trim'); }
    K.box(X - i(0.8), H / 2 - i(1), D, X - i(0.4), H / 2 + i(1), D + i(0.04), ON, "its door's keeper, a slot", 'trim'); }
  const pitch = i(1.05), top = H - i(9.4), y: [number, number] = [top, top], amps = +(/(\d+) A/.exec(mainName)?.[1] ?? 100); mainBreaker(w, K, H - i(6.1), f, amps, `${name}, ${mainName}`, main); feed(w, main, from);
  for (const [n, amp, poles, load] of C) { const c = n % 2 ? 0 : 1, h = poles * pitch, yc = y[c] - h / 2; y[c] -= h; const id = `${short}-${n}`; breaker(w, K, (c ? 1 : -1) * i(2.6), yc, f, i(3.2), c ? -1 : 1, poles, pitch, amp, `${name} ${n}, ${amp} A${poles > 1 ? `, ${poles} poles` : ''}: ${load}`, id, load !== 'spare'); feed(w, id, main); text(K, String(n), (c ? 1 : -1) * i(4.8), yc - i(0.2), i(0.4), i(0.8), f, ON); }
  for (const c of [0, 1]) for (; y[c] - pitch > top - 21.01 * pitch; y[c] -= pitch) K.box((c ? 1 : -1) * i(2.6) - i(1.6), y[c] - pitch + i(0.03), f, (c ? 1 : -1) * i(2.6) + i(1.6), y[c] - i(0.03), f + i(0.06), 'panel_grey', 'a blank plate', 'front');
  // its door, hinged at the left
  const b = new World('door'), L = new Kit(b, { ...K.f, o: O }, K.src, K.tag), Wd = W - i(0.1); L.box(0, i(0.05), -leaf, Wd, H - i(0.05), 0, 'equip_paint', 'its door', 'leaf'); L.box(Wd - i(2.2), H / 2 - i(1.4), 0, Wd - i(1.2), H / 2 + i(1.4), i(0.35), 'satin_chrome', "its door's lock and pull", 'leaf'); L.turn([Wd - i(1.7), H / 2 + i(0.8), i(0.35)], 'd', [[0, i(0.3)], [i(0.06), i(0.3)]], 'brass', "its lock's cylinder", 'leaf'); directory(new Kit(b, { o: L.at(Wd / 2, H * 0.5, -leaf), z: L.dir(-1, 0, 0), y: UP, d: L.dir(0, 0, -1) }, K.src, K.tag), name, C);
  for (const e of [0.17, 0.83]) { K.turn([-W / 2 - i(0.2), H * e, dep - i(0.35)], 'y', [[-i(1.2), i(0.2)], [i(1.2), i(0.2)]], 'satin_chrome', "its door's hinge", 'hinge'); }
  L.box(Wd / 2 - i(4.5), H - i(5), 0, Wd / 2 + i(4.5), H - i(3.2), i(0.05), ON, 'its nameplate', 'leaf'); text(L, name, Wd / 2, H - i(4.55), i(0.9), i(8), i(0.05));
  const p = K.at(-Wd / 2, 0, dep), m = mover(w, b, open => ({ p, yaw: -open * Math.PI * 0.54 })); w.doors.push({ leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: -1, open: 0, target: 0, label: `panel door, ${name}`, locked: '', reach: Wd, movers: [m], parts: m.parts });
}

/** a casing's inside: vaportight lights under its roof, their switch and a receptacle beside its door (E-A-2 rev 1) */
function room(w: World, r: { unit: string; circuit: string; receptacle: string; lights: number[][]; switch: Spot | null; sheet: boolean }) {
  const circuit = `CL-${r.unit}`, sheet = PATHS(r.unit) ? 'E-P-43 rev 7' : 'E-A-2 rev 1', src = `${r.unit} (${sheet}): a light in its casing, circuit ${r.circuit}, vaportight (its form ASSUMED)`;
  for (const l of r.lights) { const K = new Kit(w, { o: at(l), z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, 'elec:b6:light'); K.turn(O, 'y', [[-i(1.1), i(2.27)], [0, i(2.27)]], 'cast_iron', 'its box', 'box'); K.turn(O, 'y', [[-i(2), i(1.9)], [-i(1.1), i(1.9)]], 'cast_iron', 'its collar', 'box'); K.turn(O, 'y', [[-i(5.6), i(1.1)], [-i(4.8), i(1.55)], [-i(2), i(1.6)]], 'lamp', 'its glass globe', 'lamp'); w.emitter({ c: K.at(0, -i(5.9), 0), u: [i(1.2), 0, 0], v: [0, 0, i(1.2)], n: [0, -1, 0], lumens: 1600, color: [1.25, 0.93, 0.7], circuit, src, on: true }); }
  if (!r.switch) return; const s = r.switch, K = front(w, at(s.at), s.out as V3, `${r.unit} (${sheet}): the switch of its casing's lights, circuit ${r.circuit}, and a receptacle, ${r.receptacle}${r.sheet ? '' : ' (its place ASSUMED)'}`, 'switch'), D = i(2), hw = 0.18, hh = 0.2, id = `SW-${circuit}`;
  K.box(-hw, -hh, i(0.05), hw, hh, D - i(0.1), 'conduit_paint', 'its box', 'box'); K.box(-hw, -hh, D - i(0.1), hw, hh, D, 'panel_grey', 'its plate', 'box'); toggleSwitch(w, K, -i(1.07), 0, D, `the lights in the casing of ${r.unit}`, id, true); duplex(K, i(1.07), 0, D); feed(w, circuit, id); feed(w, id, r.circuit);
  if (s.foot !== null) K.turn([0, 0, D / 2], 'y', [[s.foot - s.at[1], i(0.42)], [-hh, i(0.42)]], 'conduit_paint', 'its conduit (from there in the slab: ASSUMED)', 'conduit');
}

function sump(w: World, s: { n: string; circuit: string; wall: Spot | null; post: number[] | null }) {
  const src = `the starter of the sump pump, ${s.n} (E-A-2 rev 1, E-A-115 rev 1: ${s.circuit}; its form ASSUMED)`; let K: Kit;
  if (s.wall) K = front(w, at(s.wall.at), s.wall.out as V3, src, 'sump'); else { const p = at(s.post!), d: V3 = [0, 0, p[2] < 0 ? 1 : -1]; K = front(w, [p[0], p[1] + 4.3, p[2]], d, src, 'sump'); K.collide = true; for (const q of [-1, 1]) K.box(q * i(2) - i(0.8), -4.3, -i(1.6), q * i(2) + i(0.8), 0.45, 0, 'galv_deck', 'its channel post', 'post'); K.collide = false; }
  K.box(-0.28, -0.4, i(0.05), 0.28, 0.4, i(4), 'panel_grey', 'its box', 'box'); K.box(-0.26, -0.38, i(4), 0.26, 0.38, i(4.1), 'panel_grey', 'its cover', 'box'); lever(w, K, 0.13, 0, i(4.1), 2.6, `the sump pump's starter, ${s.n}`, `SW-SUMP-${s.n}`, true); const lamp = `RUN-SUMP-${/^F/.test(s.n) ? 'FE50' : s.n}`; pilot(K, -0.12, 0.2, i(4.1), i(0.42), lamp); feed(w, lamp, `SW-SUMP-${s.n}`); feed(w, `SUMP ${s.n}`, `SW-SUMP-${s.n}`); feed(w, `SW-SUMP-${s.n}`, s.circuit);
}
