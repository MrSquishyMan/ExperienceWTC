// TOWER A, B6 to B1 (v2.22.11; B1: v2.23.1): "dustproof concrete", the finish schedule's floor wherever no tile lies (A-A-4 rev 19: the mechanical rooms, corridors, stairs, closets, plenums and storage of every level below grade).
//   The user, 2027-01-01: "The Floor is dustproof concrete, so its been smooth over and is more polished so its sweepable. this technically is what most of the floors should be in the basement. just the top 1" of each slab would be converted to it".
//   So: the top of every floor slab, its bands, raised floors and ramps has the finish (the slab under it, its edges and undersides stay as cast); not the pits, the troughs under a floor, the curbs, the machines' pads (painted) nor B5's casings.
import type { Solid, World } from '../world/world';
import { dirToWorld } from '../world/world';
import type { V3 } from '../core/math';
const FLOOR = /^arch:(fdn:slab|b5:slab|b[1-4]:(slab|band|corner|pad|ramp|edge)|b[12]c:finish)$/, CAST = new Set(['slab', 'slab_trowel', 'concrete']), TOPS = [242, 253, 264, 264.5, 274, 274.5, 283.83, 284, 284.5, 293.83, 294];
export function dustproof(w: World): string {
  let n = 0, a = 0;
  for (const s of w.solids as Solid[]) {
    if (!FLOOR.test(s.tag) || !CAST.has(s.mat)) continue; const up: V3[] = [];
    if (s.basis[1][1] > 0.999) { if (TOPS.some(t => Math.abs(s.c[1] + s.h[1] + 302 - t) < 0.02)) up.push([0, 1, 0]); }
    for (const c of s.cuts) { const d = dirToWorld(s, [c[0], c[1], c[2]]); if (d[1] > 0.9 && d[1] < 0.9999) up.push(d); }   // (a ramp's slope)
    if (!up.length) continue; s.paint = [...(s.paint ?? []), { mat: 'dustproof', dirs: up }]; n++; a += 4 * s.h[0] * s.h[2];
  }
  return `Dustproof concrete: ${n} pieces of floor, ${Math.round(a)} sq ft`;
}
