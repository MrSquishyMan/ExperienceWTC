// Generators for ducts, pipes and their valves (v2.17.0), all in the world's own feet (x east, y up, z south): Kit with a frame of its own is not needed here.
//   A duct is its outside: closed lengths with standing joints between them (4' sheets), elbows of flat wedges, tapers with flat sides, canvas connections at the fans.
//   A pipe is its jacket or its bare wall, 24 sides, the elbows mitred on the bisecting planes; its valves are flanged gates whose handwheels turn (World.doors, kind valve) and are kept in the plant's log.
import type { V3 } from '../core/math';
import { solidAABB, World, type Solid } from '../world/world';
import { obbDepth, polyDepth } from '../world/overlap';
import { polyArea, solidFaces, type Plane } from '../world/cutgeom';
import { mover } from './door';
import { strutBar } from './hardware';
import { Kit } from './kit';
import { boltAlong } from './bolt';
import { openLater } from './openings';
import { ribLater, type Bar } from './ribs';
import { letter, painted, textWidth } from './lettering';
import type { P2 } from './plate';

export const inch = (v: number) => v / 12;
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: V3): V3 => { const l = len(a); return [a[0] / l, a[1] / l, a[2] / l]; };
const O: V3 = [0, 0, 0];
export const worldKit = (w: World, src: string, tag: string) => new Kit(w, { o: O, z: [1, 0, 0], y: [0, 1, 0], d: [0, 0, 1] }, src, tag);

// ---------------------------------------------------------------- ducts
/** v2.18.1 (the user: "make sure the ducts and pipes hollow so it doesn't just look like a solid piece of metal"): ducts are sheets round their air.  The checks and the conduits' router (tools/plans/mep_check.ts)
 *  switch this off: for them a duct is a full block, that nothing is found to have room inside it */
export const DUCTS = { hollow: true };
const SHEET = inch(0.15), neg3 = (v: V3): V3 => [-v[0], -v[1], -v[2]];
/** a closed convex piece made into its walls, `t` thick, open at the faces that look along one of `ends`; painted outside, bare zinc inside */
function shell(w: World, s: Solid, ends: V3[], t: number) {
  const at = (n: V3): V3 => [0, 1, 2].map(i => n[0] * s.basis[0][i] + n[1] * s.basis[1][i] + n[2] * s.basis[2][i]) as V3, L: { n: V3; o: number; wall: boolean }[] = [];
  solidFaces(s.h, s.cuts).forEach((f, k) => { if (!f) return; const l: V3 = k < 6 ? [0, 0, 0] : s.cuts[k - 6].slice(0, 3) as V3; if (k < 6) l[k >> 1] = k & 1 ? -1 : 1; const n = at(l); L.push({ n, o: (k < 6 ? s.h[k >> 1] : s.cuts[k - 6][3]), wall: polyArea(f.poly) > 2e-3 && !ends.some(e => dot(e, n) > 0.999) }); });
  const W = L.filter(q => q.wall); W.forEach((q, i) => {
    const loc = (n: V3): V3 => [dot(n, s.basis[0]), dot(n, s.basis[1]), dot(n, s.basis[2])], neg = (n: V3): V3 => [-n[0], -n[1], -n[2]], P: { n: V3; o: number; butt?: boolean }[] = [...L.filter(p => p !== q), q, { n: neg(q.n), o: -(q.o - t) }, ...W.slice(0, i).map(p => ({ n: p.n, o: p.o - t, butt: true }))];
    const big: V3 = [s.h[0] * 1.01 + 0.01, s.h[1] * 1.01 + 0.01, s.h[2] * 1.01 + 0.01], V = solidFaces(big, P.map(p => [...loc(p.n), p.o] as Plane)).flatMap((f, k) => k > 5 && f ? f.poly.map(at) : []); if (V.length < 9) return;
    const e0 = ends.map(e => add(e, q.n, -dot(e, q.n))).find(e => len(e) > 0.3)!, e1 = unit(e0), B: [V3, V3, V3] = [q.n, e1, cross(q.n, e1)], lo = B.map(b => Math.min(...V.map(v => dot(v, b)))), hi = B.map(b => Math.max(...V.map(v => dot(v, b)))), m = lo.map((v, k) => (v + hi[k]) / 2), o = add(add(add([0, 0, 0], B[0], m[0]), B[1], m[1]), B[2], m[2]), h = lo.map((v, k) => (hi[k] - v) / 2) as V3; if (h.some(v => v < 1e-5)) return;
    const all = P.map(p => ({ c: [dot(p.n, B[0]), dot(p.n, B[1]), dot(p.n, B[2]), p.o - dot(p.n, o)] as Plane, butt: !!p.butt })), on = all.filter(({ c }) => c[3] < Math.abs(c[0]) * h[0] + Math.abs(c[1]) * h[1] + Math.abs(c[2]) * h[2] - 1e-6), cuts = on.map(q => q.c);
    // (its edges against the walls before it are covered for good: not built)
    let faces = 63; for (const { c, butt } of all) if (butt) for (let k = 0; k < 6; k++) if (Math.abs(c[k >> 1] - (k & 1 ? -1 : 1)) < 1e-9 && Math.abs(c[3] - h[k >> 1]) < 1e-6) faces &= ~(1 << k);
    const s1 = w.solid({ c: add(s.c, o), h, axes: B, cuts, mat: 'galv_sheet', paint: [{ mat: s.mat, dirs: [q.n] }], src: s.src, tag: s.tag, collide: s.collide, texel: s.texel, faces }); s1.smooth = s.smooth; on.forEach((q, k) => { if (q.butt) s1.faces &= ~(1 << (6 + k)); });
  });
}
/** a duct on its way: the middle of its end, the way it runs, the way `a` is measured; a along side, b along the third axis (feet, outside) */
export class Duct {
  readonly K: Kit; sheet = 4;
  /** where its pieces are made before they become sheets */
  private readonly H: Kit;
  constructor(readonly w: World, src: string, readonly tag: string, public p: V3, public d: V3, public side: V3, public a: number, public b: number, public mat = 'casing_cream') { this.K = worldKit(w, src, tag); this.K.collide = true; this.H = DUCTS.hollow ? worldKit(new World('duct'), src, tag) : this.K; this.H.collide = true; }
  private hollow(s: Solid, ends: V3[], t = SHEET) { if (DUCTS.hollow) shell(this.w, s, ends, t); }
  get third(): V3 { return cross(this.d, this.side); }
  private bar(l: number, a: number, b: number, mat: string, what: string, tag: string) {
    const h: P2[] = [[0, -a / 2], [l, -a / 2], [l, a / 2], [0, a / 2]], K = tag === 'cap' ? this.K : this.H, s = K.prism(this.p, this.d, this.side, this.third, h, -b / 2, b / 2, mat, what, tag); if (K !== this.K) this.hollow(s, [this.d, neg3(this.d)], tag === 'joint' ? SHEET + inch(1.125) : tag === 'flex' ? inch(0.2) : SHEET); this.p = add(this.p, this.d, l);
  }
  /** v2.19.2: an angle round the middle of a large duct's sheet (gen/ribs.ts), put on when all else stands */
  private rib(s: number) {
    if (Math.max(this.a, this.b) < 1.95 || s < 1.6) return; const c = add(this.p, this.d, s / 2), a = this.a / 2, b = this.b / 2, e = inch(1.125), h = inch(0.6), m = s / 2 - 0.35, size = `duct ${Math.round(this.a * 12)} x ${Math.round(this.b * 12)}`, what = `${size}, an angle round it`;
    const bar = (A: V3, k: number, L: V3, l: number): Bar => ({ K: this.K, O: c, A: this.d, B: A, L, poly: [[-h, k], [h, k], [h, k + e], [-h, k + e]], l0: -l, l1: l, mat: this.mat, what, tag: 'rib' }), S = this.side, T = this.third, own = (s: { tag: string; src: string }) => s.tag === `${this.tag}:elbow` || s.tag === `${this.tag}:taper` || s.tag === `${this.tag}:duct` && s.src.includes(size) /* (not a register's own piece of duct) */;
    ribLater(this.w, { bars: [bar(S, a, T, b + e), bar(neg3(S), a, T, b + e), bar(T, b, S, a), bar(neg3(T), b, S, a)], tries: [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2].filter(v => Math.abs(v) <= m).map(v => [this.d[0] * v, this.d[1] * v, this.d[2] * v] as V3), own });
  }
  /** straight on for l feet, a joint every sheet */
  go(l: number, joints = true, bare?: (l: number) => boolean, lead = 0): this {
    const what = `duct ${Math.round(this.a * 12)} x ${Math.round(this.b * 12)}`, J = inch(1.25), F = inch(2.25); let left = l;
    if (lead && joints && l > 1) { this.bar(lead, this.a, this.b, this.mat, what, 'duct'); left -= lead; }
    if (joints && l > 1 && !bare?.(0)) { this.joint(); left -= J; }
    while (left > 1e-6) { const more = joints && left > this.sheet + 0.6, s = more ? this.sheet - J : left; if (joints) this.rib(s); this.bar(s, this.a, this.b, this.mat, what, 'duct'); left -= s; if (more && bare?.(l - left)) continue; if (more) { this.bar(J, this.a + F, this.b + F, this.mat, `${what}, a standing joint`, 'joint'); left -= J; } }
    return this;
  }
  joint(): this { this.bar(inch(1.25), this.a + inch(2.25), this.b + inch(2.25), this.mat, `duct ${Math.round(this.a * 12)} x ${Math.round(this.b * 12)}, a standing joint`, 'joint'); return this; }
  /** to a point on the run's own line (its projection) */
  to(q: V3): this { return this.go(dot(sub(q, this.p), this.d)); }
  /** the flexible connection at a fan */
  flex(l: number, what = 'flexible connection (hatched on M-A-2 rev 4 and the sections)'): this { const e = inch(0.6); this.bar(l, this.a - e, this.b - e, 'duct_canvas', what, 'flex'); return this; }
  /** another size (and place across) over l feet */
  taper(l: number, a: number, b: number, offSide = 0, offThird = 0): this {
    const kt = (offThird + b / 2 - this.b / 2) / l, kb = (offThird - b / 2 + this.b / 2) / l, nt = Math.hypot(1, kt), nb = Math.hypot(1, kb), more: Plane[] = [];
    if (Math.abs(kt) > 1e-9) more.push([-kt / nt, 0, 1 / nt, this.b / 2 / nt]); if (Math.abs(kb) > 1e-9) more.push([kb / nb, 0, -1 / nb, this.b / 2 / nb]);
    const lo = Math.min(-this.b / 2, offThird - b / 2), hi = Math.max(this.b / 2, offThird + b / 2);
    this.hollow(this.H.prism(this.p, this.d, this.side, this.third, [[0, -this.a / 2], [l, offSide - a / 2], [l, offSide + a / 2], [0, this.a / 2]], lo, hi, this.mat, `duct, from ${Math.round(this.a * 12)} x ${Math.round(this.b * 12)} to ${Math.round(a * 12)} x ${Math.round(b * 12)}`, 'taper', more), [this.d, neg3(this.d)]);
    this.p = add(add(add(this.p, this.d, l), this.side, offSide), this.third, offThird); this.a = a; this.b = b; return this;
  }
  /** an elbow toward t (along ± side or ± the third axis), its inside radius r, through deg */
  bend(t: V3, r = 0.5, deg = 90, to?: [number, number]): this {
    if (to && (Math.abs(to[0] - this.a) > 1e-6 || Math.abs(to[1] - this.b) > 1e-6)) return this.swell(t, r, deg, to[0], to[1]);
    const alongSide = Math.abs(dot(t, this.side)) > 0.5, half = (alongSide ? this.a : this.b) / 2, wide = (alongSide ? this.b : this.a) / 2, L = alongSide ? this.third : this.side;
    const C = add(this.p, t, half + r), n = Math.max(2, Math.round(deg / 7.5)), R = r + 2 * half, w = deg * Math.PI / 180, back: V3 = [-t[0], -t[1], -t[2]];
    const pt = (q: number, k: number): P2 => { const f = w * k / n; return [q * Math.cos(f), q * Math.sin(f)]; };
    const edge = (k: number): V3 => { const f = w * k / n; return add([back[0] * -Math.sin(f), back[1] * -Math.sin(f), back[2] * -Math.sin(f)], this.d, Math.cos(f)); };
    for (let k = 0; k < n; k++) { const s = this.H.prism(C, back, this.d, L, [pt(r, k), pt(R, k), pt(R, k + 1), pt(r, k + 1)], -wide, wide, this.mat, `duct ${Math.round(this.a * 12)} x ${Math.round(this.b * 12)}, an elbow`, 'elbow'); s.smooth = barrelNormal(C, L); this.hollow(s, [neg3(edge(k)), edge(k + 1)]); }
    // (v2.19.2: angles round a large elbow, each in the middle of one of its flats)
    if (Math.max(this.a, this.b) > 1.95 && w * R > 2) { const m = Math.max(1, Math.round(w * R / 2.6)), cs = Math.cos(w / n / 2), e = inch(1.125), h = inch(0.6), size = `duct ${Math.round(this.a * 12)} x ${Math.round(this.b * 12)}`, own = (s: { tag: string; src: string }) => s.tag === `${this.tag}:elbow` || s.tag === `${this.tag}:taper` || s.tag === `${this.tag}:duct` && s.src.includes(size) /* (not a register's own piece of duct) */, what = `duct ${Math.round(this.a * 12)} x ${Math.round(this.b * 12)}, an elbow: an angle round it`;
      for (let j = 0; j < m; j++) { const f = w * (Math.floor((j + 0.5) * n / m) + 0.5) / n, U = add([back[0] * Math.cos(f), back[1] * Math.cos(f), back[2] * Math.cos(f)], this.d, Math.sin(f)), V = add([back[0] * -Math.sin(f), back[1] * -Math.sin(f), back[2] * -Math.sin(f)], this.d, Math.cos(f)), r0 = r * cs - Math.max(0, h - r * Math.sin(w / n / 2)) * Math.sin(w / n) - inch(0.01) /* (the next flats turn in toward it) */, R0 = R * cs, x0 = Math.max(0.02, r0 - e);
        const bar = (y0: number, y1: number, B: V3, Lx: V3, l0: number, l1: number): Bar => ({ K: this.K, O: C, A: V, B, L: Lx, poly: [[-h, y0], [h, y0], [h, y1], [-h, y1]], l0, l1, mat: this.mat, what, tag: 'rib' });
        ribLater(this.w, { bars: [bar(wide, wide + e, L, U, x0, R0 + e), bar(-wide - e, -wide, L, U, x0, R0 + e), bar(R0, R0 + e, U, L, -wide, wide), ...(r0 > x0 + 0.01 ? [bar(x0, r0, U, L, -wide, wide)] : [])], own }); } }
    const d1 = add([this.d[0] * Math.cos(w), this.d[1] * Math.cos(w), this.d[2] * Math.cos(w)], t, Math.sin(w)), out = add([back[0] * Math.cos(w), back[1] * Math.cos(w), back[2] * Math.cos(w)], this.d, Math.sin(w));
    this.p = add(C, out, r + half); if (alongSide) this.side = cross(cross(this.d, this.side), d1); this.d = unit(d1); if (alongSide) this.side = unit(this.side); return this;
  }
  /** v2.19.3: an elbow that takes the duct from its size to another between its first joint and its last (the user's 62: "resize ... in the curves"): its inside round one radius, its outside and its two flat sides
   *  running evenly from the one size to the other; every piece of two halves, so that each sheet lies flat and joins the next edge to edge */
  private swell(t: V3, r: number, deg: number, a1: number, b1: number): this {
    const alongSide = Math.abs(dot(t, this.side)) > 0.5, [h0, h1] = (alongSide ? [this.a, a1] : [this.b, b1]).map(v => v / 2), [w0, w1] = (alongSide ? [this.b, b1] : [this.a, a1]).map(v => v / 2), L = alongSide ? this.third : this.side, C = add(this.p, t, h0 + r), n = Math.max(2, Math.round(deg / 7.5)), w = deg * Math.PI / 180, back: V3 = [-t[0], -t[1], -t[2]];
    const from = `${Math.round(this.a * 12)} x ${Math.round(this.b * 12)}`, what = `duct ${from} to ${Math.round(a1 * 12)} x ${Math.round(b1 * 12)}, an elbow`, R = (k: number) => r + 2 * (h0 + (h1 - h0) * k / n), W = (k: number) => w0 + (w1 - w0) * k / n, pt = (q: number, k: number): P2 => [q * Math.cos(w * k / n), q * Math.sin(w * k / n)], dir = (x: number, y: number): V3 => add([back[0] * x, back[1] * x, back[2] * x], this.d, y);
    const edge = (k: number) => dir(-Math.sin(w * k / n), Math.cos(w * k / n)), half = (P: [P2, number][], ends: V3[]) => {   // (the plane over its three corners' heights)
      const [[p, hp], [q, hq], [s, hs]] = P, ux = q[0] - p[0], uy = q[1] - p[1], vx = s[0] - p[0], vy = s[1] - p[1], D = ux * vy - uy * vx, gx = ((hq - hp) * vy - (hs - hp) * uy) / D, gy = ((hs - hp) * ux - (hq - hp) * vx) / D, c = hp - gx * p[0] - gy * p[1], m = Math.hypot(gx, gy, 1), top = Math.max(hp, hq, hs), more: Plane[] = Math.hypot(gx, gy) > 1e-9 ? [[-gx / m, -gy / m, 1 / m, c / m], [-gx / m, -gy / m, -1 / m, c / m]] : [];
      const e = this.H.prism(C, back, this.d, L, P.map(v => v[0]), -top, top, this.mat, what, 'elbow', more); e.smooth = barrelNormal(C, L); this.hollow(e, ends); };
    for (let k = 0; k < n; k++) { const i0 = pt(r, k), o0 = pt(R(k), k), i1 = pt(r, k + 1), o1 = pt(R(k + 1), k + 1), g = unit(dir(o1[0] - i0[0], o1[1] - i0[1])), v = unit(dir(o1[1] - i0[1], i0[0] - o1[0])); void g; const e0 = edge(k);
      half([[i0, W(k)], [o0, W(k)], [o1, W(k + 1)]], [neg3(e0), dot(v, e0) > 0 ? v : neg3(v)]); half([[i0, W(k)], [o1, W(k + 1)], [i1, W(k + 1)]], [dot(v, e0) > 0 ? neg3(v) : v, edge(k + 1)]); }
    const d1 = add([this.d[0] * Math.cos(w), this.d[1] * Math.cos(w), this.d[2] * Math.cos(w)], t, Math.sin(w)), out = dir(Math.cos(w), Math.sin(w));
    this.p = add(C, out, r + h1); if (alongSide) this.side = cross(cross(this.d, this.side), d1); this.d = unit(d1); if (alongSide) this.side = unit(this.side); this.a = a1; this.b = b1; return this;
  }
  /** a square elbow (turning vanes inside): the corner a block of its own, on toward t */
  square(t: V3): this {
    const alongSide = Math.abs(dot(t, this.side)) > 0.5, s = alongSide ? this.a : this.b, what = 'a square elbow, turning vanes inside', p0 = this.p, back: V3 = [-this.d[0], -this.d[1], -this.d[2]], L = alongSide ? this.third : this.side, wide = (alongSide ? this.b : this.a) / 2;
    this.hollow(this.H.prism(p0, this.d, this.side, this.third, [[0, -this.a / 2], [s, -this.a / 2], [s, this.a / 2], [0, this.a / 2]], -this.b / 2, this.b / 2, this.mat, what, 'elbow'), [back, t]);
    if (DUCTS.hollow) {   // its vanes on the diagonal, from the inner corner to the outer: quarter rounds of 2" radius (ASSUMED), each in three flats
      const nv = Math.max(2, Math.round(s * 12 / 6)), r = inch(2), th = inch(0.06), in0 = add(p0, t, s / 2);
      for (let k = 0; k < nv; k++) { const e = s * (k + 0.5) / nv, C = add(add(in0, this.d, e + r * 0.7), t, -e + r * 0.7); if (e + r > s - SHEET || e < r) continue; for (let j = 0; j < 3; j++) { const f = (n: number, q: number): P2 => { const g = Math.PI / 2 * n / 3; return [-q * Math.sin(g), -q * Math.cos(g)]; }; this.K.prism(C, this.d, t, L, [f(j, r), f(j + 1, r), f(j + 1, r + th), f(j, r + th)], -wide + SHEET, wide - SHEET, 'galv_sheet', `${what}: a vane`, 'vane').smooth = barrelNormal(C, L); } }
    }
    this.p = add(p0, this.d, s); const m = add(this.p, this.d, -s / 2); const d0 = this.d; this.d = t; if (alongSide) this.side = unit(cross(cross(d0, this.side), t)); this.p = add(m, t, s / 2); return this;
  }
  /** its end closed with a sheet in a frame of angles */
  cap(): this { return this.joint().bar2(inch(0.06)); }
  private bar2(l: number): this { this.bar(l, this.a + inch(1.6), this.b + inch(1.6), this.mat, 'its end, closed with a sheet', 'cap'); return this; }
  /** its end closed with a grille, a frame round it (a supply outlet or a return inlet) */
  grille(what: string, F = inch(1.5)): this {
    vent(this.w, this.tag, what, this.p, this.d, this.side, this.a, this.b);
    const { p, d, side, third, a, b } = this, K = this.K, D = inch(0.75), q = (l0: number, l1: number, a0: number, a1: number, b0: number, b1: number, m: string, w2: string) => K.prism(p, d, side, third, [[l0, a0], [l1, a0], [l1, a1], [l0, a1]], b0, b1, m, w2, 'grille');
    q(0, D, -a / 2 - F, -a / 2, -b / 2 - F, b / 2 + F, 'enamel', `${what}: its frame`); q(0, D, a / 2, a / 2 + F, -b / 2 - F, b / 2 + F, 'enamel', `${what}: its frame`); q(0, D, -a / 2, a / 2, -b / 2 - F, -b / 2, 'enamel', `${what}: its frame`); q(0, D, -a / 2, a / 2, b / 2, b / 2 + F, 'enamel', `${what}: its frame`);
    if (!DUCTS.hollow) q(0, inch(0.05), -a / 2, a / 2, -b / 2, b / 2, 'black_paint', `${what}: the dark behind its bars`); const n = Math.max(3, Math.round(b * 12 / 1.5)); for (let k = 0; k < n; k++) { const m = -b / 2 + b * (k + 0.5) / n; q(inch(0.05), inch(0.6), -a / 2, a / 2, m - inch(0.09), m + inch(0.09), 'enamel', `${what}: a bar`); } return this;
  }
}

/** what is to be hung, taken up last of all (hangAll), when everything it must keep clear of stands */
interface Hang { /** v2.19.13: a conduit: clipped to what it runs along, or (a riser) only that */ clip?: 'hang' | 'only'; /** v2.20.14: a riser's clamp over a floor's sleeve (a pipe) or its two angles on the floor (a duct: a, b its sides); p stands on the floor */ riser?: boolean | 'shaft' | 'slab' /* (in a shaft, no floor round it: on two irons from wall to wall) */; src: string; tag: string; p: V3; d: V3; side: V3; a: number; b: number; from: number; to: number; pipe?: number; /** v2.19.6: only hung, or on a steel post here */ only?: 'hung' | 'post'; /** what it is not to come under: labels, valves (from the place asked for) */ skip?: [number, number][] }
const TO_HANG = new WeakMap<World, Hang[]>();
export const hangLater = (w: World, q: Hang) => { const L = TO_HANG.get(w) ?? []; L.push(q); TO_HANG.set(w, L); };
type Bit = Pick<Solid, 'c' | 'h' | 'basis' | 'cuts'>;
/** every hanger where it finds room: from its place up to 3'-0" along either way; its rods go up to what B4's floor offers over them (the hangers are on no sheet: ASSUMED, a trapeze of a
 *  1 5/8" angle on two 3/8" rods under a duct, a clevis under a pipe, about every 8'-0") */
/** v2.18.0 (the user: "make sure you're not using hangars for ducts and pipes where you should use concrete bases or metal posts. I know for sure the headers on the west side sit on concrete supports
 *  (arch)"; his photograph shows what such a base looks like, a painted block with a steel saddle on it): what runs LOW, nearer the floor under it than the steel over it, stands on that floor:
 *  a thick pipe on a concrete base (architectural), a thinner one on a steel post, a duct on a stand of two legs; what runs overhead hangs */
const LOW_PIPE = 3, LOW_DUCT = 4, THICK = inch(6.3);
/** v2.18.0 (RULES 159: a duct, a pipe, a conduit has a beginning, an end and a means of travel): both ends of every run built, for the check that each joins something: the point, the way out of it, its half sizes */
export const RUN_ENDS: { tag: string; what: string; p: V3; d: V3; r: number; closed: boolean }[] = [];
/** the places left without a hanger, for the checks */
export const NONE: string[] = [], /** v2.20.14: risers that found no room for a clamp on a floor */ RISERLESS: string[] = [], /** v2.19.13: conduits' places without a clip: on a hanger */ CLIPLESS: string[] = [];
export function hangAll(w: World): string {
  const C = 3, grid = new Map<string, Solid[]>(), near = (lo: V3, hi: V3, put?: Solid) => { const out = new Set<Solid>(); for (let x = Math.floor(lo[0] / C); x <= Math.floor(hi[0] / C); x++) for (let z = Math.floor(lo[2] / C); z <= Math.floor(hi[2] / C); z++) { const k = `${x},${z}`; if (put) { const g = grid.get(k); if (g) g.push(put); else grid.set(k, [put]); } else for (const s of grid.get(k) ?? []) out.add(s); } return out; };
  const L = TO_HANG.get(w) ?? [], bb = new Map<Solid, { min: V3; max: V3 }>(), take = (s: Solid) => { const b = solidAABB(s) as { min: V3; max: V3 }; if (b.max[1] < -63 || b.min[1] > -17 /* (the steel and slab over it too, for what hangs there: v2.20.9 B3's, v2.21.3 B2's) */ || Math.abs(s.c[0]) > 106 || Math.abs(s.c[2]) > 106) return; bb.set(s, b); near(b.min, b.max, s); };
  if (!L.length) return ''; for (const s of w.solids) if (!s.dynamic) take(s);
  let done = 0, none = 0, stands = 0; NONE.length = 0;
  const box = (p: V3, X: V3, Y: V3, Z: V3, h: V3): Bit => ({ c: p, h, basis: [X, Y, Z], cuts: [] }), free = (q: Bit) => { const b = solidAABB(q as Solid) as { min: V3; max: V3 }; for (const s of near(b.min, b.max)) { const o = bb.get(s)!; if (![0, 1, 2].every(k => Math.min(o.max[k], b.max[k]) - Math.max(o.min[k], b.min[k]) > 1e-3)) continue; if ((s.cuts.length ? polyDepth(q as Solid, s) : obbDepth(q as Solid, s)) > 1e-3) return false; } return true; };
  // (up from a point: the underside of B4's steel or concrete, whichever is lower; nothing else will carry a rod)
  const top = (x: number, y: number, z: number) => { let m = Infinity; for (const s of near([x, 0, z], [x, 0, z])) { const b = bb.get(s)!; if (!/:b[2345]:(beam|slab|casing)|^arch:b2:pit:(floor|casing)/.test(s.tag) || b.min[1] < y || x < b.min[0] + 0.03 || x > b.max[0] - 0.03 || z < b.min[2] + 0.03 || z > b.max[2] - 0.03) continue; m = Math.min(m, b.min[1]); } return m; };
  // the floor under a footprint: one level under all of it, no seam's step and no hole
  const floorY = (x: number, y: number, z: number) => { let m = -Infinity; for (const s of near([x, 0, z], [x, 0, z])) { if (!/^arch:((b3|b4|b5|fdn):(slab|pad))|^fdn:trench/.test(s.tag)) continue; const b = bb.get(s)!; if (b.max[1] > y || x < b.min[0] - 1e-3 || x > b.max[0] + 1e-3 || z < b.min[2] - 1e-3 || z > b.max[2] + 1e-3) continue; m = Math.max(m, b.max[1]); } return m; };
  const under = (p: V3, y: number, s: V3, d: V3, a: number, b: number) => { const v = [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([i, j]) => { const c = add(add(p, s, i * a), d, j * b); return floorY(c[0], y, c[2]); }); return v.every(e => Math.abs(e - v[0]) < 2e-3) ? v[0] : -Infinity; };
  const OFF = [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3], may = (q: Hang, o: number) => !(o < q.from || o > q.to || q.skip?.some(v => o > v[0] && o < v[1]));
  let piers = 0, legsN = 0;
  /** a concrete base under a thick pipe: the block, a steel plate bolted to it, two ribs, the curved saddle the pipe lies in */
  const pier = (q: Hang): boolean => { const r = q.pipe!, i = inch, big = r > 1, g = i(0.38), e = i(0.05), r0 = r * 1.0295 + e, sw = r0 * 0.86, hw = Math.max(sw + i(2), i(8)), hd = i(big ? 9 : 7);
    for (const o of OFF) { if (!may(q, o) || o - hd < q.from || o + hd > q.to) continue; const p = add(q.p, q.d, o), b0 = under(p, p[1] - r, q.side, q.d, hw, hd); if (b0 === -Infinity) continue; const hs = Math.min(i(big ? 3 : 2.2), (p[1] - r0 - g - b0) * 0.45), top = p[1] - r0 - g - hs; if (top - b0 < i(1.5) || p[1] - r - b0 > LOW_PIPE) continue;
      if (!free(box([p[0], (b0 + top) / 2 + i(0.05), p[2]], q.side, [0, 1, 0], q.d, [hw, (top - b0) / 2 - i(0.06), hd]))) continue; if (!free(box([p[0], (top + p[1] - r - i(0.1)) / 2, p[2]], q.side, [0, 1, 0], q.d, [sw, (p[1] - r - i(0.1) - top) / 2 - i(0.02), i(5)]))) continue;
      const B = new Kit(w, { o: [p[0], b0, p[2]] as V3, z: q.side, y: [0, 1, 0] as V3, d: q.d }, q.src, 'arch:mech:base'), h = top - b0, c = i(0.75); B.collide = true;   // (its edges chamfered 3/4", as the forms leave them)
      B.prism([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [[-hw, 0], [hw, 0], [hw, h - c], [hw - c, h], [-hw + c, h], [-hw, h - c]], -hd, hd, 'casing_cream', 'its concrete base, painted (the user; its size ASSUMED)', 'block', [[0, Math.SQRT1_2, Math.SQRT1_2, (h + hd - c) * Math.SQRT1_2], [0, Math.SQRT1_2, -Math.SQRT1_2, (h + hd - c) * Math.SQRT1_2]]);
      const K = new Kit(w, { o: [p[0], top, p[2]] as V3, z: q.side, y: [0, 1, 0] as V3, d: q.d }, q.src, q.tag), D = i(4.5), W = 'its saddle on the base (ASSUMED)', y0 = p[1] - top, pw = Math.min(hw - i(1.2), sw + i(0.6)); K.collide = true;
      K.box(-pw, 0, -D - i(0.8), pw, i(0.5), D + i(0.8), 'steel', `${W}: its plate`, 'hanger'); for (const a of [-1, 1]) for (const b of [-1, 1]) K.turn([a * (pw - i(0.9)), i(0.5), b * (D - i(0.4))], 'y', [[0, i(0.55)], [i(0.5), i(0.55)]], 'steel', `${W}: an anchor bolt's nut`, 'hanger');
      const n = 10, A = Math.PI * 0.62, pt = (rr: number, a: number): P2 => [rr * Math.sin(a), y0 - rr * Math.cos(a)]; for (let k = 0; k < n; k++) { const a = -A / 2 + A * k / n, b = a + A / n; K.prism(O, [1, 0, 0], [0, 1, 0], [0, 0, 1], [pt(r0, a), pt(r0 + g, a), pt(r0 + g, b), pt(r0, b)], -D, D, 'steel', W, 'hanger'); }
      // (two cross ribs under it, in strips from the plate to the saddle's facets)
      for (const dz of [-1, 1]) for (let k = 0; k < n; k++) { const a = -A / 2 + A * k / n, b = a + A / n, P = pt(r0 + g, a), Q = pt(r0 + g, b); if (Math.min(P[1], Q[1]) < i(0.5) + 1e-3) { if (Math.max(P[1], Q[1]) < i(0.55)) continue; } K.prism(O, [1, 0, 0], [0, 1, 0], [0, 0, 1], [[P[0], i(0.5)], [Q[0], i(0.5)], Q, P], dz * i(3) - i(0.19), dz * i(3) + i(0.19), 'steel', `${W}: a rib`, 'hanger'); }
      const f = Math.min(i(1.2), (r0 - r * 1.0092) * 3.5); K.prism(O, [1, 0, 0], [0, 1, 0], [0, 0, 1], [[-f, y0 - r0 + f * 0.2 + i(0.01)], [0, y0 - r0 + i(0.01)], [f, y0 - r0 + f * 0.2 + i(0.01)], [f, y0 - r * 1.0092 - 0.001], [-f, y0 - r * 1.0092 - 0.001]], -D, D, 'steel', W, 'hanger'); piers++; return true; }
    return false; };
  /** a stand under a low duct: a cross angle on two angle legs, a plate under each */
  const stand = (q: Hang): boolean => { const i = inch, A = i(2), g = i(0.25);
    for (const o of OFF) { if (!may(q, o)) continue; const p = add(q.p, q.d, o), y = p[1] - q.b / 2, e = Math.max(q.a / 2 - i(2.5), q.a * 0.36), feet = [1, -1].map(s => add(p, q.side, s * e)), b = feet.map(c => under(c, y, q.side, q.d, i(2.6), i(2.6))); if (b.some(v => v === -Infinity) || y - Math.min(...b) > LOW_DUCT) continue;
      const lo = b.map(v => y - v), sleeper = Math.min(...lo) < i(4.5); if (Math.min(...lo) < i(0.6) || sleeper && Math.abs(lo[0] - lo[1]) > 1e-3) continue; const el = q.a / 2 + i(0.5);
      if (sleeper) { if (!free(box([p[0], y - lo[0] / 2, p[2]], q.side, [0, 1, 0], q.d, [el, lo[0] / 2 - i(0.02), i(1.5)]))) continue; const K = new Kit(w, { o: [p[0], y - lo[0], p[2]] as V3, z: q.side, y: [0, 1, 0] as V3, d: q.d }, q.src, q.tag), W = 'a sleeper of two channels under it (ASSUMED)'; K.collide = true; const h = lo[0], t = Math.min(i(0.25), h * 0.25); K.box(-el, 0, -i(1.5), el, t, i(1.5), 'steel', W, 'hanger'); K.box(-el, h - t, -i(1.5), el, h, i(1.5), 'steel', W, 'hanger'); for (const s of [-1, 1]) K.box(-el, t, s * i(0.6) - i(0.1), el, h - t, s * i(0.6) + i(0.1), 'steel', W, 'hanger'); legsN++; return true; }
      if (!free(box([p[0], y - A / 2, p[2]], q.side, [0, 1, 0], q.d, [el, A / 2 - i(0.02), A / 2 + i(0.05)]))) continue; if (feet.some((c, k) => !free(box([c[0], (b[k] + y - A) / 2, c[2]], q.side, [0, 1, 0], q.d, [i(2.5), (y - A - b[k]) / 2 - i(0.02), i(2.5)])))) continue;
      const K = worldKit(w, q.src, q.tag), W = 'a duct stand (ASSUMED)'; K.collide = true; K.prism([p[0], y, p[2]], q.side, [0, 1, 0], q.d, [[-el, -g], [el, -g], [el, 0], [-el, 0]], -A / 2, A / 2, 'steel', `${W}: its cross angle`, 'hanger'); K.prism([p[0], y, p[2]], q.side, [0, 1, 0], q.d, [[-el, -A], [el, -A], [el, -g], [-el, -g]], A / 2 - g, A / 2, 'steel', `${W}: its cross angle`, 'hanger');
      feet.forEach((c, k) => { const F = new Kit(w, { o: [c[0], b[k], c[2]] as V3, z: q.side, y: [0, 1, 0] as V3, d: q.d }, q.src, q.tag), h = y - b[k] - A, s = k ? 1 : -1; F.collide = true; F.box(-i(2.4), 0, -i(2.4), i(2.4), i(0.35), i(2.4), 'steel', `${W}: its foot`, 'hanger'); for (const [u, v] of [[-1, -1], [1, 1]]) F.turn([u * i(1.8), i(0.35), v * i(1.8)], 'y', [[0, i(0.35)], [i(0.35), i(0.35)]], 'steel', `${W}: an anchor's nut`, 'hanger'); F.box(-A / 2, i(0.35), -A / 2 + i(0.3), A / 2, h, -A / 2 + i(0.3) + g, 'steel', `${W}: a leg`, 'hanger'); F.box(s > 0 ? A / 2 - g : -A / 2, i(0.35), -A / 2 + i(0.3) + g, s > 0 ? A / 2 : -A / 2 + g, h, A / 2 - g, 'steel', `${W}: a leg`, 'hanger'); }); legsN++; return true; }
    return false; };
  /** a steel post under a pipe: its plate with four nuts, a pipe column, a short saddle */
  const post = (q: Hang, most: number): boolean => { for (const o of OFF) {
      if (!may(q, o)) continue; const i = inch, p = add(q.p, q.d, o), r = q.pipe!, y1 = p[1] - r * 1.0092, fw = i(r < 0.25 ? 2.4 : 3.4), hw = Math.min(r * 0.8, i(5)), b0 = under(p, p[1] - r, q.side, q.d, fw, fw); if (b0 === -Infinity || y1 - b0 > most || y1 - b0 < i(1.2)) continue; const h = y1 - b0;
      if (!free(box([p[0], b0 + h / 2, p[2]], q.side, [0, 1, 0], q.d, [Math.max(hw, fw + i(0.1)), h / 2 - i(0.02), fw + i(0.1)]))) continue;
      const S = new Kit(w, { o: [p[0], b0, p[2]] as V3, z: unit([q.d[0], 0, q.d[2]]) /* (v2.21.4: plumb under a pitched line) */, y: [0, 1, 0] as V3, d: q.side }, q.src, q.tag), cr = Math.min(i(2), Math.max(i(0.85), r * 0.38)), sq = Math.min(i(0.4), h * 0.3), W = 'a pipe stand (ASSUMED)'; S.collide = true;
      S.box(-fw, 0, -fw, fw, sq, fw, 'steel', "a pipe stand's foot (ASSUMED)", 'hanger'); if (h > i(3)) for (const a of [-1, 1]) for (const b of [-1, 1]) S.turn([a * fw * 0.74, sq, b * fw * 0.74], 'y', [[0, i(0.36)], [i(0.36), i(0.36)]], 'steel', "a nut of the stand's foot", 'hanger');
      const nut = h > i(8) ? h * 0.62 : h - sq; S.turn(O, 'y', [[sq, cr], [nut, cr]], 'steel', W, 'hanger'); if (h > i(8)) { S.turn(O, 'y', [[nut, cr * 1.3], [nut + i(1.1), cr * 1.3]], 'steel', `${W}, its adjusting nut`, 'hanger'); S.turn(O, 'y', [[nut + i(1.1), cr * 0.7], [h - sq, cr * 0.7]], 'steel', `${W}, its screw`, 'hanger'); } S.box(-fw * 0.8, h - sq, -hw, fw * 0.8, h - i(0.02), hw, 'steel', 'its saddle', 'hanger'); stands++; return true; }
    return false; };
  /** v2.19.13: a conduit's clip: a piece of shallow channel on the slab, the beam or the wall beside it, a strap round it (ASSUMED); looked for up to 5 ft either way */
  const REST = /^(arch|str|col|fdn)|:casing/, NOT = /:(paint|sign|light|bolt|mark)|^arch:(light|sign|paint|b6p)|hanger/;
  const clipOn = (q: Hang): boolean => { const r = q.pipe!, ax = [0, 1, 2].findIndex(k => Math.abs(q.d[k]) > 0.999); if (ax < 0) return false;
    const ways = ([[0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0]] as V3[]).filter(u => Math.abs(u[ax]) < 0.5);
    for (let n = 0; n <= 40; n++) { const o = (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 0.25; if (!may(q, o) || o - 0.08 < q.from || o + 0.08 > q.to) continue; const p = add(q.p, q.d, o);
      for (const u of ways) { const k = [0, 1, 2].findIndex(e => u[e] !== 0), g = u[k]; let gap = Infinity; const lo = p.map(v => v - 0.9) as V3, hi = p.map(v => v + 0.9) as V3;
        for (const s of near(lo, hi)) { if (!REST.test(s.tag) || NOT.test(s.tag)) continue; const b = bb.get(s)!; if ([0, 1, 2].some(e => e !== k && (p[e] < b.min[e] + 0.05 || p[e] > b.max[e] - 0.05))) continue; const e = g > 0 ? b.min[k] - p[k] : p[k] - b.max[k]; if (e > 0) gap = Math.min(gap, e); }
        if (gap > r + (u[1] > 0 ? inch(9) : inch(4)) || gap < r + inch(0.12)) continue; const rod = gap > r + inch(4), nut = gap - inch(0.5);
        const v = cross(u, q.d), hw = r + inch(1), a0 = r * 1.06 + inch(0.08), mid = (a0 + gap) / 2, S = (c: number, h: number, l: number): Bit => box(add(p, u, c), v, u, q.d, [h, l, inch(0.75)]);
        if (gap - a0 > inch(0.12) && !free(S(mid, rod ? inch(0.5) : hw, (gap - a0) / 2 - inch(0.03)))) continue; if ([1, -1].some(e => !free(box(add(p, v, e * (r * 1.06 + inch(0.1))), v, u, q.d, [inch(0.05), r * 0.9, inch(0.4)]))) || !free(box(add(p, u, -r * 1.06 - inch(0.1)), v, u, q.d, [r * 0.8, inch(0.05), inch(0.4)]))) continue;
        const K = worldKit(w, q.src, q.tag), W = `a ${/conduit|:wire:/.test(q.tag) ? 'conduit' : 'pipe'}'s clip (ASSUMED)`, t0 = r * 1.03 + inch(0.03), g0 = inch(0.1), pt = (rr: number, a: number): P2 => [rr * Math.cos(a), rr * Math.sin(a)];
        for (let j = 0; j < 6; j++) { const a = Math.PI + Math.PI * j / 6, b = a + Math.PI / 6; K.prism(p, v, u, q.d, [pt(t0, a), pt(t0 + g0, a), pt(t0 + g0, b), pt(t0, b)], -inch(0.4), inch(0.4), 'galv_deck', W, 'hanger'); }
        for (const e of [1, -1]) K.prism(p, v, u, q.d, [[e * t0, 0], [e * (t0 + g0), 0], [e * (t0 + g0), a0], [e * t0, a0]], -inch(0.4), inch(0.4), 'galv_deck', W, 'hanger');
        if (rod) { K.prism(p, v, u, q.d, [[-t0 - g0, a0], [t0 + g0, a0], [t0 + g0, a0 + g0], [-t0 - g0, a0 + g0]], -inch(0.4), inch(0.4), 'galv_deck', W, 'hanger'); K.turn([p[0], 0, p[2]], 'y', [[p[1] + a0 + g0, inch(0.19)], [p[1] + nut, inch(0.19)]], 'galv_deck', `${W}: its short rod`, 'hanger'); K.prism(p, v, u, q.d, [[-inch(0.8), nut], [inch(0.8), nut], [inch(0.8), gap], [-inch(0.8), gap]], -inch(0.75), inch(0.75), 'galv_deck', `${W}: the clamp on the steel`, 'hanger'); }
        else if (gap - a0 > inch(0.12)) { const g1 = Math.min(inch(0.105), (gap - a0) / 2), C = `${W}: its channel, flat on what it is fixed to`; K.prism(p, v, u, q.d, [[-hw, gap - g1], [hw, gap - g1], [hw, gap], [-hw, gap]], -inch(0.8125), inch(0.8125), 'galv_deck', C, 'hanger'); for (const e of [1, -1]) { K.prism(p, v, u, q.d, [[-hw, a0], [hw, a0], [hw, gap - g1], [-hw, gap - g1]], e > 0 ? inch(0.8125) - g1 : -inch(0.8125), e > 0 ? inch(0.8125) : -inch(0.8125) + g1, 'galv_deck', C, 'hanger'); if (gap - a0 > inch(0.45)) K.prism(p, v, u, q.d, [[-hw, a0], [hw, a0], [hw, a0 + g1], [-hw, a0 + g1]], e > 0 ? inch(0.4375) : -inch(0.8125) + g1, e > 0 ? inch(0.8125) - g1 : -inch(0.4375), 'galv_deck', C, 'hanger'); } } clips++; return true; } }
    return false; };
  /** v2.20.14: a riser's support on the floor it comes through (M-A-1's general notes ask for none; its form ASSUMED, the trade's): a pipe: a clamp of two halves, bolted, its ears on the sleeve and the floor's edge;
   *  a duct: an angle along two opposite sides, screwed to it, its ends out over the floor beside the opening */
  let risers = 0; const riserOn = (q: Hang, turns?: number[], Es?: number[]): boolean => { const i = inch, base = q.p[1]; if (base > -27 || base < -61) return true;   // (B2's own floor comes with B2; what goes down into the ground needs none)
    if (q.pipe) { const r = q.pipe, big = r > i(2.4), g = i(big ? 0.375 : 0.25), H = i(big ? 2 : 1.25), r0 = r * 1.0092 + i(0.02), gap = i(0.35), bolt = i(big ? 0.31 : 0.22); if (q.to < H + i(0.5)) return false;
      for (const E of Es ?? [i(2.2 + r * 12 * 0.7), i(1.8 + r * 12 * 0.35)]) for (const a of turns ?? [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4, Math.PI / 8, -Math.PI / 8, 3 * Math.PI / 8, -3 * Math.PI / 8]) { const v: V3 = [Math.cos(a), 0, Math.sin(a)], u: V3 = cross(v, [0, 1, 0]), mid = add(q.p, [0, 1, 0], H / 2 + i(0.02)), l = r0 + g;
        if ([1, -1].some(e => !free(box(add(mid, v, e * (l + E / 2)), v, [0, 1, 0], u, [E / 2, H / 2, gap / 2 + g + bolt * 2])))) continue; if ([0, 1, 2, 3, 4, 5, 6, 7].some(k => { const b = Math.PI * (k + 0.5) / 4, n = add([v[0] * Math.cos(b), 0, v[2] * Math.cos(b)], u, Math.sin(b)); return !free(box(add(mid, n, r0 + g / 2), n, [0, 1, 0], cross(n, [0, 1, 0]), [g / 2 - i(0.02), H / 2, r0 * 0.36])); })) continue;
        const K = new Kit(w, { o: q.p, z: v, y: [0, 1, 0], d: cross(v, [0, 1, 0]) }, q.src, q.tag), W = "a riser's clamp on the floor (ASSUMED)", X: V3 = [1, 0, 0], Z: V3 = [0, 0, 1], Y: V3 = [0, 1, 0], a0 = Math.asin((gap / 2) / r0), n = big ? 10 : 7, co = Math.cos((Math.PI - 2 * a0) / n / 2) /* (its flats clear of the pipe) */, pt = (rr: number, b: number, e: number): P2 => [rr * Math.cos(b), e * rr * Math.sin(b)];
        for (const e of [1, -1]) { for (let k = 0; k < n; k++) { const b = a0 + (Math.PI - 2 * a0) * k / n, c = a0 + (Math.PI - 2 * a0) * (k + 1) / n; K.prism(O, X, Z, Y, [pt(r0 / co, b, e), pt((r0 + g) / co, b, e), pt((r0 + g) / co, c, e), pt(r0 / co, c, e)], 0, H, 'steel', W, 'hanger'); }
          for (const f of [1, -1]) K.box(f > 0 ? (r0 + g) / co * Math.cos(a0) : -l - E, 0, e > 0 ? gap / 2 : -gap / 2 - g, f > 0 ? l + E : -(r0 + g) / co * Math.cos(a0), H, e > 0 ? gap / 2 + g : -gap / 2, 'steel', `${W}: its ear`, 'hanger'); }
        for (const f of [1, -1]) for (const m of [l + bolt * 2.4, l + E - i(0.7)]) { K.turn([f * m, H / 2, 0], 'd', [[-gap / 2, bolt], [gap / 2, bolt]], 'galv_deck', `${W}: its bolt`, 'hanger'); boltAlong(w, K.at(f * m, H / 2, gap / 2 + g), K.dir(0, 0, -1), [0, 1, 0], gap + 2 * g, big ? 0.625 : 0.375, { mat: 'galv_deck', src: `${q.src}: ${W}: its bolt`, tag: `${q.tag}:hanger` }); }
        risers++; return true; }
      return false; }
    const A = i(1.5), t = i(0.1875); if (q.to < A + i(0.5)) return false;
    for (const m of q.a >= q.b ? [0, 1] : [1, 0]) for (const E of [i(5), i(3)]) { const v: V3 = m ? [0, 0, 1] : [1, 0, 0], u: V3 = m ? [1, 0, 0] : [0, 0, 1], L2 = (m ? q.b : q.a) / 2, o = (m ? q.a : q.b) / 2 + i(0.06), at = (e: number, x: number, y: number) => add(add(add(q.p, v, x), u, e * (o + A / 2)), [0, 1, 0], y);
      if ([1, -1].some(e => !free(box(at(e, 0, A / 2 + i(0.03)), v, [0, 1, 0], u, [L2 + E, A / 2, A / 2 - i(0.02)])))) continue; if ([1, -1].some(e => [1, -1].some(f => floorY(...at(e, f * (L2 + E - i(1)), 0)) < base - i(1)))) continue;
      for (const e of [1, -1]) { const K = new Kit(w, { o: add(q.p, u, e * o), z: v, y: [0, 1, 0], d: [u[0] * e, 0, u[2] * e] }, q.src, q.tag), W = "a riser's angle on the floor, 1 1/2\" (ASSUMED)"; K.box(-L2 - E, 0, 0, L2 + E, t, A, 'galv_deck', W, 'hanger'); K.box(-L2 - E, t, 0, L2 + E, A, t, 'galv_deck', W, 'hanger'); const n = Math.max(2, Math.round(L2 * 2 / 0.7)); for (let k = 0; k < n; k++) K.turn([-L2 + 2 * L2 * (k + 0.5) / n, A * 0.6, t], 'd', [[0, i(0.17)], [i(0.1), i(0.15)]], 'steel', `${W}: its screw to the duct`, 'hanger'); }
      risers++; return true; }
    return false; };
  let slabIrons = 0, wallIrons = 0; const inSlab: V3[] = [];
  /** in a shaft: two irons beside the riser from wall to wall, an angle at each end bolted to the wall; a duct is screwed to them, a pipe's clamp lies over them (ASSUMED) */
  const shaftOn = (q: Hang): boolean => { const i = inch, r = q.pipe ?? 0, A = i(!q.pipe ? 2 : r > i(5) ? 4 : r > i(2.4) ? 3 : 2), t = i(!q.pipe ? 0.1875 : 0.25);
    // v2.21.10 (the user: "hangers should fall at the framing or slab of the floor they serve, not x feet a.f.f."): first in the floor's own depth, from edge to edge of its slab or its beams' concrete, a plate at each end; over the floor only where neither is there
    const LEVELS: number[] = []; if (q.riser === 'shaft' && inSlab.some(o => Math.hypot(o[0] - q.p[0], o[2] - q.p[2]) < 0.7 && Math.abs(o[1] - q.p[1]) < 0.1)) return true; for (let h = -A - 0.03; h > -1.35; h -= 0.08) LEVELS.push(h); if (q.riser === 'shaft') for (let h = 0.4; h < 3.6; h += 0.2) LEVELS.push(h);
    for (const h of LEVELS) { const slab = h < 0; if (h > q.to - 0.5 || h < q.from + 0.1) continue; const c = add(q.p, [0, 1, 0], h);
      for (const m of q.a >= q.b ? [0, 1] : [1, 0]) { const v: V3 = m ? [0, 0, 1] : [1, 0, 0], u: V3 = m ? [1, 0, 0] : [0, 0, 1], j = m ? 2 : 0, w2 = m ? 0 : 2, half = q.pipe ? r : (m ? q.b : q.a) / 2, off = q.pipe ? r * 1.03 + i(1.2) : (m ? q.a : q.b) / 2 + i(0.06), bars: { e: number; lo: number; hi: number }[] = [];
        for (const e of [1, -1]) { const mid = add(add(c, u, e * (off + A / 2)), [0, 1, 0], A / 2), reach = (g: 1 | -1) => { let d = Infinity, flat = true; const seen: number[] = []; for (const a of [-1, 0, 1]) for (const b of [-0.9, 0, 0.9]) { const P = add(add(mid, u, a * A / 2 * 0.95), [0, 1, 0], b * A / 2), lo = [...P] as V3, hi = [...P] as V3; if (g > 0) hi[j] += half + 7.8; else lo[j] -= half + 7.8; let n = Infinity;
              for (const s of near(lo, hi)) { if (!(slab ? /^arch:b\d:(slab|casing|band|edge|pit)|^arch:b\dw:|^fdn|^str:.*:web/ : /^(arch|str|col|fdn)/).test(s.tag) || NOT.test(s.tag) || /:base:/.test(s.tag)) continue; const o = bb.get(s)!; if (P[1] < o.min[1] || P[1] > o.max[1] || P[w2] < o.min[w2] || P[w2] > o.max[w2]) continue; const f = g > 0 ? o.min[j] - P[j] : P[j] - o.max[j]; if (f > -1e-3) n = Math.min(n, f); } seen.push(n); }
            d = Math.min(...seen); flat = Math.max(...seen) - d < i(0.15); return flat && d > half + i(0.3) && d < half + 7.5 ? d : 0; }, R = reach(1), L = reach(-1); if (!R || !L) break; if (!free(box(add(mid, v, (R - L) / 2), v, [0, 1, 0], u, [(R + L) / 2 - i(0.05), A / 2 + i(0.02), A / 2]))) break;
          if (!slab && [R, -L].some(x => !free(box(add(add(mid, v, x - Math.sign(x) * A / 2), [0, 1, 0], -A), v, [0, 1, 0], u, [A / 2 - i(0.04), A / 2 - i(0.02), A / 2])))) break; bars.push({ e, lo: -L, hi: R }); }
        if (bars.length < 2) continue; if (q.pipe && !riserOn({ ...q, p: add(c, [0, 1, 0], A), to: q.to - h - A, from: 0 }, [m ? 0 : Math.PI / 2], [off + A - r * 1.0092])) continue;
        for (const b of bars) { const K = new Kit(w, { o: add(c, u, b.e * off), z: v, y: [0, 1, 0], d: [u[0] * b.e, 0, u[2] * b.e] }, q.src, q.tag), W = `a riser's iron in the shaft, ${(A * 12).toFixed(0)}\"${slab ? ', from edge to edge of the floor' : ''} (ASSUMED)`; if (slab) slabIrons++; else wallIrons++; K.box(b.lo, A - t, 0, b.hi, A, A, 'steel', W, 'hanger'); K.box(b.lo, 0, 0, b.hi, A - t, t, 'steel', W, 'hanger');
          for (const [x, g] of [[b.lo, 1], [b.hi, -1]]) { const X = (a0: number, a1: number): [number, number] => [Math.min(x + g * a0, x + g * a1), Math.max(x + g * a0, x + g * a1)], [p0, p1] = X(0, t), [s0, s1] = X(t, A); if (slab) { K.box(p0, 1e-3, t + 1e-3, p1, A - t - 1e-3, A, 'steel', `${W}: the plate on the floor's edge`, 'hanger'); K.turn([x + g * t, A / 2, A / 2 + t / 2], 'z', g > 0 ? [[0, i(0.42)], [i(0.32), i(0.42)]] : [[-i(0.32), i(0.42)], [0, i(0.42)]], 'galv_deck', `${W}: its anchor`, 'hanger'); continue; } K.box(p0, -A, 0, p1, -1e-3, A, 'steel', `${W}: the angle on the wall under its end`, 'hanger'); K.box(s0, -t, 0, s1, -1e-3, A, 'steel', `${W}: the angle on the wall under its end`, 'hanger'); K.turn([x + g * t, -A * 0.6, A / 2], 'z', g > 0 ? [[0, i(0.42)], [i(0.32), i(0.42)]] : [[-i(0.32), i(0.42)], [0, i(0.42)]], 'galv_deck', `${W}: its anchor`, 'hanger'); }
          if (!q.pipe) { const n = Math.max(2, Math.round(half * 2 / 0.7)); for (let k = 0; k < n; k++) K.turn([-half + 2 * half * (k + 0.5) / n, A * 0.45, t], 'd', [[0, i(0.17)], [i(0.1), i(0.15)]], 'steel', `${W}: its screw to the duct`, 'hanger'); } }
        if (slab) inSlab.push([...q.p]); if (!q.pipe) risers++; return true; } }
    return false; };
  /** v2.20.16: where neither has room: short lugs welded to a pipe, short angles screwed to a duct's sides, wherever there is floor beside it: two at least, on sides that hold it level (ASSUMED) */
  const lugsOn = (q: Hang): boolean => { const i = inch, base = q.p[1]; if (base > -27 || base < -61 || q.to < i(3.6)) return false; const over = (p: V3) => { const f = floorY(p[0], base + i(0.3), p[2]); return f > base - i(1) && f < base + i(0.2); };
    if (q.pipe) { const r = q.pipe * 1.0092, t = i(q.pipe > i(2.4) ? 0.25 : 0.125), H = i(q.pipe > i(2.4) ? 3 : 1.5);
      for (const E of [4.5, 3.2, 2.2].map(i)) { const C: number[] = []; for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, v: V3 = [Math.cos(a), 0, Math.sin(a)]; if (over(add(q.p, v, r + E - i(0.6))) && free(box(add(add(q.p, v, r + E / 2 + i(0.05)), [0, 1, 0], H / 2 + i(0.04)), v, [0, 1, 0], cross(v, [0, 1, 0]), [E / 2 - i(0.05), H / 2, t + i(0.05)]))) C.push(a); }
        const apart = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))); let best: number[] | null = null, m = 2.05; for (const a of C) for (const b of C) if (apart(a, b) > m + 1e-6) { m = apart(a, b); best = [a, b]; } if (!best) continue; const c = C.filter(a => best!.every(b => apart(a, b) > 1.2)).sort((a, b) => Math.min(...best!.map(v => apart(b, v))) - Math.min(...best!.map(v => apart(a, v)))); best.push(...c.slice(0, 1)); if (m < 2.6 && best.length < 3) continue;
        for (const a of best) { const v: V3 = [Math.cos(a), 0, Math.sin(a)], K = new Kit(w, { o: q.p, z: v, y: [0, 1, 0], d: cross(v, [0, 1, 0]) }, q.src, q.tag); K.prism(O, [1, 0, 0], [0, 1, 0], [0, 0, 1], [[r, i(0.02)], [r + E, i(0.02)], [r + E, i(0.6)], [r + i(0.5), H], [r, H]], -t, t, 'steel', "a riser's lug, welded to it, on the floor (ASSUMED)", 'hanger'); }
        risers++; return true; }
      return false; }
    const A = i(1.5), t = i(0.1875), P: { u: V3; v: V3; o: V3; s: number }[] = []; for (const [u, half, wide, s] of [[[1, 0, 0], q.a / 2, q.b / 2, 0], [[-1, 0, 0], q.a / 2, q.b / 2, 1], [[0, 0, 1], q.b / 2, q.a / 2, 2], [[0, 0, -1], q.b / 2, q.a / 2, 3]] as [V3, number, number, number][]) for (const E of [3, 2].map(i)) { const v: V3 = [u[2], 0, -u[0]]; let n = 0;
      for (const x of [0, 0.5, -0.5, 0.8, -0.8].map(f => f * Math.max(0, wide - i(2.6)))) { const o = add(add(q.p, u, half + i(0.06)), v, x); if (n > 1 || P.some(p => p.s === s && Math.hypot(p.o[0] - o[0], p.o[2] - o[2]) < i(7))) continue; if (!over(add(o, u, E - i(0.4))) || !free(box(add(add(o, u, E / 2), [0, 1, 0], A / 2 + i(0.03)), v, [0, 1, 0], u, [i(2.5), A / 2, E / 2 - i(0.02)]))) continue; P.push({ u, v, o, s }); n++; const K = { E }; (P[P.length - 1] as { E?: number }).E = K.E; } }
    const S2 = new Set(P.map(p => p.s)); if (!(S2.has(0) && S2.has(1) || S2.has(2) && S2.has(3) || S2.size > 1 && P.length > 2)) return false;
    for (const p of P) { const E = (p as { E?: number }).E!, K = new Kit(w, { o: p.o, z: p.v, y: [0, 1, 0], d: p.u }, q.src, q.tag), W = "a riser's short angle on the floor (ASSUMED)"; K.box(-i(2.5), i(0.01), 0, i(2.5), t, E, 'galv_deck', W, 'hanger'); K.box(-i(2.5), t, 0, i(2.5), A, t, 'galv_deck', W, 'hanger'); for (const s of [-1, 1]) K.turn([s * i(1.5), A * 0.6, t], 'd', [[0, i(0.17)], [i(0.1), i(0.15)]], 'steel', `${W}: its screw`, 'hanger'); }
    risers++; return true; };
  /** v2.20.16: in a shaft without room for irons from wall to wall: a frame off the nearest wall: two angles beside the riser, one across before it, an angle on the wall under each; a pipe is held in it by a clamp's two halves (ASSUMED) */
  const frameOn = (q: Hang): boolean => { const i = inch, r = q.pipe ? q.pipe * 1.0092 : 0, A = i(!q.pipe ? 2 : r > i(5) ? 4 : r > i(2.4) ? 3 : 1.5), t = i(!q.pipe || r < i(2.4) ? 0.1875 : 0.25), base = q.p[1]; if (base > -27 || base < -61) return false;
    const go: { d: number; run: () => void }[] = [];
    for (let h = 0.4; h < 9; h += 0.4) { if (h > q.to - 0.7 || h < q.from + 0.1) continue; const c = add(q.p, [0, 1, 0], h);
      for (const u of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]] as V3[]) { const v: V3 = [u[2], 0, -u[0]], j = u[0] ? 0 : 2, w2 = 2 - j, s = u[j], hu = q.pipe ? r : (j ? q.b : q.a) / 2, hv = q.pipe ? r : (j ? q.a : q.b) / 2, off = hv + i(q.pipe ? 0.5 : 0.06), ends: number[] = [];
        for (const e of [1, -1]) { const mid = add(add(c, v, e * (off + A / 2)), [0, 1, 0], A / 2), seen: number[] = [];
          for (const a of [-1, 0, 1]) for (const b of [-2.6, -0.9, 0, 0.9]) { const P = add(add(mid, v, a * A / 2 * 0.95), [0, 1, 0], b * A / 2), lo = [...P] as V3, hi = [...P] as V3; if (s > 0) hi[j] += hu + 4; else lo[j] -= hu + 4; let n = Infinity;
            for (const o of near(lo, hi)) { if (!/^(arch|str|col|fdn)/.test(o.tag) || NOT.test(o.tag) || /:base:/.test(o.tag)) continue; const x = bb.get(o)!; if (P[1] < x.min[1] || P[1] > x.max[1] || P[w2] < x.min[w2] || P[w2] > x.max[w2]) continue; const f = s > 0 ? x.min[j] - P[j] : P[j] - x.max[j]; if (f > -1e-3) n = Math.min(n, f); } seen.push(n); }
          const d = Math.min(...seen); if (Math.max(...seen) - d > i(0.15) || d < hu + i(0.3) || d > hu + 3.6) break; const far = hu + i(0.2) + A; if (!free(box(add(mid, u, (d - far) / 2), u, [0, 1, 0], v, [(d + far) / 2 - i(0.05), A / 2 + i(0.02), A / 2])) || !free(box(add(add(mid, u, d - A / 2), [0, 1, 0], -A), u, [0, 1, 0], v, [A / 2 - i(0.04), A / 2 - i(0.02), A / 2]))) break; ends.push(d); }
        if (q.pipe && (Array.from({ length: 12 }, (_, m) => Math.PI * (m + 0.5) / 6).some(b => { const n = add([u[0] * Math.cos(b), 0, u[2] * Math.cos(b)], v, Math.sin(b)); return !free(box(add(add(c, n, r + i(0.18)), [0, 1, 0], A + i(0.7)), n, [0, 1, 0], cross(n, [0, 1, 0]), [i(0.12), i(0.62), r * 0.24])); }) || [1, -1].some(e => !free(box(add(add(c, v, e * (r + off + A) / 2 + e * i(0.2)), [0, 1, 0], A + i(0.7)), u, [0, 1, 0], v, [i(1), i(0.62), Math.max(0.01, (off + A - r) / 2 - i(0.25))]))))) continue;
        if (ends.length < 2 || !free(box(add(add(c, u, -hu - i(0.2) - A / 2), [0, 1, 0], A / 2), u, [0, 1, 0], v, [A / 2 - i(0.05), A / 2, off + A]))) continue;
        go.push({ d: Math.max(...ends) + h * 0.02, run: () => { const W = `a riser's frame off the shaft's wall, ${(A * 12).toFixed(1)}\" angles (ASSUMED)`, far = hu + i(0.2);
          [1, -1].forEach((e, k) => { const K = new Kit(w, { o: add(c, v, e * off), z: u, y: [0, 1, 0], d: [v[0] * e, 0, v[2] * e] }, q.src, q.tag), d = ends[k]; K.box(-far - A, A - t, 0, d, A, A, 'steel', W, 'hanger'); K.box(-far - A, 0, 0, d, A - t, t, 'steel', W, 'hanger');
            K.box(d - t, -A, 0, d, -1e-3, A, 'steel', `${W}: the angle on the wall under it`, 'hanger'); K.box(d - A, -t, 0, d - t, -1e-3, A, 'steel', `${W}: the angle on the wall under it`, 'hanger'); K.turn([d - t, -A * 0.6, A / 2], 'z', [[-i(0.32), i(0.42)], [0, i(0.42)]], 'galv_deck', `${W}: its anchor`, 'hanger');
            if (!q.pipe) { const n = Math.max(2, Math.round(hu * 2 / 0.7)); for (let m = 0; m < n; m++) K.turn([-hu + 2 * hu * (m + 0.5) / n, A * 0.45, t], 'd', [[0, i(0.17)], [i(0.1), i(0.15)]], 'steel', `${W}: its screw to the duct`, 'hanger'); } });
          const X = new Kit(w, { o: add(c, u, -far), z: v, y: [0, 1, 0], d: [-u[0], 0, -u[2]] }, q.src, q.tag); X.box(-off, 0, 0, off, A - t, t, 'steel', `${W}: across before it`, 'hanger');
          const ring = (r + i(0.03)) / Math.cos(Math.PI / 12) + i(0.21); if (q.pipe) for (const e of [1, -1]) { const Y = new Kit(w, { o: c, z: u, y: [0, 1, 0], d: v }, q.src, q.tag); for (let m = 0; m < 6; m++) { const a0 = Math.PI * m / 6 + (e < 0 ? Math.PI : 0), a1 = a0 + Math.PI / 6, rr = (r + i(0.03)) / Math.cos(Math.PI / 12), P = (R: number, a: number): P2 => [R * Math.cos(a), R * Math.sin(a)]; Y.prism(O, [1, 0, 0], [0, 0, 1], [0, 1, 0], [P(rr, a0), P(rr + i(0.2), a0), P(rr + i(0.2), a1), P(rr, a1)], A + i(0.01), A + i(1.3), 'steel', `${W}: the pipe's clamp`, 'hanger'); } Y.box(-i(1), A + i(0.01), e > 0 ? ring : -off - A, i(1), A + i(0.3), e > 0 ? off + A : -ring, 'steel', `${W}: its clamp's ear, on the angle`, 'hanger'); }
          risers++; } }); } }
    if (!go.length) return false; go.sort((a, b) => a.d - b.d)[0].run(); return true; };
  let clips = 0, rods = 0; CLIPLESS.length = 0; RISERLESS.length = 0;
  for (const q of L) {
    if (q.riser === 'slab') { const n = w.solids.length; shaftOn(q); for (let k = n; k < w.solids.length; k++) take(w.solids[k]); continue; }
    if (q.riser) { const n = w.solids.length; if (!((q.riser === 'shaft' ? shaftOn(q) : riserOn(q)) || lugsOn(q) || q.p[1] > -40 && frameOn(q)) && (q.riser !== 'shaft' || q.p[1] > -40) /* (B5's level: B6's tall rooms, no shafts) */) RISERLESS.push(`${q.riser === 'shaft' ? 'shaft ' : ''}${q.tag} ${q.p.map(v => v.toFixed(1)).join(',')} ${q.pipe ? `r ${(q.pipe * 12).toFixed(1)}\"` : `${(q.a * 12).toFixed(0)} x ${(q.b * 12).toFixed(0)}`} room ${q.to.toFixed(2)}`); for (let k = n; k < w.solids.length; k++) take(w.solids[k]); continue; }
    if (q.clip) { const n = w.solids.length; if (clipOn(q)) { done++; for (let k = n; k < w.solids.length; k++) take(w.solids[k]); continue; } if (q.clip === 'only') continue; rods++; CLIPLESS.push(`${q.tag} ${q.p.map(v => v.toFixed(1)).join(',')}`); }
    let ok = false; const from0 = w.solids.length, H = inch(1.625), K = worldKit(w, q.src, q.tag), y0 = q.p[1] - (q.pipe ?? q.b / 2), fl = floorY(q.p[0], y0 + 0.01, q.p[2]), gap = y0 - fl, up = top(q.p[0], q.p[1], q.p[2]) - q.p[1];
    if (q.only === 'post') ok = post(q, 8); else if (q.only !== 'hung' && gap < (q.pipe ? LOW_PIPE : LOW_DUCT) && gap < up) ok = q.pipe ? (q.pipe > THICK && pier(q)) || post(q, 5) : stand(q);
    if (!ok) for (const o of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3]) {
      if (o < q.from || o > q.to || q.skip?.some(v => o > v[0] && o < v[1])) continue; const p = add(q.p, q.d, o), y = p[1] - q.b / 2;
      if (q.pipe) {   // a clevis: a strap round the pipe, a rod over it
        const t = top(p[0], p[1], p[2]), r = q.pipe, hh = r + inch(2.5); if (t === Infinity || t - p[1] > 10) continue;
        if (!free(box([p[0], (p[1] + hh + t) / 2, p[2]], [1, 0, 0], [0, 1, 0], [0, 0, 1], [inch(0.4), (t - p[1] - hh) / 2 - inch(0.03), inch(0.4)]))) continue;
        if ([1, -1].some(e => !free(box(add(add(p, q.side, e * (r * 1.0295 + inch(0.16))), [0, 1, 0], inch(1)), q.side, [0, 1, 0], q.d, [inch(0.1), r + inch(1.2), inch(0.7)]))) || !free(box(add(p, [0, 1, 0], -r * 1.0295 - inch(0.16)), q.side, [0, 1, 0], q.d, [r * 0.8, inch(0.1), inch(0.7)]))) continue;
        if (!free(box(add(p, [0, 1, 0], r + inch(2.3)), q.side, [0, 1, 0], q.d, [r * 1.0295 + inch(0.35), inch(0.15), inch(0.76)]))) continue;
        const hz = Math.hypot(q.d[0], q.d[2]), slant = hz < 0.9999; clevis(K, p, q.side, slant ? [q.d[0] / hz, 0, q.d[2] / hz] : q.d, slant ? (r + inch(0.75) * Math.abs(q.d[1])) / hz : r, t); ok = true; break;   // (on a slope the strap stands upright, wider by what the pipe rises through it)
      }
      const e = q.a / 2 + inch(3), rods = [1, -1].map(s => add(p, q.side, s * (q.a / 2 + inch(2)))), tops = rods.map(c => top(c[0], p[1], c[2])); if (tops.some(t => t === Infinity)) continue;
      if (!free(box([p[0], y - H / 2 - inch(0.15), p[2]], q.side, [0, 1, 0], q.d, [e, H / 2 + inch(0.15) - inch(0.01), H / 2]))) continue;
      if (rods.some((c, k) => !free(box([c[0], (y + tops[k]) / 2, c[2]], [1, 0, 0], [0, 1, 0], [0, 0, 1], [inch(0.4), (tops[k] - y) / 2 - inch(0.02), inch(0.4)])))) continue;
      if (rods.some(c => [[-H - inch(0.4), inch(0.36)], [inch(0.23), inch(0.21)]].some(([m, hh]) => !free(box([c[0], y + m, c[2]], q.side, [0, 1, 0], q.d, [inch(0.82), hh, H / 2 + inch(0.02)]))))) continue;   // (its washers and nuts, over and under the strut)
      // v2.20.6 (the user: "hanging things should be done with strut, not angle iron"): a length of strut, 1 5/8" square, No. 12 metal; v2.20.7 (the user: "flat side up not open side"): the duct lies on its flat back; a square washer and a nut
      // over and under it at each rod
      const C = 'a hanger\'s strut channel, 1 5/8" x 1 5/8" (ASSUMED)', h = H / 2, O: V3 = [p[0], y, p[2]]; strutBar(K, O, q.side, [0, -1, 0], -e, e, 1.625, 'galv_deck', C, 'hanger');
      rods.forEach((c, k) => { const R = (st: P2[], what: string) => K.turn([c[0], 0, c[2]], 'y', st, 'galv_deck', what, 'hanger'), W = (a: number, b: number) => K.prism([c[0], y, c[2]], q.d, [0, 1, 0], q.side, [[-h, a], [h, a], [h, b], [-h, b]], -inch(0.8), inch(0.8), 'galv_deck', 'its square washer', 'hanger');
        R([[y - H - inch(0.75), inch(0.17)], [y - H - inch(0.72), inch(0.19)], [y - H - inch(0.45), inch(0.19)]], 'a hanger\'s rod (ASSUMED)'); R([[y + inch(0.45), inch(0.19)], [tops[k], inch(0.19)]], 'a hanger\'s rod (ASSUMED)');
        W(-H - inch(0.13), -H); W(0, inch(0.13)); R([[y - H - inch(0.45), inch(0.38)], [y - H - inch(0.13), inch(0.38)]], 'its nut'); R([[y + inch(0.13), inch(0.38)], [y + inch(0.45), inch(0.38)]], 'its nut'); }); ok = true; break;
    }
    // v2.20.9a: no room beside a duct for a strut and its rods (a wall, a pipe close by): two flat straps down its sides, turned under it, screwed to it, their upper ends turned out on the slab (ASSUMED, the sheet metal trade's other hanger)
    if (!ok && !q.pipe && q.only !== 'post') for (const o of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3]) {
      if (o < q.from || o > q.to || q.skip?.some(v => o > v[0] && o < v[1])) continue; const p = add(q.p, q.d, o), y0 = p[1] - q.b / 2, i = inch, t = i(0.09), hw = i(0.5), e = q.a / 2 + i(0.015), at = [1, -1].map(s => add(p, q.side, s * (e + t / 2))), tops = at.map(c => top(c[0], p[1], c[2])); if (tops.some(v => v === Infinity || v - y0 > 6)) continue;
      const out = [1, -1].map((s, k) => [1, -1].find(g => free(box([at[k][0] + q.side[0] * s * g * i(0.62), tops[k] - i(0.06), at[k][2] + q.side[2] * s * g * i(0.62)], q.side, [0, 1, 0], q.d, [i(0.5), i(0.045), hw])))); if (out.some(v => v === undefined)) continue;
      if (at.some((c, k) => !free(box([c[0], (y0 + tops[k]) / 2, c[2]], q.side, [0, 1, 0], q.d, [t / 2, (tops[k] - y0) / 2 - i(0.02), hw])))) continue; if ([1, -1].some(s => !free(box(add([p[0], y0 - i(0.015) - t / 2, p[2]] as V3, q.side, s * (q.a / 2 - i(0.5))), q.side, [0, 1, 0], q.d, [i(0.5), t / 2, hw])))) continue;
      const W = 'a hanger\'s strap, 1" wide (ASSUMED)'; [1, -1].forEach((s, k) => { const Q = (a0: number, b0: number, a1: number, b1: number) => K.prism([p[0], 0, p[2]], q.side, [0, 1, 0], q.d, [[s * a0, b0], [s * a1, b0], [s * a1, b1], [s * a0, b1]], -hw, hw, 'galv_sheet', W, 'hanger'), g = out[k]!, yb = y0 - i(0.015) - t; Q(e, yb, e + t, tops[k]); Q(e - i(1), yb, e, yb + t); if (g > 0) Q(e + t, tops[k] - t, e + t + i(1), tops[k]); else Q(e - i(1), tops[k] - t, e, tops[k]);
        for (const f of [0.28, 0.72]) K.prism(add([p[0], y0 + q.b * f, p[2]] as V3, q.side, s * (e + t)), q.d, [0, 1, 0], [s * q.side[0], 0, s * q.side[2]], [0, 1, 2, 3, 4, 5].map(k => [i(0.16) * Math.cos(k * Math.PI / 3), i(0.16) * Math.sin(k * Math.PI / 3)] as [number, number]), 0, i(0.1), 'steel', 'a screw of its strap', 'hanger'); }); ok = true; break; }
    if (!ok && q.pipe && q.pipe < 0.2) ok = clipOn(q);   // (a thin pipe along a wall: clipped to it)
    if (!ok && q.pipe) ok = post(q, 5);   // (no way up: a stand on the slab it runs over, under 5'-0" of it)
    if (ok) done++; else { none++; if (NONE.length < 400) NONE.push(`${q.tag} ${q.p.map(v => v.toFixed(1)).join(',')}`); } for (let k = from0; k < w.solids.length; k++) take(w.solids[k]);
  }
  TO_HANG.delete(w); return `${done} hangers and supports, ${risers} risers' clamps, ${slabIrons} irons in the floors' own depth and ${wallIrons} over it${RISERLESS.length ? ` (${RISERLESS.length} without room)` : ''} (${piers} concrete bases, ${stands} steel posts, ${legsN} duct stands, ${clips} conduits' clips, ${rods} conduits' hangers where nothing is near)${none ? `, ${none} places left without one (no room)` : ''}`;
}

// ---------------------------------------------------------------- pipes
/** nominal size (in) -> outside diameter of the bare pipe (in) */
export const OD: Record<string, number> = { '0.5': 0.84, '0.75': 1.05, '1': 1.315, '1.25': 1.66, '1.5': 1.9, '2': 2.375, '2.5': 2.875, '3': 3.5, '3.5': 4, '4': 4.5, '5': 5.563, '6': 6.625, '8': 8.625, '10': 10.75, '12': 12.75, '14': 14, '16': 16, '20': 20, '24': 24, '30': 30 };
const table = (T: [number, number][]) => (s: number) => { for (let k = 1; k < T.length; k++) if (s <= T[k][0] || k === T.length - 1) { const [a, b] = [T[k - 1], T[k]]; return b[1] + (a[1] - b[1]) * (b[0] - s) / (b[0] - a[0]); } return T[0][1]; };
/** a flanged iron gate valve, 125 lb: face to face, flange diameter, its height open to the wheel's top, the wheel's diameter (in) */
/** how thick a flange is (B16.5, class 150; over 24" B16.47), inches */
const FLANGE_T = table([[2, 0.75], [2.5, 0.88], [3, 0.94], [5, 0.94], [6, 1], [8, 1.12], [10, 1.19], [12, 1.25], [14, 1.38], [16, 1.44], [18, 1.56], [20, 1.69], [24, 1.88], [30, 2.12]]);
export const GATE = { face: table([[1, 5], [2, 7], [3, 8], [4, 9], [6, 10.5], [8, 11.5], [10, 13], [12, 14], [16, 16], [24, 20], [30, 24]]), flange: table([[1, 4.25], [2, 6], [3, 7.5], [4, 9], [6, 11], [8, 13.5], [10, 16], [12, 19], [16, 23.5], [24, 32], [30, 38.75]]), high: table([[1, 9], [2, 14], [3, 18], [4, 22], [6, 30], [8, 38], [10, 45], [12, 53], [16, 66], [24, 84], [30, 96]]), wheel: table([[1, 4], [2, 7], [3, 9], [4, 10], [6, 12], [8, 14], [10, 16], [12, 18], [16, 22], [24, 28], [30, 30]]) };

export interface ValveDef { id: string; label: string; system: string; /** along which stretch of the path (0: the first), how far along it its middle is (feet; negative: from its end) */ leg: number; at: number; up: V3; open: boolean; /** its handwheel's height over the pipe's axis, inches, where it is geared or stands short (none: a rising stem's) */ high?: number }
export interface PipeDef { /** v2.19.14: each elbow's own radius, in outside diameters (conduits) */ rs?: number[]; /** v2.19.7: through a wall in a hole alone (conduits side by side) */ close?: boolean; /** v2.21.10: its legs that bear no marker (they lie against a wall) */ nomark?: number[]; /** v2.19.6: its safety valve works: its name among the valves, its label */ safety?: [string, string]; src: string; tag: string; size: number; /** v2.19.6: a steel pipe post under it at a distance along a leg (M-A-3 rev 7's circles with a cross), else it hangs only */ posts?: [number, number][]; /** insulation, inches (0: bare) */ ins: number; mat: string; pts: V3[]; /** the elbows' radius in pipe sizes */ r?: number; valves?: ValveDef[]; /** flanges at a distance along a leg */ flanges?: [number, number][]; what: string; /** its markers: the text, the band's and the letters' colours, 1 / -1: it flows with / against its points */ mark?: { text: string; /** where branches leave it */ tees: V3[]; band: string; /** the dark of its strip and of its band of arrows */ strip: string; ink: string; flow: 1 | -1 };
  hang?: number; /** v2.20.18: no riser's clamp where it comes up through a floor */ noclamp?: boolean; /** v2.19.13 (the user: conduits are not "floating with pipe hangers"): clipped to the slab, the beam or the wall it runs along; a hanger only where none is near */ clip?: boolean; collide?: boolean; /** its first or last end is fitted to another pipe: that pipe's axis there, its facets */ tee?: [Tee | null, Tee | null]; /** what closes its last end, and its first */ end?: 'blind' | 'flange' | /* open, over a drain or into the plenum */ 'spill' | 'floor'; begin?: 'blind' | 'floor'; /** what stands in the line, at a distance along a leg: a Y strainer, an automatic control valve (diaphragm top), a pressure reducing valve, a check valve, a float and thermostatic trap */ fits?: [number, number, Fit, V3?][] }
export type Fit = 'strainer' | 'control' | 'prv' | 'check' | 'trap' | 'safety' | 'mark';
/** another pipe where a branch meets it: a point of its axis, its way, the way its first facet looks, its radius over the jacket (ft) */
export interface Tee { p: V3; t: V3; A: V3; R: number }
const turned = (A: V3, d: V3): V3 => unit(add(A, d, -dot(A, d)));
/** the elbows' radius: 1 1/2 times the pipe, or up to a tenth less where a leg between two elbows is too short for that (short pieces are cut so, ASSUMED) */
function elbowR(f: Pick<PipeDef, 'pts' | 'size' | 'ins' | 'r'>, T: V3[], ro: number): number {
  const R = Math.max(inch(OD[String(f.size)] * (f.r ?? 1.5)), ro * 1.05), tan = T.map((t, k) => k ? Math.tan(Math.acos(Math.max(-1, Math.min(1, dot(T[k - 1], t)))) / 2) : 0); let q = 1;
  T.forEach((_, k) => { const s = tan[k] + (tan[k + 1] ?? 0); if (s > 1e-6) q = Math.min(q, len(sub(f.pts[k + 1], f.pts[k])) / (s * R)); }); return q < 1 && q > 0.9 ? Math.max(R * q * 0.9999, ro * 1.001) : R;
}
/** the ways a pipe's legs run and how its facets stand on each */
export function pipeLegs(f: Pick<PipeDef, 'pts' | 'size' | 'ins' | 'r'>): { a: V3; b: V3; t: V3; A: V3; R: number; bend: number }[] {
  const T = f.pts.slice(1).map((q, k) => unit(sub(q, f.pts[k]))), ro = inch(OD[String(f.size)] / 2 + f.ins), R = elbowR(f, T, ro); let A: V3 = Math.abs(T[0][1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; A = turned(A, T[0]); const out: { a: V3; b: V3; t: V3; A: V3; R: number; bend: number }[] = [];
  T.forEach((t, k) => { if (k) { const ang = Math.acos(Math.max(-1, Math.min(1, dot(T[k - 1], t)))), segs = Math.max(1, Math.round(ang / PIECE)), da = ang / segs, n = unit(add(t, T[k - 1], -Math.cos(ang))); for (let j = 1; j < segs; j++) A = turned(A, add([T[k - 1][0] * Math.cos(da * j), T[k - 1][1] * Math.cos(da * j), T[k - 1][2] * Math.cos(da * j)], n, Math.sin(da * j))); A = turned(A, t); } out.push({ a: f.pts[k], b: f.pts[k + 1], t, A, R: ro, bend: R }); });
  return out;
}

const G = 24;
/** v2.18.1: an elbow's pieces turn by this at most (it was 22 1/2 degrees) */
const PIECE = Math.PI / 16;
/** the normals of a round elbow about C (its plane's way out of the bend `nrm` toward C, the way in `t`): between its first and its last mitre they turn from the one straight's to the other's */
const elbowNormal = (C: V3, nrm: V3, t: V3, R: number, ang: number, segs: number) => (P: V3, N: V3): V3 | null => {
  const v = sub(P, C), x = -dot(v, nrm), y = dot(v, t), ax = cross(nrm, t), h = dot(v, ax), a = Math.atan2(y, x), rad = Math.hypot(x, y) - R, l = Math.hypot(rad, h); if (l < 1e-6) return null;
  const da = ang / segs, k = segs > 1 ? Math.min(1, Math.max(0, (a - da / 2) / (ang - da))) * ang : ang / 2, e = add([-nrm[0] * Math.cos(k), -nrm[1] * Math.cos(k), -nrm[2] * Math.cos(k)], t, Math.sin(k)), n = unit(add([e[0] * rad / l, e[1] * rad / l, e[2] * rad / l], ax, h / l));
  return dot(n, N) > 0.8 ? n : null;
};
/** the normals of a cylinder about the axis through C along L, outside or inside of it; `cone`: how much they lean along L */
export const barrelNormal = (C: V3, L: V3, cone = 0) => (P: V3, N: V3): V3 | null => {
  const v = sub(P, C), r = unit(add(v, L, -dot(v, L))), s = dot(r, N) < 0 ? -1 : 1, n = unit(add([r[0] * s, r[1] * s, r[2] * s], L, cone * s)); return dot(n, N) > 0.9 ? n : null;
};
/** the walls, slabs and casings a pipe can go through, by place; made at the first pipe */
const SEEN = new WeakMap<World, number>();   // (v2.21.6: how far through the world the walls have been gathered: what is built after the first pipe - the fans' casings, with the elevators' pipes before them - is added)
const WALLS = new WeakMap<World, Map<string, { min: V3; max: V3; lid: boolean; s: Solid | null; back?: boolean }[]>>();   // (back: the roofs' concrete edge over a wall: not opened, but the angle round a duct lies on it as on the wall)
/** the casings' pieces so far (the nuts keep off them) */
const CASINGS = new WeakMap<World, { n: number; L: { min: V3; max: V3 }[] }>();
/** where a straight pipe goes through a wall, a slab or a sheet squarely: from, to along it (ft) */
export function throughWalls(w: World, p: V3, t: V3, L: number, r: number, r2 = r): [number, number, boolean, boolean][] {
  const k = [0, 1, 2].find(i => Math.abs(t[i]) > 1 - 2e-5 /* (v2.21.4: a drain's pitch, 1/16" to the foot, too) */); if (k === undefined || L < 0.1) return [];
  let g = WALLS.get(w); if (!g) WALLS.set(w, (g = new Map())); const n0 = Math.min(SEEN.get(w) ?? 0, w.solids.length); if (n0 < w.solids.length) { SEEN.set(w, w.solids.length); for (let i = n0; i < w.solids.length; i++) { const s = w.solids[i]; if (!/^arch:(b6w|fdn:wall|fdn:slab|fdn:pad|fdn:cover:plate|b5:slab|b5:pad|b4:slab|b4:pad|b4w|b4w:.*|b3:slab|b3w|b3w:.*|b2:slab|b6w:.*|b5:edge|b[23]:casing|b2:pit:wall|b2:pit:casing)|:ahu:.*:(casing|safing)/.test(s.tag) || s.dynamic || !s.basis.every(b => b.some(v => Math.abs(v) > 1 - 1e-6))) continue; const b = { ...(solidAABB(s) as { min: V3; max: V3 }), lid: /cover:plate/.test(s.tag), s: s.cuts.length ? s : null, back: /b5:edge|casing$|pit:wall/.test(s.tag) && !/ahu/.test(s.tag) }; if (b.max[1] < -61 || b.min[1] > -17 /* (v2.21.3: B2's slab and B3's walls over its doors too) */) continue; for (let x = Math.floor(b.min[0] / 4); x <= Math.floor(b.max[0] / 4); x++) for (let z = Math.floor(b.min[2] / 4); z <= Math.floor(b.max[2] / 4); z++) { const q = `${x},${z}`, l = g.get(q); if (l) l.push(b); else g.set(q, [b]); } } }
  const wide = [0, 1, 2].map(i => i === k ? 0 : i === [0, 1, 2].filter(j => j !== k)[0] ? r : r2);   // (half sizes along the two other axes, in x, y, z order)
  const q = add(p, t, L), lo = [0, 1, 2].map(i => Math.min(p[i], q[i]) - wide[i]) as V3, hi = [0, 1, 2].map(i => Math.max(p[i], q[i]) + wide[i]) as V3, hit = new Set<{ min: V3; max: V3; lid: boolean; s: Solid | null }>();
  for (let x = Math.floor(lo[0] / 4); x <= Math.floor(hi[0] / 4); x++) for (let z = Math.floor(lo[2] / 4); z <= Math.floor(hi[2] / 4); z++) for (const b of g.get(`${x},${z}`) ?? []) if (!b.back && [0, 1, 2].every(i => b.max[i] > lo[i] + 1e-4 && b.min[i] < hi[i] - 1e-4)) hit.add(b);
  // (only what lies across the axis itself is gone through: what the pipe merely grazes shows as an overlap)
  const mid = [0, 1, 2].filter(i => i !== k), slant = (b: { s: Solid | null }, i: [number, number]): [number, number] => {   // (a sheet with slanted sides: as far as it is there where the pipe goes)
    if (b.s) for (const c of b.s.cuts) { const n = [0, 1, 2].map(j => c[0] * b.s!.basis[0][j] + c[1] * b.s!.basis[1][j] + c[2] * b.s!.basis[2][j]) as V3, o = c[3] - dot(n, sub(p, b.s.c)) + wide.reduce((v, h, j) => v + Math.abs(n[j]) * h, 0), v = dot(n, t); if (Math.abs(v) < 1e-6) { if (o < 1e-4) return [1, 0]; } else if (v > 0) i = [i[0], Math.min(i[1], o / v)]; else i = [Math.max(i[0], o / v), i[1]]; } return i; }, I = [...hit].map(b => ({ i: slant(b, (t[k] > 0 ? [b.min[k] - p[k], b.max[k] - p[k]] : [p[k] - b.max[k], p[k] - b.min[k]]) as [number, number]), on: mid.every(i => { const c = p[i] + t[i] * Math.max(0, Math.min(L, ((b.min[k] + b.max[k]) / 2 - p[k]) * Math.sign(t[k]))) /* (a pitched line: where it is there) */; return b.min[i] < c + wide[i] * 0.5 && b.max[i] > c - wide[i] * 0.5; }), lid: b.lid, cut: !!b.s })).filter(q => q.i[1] - q.i[0] > 1e-4 && q.i[1] > 0 && q.i[0] < L).sort((a, b) => a.i[0] - b.i[0]), out: { i: [number, number]; on: boolean; lid: boolean; cut: boolean }[] = [];
  const join = (I2: typeof I) => { const O: typeof out = []; for (const q of I2) { const l = O[O.length - 1]; if (l && q.i[0] < l.i[1] + 0.35) { l.i[1] = Math.max(l.i[1], q.i[1]); l.on ||= q.on; l.lid ||= q.lid; l.cut ||= q.cut; } else O.push({ i: [...q.i], on: q.on, lid: q.lid, cut: q.cut }); } return O; };
  // (v2.21.3: a floor or a wall it runs along, only grazed by its opening, had joined the walls it goes through into one of more than 4 ft, and none was opened: there only what lies across it counts)
  for (const o of join(I)) if (o.on && o.i[1] - o.i[0] >= 4) out.push(...join(I.filter(q => q.on && q.i[0] >= o.i[0] - 1e-6 && q.i[1] <= o.i[1] + 1e-6))); else out.push(o);
  return out.filter(q => q.on && q.i[1] - q.i[0] < 4).map(q => [Math.max(0, q.i[0]), Math.min(L, q.i[1]), q.lid, q.cut]);
}
/** v2.20.14: where a riser passes B5's or B4's level with no floor round it (a shaft): its support there is looked for last of all */
function shaftRiser(w: World, base: V3, t: V3, full: number, hx: number, hz: number, q: Omit<Hang, 'p' | 'from' | 'to' | 'riser'>, /** v2.21.10 (the user: the chilled water's off the headers on the plenum's roof need no clamps): it stands on its header here */ stands?: number) {
  const y0 = Math.min(base[1], base[1] + t[1] * full), y1 = Math.max(base[1], base[1] + t[1] * full), holes = throughWalls(w, base, t, full, hx, hz).map(h => [base[1] + t[1] * h[0], base[1] + t[1] * h[1]]);
  for (const Y of [-49, -38, -28]) if (!(stands !== undefined && Math.abs(stands - Y) < 2) && y0 < Y + 1.5 /* (B6's runs end 1.2' over B4's floor, B4's over B3's: the next level's go on from there) */ && y1 > Y + 3.5 && !holes.some(h => Math.min(...h) < Y + 0.6 && Math.max(...h) > Y - 1.5)) hangLater(w, { ...q, p: [base[0], Y, base[2]], from: y0 - Y, to: y1 - Y, riser: 'shaft' });
    else if (!(stands !== undefined && Math.abs(stands - Y) < 2) && y0 < Y - 1.5 && y1 > Y + 0.4 && y1 <= Y + 3.5 && !holes.some(h => Math.min(...h) < Y + 0.6 && Math.max(...h) > Y - 1.5)) hangLater(w, { ...q, p: [base[0], Y, base[2]], from: y0 - Y, to: y1 - Y, riser: 'slab' });   // (a run that ends over the floor: what holds the riser in the floor's depth is this run's; the next one's goes on from there)
}
/** a standard weight pipe's wall, inches */
const size6 = (s: number) => s <= 1 ? 0.13 : s <= 2 ? 0.154 : s <= 4 ? 0.23 : 0.3;
/** a pipe along its points, an elbow at each corner */
export function pipeRun(w: World, f: PipeDef) {
  const K = worldKit(w, f.src, f.tag), ro = inch(OD[String(f.size)] / 2 + f.ins); K.collide = f.collide ?? f.size >= 2;
  const n = f.pts.length, T = f.pts.slice(1).map((q, k) => unit(sub(q, f.pts[k]))), R0 = f.rs ? 0 : elbowR(f, T, ro);
  { const u = T[n - 2], v = T[0]; RUN_ENDS.push({ tag: f.tag, what: `${f.what}, its first end`, p: f.pts[0], d: [-v[0], -v[1], -v[2]], r: ro, closed: f.begin === 'blind' || f.begin === 'floor' }, { tag: f.tag, what: `${f.what}, its last end`, p: f.end === 'flange' ? add(f.pts[n - 1], u, inch(1.1)) : f.pts[n - 1], d: u, r: ro, closed: f.end === 'blind' || f.end === 'spill' || f.end === 'floor' }); }
  // the frame carried along without twist
  let A: V3 = Math.abs(T[0][1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; A = unit(add(A, T[0], -dot(A, T[0])));
  const piece = (p: V3, q: V3, m0: V3 | null, m1: V3 | null, what: string, tag: string, rr = ro, mat = f.mat) => {
    const t = unit(sub(q, p)), L = len(sub(q, p)), B = cross(t, A), ex = (m: V3 | null) => { if (!m) return 0; const c = Math.abs(dot(m, t)); return rr * Math.sqrt(Math.max(0, 1 - c * c)) / c * 1.01; }, e0 = ex(m0), e1 = ex(m1), cuts: Plane[] = [], c = add(p, t, (L + e1 - e0) / 2);
    for (let k = 0; k < G; k++) { if (k % (G / 4) === 0) continue; const a = 2 * Math.PI * k / G; cuts.push([Math.cos(a), Math.sin(a), 0, rr]); }
    for (const [m, at, s] of [[m0, p, -1], [m1, q, 1]] as [V3 | null, V3, number][]) if (m) { const nn: V3 = [m[0] * s, m[1] * s, m[2] * s]; cuts.push([dot(nn, A), dot(nn, B), dot(nn, t), dot(nn, sub(at, c))]); }
    return w.solid({ c, h: [rr, rr, (L + e0 + e1) / 2], axes: [A, B, t], cuts, mat, src: `${f.src}: ${what}`, tag: `${f.tag}:${tag}`, collide: K.collide, texel: 1 / 16 });
  };
  /** a straight end fitted to the pipe it branches from: cut in strips along that pipe's facets, each strip on its facet's plane */
  const fitted = (p: V3, q: V3, m1: V3 | null, tee: Tee) => {   // from the other pipe's axis at p to q
    const t = unit(sub(q, p)), L = len(sub(q, p)), B = cross(t, A), v = unit(cross(tee.t, t)), TB = cross(tee.t, tee.A), rv = tee.R / Math.cos(Math.PI / G); if (ro > tee.R + 1e-6) throw new Error(`${f.tag} ${f.what}: thicker than the pipe it branches from`);
    for (let k = 0; k < G; k++) { const a = 2 * Math.PI * k / G, n = add([tee.A[0] * Math.cos(a), tee.A[1] * Math.cos(a), tee.A[2] * Math.cos(a)], TB, Math.sin(a)); if (dot(n, t) < 0.02) continue;
      const at = (b: number) => dot(add([tee.A[0] * Math.cos(b) * rv, tee.A[1] * Math.cos(b) * rv, tee.A[2] * Math.cos(b) * rv], TB, Math.sin(b) * rv), v), [v0, v1] = [at(a - Math.PI / G), at(a + Math.PI / G)].sort((x, y) => x - y), lo = Math.max(v0, -ro), hi = Math.min(v1, ro); if (hi - lo < 1e-4) continue;
      const cuts: Plane[] = [], c = add(p, t, L / 2), loc = (n: V3): V3 => [dot(n, A), dot(n, B), dot(n, t)], put = (n: V3, d: number) => { const l = loc(n); cuts.push([l[0], l[1], l[2], d - dot(n, c)]); };
      for (let j = 0; j < G; j++) { if (j % (G / 4) === 0) continue; const b = 2 * Math.PI * j / G; cuts.push([Math.cos(b), Math.sin(b), 0, ro]); }
      const neg = (n: V3): V3 => [-n[0], -n[1], -n[2]]; put(neg(n), -(dot(n, tee.p) + tee.R)); if (v0 > -ro) put(neg(v), -(dot(v, tee.p) + v0)); if (v1 < ro) put(v, dot(v, tee.p) + v1); if (m1) put(m1, dot(m1, q));
      const ex = m1 ? ro * Math.sqrt(Math.max(0, 1 - dot(m1, t) ** 2)) / Math.abs(dot(m1, t)) * 1.01 : 0; if (ex) { c[0] += t[0] * ex / 2; c[1] += t[1] * ex / 2; c[2] += t[2] * ex / 2; for (const q of cuts) if (Math.abs(q[2]) > 1e-9) q[3] -= q[2] * ex / 2; }
      w.solid({ c, h: [ro, ro, (L + ex) / 2], axes: [A, B, t], cuts, mat: f.mat, src: `${f.src}: ${f.what}, its branch from the main`, tag: `${f.tag}:pipe`, collide: K.collide, texel: 1 / 16 }); } };
  let start = f.pts[0], mStart: V3 | null = null;
  for (let k = 0; k + 1 < n; k++) {
    const R = f.rs && k + 2 < n ? Math.max(inch(OD[String(f.size)] * f.rs[k]), ro * 1.05) : R0, t = T[k], turn = k + 2 < n, cosT = turn ? dot(t, T[k + 1]) : 1, ang = Math.acos(Math.max(-1, Math.min(1, cosT))), cutBack = turn ? R * Math.tan(ang / 2) : 0, end = add(f.pts[k + 1], t, -cutBack);
    if (dot(sub(end, start), t) < -1e-6) throw new Error(`${f.tag} ${f.what}: no room for the elbow at point ${k + 1}`);
    // the elbow's facets: points on the arc's mitres, tangent lines between them
    const segs = turn ? Math.max(1, Math.round(ang / PIECE)) : 0, pl: { p: V3; m: V3 }[] = [];
    let round: Solid['smooth'];
    if (turn) { const s = Math.sin(ang), nrm = unit(add(T[k + 1], t, -cosT)), C = add(end, nrm, R), da = ang / segs, rv = R / Math.cos(da / 2); void s; round = elbowNormal(C, nrm, t, R, ang, segs); for (let j = 0; j < segs; j++) { const a = da * (j + 0.5); pl.push({ p: add(add(C, nrm, -rv * Math.cos(a)), t, rv * Math.sin(a)), m: unit(add([t[0] * Math.cos(a), t[1] * Math.cos(a), t[2] * Math.cos(a)], nrm, Math.sin(a))) }); } }
    const first = turn ? pl[0] : { p: f.pts[k + 1], m: null as V3 | null };
    // the straight, broken at its valves and flanges
    const base = f.pts[k], full = len(sub(f.pts[k + 1], base)); let p = start, m0 = mStart;
    const things = [...(f.valves ?? []).filter(v => v.leg === k).map(v => ({ at: v.at < 0 ? full + v.at : v.at, half: inch(GATE.face(f.size) / 2), v: v as ValveDef | null, y: false as Fit | false, dir: undefined as V3 | undefined })), ...(f.flanges ?? []).filter(q => q[0] === k).map(q => ({ at: q[1] < 0 ? full + q[1] : q[1], half: inch(1.25), v: null as ValveDef | null, y: false as Fit | false, dir: undefined as V3 | undefined })), ...(f.fits ?? []).filter(q => q[0] === k).map(q => ({ at: q[1] < 0 ? full + q[1] : q[1], half: q[2] === 'strainer' ? strainerHalf(f) : inch(q[2] === 'trap' ? 5 : GATE.face(f.size) * 0.62), v: null as ValveDef | null, y: q[2] as Fit | false, dir: q[3] }))].sort((a, b) => a.at - b.at);
    // its markers: a coloured band with its service and the way it flows, about each 45'-0" of a level length (ASSUMED)
    if (f.mark && !f.nomark?.includes(k) && Math.abs(t[1]) < 1e-4 && full > 6) { const half = markSize(ro, f.mark.text).half, tees = f.mark.tees.map(p => dot(sub(p, base), t)).filter((s, n) => Math.abs(len(sub(sub(f.mark!.tees[n], base), t.map(v => v * s) as V3))) < 0.05), m = Math.max(1, Math.round(full / 45)), holes = throughWalls(w, base, t, full, ro); for (let j = 0; j < m; j++) for (const o of [0, 1, -1, 2, -2, 3, -3, 4.5, -4.5, 6, -6]) { const at = full * (j + 0.5) / m + o + 1.2; if (at - half < Math.max(1.2 + (f.tee?.[0]?.R ?? 0), dot(sub(start, base), t) + 0.3) || at + half > Math.min(full - 1.2 - (f.tee?.[1]?.R ?? 0), dot(sub(end, base), t) - 0.3) || things.some(q => Math.abs(q.at - at) < q.half + half + 0.3) || tees.some(q => Math.abs(q - at) < half + ro * 1.3 + 0.2) || holes.some(q => q[0] < at + half + 0.2 && q[1] > at - half - 0.2)) continue; things.push({ at, half, v: null, y: 'mark', dir: undefined }); break; } things.sort((a, b) => a.at - b.at); }
    for (const q of things) { const e = add(base, t, q.at - q.half); run(p, e, m0, null, f.what); m0 = null; p = add(base, t, q.at + q.half); if (q.v) gate(w, f, q.v, add(base, t, q.at), t); else if (q.y === 'mark') { const M = f.mark!, rb = ro + inch(0.045), c = add(base, t, q.at); const ring = markSize(rb, M.text).ring, go = Math.sign(M.flow), cut = add(c, t, go * (q.half - ring)); piece(add(c, t, -go * q.half), cut, null, null, `its marker: ${M.text}`, 'mark', rb, M.band); piece(cut, add(c, t, go * q.half), null, null, 'its marker, the band of its arrows', 'mark', rb, M.strip); marker(w, f, c, t, rb, M, A); } else if (q.y) (q.y === 'strainer' ? strainer : q.y === 'trap' ? trap : control)(w, f, add(base, t, q.at), t, q.half, q.y, q.dir); else { const fr = inch(GATE.flange(f.size) / 2) + 0; for (const s of [-1, 0]) piece(add(base, t, q.at + s * q.half), add(base, t, q.at + (s + 1) * q.half), null, null, 'a flange', 'flange', Math.max(fr, ro * 1.02), 'steel');  for (const s of [-1, 1] as const) nuts(add(base, t, q.at + s * q.half), t, s, Math.max(fr, ro * 1.02)); } }
    if (!turn && f.tee?.[1]) { const e = f.tee[1]; const M = add(p, t, dot(sub(e.p, p), t) - clear(e, t)); run(p, M, m0, null, f.what); fittedBack(M, first.p, e); } else if (!turn && f.end === 'spill') {   // (v2.18.1: its open mouth: six inches of its wall, then the dark)
      const tip = add(first.p, t, -Math.min(0.5, dot(sub(first.p, p), t) / 2)), Bt = cross(t, A), wall = inch(size6(f.size)), g = Math.PI / G; run(p, tip, m0, null, f.what); if (f.safety) { w.vents.push({ unit: f.safety[0], at: add(first.p, t, 0.05), out: t, side: A, half: [ro * 0.6, ro * 0.6], v: 24 }); w.sounders.push({ kind: 'blow', of: f.safety[0], at: add(first.p, t, 0.3) }); }
      for (let j = 0; j < G; j++) { const a = 2 * Math.PI * j / G, q = (r: number, e: number): P2 => [r / Math.cos(g) * Math.cos(a + e), r / Math.cos(g) * Math.sin(a + e)]; K.prism(tip, A, Bt, t, [q(ro - wall, -g), q(ro, -g), q(ro, g), q(ro - wall, g)], 0, len(sub(first.p, tip)), f.mat, `${f.what}, its open end`, 'pipe').smooth = barrelNormal(tip, t); }
    } else run(p, first.p, m0, first.m, f.what);
    if (!turn && f.end === 'floor') foot(f.pts[k + 1], t); if (!k && f.begin === 'floor') foot(f.pts[0], [-t[0], -t[1], -t[2]]);
    if (!turn && f.end && f.end !== 'spill' && f.end !== 'floor') { const e = f.pts[k + 1], fr = Math.max(inch(GATE.flange(f.size) / 2), ro * 1.02); if (f.end === 'blind') capped(e, t, fr); else { piece(e, add(e, t, inch(1.1)), null, null, 'a flange', 'flange', fr, 'steel'); nuts(e, t, -1, fr); } }
    if (!k && f.begin && f.begin !== 'floor') { const e = f.pts[0], fr = Math.max(inch(GATE.flange(f.size) / 2), ro * 1.02); capped(e, [-t[0], -t[1], -t[2]], fr); }
    for (let j = 0; j + 1 < pl.length; j++) { const d = unit(sub(pl[j + 1].p, pl[j].p)); turnFrame(d); piece(pl[j].p, pl[j + 1].p, pl[j].m, pl[j + 1].m, `${f.what}, an elbow`, 'elbow').smooth = round; }
    if (turn) { turnFrame(T[k + 1]); start = pl[pl.length - 1].p; mStart = pl[pl.length - 1].m; }
    for (const [n, at] of f.posts ?? []) if (n === k) hangLater(w, { src: f.src, tag: f.tag, p: add(base, t, at), d: t, side: unit(cross([0, 1, 0], t)), a: 0, b: 0, from: -1, to: 1, pipe: ro, only: 'post' });
    if (f.clip && Math.abs(t[1]) > 0.9 && full > 3) { const m = Math.max(1, Math.round(full / 8)); for (let j = 0; j < m; j++) { const at = full * (j + 0.5) / m; hangLater(w, { src: f.src, tag: f.tag, p: add(base, t, at), d: t, side: [1, 0, 0], a: 0, b: 0, from: 0.3 - at, to: full - at - 0.3, pipe: ro, clip: 'only' }); } }
    if (f.mat !== 'conduit_paint' && f.size >= 1 && Math.abs(t[1]) > 0.999) shaftRiser(w, base, t, full, ro, ro, { src: f.src, tag: f.tag, d: [0, 1, 0], side: [1, 0, 0], a: 0, b: 0, pipe: ro }, f.tee?.[0] && len(sub(base, f.pts[0])) < 3 ? f.pts[0][1] : f.tee?.[1] && len(sub(add(base, t, full), f.pts[n - 1])) < 3 ? f.pts[n - 1][1] : undefined);
    if (f.hang && Math.abs(t[1]) < 0.2 && full > (f.clip ? 2 : 4)) { const mg = ro < 0.06 ? 0.42 : 0.2 /* (clear of a small conduit's bend) */, m = Math.max(1, Math.round(full / f.hang)); for (let j = 0; j < m; j++) { const at = full * (j + 0.5) / m; if (things.some(q => Math.abs(q.at - at) < q.half + 0.4)) continue; hangLater(w, { src: f.src, tag: f.tag, p: add(base, t, at), d: t, side: unit(cross([0, 1, 0], t)), a: 0, b: 0, from: mg - at, to: full - at - mg, pipe: ro, only: f.posts ? 'hung' : undefined, clip: f.clip ? 'hang' : undefined, skip: things.map((v): [number, number] => [v.at - v.half - 0.15 - at, v.at + v.half + 0.15 - at]) }); } }
  }
  /** v2.19.13 (the user: "the end plates are bolted to the floor where the pipe reaches them"; M-A-5 rev 5 S5-9 draws the plate hatched on the floor): a riser's foot at `c`, its plate 1" thick lying on the floor, an anchor bolt in each corner (its size ASSUMED) */
  function foot(c: V3, t: V3) {   // (the user, v2.19.13: "round like before", "end plate should be bolted to the floor": the round flange and end plate, 2.4" together, down on the floor, its ring of bolts going into it; so wide that they stand clear of the covering)
    const hb = inch(0.3 + f.size * 0.012), fr = Math.max(inch(GATE.flange(f.size) / 2), ro + hb * 3.2), W = 'its round end plate, bolted to the floor';
    piece(c, add(c, t, inch(1.1)), null, null, 'a flange', 'flange', fr, 'steel'); piece(add(c, t, inch(1.1)), add(c, t, inch(2.4)), null, null, W, 'flange', fr, 'steel'); nuts(c, t, -1, fr);
  }
  /** v2.21.10 (the user: "pipe caps and flanges in proportion to their pipe"): a shut end at `e`, `t` the way out: over 2" a flange and a blind one, each as thick as the standard has them for that size (B16.5, class 150), a gasket between them; a small pipe has a threaded cap */
  function capped(e: V3, t: V3, fr: number) {
    if (f.size <= 2) { const o = inch(OD[String(f.size)] / 2), l = inch(0.55 + f.size * 0.42), rc = o + inch(0.12 + f.size * 0.045); piece(e, add(e, t, l * 0.8), null, null, 'a threaded cap', 'flange', rc, 'steel'); piece(add(e, t, l * 0.8), add(e, t, l), null, null, 'a threaded cap, its crown', 'flange', rc * 0.8, 'steel'); return; }
    const T0 = inch(FLANGE_T(f.size)), g = inch(0.09), b = add(e, t, T0 + g); piece(e, add(e, t, T0), null, null, 'a flange', 'flange', fr, 'steel'); piece(add(e, t, T0), b, null, null, 'the gasket of a blind flange', 'flange', fr * 0.86, 'black_paint'); piece(b, add(b, t, T0), null, null, 'a blind flange', 'flange', fr, 'steel'); nuts(e, t, -1, fr); nuts(add(b, t, T0), t, 1, fr, true);
  }
  /** v2.18.4: the nuts on a flange's face at `c`, the way `s` along `t`, where the pipe and its covering leave room for them */
  function nuts(c: V3, t: V3, s: 1 | -1, fr: number, shut = false) {
    const hb = inch(0.3 + f.size * 0.012), bc = fr - hb * 1.35, room = bc - hb - (shut ? 0 : ro); if (f.size < 1.5 || room < 0.002) return; const nb = f.size < 4 ? 4 : f.size < 10 ? 8 : f.size < 16 ? 12 : f.size < 24 ? 16 : 20, B2 = cross(t, A);
    { const m = add(c, t, s * hb * 0.55), h = [0, 1, 2].map(k => Math.abs(t[k]) * hb * 0.56 + fr * Math.sqrt(Math.max(0, 1 - t[k] * t[k])) - 1e-3); let L = CASINGS.get(w); if (!L) CASINGS.set(w, (L = { n: 0, L: [] })); for (; L.n < w.solids.length; L.n++) { const q = w.solids[L.n]; if (q.faces && /^mech:ahu:/.test(q.tag)) L.L.push(solidAABB(q)); } if (L.L.some(b => [0, 1, 2].every(k => b.min[k] < m[k] + h[k] && b.max[k] > m[k] - h[k]))) return; }   // (no room before a casing's sheet)
    for (let k = 0; k < nb; k++) { const u = 2 * Math.PI * (k + 0.5) / nb, p = add(add(c, A, bc * Math.cos(u)), B2, bc * Math.sin(u)); K.prism(p, [...A] as V3, [...B2] as V3, t, Array.from({ length: 6 }, (_, j): P2 => [hb * Math.cos(j * Math.PI / 3), hb * Math.sin(j * Math.PI / 3)]), s > 0 ? 0 : -hb * 1.1, s > 0 ? hb * 1.1 : 0, 'steel', 'a nut of a flange', 'bolt'); }
  }
  /** a straight stretch; where it goes through a wall, a slab or a casing's sheet it goes on through an opening of its own (gen/openings.ts), a steel sleeve round it: 1 1/2" over a floor, a little out
   *  of a wall's faces (ASSUMED).  A trench's cover plate is lifted aside in one piece: there it ends at the plate's faces, as before */
  function bare(p: V3, q: V3, m0: V3 | null, m1: V3 | null, what: string) {
    const t = unit(sub(q, p)), L = len(sub(q, p)), pl = inch(0.32); let at = p, m = m0;
    for (const [a, b, lid, cut] of throughWalls(w, p, t, L, ro)) {
      if (!lid) { sleeve(p, t, a, b, L, cut || !!f.close); continue; }
      const pr = ro + inch(0.8); if (a - pl > dot(sub(at, p), t) + 0.02) { piece(at, add(p, t, a - pl), m, null, what, 'pipe'); piece(add(p, t, a - pl), add(p, t, a), null, null, 'the plate at its sleeve', 'plate', pr, 'steel'); } m = null; if (b >= L - 0.02) return; piece(add(p, t, b), add(p, t, b + pl), null, null, 'the plate at its sleeve', 'plate', pr, 'steel'); at = add(p, t, b + pl); }
    piece(at, q, m, m1, what, 'pipe');
  }
  function sleeve(p: V3, t: V3, a: number, b: number, L: number, bareHole = false) {   // (through a slanting sheet: a hole alone)
    const k = [0, 1, 2].find(i => Math.abs(t[i]) > 0.5)! as 0 | 1 | 2, s = Math.sign(t[k]), N = ro < 0.06 ? 8 : ro < 0.2 ? 12 : 16, ri = ro * 1.0092 + inch(0.03), rh = ri + inch(ro < 0.06 ? 0.2 : 0.4), up = inch(1.5), rim = inch(0.3), ends = b >= L - 0.02;
    const y0 = p[k] + s * a, y1 = p[k] + s * (ends ? L : b), lo = Math.min(y0, y1), hi = Math.max(y0, y1), into = ends ? (s > 0 ? [0, inch(0.5)] : [inch(0.5), 0]) : [0, 0]; if (hi - lo < 1e-3) return;
    p = add(p, t, (a + b) / 2);   // (v2.20.8: where it goes through: a pitched main lies lower there)
    openLater(w, { k, c: p, from: lo - into[0], to: hi + into[1], round: { n: N, r: rh } }); if (bareHole) return;
    const U: V3 = [0, 0, 0], V: V3 = [0, 0, 0], K3: V3 = [0, 0, 0], [iu, iv] = [0, 1, 2].filter(i => i !== k); U[iu] = 1; V[iv] = 1; K3[k] = 1; const d = 2 * Math.PI / N, sheet = hi - lo < inch(1.2), pt = (r: number, j: number): P2 => [r / Math.cos(d / 2) * Math.cos(d * (j - 0.5)), r / Math.cos(d / 2) * Math.sin(d * (j - 0.5))], o = [...p] as V3; o[k] = 0;
    const over = ends ? 0 : Math.max(0, L - b), room = [s > 0 ? a : over, s > 0 ? over : a], out0 = Math.min(room[0], sheet ? inch(0.15) : rim), out1 = Math.min(room[1], sheet ? inch(0.15) : k === 1 ? up : rim), keep = K.collide; K.collide = false;
    for (let j = 0; j < N; j++) K.prism(o, U, V, K3, [pt(ri, j), pt(rh - 2e-3, j), pt(rh - 2e-3, j + 1), pt(ri, j + 1)], lo - out0, hi + out1, 'steel', 'the sleeve it goes through (ASSUMED)', 'sleeve'); K.collide = keep;
    // v2.20.14 (the user: "don't forget riser clamps for the pipes/ducts"): over each floor it rises through, on the sleeve
    if (k === 1 && f.mat !== 'conduit_paint' && !sheet && out1 > inch(1.4) && f.size >= 1 && !f.noclamp) { const c = [...p] as V3; c[1] = hi + out1; hangLater(w, { src: f.src, tag: f.tag, p: c, d: [0, 1, 0], side: [1, 0, 0], a: 0, b: 0, from: 0, to: over - out1, pipe: ro, riser: true }); }
  }
  function run(p: V3, q: V3, m0: V3 | null, m1: V3 | null, what: string) { const e = f.tee?.[0]; if (p === f.pts[0] && e) { const t = unit(sub(q, p)), l = clear(e, t); if (len(sub(q, p)) > l + 0.05) { const M = add(p, t, l); fitted(p, M, null, e); bare(M, q, null, m1, what); } else fitted(p, q, m1, e); } else bare(p, q, m0, m1, what); }
  /** how far from the main's axis a branch is clear of it all round (v2.21.4: at 45 degrees as thick a one lies along it farther) */
  function clear(e: Tee, t: V3) { const c = Math.abs(dot(e.t, t)); return Math.max(2 * e.R, (e.R / Math.cos(Math.PI / G) + ro * c) / Math.sqrt(1 - c * c)) + 0.02; }
  function fittedBack(p: V3, q: V3, e: Tee) { const A0 = A; fitted(q, p, null, e); A = A0; }
  function turnFrame(d: V3) { A = unit(add(A, d, -dot(A, d))); }
}
/** a clevis hanger: a strap round the pipe, a rod up to what is over it (ASSUMED) */
function clevis(K: Kit, p: V3, s: V3, t: V3, ro: number, top: number) {
  const g = inch(0.19), W = inch(0.75), e = inch(0.06), h = ro + inch(2.2), pt = (r: number, a: number): P2 => [r * Math.cos(a), r * Math.sin(a)], r0 = ro * 1.0295 + e /* (the strap's flats clear the pipe) */, WH = 'a clevis hanger (ASSUMED)';
  for (let k = 0; k < 8; k++) { const a = Math.PI + Math.PI * k / 8, b = a + Math.PI / 8; K.prism(p, s, [0, 1, 0], t, [pt(r0, a), pt(r0 + g, a), pt(r0 + g, b), pt(r0, b)], -W, W, 'galv_deck', WH, 'hanger'); }
  for (const q of [1, -1]) K.prism(p, s, [0, 1, 0], t, [[q * r0, 0], [q * (r0 + g), 0], [q * (r0 + g), h], [q * r0, h]], -W, W, 'galv_deck', WH, 'hanger'); K.prism(p, s, [0, 1, 0], t, [[-r0 - g, h], [r0 + g, h], [r0 + g, h + g], [-r0 - g, h + g]], -W, W, 'galv_deck', WH, 'hanger');
  K.turn([p[0], 0, p[2]], 'y', [[p[1] + h + g, inch(0.25)], [top, inch(0.25)]], 'galv_deck', `${WH}, its rod`, 'hanger');
  // (the pipe rests in the strap: a saddle fills the gap)
  const sw = Math.min(inch(1.2), (r0 - ro * 1.0092) * 3.5);
  K.prism(p, s, [0, 1, 0], t, [[-sw, -r0 + sw * 0.2 + inch(0.01)], [0, -r0 + inch(0.01)], [sw, -r0 + sw * 0.2 + inch(0.01)], [sw, -ro * 1.0092 - 0.001], [-sw, -ro * 1.0092 - 0.001]], -W, W, 'galv_deck', `${WH}, its saddle`, 'hanger');
}
/** v2.21.10 (the user's photograph of the chilled water plant, fig52: "pipe labels as the real ones"): white letters on a dark strip along the pipe; downstream of it a dark band round the pipe with white arrows side by side.
 *  The letters' height: they stand on one flat of the pipe (the photograph's are a sixth of its thickness) */
const markH = (ro: number) => Math.min(inch(2.4), ro * 0.263 * 0.76);
const markSize = (ro: number, text: string) => { const h = markH(ro), strip = textWidth(text) * h + h * 1.3, ring = Math.max(ro * 0.44, inch(1.1)); return { strip, ring, half: (strip + ring) / 2 + Math.max(h, ring * 0.45) }; };
function marker(w: World, f: PipeDef, c: V3, t: V3, r: number, M: NonNullable<PipeDef['mark']>, A: V3) {
  const h = markH(r), S = markSize(r, M.text), side = unit(cross([0, 1, 0], t)), go = Math.sign(M.flow), at = add(c, t, -go * (S.half - S.strip / 2)), skin = inch(0.07);
  const F = Math.PI / 12; for (const s of [1, -1]) { const p0 = Math.atan2(A[1], dot(A, side) * s), a = p0 + F * Math.round((-Math.PI / 6 - p0) / F), n: V3 = [side[0] * s * Math.cos(a), Math.sin(a), side[2] * s * Math.cos(a)], up: V3 = [-side[0] * s * Math.sin(a), Math.cos(a), -side[2] * s * Math.sin(a)], z = cross(up, n), K = new Kit(w, { o: add(at, n, r + skin), z, y: up, d: n } /* (v2.19.0: d outward: painted words keep the face on d's side; till then they looked into the pipe) */, f.src, `${f.tag}:mark`), e = r * 0.1285;
    painted(K, K.prism([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [[-S.strip / 2, -e], [S.strip / 2, -e], [S.strip / 2, e], [-S.strip / 2, e]], -skin, 0, M.strip, 'its marker, a strip', 'text')); letter(new Kit(w, { ...K.f, o: add(at, n, r + 2 * skin) }, K.src, K.tag), M.text, 0, -h * 0.36, h, skin, M.ink, 'its marker', 'text', false, false, true); }
  // the ring of arrows, one on each flat of the pipe, the way it flows
  const m = add(c, t, go * (S.half - S.ring / 2)), z: V3 = [t[0] * go, t[1] * go, t[2] * go], B = cross(t, A), l = S.ring * 0.38, v = r * 0.263 * 0.36;
  for (let k = 0; k < 24; k++) { const a = 2 * Math.PI * k / 24, n = add([A[0] * Math.cos(a), A[1] * Math.cos(a), A[2] * Math.cos(a)], B, Math.sin(a)), K = new Kit(w, { o: add(m, n, r + skin), z, y: cross(n, z), d: n }, f.src, `${f.tag}:mark`);
    for (const p of [[[-l, -v * 0.5], [l * 0.05, -v * 0.5], [l * 0.05, v * 0.5], [-l, v * 0.5]], [[l * 0.05, -v], [l, 0], [l * 0.05, v]]] as P2[][]) painted(K, K.prism([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], p, -skin, 0, M.ink, 'its marker, an arrow', 'text')); }
}
/** a painted line's valves are painted with it (2WTC-M1, -M3); on a white or bare line they are black iron (2WTC-M7) */
const bodyOf = (m: string) => /^(chw_green|steam_red|fsp_red)$/.test(m) ? m : 'valve_iron';
/** the handwheels: yellow on the chilled water (2MVC-008X, 2WTC-M9), else red (2WTC-M3) */
const wheelOf = (m: string) => m === 'chw_green' ? 'safety_yellow' : 'valve_wheel';
/** a Y strainer: the body between its flanges, the basket's leg down at 45 degrees with its blow-off */
/** half a Y strainer's length: its leg leaves at 45 degrees and must clear the covering (4": 14" over all, 10": 28", about as they were made) */
const strainerHalf = (f: PipeDef) => inch(Math.max(OD[String(f.size)] / 2 + (f.ins ?? 0), GATE.flange(f.size) / 2) + 1.2 * (OD[String(f.size)] / 2 + 0.4) + 1.75);
function strainer(w: World, f: PipeDef, c: V3, t: V3, half: number, _kind?: Fit, dir?: V3) {
  const S = f.size, dn: V3 = dir ?? (Math.abs(t[1]) > 0.7 ? [1, 0, 0] : [0, -1, 0]), y = unit(add(dn, t, -dot(dn, t))), K = new Kit(w, { o: c, z: t, y, d: cross(t, y) }, `${f.src}: Y strainer, ${S}"`, `${f.tag}:strainer`), F = 2 * half, fr = inch(GATE.flange(S) / 2), br = inch(OD[String(S)] / 2 + 0.4), ft = inch(0.4 + S * 0.045), M = bodyOf(f.mat); K.collide = S >= 2;
  K.turn(O, 'z', [[-F / 2, fr], [-F / 2 + ft, fr]], M, 'its flange', 'flange'); K.turn(O, 'z', [[F / 2 - ft, fr], [F / 2, fr]], M, 'its flange', 'flange'); K.turn(O, 'z', [[-F / 2 + ft, br], [F / 2 - ft, br]], M, 'its body', 'body');
  // v2.19.13 (the user, of one on a riser: "not sure what this is supposed to be"): the leg grows out of the body: strips along it, each cut to the body's flat it stands on (48 of them, 24 on a thin one: Kit.turn's); its
  // clamped cover with four bolts, the blow-off's nipple and its cock (before, the leg's root stood across the way and the leg hung in the air)
  const q2 = Math.SQRT1_2, d = unit(add(y, t, 1)), s = cross(t, y), n = cross(s, d), Y = new Kit(w, { o: c, z: d, y: n, d: s }, K.src, K.tag), rl = br * 0.85, NB = br > 0.2 ? 48 : 24, a0 = 2 * Math.PI / NB, rc = rl * 1.32, l1 = Math.max((br + rl * q2) / q2 + br * 0.4, Math.max(fr, inch(OD[String(S)] / 2 + (f.ins ?? 0))) / q2 + rc / Math.cos(Math.PI / 24) + inch(0.12)) /* (its flange clear of the body's and of the covering) */, W2 = "its basket's leg"; Y.collide = K.collide;
  // (in the kit of the leg: along it l, across it h (n) and u (s); the body's flat k looks to cos a along y, sin a along s; y = (l + h) / sqrt 2 up to n's sign)
  const ny = dot(n, y), e = Math.PI / 12, rk = rl / Math.cos(e / 2), rb = br / Math.cos(a0 / 2);   // (the leg's own outline: 24 sides)
  const out = (u: number) => { const a = Math.min(5, Math.floor((Math.abs(Math.asin(Math.max(-1, Math.min(1, u / rk)))) + e / 2) / e)) * e; return (rl - Math.abs(u) * Math.sin(a)) / Math.cos(a); };
  const us = new Set<number>(), put = (v: number) => { us.add(+v.toFixed(6)); us.add(-(+v.toFixed(6))); }; put(rl); for (let k = 1; k < NB / 4; k++) { const v = rb * Math.sin((k - 0.5) * a0); if (v < rl - br * 0.04) put(v); } const have = [...us]; for (let k = 1; k <= 5; k++) { const v = rk * Math.sin((k - 0.5) * e); if (!have.some(u => Math.abs(u - v) < br * 0.05)) put(v); }   // (no slivers)
  const U = [...us].sort((a, b) => a - b); for (let k = 0; k + 1 < U.length; k++) { const [p, q] = [U[k], U[k + 1]]; if (q - p < 1e-4) continue; const mid = (p + q) / 2, a = Math.round(Math.asin(Math.max(-1, Math.min(1, mid / rb))) / a0) * a0;
    // (kept: cos a * y + sin a * u >= br, y = l * q2 + h * ny)
    Y.prism(O, [0, 1, 0], [0, 0, 1], [1, 0, 0], [[-out(p), p], [out(p), p], [out(q), q], [-out(q), q]], 0, l1, M, W2, 'body', [[-Math.cos(a) * ny, -Math.sin(a), -Math.cos(a) * q2, -br]]); }
  Y.turn(O, 'z', [[l1, rc], [l1 + ft, rc]], M, "its leg's flange", 'body'); Y.turn(O, 'z', [[l1 + ft, rc], [l1 + 2 * ft, rc]], M, 'its cover, the screen is drawn out behind it', 'body');
  for (let k = 0; k < 4; k++) { const a = Math.PI * (k + 0.5) / 2, h = rl * 1.13 * Math.cos(a), u = rl * 1.13 * Math.sin(a), b = Math.min(inch(0.42), br * 0.14); Y.turn([0, h, u], 'z', [[l1 + 2 * ft, b], [l1 + 2 * ft + b * 1.4, b]], 'steel', "a nut of its cover", 'body'); }
  const l2 = l1 + 2 * ft, rn = Math.min(inch(0.5), br * 0.3); Y.turn(O, 'z', [[l2, rn], [l2 + rn * 3.2, rn]], 'steel', 'its blow-off nipple', 'body'); Y.turn(O, 'z', [[l2 + rn * 3.2, rn * 1.45], [l2 + rn * 6.4, rn * 1.45]], 'brass', 'its blow-off cock', 'body'); Y.box(l2 + rn * 4.3, rn * 1.45, -rn * 0.45, l2 + rn * 5.3, rn * 2.1, rn * 0.45, 'brass', "its cock's stem", 'body'); Y.box(l2 + rn * 2.2, rn * 2.1, -rn * 0.35, l2 + rn * 7.4, rn * 2.6, rn * 0.35, 'steel', "its cock's handle", 'body');
}
/** a control valve (diaphragm on top, its air line's nipple), a pressure reducing valve (a larger top and a hand wheel, S5-9's note) or a check valve: a globe body between two flanges */
function control(w: World, f: PipeDef, c: V3, t: V3, half: number, kind: Fit, dir?: V3) {
  const S = f.size, u: V3 = dir ? dir : Math.abs(t[1]) > 0.7 ? unit(cross(t, Math.abs(t[1]) > 0.7 ? [0, 0, 1] : [0, 1, 0])) : [0, 1, 0], y = unit(add(u, t, -dot(u, t))), W = { strainer: '', trap: '', control: 'automatic control valve', prv: 'pressure reducing valve', check: 'check valve', safety: 'safety valve', mark: '' }[kind];
  const K = new Kit(w, { o: c, z: t, y, d: cross(t, y) }, `${f.src}: ${W}, ${S}"`, `${f.tag}:${kind}`), fr = inch(GATE.flange(S) / 2), br = inch(OD[String(S)] / 2 + 0.3), ft = inch(0.4 + S * 0.045), M = bodyOf(f.mat), b = Math.min(half - ft, br * 1.25), bg = Math.min(fr * 0.96, br * 1.32); K.collide = S >= 2;
  K.turn(O, 'z', [[-half, fr], [-half + ft, fr]], M, 'its flange', 'flange'); K.turn(O, 'z', [[half - ft, fr], [half, fr]], M, 'its flange', 'flange');
  { const z1 = half - ft, m = b * 0.62, k = [0, 0.18, 0.38, 0.6, 0.8, 1].map((u): [number, number] => [z1 + (m - z1) * u, br + (bg - br) * (0.5 - 0.5 * Math.cos(Math.PI * u))]); K.turn(O, 'z', [...k.map(([z, r]): [number, number] => [-z, r]), ...k.slice().reverse()], M, 'its body', 'body'); }
  const rb = Math.min(b * 0.62, bg * 0.7), y0 = bg + inch(0.1), y1 = y0 + inch(0.7 + S * 0.05); K.turn(O, 'y', [[y0, rb * 1.25], [y1, rb * 1.25]], M, 'its bonnet\'s flange', 'bonnet'); if (kind === 'check') return;
  if (kind === 'safety') { const sr = rb * 0.95, t0 = y1; K.turn(O, 'y', [[t0, sr], [t0 + inch(6), sr]], M, 'its spring\'s bonnet', 'bonnet'); K.turn(O, 'y', [[t0 + inch(6), sr], [t0 + inch(7.5), sr * 0.55]], M, 'its cap', 'bonnet'); const yl = t0 + inch(8.6), pv = -sr * 0.3, p = K.at(0, yl, pv);
    // (v2.19.13, the user: "safety valve is missing external control?": it was built, but far outside the building.  Its cap over the bonnet, the two ears that hold its pin, the lever over the spindle's nut and its hand grip)
    for (const s of [-1, 1]) K.box(s * inch(0.42), t0 + inch(7.5), pv - inch(0.3), s * inch(0.62), yl + inch(0.4), pv + inch(0.3), 'equip_dark', "an ear of its test lever's pin", 'bonnet');
    for (const [a, b, r] of [[-0.42, 0.42, 0.16], [0.62, 0.78, 0.24], [-0.78, -0.62, 0.24]]) K.turn([0, yl, pv], 'z', [[inch(a), inch(r)], [inch(b), inch(r)]], 'steel', "its test lever's pin", 'bonnet'); K.turn(O, 'y', [[t0 + inch(7.5), inch(0.32)], [yl - inch(0.32), inch(0.32)]], 'brass', "the nut of its spindle, which the lever lifts", 'bonnet');
    // (the lever's own zero is on its pin: what turns is built about it)
    const wb = new World('wheel'), Lk = f.safety ? new Kit(wb, { ...K.f, o: sub(K.f.o, p) }, `${f.src}: ${W}, ${S}"`, `${f.tag}:${kind}`) : K, LV = 'its test lever', end = sr + inch(6.5); Lk.collide = K.collide;
    Lk.box(-inch(0.36), yl - inch(0.3), pv + inch(0.2), inch(0.36), yl + inch(0.3), end - inch(2.6), 'steel', LV, 'bonnet'); Lk.box(-inch(0.55), yl - inch(0.42), end - inch(2.6), inch(0.55), yl + inch(0.42), end, 'fa_red', `${LV}: its grip`, 'bonnet');
    // (v2.19.6, the user's 31, 68: the lever lifts, the valve blows: what comes out at the pipe's open end is b6_pipes' business)
    if (f.safety) { const m = mover(w, wb, () => ({ p, yaw: 0 })); w.doors.push({ leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: 1, open: 0, target: 0, label: f.safety[1], locked: '', reach: 0.5, movers: [m], parts: m.parts, valve: { axis: t, turns: -0.09 }, plant: { id: f.safety[0], kind: 'valve', system: 'LPS', normal: false } }); } return; }
  const y2 = y1 + inch(2 + S * 0.45), y3 = y2 + inch(1.6 + S * 0.35), st = inch(0.35 + S * 0.02), rd = inch((kind === 'prv' ? 5.2 : 3.45) + S * 0.55); K.turn(O, 'y', [[y1, st], [y2, st]], 'steel', 'its stem', 'stem');
  for (const s of [-1, 1]) K.box(-inch(0.5), y1, s * rb * 0.95 - inch(0.3), inch(0.5), y2, s * rb * 0.95 + inch(0.3), M, 'its yoke', 'yoke');
  { const ym = (y2 + y3) / 2, hh = y3 - ym, tr = Math.min(inch(0.16), hh * 0.2), dome = [0, 25, 45, 62, 74].map((u): [number, number] => [tr + (hh - tr) * Math.sin(u * Math.PI / 180) / Math.sin(74 * Math.PI / 180), rd * 0.86 * Math.cos(u * Math.PI / 180 * 0.86)]); for (const g of [-1, 1]) K.turn(O, 'y', dome.map(([h, r]): [number, number] => [ym + g * h, r]), 'equip_paint', 'its diaphragm\'s case', 'top'); K.turn(O, 'y', [[ym - tr, rd], [ym + tr, rd]], 'equip_paint', 'its diaphragm\'s case, the rim', 'top');
    for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4, q = rd * 0.93, b = Math.min(inch(0.2), rd * 0.055); for (const g of [-1, 1]) K.turn([q * Math.sin(a), 0, q * Math.cos(a)], 'y', [[ym + g * tr, b], [ym + g * (tr + inch(0.2)), b]], 'steel', 'a bolt of its rim', 'bolt'); } } K.turn(O, 'y', [[y3, inch(0.4)], [y3 + inch(1.5), inch(0.4)]], 'brass', 'its connection', 'top');
  if (kind === 'prv') { K.turn(O, 'y', [[y3 + inch(1.5), inch(3)], [y3 + inch(2.1), inch(3)]], wheelOf(f.mat), 'its hand wheel (S5-9: "furnish and install one hand-wheel operator for each reducing valve")', 'wheel'); }
}
/** a float and thermostatic trap: a cast box with a bolted cover and its test cock */
function trap(w: World, f: PipeDef, c: V3, t: V3, half: number, _kind?: Fit, _dir?: V3) {
  const y: V3 = Math.abs(t[1]) > 0.7 ? [1, 0, 0] : [0, 1, 0], K = new Kit(w, { o: c, z: t, y, d: cross(t, y) }, `${f.src}: float and thermostatic trap`, `${f.tag}:trap`), i = inch, M = bodyOf(f.mat); K.collide = true;
  K.box(-half, -i(3), -i(3), half - i(1.2), i(4), i(3), M, 'its body', 'body'); K.box(half - i(1.2), -i(3.4), -i(3.4), half, i(4.4), i(3.4), M, 'its cover', 'body'); for (const a of [-1, 1]) for (const b of [-2.8, 0.5, 3.8]) K.turn([half, i(b), a * i(2.9)], 'z', [[0, i(0.3)], [i(0.35), i(0.3)]], 'steel', 'a bolt of its cover', 'bolt');
  K.turn([-half * 0.3, 0, 0], 'y', [[i(4), i(0.3)], [i(5.4), i(0.3)]], 'brass', 'its test valve (M-A-156, note 8)', 'body');
}
/** a gate valve at c on a pipe running along t: two flanges, the body, the bonnet, the yoke, the stem and a handwheel that turns */
function gate(w: World, f: PipeDef, v: ValveDef, c: V3, t: V3) {
  const S = f.size, up = unit(add(v.up, t, -dot(v.up, t))), s = cross(up, t), F = inch(GATE.face(S)), fr = inch(GATE.flange(S) / 2), br = inch(OD[String(S)] / 2 + Math.max(0.5, S * 0.04)), H = inch(v.high ?? GATE.high(S)), wr = inch(GATE.wheel(S) / 2), ft = inch(0.4 + S * 0.045), M = bodyOf(f.mat), name = `gate valve, ${S}": ${v.label}`;
  const K = new Kit(w, { o: c, z: t, y: up, d: s }, `${f.src}: ${name}`, `${f.tag}:valve`); K.collide = S >= 2;
  K.turn(O, 'z', [[-F / 2, fr], [-F / 2 + ft, fr]], M, 'its flange', 'flange'); K.turn(O, 'z', [[F / 2 - ft, fr], [F / 2, fr]], M, 'its flange', 'flange');
  if (S >= 2) { const nb = S < 4 ? 4 : S < 10 ? 8 : S < 16 ? 12 : S < 24 ? 16 : 20, bc = fr - inch(0.75 + S * 0.01), hb = inch(0.32 + S * 0.012); for (const g of [-1, 1]) for (let k = 0; k < nb; k++) { const a = 2 * Math.PI * (k + 0.5) / nb; K.turn([g * (F / 2 - ft), bc * Math.cos(a), bc * Math.sin(a)], 'z', [[0, hb], [-g * hb * 1.1, hb]], 'steel', 'a flange bolt', 'bolt'); } }
  const hw = F / 2 - ft, bw = Math.min(hw - (S >= 2 ? inch(0.42 + S * 0.016) : 0), br * 0.62), yB = br + inch(1.2 + S * 0.12), bonnet = yB + inch(0.5 + S * 0.05), yoke = H - inch(1.5 + S * 0.03);   // body, bonnet flange, bonnet, yoke's top
  // the body: the run through it in halves clear of the neck, the neck a turned piece about the stem
  K.turn(O, 'z', [[-hw, br], [-bw, br]], M, 'its body', 'body'); K.turn(O, 'z', [[bw, br], [hw, br]], M, 'its body', 'body');
  // (v2.18.4: round under the pipe, straight up into the neck; the bonnet's flange an oval with its bolts)
  { const U: P2[] = []; for (let k = 0; k <= 12; k++) { const a = Math.PI * k / 12; U.push([-br * Math.cos(a), -br * Math.sin(a)]); } const cr = Math.min(br * 0.3, bw * 0.6); U.push([br, yB - cr], [br - cr * 0.3, yB - cr * 0.3], [br - cr, yB], [-br + cr, yB], [-br + cr * 0.3, yB - cr * 0.3], [-br, yB - cr]); K.prism(O, [0, 0, 1], [0, 1, 0], [1, 0, 0], U, -bw, bw, M, 'its body, the gate\'s seat', 'body').smooth = (B => (P: V3, N: V3) => dot(sub(P, c), up) < 1e-4 ? B(P, N) : null)(barrelNormal(c, t));
    const fx = bw * 1.25, fd = br * 1.12, e = Math.min(fx, fd) * 0.95, V: P2[] = []; for (const [sx, sd, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let k = 0; k <= 4; k++) { const a = (a0 + k / 4) * Math.PI / 2; V.push([sx * (fx - e) + e * Math.cos(a), sd * (fd - e) + e * Math.sin(a)]); } K.prism(O, [1, 0, 0], [0, 0, 1], [0, 1, 0], V, yB, bonnet, M, 'its bonnet\'s flange', 'bonnet');
    if (S >= 2.5) { const hb = inch(0.24 + S * 0.01); for (const x of [-1, 1]) for (const d of [-1, 0, 1]) K.turn([d ? x * (fx - e + (e - hb * 1.6) * 0.5) : x * (fx - hb * 1.5), 0, d * (fd - e + (e - hb * 1.6) * 0.866)], 'y', [[bonnet, hb], [bonnet + hb * 1.1, hb]], 'steel', 'a bolt of its bonnet', 'bolt'); } }
  const rb = Math.min(bw * 1.05, br * 0.8, bw * 1.25 - (S >= 2.5 ? inch(0.24 + S * 0.01) * 2.6 : 0)), yb1 = bonnet + (yoke - bonnet) * 0.3; { const hh = yb1 - bonnet; K.turn([0, 0, 0], 'y', [[bonnet, rb], [bonnet + hh * 0.2, rb * 0.99], [bonnet + hh * 0.42, rb * 0.93], [bonnet + hh * 0.65, rb * 0.8], [bonnet + hh * 0.85, rb * 0.64], [yb1, rb * 0.55]], M, 'its bonnet', 'bonnet'); } K.turn(O, 'y', [[yb1, rb * 0.7], [yb1 + inch(0.5 + S * 0.03), rb * 0.7]], M, 'its packing gland', 'bonnet');
  const y2 = yb1 + inch(0.5 + S * 0.03), arm = rb * 0.55, ah = inch(0.25 + S * 0.03); for (const g of [1, -1]) K.box(-ah, y2, g * arm, ah, yoke, g * (arm + ah * 1.4), M, 'its yoke', 'yoke'); K.box(-ah * 1.5, yoke, -arm - ah * 1.4, ah * 1.5, yoke + inch(0.6 + S * 0.03), arm + ah * 1.4, M, 'its yoke', 'yoke');
  const y3 = yoke + inch(0.6 + S * 0.03), st = inch(0.3 + S * 0.028); K.turn(O, 'y', [[y2, st], [yoke, st]], 'steel', 'its stem', 'stem');
  const wb = new World('wheel'), Hk = new Kit(wb, { ...K.f, o: O }, K.src, K.tag), rim = Math.max(inch(0.35), wr * 0.075), hub = Math.max(st * 1.6, inch(0.5)), th = rim * 1.3; Hk.collide = S >= 2;
  Hk.turn(O, 'y', [[0, hub], [th * 1.5, hub]], wheelOf(f.mat), 'its handwheel, the hub', 'wheel'); Hk.turn(O, 'y', [[th * 1.5, st], [th * 1.5 + (v.open ? inch(S * 0.8) : inch(0.5)), st]], 'steel', 'its stem, risen as far as its gate', 'wheel');
  // (its rim round in section: 24 lengths of eight sides, mitred)
  { const n = 24, h = Math.PI / n, rm = wr - rim, oct = Array.from({ length: 8 }, (_, k): P2 => { const u = (k + 0.5) * Math.PI / 4, q = rim / Math.cos(Math.PI / 8); return [rm + q * Math.cos(u), th * 0.6 + q * Math.sin(u) * 0.9]; }), c = Math.cos(h), t = Math.tan(h);
    for (let k = 0; k < n; k++) { const a = 2 * Math.PI * k / n; Hk.prism(O, [Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)], oct, -wr * t * 1.02, wr * t * 1.02, wheelOf(f.mat), 'its handwheel, the rim', 'wheel', [[-t, 0, 1, 0], [-t, 0, -1, 0]]); } void c; }
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, d: V3 = [Math.cos(a), 0, Math.sin(a)], e: V3 = [-Math.sin(a), 0, Math.cos(a)]; Hk.prism(O, d, e, [0, 1, 0], [[hub * 1.0, -rim * 0.55], [(wr - 2 * rim) * 0.985, -rim * 0.55], [(wr - 2 * rim) * 0.985, rim * 0.55], [hub * 1.0, rim * 0.55]], th * 0.25, th * 0.95, wheelOf(f.mat), 'its handwheel, a spoke', 'wheel'); }
  const p = add(c, up, y3), m = mover(w, wb, () => ({ p, yaw: 0 })), on = v.open ? 1 : 0;
  // (the rim shaded round, the long way and the short: away from the nearest point of the circle in its middle)
  { const C = add(p, up, th * 0.6), rm = wr - rim, U = add([0, 0, 0], up, 1); for (const q of m.parts) if (/the rim$/.test(q.s.src)) q.s.smooth = (P, N) => { const v = sub(P, C), y = dot(v, U), e = add(v, U, -y), r = len(e); if (r < 1e-6) return null; const n = unit(add([0, 1, 2].map(k => e[k] / r * (r - rm)) as V3, U, y / 0.81)); return dot(n, N) > 0.5 ? n : null; }; } w.doors.push({ leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: 1, open: on, target: on, label: v.label, locked: '', reach: wr, movers: [m], parts: m.parts, valve: { axis: up, turns: S < 2 ? 1.5 : 2 }, plant: { id: v.id, kind: 'valve', system: v.system, normal: v.open } });
}

// ---------------------------------------------------------------- a duct along its points
/** a point of a duct: x, y, z and the size from there on, where it changes (a across in plan, b high; on a riser a is across the way it came or goes); between two points of different size the whole leg is the taper */
export interface DuctDef {
  src: string; tag: string; what: string; pts: V3[]; /** [first point it holds from, a, b] */ size: [number, number, number][];
  /** the way a is measured on the first leg (default: level, across it) */ side?: V3;
  /** elbows: inside radius, feet; square: turning vanes; swell: points whose elbow itself takes the duct to the size held from there */ r?: number; square?: number[]; swell?: number[];
  start?: 'flex' | 'plain' | 'grille'; end?: 'plain' | 'grille' | 'cap'; /** v2.19.12: how wide its end grille's frame is (in), where the duct it stands on leaves no more */ rim?: number;
  /** registers: leg, how far along it, on which face (L, R seen the way it runs, B under it), wide, high (ft), label, how far off the middle of its length of sheet (where something stands before the middle), how much longer its neck is (through a wall right beside the duct: v2.21.10) */ regs?: [number, number, 'L' | 'R' | 'B', number, number, string, number?, number?][];
  /** volume dampers: leg, how far along */ vds?: [number, number][]; /** reheat coils in the duct: leg, how far along its middle is, its name */ coils?: [number, number, string][];
  /** v2.20.8: access doors in its underside, at a fire damper ("F.D. & A.D.", the dashed squares of M-A-9): leg, how far along */ access?: [number, number, ('L' | 'R')?][] /* (v2.21.3: or in its side, seen the way it runs, where it hangs to the floor) */; hang?: boolean; /** v2.20.9: no hanger here (over a door's leaf): leg, from, to */ nohang?: [number, number, number][]; mat?: string; /** legs without joints, where two ducts lie side by side */ plain?: number[]; /** no joints here, where another duct joins it: leg, from, to */ bare?: [number, number, number][]; /** legs that keep the way of the one before and shift aside over their length */ shift?: number[]; /** v2.19.3: as shift, but beside a leg that itself runs on a slant */ lean?: number[];
}
/** the way of each of a duct's legs */
export function ductWays(f: Pick<DuctDef, 'pts' | 'shift' | 'lean'>): V3[] {
  const T = f.pts.slice(1).map((q, k) => unit(sub(q, f.pts[k])));
  // (a shifted leg runs along the leg beside it where that one goes its way, or as both do when they are parallel, else along the axis it mostly follows)
  for (const k of f.shift ?? []) { const t = T[k], ax1 = (o?: V3) => !!o && Math.max(...o.map(Math.abs)) > 1 - 1e-9, near = [T[k - 1], T[k + 1]].find(o => ax1(o) && dot(o, t) > 0.5), j = [0, 1, 2].reduce((m, i) => Math.abs(t[i]) > Math.abs(t[m]) ? i : m, 0), ax: V3 = [0, 0, 0]; ax[j] = Math.sign(t[j]); T[k] = near ?? (T[k - 1] && T[k + 1] && dot(T[k - 1], T[k + 1]) > 0.9999 ? T[k - 1] : Math.abs(t[j]) > 0.6 ? ax : k ? T[k - 1] : T[k + 1]); }
  for (const k of f.lean ?? []) { const t = T[k], o = [T[k - 1], T[k + 1]].filter(q => q && dot(q, t) > 0.5).sort((a, b) => dot(b, t) - dot(a, t))[0]; if (o) T[k] = o; }
  return T;
}
/** its straight lengths with their width across and height, for what must stop at them or keep clear */
export function ductLegs(f: Pick<DuctDef, 'pts' | 'shift' | 'lean' | 'size' | 'side'>): { a: V3; b: V3; hw: number; hh: number }[] {
  const T = ductWays(f); let side: V3 = f.side ?? (Math.abs(T[0][1]) > 0.9 ? [1, 0, 0] : unit(cross([0, 1, 0], T[0])));
  return T.map((d, k) => { if (k) { const t = add(d, T[k - 1], -dot(d, T[k - 1])); if (len(t) > 0.02 && Math.abs(dot(unit(t), side)) > 0.5) side = unit(cross(cross(T[k - 1], side), d)); }
    const at = (n: number) => f.size.filter(q => q[0] <= n).pop()!, a = Math.max(at(k)[1], at(k + 1)[1]) / 2, b = Math.max(at(k)[2], at(k + 1)[2]) / 2, flat = Math.abs(side[1]) < 0.5; return { a: f.pts[k], b: f.pts[k + 1], hw: Math.abs(d[1]) > 0.7 ? Math.max(a, b) : flat ? a : b, hh: Math.abs(d[1]) > 0.7 ? Math.max(a, b) : flat ? b : a }; });
}
/** an outlet's or inlet's air (World.vents): its fan by the duct's name, its speed by the cfm noted on it, else 600 ft a minute */
function vent(w: World, tag: string, what: string, p: V3, d: V3, side: V3, a: number, b: number, way = 0) {
  const unit = /(?:ACS|ACR|VS|E)-S5-S?\d+[ABC]?/.exec(tag)?.[0]; if (!unit) return; const cfm = /([\d,]+) cfm/.exec(what), v = Math.min(30, cfm ? +cfm[1].replace(/,/g, '') / 60 / (a * b) : 10);
  w.vents.push({ unit, at: p, out: d, side, half: [a / 2, b / 2], v: (way || (/^(ACR|E)-/.test(unit) && !/outside air/.test(tag) ? -1 : 1)) * v });
}
/** a level duct through a wall that stands on a slant, square to it (the northwest corner's, at 45 degrees): its opening, and an angle round it on each face */
const BRACES = new WeakMap<World, Solid[]>();
/** the perimeter braces' plates by an opening: for each, whether a point lies in it */
function bracesBy(w: World, o: V3, k: 0 | 1 | 2, z: number, ou: number[], p: V3, n: number[]): ((c: V3) => boolean)[] {
  let B = BRACES.get(w); if (!B) BRACES.set(w, B = w.solids.filter(s => /^(brace|strut):/.test(s.tag) && !s.dynamic && s.c[1] > -71 && s.c[1] < -15)); const lo = [...o] as V3, hi = [...o] as V3; lo[k] = z - 0.05; hi[k] = z + 0.05; ou.forEach((i, j) => { lo[i] = p[i] - n[j]; hi[i] = p[i] + n[j]; });   // (k: the way through)
  return B.filter(s => { const b = solidAABB(s); return [0, 1, 2].every(i => b.min[i] < hi[i] && b.max[i] > lo[i]); }).map(s => (c: V3) => { const d = sub(c, s.c), l = s.basis.map(b => dot(b, d)); return l.every((v, i) => Math.abs(v) < s.h[i]) && s.cuts.every(q => q[0] * l[0] + q[1] * l[1] + q[2] * l[2] < q[3]); });
}
function slantWall(w: World, K: Kit, q: { p: V3; d: V3; side: V3; a: number; b: number; l: number }) {
  if (Math.abs(q.d[1]) > 1e-6) return; const V: V3 = [0, 1, 0], U = q.side, g = inch(1.4), hu = q.a / 2 + g, hv = q.b / 2 + g, o0 = dot(q.p, q.d), I: [number, number][] = [];
  for (const s of w.solids) {   // (told by its corners: its faces lie square to the duct whatever its own box is)
    if (s.dynamic || !/^arch:b6w/.test(s.tag) || Math.hypot(s.c[0] - q.p[0], s.c[2] - q.p[2]) > 30) continue; if (!s.basis.some(b => Math.abs(dot(b, q.d)) > 1 - 1e-5) && !s.cuts.some(c => Math.abs(dot([0, 1, 2].map(i => c[0] * s.basis[0][i] + c[1] * s.basis[1][i] + c[2] * s.basis[2][i]) as V3, q.d)) > 1 - 1e-5)) continue;
    const P = solidFaces(s.h, s.cuts).flatMap(f => f ? f.poly.map(v => sub(add(add(add(s.c, s.basis[0], v[0]), s.basis[1], v[1]), s.basis[2], v[2]), q.p)) : []), on = (A: V3): [number, number] => { const v = P.map(e => dot(e, A)); return [Math.min(...v), Math.max(...v)]; }, [m0, m1] = on(q.d), [u0, u1] = on(U), [v0, v1] = on(V);
    if (m1 - m0 > 1.2 || m1 < 0 || m0 > q.l || u0 > hu || u1 < -hu || v0 > hv || v1 < -hv) continue; I.push([m0, m1]); }
  if (!I.length) return; const a = Math.min(...I.map(v => v[0])), b = Math.max(...I.map(v => v[1])); if (b - a > 2) return;
  openLater(w, { F: [U, V, q.d], k: 2, c: [dot(q.p, U), q.p[1], 0], from: o0 + a, to: o0 + b, rect: [hu, hv] });
  const nu = hu - inch(1.36), nv = hv - inch(1.36), mu = hu - inch(0.85) /* (the columns' blocks stand close on both sides) */, mv = hv - inch(0.05), was = K.collide; K.collide = false;
  for (const [z0, z1] of [[a + inch(0.02), a + inch(0.27)], [b - inch(0.27), b - inch(0.02)]]) for (const [u0, u1, v0, v1] of [[-mu, mu, nv, mv], [-mu, mu, -mv, -nv], [nu, mu, -nv, nv], [-mu, -nu, -nv, nv]]) K.prism(q.p, U, V, q.d, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], z0, z1, 'galv_deck', 'the angle round it at its opening (ASSUMED)', 'collar'); K.collide = was;
}
/** where a duct opens into what it stands on (a casing's roof, another duct, its own side behind a register): the hole in that sheet, `deep` to both sides of p */
function mouth(w: World, p: V3, d: V3, side: V3, a: number, b: number, deep: number, on: (tag: string) => boolean, lip = 1.6 /* its edge a little inside the sheets */) {
  if (!DUCTS.hollow) return; const F: [V3, V3, V3] = [side, cross(d, side), d]; openLater(w, { F, k: 2, c: [dot(p, F[0]), dot(p, F[1]), 0], from: dot(p, d) - deep, to: dot(p, d) + deep, rect: [a / 2 - SHEET * lip, b / 2 - SHEET * lip],
    on: s => on(s.tag) && (!s.tag.startsWith('mech:duct:') || Math.abs(dot(s.basis[s.h.indexOf(Math.min(...s.h))], d)) > 0.75) });   // (of a duct, only sheets that lie across its way)
}
export function ductRun(w: World, f: DuctDef) {
  f.pts.forEach((q, k) => { if (k && len(sub(q, f.pts[k - 1])) < 1e-3) throw new Error(`${f.tag}: points ${k - 1} and ${k} are the same`); });
  const n = f.pts.length, T = ductWays(f), sz = (k: number): [number, number] => { let r: [number, number] = [f.size[0][1], f.size[0][2]]; for (const s of f.size) if (s[0] <= k) r = [s[1], s[2]]; return r; };
  const side0 = f.side ?? (Math.abs(T[0][1]) > 0.9 ? [1, 0, 0] as V3 : unit(cross([0, 1, 0], T[0]))), D = new Duct(w, f.src, f.tag, f.pts[0], T[0], side0, ...sz(0), f.mat), legs: { p: V3; d: V3; side: V3; a: number; b: number; l: number; at0: number; /** where its joints begin: the lead before the first (ft); none: undefined */ e?: number }[] = [];
  const R = f.r ?? 0.6, cutOf = (k: number) => { if (k <= 0 || k >= n - 1) return 0; const a = Math.acos(Math.max(-1, Math.min(1, dot(T[k - 1], T[k])))); if (a < 1e-3) return 0; const t = unit(add(T[k], T[k - 1], -dot(T[k], T[k - 1]))); return { a, t } as unknown as number; };
  for (let k = 0; k + 1 < n; k++) {
    const swell = f.swell?.includes(k + 1) ?? false, [a0, b0] = sz(k), [a1, b1] = swell ? sz(k) : sz(k + 1), [a2, b2] = sz(k + 1), shifted = (f.shift?.includes(k) || f.lean?.includes(k)) ?? false, L = dot(sub(f.pts[k + 1], f.pts[k]), T[k]), taper = shifted || Math.abs(a0 - a1) > 1e-6 || Math.abs(b0 - b1) > 1e-6, c1 = cutOf(k + 1) as unknown as 0 | { a: number; t: V3 };
    // (where the last elbow left off to where the next begins)
    const from = dot(sub(D.p, f.pts[k]), T[k]); let back = 0; if (c1) { const along = Math.abs(dot(c1.t, D.side)) > 0.7, half = (along ? (taper ? a1 : D.a) : (taper ? b1 : D.b)) / 2; back = f.square?.includes(k + 1) ? half : (R + half) * Math.tan(c1.a / 2); if (swell) back = (R + (along ? a2 : b2) / 2 - (R + half) * Math.cos(c1.a)) / Math.sin(c1.a); }
    const run = L - from - back; if (run < -1e-6) throw new Error(`${f.tag} ${f.what}: no room for the elbow at point ${k + 1} (${run.toFixed(2)} ft)`);
    if (taper) { const e = sub(f.pts[k + 1], D.p); if (run > 1e-3) D.taper(run, a1, b1, shifted ? dot(e, D.side) : 0, shifted ? dot(e, D.third) : 0); }
    else {
      let left = run; if (k === 0 && f.start === 'flex') { D.flex(0.6); left -= 0.6; }
      const g: [number, number][] = []; legs.push({ p: D.p, d: D.d, side: D.side, a: D.a, b: D.b, l: left, at0: run - left + from, e: f.plain?.includes(k) || left <= 1 ? undefined : k ? inch(2.5) : 0 }); void g; if (left > 1e-6) { const u0 = run - left + from; D.go(left, !f.plain?.includes(k), v => (f.bare ?? []).some(q => q[0] === k && v + u0 > q[1] - 0.12 && v + u0 < q[2] + 0.02), k ? inch(2.5) : 0); }
    }
    // (a slope and a turn in one elbow would roll the duct about its own axis: no tinsmith makes that)
    { const h = Math.hypot(D.d[0], D.d[2]), flat = Math.min(Math.abs(D.side[1]), Math.abs(D.third[1])); if (h > 0.3 && flat > 0.01) throw new Error(`${f.tag} ${f.what}: rolled ${(Math.asin(flat) * 180 / Math.PI).toFixed(0)} deg on leg ${k}: a slope and a turn in one elbow`); }
    if (c1) { if (f.square?.includes(k + 1)) { const t = unit(add(T[k + 1], T[k], -dot(T[k + 1], T[k]))); D.square(t); } else D.bend(c1.t, R, c1.a * 180 / Math.PI, swell ? [a2, b2] : undefined); }
  }
  { for (const [deep, on] of [[0.5, (t: string) => /:ahu:.*:casing/.test(t)], [0.12, (t: string) => t !== f.tag && t.startsWith('mech:duct:')]] as [number, (t: string) => boolean][]) { if (!f.start) mouth(w, f.pts[0], T[0], side0, ...sz(0), deep, on); if (!f.end) mouth(w, D.p, D.d, D.side, D.a, D.b, deep, on); } }
  RUN_ENDS.push({ tag: f.tag, what: `${f.what}, its first end`, p: f.pts[0], d: [-T[0][0], -T[0][1], -T[0][2]], r: Math.min(...sz(0)) / 2, closed: f.start === 'grille' }, { tag: f.tag, what: `${f.what}, its last end`, p: D.p, d: D.d, r: Math.min(D.a, D.b) / 2, closed: f.end === 'grille' || f.end === 'cap' });
  if (f.start === 'grille') { const t = T[0]; new Duct(w, f.src, f.tag, f.pts[0], [-t[0], -t[1], -t[2]], side0, ...sz(0), f.mat).grille(f.what); }
  if (f.end === 'cap') D.cap(); else if (f.end === 'grille') D.grille(f.what, inch(f.rim ?? 1.5)); else if (/spill/.test(f.what)) vent(w, f.tag, f.what, D.p, D.d, D.side, D.a, D.b, 1);
  const K = worldKit(w, f.src, f.tag), leg = (k: number) => { const t = T[k]; return legs.find(q => dot(q.d, t) > 0.999 && Math.abs(dot(sub(q.p, f.pts[k]), q.side)) < 0.05 && Math.abs(dot(sub(q.p, f.pts[k]), cross(q.d, q.side))) < 0.05 && dot(sub(q.p, f.pts[k]), t) > -0.01 && dot(sub(q.p, f.pts[k]), t) < len(sub(f.pts[k + 1], f.pts[k]))); };
  // (what sits on a sheet sits in its middle, clear of the joints)
  const mid = (q: { p: V3; d: V3; l: number }, k: number, at: number) => { const o = dot(sub(q.p, f.pts[k]), q.d); if (f.plain?.includes(k)) return at; const s = Math.min(Math.max(0, Math.round((at - o - 2.05 - (k ? inch(2.5) : 0)) / 4)), Math.max(0, Math.floor((q.l - (k ? inch(2.5) : 0) - 0.6 - 1e-6) / 4))), e = k ? inch(2.5) : 0, a0 = e + s * 4 + inch(1.25), a1 = q.l - e - s * 4 <= 4.6 ? q.l : e + (s + 1) * 4; return o + (a0 + a1) / 2; };
  // v2.19.12 (the user: "check all the grilles and make sure they match the duct theyre attaching to"): a leg's own up and right, and how wide and high it is: its `side` may be the upright one (after a turn from a drop), and what is
  // meant for its underside had gone on its flank, taller than the duct
  const lie = (q: { d: V3; side: V3; a: number; b: number }) => { const t = cross(q.d, q.side), flat = Math.abs(t[1]) >= Math.abs(q.side[1]), n = flat ? t : q.side, u: V3 = n[1] < 0 ? [-n[0], -n[1], -n[2]] : n; return { u, right: cross(q.d, u), W: flat ? q.a : q.b, H: flat ? q.b : q.a }; };
  const J = inch(1.125);   // (a register's collar reaches out past the joints)
  for (const [k, at, face, rw, rh, label, off = 0, neck = 0] of f.regs ?? []) { const q = leg(k); if (!q) throw new Error(`${f.tag}: no leg ${k} for a register`); const { u, right, W, H } = lie(q), out: V3 = face === 'B' ? [-u[0], -u[1], -u[2]] : face === 'R' ? right : [-right[0], -right[1], -right[2]], half = face === 'B' ? H / 2 : W / 2, m0 = mid(q, k, at) - dot(sub(q.p, f.pts[k]), q.d), c0 = add(q.p, q.d, m0);
    // (the length of sheet between two joints it sits on: in its middle)
    const L = w.solids.filter(s => s.tag === `${f.tag}:duct` && !s.src.includes('register ')).map(s => { const o = sub(s.c, c0), r = (v: V3) => [0, 1, 2].reduce((t, j) => t + Math.abs(dot(s.basis[j], v)) * s.h[j], 0), x = dot(o, q.d), e = r(q.d); return Math.abs(dot(o, u)) - r(u) < H / 2 && Math.abs(dot(o, right)) - r(right) < W / 2 && x - e < 0 && x + e > 0 ? [x - e, x + e] : null; }).filter(Boolean) as [number, number][];
    const l0 = Math.max(-m0, ...L.map(v => v[0])), l1 = Math.min(q.l - m0, ...L.map(v => v[1])), m = m0 + (l0 + l1) / 2 + off, room = Math.min((face === 'B' ? W : H) - rh, l1 - l0 - rw - 2 * Math.abs(off)) / 2;
    if (room < inch(0.5) || m - rw / 2 < 0 || m + rw / 2 > q.l) throw new Error(`${f.tag}, leg ${k}: register ${label} (${(rw * 12).toFixed(0)} x ${(rh * 12).toFixed(0)}) does not fit its face (${(q.l * 12).toFixed(0)} x ${((face === 'B' ? W : H) * 12).toFixed(0)}, at ${(m * 12).toFixed(0)})`);
    const c = add(add(q.p, q.d, m), out, half);
    const G2 = new Duct(w, `${f.src}: register ${label}`, f.tag, c, out, q.d, rw, rh, f.mat ?? 'casing_cream'); G2.go(inch(2.5) + J + neck, false); if (neck) { const o = dot(c, out); openLater(w, { F: [q.d, cross(out, q.d), out], k: 2, c: [dot(c, q.d), dot(c, cross(out, q.d)), 0], from: o + inch(2), to: o + inch(2.5) + J + neck + 0.01, rect: [rw / 2 + 0.01, rh / 2 + 0.01], on: s => /^arch:b\dw/.test(s.tag) }); } G2.grille(`register ${label}`, Math.min(inch(1.5), room - inch(0.05)));   // (its frame no wider than the duct)
    mouth(w, c, out, unit(q.d), rw, rh, inch(1.6), t => t.startsWith(`${f.tag}:`) && /:(duct|taper|elbow)$/.test(t), 1); }   // (v2.19.13: its sheets' names carry their kind: asked for by the bare name, no side grille had been open)
  for (const [k, at, face] of f.access ?? []) { const q = leg(k); if (!q) throw new Error(`${f.tag}: no leg ${k} for an access door`); const g = lie(q), W = face ? g.H : g.W, H = face ? g.W : g.H, dn: V3 = face ? (face === 'R' ? g.right : [-g.right[0], -g.right[1], -g.right[2]]) : [-g.u[0], -g.u[1], -g.u[2]], right = cross(dn, q.d), n = Math.min(inch(18), W - inch(2.5)) / 2, l = Math.min(inch(18), q.l - 0.3) / 2, c = add(add(f.pts[k], q.d, at), dn, H / 2), V = 'the access door to the fire damper ("F.D. & A.D.", M-A-9 rev 7; its make ASSUMED)', ST = f.mat ?? 'casing_cream';
    const P = (a0: number, b0: number, a1: number, b1: number, d0: number, d1: number, m: string, s: string) => K.prism(c, q.d, right, dn, [[a0, b0], [a1, b0], [a1, b1], [a0, b1]], inch(d0), inch(d1), m, `${V}: ${s}`, 'access'), fr = inch(0.9);
    P(-l, -n, l, -n + fr, 0, 0.35, ST, 'its frame'); P(-l, n - fr, l, n, 0, 0.35, ST, 'its frame'); P(-l, -n + fr, -l + fr, n - fr, 0, 0.35, ST, 'its frame'); P(l - fr, -n + fr, l, n - fr, 0, 0.35, ST, 'its frame');
    // v2.20.13 (the user: "a duct access hatch on B4 isn't working"): the leaf hangs in its two hinges: E lets it down; the duct is open over it
    const h = add(add(c, q.d, -l + inch(1)), dn, inch(0.76)), wb = new World('access'), B = worldKit(wb, K.src, f.tag), o = sub(c, h); B.collide = false;
    const Q = (a0: number, b0: number, a1: number, b1: number, d0: number, d1: number, m: string, s: string) => B.prism(o, q.d, right, dn, [[a0, b0], [a1, b0], [a1, b1], [a0, b1]], inch(d0), inch(d1), m, `${V}: ${s}`, 'access');
    Q(-l + fr + 0.006, -n + fr + 0.006, l - fr - 0.006, n - fr - 0.006, 0.07, 0.7, ST, 'its insulated leaf');
    for (const e of [-1, 1]) { P(-l + inch(0.1), e * n * 0.55 - inch(1), -l + inch(0.85), e * n * 0.55 + inch(1), 0.35, 0.82, 'steel', 'a hinge, its leaf on the frame'); Q(-l + inch(1.05), e * n * 0.55 - inch(1), -l + inch(1.9), e * n * 0.55 + inch(1), 0.7, 0.82, 'steel', 'a hinge, its leaf on the door'); B.fine = true; B.prism(add(add(o, q.d, -l + inch(0.95)), dn, inch(0.8)), dn, q.d, right, Array.from({ length: 10 }, (_, i) => [inch(0.1) * Math.cos(i * Math.PI / 5), inch(0.1) * Math.sin(i * Math.PI / 5)] as P2), e * n * 0.55 - inch(1), e * n * 0.55 + inch(1), 'steel', `${V}: a hinge's pin`, 'access');
      B.prism(add(add(o, q.d, l - inch(1.7)), right, e * n * 0.5), q.d, right, dn, Array.from({ length: 16 }, (_, i) => [inch(0.42) * Math.cos(i * Math.PI / 8), inch(0.42) * Math.sin(i * Math.PI / 8)] as P2), inch(0.7), inch(0.95), 'steel', `${V}: a sash lock`, 'access'); B.fine = false; Q(l - inch(1.95), e * n * 0.5 - inch(0.22), l - inch(0.35), e * n * 0.5 + inch(0.22), 0.95, 1.08, 'steel', "a sash lock's tongue"); }
    const m = mover(w, wb, () => ({ p: h, yaw: 0 })); w.doors.push({ leaf: m.parts[0].s, hinge: h, closedYaw: 0, swing: 1, open: 0, target: 0, label: `access door to the fire damper in ${f.src.replace(/^[^:]*: /, '').replace(/ \(.*$/, '')}`, locked: '', reach: 2 * l, movers: [m], parts: m.parts, valve: { axis: right, turns: -0.255 }, plant: { id: `AD-${f.tag.replace(/^mech:duct:/, '')}-${k}`, kind: 'access', system: 'AD', normal: false } });
    mouth(w, c, dn, q.d, 2 * (l - fr), 2 * (n - fr), inch(1.6), t => t.startsWith(`${f.tag}:`) && /:(duct|taper|elbow)$/.test(t), 1); }
  for (const [k, at] of f.vds ?? []) { const q = leg(k); if (!q) continue; const { u, right, W } = lie(q), c = add(add(f.pts[k], q.d, mid(q, k, at) - inch(2)), right, W / 2), V = 'a volume damper\'s quadrant ("V.D.", M-A-3 rev 7)';
    K.prism(c, q.d, u, right, [[-inch(2), -inch(2)], [inch(2), -inch(2)], [inch(2), inch(2)], [-inch(2), inch(2)]], 0, inch(0.12), 'galv_deck', V, 'vd'); K.prism(c, q.d, u, right, [[-inch(0.5), -inch(0.6)], [inch(5.5), -inch(0.4)], [inch(5.5), inch(0.4)], [-inch(0.5), inch(0.6)]], inch(0.12), inch(0.35), 'steel', `${V}, its handle`, 'vd'); K.prism(c, q.d, u, right, [[-inch(0.3), -inch(0.3)], [inch(0.3), -inch(0.3)], [inch(0.3), inch(0.3)], [-inch(0.3), inch(0.3)]], inch(0.35), inch(0.8), 'steel', `${V}, its nut`, 'vd'); }
  for (const [k, at, name] of f.coils ?? []) { const q = leg(k); if (!q) throw new Error(`${f.tag}: no leg ${k} for ${name}`); const up = cross(q.d, q.side), u: V3 = up[1] < 0 ? [-up[0], -up[1], -up[2]] : up, right = cross(q.d, u), c = add(f.pts[k], q.d, mid(q, k, at)), V = `reheat coil ${name} (M-A-3 rev 7; its casing's size ASSUMED)`, ha = q.a / 2 + inch(3), hb = q.b / 2 + inch(3);
    const ring = (l0: number, l1: number, A: number, B: number, mat: string, what: string) => { const a = q.a / 2 + inch(0.05), b = q.b / 2 + inch(0.05); for (const [x0, x1, y0, y1] of [[-A, A, b, B], [-A, A, -B, -b], [a, A, -b, b], [-A, -a, -b, b]]) K.prism(c, u, right, q.d, [[y0, x0], [y1, x0], [y1, x1], [y0, x1]], l0, l1, mat, `${V}: ${what}`, 'coil'); };
    ring(-inch(4), inch(4), ha, hb, 'galv_deck', 'its casing'); for (const s of [-1, 1]) ring(s > 0 ? inch(4) : -inch(4.25), s > 0 ? inch(4.25) : -inch(4), ha + inch(1.5), hb + inch(1.5), 'steel', 'its flange');
    for (const e of [-1, 1]) { const o = add(add(add(c, right, ha), u, e * (hb - inch(4))), q.d, 0), n = 8, r = inch(0.95), poly = Array.from({ length: n }, (_, i) => [r * Math.cos((i + 0.5) * 2 * Math.PI / n), r * Math.sin((i + 0.5) * 2 * Math.PI / n)] as [number, number]); K.prism(o, u, q.d, right, poly, 0, inch(5), 'steel', `${V}: its ${e > 0 ? 'steam' : 'condensate'} connection`, 'coil'); K.prism(o, u, q.d, right, poly.map(v => [v[0] * 1.5, v[1] * 1.5] as [number, number]), inch(5), inch(6.5), 'black_paint', `${V}: the union on it`, 'coil'); } }
  // v2.18.0: through a wall or a slab: an opening 1 1/2" larger all round (its joints pass), an angle round it on each face (ASSUMED)
  for (const q of legs) { const k = [0, 1, 2].find(i => Math.abs(q.d[i]) > 1 - 1e-6) as 0 | 1 | 2 | undefined; if (k === undefined) { slantWall(w, K, q); continue; } const ou = [0, 1, 2].filter(i => i !== k), sq = ou.find(i => Math.abs(q.side[i]) > 1 - 1e-6); if (sq === undefined) continue;
    const g = inch(1.4), h = ou.map(i => (i === sq ? q.a : q.b) / 2 + g), s = Math.sign(q.d[k]); for (const [a, b, lid] of throughWalls(w, q.p, q.d, q.l, h[0], h[1])) { if (lid || b - a < 1e-3) continue; const y0 = q.p[k] + s * a, y1 = q.p[k] + s * b, lo = Math.min(y0, y1), hi = Math.max(y0, y1), first = a < 1e-3, last = b > q.l - 1e-3 || f.end === 'grille' && q === legs[legs.length - 1] && b > q.l - 0.012 /* (a grille's frame on the wall's face: no angle there) */, m0 = s > 0 ? first : last, m1 = s > 0 ? last : first;
      openLater(w, { k, c: q.p, from: lo - (m0 ? 0.02 : 0), to: hi + (m1 ? 0.02 : 0), rect: [h[0], h[1]] }); if (hi - lo < inch(1.2)) continue;
      if (k === 1 && !m1 && hi - lo > 0.2) { const c = [...q.p] as V3; c[1] = hi + inch(0.25); hangLater(w, { src: f.src, tag: f.tag, p: c, d: [0, 1, 0], side: [1, 0, 0], a: (sq === 0 ? q.a : q.b), b: (sq === 0 ? q.b : q.a), from: 0, to: (s > 0 ? q.p[1] + q.l - c[1] : q.p[1] - c[1]), riser: true }); }
      const U: V3 = [0, 0, 0], V: V3 = [0, 0, 0], N: V3 = [0, 0, 0]; U[ou[0]] = 1; V[ou[1]] = 1; N[k] = 1; const o = [...q.p] as V3; o[k] = 0; const n1 = h.map(v => v + inch(1.6)), was = K.collide; K.collide = false;
      // (v2.19.2, the user's 19: "no openings": the angle lies tight on the duct, but where a standing joint is right there; and only where there is wall behind it)
      const G4 = WALLS.get(w)!, near = new Set<{ min: V3; max: V3; back?: boolean }>(), px = (i: number) => [0, 1, 2][i] === k ? [lo, hi] : [q.p[i] - n1[ou.indexOf(i as 0 | 1 | 2)], q.p[i] + n1[ou.indexOf(i as 0 | 1 | 2)]]; for (let x = Math.floor(px(0)[0] / 4); x <= Math.floor(px(0)[1] / 4); x++) for (let z = Math.floor(px(2)[0] / 4); z <= Math.floor(px(2)[1] / 4); z++) for (const b of G4.get(`${x},${z}`) ?? []) if (!b.lid) near.add(b);
      const W = [...near].filter(b => b.max[k] > lo - 0.02 && b.min[k] < hi + 0.02 && ou.every((i, j) => b.max[i] > q.p[i] - n1[j] - 0.1 && b.min[i] < q.p[i] + n1[j] + 0.1));
      const joint = (z: number) => { if (q.e === undefined) return false; const r = (z - q.p[k]) * s - q.e, m = ((r % 4) + 4) % 4; return r > -0.05 && (m < inch(1.25) + 0.03 || m > 3.97); };
      for (const [on, z0, z1, zi] of [[!m0, lo - inch(0.25), lo, lo + 0.04], [!m1, hi, hi + inch(0.25), hi - 0.04]] as [boolean, number, number, number][]) if (on) {
        const loose = joint(z0) || joint(z1), n0 = h.map(v => v - (loose ? inch(0.22) : g - inch(0.02))), back = (u: number, v: number) => W.some(b => !(b.back && b.min[k] < z1 - 0.001 && b.max[k] > z0 + 0.001) && b.min[k] < zi && b.max[k] > zi && b.min[ou[0]] < q.p[ou[0]] + u && b.max[ou[0]] > q.p[ou[0]] + u && b.min[ou[1]] < q.p[ou[1]] + v && b.max[ou[1]] > q.p[ou[1]] + v);
        // (v2.19.8: narrower where a wall that runs on past this face, or a brace's plate, stands close beside the duct)
        const ahead = W.filter(b => b.min[k] < z1 - 0.001 && b.max[k] > z0 + 0.001), PL = bracesBy(w, o, k, (z0 + z1) / 2, ou, q.p, n1), hit = (u: number, v: number) => ahead.some(b => b.min[ou[0]] < q.p[ou[0]] + u && b.max[ou[0]] > q.p[ou[0]] + u && b.min[ou[1]] < q.p[ou[1]] + v && b.max[ou[1]] > q.p[ou[1]] + v) || PL.some(f => [z0 + 0.002, z1 - 0.002].some(z => { const c = [...q.p] as V3; c[ou[0]] += u; c[ou[1]] += v; c[k] = z; return f(c); }));
        const n2 = [0, 1].map(m => [-1, 1].map(e => { const l = h[1 - m], n = Math.max(6, Math.ceil(2 * l / 0.12)), free = (t: number) => { for (let j = 0; j <= n; j++) { const x = -l + 2 * l * j / n, y = e * (h[m] + t); if (m ? hit(x, y) : hit(y, x)) return false; } return true; }; let t = 0; while (t < inch(1.6) && free(t + 0.01)) t += 0.01; return h[m] + Math.min(t, inch(1.6)); })); for (const a of [0, 1]) for (const b of [0, 1]) while (PL.length && n2[1][b] > h[1] && [0, 0.25, 0.5, 0.75, 1].some(f => [0, 0.25, 0.5, 0.75, 1].some(g => hit((a ? 1 : -1) * (h[0] + f * (n2[0][a] - h[0])), (b ? 1 : -1) * (h[1] + g * (n2[1][b] - h[1])))))) n2[1][b] -= 0.01;
        for (const m of [0, 1]) for (const e of [-1, 1]) { const w1 = n2[m ? 0 : 1][e > 0 ? 1 : 0]; if (w1 - h[m ? 0 : 1] < inch(0.3)) continue; const La = m ? -n0[1] : -n2[0][0], Lb = m ? n0[1] : n2[0][1], off = e * (h[m ? 0 : 1] + Math.min(inch(0.7), (w1 - h[m ? 0 : 1]) / 2)), N2 = Math.max(4, Math.ceil((Lb - La) / 0.12)); let from: number | null = null;   // m 0: along ou[0], over and under; 1: up and down its two sides
          for (let j = 0; j <= N2; j++) { const x = La + (Lb - La) * (j + 0.5) / N2, on = j < N2 && (m ? back(off, x) : back(x, off)); if (on && from === null) from = La + (Lb - La) * j / N2; if (!on && from !== null) { const x1 = La + (Lb - La) * j / N2, a0 = e > 0 ? n0[m ? 0 : 1] : -w1, a1 = e > 0 ? w1 : -n0[m ? 0 : 1], [u0, u1, v0, v1] = m ? [a0, a1, from, x1] : [from, x1, a0, a1]; if (x1 - from > 0.1) K.prism(o, U, V, N, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], z0, z1, 'galv_deck', 'the angle round it at its opening (ASSUMED)', 'collar'); from = null; } } } }
      K.collide = was; } }
  for (const q of legs) if (Math.abs(q.d[1]) > 0.9999) { const e = Math.abs(q.side[0]) > 0.9999 ? [q.a, q.b] : Math.abs(q.side[2]) > 0.9999 ? [q.b, q.a] : null; if (e) shaftRiser(w, q.p, q.d, q.l, e[0] / 2 + inch(1.4), e[1] / 2 + inch(1.4), { src: f.src, tag: f.tag, d: [0, 1, 0], side: [1, 0, 0], a: e[0], b: e[1] }); }
  if (f.hang !== false) for (const q of legs) if (Math.abs(q.d[1]) < 0.05 && q.l > 3) { const m = Math.max(1, Math.round(q.l / 8)), no = (f.nohang ?? []).filter(n => { const t = T[n[0]]; return dot(q.d, t) > 0.999 && Math.abs(dot(sub(q.p, f.pts[n[0]]), t)) < 3 && len(add(sub(q.p, f.pts[n[0]]), t, -dot(sub(q.p, f.pts[n[0]]), t))) < 0.1; }).map(n => { const o = dot(sub(q.p, f.pts[n[0]]), q.d); return [n[1] - o, n[2] - o]; }); for (let j = 0; j < m; j++) { let at = q.l * (j + 0.5) / m; const ph = ((at - inch(1.25)) % 4 + 4) % 4; if (q.l > 1 && (ph < 0.25 || ph > 3.7)) at += 0.5; const fl = Math.abs(q.side[1]) < 0.5; hangLater(w, { src: f.src, tag: f.tag, p: add(q.p, q.d, at), d: q.d, side: unit(cross([0, 1, 0], q.d)), a: fl ? q.a : q.b, b: fl ? q.b : q.a, from: 0.3 - at, to: q.l - at - 0.3, skip: no.map(n => [n[0] - at, n[1] - at] as [number, number]) }); } }
  return D;
}
