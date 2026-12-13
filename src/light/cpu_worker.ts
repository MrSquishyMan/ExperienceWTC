// Light worker thread: traces its own range of texels (kernel_cpu.ts) and returns their running sums.
import { CpuKernel, type Uni } from './kernel_cpu';

let K: CpuKernel | null = null; let t0 = 0, t1 = 0;
const post = (m: unknown, tr: Transferable[] = []) => (self as unknown as Worker).postMessage(m, tr);

self.onmessage = (ev: MessageEvent) => {
  const d = ev.data;
  if (d.kind === 'init') {
    t0 = d.t0; t1 = d.t1;
    const T = (d.texFace as Uint32Array).length;
    K = new CpuKernel(d.uni as Uni, d.su, d.dyn, d.texFace, new Float32Array(T * 4), new Float32Array(T * 4), new Float32Array(T * 4), new Float32Array(T * 4));
    for (let t = t0; t < t1; t++) K.validate(t);
    const flags = K.texFace.slice(t0, t1), nb = K.texNb.slice(t0, t1);   // (v2.1.16: and each texel's reach, for the resolve)
    post({ kind: 'valid', flags, nb }, [flags.buffer, nb.buffer]);
  } else if (d.kind === 'hide' && K) {   // v2.1.16: a layer shown or hidden: the solids' flags, then this range validated again
    K.su.set(d.flags as Uint32Array, d.a0 as number);
    for (let t = t0; t < t1; t++) { K.validate(t); K.acc.fill(0, t * 4, t * 4 + 4); K.dacc.fill(0, t * 4, t * 4 + 4); K.iacc.fill(0, t * 4, t * 4 + 4); }
    const flags = K.texFace.slice(t0, t1), nb = K.texNb.slice(t0, t1);
    post({ kind: 'valid', flags, nb }, [flags.buffer, nb.buffer]);
  } else if (d.kind === 'texFace' && K) {
    K.texFace.set(d.texFace);
  } else if (d.kind === 'step' && K) {
    const s = performance.now();
    K.irr = d.irr; K.U.frame = d.frame; K.U.cap = d.cap; K.dyn.set(d.dyn);
    if (d.revalidate) {
      const [a, b] = d.revalidate as [number, number];
      for (let t = Math.max(a, t0); t < Math.min(b, t1); t++) { K.validate(t); K.acc.fill(0, t * 4, t * 4 + 4); K.dacc.fill(0, t * 4, t * 4 + 4); K.iacc.fill(0, t * 4, t * 4 + 4); }
    }
    for (let t = t0; t < t1; t++) K.trace(t);
    const acc = K.acc.slice(t0 * 4, t1 * 4), dacc = K.dacc.slice(t0 * 4, t1 * 4), iacc = K.iacc.slice(t0 * 4, t1 * 4);
    post({ t0, t1, acc, dacc, iacc, ms: performance.now() - s }, [acc.buffer, dacc.buffer, iacc.buffer]);
  }
};
