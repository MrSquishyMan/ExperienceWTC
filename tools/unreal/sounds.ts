// v2.7.9: the interface's sounds (src/ui/synth.ts, made in code) written as wave files for Unreal: unreal/import/sounds/*.wav, 48 kHz, 16 bit; run by
// tools/unreal/export.mjs, imported by unreal/scripts/build_audio.py from sounds.json, the list of them: each file's name in Unreal, its folder, its sound
// class (the Audio tab's category), whether it loops, its peak.
//   ui_*              the interface's tick and click (their peaks 0.32 and 0.68 of full scale), played at 1 x Master x Interface
// The feet's, the covers' and the atmosphere's (v2.7.10, v2.7.14: tools/unreal/foley.ts, at 96bceb2) are out since v2.7.15: made by formula, the user found
// them wrong.  Recorded ones go through the same list.
// Two equal channels, not one, for what is heard as the body's own (v2.7.10: Unreal plays a mono sound at half level in each ear).
import fs from 'node:fs';
import path from 'node:path';
import { UI_SOUNDS } from '../../src/ui/synth';

const SR = 48000;
const out = path.join(process.argv[2] ?? 'unreal/import', 'sounds');
interface Entry { file: string; name: string; folder: string; category: string; loop: boolean; peak: number; seconds: number }
const list: Entry[] = [];
type Arr = Float32Array | Float64Array;

/** one or two channels as a wave file, and its line in the list */
function wav(file: string, folder: string, category: string, ch: Arr[], loop = false) {
  const n = ch[0].length, c = ch.length, b = Buffer.alloc(44 + n * 2 * c); let peak = 0;
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2 * c, 4); b.write('WAVE', 8);
  b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(c, 22);   // PCM
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2 * c, 28); b.writeUInt16LE(2 * c, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(n * 2 * c, 40);
  for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) { const v = ch[k][i]; peak = Math.max(peak, Math.abs(v)); b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(v * 32767))), 44 + (i * c + k) * 2); }
  if (peak > 1) throw new Error(`${file} clips (peak ${peak.toFixed(3)})`);
  fs.writeFileSync(path.join(out, file + '.wav'), b);
  const name = 'S_' + file.split('_').map(w => (w === 'ui' ? 'UI' : w[0].toUpperCase() + w.slice(1))).join('_');
  list.push({ file: file + '.wav', name, folder, category, loop, peak: Math.round(peak * 1e5) / 1e5, seconds: Math.round(n / SR * 1000) / 1000 });
}
for (const f of fs.existsSync(out) ? fs.readdirSync(out) : []) if (f.endsWith('.wav')) fs.unlinkSync(path.join(out, f));
fs.mkdirSync(out, { recursive: true });
// the interface's two, louder than the browser viewer plays them (0.18, 0.45)
const UI_GAIN = { tick: 0.32, click: 0.68 };
const scaled = (d: Arr, g: number) => Float64Array.from(d, v => v * g);
for (const k of ['tick', 'click'] as const) { const d = scaled(UI_SOUNDS[k].make(SR), UI_GAIN[k]); wav(`ui_${k}`, '', 'Interface', [d, d]); }

// v2.16.0: the elevator's: a gong struck once (the arrival chime), the alarm bell under the car, struck eleven times a second, the buzzer.  A struck shell or bar rings in partials that
// do not stand in whole numbers to one another, the high ones dying first: those are what is summed here (their pitches and decays ASSUMED; no recording of these is at hand).  Heard
// from their places: one channel.
const ring = (d: Float64Array, at: number, partials: [number, number, number][], g: number) => {   // [Hz, seconds to 1/e, loudness]
  for (let n = Math.round(at * SR); n < d.length; n++) { const t = n / SR - at, on = Math.min(1, t / 0.0012); let v = 0; for (const [f, tau, a] of partials) v += a * Math.exp(-t / tau) * Math.sin(2 * Math.PI * f * t); d[n] += v * on * g; }
};
const peakTo = (d: Float64Array, p: number) => { let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); return scaled(d, p / m); };
{ const d = new Float64Array(SR * 2.6); ring(d, 0, [[784, 0.62, 1], [787.2, 0.6, 0.5], [2161, 0.24, 0.34], [4236, 0.1, 0.16], [7003, 0.04, 0.09]], 1); for (let n = 0; n < SR * 0.2; n++) d[d.length - 1 - n] *= n / (SR * 0.2); wav('lift_chime', '', 'Building', [peakTo(d, 0.5)]); }
{ // (a loop of one second: the strokes before it still ring into it)
  const S = 11, d = new Float64Array(SR * 4); for (let k = 0; k < S * 4; k++) ring(d, k / S, [[1870, 0.2, 1], [1883, 0.19, 0.6], [3420, 0.11, 0.62], [5290, 0.06, 0.4], [7610, 0.03, 0.22]], 1);
  wav('lift_bell', '', 'Building', [peakTo(d.slice(SR * 3), 0.55)], true); }
{ const d = new Float64Array(SR * 0.7); for (let n = 0; n < d.length; n++) { const t = n / SR, e = Math.min(1, t / 0.008, (0.7 - t) / 0.02); let v = 0; for (let h = 1; h <= 15; h++) v += Math.sin(2 * Math.PI * 120 * h * t) * (h % 2 ? 1 : 0.35) / Math.pow(h, 0.7) * Math.exp(-Math.pow((h * 120 - 900) / 900, 2)); d[n] = v * e; } wav('lift_buzzer', '', 'Building', [peakTo(d, 0.3)]); }

// v2.18.2: the machine room's, soft (the user: "avoiding things that are overly loud or quiet for what they are, or too dramatic"): a belted fan and a pump heard from beside them, water out of a bibb,
// the fire alarm's horn and its panel's buzzer; and what the hand does: a switch, a breaker, a button, a valve's wheel.  ASSUMED, made here (noise through resonances and the hum of what turns; no recording)
const rnd = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; };
/** noise through a band-pass (Hz, its breadth in octaves about), n samples */
const band = (n: number, f: number, q: number, seed: number) => { const r = rnd(seed), w = 2 * Math.PI * f / SR, a = Math.sin(w) / (2 * q), a0 = 1 + a, d = new Float64Array(n); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let k = -SR / 2; k < n; k++) { const x = r(), y = (a * x - a * x2 + 2 * Math.cos(w) * y1 - (1 - a) * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; if (k >= 0) d[k] = y; } let e = 0; for (const v of d) e += v * v; return scaled(d, 1 / Math.sqrt(e / n)); };
/** a loop out of a longer stretch: its end runs over into its beginning */
const looped = (d: Float64Array, n: number) => { const x = d.length - n, o = d.slice(0, n); for (let k = 0; k < x; k++) { const t = k / x * Math.PI / 2; o[k] = d[k] * Math.sin(t) + d[n + k] * Math.cos(t); } return o; };
const mix = (n: number, parts: [Arr, number][]) => { const d = new Float64Array(n); for (const [p, g] of parts) for (let k = 0; k < n && k < p.length; k++) d[k] += p[k] * g; return d; };
/** a hum whose pitches go a whole number of times into the loop */
const hum = (n: number, L: [number, number][]) => { const T = n / SR, d = new Float64Array(n); L.forEach(([f, a], j) => { const w = 2 * Math.PI * Math.round(f * T) / T; for (let k = 0; k < n; k++) d[k] += a * Math.sin(w * k / SR + j * 1.7); }); return d; };
{ const n = SR * 6, m = n + SR, air = mix(m, [[band(m, 90, 0.7, 11), 1], [band(m, 210, 0.7, 12), 0.62], [band(m, 520, 0.7, 13), 0.19], [band(m, 1300, 0.6, 14), 0.05]]), T = 6;   // (the belts: a slow unevenness, five and seven times in the loop)
  for (let k = 0; k < m; k++) { const t = k / SR; air[k] *= 1 + 0.07 * Math.sin(2 * Math.PI * 5 / T * t) + 0.05 * Math.sin(2 * Math.PI * 43 / T * t); }
  wav('mach_fan', '', 'Building', [peakTo(mix(n, [[looped(air, n), 1], [hum(n, [[73, 0.55], [146, 0.2], [120, 0.22], [29.2, 0.25]]), 1]]), 0.5)], true); }
{ const n = SR * 4, m = n + SR; wav('mach_pump', '', 'Building', [peakTo(mix(n, [[looped(mix(m, [[band(m, 160, 0.8, 21), 0.5], [band(m, 700, 0.8, 22), 0.22], [band(m, 1900, 0.8, 23), 0.08]]), n), 1], [hum(n, [[29.2, 0.22], [58.4, 0.3], [120, 0.7], [240, 0.32], [360, 0.12], [175, 0.18]]), 1]]), 0.45)], true); }
{ const n = SR * 4, m = n + SR, d = mix(m, [[band(m, 1100, 0.7, 31), 0.5], [band(m, 2700, 0.6, 32), 0.42], [band(m, 5200, 0.7, 33), 0.12]]), r = rnd(34); let g = 1, to = 1; for (let k = 0; k < m; k++) { if (k % 1600 === 0) to = 1 + 0.28 * r(); g += (to - g) * 0.0012; d[k] *= g; } wav('water_tap', '', 'Building', [peakTo(looped(d, n), 0.4)], true); }
{ const n = SR * 2, d = new Float64Array(n); for (let k = 0; k < n; k++) { const t = k / SR; let v = 0; for (let h = 1; h <= 14; h++) v += Math.sin(2 * Math.PI * 420 * h * t + h * h * 0.4) * Math.exp(-Math.pow((h * 420 - 2100) / 1500, 2)) + 0.25 * Math.sin(2 * Math.PI * 420 * h * t) / h; d[k] = v * (0.86 + 0.14 * Math.sin(2 * Math.PI * 60 * t)); } wav('fa_horn', '', 'Building', [peakTo(d, 0.45)], true); }
{ const n = SR, d = new Float64Array(n); for (let k = 0; k < n; k++) { const t = k / SR, e = Math.max(0, Math.min(1, t / 0.004, (0.5 - t) / 0.01)); d[k] = e * (Math.sin(2 * Math.PI * 2800 * t) + 0.18 * Math.sin(2 * Math.PI * 5600 * t)); } wav('fa_buzzer', '', 'Building', [peakTo(d, 0.3)], true); }
// v2.18.4: the elevator under way, heard in the car: the ropes' and the shoes' low rush on the rails; and the doors of the building: the latch as one opens, the leaf home in its frame
{ const n = SR * 5, m = n + SR, d = mix(m, [[band(m, 70, 0.8, 61), 1], [band(m, 190, 0.8, 62), 0.4], [band(m, 620, 0.7, 63), 0.1]]); for (let k = 0; k < m; k++) d[k] *= 1 + 0.12 * Math.sin(2 * Math.PI * 3 / 5 * k / SR); wav('lift_run', '', 'Building', [peakTo(mix(n, [[looped(d, n), 1], [hum(n, [[60, 0.35], [120, 0.18]]), 1]]), 0.42)], true); }
const strike = (dur: number, hits: [number, number, [number, number, number][], number][]) => { const n = Math.round(SR * dur), d = new Float64Array(n); hits.forEach(([at, g, P, tick], j) => { ring(d, at, P, g); const b = band(Math.round(SR * 0.05), 2400, 0.7, 41 + j); for (let k = 0; k < b.length; k++) { const q = Math.round(at * SR) + k; if (q < n) d[q] += b[k] * tick * g * Math.exp(-k / SR / 0.006); } }); for (let k = 0; k < SR * 0.02; k++) d[n - 1 - k] *= k / (SR * 0.02); return d; };
wav('act_switch', '', 'Building', [peakTo(strike(0.4, [[0.004, 0.45, [[620, 0.012, 1], [1480, 0.008, 0.5]], 0.5], [0.075, 1, [[165, 0.045, 1], [410, 0.03, 0.8], [1130, 0.016, 0.5], [2650, 0.008, 0.25]], 0.6]]), 0.5)]);
wav('act_breaker', '', 'Building', [peakTo(strike(0.22, [[0.004, 0.3, [[1700, 0.006, 1]], 0.5], [0.035, 1, [[380, 0.016, 0.8], [980, 0.012, 1], [2350, 0.007, 0.6]], 0.9]]), 0.42)]);
wav('act_button', '', 'Building', [peakTo(strike(0.25, [[0.004, 1, [[820, 0.009, 1], [1900, 0.006, 0.6]], 0.6], [0.12, 0.5, [[1050, 0.008, 1], [2300, 0.005, 0.5]], 0.5]]), 0.36)]);
wav('door_open', '', 'Building', [peakTo(strike(0.35, [[0.004, 0.6, [[900, 0.008, 1], [2100, 0.006, 0.6]], 0.6], [0.09, 1, [[320, 0.02, 1], [1250, 0.01, 0.5]], 0.5]]), 0.3)]);
wav('door_shut', '', 'Building', [peakTo(strike(0.6, [[0.004, 1, [[82, 0.07, 1], [175, 0.05, 0.7], [390, 0.02, 0.3]], 0.12], [0.05, 0.35, [[1100, 0.009, 1], [2400, 0.006, 0.5]], 0.5]]), 0.42)]);
{ const n = Math.round(SR * 1.9), d = mix(n, [[band(n, 480, 1.4, 51), 1], [band(n, 1250, 1.6, 52), 0.35]]); for (let k = 0; k < n; k++) { const t = k / SR; let e = 0; for (const [a, b] of [[0.02, 0.55], [0.68, 1.2], [1.32, 1.85]]) if (t > a && t < b) e = Math.pow(Math.sin(Math.PI * (t - a) / (b - a)), 0.8); d[k] *= e * (0.75 + 0.25 * Math.sin(2 * Math.PI * 23 * t)); } wav('act_valve', '', 'Building', [peakTo(d, 0.3)]); }

fs.writeFileSync(path.join(out, 'sounds.json'), JSON.stringify(list, null, 1));
console.log(`sounds: ${list.length} -> ${out}`);
