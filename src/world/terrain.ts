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
/** a polygonal excavation: the grid is refined to `res` over its extent; a cell any part of which (corners, centre) lies in a polygon is dug */
interface PolyCut { polys: [number, number][][]; y: number; res: number; src: string; x0: number; z0: number; x1: number; z1: number }

function inPoly(P: [number, number][], x: number, z: number): boolean {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, zi] = P[i], [xj, zj] = P[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}

export class Terrain {
  readonly cuts: Cut[] = [];
  readonly polyCuts: PolyCut[] = [];
  constructor(readonly o: TerrainOpts) {}

  /** a rectangular excavation down to y */
  excavate(x0: number, z0: number, x1: number, z1: number, y: number, src: string): void { this.cuts.push({ x0, z0, x1, z1, y, src }); }

  /** a polygonal excavation down to y (several polygons: one cut) */
  excavatePoly(polys: [number, number][][], y: number, res: number, src: string): void {
    const xs = polys.flat().map(p => p[0]), zs = polys.flat().map(p => p[1]);
    this.polyCuts.push({ polys, y, res, src, x0: Math.min(...xs) - res, z0: Math.min(...zs) - res, x1: Math.max(...xs) + res, z1: Math.max(...zs) + res });
  }

  private lines(a: number, b: number, extra: number[]): number[] {
    const s = new Set<number>(); const q = (v: number) => Math.round(v * 1536) / 1536;
    for (let v = a; v < b - 1e-6; v += this.o.cell) s.add(q(v));
    s.add(q(b)); for (const e of extra) if (e > a && e < b) s.add(q(e));
    return [...s].sort((m, n) => m - n);
  }

  build(world: World, mats: { fill: string; rock: string }): number {
    const o = this.o;
    const fine = (a0: number, a1: number, res: number) => { const r: number[] = []; for (let v = Math.ceil(a0 / res) * res; v < a1; v += res) r.push(v); return r; };
    const xs = this.lines(o.min[0], o.max[0], [...this.cuts.flatMap(c => [c.x0, c.x1]), ...this.polyCuts.flatMap(c => fine(c.x0, c.x1, c.res))]);
    const zs = this.lines(o.min[1], o.max[1], [...this.cuts.flatMap(c => [c.z0, c.z1]), ...this.polyCuts.flatMap(c => fine(c.z0, c.z1, c.res))]);
    const nx = xs.length - 1, nz = zs.length - 1;
    const surf = new Float64Array(nx * nz), rock = new Float64Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = (xs[i] + xs[i + 1]) / 2, z = (zs[j] + zs[j + 1]) / 2, k = j * nx + i;
      let s = o.grade(x, z);
      for (const c of this.cuts) if (x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1) s = Math.min(s, c.y);
      for (const c of this.polyCuts) {
        if (x < c.x0 || x > c.x1 || z < c.z0 || z > c.z1 || s <= c.y) continue;
        const pts: [number, number][] = [[x, z], [xs[i], zs[j]], [xs[i + 1], zs[j]], [xs[i], zs[j + 1]], [xs[i + 1], zs[j + 1]]];
        if (c.polys.some(P => pts.some(([px, pz]) => inPoly(P, px, pz)) || P.some(([px, pz]) => px > xs[i] && px < xs[i + 1] && pz > zs[j] && pz < zs[j + 1]))) s = c.y;
      }
      surf[k] = s; rock[k] = Math.min(o.rockTop(x, z), s);
    }
    const q = (v: number) => Math.round(v * 96) / 96;
    // per cell: the lowest of its four neighbours' surfaces (below it the cell's sides are hidden)
    const nbm = new Float64Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      let m = Infinity;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < nx && b < nz) m = Math.min(m, surf[b * nx + a]); }
      nbm[j * nx + i] = m;
    }
    let n = 0;
    for (const layer of [0, 1] as const) {
      const lo = (k: number) => (layer === 0 ? o.bottom : rock[k]);
      const hi = (k: number) => (layer === 0 ? rock[k] : surf[k]);
      const covered = (k: number) => layer === 0 && surf[k] > rock[k] + 1e-3;
      const key = (k: number) => `${q(lo(k))}|${q(hi(k))}|${covered(k) ? 1 : 0}|${q(Math.min(hi(k), Math.max(lo(k), nbm[k])))}`;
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
        if (x1 - x0 < 1 / 192 || z1 - z0 < 1 / 192) continue;   // hairline cells between two cut lines: not built
        // below the lowest neighbouring surface the block's sides are hidden: that part is built without faces (no lightmap)
        const mn = Math.min(y1, nbm[k0]);
        const ys = mn > y0 + 0.05 && mn < y1 - 1e-3 ? [y0, mn, y1] : [y0, y1];
        for (let q = 0; q + 1 < ys.length; q++) {
          const a0 = ys[q], a1 = ys[q + 1], last = q + 2 === ys.length;
          const c: V3 = [(x0 + x1) / 2, (a0 + a1) / 2, (z0 + z1) / 2];
          world.solid({ c, h: [(x1 - x0) / 2, (a1 - a0) / 2, (z1 - z0) / 2], mat: layer === 0 ? mats.rock : mats.fill, faces: last ? faces : 0, src: o.src, tag: layer === 0 ? 'terrain:rock' : 'terrain:fill', texel: o.texel ?? 1 });
          n++;
        }
      }
    }
    return n;
  }
}
