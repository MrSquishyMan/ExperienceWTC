// Interface sounds (v2.0.40), and the feet on metal (v2.6.9, below): a soft tick when the pointer moves onto a button and a click when one is chosen, on the title
// screen, the pause menu and their panels.  Made here (Web Audio, no sound files): short filtered noise transients with a small
// body, rendered once into buffers.  Volume: Master x Interface (Options -> Audio).  The browser lets sound start only after the
// page's first click or key press, so the hover ticks before that are silent.
import { settings } from './settings';
import type { Underfoot } from '../engine/player';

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

// ------------------------------------------------------------------------------------------------ the feet on metal (v2.6.9)
// The user: "that clanky metallic stepping sound" on the iron ladders and stairs, the subway grating and the other metal surfaces.  Made here too: a struck
// plate's ring is a handful of inharmonic modes dying away, the high ones first; the shoe adds a short dull knock, loose parts a second, lighter strike a
// moment after.  Four takes of each, played at slightly different pitch, with a little of a concrete basement's echo.  Volume: Master x Player.
interface Voice { modes: [number, number, number][]; knock: [number, number, number]; rattle: number; dur: number }   // modes: Hz, level, seconds; knock: Hz, level, seconds
const VOICES: Record<Underfoot, Voice> = {
  // thin bars in a frame: bright, short, with a rattle on its ledger angles
  grate: { modes: [[212, 0.5, 0.09], [467, 0.75, 0.1], [731, 0.8, 0.085], [1180, 0.75, 0.07], [1723, 0.55, 0.055], [2540, 0.4, 0.04], [3610, 0.28, 0.028], [4890, 0.16, 0.02]], knock: [150, 0.8, 0.018], rattle: 0.5, dur: 0.5 },
  // a tread pan between two stringers: lower, it rings on a little
  stair: { modes: [[148, 0.9, 0.16], [317, 1, 0.19], [548, 0.85, 0.16], [893, 0.7, 0.12], [1406, 0.5, 0.09], [2230, 0.32, 0.055], [3320, 0.17, 0.035]], knock: [105, 0.9, 0.022], rattle: 0.28, dur: 0.75 },
  // a loose checkered plate on its gaskets over a hollow trench
  plate: { modes: [[96, 0.7, 0.18], [205, 0.85, 0.19], [372, 0.85, 0.15], [640, 0.65, 0.11], [1080, 0.45, 0.08], [1840, 0.27, 0.05], [3050, 0.15, 0.03]], knock: [70, 0.9, 0.03], rattle: 0.35, dur: 0.75 },
  // heavy steel (a beam's flange, a sill): a thud with a faint ring
  steel: { modes: [[236, 0.5, 0.06], [603, 0.4, 0.07], [1240, 0.22, 0.05], [2480, 0.12, 0.03]], knock: [120, 1, 0.02], rattle: 0, dur: 0.35 },
  // a rung between its side bars
  rung: { modes: [[188, 0.5, 0.11], [524, 0.95, 0.17], [1012, 0.75, 0.15], [1655, 0.5, 0.11], [2480, 0.3, 0.07], [3870, 0.16, 0.04]], knock: [140, 0.7, 0.016], rattle: 0.22, dur: 0.65 },
};
/** one take, at the rate sr (seed: its own small differences in pitch and level); exported for the sound check */
export function metalStep(kind: Underfoot, sr: number, seed: number): Float32Array {
  const V = VOICES[kind], n = Math.ceil(V.dur * sr), d = new Float32Array(n);
  let s = (seed * 2654435761) >>> 0 || 1; const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  const strike = (t0: number, g: number, lift: number) => {
    const i0 = Math.round(t0 * sr);
    for (const [f0, a0, tau0] of V.modes) {
      const f = f0 * lift * (0.985 + 0.03 * rnd()), a = a0 * g * (0.65 + 0.6 * rnd()), tau = tau0 * (0.85 + 0.3 * rnd()), ph = 2 * Math.PI * rnd(), w = 2 * Math.PI * f / sr;
      const beat = 1 + 0.004 * (rnd() - 0.5), w2 = w * beat;   // each mode in two nearly equal halves: a plate is never quite symmetrical
      for (let i = i0; i < n; i++) { const t = (i - i0) / sr, e = Math.exp(-t / tau); if (e < 1e-4) break; d[i] += a * e * Math.min(1, t * 2500) * 0.5 * (Math.sin(w * (i - i0) + ph) + Math.sin(w2 * (i - i0) + ph)); }
    }
    // the shoe: a knock and a little grit
    const [kf, ka, kt] = V.knock; let y = 0;
    for (let i = i0; i < n; i++) { const t = (i - i0) / sr, e = Math.exp(-t / kt); if (e < 1e-4) break; y += 0.28 * ((rnd() * 2 - 1) - y); d[i] += g * e * Math.min(1, t * 1500) * (ka * Math.sin(2 * Math.PI * kf * t) + 0.9 * y); }
  };
  strike(0, 1, 1);                                                                        // the heel
  strike(0.055 + 0.03 * rnd(), 0.38 + 0.15 * rnd(), 1.0);                                 // the ball of the foot
  if (V.rattle) { strike(0.024 + 0.02 * rnd(), V.rattle * 0.6, 1.19); strike(0.085 + 0.04 * rnd(), V.rattle * (0.35 + 0.3 * rnd()), 1.27); }   // loose parts
  let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v)); for (let i = 0; i < n; i++) d[i] = Math.tanh(1.5 * d[i] / pk) / Math.tanh(1.5) * Math.min(1, (n - i) / (0.02 * sr));
  return d;
}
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
