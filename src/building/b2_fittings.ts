// TOWER A, B2 (v2.22.1): what its rooms are fitted with: the pump room's cement floor, the janitor's mop receptor, mop, bucket and broom.
//   A-A-14 rev 18, the pump room: "top of slab el. (-0'-2")", "fin. fl. el. (+0'-0")"; "1. membrane waterproofing at top of slab with 2" cem. finish over.  2. Membrane to turn up 6" at all curbs and partitions with 2" cement finish over."
//   A-A-15 rev 12: "M.R." in the closet's northwest corner, 2'-0" by 3'-0".
import { solidAABB, type World } from '../world/world';
import { yOf } from '../core/units';
import { openLater } from '../gen/openings';
import { mopBasin } from './level_fittings';
import { broom, mopBucket } from './mop_bucket';

const C = 103.583, FL = 284, IN = 1 / 12, E = (f: number, i = 0) => C - f - i * IN, N = E;
export function buildB2Fittings(w: World): { notes: string[] } {
  // ---- the pump room's floor: on the lowered slab, piece by piece, as the slab stands round what goes through it; and its turned-up edge
  const src = 'A-A-14 rev 18, the pump room: "membrane waterproofing at top of slab with 2" cem. finish over"', up = 'A-A-14 rev 18, the pump room, note 2: "membrane to turn up 6" at all curbs and partitions with 2" cement finish over"';
  const box = (x0: number, e0: number, z0: number, x1: number, e1: number, z1: number, mat: string, s: string, tag: string) => { if (x1 - x0 > 1e-3 && z1 - z0 > 1e-3) w.solid({ c: [(x0 + x1) / 2, (yOf(e0) + yOf(e1)) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat, src: s, tag, seams: 0 }); };
  const n0 = w.solids.length; let n = 0;
  for (let k = 0; k < n0; k++) {
    const s = w.solids[k]; if (s.tag !== 'arch:b2:slab') continue; const b = solidAABB(s); if (Math.abs(b.max[1] - yOf(FL - 2 * IN)) > 1e-3 || b.min[0] < E(43, 2) || b.max[2] > N(175, 8)) continue;
    box(b.min[0], FL - 2 * IN, b.min[2], b.max[0], FL, b.max[2], 'slab_trowel', src, 'arch:b2c:finish'); n++;
  }
  // (beam seats' plates and the columns' welds stand up into it by a hair: it is hollowed over them; the sub-grade wall's edge along E 6'-3")
  for (let k = 0; k < n0; k++) { const s = w.solids[k]; if (!/^str:b2:conn:|^col:interior:110[89]:|^arch:b5:edge/.test(s.tag)) continue; const b = solidAABB(s); if (b.max[1] < yOf(FL - 2 * IN) + 1e-4 || b.min[1] > yOf(FL) || b.max[0] < E(43, 2) || b.min[0] > E(6, 2) || b.max[2] < N(205, 8) || b.min[2] > N(175, 8)) continue; const [X0, Z0] = [b.min[0], b.min[2]].map(v => Math.floor((v - 1e-3) * 200) / 200), [X1, Z1] = [b.max[0], b.max[2]].map(v => Math.ceil((v + 1e-3) * 200) / 200);      // (to the 200th of a foot, so that two neighbours' edges fall together)
    openLater(w, { k: 1, c: [(X0 + X1) / 2, 0, (Z0 + Z1) / 2], from: yOf(FL - 2 * IN) - 0.01, to: Math.min(b.max[1] + 1e-3, yOf(FL) + 0.01), rect: [(X1 - X0) / 2, (Z1 - Z0) / 2], on: q => q.tag === 'arch:b2c:finish' }); }
  const T = 2 * IN, H = FL + 6 * IN, x0 = E(43, 1), x1 = E(6, 3), xj = E(13, 7), zn = N(197, 2), zt = N(205, 7), zs = N(175, 9), a0 = E(23, 5), a1 = E(19, 5), za = N(194, 3), D0 = E(41, 9.25), D1 = E(36, 4.75);      // (the room's faces; the shaft south of Stair J-4; the pair of doors with its buck)
  const base = (p: number, q: number, r: number, s: number) => box(p, FL, q, r, H, s, 'concrete', up, 'arch:b2c:base');
  base(x0, zn, D0, zn + T); base(D1, zn, a0, zn + T); base(a1, zn, xj, zn + T);                                    // the north wall
  base(a0 - T, zn + T, a0, za + T); base(a0, za, a1, za + T); base(a1, zn + T, a1 + T, za + T);                    // round the shaft
  base(xj, zt, xj + T, zn + T); base(xj + T, zt, x1, zt + T); base(x1 - T, zt + T, x1, zs);                        // the part round Stair J-4, the east wall
  base(x0, zn + T, x0 + T, zs);                                                                                    // the west wall
  // the south wall, round the block of columns 1108 and 1109 (3" on every side of the steel)
  const cols = ['1108', '1109'].map(c => { let lo = 1e9, hi = -1e9, no = 1e9; for (let k = 0; k < n0; k++) { const s = w.solids[k]; if (!s.tag.startsWith('arch:b2w:') || !s.src.includes(`column ${c}:`)) continue; const b = solidAABB(s); lo = Math.min(lo, b.min[0]); hi = Math.max(hi, b.max[0]); no = Math.min(no, b.min[2]); } return [lo, hi, no]; });
  let x = x0 + T; for (const [lo, hi, no] of cols) { base(x, zs - T, lo, zs); base(lo - T, no - T, lo, zs - T); base(lo, no - T, hi, no); base(hi, no - T, hi + T, zs - T); x = hi; } base(x, zs - T, x1 - T, zs);
  mopBasin(w, { x: E(128, 8), z: N(85, 10.5), el: FL, src: 'A-A-15 rev 12: "M.R.", 2\'-0" x 3\'-0"; the user: "the same white fiberglass as normal ones"', tag: 'arch:b2c' });
  return { notes: [`B2: the pump room's cement floor (${n} pieces) and its base; the janitor's mop basin; ${mopBucket(w, [-20.6, FL, 22.5], 'b2', [E(128, 8), N(85, 10.5)])}, ${broom(w, [-18.3, FL, 22.93], [-18.3, 23.5417], 'b2')}`] };
}
