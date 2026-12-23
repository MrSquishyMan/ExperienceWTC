// A structural bolt along any axis (v2.2.10): the heavy hex head on one face of the grip, the heavy hex nut on the other, the
// shank's end 1/4" past the nut (the shank inside the grip not built).  Sizes: A325, 1966 AISC Manual.
import type { World } from '../world/world';
import type { V3 } from '../core/math';
import { polyPlate } from './plate';

const IN = 1 / 12;
/** d (in) -> across flats, head height, nut height (inches) */
const HEX: Record<string, [number, number, number]> = { '0.375': [0.5625, 0.25, 21 / 64], '0.625': [1.0625, 25 / 64, 39 / 64], '0.75': [1.25, 15 / 32, 47 / 64], '0.875': [1.4375, 35 / 64, 55 / 64], '1': [1.625, 39 / 64, 63 / 64],
  '1.125': [1.8125, 11 / 16, 1 + 7 / 64], '1.25': [2, 25 / 32, 1 + 7 / 32], '1.5': [2.375, 15 / 16, 1 + 15 / 32] };

/**
 * p0: the point on the bolt's axis at the head's bearing face (world, ft); A: unit axis from head to nut; X: a unit vector square to A
 * (a flat of the hex lies along it); grip: the plies' total thickness (ft); d: diameter (in).
 */
export function boltAlong(w: World, p0: V3, A: V3, X: V3, grip: number, d: number, o: { mat: string; src: string; tag: string; tapped?: boolean }) {
  const [af, hh, nh] = HEX[String(d)].map(v => v * IN);
  const V: V3 = [A[1] * X[2] - A[2] * X[1], A[2] * X[0] - A[0] * X[2], A[0] * X[1] - A[1] * X[0]];
  // polyPlate extrudes along X x V; with V = A x X that is X x (A x X) = A (X square to A, unit)
  const ngon = (r: number, n: number, a0: number): [number, number][] => Array.from({ length: n }, (_, k) => [r * Math.cos(a0 + 2 * Math.PI * k / n), r * Math.sin(a0 + 2 * Math.PI * k / n)]);
  const hex = ngon(af / Math.sqrt(3), 6, -Math.PI / 6), oct = ngon(d / 2 * IN / Math.cos(Math.PI / 8), 8, Math.PI / 8);
  const at = (c: number): V3 => [p0[0] + A[0] * c, p0[1] + A[1] * c, p0[2] + A[2] * c];
  const seg = (c0: number, c1: number, poly: [number, number][], part: string) =>
    polyPlate(w, at((c0 + c1) / 2), X, V, poly, Math.abs(c1 - c0), { mat: o.mat, src: o.src, tag: `${o.tag}:${part}`, texel: 1 / 16 });
  seg(-hh, 0, hex, 'head');
  if (o.tapped) return;                                                          // (v2.12.4b: its end in the steel or the concrete behind the ply)
  seg(grip, grip + nh, hex, 'nut');
  seg(grip + nh, grip + nh + 0.25 * IN, oct, 'end');
}
