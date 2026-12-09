// The polygon the mesher draws for face k of a solid (local coordinates), or null when there is nothing to draw.  Kept apart from
// the mesher (no three.js) so the offline checks test the very function the mesher uses.
import type { Solid } from '../world/world';
import type { CutFace } from '../world/cutgeom';
import { FACE_UV } from '../light/prepare';
import type { V3 } from '../core/math';

/** cf: the solid's cut faces (prepare's cutFaces entry), null for a solid without cuts */
export function meshFacePoly(s: Solid, k: number, cf: (CutFace | null)[] | null): V3[] | null {
  if (cf) {
    // a box face the cuts take away whole (a sloped plate's top, cut to an edge) has no polygon: nothing is drawn.  v2.0.19 and
    // before drew the uncut box face there: full-size stray rectangles (the strips over the wing plates, hairlines round the trusses)
    const f = cf[k]; return f ? f.poly : null;
  }
  if (k >= 6) return null;
  const ax = k >> 1, sg = k & 1 ? -1 : 1, [ua, va] = FACE_UV[ax];
  const poly = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as [number, number][]).map(([cu, cv]) => { const l: V3 = [0, 0, 0]; l[ax] = sg * s.h[ax]; l[ua] = cu * s.h[ua]; l[va] = cv * s.h[va]; return l; });
  const tL: V3 = [0, 0, 0], bL: V3 = [0, 0, 0], nL: V3 = [0, 0, 0]; tL[ua] = 1; bL[va] = 1; nL[ax] = sg;
  const c = [tL[1] * bL[2] - tL[2] * bL[1], tL[2] * bL[0] - tL[0] * bL[2], tL[0] * bL[1] - tL[1] * bL[0]];
  if (c[0] * nL[0] + c[1] * nL[1] + c[2] * nL[2] < 0) poly.reverse();
  return poly;
}
