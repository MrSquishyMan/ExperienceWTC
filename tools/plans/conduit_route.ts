// v2.22.5: a conduit's way from one box to another through what is built: straight runs along the building's axes with quarter bends, 45 degree offsets over or under what is in the way, through a wall only square and never inside it (RULES 164, 167, 189, 218).
//   A best-first search over runs, not over single feet: every run is as long as it can be, so that a way has few bends.  b2_wires.ts uses it; wire_kit.py (B4, B3) laid straight rows and tried a handful of shapes between them.
export type P3 = [number, number, number];
export interface Obst { t: string; a: number[] /* x0, El0, z0, x1, El1, z1 */ }
/** an end: where a run may begin or end, and which way it goes out of there */
export interface End { p: P3; d: number }
const DIR: P3[] = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]];
export class Space {
  L: Obst[] = []; private g = new Map<number, number[]>(); private seen = new Int32Array(1 << 21); private tick = 0;
  constructor(readonly wall: RegExp, readonly cell = 2) {}
  private key(i: number, k: number) { return (i + 200) * 1000 + k + 200; }
  add(t: string, a: number[]) { const n = this.L.length, c = this.cell; this.L.push({ t, a }); for (let i = Math.floor(a[0] / c); i <= Math.floor(a[3] / c); i++) for (let k = Math.floor(a[2] / c); k <= Math.floor(a[5] / c); k++) { const q = this.key(i, k), g = this.g.get(q); if (g) g.push(n); else this.g.set(q, [n]); } }
  /** what a box meets */
  hits(lo: number[], hi: number[], own?: (t: string) => boolean): Obst[] {
    const out: Obst[] = [], c = this.cell; this.tick++;
    for (let i = Math.floor(lo[0] / c); i <= Math.floor(hi[0] / c); i++) for (let k = Math.floor(lo[2] / c); k <= Math.floor(hi[2] / c); k++) for (const n of this.g.get(this.key(i, k)) ?? []) { if (this.seen[n] === this.tick) continue; this.seen[n] = this.tick; const q = this.L[n], a = q.a; if (a[0] < hi[0] && a[3] > lo[0] && a[1] < hi[1] && a[4] > lo[1] && a[2] < hi[2] && a[5] > lo[2] && !own?.(q.t)) out.push(q); }
    return out;
  }
  /** a piece of a run: the first hard thing it meets, else the walls */
  piece(p: P3, q: P3, r: number, own?: (t: string) => boolean): { hard: Obst | null; walls: Obst[] } {
    const lo = [0, 1, 2].map(k => Math.min(p[k], q[k]) - r), hi = [0, 1, 2].map(k => Math.max(p[k], q[k]) + r), walls: Obst[] = []; for (const h of this.hits(lo, hi, own)) { if (this.wall.test(h.t)) walls.push(h); else return { hard: h, walls }; } return { hard: null, walls };
  }
  /** a slanting piece, in short steps */
  slant(p: P3, q: P3, r: number, own?: (t: string) => boolean): Obst | null { const n = Math.max(1, Math.ceil(Math.max(...[0, 1, 2].map(k => Math.abs(q[k] - p[k]))) / 0.12)); for (let i = 0; i < n; i++) { const a = p.map((v, k) => v + (q[k] - v) * i / n) as P3, b = p.map((v, k) => v + (q[k] - v) * (i + 1) / n) as P3, h = this.piece(a, b, r, own); if (h.hard) return h.hard; if (h.walls.length) return h.walls[0]; } return null; }
  /** a wall's faces along an axis where this point lies in it: with all its pieces that touch one another */
  span(h: Obst, k: number, at: P3): [number, number] { let lo = h.a[k], hi = h.a[k + 3]; for (let n = 0; n < 12; n++) { const a = [...at], b = [...at]; for (let j = 0; j < 3; j++) { a[j] -= 0.01; b[j] += 0.01; } a[k] = lo - 0.02; b[k] = hi + 0.02; let l = lo, u = hi; for (const q of this.hits(a, b)) if (this.wall.test(q.t)) { l = Math.min(l, q.a[k]); u = Math.max(u, q.a[k + 3]); } if (l > lo - 1e-6 && u < hi + 1e-6) break; lo = l; hi = u; if (hi - lo > 4) break; } return [lo, hi]; }
}
export interface Ask {
  from: End[]; to: End[]; /** or: into a wall: its plane (axis, where), the way into it, from .. to along the other axis */ into?: { k: 0 | 2; at: number; d: number; lo: number; hi: number }[];
  r: number; own: (t: string) => boolean; /** heights it may run at: the plane it keeps to, and those for getting over or under something */ plane: number[]; others: number[];
  /** up and down too, along the walls (a pit, a closet) */ free?: boolean; /** lines of the plan (and heights) worth a bend */ xs?: number[]; ys?: number[]; zs?: number[]; step?: number; margin?: number; limit?: number;
  /** a run's dearness by the foot, beyond its length */ dear?: (p: P3, q: P3, d: number) => number; /** what a quarter bend and a 45 degree bend take off a run (3/4": .38, .16) */ room?: [number, number]; bend?: number; /** how eagerly it goes for the end (1.25) */ eager?: number; /** whether a quarter bend fits here: coming along one way, going on along another */ turn?: (p: P3, from: number, to: number) => boolean;
}
const T0 = 0.05; let W = 1.25 /* (how eagerly it goes for the end: a little dearer ways, found much sooner) */, B = 0.38, S = 0.16;      // (what a quarter bend, a 45 degree bend, a locknut takes off a run)
interface St { p: P3; d: number; /** 0 the way out, 1 a quarter bend here, 2 behind an offset */ m: 0 | 1 | 2; g: number; f: number; up: St | null; via?: P3[]; done?: boolean }
export function route(s: Space, o: Ask): { pts: P3[]; cost: number } | null { [B, S] = o.room ?? [0.38, 0.16]; W = o.eager ?? 1.25;
  const step = o.step ?? 0.5, all = [...o.from.map(e => e.p), ...o.to.map(e => e.p), ...(o.into ?? []).map(w => (w.k ? [(w.lo + w.hi) / 2, o.plane[0], w.at] : [w.at, o.plane[0], (w.lo + w.hi) / 2]) as P3)], M = o.margin ?? 8, lo = [0, 1, 2].map(k => Math.min(...all.map(p => p[k])) - M), hi = [0, 1, 2].map(k => Math.max(...all.map(p => p[k])) + M);
  const lines = (k: 0 | 2, more: number[] = []) => { const v = [...more, ...all.map(p => p[k]), ...(o.into ?? []).filter(w => w.k === k).map(w => w.at)]; for (let t = Math.ceil(lo[k] / step) * step; t <= hi[k]; t += step) v.push(t); v.sort((a, b) => a - b); return v.filter((a, i) => (i === 0 || a - v[i - 1] > 1e-4) && a >= lo[k] - 1e-6 && a <= hi[k] + 1e-6); };
  const X = lines(0, o.xs), Z = lines(2, o.zs), YS = [...new Set([...o.plane, ...o.others, ...(o.ys ?? []), ...(o.free ? o.to.map(e => e.p[1]) : [])])].sort((a, b) => a - b), inPlane = (y: number) => o.plane.some(v => Math.abs(v - y) < 1e-4), bend = o.bend ?? 2.5;
  const goalAt = (p: P3, d: number) => o.to.some(e => (e.d ^ 1) === d && Math.abs(e.p[0] - p[0]) < 1e-3 && Math.abs(e.p[1] - p[1]) < 1e-3 && Math.abs(e.p[2] - p[2]) < 1e-3) || (o.into ?? []).some(w => w.d === d && Math.abs(p[w.k] - w.at) < 1e-3 && p[2 - w.k] >= w.lo && p[2 - w.k] <= w.hi);
  const h = (p: P3) => { let v = 1e9; for (const e of o.to) v = Math.min(v, Math.abs(e.p[0] - p[0]) + Math.abs(e.p[2] - p[2]) + Math.abs(e.p[1] - p[1])); for (const w of o.into ?? []) v = Math.min(v, Math.abs(p[w.k] - w.at) + Math.max(0, w.lo - p[2 - w.k], p[2 - w.k] - w.hi)); return v; };
  const heap: St[] = [], best = new Map<string, number>(), key = (q: { p: P3; d: number; m: number }) => `${q.p[0].toFixed(3)},${q.p[1].toFixed(3)},${q.p[2].toFixed(3)},${q.d},${q.m}`;
  const push = (q: St) => { const k = key(q), b = best.get(k); if (b !== undefined && b <= q.g + 1e-9) return; best.set(k, q.g); heap.push(q); let i = heap.length - 1; while (i) { const j = (i - 1) >> 1; if (heap[j].f <= heap[i].f) break; [heap[i], heap[j]] = [heap[j], heap[i]]; i = j; } };
  const pop = () => { const t = heap[0], l = heap.pop()!; if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i; for (const j of [2 * i + 1, 2 * i + 2]) if (j < heap.length && heap[j].f < heap[m].f) m = j; if (m === i) break; [heap[i], heap[m]] = [heap[m], heap[i]]; i = m; } } return t; };
  for (const e of o.from) push({ p: e.p, d: e.d, m: 0, g: 0, f: W * h(e.p), up: null });
  let n = 0; const limit = o.limit ?? 30000;
  while (heap.length && n++ < limit) {
    const q = pop(); if (q.done) { const pts: P3[] = []; for (let c: St | null = q; c; c = c.up) { pts.push(c.p); if (c.via) for (const v of [...c.via].reverse()) pts.push(v); } return { pts: clean(pts.reverse()), cost: q.g }; }
    if (best.get(key(q))! < q.g - 1e-9) continue;
    const ds = q.m === 1 ? DIR.map((_, i) => i).filter(i => (i >> 1) !== (q.d >> 1) && (o.free || i < 4)) : [q.d], a = q.m === 0 ? T0 : q.m === 1 ? B : S;
    for (const d of ds) { if (q.m === 1 && o.turn && !o.turn(q.p, q.d, d)) continue;
      const k = d >> 1 === 0 ? 0 : d >> 1 === 1 ? 2 : 1, sg = d & 1 ? -1 : 1, V = k === 0 ? X : k === 2 ? Z : YS, at = (t: number): P3 => { const p = [...q.p] as P3; p[k] = t; return p; };
      let i = sg > 0 ? V.findIndex(v => v > q.p[k] + 1e-4) : V.length - 1 - [...V].reverse().findIndex(v => v < q.p[k] - 1e-4); if (i < 0 || i >= V.length || sg * (V[i] - q.p[k]) <= 0) continue;
      let from = q.p[k], cost = q.g + (q.m === 1 ? bend : 0), wall = -1e9, need = 1e9 /* (where the next bend may be; where the first wall begins) */; const stops: [number, number][] = []; let blocked = false;
      for (; i >= 0 && i < V.length && sg * (V[i] - q.p[k]) < 60; i += sg) {
        const t = V[i], A = at(from), Bq = at(t), c = s.piece(A, Bq, o.r, o.own); if (c.hard) { blocked = true; break; }
        if (c.walls.length) { let bad = false; for (const w of c.walls) { const m = (Math.max(w.a[k], Math.min(from, t)) + Math.min(w.a[k + 3], Math.max(from, t))) / 2, [l, u] = s.span(w, k, at(m)), into = (o.into ?? []).some(g => g.d === d && g.at > l - 0.05 && g.at < u + 0.05 && q.p[2 - g.k] >= g.lo && q.p[2 - g.k] <= g.hi); if (u - l > 1.35 && !into) { bad = true; break; } need = Math.min(need, sg * ((sg > 0 ? l : u) - q.p[k])); const e = sg * ((sg > 0 ? u : l) - q.p[k]); if (e > wall) { if (e > wall + 0.3 && !into) cost += 4; wall = e; } } if (bad) { blocked = true; break; } if (need < (q.m ? 0.42 : 0.06)) { blocked = true; break; } }
        cost += Math.abs(t - from) * (k === 1 || inPlane(q.p[1]) ? 1 : 1.3) + (o.dear ? o.dear(A, Bq, d) : 0); from = t; const l = sg * (t - q.p[k]);
        if (goalAt(Bq, d) && l >= a + T0 - 1e-6) { push({ p: Bq, d, m: 1, g: cost, f: cost, up: q, done: true }); continue; }
        if (l < wall + 0.42) continue; if (l >= a + B) push({ p: Bq, d, m: 1, g: cost, f: cost + W * h(Bq), up: q }); stops.push([t, cost]);
      }
      if (k === 1) continue;
      // offsets: to another height, before what is in the way (or back to the plane, or to the height of the goal); aside to the goal's line
      const near = blocked ? stops.filter(v => sg * (from - v[0]) < 3.6) : [], ups: [number, number, number][] = [];      // (at, cost, to height)
      for (const v of near) for (const y of YS) if (Math.abs(y - q.p[1]) > 1e-3) ups.push([...v, y]);
      if (!inPlane(q.p[1])) for (const v of stops) for (const y of o.plane) ups.push([...v, y]); else if (q.m === 0) for (const v of stops.slice(0, 3)) for (const y of o.plane) if (Math.abs(y - q.p[1]) > 1e-3) ups.push([...v, y]);
      for (const [t, c, y] of ups) { const dy = Math.abs(y - q.p[1]), run = dy < 0.2 ? 1 : dy, l = sg * (t - q.p[k]); if (l < a + S) continue; const A = at(t), Q = at(t + sg * run); Q[1] = y; if (Q[k] < lo[k] || Q[k] > hi[k] || s.slant(A, Q, o.r, o.own)) continue; const g = c + run + (dy < 0.2 ? 1.2 + dy * 4 : 3.2 + dy * 0.6); push({ p: Q, d, m: 2, g, f: g + W * h(Q), up: q, via: [A] }); }
      const j = 2 - k as 0 | 2; for (const e of o.to) { const g = e.p[j] - q.p[j], l0 = Math.abs(g); if (l0 < 0.02 || l0 > 3 || Math.abs(e.p[1] - q.p[1]) > 1e-3) continue; const run = l0 < 0.2 ? 1 : l0; for (const [t, c] of stops) { if (sg * (t - q.p[k]) < a + S) continue; const A = at(t), Q = at(t + sg * run); Q[j] = e.p[j]; if (Q[k] < lo[k] || Q[k] > hi[k] || s.slant(A, Q, o.r, o.own)) continue; const w = c + run * 1.1 + (l0 < 0.2 ? 1.2 : 3); push({ p: Q, d, m: 2, g: w, f: w + W * h(Q), up: q, via: [A] }); } }
    }
  }
  return null;
}
/** without the points that lie on a straight line */
export function clean(P: P3[]): P3[] { const Q = [P[0]]; for (let i = 1; i < P.length - 1; i++) { const u = [0, 1, 2].map(k => P[i][k] - Q[Q.length - 1][k]), v = [0, 1, 2].map(k => P[i + 1][k] - P[i][k]), x = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]), l = Math.hypot(...u) * Math.hypot(...v); if (l > 1e-9 && x > 1e-5 * l) Q.push(P[i]); } Q.push(P[P.length - 1]); return Q; }
