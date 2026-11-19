// TOWER A — B6 + B5 (Sub-Levels 5 and 4), ARCHITECTURAL: walls.
// Source: the user's Revit layout A-A-8 "Sub-Level No.5 Floor Plan" (TowerA_Architectural.rvt, v2.0.7), read off its vector PDF
// (tools/plans/rvt_walls.py -> data/tower_a/b6_walls.json): cut outlines filled with the masonry hatch = CMU walls (the perimeter
// columns boxed in CMU, the two west walls with the chase between them, the core and plenum walls, the rooms by the elevator pit);
// the mid-grey hatch = concrete encasement.  Unhatched enclosed spaces are voids (chases).
// B6 and B5 are one double-height level: a wall stands on the B6 slab (El 242) and rises to whatever structure is over it (a B5 roof,
// a beam's casing, the B4 slab): the wall is cut into pieces under each.
import walls from '../../data/tower_a/b6_walls.json';
import cols0 from '../../data/tower_a/b6b5_rvt.json';
import { yOf } from '../core/units';
import { FACE, boxMinMax, solidAABB, type World } from '../world/world';
import { planCells, type R4 } from '../gen/plan';

const FOOT = 105.6;   // the tower's footprint (the exterior wall's outer face, 105.36): walls outside it are subgrade rooms (not this round)

export function buildTowerA_B6B5_arch(w: World) {
  const notes: string[] = [];
  const Y = yOf, base = 242;
  // what stands through the walls: every column and pipe post
  const cols: R4[] = [...cols0.perimeter_columns, ...cols0.core_columns, ...cols0.intermediate_columns].map(c => [c.x - c.sx / 2, c.z - c.sz / 2, c.x + c.sx / 2, c.z + c.sz / 2]);
  const posts: R4[] = cols0.pipe_posts.map(p => [p.x - 2 / 12, p.z - 2 / 12, p.x + 2 / 12, p.z + 2 / 12]);
  // the structure over the level: slabs and casings whose underside is above the floor
  const over = w.solids.filter(s => /^(slab|casing):b[54]/.test(s.tag)).map(s => { const b = solidAABB(s); return { r: [b.min[0], b.min[2], b.max[0], b.max[2]] as R4, y: b.min[1] }; })
    .filter(o => o.y > Y(base + 1));
  let n = 0, skipped = 0;
  // all the pieces read off the sheet merged into as few rectangles as the plan allows (columns and posts cut out)
  const inside = (r: number[]) => Math.max(Math.abs(r[0]), Math.abs(r[2]), Math.abs(r[1]), Math.abs(r[3])) <= FOOT;
  skipped = walls.wall.filter(r => !inside(r)).length + walls.encasement.filter(r => !inside(r)).length;
  const merged = planCells([
    ...walls.wall.filter(inside).map(r => ({ r: r as R4, cls: 'wall' })), ...walls.encasement.filter(inside).map(r => ({ r: r as R4, cls: 'encasement' })),
    ...cols.map(c => ({ r: c, cls: 'K' })), ...posts.map(c => ({ r: c, cls: 'K' })),
  ]);
  for (const kind of ['wall', 'encasement']) {
    for (const r of merged.get(kind) ?? []) {
      // the wall's plan, less the columns and posts through it, cut under each piece of structure over it
      const ov = over.filter(o => o.r[0] < r[2] && o.r[2] > r[0] && o.r[1] < r[3] && o.r[3] > r[1]);
      for (const cell of [r]) {
        // split the cell where structure over it changes; each part rises to the lowest underside over it
        const xs = [...new Set([cell[0], cell[2], ...ov.flatMap(o => [o.r[0], o.r[2]]).filter(v => v > cell[0] && v < cell[2])])].sort((a, b) => a - b);
        const zs = [...new Set([cell[1], cell[3], ...ov.flatMap(o => [o.r[1], o.r[3]]).filter(v => v > cell[1] && v < cell[3])])].sort((a, b) => a - b);
        const parts = new Map<number, { r: R4; cls: string }[]>();
        for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < zs.length; j++) {
          const mx = (xs[i] + xs[i + 1]) / 2, mz = (zs[j] + zs[j + 1]) / 2;
          let top = Infinity;
          for (const o of ov) if (mx > o.r[0] && mx < o.r[2] && mz > o.r[1] && mz < o.r[3]) top = Math.min(top, o.y);
          if (!isFinite(top)) top = Y(264);   // nothing over it (the exterior band, outside the B4 slab's edge): up to the B4 floor's top, where B4's own wall will carry on
          const k = Math.round(top * 1e4);
          if (!parts.has(k)) parts.set(k, []);
          parts.get(k)!.push({ r: [xs[i], zs[j], xs[i + 1], zs[j + 1]], cls: 'P' });
        }
        for (const [k, ps] of parts) for (const pr of planCells(ps).get('P') ?? []) {
          w.solid({ ...boxMinMax([pr[0], Y(base), pr[1]], [pr[2], k / 1e4, pr[3]]), mat: kind === 'wall' ? 'cmu' : 'concrete', faces: FACE.ALL & ~FACE.NY,
            src: `A-A-8 (the user's Revit): ${kind === 'wall' ? 'CMU wall (masonry hatch)' : 'concrete encasement'}; from the B6 floor to the structure over it`, tag: `wall:b6:${kind}` });
          n++;
        }
      }
    }
  }
  notes.push(`B6/B5 walls: ${n} pieces off A-A-8; ${skipped} pieces outside the tower's footprint (subgrade rooms) left for the subgrade work`);
  notes.push('A-A-8 shows no doors yet: wall openings are left open');
  return { pieces: n, notes };
}
