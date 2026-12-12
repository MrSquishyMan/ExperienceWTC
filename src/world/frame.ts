// A tower's own frame (v2.1.3): Tower B's foundations are built by the code that builds Tower A's, in Tower A's frame (its
// drawings' frame: x east, z south, origin the tower's centre), and placed in the world by a quarter turn and a move to Tower B's
// centre (Tower B's frame is Tower A's turned a quarter: Tower A's x runs to the world's -z, its z to the world's +x; the core data,
// src/building/tower_b_core.ts).  Solids and terrain cuts pass through the frame; everything else is the world's.
import type { V3 } from '../core/math';
import { FACE, type SolidDef, type World } from './world';
import type { Terrain } from './terrain';

export interface Frame {
  /** a point of the tower's frame (x, y, z) in the world */
  p: (v: V3) => V3;
  /** a direction */
  d: (v: V3) => V3;
  /** a plan point (x, z) */
  xz: (x: number, z: number) => [number, number];
  /** a source line's prefix */
  src: string;
}

/** Tower B: world = (cx + zA, y, cz - xA) */
export function quarterTurn(cx: number, cz: number, src: string): Frame {
  return {
    p: v => [cx + v[2], v[1], cz - v[0]],
    d: v => [v[2], v[1], -v[0]],
    xz: (x, z) => [cx + z, cz - x],
    src,
  };
}

/** the solids' faces of an axis-aligned box after the turn (+x -> -z, -x -> +z, +z -> +x, -z -> -x) */
function turnFaces(f: number): number {
  let o = f & (FACE.PY | FACE.NY) & 63;
  if (f & FACE.PX) o |= FACE.NZ; if (f & FACE.NX) o |= FACE.PZ; if (f & FACE.PZ) o |= FACE.PX; if (f & FACE.NZ) o |= FACE.NX;
  return o | (f & ~63);
}

/** a world that places what is built into it through the frame */
export function framedWorld(w: World, F: Frame): World {
  const solid = (d: SolidDef) => {
    const src = F.src + d.src;
    if (!d.axes && !d.yaw && !(d.cuts && d.cuts.length)) {
      // an axis-aligned box stays axis-aligned: its x and z extents swap
      return w.solid({ ...d, src, c: F.p(d.c), h: [d.h[2], d.h[1], d.h[0]], faces: d.faces === undefined ? undefined : turnFaces(d.faces) });
    }
    const ax: [V3, V3, V3] = d.axes ?? (() => {
      const a = d.yaw ?? 0, c = Math.cos(a), s = Math.sin(a);
      return [[c, 0, -s], [0, 1, 0], [s, 0, c]] as [V3, V3, V3];
    })();
    return w.solid({ ...d, src, yaw: undefined, c: F.p(d.c), axes: [F.d(ax[0]), F.d(ax[1]), F.d(ax[2])] });
  };
  return new Proxy(w, { get: (t, k) => (k === 'solid' ? solid : (t as unknown as Record<string | symbol, unknown>)[k]) }) as World;
}

/** a terrain whose cuts are given in the frame */
export function framedTerrain(ter: Terrain, F: Frame): Terrain {
  const rect = (x0: number, z0: number, x1: number, z1: number): [number, number, number, number] => {
    const [a, b] = F.xz(x0, z0), [c, d] = F.xz(x1, z1);
    return [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)];
  };
  const pts = (polys: [number, number][][]) => polys.map(P => P.map(([x, z]) => F.xz(x, z)));
  const o = {
    excavate: (x0: number, z0: number, x1: number, z1: number, y: number, src: string, general = false) => { const r = rect(x0, z0, x1, z1); ter.excavate(r[0], r[1], r[2], r[3], y, F.src + src, general); },
    excavatePoly: (polys: [number, number][][], y: number, res: number, src: string, exact = false) => ter.excavatePoly(pts(polys), y, res, F.src + src, exact),
    keep: (polys: [number, number][][], y: number, res: number, src: string) => ter.keep(pts(polys), y, res, F.src + src),
  };
  return new Proxy(ter, { get: (t, k) => (k in o ? (o as Record<string | symbol, unknown>)[k] : (t as unknown as Record<string | symbol, unknown>)[k]) }) as Terrain;
}
