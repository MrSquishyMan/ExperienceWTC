// Interface sounds (v2.0.40): a soft tick when the pointer moves onto a button and a click when one is chosen, on the title
// screen, the pause menu and their panels.  Made here (Web Audio, no sound files): short filtered noise transients with a small
// body, rendered once into buffers.  Volume: Master x Interface (Options -> Audio).  The browser lets sound start only after the
// page's first click or key press, so the hover ticks before that are silent.
import { settings } from './settings';

let ctx: AudioContext | null = null;
let tick: AudioBuffer | null = null, click: AudioBuffer | null = null;

/** a transient: noise through a resonance at f (Hz), decaying with time constant tau (s), plus a sine body at fb */
function render(c: AudioContext, dur: number, f: number, q: number, tau: number, fb: number, body: number, seed: number): AudioBuffer {
  const sr = c.sampleRate, n = Math.ceil(dur * sr), b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
  // two-pole resonator (band-pass) over white noise
  const w = 2 * Math.PI * f / sr, r = Math.exp(-w / (2 * q)), a1 = 2 * r * Math.cos(w), a2 = -r * r;
  let y1 = 0, y2 = 0, s = seed >>> 0 || 1, peak = 0;
  for (let i = 0; i < n; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const x = (s / 4294967296) * 2 - 1, t = i / sr;
    const y = x * (1 - r) + a1 * y1 + a2 * y2; y2 = y1; y1 = y;
    const env = Math.exp(-t / tau) * Math.min(1, t * sr / 24);          // ~0.5 ms attack: no step at the start
    d[i] = y * env + body * Math.sin(2 * Math.PI * fb * t) * Math.exp(-t / (tau * 1.6));
    peak = Math.max(peak, Math.abs(d[i]));
  }
  for (let i = 0; i < n; i++) d[i] /= peak || 1;
  return b;
}

function ensure(): AudioContext | null {
  if (!ctx) {
    try { ctx = new AudioContext(); } catch { return null; }
    tick = render(ctx, 0.03, 3200, 6, 0.004, 1800, 0.15, 7);
    click = render(ctx, 0.08, 1500, 3, 0.009, 220, 0.55, 11);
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
  hover: () => play(tick, 0.18),
  select: () => play(click, 0.45),
};
