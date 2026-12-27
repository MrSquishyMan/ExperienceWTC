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

function cabinets(w: World) {
  const [zb, zf] = P.depth, dep = zf - zb, src = `${C82} E-3, plan and elevation A-A`;
  for (const [x0, y0, x1, y1] of [[28.5, 244.9, 44.75, 245.035], [28.5, 247.4, 44.75, 247.535], [34.6, 243.2, 41.5, 243.335], [34.6, 244.2, 41.5, 244.335], [44.5, 242, 44.635, 244.9], [44.5, 245.035, 44.635, 247.4]]) w.solid({ c: [(x0 + x1) / 2, yOf((y0 + y1) / 2), zb - 0.0675], h: [(x1 - x0) / 2, (y1 - y0) / 2, 0.0655], cuts: [], mat: 'galv_deck', src: `${src}: the channels the cabinets hang on, across the columns' block (ASSUMED)`, tag: 'fa:b6:cabinet:channel', collide: false, texel: 1 / 16 });
  for (const t of [...P.troughs, { x: [28.35, 28.868], y: [245.59, 246.09] }, { x: [28.35, 28.868], y: [244.58, 245.08] }]) { const K = front(w, [(t.x[0] + t.x[1]) / 2, yOf(t.y[0]), zb], [0, 0, 1], `${src}: a 6" x 6" wireway`, 'cabinet:wireway'), hx = (t.x[1] - t.x[0]) / 2, H = t.y[1] - t.y[0]; K.box(-hx, 0, 0, hx, H, dep - i(0.08), 'panel_grey', 'its trough', 'body'); K.box(-hx + i(0.1), i(0.1), dep - i(0.08), hx - i(0.1), H - i(0.1), dep, 'panel_grey', 'its cover', 'body'); }
  for (const c of P.cabinets) {
    const x3 = c.n.startsWith('XL3'), W = c.x[1] - c.x[0], H = c.y[1] - c.y[0], hw = W / 2, K = front(w, [(c.x[0] + c.x[1]) / 2, yOf(c.y[0]), zb], [0, 0, 1], `${src}: cabinet ${c.n}`, `cabinet:${c.n}`), body = RED, F = dep, g = i(0.25); K.collide = true;
    K.box(-hw, 0, 0, hw, H, F - i(0.12), body, 'its back box', 'body'); K.collide = false; K.box(-hw + g, g, F - i(0.12), hw - g, H - g, F, body, 'its door', 'door'); for (const y of [0.2, 0.8]) K.box(-hw + i(0.02), H * y - i(1.2), F - i(0.12), -hw + g - i(0.02), H * y + i(1.2), F + i(0.12), 'satin_chrome', "its door's hinge", 'door');
    K.turn([hw - i(1.4), H / 2, F], 'd', [[0, i(0.5)], [i(0.12), i(0.5)]], 'satin_chrome', "its door's lock", 'lock'); K.box(hw - i(1.44), H / 2 - i(0.22), F + i(0.12), hw - i(1.36), H / 2 + i(0.22), F + i(0.2), BLK, "its lock's keyway", 'lock');
    const win = (z0: number, y0: number, z1: number, y1: number, what: string) => { K.box(z0, y0, F, z1, y1, F + i(0.1), BLK, what, 'window'); };
    if (c.n === 'XL3-1' || c.n === 'XL3-2') { win(-i(5), H - i(15.6), i(5), H - i(9.8), 'its window'); plate(K, `XL3 CAB. ${c.n[4]}`, 0, H - i(4), i(1), i(12), F); led(K, -i(2.5), H - i(12.7), F + i(0.1), i(0.16), 'FA-POWER', 'lamp'); led(K, i(2.5), H - i(12.7), F + i(0.1), i(0.16), 'FA-ALARM'); }
    if (c.n === 'XL3-3') { for (const y of [0.9, 0.5, 0.13]) win(-i(9.3), H * y - i(1.9), i(9.3), H * y + i(1.9), 'a window over its modules'); plate(K, 'XL3 CAB. 3', 0, H * 0.7, i(1), i(12), F); }
    if (c.n === 'XNET-1') w.sounders.push({ kind: 'panel', of: 'FA-ALARM', at: K.at(0, H - i(10), F) });
    if (c.n === 'XNET-1') {   // its main board's keys and display behind the door's window (MXL-NT-B6: MMB-1)
      plate(K, 'FIRE ALARM', 0, H - i(2.6), i(1.4), i(14), F, 'enamel', RED); win(-i(8), H - i(15), i(8), H - i(5.4), 'the window over its display and keys'); const f = F + i(0.1); K.box(-i(6.4), H - i(8.6), f, i(2.4), H - i(6.4), f + i(0.05), 'gauge_face', 'its display, 2 lines', 'window'); text(K, '1 WTC B6 LEVEL MER', -i(2), H - i(7.5), i(0.5), i(8), f + i(0.05), BLK); text(K, 'XNET / MER INTERFACE', -i(2), H - i(8.4), i(0.5), i(8), f + i(0.05), BLK);
      const L: [string, string, string][] = [['ALARM', 'FA-ALARM', 'exit_red'], ['POWER', 'FA-POWER', 'lamp'], ['TROUBLE', 'FA-TROUBLE', 'exit_red']]; L.forEach(([t, k, m], n) => { const z = -i(5.4) + n * i(3.4); led(K, z, H - i(10.4), f, i(0.18), k, m); text(K, t, z, H - i(11.5), i(0.36), i(2.6), f); });
      handle(w, K, i(5.2), H - i(8), f, B => { B.turn(O, 'd', [[0, i(0.62)], [i(0.35), i(0.6)]], 'belt_guard', 'its RESET key', 'button'); B.box(-i(0.06), i(0.2), i(0.35), i(0.06), i(0.5), i(0.38), BLK, "its key's mark", 'button'); }, 'd', 1 / 8, 'the fire alarm panel, XNET', 'FA-RESET', 'reset', false, 'FA'); text(K, 'RESET', i(5.2), H - i(9.5), i(0.4), i(3), f);
    }
    if (c.n === 'XNET-2') plate(K, 'XNET CAB. 2', 0, H - i(4), i(1), i(12), F, 'enamel', RED); if (c.n === 'INTERFACE') plate(K, 'MER INTERFACE CABINET', 0, H - i(4), i(1), i(19), F); if (c.n === 'NTC-X4') plate(K, 'NTC-X4', 0, H - i(3), i(0.9), i(8), F, 'enamel', RED);
  }
}

type Spot = { at: number[]; out: number[] } | null;
function walls(w: World) {
  const S = P.walls as unknown as { panel: Spot; terminals: Spot; horns: { n: string; at?: number[]; out?: number[] }[]; station: Spot; phone: Spot; td: Spot; fuse: Spot };
  const box = (s: Spot, src: string, tag: string, W: number, H: number, D: number, mat: string, what: string): Kit | null => { if (!s) return null; const K = front(w, at(s.at), s.out as V3, src, tag); K.box(-W / 2, -H / 2, 0.004, W / 2, H / 2, D - i(0.1), mat, what, 'box'); K.box(-W / 2 + i(0.15), -H / 2 + i(0.15), D - i(0.1), W / 2 - i(0.15), H / 2 - i(0.15), D, mat, 'its cover', 'cover'); return K; };
  let K = box(S.panel, `E-A-107, E-A-2 rev 1; ${C82} E-3 ("existing high voltage smoke detection panel"): the first smoke detection panel, 23 zones (its form ASSUMED)`, 'smoke_panel', 3, 3.2, 0.58, 'panel_grey', 'its box');
  if (K) { plate(K, 'SMOKE DETECTION PANEL', 0, 1.35, i(1.1), i(28), 0.58); for (let n = 0; n < 23; n++) { const z = -1.2 + (n % 8) * 0.343, y = 0.85 - Math.floor(n / 8) * 0.55; K.box(z - i(1.3), y - i(1.7), 0.58, z + i(1.3), y + i(1.7), 0.58 + i(0.08), 'equip_paint', `zone ${n + 1}'s module`, 'module'); K.turn([z, y + i(0.8), 0.58 + i(0.08)], 'd', [[0, i(0.35)], [i(0.25), i(0.28)]], RED, "its lamp, dark (its detectors are taken out: WTC-861.082)", 'module'); text(K, `S5-${n + 1}`, z, y - i(1.2), i(0.6), i(2.2), 0.58 + i(0.08), BLK); } }
  K = box(S.terminals, 'E-A-107: the terminal cabinet of the first smoke detection panel (its form ASSUMED)', 'terminals', 1.1, 2, 0.48, 'panel_grey', 'its box'); if (K) plate(K, 'T.S.C.', 0, 0.75, i(0.9), i(7), 0.48);
  for (const h of S.horns) {   // E-A-130: a horn on a wall bracket, its box behind
    if (!h.at) continue; w.sounders.push({ kind: 'horn', of: 'FA-ALARM', at: at(h.at), out: h.out as V3 }); const H = front(w, at(h.at), h.out as V3, `E-A-98, E-A-130: a fire alarm horn, ${h.n} (its form ASSUMED)`, 'horn'); H.box(-i(2.6), -i(2.6), 0.004, i(2.6), i(2.6), i(2), RED, 'its box', 'box'); H.turn([0, 0, i(2)], 'd', [[0, i(1.6)], [i(1.4), i(1.6)]], RED, "its driver", 'horn'); H.turn([0, 0, i(3.4)], 'd', [[0, i(1.2)], [i(3), i(3.6)]], RED, 'its bell', 'horn'); H.turn([0, 0, i(6.4)], 'd', [[0, i(3.75)], [i(0.2), i(3.75)]], RED, "its bell's rim", 'horn'); H.turn([0, 0, i(6.6)], 'd', [[0, i(3.1)], [i(0.09), i(3.1)]], BLK, 'its mouth', 'horn');
  }
  K = box(S.station, 'E-A-98, E-A-130: the public emergency station (its form ASSUMED)', 'station', 0.72, 0.96, 0.34, RED, 'its box');
  if (K) { plate(K, 'PUBLIC EMERGENCY', 0, 0.36, i(0.55), i(7), 0.34, 'enamel', RED); plate(K, 'STATION', 0, 0.255, i(0.55), i(7), 0.34, 'enamel', RED); K.turn([0, -0.08, 0.34], 'd', [[0, i(1.3)], [i(0.2), i(1.3)]], 'satin_chrome', "its button's ring", 'button'); handle(w, K, 0, -0.08, 0.34 + i(0.2), H => { H.turn(O, 'd', [[0, i(0.95)], [i(0.6), i(0.9)]], 'valve_wheel', 'its red button', 'button'); H.box(-i(0.7), -i(0.07), i(0.6), i(0.7), i(0.07), i(0.64), 'enamel', "its button's bar", 'button'); }, 'd', 0.25, 'the public emergency station, B6', 'FA-STATION-B6', 'station', false, 'FA'); led(K, 0, -0.33, 0.34, i(0.16), 'FA-STATION-B6'); }
  // v2.19.1 (the user: "low poly ... no pick-up animation or dial sound"; "just need to look like actual phones and need cords"): a red one on its box: it is lifted off with E, and one hears the line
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
