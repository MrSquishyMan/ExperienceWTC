// The traced light engine.  Two back ends run the same algorithm:
//   GpuLight: WebGPU compute (kernel.wgsl.ts) on the renderer's own device, writing straight into the lightmap textures the materials sample.
//   CpuLight: worker threads (kernel_cpu.ts), for browsers without WebGPU; the lightmap is uploaded as a texture.
// Live changes (a fixture switched, a door moved) are written to the small dynamic buffer and the history of every texel is cut short,
// so the new light takes over within a few sweeps.
import * as THREE from 'three/webgpu';
import type { LightScene } from './prepare';
import { dynFloats, writeDyn, makeUni, uniBytes, CapSchedule, LightRate } from './engine_shared';
export { CAP_MAX } from './engine_shared';
import { KERNEL_WGSL } from './kernel.wgsl';
import { CpuKernel, resolveCpu } from './kernel_cpu';
import type { World, WorldEvent } from '../world/world';
import workerSrc from 'worker:./cpu_worker.ts';
import { startWorker, type WorkerLike } from '../core/worker';

/** first GPU batch (texels); then sized to the light's budget of GPU time (v2.7.2: measured with timestamp queries) */
const BATCH_START = 16384;
/** v2.7.2: a batch's texels: a multiple of 64 (one workgroup = one block of the resolve's change sums), within these */
const BATCH_MIN = 2048, BATCH_MAX = 1 << 21;
/** v2.7.2: batches in flight at once: each is submitted without waiting for the one before it to land (the GPU runs them in order),
 *  so the light no longer waits on the frames: v2.7.1 measured a batch landing only every 9 - 100 ms for 0.3 - 0.95 ms of GPU time */
const IN_FLIGHT = 3;
/** a batch in flight: its timestamp queries and, for the batch that ends a sweep, the copy of the change sums */
interface Slot { busy: boolean; ts: { qs: GPUQuerySet; res: GPUBuffer; read: GPUBuffer } | null; sum: GPUBuffer | null }

/** `ms`: a batch's time from submitting it to its results landing (GPU: the latency, which includes waiting on the frames drawn
 *  meanwhile; CPU: the workers' time).  v2.7.1: the GPU time of a batch's trace and resolve passes, from timestamp queries (null where
 *  the device has none); the rate (texels / s), the last sweep's length, the first sweep's time after a start; the light's GPU memory */
export interface LightStats {
  backend: string; texels: number; sweeps: number; spp: number; batch: number; ms: number; atlas: string; asleep?: boolean;
  gpuMs: number | null; traceMs: number | null; resolveMs: number | null; traced: number; perSec: number; sweepSec: number; firstSweepSec: number; gpuBytes: number;
  /** v2.7.2: where the light stands after the last change (CapSchedule.phase) and the last sweep's mean relative change */
  phase: string; change: number;
}
/** v2.0.26: sweeps of the long average after which the light engine stops tracing until something changes (a door, a circuit, a
 *  setting); set from the settings ('Light settling'). 0: never sleeps (QA's GPU = CPU and over-time checks keep it going) */
export let SETTLE_SWEEPS = 256;
export function setSettleSweeps(n: number) { SETTLE_SWEEPS = n; }

export interface LightEngine {
  readonly lightTex: THREE.Texture;
  readonly dirTex: THREE.Texture;
  readonly stats: LightStats;
  readonly ready: boolean;
  /** counts landed updates of the light textures: the renderer redraws when it changes */
  readonly version: number;
  /** v2.0.27: GPU time to aim each batch at (ms): small while frames are drawn, larger when the view is still and nothing is */
  budgetMs: number;
  update(): void;
  /** QA: the current irradiance of every texel (rgb, valid) */
  readIrr(): Promise<Float32Array>;
  /** QA: run until n more sweeps have completed */
  sweeps(): number;
  /** v2.1.16: a layer shown or hidden: the solids `hidden` returns true for stop occluding (their flags in the scene), every texel is
   *  validated again and the light starts over; no new preparation, no shaders compiled (the user: no full restart) */
  setHidden(hidden: (id: number) => boolean): Promise<void>;
  dispose(): void;
}

// ======================================================================= GPU
export class GpuLight implements LightEngine {
  lightTex: THREE.Texture; dirTex: THREE.Texture;
  stats: LightStats;
  ready = false;
  private B: Record<string, GPUBuffer> = {};
  private texL: GPUTexture; private texD: GPUTexture;
  private pipes!: { trace: GPUComputePipeline; resolve: GPUComputePipeline; validate: GPUComputePipeline };
  private groups: GPUBindGroup[] = [];
  private frame = 0; private offset = 0; private caps: CapSchedule; private sweepCount = 0;
  private batch: number; private dyn: Float32Array; private dirtyDyn = false; private revalidate = false;
  private unsub: () => void;
  /** v2.7.1: timestamp queries round the trace and resolve passes (where the device has them): the batches' real GPU time.
   *  v2.7.2: one set per batch in flight; the GPU time a texel takes, measured (the batches are sized on it) */
  private slots: Slot[]; private inflight = 0; private msPerTex = 0;
  private rate = new LightRate();
  /** the change sums' blocks (64 texels each) */
  private blocks: number;

  constructor(private device: GPUDevice, readonly ls: LightScene, private world: World) {
    const T = ls.counts.tex, dev = device;
    const mk = (name: string, size: number, usage: number) => (this.B[name] = dev.createBuffer({ label: 'light.' + name, size: Math.max(16, size), usage }));
    const S = GPUBufferUsage.STORAGE, D = GPUBufferUsage.COPY_DST, C = GPUBufferUsage.COPY_SRC;
    mk('scene', ls.buf.byteLength, S | D); dev.queue.writeBuffer(this.B.scene, 0, bs(ls.buf));
    this.dyn = new Float32Array(dynFloats(ls)); writeDyn(ls, world, this.dyn);
    mk('dyn', this.dyn.byteLength, S | D); dev.queue.writeBuffer(this.B.dyn, 0, bs(this.dyn));
    mk('texFace', T * 4, S | D | C); dev.queue.writeBuffer(this.B.texFace, 0, bs(ls.texFace));
    mk('texNb', T * 4, S);   // v2.1.16: each texel's unobstructed reach over its surface (written by validate)
    this.blocks = Math.ceil(T / 64);   // v2.7.2: the resolve's change sums, one vec4 per 64 texels, kept in irr's tail (after the T texels)
    mk('acc', T * 16, S | C); mk('dacc', T * 16, S); mk('iacc', T * 16, S | C); mk('irr', (T + this.blocks) * 16, S | C);
    for (const n of ['uT', 'uR', 'uV']) mk(n, 192, GPUBufferUsage.UNIFORM | D);
    const tu = GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST;
    this.texL = dev.createTexture({ label: 'lightmap', size: [ls.atlas.w, ls.atlas.h], format: 'rgba16float', usage: tu });
    this.texD = dev.createTexture({ label: 'lightdir', size: [ls.atlas.w, ls.atlas.h], format: 'rgba8unorm', usage: tu });
    this.lightTex = wrapExternal(this.texL, ls.atlas.w, ls.atlas.h, THREE.HalfFloatType);
    this.dirTex = wrapExternal(this.texD, ls.atlas.w, ls.atlas.h, THREE.UnsignedByteType);
    this.batch = Math.min(T, BATCH_START);
    this.caps = new CapSchedule(T);
    const timed = dev.features.has('timestamp-query');
    this.slots = Array.from({ length: IN_FLIGHT }, (_, i) => ({
      busy: false, sum: null, ts: !timed ? null : {
        qs: dev.createQuerySet({ label: `light.time${i}`, type: 'timestamp', count: 4 }),
        res: dev.createBuffer({ label: `light.timeResolve${i}`, size: 32, usage: GPUBufferUsage.QUERY_RESOLVE | C }),
        read: dev.createBuffer({ label: `light.timeRead${i}`, size: 32, usage: GPUBufferUsage.MAP_READ | D }),
      },
    }));
    const gpuBytes = Object.values(this.B).reduce((s, b) => s + b.size, 0) + ls.atlas.w * ls.atlas.h * (8 + 4) + IN_FLIGHT * this.blocks * 16;
    this.stats = { backend: 'GPU (WebGPU compute)', texels: T, sweeps: 0, spp: 0, batch: this.batch, ms: 0, atlas: `${ls.atlas.w}×${ls.atlas.h} @ ${(ls.atlas.texel * 12).toFixed(1)}"`,
      gpuMs: null, traceMs: null, resolveMs: null, traced: 0, perSec: 0, sweepSec: 0, firstSweepSec: 0, gpuBytes, phase: '', change: NaN };
    this.unsub = this.listen(world);
  }

  async init(): Promise<void> {
    const dev = this.device;
    dev.pushErrorScope('validation');
    const module = dev.createShaderModule({ label: 'light.kernel', code: KERNEL_WGSL });
    const info = await module.getCompilationInfo();
    const errs = info.messages.filter(m => m.type === 'error');
    if (errs.length) throw new Error('light kernel: ' + errs.map(m => `${m.lineNum}:${m.linePos} ${m.message}`).join('\n'));
    const vis = GPUShaderStage.COMPUTE;
    const layout = dev.createBindGroupLayout({
      entries: [
        { binding: 0, visibility: vis, buffer: { type: 'uniform' } },
        { binding: 1, visibility: vis, buffer: { type: 'read-only-storage' } },
        { binding: 2, visibility: vis, buffer: { type: 'read-only-storage' } },
        { binding: 3, visibility: vis, buffer: { type: 'storage' } },
        { binding: 4, visibility: vis, buffer: { type: 'storage' } },
        { binding: 5, visibility: vis, buffer: { type: 'storage' } },
        { binding: 6, visibility: vis, buffer: { type: 'storage' } },
        { binding: 7, visibility: vis, storageTexture: { access: 'write-only', format: 'rgba16float' } },
        { binding: 8, visibility: vis, storageTexture: { access: 'write-only', format: 'rgba8unorm' } },
        { binding: 9, visibility: vis, buffer: { type: 'storage' } },
        { binding: 10, visibility: vis, buffer: { type: 'storage' } },
      ],
    });
    const pl = dev.createPipelineLayout({ bindGroupLayouts: [layout] });
    const mkp = (entryPoint: string) => dev.createComputePipelineAsync({ layout: pl, compute: { module, entryPoint } });
    const [trace, resolve, validate] = await Promise.all([mkp('trace'), mkp('resolve'), mkp('validate')]);
    this.pipes = { trace, resolve, validate };
    const tv = [this.texL.createView(), this.texD.createView()];
    this.groups = ['uT', 'uR', 'uV'].map(u => dev.createBindGroup({
      layout, entries: [
        { binding: 0, resource: { buffer: this.B[u] } }, { binding: 1, resource: { buffer: this.B.scene } }, { binding: 2, resource: { buffer: this.B.dyn } },
        { binding: 3, resource: { buffer: this.B.texFace } }, { binding: 4, resource: { buffer: this.B.acc } }, { binding: 5, resource: { buffer: this.B.dacc } },
        { binding: 6, resource: { buffer: this.B.irr } }, { binding: 7, resource: tv[0] }, { binding: 8, resource: tv[1] },
        { binding: 9, resource: { buffer: this.B.iacc } }, { binding: 10, resource: { buffer: this.B.texNb } },
      ],
    }));
    // validate every texel once (in slices: a long single dispatch can trip a browser's GPU watchdog)
    for (let a = 0; a < this.ls.counts.tex; a += 16384) { this.runOnce(this.pipes.validate, 2, a, Math.min(16384, this.ls.counts.tex - a)); await dev.queue.onSubmittedWorkDone(); }
    const err = await dev.popErrorScope();
    if (err) throw new Error('light engine: ' + err.message);
    await dev.queue.onSubmittedWorkDone();
    this.ready = true; this.rate.start(performance.now());
  }

  private runOnce(p: GPUComputePipeline, g: number, offset: number, count: number, cap = this.caps.value) {
    const dev = this.device;
    dev.queue.writeBuffer(this.B[['uT', 'uR', 'uV'][g]], 0, uniBytes(makeUni(this.ls, this.frame, cap), offset, count));
    const enc = dev.createCommandEncoder(); const pass = enc.beginComputePass();
    pass.setPipeline(p); pass.setBindGroup(0, this.groups[g]); dispatch(pass, count); pass.end();
    dev.queue.submit([enc.finish()]);
  }

  private listen(world: World): () => void {
    const fn = (e: WorldEvent) => {
      writeDyn(this.ls, world, this.dyn); this.dirtyDyn = true; this.caps.event();
      if (e.kind === 'solid') this.revalidate = true;
    };
    world.listeners.add(fn);
    return () => world.listeners.delete(fn);
  }

  /** counts the resolves that have landed (the renderer redraws only when this or the view changed) */
  version = 0; budgetMs = 6;
  update(): void {
    if (!this.ready || this.inflight >= IN_FLIGHT) return;
    const dev = this.device, T = this.ls.counts.tex;
    const sleep = SETTLE_SWEEPS > 0 && this.caps.settled(SETTLE_SWEEPS) && !this.dirtyDyn && !this.revalidate;
    this.stats.asleep = sleep; if (sleep) return;
    if (this.dirtyDyn) { dev.queue.writeBuffer(this.B.dyn, 0, bs(this.dyn)); this.dirtyDyn = false; }
    if (this.revalidate) {
      this.revalidate = false;
      const [a, b] = this.ls.dynTex; if (b > a) this.runOnce(this.pipes.validate, 2, a, b - a);
    }
    // v2.7.2: a batch never runs past the atlas's end: a sweep ends on the batch that reaches it, and every batch starts on a block
    const slot = this.slots.find(s => !s.busy)!, off = this.offset, count = Math.min(this.batch, T - off), ends = off + count >= T;
    this.frame++;
    const used = this.caps.value, epoch = this.caps.epoch;
    const u = makeUni(this.ls, this.frame, used, this.caps.delta);
    dev.queue.writeBuffer(this.B.uT, 0, uniBytes(u, off, count));   // (the queue orders these writes between the batches in flight)
    dev.queue.writeBuffer(this.B.uR, 0, uniBytes(u, off, count));
    const enc = dev.createCommandEncoder(), ts = slot.ts;
    const tw = (i: number): GPUComputePassDescriptor | undefined => ts ? { timestampWrites: { querySet: ts.qs, beginningOfPassWriteIndex: i, endOfPassWriteIndex: i + 1 } } : undefined;
    let pass = enc.beginComputePass(tw(0)); pass.setPipeline(this.pipes.trace); pass.setBindGroup(0, this.groups[0]); dispatch(pass, count); pass.end();
    pass = enc.beginComputePass(tw(2)); pass.setPipeline(this.pipes.resolve); pass.setBindGroup(0, this.groups[1]); dispatch(pass, count); pass.end();
    if (ts) { enc.resolveQuerySet(ts.qs, 0, 4, ts.res, 0); enc.copyBufferToBuffer(ts.res, 0, ts.read, 0, 32); }
    const sumBytes = this.blocks * 16;
    if (ends) { slot.sum ??= dev.createBuffer({ label: 'light.sumRead', size: sumBytes, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }); enc.copyBufferToBuffer(this.B.irr, T * 16, slot.sum, 0, sumBytes); }
    dev.queue.submit([enc.finish()]);
    this.offset = ends ? 0 : off + count; slot.busy = true; this.inflight++;
    const t0 = performance.now();
    dev.queue.onSubmittedWorkDone().then(async () => {
      try {
        const lat = performance.now() - t0; this.stats.ms = this.stats.ms ? this.stats.ms * 0.8 + lat * 0.2 : lat;
        let gpu: number | null = null;
        if (ts) {
          await ts.read.mapAsync(GPUMapMode.READ);
          const q = new BigUint64Array(ts.read.getMappedRange().slice(0)); ts.read.unmap();
          const tr = Number(q[1] - q[0]) / 1e6, rs = Number(q[3] - q[2]) / 1e6;
          if (q[1] >= q[0] && q[3] >= q[2] && tr < 1e4 && rs < 1e4) {
            const ema = (a: number | null, x: number) => (a === null ? x : a * 0.8 + x * 0.2);
            this.stats.traceMs = ema(this.stats.traceMs, tr); this.stats.resolveMs = ema(this.stats.resolveMs, rs);
            this.stats.gpuMs = this.stats.traceMs + this.stats.resolveMs!; gpu = tr + rs;
          }
        }
        let change = 0, level = 0;
        if (ends && slot.sum) {   // the sweep's change sums: every block was resolved by this sweep's batches, all landed before this one
          await slot.sum.mapAsync(GPUMapMode.READ);
          const f = new Float32Array(slot.sum.getMappedRange()); let d = 0, L = 0, n = 0;
          for (let i = 0; i < f.length; i += 4) { d += f[i]; L += f[i + 1]; n += f[i + 2]; }
          slot.sum.unmap(); change = n ? d / n : 0; level = n ? L / n : 0;
        }
        const now = performance.now();
        this.version++;
        this.caps.batch(used, count, epoch); this.rate.traced(count, now);
        if (ends) { this.sweepCount++; this.caps.sweep(change, level); this.rate.sweep(now); }
        this.size(gpu, lat, count, T);
        this.stats.sweeps = this.sweepCount; this.stats.spp = Math.min(this.caps.value, this.sweepCount);
        Object.assign(this.stats, { batch: this.batch, traced: this.rate.total, perSec: this.rate.perSec, sweepSec: this.rate.sweepSec, firstSweepSec: this.rate.firstSweepSec, phase: this.caps.phase, change: this.caps.change });
      } finally { slot.busy = false; this.inflight--; }
    });
  }
  /** v2.7.2: the next batch: as many texels as the light's budget of GPU time traces, at the GPU time a texel takes (measured; a batch
   *  too quick for the timer's resolution doubles).  Without timestamp queries, by the latency as before (v2.0.27) */
  private size(gpu: number | null, lat: number, count: number, T: number) {
    const B = this.budgetMs;
    if (this.slots[0].ts) {
      if (gpu !== null && gpu > 0.05) { const per = gpu / count; this.msPerTex = this.msPerTex ? this.msPerTex * 0.7 + per * 0.3 : per; this.batch = B / this.msPerTex; }
      else if (gpu !== null) this.batch *= 2;
    } else if (lat < B * 0.66) this.batch *= 1.25;
    else if (lat > B * 1.6) this.batch *= 0.8;
    this.batch = Math.min(T, Math.max(BATCH_MIN, Math.min(BATCH_MAX, Math.round(this.batch / 64) * 64)));
  }
  sweeps(): number { return this.sweepCount; }
  private async idle() { while (this.inflight > 0) await new Promise(r => setTimeout(r, 10)); }
  async setHidden(hidden: (id: number) => boolean): Promise<void> {
    if (!applyHidden(this.ls, this.world, hidden)) return;
    this.ready = false; await this.idle();
    const dev = this.device, e0 = this.ls.off.solid * 4, n = this.ls.counts.solids * 20;   // (typed array: offset and size in elements)
    dev.queue.writeBuffer(this.B.scene, e0 * 4, bs(this.ls.buf), e0, n);
    for (let a = 0; a < this.ls.counts.tex; a += 16384) { this.runOnce(this.pipes.validate, 2, a, Math.min(16384, this.ls.counts.tex - a)); await dev.queue.onSubmittedWorkDone(); }
    this.caps.event(); this.sweepCount = 0; this.offset = 0; this.ready = true; this.rate.start(performance.now());
  }

  /** QA: one trace pass over every texel at a given frame number, from zero, returning the raw sums (acc) */
  async debugTrace(frame: number, passes = 1): Promise<{ acc: Float32Array; iacc: Float32Array; irr: Float32Array }> {
    this.ready = false; await this.idle();
    const T = this.ls.counts.tex, f0 = this.frame;
    this.frame = frame; this.runOnce(this.pipes.validate, 2, 0, T);
    for (let i = 0; i < passes; i++) {
      this.frame = frame + i; this.runOnce(this.pipes.trace, 0, 0, T, 1e9); await this.device.queue.onSubmittedWorkDone();
      this.runOnce(this.pipes.resolve, 1, 0, T, 1e9); await this.device.queue.onSubmittedWorkDone();
    }
    this.frame = f0;
    const out = { acc: await this.readBuf('acc'), iacc: await this.readBuf('iacc'), irr: await this.readBuf('irr') }; this.ready = true; return out;
  }
  /** QA: a raw buffer (acc, iacc, irr) */
  async readRaw(name: string): Promise<Float32Array> { return this.readBuf(name); }
  private async readBuf(name: string): Promise<Float32Array> {
    const dev = this.device, size = this.ls.counts.tex * 16;
    const rb = dev.createBuffer({ size, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
    const enc = dev.createCommandEncoder(); enc.copyBufferToBuffer(this.B[name], 0, rb, 0, size); dev.queue.submit([enc.finish()]);
    await rb.mapAsync(GPUMapMode.READ); const out = new Float32Array(rb.getMappedRange().slice(0)); rb.unmap(); rb.destroy();
    return out;
  }

  async readIrr(): Promise<Float32Array> {
    const dev = this.device, size = this.ls.counts.tex * 16;
    const rb = dev.createBuffer({ size, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
    const enc = dev.createCommandEncoder(); enc.copyBufferToBuffer(this.B.irr, 0, rb, 0, size); dev.queue.submit([enc.finish()]);
    await rb.mapAsync(GPUMapMode.READ); const out = new Float32Array(rb.getMappedRange().slice(0)); rb.unmap(); rb.destroy();
    return out;
  }
  dispose(): void {
    this.unsub(); for (const b of Object.values(this.B)) b.destroy(); this.texL.destroy(); this.texD.destroy();
    for (const s of this.slots) { if (s.ts) { s.ts.qs.destroy(); s.ts.res.destroy(); s.ts.read.destroy(); } s.sum?.destroy(); }
  }
}

const bs = (a: ArrayBufferView) => a as unknown as ArrayBufferView<ArrayBuffer>;

function dispatch(pass: GPUComputePassEncoder, count: number) {
  const wg = Math.ceil(count / 64);
  if (wg <= 65535) pass.dispatchWorkgroups(wg); else pass.dispatchWorkgroups(65535, Math.ceil(wg / 65535));
}

function wrapExternal(gt: GPUTexture, w: number, h: number, type: THREE.TextureDataType): THREE.Texture {
  const t = new THREE.ExternalTexture(gt);
  (t as unknown as { image: unknown }).image = { width: w, height: h };
  t.type = type; t.format = THREE.RGBAFormat;
  t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false;
  t.colorSpace = THREE.NoColorSpace; t.flipY = false;
  return t;
}

/** v2.1.16: write the solids' occluder / glass flags for the hidden set into the packed scene; false if nothing changed */
function applyHidden(ls: LightScene, world: World, hidden: (id: number) => boolean): boolean {
  let changed = false;
  for (const s of world.solids) {
    const b = (ls.off.solid + s.id * 5) * 4 + 7, f = hidden(s.id) ? (s.dynamic ? 4 : 0) : (s.occluder ? 1 : 0) | (s.glass ? 2 : 0) | (s.dynamic ? 4 : 0);
    if (ls.buf[b] !== f) { ls.buf[b] = f; changed = true; }
  }
  return changed;
}

// ======================================================================= CPU (workers)
export class CpuLight implements LightEngine {
  lightTex: THREE.DataTexture; dirTex: THREE.DataTexture;
  stats: LightStats;
  ready = false;
  private workers: WorkerLike[] = [];
  private ranges: [number, number][] = [];
  private K: CpuKernel;
  private outL: Float32Array; private outD: Uint8Array; private half: Uint16Array;
  private dyn: Float32Array; private caps: CapSchedule; private capUsed = 0; private frame = 0; private pending = 0; private sweepCount = 0; private unsub: () => void;
  private lastUpload = 0; private moved = false; private rate = new LightRate();
  /** v2.7.2: the sweep's change sums (CapSchedule.sweep), gathered as each worker's range is resolved; the change the sweep started after */
  private meas = new Float64Array(3); private epochUsed = 0;

  constructor(readonly ls: LightScene, private world: World, nThreads: number) {
    const T = ls.counts.tex, W = ls.atlas.w, H = ls.atlas.h;
    this.dyn = new Float32Array(dynFloats(ls)); writeDyn(ls, world, this.dyn);
    this.K = new CpuKernel(makeUni(ls, 0, 1), ls.buf, this.dyn, ls.texFace.slice(), new Float32Array(T * 4), new Float32Array(T * 4), new Float32Array(T * 4), new Float32Array(T * 4));
    this.outL = new Float32Array(W * H * 4); this.outD = new Uint8Array(W * H * 4); this.half = new Uint16Array(W * H * 4);
    this.lightTex = new THREE.DataTexture(this.half, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
    this.dirTex = new THREE.DataTexture(this.outD, W, H, THREE.RGBAFormat, THREE.UnsignedByteType);
    for (const t of [this.lightTex, this.dirTex]) { t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; }
    this.caps = new CapSchedule(T);
    const n = Math.max(1, nThreads), step = Math.ceil(T / n);
    for (let i = 0; i < n; i++) this.ranges.push([i * step, Math.min(T, (i + 1) * step)]);
    this.stats = { backend: `CPU (${n} worker thread${n > 1 ? 's' : ''})`, texels: T, sweeps: 0, spp: 0, batch: T, ms: 0, atlas: `${W}×${H} @ ${(ls.atlas.texel * 12).toFixed(1)}"`,
      gpuMs: null, traceMs: null, resolveMs: null, traced: 0, perSec: 0, sweepSec: 0, firstSweepSec: 0, gpuBytes: W * H * (8 + 4), phase: '', change: NaN };
    this.unsub = (() => {
      const fn = (e: WorldEvent) => { writeDyn(ls, world, this.dyn); this.caps.event(); if (e.kind === 'solid') this.moved = true; };
      world.listeners.add(fn); return () => world.listeners.delete(fn);
    })();
  }

  async init(): Promise<void> {
    const uni = makeUni(this.ls, 0, 1);
    const flags = await Promise.all(this.ranges.map((r, i) => new Promise<{ flags: Uint32Array; nb: Uint32Array }>((res, rej) => {
      const w = startWorker(workerSrc); this.workers.push(w);
      w.onerror = e => rej(new Error('light worker: ' + e.message));
      w.onmessage = (m: MessageEvent) => { if (m.data.kind === 'valid') res({ flags: m.data.flags as Uint32Array, nb: m.data.nb as Uint32Array }); };
      w.postMessage({ kind: 'init', id: i, su: this.ls.buf, uni, texFace: this.ls.texFace, dyn: this.dyn, t0: r[0], t1: r[1] });
    })));
    flags.forEach((f, i) => { this.K.texFace.set(f.flags, this.ranges[i][0]); this.K.texNb.set(f.nb, this.ranges[i][0]); });
    for (const w of this.workers) {
      w.postMessage({ kind: 'texFace', texFace: this.K.texFace });
      w.onmessage = (m: MessageEvent) => this.onResult(m.data);
    }
    this.ready = true; this.rate.start(performance.now());
  }

  private onResult(d: { t0: number; t1: number; acc: Float32Array; dacc: Float32Array; iacc: Float32Array; ms: number }) {
    this.K.acc.set(d.acc, d.t0 * 4); this.K.dacc.set(d.dacc, d.t0 * 4); this.K.iacc.set(d.iacc, d.t0 * 4);
    resolveCpu(this.K, d.t0, d.t1, this.outL, this.outD, this.meas);
    this.stats.ms = this.stats.ms * 0.7 + d.ms * 0.3;
    if (--this.pending === 0) {
      const m = this.meas, n = m[2];
      this.caps.batch(this.capUsed, this.ls.counts.tex, this.epochUsed); this.sweepCount++; this.caps.sweep(n ? m[0] / n : 0, n ? m[1] / n : 0);
      this.stats.sweeps = this.sweepCount; this.stats.spp = Math.min(this.caps.value, this.sweepCount);
      const now = performance.now();
      this.rate.traced(this.ls.counts.tex, now); this.rate.sweep(now);
      Object.assign(this.stats, { traced: this.rate.total, perSec: this.rate.perSec, sweepSec: this.rate.sweepSec, firstSweepSec: this.rate.firstSweepSec, phase: this.caps.phase, change: this.caps.change });
      if (now - this.lastUpload > 250 || this.sweepCount < 8) { this.upload(); this.lastUpload = now; this.uploadOwed = false; } else this.uploadOwed = true;
    }
  }
  private uploadOwed = false;
  private upload() {
    const L = this.outL, h = this.half;
    for (let i = 0; i < L.length; i++) h[i] = THREE.DataUtils.toHalfFloat(L[i]);
    this.lightTex.needsUpdate = true; this.dirTex.needsUpdate = true; this.version++;
  }

  version = 0; budgetMs = 6;
  update(): void {
    if (!this.ready || this.pending > 0) return;
    const sleep = SETTLE_SWEEPS > 0 && this.caps.settled(SETTLE_SWEEPS) && !this.moved;
    this.stats.asleep = sleep; if (sleep) { if (this.lastUpload >= 0 && this.uploadOwed) { this.upload(); this.uploadOwed = false; } return; }
    this.frame++; this.pending = this.workers.length;
    const moved = this.moved; this.moved = false;
    if (moved) { const [a, b] = this.ls.dynTex; for (let t = a; t < b; t++) this.K.validate(t); }
    this.capUsed = this.caps.value; this.epochUsed = this.caps.epoch; this.K.U.delta = this.caps.delta; this.meas.fill(0);
    for (const w of this.workers) w.postMessage({ kind: 'step', frame: this.frame, cap: this.capUsed, irr: this.K.irr, dyn: this.dyn, revalidate: moved ? this.ls.dynTex : null });
  }
  sweeps(): number { return this.sweepCount; }
  async setHidden(hidden: (id: number) => boolean): Promise<void> {
    if (!applyHidden(this.ls, this.world, hidden)) return;
    this.ready = false; while (this.pending > 0) await new Promise(r => setTimeout(r, 10));
    const a0 = this.ls.off.solid * 4, flags = this.ls.buf.slice(a0, a0 + this.ls.counts.solids * 20);
    const res = await Promise.all(this.workers.map((w, i) => new Promise<{ flags: Uint32Array; nb: Uint32Array }>(ok => {
      w.onmessage = (m: MessageEvent) => { if (m.data.kind === 'valid') ok({ flags: m.data.flags, nb: m.data.nb }); };
      w.postMessage({ kind: 'hide', a0, flags });
      void i;
    })));
    res.forEach((f, i) => { this.K.texFace.set(f.flags, this.ranges[i][0]); this.K.texNb.set(f.nb, this.ranges[i][0]); });
    for (const w of this.workers) { w.postMessage({ kind: 'texFace', texFace: this.K.texFace }); w.onmessage = (m: MessageEvent) => this.onResult(m.data); }
    for (const a of [this.K.acc, this.K.dacc, this.K.iacc, this.K.irr]) a.fill(0);
    this.caps.event(); this.sweepCount = 0; this.ready = true; this.rate.start(performance.now());
  }
  async readIrr(): Promise<Float32Array> { return this.K.irr.slice(); }
  dispose(): void { this.unsub(); for (const w of this.workers) w.terminate(); }
}
