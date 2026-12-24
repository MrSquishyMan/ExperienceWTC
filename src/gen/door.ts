// Generator: a swinging door leaf.  The leaf is a dynamic solid hinged on one jamb, with what is fixed to it (knobs, a push bar, a louvre's slats) moving along.
// v2.15.1: the hardware as parts, pairs, locked doors (src/building/b6_walls.ts); the hinge's axis on the leaf's face on the side it opens to: a leaf standing
// open stands inside its opening, clear of the jamb.
import type { V3 } from '../core/math';
import type { World, Solid } from '../world/world';

export interface Door {
  leaf: Solid; hinge: V3; closedYaw: number; swing: number; open: number; target: number; width: number; thick: number; height: number; label: string;
  /** what moves with the leaf: each solid's middle from the hinge, in the leaf's frame (x across it, z from the hinge to the latch) */
  parts: { s: Solid; o: V3 }[];
  /** a pair's other leaf: both open together */
  mate?: Door;
  /** why it does not open ('' it opens) */
  locked: string;
}
/** a part of a leaf: its middle `o` (as Door.parts) and its half sizes */
export interface LeafPart { o: V3; h: V3; mat: string; src: string }

/**
 * @param hinge  the hinge's axis at the floor, on the leaf's face on the side it opens to
 * @param closedYaw such that the leaf's local +z runs from the hinge to the latch when closed
 * @param swing  +1 / -1: which way it opens (rotation sign)
 */
export function swingDoor(world: World, o: { hinge: V3; closedYaw: number; swing: 1 | -1; width: number; height: number; thick: number; undercut: number; mat: string; src: string; label: string; tag: string; locked?: string; parts?: LeafPart[] }): Door {
  const make = (h: V3, mat: string, src: string) => world.solid({ c: [0, 0, 0], h, mat, dynamic: true, src, tag: o.tag });
  const leaf = make([o.thick / 2, o.height / 2, o.width / 2], o.mat, o.src);
  const d: Door = { leaf, hinge: [o.hinge[0], o.hinge[1] + o.undercut, o.hinge[2]], closedYaw: o.closedYaw, swing: o.swing, open: 0, target: 0, width: o.width, thick: o.thick, height: o.height, label: o.label, locked: o.locked ?? '',
    parts: [{ s: leaf, o: [-o.swing * o.thick / 2, o.height / 2, o.width / 2] }, ...(o.parts ?? []).map(p => ({ s: make(p.h, p.mat, p.src), o: p.o }))] };
  placeDoor(d);
  world.doors.push(d);
  return d;
}

/** put the leaf and its parts where its opening says; `move` tells the renderer (World.moveSolid) */
export function placeDoor(d: Door, move?: (id: number, c: V3, yaw: number) => void) {
  const yaw = d.closedYaw + d.swing * d.open * (Math.PI / 2), c = Math.cos(yaw), s = Math.sin(yaw);
  for (const p of d.parts) {
    const w: V3 = [d.hinge[0] + c * p.o[0] + s * p.o[2], d.hinge[1] + p.o[1], d.hinge[2] - s * p.o[0] + c * p.o[2]];
    if (move && p.s.id >= 0) move(p.s.id, w, yaw);
    else { p.s.c = w; p.s.yaw = yaw; p.s.basis = [[c, 0, -s], [0, 1, 0], [s, 0, c]]; }
  }
}
/** open it, or close it; a pair's leaves together */
export function useDoor(d: Door) { if (d.locked) return; const t = d.target > 0.5 ? 0 : 1; d.target = t; if (d.mate) d.mate.target = t; }
