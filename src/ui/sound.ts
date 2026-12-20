// Interface sounds (v2.0.40), and the feet on metal (v2.6.9, below): a soft tick when the pointer moves onto a button and a click when one is chosen, on the title
// screen, the pause menu and their panels.  Made in code (synth.ts, no sound files): short filtered noise transients with a small
// body, rendered once into buffers and played here (Web Audio).  Volume: Master x Interface (Options -> Audio).  The browser lets sound start only after the
// page's first click or key press, so the hover ticks before that are silent.
import { settings } from './settings';
import type { Underfoot } from '../engine/player';
import { UI_SOUNDS, metalStep } from './synth';   // v2.7.9: the sounds themselves (shared with the Unreal export)

let ctx: AudioContext | null = null;
let tick: AudioBuffer | null = null, click: AudioBuffer | null = null;

/** a mono buffer of these samples */
function buffer(c: AudioContext, d: Float32Array): AudioBuffer { const b = c.createBuffer(1, d.length, c.sampleRate); b.getChannelData(0).set(d); return b; }

function ensure(): AudioContext | null {
  if (!ctx) {
    try { ctx = new AudioContext(); } catch { return null; }
    tick = buffer(ctx, UI_SOUNDS.tick.make(ctx.sampleRate));
    click = buffer(ctx, UI_SOUNDS.click.make(ctx.sampleRate));
  }
  if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
  return ctx;
}
// the first gesture unlocks the audio
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { ensure(); }, { capture: true });

function play(b: AudioBuffer | null, gain: number) {
  const c = ensure(); if (!c || !b || c.state !== 'running') return;
  const v = settings.vol.master * settings.vol.interface * gain; if (v <= 0) return;
  const src = c.createBufferSource(), g = c.createGain(); g.gain.value = v;
  src.buffer = b; src.connect(g).connect(c.destination); src.start();
}
export const uiSound = {
  hover: () => play(tick, UI_SOUNDS.tick.gain),
  select: () => play(click, UI_SOUNDS.click.gain),
};

// ------------------------------------------------------------------------------------------------ the feet on metal (v2.6.9: the takes made in synth.ts)
const takes: Partial<Record<Underfoot, AudioBuffer[]>> = {};
let echo: ConvolverNode | null = null, lastTake = 0;
function room(c: AudioContext): ConvolverNode {   // a concrete basement: 0.9 s, dull, starting 12 ms late
  if (echo) return echo;
  const sr = c.sampleRate, n = Math.ceil(0.9 * sr), b = c.createBuffer(2, n, sr); let s = 99;
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let y = 0, e2 = 0; for (let i = Math.round(0.012 * sr); i < n; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; y += 0.35 * ((s / 2147483648 - 1) - y); d[i] = y * Math.exp(-i / sr / 0.16); e2 += d[i] * d[i]; } const g = 1 / Math.sqrt(e2); for (let i = 0; i < n; i++) d[i] *= g; }
  echo = c.createConvolver(); echo.normalize = false; echo.buffer = b; echo.connect(c.destination); return echo;
}
export function footstep(kind: Underfoot, gain: number) {
  const c = ensure(); if (!c || c.state !== 'running') return;
  const v = settings.vol.master * settings.vol.player * gain * 0.34; if (v <= 0) return;
  const T = takes[kind] ??= [1, 2, 3, 4].map(k => { const f = metalStep(kind, c.sampleRate, k * 31 + kind.length), b = c.createBuffer(1, f.length, c.sampleRate); b.getChannelData(0).set(f); return b; });
  lastTake = (lastTake + 1 + Math.floor(Math.random() * 3)) % 4;   // never the same take twice running
  const src = c.createBufferSource(), g = c.createGain(), wet = c.createGain(); src.buffer = T[lastTake]; src.playbackRate.value = 0.94 + 0.12 * Math.random();
  g.gain.value = v * (0.85 + 0.3 * Math.random()); wet.gain.value = 0.22;
  src.connect(g); g.connect(c.destination); g.connect(wet).connect(room(c)); src.start();
}
