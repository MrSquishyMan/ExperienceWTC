// v2.10.1: the members of a floor that run at an angle, the girders welded of plates and the inclined ones (Floor 2, SA-10: tools/plans/f2_outer.py, f2_trusses.py).
// Data: the `skew` part of a level's framing json: beams (rolled, their ends' cut-back flanges in ea / eb), plates (upright: a point o, a direction u in plan, an outline [along u, El], thickness t),
// flats (level: a point, a direction, an outline [along, across], El e0 - e1) and bolts (any axis).
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import type { World } from '../world/world';
import { wideFlange, SHAPES } from '../gen/steel';
import { polyPlate, type P2 } from '../gen/plate';
import { boltAlong } from '../gen/bolt';

interface Cut { tf?: number; bf?: number; web?: number }
export interface Skew {
  beams: { no: number; shape: string; a: P2; b: P2; top: number; src: string; built: string; ea?: Cut; eb?: Cut }[];
  plates: { o: P2; u: P2; pts: P2[]; t: number; g: string; src: string; tag?: string }[];
  flats: { o: P2; u: P2; pts: P2[]; e0: number; e1: number; g: string; src: string; tag?: string }[];
  /** p: x, El, z at the head's bearing face; a: the axis from head to nut; x: square to it, a flat of the hex along it; grip (ft); d (in) */
  bolts: { p: V3; a: V3; x: V3; grip: number; d: number; src: string }[];
}

export function buildSkew(w: World, S: Skew, lv: string, mat: string, shapes: Record<string, { d: number; bf: number; tf: number; tw: number }>): string {
  const IN = 1 / 12, tagOf = (p: { g: string; tag?: string }) => p.tag ? `str:${lv}:${p.tag}` : `str:${lv}:beam:${p.g}`;
  for (const m of S.beams) {
    if (m.built !== 'rolled') continue;
    const s = shapes[m.shape], size = m.shape in SHAPES ? m.shape : { d: s.d * IN, bf: s.bf * IN, tf: s.tf * IN, tw: s.tw * IN };
    wideFlange(w, [m.a[0], yOf(m.top), m.a[1]], [m.b[0], yOf(m.top), m.b[1]], size, { mat, src: m.src, tag: `str:${lv}:beam:${m.no}`, ea: m.ea ?? {}, eb: m.eb ?? {} });
  }
  for (const p of S.plates)
    polyPlate(w, [p.o[0], yOf(0), p.o[1]], [p.u[0], 0, p.u[1]], [0, 1, 0], p.pts, p.t, { mat, src: p.src, tag: tagOf(p), texel: 1 / 12 });
  for (const p of S.flats)
    polyPlate(w, [p.o[0], (yOf(p.e0) + yOf(p.e1)) / 2, p.o[1]], [p.u[0], 0, p.u[1]], [-p.u[1], 0, p.u[0]], p.pts, p.e1 - p.e0, { mat, src: p.src, tag: tagOf(p), texel: 1 / 12 });
  for (const b of S.bolts) boltAlong(w, [b.p[0], yOf(b.p[1]), b.p[2]], b.a, b.x, b.grip, b.d, { mat, src: b.src, tag: `str:${lv}:bolt` });
  return `${S.beams.length} skewed and built-up members, ${S.plates.length + S.flats.length} plates, ${S.bolts.length} bolts at an angle`;
}
