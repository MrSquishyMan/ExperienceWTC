// Bolt grip check (v2.4.8): every framing bolt of a level (data/tower_a/<level>_framing.json) must clamp steel: its head and its nut each
// bear on a steel face (the grip's two ends just inside steel), and its grip passes through two or more pieces of steel.  Solids are taken
// from the built site (their planes' cuts are ignored: a point in a cope counts as steel, so the check errs toward passing).
// usage: npx esbuild tools/plans/bolt_grip.ts --bundle --platform=node --format=esm --outfile=/tmp/bolt_grip.mjs --loader:.json=json
//        LEVEL=b5 OUT=/tmp/grip_b5.json node /tmp/bolt_grip.mjs
import { buildSite } from '../../src/scenes/site';
import { solidAABB, type Solid } from '../../src/world/world';
import { yOf } from '../../src/core/units';
import b5 from '../../data/tower_a/b5_framing.json';
import b4 from '../../data/tower_a/b4_framing.json';
import b3 from '../../data/tower_a/b3_framing.json';
import b2 from '../../data/tower_a/b2_framing.json';
import fs from 'node:fs';
type V3 = [number, number, number];
const LEVEL = process.env.LEVEL ?? 'b5';
const D = (LEVEL === 'b5' ? b5 : LEVEL === 'b4' ? b4 : LEVEL === 'b3' ? b3 : LEVEL === 'b2' ? b2 : (() => { throw new Error(`no level ${LEVEL}`); })()) as unknown as { bolts: { ax: number; p: number[]; c0: number; c1: number; d: number; src: string; g: string }[];
  conn_parts: { lo: number[]; hi: number[]; g: string; tag: string; poly?: unknown }[] };
const w = buildSite().world;
// the build moves an end's hardware with its beam off a brace's plate (src/building/framing.ts): find each group's move from its parts
const byTag = new Map<string, Solid[]>();
for (const s of w.solids) if (s.tag.startsWith(`str:${LEVEL}:conn:`)) { const l = byTag.get(s.tag); if (l) l.push(s); else byTag.set(s.tag, [s]); }
const move = new Map<string, [number, number]>();
for (const p of D.conn_parts) {
  if (p.poly || move.has(p.g)) continue;
  let best: [number, number] | null = null;
  for (const s of byTag.get(`str:${LEVEL}:${p.tag}`) ?? []) {
    const b = solidAABB(s);
    if (Math.abs(b.min[1] - yOf(p.lo[1])) > 1e-3 || Math.abs((b.max[0] - b.min[0]) - (p.hi[0] - p.lo[0])) > 1e-3 || Math.abs((b.max[2] - b.min[2]) - (p.hi[2] - p.lo[2])) > 1e-3) continue;
    const d: [number, number] = [b.min[0] - p.lo[0], b.min[2] - p.lo[2]];
    if (Math.hypot(...d) <= 3.1 / 12 && (!best || Math.hypot(...d) < Math.hypot(...best))) best = d;
  }
  if (best) move.set(p.g, best);
}
const steel = w.solids.filter(s => /^(str:|col:|brace:|strut:)/.test(s.tag) && !/(bolt|:head|:nut|:end|shank|stud)/.test(s.tag));
const CELL = 2, key = (i: number, k: number) => i * 100003 + k;
const grid = new Map<number, Solid[]>();
for (const s of steel) {
  const b = solidAABB(s);
  for (let i = Math.floor(b.min[0] / CELL); i <= Math.floor(b.max[0] / CELL); i++)
    for (let k = Math.floor(b.min[2] / CELL); k <= Math.floor(b.max[2] / CELL); k++) {
      const g = grid.get(key(i, k)); if (g) g.push(s); else grid.set(key(i, k), [s]);
    }
}
const inside = (s: Solid, p: V3, eps = 1e-4) => {
  for (let j = 0; j < 3; j++) {
    const d = (p[0] - s.c[0]) * s.basis[j][0] + (p[1] - s.c[1]) * s.basis[j][1] + (p[2] - s.c[2]) * s.basis[j][2];
    if (Math.abs(d) > s.h[j] + eps) return false;
  }
  return true;
};
const at = (p: V3) => (grid.get(key(Math.floor(p[0] / CELL), Math.floor(p[2] / CELL))) ?? []).filter(s => inside(s, p));
const IN = 1 / 12;
const bad: { g: string; why: string; at: number[]; src: string }[] = [];
for (const b of D.bolts) {
  const [dx, dz] = move.get(b.g) ?? [0, 0];
  const P = (c: number): V3 => b.ax === 0 ? [c + dx, yOf(b.p[0]), b.p[1] + dz] : b.ax === 1 ? [b.p[0] + dx, yOf(c), b.p[1] + dz] : [b.p[0] + dx, yOf(b.p[1]), c + dz];
  const dir = Math.sign(b.c1 - b.c0), L = Math.abs(b.c1 - b.c0);
  const e = 0.03 * IN;
  const hits = new Set<number>(); let gap = 0;
  const n = Math.max(4, Math.ceil(L / (0.05 * IN)));
  for (let k = 0; k <= n; k++) {
    const c = b.c0 + dir * (e + (L - 2 * e) * k / n);
    const h = at(P(c)); if (!h.length) gap++;
    for (const s of h) hits.add(s.id);
  }
  const why: string[] = [];
  if (!at(P(b.c0 + dir * e)).length) why.push('head not on steel');
  if (!at(P(b.c1 - dir * e)).length) why.push('nut not on steel');
  if (at(P(b.c0 - dir * 0.2 * IN)).length) why.push('head buried in steel');
  if (at(P(b.c1 + dir * 0.2 * IN)).length) why.push('nut buried in steel');
  if (hits.size < 2) why.push(`grip through ${hits.size} piece(s)`);
  if (why.length) bad.push({ g: b.g, why: why.join(', ') + ` (gaps ${gap}/${n + 1})`, at: P((b.c0 + b.c1) / 2).map(v => +v.toFixed(3)), src: b.src.slice(0, 90) });
}
console.log(`${LEVEL}: ${D.bolts.length} bolts, ${bad.length} flagged`);
const byWhy = new Map<string, number>();
for (const x of bad) { const k = x.why.replace(/ \(gaps.*/, ''); byWhy.set(k, (byWhy.get(k) ?? 0) + 1); }
for (const [k, v] of byWhy) console.log(`  ${v}  ${k}`);
fs.writeFileSync(process.env.OUT ?? `/tmp/grip_${LEVEL}.json`, JSON.stringify(bad, null, 1));
