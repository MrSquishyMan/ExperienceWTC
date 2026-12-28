// The machine rooms' own work (mechanical, plumbing, electrical, fire alarm) against itself and the building: overlaps and faces that fight, in seconds instead of the full checks' minutes (v2.17).
//   npx esbuild tools/plans/mep_check.ts --bundle --platform=node --format=esm --outfile=$SITE/mep_check.mjs && SITE=<a folder> node $SITE/mep_check.mjs [alone] [zf] [sum] [hang]
//   alone: only that work, 8 s; without: the whole site, 40 s, and SITE/all.tsv is written, every solid's box, which route3d.mjs, b6_power.py and b6_fire.py read.  zf: the faces too.
//   ends: every end of a duct, a pipe or a conduit that joins nothing (RULES 159).
//   TAGS: another part instead (v2.19.2: TAGS="^elev:fe50"), by its tags.
//   clips: the conduits' places that hang, with nothing near to clip them to (RULES 164).
//   hollow: the ducts as their sheets.  sum: in groups; hang: the hangers with it.  The checks that count are tools/test.mjs's.
import { writeFileSync } from 'node:fs';
import { buildSite } from '../../src/scenes/site';
import { buildB6Mech } from '../../src/building/b6_mech';
import { World, solidAABB } from '../../src/world/world';
import { polyDepth, obbDepth, worldFaces } from '../../src/world/overlap';
import { embedded } from '../../qa/embed';
import { clipPoly, polyArea } from '../../src/world/cutgeom';
import { CLIPLESS, DUCTS, NONE, RUN_ENDS } from '../../src/gen/mep';
const OUT = (process.env.SITE ?? '.').replace(/\/$/, '') + '/', T0 = Date.now(), lone = process.argv.includes('alone'), R = process.env.TAGS ? new RegExp(process.env.TAGS) : /^(mech|plumb:b6|elec|fa):/; let w: World;
DUCTS.hollow = process.argv.includes('hollow');   // (a duct is a full block here: nothing passes through its air; `hollow`: as it is built)
if (lone) { w = new World('t'); for (const n of buildB6Mech(w).notes) console.log(n); } else { const s = (buildSite as any)({ faces: false }); w = s.world; for (const n of s.report.notes.filter((x: string) => /B6's|mech|MEP/.test(x))) console.log(n); }
const all = w.solids.filter(s => (s.occluder || s.glass) && !(s as any).dynamic), bb = all.map(solidAABB), mine = all.map(s => R.test(s.tag)), nm = (s: any) => `${s.tag.split(':').slice(1, /^elec/.test(s.tag) ? 4 : 3).join(':')} ${s.src.split(': ').slice(-1)[0].slice(0, 44)}`;
console.log(all.length, 'solids,', mine.filter(Boolean).length, 'of MEP', ((Date.now() - T0) / 1000).toFixed(0), 's; most cuts', all.reduce((a, s, k) => mine[k] ? Math.max(a, s.cuts.length) : a, 0));
{ const nan = all.filter((_, k) => ![...bb[k].min, ...bb[k].max].every(Number.isFinite)); if (nan.length) { console.log('INVALID coordinates in', nan.length, 'solids: NOT CHECKED'); for (const q of nan.slice(0, 12)) console.log('  ', nm(q), q.c, q.h); process.exit(1); } }
writeFileSync(OUT + 'mep.tsv', all.map((s, k) => mine[k] ? [s.tag, s.src.slice(-60).replace(/\s/g, ' '), ...bb[k].min.map(v => v.toFixed(3)), ...bb[k].max.map(v => v.toFixed(3))].join('\t') : '').filter(Boolean).join('\n'));
if (!lone) writeFileSync(OUT + 'all.tsv', w.solids.filter(s => s.occluder || s.glass).map(s => { const b = solidAABB(s); return b.max[1] < -64 || b.min[1] > -36 ? '' : [s.tag, (s as any).dynamic ? 1 : 0, ...b.min.map(v => v.toFixed(3)), ...b.max.map(v => v.toFixed(3))].join('\t'); }).filter(Boolean).join('\n'));
// v2.19.2: the room each casing's access door swings in, for what is set down by them (b6_power.py)
if (!lone) writeFileSync(OUT + 'doors.json', JSON.stringify(w.doors.filter(d => /^access door/.test(d.label)).map(d => { const z = [Math.sin(d.closedYaw), Math.cos(d.closedYaw)], o = [d.swing * z[1], -d.swing * z[0]], R = d.reach, X = [0, z[0] * R, o[0] * R, (z[0] + o[0]) * R].map(v => v + d.hinge[0]), Z = [0, z[1] * R, o[1] * R, (z[1] + o[1]) * R].map(v => v + d.hinge[2]), y = d.hinge[1] + 302; return [Math.min(...X), y - 1, Math.min(...Z), Math.max(...X), y + 5, Math.max(...Z)].map(v => +v.toFixed(3)); })));
const C = 4, grid = new Map<string, number[]>(), box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; bb.forEach((b, k) => { if (mine[k]) for (let q = 0; q < 3; q++) { box[q] = Math.min(box[q], b.min[q]); box[q + 3] = Math.max(box[q + 3], b.max[q]); } });
const near = (b: any) => [0, 1, 2].every(q => b.min[q] < box[q + 3] + 0.1 && b.max[q] > box[q] - 0.1), cells = (b: any) => { const o: string[] = []; for (let x = Math.floor(Math.max(b.min[0], box[0]) / C); x <= Math.floor(Math.min(b.max[0], box[3]) / C); x++) for (let y = Math.floor(Math.max(b.min[1], box[1]) / C); y <= Math.floor(Math.min(b.max[1], box[4]) / C); y++) for (let z = Math.floor(Math.max(b.min[2], box[2]) / C); z <= Math.floor(Math.min(b.max[2], box[5]) / C); z++) o.push(`${x},${y},${z}`); return o; };
bb.forEach((b, k) => { if (near(b)) for (const c of cells(b)) { const g = grid.get(c); if (g) g.push(k); else grid.set(c, [k]); } });
// v2.18.0 (RULES 159): every run's two ends: each joins another piece of work, a machine, a wall or a floor, or leaves the room (over B4's floor, beyond the perimeter)
const OPEN: string[] = [];
if (process.argv.includes('ends')) for (const e of RUN_ENDS) {
  if (e.p[1] + 302 > 264.4 || Math.max(Math.abs(e.p[0]), Math.abs(e.p[2])) > 106 || Math.abs(e.p[0]) + Math.abs(e.p[2]) > 204.5) continue;
  // a short piece out of the end, as thick: whatever it meets that is not the run itself or what carries it
  const u: any = Math.abs(e.d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], k = u[0] * e.d[0] + u[1] * e.d[1] + u[2] * e.d[2], a = u.map((v: number, i: number) => v - k * e.d[i]), l = Math.hypot(a[0], a[1], a[2]), A = a.map((v: number) => v / l), B = [e.d[1] * A[2] - e.d[2] * A[1], e.d[2] * A[0] - e.d[0] * A[2], e.d[0] * A[1] - e.d[1] * A[0]], h = Math.max(0.02, e.r * 1.05);
  let met = '', far = ''; for (const reach of [0.06, 0.3, 0.8, 2]) { if (met) break; const q: any = { c: e.p.map((v, i) => v + e.d[i] * (reach / 2 - 0.02)), h: [h, h, reach / 2 + 0.02], basis: [A, B, e.d], cuts: [] }, b = solidAABB(q); far = met ? far : reach > 0.06 ? `, next to it within ${reach} ft` : ''; for (const c of cells(b)) for (const j of grid.get(c) ?? []) { const s = all[j]; if (s.tag.startsWith(e.tag + ':') && !/:reducer$/.test(s.tag) || /:(hanger|sleeve|collar|mark|vd)$|^arch:mech:base/.test(s.tag)) continue; if (![0, 1, 2].every(i => Math.min(bb[j].max[i], b.max[i]) - Math.max(bb[j].min[i], b.min[i]) > 0) || polyDepth(q, s) < 1e-4) continue; met = s.tag; break; } }
  if ((!met || far) && !e.closed) OPEN.push(`${met ? '' : 'NOTHING '}${e.tag}  ${e.what.slice(0, 40)}${/first end$/.test(e.what) ? ' FIRST' : ' LAST'}${met ? far + ': ' + met : ''}  @ ${e.p.map((v, i) => (v + (i === 1 ? 302 : 0)).toFixed(1)).join(', ')}  toward ${e.d.map(v => v.toFixed(1)).join(',')}`); else if (!met && process.argv.includes('closed')) OPEN.push(`(closed) ${e.tag}  ${e.what.slice(0, 70)} @ ${e.p.map((v, i) => (v + (i === 1 ? 302 : 0)).toFixed(1)).join(', ')}`);
}
if (process.argv.includes('ends')) { console.log(OPEN.length, 'ends that join nothing, of', RUN_ENDS.length); for (const o of OPEN) console.log('  ', o); }
const M = new Map<string, [number, number, string]>(); let n = 0, zf = 0; const Z = new Map<string, [number, string]>(), F = new Map<number, any[]>(), faces = (k: number) => { let f = F.get(k); if (!f) { const s = all[k]; if (!s.faces) s.faces = 0xffffffff; f = worldFaces(s, true) as any[]; F.set(k, f); } return f; };
// v2.19.13: what turns stands at its own hinge or stem: a safety valve's lever was carried twice as far as its place, out of the building, and every check passed it
{ let far = 0; for (const d of w.doors) for (const p of d.parts ?? []) { const b = solidAABB(p.s), q = Math.max(...[0, 1, 2].map(k => Math.max(b.min[k] - d.hinge[k], d.hinge[k] - b.max[k]))); if (q > 10) { far++; console.log('FAR FROM ITS HINGE', d.label, q.toFixed(1), 'ft'); break; } } console.log(far, 'moving parts far from their hinges, of', w.doors.length, 'doors and valves'); if (far) process.exitCode = 1; }
if (process.argv.includes('clips')) for (const c of CLIPLESS) console.log('ON A HANGER', c);
const doorsOpen = process.argv.includes('zf');
for (let k = 0; k < all.length; k++) { if (!mine[k]) continue; const seen = new Set<number>();
  for (const c of cells(bb[k])) for (const j of grid.get(c)!) { if (j === k || seen.has(j) || mine[j] && j < k) continue; seen.add(j); const a = bb[k], b = bb[j]; if (![0, 1, 2].every(q => Math.min(a.max[q], b.max[q]) - Math.max(a.min[q], b.min[q]) > -1e-3)) continue; if (embedded(all[k].tag, all[j].tag)) continue;
    if ([0, 1, 2].every(q => Math.min(a.max[q], b.max[q]) - Math.max(a.min[q], b.min[q]) > 1e-4)) { const d = all[k].cuts.length || all[j].cuts.length ? polyDepth(all[k], all[j]) : obbDepth(all[k], all[j]); if (d > 1e-3) { n++; const key = nm(all[k]) + ' | ' + nm(all[j]), o = M.get(key) ?? [0, 0, '']; M.set(key, [o[0] + 1, Math.max(o[1], d * 12), all[k].c.map(v => v.toFixed(1)).join(',')]); } }
    if (doorsOpen) for (const p of faces(k)) for (const q of faces(j)) { if (Math.abs(p.n[0] - q.n[0]) + Math.abs(p.n[1] - q.n[1]) + Math.abs(p.n[2] - q.n[2]) > 1e-3) continue; const dp = p.n[0] * (p.poly[0][0] - q.poly[0][0]) + p.n[1] * (p.poly[0][1] - q.poly[0][1]) + p.n[2] * (p.poly[0][2] - q.poly[0][2]); if (Math.abs(dp) > 2.5e-3) continue;
      let poly = p.poly; for (let e = 0; e < q.poly.length && poly.length >= 3; e++) { const A = q.poly[e], B = q.poly[(e + 1) % q.poly.length], ed = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], o = [ed[1] * q.n[2] - ed[2] * q.n[1], ed[2] * q.n[0] - ed[0] * q.n[2], ed[0] * q.n[1] - ed[1] * q.n[0]], l = Math.hypot(o[0], o[1], o[2]); poly = clipPoly(poly, [o[0] / l, o[1] / l, o[2] / l, (o[0] * A[0] + o[1] * A[1] + o[2] * A[2]) / l - 5e-4]); }
      if (poly.length >= 3 && polyArea(poly) > 1e-5) { zf++; const key = nm(all[k]) + ' | ' + nm(all[j]), o = Z.get(key) ?? [0, '']; Z.set(key, [o[0] + 1, p.poly[0].map((v: number) => v.toFixed(2)).join(',') + ' n ' + p.n.map((v: number) => v.toFixed(1)).join(',')]); } }
  } }
const G = process.argv.includes('sum');
if (G) { const T = new Map<string, [number, number, string, string]>(); for (const [k, v] of M) { const [a, b] = k.split(' | '); if (/light:/.test(k) || (/hanger/.test(k) && !process.argv.includes('hang'))) { const kk = /light:/.test(k) ? 'LIGHTS with ' + a.split(' ')[0] : 'HANGERS'; const o = T.get(kk) ?? [0, 0, '', '']; T.set(kk, [o[0] + v[0], Math.max(o[1], v[1]), v[2], '']); continue; } const kk = a.split(' ')[0] + ' | ' + b.split(' ')[0]; const o = T.get(kk) ?? [0, 0, '', '']; T.set(kk, [o[0] + v[0], Math.max(o[1], v[1]), v[1] > o[1] ? v[2] : o[2], v[1] > o[1] ? b.slice(b.indexOf(' ') + 1) : o[3]]); }
  console.log(n, 'overlaps in', T.size, 'groups'); for (const [k, v] of [...T].sort((a, b) => b[1][1] - a[1][1])) console.log('  ', v[0], v[1].toFixed(2) + '"', k, '@', v[2], v[3]); }
else console.log(n, 'overlaps'); if (!G) for (const [k, v] of [...M].sort((a, b) => b[1][1] - a[1][1]).slice(0, 60)) console.log('  ', v[0], v[1].toFixed(2) + '"', k, '@', v[2]);
if (doorsOpen) { console.log(zf, 'z-fights'); for (const [k, v] of [...Z].slice(0, 40)) console.log('  ', v[0], k, v[1]); }
console.log(((Date.now() - T0) / 1000).toFixed(0), 's');
writeFileSync(OUT + 'nohang.txt', NONE.join('\n'));
