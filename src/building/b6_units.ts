// TOWER A: B6's mechanical room: the air handlers and fans (v2.17.0).
//   Where and which: M-A-2 rev 4 (plan, 1/8" = 1'-0"; its equipment carries no strings: read off with the columns as its scale, which fit within 4"); on their pads as A-A-8 rev 6 has them.
//   How high: M-A-4 rev 4 (sections S5-1, 2, 5, 8, 11), M-A-5 rev 5 (S5-3, 4, 6, 7).  What: the schedules M-A-139 rev 6 and M-A-141 rev 12 (data/tower_a/b6_schedules.json).
//   The four units "not in contract" (VS-S5-S11 and PATH's ACS-S5-S6, S7, ACR-S5-S6, S7) are on their pads, but their schedules are not at hand: not built (docs/questions_for_v2.18.md).
import { worldKit } from '../gen/mep';
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { buildCasing, type AccessDoor, type Casing, type Coil } from '../gen/ahu';
import { buildFan, fanWidth, lowest, type FanOut } from '../gen/fan';
import { Kit } from '../gen/kit';
import type { P2 } from '../gen/plate';
import SCHED from '../../data/tower_a/b6_schedules.json';

const i = (v: number) => v / 12, PAD = i(10), E = i(1);   // (the casing 1" in from its pad's edge)
interface Sched { cfm: number; rpm: number; width: string; wheel_in: number; hp: number; motor_rpm: number; vanes?: boolean }
interface CoilRow { sections: number; tube_ft: number; rows: number }
const supply = SCHED.supply as unknown as Record<string, { service: string; fan: Sched } & Record<string, CoilRow>>, other = SCHED.other as unknown as Record<string, { service: string; fan: Sched }>;
export const fanOf = (n: string): Sched => (supply[n] ?? other[n]).fan;
export const serviceOf = (n: string) => (supply[n] ?? other[n]).service;
const FLOOR = yOf(242);

/** which wall a unit draws from: a's zero and way, b's way */
const WEST = { o: [-90.667, 0], a: [1, 0], b: [0, 1] } as const, NORTH = { o: [0, -42.959], a: [0, -1], b: [1, 0] } as const, SOUTH = { o: [0, 42.958], a: [0, 1], b: [1, 0] } as const, SW = { o: [0, 40.84], a: [0, 1], b: [1, 0] } as const, SE = { o: [0, 39.9997], a: [0, 1], b: [1, 0] } as const;
interface FanAt { n: string; at: [number, number]; shaft: [number, number]; out: [number, number]; turn: number; motor: number; pad: number; step?: number; high?: number; closed?: boolean }
/** `clear`: the plenum's roof slab stands out over the wall's face: how far (ft), the underside of its concrete (El): the casing begins clear of it, closed to the wall under it */
interface Unit { n: string; clear?: [number, number]; wall: typeof WEST | typeof NORTH | typeof SOUTH | typeof SW | typeof SE; base?: number; sides: [number, number, number][]; roof: [number, number][]; doors: AccessDoor[]; filter: [number, number, 'roll' | 'rack']; coils: [Coil['kind'], number, number][]; end?: [number, number, number, number]; /** openings in its roof: a duct that comes down into it */ holes?: [number, number, number, number][]; /** where pipes go through its sides: no seam there */ pipes?: [0 | 1, number][]; dividers?: Casing['dividers']; zones?: Casing['zones']; noEnd?: boolean }

const N: [number, number] = [0, -1], S: [number, number] = [0, 1], EA: [number, number] = [1, 0], W: [number, number] = [-1, 0];
const AD = (side: AccessDoor['side'], at: number, w: number, h: number, flip = false): AccessDoor => ({ side, at, w: i(w), h: i(h), foot: i(11.75), flip });   // (the sills over the condensate returns that pass before them, S5-3, S5-4)

/** the fans: the shaft's middle in plan, its way to the drive, the side the outlet lies on, how far the discharge is turned from up, the motor from the shaft along `out` */
export const FANS: FanAt[] = [
  { n: 'VS-S5-1', at: [-69.7, -88.1], shaft: S, out: EA, turn: 0, motor: -4.1, pad: PAD },
  { n: 'VS-S5-2', at: [-73.35, -66.4], shaft: EA, out: N, turn: 0, motor: -3.6, pad: i(4), high: 0.78, closed: true },
  { n: 'VS-S5-3', at: [-53.4, -60.95], shaft: N, out: W, turn: 0, motor: -4.9, pad: i(4), high: 0.78, closed: true },
  { n: 'VS-S5-4', at: [-34.9, -64.1], shaft: EA, out: N, turn: 0, motor: -4.1, pad: PAD },
  { n: 'VS-S5-5', at: [12.6, -65.2], shaft: EA, out: S, turn: 0, motor: -4.1, pad: PAD },
  { n: 'VS-S5-6', at: [78.8, -65.4], shaft: N, out: W, turn: 90, motor: -7.9, pad: i(4), closed: true },
  { n: 'VS-S5-7', at: [75.2, 58.0], shaft: S, out: EA, turn: 0, motor: -4.6, pad: i(4), high: 0.78, closed: true },
  { n: 'VS-S5-8', at: [56.4, 65.4], shaft: W, out: N, turn: 60, motor: 5.0, pad: PAD },
  { n: 'VS-S5-9A', at: [-43.68, 66.3], shaft: EA, out: N, turn: 60, motor: -5.6, pad: PAD, step: -5.3 },
  { n: 'VS-S5-9B', at: [-21.15, 66.3], shaft: EA, out: N, turn: 90, motor: -5.6, pad: PAD },
  { n: 'VS-S5-9C', at: [0.25, 66.3], shaft: EA, out: N, turn: 60, motor: -5.6, pad: PAD },
  { n: 'VS-S5-11', at: [-93.9, 58.2], shaft: EA, out: N, turn: 45, motor: 3.6, pad: PAD },
  { n: 'VS-S5-10', at: [-76.7, 62.3], shaft: EA, out: S, turn: 0, motor: -4.6, pad: PAD },
  { n: 'ACS-S5-1', at: [-66.95, -52.5], shaft: EA, out: N, turn: 0, motor: -3.7, pad: i(4), closed: true },
  { n: 'ACS-S5-5', at: [32.6, 66.3], shaft: S, out: W, turn: 0, motor: -5, pad: i(4), high: 0.78, closed: true },
  { n: 'E-S5-7', at: [-44.7, -97.2], shaft: EA, out: N, turn: 0, motor: -3.7, pad: i(4) },
  { n: 'E-S5-8', at: [50.3, -96.0], shaft: EA, out: N, turn: 0, motor: -4.7, pad: i(4) },
  { n: 'ACR-S5-2', at: [0.3, -95.35], shaft: S, out: EA, turn: 90, motor: -3.2, pad: 0, closed: true },
  { n: 'ACR-S5-3', at: [33.6, -69.45], shaft: S, out: W, turn: 0, motor: -3.0, pad: i(4), closed: true },
  { n: 'ACR-S5-5', at: [11.2, 79.3], shaft: W, out: N, turn: 0, motor: -4.4, pad: 0, high: 0.78, closed: true },
];

/** a in feet from the wall; the sides as the pads have them */
const UNITS: Unit[] = [
  { n: 'VS-S5-1', clear: [0.11, 249.3], wall: WEST, sides: [[0, -94.25, -81.19], [13.48, -94.25, -81.19], [16.17, -96.06, -81.19], [28.55, -96.06, -81.19]], roof: [[0, 10.3], [28.55, 10.3]], filter: [4.9, 7.0, 'roll'], coils: [['preheat', 10.6, 11.3]], doors: [AD('b1', 2.6, 24, 60), AD('b1', 8.2, 20, 45), AD('b1', 14.85, 24, 60, true)] },
  { n: 'VS-S5-2', clear: [0.11, 249.3], wall: WEST, sides: [[0, -70.8, -62.81], [14.6, -70.8, -62.81]], roof: [[0, 6.95], [10.1, 6.95], [10.1, 7.85], [14.6, 7.85]], filter: [5.2, 7.3, 'roll'], coils: [['preheat', 10.35, 11.05]], doors: [AD('b1', 3.2, 30, 48), AD('b1', 8.7, 20, 45), AD('b1', 13.5, 20, 45, true)] },
  { n: 'ACS-S5-1', clear: [0.11, 249.3], wall: WEST, sides: [[0, -56.44, -48.25], [21.1, -56.44, -48.25]], roof: [[0, 7.9], [21.1, 7.9]], filter: [5.0, 6.2, 'rack'], coils: [['preheat', 11.3, 12.0], ['cooling', 14.7, 17.2]], doors: [AD('b0', 3.0, 24, 60), AD('b0', 9.6, 20, 45), AD('b0', 19.2, 20, 45)] },
  { n: 'VS-S5-3', wall: NORTH, sides: [[0, -57.26, -49], [15.2, -57.26, -49]], roof: [[0, 9.6], [15.2, 9.6]], filter: [5.3, 7.4, 'roll'], coils: [['preheat', 10.25, 11.0]], doors: [AD('b0', 3.0, 24, 60), AD('b0', 8.85, 20, 45), AD('b0', 13.0, 20, 45)], pipes: [[1, 12.05]] },
  { n: 'VS-S5-4', wall: NORTH, sides: [[0, -42.31, -28.44], [13.04, -42.31, -28.44], [15.85, -44.5, -26.31], [27.7, -44.5, -26.31]], roof: [[0, 10.3], [27.7, 10.3]], filter: [5.3, 7.4, 'roll'], coils: [['preheat', 11.05, 11.8]], doors: [AD('b1', 3.0, 24, 60), AD('b1', 9.2, 20, 45), AD('b1', 24.6, 24, 60)] },
  { n: 'VS-S5-5', wall: NORTH, sides: [[0, 5.69, 19.69], [14.42, 5.69, 19.69], [18.23, 4.62, 20.56], [28.33, 4.62, 20.56]], roof: [[0, 10.4], [28.33, 10.4]], filter: [5.3, 7.4, 'roll'], coils: [['preheat', 11.15, 11.9]], doors: [AD('b1', 3.0, 24, 60), AD('b1', 9.2, 20, 45), AD('b1', 24.6, 24, 60)] },
  { n: 'VS-S5-6', clear: [0.27, 251.1], wall: NORTH, sides: [[0, 68.88, 86.88], [17.7, 68.88, 86.88]], roof: [[0, 10.7], [10.0, 10.7], [10.0, 11.7], [17.7, 11.7]], filter: [5.3, 7.4, 'roll'], coils: [['preheat', 10.5, 11.2]], doors: [AD('b1', 3.0, 30, 60), AD('b1', 8.7, 20, 45), AD('b1', 14.2, 20, 45, true)], pipes: [[0, 12.55]] },
  { n: 'VS-S5-10', wall: SW, sides: [[0, -86.81, -68.44], [13.79, -86.81, -68.44], [16.67, -87.69, -67.56], [28.67, -87.69, -67.56]], roof: [[0, 10.9], [28.67, 10.9]], filter: [5.0, 7.1, 'roll'], coils: [['preheat', 10.4, 11.2]], doors: [AD('b0', 2.8, 24, 60), AD('b0', 8.7, 20, 45), AD('b0', 25.6, 30, 60)] },
  { n: 'VS-S5-11', wall: SW, sides: [[0, -98.34, -90.55], [11.4, -98.34, -90.55], [11.65, -98.9, -89.0], [21.3, -98.9, -89.0]], roof: [[0, 8.6], [21.3, 8.6]], filter: [5.0, 7.1, 'roll'], coils: [['preheat', 10.2, 10.9]], doors: [AD('b1', 2.8, 24, 60), AD('b1', 8.8, 20, 45), AD('end', -94, 24, 45)] },
  { n: 'VS-S5-8', clear: [0.11, 253.05], wall: SOUTH, sides: [[0, 47, 64.31], [28.48, 47, 64.31]], roof: [[0, 11.9], [28.48, 11.9]], filter: [5.0, 7.1, 'roll'], coils: [['preheat', 10.0, 10.8]], doors: [AD('b0', 2.8, 24, 60), AD('b0', 15.6, 30, 60, true)] },
  { n: 'VS-S5-9A', clear: [0.19, 253.85], wall: SOUTH, sides: [[0, -59.09, 12.75], [30.49, -59.09, 12.75]], roof: [[0, 13.86], [30.49, 13.86]], filter: [5.2, 7.1, 'roll'], coils: [['preheat', 10.2, 11.0]], zones: [[-59.09, -36.442], [-36.358, -10.942], [-10.858, 12.75]], dividers: [{ b: -36.4, a0: 0, a1: 11.1 }, { b: -10.9, a0: 0, a1: 11.1 }],
    doors: [AD('b0', 2.8, 24, 60), AD('b0', 9.0, 20, 45), AD('b1', 2.8, 24, 60), AD('b1', 9.0, 20, 45), AD('b1', 16.6, 30, 60), AD('end', -33.5, 30, 60), AD('end', -6.4, 30, 60, true)] },
  { n: 'ACS-S5-5', wall: SOUTH, sides: [[0, 27.66, 37.6], [20.3, 27.66, 37.6]], roof: [[0, 9.9], [20.3, 9.9]], filter: [4.1, 5.4, 'rack'], coils: [['preheat', 10.0, 10.8], ['cooling', 13.8, 16.3]], doors: [AD('b0', 2.6, 24, 60, true), AD('b0', 8.2, 20, 45), AD('b0', 12.4, 20, 45), AD('b0', 18.2, 20, 45)] },
  { n: 'VS-S5-7', clear: [0.53, 249.3], wall: SE, sides: [[0, 70.62, 78.75], [14.7, 70.62, 78.75]], roof: [[0, 9.6], [14.7, 9.6]], filter: [5.1, 7.2, 'roll'], coils: [['preheat', 10.1, 10.85]], doors: [AD('b1', 3.5, 24, 60), AD('b1', 8.7, 20, 45), AD('b1', 12.8, 20, 45)], holes: [[0.9, 4.3, 71.25, 78.15]], pipes: [[0, 11.1]] },
];

export interface Built { fans: Record<string, FanOut & { y: number; at: V3 }>; coils: Record<string, { kind: string; a0: number; a1: number; b0: number; b1: number; y0: number; y1: number; to: (a: number, b: number, y: number) => V3 }[]>; roofs: Record<string, number>; rotorUnits: string[] }

/** what a unit serves, in the lines of a stencil (the schedule's own words) */
const words = (s: string) => { const [a, ...r] = s.replace('&', 'AND').replace(/^SUB-GRADE /, '').replace(/TOWER "A" /, '').split(', EL'), L: string[] = []; for (const t of a.split(' ')) { const l = L[L.length - 1]; if (l && (l + ' ' + t).length <= 15) L[L.length - 1] = `${l} ${t}`; else L.push(t); } return r.length ? [...L, `EL${r.join(', EL')}`] : L; };
export function buildUnits(w: World): Built {
  const out: Built = { fans: {}, coils: {}, roofs: {}, rotorUnits: [] };
  for (const f of FANS) {
    const s = fanOf(f.n), D = s.wheel_in / 12, dw = s.width.includes('DWDI'), pad = FLOOR + f.pad, base = pad + i(D > 4 ? 6.5 : 5.5), y = base + (lowest(f.turn) + 0.03) * D;
    const r = buildFan(w, { tag: `mech:fan:${f.n}`, src: `${f.n}, M-A-139 rev 6 / M-A-141 rev 12`, label: f.n, at: [f.at[0], y, f.at[1]], shaft: f.shaft, out: f.out, D, dw, turn: f.turn, rpm: s.rpm, hp: s.hp, motorRpm: s.motor_rpm, motor: f.motor, step: f.step, base, pad, vanes: s.vanes, high: f.high, closed: f.closed });
    out.fans[f.n] = { ...r, y, at: [f.at[0], y, f.at[1]] }; out.rotorUnits.push(f.n);
  }
  for (const u of UNITS) {
    const st = u.clear?.[0] ?? 0, first = <T extends number[]>(L: T[]): T[] => L.map((q, k) => k ? q : [st, ...q.slice(1)] as T);
    const label = u.n === 'VS-S5-9A' ? 'VS-S5-9A, 9B, 9C' : u.n, base = u.base ?? PAD, sides = first(u.sides).map(([a, b0, b1], k) => ({ a: k === u.sides.length - 1 ? a - E : a, b0: b0 + E, b1: b1 - E })), fans = FANS.filter(f => f.n.startsWith(u.n.replace(/A$/, ''))).filter(f => f.n === u.n || u.n === 'VS-S5-9A');
    const c = supply[u.n], coils: Coil[] = u.coils.map(([kind, a0, a1]) => ({ kind, a0, a1, sections: c[kind].sections, tube: c[kind].tube_ft, rows: c[kind].rows })), hoods: NonNullable<Casing['hoods']> = [], roofHoles: [number, number, number, number][] = [], endHoles: [number, number, number, number][] = [], covers: { a0: number; b0: number; b1: number; y0: number; y1: number; hole: [number, number, number] }[] = [];
    for (const f of fans) {
      const r = out.fans[f.n], s = fanOf(f.n), D = s.wheel_in / 12, rel = (x: number, z: number): [number, number] => [(x - u.wall.o[0]) * u.wall.a[0] + (z - u.wall.o[1]) * u.wall.a[1], (x - u.wall.o[0]) * u.wall.b[0] + (z - u.wall.o[1]) * u.wall.b[1]];
      if (f.closed) { const [, b] = rel(f.at[0], f.at[1]), h = 0.56 * D; endHoles.push([b - h, b + h, r.y - h - FLOOR, r.y + h - FLOOR]); }
      else if (f.turn === 90) { const [, b] = rel(r.outlet[0], r.outlet[2]), y = r.outlet[1] - FLOOR; endHoles.push([b - r.width / 2, b + r.width / 2, y - r.len / 2, y + r.len / 2]);
        // (its scroll stands higher than the roof: a raised flat cover over it, ASSUMED)
        const yR = u.roof[u.roof.length - 1][1], [a0] = rel(f.at[0], f.at[1]), top = r.y + 1.06 * D - FLOOR + i(3), hw = r.width / 2 + i(3.7); if (top - i(3) > yR) covers.push({ a0: a0 - 0.95 * D, b0: b - hw, b1: b + hw, y0: yR, y1: top, hole: [b - r.width / 2, b + r.width / 2, y + r.len / 2] }), roofHoles.push([a0 - 0.95 * D, 99, b - hw, b + hw]); }
      else if (f.turn > 0) {   // an outlet at an angle: the hood's face in its plane, 4" more at its ridge, 2" at its foot
        const [a, b] = rel(r.outlet[0], r.outlet[2]), y = r.outlet[1] - FLOOR, t = f.turn * Math.PI / 180, e: P2 = [-Math.cos(t), Math.sin(t)], ridge: P2 = [a + e[0] * (r.len / 2 + i(4)), y + e[1] * (r.len / 2 + i(4))], foot: P2 = [a - e[0] * (r.len / 2 + i(2)), y - e[1] * (r.len / 2 + i(2))], hw = r.width / 2 + i(3.7), yR = u.roof[u.roof.length - 1][1], aE = sides[sides.length - 1].a, more = Math.max(0, (yR - ridge[1]) / e[1]), a0 = ridge[0] + e[0] * more - Math.max(0, ridge[1] - yR) * 1.7;
        ridge[0] += e[0] * more; ridge[1] += e[1] * more;   // (an outlet lower than the roof: the sloping face begins at the roof)
        hoods.push({ b0: b - hw, b1: b + hw, a0, ridge, foot, hole: [b - r.width / 2, b + r.width / 2, i(4) + more, i(4) + more + r.len] }); roofHoles.push([a0, aE, b - hw, b + hw]); endHoles.push([b - hw, b + hw, foot[1], yR]);
      } else if (f.turn === 0) { const [a, b] = rel(r.outlet[0], r.outlet[2]), al = Math.abs(f.shaft[0] * u.wall.a[0] + f.shaft[1] * u.wall.a[1]) > 0.5, e = i(0.0), ha = (al ? r.width : r.len) / 2 + e, hb = (al ? r.len : r.width) / 2 + e; roofHoles.push([a - ha, a + ha, b - hb, b + hb]); }
    }
    if (u.end) endHoles.push(u.end);
    const cs: Casing = { name: u.n, tag: `mech:ahu:${u.n}`, src: `${label} (M-A-2 rev 4, M-A-4 rev 4, M-A-5 rev 5)`, label, o: [...u.wall.o], a: [...u.wall.a], b: [...u.wall.b], floor: FLOOR, base, sides, roof: first(u.roof).map(([a, y], k) => ({ a: k === u.roof.length - 1 ? a - E : a, y })), doors: u.doors, roofHoles, endHoles, filter: { a0: u.filter[0], a1: u.filter[1], kind: u.filter[2] }, coils, dividers: u.dividers?.map(q => ({ ...q, a0: Math.max(q.a0, st) })), zones: u.zones, hoods, pipes: u.pipes, stencil: [u.n === 'VS-S5-9A' ? 'VS-S5-9A, B, C' : u.n, ...words(serviceOf(u.n))] }; roofHoles.push(...u.holes ?? []);
    // (where a column's block stands in its end wall, the sheet stops at the block)
    if (u.n === 'VS-S5-9A') for (const c of [-50, -30, -10, 10]) { endHoles.push([c - 0.915, c + 0.915, -1, 99]); roofHoles.push([28.75, 99, c - 0.915, c + 0.915]); }
    for (const q of covers) { const K = worldKit(w, cs.src, cs.tag), t = i(2), aE = sides[sides.length - 1].a, y0 = FLOOR + q.y0, y1 = FLOOR + q.y1, W = 'its casing, the raised cover over a fan', P = (l: number, r: number, a: number, e: number, y: number, z: number) => K.prism([u.wall.o[0], 0, u.wall.o[1]], [u.wall.a[0], 0, u.wall.a[1]], [u.wall.b[0], 0, u.wall.b[1]], [0, 1, 0], [[a, l], [e, l], [e, r], [a, r]], y, z, 'casing_cream', W, 'casing');
      P(q.b0, q.b1, q.a0, aE, y1, y1 + t); P(q.b0, q.b1, q.a0, q.a0 + t, y0, y1); P(q.b0, q.hole[0], aE - t, aE, y0, y1); P(q.hole[1], q.b1, aE - t, aE, y0, y1); if (q.hole[2] < q.y1 - 0.01) P(q.hole[0], q.hole[1], aE - t, aE, FLOOR + q.hole[2], y1); P(q.b0, q.b0 + t, q.a0 + t, aE - t, y0, y1); P(q.b1 - t, q.b1, q.a0 + t, aE - t, y0, y1); }
    if (u.clear) { const K = worldKit(w, cs.src, cs.tag), y1 = u.clear[1] - i(0.5), P = (b: number, a: number): V3 => [u.wall.o[0] + u.wall.a[0] * a + u.wall.b[0] * b, 0, u.wall.o[1] + u.wall.a[1] * a + u.wall.b[1] * b];
      for (const [b, g] of [[sides[0].b0, 1], [sides[0].b1, -1]]) K.prism(P(b, 0), [u.wall.b[0] * g, 0, u.wall.b[1] * g], [u.wall.a[0], 0, u.wall.a[1]], [0, 1, 0], [[0, i(0.03)], [i(2), i(0.03)], [i(2), st], [0, st]], FLOOR + base, y1 - 302, 'casing_cream', "its casing, closed to the wall under the slab's edge", 'casing'); }
    const b = buildCasing(w, cs), to = (a: number, bb: number, y: number): V3 => [u.wall.o[0] + u.wall.a[0] * a + u.wall.b[0] * bb, FLOOR + y, u.wall.o[1] + u.wall.a[1] * a + u.wall.b[1] * bb];
    out.coils[u.n] = b.coils.map(q => ({ ...q, to })); out.roofs[u.n] = FLOOR + u.roof[u.roof.length - 1][1] + i(2);
  }
  void fanWidth; void Kit; void ({} as P2);
  return out;
}
