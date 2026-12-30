// v2.21.2: where a level's exit lights and signs go, for every level from B4 up (b4_signs.ts of v2.20.6, as a module): each on clear wall, nothing before it, by the door it belongs to.
//   The signs' rules (the user, v2.15.22): simple names, not on every door, none for the corridor and the plenums; the emergency plate outside a stair's vestibule; the re-entry sign on the stair's side.
import { solidAABB, type World } from '../../src/world/world';
import { roomSize } from '../../src/building/b6_lights';
export const IN = 1 / 12, R4 = (v: number) => +v.toFixed(4);
export interface Dr { name: string; axis: string; n: number[]; m: number; w: number; h: number; base: number; curb: number; hinge: number; leaves: number }
export type Sign = [door: string, m: number, side: number, kind: 'room' | 'stair' | 'exit' | 'reentry', lines: string[], on?: 'door', up?: number];
export function signPlacer(w: World, level: string, FL: number, doors: Dr[], walls: RegExp, skip: RegExp) {
  const S = w.solids.filter(s => !skip.test(s.tag)).map(s => ({ t: s.tag, b: solidAABB(s) })).filter(q => q.b.max[1] > FL - 302 && q.b.min[1] < FL + 9 - 302 && q.b.min[0] < 108 && q.b.max[0] > -108 && q.b.min[2] < 108 && q.b.max[2] > -108);
  const out = { fixtures: [] as unknown[], signs: [] as unknown[], bad: 0 };
  /** a plate a0..a1 along the wall's face f by y0..y1, `deep` before it: wall behind all of it, nothing before it */
  const why = (k: number, sg: number, f: number, a0: number, a1: number, y0: number, y1: number, deep: number): string => {
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 4; j++) { const a = a0 + (a1 - a0) * i / 8, y = y0 + (y1 - y0) * j / 4, d = f + sg * 0.04, p = k === 0 ? [d, y, a] : [a, y, d]; if (!S.some(q => walls.test(q.t) && [0, 1, 2].every(c => q.b.min[c] <= p[c] && q.b.max[c] >= p[c]))) return 'no wall behind it'; }
    const lo = Math.min(f - sg * deep, f - sg * 0.002), hi = Math.max(f - sg * deep, f - sg * 0.002), A = k === 0 ? [lo, y0, a0] : [a0, y0, lo], B = k === 0 ? [hi, y1, a1] : [a1, y1, hi]; return S.find(q => [0, 1, 2].every(c => q.b.min[c] < B[c] && q.b.max[c] > A[c]))?.t ?? ''; };
  const find = (name: string, m: number) => { const d = doors.find(q => q.name === name && Math.abs(q.m - m) < 0.02); if (!d) throw new Error(`no such door: ${name} at ${m}; ${doors.filter(q => q.name === name).map(q => q.m).join(', ')}`); return d; };
  return { out,
    /** [door, its middle, the side it is read from (+1: the wall's higher face), circuit, on a bracket beside the door: which way from it (0: over it), beside it at its head's height: which way] */
    exits(list: [string, number, number, string, number, (1 | -1)?][]) {
      for (const [name, m, side, circuit, flag, by] of list) {
        const d = find(name, m), k = d.axis === 'x' ? 2 : 0, sg = -side, f = side > 0 ? d.n[1] : d.n[0], head = d.base + d.curb + d.h - 302, at = by ? d.m + by * (d.w / 2 + 10 * IN) : flag ? d.m + flag * (d.w / 2 + 5 * IN) : d.m, half = flag ? 2.4 : 6.3, deep = flag ? 14.5 : 3.6; let y = head + (flag ? 1 : 2.5) * IN, n = 0, no = '';
        while ((no = why(k, sg, f, at - half * IN, at + half * IN, y, y + 7.6 * IN, deep * IN)) && n++ < 14) y += flag || by ? -IN : IN;
        if (no) { out.bad++; console.log('NO PLACE for the exit light at', name, m, no); continue; }
        console.log('exit light', flag ? 'on a bracket beside' : by ? 'beside' : 'over', name, `El ${(y + 302).toFixed(2)}`); out.fixtures.push({ level, x: k === 0 ? f : at, z: k === 0 ? at : f, along: '', type: 'X-2', circuit, wall: (sg > 0 ? '+' : '-') + 'xyz'[k], face: f, at: R4(at), y: R4(y + 302), ...(flag ? { flag: 1 } : {}) });
      }
    },
    /** [door, its middle, side it is read from, kind, lines, on the leaf, feet it hangs higher than the others] */
    signs(list: Sign[]) {
      for (const [name, m, side, kind, lines, on, up = 0] of list) {
        const d = find(name, m); if (on) { out.signs.push({ kind, lines, on, door: name, base: d.base, m: d.m, side }); continue; }
        const k = d.axis === 'x' ? 2 : 0, sg = -side, f = side > 0 ? d.n[1] : d.n[0], [rw, rh] = roomSize(lines), W = kind === 'stair' ? 12 * IN : rw, H = kind === 'stair' ? 9.75 * IN : rh, y = d.base + d.curb - 302 + 5, latch = d.leaves === 2 ? 1 : -d.hinge; let got = NaN, no = '';
        for (let j = 0; j <= 60 && isNaN(got); j++) for (const e of [latch, -latch]) { const c = d.m + e * (d.w / 2 + 4 * IN + W / 2 + j * IN); no = why(k, sg, f, c - W / 2 - IN / 2, c + W / 2 + IN / 2, y - H / 2 - IN / 2, y + H / 2 + IN / 2, 2 * IN) || ''; if (!no) { got = c; break; } }
        if (isNaN(got)) { out.bad++; console.log('NO PLACE for the sign', name, side, lines, no); continue; }
        console.log('sign', lines.join(' '), 'by', name, `${((Math.abs(got - d.m) - d.w / 2 - W / 2) * 12).toFixed(0)}" from the opening, ${(got > d.m) === (latch > 0) ? 'latch' : 'hinge'} side`); out.signs.push({ kind, lines, k, sg, face: f, at: R4(got), y: R4(y + 302 + up), w: R4(W), h: R4(H), door: name });
      }
    } };
}
