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

fs.writeFileSync(path.join(out, 'sounds.json'), JSON.stringify(list, null, 1));
console.log(`sounds: ${list.length} -> ${out}`);
