// Solids -> GPU geometry.  Static solids are merged into one mesh per material (few draw calls); dynamic solids get a mesh each,
// moved with their solid.  Every face carries: uv (texture, in feet / material scale, continuous across neighbouring solids),
// uv1 (its chart in the lightmap atlas), and its tangent frame (aT, aB) for the normal map.
import * as THREE from 'three/webgpu';
import type { World, Solid } from '../world/world';
import { FACE_UV, NO_FACE, type LightScene } from '../light/prepare';
import type { MaterialLib } from './materials';
import type { V3 } from '../core/math';
import { dirToWorld } from '../world/world';
import { meshFacePoly } from './face_poly';
import { layerOf } from '../world/layers';

/** f: the face's own coordinates (ft along its tangent and bitangent from its corner, and its width and height) and m: which of its four
 *  edges are arrises (the neighbouring face of the same solid is drawn: bit 0 u = 0, 1 u = W, 2 v = 0, 3 v = H) - for the shader's
 *  rounded edges (v2.0.24); an edge against a hidden face is a seam between plates of one surface and stays sharp and unlit */
interface Buf { p: number[]; n: number[]; t: number[]; b: number[]; uv: number[]; uv1: number[]; f: number[]; m: number[]; idx: number[] }
const newBuf = (): Buf => ({ p: [], n: [], t: [], b: [], uv: [], uv1: [], f: [], m: [], idx: [] });

export interface Built {
  group: THREE.Group;
  dynamic: Map<number, THREE.Mesh>;
  lenses: Map<number, { mesh: THREE.Mesh; state: { value: number } }>;
  drawCalls: number; tris: number;
}

function addFace(B: Buf, s: Solid, k: number, ls: LightScene, scale: number, world: boolean) {
  const fb = ls.faceBase[s.id], ch = fb >= 0 ? ls.charts[fb + k] : null;
  const hasChart = !!ch && ch.texBase !== NO_FACE;
  let poly: V3[], nL: V3, tL: V3, bL: V3, uvOf: (l: V3) => [number, number];
  const cf = s.cuts.length ? ls.cutFaces.get(s.id)![k] : null;
  const pl = meshFacePoly(s, k, s.cuts.length ? ls.cutFaces.get(s.id)! : null);
  if (!pl) return;
  poly = pl;
  if (k < 6) {
    const ax = k >> 1, sg = k & 1 ? -1 : 1, [ua, va] = FACE_UV[ax];
    const e = (i: number, v: number): V3 => { const r: V3 = [0, 0, 0]; r[i] = v; return r; };
    nL = e(ax, sg); tL = e(ua, 1); bL = e(va, 1);
    uvOf = l => [(l[ua] + s.h[ua]) / (2 * s.h[ua]), (l[va] + s.h[va]) / (2 * s.h[va])];
  } else {
    if (!cf) return;
    nL = cf.n; tL = cf.u; bL = cf.v;
    uvOf = l => [((l[0] * cf.u[0] + l[1] * cf.u[1] + l[2] * cf.u[2]) - cf.u0) / Math.max(cf.u1 - cf.u0, 1e-9), ((l[0] * cf.v[0] + l[1] * cf.v[1] + l[2] * cf.v[2]) - cf.v0) / Math.max(cf.v1 - cf.v0, 1e-9)];
  }
  const nW = world ? dirToWorld(s, nL) : nL, tW = world ? dirToWorld(s, tL) : tL, bW = world ? dirToWorld(s, bL) : bL;
  // the face's size along its axes and its arrises
  let W: number, Hh: number, mask = 0;
  const cfs = s.cuts.length ? ls.cutFaces.get(s.id)! : null;
  const drawn = (j: number) => ((s.faces >> j) & 1) === 1 && (!cfs || !!cfs[j]);
  if (k < 6) {
    const ax = k >> 1, [ua, va] = FACE_UV[ax]; void ax;
    W = 2 * s.h[ua]; Hh = 2 * s.h[va];
    if (drawn(ua * 2 + 1)) mask |= 1; if (drawn(ua * 2)) mask |= 2; if (drawn(va * 2 + 1)) mask |= 4; if (drawn(va * 2)) mask |= 8;
  } else {
    W = cf!.u1 - cf!.u0; Hh = cf!.v1 - cf!.v0;
    // a cut face: an arris on each side of its frame that one of its edges runs along
    const uvs = poly.map(uvOf), e = 1e-4;
    // v2.0.40: only where the face across that edge is drawn: an edge against a hidden face (the joint between two pieces of a plate
    // built in chords, the bow ties' top and bottom plates) is no arris, and rounding it drew a dark line across the plate
    const across = (pa: V3, pb: V3): boolean => {
      for (let j = 0; j < 6 + s.cuts.length; j++) {
        if (j === k) continue;
        let on: (q: V3) => boolean;
        if (j < 6) { const ax = j >> 1, sg = j & 1 ? -1 : 1; on = q => Math.abs(q[ax] - sg * s.h[ax]) < 1e-4; }
        else { const c = s.cuts[j - 6]; on = q => Math.abs(q[0] * c[0] + q[1] * c[1] + q[2] * c[2] - c[3]) < 1e-4; }
        if (on(pa) && on(pb) && drawn(j)) return true;
      }
      return false;
    };
    for (let i = 0; i < uvs.length; i++) {
      const a = uvs[i], b = uvs[(i + 1) % uvs.length], pa = poly[i], pb = poly[(i + 1) % poly.length];
      let m = 0;
      if (Math.abs(a[0]) < e && Math.abs(b[0]) < e) m |= 1; if (Math.abs(a[0] - 1) < e && Math.abs(b[0] - 1) < e) m |= 2;
      if (Math.abs(a[1]) < e && Math.abs(b[1]) < e) m |= 4; if (Math.abs(a[1] - 1) < e && Math.abs(b[1] - 1) < e) m |= 8;
      if (m && across(pa, pb)) mask |= m;
    }
  }
  let tWorld = dirToWorld(s, tL), bWorld = dirToWorld(s, bL);
  // v2.1.5: a face square to the world's axes takes the world's texture frame (horizontal: u east, v north; upright: v up; v2.1.12: any
  // upright face v up, u along it), whatever
  // its solid's own axes: pieces of one surface built as boxes and as turned or cut prisms then carry one texture, without seams
  if (world) {
    const nn = dirToWorld(s, nL), ay = Math.abs(nn[1]);
    const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    let bb: V3 | null = null;
    if (ay > 0.9999) bb = [0, 0, -Math.sign(nn[1])];
    else if (ay < 1e-4) bb = [0, 1, 0];   // v2.1.12: every upright face, square to the axes or not (block coursing level on angled walls)
    if (bb) {
      const sq = Math.abs(nn[0]) > 0.9999 || Math.abs(nn[1]) > 0.9999 || Math.abs(nn[2]) > 0.9999;
      const nh: V3 = sq ? [Math.round(nn[0]), Math.round(nn[1]), Math.round(nn[2])] : (() => { const l = Math.hypot(nn[0], nn[2]); return [nn[0] / l, 0, nn[2] / l] as V3; })();
      const tt = cross(bb, nh);
      tWorld = tt; bWorld = bb;
      tW[0] = tt[0]; tW[1] = tt[1]; tW[2] = tt[2]; bW[0] = bb[0]; bW[1] = bb[1]; bW[2] = bb[2];
    }
  }
  const base = B.p.length / 3;
  for (const l of poly) {
    const wp = dirToWorld(s, l); const P: V3 = [wp[0] + s.c[0], wp[1] + s.c[1], wp[2] + s.c[2]];
    const out = world ? P : l;
    B.p.push(out[0], out[1], out[2]); B.n.push(...nW); B.t.push(...tW); B.b.push(...bW);
    // texture coords: world position projected on the face's axes, so neighbouring solids' textures run on
    B.uv.push((P[0] * tWorld[0] + P[1] * tWorld[1] + P[2] * tWorld[2]) / scale, (P[0] * bWorld[0] + P[1] * bWorld[1] + P[2] * bWorld[2]) / scale);
    const [fa, fb2] = uvOf(l);
    if (hasChart && ch!.grp !== undefined) {   // v2.1.15: a plane group's member: the group's chart, by world position
      const G = ls.charts[ch!.grp], Pl = G.plane!, [UA, VA] = FACE_UV[Pl.A];
      B.uv1.push((G.ax + ((P[UA] - Pl.u0) / (Pl.u1 - Pl.u0)) * G.w) / ls.atlas.w, (G.ay + ((P[VA] - Pl.v0) / (Pl.v1 - Pl.v0)) * G.h) / ls.atlas.h);
    } else if (hasChart) B.uv1.push((ch!.ax + fa * ch!.w) / ls.atlas.w, (ch!.ay + fb2 * ch!.h) / ls.atlas.h);
    else B.uv1.push(0, 0);
    B.f.push(fa * W, fb2 * Hh, W, Hh); B.m.push(mask);
  }
  // the polygon is counter-clockwise seen from outside: a fan
  for (let i = 1; i + 1 < poly.length; i++) B.idx.push(base, base + i, base + i + 1);
}

function toGeo(B: Buf): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3));
  g.setAttribute('aT', new THREE.Float32BufferAttribute(B.t, 3));
  g.setAttribute('aB', new THREE.Float32BufferAttribute(B.b, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(B.uv, 2));
  g.setAttribute('uv1', new THREE.Float32BufferAttribute(B.uv1, 2));
  if (B.f.length) { g.setAttribute('aFace', new THREE.Float32BufferAttribute(B.f, 4)); g.setAttribute('aMask', new THREE.Float32BufferAttribute(B.m, 1)); }
  g.setIndex(B.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(B.idx, 1) : new THREE.Uint16BufferAttribute(B.idx, 1));
  g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}

/** the size of the site's blocks (ft) and of the plates counted as detail (largest dimension, ft) */
export const CHUNK = 48, DETAIL = 1.5;

export function buildMeshes(world: World, ls: LightScene, lib: MaterialLib): Built {
  const group = new THREE.Group(); group.name = world.name;
  const byMat = new Map<string, Buf>(); const dynamic = new Map<number, THREE.Mesh>(); const lenses = new Map<number, { mesh: THREE.Mesh; state: { value: number } }>();
  let tris = 0;
  for (const s of world.solids) {
    const scale = lib.defs.get(s.mat)?.scale ?? 4;
    if (s.dynamic) {
      const B = newBuf();
      for (let k = 0; k < 6; k++) if ((s.faces >> k) & 1) addFace(B, s, k, ls, scale, false);
      const m = new THREE.Mesh(toGeo(B), lib.surface(s.mat)); placeMesh(m, s); m.name = 'dyn' + s.id; m.userData.layer = layerOf(s.tag);
      dynamic.set(s.id, m); group.add(m); tris += B.idx.length / 3; continue;
    }
    // one mesh per layer, material, block of the site (CHUNK ft each way: what is off-screen, or outside a shadow cascade, is
    // skipped whole) and size class: plates under DETAIL ft every way are drawn only within the detail distance (v2.0.26)
    const det = Math.max(s.h[0], s.h[1], s.h[2]) * 2 < DETAIL;
    const key = `${layerOf(s.tag)}|${s.mat}|${Math.floor(s.c[0] / CHUNK)},${Math.floor(s.c[1] / CHUNK)},${Math.floor(s.c[2] / CHUNK)}|${det ? 'd' : ''}`;
    let B = byMat.get(key); if (!B) byMat.set(key, (B = newBuf()));
    for (let k = 0; k < 6; k++) if ((s.faces >> k) & 1) addFace(B, s, k, ls, scale, true);
    for (let j = 0; j < s.cuts.length; j++) if ((s.faces >> (6 + j)) & 1) addFace(B, s, 6 + j, ls, scale, true);
  }
  for (const [key, B] of byMat) {
    const [layer, mat, , det] = key.split('|');
    const m = new THREE.Mesh(toGeo(B), lib.surface(mat)); m.name = 'static:' + mat; m.userData.layer = layer; m.userData.detail = det === 'd';
    if (lib.defs.get(mat)?.glass) m.renderOrder = 10;
    group.add(m); tris += B.idx.length / 3;
  }
  // lamp lenses, laid 1/4" proud of the face they cover
  for (const e of world.emitters) {
    const L = e.lumens / (Math.PI * e.area);
    const { mat, state } = lib.emissive([L * e.color[0], L * e.color[1], L * e.color[2]]);
    state.value = e.on ? 1 : 0;
    const B = newBuf(), base = 0;
    const corners: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    let uvH: number[] | null = null;
    if (e.host >= 0) {
      const s = world.solids[e.host], fb = ls.faceBase[s.id];
      for (let k = 0; k < 6 && fb >= 0; k++) {
        const ax = k >> 1, nl: V3 = [0, 0, 0]; nl[ax] = k & 1 ? -1 : 1; const nw = dirToWorld(s, nl);
        if (nw[0] * e.n[0] + nw[1] * e.n[1] + nw[2] * e.n[2] > 0.99) {
          const ch = ls.charts[fb + k];
          if (ch.texBase !== NO_FACE) uvH = [(ch.ax + ch.w / 2) / ls.atlas.w, (ch.ay + ch.h / 2) / ls.atlas.h];
        }
      }
    }
    for (const [cu, cv] of corners) {
      const P = [e.c[0] + e.u[0] * cu + e.v[0] * cv + e.n[0] * 0.003, e.c[1] + e.u[1] * cu + e.v[1] * cv + e.n[1] * 0.003, e.c[2] + e.u[2] * cu + e.v[2] * cv + e.n[2] * 0.003];
      B.p.push(...P); B.n.push(...e.n); B.t.push(0, 0, 0); B.b.push(0, 0, 0); B.uv.push(0, 0); B.uv1.push(...(uvH ?? [0, 0]));
    }
    const cr = [e.u[1] * e.v[2] - e.u[2] * e.v[1], e.u[2] * e.v[0] - e.u[0] * e.v[2], e.u[0] * e.v[1] - e.u[1] * e.v[0]];
    const ccw = cr[0] * e.n[0] + cr[1] * e.n[1] + cr[2] * e.n[2] > 0;
    if (ccw) B.idx.push(base, base + 1, base + 2, base, base + 2, base + 3); else B.idx.push(base, base + 2, base + 1, base, base + 3, base + 2);
    const mesh = new THREE.Mesh(toGeo(B), mat); mesh.name = 'lens' + e.id; group.add(mesh);
    lenses.set(e.id, { mesh, state });
  }
  return { group, dynamic, lenses, drawCalls: group.children.length, tris };
}

/** put a moving solid's mesh where its solid is (position + full orientation) */
export function placeMesh(m: THREE.Object3D, s: Solid): void {
  const B = s.basis, M = new THREE.Matrix4().makeBasis(new THREE.Vector3(...B[0]), new THREE.Vector3(...B[1]), new THREE.Vector3(...B[2]));
  m.position.set(...s.c); m.quaternion.setFromRotationMatrix(M);
}
