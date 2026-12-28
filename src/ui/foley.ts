// The feet's sounds, made in code for Unreal (v2.19.1; first in v2.7.14, out in v2.7.15: the user found them "like the hulk was clambering around").  Back at the user's word: "steps should be
// different per material, but again not insane like hulk sounds - subtle but very present".  So: the body's weight in a step a third of what it was, metal that rings half as long, everything 8 dB
// softer, a run and a landing only a little louder than a walk; each ground its own sound still.
//   groundStep   on what is not metal: a strike is the body's weight (a low thump whose pitch falls), the shoe on the surface (short bursts of noise, each through its own band), the surface's
//                own ring, a scuff as the sole turns on it, and on loose ground its grains crushed one by one; the gaits put strikes and scuffs in time as the feet do
//   metalStep    a grating, a stair's pan, a checkered plate, a beam, a rung: a few modes of each
// v2.19.12 (the user: "they still have that intense pounding sound ... it's the sound itself rather than volume. it's only a person so light steps at a reasonable volume is what we're after"): each step had been a knock, its
//   peak within 4 ms and 19 dB over its loudness.  Now a soft sole set down: it comes on over some 8 ms and rolls from heel to ball, hardly any weight under it, nothing below 170 Hz, more of the sole on
//   the ground than of the blow; 1.5 dB softer, a run and a landing closer to a walk.
// Written as wave files by tools/unreal/sounds.ts.
export type Gait = 'walk' | 'run' | 'soft' | 'land';
export type Underfoot = 'grate' | 'stair' | 'plate' | 'steel' | 'rung';
const WEIGHT = 0.06, RING = 0.42, SOLE = 0.007 /* s a strike takes to come on */, FLOOR_HZ = 170, SOFTER = -1.5 /* dB (v2.19.13, the user: the steps "even they could come up (and be deeper overall on the concrete)": 3 dB up) */;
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
  floor?: number;                                     // nothing under this, Hz (else FLOOR_HZ)
  thump: [number, number, number];                    // Hz as it lands (falling by a third), level, seconds
  hits: [number, number, number, number][];           // the shoe on it: Hz, Q, level, seconds
  modes: [number, number, number][];                  // its own ring: Hz, level, seconds
  scuff: [number, number, number];                    // the sole turning: from Hz, to Hz, level
  grains: { n: number; f: [number, number]; level: number; tau: [number, number] } | null;   // loose stuff crushed under a full step
  dba: number;                                        // its walking step's loudness (the loudest 1/8 s, A-weighted, dB under full scale)
}
const SURFACES: Record<Ground, Surface> = {
  // a slab on the ground or on deck: a dry knock and a click, hardly any ring, dust under the sole
  //   (v2.19.13: deeper: the sole's dull pat low down, less of the click; down to 90 Hz)
  concrete: { floor: 90, thump: [96, 1.1, 0.024], hits: [[150, 1.0, 6.5, 0.02], [300, 1.1, 2.4, 0.015], [700, 1.2, 0.42, 0.009], [1850, 1.1, 0.13, 0.0055], [4400, 0.8, 0.05, 0.003]], modes: [[128, 0.3, 0.03]], scuff: [900, 3600, 0.055], grains: { n: 5, f: [2600, 7000], level: 0.05, tau: [0.0006, 0.002] }, dba: -37.5 },
  // bare rock: as hard, uneven: more scuff, some grit
  stone: { thump: [122, 0.34, 0.016], hits: [[390, 1.0, 1.0, 0.012], [1150, 1.3, 1.0, 0.007], [2900, 1.1, 0.55, 0.004]], modes: [], scuff: [1300, 5600, 0.20], grains: { n: 22, f: [1800, 6200], level: 0.12, tau: [0.0008, 0.003] }, dba: -37.5 },
  // crushed stone and ballast: the stones shift and grind on each other
  gravel: { thump: [98, 0.26, 0.022], hits: [[320, 0.8, 0.4, 0.018], [800, 0.8, 0.35, 0.012]], modes: [], scuff: [900, 5200, 0.22], grains: { n: 95, f: [700, 5600], level: 0.42, tau: [0.0012, 0.007] }, dba: -35 },
  // packed earth: a dull pat, a few crumbs
  soil: { thump: [86, 0.62, 0.026], hits: [[230, 0.8, 1.0, 0.020], [560, 0.8, 0.55, 0.013]], modes: [], scuff: [600, 2600, 0.16], grains: { n: 26, f: [500, 2400], level: 0.09, tau: [0.0015, 0.005] }, dba: -41.5 },
  // planks and plywood: hollow, it booms a little
  wood: { thump: [104, 0.42, 0.028], hits: [[420, 1.2, 1.0, 0.012], [1300, 1.2, 0.5, 0.006]], modes: [[118, 0.55, 0.060], [203, 0.6, 0.048], [347, 0.42, 0.034], [561, 0.24, 0.022], [912, 0.1, 0.014]], scuff: [1100, 4200, 0.10], grains: null, dba: -37 },
  // glazed tile on a mortar bed: a bright, short click that carries
  tile: { thump: [124, 0.24, 0.014], hits: [[520, 1.2, 0.7, 0.009], [1900, 1.8, 1.0, 0.006], [4300, 1.6, 0.6, 0.004], [7600, 1.0, 0.2, 0.0025]], modes: [[1370, 0.14, 0.014], [2660, 0.16, 0.011], [4120, 0.1, 0.008]], scuff: [2600, 8200, 0.08], grains: null, dba: -36 },
};
/** the feet in time: strikes [seconds, force, hardness 0 .. 1], scuffs [from, to seconds, level], the clothes' rustle; and how loud against the walk (dB) */
const GAITS: Record<Gait, { strikes: [number, number, number][]; scuffs: [number, number, number][]; cloth: number; dur: number; db: number }> = {
  walk: { strikes: [[0, 0.8, 0.4], [0.075, 0.5, 0.3]], scuffs: [[0.01, 0.12, 1.3], [0.29, 0.37, 0.5]], cloth: 0, dur: 0.46, db: 0 },              // heel, ball, the toe leaving
  run: { strikes: [[0, 0.9, 0.55], [0.036, 0.75, 0.45]], scuffs: [[0.01, 0.10, 1.4], [0.15, 0.21, 1.0]], cloth: 0.035, dur: 0.42, db: 1.5 },      // flat and hard, dug off again
  soft: { strikes: [[0, 0.5, 0.15], [0.12, 0.45, 0.1]], scuffs: [[0, 0.15, 1.1]], cloth: 0.02, dur: 0.36, db: -6 },                              // crouched: rolled down
  land: { strikes: [[0, 1.05, 0.55], [0.03, 0.95, 0.5], [0.115, 0.4, 0.3]], scuffs: [[0.01, 0.17, 1.5]], cloth: 0.06, dur: 0.6, db: 3 },          // both feet, the weight after them
};
/** one take at the rate sr, at its loudness */
export function groundStep(kind: Ground, gait: Gait, sr: number, seed: number): Float32Array {
  const S = SURFACES[kind], G = GAITS[gait], n = Math.ceil(G.dur * sr), d = new Float32Array(n), r = rng(seed * 97 + kind.length * 13 + kind.charCodeAt(0) + gait.charCodeAt(0) * 7);
  const vary = (v: number, by: number) => v * (1 - by + 2 * by * r());
  for (const [t0, force, hard] of G.strikes) {
    const i0 = Math.round(t0 === 0 ? 0 : vary(t0, 0.15) * sr), g = vary(force, 0.12), attack = SOLE * (1.2 - 0.4 * hard);
    // the weight: deeper and longer the harder it comes down
    const [f0, a0, tau0] = S.thump, f = vary(f0, 0.06) / (1 + 0.18 * Math.max(0, force - 1)), tau = tau0 * (0.8 + 0.5 * force); let ph = 0;
    for (let i = i0; i < n; i++) { const t = (i - i0) / sr, e = Math.exp(-t / tau); if (e < 1e-4) break; ph += TAU * f * (0.67 + 0.33 * Math.exp(-t / 0.012)) / sr; d[i] += g * WEIGHT * a0 * e * Math.min(1, t / attack) * Math.sin(ph); }
    // the shoe on it
    for (const [hf, q, a, ht] of S.hits) {
      const F = new Biquad('bp', sr, vary(hf, 0.1), q), dull = hard ** (Math.max(0, Math.log2(hf / 400)) * 0.35) * Math.min(1, hf / 550), amp = g * vary(a, 0.2) * dull * Math.sqrt(q) * 3.2, tt = 0.006 + ht * (1.7 - 0.5 * hard);
      for (let i = i0; i < n; i++) { const t = (i - i0) / sr, e = Math.exp(-t / tt); if (e < 1e-4) break; d[i] += amp * e * Math.sin(Math.PI / 2 * Math.min(1, t / attack)) ** 2 * F.run(r() * 2 - 1); }
    }
    for (const [mf, a, mt] of S.modes) { const w = TAU * vary(mf, 0.03) / sr, p = TAU * r(), amp = g * vary(a, 0.25) * (0.5 + 0.5 * hard); for (let i = i0; i < n; i++) { const t = (i - i0) / sr, e = Math.exp(-t / mt); if (e < 1e-4) break; d[i] += 0.45 * amp * e * Math.min(1, t / attack) * Math.sin(w * (i - i0) + p); } }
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
  noThump(d, sr, S.floor); finish(d, 0.5, sr, 1.2);
  return toLoudness(d, sr, S.dba + G.db - SOFTER, 0.7);
}
/** no boom under a step: what lies below FLOOR_HZ goes, 24 dB an octave */
function noThump(d: Float32Array, sr: number, hz = FLOOR_HZ) { const A = new Biquad('hp', sr, hz, 0.54), B = new Biquad('hp', sr, hz, 1.31); for (let i = 0; i < d.length; i++) d[i] = B.run(A.run(d[i])); }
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

// ------------------------------------------------------------------------------------------------------------------------------------- on metal
interface Voice { modes: [number, number, number][]; knock: [number, number, number]; rattle: number; dur: number }   // modes: Hz, level, seconds; knock: Hz, level, seconds
const VOICES: Record<Underfoot, Voice> = {
  // thin bars in a frame: bright, short, with a rattle on its ledger angles
  grate: { modes: [[212, 0.5, 0.09], [467, 0.75, 0.1], [731, 0.8, 0.085], [1180, 0.75, 0.07], [1723, 0.55, 0.055], [2540, 0.4, 0.04], [3610, 0.28, 0.028], [4890, 0.16, 0.02]], knock: [150, 0.8, 0.018], rattle: 0.5, dur: 0.5 },
  // a tread pan between two stringers: lower, it rings on a little
  stair: { modes: [[148, 0.9, 0.16], [317, 1, 0.19], [548, 0.85, 0.16], [893, 0.7, 0.12], [1406, 0.5, 0.09], [2230, 0.32, 0.055], [3320, 0.17, 0.035]], knock: [105, 0.9, 0.022], rattle: 0.28, dur: 0.75 },
  // a loose checkered plate on its gaskets over a hollow trench
  plate: { modes: [[96, 0.7, 0.18], [205, 0.85, 0.19], [372, 0.85, 0.15], [640, 0.65, 0.11], [1080, 0.45, 0.08], [1840, 0.27, 0.05], [3050, 0.15, 0.03]], knock: [70, 0.9, 0.03], rattle: 0.35, dur: 0.75 },
  // heavy steel (a beam's flange, a sill): a thud with a faint ring
  steel: { modes: [[236, 0.5, 0.06], [603, 0.4, 0.07], [1240, 0.22, 0.05], [2480, 0.12, 0.03]], knock: [120, 1, 0.02], rattle: 0, dur: 0.35 },
  // a rung between its side bars
  rung: { modes: [[188, 0.5, 0.11], [524, 0.95, 0.17], [1012, 0.75, 0.15], [1655, 0.5, 0.11], [2480, 0.3, 0.07], [3870, 0.16, 0.04]], knock: [140, 0.7, 0.016], rattle: 0.22, dur: 0.65 },
};
const METAL_GAITS: Record<Exclude<Gait, 'walk'>, { strikes: [number, number][]; rattle: number; bright: number; dur: number }> = {
  run: { strikes: [[0, 0.95], [0.036, 0.75]], rattle: 1.1, bright: 1.05, dur: 1 },                    // flat and hard, the heel and the ball nearly together
  soft: { strikes: [[0, 0.5], [0.11, 0.42]], rattle: 0, bright: 0.5, dur: 0.8 },                      // crouched: put down, not dropped
  land: { strikes: [[0, 1.1], [0.03, 1.0], [0.12, 0.35]], rattle: 1.4, bright: 1.05, dur: 1.35 },    // both feet, everything loose in it jumping
};
/** one take, at the rate sr (seed: its own small differences in pitch and level); exported for the sound check */
export function metalStep(kind: Underfoot, sr: number, seed: number, gait: Gait = 'walk'): Float32Array {
  const V = VOICES[kind], G = gait === 'walk' ? null : METAL_GAITS[gait], n = Math.ceil(V.dur * (G?.dur ?? 1) * sr), d = new Float32Array(n), bright = G?.bright ?? 1;
  let s = (seed * 2654435761) >>> 0 || 1; const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  const strike = (t0: number, g: number, lift: number) => {
    const i0 = Math.round(t0 * sr);
    for (const [f0, a0, tau0] of V.modes) {
      const f = f0 * lift * (0.985 + 0.03 * rnd()), a = a0 * g * (0.65 + 0.6 * rnd()) * (G ? bright ** Math.log2(f0 / 300) : 1), tau = tau0 * RING * (0.85 + 0.3 * rnd()), ph = 2 * Math.PI * rnd(), w = 2 * Math.PI * f / sr;
      const beat = 1 + 0.004 * (rnd() - 0.5), w2 = w * beat;   // each mode in two nearly equal halves: a plate is never quite symmetrical
      for (let i = i0; i < n; i++) { const t = (i - i0) / sr, e = Math.exp(-t / tau); if (e < 1e-4) break; d[i] += a * e * Math.min(1, t / SOLE) * 0.5 * (Math.sin(w * (i - i0) + ph) + Math.sin(w2 * (i - i0) + ph)); }
    }
    // the shoe: a knock and a little grit
    const [kf, ka, kt] = V.knock; let y = 0;
    for (let i = i0; i < n; i++) { const t = (i - i0) / sr, e = Math.exp(-t / (kt + 0.012)); if (e < 1e-4) break; y += 0.28 * ((rnd() * 2 - 1) - y); d[i] += g * e * Math.min(1, t / SOLE) * (ka * WEIGHT * Math.sin(2 * Math.PI * kf * t) + 0.9 * y); }
  };
  if (G) for (const [t0, g] of G.strikes) strike(t0 * (0.85 + 0.3 * rnd()), g * (0.9 + 0.2 * rnd()), 1);
  else {
    strike(0, 0.85, 1);                                                                      // the heel
    strike(0.06 + 0.03 * rnd(), 0.45 + 0.15 * rnd(), 1.0);                                 // the ball of the foot
  }
  const rattle = V.rattle * (G?.rattle ?? 1);
  if (rattle) { strike(0.024 + 0.02 * rnd(), rattle * 0.6, 1.19); strike(0.085 + 0.04 * rnd(), rattle * (0.35 + 0.3 * rnd()), 1.27); if (gait === 'land') strike(0.15 + 0.05 * rnd(), rattle * 0.25, 1.22); }   // loose parts
  noThump(d, sr); let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v)); for (let i = 0; i < n; i++) d[i] = Math.tanh(1.5 * d[i] / pk) / Math.tanh(1.5) * Math.min(1, (n - i) / (0.02 * sr));
  return toLoudness(d, sr, -37.5 - SOFTER + { walk: 0, run: 1.5, soft: -6, land: 3 }[gait], 0.7);
}
