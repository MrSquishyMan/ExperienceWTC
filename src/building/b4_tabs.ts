// TOWER A, B4 (v2.20.3): the stiffener plates of B3's beam seats at the core columns, cut back into the columns' 3" of block.  The user, on the plates that stood out of the corridor's tile under its ceiling: "I'm
// beginning to think those giant connection tab things were removed because this would not have been sticking out in the room. likely just cut down / knocked off like the ones on the main columns" (RULES 176).
// v2.20.6, the user: "several steel tabs are still visible": the same at the interior and the wall columns, where they hung a foot under the beams' casings; at the tower's corners a brace's plate lies between the seat and the column (hence 0.2 ft).
// v2.21.10, the user: "framing connection aid plates were not cut to stubs, some poke through walls in the pits and on the floor below": the slot before a stub's end is closed, flush with the block (tools/plans/b3_pit_ends.py, in the walls' data); the tabs under beam 2690's seats, which stand
// wholly beside their columns, are off; so are the erection lugs at El 277 of 603, 703, 803 and 903 on the faces with less than their height of block before them.
// Their outer part goes, the stub stays inside the block, 2 3/8" off the column at the most; the seats, angles and beams are as they were.
import { solidAABB, type Solid, type World } from '../world/world';

const KEEP = 2.375 / 12, FLUSH = 0.00015;      // (FLUSH: half the speck that is left of one knocked off, in feet: a list of solids never loses one, their numbers are their places)
/** the lugs' columns on B3 and the face they are cut off flush: +1 the east one */
const LUGS: Record<string, 1 | -1> = { 603: 1, 703: 1, 803: 1, 903: 1 };
/** level: the floor whose ceiling they hang at (the seats are the beams' of the level over it) */
export function cutTabs(w: World, level: 'B4' | 'B3' | 'B2' | 'B1'): { notes: string[] } {
  const up = { B4: 'b3', B3: 'b2', B2: 'b1', B1: 'f1' }[level], Y = { B4: 270, B3: 280, B2: 290, B1: 300 }[level] - 302, SEAT = new RegExp(`^str:${up}:conn:\\w+:stiffener$`);
  const col = new Map<string, { lo: number[]; hi: number[] }>();
  for (const s of w.solids) { const m = /^col:(?:core|interior|perimeter):(\w+):/.exec(s.tag); if (!m) continue; const b = solidAABB(s); if (b.max[1] < Y || b.min[1] > Y + 1) continue; const q = col.get(m[1]) ?? { lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] }; for (let k = 0; k < 3; k++) { q.lo[k] = Math.min(q.lo[k], b.min[k]); q.hi[k] = Math.max(q.hi[k], b.max[k]); } col.set(m[1], q); }
  let n = 0, off = 0;
  /** knocked off flush: nothing of it is seen; a speck of it stays inside the plate it was welded to, on the side `to` along `k` (-1 the lower) */
  const flush = (s: Solid, k: 0 | 1 | 2, to: 1 | -1) => { const a = s.basis.findIndex(v => Math.abs(v[k]) > 0.999); if (a < 0) return; s.c[k] += to * (s.h[a] + FLUSH); s.h = [FLUSH, FLUSH, FLUSH]; off++; s.src += '; knocked off flush (the user, 2026-12-31)'; };
  if (level === 'B3') for (const s of w.solids) { const m = /^col:core:(\w+):lug$/.exec(s.tag), f = m && LUGS[m[1]]; if (!f || s.c[1] < 274 - 302 || s.c[1] > 280 - 302) continue; const q = col.get(m[1])!; if (f > 0 ? s.c[0] > q.hi[0] - 0.09 : s.c[0] < q.lo[0] + 0.09) flush(s, 0, f > 0 ? -1 : 1); }
  for (const s of w.solids) {
    if (!SEAT.test(s.tag)) continue;
    const b = solidAABB(s), near = [...col.values()].find(q => [0, 2].every(k => b.min[k] < q.hi[k] + 0.2 && b.max[k] > q.lo[k] - 0.2)); if (!near) { if (level === 'B4' && s.tag.startsWith('str:b3:conn:2690')) flush(s, 1, 1); continue; } let cut = false;
    for (const k of [0, 2]) {
      const lo = Math.max(b.min[k], near.lo[k] - KEEP), hi = Math.min(b.max[k], near.hi[k] + KEEP); if (hi - lo > b.max[k] - b.min[k] - 1e-6 || hi - lo < 0.01) continue;
      const a = s.basis.findIndex(v => Math.abs(v[k]) > 0.999); if (a < 0) continue; s.c[k] = (lo + hi) / 2; s.h[a] = (hi - lo) / 2; cut = true;
    }
    if (cut) { n++; s.src += '; cut back into the column\'s block (the user, 2026-12-28)'; }
  }
  return { notes: [`${level}: ${n} stiffeners of the beam seats over it cut back into the columns' block, ${off} plates knocked off flush`] };
}
