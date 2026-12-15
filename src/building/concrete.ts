// TOWER A — a framed level's concrete (v2.2.13, B5 first): the slab over the framing and the beams' casings, from the concrete
// plan registered on the columns and read bay by bay (tools/plans/b5_concrete.py -> data/tower_a/b5_concrete.json).
// The concrete is architectural (layer `arch:`): hiding it shows the steel, which stays built inside (embedded joints in the checks).
//   slab: 4 1/2" (SCA-2 note 1), its top 4" over the tops of the beams that carry it (+13'-6" main; the plenum roofs +12'-6", +11'-0",
//         +10'-6", +8'-6", +7'-6"), its underside 1/2" under them (RULES 62); cut round every column and the steel passing through it;
//         the crossed bays left open
//   casings (8-AB4-8.1 / 8.2): 2" round the steel, 1'-0" wide at least, up to the slab's underside, or 2" over the steel where the
//         slab is not over it (or the beam does not carry it); each stops at the face of a deeper casing it meets at its height
// v2.2.14 (the user's review): the bays' levels by the beams along most of their edge (and A-A-9's roof outlines); the strips read
//   along their axis (no stair-stepped edges); every edge on its true face; the step walls between the slabs, A-A-9's iron stairs and
//   "STEP UP" steps; the part plan's slab at +9'-0" over the +8'-10" steel by 803; no slab in the NW corner (docs/readings/b5_concrete.md)
// 20-A-73's note on SCA-2: "remove concrete for welding 5 x 5 PLs to undersides of S beams, provide a soffit clip each side of PL and
// restore concrete": the posts' cap plates sit in the casing's soffit with a clip each side (L 2 x 2 x 1/4 x 0'-5": ASSUMED, no size).
import { yOf } from '../core/units';
import type { World } from '../world/world';
import b5 from '../../data/tower_a/b5_concrete.json';
import b5f from '../../data/tower_a/b5_framing.json';

interface Slab { x0: number; z0: number; x1: number; z1: number; top: number; t: number }
interface Casing { x0: number; z0: number; x1: number; z1: number; bot: number; top: number; no: number; shape: string }
interface Slab2 extends Slab { part?: boolean }
interface Wall { x0: number; z0: number; x1: number; z1: number; bot: number; top: number }
interface Stair { name: string; x0: number; x1: number; z0: number; z1: number; axis: 'x' | 'z'; up: number; bot: number; top: number }
interface Step { name: string; x0: number; x1: number; z0: number; z1: number; bot: number; top: number }
interface Data { level: string; source: string; slabs: Slab2[]; casings: Casing[]; walls: Wall[]; stairs: Stair[]; steps: Step[]; bays: { opening: boolean; why: string; top: number }[] }
const IN = 1 / 12, MATS = 'steel_primer';
const box = (w: World, x0: number, e0: number, z0: number, x1: number, e1: number, z1: number, mat: string, src: string, tag: string) =>
  w.solid({ c: [(x0 + x1) / 2, (yOf(e0) + yOf(e1)) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat, src, tag });

export function buildConcrete(w: World, level: 'B5'): { notes: string[] } {
  const D = (level === 'B5' ? b5 : b5) as unknown as Data, lv = level.toLowerCase();
  const ft = (e: number) => { const r = e - 242, f = Math.floor(r + 1e-6); return `+${f}'-${Math.round((r - f) * 12)}"`; };
  for (const s of D.slabs)
    box(w, s.x0, s.top - s.t, s.z0, s.x1, s.top, s.z1, 'slab', s.part
      ? `SCA-2 part plan: slab El (+9'-0") over the +8'-10" part framing by 803 (the user, v2.2.13 review), ${(s.t * 12).toFixed(1)}" (its underside 1/2" under the steel, RULES 62; the sheet's 4 1/2": ASKED)`
      : `${D.source}: slab ${(s.t * 12).toFixed(1)}", top El ${s.top.toFixed(3)} (${ft(s.top)})`, `arch:${lv}:slab`);
  // the step walls between the upper and lower slabs (the user, v2.2.13 review): 8" block on the beam line, from the lower slab's top to
  // the upper's underside, less the casings in that height (ASSUMED 8": A-A-9 draws them heavy, no size)
  for (const k of D.walls ?? [])
    box(w, k.x0, k.bot, k.z0, k.x1, k.top, k.z1, 'cmu', `A-A-9 / SCA-2: wall between the slabs at ${ft(k.bot)} and the one over it, 8" block (ASSUMED), El ${k.bot.toFixed(3)} - ${k.top.toFixed(3)}`, `arch:${lv}:wall`);
  for (const k of D.steps ?? [])
    box(w, k.x0, k.bot, k.z0, k.x1, k.top, k.z1, 'concrete', `A-A-9 "STEP UP": ${k.name}, one 6" step, 3'-0" x 1'-0" (ASSUMED: the sheet draws only the note)`, `arch:${lv}:step`);
  // the iron stairs (A-A-9): 3/8" x 10" plate stringers along the slope, cut to the floor and the face they rise to; 1/4" plate treads
  // 6" deep at equal risers under 9" (ASSUMED make: the sheet draws the stairs' outlines and treads only)
  for (const k of D.stairs ?? []) {
    const H = k.top - k.bot, nR = Math.ceil(H / 0.75 - 1e-6), r = H / nR;
    const ax = k.axis === 'x', L = ax ? k.x1 - k.x0 : k.z1 - k.z0, W0 = ax ? k.z0 : k.x0, W1 = ax ? k.z1 : k.x1;
    const s0 = k.up > 0 ? (ax ? k.x0 : k.z0) : (ax ? k.x1 : k.z1), dir = k.up > 0 ? 1 : -1, g = L / nR;
    const at = (sAlong: number, wv: number, y: number): [number, number, number] => ax ? [s0 + dir * sAlong, y, wv] : [wv, y, s0 + dir * sAlong];
    const ST = 0.375 * IN, SD = 10 * IN, TT = 0.25 * IN, TD = 6 * IN;
    const src = `A-A-9: ${k.name}; ${nR} risers of ${(r * 12).toFixed(2)}", 3/8" x 10" plate stringers, 1/4" plate treads 6" deep (ASSUMED make)`;
    const th = Math.atan2(H, L), c = Math.cos(th), sn = Math.sin(th);
    const u: [number, number, number] = ax ? [dir * c, sn, 0] : [0, sn, dir * c], v: [number, number, number] = ax ? [-dir * sn, c, 0] : [0, c, -dir * sn];
    const wz: [number, number, number] = ax ? [0, 0, 1] : [1, 0, 0];
    for (const wv of [W0 + ST / 2, W1 - ST / 2]) {
      // the stringer: its top edge 1" over the treads' nosings, run 1'-0" past each end and cut to the floor (y >= bot), the face at
      // the top (along <= L) and 2" behind the foot (along >= -2")
      const Ls = Math.hypot(L, H) + 2, mid = at(L / 2, wv, yOf(k.bot + H / 2));
      const cc: [number, number, number] = [mid[0] + v[0] * (IN - SD / 2), mid[1] + v[1] * (IN - SD / 2), mid[2] + v[2] * (IN - SD / 2)];
      // world planes -> the solid's frame: n_w·p <= d_w  ->  (R^T n_w)·q <= d_w - n_w·c
      const plane = (n: [number, number, number], d: number): [number, number, number, number] => {
        const dt = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
        return [dt(n, u), dt(n, v), dt(n, wz), d - dt(n, cc)];
      };
      const ea: [number, number, number] = ax ? [dir, 0, 0] : [0, 0, dir];    // along the run, world
      const cuts = [plane([0, -1, 0], -yOf(k.bot)), plane(ea, dir * s0 + L), plane([-ea[0], 0, -ea[2]], -(dir * s0) + 2 * IN)];
      w.solid({ c: cc, h: [Ls / 2, SD / 2, ST / 2], axes: [u, v, wz], cuts, mat: MATS, src, tag: `arch:${lv}:stair` });
    }
    for (let i = 1; i < nR; i++) {
      const sc = i * g, y = k.bot + i * r, a0 = sc - TD / 2, a1 = sc + TD / 2;
      const p0 = at(a0, W0 + ST, 0), p1 = at(a1, W1 - ST, 0);
      box(w, Math.min(p0[0], p1[0]), y - TT, Math.min(p0[2], p1[2]), Math.max(p0[0], p1[0]), y, Math.max(p0[2], p1[2]), MATS, src, `arch:${lv}:stair`);
    }
  }
  for (const c of D.casings)
    if (c.top - c.bot > 1e-3)
      box(w, c.x0, c.bot, c.z0, c.x1, c.top, c.z1, 'concrete', `${D.source}: casing of ${c.shape} ${c.no} (8-AB4-8.1 / 8.2: 2" round the steel, 1'-0" min.), El ${c.bot.toFixed(3)} - ${c.top.toFixed(3)}`, `arch:${lv}:casing`);
  // 20-A-73's soffit clips
  let clips = 0;
  if (level === 'B5') for (const p of (b5f as unknown as { posts: { x: number; z: number; base: string; cap: { w: number }; carries: number[] }[]; members: { no: number; a: number[]; b: number[] }[] }).posts) {
    if (p.base !== '20-A-73') continue;
    const m = (b5f as unknown as { members: { no: number; a: number[]; b: number[] }[] }).members.find(q => q.no === p.carries[0] && Math.abs(q.a[1] - p.z) < 0.5);
    const along = m && Math.abs(m.a[0] - m.b[0]) > Math.abs(m.a[1] - m.b[1]) ? 0 : 2;   // the beam's axis
    const c = D.casings.find(k => k.no === p.carries[0] && p.x > k.x0 - 1e-3 && p.x < k.x1 + 1e-3 && p.z > k.z0 - 1e-3 && p.z < k.z1 + 1e-3);
    if (!c) continue;
    const e = c.bot, L = 5 * IN, t = 0.25 * IN, g = 2 * IN, off = p.cap.w / 2 + 0.5 * IN;
    for (const sg of [-1, 1]) {
      // an angle: its flat leg on the soffit (outward from the plate), its other leg down against the plate's side
      const a0 = (along === 0 ? p.x : p.z) + sg * off, a1 = a0 + sg * g;
      const [u0, u1] = [Math.min(a0, a1), Math.max(a0, a1)], [v0, v1] = [(along === 0 ? p.z : p.x) - L / 2, (along === 0 ? p.z : p.x) + L / 2];
      const [w0, w1] = [Math.min(a0, a0 + sg * t), Math.max(a0, a0 + sg * t)];
      const src = `20-A-73 (SCA-2 note): soffit clip each side of the post's PL 5 x 1/2 under ${p.carries[0]}, L 2 x 2 x 1/4 x 0'-5" (ASSUMED size)`;
      if (along === 0) { box(w, u0, e - t, v0, u1, e, v1, MATS, src, `str:${lv}:clip`); box(w, w0, e - g, v0, w1, e - t, v1, MATS, src, `str:${lv}:clip`); }
      else { box(w, v0, e - t, u0, v1, e, u1, MATS, src, `str:${lv}:clip`); box(w, v0, e - g, w0, v1, e - t, w1, MATS, src, `str:${lv}:clip`); }
      clips++;
    }
  }
  const lv2 = new Map<string, number>(); for (const b of D.bays) if (!b.opening) lv2.set(ft(b.top), (lv2.get(ft(b.top)) ?? 0) + 1);
  return { notes: [`${level} concrete: ${(D.walls ?? []).length} step-wall pieces, ${(D.stairs ?? []).length} iron stairs, ${(D.steps ?? []).length} steps, ${D.slabs.length} slab pieces (bays by top: ${[...lv2].map(([k, n]) => `${k} ${n}`).join(', ')}), ${D.bays.filter(b => b.opening).length} openings, ${D.casings.length} casing pieces, ${clips} soffit clips`] };
}
