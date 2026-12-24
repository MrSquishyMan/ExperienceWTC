// TOWER A: the masonry of B6 (El 242) and of B5's rooms and shafts, its openings and doors (v2.15.1; v2.15.3 anew from the strings alone).
//   data/tower_a/b6_walls.json (tools/plans/b6_walls.py; the sheets and what was read on them: docs/readings/b6_b5_architecture.md):
//   the plenum's 1'-0" double walls (6" block and 1" parging on its side, 2" insulation, 4" block), the core's 6" walls, 3" block round every column, the tower's outer
//   6" wall, the concrete bases, the lintels, the insulation under the plenum's roof; the doors: src/building/door_set.ts (A-A-6 rev 33).
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { polyPlate, type P2 } from '../gen/plate';
import { doorSet } from './door_set';
import data from '../../data/tower_a/b6_walls.json';

interface DoorDef { name: string; axis: string; n: number[]; m: number; w: number; h: number; base: number; curb: number; sill: number; hinge: number; swing: number; leaves: number; louvre: number; push: number; lip: number; src: string }
const D = data as unknown as { srcs: string[]; boxes: [number, number, number, number, number, number, string, number][]; prisms: { axis: string; n: number[]; pts: P2[]; kind: string; src: number }[]; polys: { pts: P2[]; bot: number; top: number; kind: string; src: number }[]; doors: DoorDef[] };
const IN = 1 / 12, MAT: Record<string, string> = { cmu: 'cmu', parge: 'concrete', insul: 'rigid_insul', concrete: 'concrete', edge: 'concrete', curb: 'concrete', lintel: 'steel_primer', grout: 'concrete' };

export function buildB6Walls(w: World): { notes: string[] } {
  for (const [x0, e0, z0, x1, e1, z1, kind, s] of D.boxes)
    w.solid({ c: [(x0 + x1) / 2, (yOf(e0) + yOf(e1)) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat: MAT[kind], src: D.srcs[s], tag: kind === 'edge' ? 'arch:b5:edge' : 'arch:b6w:' + kind });   // (edge: the roofs' concrete out to the walls' faces)
  // (block cut on a slant, round the bracing: a piece of the wall's own plane, as thick as its layer)
  for (const p of D.prisms) {
    const m = (p.n[0] + p.n[1]) / 2, r = Math.SQRT1_2, [O, X]: [V3, V3] = p.axis === 'x' ? [[0, 0, m], [1, 0, 0]] : p.axis === 'z' ? [[m, 0, 0], [0, 0, 1]] : [[m * r, 0, m * r], [r, 0, -r]];   // ('d': the northwest corner's, at 45 deg)
    polyPlate(w, O, X, [0, 1, 0], p.pts.map(q => [q[0], yOf(q[1])] as P2), p.n[1] - p.n[0], { mat: MAT[p.kind], src: D.srcs[p.src], tag: 'arch:b6w:' + p.kind, seams: 15 });
  }
  for (const p of D.polys) polyPlate(w, [0, yOf((p.bot + p.top) / 2), 0], [1, 0, 0], [0, 0, 1], p.pts, p.top - p.bot, { mat: MAT[p.kind], src: D.srcs[p.src], tag: 'arch:b6w:' + p.kind });
  for (const d of D.doors) door(w, d);
  return { notes: [`B6 and B5: ${D.boxes.length + D.prisms.length + D.polys.length} pieces of masonry, ${D.doors.length} doors`] };
}

/** a door in its buck (door_set.ts), over its concrete curb */
function door(w: World, q: DoorDef) {
  const X = q.axis === 'x', s = q.swing, face = (s > 0 ? q.n[1] : q.n[0]) + s * 0.5 * IN, deep = q.n[1] - q.n[0] + 1 * IN, y0 = yOf(q.base + q.curb), W = q.w / 2 + 0.5 * IN;
  const at = (u: number, y: number, d: number): V3 => X ? [q.m + u, y, face - s * d] : [face - s * d, y, q.m + u];
  if (q.curb) {
    const a = at(-W, yOf(q.base), 0.5 * IN), b = at(W, y0, deep - 0.5 * IN);
    w.solid({ c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], h: [Math.abs(a[0] - b[0]) / 2, Math.abs(a[1] - b[1]) / 2, Math.abs(a[2] - b[2]) / 2], mat: 'concrete', src: `${q.src}: the concrete curb under it, 8" high`, tag: 'arch:b6w:curb' });
  }
  const [, type, buck] = /door (\S+) \/ (\w+)/.exec(q.src)!, plenum = buck.startsWith('Z');
  // (the plenum's doors: the closer on the push side, its arms inside the deep buck: a beam's casing stands on the head of the one west of 501)
  doorSet(w, { o: at(0, y0, 0), along: X ? [1, 0, 0] : [0, 0, 1], into: X ? [0, 0, -s] : [-s, 0, 0], w: q.w, h: q.h, deep, sill: q.sill > 0, gasket: plenum || buck === 'Y', lip: q.lip, leaves: q.leaves as 1 | 2, hinge: q.hinge || 1,
    louvre: !!q.louvre, exit: !!q.push, closer: type === 'C-18' ? '' : plenum ? 'push' : 'pull', tight: q.name === 'Stair K-1', label: q.name, src: q.src });
}
