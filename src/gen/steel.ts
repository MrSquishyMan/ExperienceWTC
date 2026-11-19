// Generators: structural steel.  Every member is built from plates (oriented boxes), at its true section.
//   wideFlange: rolled WF / B beams (top flange, web, bottom flange) along any axis
//   hSection:   built-up H (two plates on the wall faces + a web): the exterior wall's bracing (type G, 1-A2-57) and struts
//   boxColumn:  welded box columns (drawn true size in the user's Revit plans)
import type { V3 } from '../core/math';
import type { World } from '../world/world';

/** rolled shapes (inches): d, bf, tf, tw.  CATALOG: AISC dimensions (1960s WF / B series, close to the later W shapes) */
export const SHAPES: Record<string, [number, number, number, number]> = {
  '8B13': [8.0, 4.0, 0.254, 0.23], '8WF17': [8.0, 5.25, 0.308, 0.23], '8WF28': [8.06, 6.54, 0.463, 0.285],
  '10B15': [10.0, 4.0, 0.27, 0.23], '10WF21': [9.9, 5.75, 0.34, 0.24], '10WF25': [10.08, 5.76, 0.43, 0.252], '10WF29': [10.22, 5.8, 0.5, 0.289], '10WF33': [9.73, 7.96, 0.435, 0.29],
  '12B14': [11.91, 3.97, 0.225, 0.2], '12B16.5': [12.0, 4.0, 0.269, 0.23], '12B19': [12.16, 4.0, 0.35, 0.235], '12B22': [12.31, 4.03, 0.425, 0.26],
  '12WF27': [11.96, 6.5, 0.4, 0.24], '12WF36': [12.24, 6.56, 0.54, 0.305], '14B22': [13.72, 5.0, 0.335, 0.23], '14WF30': [13.84, 6.73, 0.385, 0.27],
  '14WF43': [13.66, 8.0, 0.528, 0.308], '16B26': [15.65, 5.5, 0.345, 0.25], '16WF36': [15.85, 6.99, 0.428, 0.299], '16WF40': [16.0, 7.0, 0.503, 0.307],
  '16WF45': [16.12, 7.04, 0.563, 0.346], '18WF50': [18.0, 7.5, 0.57, 0.358],
};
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

/**
 * Rolled beam between a and b (points on its TOP centre line), section `size`.
 * Trims (ft) shorten the flanges and the web separately at each end (a coped end: flanges stop at the girder's flange edge,
 * the web runs on to the girder's web).
 */
export function wideFlange(w: World, a: V3, b: V3, size: string, o: { mat: string; src: string; tag: string; trimA?: [number, number]; trimB?: [number, number]; copeA?: [number, number]; copeB?: [number, number]; texel?: number; hidden?: boolean }) {
  const s = shapeFt(size);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const B = frameAlong([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
  const [fa, wa] = o.trimA ?? [0, 0], [fb, wb] = o.trimB ?? [0, 0];
  const piece = (t0: number, t1: number, dy: number, hy: number, hz: number, part: string) => {
    if (t1 - t0 < 1e-3) return;
    const m = (t0 + t1) / 2, c: V3 = [a[0] + B[0][0] * m, a[1] + B[0][1] * m, a[2] + B[0][2] * m];
    plate(w, at(c, B, dy), B, [(t1 - t0) / 2, hy, hz], o.mat, o.src, o.tag + ':' + part, o.texel, o.hidden);
  };
  piece(fa, L - fb, -s.tf / 2, s.tf / 2, s.bf / 2, 'tf');
  // the web: full depth between the flanges' ends; past them (on to a girder's web) coped clear of the girder's flanges:
  // cope = [drop of the web's top, rise of its bottom] (ft)
  const web = (t0: number, t1: number, [dt, db]: [number, number]) => {
    const yt = -s.tf - dt, yb = -s.d + s.tf + db; if (yt - yb > 1e-3) piece(t0, t1, (yt + yb) / 2, (yt - yb) / 2, s.tw / 2, 'web');
  };
  const s0 = Math.max(fa, wa), s1 = L - Math.max(fb, wb);
  web(s0, s1, [0, 0]);
  if (wa < fa) web(wa, fa, o.copeA ?? [0, 0]);
  if (wb < fb) web(L - fb, L - wb, o.copeB ?? [0, 0]);
  piece(fa, L - fb, -s.d + s.tf / 2, s.tf / 2, s.bf / 2, 'bf');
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
