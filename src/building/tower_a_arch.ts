// TOWER A — B5 .. B1, ARCHITECTURAL: walls.
// Source: the original architectural floor plans, registered on the perimeter columns (tools/plans/register_auto.py) and read by
// tools/plans/arch_levels.py -> data/tower_a/arch_walls.json:
//   B5 A-A-9 (Upper Mech. Equip. Room, El 253), B4 A-A-10 (El 264), B3 A-A-12 (El 274), B2 A-A-14 (El 284), B1 A-A-16 (Service Level, El 294).
// The originals draw walls as heavy strokes: a stroke at least ~5" wide after closing a double line, longer than 3 ft and not a column,
// is a wall; its thickness is the nearest of the set the user dimensioned on A-A-8 (3", 4", 6", 8", 12", 16"); the scans at 1/16"
// (~2" a pixel) cannot tell finer.  Where the sheet draws one of the B6 walls of the user's Revit A-A-8 it is repeated exactly (the
// user, v2.0.5: repetition from the sheets above or below where in doubt).  Collinear pieces whose gap the sheet inks are one wall; a
// gap with no ink (a door) stays open.  Wall ends short of a wall or column by up to 1'-3" are carried to it.
// Each wall stands on its floor (or on a curb) and rises to the underside of whatever is over it (the slab or a beam's casing of the
// floor above); with nothing over it (a shaft, an opening) it rises to the floor above's top, where that level's wall carries on.
// B5 is a mezzanine in B6's double-height room: its walls stand only on the B5 slabs; B6's full-height walls already pass through it.
import data from '../../data/tower_a/arch_walls.json';
import cols0 from '../../data/tower_a/b6b5_rvt.json';
import { STAIRS, STAIR_B_WELL, STAIR_J4_WELL } from '../../data/tower_a/b2b1f1_openings';
import { yOf } from '../core/units';
import { FACE, boxMinMax, solidAABB, type World } from '../world/world';
import { planCells, type R4 } from '../gen/plan';

const FOOT = 105.6;
const LEVELS: { lv: 'b5' | 'b4' | 'b3' | 'b2' | 'b1'; base: number; up: string; upTop: number }[] = [
  { lv: 'b5', base: 253, up: 'b4', upTop: 264 },
  { lv: 'b4', base: 264, up: 'b3', upTop: 274 },
  { lv: 'b3', base: 274, up: 'b2', upTop: 284 },
  { lv: 'b2', base: 284, up: 'b1', upTop: 294 },
  { lv: 'b1', base: 294, up: 'f1', upTop: 310 },
];

interface Rect { r: R4; y: number }
const box = (s: Parameters<typeof solidAABB>[0]): Rect & { y1: number } => { const b = solidAABB(s); return { r: [b.min[0], b.min[2], b.max[0], b.max[2]], y: b.min[1], y1: b.max[1] }; };
const hit = (a: R4, b: R4) => a[0] < b[2] - 1e-6 && a[2] > b[0] + 1e-6 && a[1] < b[3] - 1e-6 && a[3] > b[1] + 1e-6;
const area = (r: R4) => Math.max(0, r[2] - r[0]) * Math.max(0, r[3] - r[1]);
const inter = (a: R4, b: R4): R4 => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])];

export function buildTowerA_arch(w: World) {
  const notes: string[] = [];
  const Y = yOf;
  const cols: R4[] = [...cols0.perimeter_columns, ...cols0.core_columns, ...cols0.intermediate_columns].map(c => [c.x - c.sx / 2, c.z - c.sz / 2, c.x + c.sx / 2, c.z + c.sz / 2]);
  const posts: R4[] = cols0.pipe_posts.map(p => [p.x - 2 / 12, p.z - 2 / 12, p.x + 2 / 12, p.z + 2 / 12]);
  const solids = [...w.solids];
  const lowerWalls = solids.filter(s => s.tag.startsWith('wall:b6')).map(box);
  let total = 0;
  for (const L of LEVELS) {
    const lvData = (data.levels as Record<string, { sheet: string; walls: (number | string)[][] }>)[L.lv];
    const base = Y(L.base);
    // structure over the level: the floor above's slabs and casings (a bottom above this floor)
    const over = solids.filter(s => s.tag.startsWith(`slab:${L.up}`) || s.tag === `casing:${L.up}`).map(box).filter(o => o.y > base + 1);
    // curbs on this floor: a wall over one stands on it
    const curbs = solids.filter(s => s.tag === `curb:${L.lv}`).map(box);
    // B5: only on the B5 slabs (the mezzanine)
    const floor5 = L.lv === 'b5' ? solids.filter(s => s.tag.startsWith('slab:b5')).map(box).filter(o => Math.abs(o.y1 - base) < 0.6) : [];
    // what the walls are cut round: columns, posts, the stair rooms on this floor, and B6 walls already standing through it
    const stairRooms: R4[] = STAIRS.filter(s => s.floors.includes(L.base) || (s.floors[0] < L.base && s.floors[s.floors.length - 1] > L.base))
      .map(s => s.name === 'B' ? [STAIR_B_WELL[0], STAIR_B_WELL[1], STAIR_B_WELL[2], s.room[3]] as R4 : STAIR_J4_WELL);
    const through = lowerWalls.filter(o => o.y1 > base + 0.05).map(o => o.r);
    let raw = lvData.walls.filter(r => Math.max(...(r.slice(0, 4) as number[]).map(Math.abs)) <= FOOT);
    if (L.lv === 'b5') raw = raw.filter(r => { const q = r.slice(0, 4) as R4; return floor5.reduce((a, f) => a + area(inter(q, f.r)), 0) >= 0.9 * area(q); });
    const merged = planCells([
      ...raw.map(r => ({ r: r.slice(0, 4) as R4, cls: 'W' })),
      ...[...cols, ...posts, ...stairRooms, ...through].map(c => ({ r: c, cls: 'K' })),
    ]);
    let n = 0;
    for (const cell of merged.get('W') ?? []) {
      const ov = over.filter(o => hit(o.r, cell)), cu = curbs.filter(o => hit(o.r, cell));
      const cuts = [...ov, ...cu];
      const xs = [...new Set([cell[0], cell[2], ...cuts.flatMap(o => [o.r[0], o.r[2]]).filter(v => v > cell[0] && v < cell[2])])].sort((a, b) => a - b);
      const zs = [...new Set([cell[1], cell[3], ...cuts.flatMap(o => [o.r[1], o.r[3]]).filter(v => v > cell[1] && v < cell[3])])].sort((a, b) => a - b);
      const parts = new Map<string, { r: R4; cls: string }[]>();
      for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < zs.length; j++) {
        const mx = (xs[i] + xs[i + 1]) / 2, mz = (zs[j] + zs[j + 1]) / 2;
        const inR = (o: Rect) => mx > o.r[0] && mx < o.r[2] && mz > o.r[1] && mz < o.r[3];
        let top = Infinity, bot = base;
        for (const o of ov) if (inR(o)) top = Math.min(top, o.y);
        for (const o of curbs) if (inR(o)) bot = Math.max(bot, (o as Rect & { y1: number }).y1);
        if (!isFinite(top)) top = Y(L.upTop);
        if (top <= bot + 0.05) continue;
        const k = `${Math.round(bot * 1e4)}:${Math.round(top * 1e4)}`;
        if (!parts.has(k)) parts.set(k, []);
        parts.get(k)!.push({ r: [xs[i], zs[j], xs[i + 1], zs[j + 1]], cls: 'P' });
      }
      for (const [k, ps] of parts) {
        const [b0, t0] = k.split(':').map(v => +v / 1e4);
        for (const pr of planCells(ps).get('P') ?? []) {
          w.solid({ ...boxMinMax([pr[0], b0, pr[1]], [pr[2], t0, pr[3]]), mat: 'cmu', faces: FACE.ALL & ~FACE.NY,
            src: `${lvData.sheet}: wall (heavy stroke on the original; thickness to the A-A-8 set); floor to the structure over it`, tag: `wall:${L.lv}:wall` });
          n++;
        }
      }
    }
    total += n;
    notes.push(`${L.lv.toUpperCase()} walls: ${raw.length} walls off ${lvData.sheet} -> ${n} pieces`);
  }
  notes.push('doors: wall gaps the sheets leave un-inked are left open (door leaves with the next architectural pass)');
  return { pieces: total, notes };
}
