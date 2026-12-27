// Interface sounds (v2.0.40; the feet on metal, v2.6.9, out in v2.7.15, the user's word): a soft tick when the pointer moves onto a button and a click when one is chosen, on the title
// screen, the pause menu and their panels.  Made in code (synth.ts, no sound files): short filtered noise transients with a small
// body, rendered once into buffers and played here (Web Audio).  Volume: Master x Interface (Options -> Audio).  The browser lets sound start only after the
// page's first click or key press, so the hover ticks before that are silent.
import { settings } from './settings';
import { UI_SOUNDS } from './synth';   // v2.7.9: the sounds themselves (shared with the Unreal export)

let ctx: AudioContext | null = null;
let tick: AudioBuffer | null = null, click: AudioBuffer | null = null;

/** a mono buffer of these samples */
function buffer(c: AudioContext, d: Float32Array): AudioBuffer { const b = c.createBuffer(1, d.length, c.sampleRate); b.getChannelData(0).set(d); return b; }

/** the page's sound, once it may sound (v2.19.10: the building's and the feet's use it too: plant_sound.ts) */
export function ensure(): AudioContext | null {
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
