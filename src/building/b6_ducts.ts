// TOWER A: B6 and B5's ducts (v2.17.0): their routes from tools/plans/b6_ducts.py (M-A-3 rev 7, M-A-2 rev 4; levels off M-A-4 rev 4 and M-A-5 rev 5).
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { ductLegs, ductRun, type DuctDef } from '../gen/mep';
import D from '../../data/tower_a/b6_ducts.json';

type Row = { name: string; what: string; pts: V3[]; size: [number, number, number][] } & Partial<Pick<DuctDef, 'start' | 'end' | 'side' | 'r' | 'square' | 'shift' | 'vds' | 'regs' | 'plain' | 'coils' | 'hang' | 'bare'>>;
export function buildDucts(w: World): number {
  const bad: string[] = [];
  for (const d of D.ducts as unknown as Row[]) try { ductRun(w, { ...d, src: `M-A-3 rev 7 / M-A-2 rev 4: the duct of ${d.name}`, tag: `mech:duct:${d.name.replace(/[ ,:]+/g, '_')}`, what: d.what }); } catch (e) { bad.push((e as Error).message); }
  if (bad.length) throw new Error(bad.join('\n'));
  return D.ducts.length;
}
/** the ducts' straight lengths, for what must stop at them (the rails round the plenum's roofs) */
export const ductLines = () => (D.ducts as unknown as Row[]).flatMap(ductLegs);
