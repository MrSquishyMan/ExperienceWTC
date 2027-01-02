// TOWER A: B1's ducts (v2.23.3): IS S7-1, -2, -7, -8, -9, -12, -13, -15, RA S7-1, -6, -7, -10, the toilets' exhaust TX S7-1 and -1A, VS S7-9 and -10 up from B2, and IS S7-20 and -25 down from the 7th floor for the Concourse's west windows.
//   M-A-12 rev 4, laid by tools/plans/b1_ducts.py; its ceiling diffusers (M-A-146 rev 10: type DFE), registers, the two layers of vermiculite plaster and the insulation are made here.
import type { V3 } from '../core/math';
import { cross, dot, norm as unit, sub } from '../core/math';
import { World } from '../world/world';
import { Kit } from '../gen/kit';
import type { P2 } from '../gen/plate';
import { openLater } from '../gen/openings';
import { ductLegs, ductRun, ductWays, hangLater, type DuctDef } from '../gen/mep';
import D from '../../data/tower_a/b1_ducts.json';

type Row = { name: string; what: string; pts: V3[]; size: [number, number, number][]; cfm?: string; /** covered with wire lath and vermiculite plaster */ cover?: number; /** insulated, so many inches */ insul?: number; noriser?: number; cut?: number[][]; /** the other half of a split lies on this side of its first leg: no covering between the two */ split?: 'L' | 'R'; /** it leaves the slanting leg of another: cut along that one's side */ trim?: [string, number] } & Partial<Omit<DuctDef, 'src' | 'tag' | 'what' | 'pts' | 'size'>>;
const S = 'M-A-12 rev 4', i = (v: number) => v / 12, tagOf = (n: string) => `mech:duct:${n.replace(/[ ,:']+/g, '_')}`, GAP = 0.05, UP: V3 = [0, 1, 0];
const add = (a: V3, b: V3, s = 1): V3 => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];

export function buildB1Ducts(w: World): number {
  const bad: string[] = [];
  for (const { cfm, name, what, cover, insul, noriser, vds, cut, split, trim, ...d } of D.ducts as unknown as Row[]) try {
    const src = `${S}: ${name}`, tag = tagOf(name), t = cover ? 2 : insul ?? 0; void noriser;
    for (const [x0, y0, z0, x1, y1, z1] of cut ?? []) openLater(w, { k: 1, c: [(x0 + x1) / 2, 0, (z0 + z1) / 2], from: y0, to: y1, rect: [(x1 - x0) / 2, (z1 - z0) / 2], on: s => s.tag.startsWith('arch:b1w') });
    ductRun(w, { ...d, ...(t ? { cover: t, plain: d.pts.map((_, k) => k), hang: false } : vds ? { vds } : {}), src, tag, what: cfm ? `${what}, ${cfm}` : what });
    if (/, plenum at N|^VS S7-9/.test(name)) { const keep = w.solids.filter(s => s.tag !== `${tag}:collar`); w.solids.length = 0; for (const s of keep) w.solids.push(s); }      // (it lies in the wall's notch: no angles round it)
    if (t) jacket(w, { ...d, src, tag, split }, i(t), vds ?? [], cover ? ['sfrm', 'its covering, two layers of wire lath and 1" vermiculite plaster'] : ['jacket_white', 'its insulation, 1" in a canvas jacket (the sheet: insulated by the specification; its thickness ASSUMED)']);
  } catch (e) { bad.push((e as Error).message); }
  // the coverings open where one duct goes into another: a branch's own runs in to the main's sheet, and to the window plenum's
  const ROWS = D.ducts as unknown as Row[], covered = new Set(ROWS.filter(q => q.cover || q.insul).map(q => `${tagOf(q.name)}:cover`)), half = (q: Row, k: number): [number, number] => { let r: [number, number] = [q.size[0][1] / 2, q.size[0][2] / 2]; for (const s of q.size) if (s[0] <= k) r = [s[1] / 2, s[2] / 2]; return r; };
  for (const q of ROWS) { const t = q.cover ? GAP + i(2) : q.insul ? GAP + i(q.insul) : 0.002, own = tagOf(q.name), n = q.pts.length, L = ductWays(q as unknown as DuctDef), on = (s: { tag: string }) => covered.has(s.tag) && s.tag !== `${own}:cover`;
    const open = (p: V3, d: V3, k: number, far: number) => { if (Math.abs(d[1]) > 0.5) { const [a, b] = half(q, k), x = !q.side || Math.abs(q.side[0]) > 0.7; if (!t || q.cover) return; openLater(w, { k: 1, c: [p[0], 0, p[2]], from: p[1] - 0.02, to: p[1] + 0.35, rect: x ? [a + 0.01, b + 0.01] : [b + 0.01, a + 0.01], on }); return; } const s = unit(cross(UP, d)), [a, b] = half(q, k), o = dot(p, d); openLater(w, { F: [s, UP, d], k: 2, c: [dot(p, s), p[1], 0], from: o - 0.02, to: o + far, rect: [a + t + 0.002, b + t + (far > 0.26 ? 0.02 : 0.07)], on }); };
    if (q.start !== 'cap') open(q.pts[0], L[0], 0, q.trim ? 1.9 : 0.3); if (q.end !== 'cap' && q.end !== 'grille') open(q.pts[n - 1], L[n - 2].map(v => -v) as V3, n - 2, 0.25);
    if (/, plenum at N/.test(q.name)) for (const j of [0, n - 1]) { const p = q.pts[j], [a, b] = half(q, 0); openLater(w, { k: 2, c: [p[0], p[1], 0], from: p[2] - 0.125, to: p[2] + 0.125, rect: [a + 0.113, b + 0.113], on: s => on(s) && /_branch_/.test(s.tag) }); }      // (its blank's flange)
    if (q.trim) { const m = ROWS.find(r => r.name === q.trim![0])!, k = q.trim[1], M = ductWays(m as unknown as DuctDef), T = M[k], s = unit(cross(UP, T)), O = m.pts[k], l = Math.hypot(...sub(m.pts[k + 1], O)), a = half(m, k)[0]; openLater(w, { F: [T, UP, s], k: 2, c: [dot(O, T) + l / 2, O[1], 0], from: dot(O, s) - a, to: dot(O, s) + a + 0.012, rect: [l / 2 + 3, 2], on: u => u.tag.startsWith(`${own}:`) }); } }
  for (const q of D.diffusers as Diffuser[]) diffuser(w, q);
  for (const q of D.ceilings as { at: V3; w: number; h: number; what: string; where: string; up: number; into: string }[]) {
    const [x, y, z] = q.at, tag = tagOf(`register, ${q.where}, B1`);
    ductRun(w, { src: `${S}: register, ${q.where}, B1`, tag, what: `${q.what}: in the ceiling, its neck from the duct over it`, pts: [[x, q.up, z], [x, y, z]], size: [[0, i(q.w), i(q.h)]], side: [1, 0, 0], start: 'plain', end: 'grille', rim: 0.9, plain: [0], hang: false, mat: 'galv_sheet' });
    openLater(w, { k: 1, c: [x, 0, z], from: y - 0.05, to: y + 0.35, rect: [i(q.w / 2 + 0.05), i(q.h / 2 + 0.05)], on: s => CEIL.test(s.tag) }); openLater(w, { k: 1, c: [x, 0, z], from: y - 0.05, to: y + 0.35, rect: [i(q.w / 2 + 0.95), i(q.h / 2 + 0.95)], on: s => s.tag === 'arch:b1c:edge' });
    openLater(w, { k: 1, c: [x, 0, z], from: q.up - 0.03, to: q.up + 0.03, rect: [i(q.w / 2 - 0.2), i(q.h / 2 - 0.2)], on: s => s.tag.startsWith(`${tagOf(q.into)}:`) && /:(duct|taper)$/.test(s.tag) });
  }
  // the collars of the window plenums, 2" wide, up through SCA-12's slots beside the spandrel (where SCA-12 has none, through an opening of their own); closed with a sheet until the Concourse's grilles come
  (D.plenums as { at: V3; l: number; x?: number; cut?: boolean }[]).forEach((q, n) => {
    const [x, y, z] = q.at, tag = `mech:duct:window_collar_${n + 1}_B1`, TOP1 = 7.52, h: [number, number] = q.x ? [i(q.l / 2), i(1)] : [i(1), i(q.l / 2)];
    ductRun(w, { src: `${S}, detail SL-A: a window plenum's collar`, tag, what: `the Concourse's west windows: the collar of a linear grille, 2" x ${q.l}"`, pts: [[x, y + 0.004, z], [x, TOP1, z]], size: [[0, 2 * h[0], 2 * h[1]]], side: [1, 0, 0], end: 'cap', plain: [0], hang: false, mat: 'galv_sheet' });
    openLater(w, { k: 1, c: [x, 0, z], from: y - 0.1, to: y + 0.4, rect: [h[0] + 0.01, h[1] + 0.01], on: s => covered.has(s.tag) });
    if (q.cut) openLater(w, { k: 1, c: [x, 0, z], from: 6.8, to: TOP1 + 0.1, rect: [h[0] + 0.01, h[1] + 0.01], on: s => /^arch:(f1:slab|f1:casing|b5:edge)/.test(s.tag) });
    // (where a wall runs up under the slot: notched round the plenum and its collar)
    if (!q.x) for (const [hx, hz, y0, y1] of [[0.83, h[1] + 0.3, y - 1.25, y + 0.25], [h[0] + i(1.25), h[1] + i(1.25), y + 0.2, 8]]) openLater(w, { k: 1, c: [hx > 0.5 ? x + 0.38 : x, 0, z], from: y0, to: y1, rect: [hx, hz], on: s => /^arch:(b1w|b5:edge)/.test(s.tag) });
  });
  if (bad.length) throw new Error(bad.join('\n')); return D.ducts.length;
}
const CEIL = /^arch:b1c:(tile|tee|carrier|cross)/;
/** their straight lengths, for what must keep clear of them */
export const b1DuctLines = () => (D.ducts as unknown as Row[]).flatMap(q => ductLegs(q).map(l => ({ ...l, hw: l.hw + (q.cover ? 0.217 : q.insul ? 0.134 : 0), hh: l.hh + (q.cover ? 0.217 : q.insul ? 0.134 : 0), name: q.name })));

// ---------------------------------------------------------------- what is put round a duct
/** plates round every leg, mitred where it turns, parallel to its sheets where it grows or shifts (a leg changes its plan or its height, never both); hangers and damper handles outside them */
function jacket(w: World, f: (DuctDef & { split?: 'L' | 'R' }) | (Omit<Row, 'name' | 'what'> & { src: string; tag: string }), th: number, vds: [number, number][], [mat, what]: [string, string]) {
  const P = f.pts, T = ductWays(f as DuctDef), n = P.length, last = T.length - 1, sz = (k: number): [number, number] => { let r: [number, number] = [f.size[0][1] / 2, f.size[0][2] / 2]; for (const s of f.size) if (s[0] <= k) r = [s[1] / 2, s[2] / 2]; return r; };
  const regs = f.regs ?? [], capEnd = f.end === 'cap', capStart = f.start === 'cap';
  for (let k = 0; k <= last; k++) {
    const t = T[k], O = P[k], e = sub(P[k + 1], O), L = dot(e, t), mine = (u: { tag: string }) => u.tag === `${f.tag}:cover`; if (Math.abs(t[1]) > 0.5) { riser(k); continue; }
    const s = unit(cross(UP, t)), ds = dot(e, s), dy = e[1] - dot(t, [0, e[1], 0]), K = new Kit(w, { o: O, z: s, y: UP, d: t }, f.src, f.tag), swell = f.swell?.includes(k) ?? false; K.collide = true;
    const [a0, b0] = sz(k), [a1, b1] = f.swell?.includes(k + 1) ? sz(k) : sz(k + 1), M = (j: number): ((q: number) => number) => { const o = T[j - 1], p = T[j]; if (!o || !p || Math.abs(o[1]) > 0.5 || Math.abs(p[1]) > 0.5 || dot(o, p) > 0.9999) return () => 0; const m = unit(add(o, p)); return q => -q * dot(s, m) / dot(t, m); }, m0 = M(k), m1 = M(k + 1);
    void swell; const up = k > 0 && Math.abs(T[k - 1][1]) > 0.5, below = up && P[k - 1][1] < O[1] /* (the riser comes from below: open under it, closed over it) */, rb = up ? sz(k - 1)[1] : 0;      // (under a riser: closed behind it, open over its foot)
    const x0 = up ? -(rb + GAP + th) : k === 0 && capStart ? -GAP : 0, x1 = k === last && capEnd ? L + GAP : L, plates = (A: P2[], lo: number, hi: number, name = what) => K.prism([0, 0, 0], [0, 0, 1], [1, 0, 0], UP, A, lo, hi, mat, name, 'cover');
    const g = GAP, A0 = a0 + g, A1 = a1 + g;
    if (Math.abs(dy) < 1e-3 && Math.abs(b0 - b1) < 1e-6) {
      const at0 = (q: number) => x0 + m0(q), at1 = (q: number) => x1 + m1(q), o0 = A0 + th, o1 = A1 + th, top = b0 + g, tx = up ? rb + g : x0;
      const [u0, u1] = below ? [-top - th, -top] : [top, top + th]; plates([[up ? tx : tx + m0(-o0), -o0], [at1(-o1), ds - o1], [at1(o1), ds + o1], [up ? tx : tx + m0(o0), o0]], u0, u1);
      plates([[at0(-o0), -o0], [at1(-o1), ds - o1], [at1(o1), ds + o1], [at0(o0), o0]], below ? top : -top - th, below ? top + th : -top);
      for (const q of [-1, 1]) plates(q > 0 ? [[at0(A0), A0], [at1(A1), ds + A1], [at1(o1), ds + o1], [at0(o0), o0]] : [[at0(-o0), -o0], [at1(-o1), ds - o1], [at1(-A1), ds - A1], [at0(-A0), -A0]], -top, top);
      if (up) { plates([[x0, -A0], [x0 + th, -A0], [x0 + th, A0], [x0, A0]], -top, top); }
      if (k === 0 && capStart) plates([[x0 - th, -o0], [x0, -o0], [x0, o0], [x0 - th, o0]], -top - th, top + th);
      if (k === last && capEnd) plates([[x1, ds - o1], [x1 + th, ds - o1], [x1 + th, ds + o1], [x1, ds + o1]], -top - th, top + th);
    } else {
      const el = (A: P2[], z0: number, z1: number) => K.prism([0, 0, 0], [0, 0, 1], UP, [1, 0, 0], A, z0, z1, mat, what, 'cover'), h0 = b0 + g, h1 = b1 + g, o = A0 + th;
      el([[x0, h0], [x1, dy + h1], [x1, dy + h1 + th], [x0, h0 + th]], -o, o); el([[x0, -h0 - th], [x1, dy - h1 - th], [x1, dy - h1], [x0, -h0]], -o, o);
      for (const q of [-1, 1]) el([[x0, -h0], [x1, dy - h1], [x1, dy + h1], [x0, h0]], q > 0 ? A0 : -o, q > 0 ? o : -A0);
    }
    // (at a turn, a split and an end: clear of the elbow's throat, of the other half, of the blank's flange)
    const clip = (A: V3, N2: V3, c: number, from: number, to: number, ha: number, hb: number) => openLater(w, { F: [A, UP, N2], k: 2, c: [c, O[1], 0], from, to, rect: [ha, hb], on: mine }), ot = dot(O, t), os = dot(O, s);
    if (k < last && Math.abs(T[k + 1][1]) < 0.5 && dot(t, T[k + 1]) < 0.9999) { const B = T[k + 1], sb = unit(cross(UP, B)), c = P[k + 1], [an, bn] = sz(k + 1), q0 = GAP - 0.004; openLater(w, { F: [sb, UP, B], k: 2, c: [dot(c, sb), c[1], 0], from: dot(c, B) - 0.3, to: dot(c, B) + a1 + 0.6, rect: [an + q0, bn + q0], on: mine }); openLater(w, { F: [s, UP, t], k: 2, c: [dot(c, s), c[1], 0], from: dot(c, t) - an - 0.6, to: dot(c, t) + 0.3, rect: [a1 + q0, b1 + q0], on: mine }); }
    if (k === 0 && f.split) { const g2 = f.split === 'R' ? -1 : 1, e0 = a0 + 0.006, lo = g2 > 0 ? os + e0 : os - e0 - 2, hi = lo + 2; clip(t, s, ot + L / 2 + 0.5, lo, hi, L / 2 + 0.52 + a1, b0 + GAP + th + 0.02); }
    if (k === last && capEnd) clip(s, t, os + ds, ot + L - 0.13, ot + L + 0.113, a1 + 0.113, b1 + 0.113); if (k === 0 && capStart) clip(s, t, os, ot - 0.113, ot + 0.13, a0 + 0.113, b0 + 0.113);
    // (its registers stand out through it)
    for (const [leg, at, face, rw, rh] of regs) if (leg === k && face !== 'B') { const q = face === 'R' ? cross(t, UP) : cross(UP, t), c = add(add(O, t, at), q, a0 + g); openLater(w, { F: [t, UP, q], k: 2, c: [dot(c, t), c[1], 0], from: dot(c, q) - 0.02, to: dot(c, q) + th + 0.02, rect: [rw / 2 + i(4.5), rh / 2 + 0.01], on: u => u.tag === `${f.tag}:cover` }); }
    if (L > 3 && Math.abs(ds) < 1e-6 && Math.abs(dy) < 1e-3) { const m = Math.max(1, Math.round(L / 8)); for (let j = 0; j < m; j++) { const at = L * (j + 0.5) / m; hangLater(w, { src: f.src, tag: f.tag, p: add(O, t, at), d: t, side: unit(cross(UP, t)), a: 2 * (a0 + g + th), b: 2 * (b0 + g + th), from: 0.3 - at, to: L - at - 0.3 }); } }
    for (const [leg, at] of vds) if (leg === k) { const V = 'a volume damper\'s quadrant ("V.D."), outside the covering', z = a0 + g + th, q = (x: number, y: number, x2: number, y2: number, lo: number, hi: number, m: string, nm: string) => K.prism([z, 0, at], [0, 0, 1], UP, [1, 0, 0], [[i(x), i(y)], [i(x2), i(y)], [i(x2), i(y2)], [i(x), i(y2)]], i(lo), i(hi), m, nm, 'vd');
      q(-2, -2, 2, 2, 0, 0.12, 'galv_deck', V); q(-0.5, -0.4, 5.5, 0.4, 0.12, 0.35, 'steel', `${V}, its handle`); q(-0.3, -0.3, 0.3, 0.3, 0.35, 0.8, 'steel', `${V}, its nut`); }
  }
  /** the riser over (or under) a level leg: four plates */
  function riser(k: number) {
    const a = f.side ?? [1, 0, 0] as V3, c = cross(UP, a), [ha, hb] = sz(k), A = ha + GAP, B = hb + GAP, y0 = Math.min(P[k][1], P[k + 1][1]), y1 = Math.max(P[k][1], P[k + 1][1]), nx = T[k + 1], foot = nx && Math.abs(nx[1]) < 0.5 && P[k + 1][1] < P[k][1] ? sz(k + 1)[1] + GAP + th : 0;
    if (!foot) return; openLater(w, { F: [a, UP, c], k: 1, c: [dot(P[k], a), 0, dot(P[k], c)], from: 7.0, to: 7.6, rect: [A + th + 0.01, B + th + 0.01], on: u => /^arch:f1:slab/.test(u.tag) });
    const K = new Kit(w, { o: [P[k][0], 0, P[k][2]], z: c, y: UP, d: a }, f.src, f.tag), b = (p: P2[]) => K.prism([0, 0, 0], [0, 0, 1], [1, 0, 0], UP, p, y0 + foot, y1, mat, what, 'cover'); K.collide = true;
    for (const q of [-1, 1]) { const u0 = q > 0 ? A : -A - th, v0 = q > 0 ? B : -B - th; b([[u0, -B - th], [u0 + th, -B - th], [u0 + th, B + th], [u0, B + th]]); b([[-A, v0], [A, v0], [A, v0 + th], [-A, v0 + th]]); }
    // (behind it the level leg's back stands up to the riser's own)
  }
}

// ---------------------------------------------------------------- the ceiling diffusers: M-A-146 rev 10: T&B type DFE, steel, baked enamel: A1 12 x 12, A2 24 x 24, a round neck
interface Diffuser { at: V3; side: number; neck: number; cfm: number; kind: string; low: number; duct: string; plaster?: number }
function diffuser(w: World, q: Diffuser) {
  const [x, y, z] = q.at, tag = tagOf(q.duct), src = `${S}: a ceiling diffuser ${q.kind}, ${q.side} x ${q.side}, a ${q.neck}" neck, ${q.cfm} cfm (M-A-146 rev 10: T&B DFE)`, K = new Kit(w, { o: [x, 0, z], z: [1, 0, 0], y: UP, d: [0, 0, 1] }, src, tag), t = i(0.06), lo = q.low, R0 = i(q.side / 2 - 0.55), rn = i(q.neck / 2);
  const ring = (r: number, y0: number, y1: number, th: number, mat: string, what: string, kind = 'grille') => { for (const s of [-1, 1]) { K.box(s < 0 ? -r : r - th, y0, -r, s < 0 ? -r + th : r, y1, r, mat, what, kind); K.box(-r + th, y0, s < 0 ? -r : r - th, r - th, y1, s < 0 ? -r + th : r, mat, what, kind); } };
  // its frame in the ceiling's opening, the pan over it, the neck of twelve sides up into the duct
  ring(R0, lo, lo + i(0.9), i(0.7), 'enamel', 'its frame, in the ceiling'); const yp = lo + i(2.6); ring(R0 - i(0.1), lo + i(0.9), yp, t, 'galv_sheet', 'its pan', 'neck'); ring(R0 - i(0.1), yp, yp + t, R0 - i(0.1) - rn * 0.9, 'galv_sheet', 'its pan', 'neck');
  const m = 12, h = Math.PI / m; for (let k = 0; k < m; k++) { const a = 2 * h * k, d: V3 = [Math.cos(a), 0, Math.sin(a)], e: V3 = [-Math.sin(a), 0, Math.cos(a)], r0 = rn - t, w0 = r0 * Math.tan(h), w1 = rn * Math.tan(h); K.prism([0, 0, 0], d, e, UP, [[r0, -w0], [rn, -w1], [rn, w1], [r0, w0]], yp + t, y - 0.002, 'galv_sheet', 'its neck, up into the duct', 'neck'); }
  // the louvres: square frames one inside the other, each a sheet sloping up and in from a rolled lip; the middle closed
  const core = Math.max(i(1.6), R0 * 0.24), nT = q.side > 12 ? 4 : 3, out = R0 - i(0.75), pitch = (out - core) / nT;
  for (let k = 0; k < nT; k++) { const R = out - pitch * k, y0 = lo + i(0.12), run = pitch * 1.1, rise = Math.min(run * 0.75, i(2.1)); ring(R, y0 - i(0.07), y0 + i(0.07), i(0.15), 'enamel', 'a tier of its louvres, its rolled lip');
    for (const [A, N] of [[[0, 0, 1], [1, 0, 0]], [[0, 0, 1], [-1, 0, 0]], [[1, 0, 0], [0, 0, 1]], [[1, 0, 0], [0, 0, -1]]] as [V3, V3][]) K.prism([0, y0, 0], N, UP, A, [[R - i(0.16), i(0.08)], [R - i(0.22), i(0.05)], [R - run - i(0.055), rise - i(0.03)], [R - run, rise]], -R + i(0.2), R - i(0.2), 'enamel', 'a tier of its louvres, a sheet sloping up', 'grille', [[-Math.SQRT1_2, 0, Math.SQRT1_2, -0.001], [-Math.SQRT1_2, 0, -Math.SQRT1_2, -0.001]]); }
  K.box(-core + i(0.3), lo + i(0.1), -core + i(0.3), core - i(0.3), lo + i(0.18), core - i(0.3), 'enamel', "its core's plate", 'grille'); K.turn([0, lo + i(0.18), 0], 'y', [[0, i(0.3)], [i(2.3), i(0.3)]], 'galv_sheet', 'the stem its core hangs by', 'grille');
  K.turn([0, yp + i(0.3), 0], 'y', [[0, rn - t * 1.5], [t, rn - t * 1.5]], 'black_paint', 'the dark up its neck', 'grille');
  openLater(w, { k: 1, c: [x, 0, z], from: y - i(0.25), to: y + i(0.25), rect: [rn * 0.68, rn * 0.68], on: s => s.tag.startsWith(`${tag}:`) && /:(duct|taper)$/.test(s.tag) });
  openLater(w, { k: 1, c: [x, 0, z], from: lo - i(0.5), to: lo + i(q.plaster ? 2.9 : 4.5), rect: [R0 + i(0.04), R0 + i(0.04)], on: s => CEIL.test(s.tag) });
}
