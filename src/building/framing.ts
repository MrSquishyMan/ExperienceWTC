// Tower A's floor framing, level by level (v2.2): the beams of each framing plan at their true sections, their ends carried to the
// column face or girder web they frame into (coped where they meet a girder's flanges), the pipe posts under them, and (B5) the
// 10C15.3 channels outside walls 300 / 200.  Data: data/tower_a/<level>_framing.json from tools/plans/<level>_framing.py; readings:
// docs/readings/<level>_framing.md.  The connection hardware (Book 6 details, standard framed connections) comes per level after the
// members (v2.2.2 for B5).
import type { V3 } from '../core/math';
import { IN, yOf } from '../core/units';
import { type World, solidAABB } from '../world/world';
import { solidDepth } from '../world/overlap';
import { wideFlange, pipe, type BeamEnd } from '../gen/steel';
import { polyPlate } from '../gen/plate';
import b5 from '../../data/tower_a/b5_framing.json';

const MAT = 'steel_primer';
interface End { to: string; id?: string | number; tf?: number; bf?: number; cope_top?: number; cope_bot?: number }
interface Member { no: number | null; shape: string; a: [number, number]; b: [number, number]; top: number; src: string;
  sched: { shape: string; type: number; fy: number; left: string; right: string; remark: string } | null; ends: Record<string, End> }
interface Post { x: number; z: number; pipe: number; base: string; cap: { t: number; w: number; src: string }; top: number; carries: number[]; src: string }
interface Level { level: string; shapes: Record<string, { d: number; bf: number; tf: number; tw: number }>; members: Member[]; posts: Post[];
  channel?: { shape: string; top: number; d: number; bf: number; tf: number; tw: number; gap: number; src: string };
  channel_runs?: { wall: number | string; a: [number, number]; b: [number, number] }[];
  channel_angles?: { col: string; wall: number; x: number; z: number; width: number; kind: string }[]; notes: string[] }

/** pipe sizes (1966 Manual, standard weight): nominal -> [outside diameter, wall] inches */
const PIPE: Record<string, [number, number]> = { '3': [3.5, 0.216], '3.5': [4.0, 0.226] };
/** a post's base plate top (El): 550A PL 10 x 1 x 0'-10" on 2" grout on the pier (El 242), 20-A-73 PL 10 x 1/2 x 0'-10" */
export const POST_BASE_TOP: Record<string, number> = { '550A': 242 + 3 * IN, '20-A-73': 242 + 2.5 * IN };

const box = (w: World, x0: number, e0: number, z0: number, x1: number, e1: number, z1: number, mat: string, src: string, tag: string) =>
  w.solid({ c: [(x0 + x1) / 2, (yOf(e0) + yOf(e1)) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat, src, tag });

type SolidT = World['solids'][number];
/** a probe box (not built) for testing what it would meet */
const probe = (c: V3, h: V3, basis: [V3, V3, V3] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) => ({ c, h, basis, cuts: [] } as unknown as SolidT);
const hitsAny = (p: SolidT, near: SolidT[]) => near.some(s => solidDepth(p, s) > 1e-4);

export function buildFraming(w: World, which: 'B5' = 'B5'): { notes: string[] } {
  // the exterior wall's plates (braces, struts: built before the framing) that a beam end or an angle on a column's face may meet;
  // where one stands on the face, the beam stops on it and the angle stands on it (their thickness, 1 1/2"), not in it
  const wallPlates = w.solids.filter(s => /^(brace|strut|spandrel|truss|corner)/.test(s.tag));
  const nearOf = (lo: V3, hi: V3) => wallPlates.filter(s => { const b = solidAABB(s); return b.min[0] < hi[0] && b.max[0] > lo[0] && b.min[1] < hi[1] && b.max[1] > lo[1] && b.min[2] < hi[2] && b.max[2] > lo[2]; });
  let stopped = 0, stood = 0;
  const L = (which === 'B5' ? b5 : b5) as unknown as Level;
  const lv = L.level.toLowerCase(), notes = [...L.notes];
  // ---------------------------------------------------------------- beams
  for (const m of L.members) {
    const s = L.shapes[m.shape];
    const sz = { d: s.d * IN, bf: s.bf * IN, tf: s.tf * IN, tw: s.tw * IN };
    const y = yOf(m.top);
    const a: V3 = [m.a[0], y, m.a[1]], b: V3 = [m.b[0], y, m.b[1]];
    const endOf = (e?: End): BeamEnd => e ? { tf: e.tf ?? 0, bf: e.bf ?? 0, copeTop: e.cope_top, copeBot: e.cope_bot } : {};
    // an end on a perimeter column where a brace / strut plate crosses the face: pulled back off the plate (1/16" steps, at most 3")
    for (const [p, q] of [[a, b], [b, a]] as [V3, V3][]) {
      if (!m.ends[p === a ? 'a' : 'b'] || m.ends[p === a ? 'a' : 'b'].to !== 'col' || Math.max(Math.abs(p[0]), Math.abs(p[2])) < 100) continue;
      const L0 = Math.hypot(q[0] - p[0], q[2] - p[2]), u: V3 = [(q[0] - p[0]) / L0, 0, (q[2] - p[2]) / L0], cr: V3 = [-u[2], 0, u[0]];
      const near = nearOf([Math.min(p[0], p[0] + u[0] * 0.5) - 1, y - sz.d - 0.1, Math.min(p[2], p[2] + u[2] * 0.5) - 1], [Math.max(p[0], p[0] + u[0] * 0.5) + 1, y + 0.1, Math.max(p[2], p[2] + u[2] * 0.5) + 1]);
      if (!near.length) continue;
      for (let k = 0; k <= 48; k++) {
        const pc: V3 = [p[0] + u[0] * (k / 16 * IN + 0.25 * IN), y - sz.d / 2, p[2] + u[2] * (k / 16 * IN + 0.25 * IN)];
        if (!hitsAny(probe(pc, [0.25 * IN, sz.d / 2 - 1e-3, sz.bf / 2 - 1e-3], [u, [0, 1, 0], cr]), near)) {
          if (k) { p[0] += u[0] * k / 16 * IN; p[2] += u[2] * k / 16 * IN; stopped++; }
          break;
        }
      }
    }
    const sch = m.sched ? `Book 5: ${m.no} type ${m.sched.type}, Fy ${m.sched.fy}, ${m.sched.shape}, supports ${m.sched.left} / ${m.sched.right}${m.sched.remark ? '; ' + m.sched.remark : ''}` : 'no Book 5 row (number illegible: ASKED)';
    wideFlange(w, a, b, m.shape, { mat: MAT, src: `${m.src}; ${sch}; top of steel El ${m.top.toFixed(3)}`, tag: `str:${lv}:beam:${m.no ?? 'x'}`, ea: endOf(m.ends.a), eb: endOf(m.ends.b) });
  }
  // ---------------------------------------------------------------- posts: the pipe from its base plate to its cap, the cap under the beam
  for (const p of L.posts) {
    const [od, t] = PIPE[String(p.pipe)];
    const y0 = yOf(POST_BASE_TOP[p.base]), y1 = yOf(p.top);
    pipe(w, p.x, p.z, y0, y1, od / 2 * IN, t * IN, { mat: MAT, src: `${p.src}; ${p.pipe}" standard pipe (O.D. ${od}", wall ${t}"), base plate top El ${POST_BASE_TOP[p.base].toFixed(3)} to the cap at El ${p.top.toFixed(3)}`, tag: `str:${lv}:post:pipe` });
    const h = p.cap.w / 2;
    box(w, p.x - h, p.top, p.z - h, p.x + h, p.top + p.cap.t, p.z + h, MAT, `${p.src}; ${p.cap.src}`, `str:${lv}:post:cap`);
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
    const off = C.gap + C.bf, layers: [number, number, number, number, string][] = [   // [o0, o1 (offsets out from the face line), e0, e1, part]
      [off - C.tw, off, C.top - C.d, C.top, 'web'], [C.gap, off - C.tw, C.top - C.tf, C.top, 'tf'], [C.gap, off - C.tw, C.top - C.d, C.top - C.d + C.tf, 'bf']];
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
    for (const g of L.channel_angles ?? []) {
      const B7 = g.kind === 'P02B', lg = (B7 ? 7 : 8) * IN, sh = 4 * IN, t = (B7 ? 3 / 8 : 7 / 16) * IN;
      const n: [number, number] = g.wall === 300 ? [0, 1] : [1, 0], u: [number, number] = [n[1], n[0]];
      const face = (g.wall === 300 ? g.z : g.x) + 2.25 / 2;                  // the column's outer face (the Revit outline, 2'-2 15/16" deep)
      const half = g.width / 2 - 0.5 * IN;
      const src = `6-AB2-25 ${g.kind} at column ${g.col}: ${B7 ? 'L7 x 4 x 3/8' : 'L8 x 4 x 7/16'} top and bottom, welded to the column, 2 - 3/4" bolts each flange (with the connections)`;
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
        const [lg1, fc] = parts(off);
        box(w, lg1[0], lg1[1], lg1[2], lg1[3], lg1[4], lg1[5], MAT, src + (off ? `; on the brace's face plate here (${(off * 12).toFixed(2)}" out)` : ''), `str:${lv}:chan:angle:${g.col}:leg`);
        box(w, fc[0], fc[1], fc[2], fc[3], fc[4], fc[5], MAT, src + (off ? `; on the brace's face plate here (${(off * 12).toFixed(2)}" out)` : ''), `str:${lv}:chan:angle:${g.col}:face`);
      }
      void u; void n;
    }
    notes.push(`${L.level}: ${L.channel_runs.length} pieces of ${C.shape} outside walls 300 / 200 (by others) on ${(L.channel_angles ?? []).length} pairs of angles`);
  }
  notes.push(`${L.level} framing: ${L.members.length} beams, ${L.posts.length} posts (SA-3; Book 5); connections to follow; ${stopped} beam ends stopped on a brace / strut plate, ${stood} angles on a brace's face plate`);
  return { notes };
}
