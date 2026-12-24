// THE MECHANICAL FLOOR'S LOUVRE WALLS, Floors 7 and 8 of Tower A (v2.14.8, the user's item 16): A-AB-313 (sections E, F, G, elevation I), A-AB-314 (section A, plan C, the four
// elevations: which areas are active), A-AB-316 (the key plan, sections A, C, G).  `docs/readings/louvre_walls.md`.
//   The wall stands on the concrete sill 4'-11" inside the columns' reference line (its top 1'-9" over the finish floor, built with the slab) and runs 16'-7" up to the soffit, El 408'-4".
//   Mullions: 6B12, 3'-4" on centres on the tree columns' lines, 57 a wall; an aluminum cover round each, an aluminum cover plate outside; held by brackets to the structural girts.
//   Between them extruded aluminum louvres, 4" deep.  Active areas (the crossed ones on the elevations): a bird screen's frame behind them, open; everywhere else a 2" insulated aluminum panel.
//   Not here yet (the user: "ONLY add the louvers & the supports"): the corner panels and vestibules, the soffit, the plenums behind the active areas, the screens' cloth.
// Tags: arch:f7:louvre:<part>
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import { solidAABB, type World } from '../world/world';
import { polyPlate, type P2 } from '../gen/plate';
import { boltAlong } from '../gen/bolt';

const IN = 1 / 12, R = 103.5838, SILL = 391.75, HEAD = SILL + 16 + 7 / 12, M = 10 / 3, N = 56, FLOOR = 390;
const S0 = 'A-AB-314 rev 1', ALU = 'aluminum';
/** the active areas by the elevations, the bays counted from the left as one looks at the wall from outside: [first line, last line, from, to], feet over the finish floor */
const low = (a: number, b: number, h: number): number[] => [a, b, 1.75, 1.75 + h], high = (a: number, b: number, h: number): number[] => [a, b, 18 + 4 / 12 - h, 18 + 4 / 12];
const ACTIVE: Record<number, number[][]> = {
  100: [low(2, 7, 8), low(9, 12, 8), low(13, 19, 9.5), low(30, 32, 5), low(35, 38, 8), low(40, 45, 11), low(49, 54, 8)],
  300: [low(2, 7, 11), low(9, 12, 8), low(14, 19, 11), low(29, 33, 8), low(35, 38, 8), low(40, 45, 11), low(48, 53, 11)],
  200: [high(0, 8, 5.5), high(8, 10, 3.5), high(10, 15, 5.5), high(27, 35, 5), high(44, 48, 6.5), high(48, 56, 5.5)],
  400: [high(0, 8, 5.5), high(8, 12, 4.5), high(12, 14, 3.5), high(24, 29, 5), high(43, 56, 5.5)],
};
const ELEV: Record<number, number> = { 100: 1, 200: 3, 300: 2, 400: 4 };
// the blade, scaled off A-AB-314 A and 316 A (4" deep, 3 1/2" apart, some 43 degrees; its metal 0.1" ASSUMED): the lip outside, the lower leg, the step with its hook over it, the upper leg
const PITCH = 3.5, BLADE: P2[][] = [
  [[0, -0.6], [0.1, -0.6], [0.1, 0.09], [0, 0]],
  [[0, 0], [2.2, 2], [2.2, 2.14], [0, 0.14]],
  [[2.1, 2.05], [2.2, 2.14], [2.2, 2.732], [2.1, 2.64]],
  [[1.7, 2.27], [3.55, 3.98], [3.55, 4.12], [1.7, 2.41]],
];
const COV = 2.7, FRONT = 59;      // half the mullion cover's width; the blades' front, 4'-11" in (all in inches from the reference line)

export function buildLouvres(w: World): { notes: string[] } {
  const n0 = w.solids.length; let bays = 0, active = 0, br = 0;
  // what the brackets reach: the structural girts' channels and the posts' flanges (6-AB4)
  const steel = w.solids.filter(s => /^str:f8:louvre:.*:(channel|flange)$/.test(s.tag)).map(s => ({ s, b: solidAABB(s) }));
  for (const [id, u, n] of [[100, [1, 0], [0, -1]], [200, [0, 1], [1, 0]], [300, [-1, 0], [0, 1]], [400, [0, -1], [-1, 0]]] as [number, [number, number], [number, number]][]) {
    /** s along the wall (to the right seen from inside), d inches in from the reference line */
    const at = (s: number, el: number, d: number): V3 => [u[0] * s + n[0] * (R - d * IN), yOf(el), u[1] * s + n[1] * (R - d * IN)];
    const X: V3 = [-n[0], 0, -n[1]], UP: V3 = [0, 1, 0], U3: V3 = [u[0], 0, u[1]], src0 = `${S0}, elevation ${ELEV[id]}`;
    const box = (s0: number, s1: number, d0: number, d1: number, e0: number, e1: number, mat: string, part: string, what: string, collide = true) => {
      if (s1 - s0 < 1e-6 || e1 - e0 < 1e-6) return;
      const h = [(s1 - s0) / 2, (e1 - e0) / 2, (d1 - d0) / 2 * IN];
      w.solid({ c: at((s0 + s1) / 2, (e0 + e1) / 2, (d0 + d1) / 2), h: u[0] ? [h[0], h[1], h[2]] : [h[2], h[1], h[0]], mat, src: `${src0}: ${what}`, tag: `arch:f7:louvre:${part}`, texel: 1 / 4, collide });
    };
    const sAt = (k: number) => (N / 2 - k) * M;       // the elevations' line k, from the left outside
    const areas = ACTIVE[id].map(([a, b, y0, y1]) => ({ a, b, e0: Math.max(FLOOR + y0, SILL + 3.225 * IN), e1: Math.min(FLOOR + y1, HEAD) }));
    const of = (k: number) => areas.find(q => k >= q.a && k < q.b);
    const E = (inch: number) => SILL + inch * IN, end = N / 2 * M + COV * IN;
    // ---- the sill: grout, the extruded sub-sill's base and front, its shelf in every bay; the head: the angle and plate that will carry the soffit's edge
    box(-end, end, 59.25, 66, SILL, E(0.5), 'concrete', 'grout', 'grout under the sub-sill (section A)');
    box(-end, end, 59, 66, E(0.5), E(0.625), ALU, 'sill', 'extruded aluminum sub-sill with weeps, its base (section A; its shape scaled)');
    box(-end, end, 58.5, 58.625, E(-0.2), E(1.9), ALU, 'sill', 'extruded aluminum sub-sill, its front, over the sealant'); box(-end, end, 58.625, 59, E(0.5), E(0.625), ALU, 'sill', 'extruded aluminum sub-sill, its front\'s return');
    box(-end, end, 59.25, 59.5, HEAD, HEAD + 5.4 * IN, 'steel', 'head', 'continuous 1/4" plate at the head (section A)');
    box(-end, end, 59, 59.25, HEAD + IN, HEAD + 4.5 * IN, 'steel', 'head', 'continuous L 3 1/2 x 2 1/2 x 1/4, for the soffit\'s edge (section A)'); box(-end, end, 56.75, 59, HEAD + IN, HEAD + 1.25 * IN, 'steel', 'head', 'continuous L 3 1/2 x 2 1/2 x 1/4, for the soffit\'s edge (section A)');
    // ---- the mullions
    for (let k = 0; k <= N; k++) {
      const s = sAt(k), m = '6B12 steel mullion, 3\'-4" on centres (plan C)', top = HEAD + 6.6 * IN, e0 = E(1), hf = 2 * IN, tw = 0.115 * IN;
      box(s - hf, s + hf, 59, 66, E(0.625), e0, 'steel', 'mullion', 'the mullion\'s base PL 3/8" (section A; its size scaled)');
      box(s - hf, s + hf, 59.5, 59.779, e0, top, 'steel', 'mullion', m); box(s - hf, s + hf, 65.221, 65.5, e0, top, 'steel', 'mullion', m); box(s - tw, s + tw, 59.779, 65.221, e0, top, 'steel', 'mullion', m);
      boltAlong(w, at(s + 1.1 * IN, SILL + 1 * IN, 62.5), [0, -1, 0], U3, 4.5 * IN, 0.625, { mat: 'steel', src: `${src0}: anchor bolt in the sill (section A; 5/8" ASSUMED)`, tag: 'arch:f7:louvre:anchor', tapped: true });
      box(s - 2.2 * IN, s + 2.2 * IN, 58.5, 58.75, E(1.9), HEAD, ALU, 'cover', 'aluminum cover plate outside the mullion (plan C)');
      for (const q of [-1, 1]) box(s + Math.min(q * 1.4, q * 1.8) * IN, s + Math.max(q * 1.4, q * 1.8) * IN, 58.75, 59.5, E(1.9), HEAD, 'black_paint', 'gasket', 'gasket between the cover plate and the mullion (plan C)', false);
      // the brackets: a 3/8" plate from the mullion's web, an angle's leg on the girt's channel (or on the post's flange where the mullion stands before one), a bolt in its slotted hole
      const near = steel.map(q => { const c0 = q.b.min[0] * u[0] + q.b.min[2] * u[1], c1 = q.b.max[0] * u[0] + q.b.max[2] * u[1], f = Math.abs(q.b.min[0] + q.b.max[0]) * Math.abs(n[0]) + Math.abs(q.b.min[2] + q.b.max[2]) * Math.abs(n[1]);
        const side = (q.b.min[0] + q.b.max[0]) * n[0] + (q.b.min[2] + q.b.max[2]) * n[1] > 0, out = n[0] ? (n[0] > 0 ? q.b.max[0] : -q.b.min[0]) : (n[1] > 0 ? q.b.max[2] : -q.b.min[2]);
        return { t: q.s.tag, s0: Math.min(c0, c1), s1: Math.max(c0, c1), d: (R - out) * 12, e0: q.b.min[1] + 302, e1: q.b.max[1] + 302, ok: side && f > 190 }; }).filter(q => q.ok && q.d < 71.5 && q.s0 < s + 0.7 && q.s1 > s - 0.7);
      const cuts: [number, number][] = [], rows: number[] = [];
      for (const g of near.filter(q => q.t.endsWith('channel') && q.e1 - q.e0 < 0.5)) {
        const e = (g.e0 + g.e1) / 2; if (rows.some(r => Math.abs(r - e) < 1)) continue;
        const face = near.find(q => q.t.endsWith('channel') && q.s0 < s - 0.03 && q.s1 > s + 0.27 && q.e0 < e && q.e1 > e) ?? near.find(q => q.t.endsWith('flange') && q.s0 < s - 0.03 && q.s1 > s + 0.27 && q.e0 < e - 0.2 && q.e1 > e + 0.2);
        if (!face) continue; rows.push(e); br++;
        const b0 = e - 1.5 * IN, b1 = e + 1.5 * IN, what = `mullion bracket to the ${face.t.endsWith('channel') ? 'structural girt' : 'louvre post'} (section A: 3" high; its thickness 3/8" and its bolt ASSUMED)`;
        box(s + tw, s + tw + 0.375 * IN, 65.5, face.d - 0.375, b0, b1, 'steel', 'bracket', what); box(s + tw, s + tw + 3 * IN, face.d - 0.375, face.d, b0, b1, 'steel', 'bracket', what);
        boltAlong(w, at(s + tw + 1.9 * IN, e, face.d - 0.375), X, UP, 0.375 * IN, 0.625, { mat: 'steel', src: `${src0}: ${what}`, tag: 'arch:f7:louvre:bolt' });
        cuts.push([b0, b1]);
      }
      // the cover: left out inside the plenums, where both sides are active
      const l = of(k - 1), r = of(k), gap = l && l === r ? [l.e0, l.e1] : l && r ? [Math.max(l.e0, r.e0), Math.min(l.e1, r.e1)] : null;
      const runs = (h: number[][], a: number, b: number) => h.reduce((A, [p, q]) => A.flatMap(([x, y]) => [[x, Math.min(y, p)], [Math.max(x, q), y]] as [number, number][]).filter(([x, y]) => y - x > 0.02), [[a, b]] as [number, number][]);
      const c0 = E(3.225), g0 = gap ? [gap] : [];
      for (const [a, b] of runs([...g0, ...cuts], c0, HEAD)) box(s - COV * IN, s + COV * IN, 65.85, 65.975, a, b, ALU, 'cover', 'aluminum mullion cover, inside (plan C)');
      for (const q of [-1, 1]) for (const [a, b] of runs(g0, c0, HEAD)) box(s + Math.min(q * COV, q * (COV - 0.125)) * IN, s + Math.max(q * COV, q * (COV - 0.125)) * IN, 59.2, 65.85, a, b, ALU, 'cover', 'aluminum mullion cover, inside (plan C)');
      for (const q of [-1, 1]) if (gap) box(s + Math.min(q * COV, q * (COV - 0.125)) * IN, s + Math.max(q * COV, q * (COV - 0.125)) * IN, 59.2, 63.1, gap[0], gap[1], ALU, 'cover', 'the louvres\' jamb beside the mullion, in the plenum (plan C)');
    }
    // ---- the bays
    for (let k = 0; k < N; k++) {
      const s1 = sAt(k) - COV * IN, s0 = sAt(k + 1) + COV * IN, sm = (s0 + s1) / 2, L = s1 - s0, a = of(k); bays++;
      box(s0, s1, 59.4, 59.525, E(0.625), E(3.1), ALU, 'sill', 'extruded aluminum sub-sill, its inner leg'); box(s0, s1, 59.4, 65.85, E(3.1), E(3.225), ALU, 'sill', 'extruded aluminum sub-sill, its shelf under the louvres');
      box(s0, s1, 59, 65.85, HEAD - 0.125 * IN, HEAD, ALU, 'head', 'the louvre frame\'s head');
      const y0 = 3.225 + 0.6, hTop = (HEAD - SILL) * 12 - 0.125;
      for (let i = 0; y0 + i * PITCH + 2.2 < hTop; i++) {
        const y = y0 + i * PITCH, e = E(y), act = !!a && e > a.e0 - 0.3 && e < a.e1 + 0.1, full = y + 4.2 < hTop;
        BLADE.forEach((p, j) => { if ((j === 2 && !act) || (j >= 2 && !full)) return;       // (the step cannot be seen where a panel closes the back)
          polyPlate(w, at(sm, e, FRONT), X, UP, p.map(([x, v]) => [x * IN, v * IN] as P2), L, { mat: ALU, src: `${src0}: extruded aluminum louvre, 50% free air (section A; the blade scaled: 4" deep, 3 1/2" apart)`, tag: 'arch:f7:louvre:blade', texel: 1 / 4 }); });
      }
      const panel = (e0: number, e1: number) => box(s0, s1, 63.1, 65.1, e0, e1, ALU, 'panel', '2" insulated aluminum panel behind the louvres (section A, plan C)');
      if (!a) { panel(E(3.225), HEAD - 0.125 * IN); continue; }
      active++;
      const lo = Math.max(a.e0, E(3.225)), hi = Math.min(a.e1, HEAD - 0.125 * IN);
      if (lo > E(3.3)) { panel(E(3.225), lo - 0.125 * IN); box(s0, s1, 63.1, 66.5, lo - 0.125 * IN, lo, ALU, 'closure', '1/8" formed aluminum closure (sections A, F)'); }
      if (hi < HEAD - 0.3 * IN) { panel(hi + 0.125 * IN, HEAD - 0.125 * IN); box(s0, s1, 63.1, 66.5, hi, hi + 0.125 * IN, ALU, 'closure', '1/8" formed aluminum closure (sections A, F)'); }
      const f = 0.75 * IN, scr = 'aluminum bird screen\'s frame behind the active louvres (section A; its cloth to come with the textures)';
      box(s0, s1, 63.1, 63.6, lo, lo + f, ALU, 'screen', scr); box(s0, s1, 63.1, 63.6, hi - f, hi, ALU, 'screen', scr); box(s0, s0 + f, 63.1, 63.6, lo + f, hi - f, ALU, 'screen', scr); box(s1 - f, s1, 63.1, 63.6, lo + f, hi - f, ALU, 'screen', scr);
    }
    // nobody walks through the louvres: one plain body in their depth
    const h = [end, (HEAD - SILL) / 2, 1.5 * IN];
    w.solid({ c: at(0, (SILL + HEAD) / 2, 61), h: u[0] ? [h[0], h[1], h[2]] : [h[2], h[1], h[0]], mat: ALU, src: `${src0}: the louvre wall (what one walks against)`, tag: 'arch:f7:louvre:body', faces: 0, occluder: false, collide: true });
  }
  return { notes: [`Floors 7 - 8: the louvre walls (A-AB-313, 314): 4 x ${N + 1} mullions, ${bays} bays, ${active} of them with active louvres, ${br} brackets (${w.solids.length - n0} solids)`] };
}
