// Generator: small parts in a frame of their own (v2.15.1, for the doors): boxes, prisms, turned pieces (knobs, pins, screws), bent sheet.  The frame: an origin and
// three axes, z along (a leaf's width, a buck's opening), y up, d in depth; the parts are ordinary solids of the world they are put in.
import type { V3 } from '../core/math';
import type { World, Solid } from '../world/world';
import type { Plane } from '../world/cutgeom';
import type { P2 } from './plate';

export interface Frame { o: V3; z: V3; y: V3; d: V3 }
/** a hole in a strip of bent sheet: along the sheet's length [l0, l1], across the strip (from its start) [a0, a1] */
export type Hole = [number, number, number, number];
const N = 24;   // a turned piece's sides
/** v2.20.7 (the user: buttons, switches, locks "still have a countable number of faces"): what the hand meets is always turned with 48 */
const HAND = /^(knob|handle|button|key|cylinder|lock|bezel|switch|ring|exit|cock|hub|pull|phone|mute|station|plug|speed|insp|ind|ann|gen|att|fire|limit|fan|light|up|down|open|close|call|stop|nonstop)$/;

export class Kit {
  collide = false;
  /** v2.15.19: turned pieces with 48 sides, for the thick ones seen from near: in two halves (a solid holds 26 cuts at most: World's face bits) */
  fine = false;
  constructor(readonly w: World, readonly f: Frame, readonly src: string, readonly tag: string) {}
  at(z: number, y: number, d: number): V3 { const { o, z: Z, y: Y, d: D } = this.f; return [0, 1, 2].map(k => o[k] + Z[k] * z + Y[k] * y + D[k] * d) as V3; }
  dir(z: number, y: number, d: number): V3 { const { z: Z, y: Y, d: D } = this.f; return [0, 1, 2].map(k => Z[k] * z + Y[k] * y + D[k] * d) as V3; }
  private put(c: V3, h: V3, axes: [V3, V3, V3], cuts: Plane[], mat: string, what: string, tag: string, prof?: { off: number; sl: number }): Solid {
    const s = this.w.solid({ c, h, axes, cuts, mat, src: `${this.src}: ${what}`, tag: `${this.tag}:${tag}`, collide: this.collide, texel: 1 / 16 });
    if (prof) { const [a, b] = [s.basis[2], axes[2]]; s.prof = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < 0 ? { off: prof.off, sl: -prof.sl } : prof; }   // (a left-handed frame's third axis is turned round)
    return s;
  }
  box(z0: number, y0: number, d0: number, z1: number, y1: number, d1: number, mat: string, what: string, tag: string) {
    return this.put(this.at((z0 + z1) / 2, (y0 + y1) / 2, (d0 + d1) / 2), [Math.abs(z1 - z0) / 2, Math.abs(y1 - y0) / 2, Math.abs(d1 - d0) / 2], [this.f.z, this.f.y, this.f.d], [], mat, what, tag);
  }
  /** a convex outline (a, b) in the plane of A and B (in the frame's terms) through O, from l0 to l1 along L; `more`: planes [na, nb, nl, c] keeping na a + nb b + nl l <= c */
  prism(O: V3, A: V3, B: V3, L: V3, poly: P2[], l0: number, l1: number, mat: string, what: string, tag: string, more: Plane[] = []) {
    const a0 = Math.min(...poly.map(p => p[0])), a1 = Math.max(...poly.map(p => p[0])), b0 = Math.min(...poly.map(p => p[1])), b1 = Math.max(...poly.map(p => p[1]));
    const m: V3 = [(a0 + a1) / 2, (b0 + b1) / 2, (l0 + l1) / 2], cuts: Plane[] = [], e = 1e-7;
    let area = 0; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; area += p[0] * q[1] - q[0] * p[1]; });
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length], s = area > 0 ? 1 : -1, n: P2 = [s * (q[1] - p[1]), s * (p[0] - q[0])], l = Math.hypot(n[0], n[1]); if (l < 1e-9) return;
      if (Math.abs(p[0] - q[0]) < e && (Math.abs(p[0] - a0) < e || Math.abs(p[0] - a1) < e) || Math.abs(p[1] - q[1]) < e && (Math.abs(p[1] - b0) < e || Math.abs(p[1] - b1) < e)) return;
      cuts.push([n[0] / l, n[1] / l, 0, (n[0] * (p[0] - m[0]) + n[1] * (p[1] - m[1])) / l]);
    });
    for (const c of more) cuts.push([c[0], c[1], c[2], c[3] - c[0] * m[0] - c[1] * m[1] - c[2] * m[2]]);
    const [Aw, Bw, Lw] = [A, B, L].map(v => this.dir(...v)), o = this.at(...O);
    return this.put([0, 1, 2].map(k => o[k] + Aw[k] * m[0] + Bw[k] * m[1] + Lw[k] * m[2]) as V3, [(a1 - a0) / 2, (b1 - b0) / 2, (l1 - l0) / 2], [Aw, Bw, Lw], cuts, mat, what, tag);
  }
  /** a turned piece about the axis `ax` through O: its stations [along the axis, radius]; `cut`: [na, nb, c], only the part with na a + nb b <= c kept (a, b: y, d about z; d, z about y; z, y about d) */
  turn(O: V3, ax: 'z' | 'y' | 'd', st: P2[], mat: string, what: string, tag: string, cut?: [number, number, number]) {
    const [A, B, L]: [V3, V3, V3] = ax === 'z' ? [[0, 1, 0], [0, 0, 1], [1, 0, 0]] : ax === 'y' ? [[0, 0, 1], [1, 0, 0], [0, 1, 0]] : [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const [Aw, Bw, Lw] = [A, B, L].map(v => this.dir(...v)), o = this.at(...O);
    for (let i = 0; i + 1 < st.length; i++) {
      const [p, q] = st[i][0] <= st[i + 1][0] ? [st[i], st[i + 1]] : [st[i + 1], st[i]], len = q[0] - p[0]; if (len < 1e-7) continue;
      const R = Math.max(p[1], q[1]), sl = (p[1] - q[1]) / len, c0 = (p[1] + q[1]) / 2, round = Math.abs(sl) < 1e-9, cuts: Plane[] = [];
      for (let k = 0; k < N; k++) { if (round && k % (N / 4) === 0) continue; const t = 2 * Math.PI * k / N; cuts.push([Math.cos(t), Math.sin(t), sl, c0]); }
      if (cut) cuts.push([cut[0], cut[1], 0, cut[2]]);
      const m = (p[0] + q[0]) / 2;
      if ((this.fine || HAND.test(tag) && R > 0.008 || R > 0.2 && /^(mech|elec|fp|plumb)/.test(this.tag)) && !cut) {   // (v2.18.4: the machines' thick ones always)
        for (const h of [1, -1]) {
          const half: Plane[] = [];
          for (let k = -12; k <= 12; k++) { if (round && k % 12 === 0) continue; const t = 2 * Math.PI * k / 48; half.push([h * Math.cos(t), Math.sin(t), sl, c0 - Math.cos(t) * R / 2]); }
          this.put([0, 1, 2].map(k => o[k] + Lw[k] * m + Aw[k] * h * R / 2) as V3, [R / 2, R, len / 2], [Aw, Bw, Lw], half, mat, what, tag, { off: -h * R / 2, sl });
        }
        continue;
      }
      this.put([0, 1, 2].map(k => o[k] + Lw[k] * m) as V3, [R, R, len / 2], [Aw, Bw, Lw], cuts, mat, what, tag, { off: 0, sl });
    }
  }
  /** a flat head Phillips screw, its head a hair proud of the face at O, seen from `out` (+1 / -1 along the axis) */
  screw(O: V3, ax: 'z' | 'y' | 'd', out: number, dia: number, mat: string, what: string, tag: string) {
    const t = 0.012 / 12, r = dia / 2, a = out * t, b = out * 1.65 * t, w = dia * 0.09, l = dia * 0.27;
    this.turn(O, ax, out > 0 ? [[0, r], [a, r * 0.94]] : [[a, r * 0.94], [0, r]] /* (v2.22.11: along the axis, or its faces look inward) */, mat, what, tag); const g0 = Math.min(a, b), g1 = Math.max(a, b);
    for (const [u0, u1, v0, v1] of [[-l, l, -w, w], [-w, w, w, l], [-w, w, -l, -w]]) {
      const lo: V3 = ax === 'z' ? [g0, u0, v0] : ax === 'y' ? [u0, g0, v0] : [u0, v0, g0], hi: V3 = ax === 'z' ? [g1, u1, v1] : ax === 'y' ? [u1, g1, v1] : [u1, v1, g1];
      this.box(O[0] + lo[0], O[1] + lo[1], O[2] + lo[2], O[0] + hi[0], O[1] + hi[1], O[2] + hi[2] , 'black_paint', `${what}, the recess of its head`, tag);
    }
  }
  /** a slotted screw's head on a face at O, 0.07" high, along d (v2.15.14): two halves, the slot between them open down to the face */
  slotted(O: V3, out: number, dia: number, mat: string, what: string, tag: string) {
    for (const s of [1, -1]) this.turn(O, 'd', out > 0 ? [[0, dia / 2], [0.07 / 12, dia * 0.4]] : [[out * 0.07 / 12, dia * 0.4], [0, dia / 2]], mat, `${what}, slotted`, tag, [0, s, -dia * 0.08]);
  }
  /**
   * Bent sheet: `path`, its visible face in section (a, b), the metal `g` thick on the right of the way it runs, the bends 1/16" inside; along L from l0 to l1.
   * holes[i]: what is cut out of the i-th strip; notch: the bends at the end of strip 1 (by their point's number) left open between two lengths; more: end cuts (mitres)
   */
  sheet(O: V3, A: V3, B: V3, L: V3, path: P2[], g: number, l0: number | ((i: number) => number), l1: number, mat: string, what: string, tag: string, more: Plane[] = [], holes: Record<number, Hole[]> = {}, notch: Record<number, [number, number][]> = {}) {
    const r = 1 / 16 / 12, F = 4, n = path.length, T = path.slice(1).map((q, i) => { const p = path[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l] as P2; });
    const nor = (t: P2): P2 => [t[1], -t[0]], start = (i: number) => (typeof l0 === 'number' ? l0 : l0(i));
    const bend = (i: number) => { const a = T[i - 1], b = T[i], convex = a[0] * b[1] - a[1] * b[0] < 0; return { convex, back: convex ? g + r : r }; };
    for (let i = 0; i < n - 1; i++) {   // the flat strips
      const len = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]), s0 = i ? bend(i).back : 0, s1 = len - (i + 2 < n ? bend(i + 1).back : 0), t = T[i], m = nor(t); if (s1 - s0 < 1e-5) continue;
      let R: Hole[] = [[start(i), l1, s0, s1]];
      for (const h of holes[i] ?? []) R = R.flatMap(([a, b, c, d]): Hole[] => {
        const x0 = Math.max(a, h[0]), x1 = Math.min(b, h[1]), y0 = Math.max(c, h[2]), y1 = Math.min(d, h[3]); if (x1 <= x0 || y1 <= y0) return [[a, b, c, d]];
        return ([[a, x0, c, d], [x1, b, c, d], [x0, x1, c, y0], [x0, x1, y1, d]] as Hole[]).filter(q => q[1] - q[0] > 1e-5 && q[3] - q[2] > 1e-5);
      });
      const pt = (s: number, k: number): P2 => [path[i][0] + t[0] * s + m[0] * k, path[i][1] + t[1] * s + m[1] * k];
      for (const [a, b, c, d] of R) this.prism(O, A, B, L, [pt(c, 0), pt(d, 0), pt(d, g), pt(c, g)], a, b, mat, what, tag, more);
    }
    for (let i = 1; i < n - 1; i++) {   // the bends
      const { convex, back } = bend(i), a = T[i - 1], m = nor(a), k = convex ? 1 : -1, C: P2 = [path[i][0] - a[0] * back + k * m[0] * back, path[i][1] - a[1] * back + k * m[1] * back];
      const Rv = convex ? g + r : r, Rh = convex ? r : r + g, a0 = Math.atan2(-k * m[1], -k * m[0]), sw = convex ? -1 : 1;
      const p = (rr: number, j: number): P2 => { const th = a0 + sw * (Math.PI / 2) * j / F; return [C[0] + rr * Math.cos(th), C[1] + rr * Math.sin(th)]; };
      let R: [number, number][] = [[start(i), l1]]; for (const h of notch[i] ?? []) R = R.flatMap(([x, y]): [number, number][] => [[x, Math.min(y, h[0])], [Math.max(x, h[1]), y]]).filter(q => q[1] - q[0] > 1e-5) as [number, number][];
      for (const [x, y] of R) for (let j = 0; j < F; j++) this.prism(O, A, B, L, [p(Rv, j), p(Rv, j + 1), p(Rh, j + 1), p(Rh, j)], x, y, mat, what, tag, more);
    }
  }
}
