// A framed concrete floor: steel beams cast in concrete casings, a slab laid in areas, openings through it.
// Shared by every framed level (B5 roofs, B4, B3 ...).  Rules (RULES 57, 58):
//   - a beam line drawn short of a column or girder is a connection: the end is carried to the face / girder (2'-0" at most)
//   - every beam is encased: 2" round the steel, 1'-0" min. wide (8-AB4-8.1/8.2); the casing reaches the slab over it, rises to the
//     higher slab at a step or a slab's edge (an opening's edge too), rises to the beam's own level where it passes through a lower
//     slab, and closes 2" over the steel where nothing is above; the steel inside is built hidden
//   - slabs are cut round columns on their edges, round casings rising through them, and by the openings
import { yOf } from '../core/units';
import { FACE, boxMinMax, type World } from '../world/world';
import { wideFlange, shapeFt } from '../gen/steel';
import { subRect, planCells, type R4 } from '../gen/plan';

export interface FBeam { x0: number; z0: number; x1: number; z1: number; size: string; top: number; src: string }
export interface FCol { id: string; x: number; z: number; sx: number; sz: number; top?: number }
export interface FSlab { r: R4; top: number; t: number; name: string; src: string }
export interface FloorOpts {
  level: string;                 // tag suffix: 'b5', 'b4', ...
  beams: FBeam[];
  cols: FCol[];                  // columns and posts (posts carry `top`)
  slabs: FSlab[];                // slab rectangles (edges on beam lines where framed)
  openings?: { r: R4; src: string; curb?: { w: number; h: number } }[];
  extraCuts?: (y0: number, y1: number, s: FSlab) => R4[];   // e.g. diagonals passing through a slab in the exterior wall
  slabOverBeam: number;          // a beam's level: its top + this = the top of the slab it carries
  storeyTop: number;             // where columns end (for "does the column reach this beam")
}
export interface FloorResult { extended: number; beams: number; casings: number; panels: number; cutsForCols: FSlab[] }

const COVER = 2 / 12;
export const encW = (b: FBeam) => Math.max(shapeFt(b.size).bf + 2 * COVER, 1.0);
export const encBot = (b: FBeam) => b.top - shapeFt(b.size).d - COVER;
const norm2 = (x: number, z: number): [number, number] => { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
export function segDist(px: number, pz: number, b: { x0: number; z0: number; x1: number; z1: number }): number {
  const dx = b.x1 - b.x0, dz = b.z1 - b.z0, L2 = dx * dx + dz * dz;
  const t = Math.max(0, Math.min(1, ((px - b.x0) * dx + (pz - b.z0) * dz) / L2));
  return Math.hypot(px - (b.x0 + t * dx), pz - (b.z0 + t * dz));
}
const fp = (c: FCol): R4 => [c.x - c.sx / 2, c.z - c.sz / 2, c.x + c.sx / 2, c.z + c.sz / 2];

export function framedFloor(w: World, o: FloorOpts): FloorResult {
  const Y = yOf, cols = o.cols, openings = o.openings ?? [];
  // a beam line drawn through a column is two beams, each framing into it
  const beams: FBeam[] = [];
  for (const b0 of o.beams) {
    let parts: FBeam[] = [b0];
    for (const c of cols) {
      if ((c.top ?? o.storeyTop) < b0.top - 0.5) continue;
      const next: FBeam[] = [];
      for (const b of parts) {
        const ax = Math.abs(b.z1 - b.z0) < 0.1, lo = ax ? Math.min(b.x0, b.x1) : Math.min(b.z0, b.z1), hi = ax ? Math.max(b.x0, b.x1) : Math.max(b.z0, b.z1);
        const cu = ax ? c.x : c.z, cl = ax ? c.z : c.x, line = ax ? b.z0 : b.x0, hA = (ax ? c.sx : c.sz) / 2, hL = (ax ? c.sz : c.sx) / 2;
        if (Math.abs(line - cl) < hL && cu - hA > lo + 0.5 && cu + hA < hi - 0.5) {
          const mk = (a: number, e: number): FBeam => ax ? { ...b, x0: a, x1: e } : { ...b, z0: a, z1: e };
          next.push(mk(lo, cu), mk(cu, hi));
        } else next.push(b);
      }
      parts = next;
    }
    beams.push(...parts);
  }
  const sh = (b: FBeam) => shapeFt(b.size);
  const reach = (c: FCol) => c.top ?? o.storeyTop;
  const perp = (a: FBeam, b: FBeam) => { const da = norm2(a.x1 - a.x0, a.z1 - a.z0), db = norm2(b.x1 - b.x0, b.z1 - b.z0); return Math.abs(da[0] * db[0] + da[1] * db[1]) < 0.2; };
  const meet = (a: FBeam, b: FBeam) => Math.min(a.top, b.top) - Math.max(encBot(a), encBot(b)) > -0.01;

  // ---------------------------------------------------------------- ends drawn short of what they frame into
  let extended = 0;
  const MAXGAP = 2.0;
  for (const b of beams) for (const k of [0, 1]) {
    const ex = k === 0 ? b.x0 : b.x1, ez = k === 0 ? b.z0 : b.z1;
    const d = norm2(k === 0 ? b.x0 - b.x1 : b.x1 - b.x0, k === 0 ? b.z0 - b.z1 : b.z1 - b.z0);
    const ax = Math.abs(d[0]) > 0.5, s = sh(b), bot = b.top - s.d;
    let best = Infinity, connected = false;
    for (const c of cols) {
      if (reach(c) < bot + 0.01) continue;
      const along = (c.x - ex) * d[0] + (c.z - ez) * d[1], hA = (ax ? c.sx : c.sz) / 2, lat = ax ? Math.abs(c.z - ez) : Math.abs(c.x - ex), hL = (ax ? c.sz : c.sx) / 2;
      if (lat > hL + s.bf / 2) continue;
      const t = along - hA;
      if (t <= 0.02 && along + hA > -0.05) connected = true;
      else if (t > 0.02 && t <= MAXGAP) best = Math.min(best, t);
    }
    for (const g of beams) {
      if (g === b || !perp(b, g) || !meet(b, g)) continue;
      const t = ax ? (g.x0 - ex) * d[0] : (g.z0 - ez) * d[1];
      const lo = ax ? Math.min(g.z0, g.z1) : Math.min(g.x0, g.x1), hi = ax ? Math.max(g.z0, g.z1) : Math.max(g.x0, g.x1), v = ax ? ez : ex;
      if (v < lo - 0.3 || v > hi + 0.3) continue;
      if (Math.abs(t) <= 0.3) connected = true;
      else if (t > 0.3 && t <= MAXGAP) best = Math.min(best, t);
    }
    if (connected || !isFinite(best)) continue;
    if (k === 0) { b.x0 += d[0] * best; b.z0 += d[1] * best; } else { b.x1 += d[0] * best; b.z1 += d[1] * best; }
    extended++;
  }

  // ---------------------------------------------------------------- end conditions: steel trims, casing ends
  type End = { trim: [number, number]; cope: [number, number]; enc: number };
  const ends = new Map<FBeam, End[]>();
  for (const b of beams) {
    const s = sh(b), dir = norm2(b.x1 - b.x0, b.z1 - b.z0);
    ends.set(b, [0, 1].map(k => {
      const ex = k === 0 ? b.x0 : b.x1, ez = k === 0 ? b.z0 : b.z1;
      const sgn = k === 0 ? 1 : -1, dx = dir[0] * sgn, dz = dir[1] * sgn, ax = Math.abs(dx) > 0.5;
      for (const c of cols) if (reach(c) > b.top - s.d + 0.01 && Math.abs(ex - c.x) < c.sx / 2 + (ax ? 0.05 : s.bf / 2) && Math.abs(ez - c.z) < c.sz / 2 + (ax ? s.bf / 2 : 0.05)) {
        const t = (c.x - ex) * dx + (c.z - ez) * dz + (ax ? c.sx / 2 : c.sz / 2) + 0.005;
        return { trim: [t, t], cope: [0, 0], enc: t } as End;
      }
      let g: FBeam | null = null, gBest = 0.3;
      for (const h of beams) { if (h === b || !perp(b, h) || !meet(b, h)) continue; const dd = segDist(ex, ez, h); if (dd < gBest) { gBest = dd; g = h; } }
      if (g) {
        const gs = sh(g), back = ax ? (g.x0 - ex) * dx : (g.z0 - ez) * dz;
        const dTop = Math.max(0, (b.top - s.tf) - (g.top - gs.tf) + 0.005), dBot = Math.max(0, (g.top - gs.d + gs.tf + 0.005) - (b.top - s.d + s.tf));
        return { trim: [back + gs.bf / 2 + 0.01, back + gs.tw / 2 + 0.003], cope: [dTop, dBot], enc: back + encW(g) / 2 } as End;
      }
      const abut = beams.some(h => h !== b && !perp(b, h) && (Math.hypot(h.x0 - ex, h.z0 - ez) < 0.05 || Math.hypot(h.x1 - ex, h.z1 - ez) < 0.05));
      return { trim: [0, 0], cope: [0, 0], enc: abut ? 0 : -COVER } as End;
    }));
  }

  // ---------------------------------------------------------------- casing pieces and their tops
  const slabs = o.slabs;
  type Piece = { r: R4; y0: number; y1: number; b: FBeam };
  const pieces: Piece[] = [];
  for (const b of beams) {
    const [A, B] = ends.get(b)!;
    const L = Math.hypot(b.x1 - b.x0, b.z1 - b.z0), d = norm2(b.x1 - b.x0, b.z1 - b.z0), hw = encW(b) / 2;
    const alongX = Math.abs(d[0]) > 0.5, line = alongX ? b.z0 : b.x0;
    const s0 = alongX ? b.x0 + d[0] * A.enc : b.z0 + d[1] * A.enc, s1 = alongX ? b.x0 + d[0] * (L - B.enc) : b.z0 + d[1] * (L - B.enc);
    const lo = Math.min(s0, s1), hi = Math.max(s0, s1);
    if (hi - lo < 0.02) continue;
    const edgesAlong = [...slabs.map(S => S.r), ...openings.map(q => q.r)].flatMap(r => alongX ? [r[0], r[2]] : [r[1], r[3]]);
    const stops = [lo, ...[...new Set(edgesAlong.filter(v => v > lo + 0.05 && v < hi - 0.05))].sort((p, q) => p - q), hi];
    for (let i = 0; i + 1 < stops.length; i++) {
      const a = stops[i], c = stops[i + 1], m = (a + c) / 2;
      const mx = alongX ? m : line, mz = alongX ? line : m;
      let top = -Infinity;
      for (const S of slabs) {
        if (encBot(b) >= S.top - 0.01) continue;   // a beam above this slab: not under it
        const [x0, z0, x1, z1] = S.r;
        const e0 = alongX ? z0 : x0, e1 = alongX ? z1 : x1, s0r = alongX ? x0 : z0, s1r = alongX ? x1 : z1;
        if (m < s0r - 0.01 || m > s1r + 0.01) continue;
        if (Math.abs(line - e0) < 0.1 || Math.abs(line - e1) < 0.1) top = Math.max(top, S.top);
        else if (line > e0 && line < e1 && mx >= x0 - 0.01 && mx <= x1 + 0.01 && mz >= z0 - 0.01 && mz <= z1 + 0.01) {
          const under = S.top - S.t;
          // the beam's top meets the slab's underside (the user, v2.0.6): its casing stops there; a beam set up into the slab
          // (a "(+4)" girder) is cast flush with the slab's top; a beam above the slab belongs to a higher one
          top = Math.max(top, b.top <= under + 0.01 ? under : b.top <= S.top + 0.01 ? S.top : b.top + o.slabOverBeam);
          // along an opening's edge the casing is cast up to the slab's top
          for (const q of openings) {
            const [qx0, qz0, qx1, qz1] = q.r;
            const qe0 = alongX ? qz0 : qx0, qe1 = alongX ? qz1 : qx1, qs0 = alongX ? qx0 : qz0, qs1 = alongX ? qx1 : qz1;
            if ((Math.abs(line - qe0) < hw + 0.5 || Math.abs(line - qe1) < hw + 0.5) && m > qs0 - 0.5 && m < qs1 + 0.5) top = Math.max(top, S.top);
          }
        }
      }
      if (!isFinite(top)) top = b.top + COVER;
      pieces.push({ r: alongX ? [a, line - hw, c, line + hw] : [line - hw, a, line + hw, c], y0: encBot(b), y1: top, b });
    }
  }
  const casings: Piece[] = [];
  for (const p of pieces) {
    let rs: R4[] = [p.r];
    for (const c of cols) if (reach(c) > p.y0) rs = rs.flatMap(q => subRect(q, fp(c)));
    for (const k of casings) if (k.y1 > p.y0 + 0.01 && k.y0 < p.y1 - 0.01) rs = rs.flatMap(q => subRect(q, k.r));
    for (const r of rs) casings.push({ r, y0: p.y0, y1: p.y1, b: p.b });
  }

  // ---------------------------------------------------------------- build: hidden steel, casings, slabs
  for (const b of beams) {
    const [A, B] = ends.get(b)!;
    wideFlange(w, [b.x0, Y(b.top), b.z0], [b.x1, Y(b.top), b.z1], b.size, { mat: 'steel_primer', src: b.src, tag: 'beam:' + o.level, trimA: A.trim, trimB: B.trim, copeA: A.cope, copeB: B.cope, hidden: true });
  }
  // casings of one depth band merged into as few boxes as the plan allows (they never overlap each other)
  const bands = new Map<string, Piece[]>();
  for (const p of casings) { const k = `${p.y0.toFixed(4)}|${p.y1.toFixed(4)}`; if (!bands.has(k)) bands.set(k, []); bands.get(k)!.push(p); }
  let nCas = 0;
  for (const ps of bands.values()) {
    const srcs = [...new Set(ps.map(p => p.b.size))].join(', ');
    const colsHere = cols.filter(c => reach(c) > ps[0].y0).map(c => ({ r: fp(c), cls: 'K' }));
    const others = casings.filter(k => !ps.includes(k) && k.y1 > ps[0].y0 + 0.01 && k.y0 < ps[0].y1 - 0.01).map(k => ({ r: k.r, cls: 'O' }));
    for (const r of planCells([...ps.map(p => ({ r: p.r, cls: 'C' })), ...others, ...colsHere]).get('C') ?? []) {
      w.solid({ ...boxMinMax([r[0], Y(ps[0].y0), r[1]], [r[2], Y(ps[0].y1), r[3]]), mat: 'concrete', src: `${o.level.toUpperCase()} framing (${srcs}) encased (the user v2.0.3; 8-AB4-8.1/8.2: 2" around, 1'-0" min. wide); positions per the beams' sources`, tag: 'casing:' + o.level });
      nCas++;
    }
  }
  let panels = 0;
  for (const S of slabs) {
    // the slab rectangle less everything passing through it, merged back into as few boxes as the plan allows
    const cuts: R4[] = [];
    cuts.push(...(o.extraCuts?.(S.top - S.t, S.top, S) ?? []));
    for (const k of casings) if (k.y1 > S.top - S.t + 0.01 && k.y0 < S.top - 0.01) cuts.push(k.r);
    for (const q of openings) cuts.push(q.r);
    for (const c of cols) if (reach(c) > S.top - S.t) cuts.push(fp(c));   // columns run through every slab unbroken (last: their faces govern)
    const clip = (r: R4): R4 => [Math.max(r[0], S.r[0]), Math.max(r[1], S.r[1]), Math.min(r[2], S.r[2]), Math.min(r[3], S.r[3])];
    const layers = [{ r: S.r, cls: 'S' }, ...cuts.map(clip).filter(r => r[2] - r[0] > 1e-3 && r[3] - r[1] > 1e-3).map(r => ({ r, cls: 'X' }))];
    for (const [x0, z0, x1, z1] of planCells(layers).get('S') ?? []) { w.solid({ ...boxMinMax([x0, Y(S.top - S.t), z0], [x1, Y(S.top), z1]), mat: 'slab', src: S.src, tag: `slab:${o.level}:${S.name}` }); panels++; }
  }
  // curbs round the openings that have them: a ring on the slab (cut round columns, other openings, the slab's edge)
  for (const q of openings) {
    if (!q.curb) continue;
    const S = slabs.find(S => q.r[0] < S.r[2] && q.r[2] > S.r[0] && q.r[1] < S.r[3] && q.r[3] > S.r[1]); if (!S) continue;
    const cw = q.curb.w, ring: R4 = [q.r[0] - cw, q.r[1] - cw, q.r[2] + cw, q.r[3] + cw];
    const layers = [{ r: ring, cls: 'R' }, { r: q.r, cls: 'X' }, ...openings.filter(o => o !== q).map(o => ({ r: o.r, cls: 'X' })),
      ...cols.map(c => ({ r: fp(c), cls: 'X' }))];
    for (const r of planCells(layers).get('R') ?? []) {
      const c: R4 = [Math.max(r[0], S.r[0]), Math.max(r[1], S.r[1]), Math.min(r[2], S.r[2]), Math.min(r[3], S.r[3])];
      if (c[2] - c[0] < 0.05 || c[3] - c[1] < 0.05) continue;
      w.solid({ ...boxMinMax([c[0], Y(S.top), c[1]], [c[2], Y(S.top + q.curb.h), c[3]]), mat: 'concrete', faces: FACE.ALL & ~FACE.NY, src: `${q.src}; curb ${Math.round(cw * 12)}" x ${Math.round(q.curb.h * 12)}"`, tag: `curb:${o.level}` });
    }
  }
  return { extended, beams: beams.length, casings: nCas, panels, cutsForCols: slabs };
}
