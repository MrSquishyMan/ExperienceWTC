// TOWER A — B2 floor (El 284), B1 floor (Service Level, El 294) and Floor 1 (El 310, the ceiling of the service level), with
// stairs B and J-4 from their lowest floor up to the Service Level (the user, v2.0.5: "structure up to the ceiling of 294 ...
// include the stairs in this run. B stair and J stair").
//   framing: read off the original scans SA-6 / SA-7 / SA-8 (the user's Revit S-A-6..8 are not drawn yet): data/tower_a/b2b1f1_scan.json
//   slabs, openings, stairs: data/tower_a/b2b1f1_openings.ts
import scan from '../../data/tower_a/b2b1f1_scan.json';
import type { World } from '../world/world';
import { framedFloor, type FBeam, type FSlab } from './framed_floor';
import { subRect, clipToWells, type R4 } from '../gen/plan';
import { buildStair } from '../gen/stair';
import { towerColumns } from './tower_a_b4b3';
import { LEVELS, STAIRS, STAIR_B_WELL, STAIR_J4_WELL } from '../../data/tower_a/b2b1f1_openings';
import { B3 } from '../../data/tower_a/b4b3_openings';

const WALL_IN = 103.583 - 2.2495 / 2;

export function buildTowerA_B2B1F1(w: World, colTop: number) {
  const notes: string[] = [];
  const cols = towerColumns(colTop);
  const slabsAll: FSlab[] = [];
  const stairWells = (el: number) => {
    const out: { r: R4; src: string }[] = [];
    for (const s of STAIRS) {
      const i = s.floors.indexOf(el);
      if (i > 0) out.push({ r: s.name === 'B' ? STAIR_B_WELL : STAIR_J4_WELL, src: `stair ${s.name} well (flights and landing)` });
    }
    return out;
  };
  for (const lv of ['b2', 'b1', 'f1'] as const) {
    const L = LEVELS[lv], S = (scan as unknown as Record<string, { sheet: string; beamTopRel: number; beams: { x0: number; z0: number; x1: number; z1: number; size: string }[] }>)[lv];
    const beams: FBeam[] = S.beams.map(b => ({ ...b, top: L.top + S.beamTopRel, src: `${S.sheet}, read off the scan; ${b.size} (size ASSUMED by class and span)` }));
    // beams drawn across a stair well are not built (the trimmers round it are)
    const wells = stairWells(L.top);
    const inWell = (b: FBeam) => wells.some(({ r }) => { const mx = (b.x0 + b.x1) / 2, mz = (b.z0 + b.z1) / 2; return mx > r[0] + 0.3 && mx < r[2] - 0.3 && mz > r[1] + 0.3 && mz < r[3] - 0.3; });
    const kept = clipToWells(beams.filter(b => !inWell(b)), wells.map(q => q.r));
    const slabs: FSlab[] = [
      ...subRect([-WALL_IN, -WALL_IN, WALL_IN, WALL_IN], B3.core).map(r => ({ r, top: L.top, t: L.floorT, name: 'floor', src: L.src })),
      { r: B3.core, top: L.top, t: L.coreT, name: 'core', src: L.src },
    ];
    const res = framedFloor(w, { level: lv, beams: kept, cols, slabs, slabOverBeam: -S.beamTopRel, storeyTop: colTop, openings: [...L.openings, ...wells] });
    slabsAll.push(...slabs);
    notes.push(`${lv.toUpperCase()} (El ${L.top}): ${res.beams} beams off ${S.sheet} (${res.extended} ends carried), ${L.openings.length + wells.length} openings (APPROXIMATE)`);
  }
  for (const s of STAIRS) {
    // flights stand clear of the casings of the trimmers round the well (8-AB4: 2" round the steel, 1'-0" min. wide): 9" in
    const IN = 0.75, well = s.name === 'B' ? STAIR_B_WELL : STAIR_J4_WELL;
    const room: R4 = s.name === 'B' ? [well[0] + IN, well[1] + IN, well[2] - IN, s.room[3]] : [s.room[0], well[1], well[2] - IN, well[3] - IN];
    const wellStart = s.name === 'B' ? well[3] - IN : well[0] + IN;
    const r = buildStair(w, { ...s, room }, wellStart);
    notes.push(`stair ${s.name}: El ${s.floors[0]} to ${s.floors[s.floors.length - 1]}, ${r.flights} flights, risers per storey ${r.risers.join(' / ')}`);
  }
  return { slabs: slabsAll, notes };
}
