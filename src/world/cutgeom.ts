// Cut solids: an oriented box trimmed by up to MAX_CUTS planes (in the solid's own frame; the part with n·p <= d is kept).  A plate's
// tapered end, a mitred corner, a sector of a pipe wall, a plate cut round a hole: all exact, with no steps and no gaps.
// The faces of a cut solid: the box's six faces, each clipped by the cuts (a face cut away entirely is not built), and one face per cut.
import type { V3 } from '../core/math';

export type Plane = [number, number, number, number];
export const MAX_CUTS = 25;   // (v2.15.1: 4 before; a turned piece of 24 sides in one solid.  cut once more where an arm joins it.  The faces mask holds 6 + 25 bits)

const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };

/** keep the part of a convex polygon with n·p <= d */
export function clipPoly(poly: V3[], p: Plane): V3[] {
  const out: V3[] = [], n: V3 = [p[0], p[1], p[2]];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const da = dot(n, a) - p[3], db = dot(n, b) - p[3];
    if (da <= 0) out.push(a);
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); }
  }
  return out;
}

/** the six box planes as cuts */
const boxPlanes = (h: V3): Plane[] => [[1, 0, 0, h[0]], [-1, 0, 0, h[0]], [0, 1, 0, h[1]], [0, -1, 0, h[1]], [0, 0, 1, h[2]], [0, 0, -1, h[2]]];

/** the frame of a cut face: u, v in its plane with u × v = n (outward) */
export function cutFrame(n: V3): { u: V3; v: V3 } {
  const a: V3 = Math.abs(n[0]) < 0.6 ? [1, 0, 0] : Math.abs(n[1]) < 0.6 ? [0, 1, 0] : [0, 0, 1];
  const u = norm(cross(a, n)), v = cross(n, u);
  return { u, v };
}

export function polyArea(poly: V3[]): number {
  let s: V3 = [0, 0, 0];
  for (let i = 1; i + 1 < poly.length; i++) { const c = cross([poly[i][0] - poly[0][0], poly[i][1] - poly[0][1], poly[i][2] - poly[0][2]], [poly[i + 1][0] - poly[0][0], poly[i + 1][1] - poly[0][1], poly[i + 1][2] - poly[0][2]]); s = [s[0] + c[0], s[1] + c[1], s[2] + c[2]]; }
  return Math.hypot(s[0], s[1], s[2]) / 2;
}

export interface CutFace { k: number; poly: V3[]; n: V3; u: V3; v: V3; u0: number; u1: number; v0: number; v1: number }

/** face k of a (cut) solid in its local frame, counter-clockwise seen from outside; null when cut away.
 *  k 0..5: the box faces (+x, -x, +y, -y, +z, -z); 6 + j: cut j.  (u, v, extents: the face's chart frame) */
export function solidFace(h: V3, cuts: Plane[], k: number): CutFace | null {
  let poly: V3[], n: V3, u: V3, v: V3;
  if (k < 6) {
    const ax = k >> 1, sg = k & 1 ? -1 : 1;
    const ua = ax === 0 ? 2 : 0, va = ax === 1 ? 2 : 1;
    n = [0, 0, 0]; n[ax] = sg; u = [0, 0, 0]; u[ua] = 1; v = [0, 0, 0]; v[va] = 1;
    poly = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as [number, number][]).map(([a, b]) => { const p: V3 = [0, 0, 0]; p[ax] = sg * h[ax]; p[ua] = a * h[ua]; p[va] = b * h[va]; return p; });
    if (dot(cross(u, v), n) < 0) poly.reverse();
    for (const c of cuts) { poly = clipPoly(poly, c); if (poly.length < 3) return null; }
  } else {
    const c = cuts[k - 6]; n = [c[0], c[1], c[2]];
    ({ u, v } = cutFrame(n));
    const o: V3 = [n[0] * c[3], n[1] * c[3], n[2] * c[3]], L = 4 * Math.hypot(h[0], h[1], h[2]) + 1;
    poly = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as [number, number][]).map(([a, b]) => [o[0] + (u[0] * a + v[0] * b) * L, o[1] + (u[1] * a + v[1] * b) * L, o[2] + (u[2] * a + v[2] * b) * L] as V3);
    for (const p of boxPlanes(h)) { poly = clipPoly(poly, p); if (poly.length < 3) return null; }
    for (let j = 0; j < cuts.length; j++) if (j !== k - 6) { poly = clipPoly(poly, cuts[j]); if (poly.length < 3) return null; }
  }
  if (polyArea(poly) < 1e-7) return null;
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (const p of poly) { const a = dot(p, u), b = dot(p, v); u0 = Math.min(u0, a); u1 = Math.max(u1, a); v0 = Math.min(v0, b); v1 = Math.max(v1, b); }
  return { k, poly, n, u, v, u0, u1, v0, v1 };
}

/** all faces of a solid (local), built or not */
export function solidFaces(h: V3, cuts: Plane[]): (CutFace | null)[] {
  const out: (CutFace | null)[] = [];
  for (let k = 0; k < 6 + cuts.length; k++) out.push(solidFace(h, cuts, k));
  return out;
}

/** a cut given in world terms: keep the side of the plane through `p` (world) whose outward normal is `n` (world, pointing away
 *  from what is kept), expressed in the frame of a solid centred at c with basis B */
export function worldCut(c: V3, B: [V3, V3, V3], p: V3, n: V3): Plane {
  const nn = norm(n), ln: V3 = [dot(nn, B[0]), dot(nn, B[1]), dot(nn, B[2])];
  const lp: V3 = [dot([p[0] - c[0], p[1] - c[1], p[2] - c[2]], B[0]), dot([p[0] - c[0], p[1] - c[1], p[2] - c[2]], B[1]), dot([p[0] - c[0], p[1] - c[1], p[2] - c[2]], B[2])];
  return [ln[0], ln[1], ln[2], dot(ln, lp)];
}
