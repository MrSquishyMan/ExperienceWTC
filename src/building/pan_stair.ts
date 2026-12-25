// The building's own stairs (v2.9.4): Stair No. 3 from the First Floor to B6 and stair J-4 from B1 to B6, after the typical stair details, A-AB-204 and
// A-AB-205 (scale 1 1/2" = 1'-0").  The layout (strings, risers, platforms): tools/plans/stairs.py -> data/tower_a/stairs.json, docs/readings/stairs.md.
//   stringers   10" channels, 8.4 lb (10 [ 8.4: scaled 10" x 1 1/2"), toes away from the flight, the top edge 1 1/2" over the nosings; on the wall's
//               side they bend into the platforms' stringers (1 1/2" + 2 1/2" of slab + 6" = the same 10"), on the well's side they die at the newels
//   treads      1 1/2" of cement on a steel sub-tread (1/8", turned up at the nosing), steel risers 1" behind the nosings, on angle brackets
//               L1 1/2 x 1 1/2 x 3/16, two bolts a leg
//   platforms   2 1/2" of concrete on a ribbed steel pan, a 6" channel at the front 1" behind the riser, 10" channels along the walls
//   newels      4" x 4", a plate top and bottom, in the 4" well between the flights; on the lowest floor they stand on it at the second nosing, the
//               first tread before them round at its corner (A-A-18, El. 242; A-A-11)
//   handrails   pipe on a 1" x 1/2" channel, 1/2" sq. balusters at most 5" apart, the same channel on the stringer; 2'-10" over the nosings, 3'-0" on levels
//   on the walls  (v2.15.14, A-AB-205 R, S, U, V) 1 1/4" pipe 2 1/2" off the wall, 2'-10" over the nosings, its ends turned into the wall on a round flange, on goosenecks: where the wall stands (B6 to B4)
//   paint       (v2.15.14, the user's photographs of the towers' stairs, 1994): steel cream, treads, risers and landings grey, the rails and the marks in the pale luminous paint put on after 1993: a
//               band along each nosing and down both sides of the tread, a line that leads across the landing from flight to flight.  Their widths off the photographs: ASSUMED
// Not built: the block partitions under the lowest flights; above B4 the handrails on the walls (with the walls).
import D from '../../data/tower_a/stairs.json';
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import type { Plane } from '../world/cutgeom';
import { polyPlate, type P2 } from '../gen/plate';
import { boltAlong } from '../gen/bolt';
import { pipeAlong } from './iron_stair';
import { Kit } from '../gen/kit';

const IN = 1 / 12, ST = 'stair_paint', CO = 'concrete', GREY = 'stair_grey', GLOW = 'glow_paint';
const C10 = { d: 10 * IN, bf: 1.5 * IN, tf: 0.28 * IN, tw: 0.17 * IN }, C6 = { d: 6 * IN, bf: 1.92 * IN, tf: 0.343 * IN, tw: 0.2 * IN };
const UP = 1.5 * IN, TT = 1.5 * IN, PL = 0.125 * IN, NOS = 0.875 * IN, FILL = 2.5 * IN, NW = 4 * IN;       // stringer over nosing, tread, plate, riser's face behind the nosing, platform fill, newel
const RO = 0.83 * IN, RT = 0.14 * IN, CH = { w: 1 * IN, h: 0.5 * IN, t: 0.125 * IN }, BAL = 0.5 * IN, RAILC = 0.85 * IN;   // 1 1/4" std pipe; the channel; the baluster; the rail's middle off the well's edge

const FILM = 0.07 * IN, BAND = 2.75 * IN, SIDE = 2.75 * IN, LINE = 8 * IN;   // the marks: raised for the viewer's sake, along the nosing, along the sides, across the landing
const WALLED: Record<string, string[]> = { '3L': ['242a', '242b'], J4: ['242a', '242b', '253a'] };   // (the next ones up need B4's walls)
interface Flight { id: string; dir: 1 | -1; u1: number; n: number; bot: number; r: number; g: number; wallT: number; gapT: number; foot: 'edge' | 'floor' | 'plat' | 'strip'; head: 'edge' | 'plat' | 'strip'; edge?: number; slab?: number; footPlat?: string; headPlat?: string; rail: boolean; plain?: boolean; what: string }
interface Platform { id: string; kind: 'full' | 'strip'; el: number; a: number; into: 1 | -1; end: number; t0: number; t1: number; rear: 'wall' | 'guard' | 'slab'; arrT?: number; side?: boolean; fill?: number; railTo?: number; what: string }
interface Newel { u: number; dir: 1 | -1; t: number; lo: number; hi: number; stands: boolean }
interface EdgeGuard { u: number; dir: 1 | -1; t0: number; t1: number; el: number; h: number; what: string }
interface Stair { id: string; name: string; sheet: string; axis: 'x' | 'z'; flights: Flight[]; platforms: Platform[]; newels: Newel[]; guards: EdgeGuard[] }
type Pt = [number, number];
interface Cut { n: Pt; p: Pt }

const add2 = (a: Pt, b: Pt, k = 1): Pt => [a[0] + b[0] * k, a[1] + b[1] * k];
const unit = (a: Pt): Pt => { const l = Math.hypot(a[0], a[1]); return [a[0] / l, a[1] / l]; };
const meet = (p: Pt, d: Pt, q: Pt, e: Pt): Pt => { const k = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / (d[0] * e[1] - d[1] * e[0]); return add2(p, d, k); };

export function buildPanStairs(w: World): { notes: string[] } {
  const notes: string[] = [];
  for (const s of (D as unknown as { stairs: Stair[] }).stairs) { const n0 = w.solids.length; one(w, s); notes.push(`${s.name}: ${s.flights.length} flights, ${s.flights.reduce((k, f) => k + f.n, 0)} risers, ${s.platforms.length} platforms (${w.solids.length - n0} solids)`); }
  return { notes };
}

function one(w: World, S: Stair) {
  const az = S.axis === 'z';
  const W = (u: number, el: number, t: number): V3 => az ? [t, yOf(el), u] : [u, yOf(el), t];
  const V = (d: Pt): V3 => az ? [0, d[1], d[0]] : [d[0], d[1], 0];
  const T: V3 = az ? [1, 0, 0] : [0, 0, 1], U: V3 = az ? [0, 0, 1] : [1, 0, 0];
  const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
  const tag = (p: string) => `arch:stair:${S.id}:${p}`;
  const src = (what: string, part: string) => `${S.sheet}, A-AB-204 / 205: ${S.name}, ${what}; ${part}`;
  const TOP = [{ mat: GREY, dirs: [[0, 1, 0]] as V3[] }], face = (d: number) => [{ mat: GREY, dirs: [az ? [0, 0, -d] : [-d, 0, 0]] as V3[] }];   // (the grey: a tread's top, a riser's front)
  const box = (u0: number, u1: number, e0: number, e1: number, t0: number, t1: number, mat: string, sr: string, tg: string, paint?: { mat: string; dirs: V3[] }[]) => {
    const a = W(Math.min(u0, u1), Math.min(e0, e1), Math.min(t0, t1)), b = W(Math.max(u0, u1), Math.max(e0, e1), Math.max(t0, t1));
    w.solid({ c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], h: [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2, (b[2] - a[2]) / 2], mat, src: sr, tag: tag(tg), texel: 1 / 8, paint: paint ?? (mat === CO ? TOP : undefined) });
  };
  /** a mark in the luminous paint on a level face at El e */
  const mark = (u0: number, u1: number, e: number, t0: number, t1: number, sr: string) => { if (Math.abs(u1 - u0) < 1e-4 || Math.abs(t1 - t0) < 1e-4) return; const n = w.solids.length; box(u0, u1, e, e + FILM, t0, t1, GLOW, sr, 'mark'); if (w.solids.length > n) w.solids[n].collide = false; };
  /** a bar along the line p + k d (k0..k1), v0..v1 square to it (up), t0..t1 across, trimmed by planes in the flight's own plane */
  const bar = (p: Pt, d: Pt, k0: number, k1: number, v0: number, v1: number, t0: number, t1: number, cuts: Cut[], mat: string, sr: string, tg: string) => {
    const v: Pt = d[0] > 0 ? [-d[1], d[0]] : [d[1], -d[0]], m = add2(add2(p, d, (k0 + k1) / 2), v, (v0 + v1) / 2), c = W(m[0], m[1], (t0 + t1) / 2);
    const X = V(d), Y = V(v), Z = cross(X, Y);
    const cs: Plane[] = cuts.map(q => { const n = V(q.n); return [dot(n, X), dot(n, Y), dot(n, Z), dot(n, W(q.p[0], q.p[1], (t0 + t1) / 2)) - dot(n, c)] as Plane; });
    w.solid({ c, h: [(k1 - k0) / 2, (v1 - v0) / 2, Math.abs(t1 - t0) / 2], axes: [X, Y, Z], cuts: cs, mat, src: sr, tag: tag(tg), texel: 1 / 8 });
  };
  /** a level plate from a polygon in (u, t) */
  const flat = (poly: P2[], e0: number, e1: number, mat: string, sr: string, tg: string) => polyPlate(w, W(0, (e0 + e1) / 2, 0), U, T, poly, e1 - e0, { mat, src: sr, tag: tag(tg), texel: 1 / 8, paint: mat === CO ? TOP : undefined });
  const bolt = (p: V3, A: V3, X: V3, grip: number, d: number, sr: string) => boltAlong(w, p, A, X, grip, d, { mat: ST, src: sr, tag: tag(sr.includes('anchor ') ? 'anchor' : 'bolt') });

  // ---- a channel along a bent line (its top edge): `f` the web's face on the flight's side, the toes `toe` from it
  const stringer = (lines: { p: Pt; d: Pt }[], f: number, toe: number, ends: [Cut[], Cut[]], fl: [Cut[], Cut[]], sr: string) => {
    const J = lines.slice(1).map((l, i) => meet(lines[i].p, lines[i].d, l.p, l.d));
    lines.forEach((l, i) => {
      const cuts: Cut[] = [], bis = (a: Pt, b: Pt) => unit(add2(a, b));
      if (i > 0) { const n = bis(lines[i - 1].d, l.d); cuts.push({ n: [-n[0], -n[1]], p: J[i - 1] }); }
      if (i < lines.length - 1) cuts.push({ n: bis(l.d, lines[i + 1].d), p: J[i] });
      const first = i === 0, last = i === lines.length - 1, web = [...cuts, ...(first ? ends[0] : []), ...(last ? ends[1] : [])], flg = [...cuts, ...(first ? fl[0] : []), ...(last ? fl[1] : [])];
      const at = (c: Cut) => ((c.p[0] - l.p[0]) * c.n[0] + (c.p[1] - l.p[1]) * c.n[1]) / (l.d[0] * c.n[0] + l.d[1] * c.n[1]);
      const lo = Math.min(...web.filter(c => dot2(l.d, c.n) < -0.05).map(at)) - 1.2, hi = Math.max(...web.filter(c => dot2(l.d, c.n) > 0.05).map(at)) + 1.2;
      bar(l.p, l.d, lo, hi, -C10.d, 0, f, f + toe * C10.tw, web, ST, `${sr}, web`, 'stringer');
      for (const [a, b] of [[-C10.tf, 0], [-C10.d, -C10.d + C10.tf]]) bar(l.p, l.d, lo, hi, a, b, f + toe * C10.tw, f + toe * C10.bf, flg, ST, `${sr}, flange`, 'stringer');
    });
  };
  const dot2 = (a: Pt, b: Pt) => a[0] * b[0] + a[1] * b[1];
  // the 1" x 1/2" channel along a line, its web `down` (-1: at the bottom, the balusters stand in it; +1: at the top), v0 its web's outer face
  const chan = (p: Pt, d: Pt, v: number, side: 1 | -1, tc: number, cuts: Cut[], k0: number, k1: number, sr: string) => {
    const vs = (a: number, b: number): [number, number] => side > 0 ? [v + a, v + b] : [v - b, v - a];
    bar(p, d, k0, k1, ...vs(0, CH.t), tc - CH.w / 2, tc + CH.w / 2, cuts, GLOW, sr, 'rail');
    for (const q of [-1, 1]) bar(p, d, k0, k1, ...vs(CH.t, CH.h), tc + q * (CH.w / 2 - CH.t), tc + q * CH.w / 2, cuts, GLOW, sr, 'rail');
  };
  /** a balustrade over a bent line: `base` the stringer's top edges, `top` the lines of the rail's top; between two plumb faces u0 and u1 (dir from u0 to u1) */
  const balustrade = (base: { p: Pt; d: Pt }[], top: { p: Pt; d: Pt }[], u0: number, u1: number, tc: number, what: string) => {
    const dir = u1 > u0 ? 1 : -1, sr = src(what, 'handrail: 1 1/4" std pipe on a 1" x 1/2" channel (its size scaled)'), sb = src(what, 'baluster 1/2" sq., at most 5" apart, welded into the channels');
    const E0: Cut = { n: [-dir, 0], p: [u0, 0] }, E1: Cut = { n: [dir, 0], p: [u1, 0] };
    const vOf = (d: Pt): Pt => d[0] > 0 ? [-d[1], d[0]] : [d[1], -d[0]];
    const run = (ls: { p: Pt; d: Pt }[], v: number, f: (l: { p: Pt; d: Pt }, cuts: Cut[], k0: number, k1: number, a: Pt, b: Pt, i: number) => void) => {
      const off = ls.map(l => ({ p: add2(l.p, vOf(l.d), v), d: l.d }));
      const J = off.slice(1).map((l, i) => meet(off[i].p, off[i].d, l.p, l.d));
      off.forEach((l, i) => {
        const c0: Cut = i ? { n: mul2(unit(add2(off[i - 1].d, l.d)), -1), p: J[i - 1] } : E0, c1: Cut = i < off.length - 1 ? { n: unit(add2(l.d, off[i + 1].d)), p: J[i] } : E1;
        const at = (c: Cut) => ((c.p[0] - l.p[0]) * c.n[0] + (c.p[1] - l.p[1]) * c.n[1]) / dot2(l.d, c.n), k0 = at(c0), k1 = at(c1);
        f(ls[i], [c0, c1], k0, k1, add2(l.p, l.d, k0), add2(l.p, l.d, k1), i);
      });
      return J;
    };
    const JB = run(base, 0, (l, c, k0, k1) => chan(l.p, l.d, 0, 1, tc, c, k0 - 0.2, k1 + 0.2, sr));
    const JT = run(top, -2 * RO, (l, c, k0, k1) => chan(l.p, l.d, -2 * RO, -1, tc, c, k0 - 0.2, k1 + 0.2, sr));
    run(top, -RO, (_l, c, _k0, _k1, a, b) => {
      const d = unit([b[0] - a[0], b[1] - a[1]]), A = add2(a, d, -0.2), B = add2(b, d, 0.2);
      pipeAlong(w, W(A[0], A[1], tc), W(B[0], B[1], tc), RO, RT, c.map(q => [V(q.n), dot(V(q.n), W(q.p[0], q.p[1], tc))] as [V3, number]), tag('rail'), sr, 48, GLOW);
    });
    const L = Math.abs(u1 - u0), m = Math.ceil(L / (5 * IN) - 1e-6);
    for (let k = 1; k < m; k++) {
      const u = u0 + dir * L * k / m, seg = (J: Pt[]) => J.filter(j => (u - j[0]) * dir > 0).length;
      const lb = base[seg(JB)], lt = top[seg(JT)], vb = vOf(lb.d), vt = vOf(lt.d);
      const y = (l: { p: Pt; d: Pt }) => l.p[1] + (u - l.p[0]) * l.d[1] / l.d[0], y0 = y(lb), y1 = y(lt);
      bar([u, 0], [1, 0], -BAL / 2, BAL / 2, y0 - 0.1, y1 + 0.1, tc - BAL / 2, tc + BAL / 2, [{ n: mul2(vb, -1), p: add2(lb.p, vb, CH.t) }, { n: vt, p: add2(lt.p, vt, -2 * RO - CH.t) }], ST, sb, 'baluster');
    }
  };
  /** the handrail on the wall along a flight (A-AB-205: R and S its end, U its bracket, V its section) */
  function wallRail(f: Flight, sr: (p: string) => string) {
    const s = Math.sign(f.gapT - f.wallT), d = f.dir, tc = f.wallT + s * 2.5 * IN, th = unit([d * f.g, f.r]), y0 = f.bot + f.r + 34 * IN - RO, R = 1.75 * IN, L = (f.n - 1) * Math.hypot(f.g, f.r), sp = sr('handrail on the wall, 1 1/4" std pipe, 2\'-10" over the nosings, 2 1/2" off the wall'), sk = sr('its bracket and flange (A-AB-205 U, V; sizes scaled)');
    const at = (k: number, t: number): V3 => W(f.u1 + th[0] * k, y0 + th[1] * k, t), D = V(th), pipe = (a: V3, b: V3, ends: [V3, number][]) => pipeAlong(w, a, b, RO, RT, ends, tag('wallrail'), sp, 48, GLOW);
    // (the run, and at each end a bend of six pieces, mitred, then straight to the flange)
    pipe(at(-0.2, tc), at(L + 0.2, tc), [[mul(D, -1), -dot(D, at(0, tc))], [D, dot(D, at(L, tc))]]);
    for (const [k0, q] of [[0, -1], [L, 1]] as [number, number][]) {
      const n = 6, p = (a: number): V3 => at(k0 + q * R * Math.sin(a), tc - s * R * (1 - Math.cos(a))), dir = (a: number): V3 => { const v = mul(D, q * Math.cos(a)), t = mul(T, -s * Math.sin(a)); return [v[0] + t[0], v[1] + t[1], v[2] + t[2]]; };
      // (the bend's corners stand on the tangents: the middle lines meet in the planes between two pieces)
      const da = Math.PI / 2 / n, rr = R / Math.cos(da / 2), c = (j: number): V3 => { const a = (j + 0.5) * da; return at(k0 + q * rr * Math.sin(a), tc - s * (R - rr * Math.cos(a))); }, C: V3[] = [p(0), ...Array.from({ length: n }, (_, j) => c(j)), W(f.u1 + th[0] * (k0 + q * R), y0 + th[1] * (k0 + q * R), f.wallT + s * 0.2 * IN)];
      for (let j = 0; j + 1 < C.length; j++) {
        const a = C[j], b = C[j + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), e: V3 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l], ex = (v: V3, k: number): V3 => [v[0] + e[0] * k, v[1] + e[1] * k, v[2] + e[2] * k], m0 = j ? dir(j * da) : e, m1 = j + 2 < C.length ? dir((j + 1) * da) : e;
        pipe(ex(a, j ? -0.1 : 0), ex(b, j + 2 < C.length ? 0.1 : 0), [...(j ? [[mul(m0, -1), -dot(m0, a)] as [V3, number]] : []), ...(j + 2 < C.length ? [[m1, dot(m1, b)] as [V3, number]] : [])]);
      }
      flange(W(f.u1 + th[0] * (k0 + q * R), y0 + th[1] * (k0 + q * R), f.wallT), s, sk);
    }
    const m = Math.max(2, Math.ceil(L / 5)); for (let j = 0; j < m; j++) {
      const k = L * (j + 0.5) / m, o = at(k, tc), dn = 2.3 * IN, K = new Kit(w, { o: [o[0], o[1], o[2]], z: U, y: [0, 1, 0], d: mul(T, -s) }, sk, tag('wallrail')), rs = RO + 0.15 * IN, q = Math.PI / 180, sg = Math.sign(th[0]), nz = -th[1] * sg, ny = Math.abs(th[0]);   // (nz, ny: square to the pipe, up)
      K.prism([0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0], Array.from({ length: 16 }, (_, m) => [0.3 * IN * Math.cos((m + 0.5) * 22.5 * q), 0.3 * IN * Math.sin((m + 0.5) * 22.5 * q)] as [number, number]), -dn + 0.3 * IN, 0, ST, 'the gooseneck, its top cut to the pipe\'s slope', 'bracket', [[nz, 0, ny, -rs]]);
      for (const m of [-35, 0, 35]) K.prism([0, 0, 0], [0, 0, 1], [nz, ny, 0], [th[0], th[1], 0], ([[RO, -17.5], [rs, -17.5], [rs, 17.5], [RO, 17.5]] as [number, number][]).map(([r, h]) => { const v = r / Math.cos(17.5 * q); return [v * Math.sin((m + h) * q), -v * Math.cos((m + h) * q)] as [number, number]; }), -0.9 * IN, 0.9 * IN, ST, 'the saddle under the pipe', 'bracket');
      K.turn([0, -dn, 0], 'd', [[0.3 * IN, 0.3 * IN], [2.5 * IN - 0.55 * IN, 0.3 * IN]], ST, 'the gooseneck', 'bracket');
      K.prism([0, -dn, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0], [[-0.3 * IN, 0.3 * IN], [-0.21 * IN, -0.05 * IN], [0.05 * IN, -0.3 * IN], [0.3 * IN, -0.3 * IN], [0.3 * IN, 0.3 * IN]], -0.3 * IN, 0.3 * IN, ST, 'the gooseneck\'s bend', 'bracket');
      flange(W(f.u1 + th[0] * k, y0 + th[1] * k - dn, f.wallT), s, sk, true);
    }
  }
  /** a round flange on a wall, 3 7/8" across, four screws; `neck`: swelling to a bracket's arm */
  function flange(p: V3, s: number, sk: string, neck = false) {
    const K = new Kit(w, { o: p, z: U, y: [0, 1, 0], d: mul(T, s) }, sk, tag('wallrail'));
    K.turn([0, 0, 0], 'd', [[0, 1.94 * IN], [0.2 * IN, 1.94 * IN]], ST, 'its flange', 'flange'); if (neck) K.turn([0, 0, 0], 'd', [[0.2 * IN, 0.7 * IN], [0.55 * IN, 0.3 * IN]], ST, 'its neck', 'flange');
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) K.slotted([a * 1.4 * IN, b * 1.4 * IN, 0.2 * IN], 1, 0.36 * IN, ST, 'a screw', 'screw');
  }
  const mul2 = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
  const plats = new Map(S.platforms.map(p => [p.id, p]));

  // ---- the flights
  for (const f of S.flights) {
    const s = Math.sign(f.gapT - f.wallT), d = f.dir, a = f.wallT + s * C10.bf, b = f.gapT - s * C10.tw, N = (i: number) => f.u1 + d * (i - 1) * f.g, el = (i: number) => f.bot + i * f.r;
    const wh = `${f.what}: ${f.n} risers of ${(f.r * 12).toFixed(2)}", ${f.n - 1} treads of 9 1/2"`, sr = (p: string) => src(wh, p);
    const sT = sr('cement tread 1 1/2"'), sP = sr('steel sub-tread and riser, 1/8"'), sB = sr('angle bracket L1 1/2 x 1 1/2 x 3/16 (size scaled)'), sBo = sr('bolt 3/8", the bracket to the stringer'), sM = 'the user, 2026-12-24: photographs of the towers\' stairs, 1994: ' + sr('luminous paint: the nosing and both sides of the tread');
    const plate = (i: number) => i === f.n && f.head === 'edge' ? N(i) + d * Math.min(NOS, (f.edge! - N(i)) * d - PL) : N(i) + d * NOS, AL = 1.5 * IN, AT = 0.1875 * IN;
    const round = f.foot === 'floor' && !f.plain, R = 7 * IN;     // (plain: the first tread square, the newel at its own nosing: Stair 2 at Floor 2, A-A-22)
    const eFoot = f.foot === 'edge' ? f.edge! : f.foot === 'floor' ? N(round ? 2 : 1) : f.u1 - d * IN, eHead = f.head === 'edge' ? f.edge! : N(f.n) + d * 2 * IN;
    const behind = (u: number) => [[eFoot, d], [eHead, -d]].some(([e, k]) => (u - e) * k > -0.5 * IN && (u - e) * k < NW + 0.5 * IN);     // (where a newel stands against the web)
    // ---- treads and risers
    for (let i = 1; i <= f.n; i++) {
      const y = el(i), back = plate(i) + d * PL;
      const low = i > 1 ? el(i - 1) - TT - PL : f.foot === 'edge' ? f.bot - TT - PL : f.bot;
      if (i === 1 && round) {
        // the first tread, round at its corner by the newel: to the well's edge, a quarter circle of 7"
        const c: P2 = [N(1) + d * R, f.gapT - s * R], pt = (r: number, q: number): P2 => [c[0] - d * r * Math.cos(q), c[1] + s * r * Math.sin(q)], K = 8, da = Math.PI / 2 / K;
        for (let k = 0; k < K; k++) {
          flat([c, pt(R - PL, k * da), pt(R - PL, (k + 1) * da)], y - TT, y, CO, sT, 'tread');
          flat([c, pt(R - PL, k * da), pt(R - PL, (k + 1) * da)], y - TT - PL, y - TT, ST, sP, 'pan');
          flat([pt(R - PL, k * da), pt(R, k * da), pt(R, (k + 1) * da), pt(R - PL, (k + 1) * da)], y - TT - PL, y, ST, sP, 'pan');
          flat([pt(R - NOS - PL, k * da), pt(R - NOS, k * da), pt(R - NOS, (k + 1) * da), pt(R - NOS - PL, (k + 1) * da)], low, y - TT - PL, ST, sP, 'riser');
        }
        for (let k = 0; k < K; k++) { const n = w.solids.length; flat([pt(R - BAND, k * da), pt(R, k * da), pt(R, (k + 1) * da), pt(R - BAND, (k + 1) * da)], y, y + FILM, GLOW, sM, 'mark'); for (let q = n; q < w.solids.length; q++) w.solids[q].collide = false; }
        mark(N(1), N(1) + d * BAND, y, a, c[1], sM); mark(c[0], N(2), y, f.gapT - s * BAND, f.gapT, sM); mark(N(1) + d * BAND, plate(2), y, a, a + s * SIDE, sM);
        const g1 = f.gapT - s * PL, g2 = f.gapT - s * NOS;
        for (const [m, e0, e1, sm, tg] of [[CO, y - TT, y, sT, 'tread'], [ST, y - TT - PL, y - TT, sP, 'pan']] as [string, number, number, string, string][]) {
          box(N(1) + d * PL, c[0], e0, e1, a, c[1], m, sm, tg);
          box(c[0], N(2), e0, e1, a, g1, m, sm, tg);
          box(N(2), plate(2), e0, e1, a, b, m, sm, tg);
        }
        box(N(1), N(1) + d * PL, y - TT - PL, y, a, c[1], GLOW, sP, 'pan'); box(c[0], N(2), y - TT - PL, y, g1, f.gapT, GLOW, sP, 'pan');
        box(plate(1), back, low, y - TT - PL, a, c[1], ST, sP, 'riser', face(d)); box(c[0], N(2), low, y - TT - PL, g2 - s * PL, g2, ST, sP, 'riser');
      } else {
        box(plate(i), back, low, y - TT - PL, a, b, ST, sP, 'riser', face(d));
        if (i < f.n) {
          mark(N(i), N(i) + d * BAND, y, a, b, sM); mark(N(i) + d * BAND, plate(i + 1), y, a, a + s * SIDE, sM); mark(N(i) + d * BAND, plate(i + 1), y, b - s * SIDE, b, sM);
          box(N(i), N(i) + d * PL, y - TT - PL, y, a, b, GLOW, sP, 'pan');
          box(N(i) + d * PL, plate(i + 1), y - TT - PL, y - TT, a, b, ST, sP, 'pan');
          box(N(i) + d * PL, plate(i + 1), y - TT, y, a, b, CO, sT, 'tread');
        }
      }
      if (i === 1 && f.foot === 'edge') box(f.edge!, plate(1), f.bot - TT, f.bot, a, b, CO, sr('cement fill between the slab\'s edge and the first riser (ASSUMED)'), 'tread');
      // the angle brackets on the two webs: under the sub-tread and behind the riser, two bolts each
      if (i === f.n) continue;
      for (const [face, q] of [[a, s], [b, -s]] as [number, number][]) {
        if (i === 1 && round && q === -s) continue;
        const tb0 = back, tb1 = plate(i + 1) - d * 0.25 * IN, yb = y - TT - PL, rl = low + (i === 1 ? 0.25 * IN : 0);
        box(tb0, tb1, yb - AT, yb, face, face + q * AL, ST, sB, 'bracket'); box(tb0, tb1, yb - AL, yb - AT, face, face + q * AT, ST, sB, 'bracket');
        box(back, back + d * AT, rl, yb - AL, face, face + q * AL, ST, sB, 'bracket'); box(back + d * AT, back + d * AL, rl, yb - AL, face, face + q * AT, ST, sB, 'bracket');
        const A: V3 = mul(T, -q), at = (u: number, e: number) => q === -s && behind(u) ? undefined : bolt(W(u, e, face + q * AT), A, U, AT + C10.tw, 0.375, sBo);
        const uw = back + d * 0.9 * IN, ln = (tb1 - uw) * d;
        // (none where the stringer's web is cut away: under its lower edge at the foot)
        const under = (u: number) => f.bot + f.r + UP + (u - f.u1) * d * f.r / f.g - C10.d / Math.cos(Math.atan2(f.r, f.g)) + 0.85 * IN;
        for (const k of [0.35, 0.8]) { const u = uw + d * ln * k; if (yb - 0.85 * IN > under(u)) at(u, yb - 0.85 * IN); }
        for (const e of [yb - AL - 0.9 * IN, rl + 1.1 * IN]) if (e > under(uw)) at(uw, e);
      }
    }
    if (f.head === 'edge') {
      // the top nosing on the slab's edge: the same tread, cast to the slab
      const y = el(f.n), e = f.slab ?? f.edge!;
      mark(N(f.n), Math.abs(e - N(f.n)) < BAND ? e : N(f.n) + d * BAND, y, a, b, sM);
      box(N(f.n), N(f.n) + d * PL, y - TT - PL, y, a, b, GLOW, sP, 'pan'); box(N(f.n) + d * PL, e, y - TT, y, a, b, CO, sr('cement nosing at the slab\'s edge'), 'tread'); box(N(f.n) + d * PL, e, y - TT - PL, y - TT, a, b, ST, sP, 'pan');
    }
    if (WALLED[S.id]?.includes(f.id)) wallRail(f, sr);
    // ---- the stringers
    const th = unit([d * f.g, f.r]), fl = { p: [f.u1, f.bot + f.r + UP] as Pt, d: th };
    const pf = f.footPlat ? plats.get(f.footPlat)! : null, ph = f.headPlat ? plats.get(f.headPlat)! : null, lvl = (p: Platform, dir: number) => ({ p: [p.a, p.el + UP] as Pt, d: [dir, 0] as Pt });
    // (v2.11.4: a strip no longer than a tread, Stair 3 at Floor 2: the stringers go up from the slab's edge itself)
    const bare = pf?.kind === 'strip' && (f.u1 - d * f.g - pf.end) * d < NW;
    const lo = (u: number): Cut => ({ n: [-d, 0], p: [u, 0] }), hi = (u: number): Cut => ({ n: [d, 0], p: [u, 0] }), ss = sr('stringer, 10" channel 8.4 lb (size scaled)');
    {
      const parts = [...(pf && !bare ? [lvl(pf, d)] : []), fl, ...(ph ? [lvl(ph, d)] : [])];
      const e0: Cut[] = pf ? [lo(pf.end)] : f.foot === 'floor' ? [lo(plate(1)), { n: [0, -1], p: [0, f.bot] }] : [lo(eFoot)], e1: Cut[] = [hi(ph ? ph.end : eHead)];
      stringer(parts, a, -s, [e0, e1], [e0, e1], ss);
    }
    if (f.foot === 'floor') {
      // the wall stringer's foot: a clip angle on the slab, a bolt through the web and an anchor
      const u0 = plate(1) + d * (PL + AL + 0.1 * IN), u1 = u0 + d * 4 * IN, LT = 0.25 * IN, sc = sr('clip angle L3 x 3 x 1/4 x 0\'-4" at the stringer\'s foot (ASSUMED)');
      box(u0, u1, f.bot, f.bot + LT, a, a + s * 3 * IN, ST, sc, 'clip'); box(u0, u1, f.bot + LT, f.bot + 3 * IN, a, a + s * LT, ST, sc, 'clip');
      bolt(W(u0 + d * 1.4 * IN, f.bot + 1.9 * IN, a + s * LT), mul(T, -s), U, LT + C10.tw, 0.625, sr('bolt 5/8", the clip angle to the stringer'));
      bolt(W(u0 + d * 2 * IN, f.bot + LT, a + s * 1.9 * IN), [0, -1, 0], U, LT + 3 * IN, 0.625, sr('anchor 5/8" into the slab'));
    }
    // clip angles where a stringer meets a slab's edge, welded in the channel's pocket on the wall's side, anchored to the edge
    const clip = (u: number, dd: number, e0: number, e1: number, tn: number[]) => {
      const LT = 0.1875 * IN, p0 = a - s * C10.tw, p1 = a - s * C10.bf, sc = sr('clip angle, welded to the stringer, anchored to the slab\'s edge (ASSUMED)');
      box(u, u + dd * LT, e0, e1, p0, p1, ST, sc, 'clip'); box(u + dd * LT, u + dd * 1.25 * IN, e0, e1, p0, p0 - s * LT, ST, sc, 'clip');
      for (const e of tn) bolt(W(u + dd * LT, e, (p0 - s * LT + p1) / 2), V([-dd, 0]), T, LT + 2.5 * IN, 0.375, sr('anchor 3/8"'));
    };
    if (f.foot === 'edge') clip(eFoot, d, f.bot - 1.7 * IN, f.bot + 5 * IN, [f.bot - IN]);
    if (f.head === 'edge') clip(eHead, -d, el(f.n) - 8 * IN, el(f.n) - 0.5 * IN, [el(f.n) - 6 * IN, el(f.n) - 2.5 * IN]);
    {
      const strip0 = pf && pf.kind === 'strip' ? pf : null, strip1 = ph && ph.kind === 'strip' ? ph : null, parts = [...(strip0 && !bare ? [lvl(strip0, d)] : []), fl, ...(strip1 ? [lvl(strip1, d)] : [])];
      const n0 = strip0 ? strip0.end + d * NW : eFoot + d * NW, n1 = strip1 ? strip1.end : eHead - d * NW;
      const flr: Cut[] = f.foot === 'floor' && !round ? [{ n: [0, -1], p: [0, f.bot] }] : [], flg0: Cut[] = [lo(n0), ...flr], flg1: Cut[] = [hi(n1)];
      stringer(parts, b, s, [[lo(strip0 ? strip0.end : eFoot), ...flr], [hi(strip1 ? strip1.end : eHead)]], [flg0, flg1], ss);
      if (f.rail) {
        const top = [...(strip0 && !bare ? [{ p: [strip0.a, strip0.el + 36 * IN] as Pt, d: [d, 0] as Pt }] : []), { p: [f.u1, f.bot + f.r + 34 * IN] as Pt, d: th }];
        balustrade(parts, top, n0, n1, f.gapT + s * RAILC, wh);
      }
    }
  }

  // ---- the platforms
  for (const p of S.platforms) {
    const F = p.fill ?? FILL;
    const i = p.into, C = p.a + i * 2 * IN, P = p.el, wh = p.what, sr = (q: string) => src(wh, q);
    const sC = sr(p.fill ? `${Math.round(p.fill * 12)}" conc. slab` : '2 1/2" concrete fill'), sPan = sr('ribbed steel pan (1/8", ribs 1/4" x 3" at 1\'-0" ASSUMED)'), s6 = sr('6" channel 8.2 lb'), s10 = sr('platform stringer, 10" channel 8.4 lb (size scaled)');
    const full = p.kind === 'full', back = p.rear === 'slab' ? p.end : p.end - i * C10.bf;
    const fs = S.flights.filter(f => f.footPlat === p.id || f.headPlat === p.id);
    // the stringers' webs along the sides
    const lo = Math.min(p.t0, p.t1), hi = Math.max(p.t0, p.t1);
    const i0 = full || fs[0].wallT === lo ? lo + C10.bf : lo + C10.tw, i1 = full || fs[0].wallT === hi ? hi - C10.bf : hi - C10.tw;
    // (v2.10.4, a 4" slab: held by its front channel, the channel's top under the nosing; A-A-18 section A-A)
    const q0 = p.fill ? C + i * C6.bf : C;
    if (p.fill) { box(C, q0, P - TT, P, i0, i1, CO, sC, 'platform'); box(C, q0, P - TT - PL, P - TT, i0, i1, ST, sPan, 'pan'); }
    box(q0, back, P - F, P, i0, i1, CO, sC, 'platform');
    box(q0, back, P - F - PL, P - F, i0, i1, ST, sPan, 'pan');
    const sM = 'the user, 2026-12-24: photographs of the towers\' stairs, 1994: ' + sr('luminous paint: the nosing, the line across the landing'), pc2 = (a: number, b: number) => mark(p.a, p.a + i * (p.side ? 2 * IN : BAND), P, a, b, sM);   // (a passage's own stringer begins 2" in)
    if (full && fs.length === 2) {   // from the middle of one flight out, across, and back to the other's
      const [m0, m1] = fs.map(f => (f.wallT + f.gapT) / 2).sort((a, b) => a - b), out = p.a + i * Math.min(2.2, Math.abs(p.end - p.a) * 0.55), h = LINE / 2, st = (m: number) => p.a + i * (fs.some(f => f.headPlat === p.id && Math.abs((f.wallT + f.gapT) / 2 - m) < 0.01) ? BAND : 2 * IN);
      mark(st(m0), out - i * LINE, P, m0 - h, m0 + h, sM); mark(st(m1), out - i * LINE, P, m1 - h, m1 + h, sM); mark(out - i * LINE, out, P, m0 - h, m1 + h, sM);
    }
    for (const f of fs) {
      const s = Math.sign(f.gapT - f.wallT), a = f.wallT + s * C10.bf, b = f.gapT - s * C10.tw, pc = (u0: number, u1: number, e0: number, e1: number, m: string, sm: string, tg: string) => box(p.a + i * u0, p.a + i * u1, e0, e1, a, b, m, sm, tg);
      if (f.headPlat === p.id) {
        // the arriving flight's side: the nosing 1" before the riser
        pc(0, PL, P - TT - PL, P, GLOW, sPan, 'pan'); pc(PL, IN, P - TT, P, CO, sC, 'platform'); pc2(a, b); pc(PL, IN, P - TT - PL, P - TT, ST, sPan, 'pan');
        pc(IN, 2 * IN, P - F, P, CO, sC, 'platform'); pc(IN, 2 * IN, P - F - PL, P - F, ST, sPan, 'pan');
      } else { pc(0, PL, P - F - PL, P, ST, sPan, 'pan'); pc(PL, 2 * IN, P - F, P, CO, sC, 'platform'); pc(PL, 2 * IN, P - F - PL, P - F, ST, sPan, 'pan'); }
    }
    // the front channel, toes into the platform; the ribs; the rear stringer
    const y6 = P - (p.fill ? TT : F) - PL;
    box(C, C + i * C6.tw, y6 - C6.d, y6, i0, i1, ST, s6, 'channel');
    for (const [e0, e1] of [[y6 - C6.tf, y6], [y6 - C6.d, y6 - C6.d + C6.tf]]) box(C + i * C6.tw, C + i * C6.bf, e0, e1, i0, i1, ST, s6, 'channel');
    const nr = p.fill ? 0 : Math.max(2, Math.round((i1 - i0) / 1)); for (let k = 1; k < nr; k++) { const t = i0 + (i1 - i0) * k / nr; box(C + i * C6.bf, back, y6 - 3 * IN, y6, t - IN / 8, t + IN / 8, ST, sPan, 'rib'); }
    const LT = 0.25 * IN, sL = sr('clip angle L3 x 3 x 1/4 x 0\'-4", the channel to the stringer (ASSUMED)'), sb = sr('bolt 5/8"');
    // the corner angles: `u` the channel's face, `k` the way into the platform, the side stringer's web at t0
    const corner = (u: number, k: number, grip: number) => {
      for (const [t, q] of [[i0, 1], [i1, -1]] as [number, number][]) {
        // (under a flight going up from here the side stringer's lower edge rises: a short angle, one bolt a leg)
        const dep = k === i && fs.some(f => f.footPlat === p.id && Math.abs(t - f.wallT) < 2 * IN) || !!p.fill, yt = p.fill ? P - F - PL : y6, e0 = yt - (dep ? 2.3 : 5) * IN, e1 = yt - (dep ? 0.4 : 1) * IN;
        box(u, u + k * 3 * IN, e0, e1, t, t + q * LT, ST, sL, 'clip'); box(u, u + k * LT, e0, e1, t + q * LT, t + q * 3 * IN, ST, sL, 'clip');
        for (const e of dep ? [(e0 + e1) / 2] : [e0 + IN, e1 - IN]) {
          bolt(W(u + k * LT, e, t + q * 1.9 * IN), V([-k, 0]), T, LT + grip, 0.625, sb);
          if (full || Math.abs(t - (fs[0].wallT)) < 2 * IN) bolt(W(u + k * 1.9 * IN, e, t + q * LT), mul(T, -q), U, LT + C10.tw, 0.625, sb);
        }
      }
    };
    corner(C + i * C6.tw, i, C6.tw);
    if (p.rear !== 'slab') {
      box(back, back + i * C10.tw, P + UP - C10.d, P + UP, i0, i1, ST, `${s10}, web`, 'stringer');
      for (const [e0, e1] of [[P + UP - C10.tf, P + UP], [P + UP - C10.d, P + UP - C10.d + C10.tf]]) box(back + i * C10.tw, p.end, e0, e1, i0, i1, ST, `${s10}, flange`, 'stringer');
      corner(back, -i, C10.tw);
    }
    // (v2.10.4: a passage with one flight only: its other side's stringer)
    if (p.side) stringer([{ p: [p.a, P + UP], d: [i, 0] }], p.t1 - Math.sign(p.t1 - p.t0) * C10.bf, Math.sign(p.t1 - p.t0), [[{ n: [-i, 0], p: [p.a + i * 2 * IN, 0] }], [{ n: [i, 0], p: [p.end, 0] }]], [[{ n: [-i, 0], p: [p.a + i * 2 * IN, 0] }], [{ n: [i, 0], p: [p.end, 0] }]], s10);
    if (p.side && p.railTo !== undefined) balustrade([{ p: [p.a, P + UP], d: [i, 0] }], [{ p: [p.a, P + 36 * IN], d: [i, 0] }], p.a + i * 2 * IN, p.railTo, p.t1 + Math.sign(p.t1 - p.t0) * RAILC, `${wh}: "3'-0" high guard rail"`);
    if (p.rear === 'guard') level(p.end - i * RAILC, i0, i1, P + UP, P + 36 * IN, `${wh}: "3'-0" high guard rail on platform stringer"`);
  }
  /** a level balustrade across the stair, at u, from t0 to t1, its channel on `base` (El), the rail's top at `top` (El) */
  function level(u: number, t0: number, t1: number, base: number, top: number, what: string) {
    const sr = src(what, 'handrail: 1 1/4" std pipe on a 1" x 1/2" channel'), sb = src(what, 'baluster 1/2" sq., at most 5" apart'), yc = top - 2 * RO;
    for (const [e0, e1, l0, l1] of [[base, base + CH.t, base + CH.t, base + CH.h], [yc - CH.t, yc, yc - CH.h, yc - CH.t]]) {
      box(u - CH.w / 2, u + CH.w / 2, e0, e1, t0, t1, ST, sr, 'rail');
      for (const q of [-1, 1]) box(u + q * (CH.w / 2 - CH.t), u + q * CH.w / 2, l0, l1, t0, t1, ST, sr, 'rail');
    }
    pipeAlong(w, W(u, top - RO, Math.min(t0, t1)), W(u, top - RO, Math.max(t0, t1)), RO, RT, [], tag('rail'), sr, 48, GLOW);
    const m = Math.ceil(Math.abs(t1 - t0) / (5 * IN)); for (let k = 1; k < m; k++) { const t = t0 + (t1 - t0) * k / m; box(u - BAL / 2, u + BAL / 2, base + CH.t, yc - CH.t, t - BAL / 2, t + BAL / 2, ST, sb, 'baluster'); }
  }

  // ---- the newels, and the guards on a slab's edge (A / 204: a 10" channel on the edge, 6" over the floor)
  for (const n of S.newels) {
    const sr = src('newel', '4" x 4" newel post, a plate at each end'), t0 = n.t - NW / 2, t1 = n.t + NW / 2, m = n.u + n.dir * NW / 2;
    box(n.u, n.u + n.dir * NW, n.lo, n.hi, t0, t1, ST, sr, 'newel');
    { const a = 0.2275, b = 0.35, l = Math.hypot(a, b), c = (a * 2 - b * 0.04) / l * IN;   // (the cap: the post's whole width, its edges bevelled: the user's photographs)
      w.solid({ c: W(m, n.hi + 0.1875 * IN, n.t), h: [NW / 2, 0.1875 * IN, NW / 2], cuts: [[a / l, b / l, 0, c], [-a / l, b / l, 0, c], [0, b / l, a / l, c], [0, b / l, -a / l, c]], mat: ST, src: sr, tag: tag('newel'), texel: 1 / 8 }); }
    if (!n.stands) box(m - 1.5 * IN, m + 1.5 * IN, n.lo - 0.375 * IN, n.lo, n.t - 1.5 * IN, n.t + 1.5 * IN, ST, sr, 'newel');
  }
  for (const g of S.guards) {
    const s10 = src(g.what, 'curb, 10" channel 8.4 lb on the slab\'s edge (size scaled)'), top = g.el + 6 * IN;
    box(g.u, g.u + g.dir * C10.tw, top - C10.d, top, g.t0, g.t1, ST, s10, 'channel');
    for (const [e0, e1] of [[top - C10.tf, top], [top - C10.d, top - C10.d + C10.tf]]) box(g.u + g.dir * C10.tw, g.u + g.dir * C10.bf, e0, e1, g.t0, g.t1, ST, s10, 'channel');
    const L = Math.abs(g.t1 - g.t0), m = Math.max(1, Math.round(L / 2));
    for (let k = 0; k <= m; k++) { const t = Math.min(g.t0, g.t1) + 0.4 + (L - 0.8) * k / m; bolt(W(g.u + g.dir * C10.tw, g.el - 2 * IN, t), V([-g.dir, 0]), T, C10.tw + 3 * IN, 0.625, src(g.what, 'anchor 5/8" into the slab\'s edge')); }
    level(g.u + g.dir * RAILC, g.t0, g.t1, top, g.el + g.h, g.what);
  }
}
