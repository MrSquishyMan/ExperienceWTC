// Every splice of Tower A's steel columns and exterior wall, B6 to the Floor 9 spandrel, one by one (v2.10.2a): the splices come from the schedules' data
// (columns.json, upper.json), and beside each is counted what stands within its reach.  Told: a splice with nothing built, or with a number of bolts that is
// not its detail's.
// usage: npx esbuild tools/plans/splice_check.ts --bundle --platform=node --format=esm --outfile=splice_check.mjs --loader:.json=json && node splice_check.mjs
import cols from '../../data/tower_a/columns.json';
import upper from '../../data/upper.json';
import { buildSite } from '../../src/scenes/site';
import { yOf } from '../../src/core/units';
type Piece = { el0: number; el1: number; type?: string; shape?: string; det?: string | null };
type Col = { id: string; x: number; z: number; s?: number; wall?: number; pieces: Piece[] };
type S = { tag: string; src: string; c: number[] };
const S = buildSite({ faces: false }).world.solids as unknown as S[], C = cols as unknown as { perimeter: Col[]; core: Col[]; interior: Col[] };
const U = upper as unknown as { core: { A: Record<string, Piece[]> }; splices: { A: Record<string, { e350: string; e332: string; treeB?: string; treeD?: string }> } };
const bad: string[] = [], sum = new Map<string, number>(), add = (k: string) => sum.set(k, (sum.get(k) ?? 0) + 1);
const isA = (t: string) => t.startsWith('col:') && !t.startsWith('col:towerB');
const G = new Map<string, S[]>(); for (const s of S) if (isA(s.tag)) { const k = Math.floor(s.c[1]) + ''; const l = G.get(k); if (l) l.push(s); else G.set(k, [s]); }
/** Tower A's column solids round (x, El, z) */
const at = (x: number, el: number, z: number, r: number, dy: number) => { const y = yOf(el), o: S[] = [];
  for (let k = Math.floor(y - dy); k <= Math.floor(y + dy); k++) for (const s of G.get(k + '') ?? []) if (Math.abs(s.c[1] - y) <= dy && Math.hypot(s.c[0] - x, s.c[2] - z) <= r) o.push(s); return o; };
const n = (l: S[], rx: RegExp) => l.filter(s => rx.test(s.tag)).length;
// ---- welded and bolted column splices
const SHOW = !!process.env.LIST;
const tell = (kind: string, id: string, el: number, l: S[], want: { welds?: number; bolts?: number }) => {
  const w = n(l, /:weld$/), b = n(l, /:bolt:head$/), p = n(l, /:splice$/);
  add(`${kind}, El ${el}: ${w} welds, ${b} bolts, ${p} plates`); if (SHOW) console.log(`${id}A El ${el}: ${w} welds, ${b} bolts, ${p} plates`);
  if (want.welds !== undefined && w < want.welds) bad.push(`${id}A El ${el}: ${w} welds, at least ${want.welds} wanted`);
  if (want.bolts !== undefined && b !== want.bolts) bad.push(`${id}A El ${el}: ${b} bolts, ${want.bolts} wanted`);
};
for (const c of C.perimeter) for (const el of [287, 318, 363, ...(c.pieces[1].type!.startsWith('8') ? [309.5] : [])]) tell('perimeter', c.id, el, at(c.x, el, c.z, 2.2, 0.6).filter(s => s.tag.includes(c.id)), { welds: 4 });
const B101: Record<string, number> = { '101E': 32, '101H': 16, '101J': 16, '101K': 40 };
for (const c of C.core) {
  const ps = [...c.pieces, ...U.core.A[c.id]];
  for (let i = 1; i < ps.length; i++) { const p = ps[i], q = ps[i - 1], l = at(c.x, p.el0, c.z, 4.5, 1.4).filter(s => s.tag.includes(`:${c.id}`));
    const kind = q.shape && p.shape ? 'core, rolled on rolled' : p.shape ? 'core, rolled on a box' : 'core, box on box';
    tell(kind, c.id, p.el0, l, q.shape && p.shape ? { bolts: B101[p.det ?? '101K'] } : p.shape ? { welds: 4, bolts: 4 } : { welds: 2 }); } }
for (const c of C.interior) { const up = c.pieces[1]; tell('interior', c.id, up.el0, at(c.x, up.el0, c.z, 1.5, 1).filter(s => s.tag.includes(`:${c.id}`)), { bolts: 16 }); }
// ---- the wall's spandrel splices: bolts by tag
const W: [RegExp, string, (d: { e350: string; e332: string; treeB?: string; treeD?: string }) => number | undefined][] = [
  [/^col:upper:sp332:(\d+):splice:bolt:head$/, 'Floor 2 spandrel', () => 44], [/^col:upper:sp350:(\d+):splice:bolt:head$/, "El 350'-3\" spandrel", d => (d.e350 === 'A14' ? 96 : 64)],
  [/^col:upper:tree:(\d+):splice:bolt:head$/, 'tree spandrels (Floors 7 and 9)', d => (d.treeB ? 138 : undefined)] ];
for (const [rx, kind, want] of W) {
  const m = new Map<string, number>(); for (const s of S) { const q = rx.exec(s.tag); if (q) m.set(q[1], (m.get(q[1]) ?? 0) + 1); }
  for (const [id, d] of Object.entries(U.splices.A)) { const k = want(d); if (k === undefined || kind.startsWith('tree') && !d.treeB) continue; const g = m.get(id) ?? 0; if (id.slice(1) === '57' && kind.startsWith('tree') && g === 0) { add(`${kind}: at x57 the corner panel's`); continue; } add(`${kind}: ${g} bolts`); if (g !== k) bad.push(`${kind} right of ${id}A: ${g} bolts, ${k} wanted`); m.delete(id); }
  for (const [id, g] of m) add(`${kind}: corner ${id}: ${g} bolts`);
}
// the corner panels: a splice at each end (2-AB2-22), at the corner columns' trees
{ const m = new Map<string, number>(); for (const s of S) if (isA(s.tag) && /corner.*:splice:bolt:head$/.test(s.tag)) { const k = `${s.tag.replace(/:splice.*/, '')} ${Math.abs(s.c[0]) > Math.abs(s.c[2]) ? 'E/W' : 'N/S'} end`; m.set(k, (m.get(k) ?? 0) + 1); }
  for (const [k, g] of m) { add(`corner panels' ends: ${g} bolts`); if (g !== 138) bad.push(`${k}: ${g} bolts, 138 wanted`); }
  if (m.size !== 8) bad.push(`corner panels: ${m.size} ends with bolts, 8 wanted`); }
console.log([...sum].map(([k, v]) => `${v} x ${k}`).join('\n')); console.log(bad.length ? bad.slice(0, 60).join('\n') : ''); console.log(`${bad.length} to look at`);
