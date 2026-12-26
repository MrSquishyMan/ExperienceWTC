// Terrain: the ground the foundations are set into.  Strata (fill over rock) on a rectilinear grid whose lines include every
// excavation's edges exactly, so a cut meets what is built in it face to face (no step, no overlap).  Columns are merged into as
// few solids as possible; a face is built only where it can be seen (a column beside a lower one shows its side; the region's
// outer edges and the bottom are never seen).
import type { V3 } from '../core/math';
import { FACE, type World } from './world';
import { polyPlate, clip2, type P2 } from '../gen/plate';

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

interface Cut { x0: number; z0: number; x1: number; z1: number; y: number; src: string; general?: boolean }
/** ground kept up to y inside polygons (v2.1.3, Tower B's east half over the PATH): the bathtub's and the general excavations' cuts
 *  stop there, a pit or footing cut still goes down; cells the outline crosses keep their part inside as cut solids (exact) */
interface Keep { polys: [number, number][][]; y: number; res: number; src: string; x0: number; z0: number; x1: number; z1: number }
/** a polygonal excavation: the grid is refined to `res` over its extent; a cell any part of which (corners, centre) lies in a polygon is dug */
interface PolyCut { polys: [number, number][][]; y: number; res: number; src: string; x0: number; z0: number; x1: number; z1: number; exact: boolean }

function inPoly(P: [number, number][], x: number, z: number): boolean {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, zi] = P[i], [xj, zj] = P[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}

/** does segment (ax, az)-(bx, bz) pass through the inside of the rectangle (Liang-Barsky) */
function segInRect(ax: number, az: number, bx: number, bz: number, x0: number, z0: number, x1: number, z1: number): boolean {
  let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az;
  for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dz, az - z0], [dz, z1 - az]]) {
    if (Math.abs(p) < 1e-12) { if (q <= 1e-9) return false; continue; }
    const t = q / p; if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
  }
  return t1 - t0 > 1e-9;
}

/** the least ground two pits leave standing between them (ft): ASSUMED */
const THIN = 1.5;
export class Terrain {
  readonly cuts: Cut[] = [];
  readonly polyCuts: PolyCut[] = [];
  readonly keeps: Keep[] = [];
  constructor(readonly o: TerrainOpts) {}

  /** a rectangular excavation down to y */
  excavate(x0: number, z0: number, x1: number, z1: number, y: number, src: string, general = false): void { this.cuts.push({ x0, z0, x1, z1, y, src, general }); }

  /** keep the ground up to y inside the polygons (general excavations do not reach in; pits do) */
  keep(polys: [number, number][][], y: number, res: number, src: string): void {
    const xs = polys.flat().map(p => p[0]), zs = polys.flat().map(p => p[1]);
    this.keeps.push({ polys, y, res, src, x0: Math.min(...xs) - res, z0: Math.min(...zs) - res, x1: Math.max(...xs) + res, z1: Math.max(...zs) + res });
  }

  /** a polygonal excavation down to y (several polygons: one cut) */
  /** exact: the cells the outline crosses are dug, and the ground outside the outline in each is built back as cut solids
   *  (fill / rock to grade), so the cut's sides follow the outline exactly instead of the grid */
  excavatePoly(polys: [number, number][][], y: number, res: number, src: string, exact = false): void {
    const xs = polys.flat().map(p => p[0]), zs = polys.flat().map(p => p[1]);
    this.polyCuts.push({ polys, y, res, src, exact, x0: Math.min(...xs) - res, z0: Math.min(...zs) - res, x1: Math.max(...xs) + res, z1: Math.max(...zs) + res });
  }

  private lines(a: number, b: number, extra: number[]): number[] {
    const s = new Set<number>(); const q = (v: number) => Math.round(v * 1536) / 1536;
    for (let v = a; v < b - 1e-6; v += this.o.cell) s.add(q(v));
    s.add(q(b)); for (const e of extra) if (e > a && e < b) s.add(q(e));
    return [...s].sort((m, n) => m - n);
  }

  /** v2.19.0 (the user: "where ground is nearly paper-thin between foundation holes, remove the thin slice of ground"): two pits beside each other with less than THIN of ground between them are one hole there: the
   *  slice goes, down to the higher of the two floors (what is left would have fallen in as it was dug) */
  private noSlices(): number {
    const P = this.cuts.filter(c => !c.general), add: Cut[] = [], have = (x: number, z: number, y: number) => P.some(c => x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1 && c.y <= y + 1e-6);
    for (const a of P) for (const b of P) {
      if (a === b) continue;
      for (const X of [true, false]) {
        const [a1, b0, lo, hi] = X ? [a.x1, b.x0, Math.max(a.z0, b.z0), Math.min(a.z1, b.z1)] : [a.z1, b.z0, Math.max(a.x0, b.x0), Math.min(a.x1, b.x1)], g = b0 - a1, y = Math.max(a.y, b.y); if (g < 1e-3 || g > THIN || hi - lo < 0.5) continue;
        const m = (a1 + b0) / 2, c = (lo + hi) / 2; if (X ? have(m, c, y) : have(c, m, y)) continue;
        add.push({ x0: X ? a1 : lo, x1: X ? b0 : hi, z0: X ? lo : a1, z1: X ? hi : b0, y, src: `the thin ground between two pits, ${(g * 12).toFixed(1)}" (the user, v2.19.0): ${a.src}` });
      }
    }
    this.cuts.push(...add); return add.length;
  }

  build(world: World, mats: { fill: string; rock: string }): number {
    const o = this.o; this.noSlices();
    const fine = (a0: number, a1: number, res: number) => { const r: number[] = []; for (let v = Math.ceil(a0 / res) * res; v < a1; v += res) r.push(v); return r; };
    const xs = this.lines(o.min[0], o.max[0], [...this.cuts.flatMap(c => [c.x0, c.x1]), ...this.polyCuts.flatMap(c => fine(c.x0, c.x1, c.res)), ...this.keeps.flatMap(c => fine(c.x0, c.x1, c.res))]);
    const zs = this.lines(o.min[1], o.max[1], [...this.cuts.flatMap(c => [c.z0, c.z1]), ...this.polyCuts.flatMap(c => fine(c.z0, c.z1, c.res)), ...this.keeps.flatMap(c => fine(c.z0, c.z1, c.res))]);
    const nx = xs.length - 1, nz = zs.length - 1;
    const surf = new Float64Array(nx * nz), rock = new Float64Array(nx * nz);
    const rims: { i: number; j: number; c: PolyCut; top: number; rock: number }[] = [];
    const keepRims: { i: number; j: number; k: Keep; bot: number; top: number }[] = [];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = (xs[i] + xs[i + 1]) / 2, z = (zs[j] + zs[j + 1]) / 2, k = j * nx + i;
      let s = o.grade(x, z);
      for (const c of this.cuts) if (x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1) s = Math.min(s, c.y);
      for (const c of this.polyCuts) {
        if (x < c.x0 || x > c.x1 || z < c.z0 || z > c.z1 || s <= c.y) continue;
        const pts: [number, number][] = [[x, z], [xs[i], zs[j]], [xs[i + 1], zs[j]], [xs[i], zs[j + 1]], [xs[i + 1], zs[j + 1]]];
        // a vertex in the cell, or an edge through it (a corner of the outline can poke into a cell between its corners)
        const vin = c.polys.some(P => P.some(([px, pz], q) => (px > xs[i] && px < xs[i + 1] && pz > zs[j] && pz < zs[j + 1]) || segInRect(px, pz, P[(q + 1) % P.length][0], P[(q + 1) % P.length][1], xs[i], zs[j], xs[i + 1], zs[j + 1])));
        const ins = pts.map(([px, pz]) => c.polys.some(P => inPoly(P, px, pz)));
        if (vin || ins.some(b => b)) {
          if (c.exact && (vin || ins.some(b => !b))) rims.push({ i, j, c, top: s, rock: o.rockTop(x, z) });
          s = c.y;
        }
      }
      // kept ground (Tower B's east half): inside, only the non-general rect cuts count
      for (const kp of this.keeps) {
        if (x < kp.x0 || x > kp.x1 || z < kp.z0 || z > kp.z1) continue;
        let sk = Math.min(o.grade(x, z), kp.y);
        for (const c of this.cuts) if (!c.general && x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1) sk = Math.min(sk, c.y);
        // v2.1.5: an outline that runs along a cell's side (within 1/1000 ft: the frame's turn and the grid's rounding) does not cross it:
        // the cell is then wholly in or out, by its centre (it was built as an edge piece with its top only: a hole under the rock)
        const e = 1e-3, X0 = xs[i] + e, X1 = xs[i + 1] - e, Z0 = zs[j] + e, Z1 = zs[j + 1] - e;
        const vin = X1 > X0 && Z1 > Z0 && kp.polys.some(P => P.some(([px, pz], q) => (px > X0 && px < X1 && pz > Z0 && pz < Z1) || segInRect(px, pz, P[(q + 1) % P.length][0], P[(q + 1) % P.length][1], X0, Z0, X1, Z1)));
        const allIn = !vin && kp.polys.some(P => inPoly(P, x, z));
        if (allIn) s = Math.max(s, sk);
        else if (vin && sk > s + 1e-3 && !rims.some(r => r.i === i && r.j === j)) keepRims.push({ i, j, k: kp, bot: s, top: sk });
      }
      surf[k] = s; rock[k] = Math.min(o.rockTop(x, z), s);
    }
    const q = (v: number) => Math.round(v * 96) / 96;
    // per cell: the lowest of its four neighbours' surfaces (below it the cell's sides are hidden)
    // v2.1.5: a hairline cell (two cut lines a hair apart: it is not built) is looked through to the cell beyond it; it hid the side of
    // the rock next to a pit (a hole into the ground by Tower B's 907)
    const HAIR = 1 / 192;
    const surfFrom = (ci: number, cj: number, di: number, dj: number): number => {
      let m = Infinity;
      while (ci >= 0 && cj >= 0 && ci < nx && cj < nz) {
        m = Math.min(m, surf[cj * nx + ci]);
        if (!(di ? xs[ci + 1] - xs[ci] < HAIR : zs[cj + 1] - zs[cj] < HAIR)) break;
        ci += di; cj += dj;
      }
      return m;
    };
    const nbm = new Float64Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      let m = Infinity;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) m = Math.min(m, surfFrom(i + di, j + dj, di, dj));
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
        const exposed = (ci: number, cj: number, di: number, dj: number) => surfFrom(ci, cj, di, dj) < y1 - 1e-3;
        for (let b = 0; b < h; b++) { if (exposed(i + w, j + b, 1, 0)) faces |= FACE.PX; if (exposed(i - 1, j + b, -1, 0)) faces |= FACE.NX; }
        for (let a = 0; a < w; a++) { if (exposed(i + a, j + h, 0, 1)) faces |= FACE.PZ; if (exposed(i + a, j - 1, 0, -1)) faces |= FACE.NZ; }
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
    // the ground outside an exact outline, in the cells it crosses: the cell's square cut by the outline's edges
    for (const r of rims) {
      const sq: P2[] = [[xs[r.i], zs[r.j]], [xs[r.i + 1], zs[r.j]], [xs[r.i + 1], zs[r.j + 1]], [xs[r.i], zs[r.j + 1]]];
      for (const poly of outsidePieces(r.c.polys, sq)) {
        const layers: [number, number, string, string][] = [];
        const rk = Math.max(r.c.y, Math.min(r.rock, r.top));
        if (rk > r.c.y + 1e-3) layers.push([r.c.y, rk, mats.rock, 'terrain:rock']);
        if (r.top > rk + 1e-3) layers.push([rk, r.top, mats.fill, 'terrain:fill']);
        layers.forEach(([a0, a1, mat, tag], q) => {
          // local x, y = plan x, z; local z = x × y = down: -z is the top
          const put = (pl: P2[]): void => {
            try { if (polyPlate(world, [0, (a0 + a1) / 2, 0], [1, 0, 0], [0, 0, 1], pl, a1 - a0, { mat, src: `${o.src}; ${r.c.src} (its edge, exact)`, tag, faces: q === layers.length - 1 ? FACE.NZ : 0, texel: o.texel ?? 1 })) n++; }
            catch {   // more than 4 slanted sides: halve it
              const xm = (Math.min(...pl.map(p => p[0])) + Math.max(...pl.map(p => p[0]))) / 2;
              put(clip2(pl, [1, 0], xm)); put(clip2(pl, [-1, 0], -xm));
            }
          };
          put(poly);
        });
      }
    }
    // kept ground in the cells its outline crosses: the part inside, from the cell's surface up
    for (const r of keepRims) {
      const sq: P2[] = [[xs[r.i], zs[r.j]], [xs[r.i + 1], zs[r.j]], [xs[r.i + 1], zs[r.j + 1]], [xs[r.i], zs[r.j + 1]]];
      for (const poly of insidePieces(r.k.polys, sq)) {
        const put = (pl: P2[]): void => {
          // its top and its sides (the outline's side faces the dug part; a side against kept ground is hidden but harmless)
          try { if (polyPlate(world, [0, (r.bot + r.top) / 2, 0], [1, 0, 0], [0, 0, 1], pl, r.top - r.bot, { mat: mats.rock, src: `${o.src}; ${r.k.src} (its edge, exact)`, tag: 'terrain:rock', faces: FACE.ALL & ~FACE.PZ, texel: o.texel ?? 1 })) n++; }
          catch { const xm = (Math.min(...pl.map(p => p[0])) + Math.max(...pl.map(p => p[0]))) / 2; put(clip2(pl, [1, 0], xm)); put(clip2(pl, [-1, 0], -xm)); }
        };
        put(poly);
      }
    }
    return n;
  }
}

/** the part of a square inside any polygon, as convex pieces (the complement of outsidePieces) */
function insidePieces(polys: [number, number][][], sq: P2[]): P2[][] {
  const out = outsidePieces(polys, sq, true);
  return out;
}

/** the part of a square outside every polygon, as convex pieces: the square is split along the lines of every polygon edge that
 *  crosses it (each piece is then wholly in or out) and the pieces whose centre lies outside every polygon are kept */
function outsidePieces(polys: [number, number][][], sq: P2[], inside = false): P2[][] {
  const x0 = sq[0][0], x1 = sq[2][0], z0 = sq[0][1], z1 = sq[2][1];
  const crosses = (a: number[], b: number[]) => {   // segment a-b meets the square's inside (Liang-Barsky)
    let t0 = 0, t1 = 1; const dx = b[0] - a[0], dz = b[1] - a[1];
    for (const [p, q] of [[-dx, a[0] - x0], [dx, x1 - a[0]], [-dz, a[1] - z0], [dz, z1 - a[1]]]) {
      if (Math.abs(p) < 1e-12) { if (q <= 1e-9) return false; continue; }
      const t = q / p; if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
    }
    return t1 - t0 > 1e-9;
  };
  const area = (pl: P2[]) => { let A = 0; for (let i = 0; i < pl.length; i++) { const p = pl[i], q = pl[(i + 1) % pl.length]; A += p[0] * q[1] - q[0] * p[1]; } return A / 2; };
  let pieces: P2[][] = [sq];
  for (const P of polys) for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length];
    if (!crosses(a, b)) continue;
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nn: P2 = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L], c = nn[0] * a[0] + nn[1] * a[1];
    pieces = pieces.flatMap(pl => [clip2(pl, nn, c), clip2(pl, [-nn[0], -nn[1]], -c)]).filter(pl => pl.length >= 3 && Math.abs(area(pl)) > 1e-7);
  }
  return pieces.filter(pl => {
    const cx = pl.reduce((s, p) => s + p[0], 0) / pl.length, cz = pl.reduce((s, p) => s + p[1], 0) / pl.length;
    return polys.some(P => inPoly(P, cx, cz)) === inside;
  });
}
