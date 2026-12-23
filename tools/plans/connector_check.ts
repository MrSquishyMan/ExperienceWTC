// Connector-side check (v2.12.6; the user: "make sure connectors are on the correct side of the beams and columns"), on the built site, every level at once:
//   bolt: its head and its nut each bear on steel (eight points round the hole too: a bolt past a piece's edge fails), no open gap in the grip, two pieces or more;
//   leg:  a connection angle's leg lies on steel of another piece (a beam's or column's face, a plate) with one of its two faces, over at least MIN (0.5) of it.
// Cuts count (a cope is air).  usage: npx esbuild tools/plans/connector_check.ts --bundle --platform=node --format=esm --outfile=X.mjs --loader:.json=json
//   [ONLY=F7,F8] [RX=':f1i:'] [OUT=file.json] node X.mjs
import { buildSite } from '../../src/scenes/site';
import { lightWorld } from './light_world';
import { solidAABB, type Solid } from '../../src/world/world';
import { solidFaces } from '../../src/world/cutgeom';
import fs from 'node:fs';
type V3 = [number, number, number];
const w = process.env.ONLY ? lightWorld(process.env.ONLY) : buildSite({ faces: false }).world, RX = new RegExp(process.env.RX ?? '.'), IN = 1 / 12, MIN = +(process.env.MIN ?? .5);
const steel = w.solids.filter(s => /^(str|col|brace|strut|spandrel|truss|corner|pc|ext|wall)/.test(s.tag) && !/(bolt|shank|stud|weld|deck)/.test(s.tag));
const CELL = 2, grid = new Map<string, Solid[]>();
for (const s of steel) { const b = solidAABB(s); for (let i = Math.floor(b.min[0] / CELL); i <= Math.floor(b.max[0] / CELL); i++) for (let k = Math.floor(b.min[2] / CELL); k <= Math.floor(b.max[2] / CELL); k++) { const q = i + ',' + k, g = grid.get(q); if (g) g.push(s); else grid.set(q, [s]); } }
const inside = (s: Solid, p: V3) => {
  const d = [p[0] - s.c[0], p[1] - s.c[1], p[2] - s.c[2]], l = s.basis.map(b => d[0] * b[0] + d[1] * b[1] + d[2] * b[2]);
  for (let j = 0; j < 3; j++) if (Math.abs(l[j]) > s.h[j] + 1e-4) return false;
  return s.cuts.every(c => c[0] * l[0] + c[1] * l[1] + c[2] * l[2] <= c[3] + 1e-4);
};
const at = (p: V3) => (grid.get(Math.floor(p[0] / CELL) + ',' + Math.floor(p[2] / CELL)) ?? []).filter(s => inside(s, p));
const all = new Map<string, Solid[]>();
for (const s of w.solids) { if (/(bolt|shank|stud)/.test(s.tag)) continue; const b = solidAABB(s); if (b.max[0] - b.min[0] > 60 || b.max[2] - b.min[2] > 60) continue; for (let i = Math.floor(b.min[0] / CELL); i <= Math.floor(b.max[0] / CELL); i++) for (let k = Math.floor(b.min[2] / CELL); k <= Math.floor(b.max[2] / CELL); k++) { const q = i + ',' + k, g = all.get(q); if (g) g.push(s); else all.set(q, [s]); } }
const near = (p: V3) => (all.get(Math.floor(p[0] / CELL) + ',' + Math.floor(p[2] / CELL)) ?? []).filter(s => inside(s, p));
const add = (p: V3, a: V3, t: number, b?: V3, u = 0): V3 => [0, 1, 2].map(i => p[i] + a[i] * t + (b ? b[i] * u : 0)) as V3;
type Bad = { s?: Solid; kind: string; tag: string; why: string; at: number[]; src: string }; const bad: Bad[] = []; const tot = new Map<string, number>(), lv = (t: string) => t.split(':')[1];
const flag = (kind: string, s: Solid, why: string, p: V3) => bad.push({ s, kind, tag: s.tag, why, at: [p[0], p[1] + 302, p[2]].map(v => +v.toFixed(3)), src: (s.src ?? '').slice(0, 160) });
const thin = (s: Solid) => s.h.indexOf(Math.min(...s.h));
for (let i = 0; i < w.solids.length - 1; i++) {
  const H = w.solids[i]; if (!/^str:.*bolt:head$/.test(H.tag) || !RX.test(H.tag)) continue;
  const N = w.solids[i + 1]; if (!/bolt:nut$/.test(N.tag)) continue;
  const v: V3 = [0, 1, 2].map(k => N.c[k] - H.c[k]) as V3, L0 = Math.hypot(...v), a = v.map(x => x / L0) as V3;
  const ax = H.basis.map(b => Math.abs(b[0] * a[0] + b[1] * a[1] + b[2] * a[2])), m = ax.indexOf(Math.max(...ax)), u = H.basis[(m + 1) % 3] as V3, q = H.basis[(m + 2) % 3] as V3;
  const c0 = add(H.c as V3, a, H.h[m]), L = L0 - H.h[m] - N.h[m], af = Math.min(H.h[(m + 1) % 3], H.h[(m + 2) % 3]), e = .03 * IN; tot.set('bolt ' + lv(H.tag), (tot.get('bolt ' + lv(H.tag)) ?? 0) + 1);
  const why: string[] = [], hits = new Set<number>(); let gap = 0, run = 0, before = '', open = 0;                 // (open: the longest gap that is not the inside of one tube)
  const n = Math.max(6, Math.ceil(L / (.05 * IN)));
  for (let k = 0; k <= n; k++) { const h = at(add(c0, a, e + (L - 2 * e) * k / n)); if (!h.length) { gap++; run++; } else { const mem = h.map(s => s.tag.replace(/:pl\d$/, '')).filter(t => /:(beam|hanger|pipe)/.test(t) || /^col/.test(t)); if (run && !mem.some(t => before.split('+').includes(t))) open = Math.max(open, run * L / n); run = 0; before = mem.join('+'); } h.forEach(s => hits.add(s.id)); }
  for (const [nm, t] of [['head', e], ['nut', L - e]] as const) {
    if (!at(add(c0, a, t)).length) { why.push(nm + ' not on steel'); continue; }
    let on = 0; for (let k = 0; k < 8; k++) if (at(add(add(c0, a, t), u, Math.cos(k * Math.PI / 4) * af * .8, q, Math.sin(k * Math.PI / 4) * af * .8)).length) on++;
    if (on < 7) why.push(`${nm} over an edge (${8 - on}/8)`);
  }
  if (open > .1 * IN && !why.some(x => /not on/.test(x))) why.push(`gap in the grip`);
  if (hits.size < 2) why.push('one piece only');
  if (why.length) {
    flag('bolt', H, why.join(', '), add(c0, a, L / 2)); const row: string[] = []; let last = '';                      // (what stands along its axis, 4" past both ends)
    for (let t = -4 * IN; t <= L + 4 * IN; t += .04 * IN) { const o = near(add(c0, a, t)).map(x => x.tag.replace(/^str:/, '')).sort().join('+') || '-'; if (o !== last) { row.push(`${(t * 12).toFixed(2)} ${o}`); last = o; } }
    (bad[bad.length - 1] as Bad & { row: string }).row = `grip ${(L * 12).toFixed(2)}: ` + row.join(' > ');
  }
}
for (const s of steel) {
  if (!RX.test(s.tag) || !/^str:.*:conn:.*(angle|clip|seat|top[LR]?$)/.test(s.tag)) continue;
  const m = thin(s), i = (m + 1) % 3, j = (m + 2) % 3; if (s.h[m] > .6 * IN || Math.min(s.h[i], s.h[j]) < .9 * IN) continue;
  tot.set('leg ' + lv(s.tag), (tot.get('leg ' + lv(s.tag)) ?? 0) + 1);
  // on steel straight away, or across a gap (a shim's, a fit's): the least gap at which half of it stands before steel
  const A = s.basis as V3[]; const res: [number, number, string][] = [];
  for (const g of [.04, .15, .4, .8]) { let best = 0; const seen = new Set<string>();
    for (const sg of [1, -1]) { let on = 0, n = 0;
      for (let p = 0; p < 7; p++) for (let q = 0; q < 7; q++) { const c = add(add(s.c as V3, A[i], ((p + .5) / 3.5 - 1) * s.h[i], A[j], ((q + .5) / 3.5 - 1) * s.h[j]), A[m], sg * (s.h[m] - .01 * IN)); if (!inside(s, c)) continue; n++; const o = at(add(c, A[m], sg * g * IN)).filter(x => x !== s && !(x.tag === s.tag && Math.abs(x.basis[thin(x)][0] * A[m][0] + x.basis[thin(x)][1] * A[m][1] + x.basis[thin(x)][2] * A[m][2]) < .5)); if (o.length) { on++; seen.add(o[0].tag); } }
      best = Math.max(best, n ? on / n : 0); }
    res.push([g, best, [...seen].slice(0, 3).join(' + ')]); if (best >= MIN) break; }
  const top = res.reduce((x, y) => y[1] > x[1] ? y : x), last = res[res.length - 1];
  if (last[1] < MIN) {
    let far = ''; for (let g = .1; g < 9 && !far; g += .1) for (const sg of [1, -1]) { const o = at(add(s.c as V3, A[m], sg * (s.h[m] + g * IN))).filter(x => x !== s && x.tag !== s.tag); if (o.length) { far = `; ${g.toFixed(1)}" to ${o[0].tag}`; break; } }       // (the nearest steel before its middle)
    flag('leg', s, `${Math.round(top[1] * 100)}% on ${top[2] || 'nothing'}${far}`, s.c as V3);
  }
  else if (last[0] > .2) flag('leg', s, `gap ${last[0]}" to ${last[2]}`, s.c as V3);
}
console.log([...tot].map(([k, v]) => `${k} ${v}`).join(' | '));
const g = new Map<string, number>(); for (const b of bad) { const k = `${b.kind} ${lv(b.tag)}: ${b.kind === 'leg' ? b.why.startsWith('gap') ? 'gap' : (parseInt(b.why) === 0 ? '0%' : parseInt(b.why) < 25 ? '< 25%' : '< 50%') : b.why.replace(/ \(\d.8\)/g, '')}`; g.set(k, (g.get(k) ?? 0) + 1); }
for (const [k, v] of [...g].sort()) console.log(String(v).padStart(5), k);
// SHEET=file: one of every family (detail, piece), the steel round it and the piece itself marked, for tools/plans/connector_sheet.py
if (process.env.SHEET) {
  const fam = new Map<string, Bad>(), out: unknown[] = [], pick = new RegExp(process.env.PICK ?? '.');
  for (const b of bad) { const d = (b.src.match(/detail (\w+)/) ?? [0, b.src.slice(0, 24)])[1], k = `${b.kind} ${d} ${b.tag.split(':').pop()} ${b.kind === 'leg' ? b.why.split(' on')[0].replace(/^gap.*/, 'gap') : ''}`; if (pick.test(k + ' ' + b.tag) && !fam.has(k)) fam.set(k, b); }
  for (const [k, b] of fam) { const R = 1.7, [x, e, z] = b.at, y = e - 302, items: unknown[] = [];
    for (const s of w.solids) { if (/^(arch|slurry|terrain|ground|rock)/.test(s.tag) || /stud|weld|deck/.test(s.tag)) continue; const q = solidAABB(s); if (q.max[0] < x - R || q.min[0] > x + R || q.max[1] < y - R || q.min[1] > y + R || q.max[2] < z - R || q.min[2] > z + R) continue;
      items.push({ tag: s === b.s ? 'MARK' : s.tag, polys: solidFaces(s.h, s.cuts).filter(f => f).map(f => f!.poly.map(p => [0, 1, 2].map(i => +(s.c[i] + s.basis[0][i] * p[0] + s.basis[1][i] * p[1] + s.basis[2][i] * p[2]).toFixed(4)))) }); }
    const m = thin(b.s!), n = b.kind === 'leg' ? b.s!.basis[m] : [1, 0, 0]; out.push({ name: `${k} | ${b.tag} | ${b.why}`.slice(0, 110), c: b.at, n, items }); }
  fs.writeFileSync(process.env.SHEET, JSON.stringify(out)); console.log(`${out.length} families`);
}
fs.writeFileSync(process.env.OUT ?? 'connector_check.json', JSON.stringify(bad, (k, v) => k === 's' ? undefined : v));
