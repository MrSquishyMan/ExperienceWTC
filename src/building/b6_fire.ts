// TOWER A: B6's and B5's fire alarm work (v2.17.3) as contract WTC-861.082 left it (Fire Alarm System Phase III, XL3 Conversion, 1999-2000: E-1 .. E-5, E-55, E-56, MXL-NT-B6): the XL3, XNET and
//   interface cabinets before columns 124 and 127, a smoke detector in each unit's duct and one in its casing between filter and coil, their conduits (rigid steel, 3/4") and red box covers with
//   the tower's white "1"; and what the originals have on the walls (E-A-98, E-A-107, E-A-130: horns, emergency station, telephone, the first smoke detection panel).
//   Places and ways: data/tower_a/b6_fire.json (tools/plans/b6_fire.py).
//   What it does (w.alarms; WTC-499.18 E-1's system operation, WTC-861.082 E-5's shut-down circuits): a supply's detector stops the supply fan; its duct's and its casing's together its return fan as
//   well; a return's stops the return fan and the supplies it feeds.  An alarm stays until the panel is reset.
//   ASSUMED (no maker's sheet at hand): the cabinets' colours, depths and fronts, the detectors' measures, the forms of the horns, station and telephone, the address on each housing.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import { World } from '../world/world';
import { Kit } from '../gen/kit';
import { letter, textWidth } from '../gen/lettering';
import { inch as i, sub, unit, len, pipeRun, OD } from '../gen/mep';
import { handle, lever, mitred } from './b6_elec';
import { handset, phoneBase, phoneCord, REST } from '../gen/phone';
import { mover } from '../gen/door';
import P from '../../data/tower_a/b6_fire.json';

const O: V3 = [0, 0, 0], UP: V3 = [0, 1, 0], RED = 'fa_red', BLK = 'black_paint', C82 = 'WTC-861.082', at = (p: number[]): V3 => [p[0], yOf(p[1]), p[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const front = (w: World, o: V3, d: V3, src: string, tag: string) => new Kit(w, { o, z: cross(UP, d), y: UP, d }, src, `fa:b6:${tag}`);
const text = (K: Kit, t: string, z: number, y: number, h: number, room: number, d: number, mat = 'enamel') => { const F = new Kit(K.w, { ...K.f, o: K.at(0, 0, d + i(0.07)) }, K.src, K.tag); letter(F, t, z, y, Math.min(h, room / textWidth(t)), i(0.07), mat, 'its letters', 'text', false, false, true); };
const plate = (K: Kit, t: string, z: number, y: number, h: number, room: number, d: number, mat = BLK, ink = 'enamel') => { K.box(z - room / 2 - i(0.25), y - h * 0.9, d, z + room / 2 + i(0.25), y + h * 0.9, d + i(0.06), mat, 'its nameplate', 'plate'); text(K, t, z, y - h / 2, h, room, d + i(0.06), ink); };
/** a little lamp that burns while `circuit` does (export.ts, WTCPlant): an alarm's, the power's, a trouble's */
const led = (K: Kit, z: number, y: number, d: number, r: number, circuit: string, mat = 'exit_red') => { K.turn([z, y, d], 'd', [[0, r * 1.35], [i(0.1), r * 1.35]], BLK, "a lamp's bezel", 'bezel'); K.turn([z, y, d + i(0.1)], 'd', [[0, r], [i(0.16), r * 0.8]], mat, `a lamp (${circuit})`, `glow:${circuit}`); };

/** the supplies a return fan feeds (M-A-2 rev 13, M-A-143: its duct's branches) */
const RETURNS: Record<string, string[]> = { 'ACR-S5-1': ['ACS-S5-1', 'VS-S5-2'], 'ACR-S5-2': ['ACS-S5-2'], 'ACR-S5-3': ['ACS-S5-3'], 'ACR-S5-5': ['ACS-S5-5'] };

/** round a duct's own corner: a conduit fitting's short turn instead of a bend */
const TIGHT = new Set(['5d-5f', '5g-005-048']);

export function buildFire(w: World): string {
  const errors: string[] = [], returnsOf = (u: string) => Object.keys(RETURNS).filter(r => RETURNS[r].includes(u));
  for (const d of P.devices as { n: string; unit: string; kind: string; at: number[]; out?: number[]; roof?: number }[]) {
    const id = `SD-${d.n}`, casing = d.kind === 'casing', label = `smoke detector ${d.n}, ${casing ? 'casing' : 'duct'} of ${d.unit}`;
    if (casing) {
      const src = `${C82} E-3, E-55 detail C, E-56 detail A: ${label}, between filter and coil`, K = new Kit(w, { o: at(d.at), z: [1, 0, 0], y: [0, 0, 1], d: [0, -1, 0] }, src, 'fa:b6:detector');
      K.turn(O, 'd', [[0, i(2.4)], [i(0.55), i(2.4)]], 'enamel', 'its mounting base', 'base'); led(K, 0, i(1.98), i(0.55), i(0.09), id); head(w, K, 0, 0, i(0.55), i(1.72), label, id);
      const B = new Kit(w, { o: at([d.at[0], d.roof!, d.at[2]]), z: [1, 0, 0], y: UP, d: [0, 0, 1] }, `${src}: its pull box on the roof`, 'fa:b6:box'); B.turn(O, 'y', [[0, i(2)], [i(2.13), i(2)]], 'conduit_paint', 'a 4" box, 2 1/8" deep', 'box'); B.turn(O, 'y', [[i(2.13), i(2.05)], [i(2.21), i(2.05)]], RED, 'its red cover', 'cover');
    } else {
      const K = front(w, at(d.at), d.out as V3, `${C82} E-3, E-55 detail D: ${label}`, 'detector'), W = 0.22, H = 0.58;
      K.box(-W + i(0.2), -H + i(0.2), 0.004, W - i(0.2), H - i(0.2), 0.02, 'rubber', 'its gasket', 'gasket'); K.box(-W, -H, 0.02, W, H, i(2.5), 'enamel', 'its housing, two sampling tubes into the duct', 'housing');
      K.turn([0, 0.12, i(2.5)], 'd', [[0, i(2.4)], [i(0.5), i(2.4)]], 'enamel', 'its base', 'base'); led(K, 0, -0.17, i(2.5), i(0.13), id); plate(K, d.n, 0, -0.29, i(0.55), i(3.4), i(2.5)); plate(K, d.unit, 0, -0.41, i(0.55), i(3.4), i(2.5)); head(w, K, 0, 0.12, i(3), i(1.9), label, id);
    }
    const back = returnsOf(d.unit); w.alarms.push({ id, unit: d.unit, casing, stops: [d.unit, ...(RETURNS[d.unit] ?? [])], cross: back });
  }
  const dropped = new Set(P.runs.map(r => /^(\w+)-(?:\d{3}-\d{3}|TD)$/.exec(r.name)?.[1]).filter(Boolean));
  for (const b of P.boxes) {
    const down = dropped.has(b.n), K = new Kit(w, { o: at(b.at), z: [1, 0, 0], y: down ? [0, 0, -1] : [0, 0, 1], d: down ? UP : [0, -1, 0] }, `${C82} E-3, E-1 note 11: a pull box, 4 11/16" square, its cover red with the tower's number`, 'fa:b6:box'), h = i(2.34), t = i(1.06);
    K.box(-h, -h, -t, h, h, t, 'conduit_paint', 'its box', 'box'); K.box(-h, -h, t, h, h, t + i(0.08), RED, 'its cover', 'cover'); text(K, '1', 0, -i(1), i(2), i(2), t + i(0.08)); for (const s of [-1, 1]) K.turn([s * i(1.9), s * i(1.9), t + i(0.08)], 'd', [[0, i(0.17)], [i(0.08), i(0.12)]], 'satin_chrome', "its cover's screw", 'cover');
  }
  cabinets(w); walls(w);
  for (const r of [...P.own, ...P.runs]) {
    const own = !/^\w+-|loops|motor|power/.test(r.name) || P.own.some(q => q.name === r.name), pts = r.pts.map(at), d = i(OD[r.size as '2']), T = pts.slice(1).map((q, k) => unit(sub(q, pts[k]))), L = T.map((_, k) => len(sub(pts[k + 1], pts[k])));
    const src = `${C82} ${own ? "E-3's elevation A-A" : /motor|power/.test(r.name) ? 'E-2, E-3' : 'E-3'}: ${r.name}, ${r.size === '1.25' ? '1 1/4' : r.size === '0.75' ? '3/4' : r.size}" galvanized steel conduit`, tag = `fa:b6:conduit:${r.name.replace(/[ ,]+/g, '_')}`;
    const rr = Math.max(1, Math.min(TIGHT.has(r.name) ? 1.2 : 4.3, ...L.map((l, k) => (l - 0.03) / d / ((k > 0 ? 1 : 0) + (k < L.length - 1 ? 1 : 0) || 0.1))));
    try { if (own && L.length === 1 && L[0] < 0.4) { mitred(w, pts, d / 2, 'conduit_paint', src, tag); continue; } pipeRun(w, { src, tag, size: +r.size, ins: 0, mat: 'conduit_paint', pts, r: rr, what: 'galvanized steel conduit', hang: own ? undefined : 10, collide: false } as never); } catch (e) { errors.push(`${r.name}: ${(e as Error).message}`); }
  }
  if (errors.length) throw new Error(errors.join('\n'));
  return `${P.devices.length} smoke detectors, ${P.boxes.length} pull boxes, ${P.cabinets.length} cabinets, ${P.runs.length} conduits of the fire alarm`;
}

/** a detector's head: E tries it with the magnet (the head answers by a 1/16 turn); it stays in alarm until the panel is reset */
function head(w: World, K: Kit, z: number, y: number, d: number, r: number, label: string, id: string) {
  handle(w, K, z, y, d, H => { H.turn(O, 'd', [[0, r], [i(0.6), r]], 'enamel', 'its head', 'head'); H.turn(O, 'd', [[i(0.6), r * 0.8], [i(0.95), r * 0.8]], BLK, "its head's screen, all round", 'head'); H.turn(O, 'd', [[i(0.95), r * 0.92], [i(1.25), r * 0.7]], 'enamel', "its head's cap", 'head'); H.box(-i(0.1), r * 0.3, i(1.25), i(0.1), r * 0.62, i(1.3), BLK, 'the mark for the magnet', 'head'); }, 'd', 1 / 16, label, id, 'detector', false, 'FA');
}

/** v2.19.8 (the user: "Strut mounts for cabinets are very low poly"): a length of 1 5/8" strut channel, its open side out, slotted, an anchor's head in it near each end */
function strut(w: World, x0: number, y0: number, x1: number, y1: number, zb: number, src: string) {
  const along = x1 - x0 > y1 - y0, L = along ? x1 - x0 : y1 - y0, K = new Kit(w, { o: [(x0 + x1) / 2, yOf((y0 + y1) / 2), zb - 0.133], z: along ? [1, 0, 0] : [0, 1, 0], y: along ? UP : [-1, 0, 0], d: [0, 0, 1] }, `${src}: the channels the cabinets hang on, across the columns' block (ASSUMED)`, 'fa:b6:cabinet:channel');
  const h = i(0.8125), t = i(0.105), D = 0.131, m = 'galv_deck', W = 'a strut channel, 1 5/8"'; K.box(-L / 2, -h, 0, L / 2, h, t, m, `${W}: its back`, 'web');
  for (const s of [-1, 1]) { const b = (p: number, q: number, d0: number, d1: number, what: string) => K.box(-L / 2, Math.min(s * p, s * q), d0, L / 2, Math.max(s * p, s * q), d1, m, `${W}: ${what}`, 'flange'); b(h - t, h, t, D, 'its side'); b(h - i(0.375), h - t, D - t, D, 'its lip'); b(h - i(0.375), h - i(0.27), D - i(0.375), D - t, 'its lip, turned in'); }
  const n = Math.floor(L * 6); for (let k = 0; k < n; k++) { const z = (k - (n - 1) / 2) * i(2); K.box(z - i(0.56), -i(0.28), t, z + i(0.56), i(0.28), t + i(0.07), BLK, `${W}: a slot`, 'slot'); }
  for (const s of [-1, 1]) for (const e of L > 6 ? [0.45, L / 4] : [0.45]) { const z = s * (L / 2 - e); K.turn([z, 0, t], 'd', [[i(0.07), i(0.52)], [i(0.16), i(0.52)]], 'satin_chrome', "its anchor's washer", 'bolt'); K.prism([z, 0, 0], [1, 0, 0], UP, [0, 0, 1], Array.from({ length: 6 }, (_, k): [number, number] => [i(0.4) * Math.cos(k * Math.PI / 3), i(0.4) * Math.sin(k * Math.PI / 3)]), t + i(0.16), t + i(0.48), 'satin_chrome', "its anchor's nut", 'bolt'); }
}
/** a printed board on its standoffs: its parts by a fixed rule (chips, relays, terminal strips where the sheet has them) */
function board(K: Kit, z0: number, y0: number, z1: number, y1: number, d: number, what: string, strips = 1, free?: number[]) {
  const W = z1 - z0, H = y1 - y0, t = i(0.09), f = d + i(0.35), q = i(0.22); K.box(z0, y0, f, z1, y1, f + t, 'chw_green', what, 'board'); for (const a of [z0 + q, z1 - q]) for (const b of [y0 + q, y1 - q]) K.turn([a, b, 0], 'd', [[d, i(0.12)], [f, i(0.12)]], 'brass', "its board's standoff", 'board');
  const u = f + t; if (strips) for (const s of [z0 + i(0.45), z1 - i(0.45)]) { if (W < i(3) && s > z0 + W / 2) continue; K.box(s - i(0.22), y0 + H * 0.12, u, s + i(0.22), y1 - H * 0.12, u + i(0.42), 'conduit_paint', 'its terminal strip', 'board'); const n = Math.max(2, Math.floor(H * 0.76 / i(0.55))); for (let k = 0; k < n; k++) { const y = y0 + H * 0.12 + (k + 0.5) * H * 0.76 / n; K.box(s - i(0.1), y - i(0.09), u + i(0.42), s + i(0.1), y + i(0.09), u + i(0.46), 'brass', 'a terminal', 'board'); } }
  const a0 = z0 + i(strips ? 1.1 : 0.4), a1 = z1 - i(strips && W >= i(3) ? 1.1 : 0.4), nx = Math.max(1, Math.floor((a1 - a0) / i(1.25))), ny = Math.max(1, Math.floor(H / i(1.3))); for (let p = 0; p < nx; p++) for (let r = 0; r < ny; r++) { const k = (p * 7 + r * 5 + nx) % 6; if (k === 5) continue; const z = a0 + (p + 0.5) * (a1 - a0) / nx, y = y0 + (r + 0.5) * H / ny, hz = Math.min(i(k < 2 ? 0.48 : 0.22), (a1 - a0) / nx * 0.42), hy = i(k < 2 ? 0.17 : k === 2 ? 0.4 : 0.24); if (free && z + hz > free[0] && z - hz < free[2] && y + hy > free[1] && y - hy < free[3]) continue; K.box(z - hz, y - hy, u, z + hz, y + hy, u + i(k === 2 ? 0.55 : k < 2 ? 0.14 : 0.3), k === 2 ? 'gauge_face' : k === 4 ? 'aluminum' : BLK, k === 2 ? 'a relay' : 'a chip', 'board'); }
}
/** a sealed battery with its two terminals */
const battery = (K: Kit, z0: number, y0: number, z1: number, y1: number, d0: number, d1: number) => { K.box(z0, y0, d0, z1, y1, d1, 'breaker', 'a battery, BTX-1 (MXL-NT-B6)', 'battery'); K.box(z0 + i(0.5), y0 + (y1 - y0) * 0.3, d1, z1 - i(0.5), y0 + (y1 - y0) * 0.62, d1 + i(0.08), 'gauge_face', "its battery's label", 'battery'); for (const s of [0, 1]) K.box((s ? z1 - i(1) : z0 + i(0.5)), y1, d1 - i(1), (s ? z1 - i(0.5) : z0 + i(1)), y1 + i(0.35), d1 - i(0.6), s ? RED : BLK, "its battery's terminal", 'battery'); };

function cabinets(w: World) {
  const [zb, zf] = P.depth, dep = zf - zb, src = `${C82} E-3, plan and elevation A-A`;
  for (const [x0, y0, x1, y1] of [[28.5, 244.9, 44.75, 245.035], [28.5, 247.4, 44.75, 247.535], [34.6, 243.2, 41.5, 243.335], [34.6, 244.2, 41.5, 244.335], [44.5, 242, 44.635, 244.9], [44.5, 245.035, 44.635, 247.4]]) strut(w, x0, y0, x1, y1, zb, src);
  for (const t of [...P.troughs, { x: [28.35, 28.868], y: [245.59, 246.09] }, { x: [28.35, 28.868], y: [244.58, 245.08] }]) {
    const K = front(w, [(t.x[0] + t.x[1]) / 2, yOf(t.y[0]), zb], [0, 0, 1], `${src}: a 6" x 6" wireway`, 'cabinet:wireway'), hx = (t.x[1] - t.x[0]) / 2, H = t.y[1] - t.y[0]; K.box(-hx, 0, 0, hx, H, dep - i(0.08), 'panel_grey', 'its trough', 'body'); K.box(-hx + i(0.1), i(0.1), dep - i(0.08), hx - i(0.1), H - i(0.1), dep, 'panel_grey', 'its cover', 'body');
    for (const a of [-1, 1]) for (const e of [-1, 1]) K.slotted([a * (hx - i(0.7)), H / 2 + e * (H / 2 - i(0.7)), dep], 1, i(0.26), 'satin_chrome', "its cover's screw", 'body');
  }
  for (const c of P.cabinets) {
    const W = c.x[1] - c.x[0], H = c.y[1] - c.y[0], hw = W / 2, K = front(w, [(c.x[0] + c.x[1]) / 2, yOf(c.y[0]), zb], [0, 0, 1], `${src}: cabinet ${c.n}`, `cabinet:${c.n}`), F = dep, g = i(0.25), T = i(0.08), B0 = F - i(0.14), x3 = c.n.startsWith('XL3');
    // its back box, open before; v2.19.8 (the user: "Cabinets not openable, most non-functioning ... add detailing"): what is in it after Siemens' MXL-NT-B6 (XNET 1 and 2, the interface cabinet), the XL3's own and NTC-X4's ASSUMED
    K.collide = true; K.box(-hw, 0, 0, hw, H, T, RED, 'its back box', 'body'); for (const s of [-1, 1]) K.box(s < 0 ? -hw : hw - T, 0, T, s < 0 ? -hw + T : hw, H, B0, RED, 'its back box, its side', 'body'); for (const y of [0, H - T]) K.box(-hw + T, y, T, hw - T, y + T, B0, RED, y ? 'its back box, its top' : 'its back box, its bottom', 'body'); K.collide = false;
    K.box(-hw + i(0.7), i(0.7), T + i(0.3), hw - i(0.7), H - i(0.7), T + i(0.36), 'panel_grey', 'its back plate', 'body'); for (const a of [-1, 1]) for (const e of [i(1.2), H - i(1.2)]) K.turn([a * (hw - i(1.2)), e, 0], 'd', [[T, i(0.3)], [T + i(0.3), i(0.3)]], 'satin_chrome', "its back plate's stud", 'body');
    const P0 = T + i(0.36), wins: [number, number, number][] = [];   // half width, y0, y1
    if (c.n === 'XL3-1' || c.n === 'XL3-2') wins.push([i(5), H - i(15.6), H - i(9.8)]); if (c.n === 'XL3-3') for (const y of [0.13, 0.5, 0.9]) wins.push([i(9.3), H * y - i(1.9), H * y + i(1.9)]); if (c.n === 'XNET-1') wins.push([i(8), H - i(15), H - i(5.4)]);
    // the door: a sheet with its windows, hinged at its left, a lock at its right
    const hz = -hw + i(0.1), zc = -hz;   // the hinge; the door's middle from it
    handle(w, K, hz, 0, F, D => {
      const L0 = zc - hw + g, L1 = zc + hw - g, d0 = -i(0.12), put = (y0: number, y1: number) => { if (y1 - y0 > 1e-3) D.box(L0, y0, d0, L1, y1, 0, RED, 'its door', 'door'); }; let y = g; for (const [h, a, b] of wins) { put(y, a); D.box(L0, a, d0, zc - h, b, 0, RED, 'its door', 'door'); D.box(zc + h, a, d0, L1, b, 0, RED, 'its door', 'door'); for (const [p, q, r, s] of [[-h, a, h, a + i(0.3)], [-h, b - i(0.3), h, b], [-h, a + i(0.3), -h + i(0.3), b - i(0.3)], [h - i(0.3), a + i(0.3), h, b - i(0.3)]]) D.box(zc + p, q, 0, zc + r, s, i(0.1), BLK, 'the frame of its window', 'window'); y = b; } put(y, H - g);
      for (const q of [0.2, 0.8]) D.turn([0, H * q, 0], 'y', [[-i(1.2), i(0.14)], [i(1.2), i(0.14)]], 'satin_chrome', "its door's hinge", 'door'); D.box(L1 - i(0.5), g + i(0.4), -i(0.6), L1 - i(0.4), H - g - i(0.4), d0, RED, "its door's turned edge", 'door');
      const lz = L1 - i(1.15), ly = H / 2; D.turn([lz, ly, 0], 'd', [[0, i(0.5)], [i(0.12), i(0.5)]], 'satin_chrome', "its door's lock", 'lock'); D.box(lz - i(0.04), ly - i(0.22), i(0.12), lz + i(0.04), ly + i(0.22), i(0.2), BLK, "its lock's keyway", 'lock'); D.box(lz - i(0.25), ly - i(0.25), -i(0.7), lz + i(0.9), ly + i(0.25), -i(0.6), 'satin_chrome', "its lock's cam", 'lock');
      const M = new Kit(D.w, { ...D.f, o: D.at(zc, 0, 0) }, D.src, D.tag);
      if (c.n === 'XL3-1' || c.n === 'XL3-2') plate(M, `XL3 CAB. ${c.n[4]}`, 0, H - i(4), i(1), i(12), 0); if (c.n === 'XL3-3') plate(M, 'XL3 CAB. 3', 0, H * 0.7, i(1), i(12), 0); if (c.n === 'XNET-1') plate(M, 'FIRE ALARM', 0, H - i(2.6), i(1.4), i(14), 0, 'enamel', RED);
      if (c.n === 'XNET-2') plate(M, 'XNET CAB. 2', 0, H - i(4), i(1), i(12), 0, 'enamel', RED); if (c.n === 'INTERFACE') plate(M, 'MER INTERFACE CABINET', 0, H - i(4), i(1), i(19), 0); if (c.n === 'NTC-X4') plate(M, 'NTC-X4', 0, H - i(3), i(0.9), i(8), 0, 'enamel', RED);
    }, [0, 1, 0], 0.31, `the fire alarm's cabinet ${c.n}`, `FA-DOOR-${c.n}`, 'cover', false, 'FA');
    if (c.n === 'XNET-1' || c.n === 'XNET-2') {   // MXL-NT-B6, enclosures 1 and 2: read off its internal view (908 x 1422 of its scan's points)
      const one = c.n === 'XNET-1', Z = (x: number) => -hw + x / 908 * W, Y = (y: number) => H - y / 1422 * H;
      board(K, Z(167), Y(423), Z(653), Y(48), P0, one ? "MMB-1, the main board" : 'PSR-1, the remote power supply', 1, [Z(345), Y(405), Z(499), Y(353)]); for (let k = 0; k < 6; k++) K.box(Z(345 + k * 27), Y(405), P0 + i(0.44), Z(364 + k * 27), Y(353), P0 + i(1.1), 'gauge_face', "its board's relays", 'board');
      for (let k = 0; k < 3; k++) { const x0 = 120 + k * 264.5, A = Z(x0), B = Z(x0 + 162), y0 = Y(1113), y1 = Y(463); K.box(A, y0, P0, B, y1, P0 + i(0.12), 'aluminum', `MOM-4-${k + (one ? 1 : 4)}, a card cage`, 'board'); for (const y of [y0, y1 - i(0.6)]) K.box(A, y, P0 + i(0.12), B, y + i(0.6), P0 + i(1), 'aluminum', "its card cage's end", 'board'); for (const [s, q] of [[A + i(0.5), 0], [B - i(0.5), 0], [(A + B) / 2 - i(0.7), 1], [(A + B) / 2 + i(0.7), 1]] as [number, number][]) if (q) K.box(s - i(0.05), y0 + i(0.9), P0 + i(0.12), s + i(0.05), y1 - i(0.9), P0 + i(2.6), 'chw_green', 'a card in its slot', 'board'); else for (const [a, b] of [[0.06, 0.44], [0.56, 0.94]]) K.box(s - i(0.25), y0 + (y1 - y0) * a + i(0.2), P0 + i(0.12), s + i(0.25), y0 + (y1 - y0) * b - i(0.2), P0 + i(0.6), 'conduit_paint', "its card cage's terminals", 'board'); }
      for (const x of [73, 331]) battery(K, Z(x), i(0.72), Z(x + 251), Y(1233), P0, F - i(0.9)); K.box(Z(696), i(0.72), P0, Z(877), Y(1190), P0 + i(2.6), 'aluminum', one ? 'MPS-6, the power supply' : 'MPS-12, the power supply', 'board'); K.box(Z(715), i(1.3), P0 + i(2.6), Z(858), i(2.2), P0 + i(2.64), 'gauge_face', "its power supply's label", 'board');
      for (const [x, y0, y1, r, m] of [[60, 1200, 60, 0.32, 'rubber'], [100, 1050, 440, 0.2, RED], [845, 1150, 60, 0.3, 'rubber'], [870, 1000, 300, 0.12, RED]] as [number, number, number, number, string][]) K.turn([Z(x), 0, P0 + i(0.7)], 'y', [[Y(y0), i(r)], [Y(y1), i(r)]], m, 'its wires, laced', 'wire'); K.turn([0, Y(442), P0 + i(1.36)], 'z', [[Z(62), i(0.3)], [Z(846), i(0.3)]], 'rubber', 'its wires, laced', 'wire');
    }
    if (c.n === 'INTERFACE') {   // enclosure 3: PS-24, MOI-7 and five MOD-16 in row A; SM-31 terminals and SR-35 relays in rows B to D
      const Z = (x: number) => -hw + (x - 20) / 948 * W, Y = (y: number) => H - (y - 70) / 1422 * H, put = (x0: number, y0: number, x1: number, y1: number, n: string) => board(K, Z(x0), Y(y1), Z(x1), Y(y0), P0, n); put(88, 190, 139, 383, 'PS-24, a power supply'); put(188, 190, 343, 383, 'MOI-7, the interface module'); for (let k = 0; k < 5; k++) put(400 + k * 100, 190, 478 + k * 100, 383, `MOD-16-${k + 1}, sixteen outputs`);
      let r = 0, s = 0; for (const [y, a, b] of [[470, 3, 3], [742, 3, 3], [1003, 1, 1]]) { for (let k = 0; k < a; k++) { const x = 97 + k * 123; K.box(Z(x), Y(y + 192), P0, Z(x + 58), Y(y), P0 + i(0.6), 'conduit_paint', `SM-31-${++s}, a terminal strip`, 'board'); for (let q = 0; q < 16; q++) K.box(Z(x + 12), Y(y + 14 + q * 11.2), P0 + i(0.6), Z(x + 46), Y(y + 8 + q * 11.2), P0 + i(0.64), 'brass', 'a terminal', 'board'); } for (let k = 0; k < b; k++) put(548 + k * 123.5, y, 630 + k * 123.5, y + 192, `SR-35-${++r}, eight relays`); }
      for (const [x, m] of [[905, RED], [935, 'rubber']] as [number, string][]) K.turn([Z(x), 0, P0 + i(0.6)], 'y', [[Y(1200), i(0.25)], [Y(120), i(0.25)]], m, 'its wires, laced', 'wire'); K.turn([0, Y(120), P0 + i(1.1)], 'z', [[Z(100), i(0.25)], [Z(920), i(0.25)]], 'rubber', 'its wires, laced', 'wire');
    }
    if (c.n === 'XL3-1' || c.n === 'XL3-2') {   // the first computer panel, kept: its display module behind the window, its cards, its supply and batteries
      const y1 = H - i(9.6), y0 = H - i(15.8); K.box(-i(6), y0, P0, i(6), y1, F - i(1.3), 'equip_paint', 'its display module', 'board'); const f = F - i(1.3), Q = c.n === 'XL3-1'; K.box(-i(4.4), y1 - i(2.4), f, i(4.4), y1 - i(0.8), f + i(0.05), 'gauge_face', 'its display', 'board'); text(K, Q ? '1 WTC B6 MER' : 'XL3 SYSTEM', 0, y1 - i(1.9), i(0.6), i(8), f + i(0.05), BLK);
      led(K, -i(2.5), y1 - i(3.4), f, i(0.16), 'FA-POWER', 'lamp'); text(K, 'POWER', -i(2.5), y1 - i(4.3), i(0.34), i(2.4), f); led(K, i(2.5), y1 - i(3.4), f, i(0.16), 'FA-ALARM'); text(K, 'ALARM', i(2.5), y1 - i(4.3), i(0.34), i(2.4), f);
      board(K, -hw + i(1.6), H - i(8.8), hw - i(1.6), H - i(1.4), P0, 'its processor'); for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const cw = (W - i(3.4)) / 4, z = -hw + i(1.7) + (k + 0.5) * cw, y = H - i(24) - r * i(7.6); board(K, z - cw * 0.44, y, z + cw * 0.44, y + i(6.8), P0, `its module ${r * 4 + k + 1}`); }
      for (const s of [-1, 1]) battery(K, s < 0 ? -hw + i(1.6) : i(0.3), i(0.72), s < 0 ? -i(0.3) : hw - i(1.6), i(7.4), P0, F - i(0.9)); for (const s of [-1, 1]) K.turn([s * (hw - i(1.05)), 0, P0 + i(0.8)], 'y', [[i(8), i(0.3)], [H - i(1.6), i(0.3)]], s < 0 ? 'rubber' : RED, 'its wires, laced', 'wire');
    }
    if (c.n === 'XL3-3') for (const q of [0.13, 0.5, 0.9]) { const y = H * q, n = 8, cw = i(18.4) / n; for (let k = 0; k < n; k++) { const z = (k - (n - 1) / 2) * cw; K.box(z - cw * 0.46, y - i(2.5), P0, z + cw * 0.46, y + i(2.5), F - i(1.4), 'equip_paint', 'a zone module', 'board'); K.box(z - cw * 0.3, y - i(1.4), F - i(1.4), z + cw * 0.3, y - i(0.6), F - i(1.36), 'gauge_face', "its zone module's label", 'board'); const U = P.devices[(Math.round((0.9 - q) * 2.6) * n + k) % P.devices.length]; led(K, z, y + i(0.9), F - i(1.4), i(0.13), `SD-${U.n}`); } }
    if (c.n === 'NTC-X4') { board(K, -hw + i(1.6), H * 0.42, hw - i(1.6), H - i(1.4), P0, 'the network transponder'); K.box(-hw + i(2), i(1.4), P0, hw - i(2), H * 0.34, P0 + i(2.2), 'aluminum', 'its power supply', 'board'); }
    if (c.n === 'XNET-1') {   // its main board's annunciator (MXL's MKB): the display, the lamps, the keys ACKNOWLEDGE, SILENCE and RESET, within reach once the door is open
      w.sounders.push({ kind: 'panel', of: 'FA-ALARM', at: K.at(0, H - i(10), F) });
      const f = F - i(1.1); K.box(-i(7.4), H - i(14.6), f - i(0.5), i(7.4), H - i(5.8), f, 'equip_paint', 'its annunciator', 'window'); K.box(-i(6.4), H - i(8.6), f, i(6.4), H - i(6.4), f + i(0.05), 'gauge_face', 'its display, 2 lines', 'window'); text(K, '1 WTC B6 LEVEL MER', 0, H - i(7.5), i(0.55), i(11), f + i(0.05), BLK); text(K, 'XNET / MER INTERFACE', 0, H - i(8.4), i(0.55), i(11), f + i(0.05), BLK);
      ([['ALARM', 'FA-ALARM', 'exit_red'], ['POWER', 'FA-POWER', 'lamp'], ['TROUBLE', 'FA-TROUBLE', 'exit_red'], ['SILENCED', 'FA-SILENCED', 'exit_red']] as [string, string, string][]).forEach(([t, k, m], n) => { const z = -i(5.4) + n * i(3.6); led(K, z, H - i(9.9), f, i(0.18), k, m); text(K, t, z, H - i(11), i(0.36), i(3), f); });
      ([['ACK', 'FA-ACK', 'ack', "the panel's ACKNOWLEDGE key", 'gauge_face'], ['SILENCE', 'FA-SILENCE', 'silence', "the panel's SILENCE key, for the horns", 'gauge_face'], ['RESET', 'FA-RESET', 'reset', 'the fire alarm panel, XNET', 'belt_guard']] as [string, string, 'ack' | 'silence' | 'reset', string, string][]).forEach(([t, id, kind, label, m], n) => {
        const z = -i(4) + n * i(4); handle(w, K, z, H - i(12.6), f, B => { B.box(-i(0.7), -i(0.5), 0, i(0.7), i(0.5), i(0.3), m, `its ${t} key`, 'button'); B.box(-i(0.4), -i(0.06), i(0.3), i(0.4), i(0.06), i(0.33), BLK, "its key's mark", 'button'); }, 'd', 0, label, id, kind, false, 'FA', i(0.18)); text(K, t, z, H - i(14), i(0.42), i(3), f);
      });
    }
  }
}

type Spot = { at: number[]; out: number[] } | null;
function walls(w: World) {
  const S = P.walls as unknown as { panel: Spot; terminals: Spot; horns: { n: string; at?: number[]; out?: number[] }[]; station: Spot; phone: Spot; td: Spot; fuse: Spot };
  const box = (s: Spot, src: string, tag: string, W: number, H: number, D: number, mat: string, what: string): Kit | null => { if (!s) return null; const K = front(w, at(s.at), s.out as V3, src, tag); K.box(-W / 2, -H / 2, 0.004, W / 2, H / 2, D - i(0.1), mat, what, 'box'); K.box(-W / 2 + i(0.15), -H / 2 + i(0.15), D - i(0.1), W / 2 - i(0.15), H / 2 - i(0.15), D, mat, 'its cover', 'cover'); return K; };
  let K = box(S.panel, `E-A-107, E-A-2 rev 1; ${C82} E-3 ("existing high voltage smoke detection panel"): the first smoke detection panel, 23 zones (its form ASSUMED)`, 'smoke_panel', 3, 3.2, 0.58, 'panel_grey', 'its box');
  if (K) {   // v2.19.8 (the user: "if a smoke detector goes off the light on the SDP should illuminate"): a zone to each unit that has detectors, the 23rd a spare (which zone is whose: ASSUMED; WTC-861.082 took this panel's own detectors out and left it hanging)
    plate(K, 'SMOKE DETECTION PANEL', 0, 1.35, i(1.1), i(28), 0.58); const U = [...new Set(P.devices.map(d => d.unit))].sort((a, b) => a.replace(/\d+/g, q => q.padStart(3, '0')).localeCompare(b.replace(/\d+/g, q => q.padStart(3, '0'))));
    for (let n = 0; n < 23; n++) { const z = -1.2 + (n % 8) * 0.343, y = 0.85 - Math.floor(n / 8) * 0.55, u = U[n]; K.box(z - i(1.3), y - i(1.7), 0.58, z + i(1.3), y + i(1.7), 0.58 + i(0.08), 'equip_paint', `zone ${n + 1}'s module`, 'module'); if (u) led(K, z, y + i(0.8), 0.58 + i(0.08), i(0.26), `FA-Z-${u}`); else K.turn([z, y + i(0.8), 0.58 + i(0.08)], 'd', [[0, i(0.35)], [i(0.25), i(0.28)]], RED, 'its lamp, dark', 'module'); text(K, `ZONE ${n + 1}`, z, y - i(0.55), i(0.42), i(2.2), 0.58 + i(0.08), BLK); text(K, u ?? 'SPARE', z, y - i(1.3), i(0.42), i(2.3), 0.58 + i(0.08), BLK); }
  }
  K = box(S.terminals, 'E-A-107: the terminal cabinet of the first smoke detection panel (its form ASSUMED)', 'terminals', 1.1, 2, 0.48, 'panel_grey', 'its box'); if (K) plate(K, 'T.S.C.', 0, 0.75, i(0.9), i(7), 0.48);
  for (const h of S.horns) {   // E-A-130: a horn on a wall bracket, its box behind
    if (!h.at) continue; w.sounders.push({ kind: 'horn', of: 'FA-ALARM', at: at(h.at), out: h.out as V3 }); const H = front(w, at(h.at), h.out as V3, `E-A-98, E-A-130: a fire alarm horn, ${h.n} (its form ASSUMED)`, 'horn'); H.box(-i(2.6), -i(2.6), 0.004, i(2.6), i(2.6), i(2), RED, 'its box', 'box'); H.turn([0, 0, i(2)], 'd', [[0, i(1.6)], [i(1.4), i(1.6)]], RED, "its driver", 'horn'); H.turn([0, 0, i(3.4)], 'd', [[0, i(1.2)], [i(3), i(3.6)]], RED, 'its bell', 'horn'); H.turn([0, 0, i(6.4)], 'd', [[0, i(3.75)], [i(0.2), i(3.75)]], RED, "its bell's rim", 'horn'); H.turn([0, 0, i(6.6)], 'd', [[0, i(3.1)], [i(0.09), i(3.1)]], BLK, 'its mouth', 'horn');
  }
  K = box(S.station, 'E-A-98, E-A-130: the public emergency station (its form ASSUMED)', 'station', 0.72, 0.96, 0.34, RED, 'its box');
  if (K) { plate(K, 'PUBLIC EMERGENCY', 0, 0.36, i(0.55), i(7), 0.34, 'enamel', RED); plate(K, 'STATION', 0, 0.255, i(0.55), i(7), 0.34, 'enamel', RED); K.turn([0, -0.08, 0.34], 'd', [[0, i(1.3)], [i(0.2), i(1.3)]], 'satin_chrome', "its button's ring", 'button'); handle(w, K, 0, -0.08, 0.34 + i(0.2), H => { H.turn(O, 'd', [[0, i(0.95)], [i(0.6), i(0.9)]], 'valve_wheel', 'its red button', 'button'); H.box(-i(0.7), -i(0.07), i(0.6), i(0.7), i(0.07), i(0.64), 'enamel', "its button's bar", 'button'); }, 'd', 0.25, 'the public emergency station, B6', 'FA-STATION-B6', 'station', false, 'FA'); led(K, 0, -0.33, 0.34, i(0.16), 'FA-STATION-B6'); }
  // v2.19.1 (the user: "low poly ... no pick-up animation or dial sound"; "just need to look like actual phones and need cords"): a red one on its box: it is lifted off with E, and one hears the line
  // v2.19.8 (the user, 89: pull stations at the points of egress; NIST NCSTAR 1-4C, 3.7: "Manual stations located at every stairway entrance"): beside each stair's door and the core's (places and form ASSUMED)
  for (const q of (P as unknown as { pulls?: { n: string; at: number[]; out: number[] }[] }).pulls ?? []) {
    const H = box(q, `NIST NCSTAR 1-4C: a manual fire alarm station, ${q.n} (its place and form ASSUMED)`, 'pull', 0.4, 0.44, 0.2, RED, 'its box')!; plate(H, 'FIRE ALARM', 0, 0.15, i(0.42), i(3.6), 0.2, 'enamel', RED); H.box(-i(1.7), -i(2.1), 0.2, i(1.7), -i(1.4), 0.2 + i(0.04), 'enamel', 'its lower band', 'pull');
    handle(w, H, 0, i(0.7), 0.2, B => { B.box(-i(1.7), -i(1.7), i(0.05), i(1.7), 0, i(0.32), 'enamel', 'its handle', 'pull'); B.box(-i(0.45), -i(1.95), i(0.05), i(0.45), -i(1.7), i(0.5), 'enamel', "its handle's grip", 'pull'); const t = B.w.solids.length; text(B, 'PULL', 0, -i(1.05), i(0.55), i(2.6), i(0.32), RED); void t; }, [1, 0, 0], -0.09, `the pull station ${q.n}`, `FA-PULL-${q.n.replace(/[^\w-]+/g, '_')}`, 'station', false, 'FA');
  }
  K = box(S.phone, 'E-A-98, E-A-130: the public emergency telephone (its form ASSUMED)', 'phone', 0.66, 1.16, 0.3, RED, 'its box');
  if (K) {
    plate(K, 'EMERGENCY', 0, 0.49, i(0.6), i(6), 0.3, 'enamel', RED); plate(K, 'TELEPHONE', 0, 0.385, i(0.6), i(6), 0.3, 'enamel', RED); const py = -0.11; phoneBase(K, 0, py, 0.3, 1, RED, 'phone');
    handle(w, K, 0, py, 0.3 + i(REST), H => handset(H, 0, 0, 0, 1, RED, 'phone'), 'd', 0.03, 'the emergency telephone', 'FA-PHONE-B6', 'phone', false, 'FA', -i(7));
    const cw = new World('cord'), C = new Kit(cw, { ...K.f, o: O }, K.src, K.tag), c = phoneCord(C, 0, py, 0.3, 1, BLK, 'phone', 1, 9, 0.8), a = c.a; for (const s of cw.solids) s.c = sub(s.c, a);
    const p = K.at(0, 0, 0).map((v, k) => v + a[k]) as V3, m = mover(w, cw, () => ({ p, yaw: 0 })); m.cord = { b: K.at(0, 0, 0).map((v, k) => v + c.b[k]) as V3 }; w.doors[w.doors.length - 1].movers.push(m);
    K.box(i(1.72), py - i(4.41), 0.3, i(2.04), py - i(3.9), 0.3 + i(REST + 0.72), RED, "the cord's hole, a lug on the base's foot", 'phone');
  }
  K = box(S.td, `${C82} E-1, E-3, E-56 detail E: TRI-B6D, the interface of the water flow switch 008-005 and the tamper switch 008-006, 6" x 6" x 4"`, 'td', 0.5, 0.5, 1 / 3, RED, 'its box'); if (K) { plate(K, 'TD', 0, 0.12, i(0.8), i(2.2), 1 / 3); text(K, '1', 0, -0.2, i(2), i(2), 1 / 3); }
  K = box(S.fuse, `${C82} E-2, E-4: the fuse cut-out of the fire alarm panel in electric closet C, from ERPCSL5A 16 (its form ASSUMED)`, 'fuse', 0.48, 0.68, 0.33, 'panel_grey', 'its box'); if (K) { plate(K, 'FIRE ALARM', 0, 0.24, i(0.6), i(4.4), 0.33, RED); lever(w, K, 0, -0.08, 0.33, 2.4, "the fire alarm panel's fuse cut-out", 'FCO-FA', true); }
  w.feeds.push({ to: 'FA-POWER', from: 'FCO-FA' }, { to: 'FCO-FA', from: 'ERPCSL5A-16' });
}
