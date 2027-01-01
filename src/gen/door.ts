// Generator: a swinging door: its leaf with all that is fixed to it, and its closer's two arms.  Each of them is a group of dynamic solids about a pivot, built in a frame of
// its own (x across, y up, z along) in a world of its own, then carried by the pivot's place and yaw at every opening (v2.15.1; src/building/door_set.ts).
import type { V3 } from '../core/math';
import { turned, type World, type Solid } from '../world/world';

/** pieces that move as one */
/** press: v2.15.17, an exit device's crossbar on its levers: how far (radians, about the leaf's length through the group's pivot) it goes in when pushed.  The game shows it (WTCDoor); the page has it at rest */
/** roll: v2.19.0, a pair of lever handles on their spindle: how far (radians) they turn down about the leaf's thickness (the group's own x) when the leaf is opened, from either side */
export interface Mover { parts: { s: Solid; o: V3 }[]; at: (open: number) => { p: V3; yaw: number }; press?: number; roll?: number; /** v2.20.7 (the user: "thumb turn locks should move"): a dead bolt's thumbturn: how far (radians) it turns about the group's own x while the leaf is locked */ key?: number; /** v2.22.11 (the user: "toilet stalls should be lockable"): a slide bolt and the indicator that goes with it: how far (ft, in the group's own frame) it stands out of its place while the leaf is locked */ slide?: V3; /** v2.19.1: a coiled cord, its group's pivot at its fixed end a: its other end b (the building's frame) goes with the handle: it is drawn out and turned (the game; WTCDoor) */ cord?: { b: V3 }; /** v2.21.10 (the user: "button and glass move as one; the button should break the glass"): a piece a button breaks: it does not go in with the button: it turns by itself (`turns` about `axis`, through its pivot) and falls by `drop`, over the last part of the button's way (from `from`, 0 .. 1) */ snap?: { axis: V3; turns: number; from: number; drop?: V3 }; /** v2.19.1: an elevator car's own leaf: it stays shut while the hoistway's is opened with its key (Door.only) */ car?: boolean }
export interface Door {
  /** the leaf's first piece; hinge: its pivot at the leaf's foot; swing +1 / -1: which way it opens (rotation sign) */
  leaf: Solid; hinge: V3; closedYaw: number; swing: number; open: number; target: number; label: string;
  movers: Mover[];
  /** the leaf's own pieces (what the body meets, what E looks at) */
  parts: { s: Solid; o: V3 }[];
  /** a pair's other leaf: both open together */
  mate?: Door;
  /** v2.15.4: it has a closer: 3 seconds after it stands open it shuts by itself; reach: its leaf's width; held: how long it has stood open; shutting: by its closer, not by hand */
  closer?: boolean; reach?: number; held?: number; shutting?: boolean;
  /** v2.15.23 (the user: "click the lock to lock/unlock"): its key cylinder, in the leaf's own frame: its middle and the way it faces; keyed: it is locked: it opens
   *  from neither side, by knob or crossbar, until the cylinder unlocks it (v2.18.4, the user) */
  lock?: { at: V3; out: V3; /** v2.20.6: the same bolt's thumbturn or second cylinder, on the leaf's other face */ back?: V3; /** v2.20.8 (the user: "stair doors should be locked on non re-entry floors, but panic bars go around that obviously. they don't need a keyhole on the panic bar side only interior side with the knob"): an exit device's bar is on the other face: from there the leaf opens, locked or not */ bar?: true; /** v2.22.11: a toilet stall's slide bolt: worked by hand, from the side `out` points to alone, while the leaf is shut; the other side reads OCCUPIED */ latch?: true }; keyed?: boolean; /** v2.20.7: how far the thumbturn is round, 0 to 1 (the page: door_view.ts) */ thrown?: number;
  /** v2.15.23: no door but a valve's handwheel: E turns it, `turns` times about `axis` from shut to open (the game; the page has it at rest) */
  valve?: { axis: V3; turns: number; /** v2.17.2: 1: it is built as it stands open (on): a switch's or a breaker's handle */ rest?: 1; /** v2.18.2: a button: how far (ft) it goes in along `axis` instead of turning */ push?: number };
  /** v2.16.0: an elevator's door: its car's controls move it (src/gen/lift.ts), no hand; hold: STOP is pushed in: it stays where it is */
  lift?: boolean; /** v2.21.10: how much of its way it goes in a second (0.9 else): a freight elevator's panels and gate are slow */ rate?: number; hold?: boolean; /** v2.19.1: opened with the hoistway's key: the car's leaf stays */ only?: boolean; /** v2.19.13: the car's leaf alone goes: it stands away from this landing */ cab?: boolean;
  /** v2.17.0: a valve's or a switch's place in the plant (its state is kept by this name, so that it can act on other things: WTCPlant); normal: open (on) in ordinary running */
  plant?: { id: string; kind: 'valve' | 'switch' | 'breaker' | 'detector' | 'station' | 'reset' | /** v2.18.2: a motor's STOP (on: not pressed, the motor may run) and START */ 'stop' | 'start' | /** v2.19.1: a telephone's handset (on: lifted off) */ 'phone' | /** v2.20.13: a duct's access door */ 'access' | /** v2.20.16: a sprinkler riser's flow alarm: only looked at */ 'flow' | /** v2.19.8: a controller's set point (each press the next), the alarm panel's ACKNOWLEDGE and SILENCE keys */ 'set' | 'ack' | 'silence' | /** v2.21.10: a main breaker's PUSH TO TRIP */ 'trip' | /** v2.19.13: another of its keys (src/world/panel.ts) */ 'key'; system: string; normal: boolean };
  /** why it does not open ('' it opens) */
  locked: string;
}

/** the pieces of `from` (a world used as a workbench, its origin the pivot) as one moving group of `w` */
export function mover(w: World, from: World, at: Mover['at']): Mover {
  const { p, yaw } = at(0); let lead = -1; const parts: Mover['parts'] = [];
  for (const q of from.solids) {
    const s = w.solid({ c: q.c, h: q.h, axes: q.basis, cuts: q.cuts, mat: q.mat, collide: q.collide, seams: q.seams, dynamic: true, src: q.src, tag: q.tag, texel: q.texel });
    if (s.id >= 0) { if (lead < 0) lead = s.id; s.lead = lead; }
    s.own = s.basis; s.faces = q.faces; if (q.text) s.text = q.text; if (q.flat) s.flat = true; if (q.glass) { s.glass = true; s.occluder = false; } if (q.prof) s.prof = { ...q.prof }; parts.push({ s, o: q.c });
    s.c = carried(q.c, p, yaw); s.yaw = yaw; s.basis = turned(s.own, yaw);
  }
  return { parts, at };
}
export const carried = (o: V3, p: V3, yaw: number): V3 => { const c = Math.cos(yaw), s = Math.sin(yaw); return [p[0] + c * o[0] + s * o[2], p[1] + o[1], p[2] - s * o[0] + c * o[2]]; };

/** put the leaf and its arms where the opening says; `move` tells the renderer (World.moveSolid) */
export function placeDoor(d: Door, move?: (id: number, c: V3, yaw: number) => void) {
  for (const m of d.movers) {
    const { p, yaw } = m.at((m.car ? d.only : d.cab) ? 0 : d.open);
    for (const q of m.parts) { const c = carried(q.o, p, yaw); if (move && q.s.id >= 0) move(q.s.id, c, yaw); else { q.s.c = c; q.s.yaw = yaw; q.s.basis = turned(q.s.own, yaw); } }
  }
}
/** the door's key cylinder (its own, or its mate's): where it is now, the way it faces */
export function lockOf(d: Door): { door: Door; at: V3; out: V3; back: V3 | null } | null {
  const k = d.lock ? d : d.mate?.lock ? d.mate : null; if (!k) return null; const { p, yaw } = k.movers[0].at(k.open); return { door: k, at: carried(k.lock!.at, p, yaw), out: carried(k.lock!.out, [0, 0, 0], yaw), back: k.lock!.back ? carried(k.lock!.back, p, yaw) : null };
}
/** v2.22.11: whether the lock can be worked from there: a stall's bolt not from outside, nor while its door stands open */
export function lockWorks(d: Door, from: V3): boolean { const k = lockOf(d); return !!k && (!k.door.lock!.latch || k.door.open === 0 && (from[0] - k.at[0]) * k.out[0] + (from[2] - k.at[2]) * k.out[2] > 0); }
/** locked and shut, to one who stands at `from`: from either side, but that the bar of an exit device always lets one out (v2.20.8) */
export function lockedShut(d: Door, from?: V3): boolean { const k = lockOf(d); if (!k?.door.keyed || d.open !== 0) return false; return !(k.door.lock!.bar && from && (from[0] - k.at[0]) * k.out[0] + (from[2] - k.at[2]) * k.out[2] < 0); }
/** open it, or close it; a pair's leaves together */
export function useDoor(d: Door, from?: V3) { if (d.locked || d.valve || d.lift || lockedShut(d, from) && d.target < 0.5) return; const t = d.target > 0.5 ? 0 : 1; for (const q of d.mate ? [d, d.mate] : [d]) { q.target = t; q.held = 0; q.shutting = false; } }

/** the closers' time (the user, v2.15.4: "doors with these things auto close. you can just make it close after 3 sec") */
export const CLOSER = 3;
/** one step of a door: it swings to where it is told; with a closer it shuts CLOSER seconds after it stands open.  body: the feet; it waits while the body is where the leaf (or its mate's) comes by.  -> did it move */
export function stepDoor(d: Door, dt: number, body: V3 | null): boolean {
  const inWay = () => !!body && (d.mate ? [d, d.mate] : [d]).some(q => Math.hypot(body[0] - q.hinge[0], body[2] - q.hinge[2]) < (q.reach ?? 3) + 1 && Math.abs(body[1] - q.hinge[1]) < 7);
  if (d.hold) return false;
  if (d.closer && d.target === 1 && d.open === 1) {
    d.held = (d.held ?? 0) + dt;
    if (d.held >= CLOSER && !inWay()) { d.target = 0; d.held = 0; d.shutting = true; }
  }
  if (d.open === d.target || d.shutting && inWay()) return false;
  d.open += Math.sign(d.target - d.open) * Math.min(Math.abs(d.target - d.open), dt * (d.rate ?? 0.9));
  if (d.open === d.target) d.shutting = false;
  return true;
}
