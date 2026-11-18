// Generator: a swinging door leaf.  The leaf is a dynamic solid hinged on one jamb; it is traced live (its shadow moves with it)
// and carries its own lightmap charts, re-lit wherever it stands.
import type { V3 } from '../core/math';
import type { World, Solid } from '../world/world';

export interface Door { leaf: Solid; hinge: V3; closedYaw: number; swing: number; open: number; target: number; width: number; thick: number; height: number; label: string }

/**
 * @param hinge  hinge axis point at the floor (on the face of the wall the door swings away from)
 * @param dirClosed yaw such that the leaf's local +z runs from the hinge to the latch when closed
 * @param swing  +1 / -1: which way it opens (rotation sign)
 */
export function swingDoor(world: World, o: { hinge: V3; closedYaw: number; swing: 1 | -1; width: number; height: number; thick: number; undercut: number; mat: string; src: string; label: string }): Door {
  const leaf = world.solid({ c: [0, 0, 0], h: [o.thick / 2, o.height / 2, o.width / 2], mat: o.mat, dynamic: true, src: o.src, tag: 'door' });
  const d: Door = { leaf, hinge: [o.hinge[0], o.hinge[1] + o.undercut, o.hinge[2]], closedYaw: o.closedYaw, swing: o.swing, open: 0, target: 0, width: o.width, thick: o.thick, height: o.height, label: o.label };
  placeDoor(d);
  return d;
}

export function doorPose(d: Door, open: number): { c: V3; yaw: number } {
  const yaw = d.closedYaw + d.swing * open * (Math.PI / 2);
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const lx = -d.swing * d.thick / 2, lz = d.width / 2;   // the leaf's centre from the hinge, in its own frame (it stands on the side it swings to)
  return { c: [d.hinge[0] + c * lx + s * lz, d.hinge[1] + d.height / 2, d.hinge[2] - s * lx + c * lz], yaw };
}
export function placeDoor(d: Door) { const p = doorPose(d, d.open); d.leaf.c = p.c; d.leaf.yaw = p.yaw; }
