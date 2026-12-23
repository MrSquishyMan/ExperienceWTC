// A subway grating laid over a shaft (v2.12.4b: Floor 7's A.C. pipe shaft by 1005, A-A-32 "cover over shaft with 70% free area subway type grating"), made as B3's in the
// 16 / 17 shaft (shaft_grating.ts): 1 1/4" x 3/16" bearing bars at 1 3/16", here north - south over the short span, cross rods every 4", 3/16" bands round it.
//   ledgers  angles L2 1/2 x 2 1/2 x 1/4 anchored to the slab's edge on the sides named
//   bars     bars on edge from the steel beams' tops up to the grating on the other sides (their depth from the beam's top)
// Everything but the grating's kind is ASSUMED (the sheet gives no detail).  Tags: arch:<floor>:grating:<bar | band | rod | ledger | anchor | support>
import { yOf } from '../core/units';
import type { World } from '../world/world';
import { boltAlong } from '../gen/bolt';

export interface GratingCover { x0: number; x1: number; z0: number; z1: number; top: number; depth: number; thick: number; pitch: number; rods: number; ledgers: string[]; bars: { x0: number; x1: number; z0: number; z1: number; bot: number; what: string }[]; src: string }
const IN = 1 / 12;

export function buildGratingCover(w: World, G: GratingCover, lv: string): number {
  const n0 = w.solids.length, t = G.thick * IN, bt = G.top - G.depth * IN, gap = 0.25 * IN, own = `arch:${lv}:grating`;
  const box = (x0: number, x1: number, e0: number, e1: number, z0: number, z1: number, mat: string, part: string, what: string) =>
    w.solid({ c: [(x0 + x1) / 2, (yOf(e0) + yOf(e1)) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat, src: `${G.src}: ${what}`, tag: `${own}:${part}`, texel: 1 / 8 });
  const X0 = G.x0 + (G.ledgers.includes('w') ? gap : 0), X1 = G.x1, Z0 = G.z0, Z1 = G.z1 - (G.ledgers.includes('s') ? gap : 0);
  for (const z of [Z0, Z1 - t]) box(X0, X1, bt, G.top, z, z + t, 'steel', 'band', 'banding 1 1/4" x 3/16"');
  const n = Math.floor((X1 - t - X0) / (G.pitch * IN));
  for (let i = 0; i <= n; i++) box(X0 + i * G.pitch * IN, X0 + i * G.pitch * IN + t, bt, G.top, Z0 + t, Z1 - t, 'steel', 'bar', 'bearing bar 1 1/4" x 3/16"');
  if (X1 - t - (X0 + n * G.pitch * IN) > t) box(X1 - t, X1, bt, G.top, Z0 + t, Z1 - t, 'steel', 'bar', 'bearing bar 1 1/4" x 3/16", the last');
  for (let z = Z0 + 2 * IN; z < Z1 - IN; z += G.rods * IN) box(X0 + t / 2, X1 - t / 2, G.top - 5 / 16 * IN, G.top - IN / 16, z - IN / 8, z + IN / 8, 'steel', 'rod', 'cross rod 1/4"');
  // the ledger angles: the up leg against the slab's edge, the other under the grating
  const LG = 2.5 * IN, LT = 0.25 * IN, what = 'ledger angle L2 1/2 x 2 1/2 x 1/4 under the grating\'s edge';
  const anchors = (a: number, b: number) => { const k = Math.max(1, Math.round((b - a - 1) / 2)); return Array.from({ length: k + 1 }, (_, i) => a + 0.5 + (b - a - 1) * i / k); };
  if (G.ledgers.includes('s')) {
    const a = G.x0 + LG + gap, b = Math.min(G.x1, ...G.bars.filter(k => k.z1 > G.z1 - LG).map(k => k.x0));      // (up to the bar on the beam)
    box(a, b, bt - LT, bt, G.z1 - LG, G.z1, 'steel_primer', 'ledger', what); box(a, b, bt - LG, bt - LT, G.z1 - LT, G.z1, 'steel_primer', 'ledger', what);
    for (const x of anchors(a, b)) boltAlong(w, [x, yOf(bt - 1.5 * IN), G.z1 - LT], [0, 0, 1], [1, 0, 0], LT, 0.625, { mat: 'steel_primer', src: `${G.src}: anchor 5/8" into the slab's edge`, tag: `${own}:anchor`, tapped: true });
  }
  if (G.ledgers.includes('w')) {
    const a = G.bars.length ? Math.max(G.z0, G.bars[0].z1) + gap : G.z0, b = G.z1;
    box(G.x0, G.x0 + LG, bt - LT, bt, a, b, 'steel_primer', 'ledger', what); box(G.x0, G.x0 + LT, bt - LG, bt - LT, a, b, 'steel_primer', 'ledger', what);
    for (const z of anchors(a, b)) boltAlong(w, [G.x0 + LT, yOf(bt - 1.5 * IN), z], [-1, 0, 0], [0, 0, 1], LT, 0.625, { mat: 'steel_primer', src: `${G.src}: anchor 5/8" into the slab's edge`, tag: `${own}:anchor`, tapped: true });
  }
  for (const s of G.bars) box(s.x0, s.x1, s.bot, bt, s.z0, s.z1, 'steel_primer', 'support', `bar 3/4" on edge, welded on beam ${s.what}'s top flange, under the grating`);
  return w.solids.length - n0;
}
