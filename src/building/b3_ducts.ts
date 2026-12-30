// TOWER A: B3's ducts (v2.21.3): the floor's own from risers VS S7-3, -5, -23 and -24, B4's risers on up through B2's slab, what leaves through the walls, the transfer fans' ducts, the new toilets' exhaust.
//   M-A-10 rev 9, laid by tools/plans/b3_ducts.py; PATH's exhaust on up: b4_ducts.ts.
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { openLater } from '../gen/openings';
import { ductLegs, ductRun, type DuctDef } from '../gen/mep';
import D from '../../data/tower_a/b3_ducts.json';

type Row = { name: string; what: string; pts: V3[]; size: [number, number, number][]; cfm?: string; cut?: number[][] } & Partial<Omit<DuctDef, 'src' | 'tag' | 'what' | 'pts' | 'size'>>;
export function buildB3Ducts(w: World): number {
  const bad: string[] = [];
  for (const { cfm, name, what, cut, ...d } of D.ducts as unknown as Row[]) try { for (const [x0, y0, z0, x1, y1, z1] of cut ?? []) openLater(w, { k: 1, c: [(x0 + x1) / 2, 0, (z0 + z1) / 2], from: y0, to: y1, rect: [(x1 - x0) / 2, (z1 - z0) / 2], on: s => /^arch:(b3w|b5:edge)/.test(s.tag) });
    ductRun(w, { ...d, src: `M-A-10 rev 9: ${name}`, tag: `mech:duct:${name.replace(/[ ,:']+/g, '_')}`, what: cfm ? `${what}, ${cfm}` : what }); } catch (e) { bad.push((e as Error).message); }
  if (bad.length) throw new Error(bad.join('\n')); return D.ducts.length;
}
/** their straight lengths, for what must keep clear of them (the fixtures' hangers, the pipes) */
export const b3DuctLines = () => (D.ducts as unknown as Row[]).flatMap(q => ductLegs(q).map(l => ({ ...l, name: q.name })));
