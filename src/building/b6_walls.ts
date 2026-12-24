// TOWER A: the masonry of B6 (El 242) and of B5's rooms and shafts, its openings and doors (v2.15.1).
//   data/tower_a/b6_walls.json (tools/plans/b6_walls.py; the sheets and what was read on them: docs/readings/b6_b5_architecture.md):
//   the plenum's 1'-0" double walls (6" block and 1" parging on its side, 2" insulation, 4" block), the core's 6" walls, 3" block round every column, the tower's outer
//   6" wall, the concrete bases, the lintels, the insulation under the plenum's roof; the doors: flush hollow metal in pressed bucks (A-A-6 rev 33, bucks P, Y, Z).
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { polyPlate, type P2 } from '../gen/plate';
import { swingDoor, type Door, type LeafPart } from '../gen/door';
import data from '../../data/tower_a/b6_walls.json';

interface DoorDef { name: string; axis: string; n: number[]; m: number; w: number; h: number; base: number; curb: number; sill: number; hinge: number; swing: number; leaves: number; louvre: number; push: number; locked: string; src: string }
const D = data as unknown as { srcs: string[]; boxes: [number, number, number, number, number, number, string, number][]; polys: { pts: P2[]; bot: number; top: number; kind: string; src: number }[]; doors: DoorDef[] };
const IN = 1 / 12, MAT: Record<string, string> = { cmu: 'cmu', parge: 'concrete', insul: 'rigid_insul', concrete: 'concrete', lintel: 'steel_primer' };

export function buildB6Walls(w: World): { notes: string[] } {
  for (const [x0, e0, z0, x1, e1, z1, kind, s] of D.boxes)
    w.solid({ c: [(x0 + x1) / 2, (yOf(e0) + yOf(e1)) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat: MAT[kind], src: D.srcs[s], tag: 'arch:b6w:' + kind });
  for (const p of D.polys) polyPlate(w, [0, yOf((p.bot + p.top) / 2), 0], [1, 0, 0], [0, 0, 1], p.pts, p.top - p.bot, { mat: MAT[p.kind], src: D.srcs[p.src], tag: 'arch:b6w:' + p.kind });
  for (const d of D.doors) door(w, d);
  return { notes: [`B6 and B5: ${D.boxes.length + D.polys.length} pieces of masonry, ${D.doors.length} doors (${D.doors.filter(d => d.locked).length} locked: what is behind them is not built)`] };
}

/** a door in its buck.  In the wall's frame: u along it from the opening's middle, d from the buck's face on the side the leaf opens to */
function door(w: World, q: DoorDef) {
  const X = q.axis === 'x', s = q.swing, face = (s > 0 ? q.n[1] : q.n[0]) + s * 0.5 * IN, deep = q.n[1] - q.n[0] + 1 * IN, y0 = q.base + q.curb, W = q.w / 2, T = y0 + q.h;
  const at = (u: number, e: number, d: number): V3 => X ? [q.m + u, yOf(e), face - s * d] : [face - s * d, yOf(e), q.m + u];
  const box = (u0: number, e0: number, d0: number, u1: number, e1: number, d1: number, mat: string, what: string, tag = 'arch:b6w:buck') => {
    const a = at(u0, e0, d0), b = at(u1, e1, d1);
    w.solid({ c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], h: [Math.abs(a[0] - b[0]) / 2, Math.abs(a[1] - b[1]) / 2, Math.abs(a[2] - b[2]) / 2], mat, src: `${q.src}: ${what}`, tag });
  };
  if (q.curb) box(-W - 0.5 * IN, q.base, 0.5 * IN, W + 0.5 * IN, y0, deep - 0.5 * IN, 'concrete', `the concrete curb under it, ${Math.round(q.curb * 12)}" high`, 'arch:b6w:curb');
  const B = 'its buck, pressed steel, 1/2" proud of the wall, a 2" rebate for the leaf and a stop 5/8" deep (A-A-6)', lip = 1.25 * IN, t = 0.5 * IN, st = 0.625 * IN;
  for (const [d0, d1] of [[0, t], [deep - t, deep]]) {   // what laps over the wall's two faces
    for (const k of [-1, 1]) box(k * W, y0, d0, k * (W + lip), T, d1, 'hm_door', B);
    box(-W - lip, T, d0, W + lip, T + lip, d1, 'hm_door', B);
  }
  for (const k of [-1, 1]) { box(k * W, y0, t, k * (W + t), T, deep - t, 'hm_door', B); box(k * (W - st), y0 + q.sill, 2 * IN, k * W, T - st, 3.75 * IN, 'hm_door', B); }
  box(-W - t, T, t, W + t, T + t, deep - t, 'hm_door', B); box(-W, T - st, 2 * IN, W, T, 3.75 * IN, 'hm_door', B);
  if (q.sill) { box(-W, y0, 0, W, y0 + t, 2 * IN, 'hm_door', B + ', its sill'); box(-W, y0, 2 * IN, W, y0 + q.sill, deep, 'hm_door', B + ', its sill, 1 1/4" high, gasketed'); }
  // the leaves
  const thick = 1.75 * IN, under = q.sill ? t + 1 / 8 * IN : 3 / 8 * IN, high = q.h - under - 1 / 8 * IN, wide = q.w / q.leaves - 1 / 8 * IN, mates: Door[] = [];
  for (const h of q.leaves === 2 ? [-1, 1] : [q.hinge]) {
    const dir: [number, number] = X ? [-h, 0] : [0, -h], yaw = Math.atan2(dir[0], dir[1]), out: [number, number] = X ? [0, s] : [s, 0];   // toward the latch; the side it opens to
    const swing = Math.cos(yaw) * out[0] - Math.sin(yaw) * out[1] > 0 ? 1 : -1, H = at(h * (W - 1 / 16 * IN), y0, 0.25 * IN), parts: LeafPart[] = [];
    // (in the leaf's frame: across it, x = 0 its face on the side it opens to, -swing * thick the other)
    const ap = (x0: number, x1: number, e0: number, e1: number, z0: number, z1: number, mat: string, what: string) => { const a = -swing * x0, b = -swing * x1; parts.push({ o: [(a + b) / 2, (e0 + e1) / 2, (z0 + z1) / 2], h: [Math.abs(a - b) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat, src: `${q.src}: ${what}` }); };
    const K = 3.1, kz = wide - 2.75 * IN, KN = 'its knob (ASSUMED make: the hardware sets are not on the sheets)';
    ap(-1.9 * IN, -0.001, K - 1.1 * IN, K + 1.1 * IN, kz - 1.1 * IN, kz + 1.1 * IN, 'steel', KN);
    if (q.push) { const P = 'its exit bar, on the side one leaves by (RULES 29; ASSUMED make)'; ap(thick + 0.001, thick + 2.2 * IN, 3.2, 3.2 + 2.4 * IN, 3 * IN, 6 * IN, 'steel', P); ap(thick + 0.001, thick + 2.2 * IN, 3.2, 3.2 + 2.4 * IN, wide - 6 * IN, wide - 3 * IN, 'steel', P); ap(thick + 1.2 * IN, thick + 2.2 * IN, 3.2 + 0.6 * IN, 3.2 + 1.8 * IN, 6 * IN, wide - 6 * IN, 'steel', P); }
    else ap(thick + 0.001, thick + 1.9 * IN, K - 1.1 * IN, K + 1.1 * IN, kz - 1.1 * IN, kz + 1.1 * IN, 'steel', KN);
    if (q.louvre) for (const side of [0, 1]) for (let i = 0; i < 6; i++)   // 1'-0" high, 6" from the sides, 1'-0" over the floor (type C)
      ap(side ? thick + 0.001 : -0.4 * IN, side ? thick + 0.4 * IN : -0.001, 1 + i * 2 * IN, 1 + i * 2 * IN + 1.2 * IN, 6 * IN, wide - 6 * IN, 'hm_door', 'its louvre\'s slats');
    mates.push(swingDoor(w, { hinge: H, closedYaw: yaw, swing, width: wide, height: high, thick, undercut: under, mat: 'hm_door', src: `${q.src}: the leaf, flush hollow metal, 1 3/4"`, label: q.name, tag: 'arch:door', locked: q.locked, parts }));
  }
  if (mates.length === 2) { mates[0].mate = mates[1]; mates[1].mate = mates[0]; }
}
