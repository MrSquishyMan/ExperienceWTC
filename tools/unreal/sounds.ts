// v2.7.9: the viewer's sounds (src/ui/synth.ts, made in code) written as wave files for Unreal: unreal/import/sounds/*.wav, 48 kHz, 16 bit;
// v2.7.10: two equal channels, not one (Unreal plays a mono sound at half level in each ear, the browser at full level in both: the
// interface's sounds came out 6 dB under the feet's, against the viewer's balance; the menu test's recordings, v2.7.10).  Each at its gain in the viewer (the tick 0.18, the click 0.45 of full scale), so that Unreal plays it at 1 times Master x its
// category, as the browser does.  Run by tools/unreal/export.mjs; imported by unreal/scripts/build_audio.py.
// v2.7.10: the feet on metal, the viewer's four takes of each (grate, stair, plate, steel, rung): step_<kind>_<1-4>.wav, stereo, the take at the
// viewer's 0.34 of full scale with its 0.22 into the basement's echo baked in (each ear its own, as the viewer's convolver); Unreal plays one at the
// step's gain (0.45 - 1.5) x 0.85 - 1.15 x Master x Player, at 0.94 - 1.06 of its pitch (WTCAudio).
import fs from 'node:fs';
import path from 'node:path';
import { UI_SOUNDS, metalStep, roomIR, STEP_MIX } from '../../src/ui/synth';
import type { Underfoot } from '../../src/ui/synth';

const SR = 48000;
const out = path.join(process.argv[2] ?? 'unreal/import', 'sounds');

function wav(file: string, d: Float32Array, gain: number) {
  const c = Float64Array.from(d, v => v * gain);
  wav2(file, c, c);
  return `${file} (${(d.length / SR * 1000).toFixed(0)} ms, peak ${gain})`;
}

function wav2(file: string, L: Float64Array, R: Float64Array) {
  const n = L.length, b = Buffer.alloc(44 + n * 4);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVE', 8);
  b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);   // PCM, stereo
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) for (const [c, d] of [[0, L], [1, R]] as [number, Float64Array][]) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(d[i] * 32767))), 44 + i * 4 + c * 2);
  fs.writeFileSync(path.join(out, file), b);
}
/** in-place radix-2 FFT (inv: the inverse, unscaled) */
function fft(re: Float64Array, im: Float64Array, inv: boolean) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (inv ? 2 : -2) * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < n; i += len) { let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) { const p = i + k, q = p + len / 2, xr = re[q] * cr - im[q] * ci, xi = re[q] * ci + im[q] * cr;
        re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } }
  }
}
/** a (dry) convolved with h, the full length */
function convolve(a: Float32Array, h: Float32Array): Float64Array {
  const m = a.length + h.length - 1; let n = 1; while (n < m) n <<= 1;
  const ar = new Float64Array(n), ai = new Float64Array(n), hr = new Float64Array(n), hi = new Float64Array(n);
  ar.set(a); hr.set(h); fft(ar, ai, false); fft(hr, hi, false);
  for (let i = 0; i < n; i++) { const r = ar[i] * hr[i] - ai[i] * hi[i], im = ar[i] * hi[i] + ai[i] * hr[i]; ar[i] = r; ai[i] = im; }
  fft(ar, ai, true); const o = new Float64Array(m); for (let i = 0; i < m; i++) o[i] = ar[i] / n; return o;
}

fs.mkdirSync(out, { recursive: true });
const made = [wav('ui_tick.wav', UI_SOUNDS.tick.make(SR), UI_SOUNDS.tick.gain), wav('ui_click.wav', UI_SOUNDS.click.make(SR), UI_SOUNDS.click.gain)];
const [IL, IR] = roomIR(SR), KINDS: Underfoot[] = ['grate', 'stair', 'plate', 'steel', 'rung'];
let peak = 0, steps = 0;
for (const kind of KINDS) for (let k = 1; k <= STEP_MIX.takes; k++) {
  const d = metalStep(kind, SR, STEP_MIX.seed(kind, k)), ch = [IL, IR].map(h => convolve(d, h));
  for (const c of ch) for (let i = 0; i < c.length; i++) { c[i] = STEP_MIX.level * ((i < d.length ? d[i] : 0) + STEP_MIX.wet * c[i]); peak = Math.max(peak, Math.abs(c[i])); }
  let n = ch[0].length; while (n > 1 && Math.abs(ch[0][n - 1]) < 2e-5 && Math.abs(ch[1][n - 1]) < 2e-5) n--;   // the echo's silent tail
  wav2(`step_${kind}_${k}.wav`, ch[0].subarray(0, n), ch[1].subarray(0, n)); steps++;
}
if (peak > 1) throw new Error(`a step's take clips (peak ${peak.toFixed(3)})`);
console.log(`sounds: ${made.join(', ')}; ${steps} steps (${KINDS.join(', ')}, ${STEP_MIX.takes} takes each, peak ${peak.toFixed(3)}) -> ${out}`);
