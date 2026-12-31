// The plain-colour view (v2.6.2 as the "dev view", the user: "a dev mode where there's no shading ... everything exists and it just simple
// colors and a universal light level", for quick checks).  Every solid, in one flat colour by what it is, with its edges drawn; no textures,
// no traced light, no sun, no shadows.  The only tone is fixed by the way a face looks (top lightest, underside darkest), so shapes read.
// v2.7.3: the browser build's only view (the user: the browser version is the "true-color easy viewing mode" for checking geometry; the lit
// renderer moves to the Unreal trial and stays at the tag v2.7.2).
import * as THREE from 'three/webgpu';
import { abs, attribute, cameraPosition, cross, dFdx, dFdy, positionLocal, positionWorld, float, fwidth, floor, int, min, mod, mix, pow, select, smoothstep, sub, clamp, texture, uniformArray, vec2, vec3 } from 'three/tsl';
import type { World, Solid } from '../world/world';
import { dirToWorld, solidAABB, FACE_UV } from '../world/world';
import { solidFace } from '../world/cutgeom';
import { meshFacePoly } from './face_poly';
import { layerOf } from '../world/layers';
import { devColor, devTone, trueColor } from './plain_colour';
import { LAYERS, TEX_OF, TINTED, pageTexture, letterSheet } from './page_textures';
import { textQuads } from '../gen/lettering';
import { faceMat } from '../world/world';
import { coatOf } from '../world/spray';
import type { V3 } from '../core/math';
import { circuitsOf } from '../world/circuits';
import { ownOf } from '../world/systems';
import { liftGroups } from './lift_view';
import { isCover } from './cover_view';

/** what was built for a level: the group of meshes, the moving solids' meshes by solid id, the draw calls and triangles */
export interface Built { group: THREE.Group; dynamic: Map<number, THREE.Mesh>; /** v2.19.10: the lamps by their circuit (each a mesh of its own, that its breaker can darken it) */ lamps: Map<string, THREE.Mesh[]>; drawCalls: number; tris: number }
/** ft: a solid smaller than this across is a small plate, drawn only within the detail distance */
export const DETAIL = 1.5;
/** v2.20.16: once a still mesh has been drawn its points are on the graphics card: the page's own copy of them (1.9 GB in all) goes */
const none = () => {}, freed = function (this: THREE.Object3D) { const u = this.userData as { drawn?: number }; if ((u.drawn = (u.drawn ?? 0) + 1) < 4) return; const g = (this as THREE.Mesh).geometry;   // (not in its first pictures: the card may still be taking it)
  for (const a of [...Object.values(g.attributes), g.index]) if (a && 'array' in a) { const T = (a as THREE.BufferAttribute).array.constructor as new (n: number) => THREE.TypedArray; (a as THREE.BufferAttribute).array = new T(0); } this.onAfterRender = none; };
/** put a moving solid's mesh where its solid is (position + full orientation) */
export function placeMesh(m: THREE.Object3D, s: Solid): void {
  const B = s.basis, M = new THREE.Matrix4().makeBasis(new THREE.Vector3(...B[0]), new THREE.Vector3(...B[1]), new THREE.Vector3(...B[2]));
  m.position.set(...s.c); m.quaternion.setFromRotationMatrix(M);
}

// v2.7.9: the colours themselves are in plain_colour.ts (shared with the Unreal export)
export { DEV_SKY, DEV_KEY, TRUE_KEY, devColor, devTone } from './plain_colour';
/** v2.14.1: ?code: the colours by what a piece is, for checking joints; else the true ones */
export const CODED = typeof location !== 'undefined' && new URLSearchParams(location.search).has('code');

class Grow {   // typed arrays that double: a whole site's vertices without a plain array's boxes
  p = new Float32Array(3 * 1024); f = new Float32Array(4 * 1024); c = new Uint8Array(4 * 1024); i = new Uint32Array(3 * 1024); nv = 0; ni = 0;
  vert(x: number, y: number, z: number, u: number, v: number, W: number, H: number, r: number, g: number, b: number, m: number) {
    if ((this.nv + 1) * 3 > this.p.length) { const g2 = <T extends Float32Array | Uint8Array>(a: T, A: new (n: number) => T) => { const b2 = new A(a.length * 2); b2.set(a as never); return b2; }; this.p = g2(this.p, Float32Array); this.f = g2(this.f, Float32Array); this.c = g2(this.c, Uint8Array); }
    const k = this.nv++; this.p[k * 3] = x; this.p[k * 3 + 1] = y; this.p[k * 3 + 2] = z; this.f[k * 4] = u; this.f[k * 4 + 1] = v; this.f[k * 4 + 2] = W; this.f[k * 4 + 3] = H;
    this.c[k * 4] = r; this.c[k * 4 + 1] = g; this.c[k * 4 + 2] = b; this.c[k * 4 + 3] = m; return k;
  }
  tri(a: number, b: number, c: number) { if (this.ni + 3 > this.i.length) { const n = new Uint32Array(this.i.length * 2); n.set(this.i); this.i = n; } this.i[this.ni++] = a; this.i[this.ni++] = b; this.i[this.ni++] = c; }
  /** v2.20.6: the painted words on these pieces, drawn from the sheet of letters: a second mesh */
  words?: Grow;
  /** glass among moving pieces (a cabinet's door): the same */
  panes?: Grow;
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
  if (s.seams === 63) return null;   // (v2.15.11: soft things, a folded hose: no lines at all)
  if (s.dynamic || s.glass || !s.occluder || s.cuts.length || /^steel/.test(s.mat) || /^arch:((b\d|pit16):(stair|guard|grating)|f7:grating)/.test(s.tag) || s.tag.startsWith('arch:path:rail')) return null;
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

function addSolid(B: Grow, s: Solid, world: boolean, lines = true, faces = s.faces, lit = s) {
  if (s.dynamic && s.glass) { addSolid(B.panes ??= new Grow(), { ...s, dynamic: false }, world, lines, faces, lit); return; }
  if (s.text) {
    const W = (B.words ??= new Grow()), k = [...Array(6).keys()].find(q => (faces >> q) & 1); if (k === undefined) return; const n: V3 = [0, 0, 0]; n[k >> 1] = k & 1 ? -1 : 1;
    const t = devTone(dirToWorld(lit, n)), col = CODED ? devColor(s) : trueColor(s.mat), o = world ? s.c : [0, 0, 0];
    for (const q of textQuads(s)) { const ids = q.p.map((l, j) => { const P = world ? dirToWorld(s, l) : l; return W.vert(P[0] + o[0], P[1] + o[1], P[2] + o[2], q.uv[j][0], q.uv[j][1], 0, 0, ((col >> 16) & 255) * t, ((col >> 8) & 255) * t, (col & 255) * t, 0); }); W.tri(ids[0], ids[1], ids[2]); W.tri(ids[0], ids[2], ids[3]); }
    return;
  }
  const cf = s.cuts.length ? Array.from({ length: 6 + s.cuts.length }, (_, k) => solidFace(s.h, s.cuts, k)) : null, own = (mat: string): [number, number] => { const x = CODED || s.glass ? 0 : TEX_OF[mat] ?? 0; return [x, CODED ? devColor(s) : x && !TINTED.has(mat) ? 0xffffff : trueColor(mat)]; }, whole = own(s.mat);   // (a textured piece carries its tone alone)
  const ids: number[] = [];
  for (let k = 0; k < 6 + s.cuts.length; k++) {
    if (!((faces >> k) & 1)) continue;
    const poly = meshFacePoly(s, k, cf); if (!poly) continue;
    let n: V3, at: (l: V3) => [number, number], W: number, H: number;
    if (k < 6) {
      const ax = k >> 1, [ua, va] = FACE_UV[ax]; n = [0, 0, 0]; n[ax] = k & 1 ? -1 : 1; W = 2 * s.h[ua]; H = 2 * s.h[va];
      at = l => [l[ua] + s.h[ua], l[va] + s.h[va]];
    } else {
      const f = cf![k]!; n = f.n; W = f.u1 - f.u0; H = f.v1 - f.v0;
      at = l => [l[0] * f.u[0] + l[1] * f.u[1] + l[2] * f.u[2] - f.u0, l[0] * f.v[0] + l[1] * f.v[1] + l[2] * f.v[2] - f.v0];
    }
    const wn = dirToWorld(lit, n), [tex, col] = s.paint ? own(faceMat(s, wn)) : whole, t = devTone(wn), r = ((col >> 16) & 255) * t, g = ((col >> 8) & 255) * t, b = (col & 255) * t;
    // the edges drawn: the face's outline where the polygon runs along its frame
    const uv = poly.map(at), e = 1e-3; let m = 0;
    // (v2.20.12: a piece of something round (a fan's scroll, an elbow): its true normal at each corner, as the game shades it: the tone runs over the joints, and no line where the surface only bends on)
    const sn = s.smooth ? dirToWorld(s, n) : null, round = sn && poly.map(l => { const w = dirToWorld(s, l); return s.smooth!([w[0] + s.c[0], w[1] + s.c[1], w[2] + s.c[2]], sn); });
    const mid = round && [0, 1, 2].map(j => poly.reduce((t, l) => t + l[j], 0) / poly.length) as V3 | null;
    if (lines && s.seams !== 63) for (let i = 0; i < uv.length; i++) {
      const p = uv[i], q = uv[(i + 1) % uv.length];
      if (round && mid) {
        const j = (i + 1) % poly.length, u = round[i], v = round[j], o = dirToWorld(s, [0, 1, 2].map(x => (poly[i][x] + poly[j][x]) / 2 - mid[x]) as V3), l = Math.hypot(...o) || 1;
        if (u && v) { const q = [u, v].map(w => (w[0] * o[0] + w[1] * o[1] + w[2] * o[2]) / l); if (q.every(k => k > 0.01) || q.every(k => k < -0.01)) continue; }   // (v2.22.2: the hollow side of a curved wall too)
        // (on its flat cheeks: only the edge against the curved face is one; the others are joints)
        if (!u && !v) {
          const w0 = dirToWorld(s, poly[i]), w1 = dirToWorld(s, poly[j]), g = [0, 1, 2].map(x => w1[x] - w0[x]) as V3, m2 = g[0] * g[0] + g[1] * g[1] + g[2] * g[2] || 1, k1 = (o[0] * g[0] + o[1] * g[1] + o[2] * g[2]) / m2, a = o.map((x, y) => x - g[y] * k1) as V3, l1 = Math.hypot(...a) || 1, away = a.map(x => x / l1) as V3;
          if (![w0, w1].some(w => s.smooth!([w[0] + s.c[0], w[1] + s.c[1], w[2] + s.c[2]], away))) continue;
        }
      }
      if (s.seams) {   // v2.12.7: along a joint inside one plate (a curve's strips) no line
        const a = poly[i], c = poly[(i + 1) % poly.length]; let seam = false;
        for (let j = 0; j < 6; j++) if ((s.seams >> j) & 1 && j !== k) { const v = (j & 1 ? -1 : 1) * s.h[j >> 1]; if (Math.abs(a[j >> 1] - v) < 1e-6 && Math.abs(c[j >> 1] - v) < 1e-6) seam = true; }
        if (seam) continue;
      }
      if (p[0] < e && q[0] < e) m |= 1; if (p[0] > W - e && q[0] > W - e) m |= 2; if (p[1] < e && q[1] < e) m |= 4; if (p[1] > H - e && q[1] > H - e) m |= 8;
    }
    ids.length = 0;
    for (let i = 0; i < poly.length; i++) {
      const l = poly[i], P = world ? dirToWorld(s, l) : l, o = world ? s.c : [0, 0, 0];
      const f = round?.[i] && lit === s ? devTone(round[i]!) / t : 1;
      ids.push(B.vert(P[0] + o[0], P[1] + o[1], P[2] + o[2], uv[i][0], uv[i][1], W, H, Math.min(255, r * f), Math.min(255, g * f), Math.min(255, b * f), m + 16 * tex));
    }
    for (let i = 1; i + 1 < poly.length; i++) B.tri(ids[0], ids[i], ids[i + 1]);
  }
}

function devMaterial(glass: boolean): THREE.Material {
  const m = new THREE.MeshBasicNodeMaterial({ name: glass ? 'dev:glass' : 'dev' });
  const c = attribute('aCol', 'vec4'), F = attribute('aFace', 'vec4'), all = floor(c.w.mul(255).add(0.5)), bits = mod(all, 16), layer = floor(all.div(16));
  const bit = (i: number) => mod(floor(bits.div(2 ** i)), 2);
  const wu = fwidth(F.x).max(1e-6), wv = fwidth(F.y).max(1e-6), far = float(1e6);
  // each edge's distance in pixels, the nearest drawn one a thin dark line; faces only a few pixels wide have none (no black blobs far off)
  const d = min(min(mix(far, F.x.div(wu), bit(0)), mix(far, F.z.sub(F.x).div(wu), bit(1))), min(mix(far, F.y.div(wv), bit(2)), mix(far, F.w.sub(F.y).div(wv), bit(3))));
  const show = clamp(min(F.z.div(wu), F.w.div(wv)).sub(3).div(6), 0, 1);
  const line = sub(1, smoothstep(0.5, 1.3, d)).mul(show).mul(0.6);
  // v2.15.2: the material's texture, on the world's axes: a wall's across and up, a floor's in plan (the face's own plane, from the surface's slope on the screen)
  const P = positionWorld, N = abs(cross(dFdx(P), dFdy(P))), side = N.x.greaterThan(N.z), flat = N.y.greaterThan(N.x.max(N.z)), straight = select(flat, P.xz, select(side, P.zy, P.xy));
  // (v2.15.5: a wall at 45 deg: neither side is the nearer one, the pixels fell to one or the other by chance: laid along the wall itself, at its true size)
  const M = cross(dFdx(P), dFdy(P)), lo = N.x.min(N.z), slant = flat.not().and(lo.greaterThan(N.x.max(N.z).mul(0.8)));
  const q = select(slant, vec2(select(M.x.mul(M.z).greaterThan(0), P.x.sub(P.z), P.x.add(P.z)).mul(Math.SQRT1_2), P.y), straight);
  const size = uniformArray(LAYERS.map(l => new THREE.Vector2(1 / l.w, 1 / l.h)), 'vec2'), i = int(layer.sub(1).max(0));
  const tx = texture(pageTexture(), vec2(q).mul(vec2(size.element(i) as never))).depth(i).rgb;
  m.colorNode = pow(c.xyz, vec3(2.2, 2.2, 2.2)).mul(select(layer.greaterThan(0.5), tx, vec3(1, 1, 1))).mul(sub(1, line));
  if (glass) { m.transparent = true; m.opacity = 0.35; m.depthWrite = false; }
  return m;
}

/** the painted words: the sheet's distance to a letter's edge, half a pixel either way: sharp from anywhere */
function wordsMaterial(): THREE.Material {
  const m = new THREE.MeshBasicNodeMaterial({ name: 'dev:words' }), d = texture(letterSheet(), attribute('aFace', 'vec4').xy).r, w = fwidth(d).mul(0.7).max(1e-4);
  m.colorNode = pow(attribute('aCol', 'vec4').xyz, vec3(2.2, 2.2, 2.2)); m.opacityNode = smoothstep(float(0.5).sub(w), float(0.5).add(w), d); m.transparent = true; m.depthWrite = false; m.side = THREE.DoubleSide;
  return m;
}
const BLOCK = 96;   // ft: one mesh per layer and block of the site (off-screen blocks are skipped whole)
export function buildDevMeshes(world: World): Built {
  const group = new THREE.Group(); group.name = world.name + ' (dev view)';
  const solid = devMaterial(false), glass = devMaterial(true), inked = wordsMaterial(),
    meshOf = (B: Grow, mat: THREE.Material) => { const t = B.words && new THREE.Mesh(B.words.geo(), inked); if (t) { t.renderOrder = 5; t.name = 'dev:words'; tris += B.words!.ni / 3; } if (!B.ni && t) return t; const g = B.panes && new THREE.Mesh(B.panes.geo(), glass); if (g) { g.renderOrder = 10; g.name = 'dev:panes'; tris += B.panes!.ni / 3; } const m = new THREE.Mesh(B.geo(), mat); if (t) m.add(t); if (g) m.add(g); return m; },
    by = new Map<string, Grow>(), dynamic = new Map<number, THREE.Mesh>(), moving = new Map<number, Grow>();
  let tris = 0; const lamps = new Map<string, THREE.Mesh[]>(), circuit = circuitsOf(world);
  // v2.19.10: a machine's wheel, a gauge's pointer: one mesh each, about its own point (plant_view.ts turns it)
  const about = new Map<number, { key: number; at: V3 }>(); for (const r of [...world.rotors, ...world.needles]) for (const s of r.parts) about.set(s.id, { key: r.parts[0].id, at: r.at });
  for (const l of world.lifts) for (const g of liftGroups(world, l).values()) for (const s of g.parts) about.set(s.id, { key: g.parts[0].id, at: g.at });
  for (const s of world.solids) if (isCover(s)) about.set(s.id, { key: s.id, at: [...s.c] as V3 });
  const boxes = new Map<number, Box>(); for (const s of world.solids) { const b = s.text ? null : plainBox(s); if (b) boxes.set(s.id, b); }   // (v2.20.6: painted words have no edges of their own)
  // (v2.13.5: a slab's cut pieces, seams on all four sides, count as neighbours: no line where a box meets one)
  const joined = world.solids.filter(s => s.seams === 15 && s.tag.startsWith('arch:') && !boxes.has(s.id)).map(s => solidAABB(s) as Box);
  const grid = boxGrid([...boxes.values(), ...joined]), edges = new Map<string, number[]>();
  for (const s of world.solids) {
    const own = about.get(s.id);
    if (own) {
      let B = moving.get(own.key); if (!B) moving.set(own.key, (B = new Grow()));
      addSolid(B, { ...s, c: [s.c[0] - own.at[0], s.c[1] - own.at[1], s.c[2] - own.at[2]] }, true, s.cuts.length <= 4, s.faces, s); continue;
    }
    if (s.dynamic) {   // (v2.15.1: what moves together is one mesh, in the frame of its first piece)
      const L = world.solids[s.lead ?? s.id], inL = (v: V3): V3 => L.basis.map(x => x[0] * v[0] + x[1] * v[1] + x[2] * v[2]) as V3;
      let B = moving.get(L.id); if (!B) moving.set(L.id, (B = new Grow()));
      addSolid(B, { ...s, c: inL([s.c[0] - L.c[0], s.c[1] - L.c[1], s.c[2] - L.c[2]]), basis: s.basis.map(inL) as Solid['basis'] }, true, s.cuts.length <= 4, s.faces, s); continue;
    }
    const det = Math.max(s.h[0], s.h[1], s.h[2]) * 2 < DETAIL, b = det ? BLOCK / 2 : BLOCK;
    const bx = boxes.get(s.id);
    // (v2.14.2: the faces inside the concrete by themselves: drawn only while it is hidden)
    // (v2.18.0: so those under the framing or the ground)
    for (const [faces, inn] of [[s.faces & ~s.inner & ~s.base, ''], [s.faces & s.inner, 'i'], [s.faces & s.base, 'b']] as [number, string][]) {
      if (!faces) continue;
      const key = `${ownOf(s.tag).replace('|', '>')}|${s.glass ? 'g' : ''}|${det ? 'd' : ''}|${Math.floor(s.c[0] / b)},${Math.floor(s.c[1] / b)},${Math.floor(s.c[2] / b)}|${inn}|${inn ? '' : circuit(s)}`;
      // (v2.15.10: under a coat of sprayed fireproofing the steel is drawn only while the architecture is hidden; a member that runs on past the coat's end, always.  Faces in the concrete have no coat:
      // with the concrete hidden they show as steel)
      const mine = s.spray && !inn && s.spray.top === undefined && s.spray.foot === undefined ? key + '|c' : key + '|';
      let B = by.get(mine); if (!B) by.set(mine, (B = new Grow()));
      addSolid(B, s, true, !bx && s.cuts.length <= 8, faces);
      if (s.spray && !inn) { const kc = key.replace(/^[^|]*/, 'architectural>') + '|'; let C = by.get(kc); if (!C) by.set(kc, (C = new Grow())); addSolid(C, coatOf(s), true, false, faces); }
    }
    if (bx) { const k = `${ownOf(s.tag).replace('|', '>')}|${Math.floor(s.c[0] / BLOCK)},${Math.floor(s.c[1] / BLOCK)},${Math.floor(s.c[2] / BLOCK)}`; let E = edges.get(k); if (!E) edges.set(k, (E = [])); boxEdges(bx, grid, E); }
  }
  for (const [id, B] of moving) {
    const s = world.solids[id], m = meshOf(B, s.glass ? glass : solid); const own = about.get(id); if (own) m.position.set(...own.at); else placeMesh(m, s); m.name = 'dyn' + id; m.userData.layer = layerOf(s.tag); m.userData.own = ownOf(s.tag); dynamic.set(id, m); group.add(m); tris += B.ni / 3;
  }
  for (const [key, B] of by) {
    if (!B.ni && !B.words) continue;
    const [place, g, d, , inn, lamp, coat] = key.split('|'), layer = place.split('>')[0], m = meshOf(B, g ? glass : solid);
    m.name = 'dev:' + layer; m.userData.layer = layer; m.userData.own = place.replace('>', '|'); m.userData.detail = d === 'd'; m.userData.inner = inn; m.userData.coated = coat === 'c'; m.updateMatrix(); m.matrixAutoUpdate = false; if (!g) m.onAfterRender = freed; if (g) m.renderOrder = 10; if (lamp) { m.name += ':' + lamp; let L = lamps.get(lamp); if (!L) lamps.set(lamp, (L = [])); L.push(m); }
    group.add(m); tris += B.ni / 3;
  }
  const lm = new THREE.LineBasicNodeMaterial({ name: 'dev:edges', color: 0x4a4a46 });
  lm.positionNode = mix(positionLocal, cameraPosition, 0.0004);   // a hair toward the eye, so a line is never lost in its own face (the surfaces pushed back instead let the hidden sides between pieces show)
  for (const [key, E] of edges) {
    if (!E.length) continue;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(E, 3)); g.computeBoundingSphere();
    const l = new THREE.LineSegments(g, lm); l.name = 'dev:edges'; l.userData.layer = key.split('|')[0].split('>')[0]; l.userData.own = key.split('|')[0].replace('>', '|'); group.add(l);
  }
  return { group, dynamic, lamps, drawCalls: group.children.length, tris };
}
