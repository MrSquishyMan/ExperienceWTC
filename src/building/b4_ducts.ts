// TOWER A: B4's ducts (v2.20.8): the floor's own from risers VS S7-3, -5, -23 and -24, every riser of B6 on up through B3's slab, what leaves through the walls.  M-A-9 rev 7, laid by tools/plans/b4_ducts.py.
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { ductLegs, ductRun, type DuctDef } from '../gen/mep';
import { yOf } from '../core/units';
import { openLater } from '../gen/openings';
import D from '../../data/tower_a/b4_ducts.json';

type Row = { name: string; what: string; pts: V3[]; size: [number, number, number][]; cfm?: string } & Partial<Omit<DuctDef, 'src' | 'tag' | 'what' | 'pts' | 'size'>>;
export function buildB4Ducts(w: World): number {
  const bad: string[] = [];
  for (const { cfm, name, what, ...d } of D.ducts as unknown as Row[]) try { ductRun(w, { ...d, src: `M-A-9 rev 7: ${name} (its height ASSUMED: right under the steel)`, tag: `mech:duct:${name.replace(/[ ,:']+/g, '_')}`, what: cfm ? `${what}, ${cfm}` : what }); } catch (e) { bad.push((e as Error).message); }
  // (VS S7-19 spreads to 72" across the shaft's south wall: A-A-10 rev 14 has the wall at N 39'-6", M-A-9 rev 7 the shaft 4' longer; the wall is built, open round the duct)
  openLater(w, { k: 2, c: [-101, yOf(270.2), 64.37], from: 64.0, to: 64.75, rect: [1.05, 2.2], on: s => s.tag === 'arch:b4w:cmu' });
  openLater(w, { k: 1, c: [68.9, yOf(263), -25.5], from: yOf(262), to: yOf(264.02), rect: [1.87, 1.45], on: s => s.tag === 'arch:b4:slab' });   // (ACR-S5-3's return through B4's slab: the sheet has the riser, no structural sheet the hole; cut by the trade, ASSUMED)
  if (bad.length) throw new Error(bad.join('\n')); return D.ducts.length;
}
/** their straight lengths, for what must keep clear of them (the fixtures' hangers, the pipes) */
export const b4DuctLines = () => (D.ducts as unknown as Row[]).flatMap(q => ductLegs(q).map(l => ({ ...l, name: q.name })));
