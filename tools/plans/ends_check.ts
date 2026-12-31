// Nothing ends in the air (v2.21.10; the user, 2026-12-31: "conduits need to properly and completely connect to the fixture or other component they power", "random conduits from the floor below come up through the floor and stop"):
// every end of every pipe, conduit and duct from the bottom of the building up to EL, and what it goes into: nine points on the end's face, a little further on, must lie in something that is no part of the run itself.
//   npx esbuild tools/plans/ends_check.ts --bundle --platform=node --format=esm --outfile=$SITE/ends_check.mjs --loader:.json=json && node --max-old-space-size=12000 $SITE/ends_check.mjs [EL 292] [a regular expression on the tags]
//   AIR: meets nothing.  PART: its face stands half beside what it meets.  STUB: comes out of a floor or a wall and stops in the room.  BUILDING: ends in a slab, a wall or steel (right for what goes on in it, and for sleeves).
import { buildSite } from '../../src/scenes/site';
import { solidAABB } from '../../src/world/world';
import { RUN_ENDS } from '../../src/gen/mep';
import type { V3 } from '../../src/core/math';
const EL = +(process.argv[2] ?? 292), R = new RegExp(process.argv[3] ?? '^(?!mech:duct)') /* (ducts are hollow: mep_check.ts ends) */, w = buildSite({ faces: false }).world, S = w.solids, B = S.map(solidAABB), C = 3, G = new Map<string, number[]>();
const cell = (v: number) => Math.floor(v / C);
B.forEach((b, k) => { if (b.min[1] > EL - 302 + 2 || Math.max(b.max[0] - b.min[0], b.max[2] - b.min[2]) > 400) return; for (let x = cell(b.min[0]); x <= cell(b.max[0]); x++) for (let y = cell(b.min[1]); y <= cell(b.max[1]); y++) for (let z = cell(b.min[2]); z <= cell(b.max[2]); z++) { const q = `${x},${y},${z}`, g = G.get(q); if (g) g.push(k); else G.set(q, [k]); } });
const inside = (k: number, p: V3, tol: number) => { const s = S[k], d = [p[0] - s.c[0], p[1] - s.c[1], p[2] - s.c[2]], l = s.basis.map(a => a[0] * d[0] + a[1] * d[1] + a[2] * d[2]); return l.every((v, q) => Math.abs(v) <= s.h[q] + tol) && s.cuts.every(c => c[0] * l[0] + c[1] * l[1] + c[2] * l[2] <= c[3] + tol); };
const at = (p: V3, own: (t: string) => boolean, tol = 0.004) => { for (const k of G.get(`${cell(p[0])},${cell(p[1])},${cell(p[2])}`) ?? []) { const b = B[k]; if ([0, 1, 2].every(q => p[q] >= b.min[q] - tol && p[q] <= b.max[q] + tol) && !own(S[k].tag) && inside(k, p, tol)) return k; } return -1; };
const BLD = /^(str|arch:(?!light|louvre|mech)|stair:\d|fdn|rock|cur)/, SELF = /:(hub|hanger|sleeve|collar|mark|clip|vd|clamp)$/, out: Record<string, string[]> = { AIR: [], PART: [], STUB: [], BUILDING: [] }; let n = 0;
// (an end on another run's end, or on the line of another run: a riser's next length, a tee in a line of one name)
const E8 = new Map<string, number[]>(), ek = (p: V3) => p.map(v => Math.round(v * 4)); RUN_ENDS.forEach((e, k) => { const [a, b, c] = ek(e.p); for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) { const q = `${a + x},${b + y},${c + z}`, g = E8.get(q); if (g) g.push(k); else E8.set(q, [k]); } });
const onEnd = (k: number) => (E8.get(ek(RUN_ENDS[k].p).join(',')) ?? []).some(j => j !== k && j !== (k ^ 1) && Math.hypot(...[0, 1, 2].map(q => RUN_ENDS[j].p[q] - RUN_ENDS[k].p[q])) < 0.1);
let k0 = -1;
for (const e of RUN_ENDS) { k0++;
  const el = e.p[1] + 302; if (el > EL || !R.test(e.tag) || Math.abs(e.p[0]) > 112 || Math.abs(e.p[2]) > 112) continue; n++; if (onEnd(k0)) continue;
  const spr = /:sprinkler:/.test(e.tag), own = (t: string) => !spr && (t.startsWith(e.tag + ':') && !t.endsWith(':reducer') || t === e.tag) || SELF.test(t), d = e.d, u: V3 = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [d[2], 0, -d[0]], ul = Math.hypot(...u), U = u.map(v => v / ul) as V3, V: V3 = [d[1] * U[2] - d[2] * U[1], d[2] * U[0] - d[0] * U[2], d[0] * U[1] - d[1] * U[0]];
  const face = (f: number) => { const t = new Map<number, number>(); let hit = 0; for (let k = 0; k < 9; k++) { const a = Math.PI / 4 * k, r = k ? e.r * 0.75 : 0, p = [0, 1, 2].map(q => e.p[q] + d[q] * f + (U[q] * Math.cos(a) + V[q] * Math.sin(a)) * r) as V3, h = at(p, own); if (h >= 0) { hit++; t.set(h, (t.get(h) ?? 0) + 1); } } return { hit, k: [...t].sort((a, b) => b[1] - a[1])[0]?.[0] ?? -1 }; };
  let best = face(0.02); for (const f of [0.004, -0.004, 0.012, 0.05, 0.07, -0.02, 0.09, 0.115]) /* (a sheet box's wall is an eighth of an inch thick; a hub between the two takes an inch) */ { if (best.hit === 9) break; const q = face(f); if (q.hit > best.hit) best = q; }
  const where = `${e.tag}  ${e.what.replace(/^.*, its/, 'its')}  @ E ${(103.583 - e.p[0]).toFixed(2)} N ${(103.583 - e.p[2]).toFixed(2)} El ${el.toFixed(2)}  (${e.p.map((v, q) => (q === 1 ? el : v).toFixed(2)).join(', ')})  toward ${d.map(v => v.toFixed(1)).join(',')}  r ${(e.r * 12).toFixed(1)}"`, met = best.k >= 0 ? S[best.k].tag : '';
  if (best.hit < 9 && !(best.hit === 0 && e.closed)) { let far = ''; if (!best.hit) for (const f of [0.15, 0.3, 0.5, 0.8, 1.2]) { const q = face(f); if (q.hit) { far = `; ${f} ft on: ${S[q.k].tag}`; break; } }
    const back = !best.hit && Math.abs(d[1]) > 0.9 && [0.3, 0.8, 1.5, 2.5, 3.5].some(f => { const k = at([0, 1, 2].map(q => e.p[q] - d[q] * f) as V3, own); return k >= 0 && BLD.test(S[k].tag); });
    out[best.hit ? 'PART' : back ? 'STUB' : 'AIR'].push(`${where}${best.hit ? `  ${best.hit}/9 in ${met}` : far}${e.closed ? '  (closed)' : ''}`); }
  else if (best.hit && BLD.test(met)) out.BUILDING.push(`${where}  in ${met}`);
}
console.log(n, 'ends under El', EL); for (const [k, L] of Object.entries(out)) { console.log(`== ${k} ${L.length}`); for (const l of L.sort()) console.log('  ' + l); }
