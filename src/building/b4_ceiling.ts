// TOWER A: B4's corridor and its two lobbies: the suspended ceiling, its light fixtures, the vinyl asbestos floor (v2.20.2).
//   data/tower_a/b4_ceiling.json (tools/plans/b4_ceiling.py): heights, steps and fixtures off A-A-10 rev 14 (plan, sections A, C, D), finishes A-A-4 rev 19; the make after A-AB-218 rev 5 (typical floors: ASSUMED here):
//   12" x 12" x 3/4" acoustic tile on concealed splines, a metal edge 1" wide along the walls, carrier channels 4'-6" apart on straps, 5/8" gypsum board at a step.  The floor: 12" x 12" x 1/8" tile, dark
//   (the photograph of the orange elevator lobby), its size ASSUMED.  Whatever of the structure comes down to the ceiling stays, the tile is cut round it.
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { Kit } from '../gen/kit';
import D from '../../data/tower_a/b4_ceiling.json';

const i = (v: number) => v / 12, WHITE = 'enamel', AGED: V3 = [1.0, 1.0, 0.84];   // (v2.20.7: old cool white tubes behind lenses gone yellow; the other levels' are [0.98, 1, 1.06])
/** v2.20.13 (the user: "does the main corridor not have any lights on the emergency circuit?"): E-A-4 rev 1: four fixtures "FC1-E" on the emergency panel, by no switch; the others by the two key switches: b north of the lobby of F.E. 50 and in it, a south of it */
const EMERGENCY: [number, number, string][] = [[0, -97.7, 'ERPCSL2A-9'], [0, -49.1, 'ERPCSL2A-9'], [0, 11.9, 'ERPCSL2A-7'], [0, 62.9, 'ERPCSL2A-7']];
const corridorLamps = (x: number, z: number) => EMERGENCY.find(q => Math.hypot(q[0] - x, q[1] - z) < 1)?.[2] ?? (z < 25 ? 'B4-corridor-b' : 'B4-corridor-a');
export function buildB4Ceiling(w: World): { notes: string[] } {
  const box = (x0: number, e0: number, z0: number, x1: number, e1: number, z1: number, mat: string, src: string, tag: string, collide = false, seams?: number) =>
    w.solid({ c: [(x0 + x1) / 2, (yOf(e0) + yOf(e1)) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat, src, tag, collide, ...(seams === undefined ? {} : { seams }) });
  let n = 0;
  for (const Z of D.zones) {
    const h = Z.h, AB = `${Z.src}; A-AB-218 rev 5`;
    for (const [x0, z0, x1, z1] of Z.tiles as number[][]) { box(x0, h, z0, x1, h + i(0.75), z1, 'acoustic_tile', `${AB}: 12" x 12" acoustic tile`, 'arch:b4c:tile', true); n++; }
    for (const [x0, z0, x1, z1] of Z.edge as number[][]) box(x0, h - i(0.0625), z0, x1, h, z1, WHITE, `${AB}: the metal edge channel at the wall, 1" wide`, 'arch:b4c:edge');
    const TEE = `${AB}; the metal tees between the tiles, 9/16" wide (the user, 2026-12-28: "the separators ... the little metal grids"; size ASSUMED)`;
    const at = h < 272 ? (D.fascias as number[][]).map(([, z, , s]) => [Math.min(z - s * i(0.7), z + s * i(1)), Math.max(z - s * i(0.7), z + s * i(1))]) : [];      // (at a step its own T)
    for (const [x0, z0, x1, z1] of [...Z.run, ...Z.cross] as number[][]) { const q = at.find(t => z0 < t[1] && z1 > t[0]), a = q && z0 >= q[0] ? Math.max(z0, q[1]) : z0, b = q && z0 < q[0] ? Math.min(z1, q[0]) : z1; if (b - a > 0.005) box(x0, h - i(0.0625), a, x1, h, b, WHITE, TEE, 'arch:b4c:tee'); }
    for (const [x0, z0, x1, z1] of Z.web as number[][]) box(x0, h, z0, x1, h + i(0.75), z1, WHITE, `${TEE}: a runner's web`, 'arch:b4c:tee');
    for (const [x0, z0, x1, z1, e0, e1] of Z.carriers as number[][]) box(x0, e0, z0, x1, e1, z1, 'galv_sheet', `${AB}: 2" carrier channels 4'-6" apart`, 'arch:b4c:carrier');
    for (const [x, z, e0, e1] of Z.hangers as number[][]) box(x - i(0.5), e0, z - i(0.0625), x + i(0.5), e1, z + i(0.0625), 'galv_sheet', `${AB}: a strap hanger`, 'arch:b4c:hanger');
  }
  // a step: the board's face toward the high ceiling, a metal T under it
  for (const [x0, z, x1, s] of D.fascias as number[][]) {
    const lo = 271.5, hi = 272 - i(0.0625), src = 'A-A-10 rev 14, section D: the ceiling steps from +8\'-0" to +7\'-6"; A-AB-218 rev 5, "section at ceiling break": 5/8" gypsum board';
    box(x0, lo, Math.min(z, z - s * i(0.625)), x1, hi, Math.max(z, z - s * i(0.625)), 'paint', src, 'arch:b4c:step', true); box(x0 + i(1), lo - i(0.0625), Math.min(z - s * i(0.7), z + s * i(1)), x1 - i(1), lo, Math.max(z - s * i(0.7), z + s * i(1)), WHITE, `${src}, the metal T under it`, 'arch:b4c:step');
  }
  // the fixtures: 1'-0" x 4'-0", recessed, a lamp behind a white lens
  for (const [x0, z0, x1, z1, h, d] of D.fixtures as number[][]) {
    const src = 'A-A-10 rev 14: "fire rated light fixture", 1\'-0" x 4\'-0"; E-A-4 rev 1: FC1', f = i(0.75), y = yOf(h), at = w.solids.length;
    for (const [a0, b0, a1, b1] of [[x0, z0, x1, z0 + f], [x0, z1 - f, x1, z1], [x0, z0 + f, x0 + f, z1 - f], [x1 - f, z0 + f, x1, z1 - f]]) box(a0, h - i(0.09), b0, a1, h + i(0.8), b1, WHITE, `${src}: its frame`, 'arch:light:frame');
    for (const [a, b, m] of [[-5.25, -3.25, '_e'], [-3.25, -1.5, '_m'], [-1.5, 1.5, ''], [1.5, 3.25, '_m'], [3.25, 5.25, '_e']] as [number, number, string][]) box(x0 + f, h + i(0.15), (z0 + z1) / 2 + i(a), x1 - f, h + i(0.35), (z0 + z1) / 2 + i(b), 'lamp_lens' + m, `${src}: its lens, brightest under its one tube`, 'arch:light:lens', false, 63);
     box(x0 + i(0.1), h + i(0.8), z0 + i(0.1), x1 - i(0.1), h + i(d), z1 - i(0.1), WHITE, `${src}: its housing`, 'arch:light:housing');
    if (w.solids.length > at) w.emitter({ c: [(x0 + x1) / 2, y + i(0.1), (z0 + z1) / 2], u: [(x1 - x0) / 2 - f, 0, 0], v: [0, 0, (z1 - z0) / 2 - f], n: [0, -1, 0], lumens: 950, color: AGED, circuit: corridorLamps((x0 + x1) / 2, (z0 + z1) / 2), src: `${src}; 950 lm ASSUMED` });   // (v2.20.7, the user: "it still just feels too bright for a basement floor ... a tinge more grimey/dark": an old tube, 70% of its 3150 lm left, behind a yellowed, dusty lens that passes 43% of it: 950 lm; before that 1600: v2.20.6, the user: "the lights are def too bright": two new lamps' whole light, 3600 lm, before; now one 40 W lamp, 3150 lm, some 85% of it left as it ages, 60% of that through a lensed box a foot wide)
  }
  // the floor
  const FT = i(0.125), F = 'A-A-4 rev 19, El 264: corridor: vinyl asbestos tile, 1/8"';
  for (const [x0, z0, x1, z1, e] of D.floor as number[][]) box(x0, e, z0, x1, e + FT, z1, 'vinyl_tile', F, 'arch:b4c:floor', true);
  // v2.20.5: an aluminum strip under the leaf where the tile ends at bare concrete
  for (const [axis, n, m, wide, name] of D.saddles as [string, number, number, number, string][]) {
    const K = new Kit(w, { o: [0, yOf(264), 0], z: [1, 0, 0], y: [0, 1, 0], d: [0, 0, 1] }, `no sheet draws one (the user, 2026-12-28: "just to cover the change between floor types"): ${name}'s door`, 'arch:b4c'), A: V3 = axis === 'z' ? [1, 0, 0] : [0, 0, 1], L: V3 = axis === 'z' ? [0, 0, 1] : [-1, 0, 0]; K.collide = false;
    K.prism(axis === 'z' ? [n, 0, m] : [m, 0, n], A, [0, 1, 0], L, [[-i(1), 0], [i(1), 0], [i(1), i(0.06)], [i(0.8), i(0.1875)], [-i(0.8), i(0.1875)], [-i(1), i(0.06)]], -wide / 2, wide / 2, 'aluminum', 'aluminum strip over the edge of the floor tile, 2" x 3/16" (ASSUMED)', 'saddle');
  }
  const [x0, zh, x1, zl, eh, el] = D.ramp as number[], L = Math.hypot(zl - zh, eh - el), a = (zl - zh) / L, b = (eh - el) / L;
  w.solid({ c: [(x0 + x1) / 2, (yOf(eh) + yOf(el)) / 2 + a * FT / 2, (zh + zl) / 2 + b * FT / 2], h: [(x1 - x0) / 2, FT / 2, L / 2], axes: [[1, 0, 0], [0, a, b], [0, -b, a]], mat: 'vinyl_tile', src: `${F}, on the ramp`, tag: 'arch:b4c:floor', collide: true });
  return { notes: [`B4's corridor: ${n} ceiling tiles, ${D.fixtures.length} fixtures`] };
}
