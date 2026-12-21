// v2.7.14: the sound design made in code for Unreal (the user: "outside atmosphere, steps on varying materials like concrete, tile, metal, etc. Jumping /
// landing, sprinting vs walking"): nothing recorded, nothing downloaded.  Written as wave files by tools/unreal/sounds.ts.
//   groundStep   the feet on what is not metal (src/ui/synth.ts metalStep has the metal): a strike is the body's weight (a low thump whose pitch falls), the
//                shoe on the surface (short bursts of noise, each through its own band), the surface's own ring, a scuff as the sole turns on it, and on
//                loose ground its grains crushed one by one; the gaits put strikes and scuffs in time as the feet do
//   plateSound   a trench's cover, 4' x 2' of 1/4" checkered plate: lifted, laid on concrete, laid back on its gaskets over the hollow trench
//   ambience     loops without a seam: the wind, the city around, the air of an enclosed space
//   farSound     single things far off: car horns, a truck, a ship on the river, sparrows, gulls.  No sirens and no aircraft: the site stands on
//                the morning of September 11, 2001, and those would not be background
import type { Gait } from '../../src/ui/synth';

const TAU = 2 * Math.PI;
type Rnd = () => number;
export const rng = (seed: number): Rnd => { let s = (seed * 2654435761) >>> 0 || 1; const f = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 8; i++) f(); return f; };

/** a second-order filter (RBJ): 'lp', 'hp' or 'bp' (0 dB at its middle) */
class Biquad {
  private b0 = 0; private b1 = 0; private b2 = 0; private a1 = 0; private a2 = 0; private x1 = 0; private x2 = 0; private y1 = 0; private y2 = 0;
  constructor(private kind: 'lp' | 'hp' | 'bp', private sr: number, f: number, q = 0.707) { this.set(f, q); }
  set(f: number, q = 0.707) {
    const w = TAU * Math.min(f, this.sr * 0.46) / this.sr, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al;
    const [b0, b1, b2] = this.kind === 'lp' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : this.kind === 'hp' ? [(1 + c) / 2, -1 - c, (1 + c) / 2] : [al, 0, -al];
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = -2 * c / a0; this.a2 = (1 - al) / a0; return this;
  }
  run(x: number) { const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2; this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y; return y; }
}

// ------------------------------------------------------------------------------------------------------------------------------------- the feet
export type Ground = 'concrete' | 'stone' | 'gravel' | 'soil' | 'wood' | 'tile';
interface Surface {
  thump: [number, number, number];                    // Hz as it lands (falling by a third), level, seconds
  hits: [number, number, number, number][];           // the shoe on it: Hz, Q, level, seconds
  modes: [number, number, number][];                  // its own ring: Hz, level, seconds
  scuff: [number, number, number];                    // the sole turning: from Hz, to Hz, level
  grains: { n: number; f: [number, number]; level: number; tau: [number, number] } | null;   // loose stuff crushed under a full step
  dba: number;                                        // its walking step's loudness (the loudest 1/8 s, A-weighted, dB under full scale)
}
const SURFACES: Record<Ground, Surface> = {
  // a slab on the ground or on deck: a dry knock and a click, hardly any ring, dust under the sole
  concrete: { thump: [112, 0.42, 0.018], hits: [[300, 1.1, 1.0, 0.013], [780, 1.3, 1.0, 0.009], [1850, 1.2, 0.62, 0.0055], [4600, 0.8, 0.22, 0.003]], modes: [[196, 0.16, 0.026]], scuff: [1700, 6200, 0.10], grains: { n: 5, f: [2600, 7000], level: 0.05, tau: [0.0006, 0.002] }, dba: -29 },
  // bare rock: as hard, uneven: more scuff, some grit
  stone: { thump: [122, 0.34, 0.016], hits: [[390, 1.0, 1.0, 0.012], [1150, 1.3, 1.0, 0.007], [2900, 1.1, 0.55, 0.004]], modes: [], scuff: [1300, 5600, 0.20], grains: { n: 22, f: [1800, 6200], level: 0.12, tau: [0.0008, 0.003] }, dba: -29 },
  // crushed stone and ballast: the stones shift and grind on each other
  gravel: { thump: [98, 0.26, 0.022], hits: [[320, 0.8, 0.4, 0.018], [800, 0.8, 0.35, 0.012]], modes: [], scuff: [900, 5200, 0.22], grains: { n: 95, f: [700, 5600], level: 0.42, tau: [0.0012, 0.007] }, dba: -26.5 },
  // packed earth: a dull pat, a few crumbs
  soil: { thump: [86, 0.62, 0.026], hits: [[230, 0.8, 1.0, 0.020], [560, 0.8, 0.55, 0.013]], modes: [], scuff: [600, 2600, 0.16], grains: { n: 26, f: [500, 2400], level: 0.09, tau: [0.0015, 0.005] }, dba: -33 },
  // planks and plywood: hollow, it booms a little
  wood: { thump: [104, 0.42, 0.028], hits: [[420, 1.2, 1.0, 0.012], [1300, 1.2, 0.5, 0.006]], modes: [[118, 0.55, 0.060], [203, 0.6, 0.048], [347, 0.42, 0.034], [561, 0.24, 0.022], [912, 0.1, 0.014]], scuff: [1100, 4200, 0.10], grains: null, dba: -28.5 },
  // glazed tile on a mortar bed: a bright, short click that carries
  tile: { thump: [124, 0.24, 0.014], hits: [[520, 1.2, 0.7, 0.009], [1900, 1.8, 1.0, 0.006], [4300, 1.6, 0.6, 0.004], [7600, 1.0, 0.2, 0.0025]], modes: [[1370, 0.14, 0.014], [2660, 0.16, 0.011], [4120, 0.1, 0.008]], scuff: [2600, 8200, 0.08], grains: null, dba: -27.5 },
};
/** the feet in time: strikes [seconds, force, hardness 0 .. 1], scuffs [from, to seconds, level], the clothes' rustle; and how loud against the walk (dB) */
const GAITS: Record<Gait, { strikes: [number, number, number][]; scuffs: [number, number, number][]; cloth: number; dur: number; db: number }> = {
  walk: { strikes: [[0, 1, 0.6], [0.088, 0.42, 0.4]], scuffs: [[0.02, 0.10, 0.6], [0.30, 0.37, 0.28]], cloth: 0, dur: 0.46, db: 0 },              // heel, ball, the toe leaving
  run: { strikes: [[0, 1.35, 0.95], [0.029, 1.0, 0.8]], scuffs: [[0.03, 0.10, 0.9], [0.15, 0.21, 0.85]], cloth: 0.035, dur: 0.42, db: 5 },      // flat and hard, dug off again
  soft: { strikes: [[0, 0.5, 0.15], [0.12, 0.45, 0.1]], scuffs: [[0, 0.15, 1.1]], cloth: 0.02, dur: 0.36, db: -8 },                              // crouched: rolled down
  jump: { strikes: [[0, 0.5, 0.35], [0.075, 0.7, 0.55]], scuffs: [[0.0, 0.085, 1.5]], cloth: 0.07, dur: 0.42, db: -3 },                          // the push off the toes
  land: { strikes: [[0, 1.5, 0.85], [0.024, 1.35, 0.8], [0.115, 0.4, 0.4]], scuffs: [[0.02, 0.17, 1.1]], cloth: 0.06, dur: 0.6, db: 8.5 },          // both feet, the weight after them
};
/** one take at the rate sr, at its loudness */
export function groundStep(kind: Ground, gait: Gait, sr: number, seed: number): Float32Array {
  const S = SURFACES[kind], G = GAITS[gait], n = Math.ceil(G.dur * sr), d = new Float32Array(n), r = rng(seed * 97 + kind.length * 13 + kind.charCodeAt(0) + gait.charCodeAt(0) * 7);
  const vary = (v: number, by: number) => v * (1 - by + 2 * by * r());
  for (const [t0, force, hard] of G.strikes) {
    const i0 = Math.round(t0 === 0 ? 0 : vary(t0, 0.15) * sr), g = vary(force, 0.12), attack = 0.0003 + 0.0035 * (1 - hard) ** 2;
    // the weight: deeper and longer the harder it comes down
    const [f0, a0, tau0] = S.thump, f = vary(f0, 0.06) / (1 + 0.18 * Math.max(0, force - 1)), tau = tau0 * (0.8 + 0.5 * force); let ph = 0;
    for (let i = i0; i < n; i++) { const t = (i - i0) / sr, e = Math.exp(-t / tau); if (e < 1e-4) break; ph += TAU * f * (0.67 + 0.33 * Math.exp(-t / 0.012)) / sr; d[i] += g * a0 * e * Math.min(1, t / 0.0012) * Math.sin(ph); }
    // the shoe on it
    for (const [hf, q, a, ht] of S.hits) {
      const F = new Biquad('bp', sr, vary(hf, 0.1), q), dull = hard ** (Math.max(0, Math.log2(hf / 400)) * 0.7), amp = g * vary(a, 0.2) * dull * Math.sqrt(q) * 3.2, tt = ht * (1.5 - 0.5 * hard);
      for (let i = i0; i < n; i++) { const t = (i - i0) / sr, e = Math.exp(-t / tt); if (e < 1e-4) break; d[i] += amp * e * Math.min(1, t / attack) * F.run(r() * 2 - 1); }
    }
    for (const [mf, a, mt] of S.modes) { const w = TAU * vary(mf, 0.03) / sr, p = TAU * r(), amp = g * vary(a, 0.25) * (0.5 + 0.5 * hard); for (let i = i0; i < n; i++) { const t = (i - i0) / sr, e = Math.exp(-t / mt); if (e < 1e-4) break; d[i] += amp * e * Math.min(1, t / 0.0008) * Math.sin(w * (i - i0) + p); } }
    // its loose stuff: each grain its own small click, most of them as the weight comes on
    if (S.grains) for (let k = 0, m = Math.round(S.grains.n * Math.min(1.8, force)); k < m; k++) {
      const at = i0 + Math.round((0.004 + 0.11 * r() ** 1.7) * sr), gf = S.grains.f[0] * (S.grains.f[1] / S.grains.f[0]) ** r(), gt = S.grains.tau[0] + (S.grains.tau[1] - S.grains.tau[0]) * r(), amp = g * S.grains.level * (0.15 + 0.85 * r() ** 2.2), w = TAU * gf / sr, p = TAU * r();
      for (let i = at; i < n; i++) { const t = (i - at) / sr, e = Math.exp(-t / gt); if (e < 1e-3) break; d[i] += amp * e * Math.min(1, t * 6000) * (0.6 * Math.sin(w * (i - at) + p) + 0.6 * (r() * 2 - 1)); }
    }
  }
  // the sole turning on it: rough noise, its roughness from slow random steps
  for (const [a, b, lv] of G.scuffs) {
    const i0 = Math.round(vary(a, 0.1) * sr), i1 = Math.min(n, Math.round(vary(b, 0.1) * sr)), H = new Biquad('hp', sr, S.scuff[0]), L = new Biquad('lp', sr, S.scuff[1]); let rough = 0.5, aim = 0.5;
    for (let i = i0; i < i1; i++) { if ((i - i0) % 60 === 0) aim = r() ** 1.5; rough += 0.02 * (aim - rough); const u = (i - i0) / (i1 - i0); d[i] += lv * S.scuff[2] * 2.4 * Math.sin(Math.PI * u) ** 1.3 * (0.25 + 1.2 * rough) * L.run(H.run(r() * 2 - 1)); }
  }
  if (G.cloth) { const F = new Biquad('bp', sr, 2300, 0.7), i1 = Math.round(0.24 * sr); for (let i = 0; i < Math.min(i1, n); i++) d[i] += G.cloth * Math.sin(Math.PI * i / i1) ** 2 * 3 * F.run(r() * 2 - 1); }
  finish(d, 0.5, sr, 1.2);
  return toLoudness(d, sr, S.dba + G.db, 0.7);
}
/** a take to its peak, its loudest moments a little rounded (as a microphone's would be), its end let down to nothing */
function finish(d: Float32Array, peak: number, sr: number, drive = 0) {
  let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v)); const T = drive ? Math.tanh(drive) : 1, n = d.length;
  for (let i = 0; i < n; i++) { const v = d[i] / (pk || 1); d[i] = peak * (drive ? Math.tanh(drive * v) / T : v) * Math.min(1, (n - i) / (0.02 * sr)); }
  return d;
}

/** the A-weighting (the ear's, IEC 61672) as a filter at the rate sr: its analogue poles and zeros carried over by the bilinear transform */
export function aWeighted(x: ArrayLike<number>, sr: number): Float64Array {
  const y = Float64Array.from(x), pole = (f: number, zero: boolean) => { const w = TAU * f, k = 2 * sr, a = k + w, b = (w - k) / a, g0 = zero ? k / a : w / a, g1 = zero ? -k / a : w / a; let px = 0, py = 0; for (let i = 0; i < y.length; i++) { const v = g0 * y[i] + g1 * px - b * py; px = y[i]; y[i] = py = v; } };
  for (const f of [20.6, 20.6, 107.7, 737.9]) pole(f, true); for (const f of [12194, 12194]) pole(f, false);
  for (let i = 0; i < y.length; i++) y[i] *= 1.2589; return y;   // 0 dB at 1 kHz
}
/** the loudest 1/8 s, A-weighted, dB under full scale (all: over the whole of it) */
export function loudness(x: ArrayLike<number>, sr: number, all = false): number {
  const y = aWeighted(x, sr), m = all ? y.length : Math.round(sr / 8); let e = 0, top = 0;
  for (let i = 0; i < y.length; i++) { e += y[i] * y[i]; if (i >= m) e -= y[i - m] * y[i - m]; top = Math.max(top, e / m); }
  return 10 * Math.log10(top + 1e-14);
}
/** a take brought to a loudness, its peaks rounded under `most` */
export function toLoudness<T extends Float32Array | Float64Array>(d: T, sr: number, dba: number, most: number): T {
  const src = Float64Array.from(d); let g = 1;
  for (let k = 0; k < 6; k++) { for (let i = 0; i < d.length; i++) d[i] = most * Math.tanh(g * src[i] / most); g *= 10 ** ((dba - loudness(d, sr)) / 20); }
  return d;
}

// ------------------------------------------------------------------------------------------------------------------------- a trench's cover plate
export type Plate = 'lift' | 'set' | 'home';
export function plateSound(what: Plate, sr: number): Float32Array {
  const n = Math.ceil((what === 'lift' ? 0.9 : 1.5) * sr), d = new Float32Array(n), r = rng(what.length * 41 + 5);
  // 1/4" plate, 4' x 2'-2": low bending modes, many and close
  const MODES = [47, 71, 112, 158, 214, 287, 372, 486, 640, 845, 1130, 1520, 2080, 2900, 4100];
  const ring = (t0: number, g: number, tau: number, bright: number) => {
    const i0 = Math.round(t0 * sr);
    MODES.forEach((f0, k) => { const f = f0 * (0.97 + 0.06 * r()), a = g * (0.5 + 0.7 * r()) * bright ** (k / 3), tt = tau * (1 - 0.052 * k), w = TAU * f / sr, p = TAU * r(); for (let i = i0; i < n; i++) { const t = (i - i0) / sr, e = Math.exp(-t / tt); if (e < 1e-4) break; d[i] += a * e * Math.min(1, t * 3000) * Math.sin(w * (i - i0) + p); } });
  };
  const slap = (t0: number, g: number, f: number, tau: number) => { const i0 = Math.round(t0 * sr), F = new Biquad('bp', sr, f, 0.7); for (let i = i0; i < n; i++) { const t = (i - i0) / sr, e = Math.exp(-t / tau); if (e < 1e-4) break; d[i] += g * e * Math.min(1, t * 2000) * 2.2 * F.run(r() * 2 - 1); } };
  const thump = (t0: number, g: number, f: number, tau: number) => { const i0 = Math.round(t0 * sr); for (let i = i0; i < n; i++) { const t = (i - i0) / sr, e = Math.exp(-t / tau); if (e < 1e-4) break; d[i] += g * e * Math.min(1, t * 900) * Math.sin(TAU * f * t); } };
  const scrape = (a: number, b: number, g: number) => { const i0 = Math.round(a * sr), i1 = Math.round(b * sr), F = new Biquad('bp', sr, 1900, 1.1), H = new Biquad('bp', sr, 4300, 1.4); let y = 0.5, aim = 0.5; for (let i = i0; i < i1; i++) { if ((i - i0) % 90 === 0) aim = r() ** 2; y += 0.015 * (aim - y); const x = r() * 2 - 1; d[i] += g * Math.sin(Math.PI * (i - i0) / (i1 - i0)) * (0.2 + 1.4 * y) * (F.run(x) + 0.6 * H.run(x)); } };
  if (what === 'lift') { scrape(0, 0.2, 0.9); slap(0.03, 0.5, 1500, 0.01); ring(0.03, 0.12, 0.22, 0.8); ring(0.19, 0.28, 0.3, 0.72); scrape(0.2, 0.3, 0.35); }   // got hold of, prised out of its frame, free
  else if (what === 'set') { slap(0, 0.9, 1700, 0.009); ring(0, 0.4, 0.12, 0.86); thump(0.055, 1.5, 62, 0.055); slap(0.055, 1.7, 700, 0.02); ring(0.055, 0.6, 0.11, 0.8); ring(0.118, 0.22, 0.08, 0.86); ring(0.156, 0.12, 0.06, 0.88); scrape(0.16, 0.26, 0.2); }   // one edge, then flat on the concrete, chattering still
  else { slap(0, 0.6, 1100, 0.01); ring(0, 0.28, 0.13, 0.7); thump(0.06, 1.7, 49, 0.12); slap(0.06, 0.9, 420, 0.03); ring(0.06, 0.5, 0.17, 0.62); ring(0.13, 0.12, 0.09, 0.7); }   // on to its rubber, the trench booming under it
  finish(d, 0.5, sr, 1.3);
  return toLoudness(d, sr, what === 'lift' ? -26 : what === 'set' ? -21.5 : -25, 0.7);
}

// -------------------------------------------------------------------------------------------------------------------------------- the atmosphere
/** a loop of `sec` seconds without a seam: made `over` seconds longer, the extra laid over its start (each way at equal power) */
function loop(sr: number, sec: number, over: number, make: (n: number, r: Rnd) => [Float32Array, Float32Array], seed: number): [Float32Array, Float32Array] {
  const n = Math.round(sec * sr), m = Math.round(over * sr), src = make(n + m, rng(seed));
  return src.map(c => { const o = c.slice(0, n); for (let i = 0; i < m; i++) { const a = i / m * Math.PI / 2; o[i] = c[i] * Math.sin(a) + c[n + i] * Math.cos(a); } return o; }) as [Float32Array, Float32Array];
}
/** a slow wandering, 0 .. 1, about `sec` seconds from one mind to the next */
const wander = (sr: number, sec: number, r: Rnd) => { let a = r(), b = r(), k = 0, len = Math.round(sec * sr * (0.6 + 0.8 * r())); return () => { if (k >= len) { a = b; b = r(); k = 0; len = Math.round(sec * sr * (0.6 + 0.8 * r())); } const u = k++ / len; return a + (b - a) * u * u * (3 - 2 * u); }; };
/** both ears to one loudness (A-weighted, over the whole loop) */
function toLevel(c: [Float32Array, Float32Array], sr: number, dba: number): [Float32Array, Float32Array] { const g = 10 ** ((dba - 10 * Math.log10((10 ** (loudness(c[0], sr, true) / 10) + 10 ** (loudness(c[1], sr, true) / 10)) / 2)) / 20); for (const x of c) for (let i = 0; i < x.length; i++) x[i] = Math.max(-0.99, Math.min(0.99, x[i] * g)); return c; }
function toRms(c: [Float32Array, Float32Array], db: number): [Float32Array, Float32Array] { let e = 0; for (const x of c) for (const v of x) e += v * v; const g = 10 ** (db / 20) / Math.sqrt(e / (2 * c[0].length)); for (const x of c) for (let i = 0; i < x.length; i++) x[i] = Math.max(-0.99, Math.min(0.99, x[i] * g)); return c; }

export type Loop = 'wind' | 'city' | 'room';
export function ambience(what: Loop, sr: number): [Float32Array, Float32Array] {
  if (what === 'wind') return toLevel(loop(sr, 47, 5, (n, r) => {
    // a light north-westerly: gusts that come and go over several seconds; its pitch rises with its strength
    const L = new Float32Array(n), R = new Float32Array(n), slow = wander(sr, 6, r), quick = wander(sr, 1.4, r), side = wander(sr, 4, r);
    const ear = [0, 1].map(() => ({ b: new Biquad('bp', sr, 300, 0.6), b2: new Biquad('bp', sr, 900, 0.9), lo: new Biquad('lp', sr, 95), hp: new Biquad('hp', sr, 28), hi: new Biquad('hp', sr, 2600) }));
    let g = 0.4, s = 0.5;
    for (let i = 0; i < n; i++) {
      const u = 0.75 * slow() + 0.25 * quick(); g += 0.0004 * (u - g); s = side();
      if (i % 64 === 0) for (const e of ear) { e.b.set(170 * 2 ** (1.9 * g), 0.6); e.b2.set(620 * 2 ** (1.5 * g), 1.1); }
      const both = r() * 2 - 1;
      ear.forEach((e, k) => { const x = 0.6 * both + 0.8 * (r() * 2 - 1), pan = k ? 0.75 + 0.5 * s : 1.25 - 0.5 * s, y = pan * ((0.42 + 0.75 * g * g) * e.b.run(x) + 0.16 * g * g * e.b2.run(x) + 0.025 * g * g * e.hi.run(x)) + 0.6 * (0.5 + 0.6 * g) * e.hp.run(e.lo.run(x)); (k ? R : L)[i] = y; });
    }
    return [L, R];
  }, 11), sr, -37);
  if (what === 'city') return toLevel(loop(sr, 61, 6, (n, r) => {
    // the streets all round, a block or more off: the even roar of traffic, cars that come up out of it and go
    const L = new Float32Array(n), R = new Float32Array(n), a = wander(sr, 7, r), b = wander(sr, 4, r);
    const ear = [0, 1].map(() => ({ lo: new Biquad('lp', sr, 170), lo2: new Biquad('lp', sr, 320), hp: new Biquad('hp', sr, 38), mid: new Biquad('bp', sr, 720, 0.45) }));
    for (let i = 0; i < n; i++) { const both = r() * 2 - 1, u = 0.8 + 0.4 * a(), v = 0.7 + 0.6 * b(); ear.forEach((e, k) => { const x = 0.5 * both + 0.85 * (r() * 2 - 1); (k ? R : L)[i] = 1.5 * u * e.hp.run(e.lo2.run(e.lo.run(x))) + 0.14 * v * e.mid.run(x); }); }
    for (let c = 0, t = 0.5; ; c++) {
      t += 1.6 + 4.5 * r(); if (t * sr >= n) break;
      const len = 4 + 5 * r(), i0 = Math.round(t * sr), m = Math.round(len * sr), big = r() < 0.25, g = (big ? 0.42 : 0.24) * (0.5 + 0.8 * r()), dir = r() < 0.5 ? -1 : 1, F = new Biquad('bp', sr, 420, 0.7), T = new Biquad('lp', sr, big ? 240 : 330), e0 = big ? 44 + 14 * r() : 72 + 40 * r(); let ph = 0;
      for (let i = 0; i < m && i0 + i < n; i++) {
        const u = i / m, near = Math.exp(-(((u - 0.5) / 0.19) ** 2)), dop = 1 + 0.05 * Math.tanh((0.5 - u) * 9); if (i % 64 === 0) F.set((big ? 330 : 480) * dop * (0.8 + 0.5 * near), 0.7);
        ph += e0 * dop / sr; const saw = 2 * (ph % 1) - 1, y = g * near * (F.run(r() * 2 - 1) + 0.16 * T.run(saw)), pan = 0.5 + 0.42 * dir * (2 * u - 1); L[i0 + i] += y * Math.sqrt(1 - pan) * 1.41; R[i0 + i] += y * Math.sqrt(pan) * 1.41;
      }
    }
    return [L, R];
  }, 23), sr, -38);
  return toLevel(loop(sr, 37, 4, (n, r) => {
    // the air of a large closed concrete space: hardly there, a little of its own pitch
    const L = new Float32Array(n), R = new Float32Array(n), a = wander(sr, 8, r), ear = [0, 1].map(k => ({ lo: new Biquad('lp', sr, 130), hp: new Biquad('hp', sr, 30), m1: new Biquad('bp', sr, 61 + k, 5), m2: new Biquad('bp', sr, 187 + 3 * k, 7), air: new Biquad('bp', sr, 900, 0.4) }));
    for (let i = 0; i < n; i++) { const u = 0.85 + 0.3 * a(), both = r() * 2 - 1; ear.forEach((e, k) => { const x = 0.4 * both + 0.9 * (r() * 2 - 1); (k ? R : L)[i] = u * (e.hp.run(e.lo.run(x)) + 0.7 * e.m1.run(x) + 0.25 * e.m2.run(x) + 0.035 * e.air.run(x)); }); }
    return [L, R];
  }, 37), sr, -51);
}

/** an echo: early returns off the walls, then a tail of noise that dies away (t60 seconds) and dulls as it does; one for each ear, each of unit energy */
export function echoIR(sr: number, t60: number, bright: number, first: number, seed: number): [Float32Array, Float32Array] {
  const n = Math.ceil(t60 * 1.05 * sr), r = rng(seed);
  return [0, 1].map(() => {
    const d = new Float32Array(n), k = Math.log(1000) / t60; let y = 0, e2 = 0;
    for (let i = Math.round(first * sr); i < n; i++) { const t = i / sr, c = Math.min(0.95, bright * Math.exp(-t * 1.3 / t60) + 0.02); y += c * ((r() * 2 - 1) - y); d[i] = y * Math.exp(-k * t) * Math.min(1, (t - first) / 0.03) / Math.sqrt(c); }
    for (let j = 0; j < 9; j++) { const at = Math.round((first + 0.055 * r() ** 1.3) * sr); const g = (r() < 0.5 ? -1 : 1) * 2.6 * (1 - 0.07 * j); for (let i = 0; i < 24; i++) d[at + i] += g * Math.exp(-i / 5); }
    for (const v of d) e2 += v * v; const g = 1 / Math.sqrt(e2); for (let i = 0; i < n; i++) d[i] *= g; return d;
  }) as [Float32Array, Float32Array];
}

/** one thing far off, dry (the streets' echo laid on it by sounds.ts) */
export type Far = 'horn' | 'truck' | 'ship' | 'sparrow' | 'gull';
export const FAR: Record<Far, { takes: number; dba: number; wet: number }> = { horn: { takes: 4, dba: -37, wet: 1.1 }, truck: { takes: 2, dba: -41, wet: 0.5 }, ship: { takes: 1, dba: -38, wet: 0.9 }, sparrow: { takes: 4, dba: -40, wet: 0.35 }, gull: { takes: 3, dba: -40, wet: 0.6 } };
export function farSound(what: Far, take: number, sr: number): Float32Array {
  const r = rng(take * 53 + what.charCodeAt(0) * 3 + what.length), out: Float32Array = new Float32Array(Math.ceil({ horn: 1.6, truck: 7, ship: 5.2, sparrow: 1.3, gull: 2.8 }[what] * sr)), n = out.length;
  const tone = (a: number, b: number, f: (u: number) => number, amp: (u: number) => number, harm: number[]) => { const i0 = Math.round(a * sr), i1 = Math.min(n, Math.round(b * sr)); let ph = 0; for (let i = i0; i < i1; i++) { const u = (i - i0) / (i1 - i0); ph += f(u) / sr; let y = 0; for (let h = 0; h < harm.length; h++) y += harm[h] * Math.sin(TAU * ph * (h + 1)); out[i] += amp(u) * y; } };
  const filter = (F: Biquad[]) => { for (let i = 0; i < n; i++) { let y = out[i]; for (const f of F) y = f.run(y); out[i] = y; } };
  if (what === 'horn') {
    const [f1, f2] = [[415, 521], [349, 440], [392, 494], [466, 466]][(take - 1) % 4], beeps = [[[0, 0.42]], [[0, 0.14], [0.27, 0.75]], [[0, 0.22]], [[0, 0.95]]][(take - 1) % 4], H = Array.from({ length: 12 }, (_, k) => (k % 2 ? 0.7 : 1) / (k + 1) ** 0.75);
    for (const [a, b] of beeps) for (const f of f1 === f2 ? [f1] : [f1, f2]) tone(a, b, u => f * (1 - 0.012 * Math.exp(-u * 20)), u => Math.min(1, u * (b - a) / 0.018, (1 - u) * (b - a) / 0.04), H);
    filter([new Biquad('lp', sr, 1500), new Biquad('hp', sr, 260)]);   // (a few blocks off: the air and the corners take the top)
  } else if (what === 'truck') {
    const E = new Biquad('lp', sr, 210), N = new Biquad('bp', sr, 460, 0.6), B = new Biquad('hp', sr, 2600); let ph = 0;
    for (let i = 0; i < n; i++) { const t = i / sr, u = t / (n / sr), near = Math.exp(-(((u - 0.45) / 0.24) ** 2)), f = t < 2.6 ? 33 + 9 * t : 40 + 5.5 * (t - 2.6); ph += f / sr; const p = 2 * (ph % 1) - 1, y = r() * 2 - 1; out[i] = near * (2.2 * E.run(p + 0.4 * (2 * ((ph * 0.5) % 1) - 1)) + 0.55 * N.run(y)) + (take === 2 && t > 5.1 && t < 5.55 ? 0.1 * Math.sin(Math.PI * (t - 5.1) / 0.45) * B.run(y) : 0); }
  } else if (what === 'ship') {
    const H = [1, 0.8, 0.62, 0.45, 0.3, 0.2, 0.12]; for (const f of [92.5, 138.6]) tone(0, 4.3, u => f * (1 - 0.03 * Math.exp(-u * 18)), u => Math.min(1, u * 4.3 / 0.5, (1 - u) * 4.3 / 0.7), H);
    filter([new Biquad('lp', sr, 420)]);
  } else if (what === 'sparrow') {
    const m = 2 + Math.floor(4 * r()); let t = 0.02; for (let k = 0; k < m; k++) { const len = 0.045 + 0.05 * r(), f = 3300 + 1500 * r(), up = r() < 0.5 ? 1 : -1, bend = 0.12 + 0.15 * r(), a = 0.5 + 0.5 * r(); tone(t, t + len, u => f * (1 + up * bend * Math.sin(Math.PI * u)), u => a * Math.sin(Math.PI * u) ** 0.8, [1, 0.12]); t += len + 0.06 + 0.14 * r(); }
  } else {
    const m = 3 + Math.floor(3 * r()); let t = 0.02; const f0 = 880 + 160 * r(); for (let k = 0; k < m && t < 2.4; k++) { const len = (k ? 0.24 : 0.42) * (0.85 + 0.3 * r()), f = f0 * (1 - 0.03 * k); tone(t, t + len, u => f * (1 + 0.55 * Math.sin(Math.PI * Math.min(1, u * 1.35)) ** 1.2 + 0.012 * Math.sin(TAU * 38 * u * len)), u => Math.sin(Math.PI * u) ** 0.7 * (0.85 + 0.15 * Math.sin(TAU * 61 * u * len)), [0.7, 1, 0.55, 0.32, 0.16]); t += len + 0.05 + 0.09 * r(); }
    filter([new Biquad('hp', sr, 500), new Biquad('lp', sr, 4200)]);
  }
  return out;
}
