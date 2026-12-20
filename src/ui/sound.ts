// Interface sounds (v2.0.40), and the feet on metal (v2.6.9, below): a soft tick when the pointer moves onto a button and a click when one is chosen, on the title
// screen, the pause menu and their panels.  Made in code (synth.ts, no sound files): short filtered noise transients with a small
// body, rendered once into buffers and played here (Web Audio).  Volume: Master x Interface (Options -> Audio).  The browser lets sound start only after the
// page's first click or key press, so the hover ticks before that are silent.
import { settings } from './settings';
import type { Underfoot } from '../engine/player';
import { UI_SOUNDS, metalStep, roomIR, STEP_MIX } from './synth';   // v2.7.9: the sounds themselves (shared with the Unreal export)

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
function room(c: AudioContext): ConvolverNode {   // a concrete basement (synth.ts)
  if (echo) return echo;
  const [L, R] = roomIR(c.sampleRate), b = c.createBuffer(2, L.length, c.sampleRate); b.getChannelData(0).set(L); b.getChannelData(1).set(R);
  echo = c.createConvolver(); echo.normalize = false; echo.buffer = b; echo.connect(c.destination); return echo;
}
export function footstep(kind: Underfoot, gain: number) {
  const c = ensure(); if (!c || c.state !== 'running') return;
  const v = settings.vol.master * settings.vol.player * gain * STEP_MIX.level; if (v <= 0) return;
  const T = takes[kind] ??= Array.from({ length: STEP_MIX.takes }, (_, i) => i + 1).map(k => { const f = metalStep(kind, c.sampleRate, STEP_MIX.seed(kind, k)), b = c.createBuffer(1, f.length, c.sampleRate); b.getChannelData(0).set(f); return b; });
  lastTake = (lastTake + 1 + Math.floor(Math.random() * 3)) % 4;   // never the same take twice running
  const src = c.createBufferSource(), g = c.createGain(), wet = c.createGain(); src.buffer = T[lastTake]; src.playbackRate.value = 0.94 + 0.12 * Math.random();
  g.gain.value = v * (0.85 + 0.3 * Math.random()); wet.gain.value = STEP_MIX.wet;
  src.connect(g); g.connect(c.destination); g.connect(wet).connect(room(c)); src.start();
}
