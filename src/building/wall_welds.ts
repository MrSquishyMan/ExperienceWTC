// WELD NO. 1 AND THE BUTT SEAMS OF THE EXTERIOR WALL (v2.6.9; its own file for both towers v2.14.7): every spandrel's, strut's and brace's face plate is fillet-welded to the columns'
// faces along its edges and along the columns' two sides behind it, and butt-welded to the plates it meets.
import type { V3 } from '../core/math';
import { polyPlate, type P2 } from '../gen/plate';
import { FACE, type World } from '../world/world';

const IN = 1 / 12, BEAD = FACE.PZ | FACE.NZ;
/** a face plate in the wall's plane: (s along the wall, El), its thickness (ft), weld no. 1's size at column i in sixteenths */
export type WeldFace = { poly: P2[]; t: number; nm: string; tag: string; sz: (i: number) => number };
export interface WeldFrame { P: (s: number, e: number, off: number) => V3; v3: (d: P2) => V3; U3: V3; N: V3; hd: number; S_COL: number[]; colW: (i: number) => number; src: string; det: string; colName: (i: number) => string;
  st: { mat: string }; /** Tower B: the stretches of El where column i stands with its own faces bare (carried columns start on a truss; cover plates PL3, PL4 lie on others) */ bare?: (i: number) => [number, number][] }

export function wallWelds(w: World, faces: WeldFace[], c0: WeldFrame): number {
  const { P, v3, U3, N, hd, S_COL, colW } = c0; let nWeld = 0;
  // ---------------------------------------------------------------- WELD NO. 1 AND THE BUTT SEAMS (v2.6.9; details 1 .. 23)
  const E0 = 242;   // what is lower is in the encasement and the B6 slab
  /** the part [t0, t1] of a -> b inside a convex polygon */
  const within = (a: P2, b: P2, poly: P2[]): [number, number] | null => {
    let t0 = 0, t1 = 1, ar = 0; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; ar += p[0] * q[1] - q[0] * p[1]; }
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length], sg = ar > 0 ? 1 : -1, n: P2 = [sg * (q[1] - p[1]), sg * (p[0] - q[0])];   // outward
      if (Math.hypot(...n) < 1e-9) continue;
      const fa = n[0] * (a[0] - p[0]) + n[1] * (a[1] - p[1]), fb = n[0] * (b[0] - p[0]) + n[1] * (b[1] - p[1]);
      if (fa > 0 && fb > 0) return null;
      if (fa > 0) t0 = Math.max(t0, fa / (fa - fb)); else if (fb > 0) t1 = Math.min(t1, fa / (fa - fb));
    }
    return t1 - t0 > 1e-6 ? [t0, t1] : null;
  };
  const inch = (v: number): string => { const n = Math.round(v), g = [16, 8, 4, 2, 1].find(k => n % k === 0)!; return n >= 16 ? `1${n % 16 ? '-' + inch(n - 16) : '"'}` : `${n / g}/${16 / g}"`; };
  faces.forEach((F, fi) => {
    const ar = F.poly.reduce((s, p, i) => { const q = F.poly[(i + 1) % F.poly.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
    F.poly.forEach((a, k) => {
      let b = F.poly[(k + 1) % F.poly.length], a2 = a, L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 0.02) return;
      if (a[1] < E0 && b[1] < E0) return;
      if (a[1] < E0) a2 = [a[0] + (b[0] - a[0]) * (E0 - a[1]) / (b[1] - a[1]), E0]; else if (b[1] < E0) b = [b[0] + (a[0] - b[0]) * (E0 - b[1]) / (a[1] - b[1]), E0];
      L = Math.hypot(b[0] - a2[0], b[1] - a2[1]);
      const d: P2 = [(b[0] - a2[0]) / L, (b[1] - a2[1]) / L], m: P2 = ar > 0 ? [d[1], -d[0]] : [-d[1], d[0]];
      const at = (t: number): P2 => [a2[0] + d[0] * t, a2[1] + d[1] * t], off = (p: P2, e: number): P2 => [p[0] + m[0] * e, p[1] + m[1] * e];
      const seams: [number, number][] = [];
      faces.forEach((G, gi) => {
        if (gi === fi) return;
        const iv = within(off(a2, 0.01), off(b, 0.01), G.poly); if (!iv) return;
        const t0 = iv[0] * L, t1 = iv[1] * L; seams.push([t0, t1]);
        if (gi < fi && Math.abs(G.t - F.t) < 1e-6 || t1 - t0 < 0.05) return;   // each seam once
        if (G.t < F.t - 1e-6) return;   // laid from the thinner plate's side
        const step = G.t > F.t + 1e-6, hw = 0.375 * IN, R16 = IN / 16;
        for (const sg of [-1, 1]) {
          const c = at((t0 + t1) / 2);
          polyPlate(w, P(c[0], c[1], sg * (hd + F.t + R16 / 2)), v3(d), v3(m), [[-(t1 - t0) / 2, -hw], [(t1 - t0) / 2, -hw], [(t1 - t0) / 2, step ? 0 : hw], [-(t1 - t0) / 2, step ? 0 : hw]], R16,
            { ...c0.st, src: `${c0.src}: ${F.nm} to ${G.nm}: full-penetration groove weld (details ${c0.det}), its face 1/16" proud`, tag: F.tag });
        }
      });
      // the fillet on the column's face, where the edge is free
      S_COL.forEach((c, i) => {
        const x0 = c - colW(i) / 2, x1 = c + colW(i) / 2;
        let lo = 0, hi = L;
        if (Math.abs(d[0]) < 1e-9) { if (a2[0] <= x0 || a2[0] >= x1) return; }
        else { const u = (x0 - a2[0]) / d[0], v = (x1 - a2[0]) / d[0]; lo = Math.max(0, Math.min(u, v)); hi = Math.min(L, Math.max(u, v)); }
        if (hi - lo < 0.05) return;
        let free: [number, number][] = [[lo, hi]];
        for (const [s0, s1] of seams) free = free.flatMap(([p, q]) => [[p, Math.min(q, s0)], [Math.max(p, s1), q]] as [number, number][]).filter(([p, q]) => q - p > 0.02);
        if (c0.bare) free = free.flatMap(([p, q]) => c0.bare!(i).map(([l, h]): [number, number] => {
          if (Math.abs(d[1]) < 1e-9) return a2[1] > l && a2[1] < h ? [p, q] : [0, 0];
          const u = (l - a2[1]) / d[1], v = (h - a2[1]) / d[1]; return [Math.max(p, Math.min(u, v)), Math.min(q, Math.max(u, v))];
        })).filter(([p, q]) => q - p > 0.02);
        let sz = F.sz(i); if (F.nm.startsWith('spandrel') && m[1] < -0.5) sz = Math.min(sz, 15);   // 1-A2-67 note 1
        const leg = sz / 192;
        for (const [p, q] of free) {
          // interrupted at the corners: 3/8" short of the column's edges and the plate's own corners
          const p1 = seams.some(v => Math.abs(v[1] - p) < 1e-6) ? p : p + 0.03, q1 = seams.some(v => Math.abs(v[0] - q) < 1e-6) ? q : q - 0.03;
          if (q1 - p1 < 0.05) continue;
          const cc = at((p1 + q1) / 2);
          for (const sg of [-1, 1]) polyPlate(w, P(cc[0], cc[1], sg * hd), v3(m), [N[0] * sg, 0, N[2] * sg], [[0, 0], [leg, 0], [0, Math.min(leg, F.t)]], q1 - p1,
            { ...c0.st, faces: BEAD, src: `${c0.src}: ${F.nm} to column ${c0.colName(i)}: weld no. 1, fillet ${inch(sz)}`, tag: F.tag });
          nWeld += 2;
        }
      });
    });
    // along the column's two sides, behind the plate
    S_COL.forEach((c, i) => { for (const side of [-1, 1]) {
      const s = c + side * colW(i) / 2, iv = within([s + side * 0.02, E0], [s + side * 0.02, 318], F.poly); if (!iv) continue;
      const f0 = E0 + iv[0] * (318 - E0) + 0.03, f1 = E0 + iv[1] * (318 - E0) - 0.03, leg = F.sz(i) / 192;
      for (const [l, h] of c0.bare ? c0.bare(i) : [[0, 999]]) { const e0 = Math.max(f0, l), e1 = Math.min(f1, h); if (e1 - e0 < 0.05) continue; nWeld += 2; for (const sg of [-1, 1]) polyPlate(w, P(s, (e0 + e1) / 2, sg * hd), U3, N, [[0, 0], [side * leg, 0], [0, -sg * leg]], e1 - e0,
        { ...c0.st, faces: BEAD, src: `${c0.src}: ${F.nm} to column ${c0.colName(i)}: weld no. 1 along the column's side, fillet ${inch(F.sz(i))}`, tag: F.tag }); }
    } });
  });
  return nWeld;
}
