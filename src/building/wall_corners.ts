// THE EXTERIOR WALL'S CORNERS TO FLOOR 1, both towers (v2.14.7: Tower A's own before; 1-A2-42, 43 and 1-B2-52, 53 are the same drawing): across each chamfer, from the inner corner of
// the x01 column to that of the next wall's x59, channels at H, X, E, D (12C20.7, 18C42.7), their backs on the line, their flanges turned out, returned along each column's side and
// welded to it with 3/8" fillets; at Floor 1 a 1" plate with two 3/4" plates.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import { plateAlong } from '../gen/steel';
import { polyPlate, type P2 } from '../gen/plate';
import { FACE, type World } from '../world/world';

const IN = 1 / 12, BEAD = FACE.PZ | FACE.NZ;
export interface WallLine { id: number; p: (s: number) => [number, number]; u: number[]; n: number[] }
export interface CornerSet { walls: WallLine[]; centre: number[]; S_COL: number[]; colW: (i: number) => number; /** the columns' depth, face to face */ D: number; /** El of H, X, E, D */ levels: number[];
  src: string; secB: string; secC: string; depth: (id: number) => number; dpS: (d: number) => string; tag: (id: number, part: string) => string }

export function wallCorners(w: World, c0: CornerSet): void {
  const inner = (Wd: WallLine, i: number): [number, number] => {
    const [x, z] = Wd.p(c0.S_COL[i]); const toward = i === 0 ? -1 : 1, hw = c0.colW(i) / 2;
    return [x + Wd.u[0] * toward * hw - Wd.n[0] * c0.D / 2, z + Wd.u[1] * toward * hw - Wd.n[1] * c0.D / 2];
  };
  for (let k = 0; k < 4; k++) {
    const Wa = c0.walls[k], Wb = c0.walls[(k + 3) % 4];
    const ca = inner(Wa, 0), cb = inner(Wb, 20);
    const dx = cb[0] - ca[0], dz = cb[1] - ca[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
    let iv: V3 = [-uz, 0, ux]; if (iv[0] * ((ca[0] + cb[0]) / 2 - c0.centre[0]) + iv[2] * ((ca[1] + cb[1]) / 2 - c0.centre[1]) > 0) iv = [uz, 0, -ux];   // towards the tower's centre
    const p = (t: number, off: number, el: number): V3 => [ca[0] + ux * t + iv[0] * off, yOf(el), ca[1] + uz * t + iv[2] * off];
    const CS = { mat: 'steel_primer' }, XW: V3 = [1, 0, 0], ZW: V3 = [0, 0, 1];
    // in plan, world (x, z): the two columns' sides towards the corner (the direction q square to the side, off the column)
    const O: P2 = [-iv[0], -iv[2]], ends2 = [[ca, [-Wa.u[0], -Wa.u[1]], Wa.n], [cb, [Wb.u[0], Wb.u[1]], Wb.n]] as [P2, P2, P2][];
    const mitre = (q: P2, b: number): P2 => { const dt = q[0] * O[1] - q[1] * O[0]; return [(b * O[1] - b * q[1]) / dt, (q[0] * b - O[0] * b) / dt]; };   // on both legs' offset lines b
    const add = (a: P2, b: P2, f = 1): P2 => [a[0] + b[0] * f, a[1] + b[1] * f];
    for (const [el, size] of c0.levels.map((e, i) => [e, i ? 'C18x42.7' : 'C12x20.7'] as [number, string])) {
      const [d, bf, t_f, t_w] = size === 'C12x20.7' ? [12, 2.942, 0.501, 0.282] : [18, 3.95, 0.625, 0.45];
      const legs = (b0: number, b1: number, e0: number, e1: number, what: string, tg: string) => {
        const band = (A: P2, qa: P2, B: P2, qb: P2) => [add(A, mitre(qa, b0)), add(B, mitre(qb, b0)), add(B, mitre(qb, b1)), add(A, mitre(qa, b1))];
        polyPlate(w, [0, yOf((e0 + e1) / 2), 0], XW, ZW, band(ca, ends2[0][1], cb, ends2[1][1]), e1 - e0, { ...CS, src: `${c0.src}: corner channel ${size} ${what} (${c0.secC} section C-C)`, tag: c0.tag(Wa.id, tg) });
        for (const [c, q, n] of ends2) {
          const far = add(c, n, c0.D);
          polyPlate(w, [0, yOf((e0 + e1) / 2), 0], XW, ZW, [add(c, mitre(q, b0)), add(far, q, b0), add(far, q, b1), add(c, mitre(q, b1))], e1 - e0,
            { ...CS, src: `${c0.src}: corner channel ${size} ${what}, its return along the column's side, mitred and butt-welded to the channel (${c0.secC} section C-C)`, tag: c0.tag(Wa.id, tg) });
        }
      };
      legs(0, t_w * IN, el - (d / 2 - t_f) * IN, el + (d / 2 - t_f) * IN, "web, its back on the columns' inner corners", 'web');
      for (const sg of [-1, 1]) { const ef = el + sg * (d / 2 - t_f / 2) * IN; legs(0, bf * IN, ef - t_f * IN / 2, ef + t_f * IN / 2, 'flange, turned out to the corner', 'fl'); }
      if (el < 242) continue;   // H: in the encasement
      // the returns' 3/8" fillets to the column: along the channel's top and bottom, up its end, and up the column's inner corner
      const a = 0.375 * IN, wsrc = `${c0.src}: corner channel ${size} to its column, 3/8" fillet (${c0.secC} section C-C)`, wtg = c0.tag(Wa.id, 'weld');
      for (const [c, q, n] of ends2) {
        const q3: V3 = [q[0], 0, q[1]], mid = add(c, n, c0.D / 2), dl: P2 = c === ca ? [ux, uz] : [-ux, -uz];
        for (const sg of [-1, 1]) polyPlate(w, [mid[0], yOf(el + sg * d / 24), mid[1]], q3, [0, sg, 0], [[0, 0], [a, 0], [0, a]], c0.D - 0.06, { ...CS, faces: BEAD, src: wsrc, tag: wtg });
        polyPlate(w, [c[0], yOf(el), c[1]], XW, ZW, [[0, 0], [-q[0] * a, -q[1] * a], [dl[0] * a, dl[1] * a]], d * IN - 0.06, { ...CS, src: wsrc, tag: wtg });
      }
    }
    const CS2 = { mat: 'steel_primer' }, top = 309.25, dp = c0.depth(Wa.id), dpS = c0.dpS(dp);
    plateAlong(w, p(0, -0.5 * IN, top - dp / 2), p(L, -0.5 * IN, top - dp / 2), iv, dp, 1 * IN, { mat: 'steel_primer', src: `${c0.src}: Floor 1 corner plate 1" x ${dpS} (${c0.secB} section B-B)`, tag: c0.tag(Wa.id, 'f1pl') });
    for (const el of [top - 1 * IN - 0.375 * IN, top - dp + 1 * IN + 0.375 * IN])
      plateAlong(w, p(0, -2.5 * IN, el), p(L, -2.5 * IN, el), [0, 1, 0], 3 * IN, 0.75 * IN, { mat: 'steel_primer', src: `${c0.src}: Floor 1 corner 3/4" plate, 1" in from the edge, turned out to the corner, 4" over the plate (${c0.secB})`, tag: c0.tag(Wa.id, 'f1fl') });
    // section b-b: the 3/4" plates' 5/16" fillets, both sides (v2.14.7)
    const a5 = 5 / 192, m0 = p(L / 2, -1 * IN, 0), out: V3 = [-iv[0], 0, -iv[2]];
    for (const e of [top - 1 * IN, top - 1.75 * IN, top - dp + 1 * IN, top - dp + 1.75 * IN]) { const up = Math.abs(e - (top - 1 * IN)) < 1e-9 || Math.abs(e - (top - dp + 1.75 * IN)) < 1e-9 ? 1 : -1;
      polyPlate(w, [m0[0], yOf(e), m0[2]], out, [0, up, 0], [[0, 0], [a5, 0], [0, a5]], L - 0.06, { ...CS2, faces: BEAD, src: `${c0.src}: Floor 1 corner, the 3/4" plate's 5/16" fillet (${c0.secB} section b-b)`, tag: c0.tag(Wa.id, 'f1weld') }); }
  }
}
