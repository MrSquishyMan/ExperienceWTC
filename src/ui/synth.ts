// The sounds, made in code (v2.0.40, the interface's; the feet on metal, v2.6.9, out in v2.7.15); v2.7.9: out of sound.ts, which plays them in the browser,
// so that the Unreal export (tools/unreal/sounds.ts) writes the same sounds as wave files for Unreal.  Nothing here needs a browser.

/** what the feet are on (silent since v2.7.15; v2.6.9; here from player.ts since v2.7.10, with the rule below, for the Unreal export) */
export type Underfoot = 'grate' | 'stair' | 'plate' | 'steel' | 'rung';
/** the materials that sound underfoot: metal; concrete and the rest are silent */
export const METAL = new Set(['steel', 'steel_primer', 'safety_yellow', 'black_paint', 'checker_plate', 'rail', 'aluminum']);
/** the sound of a solid underfoot: a grating's bars, a stair's or a ladder's pieces, a checkered plate, other steel; null where silent */
export function underfootOf(s: { tag: string; mat: string }): Underfoot | null {
  if (!METAL.has(s.mat)) return null;
  return /:grat/.test(s.tag) ? 'grate' : /stair|ladder/.test(s.tag) ? 'stair' : s.mat === 'checker_plate' ? 'plate' : 'steel';
}

/** what the shoe meets (WTCWays::UnderfootAt) */
export function groundOf(s: { tag: string; mat: string }): string {
  const m = s.mat; if (METAL.has(m)) return underfootOf(s) ?? 'steel';
  return m === 'rock' ? 'stone' : /^(filter_stone|ballast)$/.test(m) ? 'gravel' : /^(fill|ground|rigid_insul|carpet)$/.test(m) ? 'soil' : /^(timber|plywood)$/.test(m) ? 'wood' : /^(porcelain|glass|vinyl_tile|floor_tile|wall_tile)$/.test(m) ? 'tile' : /^(hm_door|enamel)$/.test(m) ? 'steel' : 'concrete';
}

/** a transient: noise through a resonance at f (Hz, quality q), decaying with time constant tau (s), plus a sine body at fb (level body);
 *  dur seconds at the rate sr, its peak 1 */
export function transient(sr: number, dur: number, f: number, q: number, tau: number, fb: number, body: number, seed: number): Float32Array {
  const n = Math.ceil(dur * sr), d = new Float32Array(n);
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
  return d;
}
/** the interface's two sounds: a soft tick when the pointer comes onto a button, a click when one is chosen; each played at its gain
 *  times Master x Interface (Options -> Audio) */
export const UI_SOUNDS = {
  tick: { make: (sr: number) => transient(sr, 0.03, 3200, 6, 0.004, 1800, 0.15, 7), gain: 0.18 },
  click: { make: (sr: number) => transient(sr, 0.08, 1500, 3, 0.009, 220, 0.55, 11), gain: 0.45 },
};
