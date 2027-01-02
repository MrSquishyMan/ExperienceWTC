// TOWER A: a level's corridor: the suspended ceiling, its light fixtures, the vinyl asbestos floor (v2.20.2 for B4; for every level v2.21.1).
//   data/tower_a/b4_ceiling.json, b3_ceiling.json (tools/plans/level_ceiling.py): heights, steps and fixtures off each level's sheets, finishes A-A-4 rev 19; the make after A-AB-218 rev 5 (typical floors: ASSUMED here):
//   12" x 12" x 3/4" acoustic tile on concealed splines, a metal edge 1" wide along the walls, carrier channels 4'-6" apart on straps, 5/8" gypsum board at a step.  The floor: 12" x 12" x 1/8" tile, dark
//   (the photograph of the orange elevator lobby), its size ASSUMED.  Whatever of the structure comes down to the ceiling stays, the tile is cut round it.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { Kit } from '../gen/kit';
import { openLater } from '../gen/openings';

const i = (v: number) => v / 12, WHITE = 'enamel', AGED: V3 = [1.0, 1.0, 0.84];   // (v2.20.7: old cool white tubes behind lenses gone yellow; the other levels' are [0.98, 1, 1.06])
export interface CeilingData { zones: { name: string; h: number; src: string; tiles: number[][]; edge: number[][]; carriers: number[][]; hangers: number[][]; run: number[][]; web: number[][]; cross: number[][]; /** v2.22.12: the plates round the pipes that go up through it: x, z, the pipe's radius, the plate's */ plates?: number[][]; /** v2.23.1: another make than acoustic tile: its material (a name; 'white' the edges' white), what it is */ mat?: string; what?: string }[]; fixtures: number[][]; floor: number[][]; ramps: unknown[]; steps: unknown[]; saddles: unknown[] }
export interface CeilingOf { /** its solids' tag */ T: string; name: string; FL: number; /** the sheets of its steps, of its lights */ step: string; light: string; /** v2.23.1: why a light hangs on the ceiling's face */ face?: string; /** the circuit of the light at x, z */ lamps: (x: number, z: number) => string; /** v2.21.2: another floor than vinyl asbestos tile: its material, its source */ floor?: [mat: string, src: string]; /** the glazed block's rounded corners (b6_walls.ts, Paint.round): the tile goes in to them */ round?: { r: number; at: [number, number, number, number][] } }
/** v2.23.4: the edge channel stops where a light stands over it */
const lessLights = ([x0, z0, x1, z1]: number[], h: number, lights: number[][]): number[][] => { let P = [[x0, z0, x1, z1]]; for (const [a, b, c, d, y] of lights) if (Math.abs(y - h) < 0.01) P = P.flatMap(([p, q, r, s]) => { const A = Math.max(p, a), B = Math.max(q, b), R = Math.min(r, c), S = Math.min(s, d); if (R - A < 1e-4 || S - B < 1e-4) return [[p, q, r, s]]; return [[p, q, A, s], [R, q, r, s], [A, q, R, B], [A, S, R, s]].filter(v => v[2] - v[0] > 1e-3 && v[3] - v[1] > 1e-3); }); return P; };
export function buildCorridorCeiling(w: World, D: CeilingData, O: CeilingOf): { notes: string[] } {
  const T = O.T;
  const box = (x0: number, e0: number, z0: number, x1: number, e1: number, z1: number, mat: string, src: string, tag: string, collide = false, seams?: number) =>
    w.solid({ c: [(x0 + x1) / 2, (yOf(e0) + yOf(e1)) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat, src, tag, collide, ...(seams === undefined ? {} : { seams }) });
  let n = 0;
  for (const Z of D.zones) {
    const h = Z.h, AB = `${Z.src}; A-AB-218 rev 5`;
    for (const [x0, z0, x1, z1, thick] of Z.tiles as number[][]) { box(x0, h, z0, x1, h + (thick ?? i(0.75)) /* (v2.22.12: thinner where a pipe or a duct's joint lies on it) */, z1, Z.mat === 'white' ? WHITE : Z.mat ?? 'acoustic_tile', Z.what ? `${Z.src}: ${Z.what}` : `${AB}: 12" x 12" acoustic tile`, `${T}:tile`, true); n++; }
    for (const [x0, z0, x1, z1] of (Z.edge as number[][]).flatMap(q => lessLights(q, h, D.fixtures))) box(x0, h - i(0.0625), z0, x1, h, z1, WHITE, `${AB}: the metal edge channel at the wall, 1" wide`, `${T}:edge`);
    const TEE = `${AB}; the metal tees between the tiles, 9/16" wide (the user, 2026-12-28: "the separators ... the little metal grids"; size ASSUMED)`;
    for (const [x0, z0, x1, z1] of [...Z.run, ...Z.cross] as number[][]) box(x0, h - i(0.0625), z0, x1, h, z1, WHITE, TEE, `${T}:tee`);
    for (const [x0, z0, x1, z1] of Z.web as number[][]) box(x0, h, z0, x1, h + i(0.75), z1, WHITE, `${TEE}: a runner's web`, `${T}:tee`);
    for (const [x0, z0, x1, z1, e0, e1] of Z.carriers as number[][]) box(x0, e0, z0, x1, e1, z1, 'galv_sheet', `${AB}: 2" carrier channels 4'-6" apart`, `${T}:carrier`);
    for (const [x, z, r, R] of Z.plates ?? []) {   // (v2.22.12: a round hole, and a plate round the pipe under it: ASSUMED)
      openLater(w, { k: 1, c: [x, 0, z], from: yOf(h) - i(0.1), to: yOf(h) + i(0.8), round: { n: 24, r: r + i(0.06) }, on: s => s.tag === `${T}:tile` || s.tag === `${T}:tee` || s.tag === `${T}:edge` });
      const K = new Kit(w, { o: [x, yOf(h), z], z: [1, 0, 0], y: [0, 1, 0], d: [0, 0, 1] }, `${AB}: the plate round a pipe through the ceiling (ASSUMED)`, `${T}:plate`); K.fine = true; K.turn([0, 0, 0], 'y', [[-i(0.125), R], [-i(0.0625), R]], WHITE, 'a plate round a pipe', 'ring');
      openLater(w, { k: 1, c: [x, 0, z], from: yOf(h) - i(0.2), to: yOf(h), round: { n: 24, r: r + i(0.02) }, on: s => s.tag.startsWith(`${T}:plate`) });
    }
    for (const [x, z, e0, e1] of Z.hangers as number[][]) box(x - i(0.5), e0, z - i(0.0625), x + i(0.5), e1, z + i(0.0625), 'galv_sheet', `${AB}: a strap hanger`, `${T}:hanger`);
  }
  // a step: the board's face toward the high ceiling, a metal T under it
  for (const [ax, n0, u0, u1, sg, lo, high, t0, t1, parts, holes, end] of D.steps as [string, number, number, number, number, number, number, number, number, number[][]?, number[][]?, number?][]) {
    const TS = `${T}:step${end ? ':end' : ''}`;   // (v2.22.12: the board at a ceiling's open end, up to the concrete)
    const hi = high - i(0.0625), src = `${O.step}; A-AB-218 rev 5, "section at ceiling break": 5/8" gypsum board`, X = ax === 'x', put = (a0: number, a1: number, e0: number, e1: number, v0: number, v1: number, mat: string, what: string, solid = false) => { const [p, q] = a0 < a1 ? [a0, a1] : [a1, a0]; if (X) box(v0, e0, p, v1, e1, q, mat, what, TS, solid); else box(p, e0, v0, q, e1, v1, mat, what, TS, solid); };
    for (const [u, el, r] of holes ?? []) openLater(w, { k: X ? 2 : 0, c: X ? [u, yOf(el), 0] : [0, yOf(el), u], from: n0 - i(0.8), to: n0 + i(0.8), round: { n: 16, r }, on: s => s.tag === TS });   // (v2.22.12: round what goes through it)
    for (const [a0, e0, a1, e1] of parts ?? [[u0, lo, u1, hi]]) put(n0, n0 - sg * i(0.625), e0, e1, a0, a1, 'paint', src, true);
    put(n0 - sg * i(0.7), n0 + sg * i(1), lo - i(0.0625), lo, t0, t1, WHITE, `${src}, the metal T under it`);
  }
  // the fixtures: 1'-0" x 4'-0", recessed, a lamp behind a white lens
  for (const [x0, z0, x1, z1, h, d] of D.fixtures as number[][]) {
    if (d < 2.5) {      // (v2.22.11: conduits lie right over the tile: a fixture on the ceiling's face, as the user's picture of B1 shows one: 3 1/2" deep, its lens round its lower edge)
      const src = `${O.light}, on the ceiling's face, ${O.face ?? "for there is no room over it (the telephone company's conduits)"}`, D_ = i(3.5), X = x1 - x0 > z1 - z0, e = i(0.5), at = w.solids.length, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, g = i(0.09);
      box(x0 + e, h - g - i(1.1), z0 + e, x1 - e, h - g, z1 - e, WHITE, `${src}: its housing`, 'arch:light:housing');
      for (const s of [-1, 1]) box(X ? (s < 0 ? x0 + e : x1 - e - i(0.5)) : x0 + e, h - D_ - i(0.06), X ? z0 + e : (s < 0 ? z0 + e : z1 - e - i(0.5)), X ? (s < 0 ? x0 + e + i(0.5) : x1 - e) : x1 - e, h - g - i(1.1), X ? z1 - e : (s < 0 ? z0 + e + i(0.5) : z1 - e), WHITE, `${src}: its end`, 'arch:light:frame');
      box(X ? x0 + e + i(0.5) : x0 + e + i(0.3), h - D_, X ? z0 + e + i(0.3) : z0 + e + i(0.5), X ? x1 - e - i(0.5) : x1 - e - i(0.3), h - g - i(1.1), X ? z1 - e - i(0.3) : z1 - e - i(0.5), 'lamp_lens', `${src}: its lens`, 'arch:light:lens', false, 63);
      if (w.solids.length > at) w.emitter({ c: [cx, yOf(h) - D_ - i(0.1), cz], u: [(x1 - x0) / 2 - i(1), 0, 0], v: [0, 0, (z1 - z0) / 2 - i(1)], n: [0, -1, 0], lumens: 950, color: AGED, circuit: O.lamps(cx, cz), src: `${src}; 950 lm ASSUMED` });
      continue;
    }
    const src = O.light, f = i(0.75), y = yOf(h), at = w.solids.length;
    for (const [a0, b0, a1, b1] of [[x0, z0, x1, z0 + f], [x0, z1 - f, x1, z1], [x0, z0 + f, x0 + f, z1 - f], [x1 - f, z0 + f, x1, z1 - f]]) box(a0, h - i(0.09), b0, a1, h + i(0.8), b1, WHITE, `${src}: its frame`, 'arch:light:frame');
    // (v2.21.10, the user: "smoother, not like 4 shaded rectangular lines": one lens; its light fades from the tube to its sides in the game's material (unreal/scripts/build_ways.py M_LampLens))
    const X = x1 - x0 > z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, a = i(5.25);   // (X: long along x; v2.22.1: B2's passages have them across, long along z)
    box(X ? x0 + f : cx - a, h + i(0.15), X ? cz - a : z0 + f, X ? x1 - f : cx + a, h + i(0.35), X ? cz + a : z1 - f, 'lamp_lens', `${src}: its lens, brightest under its one tube`, 'arch:light:lens', false, 63);
     box(x0 + i(0.1), h + i(0.8), z0 + i(0.1), x1 - i(0.1), h + i(d), z1 - i(0.1), WHITE, `${src}: its housing`, 'arch:light:housing');
    if (w.solids.length > at) w.emitter({ c: [(x0 + x1) / 2, y + i(0.1), (z0 + z1) / 2], u: [(x1 - x0) / 2 - f, 0, 0], v: [0, 0, (z1 - z0) / 2 - f], n: [0, -1, 0], lumens: 950, color: AGED, circuit: O.lamps((x0 + x1) / 2, (z0 + z1) / 2), src: `${src}; 950 lm ASSUMED` });   // (v2.20.7, the user: "it still just feels too bright for a basement floor ... a tinge more grimey/dark": an old tube, 70% of its 3150 lm left, behind a yellowed, dusty lens that passes 43% of it: 950 lm; before that 1600: v2.20.6, the user: "the lights are def too bright": two new lamps' whole light, 3600 lm, before; now one 40 W lamp, 3150 lm, some 85% of it left as it ages, 60% of that through a lensed box a foot wide)
  }
  // the floor
  const FT = i(0.125), [FM, F] = O.floor ?? ['vinyl_tile', `A-A-4 rev 19, El ${O.FL}: corridor: vinyl asbestos tile, 1/8"`];
  for (const [x0, z0, x1, z1, e] of D.floor as number[][]) box(x0, e, z0, x1, e + FT, z1, FM, F, `${T}:floor`, true);
  // v2.21.10 (the user: "clean up the rounded corridor corner"): the bit of tile between a rounded corner and its square, in three triangles to the block's three facets
  for (const [cx, cz, sx, sz] of O.round?.at ?? []) {
    const r = O.round!.r, q = (D.floor as number[][]).find(b => cx + sx * 0.05 > b[0] && cx + sx * 0.05 < b[2] && cz + sz * 0.05 > b[1] && cz + sz * 0.05 < b[3]); if (!q) continue;
    const A = [0, 22.5, 45, 67.5, 90].map(a => a * Math.PI / 180), P = A.slice(1).map((b, k): [number, number] => { const a = A[k], d = Math.sin(b - a); return [r * (Math.sin(b) - Math.sin(a)) / d, r * (Math.cos(a) - Math.cos(b)) / d]; }), ox = cx - sx * r, oz = cz - sz * r, at = ([u, v]: [number, number]): [number, number] => [ox + sx * u, oz + sz * v];
    for (let k = 0; k < 3; k++) { const K = new Kit(w, { o: [0, 0, 0], z: [1, 0, 0], y: [0, 1, 0], d: [0, 0, 1] }, `${F}, cut to the block's rounded corner`, T), g = (P[k][0] + P[k + 1][0] + r) / 3, h = (P[k][1] + P[k + 1][1] + r) / 3, in_ = ([u, v]: [number, number]): [number, number] => at([u + (g - u) * 0.01, v + (h - v) * 0.01]); K.collide = false; K.prism([0, yOf(q[4]), 0], [1, 0, 0], [0, 0, 1], [0, 1, 0], [in_(P[k]), in_(P[k + 1]), in_([r, r])], 0, FT, FM, 'the corner', 'floor'); }
  }
  // v2.20.5: an aluminum strip under the leaf where the tile ends at bare concrete
  for (const [axis, n, m, wide, name, el] of D.saddles as [string, number, number, number, string, number?][]) {
    const K = new Kit(w, { o: [0, yOf(el ?? O.FL), 0], z: [1, 0, 0], y: [0, 1, 0], d: [0, 0, 1] }, `no sheet draws one (the user, 2026-12-28: "just to cover the change between floor types"): ${name.startsWith('Corridor') ? name : `${name}'s door`}`, T), A: V3 = axis === 'z' ? [1, 0, 0] : [0, 0, 1], L: V3 = axis === 'z' ? [0, 0, 1] : [-1, 0, 0]; K.collide = false;
    K.prism(axis === 'z' ? [n, 0, m] : [m, 0, n], A, [0, 1, 0], L, [[-i(1), 0], [i(1), 0], [i(1), i(0.06)], [i(0.8), i(0.1875)], [-i(0.8), i(0.1875)], [-i(1), i(0.06)]], -wide / 2, wide / 2, 'aluminum', 'aluminum strip over the edge of the floor tile, 2" x 3/16" (ASSUMED)', 'saddle');
  }
  for (const [ax, c0, c1, uh, ul, eh, el] of D.ramps as [string, number, number, number, number, number, number][]) {      // (ax: the axis across it; uh, ul: its high and its low end)
    const L = Math.abs(ul - uh), H = Math.hypot(L, eh - el), g = Math.sign(ul - uh), a = L / H, b = (eh - el) / H, cr = (c0 + c1) / 2, y = (yOf(eh) + yOf(el)) / 2 + a * FT / 2, u = (uh + ul) / 2 + g * b * FT / 2, X = ax === 'x';
    w.solid({ c: X ? [cr, y, u] : [u, y, cr], h: [(c1 - c0) / 2, FT / 2, H / 2], axes: X ? [[1, 0, 0], [0, a, g * b], [0, -g * b, a]] : [[0, 0, 1], [g * b, a, 0], [-a, g * b, 0]], mat: FM, src: `${F}, on the ramp`, tag: `${T}:floor`, collide: true });
  }
  return { notes: [`${O.name}: ${n} ceiling tiles, ${D.fixtures.length} fixtures`] };
}
