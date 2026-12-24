// Generators: structural steel.  Every member is built from plates (oriented boxes), at its true section.
//   wideFlange: rolled WF / B beams (top flange, web, bottom flange) along any axis
//   hSection:   built-up H (two plates on the wall faces + a web): the exterior wall's bracing (type G, 1-A2-57) and struts
//   boxColumn:  welded box columns (drawn true size in the user's Revit plans)
import type { V3 } from '../core/math';
import type { Solid, World } from '../world/world';
import { polyPlate, type P2 } from './plate';

/** rolled shapes (inches): d, bf, tf, tw.  CATALOG: AISC dimensions (1960s WF / B series, close to the later W shapes) */
export const SHAPES: Record<string, [number, number, number, number]> = {
  '8B13': [8.0, 4.0, 0.254, 0.23], '8WF17': [8.0, 5.25, 0.308, 0.23], '8WF28': [8.06, 6.54, 0.463, 0.285],
  '10B15': [10.0, 4.0, 0.27, 0.23], '10WF21': [9.9, 5.75, 0.34, 0.24], '10WF25': [10.08, 5.76, 0.43, 0.252], '10WF29': [10.22, 5.8, 0.5, 0.289], '10WF33': [9.73, 7.96, 0.435, 0.29],
  '12B14': [11.91, 3.97, 0.225, 0.2], '12B16.5': [12.0, 4.0, 0.269, 0.23], '12B19': [12.16, 4.0, 0.35, 0.235], '12B22': [12.31, 4.03, 0.425, 0.26],
  '12WF27': [11.96, 6.5, 0.4, 0.24], '12WF36': [12.24, 6.56, 0.54, 0.305], '14B22': [13.72, 5.0, 0.335, 0.23], '14WF30': [13.84, 6.73, 0.385, 0.27],
  '14WF43': [13.66, 8.0, 0.528, 0.308], '16WF36': [15.85, 6.99, 0.428, 0.299], '16WF40': [16.0, 7.0, 0.503, 0.307],
  '16WF45': [16.12, 7.04, 0.563, 0.346], '18WF50': [18.0, 7.5, 0.57, 0.358], '16B26': [15.65, 5.5, 0.345, 0.25],
  '8B15': [8.12, 4.015, 0.314, 0.245], '14WF34': [14.0, 6.75, 0.453, 0.287],
  '18WF45': [17.86, 7.477, 0.499, 0.335], '18WF55': [18.12, 7.532, 0.63, 0.39], '18WF60': [18.24, 7.558, 0.695, 0.416],
  '18WF64': [17.87, 8.715, 0.686, 0.403], '18WF70': [18.0, 8.75, 0.751, 0.438], '18WF85': [18.32, 8.838, 0.911, 0.526],
  '30WF108': [29.82, 10.484, 0.76, 0.548],
  '12WF45': [12.06, 8.042, 0.576, 0.336], '12WF50': [12.19, 8.077, 0.641, 0.371], '12WF58': [12.19, 10.014, 0.641, 0.359],
  '12WF65': [12.12, 12.0, 0.606, 0.39], '12WF72': [12.25, 12.04, 0.671, 0.43], '12WF79': [12.38, 12.08, 0.736, 0.47],
  '12WF85': [12.5, 12.105, 0.796, 0.495], '12WF92': [12.62, 12.155, 0.856, 0.545], '12WF99': [12.75, 12.192, 0.921, 0.582],
  '12WF106': [12.88, 12.22, 0.986, 0.61], '12WF31': [12.09, 6.525, 0.465, 0.265], '16B31': [15.84, 5.525, 0.44, 0.275],
  '12WF53': [12.06, 9.995, 0.576, 0.345], '12WF40': [11.94, 8.0, 0.516, 0.294], '10WF45': [10.12, 8.022, 0.618, 0.35], '8WF20': [8.14, 5.268, 0.378, 0.248], '8I23.0': [8.0, 4.171, 0.426, 0.441],
  '10WF54': [10.12, 10.028, 0.618, 0.368], '10WF89': [10.88, 10.275, 0.998, 0.615], '12WF120': [13.12, 12.32, 1.106, 0.71], '24I79.9': [24.0, 7.0, 0.871, 0.5], '18I54.7': [18.0, 6.0, 0.691, 0.46],
  '21WF55': [20.8, 8.215, 0.522, 0.375], '21WF62': [20.99, 8.24, 0.615, 0.4], '24WF68': [23.71, 8.961, 0.582, 0.416],
};
/** k (inches), to the web toe of the fillet: B shapes off the 1966 Manual's detailing table (p. 1-22); WF CATALOG */
const KIN: Record<string, number> = { '12WF40': 1.0, '10WF45': 1.06, '8WF20': 0.69, '8I23.0': 0.875,
  '16B26': 13 / 16, '14B22': 13 / 16, '12B22': 3 / 4, '12B19': 11 / 16, '12B16.5': 5 / 8, '12B14': 9 / 16, '10B15': 9 / 16, '8B13': 9 / 16, '8B15': 5 / 8,
  '8WF17': 11 / 16, '8WF28': 0.84, '10WF21': 0.69, '10WF25': 0.81, '10WF29': 0.88, '10WF33': 0.94, '12WF27': 0.88, '12WF36': 1.0, '14WF30': 0.88,
  '16WF36': 0.94, '16WF40': 1.0, '16WF45': 1.06, '18WF50': 1.06,
};
export const KFT: Record<string, number> = Object.fromEntries(Object.entries(KIN).map(([k, v]) => [k, v / 12]));
export const shapeFt = (size: string): { d: number; bf: number; tf: number; tw: number } => {
  const s = SHAPES[size]; if (!s) throw new Error('unknown shape ' + size);
  return { d: s[0] / 12, bf: s[1] / 12, tf: s[2] / 12, tw: s[3] / 12 };
};

const norm = (v: V3): V3 => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** an orthonormal frame whose local x runs along `axis`, local y as close to `up` as possible */
export function frameAlong(axis: V3, up: V3 = [0, 1, 0]): [V3, V3, V3] {
  const x = norm(axis);
  let z = cross(x, up); if (Math.hypot(...z) < 1e-6) z = cross(x, [1, 0, 0]);
  z = norm(z); const y = cross(z, x);
  return [x, y, z];
}

/** a plate: centre, frame, half sizes (x along, y up-ish, z across) */
/** steel cast in concrete is still built, but neither drawn, traced nor walked into: the concrete around it is */
const HIDDEN = { faces: 0, occluder: false, collide: false } as const;
function plate(w: World, c: V3, B: [V3, V3, V3], h: V3, mat: string, src: string, tag: string, texel?: number, hidden?: boolean) {
  return w.solid({ c, h, axes: B, mat, src, tag, texel, ...(hidden ? HIDDEN : {}) });
}
const at = (p: V3, B: [V3, V3, V3], dy: number, dz = 0): V3 => [p[0] + B[1][0] * dy + B[2][0] * dz, p[1] + B[1][1] * dy + B[2][1] * dz, p[2] + B[1][2] * dy + B[2][2] * dz];

/** what a rolled beam's end does (ft): how far each flange and the web stop short of the end point, and the web's cope where a
 *  flange is cut back (measured down from the beam's top / up from its bottom) */
export interface BeamEnd { tf?: number; bf?: number; web?: number; copeTop?: number; copeBot?: number;
  /** both flanges cut on one side over `len` from the end (a beam passing beside a column: "cut not chip"): `side` the local z side
   *  (+1 / -1), `keep` how much of the flange stays on that side, from the web's centre line */
  cut?: { len: number; side: number; keep: number } }

/**
 * Rolled beam between a and b (points on its TOP centre line), section `size` (or explicit dimensions), plate by plate: the two flanges,
 * the web, and the four fillets (radius k - tf, 8 strips each) where the web runs full depth.  Each end's flanges and web stop as `ea` /
 * `eb` say (a coped end: the flanges stop at the girder's flange edge, the web runs on to the girder's web, coped clear of its flanges).
 */
export function wideFlange(w: World, a: V3, b: V3, size: string | { d: number; bf: number; tf: number; tw: number; k?: number },
  o: { mat: string; src: string; tag: string; ea?: BeamEnd; eb?: BeamEnd; texel?: number; hidden?: boolean; k?: number;
    /** round holes through the web: centre `t` along from a, `y` local (down from the top, negative), radius `r` (ft); `s`: a slot with round
     *  ends, the half length of its straight part (type 470, v2.8.1) */
    holes?: { t: number; y: number; r: number; s?: number }[];
    /** v2.12.1: stretches t0 - t1 (along from a) away from the ends: `fcuts` a flange ('tf' / 'bf', both when not said) cut on one side to `keep` from the web's
     *  centre (types 434, 458; 20-AB-7), `wcuts` the bottom flange and the web under local `y` cut out (SA-15's sections D-D - H-H) */
    fcuts?: { t0: number; t1: number; side: number; keep: number; part?: 'tf' | 'bf' }[]; wcuts?: { t0: number; t1: number; y: number }[] }) {
  const s = typeof size === 'string' ? shapeFt(size) : size;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const B = frameAlong([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
  const ea = o.ea ?? {}, eb = o.eb ?? {};
  const tA = ea.tf ?? 0, tB = eb.tf ?? 0, bA = ea.bf ?? 0, bB = eb.bf ?? 0, wA = ea.web ?? 0, wB = eb.web ?? 0;
  const piece = (t0: number, t1: number, dy: number, hy: number, hz: number, part: string, dz = 0) => {
    if (t1 - t0 < 1e-3 || hy < 1e-4 || hz < 1e-4) return;
    const m = (t0 + t1) / 2, c: V3 = [a[0] + B[0][0] * m, a[1] + B[0][1] * m, a[2] + B[0][2] * m];
    plate(w, at(c, B, dy, dz), B, [(t1 - t0) / 2, hy, hz], o.mat, o.src, o.tag + ':' + part, o.texel, o.hidden);
  };
  // a flange, narrowed on one side where an end's `cut` asks it
  const wcuts = o.wcuts ?? [];
  const flange = (t0: number, t1: number, dy: number, part: string) => {
    const zones: [number, number, { side: number; keep: number }][] = [];
    if (part === 'bf') for (const c of wcuts) zones.push([c.t0, c.t1, { side: 1, keep: -s.bf / 2 }]);
    for (const c of o.fcuts ?? []) if (!c.part || c.part === part) zones.push([c.t0, c.t1, c]);
    if (ea.cut) zones.push([0, ea.cut.len, ea.cut]);
    if (eb.cut) zones.push([L - eb.cut.len, L, eb.cut]);
    const br = [...new Set([t0, t1, ...zones.flatMap(z => [z[0], z[1]])].filter(v => v >= t0 && v <= t1))].sort((p, q) => p - q);
    for (let i = 0; i + 1 < br.length; i++) {
      const m = (br[i] + br[i + 1]) / 2, z = zones.find(q => m > q[0] && m < q[1]);
      if (!z) { piece(br[i], br[i + 1], dy, s.tf / 2, s.bf / 2, part); continue; }
      const k = Math.min(z[2].keep, s.bf / 2), z0 = z[2].side > 0 ? -s.bf / 2 : -k, z1 = z[2].side > 0 ? k : s.bf / 2;
      piece(br[i], br[i + 1], dy, s.tf / 2, (z1 - z0) / 2, part, (z0 + z1) / 2);
    }
  };
  flange(tA, L - tB, -s.tf / 2, 'tf');
  flange(bA, L - bB, -s.d + s.tf / 2, 'bf');
  // a stretch of web; where a hole falls in it, the web round the hole in slices, each a trapezoid above and below the hole's chord
  const holes = (o.holes ?? []).filter(h => h.r > 1e-4);
  const webPiece = (t0: number, t1: number, yt: number, yb: number) => {
    const hs = holes.filter(h => h.t + h.r + (h.s ?? 0) > t0 + 1e-9 && h.t - h.r - (h.s ?? 0) < t1 - 1e-9 && h.y + h.r < yt && h.y - h.r > yb);
    if (!hs.length) { piece(t0, t1, (yt + yb) / 2, (yt - yb) / 2, s.tw / 2, 'web'); return; }
    const h = hs[0], sl = h.s ?? 0, h0 = Math.max(t0, h.t - h.r - sl), h1 = Math.min(t1, h.t + h.r + sl);
    if (h0 > t0 + 1e-6) webPiece(t0, h0, yt, yb);
    // (a slot's cuts: four across each round end, one for the straight part)
    const N = 8, ch = (t: number) => Math.sqrt(Math.max(0, h.r * h.r - Math.max(0, Math.abs(t - h.t) - sl) ** 2));
    const at_ = sl > 0 ? [0, 1, 2, 3, 4].map(i => h.t - sl - h.r + h.r * i / 4).concat([0, 1, 2, 3, 4].map(i => h.t + sl + h.r * i / 4)).filter(v => v >= h0 - 1e-9 && v <= h1 + 1e-9)
      : Array.from({ length: N + 1 }, (_, i) => h0 + (h1 - h0) * i / N);
    for (let i = 0; i + 1 < at_.length; i++) {
      const s0 = at_[i], s1 = at_[i + 1], c0 = ch(s0), c1 = ch(s1);
      const up: P2[] = [[s0, yt], [s1, yt], [s1, h.y + c1], [s0, h.y + c0]], dn: P2[] = [[s0, h.y - c0], [s1, h.y - c1], [s1, yb], [s0, yb]];
      for (const [q, part] of [[up, 'web'], [dn, 'web']] as [P2[], string][])
        polyPlate(w, a, B[0], B[1], q, s.tw, { mat: o.mat, src: `${o.src}; the web round a ${(h.r * 24).toFixed(0)}" ${sl > 0 ? 'high slot' : 'hole'}`, tag: o.tag + ':' + part, texel: o.texel ?? 1 / 4 });
    }
    if (h1 < t1 - 1e-6) webPiece(h1, t1, yt, yb);
  };
  // the web, cut at every place a flange starts or stops: in each stretch it runs between the flanges present there, or to the cope
  // (v2.5.11: each cut rounded, then held inside [wA, L - wB]: a skewed beam's length rounded up past L had dropped its last cut, and
  //  with it the whole web, 2615 and 2655 at B3, the user: "the beams have no web")
  const cuts = [...new Set([wA, tA, bA, L - tB, L - bB, L - wB, ...wcuts.flatMap(c => [c.t0, c.t1])].map(v => Math.min(L - wB, Math.max(wA, Math.round(v * 1e6) / 1e6))))].sort((p, q) => p - q);
  const full: [number, number][] = [];                    // (the stretches of full depth: one, or two either side of a cut)
  for (let i = 0; i + 1 < cuts.length; i++) {
    const t0 = cuts[i], t1 = cuts[i + 1], m = (t0 + t1) / 2;
    const near = m < L / 2 ? ea : eb;
    const top = m > tA && m < L - tB, bot = m > bA && m < L - bB;
    const wc = wcuts.find(c => m > c.t0 && m < c.t1);
    const yt = top ? -s.tf : -Math.max(s.tf, near.copeTop ?? s.tf), yb = wc ? wc.y : bot ? -s.d + s.tf : -s.d + Math.max(s.tf, near.copeBot ?? s.tf);
    if (yt - yb > 1e-3) webPiece(t0, t1, yt, yb);
    if (top && bot && !wc && !o.hidden) { const f = full[full.length - 1]; if (f && Math.abs(f[1] - t0) < 1e-6) f[1] = t1; else full.push([t0, t1]); }
  }
  // the fillets (only where the web runs full depth between both flanges)
  const k = (typeof size === 'string' ? KFT[size] : size.k) ?? 0, r = k - s.tf;
  if (!full.length || r <= 1e-4) return;
  const N = 8;
  for (const [f0, f1] of full) for (const sz of [-1, 1]) for (const sy of [-1, 1]) {
    const fy = sy > 0 ? -s.tf : -s.d + s.tf;            // the flange's inside face (local y)
    const cz = s.tw / 2 + r, cy = fy - sy * r;            // the fillet's centre (across, local y)
    const arcY = (zz: number) => cy + sy * Math.sqrt(Math.max(0, r * r - (zz - cz) ** 2));
    for (let i = 0; i < N; i++) {
      const z0 = s.tw / 2 + (r * i) / N, z1 = s.tw / 2 + (r * (i + 1)) / N;
      const q: P2[] = [[sz * z0, arcY(z0)], [sz * z1, arcY(z1)], [sz * z1, fy], [sz * z0, fy]];
      const poly = q.filter((p, kk) => kk < 2 || Math.abs(p[1] - q[kk === 2 ? 1 : 0][1]) > 1e-9);
      if (poly.length < 3) continue;
      const m = (f0 + f1) / 2, c: V3 = [a[0] + B[0][0] * m, a[1] + B[0][1] * m, a[2] + B[0][2] * m];
      // the strip's section lies in the plane across the beam (z across, y up); it is extruded along the beam
      polyPlate(w, c, B[2], B[1], poly, f1 - f0, { mat: o.mat, src: `${o.src}; fillet, radius k - tf`, tag: o.tag + ':fillet', texel: 1 / 4 });
    }
  }
}

/** an upright pipe about (x, z) from y0 to y1 (ft), outside radius ro, wall t: n sectors, each an exact annulus piece (rule 73) */
export function pipe(w: World, x: number, z: number, y0: number, y1: number, ro: number, t: number, o: { mat: string; src: string; tag: string; n?: number }) {
  const n = o.n ?? 96, ri = ro - t; let round: Solid['round'];
  for (let k = 0; k < n; k++) {
    const a0 = (2 * Math.PI * k) / n, a1 = (2 * Math.PI * (k + 1)) / n;
    const q: P2[] = [[ri * Math.cos(a0), ri * Math.sin(a0)], [ro * Math.cos(a0), ro * Math.sin(a0)], [ro * Math.cos(a1), ro * Math.sin(a1)], [ri * Math.cos(a1), ri * Math.sin(a1)]];
    const s = polyPlate(w, [x, (y0 + y1) / 2, z], [1, 0, 0], [0, 0, 1], q, y1 - y0, { mat: o.mat, src: o.src, tag: o.tag, texel: 1 / 12 });
    if (!s) continue;
    if (!round) {   // (the solid's centre is the middle of its section's box: from there back to the pipe's axis)
      const m = [0, 1].map(i => -(Math.min(...q.map(p => p[i])) + Math.max(...q.map(p => p[i]))) / 2), B = s.basis;
      round = { p: [0, 1, 2].map(i => s.c[i] + B[0][i] * m[0] + B[1][i] * m[1]) as V3, d: B[2], r: ro };
    }
    s.round = round;
  }
}

/**
 * Built-up H between a and b (centre line), lying in a wall: two plates on the wall's faces (`depth` apart, out to out) and a web.
 * `normal` is the wall's normal; `width` the plates' width (in the wall's plane).
 */
export function hSection(w: World, a: V3, b: V3, normal: V3, o: { width: number; depth: number; tf: number; tw: number; mat: string; src: string; tag: string; hidden?: boolean }) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const x = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), z = norm(normal), y = cross(z, x);
  const B: [V3, V3, V3] = [x, y, z];
  const c: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  for (const sgn of [-1, 1]) plate(w, at(c, B, 0, sgn * (o.depth / 2 - o.tf / 2)), B, [L / 2, o.width / 2, o.tf / 2], o.mat, o.src, o.tag + ':pl', undefined, o.hidden);
  plate(w, c, B, [L / 2, o.tw / 2, o.depth / 2 - o.tf], o.mat, o.src, o.tag + ':web', undefined, o.hidden);
}

/** one plate along a-b: `width` across it (in the plane normal to `normal`), `t` thick along `normal` */
export function plateAlong(w: World, a: V3, b: V3, normal: V3, width: number, t: number, o: { mat: string; src: string; tag: string; hidden?: boolean }) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const x = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), z = norm(normal), y = cross(z, x);
  plate(w, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [x, y, z], [L / 2, width / 2, t / 2], o.mat, o.src, o.tag, undefined, o.hidden);
}
