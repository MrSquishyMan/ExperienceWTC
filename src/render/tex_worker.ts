import { generate, type TexKind } from './texgen';
self.onmessage = (e: MessageEvent) => {
  const { kind, size, seed } = e.data as { kind: TexKind; size: number; seed: number };
  const t = generate(kind, size, seed);
  (self as unknown as Worker).postMessage(t, [t.albedo.buffer, t.normal.buffer]);
};
