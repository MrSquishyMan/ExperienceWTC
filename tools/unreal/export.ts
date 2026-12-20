// v2.7.4 (the Unreal trial): the world model written out for Unreal.  Run by tools/unreal/export.mjs (bundled for Node).
//   unreal/import/site.glb   every built face of every solid, in metres, glTF axes (y up, right-handed: the same as the model's), one mesh per
//                            layer, material and 96 ft block (the viewer's grouping), plus three axis probes (small cubes at +x 10 m, +y 20 m,
//                            +z 30 m) from which the import script reads how Unreal mapped the axes
//   unreal/import/site.json  the materials (flat PBR values), the fixtures (rectangles in lumens), the sun for 2001-09-11 08:00 EDT, the
//                            spawn and the benchmark's six stops, all in the same metres and axes
// Nothing here is hand-placed: everything comes from the world model (src/), as the browser viewer's meshes do.
import fs from 'node:fs';
import path from 'node:path';
import { buildSite } from '../../src/scenes/site';
import { dirToWorld, type Solid } from '../../src/world/world';
import { solidFace } from '../../src/world/cutgeom';
import { meshFacePoly } from '../../src/render/face_poly';
import { layerOf } from '../../src/world/layers';
import { BENCH_STOPS } from '../../src/ui/diag';
import type { V3 } from '../../src/core/math';

const FT = 0.3048, BLOCK = 96;
const out = process.argv[2] ?? 'unreal/import';

/** flat PBR values per material (linear base colour, roughness, metalness).  The scanned materials' base colour is the mean linear albedo of
 *  their scan (assets/scans/*_a.webp, measured in v2.7.4; tints as in v2.7.2's mat_defs.ts); the others ASSUMED typical values for the
 *  surface.  The trial's first look: flat colours; the scans as world-aligned textures come with the next round if the user takes Unreal. */
const PBR: Record<string, { base: V3; rough: number; metal?: number; alpha?: number }> = {
  concrete: { base: [0.357, 0.332, 0.295], rough: 0.9 }, slab: { base: [0.357, 0.332, 0.295], rough: 0.9 }, slab_trowel: { base: [0.357, 0.332, 0.295], rough: 0.85 },
  concrete_rough: { base: [0.400, 0.394, 0.338], rough: 0.95 }, cmu: { base: [0.359, 0.341, 0.314], rough: 0.95 },
  slurry: { base: [0.43, 0.32, 0.21], rough: 0.95 },   // the concrete scan (0.504, 0.375, 0.249) with v2.7.2's soil stains, about 0.85 overall
  rock: { base: [0.155, 0.110, 0.070], rough: 0.9 }, fill: { base: [0.322, 0.203, 0.100], rough: 0.95 }, filter_stone: { base: [0.325, 0.310, 0.267], rough: 0.95 },
  ballast: { base: [0.260, 0.248, 0.219], rough: 0.95 },   // filter stone x v2.7.2's tint (0.80, 0.80, 0.82)
  steel_primer: { base: [0.170, 0.030, 0.018], rough: 0.65 },
  steel: { base: [0.10, 0.10, 0.105], rough: 0.55 },   // ASSUMED: mill scale (iron oxide), dark grey, dielectric
  paint: { base: [0.70, 0.69, 0.66], rough: 0.8 }, enamel: { base: [0.80, 0.80, 0.78], rough: 0.3 }, plywood: { base: [0.45, 0.33, 0.20], rough: 0.75 },
  safety_yellow: { base: [0.70, 0.56, 0.084], rough: 0.85 }, black_paint: { base: [0.039, 0.039, 0.042], rough: 0.85 },
  checker_plate: { base: [0.50, 0.50, 0.50], rough: 0.55, metal: 1 }, hm_door: { base: [0.30, 0.31, 0.32], rough: 0.5 },
  rigid_insul: { base: [0.50, 0.57, 0.64], rough: 0.9 }, rail: { base: [0.30, 0.18, 0.11], rough: 0.75, metal: 0.4 },
  timber: { base: [0.12, 0.095, 0.075], rough: 0.85 }, porcelain: { base: [0.44, 0.36, 0.29], rough: 0.25 },
  glass: { base: [0.84, 0.87, 0.85], rough: 0.05, alpha: 0.15 },
};
const FALLBACK = { base: [0.5, 0.5, 0.5] as V3, rough: 0.8 };

class Grow {
  p = new Float32Array(3 << 12); n = new Float32Array(3 << 12); i = new Uint32Array(3 << 12); nv = 0; ni = 0;
  min: V3 = [Infinity, Infinity, Infinity]; max: V3 = [-Infinity, -Infinity, -Infinity];
  private grow<T extends Float32Array | Uint32Array>(a: T, need: number): T { if (need <= a.length) return a; const b = new (a.constructor as new (n: number) => T)(Math.max(need, a.length * 2)); b.set(a as never); return b; }
  vert(P: V3, N: V3) {
    this.p = this.grow(this.p, (this.nv + 1) * 3); this.n = this.grow(this.n, (this.nv + 1) * 3);
    const k = this.nv++; for (let a = 0; a < 3; a++) { this.p[k * 3 + a] = P[a]; this.n[k * 3 + a] = N[a]; if (P[a] < this.min[a]) this.min[a] = P[a]; if (P[a] > this.max[a]) this.max[a] = P[a]; }
    return k;
  }
  tri(a: number, b: number, c: number) { this.i = this.grow(this.i, this.ni + 3); this.i[this.ni++] = a; this.i[this.ni++] = b; this.i[this.ni++] = c; }
}

/** a solid's built faces into B, in metres (world) */
function addSolid(B: Grow, s: Solid) {
  const cf = s.cuts.length ? Array.from({ length: 6 + s.cuts.length }, (_, k) => solidFace(s.h, s.cuts, k)) : null;
  for (let k = 0; k < 6 + s.cuts.length; k++) {
    if (!((s.faces >> k) & 1)) continue;
    const poly = meshFacePoly(s, k, cf); if (!poly) continue;
    let nL: V3;
    if (k < 6) { nL = [0, 0, 0]; nL[k >> 1] = k & 1 ? -1 : 1; } else nL = cf![k]!.n;
    const N = dirToWorld(s, nL), ids: number[] = [];
    for (const l of poly) { const w = dirToWorld(s, l); ids.push(B.vert([(w[0] + s.c[0]) * FT, (w[1] + s.c[1]) * FT, (w[2] + s.c[2]) * FT], N)); }
    for (let i = 1; i + 1 < ids.length; i++) B.tri(ids[0], ids[i], ids[i + 1]);
  }
}

const t0 = Date.now();
const S = buildSite(), w = S.world;
console.log(`site built: ${w.solids.length} solids, ${w.emitters.length} emitters (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
const groups = new Map<string, Grow>(), unknown = new Set<string>();
for (const s of w.solids) {
  if (!s.faces) continue;
  if (!PBR[s.mat]) unknown.add(s.mat);
  const key = `${layerOf(s.tag)}__${s.mat}__${Math.floor(s.c[0] / BLOCK)}_${Math.floor(s.c[1] / BLOCK)}_${Math.floor(s.c[2] / BLOCK)}`;
  let B = groups.get(key); if (!B) groups.set(key, (B = new Grow()));
  addSolid(B, s);
}
// the axis probes: 1 m cubes, centred 10 / 20 / 30 m along +x / +y / +z
const cube = (c: V3) => { const B = new Grow(); for (let a = 0; a < 3; a++) for (const sg of [-1, 1]) {
  const u = (a + 1) % 3, v = (a + 2) % 3, N: V3 = [0, 0, 0]; N[a] = sg; const ids: number[] = [];
  for (const [du, dv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const P: V3 = [...c] as V3; P[a] += sg * 0.5; P[u] += du * 0.5 * sg; P[v] += dv * 0.5; ids.push(B.vert(P, N)); }
  B.tri(ids[0], ids[1], ids[2]); B.tri(ids[0], ids[2], ids[3]);
} return B; };
const probes: [string, Grow][] = [['axisprobe_x', cube([10, 0, 0])], ['axisprobe_y', cube([0, 20, 0])], ['axisprobe_z', cube([0, 0, 30])]];

// ---- the GLB: one buffer, two views per mesh (vertices interleaved position + normal; indices)
const mats = [...new Set([...groups.keys()].map(k => k.split('__')[1]))].sort().concat(['axisprobe']);
type Obj = Record<string, unknown>;
const json = { asset: { version: '2.0', generator: 'ExperienceWTC tools/unreal/export.ts' }, scene: 0, scenes: [{ name: 'Site', nodes: [] as number[] }],
  nodes: [] as Obj[], meshes: [] as Obj[], materials: [] as Obj[], accessors: [] as Obj[], bufferViews: [] as Obj[], buffers: [] as Obj[] };
for (const m of mats) {
  const d = PBR[m] ?? (m === 'axisprobe' ? { base: [1, 0, 1] as V3, rough: 1 } : FALLBACK);
  json.materials.push({ name: m, pbrMetallicRoughness: { baseColorFactor: [...d.base, d.alpha ?? 1], metallicFactor: d.metal ?? 0, roughnessFactor: d.rough }, ...(d.alpha !== undefined ? { alphaMode: 'BLEND', doubleSided: true } : {}) });
}
const chunks: Buffer[] = []; let off = 0, tris = 0;
const add = (b: Buffer) => { const pad = (4 - (b.length % 4)) % 4; chunks.push(b); if (pad) chunks.push(Buffer.alloc(pad)); const at = off; off += b.length + pad; return at; };
const emit = (name: string, mat: string, B: Grow) => {
  const vb = Buffer.alloc(B.nv * 24); const f = new Float32Array(vb.buffer, vb.byteOffset, B.nv * 6);
  for (let k = 0; k < B.nv; k++) { f.set(B.p.subarray(k * 3, k * 3 + 3), k * 6); f.set(B.n.subarray(k * 3, k * 3 + 3), k * 6 + 3); }
  const ib = Buffer.from(B.i.buffer, B.i.byteOffset, B.ni * 4);
  const vAt = add(vb), iAt = add(Buffer.from(ib));
  const bv = json.bufferViews.length;
  json.bufferViews.push({ buffer: 0, byteOffset: vAt, byteLength: vb.length, byteStride: 24, target: 34962 }, { buffer: 0, byteOffset: iAt, byteLength: ib.length, target: 34963 });
  const ac = json.accessors.length;
  json.accessors.push({ bufferView: bv, byteOffset: 0, componentType: 5126, count: B.nv, type: 'VEC3', min: B.min, max: B.max },
    { bufferView: bv, byteOffset: 12, componentType: 5126, count: B.nv, type: 'VEC3' },
    { bufferView: bv + 1, componentType: 5125, count: B.ni, type: 'SCALAR' });
  const mesh = json.meshes.length;
  json.meshes.push({ name, primitives: [{ attributes: { POSITION: ac, NORMAL: ac + 1 }, indices: ac + 2, material: mats.indexOf(mat) }] });
  json.scenes[0].nodes.push(json.nodes.length); json.nodes.push({ name, mesh });
  tris += B.ni / 3;
};
for (const [key, B] of [...groups].sort((a, b) => (a[0] < b[0] ? -1 : 1))) if (B.ni) emit(key, key.split('__')[1], B);
for (const [name, B] of probes) emit(name, 'axisprobe', B);
json.buffers.push({ byteLength: off });
const js = Buffer.from(JSON.stringify(json)), jsPad = Buffer.alloc((4 - (js.length % 4)) % 4, 0x20);
const head = Buffer.alloc(12), jh = Buffer.alloc(8), bh = Buffer.alloc(8);
const total = 12 + 8 + js.length + jsPad.length + 8 + off;
head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(total, 8);
jh.writeUInt32LE(js.length + jsPad.length, 0); jh.writeUInt32LE(0x4e4f534a, 4);
bh.writeUInt32LE(off, 0); bh.writeUInt32LE(0x004e4942, 4);
fs.mkdirSync(out, { recursive: true });
const glb = path.join(out, 'site.glb'), fd = fs.openSync(glb, 'w');
for (const b of [head, jh, js, jsPad, bh, ...chunks]) fs.writeSync(fd, b);
fs.closeSync(fd);

// ---- the JSON: what is not geometry
const m3 = (v: V3): V3 => [v[0] * FT, v[1] * FT, v[2] * FT];
const sky = w.sky!, lumOf = (c: V3) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], sunLum = lumOf(sky.sunE);
const fwd = (yaw: number, pitch: number): V3 => [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];   // the player's / three's camera forward
const info = {
  version: JSON.parse(fs.readFileSync('package.json', 'utf8')).version, units: 'metres, glTF axes (y up, right-handed); the import maps them with the axis probes',
  materials: Object.fromEntries(mats.filter(m => m !== 'axisprobe').map(m => [m, PBR[m] ?? FALLBACK])), unknownMaterials: [...unknown],
  sun: { towardSun: sky.sunDir, illuminanceLux: sunLum / 0.092903, color: sky.sunE.map(c => c / sunLum), label: sky.label },
  emitters: w.emitters.map(e => ({ id: e.id, c: m3(e.c), u: m3(e.u), v: m3(e.v), n: e.n, lumens: e.lumens, color: e.color, circuit: e.circuit, on: e.on })),
  spawn: { eye: m3(w.spawn.p), forward: fwd(w.spawn.yaw, w.spawn.pitch) },
  stops: BENCH_STOPS.map(([name, p, yaw, pitch]) => ({ name, eye: m3(p), forward: fwd(yaw, pitch) })),
  meshes: json.meshes.length, triangles: tris, solids: w.solids.length,
};
fs.writeFileSync(path.join(out, 'site.json'), JSON.stringify(info, null, 1));
console.log(`wrote ${glb}: ${json.meshes.length} meshes, ${(tris / 1e6).toFixed(2)} M triangles, ${(total / 1048576).toFixed(0)} MB; materials ${mats.length - 1}` +
  `${unknown.size ? ` (no PBR values for: ${[...unknown].join(', ')})` : ''}; ${w.emitters.length} fixtures; ${((Date.now() - t0) / 1000).toFixed(1)} s`);
