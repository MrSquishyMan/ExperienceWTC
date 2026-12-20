// Pieces of the light engine shared by both back ends and by the offline checks (no three.js, no DOM).
import { MAX_DYN, type LightScene } from './prepare';
import type { Uni } from './kernel_cpu';
import type { World } from '../world/world';

export const EPS = 0.01;   // ft: ray origins are lifted this far off their surface

export const DYN_STRIDE = 20;   // floats per moving solid (5 vec4)
export function dynFloats(ls: LightScene): number { return MAX_DYN * DYN_STRIDE + Math.ceil(Math.max(1, ls.counts.emitters) / 4) * 4; }

export function writeDyn(ls: LightScene, world: World, dyn: Float32Array): void {
  const du = new Uint32Array(dyn.buffer, dyn.byteOffset, dyn.length);
  ls.dynIds.forEach((id, k) => {
    const s = world.solids[id], b = k * DYN_STRIDE, B = s.basis;
    dyn[b] = s.c[0]; dyn[b + 1] = s.c[1]; dyn[b + 2] = s.c[2]; du[b + 3] = ls.matIndex.get(s.mat)!;
    dyn[b + 4] = s.h[0]; dyn[b + 5] = s.h[1]; dyn[b + 6] = s.h[2]; du[b + 7] = (s.occluder ? 1 : 0) | (s.glass ? 2 : 0) | 4;
    dyn[b + 8] = B[0][0]; dyn[b + 9] = B[0][1]; dyn[b + 10] = B[0][2]; du[b + 11] = ls.faceBase[id] < 0 ? 0xffffffff : ls.faceBase[id];
    dyn[b + 12] = B[1][0]; dyn[b + 13] = B[1][1]; dyn[b + 14] = B[1][2];
    dyn[b + 16] = B[2][0]; dyn[b + 17] = B[2][1]; dyn[b + 18] = B[2][2];
  });
  world.emitters.forEach((e, i) => { dyn[MAX_DYN * DYN_STRIDE + i] = e.on ? 1 : 0; });
}

/** QA: mask of light terms (1 sun, 2 sky, 4 bounce); 7 in normal use */
export let FLAG_MASK = 7;
export function setFlagMask(m: number) { FLAG_MASK = m; }
/** v2.0.24: the direct sun is drawn by the renderer (shadow maps), so the drawn lightmap leaves it out (flag 8); the bounce keeps it */
export let SUN_DRAWN = true;
export function setSunDrawn(on: boolean) { SUN_DRAWN = on; }

/** `delta` (v2.7.2): the irradiance (luminance) below which a texel's change between sweeps counts as none (CapSchedule.delta) */
export function makeUni(ls: LightScene, frame: number, cap: number, delta = 0): Uni {
  return {
    frame, texCount: ls.counts.tex, chartTex: ls.counts.chartTex,
    nodeOff: ls.off.node, primW: ls.off.prim * 4, solidOff: ls.off.solid, faceOff: ls.off.face, matOff: ls.off.mat, emOff: ls.off.em,
    cellW: ls.off.cellW, listW: ls.off.listW, skyOff: ls.off.sky, dynCount: ls.counts.dyn, stateW: MAX_DYN * DYN_STRIDE,
    gridDim: [...ls.grid.dim], flags: (((ls.sky.sunOn ? 1 : 0) | (ls.sky.on ? 2 : 0) | 4) & FLAG_MASK) | (SUN_DRAWN && ls.sky.sunOn ? 8 : 0), probeDim: [...ls.probe.dim], probeAtlasY: ls.probe.atlasY,
    atlasW: ls.atlas.w, atlasH: ls.atlas.h, skyW: ls.sky.w, skyH: ls.sky.h, gridMin: [...ls.grid.min], gridCell: ls.grid.cell,
    probeMin: [...ls.probe.min], probeSpacing: ls.probe.spacing, sunDir: [...ls.sky.dir], sunCosHalf: ls.sky.cosHalf, sunE: [...ls.sky.E], cap, eps: EPS, cutOff: ls.off.cut, delta,
  };
}

export function uniBytes(u: Uni, offset: number, count: number): ArrayBuffer {
  const ab = new ArrayBuffer(192), U = new Uint32Array(ab), F = new Float32Array(ab);
  U.set([u.frame, offset, count, u.texCount, u.chartTex, u.nodeOff, u.primW, u.solidOff, u.faceOff, u.matOff, u.emOff, u.cellW,
    u.listW, u.skyOff, u.dynCount, u.stateW, u.gridDim[0], u.gridDim[1], u.gridDim[2], u.flags, u.probeDim[0], u.probeDim[1], u.probeDim[2], u.probeAtlasY,
    u.atlasW, u.atlasH, u.skyW, u.skyH], 0);
  F.set([...u.gridMin, u.gridCell, ...u.probeMin, u.probeSpacing, ...u.sunDir, u.sunCosHalf, ...u.sunE, u.cap, u.eps, 0, 0, 0], 28);
  U[45] = u.cutOff;   // l.y: the cut planes' offset (vec4), read as u32 bits
  F[46] = u.delta;    // l.z (v2.7.2)
  return ab;
}


/**
 * v2.7.1: how fast the light fills in, measured: texels traced (in all, and per second over the last 2 s), how long the last full
 * sweep took, and how long after the engine started (or the light started over) the first sweep was done.  Times in ms from
 * performance.now(); results in seconds.
 */
export class LightRate {
  private t0 = 0; private sweepT0 = 0; private win: [number, number][] = [];
  /** texels traced since the engine started */
  total = 0;
  perSec = 0; sweepSec = 0; firstSweepSec = 0;
  start(now: number) { this.t0 = this.sweepT0 = now; this.win = []; this.perSec = this.sweepSec = this.firstSweepSec = 0; }
  traced(count: number, now: number) {
    this.total += count; this.win.push([now, count]);
    while (this.win.length > 2 && now - this.win[1][0] > 2000) this.win.shift();
    // the first entry's batch ran before the window opened: count the texels after it over the time since it
    const span = now - this.win[0][0];
    if (span > 0) this.perSec = (this.win.reduce((s, w) => s + w[1], 0) - this.win[0][1]) / (span / 1000);
  }
  sweep(now: number) {
    this.sweepSec = (now - this.sweepT0) / 1000; this.sweepT0 = now;
    if (!this.firstSweepSec) this.firstSweepSec = (now - this.t0) / 1000;
  }
}

/**
 * How long a texel's running mean remembers.  After a change every texel's history is dropped at its next visit (cap 0), so the
 * new direct light shows at once; then each texel keeps only its newest sample while the bounce (one more bounce per sweep) settles
 * on the new light; then the window doubles every sweep up to CAP_MAX.
 *
 * v2.7.2: the bounce is settled when the light has stopped changing, measured, not after a fixed 6 sweeps.  The resolve sums, over
 * every valid texel, its signed relative change since the last sweep, (L - L') / (max(L, L') + delta), delta a thousandth of the
 * light's level (so a texel going dark stops counting once it is darker than that).  While the bounce settles the mean change keeps
 * one sign (rising after a light comes on, falling after one goes off); it is settled when the mean is under SETTLE_EPS, or when it
 * turns sign (only the samples' noise is left).  6 sweeps had been too few where one bounce lands a sweep (a small level traced in one
 * batch, and v2.7.2's larger batches): the decaying bounce entered the long average and faded only as 1 / samples (v2.7.1's QA).
 */
export const CAP_MAX = 2048;
export const SETTLE_EPS = 2e-3, MIN_SETTLE = 2, MAX_SETTLE = 48;
export class CapSchedule {
  private resetLeft = 0; private T: number; private settling = 0; private avg = 0; private lastChange = 0;
  /** bumped at every change: a batch traced before it does not count toward the first sweep after it */
  epoch = 0;
  /** the light's mean level (luminance of the resolved irradiance over the valid texels) after the last sweep, and before the last change */
  level = 0; private levelRef = 0;
  /** the last sweep's mean relative change (for the HUD) */
  change = NaN;
  /** starts as after a change: the bounce settles before the long average begins (no start-up bias) */
  constructor(texels: number) { this.T = texels; this.event(); }
  get value(): number { return this.resetLeft > 0 || this.avg === 0 ? 0 : Math.min(CAP_MAX, 2 ** this.avg); }
  /** the irradiance below which a texel's change counts as none: a thousandth of the light's level, now or before the last change */
  get delta(): number { return 1e-3 * Math.max(this.level, this.levelRef) + 1e-9; }
  /** a change happened */
  event() { this.resetLeft = this.T; this.settling = 0; this.avg = 0; this.lastChange = 0; this.levelRef = this.level; this.epoch++; }
  /** a batch of `count` texels, traced with cap `used` after change `epoch`, finished */
  batch(used: number, count: number, epoch = this.epoch) { if (epoch === this.epoch && used === 0 && this.resetLeft > 0) this.resetLeft -= count; }
  /** a full sweep finished: its mean relative change and the light's mean level, as the resolve measured them */
  sweep(change: number, level: number) {
    this.level = level; this.change = change;
    if (this.resetLeft > 0) return;
    if (this.avg > 0) { this.avg++; return; }
    this.settling++;
    const still = Math.abs(change) < SETTLE_EPS || (this.settling > MIN_SETTLE && Math.sign(change) !== Math.sign(this.lastChange));
    this.lastChange = change;
    if ((this.settling >= MIN_SETTLE && still) || this.settling >= MAX_SETTLE) this.avg = 1;
  }
  /** v2.0.26: the light has settled: `n` sweeps of the long average since the last change (then the engine sleeps until the next) */
  settled(n: number): boolean { return this.resetLeft <= 0 && this.avg > n; }
  /** where the light stands, for the HUD */
  get phase(): string {
    return this.resetLeft > 0 ? 'first sweep after a change' : this.avg === 0 ? `bounce settling, sweep ${this.settling}` : `averaging, sweep ${this.avg}`;
  }
}
