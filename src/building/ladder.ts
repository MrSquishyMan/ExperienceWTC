// An iron ladder up a wall, plain or with goosenecks (v2.6.8: A-A-9's two up to B5's roofs, "iron gooseneck ladder down to El (242'-0")", from the main roof between 504 and
// 505 and from the +8'-6" roof by 1009; A-A-8's two, "iron ladder down to bottom of pit", in the
// condensate pits).  The sheets draw the two side bars, 1'-9 1/2" apart, and the goosenecks' returns to the guard rail's line; the rest is ASSUMED
// after the usual wrought ladder of the time (the user: "a little more traditional" than the photo he sent), painted black (the user):
//   side bars  flat 2 1/2" x 3/8", their middle 7" off the wall's face, from the floor up past the roof and over in a half circle (the gooseneck,
//              3'-6" over the roof) down to the roof on the guard rail's line, 4" in
//   rungs      3/4" round, equal steps of at most 1'-0", the top one level with the roof, welded between the bars
//   fixings    a clip angle L3 x 3 x 1/4 at each foot, on the floor and on the roof; near the top a bent bar 2" x 3/8" from each side bar to the roof
//              beam's casing.  The brackets between wait for the block wall they fix to (the architecture)
//   plain      the side bars end at `top` (the pits': the curb's top), a bent bar to the pit's wall near the top and the bottom
//   v2.9.4     `hold`: a ladder that ends at a slab's edge (A-A-20's in the steam shaft): the bars' backs against the edge, a clip angle outside each bar on to it;
//              `cc`, `off`: its own width and stand-off; `reach`: the feet's highest El where nothing is there to step off on to (the body stops and climbs down)
//   v2.12.4b   `base`: what the feet stand on, where it is not the floor (the pipe shaft's grating: bolted through it)
//   v2.12.4    `on`: what the bent bars hold to (a column's face: welded); `soffit`: the head clipped to the concrete over it
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { polyPlate } from '../gen/plate';
import { boltAlong } from '../gen/bolt';
import { pipeAlong } from './iron_stair';

/** axis: the way the ladder stands off the wall (x or z), out: its sign; face: the roof's edge; at: the ladder's middle along the wall */
/** rise: how far a plain ladder's bars go on over its last rung (else half a rung's spacing: v2.14.3, the user) */
/** inset: the gooseneck's return in from the edge (none: a plain ladder); bracket: the bent bars' elevations */
/** to: where the body steps off at the top, when it is not straight behind the ladder (x, z) */
export interface Ladder { to?: [number, number]; name: string; axis: 'x' | 'z'; out: number; face: number; at: number; bot: number; top: number; inset?: number; bracket: number[]; src: string; cc?: number; off?: number; hold?: number; reach?: number; rise?: number; on?: string; soffit?: boolean; base?: string }
const IN = 1 / 12;
export const LADDER_CC = 21.5 * IN;

/** own: the ladder's tag */
export function buildLadder(w: World, k: Ladder, own: string) {
  const mat = 'black_paint', D = 2.5 * IN, T = 0.375 * IN, OFF = k.off ?? 7 * IN, CC = k.cc ?? LADDER_CC, RISE = 42 * IN, ax = k.axis === 'x';
  const e: V3 = ax ? [k.out, 0, 0] : [0, 0, k.out], c: V3 = ax ? [0, 0, 1] : [1, 0, 0], UP: V3 = [0, 1, 0];
  /** s: off the wall's face (+ out); t: along the wall from the ladder's middle; y: El */
  const P = (s: number, t: number, y: number): V3 => ax ? [k.face + k.out * s, yOf(y), k.at + t] : [k.at + t, yOf(y), k.face + k.out * s];
  const n0 = w.solids.length, src = (p: string) => `${k.src}: ${k.name}; ${p} (ASSUMED make; painted black, the user, v2.6.8)`, tag = (p: string) => `${own}:${p}`;
  const box = (s0: number, s1: number, t0: number, t1: number, y0: number, y1: number, part: string, what: string) => {
    const a = P(s0, t0, y0), b = P(s1, t1, y1);
    w.solid({ c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], h: [Math.abs(a[0] - b[0]) / 2, Math.abs(a[1] - b[1]) / 2, Math.abs(a[2] - b[2]) / 2], mat, src: src(what), tag: tag(part), texel: 1 / 8 });
  };
  const bolt = (p: V3, A: V3, X: V3, grip: number, part: string, what: string) => boltAlong(w, p, A, X, grip, 0.625, { mat, src: src(what), tag: tag(part) });
  const neck = k.inset !== undefined, inset = k.inset ?? 0, R = (OFF + inset) / 2, sc = OFF - R, nr = Math.ceil(k.top - k.bot - 1e-6), yc = neck ? k.top + RISE - R - D / 2 : k.soffit ? k.top : k.top + (k.rise ?? (k.top - k.bot) / nr / 2), N = 48, LT = 0.25 * IN, LG = 3 * IN, LW = D;
  for (const sg of [-1, 1]) {
    const t0 = sg * CC / 2, ta = t0 - T / 2, tb = t0 + T / 2;
    box(OFF - D / 2, OFF + D / 2, ta, tb, k.bot, yc, 'bar', 'side bar 2 1/2" x 3/8"');
    if (neck) box(-inset - D / 2, -inset + D / 2, ta, tb, k.top, yc, 'bar', 'the gooseneck\'s return, 2 1/2" x 3/8"');
    if (neck) for (let i = 0; i < N; i++) {                                   // the half circle, bent on its edge
      const a = Math.PI * i / N, b = Math.PI * (i + 1) / N, q = (r: number, u: number): [number, number] => [r * Math.cos(u), r * Math.sin(u)];
      polyPlate(w, P(sc, t0, yc), e, UP, [q(R - D / 2, a), q(R + D / 2, a), q(R + D / 2, b), q(R - D / 2, b)], T, { mat, src: src('the gooseneck, the side bar bent over to the roof'), tag: tag('bar'), texel: 1 / 8 });
    }
    // the feet: a clip angle outside each bar, one bolt through the bar, one anchor down
    const tf = t0 + sg * T / 2, o = (v: number) => tf + sg * v;
    for (const [s, y, where] of [[OFF, k.bot, 'floor'], [-inset, k.top, 'roof']] as [number, number, string][]) {
      if (where === 'roof' && !neck) continue;
      const what = where === 'floor' ? k.base ?? where : where;
      box(s - LW / 2, s + LW / 2, o(0), o(LT), y + LT, y + LG, 'clip', `clip angle L3 x 3 x 1/4 x 0'-2 1/2" on the ${what}`);
      box(s - LW / 2, s + LW / 2, o(0), o(LG), y, y + LT, 'clip', `clip angle L3 x 3 x 1/4 x 0'-2 1/2" on the ${what}`);
      bolt(P(s, o(LT), y + 1.85 * IN), [c[0] * -sg, 0, c[2] * -sg], UP, LT + T, 'bolt', 'bolt 5/8", the clip angle to the side bar');
      bolt(P(s, o(1.85 * IN), y + LT), [0, -1, 0], e, what === where ? LT + 2 * IN : LT + 1.25 * IN, 'anchor', what === where ? `anchor 5/8" into the ${where}` : `bolt 5/8" through the ${what}`);
    }
    if (k.hold !== undefined) {                                                 // the clip angle on to the slab's edge at the bars' backs
      const sb = OFF - D / 2, ho = 'clip angle L3 x 2 1/2 x 1/4 x 0\'-2 1/2" at the slab\'s edge', y0 = k.hold - LW / 2, y1 = k.hold + LW / 2;
      box(sb, sb + D, o(0), o(LT), y0, y1, 'clip', ho); box(sb, sb + LT, o(LT), o(LG), y0, y1, 'clip', ho);
      bolt(P(sb + 1.5 * IN, o(LT), k.hold), [c[0] * -sg, 0, c[2] * -sg], UP, LT + T, 'bolt', 'bolt 5/8", the clip angle to the side bar');
      bolt(P(sb + LT, o(1.85 * IN), k.hold), [-e[0], 0, -e[2]], UP, LT + 2 * IN, 'anchor', 'anchor 5/8" into the slab\'s edge');
    }
    // the bent bars back to the roof beam's casing or the pit's wall
    const BT = 0.375 * IN, on = k.on ?? (neck ? 'casing' : 'wall'), weld = k.on === 'column';
    for (const yb of k.bracket) {
    box(0, OFF + D / 2, o(0), o(BT), yb - IN, yb + IN, 'bracket', `bent bar 2" x 3/8" from the side bar to the ${on}`);
    box(0, BT, o(BT), o(3.25 * IN), yb - IN, yb + IN, 'bracket', `bent bar 2" x 3/8", its leg ${weld ? 'welded to' : 'on'} the ${on}`);
    bolt(P(OFF, o(BT), yb), [c[0] * -sg, 0, c[2] * -sg], UP, BT + T, 'bolt', 'bolt 5/8", the bent bar to the side bar');
    if (!weld) bolt(P(BT, o(2.2 * IN), yb), [-e[0], 0, -e[2]], UP, BT + 1.25 * IN, 'anchor', `anchor 5/8" into the ${on}`);
    }
    if (k.soffit) {                                                             // (v2.12.4, Stair 3's at Floor 7: its head up to the casing over it, the feet's clip angles upside down)
      const where = 'clip angle L3 x 3 x 1/4 x 0\'-2 1/2" on the casing\'s underside', y = k.top;
      box(OFF - LW / 2, OFF + LW / 2, o(0), o(LT), y - LG, y - LT, 'clip', where); box(OFF - LW / 2, OFF + LW / 2, o(0), o(LG), y - LT, y, 'clip', where);
      bolt(P(OFF, o(LT), y - 1.85 * IN), [c[0] * -sg, 0, c[2] * -sg], UP, LT + T, 'bolt', 'bolt 5/8", the clip angle to the side bar');
      bolt(P(OFF, o(1.85 * IN), y - LT), UP, e, LT + 2 * IN, 'anchor', 'anchor 5/8" into the casing');
    }
  }
  const n = nr, r = (k.top - k.bot) / n, rr = 0.375 * IN, L = CC - T;
  for (let i = 1; i <= n - (k.soffit ? 1 : 0); i++)
    pipeAlong(w, P(OFF, -L / 2, k.bot + i * r), P(OFF, L / 2, k.bot + i * r), rr, rr, [], tag('rung'), src(`rung 3/4" round, ${(r * 12).toFixed(2)}" apart`), 24, mat);
  // for the body (v2.6.9, the user: E or a click takes hold, W up, S down, off at either end): in front of the bars; off at the foot 2'-4" from the wall, at
  // the top behind the goosenecks (the pits': behind the curb, through the rail's opening)
  // (v2.9.4: nothing to step off on to at the top: the head is the hang itself, and the body stops there)
  const hang = P(OFF + 1.15, 0, k.bot), foot = P(2.35, 0, k.bot), head: V3 = k.to ? [k.to[0], hang[1], k.to[1]] : k.reach !== undefined ? hang : P(neck ? -(inset + 1.5) : -1.65, 0, k.top);
  w.ladders.push({ name: k.name, x: hang[0], z: hang[2], nx: -e[0], nz: -e[2], bot: yOf(k.bot), top: yOf(k.reach ?? k.top), foot: [foot[0], foot[2]], head: [head[0], head[2]], rung: r, by: w.solids[w.solids.length - 1] });
  return w.solids.length - n0;
}
