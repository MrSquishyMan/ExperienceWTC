// Procedural surface textures, generated off the main thread when a level loads (v2.0.24: physically based):
//   albedo  rgb = base colour (sRGB), a = cavity / ambient occlusion of the surface's own relief (linear, 1 = open)
//   normal  rgb = tangent-space normal, a = roughness (perceptual, 0 mirror .. 1 matte)
// Every texture tiles seamlessly (periodic noise) and covers a known real size (MatDef.scale, feet), so its features are at true scale.
export interface TexOut { name: string; size: number; albedo: Uint8Array; normal: Uint8Array; avgLinear: [number, number, number] }
export type TexKind = 'concrete_cip' | 'concrete_slab' | 'cmu' | 'paint' | 'steel_primer' | 'steel_mill' | 'rock_schist' | 'soil_fill' | 'plywood' | 'enamel' | 'hm_door' | 'checker_plate';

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

/** fill per pixel: out = r, g, b (linear), height (for the normal map and the cavity), roughness (0..1), occlusion (1 = none) */
type Px = (u: number, v: number, out: Float32Array) => void;

/** periodic box blur of a height field (radius r texels), for the cavity term */
function blurWrap(h: Float32Array, N: number, r: number): Float32Array {
  const t = new Float32Array(N * N), o = new Float32Array(N * N), w = 2 * r + 1;
  for (let y = 0; y < N; y++) { let s = 0; for (let k = -r; k <= r; k++) s += h[y * N + ((k + N) % N)]; for (let x = 0; x < N; x++) { t[y * N + x] = s / w; s += h[y * N + ((x + r + 1) % N)] - h[y * N + ((x - r + N) % N)]; } }
  for (let x = 0; x < N; x++) { let s = 0; for (let k = -r; k <= r; k++) s += t[((k + N) % N) * N + x]; for (let y = 0; y < N; y++) { o[y * N + x] = s / w; s += t[((y + r + 1) % N) * N + x] - t[((y - r + N) % N) * N + x]; } }
  return o;
}

/**
 * bake one material. bump: height units per texel -> slope (at 1024 px; scaled with N so the relief keeps its real depth);
 * cav: how strongly hollows in the relief darken (the occlusion of the surface's own small-scale shape).
 */
function bake(name: string, N: number, px: Px, bump: number, cav = 0.5): TexOut {
  const albedo = new Uint8Array(N * N * 4), normal = new Uint8Array(N * N * 4), hgt = new Float32Array(N * N), rough = new Float32Array(N * N), occ = new Float32Array(N * N);
  const o = new Float32Array(6), lin = new Float32Array(N * N * 3);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    o[4] = 0.8; o[5] = 1;
    px((x + 0.5) / N, (y + 0.5) / N, o);
    const j = y * N + x; lin[j * 3] = o[0]; lin[j * 3 + 1] = o[1]; lin[j * 3 + 2] = o[2]; hgt[j] = o[3]; rough[j] = o[4]; occ[j] = o[5];
  }
  // cavity: below the local mean = in a hollow (radius ~ 1/128 of the tile)
  const mean = blurWrap(hgt, N, Math.max(1, Math.round(N / 128)));
  const bmp = bump * (N / 1024);
  let sr = 0, sg = 0, sb = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const j = y * N + x, i = j * 4;
    const ao = Math.max(0.35, Math.min(1, 1 + cav * (hgt[j] - mean[j]))) * occ[j];
    const r = lin[j * 3], g = lin[j * 3 + 1], b = lin[j * 3 + 2];
    albedo[i] = Math.round(toS(r) * 255); albedo[i + 1] = Math.round(toS(g) * 255); albedo[i + 2] = Math.round(toS(b) * 255); albedo[i + 3] = Math.round(ao * 255);
    sr += r * ao; sg += g * ao; sb += b * ao;
    const hx = hgt[y * N + ((x + 1) % N)] - hgt[y * N + ((x - 1 + N) % N)];
    const hy = hgt[((y + 1) % N) * N + x] - hgt[((y - 1 + N) % N) * N + x];
    let nx = -hx * bmp, ny = -hy * bmp, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    normal[i] = Math.round((nx * 0.5 + 0.5) * 255); normal[i + 1] = Math.round((ny * 0.5 + 0.5) * 255); normal[i + 2] = Math.round((nz * 0.5 + 0.5) * 255);
    normal[i + 3] = Math.round(sat(rough[j]) * 255);
  }
  const n2 = N * N;
  return { name, size: N, albedo, normal, avgLinear: [sr / n2, sg / n2, sb / n2] };
}
const hash = (a: number, b = 0) => (((Math.imul(a + 17, 2654435761) ^ Math.imul(b + 5, 40503)) >>> 0) % 100000) / 100000;

export function generate(kind: TexKind, N: number, seed: number): TexOut {
  const A = new Noise(seed), B = new Noise(seed * 7 + 3), C = new Noise(seed * 13 + 5), D = new Noise(seed * 29 + 11);
  switch (kind) {
    case 'concrete_cip': // cast-in-place, plywood forms: tile = 8 ft x 8 ft; panel joints at 4' x 8', snap-tie holes at 2'-0" o.c.
      return bake(kind, N, (u, v, o) => {
        const blot = A.fbm(u, v, 3, 5), fine = B.fbm(u, v, 48, 4), pores = C.n(u * 260, v * 260, 260), sand = D.n(u * 900, v * 900, 900);
        const pu = Math.floor(u * 2), pv = Math.floor(v), pid = pu + pv * 7;
        const ptone = (hash(pid) - 0.5) * 0.07;
        const grain = B.n(u * 6 + 0.3 * A.n(u * 3, v * 40, 40), v * 90, 90);
        const streak = smooth(0.55, 0.95, C.fbm(u * 0.5, v * 4, 4, 3)) * 0.06;           // curing / rain streaks running down
        const efflo = smooth(0.62, 0.85, D.fbm(u, v * 0.5, 5, 4)) * 0.05;                 // lighter efflorescence blooms
        let L = 0.40 + 0.09 * blot + 0.03 * fine + ptone + 0.02 * grain - streak + efflo + 0.012 * sand;
        let h = 0.3 * fine + 0.15 * blot + 0.12 * grain + 0.08 * sand, R = 0.9 - 0.06 * grain;
        const ju = Math.abs(((u * 2) % 1) - 0.5) * 2, jv = Math.abs((v % 1) - 0.5) * 2;
        const fin = Math.max(smooth(0.994, 1, ju), smooth(0.994, 1, jv));
        L = lerp(L, 0.33, fin * 0.7); h += fin * 0.8;
        const tu = (u * 4 + 0.5) % 1 - 0.5, tv = (v * 4 + 0.5) % 1 - 0.5, tr = Math.hypot(tu, tv) * 8;
        const hole = 1 - smooth(0.035, 0.05, tr);
        L = lerp(L, 0.13, hole); h -= hole * 2;
        if (pores > 0.8) { L *= 0.7; h -= 0.7; }
        o[0] = L * 1.0; o[1] = L * 0.985; o[2] = L * 0.95; o[3] = h; o[4] = R;
      }, 2.4, 0.8);
    case 'concrete_slab': // steel-trowelled slab: tile 10 ft; the burnished trowel arcs are glossier than the rest
      return bake(kind, N, (u, v, o) => {
        const blot = A.fbm(u, v, 4, 5), swirl = B.fbm(u + 0.1 * A.n(u * 6, v * 6, 6), v, 20, 3), fine = C.fbm(u, v, 90, 2);
        const arc = 0.5 + 0.5 * Math.sin(2 * Math.PI * (Math.hypot(((u * 14) % 1) - 0.5, ((v * 14) % 1) - 0.2) * 3 + 0.4 * A.n(u * 7, v * 7, 7)));
        const crack = smooth(0.985, 1, 1 - Math.abs(B.n(u * 3 + 0.2 * A.n(u * 9, v * 9, 9), v * 3, 3) - 0.5) * 2) * 0.06;
        const stain = smooth(0.6, 0.9, D.fbm(u, v, 3, 4)) * 0.05;
        const L = 0.37 + 0.10 * blot + 0.03 * swirl + 0.012 * fine - crack - stain;
        o[0] = L * 1.0; o[1] = L * 0.985; o[2] = L * 0.95; o[3] = 0.15 * swirl + 0.1 * fine - crack * 6;
        o[4] = 0.5 + 0.18 * blot + 0.12 * (1 - arc) * 0.6 + stain * 2;
      }, 1.0, 0.5);
    case 'cmu': // 8" x 8" x 16" units, 3/8" concave joints; tile = 4 ft (3 units) x 4 ft (6 courses)
      return bake(kind, N, (u, v, o) => {
        const course = Math.floor(v * 6), off = (course % 2) * 0.5, bu = (u * 3 + off) % 1, bv = (v * 6) % 1;
        const jw = (0.375 / 16), jh = (0.375 / 8);
        const dx = Math.min(bu, 1 - bu) / (jw / 2), dy = Math.min(bv, 1 - bv) / (jh / 2), dj = Math.min(dx, dy);
        const unit = Math.floor(u * 3 + off) + course * 7;
        const tone = hash(unit, 3);
        const grain = A.fbm(u, v, 64, 3), speck = B.n(u * 400, v * 400, 400), agg = C.n(u * 600, v * 600, 600);
        let L = 0.33 + 0.05 * (tone - 0.5) + 0.04 * grain + (speck > 0.7 ? -0.06 : 0) + (agg > 0.75 ? 0.04 : 0);
        let h = 0.4 + 0.35 * grain + 0.2 * agg;
        if (dj < 1) { L = 0.28 + 0.02 * grain; h = -0.4 - 0.3 * Math.cos(dj * Math.PI / 2); }
        o[0] = L; o[1] = L * 0.99; o[2] = L * 0.965; o[3] = h; o[4] = 0.92;
      }, 3.0, 0.9);
    case 'paint': // flat latex over gypsum or block: tile 4 ft (roller stipple)
      return bake(kind, N, (u, v, o) => {
        const s = A.fbm(u, v, 40, 3), r = B.fbm(u, v, 6, 3), st = C.n(u * 500, v * 500, 500);
        const L = 0.74 + 0.012 * s + 0.01 * r;
        o[0] = L; o[1] = L * 0.985; o[2] = L * 0.95; o[3] = 0.25 * s + 0.15 * st; o[4] = 0.78 + 0.05 * s;
      }, 0.6, 0.3);
    case 'enamel': // baked white enamel (fixture housings): tile 2 ft
      return bake(kind, N, (u, v, o) => { const s = A.fbm(u, v, 30, 2); const L = 0.80 + 0.01 * s; o[0] = L; o[1] = L; o[2] = L * 0.97; o[3] = 0.05 * s; o[4] = 0.22 + 0.04 * s; }, 0.3, 0.2);
    case 'hm_door': // hollow-metal door, factory primer grey: tile 4 ft
      return bake(kind, N, (u, v, o) => { const s = A.fbm(u, v, 24, 3); const L = 0.42 + 0.015 * s; o[0] = L * 0.97; o[1] = L; o[2] = L * 1.02; o[3] = 0.1 * s; o[4] = 0.45 + 0.08 * s; }, 0.4, 0.2);
    case 'steel_primer': // red-oxide shop primer (sprayed) over blast-cleaned plate, after weeks of weather on site: tile 4 ft
      return bake(kind, N, (u, v, o) => {
        // the paint film: orange-peel and spray tone, thin where the gun moved fast; mill scale grey-blue shows at worn arrises & scuffs
        const peel = C.n(u * 320, v * 320, 320), tone = A.fbm(u, v, 6, 5), pass = B.fbm(u * 0.25, v * 2, 8, 3);
        const thin = smooth(0.25, 0.75, D.fbm(u, v, 14, 4) + 0.2 * pass);
        const scuff = smooth(0.74, 0.84, C.fbm(u * 2, v * 0.6, 12, 4)) * smooth(0.4, 0.9, A.fbm(u, v, 40, 3) + 0.5) * 0.4;   // rare, faint
        // weather: rust blooms where the film is thin, runs of rust stain downward from them, dust settled on the upper parts
        const bloom = smooth(0.5, 0.78, B.fbm(u, v, 9, 5) + 0.3 * thin) * (0.6 + 0.4 * D.n(u * 90, v * 90, 90));
        const run = smooth(0.62, 0.9, A.fbm(u * 6, v * 0.35, 5, 4)) * smooth(0.3, 0.7, C.fbm(u * 8, v * 0.2, 6, 3));
        const dust = smooth(0.45, 0.85, D.fbm(u, v, 3, 4)) * 0.12;
        const k = 0.82 + 0.22 * tone + 0.05 * peel - 0.1 * thin + 0.08 * pass;
        let r = 0.165 * k, g = 0.030 * k, b = 0.019 * k;                  // red oxide primer (sRGB ~ 113, 48, 37)
        r = lerp(r, 0.16, thin * 0.25); g = lerp(g, 0.05, thin * 0.25); b = lerp(b, 0.04, thin * 0.25);
        r = lerp(r, 0.265, bloom * 0.7); g = lerp(g, 0.085, bloom * 0.7); b = lerp(b, 0.025, bloom * 0.7);   // orange-brown rust
        r = lerp(r, 0.15, run * 0.5); g = lerp(g, 0.05, run * 0.5); b = lerp(b, 0.022, run * 0.5);
        r = lerp(r, 0.055, scuff * 0.8); g = lerp(g, 0.058, scuff * 0.8); b = lerp(b, 0.062, scuff * 0.8);    // mill scale showing
        r = lerp(r, 0.21, dust); g = lerp(g, 0.17, dust); b = lerp(b, 0.13, dust);
        o[0] = r; o[1] = g; o[2] = b;
        // v2.0.29: the relief is the paint film's own orange peel only (a few thousandths of an inch): the broad tone, bloom and scuff
        // fields went into the normals before and read as hammered metal, with glints at every scale (the user's screenshots)
        o[3] = 0.05 * peel;
        o[4] = 0.64 + 0.03 * peel + 0.12 * bloom + 0.12 * dust;
      }, 0.5, 0.2);
    case 'steel_mill': // bare mill scale: blue-black, flaking to rust: tile 4 ft
      return bake(kind, N, (u, v, o) => {
        const s = A.fbm(u, v, 10, 5), rust = smooth(0.35, 0.75, B.fbm(u, v, 5, 4)), [f1, f2] = worley(u, v, 30, 7);
        const flake = smooth(0.0, 0.06, f2 - f1);
        const L = 0.06 + 0.02 * s;
        o[0] = lerp(L * 0.95, 0.17, rust * 0.6); o[1] = lerp(L * 1.0, 0.075, rust * 0.6); o[2] = lerp(L * 1.1, 0.04, rust * 0.6);
        o[3] = 0.4 * s + 0.3 * rust + 0.25 * flake; o[4] = lerp(0.45 + 0.1 * s, 0.85, rust);
      }, 1.2, 0.6);
    case 'checker_plate': // rolled floor plate, raised lugs 1 1/8" long at +-45 deg, alternating, 1 1/2" apart each way: tile 1 ft
      return bake(kind, N, (u, v, o) => {
        const K = 8, x = u * K, y = v * K, i = Math.floor(x), j = Math.floor(y), dx = x - i - 0.5, dy = y - j - 0.5, sg = (i + j) & 1 ? 1 : -1;
        const a = (dx + sg * dy) * 0.7071, b = (-sg * dx + dy) * 0.7071;           // along and across the lug (cells of 1 1/2")
        const e = Math.abs(a) / 0.40, hw = 0.125 * Math.sqrt(Math.max(0, 1 - e * e)), lug = e < 1 ? smooth(hw + 0.035, hw - 0.045, Math.abs(b)) : 0;
        const s = A.fbm(u, v, 10, 4), rust = smooth(0.3, 0.8, B.fbm(u, v, 5, 4)) * (1 - 0.8 * lug), wear = lug * (0.75 + 0.25 * C.fbm(u, v, 20, 2));
        const dirt = smooth(0.1, 0.5, D.fbm(u, v, 7, 3)) * (1 - lug);
        let L = 0.115 + 0.02 * s; L = lerp(L, 0.27, wear * 0.8); L *= 1 - 0.25 * dirt;
        o[0] = lerp(L, 0.13, rust * 0.35); o[1] = lerp(L, 0.08, rust * 0.35); o[2] = lerp(L * 1.02, 0.055, rust * 0.35);
        o[3] = 3.2 * lug + 0.08 * s; o[4] = lerp(0.72 + 0.1 * dirt, 0.3, wear);
      }, 1.6, 0.18);
    case 'rock_schist': // Manhattan schist: dark grey, foliated (bands dipping), quartz lenses, mica glints. tile 12 ft
      return bake(kind, N, (u, v, o) => {
        const warp = A.fbm(u, v, 2, 4) * 0.35;
        const fol = Math.sin((v + 0.18 * u + warp) * 2 * Math.PI * 9 + 3 * B.fbm(u, v, 4, 3));
        const band = 0.5 + 0.5 * fol, crack = worley(u, v, 7, 91)[0];
        const qz = smooth(0.62, 0.78, C.fbm(u * 1, v * 1, 6, 4) + 0.15 * fol);
        const grain = A.fbm(u, v, 120, 2), micaN = B.n(u * 700, v * 700, 700), mica = micaN > 0.86 ? 0.06 : 0;
        const wet = smooth(0.55, 0.8, D.fbm(u, v * 0.3, 4, 4));   // seepage darkening, glossy
        let r = 0.085 + 0.05 * band + 0.02 * grain, g = 0.088 + 0.048 * band + 0.02 * grain, b = 0.085 + 0.04 * band + 0.018 * grain;
        r = lerp(r, 0.42, qz * 0.7); g = lerp(g, 0.41, qz * 0.7); b = lerp(b, 0.39, qz * 0.7);
        const cr = 1 - smooth(0.0, 0.05, crack); r *= 1 - cr * 0.6; g *= 1 - cr * 0.6; b *= 1 - cr * 0.6;
        const wk = 1 - 0.35 * wet;
        o[0] = (r + mica) * wk; o[1] = (g + mica) * wk; o[2] = (b + mica * 1.1) * wk; o[3] = 0.6 * band + 0.5 * A.fbm(u, v, 9, 5) - cr * 1.2 + 0.2 * grain;
        o[4] = 0.78 - 0.4 * wet - (micaN > 0.86 ? 0.35 : 0) - 0.1 * qz;
      }, 3.5, 0.9);
    case 'soil_fill': // glacial fill / sandy soil with gravel and cobbles, tracked by machines: tile 6 ft
      return bake(kind, N, (u, v, o) => {
        const s = A.fbm(u, v, 6, 5), f = B.fbm(u, v, 80, 3), [d1] = worley(u, v, 40, 17), [g1] = worley(u, v, 140, 23);
        const stone = d1 < 0.2 && C.n(u * 40, v * 40, 40) > 0.55 ? 1 - d1 / 0.2 : 0;   // sparse cobbles in a sandy matrix
        const pebble = g1 < 0.2 && D.n(u * 140, v * 140, 140) > 0.45 ? 1 - g1 / 0.2 : 0;
        const track = smooth(0.7, 0.95, Math.abs(Math.sin((u + 0.08 * A.n(u * 3, v * 3, 3)) * 2 * Math.PI * 3))) * smooth(0.4, 0.7, C.fbm(u, v, 3, 3)) * 0.5;
        const damp = smooth(0.55, 0.85, D.fbm(u, v, 2, 4)) * 0.6;
        let r = 0.16 + 0.04 * s + 0.02 * f, g = 0.12 + 0.03 * s + 0.015 * f, b = 0.085 + 0.02 * s + 0.01 * f;
        const sv = 0.22 + 0.08 * C.n(u * 13, v * 13, 13), pv = 0.25 + 0.1 * B.n(u * 37, v * 37, 37);
        r = lerp(r, sv, stone > 0 ? 0.85 : 0); g = lerp(g, sv * 0.97, stone > 0 ? 0.85 : 0); b = lerp(b, sv * 0.92, stone > 0 ? 0.85 : 0);
        r = lerp(r, pv, pebble > 0 ? 0.7 : 0); g = lerp(g, pv * 0.96, pebble > 0 ? 0.7 : 0); b = lerp(b, pv * 0.9, pebble > 0 ? 0.7 : 0);
        const dk = 1 - 0.3 * damp; o[0] = r * dk; o[1] = g * dk; o[2] = b * dk;
        o[3] = 0.4 * s + 0.3 * f + stone * 0.9 + pebble * 0.5 - track; o[4] = 0.95 - 0.15 * damp - 0.15 * (stone > 0 ? 1 : 0);
      }, 3.0, 1.0);
    case 'plywood': // fir plywood, 4 ft tile
      return bake(kind, N, (u, v, o) => {
        const w = A.fbm(u * 0.25, v * 6, 8, 3), ring = 0.5 + 0.5 * Math.sin((v * 40 + 6 * w) * Math.PI);
        const L = 0.36 + 0.08 * ring + 0.03 * B.fbm(u, v, 50, 2);
        o[0] = L * 1.0; o[1] = L * 0.78; o[2] = L * 0.52; o[3] = 0.2 * ring; o[4] = 0.72 + 0.08 * ring;
      }, 0.8, 0.4);
  }
}

/** a large-scale variation map (grey, 0..1 around 0.5), sampled in world space to break up the tiling of every surface */
export function macroTex(N: number, seed: number): Uint8Array {
  // r, g: tone and roughness variation (two scales); v2.0.41 b, a: two blotch fields for dirt (MatDef.dirt), spotty at two scales
  const A = new Noise(seed), B = new Noise(seed * 3 + 1), C = new Noise(seed * 5 + 2), D = new Noise(seed * 7 + 3), d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, a = A.fbm(u, v, 4, 5), b = B.fbm(u, v, 16, 3), c = C.fbm(u, v, 6, 5), e = D.fbm(u, v, 20, 4), i = (y * N + x) * 4;
    d[i] = Math.round(sat(0.5 + 0.5 * a) * 255); d[i + 1] = Math.round(sat(0.5 + 0.5 * b) * 255);
    d[i + 2] = Math.round(sat(0.5 + 0.5 * c) * 255); d[i + 3] = Math.round(sat(0.5 + 0.5 * e) * 255);
  }
  return d;
}
