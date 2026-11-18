// Material library.  A surface is lit ONLY by the traced lightmap (irradiance from fixtures, sun and sky); nothing here adds light.
//   colour = albedo(texture) × irradiance(lightmap) / π × (normal-map response to the traced dominant direction) × exposure
// Emissive faces (lamp lenses) show their own luminance, the same luminance the tracer emits from them.
import * as THREE from 'three/webgpu';
import { texture, uv, attribute, vec3, vec4, float, uniform, Fn, mix, clamp, max, dot, normalize, modelWorldMatrix, equirectUV, positionWorldDirection, cameraPosition, positionWorld, pow, sub } from 'three/tsl';
import type { V3 } from '../core/math';
import type { TexOut } from './texgen';
import { MATS, type MatDef } from './mat_defs';
import type { MatLight } from '../light/prepare';
import texWorkerSrc from 'worker:./tex_worker.ts';

export class MaterialLib {
  readonly exposure = uniform(0.05);
  readonly defs = new Map(MATS.map(m => [m.id, m]));
  private tex = new Map<string, { a: THREE.DataTexture; n: THREE.DataTexture; avg: V3 }>();
  private cache = new Map<string, THREE.Material>();
  lightTex: THREE.Texture | null = null;
  dirTex: THREE.Texture | null = null;
  skyTex: THREE.Texture | null = null;

  /** generate every material's textures in worker threads */
  async load(size: number, threads: number, progress: (f: number, label: string) => void): Promise<void> {
    const url = URL.createObjectURL(new Blob([texWorkerSrc], { type: 'text/javascript' }));
    const jobs = MATS.filter(m => m.kind);
    let done = 0, next = 0;
    const run = async () => {
      const w = new Worker(url);
      while (next < jobs.length) {
        const m = jobs[next++];
        const out: TexOut = await new Promise((res, rej) => { w.onmessage = e => res(e.data); w.onerror = e => rej(new Error(e.message)); w.postMessage({ kind: m.kind, size, seed: hashStr(m.id) }); });
        this.tex.set(m.id, { a: mkTex(out.albedo, out.size, true), n: mkTex(out.normal, out.size, false), avg: out.avgLinear });
        progress(++done / jobs.length, m.label);
      }
      w.terminate();
    };
    await Promise.all(Array.from({ length: Math.max(1, Math.min(threads, jobs.length)) }, run));
  }

  /** what the light engine needs: mean albedo (linear) and glass transmission */
  lightProps(): Map<string, MatLight> {
    const m = new Map<string, MatLight>();
    for (const d of MATS) {
      const t = this.tex.get(d.id), tint = d.tint ?? [1, 1, 1];
      const avg: V3 = t ? [t.avg[0] * tint[0], t.avg[1] * tint[1], t.avg[2] * tint[2]] : [0, 0, 0];
      m.set(d.id, { albedo: avg, trans: d.glass ?? [0, 0, 0] });
    }
    return m;
  }

  surface(id: string): THREE.Material {
    const key = 's:' + id; const c = this.cache.get(key); if (c) return c;
    const d = this.defs.get(id); if (!d) throw new Error('unknown material ' + id);
    if (d.glass) { const g = this.glass(d); this.cache.set(key, g); return g; }
    const t = this.tex.get(id)!; const L = this.lightTex!, D = this.dirTex!;
    const tint = d.tint ?? [1, 1, 1];
    const m = new THREE.MeshBasicNodeMaterial({ name: id });
    const ex = this.exposure;
    m.colorNode = Fn(() => {
      const alb = texture(t.a, uv()).rgb.mul(vec3(tint[0], tint[1], tint[2]));
      const nt = texture(t.n, uv()).xyz.mul(2).sub(1);
      const M = modelWorldMatrix;
      const Ng = normalize(M.mul(vec4(attribute('normal', 'vec3'), 0)).xyz);
      const Tw = normalize(M.mul(vec4(attribute('aT', 'vec3'), 0)).xyz);
      const Bw = normalize(M.mul(vec4(attribute('aB', 'vec3'), 0)).xyz);
      const Nm = normalize(Tw.mul(nt.x).add(Bw.mul(nt.y)).add(Ng.mul(nt.z)));
      const E = texture(L, uv(1));
      const Dd = texture(D, uv(1));
      const dir = Dd.xyz.mul(2).sub(1);
      const resp = clamp(max(dot(Nm, dir), 0).div(max(dot(Ng, dir), 0.3)), 0, 1.8);
      const f = mix(float(1), resp, Dd.w);
      return alb.mul(E.rgb).mul(f).mul(ex.mul(1 / Math.PI));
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

  /** background: the sky the tracer uses, seen directly */
  skyMaterial(): THREE.Material {
    const m = new THREE.MeshBasicNodeMaterial({ name: 'sky', side: THREE.BackSide, depthWrite: false });
    m.colorNode = this.skyTex ? texture(this.skyTex, equirectUV(positionWorldDirection)).rgb.mul(this.exposure) : vec3(0, 0, 0);
    return m;
  }
}

function mkTex(data: Uint8Array, N: number, srgb: boolean): THREE.DataTexture {
  const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.anisotropy = 8; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true;
  return t;
}
function hashStr(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
