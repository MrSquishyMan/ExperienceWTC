// A subway grating laid over a shaft (v2.12.4b: Floor 7's A.C. pipe shaft by 1005, A-A-32 "cover over shaft with 70% free area subway type grating"), made as B3's in the
// 16 / 17 shaft (shaft_grating.ts): 1 1/4" x 3/16" bearing bars at 1 3/16", here north - south over the short span, cross rods every 4", 3/16" bands round it.
//   ledgers  angles L2 1/2 x 2 1/2 x 1/4 anchored to the slab's edge on the sides named
//            (v2.22.2: on any of the four)
//   bars     bars on edge from the steel beams' tops up to the grating on the other sides (their depth from the beam's top)
// Everything but the grating's kind is ASSUMED (the sheet gives no detail).  Tags: arch:<floor>:grating:<bar | band | rod | ledger | anchor | support>
import { yOf } from '../core/units';
import { solidAABB, type World } from '../world/world';
import { boltAlong } from '../gen/bolt';
import { openLater } from '../gen/openings';

export interface GratingCover { x0: number; x1: number; z0: number; z1: number; top: number; depth: number; thick: number; pitch: number; rods: number; ledgers: string[]; bars: { x0: number; x1: number; z0: number; z1: number; bot: number; what: string }[]; src: string; /** v2.22.2: the pipes that come up through it get an opening each (openCovers) */ open?: boolean }
const IN = 1 / 12;

const COVERS = new WeakMap<World, { G: GratingCover; lv: string }[]>();
/** v2.22.2: once the pipes stand, before the openings are cut: a square opening 1/2" clear round every pipe that goes up through a cover, banded with 3/16" bars that carry the cut ones; pipes nearer than 2" share one */
export function openCovers(w: World): void {
  for (const { G, lv } of COVERS.get(w) ?? []) {
    const y0 = yOf(G.top - G.depth * IN), y1 = yOf(G.top), gap = 0.5 * IN, t = G.thick * IN, H: number[][] = [];
    for (const s of w.solids) { if (!/^(mech|plumb|fp|elec|fa|gas):/.test(s.tag) || s.dynamic) continue; const b = solidAABB(s); if (b.min[1] > y1 || b.max[1] < y0 || b.min[0] < G.x0 || b.max[0] > G.x1 || b.min[2] < G.z0 || b.max[2] > G.z1) continue; H.push([b.min[0], b.min[2], b.max[0], b.max[2]]); }
    for (let k = 0; k < H.length; k++) for (let j = k + 1; j < H.length; j++) { const a = H[k], b = H[j], m = 2 * IN + 2 * gap; if (a[0] < b[2] + m && a[2] > b[0] - m && a[1] < b[3] + m && a[3] > b[1] - m) { H[k] = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; H.splice(j, 1); k = -1; break; } }
    for (const h of H) {
      const [a, b, c, d] = [h[0] - gap, h[1] - gap, h[2] + gap, h[3] + gap], out = [Math.max(G.x0 + gap, a - t), Math.max(G.z0 + gap, b - t), Math.min(G.x1 - gap, c + t), Math.min(G.z1 - gap, d + t)];
      openLater(w, { k: 1, c: [(out[0] + out[2]) / 2, 0, (out[1] + out[3]) / 2], from: y0 - 0.01, to: y1 + 0.01, rect: [(out[2] - out[0]) / 2, (out[3] - out[1]) / 2], on: s => new RegExp(`^arch:${lv}:grating:(bar|rod|band)`).test(s.tag) });
      const band = (x0: number, z0: number, x1: number, z1: number) => { if (x1 - x0 > 1e-3 && z1 - z0 > 1e-3) w.solid({ c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2 - 1e-4, (y1 - y0) / 2, (z1 - z0) / 2 - 1e-4], mat: 'steel', src: `${G.src}: banding 1 1/4" x 3/16" round the opening for the pipes`, tag: `arch:${lv}:grating:ring`, texel: 1 / 8 }); };
      band(out[0], out[1], out[2], b); band(out[0], d, out[2], out[3]); band(out[0], b, a, d); band(c, b, out[2], d);
    }
  }
}
export function buildGratingCover(w: World, G: GratingCover, lv: string): number {
  if (G.open) { const L = COVERS.get(w); if (L) L.push({ G, lv }); else COVERS.set(w, [{ G, lv }]); }
  const n0 = w.solids.length, t = G.thick * IN, bt = G.top - G.depth * IN, gap = 0.25 * IN, own = `arch:${lv}:grating`;
  const box = (x0: number, x1: number, e0: number, e1: number, z0: number, z1: number, mat: string, part: string, what: string) =>
    w.solid({ c: [(x0 + x1) / 2, (yOf(e0) + yOf(e1)) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat, src: `${G.src}: ${what}`, tag: `${own}:${part}`, texel: 1 / 8 });
  const X0 = G.x0 + (G.ledgers.includes('w') ? gap : 0), X1 = G.x1 - (G.ledgers.includes('e') ? gap : 0), Z0 = G.z0 + (G.ledgers.includes('n') ? gap : 0), Z1 = G.z1 - (G.ledgers.includes('s') ? gap : 0);
  for (const z of [Z0, Z1 - t]) box(X0, X1, bt, G.top, z, z + t, 'steel', 'band', 'banding 1 1/4" x 3/16"');
  const n = Math.floor((X1 - t - X0) / (G.pitch * IN));
  for (let i = 0; i <= n; i++) box(X0 + i * G.pitch * IN, X0 + i * G.pitch * IN + t, bt, G.top, Z0 + t, Z1 - t, 'steel', 'bar', 'bearing bar 1 1/4" x 3/16"');
  if (X1 - t - (X0 + n * G.pitch * IN) > t) box(X1 - t, X1, bt, G.top, Z0 + t, Z1 - t, 'steel', 'bar', 'bearing bar 1 1/4" x 3/16", the last');
  for (let z = Z0 + 2 * IN; z < Z1 - IN; z += G.rods * IN) box(X0 + t / 2, X1 - t / 2, G.top - 5 / 16 * IN, G.top - IN / 16, z - IN / 8, z + IN / 8, 'steel', 'rod', 'cross rod 1/4"');
  // the ledger angles: the up leg against the slab's edge, the other under the grating
  const LG = 2.5 * IN, LT = 0.25 * IN, what = 'ledger angle L2 1/2 x 2 1/2 x 1/4 under the grating\'s edge';
  const anchors = (a: number, b: number) => { const k = Math.max(1, Math.round((b - a - 1) / 2)); return Array.from({ length: k + 1 }, (_, i) => a + 0.5 + (b - a - 1) * i / k); };
  if (G.ledgers.includes('s')) {
    const a = G.x0 + LG + gap, b = G.ledgers.includes('e') ? G.x1 - LG - gap : Math.min(G.x1, ...G.bars.filter(k => k.z1 > G.z1 - LG).map(k => k.x0));      // (up to the bar on the beam)
    box(a, b, bt - LT, bt, G.z1 - LG, G.z1, 'steel_primer', 'ledger', what); box(a, b, bt - LG, bt - LT, G.z1 - LT, G.z1, 'steel_primer', 'ledger', what);
    for (const x of anchors(a, b)) boltAlong(w, [x, yOf(bt - 1.5 * IN), G.z1 - LT], [0, 0, 1], [1, 0, 0], LT, 0.625, { mat: 'steel_primer', src: `${G.src}: anchor 5/8" into the slab's edge`, tag: `${own}:anchor`, tapped: true });
  }
  if (G.ledgers.includes('w')) {
    const a = G.bars.length ? Math.max(G.z0, G.bars[0].z1) + gap : G.z0, b = G.z1;
    box(G.x0, G.x0 + LG, bt - LT, bt, a, b, 'steel_primer', 'ledger', what); box(G.x0, G.x0 + LT, bt - LG, bt - LT, a, b, 'steel_primer', 'ledger', what);
    for (const z of anchors(a, b)) boltAlong(w, [G.x0 + LT, yOf(bt - 1.5 * IN), z], [-1, 0, 0], [0, 0, 1], LT, 0.625, { mat: 'steel_primer', src: `${G.src}: anchor 5/8" into the slab's edge`, tag: `${own}:anchor`, tapped: true });
  }
  if (G.ledgers.includes('n')) {
    const a = G.x0 + LG + gap, b = G.x1 - LG - gap;
    box(a, b, bt - LT, bt, G.z0, G.z0 + LG, 'steel_primer', 'ledger', what); box(a, b, bt - LG, bt - LT, G.z0, G.z0 + LT, 'steel_primer', 'ledger', what);
    for (const x of anchors(a, b)) boltAlong(w, [x, yOf(bt - 1.5 * IN), G.z0 + LT], [0, 0, -1], [1, 0, 0], LT, 0.625, { mat: 'steel_primer', src: `${G.src}: anchor 5/8" into the slab's edge`, tag: `${own}:anchor`, tapped: true });
  }
  if (G.ledgers.includes('e')) {
    const a = G.z0, b = G.z1;
    box(G.x1 - LG, G.x1, bt - LT, bt, a, b, 'steel_primer', 'ledger', what); box(G.x1 - LT, G.x1, bt - LG, bt - LT, a, b, 'steel_primer', 'ledger', what);
    for (const z of anchors(a, b)) boltAlong(w, [G.x1 - LT, yOf(bt - 1.5 * IN), z], [1, 0, 0], [0, 0, 1], LT, 0.625, { mat: 'steel_primer', src: `${G.src}: anchor 5/8" into the slab's edge`, tag: `${own}:anchor`, tapped: true });
  }
  for (const s of G.bars) box(s.x0, s.x1, s.bot, bt, s.z0, s.z1, 'steel_primer', 'support', `bar 3/4" on edge, welded on beam ${s.what}'s top flange, under the grating`);
  return w.solids.length - n0;
}
