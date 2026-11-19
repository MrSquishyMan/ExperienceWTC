// TOWER A — B4 floor (Sub-Level 3, El 264) and B3 floor (Sub-Level 2, El 274): framing, concrete, openings.
// Built with B4 so the level is covered (the user, v2.0.4: "cover the area being worked on"): B4's floor and B3's floor over it.
//   B4: S-A-4 (user Revit) framing, checked on SA-4; slab 15" (SCA-3 / SCA-4 note 1), beams 15" below the floor line (S-A-4 note 1);
//       the 30WF108 transfer girders "(+4)" on SA-4: +4" (the Revit sheet reads +4'-0"; the original governs)
//   B3: S-A-5 (user Revit) outside the core + SA-5 (original) core read off the scan; slab 4 1/2" (SCA-6), core 5" (SCA-5);
//       beams 4" below the floor line (note 1)
//   openings: data/tower_a/b4b3_openings.ts
import data from '../../data/tower_a/b4b3_rvt.json';
import cols0 from '../../data/tower_a/b6b5_rvt.json';
import type { World } from '../world/world';
import { framedFloor, type FBeam, type FCol, type FSlab } from './framed_floor';
import { subRect, clipToWells, type R4 } from '../gen/plan';
import { B4, B3, CURB } from '../../data/tower_a/b4b3_openings';

const SIZE_FIX: Record<string, string> = { '16WF8': '16WF36', '18WF7': '18WF70' };   // labels the extraction cut short (checked on SA-4)
const WALL_IN = 103.583 - 2.2495 / 2;

export function towerColumns(top: number): FCol[] {
  return [...cols0.perimeter_columns, ...cols0.core_columns, ...cols0.intermediate_columns].map(c => ({ id: c.id, x: c.x, z: c.z, sx: c.sx, sz: c.sz, top }));
}

export interface UpperReport { b4: { beams: number; extended: number; panels: number }; b3: { beams: number; extended: number; panels: number }; slabs: FSlab[]; notes: string[] }

export function buildTowerA_B4B3(w: World, colTop = 274): UpperReport {
  const notes: string[] = [];
  const cols = towerColumns(colTop);
  // ---------------------------------------------------------------- B4 (El 264)
  const b4beams: FBeam[] = data.b4.beams.map(b => {
    const size = SIZE_FIX[b.size!] ?? b.size!;
    const rel = b.el_rel != null ? 4 / 12 : 0;   // "(+4)" = +4 inches on SA-4
    return { x0: b.x0, z0: b.z0, x1: b.x1, z1: b.z1, size, top: B4.top + B4.beamTopRel + rel, src: `S-A-4 (user Revit) ${size}${b.el_rel != null ? ' (+4" per SA-4; Revit reads +4\'-0")' : ''}` };
  });
  const slotRects: R4[] = B4.slots.map(s => {
    const a = s.a + 1.34, b = s.b - 1.34;
    return s.wall === 100 ? [a, -WALL_IN, b, -WALL_IN + s.depth] : s.wall === 300 ? [a, WALL_IN - s.depth, b, WALL_IN] : s.wall === 200 ? [WALL_IN - s.depth, a, WALL_IN, b] : [-WALL_IN, a, -WALL_IN + s.depth, b];
  });
  const b4slabs: FSlab[] = [{ r: [-WALL_IN, -WALL_IN, WALL_IN, WALL_IN], top: B4.top, t: B4.slabT, name: 'floor', src: B4.src }];
  const r4 = framedFloor(w, {
    level: 'b4', beams: clipToWells(b4beams, [[77.03, -101.89, 89.33, -94.08]]), cols, slabs: b4slabs, slabOverBeam: -B4.beamTopRel, storeyTop: colTop,
    openings: [...B4.openings, ...slotRects.map(r => ({ r, src: 'SCA-4: slot along the exterior wall (X, 6" curb)', curb: CURB }))],
  });
  // ---------------------------------------------------------------- B3 (El 274)
  // beam tops meet the slab's underside (the user, v2.0.6): 4 1/2" floor, 5" core (a beam on the core's edge carries both: the deeper)
  const inCore = (b: { x0: number; z0: number; x1: number; z1: number }) => { const mx = (b.x0 + b.x1) / 2, mz = (b.z0 + b.z1) / 2; return mx >= B3.core[0] - 0.3 && mx <= B3.core[2] + 0.3 && mz >= B3.core[1] - 0.3 && mz <= B3.core[3] + 0.3; };
  const underT = (b: { x0: number; z0: number; x1: number; z1: number }) => inCore(b) ? B3.coreT : B3.floorT;
  const b3beams: FBeam[] = [
    ...data.b3.beams.map(b => ({ x0: b.x0, z0: b.z0, x1: b.x1, z1: b.z1, size: b.size ?? '8B13', top: B3.top - underT(b), src: `S-A-5 (user Revit) ${b.size ?? '8B13 (size ASSUMED)'}; top at the slab underside` })),
    ...data.b3.core_beams.map(b => ({ x0: b.x0, z0: b.z0, x1: b.x1, z1: b.z1, size: b.size, top: B3.top - underT(b) + (b.size === '18WF45' ? 4 / 12 : 0), src: `SA-5 (original) core, read off the scan; ${b.size}${b.size === '18WF45' ? ' (+4)' : ' (size ASSUMED where not read)'}` })),
  ];
  const floorRects = subRect([-WALL_IN, -WALL_IN, WALL_IN, WALL_IN], B3.core);
  const b3slabs: FSlab[] = [
    ...floorRects.map(r => ({ r, top: B3.top, t: B3.floorT, name: 'floor', src: B3.src })),
    { r: B3.core, top: B3.top, t: B3.coreT, name: 'core', src: B3.src },
  ];
  const r3 = framedFloor(w, { level: 'b3', beams: clipToWells(b3beams, [[77.03, -101.89, 89.33, -94.08], [3.6, -22.6, 14.0, -12.2]]), cols, slabs: b3slabs, slabOverBeam: B3.floorT, storeyTop: colTop, openings: B3.openings });
  notes.push(`B4: ${r4.beams} beams (${r4.extended} ends carried to their supports), ${B4.openings.length + slotRects.length} openings; B3: ${r3.beams} beams (${r3.extended} ends), ${B3.openings.length} openings`);
  notes.push('B3 core framing read off the SA-5 scan: positions +-3", sizes ASSUMED where not read (listed in HANDOFF)');
  return { b4: { beams: r4.beams, extended: r4.extended, panels: r4.panels }, b3: { beams: r3.beams, extended: r3.extended, panels: r3.panels }, slabs: [...b4slabs, ...b3slabs], notes };
}
