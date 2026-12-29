// The sounds of the building and of the feet, made in code (no recording): for the game (tools/unreal/sounds.ts writes them as wave files) and, v2.19.10, for the browser (plant_sound.ts, which makes one when
// it is first heard).  48 kHz; one channel for what is heard from its place, two for what is the body's own or all round it.
import { groundStep, metalStep, toLoudness, type Gait, type Ground, type Underfoot } from './foley';

export const SR = 48000;
export type Arr = Float32Array | Float64Array;
export interface Sound { loop: boolean; category: 'Building' | 'Player'; make: () => Arr[] }
export const SOUNDS = new Map<string, Sound>();
const def = (name: string, loop: boolean, make: () => Arr[], category: Sound['category'] = 'Building') => { SOUNDS.set(name, { loop, category, make }); };
export const scaled = (d: Arr, g: number) => Float64Array.from(d, v => v * g);

// v2.16.0: the elevator's: a gong struck once (the arrival chime), the alarm bell under the car, struck eleven times a second, the buzzer.  A struck shell or bar rings in partials that
// do not stand in whole numbers to one another, the high ones dying first: those are what is summed here (their pitches and decays ASSUMED; no recording of these is at hand).  Heard
// from their places: one channel.
const ring = (d: Float64Array, at: number, partials: [number, number, number][], g: number) => {   // [Hz, seconds to 1/e, loudness]
  for (let n = Math.round(at * SR); n < d.length; n++) { const t = n / SR - at, on = Math.min(1, t / 0.0012); let v = 0; for (const [f, tau, a] of partials) v += a * Math.exp(-t / tau) * Math.sin(2 * Math.PI * f * t); d[n] += v * on * g; }
};
const peakTo = (d: Float64Array, p: number) => { let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); return scaled(d, p / m); };
def('lift_chime', false, () => { const d = new Float64Array(SR * 2.6); ring(d, 0, [[784, 0.62, 1], [787.2, 0.6, 0.5], [2161, 0.24, 0.34], [4236, 0.1, 0.16], [7003, 0.04, 0.09]], 1); for (let n = 0; n < SR * 0.2; n++) d[d.length - 1 - n] *= n / (SR * 0.2); return [peakTo(d, 0.5)]; });
def('lift_bell', true, () => { // (a loop of one second: the strokes before it still ring into it)
  const S = 11, d = new Float64Array(SR * 4); for (let k = 0; k < S * 4; k++) ring(d, k / S, [[1870, 0.2, 1], [1883, 0.19, 0.6], [3420, 0.11, 0.62], [5290, 0.06, 0.4], [7610, 0.03, 0.22]], 1);
  return [peakTo(d.slice(SR * 3), 0.55)]; });
def('lift_buzzer', false, () => { const d = new Float64Array(SR * 0.7); for (let n = 0; n < d.length; n++) { const t = n / SR, e = Math.min(1, t / 0.008, (0.7 - t) / 0.02); let v = 0; for (let h = 1; h <= 15; h++) v += Math.sin(2 * Math.PI * 120 * h * t) * (h % 2 ? 1 : 0.35) / Math.pow(h, 0.7) * Math.exp(-Math.pow((h * 120 - 900) / 900, 2)); d[n] = v * e; } return [peakTo(d, 0.3)]; });

// v2.18.2: the machine room's, soft (the user: "avoiding things that are overly loud or quiet for what they are, or too dramatic"): a belted fan and a pump heard from beside them, water out of a bibb,
// the fire alarm's horn and its panel's buzzer; and what the hand does: a switch, a breaker, a button, a valve's wheel.  ASSUMED, made here (noise through resonances and the hum of what turns; no recording)
const rnd = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; };
/** noise through a band-pass (Hz, its breadth in octaves about), n samples */
const band = (n: number, f: number, q: number, seed: number) => { const r = rnd(seed), w = 2 * Math.PI * f / SR, a = Math.sin(w) / (2 * q), a0 = 1 + a, d = new Float64Array(n); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let k = -SR / 2; k < n; k++) { const x = r(), y = (a * x - a * x2 + 2 * Math.cos(w) * y1 - (1 - a) * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; if (k >= 0) d[k] = y; } let e = 0; for (const v of d) e += v * v; return scaled(d, 1 / Math.sqrt(e / n)); };
/** the same through the filter twice: steeper on both sides */
const keen = (n: number, f: number, q: number, seed: number) => { const s = band(n, f, q, seed), w = 2 * Math.PI * f / SR, a = Math.sin(w) / (2 * q), a0 = 1 + a, d = new Float64Array(n); let x1 = 0, x2 = 0, y1 = 0, y2 = 0, e = 0; for (let k = 0; k < n; k++) { const x = s[k], y = (a * x - a * x2 + 2 * Math.cos(w) * y1 - (1 - a) * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; d[k] = y; e += y * y; } return scaled(d, 1 / Math.sqrt(e / n)); };
/** a loop out of a longer stretch: its end runs over into its beginning */
const looped = (d: Float64Array, n: number) => { const x = d.length - n, o = d.slice(0, n); for (let k = 0; k < x; k++) { const t = k / x * Math.PI / 2; o[k] = d[k] * Math.sin(t) + d[n + k] * Math.cos(t); } return o; };
const mix = (n: number, parts: [Arr, number][]) => { const d = new Float64Array(n); for (const [p, g] of parts) for (let k = 0; k < n && k < p.length; k++) d[k] += p[k] * g; return d; };
/** a hum whose pitches go a whole number of times into the loop */
const hum = (n: number, L: [number, number][]) => { const T = n / SR, d = new Float64Array(n); L.forEach(([f, a], j) => { const w = 2 * Math.PI * Math.round(f * T) / T; for (let k = 0; k < n; k++) d[k] += a * Math.sin(w * k / SR + j * 1.7); }); return d; };
def('mach_fan', true, () => { const n = SR * 6, m = n + SR, air = mix(m, [[band(m, 90, 0.7, 11), 1], [band(m, 210, 0.7, 12), 0.8], [band(m, 520, 0.7, 13), 0.4], [band(m, 1300, 0.6, 14), 0.13]]), T = 6;   // (the belts: a slow unevenness, five and seven times in the loop)
  for (let k = 0; k < m; k++) { const t = k / SR; air[k] *= 1 + 0.07 * Math.sin(2 * Math.PI * 5 / T * t) + 0.05 * Math.sin(2 * Math.PI * 43 / T * t); }
  return [toLoudness(mix(n, [[looped(air, n), 1], [hum(n, [[73, 0.55], [146, 0.3], [120, 0.22], [29.2, 0.2]]), 1]]), SR, -21, 0.7)]; });   // (v2.19.13, the user: "the actual fan units' and pumps' sounds just don't travel far": more of its middle, which carries, and louder)
def('mach_pump', true, () => { const n = SR * 4, m = n + SR; return [toLoudness(mix(n, [[looped(mix(m, [[band(m, 160, 0.8, 21), 0.5], [band(m, 700, 0.8, 22), 0.22], [band(m, 1900, 0.8, 23), 0.08]]), n), 1], [hum(n, [[29.2, 0.22], [58.4, 0.3], [120, 0.7], [240, 0.32], [360, 0.12], [175, 0.18]]), 1]]), SR, -25, 0.6)]; });
def('water_tap', true, () => { const n = SR * 4, m = n + SR, d = mix(m, [[band(m, 1100, 0.7, 31), 0.5], [band(m, 2700, 0.6, 32), 0.42], [band(m, 5200, 0.7, 33), 0.12]]), r = rnd(34); let g = 1, to = 1; for (let k = 0; k < m; k++) { if (k % 1600 === 0) to = 1 + 0.28 * r(); g += (to - g) * 0.0012; d[k] *= g; } return [peakTo(looped(d, n), 0.4)]; });
def('fa_horn', true, () => { const n = SR * 2, d = new Float64Array(n); for (let k = 0; k < n; k++) { const t = k / SR; let v = 0; for (let h = 1; h <= 14; h++) v += Math.sin(2 * Math.PI * 420 * h * t + h * h * 0.4) * Math.exp(-Math.pow((h * 420 - 2100) / 1500, 2)) + 0.25 * Math.sin(2 * Math.PI * 420 * h * t) / h; d[k] = v * (0.86 + 0.14 * Math.sin(2 * Math.PI * 60 * t)); } return [peakTo(d, 0.45)]; });
def('fa_buzzer', true, () => { const n = SR, d = new Float64Array(n); for (let k = 0; k < n; k++) { const t = k / SR, e = Math.max(0, Math.min(1, t / 0.004, (0.5 - t) / 0.01)); d[k] = e * (Math.sin(2 * Math.PI * 2800 * t) + 0.18 * Math.sin(2 * Math.PI * 5600 * t)); } return [peakTo(d, 0.3)]; });
// v2.18.4: the elevator under way, heard in the car; and the doors of the building: the latch as one opens, the leaf home in its frame
// v2.19.15 (the user: "too much like the air in the plenum. it should be a more mechanical vrmmmmm than a Eshshhhshhhhhhhhh"): the machine's drone come down the ropes, no rush: a low note rich in overtones, two of them a hair
// apart so that it throbs, each turn of the sheave heard in it, a thin whine over it; its pitch goes with the car's speed (plant_sound.ts, WTCLift).  ASSUMED, no recording
def('lift_run', true, () => { const n = SR * 5, m = n + SR, F = 52, L: [number, number][] = [];
  for (let h = 1; h <= 16; h++) { const f = F * h, a = h ** -0.5 * (0.16 + Math.exp(-(((f - 210) / 120) ** 2)) + 0.5 * Math.exp(-(((f - 470) / 120) ** 2))); L.push([f, a], [f * 1.0078, a * 0.6]); }
  const d = hum(n, L); for (let k = 0; k < n; k++) { const t = 2 * Math.PI * k / SR; d[k] *= 1 + 0.26 * Math.sin(13 * t) + 0.1 * Math.sin(26 * t + 1) + 0.06 * Math.sin(0.6 * t); }
  let e = 0; for (const v of d) e += v * v; e = Math.sqrt(e / n);
  return [toLoudness(mix(n, [[d, 1 / e], [hum(n, [[832, 0.05], [1248, 0.025]]), 1], [looped(band(m, 110, 0.8, 61), n), 0.1]]), SR, -25, 0.6)]; });
const strike = (dur: number, hits: [number, number, [number, number, number][], number][]) => { const n = Math.round(SR * dur), d = new Float64Array(n); hits.forEach(([at, g, P, tick], j) => { ring(d, at, P, g); const b = band(Math.round(SR * 0.05), 2400, 0.7, 41 + j); for (let k = 0; k < b.length; k++) { const q = Math.round(at * SR) + k; if (q < n) d[q] += b[k] * tick * g * Math.exp(-k / SR / 0.006); } }); for (let k = 0; k < SR * 0.02; k++) d[n - 1 - k] *= k / (SR * 0.02); return d; };
def('act_switch', false, () => [peakTo(strike(0.4, [[0.004, 0.45, [[620, 0.012, 1], [1480, 0.008, 0.5]], 0.5], [0.075, 1, [[165, 0.045, 1], [410, 0.03, 0.8], [1130, 0.016, 0.5], [2650, 0.008, 0.25]], 0.6]]), 0.5)]);
def('act_breaker', false, () => [peakTo(strike(0.22, [[0.004, 0.3, [[1700, 0.006, 1]], 0.5], [0.035, 1, [[380, 0.016, 0.8], [980, 0.012, 1], [2350, 0.007, 0.6]], 0.9]]), 0.42)]);
def('act_button', false, () => [peakTo(strike(0.25, [[0.004, 1, [[820, 0.009, 1], [1900, 0.006, 0.6]], 0.6], [0.12, 0.5, [[1050, 0.008, 1], [2300, 0.005, 0.5]], 0.5]]), 0.36)]);
// v2.20.7 (the user: "the open/close click of the doors rn feels very hollow.. like if it were a more dense sound at the same volume and frequency"): a filled leaf and a full mortise case do not ring in one or two notes: each blow is
//   many modes close together, in no whole numbers to one another, all of them gone in a few hundredths of a second, with a short dull thump of noise as deep as they; the same peak as before, about the same pitch
const dense = (dur: number, hits: [number, number, number, number, number, number][]) => { const n = Math.round(SR * dur), d = new Float64Array(n);   // [at, loudness, its middle Hz, seconds to 1/e at the middle, the thump, the tick]
  hits.forEach(([at, g, f, tau, thump, tick], j) => { ring(d, at, Array.from({ length: 13 }, (_, k): [number, number, number] => { const o = (k - 6) * 0.31 + 0.11 * Math.sin(5.3 * k + j), q = 2 ** o; return [f * q, tau * q ** -0.7, Math.exp(-((o / 1.25) ** 2)) * (0.75 + 0.25 * Math.sin(3.7 * k + 2 * j))]; }), g * 0.42);
    for (const [hz, a, t0] of [[f * 0.8, thump, tau * 1.1], [f * 3.4, thump * 0.45, tau * 0.45], [3000, tick, 0.004]]) { const m = Math.min(n, Math.round(SR * t0 * 7)), b = band(m, hz, 0.6, 140 + 7 * j + Math.round(hz) % 5); for (let k = 0; k < m; k++) { const q = Math.round(at * SR) + k; if (q < n) d[q] += b[k] * a * g * Math.min(1, k / (SR * 0.0008)) * Math.exp(-k / SR / t0); } } });
  for (let k = 0; k < SR * 0.02; k++) d[n - 1 - k] *= k / (SR * 0.02); return d; };
def('door_open', false, () => [peakTo(dense(0.35, [[0.004, 0.45, 780, 0.012, 0.6, 0.3], [0.09, 1, 360, 0.024, 0.9, 0.22]]), 0.3)]);
def('door_shut', false, () => [peakTo(dense(0.6, [[0.004, 1, 135, 0.055, 0.95, 0.07], [0.012, 0.4, 420, 0.022, 0.8, 0.1], [0.055, 0.3, 900, 0.011, 0.6, 0.35]]), 0.42)]);
// v2.19.1.  A valve's wheel (the user: "more squeaky than rubbing carpet"): a dry stem in its packing sticks and slips: a squeal that starts and stops with the hand, its pitch wandering, a few
// partials over it, hardly any rub under it; three of them
([[1, 1030, [[0.03, 0.42], [0.62, 1.05], [1.22, 1.62]]], [2, 1290, [[0.02, 0.6], [0.8, 1.02], [1.12, 1.6]]], [3, 870, [[0.03, 0.34], [0.46, 0.72], [1.0, 1.66]]]] as [number, number, [number, number][]][]).forEach(([k, f0, S]) => def(`act_valve_${k}`, false, () => {
  const n = Math.round(SR * 1.8), d = new Float64Array(n), r = rnd(500 + k), rub = band(n, 1500, 0.9, 510 + k); let ph = 0, w = 0, to = 0, rough = 1, rto = 1;
  for (let q = 0; q < n; q++) { const t = q / SR; if (q % 900 === 0) { to = 0.05 * r(); rto = 0.72 + 0.28 * r(); } w += (to - w) * 0.0016; rough += (rto - rough) * 0.006; let e = 0, u = 0; for (const [p, z] of S) if (t > p && t < z) { u = (t - p) / (z - p); e = Math.min(1, u / 0.12, (1 - u) / 0.22); }
    const f = f0 * (1 + w + 0.16 * Math.sin(Math.PI * u)); ph += 2 * Math.PI * f / SR; const chat = 0.72 + 0.28 * Math.sin(2 * Math.PI * 47 * t + 3 * Math.sin(2 * Math.PI * 9 * t));
    d[q] = e * rough * (chat * (Math.sin(ph) + 0.5 * Math.sin(2 * ph + 0.6) + 0.3 * Math.sin(3 * ph + 1.1) + 0.12 * Math.sin(5 * ph)) + 0.22 * rub[q]); }
  return [toLoudness(d, SR, -27, 0.5)]; }));
// a lock: the key's pins, its turn, the bolt home; a telephone's handset on its hook, and the line's tone (350 and 440 Hz, the Bell System's dial tone)
def('act_lock', false, () => [peakTo(strike(0.5, [[0.004, 0.25, [[3100, 0.004, 1], [5200, 0.003, 0.5]], 0.5], [0.06, 0.3, [[2700, 0.005, 1], [4600, 0.003, 0.5]], 0.5], [0.2, 0.45, [[1500, 0.008, 1], [2900, 0.005, 0.6]], 0.6], [0.29, 1, [[340, 0.024, 1], [860, 0.016, 0.8], [1900, 0.009, 0.5]], 0.5]]), 0.42)]);
def('act_phone', false, () => [peakTo(strike(0.4, [[0.004, 0.7, [[680, 0.012, 1], [1450, 0.008, 0.7], [2600, 0.004, 0.4]], 0.6], [0.085, 1, [[520, 0.014, 1], [1180, 0.009, 0.6]], 0.6], [0.15, 0.35, [[2300, 0.006, 1]], 0.4]]), 0.4)]);
def('phone_tone', true, () => { const n = SR * 2; return [peakTo(hum(n, [[350, 1], [440, 1], [700, 0.05], [880, 0.05]]), 0.3)]; });
// a duct's sheets giving as the air comes: a dull tin pop, its low modes high in number, now and then a second one
// v2.19.13 (the user: "should be muddier/broader/deeper, and louder. sounds like little plastic tubes hitting one another at the moment"): a wide sheet that bulges: a low boom that comes on over some 5 ms, its few modes close
//   together and soon gone, a dull puff of air with it, then the next panel after it, softer
([[1, 52], [2, 64], [3, 45], [4, 73]] as const).forEach(([k, f]) => def(`duct_pop_${k}`, false, () => { const n = Math.round(SR * 0.95), d = new Float64Array(n), low = band(n, 105, 0.5, 90 + k), mid = band(n, 290, 0.5, 95 + k);
  for (const [at, g, up] of [[0.004, 1, 1], [0.085 + 0.022 * k, 0.55, 1.14], ...(k % 2 ? [[0.23 + 0.03 * k, 0.3, 0.92]] : [])]) for (let q = Math.round(at * SR); q < n; q++) { const t = q / SR - at, on = Math.min(1, t / 0.005); let v = 0; for (const [m, tau, a] of [[1, 0.15, 1], [1.57, 0.12, 0.9], [2.21, 0.09, 0.75], [3.3, 0.055, 0.42], [4.9, 0.032, 0.17]]) v += a * Math.exp(-t / tau) * Math.sin(2 * Math.PI * f * m * up * (1 + 0.05 * Math.exp(-t / 0.03)) * t + m); d[q] += g * on * (v + 0.75 * low[q] * Math.exp(-t / 0.1) + 0.3 * mid[q] * Math.exp(-t / 0.045)); }
  for (let q = 0; q < SR * 0.05; q++) d[n - 1 - q] *= q / (SR * 0.05); return [toLoudness(d, SR, -25, 0.75)]; }));
// what flows in a large pipe, heard through its wall and its covering: water: a deep steady rush that swells and turns; steam: higher, a hiss
// v2.19.13 (the user's own example of what pipes sound like, a recording beside one: a steady rush that neither swells nor turns): that recording's loudness in thirds of an octave, dB, and the few pitches at which its pipe rings,
//   measured and made anew here (nothing of the recording itself); steam: the same, with less under it and more hiss
const RUSH: [number, number][] = [[45, -42], [63, -44], [90, -33.4], [125, -33.8], [180, -29.6], [250, -32.2], [355, -34.3], [500, -39.2], [710, -41.3], [1000, -45.2], [1400, -48.2], [2000, -52.8], [2800, -58]], RINGS = [100, 182, 520, 640, 885, 1165, 1270, 1350, 1660];
const at3 = (L: [number, number][], f: number) => { let k = 0; while (k + 2 < L.length && L[k + 1][0] < f) k++; const [a, x] = L[k], [b, y] = L[k + 1]; return x + (y - x) * Math.log(f / a) / Math.log(b / a); };
const rush = (L: [number, number][], rings: number[], seed: number) => { const n = SR * 7, m = n + SR; return looped(mix(m, [...L.map(([f, db], k) => [keen(m, f, 2.6, seed + k), 10 ** (db / 20)] as [Arr, number]), ...rings.map((f, k) => [band(m, f, 28, seed + 40 + k), 10 ** ((at3(L, f) - 5) / 20)] as [Arr, number])]), n); };
def('flow_water', true, () => [toLoudness(rush(RUSH, RINGS, 710), SR, -25, 0.7)]);
def('flow_steam', true, () => [toLoudness(rush([[63, -50], [125, -42], [250, -36], [500, -36], [1000, -38], [2000, -40], [4000, -43], [8000, -50]], [182, 640, 1165, 1660, 2400], 810), SR, -29, 0.6)]);
// a motor control centre while it is live: its transformer and its starters' coils at 120 Hz and over it, low, a little unevenly; and a switch of 480 V: its lever, the blades home, heavier than a light's switch, and for a moment the
//   current's own buzz (the user: "a subtle electrical buzz/toggle. its sorta like dropping a heavy item vs a light item")
def('mcc_hum', true, () => { const n = SR * 5, m = n + SR, fizz = band(m, 1500, 0.8, 861), slow = band(m, 1.5, 0.7, 862), h = hum(n, [[60, 0.2], [120, 1], [240, 0.55], [360, 0.34], [480, 0.2], [600, 0.13], [720, 0.07], [960, 0.04]]), s = looped(slow, n), z = looped(fizz, n); for (let k = 0; k < n; k++) h[k] = h[k] * (1 + 0.07 * s[k]) + 0.05 * z[k] * (0.6 + 0.4 * Math.sin(2 * Math.PI * 120 * k / SR)); return [toLoudness(h, SR, -33, 0.5)]; });
def('act_disconnect', false, () => { const d = strike(0.95, [[0.004, 0.45, [[142, 0.05, 1], [335, 0.03, 0.7], [900, 0.012, 0.3]], 0.35], [0.1, 1, [[76, 0.1, 1], [148, 0.075, 0.95], [305, 0.045, 0.6], [790, 0.02, 0.32]], 0.3], [0.165, 0.3, [[210, 0.04, 1], [620, 0.018, 0.5]], 0.25]]), z = band(d.length, 2600, 0.6, 871);
  for (let k = Math.round(0.1 * SR); k < d.length; k++) { const t = k / SR - 0.1, e = Math.min(1, t / 0.004) * Math.exp(-t / 0.13) * Math.min(1, (d.length - k) / (0.05 * SR)); let v = 0; for (let h = 1; h <= 14; h++) v += Math.sin(2 * Math.PI * 120 * h * t + h) / h ** 0.55; d[k] += e * (0.16 * v + 0.12 * z[k] * Math.abs(Math.sin(2 * Math.PI * 60 * t))); }
  return [toLoudness(d, SR, -22, 0.75)]; });
// the air itself, all round one: the machine room's own (it is never quiet there), and the plenum's: "almost like a wind tunnel": a broad low rush, with slow gusts and a hollow whistle
const stereo = (m: number, L: [number, number, number][], seed: number) => [0, 1].map(c => mix(m, L.map(([f, q, g], j) => [band(m, f, q, seed + 10 * j + c), g] as [Arr, number])));
def('air_room', true, () => { const n = SR * 8, m = n + SR, C = stereo(m, [[62, 0.8, 1], [125, 0.8, 0.85], [260, 0.7, 0.5], [600, 0.6, 0.2], [1500, 0.6, 0.055]], 600), h = hum(n, [[73, 0.3], [146, 0.2], [120, 0.18]]); return C.map(d => { const o = mix(n, [[looped(d, n), 1], [h, 0.6]]); return toLoudness(o, SR, -27, 0.6); }); });   // (v2.19.13: what the machines near one leave in the room, no sound of its own: silent when they stand)
// ... and the same rush from its place: at a unit's own intake in the plenum's wall
def('air_intake', true, () => { const n = SR * 9, m = n + SR, d = mix(m, [[band(m, 90, 0.7, 641), 0.8], [band(m, 190, 0.6, 642), 1], [band(m, 460, 0.6, 643), 0.8], [band(m, 1050, 0.7, 644), 0.42], [band(m, 2500, 0.6, 645), 0.18]]), g = band(m, 0.8, 0.8, 646), g2 = band(m, 2.4, 0.8, 647); for (let k = 0; k < m; k++) d[k] *= 1 + 0.26 * g[k] + 0.12 * g2[k]; return [toLoudness(looped(d, n), SR, -23, 0.7)]; });
def('air_tunnel', true, () => { const n = SR * 10, m = n + SR, C = stereo(m, [[75, 0.7, 1], [170, 0.6, 1], [420, 0.6, 0.7], [980, 0.7, 0.33], [2300, 0.6, 0.12]], 700), g = band(m, 0.7, 0.8, 760), g2 = band(m, 2.2, 0.8, 761), hoot = stereo(m, [[236, 9, 0.35], [318, 11, 0.25]], 770);
  return C.map((d, c) => { for (let k = 0; k < m; k++) d[k] = d[k] * (1 + 0.24 * g[k] + 0.12 * g2[k]) + hoot[c][k] * (1 + 0.5 * g[k]); return toLoudness(looped(d, n), SR, -22, 0.7); }); });
// the feet: four takes of each (two where one lands), the left's and the right's a little to their side
for (const [kinds, make] of [[['concrete', 'stone', 'gravel', 'soil', 'wood', 'tile'], (k: string, g: Gait, s: number) => groundStep(k as Ground, g, SR, s)], [['grate', 'stair', 'plate', 'steel', 'rung'], (k: string, g: Gait, s: number) => metalStep(k as Underfoot, SR, s * 31 + k.length, g)]] as [string[], (k: string, g: Gait, s: number) => Float32Array][])
  for (const kind of kinds) for (const gait of ['walk', 'run', 'soft', 'land'] as Gait[]) { if (kind === 'rung' && gait !== 'walk') continue; for (let k = 1; k <= (gait === 'land' ? 2 : 4); k++) { const e = gait === 'land' ? 0 : k % 2 ? 0.1 : -0.1; def(`step_${kind}_${gait}_${k}`, false, () => { const d = make(kind, gait, k); return [scaled(d, 1 + e), scaled(d, 1 - e)]; }, 'Player'); } }
