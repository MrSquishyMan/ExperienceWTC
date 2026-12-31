// v2.15.9: which faces of B6's and B5's masonry look into which space -> data/tower_a/b6_paint.json: for the walls' boxes (by their number in b6_walls.json), cut pieces and polygons, the faces
// painted: 'm' the mechanical equipment room's yellow (the user: "ALL walls facing the room", no band), 's' the stairs', their vestibules' and the corridor's (A-A-4: "masonry, painted"; cream as `106 Floor Stairs.png`), 3 cement parging, the plenum's and the A.C. shafts' (v2.15.25).
//   The air of the two levels is filled from a point in each space, on cells of 3"; masonry, floors, doors (shut) and the fans' openings stop it.  A face belongs to the space before it.
// usage: npx esbuild tools/plans/b6_paint.ts --bundle --platform=node --format=esm --outfile=<tmp>/paint.mjs --loader:.json=json ; node --max-old-space-size=8192 <tmp>/paint.mjs data/tower_a/b6_paint.json [<tmp>/paint.pgm]
import { buildSite } from '../../src/scenes/site';
import { solidAABB, dirToWorld, type Solid } from '../../src/world/world';
import { solidFace } from '../../src/world/cutgeom';
import type { V3 } from '../../src/core/math';
import W from '../../data/tower_a/b6_walls.json';
import fs from 'node:fs';
const C = 0.25, X0 = -108, Z0 = -108, Y0 = 241.8 - 302, NX = 864, NZ = 864, NY = 84, id = (i: number, j: number, k: number) => (j * NZ + k) * NX + i;
const w = buildSite({ faces: false }).world, G = new Uint8Array(NX * NY * NZ);   // 0 air, 1 solid, then the spaces
const cell = (v: number, o: number) => Math.floor((v - o) / C), mid = (i: number, o: number) => o + (i + 0.5) * C;
const plain = (s: Solid) => !s.cuts.length && s.basis.every(v => Math.max(...v.map(Math.abs)) > 0.999999);
const fill = (lo: V3, hi: V3, test: ((p: V3) => boolean) | null) => { for (let j = Math.max(0, cell(lo[1], Y0)); j <= Math.min(NY - 1, cell(hi[1], Y0)); j++) for (let k = Math.max(0, cell(lo[2], Z0)); k <= Math.min(NZ - 1, cell(hi[2], Z0)); k++) for (let i = Math.max(0, cell(lo[0], X0)); i <= Math.min(NX - 1, cell(hi[0], X0)); i++) {
  const p: V3 = [mid(i, X0), mid(j, Y0), mid(k, Z0)]; if (p[0] < lo[0] || p[0] > hi[0] || p[1] < lo[1] || p[1] > hi[1] || p[2] < lo[2] || p[2] > hi[2] || (test && !test(p))) continue; G[id(i, j, k)] = 1; } };
for (const s of w.solids) {
  if (!/^arch:(b6w|b5:(slab|casing|edge|hh)|b4:(slab|casing)|fdn:(slab|casing))|^elev:fe50:door/.test(s.tag)) continue; const b = solidAABB(s); if (b.max[1] < Y0 || b.min[1] > Y0 + NY * C) continue;
  if (plain(s)) { fill(b.min, b.max, null); continue; }
  const P: [V3, number][] = []; for (let k = 0; k < 6 + s.cuts.length; k++) { const f = solidFace(s.h as V3, s.cuts as never, k); if (!f) continue; const n = dirToWorld(s, f.n), q = dirToWorld(s, f.poly[0]); P.push([n, n[0] * (q[0] + s.c[0]) + n[1] * (q[1] + s.c[1]) + n[2] * (q[2] + s.c[2])]); }
  fill(b.min, b.max, p => P.every(([n, d]) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] <= d + 1e-6));
}
// (the steel through the walls: every cell it touches, its webs are thinner than one)
for (const s of w.solids) { if (!/^(str:b[45]|col|brace|strut):/.test(s.tag) || /bolt|stud|nut|head|weld/.test(s.tag)) continue; const b = solidAABB(s), h = C / 2; if (b.max[1] < Y0 || b.min[1] > Y0 + NY * C || b.min[0] > 108 || b.max[0] < -108 || b.min[2] > 108 || b.max[2] < -108) continue;
  const lo = b.min.map(v => v - h) as V3, hi = b.max.map(v => v + h) as V3; if (plain(s)) { fill(lo, hi, null); continue; }
  const [A, B, D] = s.basis, e = [A, B, D].map(v => h * (Math.abs(v[0]) + Math.abs(v[1]) + Math.abs(v[2]))); fill(lo, hi, p => [A, B, D].every((v, n) => Math.abs((p[0] - s.c[0]) * v[0] + (p[1] - s.c[1]) * v[1] + (p[2] - s.c[2]) * v[2]) <= s.h[n] + e[n])); }
for (const d of (W as unknown as { doors: { axis: string; n: number[]; m: number; w: number; h: number; base: number }[] }).doors) { const a = d.w / 2 + 0.2, n0 = d.n[0] - 0.13, n1 = d.n[1] + 0.13, y0 = d.base - 302 - 0.1, y1 = y0 + d.h + 1.2; fill(d.axis === 'x' ? [d.m - a, y0, n0] : [n0, y0, d.m - a], d.axis === 'x' ? [d.m + a, y1, n1] : [n1, y1, d.m + a], null); }
fill([-11, 242 - 302, 6.2], [-5.8, 250.6 - 302, 7.3], null);   // (F.E. 50's doorway, shut)
const sizes: string[] = [];
const SEEDS: [string, V3, number][] = [['m', [-60, 244, -94], 2], ['m', [60, 256.5, -60], 2], ['s', [21, 244, 6], 3], ['s', [80, 244, -96], 3], ['s', [73.8, 244, -99], 3], ['s', [73.8, 255, -99], 3], ['s', [66, 255, -101], 3], ['s', [67, 244, -103], 3], ['s', [-8, 244, 12], 4], ['x', [-8, 244, 2], 5]];
// (v2.15.25, the user: "CMU not parged": the plenum and the two A.C. shafts, "p", 6, filled first and kept to their own plan: the fans' openings, the shafts' feet and the way over the corridor are no walls.
//  In plan the plenum is what the walls close in at El 242.5 (under the openings, the doors shut); over the corridor's lid it goes on over the corridor; over B5's floor only the shafts)
{
  const plan = (y: number, seeds: [number, number][]) => { const j = cell(y - 302, Y0), S = new Uint8Array(NX * NZ), q = seeds.map(([x, z]) => cell(z, Z0) * NX + cell(x, X0)); for (const c of q) { if (G[j * NX * NZ + c] === 1) throw new Error('a seed in something'); S[c] = 1; }
    while (q.length) { const c = q.pop()!, i = c % NX, k = Math.floor(c / NX); if (i < 1 || k < 1 || i > NX - 2 || k > NZ - 2) throw new Error(`the space at El ${y} is open`); for (const e of [c - 1, c + 1, c - NX, c + NX]) if (!S[e] && G[j * NX * NZ + e] !== 1) { S[e] = 1; q.push(e); } } return S; };
  const low = plan(242.5, [[-60, 0]]), high = plan(258, [[-75, -36], [-75, 36]]); let n = 0;
  for (const [S, most, what] of [[low, 13500, 'the plenum'], [high, 1600, 'the A.C. shafts']] as const) { const a = S.reduce((t, v) => t + v, 0) * C * C; if (a > most) throw new Error(`${what}: not closed in plan (${a} sq ft)`); }
  const over = (i: number, k: number) => { const x = mid(i, X0), z = mid(k, Z0); return x > -14.4 && x < 21.6 && z > -5 && z < 42; };
  const ok = (i: number, j: number, k: number) => { const y = mid(j, Y0) + 302, c = k * NX + i; return y < 250.2 ? !!low[c] : y < 253.2 ? !!low[c] || over(i, k) : !!high[c]; };
  const Q6 = [id(cell(-60, X0), cell(243 - 302, Y0), cell(0, Z0))]; G[Q6[0]] = 6;
  while (Q6.length) { const c = Q6.pop()!, i = c % NX, k = Math.floor(c / NX) % NZ, j = Math.floor(c / NX / NZ); n++; for (const [a, b, d] of [[i - 1, j, k], [i + 1, j, k], [i, j - 1, k], [i, j + 1, k], [i, j, k - 1], [i, j, k + 1]]) { if (b < 0 || b >= NY) continue; const e = id(a, b, d); if (G[e] === 0 && ok(a, b, d)) { G[e] = 6; Q6.push(e); } } }
  sizes.push(`p, the plenum and the shafts: ${(n * C ** 3).toFixed(0)} cu ft, in plan ${(low.reduce((a, v) => a + v, 0) * C * C).toFixed(0)} and ${(high.reduce((a, v) => a + v, 0) * C * C).toFixed(0)} sq ft`);
}
G.fill(1, id(0, cell(262.7 - 302, Y0), 0));   // (B4's slab: the stairs and shafts go on through it)
// (v2.19.0, the user: "B6/B5 walls on the outside of the MER are all yellow now": through the ducts' and pipes' openings the room's air ran out round the building.  What lies beyond the outer wall's own face,
//  and beyond the cut corners, is outside: 7, no space of these, so a face that looks there stays bare; the electric closet (A-A-4: unfinished) had been reached the same way through its conduits' holes: 5, bare)
for (let j = 0; j < NY; j++) for (let k = cell(1.79, Z0); k <= cell(10.79, Z0); k++) for (let i = cell(3.92, X0); i <= cell(15, X0); i++) { const c = id(i, j, k); if (G[c] === 0) G[c] = 5; }
// (what goes out through the outer wall, a duct or a pipe with its collar, stops its opening: the block it fills in the wall's depth)
{
  const U = new Map<string, { lo: V3; hi: V3 }>(); for (const s of w.solids) { if (!/^(mech:(duct|pipe)|plumb|elec):/.test(s.tag) || /hanger|mark/.test(s.tag)) continue; const b = solidAABB(s); if (b.max[1] < Y0 || b.min[1] > Y0 + NY * C) continue;
    for (const [k, g] of [[0, 1], [0, -1], [2, 1], [2, -1]]) { const a = g > 0 ? b.min[k] : -b.max[k], e = g > 0 ? b.max[k] : -b.min[k]; if (a > 105 || e < 105.2) continue; const key = `${s.tag.split(':').slice(0, 3).join(':')} ${k} ${g}`, o = U.get(key) ?? { lo: [1e9, 1e9, 1e9] as V3, hi: [-1e9, -1e9, -1e9] as V3 }; for (let n = 0; n < 3; n++) { o.lo[n] = Math.min(o.lo[n], b.min[n]); o.hi[n] = Math.max(o.hi[n], b.max[n]); } U.set(key, o); } }
  let n = 0; for (const [key, o] of U) { const [, k0, g] = key.split(' ').slice(-3).map(Number), k = k0; const lo = o.lo.map(v => v - 0.3) as V3, hi = o.hi.map(v => v + 0.3) as V3; if (hi[2 - k] - lo[2 - k] > 14) continue; lo[k] = g > 0 ? 104.8 : -105.36; hi[k] = g > 0 ? 105.36 : -104.8; fill(lo, hi, null); n++; }
  sizes.push(`${n} openings of the outer wall stopped`);
}
// (v2.19.13, the user: "theres a few outside that protrude into the footprint which are kept yellow, and others inside the protrude out (90deg corners) that are not painted": no square drawn round the tower tells the two apart,
//  the walls do: outside is what one comes to from the ground round about, in plan at El 243 with the doors shut, below any duct's opening; and over a niche's own lid only what is still open to it)
{
  const j0 = cell(243 - 302, Y0), S = new Uint8Array(NX * NZ), q: number[] = []; for (let n = 0; n < NX; n++) for (const c of [n, (NZ - 1) * NX + n, n * NX, n * NX + NX - 1]) if (!S[c] && G[j0 * NX * NZ + c] !== 1) { S[c] = 1; q.push(c); }
  while (q.length) { const c = q.pop()!, i = c % NX, k = Math.floor(c / NX); for (const [e, ok] of [[c - 1, i > 0], [c + 1, i < NX - 1], [c - NX, k > 0], [c + NX, k < NZ - 1]] as [number, boolean][]) if (ok && !S[e] && G[j0 * NX * NZ + e] !== 1) { S[e] = 1; q.push(e); } }
  if (process.argv[4] === 'probe') { for (let y = 242.4; y < 253; y += 0.75) { const j = cell(y - 302, Y0), S2 = new Uint8Array(NX * NZ), pr = new Int32Array(NX * NZ).fill(-1), q2 = [0]; S2[0] = 1; for (let h = 0; h < q2.length; h++) { const c = q2[h], i = c % NX, k = Math.floor(c / NX); for (const [e, ok] of [[c - 1, i > 0], [c + 1, i < NX - 1], [c - NX, k > 0], [c + NX, k < NZ - 1]] as [number, boolean][]) if (ok && !S2[e] && G[j * NX * NZ + e] !== 1) { S2[e] = 1; pr[e] = c; q2.push(e); } }
    let c = cell(-94, Z0) * NX + cell(-60, X0), w = ''; while (c >= 0 && pr[c] >= 0) { const x = mid(c % NX, X0), z = mid(Math.floor(c / NX), Z0); if (Math.max(Math.abs(x), Math.abs(z)) > 104.9) { w = `leaks by ${x}, ${z}`; break; } c = pr[c]; } console.log(y.toFixed(2), ((NX * NZ - q2.length) * C * C).toFixed(0), w); } process.exit(0); }
  const in0 = NX * NZ * C * C - S.reduce((t, v) => t + v, 0) * C * C; if (in0 < 40000 || in0 > 48000) throw new Error(`the outer wall is open at El 243: ${in0} sq ft inside`);
  const far = (i: number, k: number) => Math.max(Math.abs(mid(i, X0)), Math.abs(mid(k, Z0))) > 105.6; const T: number[] = [];
  for (let j = 0; j < NY; j++) for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) { const c = id(i, j, k); if (G[c] === 0 && S[k * NX + i] && (far(i, k) || j === j0)) { G[c] = 7; T.push(c); } }
  while (T.length) { const c = T.pop()!, i = c % NX, k = Math.floor(c / NX) % NZ, j = Math.floor(c / NX / NZ); for (const [e, ok] of [[c - 1, i > 0], [c + 1, i < NX - 1], [c - NX, k > 0], [c + NX, k < NZ - 1], [c - NX * NZ, j > 0], [c + NX * NZ, j < NY - 1]] as [number, boolean][]) if (ok && G[e] === 0 && S[e % (NX * NZ)]) { G[e] = 7; T.push(e); } }
  sizes.push(`inside the outer wall at El 243: ${in0.toFixed(0)} sq ft`);
}
if (process.argv[4] === 'way') { const at = (p: V3) => id(cell(p[0], X0), cell(p[1] - 302, Y0), cell(p[2], Z0)), A = at([-60, 244, -94]), pr = new Int32Array(NX * NY * NZ).fill(-2), q = new Int32Array(NX * NY * NZ); pr[A] = -1; q[0] = A; let b = 1; const nm = (c: number) => [mid(c % NX, X0), mid(Math.floor(c / NX / NZ), Y0) + 302, mid(Math.floor(c / NX) % NZ, Z0)];
  for (let a = 0; a < b; a++) { const c = q[a], i = c % NX, k = Math.floor(c / NX) % NZ, j = Math.floor(c / NX / NZ); for (const [e, ok] of [[c - 1, i > 0], [c + 1, i < NX - 1], [c - NX, k > 0], [c + NX, k < NZ - 1], [c - NX * NZ, j > 0], [c + NX * NZ, j < NY - 1]] as [number, boolean][]) if (ok && G[e] === 0 && pr[e] === -2) { pr[e] = c; q[b++] = e; } }
  for (const t of [[80, 244, -96], [21, 244, 6], [66, 255, -101], [67, 244, -103]] as V3[]) { let c = at(t), n = 0; const P: string[] = []; while (c >= 0 && n++ < 260) { if (n % 5 === 1) P.push(nm(c).map(v => v.toFixed(1)).join(' ')); c = pr[c]; } console.log(t.join(' '), '<-', P.join(' | ')); } process.exit(0); }
// (v2.19.13: the stairs' wells first, by what their walls close in at El 243: over a door's head and under B4's slab the room's air had come into Stair J-4 and painted it yellow)
for (const [x0, z0] of [[80, -96], [73.8, -99], [21, 6]]) { const j0 = cell(243 - 302, Y0), S = new Uint8Array(NX * NZ), q = [cell(z0, Z0) * NX + cell(x0, X0)]; S[q[0]] = 1;
  for (let h = 0; h < q.length; h++) { const c = q[h]; for (const e of [c - 1, c + 1, c - NX, c + NX]) if (!S[e] && G[j0 * NX * NZ + e] !== 1) { S[e] = 1; q.push(e); } if (q.length * C * C > 400) throw new Error(`the stair at ${x0}, ${z0} is open at El 243`); }
  let n = 0; for (const c of q) for (let j = 0; j < NY; j++) { const e = j * NX * NZ + c; if (G[e] === 0) { G[e] = 3; n++; } } sizes.push(`s, the stair at ${x0}, ${z0}: ${(q.length * C * C).toFixed(0)} sq ft, ${(n * C ** 3).toFixed(0)} cu ft`); }
let Q: Int32Array | undefined;
for (const [name, p, v] of SEEDS) {
  Q ??= new Int32Array(NX * NY * NZ); let a = 0, b = 0; const s = id(cell(p[0], X0), cell(p[1] - 302, Y0), cell(p[2], Z0)); if (G[s] !== 0) { sizes.push(`${name} at ${p}: ${G[s] === 1 ? 'IN SOMETHING' : 'already in ' + G[s]}`); continue; }
  G[s] = v; Q[b++] = s; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  while (a < b) { const c = Q[a++], i = c % NX, k = Math.floor(c / NX) % NZ, j = Math.floor(c / NX / NZ); [i, j, k].forEach((q, n) => { lo[n] = Math.min(lo[n], q); hi[n] = Math.max(hi[n], q); });
    for (const [q, ok] of [[c - 1, i > 0], [c + 1, i < NX - 1], [c - NX, k > 0], [c + NX, k < NZ - 1], [c - NX * NZ, j > 0], [c + NX * NZ, j < NY - 1]] as [number, boolean][]) if (ok && G[q] === 0) { G[q] = v; Q[b++] = q; } }
  sizes.push(`${name} at ${p}: ${(b * C ** 3).toFixed(0)} cu ft, x ${mid(lo[0], X0).toFixed(0)} .. ${mid(hi[0], X0).toFixed(0)}, El ${(mid(lo[1], Y0) + 302).toFixed(0)} .. ${(mid(hi[1], Y0) + 302).toFixed(0)}, z ${mid(lo[2], Z0).toFixed(0)} .. ${mid(hi[2], Z0).toFixed(0)}`);
}
// (v2.20.5, the user: "there are two of those strips again": the wells are filled by their plan at El 243, so the air over the vestibule's partition was in neither: what is still empty beside the stairs is theirs)
{ const S: number[] = [], nb = (c: number) => { const i = c % NX, k = Math.floor(c / NX) % NZ, j = Math.floor(c / NX / NZ); return ([[c - 1, i > 0], [c + 1, i < NX - 1], [c - NX, k > 0], [c + NX, k < NZ - 1], [c - NX * NZ, j > 0], [c + NX * NZ, j < NY - 1]] as [number, boolean][]).filter(q => q[1]).map(q => q[0]); };
  for (let c = 0; c < G.length; c++) if (G[c] === 0 && nb(c).some(e => G[e] === 3)) { G[c] = 3; S.push(c); }
  while (S.length < 4e5) { const at = S.length; for (const c of S.slice()) for (const e of nb(c)) if (G[e] === 0) { G[e] = 3; S.push(e); } if (S.length === at) break; }
  const cu = S.length * C ** 3; if (cu > 1500) throw new Error(`the stairs run out: ${cu} cu ft`); sizes.push(`s, what was left beside the stairs: ${cu.toFixed(0)} cu ft`); }
console.log(sizes.join('\n'));
// (B5's vestibule by Stair J-4 is open to the hollow between the wall's columns: told by its place)
for (let j = cell(253 - 302, Y0) + 1; j < NY; j++) for (let k = cell(-104.8, Z0); k <= cell(-97.6, Z0); k++) for (let i = cell(64.2, X0); i <= cell(71.1, X0); i++) if (G[id(i, j, k)] === 2) G[id(i, j, k)] = 3;
// ---------------------------------------------------------------- the faces
type Box = [number, number, number, number, number, number, string, number]; const D = W as unknown as { srcs: string[]; boxes: Box[]; prisms: { axis: string; n: number[]; pts: [number, number][]; kind: string; src: number }[]; polys: { pts: [number, number][]; bot: number; top: number; kind: string }[] };
const PAINTED = new Set(['cmu', 'grout']), seen = (x: number, y: number, z: number) => { const i = cell(x, X0), j = cell(y, Y0), k = cell(z, Z0); return i < 0 || i >= NX || j < 0 || j >= NY || k < 0 || k >= NZ ? 0 : G[id(i, j, k)]; };
let ny = 0, ns = 0, np = 0, mixed = 0, near = 0;
/** what most of a face looks into: 1 the room, 2 the stairs and the corridor, 3 the plenum or an A.C. shaft (parged), 0 none of them */
const verdict = (P: V3[], n: V3): number => { if (P.every(p => p[0] > -3.25 && p[0] < 3.5 && p[2] > -4.7 && p[2] < 10.87 && p[1] < 255.2 - 302)) return 0; /* (v2.21.10, the user: the closet beside F.E. 50's shaft is bare block, A-A-11 has the parging outside it) */ if (P.every(p => p[0] * n[0] + p[2] * n[2] > 104.4)) return 0; /* (the outer wall's own outer face) */ let m = 0, s = 0, g = 0, air = 0; for (const p of P) for (const d of [0.13, 0.26]) { const v = seen(p[0] + n[0] * d, p[1] + n[1] * d, p[2] + n[2] * d); if (v === 2) m++; else if (v === 3 || v === 4) s++; else if (v === 6) g++; if (v !== 1) air++; }
  // (a strip narrower than a cell beside a column or a buck: every cell before it is taken; the nearest air within 7" of it, along the wall and out)
  if (!air) { const o = [n[2], 0, -n[0]]; let far = 0;
    // (v2.15.12: down too: the last inch under B4's slab lies in the slab's own cell)
    for (const [d, E] of [0.13, 0.26, 0.4, 0.55].flatMap(d => [[d, [[0, -0.25]]], [d, [[0.25, 0], [-0.25, 0]]], [d, [[0.5, 0], [-0.5, 0]]], [d, [[0.75, -0.25], [-0.75, -0.25], [0, -0.5]]]] as [number, number[][]][])) { for (const [e, h] of E) for (const p of P) { const v = seen(p[0] + n[0] * d + o[0] * e, p[1] + h, p[2] + n[2] * d + o[2] * e); if (v === 2) m++; else if (v === 3 || v === 4) s++; else if (v === 6) g++; else if (v === 5) far++; if (v !== 1) air++; } if (air) break; } if (far >= m + s + g) m = s = g = 0; if (m + s + g) near++; }
  const top = Math.max(m, s, g); if (m + s + g - top > 0.2 * (m + s + g)) mixed++; const r = !top ? 0 : g === top ? 3 : m === top ? 1 : 2; if (r === 1) ny++; if (r === 2) ns++; if (r === 3) np++; return r; };
const steps = (a: number, b: number) => { const n = Math.min(12, Math.max(1, Math.round((b - a) / 0.5))); return Array.from({ length: n }, (_, i) => a + (b - a) * (i + 0.5) / n); };
// a double wall's openings: a face that looks at the same wall across its opening is a jamb, not painted (its layers show)
const dbl = new Set(D.boxes.filter(b => b[6] === 'insul').map(b => D.srcs[b[7]].split(':')[0])), nameOf = D.srcs.map(s => s.split(':')[0]), byName = new Map<string, Box[]>(); for (const b of D.boxes) if (b[6] === 'cmu' && dbl.has(nameOf[b[7]])) { const n = nameOf[b[7]]; byName.set(n, [...(byName.get(n) ?? []), b]); }
const jamb = (b: Box, ax: number, sg: number) => { const L = byName.get(nameOf[b[7]]); if (!L || b[6] !== 'cmu') return false; const o = 2 - ax, f = sg > 0 ? b[3 + ax] : b[ax], y = (b[1] + b[4]) / 2, c = (b[o] + b[3 + o]) / 2; return L.some(q => q !== b && q[1] < y && q[4] > y && q[o] < c && q[3 + o] > c && (sg > 0 ? q[ax] - f > 1 && q[ax] - f < 14 : f - q[3 + ax] > 1 && f - q[3 + ax] < 14)); };
const hex = (v: number) => v.toString(16).padStart(2, '0');
const boxCode = (b: Box): string => { if (!PAINTED.has(b[6])) return '00'; let c = 0; const Y = steps(b[1] - 302, b[4] - 302);
  [[0, 1], [0, -1], [2, 1], [2, -1]].forEach(([ax, sg], i) => { const o = 2 - ax, f = sg > 0 ? b[3 + ax] as number : b[ax] as number, n: V3 = [0, 0, 0]; n[ax] = sg; if (jamb(b, ax, sg)) return;
    c |= verdict(steps(b[o] as number, b[3 + o] as number).flatMap(a => Y.map((y): V3 => (ax === 0 ? [f, y, a] : [a, y, f]))), n) << (2 * i); }); return hex(c); };
const boxes = D.boxes.map(boxCode).join('');
// a piece that runs past a cross wall looks into two spaces on one side: cut there (at the cross wall's own face), each part with its own paint
const split: Record<string, { ax: number; at: number[]; code: string }> = {};
D.boxes.forEach((b, bi) => { if (!PAINTED.has(b[6])) return; const Y = steps(b[1] - 302, b[4] - 302);
  for (const [ax, sg] of [[0, 1], [0, -1], [2, 1], [2, -1]]) { if (split[bi] || jamb(b, ax, sg)) continue; const o = 2 - ax, L0 = b[o] as number, L1 = b[3 + o] as number, f = (sg > 0 ? b[3 + ax] : b[ax]) as number; if (L1 - L0 < 0.3) continue;
    const n = Math.max(2, Math.round((L1 - L0) / 0.125)), runs: { k: number; from: number; to: number }[] = [];
    for (let i = 0; i < n; i++) { const a = L0 + (L1 - L0) * (i + 0.5) / n, e = L0 + (L1 - L0) * (i + 1) / n, cnt = [0, 0, 0, 0]; for (const y of Y) for (const d of [0.13, 0.26]) { const v = ax === 0 ? seen(f + sg * d, y, a) : seen(a, y, f + sg * d); if (v !== 1) cnt[v === 2 ? 1 : v === 3 || v === 4 ? 2 : v === 6 ? 3 : 0]++; }
      const m = Math.max(...cnt), l = runs[runs.length - 1], k = m ? cnt.indexOf(m) : l?.k ?? -1; if (l && (l.k === k || l.k < 0)) { l.to = e; l.k = k; } else runs.push({ k, from: l?.to ?? L0, to: e }); }
    if (runs.length < 2 || runs.some(r => r.to - r.from < 0.15)) continue;
    const at = runs.slice(1).map(r => { let best = r.from, d = 0.2; for (const q of D.boxes) if (q !== b && (q[1] as number) < (b[4] as number) && (q[4] as number) > (b[1] as number) && Math.abs((sg > 0 ? q[ax] as number : q[3 + ax] as number) - f) < 0.1) for (const v of [q[o] as number, q[3 + o] as number]) if (Math.abs(v - r.from) < d && v > L0 + 0.02 && v < L1 - 0.02) { d = Math.abs(v - r.from); best = v; } return +best.toFixed(4); });
    const P = [L0, ...at, L1]; if (P.some((v, i) => i > 0 && v - P[i - 1] < 0.02)) continue;
    split[bi] = { ax: o, at, code: P.slice(1).map((e, i) => { const p = [...b] as Box; (p as unknown as number[])[o] = P[i]; (p as unknown as number[])[3 + o] = e; return boxCode(p); }).join('') }; } });
const R4 = (v: number) => Math.round(v * 1e4) / 1e4;
// (v2.15.12: a wall that goes up through B5's floor from one space into another: cut within the floor, each level its own paint)
D.boxes.forEach((b, bi) => { if (!PAINTED.has(b[6]) || split[bi] || b[4] - b[1] < 2) return;
  for (const [ax, sg] of [[0, 1], [0, -1], [2, 1], [2, -1]]) { if (split[bi] || jamb(b, ax, sg)) continue; const o = 2 - ax, f = (sg > 0 ? b[3 + ax] : b[ax]) as number, U = steps(b[o] as number, b[3 + o] as number), n = Math.round((b[4] - b[1]) / 0.125), runs: { k: number; from: number; to: number; shut: number }[] = []; let shut = 0;
    for (let i = 0; i < n; i++) { const y = b[1] + (b[4] - b[1]) * (i + 0.5) / n, e = b[1] + (b[4] - b[1]) * (i + 1) / n, cnt = [0, 0, 0, 0]; for (const u of U) for (const d of [0.13, 0.26]) { const v = ax === 0 ? seen(f + sg * d, y - 302, u) : seen(u, y - 302, f + sg * d); if (v !== 1) cnt[v === 2 ? 1 : v === 3 || v === 4 ? 2 : v === 6 ? 3 : 0]++; }
      const m = Math.max(...cnt); if (!m) { shut++; const l = runs[runs.length - 1]; if (l) l.to = e; continue; } const k = cnt.indexOf(m), l = runs[runs.length - 1]; if (l && l.k === k) l.to = e; else runs.push({ k, from: runs.length ? l.to : b[1], to: e, shut }); shut = 0; }
    if (runs.length !== 2 || runs[1].shut < 3 || runs.some(r => r.to - r.from < 1)) continue; const at = [R4(runs[1].from - 0.2)], P = [b[1], ...at, b[4]];
    split[bi] = { ax: 1, at, code: P.slice(1).map((e, i) => { const p = [...b] as Box; p[1] = P[i]; p[4] = e; return boxCode(p); }).join('') }; } });
const R = Math.SQRT1_2, prisms = D.prisms.map(p => { if (!PAINTED.has(p.kind)) return '00'; let c = 0; const us = p.pts.map(q => q[0]), ys = p.pts.map(q => q[1]);
  const inside = (u: number, y: number) => { let t = false; p.pts.forEach((a, i) => { const b = p.pts[(i + 1) % p.pts.length]; if ((a[1] > y) !== (b[1] > y) && u < a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])) t = !t; }); return t; };
  let P = steps(Math.min(...us), Math.max(...us)).flatMap(u => steps(Math.min(...ys), Math.max(...ys)).map(y => [u, y] as const)).filter(q => inside(...q)); if (!P.length) P = [[us.reduce((a, b) => a + b, 0) / us.length, ys.reduce((a, b) => a + b, 0) / ys.length]];
  [1, -1].forEach((sg, i) => { const f = sg > 0 ? Math.max(...p.n) : Math.min(...p.n), n: V3 = p.axis === 'x' ? [0, 0, sg] : p.axis === 'z' ? [sg, 0, 0] : [sg * R, 0, sg * R]; c |= verdict(P.map(([u, y]): V3 => (p.axis === 'x' ? [u, y - 302, f] : p.axis === 'z' ? [f, y - 302, u] : [f * R + u * R, y - 302, f * R - u * R])), n) << (2 * i); }); return hex(c); }).join('');
const polys = D.polys.map(p => { if (!PAINTED.has(p.kind)) return '00'; let c = 0; [1, -1].forEach((sg, i) => { const h = p.pts.map(q => (q[0] + q[1]) * sg), top = Math.max(...h), e = p.pts.filter((_, j) => top - h[j] < 0.02); if (e.length < 2) return; const P = [0.2, 0.5, 0.8].flatMap(t => steps(p.bot - 302, p.top - 302).map((y): V3 => [e[0][0] + (e[1][0] - e[0][0]) * t, y, e[0][1] + (e[1][1] - e[0][1]) * t])); c |= verdict(P, [sg * R, 0, sg * R]) << (2 * i); }); return hex(c); }).join('');
fs.writeFileSync(process.argv[2], JSON.stringify({ src: 'the user, 2026-12-24: every wall facing the mechanical equipment room yellow, no band; A-A-4: stairs, vestibules, corridor "masonry, painted"', boxes, prisms, polys, split }));
console.log(Object.entries(split).map(([i, s]) => `cut ${i} at ${s.at}: ${s.code}  ${D.srcs[D.boxes[+i][7]].slice(0, 60)}`).join('\n'));
console.log(`painted: ${ny} faces to the room, ${ns} to the stairs and the corridor, ${np} to the plenum and the shafts; ${mixed} look into both, ${near} told by the air beside them`);
if (process.argv[3]) for (const [n, el] of [['6', 246], ['5', 258]] as const) { const j = cell(el - 302, Y0), o = Buffer.alloc(NX * NZ); for (let q = 0; q < NX * NZ; q++) o[q] = [255, 0, 200, 150, 100, 60, 120, 230][G[j * NX * NZ + q]]; fs.writeFileSync(process.argv[3] + n + '.pgm', Buffer.concat([Buffer.from(`P5 ${NX} ${NZ} 255\n`), o])); }
