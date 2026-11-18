// Terrain: the ground the foundations are set into.  Strata (fill over rock) on a rectilinear grid whose lines include every
// excavation's edges exactly, so a cut meets what is built in it face to face (no step, no overlap).  Columns are merged into as
// few solids as possible; a face is built only where it can be seen (a column beside a lower one shows its side; the region's
// outer edges and the bottom are never seen).
import type { V3 } from '../core/math';
import { FACE, type World } from './world';

export interface TerrainOpts {
  min: [number, number]; max: [number, number];
  /** nominal grid spacing (ft); grid lines are added at every cut edge */
  cell: number;
  /** y of the model's bottom (nothing is seen below it) */
  bottom: number;
  /** y of the surface and of the top of rock at a point */
  grade: (x: number, z: number) => number;
  rockTop: (x: number, z: number) => number;
  src: string;
  /** lightmap texel (ft) */
  texel?: number;
}

interface Cut { x0: number; z0: number; x1: number; z1: number; y: number; src: string }

export class Terrain {
  readonly cuts: Cut[] = [];
  constructor(readonly o: TerrainOpts) {}

  /** a rectangular excavation down to y */
  excavate(x0: number, z0: number, x1: number, z1: number, y: number, src: string): void { this.cuts.push({ x0, z0, x1, z1, y, src }); }

  private lines(a: number, b: number, extra: number[]): number[] {
    const s = new Set<number>(); const q = (v: number) => Math.round(v * 1536) / 1536;
    for (let v = a; v < b - 1e-6; v += this.o.cell) s.add(q(v));
    s.add(q(b)); for (const e of extra) if (e > a && e < b) s.add(q(e));
    return [...s].sort((m, n) => m - n);
  }

  build(world: World, mats: { fill: string; rock: string }): number {
    const o = this.o;
    const xs = this.lines(o.min[0], o.max[0], this.cuts.flatMap(c => [c.x0, c.x1]));
    const zs = this.lines(o.min[1], o.max[1], this.cuts.flatMap(c => [c.z0, c.z1]));
    const nx = xs.length - 1, nz = zs.length - 1;
    const surf = new Float64Array(nx * nz), rock = new Float64Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = (xs[i] + xs[i + 1]) / 2, z = (zs[j] + zs[j + 1]) / 2, k = j * nx + i;
      let s = o.grade(x, z);
      for (const c of this.cuts) if (x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1) s = Math.min(s, c.y);
      surf[k] = s; rock[k] = Math.min(o.rockTop(x, z), s);
    }
    const q = (v: number) => Math.round(v * 96) / 96;
    let n = 0;
    for (const layer of [0, 1] as const) {
      const lo = (k: number) => (layer === 0 ? o.bottom : rock[k]);
      const hi = (k: number) => (layer === 0 ? rock[k] : surf[k]);
      const covered = (k: number) => layer === 0 && surf[k] > rock[k] + 1e-3;
      const key = (k: number) => `${q(lo(k))}|${q(hi(k))}|${covered(k) ? 1 : 0}`;
      const used = new Uint8Array(nx * nz);
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
        const k0 = j * nx + i; if (used[k0] || hi(k0) - lo(k0) < 1e-3) continue;
        const kk = key(k0);
        let w = 1; while (i + w < nx && !used[j * nx + i + w] && key(j * nx + i + w) === kk) w++;
        let h = 1;
        grow: while (j + h < nz) { for (let a = 0; a < w; a++) { const k = (j + h) * nx + i + a; if (used[k] || key(k) !== kk) break grow; } h++; }
        for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) used[(j + b) * nx + i + a] = 1;
        const y0 = lo(k0), y1 = hi(k0);
        let faces = covered(k0) ? 0 : FACE.PY;
        const exposed = (ci: number, cj: number) => ci >= 0 && cj >= 0 && ci < nx && cj < nz && surf[cj * nx + ci] < y1 - 1e-3;
        for (let b = 0; b < h; b++) { if (exposed(i + w, j + b)) faces |= FACE.PX; if (exposed(i - 1, j + b)) faces |= FACE.NX; }
        for (let a = 0; a < w; a++) { if (exposed(i + a, j + h)) faces |= FACE.PZ; if (exposed(i + a, j - 1)) faces |= FACE.NZ; }
        const x0 = xs[i], x1 = xs[i + w], z0 = zs[j], z1 = zs[j + h];
        const c: V3 = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
        world.solid({ c, h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], mat: layer === 0 ? mats.rock : mats.fill, faces, src: o.src, tag: layer === 0 ? 'terrain:rock' : 'terrain:fill', texel: o.texel ?? 1 });
        n++;
      }
    }
    return n;
  }
}
