// Material library (v2.0.24: physically based).  Light comes only from the traced light engine and the sun:
//   - the sun's direct light is drawn by the renderer: a directional light of the sun's own irradiance (the sky model's), with
//     cascaded shadow maps, through three's physical shading (GGX specular, roughness from the texture);
//   - everything else (fixtures, sky, every bounce, the sun's bounce) is the traced lightmap, added as
//       diffuse  = albedo × irradiance / π × cavity × (normal-map response to the traced dominant direction)
//       specular = GGX toward the lightmap's dominant direction (its directional share) + the sky reflected, blurred by roughness,
//                  occluded where the lightmap says the sky is hidden;
//   all × exposure.  Emissive faces (lamp lenses) show their own luminance, the same luminance the tracer emits from them.
//   A world-space variation map breaks up the tiling of every texture (tone and roughness, over tens of feet).
import * as THREE from 'three/webgpu';
import { fwidth, smoothstep, floor, mod, texture, uv, attribute, vec3, vec4, float, uniform, Fn, mix, clamp, max, min, dot, normalize, modelWorldMatrix, equirectUV, positionWorldDirection, cameraPosition, positionWorld, pow, sub, abs, reflect, sqrt, exp2, cameraViewMatrix, vec2, ivec2, int, textureLoad, textureSize } from 'three/tsl';
import type { V3 } from '../core/math';
import { macroTex, type TexOut } from './texgen';
import { texGet, texPut, texKey } from './tex_cache';
import { MATS, type MatDef } from './mat_defs';
import type { MatLight } from '../light/prepare';
import texWorkerSrc from 'worker:./tex_worker.ts';
import { startWorker } from '../core/worker';
import { loadScan } from './scans';

export class MaterialLib {
  readonly exposure = uniform(0.05);
  readonly defs = new Map(MATS.map(m => [m.id, m]));
  private tex = new Map<string, { a: THREE.DataTexture; n: THREE.DataTexture; avg: V3 }>();
  private cache = new Map<string, THREE.Material>();
  lightTex: THREE.Texture | null = null;
  dirTex: THREE.Texture | null = null;
  skyTex: THREE.Texture | null = null;
  /** the sky's irradiance on open level ground (lux-like units of the lightmap): the reference for the sky reflection's occlusion */
  readonly skyRef = uniform(1);
  /** mip levels of the sky texture (for the roughness blur) */
  readonly skyLod = uniform(0);
  private macro: THREE.DataTexture;
  size = 0;
  /** textures read from the browser's cache at the last load (the rest were generated) */
  hits = 0;
  constructor() { this.macro = mkTex(macroTex(256, 4242), 256, false); }
  /** v2.7.1: the surface textures' GPU memory, bytes (RGBA8, a full mip chain: 4/3 of the top level); the sky's (RGBA16F) included */
  textureBytes(): number {
    const px = (t: THREE.Texture | null) => { const im = t?.image as { width?: number; height?: number } | undefined; return im?.width && im.height ? im.width * im.height : 0; };
    let n = px(this.macro) * 4;
    for (const t of this.tex.values()) n += (px(t.a) + px(t.n)) * 4;
    return Math.round(n * 4 / 3 + px(this.skyTex) * 8 * 4 / 3);
  }

  /** generate every material's textures in worker threads */
  async load(size: number, threads: number, progress: (f: number, label: string) => void): Promise<void> {
    for (const t of this.tex.values()) { t.a.dispose(); t.n.dispose(); }
    this.tex.clear(); this.clearMaterials(); this.size = size; this.hits = 0;
    const jobs = MATS.filter(m => m.kind && !m.scan), scans = MATS.filter(m => m.scan), total = jobs.length + scans.length;
    let done = 0, next = 0;
    // v2.0.37: the scanned materials, decoded by the browser (at most the texture quality's size)
    const scanned = Promise.all(scans.map(async m => {
      const out = await loadScan(m.scan!, size);
      this.tex.set(m.id, { a: mkTex(out.albedo, out.size, true), n: mkTex(out.normal, out.size, false), avg: out.avgLinear });
      progress(++done / total, m.label);
    }));
    const run = async () => {
      const w = startWorker(texWorkerSrc);
      while (next < jobs.length) {
        const m = jobs[next++], key = texKey(m.kind!, size, hashStr(m.id));
        let out = await texGet(key); if (out) this.hits++;
        if (!out) {
          out = await new Promise<TexOut>((res, rej) => { w.onmessage = e => res(e.data); w.onerror = e => rej(new Error(e.message)); w.postMessage({ kind: m.kind, size, seed: hashStr(m.id) }); });
          void texPut(key, out);
        }
        this.tex.set(m.id, { a: mkTex(out.albedo, out.size, true), n: mkTex(out.normal, out.size, false), avg: out.avgLinear });
        progress(++done / total, m.label);
      }
      w.terminate();
    };
    await Promise.all([scanned, ...Array.from({ length: Math.max(1, Math.min(threads, jobs.length)) }, run)]);
  }

  /** what the light engine needs: mean albedo (linear) and glass transmission */
  lightProps(): Map<string, MatLight> {
    const m = new Map<string, MatLight>();
    for (const d of MATS) {
      const t = this.tex.get(d.id), tint = d.tint ?? [1, 1, 1];
      // the dirt spots (v2.0.41) cover about a fifth of the surface (ASSUMED from the mask's thresholds)
      const dk = (i: number) => d.dirt ? 1 - 0.2 * d.dirt.amount * (1 - d.dirt.color[i]) : 1;
      const avg: V3 = t ? [t.avg[0] * tint[0] * dk(0), t.avg[1] * tint[1] * dk(1), t.avg[2] * tint[2] * dk(2)] : [0, 0, 0];
      m.set(d.id, { albedo: avg, trans: d.glass ?? [0, 0, 0] });
    }
    return m;
  }

  /** forget the built materials (a level reload makes new ones on the new light textures) */
  clearMaterials() { for (const m of this.cache.values()) m.dispose(); this.cache.clear(); }

  surface(id: string): THREE.Material {
    const key = 's:' + id; const c = this.cache.get(key); if (c) return c;
    const d = this.defs.get(id); if (!d) throw new Error('unknown material ' + id);
    if (d.glass) { const g = this.glass(d); this.cache.set(key, g); return g; }
    const t = this.tex.get(id)!; const L = this.lightTex!, D = this.dirTex!;
    const tint = d.tint ?? [1, 1, 1];
    const m = new THREE.MeshStandardNodeMaterial({ name: id });
    const ex = this.exposure, mac = this.macro, sky = this.skyTex, skyRef = this.skyRef, skyLod = this.skyLod;
    const M = modelWorldMatrix;
    const Ng = normalize(M.mul(vec4(attribute('normal', 'vec3'), 0)).xyz);
    // world-space variation (three projections blended by the normal), two scales: tone and roughness
    const P = positionWorld, aw = abs(Ng);
    const tri = (sc: number) => texture(mac, P.zy.div(sc)).mul(aw.x).add(texture(mac, P.xz.div(sc)).mul(aw.y)).add(texture(mac, P.xy.div(sc)).mul(aw.z)).div(aw.x.add(aw.y).add(aw.z));
    const V1 = tri(53), V2 = tri(9);
    const vary = V1.r.sub(0.5).mul(2), vary2 = V2.g.sub(0.5).mul(2);
    const A = texture(t.a, uv()), Nt = texture(t.n, uv());
    let alb = A.rgb.mul(vec3(tint[0], tint[1], tint[2])).mul(vary.mul(0.14).add(vary2.mul(0.05)).add(1));
    const ao = A.a;
    const [rlo, rhi] = d.rough ?? [0, 1], spec = d.spec ?? 1, bump = d.bump ?? 1;
    let rough = clamp(Nt.a.mul(rhi - rlo).add(rlo).add(vary.mul(0.06)).add(vary2.mul(0.04)), Math.max(0.05, rlo), 1);
    if (d.dirt) {   // v2.0.41: blotches over tens of feet and spots of a foot or two, in world space (they do not repeat with the texture)
      const big = smoothstep(0.56, 0.7, tri(31).b), small = smoothstep(0.6, 0.72, tri(5).a).mul(0.7);
      const mask = clamp(big.add(small).mul(d.dirt.amount), 0, 1);
      alb = mix(alb, alb.mul(vec3(d.dirt.color[0], d.dirt.color[1], d.dirt.color[2])), mask);
      rough = clamp(rough.add(mask.mul(0.08)), 0.05, 1);
    }
    // the relief (v2.1.13): the normal map's slope scaled by bump, renormalised
    const nt0 = Nt.xyz.mul(2).sub(1), nt = normalize(vec3(nt0.x.mul(bump), nt0.y.mul(bump), nt0.z));
    const Tw = normalize(M.mul(vec4(attribute('aT', 'vec3'), 0)).xyz);
    const Bw = normalize(M.mul(vec4(attribute('aB', 'vec3'), 0)).xyz);
    const Nm0 = normalize(Tw.mul(nt.x).add(Bw.mul(nt.y)).add(Ng.mul(nt.z)));
    // rounded arrises: within r of an edge whose neighbouring face is drawn, the normal turns toward that face (45 degrees at the
    // edge), so edges catch the sun and the sky as real plate edges do (flame-cut and handled, never knife-sharp). r: 3/16" up close,
    // about a pixel far off
    const F4 = attribute('aFace', 'vec4'), mk = attribute('aMask', 'float');
    const bit = (i: number) => mod(floor(mk.div(2 ** i)), 2);
    const r = clamp(fwidth(F4.x).add(fwidth(F4.y)).mul(0.6), 0.016, 0.09);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const tE = (d: any, i: number) => sub(1, smoothstep(0, r, d)).mul(bit(i));
    const bend = Tw.mul(tE(F4.z.sub(F4.x), 1).sub(tE(F4.x, 0))).add(Bw.mul(tE(F4.w.sub(F4.y), 3).sub(tE(F4.y, 2))));
    const Nm = normalize(Nm0.add(bend));
    // what the renderer's own lighting (the sun) sees
    m.colorNode = alb.mul(mix(float(1), ao, 0.35));
    m.roughnessNode = rough;
    m.metalnessNode = float(0);
    m.normalNode = normalize(cameraViewMatrix.mul(vec4(Nm, 0)).xyz);
    // the traced light
    m.emissiveNode = Fn(() => {
      // v2.1.20: the lightmap's bilinear filter by hand, over its valid texels only (alpha: 1 valid, 0 inside what covers it), so a
      // covered texel's filled value never shows beside what covers it (the dark blotches between the ties: their texels under the ties
      // took the darkest light within 3 texels and the filter spread it half a texel into each gap); all four covered: the plain filter
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sz = vec2(textureSize(texture(L), int(0)) as any), pp = uv(1).mul(sz).sub(0.5), p0 = floor(pp), fr = pp.sub(p0);
      const hi = ivec2(sz.sub(1)), at = (dx: number, dy: number) => (clamp as any)(ivec2(p0).add(ivec2(dx, dy)), ivec2(0, 0), hi);   // eslint-disable-line @typescript-eslint/no-explicit-any
      const l00 = textureLoad(L, at(0, 0)), l10 = textureLoad(L, at(1, 0)), l01 = textureLoad(L, at(0, 1)), l11 = textureLoad(L, at(1, 1));
      const w00 = sub(1, fr.x).mul(sub(1, fr.y)).mul(l00.a), w10 = fr.x.mul(sub(1, fr.y)).mul(l10.a);
      const w01 = sub(1, fr.x).mul(fr.y).mul(l01.a), w11 = fr.x.mul(fr.y).mul(l11.a), wS = w00.add(w10).add(w01).add(w11);
      const any = wS.greaterThan(1e-4);
      const E = any.select(l00.rgb.mul(w00).add(l10.rgb.mul(w10)).add(l01.rgb.mul(w01)).add(l11.rgb.mul(w11)).div(max(wS, 1e-4)), texture(L, uv(1)).rgb);
      const Dd = any.select(textureLoad(D, at(0, 0)).mul(w00).add(textureLoad(D, at(1, 0)).mul(w10)).add(textureLoad(D, at(0, 1)).mul(w01)).add(textureLoad(D, at(1, 1)).mul(w11)).div(max(wS, 1e-4)), texture(D, uv(1)));
      const dir = normalize(Dd.xyz.mul(2).sub(1));
      const resp = clamp(max(dot(Nm, dir), 0).div(max(dot(Ng, dir), 0.3)), 0, 1.8);
      const diffuse = alb.mul(E).mul(mix(float(1), resp, Dd.w)).mul(ao).mul(1 / Math.PI);
      // GGX toward the dominant direction (its directional share of E), Smith visibility, Schlick Fresnel (F0 0.04, dielectrics)
      const Vv = normalize(cameraPosition.sub(positionWorld));
      const H = normalize(dir.add(Vv));
      const NoL = max(dot(Nm, dir), 0), NoV = max(dot(Nm, Vv), 1e-4), NoH = max(dot(Nm, H), 0), VoH = max(dot(Vv, H), 0);
      const a = rough.mul(rough), a2 = a.mul(a);
      const dd = NoH.mul(NoH).mul(a2.sub(1)).add(1);
      const Dg = a2.div(dd.mul(dd).mul(Math.PI));
      const Vis = float(0.5).div(NoL.mul(sqrt(NoV.mul(NoV).mul(sub(1, a2)).add(a2))).add(NoV.mul(sqrt(NoL.mul(NoL).mul(sub(1, a2)).add(a2)))).add(1e-5));
      const F = float(0.04).add(float(0.96).mul(pow(sub(1, VoH), 5)));
      const Ein = E.mul(Dd.w).div(max(dot(Ng, dir), 0.2));
      const specDir = Ein.mul(Dg.mul(Vis).mul(F).mul(NoL)).mul(spec);
      // the sky in the reflection, blurred by roughness, occluded as the lightmap's light says (sky hidden indoors, under slabs)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let specEnv: any = vec3(0, 0, 0);
      if (sky) {
        const R = reflect(Vv.negate(), Nm);
        const Ls = texture(sky, equirectUV(R)).level(rough.mul(skyLod)).rgb;
        const c0 = vec4(-1, -0.0275, -0.572, 0.022), c1 = vec4(1, 0.0425, 1.04, -0.04);
        const r4 = c0.mul(rough).add(c1);
        const a004 = min(r4.x.mul(r4.x), exp2(NoV.mul(-9.28))).mul(r4.x).add(r4.y);
        const AB = vec2(-1.04, 1.04).mul(a004).add(r4.zw);
        const brdf = AB.x.mul(0.04).add(AB.y);
        const lum = dot(E, vec3(0.2126, 0.7152, 0.0722));
        const occ = clamp(lum.div(skyRef.mul(Nm.y.mul(0.5).add(0.5)).add(1e-3)), 0, 1).mul(ao);
        specEnv = Ls.mul(brdf).mul(occ).mul(clamp(R.y.mul(4).add(1), 0, 1)).mul(spec);
      }
      return diffuse.add(specDir).add(specEnv).mul(ex);
    })();
    this.cache.set(key, m);
    return m;
  }

  /** a lamp lens: its luminance L (cd/ft², linear rgb) switched by state (0..1), plus the room's light it reflects
   *  (the lightmap of the housing face it covers, through the lens' own diffuse reflectance). */
  emissive(L: V3, reflectance = 0.7): { mat: THREE.Material; state: { value: number } } {
    const st = uniform(1);
    const m = new THREE.MeshBasicNodeMaterial({ name: 'lens' });
    const E = texture(this.lightTex!, uv(1)).rgb;
    m.colorNode = vec3(L[0], L[1], L[2]).mul(st).add(E.mul(reflectance / Math.PI)).mul(this.exposure);
    return { mat: m, state: st };
  }

  private glass(d: MatDef): THREE.Material {
    const m = new THREE.MeshBasicNodeMaterial({ name: d.id, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const ex = this.exposure, sky = this.skyTex;
    const view = normalize(positionWorld.sub(cameraPosition));
    const n = normalize(attribute('normal', 'vec3'));
    const c = clamp(dot(view, n).abs(), 0, 1);
    const fres = float(0.04).add(float(0.96).mul(pow(sub(1, c), 5)));
    const refl = sky ? texture(sky, equirectUV(view.sub(n.mul(dot(view, n).mul(2))))).rgb.mul(ex) : vec3(0, 0, 0);
    m.colorNode = refl;
    m.opacityNode = clamp(fres.add(0.06), 0, 1);
    return m;
  }

  /** v2.0.41: the ground beyond the model, to the horizon (render only: not traced).  The material's texture in world space, lit by
   *  the sun (the renderer's light) and the open sky's irradiance on level ground (skyRef: what open ground in the lightmap gets) */
  farGround(id: string): THREE.Material {
    const d = this.defs.get(id)!, t = this.tex.get(id)!;
    const m = new THREE.MeshStandardNodeMaterial({ name: 'farGround' });
    const P = positionWorld, mac = this.macro;
    const A = texture(t.a, P.xz.div(d.scale)), Nt = texture(t.n, P.xz.div(d.scale));
    const vary = texture(mac, P.xz.div(53)).r.sub(0.5).mul(2), vary2 = texture(mac, P.xz.div(9)).g.sub(0.5).mul(2), far = texture(mac, P.xz.div(2900)).r.sub(0.5).mul(2);
    const alb = A.rgb.mul(vary.mul(0.14).add(vary2.mul(0.05)).add(far.mul(0.12)).add(1));
    m.colorNode = alb.mul(mix(float(1), A.a, 0.35));
    const [rlo, rhi] = d.rough ?? [0, 1];
    m.roughnessNode = clamp(Nt.a.mul(rhi - rlo).add(rlo), Math.max(0.05, rlo), 1);
    m.metalnessNode = float(0);
    m.emissiveNode = alb.mul(A.a).mul(this.skyRef).mul(1 / Math.PI).mul(this.exposure);
    return m;
  }

  /** background: the sky the tracer uses, seen directly */
  skyMaterial(): THREE.Material {
    const m = new THREE.MeshBasicNodeMaterial({ name: 'sky', side: THREE.BackSide, depthWrite: false, depthTest: false });
    m.fog = false;   // v2.0.41: the haze is the sky's own light
    m.colorNode = this.skyTex ? texture(this.skyTex, equirectUV(positionWorldDirection)).rgb.mul(this.exposure) : vec3(0, 0, 0);
    return m;
  }
}

function mkTex(data: Uint8Array, N: number, srgb: boolean): THREE.DataTexture {
  const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.anisotropy = 16; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true;
  return t;
}
function hashStr(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
