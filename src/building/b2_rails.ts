// TOWER A, B2 (v2.22.2): the guard rails of the elevator pits' landings; the steam shaft's cover and ladder.
//   A-A-14 rev 18 / A-A-15 rev 12, at each of the nine landings behind the doors to the pits of passenger elevators 12 - 23: "3'-0" high guard rail" along the landing's open side, its double line on down the concrete stair
//   to the last riser; the landing 4'-6" from the column's block to the stair's head; the stair five risers of 7.2" (8-AB4-12.2 D-D / E-E, data/tower_a/b2_concrete.json), on a 6" partition: the rail stands over that partition.
//   ASSUMED: its make (the other guard rails': 1 1/2" std pipe, a top and a mid rail, welded mitres, posts on 3/8" x 4" x 4" plates with two 5/8" anchors), the same 3'-0" down the stair over its nosings, the last post on the
//   lowest tread; black, as the user had the rail of elevators 16 and 17's shaft painted (v2.6.6).
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { solidAABB } from '../world/world';
import { boltAlong } from '../gen/bolt';
import { pipeAlong } from './iron_stair';
import { buildGratingCover } from './grating_cover';
import { buildLadder } from './ladder';
import D from '../../data/tower_a/b2_concrete.json';

const IN = 1 / 12, RO = 0.95 * IN, RT = 0.145 * IN, BP = 0.375 * IN, FL = 284, H = 3, MAT = 'black_paint', NN = 48;
export function buildPitRails(w: World): { notes: string[] } {
  const n0 = w.solids.length, S = `A-A-14 rev 18, A-A-15 rev 12: "3'-0" high guard rail" on the landing of an elevator pit's stair`;
  // each stair by its own pieces: the way it goes down, its top and its foot's nosing
  const heads = (D.prisms as unknown as { pts: [number, number][]; z0: number; z1: number; tag: string; src: string }[]).filter(p => p.tag === 'pit:stair' && Math.abs(p.pts[0][1] - 283.625) < 1e-3 && Math.abs(p.z1 - p.z0) > 1).map(p => ({ col: /at (\d+)/.exec(p.src)![1], sg: Math.sign(p.pts[1][0] - p.pts[0][0]), nose: p.pts[1][0], z: p.z0 < 0 ? p.z1 - 0.25 : p.z0 + 0.25 }));
  const block = w.solids.slice(0, n0).filter(s => /^arch:b2w:(cmu|face|tile|grout)/.test(s.tag)).map(solidAABB);
  for (const { col, sg, nose, z } of heads) {
    // the column's block at the landing's other end, met at the rail's height
    const far = nose - sg * 4.5; let wall = far; for (const b of block) { if (b.min[1] > yOf(FL + 2.9) || b.max[1] < yOf(FL + 0.3) || b.min[2] > z || b.max[2] < z) continue; const f = sg > 0 ? b.max[0] : b.min[0]; if (Math.abs(f - far) < 0.6 && (f - wall) * sg > 0) wall = f; }
    const T = 'arch:b2:guard', src = `${S}, by column ${col}`, xa = wall + sg * 3 * IN, xb = nose - sg * 3 * IN, sl = 0.6 / (9.5 * IN), xc = nose + sg * (3 * 9.5 + 4.75) * IN;   // (the last post in the middle of the lowest tread)
    const top = FL + H - RO, mid = FL + H / 2, d: V3 = [sg, 0, 0], L = Math.hypot(1, sl), dn: V3 = [sg / L, -sl / L, 0], fall = Math.abs(xc - xb) * sl, UP: V3 = [0, 1, 0], ext = 3 * RO;
    const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], bis = (a: V3, b: V3): V3 => { const s = [a[0] + b[0], a[1] + b[1], a[2] + b[2]], l = Math.hypot(...s); return [s[0] / l, s[1] / l, s[2] / l]; }, off = (p: V3, q: V3, k: number): V3 => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k], neg = (a: V3): V3 => [-a[0], -a[1], -a[2]];
    const pipe = (a: V3, b: V3, ends: [V3, number][], part: string, what: string) => pipeAlong(w, a, b, RO, RT, ends, `${T}:${part}`, `${src}: ${what}`, NN, MAT);
    for (const [e, what] of [[top, 'the top rail'], [mid, 'the mid rail']] as [number, string][]) {
      const A: V3 = [xa, yOf(e), z], B: V3 = [xb, yOf(e), z], F: V3 = [xc, yOf(e - fall), z], m = bis(d, dn), a = bis(UP, d), f = bis(dn, [0, -1, 0]), up = e === top;
      pipe(up ? off(A, d, -ext) : A, off(B, d, ext), [...(up ? [[neg(a), -dot(a, A)] as [V3, number]] : []), [m, dot(m, B)]], 'rail', what);
      pipe(off(B, dn, -ext), up ? off(F, dn, ext) : F, [[neg(m), -dot(m, B)], ...(up ? [[f, dot(f, F)] as [V3, number]] : [])], 'rail', `${what}, down the stair`);
      if (!up) continue;
      const post = (x: number, base: number, J: V3, corner?: V3) => {
        const foot = base + BP; pipe([x, yOf(foot), z], corner ? off(J, UP, ext) : J, corner ? [[corner, dot(corner, J)]] : [], 'post', 'a post');
        w.solid({ c: [x, yOf(base + BP / 2), z], h: [2 * IN, BP / 2, 2 * IN], mat: MAT, src: `${src}: base plate 3/8" x 4" x 4" (ASSUMED)`, tag: `${T}:plate`, texel: 1 / 8 });
        for (const k of [-1.35, 1.35]) boltAlong(w, [x + sg * k * IN, yOf(foot), z + k * IN], [0, -1, 0], d, BP + 3 * IN, 0.625, { mat: MAT, src: `${src}: anchor 5/8"`, tag: `${T}:anchor` });
      };
      post(xa, FL, A, bis(UP, neg(d))); post(xb, FL, B); post(xc, FL - 2.4, F, bis(UP, dn));
    }
  }
  // ---- the steam shaft by column 503 (E 127'-1" - 118'-3", N 146'-2" - 142'-1"): A-A-15: "cover over shaft with 70% free area subway type grating"; "iron ladder up to beam above", drawn on the north wall about E 121'-3"
  const ss = 'A-A-15 rev 12, the steam shaft by 503', x0 = -23.5, x1 = -14.6667, z0 = -42.5833, z1 = -38.5;
  buildGratingCover(w, { x0, x1, z0, z1, top: FL, depth: 1.25, thick: 0.1875, pitch: 1.1875, rods: 4, ledgers: ['n', 's', 'e', 'w'], bars: [], open: true, src: `${ss}: "cover over shaft with 70% free area subway type grating" (B3's make; flush with the floor and on angles round the slab's edge: ASSUMED)` }, 'b2');
  buildLadder(w, { name: 'up the steam shaft to the beam above', axis: 'z', out: 1, face: z0, at: -17.67, bot: FL, top: 291.4, rise: 0.5, reach: 287, cc: 1.25, base: 'grating', bracket: [285.4, 288.4, 291.1], src: `${ss}: "iron ladder up to beam above"` }, 'arch:b2:ladder');
  return { notes: [`B2: guard rails on ${heads.length} landings of the elevator pits, the steam shaft's grating and ladder (${w.solids.length - n0} solids)`] };
}
