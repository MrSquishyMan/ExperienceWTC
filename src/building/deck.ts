// TOWER A — a floor's steel deck (v2.12.3, Floor 7: SA-156, 7-AB5-5): fluted 22 ga. sheet, 1 1/2" deep, between the floor beams, its ribs along them, the slab
// cast on it.  The strips (where a sheet runs, what is cut out of it) come from tools/plans/f7_concrete.py; here each rib is folded: a flat, a side down, the valley's
// bottom, a side up, the four mitred on each other, each only where no cut takes it.  Both its faces are built (v2.12.4, the user: it is seen from above with the concrete off).
//   section (ASSUMED, a common 6" deck: the sheets give the depth and the gauge): ribs 6" apart, 1 3/4" at the bottom, 2 1/2" at the top
//   the concrete in the ribs: seen only at the sheets' ends (the openings' edges), so only its ends are built
// Tags: str:f7:deck (the sheet), str:f7:deck:angle (the angles its ends stand on), arch:f7:slab:rib
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import { FACE, type World } from '../world/world';
import type { Plane } from '../world/cutgeom';
import { clip2, type P2 } from '../gen/plate';

export interface DeckStrip { ax: 0 | 1; c0: number; c1: number; a0: number; a1: number; v0?: boolean; v1?: boolean; src: string; cuts: [number, number, number, number][]; cham?: [number, number, number]; low0?: boolean; low1?: boolean }
/** v2.13.3, Floor 9 (7-AB5-4): a power / telephone cell between two sheets, along ax: its barrier at c, 3 5/8" for power on one side, 5 5/8" for telephone on the side `dir` */
export interface DeckCell { ax: 0 | 1; c: number; dir: number; a0: number; a1: number; src: string; cham?: [number, number, number] }
export interface DeckPlate { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number; src: string; cham?: [number, number, number] }
export interface Deck { flat: number; valley: number; sheet: number; strips: DeckStrip[]; angles: { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number; src: string }[]; cells?: DeckCell[]; plates?: DeckPlate[] }
const IN = 1 / 12, PITCH = 6 * IN, BOT = 0.875 * IN, TOPW = 1.25 * IN;      // half widths
const LIP = 1.25 * IN, RISE = TOPW - BOT;                      // a sheet's edge beside a cell: down to the valley's level, 1 1/4" of it flat (low0, low1)

/** the lengths of [a0, a1] that none of `cuts` takes between u0 and u1 across */
function runs(q: DeckStrip, u0: number, u1: number): [number, number][] {
  const m = (u0 + u1) / 2; let R: [number, number][] = [[q.a0, q.a1]];
  if (q.cham) {                                             // no longer than the corner's slant leaves it
    const [sx, sz, d] = q.cham, [sa, sc] = q.ax === 0 ? [sx, sz] : [sz, sx], lim = sa * (d - Math.min(sc * u0, sc * u1)); R = [sa > 0 ? [q.a0, Math.min(q.a1, lim)] : [Math.max(q.a0, lim), q.a1]];
    if (R[0][1] - R[0][0] < 0.25 * IN) return [];
  }
  for (const [a, b, c, d] of q.cuts) if (c < m && d > m) R = R.flatMap(([p, r]): [number, number][] => [[p, Math.min(r, a)], [Math.max(p, b), r]]).filter(([p, r]) => r - p > 0.25 * IN);
  return R;
}
export function buildDeck(w: World, D: Deck, lv: string): { ribs: number; pieces: number } {
  let ribs = 0, pieces = 0; const yF = yOf(D.flat), yV = yOf(D.valley), t = D.sheet;
  for (const q of D.strips) {
    const A: V3 = q.ax === 0 ? [0, 0, 1] : [1, 0, 0], at = (c: number, y: number, a: number): V3 => (q.ax === 0 ? [a, y, c] : [c, y, a]);
    const c0_ = q.c0 + (q.low0 ? LIP + RISE : 0), c1_ = q.c1 - (q.low1 ? LIP + RISE : 0), W = c1_ - c0_, n = Math.max(0, Math.floor((W - 3 * IN) / PITCH));
    const cutAt = [...new Set(q.cuts.flatMap(c => [c[2], c[3]]))].filter(v => v > q.c0 + 1e-3 && v < q.c1 - 1e-3).sort((a, b) => a - b);
    // the ribs in the strip's middle, moved up to 1/4" so that no fold falls on a cut's edge
    let first = c0_ + (W - n * PITCH) / 2 + PITCH / 2, best = -1; const mid0 = first;
    for (let k = 0; k <= 24; k++) {
      const f = mid0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.25 * IN / 12, d = Math.min(...cutAt.flatMap(v => { const r = ((v - f + PITCH / 2) % PITCH + PITCH) % PITCH - PITCH / 2; return [Math.abs(Math.abs(r) - BOT), Math.abs(Math.abs(r) - TOPW)]; }), 0.05 * IN);
      if (d > best + 1e-6) { best = d; first = f; }
    }
    // the sheet's underside across the strip, from one edge to the other
    const P: P2[] = q.low0 ? [[q.c0, yV], [q.c0 + LIP, yV], [c0_, yF]] : [[q.c0, yF]]; const mid: number[] = [];
    for (let i = 0; i < n; i++) { const c = first + i * PITCH; mid.push(c); P.push([c - TOPW, yF], [c - BOT, yV], [c + BOT, yV], [c + TOPW, yF]); }
    if (q.low1) P.push([c1_, yF], [q.c1 - LIP, yV], [q.c1, yV]); else P.push([q.c1, yF]); ribs += n;
    const nrm = P.slice(1).map((b, i): P2 => { const a = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    const chamfer = (c: V3, X: V3, Y: V3, Z: V3): Plane[] => {
      if (!q.cham) return []; const [sx, sz, d] = q.cham, dot = (v: V3) => sx * v[0] + sz * v[2]; return [[dot(X), dot(Y), dot(Z), d - dot(c)]];
    };
    for (let i = 0; i + 1 < P.length; i++) {
      const a = P[i], b = P[i + 1], N = nrm[i], T: P2 = [N[1], -N[0]], us = [a[0], ...cutAt.filter(v => v > a[0] + 1e-5 && v < b[0] - 1e-5), b[0]];
      for (let k = 0; k + 1 < us.length; k++) {
        if (us[k + 1] - us[k] < 2e-3) continue;                    // (a sliver between a fold and a cut)
        const end = (u: number): P2 => [u, a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0])], p = end(us[k]), r = end(us[k + 1]);
        // each end's plane: the mitre with the next fold, or upright where the sheet is cut
        const bis = (M: P2 | undefined): P2 => { if (!M) return [0, 1]; const v: P2 = [N[0] + M[0], N[1] + M[1]], l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; };
        const e0 = bis(k === 0 ? nrm[i - 1] : undefined), e1 = bis(k + 2 === us.length ? nrm[i + 1] : undefined);
        const L = (r[0] - p[0]) * T[0] + (r[1] - p[1]) * T[1], sh = (e: P2) => t * (e[0] * T[0] + e[1] * T[1]) / (e[0] * N[0] + e[1] * N[1]);
        const s0 = sh(e0), s1 = sh(e1), lo = Math.min(0, s0), hi = L + Math.max(0, s1), mx = (lo + hi) / 2;
        const X: V3 = [A[0] * T[0], T[1], A[2] * T[0]], Y: V3 = [A[0] * N[0], N[1], A[2] * N[0]], Z: V3 = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]];
        for (const [a0, a1] of runs(q, us[k], us[k + 1])) {
          const c0 = p[0] + T[0] * mx + N[0] * t / 2, y0 = p[1] + T[1] * mx + N[1] * t / 2, c = at(c0, y0, (a0 + a1) / 2), cuts: Plane[] = [];
          if (Math.abs(s0) > 1e-6) cuts.push([-t, s0, 0, mx * t - s0 * t / 2]);          // (through (0, 0) and (s0, t), keeping the far side)
          if (Math.abs(s1) > 1e-6) cuts.push([t, -s1, 0, (L - mx) * t - s1 * -t / 2]);
          w.solid({ c, h: [(hi - lo) / 2, t / 2, (a1 - a0) / 2], axes: [X, Y, Z], cuts: [...cuts, ...chamfer(c, X, Y, Z)], mat: 'galv_deck', faces: FACE.NY | FACE.PY, collide: Math.abs(T[1]) < 1e-9 && a[1] > yF - 1e-9, src: q.src, tag: `str:${lv}:deck` }).faces = FACE.NY | FACE.PY; pieces++;
        }
      }
    }
    // the ribs' concrete
    const X: V3 = A, Y: V3 = [0, 1, 0], Z: V3 = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]], dx = (TOPW - BOT) / (yF - yV);
    const hb_ = t * (Math.hypot(1, dx) - dx), EDGE: P2[][] = [...(q.low0 ? [[[q.c0, yV + t], [q.c0 + LIP - hb_, yV + t], [c0_ - hb_, yF + t], [q.c0, yF + t]] as P2[]] : []), ...(q.low1 ? [[[q.c1 - LIP + hb_, yV + t], [q.c1, yV + t], [q.c1, yF + t], [c1_ + hb_, yF + t]] as P2[]] : [])];
    const hb = BOT - hb_, ht = hb + (yF - yV) * dx;
    for (const full of [...mid.map((m): P2[] => [[m - hb, yV + t], [m + hb, yV + t], [m + ht, yF + t], [m - ht, yF + t]]), ...EDGE]) {
      const u0 = Math.min(...full.map(p => p[0])), u1 = Math.max(...full.map(p => p[0])), us = [u0, ...cutAt.filter(v => v > u0 + 1e-5 && v < u1 - 1e-5), u1];
      for (let k = 0; k + 1 < us.length; k++) {
        const Q = clip2(clip2(full, [1, 0], us[k + 1]), [-1, 0], -us[k]); if (Q.length < 3) continue;
        const x0 = Math.min(...Q.map(p => p[0])), x1 = Math.max(...Q.map(p => p[0])), y0 = Math.min(...Q.map(p => p[1])), y1 = Math.max(...Q.map(p => p[1])), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        if (x1 - x0 < 0.02 * IN || y1 - y0 < 0.02 * IN) continue;
        const side: Plane[] = []; Q.forEach((p, i) => { const r = Q[(i + 1) % Q.length]; if (Math.abs(p[0] - r[0]) > 1e-6 && Math.abs(p[1] - r[1]) > 1e-6) { const nn: P2 = [r[1] - p[1], p[0] - r[0]]; side.push([nn[0], nn[1], 0, nn[0] * (p[0] - cx) + nn[1] * (p[1] - cy)]); } });
        for (const [a0, a1] of runs(q, us[k], us[k + 1])) {
          const c = at(cx, cy, (a0 + a1) / 2), ch = chamfer(c, X, Y, Z);
          const s = w.solid({ c, h: [(x1 - x0) / 2, (y1 - y0) / 2, (a1 - a0) / 2], axes: [X, Y, Z], cuts: [...side, ...ch], mat: 'slab', collide: false, src: '8-AB2-3.2 C-C: the slab\'s concrete in the deck\'s ribs', tag: `arch:${lv}:slab:rib` });
          s.faces = FACE.PZ | FACE.NZ | (ch.length ? 1 << (6 + side.length) : 0);
        }
      }
    }
  }
  // Floor 9's cells: the bottom between the sheets' edges, the two sides, the barrier, the cover flush with the sheets' flats; the flat plates (sleeves' places, corrugated form)
  const slab_ = (ax: 0 | 1, c0: number, c1: number, a0: number, a1: number, y0: number, y1: number, src: string, tag: string, collide: boolean, cham?: [number, number, number]) => {
    if (c1 - c0 < 1e-4 || a1 - a0 < 1e-3) return; const x: [number, number] = ax === 0 ? [a0, a1] : [c0, c1], z: [number, number] = ax === 0 ? [c0, c1] : [a0, a1];
    const cx = (x[0] + x[1]) / 2, cz = (z[0] + z[1]) / 2, X: V3 = ax === 0 ? [0, 0, 1] : [1, 0, 0], Y: V3 = [0, 1, 0], Z: V3 = ax === 0 ? [-1, 0, 0] : [0, 0, 1];   // v2.14.13: its axes as the sheets' beside it (across, up, along): the metal's grain runs along the cell too
    const cuts: Plane[] = cham ? [[cham[0] * X[0] + cham[1] * X[2], 0, cham[0] * Z[0] + cham[1] * Z[2], cham[2] - cham[0] * cx - cham[1] * cz]] : [];
    w.solid({ c: [cx, (y0 + y1) / 2, cz], cuts, axes: [X, Y, Z], h: [(c1 - c0) / 2, (y1 - y0) / 2, (a1 - a0) / 2], mat: 'galv_deck', collide, src, tag }); pieces++;
  };
  for (const k of D.cells ?? []) {
    const l = (k.dir > 0 ? 3.875 : 5.875) * IN, r = (k.dir > 0 ? 5.875 : 3.875) * IN, t16 = 0.06 * IN, t18 = 0.048 * IN, top = yF + t, tag = `str:${lv}:deck:cell`;
    slab_(k.ax, k.c - l, k.c + r, k.a0, k.a1, yV, yV + t16, k.src, tag, false, k.cham);
    for (const c of [k.c - l + t18 / 2, k.c, k.c + r - t18 / 2]) slab_(k.ax, c - t18 / 2, c + t18 / 2, k.a0, k.a1, yV + t16, top - t18, k.src, tag, false, k.cham);
    slab_(k.ax, k.c - l, k.c + r, k.a0, k.a1, top - t18, top, k.src, tag, true, k.cham);
  }
  for (const p of D.plates ?? []) slab_(p.x1 - p.x0 > p.z1 - p.z0 ? 0 : 1, ...(p.x1 - p.x0 > p.z1 - p.z0 ? [p.z0, p.z1, p.x0, p.x1] : [p.x0, p.x1, p.z0, p.z1]) as [number, number, number, number], yOf(p.y0), yOf(p.y1), p.src, `str:${lv}:deck:plate`, true, p.cham);
  for (const a of D.angles) w.solid({ c: [(a.x0 + a.x1) / 2, (yOf(a.y0) + yOf(a.y1)) / 2, (a.z0 + a.z1) / 2], h: [(a.x1 - a.x0) / 2, (a.y1 - a.y0) / 2, (a.z1 - a.z0) / 2], mat: 'steel_primer', src: a.src, tag: `str:${lv}:deck:angle` });
  return { ribs, pieces };
}
