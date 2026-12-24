// Generator: a swinging door: its leaf with all that is fixed to it, and its closer's two arms.  Each of them is a group of dynamic solids about a pivot, built in a frame of
// its own (x across, y up, z along) in a world of its own, then carried by the pivot's place and yaw at every opening (v2.15.1; src/building/door_set.ts).
import type { V3 } from '../core/math';
import { turned, type World, type Solid } from '../world/world';

/** pieces that move as one */
export interface Mover { parts: { s: Solid; o: V3 }[]; at: (open: number) => { p: V3; yaw: number } }
export interface Door {
  /** the leaf's first piece; hinge: its pivot at the leaf's foot; swing +1 / -1: which way it opens (rotation sign) */
  leaf: Solid; hinge: V3; closedYaw: number; swing: number; open: number; target: number; label: string;
  movers: Mover[];
  /** the leaf's own pieces (what the body meets, what E looks at) */
  parts: { s: Solid; o: V3 }[];
  /** a pair's other leaf: both open together */
  mate?: Door;
  /** why it does not open ('' it opens) */
  locked: string;
}

/** the pieces of `from` (a world used as a workbench, its origin the pivot) as one moving group of `w` */
export function mover(w: World, from: World, at: Mover['at']): Mover {
  const { p, yaw } = at(0); let lead = -1; const parts: Mover['parts'] = [];
  for (const q of from.solids) {
    const s = w.solid({ c: q.c, h: q.h, axes: q.basis, cuts: q.cuts, mat: q.mat, collide: q.collide, seams: q.seams, dynamic: true, src: q.src, tag: q.tag, texel: q.texel });
    if (s.id >= 0) { if (lead < 0) lead = s.id; s.lead = lead; }
    s.own = s.basis; s.faces = q.faces; parts.push({ s, o: q.c });
    s.c = carried(q.c, p, yaw); s.yaw = yaw; s.basis = turned(s.own, yaw);
  }
  return { parts, at };
}
const carried = (o: V3, p: V3, yaw: number): V3 => { const c = Math.cos(yaw), s = Math.sin(yaw); return [p[0] + c * o[0] + s * o[2], p[1] + o[1], p[2] - s * o[0] + c * o[2]]; };

/** put the leaf and its arms where the opening says; `move` tells the renderer (World.moveSolid) */
export function placeDoor(d: Door, move?: (id: number, c: V3, yaw: number) => void) {
  for (const m of d.movers) {
    const { p, yaw } = m.at(d.open);
    for (const q of m.parts) { const c = carried(q.o, p, yaw); if (move && q.s.id >= 0) move(q.s.id, c, yaw); else { q.s.c = c; q.s.yaw = yaw; q.s.basis = turned(q.s.own, yaw); } }
  }
}
/** open it, or close it; a pair's leaves together */
export function useDoor(d: Door) { if (d.locked) return; const t = d.target > 0.5 ? 0 : 1; d.target = t; if (d.mate) d.mate.target = t; }
