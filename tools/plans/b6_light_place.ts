// v2.15.2: where each hung light of B6 and B5 is fixed (data/tower_a/b6_lights.json, tools/plans/b6_lights.py) -> data/tower_a/b6_lights_hung.json.
//   FD, FD-E: the reflector's lip 10'-0" over the floor (E-A-2 note 2, E-A-3 note 2) on two stems up to what is over it; where that does not fit, its housing
//   against the underside.  FE without a wall: against the underside.  E-A-2 note 1 gives the places as approximate: a light stands aside (by the least
//   that will do, 4 ft at most) only where something built is in its way.  Under ductwork a light hangs from a channel that is carried beside the duct from the structure (E-A-2 note 6), v2.17.0.
// usage: npx esbuild tools/plans/b6_light_place.ts --bundle --platform=node --format=esm --outfile=<tmp>/place.mjs --loader:.json=json
//        node --max-old-space-size=8192 <tmp>/place.mjs data/tower_a/b6_lights_hung.json data/tower_a/b6_signs.json
//   v2.15.7: the lights on walls too (7'-6" over the floor or the landing they serve, lower where something is in the way), the exit lights over the stairs' doors,
//   the lampholders in the closets, and the signs beside the doors (data/tower_a/b6_signs.json).
import { buildSite } from '../../src/scenes/site';
import { solidAABB, type Solid } from '../../src/world/world';
import { solidFace } from '../../src/world/cutgeom';
import { dirToWorld } from '../../src/world/world';
import type { V3 } from '../../src/core/math';
import D from '../../data/tower_a/b6_lights.json';
import WALLS from '../../data/tower_a/b6_walls.json';
import { roomSize } from '../../src/building/b6_lights';
import fs from 'node:fs';
const IN = 1 / 12, RISE = 5.9 * IN, HL = 25.3 * IN, HW = 6.1 * IN, CAN = 2.1 * IN;   // the fixture's lip to its housing's top, half its length and width, its canopy's radius
interface Fx { level: string; x: number; z: number; along: string; type: string; circuit: string; wall?: string; face?: number }
const w = buildSite({ faces: false }).world;
const S = w.solids.filter(s => !/^arch:(light|sign)/.test(s.tag)).map(s => ({ s, b: solidAABB(s) })).filter(q => q.b.max[1] > 242 - 302 && q.b.min[1] < 292 - 302 && q.b.max[0] > -108 && q.b.min[0] < 108 && q.b.max[2] > -108 && q.b.min[2] < 108);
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
/** the floor under (x, z): the highest slab, roof, pad or landing there not over y */
const floorAt = (x: number, z: number, y: number, y0: number) => { let v = y0; for (const { s, b } of cells.get(key(x, z)) ?? []) { if (!/^arch:(b5:slab|b5:edge|fdn|stair\S*:platform)|^fdn:slab/.test(s.tag) || b.min[0] > x || b.max[0] < x || b.min[2] > z || b.max[2] < z) continue; const q = under(s, x, z); if (q && q[1] > v && q[1] <= y) v = q[1]; } return v; };
/** E-A-2 note 6: a light under ductwork on "structural 'Z' channels" held "other than from the ductwork": across the duct, its rods up to the structure on both sides; ax its way, a and b from the stem to the rods, y its top */
interface Rail { s: number; ax: 'x' | 'z'; a: number; b: number; y: number; ta: number; tb: number }
const CH = 1.625 * IN, rail = (s: number, cx: number, cz: number, duct: number, ways: ('x' | 'z')[], least = 0.27): Rail | null => { let best: Rail | null = null;
  for (const down of [0.02, 0.1, 0.2, 0.3]) { const y = duct - down;
    for (const ax of ways) { const end = (g: number) => { for (let t = least; t < 7; t += IN / 2) { const x = cx + (ax === 'x' ? g * t : 0), z = cz + (ax === 'z' ? g * t : 0), m = over(x, z, y + 0.5); if (/^(mech|plumb|elec)/.test(m.tag) || m.v > 264 - 302) continue; const e = 0.05;
          if ([[e, e], [-e, e], [e, -e], [-e, -e]].some(([p, q]) => Math.abs(over(x + p, z + q, y + 0.5).v - m.v) > 1e-4)) continue; if (clear(x - e, y - CH - 0.09, z - e, x + e, m.v - 1e-4, z + e)) return { t, v: m.v }; } return null; }, A = end(-1), B = A && end(1); if (!A || !B) continue;
      const w0 = 1 * IN, x0 = cx - (ax === 'x' ? A.t + 0.12 : w0), x1 = cx + (ax === 'x' ? B.t + 0.12 : w0), z0 = cz - (ax === 'z' ? A.t + 0.12 : w0), z1 = cz + (ax === 'z' ? B.t + 0.12 : w0);
      if (clear(x0, y - CH, z0, x1, y - 1e-4, z1) && (!best || A.t + B.t < best.a + best.b)) best = { s, ax, a: A.t, b: B.t, y, ta: A.v, tb: B.v }; } if (best) return best; } return null; };
const ring: [number, number][] = []; for (let i = -16; i <= 16; i++) for (let k = -16; k <= 16; k++) if (Math.hypot(i, k) <= 16) ring.push([i / 4, k / 4]); ring.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
const out: unknown[] = [], how = new Map<string, number>(); let bad = 0;
for (const p of D.fixtures as Fx[]) {
  blame.clear();
  if (p.type[0] !== 'F' || p.wall) continue;
  // (v2.15.13, the user: "some that technically belong under the plenum roof or corridor up over the top of it": in the room it is drawn in, under the first ceiling over it; its height from the floor
  // that is under it: over B5's lower roofs, El 249.5 - 252.5, the sheet's 10'-0" fits)
  const fl = p.level === 'B6' ? 242 - 302 : floorAt(p.x, p.z, 256 - 302, 249 - 302), X = p.along === 'x', hx = X ? HL : HW, hz = X ? HW : HL, seven = fl + 7; let got = null as null | { x: number; z: number; y: number; stems: [number, number, string][]; rails?: Rail[] };
  /** the height of a flat underside over a canopy at s along the fixture, or null */
  const fix = (x: number, z: number, s: number, y: number) => { const cx = x + (X ? s : 0), cz = z + (X ? 0 : s), m = over(cx, cz, y); if (m.v > fl + 21) return null;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) if (Math.abs(over(cx + a * CAN, cz + b * CAN, y).v - m.v) > 1e-4) return null;
    return clear(cx - CAN - 0.02, m.v - IN, cz - CAN - 0.02, cx + CAN + 0.02, m.v - 1e-4, cz + CAN + 0.02) ? m : null; };   // (a thin rib slips between the points looked at)
  // (at least 7 ft clear under it; where the roof itself is lower than that allows, 6'-4")
  for (const low of [7, 6.33]) { if (got) break; for (const [dx, dz] of ring) {
    const x = p.x + dx, z = p.z + dz, y = fl + 10; if (p.level === 'B5' && Math.abs(floorAt(x, z, 256 - 302, 249 - 302) - fl) > 0.05) continue;
    let ceil = 1e9; for (const i of [-1, 0, 1]) for (const k of [-1, 0, 1]) ceil = Math.min(ceil, over(x + (X ? i * hx : k * hx), z + (X ? k * hz : i * hz), low + fl).v);
    // (clear of the ones hung before it)
    if ((out as { level: string; x: number; z: number; along: string }[]).some(q => q.level === p.level && Math.abs(q.x - x) < hx + (q.along === 'x' ? HL : HW) + 0.25 && Math.abs(q.z - z) < hz + (q.along === 'x' ? HW : HL) + 0.25)) continue;
    if (ceil > y + RISE && clear(x - hx, y - 0.1, z - hz, x + hx, y + RISE + 0.02, z + hz)) {
      for (const s of [16, 18, 14, 20, 12, 10]) { const a = fix(x, z, -s * IN, y + RISE), b = fix(x, z, s * IN, y + RISE); if (!a || !b || a.v < y + RISE + 2.5 * IN || b.v < y + RISE + 2.5 * IN) continue;
        if (/^(mech|plumb|elec)/.test(a.tag) || /^(mech|plumb|elec)/.test(b.tag)) { const u = Math.min(a.v, b.v); let R = [-s, s].map(q => rail(q, x + (X ? q * IN : 0), z + (X ? 0 : q * IN), u, [X ? 'z' : 'x']));   // (across the light, one to each stem; else one along it for both)
          if (R.some(q => !q)) R = [rail(0, x, z, u, [X ? 'x' : 'z'], s * IN + 0.27)]; if (R.some(q => !q || q.y - CH < y + RISE + 2.5 * IN)) continue; got = { x, z, y, stems: [-s, s].map((q, k) => [q, (R[k] ?? R[0])!.y - CH, 'a channel under ductwork']), rails: R as Rail[] }; break; }
        got = { x, z, y, stems: [[-s, a.v, a.tag], [s, b.v, b.tag]] }; break; }
      if (got) break;
    }
    // against the underside: the lowest thing over it, flat under both ends and the middle
    let u = 1e9; for (const i of [-1, -.5, 0, .5, 1]) for (const k of [-1, 0, 1]) u = Math.min(u, over(x + (X ? i * hx : k * hx), z + (X ? k * hz : i * hz), seven).v);
    if (u < fl + 10 + RISE + 2.5 * IN || p.type === 'FE') { const e = [-16, 0, 16].map(s => over(x + (X ? s * IN : 0), z + (X ? 0 : s * IN), seven)); if (u - RISE > fl + low && e.every(q => Math.abs(q.v - u) < 1e-4) && clear(x - hx, u - RISE - 0.1, z - hz, x + hx, u - 1e-4, z + hz)) { got = { x, z, y: u - RISE, stems: [] }; break; } }
  } }
  if (!got) { bad++; console.log('NO PLACE', p.level, p.type, p.x, p.z, over(p.x, p.z, seven), [...blame].sort((a, b) => b[1] - a[1]).slice(0, 3)); continue; }
  const r = (v: number) => +v.toFixed(4), off = Math.hypot(got.x - p.x, got.z - p.z), k = `${p.level} ${p.type} ${got.stems.length ? 'on stems to ' + got.stems[0][2].split(':').slice(0, 3).join(':') : `against the underside, ${(got.y - fl).toFixed(2)} ft up`}`; how.set(k, (how.get(k) ?? 0) + 1);
  if (off > 0.01) console.log('aside', p.level, p.type, p.x, p.z, `by ${off.toFixed(2)} ft`);
  out.push({ ...p, x: r(got.x), z: r(got.z), y: r(got.y + 302), stems: got.stems.map(([s, t]) => [s, r(t + 302)]), ...(got.rails ? { rails: got.rails.map(q => ({ s: q.s, ax: q.ax, a: r(q.a), b: r(q.b), y: r(q.y + 302), ta: r(q.ta + 302), tb: r(q.tb + 302) })) } : {}) });
}
// ---------------------------------------------------------------- on the walls
const R4 = (v: number) => +v.toFixed(4), WALL_TOP = 262.75 - 302, waits: string[] = [];
const solidAt = (x: number, y: number, z: number) => (cells.get(key(x, z)) ?? []).some(({ s, b }) => { if (!/^arch:(b6w|b5|fdn)/.test(s.tag) || b.min[0] > x || b.max[0] < x || b.min[1] > y || b.max[1] < y || b.min[2] > z || b.max[2] < z) return false; const q = under(s, x, z); return !!q && q[0] <= y && q[1] >= y; });
/** a plate a (along the wall) by y, `deep` before the face f of a wall that lies toward sg on the axis k (0: x, 2: z): masonry behind all of it, nothing before it */
const fits = (k: number, sg: number, f: number, a0: number, a1: number, y0: number, y1: number, deep: number, bear = 1) => {   // (bear: the share of its length that must bear on the wall, about its middle)
  for (let i = 0; i <= 8; i++) for (let j = 0; j <= 4; j++) { const a = (a0 + a1) / 2 + (a1 - a0) * bear * (i / 8 - 0.5), y = y0 + (y1 - y0) * j / 4, d = f + sg * 0.04; if (!(k === 0 ? solidAt(d, y, a) : solidAt(a, y, d))) return false; }
  const n = f - sg * deep, m = f - sg * 0.002, lo = Math.min(n, m), hi = Math.max(n, m); return k === 0 ? clear(lo, y0, a0, hi, y1, a1) : clear(a0, y0, lo, a1, y1, hi); };
for (const p of D.fixtures as Fx[]) {
  if (!p.wall) continue;
  const k = p.wall[1] === 'x' ? 0 : 2, sg = p.wall[0] === '+' ? 1 : -1, a = k === 0 ? p.z : p.x, base = (p.level === 'B6' ? 242 : 253) - 302; let fl = base, y = 0, face = p.face!, ok = false;
  for (const { s } of cells.get(key(p.x, p.z)) ?? []) { if (!/slab|platform/.test(s.tag)) continue; const q = under(s, p.x, p.z); if (q && q[1] > fl && q[1] < base + 7) fl = q[1]; }   // (the landing or raised floor under it)
  // (its place along the wall first, all of it bearing on the wall within 2 ft; else its middle half: B6's by 806 is drawn on the column, 2'-6" wide; the face within 3 1/2": the parging, a pilaster)
  let sh = 0; search: for (const bear of [1, 0.5]) for (let q = 0; q <= 16; q++) for (const e of q ? [1, -1] : [1]) for (let d = 0; d <= 12; d++) for (let v = 0; v <= 7; v++) for (const g of v ? [-1, 1] : [1]) {
    const f = p.face! + sg * g * v * IN / 2, c = a + e * q / 8; y = fl + 7.5 - d * IN; if (fits(k, sg, f, c - HL, c + HL, y - 2.3 * IN, y + 2.3 * IN, 4.1 * IN, bear)) { ok = true; face = f; sh = e * q / 8; break search; } }
  if (!ok) { if (fl + 7.5 > WALL_TOP) waits.push(`${p.level} ${p.type} at ${p.x}, ${p.z}: 7'-6" over El ${(fl + 302).toFixed(2)} finds no room under B4's slab: on B4's wall, with that level`); else { bad++; console.log('NO PLACE on the wall', p, fl + 302, [...blame].slice(0, 4)); } continue; }
  console.log('on the wall', p.level, p.type, p.x, p.z, `El ${(y + 302).toFixed(2)}, ${(y - fl).toFixed(2)} ft over El ${(fl + 302).toFixed(2)}${sh ? `, ${sh} ft along the wall` : ''}`); out.push({ ...p, [k === 0 ? 'z' : 'x']: R4(a + sh), face: R4(face), y: R4(y + 302) });
}
interface Dr { name: string; axis: string; n: number[]; m: number; w: number; h: number; base: number; curb: number; hinge: number; leaves: number }
const doors = (WALLS as unknown as { doors: Dr[] }).doors;
for (const p of D.fixtures as Fx[]) {
  if (p.type === 'X-2') {   // over the door beside it, on the side it is drawn on; Stair 3's (v2.15.22) beside its door, out from the wall: the corridor passes that door, nobody comes at it head-on but from the short leg
    const at = (d: Dr) => (d.axis === 'x' ? Math.hypot(p.x - d.m, p.z - d.n[0]) : Math.hypot(p.z - d.m, p.x - d.n[0])), d = doors.filter(q => (q.base < 250) === (p.level === 'B6')).sort((a, b) => at(a) - at(b))[0];
    const k = d.axis === 'x' ? 2 : 0, v = k === 2 ? p.z : p.x, sg = v > d.n[1] - 0.02 ? -1 : 1, f = sg < 0 ? d.n[1] : d.n[0], head = d.base + d.curb + d.h - 302, flag = d.name === 'Stair 3'; let y = head + 2.5 * IN, n = 0;
    if (flag) { const e = Math.sign((k === 2 ? p.x : p.z) - d.m), a = d.m + e * (d.w / 2 + 5 * IN); y = head + 1 * IN; if (!fits(k, sg, f, a - 2.4 * IN, a + 2.4 * IN, y, y + 7.6 * IN, 14.5 * IN)) { bad++; console.log('NO PLACE for the exit light on its bracket', d.name, [...blame].slice(0, 4)); continue; }
      console.log('exit light on a bracket beside the door of', d.name); out.push({ ...p, wall: (sg > 0 ? '+' : '-') + 'xyz'[k], face: f, at: R4(a), y: R4(y + 302), flag: 1 }); continue; }
    while (n++ < 24 && !fits(k, sg, f, d.m - 6.3 * IN, d.m + 6.3 * IN, y, y + 7.6 * IN, 3.6 * IN)) y += IN;
    if (n > 24) { bad++; console.log('NO PLACE for the exit light', p, d.name, [...blame].slice(0, 4)); continue; }
    console.log('exit light over the door of', d.name, `its foot ${((y - head) * 12).toFixed(1)}" over the opening, drawn ${at(d).toFixed(1)} ft off`); out.push({ ...p, wall: (sg > 0 ? '+' : '-') + 'xyz'[k], face: f, at: d.m, y: R4(y + 302) });
  } else if (p.type === 'R') {
    const from = (p.level === 'B6' ? 242 + 7 : 253 + 6) - 302, m = over(p.x, p.z, from), r = 2.4 * IN; let ok = m.v < 1e8 && m.v < WALL_TOP + 1.3;
    for (let t = 0; t < 8 && ok; t++) ok = Math.abs(over(p.x + r * Math.cos(t * 0.7854), p.z + r * Math.sin(t * 0.7854), from).v - m.v) < 1e-4;
    if (!ok || p.x < -5) { waits.push(`${p.level} R at ${p.x}, ${p.z}: ${p.x < -5 ? "in F.E. 50's pit, with its parts" : 'no flat underside'}`); continue; }
    console.log('lampholder', p.x, p.z, 'under', m.tag, `El ${(m.v + 302).toFixed(2)}`); out.push({ ...p, y: R4(m.v + 302) });
  }
}
// ---------------------------------------------------------------- the signs: [door, base, side it is read from (+1: the wall's higher face), kind, lines]
//   v2.15.22, the user: "We don't need a sign on every door", simple and standardized names; no corridor, no plenum; the outer rooms' names on the leaf, "upper third in the middle"; the emergency plate on
//   the outside of a stair's vestibule, not on the stair's own door inside it; the re-entry sign on the stair's side of each stair door.  on: 'door' = on the leaf
const SIGNS: [string, number, number, 'room' | 'stair' | 'exit' | 'reentry', string[], 'door'?][] = [
  ['the corridor', 17.5, -1, 'room', ['MECHANICAL'], 'door'], ['the elevator lobby', 5.45, -1, 'room', ['MECHANICAL'], 'door'],
  ['the elevator lobby', 5.45, 1, 'room', ['ELEVATOR', 'LOBBY'], 'door'],
  ['the refrigeration room', -43.95, -1, 'room', ['REFRIGERATION', 'ROOM'], 'door'], ['the refrigeration room', -43.95, 1, 'room', ['MECHANICAL'], 'door'],
  ["the refrigeration room's maintenance shop", 85, -1, 'room', ['MAINTENANCE', 'SHOP'], 'door'], ["the refrigeration room's maintenance shop", 85, 1, 'room', ['MECHANICAL'], 'door'],
  ['Electric Closet C', 5.72, 1, 'room', ['ELECTRICAL']], ['Electric Closet C', 9.2, 1, 'room', ['ELECTRICAL']],
  ['Stair 3', 17.66, 1, 'room', ['STAIR B']], ['Stair 3', 17.66, -1, 'stair', ['STAIRWAY B', 'FLOOR', 'B6']],
  ["Stair J-4's vestibule", -97.17, -1, 'room', ['STAIR J-4']], ['Stair J-4', -96.21, 1, 'stair', ['STAIRWAY J-4', 'FLOOR', 'B6']],
  ['Stair J-4', -99.96, 1, 'stair', ['STAIRWAY J-4', 'FLOOR', 'B5']],
  ['the space north of Stair J-4', 73.6, -1, 'room', ['STAIR J-4']], ['the space north of Stair J-4', 66.42, -1, 'room', ['STAIR J-4']], ['Stair K-1', 86.6, 1, 'room', ['STAIR K-1']],
  // (v2.15.14, the user: "emerg exit sign is def on the door not wall"; floor, stairway, level: the last the floor's elevation, as "27." on B3's)
  ['Stair 3', 17.66, 1, 'exit', ['B6', 'B', '242'], 'door'], ["Stair J-4's vestibule", -97.17, -1, 'exit', ['B6', 'J-4', '242'], 'door'], ['Stair K-1', 86.6, 1, 'exit', ['B6', 'K-1', '242'], 'door'],
  ['the space north of Stair J-4', 73.6, -1, 'exit', ['B6', 'J-4', '242'], 'door'], ['the space north of Stair J-4', 66.42, -1, 'exit', ['B5', 'J-4', '253'], 'door'],
  ['Stair 3', 17.66, -1, 'reentry', ['B6', 'B'], 'door'], ['Stair J-4', -96.21, 1, 'reentry', ['B6', 'J-4'], 'door'], ['Stair J-4', -99.96, 1, 'reentry', ['B5', 'J-4'], 'door'],
  ['Stair J-4', -96.21, -1, 'exit', ['B6', 'J-4', '242'], 'door'], ['Stair J-4', -99.96, -1, 'exit', ['B5', 'J-4', '253'], 'door']];   // (v2.20.7, the user: on the stair's own door too)
const signs: unknown[] = [];   // (v2.15.11: Stair J-4's at B5 hangs 1'-6" higher, over the hose rack beside it)
for (const [name, m, side, kind, lines, on] of SIGNS) {
  const d = doors.find(q => q.name === name && Math.abs(q.m - m) < 0.02); if (!d) throw new Error('no such door: ' + name);
  if (on) { console.log(kind, lines.join(' '), 'on the door of', name, side > 0 ? '(higher side)' : '(lower side)'); signs.push({ kind, lines, on, door: name, base: d.base, m: d.m, side }); continue; }
  const k = d.axis === 'x' ? 2 : 0, sg = -side, f = side > 0 ? d.n[1] : d.n[0], [rw, rh] = roomSize(lines), w = kind === 'stair' ? 12 * IN : rw, h = kind === 'stair' ? 9.75 * IN : rh;
  const y = d.base + d.curb - 302 + 5, latch = d.leaves === 2 ? 1 : -d.hinge; let got = NaN;
  for (let j = 0; j <= 42 && isNaN(got); j++) for (const e of [latch, -latch]) { const c = d.m + e * (d.w / 2 + 4 * IN + w / 2 + j * IN); if (fits(k, sg, f, c - w / 2 - IN / 2, c + w / 2 + IN / 2, y - h / 2 - IN / 2, y + h / 2 + IN / 2, 2 * IN)) { got = c; break; } }
  if (isNaN(got)) { bad++; console.log('NO PLACE for the sign', name, side, lines, [...blame].slice(0, 5)); continue; }
  console.log('sign', lines.join(' '), 'by', name, `${((Math.abs(got - d.m) - d.w / 2 - w / 2) * 12).toFixed(0)}" from the opening, ${(got > d.m) === (latch > 0) ? 'latch' : 'hinge'} side`);
  signs.push({ kind, lines, k, sg, face: f, at: R4(got), y: R4(y + 302 + (name === 'Stair J-4' && lines[2] === 'B5' ? 1.5 : 0)), w: R4(w), h: R4(h), door: name });
}
for (const v of waits) console.log('WAITS', v);
for (const [k, n] of how) console.log(String(n).padStart(4), k);
fs.writeFileSync(process.argv[2], JSON.stringify({ src: D.src, waits, fixtures: out }, null, 0).replace(/\},\{/g, '},\n{'));
fs.writeFileSync(process.argv[3], JSON.stringify({ src: "the user, 2026-12-24: 106 Floor Stairs.png inside the stairs, black with white letters and braille at the rooms; the names off A-A-8, 9, 11, 18", signs }, null, 0).replace(/\},\{/g, '},\n{'));
console.log(`${out.length} fixtures and ${signs.length} signs placed, ${waits.length} wait, ${bad} without a place`); process.exitCode = bad ? 1 : 0;
