// A pipe guard rail along a line of points (v2.6.6: A-A-13's "3'-0" high guard rail" round the 16 / 17 shaft's stair opening; the A.C. plenums'
// curbs take theirs, A-A-8 - A-A-14, and B5's roofs, A-A-9: RULES 120).  The sheets give its line and height only; its make is ASSUMED, the iron stairs'
// (iron_stair.ts): 1 1/2" std pipe, posts at the ends, the corners and at most 5'-0" apart, a top and a mid rail, every bend a mitred, welded
// corner; each post on a 3/8" x 4" x 4" base plate, on concrete with two 5/8" anchors.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { boltAlong } from '../gen/bolt';
import { pipeAlong } from './iron_stair';

// A line that ends where it starts is a closed loop, mitred at every corner.  `drops`: floors standing lower under part of the line (the posts go down to them,
// the rails stay level).  `posts`: the posts between a run's ends where they are not to be spaced evenly (ft along that run: none over a gap in its curb).
export interface Guard { pts: [number, number][]; base: number; h: number; mat: string; src: string; drops?: { x0: number; x1: number; z0: number; z1: number; base: number }[]; posts?: Record<number, number[]> }
const IN = 1 / 12, RO = 0.95 * IN, RT = 0.145 * IN, BP = 0.375 * IN;

export function buildGuard(w: World, g: Guard, tag: string, anchors = true) {
  const n = g.pts.length, loop = n > 3 && g.pts[0][0] === g.pts[n - 1][0] && g.pts[0][1] === g.pts[n - 1][1];
  const at = (i: number, e: number): V3 => [g.pts[i][0], yOf(e), g.pts[i][1]];
  const dir = (i: number): V3 => { const a = g.pts[i], b = g.pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, 0, (b[1] - a[1]) / l]; };
  const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const off = (p: V3, d: V3, k: number): V3 => [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];
  const bis = (a: V3, b: V3): V3 => { const s: V3 = [a[0] + b[0], a[1] + b[1], a[2] + b[2]], l = Math.hypot(...s); return [s[0] / l, s[1] / l, s[2] / l]; };
  const top = g.base + g.h - RO, mid = g.base + g.h / 2, UP: V3 = [0, 1, 0], ext = 3 * RO;
  const pipe = (a: V3, b: V3, ends: [V3, number][], part: string, what: string) => pipeAlong(w, a, b, RO, RT, ends, `${tag}:${part}`, `${g.src}: ${what}`, 96, g.mat);
  const post = (x: number, z: number, d: V3, corner?: V3) => {
    const J: V3 = [x, yOf(top), z], base = (g.drops ?? []).find(q => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1)?.base ?? g.base, foot = base + BP;
    // an end post turns into the top rail (mitred); the others run up into it (welded)
    pipe([x, yOf(foot), z], corner ? off(J, UP, ext) : J, corner ? [[corner, dot(corner, J)]] : [], 'post', 'post');
    w.solid({ c: [x, yOf(base + BP / 2), z], h: [2 * IN, BP / 2, 2 * IN], mat: g.mat, src: `${g.src}: base plate 3/8" x 4" x 4"`, tag: `${tag}:plate`, texel: 1 / 8 });
    if (anchors) for (const k of [-1.35 * IN, 1.35 * IN]) boltAlong(w, [x + d[0] * k + d[2] * k, yOf(foot), z + d[2] * k + d[0] * k], [0, -1, 0], d, BP + 3 * IN, 0.625, { mat: g.mat, src: `${g.src}: anchor 5/8"`, tag: `${tag}:anchor` });
  };
  for (let i = 0; i < n - 1; i++) {
    const d = dir(i), L = Math.hypot(g.pts[i + 1][0] - g.pts[i][0], g.pts[i + 1][1] - g.pts[i][1]), last = i === n - 2;
    for (const [e, part] of [[top, 'top rail'], [mid, 'mid rail']] as [number, string][]) {
      const A = at(i, e), B = at(i + 1, e), ends: [V3, number][] = [];
      // the start: the end post's corner (top rail), or the mitre with the run before; the mid rail dies into the end posts
      const n0 = i > 0 || loop ? bis(dir(i > 0 ? i - 1 : n - 2), d) : e === top ? bis(UP, d) : null, n1 = !last || loop ? bis(d, dir(last ? 0 : i + 1)) : e === top ? bis(d, [0, -1, 0]) : null;
      if (n0) ends.push([[-n0[0], -n0[1], -n0[2]], -dot(n0, A)]);
      if (n1) ends.push([n1, dot(n1, B)]);
      pipe(n0 ? off(A, d, -ext) : A, n1 ? off(B, d, ext) : B, ends, 'rail', part);
    }
    const own = g.posts?.[i], m = own ? own.length + 1 : Math.max(1, Math.ceil(L / 5 - 1e-6));
    for (let k = i ? 0 : 0; k <= m; k++) {
      if (k === m && (!last || loop)) continue;                                 // (the corner's post comes with the next run)
      const s = own && k > 0 && k < m ? own[k - 1] : L * k / m, x = g.pts[i][0] + d[0] * s, z = g.pts[i][1] + d[2] * s;
      const c = loop ? undefined : i === 0 && k === 0 ? bis(UP, d) : last && k === m ? bis([0, 1, 0], [-d[0], 0, -d[2]]) : undefined;
      post(x, z, d, c);
    }
  }
}
