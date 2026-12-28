// Generator: a built-up air handler (v2.17.0): its sheet metal casing on the pad, the filters, the coils, the access doors (they open: World.doors), as M-A-2 rev 4 has it in plan and
//   M-A-4 rev 4 / M-A-5 rev 5 in section.  All in a frame of its own: a from the plenum's wall into the room, b across (both plan ways), y over the floor (feet).
//   ASSUMED, on no sheet at hand: 2" insulated panels with standing seams each 4', the doors' latches and hinges, the filter's frames, the coils' tubes and fins as far as they are seen.
import type { V3 } from '../core/math';
import { World } from '../world/world';
import type { Plane } from '../world/cutgeom';
import { mover } from './door';
import { Kit } from './kit';
import { letter, textWidth } from './lettering';
import type { P2 } from './plate';
import { barOf, ribLater } from './ribs';

const IN = 1 / 12, i = (v: number) => v * IN, T = i(2), O: V3 = [0, 0, 0];
export interface AccessDoor { side: 'b0' | 'b1' | 'end'; /** its middle along a (or b in the end wall) */ at: number; w: number; h: number; /** its foot over the pad (ft) */ foot?: number; /** hinge toward the greater a (b) */ flip?: boolean }
export interface Coil { kind: 'preheat' | 'cooling' | 'reheat'; a0: number; a1: number; sections: number; tube: number; rows: number; /** a section's height, where it is not the usual 37 7/16" (ft) */ tier?: number }
export interface Casing {
  name: string; tag: string; src: string; label: string;
  /** the frame: the middle of its line on the wall's face, the ways of a and b in plan */
  o: [number, number]; a: [number, number]; b: [number, number]; floor: number;
  /** what it stands on, over the floor */
  base: number;
  /** its sides in plan: at a, from b0 to b1; its roof: heights at a (twice the same a: a step) */
  sides: { a: number; b0: number; b1: number }[]; roof: { a: number; y: number }[];
  doors: AccessDoor[];
  /** openings: in the roof [a0, a1, b0, b1]; in the end wall [b0, b1, y0, y1] */
  roofHoles?: [number, number, number, number][]; endHoles?: [number, number, number, number][];
  /** its name and what it serves, stencilled in black on a side (2WTC-M1) */ stencil?: string[];
  /** v2.19.2: closed toward the wall (the user: "these systems would be kept air tight"): the wall's face from its zero (ft), how high over the floor its angles go; how far an angle reaches out over the wall on either side (ft); where the roof stands over the plenum's slab, that slab's top over the floor */ shut?: { wall: number; high: number; reach?: [number, number]; over?: number };
  noEnd?: boolean; /** pipes through its sides (side, a): no seam there */ pipes?: [0 | 1, number][];
  filter?: { a0: number; a1: number; kind: 'roll' | 'rack'; /** its drive on the far side */ far?: boolean }; coils: Coil[];
  /** bays between dividers, each with filters and coils of its own (none: the whole width) */
  zones?: [number, number][];
  /** sloping hoods over fans that blow at an angle: over b0..b1, the roof rising from (a0, the roof) to its ridge, then down the outlet's plane to its foot (feet a, y); the duct's hole along that plane */
  hoods?: { b0: number; b1: number; a0: number; ridge: P2; foot: P2; hole: [number, number, number, number] }[];
  /** inside walls along a: at b, from a0 to a1 */
  dividers?: { b: number; a0: number; a1: number }[];
}
const cutRect = (R: [number, number, number, number][], h: [number, number, number, number]) => R.flatMap(([a, b, c, d]): [number, number, number, number][] => { const x0 = Math.max(a, h[0]), x1 = Math.min(b, h[1]), y0 = Math.max(c, h[2]), y1 = Math.min(d, h[3]); if (x1 - x0 < 1e-6 || y1 - y0 < 1e-6) return [[a, b, c, d]]; return ([[a, x0, c, d], [x1, b, c, d], [x0, x1, c, y0], [x0, x1, y1, d]] as [number, number, number, number][]).filter(q => q[1] - q[0] > 1e-5 && q[3] - q[2] > 1e-5); });

export function buildCasing(w: World, f: Casing) {
  const K = new Kit(w, { o: [f.o[0], f.floor, f.o[1]], z: [f.b[0], 0, f.b[1]], y: [0, 1, 0], d: [f.a[0], 0, f.a[1]] }, f.src, f.tag); K.collide = true;
  const MT = 'casing_cream', B: V3 = [1, 0, 0], Y: V3 = [0, 1, 0], A: V3 = [0, 0, 1];
  const lerp = (L: { a: number }[], get: (q: never) => number, a: number, after: boolean) => { let v = NaN; for (let k = 0; k + 1 < L.length; k++) { const p = L[k], q = L[k + 1]; if (q.a - p.a < 1e-9) continue; if (a >= p.a - 2e-6 && a <= q.a + 2e-6) { const t = get(p as never) + (get(q as never) - get(p as never)) * (a - p.a) / (q.a - p.a); if (Number.isNaN(v) || after) v = t; } } return v; };
  const h = (a: number, after = true) => lerp(f.roof, (q: { y: number }) => q.y, a, after), b0 = (a: number, after = true) => lerp(f.sides, (q: { b0: number }) => q.b0, a, after), b1 = (a: number, after = true) => lerp(f.sides, (q: { b1: number }) => q.b1, a, after);
  const aE = f.sides[f.sides.length - 1].a, stops = (more: number[]) => [...new Set([...f.sides.map(s => s.a), ...f.roof.map(s => s.a), ...more].map(v => Math.round(v * 1e6) / 1e6))].filter(v => v >= -1e-9 && v <= aE + 2e-6).sort((p, q) => p - q);
  const sheet = (s: { tag: string; src: string }) => s.tag === `${f.tag}:casing` && !/raised floor|raised cover/.test(s.src);   // what its angles lie on
  const seams: { s: 0 | 1; c: V3; dir: V3; out: V3; h: number; mid: number }[] = [];
  const clear: { s: 0 | 1; p: V3; dir: V3; out: V3; L: number; m: number; y1: number }[] = [];   // its smooth panels, between seams and doors
  // ---------------------------------------------------------------- the side walls, in lengths between their corners, the roof's breaks and the doors
  for (const s of [0, 1] as const) {
    const at = s ? b1 : b0, g = s ? 1 : -1, D = f.doors.filter(d => d.side === (s ? 'b1' : 'b0')), S = stops(D.flatMap(d => [d.at - d.w / 2, d.at + d.w / 2])), what = 'its casing, a side'; for (const d of D) for (const v of S) if (v > d.at - d.w / 2 + 1e-3 && v < d.at + d.w / 2 - 1e-3) throw new Error(`${f.name}: a break of its sides or its roof at ${v} cuts its door at ${d.at} in two`);
    // the inside face: 2" in, square to each length; at a corner on the line between the two
    const slope = (k: number) => (at(S[k + 1], false) - at(S[k])) / (S[k + 1] - S[k]), off = (m: number) => T * Math.hypot(1, m);
    const inner = (k: number, end: boolean) => { const m = slope(k), nb = end ? k + 1 : k - 1, m2 = nb >= 0 && nb + 1 < S.length ? slope(nb) : m, a = S[end ? k + 1 : k], y = at(a, !end); if (Math.abs(m - m2) < 1e-6) return [a, y - g * off(m)] as P2; const c1 = y - g * off(m) - m * a, c2 = y - g * off(m2) - m2 * a, x = (c2 - c1) / (m - m2); return [x, m * x + c1] as P2; };
    for (let k = 0; k + 1 < S.length; k++) {
      const a0 = S[k], a1 = S[k + 1], mid = (a0 + a1) / 2, p0: P2 = [at(a0), a0], p1: P2 = [at(a1, false), a1], q0 = inner(k, false), q1 = inner(k, true), quad: P2[] = [p0, p1, [q1[1], q1[0]], [q0[1], q0[0]]];
      const h0 = h(a0), h1 = h(a1, false), kh = (h1 - h0) / (a1 - a0), n = Math.hypot(1, kh), top: Plane[] = Math.abs(kh) > 1e-9 ? [[0, -kh / n, 1 / n, (h0 - kh * a0) / n]] : [], d = D.find(e => Math.abs(e.at - mid) < e.w / 2);
      // (the plan's a, b in the prism's own two ways: B, A; up is its length)
      const put = (y0: number, y1: number, more: Plane[]) => K.prism(O, B, A, Y, quad, y0, y1, MT, what, 'casing', more);
      const foot = d ? f.base + (d.foot ?? i(3)) : 0;
      if (d) { put(f.base, foot, []); put(foot + d.h, Math.max(h0, h1), top); } else put(f.base, Math.max(h0, h1), top);
      // the standing seams, outside
      const L = Math.hypot(p1[0] - p0[0], a1 - a0), m = Math.floor(L / 4 + 0.35), dir: V3 = [(p1[0] - p0[0]) / L, 0, (a1 - a0) / L], out: V3 = [g * dir[2], 0, -g * dir[0]];
      if (!d) for (let j = 0; j <= m; j++) { const u = L / (m + 1); clear.push({ s, p: [p0[0] + dir[0] * u * (j + 0.5), 0, a0 + dir[2] * u * (j + 0.5)], dir, out, L: u, m: a0 + dir[2] * u * (j + 0.5), y1: Math.min(h(a0), h(a1, false)) }); }
      if (!d) for (let j = 1; j <= m; j++) { const t = L * j / (m + 1), c: V3 = [p0[0] + dir[0] * t, 0, a0 + dir[2] * t]; if ((!s || f.zones) && f.filter?.kind === 'roll' && Math.abs(c[2] - (f.filter.a0 + f.filter.a1) / 2) < 0.6 || f.pipes?.some(q => q[0] === s && Math.abs(q[1] - c[2]) < 0.4)) continue; K.prism(c, dir, out, Y, [[-i(0.5), 0], [i(0.5), 0], [i(0.5), i(1)], [-i(0.5), i(1)]], f.base, h(c[2]) , MT, `${what}: a standing seam`, 'seam'); }
      // (v2.19.2, the user: "not just smooth sheet metal": an angle up the middle of each panel, but where its name is)
      if (!d && L / (m + 1) > 1.7) for (let j = 0; j <= m; j++) { const t = L * (j + 0.5) / (m + 1), c: V3 = [p0[0] + dir[0] * t, 0, a0 + dir[2] * t]; if ((!s || f.zones) && f.filter?.kind === 'roll' && Math.abs(c[2] - (f.filter.a0 + f.filter.a1) / 2) < 0.6 || f.pipes?.some(q => q[0] === s && Math.abs(q[1] - c[2]) < 0.4)) continue; seams.push({ s, c, dir, out, h: h(c[2]), mid: c[2] }); }
      if (d) access(d, [p0[0], foot, a0], dir, out, L);
    }
  }
  let endLabel: [number, number] | null = null;
  if (f.stencil) {   // on the side the doors are on, the widest smooth panel clear of the filters' drives and the pipes
    const n = (s: 0 | 1) => f.doors.filter(d => d.side === (s ? 'b1' : 'b0')).length, at = clear.filter(q => n(q.s) > 0 && !(f.filter && q.m > f.filter.a0 - 1.4 && q.m < f.filter.a1 + 1.4) && !f.pipes?.some(v => v[0] === q.s && Math.abs(v[1] - q.m) < 1.6)).sort((p, q) => n(q.s) - n(p.s) || q.L - p.L)[0] ?? (() => {   // (v2.19.2, 43b: a door in its end only: beside it)
      const D = f.doors.filter(d => d.side === 'end'); if (!D.length) return undefined; const E: [number, number][] = [[b0(aE, false) + i(4), D[0].at - D[0].w / 2 - i(6)], [D[0].at + D[0].w / 2 + i(6), b1(aE, false) - i(4)]], [l, r] = E.sort((p, q) => q[1] - q[0] - p[1] + p[0])[0], L = Math.min(r - l, 4.5), m = Math.abs(D[0].at - l) < Math.abs(D[0].at - r) ? l + L / 2 : r - L / 2;
      endLabel = [m - L / 2, m + L / 2]; return { s: 0 as 0 | 1, p: [m, 0, aE] as V3, dir: [1, 0, 0] as V3, out: [0, 0, 1] as V3, L, m: -99, y1: 0 }; })();
    if (at) { for (let k = seams.length - 1; k >= 0; k--) if (seams[k].s === at.s && Math.abs(seams[k].mid - at.m) < at.L * 0.45) seams.splice(k, 1); const z: V3 = at.dir, E: V3 = [-at.out[0], 0, -at.out[2]], W = (v: V3): V3 => [K.f.z[0] * v[0] + K.f.d[0] * v[2], v[1], K.f.z[2] * v[0] + K.f.d[2] * v[2]], zw = W(z), ew = W(E), flip = -ew[2] * zw[0] + ew[0] * zw[2] < 0, G = new Kit(w, { o: K.at(at.p[0], f.base + 5.3, at.p[2]), z: zw, y: [0, 1, 0], d: ew }, f.src, f.tag);
      let y = 0; f.stencil.forEach((t, k) => { const hh = Math.min(i(k ? 2.6 : 4.2), (at.L - i(7)) / textWidth(t)); y -= hh; letter(G, t, 0, y, hh, i(0.07), 'black_paint', 'its name, stencilled', 'stencil', flip); y -= hh * 0.55; }); }
  }
  const own = sheet;
  for (const q of seams) ribLater(w, { bars: [{ K, O: q.c, A: q.dir, B: q.out, L: Y, poly: [[-i(0.1), 0], [i(0.1), 0], [i(0.1), i(1)], [-i(0.1), i(1)]], l0: f.base, l1: q.h, mat: MT, what: 'its casing, a side: an angle up its middle', tag: 'rib' }], tries: [0, 0.25, -0.25, 0.5, -0.5].map(v => [q.dir[0] * v, 0, q.dir[2] * v] as V3), cope: true, own });
  // ---------------------------------------------------------------- the roof; where it steps, a strip across
  const RH = f.roofHoles ?? [], RS = stops(RH.flatMap(q => [q[0], q[1]]));
  for (let k = 0; k + 1 < RS.length; k++) {
    const a0 = RS[k], a1 = RS[k + 1], mid = (a0 + a1) / 2, h0 = h(a0), h1 = h(a1, false); let P: [P2, P2][] = [[[b0(a0), b0(a1, false)], [b1(a0), b1(a1, false)]]];
    for (const q of RH) if (mid > q[0] && mid < q[1]) P = P.flatMap(([l, r]): [P2, P2][] => q[2] >= Math.min(...r) || q[3] <= Math.max(...l) ? [[l, r]] : [...(q[2] > Math.max(...l) ? [[l, [q[2], q[2]]] as [P2, P2]] : []), ...(q[3] < Math.min(...r) ? [[[q[3], q[3]], r] as [P2, P2]] : [])]);
    for (const [l, r] of P) { const L0 = Math.min(...l), L1 = Math.max(...r), more: Plane[] = [], sl = (l[1] - l[0]) / (a1 - a0), sr = (r[1] - r[0]) / (a1 - a0); if (L1 - L0 < 1e-5) continue;
      if (Math.abs(sl) > 1e-9) { const n = Math.hypot(1, sl); more.push([sl / n, 0, -1 / n, (-l[0] + sl * a0) / n]); } if (Math.abs(sr) > 1e-9) { const n = Math.hypot(1, sr); more.push([-sr / n, 0, 1 / n, (r[0] - sr * a0) / n]); }
      K.prism(O, A, Y, B, [[a0, h0], [a1, h1], [a1, h1 + T], [a0, h0 + T]], L0, L1, MT, 'its casing, the roof', 'casing', more); }
  }
  // its ribs across the roof, every two feet, clear of the openings
  for (let k = 0; k + 1 < f.roof.length; k++) { const p = f.roof[k], q = f.roof[k + 1], n = Math.round((q.a - p.a) / 2.2); if (n < 1) continue; const sl = (q.y - p.y) / (q.a - p.a), v = Math.hypot(1, sl);
    for (let j = n > 1 ? 1 : 0; j < (n > 1 ? n : 1); j++) { const a = p.a + (q.a - p.a) * (n > 1 ? j / n : 0.5); let L: [number, number][] = [[Math.max(b0(a), b0(a, false)) + i(0.5), Math.min(b1(a), b1(a, false)) - i(0.5)]]; for (const r of RH) if (a > r[0] - i(4) && a < r[1] + i(4)) L = L.flatMap(([l, e]): [number, number][] => r[2] - i(3) >= e || r[3] + i(3) <= l ? [[l, e]] : [[l, r[2] - i(3)], [r[3] + i(3), e]]);
      const y = p.y + sl * (a - p.a) + T, w0 = i(0.1); for (const [l, e] of L) if (e - l > 0.4) ribLater(w, { bars: [{ K, O: [0, y, a], A: [0, sl / v, 1 / v], B: [0, 1 / v, -sl / v], L: B, poly: [[-w0, 0], [w0, 0], [w0, i(1)], [-w0, i(1)]], l0: l, l1: e, mat: MT, what: 'its casing, the roof: an angle across it', tag: 'rib' }], tries: [0, 0.25, -0.25].map(u => [0, sl / v * u, u / v] as V3), cope: true, own }); } }
  // ---------------------------------------------------------------- shut to the wall: an angle caulked to both along its sides and its roof; a sheet over the plenum's slab where the roof stands higher
  if (f.shut) { const q = f.shut, a = q.wall, t = i(0.19), top = Math.min(q.high, h(f.sides[0].a) + T), aS = f.sides[0].a, V = 'its casing: the angle that shuts it to the wall', shut = (...q: Parameters<Kit['box']>) => ribLater(w, { bars: [barOf(K, ...q)], cope: true, own, gap: -0.001 });
    for (const s of [0, 1] as const) { const g = s ? 1 : -1, e = s ? b1(aS) : b0(aS), r = q.reach?.[s] ?? i(2), B0 = (u: number, v: number): [number, number] => g > 0 ? [e + u, e + v] : [e - v, e - u]; { const [l, m] = B0(i(0.01), r); shut(l, f.base, a + i(0.02), m, top, a + t, MT, V, 'shut'); } { const [l, m] = B0(i(0.01), t); shut(l, f.base, a + t, m, Math.min(top, h(aS)), a + i(2), MT, V, 'shut'); } }
    if (q.over === undefined) { if (h(aS) + T < q.high - i(0.3)) { if (aS - a > i(0.1)) K.box(b0(aS) + i(2.02), h(aS), a + i(0.03), b1(aS) - i(2.02), h(aS) + T, aS, MT, 'its casing, the roof, on to the wall', 'casing'); const y = h(aS) + T, m = Math.min(y + i(2), q.high); shut(b0(aS) + i(2.02), y + i(0.01), a + i(0.02), b1(aS) - i(2.02), m, a + t, MT, V, 'shut'); shut(b0(aS) + i(2.02), y + i(0.01), a + t, b1(aS) - i(2.02), y + t, a + i(2), MT, V, 'shut'); } }
    else if (h(aS) - q.over > i(0.5)) { shut(b0(aS) + T, q.over - i(1.5), aS, b1(aS) - T, h(aS), aS + i(0.5), MT, "its casing, shut over the plenum's slab", 'casing'); shut(b0(aS), q.over + i(0.02), aS - i(1.4), b1(aS), q.over + t, aS - i(0.02), MT, "its casing: the angle on the plenum's slab", 'shut'); shut(b0(aS), q.over + t, aS - t, b1(aS), Math.min(q.over + i(1.5), h(aS) + T), aS - i(0.02), MT, "its casing: the angle on the plenum's slab", 'shut'); } }
  for (let k = 0; k + 1 < f.roof.length; k++) if (Math.abs(f.roof[k + 1].a - f.roof[k].a) < 1e-9) { const a = f.roof[k].a, [y0, y1] = [f.roof[k].y, f.roof[k + 1].y], up = y1 > y0; K.box(b0(a) + (up ? T : 0), Math.min(y0, y1) + T, up ? a : a - T, b1(a) - (up ? T : 0), Math.max(y0, y1), up ? a + T : a, MT, 'its casing, a step of the roof', 'casing'); }
  // ---------------------------------------------------------------- the end wall
  if (!f.noEnd) {
    const D = f.doors.filter(d => d.side === 'end'), H = h(aE, false); const p = f.sides[f.sides.length - 2], q = f.sides[f.sides.length - 1], deep = (u: number, v: number) => T * Math.hypot(1, (v - u) / (q.a - p.a)); /* (v2.19.2: a side that comes in at a slant is deeper across) */ let R: [number, number, number, number][] = [[b0(aE, false) + deep(p.b0, q.b0), b1(aE, false) - deep(p.b1, q.b1), f.base, H]]; for (const q of f.endHoles ?? []) R = cutRect(R, q);
    for (const d of D) { const foot = f.base + (d.foot ?? i(3)); R = cutRect(R, [d.at - d.w / 2, d.at + d.w / 2, foot, foot + d.h]); access(d, [d.at - d.w / 2, foot, aE], [1, 0, 0], [0, 0, 1], d.w); }
    for (const q of R) K.box(q[0], q[2], aE - T, q[1], q[3], aE, MT, 'its casing, the end', 'casing');
    // (its angles, up and down; clear of the openings, the doors and its name)
    const l = b0(aE, false), W = b1(aE, false) - l, n = Math.max(1, Math.round(W / 2.2)), w0 = i(0.1); for (let k = n > 1 ? 1 : 0; k < Math.max(n, 1); k++) { const b = l + W * (n > 1 ? k / n : 0.5); if (endLabel && b > endLabel[0] && b < endLabel[1]) continue; let Y2: [number, number][] = [[f.base, H]];
      for (const [q0, q1, y0, y1] of [...(f.endHoles ?? []).map(q => [q[0] - i(2), q[1] + i(2), q[2] - i(2), q[3] + i(2)]), ...D.map(d => { const y = f.base + (d.foot ?? i(3)); return [d.at - d.w / 2 - i(4.5), d.at + d.w / 2 + i(4.5), y - i(2), y + d.h + i(2)]; })]) if (b > q0 && b < q1) Y2 = Y2.flatMap(([p, r]): [number, number][] => y0 >= r || y1 <= p ? [[p, r]] : [[p, y0], [y1, r]]);
      for (const [p, r] of Y2) if (r - p > 0.4) ribLater(w, { bars: [{ K, O: [b, 0, aE], A: B, B: A, L: Y, poly: [[-w0, 0], [w0, 0], [w0, i(1)], [-w0, i(1)]], l0: p, l1: r, mat: MT, what: 'its casing, the end: an angle up it', tag: 'rib' }], cope: true, own: sheet }); }
  }
  for (const v of f.dividers ?? []) { const S = stops([v.a0, v.a1]).filter(a => a >= v.a0 - 1e-6 && a <= v.a1 + 1e-6); for (let k = 0; k + 1 < S.length; k++) { const h0 = h(S[k]), h1 = h(S[k + 1], false); K.prism(O, A, Y, B, [[S[k], f.base], [S[k + 1], f.base], [S[k + 1], h1], [S[k], h0]], v.b - i(0.5), v.b + i(0.5), MT, '"sheet metal divider" (M-A-2 rev 4)', 'divider'); } }

  /** an access door: its opening's foot at p, along dir for L, seen from out */
  function access(d: AccessDoor, p: V3, dir: V3, out: V3, L: number) {
    const s: V3 = d.flip ? [-dir[0], 0, -dir[2]] : dir, hinge: V3 = d.flip ? [p[0] + dir[0] * L, p[1], p[2] + dir[2] * L] : p, W = L, H = d.h, g = i(0.2), lap = i(1.25), zd = K.dir(...s), od = K.dir(...out), yaw = Math.atan2(zd[0], zd[2]), sw = Math.cos(yaw) * od[0] - Math.sin(yaw) * od[2] > 0 ? 1 : -1, what = `an access door, ${Math.round(d.w * 12)} x ${Math.round(d.h * 12)}`;
    const o = K.at(...hinge), pivot: V3 = [o[0] - zd[0] * i(1.6) + od[0] * i(0.9), o[1], o[2] - zd[2] * i(1.6) + od[2] * i(0.9)];
    const J = new Kit(w, { o, z: zd, y: [0, 1, 0], d: od }, `${f.src}: ${what}`, f.tag), bench = new World('leaf'), M = new Kit(bench, { o: [-sw * i(0.9), 0, i(1.6)], z: [0, 0, 1], y: [0, 1, 0], d: [sw, 0, 0] }, `${f.src}: ${what}`, `${f.tag}:door`);
    M.collide = true; { const gz = g + (d.side === 'end' ? 0 : T * Math.abs(dir[0] / dir[2])) /* (in a slanted side the sheet's edges stand square to the unit, not to the leaf) */; M.box(gz, g, -T + i(0.1), W - gz, H - g, i(0.12), MT, 'its leaf', 'leaf'); } M.collide = false; M.box(-lap, -lap, i(0.12), W + lap, H + lap, i(0.35), MT, 'its leaf, lapping the frame', 'leaf');
    for (const y of [H * 0.16, H * 0.84]) {
      M.box(-i(1.35), y - i(1.5), i(0.35), i(2.5), y + i(1.5), i(0.5), 'steel', 'a strap hinge', 'hinge'); M.turn([-i(1.6), 0, i(0.9)], 'y', [[y - i(1.5), i(0.3)], [y + i(1.5), i(0.3)]], 'steel', 'a hinge\'s barrel', 'hinge');
      J.turn([-i(1.6), 0, i(0.9)], 'y', [[y - i(2.4), i(0.3)], [y - i(1.55), i(0.3)]], 'steel', 'a hinge\'s pin, on the frame', 'hinge'); J.box(-i(2.2), y - i(2.4), 0, -i(1.28), y - i(1.55), i(0.6), 'steel', 'a hinge\'s pin, on the frame', 'hinge');
      const z = W + i(0.2); M.turn([z, y, 0], 'd', [[i(0.35), i(0.55)], [i(0.9), i(0.55)], [i(0.9), i(0.4)], [i(1.3), i(0.4)]], 'steel', 'a cam latch', 'latch'); M.box(z - i(4.2), y - i(0.4), i(0.95), z - i(0.45), y + i(0.4), i(1.25), 'black_paint', 'a cam latch, its lever', 'latch');
    }
    M.box(W * 0.5 - i(4), H * 0.6, i(0.35), W * 0.5 + i(4), H * 0.6 + i(5), i(0.4), 'enamel', 'its plate: "DANGER / FAN INSIDE STARTS WITHOUT WARNING" (ASSUMED)', 'plate');
    const m = mover(w, bench, open => ({ p: pivot, yaw: yaw + sw * open * Math.PI * 0.55 })); w.doors.push({ leaf: m.parts[0].s, hinge: pivot, closedYaw: yaw, swing: sw, open: 0, target: 0, label: `access door, ${f.label}`, locked: '', reach: W, movers: [m], parts: m.parts });
  }

  // ---------------------------------------------------------------- the filter
  const boxes: { kind: string; a0: number; a1: number; b0: number; b1: number; y0: number; y1: number }[] = [];
  for (const [zi, zone] of (f.zones ?? [null]).entries()) {
  const in0 = (a: number) => Math.max(b0(a) + T, zone?.[0] ?? -1e9) + i(0.05), in1 = (a: number) => Math.min(b1(a) - T, zone?.[1] ?? 1e9) - i(0.05), roof = (a: number) => h(a) - i(0.05), foot = f.base;
  if (f.filter) {
    const { a0, a1, kind } = f.filter, l = in0(a0), r = in1(a0), y1 = Math.min(roof(a0), roof(a1)), W = r - l;
    if (kind === 'roll') {   // M-A-4 rev 4, section S5-2: the media between two spools, one over the other
      const m = (a0 + a1) / 2, FM = 'an automatic roll filter (M-A-142 rev 6)', sp = i(5.5), hy = y1 - i(13), ly = foot + i(13); K.box(l, foot, a0 + i(4), r, foot + i(1), a1 - i(4), 'filter_blue', `${FM}: its sill`, 'filter');
      for (const y of [hy, ly]) { K.turn([0, y, m + i(4)], 'z', [[l + i(2), sp], [r - i(2), sp]], 'filter_media', `${FM}: a spool of media`, 'filter'); }
      const n = Math.max(2, Math.round(W / 5)); for (let k = 0; k <= n; k++) { const z = l + (W - i(2)) * k / n; K.box(z, foot + i(1), m - i(5), z + i(2), y1, m - i(2.5), 'filter_blue', `${FM}: a post`, 'filter'); }
      for (const z of [l, r - i(1.9)]) K.box(z, foot + i(1), m - i(2.5), z + i(1.9), y1, m + i(10), 'filter_blue', `${FM}: an end frame, its chain inside`, 'filter');
      for (const y of [foot + i(1), y1 - i(2)]) for (let k = 0; k < n; k++) K.box(l + (W - i(2)) * k / n + i(2), y, m - i(5), l + (W - i(2)) * (k + 1) / n, y + i(2), m - i(2.5), 'filter_blue', `${FM}: a rail`, 'filter');
      for (let k = 0; k < n; k++) { const z0 = l + (W - i(2)) * k / n + i(2), z1 = l + (W - i(2)) * (k + 1) / n; K.box(z0, foot + i(3), m - i(3.6), z1, y1 - i(2), m - i(3.2), 'filter_media', `${FM}: the media`, 'media'); for (let y = foot + 1.6; y < y1 - 1; y += 1.5) K.box(z0, y, m - i(4.2), z1, y + i(0.3), m - i(3.6), 'steel', `${FM}: a wire across the media`, 'filter'); }
      // the drive, outside the casing (the small square beside each filter on M-A-2)
      const far = f.filter!.far, z = far ? b1(m) : b0(m), dz = i(9); if (!zi) K.box(far ? z : z - dz, y1 - i(18), m - i(5), far ? z + dz : z, y1 - i(8), m + i(5), 'equip_dark', `${FM}: its drive outside the casing`, 'filter');
      // (bays side by side: the last one's on the far side, one between them on the roof: E-A-2 has a motor and a switch to each)
      if (f.zones && zi === f.zones.length - 1 && zi) K.box(b1(m), y1 - i(18), m - i(5), b1(m) + dz, y1 - i(8), m + i(5), 'equip_dark', `${FM}: its drive outside the casing`, 'filter');
      else if (zi) K.box(l + i(6), h(m) + T, m - i(5), l + i(16), h(m) + T + dz, m + i(5), 'equip_dark', `${FM}: its drive on the casing's roof`, 'filter');
    } else {                 // racks of 24" x 24" cells
      const FM = 'filter cells, 24 x 24, in racks (M-A-142 rev 6)', m = a0 + i(4), nz = Math.max(1, Math.round(W / 2)), ny = Math.max(1, Math.round((y1 - foot) / 2)), dz = W / nz, dy = (y1 - foot) / ny, e = i(0.9), bar = 'filter_blue';
      for (let k = 0; k <= nz; k++) { const z = l + dz * k; K.box(Math.max(l, z - e), foot, m - i(2), Math.min(r, z + e), y1, m + i(2), bar, `${FM}: the rack`, 'filter'); }
      for (let k = 0; k < nz; k++) for (let j = 0; j <= ny; j++) { const y = foot + dy * j; K.box(k ? l + dz * k + e : l + e, Math.max(foot, y - e), m - i(2), k < nz - 1 ? l + dz * (k + 1) - e : r - e, Math.min(y1, y + e), m + i(2), bar, `${FM}: the rack`, 'filter'); }
      for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) K.box(l + dz * k + e, foot + dy * j + e, m - i(1), l + dz * (k + 1) - e, foot + dy * (j + 1) - e, m + i(1), 'filter_media', FM, 'media');
    }
  }
  // ---------------------------------------------------------------- the coils: sections of tubes in frames, side by side and in tiers, sheet metal round them
  for (const c of f.coils) {
    const l = in0(c.a0), r = in1(c.a0), W = r - l, SH = 37.4375 / 12, SL = c.tube + i(5), y1 = Math.min(roof(c.a0), roof(c.a1)), what = `${c.kind} coil`; let wide = Math.max(1, Math.min(c.sections, Math.floor((W + 0.3) / SL))); while (c.sections % wide) wide--; const high = c.sections / wide, sl = Math.min(SL, W / wide), sh = Math.min(c.tier ?? SH, (y1 - foot - i(2)) / high), z0 = l + (W - sl * wide) / 2, yb = foot + Math.min(i(14), Math.max(0, (y1 - foot - sh * high) * 0.6)), n = Math.min(c.rows, 3), dp = Math.min(c.a1 - c.a0, i(4.5) + i(1.5) * c.rows), am = (c.a0 + c.a1) / 2, d0 = am - dp / 2, d1 = am + dp / 2, FR = i(1.5);
    const sheet = (p: number, q: number, y0: number, y2: number) => { if (q - p > i(0.1) && y2 - y0 > i(0.1)) K.box(p, y0, am - i(0.06), q, y2, am + i(0.06), MT, `sheet metal round the ${what}`, 'safing'); }; sheet(l, r, foot, yb); sheet(l, r, yb + sh * high, y1); sheet(l, z0, yb, yb + sh * high); sheet(z0 + sl * wide, r, yb, yb + sh * high);
    for (let k = 0; k < wide; k++) for (let j = 0; j < high; j++) {
      const p = z0 + sl * k + i(0.02), q = p + sl - i(0.04), y0 = yb + sh * j + i(0.02), y2 = y0 + sh - i(0.04); K.box(p, y0, d0, p + FR, y2, d1, 'galv_deck', `${what}: a section's frame`, 'coil'); K.box(q - FR, y0, d0, q, y2, d1, 'galv_deck', `${what}: a section's frame`, 'coil'); K.box(p + FR, y0, d0, q - FR, y0 + FR, d1, 'galv_deck', `${what}: a section's frame`, 'coil'); K.box(p + FR, y2 - FR, d0, q - FR, y2, d1, 'galv_deck', `${what}: a section's frame`, 'coil');
      const fin0 = d0 + i(1), fin1 = d1 - i(1), m = 10; K.box(p + FR, y0 + FR, fin0, q - FR, y2 - FR, fin1, 'coil_fins', `${what}: its fins, eight to the inch`, 'fins');
      for (let t = 0; t < m; t++) { const y = y0 + FR + (sh - 2 * FR) * (t + 0.5) / m; K.box(p + FR, y - i(0.3), fin0 - i(0.35), q - FR, y + i(0.3), fin0, 'coil_tube', `${what}: a tube`, 'tube'); } void n;
    }
    boxes.push({ kind: c.kind, a0: d0, a1: d1, b0: z0, b1: z0 + sl * wide, y0: yb, y1: yb + sh * high });
  }
  }
  // ---------------------------------------------------------------- the hoods: the roof and the end wall are left open under them (roofHoles, endHoles)
  for (const q of f.hoods ?? []) {
    const y0 = h(q.a0), R = q.ridge, F = q.foot, aX = R[0] + (F[0] - R[0]) * (R[1] - y0) / (R[1] - F[1]), what = 'its casing, the hood over a fan (M-A-5 rev 5, S5-4)', nor = (p: P2, r: P2): P2 => { const l = Math.hypot(r[0] - p[0], r[1] - p[1]); return [-(r[1] - p[1]) / l, (r[0] - p[0]) / l]; }, off = (p: P2, n: P2): P2 => [p[0] + n[0] * T, p[1] + n[1] * T];
    const P0: P2 = [q.a0, y0], n1 = nor(P0, R), n2 = nor(R, F), slab = (poly: P2[], l: number, r: number) => K.prism(O, A, Y, B, poly, l, r, MT, what, 'casing'), D = Math.hypot(F[0] - R[0], F[1] - R[1]), at = (t: number): P2 => [R[0] + (F[0] - R[0]) * t / D, R[1] + (F[1] - R[1]) * t / D], front = (t0: number, t1: number, l: number, r: number) => { const a = at(t0), b = at(t1); slab([a, b, off(b, n2), off(a, n2)], l, r); };
    const flat = R[1] - y0 < 0.02, up: P2 = [q.a0, y0 + T / Math.max(0.2, n1[1])];   // (its first plate is cut upright, against the roof's edge)
    if (!flat) { slab([P0, R, off(R, n1), up], q.b0, q.b1); slab([R, off(R, n1), off(R, n2)], q.b0, q.b1); } else slab([R, [R[0], R[1] + T], off(R, n2)], q.b0, q.b1); slab([F, [aE, F[1]], [aE, F[1] + T], off(F, n2)], q.b0, q.b1);
    const [h0, h1, t0, t1] = q.hole; front(0, t0, q.b0, q.b1); front(t1, D, q.b0, q.b1); front(t0, t1, q.b0, h0); front(t0, t1, h1, q.b1);
    if (!flat) for (const l of [q.b0, q.b1 - T]) slab([P0, R, [aX, y0]], l, l + T); for (const l of [q.b0 - T, q.b1]) slab([[aX, y0], F, [aE - T, F[1]], [aE - T, y0]], l, l + T);
  }
  return { K, h, b0, b1, coils: boxes };
}
