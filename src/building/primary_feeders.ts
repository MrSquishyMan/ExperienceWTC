// TOWER A: the 13.8 kV primary service feeders' conduits under B1's floor (v2.22.11; the user: "B2 is missing ALL high-voltage conduits from the PDC through the slab to the pull/splice chambers on B1 and to SS-PA").
//   Fifteen 4" rigid steel conduits in the concrete banks, sleeve to sleeve through the beams: tools/plans/primary_feeders.py.  At the tower's east edge they end capped, for E-X-1's run to the Primary Distribution Center; on
//   B1 their ends stand ready for the chambers of E-A-127 / E-A-128 and SS-PA's cabinet (v2.23).
import F from '../../data/tower_a/primary_feeders.json';
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import { pipeRun } from '../gen/mep';
import type { World } from '../world/world';

const OD = 4.5 / 12;
export function buildPrimaryFeeders(w: World): string {
  const errors: string[] = [];
  for (const r of F.runs) {
    const pts = r.pts.map(([x, y, z]) => [x, yOf(y), z] as V3), src = `E-A-6 rev 1: the primary service feeder ${r.name}, 13.8 kV, a 4" conduit in the reinforced concrete envelope, 10 1/2" below El 294, from the Primary Distribution Center (E-X-1) up to ${r.to}`, tag = `elec:b2:feeder:${r.name.slice(0, 6).replace(/\W+$/, '')}`;
    try {
      pipeRun(w, { src, tag, size: 4, ins: 0, mat: 'conduit_paint', pts, rs: r.pts.slice(1, -1).map(p => p[3] / OD), what: 'rigid steel conduit', clip: false, begin: 'plug', end: 'plug', noclamp: true });      // (capped at both ends until what they run to is built: the chambers and SS-PA's cabinet on B1, the basement outside the tower)
    } catch (e) { errors.push(`${r.name}: ${(e as Error).message}`); }
  }
  if (errors.length) throw new Error(errors.join('\n'));
  return `B2: ${F.runs.length} primary feeder conduits in the banks under B1's floor`;
}
