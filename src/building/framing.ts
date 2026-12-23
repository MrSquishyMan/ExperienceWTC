// Tower A's floor framing, level by level (v2.2): the beams of each framing plan at their true sections, their ends carried to the
// column face or girder web they frame into (coped where they meet a girder's flanges), the pipe posts under them, and (B5) the
// 10C15.3 channels outside walls 300 / 200.  Data: data/tower_a/<level>_framing.json from tools/plans/<level>_framing.py; readings:
// docs/readings/<level>_framing.md.  The connection hardware (Book 6 details, standard framed connections) comes per level after the
// members (v2.2.2 for B5).
import type { V3 } from '../core/math';
import { IN, yOf } from '../core/units';
import { type World, solidAABB } from '../world/world';
import { solidDepth } from '../world/overlap';
import { wideFlange, pipe, frameAlong, SHAPES, type BeamEnd } from '../gen/steel';
import { polyPlate } from '../gen/plate';
import b5 from '../../data/tower_a/b5_framing.json';
import b4 from '../../data/tower_a/b4_framing.json';
import b3 from '../../data/tower_a/b3_framing.json';
import b2 from '../../data/tower_a/b2_framing.json';
import b1 from '../../data/tower_a/b1_framing.json';
import f1 from '../../data/tower_a/f1_framing.json';
import f1i from '../../data/tower_a/f1i_framing.json';
import f2 from '../../data/tower_a/f2_framing.json';
import f3 from '../../data/tower_a/f3_framing.json';
import f4 from '../../data/tower_a/f4_framing.json';
import f5 from '../../data/tower_a/f5_framing.json';
import f6 from '../../data/tower_a/f6_framing.json';
import f7 from '../../data/tower_a/f7_framing.json';
import f8 from '../../data/tower_a/f8_framing.json';
import { buildSkew, type Skew } from './skew';

const MAT = 'steel_primer';
interface End { to: string; id?: string | number; tf?: number; bf?: number; cope_top?: number; cope_bot?: number; web?: number; cut?: { len: number; side: number; ax: number; keep: number } }
interface Member { no: number | null; shape: string; a: [number, number]; b: [number, number]; top: number; src: string;
  sched: { shape: string; type: number; fy: number; left: string; right: string; remark: string } | null; ends: Record<string, End>;
  /** Book 5 type 700 (5-AB2-24): PL 1 on the top flange, w / t (ft), its top (El), held back from each end where it butts a girder's plate */
  pl?: { w: number; t: number; top: number; src: string; back_a?: number; back_b?: number; parts?: [number, number, number, number][] } | null;
  /** B3: a type 200 box (two PL2 sides, PL1 top and bottom between them), a channel (`back`: the side, +1 / -1 along the lateral axis, its
   *  web's back faces), a type 400 cover plate under the bottom flange, type 467 web holes */
  kind?: 'box' | 'chan'; back?: number;
  box?: { recess_top: number; recess_bot: number; pl1: [number, number]; pl2: [number, number]; src: string; inset?: number; bplate?: { at: number; w: number; t: number; len: number; src: string } };
  cover?: { w: number; t: number; len: number; src: string }; stiff?: { at: number; t: number; clip?: number; src: string }; holes?: { t: number; y: number; r: number; s?: number }[]; holes_src?: string;
  /** v2.12.1: a flange cut on one side, the lower part cut out, away from the ends (steel.ts; `side` along the lateral axis) */
  fcuts?: { t0: number; t1: number; side: number; keep: number; part?: 'tf' | 'bf' }[]; wcuts?: { t0: number; t1: number; y: number }[] }
interface Post { x: number; z: number; pipe: number; base: string; cap: { t: number; w: number; src: string }; top: number; carries: number[]; src: string }
interface Level { level: string; shapes: Record<string, { d: number; bf: number; tf: number; tw: number }>; members: Member[]; posts: Post[];
  channel?: { shape: string; top: number; d: number; bf: number; tf: number; tw: number; gap: number; src: string };
  channel_runs?: { wall: number | string; a: [number, number]; b: [number, number] }[];
  channel_angles?: { col: string; wall: number; x: number; z: number; width: number; kind: string; by?: string }[]; notes: string[];
  conn_parts?: { lo: [number, number, number]; hi: [number, number, number]; g: string; src: string; tag: string; poly?: [number, number][];
    /** v2.8.2: a plate standing up, `poly` its outline as [world x or z, El], thick across the world axis `up` (0 x, 2 z) between lo and hi */
    up?: 0 | 2 }[];
  studs?: Stud[];
  /** v2.9.2: Book 5's studs beam by beam: the flange's El, the shank's diameter and the height (inches), the points (x, z) */
  stud_rows?: { top: number; d: number; h: number; pts: [number, number][]; src: string }[];
  bolts?: Bolt[];
  /** v2.10.1: what runs at an angle or is built of plates (skew.ts) */
  skew?: Skew;
  hangers?: { x: number; z: number; e0: number; e1: number; od: number; wall: number; carries: number; g: string; src: string; plate: { t: number; along: number; across: number; run: string } }[];
  /** v2.12.1: posts and hangers of pipe standing by themselves (Floor 8's): feet and heads are the connections' */
  pipes?: { x: number; z: number; e0: number; e1: number; od: number; wall: number; tag: string; src: string }[];
  angles?: { x: number; side: number; flat: [number, number]; down: [number, number]; top: number; leg: [number, number]; t: number; src: string }[] }
/** a bolt: its axis (0 x, 1 El, 2 z), the two other coordinates (x, El, z order), the head's / nut's bearing faces along it, d inches */
interface Bolt { ax: number; p: [number, number]; c0: number; c1: number; d: number; flat: string; g: string; src: string; /** v2.8.5: turned about the vertical at this point of its axis (a skewed web) */ rot?: [number, number] }
/** a headed stud welded to the steel: the shank from c0 (the weld) to the head, the head at c1 (bolt-style axis and position) */
export interface Stud { ax: number; p: [number, number]; c0: number; c1: number; d: number; head: [number, number]; src: string }

/** pipe sizes (1966 Manual, standard weight): nominal -> [outside diameter, wall] inches */
const PIPE: Record<string, [number, number]> = { '3': [3.5, 0.216], '3.5': [4.0, 0.226], '6xs': [6.625, 0.432] };
/** a post's base plate top (El): the plate on the floor, El 242, its 2" of grout under it in the floor (v2.10.8, the user): 550A PL 10 x 1 x 0'-10", 20-A-73 PL 10 x 1/2, 20-A-2 PL 10 x 3/4 */
export const POST_BASE_TOP: Record<string, number> = { '550A': 242 + 1 * IN, '20-A-73': 242 + 0.5 * IN, '20-A-2': 242 + 0.75 * IN };
/** heavy hex structural bolts (A325, 1966 Manual): d -> across flats, head height, nut height (inches) */
const HEX: Record<string, [number, number, number]> = { '0.625': [1.0625, 25 / 64, 39 / 64], '0.75': [1.25, 15 / 32, 47 / 64], '0.875': [1.4375, 35 / 64, 55 / 64], '1': [1.625, 39 / 64, 63 / 64], '1.125': [1.8125, 11 / 16, 1 + 7 / 64] };
const UNIT: Record<string, V3> = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
/** a bolt: the hex head on c0's face, the heavy hex nut on c1's, the shank's end 1/4" past the nut (the shank in the grip not built) */
function bolt(w: World, b: Bolt, mat: string, tag: string) {
  const [af, hh, nh] = HEX[String(b.d)].map(v => v * IN), dir = Math.sign(b.c1 - b.c0);
  const [rc, rt] = b.rot ?? [0, 0], cs = Math.cos(rt), sn = Math.sin(rt);
  const A: V3 = b.rot ? (b.ax === 0 ? [cs, 0, -sn] : [-sn, 0, cs]) : b.ax === 0 ? [1, 0, 0] : b.ax === 1 ? [0, 1, 0] : [0, 0, 1], X = UNIT[b.flat];
  const V: V3 = [A[1] * X[2] - A[2] * X[1], A[2] * X[0] - A[0] * X[2], A[0] * X[1] - A[1] * X[0]];
  const P = (c: number): V3 => b.rot ? (b.ax === 0 ? [rc + A[0] * (c - rc), yOf(b.p[0]), b.p[1] + A[2] * (c - rc)] : [b.p[0] + A[0] * (c - rc), yOf(b.p[1]), rc + A[2] * (c - rc)])
    : b.ax === 0 ? [c, yOf(b.p[0]), b.p[1]] : b.ax === 1 ? [b.p[0], yOf(c), b.p[1]] : [b.p[0], yOf(b.p[1]), c];
  const ngon = (r: number, n: number, a0: number): [number, number][] => Array.from({ length: n }, (_, k) => [r * Math.cos(a0 + 2 * Math.PI * k / n), r * Math.sin(a0 + 2 * Math.PI * k / n)]);
  const hex = ngon(af / Math.sqrt(3), 6, -Math.PI / 6), oct = ngon(b.d / 2 * IN / Math.cos(Math.PI / 8), 8, Math.PI / 8);
  const seg = (c0: number, c1: number, poly: [number, number][], part: string) =>
    polyPlate(w, P((c0 + c1) / 2), X, V, poly, Math.abs(c1 - c0), { mat, src: b.src, tag: `${tag}:${part}`, texel: 1 / 16 });
  const dd = b.d === 0.75 ? '3/4' : b.d === 0.875 ? '7/8' : b.d === 1 ? '1' : '1 1/8';
  void dd;
  seg(b.c0 - dir * hh, b.c0, hex, 'head');
  seg(b.c1, b.c1 + dir * nh, hex, 'nut');
  seg(b.c1 + dir * nh, b.c1 + dir * (nh + 0.25 * IN), oct, 'end');
}

/** a headed stud: an octagonal shank d across, its head (diameter, thickness) at c1 (octagons: the plates take four slanted edges) */
export function stud(w: World, s: Stud, mat: string, tag: string) {
  const A: V3 = s.ax === 0 ? [1, 0, 0] : s.ax === 1 ? [0, 1, 0] : [0, 0, 1], X = UNIT[s.ax === 1 ? 'x' : 'y'];
  const V: V3 = [A[1] * X[2] - A[2] * X[1], A[2] * X[0] - A[0] * X[2], A[0] * X[1] - A[1] * X[0]];
  const P = (c: number): V3 => s.ax === 0 ? [c, yOf(s.p[0]), s.p[1]] : s.ax === 1 ? [s.p[0], yOf(c), s.p[1]] : [s.p[0], yOf(s.p[1]), c];
  const ngon = (r: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [r * Math.cos(Math.PI / n + 2 * Math.PI * k / n), r * Math.sin(Math.PI / n + 2 * Math.PI * k / n)]);
  const dir = Math.sign(s.c1 - s.c0), ht = s.head[1] * IN, hc = s.c1 - dir * ht;
  polyPlate(w, P((s.c0 + hc) / 2), X, V, ngon(s.d / 2 * IN / Math.cos(Math.PI / 8), 8), Math.abs(hc - s.c0), { mat, src: s.src, tag: `${tag}:shank`, texel: 1 / 16 });
  polyPlate(w, P((hc + s.c1) / 2), X, V, ngon(s.head[0] / 2 * IN / Math.cos(Math.PI / 8), 8), ht, { mat, src: s.src, tag: `${tag}:head`, texel: 1 / 16 });
}

const box = (w: World, x0: number, e0: number, z0: number, x1: number, e1: number, z1: number, mat: string, src: string, tag: string) =>
  w.solid({ c: [(x0 + x1) / 2, (yOf(e0) + yOf(e1)) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat, src, tag });

type SolidT = World['solids'][number];
/** a probe box (not built) for testing what it would meet */
const probe = (c: V3, h: V3, basis: [V3, V3, V3] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) => ({ c, h, basis, cuts: [] } as unknown as SolidT);
const hitsAny = (p: SolidT, near: SolidT[]) => near.some(s => solidDepth(p, s) > 1e-4);

export function buildFraming(w: World, which: 'B5' | 'B4' | 'B3' | 'B2' | 'B1' | 'F1' | 'F1I' | 'F2' | 'F3' | 'F4' | 'F5' | 'F6' | 'F7' | 'F8' = 'B5'): { notes: string[] } {
  // the exterior wall's plates (braces, struts: built before the framing) that a beam end or an angle on a column's face may meet;
  // where one stands on the face, the beam stops on it and the angle stands on it (their thickness, 1 1/2"), not in it
  const wallPlates = w.solids.filter(s => /^(brace|strut|spandrel|truss|corner)/.test(s.tag));
  const nearOf = (lo: V3, hi: V3) => wallPlates.filter(s => { const b = solidAABB(s); return b.min[0] < hi[0] && b.max[0] > lo[0] && b.min[1] < hi[1] && b.max[1] > lo[1] && b.min[2] < hi[2] && b.max[2] > lo[2]; });
  let stopped = 0, stood = 0;
  const L = { B5: b5, B4: b4, B3: b3, B2: b2, B1: b1, F1: f1, F1I: f1i, F2: f2, F3: f3, F4: f4, F5: f5, F6: f6, F7: f7, F8: f8 }[which] as unknown as Level;
  const lv = L.level.toLowerCase(), notes = [...L.notes];
  // ---------------------------------------------------------------- beams
  const pull: Record<string, V3> = {};
  for (const [mi, m] of L.members.entries()) {
    const s = L.shapes[m.shape];
    const sz = { d: s.d * IN, bf: s.bf * IN, tf: s.tf * IN, tw: s.tw * IN };
    const y = yOf(m.top);
    const a: V3 = [m.a[0], y, m.a[1]], b: V3 = [m.b[0], y, m.b[1]];
    const Bz = frameAlong([b[0] - a[0], 0, b[2] - a[2]])[2];
    const endOf = (e?: End): BeamEnd => e ? { tf: e.tf ?? 0, bf: e.bf ?? 0, web: e.web, copeTop: e.cope_top, copeBot: e.cope_bot,
      cut: e.cut ? { len: e.cut.len, keep: e.cut.keep, side: Math.sign((e.cut.ax === 0 ? Bz[0] : Bz[2]) * e.cut.side) } : undefined } : {};
    // an end on a perimeter column where a brace / strut plate crosses the face: pulled back off the plate (1/16" steps, at most 3")
    for (const [p, q] of [[a, b], [b, a]] as [V3, V3][]) {
      if (!m.ends[p === a ? 'a' : 'b'] || m.ends[p === a ? 'a' : 'b'].to !== 'col' || Math.max(Math.abs(p[0]), Math.abs(p[2])) < 100) continue;
      const L0 = Math.hypot(q[0] - p[0], q[2] - p[2]), u: V3 = [(q[0] - p[0]) / L0, 0, (q[2] - p[2]) / L0], cr: V3 = [-u[2], 0, u[0]];
      const near = nearOf([Math.min(p[0], p[0] + u[0] * 0.5) - 1, y - sz.d - 0.1, Math.min(p[2], p[2] + u[2] * 0.5) - 1], [Math.max(p[0], p[0] + u[0] * 0.5) + 1, y + 0.1, Math.max(p[2], p[2] + u[2] * 0.5) + 1]);
      if (!near.length) continue;
      for (let k = 0; k <= 48; k++) {
        const pc: V3 = [p[0] + u[0] * (k / 16 * IN + 0.25 * IN), y - sz.d / 2, p[2] + u[2] * (k / 16 * IN + 0.25 * IN)];
        if (!hitsAny(probe(pc, [0.25 * IN, sz.d / 2 - 1e-3, sz.bf / 2 - 1e-3], [u, [0, 1, 0], cr]), near)) {
          if (k) { p[0] += u[0] * k / 16 * IN; p[2] += u[2] * k / 16 * IN; stopped++; pull[`m${mi}${p === a ? 'a' : 'b'}`] = [u[0] * k / 16 * IN, 0, u[2] * k / 16 * IN]; }
          break;
        }
      }
    }
    const sch = m.sched ? `Book 5: ${m.no} type ${m.sched.type}, Fy ${m.sched.fy}, ${m.sched.shape}, supports ${m.sched.left} / ${m.sched.right}${m.sched.remark ? '; ' + m.sched.remark : ''}` : 'no Book 5 row (number illegible: ASKED)';
    // the welded built-ups (Book 5 type 300, 5-AB2-6: 3911 16 x 6, 3983 18 x 4) from the level's table, no fillets; the rolled shapes from the Manual's
    const T = `str:${lv}:beam:${m.no ?? 'x'}`, SRC = `${m.src}; ${sch}; top of steel El ${m.top.toFixed(3)}`;
    // the members along x or z: their lateral axis and extent along their own
    const ax = Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]) ? 0 : 2, lat = ax ? a[0] : a[2], t0 = Math.min(ax ? a[2] : a[0], ax ? b[2] : b[0]), t1 = Math.max(ax ? a[2] : a[0], ax ? b[2] : b[0]);
    const slab = (l0: number, l1: number, e0: number, e1: number, src: string, tag: string, u0 = t0, u1 = t1) =>
      ax ? box(w, l0, e0, u0, l1, e1, u1, MAT, src, tag) : box(w, u0, e0, l0, u1, e1, l1, MAT, src, tag);
    if (m.kind === 'box' && m.box) {
      // type 200 (5-AB2-2): the PL2 sides full depth, PL1 top and bottom between them, the top one 1/2" down, the bottom one 1 1/4" up
      const X = m.box, hw = sz.bf / 2, t2 = X.pl2[1], t1p = X.pl1[1], bot = m.top - sz.d, src = `${SRC}; ${X.src}`;
      if (X.inset !== undefined) {
        // type 252 (5-AB2-4, v2.11.1): PL1 the full width top and bottom, the PL2 webs between them, their outer faces `inset` in; along a column its inner web and the flanges' inner strip cut away
        const lowA = (ax ? a[2] : a[0]) <= (ax ? b[2] : b[0]), cLo = (lowA ? m.ends.a : m.ends.b)?.cut, cHi = (lowA ? m.ends.b : m.ends.a)?.cut;
        const runs: [number, number, End['cut'] | undefined][] = [[t0 + (cLo?.len ?? 0), t1 - (cHi?.len ?? 0), undefined]];
        if (cLo) runs.unshift([t0, t0 + cLo.len, cLo]); if (cHi) runs.push([t1 - cHi.len, t1, cHi]);
        for (const [u0, u1, c] of runs) {
          const s = c ? Math.sign(c.side) : 0, l0 = s < 0 ? lat - c!.keep : lat - hw, l1 = s > 0 ? lat + c!.keep : lat + hw;
          slab(l0, l1, m.top - t1p, m.top, src, `${T}:pl1`, u0, u1); slab(l0, l1, bot, bot + t1p, src, `${T}:pl1`, u0, u1);
          for (const q of [-1, 1]) if (q !== s) { const o = lat + q * (hw - X.inset), i = o - q * t2; slab(Math.min(o, i), Math.max(o, i), bot + t1p, m.top - t1p, src, `${T}:pl2`, u0, u1); }
        }
      } else {
        slab(lat - hw, lat - hw + t2, bot, m.top, src, `${T}:pl2`); slab(lat + hw - t2, lat + hw, bot, m.top, src, `${T}:pl2`);
        slab(lat - hw + t2, lat + hw - t2, m.top - X.recess_top - t1p, m.top - X.recess_top, src, `${T}:pl1`);
        slab(lat - hw + t2, lat + hw - t2, bot + X.recess_bot, bot + X.recess_bot + t1p, src, `${T}:pl1`);
      }
      if (X.bplate) slab(lat - X.bplate.w / 2, lat + X.bplate.w / 2, m.top, m.top + X.bplate.t, `${SRC}; ${X.bplate.src}`, `${T}:bplate`, X.bplate.at - X.bplate.len / 2, X.bplate.at + X.bplate.len / 2);
    } else if (m.kind === 'chan') {
      // a channel: the web's back on the string's line side `back`, the flanges from it to the toes (no fillets)
      const sg = m.back ?? 1, wb = lat + sg * sz.bf / 2, wi = wb - sg * sz.tw, toe = wb - sg * sz.bf, bot = m.top - sz.d;
      // each end's flanges held back where they would meet a girder's flanges, the web coped clear of them (as wideFlange, v2.5.4)
      const lowA = (ax ? a[2] : a[0]) <= (ax ? b[2] : b[0]), eLo = (lowA ? m.ends.a : m.ends.b) ?? {}, eHi = (lowA ? m.ends.b : m.ends.a) ?? {};
      const W0 = Math.min(wb, wi), W1 = Math.max(wb, wi), F0 = Math.min(wi, toe), F1 = Math.max(wi, toe);
      slab(F0, F1, m.top - sz.tf, m.top, SRC, `${T}:tf`, t0 + (eLo.tf ?? 0), t1 - (eHi.tf ?? 0));
      slab(F0, F1, bot, bot + sz.tf, SRC, `${T}:bf`, t0 + (eLo.bf ?? 0), t1 - (eHi.bf ?? 0));
      const wLo = Math.max(eLo.tf ?? 0, eLo.bf ?? 0), wHi = Math.max(eHi.tf ?? 0, eHi.bf ?? 0);
      slab(W0, W1, bot, m.top, SRC, `${T}:web`, t0 + wLo, t1 - wHi);
      for (const [e, dir] of [[eLo, 1], [eHi, -1]] as [End, number][]) {
        // in two stretches where the two flanges stop at different places (v2.9.1)
        const cs = [0, ...new Set([e.tf ?? 0, e.bf ?? 0].filter(v => v > 1e-5))].sort((p, q) => p - q);
        for (let i = 0; i + 1 < cs.length; i++) {
          const yt = (e.tf ?? 0) > cs[i] + 1e-6 ? m.top - Math.max(sz.tf, e.cope_top ?? 0) : m.top, yb = (e.bf ?? 0) > cs[i] + 1e-6 ? bot + Math.max(sz.tf, e.cope_bot ?? 0) : bot;
          if (yt - yb > 1e-3) slab(W0, W1, yb, yt, SRC, `${T}:web`, dir > 0 ? t0 + cs[i] : t1 - cs[i + 1], dir > 0 ? t0 + cs[i + 1] : t1 - cs[i]);
        }
      }
    } else {
      // the rolled shapes from the Manual's table (with their fillets); the welded built-ups (type 300) from the level's table, no fillets
      const L0 = Math.hypot(b[0] - a[0], b[2] - a[2]);
      wideFlange(w, a, b, m.shape.startsWith('BU') || !(m.shape in SHAPES) ? sz : m.shape, { mat: MAT, src: SRC + (m.holes_src ? `; ${m.holes_src}` : ''), tag: T, ea: endOf(m.ends.a), eb: endOf(m.ends.b),
        holes: m.holes?.map(h => ({ t: h.t, y: h.y, r: h.r, s: h.s })).filter(h => h.t > h.r && h.t < L0 - h.r),
        fcuts: m.fcuts?.map(c => ({ ...c, side: Math.sign((ax ? Bz[0] : Bz[2]) * c.side) })), wcuts: m.wcuts });
    }
    if (m.stiff) {
      // web stiffeners both sides over a post (20-A-2): between the flanges, out to the flanges' edges
      const S2 = m.stiff, h = S2.t / 2;
      const c = sz.tw / 2 + (S2.clip ?? 0);
      for (const sg of [-1, 1]) slab(sg > 0 ? lat + c : lat - sz.bf / 2, sg > 0 ? lat + sz.bf / 2 : lat - c, m.top - sz.d + sz.tf, m.top - sz.tf, `${SRC}; ${S2.src}`, `${T}:stiff`, S2.at - h, S2.at + h);
    }
    if (m.cover) {
      // type 400 (5-AB2-10): the cover plate under the bottom flange, centred on the beam's length (no dimension A)
      const mid = (t0 + t1) / 2, bot = m.top - sz.d;
      slab(lat - m.cover.w / 2, lat + m.cover.w / 2, bot - m.cover.t, bot, `${SRC}; ${m.cover.src}`, `${T}:cover`, mid - m.cover.len / 2, mid + m.cover.len / 2);
    }
    if (m.pl) {
      // PL 1 on the top flange (type 700), the length of the beam less where it butts a girder's plate; the beams run along x or z
      const P = m.pl, ax = Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]) ? 0 : 2, sg = Math.sign((ax ? b[2] - a[2] : b[0] - a[0]));
      const t0 = (ax ? a[2] : a[0]) + sg * (P.back_a ?? 0), t1 = (ax ? b[2] : b[0]) - sg * (P.back_b ?? 0), lat = ax ? a[0] : a[2];
      const [lo, hi] = [Math.min(t0, t1), Math.max(t0, t1)];
      // the notched pieces (cut round a column the plate passes), clipped to the beam's ends as pulled off a brace's plate above
      if (P.parts) for (const q of P.parts) {
        const r = [...q]; const i0 = ax ? 1 : 0, i1 = ax ? 3 : 2;
        r[i0] = Math.max(r[i0], lo); r[i1] = Math.min(r[i1], hi);
        if (r[i1] - r[i0] > 1e-4) box(w, r[0], P.top - P.t, r[1], r[2], P.top, r[3], MAT, `${m.src}; ${P.src}`, `str:${lv}:beam:${m.no ?? 'x'}:pl1`);
      }
      else if (ax) box(w, lat - P.w / 2, P.top - P.t, lo, lat + P.w / 2, P.top, hi, MAT, `${m.src}; ${P.src}`, `str:${lv}:beam:${m.no ?? 'x'}:pl1`);
      else box(w, lo, P.top - P.t, lat - P.w / 2, hi, P.top, lat + P.w / 2, MAT, `${m.src}; ${P.src}`, `str:${lv}:beam:${m.no ?? 'x'}:pl1`);
    }
  }
  // ---------------------------------------------------------------- posts: the pipe from its base plate to its cap, the cap under the beam
  for (const p of L.posts) {
    const [od, t] = PIPE[String(p.pipe)];
    const y0 = yOf(POST_BASE_TOP[p.base]), y1 = yOf(p.top);
    pipe(w, p.x, p.z, y0, y1, od / 2 * IN, t * IN, { mat: MAT, src: `${p.src}; ${p.pipe}" standard pipe (O.D. ${od}", wall ${t}"), base plate top El ${POST_BASE_TOP[p.base].toFixed(3)} to the cap at El ${p.top.toFixed(3)}`, tag: `str:${lv}:post:pipe` });
    const h = p.cap.w / 2;
    box(w, p.x - h, p.top, p.z - h, p.x + h, p.top + p.cap.t, p.z + h, MAT, `${p.src}; ${p.cap.src}`, `str:${lv}:post:cap`);
  }
  for (const p of L.pipes ?? []) pipe(w, p.x, p.z, yOf(p.e0), yOf(p.e1), p.od / 2 * IN, p.wall * IN, { mat: MAT, src: p.src, tag: `str:${lv}:${p.tag}`, n: 48 });
  // ---------------------------------------------------------------- loose angles across beams' tops (B3 SA-5 section Y-Y): the 3" leg flat on the
  // top flanges, the 5" leg down between the beams on the angle's `side`
  for (const g of L.angles ?? []) {
    const [lf, ld] = g.leg, xe = g.x + g.side * lf / 2;
    box(w, g.x - lf / 2, g.top, g.flat[0], g.x + lf / 2, g.top + g.t, g.flat[1], MAT, g.src, `str:${lv}:angle:yy`);
    box(w, Math.min(xe, xe - g.side * g.t), g.top + g.t - ld, g.down[0], Math.max(xe, xe - g.side * g.t), g.top, g.down[1], MAT, g.src, `str:${lv}:angle:yy`);
  }
  // ---------------------------------------------------------------- the connections (tools/plans/connections.py: Book 6 / Book 20)
  // each end's plates, angles and bolts move with its beam where the beam stopped on a brace's plate, then on (1/16" steps) while a
  // piece of them would still stand in one
  if (L.conn_parts) {
    const groups = new Map<string, { parts: NonNullable<Level['conn_parts']>; bolts: Bolt[] }>();
    // v2.6.9 (the user: "the finish floor should be consistent everywhere"): a top clip whose upright leg ends level with the floor stops 1/8" under it, so the
    // slab runs over it whole (about 410 clips on B3 and B2 showed as thin steel lines in the floor; B5's flickered through the roofs)
    const FLOORS: Record<string, number[]> = { b5: [249.5, 250.5, 252.5, 253, 254.5, 255.5], b4: [264], b3: [274], b2: [284], b1: [294], f1: [309.5] };
    const clear = (p: NonNullable<Level['conn_parts']>[number]) => /top[LR]?$/.test(p.tag) && (FLOORS[lv] ?? []).some(e => Math.abs(e - p.hi[1]) < 2e-3) ? { ...p, hi: [p.hi[0], p.hi[1] - 1 / 96, p.hi[2]] as [number, number, number] } : p;
    for (const p of L.conn_parts.map(clear)) { if (!groups.has(p.g)) groups.set(p.g, { parts: [], bolts: [] }); groups.get(p.g)!.parts.push(p); }
    for (const b of L.bolts ?? []) { if (!groups.has(b.g)) groups.set(b.g, { parts: [], bolts: [] }); groups.get(b.g)!.bolts.push(b); }
    let nParts = 0, nBolts = 0, moved = 0;
    for (const [g, G] of groups) {
      let d: V3 = pull[g] ?? [0, 0, 0];
      const lo: V3 = [Infinity, Infinity, Infinity], hi: V3 = [-Infinity, -Infinity, -Infinity];
      for (const p of G.parts) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p.lo[k]); hi[k] = Math.max(hi[k], p.hi[k]); }
      if (G.parts.length && Math.max(Math.abs(lo[0]), Math.abs(hi[0]), Math.abs(lo[2]), Math.abs(hi[2])) > 99) {
        const near = nearOf([lo[0] - 1, yOf(lo[1]) - 1, lo[2] - 1], [hi[0] + 1, yOf(hi[1]) + 1, hi[2] + 1]);
        if (near.length) {
          const mi = Number(g.slice(1, -1)), m = L.members[mi], e = g.slice(-1) as 'a' | 'b', q = e === 'a' ? m.b : m.a, pe = m[e];
          const ul = Math.hypot(q[0] - pe[0], q[1] - pe[1]), u: V3 = [(q[0] - pe[0]) / ul, 0, (q[1] - pe[1]) / ul];
          const hit = (dd: V3) => G.parts.some(p => hitsAny(probe([(p.lo[0] + p.hi[0]) / 2 + dd[0], (yOf(p.lo[1]) + yOf(p.hi[1])) / 2, (p.lo[2] + p.hi[2]) / 2 + dd[2]],
            [(p.hi[0] - p.lo[0]) / 2 - 1e-3, (p.hi[1] - p.lo[1]) / 2 - 1e-3, (p.hi[2] - p.lo[2]) / 2 - 1e-3]), near));
          for (let k = 0; k <= 48 && hit(d); k++) d = [d[0] + u[0] * IN / 16, 0, d[2] + u[2] * IN / 16];
          if (d[0] || d[2]) moved++;
        }
      }
      for (const p of G.parts) {
        const mv = d[0] || d[2] ? `; moved ${(Math.hypot(d[0], d[2]) * 12).toFixed(2)}" off the brace's plate with the beam` : '';
        // a flat plate of its own outline (a tapered plate: 719 b-b), laid level between lo[1] and hi[1]
        if (p.poly && p.up !== undefined) polyPlate(w, [p.up === 0 ? (p.lo[0] + p.hi[0]) / 2 + d[0] : d[0], 0, p.up === 2 ? (p.lo[2] + p.hi[2]) / 2 + d[2] : d[2]], p.up === 0 ? [0, 0, 1] : [1, 0, 0], [0, 1, 0],
          p.poly.map(([u, e]) => [u, yOf(e)] as [number, number]), p.hi[p.up] - p.lo[p.up], { mat: MAT, src: p.src + mv, tag: `str:${lv}:${p.tag}`, texel: 1 / 16 });
        else if (p.poly) polyPlate(w, [d[0], (yOf(p.lo[1]) + yOf(p.hi[1])) / 2, d[2]], [1, 0, 0], [0, 0, 1], p.poly, p.hi[1] - p.lo[1], { mat: MAT, src: p.src + mv, tag: `str:${lv}:${p.tag}`, texel: 1 / 16 });
        else box(w, p.lo[0] + d[0], p.lo[1], p.lo[2] + d[2], p.hi[0] + d[0], p.hi[1], p.hi[2] + d[2], MAT, p.src + mv, `str:${lv}:${p.tag}`);
        nParts++;
      }
      for (const b of G.bolts) {
        const bb: Bolt = { ...b, p: [...b.p] as [number, number] };
        if (b.ax === 0) { bb.c0 += d[0]; bb.c1 += d[0]; bb.p[1] += d[2]; } else if (b.ax === 2) { bb.c0 += d[2]; bb.c1 += d[2]; bb.p[0] += d[0]; } else { bb.p[0] += d[0]; bb.p[1] += d[2]; }
        if (b.rot) bb.rot = [b.rot[0] + d[b.ax], b.rot[1]];
        bolt(w, bb, MAT, `str:${lv}:bolt`); nBolts++;
      }
    }
    // the hangers (detail 551 / 508): the pipe from the PL on the beam below to the PL under the beam above
    for (const h of L.hangers ?? []) {
      pipe(w, h.x, h.z, yOf(h.e0), yOf(h.e1), h.od / 2 * IN, h.wall * IN, { mat: MAT, src: h.src, tag: `str:${lv}:hanger:pipe` });
      const P = h.plate, ha = P.along / 2, hc = P.across / 2, [hx, hz] = P.run === 'x' ? [ha, hc] : [hc, ha];
      box(w, h.x - hx, h.e1, h.z - hz, h.x + hx, h.e1 + P.t, h.z + hz, MAT, `${h.src}; the top PL`, `str:${lv}:hanger:plate`);
    }
    // the headed studs / shear anchors welded to the steel (B4: SA-4 section Z-Z on the (+4) members' webs)
    for (const st of L.studs ?? []) stud(w, st, MAT, `str:${lv}:stud`);
    let nStuds = (L.studs ?? []).length;
    for (const r of L.stud_rows ?? []) for (const p of r.pts) { nStuds++; stud(w, { ax: 1, p, c0: r.top, c1: r.top + r.h * IN, d: r.d, head: r.d < 0.7 ? [1, 0.3125] : [1.25, 0.375], src: r.src }, MAT, `str:${lv}:stud`); }
    notes.push(`${L.level} connections: ${nParts} plates / angle legs, ${nBolts} bolts, ${nStuds} studs, ${(L.hangers ?? []).length} hangers; ${moved} ends' hardware moved off a brace's plate`);
  }
  // ---------------------------------------------------------------- the channels outside the wall and their angles (6-AB2-25)
  if (L.channel && L.channel_runs) {
    const C = L.channel;
    // one chain round the corner: wall 300 west -> east, the SE chamfer, wall 200 south -> north; pieces spliced square on the columns'
    // centre lines, mitred where the chain turns (the back, the web's inside and the toes each meet on the bisector).  Built as plan
    // prisms: the web (tw, the full depth) and the two flanges (from the web to the toes, tf thick).
    const south = L.channel_runs.filter(r => r.wall === 300), east = L.channel_runs.filter(r => r.wall === 200).reverse(), se = L.channel_runs.filter(r => r.wall === 'SE');
    const chain = [...south, ...se, ...east.map(r => ({ ...r, a: r.b, b: r.a }))];
    const geo = chain.map(r => {
      const ux = r.b[0] - r.a[0], uz = r.b[1] - r.a[1], ul = Math.hypot(ux, uz), u: [number, number] = [ux / ul, uz / ul];
      let n: [number, number] = [-u[1], u[0]];
      if (n[0] * (r.a[0] + r.b[0]) + n[1] * (r.a[1] + r.b[1]) < 0) n = [-n[0], -n[1]];
      return { r, u, n };
    });
    // 6-AB2-25 sections P02A - D: the web 3" off the column face, the toes out to the plaza side (v2.2.4; v2.2.1 had it turned round)
    const off = C.gap + C.bf, layers: [number, number, number, number, string][] = [   // [o0, o1 (offsets out from the face line), e0, e1, part]
      [C.gap, C.gap + C.tw, C.top - C.d, C.top, 'web'], [C.gap + C.tw, off, C.top - C.tf, C.top, 'tf'], [C.gap + C.tw, off, C.top - C.d, C.top - C.d + C.tf, 'bf']];
    const meet = (g1: typeof geo[number], g2: typeof geo[number], P: [number, number], o: number): [number, number] => {
      // P + n1 o + u1 t = P + n2 o + u2 s  ->  u1 t - u2 s = (n2 - n1) o
      const rx = (g2.n[0] - g1.n[0]) * o, rz = (g2.n[1] - g1.n[1]) * o, det = g1.u[0] * -g2.u[1] - (-g2.u[0]) * g1.u[1];
      const t = (rx * -g2.u[1] - (-g2.u[0]) * rz) / det;
      return [P[0] + g1.n[0] * o + g1.u[0] * t, P[1] + g1.n[1] * o + g1.u[1] * t];
    };
    geo.forEach((g, k) => {
      const prev = geo[k - 1], next = geo[k + 1];
      const turnA = prev && Math.abs(prev.u[0] * g.u[0] + prev.u[1] * g.u[1]) < 0.999, turnB = next && Math.abs(next.u[0] * g.u[0] + next.u[1] * g.u[1]) < 0.999;
      const at = (end: 'a' | 'b', o: number): [number, number] => {
        const P = g.r[end];
        if (end === 'a' && turnA) return meet(g, prev, P, o);
        if (end === 'b' && turnB) return meet(g, next, P, o);
        return [P[0] + g.n[0] * o, P[1] + g.n[1] * o];
      };
      for (const [o0, o1, e0, e1, part] of layers) {
        const q = [at('a', o0), at('b', o0), at('b', o1), at('a', o1)];
        polyPlate(w, [0, (yOf(e0) + yOf(e1)) / 2, 0], [1, 0, 0], [0, 0, 1], q, e1 - e0,
          { mat: MAT, src: `${C.src}; piece ${g.r.wall} (20-ft pieces spliced on a column's centre line: ASSUMED${turnA || turnB ? '; mitred at the corner' : ''})`, tag: `str:${lv}:chan:${g.r.wall}:${part}` });
      }
    });
    // L8 x 4 x 7/16 top and bottom (P02A, C, D; P02B: L7 x 4 x 3/8): the 4" leg on the column's face, the long leg under / over the flange
    const s926: { col: string; x: number; face: number; top: number; off: number; bolt: number; das: number[] }[] = [];
    for (const g of L.channel_angles ?? []) {
      const B7 = g.kind === 'P02B', lg = (B7 ? 7 : 8) * IN, sh = 4 * IN, t = (B7 ? 3 / 8 : 7 / 16) * IN;
      const n: [number, number] = g.wall === 300 ? [0, 1] : [1, 0], u: [number, number] = [n[1], n[0]];
      const face = (g.wall === 300 ? g.z : g.x) + 2.25 / 2;                  // the column's outer face (the Revit outline, 2'-2 15/16" deep)
      const half = g.width / 2 - 0.5 * IN;
      const src = `${g.by === '19-A-926' ? '19-A-926 "Exist. L" under the tee (as 6-AB2-25 P02A)' : `6-AB2-25 ${g.kind} (SA-3's tag points here; only at the tagged columns, the user v2.2.8)`} at column ${g.col}: ${B7 ? 'L7 x 4 x 3/8' : 'L8 x 4 x 7/16'} top and bottom, welded to the column, 2 - 3/4" bolts each flange (with the connections)`;
      for (const [e, dir] of [[C.top, 1], [C.top - C.d, -1]] as [number, number][]) {
        // the long leg: on the channel's top flange (top angle) / under its bottom flange; the short leg up / down the column face
        const s0 = face, s1 = face + lg;
        const rect = (a0: number, a1: number, e0: number, e1: number): [number, number, number, number, number, number] => {
          const c = g.wall === 300 ? [g.x, (a0 + a1) / 2] : [(a0 + a1) / 2, g.z];
          const hx = g.wall === 300 ? half : (a1 - a0) / 2, hz = g.wall === 300 ? (a1 - a0) / 2 : half;
          return [c[0] - hx, e0, c[1] - hz, c[0] + hx, e1, c[1] + hz];
        };
        const parts = (o: number) => dir > 0 ? [rect(s0 + o, s1, e, e + t), rect(s0 + o, s0 + o + t, e + t, e + sh)] : [rect(s0 + o, s1, e - t, e), rect(s0 + o, s0 + o + t, e - sh, e - t)];
        // where a brace's face plate crosses the column here, the angle's short leg stands on the plate (its 1 1/2"), not in it
        let off = 0;
        for (let k = 0; k <= 32; k++) {
          const o = k / 16 * IN, pr = parts(o).map(r => probe([(r[0] + r[3]) / 2, (yOf(r[1]) + yOf(r[4])) / 2, (r[2] + r[5]) / 2], [(r[3] - r[0]) / 2 - 1e-3, (r[4] - r[1]) / 2 - 1e-3, (r[5] - r[2]) / 2 - 1e-3]));
          const near = nearOf([Math.min(...pr.map(p => p.c[0] - p.h[0])), Math.min(...pr.map(p => p.c[1] - p.h[1])), Math.min(...pr.map(p => p.c[2] - p.h[2]))], [Math.max(...pr.map(p => p.c[0] + p.h[0])), Math.max(...pr.map(p => p.c[1] + p.h[1])), Math.max(...pr.map(p => p.c[2] + p.h[2]))]);
          if (!pr.some(p => hitsAny(p, near))) { off = o; break; }
        }
        if (off) stood++;
        if (g.wall === 300 && dir > 0) s926.push({ col: g.col, x: g.x, face, top: e + t, off, bolt: face + C.gap + C.tw + (C.bf - C.tw) / 2,
          das: (g.col === '359' || g.col === '201') ? [1.5 * IN, 4.5 * IN] : [-1.5 * IN, 1.5 * IN] });
        const [lg1, fc] = parts(off);
        box(w, lg1[0], lg1[1], lg1[2], lg1[3], lg1[4], lg1[5], MAT, src + (off ? `; on the brace's face plate here (${(off * 12).toFixed(2)}" out)` : ''), `str:${lv}:chan:angle:${g.col}:leg`);
        box(w, fc[0], fc[1], fc[2], fc[3], fc[4], fc[5], MAT, src + (off ? `; on the brace's face plate here (${(off * 12).toFixed(2)}" out)` : ''), `str:${lv}:chan:angle:${g.col}:face`);
        // 2 - 3/4" bolts through the long leg and the channel's flange (plan P02A: side by side along the wall), mid flange
        const ob = face + C.gap + C.tw + (C.bf - C.tw) / 2;
        // at the chain's open ends (359, 201) the channel starts on the column's centre line: both bolts on its side of it
        for (const da of (g.col === '359' || g.col === '201') ? [1.5 * IN, 4.5 * IN] : [-1.5 * IN, 1.5 * IN]) {
          const [bx, bz] = g.wall === 300 ? [g.x + da, ob] : [ob, g.z + da];
          const c0 = dir > 0 ? e + t : e - t, c1 = dir > 0 ? e - C.tf : e + C.tf;
          bolt(w, { ax: 1, p: [bx, bz], c0, c1, d: 0.75, flat: g.wall === 300 ? 'z' : 'x', g: '', src: `${src}: 3/4" A325 through the angle's leg and the channel's flange` }, MAT, `str:${lv}:chan:bolt`);
        }
      }
      void u; void n;
    }
    notes.push(`${L.level}: ${L.channel_runs.length} pieces of ${C.shape} outside walls 300 / 200 (by others) on ${(L.channel_angles ?? []).length} pairs of angles`);
    // ---------------------------------------------------------------- 19-A-926 (Book 19, WTCI-000038 p46): south wall, revised
    // SA-3's five 19-A-926 tags point at columns 342, 330, 318, 312 and 301 (the user, v2.2.7: "they Tee off the perimeter columns, not
    // run along it").  At each: a 20I teeing off outward (south) from the column, its bottom flange on the column's existing top angle
    // (P02, El 253'-0" + 7/16"), field cut round the channel's two bolt heads (Det. A), field welded; a 3/8" PL added on it, then the
    // 18C, 2 - 3/4" bolts 4" gage, 5" out from the column face.  The section draws the 18C in cross section (along the wall), web near the
    // face (2" off it, clear of the braces' face plates), toes out: it runs along the wall over the tees, from 1'-0" west of 342 to 301.  What the 20Is carry outside the tower isn't
    // drawn (no specs for outside the tower): each runs 2'-0" out from the column's face and stops (the user).  20I = S20 x 65.4,
    // 18C = MC18 x 42.7 (1966 Manual).  20" + 3/8" + 18" over the angle is 2 3/16" short of the sheet's 256'-5": the 18C's top is left
    // where the stack puts it (the shapes' depths are the Manual's).
    const TEES = ['342', '330', '318', '312', '301'];
    const tees = s926.filter(p => TEES.includes(p.col));
    if (tees.length) {
      tees.sort((p, q) => p.x - q.x);
      const top = Math.max(...tees.map(p => p.top));
      const I = { d: 20 * IN, bf: 6.25 * IN, tf: 0.795 * IN, tw: 0.5 * IN }, M = { d: 18 * IN, bf: 3.95 * IN, tf: 0.625 * IN, tw: 0.45 * IN };
      const iTop = top + I.d, pTop = iTop + 0.375 * IN, cTop = pTop + M.d;
      const src = `19-A-926 (Book 19, rev. after fabrication): section at the south wall, tees at columns ${TEES.join(', ')} (SA-3's tags); 20I on the top angle (El ${top.toFixed(3)}) + 3/8" PL + 18C = El ${cTop.toFixed(3)} (sheet: 256'-5"); sizes 1966 Manual (S20 x 65.4, MC18 x 42.7), the 20Is cut 2'-0" out (beyond: outside the tower, not drawn)`;
      const T = `str:${lv}:19a926`;
      // the 18C along the wall: web 2" off the faces (past the braces' face plates, which the angles also stand on), toes out
      const F = Math.max(...s926.map(p => p.face + p.off));
      const sC = F + 2 * IN, x0 = tees[0].x - 12 * IN, x1 = tees[tees.length - 1].x + 3 * IN;
      box(w, x0, pTop, sC, x1, cTop, sC + M.tw, MAT, `${src}: the 18C's web`, `${T}:18c`);
      box(w, x0, pTop, sC + M.tw, x1, pTop + M.tf, sC + M.bf, MAT, `${src}: the 18C's bottom flange`, `${T}:18c`);
      box(w, x0, cTop - M.tf, sC + M.tw, x1, cTop, sC + M.bf, MAT, `${src}: the 18C's top flange`, `${T}:18c`);
      for (const p of tees) {
        const z0 = p.face + p.off + 0.5 * IN, z1 = p.face + 24 * IN;        // the 20I: clear of the angle's upstanding leg, 2'-0" out
        const hx = I.bf / 2, ob = p.bolt, hr = 0.8 * IN;                    // the channel's bolt heads on the angle: field cut round them
        // bottom flange: inner piece, the cut strip (between and beside the heads), outer piece
        box(w, p.x - hx, top, z0, p.x + hx, top + I.tf, ob - hr, MAT, `${src}: the 20I's bottom flange`, `${T}:20i`);
        const xs = [p.x - hx, ...p.das.flatMap(d => [p.x + d - hr, p.x + d + hr]), p.x + hx].sort((u, v) => u - v);
        for (let k = 0; k < xs.length; k += 2) if (xs[k + 1] - xs[k] > 0.1 * IN)
          box(w, xs[k], top, ob - hr, xs[k + 1], top + I.tf, ob + hr, MAT, `${src}: Det. A, the 20I's bottom flange field cut round the channel's bolt heads`, `${T}:20i`);
        box(w, p.x - hx, top, ob + hr, p.x + hx, top + I.tf, z1, MAT, `${src}: the 20I's bottom flange`, `${T}:20i`);
        box(w, p.x - I.tw / 2, top + I.tf, z0, p.x + I.tw / 2, iTop - I.tf, z1, MAT, `${src}: the 20I's web`, `${T}:20i`);
        box(w, p.x - hx, iTop - I.tf, z0, p.x + hx, iTop, z1, MAT, `${src}: the 20I's top flange`, `${T}:20i`);
        // the 3/8" PL on the 20I's flange under the 18C (8" along the wall, to 8" out: ASSUMED size)
        box(w, p.x - 4 * IN, iTop, z0, p.x + 4 * IN, pTop, p.face + 8 * IN, MAT, `${src}: the 3/8" PL added`, `${T}:plate`);
        // 2 - 3/4" bolts, 4" gage (either side of the 20I's web), 5" out from the column face: the 18C's flange, the PL, the 20I's flange
        for (const da of [-2 * IN, 2 * IN])
          bolt(w, { ax: 1, p: [p.x + da, Math.max(p.face + 5 * IN, sC + M.tw + 1.0 * IN)], c0: pTop + M.tf, c1: iTop - I.tf, d: 0.75, flat: 'z', g: '', src: `${src}: 2 - 3/4" bolts (4" gage), 5" from the column face` }, MAT, `${T}:bolt`);
      }
      notes.push(`${L.level}: 19-A-926 tees at ${tees.map(p => p.col).join(', ')}, the 18C along the wall over them, its top El ${cTop.toFixed(3)}`);
    }
  }
  // ---------------------------------------------------------------- the members at an angle, the girders of plates and the core's trusses (v2.10.1, Floor 2)
  if (L.skew) notes.push(`${L.level}: ${buildSkew(w, L.skew, lv, MAT, L.shapes)}`);
  notes.push(`${L.level} framing: ${L.members.length} beams, ${L.posts.length} posts (SA-3; Book 5); ${stopped} beam ends stopped on a brace / strut plate, ${stood} angles on a brace's face plate`);
  return { notes };
}
