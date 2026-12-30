// TOWER A, B4 (v2.20.3): the stiffener plates of B3's beam seats at the core columns, cut back into the columns' 3" of block.  The user, on the plates that stood out of the corridor's tile under its ceiling: "I'm
// beginning to think those giant connection tab things were removed because this would not have been sticking out in the room. likely just cut down / knocked off like the ones on the main columns" (RULES 176).
// v2.20.6, the user: "several steel tabs are still visible": the same at the interior and the wall columns, where they hung a foot under the beams' casings; at the tower's corners a brace's plate lies between the seat and the column (hence 0.2 ft).
// Their outer part goes, the stub stays inside the block, 2 3/8" off the column at the most; the seats, angles and beams are as they were.
import { solidAABB, type World } from '../world/world';

const KEEP = 2.375 / 12;
/** level: the floor whose ceiling they hang at (the seats are the beams' of the level over it) */
export function cutTabs(w: World, level: 'B4' | 'B3'): { notes: string[] } {
  const up = level === 'B4' ? 'b3' : 'b2', Y = (level === 'B4' ? 270 : 280) - 302, SEAT = new RegExp(`^str:${up}:conn:\\w+:stiffener$`);
  const col = new Map<string, { lo: number[]; hi: number[] }>();
  for (const s of w.solids) { const m = /^col:(?:core|interior|perimeter):(\w+):/.exec(s.tag); if (!m) continue; const b = solidAABB(s); if (b.max[1] < Y || b.min[1] > Y + 1) continue; const q = col.get(m[1]) ?? { lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] }; for (let k = 0; k < 3; k++) { q.lo[k] = Math.min(q.lo[k], b.min[k]); q.hi[k] = Math.max(q.hi[k], b.max[k]); } col.set(m[1], q); }
  let n = 0;
  for (const s of w.solids) {
    if (!SEAT.test(s.tag)) continue;
    const b = solidAABB(s), near = [...col.values()].find(q => [0, 2].every(k => b.min[k] < q.hi[k] + 0.2 && b.max[k] > q.lo[k] - 0.2)); if (!near) continue; let cut = false;
    for (const k of [0, 2]) {
      const lo = Math.max(b.min[k], near.lo[k] - KEEP), hi = Math.min(b.max[k], near.hi[k] + KEEP); if (hi - lo > b.max[k] - b.min[k] - 1e-6 || hi - lo < 0.01) continue;
      const a = s.basis.findIndex(v => Math.abs(v[k]) > 0.999); if (a < 0) continue; s.c[k] = (lo + hi) / 2; s.h[a] = (hi - lo) / 2; cut = true;
    }
    if (cut) { n++; s.src += '; cut back into the column\'s block (the user, 2026-12-28)'; }
  }
  return { notes: [`${level}: ${n} stiffeners of the beam seats over it cut back into the columns' block`] };
}
