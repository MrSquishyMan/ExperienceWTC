// The feet's sounds, made in code for Unreal and the page.  v2.19.14, begun anew (the user: "just totally redo the footsteps btw. they sound like a robot will hollow feet"; earlier: "it's only a person so light steps at a
// reasonable volume is what we're after", "different per material, but again not insane like hulk sounds").  What made them hollow: each had been a few tuned knocks and rings, the same few pitches every step.  Now nothing
// in a step has a pitch of its own.  A soft sole set down is hundreds of tiny contacts, each at its own chance moment, thick as the heel comes down, thin while the foot rolls, thicker again (and softer) under the ball, a few as the
// toe leaves; the ground says how sharp they are, how many, and what is heard of them (a broad slope, no resonance); a breath of the room after them.  On metal the same foot, and under it the plate: some forty weak modes that lie
// close together and die at once, so that it is steel and still not a bell.
// Written as wave files by tools/unreal/sounds.ts.
export type Gait = 'walk' | 'run' | 'soft' | 'land';
export type Underfoot = 'grate' | 'stair' | 'plate' | 'steel' | 'rung';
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
interface Sole {
  sharp: [number, number];    // how long one tiny contact is, ms: from, to (soft rubber on a hard floor: long and dull; grit: short)
  low: number; high: number;  // what is heard of them: from Hz, to Hz, both ends sloping gently
  many: number;               // contacts in a full step
  pat: number;                // the sole's own soft pat under them (noise below 260 Hz), its share
  grit: [number, number, number]; // loose grains under the sole: how many, their level, how late they still come, s
  dba: number;                // the walking step's loudness (its loudest 1/8 s, A-weighted, dB under full scale)
}
const SOLES: Record<Ground, Sole> = {
  concrete: { sharp: [0.16, 1.3], low: 155, high: 2175, many: 420, pat: 0.28, grit: [9, 0.10, 0.2], dba: -39 },
  stone: { sharp: [0.11, 0.95], low: 175, high: 3045, many: 420, pat: 0.22, grit: [26, 0.16, 0.24], dba: -38.5 },
  gravel: { sharp: [0.09, 0.7], low: 205, high: 4350, many: 260, pat: 0.17, grit: [240, 0.6, 0.3], dba: -36.5 },
  soil: { sharp: [0.32, 1.8], low: 135, high: 1232, many: 360, pat: 0.41, grit: [50, 0.10, 0.26], dba: -42 },
  wood: { sharp: [0.23, 1.5], low: 145, high: 1885, many: 400, pat: 0.39, grit: [5, 0.05, 0.2], dba: -38.5 },
  tile: { sharp: [0.099, 0.85], low: 185, high: 3625, many: 420, pat: 0.19, grit: [4, 0.06, 0.18], dba: -38 },
};
/** the foot in time: [when it begins, how long it takes to come on, to go, its share of the contacts, how sharp it is], seconds; how long the sound is; how loud against the walk, dB */
const FEET: Record<Gait, { parts: [number, number, number, number, number][]; dur: number; db: number }> = {
  walk: { parts: [[0, 0.011, 0.028, 0.46, 1], [0.03, 0.05, 0.05, 0.16, 0.8], [0.105, 0.018, 0.04, 0.30, 0.8], [0.3, 0.03, 0.03, 0.08, 1.1]], dur: 0.52, db: 0 },
  run: { parts: [[0, 0.007, 0.03, 0.55, 1.1], [0.035, 0.012, 0.04, 0.33, 0.95], [0.15, 0.02, 0.03, 0.12, 1.2]], dur: 0.42, db: 1.5 },
  soft: { parts: [[0, 0.03, 0.05, 0.4, 0.7], [0.06, 0.06, 0.06, 0.25, 0.6], [0.16, 0.03, 0.05, 0.35, 0.7]], dur: 0.46, db: -6 },
  land: { parts: [[0, 0.007, 0.035, 0.5, 1.05], [0.028, 0.01, 0.045, 0.38, 0.95], [0.13, 0.03, 0.05, 0.12, 0.8]], dur: 0.6, db: 2.5 },
};
/** the contacts of one foot: a rate of chance clicks, each a smooth little push of its own length, strength and side */
function contacts(d: Float32Array, sr: number, S: Sole, gait: Gait, r: Rnd) {
  const G = FEET[gait], vary = (v: number, by: number) => v * (1 - by + 2 * by * r()), pace = vary(1, 0.08);
  for (const [t0, on, off, share, sharp] of G.parts) {
    const n = Math.round(S.many * vary(share, 0.18)), a = t0 * vary(pace, 0.06), up = vary(on, 0.2), down = vary(off, 0.2);
    for (let k = 0; k < n; k++) {
      // (their moments: the way on is short, the way off longer and thinning out)
      const u = r(), t = u < 0.38 ? a + up * Math.sqrt(u / 0.38) : a + up - down * Math.log(1 - (u - 0.38) / 0.62 * 0.985), w = (S.sharp[0] + (S.sharp[1] - S.sharp[0]) * r() ** 0.8) / sharp / 1000, g = (0.25 + 0.75 * r() ** 2) * (r() < 0.5 ? -1 : 1) * w ** -0.35 * 0.05;
      const i0 = Math.floor(t * sr), m = Math.max(3, Math.round(w * sr)); for (let i = 0; i < m && i0 + i < d.length; i++) d[i0 + i] += g * Math.sin(Math.PI * (i + 0.5) / m) ** 2;
    }
  }
}
/** what is heard of them: gentle slopes at both ends, no peak anywhere */
function voice(d: Float32Array, sr: number, low: number, high: number) {
  const H = new Biquad('hp', sr, low, 0.5), L = new Biquad('lp', sr, high, 0.5), M = new Biquad('lp', sr, high * 3.2, 0.5); for (let i = 0; i < d.length; i++) d[i] = 0.75 * L.run(H.run(d[i])) + 0.25 * M.run(d[i]);
}
/** a breath of the room: the step again, thousandfold and faint, over a seventh of a second (dense: a few single echoes would sound like a pipe) */
function room(d: Float32Array, sr: number, share: number, r: Rnd) {
  const n = Math.round(0.14 * sr), T: [number, number][] = []; for (let k = 0; k < 420; k++) { const t = (k + r()) / 420; T.push([Math.round((0.004 + 0.136 * t) * sr), (r() < 0.5 ? -1 : 1) * Math.exp(-3.6 * t) * share / Math.sqrt(120)]); }
  const s = Float32Array.from(d), L = new Biquad('lp', sr, 2600, 0.5), w = new Float32Array(d.length); for (const [o, g] of T) for (let i = o; i < d.length; i++) w[i] += g * s[i - o]; for (let i = 0; i < d.length; i++) d[i] += L.run(w[i]); void n;
}
function step(S: Sole, gait: Gait, sr: number, r: Rnd): Float32Array {
  const G = FEET[gait], d = new Float32Array(Math.ceil(G.dur * sr)), vary = (v: number, by: number) => v * (1 - by + 2 * by * r()); contacts(d, sr, S, gait, r); voice(d, sr, vary(S.low, 0.1), vary(S.high, 0.16));
  // the sole's pat: soft noise low down that swells and is gone; no tone
  const A = new Biquad('lp', sr, 260, 0.5), B = new Biquad('hp', sr, 85, 0.5); let e2 = 0, p2 = 0; const p = new Float32Array(d.length);
  for (let i = 0; i < d.length; i++) { const t = i / sr; let e = 0; for (const [t0, on, off, share] of G.parts) if (t > t0) e += share * (1 - Math.exp(-(t - t0) / on)) * Math.exp(-(t - t0) / (off * 0.9)); p[i] = e * B.run(A.run(r() * 2 - 1)); e2 += d[i] * d[i]; p2 += p[i] * p[i]; }
  const g = S.pat * Math.sqrt(e2 / (p2 || 1)); for (let i = 0; i < d.length; i++) d[i] += g * p[i];
  // what lies loose on the ground, crushed as the weight comes on it
  let top = 0; for (const v of d) top = Math.max(top, Math.abs(v)); const [n, level, late] = S.grit;
  for (let k = 0, m = Math.round(vary(n, 0.25)); k < m; k++) { const i0 = Math.floor((0.004 + late * r() ** 1.6) * sr), w = Math.max(2, Math.round((0.05 + 0.4 * r() ** 2) / 1000 * sr)), a = top * level * (0.1 + 0.9 * r() ** 3) * (r() < 0.5 ? -1 : 1); for (let i = 0; i < 3 * w && i0 + i < d.length; i++) d[i0 + i] += a * Math.exp(-i / w) * (r() * 2 - 1); }
  return d;
}
// v2.21.10 (the user: "footsteps still too crunchy, like im walking on the bedrock outside"; "on concrete or vinyl tile: clear, paced, concise", "right depth, volume and pitch"): a hard, even floor has no grains, so nothing of the
// scattered contacts above is heard on it: the heel comes down once, a short knock with weight under it, gone in a few hundredths of a second; then the ball of the foot, softer and duller; no more.  Each is three things: the weight
// (a low push that falls in pitch and dies within a cycle or two: no note), the sole on the floor (smooth noise about as high as a leather and rubber heel), the edge of it (a thin tick).
interface Hard { /** the weight's pitch, Hz, and how long it takes to go, s */ low: number; weight: number; /** the sole's band, Hz, and its time */ from: number; to: number; sole: number; /** the edge's level */ edge: number; dba: number }
const HARDS: Partial<Record<Ground, Hard>> = {
  concrete: { low: 92, weight: 0.021, from: 170, to: 1150, sole: 0.0105, edge: 0.12, dba: -37.5 },
  stone: { low: 98, weight: 0.018, from: 200, to: 1500, sole: 0.0095, edge: 0.16, dba: -37.5 },
  tile: { low: 104, weight: 0.018, from: 220, to: 1750, sole: 0.0085, edge: 0.2, dba: -37 },
  wood: { low: 118, weight: 0.034, from: 150, to: 900, sole: 0.014, edge: 0.07, dba: -37 },
};
/** where in a step the foot meets the floor: [when, how loud, how dull (its times drawn out, its top let down)] */
const MEETS: Record<Gait, { hits: [number, number, number][]; dur: number }> = {
  walk: { hits: [[0, 1, 1], [0.098, 0.42, 1.5]], dur: 0.36 }, run: { hits: [[0, 1, 0.95], [0.052, 0.6, 1.25]], dur: 0.32 },
  soft: { hits: [[0, 0.8, 1.9], [0.11, 0.5, 2.1]], dur: 0.38 }, land: { hits: [[0, 1, 1.15], [0.03, 0.85, 1.3]], dur: 0.44 },
};
function knock(d: Float32Array, sr: number, H: Hard, at: number, g: number, dull: number, r: Rnd) {
  const n = d.length, i0 = Math.round(at * sr), hp = new Biquad('hp', sr, H.from, 0.6), lp = new Biquad('lp', sr, H.to / dull, 0.6), lp2 = new Biquad('lp', sr, H.to * 1.6 / dull, 0.6), eh = new Biquad('hp', sr, 2300, 0.7), el = new Biquad('lp', sr, 5200, 0.6), tw = H.weight * dull ** 0.5, ts = H.sole * dull, f0 = H.low * (0.94 + 0.12 * r()), ph0 = 0.2;
  let ph = ph0, eS = 0; const sole = new Float32Array(Math.min(n - i0, Math.round(0.16 * sr))); for (let i = 0; i < sole.length; i++) { const t = i / sr; sole[i] = lp2.run(lp.run(hp.run(r() * 2 - 1))) * (1 - Math.exp(-t / (0.0011 * dull))) * Math.exp(-t / ts); eS += sole[i] ** 2; } const kS = 1 / Math.sqrt(eS || 1);
  let eW = 0; const w = new Float32Array(sole.length); for (let i = 0; i < w.length; i++) { const t = i / sr; ph += TAU * f0 * (1 + 0.9 * Math.exp(-t / 0.006)) / sr; w[i] = Math.sin(ph) * (1 - Math.exp(-t / 0.0022)) * Math.exp(-t / tw); eW += w[i] ** 2; } const kW = 1.15 / Math.sqrt(eW || 1);
  let eE = 0; const e = new Float32Array(sole.length); for (let i = 0; i < e.length; i++) { const t = i / sr; e[i] = el.run(eh.run(r() * 2 - 1)) * (1 - Math.exp(-t / 0.0004)) * Math.exp(-t / 0.0024); eE += e[i] ** 2; } const kE = H.edge / dull ** 2 / Math.sqrt(eE || 1);
  for (let i = 0; i < sole.length; i++) d[i0 + i] += g * (sole[i] * kS + w[i] * kW + e[i] * kE);
}
function hardStep(H: Hard, gait: Gait, sr: number, r: Rnd): Float32Array {
  const M = MEETS[gait], d = new Float32Array(Math.ceil(M.dur * sr)); for (const [t, g, dull] of M.hits) knock(d, sr, H, t * (0.93 + 0.14 * r()), g * (0.88 + 0.24 * r()), dull, r); return d;
}
/** one take at the rate sr, at its loudness */
export function groundStep(kind: Ground, gait: Gait, sr: number, seed: number): Float32Array {
  const hard = HARDS[kind]; if (hard) { const r = rng(seed * 97 + kind.length * 13 + kind.charCodeAt(0) + gait.charCodeAt(0) * 7), d = hardStep(hard, gait, sr, r); room(d, sr, 0.28, r); finish(d, 0.5, sr); return toLoudness(d, sr, hard.dba + FEET[gait].db, 0.8); }
  const S = SOLES[kind], r = rng(seed * 97 + kind.length * 13 + kind.charCodeAt(0) + gait.charCodeAt(0) * 7), d = step(S, gait, sr, r); room(d, sr, 0.5, r); finish(d, 0.5, sr); return toLoudness(d, sr, S.dba + FEET[gait].db, 0.7);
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

// ------------------------------------------------------------------------------------------------------------------------------------- on metal
// v2.21.10 (the user: "footsteps on metal sound like normal steps: they lost their clanky resonance"): the sheet itself is heard now: a dozen uneven modes of its own that ring on for a tenth of a second or two, struck by the heel and once
// more by the ball, a bar or a clip that knocks after them; between the notes of the first ones and the mere colour of the last.  Every take is struck in another place: which modes speak changes from step to step, none leads.
interface Plate { /** its modes, Hz: the lowest, the highest */ from: number; to: number; /** how long the lowest rings, s (the higher the shorter) */ rings: number; /** its share against the foot */ share: number; /** loose parts that knock after it */ ticks: number; dba: number }
const PLATES: Record<Underfoot, Plate> = {
  grate: { from: 340, to: 4300, rings: 0.085, share: 1.8, ticks: 3, dba: -36.5 },   // thin bars: high, short, its ends knock on the ledgers
  stair: { from: 190, to: 2900, rings: 0.115, share: 1.5, ticks: 1, dba: -36.5 },  // a pan with its concrete fill
  plate: { from: 145, to: 2500, rings: 0.15, share: 1.7, ticks: 2, dba: -36.5 },   // a checkered plate on its gaskets: a boom and a clank
  steel: { from: 230, to: 2300, rings: 0.045, share: 0.7, ticks: 0, dba: -37.5 },   // a heavy beam: a dull ring
  rung: { from: 410, to: 3900, rings: 0.09, share: 1.2, ticks: 1, dba: -37 },
};
const ON_STEEL: Hard = { low: 105, weight: 0.016, from: 220, to: 1700, sole: 0.0075, edge: 0.22, dba: 0 };
/** one take, at the rate sr (seed: its own small differences); exported for the sound check */
export function metalStep(kind: Underfoot, sr: number, seed: number, gait: Gait = 'walk'): Float32Array {
  const V = PLATES[kind], r = rng(seed * 89 + kind.length * 17 + kind.charCodeAt(1) + gait.charCodeAt(0) * 5), M = MEETS[gait], d = new Float32Array(Math.ceil((M.dur + 0.16) * sr)), n = d.length, m = new Float32Array(n), hits = M.hits.map(([t, g, dull]) => [t * (0.93 + 0.14 * r()), g * (0.88 + 0.24 * r()), dull] as const);
  for (const [t, g, dull] of hits) knock(d, sr, ON_STEEL, t, g, dull, r);
  const N = 13, mode = Array.from({ length: N }, (_, k) => { const f = V.from * (V.to / V.from) ** ((k + 0.15 + 0.7 * r()) / N); return { f, tau: V.rings * (V.from / f) ** 0.62 * (0.75 + 0.5 * r()), split: 1 + 0.006 * r() }; });
  for (const [t, g, dull] of hits) for (const q of mode) { const a = g * (0.25 + 0.75 * r()) * (V.from / q.f) ** (0.12 + 0.3 * (dull - 1)) * (r() < 0.5 ? -1 : 1), i0 = Math.round(t * sr), ph = TAU * r() * 0.1; for (let i = i0; i < n; i++) { const s = (i - i0) / sr, e = Math.exp(-s / q.tau); if (e < 0.001) break; m[i] += a * e * (1 - Math.exp(-s / 0.0007)) * (Math.sin(TAU * q.f * s + ph) + 0.6 * Math.sin(TAU * q.f * q.split * s)); } }
  if (gait !== 'soft') for (let k = 0; k < V.ticks; k++) { const i0 = Math.round((0.018 + 0.07 * r() + 0.045 * k) * sr), f = V.from * (3.2 + 4 * r()), a = 0.5 * (0.35 + 0.5 * r()); for (let i = i0; i < n; i++) { const s = (i - i0) / sr, e = Math.exp(-s / 0.012); if (e < 0.002) break; m[i] += a * e * (Math.sin(TAU * f * s) + 0.6 * Math.sin(TAU * f * 1.47 * s)); } }
  let e = 0, em = 0; for (let i = 0; i < n; i++) { e += d[i] * d[i]; em += m[i] * m[i]; } const a = V.share * (gait === 'soft' ? 0.6 : 1) * Math.sqrt(e / (em || 1)); for (let i = 0; i < n; i++) d[i] += a * m[i];
  room(d, sr, 0.35, r); finish(d, 0.5, sr); return toLoudness(d, sr, V.dba + FEET[gait].db, 0.8);
}
