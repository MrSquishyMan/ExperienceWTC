// The 16 / 17 elevator shaft's grating floor at B3, El 274'-0" (v2.6.6; its level and the stair's 70 deg the note's and the user's, v2.6.8): its support beams, the bar
// grating, the iron stair down to the pit and the guard rail round the stair's opening.  data/tower_a/shaft_16_17.json holds the layout and what of
// it is read, scaled or ASSUMED.
//   grating  1 1/4" x 3/16" bearing bars at 1 3/16", east - west, cross rods every 4", 3/16" bands at every cut end; a joint over box beam 91; cut 1/2"
//            clear of the columns; it bears on the two 8WF17s, on two bars on edge on 91's webs, and on ledger angles along the shaft's east and west sides
//   beams    each end on two clip angles L3 x 3 x 1/4 anchored to the casing of the beam along the shaft (2660 north, 2619 south)
//   header   PL 3/8 welded to the west beam's flange tips where the stair's clip angles bolt to it
import D from '../../data/tower_a/shaft_16_17.json';
import { yOf } from '../core/units';
import { solidAABB, type World } from '../world/world';
import { wideFlange, shapeFt } from '../gen/steel';
import { boltAlong } from '../gen/bolt';
import { buildIronStair } from './iron_stair';
import { buildGuard } from './guard_rail';
import { UPPER } from './shuttle_pits';

const IN = 1 / 12, TAG = 'arch:pit16', ST = 'steel_primer';
export function buildShaftGrating(w: World): { notes: string[] } {
  const G = D.grating, gd = G.depth * IN, gt = G.thick * IN, R = D.shaft, O = D.opening, top = D.top, bt = top - gd, gap = 0.5 * IN;
  const n0 = w.solids.length;
  const S = (s: string) => `A-A-13: ${s}`;
  const box = (x0: number, x1: number, e0: number, e1: number, z0: number, z1: number, mat: string, src: string, tag: string) =>
    w.solid({ c: [(x0 + x1) / 2, (yOf(e0) + yOf(e1)) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat, src, tag, texel: 1 / 8 });
  for (const b of D.beams) {
    const s = shapeFt(b.shape), J = UPPER;
    // (v2.20.15: elevator 16's buffer stands on the west beam's line (L-A-2) and the tie-down beams cross both: each stops at them, a plate from its web to theirs)
    for (const [z0, z1] of [[R.z0 + gap, J.z - J.half - gap], [J.z + J.half + gap, R.z1 - gap]]) wideFlange(w, [b.x, yOf(bt), z0], [b.x, yOf(bt), z1], b.shape, { mat: ST, src: S(`${b.what}; ${b.shape} ASSUMED from its drawn width`), tag: 'str:pit16:beam' });
    for (const d of [-1, 1]) box(b.x + s.tw / 2, b.x + s.tw / 2 + 0.375 * IN, bt - s.d + 0.1, J.top - 0.07, Math.min(J.z + d * J.web, J.z + d * (J.half + 0.4)), Math.max(J.z + d * J.web, J.z + d * (J.half + 0.4)), ST, S('the plate that holds the grating beam to the tie-down channels (ASSUMED)'), 'str:pit16:clip');
    const src = S('clip angle L3 x 3 x 1/4 x 0\'-5", the grating beam to the casing it frames to (ASSUMED)'), LT = 0.25 * IN, e0 = bt - s.d / 2 - 2.5 * IN, e1 = e0 + 5 * IN, em = (e0 + e1) / 2;
    for (const [f, dz] of [[R.z0, 1], [R.z1, -1]]) {
      const zs = (p: number, q: number): [number, number] => dz > 0 ? [f + p, f + q] : [f - q, f - p];
      for (const sd of [-1, 1]) {
        const a = b.x + sd * s.tw / 2, xs = (p: number, q: number): [number, number] => sd > 0 ? [a + p, a + q] : [a - q, a - p];
        box(...xs(0, LT), e0, e1, ...zs(0, 3 * IN), ST, src, 'str:pit16:clip'); box(...xs(LT, 3 * IN), e0, e1, ...zs(0, LT), ST, src, 'str:pit16:clip');
        for (const de of [-1.25 * IN, 1.25 * IN]) boltAlong(w, [b.x + sd * (s.tw / 2 + 1.85 * IN), yOf(em + de), f + dz * LT], [0, 0, -dz], [0, 1, 0], LT + 1.25 * IN, 0.625, { mat: ST, src: S('anchor 5/8" into the casing, within its cover (ASSUMED)'), tag: 'str:pit16:anchor' });
      }
      for (const de of [-1.25 * IN, 1.25 * IN]) boltAlong(w, [b.x - s.tw / 2 - LT, yOf(em + de), f + dz * 1.75 * IN], [1, 0, 0], [0, 1, 0], s.tw + 2 * LT, 0.75, { mat: ST, src: S('bolt 3/4" A325, the clip angles to the web (ASSUMED)'), tag: 'str:pit16:bolt' });
    }
  }
  // the bars on edge on 91's webs (2 3/4", less its splice plate's 1/4" over the plate)
  const X = D.box, P = X.plate, sb = S('bar 3/4" on edge, welded on box beam 91\'s web, under the grating (ASSUMED)');
  for (const x of X.webs) for (const [z0, z1, e] of [[R.z0 + gap, P.z0, X.top], [P.z0, P.z1, P.top], [P.z1, R.z1 - gap, X.top]]) box(x - 0.375 * IN, x + 0.375 * IN, e, bt, z0, z1, ST, sb, 'str:pit16:bar');
  // the columns through the grating (603, 604), read off the built site at its level
  const y = yOf(top), cols = w.solids.slice(0, n0).filter(s => s.tag.startsWith('col:core:') && Math.abs(s.c[1] - y) < s.h[1] + 1)
    .map(s => ({ x0: s.c[0] - s.h[0] - gap, x1: s.c[0] + s.h[0] + gap, z0: s.c[2] - s.h[2] - gap, z1: s.c[2] + s.h[2] + gap })).filter(c => c.x1 > R.x0 && c.x0 < R.x1 && c.z1 > R.z0 && c.z0 < R.z1);
  const near = w.solids.slice(0, n0).filter(q => q.tag.startsWith('col:core:') && Math.abs(q.c[1] - y) < q.h[1] + 1);
  // (v2.21.6: what the two elevators' pits send up through it: pipes, buffers, rails, ropes, the tape, the ladders: an opening 1/2" clear round each, one where they stand closer than 3")
  const cuts: { x0: number; x1: number; z0: number; z1: number }[] = [];
  for (const q of w.solids.slice(0, n0)) if (/^elev:pit1[67]:/.test(q.tag)) { const b = solidAABB(q); if (b.min[1] < y - 0.001 && b.max[1] > yOf(bt) + 0.001) cuts.push({ x0: b.min[0] - gap, x1: b.max[0] + gap, z0: b.min[2] - gap, z1: b.max[2] + gap }); }
  for (let k = 0; k < cuts.length; k++) for (let j = k + 1; j < cuts.length; j++) { const a = cuts[k], b = cuts[j], m = 2 * IN; if (a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.z0 < b.z1 + m && a.z1 > b.z0 - m) { cuts[k] = { x0: Math.min(a.x0, b.x0), x1: Math.max(a.x1, b.x1), z0: Math.min(a.z0, b.z0), z1: Math.max(a.z1, b.z1) }; cuts.splice(j, 1); k = -1; break; } }
  const holes = [...cols, ...cuts, O], mid = D.box.x, X0 = R.x0 + gap, X1 = R.x1 - gap, Z0 = R.z0 + gap, Z1 = R.z1 - gap;
  /** the runs of a bar along x at z: the room less the holes, split at the joint */
  const runs = (z: number): [number, number][] => {
    let v: [number, number][] = [[X0, mid - IN / 8], [mid + IN / 8, X1]];
    for (const h of holes) if (z > h.z0 - gt && z < h.z1 + gt) v = v.flatMap(([a, b]) => ([[a, Math.min(b, h.x0)], [Math.max(a, h.x1), b]] as [number, number][]).filter(([p, q]) => q - p > 0.75));
    return v;
  };
  const gs = S(`top of grating El 274'-0" (the user, v2.6.7): subway grating, 1 1/4" x 3/16" bearing bars at 1 3/16" (ASSUMED make)`);
  let open: { a: number; b: number; z0: number; z1: number; n: number }[] = [], bars = 0;
  const panels: typeof open = [];
  const close = (r: { a: number; b: number; z0: number; z1: number; n: number }) => {
    panels.push(r);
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
  // the bands across the cut bars' ends (v2.21.6: each runs on to the uncut bar on either side of the opening and is welded to it: that carries the bars that reach no beam)
  { const on = (p: number, q: number) => Math.abs(p - q) < 1e-4, step = G.pitch * IN - gt, done = new Set<string>(), once = (x: number, z: number) => { const k = `${x.toFixed(4)}|${z.toFixed(4)}`; return !done.has(k) && !!done.add(k); };
    const wall = w.solids.slice(0, n0).filter(q => q.tag.startsWith('arch:b4w') && Math.abs(q.c[1] - y) < q.h[1] + 0.1).map(q => solidAABB(q)).filter(q => q.max[0] > R.x0 && q.min[0] < R.x1 && q.max[2] > R.z0 && q.min[2] < R.z1), free = (x: number, z0: number, z1: number) => !wall.some(q => q.max[0] > x && q.min[0] < x + gt && q.max[2] > z0 && q.min[2] < z1);   // (not through the grout round column 604)
    for (const r of panels) for (const x of [r.a, r.b - gt]) { const over = (h: typeof r) => x > h.a - 1e-6 && x + gt < h.b + 1e-6, up = panels.find(h => on(h.z0, r.z1 + step) && over(h) && free(x, r.z1, h.z0)), dn = panels.find(h => on(h.z1, r.z0 - step) && over(h) && free(x, h.z1, r.z0));
      box(x, x + gt, bt, top, dn && once(x, dn.z1) ? dn.z1 : r.z0, up && once(x, r.z1) ? up.z0 : r.z1, 'steel', `${gs}: banding`, `${TAG}:grating:band`); } }
  // the ledger angles along the shaft's sides, and on column 604 where it stands in the shaft
  const LG = 2.5 * IN, LT = 0.25 * IN, ls = S('ledger angle L2 1/2 x 2 1/2 x 1/4 under the grating\'s edge (ASSUMED)');
  const ledger = (x: number, d: number, z0: number, z1: number, anchor: boolean) => {
    const xs = (p: number, q: number): [number, number] => d > 0 ? [x + p, x + q] : [x - q, x - p];
    box(...xs(0, LG), bt - LT, bt, z0, z1, ST, ls, 'str:pit16:ledger'); box(...xs(0, LT), bt - LG, bt - LT, z0, z1, ST, ls, 'str:pit16:ledger');
    if (anchor) { const n = Math.max(1, Math.round((z1 - z0 - 1) / 2)); for (let k = 0; k <= n; k++) { const z = z0 + 0.5 + (z1 - z0 - 1) * k / n; if (near.some(c => Math.abs(z - c.c[2]) < c.h[2] + 0.1 && Math.abs(x - c.c[0]) < c.h[0] + 0.3)) continue; boltAlong(w, [x + d * LT, yOf(bt - 1.5 * IN), z], [-d, 0, 0], [0, 0, 1], LT + 1.25 * IN, 0.625, { mat: ST, src: S('anchor 5/8" for the ledger angle (ASSUMED)'), tag: 'str:pit16:anchor' }); } }
  };
  const c4 = cols.find(c => c.x1 > R.x1 - 1.5 && c.x0 > mid), edge = cols.reduce((v, c) => c.x1 > R.x1 - 1.5 && c.x0 > mid ? Math.min(v, c.x0) : v, Infinity) + gap;
  const n4 = c4 ? Math.min(...cols.filter(c => c.x0 > mid).map(c => c.z0)) : R.z1, s4 = c4 ? Math.max(...cols.filter(c => c.x0 > mid).map(c => c.z1)) : R.z1;
  ledger(R.x0, 1, R.z0 + gap, R.z1 - gap, true); ledger(R.x1, -1, R.z0 + gap, n4, true);
  if (c4) ledger(edge, -1, n4 + gap, Math.min(s4 - gap, R.z1), false);
  // the header plate and the stair
  const K = D.stair, s0 = shapeFt(D.beams[0].shape), face = O.x0, tip = D.beams[0].x + s0.bf / 2;
  box(tip, face, bt - s0.d, bt, R.z0 + 0.3 * IN, K.z1 + 2 * IN, 'steel_primer', S('header plate 3/8" x 8" welded to the west beam\'s flange tips for the stair\'s clip angles (ASSUMED)'), 'str:pit16:header');
  const run = (top - K.bot) / Math.tan(K.angle * Math.PI / 180) + K.set * IN;
  buildIronStair(w, { name: `"2'-0" wide 70° iron stair up to grating", from El 264'-0"`, x0: face, x1: face + run, z0: K.z0, z1: K.z1, axis: 'x', up: -1, bot: K.bot, top }, 'pit16',
    { mat: 'black_paint', sheet: 'A-A-11 / A-A-13', make: 'ASSUMED make, as B5\'s stairs; painted black, the user, v2.6.6', nR: K.nR, set: K.set * IN, tread: K.tread * IN, topGrip: face - tip });
  w.climbs.push({ x0: face - 1.2, x1: face + run + 1.2, z0: K.z0 + 0.2, z1: K.z1 - 0.2, axis: 0, a: [face + run, yOf(K.bot)], b: [face + K.set * IN, yOf(top)], tags: ['arch:pit16:', 'str:pit16:'], by: w.solids[w.solids.length - 1] });
  buildGuard(w, { pts: D.guard.pts as [number, number][], base: top, h: D.guard.h, mat: 'black_paint', src: S(`"3'-0" high guard rail" round the stair's opening (ASSUMED make; painted black, the user, v2.6.6)`) }, `${TAG}:guard`, false);
  return { notes: [`16 / 17 shaft: the grating floor at El 274'-0" (${D.beams.length} beams, ${bars} bearing bars), the 70° iron stair and the guard rail (${w.solids.length - n0} solids)`] };
}
