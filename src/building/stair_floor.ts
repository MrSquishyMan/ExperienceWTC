// The slabs inside the enclosed stairwells, painted (v2.20.7; the user: "as you go up and enclose the stairwells, you may paint the concrete floor to match the color and have the appropriate stripe for egress"): the landings' grey, and
// the luminous line from the flight below to the flight up (v2.20.8, the user: to a door only at an actual exit floor).  Where: tools/plans/stair_floor.py -> data/tower_a/stair_floor.json (B6, B5, B4 so far: the storeys whose walls stand).
import D from '../../data/tower_a/stair_floor.json';
import { yOf } from '../core/units';
import type { World } from '../world/world';
const COAT = 0.055 / 12, FILM = 0.055 / 12;
export function buildStairFloors(w: World): { notes: string[] } {
  let sq = 0;
  for (const r of D.rooms) {
    const id = /J-4/.test(r.name) ? 'J4' : '3', y = yOf(r.el), lay = ([x0, z0, x1, z1]: number[], a: number, b: number, mat: string, tag: string, what: string) => w.solid({ c: [(x0 + x1) / 2, y + (a + b) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (b - a) / 2, (z1 - z0) / 2], mat, tag: `arch:stair:${id}:${tag}`, texel: 1 / 8, collide: false, src: `the user, 2026-12-29: ${r.name}: ${what}` });
    for (const q of r.rects) { lay(q, 0, COAT, 'stair_grey', 'coat', 'the floor inside the stair painted as its landings are'); sq += (q[2] - q[0]) * (q[3] - q[1]); }
    for (const q of r.lines) lay(q, COAT, COAT + FILM, 'glow_paint', 'line', 'luminous paint: the line from flight to flight, 8" wide as on the landings (its way ASSUMED)');
  }
  return { notes: [`the stairwells' floors at B6, B5 and B4: ${sq.toFixed(0)} sq ft of paint, the luminous lines to the flights`] };
}
