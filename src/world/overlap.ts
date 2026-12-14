// Overlap between solids (shared by the offline checks and the builders that must keep clear of what stands): each solid's faces in
// world coordinates, the penetration depth of two convex solids by separating axes (cut solids included), and of two oriented boxes.
import { type World, dirToWorld } from './world';
import { solidFace, type Plane } from './cutgeom';

type SolidT = World['solids'][number];
type V3 = [number, number, number];
/** a solid's faces in world coordinates (built only, or all), each { n, poly } */
export function worldFaces(s: SolidT, builtOnly: boolean): { n: V3; poly: V3[] }[] {
  const out: { n: V3; poly: V3[] }[] = [];
  for (let k = 0; k < 6 + s.cuts.length; k++) {
    if (builtOnly && !((s.faces >> k) & 1)) continue;
    const f = solidFace(s.h as V3, s.cuts as Plane[], k); if (!f) continue;
    out.push({ n: dirToWorld(s, f.n) as V3, poly: f.poly.map(l => { const w = dirToWorld(s, l); return [w[0] + s.c[0], w[1] + s.c[1], w[2] + s.c[2]] as V3; }) });
  }
  return out;
}
/** penetration depth of two convex solids (separating axes: both solids' face normals and their edges' cross products) */
export function polyDepth(a: SolidT, b: SolidT): number {
  const fa = worldFaces(a, false), fb = worldFaces(b, false);
  const va = fa.flatMap(f => f.poly), vb = fb.flatMap(f => f.poly);
  const dirs = (fs: { poly: V3[] }[]) => { const d: V3[] = []; for (const f of fs) for (let i = 0; i < f.poly.length; i++) { const p = f.poly[i], q = f.poly[(i + 1) % f.poly.length], v: V3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...v); if (l > 1e-6 && !d.some(e => Math.abs(Math.abs(e[0] * v[0] + e[1] * v[1] + e[2] * v[2]) / l - 1) < 1e-6)) d.push([v[0] / l, v[1] / l, v[2] / l]); } return d; };
  const axes: V3[] = [...fa.map(f => f.n), ...fb.map(f => f.n)];
  for (const u of dirs(fa)) for (const v of dirs(fb)) { const c: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...c); if (l > 1e-6) axes.push([c[0] / l, c[1] / l, c[2] / l]); }
  let min = Infinity;
  for (const n of axes) {
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const p of va) { const d = p[0] * n[0] + p[1] * n[1] + p[2] * n[2]; a0 = Math.min(a0, d); a1 = Math.max(a1, d); }
    for (const p of vb) { const d = p[0] * n[0] + p[1] * n[1] + p[2] * n[2]; b0 = Math.min(b0, d); b1 = Math.max(b1, d); }
    const pen = Math.min(a1, b1) - Math.max(a0, b0);
    if (pen < min) min = pen; if (min <= 1e-4) return min;
  }
  return min;
}
/** penetration depth of two oriented boxes (separating-axis test over the 15 axes); <= 0 when they only touch or are apart */
export function obbDepth(a: World['solids'][number], b: World['solids'][number]): number {
  const axes: number[][] = [...a.basis, ...b.basis];
  for (const u of a.basis) for (const v of b.basis) {
    const c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(c[0], c[1], c[2]);
    if (l > 1e-6) axes.push(c.map(x => x / l));
  }
  const d = [b.c[0] - a.c[0], b.c[1] - a.c[1], b.c[2] - a.c[2]];
  let min = Infinity;
  for (const n of axes) {
    const r = (s: typeof a) => s.basis.reduce((acc, B, k) => acc + Math.abs(B[0] * n[0] + B[1] * n[1] + B[2] * n[2]) * s.h[k], 0);
    const pen = r(a) + r(b) - Math.abs(d[0] * n[0] + d[1] * n[1] + d[2] * n[2]);
    if (pen < min) min = pen; if (min <= 1e-4) return min;
  }
  return min;
}

/** penetration depth of any two solids (<= 0: apart or touching) */
export function solidDepth(a: SolidT, b: SolidT): number { return a.cuts.length || b.cuts.length ? polyDepth(a, b) : obbDepth(a, b); }
