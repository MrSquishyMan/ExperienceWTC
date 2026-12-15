// The light tracer, on the graphics card (WebGPU compute).  Mirrors src/light/kernel_cpu.ts line for line.
// Light comes only from emitters (fixtures' luminous faces), the sun and the sky; nothing else adds light.
//   trace:    per texel, one direct sample (resampled importance sampling over the emitters that can reach its cell, one shadow ray),
//             one sun sample (shadow ray through a jittered disk), one bounce ray (cosine weighted; the hit texel's last irradiance
//             times its albedo: bounce converges over the frames, as many bounces as the frames have run).
//   resolve:  running mean -> irradiance; invalid texels (inside a solid) take their valid neighbours'; charts' gutters are filled.
//   validate: marks texels whose centre lies inside another solid.
/** v2.2.11: ordered = the sweep's steps read their texels from an order list (binding 11); else each step's dispatch covers every
 *  texel and the others return at once (adapters with only 8 storage buffers per stage) */
export const kernelWGSL = (ordered: boolean) => /* wgsl */ `
struct Uni {
  a: vec4u,   // frame, offset, count, texCount
  b: vec4u,   // chartTexCount, nodeOff, primOff(words), solidOff
  c: vec4u,   // faceOff, matOff, emOff, cellOff(words)
  d: vec4u,   // listOff(words), skyOff, dynCount, stateOff(words in dyn)
  e: vec4u,   // gridDim.xyz, flags (1 sun, 2 sky, 4 bounce, 8 the direct sun left out of the drawn lightmap: the renderer draws it)
  f: vec4u,   // probeDim.xyz, probeAtlasY
  g: vec4u,   // atlasW, atlasH, skyW, skyH
  h: vec4f,   // gridMin.xyz, gridCell
  i: vec4f,   // probeMin.xyz, probeSpacing
  j: vec4f,   // sunDir.xyz, sunCosHalf
  k: vec4f,   // sunE.rgb, cap
  l: vec4f,   // eps, cutOff (u32 bits), the sweep's step (u32 bits; 255 every texel), 0
};
@group(0) @binding(0) var<uniform> U: Uni;
@group(0) @binding(1) var<storage, read> scene: array<vec4u>;
@group(0) @binding(2) var<storage, read> dyn: array<vec4f>;
@group(0) @binding(3) var<storage, read_write> texFace: array<u32>;
@group(0) @binding(4) var<storage, read_write> acc: array<vec4f>;
@group(0) @binding(5) var<storage, read_write> dacc: array<vec4f>;
@group(0) @binding(6) var<storage, read_write> irr: array<vec4f>;
@group(0) @binding(7) var outL: texture_storage_2d<rgba16float, write>;
@group(0) @binding(8) var outD: texture_storage_2d<rgba8unorm, write>;
@group(0) @binding(9) var<storage, read_write> iacc: array<vec4f>;
// v2.1.16: per chart texel, how many texels its surface reaches unobstructed toward each side (+u, -u, +v, -v; 3 bits each, 0 .. 4):
// the filter never takes light from beyond a wall standing on the surface (no light through walls)
@group(0) @binding(10) var<storage, read_write> texNb: array<u32>;
${ordered ? '@group(0) @binding(11) var<storage, read> order: array<u32>;\nconst ORDERED = true;' : 'const ORDERED = false;'}
/** the texel this thread works on: in a step (ordered) the step's list, else the texel range itself */
fn texAt(li: u32) -> u32 {
  ${ordered ? 'if (stepOf() < 16u) { return order[U.a.y + li]; }' : ''}
  return (U.a.y + li) % U.a.w;
}

const PI = 3.14159265358979;
const INF = 1e30;
const NOF = 0xffffffffu;

var<private> rs: u32;
fn rnd() -> f32 {
  rs = rs * 747796405u + 2891336453u;
  var w = ((rs >> ((rs >> 28u) + 4u)) ^ rs) * 277803737u;
  w = (w >> 22u) ^ w;
  return f32(w >> 8u) * (1.0 / 16777216.0);
}
fn hash(x: u32) -> u32 { var v = x; v ^= v >> 16u; v *= 0x7feb352du; v ^= v >> 15u; v *= 0x846ca68bu; v ^= v >> 16u; return v; }

fn sw(i: u32) -> u32 { return scene[i >> 2u][i & 3u]; }
fn sf(i: u32) -> vec4f { return bitcast<vec4f>(scene[i]); }
fn lumi(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }

// a solid: centre, half extents, its local axes in world (orthonormal), material, flags, first face record.  5 vec4 per solid.
// ncut / cut0: the solid's trimming planes (src/world/cutgeom.ts), 3 vec4 each from cutOff: [n, d], [u, u0], [u1, v0, v1, -]
struct S { c: vec3f, h: vec3f, ax: vec3f, ay: vec3f, az: vec3f, mat: u32, flags: u32, face0: u32, ncut: u32, cut0: u32 };
fn solid(i: u32) -> S {
  let o = U.b.w + i * 5u; let a = scene[o]; let b = scene[o + 1u]; let x = scene[o + 2u]; let y = scene[o + 3u]; let z = scene[o + 4u];
  return S(bitcast<vec3f>(a.xyz), bitcast<vec3f>(b.xyz), bitcast<vec3f>(x.xyz), bitcast<vec3f>(y.xyz), bitcast<vec3f>(z.xyz), a.w, b.w, x.w, y.w, z.w);
}
fn dsolid(i: u32) -> S {
  let o = i * 5u; let a = dyn[o]; let b = dyn[o + 1u]; let x = dyn[o + 2u];
  return S(a.xyz, b.xyz, x.xyz, dyn[o + 3u].xyz, dyn[o + 4u].xyz, bitcast<u32>(a.w), bitcast<u32>(b.w), bitcast<u32>(x.w), 0u, 0u);
}
fn cutRec(s: S, j: u32, r: u32) -> vec4f { return sf(bitcast<u32>(U.l.y) + (s.cut0 + j) * 3u + r); }
fn toL(s: S, v: vec3f) -> vec3f { return vec3f(dot(v, s.ax), dot(v, s.ay), dot(v, s.az)); }
fn toW(s: S, v: vec3f) -> vec3f { return s.ax * v.x + s.ay * v.y + s.az * v.z; }
fn axv(k: u32) -> vec3f { var v = vec3f(0.0); let sg = select(1.0, -1.0, (k & 1u) == 1u); v[k >> 1u] = sg; return v; }
fn uAx(ax: u32) -> u32 { return select(0u, 2u, ax == 0u); }
fn vAx(ax: u32) -> u32 { return select(1u, 2u, ax == 1u); }

struct BH { t: f32, face: u32 };
fn boxHit(s: S, o: vec3f, d: vec3f, tmax: f32) -> BH {
  let lo = toL(s, o - s.c);
  let ld0 = toL(s, d);
  let ld = select(ld0, vec3f(1e-9), abs(ld0) < vec3f(1e-9));
  let inv = 1.0 / ld;
  let t1 = (-s.h - lo) * inv; let t2 = (s.h - lo) * inv;
  let tn3 = min(t1, t2); let tf3 = max(t1, t2);
  var tn = max(max(tn3.x, tn3.y), tn3.z); var tf = min(min(tf3.x, tf3.y), tf3.z);
  var ax = 2u; if (tn == tn3.x) { ax = 0u; } else if (tn == tn3.y) { ax = 1u; }
  var face = ax * 2u + select(1u, 0u, ld[ax] < 0.0);
  for (var j = 0u; j < s.ncut; j++) {
    let P = cutRec(s, j, 0u);
    let den = dot(P.xyz, ld0); let num = P.w - dot(P.xyz, lo);
    if (abs(den) < 1e-12) { if (num < 0.0) { return BH(INF, 0u); } continue; }
    let t = num / den;
    if (den < 0.0) { if (t > tn) { tn = t; face = 6u + j; } } else { tf = min(tf, t); }
  }
  if (tn > tf || tn < U.l.x * 0.25 || tn > tmax) { return BH(INF, 0u); }
  return BH(tn, face);
}

struct Hit { t: f32, id: u32, face: u32, dynh: bool };
fn closest(o: vec3f, d: vec3f, tmax: f32) -> Hit {
  var best = Hit(tmax, NOF, 0u, false);
  let dd = select(d, vec3f(1e-9), abs(d) < vec3f(1e-9));
  let inv = 1.0 / dd;
  var st: array<u32, 40>; var sp = 1u; st[0] = 0u;
  loop {
    if (sp == 0u) { break; }
    sp -= 1u; let ni = st[sp];
    let A = scene[U.b.y + ni * 2u]; let B = scene[U.b.y + ni * 2u + 1u];
    let mn = bitcast<vec3f>(A.xyz); let mx = bitcast<vec3f>(B.xyz);
    let t1 = (mn - o) * inv; let t2 = (mx - o) * inv;
    let tn = max(max(min(t1.x, t2.x), min(t1.y, t2.y)), min(t1.z, t2.z));
    let tf = min(min(max(t1.x, t2.x), max(t1.y, t2.y)), max(t1.z, t2.z));
    if (tn > tf || tf < 0.0 || tn > best.t) { continue; }
    if (B.w > 0u) {
      for (var k = 0u; k < B.w; k++) {
        let si = sw(U.b.z + A.w + k); let s = solid(si);
        if ((s.flags & 3u) == 0u) { continue; }   // (v2.1.16: a hidden layer's solid: no occluder while hidden)
        let h = boxHit(s, o, d, best.t);
        if (h.t < best.t) { best = Hit(h.t, si, h.face, false); }
      }
    } else if (sp < 38u) {
      st[sp] = A.w; st[sp + 1u] = A.w + 1u; sp += 2u;
    }
  }
  for (var k = 0u; k < U.d.z; k++) {
    let s = dsolid(k); if ((s.flags & 3u) == 0u) { continue; }
    let h = boxHit(s, o, d, best.t);
    if (h.t < best.t) { best = Hit(h.t, k, h.face, true); }
  }
  return best;
}
fn hitSolid(h: Hit) -> S { if (h.dynh) { return dsolid(h.id); } return solid(h.id); }
fn matAlbedo(m: u32) -> vec3f { return sf(U.c.y + m * 2u).xyz; }
fn matTrans(m: u32) -> vec3f { return sf(U.c.y + m * 2u + 1u).xyz; }

/** transmittance along a segment: 0 if anything opaque is in the way; glass tints. */
fn shadow(o0: vec3f, d: vec3f, tmax0: f32) -> vec3f {
  var o = o0; var tmax = tmax0; var T = vec3f(1.0);
  for (var i = 0; i < 6; i++) {
    let h = closest(o, d, tmax);
    if (h.id == NOF) { return T; }
    let s = hitSolid(h);
    if ((s.flags & 2u) == 0u) { return vec3f(0.0); }
    T *= matTrans(s.mat);
    if (lumi(T) < 1e-4) { return vec3f(0.0); }
    o = o + d * (h.t + U.l.x); tmax -= h.t + U.l.x;
  }
  return vec3f(0.0);
}

struct TX { p: vec3f, n: vec3f, ok: bool, coord: vec2u, cw: u32, ch: u32, iu: u32, iv: u32, chart: bool };
// v2.0.32: bits 28 - 30 of a chart texel's texFace pick where in the texel it is sampled (0 the centre; 1 - 7 the points jx / jy):
// validation moves a texel whose centre lies inside another solid (a narrow face half against a thicker plate) to a point of it that
// is free, so the visible part of the face is lit instead of left black (the dark seams)
fn jx(c: u32) -> f32 { return array<f32, 8>(0.0, -0.35, 0.35, -0.35, 0.35, -0.45, 0.45, 0.0)[c]; }
fn jy(c: u32) -> f32 { return array<f32, 8>(0.0, -0.35, -0.35, 0.35, 0.35, 0.0, 0.0, -0.45)[c]; }
fn texel(t: u32) -> TX { return texelC(t, (texFace[t] >> 28u) & 7u); }
// v2.2.11: a sweep runs coarse to fine in sixteen steps: step k traces the chart texels at (u mod 4, v mod 4) = STEP[k] (the probes at
// step 0), so after the first step every 4 x 4 tile has a traced texel, which the resolve spreads over its tile's untraced texels
// (1' at 3" texels), then 2 x 2, then every texel: the whole lightmap shows at once and sharpens, instead of being written row by row
fn stepXY(k: u32) -> vec2u {
  let X = array<u32, 16>(0u, 2u, 2u, 0u, 1u, 3u, 1u, 3u, 1u, 3u, 1u, 3u, 0u, 2u, 0u, 2u);
  let Y = array<u32, 16>(0u, 2u, 0u, 2u, 1u, 3u, 3u, 1u, 0u, 2u, 2u, 0u, 1u, 3u, 3u, 1u);
  return vec2u(X[k], Y[k]);
}
fn stepOf() -> u32 { return bitcast<u32>(U.l.z); }
/** this texel is traced at the current step */
fn inStep(t: u32) -> bool {
  let k = stepOf(); if (k >= 16u || ORDERED) { return true; }
  if (t >= U.b.x) { return k == 0u; }
  let F = scene[U.c.x + (texFace[t] & 0x0fffffffu)];
  let w = F.y & 0xffffu; let i = t - F.x;
  return all(vec2u((i % w) & 3u, (i / w) & 3u) == stepXY(k));
}
fn texelC(t: u32, jc: u32) -> TX {
  if (t < U.b.x) {
    let tf = texFace[t]; let fid = tf & 0x0fffffffu;
    let F = scene[U.c.x + fid];
    let w = F.y & 0xffffu; let hh = F.y >> 16u;
    let i = t - F.x; let iu = i % w; let iv = i / w;
    var s: S; if ((F.w >> 31u) != 0u) { s = dsolid((F.w >> 4u) & 0x7ffffffu); } else { s = solid(F.w >> 4u); }
    let k = F.w & 15u;
    let co = vec2u((F.z & 0xffffu) + iu, (F.z >> 16u) + iv);
    if (k >= 6u) {   // a cut face: its plane and chart frame
      let P = cutRec(s, k - 6u, 0u); let A = cutRec(s, k - 6u, 1u); let B = cutRec(s, k - 6u, 2u);
      let v = cross(P.xyz, A.xyz);
      let lp = P.xyz * P.w + A.xyz * (A.w + (f32(iu) + 0.5 + jx(jc)) * (B.x - A.w) / f32(w)) + v * (B.y + (f32(iv) + 0.5 + jy(jc)) * (B.z - B.y) / f32(hh));
      return TX(s.c + toW(s, lp), toW(s, P.xyz), (tf >> 31u) == 0u, co, w, hh, iu, iv, true);
    }
    let ax = k >> 1u;
    let ua = uAx(ax); let va = vAx(ax);
    var lp = vec3f(0.0);
    lp[ax] = select(s.h[ax], -s.h[ax], (k & 1u) == 1u);
    lp[ua] = -s.h[ua] + (f32(iu) + 0.5 + jx(jc)) * 2.0 * s.h[ua] / f32(w);
    lp[va] = -s.h[va] + (f32(iv) + 0.5 + jy(jc)) * 2.0 * s.h[va] / f32(hh);
    return TX(s.c + toW(s, lp), toW(s, axv(k)), (tf >> 31u) == 0u, co, w, hh, iu, iv, true);
  }
  let q = t - U.b.x; let pi = q / 6u; let di = q % 6u;
  let dm = U.f.xyz;
  let pp = vec3u(pi % dm.x, (pi / dm.x) % dm.y, pi / (dm.x * dm.y));
  let p = U.i.xyz + vec3f(pp) * U.i.w;
  return TX(p, axv(di), (texFace[t] >> 31u) == 0u, vec2u(q % U.g.x, U.f.w + q / U.g.x), 1u, 1u, 0u, 0u, false);
}

fn hitTexel(h: Hit, o: vec3f, d: vec3f) -> u32 {
  let s = hitSolid(h); if (s.face0 == NOF) { return NOF; }
  let F = scene[U.c.x + s.face0 + h.face]; if (F.x == NOF) { return NOF; }
  if ((F.z >> 31u) != 0u) {   // v2.1.15: a plane group's member: the group's texel under the hit (its box: identity basis)
    let G = scene[U.c.x + (F.z & 0x7fffffffu)]; let g = solid(G.w >> 4u); let gax = (G.w & 15u) >> 1u;
    let gu = uAx(gax); let gv = vAx(gax); let gw = G.y & 0xffffu; let gh = G.y >> 16u;
    let q = o + d * h.t - g.c;
    let iu = u32(clamp(floor((q[gu] + g.h[gu]) / (2.0 * g.h[gu]) * f32(gw)), 0.0, f32(gw - 1u)));
    let iv = u32(clamp(floor((q[gv] + g.h[gv]) / (2.0 * g.h[gv]) * f32(gh)), 0.0, f32(gh - 1u)));
    return G.x + iv * gw + iu;
  }
  let w = F.y & 0xffffu; let hh = F.y >> 16u;
  let lp = toL(s, o + d * h.t - s.c);
  if (h.face >= 6u) {
    let P = cutRec(s, h.face - 6u, 0u); let A = cutRec(s, h.face - 6u, 1u); let B = cutRec(s, h.face - 6u, 2u);
    let cu = u32(clamp(floor((dot(lp, A.xyz) - A.w) / max(B.x - A.w, 1e-6) * f32(w)), 0.0, f32(w - 1u)));
    let cv = u32(clamp(floor((dot(lp, cross(P.xyz, A.xyz)) - B.y) / max(B.z - B.y, 1e-6) * f32(hh)), 0.0, f32(hh - 1u)));
    return F.x + cv * w + cu;
  }
  let ax = h.face >> 1u; let ua = uAx(ax); let va = vAx(ax);
  let iu = u32(clamp(floor((lp[ua] + s.h[ua]) / (2.0 * s.h[ua]) * f32(w)), 0.0, f32(w - 1u)));
  let iv = u32(clamp(floor((lp[va] + s.h[va]) / (2.0 * s.h[va]) * f32(hh)), 0.0, f32(hh - 1u)));
  return F.x + iv * w + iu;
}

/** irradiance at a point from the probe grid (ambient cube, trilinear, valid probes only) */
fn probeE(p: vec3f, n: vec3f) -> vec3f {
  let dm = U.f.xyz; if (dm.x == 0u) { return vec3f(0.0); }
  let g = clamp((p - U.i.xyz) / U.i.w, vec3f(0.0), vec3f(dm - vec3u(1u)));
  let g0 = vec3u(floor(g)); let fr = g - floor(g);
  var sum = vec3f(0.0); var wsum = 0.0;
  let n2 = n * n;
  for (var c = 0u; c < 8u; c++) {
    let o = vec3u(c & 1u, (c >> 1u) & 1u, (c >> 2u) & 1u);
    let q = min(g0 + o, dm - vec3u(1u));
    let pi = q.x + dm.x * (q.y + dm.y * q.z);
    let base = U.b.x + pi * 6u;
    if ((texFace[base] >> 31u) != 0u) { continue; }
    let wt = select(1.0 - fr.x, fr.x, o.x == 1u) * select(1.0 - fr.y, fr.y, o.y == 1u) * select(1.0 - fr.z, fr.z, o.z == 1u);
    let ex = irr[base + select(0u, 1u, n.x < 0.0)].rgb; let ey = irr[base + select(2u, 3u, n.y < 0.0)].rgb; let ez = irr[base + select(4u, 5u, n.z < 0.0)].rgb;
    sum += wt * (n2.x * ex + n2.y * ey + n2.z * ez); wsum += wt;
  }
  return select(vec3f(0.0), sum / wsum, wsum > 1e-5);
}

fn skyL(d: vec3f) -> vec3f {
  let u = atan2(d.z, d.x) / (2.0 * PI) + 0.5; let v = acos(clamp(d.y, -1.0, 1.0)) / PI;
  let x = min(u32(u * f32(U.g.z)), U.g.z - 1u); let y = min(u32(v * f32(U.g.w)), U.g.w - 1u);
  return sf(U.d.y + y * U.g.z + x).xyz;
}

fn basis(n: vec3f) -> mat3x3f {
  let a = select(vec3f(1.0, 0.0, 0.0), vec3f(0.0, 1.0, 0.0), abs(n.x) > 0.9);
  let t = normalize(cross(a, n)); let b = cross(n, t);
  return mat3x3f(t, b, n);
}

struct DS { E: vec3f, dir: vec3f, w: f32 };

/** surface radiance seen along a ray from a hit (lightmap / probes); NOF texel -> 0 */
fn hitRadiance(h: Hit, o: vec3f, d: vec3f) -> vec3f {
  let s = hitSolid(h); let alb = matAlbedo(s.mat);
  if (h.dynh && s.face0 == NOF) { let hn = toW(s, axv(h.face)); return alb * probeE(o + d * h.t + hn * 0.05, hn) / PI; }
  let ti = hitTexel(h, o, d); if (ti == NOF) { return vec3f(0.0); }
  return alb * irr[ti].rgb / PI;
}

/** radiance arriving at o from direction d through a portal (glass) at distance dist: whatever lies beyond it, tinted by the glass */
fn portalL(o0: vec3f, d: vec3f, dist0: f32) -> vec3f {
  var o = o0; var dist = dist0; var T = vec3f(1.0);
  for (var i = 0; i < 8; i++) {
    let h = closest(o, d, 1e6);
    if (h.id == NOF) { return select(vec3f(0.0), T * skyL(d), (U.e.w & 2u) != 0u); }
    let s = hitSolid(h);
    if ((s.flags & 2u) != 0u) { T *= matTrans(s.mat); o = o + d * (h.t + U.l.x); dist -= h.t + U.l.x; continue; }
    if (h.t < dist - 0.05) { return vec3f(0.0); }
    return T * hitRadiance(h, o, d);
  }
  return vec3f(0.0);
}

/** one resampled sample from a list of sources (fixtures, or portals): returns the selection */
struct Pick { ok: bool, f: vec3f, fl: f32, d: vec3f, dist: f32, g: f32, k: f32 };
fn pick(p: vec3f, n: vec3f, start: u32, cnt: u32, portals: bool) -> Pick {
  var r = Pick(false, vec3f(0.0), 0.0, vec3f(0.0), 0.0, 0.0, 0.0);
  if (cnt == 0u) { return r; }
  let M = min(cnt, select(8u, 4u, portals));
  var wsum = 0.0;
  for (var k = 0u; k < M; k++) {
    let ei = sw(U.d.x + start + min(u32(rnd() * f32(cnt)), cnt - 1u));
    let o = U.c.z + ei * 5u;
    let e0 = sf(o); let e1 = sf(o + 1u); let ev = sf(o + 2u).xyz; let en = sf(o + 3u).xyz; let eL = sf(o + 4u);
    var st = 1.0;
    if (!portals) { st = dyn[(U.d.w + ei) >> 2u][(U.d.w + ei) & 3u]; }
    if (st <= 0.0) { continue; }
    let y = e0.xyz + e1.xyz * (2.0 * rnd() - 1.0) + ev * (2.0 * rnd() - 1.0);
    let dv = y - p; let d2 = dot(dv, dv); let dist = sqrt(d2); let wi = dv / dist;
    let cr = dot(n, wi); var ce = -dot(en, wi); if (portals) { ce = abs(ce); }
    if (cr <= 0.0 || ce <= 0.0) { continue; }
    let g = e0.w * cr * ce / max(d2, 1e-4) * st;
    let fl = eL.w * g;
    let w = fl * f32(cnt);
    wsum += w;
    if (rnd() * wsum < w) { r.f = eL.xyz * g; r.fl = fl; r.d = wi; r.dist = dist; r.g = g; }
  }
  r.ok = wsum > 0.0 && r.fl > 0.0;
  r.k = wsum / f32(M) / max(r.fl, 1e-30);
  return r;
}

// v2.2.11: the fixtures' unshadowed irradiance is exact (Lambert's polygon formula over each luminous rectangle, clipped to the
// surface's hemisphere): only the shadows are sampled (the ratio estimator of Heitz et al. 2018).  Up to FIX_EACH fixtures in reach each
// get their own shadow ray every visit (a lit or shadowed texel is exact from its first sample; noise only in the penumbrae); with more,
// one fixture is drawn in proportion to its exact share.  The shadow ray aims at a uniform point of the rectangle (bias only inside a
// penumbra, where the geometric term varies over the fixture; small for fixtures small against their distance).
const FIX_EACH = 8u;
const FIX_EXACT = 64u;
/** the integral of cos(theta) over the solid angle of emitter ei seen from p (normal n): 0 behind it or below p's horizon */
fn rectI(p: vec3f, n: vec3f, ei: u32) -> f32 {
  let o = U.c.z + ei * 5u;
  let c = sf(o).xyz; let a = sf(o + 1u).xyz; let b = sf(o + 2u).xyz; let en = sf(o + 3u).xyz;
  if (dot(en, p - c) <= 0.0) { return 0.0; }
  var V = array<vec3f, 4>(c - a - b - p, c + a - b - p, c + a + b - p, c - a + b - p);
  var Q: array<vec3f, 6>; var m = 0u;
  for (var i = 0u; i < 4u; i++) {   // clip to n . x >= 0 (Sutherland - Hodgman)
    let A = V[i]; let B = V[(i + 1u) % 4u]; let da = dot(n, A); let db = dot(n, B);
    if (da >= 0.0) { Q[m] = A; m++; }
    if ((da >= 0.0) != (db >= 0.0)) { Q[m] = A + (B - A) * (da / (da - db)); m++; }
  }
  if (m < 3u) { return 0.0; }
  var sum = 0.0;
  for (var i = 0u; i < m; i++) {
    let A = normalize(Q[i]); let B = normalize(Q[(i + 1u) % m]);
    let cr = cross(A, B); let l = length(cr);
    if (l > 1e-9) { sum += atan2(l, dot(A, B)) * dot(n, cr / l); }
  }
  return abs(sum) * 0.5;
}
fn emPoint(ei: u32) -> vec3f { let o = U.c.z + ei * 5u; return sf(o).xyz + sf(o + 1u).xyz * (2.0 * rnd() - 1.0) + sf(o + 2u).xyz * (2.0 * rnd() - 1.0); }
fn emState(ei: u32) -> f32 { return dyn[(U.d.w + ei) >> 2u][(U.d.w + ei) & 3u]; }

/** direct light: the fixtures that reach this cell (exact, shadows sampled), and one sample from its portals (glass) */
fn direct(p: vec3f, n: vec3f) -> DS {
  var r = DS(vec3f(0.0), vec3f(0.0), 0.0);
  let gc = (p - U.h.xyz) / U.h.w;
  if (any(gc < vec3f(0.0)) || any(gc >= vec3f(U.e.xyz))) { return r; }
  let gi = vec3u(gc);
  let cb = U.c.w + (gi.x + U.e.x * (gi.y + U.e.y * gi.z)) * 4u;
  let q = p + n * U.l.x;
  let s0 = sw(cb); let cnt = sw(cb + 1u);
  if (cnt > 0u && cnt <= FIX_EXACT) {
    // the exact unshadowed irradiance of every fixture in reach (luminance for the draw)
    var tot = 0.0;
    for (var k = 0u; k < cnt; k++) {
      let ei = sw(U.d.x + s0 + k); let st = emState(ei); if (st <= 0.0) { continue; }
      tot += st * sf(U.c.z + ei * 5u + 4u).w * rectI(p, n, ei);
    }
    if (tot > 0.0) {
      if (cnt <= FIX_EACH) {
        for (var k = 0u; k < cnt; k++) {
          let ei = sw(U.d.x + s0 + k); let st = emState(ei); if (st <= 0.0) { continue; }
          let I = rectI(p, n, ei); if (I <= 0.0) { continue; }
          let y = emPoint(ei); let dv = y - p; let dist = length(dv); let wi = dv / dist;
          let E = st * sf(U.c.z + ei * 5u + 4u).xyz * I * shadow(q, wi, dist - 2.0 * U.l.x);
          let l = lumi(E); r.E += E; r.dir += wi * l; r.w += l;
        }
      } else {
        // one fixture, drawn in proportion to its exact share; the estimate is the total times that fixture's visibility
        let u = rnd() * tot; var acc0 = 0.0; var pickE = NOF; var Ip = 0.0;
        for (var k = 0u; k < cnt; k++) {
          let ei = sw(U.d.x + s0 + k); let st = emState(ei); if (st <= 0.0) { continue; }
          let I = rectI(p, n, ei); let w = st * sf(U.c.z + ei * 5u + 4u).w * I;
          if (w <= 0.0) { continue; }
          acc0 += w; pickE = ei; Ip = I;
          if (u < acc0) { break; }
        }
        if (pickE != NOF) {
          var Erf = vec3f(0.0);   // the total in colour: each fixture's exact share
          for (var k = 0u; k < cnt; k++) {
            let ei = sw(U.d.x + s0 + k); let st = emState(ei); if (st <= 0.0) { continue; }
            Erf += st * sf(U.c.z + ei * 5u + 4u).xyz * rectI(p, n, ei);
          }
          let y = emPoint(pickE); let dv = y - p; let dist = length(dv); let wi = dv / dist;
          let E = Erf * shadow(q, wi, dist - 2.0 * U.l.x);
          let l = lumi(E); r.E += E; r.dir += wi * l; r.w += l;
        }
      }
    }
  } else {
    let A = pick(p, n, s0, cnt, false);
    if (A.ok) {
      let E = A.f * A.k * shadow(q, A.d, A.dist - 2.0 * U.l.x);
      let l = lumi(E); r.E += E; r.dir += A.d * l; r.w += l;
    }
  }
  let B = pick(p, n, sw(cb + 2u), sw(cb + 3u), true);
  if (B.ok) {
    let E = portalL(q, B.d, B.dist) * B.g * B.k;
    let l = lumi(E); r.E += E; r.dir += B.d * l; r.w += l;
  }
  return r;
}

fn sun(p: vec3f, n: vec3f) -> DS {
  var r = DS(vec3f(0.0), vec3f(0.0), 0.0);
  if ((U.e.w & 1u) == 0u) { return r; }
  let B = basis(U.j.xyz);
  let ct = 1.0 - rnd() * (1.0 - U.j.w); let stt = sqrt(max(0.0, 1.0 - ct * ct)); let ph = 2.0 * PI * rnd();
  let d = B * vec3f(cos(ph) * stt, sin(ph) * stt, ct);
  let c = dot(n, d); if (c <= 0.0) { return r; }
  let T = shadow(p + n * U.l.x, d, 1e6);
  r.E = U.k.xyz * c * T; r.dir = d; r.w = lumi(r.E);
  return r;
}

// Bounce: one cosine-weighted ray; light that comes through glass is the portals' (direct) share, so a ray through glass adds nothing here.
fn bounce(p: vec3f, n: vec3f) -> vec3f {
  if ((U.e.w & 4u) == 0u) { return vec3f(0.0); }
  let r1 = rnd(); let r2 = rnd(); let ph = 2.0 * PI * r1; let sr = sqrt(r2);
  let d = basis(n) * vec3f(cos(ph) * sr, sin(ph) * sr, sqrt(max(0.0, 1.0 - r2)));
  let o = p + n * U.l.x;
  let h = closest(o, d, 1e6);
  if (h.id == NOF) { return select(vec3f(0.0), PI * skyL(d), (U.e.w & 2u) != 0u); }
  let s = hitSolid(h);
  if ((s.flags & 2u) != 0u) { return vec3f(0.0); }
  return PI * hitRadiance(h, o, d);
}

@compute @workgroup_size(64)
fn trace(@builtin(global_invocation_id) gid: vec3u) {
  let li = gid.x + gid.y * 65535u * 64u;
  if (li >= U.a.z) { return; }
  let t = texAt(li);
  if (!inStep(t)) { return; }
  let tx = texel(t);
  if (!tx.ok) { return; }
  rs = hash(t * 9781u + U.a.x * 6271u + 1u);
  let D = direct(tx.p, tx.n);
  let Su = sun(tx.p, tx.n);
  let Bo = bounce(tx.p, tx.n);
  let cap = U.k.w;
  var a = acc[t]; var da = dacc[t]; var ia = iacc[t];
  if (a.w > cap) { let k = cap / a.w; a *= k; da *= k; ia *= k; }
  a += vec4f(D.E + Su.E, 1.0);
  // iacc.w carries the direct sun as a fraction of the sun's irradiance (its count is acc.w's)
  ia += vec4f(Bo, lumi(Su.E) / max(lumi(U.k.xyz), 1e-9));
  // v2.0.32: when the renderer draws the sun (flag 8) its direction stays out of the drawn lightmap's dominant direction at the source;
  // subtracting it again in the resolve left float residue that read as a random, fully coherent direction (white glints on steel)
  let sd = select(1.0, 0.0, (U.e.w & 8u) != 0u);
  da += vec4f(D.dir + Su.dir * Su.w * sd, D.w + Su.w * sd);
  acc[t] = a; dacc[t] = da; iacc[t] = ia;
}

fn meanD(t: u32) -> vec3f { let a = acc[t]; return a.rgb / max(a.w, 1.0); }
fn meanI(t: u32) -> vec3f { return iacc[t].rgb / max(acc[t].w, 1.0); }
fn meanS(t: u32) -> f32 { return iacc[t].w / max(acc[t].w, 1.0); }

// Resolve: direct light as traced (sharp shadows), bounce light smoothed over its chart (it varies slowly; this removes its noise).
@compute @workgroup_size(64)
fn resolve(@builtin(global_invocation_id) gid: vec3u) {
  let li = gid.x + gid.y * 65535u * 64u;
  if (li >= U.a.z) { return; }
  let t = texAt(li);
  if (!inStep(t)) { return; }
  let tx = texel(t);
  var E = vec3f(0.0);
  var valid = 1.0;
  var S = 0.0;   // the direct sun's share (fraction of the sun's irradiance)
  if (tx.chart && tx.ok) {
    // bounce and sky: a gaussian over the valid texels of this chart, wider while the texel has few samples (v2.0.32: 9 x 9 at one
    // sample, 5 x 5 from 9 on, so the early noise reads as soft shading, not shifting blotches) and stopped at real changes in the
    // light (a difference beyond the samples' expected noise); v2.1.16: only texels its surface reaches unobstructed (texNb)
    let nT = max(acc[t].w, 1.0);
    let R = i32(clamp(ceil(6.0 / sqrt(nT)), 2.0, 4.0));
    let s2 = 2.0 * (0.6 * f32(R)) * (0.6 * f32(R));
    let lt = lumi(meanI(t)); let sg = 1.5 / sqrt(nT); let nb = texNb[t];
    let rpu = i32(nb & 7u); let rmu = i32((nb >> 3u) & 7u); let rpv = i32((nb >> 6u) & 7u); let rmv = i32((nb >> 9u) & 7u);
    var bi = vec3f(0.0); var bw = 0.0;
    for (var dy = -R; dy <= R; dy++) { for (var dx = -R; dx <= R; dx++) {
      if (dx > rpu || -dx > rmu || dy > rpv || -dy > rmv) { continue; }
      let u = i32(tx.iu) + dx; let v = i32(tx.iv) + dy;
      if (u < 0 || v < 0 || u >= i32(tx.cw) || v >= i32(tx.ch)) { continue; }
      let q = u32(i32(t) + dy * i32(tx.cw) + dx);
      if ((texFace[q] >> 31u) != 0u || acc[q].w <= 0.0) { continue; }   // (v2.2.11: nor one not traced yet)
      let mi = meanI(q); let lq = lumi(mi);
      let w = exp(-f32(dx * dx + dy * dy) / s2) * exp(-abs(lq - lt) / (sg * max(max(lq, lt), 1e-3) + 1e-6));
      bi += mi * w; bw += w;
    } }
    E = meanD(t) + select(meanI(t), bi / bw, bw > 0.0); S = meanS(t);
  } else if (tx.chart) {
    // an invalid texel (inside what it meets: under a wall, against a plate) is drawn only by the bilinear filter of the faces beside
    // it, often on both sides of what covers it: it takes the darker side's light (v2.1.16), so light never crosses a wall (the bright
    // side gets a slight crease at the wall's foot, as contact shadowing would), from every valid texel within 3, nearest most (v2.1.15)
    valid = 0.0;
    var mn = 1e30;
    for (var dy = -3; dy <= 3; dy++) { for (var dx = -3; dx <= 3; dx++) {
      let u = i32(tx.iu) + dx; let v = i32(tx.iv) + dy;
      if (u < 0 || v < 0 || u >= i32(tx.cw) || v >= i32(tx.ch)) { continue; }
      let q = u32(i32(t) + dy * i32(tx.cw) + dx);
      if ((texFace[q] >> 31u) != 0u || acc[q].w <= 0.0) { continue; }
      mn = min(mn, lumi(meanD(q) + meanI(q)));
    } }
    var dn = vec3f(0.0); var dw = 0.0; var sn = 0.0;
    for (var dy = -3; dy <= 3; dy++) { for (var dx = -3; dx <= 3; dx++) {
      let u = i32(tx.iu) + dx; let v = i32(tx.iv) + dy;
      if (u < 0 || v < 0 || u >= i32(tx.cw) || v >= i32(tx.ch)) { continue; }
      let q = u32(i32(t) + dy * i32(tx.cw) + dx);
      if ((texFace[q] >> 31u) != 0u || acc[q].w <= 0.0) { continue; }
      let e = meanD(q) + meanI(q);
      if (lumi(e) > mn * 1.3 + 1e-4) { continue; }
      let w = exp(-f32(dx * dx + dy * dy) / 4.5);
      dn += e * w; dw += w; sn += meanS(q) * w;
    } }
    if (dw > 0.0) { E = dn / dw; S = sn / dw; }
  } else {
    if (tx.ok) { E = meanD(t) + meanI(t); S = meanS(t); } else { valid = 0.0; }
  }
  irr[t] = vec4f(E, valid);
  let Ew = E;
  var da = dacc[t];
  if ((U.e.w & 8u) != 0u) {   // the drawn lightmap without the direct sun (bounce keeps it: irr above is whole)
    E = max(E - U.k.xyz * S, vec3f(0.0));   // (the sun's direction was never added to dacc: trace)
  }
  var dirv = vec4f(0.5, 0.5, 0.5, 0.0);
  if (da.w > 1e-9) { let m = da.xyz / da.w; let l = length(m); if (l > 1e-5) { dirv = vec4f(m / l * 0.5 + 0.5, l); } }
  let px = vec2i(tx.coord);
  if (!tx.chart) { textureStore(outL, px, vec4f(E, valid)); textureStore(outD, px, dirv); return; }
  put(px, tx.iu, tx.iv, tx.cw, tx.ch, vec4f(E, valid), dirv);
  // v2.2.11: at the sweep's coarse steps a traced texel stands for its tile until its neighbours are traced: its light goes to the
  // tile's texels that have none yet (4 x 4 at the first step, 2 x 2 at the next three)
  let k = stepOf();
  if (k < 4u && tx.ok && acc[t].w > 0.0) {
    let sz = select(2u, 4u, k == 0u);
    let o = px - vec2i(i32(tx.iu), i32(tx.iv));
    for (var v = tx.iv; v < min(tx.iv + sz, tx.ch); v++) { for (var u = tx.iu; u < min(tx.iu + sz, tx.cw); u++) {
      if (u == tx.iu && v == tx.iv) { continue; }
      let q = t + (v - tx.iv) * tx.cw + (u - tx.iu);
      if ((texFace[q] >> 31u) != 0u || acc[q].w > 0.0) { continue; }
      irr[q] = vec4f(Ew, 1.0);
      put(o + vec2i(i32(u), i32(v)), u, v, tx.cw, tx.ch, vec4f(E, valid), dirv);
    } }
  }
}

/** a chart texel's light and direction, with its chart's gutter beside it where it lies on the chart's edge */
fn put(px: vec2i, iu: u32, iv: u32, cw: u32, ch: u32, L: vec4f, dirv: vec4f) {
  textureStore(outL, px, L); textureStore(outD, px, dirv);
  let lu = iu == 0u; let hu = iu == cw - 1u; let lv = iv == 0u; let hv = iv == ch - 1u;
  if (lu) { textureStore(outL, px + vec2i(-1, 0), L); textureStore(outD, px + vec2i(-1, 0), dirv); }
  if (hu) { textureStore(outL, px + vec2i(1, 0), L); textureStore(outD, px + vec2i(1, 0), dirv); }
  if (lv) { textureStore(outL, px + vec2i(0, -1), L); textureStore(outD, px + vec2i(0, -1), dirv); }
  if (hv) { textureStore(outL, px + vec2i(0, 1), L); textureStore(outD, px + vec2i(0, 1), dirv); }
  if (lu && lv) { textureStore(outL, px + vec2i(-1, -1), L); textureStore(outD, px + vec2i(-1, -1), dirv); }
  if (hu && lv) { textureStore(outL, px + vec2i(1, -1), L); textureStore(outD, px + vec2i(1, -1), dirv); }
  if (lu && hv) { textureStore(outL, px + vec2i(-1, 1), L); textureStore(outD, px + vec2i(-1, 1), dirv); }
  if (hu && hv) { textureStore(outL, px + vec2i(1, 1), L); textureStore(outD, px + vec2i(1, 1), dirv); }
}

fn inside(q: vec3f) -> bool {
  var st: array<u32, 40>; var sp = 1u; st[0] = 0u;
  loop {
    if (sp == 0u) { break; }
    sp -= 1u; let ni = st[sp];
    let A = scene[U.b.y + ni * 2u]; let B = scene[U.b.y + ni * 2u + 1u];
    let mn = bitcast<vec3f>(A.xyz); let mx = bitcast<vec3f>(B.xyz);
    if (any(q < mn) || any(q > mx)) { continue; }
    if (B.w > 0u) {
      for (var k = 0u; k < B.w; k++) {
        let s = solid(sw(U.b.z + A.w + k));
        if ((s.flags & 1u) == 0u) { continue; }
        let l0 = toL(s, q - s.c);
        if (all(abs(l0) < s.h)) {
          var inC = true;
          for (var j = 0u; j < s.ncut; j++) { let P = cutRec(s, j, 0u); if (dot(P.xyz, l0) >= P.w) { inC = false; } }
          if (inC) { return true; }
        }
      }
    } else if (sp < 38u) { st[sp] = A.w; st[sp + 1u] = A.w + 1u; sp += 2u; }
  }
  return false;
}

@compute @workgroup_size(64)
fn validate(@builtin(global_invocation_id) gid: vec3u) {
  let li = gid.x + gid.y * 65535u * 64u;
  if (li >= U.a.z) { return; }
  let t = (U.a.y + li) % U.a.w;
  let tx = texelC(t, 0u);
  let off = select(0.0, U.l.x * 2.0, tx.chart);
  var bad = inside(tx.p + tx.n * off); var code = 0u;
  if (bad && tx.chart && min(tx.cw, tx.ch) <= 2u) {   // only narrow faces need it: on wider ones the dilation fills from valid neighbours (v2.0.36: the light engine's start had grown 10x)
    for (var c = 1u; c < 8u; c++) { let tj = texelC(t, c); if (!inside(tj.p + tj.n * off)) { bad = false; code = c; break; } }
  }
  texFace[t] = (texFace[t] & 0x0fffffffu) | (code << 28u) | select(0u, 0x80000000u, bad);
  var nb = 0u;
  if (tx.chart && !bad) {
    let p0 = texelC(t, code).p + tx.n * off;
    let iu = tx.iu; let iv = tx.iv; let cw = tx.cw; let ch = tx.ch;
    var su = vec3f(0.0); var sv = vec3f(0.0);
    if (iu + 1u < cw) { su = texelC(t + 1u, 0u).p - tx.p; } else if (iu > 0u) { su = tx.p - texelC(t - 1u, 0u).p; }
    if (iv + 1u < ch) { sv = texelC(t + cw, 0u).p - tx.p; } else if (iv > 0u) { sv = tx.p - texelC(t - cw, 0u).p; }
    let room = array<u32, 4>(cw - 1u - iu, iu, ch - 1u - iv, iv);
    for (var k = 0u; k < 4u; k++) {
      let st = select(sv, su, k < 2u) * select(1.0, -1.0, (k & 1u) == 1u);
      let L = length(st); let n = min(room[k], 4u);
      var r = 0u;
      if (L > 1e-6 && n > 0u) {
        let h = closest(p0, st / L, L * f32(n) + 1e-4);
        r = select(min(n, u32(floor(h.t / L + 1e-3))), n, h.id == NOF);
      }
      nb |= r << (3u * k);
    }
  }
  texNb[t] = nb;
  acc[t] = vec4f(0.0); dacc[t] = vec4f(0.0); iacc[t] = vec4f(0.0); irr[t] = vec4f(0.0);
}
`;
