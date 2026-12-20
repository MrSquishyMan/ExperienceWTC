// v2.0.27: measurement — the rendering standard asks for measured, not estimated, performance (docs/rendering_standard.md §10).
// Frame timing (CPU per frame, GPU per drawn frame from timestamp queries where the device has them, intervals between presented
// frames for the distribution), the renderer's counts, memory, the light engine and the shadow cascades; and a repeatable benchmark:
// fixed camera stops (held = stationary, the moves between = moving), each measured, reported as text and JSON.

/** a running window of samples with percentiles */
export class Series {
  private v: number[] = [];
  constructor(private n = 600) {}
  add(x: number) { this.v.push(x); if (this.v.length > this.n) this.v.shift(); }
  clear() { this.v = []; }
  get count() { return this.v.length; }
  pct(p: number): number { if (!this.v.length) return NaN; const s = [...this.v].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; }
  mean(): number { return this.v.length ? this.v.reduce((a, b) => a + b, 0) / this.v.length : NaN; }
  max(): number { return this.v.length ? Math.max(...this.v) : NaN; }
}

export interface DiagSnapshot {
  drawnFps: number; loopFps: number; cpuMs: { p50: number; p95: number }; gpuMs: number | null;
  frameMs: { p50: number; p95: number; p99: number; max: number }; calls: number; tris: number;
  geometries: number; textures: number; heapMB: number | null; light: string; cascadesPerSec: number; skippedPct: number;
}

/** v2.7.1: the parts of a frame's CPU time: drawing (the renderer's calls, shadow cascades and temporal AA included), the light engine's
 *  update (its dispatch, not the GPU's work), the walk (player, doors) and the exposure meter's own render of the scene; the rest of the
 *  frame (the HUD, the loop) is what the total leaves */
export const PARTS = ['draw', 'light', 'walk', 'meter'] as const;
export type Part = typeof PARTS[number];
export type Parts = Record<Part, Series>;
export const newParts = (n = 600): Parts => ({ draw: new Series(n), light: new Series(n), walk: new Series(n), meter: new Series(n) });

export class Diag {
  readonly cpu = new Series(); readonly interval = new Series(); gpuMs: number | null = null;
  readonly part = newParts();
  /** this frame's parts, added to by the code that runs them, committed once per frame */
  readonly cur: Record<Part, number> = { draw: 0, light: 0, walk: 0, meter: 0 };
  /** time a part of the frame */
  time<T>(p: Part, fn: () => T): T { const t = performance.now(); try { return fn(); } finally { this.cur[p] += performance.now() - t; } }
  commit(also?: Parts) { for (const p of PARTS) { this.part[p].add(this.cur[p]); also?.[p].add(this.cur[p]); this.cur[p] = 0; } }
  drawn = 0; drawnTotal = 0; loops = 0; skipped = 0; cascades = 0; private t0 = performance.now(); private lastDraw = 0;
  drawnFps = 0; loopFps = 0; cascadesPerSec = 0; skippedPct = 0; calls = 0; tris = 0;
  private gpuSum = 0; private gpuFrames = 0;
  /** a frame was presented (drawn) at time t */
  presented(t: number, calls: number, tris: number) {
    if (this.lastDraw) this.interval.add(t - this.lastDraw);
    this.lastDraw = t; this.drawn++; this.drawnTotal++; this.calls = calls; this.tris = tris;
  }
  /** GPU time of one frame (ms), from the timestamp queries */
  gpu(ms: number, frames: number) { this.gpuSum += ms; this.gpuFrames += frames; }
  /** roll the per-second counters (call about twice a second) */
  tick() {
    const t = performance.now(), dt = (t - this.t0) / 1000; if (dt < 0.5) return;
    this.drawnFps = this.drawn / dt; this.loopFps = this.loops / dt; this.cascadesPerSec = this.cascades / dt;
    this.skippedPct = this.loops ? (100 * this.skipped) / this.loops : 0;
    if (this.gpuFrames) this.gpuMs = this.gpuSum / this.gpuFrames;
    this.drawn = this.loops = this.skipped = this.cascades = 0; this.gpuSum = this.gpuFrames = 0; this.t0 = t;
  }
}

/** the benchmark's camera stops: [name, position, the point looked at] (site coordinates, ft; y = El - 302). v2.0.28: aimed at
 *  points; v2.0.26/27 gave yaws by hand and several looked away from what they name (one at 3k triangles: open sky) */
const STOPS: [string, [number, number, number], [number, number, number]][] = [
  ['aerial, both towers', [330, 250, 470], [110, 10, 160]],
  ['pit edge, looking at the towers', [-300, 60, 430], [110, 45, 150]],
  ['El 350 spandrels, outside', [-70, 52, -128], [-92, 46, -103.6]],
  ['Floor 9 band, inside', [-60, 95, -70], [-85, 100, -103.6]],
  ['pit floor among the columns', [-40, -45, -150], [-60, 10, -103.6]],
  ['corner chamfer, outside', [-115, 104, -115], [-100, 103, -100]],
];
/** [name, position, yaw, pitch]: forward = (-sin yaw, ., -cos yaw) */
export const BENCH_STOPS: [string, [number, number, number], number, number][] = STOPS.map(([n, p, t]) => {
  const dx = t[0] - p[0], dy = t[1] - p[1], dz = t[2] - p[2];
  return [n, p, Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz))];
});
export const BENCH_HOLD = 4, BENCH_MOVE = 3;   // seconds held still (measured as stationary) and moving to the next stop

/** a phase's row.  v2.7.1: the CPU's parts (means per frame: drawing, the light's update, the exposure meter), the light's GPU time per
 *  batch (timestamp queries; null without them) and the texels it traced per second over the phase */
export interface BenchRow {
  stop: string; phase: 'still' | 'moving'; fps: number; p50: number; p95: number; p99: number; max: number; gpu: number | null; cpu: number; calls: number; tris: number; drawnPct: number;
  draw: number; light: number; meter: number; lgpu: number | null; mtex: number;
}
export function benchText(rows: BenchRow[], head: string): string {
  const f = (x: number | null, d = 1) => (x === null || !isFinite(x) ? '  -  ' : x.toFixed(d).padStart(6));
  const lines = [head,
    '                                                                         frame CPU ms (mean)                         light',
    'stop                                   phase    fps   p50ms  p95ms  p99ms  maxms  gpu ms   all   draw  light  meter   calls    ktris drawn% gpu ms  Mtex/s'];
  for (const r of rows) lines.push(`${r.stop.padEnd(38).slice(0, 38)} ${r.phase.padEnd(7)}${f(r.fps, 0)} ${f(r.p50)} ${f(r.p95)} ${f(r.p99)} ${f(r.max)} ${f(r.gpu, 2)} ${f(r.cpu, 2)}${f(r.draw, 2)}${f(r.light, 2)}${f(r.meter, 2)} ${String(r.calls).padStart(7)} ${f(r.tris / 1000, 0)}  ${f(r.drawnPct, 0)} ${f(r.lgpu, 2)} ${f(r.mtex, 2)}`);
  return lines.join('\n');
}
