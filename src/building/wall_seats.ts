// THE PERIMETER COLUMNS' BRACKETS ON THE TOWER SIDE (v2.14.6, 7: the user's items 3 and 4), docs/readings/wall_column_seats.md.
//  1. Both towers, El 264: on both SIDES of every column, under the 15" slab's edge between the columns (sections a-a and b-b of 1-AB3-1 and 1-AB3-2):
//     a-a  L 8 x 6 x 7/8 x 1'-6", the 8" leg out (733, 738, 780, 781, and 736 where no brace "G" runs);  b-b  PL 3/4 on two PL 1/2, 10" apart (734, 735, 737, and 736 at a brace).
//  2. Tower B: the seats for its sub-grade floors, El 253 - 310 (1-AB3-1 .. 18.2, 41, 42; Book 6 6-AB1-240 .. 272) by the column schedules 1-B2-2 .. 5.  Tower B's floors are not
//     modelled: what was welded to the columns in the shop is built, what came with the beams (bolts, shims, top clips) is not.  Its floor plans are not in the collection: each
//     beam's depth, which sets its seat's height, is the one Tower A has on the same detail (ASSUMED).
//  3. Tower B, Floor 2 (El 332): each of the 84 columns names the detail Tower A's has: the pieces welded to Tower A's columns (ledges, seats, tabs, ties, stiffeners, haunches), turned.
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { polyPlate, type P2 } from '../gen/plate';
import { stud } from './framing';
import { B1, type F, IN, MAT, NO, S_COL, type SeatKit, seatKit } from './seat_kit';
import wallA from '../../data/tower_a/wall_seats.json';
import seatsB from '../../data/tower_b/seats.json';

type Twr = Record<string, Record<string, string>>;
const hwOf = (i: number) => (i === 0 || i === 20 ? 9.375 : 16);

/** 1. the brackets on the columns' sides at El 264 */
export function buildSideBrackets(w: World, T: 'A' | 'B'): { notes: string[] } {
  const K = seatKit(w, T), { WALLS, X3, UP, DN, neg, pt, box, bead, hit, stand } = K, e = 264 - 15 / 12;
  const twr = (T === 'A' ? wallA.twr : seatsB.twr) as Twr, TP = T === 'A' ? 'str:wls' : 'str:wlsB'; let na = 0, nb = 0, ns = 0; const miss: string[] = [];
  // 1-AB3-1's slide plates (contract 226.00), and 736B / D's "no angle on truss side of col.": the trusses stand between the pairs 227 - 236, 424 - 433, 248 - 254, 406 - 412 (ASSUMED from the pairs)
  const slides = (c: number) => (T === 'A' ? c === 159 || c === 201 : (c >= 148 && c <= 159) || (c >= 201 && c <= 259) || (c >= 301 && c <= 312) || (c >= 401 && c <= 445));
  const truss: Record<string, number> = { 227: 1, 236: -1, 424: 1, 433: -1, 248: 1, 254: -1, 406: 1, 412: -1 };
  for (const [col, seats] of Object.entries(twr)) {
    const det = seats['264']; if (!det) continue;
    const W = WALLS[col[0]], i = NO.indexOf(col.slice(1)), o = W.p(S_COL[i]), hw = hwOf(i), k = det.slice(0, 3), tag = `${TP}:${col}:264`;
    for (const sg of [-1, 1]) {
      if (T === 'B' && (det === '736B' || det === '736D') && truss[col] === sg) continue;
      const f: F = { o, a: W.n, v: sg > 0 ? W.u : [-W.u[0], -W.u[1]] };
      // a brace of the strut "G" (El 264) comes down on this side: its web within 2 ft of the column over the slab
      const brace = k === '736' && hit(f, [-1, 1, hw + 6, hw + 30, 264, 266]);
      const bb = k === '734' || k === '735' || k === '737' || brace, src = `${B1} ${bb ? '1-AB3-2 section b-b' : '1-AB3-1 section a-a'}: column ${col}${T} (1-${T}2-${+col[0] + 1}), El 264, detail ${det}`;
      let z: number | null, A = 9;
      if (bb) {
        z = stand(f, hw, v => [[-9, 9, v, v + 12, e - 0.75 * IN, e], [-5.25, -4.75, v, v + 5, e - IN, e - 0.75 * IN], [4.75, 5.25, v, v + 5, e - IN, e - 0.75 * IN]]);
        if (z === null) { miss.push(`${col} ${sg > 0 ? 'right' : 'left'}`); continue; }
        box(f, [-9, 9, z, z + 12, e - 0.75 * IN, e], `${src}: PL 3/4" x 1'-0" x 1'-6", its top 1'-3" under El 264, C.P. to the column's side`, tag);
        for (const a of [-5, 5]) {
          // (cut short over a brace that meets the column under it: ASSUMED)
          const zb = z, D = [12, 10, 8, 6, 5, 4, 3].find(D => !hit(f, [a - 0.25, a + 0.25, zb, zb + 6, e - D * IN, e - 0.75 * IN]) && !hit(f, [a - 0.25, a + 0.25, zb + 6, zb + 12, e - Math.min(D, 9) * IN, e - 0.75 * IN])) ?? 2;
          polyPlate(w, pt(f, a, z, e), X3(f.v), UP, [[0, -D * IN], [12 * IN, -Math.min(D, 6) * IN], [12 * IN, -0.75 * IN], [0, -0.75 * IN]], 0.5 * IN, { mat: MAT, src: `${src}: PL 1/2" under it, ${D === 12 ? '1\'-0" high at the column, 6" at its end, C.P.' : `cut to ${D}" over the brace (ASSUMED)`}`, tag });
        }
        nb++;
      } else {
        // beside the corner channel the angle is narrower than drawn where the channel's web takes the face (the channel is let in between column and angle otherwise)
        for (z = null; z === null && A >= 4; A -= 1) z = stand(f, hw, v => [[-A, A, v, v + 8, e - 7 / 8 * IN, e], [-A, A, v, v + 7 / 8, e - 6 * IN, e - 7 / 8 * IN]]);
        if (z === null) { miss.push(`${col} ${sg > 0 ? 'right' : 'left'}`); continue; } A += 1;
        const s = `${src}: L 8 x 6 x 7/8 x 1'-6", the 8" leg out, its top 1'-3" under El 264${A < 9 ? ` (cut to ${2 * A}" beside the corner channel: ASSUMED)` : ''}`;
        box(f, [-A, A, z, z + 8, e - 7 / 8 * IN, e], s, tag); box(f, [-A, A, z, z + 7 / 8, e - 6 * IN, e - 7 / 8 * IN], s, tag);
        for (const q of [-1, 1]) bead(pt(f, q * A, z, e - 3 * IN), q > 0 ? X3(f.a) : neg(X3(f.a)), X3(f.v), 0.5, 6 * IN, `${src}: 1/2" fillet all round`, `${tag}:weld`);
        bead(pt(f, 0, z, e - 6 * IN), DN, X3(f.v), 0.5, 2 * A * IN, `${src}: 1/2" fillet all round`, `${tag}:weld`);
        na++;
      }
      if (slides(+col)) {
        const s = `${B1} 1-AB3-1 (contract 226.00): column ${col}${T}: slide PL 4 x 3/8 x 1'-8" on the bracket with 3 - 3/4" shear studs (4" high: ASSUMED)`, v0 = z + (bb ? 7 : 3), c = pt(f, 0, v0 + 2, e);
        box(f, [-10, 10, v0, v0 + 4, e, e + 0.375 * IN], s, tag); ns++;
        for (const a of [-7.5, 0, 7.5]) stud(w, { ax: 1, p: [c[0] + f.a[0] * a * IN, c[2] + f.a[1] * a * IN], c0: e + 0.375 * IN, c1: e + 4.375 * IN, d: 0.75, head: [1.25, 0.375], src: s }, MAT, `${tag}:stud`);
      }
    }
  }
  return { notes: [`Tower ${T}: the brackets on the columns' sides under El 264's slab (1-AB3-1, 2): ${na} angles, ${nb} plated ones, ${ns} slide plates${miss.length ? `; no room at ${miss.join(', ')}` : ''}`] };
}

/** beam top under the floor line, inches */
const TOP: Record<string, number> = { 264: 15, 274: 4, 284: 4, 294: 4, 310: 10.5 };
/** seats: P, Q, A (P's height), B (P out), O (Q out), the beam's depth, the plate's own weld 2 */
const SEAT: Record<string, [number, number, number, number, number, number]> = {
  '733A': [0.625, 0.625, 16, 8, 9, 16.35], '733B': [0.75, 0.75, 16, 8, 9, 18.25], '733C': [0.75, 0.75, 18, 8, 9, 18.25], '733D': [0.625, 0.625, 16, 8, 9, 16.35],
  '750A': [0.5, 0.5, 10, 6, 9, 9.9], '750B': [0.5, 0.5, 12, 6, 9, 12.31], '751A': [0.5, 0.5, 10, 4.5, 7.25, 9.9], '751B': [0.5, 0.5, 12, 4.5, 7.25, 12.25], '751C': [1, 1, 14, 6, 7.25, 24],
  '756A': [0.5, 0.5, 10, 5.5, 7.5, 9.9], '756B': [0.625, 0.625, 13, 5.5, 7.5, 12.19], '767A': [0.625, 0.625, 10, 4.5, 7.25, 20.8], '767B': [0.625, 0.625, 11, 4.5, 7.25, 23.9], '767D': [0.75, 0.75, 12, 4.5, 7.25, 20.8],
  '767E': [1, 1, 14, 6, 7.25, 33.2], '768A': [0.5, 0.5, 11, 4.5, 7.25, 13.9], '770A': [0.5, 0.5, 10, 4.5, 7.25, 9.9],
};
/** a detail's letters drawn after another's sizes, its beams' places along the wall (inches, + to the right seen from inside) */
const AS: Record<string, [string, number[]]> = {
  '733D': ['733D', [-6]], '750C': ['750A', [-5]], '751K': ['751A', [-13]], '751N': ['751A', [-5]], '751P': ['751A', [0]], '751Q': ['751A', [0]], '751R': ['751A', [3]], '751D': ['751B', [0]], '751F': ['751B', [0]], '751G': ['751B', [0]],
  '751H': ['751B', [0]], '751M': ['751B', [-8]], '751E': ['751C', [0]], '756C': ['756A', [-13]], '756E': ['756A', [6]], '756F': ['756A', [-5]], '756D': ['756B', [13]], '756G': ['756B', [-6]], '756H': ['756B', [5.5]],
  '767C': ['767A', [6]], '767F': ['767A', [5.5]], '767G': ['767A', [-5.5]], '767N': ['767B', [-6]], '767D': ['767D', [13]], '767H': ['767D', [0]], '767K': ['767D', [-5.5]], '767M': ['767D', [5.5]],
  '768C': ['768A', [-35, 61]], '768D': ['768A', [37]], '770B': ['770A', [6]], '770C': ['770A', [-6]], '770D': ['770A', [1]], '770E': ['770A', [6, 41]],
};
/** tab plates: thickness, bolts high, their pitch, the plate's way out, its places along the wall */
const TAB: Record<string, [number, number, number, number, number[]]> = {
  '734A': [0.625, 4, 3, 7.25, [0]], '734B': [0.75, 4, 3.375, 7.25, [0]], '735A': [0.625, 4, 3, 6, [0]], '735B': [0.75, 4, 3.375, 6, [0]], '735C': [0.875, 5, 3, 6, [0]], '737A': [0.625, 3, 3, 6, [0]], '738A': [0.75, 3, 3, 6, [0]],
  '736A': [0.75, 3, 3, 9, [0]], '736B': [0.75, 5, 3.375, 9, [0]], '736C': [0.75, 5, 3.375, 9, [50]], '736D': [0.75, 4, 3, 9, [0]], '736E': [0.75, 3, 3, 9, [-5.5]], '736F': [0.75, 5, 3.375, 9, [60]], '736G': [0.75, 3, 3, 9, [5.5]], '736H': [0.75, 3, 3, 9, [10.5]], '736I': [0.75, 3, 3, 9, [0.5]],
  '780A': [0.75, 5, 3, 7.5, [0]], '780B': [0.875, 5, 3, 7.5, [0]], '781A': [0.5, 3, 3, 7.5, [0]],
  '761A': [0.687, 2, 3, 6, [0]], '761B': [0.687, 3, 3.375, 6, [0]], '766A': [0.687, 4, 3, 6, [0]],
  '774A': [1, 3, 3, 9.5, [0]], '774B': [0.75, 3.17, 3, 11, [0]], '772A': [0.625, 5, 3, 3.75, [-40, 40]], '772B': [0.625, 6, 3, 3.75, [-5]], '772C': [0.625, 3, 3, 3.75, [-5]],
};
for (const [L, n, p] of [['752A:0 752F:-2 752G:-2 752H:0 757A:0 757D:-3 760A:0 760E:0,40 760P:6 760Q:-5 760S:3 760T:47,-6 760V:-6', 2, 3], ['752B:0 752C:2 752D:-6 752E:13 757B:0 757C:-8 760B:0 760H:-8 760K:-8.5 760M:3 760N:-6 760R:11 760W:6 760Y:13 760D:40,-40 760X:43,-55', 3, 3.375]] as [string, number, number][])
  for (const q of L.split(' ')) { const [d, a] = q.split(':'); TAB[d] = [0.75, n, p, 7.25, a.split(',').map(Number)]; }
/** 772's and 774's lone letters: E as B; F, G have no sheet (ASSUMED as B) */
const SAME: Record<string, string> = { '774E': '774B', '774F': '774B', '774G': '774B', '778A': '778', '778B': '778', '758A': '758', '758B': '758', '783A': '783', '783B': '783' };
/** El 253's beams, each at its own height over El 242 (1-AB3-8, 9, 18.2, 41); 752F as G, 783 between them (ASSUMED) */
const TOP253: Record<string, number> = { '751P': 253 + 1 / 3, '751Q': 253 + 1 / 3, '752F': 253 + 1 / 3, '752G': 253 + 1 / 3, '752H': 253 + 1 / 3, '771E': 252.25, '771G': 252.25, '771H': 252.25, '771F': 253 + 1 / 3, '778B': 252 + 2 / 3 };

/** 2., 3. Tower B's seats on the tower side */
export function buildWallSeatsB(w: World): { notes: string[] } {
  const K = seatKit(w, 'B'), { WALLS, X3, neg, pt, box, bead, stand, bracket, miss } = K, tw = seatsB.twr as Twr, by = new Map<string, number>(); let un = 0;
  for (const [col, seats] of Object.entries(tw)) {
    const W = WALLS[col[0]], i = NO.indexOf(col.slice(1)), o = W.p(S_COL[i]), hw = hwOf(i), cs = i === 0 ? -1 : 1;
    const f: F = { o, a: W.u, v: [-W.n[0], -W.n[1]] }, side = (sg: number): F => ({ o, a: W.n, v: sg > 0 ? W.u : [-W.u[0], -W.u[1]] });
    for (const [lev, det0] of Object.entries(seats)) {
      if (lev === '332') continue;
      const det = SAME[det0] ?? det0, fam = det.slice(0, 3), top = lev === '253' ? TOP253[det0] ?? 252 + 2 / 3 : +lev - TOP[lev] / 12, tag = `str:wlsB:${col}:${lev}`;
      const src = `${B1} 1-B2-${+col[0] + 1} and ${sheet(fam)}: column ${col}B, El ${lev} tower side, detail ${det0}`; let done = true;
      const seat = (key: string, a: number, extra = '') => {
        const [P, Q, A, B, O, d] = SEAT[key];
        bracket(f, a, 13.5, top - d * IN, { A, B, O, P, Q, C: d < 11 ? 1.75 : 2.75, cp: true, w: key === '767E' || key === '751C' ? 3 / 8 : 5 / 16 }, `${src}${extra} (under a ${d.toFixed(1)}" deep beam: ASSUMED after Tower A's)`, tag);
      };
      const tab = (key: string, a: number, dir?: [number, number], extra = '') => {
        const [t, n, p, out] = TAB[key], h = (n - 1) * p + 2.5, e1 = top - 1.75 * IN, e0 = e1 - h * IN;      // the first bolt 3" under the beam's top, 1 1/4" from the plate's end
        const z = stand(f, 13.5, v => [[a - t / 2, a + t / 2, v, v + 1, e0, e1]]); if (z === null) { miss.push(`${col} ${det0}`); return; }
        const s = `${src}${extra}: PL ${t}" x ${out}" x ${h.toFixed(2)}", C.P. to the column (its holes not drawn)`;
        if (!dir) box(f, [a - t / 2, a + t / 2, z, z + out, e0, e1], s, tag);
        else {   // square to a beam that comes in at an angle: a plate along its web, its end cut to the column's face
          const L = Math.hypot(...dir), [c, q] = [dir[0] / L, dir[1] / L], X: V3 = [f.v[0], 0, f.v[1]], Y: V3 = [f.a[0], 0, f.a[1]], g = t / 2 / c;
          polyPlate(w, pt(f, a, z, (e0 + e1) / 2), X, Y, [[0, -g * IN], [out * c * IN, (out * q - g) * IN], [out * c * IN, (out * q + g) * IN], [0, g * IN]] as P2[], h * IN, { mat: MAT, src: `${s}, along the skewed beam's web`, tag });
        }
        K.add();
      };
      /** an angle: level leg lo out, upright leg lu down (or, web: true, the leg out upright beside the beam's web) */
      const angle = (a: number, wd: number, lo: number, lu: number, t: number, el: number, ws: number, what: string) => {
        const z = stand(f, 13.5, v => [[a - wd / 2, a + wd / 2, v, v + t, el - lu * IN, el], [a - wd / 2, a + wd / 2, v, v + lo, el - t * IN, el]]); if (z === null) { miss.push(`${col} ${det0}`); return; }
        box(f, [a - wd / 2, a + wd / 2, z, z + lo, el - t * IN, el], `${src}: ${what}`, tag); box(f, [a - wd / 2, a + wd / 2, z, z + t, el - lu * IN, el - t * IN], `${src}: ${what}`, tag);
        for (const q of [-1, 1]) bead(pt(f, a + q * wd / 2, z, el - lu * IN / 2), q > 0 ? X3(f.a) : neg(X3(f.a)), X3(f.v), ws, lu * IN, `${src}: ${ws}" fillet`, `${tag}:weld`);
        K.add();
      };
      const upAngle = (a: number, lf: number, lo: number, t: number, h: number, e1: number, ws: number, what: string) => {
        const e0 = e1 - h * IN, z = stand(f, 13.5, v => [[a, a + lf, v, v + t, e0, e1], [a, a + t, v, v + lo, e0, e1]]); if (z === null) { miss.push(`${col} ${det0}`); return; }
        box(f, [a, a + t, z, z + lo, e0, e1], `${src}: ${what}`, tag); box(f, [a + t, a + lf, z, z + t, e0, e1], `${src}: ${what}`, tag);
        bead(pt(f, a + lf, z, (e0 + e1) / 2), X3(f.a), X3(f.v), ws, h * IN, `${src}: ${ws}" fillet`, `${tag}:weld`); K.add();
      };
      if (AS[det] || SEAT[det]) {
        const [key, at] = AS[det] ?? [det, [0]]; for (const a of at) seat(key, a);
        if (det === '751D') { TAB['751D'] = [0.75, 3, 3, 7, [15.5]]; tab('751D', 15.5, [23.583, 7.417], ', the skewed beam at the column\'s corner'); }
      } else if (det === '760F' || det === '760G') { TAB[det] = [0.75, 3, 3.375, 7.25, [0]]; tab(det, 0, det === '760F' ? [22.29, 7.083] : [35, 2]); }
      else if (det === '774C' || det === '774D') {
        if (det === '774C') tab('774A', 0); TAB['774D'] = [1.5, 6, 3, 5, [0]];
        tab('774D', det === '774C' ? 45 : 0, [1, 0.48], ` (the skewed beam, 6 - 1 1/8" A490; ${det === '774C' ? 'its place, "see framing plan", and ' : ''}its angle scaled: ASSUMED)`);
      } else if (TAB[det]) for (const a of TAB[det][4]) tab(det, a, undefined, fam === '772' ? ' ("see framing plan": its place scaled, ASSUMED)' : fam === '761' || fam === '766' ? ' (the web of the piece of 12 I 50)' : det0 > '774E' && fam === '774' ? ' (no sheet: as 774B, ASSUMED)' : '');
      else if (fam === '753') angle(0, 8, 8, 8, 0.75, top - 8.12 * IN, 5 / 8, `L 8 x 8 x 3/4 x 0'-8" under an 8" beam`);
      else if (det === '758' || det === '778') angle(0, 6, 4, 6, 0.75, top - 8.12 * IN, det === '758' ? 5 / 8 : 3 / 8, `L 6 x 4 x 3/4 x 0'-6" under an 8" beam (its depth ASSUMED)`);
      else if (fam === '759' || fam === '765' || fam === '769') upAngle(0.15, 3.5, 5, 0.375, 6, top - 1.9 * IN, 5 / 16, `L 5 x 3 1/2 x 3/8 x 0'-6" upright beside the beam's web`);
      else if (fam === '771') {
        const at = ({ B: 3 * cs, C: 3.5 * cs, D: 0, E: 16 - 3 / 8, F: -13, G: -13.5, H: 13.5 } as Record<string, number>)[det[3]] ?? 0, n = det[3] === 'C' ? 3 : 2;
        TAB[det] = [det[3] === 'C' ? 0.5 : 0.375, n, 3, 6.75, [at]]; tab(det, at);
      } else if (det === '773A') { seat('756A', 0, ' ("conn. same as Det. 756A")'); upAngle(36, 3.5, 5, 7 / 16, 8, top - 1.75 * IN, 3 / 8, 'L 5 x 3 1/2 x 7/16 x 0\'-8" on the strut ("see framing plan": its place scaled, ASSUMED)'); }
      else if (det === '773B') for (const a of [-30, 36]) upAngle(a, 3.5, 5, 7 / 16, 12, top - 1.75 * IN, 3 / 8, 'L 5 x 3 1/2 x 7/16 x 1\'-0" on the strut ("see framing plan": its place scaled, ASSUMED)');
      else if (det === '777A') {
        const el = top - 46 * IN; bracket(f, 0, 13.5, el, { A: 24, B: 9, O: 9, P: 1.25, Q: 1.25, C: 3, cp: true, w: 3 / 8 }, `${src} (6-AB1-266; its beam 3'-10" deep, scaled: ASSUMED)`, tag);
        TAB['777A'] = [0.625, 13, 3, 6.5, [0]]; tab('777A', 0, [0.815, -0.58], ', 26 - 3/4", the beam skewed (its angle scaled: ASSUMED)');
      } else if (det === '781B') { SEAT['781B'] = [0.75, 0.75, 16, 6, 6, 27]; seat('781B', 0); upAngle(0.25, 3.5, 4, 0.375, 6, top - 2 * IN, 5 / 16, 'L 4 x 3 1/2 x 3/8 x 0\'-6" beside the web'); }
      else if (det === '779A') {
        tab('752A', -1, undefined, ', "Det. 752A" on the tower side'); const g = side(1), e1 = top - 1.75 * IN;
        for (const [a, b, what] of [[e1 - 5.5 * IN, e1, 'for the piece of 10 B 15 to the beam 3\'-4" off'], [top - 34 * IN, top - 28 * IN, 'for its brace, 2 L 3 1/2 x 2 1/2 x 5/16 (its place scaled: ASSUMED)']] as [number, number, string][]) {
          const z = stand(g, hw, v => [[-0.1875, 0.1875, v, v + 6, a, b]]); if (z === null) { miss.push(`${col} 779A`); continue; }
          box(g, [-0.1875, 0.1875, z, z + 6, a, b], `${src}: PL 3/8" on the column's side ${what}`, tag); K.add();
        }
      } else if (det === '783') {
        const g = side(col.endsWith('01') || col.endsWith('57') ? 1 : -1), e1 = top - 1.25 * IN, z = stand(g, hw, v => [[-13.25, -12.75, v, v + 6, e1 - 5.5 * IN, e1]]);
        if (z === null) miss.push(`${col} 783`); else { box(g, [-13.25, -12.75, z, z + 6, e1 - 5.5 * IN, e1], `${src}: PL 1/2", 2 - 1", for the 8 B 13 between this column and its neighbour (its height ASSUMED)`, tag); K.add(); }
      } else { done = false; un++; miss.push(`${col} ${det0}?`); }
      if (done) by.set(fam, (by.get(fam) ?? 0) + 1);
    }
  }
  // ---------------------------------------------------------------- 3. Floor 2 and Floor 7: Tower A's pieces welded to the wall, turned to Tower B's.  Floor 7's seats (2-AB2-31 .. 33) are
  // named panel by panel on 2-B1-2 .. 13, Level D, exactly as on Tower A's 2-A1-2 .. 13
  const KA = seatKit({ solids: [] } as unknown as World, 'A'), F2 = /\(detail (8[3-7]\d[A-F]) at ([1-4]\d\d)\); (.*)/, F7 = /^Drawing Book 2, 2-AB2-3[123] detail (\w+) at column ([1-4]\d\d)( \(a corner[^)]*\))?;? ?(.*)/; let n2 = 0, n7 = 0; const cols = new Set<string>();
  for (const s of [...w.solids]) {
    const f7 = s.tag.startsWith('str:f7:'); if (!f7 && !s.tag.startsWith('str:f2:')) continue;
    const m = (f7 ? F7 : F2).exec(s.src); if (!m || /^the girder's/.test(m[3]) || (!f7 && ((tw[m[2]] ?? {})['332'] !== m[1] || !welded(s.tag, m[1]))) || (f7 && !/:(seat|angle|gusset|plate)$/.test(s.tag))) continue;
    const a = KA.WALLS[m[2][0]], b = WALLS[m[2][0]], pa = a.p(0), pb = b.p(0);
    const turn = (x: number, z: number): [number, number] => { const p = x * a.u[0] + z * a.u[1], q = x * a.n[0] + z * a.n[1]; return [b.u[0] * p + b.n[0] * q, b.u[1] * p + b.n[1] * q]; };
    const c = turn(s.c[0] - pa[0], s.c[2] - pa[1]), ax = s.basis.map(v => { const t = turn(v[0], v[2]); return [t[0], v[1], t[1]] as V3; }) as [V3, V3, V3];
    w.solid({ c: [pb[0] + c[0], s.c[1], pb[1] + c[1]], h: [...s.h] as V3, axes: ax, cuts: s.cuts.map(q => [...q]) as typeof s.cuts, mat: s.mat, texel: s.texel, collide: s.collide,
      src: f7 ? `Drawing Book 2, 2-B1 (Level D seats) and 2-AB2-31 .. 33, detail ${m[1]} at Tower B's column ${m[2]}, as Tower A's; ${m[4]}` : `Book 6 (detail ${m[1]} at ${m[2]}B, 1-B2-${m[2][0] < '3' ? 7 : 8}: as Tower A's column ${m[2]}); ${m[3]}`, tag: `str:wlsB:${m[2]}:${f7 ? 'f7' : '332'}` });
    if (f7) n7++; else { n2++; cols.add(m[2]); }
  }
  return { notes: [`Tower B: ${K.count()} seats on the columns' tower side, El 253 - 310 (${[...by].sort().map(([k, c]) => `${k} ${c}`).join(', ')}); Floor 2: ${n2} pieces on ${cols.size} columns; Floor 7: ${n7} pieces${miss.length ? `; no room for ${miss.join(', ')}` : ''}${un ? `; ${un} unread` : ''}`] };
}

/** of Floor 2's details, what was welded to the wall in the shop */
function welded(tag: string, det: string) {
  const k = tag.split(':').pop()!;
  if (/^8(39|40|41)/.test(det)) return k === 'haunch';
  return ['ledge', 'stiffener', 'tab', 'tie', 'seat', 'haunch', 'gusset'].includes(k) && !(k === 'gusset' && det.startsWith('842'));
}
function sheet(fam: string) {
  const s: Record<string, string> = { 733: '1-AB3-1', 734: '1-AB3-2', 735: '1-AB3-3', 736: '1-AB3-4, 4.1', 737: '1-AB3-5', 738: '1-AB3-6', 750: '1-AB3-7', 751: '1-AB3-8, 8.1', 752: '1-AB3-9, 9.1', 757: '1-AB3-9, 9.1', 760: '1-AB3-9, 9.1', 753: '1-AB3-10', 756: '1-AB3-13', 758: '1-AB3-14',
    759: '1-AB3-15', 765: '1-AB3-15', 769: '1-AB3-15', 761: '1-AB3-16', 766: '1-AB3-17', 767: '1-AB3-18, 18.1', 768: '1-AB3-18, 18.1', 770: '1-AB3-18, 18.1', 771: '1-AB3-18.2', 772: '6-AB1-261', 773: '6-AB1-262', 774: '6-AB1-263', 777: '6-AB1-266', 778: '1-AB3-41', 779: '1-AB3-42', 780: '6-AB1-269', 781: '6-AB1-270', 783: '6-AB1-272' };
  return s[fam] ?? 'Drawing Book 6';
}
