// TOWER A: the automatic louvre dampers (A.L.D.) in the openings of B6's fresh air plenum (v2.15.26; the user: "you may go through and add the louvers or ALDs on the plenum walls").
//   Where, how large, how much air: M-A-2 rev 4, at each opening (data/tower_a/b6_dampers.json, tools/plans/b6_dampers.py).  How: M-A-158 rev 1, "auto louver dampers": level blades on
//   axles at their middles, each turning against its neighbour; M-A-5 rev 5, sections S5-3 and S5-4: in the middle of the wall's thickness, on the block sill; MIN over VAR.
//   ASSUMED (no shop drawing: the user has none): galvanized channel frames 5" deep, sections up to 4'-0" wide, blades about 8" apart, the linkage, a 1" jackshaft and a pneumatic operator
//   to each damper on the room's side.  They stand as with the fans running: the least air (MIN, and those with one damper) full open, the variable ones half.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import type { P2 } from '../gen/plate';
import { Kit } from '../gen/kit';
import DATA from '../../data/tower_a/b6_dampers.json';

const i = (v: number) => v / 12, UP: V3 = [0, 1, 0], GALV = 'galv_deck';
interface Opening { name: string; axis: string; n: number[]; side: number; u: number[]; y: number[]; beside: boolean; alds: { w: number; h: number; cfm: number; kind: string }[] }

export function buildDampers(w: World): { notes: string[] } {
  let n = 0, blades = 0;
  for (const o of (DATA as unknown as { openings: Opening[] }).openings) {
    const m = (o.n[0] + o.n[1]) / 2, X = o.axis === 'x', [u0, u1] = o.u, [y0, y1] = o.y, W = u1 - u0, H = y1 - y0, sum = o.alds.reduce((a, d) => a + (o.beside ? d.w : d.h), 0); let at = 0;
    for (const d of o.alds) {   // (the sizes noted, spread over the opening as built: they agree to 1 3/4")
      const f0 = at / sum, f1 = (at += o.beside ? d.w : d.h) / sum, a = o.beside ? [f0 * W, 0, f1 * W, H] : [0, H * (1 - f1), W, H * (1 - f0)];
      const src = `M-A-2 rev 4, M-A-158 rev 1: ${o.name}, ${d.kind ? d.kind + '. ' : ''}ALD ${size(d.w)} W x ${size(d.h)} H, ${d.cfm.toLocaleString('en-US')} CFM`;
      const K = new Kit(w, { o: X ? [u0, yOf(y0), m] : [m, yOf(y0), u0], z: X ? [1, 0, 0] : [0, 0, 1], y: UP, d: X ? [0, 0, -o.side] : [-o.side, 0, 0] }, src, 'mech:ald');
      K.collide = true; blades += damper(K, a[0], a[1], a[2], a[3], d.kind === 'VAR' ? Math.PI / 4 : 0, H, o.name === 'VS-S5-1'); n++;
      // (v2.19.13: ... and heard, from its own place: one that two units draw from, for each of them)
      const of = /^(ACS|VS)/.test(o.name) ? o.name.split(',')[0].split(' / ').map((q, k, L) => (k ? L[0].slice(0, -2) + q : q)) : []; for (const u of of) w.sounders.push({ kind: 'intake', of: u, at: K.at((a[0] + a[2]) / 2, (a[1] + a[3]) / 2, -i(9)), size: d.cfm / of.length });
      // (v2.17.0: the air it lets in, seen from the plenum's side)
      const unit = /(?:ACS|VS)-S5-S?\d+[ABC]?/.exec(o.name)?.[0], out = K.dir(0, 0, -1), hw = (a[2] - a[0]) / 2, hh = (a[3] - a[1]) / 2; if (unit) w.vents.push({ unit, at: K.at((a[0] + a[2]) / 2, (a[1] + a[3]) / 2, -i(6)), out, side: K.dir(1, 0, 0), half: [hw, hh], v: -Math.min(30, d.cfm * (d.kind === 'VAR' ? 0.5 : 1) / 60 / (4 * hw * hh)) });
    }
  }
  return { notes: [`B6's plenum: ${n} automatic louvre dampers, ${blades} blades`] };
}
const size = (v: number) => `${Math.floor(v + 1e-3)}'-${Math.round((v - Math.floor(v + 1e-3)) * 12)}"`;

/** one damper in the opening z0 .. z1, y0 .. y1; d: with the air, out of the plenum; t: how far its blades are turned from level; top: the whole opening's head (its sill is 0) */
function damper(K: Kit, z0: number, y0: number, z1: number, y1: number, t: number, top: number, snug = false /* v2.20.7: the casing's side stands inside the opening's edge (VS-S5-1): the operator 1 1/2" further in, 3/8" nearer the blades */): number {
  const F = i(2.5), g = i(0.125), L = i(1), fr = 'its frame, galvanized, 5" deep', S = Math.ceil((z1 - z0 - i(2)) / 4 - 0.02), n = Math.max(1, Math.ceil((y1 - y0 - i(0.25)) / i(8) - 0.12)), p = (y1 - y0 - 2 * g) / n;
  K.box(z0, y0, -F, z0 + g, y1, F, GALV, fr, 'frame'); K.box(z1 - g, y0, -F, z1, y1, F, GALV, fr, 'frame');
  K.box(z0 + g, y0, -F, z1 - g, y0 + g, F, GALV, fr, 'frame'); K.box(z0 + g, y1 - g, -F, z1 - g, y1, F, GALV, fr, 'frame');
  for (const s of [-1, 1]) {
    const a = s * F, b = s * (F - g);
    K.box(z0 + g, y0 + g, a, z0 + L, y1 - g, b, GALV, fr, 'frame'); K.box(z1 - L, y0 + g, a, z1 - g, y1 - g, b, GALV, fr, 'frame');
    K.box(z0 + L, y0 + g, a, z1 - L, y0 + L, b, GALV, fr, 'frame'); K.box(z0 + L, y1 - L, a, z1 - L, y1 - g, b, GALV, fr, 'frame');
  }
  const jamb = (k: number) => z0 + (z1 - z0) * k / S, ys = y0 + g + (n > 1 ? p : p / 2), ds = i(5.1), c = p + i(0.4), y = (k: number) => y0 + g + p * (k + 0.5);
  for (let k = 1; k < S; k++) { const m = jamb(k); K.box(m - g, y0 + g, -F + g, m + g, y1 - g, F - g, GALV, 'the post between two sections', 'frame'); for (const s of [-1, 1]) K.box(m - L, y0 + L, s * F, m + L, y1 - L, s * (F - g), GALV, 'the post between two sections', 'frame'); }
  const prof: P2[] = [[-c / 2, -i(0.05)], [-c / 2, i(0.05)], [-i(0.5), i(0.32)], [i(0.5), i(0.32)], [c / 2, i(0.05)], [c / 2, -i(0.05)], [i(0.5), -i(0.32)], [-i(0.5), -i(0.32)]], r = i(1.8), lay = i(0.14);
  const bar = (a: P2, b: P2, over: number, half: number, l0: number, l1: number, what: string) => { const q = Math.hypot(b[0] - a[0], b[1] - a[1]), e: P2 = [(b[0] - a[0]) / q, (b[1] - a[1]) / q]; K.prism([0, a[1], a[0]], [0, e[1], e[0]], [0, e[0], -e[1]], [1, 0, 0], [[-over, -half], [q + over, -half], [q + over, half], [-over, half]], l0, l1, GALV, what, 'link'); };
  for (let s = 0; s < S; s++) {
    const a = jamb(s) + g, b = jamb(s + 1) - g, b0 = a + i(1.2), b1 = b - i(1), arm = a + i(0.3), pin = (k: number): P2 => { const e = k % 2 ? -1 : 1; return [e * r * Math.cos(t), y(k) + r * Math.sin(t)]; };   // (depth, height)
    for (let k = 0; k < n; k++) {
      const q = k % 2 ? -t : t; K.prism([0, y(k), 0], [0, Math.sin(q), Math.cos(q)], [0, Math.cos(q), -Math.sin(q)], [1, 0, 0], prof, b0, b1, GALV, 'a blade, turning against its neighbours', 'blade');
      K.collide = false; const h = i(0.25);
      for (const [u, v] of [[a, arm], [arm + lay, b0], [b1, b]]) K.box(u, y(k) - h, -h, v, y(k) + h, h, 'steel', 'its axle, 1/2" square', 'axle');
      const P = pin(k), l = Math.hypot(P[0], P[1] - y(k)), e: P2 = [P[0] / l, (P[1] - y(k)) / l]; bar([-e[0] * i(0.45), y(k) - e[1] * i(0.45)], [P[0], P[1]], i(0.3), i(0.35), arm, arm + lay, 'the crank arm on a blade\'s axle');
      if (k + 1 < n) bar(P, pin(k + 1), i(0.3), i(0.25), arm + lay * (1 + (k % 2)), arm + lay * (2 + (k % 2)), 'the bar that turns a blade with the next one');
      K.collide = true;
    }
  }
  // the jackshaft on the room's side, in a bearing on each post; in each section a crank and a rod to the lowest blade; the operator at one end
  K.collide = false; const js = 'its jackshaft, 1"';
  for (let k = 0; k <= S; k++) { const m = k === 0 ? z0 + i(0.5) : k === S ? z1 - i(0.5) : jamb(k), h = i(0.375); K.box(m - h, ys - i(1), F, m + h, ys + i(1), ds - i(0.5), GALV, 'a bearing of its jackshaft', 'shaft'); }
  K.turn([0, ys, ds], 'z', [[z0 + i(0.2), i(0.5)], [z1 - i(0.2), i(0.5)]], 'steel', js, 'shaft');
  const edge: P2 = [c / 2 * Math.cos(t), y(0) + c / 2 * Math.sin(t)], cr: P2 = [ds + i(1.9), ys - i(1.1)], from: P2 = [ds + i(0.81) * 1.9 / Math.hypot(1.9, 1.1), ys - i(0.81) * 1.1 / Math.hypot(1.9, 1.1)];
  for (let s = 0; s < S; s++) { const m = jamb(s) + (jamb(s + 1) - jamb(s)) * 0.62; bar(from, cr, i(0.3), i(0.35), m, m + lay, 'a crank on its jackshaft'); if (n > 1) { const q = Math.hypot(edge[0] - cr[0], edge[1] - cr[1]), cut = (q - i(0.35)) / q; bar(cr, [cr[0] + (edge[0] - cr[0]) * cut, cr[1] + (edge[1] - cr[1]) * cut], i(0.25), i(0.2), m + lay, m + 2 * lay, 'the rod from the crank to the lowest blade'); } }
  // (its operator over the shaft, or under it where the opening's head is too near: 13 1/4" are needed)
  const zc = z0 + i(snug ? 5.1 : 3.6), face = i(snug ? 5.65 : 6.05), dc = face + i(0.1875) + i(1.75), op = 'its pneumatic operator', v = ys + i(13.25) <= top ? 1 : -1; if (v < 0 && ys - i(13.25) < 0) throw new Error('dampers: no room for the operator');
  const Y = (h: number) => ys + v * i(h), box = (za: number, ha: number, da: number, zb: number, hb: number, db: number, what: string) => K.box(za, Math.min(Y(ha), Y(hb)), da, zb, Math.max(Y(ha), Y(hb)), db, GALV, what, 'operator');
  const up = (q: [number, number][]) => (v > 0 ? q : [...q].reverse()).map(([h, r]): [number, number] => [Y(h), i(r)]);
  box(z0 + g, 6, F, z0 + i(0.7), 12, face, `${op}: its bracket, on the frame`); box(z0 + g, 6, face, z0 + i(snug ? 7.5 : 6), 12, face + i(0.1875), `${op}: its bracket`);
  box(zc - i(0.8), 7.5, face + i(0.1875), zc + i(0.8), 10.5, dc - i(1.55), `${op}: its bracket`);
  K.turn([zc, 0, dc], 'y', up([[5.4, 1.1], [6, 1.55], [12.5, 1.55], [13.1, 1.2]]), 'black_paint', op, 'operator'); K.turn([zc, 0, dc], 'y', up([[0.4, 0.2], [5.4, 0.2]]), 'steel', `${op}: its rod`, 'operator');
  bar([ds + i(0.81), ys], [dc, ys], i(0.3), i(0.4), zc - i(0.1), zc + i(0.1), 'the crank its operator turns');
  return n * S;
}
