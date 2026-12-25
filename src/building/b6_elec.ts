// TOWER A: B6's and B5's power and lighting work (v2.17.2): the two motor control centres (M-A-150 rev 3), the wireways and feeders (E-A-3 rev 1), each motor's lock-out station, junction box and
//   flexible conduit (E-A-2 rev 1, E-A-130), the filters' switches, the temperature control panels, closet C's three panelboards (E-A-86, E-A-115), the casings' lights, switches and receptacles,
//   the sump pumps' starters.  Places and ways: data/tower_a/b6_power.json (tools/plans/b6_power.py).
//   Every handle and breaker is one of World.doors with a place in the plant (gen/door.ts), and w.feeds says what each feeds: motor <- lock-out <- its unit of the control centre <- that one's main.
//   ASSUMED (no maker's sheet at hand): the makers' forms and colours, the depths of cabinets, the conduits' sizes by the motors' power, the lighting circuits' conduits in the slabs (not built).
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import { World } from '../world/world';
import type { Plane } from '../world/cutgeom';
import { Kit } from '../gen/kit';
import { mover, type Door } from '../gen/door';
import { letter, textWidth } from '../gen/lettering';
import { inch as i, add, sub, dot, cross, len, unit, pipeRun, hangLater, OD } from '../gen/mep';
import P from '../../data/tower_a/b6_power.json';
import S from '../../data/tower_a/b6_schedules.json';

const O: V3 = [0, 0, 0], UP: V3 = [0, 1, 0], RED = 'valve_wheel', ON = 'black_paint', FACE: Record<string, V3> = { N: [0, 0, -1], S: [0, 0, 1], E: [1, 0, 0], W: [-1, 0, 0] };
const at = (p: number[]): V3 => [p[0], yOf(p[1]), p[2]];
/** a frame on a face: its middle, z to the right as one looks at it, y up, d out */
const front = (w: World, o: V3, d: V3, src: string, tag: string) => new Kit(w, { o, z: cross(UP, d), y: UP, d }, src, `elec:b6:${tag}`);
const text = (K: Kit, t: string, z: number, y: number, h: number, room: number, d: number, mat = 'enamel') => { const F = new Kit(K.w, { ...K.f, o: K.at(0, 0, d + i(0.07)) }, K.src, K.tag); letter(F, t, z, y, Math.min(h, room / textWidth(t)), i(0.07), mat, 'its letters', 'text', false, false, true); };
type Kind = 'switch' | 'breaker' | 'detector' | 'station' | 'reset';
/** a handle that turns by E: built standing ON about `p` in the frame `K`, it goes to OFF by `turns` about `axis` */
export function handle(w: World, K: Kit, z: number, y: number, d: number, build: (H: Kit) => void, axis: 'd' | 'z', turns: number, label: string, id: string, kind: Kind, on: boolean, system = 'E') {
  const b = new World('handle'), H = new Kit(b, { ...K.f, o: O }, K.src, K.tag); build(H); const p = K.at(z, y, d), m = mover(w, b, () => ({ p, yaw: 0 }));
  const q: Door = { leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: 1, open: on ? 1 : 0, target: on ? 1 : 0, label, locked: '', reach: 0.2, movers: [m], parts: m.parts, valve: { axis: axis === 'd' ? K.f.d : cross(K.f.d, K.f.y), turns, rest: 1 }, plant: { id, kind, system, normal: on } };
  w.doors.push(q);
}
/** a disconnect's handle: a lever on a round plate, up: on */
export const lever = (w: World, K: Kit, z: number, y: number, d: number, l: number, label: string, id: string, on: boolean) => {
  K.turn([z, y, d], 'd', [[0, i(1.1)], [i(0.12), i(1.1)]], 'satin_chrome', "its handle's plate", 'plate');
  handle(w, K, z, y, d + i(0.13), H => { H.turn(O, 'd', [[0, i(0.6)], [i(0.7), i(0.5)]], ON, "its handle's hub", 'handle'); H.box(-i(0.34), 0, i(0.7), i(0.34), i(l), i(1.05), RED, 'its handle', 'handle'); }, 'd', 0.25, label, id, 'switch', on);
};
/** a breaker's toggle: up: on */
const toggle = (w: World, K: Kit, z: number, y: number, d: number, wide: number, label: string, id: string, on: boolean) => {
  K.box(z - wide / 2, y - i(0.46), d, z + wide / 2, y + i(0.46), d + i(0.35), 'breaker', 'a circuit breaker', 'breaker');
  handle(w, K, z, y, d + i(0.36), H => { const c = Math.cos(Math.PI / 6), s = 0.5, a = i(0.16), l = i(0.62); H.prism(O, [0, 0, 1], UP, [1, 0, 0], [[0, -a], [l * c + a * s, l * s - a * c], [l * c - a * s, l * s + a * c], [0, a]], -Math.min(i(0.2), wide * 0.3), Math.min(i(0.2), wide * 0.3), 'enamel', "a breaker's toggle", 'toggle'); }, 'z', 1 / 6, label, id, 'breaker', on);
};
const feed = (w: World, to: string, from: string) => { w.feeds.push({ to, from }); };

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

interface Unit { unit: string; nameplate: string; equipment: string; hp: number | string; switch: string; note: string }
interface Mcc { bus: string; sketch: [string, number][][]; units: Unit[]; panel: [number, number, string][] }
interface Stand { unit: string; at: number[]; jbox: number; side: number[]; flex: number[][] | null; nipple?: number[][]; size: string; feeder: string }
interface Spot { at: number[]; out: number[]; foot: number | null }

export function buildElec(w: World): string {
  const errors: string[] = [];
  for (const m of P.mcc) mcc(w, m as never); P.tcp.forEach((t, k) => tcp(w, t as never, k)); for (const q of P.ways) wireway(w, q as never);
  for (const s of P.stands as unknown as Stand[]) stand(w, s); for (const f of P.filters) filter(w, f as never); closet(w); for (const r of P.rooms) room(w, r as never);
  for (const r of P.receptacles as unknown as (Spot & { n: string; circuit: string })[]) { const K = front(w, at(r.at), r.out as V3, `E-A-2 rev 1: a duplex receptacle, ${r.n}, circuit ${r.circuit}`, 'receptacle'); K.box(-i(1.4), -i(2.3), 0, i(1.4), i(2.3), i(1.7), 'conduit_paint', 'its box, on the surface', 'box'); duplex(K, 0, 0, i(1.7)); }
  for (const s of P.sumps) sump(w, s as never);
  for (const r of P.runs) {
    const pts = r.pts.map(at), T = pts.slice(1).map((q, k) => unit(sub(q, pts[k]))), d = i(OD[r.size]); pts[0] = add(pts[0], T[0], i(0.5)); const L = T.map((_, k) => len(sub(pts[k + 1], pts[k])));
    const rr = Math.max(1, Math.min(6, ...L.map((l, k) => (l - 0.03) / d / ((k > 0 ? 1 : 0) + (k < L.length - 1 ? 1 : 0) || 0.1)))), src = `E-A-3 rev 1: ${r.name.replace(/^LP /, 'the filter of ')}, ${r.size}" rigid conduit (its size ASSUMED by the load)`;
    try { mitred(w, [add(pts[0], T[0], -i(0.5)), pts[0]], d * 0.72, 'conduit_paint', `${src}: its locknut and bushing`, 'elec:b6:conduit:hub'); pipeRun(w, { src, tag: `elec:b6:conduit:${r.name.replace(/ /g, '_')}`, size: +r.size, ins: 0, mat: 'conduit_paint', pts, r: rr, what: 'rigid steel conduit', hang: 10 }); } catch (e) { errors.push(`${r.name}: ${(e as Error).message}`); }
  }
  if (errors.length) throw new Error(errors.join('\n'));
  return `${P.mcc.length} motor control centres, ${P.tcp.length} temperature control panels, 3 panelboards, ${P.stands.length} motors' lock-out stations, ${P.runs.length} conduits, ${w.doors.filter(d => d.plant && d.plant.kind !== 'valve').length} switches and breakers`;
}
function duplex(K: Kit, z: number, y: number, d: number) { for (const s of [-1, 1]) { K.box(z - i(0.62), y + s * i(0.78) - i(0.55), d, z + i(0.62), y + s * i(0.78) + i(0.55), d + i(0.08), 'enamel', 'an outlet', 'outlet'); for (const q of [-1, 1]) K.box(z + q * i(0.25) - i(0.05), y + s * i(0.78) - i(0.02), d + i(0.08), z + q * i(0.25) + i(0.05), y + s * i(0.78) + i(0.32), d + i(0.14), 'breaker', "an outlet's slot", 'outlet'); } }

function mcc(w: World, m: { id: string; name: string; x: number[]; z: number[]; face: string }) {
  const D = (S.mcc as unknown as Record<string, Mcc>)[m.name], d = FACE[m.face], W = m.x[1] - m.x[0], dep = m.z[1] - m.z[0], base = 0.33, K = front(w, [(m.x[0] + m.x[1]) / 2, yOf(242), m.face === 'N' ? m.z[0] : m.z[1]], d, `motor control centre ${m.name} (M-A-150 rev 3: ${D.bus}, seven sections, 9'-0" with an 18" pull box; its form ASSUMED)`, `mcc:${m.name}`), id = (u: string) => `${m.name}-${u}`;
  const E = i(1), sw = W / 7, main = id('MAIN'), hasMain = /BREAKER/.test(D.bus), lp = id('LP'); K.collide = true;
  K.box(-W / 2, 0, -dep, W / 2, base, -E, 'equip_blue', 'its 4" pad, painted (ASSUMED)', 'pad'); K.box(-W / 2, base, -dep, W / 2, base + 9, -E, 'panel_grey', 'its body', 'body'); K.collide = false;
  const src: Record<string, string> = {}; if (hasMain) feed(w, main, m.id === 'MCC-S' ? 'F-SPAL-3' : 'F-SPAR-1'); const bus = hasMain ? main : id('BUS'); if (!hasMain) feed(w, bus, 'F-SPAR-1');
  const plate = (z: number, y: number, a: string, b: string, room: number) => { K.box(z - room / 2 - i(0.2), y - i(0.62), 0, z + room / 2 + i(0.2), y + i(0.62), i(0.05), ON, 'its nameplate', 'plate'); text(K, a, z, b ? y + i(0.08) : y - i(0.2), i(0.4), room, i(0.05)); if (b) text(K, b, z, y - i(0.48), i(0.36), room, i(0.05)); };
  D.sketch.forEach((sec, k) => {
    const z0 = -W / 2 + k * sw, z1 = z0 + sw, g = i(0.1), all = sec.reduce((a, u) => a + u[1], 0); let y = base + i(84);
    K.box(z0 + g, base + i(90) + g, -E, z1 - g, base + 9 - g, 0, 'equip_paint', "its pull box's cover", 'cover'); K.box(z0 + g, base + g, -E, z1 - g, base + i(5.8), 0, 'equip_paint', "its bottom wireway's cover", 'cover'); K.box(z0 + g, base + i(84) + g, -E, z1 - g, base + i(90) - g, 0, 'equip_paint', "its bus's cover", 'cover');
    for (const [name, n] of sec) {
      const h = i(78) * n / all, y1 = y, y0 = y - h, u = D.units.find(q => q.unit === name)!, mid = (z0 + z1) / 2, who = u.equipment || (/SPARE|BLANK/.test(u.nameplate) ? u.nameplate : ''), yc = (y0 + y1) / 2; y = y0;
      K.box(z0 + g, y0 + g, -E, z1 - g, y1 - g, 0, 'equip_paint', `${name}, ${u.nameplate}${u.equipment ? ` (${u.equipment})` : ''}: its door`, 'door'); const hz = z1 - i(2.6), room = i(9);
      if (name === '1A') { plate(mid - i(1), y1 - i(2), 'INCOMING', hasMain ? '800 A MAIN' : '800 A BUS', room); if (hasMain) lever(w, K, hz, yc - i(1), 0, 4.2, `the main breaker of ${m.name}, 800 A`, main, true); continue; }
      if (name === '1B') { plate(mid - i(1), y1 - i(2), 'LIGHTING PANEL', 'DISCONNECT', room); lever(w, K, hz, yc - i(1), 0, 3, `the lighting panel's switch of ${m.name}`, lp, true); feed(w, lp, bus); continue; }
      if (name === '1C') { plate(mid, y1 - i(1.6), 'LIGHTING PANEL', '', room); for (const [c, amp, load] of D.panel) { const col = c % 2 ? -1 : 1, row = Math.floor((c - 1) / 2), cid = `${m.name}-LP-${c}`, spare = load === 'SPARE'; toggle(w, K, mid + col * i(2), y1 - i(3.6) - row * Math.min(i(1.4), (h - i(4.6)) / 6), 0, i(2.6), `${m.name}, lighting panel ${c}, ${amp} A: ${load.toLowerCase().replace(/(vs|tcp)/g, q => q.toUpperCase()).replace(/-s5/g, '-S5').replace(/-sl/g, '-SL')}`, cid, !spare); feed(w, cid, lp); if (/FILTER/.test(load)) src[load.replace(' FILTER', '')] = cid; } continue; }
      if (name === '1D') { plate(mid, y1 - i(2), 'TRANSFORMER 10 KVA', '480-120/208 V', i(12)); for (let j = 0; j < 7; j++) K.box(mid - i(5), y0 + i(3) + j * i(1), 0, mid + i(5), y0 + i(3.4) + j * i(1), i(0.12), 'panel_grey', 'its louvres', 'louvre'); continue; }
      if (u.nameplate === 'BLANK') continue;
      plate(mid - i(1.5), y1 - i(1.6), who ? `${name} ${who}` : name, '', room); lever(w, K, hz, yc + i(0.4), 0, Math.min(3, h * 12 * 0.3), u.nameplate === 'SPARE' ? `${m.name} ${name}, spare` : `${m.name} ${name}, ${u.equipment}${u.hp ? ` (${u.hp} hp)` : ''}`, id(name), u.nameplate !== 'SPARE'); feed(w, id(name), bus);
      const by = Math.max(y0 + i(2.2), yc - i(1.6));
      if (u.switch === 'MO') { K.turn([mid - i(5), by, 0], 'd', [[0, i(0.6)], [i(0.35), i(0.55)]], 'band_green', 'its START button', 'button'); K.turn([mid - i(2.8), by, 0], 'd', [[0, i(0.6)], [i(0.5), i(0.55)]], 'fa_red', 'its STOP button', 'button'); K.turn([mid - i(0.6), by, 0], 'd', [[0, i(0.5)], [i(0.55), i(0.36)]], 'fa_red', 'its pilot light', 'button'); }
      if (u.switch === 'HOA') { K.turn([mid - i(4), by, 0], 'd', [[0, i(0.9)], [i(0.15), i(0.9)]], ON, 'its HAND-OFF-AUTO selector', 'button'); K.box(mid - i(4.18), by - i(0.6), i(0.15), mid - i(3.82), by + i(0.6), i(0.6), 'enamel', "its selector's knob, at AUTO", 'button'); }
    }
  });
  FILTER_FROM.set(m.name, src);
}
const FILTER_FROM = new Map<string, Record<string, string>>();

function tcp(w: World, t: { units: string[]; x: number[]; z: number[]; face: string }, k: number) {
  const d = FACE[t.face], ew = t.face === 'E', W = ew ? t.z[1] - t.z[0] : t.x[1] - t.x[0], dep = ew ? t.x[1] - t.x[0] : t.z[1] - t.z[0], o: V3 = ew ? [t.x[1], yOf(242), (t.z[0] + t.z[1]) / 2] : [(t.x[0] + t.x[1]) / 2, yOf(242), t.face === 'N' ? t.z[0] : t.z[1]];
  const K = front(w, o, d, `temperature control panel of ${t.units.join(', ')} (E-A-3 rev 1; its form ASSUMED)`, `tcp:${k + 1}`), H = 6.6, b = 0.33, E = i(1), n = Math.max(1, Math.round(W / 2.2)), dw = W / n; K.collide = true;
  K.box(-W / 2, 0, -dep, W / 2, b, -E, 'equip_blue', 'its 4" pad, painted (ASSUMED)', 'pad'); K.box(-W / 2, b, -dep, W / 2, b + H, -E, 'equip_blue', 'its body', 'body'); K.collide = false;
  for (let j = 0; j < n; j++) { const z0 = -W / 2 + j * dw, z1 = z0 + dw; K.box(z0 + i(0.12), b + i(1), -E, z1 - i(0.12), b + H - i(1), 0, 'casing_cream', 'its door', 'door'); K.box(z1 - i(2.2), b + i(36), 0, z1 - i(1.6), b + i(41), i(0.7), 'satin_chrome', "its door's handle", 'handle'); }
  t.units.forEach((u, j) => {
    const g = W / t.units.length, c = -W / 2 + (j + 0.5) * g, room = Math.min(g - i(2), i(12)); K.box(c - room / 2 - i(0.2), b + i(71), 0, c + room / 2 + i(0.2), b + i(72.6), i(0.05), ON, 'a nameplate', 'plate'); text(K, u, c, b + i(71.45), i(0.7), room, i(0.05));
    const m = Math.max(1, Math.min(3, Math.floor((g - i(1)) / i(5)))); for (let q = 0; q < m; q++) { const z = c + (q - (m - 1) / 2) * i(5), y = b + i(64); if (Array.from({ length: n + 1 }, (_, e) => -W / 2 + e * dw).some(e => Math.abs(e - z) < i(2.2))) continue; K.turn([z, y, 0], 'd', [[0, i(1.75)], [i(0.5), i(1.75)]], ON, "a gauge's case", 'gauge'); K.turn([z, y, i(0.5)], 'd', [[0, i(1.5)], [i(0.06), i(1.5)]], 'gauge_face', "a gauge's dial", 'gauge'); K.prism([z, y, i(0.56)], [1, 0, 0], UP, [0, 0, 1], [[-i(0.3), -i(0.12)], [-i(0.12), -i(0.3)], [i(0.85), i(0.85)]], 0, i(0.06), ON, "a gauge's pointer", 'gauge'); }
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
function stand(w: World, s: Stand) {
  const d: V3 = s.flex ? [-s.side[0], 0, -s.side[2]] : [0, 0, 1], K = front(w, at(s.at), d, `${s.unit} (E-A-2 rev 1, E-A-130): its lock-out station and junction box, ${s.feeder}`, `stand:${s.unit}`), y = s.jbox - s.at[1], M = 'equip_blue', h = i(1.9), id = `LOS-${s.unit}`; K.collide = true;
  K.turn(O, 'y', [[0, i(2.4)], [i(0.4), i(2.4)]], 'cast_iron', 'its floor flange', 'flange'); K.turn(O, 'y', [[i(0.4), i(1.3)], [i(1.2), i(1.2)]], 'cast_iron', "its floor flange's hub", 'flange'); K.turn(O, 'y', [[i(1.2), i(0.95)], [y - h, i(0.95)]], M, 'its supporting pipe, 1 1/2"', 'pipe');
  K.box(-h, y - h, -h, h, y + h, h, 'cast_iron', 'its cast junction box', 'jbox'); K.turn(O, 'y', [[y + h, i(0.95)], [4.6, i(0.95)]], M, 'its conduit', 'pipe'); K.box(-i(1.7), 4.6, -i(1.4), i(1.7), 5.12, i(1.4), 'equip_blue', "the lock-out station's box", 'box'); K.turn(O, 'y', [[5.12, i(1.25)], [5.45, i(1.25)]], 'cast_iron', "the conduit's coupling", 'pipe'); K.collide = false;
  K.box(-i(1.55), 4.63, i(1.4), i(1.55), 5.09, i(1.46), 'fa_red', "the station's plate", 'plate'); text(K, s.unit, 0, 5.0, i(0.55), i(2.8), i(1.46)); text(K, 'LOCK-OUT', 0, 4.66, i(0.42), i(2.6), i(1.46));
  K.turn([0, 4.85, i(1.46)], 'd', [[0, i(0.85)], [i(0.15), i(0.85)]], 'satin_chrome', "its key switch's ring", 'plate');
  handle(w, K, 0, 4.85, i(1.62), H => { H.turn(O, 'd', [[0, i(0.5)], [i(0.4), i(0.45)]], ON, 'its key-operated stop', 'handle'); H.box(-i(0.12), -i(0.42), i(0.4), i(0.12), i(0.42), i(1.1), 'satin_chrome', 'its key', 'handle'); }, 'd', 0.25, `the lock-out of ${s.unit}`, id, 'switch', true); feed(w, s.unit, id);
  const [, side, num] = /^F-M(N|S)S5-(.+)$/.exec(s.feeder)!, U = (S.mcc as unknown as Record<string, Mcc>)[`MCC-M${side}-S5`].units, own = (u?: Unit) => !!u && (u.equipment !== '' && s.unit.startsWith(u.equipment) && !/^FP/.test(s.unit) || /^FP/.test(s.unit) && u.nameplate.endsWith(s.unit.replace('FP', 'ACS'))),
    // (E-A-2's feeder says the unit; where the control centre's schedule, M-A-150 rev 3, has the motor in another one, that one: E-S5-8 in 5D, not the spare 5B; FP-S5-3 in 7E, not 7B)
    un = `MCC-M${side}-S5-${own(U.find(u => u.unit === num)) ? num : U.find(own)?.unit ?? num}`; feed(w, id, un);
  if (s.flex) { const F0 = s.flex.map(at), sd = s.side as unknown as V3, a = add(at([s.at[0], s.jbox, s.at[2]]), sd, h), b = s.nipple ? at(s.nipple[0]) : F0[0], r = i(s.size === '0.75' ? 0.5 : s.size === '1' ? 0.62 : s.size === '1.5' ? 0.7 : 0.72); mitred(w, [a, b], r * 1.45, 'cast_iron', `${K.src}: its box's hub`, `${K.tag}:hub`); if (s.nipple) pipeRun(w, { src: K.src, tag: K.tag, size: +s.size, ins: 0, mat: M, pts: s.nipple.map(at), what: 'a conduit through the casing' }); // (its two ends square to the boxes: a short straight piece at each, a connector at the motor's)
    const q = F0[F0.length - 1], e = sub(F0[F0.length - 2], q), ax = [0, 1, 2].reduce((m, k) => Math.abs(e[k]) > Math.abs(e[m]) ? k : m, 0), n: V3 = [0, 0, 0]; n[ax] = Math.sign(e[ax]); const f0 = add(F0[0], sd, i(0.7)), f1 = add(q, n, i(1.6)), F = [F0[0], f0, ...F0.slice(1, -1).filter(v => dot(sub(v, f0), sd) > 0.02 && dot(sub(v, f1), n) > 0.02 && len(sub(v, f0)) > 0.04 && len(sub(v, f1)) > 0.04), f1, add(q, n, i(0.9))];
    mitred(w, [F[F.length - 1], q], r * 1.4, 'cast_iron', `${K.src}: the flexible conduit's connector`, `${K.tag}:hub`); mitred(w, F, r, 'rubber', `${K.src}: liquid-tight flexible conduit to the motor`, `${K.tag}:flex`); }
}

function filter(w: World, f: { unit: string; drive: number[]; box: number[]; out: number; axis: number; side: number }) {
  const b = f.box, c = [0, 1, 2].map(k => (b[k] + b[k + 3]) / 2), d: V3 = [0, 0, 0]; d[f.axis] = f.out; const o = at(c); o[f.axis] = f.out > 0 ? b[f.axis] : b[f.axis + 3]; const own = f.unit.startsWith('VS-S5-9') ? 'VS-S5-9A' : f.unit, dep = b[f.axis + 3] - b[f.axis]; void own;
  const K = front(w, o, d, `${f.unit} (E-A-2 rev 1): the switch of its roll filter's drive`, `filter:${f.unit}`), al = 2 - f.axis, hw = 0.19, hh = 0.27; K.box(-hw, -hh, 0, hw, hh, dep - i(0.2), 'conduit_paint', 'its box', 'box'); K.box(-hw, -hh, dep - i(0.2), hw, hh, dep - i(0.12), 'panel_grey', "its box's plate", 'box');
  toggleSwitch(w, K, 0, 0, dep - i(0.12), `the filter drive of ${f.unit}`, `SW-FILTER-${f.unit}`, true); feed(w, `FILTER ${f.unit}`, `SW-FILTER-${f.unit}`);
  for (const [, m] of FILTER_FROM) if (m[f.unit]) feed(w, `SW-FILTER-${f.unit}`, m[f.unit]);
  const e = [0, 1, 2].map(k => (f.drive[k] + f.drive[k + 3]) / 2), g = Math.sign(e[al] - c[al]) || 1, p = at(c); p[f.axis] += f.out * 0.02; const q: V3 = [...p]; p[al] += g * hw; const src = `${K.src}: its conduit to the drive`;
  if (Math.abs(e[1] - c[1]) < 0.3) { q[al] = g > 0 ? f.drive[al] : f.drive[al + 3]; mitred(w, [p, q], i(0.42), 'conduit_paint', src, `${K.tag}:conduit`); } else { q[al] = e[al]; const t: V3 = [...q]; t[1] = yOf(e[1] > c[1] ? f.drive[1] : f.drive[4]); mitred(w, [p, q, t], i(0.42), 'conduit_paint', src, `${K.tag}:conduit`); }
}
const toggleSwitch = (w: World, K: Kit, z: number, y: number, d: number, label: string, id: string, on: boolean) => { K.box(z - i(0.32), y - i(0.6), d, z + i(0.32), y + i(0.6), d + i(0.05), 'breaker', "its switch's slot", 'switch');
  handle(w, K, z, y, d + i(0.05), H => { const a = i(0.17), l = i(0.55), c = Math.cos(Math.PI / 6), s = 0.5; H.prism(O, [0, 0, 1], UP, [1, 0, 0], [[0, -a], [l * c + a * s, l * s - a * c], [l * c - a * s, l * s + a * c], [0, a]], -i(0.18), i(0.18), 'enamel', "its switch's toggle", 'toggle'); }, 'z', 1 / 6, label, id, 'switch', on); };

/** closet C: LPCSL5A, RPCSL5A and ERPCSL5A after E-A-115 rev 1's schedules (their circuits, breakers and mains), the telephone cabinet, the pull box over the riser's opening */
type Circuit = [n: number, amp: number, poles: 1 | 2 | 3, load: string];
const LTG = 'core and plenum lighting', MER = 'M.E.R. lighting', CR = 'core and M.E.R. lighting and receptacles', ST = 'stair and exit lighting', CMR = 'core and M.E.R. lighting and receptacles', XFER = 'main transfer switch control panel';
const LPC: Circuit[] = [[1, 20, 1, LTG], [2, 20, 1, MER], [3, 20, 1, LTG], [4, 20, 1, MER], [5, 20, 1, `${LTG}, spare`], [6, 20, 1, MER], [7, 20, 1, MER], [8, 20, 1, 'spare'], [9, 20, 1, MER], [10, 20, 1, 'spare'], [11, 20, 1, MER], [12, 20, 1, 'spare'], [13, 20, 1, 'spare'], [14, 20, 1, 'spare'], [15, 20, 1, 'spare'], [16, 20, 1, 'spare'], [17, 20, 1, 'spare'], [18, 20, 1, 'spare'], [19, 15, 3, 'condensate pit sump pump, north'], [20, 15, 3, 'condensate pit sump pump, south'], [21, 30, 3, 'spare'], [22, 50, 3, 'spare']];
const RPC: Circuit[] = [...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((n): Circuit => [n, 15, 1, CR]), [14, 20, 1, 'sump pump, freight elevator 50\'s pit'], [15, 15, 1, CR], ...[16, 17, 18, 19].map((n): Circuit => [n, 15, 1, 'spare']), [20, 50, 3, 'spare'], [21, 15, 1, 'spare'], [23, 15, 1, 'spare']];
const ERPC: Circuit[] = [[1, 15, 1, ST], [2, 15, 1, CMR], [3, 15, 1, ST], [4, 15, 1, CMR], [5, 15, 1, ST], ...[6, 7, 8, 9, 10].map((n): Circuit => [n, 15, 1, CMR]), [11, 15, 1, XFER], [12, 15, 1, 'spare'], [13, 15, 1, XFER], [14, 15, 1, 'spare'], [15, 15, 1, XFER], [16, 20, 2, 'smoke detector control panel'], [17, 15, 1, 'spare'], [18, 15, 1, ST], [19, 15, 1, 'spare'], [20, 15, 1, ST], [21, 15, 1, 'spare'], [22, 15, 1, ST], [23, 15, 1, 'spare']];
function closet(w: World) {
  const C = P.closet, s = "closet C, sub-level 5 (E-A-86 rev 1, E-A-115 rev 1)", mid = (a: number[]) => (a[0] + a[1]) / 2;
  panel(w, 'LPCSL5A', 'LPC', [mid(C.lpc), yOf(245), C.z[0]], [0, 0, 1], C.lpc[1] - C.lpc[0], C.z[1] - C.z[0], LPC, '480/277 V, 225 A mains, a 200 A fused switch', 'its main switch, 200 A', 'F-LCAL-5', s);
  panel(w, 'RPCSL5A', 'RPC', [mid(C.rpc), yOf(245), C.z[0]], [0, 0, 1], C.rpc[1] - C.rpc[0], C.z[1] - C.z[0], RPC, '120/208 V, 100 A mains, a 100 A switch with 70 A fuses', 'its main switch, 100 A', 'F-LCAL-15', s);
  panel(w, 'ERPCSL5A', 'ERPCSL5A', [C.erpc.x[0], yOf(245), mid(C.erpc.z)], [1, 0, 0], C.erpc.z[1] - C.erpc.z[0], C.erpc.x[1] - C.erpc.x[0], ERPC, '120/208 V, 100 A mains, a 70 A main breaker', 'its main breaker, 70 A', 'EMERGENCY', s);
  const T = front(w, [mid(C.tsc), yOf(245), C.z[0]], [0, 0, 1], `the telephone cabinet of ${s} (its form ASSUMED)`, 'panel:TSC'), W = C.tsc[1] - C.tsc[0]; T.collide = true; T.box(-W / 2, 0, 0, W / 2, 3.6, 0.5, 'plywood', 'its backboard and box', 'box'); T.collide = false; T.box(-W / 2 + i(0.3), i(0.3), 0.5, W / 2 - i(0.3), 3.6 - i(0.3), 0.5 + i(0.1), 'panel_grey', 'its cover', 'cover'); T.box(-i(5), 3.2, 0.5 + i(0.1), i(5), 3.32, 0.5 + i(0.15), ON, 'its nameplate', 'plate'); text(T, 'TELEPHONE', 0, 3.225, i(0.8), i(9), 0.5 + i(0.15));
  const [x0, y0, z0, x1, y1, z1] = C.box, B = new Kit(w, { o: [(x0 + x1) / 2, yOf(y0), (z0 + z1) / 2], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, `E-A-3 rev 1, E-A-86 rev 1: the cable support box over ${s} (its depth and height ASSUMED)`, 'elec:b6:pullbox'), hx = (x1 - x0) / 2, hz = (z1 - z0) / 2, H = y1 - y0; B.collide = true;
  B.box(-hx, 0, -hz, hx, H, hz - i(0.1), 'panel_grey', 'its body', 'body'); B.collide = false;
}
function panel(w: World, name: string, short: string, o: V3, d: V3, W: number, dep: number, C: Circuit[], volts: string, mainName: string, from: string, where: string) {
  const K = front(w, o, d, `panelboard ${name}, ${where}: ${volts} (its form ASSUMED)`, `panel:${name}`), H = 3.6, main = `${short}-MAIN`, f = dep - i(2.4), leaf = i(0.12); K.collide = true;
  K.box(-W / 2, 0, 0, W / 2, H, f - i(0.3), 'panel_grey', 'its box', 'box'); K.collide = false; K.box(-W / 2 + i(1), i(1), f - i(0.3), W / 2 - i(1), H - i(1), f, 'enamel', 'its dead front', 'front');
  for (const [z0, y0, z1, y1] of [[-W / 2, 0, -W / 2 + i(1), H], [W / 2 - i(1), 0, W / 2, H], [-W / 2 + i(1), 0, W / 2 - i(1), i(1)], [-W / 2 + i(1), H - i(1), W / 2 - i(1), H]]) K.box(z0, y0, f - i(0.3), z1, y1, dep - leaf - i(0.05), 'panel_grey', "its box's side", 'box');
  // the breakers in two columns, the odd numbers left; two and three poles tied by one handle
  const pitch = i(1.05), top = H - i(8), y: [number, number] = [top, top]; toggle(w, K, 0, H - i(4), f, i(5), `${name}, ${mainName}`, main, true); feed(w, main, from);
  for (const [n, amp, poles, load] of C) { const c = n % 2 ? 0 : 1, h = poles * pitch, yc = y[c] - h / 2; y[c] -= h; const id = `${short}-${n}`; toggle(w, K, (c ? 1 : -1) * i(2.6), yc, f, i(3.2), `${name} ${n}, ${amp} A${poles > 1 ? `, ${poles} poles` : ''}: ${load}`, id, load !== 'spare'); feed(w, id, main); text(K, String(n), (c ? 1 : -1) * i(5.2), yc - i(0.22), i(0.45), i(0.8), f, ON); }
  // its door, hinged at the left
  const b = new World('door'), L = new Kit(b, { ...K.f, o: O }, K.src, K.tag), Wd = W - i(0.1); L.box(0, i(0.05), -leaf, Wd, H - i(0.05), 0, 'equip_paint', 'its door', 'leaf'); L.box(Wd - i(2.2), H / 2 - i(1.4), 0, Wd - i(1.2), H / 2 + i(1.4), i(0.35), 'satin_chrome', "its door's lock and pull", 'leaf'); L.box(Wd / 2 - i(4.5), H - i(5), 0, Wd / 2 + i(4.5), H - i(3.2), i(0.05), ON, 'its nameplate', 'leaf'); text(L, name, Wd / 2, H - i(4.55), i(0.9), i(8), i(0.05));
  const p = K.at(-Wd / 2, 0, dep), m = mover(w, b, open => ({ p, yaw: -open * Math.PI * 0.54 })); w.doors.push({ leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: -1, open: 0, target: 0, label: `panel door, ${name}`, locked: '', reach: Wd, movers: [m], parts: m.parts });
}

/** a casing's inside: vaportight lights under its roof, their switch and a receptacle beside its door (E-A-2 rev 1) */
function room(w: World, r: { unit: string; circuit: string; receptacle: string; lights: number[][]; switch: Spot | null; sheet: boolean }) {
  const circuit = `CL-${r.unit}`, src = `${r.unit} (E-A-2 rev 1): a light in its casing, circuit ${r.circuit}, vaportight (its form ASSUMED)`;
  for (const l of r.lights) { const K = new Kit(w, { o: at(l), z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, 'elec:b6:light'); K.turn(O, 'y', [[-i(1.1), i(2.3)], [0, i(2.3)]], 'cast_iron', 'its box', 'box'); K.turn(O, 'y', [[-i(2), i(1.9)], [-i(1.1), i(1.9)]], 'cast_iron', 'its collar', 'box'); K.turn(O, 'y', [[-i(5.6), i(1.1)], [-i(4.8), i(1.55)], [-i(2), i(1.6)]], 'lamp', 'its glass globe', 'lamp'); w.emitter({ c: K.at(0, -i(5.9), 0), u: [i(1.2), 0, 0], v: [0, 0, i(1.2)], n: [0, -1, 0], lumens: 1600, color: [1.25, 0.93, 0.7], circuit, src, on: false }); }
  if (!r.switch) return; const s = r.switch, K = front(w, at(s.at), s.out as V3, `${r.unit} (E-A-2 rev 1): the switch of its casing's lights, circuit ${r.circuit}, and a receptacle, ${r.receptacle}${r.sheet ? '' : ' (its place ASSUMED)'}`, 'switch'), D = i(2), hw = 0.18, hh = 0.2, id = `SW-${circuit}`;
  K.box(-hw, -hh, i(0.05), hw, hh, D - i(0.1), 'conduit_paint', 'its box', 'box'); K.box(-hw, -hh, D - i(0.1), hw, hh, D, 'panel_grey', 'its plate', 'box'); toggleSwitch(w, K, -hw / 2, 0, D, `the lights in the casing of ${r.unit}`, id, false); duplex(K, hw / 2 + i(0.1), 0, D); feed(w, circuit, id); feed(w, id, r.circuit);
  if (s.foot !== null) K.turn([0, 0, D / 2], 'y', [[s.foot - s.at[1], i(0.42)], [-hh, i(0.42)]], 'conduit_paint', 'its conduit (from there in the slab: ASSUMED)', 'conduit');
}

function sump(w: World, s: { n: string; circuit: string; wall: Spot | null; post: number[] | null }) {
  const src = `the starter of the sump pump, ${s.n} (E-A-2 rev 1, E-A-115 rev 1: ${s.circuit}; its form ASSUMED)`; let K: Kit;
  if (s.wall) K = front(w, at(s.wall.at), s.wall.out as V3, src, 'sump'); else { const p = at(s.post!), d: V3 = [0, 0, p[2] < 0 ? 1 : -1]; K = front(w, [p[0], p[1] + 4.3, p[2]], d, src, 'sump'); K.collide = true; for (const q of [-1, 1]) K.box(q * i(2) - i(0.8), -4.3, -i(1.6), q * i(2) + i(0.8), 0.45, 0, 'galv_deck', 'its channel post', 'post'); K.collide = false; }
  K.box(-0.28, -0.4, i(0.05), 0.28, 0.4, i(4), 'equip_blue', 'its box', 'box'); K.box(-0.26, -0.38, i(4), 0.26, 0.38, i(4.1), 'equip_blue', 'its cover', 'box'); lever(w, K, 0.13, 0, i(4.1), 2.6, `the sump pump's starter, ${s.n}`, `SW-SUMP-${s.n}`, true); K.turn([-0.12, 0.2, i(4.1)], 'd', [[0, i(0.5)], [i(0.5), i(0.36)]], 'fa_red', 'its pilot light', 'button'); feed(w, `SUMP ${s.n}`, `SW-SUMP-${s.n}`); feed(w, `SW-SUMP-${s.n}`, s.circuit);
}
