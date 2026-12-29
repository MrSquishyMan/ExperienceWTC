// v2.20.8: B4's lights, receptacles, switches and the first fire alarm's and telephone's devices off E-A-4 rev 1 (12-18-67) -> data/tower_a/b4_elec.json (src/building/b4_elec.ts draws them).
//   The sheet laid on 155 of the built columns (18.78 / 18.73 px to the foot, 0.27 ft in the middle), its symbols found and gone through one by one by eye.
//   E-A-4 note 1: the storage's lights "type F1, pendant mounted 7'-6" A.F.F. unless otherwise noted" (two rows' "7'-0" A.F.F."); drawn as strips 8'-3" long of two fixtures end to end ("2-F1-E" on the emergency circuits), some of one;
//   the small circle at one end is the outlet box.  E-A-1: a solid line is "conduit run concealed in ceiling or wall", long dashes "concealed in floor": no conduit shows.  A light stands aside, by the least that will do, only where
//   something built is in its way, and hangs lower (to 6'-6" at the least) under ductwork.  Lamps: two to a fixture, as B6's (the user, 2026-12-24).
// usage: npx esbuild tools/plans/b4_elec_place.ts --bundle --platform=node --format=esm --outfile=<tmp>/b4ep.mjs --loader:.json=json && node --max-old-space-size=8192 <tmp>/b4ep.mjs data/tower_a/b4_elec.json
import { buildSite } from '../../src/scenes/site';
import { solidAABB, dirToWorld, type Solid } from '../../src/world/world';
import { solidFace } from '../../src/world/cutgeom';
import type { V3 } from '../../src/core/math';
import fs from 'node:fs';
const IN = 1 / 12, F = 264 - 302, HW = 6.1 * IN, RISE = 5.9 * IN, CAN = 2.1 * IN, SAG = 0.04;
const w = buildSite({ faces: false }).world;
const S = w.solids.filter(s => !/^elec:b4:(?!conduit:the_fire_comm)/.test(s.tag) && (!/^E-A-4 rev 1/.test(s.src) || /the_fire_comm/.test(s.tag)) /* (its own work of the run before) */ && !/:(coat|line|mark)$/.test(s.tag)).map(s => ({ s, b: solidAABB(s) })).filter(q => q.b.max[1] > F - 0.5 && q.b.min[1] < F + 12 && q.b.max[0] > -108 && q.b.min[0] < 108 && q.b.max[2] > -108 && q.b.min[2] < 108);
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
  for (let i = Math.floor(x0 / 4); i <= Math.floor(x1 / 4); i++) for (let k = Math.floor(z0 / 4); k <= Math.floor(z1 / 4); k++) for (const { s, b } of cells.get(`${i},${k}`) ?? []) { if (!(b.min[0] < x1 && b.max[0] > x0 && b.min[1] < y1 && b.max[1] > y0 && b.min[2] < z1 && b.max[2] > z0)) continue; if (!plain(s)) { const a0 = Math.max(x0, b.min[0]), a1 = Math.min(x1, b.max[0]), c0 = Math.max(z0, b.min[2]), c1 = Math.min(z1, b.max[2]); let hit = false; for (let u = 0; u <= 6 && !hit; u++) for (let v = 0; v <= 6 && !hit; v++) { const r = under(s, a0 + (a1 - a0) * u / 6, c0 + (c1 - c0) * v / 6); hit = !!r && r[0] < y1 && r[1] > y0; } if (!hit) continue; }
    const t = s.tag.split(':').slice(0, 3).join(':'); blame.set(t, (blame.get(t) ?? 0) + 1); return false; }
  return true; };
const r4 = (v: number) => +v.toFixed(4), bad: string[] = [];
// ------------------------------------------------- the storage's lights: rows of [z, [x, fixtures, circuit]...]; W: the box at the east end, E: at the west end
const A = 'ERPCSL2A-9', B = 'ERPCSL2A-7', L = (n: number) => `LPCSL3A-${n}`;
type Row = [z: number, xs: [x: number, n: 1 | 2, circuit: string][], high?: number]; const two = (c: string, ...x: number[]) => x.map(v => [v, 2, c] as [number, 1 | 2, string]);
const WEST: Row[] = [
  [-95.7, [[-89.4, 1, L(8)], ...two(L(8), -75.7, -60, -43.65, -27.85, -11.85)]], [-80.2, [...two(L(8), -59.7, -43.7), [-27.9, 2, A], [-11.8, 2, L(8)]]], [-64.2, two(L(8), -59.65, -43.6, -27.8, -11.85)],
  [-48.4, [...two(L(8), -59.85, -43.55), [-27.8, 2, A], [-11.85, 2, L(8)]]], [-32.3, [[-43.65, 2, L(12)], [-29.9, 1, L(12)]]], [-16.4, two(L(12), -91.75, -75.6, -59.8, -43.7, -27.8, -11.85)],
  [-0.25, [[-91.7, 2, L(12)], [-75.7, 2, A], ...two(L(12), -59.7, -43.7), [-27.8, 2, A]]], [15.75, two(L(14), -91.55, -75.55, -59.6, -43.45, -27.55)], [31.7, [[-43.3, 2, L(4)], [-29.5, 1, B]]],
  [47.7, two(L(4), -59.25, -43.25, -27.65)], [47.6, two(L(4), -11.55), 7], [63.5, [...two(L(4), -59.35, -43.3), [-27.35, 2, B], [-11.45, 2, L(4)]]], [79.5, two(L(4), -59.35, -43.45, -27.2, -11.4)]];
const FAN: Row[] = [[-92.5, [[93.34, 1, L(10)]], 7.5], [-82.3, [[96.3, 1, L(10)]], 7.5]];   // the A.C. fan room's two "FD", "pendant mounted at bottom of beams"
const EAST: Row[] = [
  [-91.1, two(L(10), 11.95, 27.95, 43.95, 59.95, 76), 7], [-80, [[11.95, 2, L(10)], [28, 2, A], ...two(L(10), 44.1, 60), [76.1, 2, A]]], [-78, two(L(10), 91.85)], [-64.1, two(L(10), 11.9, 27.95, 44, 60.15, 76, 91.85)], [-48.3, two(L(10), 11.9, 27.8, 43.95, 60.05, 76, 91.95)],
  [-32.2, [[12.05, 2, L(10)], [28.15, 2, A], ...two(L(10), 43.9, 60), [75.95, 2, A], [91.95, 2, L(10)]]], [-16.4, two(L(10), 28.05, 43.9, 60, 76, 91.95)], [-0.05, [[30, 1, L(2)], ...two(L(2), 43.85, 59.95, 76, 92)]],
  [15.8, [[12.2, 2, L(2)], [28.1, 2, B], ...two(L(2), 44.05, 60), [76.05, 2, B], [92.05, 2, L(2)]]], [27.85, [[10.2, 1, L(2)]]], [31.75, [[30.25, 1, L(2)], ...two(L(2), 44.1, 60, 76.15, 92.15)]],
  [47.7, two(L(6), 12.35, 28.25, 44.1, 60.3, 76.2, 92.3)], [63.6, [[12.55, 2, L(6)], [28.45, 2, B], ...two(L(6), 44.15, 60.1), [76.3, 2, B], [92.4, 2, L(6)]]], [79.5, two(L(6), 12.8, 28.3, 44.2, 60.1, 76.3)], [77.45, two(L(6), 92.35)], [93.45, two(L(6), 12.4, 28.2, 44.1, 60.15, 76.25, 92.25)]];
const ring: [number, number][] = []; for (let i = -24; i <= 24; i++) for (let k = -24; k <= 24; k++) if (Math.hypot(i, k) <= 24) ring.push([i / 6, k / 6]); ring.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
const lights: unknown[] = []; let aside = 0, low = 0;
const canopy = (x: number, z: number, y: number, slab: boolean) => { const m = over(x, z, y); if (m.v > F + 10 || !(slab ? /^arch:b3:slab/ : /^arch:b3/).test(m.tag)) return null; for (let q = 0; q < 8; q++) if (Math.abs(over(x + CAN * Math.cos(q * 0.7854), z + CAN * Math.sin(q * 0.7854), y).v - m.v) > 1e-4) return null; return clear(x - CAN - .02, y, z - CAN - .02, x + CAN + .02, m.v - 1e-3, z + CAN + .02) ? m.v : null; };
for (const [rows, end] of [[WEST, 1], [EAST, -1], [FAN, -1]] as [Row[], 1 | -1][]) for (const [z0, xs, high] of rows) for (const [x0, n, circuit] of xs) {
  const h = n * 25.3 * IN; let got: { x: number; z: number; y: number; s: number[]; t: number[] } | null = null, cost = 1e9; blame.clear();
  for (const up of [high ?? 7.5, 8, 7.75, 7.5, 7.25, 7, 6.75, 6.5]) { if (up > (high ?? 7.5)) continue;
    for (const [dx, dz] of ring) { const c = Math.hypot(dx, dz * (Math.abs(dz) < 1 ? 0.7 : 1)) + ((high ?? 7.5) - up) * 2.2; if (c >= cost) continue; const x = x0 + dx, z = z0 + dz, y = F + up; if (!clear(x - h - .1, y - .15, z - HW - .1, x + h + .1, y + RISE + .05, z + HW + .1)) continue;
      const a = n === 2 ? [3.5, 3.3, 3.1, 2.9, 3.7] : [1.33, 1.5, 1.17]; let s = 0, t: number[] = [];
      for (const v of a) { const p = canopy(x + end * v, z, y + RISE, true), q = p === null ? null : canopy(x - end * v, z, y + RISE, false); if (p !== null && q !== null) { s = v; t = [p, q]; break; } } if (!s) continue; got = { x, z, y, s: [end * s, -end * s], t }; cost = c; } }
  if (!got) { bad.push(`light ${x0}, ${z0}: ${[...blame].sort((p, q) => q[1] - p[1]).slice(0, 4).join(' ')}`); continue; }
  if (Math.hypot(got.x - x0, got.z - z0) > 0.3) aside++; if (got.y < F + (high ?? 7.5) - 0.01) low++; hung.push([got.x - h - .1, got.y - .2, got.z - HW - .1, got.x + h + .1, F + 10, got.z + HW + .1]);
  lights.push({ x: r4(got.x), z: r4(got.z), n, circuit, y: r4(got.y + 302), stems: got.s.map((s, k) => [r4(s), r4(got!.t[k] + 302)]), drawn: [x0, z0] });
}
console.log(lights.length, 'rows of lights,', (lights as { n: number }[]).reduce((s, q) => s + q.n, 0), 'fixtures;', aside, 'stand aside,', low, 'hang lower');
// ------------------------------------------------- the plenums' vaportight lights (B1), the pits' and the closets' lampholders: on the underside over them
const VT: [number, number, string][] = [[-93.8, -78.2, 'RPCSL3A-7'], [-93.7, -66.7, 'RPCSL3A-7'], [-93.75, -55.2, 'RPCSL3A-7'], [-93.75, -43.4, 'RPCSL3A-7'], [-73.2, -78.5, 'RPCSL3A-9'], [-73.1, -67.1, 'RPCSL3A-9'], [-73.4, -55.35, 'RPCSL3A-9'], [-73.4, -43.75, 'RPCSL3A-9'], [-96.6, -31.85, 'RPCSL3A-7'],
  [-95.5, 32.35, 'RPCSL3A-5'], [-92.95, 44.15, 'RPCSL3A-5'], [-74.5, 44.2, 'RPCSL3A-5'], [-92.95, 55.85, 'RPCSL3A-5'], [-74.55, 55.85, 'RPCSL3A-5'], [-93, 67.55, 'RPCSL3A-5'], [-74.4, 67.25, 'RPCSL3A-5'], [-92.9, 79.3, 'RPCSL3A-5'], [-74.45, 79, 'RPCSL3A-5']];
const ROSE: [number, number, string, string][] = [[6.3, 3.4, 'RPCSL3A-4', 'electric closet C'], [5.6, -0.5, 'RPCSL3A-2', 'the closet north of it'], [-19.0, 20.8, 'RPCSL3A-2', "the janitor's closet"]];
const top = (x0: number, z0: number, rr: number, from: number): V3 | null => { for (const [dx, dz] of ring) { const x = x0 + dx, z = z0 + dz, m = over(x, z, from); if (m.v > F + 16 || !/^arch:/.test(m.tag)) continue; let flat = true; for (let q = 0; q < 8; q++) if (Math.abs(over(x + rr * Math.cos(q * .7854), z + rr * Math.sin(q * .7854), from).v - m.v) > 1e-4) flat = false; if (flat && clear(x - .3, m.v - .7, z - .3, x + .3, m.v - 1e-3, z + .3)) return [r4(x), r4(m.v + 302), r4(z)]; } return null; };
const ceil = [...VT.map(q => ({ kind: 'vt', q, what: "the A.C. transfer plenum's vaportight light, type B1" })), ...ROSE.map(q => ({ kind: 'rose', q, what: `the lampholder of ${q[3]}` }))].flatMap(({ kind, q, what }) => { const p = top(q[0], q[1], 2.5 * IN, F + 6.5); if (!p) { bad.push(`${what} ${q}`); return []; } if (Math.hypot(p[0] - q[0], p[2] - q[1]) > .4) console.log('aside', what, q.slice(0, 2), p); return [{ kind, at: p, circuit: q[2], what }]; });
// ------------------------------------------------- on the walls: [kind, x, z (where it is drawn), the way it looks, height over the floor, circuit, what]
type W = [string, number, number, 'x' | '-x' | 'z' | '-z', number, string, string]; const R = (n: number) => `RPCSL3A-${n}`, E = (n: number) => `ERPCSL2A-${n}`;
const WALL: W[] = [
  ...([[-49, -96.2, 'z', 3], [-17.65, -95.35, 'z', 3], [-63.15, -76.1, 'x', 3], [-4.65, -75, '-x', 3], [-38.8, -41.1, 'x', 3], [-49.4, -22.8, 'x', 4], [-100.8, -7.7, 'x', 4], [-65, 18.3, '-z', 4], [-15.15, -.1, '-x', 4], [-60.85, 44.25, 'z', 4], [-16.85, 44, 'z', 4], [-8.05, 87.85, '-z', 4],
    [22, -91.95, 'z', 1], [73.2, -92.75, 'z', 1], [91.3, -90.9, 'x', 1], [4.55, -70.05, 'x', 1], [95.9, -69.25, '-x', 1], [96.2, -37.25, '-x', 1], [20.85, -37.2, 'z', 1], [62.5, -37.45, 'z', 1], [27.2, -2.8, 'x', 1], [96.35, -5.35, '-x', 2], [97.2, 18.75, '-x', 2], [19.3, 44, 'z', 2], [62.6, 43.85, 'z', 2], [96.3, 59.6, '-x', 2], [29.9, 94.65, '-z', 2], [70.6, 94.6, '-z', 2]] as [number, number, W[3], number][]).map(([x, z, d, c]): W => ['duplex', x, z, d, 1.5, R(c), 'a duplex receptacle, 15 A, in the storage']),
  ...([[10.9, -94.45, '-z', 6], [1.95, -36.95, '-x', 6], [2.25, 36.45, '-x', 8], [-7.85, 94.6, '-z', 8], [-75.9, 101.2, '-z', 10]] as [number, number, W[3], number][]).map(([x, z, d, c]): W => ['clean', x, z, d, 1.5, R(c), 'a cleaning receptacle, 20 A, single, its plate with a hinged flap']),
  ['switch', -4.6, -47.6, '-x', 4, L(8), "the storage's lights, northwest"], ['switch2', 4.6, -47.6, 'x', 4, L(10), "the storage's lights, northeast"], ['switch', -15.9, 11.9, '-x', 4, L(12), "the storage's lights, west"], ['switch', 4.6, 11.7, 'x', 4, L(2), "the storage's lights, east"], ['switch', 4.6, 42.6, 'x', 4, L(6), "the storage's lights, southeast"], ['switch', -4.6, 42.6, '-x', 4, L(4), "the storage's lights, southwest"],
  ['key2', -4.55, 9.2, 'z', 4, L(1), "the corridor's lights, by key"],
  ['pilot', -89.9, -6.3, 'x', 4, R(7), "the A.C. transfer plenum's lights, north"], ['pilot', -95.1, 19.4, '-z', 4, R(5), "the A.C. transfer plenum's lights, south"], ['switch', 93.1, -81.3, '-z', 4, L(10), "the A.C. fan room's lights"], ['switch', -15.9, 18.2, '-x', 4, R(2), "the janitor's closet's light"], ['switch', 5.6, 0.9, '-z', 4, R(2), "the closet's light"], ['swrec', 6.2, 6.3, '-z', 4, R(4), "electric closet C's light"],
  ['swrec', -9.5, -36.7, 'z', 4, E(4), "the lights of the pit of elevators 16 and 17"], ['swrec', -9.75, 25.1, 'z', 4, E(5), "the lights of the pit of elevators 7 and 6"], ['swrec', 19.15, 25.45, 'z', 4, E(6), "the lights of elevator 5's pit"],
  ['lamp', -19.2, -37, 'z', 6.5, E(4), 'a lampholder in the pit of elevators 16 and 17'], ['lamp', -14.3, -24.5, '-z', 6.5, E(4), 'a lampholder in the pit of elevators 16 and 17'], ['lamp', -18.95, 25.05, 'z', 6.5, E(5), 'a lampholder in the pit of elevators 7 and 6'], ['lamp', -14.15, 36.6, '-z', 6.5, E(5), 'a lampholder in the pit of elevators 7 and 6'],
  ['lamp', -9.5, -36.7, 'z', 5.8, E(4), 'a lampholder in the pit of elevators 16 and 17, over its switch'], ['lamp', -9.75, 25.1, 'z', 5.8, E(5), 'a lampholder in the pit of elevators 7 and 6, over its switch'], ['lamp', 19.15, 25.45, 'z', 5.8, E(6), "a lampholder in elevator 5's pit, over its switch"],
  // (v2.20.13: the station and the telephone of the first alarm: not built, or in b4_elec.ts)
];
const wall: unknown[] = [], HALF: Record<string, [number, number]> = { duplex: [.1, .18], clean: [.12, .18], switch: [.1, .18], switch2: [.17, .18], key2: [.17, .18], pilot: [.17, .18], swrec: [.18, .19], lamp: [.27, .27], station: [.35, .5], phone: [.35, .45], stop: [.2, .3] };
for (const [kind, x, z, d, h, circuit, what] of WALL) {
  const k = d.endsWith('x') ? 0 : 2, g = d[0] === '-' ? -1 : 1, [hw, hh] = HALF[kind], y = F + h; let got: number[] | null = null; blame.clear();
  for (let e = 0; e <= 48 && !got; e++) for (const sg of e ? [1, -1] : [1]) { const u = (k ? x : z) + sg * e / 12, n0 = k ? z : x; let f: number | null = null;   // (the first face behind it on the way back into the wall, from 1.2 ft before it to 3 ft behind)
    for (const { b, s } of S) { if (!/^arch:(b4w|b3:casing|b4:tile|tile|ceil)|^arch:b4/.test(s.tag) || b.min[1] > y || b.max[1] < y) continue; const lo = k ? b.min[0] : b.min[2], hi = k ? b.max[0] : b.max[2]; if (lo > u - hw || hi < u + hw || b.min[1] > y - hh || b.max[1] < y - hh * 0.2) continue; const v = g > 0 ? b.max[k] : b.min[k]; if (g * (n0 - v) < -1.2 || g * (n0 - v) > 3) continue; if (f === null || g * v > g * f) f = v; }
    if (f === null) continue; const a = f + g * .004, c = f + g * (kind === 'lamp' ? .95 : kind === 'station' || kind === 'phone' || kind === 'stop' ? .45 : .1), n = [Math.min(a, c), Math.max(a, c)]; if (!(k ? clear(u - hw, y - hh, n[0], u + hw, y + hh, n[1]) : clear(n[0], y - hh, u - hw, n[1], y + hh, u + hw))) continue;
    if (!clear(...(k ? [u - .02, y - .02, f - g * .06, u + .02, y + .02, f - g * .05] : [f - g * .06, y - .02, u - .02, f - g * .05, y + .02, u + .02]).map((v, j, q) => (j < 3 ? Math.min(v, q[j + 3]) : Math.max(v, q[j - 3]))) as [number, number, number, number, number, number])) { got = k ? [r4(u), r4(y + 302), r4(f)] : [r4(f), r4(y + 302), r4(u)]; if (e > 6) console.log('aside', what, x, z, got); break; } }
  if (!got) { bad.push(`${kind} ${what} ${x}, ${z}: ${[...blame].slice(0, 3).join(' ')}`); continue; } wall.push({ kind, at: got, out: k ? [0, 0, g] : [g, 0, 0], circuit, what });
}
for (const b of bad) console.log('NO PLACE', b);
fs.writeFileSync(process.argv[2], JSON.stringify({ src: 'E-A-4 rev 1 (12-18-67), E-A-86 rev 1, E-A-115 rev 1; tools/plans/b4_elec_place.ts', lights, ceil, wall }).replace(/\{"x"|\{"kind"/g, '\n$&') + '\n'); console.log(ceil.length, 'on the undersides,', wall.length, 'on the walls,', bad.length, 'without a place');
