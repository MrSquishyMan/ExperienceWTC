// Layers too thin to be told apart on the screen (v2.20.18; the user: "Z-fighting at the extinguisher cabinets and older pull station / emergency button designs"): two faces of different materials that look the same way,
// one over the other by less than GAP inches: Nanite rounds a mesh's corners to about a millimetre and the depth buffer cannot tell them apart from across a room.  The doors', cabinets' and items' own parts too, each group in its
// own frame (zfight_scan.ts and the site check look only at the building's fixed solids).
//   npx esbuild tools/plans/thin_scan.ts --bundle --platform=node --format=esm --outfile=<tmp>.mjs --loader:.json=json; GAP=0.045 EL='[263,275]' node <tmp>.mjs
import { buildSite } from '../../src/scenes/site';
import { decodeBaked } from '../../src/world/cull_baked';
import fs from 'node:fs';
import { clipPoly, polyArea } from '../../src/world/cutgeom';
import { worldFaces } from '../../src/world/overlap';
import { solidAABB, type Solid } from '../../src/world/world';
type V3 = [number, number, number]; interface F { s: Solid; n: V3; d: number; poly: V3[]; bb: number[] }
const GAP = Number(process.env.GAP ?? 0.045) / 12, EL = (JSON.parse(process.env.EL ?? '[238,276]') as number[]).map(e => e - 302), BAKED = process.env.CULL ? await decodeBaked(fs.readFileSync(process.env.CULL, 'utf8')) : null /* (v2.21.8: the hidden faces as tools/baked_cull.mjs left them: minutes saved) */, w = buildSite({ baked: BAKED }).world, said = new Map<string, { n: number; area: number; gap: number[]; at: string }>();
const T0 = Date.now(), say = (t: string) => console.error(`${((Date.now() - T0) / 1000).toFixed(0)} s: ${t}`), [PART, OF] = (process.env.SHARD ?? '0/1').split('/').map(Number); say('the site is built'); let turn = 0;
const group = (name: string, S: Solid[], off: number[]) => {
  if (turn++ % OF !== PART) return;
  const by = new Map<string, F[]>(), t0 = Date.now();
  for (const s of S) if (s.faces) for (const f of worldFaces(s, true)) { const n = f.n as V3, q = f.poly as V3[], k = n.map(v => Math.round(v * 500)).join(','), bb = [0, 1, 2].map(a => Math.min(...q.map(p => p[a]))).concat([0, 1, 2].map(a => Math.max(...q.map(p => p[a])))); let L = by.get(k); if (!L) by.set(k, L = []); L.push({ s, n, d: n[0] * q[0][0] + n[1] * q[0][1] + n[2] * q[0][2], poly: q, bb }); }
  // (only pairs with a solid thinner than GAP in them, or near one another by less than GAP on small faces: what lies in one plane of one material is passed over at once)
  for (const L0 of by.values()) { const mats = new Map<string, F[]>(); for (const f of L0) { let M = mats.get(f.s.mat); if (!M) mats.set(f.s.mat, M = []); M.push(f); } if (mats.size < 2) continue; for (const M of mats.values()) M.sort((a, b) => a.d - b.d);
    for (const [ma, A] of mats) for (const [mb, B] of mats) if (ma !== mb) { let lo = 0; for (const p of A) { while (lo < B.length && B[lo].d < p.d - 1e-6) lo++; for (let j = lo; j < B.length && B[j].d - p.d < GAP; j++) { const q = B[j]; if (q.d - p.d < 1e-6 && ma > mb || [0, 1, 2].some(k => p.bb[k] > q.bb[k + 3] + GAP || q.bb[k] > p.bb[k + 3] + GAP)) continue;
      let poly = p.poly; for (let e = 0; e < q.poly.length && poly.length >= 3; e++) { const P = q.poly[e], Q = q.poly[(e + 1) % q.poly.length], u = [Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]], o = [u[1] * q.n[2] - u[2] * q.n[1], u[2] * q.n[0] - u[0] * q.n[2], u[0] * q.n[1] - u[1] * q.n[0]], l = Math.hypot(...o); if (l < 1e-9) continue; poly = clipPoly(poly, [o[0] / l, o[1] / l, o[2] / l, (o[0] * P[0] + o[1] * P[1] + o[2] * P[2]) / l]) as V3[]; }
      const A = poly.length >= 3 ? polyArea(poly) * 144 : 0; if (A < 0.01) continue;
      const k = `${name}${p.s.tag.replace(/\d+/g, '#')} ${p.s.mat} | ${q.s.tag.replace(/\d+/g, '#')} ${q.s.mat}`, g = (q.d - p.d) * 12, c = [0, 1, 2].map(a => poly.reduce((v, x) => v + x[a] / poly.length, 0) + off[a]), t = said.get(k) ?? { n: 0, area: 0, gap: [9, 0], at: `${c[0].toFixed(2)}, El ${(c[1] + 302).toFixed(2)}, ${c[2].toFixed(2)}` }; t.n++; t.area += A; t.gap = [Math.min(t.gap[0], g), Math.max(t.gap[1], g)]; said.set(k, t); } } } }
  if (Date.now() - t0 > 5000) say(`${name || 'a cell'} at ${off.map(v => v.toFixed(0))}: ${S.length} solids, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
};
const inEl = (y0: number, y1: number) => y1 > EL[0] && y0 < EL[1];
if (process.env.PARTS !== 'only') { const C = new Map<string, Solid[]>(); for (const s of w.solids) { if (s.dynamic) continue; const b = solidAABB(s); if (!inEl(b.min[1], b.max[1]) || Math.max(Math.abs(b.min[0]), Math.abs(b.max[0]), Math.abs(b.min[2]), Math.abs(b.max[2])) > 125) continue; for (let x = Math.floor(b.min[0] / 6); x <= Math.floor(b.max[0] / 6); x++) for (let z = Math.floor(b.min[2] / 6); z <= Math.floor(b.max[2] / 6); z++) { const k = `${x},${z}`; let L = C.get(k); if (!L) C.set(k, L = []); L.push(s); } } for (const L of C.values()) group('', L, [0, 0, 0]); }
for (const d of w.doors) if (inEl(d.hinge[1] - 7, d.hinge[1] + 7)) for (const m of d.movers) group(`[${d.label.replace(/[\d-]+/g, '#')}] `, m.parts.map(p => p.s), d.hinge);
for (const q of w.items) if (inEl(q.home[1] - 3, q.home[1] + 3)) for (const role of new Set(q.parts.map(p => p.role))) group(`[${q.name.replace(/\d+/g, '#')}] `, q.parts.filter(p => p.role === role).map(p => p.s), q.home);
for (const [k, v] of [...said].sort((a, b) => b[1].area - a[1].area)) console.log(`${v.gap[0].toFixed(3)}..${v.gap[1].toFixed(3)}"  ${v.area.toFixed(1)} sq in in ${v.n}  at ${v.at}  ${k}`);
console.log('kinds:', said.size);
