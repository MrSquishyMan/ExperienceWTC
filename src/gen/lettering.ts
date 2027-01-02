// Generator: signs' lettering.  v2.20.6: the outlines are Roboto Bold's, and since v2.20.7 Roboto Regular's for words that are not bold (data/letters.json, tools/plans/letter_sheet.py), the nearest free letters to the Port Authority's Helvetica; till then drawn by hand
// in straight strokes with rounded corners.  Raised letters are solid: convex pieces that meet and never overlap.  Painted and printed ones (the user, 2026-12-28: "2D text shouldn't be mesh based ... can't
// you apply them as images?") are one flat piece to a line that carries its words (`Solid.text`): the page and the game draw them from one sheet of letters.  And braille.
// A letter is 1 high; text is set in the frame of a Kit: z along the line, y up, d into the wall (raised letters stand at -d; painted ones face d).
import { Kit } from './kit';
import type { P2 } from './plate';
import { FACE, type Solid } from '../world/world';
import type { V3 } from '../core/math';
import SHEET from '../../data/letters.json';
type Glyph = { adv: number; coarse: number[][][]; fine: number[][][]; box: number[]; uv: number[] };
const G = SHEET.letters as unknown as Record<string, Glyph>, SPACE = 0.35;
const areaOf = (p: P2[]) => p.reduce((v, q, i) => { const r = p[(i + 1) % p.length]; return v + q[0] * r[1] - r[0] * q[1]; }, 0) / 2;
const within = (p: P2[], x: number, y: number) => { const t = Math.sign(areaOf(p)); return p.every((a, i) => { const b = p[(i + 1) % p.length]; return t * ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) >= 0; }); };
const glyph = (c: string): Glyph | null => { if (c === ' ') return null; const g = G[c]; if (!g) throw new Error(`no letter ${c} (tools/plans/letter_sheet.py)`); return g; };
const adv = (c: string) => glyph(c)?.adv ?? SPACE;
/** the empty strip a letter carries before and after its ink */
const pad = (SHEET.spread as number), lead = (c: string) => { const g = glyph(c); return g ? g.box[0] + pad : 0; }, trail = (c: string) => { const g = glyph(c); return g ? g.adv - g.box[2] + pad : 0; };
/** v2.20.7: the same words in the lighter weight (Roboto Regular, on the same sheet) */
export const light = (t: string) => [...t].map(c => c === ' ' ? c : String.fromCharCode(0xE000 + c.charCodeAt(0))).join('');
/** v2.22.12 (the user: "the font on the electrical panels is called Gorton"): the same words as an engraving machine cuts them (our own strokes, on the same sheet): capitals alone, for engraved and printed plates, never raised */
export const gorton = (t: string) => [...t.toUpperCase()].map(c => c === ' ' ? c : String.fromCharCode(0xE200 + c.charCodeAt(0))).join('');
/** a line's length from ink to ink, its letters 1 high */
export const textWidth = (t: string): number => t.length ? [...t].reduce((v, c) => v + adv(c), -lead(t[0]) - trail(t[t.length - 1])) : 0;
/** where each letter of a line starts */
const places = (t: string): [string, number][] => { let x = t.length ? -lead(t[0]) : 0; return [...t].map(c => { const at = x; x += adv(c); return [c, at]; }); };
/** a piece made as painted on: its front face alone (toward the frame's d) */
export function painted(K: Kit, so: Solid) { const D = K.f.d, b = so.basis[2]; so.faces = b[0] * D[0] + b[1] * D[1] + b[2] * D[2] > 0 ? FACE.PZ : FACE.NZ; so.flat = true; }
/** what a painted material is called where its words are drawn from the sheet: ink_black_paint; and back */
export const INK = 'ink_', inkOf = (mat: string) => mat.startsWith(INK) ? mat.slice(INK.length) : mat;
/** the letters of a painted line: each one's four corners (in the piece's own axes, ft) and their places on the sheet (from its top left corner) */
export function textQuads(s: Solid): { p: V3[]; uv: P2[] }[] {
  const { t, o, u, v } = s.text!, at = (a: number, b: number): V3 => [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b];
  return places(t).flatMap(([c, x]) => { const g = glyph(c); if (!g) return []; const [x0, y0, x1, y1] = g.box, [a, b, d, e] = g.uv; return [{ p: [at(x + x0, y0), at(x + x1, y0), at(x + x1, y1), at(x + x0, y1)], uv: [[a, e], [d, e], [d, b], [a, b]] as P2[] }]; });
}
/** a line of letters `h` high, its foot at y, its middle (or, left: its start) at z, standing `up` before the face at d = 0; `flip`: the frame's z runs from right to left as it is read;
 *  `plain`: painted, not raised: read from the frame's d */
export function letter(K: Kit, t: string, z: number, y: number, h: number, up: number, mat: string, what: string, tag: string, flip: boolean, left = false, plain = false) {
  const f = flip ? -1 : 1, W = textWidth(t), x0 = left ? 0 : -W / 2; if (!t.trim()) return;
  if (plain) {
    const ys = [...t].flatMap(c => { const g = glyph(c); return g ? [g.box[1] + pad, g.box[3] - pad] : []; }), lo = Math.min(...ys), hi = Math.max(...ys);
    const so = K.prism([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [[z + f * x0 * h, y + lo * h], [z + f * (x0 + W) * h, y + lo * h], [z + f * (x0 + W) * h, y + hi * h], [z + f * x0 * h, y + hi * h]], -up, 0, INK + mat, what, tag); painted(K, so);
    const q = K.at(z + f * x0 * h, y, 0), local = (a: V3): V3 => so.basis.map(b => b[0] * a[0] + b[1] * a[1] + b[2] * a[2]) as V3, Z = K.f.z, Y = K.f.y;
    so.text = { t, o: local([q[0] - so.c[0], q[1] - so.c[1], q[2] - so.c[2]]), u: local([Z[0] * f * h, Z[1] * f * h, Z[2] * f * h]), v: local([Y[0] * h, Y[1] * h, Y[2] * h]) }; return;
  }
  for (const [c, x] of places(t)) {
    const g = glyph(c); if (!g) continue; if (!g.coarse.length) throw new Error(`the engraver's letters are never raised: ${t}`);
    const L = (h < 0.9 / 12 ? g.coarse : g.fine) as P2[][];   // (a small letter's bends in fewer strips)
    for (const p of L) {
      const so = K.prism([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], p.map(([a, b]): P2 => [z + f * (x0 + x + a) * h, y + b * h]), -up, 0, mat, what, tag);
      // (v2.16.0: the sides that stand inside the letter's own other pieces are not built; the same order of sides as Kit.prism's)
      const X0 = Math.min(...p.map(q => q[0])), X1 = Math.max(...p.map(q => q[0])), Y0 = Math.min(...p.map(q => q[1])), Y1 = Math.max(...p.map(q => q[1])), turn = Math.sign(areaOf(p)), on = (a: number, b: number) => Math.abs(a - b) * h < 1e-7; let cut = 0;
      p.forEach((a, i) => {
        const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l * h < 1e-9) return;
        const side = on(a[0], b[0]) && on(a[0], X0) ? (f > 0 ? 1 : 0) : on(a[0], b[0]) && on(a[0], X1) ? (f > 0 ? 0 : 1) : on(a[1], b[1]) && on(a[1], Y0) ? 3 : on(a[1], b[1]) && on(a[1], Y1) ? 2 : 6 + cut++;
        const n = [turn * (b[1] - a[1]) / l * 1e-3, turn * (a[0] - b[0]) / l * 1e-3];
        if ([0.04, 0.25, 0.5, 0.75, 0.96].every(t => L.some(q => q !== p && within(q, a[0] + (b[0] - a[0]) * t + n[0], a[1] + (b[1] - a[1]) * t + n[1])))) so.faces &= ~(1 << side);
      });
    }
  }
}
/** the same line painted or printed on the face at d = 0 of a frame that looks into the wall (as the raised ones' do) */
export function printed(K: Kit, t: string, z: number, y: number, h: number, mat: string, what: string, tag: string, flip: boolean, left = false, off = 0.07 / 12) {
  letter(new Kit(K.w, { ...K.f, o: K.at(0, 0, -off), d: K.f.d.map(v => -v) as V3 }, K.src, K.tag), t, z, y, h, 0.07 / 12, mat, what, tag, flip, left, true);
}
const DOTS: Record<string, string> = { A: '1', B: '12', C: '14', D: '145', E: '15', F: '124', G: '1245', H: '125', I: '24', J: '245', K: '13', L: '123', M: '134', N: '1345', O: '135', P: '1234', Q: '12345', R: '1235', S: '234', T: '2345', U: '136', V: '1236', W: '2456', X: '1346', Y: '13456', Z: '1356',
  '#': '3456', '1': '1', '2': '12', '3': '14', '4': '145', '5': '15', '6': '124', '7': '1245', '8': '125', '9': '24', '0': '245', '.': '256', '-': '36', ' ': '' };
/** braille's cells: a number sign before each number */
export const cells = (t: string): string[] => [...t.replace(/\d+/g, '#$&')].map(c => DOTS[c] ?? '');
const IN = 1 / 12, CELL = 0.241 * IN, DOT = 0.092 * IN;
export const brailleWidth = (t: string): number => cells(t).length * CELL - (CELL - DOT);
/** a line of braille (letters one by one; the standard's 0.092" in a cell, 0.241" from cell to cell), its top dots at y */
export function braille(K: Kit, t: string, z: number, y: number, up: number, mat: string, what: string, tag: string, flip: boolean) {
  const f = flip ? -1 : 1, x0 = -brailleWidth(t) / 2;
  cells(t).forEach((c, i) => { for (const n of c) { const k = +n - 1; K.turn([z + f * (x0 + i * CELL + (k > 2 ? DOT : 0)), y - (k % 3) * DOT, 0], 'd', [[-up, 0.017 * IN], [0, 0.031 * IN]], mat, what, tag); } });
}
