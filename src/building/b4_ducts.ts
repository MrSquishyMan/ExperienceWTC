// TOWER A: B4's ducts (v2.20.8): the floor's own from risers VS S7-3, -5, -23 and -24, every riser of B6 on up through B3's slab, what leaves through the walls.  M-A-9 rev 7, laid by tools/plans/b4_ducts.py.
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { Kit } from '../gen/kit';
import { ductLegs, ductRun, type DuctDef } from '../gen/mep';
import { yOf } from '../core/units';
import { openLater } from '../gen/openings';
import D from '../../data/tower_a/b4_ducts.json';

type Row = { name: string; what: string; pts: V3[]; size: [number, number, number][]; cfm?: string } & Partial<Omit<DuctDef, 'src' | 'tag' | 'what' | 'pts' | 'size'>>;
export function buildB4Ducts(w: World): number {
  const bad: string[] = [];
  for (const { cfm, name, what, ...d } of D.ducts as unknown as Row[]) try { ductRun(w, { ...d, src: `M-A-9 rev 7: ${name} (its height ASSUMED: right under the steel)`, tag: `mech:duct:${name.replace(/[ ,:']+/g, '_')}`, what: cfm ? `${what}, ${cfm}` : what }); } catch (e) { bad.push((e as Error).message); }
  openLater(w, { k: 1, c: [68.9, yOf(263), -25.5], from: yOf(262), to: yOf(264.02), rect: [1.87, 1.45], on: s => s.tag === 'arch:b4:slab' });   // (ACR-S5-3's return through B4's slab: the sheet has the riser, no structural sheet the hole; cut by the trade, ASSUMED)
  pathExhaust(w);
  if (bad.length) throw new Error(bad.join('\n')); return D.ducts.length;
}
/** v2.20.16 (the user: "it's NIC for Tower A. Still add it"): M-A-9 rev 7 beside column 239: "PATH exhaust up ... 35" x 12" B.I. Cover with 2" mag. block and 2-1" layers of vermiculite per spec."; "opening by others"; M-A-10 rev 6: "up & dn".
 *  It stands inside the tower the whole way; it begins at B4's floor (where PATH's own duct comes to it, no sheet at hand says) and goes on up through B3.  "Temporary flanged cap 8'-6" above floor": until B3's piece was in. */
function pathExhaust(w: World) {
  const X = 99.725, Z = 31.94, i = (v: number) => v / 12, y0 = yOf(264), y1 = yOf(275.2), K = new Kit(w, { o: [X, y0, Z], z: [1, 0, 0], y: [0, 1, 0], d: [0, 0, 1] }, "M-A-9 rev 7: PATH's exhaust up, 35 x 12 black iron, covered with 2\" magnesia block and two 1\" layers of vermiculite", 'mech:duct:PATH_exhaust'), H = y1 - y0;
  const ring = (a: number, b: number, t: number, top: number, mat: string, what: string, tag: string) => { for (const s of [-1, 1]) { K.box(s < 0 ? -a - t : a, 0, -b - t, s < 0 ? -a : a + t, top, b + t, mat, what, tag); K.box(-a, 0, s < 0 ? -b - t : b, a, top, s < 0 ? -b : b + t, mat, what, tag); } }, a = i(17.5), b = i(6);
  ring(a, b, i(0.15), H, 'pipe_black', 'the duct, black iron', 'duct'); ring(a + i(0.15), b + i(0.15), i(2), H - 0.02, 'jacket_white', 'its covering, 2" magnesia block', 'cover'); K.collide = true; ring(a + i(2.15), b + i(2.15), i(1), H - 0.04, 'sfrm', 'its covering, vermiculite, the first inch', 'cover'); ring(a + i(3.15), b + i(3.15), i(1), H - 0.06, 'sfrm', 'its covering, vermiculite, the second inch', 'cover');
  openLater(w, { k: 1, c: [X, yOf(274), Z], from: yOf(272.3), to: yOf(274.02), rect: [a + i(5.15), b + i(5.15)], on: s => /^arch:b3:slab/.test(s.tag) });
}
/** their straight lengths, for what must keep clear of them (the fixtures' hangers, the pipes) */
export const b4DuctLines = () => (D.ducts as unknown as Row[]).flatMap(q => ductLegs(q).map(l => ({ ...l, name: q.name })));
