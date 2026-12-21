// The sounds, made in code (v2.0.40 the interface's, v2.6.9 the feet on metal); v2.7.9: out of sound.ts, which plays them in the browser,
// so that the Unreal export (tools/unreal/sounds.ts) writes the same sounds as wave files for Unreal.  Nothing here needs a browser.

/** what the feet are on, for its sound (v2.6.9; here from player.ts since v2.7.10, with the rule below, for the Unreal export) */
export type Underfoot = 'grate' | 'stair' | 'plate' | 'steel' | 'rung';
/** the materials that sound underfoot: metal; concrete and the rest are silent */
export const METAL = new Set(['steel', 'steel_primer', 'safety_yellow', 'black_paint', 'checker_plate', 'rail']);
/** the sound of a solid underfoot: a grating's bars, a stair's or a ladder's pieces, a checkered plate, other steel; null where silent */
export function underfootOf(s: { tag: string; mat: string }): Underfoot | null {
  if (!METAL.has(s.mat)) return null;
  return /:grat/.test(s.tag) ? 'grate' : /stair|ladder/.test(s.tag) ? 'stair' : s.mat === 'checker_plate' ? 'plate' : 'steel';
}

/** a transient: noise through a resonance at f (Hz, quality q), decaying with time constant tau (s), plus a sine body at fb (level body);
 *  dur seconds at the rate sr, its peak 1 */
export function transient(sr: number, dur: number, f: number, q: number, tau: number, fb: number, body: number, seed: number): Float32Array {
  const n = Math.ceil(dur * sr), d = new Float32Array(n);
  // two-pole resonator (band-pass) over white noise
  const w = 2 * Math.PI * f / sr, r = Math.exp(-w / (2 * q)), a1 = 2 * r * Math.cos(w), a2 = -r * r;
  let y1 = 0, y2 = 0, s = seed >>> 0 || 1, peak = 0;
  for (let i = 0; i < n; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const x = (s / 4294967296) * 2 - 1, t = i / sr;
    const y = x * (1 - r) + a1 * y1 + a2 * y2; y2 = y1; y1 = y;
    const env = Math.exp(-t / tau) * Math.min(1, t * sr / 24);          // ~0.5 ms attack: no step at the start
    d[i] = y * env + body * Math.sin(2 * Math.PI * fb * t) * Math.exp(-t / (tau * 1.6));
    peak = Math.max(peak, Math.abs(d[i]));
  }
  for (let i = 0; i < n; i++) d[i] /= peak || 1;
  return d;
}
/** the interface's two sounds: a soft tick when the pointer comes onto a button, a click when one is chosen; each played at its gain
 *  times Master x Interface (Options -> Audio) */
export const UI_SOUNDS = {
  tick: { make: (sr: number) => transient(sr, 0.03, 3200, 6, 0.004, 1800, 0.15, 7), gain: 0.18 },
  click: { make: (sr: number) => transient(sr, 0.08, 1500, 3, 0.009, 220, 0.55, 11), gain: 0.45 },
};

// ------------------------------------------------------------------------------------------------ the feet on metal (v2.6.9)
// The user: "that clanky metallic stepping sound" on the iron ladders and stairs, the subway grating and the other metal surfaces.  Made here too: a struck
// plate's ring is a handful of inharmonic modes dying away, the high ones first; the shoe adds a short dull knock, loose parts a second, lighter strike a
// moment after.  Four takes of each, played at slightly different pitch, with a little of a concrete basement's echo.  Volume: Master x Player.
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
/** how the foot comes down (v2.7.14, for Unreal: each its own takes, not one take played louder): its strikes [seconds, force] (the walk's heel, then
 *  the ball of the foot), how much of the loose parts' rattle, how bright (the modes' share by pitch: 1 as they are, less duller), the length's share */
export type Gait = 'walk' | 'run' | 'soft' | 'jump' | 'land';
const METAL_GAITS: Record<Exclude<Gait, 'walk'>, { strikes: [number, number][]; rattle: number; bright: number; dur: number }> = {
  run: { strikes: [[0, 1.2], [0.031, 0.8]], rattle: 1.35, bright: 1.15, dur: 1 },                    // flat and hard, the heel and the ball nearly together
  soft: { strikes: [[0, 0.5], [0.11, 0.42]], rattle: 0, bright: 0.5, dur: 0.8 },                      // crouched: put down, not dropped
  jump: { strikes: [[0, 0.55], [0.065, 0.75]], rattle: 0.6, bright: 0.8, dur: 0.9 },                  // the crouch into it, the push off the toes
  land: { strikes: [[0, 1.6], [0.021, 1.35], [0.12, 0.35]], rattle: 1.9, bright: 1.1, dur: 1.35 },    // both feet, everything loose in it jumping
};
/** one take, at the rate sr (seed: its own small differences in pitch and level); exported for the sound check */
export function metalStep(kind: Underfoot, sr: number, seed: number, gait: Gait = 'walk'): Float32Array {
  const V = VOICES[kind], G = gait === 'walk' ? null : METAL_GAITS[gait], n = Math.ceil(V.dur * (G?.dur ?? 1) * sr), d = new Float32Array(n), bright = G?.bright ?? 1;
  let s = (seed * 2654435761) >>> 0 || 1; const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  const strike = (t0: number, g: number, lift: number) => {
    const i0 = Math.round(t0 * sr);
    for (const [f0, a0, tau0] of V.modes) {
      const f = f0 * lift * (0.985 + 0.03 * rnd()), a = a0 * g * (0.65 + 0.6 * rnd()) * (G ? bright ** Math.log2(f0 / 300) : 1), tau = tau0 * (0.85 + 0.3 * rnd()), ph = 2 * Math.PI * rnd(), w = 2 * Math.PI * f / sr;
      const beat = 1 + 0.004 * (rnd() - 0.5), w2 = w * beat;   // each mode in two nearly equal halves: a plate is never quite symmetrical
      for (let i = i0; i < n; i++) { const t = (i - i0) / sr, e = Math.exp(-t / tau); if (e < 1e-4) break; d[i] += a * e * Math.min(1, t * 2500) * 0.5 * (Math.sin(w * (i - i0) + ph) + Math.sin(w2 * (i - i0) + ph)); }
    }
    // the shoe: a knock and a little grit
    const [kf, ka, kt] = V.knock; let y = 0;
    for (let i = i0; i < n; i++) { const t = (i - i0) / sr, e = Math.exp(-t / kt); if (e < 1e-4) break; y += 0.28 * ((rnd() * 2 - 1) - y); d[i] += g * e * Math.min(1, t * 1500) * (ka * Math.sin(2 * Math.PI * kf * t) + 0.9 * y); }
  };
  if (G) for (const [t0, g] of G.strikes) strike(t0 * (0.85 + 0.3 * rnd()), g * (0.9 + 0.2 * rnd()), 1);
  else {
    strike(0, 1, 1);                                                                        // the heel
    strike(0.055 + 0.03 * rnd(), 0.38 + 0.15 * rnd(), 1.0);                                 // the ball of the foot
  }
  const rattle = V.rattle * (G?.rattle ?? 1);
  if (rattle) { strike(0.024 + 0.02 * rnd(), rattle * 0.6, 1.19); strike(0.085 + 0.04 * rnd(), rattle * (0.35 + 0.3 * rnd()), 1.27); if (gait === 'land') strike(0.15 + 0.05 * rnd(), rattle * 0.25, 1.22); }   // loose parts
  let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v)); for (let i = 0; i < n; i++) d[i] = Math.tanh(1.5 * d[i] / pk) / Math.tanh(1.5) * Math.min(1, (n - i) / (0.02 * sr));
  return d;
}

/** the feet's sounds get a little of a concrete basement's echo (v2.6.9; out of sound.ts in v2.7.10, so that the Unreal export bakes the same echo into
 *  its takes): 0.9 s of dull noise dying away, starting 12 ms late, one for each ear, each of unit energy */
export function roomIR(sr: number): [Float32Array, Float32Array] {
  const n = Math.ceil(0.9 * sr), out: Float32Array[] = []; let s = 99;
  for (let ch = 0; ch < 2; ch++) {
    const d = new Float32Array(n); let y = 0, e2 = 0;
    for (let i = Math.round(0.012 * sr); i < n; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; y += 0.35 * ((s / 2147483648 - 1) - y); d[i] = y * Math.exp(-i / sr / 0.16); e2 += d[i] * d[i]; }
    const g = 1 / Math.sqrt(e2); for (let i = 0; i < n; i++) d[i] *= g;
    out.push(d);
  }
  return [out[0], out[1]];
}
/** a step's mix: its take at `level` x its gain x Master x Player (x 0.85 - 1.15, at 0.94 - 1.06 of its pitch, never the same take twice running),
 *  and `wet` of that into the echo; four takes of each sound */
export const STEP_MIX = { level: 0.34, wet: 0.22, takes: 4, seed: (kind: Underfoot, k: number) => k * 31 + kind.length };
