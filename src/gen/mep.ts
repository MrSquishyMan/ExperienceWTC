// Generators for ducts, pipes and their valves (v2.17.0), all in the world's own feet (x east, y up, z south): Kit with a frame of its own is not needed here.
//   A duct is its outside: closed lengths with standing joints between them (4' sheets), elbows of flat wedges, tapers with flat sides, canvas connections at the fans.
//   A pipe is its jacket or its bare wall, 24 sides, the elbows mitred on the bisecting planes; its valves are flanged gates whose handwheels turn (World.doors, kind valve) and are kept in the plant's log.
import type { V3 } from '../core/math';
import { solidAABB, World, type Solid } from '../world/world';
import { obbDepth, polyDepth } from '../world/overlap';
import type { Plane } from '../world/cutgeom';
import { mover } from './door';
import { Kit } from './kit';
import { letter, textWidth } from './lettering';
import type { P2 } from './plate';

export const inch = (v: number) => v / 12;
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: V3): V3 => { const l = len(a); return [a[0] / l, a[1] / l, a[2] / l]; };
const O: V3 = [0, 0, 0];
export const worldKit = (w: World, src: string, tag: string) => new Kit(w, { o: O, z: [1, 0, 0], y: [0, 1, 0], d: [0, 0, 1] }, src, tag);

// ---------------------------------------------------------------- ducts
/** a duct on its way: the middle of its end, the way it runs, the way `a` is measured; a along side, b along the third axis (feet, outside) */
export class Duct {
  readonly K: Kit; sheet = 4;
  constructor(readonly w: World, src: string, readonly tag: string, public p: V3, public d: V3, public side: V3, public a: number, public b: number, public mat = 'casing_cream') { this.K = worldKit(w, src, tag); this.K.collide = true; }
  get third(): V3 { return cross(this.d, this.side); }
  private bar(l: number, a: number, b: number, mat: string, what: string, tag: string) {
    const h: P2[] = [[0, -a / 2], [l, -a / 2], [l, a / 2], [0, a / 2]]; this.K.prism(this.p, this.d, this.side, this.third, h, -b / 2, b / 2, mat, what, tag); this.p = add(this.p, this.d, l);
  }
  /** straight on for l feet, a joint every sheet */
  go(l: number, joints = true, bare?: (l: number) => boolean, lead = 0): this {
    const what = `duct ${Math.round(this.a * 12)} x ${Math.round(this.b * 12)}`, J = inch(1.25), F = inch(2.25); let left = l;
    if (lead && joints && l > 1) { this.bar(lead, this.a, this.b, this.mat, what, 'duct'); left -= lead; }
    if (joints && l > 1 && !bare?.(0)) { this.joint(); left -= J; }
    while (left > 1e-6) { const more = joints && left > this.sheet + 0.6, s = more ? this.sheet - J : left; this.bar(s, this.a, this.b, this.mat, what, 'duct'); left -= s; if (more && bare?.(l - left)) continue; if (more) { this.bar(J, this.a + F, this.b + F, this.mat, `${what}, a standing joint`, 'joint'); left -= J; } }
    return this;
  }
  joint(): this { this.bar(inch(1.25), this.a + inch(2.25), this.b + inch(2.25), this.mat, `duct ${Math.round(this.a * 12)} x ${Math.round(this.b * 12)}, a standing joint`, 'joint'); return this; }
  /** to a point on the run's own line (its projection) */
  to(q: V3): this { return this.go(dot(sub(q, this.p), this.d)); }
  /** the flexible connection at a fan */
  flex(l: number, what = 'flexible connection (hatched on M-A-2 rev 4 and the sections)'): this { const e = inch(0.6); this.bar(l, this.a - e, this.b - e, 'duct_canvas', what, 'flex'); return this; }
  /** another size (and place across) over l feet */
  taper(l: number, a: number, b: number, offSide = 0, offThird = 0): this {
    const kt = (offThird + b / 2 - this.b / 2) / l, kb = (offThird - b / 2 + this.b / 2) / l, nt = Math.hypot(1, kt), nb = Math.hypot(1, kb), more: Plane[] = [];
    if (Math.abs(kt) > 1e-9) more.push([-kt / nt, 0, 1 / nt, this.b / 2 / nt]); if (Math.abs(kb) > 1e-9) more.push([kb / nb, 0, -1 / nb, this.b / 2 / nb]);
    const lo = Math.min(-this.b / 2, offThird - b / 2), hi = Math.max(this.b / 2, offThird + b / 2);
    this.K.prism(this.p, this.d, this.side, this.third, [[0, -this.a / 2], [l, offSide - a / 2], [l, offSide + a / 2], [0, this.a / 2]], lo, hi, this.mat, `duct, from ${Math.round(this.a * 12)} x ${Math.round(this.b * 12)} to ${Math.round(a * 12)} x ${Math.round(b * 12)}`, 'taper', more);
    this.p = add(add(add(this.p, this.d, l), this.side, offSide), this.third, offThird); this.a = a; this.b = b; return this;
  }
  /** an elbow toward t (along ± side or ± the third axis), its inside radius r, through deg */
  bend(t: V3, r = 0.5, deg = 90): this {
    const alongSide = Math.abs(dot(t, this.side)) > 0.5, half = (alongSide ? this.a : this.b) / 2, wide = (alongSide ? this.b : this.a) / 2, L = alongSide ? this.third : this.side;
    const C = add(this.p, t, half + r), n = Math.max(2, Math.round(deg / 15)), R = r + 2 * half, w = deg * Math.PI / 180, back: V3 = [-t[0], -t[1], -t[2]];
    const pt = (q: number, k: number): P2 => { const f = w * k / n; return [q * Math.cos(f), q * Math.sin(f)]; };
    for (let k = 0; k < n; k++) this.K.prism(C, back, this.d, L, [pt(r, k), pt(R, k), pt(R, k + 1), pt(r, k + 1)], -wide, wide, this.mat, `duct ${Math.round(this.a * 12)} x ${Math.round(this.b * 12)}, an elbow`, 'elbow');
    const d1 = add([this.d[0] * Math.cos(w), this.d[1] * Math.cos(w), this.d[2] * Math.cos(w)], t, Math.sin(w)), out = add([back[0] * Math.cos(w), back[1] * Math.cos(w), back[2] * Math.cos(w)], this.d, Math.sin(w));
    this.p = add(C, out, r + half); if (alongSide) this.side = cross(cross(this.d, this.side), d1); this.d = unit(d1); if (alongSide) this.side = unit(this.side); return this;
  }
  /** a square elbow (turning vanes inside): the corner a block of its own, on toward t */
  square(t: V3): this {
    const alongSide = Math.abs(dot(t, this.side)) > 0.5, s = alongSide ? this.a : this.b, what = 'a square elbow, turning vanes inside'; this.bar(s, this.a, this.b, this.mat, what, 'elbow');
    const m = add(this.p, this.d, -s / 2); const d0 = this.d; this.d = t; if (alongSide) this.side = unit(cross(cross(d0, this.side), t)); this.p = add(m, t, s / 2); return this;
  }
  /** its end closed with a grille, a frame round it (a supply outlet or a return inlet) */
  grille(what: string): this {
    vent(this.w, this.tag, what, this.p, this.d, this.side, this.a, this.b);
    const { p, d, side, third, a, b } = this, K = this.K, F = inch(1.5), D = inch(0.75), q = (l0: number, l1: number, a0: number, a1: number, b0: number, b1: number, m: string, w2: string) => K.prism(p, d, side, third, [[l0, a0], [l1, a0], [l1, a1], [l0, a1]], b0, b1, m, w2, 'grille');
    q(0, D, -a / 2 - F, -a / 2, -b / 2 - F, b / 2 + F, 'enamel', `${what}: its frame`); q(0, D, a / 2, a / 2 + F, -b / 2 - F, b / 2 + F, 'enamel', `${what}: its frame`); q(0, D, -a / 2, a / 2, -b / 2 - F, -b / 2, 'enamel', `${what}: its frame`); q(0, D, -a / 2, a / 2, b / 2, b / 2 + F, 'enamel', `${what}: its frame`);
    q(0, inch(0.05), -a / 2, a / 2, -b / 2, b / 2, 'black_paint', `${what}: the dark behind its bars`); const n = Math.max(3, Math.round(b * 12 / 1.5)); for (let k = 0; k < n; k++) { const m = -b / 2 + b * (k + 0.5) / n; q(inch(0.05), inch(0.6), -a / 2, a / 2, m - inch(0.09), m + inch(0.09), 'enamel', `${what}: a bar`); } return this;
  }
}

/** what is to be hung, taken up last of all (hangAll), when everything it must keep clear of stands */
interface Hang { src: string; tag: string; p: V3; d: V3; side: V3; a: number; b: number; from: number; to: number; pipe?: number; /** what it is not to come under: labels, valves (from the place asked for) */ skip?: [number, number][] }
const TO_HANG = new WeakMap<World, Hang[]>();
export const hangLater = (w: World, q: Hang) => { const L = TO_HANG.get(w) ?? []; L.push(q); TO_HANG.set(w, L); };
type Bit = Pick<Solid, 'c' | 'h' | 'basis' | 'cuts'>;
/** every hanger where it finds room: from its place up to 3'-0" along either way; its rods go up to what B4's floor offers over them (the hangers are on no sheet: ASSUMED, a trapeze of a
 *  1 5/8" angle on two 3/8" rods under a duct, a clevis under a pipe, about every 8'-0") */
/** the places left without a hanger, for the checks */
export const NONE: string[] = [];
export function hangAll(w: World): string {
  const C = 3, grid = new Map<string, Solid[]>(), near = (lo: V3, hi: V3, put?: Solid) => { const out = new Set<Solid>(); for (let x = Math.floor(lo[0] / C); x <= Math.floor(hi[0] / C); x++) for (let z = Math.floor(lo[2] / C); z <= Math.floor(hi[2] / C); z++) { const k = `${x},${z}`; if (put) { const g = grid.get(k); if (g) g.push(put); else grid.set(k, [put]); } else for (const s of grid.get(k) ?? []) out.add(s); } return out; };
  const L = TO_HANG.get(w) ?? [], bb = new Map<Solid, { min: V3; max: V3 }>(), take = (s: Solid) => { const b = solidAABB(s) as { min: V3; max: V3 }; if (b.max[1] < -63 || b.min[1] > -36 || Math.abs(s.c[0]) > 106 || Math.abs(s.c[2]) > 106) return; bb.set(s, b); near(b.min, b.max, s); };
  if (!L.length) return ''; for (const s of w.solids) if (!s.dynamic) take(s);
  let done = 0, none = 0, stands = 0; NONE.length = 0;
  const bottom = (x: number, y: number, z: number) => { let m = -Infinity; for (const s of near([x, 0, z], [x, 0, z])) { const b = bb.get(s)!; if (b.max[1] > y || x < b.min[0] + 0.19 || x > b.max[0] - 0.19 || z < b.min[2] + 0.19 || z > b.max[2] - 0.19) continue; if (/^arch:((b5|fdn):slab|fdn:pad)|^fdn:trench/.test(s.tag)) m = Math.max(m, b.max[1]); } return m; };
  const box = (p: V3, X: V3, Y: V3, Z: V3, h: V3): Bit => ({ c: p, h, basis: [X, Y, Z], cuts: [] }), free = (q: Bit) => { const b = solidAABB(q as Solid) as { min: V3; max: V3 }; for (const s of near(b.min, b.max)) { const o = bb.get(s)!; if (![0, 1, 2].every(k => Math.min(o.max[k], b.max[k]) - Math.max(o.min[k], b.min[k]) > 1e-3)) continue; if ((s.cuts.length ? polyDepth(q as Solid, s) : obbDepth(q as Solid, s)) > 1e-3) return false; } return true; };
  // (up from a point: the underside of B4's steel or concrete, whichever is lower; nothing else will carry a rod)
  const top = (x: number, y: number, z: number) => { let m = Infinity; for (const s of near([x, 0, z], [x, 0, z])) { const b = bb.get(s)!; if (!/:b[45]:(beam|slab|casing)/.test(s.tag) || b.min[1] < y || x < b.min[0] + 0.03 || x > b.max[0] - 0.03 || z < b.min[2] + 0.03 || z > b.max[2] - 0.03) continue; m = Math.min(m, b.min[1]); } return m; };
  for (const q of L) {
    let ok = false, tried = false; const from0 = w.solids.length, H = inch(1.6), K = worldKit(w, q.src, q.tag);
    for (const o of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3]) {
      if (o < q.from || o > q.to || q.skip?.some(v => o > v[0] && o < v[1])) continue; const p = add(q.p, q.d, o), y = p[1] - q.b / 2;
      if (q.pipe) {   // a clevis: a strap round the pipe, a rod over it
        const t = top(p[0], p[1], p[2]), r = q.pipe, hh = r + inch(2.5); if (t === Infinity || t - p[1] > 10) continue;
        if (!free(box([p[0], (p[1] + hh + t) / 2, p[2]], [1, 0, 0], [0, 1, 0], [0, 0, 1], [inch(0.4), (t - p[1] - hh) / 2 - inch(0.03), inch(0.4)]))) continue;
        if ([1, -1].some(e => !free(box(add(add(p, q.side, e * (r * 1.0295 + inch(0.16))), [0, 1, 0], inch(1)), q.side, [0, 1, 0], q.d, [inch(0.1), r + inch(1.2), inch(0.7)]))) || !free(box(add(p, [0, 1, 0], -r * 1.0295 - inch(0.16)), q.side, [0, 1, 0], q.d, [r * 0.8, inch(0.1), inch(0.7)]))) continue;
        if (!free(box(add(p, [0, 1, 0], r + inch(2.3)), q.side, [0, 1, 0], q.d, [r * 1.0295 + inch(0.35), inch(0.15), inch(0.76)]))) continue;
        clevis(K, p, q.side, q.d, r, t); ok = true; break;
      }
      const e = q.a / 2 + inch(3), rods = [1, -1].map(s => add(p, q.side, s * (q.a / 2 + inch(2)))), tops = rods.map(c => top(c[0], p[1], c[2])); if (tops.some(t => t === Infinity)) continue;
      if (!free(box([p[0], y - H / 2 - inch(0.15), p[2]], q.side, [0, 1, 0], q.d, [e, H / 2 + inch(0.15) - inch(0.01), inch(0.8)]))) continue;
      if (rods.some((c, k) => !free(box([c[0], (y + tops[k]) / 2, c[2]], [1, 0, 0], [0, 1, 0], [0, 0, 1], [inch(0.4), (tops[k] - y) / 2 - inch(0.02), inch(0.4)])))) continue;
      K.prism([p[0], y, p[2]], q.side, [0, 1, 0], q.d, [[-e, -H], [e, -H], [e, -H + inch(0.2)], [-e, -H + inch(0.2)]], -inch(0.8), inch(0.8), 'galv_deck', 'a hanger\'s angle (ASSUMED)', 'hanger'); K.prism([p[0], y, p[2]], q.side, [0, 1, 0], q.d, [[-e, -H + inch(0.2)], [e, -H + inch(0.2)], [e, 0], [-e, 0]], inch(0.6), inch(0.8), 'galv_deck', 'a hanger\'s angle (ASSUMED)', 'hanger');
      rods.forEach((c, k) => { K.turn([c[0], 0, c[2]], 'y', [[y - H + inch(0.2), inch(0.19)], [tops[k], inch(0.19)]], 'galv_deck', 'a hanger\'s rod (ASSUMED)', 'hanger'); K.turn([c[0], 0, c[2]], 'y', [[y - H - inch(0.3), inch(0.4)], [y - H, inch(0.4)]], 'galv_deck', 'its nut', 'hanger'); }); ok = true; break;
    }
    // (no way up: a stand on the slab it runs over, under 5'-0" of it: a pipe column, a plate, a saddle)
    if (!ok && q.pipe) for (const o of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3]) {
      if (o < q.from || o > q.to || q.skip?.some(v => o > v[0] && o < v[1])) continue; const p = add(q.p, q.d, o), r = q.pipe, b0 = bottom(p[0], p[1] - r, p[2]), y1 = p[1] - r * 1.0092, fw = inch(r < 0.25 ? 2.2 : 3), hw = Math.min(r * 0.8, inch(5)); tried = true; if (b0 === -Infinity || y1 - b0 > 5 || y1 - b0 < 0.35) continue;
      if (!free(box([p[0], (b0 + y1) / 2 + inch(0.3), p[2]], q.side, [0, 1, 0], q.d, [Math.max(hw, fw + inch(0.1)), (y1 - b0) / 2 - inch(0.35), fw + inch(0.1)]))) continue;
      const S = new Kit(w, { o: [p[0], b0, p[2]] as V3, z: q.d, y: [0, 1, 0] as V3, d: q.side }, q.src, q.tag), h = y1 - b0, i = inch, cr = Math.min(i(1.4), r * 0.45); S.collide = true;
      S.box(-fw, 0, -fw, fw, i(0.4), fw, 'steel', 'a pipe stand\'s foot (ASSUMED)', 'hanger'); S.turn(O, 'y', [[i(0.4), cr], [h - i(0.4), cr]], 'steel', 'a pipe stand (ASSUMED)', 'hanger'); S.box(-fw * 0.8, h - i(0.4), -hw, fw * 0.8, h - i(0.02), hw, 'steel', 'its saddle', 'hanger'); stands++; ok = true; break;
    }
    if (ok) done++; else { none++; if (NONE.length < 400) NONE.push(`${q.tag} ${q.p.map(v => v.toFixed(1)).join(',')}`); } for (let k = from0; k < w.solids.length; k++) take(w.solids[k]);
  }
  TO_HANG.delete(w); return `${done} hangers and stands (${stands} of these on the slabs)${none ? `, ${none} places left without one (no room)` : ''}`;
}

// ---------------------------------------------------------------- pipes
/** nominal size (in) -> outside diameter of the bare pipe (in) */
export const OD: Record<string, number> = { '0.75': 1.05, '1': 1.315, '1.25': 1.66, '1.5': 1.9, '2': 2.375, '2.5': 2.875, '3': 3.5, '4': 4.5, '5': 5.563, '6': 6.625, '8': 8.625, '10': 10.75, '12': 12.75, '14': 14, '16': 16, '20': 20, '24': 24, '30': 30 };
const table = (T: [number, number][]) => (s: number) => { for (let k = 1; k < T.length; k++) if (s <= T[k][0] || k === T.length - 1) { const [a, b] = [T[k - 1], T[k]]; return b[1] + (a[1] - b[1]) * (b[0] - s) / (b[0] - a[0]); } return T[0][1]; };
/** a flanged iron gate valve, 125 lb: face to face, flange diameter, its height open to the wheel's top, the wheel's diameter (in) */
export const GATE = { face: table([[1, 5], [2, 7], [3, 8], [4, 9], [6, 10.5], [8, 11.5], [10, 13], [12, 14], [16, 16], [24, 20], [30, 24]]), flange: table([[1, 4.25], [2, 6], [3, 7.5], [4, 9], [6, 11], [8, 13.5], [10, 16], [12, 19], [16, 23.5], [24, 32], [30, 38.75]]), high: table([[1, 9], [2, 14], [3, 18], [4, 22], [6, 30], [8, 38], [10, 45], [12, 53], [16, 66], [24, 84], [30, 96]]), wheel: table([[1, 4], [2, 7], [3, 9], [4, 10], [6, 12], [8, 14], [10, 16], [12, 18], [16, 22], [24, 28], [30, 30]]) };

export interface ValveDef { id: string; label: string; system: string; /** along which stretch of the path (0: the first), how far along it its middle is (feet; negative: from its end) */ leg: number; at: number; up: V3; open: boolean; /** its handwheel's height over the pipe's axis, inches, where it is geared or stands short (none: a rising stem's) */ high?: number }
export interface PipeDef { src: string; tag: string; size: number; /** insulation, inches (0: bare) */ ins: number; mat: string; pts: V3[]; /** the elbows' radius in pipe sizes */ r?: number; valves?: ValveDef[]; /** flanges at a distance along a leg */ flanges?: [number, number][]; what: string; /** its markers: the text, the band's and the letters' colours, 1 / -1: it flows with / against its points */ mark?: { text: string; /** where branches leave it */ tees: V3[]; band: string; ink: string; flow: 1 | -1 };
  hang?: number; collide?: boolean; /** its first or last end is fitted to another pipe: that pipe's axis there, its facets */ tee?: [Tee | null, Tee | null]; /** what closes its last end */ end?: 'blind' | 'flange'; /** what stands in the line, at a distance along a leg: a Y strainer, an automatic control valve (diaphragm top), a pressure reducing valve, a check valve, a float and thermostatic trap */ fits?: [number, number, Fit, V3?][] }
export type Fit = 'strainer' | 'control' | 'prv' | 'check' | 'trap' | 'safety' | 'mark';
/** another pipe where a branch meets it: a point of its axis, its way, the way its first facet looks, its radius over the jacket (ft) */
export interface Tee { p: V3; t: V3; A: V3; R: number }
const turned = (A: V3, d: V3): V3 => unit(add(A, d, -dot(A, d)));
/** the ways a pipe's legs run and how its facets stand on each */
export function pipeLegs(f: Pick<PipeDef, 'pts' | 'size' | 'ins' | 'r'>): { a: V3; b: V3; t: V3; A: V3; R: number; bend: number }[] {
  const T = f.pts.slice(1).map((q, k) => unit(sub(q, f.pts[k]))), ro = inch(OD[String(f.size)] / 2 + f.ins), R = Math.max(inch(OD[String(f.size)] * (f.r ?? 1.5)), ro * 1.05); let A: V3 = Math.abs(T[0][1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; A = turned(A, T[0]); const out: { a: V3; b: V3; t: V3; A: V3; R: number; bend: number }[] = [];
  T.forEach((t, k) => { if (k) { const ang = Math.acos(Math.max(-1, Math.min(1, dot(T[k - 1], t)))), segs = Math.max(1, Math.round(ang / (Math.PI / 8))), da = ang / segs, n = unit(add(t, T[k - 1], -Math.cos(ang))); for (let j = 1; j < segs; j++) A = turned(A, add([T[k - 1][0] * Math.cos(da * j), T[k - 1][1] * Math.cos(da * j), T[k - 1][2] * Math.cos(da * j)], n, Math.sin(da * j))); A = turned(A, t); } out.push({ a: f.pts[k], b: f.pts[k + 1], t, A, R: ro, bend: R }); });
  return out;
}

const G = 24;
/** the walls, slabs and casings a pipe can go through, by place; made at the first pipe */
const WALLS = new WeakMap<World, Map<string, { min: V3; max: V3 }[]>>();
/** where a straight pipe goes through a wall, a slab or a sheet squarely: from, to along it (ft) */
export function throughWalls(w: World, p: V3, t: V3, L: number, r: number): [number, number][] {
  const k = [0, 1, 2].find(i => Math.abs(t[i]) > 1 - 1e-6); if (k === undefined || L < 0.3) return [];
  let g = WALLS.get(w); if (!g) { g = new Map(); for (const s of w.solids) { if (!/^arch:(b6w|fdn:wall|fdn:slab|fdn:cover:plate|b5:slab|b4:slab|b6w:.*)|:ahu:.*:casing/.test(s.tag) || s.dynamic) continue; const b = solidAABB(s) as { min: V3; max: V3 }; if (b.max[1] < -61 || b.min[1] > -36) continue; for (let x = Math.floor(b.min[0] / 4); x <= Math.floor(b.max[0] / 4); x++) for (let z = Math.floor(b.min[2] / 4); z <= Math.floor(b.max[2] / 4); z++) { const q = `${x},${z}`, l = g.get(q); if (l) l.push(b); else g.set(q, [b]); } } WALLS.set(w, g); }
  const q = add(p, t, L), lo = [0, 1, 2].map(i => Math.min(p[i], q[i]) - (i === k ? 0 : r)) as V3, hi = [0, 1, 2].map(i => Math.max(p[i], q[i]) + (i === k ? 0 : r)) as V3, hit = new Set<{ min: V3; max: V3 }>();
  for (let x = Math.floor(lo[0] / 4); x <= Math.floor(hi[0] / 4); x++) for (let z = Math.floor(lo[2] / 4); z <= Math.floor(hi[2] / 4); z++) for (const b of g.get(`${x},${z}`) ?? []) if ([0, 1, 2].every(i => b.max[i] > lo[i] + 1e-4 && b.min[i] < hi[i] - 1e-4)) hit.add(b);
  // (only what lies across the axis itself is gone through: what the pipe merely grazes shows as an overlap)
  const mid = [0, 1, 2].filter(i => i !== k), I = [...hit].map(b => ({ i: (t[k] > 0 ? [b.min[k] - p[k], b.max[k] - p[k]] : [p[k] - b.max[k], p[k] - b.min[k]]) as [number, number], on: mid.every(i => b.min[i] < p[i] + r * 0.5 && b.max[i] > p[i] - r * 0.5) })).sort((a, b) => a.i[0] - b.i[0]), out: { i: [number, number]; on: boolean }[] = [];
  for (const q of I) { const l = out[out.length - 1]; if (l && q.i[0] < l.i[1] + 0.35) { l.i[1] = Math.max(l.i[1], q.i[1]); l.on ||= q.on; } else out.push({ i: [...q.i], on: q.on }); }
  return out.filter(q => q.on && q.i[1] - q.i[0] < 4).map(q => [Math.max(0, q.i[0]), Math.min(L, q.i[1])]);
}
/** a pipe along its points, an elbow at each corner */
export function pipeRun(w: World, f: PipeDef) {
  const K = worldKit(w, f.src, f.tag), ro = inch(OD[String(f.size)] / 2 + f.ins); K.collide = f.collide ?? f.size >= 2;
  const n = f.pts.length, R = Math.max(inch(OD[String(f.size)] * (f.r ?? 1.5)), ro * 1.05), T = f.pts.slice(1).map((q, k) => unit(sub(q, f.pts[k])));
  // the frame carried along without twist
  let A: V3 = Math.abs(T[0][1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; A = unit(add(A, T[0], -dot(A, T[0])));
  const piece = (p: V3, q: V3, m0: V3 | null, m1: V3 | null, what: string, tag: string, rr = ro, mat = f.mat) => {
    const t = unit(sub(q, p)), L = len(sub(q, p)), B = cross(t, A), ex = (m: V3 | null) => { if (!m) return 0; const c = Math.abs(dot(m, t)); return rr * Math.sqrt(Math.max(0, 1 - c * c)) / c * 1.01; }, e0 = ex(m0), e1 = ex(m1), cuts: Plane[] = [], c = add(p, t, (L + e1 - e0) / 2);
    for (let k = 0; k < G; k++) { if (k % (G / 4) === 0) continue; const a = 2 * Math.PI * k / G; cuts.push([Math.cos(a), Math.sin(a), 0, rr]); }
    for (const [m, at, s] of [[m0, p, -1], [m1, q, 1]] as [V3 | null, V3, number][]) if (m) { const nn: V3 = [m[0] * s, m[1] * s, m[2] * s]; cuts.push([dot(nn, A), dot(nn, B), dot(nn, t), dot(nn, sub(at, c))]); }
    return w.solid({ c, h: [rr, rr, (L + e0 + e1) / 2], axes: [A, B, t], cuts, mat, src: `${f.src}: ${what}`, tag: `${f.tag}:${tag}`, collide: K.collide, texel: 1 / 16 });
  };
  /** a straight end fitted to the pipe it branches from: cut in strips along that pipe's facets, each strip on its facet's plane */
  const fitted = (p: V3, q: V3, m1: V3 | null, tee: Tee) => {   // from the other pipe's axis at p to q
    const t = unit(sub(q, p)), L = len(sub(q, p)), B = cross(t, A), v = unit(cross(tee.t, t)), TB = cross(tee.t, tee.A), rv = tee.R / Math.cos(Math.PI / G); if (ro > tee.R + 1e-6) throw new Error(`${f.tag} ${f.what}: thicker than the pipe it branches from`);
    for (let k = 0; k < G; k++) { const a = 2 * Math.PI * k / G, n = add([tee.A[0] * Math.cos(a), tee.A[1] * Math.cos(a), tee.A[2] * Math.cos(a)], TB, Math.sin(a)); if (dot(n, t) < 0.02) continue;
      const at = (b: number) => dot(add([tee.A[0] * Math.cos(b) * rv, tee.A[1] * Math.cos(b) * rv, tee.A[2] * Math.cos(b) * rv], TB, Math.sin(b) * rv), v), [v0, v1] = [at(a - Math.PI / G), at(a + Math.PI / G)].sort((x, y) => x - y), lo = Math.max(v0, -ro), hi = Math.min(v1, ro); if (hi - lo < 1e-4) continue;
      const cuts: Plane[] = [], c = add(p, t, L / 2), loc = (n: V3): V3 => [dot(n, A), dot(n, B), dot(n, t)], put = (n: V3, d: number) => { const l = loc(n); cuts.push([l[0], l[1], l[2], d - dot(n, c)]); };
      for (let j = 0; j < G; j++) { if (j % (G / 4) === 0) continue; const b = 2 * Math.PI * j / G; cuts.push([Math.cos(b), Math.sin(b), 0, ro]); }
      const neg = (n: V3): V3 => [-n[0], -n[1], -n[2]]; put(neg(n), -(dot(n, tee.p) + tee.R)); if (v0 > -ro) put(neg(v), -(dot(v, tee.p) + v0)); if (v1 < ro) put(v, dot(v, tee.p) + v1); if (m1) put(m1, dot(m1, q));
      const ex = m1 ? ro * Math.sqrt(Math.max(0, 1 - dot(m1, t) ** 2)) / Math.abs(dot(m1, t)) * 1.01 : 0; if (ex) { c[0] += t[0] * ex / 2; c[1] += t[1] * ex / 2; c[2] += t[2] * ex / 2; for (const q of cuts) if (Math.abs(q[2]) > 1e-9) q[3] -= q[2] * ex / 2; }
      w.solid({ c, h: [ro, ro, (L + ex) / 2], axes: [A, B, t], cuts, mat: f.mat, src: `${f.src}: ${f.what}, its branch from the main`, tag: `${f.tag}:pipe`, collide: K.collide, texel: 1 / 16 }); } };
  let start = f.pts[0], mStart: V3 | null = null;
  for (let k = 0; k + 1 < n; k++) {
    const t = T[k], turn = k + 2 < n, cosT = turn ? dot(t, T[k + 1]) : 1, ang = Math.acos(Math.max(-1, Math.min(1, cosT))), cutBack = turn ? R * Math.tan(ang / 2) : 0, end = add(f.pts[k + 1], t, -cutBack);
    if (dot(sub(end, start), t) < -1e-6) throw new Error(`${f.tag} ${f.what}: no room for the elbow at point ${k + 1}`);
    // the elbow's facets: points on the arc's mitres, tangent lines between them
    const segs = turn ? Math.max(1, Math.round(ang / (Math.PI / 8))) : 0, pl: { p: V3; m: V3 }[] = [];
    if (turn) { const s = Math.sin(ang), nrm = unit(add(T[k + 1], t, -cosT)), C = add(end, nrm, R), da = ang / segs, rv = R / Math.cos(da / 2); void s; for (let j = 0; j < segs; j++) { const a = da * (j + 0.5); pl.push({ p: add(add(C, nrm, -rv * Math.cos(a)), t, rv * Math.sin(a)), m: unit(add([t[0] * Math.cos(a), t[1] * Math.cos(a), t[2] * Math.cos(a)], nrm, Math.sin(a))) }); } }
    const first = turn ? pl[0] : { p: f.pts[k + 1], m: null as V3 | null };
    // the straight, broken at its valves and flanges
    const base = f.pts[k], full = len(sub(f.pts[k + 1], base)); let p = start, m0 = mStart;
    const things = [...(f.valves ?? []).filter(v => v.leg === k).map(v => ({ at: v.at < 0 ? full + v.at : v.at, half: inch(GATE.face(f.size) / 2), v: v as ValveDef | null, y: false as Fit | false, dir: undefined as V3 | undefined })), ...(f.flanges ?? []).filter(q => q[0] === k).map(q => ({ at: q[1] < 0 ? full + q[1] : q[1], half: inch(1.25), v: null as ValveDef | null, y: false as Fit | false, dir: undefined as V3 | undefined })), ...(f.fits ?? []).filter(q => q[0] === k).map(q => ({ at: q[1] < 0 ? full + q[1] : q[1], half: q[2] === 'strainer' ? strainerHalf(f) : inch(q[2] === 'trap' ? 5 : GATE.face(f.size) * 0.62), v: null as ValveDef | null, y: q[2] as Fit | false, dir: q[3] }))].sort((a, b) => a.at - b.at);
    // its markers: a coloured band with its service and the way it flows, about each 45'-0" of a level length (ASSUMED)
    if (f.mark && Math.abs(t[1]) < 1e-4 && full > 6) { const h = markH(ro), half = (textWidth(f.mark.text) * h + h * 3.2) / 2, tees = f.mark.tees.map(p => dot(sub(p, base), t)).filter((s, n) => Math.abs(len(sub(sub(f.mark!.tees[n], base), t.map(v => v * s) as V3))) < 0.05), m = Math.max(1, Math.round(full / 45)), holes = throughWalls(w, base, t, full, ro); for (let j = 0; j < m; j++) for (const o of [0, 1, -1, 2, -2, 3, -3, 4.5, -4.5, 6, -6]) { const at = full * (j + 0.5) / m + o + 1.2; if (at - half < Math.max(1.2, dot(sub(start, base), t) + 0.3) || at + half > Math.min(full - 1.2, dot(sub(end, base), t) - 0.3) || things.some(q => Math.abs(q.at - at) < q.half + half + 0.3) || tees.some(q => Math.abs(q - at) < half + ro * 1.3 + 0.2) || holes.some(q => q[0] < at + half + 0.2 && q[1] > at - half - 0.2)) continue; things.push({ at, half, v: null, y: 'mark', dir: undefined }); break; } things.sort((a, b) => a.at - b.at); }
    for (const q of things) { const e = add(base, t, q.at - q.half); run(p, e, m0, null, f.what); m0 = null; p = add(base, t, q.at + q.half); if (q.v) gate(w, f, q.v, add(base, t, q.at), t); else if (q.y === 'mark') { const M = f.mark!, rb = ro + inch(0.045), c = add(base, t, q.at); piece(add(c, t, -q.half), add(c, t, q.half), null, null, `its marker: ${M.text}`, 'mark', rb, M.band); marker(w, f, c, t, rb, M, A); } else if (q.y) (q.y === 'strainer' ? strainer : q.y === 'trap' ? trap : control)(w, f, add(base, t, q.at), t, q.half, q.y, q.dir); else { const fr = inch(GATE.flange(f.size) / 2) + 0; for (const s of [-1, 0]) piece(add(base, t, q.at + s * q.half), add(base, t, q.at + (s + 1) * q.half), null, null, 'a flange', 'flange', Math.max(fr, ro * 1.02), 'steel'); } }
    if (!turn && f.tee?.[1]) { const e = f.tee[1]; const M = add(p, t, dot(sub(e.p, p), t) - 2 * e.R - 0.02); run(p, M, m0, null, f.what); fittedBack(M, first.p, e); } else run(p, first.p, m0, first.m, f.what);
    if (!turn && f.end) { const e = f.pts[k + 1], fr = Math.max(inch(GATE.flange(f.size) / 2), ro * 1.02); piece(e, add(e, t, inch(1.1)), null, null, 'a flange', 'flange', fr, 'steel'); if (f.end === 'blind') piece(add(e, t, inch(1.1)), add(e, t, inch(2.4)), null, null, 'a blind flange', 'flange', fr, 'steel'); }
    for (let j = 0; j + 1 < pl.length; j++) { const d = unit(sub(pl[j + 1].p, pl[j].p)); turnFrame(d); piece(pl[j].p, pl[j + 1].p, pl[j].m, pl[j + 1].m, `${f.what}, an elbow`, 'elbow'); }
    if (turn) { turnFrame(T[k + 1]); start = pl[pl.length - 1].p; mStart = pl[pl.length - 1].m; }
    if (f.hang && Math.abs(t[1]) < 0.2 && full > 4) { const m = Math.max(1, Math.round(full / f.hang)); for (let j = 0; j < m; j++) { const at = full * (j + 0.5) / m; if (things.some(q => Math.abs(q.at - at) < q.half + 0.4)) continue; hangLater(w, { src: f.src, tag: f.tag, p: add(base, t, at), d: t, side: unit(cross([0, 1, 0], t)), a: 0, b: 0, from: 0.2 - at, to: full - at - 0.2, pipe: ro, skip: things.map((v): [number, number] => [v.at - v.half - 0.15 - at, v.at + v.half + 0.15 - at]) }); } }
  }
  /** a straight stretch; where it goes through a wall, a slab or a casing's sheet: packed in a sleeve there, a plate round it on each face (ASSUMED) */
  function bare(p: V3, q: V3, m0: V3 | null, m1: V3 | null, what: string) {
    const t = unit(sub(q, p)), L = len(sub(q, p)), pl = inch(0.32); let at = p, m = m0;
    for (const [a, b] of throughWalls(w, p, t, L, ro)) { const pr = ro + inch(0.8); if (a - pl > dot(sub(at, p), t) + 0.02) { piece(at, add(p, t, a - pl), m, null, what, 'pipe'); piece(add(p, t, a - pl), add(p, t, a), null, null, 'the plate at its sleeve', 'plate', pr, 'steel'); } m = null; if (b >= L - 0.02) return; piece(add(p, t, b), add(p, t, b + pl), null, null, 'the plate at its sleeve', 'plate', pr, 'steel'); at = add(p, t, b + pl); }
    piece(at, q, m, m1, what, 'pipe');
  }
  function run(p: V3, q: V3, m0: V3 | null, m1: V3 | null, what: string) { const e = f.tee?.[0]; if (p === f.pts[0] && e) { const t = unit(sub(q, p)), l = 2 * e.R + 0.02; if (len(sub(q, p)) > l + 0.05) { const M = add(p, t, l); fitted(p, M, null, e); bare(M, q, null, m1, what); } else fitted(p, q, m1, e); } else bare(p, q, m0, m1, what); }
  function fittedBack(p: V3, q: V3, e: Tee) { const A0 = A; fitted(q, p, null, e); A = A0; }
  function turnFrame(d: V3) { A = unit(add(A, d, -dot(A, d))); }
}
/** a clevis hanger: a strap round the pipe, a rod up to what is over it (ASSUMED) */
function clevis(K: Kit, p: V3, s: V3, t: V3, ro: number, top: number) {
  const g = inch(0.19), W = inch(0.75), e = inch(0.06), h = ro + inch(2.2), pt = (r: number, a: number): P2 => [r * Math.cos(a), r * Math.sin(a)], r0 = ro * 1.0295 + e /* (the strap's flats clear the pipe) */, WH = 'a clevis hanger (ASSUMED)';
  for (let k = 0; k < 8; k++) { const a = Math.PI + Math.PI * k / 8, b = a + Math.PI / 8; K.prism(p, s, [0, 1, 0], t, [pt(r0, a), pt(r0 + g, a), pt(r0 + g, b), pt(r0, b)], -W, W, 'galv_deck', WH, 'hanger'); }
  for (const q of [1, -1]) K.prism(p, s, [0, 1, 0], t, [[q * r0, 0], [q * (r0 + g), 0], [q * (r0 + g), h], [q * r0, h]], -W, W, 'galv_deck', WH, 'hanger'); K.prism(p, s, [0, 1, 0], t, [[-r0 - g, h], [r0 + g, h], [r0 + g, h + g], [-r0 - g, h + g]], -W, W, 'galv_deck', WH, 'hanger');
  K.turn([p[0], 0, p[2]], 'y', [[p[1] + h + g, inch(0.25)], [top, inch(0.25)]], 'galv_deck', `${WH}, its rod`, 'hanger');
  // (the pipe rests in the strap: a saddle fills the gap)
  const sw = Math.min(inch(1.2), (r0 - ro * 1.0092) * 3.5);
  K.prism(p, s, [0, 1, 0], t, [[-sw, -r0 + sw * 0.2 + inch(0.01)], [0, -r0 + inch(0.01)], [sw, -r0 + sw * 0.2 + inch(0.01)], [sw, -ro * 1.0092 - 0.001], [-sw, -ro * 1.0092 - 0.001]], -W, W, 'galv_deck', `${WH}, its saddle`, 'hanger');
}
/** the letters' height on a marker: they stand on one flat of the band */
const markH = (ro: number) => Math.min(inch(2.2), ro * 0.263 * 0.66);
function marker(w: World, f: PipeDef, c: V3, t: V3, r: number, M: NonNullable<PipeDef['mark']>, A: V3) {
  const h = markH(r), side = unit(cross([0, 1, 0], t));
  const F = Math.PI / 12; for (const s of [1, -1]) { const p0 = Math.atan2(A[1], dot(A, side) * s), a = p0 + F * Math.round((-Math.PI / 6 - p0) / F), n = add([side[0] * s * Math.cos(a), Math.sin(a), side[2] * s * Math.cos(a)], t, 0), up: V3 = [-side[0] * s * Math.sin(a), Math.cos(a), -side[2] * s * Math.sin(a)], d: V3 = [-n[0], -n[1], -n[2]], z = cross(d, up), K = new Kit(w, { o: add(c, n, r), z, y: up, d }, f.src, `${f.tag}:mark`), way = dot(z, t) * M.flow > 0 ? 1 : -1, L = textWidth(M.text) * h, aw = h * 1.5, x0 = way > 0 ? -aw / 2 - h * 0.25 : aw / 2 + h * 0.25;
    letter(K, M.text, x0, -h / 2, h, inch(0.07), M.ink, 'its marker', 'text', false, false, true); const x1 = x0 + way * (L / 2 + h * 0.55); K.prism([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [[x1, -h * 0.13], [x1 + way * h * 0.8, -h * 0.13], [x1 + way * h * 0.8, h * 0.13], [x1, h * 0.13]], -inch(0.07), 0, M.ink, 'its marker, the arrow', 'text'); K.prism([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [[x1 + way * h * 0.8, -h * 0.42], [x1 + way * h * 1.5, 0], [x1 + way * h * 0.8, h * 0.42]], -inch(0.07), 0, M.ink, 'its marker, the arrow', 'text'); }
}
/** a painted line's valves are painted with it (2WTC-M1, -M3); on a white or bare line they are black iron (2WTC-M7) */
const bodyOf = (m: string) => /^(chw_green|steam_red|fsp_red)$/.test(m) ? m : 'valve_iron';
/** the handwheels: yellow on the chilled water (2MVC-008X, 2WTC-M9), else red (2WTC-M3) */
const wheelOf = (m: string) => m === 'chw_green' ? 'safety_yellow' : 'valve_wheel';
/** a Y strainer: the body between its flanges, the basket's leg down at 45 degrees with its blow-off */
/** half a Y strainer's length: its leg leaves at 45 degrees and must clear the covering (4": 14" over all, 10": 28", about as they were made) */
const strainerHalf = (f: PipeDef) => inch(Math.max(OD[String(f.size)] / 2 + (f.ins ?? 0), GATE.flange(f.size) / 2) + 1.2 * (OD[String(f.size)] / 2 + 0.4) + 1.75);
function strainer(w: World, f: PipeDef, c: V3, t: V3, half: number, _kind?: Fit, dir?: V3) {
  const S = f.size, dn: V3 = dir ?? (Math.abs(t[1]) > 0.7 ? [1, 0, 0] : [0, -1, 0]), y = unit(add(dn, t, -dot(dn, t))), K = new Kit(w, { o: c, z: t, y, d: cross(t, y) }, `${f.src}: Y strainer, ${S}"`, `${f.tag}:strainer`), F = 2 * half, fr = inch(GATE.flange(S) / 2), br = inch(OD[String(S)] / 2 + 0.4), ft = inch(0.4 + S * 0.045), M = bodyOf(f.mat); K.collide = S >= 2;
  K.turn(O, 'z', [[-F / 2, fr], [-F / 2 + ft, fr]], M, 'its flange', 'flange'); K.turn(O, 'z', [[F / 2 - ft, fr], [F / 2, fr]], M, 'its flange', 'flange'); K.turn(O, 'z', [[-F / 2 + ft, br], [F / 2 - ft, br]], M, 'its body', 'body');
  const d = unit(add(y, t, 1)), n = cross(d, cross(t, y)), Y = new Kit(w, { o: c, z: d, y: n, d: cross(d, n) }, K.src, K.tag), l0 = br * Math.SQRT2 + br, l1 = l0 + br * 0.9; Y.collide = K.collide; Y.turn(O, 'z', [[l0, br * 0.85], [l1, br * 0.85]], M, 'its basket\'s leg', 'body'); Y.turn(O, 'z', [[l1, br * 1.1], [l1 + ft, br * 1.1]], M, 'its cover', 'body'); Y.turn(O, 'z', [[l1 + ft, inch(0.5)], [l1 + ft + inch(2.5), inch(0.5)]], 'brass', 'its blow-off cock', 'body');
  // (the leg's root, between the run and its round part)
  Y.prism(O, [...n] as V3, [...cross(d, n)] as V3, d, [[-br * 0.6, -br * 0.6], [br * 0.6, -br * 0.6], [br * 0.6, br * 0.6], [-br * 0.6, br * 0.6]], l0 - br * 0.55, l0, M, 'its body', 'body');
}
/** a control valve (diaphragm on top, its air line's nipple), a pressure reducing valve (a larger top and a hand wheel, S5-9's note) or a check valve: a globe body between two flanges */
function control(w: World, f: PipeDef, c: V3, t: V3, half: number, kind: Fit, dir?: V3) {
  const S = f.size, u: V3 = dir ? dir : Math.abs(t[1]) > 0.7 ? unit(cross(t, Math.abs(t[1]) > 0.7 ? [0, 0, 1] : [0, 1, 0])) : [0, 1, 0], y = unit(add(u, t, -dot(u, t))), W = { strainer: '', trap: '', control: 'automatic control valve', prv: 'pressure reducing valve', check: 'check valve', safety: 'safety valve', mark: '' }[kind];
  const K = new Kit(w, { o: c, z: t, y, d: cross(t, y) }, `${f.src}: ${W}, ${S}"`, `${f.tag}:${kind}`), fr = inch(GATE.flange(S) / 2), br = inch(OD[String(S)] / 2 + 0.3), ft = inch(0.4 + S * 0.045), M = bodyOf(f.mat), b = Math.min(half - ft, br * 1.25), bg = Math.min(fr * 0.96, br * 1.32); K.collide = S >= 2;
  K.turn(O, 'z', [[-half, fr], [-half + ft, fr]], M, 'its flange', 'flange'); K.turn(O, 'z', [[half - ft, fr], [half, fr]], M, 'its flange', 'flange');
  K.turn(O, 'z', [[-half + ft, br], [-b * 0.7, bg]], M, 'its body', 'body'); K.turn(O, 'z', [[-b * 0.7, bg], [b * 0.7, bg]], M, 'its body', 'body'); K.turn(O, 'z', [[b * 0.7, bg], [half - ft, br]], M, 'its body', 'body');
  const rb = Math.min(b * 0.62, bg * 0.7), y0 = bg + inch(0.1), y1 = y0 + inch(0.7 + S * 0.05); K.turn(O, 'y', [[y0, rb * 1.25], [y1, rb * 1.25]], M, 'its bonnet\'s flange', 'bonnet'); if (kind === 'check') return;
  if (kind === 'safety') { const sr = rb * 0.95, t0 = y1; K.turn(O, 'y', [[t0, sr], [t0 + inch(6), sr]], M, 'its spring\'s bonnet', 'bonnet'); K.turn(O, 'y', [[t0 + inch(6), sr], [t0 + inch(7.5), sr * 0.55]], M, 'its cap', 'bonnet'); K.box(-inch(0.4), t0 + inch(7.5), -sr * 0.4, inch(0.4), t0 + inch(8.1), sr + inch(4.5), 'steel', 'its test lever', 'bonnet'); return; }
  const y2 = y1 + inch(2 + S * 0.45), y3 = y2 + inch(1.6 + S * 0.35), st = inch(0.35 + S * 0.02), rd = inch((kind === 'prv' ? 5.2 : 3.45) + S * 0.55); K.turn(O, 'y', [[y1, st], [y2, st]], 'steel', 'its stem', 'stem');
  for (const s of [-1, 1]) K.box(-inch(0.5), y1, s * rb * 0.95 - inch(0.3), inch(0.5), y2, s * rb * 0.95 + inch(0.3), M, 'its yoke', 'yoke');
  K.turn(O, 'y', [[y2, rd * 0.55], [(y2 + y3) / 2, rd]], 'equip_paint', 'its diaphragm\'s case', 'top'); K.turn(O, 'y', [[(y2 + y3) / 2, rd], [y3, rd * 0.55]], 'equip_paint', 'its diaphragm\'s case', 'top'); K.turn(O, 'y', [[y3, inch(0.4)], [y3 + inch(1.5), inch(0.4)]], 'brass', 'its connection', 'top');
  if (kind === 'prv') { K.turn(O, 'y', [[y3 + inch(1.5), inch(3)], [y3 + inch(2.1), inch(3)]], wheelOf(f.mat), 'its hand wheel (S5-9: "furnish and install one hand-wheel operator for each reducing valve")', 'wheel'); }
}
/** a float and thermostatic trap: a cast box with a bolted cover and its test cock */
function trap(w: World, f: PipeDef, c: V3, t: V3, half: number, _kind?: Fit, _dir?: V3) {
  const y: V3 = Math.abs(t[1]) > 0.7 ? [1, 0, 0] : [0, 1, 0], K = new Kit(w, { o: c, z: t, y, d: cross(t, y) }, `${f.src}: float and thermostatic trap`, `${f.tag}:trap`), i = inch, M = bodyOf(f.mat); K.collide = true;
  K.box(-half, -i(3), -i(3), half - i(1.2), i(4), i(3), M, 'its body', 'body'); K.box(half - i(1.2), -i(3.4), -i(3.4), half, i(4.4), i(3.4), M, 'its cover', 'body'); for (const a of [-1, 1]) for (const b of [-2.8, 0.5, 3.8]) K.turn([half, i(b), a * i(2.9)], 'z', [[0, i(0.3)], [i(0.35), i(0.3)]], 'steel', 'a bolt of its cover', 'bolt');
  K.turn([-half * 0.3, 0, 0], 'y', [[i(4), i(0.3)], [i(5.4), i(0.3)]], 'brass', 'its test valve (M-A-156, note 8)', 'body');
}
/** a gate valve at c on a pipe running along t: two flanges, the body, the bonnet, the yoke, the stem and a handwheel that turns */
function gate(w: World, f: PipeDef, v: ValveDef, c: V3, t: V3) {
  const S = f.size, up = unit(add(v.up, t, -dot(v.up, t))), s = cross(up, t), F = inch(GATE.face(S)), fr = inch(GATE.flange(S) / 2), br = inch(OD[String(S)] / 2 + Math.max(0.5, S * 0.04)), H = inch(v.high ?? GATE.high(S)), wr = inch(GATE.wheel(S) / 2), ft = inch(0.4 + S * 0.045), M = bodyOf(f.mat), name = `gate valve, ${S}": ${v.label}`;
  const K = new Kit(w, { o: c, z: t, y: up, d: s }, `${f.src}: ${name}`, `${f.tag}:valve`); K.collide = S >= 2;
  K.turn(O, 'z', [[-F / 2, fr], [-F / 2 + ft, fr]], M, 'its flange', 'flange'); K.turn(O, 'z', [[F / 2 - ft, fr], [F / 2, fr]], M, 'its flange', 'flange');
  if (S >= 2) { const nb = S < 4 ? 4 : S < 10 ? 8 : S < 16 ? 12 : S < 24 ? 16 : 20, bc = fr - inch(0.75 + S * 0.01), hb = inch(0.32 + S * 0.012); for (const g of [-1, 1]) for (let k = 0; k < nb; k++) { const a = 2 * Math.PI * (k + 0.5) / nb; K.turn([g * (F / 2 - ft), bc * Math.cos(a), bc * Math.sin(a)], 'z', [[0, hb], [-g * hb * 1.1, hb]], 'steel', 'a flange bolt', 'bolt'); } }
  const hw = F / 2 - ft, bw = Math.min(hw - (S >= 2 ? inch(0.42 + S * 0.016) : 0), br * 0.62), yB = br + inch(1.2 + S * 0.12), bonnet = yB + inch(0.5 + S * 0.05), yoke = H - inch(1.5 + S * 0.03);   // body, bonnet flange, bonnet, yoke's top
  // the body: the run through it in halves clear of the neck, the neck a turned piece about the stem
  K.turn(O, 'z', [[-hw, br], [-bw, br]], M, 'its body', 'body'); K.turn(O, 'z', [[bw, br], [hw, br]], M, 'its body', 'body');
  K.box(-bw, -br, -br, bw, yB, br, M, 'its body, the gate\'s seat', 'body'); K.box(-bw * 1.25, yB, -br * 1.12, bw * 1.25, bonnet, br * 1.12, M, 'its bonnet\'s flange', 'bonnet');
  const rb = Math.min(bw * 1.05, br * 0.8), yb1 = bonnet + (yoke - bonnet) * 0.3; K.turn([0, 0, 0], 'y', [[bonnet, rb], [yb1, rb * 0.55]], M, 'its bonnet', 'bonnet'); K.turn(O, 'y', [[yb1, rb * 0.7], [yb1 + inch(0.5 + S * 0.03), rb * 0.7]], M, 'its packing gland', 'bonnet');
  const y2 = yb1 + inch(0.5 + S * 0.03), arm = rb * 0.55, ah = inch(0.25 + S * 0.03); for (const g of [1, -1]) K.box(-ah, y2, g * arm, ah, yoke, g * (arm + ah * 1.4), M, 'its yoke', 'yoke'); K.box(-ah * 1.5, yoke, -arm - ah * 1.4, ah * 1.5, yoke + inch(0.6 + S * 0.03), arm + ah * 1.4, M, 'its yoke', 'yoke');
  const y3 = yoke + inch(0.6 + S * 0.03), st = inch(0.3 + S * 0.028); K.turn(O, 'y', [[y2, st], [yoke, st]], 'steel', 'its stem', 'stem');
  const wb = new World('wheel'), Hk = new Kit(wb, { ...K.f, o: O }, K.src, K.tag), rim = Math.max(inch(0.35), wr * 0.075), hub = Math.max(st * 1.6, inch(0.5)), th = rim * 1.3; Hk.collide = S >= 2;
  Hk.turn(O, 'y', [[0, hub], [th * 1.5, hub]], wheelOf(f.mat), 'its handwheel, the hub', 'wheel'); Hk.turn(O, 'y', [[th * 1.5, st], [th * 1.5 + (v.open ? inch(S * 0.8) : inch(0.5)), st]], 'steel', 'its stem, risen as far as its gate', 'wheel');
  for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, b = a + Math.PI / 8, p = (r: number, q: number): P2 => [r * Math.cos(q), r * Math.sin(q)]; Hk.prism(O, [1, 0, 0], [0, 0, 1], [0, 1, 0], [p(wr - 2 * rim, a), p(wr, a), p(wr, b), p(wr - 2 * rim, b)], th * 0.1, th * 1.1, wheelOf(f.mat), 'its handwheel, the rim', 'wheel'); }
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, d: V3 = [Math.cos(a), 0, Math.sin(a)], e: V3 = [-Math.sin(a), 0, Math.cos(a)]; Hk.prism(O, d, e, [0, 1, 0], [[hub * 1.0, -rim * 0.55], [(wr - 2 * rim) * 0.985, -rim * 0.55], [(wr - 2 * rim) * 0.985, rim * 0.55], [hub * 1.0, rim * 0.55]], th * 0.25, th * 0.95, wheelOf(f.mat), 'its handwheel, a spoke', 'wheel'); }
  const p = add(c, up, y3), m = mover(w, wb, () => ({ p, yaw: 0 })), on = v.open ? 1 : 0; w.doors.push({ leaf: m.parts[0].s, hinge: p, closedYaw: 0, swing: 1, open: on, target: on, label: v.label, locked: '', reach: wr, movers: [m], parts: m.parts, valve: { axis: up, turns: Math.min(12, 3 + S * 0.5) }, plant: { id: v.id, kind: 'valve', system: v.system, normal: v.open } });
}

// ---------------------------------------------------------------- a duct along its points
/** a point of a duct: x, y, z and the size from there on, where it changes (a across in plan, b high; on a riser a is across the way it came or goes); between two points of different size the whole leg is the taper */
export interface DuctDef {
  src: string; tag: string; what: string; pts: V3[]; /** [first point it holds from, a, b] */ size: [number, number, number][];
  /** the way a is measured on the first leg (default: level, across it) */ side?: V3;
  /** elbows: inside radius, feet; square: turning vanes */ r?: number; square?: number[];
  start?: 'flex' | 'plain'; end?: 'plain' | 'grille';
  /** registers: leg, how far along it, on which face (L, R seen the way it runs, B under it), wide, high (ft), label */ regs?: [number, number, 'L' | 'R' | 'B', number, number, string][];
  /** volume dampers: leg, how far along */ vds?: [number, number][]; /** reheat coils in the duct: leg, how far along its middle is, its name */ coils?: [number, number, string][];
  hang?: boolean; mat?: string; /** legs without joints, where two ducts lie side by side */ plain?: number[]; /** no joints here, where another duct joins it: leg, from, to */ bare?: [number, number, number][]; /** legs that keep the way of the one before and shift aside over their length */ shift?: number[];
}
/** the way of each of a duct's legs */
export function ductWays(f: Pick<DuctDef, 'pts' | 'shift'>): V3[] {
  const T = f.pts.slice(1).map((q, k) => unit(sub(q, f.pts[k])));
  // (a shifted leg runs along the leg beside it where that one goes its way, else along the axis it mostly follows)
  for (const k of f.shift ?? []) { const t = T[k], ax1 = (o?: V3) => !!o && Math.max(...o.map(Math.abs)) > 1 - 1e-9, near = [T[k - 1], T[k + 1]].find(o => ax1(o) && dot(o, t) > 0.5), j = [0, 1, 2].reduce((m, i) => Math.abs(t[i]) > Math.abs(t[m]) ? i : m, 0), ax: V3 = [0, 0, 0]; ax[j] = Math.sign(t[j]); T[k] = near ?? (Math.abs(t[j]) > 0.6 ? ax : k ? T[k - 1] : T[k + 1]); }
  return T;
}
/** its straight lengths with their width across and height, for what must stop at them or keep clear */
export function ductLegs(f: Pick<DuctDef, 'pts' | 'shift' | 'size' | 'side'>): { a: V3; b: V3; hw: number; hh: number }[] {
  const T = ductWays(f); let side: V3 = f.side ?? (Math.abs(T[0][1]) > 0.9 ? [1, 0, 0] : unit(cross([0, 1, 0], T[0])));
  return T.map((d, k) => { if (k) { const t = add(d, T[k - 1], -dot(d, T[k - 1])); if (len(t) > 0.02 && Math.abs(dot(unit(t), side)) > 0.5) side = unit(cross(cross(T[k - 1], side), d)); }
    const at = (n: number) => f.size.filter(q => q[0] <= n).pop()!, a = Math.max(at(k)[1], at(k + 1)[1]) / 2, b = Math.max(at(k)[2], at(k + 1)[2]) / 2, flat = Math.abs(side[1]) < 0.5; return { a: f.pts[k], b: f.pts[k + 1], hw: Math.abs(d[1]) > 0.7 ? Math.max(a, b) : flat ? a : b, hh: Math.abs(d[1]) > 0.7 ? Math.max(a, b) : flat ? b : a }; });
}
/** an outlet's or inlet's air (World.vents): its fan by the duct's name, its speed by the cfm noted on it, else 600 ft a minute */
function vent(w: World, tag: string, what: string, p: V3, d: V3, side: V3, a: number, b: number, way = 0) {
  const unit = /(?:ACS|ACR|VS|E)-S5-\d+[ABC]?/.exec(tag)?.[0]; if (!unit) return; const cfm = /([\d,]+) cfm/.exec(what), v = Math.min(30, cfm ? +cfm[1].replace(/,/g, '') / 60 / (a * b) : 10);
  w.vents.push({ unit, at: p, out: d, side, half: [a / 2, b / 2], v: (way || (/^(ACR|E)-/.test(unit) ? -1 : 1)) * v });
}
export function ductRun(w: World, f: DuctDef) {
  f.pts.forEach((q, k) => { if (k && len(sub(q, f.pts[k - 1])) < 1e-3) throw new Error(`${f.tag}: points ${k - 1} and ${k} are the same`); });
  const n = f.pts.length, T = ductWays(f), sz = (k: number): [number, number] => { let r: [number, number] = [f.size[0][1], f.size[0][2]]; for (const s of f.size) if (s[0] <= k) r = [s[1], s[2]]; return r; };
  const side0 = f.side ?? (Math.abs(T[0][1]) > 0.9 ? [1, 0, 0] as V3 : unit(cross([0, 1, 0], T[0]))), D = new Duct(w, f.src, f.tag, f.pts[0], T[0], side0, ...sz(0)), legs: { p: V3; d: V3; side: V3; a: number; b: number; l: number; at0: number }[] = [];
  const R = f.r ?? 0.6, cutOf = (k: number) => { if (k <= 0 || k >= n - 1) return 0; const a = Math.acos(Math.max(-1, Math.min(1, dot(T[k - 1], T[k])))); if (a < 1e-3) return 0; const t = unit(add(T[k], T[k - 1], -dot(T[k], T[k - 1]))); return { a, t } as unknown as number; };
  for (let k = 0; k + 1 < n; k++) {
    const [a0, b0] = sz(k), [a1, b1] = sz(k + 1), shifted = f.shift?.includes(k) ?? false, L = dot(sub(f.pts[k + 1], f.pts[k]), T[k]), taper = shifted || Math.abs(a0 - a1) > 1e-6 || Math.abs(b0 - b1) > 1e-6, c1 = cutOf(k + 1) as unknown as 0 | { a: number; t: V3 };
    // (where the last elbow left off to where the next begins)
    const from = dot(sub(D.p, f.pts[k]), T[k]); let back = 0; if (c1) { const along = Math.abs(dot(c1.t, D.side)) > 0.7, half = (along ? (taper ? a1 : D.a) : (taper ? b1 : D.b)) / 2; back = f.square?.includes(k + 1) ? half : (R + half) * Math.tan(c1.a / 2); }
    const run = L - from - back; if (run < -1e-6) throw new Error(`${f.tag} ${f.what}: no room for the elbow at point ${k + 1} (${run.toFixed(2)} ft)`);
    if (taper) { const e = sub(f.pts[k + 1], D.p); if (run > 1e-3) D.taper(run, a1, b1, shifted ? dot(e, D.side) : 0, shifted ? dot(e, D.third) : 0); }
    else {
      let left = run; if (k === 0 && f.start === 'flex') { D.flex(0.6); left -= 0.6; }
      const g: [number, number][] = []; legs.push({ p: D.p, d: D.d, side: D.side, a: D.a, b: D.b, l: left, at0: run - left + from }); void g; if (left > 1e-6) { const u0 = run - left + from; D.go(left, !f.plain?.includes(k), v => (f.bare ?? []).some(q => q[0] === k && v + u0 > q[1] - 0.12 && v + u0 < q[2] + 0.02), k ? inch(2.5) : 0); }
    }
    // (a slope and a turn in one elbow would roll the duct about its own axis: no tinsmith makes that)
    { const h = Math.hypot(D.d[0], D.d[2]), flat = Math.min(Math.abs(D.side[1]), Math.abs(D.third[1])); if (h > 0.3 && flat > 0.01) throw new Error(`${f.tag} ${f.what}: rolled ${(Math.asin(flat) * 180 / Math.PI).toFixed(0)} deg on leg ${k}: a slope and a turn in one elbow`); }
    if (c1) { if (f.square?.includes(k + 1)) { const t = unit(add(T[k + 1], T[k], -dot(T[k + 1], T[k]))); D.square(t); } else D.bend(c1.t, R, c1.a * 180 / Math.PI); }
  }
  if (f.end === 'grille') D.grille(f.what); else if (/spill/.test(f.what)) vent(w, f.tag, f.what, D.p, D.d, D.side, D.a, D.b, 1);
  const K = worldKit(w, f.src, f.tag), leg = (k: number) => { const t = T[k]; return legs.find(q => dot(q.d, t) > 0.999 && Math.abs(dot(sub(q.p, f.pts[k]), q.side)) < 0.05 && Math.abs(dot(sub(q.p, f.pts[k]), cross(q.d, q.side))) < 0.05 && dot(sub(q.p, f.pts[k]), t) > -0.01 && dot(sub(q.p, f.pts[k]), t) < len(sub(f.pts[k + 1], f.pts[k]))); };
  // (what sits on a sheet sits in its middle, clear of the joints)
  const mid = (q: { p: V3; d: V3; l: number }, k: number, at: number) => { const o = dot(sub(q.p, f.pts[k]), q.d); if (f.plain?.includes(k)) return at; const s = Math.min(Math.max(0, Math.round((at - o - 2.05 - (k ? inch(2.5) : 0)) / 4)), Math.max(0, Math.floor((q.l - (k ? inch(2.5) : 0) - 0.6 - 1e-6) / 4))), e = k ? inch(2.5) : 0, a0 = e + s * 4 + inch(1.25), a1 = q.l - e - s * 4 <= 4.6 ? q.l : e + (s + 1) * 4; return o + (a0 + a1) / 2; };
  const J = inch(1.125);   // (a register's collar reaches out past the joints)
  for (const [k, at, face, rw, rh, label] of f.regs ?? []) { const q = leg(k); if (!q) throw new Error(`${f.tag}: no leg ${k} for a register`); const up = cross(q.d, q.side), u: V3 = up[1] < 0 ? [-up[0], -up[1], -up[2]] : up, right = cross(q.d, u), out: V3 = face === 'B' ? [-u[0], -u[1], -u[2]] : face === 'R' ? right : [-right[0], -right[1], -right[2]], half = face === 'B' ? q.b / 2 : q.a / 2, c = add(add(f.pts[k], q.d, mid(q, k, at)), out, half);
    const G2 = new Duct(w, `${f.src}: register ${label}`, f.tag, c, out, q.d, rw, rh, f.mat ?? 'casing_cream'); G2.go(inch(2.5) + J, false); G2.grille(`register ${label}`); }
  for (const [k, at] of f.vds ?? []) { const q = leg(k); if (!q) continue; const up = cross(q.d, q.side), u: V3 = up[1] < 0 ? [-up[0], -up[1], -up[2]] : up, right = cross(q.d, u), c = add(add(f.pts[k], q.d, mid(q, k, at) - inch(2)), right, q.a / 2), V = 'a volume damper\'s quadrant ("V.D.", M-A-3 rev 7)';
    K.prism(c, q.d, u, right, [[-inch(2), -inch(2)], [inch(2), -inch(2)], [inch(2), inch(2)], [-inch(2), inch(2)]], 0, inch(0.12), 'galv_deck', V, 'vd'); K.prism(c, q.d, u, right, [[-inch(0.5), -inch(0.6)], [inch(5.5), -inch(0.4)], [inch(5.5), inch(0.4)], [-inch(0.5), inch(0.6)]], inch(0.12), inch(0.35), 'steel', `${V}, its handle`, 'vd'); K.prism(c, q.d, u, right, [[-inch(0.3), -inch(0.3)], [inch(0.3), -inch(0.3)], [inch(0.3), inch(0.3)], [-inch(0.3), inch(0.3)]], inch(0.35), inch(0.8), 'steel', `${V}, its nut`, 'vd'); }
  for (const [k, at, name] of f.coils ?? []) { const q = leg(k); if (!q) throw new Error(`${f.tag}: no leg ${k} for ${name}`); const up = cross(q.d, q.side), u: V3 = up[1] < 0 ? [-up[0], -up[1], -up[2]] : up, right = cross(q.d, u), c = add(f.pts[k], q.d, mid(q, k, at)), V = `reheat coil ${name} (M-A-3 rev 7; its casing's size ASSUMED)`, ha = q.a / 2 + inch(3), hb = q.b / 2 + inch(3);
    const ring = (l0: number, l1: number, A: number, B: number, mat: string, what: string) => { const a = q.a / 2 + inch(0.05), b = q.b / 2 + inch(0.05); for (const [x0, x1, y0, y1] of [[-A, A, b, B], [-A, A, -B, -b], [a, A, -b, b], [-A, -a, -b, b]]) K.prism(c, u, right, q.d, [[y0, x0], [y1, x0], [y1, x1], [y0, x1]], l0, l1, mat, `${V}: ${what}`, 'coil'); };
    ring(-inch(4), inch(4), ha, hb, 'galv_deck', 'its casing'); for (const s of [-1, 1]) ring(s > 0 ? inch(4) : -inch(4.25), s > 0 ? inch(4.25) : -inch(4), ha + inch(1.5), hb + inch(1.5), 'steel', 'its flange');
    for (const e of [-1, 1]) { const o = add(add(add(c, right, ha), u, e * (hb - inch(4))), q.d, 0), n = 8, r = inch(0.95), poly = Array.from({ length: n }, (_, i) => [r * Math.cos((i + 0.5) * 2 * Math.PI / n), r * Math.sin((i + 0.5) * 2 * Math.PI / n)] as [number, number]); K.prism(o, u, q.d, right, poly, 0, inch(5), 'steel', `${V}: its ${e > 0 ? 'steam' : 'condensate'} connection`, 'coil'); K.prism(o, u, q.d, right, poly.map(v => [v[0] * 1.5, v[1] * 1.5] as [number, number]), inch(5), inch(6.5), 'black_paint', `${V}: the union on it`, 'coil'); } }
  if (f.hang !== false) for (const q of legs) if (Math.abs(q.d[1]) < 0.05 && q.l > 3) { const m = Math.max(1, Math.round(q.l / 8)); for (let j = 0; j < m; j++) { let at = q.l * (j + 0.5) / m; const ph = ((at - inch(1.25)) % 4 + 4) % 4; if (q.l > 1 && (ph < 0.25 || ph > 3.7)) at += 0.5; const fl = Math.abs(q.side[1]) < 0.5; hangLater(w, { src: f.src, tag: f.tag, p: add(q.p, q.d, at), d: q.d, side: unit(cross([0, 1, 0], q.d)), a: fl ? q.a : q.b, b: fl ? q.b : q.a, from: 0.3 - at, to: q.l - at - 0.3 }); } }
  return D;
}
