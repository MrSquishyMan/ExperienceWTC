// v2.15.2: where each hung light of B6 and B5 is fixed (data/tower_a/b6_lights.json, tools/plans/b6_lights.py) -> data/tower_a/b6_lights_hung.json.
//   FD, FD-E: the reflector's lip 10'-0" over the floor (E-A-2 note 2, E-A-3 note 2) on two stems up to what is over it; where that does not fit, its housing
//   against the underside.  FE without a wall: against the underside.  E-A-2 note 1 gives the places as approximate: a light stands aside (by the least
//   that will do, 4 ft at most) only where something built is in its way.
// usage: npx esbuild tools/plans/b6_light_place.ts --bundle --platform=node --format=esm --outfile=<tmp>/place.mjs --loader:.json=json
//        node --max-old-space-size=8192 <tmp>/place.mjs data/tower_a/b6_lights_hung.json
import { buildSite } from '../../src/scenes/site';
import { solidAABB, type Solid } from '../../src/world/world';
import { solidFace } from '../../src/world/cutgeom';
import { dirToWorld } from '../../src/world/world';
import type { V3 } from '../../src/core/math';
import D from '../../data/tower_a/b6_lights.json';
import fs from 'node:fs';
const IN = 1 / 12, RISE = 5.9 * IN, HL = 24.5 * IN, HW = 6.1 * IN, CAN = 2.1 * IN;   // the fixture's lip to its housing's top, half its length and width, its canopy's radius
interface Fx { level: string; x: number; z: number; along: string; type: string; circuit: string; wall?: string; face?: number }
const w = buildSite({ faces: false }).world;
const S = w.solids.filter(s => !s.tag.startsWith('arch:light')).map(s => ({ s, b: solidAABB(s) })).filter(q => q.b.max[1] > 242 - 302 && q.b.min[1] < 292 - 302 && q.b.max[0] > -108 && q.b.min[0] < 108 && q.b.max[2] > -108 && q.b.min[2] < 108);
const cells = new Map<string, typeof S>(), key = (x: number, z: number) => `${Math.floor(x / 4)},${Math.floor(z / 4)}`;
for (const q of S) for (let i = Math.floor(q.b.min[0] / 4); i <= Math.floor(q.b.max[0] / 4); i++) for (let k = Math.floor(q.b.min[2] / 4); k <= Math.floor(q.b.max[2] / 4); k++) { const c = `${i},${k}`; if (!cells.has(c)) cells.set(c, []); cells.get(c)!.push(q); }
/** the solid's lowest height over (x, z), by its own faces, or null */
const planes = new Map<Solid, [V3, number][]>();
function under(s: Solid, x: number, z: number): [number, number] | null {
  let P = planes.get(s);
  if (!P) { P = []; for (let k = 0; k < 6 + s.cuts.length; k++) { const f = solidFace(s.h as V3, s.cuts as never, k); if (!f) continue; const n = dirToWorld(s, f.n), p = dirToWorld(s, f.poly[0]); P.push([n, n[0] * (p[0] + s.c[0]) + n[1] * (p[1] + s.c[1]) + n[2] * (p[2] + s.c[2])]); } planes.set(s, P); }
  let lo = -1e9, hi = 1e9; for (const [n, d] of P) { const r = d - n[0] * x - n[2] * z; if (Math.abs(n[1]) < 1e-9) { if (r < -1e-6) return null; } else if (n[1] > 0) hi = Math.min(hi, r / n[1]); else lo = Math.max(lo, r / n[1]); }
  return hi - lo > 1e-6 ? [lo, hi] : null;
}
/** the first underside over (x, z) above y */
const over = (x: number, z: number, y: number) => { let v = 1e9, tag = ''; for (const { s, b } of cells.get(key(x, z)) ?? []) { if (b.min[0] > x || b.max[0] < x || b.min[2] > z || b.max[2] < z || b.max[1] < y || b.min[1] > v) continue; const r = under(s, x, z); if (r && r[1] > y && r[0] < v) { v = r[0]; tag = s.tag; } } return { v, tag }; };
/** a leaning or cut piece by its own faces, on a grid of 1" over the place (its box alone says too much: a long diagonal's covers half a room) */
const plain = (s: Solid) => !s.cuts.length && s.basis.every(v => Math.max(...v.map(Math.abs)) > 0.999999), blame = new Map<string, number>();
const within = (s: Solid, b: { min: V3; max: V3 }, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
  const a0 = Math.max(x0, b.min[0]), a1 = Math.min(x1, b.max[0]), c0 = Math.max(z0, b.min[2]), c1 = Math.min(z1, b.max[2]), n = Math.ceil((a1 - a0) / IN) + 1, m = Math.ceil((c1 - c0) / IN) + 1;
  for (let i = 0; i <= n; i++) for (let k = 0; k <= m; k++) { const r = under(s, a0 + (a1 - a0) * i / n, c0 + (c1 - c0) * k / m); if (r && r[0] < y1 && r[1] > y0) return true; } return false; };
const clear = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
  for (let i = Math.floor(x0 / 4); i <= Math.floor(x1 / 4); i++) for (let k = Math.floor(z0 / 4); k <= Math.floor(z1 / 4); k++) for (const { s, b } of cells.get(`${i},${k}`) ?? []) if (b.min[0] < x1 && b.max[0] > x0 && b.min[1] < y1 && b.max[1] > y0 && b.min[2] < z1 && b.max[2] > z0 && (plain(s) || within(s, b, x0, y0, z0, x1, y1, z1))) { blame.set(s.tag, (blame.get(s.tag) ?? 0) + 1); return false; } return true; };
const ring: [number, number][] = []; for (let i = -16; i <= 16; i++) for (let k = -16; k <= 16; k++) if (Math.hypot(i, k) <= 16) ring.push([i / 4, k / 4]); ring.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
const out: unknown[] = [], how = new Map<string, number>(); let bad = 0;
for (const p of D.fixtures as Fx[]) {
  blame.clear();
  if (p.type[0] !== 'F' || p.wall) continue;
  const fl = (p.level === 'B6' ? 242 : 253) - 302, X = p.along === 'x', hx = X ? HL : HW, hz = X ? HW : HL, seven = fl + 7; let got = null as null | { x: number; z: number; y: number; stems: [number, number, string][] };
  /** the height of a flat underside over a canopy at s along the fixture, or null */
  const fix = (x: number, z: number, s: number, y: number) => { const cx = x + (X ? s : 0), cz = z + (X ? 0 : s), m = over(cx, cz, y); if (m.v > fl + 21) return null;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) if (Math.abs(over(cx + a * CAN, cz + b * CAN, y).v - m.v) > 1e-4) return null; return m; };
  for (const [dx, dz] of ring) {
    const x = p.x + dx, z = p.z + dz, y = fl + 10;
    if (p.type !== 'FE' && clear(x - hx, y - 0.1, z - hz, x + hx, y + RISE + 0.02, z + hz)) {
      for (const s of [16, 18, 14, 20, 12, 10]) { const a = fix(x, z, -s * IN, y + RISE), b = fix(x, z, s * IN, y + RISE); if (!a || !b || a.v < y + RISE + 2.5 * IN || b.v < y + RISE + 2.5 * IN) continue; got = { x, z, y, stems: [[-s, a.v, a.tag], [s, b.v, b.tag]] }; break; }
      if (got) break;
    }
    // against the underside: the lowest thing over it, flat under both ends and the middle
    let u = 1e9; for (const i of [-1, -.5, 0, .5, 1]) for (const k of [-1, 0, 1]) u = Math.min(u, over(x + (X ? i * hx : k * hx), z + (X ? k * hz : i * hz), seven).v);
    if (u < fl + 10 + RISE + 2.5 * IN || p.type === 'FE') { const e = [-16, 0, 16].map(s => over(x + (X ? s * IN : 0), z + (X ? 0 : s * IN), seven)); if (u - RISE > seven && e.every(q => Math.abs(q.v - u) < 1e-4) && clear(x - hx, u - RISE - 0.1, z - hz, x + hx, u - 1e-4, z + hz)) { got = { x, z, y: u - RISE, stems: [] }; break; } }
  }
  if (!got) { bad++; console.log('NO PLACE', p.level, p.type, p.x, p.z, over(p.x, p.z, seven), [...blame].sort((a, b) => b[1] - a[1]).slice(0, 3)); continue; }
  const r = (v: number) => +v.toFixed(4), off = Math.hypot(got.x - p.x, got.z - p.z), k = `${p.level} ${p.type} ${got.stems.length ? 'on stems to ' + got.stems[0][2].split(':').slice(0, 3).join(':') : `against the underside, ${(got.y - fl).toFixed(2)} ft up`}`; how.set(k, (how.get(k) ?? 0) + 1);
  if (off > 0.01) console.log('aside', p.level, p.type, p.x, p.z, `by ${off.toFixed(2)} ft`);
  out.push({ ...p, x: r(got.x), z: r(got.z), y: r(got.y + 302), stems: got.stems.map(([s, t]) => [s, r(t + 302)]) });
}
for (const [k, n] of how) console.log(String(n).padStart(4), k);
fs.writeFileSync(process.argv[2], JSON.stringify({ src: D.src, fixtures: [...out, ...(D.fixtures as Fx[]).filter(p => p.type[0] !== 'F' || p.wall)] }, null, 0).replace(/\},\{/g, '},\n{'));
console.log(`${out.length} hung lights placed, ${bad} without a place`); process.exitCode = bad ? 1 : 0;
