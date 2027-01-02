// TOWER A: the lines of everything electrical on B6 to B2 that had none (v2.22.12, the user: "several electrical things like FA stations and LCal switches that are not wired to anything ... they at least need something"): the corridors' lights, the signs,
//   the pits' and closets' lights, the storages' circuits, flush switches and receptacles, the break-glass stations and the speakers, the elevators' landing devices, the disconnect switches, the transfer fans' lock-outs.
//   Places and ways: data/tower_a/device_ways.json (tools/plans/device_ways.ts says which sheet has what; the ways ASSUMED); tools/plans/fed_check.ts holds that every thing comes to its source.
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import { World } from '../world/world';
import { Kit } from '../gen/kit';
import { hangLater } from '../gen/mep';
import { conduitRun, mitred } from './b6_elec';
import J from '../../data/tower_a/device_ways.json';

interface Run { name: string; size: string; sys: string; src: string; pts: number[][]; bare?: boolean; tight?: number; clip?: boolean; hang?: number; nut?: boolean; /** its stretches in the open: [which piece, from, to] */ open?: number[][]; /** another tag's family (an elevator's) */ tag?: string }
interface Data { runs: Run[]; cast: { p: number[]; deep: number; sys: string; src: string }[]; whips: { sys: string; pts: number[][]; src: string }[]; back: { sys: string; a: number[]; what: string; src: string; tag?: string; mat?: string }[] }
const OD: Record<string, number> = { '0.5': 0.035, '0.75': 0.04375, '1': 0.0548, '1.5': 0.0792, '2': 0.099 };      // (half their outside diameters, feet)
const i = (v: number) => v / 12, UP: V3 = [0, 1, 0], at = (p: number[]): V3 => [p[0], yOf(p[1]), p[2]], GALV = 'conduit_paint', FLEX = 'galv_deck';

/** a flexible conduit's way: its corners round */
function round(P: V3[], R: number): V3[] { const out: V3[] = [P[0]]; for (let k = 1; k < P.length - 1; k++) { const a = P[k - 1], b = P[k], c = P[k + 1], l = (p: V3, q: V3) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), r = Math.min(R, l(a, b) * 0.45, l(b, c) * 0.45), to = (q: V3): V3 => { const d = l(b, q); return [0, 1, 2].map(j => b[j] + (q[j] - b[j]) * r / d) as V3; }, u = to(a), v = to(c); for (let t = 0; t <= 4; t++) { const s = t / 4; out.push([0, 1, 2].map(j => (1 - s) * (1 - s) * u[j] + 2 * s * (1 - s) * b[j] + s * s * v[j]) as V3); } } out.push(P[P.length - 1]); return out; }
const part = (a: V3, b: V3, l: number): V3 => { const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * l / d) as V3; };

export function buildDeviceWays(w: World): string {
  if ((globalThis as { NO_WAYS?: boolean }).NO_WAYS) return 'no device ways';
  const errors: string[] = []; let n = 0;
  for (const [lv, D] of Object.entries(J as unknown as Record<string, Data>)) { if (typeof D === 'string') continue;
    const T = (s: string) => `${s}:${lv}:way`;
    for (const c of D.cast) {
      const K = new Kit(w, { o: at(c.p), z: [1, 0, 0], y: UP, d: [0, 0, 1] }, c.src, T(c.sys)), h = i(2); K.collide = false;
      K.box(-h, 0, -h, h, c.deep || 0.25, h, GALV, 'its outlet box, 4" square, cast in the slab', 'box'); K.box(-h - i(0.1), -i(0.07), -h - i(0.1), h + i(0.1), 0, h + i(0.1), GALV, "its outlet box's cover", 'box');
    }
    for (const q of D.whips) {
      const P = q.pts.map(at); P[P.length - 1] = [P[P.length - 1][0], P[P.length - 1][1] - i(0.07), P[P.length - 1][2]]; const L = P.slice(1).reduce((s, p, k) => s + Math.hypot(...p.map((v, j) => v - P[k][j])), 0), e = Math.min(i(0.8), L * 0.2), a = part(P[0], P[1], e), b = part(P[P.length - 1], P[P.length - 2], e), W = `${q.src}: the flexible conduit from its box to it`;
      mitred(w, round([a, ...P.slice(1, -1), b], i(3)), i(0.4), FLEX, W, `${T(q.sys)}:whip`); mitred(w, [P[0], a], i(0.55), GALV, `${W}: its connector`, `${T(q.sys)}:hub`); mitred(w, [b, P[P.length - 1]], i(0.55), GALV, `${W}: its connector`, `${T(q.sys)}:hub`);
    }
    for (const b of D.back) { const [x0, y0, z0, x1, y1, z1] = b.a; w.solid({ c: [(x0 + x1) / 2, yOf((y0 + y1) / 2), (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], mat: b.mat ?? GALV, src: `${b.src}: ${b.what}`, tag: `${b.tag ?? `${T(b.sys)}`}:box`, collide: false }); }
    for (const [k, r] of D.runs.entries()) {
      const pts = r.pts.map(p => [...p]), [p, q] = pts.slice(-2), l = Math.hypot(...q.map((v, j) => v - p[j])), e = r.nut ? q.map((v, j) => v + (p[j] - v) / l * i(0.5)) : q, tag = r.tag ?? T(r.sys), src = `${r.src}: ${r.name}`;
      conduitRun(w, { name: r.name, size: r.size, pts: [...pts.slice(0, -1), e], tight: r.tight }, src, `${tag}:${k}`, tag, { clip: false, bare: r.bare, close: true, collide: false }, errors); n++;
      for (const [k2, a, b] of r.open ?? []) { const u = at(pts[k2]), v = at(pts[k2 + 1]), l2 = Math.hypot(v[0] - u[0], v[1] - u[1], v[2] - u[2]), t = [0, 1, 2].map(j => (v[j] - u[j]) / l2) as V3, up = Math.abs(t[1]) > 0.9, m = Math.max(1, Math.round((b - a) / 8)); for (let j = 0; j < m; j++) { const s = a + (b - a) * (j + 0.5) / m; hangLater(w, { src, tag: `${tag}:${k}`, p: [0, 1, 2].map(q => u[q] + t[q] * s) as V3, d: t, side: up ? [1, 0, 0] : [t[2], 0, -t[0]], a: 0, b: 0, from: a + 0.3 - s, to: b - 0.3 - s, pipe: OD[r.size] ?? 0.044, clip: up ? 'only' : 'hang' }); } }
      if (r.nut) mitred(w, [at(e), at(q)], i({ '0.5': 0.47, '0.75': 0.56, '1': 0.7, '1.5': 1.05, '2': 1.35 }[r.size] ?? 0.56), GALV, `${src}: its locknut and bushing`, `${tag}:hub`);
    }
  }
  if (errors.length) throw new Error(errors.join('\n'));
  return `${n} lines to the devices that had none`;
}
