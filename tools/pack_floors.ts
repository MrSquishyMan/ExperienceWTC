// v2.22.10: the page's floors written as files: PAGE=<hash> node (bundled) pack_floors.mjs <dir> <the hidden faces' file> [the floors wanted: B2,B3]: one file a floor, one for what stands outside Tower A, works.json for the equipment (src/page/pack.ts reads them).
// A piece belongs to every floor it can be seen from: what reaches into the floor's own height (its slab and the one over it with them), what stands in its pits, and a storey of each stair up and down.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { buildSite, START } from '../src/scenes/site';
import { decodeBaked } from '../src/world/cull_baked';
import { circuitsOf } from '../src/world/circuits';
import { layerOf } from '../src/world/layers';
import { solidFace } from '../src/world/cutgeom';
import { solidAABB, type Solid } from '../src/world/world';
import { meshFacePoly } from '../src/render/face_poly';
import { roundFace } from '../src/render/round_face';
import { IS, PACK, UNIT, isDoor, packColumn, pageNo, type Columns, type PackHead, type Works } from '../src/page/pack';
import { OUTSIDE, PAGE_FLOORS } from '../src/page/floors';
import type { Door } from '../src/gen/door';
import type { V3 } from '../src/core/math';

const [, , dir, cull, only] = process.argv, build = process.env.PAGE ?? '', t0 = Date.now(), Y0 = -302, N = PAGE_FLOORS.length, OUT = N, ALL = (1 << N) - 1;
const w = buildSite({ hide: new Set(), baked: await decodeBaked(fs.readFileSync(cull, 'utf8')) }).world, S = w.solids, t1 = Date.now();

// ---------------------------------------------------------------- which floors a piece is seen from (a bit each)
const box = S.map(s => solidAABB(s) as { min: V3; max: V3 }), at = new Uint32Array(S.length), lo = PAGE_FLOORS.map((f, k) => k ? f.el + Y0 - (f.id === '1' ? 0.85 : 0.05) /* (Floor 1's slab lies half a foot under its level, for the marble) */ : -1e9), hi = PAGE_FLOORS.map(f => f.top + Y0 - 0.05), PLAN = 118;
const band = (y0: number, y1: number) => { let m = 0; for (let k = 0; k < N; k++) if (y1 > lo[k] && y0 < hi[k]) m |= 1 << k; return m; };
// the pits under a floor: what stands in them belongs to it too; the stairs' wells, a storey up and down: a foot's squares
const pits: { k: number; x0: number; x1: number; z0: number; z1: number; y: number }[] = [], WELL = PAGE_FLOORS.map(() => new Set<number>()), sq = (x: number, z: number) => (x + 500) * 1024 + z + 500;
S.forEach((s, i) => {
  const b = box[i], p = /^arch:(b\d):pit:floor$/.exec(s.tag); if (p) pits.push({ k: PAGE_FLOORS.findIndex(f => f.has.includes(p[1].toUpperCase())), x0: b.min[0] - 0.5, x1: b.max[0] + 0.5, z0: b.min[2] - 0.5, z1: b.max[2] + 0.5, y: b.min[1] - 0.1 });
  if (!/^arch:(\w+:)?stair:.*(tread|riser|platform|pan)|^arch:stair:/.test(s.tag) || Math.abs(s.c[0]) > PLAN || Math.abs(s.c[2]) > PLAN) return; const m = band(b.min[1], b.max[1]);
  for (let k = 0; k < N; k++) if (m >> k & 1) for (let x = Math.floor(b.min[0] - 1.2); x <= b.max[0] + 1.2; x++) for (let z = Math.floor(b.min[2] - 1.2); z <= b.max[2] + 1.2; z++) WELL[k].add(sq(x, z));
});
const inWell = (k: number, b: { min: V3; max: V3 }) => { if ((b.max[0] - b.min[0]) * (b.max[2] - b.min[2]) > 900) return false; for (let x = Math.floor(b.min[0]); x <= b.max[0]; x++) for (let z = Math.floor(b.min[2]); z <= b.max[2]; z++) if (WELL[k].has(sq(x, z))) return true; return false; };
const floors = (b: { min: V3; max: V3 }): number => {
  let m = band(b.min[1], b.max[1]); const own = m, c = [0, 1, 2].map(j => (b.min[j] + b.max[j]) / 2);
  for (const p of pits) if (c[0] > p.x0 && c[0] < p.x1 && c[2] > p.z0 && c[2] < p.z1 && c[1] > p.y && c[1] < lo[p.k]) m |= 1 << p.k;
  for (let k = 0; k < N; k++) if (own >> k & 1) { if (k && inWell(k, b)) m |= 1 << (k - 1); if (k + 1 < N && inWell(k, b)) m |= 1 << (k + 1); }
  return m;
};
// the shafts and the holes in the floors: what closes them in (walls, slabs, cased beams) is seen from the floors under and over them as far as they stand open: by the squares of a foot no slab covers
const GROUND = /:(slab|deck)(:|$)/, OPEN = PAGE_FLOORS.map((_, k) => { const M = new Set<number>(); if (!k) return M; for (let x = -102; x < 102; x++) for (let z = -102; z < 102; z++) M.add(sq(x, z));   // (inside the outer wall: it stands round all of them)
  S.forEach((s, i) => { const b = box[i]; if (!GROUND.test(s.tag) || b.max[1] <= lo[k] - 1.05 || b.max[1] > PAGE_FLOORS[k].el + Y0 + 0.55) return; for (let x = Math.ceil(b.min[0] - 0.5); x + 0.5 <= b.max[0]; x++) for (let z = Math.ceil(b.min[2] - 0.5); z + 0.5 <= b.max[2]; z++) M.delete(sq(x, z)); }); return M; });
const grown = (M: Set<number>) => { const G = new Set<number>(); for (const q of M) for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) G.add(q + dx * 1024 + dz); return G; };
/** SEEN[a][b]: the squares of floor b that floor a looks into */
const SEEN = PAGE_FLOORS.map((_, a) => { const R = PAGE_FLOORS.map(() => null as Set<number> | null); for (const way of [1, -1]) { let M: Set<number> | null = null; for (let b = a + way; b >= 0 && b < N; b += way) { const hole: Set<number> = OPEN[way > 0 ? b : b + 1], was: Set<number> | null = M; M = new Set(was ? [...was].filter(q => hole.has(q)) : hole); if (!M.size) break; R[b] = grown(M); } } return R; });
const shaft = (s: Solid, b: { min: V3; max: V3 }): number => {
  if (!s.occluder || s.dynamic || Math.max(...s.h) < 1 || !/^(architectural|concrete)$/.test(layerOf(s.tag))) return 0; const own = band(b.min[1], b.max[1]); let m = 0;
  for (let k = 0; k < N; k++) if (own >> k & 1) for (let a = 0; a < N; a++) { const M = a === k ? null : SEEN[a][k]; if (!M || m >> a & 1) continue; for (let x = Math.floor(b.min[0]); x <= b.max[0] && !(m >> a & 1); x++) for (let z = Math.floor(b.min[2]); z <= b.max[2]; z++) if (M.has(sq(x, z))) { m |= 1 << a; break; } }
  return m; };
// (a slab may lie lower than its floor's own level: Floor 1's by half a foot, for the marble: it is that floor's all the same)
const under = (s: Solid, b: { min: V3; max: V3 }) => { let m = 0; if (GROUND.test(s.tag)) for (let k = 1; k < N; k++) if (b.max[1] > lo[k] - 1.05 && b.max[1] <= lo[k]) m |= 1 << k; return m; };
S.forEach((s, i) => { at[i] = layerOf(s.tag) === 'site' ? ALL | 1 << OUT : Math.abs(s.c[0]) > PLAN || Math.abs(s.c[2]) > PLAN ? 1 << OUT : floors(box[i]) | under(s, box[i]) | shaft(s, box[i]); });
// a door, a valve, a switch: all its pieces where its own place is; an elevator: on every floor: its buttons go to all of them
const every = (d: Door) => { const P = new Set<Solid>(); for (const m of d.movers) for (const q of m.parts) P.add(q.s); for (const q of d.parts) P.add(q.s); P.add(d.leaf); return [...P]; };
for (const d of w.doors) { const P = every(d), m = floors({ min: d.hinge, max: d.hinge }); for (const s of P) at[s.id] = m; }
for (const l of w.lifts) {
  const D = [...l.doors, ...l.landings.flatMap(q => q.doors)]; const m = ALL;
  for (const d of D) for (const s of every(d)) at[s.id] = m; for (const s of S) if (s.tag.startsWith(`${l.tag}:`)) at[s.id] |= m; for (const c of l.controls) for (const s of [...c.parts, ...(c.cord?.parts ?? [])]) at[s.id] = m; for (const L of Object.values(l.glow)) for (const s of L) at[s.id] = m;
}
for (const q of [...w.rotors, ...w.needles]) { let m = 0; for (const s of q.parts) m |= at[s.id]; for (const s of q.parts) at[s.id] = m; }   // (a wheel is whole or not there)
const home = Uint8Array.from(at, m => m & 1 << OUT ? OUT : 31 - Math.clz32(m & -m));

// ---------------------------------------------------------------- a floor's file
const circuit = circuitsOf(w), near = (v: unknown): unknown => typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v, doorNo = new Map(w.doors.map((d, i) => [d, i])); for (const l of w.lifts) for (const d of [...l.doors, ...l.landings.flatMap(q => q.doors)]) if (!doorNo.has(d)) throw new Error(`a door of ${l.name} is not among the doors`);
/** where a door's piece goes: by as few places as tell it within 1/1000 ft */
const way = (f: (open: number) => { p: V3; yaw: number }): number[][] => {
  const q = (t: number) => { const { p, yaw } = f(t); return [...p, yaw]; }, T = Array.from({ length: 65 }, (_, i) => q(i / 64));
  for (const n of [1, 4, 16, 64]) { const ok = T.every((v, i) => { const t = i / 64 * n, k = Math.min(n - 1, Math.floor(t)), a = T[k * 64 / n], b = T[(k + 1) * 64 / n]; return v.every((x, j) => Math.abs(a[j] + (b[j] - a[j]) * (t - k) - x) < 1e-3); }); if (ok || n === 64) return Array.from({ length: n + 1 }, (_, i) => T[i * 64 / n]); }
  return [];
};
function write(f: number): string {
  const id = f === OUT ? OUTSIDE : PAGE_FLOORS[f].id, L = S.filter(s => at[s.id] >> f & 1), n = L.length, no = new Map(L.map((s, i) => [s, i])), table = <T,>() => { const M = new Map<string, number>(), V: T[] = []; return { V, of: (v: T, k = String(v)) => { let i = M.get(k); if (i === undefined) { M.set(k, i = V.length); V.push(v); } return i; } }; };
  const mats = table<string>(), tags = table<string>(), circuits = table<string>(), shapes = table<Solid['cuts']>(), shape: number[] = [], paints = table<NonNullable<Solid['paint']>>(), turns = table<Solid['basis']>(), I = () => new Int32Array(n), B = () => new Uint8Array(n);
  const C: Columns = { c0: I(), c1: I(), c2: I(), h0: I(), h1: I(), h2: I(), turn: I(), mat: I(), tag: I(), circuit: I(), faces: I(), inner: I(), base: I(), seams: I(), is: B(), cut: B(), painted: B(), round: B(), home: B() }, q: number[][] = [[], [], [], []], paint: number[] = [], lead: number[] = [], own: number[] = [], yaw: number[] = [], tones: number[] = [], texts: PackHead['texts'] = [], sprays: PackHead['sprays'] = [];
  const int = (v: number) => Math.round(v * UNIT); circuits.of('');
  L.forEach((s, i) => {
    [C.c0[i], C.c1[i], C.c2[i]] = s.c.map(int); [C.h0[i], C.h1[i], C.h2[i]] = s.h.map(v => Math.max(1, int(v))); const turn = (a: Solid['basis']) => turns.of(a, a.flat().map(v => Math.fround(v)).join()); C.turn[i] = turn(s.basis); C.mat[i] = mats.of(s.mat); C.tag[i] = tags.of(s.tag); C.circuit[i] = circuits.of(circuit(s));
    C.faces[i] = s.faces; C.inner[i] = s.inner; C.base[i] = s.base; C.seams[i] = s.seams; C.home[i] = home[s.id]; if (s.cuts.length) { C.cut[i] = 1; shape.push(shapes.of(s.cuts, `${C.h0[i]},${C.h1[i]},${C.h2[i]}|${s.cuts.flat().map(v => Math.fround(v)).join()}`)); }
    C.is[i] = (s.occluder ? IS.occluder : 0) | (s.glass ? IS.glass : 0) | (s.collide ? IS.collide : 0) | (s.dynamic ? IS.dynamic : 0) | (s.flat ? IS.flat : 0) | (home[s.id] !== f ? IS.guest : 0);
    if (s.paint) { C.painted[i] = 1; paint.push(paints.of(s.paint, JSON.stringify(s.paint))); } if (s.dynamic) { const l = no.get(S[s.lead ?? s.id]); if (l === undefined) throw new Error(`${s.tag}: what it goes with is on another floor`); lead.push(l); own.push(turn(s.own ?? s.basis)); yaw.push(s.yaw); }
    if (s.text) texts.push([i, JSON.parse(JSON.stringify(s.text, (_, v) => near(v)))]); if (s.spray) sprays.push([i, JSON.parse(JSON.stringify(s.spray, (_, v) => near(v)))]);
    if (s.smooth) {
      // (worked out on the piece as it is, told for the corners as the page reads them: by the rounding a face may have a corner more or less, or begin at another)
      const t = { ...s, h: [C.h0[i] / UNIT, C.h1[i] / UNIT, C.h2[i] / UNIT] as V3, cuts: s.cuts.map(c => c.map(Math.fround) as typeof c) }, faces = (x: Solid) => x.cuts.length ? Array.from({ length: 6 + x.cuts.length }, (_, k) => solidFace(x.h, x.cuts, k)) : null, cf = faces(s), ct = faces(t); let F = 0;
      for (let k = 0; k < 6 + s.cuts.length; k++) {
        if (!((s.faces >> k) & 1)) continue; const poly = meshFacePoly(t, k, ct), was = meshFacePoly(s, k, cf); if (!poly || !was) continue; const nn: V3 = [0, 0, 0]; if (k < 6) nn[k >> 1] = k & 1 ? -1 : 1;
        const r0 = roundFace(s, was, k < 6 ? nn : cf![k]!.n), off = (p: V3, a: V3, b: V3) => { const g = b.map((v, x) => v - a[x]), m = g[0] * g[0] + g[1] * g[1] + g[2] * g[2], u = m ? Math.min(1, Math.max(0, ((p[0] - a[0]) * g[0] + (p[1] - a[1]) * g[1] + (p[2] - a[2]) * g[2]) / m)) : 0; return Math.hypot(...p.map((v, x) => v - a[x] - g[x] * u)); };
        const least = (f: (j: number) => number) => { let b = 0; for (let j = 1; j < was.length; j++) if (f(j) < f(b)) b = j; return b; };
        const tone = poly.map(p => r0.tone[least(j => Math.hypot(p[0] - was[j][0], p[1] - was[j][1], p[2] - was[j][2]))]), joint = poly.map((p, a) => { const q = poly[(a + 1) % poly.length]; if (Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-4) return true; const mid = p.map((v, x) => (v + q[x]) / 2) as V3; return r0.joint[least(j => off(mid, was[j], was[(j + 1) % was.length]))]; });
        if (!tone.some(v => v) && !joint.some(v => v)) continue; F++; tones.push(k, poly.length, ...tone.map(v => Math.min(255, Math.round(v * 100))), ...joint.map(v => v ? 1 : 0)); }
      C.round[i] = F; }
  });
  for (const list of shapes.V) for (const c of list) c.forEach((v, k) => q[k].push(v));
  Object.assign(C, { shape: Int32Array.from(shape), sides: Uint8Array.from(shapes.V, v => v.length), q0: Float32Array.from(q[0]), q1: Float32Array.from(q[1]), q2: Float32Array.from(q[2]), q3: Float32Array.from(q[3]), paint: Int32Array.from(paint), lead: Int32Array.from(lead), own: Int32Array.from(own), yaw: Float32Array.from(yaw), tones: Uint8Array.from(tones), basis: Float32Array.from(turns.V.flat(2)) });
  // what is told of them: a piece by its number here, a door by its own; what has a piece elsewhere is told there
  const D = w.doors.filter(d => no.has(d.leaf)), dn = new Map(D.map((d, i) => [d, i])), tell = (v: unknown, k = '', own?: unknown): unknown => {
    if (v === null || typeof v !== 'object') return typeof v === 'function' ? k === 'at' ? way(v as never).map(r => r.map(near)) : undefined : near(v); if (no.has(v as Solid)) return { $: no.get(v as Solid) }; if (v !== own && doorNo.has(v as Door)) { const i = dn.get(v as Door); if (i === undefined) throw new Error('a door of another floor'); return { '@': i }; }
    if (Array.isArray(v)) return v.map(x => tell(x)); const r: Record<string, unknown> = {}; for (const q of Object.keys(v)) if (q !== 'weight') r[q] = tell((v as Record<string, unknown>)[q], q); return r; };
  const doors = D.map(d => { const i = d.movers.findIndex(m => m.parts === d.parts), r = tell(d, '', d) as Record<string, unknown>; if (i >= 0) r.parts = i; return r; }), part = <T extends { parts: Solid[] }>(A: readonly T[]) => A.flatMap((r, k) => no.has(r.parts[0]) ? [[k, r.parts.map(s => no.get(s)!)] as [number, number[]]] : []);
  const head: PackHead = { v: PACK, build, floor: id, n, cols: Object.entries(C).map(([k, a]) => [k, a instanceof Int32Array ? 'i' : a instanceof Uint8Array ? 'b' : 'f', a.length]), mats: mats.V, tags: tags.V, circuits: circuits.V, paints: paints.V, texts, sprays, doors,
    climbs: w.climbs.filter(c => no.has(c.by)).map(c => tell(c)), ladders: w.ladders.filter(c => no.has(c.by)).map(c => tell(c)), lifts: w.lifts.filter(l => no.has(l.doors[0].leaf)).map(l => tell(l)), rotors: part(w.rotors), needles: part(w.needles), spawn: f === OUT ? START : spawnOn(f, L) };
  const H = Buffer.from(JSON.stringify(head)), len = Buffer.alloc(4); len.writeUInt32LE(H.length); const z = zlib.deflateRawSync(Buffer.concat([len, H, ...Object.values(C).map(a => packColumn(a))]), { level: 9 }); fs.writeFileSync(path.join(dir, `${id}.bin`), z);
  return `${id}: ${n} pieces (${L.filter(s => home[s.id] !== f).length} of other floors), ${D.filter(isDoor).length} doors, ${shapes.V.length} shapes of ${shape.length} cut pieces, ${(z.length / 1048576).toFixed(1)} MB`;
}
/** where the walk begins: before Freight Elevator 50 (B3: and what stands over it), as near as a body has room on the floor; it looks the way that is open farthest */
function spawnOn(f: number, L: Solid[]): PackHead['spawn'] {
  if (PAGE_FLOORS[f].id === '1') return START; const y = PAGE_FLOORS[f].el + Y0, X = -9.6, Z = 13, R = 1.1, H = 6.3, E = 5.4, B = L.filter(s => s.collide).map(s => box[s.id]).filter(b => b.max[1] > y - 1.5 && b.min[1] < y + H && b.min[0] < X + 75 && b.max[0] > X - 75 && b.min[2] < Z + 75 && b.max[2] > Z - 75);
  const stands = (x: number, z: number) => { let top = -1e9; for (const [a, b] of [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]]) { let m = -1e9; for (const q of B) if (x + a > q.min[0] && x + a < q.max[0] && z + b > q.min[2] && z + b < q.max[2] && q.max[1] < y + 0.6) m = Math.max(m, q.max[1]); if (m < y - 0.9 || top > -1e8 && Math.abs(m - top) > 0.05) return null; top = Math.max(top, m); }
    return B.some(q => q.min[0] < x + R && q.max[0] > x - R && q.min[2] < z + R && q.max[2] > z - R && q.max[1] > top + 0.1 && q.min[1] < top + H) ? null : top; };
  for (let r = 0; r < 60; r += 1) for (let k = 0; k < Math.max(1, r * 6); k++) {
    const a = 2 * Math.PI * k / Math.max(1, r * 6), x = X + r * Math.cos(a), z = Z + r * Math.sin(a), g = stands(x, z); if (g === null) continue; let best = 0, yaw = 0;
    for (let i = 0; i < 32; i++) { const t = i * Math.PI / 16, dx = -Math.sin(t), dz = -Math.cos(t); let d = 0; while (d < 60 && !B.some(q => { const px = x + dx * d, pz = z + dz * d; return px > q.min[0] && px < q.max[0] && pz > q.min[2] && pz < q.max[2] && q.max[1] > g + E && q.min[1] < g + E; })) d += 0.5; if (d > best) { best = d; yaw = t; } }
    return { p: [x, g + E, z], yaw, pitch: 0 }; }
  return { p: [X, y + E + 0.2, Z], yaw: 0, pitch: 0 };
}
fs.mkdirSync(dir, { recursive: true });
console.log('open squares in the floors: ' + PAGE_FLOORS.map((f, k) => `${f.id} ${OPEN[k].size}`).join(', '));
const said = [...PAGE_FLOORS.map((_, k) => k), OUT].filter(k => !only || only.toUpperCase().split(',').includes(k === OUT ? 'OUTSIDE' : PAGE_FLOORS[k].id)).map(write), burn: Record<string, number> = {}; for (const e of w.emitters) burn[e.circuit] = (burn[e.circuit] ?? 0) + 1;
const works: Works = { build, items: w.doors.filter(d => d.plant).map(d => ({ plant: d.plant!, label: d.label, hinge: d.hinge, tag: d.leaf.tag, open: d.open, target: d.target, closer: d.closer, valve: d.valve })), rotors: w.rotors.map(({ parts, ...r }) => ({ ...r, tag: parts[0].tag })), needles: w.needles.map(({ parts, ...r }) => ({ ...r, tag: parts[0].tag })),
  feeds: [...w.feeds], alarms: [...w.alarms], sounders: [...w.sounders], screens: [...w.screens], burn };
fs.writeFileSync(path.join(dir, 'works.json'), JSON.stringify(works, (_, v) => near(v)));
console.log(`${said.join('\n')}\nthe model ${((t1 - t0) / 1000).toFixed(0)} s, its floors ${((Date.now() - t1) / 1000).toFixed(0)} s`);
