// THE SEATS ON THE PERIMETER COLUMNS' PLAZA SIDE, both towers (Tower A v2.14.6, B v2.14.7; the user's item 3: "pre-installed brackets").
// The column schedules 1-A2-2 .. 5, 7 and 8 name for each column a detail on its tower side ("TWR": the floors' connections, src/building/framing.ts) and one on its plaza side
// ("PLZ": here), for the sub-grade floors and the plaza round the tower.  Those are not modelled: what was welded to the columns in the shop is built, what came with the beams
// (their bolts, the top clips) is not.  Data: data/tower_a/plaza_seats.json (tools/plans/plaza_seats.py).
// Details, Drawing Book 1:
//   1-AB3-51 (P02), 54 (P05), 55 (P06), 56 (P07), 57 (P08), 58.2 (P09C), 60 (plans P10 .. P17), 60.2 (P10 .. P13), 60.4 / 61 (P20; 61 draws the family's elevation), 62 (P21 .. 26),
//   63 (P30, 31), 64 (P35), 65 .. 65.3 (P40, 41), 66 (P42).
// Not in any folder (ASSUMED after the nearest sheet): 50 (P01) and 52 (P03): the L 4 x 3 x 3/8 x 1'-0" which 51 and 54 take from them ("section A-A, 1-AB3-50", "section B-B,
//   1-AB3-52"); 53 (P04E) and 58 (P09A, B): the pair of angles of P06A; 60.3 (sizes of P14 .. P17): P11's.
// P02 (El 253, walls 200 and 300) stands in src/building/framing.ts with the channel it holds, only at the columns SA-3's tags point to (RULES 103).
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { polyPlate } from '../gen/plate';
import { B1, type Box, type F, IN, MAT, NO, S_COL, seatKit } from './seat_kit';
import plzA from '../../data/tower_a/plaza_seats.json';
import seatsB from '../../data/tower_b/seats.json';

export function buildPlazaSeats(w: World, T: 'A' | 'B' = 'A'): { notes: string[] } {
  const K = seatKit(w, T), { WALLS, X3, UP, DN, neg, pt, box, bead, hit, stand, angle43, tab, pair, bracket, teeSeat, chanSeat, miss, taken } = K, by = new Map<string, number>();
  const SEATS = (T === 'A' ? plzA.seats : seatsB.plz) as Record<string, Record<string, string>>, TP = T === 'A' ? 'str:plz' : 'str:plzB';
  for (const [col, seats] of Object.entries(SEATS)) {
    const W = WALLS[col[0]], i = NO.indexOf(col.slice(1)), s0 = S_COL[i], corner = i === 0 || i === 20, o = W.p(s0), hw = corner ? 9.375 : 16;
    const neg2 = (d: [number, number]): [number, number] => [-d[0], -d[1]];
    const front: F = { o, a: W.u, v: W.n };                                                     // the plaza face: a toward the wall's x59, v outward
    const side = (sg: number): F => ({ o, a: W.n, v: sg > 0 ? W.u : neg2(W.u) });               // a side of the column: a outward, v along the wall
    for (const [ref, det] of Object.entries(seats)) {
      if (det.startsWith('P02')) { if (det === 'P02C') angle43(side(1), 0, hw, 253 - 11 / 12, `${B1} 1-AB3-51: column ${col}${T}, detail P02C ("P02C only")`, `${TP}:${col}:${ref}`); continue; }
      const El = +ref, tag = `${TP}:${col}:${ref}`, sh = (no: string, more = '') => `${B1} 1-AB3-${no}: column ${col}${T} (1-${T}2-${El === 332 ? (col[0] < '3' ? 7 : 8) : +col[0] + 1}), El ${ref} plaza side, detail ${det}${more}`;
      const dO = El > 317.5 && corner ? 7 : 13.5, before = K.count();
      const k = det.slice(0, 3), v = det[3];
      if (k === 'P01') angle43(front, 0, dO, 253 - 11 / 12, sh('51', ' (its own sheet, 1-AB3-50, is missing: the angle 51 takes from it, 11" under the reference level as P08\'s: ASSUMED)'), tag);
      else if (k === 'P03') angle43(front, 0, dO, 274 - 11 / 12, sh('54', ' (its own sheet, 1-AB3-52, is missing: the angle 54 takes from it, 11" under the reference level, the slab\'s underside there (8-AB4-11.1), as P08\'s: ASSUMED)'), tag);
      else if (k === 'P05') {
        const a = v === 'C' ? 1.5 : 0, f = v === 'C' ? side(-1) : front, top = 274 - (v === 'C' ? 6 : 7) / 12;
        tab(f, a - 0.46, v === 'C' ? hw : dO, top, 12, sh('54'), tag);
        for (const g of v === 'C' ? [front, side(1)] : [side(-1), side(1)]) angle43(g, 0, g === front ? dO : hw, 274 - 11 / 12, sh('54', ', "section B-B, 1-AB3-52" (that sheet is missing: at the slab\'s underside, 11" down, ASSUMED)'), tag);
      } else if (k === 'P07') {   // 101's at El 284 falls on the corner channel E's top flange (1-A2-43): cut to 10 3/8", between its flanges (ASSUMED)
        const cut = det === 'P07A' && col === '101' ? 1.625 : 0;
        tab(side(-1), 1.5 - 0.51, hw, El - (6 + cut) / 12, 12 - cut, sh('56', cut ? ' (cut to 10 3/8", clear of the corner channel\'s flange: ASSUMED)' : ''), tag);
      }
      else if (det === 'P06A') pair(front, 0, dO, 0.305 / 2, [5, 3.5, 0.375], El - 6 / 12, 12, 5 / 16, sh('55'), tag);
      else if (det === 'P06E') pair(front, -32.75, dO, 0.25 / 2, [5, 3.5, 0.375], El - 6 / 12, 12, 5 / 16, sh('55', ' ("revision after fabrication: remove detail & relocate": where the sheet has it)'), tag);
      else if (det === 'P06F') pair(front, 14, dO, 0.512 / 2, [6, 3.5, 0.5], El - 6.75 / 12, 13.5, 7 / 16, sh('55'), tag);
      else if (det === 'P06D') teeSeat(sh('55'), tag, side(-1), El);
      else if (det === 'P04E') pair(front, 0, dO, 0.39 / 2, [5, 3.5, 0.375], El - 6 / 12, 12, 5 / 16, sh('55', ' (its own sheet, 1-AB3-53, is missing: after P06A, the same column one level down: ASSUMED)'), tag);
      else if (det === 'P09A') teeSeat(sh('55', ' (its own sheet, 1-AB3-58, is missing: after P06D, the same column\'s one level down: ASSUMED)'), tag, side(-1), El);
      else if (k === 'P09') pair(front, 0, dO, 0.39 / 2, [5, 3.5, 0.375], El - 6 / 12, 12, 5 / 16, sh('55', ' (its own sheet, 1-AB3-58 / 58.1, is missing: after P06A: ASSUMED)'), tag);
      // ---- Tower B's variants (v2.14.7): 1-AB3-60.5 (plans), 60.2 (P10B), 60.9 (P11W - Y), 60.4 (P20D, E), 63 (P30B, C, P31F - H); 60.6 (P10C, D, P11E - V) and 60.7, 60.8 (P18) are missing
      else if (k === 'P10' && v !== 'A') bracket(front, v === 'D' ? -8 : -6, dO, 310 - (11 + 15.85) / 12, { A: 12, B: 6, C: 1.75, P: 0.5, Q: 0.5 }, sh('60.5, 60.2, 61', v === 'B' ? '' : ' (its sizes were on 1-AB3-60.6, missing: P10B\'s, ASSUMED)'), tag);
      else if (k === 'P18') bracket(front, 0, dO, 310 - (11 + 15.85) / 12, { A: 12, B: 6, C: 1.75, P: 0.5, Q: 0.5 }, sh('60.5, 61', ' (its sheets, 1-AB3-60.7 and 60.8, are missing: as P11R, on the column\'s centre line: ASSUMED)'), tag);
      else if (k === 'P11' && v > 'C') {
        const at = ({ E: -66, F: -62, G: -58, H: -6, J: -19, K: -21, M: -24, W: -30, N: -6, X: -6, P: -12, Q: -18, V: 6, Y: 15 } as Record<string, number>)[v] ?? 0, x = v === 'X';
        bracket(front, at, dO, 310 - (11 + 15.86) / 12, x ? { A: 14, B: 6, C: 2.75, P: 0.75, Q: 0.75, w: 3 / 8 } : { A: 12, B: 6, C: 1.75, P: 0.5, Q: 0.5 }, sh('60.5, 60.9, 61', 'WXY'.includes(v) ? '' : ' (its sizes were on 1-AB3-60.6, missing: P11W\'s, ASSUMED)'), tag);
        if (v === 'S') bracket(front, -54, dO, 310 - (11 + 15.375) / 12, { A: 18, B: 9, C: 2.75, P: 0.75, Q: 0.75, w: 1 / 2 }, sh('60.5, 63', ' and P31F beside it'), tag);
      } else if (det === 'P20D') bracket(side(-1), 7.5, hw, 310 - (15 + 18) / 12, { A: 14, B: 7, C: 1.75, P: 0.5, Q: 0.5 }, sh('60.4, 61'), tag);
      else if (det === 'P20E') bracket(side(1), 6, hw, 310 - (23 + 26) / 12, { A: 22, B: 9, C: 2.75, P: 1, Q: 1, w: 1 / 2 }, sh('60.4, 61'), tag);
      else if (k === 'P10') bracket(front, 4.5, dO, 310 - (21 + 13.86) / 12, { A: 15, B: 8, C: 1.75, P: 0.5, Q: 0.5 }, sh('60, 60.2, 61'), tag);
      else if (k === 'P11') { const c = v === 'C'; bracket(front, c ? -58.5 : v === 'B' ? 66 : -54, dO, 310 - (6 + 20.82) / 12, { A: c ? 13 : 12, B: 6, C: 1.75, P: c ? 0.5 : 9 / 16, Q: c ? 0.5 : 9 / 16 }, sh('60, 60.2, 61'), tag); }
      else if (k === 'P12' || k === 'P13') {
        for (const a of det === 'P12B' ? [-54, 6] : [k === 'P13' ? -14 : 6]) bracket(front, a, dO, 310 - (6 + 21.14) / 12, { A: 10, B: 5, C: 2.75, P: 9 / 16, Q: 9 / 16 }, sh('60, 60.2, 61'), tag);
        if (k === 'P13') bracket(side(1), 4.3125, hw, 310 - (11 + 15.85) / 12, { A: 12, B: 7, C: 1.75, P: 0.5, Q: 0.5 }, sh('60, 60.4, 61', ' ("for conn. see P20B")'), tag);
      } else if (['P14', 'P15', 'P16', 'P17'].includes(k)) {
        const z = { A: 12, B: 6, C: 1.75, P: 9 / 16, Q: 9 / 16 }, top = 310 - (6 + 20.82) / 12, m = ' (its sizes were on 1-AB3-60.3, missing: P11\'s, ASSUMED)';
        if (k === 'P17') bracket(side(1), 5, hw, top, z, sh('60, 61', m), tag);
        else bracket(front, det === 'P14B' ? 6 : det === 'P14C' ? 5.375 : k === 'P15' ? -6 : 0, dO, top, z, sh('60, 61', m), tag);
        if (k === 'P15') chanSeat(side(1), sh('58.2', ' ("see P09C")'), tag);
      } else if (k === 'P20') bracket(front, 0, dO, 310 - (15.25 + 14) / 12, { A: 15, B: 8, C: 1.75, P: 0.5, Q: 0.5 }, sh('60.4, 61'), tag);
      else if (/P2[1-6]/.test(k)) {
        const [X, a, d] = ({ P21A: [31, 60, 18.12], P22A: [25, 30, 23.55], P22B: [25, 0, 18.12], P23A: [25, -26, 18.12], P24A: [23, 60, 18.12], P25A: [23, 30, 18.12], P26A: [21, 0, 18.12] } as Record<string, number[]>)[det];
        bracket(front, a, dO, 310 - (X + d) / 12, { A: 11, B: 5, C: 1.75, P: 9 / 16, Q: 9 / 16 }, sh('62'), tag);
      } else if (k === 'P30' || k === 'P31') {
        const [a, A, B, t, E] = ({ P30A: [14, 19, 8, 0.75, 0], P31A: [-48, 18, 9, 0.75, 0], P31B: [-30, 18, 9, 0.75, 0], P31C: [-12, 20, 10, 0.75, 9], P31D: [54, 20, 10, 0.75, 9], P31E: [-44.75, 20, 8, 15 / 16, 9],
          P30B: [6, 22.125, 9, 1.125, 9], P30C: [6, 18, 9, 0.75, 0], P31G: [1, 18, 9, 0.75, 0], P31H: [0, 18, 8, 0.75, 0] } as Record<string, number[]>)[det];
        const XC = ({ P30B: 45, P30C: 26.375, P31G: 26.375, P31H: 35 } as Record<string, number>)[det] ?? 29;      // Dim. X + Dim. C: the seat's top under El 310
        bracket(front, a, dO, 310 - XC / 12, { A, B, C: 2.75, P: t, Q: t, E: E || undefined, w: det === 'P30A' || 'EH'.includes(v) ? 3 / 8 : 1 / 2, w1: det === 'P30B' ? 5 / 8 : undefined }, sh('63'), tag);
        if (k === 'P30') bracket(side(-1), 3.5, hw, 310 - (9 + 15.85) / 12, { A: 13, B: 7, C: 1.75, P: 0.5, Q: 0.5 }, sh('63, 60.4, 61', ' ("see det. P20C")'), tag);
      } else if (k === 'P35') pair(front, -54, dO, 0.83 / 2 + 1 / 16, [6, 3, 0.375], 310 - 10 / 12, 31, 5 / 16, sh('64'), tag);
      else if (k === 'P40' || k === 'P41') {
        const [P, Q, A, B, C, D, top] = ({ A: [3 / 8, 17 / 16, 4, 5, 5, 2.5, 311 + 8.5 / 12], B: [3 / 8, 17 / 16, 4, 5, 5, 2.5, 313 + 1 / 12], C: [3 / 8, 17 / 16, 4, 5, 5, 2.5, 317 + 2.5 / 12], D: [3 / 8, 17 / 16, 4, 5, 5, 2.5, 318 + 7 / 12],
          E: [3 / 8, 17 / 16, 4, 5, 5, 2.5, 322 + 8.5 / 12], F: [3 / 8, 17 / 16, 4, 5, 5, 2.5, 324 + 1 / 12], G: [3 / 8, 17 / 16, 4, 5, 5, 2.5, 328 + 2.5 / 12], H: [0.5, 1.75, 6.5, 5.5, 6, 3.25, 329 + 0.25 / 12], J: [0.5, 1.75, 8, 6.5, 6, 3, 328 + 3.125 / 12],
          K: [0.5, 1.75, 9, 6.5, 6, 3, 329 + 0.5 / 12], P41A: [0.5, 1.75, 8, 6, 6, 3, 329 + 3 / 12], P41B: [0.5, 1.75, 10, 8, 7, 2.5, 329 + 1 / 12],
          P41C: [0.5, 1.75, 6.5, 5.5, 6, 3.25, 329 + 3.625 / 12], P41D: [0.5, 1.75, 8, 6.5, 6, 3, 328 + 5.75 / 12] } as Record<string, number[]>)[k === 'P41' ? det : v];
        const a = det === 'P41B' ? 42 : 0, f0 = det === 'P41B' ? 1 : dO, src = sh(`65, 65.${'ABCDEF'.includes(v) && k === 'P40' ? 1 : 'CD'.includes(v) ? 3 : 2}`), q = Q * IN;
        const pr = (z: number): Box[] => [[a - C, a + C, z, z + B, top - q, top]];
        const z = stand(front, f0, pr); if (z === null) { miss.push(`${col} ${det}`); continue; }
        box(front, [a - C, a + C, z, z + B, top - q, top], `${src}: seat PL ${2 * C}" x ${B}" x ${Q}", its top at El ${top.toFixed(3)}`, tag); K.add();
        for (const sg of [-1, 1]) {
          const a0 = a + sg * D, a1 = a + sg * (D - P);
          box(front, [Math.min(a0, a1), Math.max(a0, a1), z, z + B, top - q - A * IN, top - q], `${src}: PL ${P}" x ${A}" x ${B}" under it`, tag);
          const ws = k === 'P40' && 'ABCDEFG'.includes(v) ? 5 / 16 : 3 / 8;
          bead(pt(front, a0, z + B / 2, top - q), sg > 0 ? X3(front.a) : neg(X3(front.a)), DN, ws, B * IN, `${src}: weld 2, ${ws}" fillet`, `${tag}:weld`);
          bead(pt(front, a1, z + B / 2, top - q), sg > 0 ? neg(X3(front.a)) : X3(front.a), DN, ws, B * IN, `${src}: weld 2, ${ws}" fillet`, `${tag}:weld`);
          bead(pt(front, a + sg * C, z, top - q / 2), sg > 0 ? X3(front.a) : neg(X3(front.a)), X3(front.v), 0.5, q, `${src}: weld 1, 1/2" fillet`, `${tag}:weld`);
        }
        bead(pt(front, a, z, top), X3(front.v), UP, 0.5, 2 * C * IN, `${src}: weld 1, 1/2" fillet`, `${tag}:weld`);
        if (det === 'P41B') for (const sg of [-1, 1]) {   // the spandrel's stiffeners behind the seat, on its tower side, between its flanges
          const a0 = a + sg * D, a1 = a + sg * (D - 3 / 8), b: Box = [Math.min(a0, a1), Math.max(a0, a1), -6, -1, 327 + 2 / 12, 331.5 - 2 / 12];
          if (hit(front, b)) miss.push(`${col} P41B's stiffener`); else box(front, b, `${src}: 3/8" stiffener PL behind the seat, between the spandrel's flanges`, tag);
        }
      } else if (k === 'P42') {
        const top = v === 'C' ? 329 + 5 / 12 : v === 'E' ? 329 + 3.625 / 12 : v === 'F' ? 328 + 5.75 / 12 : 328 + 9.125 / 12, B = v === 'C' ? 6 : 8, src = sh('66'), f = front, b0 = top - 14.75 * IN;
        box(f, [-hw, hw, dO, dO + B, top - 0.75 * IN, top], `${src}: seat PL 3/4" x 1'-6 3/4" x ${B}"`, tag); K.add();
        box(f, [-9 / 32, 9 / 32, dO, dO + B, b0, top - 0.75 * IN], `${src}: PL 9/16" x 14" under it`, tag);
        box(f, [-hw, hw, dO, dO + B, b0 - IN, b0], `${src}: bottom PL 1" x 1'-6 3/4" x ${B}"`, tag);
        for (const sg of [-1, 1]) box(f, [Math.min(sg * hw, sg * (hw + 0.625)), Math.max(sg * hw, sg * (hw + 0.625)), dO - 5, dO + B, top - 1.875 * IN, top + 1.125 * IN], `${src}: bar 3" x 5/8" along the seat's end and 5" back on the column's side`, tag);
        bead(pt(f, 0, dO, top), X3(f.v), UP, 0.25, 2 * hw * IN, `${src}: 1/4" fillet`, `${tag}:weld`);
        for (const sg of [-1, 1]) {
          const A: V3 = sg > 0 ? X3(f.a) : neg(X3(f.a));
          bead(pt(f, sg * 9 / 32, dO, (b0 + top - 0.75 * IN) / 2), A, X3(f.v), 5 / 16, 14 * IN, `${src}: 5/16" fillet`, `${tag}:weld`);
          bead(pt(f, sg * 9 / 32, dO + 5 / 16 + (B - 5 / 16) / 2, top - 0.75 * IN), A, DN, 0.25, (B - 5 / 16) * IN, `${src}: 1/4" fillet`, `${tag}:weld`);
          bead(pt(f, sg * 9 / 32, dO + 5 / 16 + (B - 5 / 16) / 2, b0), A, UP, 5 / 16, (B - 5 / 16) * IN, `${src}: 5/16" fillet`, `${tag}:weld`);
        }
      } else if (k !== 'P08') throw new Error(`plaza seat ${det} at ${col}`);
      if (K.count() > before) by.set(k, (by.get(k) ?? 0) + K.count() - before);
    }
  }
  // ---------------------------------------------------------------- column 459, tower side, El 253: 1-A2-5 names the seat 753A there too, and SA-3 rev 7 has no beam on it: the empty seat, at the height of
  // its neighbour 457's (under an 8B13 at El 250'-2"); 6-AB1-251: L 8 x 8 x 3/4 x 0'-8"
  if (T === 'A') {
    const W = WALLS['4'], f: F = { o: W.p(S_COL[20]), a: W.u, v: [-W.n[0], -W.n[1]] }, e = 250 + 2 / 12 - 8 * IN, tag = 'str:plz:459:253:twr';
    const src = `${B1} 1-A2-5 and Drawing Book 6 6-AB1-251: column 459A, El 253 tower side, detail 753A: seat L 8 x 8 x 3/4 x 0'-8" (no beam on it on SA-3 rev 7; its height as 457's, ASSUMED)`;
    const z = stand(f, 13.5, v => [[-4, 4, v, v + 8, e - 0.75 * IN, e], [-4, 4, v, v + 0.75, e - 8 * IN, e]]);
    if (z === null) miss.push('459 753A'); else {
      box(f, [-4, 4, z, z + 8, e - 0.75 * IN, e], src, tag); box(f, [-4, 4, z, z + 0.75, e - 8 * IN, e - 0.75 * IN], src, tag);
      for (const sg of [-1, 1]) bead(pt(f, sg * 4, z, e - 4 * IN), sg > 0 ? X3(f.a) : neg(X3(f.a)), X3(f.v), 5 / 16, 8 * IN, `${src}: fillet (its size ASSUMED)`, `${tag}:weld`);
    }
  }
  // ---------------------------------------------------------------- P08: L 2 x 2 x 5/16 continuous along the D struts' plaza plate, its heel 11" under El 294, 2" off the strut's field splices
  let feet = 0;
  for (const wl of ['1', '3', '4']) {
    const has = NO.map(c => /^P0(8|7B)/.test(SEATS[wl + c]?.['294'] ?? '')), W = WALLS[wl], f: F = { o: W.p(0), a: W.u, v: W.n };
    for (let p = 0; p < 20; p += 4) {
      let a = -1;
      for (let i = p; i <= p + 4; i++) {
        const on = i < p + 4 && (has[i] || has[i + 1]);
        if (on && a < 0) a = i;
        if (!on && a >= 0) {
          const e = 294 - 11 / 12, z = 15, src = `${B1} 1-AB3-57: L 2 x 2 x 5/16 continuous on the D strut's plaza plate, columns ${wl}${NO[a]} - ${wl}${NO[i]} (details P08A / B, P07B), 2" clear of the strut's field splices`, tag = `${TP}:${wl}${NO[a]}:294`;
          let runs: [number, number][] = [[S_COL[a] * 12 + 2, S_COL[i] * 12 - 2]];
          for (const [q0, q1] of taken[wl] ?? []) runs = runs.flatMap(([r0, r1]) => (q1 <= r0 || q0 >= r1 ? [[r0, r1]] : [[r0, q0], [q1, r1]].filter(([p0, p1]) => p1 - p0 > 6)) as [number, number][]);
          // Tower B's truss 312 - 321 is thicker than the struts: there the angle is on its face, panel by panel
          const on: [number, number, number][] = runs.flatMap(([x0, x1]) => {
            if (T === 'A' || !hit(f, [x0, x1, z, z + 2, e, e + 2 * IN])) return [[x0, x1, z]] as [number, number, number][];
            const cut = [x0, ...S_COL.map(s => s * 12).filter(s => s > x0 + 20 && s < x1 - 20), x1], q: [number, number, number][] = [];
            for (let j = 0; j + 1 < cut.length; j++) {
              const zz = hit(f, [cut[j], cut[j + 1], z, z + 2, e, e + 2 * IN]) ? stand(f, z, v => [[cut[j], cut[j + 1], v, v + 2, e, e + 2 * IN]]) : z;
              if (zz === null) miss.push(`${wl}${NO[a]} P08`); else if (q.length && Math.abs(q[q.length - 1][2] - zz) < 1e-3) q[q.length - 1][1] = cut[j + 1]; else q.push([cut[j], cut[j + 1], zz]);
            }
            return q;
          });
          for (const [x0, x1, z] of on) {
            box(f, [x0, x1, z, z + 2, e, e + 5 / 16 * IN], src, tag); box(f, [x0, x1, z, z + 5 / 16, e + 5 / 16 * IN, e + 2 * IN], src, tag);
            bead(pt(f, (x0 + x1) / 2, z, e), X3(f.v), DN, 0.25, (x1 - x0) * IN, `${src}: 1/4" fillet`, `${tag}:weld`); bead(pt(f, (x0 + x1) / 2, z, e + 2 * IN), X3(f.v), UP, 0.25, (x1 - x0) * IN, `${src}: 1/4" fillet`, `${tag}:weld`);
            feet += (x1 - x0) / 12;
          }
          a = -1;
        }
      }
    }
  }
  return { notes: [`Tower ${T}: ${K.count()} seats on the perimeter columns' plaza side (${[...by].sort().map(([k, c]) => `${k} ${c}`).join(', ')}) and ${feet.toFixed(0)} ft of L 2 x 2 (P08)${miss.length ? `; no room for ${miss.join(', ')}` : ''}`] };
}
