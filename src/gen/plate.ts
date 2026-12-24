// Generator: a plate (or any prism) from a convex polygon.  The polygon lies in the plane through O spanned by the orthonormal X, V;
// the plate is `t` thick about that plane (along X × V).  Built as one solid: the polygon's bounding box, trimmed by a cut for every
// polygon edge that is not one of the box's (src/world/cutgeom.ts): tapers, mitres, sectors, chords, all exact, in one piece.
import type { V3 } from '../core/math';
import { FACE, type Solid, type World } from '../world/world';
import { MAX_CUTS, type Plane } from '../world/cutgeom';

export type P2 = [number, number];

/** keep the part of a 2D convex polygon with n·p <= c */
export function clip2(poly: P2[], n: P2, c: number): P2[] {
  const out: P2[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], da = n[0] * a[0] + n[1] * a[1] - c, db = n[0] * b[0] + n[1] * b[1] - c;
    if (da <= 0) out.push(a);
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}

export interface PlateOpts { mat: string; src: string; tag: string; faces?: number; texel?: number; seams?: number; paint?: { mat: string; dirs: V3[] }[] }

export function polyPlate(w: World, O: V3, X: V3, V: V3, poly: P2[], t: number, o: PlateOpts): Solid | false {
  // drop repeated points
  const P = poly.filter((p, i) => { const q = poly[(i + 1) % poly.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6; });
  if (P.length < 3) return false;
  let area = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; area += a[0] * b[1] - b[0] * a[1]; }
  if (Math.abs(area) < 1e-8) return false;
  const ccw = area > 0;
  const x0 = Math.min(...P.map(p => p[0])), x1 = Math.max(...P.map(p => p[0])), y0 = Math.min(...P.map(p => p[1])), y1 = Math.max(...P.map(p => p[1]));
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, eps = 1e-6;
  const cuts: Plane[] = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length];
    const onBox = (Math.abs(a[0] - b[0]) < eps && (Math.abs(a[0] - x0) < eps || Math.abs(a[0] - x1) < eps)) || (Math.abs(a[1] - b[1]) < eps && (Math.abs(a[1] - y0) < eps || Math.abs(a[1] - y1) < eps));
    if (onBox) continue;
    // outward normal of edge a->b
    let n: P2 = ccw ? [b[1] - a[1], a[0] - b[0]] : [a[1] - b[1], b[0] - a[0]];
    const l = Math.hypot(n[0], n[1]); n = [n[0] / l, n[1] / l];
    cuts.push([n[0], n[1], 0, n[0] * (a[0] - cx) + n[1] * (a[1] - cy)]);
  }
  if (cuts.length > MAX_CUTS) throw new Error(`polygon with ${cuts.length} slanted edges (${o.src})`);
  const Z: V3 = [X[1] * V[2] - X[2] * V[1], X[2] * V[0] - X[0] * V[2], X[0] * V[1] - X[1] * V[0]];
  const c: V3 = [O[0] + X[0] * cx + V[0] * cy, O[1] + X[1] * cx + V[1] * cy, O[2] + X[2] * cx + V[2] * cy];
  return w.solid({ c, h: [(x1 - x0) / 2, (y1 - y0) / 2, t / 2], axes: [X, V, Z], cuts, mat: o.mat, faces: o.faces ?? FACE.ALL, src: o.src, tag: o.tag, texel: o.texel, seams: o.seams, paint: o.paint });
}
