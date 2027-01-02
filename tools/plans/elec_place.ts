// v2.21.5: places for a level's lights and electrical devices, for every level from B3 up (b4_elec_place.ts, which has its own copy, made this): a light stands where the sheet draws it, aside by the least that will do only where something
//   built is in its way, lower only under ducts; a device goes back to the wall behind it.
import { solidAABB, dirToWorld, type Solid, type World } from '../../src/world/world';
import { solidFace } from '../../src/world/cutgeom';
import type { V3 } from '../../src/core/math';
import fs from 'node:fs';
/** z, [x, fixtures, circuit]..., a height of its own (ft over the floor) */
export type Row = [z: number, xs: [x: number, n: 1 | 2, circuit: string][], high?: number, /** v2.22.5: the row runs north and south: z is its x, the xs are zs */ along?: 'z'];
/** kind, x, z (where it is drawn), the way it looks, height over the floor, circuit, what */
export type W = [string, number, number, 'x' | '-x' | 'z' | '-z', number, string, string];
export interface Places { src: string; floor: number; /** v2.23.5: how high the slab over it is, ft over the floor (10) */ roof?: number; build: () => World; /** its own work of the run before */ own: RegExp; ownSrc: RegExp; /** the slab over it; that and its beams' concrete; what a device is fixed to */ slab: RegExp; over: RegExp; faces: RegExp; /** rows with their outlet box at the east end (1) or the west (-1) */ rows: [Row[], 1 | -1][]; vt: [number, number, string][]; rose: [number, number, string, string][]; wall: W[]; /** v2.22.11: fixtures in a hung ceiling (its height): drawn with that, here for their boxes and wires */ recessed?: { x: number; z: number; along?: 'z'; circuit: string; ceil: number }[] }
export function place(o: Places): void {
const IN = 1 / 12, TALL = o.roof ?? 10, F = o.floor - 302, HW = 6.1 * IN, RISE = 5.9 * IN, CAN = 2.1 * IN, SAG = 0.04;
  const w = o.build();
const S = w.solids.filter(s => !o.own.test(s.tag) && !o.ownSrc.test(s.src) /* (its own work of the run before) */ && !/:(coat|line|mark)$/.test(s.tag)).map(s => ({ s, b: solidAABB(s) })).filter(q => q.b.max[1] > F - 0.5 && q.b.min[1] < F + TALL + 2 && q.b.max[0] > -108 && q.b.min[0] < 108 && q.b.max[2] > -108 && q.b.min[2] < 108);
const cells = new Map<string, typeof S>(); for (const q of S) for (let i = Math.floor(q.b.min[0] / 4); i <= Math.floor(q.b.max[0] / 4); i++) for (let k = Math.floor(q.b.min[2] / 4); k <= Math.floor(q.b.max[2] / 4); k++) { const c = `${i},${k}`; if (!cells.has(c)) cells.set(c, []); cells.get(c)!.push(q); }
const planes = new Map<Solid, [V3, number][]>();
function under(s: Solid, x: number, z: number): [number, number] | null {
  let P = planes.get(s); if (!P) { P = []; for (let k = 0; k < 6 + s.cuts.length; k++) { const f = solidFace(s.h as V3, s.cuts as never, k); if (!f) continue; const n = dirToWorld(s, f.n), p = dirToWorld(s, f.poly[0]); P.push([n, n[0] * (p[0] + s.c[0]) + n[1] * (p[1] + s.c[1]) + n[2] * (p[2] + s.c[2])]); } planes.set(s, P); }
  let lo = -1e9, hi = 1e9; for (const [n, d] of P) { const r = d - n[0] * x - n[2] * z; if (Math.abs(n[1]) < 1e-9) { if (r < -1e-6) return null; } else if (n[1] > 0) hi = Math.min(hi, r / n[1]); else lo = Math.max(lo, r / n[1]); } return hi - lo > 1e-6 ? [lo, hi] : null; }
const at = (x: number, z: number) => cells.get(`${Math.floor(x / 4)},${Math.floor(z / 4)}`) ?? [];
const over = (x: number, z: number, y: number) => { let v = 1e9, tag = ''; for (const { s, b } of at(x, z)) { if (b.min[0] > x || b.max[0] < x || b.min[2] > z || b.max[2] < z || b.max[1] < y || b.min[1] > v) continue; const r = under(s, x, z); if (r && r[1] > y && r[0] < v) { v = r[0]; tag = s.tag; } } return { v, tag }; };
const plain = (s: Solid) => !s.cuts.length && s.basis.every(v => Math.max(...v.map(Math.abs)) > 0.999999);
const blame = new Map<string, number>(), hung: number[][] = [];
const clear = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
  for (const b of hung) if (b[0] < x1 && b[3] > x0 && b[1] < y1 && b[4] > y0 && b[2] < z1 && b[5] > z0) return false;
  for (let i = Math.floor(x0 / 4); i <= Math.floor(x1 / 4); i++) for (let k = Math.floor(z0 / 4); k <= Math.floor(z1 / 4); k++) for (const { s, b } of cells.get(`${i},${k}`) ?? []) { if (!(b.min[0] < x1 && b.max[0] > x0 && b.min[1] < y1 && b.max[1] > y0 && b.min[2] < z1 && b.max[2] > z0)) continue; if (!plain(s) && !/^mech:duct:.*:taper$/.test(s.tag) /* (sheets: a hollow piece is a whole one) */) { const a0 = Math.max(x0, b.min[0]), a1 = Math.min(x1, b.max[0]), c0 = Math.max(z0, b.min[2]), c1 = Math.min(z1, b.max[2]); let hit = false; for (let u = 0; u <= 6 && !hit; u++) for (let v = 0; v <= 6 && !hit; v++) { const r = under(s, a0 + (a1 - a0) * u / 6, c0 + (c1 - c0) * v / 6); hit = !!r && r[0] < y1 && r[1] > y0; } if (!hit) continue; }
    const t = s.tag.split(':').slice(0, 3).join(':'); blame.set(t, (blame.get(t) ?? 0) + 1); return false; }
  return true; };
const r4 = (v: number) => +v.toFixed(4), bad: string[] = [];
const ring: [number, number][] = []; for (let i = -24; i <= 24; i++) for (let k = -24; k <= 24; k++) if (Math.hypot(i, k) <= 24) ring.push([i / 6, k / 6]); ring.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
const lights: unknown[] = []; let aside = 0, low = 0;
const canopy = (x: number, z: number, y: number, slab: boolean) => { const m = over(x, z, y); if (m.v > F + TALL || !(slab ? o.slab : o.over).test(m.tag)) return null; for (let q = 0; q < 8; q++) if (Math.abs(over(x + CAN * Math.cos(q * 0.7854), z + CAN * Math.sin(q * 0.7854), m.v - .3).v - m.v) > 1e-4) return null; return clear(x - .06, y, z - .06, x + .06, m.v - .2, z + .06) && clear(x - CAN - .02, m.v - .25, z - CAN - .02, x + CAN + .02, m.v - 1e-3, z + CAN + .02) ? m.v : null; };   // (a stem goes between two pipes; its canopy needs its room at the slab only)
for (const [rows, end] of o.rows) for (const [z0, xs, high, along] of rows) for (const [x0, n, circuit] of xs) {
  const turn = along === 'z', C6 = (a: number, b: number, c: number, d: number, e: number, f: number) => (turn ? clear(c, b, a, f, e, d) : clear(a, b, c, d, e, f)), cano = (x: number, z: number, y: number, slab: boolean) => (turn ? canopy(z, x, y, slab) : canopy(x, z, y, slab));
  const h = n * 25.3 * IN; let got: { x: number; z: number; y: number; s: number[]; t: number[] } | null = null, cost = 1e9; blame.clear();
  for (const up of [high ?? 7.5, 9.5, 9, 8.5, 8, 7.75, 7.5, 7.25, 7, 6.87, 6.75, 6.5]) { if (up > (high ?? 7.5)) continue;
    for (const [dx, dz] of ring) { const c = Math.hypot(dx, dz * (Math.abs(dz) < 1 ? 0.7 : 1)) + ((high ?? 7.5) - up) * 2.2; if (c >= cost) continue; const x = x0 + dx, z = z0 + dz, y = F + up; if (!C6(x - h - .1, y - .15, z - HW - .1, x + h + .1, y + RISE + .05, z + HW + .1)) continue;
      const a = n === 2 ? [3.5, 3.4, 3.3, 3.2, 3.1, 3, 2.9, 3.6, 3.7, 1.4] : [1.33, 1.4, 1.45, 1.5, 1.25, 1.17, 1.6]; let s = 0, t: number[] = [];
      for (const v of a) { const p = cano(x + end * v, z, y + RISE, true), q = p === null ? null : cano(x - end * v, z, y + RISE, false); if (p !== null && q !== null) { s = v; t = [p, q]; break; } } if (!s) continue; got = { x, z, y, s: [end * s, -end * s], t }; cost = c; } }
  if (!got) { bad.push(`light E ${(103.583 - (turn ? z0 : x0)).toFixed(1)} N ${(103.583 - (turn ? x0 : z0)).toFixed(1)}: ${[...blame].sort((p, q) => q[1] - p[1]).slice(0, 4).join(' ')}`); continue; }
  if (Math.hypot(got.x - x0, got.z - z0) > 0.3) aside++; if (got.y < F + (high ?? 7.5) - 0.01) low++; { const b = [got.x - h - .1, got.y - .2, got.z - HW - .1, got.x + h + .1, F + TALL, got.z + HW + .1]; hung.push(turn ? [b[2], b[1], b[0], b[5], b[4], b[3]] : b); }
  lights.push({ x: r4(turn ? got.z : got.x), z: r4(turn ? got.x : got.z), ...(turn ? { along: 'z' } : {}), n, circuit, y: r4(got.y + 302), stems: got.s.map((s, k) => [r4(s), r4(got!.t[k] + 302)]), drawn: turn ? [z0, x0] : [x0, z0] });
}
for (const q of o.recessed ?? []) lights.push({ x: r4(q.x), z: r4(q.z), ...(q.along ? { along: q.along } : {}), n: 1, circuit: q.circuit, y: r4(q.ceil - 0.247), stems: [], drawn: [q.x, q.z], ceil: r4(q.ceil) });
console.log(lights.length, 'rows of lights,', (lights as { n: number }[]).reduce((s, q) => s + q.n, 0), 'fixtures;', aside, 'stand aside,', low, 'hang lower');
const top = (x0: number, z0: number, rr: number, from: number): V3 | null => { for (const [dx, dz] of ring) { const x = x0 + dx, z = z0 + dz, m = over(x, z, from); if (m.v > F + 16 || !/^arch:/.test(m.tag)) continue; let flat = true; for (let q = 0; q < 8; q++) if (Math.abs(over(x + rr * Math.cos(q * .7854), z + rr * Math.sin(q * .7854), from).v - m.v) > 1e-4) flat = false; if (flat && clear(x - .3, m.v - .7, z - .3, x + .3, m.v - 1e-3, z + .3)) return [r4(x), r4(m.v + 302), r4(z)]; } return null; };
const ceil = [...o.vt.map(q => ({ kind: 'vt', q, what: "the A.C. transfer plenum's vaportight light, type B1" })), ...o.rose.map(q => ({ kind: 'rose', q, what: `the lampholder of ${q[3]}` }))].flatMap(({ kind, q, what }) => { const p = top(q[0], q[1], 2.5 * IN, F + 6.5); if (!p) { bad.push(`${what} ${q}`); return []; } if (Math.hypot(p[0] - q[0], p[2] - q[1]) > .4) console.log('aside', what, q.slice(0, 2), p); return [{ kind, at: p, circuit: q[2], what }]; });
const wall: unknown[] = [], HALF: Record<string, [number, number]> = { duplex: [.1, .18], clean: [.12, .18], switch: [.1, .18], switch2: [.17, .18], key2: [.17, .18], pilot: [.17, .18], swrec: [.18, .19], lamp: [.27, .27], vt: [.25, .6], key1: [.1, .18], station: [.35, .5], phone: [.35, .45], stop: [.2, .3] };
for (const [kind, x, z, d, h, circuit, what] of o.wall) {
  const k = d.endsWith('x') ? 0 : 2, g = d[0] === '-' ? -1 : 1, [hw, hh] = HALF[kind], y = F + h; let got: number[] | null = null; blame.clear();
  for (let e = 0; e <= 48 && !got; e++) for (const sg of e ? [1, -1] : [1]) { const u = (k ? x : z) + sg * e / 12, n0 = k ? z : x; let f: number | null = null;   // (the first face behind it on the way back into the wall, from 1.2 ft before it to 3 ft behind)
    for (const { b, s } of S) { if (!o.faces.test(s.tag) || b.min[1] > y || b.max[1] < y) continue; const lo = k ? b.min[0] : b.min[2], hi = k ? b.max[0] : b.max[2]; if (lo > u - hw || hi < u + hw || b.min[1] > y - hh || b.max[1] < y - hh * 0.2) continue; const v = g > 0 ? b.max[k] : b.min[k]; if (g * (n0 - v) < -1.2 || g * (n0 - v) > 3) continue; if (f === null || g * v > g * f) f = v; }
    if (f === null) continue; const a = f + g * .004, c = f + g * (kind === 'lamp' || kind === 'vt' ? .95 : kind === 'station' || kind === 'phone' || kind === 'stop' ? .45 : .1), n = [Math.min(a, c), Math.max(a, c)]; if (!(k ? clear(u - hw, y - hh, n[0], u + hw, y + hh, n[1]) : clear(n[0], y - hh, u - hw, n[1], y + hh, u + hw))) continue;
    if (!clear(...(k ? [u - .02, y - .02, f - g * .06, u + .02, y + .02, f - g * .05] : [f - g * .06, y - .02, u - .02, f - g * .05, y + .02, u + .02]).map((v, j, q) => (j < 3 ? Math.min(v, q[j + 3]) : Math.max(v, q[j - 3]))) as [number, number, number, number, number, number])) { got = k ? [r4(u), r4(y + 302), r4(f)] : [r4(f), r4(y + 302), r4(u)]; if (e > 6) console.log('aside', what, x, z, got); break; } }
  if (!got) { bad.push(`${kind} ${what} ${x}, ${z}: ${[...blame].slice(0, 3).join(' ')}`); continue; } wall.push({ kind, at: got, out: k ? [0, 0, g] : [g, 0, 0], circuit, what });
}
for (const b of bad) console.log('NO PLACE', b);
fs.writeFileSync(process.argv[2], JSON.stringify({ src: o.src, lights, ceil, wall }).replace(/\{"x"|\{"kind"/g, '\n$&') + '\n'); console.log(ceil.length, 'on the undersides,', wall.length, 'on the walls,', bad.length, 'without a place');
}
