// The 16 / 17 elevator shaft's grating floor at B3 (v2.6.6): its three support beams, the bar grating, the 70 deg iron stair down to the pit and the
// guard rail round the stair's opening.  data/tower_a/shaft_16_17.json holds the layout and what of it is read, scaled or ASSUMED.
//   grating  1 1/4" x 3/16" bearing bars at 1 3/16", east - west over the beams, cross rods every 4", 3/16" bands at every cut end; a joint over
//            the middle beam; cut 1/2" clear of the columns
//   header   PL 3/8 welded to the west beam's flange tips where the stair's clip angles bolt to it
import D from '../../data/tower_a/shaft_16_17.json';
import { yOf } from '../core/units';
import type { World } from '../world/world';
import { wideFlange, shapeFt } from '../gen/steel';
import { buildIronStair } from './iron_stair';
import { buildGuard } from './guard_rail';

const IN = 1 / 12, TAG = 'arch:pit16';
export function buildShaftGrating(w: World): { notes: string[] } {
  const G = D.grating, gd = G.depth * IN, gt = G.thick * IN, R = D.room, O = D.opening, top = D.top, bt = top - gd, gap = 0.5 * IN;
  const n0 = w.solids.length;
  const S = (s: string) => `A-A-13: ${s}`;
  const box = (x0: number, x1: number, e0: number, e1: number, z0: number, z1: number, mat: string, src: string, tag: string) =>
    w.solid({ c: [(x0 + x1) / 2, (yOf(e0) + yOf(e1)) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat, src, tag, texel: 1 / 8 });
  for (const b of D.beams) wideFlange(w, [b.x, yOf(bt), D.beam_z[0]], [b.x, yOf(bt), D.beam_z[1]], b.shape, { mat: 'steel_primer', src: S(`${b.what}; ${b.shape} ASSUMED from its drawn width, its ends 4" into the (unbuilt) block walls`), tag: 'str:pit16:beam' });
  // the columns through the grating (603, 604), read off the built site at its level
  const y = yOf(top), cols = w.solids.slice(0, n0).filter(s => s.tag.startsWith('col:core:') && Math.abs(s.c[1] - y) < s.h[1] + 1)
    .map(s => ({ x0: s.c[0] - s.h[0] - gap, x1: s.c[0] + s.h[0] + gap, z0: s.c[2] - s.h[2] - gap, z1: s.c[2] + s.h[2] + gap })).filter(c => c.x1 > R.x0 && c.x0 < R.x1 && c.z1 > R.z0 && c.z0 < R.z1);
  const holes = [...cols, O], mid = D.beams[1].x, X0 = R.x0 + gap, X1 = R.x1 - gap, Z0 = R.z0 + gap, Z1 = R.z1 - gap;
  /** the runs of a bar along x at z: the room less the holes, split at the joint */
  const runs = (z: number): [number, number][] => {
    let v: [number, number][] = [[X0, mid - IN / 8], [mid + IN / 8, X1]];
    for (const h of holes) if (z > h.z0 - gt && z < h.z1 + gt) v = v.flatMap(([a, b]) => ([[a, Math.min(b, h.x0)], [Math.max(a, h.x1), b]] as [number, number][]).filter(([p, q]) => q - p > 0.75));
    return v;
  };
  const gs = S(`"Top of grating El. (+276'-0")": subway grating, 1 1/4" x 3/16" bearing bars at 1 3/16" (ASSUMED make)`);
  let open: { a: number; b: number; z0: number; z1: number; n: number }[] = [], bars = 0;
  const close = (r: { a: number; b: number; z0: number; z1: number; n: number }) => {
    for (const x of [r.a, r.b - gt]) box(x, x + gt, bt, top, r.z0, r.z1, 'steel', `${gs}: banding`, `${TAG}:grating:band`);
    if (r.n > 1) for (let x = r.a + 2 * IN; x < r.b - IN; x += G.rods * IN) box(x - IN / 8, x + IN / 8, top - 5 / 16 * IN, top - IN / 16, r.z0, r.z1, 'steel', `${gs}: cross rod`, `${TAG}:grating:rod`);
  };
  for (let z = Z0; z + gt <= Z1 + 1e-6; z += G.pitch * IN) {
    const v = runs(z + gt / 2), next: typeof open = [];
    for (const [a, b] of v) {
      box(a + gt, b - gt, bt, top, z, z + gt, 'steel', `${gs}: bearing bar`, `${TAG}:grating:bar`); bars++;
      const p = open.find(r => Math.abs(r.a - a) < 1e-6 && Math.abs(r.b - b) < 1e-6);
      if (p) { p.z1 = z + gt; p.n++; next.push(p); } else next.push({ a, b, z0: z, z1: z + gt, n: 1 });
    }
    for (const r of open) if (!next.includes(r)) close(r);
    open = next;
  }
  open.forEach(close);
  // the header plate and the stair
  const K = D.stair, s0 = shapeFt(D.beams[0].shape), face = O.x0, tip = D.beams[0].x + s0.bf / 2;
  box(tip, face, bt - s0.d, bt, K.z0 - 2 * IN, K.z1 + 2 * IN, 'steel_primer', S('header plate 3/8" x 8" welded to the west beam\'s flange tips for the stair\'s clip angles (ASSUMED)'), 'str:pit16:header');
  const run = (top - K.bot) / Math.tan(K.angle * Math.PI / 180) + K.set * IN;
  buildIronStair(w, { name: `"2'-0" wide 70° iron stair up to grating", from El 264'-0"`, x0: face, x1: face + run, z0: K.z0, z1: K.z1, axis: 'x', up: -1, bot: K.bot, top }, 'pit16',
    { mat: 'black_paint', sheet: 'A-A-11 / A-A-13', make: 'ASSUMED make, as B5\'s stairs; painted black, the user, v2.6.6', nR: K.nR, set: K.set * IN, topGrip: face - tip });
  w.climbs.push({ x0: face - 1.2, x1: face + run + 1.2, z0: K.z0 + 0.2, z1: K.z1 - 0.2, axis: 0, a: [face + run, yOf(K.bot)], b: [face + K.set * IN, yOf(top)], tags: ['arch:pit16:', 'str:pit16:'], by: w.solids[w.solids.length - 1] });
  buildGuard(w, { pts: D.guard.pts as [number, number][], base: top, h: D.guard.h, mat: 'black_paint', src: S(`"3'-0" high guard rail" round the stair's opening (ASSUMED make; painted black, the user, v2.6.6)`) }, `${TAG}:guard`, false);
  return { notes: [`16 / 17 shaft: the grating floor at El 276'-0" (${D.beams.length} beams, ${bars} bearing bars), the 70° iron stair and the guard rail (${w.solids.length - n0} solids)`] };
}
