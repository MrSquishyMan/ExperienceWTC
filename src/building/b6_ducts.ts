// TOWER A: B6 and B5's ducts (v2.17.0): their routes from tools/plans/b6_ducts.py (M-A-3 rev 7, M-A-2 rev 4; levels off M-A-4 rev 4 and M-A-5 rev 5).
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { ductLegs, ductRun, worldKit, type DuctDef } from '../gen/mep';
import { openLater } from '../gen/openings';

import D from '../../data/tower_a/b6_ducts.json';

type Row = { name: string; what: string; pts: V3[]; size: [number, number, number][] } & Partial<Pick<DuctDef, 'start' | 'end' | 'side' | 'r' | 'square' | 'swell' | 'lean' | 'shift' | 'vds' | 'regs' | 'plain' | 'coils' | 'hang' | 'bare'>>;
export function buildDucts(w: World): number {
  const bad: string[] = [];
  for (const d of D.ducts as unknown as Row[]) try { ductRun(w, { ...d, src: `M-A-3 rev 7 / M-A-2 rev 4: the duct of ${d.name}`, tag: `mech:duct:${d.name.replace(/[ ,:]+/g, '_')}`, what: d.what }); } catch (e) { bad.push((e as Error).message); }
  // v2.18.0: where ducts part or come together, a box of sheet between them (their plan, El from, to)
  for (const b of D.boxes as unknown as { name: string; what: string; plan: [number, number][]; y: [number, number] }[]) { const K = worldKit(w, `M-A-3 rev 7 / M-A-2 rev 4: ${b.name}`, `mech:duct:${b.name.replace(/[ ,:]+/g, '_')}`); K.collide = true; K.prism([0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0], b.plan, b.y[0], b.y[1], 'casing_cream', b.what, 'box'); }
  // v2.19.8: B5's channel across the south-east corner (6-AB2-25) passes through VS-S5-9B's last length, which keeps its height there (the user's 62c: "it might just go through the duct"): its hole in the sheets, 1/2" clear
  { const r = Math.SQRT1_2; openLater(w, { F: [[r, 0, -r], [0, 1, 0], [r, 0, r]], k: 0, c: [0, -49.417, 143.305], from: -6, to: 6, rect: [0.459, 0.151], on: s => s.tag.startsWith('mech:duct:VS-S5-9B_east:') }); }
  if (bad.length) throw new Error(bad.join('\n'));
  return D.ducts.length;
}
/** the ducts' straight lengths, for what must stop at them (the rails round the plenum's roofs) */
export const ductLines = () => (D.ducts as unknown as Row[]).flatMap(q => ductLegs(q).map(l => ({ ...l, name: q.name })));
