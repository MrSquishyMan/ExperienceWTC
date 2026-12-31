// A hollow metal door in its pressed steel buck, with its hardware (v2.15.1).
//   The buck: A-A-6 rev 33, details P (a masonry partition), Y (four-sided, gasketed, with a sill) and Z / Z1 (the plenum's insulated double wall): No. 16 sheet, No. 14 in a wall of
//   8" or more and over an opening past 4'-0" (its schedule of gauges); 1 1/4" faces standing 1/2" proud, turned back to the wall; a 2" rebate; a stop 5/8" x 1 3/4"; the bends drawn
//   full size in "Typical jamb"; the head mitred.  The leaves flush hollow metal, 1 3/4", "1 1/2 hr. label", F.P.S.C. (self-closing: a closer) but C-18, F.P. only.
//   The louvre (type C): 1'-0" high, 6" from the sides, 1'-0" over the floor, 2 sq ft at most.
//   The hardware sets (1, 3, 6, 7, 8, 10, 11) are only numbers on the plans.  Its kinds are the towers' own, off two photographs of their stair doors (Stairway A at 77, Stairway C at 106):
//   a mortise lock with a round knob on a rose and the key cylinder 4" above it, five-knuckle butt hinges, a closer on the pull side with its two arms over the head, leaf, buck and
//   hinges in one paint.  Their sizes are the trade's (ANSI: butts 4 1/2" x 4 1/2" x 0.134", lock front 1 1/4" x 8", strike 1 1/4" x 4 7/8"): ASSUMED.
import type { V3 } from '../core/math';
import { World } from '../world/world';
import { Kit, type Frame, type Hole } from '../gen/kit';
import { carried, mover, placeDoor, type Door, type Mover } from '../gen/door';
import { plug } from '../gen/hardware';
import type { P2 } from '../gen/plate';

export interface DoorSet {
  /** the opening: its middle at the buck's foot, on the plane of the buck's face on the side the leaf opens to; along it; into the wall */
  o: V3; along: V3; into: V3;
  w: number; h: number; deep: number; sill: boolean; gasket: boolean; lip: number;
  /** v2.22.7: an access door to a shaft (A-A-6: A-28, 2'-0" square): its buck flush inside, where the shaft's walls begin at its jambs, its lock in the leaf's middle, no knob inside */ access?: boolean;
  leaves: 1 | 2; /** which end the hinges are at (+1: along) */ hinge: number;
  /** v2.21.10 (the user: all restroom doors): 'toilet': A-A-6's note under type C: "all toilet doors to have 2'-0" wide x 1'-6" high 50% free area louver and 3/4" undercut" */ louvre: boolean | 'toilet'; exit: boolean; closer: '' | 'pull' | 'push'; /** v2.15.23: the side its key cylinder is on, the room's outside (without it: the pull side) */ key?: 'pull' | 'push'; /** v2.20.6 (the user: "on doors that have dead-bolt locks, there needs to be another keyhole or thumbturn on the other side of it"): what the lock has on its other face: a room's inside a thumbturn, a second cylinder where both sides are open to many (no sheet tells: A-A-6's hardware sets are numbers only); v2.20.8 (the user): none on the side of an exit device's bar */ back?: 'turn' | 'key'; /** v2.20.8 (the user): it stands locked to the side of its knob: a stair's door on a floor of no re-entry */ keyed?: boolean; /** a wall stands at its hinge jamb: the closer's elbow stays inside the opening */ tight?: boolean; label: string; src: string;
  /** signs on the leaf (v2.15.14; of a pair on the leaf that opens first): what to put there, given the leaf's own world, the middle of its place on that face, its axis and the way in; on the pull or the push side,
   *  its middle `y` over the buck's foot; w: its width, set 2 1/2" from the latch edge (without it: in the leaf's middle) */
  signs?: { side: 'pull' | 'push'; y: number; w?: number; put: (w: World, o: V3, z: V3, into: V3) => void }[];
}
const IN = 1 / 12, i = (v: number) => v * IN;
const GAP = i(3 / 32), MEET = i(1 / 8), BACK = i(1 / 16), PIN = i(0.29), TH = i(1.75), HT = i(0.134), HS = GAP / 2 + i(0.004), HM = HT - GAP / 2;
const PAINT = 'hm_door', CHROME = 'satin_chrome', DARK = 'black_paint', KIND = ' (its kind off the photographs of the towers\' stair doors; size ASSUMED)';
type B6 = [number, number, number, number, number, number];
/** a block less some blocks */
const less = (b: B6, holes: B6[]): B6[] => holes.reduce<B6[]>((R, h) => R.flatMap(q => {
  const lo = [0, 1, 2].map(k => Math.max(q[k], h[k])), hi = [0, 1, 2].map(k => Math.min(q[k + 3], h[k + 3])); if (lo.some((v, k) => hi[k] - v < 1e-6)) return [q];
  const out: B6[] = [], c = [...q] as B6;
  for (const k of [1, 0, 2]) { if (lo[k] - c[k] > 1e-6) { const p = [...c] as B6; p[k + 3] = lo[k]; out.push(p); } if (c[k + 3] - hi[k] > 1e-6) { const p = [...c] as B6; p[k] = hi[k]; out.push(p); } c[k] = lo[k]; c[k + 3] = hi[k]; }
  return out;
}), [b]);
const scale = (v: V3, k: number): V3 => [v[0] * k, v[1] * k, v[2] * k];

export function doorSet(w: World, q: DoorSet): Door[] {
  const W = q.w / 2, T = q.h, g = i(q.deep >= i(9) || q.w > 4 ? 0.0747 : 0.0598), sillTop = q.sill ? i(1.25) : 0, under = q.sill ? i(0.625) : q.louvre === 'toilet' ? i(3 / 4) : i(3 / 8);
  const F: Frame = { o: q.o, z: q.along, y: [0, 1, 0], d: q.into }, K = new Kit(w, F, q.src, 'arch:door:buck'), lipJ = i(1.25), lipH = Math.min(q.lip, lipJ);
  const H = T - under - i(1 / 8), LW = q.leaves === 2 ? W - GAP - MEET / 2 : q.w - 2 * GAP;                       // a leaf
  const nh = H < 5 ? 2 : H < 7.5 ? 3 : 4, hy = Array.from({ length: nh }, (_, k) => i(12.25) + (H - i(12.25) - i(7.25)) * k / (nh - 1)), ky = (q.access ? T / 2 - i(2) : T < 5 ? 2 : i(38)) - under; if (q.access) hy.splice(0, hy.length, i(4.5), H - i(4.5));   // hinges' and knob's heights on the leaf
  const hingeEnds = q.leaves === 2 ? [-1, 1] : [q.hinge], gau = `No. ${q.deep >= i(9) || q.w > 4 ? 14 : 16} pressed steel`;
  // ---------------------------------------------------------------- the buck
  const path = (lip: number): P2[] => [[lip, i(0.5)], [lip, 0], [0, 0], [0, i(2)], [-i(0.625), i(2)], [-i(0.625), i(3.75)], [0, i(3.75)], [0, q.deep], ...(q.access ? [] : [[lip, q.deep], [lip, q.deep - i(0.5)]] as P2[])];
  const what = `its buck, ${gau}: 1 1/4" faces 1/2" proud of the wall, a 2" rebate, a stop 5/8" x 1 3/4" (A-A-6)`;
  for (const k of [-1, 1]) {
    const isHinge = hingeEnds.includes(k), holes: Record<number, Hole[]> = {}, notch: Record<number, [number, number][]> = {};
    if (isHinge) { const y = hy.map(v => [v + under - i(2.25), v + under + i(2.25)] as [number, number]); holes[2] = y.map(([a, b]): Hole => [a, b, 0, i(1.5) + BACK]); notch[2] = y; holes[1] = y.map(([a, b]): Hole => [a, b, lipJ - i(0.2), lipJ]); }
    else { const y = ky + under + i(0.6), d0 = BACK + (TH - i(1.25)) / 2; holes[2] = [[y - i(2.4375), y + i(2.4375), d0, d0 + i(1.25)], [y - i(0.6), y + i(0.6), 0, d0]]; notch[2] = [[y - i(0.6), y + i(0.6)]]; holes[1] = [[y - i(0.6), y + i(0.6), lipJ - i(0.2), lipJ]]; }
    K.sheet([k * W, 0, 0], [k, 0, 0], [0, 0, 1], [0, 1, 0], path(lipJ), g, n => (n >= 3 && n <= 6 ? sillTop : 0), T + lipH, PAINT, what, 'jamb', [[-1, 0, 1, T]], holes, notch);
  }
  K.sheet([0, T, 0], [0, 1, 0], [0, 0, 1], [1, 0, 0], path(lipH), g, -W - lipH, W + lipH, PAINT, `${what}, its head, mitred`, 'head', [[-1, 0, 1, W], [-1, 0, -1, W]]);
  if (q.sill) K.sheet([0, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0], [[0, 0], [0, i(0.5)], [i(2), i(0.5)], [i(2), i(1.25)], [q.deep, i(1.25)], [q.deep, 0]], g, -W, W, PAINT, 'its sill, 1/2" under the leaf and 1 1/4" behind it (A-A-6, detail Y)', 'sill');
  if (q.gasket) {
    const a = BACK + TH, b = i(3.125), s = i(0.625), t = i(0.5), G = 'neoprene gasket on the stop (A-A-6)', y0 = q.sill ? sillTop + t : 0;
    for (const k of [-1, 1]) K.box(k * (W - s), y0, a, k * (W - s - t), T - s - t, b, DARK, G, 'gasket');
    K.box(-W + s, T - s - t, a, W - s, T - s, b, DARK, G, 'gasket'); if (q.sill) K.box(-W + s, sillTop, a, W - s, sillTop + t, b, DARK, G, 'gasket');
  } else {
    const M = 'a rubber mute in its stop (ASSUMED)', at: P2[] = q.leaves === 2 ? [[-i(9), T - i(0.31)], [i(9), T - i(0.31)]] : [i(6), T / 2 - i(4), T - i(9)].map((y): P2 => [-q.hinge * (W - i(0.31)), y]);
    for (const [u, y] of at) K.turn([u, y, 0], 'd', [[BACK + TH, i(0.19)], [BACK + TH + i(0.06), i(0.25)], [i(2), i(0.25)]], DARK, M, 'mute');
  }
  // ---------------------------------------------------------------- each leaf, its hinges, its lock, its closer
  const out: Door[] = [];
  hingeEnds.forEach(h => {
    const zd = scale(q.along, -h), active = q.leaves === 1 || h === 1;                                                   // toward the latch
    const P = K.at(h * W, 0, 0), J = new Kit(w, { o: P, z: zd, y: [0, 1, 0], d: q.into }, q.src, 'arch:door:hw');            // on the hinge jamb: z from the opening's edge toward the latch
    const yaw = Math.atan2(zd[0], zd[2]), o: V3 = scale(q.into, -1), swing = Math.cos(yaw) * o[0] - Math.sin(yaw) * o[2] > 0 ? 1 : -1;
    const pivot = J.at(GAP / 2, under, -PIN), bench = new World('leaf');
    const L = new Kit(bench, { o: [-swing * (PIN + BACK), 0, GAP / 2], z: [0, 0, 1], y: [0, 1, 0], d: [-swing, 0, 0] }, q.src, 'arch:door:leaf');   // z from its hinge edge, y from its foot, d from its face on the pull side
    // the hinges
    const KN = i(0.9), HG = `butt hinge, five knuckles, 4 1/2" x 4 1/2"${KIND}`;
    for (const y of hy) {
      const j0 = y + under - i(2.25), l0 = y - i(2.25), pd = -(PIN + BACK), clear = i(0.281);
      J.box(-HM, j0, -PIN + clear, GAP / 2 - i(0.004), j0 + i(4.5), BACK + i(1.5), PAINT, HG, 'hinge'); L.box(-HS + i(0.008), l0, pd + clear, HM, l0 + i(4.5), i(1.5), PAINT, HG, 'hinge');
      for (let k = 0; k < 5; k++) {
        const [Q, b, z, d] = k % 2 ? [L, l0, -GAP / 2, pd] as const : [J, j0, GAP / 2, -PIN] as const, y0 = b + KN * k + i(0.008), y1 = b + KN * (k + 1) - i(0.008);
        Q.turn([z, 0, d], 'y', [[y0, i(0.255)], [y0 + i(0.025), i(0.28)], [y1 - i(0.025), i(0.28)], [y1, i(0.255)]], PAINT, HG, 'hinge');
      }
      for (const [a, s] of [[j0 + i(4.5), 1], [j0, -1]]) J.turn([GAP / 2, a, -PIN], 'y', [[s * i(-0.008), i(0.2)], [s * i(0.05), i(0.24)], [s * i(0.14), i(0.2)], [s * i(0.19), i(0.1)]], PAINT, `${HG}: its pin's tip`, 'hinge');
      for (const [k, dy] of [0.55, 1.65, 2.85, 3.95].entries()) { const d = i(k % 2 ? 0.95 : 0.5);
        J.screw([GAP / 2 - i(0.004), j0 + i(dy), BACK + d], 'z', 1, i(0.42), PAINT, `${HG}: screw`, 'screw'); L.screw([-HS + i(0.008), l0 + i(dy), d], 'z', -1, i(0.42), PAINT, `${HG}: screw`, 'screw'); }
    }
    // the leaf round what is let into it
    const holes: B6[] = hy.map((y): B6 => [0, y - i(2.25), 0, HM, y + i(2.25), i(1.5)]), dm = TH / 2, FR = i(3 / 32), ly = ky + i(0.6);
    const WC = q.louvre === 'toilet', LV: B6 = [WC ? LW / 2 - 1 : i(6), 1 - under, 0, WC ? LW / 2 + 1 : LW - i(6), (WC ? 2.5 : 2) - under, TH]; if (q.louvre) holes.push(LV);
    if (active) holes.push([LW - FR, ly - i(4), dm - i(0.625), LW, ly + i(4), dm + i(0.625)]);
    else { holes.push([LW - FR, ly - i(2.4375), dm - i(0.625), LW, ly + i(2.4375), dm + i(0.625)], [LW - i(0.44), ly - i(1.5), dm - i(0.4), LW - FR, ly + i(2), dm + i(0.4)]); for (const y of [i(12), H - i(12)]) holes.push([LW - FR, y - i(3.375), dm - i(0.5), LW, y + i(3.375), dm + i(0.5)]); }
    L.collide = true; const body = less([0, 0, 0, LW, H, TH], holes);
    for (const b of body) {
      const s = L.box(...b, PAINT, 'the leaf, flush hollow metal, 1 3/4", 1 1/2 hour label', 'leaf');
      // no line on the face where one block runs on into the next
      const FRS = [0.02, 0.25, 0.5, 0.75, 0.98], inOther = (k: number, v: number) => FRS.some(t => body.some(c => c !== b && [0, 1, 2].every(n => { const p = n === k ? v : b[n] + (b[n + 3] - b[n]) * (n === 2 ? 0.95 : t); return p > c[n] && p < c[n + 3]; })));
      [0, 1, 2].forEach(k => { if (inOther(k, b[k + 3] + 1e-4)) s.seams |= 1 << (2 * k); if (inOther(k, b[k] - 1e-4)) s.seams |= 2 << (2 * k); });
    }
    L.collide = false;
    // its label, on the hinge edge
    const lb = q.access ? H / 2 + i(1.2) : H - i(14.6); /* (of an access door between its two hinges) */ L.box(-i(0.055), lb - i(2.4), i(0.4), 0, lb, i(1.15), 'aluminum', 'its fire label, 1 1/2 hour (A-A-6; its look ASSUMED)', 'label'); for (const k of [0, 1, 2]) L.box(-i(0.1), lb - i(2 - 0.5 * k), i(0.5), -i(0.055), lb - i(1.85 - 0.5 * k), i(1.05), DARK, 'its fire label: the lettering', 'label');
    // the louvre: a liner, a flange on both faces, inverted V blades nobody sees through
    if (q.louvre) {
      const [z0, y0, , z1, y1] = LV, t = i(0.05), fl = i(0.75), LT = WC ? 'its louvre (A-A-6, note 1 of type C: "all toilet doors to have 2\'-0" wide x 1\'-6" high 50% free area louver and 3/4" undercut"; the blades\' make ASSUMED)' : 'its louvre (A-A-6 type C: 1\'-0" high, 6" from the sides, 1\'-0" over the floor; the blades\' make ASSUMED)', nb = WC ? 18 : 12, pitch = (y1 - y0 - i(1.16)) / (nb - 1);
      L.box(z0, y0, 0, z0 + t, y1, TH, PAINT, LT, 'louvre'); L.box(z1 - t, y0, 0, z1, y1, TH, PAINT, LT, 'louvre'); L.box(z0 + t, y0, 0, z1 - t, y0 + t, TH, PAINT, LT, 'louvre'); L.box(z0 + t, y1 - t, 0, z1 - t, y1, TH, PAINT, LT, 'louvre');
      for (const [a, b] of [[-t, 0], [TH, TH + t]]) {
        const A: V3 = [1, 0, 0], B: V3 = [0, 1, 0], D: V3 = [0, 0, 1], q0: V3 = [0, 0, 0];
        L.prism(q0, A, B, D, [[z0, y0], [z1, y0], [z1 + fl, y0 - fl], [z0 - fl, y0 - fl]], a, b, PAINT, LT, 'louvre'); L.prism(q0, A, B, D, [[z0, y1], [z1, y1], [z1 + fl, y1 + fl], [z0 - fl, y1 + fl]], a, b, PAINT, LT, 'louvre');
        L.prism(q0, A, B, D, [[z0, y0], [z0, y1], [z0 - fl, y1 + fl], [z0 - fl, y0 - fl]], a, b, PAINT, LT, 'louvre'); L.prism(q0, A, B, D, [[z1, y0], [z1, y1], [z1 + fl, y1 + fl], [z1 + fl, y0 - fl]], a, b, PAINT, LT, 'louvre');
      }
      for (let n = 0; n < nb; n++) { const y = y1 - t - i(0.02) - n * pitch, dr = i(1.05), e = i(0.12), tv = i(0.06);
        for (const s of [e, TH - e]) L.prism([0, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0], [[dm, y], [s, y - dr + tv], [s, y - dr], [dm, y - tv]], z0 + t, z1 - t, PAINT, LT, 'louvre'); }
      for (const z of [z0 + i(1.5), z1 - i(1.5)]) for (const y of [y0 - fl / 2, y1 + fl / 2]) L.screw([z, y, TH + t], 'd', 1, i(0.32), CHROME, `${LT}: screw`, 'screw');
    }
    // the lock
    const zk = LW - i(2.75), LK = `mortise lock${KIND}`, pull = -1, push = 1;
    const ks = q.key === 'push' ? 1 : -1, kf = ks > 0 ? TH : 0; let lock: Door['lock'], thumb: { wb: World; off: V3 } | null = null;
    const knob = (side: number) => {
      const f = side === pull ? 0 : TH, t = (st: P2[], what: string) => L.turn([zk, ky, f], 'd', st.map(([a, r]): P2 => [side * i(a), i(r)]), CHROME, `${LK}: ${what}`, 'knob');
      t([[0, 1.125], [0.07, 1.125], [0.14, 1.06], [0.19, 0.93], [0.21, 0.6]], 'its rose'); t([[0.21, 0.5], [0.3, 0.42], [0.85, 0.42], [1.0, 0.52]], 'its shank');
      t([[1.0, 0.66], [1.1, 0.82], [1.25, 0.95], [1.45, 1.03], [1.7, 1.06], [1.92, 1.03], [2.06, 0.95], [2.15, 0.82], [2.2, 0.6]], 'its knob');
    };
    if (active) {
      knob(pull); if (!q.exit && !q.access) knob(push);
      const yc = ky + i(4), kb = ks > 0 ? 0 : TH, yb = yc + (q.exit && ks < 0 ? i(1) : 0) /* (clear of the crossbar's case) */, c = (f: number, s: number, a: P2[], what: string, mat = CHROME) => L.turn([zk, f === kf ? yc : yb, f], 'd', a.map(([x, r]): P2 => [s * i(x), i(r)]), mat, `${LK}: ${what}`, 'cylinder');
      const cylinder = (f: number, s: number, n: string) => {   // (its collar turned, the plug a hair proud, the keyway a slot with a ward's step)
        c(f, s, [[0, 0.79], [0.1, 0.79], [0.15, 0.765], [0.19, 0.72], [0.22, 0.66], [0.24, 0.58]], `its ${n}key cylinder's collar`);
        plug(L, zk, f === kf ? yc : yb, f + s * i(0.24), s, 0.29, 0.034, CHROME, `${LK}: its ${n}key cylinder`, 'cylinder', DARK);
      };
      cylinder(kf, ks, ''); if (q.back === 'key') cylinder(kb, -ks, 'second ');
      if (q.back === 'turn') {   // a thumbturn on its rose: a flat oval grip on a short stem, upright while the bolt is back
        const s = -ks, T2 = 'the dead bolt\'s thumbturn'; c(kb, s, [[0, 0.79], [0.07, 0.79], [0.12, 0.75], [0.16, 0.66], [0.18, 0.5]], `${T2}, its rose`); c(kb, s, [[0.18, 0.2], [0.36, 0.17]], `${T2}, its stem`);
        const n = 20, P: P2[] = Array.from({ length: n }, (_, k) => { const a = 2 * Math.PI * k / n; return [i(0.17) * Math.cos(a), i(0.56) * Math.sin(a)]; }); // (v2.20.7: it turns a quarter as the bolt is thrown: a group of its own about its stem)
        const off = L.at(zk, yc, kb), wb = new World('thumbturn'), B = new Kit(wb, { o: [L.f.o[0] - off[0], L.f.o[1] - off[1], L.f.o[2] - off[2]], z: L.f.z, y: L.f.y, d: L.f.d }, q.src, 'arch:door:leaf'); thumb = { wb, off };
        B.prism([zk, yc, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], P, Math.min(kb + s * i(0.36), kb + s * i(0.86)), Math.max(kb + s * i(0.36), kb + s * i(0.86)), CHROME, `${LK}: ${T2}`, 'cylinder');
      }
      lock = { at: L.at(zk, yc, kf + ks * i(0.24)), out: L.dir(0, 0, ks), ...(q.back ? { back: L.at(zk, yb, kb - ks * i(q.back === 'turn' ? 0.5 : 0.24)) } : {}), ...(q.exit ? { bar: true as const } : {}) };
      const e = LW, FT = `${LK}: its front, 1 1/4" x 8"`, a = dm - i(0.625);
      L.box(e - FR, ly - i(4), a, e, ly + i(4), a + i(1.25), CHROME, FT, 'lock');
      L.prism([0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0], [[e, dm - i(0.3)], [e + i(0.48), dm - i(0.3)], [e + i(0.48), dm - i(0.1)], [e, dm + i(0.3)]], ly - i(1.1), ly - i(0.1), CHROME, `${LK}: its latch bolt`, 'lock');
      L.box(e, ly + i(0.75), dm - i(0.25), e + i(0.02), ly + i(1.75), dm + i(0.25), CHROME, `${LK}: its dead bolt, drawn back`, 'lock');
      for (const y of [-2.05, -2.5]) L.turn([e, ly + i(y), dm], 'z', [[0, i(0.14)], [i(0.03), i(0.12)]], DARK, `${LK}: a stop button`, 'lock'); for (const y of [-3.6, 3.6]) L.screw([e, ly + i(y), dm], 'z', 1, i(0.36), CHROME, `${FT}: screw`, 'screw');
    } else {
      for (const [y, s] of [[i(12), -1], [H - i(12), 1]]) { const FB = `flush bolt${s < 0 ? ', foot' : ', head'} (a pair's standing leaf; ASSUMED)`;
        L.box(LW - FR, y - i(3.375), dm - i(0.5), LW, y + i(3.375), dm + i(0.5), CHROME, FB, 'lock'); L.box(LW, y - i(0.6), dm - i(0.2), LW + i(0.03), y + i(0.6), dm + i(0.2), DARK, `${FB}: its lever's slot`, 'lock'); for (const k of [-3, 3]) L.screw([LW, y + i(k), dm], 'z', 1, i(0.3), CHROME, `${FB}: screw`, 'screw'); }
    }
    // the strike: in the buck, or in the standing leaf of a pair
    const strike = (Q: Kit, e: number, s: number, y: number, d: number, lip: boolean) => {   // e: the edge it is flush with; s: which way out of the steel (toward the latch bolt)
      const S = `${LK}: its strike, 1 1/4" x 4 7/8"`, a = d - i(0.625), H3: B6[] = [[-1, y - i(1.2), d - i(0.38), 1, y, d + i(0.38)], [-1, y + i(0.65), d - i(0.32), 1, y + i(1.85), d + i(0.32)]];
      for (const b of less([0, y - i(2.4375), a, FR, y + i(2.4375), a + i(1.25)], H3)) Q.box(e - s * b[0], b[1], b[2], e - s * b[3], b[4], b[5], CHROME, S, 'strike');
      if (lip) { Q.box(e, y - i(0.6), -i(0.06), e - s * FR, y + i(0.6), a, CHROME, `${S}: its lip`, 'strike'); Q.prism([e, 0, 0], [-s, 0, 0], [0, 0, 1], [0, 1, 0], [[0, -i(0.06)], [FR, -i(0.06)], [FR + i(0.16), -i(0.15)], [i(0.12), -i(0.2)]], y - i(0.6), y + i(0.6), CHROME, `${S}: its lip`, 'strike'); }
      Q.box(e - s * i(0.44), y - i(1.5), d - i(0.4), e - s * i(0.42), y + i(2), d + i(0.4), DARK, `${S}: the box behind it`, 'strike');
      for (const k of [-2.1, 2.15]) Q.screw([e, y + i(k), d], 'z', s, i(0.34), CHROME, `${S}: screw`, 'screw');
    };
    if (q.leaves === 1) strike(J, q.w, -1, ly + under, BACK + dm, true); else if (!active) strike(L, LW, 1, ly, dm, false);
    if (q.leaves === 2 && active) {   // the pair's astragal, on the leaf that opens first
      const A = 'its astragal, 2" x 1/8" (a labelled pair\'s; ASSUMED)'; L.box(LW - i(0.7), 0, -i(0.125), LW + i(1.3), H, 0, PAINT, A, 'astragal'); for (let y = i(4); y < H - i(2); y += i(12)) L.screw([LW - i(0.35), y, -i(0.125)], 'd', -1, i(0.34), PAINT, `${A}: screw`, 'screw');
    }
    let bar: { wb: World; off: V3 } | null = null;
    // the exit device: on the side one leaves by (RULES 29)
    if (q.exit) {
      const X = 'its exit device, a crossbar on two levers working the mortise lock (RULES 29; ASSUMED make)', zs = [i(3.1), zk], yl = ky + i(1.7), yb = ky - i(1.1), db = TH + i(3.1), dl = TH + i(0.62);
      // (v2.15.17: the levers and the bar turn about the levers' pins when pushed: a group of its own)
      const off = L.at(0, yl, dl), wb = new World('bar'), B = new Kit(wb, { o: [L.f.o[0] - off[0], L.f.o[1] - off[1], L.f.o[2] - off[2]], z: L.f.z, y: L.f.y, d: L.f.d }, q.src, 'arch:door:leaf'); bar = { wb, off };
      for (const z of zs) {
        L.prism([z, 0, TH], [1, 0, 0], [0, 0, 1], [0, 1, 0], [[-i(1.3), 0], [i(1.3), 0], [i(1.3), i(0.8)], [i(1), i(1.1)], [-i(1), i(1.1)], [-i(1.3), i(0.8)]], ky - i(4), ky + i(4), CHROME, `${X}: its case`, 'exit');
        for (const y of [-3.4, 3.4]) L.screw([z, ky + i(y), TH + i(1.1)], 'd', 1, i(0.34), CHROME, `${X}: screw`, 'screw');
        const v: P2 = [yb - yl, db - dl], l = Math.hypot(...v), u: P2 = [v[0] / l, v[1] / l], n: P2 = [-u[1] * i(0.34), u[0] * i(0.34)], c0 = i(0.118), c1 = i(0.445);   // (the eyes cut where the lever meets them)
        for (const s of [-1, 1]) B.prism([0, 0, 0], [0, 1, 0], [0, 0, 1], [1, 0, 0], [[yl + u[0] * c0 + n[0], dl + u[1] * c0 + n[1]], [yb - u[0] * c1 + n[0], db - u[1] * c1 + n[1]], [yb - u[0] * c1 - n[0], db - u[1] * c1 - n[1]], [yl + u[0] * c0 - n[0], dl + u[1] * c0 - n[1]]], z + s * i(1.45) - i(0.13), z + s * i(1.45) + i(0.13), CHROME, `${X}: its lever`, 'exit');
        for (const s of [-1, 1]) { const e: P2[] = [[s * i(1.32), i(0.36)], [s * i(1.58), i(0.36)]]; B.turn([z, yl, dl], 'z', e, CHROME, `${X}: the lever's eye`, 'exit', [u[0], u[1], c0]); B.turn([z, yb, db], 'z', e.map(([a]): P2 => [a, i(0.56)]), CHROME, `${X}: the lever's eye`, 'exit', [-u[0], -u[1], c1]); }
        B.turn([z, yl, dl], 'z', [[-i(1.64), i(0.24)], [-i(1.58), i(0.3)]], CHROME, `${X}: the lever's pin`, 'exit'); B.turn([z, yl, dl], 'z', [[i(1.58), i(0.3)], [i(1.64), i(0.24)]], CHROME, `${X}: the lever's pin`, 'exit');
      }
      const b0 = i(1.32), b1 = i(1.58), bar1 = (st: P2[]) => B.turn([0, yb, db], 'z', st, CHROME, `${X}: its bar, 1" round`, 'exit'), rb = i(0.5);   // (its lengths between the levers' eyes)
      bar1([[zs[0] - i(2.1), i(0.4)], [zs[0] - i(2), rb], [zs[0] - b1, rb]]); bar1([[zs[0] - b0, rb], [zs[0] + b0, rb]]); bar1([[zs[0] + b1, rb], [zs[1] - b1, rb]]); bar1([[zs[1] - b0, rb], [zs[1] + b0, rb]]); bar1([[zs[1] + b1, rb], [zs[1] + i(2), rb], [zs[1] + i(2.1), i(0.4)]]);
    }
    const at = (open: number) => ({ p: pivot, yaw: yaw + swing * open * Math.PI / 2 }), arms: Mover[] = [];
    // (its throw 21 1/2 deg: the bar 1 1/4" in and 3/4" down, clear of the cases; ASSUMED)
    const exitBar = bar as { wb: World; off: V3 } | null; if (exitBar) { const m = mover(w, exitBar.wb, open => { const a = at(open); return { p: carried(exitBar.off, a.p, a.yaw), yaw: a.yaw }; }); m.press = swing * 21.5 * Math.PI / 180; arms.push(m); }
    const grip = thumb as { wb: World; off: V3 } | null; if (grip) { const m = mover(w, grip.wb, open => { const a = at(open); return { p: carried(grip.off, a.p, a.yaw), yaw: a.yaw }; }); m.key = Math.PI / 2; arms.push(m); }
    // the closer
    if (q.closer) {
      const CL = `its closer (F.P.S.C., A-A-6)${KIND}`, PA = q.closer === 'push', s = PA ? 1 : -1, f = PA ? TH : 0, drop = PA ? i(0.625 + (q.gasket ? 0.5 : 0) + 0.12) : 0;
      const ya = PA ? T - drop - i(0.62) : T + i(0.2), top = PA ? ya - i(0.18) - under : H - i(0.3), z0 = i(2.6), z1 = i(14.85), y0 = top - i(3.9), zs = i(8.5), dp = i(0.12);   // ya: the main arm's underside over the buck's foot
      L.box(z0 - i(0.15), y0 - i(0.1), f, z1 + i(0.15), top + i(0.05), f + s * dp, 'aluminum', `${CL}: its plate`, 'closer');
      const c = i(0.16), oct: P2[] = [[y0, dp], [top, dp], [top, i(2.15) - c], [top - c, i(2.15)], [y0 + c, i(2.15)], [y0, i(2.15) - c]];
      L.prism([0, 0, f], [0, 1, 0], [0, 0, s], [1, 0, 0], oct, z0, z1, 'aluminum', `${CL}: its body`, 'closer');
      for (const [a, m] of [[z0, -1], [z1, 1]]) L.prism([a, 0, f], [0, 1, 0], [0, 0, s], [m, 0, 0], [[y0 + i(0.2), dp], [top - i(0.2), dp], [top - i(0.2), i(1.95)], [y0 + i(0.2), i(1.95)]], 0, i(0.06), 'aluminum', `${CL}: its cap`, 'closer');
      for (const y of [1.2, 2.6]) L.turn([z0 - i(0.06), y0 + i(y), f + s * i(1.1)], 'z', [[-i(0.05), i(0.17)], [0, i(0.2)]], CHROME, `${CL}: a valve`, 'closer');
      const so = PA ? -(BACK + TH + i(1.2)) : -BACK + i(1.2), S0: P2 = [zs + GAP, so], piv: P2 = [GAP / 2, PIN];                 // in plan: (z from the jamb, out of the buck's face)
      L.turn([zs, 0, f + s * i(1.2)], 'y', [[top + i(0.05), i(0.5)], [ya - under, i(0.32)]], CHROME, `${CL}: its spindle`, 'closer');
      const Fx: P2 = PA ? [zs + GAP, -i(6.2)] : [i(13), i(0.75)], L1 = PA ? i(11) : i(q.tight ? 8.1 : 10.4), L2 = PA ? i(11.1) : i(q.tight ? 12.4 : 14.8);
      const plan = (open: number) => {
        const t = open * Math.PI / 2, r: P2 = [S0[0] - piv[0], S0[1] - piv[1]], S: P2 = [piv[0] + r[0] * Math.cos(t) - r[1] * Math.sin(t), piv[1] + r[0] * Math.sin(t) + r[1] * Math.cos(t)];
        const v: P2 = [Fx[0] - S[0], Fx[1] - S[1]], D = Math.hypot(...v), a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h2 = L1 * L1 - a * a; if (h2 < 0) throw new Error(`the closer's arms do not reach (${q.src}, ${open})`);
        const e = Math.sqrt(h2), E: P2 = [S[0] + (v[0] * a - v[1] * e) / D, S[1] + (v[1] * a + v[0] * e) / D]; return { S, E };
      };
      const wd = (p: P2, y: number) => J.at(p[0], y, -p[1]), yawOf = (a: P2, b: P2) => { const A = wd(a, 0), B = wd(b, 0); return Math.atan2(B[0] - A[0], B[2] - A[2]); };
      const arm = (len: number, place: (open: number) => [P2, P2], y: number, make: (k: Kit) => void) => { const wb = new World('arm'); make(new Kit(wb, { o: [0, 0, 0], z: [0, 0, 1], y: [0, 1, 0], d: [1, 0, 0] }, q.src, 'arch:door:arm')); arms.push(mover(w, wb, open => { const [a, b] = place(open); return { p: wd(a, y), yaw: yawOf(a, b) }; })); };
      const bar = (k: Kit, a: number, b: number, ra: number, rb: number, y0: number, y1: number, what: string) => k.prism([0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0], [[a, -ra], [b, -rb], [b, rb], [a, ra]], y0, y1, CHROME, `${CL}: ${what}`, 'arm');
      arm(L1, open => { const p = plan(open); return [p.S, p.E]; }, ya, k => {
        k.turn([0, 0, 0], 'y', [[0, i(0.62)], [i(0.26), i(0.62)], [i(0.3), i(0.56)]], CHROME, `${CL}: its main arm`, 'arm', [0, 1, i(0.24)]); k.turn([0, 0, 0], 'y', [[i(0.3), i(0.22)], [i(0.32), i(0.2)]], CHROME, `${CL}: its spindle's head`, 'arm'); bar(k, i(0.24), L1 - i(0.286), i(0.5), i(0.36), i(0.03), i(0.24), 'its main arm');
        k.turn([L1, 0, 0], 'y', [[0, i(0.46)], [i(0.28), i(0.46)]], CHROME, `${CL}: its main arm`, 'arm', [0, -1, i(0.286)]); k.turn([L1, 0, 0], 'y', [[i(0.28), i(0.18)], [i(0.31), i(0.18)]], CHROME, `${CL}: the elbow's pin`, 'arm'); k.turn([L1, 0, 0], 'y', [[i(0.58), i(0.2)], [i(0.66), i(0.14)]], CHROME, `${CL}: the elbow's pin`, 'arm');
      });
      arm(L2, open => { const p = plan(open); return [Fx, p.E]; }, ya + i(0.31), k => {
        k.turn([0, 0, 0], 'y', [[0, i(0.44)], [i(0.24), i(0.44)], [i(0.27), i(0.4)]], CHROME, `${CL}: its forearm`, 'arm', [0, 1, i(0.32)]); bar(k, i(0.32), L2 * 0.4, i(0.3), i(0.3), i(0.04), i(0.2), 'its forearm'); bar(k, L2 * 0.4, L2 - i(0.227), i(0.4), i(0.4), i(0.02), i(0.26), 'its forearm\'s sleeve');
        k.turn([L2, 0, 0], 'y', [[0, i(0.46)], [i(0.27), i(0.46)]], CHROME, `${CL}: its forearm`, 'arm', [0, -1, i(0.227)]); k.turn([L2 * 0.44, 0, 0], 'y', [[i(0.26), i(0.2)], [i(0.36), i(0.18)]], CHROME, `${CL}: its forearm's clamping screw`, 'arm');
      });
      // the shoe on the buck
      const [zf, of] = Fx, yf = ya + i(0.31);
      if (PA) { J.box(zf - i(1.6), T - i(0.2), -of - i(0.6), zf + i(1.6), T, -of + i(0.6), CHROME, `${CL}: its shoe, under the head`, 'closer'); J.turn([zf, 0, -of], 'y', [[yf + i(0.27), i(0.3)], [T - i(0.2), i(0.36)]], CHROME, `${CL}: its shoe`, 'closer'); for (const k of [-1.15, 1.15]) J.screw([zf + i(k), T - i(0.2), -of], 'y', -1, i(0.34), CHROME, `${CL}: screw`, 'screw'); }
      else { J.box(zf - i(1.7), T + i(0.18), -i(0.2), zf + i(1.7), T + i(1.12), 0, CHROME, `${CL}: its shoe, on the head`, 'closer'); J.box(zf - i(0.35), yf + i(0.27), -of, zf + i(0.35), yf + i(0.52), -i(0.2), CHROME, `${CL}: its shoe`, 'closer'); J.turn([zf, 0, -of], 'y', [[yf + i(0.27), i(0.35)], [yf + i(0.52), i(0.35)]], CHROME, `${CL}: its shoe`, 'closer', [1, 0, 0]); for (const k of [-1.25, 1.25]) J.screw([zf + i(k), T + i(0.65), -i(0.2)], 'd', -1, i(0.34), CHROME, `${CL}: screw`, 'screw'); }
    }
    if (active) for (const g of q.signs ?? []) { const pull = g.side === 'pull'; g.put(bench, L.at(g.w ? LW - i(2.5) - g.w / 2 : LW / 2, g.y - under, pull ? 0 : TH), L.f.z, pull ? L.f.d : L.f.d.map(v => -v) as V3); }
    const leaf = mover(w, bench, at);
    const d: Door = { leaf: leaf.parts[0].s, hinge: pivot, closedYaw: yaw, swing, open: 0, target: 0, label: q.label, locked: '', lock, keyed: !!(q.keyed && lock), closer: !!q.closer, reach: q.w / q.leaves, movers: [leaf, ...arms], parts: leaf.parts.filter(p => p.s.collide) };
    placeDoor(d); w.doors.push(d); out.push(d);
  });
  if (out.length === 2) { out[0].mate = out[1]; out[1].mate = out[0]; }
  return out;
}
