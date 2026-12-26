// Generator: a fan cooled motor's body about an axis of its kit (v2.18.4, the user: "update all geometry"): the cowl over its fan with its grille, the ribbed shell between two end bells, their bolts, an eye to
// lift it by.  Its form ASSUMED (no maker's sheet); the feet, the conduit box, the shaft belong to who calls.
import { Kit } from './kit';
import type { V3 } from '../core/math';

const i = (v: number) => v / 12;
/** along z from x0 (the cowl's end) to x0 + l about [0, y, d], its shell's radius r; `skip`: where no rib stands: [middle, half] in radians from straight up, toward +d */
export function motorBody(K: Kit, x0: number, y: number, d: number, r: number, l: number, what: string, skip: [number, number][] = [], rev = false, grille = true) {
  const M = 'equip_dark', T = 'motor', O: V3 = [0, y, d], X = (a: number) => (rev ? x0 + l - a : x0 + a), was = K.fine, e = Math.min(i(2.6), l * 0.2), h = Math.min(i(0.3), r * 0.09), rs = r; r += h * 0.9; K.fine = true;
  const P = (st: [number, number][], w: string) => K.turn(O, 'z', st.map(([a, q]): [number, number] => [X(a), q]), M, `${what}, ${w}`, T);
  P([[0, r * 0.62], [i(0.25), r * 0.8], [i(0.7), r * 0.92], [i(1.2), r * 0.97], [e, r * 0.97]], "its fan's cowl"); P([[e, rs], [l - e * 0.8, rs]], 'its shell'); P([[l - e * 0.8, r * 0.97], [l - e * 0.55, r * 0.97], [l - e * 0.3, r * 0.86], [l - e * 0.12, r * 0.62], [l, r * 0.42]], 'its end bell');
  // the cowl's grille: rings on its flat end
  K.fine = false; if (grille) for (const [a, b, q, m] of [[0, 0.08, 0.5, M], [0.08, 0.14, 0.4, 'black_paint'], [0.14, 0.2, 0.2, M]] as [number, number, number, string][]) K.turn(O, 'z', [[X(-i(a)), r * q], [X(-i(b)), r * q * 0.97]], m, `${what}, its cowl's grille`, T);
  const n = 28; for (let k = 0; k < n; k++) { const a = 2 * Math.PI * k / n; if (skip.some(([m, w]) => Math.abs(Math.atan2(Math.sin(a - m), Math.cos(a - m))) < w)) continue; const c = Math.cos(a), s = Math.sin(a), t = i(0.07), z0 = Math.min(X(e + i(0.15)), X(l - e * 0.8 - i(0.15))), z1 = Math.max(X(e + i(0.15)), X(l - e * 0.8 - i(0.15))); K.prism(O, [0, c, s], [0, -s, c], [1, 0, 0], [[rs * 1.0025, -t], [r, -t * 0.7], [r, t * 0.7], [rs * 1.0025, t]], z0, z1, M, `${what}, a rib of its shell`, T); }
  for (let k = 0; k < 4; k++) { const a = Math.PI * (2 * k + 1) / 4, q = r * 0.79, z0 = l - e * (0.12 + 0.18 * ((q - i(0.24)) / r - 0.62) / 0.24); K.turn([0, y + q * Math.cos(a), d + q * Math.sin(a)], 'z', [[X(z0), i(0.2)], [X(z0 + i(0.4)), i(0.2)]], 'steel', `${what}, a bolt of its end bell`, T); }
  K.fine = was;
}
