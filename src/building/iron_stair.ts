// An iron stair up a step wall (v2.2.15, the user's review of v2.2.14 with a reference photo of an industrial steel stair, "typically
// painted yellow"): A-A-9 draws each one's outline and treads only, so its make is ASSUMED, after the photo and the usual shop stair:
//   stringers  C8 x 11.5 channels, toes out, cut level on the floor and square at the face they climb to (and level with the floor
//              there), 1" over the treads' nosings
//   treads     bar grating 1" x 3/16" bearing bars at 1 3/16" (running across, between 1/4" end carrier plates on the stringers' webs),
//              cross rods every 4" set 1/16" under the bars' tops, a 1 1/4" x 1 1/4" x 3/16" nosing angle at the front
//   handrails  1 1/2" std pipe both sides: a post at each end on the stringer's top flange (its foot cut to the flange's slope), a top
//              rail 2'-10" and a mid rail 1'-5" over the nosings, welded to the posts
//   at the foot  a clip angle L3 x 3 x 1/4 x 0'-4" inside each stringer, one 3/4" bolt through the web, one 3/4" anchor into the slab
//   at the top   a clip angle L3 x 3 x 1/4 x 0'-6" inside each stringer against the wall's face, one 3/4" bolt, one 3/4" anchor
// all painted safety yellow.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import type { Plane } from '../world/cutgeom';
import { boltAlong } from '../gen/bolt';

export interface IronStair { name: string; x0: number; x1: number; z0: number; z1: number; axis: 'x' | 'z'; up: number; bot: number; top: number }

const IN = 1 / 12, MAT = 'safety_yellow';
const C8 = { d: 8 * IN, bf: 2.26 * IN, tf: 0.39 * IN, tw: 0.22 * IN };
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (...v: V3[]): V3 => v.reduce((s, q) => [s[0] + q[0], s[1] + q[1], s[2] + q[2]], [0, 0, 0] as V3);
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => mul(a, 1 / Math.hypot(a[0], a[1], a[2]));

/** world planes (n·p <= d) into a solid's own frame */
const toLocal = (c: V3, ax: [V3, V3, V3], planes: [V3, number][]): Plane[] =>
  planes.map(([n, d]) => [dot(n, ax[0]), dot(n, ax[1]), dot(n, ax[2]), d - dot(n, c)] as Plane);

/** a pipe from a to b, outside radius ro, wall t, n sectors (each an exact annulus piece); up to two world planes trim it */
function pipeAlong(w: World, a: V3, b: V3, ro: number, t: number, ends: [V3, number][], tag: string, src: string, n = 96) {
  const Ax = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const P = norm(Math.abs(Ax[1]) < 0.9 ? cross(Ax, [0, 1, 0]) : cross(Ax, [1, 0, 0])), Q = cross(Ax, P);
  const ri = ro - t, dl = Math.PI / n;
  for (let k = 0; k < n; k++) {
    const ph = (2 * k + 1) * dl, X = add(mul(P, Math.cos(ph)), mul(Q, Math.sin(ph))), Y = cross(Ax, X);
    const x0 = ri * Math.cos(dl), x1 = ro * Math.cos(dl), cx = (x0 + x1) / 2;
    const c = add(a, mul(Ax, L / 2), mul(X, cx));
    const axes: [V3, V3, V3] = [X, Y, Ax];
    const cuts: Plane[] = [[-Math.sin(dl), Math.cos(dl), 0, Math.sin(dl) * cx], [-Math.sin(dl), -Math.cos(dl), 0, Math.sin(dl) * cx], ...toLocal(c, axes, ends)];
    w.solid({ c, h: [(x1 - x0) / 2, ro * Math.sin(dl), L / 2], axes, cuts, mat: MAT, src, tag, texel: 1 / 12 });
  }
}

export function buildIronStair(w: World, k: IronStair, lv: string): number {
  const H = k.top - k.bot, nR = Math.ceil(H / 0.75 - 1e-6), r = H / nR;
  const ax = k.axis === 'x', L = ax ? k.x1 - k.x0 : k.z1 - k.z0;
  const dir = k.up > 0 ? 1 : -1, s0 = k.up > 0 ? (ax ? k.x0 : k.z0) : (ax ? k.x1 : k.z1);
  const W0 = ax ? k.z0 : k.x0, W1 = ax ? k.z1 : k.x1, g = L / nR, th = Math.atan2(H, L), cs = Math.cos(th), sn = Math.sin(th), tn = H / L;
  const e: V3 = ax ? [dir, 0, 0] : [0, 0, dir], cw: V3 = ax ? [0, 0, 1] : [1, 0, 0], Yup: V3 = [0, 1, 0];
  /** a world point at run s (from the foot), across t (world coordinate), elevation y (El) */
  const P = (s: number, t: number, y: number): V3 => ax ? [s0 + dir * s, yOf(y), t] : [t, yOf(y), s0 + dir * s];
  const src = (part: string) => `A-A-9: ${k.name}; ${nR} risers of ${(r * 12).toFixed(2)}", going ${(g * 12).toFixed(2)}"; ${part} (ASSUMED make, the user's reference photo; safety yellow)`;
  const tg = (p: string) => `arch:${lv}:stair:${p}`;
  const box = (sA: number, sB: number, tA: number, tB: number, yA: number, yB: number, part: string) => {
    const p0 = P(Math.min(sA, sB), Math.min(tA, tB), Math.min(yA, yB)), p1 = P(Math.max(sA, sB), Math.max(tA, tB), Math.max(yA, yB));
    const lo: V3 = [Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2])], hi: V3 = [Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2])];
    w.solid({ c: mul(add(lo, hi), 0.5), h: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2], mat: MAT, src: src(part), tag: tg(part.split(' ')[0]), texel: 1 / 8 });
  };
  const nose = (s: number) => k.bot + s * tn;                       // the nosing line's elevation at run s
  const u = norm(add(mul(e, cs), mul(Yup, sn))), v = norm(add(mul(e, -sn), mul(Yup, cs)));
  let solids = w.solids.length;
  const yTopEdge = (s: number) => nose(s) + IN / cs;                // the stringers' top edge (1" over the nosings)
  // ---- stringers: web and two flanges each, toes out; cut level on the floor, at the toe, square at the top face, level with the top
  for (const side of [-1, 1]) {
    const edge = side < 0 ? W0 : W1, inn = -side;                   // `inn`: across toward the stair's middle
    const webMid = edge + inn * (C8.bf - C8.tw / 2), flMid = edge + inn * (C8.bf / 2);
    const Ls = Math.hypot(L, H) + 2, sMid = L / 2, yMid = k.bot + H / 2;
    const plates: [number, number, number, number][] = [         // [across centre, half across, offset along v, half along v]
      [webMid, C8.tw / 2, IN - C8.d / 2, C8.d / 2],
      [flMid, C8.bf / 2 - C8.tw / 2 * 0, IN - C8.tf / 2, C8.tf / 2],
      [flMid, C8.bf / 2, IN - C8.d + C8.tf / 2, C8.tf / 2],
    ];
    plates.forEach(([tc, ht, dv, hv], pi) => {
      // flanges stop at the web's outer face (no shared volume with the web)
      let tcc = tc, htt = ht;
      if (pi > 0) { const a0 = edge, a1 = edge + inn * (C8.bf - C8.tw); tcc = (a0 + a1) / 2; htt = Math.abs(a1 - a0) / 2; }
      const c = add(P(sMid, tcc, yMid), mul(v, dv));
      const axes: [V3, V3, V3] = [u, v, cw];
      const ends: [V3, number][] = [
        [[0, -1, 0], -yOf(k.bot)],                                  // on the floor
        [e, dot(e, P(L, 0, 0))],                                    // at the face it climbs to
        [mul(e, -1), -dot(e, P(-IN / sn, 0, 0))],                   // the toe
        [[0, 1, 0], yOf(k.top)],                                    // level with the floor it reaches
      ];
      w.solid({ c, h: [Ls / 2, hv, htt], axes, cuts: toLocal(c, axes, ends), mat: MAT, src: src(pi === 0 ? 'stringer web, C8 x 11.5' : 'stringer flange, C8 x 11.5'), tag: tg('stringer'), texel: 1 / 8 });
    });
  }
  const webIn0 = W0 + (C8.bf), webIn1 = W1 - (C8.bf);              // the webs' inner faces
  // ---- treads: bar grating between carrier plates, a nosing angle at the front
  const TD = Math.min(9.75 * IN, Math.max(6 * IN, g + IN)), CAR = 0.25 * IN, BAR_T = 3 / 16 * IN, BAR_D = IN, PITCH = 1.1875 * IN, NOS = 1.25 * IN;
  for (let i = 1; i < nR; i++) {
    const sF = i * g, y = k.bot + i * r, sB = Math.min(sF + TD, L - 3.25 * IN);
    box(sF, sB, webIn0, webIn0 + CAR, y - 1.5 * IN, y, 'carrier plate 1/4" x 1 1/2"');
    box(sF, sB, webIn1 - CAR, webIn1, y - 1.5 * IN, y, 'carrier plate 1/4" x 1 1/2"');
    const t0 = webIn0 + CAR, t1 = webIn1 - CAR;
    box(sF, sF + NOS, t0, t1, y - BAR_T, y, 'nosing angle L 1 1/4 x 1 1/4 x 3/16 (top leg)');
    box(sF, sF + BAR_T, t0, t1, y - NOS, y - BAR_T, 'nosing angle L 1 1/4 x 1 1/4 x 3/16 (front leg)');
    for (let sb = sF + NOS + PITCH - BAR_T; sb + BAR_T <= sB + 1e-6; sb += PITCH) box(sb, sb + BAR_T, t0, t1, y - BAR_D, y, 'bar grating, bearing bar 1" x 3/16"');
    for (let t = t0 + 4 * IN; t < t1 - 2 * IN; t += 4 * IN) box(sF + NOS, sB, t - 0.125 * IN, t + 0.125 * IN, y - 0.3125 * IN, y - 0.0625 * IN, 'rod (grating cross rod, 1/4")');
  }
  // ---- clip angles, bolts and anchors (inside each stringer's web)
  const bolt = (p0: V3, A: V3, X: V3, grip: number, part: string) => boltAlong(w, p0, A, X, grip, 0.75, { mat: MAT, src: src(part), tag: tg(part.split(' ')[0]) });
  for (const side of [-1, 1]) {
    const wi = side < 0 ? webIn0 : webIn1, inn = -side, LT = 0.25 * IN, LEG = 3 * IN;
    const tA = Math.min(wi, wi + inn * LEG), tB = Math.max(wi, wi + inn * LEG);
    const tl0 = Math.min(wi, wi + inn * LT), tl1 = Math.max(wi, wi + inn * LT);
    // foot: horizontal leg on the floor, vertical leg against the web, where the web stands 3 1/2" over the floor
    const sf = Math.max(0.5 * IN, (3.5 * IN - IN / cs) / tn), sf1 = sf + 4 * IN;
    box(sf, sf1, tA, tB, k.bot, k.bot + LT, 'clip angle L3 x 3 x 1/4 x 0\'-4" at the foot');
    box(sf, sf1, tl0, tl1, k.bot + LT, k.bot + LEG, 'clip angle L3 x 3 x 1/4 x 0\'-4" at the foot');
    const sm = (sf + sf1) / 2;
    bolt(P(sm, wi + inn * LT, k.bot + 1.75 * IN), mul(cw, -inn), e, LT + C8.tw, 'bolt 3/4" A325, clip angle to the stringer');
    bolt(P(sm, wi + inn * (LEG * 0.6), k.bot + LT), [0, -1, 0], e, LT + 4 * IN, 'anchor 3/4" into the slab');
    // top: one leg against the web, one against the wall's face
    const yc = k.top - 4 * IN;
    box(L - LEG, L - LT, tl0, tl1, yc - 3 * IN, yc + 3 * IN, 'clip angle L3 x 3 x 1/4 x 0\'-6" at the top');
    box(L - LT, L, tA, tB, yc - 3 * IN, yc + 3 * IN, 'clip angle L3 x 3 x 1/4 x 0\'-6" at the top');
    bolt(P(L - 1.5 * IN, wi + inn * LT, yc), mul(cw, -inn), [0, 1, 0], LT + C8.tw, 'bolt 3/4" A325, clip angle to the stringer');
    bolt(P(L - LT, wi + inn * (LEG * 0.6), yc), e, [0, 1, 0], LT + 4 * IN, 'anchor 3/4" into the wall');
  }
  // ---- handrails: posts on the top flanges, top and mid rails
  const RO = 1.9 / 2 * IN, RT = 0.145 * IN, TOPR = 34 * IN, MIDR = 17 * IN;
  const sP = [Math.max(3 * IN, (3.5 * IN - IN / cs) / tn + 2 * IN), L - 3 * IN];
  for (const side of [-1, 1]) {
    const edge = side < 0 ? W0 : W1, inn = -side, tp = edge + inn * (C8.bf / 2);
    const flTop = (s: number) => yTopEdge(s);                     // the top flange's top at run s
    for (const s of sP) {
      // the foot on the flange's slope: keep y >= flTop along the run
      const foot: [V3, number] = [add([0, -1, 0], mul(e, tn)), -yOf(flTop(0)) + tn * dot(e, P(0, 0, 0))];
      pipeAlong(w, P(s, tp, flTop(s) - 0.5), P(s, tp, nose(s) + TOPR), RO, RT, [foot], tg('post'), src('handrail post, 1 1/2" std pipe'));
    }
    for (const hR of [TOPR, MIDR]) pipeAlong(w, P(sP[0], tp, nose(sP[0]) + hR), P(sP[1], tp, nose(sP[1]) + hR), RO, RT, [], tg('rail'), src(`handrail, 1 1/2" std pipe, ${hR === TOPR ? 'top' : 'mid'} rail`));
  }
  solids = w.solids.length - solids;
  return solids;
}
