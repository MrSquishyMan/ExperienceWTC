// v2.7.9: the viewer's sounds (src/ui/synth.ts, made in code) written as wave files for Unreal: unreal/import/sounds/*.wav, 48 kHz, 16 bit; run by
// tools/unreal/export.mjs, imported by unreal/scripts/build_audio.py.  v2.7.14: with them the sound design made for Unreal (tools/unreal/foley.ts),
// and sounds.json, the list of them all: each file's name in Unreal, its folder, its sound class (the Audio tab's category), whether it loops, its peak.
//   ui_*              the interface's tick and click (their peaks 0.32 and 0.68 of full scale), played at 1 x Master x Interface
//   step_<kind>_<gait>_<n>   the feet: grate, stair, plate, steel (src/ui/synth.ts, the walk's takes the viewer's own), rung (a ladder: the walk's
//                     only); concrete, stone, gravel, soil, wood, tile (foley.ts); walk, run, soft (crouched), jump, land.  Odd takes the left foot, even
//                     the right (a tenth to its side).  Dry
//   echo_<kind>_<gait>   that step in a closed concrete hall, the echo alone, played with it as much as the place is closed (WTCAmbience).  Until
//                     v2.7.13 a fixed echo was baked into every take: outdoors too
//   cover_<what>, coverecho_<what>   a trench's plate lifted, set down, back on its gaskets (one channel: heard from where it is)
//   amb_<what>        loops: wind, city, room;  far_<what>_<n>   single things far off, the streets' echo with them (one channel: heard from a direction)
// Two equal channels, not one, for what is heard as the body's own (v2.7.10: Unreal plays a mono sound at half level in each ear).
import fs from 'node:fs';
import path from 'node:path';
import { UI_SOUNDS, metalStep, STEP_MIX } from '../../src/ui/synth';
import type { Gait, Underfoot } from '../../src/ui/synth';
import { ambience, echoIR, FAR, farSound, groundStep, loudness, plateSound, toLoudness, type Far, type Ground, type Loop, type Plate } from './foley';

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
  const name = 'S_' + file.split('_').map(w => (w === 'ui' ? 'UI' : w === 'coverecho' ? 'CoverEcho' : /^(step|echo|cover|amb|far|tick|click)$/.test(w) ? w[0].toUpperCase() + w.slice(1) : w)).join('_');
  list.push({ file: file + '.wav', name, folder, category, loop, peak: Math.round(peak * 1e5) / 1e5, seconds: Math.round(n / SR * 1000) / 1000 });
}
/** without its silent tail */
const trim = (ch: Arr[]): Arr[] => { let n = ch[0].length; while (n > 1 && ch.every(c => Math.abs(c[n - 1]) < 2e-5)) n--; return ch.map(c => c.subarray(0, n)); };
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

for (const f of fs.existsSync(out) ? fs.readdirSync(out) : []) if (f.endsWith('.wav')) fs.unlinkSync(path.join(out, f));
fs.mkdirSync(out, { recursive: true });
// the interface's two, louder than the browser viewer plays them (0.18, 0.45): here they stand over the panorama's atmosphere
const UI_GAIN = { tick: 0.32, click: 0.68 };
const scaled = (d: Arr, g: number) => Float64Array.from(d, v => v * g);
for (const k of ['tick', 'click'] as const) { const d = scaled(UI_SOUNDS[k].make(SR), UI_GAIN[k]); wav(`ui_${k}`, '', 'Interface', [d, d]); }

const HALL = echoIR(SR, 1.25, 0.42, 0.011, 99), STREET = echoIR(SR, 2.1, 0.22, 0.05, 7);
const TAKES: Record<Gait, number> = { walk: 4, run: 4, soft: 3, jump: 2, land: 2 };
const METAL_DB: Record<Gait, number> = { walk: 0, run: 3, soft: -9, jump: -4.5, land: 5 };   // against the walk (the viewer's own takes at its 0.34 of full scale)
const ECHO = 0.42;   // the closed hall's echo against the step itself (energy)
const METAL: Underfoot[] = ['grate', 'stair', 'plate', 'steel', 'rung'], GROUND: Ground[] = ['concrete', 'stone', 'gravel', 'soil', 'wood', 'tile'];
let steps = 0;
for (const kind of [...GROUND, ...METAL]) for (const gait of Object.keys(TAKES) as Gait[]) {
  if (kind === 'rung' && gait !== 'walk') continue;
  const metal = (METAL as string[]).includes(kind), own = metal ? [1, 2, 3, 4].reduce((m, k) => m + loudness(scaled(metalStep(kind as Underfoot, SR, STEP_MIX.seed(kind as Underfoot, k)), STEP_MIX.level), SR), 0) / 4 : 0;
  for (let k = 1; k <= TAKES[gait]; k++) {
    const m = metal ? scaled(metalStep(kind as Underfoot, SR, STEP_MIX.seed(kind as Underfoot, k), gait), STEP_MIX.level) : null;
    const d = m ? (gait === 'walk' ? m : toLoudness(m, SR, own + METAL_DB[gait], 0.75)) : groundStep(kind as Ground, gait, SR, k);
    const side = gait === 'jump' || gait === 'land' ? 0 : k % 2 ? 0.1 : -0.1;
    wav(`step_${kind}_${gait}_${k}`, '/Steps', 'Player', trim([scaled(d, 1 + side), scaled(d, 1 - side)])); steps++;
    if (k === 1) wav(`echo_${kind}_${gait}`, '/Steps', 'Player', trim(HALL.map(h => scaled(convolve(Float32Array.from(d), h), ECHO))));
  }
}
for (const what of ['lift', 'set', 'home'] as Plate[]) { const d = plateSound(what, SR); wav(`cover_${what}`, '/Building', 'Building', trim([d])); wav(`coverecho_${what}`, '/Building', 'Building', trim(HALL.map(h => scaled(convolve(d, h), ECHO)))); }
for (const what of ['wind', 'city', 'room'] as Loop[]) wav(`amb_${what}`, '/Ambience', 'Environment', ambience(what, SR), true);
for (const what of Object.keys(FAR) as Far[]) for (let k = 1; k <= FAR[what].takes; k++) {
  const d = farSound(what, k, SR), w = convolve(d, STREET[k % 2]); let e = 0, ew = 0; for (const v of d) e += v * v; for (const v of w) ew += v * v;
  const o = new Float64Array(w.length), gw = FAR[what].wet * Math.sqrt(e / ew); for (let i = 0; i < o.length; i++) o[i] = (d[i] ?? 0) + gw * w[i];
  toLoudness(o, SR, FAR[what].dba, 0.6);
  wav(`far_${what}_${k}`, '/Ambience', 'Environment', trim([o]));
}
fs.writeFileSync(path.join(out, 'sounds.json'), JSON.stringify(list, null, 1));
const mb = list.reduce((m, e) => m + fs.statSync(path.join(out, e.file)).size, 0) / 1048576;
console.log(`sounds: ${list.length} (${steps} steps of ${GROUND.length + METAL.length} kinds, their echoes, the covers, ${list.filter(e => e.loop).length} loops, ${list.filter(e => e.name.startsWith('S_Far')).length} far off), ${mb.toFixed(0)} MB -> ${out}`);
