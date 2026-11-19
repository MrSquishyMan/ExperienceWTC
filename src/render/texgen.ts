// Procedural surface textures (albedo in sRGB + tangent-space normal map), generated off the main thread at load.
// Every texture tiles seamlessly (periodic noise) and covers a known real size (MatDef.scale, feet), so its features are at true scale.
export interface TexOut { name: string; size: number; albedo: Uint8Array; normal: Uint8Array; avgLinear: [number, number, number] }
export type TexKind = 'concrete_cip' | 'concrete_slab' | 'cmu' | 'paint' | 'steel_primer' | 'steel_mill' | 'rock_schist' | 'soil_fill' | 'plywood' | 'enamel' | 'hm_door';

// ------------------------------------------------------------ periodic gradient noise
class Noise {
  private perm: Uint16Array; private gx: Float32Array; private gy: Float32Array;
  constructor(seed: number) {
    let s = seed >>> 0 || 1; const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
    this.perm = new Uint16Array(512); const p = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    for (let i = 0; i < 512; i++) this.perm[i] = p[i & 255];
    this.gx = new Float32Array(256); this.gy = new Float32Array(256);
    for (let i = 0; i < 256; i++) { const a = r() * Math.PI * 2; this.gx[i] = Math.cos(a); this.gy[i] = Math.sin(a); }
  }
  /** gradient noise with period P (integer) in both axes, ~[-1,1] */
  n(x: number, y: number, P: number): number {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const m = (v: number) => ((v % P) + P) % P;
    const x0 = m(xi), x1 = m(xi + 1), y0 = m(yi), y1 = m(yi + 1), pm = this.perm;
    const g = (ix: number, iy: number, dx: number, dy: number) => { const h = pm[pm[ix & 255] + (iy & 255)]; return this.gx[h] * dx + this.gy[h] * dy; };
    const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
    const a = g(x0, y0, xf, yf), b = g(x1, y0, xf - 1, yf), c = g(x0, y1, xf, yf - 1), d = g(x1, y1, xf - 1, yf - 1);
    return 1.41 * (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v);
  }
  /** fractal sum; base period P cells across the tile */
  fbm(x: number, y: number, P: number, oct: number, gain = 0.5): number {
    let s = 0, a = 1, f = 1, t = 0;
    for (let o = 0; o < oct; o++) { s += a * this.n(x * f * P, y * f * P, P * f); t += a; a *= gain; f *= 2; }
    return s / t;
  }
}
/** periodic cellular (Worley F1) noise, cells per tile = P */
function worley(x: number, y: number, P: number, seed: number): [number, number] {
  const X = x * P, Y = y * P, xi = Math.floor(X), yi = Math.floor(Y);
  let d1 = 9, d2 = 9;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const cx = xi + i, cy = yi + j, mx = ((cx % P) + P) % P, my = ((cy % P) + P) % P;
    let h = (Math.imul(mx, 73856093) ^ Math.imul(my, 19349663) ^ seed) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    const px = cx + (h & 1023) / 1023, py = cy + ((h >>> 10) & 1023) / 1023;
    const d = Math.hypot(px - X, py - Y);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
  }
  return [d1, d2];
}

const toS = (l: number) => { l = Math.max(0, Math.min(1, l)); return l <= 0.0031308 ? 12.92 * l : 1.055 * Math.pow(l, 1 / 2.4) - 0.055; };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sat = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a: number, b: number, x: number) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** fill per pixel: returns linear rgb and a height (for the normal map) */
type Px = (u: number, v: number, out: Float32Array) => void;   // out: r,g,b,height

function bake(name: string, N: number, px: Px, bump: number): TexOut {
  const albedo = new Uint8Array(N * N * 4), normal = new Uint8Array(N * N * 4), hgt = new Float32Array(N * N), o = new Float32Array(4);
  let sr = 0, sg = 0, sb = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    px((x + 0.5) / N, (y + 0.5) / N, o);
    const i = (y * N + x) * 4;
    albedo[i] = Math.round(toS(o[0]) * 255); albedo[i + 1] = Math.round(toS(o[1]) * 255); albedo[i + 2] = Math.round(toS(o[2]) * 255); albedo[i + 3] = 255;
    sr += o[0]; sg += o[1]; sb += o[2]; hgt[y * N + x] = o[3];
  }
  // normal from height (wraps): bump = height units per texel -> slope
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const hx = hgt[y * N + ((x + 1) % N)] - hgt[y * N + ((x - 1 + N) % N)];
    const hy = hgt[((y + 1) % N) * N + x] - hgt[((y - 1 + N) % N) * N + x];
    let nx = -hx * bump, ny = -hy * bump, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const i = (y * N + x) * 4;
    normal[i] = Math.round((nx * 0.5 + 0.5) * 255); normal[i + 1] = Math.round((ny * 0.5 + 0.5) * 255); normal[i + 2] = Math.round((nz * 0.5 + 0.5) * 255); normal[i + 3] = 255;
  }
  const n2 = N * N;
  return { name, size: N, albedo, normal, avgLinear: [sr / n2, sg / n2, sb / n2] };
}

export function generate(kind: TexKind, N: number, seed: number): TexOut {
  const A = new Noise(seed), B = new Noise(seed * 7 + 3), C = new Noise(seed * 13 + 5);
  switch (kind) {
    case 'concrete_cip': // cast-in-place, plywood forms: tile = 8 ft x 8 ft; panel joints at 4' x 8', snap-tie holes at 2'-0" o.c.
      return bake(kind, N, (u, v, o) => {
        const blot = A.fbm(u, v, 3, 5), fine = B.fbm(u, v, 48, 3), pores = C.n(u * 260, v * 260, 260);
        // each 4' x 8' plywood panel left its own tone and the imprint of its face grain (running along the panel)
        const pu = Math.floor(u * 2), pv = Math.floor(v), pid = pu + pv * 7;
        const ptone = (((Math.imul(pid + 17, 2654435761) >>> 0) % 1000) / 1000 - 0.5) * 0.06;
        const grain = B.n(u * 6 + 0.3 * A.n(u * 3, v * 40, 40), v * 90, 90);
        const streak = smooth(0.6, 0.95, C.fbm(u * 0.5, v * 4, 4, 3)) * 0.05;   // form-release / curing streaks running down
        let L = 0.40 + 0.09 * blot + 0.025 * fine + ptone + 0.018 * grain - streak;
        let h = 0.3 * fine + 0.15 * blot + 0.12 * grain;
        // form panel joints (thin raised fins), every 4 ft across, 8 ft up
        const ju = Math.abs(((u * 2) % 1) - 0.5) * 2, jv = Math.abs((v % 1) - 0.5) * 2;
        const fin = Math.max(smooth(0.994, 1, ju), smooth(0.994, 1, jv));
        L = lerp(L, 0.36, fin * 0.7); h += fin * 0.8;
        // tie holes: 1" cones at 2 ft grid, offset 1 ft from joints
        const tu = (u * 4 + 0.5) % 1 - 0.5, tv = (v * 4 + 0.5) % 1 - 0.5, tr = Math.hypot(tu, tv) * 8;   // 8 ft tile -> per 2 ft cell; radius in feet
        const hole = 1 - smooth(0.035, 0.05, tr);
        L = lerp(L, 0.16, hole); h -= hole * 2;
        // bug holes (small air voids)
        if (pores > 0.82) { L *= 0.75; h -= 0.6; }
        o[0] = L * 1.0; o[1] = L * 0.99; o[2] = L * 0.96; o[3] = h;
      }, 2.2);
    case 'concrete_slab': // steel-trowelled slab: tile 10 ft
      return bake(kind, N, (u, v, o) => {
        const blot = A.fbm(u, v, 4, 5), swirl = B.fbm(u + 0.1 * A.n(u * 6, v * 6, 6), v, 20, 3), fine = C.fbm(u, v, 90, 2);
        // steel-trowelled: blotched cure, trowel swirls, the burnish of foot traffic, shrinkage cracks along a 10 ft joint pattern
        const crack = smooth(0.985, 1, 1 - Math.abs(B.n(u * 3 + 0.2 * A.n(u * 9, v * 9, 9), v * 3, 3) - 0.5) * 2) * 0.05;
        const L = 0.36 + 0.10 * blot + 0.03 * swirl + 0.012 * fine - crack;
        o[0] = L * 1.0; o[1] = L * 0.985; o[2] = L * 0.95; o[3] = 0.15 * swirl + 0.1 * fine;
      }, 1.0);
    case 'cmu': // 8" x 8" x 16" units, 3/8" joints; tile = 4 ft (3 units) x 4 ft (6 courses)
      return bake(kind, N, (u, v, o) => {
        const course = Math.floor(v * 6), off = (course % 2) * 0.5, bu = (u * 3 + off) % 1, bv = (v * 6) % 1;
        const jw = (0.375 / 16), jh = (0.375 / 8);
        const jx = Math.min(bu, 1 - bu) < jw / 2, jy = Math.min(bv, 1 - bv) < jh / 2;
        const unit = Math.floor(u * 3 + off) + course * 7;
        const tone = ((Math.imul(unit + 11, 2654435761) >>> 0) % 1000) / 1000;
        const grain = A.fbm(u, v, 64, 3), speck = B.n(u * 400, v * 400, 400);
        let L = 0.33 + 0.05 * (tone - 0.5) + 0.04 * grain + (speck > 0.7 ? -0.05 : 0);
        let h = 0.4 + 0.35 * grain;
        if (jx || jy) { L = 0.27 + 0.02 * grain; h = -0.4; }
        o[0] = L; o[1] = L * 0.99; o[2] = L * 0.965; o[3] = h;
      }, 3.0);
    case 'paint': // flat latex over gypsum or block: tile 4 ft
      return bake(kind, N, (u, v, o) => {
        const s = A.fbm(u, v, 40, 3), r = B.fbm(u, v, 6, 3);
        const L = 0.74 + 0.012 * s + 0.01 * r;
        o[0] = L; o[1] = L * 0.985; o[2] = L * 0.95; o[3] = 0.25 * s;
      }, 0.6);
    case 'enamel': // baked white enamel (fixture housings): tile 2 ft
      return bake(kind, N, (u, v, o) => { const s = A.fbm(u, v, 30, 2); const L = 0.80 + 0.01 * s; o[0] = L; o[1] = L; o[2] = L * 0.97; o[3] = 0.05 * s; }, 0.3);
    case 'hm_door': // hollow-metal door, factory primer grey: tile 4 ft
      return bake(kind, N, (u, v, o) => { const s = A.fbm(u, v, 24, 3); const L = 0.42 + 0.015 * s; o[0] = L * 0.97; o[1] = L; o[2] = L * 1.02; o[3] = 0.1 * s; }, 0.4);
    case 'steel_primer': // red-oxide shop primer over mill scale: tile 4 ft
      return bake(kind, N, (u, v, o) => {
        const s = A.fbm(u, v, 8, 5), drip = B.fbm(u * 0.3, v * 3, 10, 3), wear = C.fbm(u, v, 30, 3);
        const k = 0.9 + 0.12 * s + 0.05 * drip; const bare = smooth(0.55, 0.7, wear) * 0.6;
        o[0] = lerp(0.22 * k, 0.07, bare); o[1] = lerp(0.065 * k, 0.065, bare); o[2] = lerp(0.04 * k, 0.06, bare); o[3] = 0.3 * s - bare * 0.3;
      }, 1.0);
    case 'steel_mill': // bare mill scale: tile 4 ft
      return bake(kind, N, (u, v, o) => {
        const s = A.fbm(u, v, 10, 5), rust = smooth(0.35, 0.75, B.fbm(u, v, 5, 4));
        const L = 0.075 + 0.02 * s;
        o[0] = lerp(L, 0.16, rust * 0.6); o[1] = lerp(L * 1.02, 0.08, rust * 0.6); o[2] = lerp(L * 1.05, 0.045, rust * 0.6); o[3] = 0.4 * s + 0.3 * rust;
      }, 1.0);
    case 'rock_schist': // Manhattan schist: dark grey, foliated (bands dipping), quartz lenses, mica glints. tile 12 ft
      return bake(kind, N, (u, v, o) => {
        const warp = A.fbm(u, v, 2, 4) * 0.35;
        const fol = Math.sin((v + 0.18 * u + warp) * 2 * Math.PI * 9 + 3 * B.fbm(u, v, 4, 3));
        const band = 0.5 + 0.5 * fol, crack = worley(u, v, 7, 91)[0];
        const qz = smooth(0.62, 0.78, C.fbm(u * 1, v * 1, 6, 4) + 0.15 * fol);
        const grain = A.fbm(u, v, 120, 2), mica = B.n(u * 700, v * 700, 700) > 0.86 ? 0.06 : 0;
        let r = 0.085 + 0.05 * band + 0.02 * grain, g = 0.088 + 0.048 * band + 0.02 * grain, b = 0.085 + 0.04 * band + 0.018 * grain;
        r = lerp(r, 0.42, qz * 0.7); g = lerp(g, 0.41, qz * 0.7); b = lerp(b, 0.39, qz * 0.7);
        const cr = 1 - smooth(0.0, 0.05, crack) ; r *= 1 - cr * 0.6; g *= 1 - cr * 0.6; b *= 1 - cr * 0.6;
        o[0] = r + mica; o[1] = g + mica; o[2] = b + mica * 1.1; o[3] = 0.6 * band + 0.5 * A.fbm(u, v, 9, 5) - cr * 1.2 + 0.2 * grain;
      }, 3.5);
    case 'soil_fill': // glacial fill / sandy soil with gravel: tile 6 ft
      return bake(kind, N, (u, v, o) => {
        const s = A.fbm(u, v, 6, 5), f = B.fbm(u, v, 80, 3), [d1] = worley(u, v, 40, 17);
        const stone = d1 < 0.28 && C.n(u * 40, v * 40, 40) > 0.25 ? 1 - d1 / 0.28 : 0;
        let r = 0.16 + 0.04 * s + 0.02 * f, g = 0.12 + 0.03 * s + 0.015 * f, b = 0.085 + 0.02 * s + 0.01 * f;
        const sv = 0.22 + 0.08 * C.n(u * 13, v * 13, 13);
        r = lerp(r, sv, stone > 0 ? 0.85 : 0); g = lerp(g, sv * 0.97, stone > 0 ? 0.85 : 0); b = lerp(b, sv * 0.92, stone > 0 ? 0.85 : 0);
        o[0] = r; o[1] = g; o[2] = b; o[3] = 0.4 * s + 0.3 * f + stone * 0.9;
      }, 3.0);
    case 'plywood': // fir plywood, 4 ft tile
      return bake(kind, N, (u, v, o) => {
        const w = A.fbm(u * 0.25, v * 6, 8, 3), ring = 0.5 + 0.5 * Math.sin((v * 40 + 6 * w) * Math.PI);
        const L = 0.36 + 0.08 * ring + 0.03 * B.fbm(u, v, 50, 2);
        o[0] = L * 1.0; o[1] = L * 0.78; o[2] = L * 0.52; o[3] = 0.2 * ring;
      }, 0.8);
  }
}
