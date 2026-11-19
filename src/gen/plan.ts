// Plan layers -> non-overlapping rectangles.
// A level's concrete is drawn as layers of rectangles in plan (slab, grade beam, trench walls, trench floor, pit walls, ...),
// later layers over earlier ones.  planCells cuts the plan into the cells of every rectangle edge, gives each cell the class of the
// last layer covering it, and merges cells of one class back into as few rectangles as it can: every point of the plan belongs to
// exactly one class, so the boxes built from them never overlap.

export type R4 = [number, number, number, number];   // x0, z0, x1, z1

export function planCells(layers: { r: R4; cls: string }[]): Map<string, R4[]> {
  const q = (v: number) => Math.round(v * 1536) / 1536;
  const xs = [...new Set(layers.flatMap(l => [q(l.r[0]), q(l.r[2])]))].sort((a, b) => a - b);
  const zs = [...new Set(layers.flatMap(l => [q(l.r[1]), q(l.r[3])]))].sort((a, b) => a - b);
  const nx = xs.length - 1, nz = zs.length - 1;
  const cls: (string | null)[] = new Array(nx * nz).fill(null);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = (xs[i] + xs[i + 1]) / 2, z = (zs[j] + zs[j + 1]) / 2;
    for (const l of layers) if (x > l.r[0] && x < l.r[2] && z > l.r[1] && z < l.r[3]) cls[j * nx + i] = l.cls;
  }
  // slivers (two drawings of one edge, under 1/16" apart) take the class of the later layer beside them (a cut, a column: what the
  // earlier layers are cut round), so nothing grows into anything: no hairline solids, no coincident faces
  const TOL = 1 / 192, pri = new Map<string, number>();
  layers.forEach((l, k) => pri.set(l.cls, Math.max(pri.get(l.cls) ?? -1, k)));
  const P = (c: string | null) => (c == null ? -2 : pri.get(c)!);
  // an empty sliver stays empty; a filled one yields to a later layer beside it (only cuts grow, never the solids)
  const pick = (own: string | null, ...nb: (string | null)[]) => own == null ? null : nb.reduce((m: string | null, t) => (t != null && P(t) > P(m) ? t : m), own);
  for (let i = 0; i < nx; i++) if (xs[i + 1] - xs[i] < TOL) for (let j = 0; j < nz; j++) cls[j * nx + i] = pick(cls[j * nx + i], i > 0 ? cls[j * nx + i - 1] : null, i + 1 < nx ? cls[j * nx + i + 1] : null);
  for (let j = 0; j < nz; j++) if (zs[j + 1] - zs[j] < TOL) for (let i = 0; i < nx; i++) cls[j * nx + i] = pick(cls[j * nx + i], j > 0 ? cls[(j - 1) * nx + i] : null, j + 1 < nz ? cls[(j + 1) * nx + i] : null);
  const out = new Map<string, R4[]>();
  const used = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, c = cls[k];
    if (used[k] || c == null) continue;
    let w = 1; while (i + w < nx && !used[k + w] && cls[k + w] === c) w++;
    let h = 1;
    grow: while (j + h < nz) { for (let a = 0; a < w; a++) { const kk = (j + h) * nx + i + a; if (used[kk] || cls[kk] !== c) break grow; } h++; }
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) used[(j + b) * nx + i + a] = 1;
    if (!out.has(c)) out.set(c, []);
    if (xs[i + w] - xs[i] >= 1 / 192 && zs[j + h] - zs[j] >= 1 / 192) out.get(c)!.push([xs[i], zs[j], xs[i + w], zs[j + h]]);   // no hairline solids
  }
  return out;
}

/** rectangle a minus rectangle b, as up to 4 rectangles */
export function subRect(a: R4, b: R4): R4[] {
  const [ax0, az0, ax1, az1] = a, [bx0, bz0, bx1, bz1] = b;
  if (bx0 >= ax1 || bx1 <= ax0 || bz0 >= az1 || bz1 <= az0) return [a];
  const out: R4[] = [], cz0 = Math.max(az0, bz0), cz1 = Math.min(az1, bz1);
  if (bz0 > az0) out.push([ax0, az0, ax1, bz0]);
  if (bz1 < az1) out.push([ax0, bz1, ax1, az1]);
  if (bx0 > ax0) out.push([ax0, cz0, bx0, cz1]);
  if (bx1 < ax1) out.push([bx1, cz0, ax1, cz1]);
  return out.filter(r => r[2] - r[0] > 0.01 && r[3] - r[1] > 0.01);
}

/** a trench (or any strip) along a centre line, widened by `half` each side; end extended by `half` past the centre line's end */
export function strip(x0: number, z0: number, x1: number, z1: number, half: number, ext = 0): R4 {
  if (Math.abs(z1 - z0) < 1e-6) return [Math.min(x0, x1) - ext, z0 - half, Math.max(x0, x1) + ext, z0 + half];
  return [x0 - half, Math.min(z0, z1) - ext, x0 + half, Math.max(z0, z1) + ext];
}

/** beams (axis-aligned centre lines) cut back to the edges of the wells they cross: the well is framed by trimmers, not crossed */
export function clipToWells<T extends { x0: number; z0: number; x1: number; z1: number }>(beams: T[], wells: R4[]): T[] {
  let out = beams;
  for (const w of wells) {
    const next: T[] = [];
    for (const b of out) {
      const ax = Math.abs(b.z1 - b.z0) < 0.1;
      const c = ax ? b.z0 : b.x0, lo = ax ? Math.min(b.x0, b.x1) : Math.min(b.z0, b.z1), hi = ax ? Math.max(b.x0, b.x1) : Math.max(b.z0, b.z1);
      const c0 = ax ? w[1] : w[0], c1 = ax ? w[3] : w[2], u0 = ax ? w[0] : w[1], u1 = ax ? w[2] : w[3];
      if (!(c > c0 + 0.3 && c < c1 - 0.3) || hi <= u0 || lo >= u1) { next.push(b); continue; }
      const mk = (a: number, e: number): T => ax ? { ...b, x0: a, x1: e } : { ...b, z0: a, z1: e };
      if (u0 - lo > 1) next.push(mk(lo, u0));
      if (hi - u1 > 1) next.push(mk(u1, hi));
    }
    out = next;
  }
  return out;
}
