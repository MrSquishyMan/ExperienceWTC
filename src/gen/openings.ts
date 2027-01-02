// Real openings (v2.18.0, the user: "for pipes and ducts that go through slabs, be sure the opening is present and the pipe continues. this will be important bc the layering toggles can expose those
// gaps"): what goes through a wall, a slab or a casing's sheet is noted while it is built (openLater); when all of it stands, cutOpenings takes each opening out of every solid it meets, exactly:
// the solid becomes the convex pieces round the hole, with its own material, paint, tag and source.
import type { V3 } from '../core/math';
import { FACE, solidAABB, type Solid, type World } from '../world/world';
import { solidFace, MAX_CUTS, type Plane } from '../world/cutgeom';

/** what may be opened */
export const OPENS = /^arch:(b6w|fdn:wall|fdn:slab|fdn:pad|b5:slab|b5:pad|b4:slab|b4:pad|b4w|b3:slab|b3w|b2:slab|b2c:finish|b2w|b1:slab|b1c:finish|b1w|f1:slab)(:|$)|:ahu:.*:(casing|safing)/;
/** along axis k (0 x, 1 y, 2 z) from `from` to `to` (world); round: a regular polygon of n sides, `r` to its flats; else a rectangle of half sizes hu, hv along the two other axes (in x, y, z order) */
export interface Opening { /** the frame it is given in, where it is not the world's: three axes; c, from, to are measured along them */ F?: [V3, V3, V3]; k: 0 | 1 | 2; c: V3; from: number; to: number; round?: { n: number; r: number }; rect?: [number, number];
  /** v2.18.1: what it is cut into, by tag, where that is not every wall, slab and casing */ on?: (s: Solid) => boolean }
const LIST = new WeakMap<World, Opening[]>();
export const openLater = (w: World, o: Opening) => { const L = LIST.get(w); if (L) L.push(o); else LIST.set(w, [o]); };

interface Region { lo: V3; hi: V3; planes: [V3, number][] }
const INF = 1e6, EPS = 1e-3;   // (v2.20.5: 1/80", 2e-4 before: a conduit's hole nicked the slab beside its opening and left hairs of concrete)
/** what is round an opening, as convex regions (world) */
function regions(o: Opening): Region[] {
  const [u, v] = [0, 1, 2].filter(i => i !== o.k) as [0 | 1 | 2, 0 | 1 | 2], [hu, hv] = o.round ? [o.round.r, o.round.r] : o.rect!, cu = o.c[u], cv = o.c[v], out: Region[] = [];
  const reg = (b: [0 | 1 | 2, number, number][], planes: [V3, number][] = []) => { const lo: V3 = [-INF, -INF, -INF], hi: V3 = [INF, INF, INF]; for (const [i, a, z] of b) { lo[i] = a; hi[i] = z; } out.push({ lo, hi, planes }); };
  reg([[u, -INF, cu - hu]]); reg([[u, cu + hu, INF]]); reg([[u, cu - hu, cu + hu], [v, -INF, cv - hv]]); reg([[u, cu - hu, cu + hu], [v, cv + hv, INF]]);
  reg([[u, cu - hu, cu + hu], [v, cv - hv, cv + hv], [o.k, -INF, o.from]]); reg([[u, cu - hu, cu + hu], [v, cv - hv, cv + hv], [o.k, o.to, INF]]);
  if (o.round) {   // the four corners between the polygon and its square, each a fan of triangles from the square's corner
    const { n, r } = o.round, d = 2 * Math.PI / n, R = r / Math.cos(d / 2);
    for (const su of [1, -1]) for (const sv of [1, -1]) for (let j = 0; j < n / 4 - 1; j++) {
      const P = [[1, 1], [Math.cos(d * (j + 0.5)) * R / r, Math.sin(d * (j + 0.5)) * R / r], [Math.cos(d * (j + 1.5)) * R / r, Math.sin(d * (j + 1.5)) * R / r]].map(([a, b]) => [cu + su * a * r, cv + sv * b * r]);
      const m = [0, 1].map(i => (P[0][i] + P[1][i] + P[2][i]) / 3), planes: [V3, number][] = P.map((a, i) => { const b = P[(i + 1) % 3]; let nu = b[1] - a[1], nv = a[0] - b[0]; const l = Math.hypot(nu, nv); nu /= l; nv /= l; if (nu * (m[0] - a[0]) + nv * (m[1] - a[1]) > 0) { nu = -nu; nv = -nv; } const N: V3 = [0, 0, 0]; N[u] = nu; N[v] = nv; return [N, nu * a[0] + nv * a[1]] as [V3, number]; }).filter(q => Math.max(...q[0].map(Math.abs)) < 1 - 1e-9);
      reg([[u, Math.min(...P.map(p => p[0])), Math.max(...P.map(p => p[0]))], [v, Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[1]))], [o.k, o.from, o.to]], planes);
    }
  }
  return out;
}
type Shape = { c: V3; h: V3; cuts: Plane[] };
/** the part of a shape (its axes B, its middle: in the opening's frame) that lies in a region; null: nothing of it */
function part(s: Solid, B: [V3, V3, V3], q: Shape, r: Region): Shape | null {
  const ax = B.map(b => [0, 1, 2].find(i => Math.abs(b[i]) > 1 - 1e-9)), square = ax.every(a => a !== undefined); let { c, h } = q; const cuts = [...q.cuts];
  const add = (N: V3, d: number) => { const n = B.map(b => b[0] * N[0] + b[1] * N[1] + b[2] * N[2]) as V3, l = d - (N[0] * c[0] + N[1] * c[1] + N[2] * c[2]), reach = Math.abs(n[0]) * h[0] + Math.abs(n[1]) * h[1] + Math.abs(n[2]) * h[2]; if (l >= reach - 1e-7) return true; if (l <= -reach + 1e-7) return false; cuts.push([n[0], n[1], n[2], l]); return true; };
  if (square) {
    const lo = [...c] as V3, hi = [...c] as V3; for (let a = 0; a < 3; a++) { const i = ax[a]!; lo[i] = c[i] - h[a]; hi[i] = c[i] + h[a]; }
    const l2 = lo.map((v, i) => Math.max(v, r.lo[i])) as V3, h2 = hi.map((v, i) => Math.min(v, r.hi[i])) as V3; if (l2.some((v, i) => h2[i] - v < EPS)) return null;
    const c2 = l2.map((v, i) => (v + h2[i]) / 2) as V3, dl = B.map(b => b[0] * (c2[0] - c[0]) + b[1] * (c2[1] - c[1]) + b[2] * (c2[2] - c[2])); for (let i = 0; i < cuts.length; i++) { const k = cuts[i]; cuts[i] = [k[0], k[1], k[2], k[3] - k[0] * dl[0] - k[1] * dl[1] - k[2] * dl[2]]; }
    c = c2; h = ax.map(i => (h2[i!] - l2[i!]) / 2) as V3;
  } else for (let i = 0; i < 3; i++) { const N: V3 = [0, 0, 0]; N[i] = 1; if (r.hi[i] < INF && !add(N, r.hi[i])) return null; const M: V3 = [0, 0, 0]; M[i] = -1; if (r.lo[i] > -INF && !add(M, -r.lo[i])) return null; }
  for (const [N, d] of r.planes) if (!add(N, d)) return null;
  // (cuts that no longer touch the smaller box are dropped)
  const keep = cuts.filter(k => k[3] < Math.abs(k[0]) * h[0] + Math.abs(k[1]) * h[1] + Math.abs(k[2]) * h[2] - 1e-7); if (keep.some(k => k[3] <= -(Math.abs(k[0]) * h[0] + Math.abs(k[1]) * h[1] + Math.abs(k[2]) * h[2]) + 1e-6)) return null;
  if (keep.length > MAX_CUTS) throw new Error(`an opening gives ${s.tag} more than ${MAX_CUTS} cuts`);
  if (keep.length) { let n = 0; for (let k = 0; k < 6 + keep.length && n < 4; k++) if (solidFace(h, keep, k)) n++; if (n < 4) return null; }
  return { c, h, cuts: keep };
}
/** every opening noted, cut; the count of openings and of the solids that were opened */
export function cutOpenings(w: World): { openings: number; solids: number; pieces: number } {
  const L = LIST.get(w) ?? []; LIST.delete(w); if (!L.length) return { openings: 0, solids: 0, pieces: 0 };
  const C = 4, grid = new Map<string, number[]>(), boxes = L.map(o => { const [u, v] = [0, 1, 2].filter(i => i !== o.k), lo: V3 = [0, 0, 0], hi: V3 = [0, 0, 0], [hu, hv] = o.round ? [o.round.r, o.round.r] : o.rect!; lo[o.k] = o.from; hi[o.k] = o.to; lo[u] = o.c[u] - hu; hi[u] = o.c[u] + hu; lo[v] = o.c[v] - hv; hi[v] = o.c[v] + hv; return { lo, hi }; }), R = L.map(regions);
  // (an opening's box in the world, for the grid)
  const wide = boxes.map((b, n) => { const F = L[n].F; if (!F) return b; const lo: V3 = [INF, INF, INF], hi: V3 = [-INF, -INF, -INF]; for (let q = 0; q < 8; q++) { const v = [0, 1, 2].map(i => q >> i & 1 ? b.hi[i] : b.lo[i]); for (let i = 0; i < 3; i++) { const e = F[0][i] * v[0] + F[1][i] * v[1] + F[2][i] * v[2]; lo[i] = Math.min(lo[i], e); hi[i] = Math.max(hi[i], e); } } return { lo, hi }; });
  wide.forEach((b, n) => { for (let x = Math.floor(b.lo[0] / C); x <= Math.floor(b.hi[0] / C); x++) for (let z = Math.floor(b.lo[2] / C); z <= Math.floor(b.hi[2] / C); z++) { const k = `${x},${z}`, g = grid.get(k); if (g) g.push(n); else grid.set(k, [n]); } });
  const I3: [V3, V3, V3] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], dt = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const seen = (F: [V3, V3, V3], v: V3): V3 => [dt(F[0], v), dt(F[1], v), dt(F[2], v)], back = (F: [V3, V3, V3], v: V3): V3 => [0, 1, 2].map(i => F[0][i] * v[0] + F[1][i] * v[1] + F[2][i] * v[2]) as V3;
  let opened = 0, pieces = 0; const N = w.solids.length;
  for (let q = 0; q < N; q++) {
    const s = w.solids[q]; const all = OPENS.test(s.tag); if (s.dynamic || !all && !/^mech:duct:|^arch:(b[123]|f1):casing(:|$)|^arch:b[1234]c:|^arch:b\d:grating:|^arch:b5:edge|^spandrel:|^arch:stair:(J4|3):coat|^fdn:(elevpit|filter)/.test(s.tag) /* (these only where an opening names them itself) */) continue; const b = solidAABB(s); if (b.max[1] < -70 || b.min[1] > 9 /* (v2.23.3: up to Floor 1's; v2.21.3: up to B2's slab; v2.22.1: up to B1's) */) continue; const hit = new Set<number>();
    const meets = (n: number, lo: V3, hi: V3, W = wide) => [0, 1, 2].every(i => Math.min(hi[i], W[n].hi[i]) - Math.max(lo[i], W[n].lo[i]) > Math.min(EPS, (hi[i] - lo[i]) / 2));
    for (let x = Math.floor(b.min[0] / C); x <= Math.floor(b.max[0] / C); x++) for (let z = Math.floor(b.min[2] / C); z <= Math.floor(b.max[2] / C); z++) for (const n of grid.get(`${x},${z}`) ?? []) if ((L[n].on ? L[n].on!(s) : all) && meets(n, b.min, b.max)) hit.add(n);
    if (!hit.size) continue;
    let P: Shape[] = [{ c: s.c, h: s.h, cuts: s.cuts }], cut = false;
    const thin = (p: Shape) => Math.min(...p.h) < EPS;   // (v2.23.3: a hair thinner than what is told apart goes with what is round it)
    for (const n of hit) { const F = L[n].F ?? I3, B = s.basis.map(b => seen(F, b)) as [V3, V3, V3]; P = P.flatMap(p => { const c = seen(F, p.c), e = solidAABB({ c, h: p.h, basis: B }), q0 = { ...p, c }; if (thin(p) && [0, 1, 2].every(i => (e.min[i] + e.max[i]) / 2 > boxes[n].lo[i] && (e.min[i] + e.max[i]) / 2 < boxes[n].hi[i])) { cut = true; return []; } if (!meets(n, e.min, e.max, boxes) || !part(s, B, q0, { lo: boxes[n].lo, hi: boxes[n].hi, planes: [] })) return [p]; cut = true; return R[n].map(r => part(s, B, q0, r)).filter((v): v is Shape => !!v).map(v => ({ ...v, c: back(F, v.c) })); }); }
    if (!cut) continue; opened++; const f6 = s.faces & FACE.ALL;
    if (!P.length) { s.faces = 0; s.occluder = false; s.collide = false; s.h = [1e-3, 1e-3, 1e-3]; s.cuts = []; continue; }   // (it stood in the opening altogether)
    const smooth = s.smooth; P.forEach((p, i) => { pieces++; if (!i) { s.prof = undefined; s.c = p.c; s.h = p.h; s.cuts = p.cuts; s.faces = f6 | (((1 << p.cuts.length) - 1) << 6); } else w.solid({ c: p.c, h: p.h, axes: s.basis, cuts: p.cuts, mat: s.mat, faces: f6, occluder: s.occluder, glass: s.glass, collide: s.collide, seams: s.seams, src: s.src, tag: s.tag, texel: s.texel, paint: s.paint }).smooth = smooth; });
  }
  return { openings: L.length, solids: opened, pieces };
}
