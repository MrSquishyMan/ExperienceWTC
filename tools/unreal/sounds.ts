// v2.7.9: the interface's sounds (src/ui/synth.ts, made in code) written as wave files for Unreal: unreal/import/sounds/*.wav, 48 kHz, 16 bit; run by
// tools/unreal/export.mjs, imported by unreal/scripts/build_audio.py from sounds.json, the list of them: each file's name in Unreal, its folder, its sound
// class (the Audio tab's category), whether it loops, its peak.
//   ui_*              the interface's tick and click (their peaks 0.32 and 0.68 of full scale), played at 1 x Master x Interface
//   step_*            the feet, softly (v2.19.1: src/ui/foley.ts)
// The covers' and the atmosphere's (v2.7.14, at 96bceb2) are out since v2.7.15.
// Two equal channels, not one, for what is heard as the body's own (v2.7.10: Unreal plays a mono sound at half level in each ear).
import fs from 'node:fs';
import path from 'node:path';
import { UI_SOUNDS } from '../../src/ui/synth';
import { SOUNDS, SR, scaled, type Arr } from '../../src/ui/building_sounds';

const out = path.join(process.argv[2] ?? 'unreal/import', 'sounds');
interface Entry { file: string; name: string; folder: string; category: string; loop: boolean; peak: number; seconds: number }
const list: Entry[] = [];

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
for (const k of ['tick', 'click'] as const) { const d = scaled(UI_SOUNDS[k].make(SR), UI_GAIN[k]); wav(`ui_${k}`, '', 'Interface', [d, d]); }
// the building's and the feet's (v2.19.10: src/ui/building_sounds.ts)
for (const [file, s] of SOUNDS) wav(file, s.category === 'Player' ? '/Steps' : '', s.category, s.make(), s.loop);

fs.writeFileSync(path.join(out, 'sounds.json'), JSON.stringify(list, null, 1));
console.log(`sounds: ${list.length} -> ${out}`);
