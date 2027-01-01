// TOWER A, B2 (v2.22.2): the sanctuary for the dead of February 26, 1993, by the perimeter columns 333, 330 and 327 (the survey plan of 2001 names it at these columns; the user's three figures, two of them photographs).
//   Built after the user's word: "ignore the white painted ceiling just keep carpet and curved wall plus the decor/placard"; "center column is the one with the placard".  No sheet gives a size: they are measured off the
//   photographs against the columns' spacing of 10'-0" and the block round them (3'-2"), ASSUMED to the nearest inch or so:
//   the wall       smooth, white, curved toward the core, 5" thick, up to the underside of B1's slab, let in round the two beams' concrete that cross it (v2.22.11, the user: "extend the walls to the underside of the slab above"; till then 8'-1" high, as the photograph has it), from the block of column 333 to the shaft's wall by column 327; radius 12'-6"; an opening 4'-4" by 7'-0" in its middle, no door, no frame
//   inside         the columns' block and the wall between them behind a smooth white lining (column 330's front is 3'-8" wide in the photograph: 3" of furring and board on each side of its block); a dark carpet, out to the wall's face
//   the placard    a gold plate in a black frame, 2'-3" by 1'-9", on column 330 (v2.22.11, the user: "a gold plate, not white"); what it says cannot be read: the plate is left without words
//   the planters   black, 4'-0" by 1'-2", 2'-0" high: one before column 330 with red poinsettias, one in each recess beside it with yellow and orange flowers
import { openLater } from '../gen/openings';
import type { World } from '../world/world';
import { yOf } from '../core/units';
import { Kit } from '../gen/kit';
import type { P2 } from '../gen/plate';
import type { V3 } from '../core/math';

const IN = 1 / 12, FL = 284, ZC = 109.5, RO = 12.5, RI = RO - 5 * IN, H = 8.39, TOP = 9.62 /* (B1's slab, El 293.62) */, BEAMS = [[-10.584, -9.416], [-0.684, 0.684]] /* (their concrete, its underside El 292.4, out to the strut) */, STRUT = 8.1 /* (under the strut over the recesses, which shows) */, DOOR = 7, HW = 26 * IN, XW = -10, XE = 101 * IN;      // (the curve's middle; its two ends; the shaft's wall at x 8.417)
const FUR = 3 * IN, FACE = 102, BACK = 104.834, ZF = FACE - FUR, ZB = BACK - FUR, C330 = 19 * IN + FUR, C333 = 101 * IN - FUR;
/** a small repeatable chance */
const rnd = (seed: number) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
export function buildMemorial(w: World): { notes: string[] } {
  // (v2.22.11: the wall goes up to the slab now: the light conduit LPC-15 runs on through it, b2_wires.json)
  openLater(w, { k: 2, c: [-2.75, yOf(292.135), 0], from: 96.9, to: 97.8, round: { n: 16, r: 0.056 }, on: s => /^arch:b2c:memorial:wall/.test(s.tag) });
  const n0 = w.solids.length, S = 'the memorial to February 26, 1993 (the user\'s figures 43 - 45; sizes ASSUMED, measured off them)', K = new Kit(w, { o: [0, yOf(FL), 0], z: [1, 0, 0], y: [0, 1, 0], d: [0, 0, 1] }, S, 'arch:b2c:memorial'), X: V3 = [1, 0, 0], Z: V3 = [0, 0, 1], UP: V3 = [0, 1, 0], O: V3 = [0, 0, 0];
  const at = (r: number, x: number) => ZC - Math.sqrt(r * r - x * x), flat = (poly: P2[], y0: number, y1: number, mat: string, what: string, tag: string) => K.prism(O, X, Z, UP, poly, y0, y1, mat, what, tag);
  K.collide = true;
  // ---- the curved wall: pieces between lines through the curve's middle; at its ends the block of column 333 (z 102) and the shaft's wall; the jambs square to the opening
  const ang = (x: number, r: number) => Math.asin(x / r), curve = (a: number, b: number, y0: number, y1: number, first: P2[] | null, last: P2[] | null) => {
    const n = Math.max(2, Math.round((b - a) / 0.055)); for (let i = 0; i < n; i++) {
      const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n, L = i === 0 && first ? first : [[RO * Math.sin(p), ZC - RO * Math.cos(p)], [RI * Math.sin(p), ZC - RI * Math.cos(p)]] as P2[], R = i === n - 1 && last ? last : [[RO * Math.sin(q), ZC - RO * Math.cos(q)], [RI * Math.sin(q), ZC - RI * Math.cos(q)]] as P2[];
      const s = flat([L[0], R[0], R[1], L[1]], y0, y1, 'paint', 'the curved wall, smooth and white', 'wall'); s.smooth = (P, N) => { if (Math.abs(N[1]) > 0.1) return null; const l = Math.hypot(P[0], P[2] - ZC), u: V3 = [P[0] / l, 0, (P[2] - ZC) / l], d = u[0] * N[0] + u[2] * N[2]; return Math.abs(d) < 0.98 ? null : [u[0] * Math.sign(d), 0, u[2] * Math.sign(d)]; };
    } };
  const end333 = (r: number): P2 => [-Math.sqrt(r * r - (ZC - FACE) ** 2), FACE], end327 = (r: number): P2 => [XE, at(r, XE)], jamb = (sx: number): P2[] => [[sx * HW, at(RO, HW)], [sx * HW, at(RI, HW)]];
  const w0 = (ang(end333(RO)[0], RO) + ang(end333(RI)[0], RI)) / 2, e0 = (ang(XE, RO) + ang(XE, RI)) / 2, j = (ang(HW, RO) + ang(HW, RI)) / 2;
  curve(w0, -j, 0, H, [end333(RO), end333(RI)], jamb(-1)); curve(j, e0, 0, H, jamb(1), [end327(RO), end327(RI)]); curve(-j, j, DOOR, H, jamb(-1), jamb(1));
  const plumb = (x: number): P2[] => [[x, at(RO, x)], [x, at(RI, x)]], mid = (x: number) => (ang(x, RO) + ang(x, RI)) / 2;
  curve(mid(BEAMS[0][1]), mid(BEAMS[1][0]), H, TOP, plumb(BEAMS[0][1]), plumb(BEAMS[1][0])); curve(mid(BEAMS[1][1]), e0, H, TOP, plumb(BEAMS[1][1]), [end327(RO), end327(RI)]);
  // ---- the lining inside: round column 330, along the wall behind, over the inner sides of 333 and 327 and what is inside of 333's front
  const line = (x0: number, z0: number, x1: number, z1: number, y0 = 0, y1 = STRUT) => K.box(x0, y0, z0, x1, y1, z1, 'paint', 'smooth white lining on 3" of furring', 'lining');
  line(-C330, ZF, C330, FACE, 0, H); line(-C330, ZF, BEAMS[1][0], FACE, H, TOP); line(BEAMS[1][1], ZF, C330, FACE, H, TOP); line(-C330, FACE, -(C330 - FUR), ZB); line(C330 - FUR, FACE, C330, ZB);
  line(-XE, ZB, FUR - C330, BACK); line(C330 - FUR, ZB, XE, BACK); line(-XE, FACE, -C333, ZB);
  const z7 = at(RI - 0.02, C333); flat([[C333, z7], [XE, at(RI - 0.02, XE)], [XE, ZB], [C333, ZB]], 0, STRUT, 'paint', 'smooth white lining on 3" of furring', 'lining');
  const x3 = -Math.sqrt(RI * RI - (ZC - ZF) ** 2); flat([[end333(RI - 0.005)[0], FACE], [x3 + 0.005, ZF], [-C333, ZF], [-C333, FACE]], 0, STRUT, 'paint', 'smooth white lining on 3" of furring', 'lining');
  { const z = 102.2, X3 = BEAMS[0][1];      // (before the strut, up to the slab)
    line(-C330, FACE, -(C330 - FUR), z, STRUT, TOP); line(C330 - FUR, FACE, C330, z, STRUT, TOP); line(-XE, FACE, -C333, z, STRUT, TOP); flat([[X3, FACE], [X3, at(RI - 0.012, X3)], [x3 + 0.012, ZF], [-C333, ZF], [-C333, FACE]], STRUT, TOP, 'paint', 'smooth white lining on 3" of furring', 'lining');
    flat([[C333, z7], [XE, at(RI - 0.02, XE)], [XE, z], [C333, z]], STRUT, TOP, 'paint', 'smooth white lining on 3" of furring', 'lining'); }
  // ---- the carpet
  const T = 0.4 * IN, cw = (poly: P2[]) => { flat(poly, 0, T, 'carpet', 'dark carpet', 'carpet').seams = 63; }, main: P2[] = []; const RC = RI - 0.01, zd = at(RC, HW), arc = (a: number, b: number, n: number) => { for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; main.push([RC * Math.sin(u), ZC - RC * Math.cos(u)]); } }; arc(-Math.asin(Math.sqrt(RC * RC - (ZC - ZF) ** 2) / RC), -ang(HW, RC), 9); arc(ang(HW, RC), ang(C333, RC), 9); main.push([C333, ZF]); cw(main);   // (1/8" clear of the wall's flat pieces)
  { const p: P2[] = []; for (let i = 0; i <= 8; i++) { const x = -HW + 0.005 + (2 * HW - 0.01) * i / 8; p.push([x, at(RO, x)]); } p.push([HW - 0.005, zd], [0.005 - HW, zd]); cw(p); }      // (through the opening, out to the wall's face)
  cw([[-C333, ZF], [-C330, ZF], [-C330, ZB], [-C333, ZB]]); cw([[C330, ZF], [C333, ZF], [C333, ZB], [C330, ZB]]);
  // ---- the placard
  K.collide = false; const yc = 5.5, pw = 13.5 * IN, ph = 10.5 * IN, fr = 0.75 * IN, zf = ZF - 0.875 * IN;
  K.box(-pw, yc + ph - fr, zf, pw, yc + ph, ZF, 'black_paint', 'the placard: its black frame', 'placard'); K.box(-pw, yc - ph, zf, pw, yc - ph + fr, ZF, 'black_paint', 'the placard: its black frame', 'placard');
  for (const s of [-1, 1]) K.box(Math.min(s * pw, s * (pw - fr)), yc - ph + fr, zf, Math.max(s * pw, s * (pw - fr)), yc + ph - fr, ZF, 'black_paint', 'the placard: its black frame', 'placard');
  K.box(-pw + fr, yc - ph + fr, ZF - 0.375 * IN, pw - fr, yc + ph - fr, ZF, 'gold_plate', 'the placard: a gold plate (its words cannot be read in the photographs)', 'placard');
  // ---- the planters and what grows in them
  const planter = (x0: number, x1: number, z0: number, z1: number) => { const t = 0.5 * IN, h = 2 + T, B = (a: number, b: number, c: number, d: number, e: number, f: number, m = 'black_gloss', what = 'a black planter') => K.box(a, b, c, d, e, f, m, what, 'planter'); K.collide = true; B(x0, T, z0, x1, h, z0 + t); B(x0, T, z1 - t, x1, h, z1); B(x0, T, z0 + t, x0 + t, h, z1 - t); B(x1 - t, T, z0 + t, x1, h, z1 - t); B(x0 + t, T, z0 + t, x1 - t, h - 1.5 * IN, z1 - t, 'fill', 'the soil'); K.collide = false; return h - 1.5 * IN; };
  /** a leaf: a thin pointed plate from its stalk's end p, out along the way `a` (round the stalk) and `up` (its slope), l long and b wide */
  const leaf = (p: V3, a: number, up: number, l: number, b: number, mat: string, what: string, tag: string) => { const d: V3 = [Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up)], s: V3 = [-Math.sin(a), 0, Math.cos(a)], n: V3 = [-Math.cos(a) * Math.sin(up), Math.cos(up), -Math.sin(a) * Math.sin(up)]; K.prism(p, d, s, n, [[0, -b * 0.1], [l * 0.42, -b / 2], [l, 0], [l * 0.42, b / 2], [0, b * 0.1]], -0.006 * IN * 3, 0.006 * IN * 3, mat, what, tag); };
  const stalk = (x: number, z: number, y0: number, y1: number, r = 0.14 * IN) => K.turn([x, 0, z], 'y', [[y0, r], [y1, r]], 'leaf_green', 'a stalk', 'plant');
  { const x0 = -2, x1 = 2, z0 = ZF - 16 * IN, z1 = ZF - 2 * IN, y = planter(x0, x1, z0, z1), R = rnd(93);
    for (let i = 0; i < 11; i++) for (let k = 0; k < 3; k++) {
      const x = x0 + 0.24 + (x1 - x0 - 0.48) * (i + (k === 1 ? 0.5 : 0)) / 10.5, z = (z0 + z1) / 2 + (k - 1) * 0.33 + (R() - 0.5) * 0.1, h = 0.62 + R() * 0.36, t = R() * 6.28; stalk(x, z, y, y + h);
      for (let q = 0; q < 6; q++) leaf([x, y + h * (0.42 + 0.07 * q), z], t + q * 2.4, 0.1 - R() * 0.4, 0.27 + R() * 0.08, 0.16, 'leaf_green', 'a poinsettia\'s green leaf', 'plant');
      for (let q = 0; q < 6; q++) leaf([x, y + h, z], t + q * 1.047 + (R() - 0.5) * 0.2, 0.12 + (R() - 0.5) * 0.35, 0.29 + R() * 0.09, 0.17, 'petal_red', 'a poinsettia\'s red bract', 'plant');
      for (let q = 0; q < 5; q++) leaf([x, y + h + 0.03, z], t + 0.5 + q * 1.257, 0.5 + R() * 0.3, 0.17 + R() * 0.05, 0.105, 'petal_red', 'a poinsettia\'s red bract', 'plant');
      K.turn([x, 0, z], 'y', [[y + h + 0.03, 0.03], [y + h + 0.065, 0.018]], 'petal_gold', 'its small yellow flowers', 'plant'); } }
  for (const s of [-1, 1]) { const a = s * 2.95, b = s * 6.95, x0 = Math.min(a, b), x1 = Math.max(a, b), z0 = FACE + 0.3, z1 = z0 + 14 * IN, y = planter(x0, x1, z0, z1), R = rnd(26 + s);
    for (let i = 0; i < 11; i++) for (let k = 0; k < 3; k++) {
      const x = x0 + 0.26 + (x1 - x0 - 0.52) * (i + (k === 1 ? 0.5 : 0)) / 10.5, z = (z0 + z1) / 2 + (k - 1) * 0.32 + (R() - 0.5) * 0.1, h = 0.42 + R() * 0.22, t = R() * 6.28; stalk(x, z, y, y + h);
      for (let q = 0; q < 7; q++) leaf([x, y + h * (0.3 + 0.08 * q), z], t + q * 2.4, 0.35 - R() * 0.4, 0.22 + R() * 0.06, 0.11, 'leaf_green', 'a chrysanthemum\'s leaf', 'plant');
      for (let m = 0; m < 4; m++) { const u = t + m * 1.571, hx = x + Math.cos(u) * 0.11, hz = z + Math.sin(u) * 0.11, hy = y + h - 0.02 + R() * 0.07, mat = R() < 0.55 ? 'petal_gold' : 'petal_orange'; K.turn([hx, 0, hz], 'y', [[hy - 0.05, 0.03], [hy, 0.088], [hy + 0.035, 0.08], [hy + 0.062, 0.045]], mat, 'a chrysanthemum\'s flower', 'plant'); } } }
  return { notes: [`B2: the memorial to 1993 by columns 333 - 327: curved wall, lining, carpet, placard, three planters (${w.solids.length - n0} solids)`] };
}
