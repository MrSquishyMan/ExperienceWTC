// Faces nobody will ever see are not built (RULES 6, 75).  The generators build each member plate by plate, whole; this pass then
// finds the faces that are covered and turns them off:
//   - a face lying against another solid all over (a side plate's edge between two face plates, a plate's end on the ground, two
//     halves of a fillet, a plate's top under a cap), and
//   - a face looking into a sealed cavity (the inside of a box column closed by the ground below and a cap above), given by the
//     generator that knows the cavity is closed.
// A face is tested at points on a grid over it (at most `step` apart, its edges and corners included), each a hair outside it: the face
// is hidden only when every point lies inside another solid or a sealed cavity.  A face with any point in the open stays built.
// v2.14.2 (the user: "when concrete is on, the encased steel doesn't need to be rendered.  But when only framing is on, then it should be"): a
// second answer beside it, `Solid.inner`: the faces covered only while the structure's concrete is shown; the drawing leaves them out then.
import type { V3 } from '../core/math';
import { solidFace } from './cutgeom';
import { solidAABB, type Solid, type World } from './world';
import { layerOf } from './layers';
import { ownOf } from './systems';

export interface Cavity { min: V3; max: V3; why: string }

const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** p strictly inside solid s (its box and its cuts), by more than tol */
export function insideSolid(s: Solid, p: V3, tol = 1e-5): boolean {
  const d: V3 = [p[0] - s.c[0], p[1] - s.c[1], p[2] - s.c[2]];
  const l: V3 = [dot(d, s.basis[0]), dot(d, s.basis[1]), dot(d, s.basis[2])];
  if (Math.abs(l[0]) >= s.h[0] - tol || Math.abs(l[1]) >= s.h[1] - tol || Math.abs(l[2]) >= s.h[2] - tol) return false;
  for (const c of s.cuts) if (c[0] * l[0] + c[1] * l[1] + c[2] * l[2] >= c[3] - tol) return false;
  return true;
}

type R = [number, number, number, number];   // u0, v0, u1, v1
/** rect a minus rect b: up to 4 rects */
function sub(a: R, b: R): R[] {
  if (b[0] >= a[2] || b[2] <= a[0] || b[1] >= a[3] || b[3] <= a[1]) return [a];
  const out: R[] = [];
  if (b[1] > a[1]) out.push([a[0], a[1], a[2], b[1]]);
  if (b[3] < a[3]) out.push([a[0], b[3], a[2], a[3]]);
  const v0 = Math.max(a[1], b[1]), v1 = Math.min(a[3], b[3]);
  if (b[0] > a[0]) out.push([a[0], v0, b[0], v1]);
  if (b[2] < a[2]) out.push([b[2], v0, a[2], v1]);
  return out.filter(r => r[2] - r[0] > 1e-6 && r[3] - r[1] > 1e-6);
}
/** a solid whose box is aligned with the world axes and not cut: its world min / max */
function aaBox(s: Solid): { min: V3; max: V3 } | null {
  if (s.cuts.length) return null;
  for (const b of s.basis) { const m = Math.max(Math.abs(b[0]), Math.abs(b[1]), Math.abs(b[2])); if (m < 1 - 1e-9) return null; }
  return solidAABB(s);
}

/** (v2.18.5: a rolled shape's root fillets, strips of an inch: what other framing covers of them is not kept for when that framing is hidden: they lie in one plane with its bolts and angles; and the shims, whose faces lie in their splice plates') */
const ROOT = /^(str|col|towerB|strut|brace)\b.*:(fillet|shim)$/;
export function cullHidden(w: World, select: (s: Solid) => boolean, cavities: Cavity[] = [], o: { step?: number; eps?: number; part?: [number, number] } = {}): { tested: number; hidden: number; inner: number; base: number } {
  const step = o.step ?? 1 / 12, eps = o.eps ?? 2e-4;
  // everything that can cover a face: static, opaque solids; indexed on a 2-ft plan grid
  const occ = w.solids.filter(s => !s.dynamic && s.occluder && !s.glass);
  const G = 2, grid = new Map<number, number[]>();
  const K = (x: number, z: number) => (x + 50000) * 100000 + (z + 50000);   // a numeric cell key (string keys were a third of the cull)
  const bbs = new Map<number, { min: V3; max: V3 }>(), aa = new Map<number, { min: V3; max: V3 } | null>();
  // the region the selected solids occupy: only it is indexed (the terrain's big cells would fill the whole site otherwise)
  const R0: V3 = [Infinity, Infinity, Infinity], R1: V3 = [-Infinity, -Infinity, -Infinity];
  for (const s of w.solids) if (select(s)) { const b = solidAABB(s); for (let m = 0; m < 3; m++) { R0[m] = Math.min(R0[m], b.min[m] - 1); R1[m] = Math.max(R1[m], b.max[m] + 1); } }
  occ.forEach((s, i) => {
    const b = solidAABB(s); bbs.set(s.id, b); aa.set(s.id, aaBox(s));
    if (b.max[0] < R0[0] || b.min[0] > R1[0] || b.max[2] < R0[2] || b.min[2] > R1[2] || b.max[1] < R0[1] || b.min[1] > R1[1]) return;
    for (let x = Math.floor(Math.max(b.min[0], R0[0]) / G); x <= Math.floor(Math.min(b.max[0], R1[0]) / G); x++) for (let z = Math.floor(Math.max(b.min[2], R0[2]) / G); z <= Math.floor(Math.min(b.max[2], R1[2]) / G); z++) {
      const key = K(x, z); let L = grid.get(key); if (!L) grid.set(key, (L = [])); L.push(i);
    }
  });
  const near = (mn: V3, mx: V3, self: number): Solid[] => {
    const seen = new Set<number>(), out: Solid[] = [];
    for (let x = Math.floor(mn[0] / G); x <= Math.floor(mx[0] / G); x++) for (let z = Math.floor(mn[2] / G); z <= Math.floor(mx[2] / G); z++)
      for (const i of grid.get(K(x, z)) ?? []) {
        if (seen.has(i)) continue; seen.add(i);
        const s = occ[i]; if (s.id === self) continue;
        const b = bbs.get(s.id)!;
        if (b.max[0] < mn[0] || b.min[0] > mx[0] || b.max[1] < mn[1] || b.min[1] > mx[1] || b.max[2] < mn[2] || b.min[2] > mx[2]) continue;
        out.push(s);
      }
    return out;
  };
  // v2.0.28: the cavities on the same plan grid (a scan of every cavity for every test point was 95% of the site's build time)
  const cgrid = new Map<number, number[]>();
  cavities.forEach((c, i) => {
    for (let x = Math.floor(c.min[0] / G); x <= Math.floor(c.max[0] / G); x++) for (let z = Math.floor(c.min[2] / G); z <= Math.floor(c.max[2] / G); z++) {
      const key = K(x, z); let L = cgrid.get(key); if (!L) cgrid.set(key, (L = [])); L.push(i);
    }
  });
  const inC = (c: Cavity, p: V3) => p[0] > c.min[0] && p[0] < c.max[0] && p[1] > c.min[1] && p[1] < c.max[1] && p[2] > c.min[2] && p[2] < c.max[2];
  const inCav = (p: V3) => { for (const i of cgrid.get(K(Math.floor(p[0] / G), Math.floor(p[2] / G))) ?? []) if (inC(cavities[i], p)) return true; return false; };
  /** the cavities whose box meets [mn, mx] */
  const cavNear = (mn: V3, mx: V3): Cavity[] => {
    const seen = new Set<number>(), out: Cavity[] = [];
    for (let x = Math.floor(mn[0] / G); x <= Math.floor(mx[0] / G); x++) for (let z = Math.floor(mn[2] / G); z <= Math.floor(mx[2] / G); z++)
      for (const i of cgrid.get(K(x, z)) ?? []) {
        if (seen.has(i)) continue; seen.add(i); const c = cavities[i];
        if (c.max[0] < mn[0] || c.min[0] > mx[0] || c.max[1] < mn[1] || c.min[1] > mx[1] || c.max[2] < mn[2] || c.min[2] > mx[2]) continue;
        out.push(c);
      }
    return out;
  };
  /** how close the points of the second look lie, where the first (`step`) found a slanted or cut face covered: an open strip narrower than `step` lies
   *  between its points (v2.14.2: 38 gussets of the catwalk lost a whole face 15% open) */
  const FINE = 1 / 96;
  const toWorld = (s: Solid, l: V3): V3 => [s.c[0] + s.basis[0][0] * l[0] + s.basis[1][0] * l[1] + s.basis[2][0] * l[2],
    s.c[1] + s.basis[0][1] * l[0] + s.basis[1][1] * l[1] + s.basis[2][1] * l[2], s.c[2] + s.basis[0][2] * l[0] + s.basis[1][2] * l[1] + s.basis[2][2] * l[2]];
  let tested = 0, hidden = 0, inner = 0, base = 0;
  // (v2.11.3: `part` [i, n]: only every n-th solid's faces, for tools/baked_cull.mjs, which works the site out in n processes: a face's answer
  // comes from the solids round it alone, never from another face's)
  for (let si = o.part?.[0] ?? 0, dn = o.part?.[1] ?? 1; si < w.solids.length; si += dn) {
    const s = w.solids[si];
    if (!select(s) || s.dynamic) continue;
    const sAA = aaBox(s);
    for (let k = 0; k < 6 + s.cuts.length; k++) {
      if (!((s.faces >> k) & 1)) continue;
      const f = solidFace(s.h, s.cuts, k); if (!f) continue;
      tested++;
      const wpoly = f.poly.map(p => toWorld(s, p)), nW = toWorld(s, f.n).map((v, i) => v - s.c[i]) as V3;
      const mn = [0, 1, 2].map(m => Math.min(...wpoly.map(p => p[m])) - 2 * eps) as V3, mx = [0, 1, 2].map(m => Math.max(...wpoly.map(p => p[m])) + 2 * eps) as V3;
      // v2.1.16: a face is hidden only by what stays when layers are switched off: structural solids or its own layer's (a footing's top
      // under an architectural encasement stays built, so hiding the architecture shows it whole, without a level reload)
      // (v2.18.0: every layer can be hidden: what its own layer covers is gone for good, what the framing or the ground covers is `base`, what the concrete is `inner`)
      // (v2.18.5: and every system under a layer: only what its own system covers is gone for good)
      const own = ownOf(s.tag), all = near(mn, mx, s.id).filter(c => { const l = layerOf(c.tag); return l === 'structural' || l === 'site' || l === 'concrete' || ownOf(c.tag) === own; });
      const cand0 = all.filter(c => { const l = layerOf(c.tag); return l === 'structural' || l === 'site' || ownOf(c.tag) === own; }), cand1 = cand0.filter(c => ownOf(c.tag) === own);
      const covered = (cand: Solid[]): boolean => {
      let hid: boolean;
      if (sAA && k < 6) {
        // exact: the face is a world rectangle; subtract every axis-aligned solid's (and cavity's) cross-section just outside it
        const ax = [0, 1, 2].find(m => Math.abs(nW[m]) > 0.5)!, ua = ax === 0 ? 1 : 0, va = ax === 2 ? 1 : 2;
        const pv = wpoly[0][ax] + Math.sign(nW[ax]) * eps;
        let rest: R[] = [[mn[ua] + 2 * eps, mn[va] + 2 * eps, mx[ua] - 2 * eps, mx[va] - 2 * eps]];
        const others: Solid[] = [];
        const cut = (b: { min: V3; max: V3 }) => { if (pv > b.min[ax] && pv < b.max[ax]) { const r: R = [b.min[ua], b.min[va], b.max[ua], b.max[va]]; rest = rest.flatMap(q => sub(q, r)); } };
        for (const c of cavNear(mn, mx)) { cut(c); if (!rest.length) break; }
        for (const t of cand) { if (!rest.length) break; const b = aa.get(t.id); if (b) cut(b); else others.push(t); }
        hid = rest.length === 0;
        if (!hid && others.length) {   // what is left: point by point against the leaning and cut solids
          hid = true;
          for (const st of [step, FINE]) for (const r of rest) {
            if (!hid) break;
            const nu = Math.min(st === step ? Infinity : 256, Math.max(1, Math.ceil((r[2] - r[0]) / st))), nv = Math.min(st === step ? Infinity : 256, Math.max(1, Math.ceil((r[3] - r[1]) / st)));
            for (let i = 0; i <= nu && hid; i++) for (let j = 0; j <= nv && hid; j++) {
              const p: V3 = [0, 0, 0]; p[ax] = pv; p[ua] = r[0] + 1e-4 + ((r[2] - r[0] - 2e-4) * i) / nu; p[va] = r[1] + 1e-4 + ((r[3] - r[1] - 2e-4) * j) / nv;
              if (!others.some(t => insideSolid(t, p))) hid = false;
            }
            if (!hid) break;
          }
        }
      } else {
        // a slanted or cut face: point by point
        // (at most 64 points along a side: a slanted or cut face here is a fillet strip or a wing, prismatic along its length)
        const inPoly = (q: V3) => {
          for (let i = 0; i < f.poly.length; i++) {
            const a = f.poly[i], b = f.poly[(i + 1) % f.poly.length], e: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
            const out: V3 = [e[1] * f.n[2] - e[2] * f.n[1], e[2] * f.n[0] - e[0] * f.n[2], e[0] * f.n[1] - e[1] * f.n[0]];
            if (dot(out, [q[0] - a[0], q[1] - a[1], q[2] - a[2]]) > 1e-9) return false;
          }
          return true;
        };
        const off = dot(f.poly[0], f.n), ins = 2e-3;
        const open = (pts: V3[]) => { for (const q of pts) { const wp = toWorld(s, [q[0] + f.n[0] * eps, q[1] + f.n[1] * eps, q[2] + f.n[2] * eps]); if (!inCav(wp) && !cand.some(t => insideSolid(t, wp))) return true; } return false; };
        const gridPts = (st: number, most: number): V3[] => {
        const nu = Math.min(most, Math.max(1, Math.ceil((f.u1 - f.u0) / st))), nv = Math.min(most, Math.max(1, Math.ceil((f.v1 - f.v0) / st))), pts: V3[] = [];
        for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
          const a = f.u0 + ins + ((f.u1 - f.u0 - 2 * ins) * i) / nu, b = f.v0 + ins + ((f.v1 - f.v0 - 2 * ins) * j) / nv;
          const q: V3 = [f.n[0] * off + f.u[0] * a + f.v[0] * b, f.n[1] * off + f.u[1] * a + f.v[1] * b, f.n[2] * off + f.u[2] * a + f.v[2] * b];
          if (inPoly(q)) pts.push(q);
        }
        return pts; };
        const pts = gridPts(step, 64);
        const cen: V3 = [0, 1, 2].map(m => f.poly.reduce((acc, p) => acc + p[m], 0) / f.poly.length) as V3;
        // the corners, set in by `ins` from both edges that meet there (the polygon shrunk; a thin face's corners stay off its edges)
        const inward = (i: number): V3 => { const a = f.poly[i], b = f.poly[(i + 1) % f.poly.length], e: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
          const o: V3 = [f.n[1] * e[2] - f.n[2] * e[1], f.n[2] * e[0] - f.n[0] * e[2], f.n[0] * e[1] - f.n[1] * e[0]], l = Math.hypot(...o) || 1; return [o[0] / l, o[1] / l, o[2] / l]; };
        for (let i = 0; i < f.poly.length; i++) {
          const n1 = inward((i + f.poly.length - 1) % f.poly.length), n2 = inward(i), c = 1 + dot(n1, n2), p = f.poly[i];
          if (c < 0.2) continue;   // a needle-sharp corner: its grid points stand for it
          const m = ins / c, q: V3 = [p[0] + (n1[0] + n2[0]) * m, p[1] + (n1[1] + n2[1]) * m, p[2] + (n1[2] + n2[2]) * m];
          if (inPoly(q)) pts.push(q);
        }
        pts.push(cen);
        hid = !open(pts) && !open(gridPts(FINE, 128));
      }
      return hid; };
      if (covered(cand0)) { if (cand1.length === cand0.length || covered(cand1) || ROOT.test(s.tag)) { s.faces &= ~(1 << k); hidden++; } else { s.base |= 1 << k; base++; } }
      else if (layerOf(s.tag) !== 'concrete' && all.length > cand0.length && covered(all)) { s.inner |= 1 << k; inner++; }
    }
  }
  return { tested, hidden, inner, base };
}
