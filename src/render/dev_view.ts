// The plain-colour view (v2.6.2 as the "dev view", the user: "a dev mode where there's no shading ... everything exists and it just simple
// colors and a universal light level", for quick checks).  Every solid, in one flat colour by what it is, with its edges drawn; no textures,
// no traced light, no sun, no shadows.  The only tone is fixed by the way a face looks (top lightest, underside darkest), so shapes read.
// v2.7.3: the browser build's only view (the user: the browser version is the "true-color easy viewing mode" for checking geometry; the lit
// renderer moves to the Unreal trial and stays at the tag v2.7.2).
import * as THREE from 'three/webgpu';
import { attribute, cameraPosition, positionLocal, float, fwidth, floor, min, mod, mix, pow, smoothstep, sub, clamp, vec3 } from 'three/tsl';
import type { World, Solid } from '../world/world';
import { dirToWorld, solidAABB, FACE_UV } from '../world/world';
import { solidFace } from '../world/cutgeom';
import { meshFacePoly } from './face_poly';
import { layerOf } from '../world/layers';
import type { V3 } from '../core/math';

/** what was built for a level: the group of meshes, the moving solids' meshes by solid id, the draw calls and triangles */
export interface Built { group: THREE.Group; dynamic: Map<number, THREE.Mesh>; drawCalls: number; tris: number }
/** ft: a solid smaller than this across is a small plate, drawn only within the detail distance */
export const DETAIL = 1.5;
/** put a moving solid's mesh where its solid is (position + full orientation) */
export function placeMesh(m: THREE.Object3D, s: Solid): void {
  const B = s.basis, M = new THREE.Matrix4().makeBasis(new THREE.Vector3(...B[0]), new THREE.Vector3(...B[1]), new THREE.Vector3(...B[2]));
  m.position.set(...s.c); m.quaternion.setFromRotationMatrix(M);
}

export const DEV_SKY = 0xd6e0ea;
/** what the colours mean (the help, H) */
export const DEV_KEY = 'columns, braces, wall steel: blue-gray  ·  beams, posts, hangers: red  ·  connections: orange  ·  bolts, studs: black\nslabs: light gray  ·  beam casings, curbs: green-gray  ·  foundations: tan  ·  foundation steel: brown  ·  block: terracotta';

const MAT: Record<string, number> = {
  concrete: 0xa9a598, slab: 0xc9c7be, slab_trowel: 0xc9c7be, concrete_rough: 0xb3a78e, cmu: 0xc08a68, slurry: 0xb79f78, rock: 0x77746e, fill: 0x8f7a5c,
  filter_stone: 0x9d9a90, ballast: 0x86868a, steel_primer: 0xb5523f, steel: 0x8b8f96, rail: 0x7a4a33, timber: 0x5d4a3a, safety_yellow: 0xe3b320, black_paint: 0x2f3236, checker_plate: 0x9aa0a6, rigid_insul: 0xa9c6de,
  paint: 0xd9d6cc, plywood: 0xc7a36b, enamel: 0xe6e6e2, hm_door: 0x8a9094, porcelain: 0x8a6f58, glass: 0x9fc4d4,
};
export function devColor(s: { tag: string; mat: string }): number {
  const t = s.tag;
  if (s.mat === 'steel_primer' || s.mat === 'steel') {
    if (/bolt|stud|:head|:nut|shank/.test(t)) return 0x26272b;
    if (t.startsWith('str:')) return /:(conn|clip|angle)\b|:chan:angle/.test(t) ? 0xe08e2b : 0xb5523f;
    if (t.startsWith('fdn:')) return 0x8d5f49;
    if (/^(col|brace|strut|spandrel|truss|towerB)/.test(t)) return /^(col|towerB:col)/.test(t) ? 0x62788f : 0x8199af;
  }
  if (/^arch:b\d:(casing|collar|downstand|curb|hh)/.test(t)) return 0x8c978a;
  return MAT[s.mat] ?? 0xb0b0b0;
}
/** the fixed tone of a face by its world normal: from above 1, sides 0.80 - 0.88, underside 0.62 */
export const devTone = (n: V3) => Math.min(1, 0.8 + 0.2 * Math.max(0, n[1]) - 0.18 * Math.max(0, -n[1]) + 0.08 * Math.abs(n[0]));

class Grow {   // typed arrays that double: a whole site's vertices without a plain array's boxes
  p = new Float32Array(3 * 1024); f = new Float32Array(4 * 1024); c = new Uint8Array(4 * 1024); i = new Uint32Array(3 * 1024); nv = 0; ni = 0;
  vert(x: number, y: number, z: number, u: number, v: number, W: number, H: number, r: number, g: number, b: number, m: number) {
    if ((this.nv + 1) * 3 > this.p.length) { const g2 = <T extends Float32Array | Uint8Array>(a: T, A: new (n: number) => T) => { const b2 = new A(a.length * 2); b2.set(a as never); return b2; }; this.p = g2(this.p, Float32Array); this.f = g2(this.f, Float32Array); this.c = g2(this.c, Uint8Array); }
    const k = this.nv++; this.p[k * 3] = x; this.p[k * 3 + 1] = y; this.p[k * 3 + 2] = z; this.f[k * 4] = u; this.f[k * 4 + 1] = v; this.f[k * 4 + 2] = W; this.f[k * 4 + 3] = H;
    this.c[k * 4] = r; this.c[k * 4 + 1] = g; this.c[k * 4 + 2] = b; this.c[k * 4 + 3] = m; return k;
  }
  tri(a: number, b: number, c: number) { if (this.ni + 3 > this.i.length) { const n = new Uint32Array(this.i.length * 2); n.set(this.i); this.i = n; } this.i[this.ni++] = a; this.i[this.ni++] = b; this.i[this.ni++] = c; }
  geo(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p.slice(0, this.nv * 3), 3));
    g.setAttribute('aFace', new THREE.BufferAttribute(this.f.slice(0, this.nv * 4), 4));
    g.setAttribute('aCol', new THREE.BufferAttribute(this.c.slice(0, this.nv * 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(this.nv > 65535 ? this.i.slice(0, this.ni) : Uint16Array.from(this.i.subarray(0, this.ni)), 1));
    g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
}

/**
 * The concrete's and the ground's edges.  A slab or a casing is built of many boxes: the lines between pieces of one flat surface are
 * not there in the building, so they are not drawn.  Round each box edge lie four quarters (the box itself, the two beyond its faces, the
 * one across); the edge is drawn only along the stretches where what fills them makes a corner, outside or inside.
 */
interface Box { min: V3; max: V3 }
function plainBox(s: Solid): Box | null {
  if (s.dynamic || s.glass || !s.occluder || s.cuts.length || /^steel/.test(s.mat) || /^arch:(b\d|pit16):(stair|guard|grating)/.test(s.tag) || s.tag.startsWith('arch:path:rail')) return null;
  for (const b of s.basis) if (Math.max(Math.abs(b[0]), Math.abs(b[1]), Math.abs(b[2])) < 1 - 1e-9) return null;
  return solidAABB(s);
}
const CELL = 16, cellKey = (x: number, z: number) => (x + 5000) * 10007 + z + 5000;
function boxGrid(boxes: Box[]): Map<number, Box[]> {
  const g = new Map<number, Box[]>();
  for (const b of boxes) for (let x = Math.floor((b.min[0] - 0.01) / CELL); x <= Math.floor((b.max[0] + 0.01) / CELL); x++) for (let z = Math.floor((b.min[2] - 0.01) / CELL); z <= Math.floor((b.max[2] + 0.01) / CELL); z++) {
    const k = cellKey(x, z), L = g.get(k); if (L) L.push(b); else g.set(k, [b]);
  }
  return g;
}
function boxEdges(b: Box, grid: Map<number, Box[]>, out: number[]) {
  const T = 0.004, near = new Set<Box>();   // T: about 1/20" (pieces rounded to 1e-4 ft still meet)
  for (let x = Math.floor((b.min[0] - T) / CELL); x <= Math.floor((b.max[0] + T) / CELL); x++) for (let z = Math.floor((b.min[2] - T) / CELL); z <= Math.floor((b.max[2] + T) / CELL); z++)
    for (const q of grid.get(cellKey(x, z)) ?? []) if (q !== b && q.max[0] > b.min[0] - T && q.min[0] < b.max[0] + T && q.max[1] > b.min[1] - T && q.min[1] < b.max[1] + T && q.max[2] > b.min[2] - T && q.min[2] < b.max[2] + T) near.add(q);
  for (let ax = 0; ax < 3; ax++) {
    const u = (ax + 1) % 3, v = (ax + 2) % 3;
    for (const su of [-1, 1]) for (const sv of [-1, 1]) {
      const U = su > 0 ? b.max[u] : b.min[u], V = sv > 0 ? b.max[v] : b.min[v];
      const L = [...near].filter(q => q.max[u] > U - T && q.min[u] < U + T && q.max[v] > V - T && q.min[v] < V + T);
      const br = [b.min[ax], b.max[ax]]; for (const q of L) for (const t of [q.min[ax], q.max[ax]]) if (t > b.min[ax] + T && t < b.max[ax] - T) br.push(t);
      br.sort((a, c) => a - c);
      let from = NaN, to = NaN;
      const put = () => { if (to > from) { const p: V3 = [0, 0, 0]; p[u] = U; p[v] = V; p[ax] = from; out.push(...p); p[ax] = to; out.push(...p); } from = to = NaN; };
      for (let i = 0; i + 1 < br.length; i++) {
        const m = (br[i] + br[i + 1]) / 2; if (br[i + 1] - br[i] < 1e-4) continue;
        const has = (du: number, dv: number) => L.some(q => m > q.min[ax] && m < q.max[ax] && U + du > q.min[u] && U + du < q.max[u] && V + dv > q.min[v] && V + dv < q.max[v]);
        const A = has(su * T, -sv * T), B = has(-su * T, sv * T), C = has(su * T, sv * T);
        const flat = (A && !B && !C) || (B && !A && !C) || (A && B && C);
        if (flat) put(); else { if (!(Math.abs(to - br[i]) < 1e-3)) { put(); from = br[i]; } to = br[i + 1]; }
      }
      put();
    }
  }
}

function addSolid(B: Grow, s: Solid, world: boolean, lines = true) {
  const cf = s.cuts.length ? Array.from({ length: 6 + s.cuts.length }, (_, k) => solidFace(s.h, s.cuts, k)) : null, col = devColor(s);
  const ids: number[] = [];
  for (let k = 0; k < 6 + s.cuts.length; k++) {
    if (!((s.faces >> k) & 1)) continue;
    const poly = meshFacePoly(s, k, cf); if (!poly) continue;
    let n: V3, at: (l: V3) => [number, number], W: number, H: number;
    if (k < 6) {
      const ax = k >> 1, [ua, va] = FACE_UV[ax]; n = [0, 0, 0]; n[ax] = k & 1 ? -1 : 1; W = 2 * s.h[ua]; H = 2 * s.h[va];
      at = l => [l[ua] + s.h[ua], l[va] + s.h[va]];
    } else {
      const f = cf![k]!; n = f.n; W = f.u1 - f.u0; H = f.v1 - f.v0;
      at = l => [l[0] * f.u[0] + l[1] * f.u[1] + l[2] * f.u[2] - f.u0, l[0] * f.v[0] + l[1] * f.v[1] + l[2] * f.v[2] - f.v0];
    }
    const t = devTone(dirToWorld(s, n)), r = ((col >> 16) & 255) * t, g = ((col >> 8) & 255) * t, b = (col & 255) * t;
    // the edges drawn: the face's outline where the polygon runs along its frame
    const uv = poly.map(at), e = 1e-3; let m = 0;
    if (lines) for (let i = 0; i < uv.length; i++) {
      const p = uv[i], q = uv[(i + 1) % uv.length];
      if (p[0] < e && q[0] < e) m |= 1; if (p[0] > W - e && q[0] > W - e) m |= 2; if (p[1] < e && q[1] < e) m |= 4; if (p[1] > H - e && q[1] > H - e) m |= 8;
    }
    ids.length = 0;
    for (let i = 0; i < poly.length; i++) {
      const l = poly[i], P = world ? dirToWorld(s, l) : l, o = world ? s.c : [0, 0, 0];
      ids.push(B.vert(P[0] + o[0], P[1] + o[1], P[2] + o[2], uv[i][0], uv[i][1], W, H, r, g, b, m));
    }
    for (let i = 1; i + 1 < poly.length; i++) B.tri(ids[0], ids[i], ids[i + 1]);
  }
}

function devMaterial(glass: boolean): THREE.Material {
  const m = new THREE.MeshBasicNodeMaterial({ name: glass ? 'dev:glass' : 'dev' });
  const c = attribute('aCol', 'vec4'), F = attribute('aFace', 'vec4'), bits = floor(c.w.mul(255).add(0.5));
  const bit = (i: number) => mod(floor(bits.div(2 ** i)), 2);
  const wu = fwidth(F.x).max(1e-6), wv = fwidth(F.y).max(1e-6), far = float(1e6);
  // each edge's distance in pixels, the nearest drawn one a thin dark line; faces only a few pixels wide have none (no black blobs far off)
  const d = min(min(mix(far, F.x.div(wu), bit(0)), mix(far, F.z.sub(F.x).div(wu), bit(1))), min(mix(far, F.y.div(wv), bit(2)), mix(far, F.w.sub(F.y).div(wv), bit(3))));
  const show = clamp(min(F.z.div(wu), F.w.div(wv)).sub(3).div(6), 0, 1);
  const line = sub(1, smoothstep(0.5, 1.3, d)).mul(show).mul(0.6);
  m.colorNode = pow(c.xyz, vec3(2.2, 2.2, 2.2)).mul(sub(1, line));
  if (glass) { m.transparent = true; m.opacity = 0.35; m.depthWrite = false; }
  return m;
}

const BLOCK = 96;   // ft: one mesh per layer and block of the site (off-screen blocks are skipped whole)
export function buildDevMeshes(world: World): Built {
  const group = new THREE.Group(); group.name = world.name + ' (dev view)';
  const solid = devMaterial(false), glass = devMaterial(true), by = new Map<string, Grow>(), dynamic = new Map<number, THREE.Mesh>();
  let tris = 0;
  const boxes = new Map<number, Box>(); for (const s of world.solids) { const b = plainBox(s); if (b) boxes.set(s.id, b); }
  const grid = boxGrid([...boxes.values()]), edges = new Map<string, number[]>();
  for (const s of world.solids) {
    if (s.dynamic) {
      const B = new Grow(); addSolid(B, s, false); const m = new THREE.Mesh(B.geo(), s.glass ? glass : solid); placeMesh(m, s); m.name = 'dyn' + s.id; m.userData.layer = layerOf(s.tag);
      dynamic.set(s.id, m); group.add(m); tris += B.ni / 3; continue;
    }
    const det = Math.max(s.h[0], s.h[1], s.h[2]) * 2 < DETAIL, b = det ? BLOCK / 2 : BLOCK;
    const key = `${layerOf(s.tag)}|${s.glass ? 'g' : ''}|${det ? 'd' : ''}|${Math.floor(s.c[0] / b)},${Math.floor(s.c[1] / b)},${Math.floor(s.c[2] / b)}`;
    let B = by.get(key); if (!B) by.set(key, (B = new Grow()));
    const bx = boxes.get(s.id); addSolid(B, s, true, !bx);
    if (bx) { const k = `${layerOf(s.tag)}|${Math.floor(s.c[0] / BLOCK)},${Math.floor(s.c[1] / BLOCK)},${Math.floor(s.c[2] / BLOCK)}`; let E = edges.get(k); if (!E) edges.set(k, (E = [])); boxEdges(bx, grid, E); }
  }
  for (const [key, B] of by) {
    if (!B.ni) continue;
    const [layer, g, d] = key.split('|'), m = new THREE.Mesh(B.geo(), g ? glass : solid);
    m.name = 'dev:' + layer; m.userData.layer = layer; m.userData.detail = d === 'd'; if (g) m.renderOrder = 10;
    group.add(m); tris += B.ni / 3;
  }
  const lm = new THREE.LineBasicNodeMaterial({ name: 'dev:edges', color: 0x4a4a46 });
  lm.positionNode = mix(positionLocal, cameraPosition, 0.0004);   // a hair toward the eye, so a line is never lost in its own face (the surfaces pushed back instead let the hidden sides between pieces show)
  for (const [key, E] of edges) {
    if (!E.length) continue;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(E, 3)); g.computeBoundingSphere();
    const l = new THREE.LineSegments(g, lm); l.name = 'dev:edges'; l.userData.layer = key.split('|')[0]; group.add(l);
  }
  return { group, dynamic, drawCalls: group.children.length, tris };
}
