// v2.7.9: the viewer's sounds (src/ui/synth.ts, made in code) written as wave files for Unreal: unreal/import/sounds/*.wav, 48 kHz, mono,
// 16 bit.  Each at its gain in the viewer (the tick 0.18, the click 0.45 of full scale), so that Unreal plays it at 1 times Master x its
// category, as the browser does.  Run by tools/unreal/export.mjs; imported by unreal/scripts/build_audio.py.
import fs from 'node:fs';
import path from 'node:path';
import { UI_SOUNDS } from '../../src/ui/synth';

const SR = 48000;
const out = path.join(process.argv[2] ?? 'unreal/import', 'sounds');

function wav(file: string, d: Float32Array, gain: number) {
  const n = d.length, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVE', 8);
  b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);   // PCM, mono
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(d[i] * gain * 32767))), 44 + i * 2);
  fs.writeFileSync(path.join(out, file), b);
  return `${file} (${(n / SR * 1000).toFixed(0)} ms, peak ${gain})`;
}

fs.mkdirSync(out, { recursive: true });
const made = [wav('ui_tick.wav', UI_SOUNDS.tick.make(SR), UI_SOUNDS.tick.gain), wav('ui_click.wav', UI_SOUNDS.click.make(SR), UI_SOUNDS.click.gain)];
console.log(`sounds: ${made.join(', ')} -> ${out}`);
