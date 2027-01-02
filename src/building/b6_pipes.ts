// TOWER A: B6's and B5's pipes (v2.17.0): chilled water, high and low pressure steam, condensate, drains; places in data/tower_a/b6_pipes.json (tools/plans/b6_pipes.py).
//   A pipe's end that lies on another pipe's axis is a branch and is fitted to it; `joins`: it goes on from the end of that pipe with a reducer.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { Solid, World } from '../world/world';
import { Kit } from '../gen/kit';
import { openLater } from '../gen/openings';
import { add, cross, dot, len, OD, inch, pipeLegs, pipeRun, sub, unit, type Fit, type PipeDef, type Tee, type ValveDef } from '../gen/mep';
import D from '../../data/tower_a/b6_pipes.json';
import P from '../../data/tower_a/b6_plumb.json';
import B4 from '../../data/tower_a/b4_pipes.json';
import B3 from '../../data/tower_a/b3_pipes.json';
import B3P from '../../data/tower_a/b3_plumb.json';
import B2 from '../../data/tower_a/b2_pipes.json';
import B2P from '../../data/tower_a/b2_plumb.json';
import B1 from '../../data/tower_a/b1_pipes.json';
import B1P from '../../data/tower_a/b1_plumb.json';

export interface Row { /** legs that run along the edge of a wall: bored through it all the same */ through?: number[]; name: string; sys: string; size: number; ins: number; pts: V3[]; src: string; r?: number; valves: ValveDef[]; flanges?: [number, number][]; fits?: [number, number, Fit, V3?][]; end?: 'blind' | 'plug' | 'flange' | 'spill' | 'floor'; begin?: 'blind' | 'plug' | 'floor' | 'flange'; /** v2.23.4: legs on stands alone */ nohang?: number[]; joins?: string; coil?: string; bare?: boolean; /** v2.22.12: it lies in the block of a wall, a way cut for it; the leg named (0: the first, -1: the last) comes out at the wall's face, in a hole alone */ inblock?: 0 | -1; mat?: string; posts?: [number, number][]; safety?: [string, string]; /** v2.21.10: legs without a marker */ nomark?: number[]; /** v2.20.16: laid in the ground under B6's slab: nothing hangs it */ buried?: boolean; /** v2.20.18 (the user): no riser's clamp on the floors it comes through */ noclamp?: boolean; /** v2.22.3: through its walls in a hole alone */ close?: boolean }
/** what each system's pipes carry, and their paint (v2.18.0, the user and the photographs of the towers' machine rooms, 2WTC-M1, -M3, CP-7, 1MVC-011X: chilled water green, steam red, condensate white, domestic water white (or black), the standpipe red) */
export const SYSTEM: Record<string, [string, string]> = { 'CHWS-L': ['chilled water supply, low zone', 'chw_green'], 'CHWR-L': ['chilled water return, low zone', 'chw_green'], 'CHWS-H': ['chilled water supply, high zone', 'chw_green'], 'CHWR-H': ['chilled water return, high zone', 'chw_green'], LPS: ['low pressure steam', 'steam_red'], HPS: ['high pressure steam', 'steam_red'], LPR: ['low pressure condensate return', 'jacket_white'], HPR: ['high pressure condensate return', 'jacket_white'], STM: ['low pressure steam, the coil\'s own', 'steam_red'], PD: ['pumped condensate discharge', 'jacket_white'],
  FSP: ['fire standpipe', 'fsp_red'], CW: ['cold water', 'jacket_white'], S: ['soil', 'cast_iron'], V: ['vent', 'cast_iron'], W: ['waste', 'cast_iron'] /* (v2.21.10, the user: "white and black piping for domestic water and sanitary"; galvanized before, and like conduit) */, SD: ['sump pump discharge', 'black_paint'], HW: ['hot water', 'jacket_white'], HWC: ['hot water circulation', 'jacket_white'],
  ACWS: ['auxiliary cooling water supply', 'black_paint'], ACWR: ['auxiliary cooling water return', 'black_paint'], EXP: ['auxiliary cooling water, expansion line', 'black_paint'] };   // (v2.20.8: WTC-546's, 1973; their paint ASSUMED)
/** v2.17.1: the plumbing's (P-A-2, P-A-3): its own layer */
const PLUMB = new Set(['FSP', 'CW', 'HW', 'HWC', 'S', 'V', 'W', 'SD']);
const rows = ([...D.pipes, ...P.pipes, ...B4.pipes.map(q => ({ ...q, lv: 'b4' })), ...[...B3.pipes, ...B3P.pipes].map(q => ({ ...q, lv: 'b3' })), ...[...B2.pipes, ...B2P.pipes].map(q => ({ ...q, lv: 'b2' })), ...[...B1.pipes, ...B1P.pipes].map(q => ({ ...q, lv: 'b1' }))] as unknown as (Row & { lv?: string })[]).map(q => ({ ...q, pts: q.pts.map(([x, e, z]) => [x, yOf(e), z] as V3) }));

/** the services' markers (v2.21.10, the user's photograph of the plant): white letters on a dark strip, a dark band with white arrows round the pipe: dark green on the water's lines; on steam's and condensate's black (ASSUMED) */
const ENDS: V3[] = [...rows.flatMap(q => [q.pts[0], q.pts[q.pts.length - 1]]), ...[46, 48, 50, 52, 54, 56].map(x => [x, yOf(260.66), -82.9] as V3)];
/** what is written on them, as on the central plant's lines (CP-7, CP-8) */
const WORDS: Record<string, string> = { 'CHWS-L': 'CHILLED WATER SUPPLY', 'CHWR-L': 'CHILLED WATER RETURN', 'CHWS-H': 'CHILLED WATER SUPPLY', 'CHWR-H': 'CHILLED WATER RETURN', LPS: 'LOW PRESS. STEAM', HPS: 'HIGH PRESS. STEAM', STM: 'STEAM', LPR: 'CONDENSATE RETURN', HPR: 'H.P. CONDENSATE', PD: 'PUMPED CONDENSATE', CW: 'COLD WATER', ACWS: 'AUX. COOLING WATER SUPPLY', ACWR: 'AUX. COOLING WATER RETURN' };
const MARK = (s: string): NonNullable<PipeDef['mark']> => ({ text: WORDS[s] ?? s, tees: [], band: SYSTEM[s][1], strip: /^(CHW|CW|ACW)/.test(s) ? 'label_green' : 'breaker', ink: 'enamel', flow: /^(CHWR|ACWR)/.test(s) ? -1 : 1 });
export function buildPipes(w: World): { pipes: number; valves: number } {
  { const r = inch(OD['12'] / 2 + 1.5) + inch(0.3); openLater(w, { k: 2, c: [-20.45, yOf(271.9), 0], from: -45.6, to: -42.4, rect: [r + 0.15, r], on: s => /^arch:b3:casing/.test(s.tag) }); openLater(w, { k: 2, c: [-26.917, yOf(271.86), 0], from: -45, to: 72, rect: [r, r], on: s => /^arch:b3:casing/.test(s.tag) }); openLater(w, { k: 2, c: [-26.1, yOf(271.86), 0], from: -45, to: -42.4, rect: [r + 0.9, r], on: s => /^arch:b3:casing/.test(s.tag) }); }   // (v2.20.9: B4's 12" condensate main goes under beam 2741: the beam's concrete hollowed over its covering, ASSUMED)
  // (v2.21.3: B3's 10" lines, and the 2" over them, a little into the encased beams they pass under: the casing cut round them, ASSUMED; the nozzle's line into PATH's exhaust)
  for (const [k, x, el, z, a, b, r, on] of [[2, 0.383, 281.7083, 0, 23, 24.2, inch(5.85), 'c'], [2, 1.713, 281.7083, 0, 23, 24.2, inch(5.85), 'c'], [2, 1.713, 281.7083, 0, 37.5, 38.6, inch(5.85), 'c'], [0, 0, 282.265, -0.517, 3.9, 5, inch(1.24), 'c'], [0, 0, 280.4, 31.98, 98.2, 99, inch(0.5), 'd']] as [0 | 2, number, number, number, number, number, number, string][])
    openLater(w, { k, c: [x, yOf(el), z], from: a, to: b, round: { n: 16, r }, on: s => (on === 'c' ? /^arch:b2:casing/ : /^mech:duct:PATH_exhaust:(duct|cover)/).test(s.tag) });
  // (v2.22.3: the lines to the open heads in the top of PATH's exhaust on B2)
  for (const q of B2.pipes) if (q.name.startsWith('1/2" low')) { const [x, el, z] = q.pts[q.pts.length - 1]; openLater(w, { k: 1, c: [x, yOf(el), z], from: yOf(el) - 0.01, to: yOf(el) + 0.7, round: { n: 16, r: inch(0.5) }, on: s => /^mech:duct:PATH_exhaust:(duct|cover)/.test(s.tag) }); }
  openLater(w, { k: 0, c: [0, yOf(291.52), 103.583 - 142.61], from: 103.583 - 42.7, to: 103.583 - 42.48, rect: [0.44, 0.4], on: s => /^arch:b2w/.test(s.tag) });   // (LPS-1's elbow begins in its shaft's wall)
  // (v2.22.4: B3's soils that come up through B2's slab beside its beams, so partly in the block of the chases they go into: the block notched)
  for (const [e, n, a, b, r] of [[152.8, 53.1, 283.9, 285.05, 0.22], [166.7, 29.335, 283.9, 286.0, 0.31]]) openLater(w, { k: 1, c: [103.583 - e, 0, 103.583 - n], from: yOf(a), to: yOf(b), rect: [r, r], on: s => /^arch:b2w/.test(s.tag) });
  openLater(w, { k: 1, c: [103.583 - 152.8, 0, 103.583 - 53.1], from: yOf(283.2), to: yOf(284.1), round: { n: 16, r: 0.225 }, on: s => /^arch:b2:slab/.test(s.tag) });   // (its elbow begins in the slab)
  openLater(w, { k: 2, c: [103.583 - 95.4, yOf(292.08), 0], from: 103.583 - 61.02, to: 103.583 - 60.48, rect: [0.26, 0.24], on: s => /^arch:b2w/.test(s.tag) });   // (the standpipe SL-2's elbow begins in the telephone closet's wall)
  // (v2.23.3, B1's lines through the tower's outer walls where the spandrels have no sleeve of their own, SA-125: "to be cut in field by structural": a round hole through both plates)
  for (const [k, a, b, el, r, n] of [[0, -106, -102, 306.44, 2.2, 147.0], [0, 101, 106, 307.3, 1.3, 155.6], [0, 101, 106, 306.9, 3.6, 197.5], [0, -106, -102, 306.64, 4.7, 86.9167]] as const) openLater(w, { k, c: [0, yOf(el), 103.583 - n], from: a, to: b, round: { n: 16, r: inch(r) }, on: s => /^spandrel:/.test(s.tag) });
  for (const n of [13.55, 12.6]) openLater(w, { k: 1, c: [103.583 - 24.29, 0, 103.583 - n], from: yOf(292.3), to: yOf(293.7), round: { n: 16, r: inch(OD['4'] / 2 + 0.25) }, on: s => /^arch:b1:casing/.test(s.tag) });   // (v2.23.3: ACWS-3 and ACWR-3 up between B1's beam and its wall: 2" into the beam's concrete)
  // (v2.23.3: where one of B1's turns or runs aslant inside a wall, or comes up through the Concourse's floor: a hole its own shape)
  for (const q of rows.filter(q => q.lv === 'b1')) {
    const P = q.pts, r = inch(OD[String(q.size)] / 2 + (q.ins ?? 0) + 0.25), on = (s: { tag: string }) => /^arch:b1w/.test(s.tag), T = P.slice(1).map((p, k) => unit(sub(p, P[k]))), bore = (a: V3, b: V3, over = 0, what: (s: { tag: string }) => boolean = on) => { const t = unit(sub(b, a)), u = unit(Math.abs(t[1]) > 0.7 ? cross(t, [0, 0, 1]) : cross(t, [0, 1, 0])), v = cross(t, u); openLater(w, { F: [u, v, t], k: 2, c: [dot(a, u), dot(a, v), 0], from: dot(a, t) - over, to: dot(b, t) + over, round: { n: Math.max(...t.map(Math.abs)) > 0.999 ? 16 : 8, r }, on: what }); };
    T.forEach((t, k) => { if (Math.max(...t.map(Math.abs)) < 0.999 || q.through?.includes(k)) bore(P[k], P[k + 1]); if (Math.abs(t[1]) > 0.999) bore(P[k], P[k + 1], 0, s => /^arch:f1:(slab|casing)/.test(s.tag));
      if (!k) return; const s = T[k - 1], a = Math.acos(Math.max(-1, Math.min(1, dot(s, t)))); if (a < 0.02) return; const R = inch(OD[String(q.size)]) * (q.r ?? 1.5), l = R * Math.tan(a / 2), m = unit(sub(t, s)), C = add(P[k], m, R / Math.cos(a / 2)), n = Math.max(2, Math.round(a / 0.26)), at = (j: number): V3 => { const f = a * j / n, e = sub(add(P[k], s, -l), C), g = len(e); return add(add(C, e, Math.cos(f)), s, g * Math.sin(f)); };
      const Q = Array.from({ length: n + 1 }, (_, j) => at(j)), lo = [0, 1, 2].map(i => Math.min(...Q.map(v => v[i])) - r), hi = [0, 1, 2].map(i => Math.max(...Q.map(v => v[i])) + r); openLater(w, { k: 1, c: [(lo[0] + hi[0]) / 2, 0, (lo[2] + hi[2]) / 2], from: lo[1], to: hi[1], rect: [(hi[0] - lo[0]) / 2, (hi[2] - lo[2]) / 2], on }); });
  }
  const errors: string[] = [], legs = rows.map(q => pipeLegs(q)); let valves = 0;
  /** the pipe a branch's end lies on */
  const tee = (k: number, p: V3, t: V3): Tee | null => { for (let j = 0; j < rows.length; j++) { if (j === k) continue; for (const l of legs[j]) { const s = dot(sub(p, l.a), l.t), L = len(sub(l.b, l.a)); if (s < 0.05 || s > L - 0.05 || len(sub(p, add(l.a, l.t, s))) > 0.02 || Math.abs(dot(l.t, t)) > 0.95) continue; return { p, t: l.t, A: l.A, R: l.R }; } } return null; };
  for (const o of [{ k: 2, c: [-2.3, yOf(240.366), 0], from: 9.9, to: 11.2, round: { n: 16, r: inch(2) } }, { k: 0, c: [0, yOf(240.4), -1.5], from: -3.8, to: -2.9, round: { n: 16, r: inch(1.2) } }] as const) openLater(w, { ...o, c: [...o.c] as V3, on: s => /^fdn:elevpit/.test(s.tag) });   // (F.E. 50's drain and pump's discharge through the pit's and the foundation wall)
  for (const q of rows) if (q.buried) { const e = q.pts[q.pts.length - 1], r = inch(OD[String(q.size)] / 2 + 0.3); if (e[1] > yOf(241.5)) openLater(w, { k: 1, c: e, from: yOf(241) - 0.02, to: yOf(242) + 0.02, round: { n: 16, r }, on: s => /^arch:fdn:slab|^fdn:filter/.test(s.tag) }); }   // (up through the slab and the stone under it)
  for (const [k, q] of rows.entries()) if (q.inblock !== undefined) {
    const L = legs[k], d = inch(OD[String(q.size)]), o = d / 2 + inch(q.ins + 0.12), R = d * (q.r ?? 1.5) + o, on = (s: Solid) => /^arch:b\dw(:|$)/.test(s.tag), ax = (t: V3) => [0, 1, 2].find(i => Math.abs(t[i]) > 0.99) as 0 | 1 | 2;
    L.forEach((l, j) => { const i = ax(l.t); if (j !== (q.inblock === 0 ? 0 : L.length - 1)) openLater(w, { k: i, c: l.a, from: Math.min(l.a[i], l.b[i]) - o, to: Math.max(l.a[i], l.b[i]) + o, rect: [o, o], on });
      const n = L[j + 1]; if (!n) return; const h = ax(n.t), m = [0, 1, 2].find(v => v !== i && v !== h) as 0 | 1 | 2, c = [...l.b] as V3; c[i] -= Math.sign(l.t[i]) * (R - o) / 2; c[h] += Math.sign(n.t[h]) * (R - o) / 2; openLater(w, { k: m, c, from: l.b[m] - o, to: l.b[m] + o, rect: [(R + o) / 2, (R + o) / 2], on }); });   // (and the elbow's corner)
  }
  rows.forEach((q, k) => {
    const tag = `${q.buried ? 'plumb:b6:buried' : PLUMB.has(q.sys) ? `plumb:${q.lv ?? 'b6'}:pipe` : 'mech:pipe'}:${q.name.replace(/["' ,.]+/g, '_')}`, mat = q.mat ?? SYSTEM[q.sys][1], n = q.pts.length, what = `${q.size}" ${q.sys}: ${SYSTEM[q.sys][0]}`;
    const f: PipeDef = { src: `${q.name} (${q.src})`, tag, size: q.size, ins: q.ins, mat, pts: q.pts, r: q.r, valves: q.valves.map(v => ({ ...v, system: q.sys })), flanges: q.flanges, fits: q.fits, posts: q.posts, safety: q.safety, what, mark: !'FSP S V W'.includes(q.sys) && q.size >= 4 && !/header|to VS|to ACS/.test(q.name) || q.sys === 'PD' ? { ...MARK(q.sys), tees: ENDS } : undefined, hang: q.buried ? undefined : 10, noclamp: q.noclamp, nohang: q.nohang, close: q.close, nomark: q.nomark, end: q.end, begin: q.begin, tee: [q.joins || q.begin ? null : tee(k, q.pts[0], legs[k][0].t), q.end ? null : tee(k, q.pts[n - 1], legs[k][n - 2].t)] }; valves += q.valves.length;
    try { pipeRun(w, f); if (q.joins) reducer(w, f, q); } catch (e) { errors.push((e as Error).message); }
  });
  if (errors.length) throw new Error(errors.join('\n')); return { pipes: rows.length, valves };
}
function reducer(w: World, f: PipeDef, q: Row) {
  const o = rows.find(r => r.name === q.joins); if (!o) throw new Error(`${q.name}: joins ${q.joins}, which there is not`);
  const b = q.pts[0], a = [o.pts[0], o.pts[o.pts.length - 1]].sort((u, v) => len(sub(u, b)) - len(sub(v, b)))[0], d = sub(b, a), t = unit(d), L = len(d), y: V3 = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], up = unit(add(y, t, -dot(y, t))), R = (s: number, i: number) => inch(OD[String(s)] / 2 + i);
  if (len(cross(t, unit(sub(q.pts[1], b)))) > (q.buried ? 0.03 : 1e-3)) throw new Error(`${q.name}: its reducer is not in line`);
  const K = new Kit(w, { o: a, z: t, y: up, d: cross(t, up) }, f.src, f.tag); K.collide = true; K.turn([0, 0, 0], 'z', [[q.buried ? 0.012 : 0, R(o.size, o.ins)], [L, R(q.size, q.ins)]], f.mat, `a reducer, ${o.size}" x ${q.size}"`, 'reducer');
}
/** the pipes' straight lengths, for the sleeves in the walls */
/** the pipes as what the guard rails over the plenum stop at */
export const pipeCrossings = () => rows.flatMap(q => pipeLegs(q).map(l => ({ a: l.a, b: l.b, hw: l.R, hh: l.R })));
export const pipeLines = () => rows.flatMap((q, k) => pipeLegs(q).map(l => ({ ...l, name: q.name, row: k })));
