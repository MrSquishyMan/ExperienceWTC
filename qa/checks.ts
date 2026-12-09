// Offline checks (run in Node by tools/test.mjs): data, geometry and the physics of the light engine's processor kernel.
// The GPU kernel is then checked against this one in the browser (qa/run.py).
import { buildLab } from '../src/scenes/lab';
import { buildSite } from '../src/scenes/site';
import { World, FACE, solidAABB, boxMinMax } from '../src/world/world';
import { prepareLight, buildBVH, chartTexelAt, type MatLight, type LightScene } from '../src/light/prepare';
import { CpuKernel, resolveCpu } from '../src/light/kernel_cpu';
import { makeUni, dynFloats, writeDyn } from '../src/light/engine_shared';
import { MATS } from '../src/render/mat_defs';
import { FLOOR_EL, FLOORS } from '../data/floors';
import { solarPosition, SITE } from '../src/world/sky';
import { cctRGB } from '../src/core/math';

const results: { name: string; ok: boolean; info: string }[] = [];
function check(name: string, ok: boolean, info = '') { results.push({ name, ok, info }); }

const MATL = new Map<string, MatLight>(MATS.map(m => [m.id, { albedo: m.glass ? [0, 0, 0] : [0.5, 0.5, 0.5], trans: m.glass ?? [0, 0, 0] }]));

// ------------------------------------------------------------- data
{
  check('floor table: B6 El 242, B5 El 253, 82 El 1312 (legacy datum)', FLOOR_EL[-6] === 242 && FLOOR_EL[-5] === 253 && FLOOR_EL[82] === 1312, `${FLOOR_EL[-6]} ${FLOOR_EL[-5]} ${FLOOR_EL[82]}`);
  let mono = true; for (let i = 1; i < FLOORS.length; i++) if (FLOOR_EL[FLOORS[i]] <= FLOOR_EL[FLOORS[i - 1]]) mono = false;
  check('floor table rises floor by floor', mono);
}
/** penetration depth of two oriented boxes (separating-axis test over the 15 axes); <= 0 when they only touch or are apart */
function obbDepth(a: World['solids'][number], b: World['solids'][number]): number {
  const axes: number[][] = [...a.basis, ...b.basis];
  for (const u of a.basis) for (const v of b.basis) {
    const c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(c[0], c[1], c[2]);
    if (l > 1e-6) axes.push(c.map(x => x / l));
  }
  const d = [b.c[0] - a.c[0], b.c[1] - a.c[1], b.c[2] - a.c[2]];
  let min = Infinity;
  for (const n of axes) {
    const r = (s: typeof a) => s.basis.reduce((acc, B, k) => acc + Math.abs(B[0] * n[0] + B[1] * n[1] + B[2] * n[2]) * s.h[k], 0);
    const pen = r(a) + r(b) - Math.abs(d[0] * n[0] + d[1] * n[1] + d[2] * n[2]);
    if (pen < min) min = pen; if (min <= 1e-4) return min;
  }
  return min;
}
/** joints where one member is meant to sit inside another (hidden), each with its reason */
const EMBED: [RegExp, RegExp, string][] = [
  [/^slurry:/, /^slurry:/, 'two runs of the slurry wall meet at a corner: both carried to the mitre, or a run stopping against another'],
  [/^slurry:/, /^terrain:/, 'the soil beside the slurry wall: the terrain grid is rectilinear (2 ft), the wall is not; soil cells along its back run into it'],
  [/^brace:/, /^col:perimeter/, 'a brace runs workpoint to workpoint through the columns it is welded to (1-A2-56): inside the box'],
  [/^brace:/, /^brace:/, 'braces cross and carry on inside the columns at their workpoints'],
  [/^brace:/, /^strut:/, 'a brace meets the strut at the column it frames into (the gusset zone)'],
  [/^spandrel:.*:pipe/, /^spandrel:/, 'a pipe sleeve through the spandrel plate (the plate is cut round it in strips; the sleeve is a 16-sided ring)'],
  [/^stair:.*stringer/, /^(stair:|slab:|casing:|b6:)/, 'a stringer seated on the slab edge / framed into its landing (square-cut end)'],
];
const embedded = (a: string, b: string) => EMBED.some(([p, q]) => (p.test(a) && q.test(b)) || (p.test(b) && q.test(a)));
for (const [name, w] of [['lab', buildLab({ sky: true }).world], ['site', buildSite().world]] as [string, World][]) {
  check(`${name}: every solid and emitter names its source`, w.solids.every(s => s.src.length > 0) && w.emitters.every(e => e.src.length > 0 && e.circuit.length > 0));
  // overlaps: no two static occluders share volume (they may touch), except the listed embedded joints
  let worst = 0, pair = '', n = 0;
  const st = w.solids.filter(s => !s.dynamic && (s.occluder || s.glass));
  const bb = st.map(solidAABB), order = st.map((_, i) => i).sort((i, j) => bb[i].min[0] - bb[j].min[0]);
  for (let oi = 0; oi < order.length; oi++) {
    const i = order[oi], a = bb[i];
    for (let oj = oi + 1; oj < order.length; oj++) {
      const j = order[oj], b = bb[j];
      if (b.min[0] >= a.max[0] - 1e-4) break;
      if (!(Math.min(a.max[1], b.max[1]) - Math.max(a.min[1], b.min[1]) > 1e-4 && Math.min(a.max[2], b.max[2]) - Math.max(a.min[2], b.min[2]) > 1e-4)) continue;
      if (embedded(st[i].tag, st[j].tag)) continue;
      const dpt = obbDepth(st[i], st[j]);
      if (dpt > 1e-3) { n++; if ((globalThis as { OVL?: boolean }).OVL) console.log('  overlap', st[i].tag, st[i].c.map(v => v.toFixed(1)).join(','), '|', st[j].tag, st[j].c.map(v => v.toFixed(1)).join(','), (dpt * 12).toFixed(2) + '"'); if (dpt > worst) { worst = dpt; pair = `${st[i].tag || st[i].id} / ${st[j].tag || st[j].id}`; } }
    }
  }
  check(`${name}: no two solids overlap (RULES 22, 24, 25)`, worst === 0, worst ? `${n} pairs, worst ${pair} ${(worst * 12).toFixed(2)}"` : '');
  // z-fighting: two built faces of different solids in one plane, facing the same way, sharing area (axis-aligned solids)
  {
    const faces = new Map<string, { id: number; tag: string; r: [number, number, number, number] }[]>();
    const axisOf = (v: number[]) => v.findIndex(x => Math.abs(Math.abs(x) - 1) < 1e-6);
    for (const so of w.solids) {
      if (so.dynamic || !(so.occluder || so.glass) || !so.faces) continue;
      const B = so.basis; const ax = B.map(axisOf);
      if (ax.some(a => a < 0)) continue;   // leaning members: skipped
      const bb = solidAABB(so);
      for (let k = 0; k < 6; k++) {
        if (!((so.faces >> k) & 1)) continue;
        const la = k >> 1, sg = k & 1 ? -1 : 1;                 // local axis, sign
        const wa = ax[la], wsg = sg * Math.sign(B[la][wa]);
        const plane = wsg > 0 ? bb.max[wa] : bb.min[wa];
        const [u, v] = [0, 1, 2].filter(q => q !== wa);
        const key = `${wa}${wsg > 0 ? '+' : '-'}${plane.toFixed(3)}`;
        if (!faces.has(key)) faces.set(key, []);
        faces.get(key)!.push({ id: so.id, tag: so.tag, r: [bb.min[u], bb.min[v], bb.max[u], bb.max[v]] });
      }
    }
    let n = 0, first = '';
    for (const list of faces.values()) {
      if (list.length < 2) continue;
      list.sort((p, q) => p.r[0] - q.r[0]);
      for (let i = 0; i < list.length; i++) for (let j2 = i + 1; j2 < list.length; j2++) {
        const p = list[i], q = list[j2]; if (q.r[0] >= p.r[2] - 1e-3) break;
        if (embedded(p.tag, q.tag)) continue;   // an embedded joint (EMBED): one member lies in the other
        if (Math.min(p.r[3], q.r[3]) - Math.max(p.r[1], q.r[1]) > 1e-3 && Math.min(p.r[2], q.r[2]) - Math.max(p.r[0], q.r[0]) > 1e-3) {
          n++; if (!first) first = `${p.tag} / ${q.tag}`;
          if ((globalThis as { OVL?: boolean }).OVL) console.log('  zfight', p.tag, '|', q.tag, JSON.stringify(p.r.map(x => +x.toFixed(2))));
        }
      }
    }
    check(`${name}: no z-fighting (no two built faces coplanar, same facing, overlapping) (RULES 22)`, n === 0, n ? `${n} pairs, e.g. ${first}` : '');
  }
}
// ------------------------------------------------------------- BVH: closest hits equal brute force
{
  const w = buildLab({ sky: false }).world;
  const ls = prepareLight(w, MATL, { texel: 1, atlasW: 1024, maxChart: 256, maxAtlasH: 4096 });
  const K = kernel(ls, w);
  let bad = 0, n = 0, seed = 7; const r = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const S = new Float64Array(18);
  for (let i = 0; i < 4000; i++) {
    const o = [r() * 60 - 10, r() * 14 - 2, r() * 40 - 8], d0 = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1], l = Math.hypot(...d0), d = d0.map(v => v / l);
    const H = K.closest(o[0], o[1], o[2], d[0], d[1], d[2], 1e6); const t1 = H.id === 0xffffffff ? 1e30 : H.t;
    let t2 = 1e30;
    for (const s of w.solids) { if (s.dynamic || !(s.occluder || s.glass)) continue; K.solid(s.id, S); const t = K.boxHit(S, o[0], o[1], o[2], d[0], d[1], d[2], 1e6); if (t < t2) t2 = t; }
    for (let k = 0; k < ls.counts.dyn; k++) { K.dsolid(k, S); const t = K.boxHit(S, o[0], o[1], o[2], d[0], d[1], d[2], 1e6); if (t < t2) t2 = t; }
    if (!(t1 === t2 || Math.abs(t1 - t2) < 1e-4)) bad++; n++;
  }
  check('BVH + moving solids: closest hit = brute force (4000 random rays)', bad === 0, `${bad} of ${n} differ`);
}

// ------------------------------------------------------------- light physics on the processor kernel
/** a closed box room with one emitter: all its light must land on the room's own surfaces (energy conservation of the direct pass) */
{
  const w = new World('furnace');
  const R = 12, Hh = 9, T = 0.5, src = 'TEST';
  const b = (mn: [number, number, number], mx: [number, number, number], faces = FACE.ALL) => w.solid({ ...boxMinMax(mn, mx), mat: 'paint', faces, src });
  b([-R - T, -T, -R - T], [R + T, 0, R + T]); b([-R - T, Hh, -R - T], [R + T, Hh + T, R + T]);
  b([-R - T, 0, -R - T], [R + T, Hh, -R]); b([-R - T, 0, R], [R + T, Hh, R + T]); b([-R - T, 0, -R], [-R, Hh, R]); b([R, 0, -R], [R + T, Hh, R]);
  const host = w.solid({ ...boxMinMax([-2, Hh - 0.3, -0.4], [2, Hh, 0.4]), mat: 'enamel', faces: FACE.ALL & ~FACE.PY, src });
  w.emitter({ c: [0, Hh - 0.3 - 0.02, 0], u: [1.9, 0, 0], v: [0, 0, 0.3], n: [0, -1, 0], lumens: 5000, color: cctRGB(4100), circuit: 'X', src, host: host.id });
  const ls = prepareLight(w, MATL, { texel: 0.5, atlasW: 1024, maxChart: 256, maxAtlasH: 4096 });
  const K = kernel(ls, w); K.U.flags = 0;   // direct only
  for (let t = 0; t < ls.counts.tex; t++) K.validate(t);
  const N = 48; for (let f = 0; f < N; f++) { K.U.frame = f + 1; for (let t = 0; t < ls.counts.tex; t++) K.trace(t); }
  // flux = Σ E × texel area over every valid texel
  let flux = 0;
  for (const ch of ls.charts) {
    if (ch.texBase === 0xffffffff) continue; const s = w.solids[ch.solid], ax = ch.face >> 1;
    const [ua, va] = ax === 0 ? [2, 1] : ax === 1 ? [0, 2] : [0, 1], A = (2 * s.h[ua] / ch.w) * (2 * s.h[va] / ch.h);
    for (let i = 0; i < ch.w * ch.h; i++) { const t = ch.texBase + i; if (K.texFace[t] >>> 31) continue; const b0 = t * 4, n = K.acc[b0 + 3]; flux += A * (0.2126 * K.acc[b0] + 0.7152 * K.acc[b0 + 1] + 0.0722 * K.acc[b0 + 2]) / Math.max(n, 1); }
  }
  check('energy: a closed room receives its fixture\'s lumens (direct, ±3%)', Math.abs(flux / 5000 - 1) < 0.03, `${flux.toFixed(0)} lm of 5000`);
  // with the bounce on (albedo .5 everywhere), the room's mean irradiance approaches E0 / (1 - ρ) — a lit room is brighter than its direct light
  K.U.flags = 4; K.U.cap = 16; for (const a of [K.acc, K.dacc, K.iacc, K.irr]) a.fill(0);   // a short window: the mean follows the converging bounce
  const outL = new Float32Array(ls.atlas.w * ls.atlas.h * 4), outD = new Uint8Array(ls.atlas.w * ls.atlas.h * 4);
  for (let f = 0; f < 80; f++) { K.U.frame = 100 + f; for (let t = 0; t < ls.counts.tex; t++) K.trace(t); resolveCpu(K, 0, ls.counts.tex, outL, outD); }
  let fluxB = 0;
  for (const ch of ls.charts) {
    if (ch.texBase === 0xffffffff) continue; const s = w.solids[ch.solid], ax = ch.face >> 1;
    const [ua, va] = ax === 0 ? [2, 1] : ax === 1 ? [0, 2] : [0, 1], A = (2 * s.h[ua] / ch.w) * (2 * s.h[va] / ch.h);
    for (let i = 0; i < ch.w * ch.h; i++) { const t = ch.texBase + i; if (K.texFace[t] >>> 31) continue; fluxB += A * (0.2126 * K.irr[t * 4] + 0.7152 * K.irr[t * 4 + 1] + 0.0722 * K.irr[t * 4 + 2]); }
  }
  // closed room, uniform albedo ρ: total received = Φ / (1 - ρ) at convergence
  check('energy: with inter-reflection (ρ=.5) the room receives Φ/(1-ρ) (±6%)', Math.abs(fluxB / 10000 - 1) < 0.06, `${fluxB.toFixed(0)} lm of 10000`);
}
/** no light without a source: the lab with every circuit off, no sun, no sky */
{
  const L = buildLab({ sky: false }); const w = L.world; for (const e of w.emitters) e.on = false;
  const ls = prepareLight(w, MATL, { texel: 1, atlasW: 1024, maxChart: 256, maxAtlasH: 4096 });
  const K = kernel(ls, w);
  for (let t = 0; t < ls.counts.tex; t++) K.validate(t);
  let mx = 0; for (let f = 0; f < 4; f++) { K.U.frame = f + 1; for (let t = 0; t < ls.counts.tex; t++) K.trace(t); }
  for (let i = 0; i < K.acc.length; i++) mx = Math.max(mx, K.acc[i] && (i % 4 !== 3) ? Math.abs(K.acc[i]) : 0, i % 4 !== 3 ? Math.abs(K.iacc[i]) : 0);
  check('no light without a source (lab dark, sky off): every texel exactly 0', mx === 0, `max ${mx}`);
}
/** a closed door stops light: the lab, LAB-A on, LAB-B off, door shut — room B's far floor gets none of room A's direct light */
{
  const L = buildLab({ sky: false }); const w = L.world;
  const ls = prepareLight(w, MATL, { texel: 1, atlasW: 1024, maxChart: 256, maxAtlasH: 4096 });
  const K = kernel(ls, w); K.U.flags = 0;
  for (let t = 0; t < ls.counts.tex; t++) K.validate(t);
  for (let f = 0; f < 24; f++) { K.U.frame = f + 1; for (let t = 0; t < ls.counts.tex; t++) K.trace(t); }
  const floor = w.solids.find(s => s.tag === 'floor')!;
  const a = chartTexelAt(ls, floor, 2, [12, 0, 12]), bq = chartTexelAt(ls, floor, 2, [36, 0, 20]);
  const Ea = K.acc[a * 4 + 1] / K.acc[a * 4 + 3], Eb = K.acc[bq * 4 + 1] / Math.max(1, K.acc[bq * 4 + 3]);
  check('a shut door stops direct light (room B far corner = 0)', Eb === 0 && Ea > 5, `A ${Ea.toFixed(1)} fc, B ${Eb}`);
}
// ------------------------------------------------------------- sun
{
  const { az, el } = solarPosition(SITE.utc, SITE.lat, SITE.lon);
  // NOAA for New York, 2001-09-11 08:00 EDT: about az 96°, el 15° (sunrise was 6:33 EDT)
  check('sun at 8:00 AM EDT, Sept 11 2001: low in the east', az > 85 && az < 105 && el > 8 && el < 20, `az ${az.toFixed(1)}° el ${el.toFixed(1)}°`);
}

function kernel(ls: LightScene, w: World): CpuKernel {
  const dyn = new Float32Array(dynFloats(ls)); writeDyn(ls, w, dyn);
  const T = ls.counts.tex;
  return new CpuKernel(makeUni(ls, 1, 4096), ls.buf, dyn, ls.texFace.slice(), new Float32Array(T * 4), new Float32Array(T * 4), new Float32Array(T * 4), new Float32Array(T * 4));
}

void buildBVH;
let fail = 0;
for (const r of results) { console.log(`${r.ok ? 'ok  ' : 'FAIL'}  ${r.name}${r.info ? '   (' + r.info + ')' : ''}`); if (!r.ok) fail++; }
console.log(fail ? `\n${fail} FAILED` : `\nall ${results.length} offline checks ok`);
(globalThis as unknown as { process?: { exitCode: number } }).process!.exitCode = fail ? 1 : 0;
