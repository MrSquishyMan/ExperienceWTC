// The traced light engine.  Two back ends run the same algorithm:
//   GpuLight: WebGPU compute (kernel.wgsl.ts) on the renderer's own device, writing straight into the lightmap textures the materials sample.
//   CpuLight: worker threads (kernel_cpu.ts), for browsers without WebGPU; the lightmap is uploaded as a texture.
// Live changes (a fixture switched, a door moved) are written to the small dynamic buffer and the history of every texel is cut short,
// so the new light takes over within a few sweeps.
import * as THREE from 'three/webgpu';
import type { LightScene } from './prepare';
import { dynFloats, writeDyn, makeUni, uniBytes, CapSchedule, STEPS } from './engine_shared';
export { CAP_MAX } from './engine_shared';
import { kernelWGSL } from './kernel.wgsl';
import { CpuKernel, resolveCpu } from './kernel_cpu';
import type { World, WorldEvent } from '../world/world';
import workerSrc from 'worker:./cpu_worker.ts';
import { startWorker, type WorkerLike } from '../core/worker';

/** first GPU batch (texels); then sized to ~6 ms of GPU time */
const BATCH_START = 16384;

export interface LightStats { backend: string; texels: number; sweeps: number; spp: number; batch: number; ms: number; atlas: string; asleep?: boolean }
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
  /** v2.2.11: where the viewer stands (world): each step of a sweep traces the 48 ft blocks nearest it first */
  focus?: [number, number, number];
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
  private ordered = false; private stepStart: number[] = []; private blocks: StepBlocks[] = []; private queue: number[] = []; private qi = 0;
  focus?: [number, number, number]; private frame = 0; private offset = 0; private step = 0; private caps: CapSchedule; private busy = false; private sweepCount = 0; private doneInSweep = 0;
  private batch: number; private dyn: Float32Array; private dirtyDyn = false; private revalidate = false; private clearOwed = false;
  private unsub: () => void;
  private tLast = 0;

  constructor(private device: GPUDevice, readonly ls: LightScene, private world: World) {
    const T = ls.counts.tex, dev = device;
    const mk = (name: string, size: number, usage: number) => (this.B[name] = dev.createBuffer({ label: 'light.' + name, size: Math.max(16, size), usage }));
    const S = GPUBufferUsage.STORAGE, D = GPUBufferUsage.COPY_DST, C = GPUBufferUsage.COPY_SRC;
    mk('scene', ls.buf.byteLength, S | D); dev.queue.writeBuffer(this.B.scene, 0, bs(ls.buf));
    this.dyn = new Float32Array(dynFloats(ls)); writeDyn(ls, world, this.dyn);
    mk('dyn', this.dyn.byteLength, S | D); dev.queue.writeBuffer(this.B.dyn, 0, bs(this.dyn));
    mk('texFace', T * 4, S | D | C); dev.queue.writeBuffer(this.B.texFace, 0, bs(ls.texFace));
    mk('texNb', T * 4, S);   // v2.1.16: each texel's unobstructed reach over its surface (written by validate)
    // v2.2.11: the sweep's sixteen steps, coarse to fine (kernel: stepXY); with a ninth storage buffer the steps read their texels from
    // this list (each dispatch only the step's texels), else every dispatch covers the whole range and the others return at once
    this.ordered = dev.limits.maxStorageBuffersPerShaderStage >= 9;
    if (this.ordered) {
      const { order, start, blocks } = stepOrder(ls, world); this.stepStart = start; this.blocks = blocks;
      mk('order', T * 4, S | D); dev.queue.writeBuffer(this.B.order, 0, bs(order));
    } else this.stepStart = Array.from({ length: STEPS + 1 }, (_, k) => k * T);
    mk('acc', T * 16, S | C | D); mk('dacc', T * 16, S | D); mk('iacc', T * 16, S | C | D); mk('irr', T * 16, S | C);   // (D: cleared on a change, v2.2.11)
    for (const n of ['uT', 'uR', 'uV']) mk(n, 192, GPUBufferUsage.UNIFORM | D);
    const tu = GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST;
    this.texL = dev.createTexture({ label: 'lightmap', size: [ls.atlas.w, ls.atlas.h], format: 'rgba16float', usage: tu });
    this.texD = dev.createTexture({ label: 'lightdir', size: [ls.atlas.w, ls.atlas.h], format: 'rgba8unorm', usage: tu });
    this.lightTex = wrapExternal(this.texL, ls.atlas.w, ls.atlas.h, THREE.HalfFloatType);
    this.dirTex = wrapExternal(this.texD, ls.atlas.w, ls.atlas.h, THREE.UnsignedByteType);
    this.batch = Math.min(T, BATCH_START);
    this.caps = new CapSchedule(T);
    this.stats = { backend: `GPU (WebGPU compute${this.ordered ? '' : ', unordered steps'})`, texels: T, sweeps: 0, spp: 0, batch: this.batch, ms: 0, atlas: `${ls.atlas.w}×${ls.atlas.h} @ ${(ls.atlas.texel * 12).toFixed(1)}"` };
    this.unsub = this.listen(world);
  }

  async init(): Promise<void> {
    const dev = this.device;
    dev.pushErrorScope('validation');
    const module = dev.createShaderModule({ label: 'light.kernel', code: kernelWGSL(this.ordered) });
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
        ...(this.ordered ? [{ binding: 11, visibility: vis, buffer: { type: 'read-only-storage' as const } }] : []),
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
        ...(this.ordered ? [{ binding: 11, resource: { buffer: this.B.order } }] : []),
      ],
    }));
    // validate every texel once (in slices: a long single dispatch can trip a browser's GPU watchdog)
    for (let a = 0; a < this.ls.counts.tex; a += 16384) { this.runOnce(this.pipes.validate, 2, a, Math.min(16384, this.ls.counts.tex - a)); await dev.queue.onSubmittedWorkDone(); }
    const err = await dev.popErrorScope();
    if (err) throw new Error('light engine: ' + err.message);
    await dev.queue.onSubmittedWorkDone();
    this.ready = true;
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
      writeDyn(this.ls, world, this.dyn); this.dirtyDyn = true; this.caps.event(); this.clearOwed = true;
      if (e.kind === 'solid') this.revalidate = true;
    };
    world.listeners.add(fn);
    return () => world.listeners.delete(fn);
  }

  /** counts the resolves that have landed (the renderer redraws only when this or the view changed) */
  version = 0; budgetMs = 6;
  update(): void {
    if (!this.ready || this.busy) return;
    const dev = this.device, T = this.ls.counts.tex;
    const sleep = SETTLE_SWEEPS > 0 && this.caps.settled(SETTLE_SWEEPS) && !this.dirtyDyn && !this.revalidate;
    this.stats.asleep = sleep; if (sleep) return;
    if (this.dirtyDyn) { dev.queue.writeBuffer(this.B.dyn, 0, bs(this.dyn)); this.dirtyDyn = false; }
    if (this.revalidate) {
      this.revalidate = false;
      const [a, b] = this.ls.dynTex; if (b > a) this.runOnce(this.pipes.validate, 2, a, b - a);
    }
    // v2.2.11: a change (a circuit, a door) clears every texel's sums and starts the sweep again at its coarse first step: the new
    // light reaches every 4 x 4 tile within a sixteenth of a sweep (the tiles take it from their traced texel), then sharpens.  The
    // drawn lightmap and the bounce's source (irr) keep the old light until each texel's new light lands (nothing goes black).
    let clr = false;
    if (this.clearOwed) { this.clearOwed = false; clr = true; this.offset = 0; this.step = 0; this.qi = 0; }
    const step = this.step;
    // ordered: the step's texels lie in 48 ft blocks; at the step's start its blocks are queued nearest the viewer first, and each batch
    // takes the next stretch of the current block (a batch never crosses a block's end); unordered: the step's whole range in turn
    let off: number, end: number;
    if (this.ordered) {
      const B = this.blocks[step];
      if (this.qi === 0 && this.offset === 0) {
        const f = this.focus ?? [0, 0, 0];
        this.queue = B.ids.map((_, i) => i).sort((a, b) => d2(B.c, a, f) - d2(B.c, b, f));
        this.offset = B.start[this.queue[0] ?? 0] ?? this.stepStart[step];
      }
      const bi = this.queue[this.qi]; end = bi === undefined ? this.stepStart[step + 1] : B.end[bi];
      if (this.offset < (bi === undefined ? end : B.start[bi])) this.offset = B.start[bi];
      off = this.offset;
    } else {
      end = this.stepStart[step + 1];
      if (this.offset < this.stepStart[step]) this.offset = this.stepStart[step];
      off = this.offset;
    }
    const count = Math.min(this.batch, end - off);
    if (count <= 0) { this.advance(end); return; }
    this.frame++;
    const used = this.caps.value;
    const u = makeUni(this.ls, this.frame, used);
    dev.queue.writeBuffer(this.B.uT, 0, uniBytes(u, off, count, step));
    dev.queue.writeBuffer(this.B.uR, 0, uniBytes(u, off, count, step));
    const enc = dev.createCommandEncoder();
    if (clr) for (const b of ['acc', 'dacc', 'iacc']) enc.clearBuffer(this.B[b]);
    let pass = enc.beginComputePass(); pass.setPipeline(this.pipes.trace); pass.setBindGroup(0, this.groups[0]); dispatch(pass, count); pass.end();
    pass = enc.beginComputePass(); pass.setPipeline(this.pipes.resolve); pass.setBindGroup(0, this.groups[1]); dispatch(pass, count); pass.end();
    dev.queue.submit([enc.finish()]);
    this.busy = true;
    const t0 = performance.now();
    dev.queue.onSubmittedWorkDone().then(() => {
      this.busy = false; this.version++;
      const ms = performance.now() - t0; this.stats.ms = this.stats.ms * 0.8 + ms * 0.2;
      // keep each batch near its budget of GPU time (6 ms beside a drawn frame, 14 ms when nothing is drawn)
      const B = this.budgetMs;
      if (ms < B * 0.66 && this.batch < T) this.batch = Math.min(T, Math.ceil(this.batch * 1.25));
      else if (ms > B * 1.6 && this.batch > 4096) this.batch = Math.floor(this.batch * 0.8);
      this.stats.batch = this.batch;
      // (unordered: every step covers the whole range; the cap schedule counts traced texels, a sixteenth of the range per step)
      this.offset = off + count; this.caps.batch(used, this.ordered ? count : count / STEPS);
      if (this.offset >= end) this.advance(end);
      this.stats.sweeps = this.sweepCount; this.stats.spp = Math.min(this.caps.value, this.sweepCount);
    });
    this.tLast = t0;
  }
  sweeps(): number { return this.sweepCount; }
  async setHidden(hidden: (id: number) => boolean): Promise<void> {
    if (!applyHidden(this.ls, this.world, hidden)) return;
    this.ready = false; while (this.busy) await new Promise(r => setTimeout(r, 10));
    const dev = this.device, e0 = this.ls.off.solid * 4, n = this.ls.counts.solids * 20;   // (typed array: offset and size in elements)
    dev.queue.writeBuffer(this.B.scene, e0 * 4, bs(this.ls.buf), e0, n);
    for (let a = 0; a < this.ls.counts.tex; a += 16384) { this.runOnce(this.pipes.validate, 2, a, Math.min(16384, this.ls.counts.tex - a)); await dev.queue.onSubmittedWorkDone(); }
    this.caps.event(); this.sweepCount = 0; this.doneInSweep = 0; this.offset = 0; this.step = 0; this.qi = 0; this.ready = true;
  }

  /** the current block (ordered) or step (unordered) is done: on to the next block, step, or sweep */
  private advance(end: number) {
    if (this.ordered && ++this.qi < this.queue.length) { this.offset = this.blocks[this.step].start[this.queue[this.qi]]; return; }
    this.qi = 0; this.step = (this.step + 1) % STEPS;
    this.offset = this.ordered ? 0 : this.stepStart[this.step];   // (ordered: 0 = queue the new step's blocks)
    if (this.step === 0) { this.sweepCount++; this.caps.sweep(); }
    void end;
  }
  /** QA: one trace pass over every texel at a given frame number, from zero, returning the raw sums (acc) */
  async debugTrace(frame: number, passes = 1): Promise<{ acc: Float32Array; iacc: Float32Array; irr: Float32Array }> {
    this.ready = false; while (this.busy) await new Promise(r => setTimeout(r, 10));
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
  dispose(): void { this.unsub(); for (const b of Object.values(this.B)) b.destroy(); this.texL.destroy(); this.texD.destroy(); }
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
  private lastUpload = 0; private moved = false;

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
    this.stats = { backend: `CPU (${n} worker thread${n > 1 ? 's' : ''})`, texels: T, sweeps: 0, spp: 0, batch: T, ms: 0, atlas: `${W}×${H} @ ${(ls.atlas.texel * 12).toFixed(1)}"` };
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
    this.ready = true;
  }

  private onResult(d: { t0: number; t1: number; acc: Float32Array; dacc: Float32Array; iacc: Float32Array; ms: number }) {
    this.K.acc.set(d.acc, d.t0 * 4); this.K.dacc.set(d.dacc, d.t0 * 4); this.K.iacc.set(d.iacc, d.t0 * 4);
    resolveCpu(this.K, d.t0, d.t1, this.outL, this.outD);
    this.stats.ms = this.stats.ms * 0.7 + d.ms * 0.3;
    if (--this.pending === 0) {
      this.caps.batch(this.capUsed, this.ls.counts.tex); this.sweepCount++; this.caps.sweep();
      this.stats.sweeps = this.sweepCount; this.stats.spp = Math.min(this.caps.value, this.sweepCount);
      const now = performance.now();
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
    this.capUsed = this.caps.value;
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
    this.caps.event(); this.sweepCount = 0; this.ready = true;
  }
  async readIrr(): Promise<Float32Array> { return this.K.irr.slice(); }
  dispose(): void { this.unsub(); for (const w of this.workers) w.terminate(); }
}

/** v2.2.11: a step's 48 ft blocks: each block's centre (x, y, z), its texels' range in the order list */
interface StepBlocks { ids: number[]; c: Float32Array; start: number[]; end: number[] }
const d2 = (c: Float32Array, i: number, f: [number, number, number]) => (c[i * 3] - f[0]) ** 2 + (c[i * 3 + 1] - f[1]) ** 2 + (c[i * 3 + 2] - f[2]) ** 2;
const BLOCK = 48;

/** v2.2.11: every texel's step (kernel: stepXY): a chart texel's (u mod 4, v mod 4), the probes at step 0; within a step the texels are
 *  grouped by the 48 ft block of their face's solid (the engine traces a step's blocks nearest the viewer first) */
function stepOrder(ls: LightScene, world: World): { order: Uint32Array; start: number[]; blocks: StepBlocks[] } {
  const T = ls.counts.tex, C = ls.counts.chartTex, X = [0, 2, 2, 0, 1, 3, 1, 3, 1, 3, 1, 3, 0, 2, 0, 2], Y = [0, 2, 0, 2, 1, 3, 3, 1, 0, 2, 2, 0, 1, 3, 3, 1];
  const K = new Array(16); for (let k = 0; k < 16; k++) K[X[k] + 4 * Y[k]] = k;   // (X, Y: the kernel's stepXY)
  const NS = world.solids.length, centre = (sid: number) => sid < NS ? world.solids[sid].c : ls.virt[sid - NS].c;
  // each face record's block (by its chart's solid); blocks numbered as met
  const bmap = new Map<string, number>(), bc: number[] = [], fblock = new Int32Array(ls.charts.length).fill(-1);
  const blockOf = (c: number[]) => { const k = `${Math.floor(c[0] / BLOCK)},${Math.floor(c[1] / BLOCK)},${Math.floor(c[2] / BLOCK)}`; let b = bmap.get(k); if (b === undefined) { b = bc.length / 3; bmap.set(k, b); bc.push((Math.floor(c[0] / BLOCK) + 0.5) * BLOCK, (Math.floor(c[1] / BLOCK) + 0.5) * BLOCK, (Math.floor(c[2] / BLOCK) + 0.5) * BLOCK); } return b; };
  const fb = ls.off.face * 4, buf = ls.buf;
  const st = new Uint8Array(T), bl = new Uint32Array(T);
  let probeBlock = -1;
  for (let t = 0; t < T; t++) {
    let k = 0, b: number;
    if (t < C) {
      const fid = ls.texFace[t] & 0x0fffffff, f = fb + fid * 4, w = buf[f + 1] & 0xffff, i = t - buf[f];
      k = K[(i % w & 3) + 4 * (Math.floor(i / w) & 3)];
      if (fblock[fid] < 0) fblock[fid] = blockOf(centre(ls.charts[fid].solid) as unknown as number[]);
      b = fblock[fid];
    } else { if (probeBlock < 0) probeBlock = blockOf([0, 0, 0]); b = probeBlock; }
    st[t] = k; bl[t] = b;
  }
  const NB = bc.length / 3, cnt = new Uint32Array(STEPS * NB);
  for (let t = 0; t < T; t++) cnt[st[t] * NB + bl[t]]++;
  const pos = new Uint32Array(STEPS * NB); let acc = 0; const start = [0];
  const blocks: StepBlocks[] = [];
  for (let k = 0; k < STEPS; k++) {
    const B: StepBlocks = { ids: [], c: new Float32Array(0), start: [], end: [] }, cs: number[] = [];
    for (let b = 0; b < NB; b++) { const n = cnt[k * NB + b]; pos[k * NB + b] = acc; if (n) { B.ids.push(b); B.start.push(acc); B.end.push(acc + n); cs.push(bc[b * 3], bc[b * 3 + 1], bc[b * 3 + 2]); } acc += n; }
    B.c = new Float32Array(cs); blocks.push(B); start.push(acc);
  }
  const order = new Uint32Array(T);
  for (let t = 0; t < T; t++) order[pos[st[t] * NB + bl[t]]++] = t;
  return { order, start, blocks };
}
