// TOWER A — THE FOUNDATIONS (v2.1.1; v2.1.2: the grillages' bolts and spacers, their spacing corrected, the elevator and condensate
// pits, the trenches, the pipe posts' piers, the rock anchors, backfill under 6" of filter stone; the architectural concrete in
// buildFoundationsArch), structural: the footings (each filling its pit in the rock), the continuous strip footing under
// the exterior walls, the grillages, the base plates and their grout, the anchor bolts; the rock cut to the excavation grades and the
// filter stone over it.  Data: data/tower_a/foundations.json, written by tools/plans/foundations.py (every schedule transcribed
// there, with its sheet); readings: docs/readings/foundations.md.
//   The user (v2.1): R-72's footings are the pits dug out, filled with concrete; the elevation in ( ) is the pit's bottom, SA-1's the
//   footing's top: the footing's depth is the difference.  Joined footings (R-72) are one pit: each column's SA-1 footing rises to its
//   own top, the rest of the pit stops at the lower one (the user: ok).  Concrete that encases steel (the base plate and grillage
//   encasements, the grade beam over the strip, the column casings) and the B6 slab are architectural (arch:, buildFoundationsArch).
//   The filter stone stays with the ground (the user).
// Grillages (SA-151, SA-152): the lower tier's beams run north-south (z), spread over L1 in x out to out; the upper tier's run
// east-west (x) over L4 in z; the base plate on top; the plate's top at El 241'-0" (SA-1, typical grillage detail).  American
// Standard I beams have their flanges' inside faces sloped 16 2/3 %: built exactly (each flange half one cut plate), fillets in 8
// strips like the columns' (k - the flange's thickness at the web).
import { FE50 } from './fe50';
import { buildGuard } from './guard_rail';
import { buildLadder } from './ladder';
import { yOf } from '../core/units';
import { FACE, solidAABB, tagged, type World } from '../world/world';
import { polyPlate, clip2, type P2 } from '../gen/plate';
import type { Terrain } from '../world/terrain';
import type { V3 } from '../core/math';
import dataA from '../../data/tower_a/foundations.json';
import dataBJson from '../../data/tower_b/foundations.json';
import { framedTerrain, framedWorld, quarterTurn, type Frame } from '../world/frame';
import colsB from '../../data/tower_b/columns.json';
import pathJson from '../../data/tower_b/path_floor.json';

/** a tower's foundation data: Tower A's (data/tower_a/foundations.json) or Tower B's in Tower A's frame (tools/plans/foundations_b.py);
 *  Tower A's alone has its pits, trenches, posts' piers and rock anchors so far, Tower B's alone the pilaster wall and its east side */
type FD = typeof dataA & {
  tower?: string; notes?: string[];
  retwall?: { east: number[][]; t: number; top: number; foot_w: number; foot_t: number; foot_top: number; src: string };
  eastside?: { poly: number[][]; grade: number; src: string };
  /** Tower B's east wall footings (R-74's hatched rock trenches; 8-AB4-6.2 D-D) */
  ewf?: { x0: number; z0: number; x1: number; z1: number; bottom: number; top: number; src: string }[];
  /** Tower B's grade beam on the PATH side (8-AB4-2.4 F-F) and its transition (8-AB4-2.6 K) */
  gradebeam?: { east_top: number; up_half: number; up_top: number; slope_len: number; z_end: { N: number; S: number }; z_endI?: { N: number; S: number }; corners?: Record<string, string>; src_east: string; src_slope: string };
};
/** an elevator pit: Tower A's sunk pit (8-AB4-4.1) or Tower B's FE 50 pit on a slab at the floor (kind 'B', 8-AB4-4.2) */
interface EP {
  kind?: string; inner: number[]; wall: number; walls?: Record<string, number>; notch: number[]; box?: number[];
  casings?: Record<string, number[]>; floor_top: number; floor_t?: number; floor_bottom?: number; top: number;
  pockets?: { r: number[]; top: number }[]; sump?: { x: number; z: number; r: number; bottom: number }; src: string;
  /** Tower A: the foundation wall round the pit (8-AB4-4.1 "Fdn. walls & W.P. by others") */
  fdnwall?: { r: number[]; t: number; bottom: number; floor: number; zones: number[][]; zone_top: number; src: string };
  chamfer?: number; access?: { zc: number; w: number; h: number };
}
const EPOF = () => data.elevpit as EP | undefined;
type PPost = { x: number; z: number; bottom?: number; top?: number; pier?: number; plate_t?: number; bolt_off?: number; bolt_up?: number; src?: string };
const dataB = dataBJson as unknown as FD;
/** the tower being built (the builders below are called for one tower at a time) */
let data: FD = dataA as FD;

const IN = 1 / 12;
/** v2.1.13 (the user): two concretes: rough (footings, encasements, raw concrete) and smooth (slabs and walls) */
const WALLC = 'concrete';
const STEEL = 'steel_primer', CONC = 'concrete_rough', STONE = 'filter_stone', FILL = 'fill', SLAB = 'slab_trowel';

interface Shape { d: number; bf: number; tf: number; tw: number; k: number; kind: string; src: string }
const SH = data.shapes as Record<string, Shape>;
export const FDN = { ref: data.ref, half: data.half, excavation: data.excavation, stoneTop: 242 - 0.5, slabTop: 242 };
/** SCA-1: the perimeter grade beam's band, 4'-3" each side of the exterior column reference line */
const GB = 4.25;
const PIPE_R = 1.66 / 2 / 12;   // 1 1/4" standard pipe: 1.660" outside diameter
/** the 6" filter stone under the slab (ASSUMED 6": 8-JK5-9 draws it about the slab's thickness, over fill; 8-AB4-2.1 does not
 *  dimension it); below it compacted backfill to the rock or the concrete (the user, v2.1.2: feet of stone seemed too much) */
const STONE_T = 0.5;

type Opts = { mat: string; src: string; tag: string; faces?: number; texel?: number; hide?: boolean };
/** an axis-aligned box from world min / max (x, El, z) */
function box(w: World, x0: number, e0: number, z0: number, x1: number, e1: number, z1: number, o: Opts): void {
  if (x1 - x0 < 1e-6 || e1 - e0 < 1e-6 || z1 - z0 < 1e-6) return;
  w.solid({ c: [(x0 + x1) / 2, yOf((e0 + e1) / 2), (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat: o.mat, src: o.src, tag: o.tag,
    faces: o.hide ? 0 : o.faces ?? FACE.ALL, texel: o.texel, ...(o.hide ? { occluder: false, collide: false } : {}) });
}
/** a vertical prism: a convex plan polygon (x, z) from El e0 to e1 */
function prism(w: World, poly: P2[], e0: number, e1: number, o: Opts): void {
  polyPlate(w, [0, yOf((e0 + e1) / 2), 0], [1, 0, 0], [0, 0, 1], poly, e1 - e0, { mat: o.mat, src: o.src, tag: o.tag, faces: o.faces, texel: o.texel });
}
/** a round bar standing upright (a bolt): a regular n-gon in plan built as n/2 - 1 strips (each a plate with two cut sides) */
function roundBar(w: World, cx: number, cz: number, e0: number, e1: number, r: number, n: number, o: Opts): void {
  const xs: number[] = [];
  for (let k = 0; k < n / 2 + 1; k++) xs.push(-Math.cos((Math.PI * k) / (n / 2)) * r);   // vertices at angle pi - 2 pi k / n
  const zr = (x: number) => Math.sqrt(Math.max(0, r * r - x * x));
  // the polygon's top / bottom chains through its vertices: half-angles at pi (2k)/n -> x = -r cos, z = r sin (the n-gon is inscribed)
  for (let k = 0; k + 1 < xs.length; k++) {
    const a = xs[k], b = xs[k + 1], za = zr(a), zb = zr(b);
    const q: P2[] = [[cx + a, cz - za], [cx + b, cz - zb], [cx + b, cz + zb], [cx + a, cz + za]];
    prism(w, q.filter((p, i) => i === 0 || Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) > 1e-9), e0, e1, o);
  }
}
/** a hexagon nut / head: across flats `af`; two flats parallel to z (vertices at -30, 30, 90 ... degrees) */
function hexNut(w: World, cx: number, cz: number, e0: number, e1: number, af: number, o: Opts): void {
  const R = af / Math.sqrt(3);
  const q: P2[] = [];
  for (let k = 0; k < 6; k++) { const t = -Math.PI / 6 + (Math.PI / 3) * k; q.push([cx + R * Math.cos(t), cz + R * Math.sin(t)]); }
  prism(w, q, e0, e1, o);
}

/** an n-gon (inscribed, radius r) in a plane, as convex strips (u, v) about 0, counter-clockwise */
function ngonStrips(r: number, n: number): P2[][] {
  const out: P2[][] = [];
  const us: number[] = []; for (let k = 0; k < n / 2 + 1; k++) us.push(-Math.cos((Math.PI * k) / (n / 2)) * r);
  const vr = (u: number) => Math.sqrt(Math.max(0, r * r - u * u));
  for (let k = 0; k + 1 < us.length; k++) {
    const a = us[k], b = us[k + 1], va = vr(a), vb = vr(b);
    const q: P2[] = [[a, -va], [b, -vb], [b, vb], [a, va]];
    out.push(q.filter((p, i) => Math.hypot(p[0] - q[(i + 1) % 4][0], p[1] - q[(i + 1) % 4][1]) > 1e-9));
  }
  return out;
}
/** a hexagon (across flats af) about 0, two flats horizontal (v = +- af / 2) */
function hexagon(af: number): P2[] {
  const R = af / Math.sqrt(3), q: P2[] = [];
  for (let k = 0; k < 6; k++) { const t = (Math.PI / 3) * k; q.push([R * Math.cos(t), R * Math.sin(t)]); }
  return q;
}
/** a horizontal prism along x or z: a profile (u across, v up) centred at (x, El, z) on the axis, from a0 to a1 along it */
function along(w: World, axis: 'x' | 'z', x: number, e: number, z: number, a0: number, a1: number, polys: P2[][], o: Opts): void {
  if (a1 - a0 < 1e-6) return;
  const X: V3 = axis === 'x' ? [0, 0, 1] : [1, 0, 0], m = (a0 + a1) / 2;
  const O: V3 = axis === 'x' ? [m, yOf(e), z] : [x, yOf(e), m];
  for (const p of polys) polyPlate(w, O, X, [0, 1, 0], p, a1 - a0, { mat: o.mat, src: o.src, tag: o.tag, texel: o.texel });
}
/** rectangles over a grid (xs, zs sorted): cells with the same value merged greedily (rows first); null = empty */
function gridRects(xs: number[], zs: number[], val: (x: number, z: number) => number | null): { x0: number; z0: number; x1: number; z1: number; v: number }[] {
  const nx = xs.length - 1, nz = zs.length - 1, V: (number | null)[] = [], used = new Uint8Array(nx * nz), out = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) V.push(xs[i + 1] - xs[i] > 1e-6 && zs[j + 1] - zs[j] > 1e-6 ? val((xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2) : null);
  const same = (i: number, j: number, v: number) => !used[j * nx + i] && V[j * nx + i] !== null && Math.abs((V[j * nx + i] as number) - v) < 1e-6;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const v = V[j * nx + i]; if (v === null || used[j * nx + i]) continue;
    let a = 1; while (i + a < nx && same(i + a, j, v)) a++;
    let b = 1; grow: while (j + b < nz) { for (let k = 0; k < a; k++) if (!same(i + k, j + b, v)) break grow; b++; }
    for (let q = 0; q < b; q++) for (let k = 0; k < a; k++) used[(j + q) * nx + i + k] = 1;
    out.push({ x0: xs[i], z0: zs[j], x1: xs[i + a], z1: zs[j + b], v });
  }
  return out;
}
type R4 = [number, number, number, number];   // x0, z0, x1, z1
/** a pit's plan: its bounding rectangle, or (Tower B's stepped post-and-column pits, R-74) its parts */
const pitRects = (p: { x0: number; z0: number; x1: number; z1: number; parts: { x0: number; z0: number; x1: number; z1: number }[]; union?: boolean }): R4[] =>
  p.union ? p.parts.map(q => [q.x0, q.z0, q.x1, q.z1] as R4) : [[p.x0, p.z0, p.x1, p.z1]];
/** plan coordinates to 1/1000 ft (the data's rounding): edges meant to meet are then equal */
const q3 = (r: R4): R4 => r.map(v => Math.round(v * 1000) / 1000) as R4;
const inR = (r: R4, x: number, z: number) => x > r[0] && x < r[2] && z > r[1] && z < r[3];
/** the grid lines a rectangle's holes make along one axis, within it; lines closer than 1e-3 ft (the data's rounding) are one */
const cuts = (base: R4, rs: R4[], ax: 0 | 1) => {
  const v = rs.flatMap(r => [r[ax], r[ax + 2]]).filter(u => u > base[ax] + 1e-3 && u < base[ax + 2] - 1e-3).sort((a, b) => a - b);
  const out = [base[ax]]; for (const u of v) if (u - out[out.length - 1] > 1e-3) out.push(u);
  if (base[ax + 2] - out[out.length - 1] < 1e-3) out.pop();
  return [...out, base[ax + 2]];
};
/** a rectangle minus rectangles, as merged rectangles */
function rectMinus(base: R4, holes: R4[]): R4[] {
  return gridRects(cuts(base, holes, 0), cuts(base, holes, 1), (x, z) => (holes.some(h => inR(h, x, z)) ? null : 0)).map(r => [r.x0, r.z0, r.x1, r.z1] as R4);
}

/** a round hole (an n-gon, radius r) in plan: its bounding square and the square's parts outside the hole, as convex pieces (the
 *  strips between the n-gon's vertices, above and below it) */
function sumpRing(cx: number, cz: number, r: number, n: number): { bb: R4; pieces: P2[][] } {
  const us: number[] = []; for (let k = 0; k < n / 2 + 1; k++) us.push(-Math.cos((Math.PI * k) / (n / 2)) * r);
  const v = (u: number) => Math.sqrt(Math.max(0, r * r - u * u)), pieces: P2[][] = [];
  for (let k = 0; k + 1 < us.length; k++) {
    const a = us[k], b = us[k + 1];
    pieces.push([[cx + a, cz - r], [cx + b, cz - r], [cx + b, cz - v(b)], [cx + a, cz - v(a)]]);
    pieces.push([[cx + a, cz + v(a)], [cx + b, cz + v(b)], [cx + b, cz + r], [cx + a, cz + r]]);
  }
  return { bb: [cx - r, cz - r, cx + r, cz + r], pieces };
}

/** Tower B's pilaster wall: for each straight run, the half-plane west of the line `off` ft west of its east face, as clip2's
 *  (n, c) keeping n . p <= c (n the run's eastward normal); none for Tower A */
function wallLines(off: number): [P2, number][] {
  const E = data.retwall?.east as [number, number][] | undefined; if (!E) return [];
  const out: [P2, number][] = [];
  for (let i = 0; i + 1 < E.length; i++) {
    const [xa, za] = E[i], [xb, zb] = E[i + 1], L = Math.hypot(xb - xa, zb - za);
    const n: P2 = [-(zb - za) / L, (xb - xa) / L];   // +z side (east) for a run along +x
    out.push([n, n[0] * xa + n[1] * za - off]);
  }
  return out;
}
/** a plan point east of Tower B's pilaster wall (its east face); false for Tower A */
function eastOfWall(x: number, z: number): boolean {
  const E = data.retwall?.east as [number, number][] | undefined; if (!E) return false;
  for (let i = 0; i + 1 < E.length; i++) if (x >= E[i][0] - 1e-9 && x <= E[i + 1][0] + 1e-9) {
    const t = (x - E[i][0]) / (E[i + 1][0] - E[i][0]); return z > E[i][1] + t * (E[i + 1][1] - E[i][1]);
  }
  return false;
}

// ------------------------------------------------------------------ a rolled beam, lying along x or z, bottom at El yb
function beam(w: World, along: 'x' | 'z', cx: number, cz: number, eb: number, len: number, sh: Shape, tag: string, src: string): void {
  const d = sh.d * IN, bf = sh.bf * IN, tw = sh.tw * IN, tf = sh.tf * IN, I = sh.kind === 'I';
  const amid = (tw / 2 + bf / 2) / 2;
  const t = (a: number) => (I ? tf + (amid - a) / 6 : tf);   // the flange's thickness at a (from the web's centre); 1:6 on an I
  const t0 = t(tw / 2), r = Math.max(0, sh.k * IN - t0);
  // profile plane: X lateral, V up; extruded along the beam (thickness = len)
  const X: V3 = along === 'x' ? [0, 0, 1] : [1, 0, 0], V: V3 = [0, 1, 0];
  const O: V3 = [cx, yOf(eb), cz];
  const put = (poly: P2[], part: string, texel?: number) => {
    const p = poly.filter((q, i) => Math.hypot(q[0] - poly[(i + 1) % poly.length][0], q[1] - poly[(i + 1) % poly.length][1]) > 1e-9);
    if (p.length >= 3) polyPlate(w, O, X, V, p, len, { mat: STEEL, src: `${src}; ${part} (${sh.src})`, tag: `${tag}:${part}`, texel });
  };
  put([[-tw / 2, 0], [tw / 2, 0], [tw / 2, d], [-tw / 2, d]], 'web');
  for (const s of [-1, 1]) {
    const lo = s < 0 ? [[-bf / 2, 0], [-tw / 2, 0], [-tw / 2, t0], [-bf / 2, t(bf / 2)]] : [[tw / 2, 0], [bf / 2, 0], [bf / 2, t(bf / 2)], [tw / 2, t0]];
    put(lo as P2[], 'flange');
    put((lo as P2[]).map(([a, b]) => [a, d - b] as P2).reverse(), 'flange');
    if (r <= 0) continue;
    const ca = tw / 2 + r, cb = t(ca) + r, N = 8;
    const arc = (a: number) => cb - Math.sqrt(Math.max(0, r * r - (a - ca) ** 2));
    for (let i = 0; i < N; i++) {
      const a0 = tw / 2 + (r * i) / N, a1 = tw / 2 + (r * (i + 1)) / N;
      if (arc(a0) <= t(a0) + 1e-9 && arc(a1) <= t(a1) + 1e-9) continue;
      const q: P2[] = [[a0, t(a0)], [a1, t(a1)], [a1, Math.max(t(a1), arc(a1))], [a0, Math.max(t(a0), arc(a0))]];
      const mirror = (pp: P2[]) => pp.map(([a, b]) => [s * a, b] as P2);
      put(s < 0 ? mirror(q).reverse() : q, 'fillet', 1 / 4);
      put((s < 0 ? mirror(q) : q.slice().reverse()).map(([a, b]) => [a, d - b] as P2), 'fillet', 1 / 4);
    }
  }
}

/** Tower B's frame: Tower A's turned a quarter, at Tower B's centre */
export const TOWER_B_FRAME: Frame = quarterTurn(colsB.centre[0], colsB.centre[1], 'Tower B (Tower A\'s foundation design assumed, the user v2.1; R-74): ');

/** a tower's structural foundations: Tower A's (default) or Tower B's (built in Tower A's frame through TOWER_B_FRAME) */
export function buildFoundations(w0: World, ter0: Terrain, tower: 'A' | 'B' = 'A'): { notes: string[] } {
  data = tower === 'B' ? dataB : (dataA as FD);
  const w = tower === 'B' ? framedWorld(w0, TOWER_B_FRAME) : w0, ter = tower === 'B' ? framedTerrain(ter0, TOWER_B_FRAME) : ter0;
  const TW = `Tower ${tower}`;
  const notes: string[] = [];
  const { ref: R, half: H } = data, O = R + H, I = R - H;
  // ---------------------------------------------------------------- the rock: the tower's general excavation, the strip, the pits
  ter.excavate(-O, -O, O, O, yOf(data.excavation), tower === 'B' ? 'R-74: general excavation grade El 239\'-0" (the west half)' : 'R-72 rev 6: general excavation grade El 239\'-0" inside Tower A', true);
  // Tower B: the east half over the PATH keeps its rock at the general excavation grade there, El 243'-0" (R-74; 242'-8" in parts)
  if (data.eastside) ter.keep([data.eastside.poly as [number, number][]], yOf(data.eastside.grade), 1, data.eastside.src);
  const chamferPoly = (x0: number, z0: number, x1: number, z1: number): P2[] | null => {
    for (const [k, [sx, sz]] of Object.entries(data.chamfer as unknown as Record<string, [number, number]>)) {
      const cx = sx * O, cz = sz * O;   // the outer corner
      if (Math.abs((sx < 0 ? x0 : x1) - cx) > 1e-6 || Math.abs((sz < 0 ? z0 : z1) - cz) > 1e-6) continue;
      // cut on the line through the side wall's reference line on its outer edge and the same distance in on the N/S outer edge
      const a: P2 = [sx * O, sz * R], b: P2 = [sx * R, sz * O];
      const sq: P2[] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
      const out: P2[] = [];
      for (let i = 0; i < 4; i++) {
        const p = sq[i], q = sq[(i + 1) % 4];
        const side = (u: P2) => (b[0] - a[0]) * (u[1] - a[1]) - (b[1] - a[1]) * (u[0] - a[0]);
        const inside = (u: P2) => Math.sign(side(u)) !== Math.sign(side([sx * O, sz * O])) || Math.abs(side(u)) < 1e-9;
        if (inside(p)) out.push(p);
        if (inside(p) !== inside(q)) { const tt = side(p) / (side(p) - side(q)); out.push([p[0] + (q[0] - p[0]) * tt, p[1] + (q[1] - p[1]) * tt]); }
      }
      void k; return out;
    }
    return null;
  };
  for (const s of data.strip) {
    const ch = chamferPoly(s.x0, s.z0, s.x1, s.z1);
    if (ch) {
      ter.excavatePoly([ch], yOf(s.bottom), 1, `R-72: the strip footing's pit, the outer corner cut (chamfered)`, true);
      prism(w, ch, s.bottom, s.top, { mat: CONC, src: `${data.tower === 'B' ? 'data/tower_b/foundations.json' : 'data/tower_a/foundations.json'}: ${s.src}; the outer corner chamfered (R-72 draws the NW, SW, SE corners cut; legs to the side wall's reference line, ASSUMED from the scale)`, tag: 'fdn:strip', texel: 1 / 2 });
    } else {
      ter.excavate(s.x0, s.z0, s.x1, s.z1, yOf(s.bottom), `R-72: the strip footing's pit (${s.src})`);
      box(w, s.x0, s.bottom, s.z0, s.x1, s.top, s.z1, { mat: CONC, src: `${data.tower === 'B' ? 'data/tower_b/foundations.json' : 'data/tower_a/foundations.json'}: ${s.src}`, tag: 'fdn:strip', texel: 1 / 2 });
    }
  }
  for (const p of data.pits) {
    const lo = Math.min(...p.parts.map(q => q.top));
    for (const r of pitRects(p)) {
      ter.excavate(r[0], r[1], r[2], r[3], yOf(p.bottom), `R-72: the pit for ${p.cols.join(', ')}`);
      box(w, r[0], p.bottom, r[1], r[2], lo, r[3], { mat: CONC, src: `${data.tower === 'B' ? 'data/tower_b/foundations.json' : 'data/tower_a/foundations.json'}: ${p.src}`, tag: `fdn:footing:${p.cols.join('-')}`, texel: 1 / 2 });
    }
    for (const q of p.parts) if (q.top > lo + 1e-6)
      box(w, q.x0, lo, q.z0, q.x1, q.top, q.z1, { mat: CONC, src: `${data.tower === 'B' ? 'data/tower_b/foundations.json' : 'data/tower_a/foundations.json'}: ${p.src}; ${q.col}'s footing to its own top El ${q.top.toFixed(2)} (SA-1)`, tag: `fdn:footing:${q.col}`, texel: 1 / 2 });
  }
  notes.push(`${TW}: ${data.pits.length} footing pits (${data.pits.reduce((n, p) => n + p.cols.length, 0)} footings) and the strip footing (${data.strip.length} stretches), R-72 / SA-1`);

  // ---------------------------------------------------------------- the ground under the slab: backfill, then 6" of filter stone
  // (v2.1.2).  8-AB4-2.1 draws the filter stone between the slab and the rock without a dimension; 8-JK5-9 draws it about the slab's
  // thickness over fill: 6" ASSUMED, compacted backfill below it (the user).  Inside the strip on the rock (El 239), over the strip
  // up to the grade beam, and in the pits round the encasements on the footings' concrete.
  {
    const { I, G, enc, elevBox, cpBox, trenchOuter, pp, fdnWall } = layout();
    const cutouts = [...cpBox, ...trenchOuter, ...pp, ...(fdnWall ? [fdnWall] : [])];
    // Tower B's FE 50 pit stands on its 1'-0" slab at the floor: the ground under it stops at the slab's bottom (8-AB4-4.2)
    const epB = EPOF()?.kind === 'B', pitTop = epB ? EPOF()!.floor_top - (EPOF()!.floor_t ?? 1) : 0;
    // Tower B: only west of the pilaster wall's footing (the east half over the PATH was ballast: the user, v2.1.3)
    const westOf = wallLines(data.retwall?.foot_w ?? 0);
    const ground = (r: R4, bottom: number, what: string, top = FDN.stoneTop) => {
      const mid = top - STONE_T;
      if (r[2] - r[0] < 0.005 || r[3] - r[1] < 0.005) return;   // a sliver between edges a rounding apart (Tower B's plan data is to 1/1000 ft)
      let poly: P2[] = [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]];
      for (const [nn, c] of westOf) { poly = clip2(poly, nn, c); if (poly.length < 3) return; }
      const rect = poly.length === 4 && poly.every(([x, z]) => (Math.abs(x - r[0]) < 1e-9 || Math.abs(x - r[2]) < 1e-9) && (Math.abs(z - r[1]) < 1e-9 || Math.abs(z - r[3]) < 1e-9));
      // (a prism's local z is down: its bottom is +z)
      const put = (e0: number, e1: number, o: Opts) => { if (rect) box(w, r[0], e0, r[1], r[2], e1, r[3], o); else prism(w, poly, e0, e1, { ...o, faces: FACE.ALL & ~FACE.PZ }); };
      if (bottom < mid - 1e-6) put(bottom, mid, { mat: FILL, faces: FACE.ALL & ~FACE.NY, tag: 'fdn:backfill', texel: 1,
        src: `ASSUMED: compacted backfill under the filter stone (the user, v2.1.2), ${what}, El ${bottom.toFixed(2)} - ${mid.toFixed(2)}` });
      if (bottom < top - 1e-6) put(Math.max(bottom, mid), top, { mat: STONE, faces: FACE.ALL & ~FACE.NY, tag: 'fdn:filter', texel: 1,
        src: `SCA-1 note 1: the slab on prepared filter stone; 6" ASSUMED (8-JK5-9 draws it about the slab's thickness), ${what}` });
    };
    let n = 0;
    const pitR = data.pits.flatMap(pitRects);
    for (const r of rectMinus([-I, -I, I, I], [...pitR, ...cutouts, ...(epB ? [elevBox] : [])])) { ground(r, data.excavation, 'on the rock at the general excavation grade El 239\'-0" (R-72)'); n++; }
    if (epB) for (const r of rectMinus(elevBox, [...pitR, ...cutouts])) { ground(r, data.excavation, 'on the rock, under the FE 50 pit\'s slab (8-AB4-4.2: its bottom El 241\'-0")', pitTop); n++; }
    for (const q of data.strip) for (const r of rectMinus([Math.max(q.x0, -G), Math.max(q.z0, -G), Math.min(q.x1, G), Math.min(q.z1, G)], [[-I, -I, I, I]])) {
      if (r[2] - r[0] < 1e-6 || r[3] - r[1] < 1e-6) continue;
      ground(r, q.top, `on the strip footing (top El ${q.top.toFixed(2)}) inside the grade beam`); n++;
    }
    for (const p of data.pits) {
      if (eastOfWall((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2)) continue;   // Tower B's PATH side: no backfill
      const base: R4 = [p.x0, p.z0, p.x1, p.z1], lo = Math.min(...p.parts.map(q => q.top));
      const holes = [...enc.filter(e => e.pit === p).map(e => e.r), ...(epB ? [] : [elevBox]), ...cutouts];
      const partR = p.parts.map(q => [q.x0, q.z0, q.x1, q.z1] as R4), lines = [...holes, ...partR, ...(epB ? [elevBox] : [])];
      // (the value carries whether the cell is under the FE 50 pit's slab, so cells are not merged across its edge)
      const inPit = (x: number, z: number) => pitRects(p).some(r => inR(r, x, z));
      for (const c of gridRects(cuts(base, lines, 0), cuts(base, lines, 1), (x, z) =>
        holes.some(h => inR(h, x, z)) || !inPit(x, z) ? null : Math.max(lo, ...p.parts.filter(q => inR([q.x0, q.z0, q.x1, q.z1], x, z)).map(q => q.top)) + (epB && inR(elevBox, x, z) ? 1000 : 0))) {
        const under = c.v > 500; if (under) c.v -= 1000;
        ground([c.x0, c.z0, c.x1, c.z1], c.v, `in the pit for ${p.cols.join(', ')} round the encasements, on the footing (El ${c.v.toFixed(2)})${under ? ', under the FE 50 pit\'s slab' : ''}`, under ? pitTop : FDN.stoneTop); n++;
      }
    }
    notes.push(`${TW}: backfill and 6" of filter stone to El 241'-6" in ${n} pieces (round the encasements)`);
  }

  // ---------------------------------------------------------------- base plates, plate X, grout
  const pitOf = new Map<string, { top: number }>();
  for (const p of data.pits) for (const q of p.parts) pitOf.set(q.col, q);
  const stripTop = (x: number, z: number) => {
    const s = data.strip.find(q => x >= q.x0 - 1e-6 && x <= q.x1 + 1e-6 && z >= q.z0 - 1e-6 && z <= q.z1 + 1e-6);
    if (!s) throw new Error(`no strip under ${x}, ${z}`); return s.top;
  };
  const footTop = (col: string, x: number, z: number) => pitOf.get(col)?.top ?? stripTop(x, z);
  for (const p of data.plates as { col: string; x: number; z: number; sx: number; sz: number; t: number; top: number; kind: string; src: string; X?: { t: number; sx: number; sz: number; top: number; src: string } }[]) {
    const tag = `fdn:plate:${p.col}`, ft = footTop(p.col, p.x, p.z), bot = p.top - p.t;
    box(w, p.x - p.sx / 2, bot, p.z - p.sz / 2, p.x + p.sx / 2, p.top, p.z + p.sz / 2, { mat: STEEL, src: `${data.tower === 'B' ? 'data/tower_b/foundations.json' : 'data/tower_a/foundations.json'}: ${p.src}`, tag });
    if (p.X) {
      // 704 is rolled with its depth along x (columns.json): its plate X turned to suit (X 19" across the flanges, z; Y 22" along the depth, x)
      const [xx, zz] = p.col === '704' ? [p.X.sz, p.X.sx] : [p.X.sx, p.X.sz];
      box(w, p.x - xx / 2, p.X.top - p.X.t, p.z - zz / 2, p.x + xx / 2, p.X.top, p.z + zz / 2, { mat: STEEL, src: `${data.tower === 'B' ? 'data/tower_b/foundations.json' : 'data/tower_a/foundations.json'}: ${p.X.src}${p.col === '704' ? '; turned with the rolled column (its depth along x)' : ''}`, tag: `${tag}:X` });
    }
    // the grout: from the foundation's top to the plate; a plate over two strip stretches (the corners) gets the grout of each
    const under = pitOf.has(p.col) ? [{ x0: p.x - p.sx / 2, z0: p.z - p.sz / 2, x1: p.x + p.sx / 2, z1: p.z + p.sz / 2, top: ft }]
      : data.strip.map(q => ({ x0: Math.max(q.x0, p.x - p.sx / 2), z0: Math.max(q.z0, p.z - p.sz / 2), x1: Math.min(q.x1, p.x + p.sx / 2), z1: Math.min(q.z1, p.z + p.sz / 2), top: q.top }))
        .filter(q => q.x1 - q.x0 > 1e-6 && q.z1 - q.z0 > 1e-6);
    for (const q of under) if (bot > q.top + 1e-6) box(w, q.x0, q.top, q.z0, q.x1, bot, q.z1,
      { mat: CONC, src: `SA-1 typical base plate detail: grout between the plate and the foundation (El ${q.top.toFixed(2)} - ${bot.toFixed(3)})`, tag: `fdn:grout:${p.col}`, texel: 1 / 4 });
    if (p.kind === 'interior') {
      // two L8 x 4 x 5/8 x 0'-7" clip angles back to back on the web (web + 1/2" apart, shims between), horizontal legs on the plate
      const tw = (data.webs as Record<string, number>)[p.col] * IN, g = tw / 2 + 0.25 * IN, L = 7 * IN, t = 5 / 8 * IN;
      const turn = data.tower === 'B' ? { '1308': 15.6, '1406': 90 }[p.col] ?? 0 : 0;   // v2.14.7: 1308B's lowest piece stands turned (3-AB2-3.1), 1406B's web the other way (3-AB2-6, 7.1)
      if (turn) {
        const co = Math.cos(turn * Math.PI / 180), si = Math.sin(turn * Math.PI / 180), leg = p.col === '1406' ? (6.565 - 0.305) / 2 * IN - 0.25 * IN : 4 * IN;   // (cut to the room between 1406B's web and plate: ASSUMED)
        const slab = (a0: number, a1: number, h: number, e0: number, e1: number, o: Opts) => prism(w, ([[a0, -h], [a1, -h], [a1, h], [a0, h]] as P2[]).map(([a, b]) => [p.x + a * co + b * si, p.z - a * si + b * co] as P2), e0, e1, o);
        for (const s of [-1, 1]) {
          slab(s * g, s * (g + leg), L / 2, p.top, p.top + t, { mat: STEEL, src: `SA-152 base plates for intermediate columns: L8 x 4 x 5/8 x 0'-7", horizontal leg, turned with the column`, tag: `${tag}:angle` });
          slab(s * g, s * (g + t), L / 2, p.top + t, p.top + 8 * IN, { mat: STEEL, src: `SA-152: L8 x 4 x 5/8 x 0'-7", vertical leg against the web (1/4" shim), turned with the column`, tag: `${tag}:angle` });
          slab(s * tw / 2, s * g, L / 2, p.top + t, p.top + 8 * IN, { mat: STEEL, src: 'SA-152: shim plate between the web and the angle (1/4")', tag: `${tag}:shim` });
        }
        continue;
      }
      for (const s of [-1, 1]) {
        const xa = p.x + s * g, xb = p.x + s * (g + 4 * IN);
        const [x0, x1] = [Math.min(xa, xb), Math.max(xa, xb)];
        box(w, x0, p.top, p.z - L / 2, x1, p.top + t, p.z + L / 2, { mat: STEEL, src: `SA-152 base plates for intermediate columns: L8 x 4 x 5/8 x 0'-7", horizontal leg (back to back = web + 1/2")`, tag: `${tag}:angle` });
        const xv0 = s < 0 ? p.x - g - t : p.x + g;
        box(w, xv0, p.top + t, p.z - L / 2, xv0 + t, p.top + 8 * IN, p.z + L / 2, { mat: STEEL, src: `SA-152: L8 x 4 x 5/8 x 0'-7", vertical leg against the web (1/4" shim)`, tag: `${tag}:angle` });
        box(w, s < 0 ? p.x - g : p.x + tw / 2, p.top + t, p.z - L / 2, s < 0 ? p.x - tw / 2 : p.x + g, p.top + 8 * IN, p.z + L / 2, { mat: STEEL, src: 'SA-152: shim plate between the web and the angle (1/4")', tag: `${tag}:shim` });
      }
    }
  }
  notes.push(`${TW}: ${data.plates.length} base plates with their grout (SA-152)`);

  // ---------------------------------------------------------------- grillages
  for (const g of data.grillages) {
    const tag = `fdn:grillage:${g.col}`, lo = SH[g.lower.shape], up = SH[g.upper.shape];
    const pt = g.plate.t * IN, ePl = g.top - pt, eUp = ePl - up.d * IN, eLo = eUp - lo.d * IN;
    const src = `${data.tower === 'B' ? 'data/tower_b/foundations.json' : 'data/tower_a/foundations.json'}: ${g.src}`;
    box(w, g.x - g.plate.sx / 2, ePl, g.z - g.plate.sz / 2, g.x + g.plate.sx / 2, g.top, g.z + g.plate.sz / 2, { mat: STEEL, src: `${src}; base PL ${(g.plate.sx * 12).toFixed(0)}" x ${g.plate.t}" x ${(g.plate.sz * 12).toFixed(1)}"`, tag: `${tag}:plate` });
    // lower tier: n beams along z, out to out L1 in x
    const xsLo: number[] = [];
    for (let i = 0; i < g.lower.n; i++) xsLo.push(g.x - g.lower.span / 2 + lo.bf * IN / 2 + (i * (g.lower.span - lo.bf * IN)) / (g.lower.n - 1));
    for (const x of xsLo) beam(w, 'z', x, g.z, eLo, g.lower.len, lo, `${tag}:lower`, `${src}; lower tier ${g.lower.n}-${g.lower.shape}, ${g.lower.len.toFixed(3)} ft long, eq. spaced in ${g.lower.span.toFixed(3)} ft`);
    const zsUp: number[] = [];
    for (let i = 0; i < g.upper.n; i++) zsUp.push(g.z - g.upper.span / 2 + up.bf * IN / 2 + (i * (g.upper.span - up.bf * IN)) / (g.upper.n - 1));
    for (const z of zsUp) beam(w, 'x', g.x, z, eUp, g.upper.len, up, `${tag}:upper`, `${src}; upper tier ${g.upper.n}-${g.upper.shape}, ${g.upper.len.toFixed(3)} ft long, eq. spaced in ${g.upper.span.toFixed(3)} ft`);
    // the tiers' bolts (SA-151, SA-152): 1" A307 through every web, regular hex head and nut (1 1/2" across flats, 11/16" and
    // 55/64" thick; ANSI B18.2), a 2 1/2" x 5/32" washer each side, 1 1/4" standard pipe spacers (1.660" OD) between the webs.
    // The bolt itself is built hidden (RULES 58); its end past the nut, the spacers, washers, head and nut are seen.
    const tiers = [
      { t: g.lower, sh: lo, pos: xsLo, e: eLo, axis: 'x' as const, at: (c: number) => [0, g.z + c * IN] as const, name: 'lower' },
      { t: g.upper, sh: up, pos: zsUp, e: eUp, axis: 'z' as const, at: (c: number) => [g.x + c * IN, 0] as const, name: 'upper' },
    ];
    for (const T of tiers) {
      const b = T.t.bolt, tw = T.sh.tw * IN, WT = 5 / 32 * IN, HH = 11 / 16 * IN, NT = 55 / 64 * IN;
      const a0 = T.pos[0] - tw / 2, a1 = T.pos[T.pos.length - 1] + tw / 2;   // the outer webs' outer faces, along the bolt
      const bsrc = `${src}; ${T.name} tier bolts: 1" A307, ${(b.L * 12).toFixed(2)}" long, ${T.t.n - 1} pipe spacers ${(b.spacer * 12).toFixed(3)}" (listed ${(b.spacer_listed * 12).toFixed(3)}")`;
      const o = { mat: STEEL, src: bsrc, tag: `${tag}:${T.name}:bolt` };
      for (const c of b.cols) for (const r of b.rows) {
        const [px, pz] = T.at(c), e = T.e + r * IN;
        const x = T.axis === 'x' ? 0 : px, z = T.axis === 'x' ? pz : 0;
        const u0 = a0 - WT, end = Math.max(u0 + b.L, a1 + WT + NT - 1e-3);   // under the head .. the bolt's end (not short of the nut's face)
        // hidden shank
        const hs = 0.5 * IN;
        if (T.axis === 'x') box(w, u0, e - hs, z - hs, end, e + hs, z + hs, { ...o, tag: `${o.tag}:shank`, hide: true });
        else box(w, x - hs, e - hs, u0, x + hs, e + hs, end, { ...o, tag: `${o.tag}:shank`, hide: true });
        for (let i = 0; i + 1 < T.pos.length; i++)
          along(w, T.axis, x, e, z, T.pos[i] + tw / 2, T.pos[i + 1] - tw / 2, ngonStrips(PIPE_R, 8), { ...o, tag: `${tag}:${T.name}:spacer`, src: `${bsrc}; 1 1/4" std. pipe spacer` });
        along(w, T.axis, x, e, z, a0 - WT, a0, ngonStrips(1.25 * IN, 12), { ...o, tag: `${o.tag}:washer` });
        along(w, T.axis, x, e, z, a1, a1 + WT, ngonStrips(1.25 * IN, 12), { ...o, tag: `${o.tag}:washer` });
        along(w, T.axis, x, e, z, a0 - WT - HH, a0 - WT, [hexagon(1.5 * IN)], { ...o, tag: `${o.tag}:head` });
        along(w, T.axis, x, e, z, a1 + WT, a1 + WT + NT, [hexagon(1.5 * IN)], { ...o, tag: `${o.tag}:nut` });
        along(w, T.axis, x, e, z, a1 + WT + NT, end, ngonStrips(0.5 * IN, 12), { ...o, tag: `${o.tag}:end` });
      }
    }
    if (g.stiff) {
      // SA-151 detail B: pairs of 1/2" stiffeners on each upper beam over each lower beam, 1" corner clips at the fillets
      const d = up.d * IN, bf = up.bf * IN, tw = up.tw * IN, tf = up.tf * IN, c = 1 * IN, ts = 0.5 * IN;
      for (const z of zsUp) for (const x of xsLo) for (const s of [-1, 1]) {
        const poly: P2[] = [[tw / 2, tf + c], [tw / 2 + c, tf], [bf / 2, tf], [bf / 2, d - tf], [tw / 2 + c, d - tf], [tw / 2, d - tf - c]].map(([a, b]) => [s * a, b] as P2);
        polyPlate(w, [x, yOf(eUp), z], [0, 0, 1], [0, 1, 0], s < 0 ? poly.reverse() : poly, ts,
          { mat: STEEL, src: `${src}; detail B: 1/2" stiffener over the lower beam, 1" clips`, tag: `${tag}:stiffener` });
      }
    }
    const ft = footTop(g.col, g.x, g.z);
    if (eLo > ft + 1e-6) box(w, g.x - g.lower.span / 2, ft, g.z - g.lower.len / 2, g.x + g.lower.span / 2, eLo, g.z + g.lower.len / 2,
      { mat: CONC, src: `SA-1 typical grillage detail; 8-AB4-2.1 B-B: grout under the lower tier (El ${ft.toFixed(2)} - ${eLo.toFixed(3)})`, tag: `fdn:grout:${g.col}`, texel: 1 / 4 });
    else notes.push(`grillage ${g.col}: its bottom El ${eLo.toFixed(3)} is under the footing's top ${ft.toFixed(3)}`);
  }
  notes.push(`${TW}: ${data.grillages.length} grillages (SA-151, SA-152)`);

  // ---------------------------------------------------------------- the elevator pit (8-AB4-4.1), structural: its floor on the footing
  // round the base plates of 703 / 704 / 803 (they are cast in it), 8" walls to the B6 slab (they hold the ground and carry the slab's
  // edge); the casings of 703 / 704 / 803 bear on the walls where the plan draws the walls round them (embedded joints)
  if (data.elevpit && EPOF()!.kind !== 'B') {
    const L = layout(), ep = data.elevpit, B = L.elevBox, In = L.elevIn, notch = q3(ep.notch as R4), sp = ep.sump;
    const ft = data.pits.find(p => p.cols.includes('703'))!.parts[0].top;
    const o: Opts = { mat: CONC, tag: 'fdn:elevpit', texel: 1 / 2, src: `${ep.src}; floor El 227'-0" on the footing (El ${ft.toFixed(2)})` };
    const pls = data.plates.filter(q => ['703', '704', '803'].includes(q.col));
    const ptop = Math.max(...pls.map(q => q.top));
    const plR = pls.map(q => [q.x - q.sx / 2, q.z - q.sz / 2, q.x + q.sx / 2, q.z + q.sz / 2] as R4);
    // the floor: cast round the base plates (below their tops) and round the sump (1'-6" dia., to El 225'-10"; a 16-gon)
    const ring = sumpRing(sp.x, sp.z, sp.r, 16);
    const layerRound = (holes: R4[], e0: number, e1: number, sump: boolean) => {
      for (const r of rectMinus(B, sump ? [...holes, ring.bb] : holes)) box(w, r[0], e0, r[1], r[2], e1, r[3], o);
      if (sump) for (const pl of ring.pieces) prism(w, pl, e0, e1, { ...o, src: `${o.src}; round the sump` });
    };
    layerRound(plR, ft, sp.bottom, false);
    layerRound(plR, sp.bottom, ptop, true);
    layerRound([], ptop, ep.floor_top, true);
    // the walls (detail A): N 1'-2" from 703's casing, stepped in round 704; E 8"; S 1'-0" from 803's casing; W 8" between the casings
    // (the casings themselves: architectural), its access opening; the beam pockets in N and S; the inside NW corner 4" x 4"
    const EP2 = ep as EP, ewl = EP2.walls!, c703 = q3(EP2.casings!['703'] as R4), c803 = q3(EP2.casings!['803'] as R4), cw = c703[2];
    const zN = B[1];
    const ow: Opts = { ...o, mat: WALLC, src: `${ep.src}; walls N 1'-2", S 1'-0", W / E 8", El 227'-0" to the B6 slab on them` };
    const pockets = (EP2.pockets ?? []).map(k => ({ r: q3(k.r as R4), top: k.top }));
    const epT = FDN.stoneTop;   // v2.6.9: the walls end under the B6 slab, which runs over them to the pit's inner faces
    const wallA = (r: R4, what: string) => {
      const pk = pockets.filter(k => k.r[0] < r[2] - 1e-6 && k.r[2] > r[0] + 1e-6 && k.r[1] < r[3] - 1e-6 && k.r[3] > r[1] + 1e-6);
      const pt = pk.length ? Math.max(...pk.map(k => k.top)) : ep.floor_top;
      for (const q of rectMinus(r, pk.map(k => k.r))) box(w, q[0], ep.floor_top, q[1], q[2], pt, q[3], { ...ow, src: `${ow.src}; ${what}` });
      box(w, r[0], pt, r[1], r[2], epT, r[3], { ...ow, src: `${ow.src}; ${what}${pk.length ? '; over the beam pocket (5\'-6" to 109\'-9", 7 1/2" deep, 1\'-6" high: detail A, arch section B)' : ''}` });
    };
    wallA([cw, zN, notch[0], In[1]], 'the north wall, 107\'-0" to 108\'-2", from 703\'s casing');
    wallA([notch[0], zN, B[2], notch[3]], 'the north wall stepped in to 106\'-4" round 704 (from 109\'-3")');
    wallA([In[2], notch[3], B[2], In[3]], 'the east wall, 107\'-3" to 106\'-7"');
    wallA([cw, In[3], B[2], B[3]], 'the south wall, 97\'-1" to 96\'-1", from 803\'s casing');
    // the west wall and its access opening (3'-0" x 4'-0", centred on 103'-0": the user, v2.8.7; its sill the pit's floor: into the space round the pit)
    const Wr: R4 = [B[0], c703[3], In[0], c803[1]], ac = EP2.access;
    if (ac) {
      const a0 = ac.zc - ac.w / 2, a1 = ac.zc + ac.w / 2, sw = 'the west wall, 116\'-9" to 117\'-5", between the casings';
      box(w, Wr[0], ep.floor_top, Wr[1], Wr[2], epT, a0, { ...ow, src: `${ow.src}; ${sw}` });
      box(w, Wr[0], ep.floor_top, a1, Wr[2], epT, Wr[3], { ...ow, src: `${ow.src}; ${sw}` });
      box(w, Wr[0], ep.floor_top + ac.h, a0, Wr[2], epT, a1, { ...ow, src: `${ow.src}; ${sw}; over the access opening (detail A "Access opng see Arch."; arch section A: 4'-0" high; 3'-0" wide, centred on 103'-0": the user, v2.8.7)` });
    } else wallA(Wr, 'the west wall');
    // the inside NW corner, 4" x 4" (detail A), round 703's casing
    if (EP2.chamfer) {
      const c = EP2.chamfer, T: P2[] = [[In[0], In[1]], [In[0] + c, In[1]], [In[0], In[1] + c]];
      for (const [nn, cc] of [[[0, -1], -c703[3]], [[-1, 0], -c703[2]]] as [P2, number][]) {
        // the part south of the casing's south face, then the part east of its east face (and north of that face)
        let pl = clip2(T, nn, cc);
        if (nn[0] === -1) pl = clip2(pl, [0, 1], c703[3]);
        if (pl.length >= 3) prism(w, pl, ep.floor_top, epT, { ...ow, src: `${ow.src}; the inside NW corner, 4" x 4" (detail A)`, faces: FACE.ALL & ~FACE.PZ });
      }
    }
    notes.push('Tower A: the elevator pit for 703 / 704 / 803, floor El 227\'-0", its sump, beam pockets, access opening (8-AB4-4.1)');
    // ---------------------------------------------------------------- the foundation wall round it (v2.1.8): a 12" wall boxing the pit
    // and the space round it (open to the slab), on the footings; that space's floor at El 225'-5" (the footings / end slab), at El
    // 227'-0" round 703 / 803 and 704 (cast round their plates); outside the joined pit the end slab, El 224'-5" to 225'-5"
    const fw = EP2.fdnwall;
    if (fw) {
      const F = q3(fw.r as R4), t = fw.t, FO: R4 = q3([F[0] - t, F[1] - t, F[2] + t, F[3] + t]);
      const pit = data.pits.find(p => p.cols.includes('703'))!, PB: R4 = [pit.x0, pit.z0, pit.x1, pit.z1];
      ter.excavate(FO[0], FO[1], FO[2], FO[3], yOf(fw.bottom), fw.src);
      const of: Opts = { mat: CONC, tag: 'fdn:elevpit:fdnwall', texel: 1 / 2, src: `${fw.src}: the wall, 12"` };
      const ofw: Opts = { ...of, mat: WALLC };
      for (const r of rectMinus(FO, [PB])) box(w, r[0], fw.bottom, r[1], r[2], fw.floor, r[3], { ...of, src: `${fw.src}: the end slab under the wall and the space, El 224'-5" to 225'-5" (outside the joined pit's footing)` });
      for (const r of [[FO[0], FO[1], FO[2], F[1]], [FO[0], F[3], FO[2], FO[3]], [FO[0], F[1], F[0], F[3]], [F[2], F[1], FO[2], F[3]]] as R4[])
        box(w, r[0], fw.floor, r[1], r[2], FDN.stoneTop, r[3], ofw);
      // the floor at El 227'-0" round the plates (detail A's "Elev. 227'-0""): cast round them below their tops, over them above
      const pr = data.plates.filter(p => ['703', '704', '803'].includes(p.col)).map(p => [p.x - p.sx / 2, p.z - p.sz / 2, p.x + p.sx / 2, p.z + p.sz / 2, p.top] as [number, number, number, number, number]);
      const oz: Opts = { mat: CONC, tag: 'fdn:elevpit:floor', texel: 1 / 2, src: `${fw.src}: the floor of the space round the pit at El 227'-0" (detail A), cast round 703 / 704 / 803's plates` };
      let nz = 0;
      for (const zr of fw.zones.map(z => q3(z as R4))) {
        const lines: R4[] = [B, ...pr.map(p => [p[0], p[1], p[2], p[3]] as R4)];
        for (const pass of [0, 1]) for (const c of gridRects(cuts(zr, lines, 0), cuts(zr, lines, 1), (x, z) => {
          if (inR(B, x, z)) return null;
          const pl = pr.find(p => x > p[0] && x < p[2] && z > p[1] && z < p[3]);
          if (pass === 1) return pl ? pl[4] : null;
          return pl ? null : fw.floor;
        })) if (c.v < fw.zone_top) { box(w, c.x0, c.v, c.z0, c.x1, fw.zone_top, c.z1, oz); nz++; }
      }
      notes.push(`Tower A: the foundation wall round the elevator pit (12", El 225'-5" to the slab), the space inside it open, its floor at El 225'-5" / 227'-0" (${nz} pieces) (8-AB4-4.1, arch sheet 11)`);
    }
  }
  // ---------------------------------------------------------------- Tower B's FE 50 pit (8-AB4-4.2 detail B, 4.3 D-D .. H-H): not sunk.
  // A 1'-0" slab at the floor, El 242'-0", on the filter stone, cast round 703 / 704 / 803 (their plates' tops El 241 its bottom);
  // the walls on it (keyed) to El 253'-0": N 1'-2" (stepped in round 704), S 1'-0", W 8" between 703's and 803's casings, E 8";
  // the beam pockets in the N and S walls.  The casings themselves encase steel: architectural (buildFoundationsArch).
  if (EPOF()?.kind === 'B') {
    const ep = EPOF()!, L = layout(), B = L.elevBox, In = L.elevIn, ewl = ep.walls!, fb = ep.floor_top - (ep.floor_t ?? 1);
    const nt = q3(ep.notch as R4), c703 = q3(ep.casings!['703'] as R4), c803 = q3(ep.casings!['803'] as R4), cw = c703[2];
    const zN = B[1];
    const o: Opts = { mat: CONC, tag: 'fdn:elevpit', texel: 1 / 2, src: `${ep.src}: the pit's slab, 1'-0" at El 242'-0" ("Pit El 242'-0"", "1'-0" thick slab @ El 242'-0""), on the filter stone` };
    box(w, B[0], fb, B[1], B[2], ep.floor_top, B[3], o);
    const ow: Opts = { ...o, mat: WALLC, src: `${ep.src}: walls on the slab (keyed, E-E / F-F) to El 253'-0" (G-G: the slab SCB-2 at the top), N 1'-2", S 1'-0", W / E 8"` };
    const pockets = (ep.pockets ?? []).map(k => ({ r: q3(k.r as R4), top: k.top }));
    const wall = (r: R4, what: string) => {
      const pk = pockets.filter(k => k.r[0] < r[2] - 1e-6 && k.r[2] > r[0] + 1e-6 && k.r[1] < r[3] - 1e-6 && k.r[3] > r[1] + 1e-6);
      const ptop = pk.length ? Math.max(...pk.map(k => k.top)) : ep.floor_top;
      for (const q of rectMinus(r, pk.map(k => k.r))) box(w, q[0], ep.floor_top, q[1], q[2], ptop, q[3], { ...ow, src: `${ow.src}; ${what}` });
      box(w, r[0], ptop, r[1], r[2], ep.top, r[3], { ...ow, src: `${ow.src}; ${what}${pk.length ? '; over the beam pocket (7 1/2" deep, 5\'-6" long, 2\'-6" high from the floor: F-F, scaled)' : ''}` });
    };
    wall([cw, zN, nt[0], In[1]], 'the north wall, 107\'-0" to 108\'-2"');
    wall([nt[0], zN, B[2], nt[3]], 'the north wall stepped in to 106\'-4" round 704 (from 109\'-3")');
    wall([In[2], nt[3], B[2], In[3]], 'the east wall, 107\'-3" to 106\'-7"');
    wall([cw, In[3], B[2], B[3]], 'the south wall, 97\'-1" to 96\'-1"');
    wall([In[0] - ewl.W, c703[3], In[0], c803[1]], 'the west wall between 703\'s and 803\'s casings, 116\'-9" to 117\'-5"');
    notes.push(`${TW}: the FE 50 pit for 703 / 704 / 803, its slab at El 242'-0", walls to El 253'-0" (8-AB4-4.2)`);
  }
  // ---------------------------------------------------------------- the condensate pits and their trenches (8-AB4-3.1, 3.2; SCA-1)
  if (data.condpits) {
    const L = layout(), T = data.trench, tf = FDN.slabTop - T.depth;   // the trenches' floor, El 239'-11"
    data.condpits.forEach((c, k) => {
      const In = q3(c.inner as R4), B = L.cpBox[k], fb = c.floor_top - c.floor_t;
      ter.excavate(B[0], B[1], B[2], B[3], yOf(fb), `8-AB4-3.2 B-B: the condensate pit's excavation, El ${fb.toFixed(2)} (R-72: condensate pits)`);
      const o: Opts = { mat: CONC, tag: 'fdn:condpit', texel: 1 / 2, src: `${c.src}: inside 12'-9" x 8'-10", 1'-0" walls and floor, floor El ${c.floor_top.toFixed(2)} (5'-7" below the slab's top)` };
      // the floor, round the sump (2'-2" square, 1'-2" deep, in the corner across from the trench at the end nearer it: detail A,
      // ASSUMED; Tower A's at the west face, Tower B's turned with its pit)
      const sm = c.sump as typeof c.sump & { corner?: number[] };
      const [kx, kz] = sm.corner ?? [-1, c.side === 'S' ? -1 : 1];
      const sx0 = kx < 0 ? In[0] : In[2] - sm.a, sz0 = kz < 0 ? In[1] : In[3] - sm.a;
      const S4: R4 = q3([sx0, sz0, sx0 + sm.a, sz0 + sm.a]), sb = c.floor_top - sm.depth;
      for (const r of rectMinus(B, [S4])) box(w, r[0], fb, r[1], r[2], c.floor_top, r[3], o);
      const SO: R4 = [S4[0] - 0.5, S4[1] - 0.5, S4[2] + 0.5, S4[3] + 0.5];
      const sumpBot = Math.min(fb, sb - sm.floor);
      ter.excavate(SO[0], SO[1], SO[2], SO[3], yOf(sumpBot), `8-AB4-3.1 detail A: the condensate pit's sump`);
      for (const r of rectMinus(SO, [S4])) if (sb < fb) box(w, r[0], sumpBot, r[1], r[2], fb, r[3], { ...o, src: `${o.src}; the sump's walls below the floor` });
      box(w, S4[0], sumpBot, S4[1], S4[2], sb, S4[3], { ...o, src: `${o.src}; the sump's floor, 1'-2" below the pit's (6" ASSUMED)` });
      // the walls; the trench's side has its opening (the trench's channel) down to the trench's floor
      const hi = mouthW(c, T) / 2, o0 = c.trench_x - hi, o1 = c.trench_x + hi;
      const walls: [string, R4][] = [['N', [B[0], B[1], B[2], In[1]]], ['S', [B[0], In[3], B[2], B[3]]], ['W', [B[0], In[1], In[0], In[3]]], ['E', [In[2], In[1], B[2], In[3]]]];
      for (const [side, r] of walls) {
        if (side !== c.side) { box(w, r[0], c.floor_top, r[1], r[2], FDN.stoneTop, r[3], o); continue; }   // (v2.6.9: to the slab's underside, the finish floor over it)
        const alongX = side === 'N' || side === 'S';
        const part = (a: number, b: number): R4 => alongX ? [a, r[1], b, r[3]] : [r[0], a, r[2], b];
        const [a0, a1] = alongX ? [r[0], r[2]] : [r[1], r[3]];
        for (const q of [part(a0, o0), part(o1, a1)]) box(w, q[0], c.floor_top, q[1], q[2], FDN.stoneTop, q[3], o);
        const q = part(o0, o1);
        box(w, q[0], c.floor_top, q[1], q[2], tf, q[3], { ...o, src: `${o.src}; the trench's opening, its sill at the trench's floor` });
      }
    });
    // v2.6.8 (A-A-8): "8" high concrete curb with 3'-0" high guard rail over" round each pit, 6" wide, its inner face on the pit's; the rail on its middle,
    // closed all round (the iron ladder hangs inside it); yellow, the typical (the user, v2.6.7).  Tower A's sheet: Tower B's (A-B-8) not in hand
    if (TW === 'Tower A') for (const c of data.condpits) {
      const In = q3(c.inner as R4), cw = 0.5, ct = FDN.slabTop + 8 / 12, src = 'A-A-8: "8" high concrete curb with 3\'-0" high guard rail over", 6" wide, round the condensate pump pit';
      // v2.6.9 (A-AB-238, "Plan of condensate pit": "END OF CURB" on the trench's edge angle; the rail's line goes on across): the curb stops
      // each side of the trench, the cover plate running through to the pit's edge
      const mw = mouthW(c, T) / 2, g0 = c.trench_x - mw - 2 * IN, g1 = c.trench_x + mw + 2 * IN, mouth: R4 = c.side === 'S' ? [g0, In[3] - 0.01, g1, In[3] + cw + 0.01] : [g0, In[1] - cw - 0.01, g1, In[1] + 0.01];
      for (const r of rectMinus([In[0] - cw, In[1] - cw, In[2] + cw, In[3] + cw], [In, mouth])) box(w, r[0], FDN.slabTop, r[1], r[2], ct, r[3], { mat: CONC, tag: 'fdn:curb', texel: 1 / 2, src });
      const a = In[0] - cw / 2, b = In[1] - cw / 2, p = In[2] + cw / 2, q = In[3] + cw / 2;
      // open at the ladder (the user, v2.6.9), 2'-4" between the end posts
      const lx = In[0] + 10 + 7 / 12, lg = 14 * IN;
      // the trench's side: a post on the curb at each side of the mouth (its anchors 4" in), none over the cover; the rest at most 5'-0" apart
      const S = c.side === 'S', u = (x: number) => (S ? p - x : x - a), ends = [u(g0 - 4 * IN), u(g1 + 4 * IN)].sort((m, n) => m - n), run = S ? p - a : lx - lg - a;
      const between = (m: number, n: number) => { const k = Math.ceil((n - m) / 5 - 1e-6); return Array.from({ length: k - 1 }, (_, i) => m + (n - m) * (i + 1) / k); };
      const posts = { [S ? 2 : 4]: [...between(0, ends[0]), ...ends, ...between(ends[1], run)] };
      buildGuard(w, { pts: [[lx + lg, b], [p, b], [p, q], [a, q], [a, b], [lx - lg, b]], posts, base: ct, h: 3, mat: 'safety_yellow', src: `${src} (1 1/2" std pipe, ASSUMED make; painted yellow, the user, v2.6.7), open at the ladder (the user, v2.6.9)` }, 'fdn:guard');
      // the "iron ladder down to bottom of pit", on the north wall near its east end (its middle 10'-7" from the west wall, scaled), up to the curb's top
      buildLadder(w, { name: 'down into the condensate pump pit', axis: 'z', out: 1, face: In[1], at: In[0] + 10 + 7 / 12, bot: c.floor_top, top: ct, bracket: [c.floor_top + 1.35, FDN.slabTop - 0.35], src: 'A-A-8 "iron ladder down to bottom of pit"' }, 'fdn:ladder');
    }
    for (const c of L.trench) {
      const e0 = tf - T.floor, e1 = c.v === 2 ? FDN.stoneTop : tf;
      box(w, c.x0, e0, c.z0, c.x1, e1, c.z1, { mat: CONC, tag: 'fdn:trench', texel: 1 / 2,
        src: `8-AB4-3.2 section C-C: trench 2'-2" inside, 2'-1" deep, 6" walls and floor, on the filter stone; SCA-1 plan — ${c.v === 2 ? 'wall' : 'floor'}` });
    }
    notes.push(`${TW}: ${data.condpits.length} condensate pit(s) and ${data.trenches.length} trench run(s) (8-AB4-3; SCA-1 / A-B-8)`);
  }
  // v2.14.3: FE 50's pit: A-A-11 "Plan below 242'-0"" and Section A: "iron ladder up to elev. 242'-0"" on the east wall by the south-east corner (its middle 1'-1" from the
  // south wall, the bars 1'-3" apart, both scaled), the bars 3'-0" over the floor.  Tower A's sheet: Tower B's pit is not of this kind (EPOF().kind 'B')
  // v2.15.19: off at its top through the hoistway doors beside it; v2.16.0: the car stands over it at B6: the body climbs until its head is under the car's toe guard (El 240'-1"), and down again
  if (TW === 'Tower A' && data.elevpit) {
    const In = q3(EPOF()!.inner as R4);
    buildLadder(w, { name: 'out of Freight Elevator 50\'s pit', axis: 'x', out: -1, face: In[2], at: In[3] - 13 * IN, bot: 227, top: 242, reach: 234, rise: 3, cc: 15 * IN, bracket: [230.5, 235.5, 240.5], src: 'A-A-11 rev 9, plan below 242\'-0" and Section A: "iron ladder"' }, 'fdn:ladder');
  }
  // ---------------------------------------------------------------- the pipe posts' piers, grout, plates and anchor bolts (8-AB4-2.3 E-E)
  if (data.pp) {
    const P = data.pp, hl = P.plate / 2;
    for (const q of data.pipeposts as PPost[]) {
      const hp = (q.pier ?? P.pier) / 2, plt = q.plate_t ?? P.plate_t;
      const top = q.top ?? P.top, bottom = q.bottom ?? P.bottom, pt = top - plt, gt = pt - P.grout;
      const src = tower === 'B' ? `R-74 P.P. (Tower B), the piers as Tower A's (8-AB4-2.3 E-E, ASSUMED): the pipe post at (${q.x.toFixed(2)}, ${q.z.toFixed(2)})${q.top ? `, its plate at the PATH side's floor El ${top.toFixed(2)} (8-AB4-2.7, ASSUMED)` : ''}`
        : q.src === '20-A-73' ? `20-A-73: the 3" pipe post at (${q.x.toFixed(2)}, ${q.z.toFixed(2)}) ("199'-4"")`
        : q.src === '20-A-2' ? `20-A-2 Det. A: the 6" x-strong pipe post at (${q.x.toFixed(2)}, ${q.z.toFixed(2)}) ("120'-1"" / "63'-2 1/2"")`
        : `8-AB4-2.3 section E-E, SA-1: the pipe post at (${q.x.toFixed(2)}, ${q.z.toFixed(2)}) (the user's Revit S-A-1)`;
      if (bottom > data.excavation + 1e-6) ter.excavate(q.x - hp, q.z - hp, q.x + hp, q.z + hp, yOf(bottom), `${src}: its pier's hole in the rock, El ${bottom.toFixed(2)} (R-74)`);
      box(w, q.x - hp, bottom, q.z - hp, q.x + hp, gt, q.z + hp, { mat: CONC, tag: 'fdn:pp:pier', texel: 1 / 2, src: q.src === '20-A-73' ? `${src}: 2'-0" x 2'-0" concrete pier to the existing rock, El ${bottom.toFixed(2)}` : `${src}: 14 x 14 concrete pier (by others) on the rock, El ${bottom.toFixed(2)} (${tower === 'B' ? 'R-74' : 'R-72'})` });
      box(w, q.x - hp, gt, q.z - hp, q.x + hp, pt, q.z + hp, { mat: CONC, tag: 'fdn:pp:grout', texel: 1 / 4, src: `${src}: 2" grout on the pier, its top level with the floor (${q.src === '20-A-73' ? '20-A-73' : q.src === '20-A-2' ? '20-A-2 Det. A' : '6-AB2-197 detail 550A'}; the user, v2.10.8)` });
      const pr = q3([q.x - hl, q.z - hl, q.x + hl, q.z + hl]);
      box(w, pr[0], pt, pr[1], pr[2], top, pr[3], { mat: STEEL, tag: 'fdn:pp:plate', src: `${src}: base plate PL 10 x ${q.src === '20-A-73' ? '1/2' : q.src === '20-A-2' ? '3/4' : '1'} x 0'-10" (${q.src === '20-A-73' ? '20-A-73' : q.src === '20-A-2' ? '20-A-2 Det. A' : '6-AB2-197 detail 550A'}) on the floor (its 2" grout in it), top El ${top.toFixed(3)}` });
      const r = P.bolt_d / 2 * IN, nt = 3 / 4 * IN, af = 1.25 * IN;
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const bo = q.bolt_off ?? P.bolt_off, bx = q.x + sx * bo, bz = q.z + sz * bo, o: Opts = { mat: STEEL, tag: 'fdn:pp:anchor', src: `${src}: 3/4" A307 anchor bolt, 4" thread, a hex nut each end, ${(2 * bo * 12).toFixed(0)}" apart each way (${q.src === '20-A-2' ? '20-A-2 sec. c-c' : '6-AB2-197 detail 550A; 20-A-73'})` };
        box(w, bx - r, gt - 8 * IN, bz - r, bx + r, top, bz + r, { ...o, hide: true });
        hexNut(w, bx, bz, top, top + nt, af, { ...o, src: `${o.src}; 3/4" heavy hex nut (1 1/4" across flats)` });
        roundBar(w, bx, bz, top + nt, gt + (q.bolt_up ?? P.bolt_up), r, 12, { ...o, src: `${o.src}; its end ${((q.bolt_up ?? P.bolt_up) * 12).toFixed(0)}" over the pier` });
      }
    }
    notes.push(`${TW}: ${data.pipeposts.length} pipe posts' piers and base plates (the posts come with the framing)`);
  }
  // ---------------------------------------------------------------- the rock anchors at the NW / NE corners (R-73), in the rock: built hidden
  for (const a of data.rock ?? []) {
    const n: [number, number] = a.wall === 1 ? [0, -1] : a.wall === 2 ? [1, 0] : a.wall === 3 ? [0, 1] : [-1, 0];
    const b = a.beta * Math.PI / 180;
    for (const [k, sgn] of [['A', 1], ['B', -1]] as [string, number][]) {
      const top: V3 = [a.x + n[0] * a.off * sgn, yOf(238.5), a.z + n[1] * a.off * sgn];
      const d: V3 = [n[0] * sgn * Math.sin(b), -Math.cos(b), n[1] * sgn * Math.sin(b)];
      const u: V3 = [-n[1], 0, n[0]];   // along the wall
      const v: V3 = [u[1] * d[2] - u[2] * d[1], u[2] * d[0] - u[0] * d[2], u[0] * d[1] - u[1] * d[0]];   // u x d: right-handed
      w.solid({ c: [top[0] + d[0] * a.L / 2, top[1] + d[1] * a.L / 2, top[2] + d[2] * a.L / 2], h: [a.hole / 2, a.L / 2, a.hole / 2], axes: [u, d, v],
        mat: CONC, faces: 0, occluder: false, collide: false, tag: `fdn:rockanchor:${a.col}:${k}`, src: `${a.src}; anchor ${k} (${sgn > 0 ? 'outside' : 'inside'}), the grouted hole round its bars, cap El 238'-6" (section A-A)` });
    }
  }
  if (data.rock) notes.push(`${TW}: ${data.rock.length * 2} rock anchors (R-73${tower === 'B' ? ', Tower A\'s columns: the user, "mimic tower 1"' : ''}; in the rock, hidden)`);
  // ---------------------------------------------------------------- Tower B's east wall footings: R-74's hatched rock trenches on the
  // PATH side, filled with concrete to the walls' footings' top, El 242'-0" (8-AB4-6.2 D-D); the walls above come with the B6 level
  for (const e of data.ewf ?? []) {
    ter.excavate(e.x0, e.z0, e.x1, e.z1, yOf(e.bottom), e.src);
    box(w, e.x0, e.bottom, e.z0, e.x1, e.top, e.z1, { mat: CONC, tag: 'fdn:ewf', texel: 1 / 2, src: e.src });
  }
  if (data.ewf) notes.push(`${TW}: ${data.ewf.length} wall footings on the PATH side (R-74's hatched trenches, 8-AB4-6.2 D-D)`);

  // ---------------------------------------------------------------- Tower B's pilaster wall (8-AB4-6.1 A-A): the mini retaining wall in the
  // core between the B6 floor (El 242, west) and the PATH side (east), angled out to the perimeter; each straight run a prism, the
  // runs meeting on the knees' vertical lines (the same section there)
  if (data.retwall) {
    const rw = data.retwall, E = rw.east as [number, number][];
    for (let i = 0; i + 1 < E.length; i++) {
      const [xa, za] = E[i], [xb, zb] = E[i + 1], cos = Math.cos(Math.atan2(zb - za, xb - xa));
      const band = (d0: number, d1: number): P2[] => [[xa, za - d1 / cos], [xb, zb - d1 / cos], [xb, zb - d0 / cos], [xa, za - d0 / cos]];
      const o: Opts = { mat: CONC, tag: 'fdn:retwall', texel: 1 / 2, src: rw.src };
      // the footing stops at the columns' encasements (the wall bears on them there: "at steel col.", A-A)
      const encR = [...layout().enc.map(e => e.full), ...(EPOF()?.kind === 'B' ? [layout().elevBox] : [])];
      const clipBand = (r: R4, d0: number, d1: number): P2[] | null => {
        let poly: P2[] = [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]];
        const L0 = wallLines(d0)[i], L1 = wallLines(d1)[i];
        poly = clip2(poly, L0[0], L0[1]); if (poly.length < 3) return null;
        poly = clip2(poly, [-L1[0][0], -L1[0][1]], -L1[1]); return poly.length < 3 ? null : poly;
      };
      const bbF: R4 = [xa, Math.min(za, zb) - rw.foot_w / cos, xb, Math.max(za, zb)];
      for (const r of rectMinus(bbF, encR)) { const pl = clipBand(r, 0, rw.foot_w); if (pl) prism(w, pl, rw.foot_top - rw.foot_t, rw.foot_top, { ...o, src: `${rw.src}; its footing 3'-0" x 8"` }); }
      const EB = EPOF()?.kind === 'B' ? layout().elevBox : null;
      const spans: [number, number][] = EB && EB[0] < xb && EB[2] > xa && EB[1] < Math.max(za, zb) && EB[3] > Math.min(za, zb) - rw.t / cos
        ? [[xa, EB[0]], [EB[2], xb]] : [[xa, xb]];
      for (const [s0, s1] of spans) if (s1 > s0 + 1e-6) {
        const zz = (x: number) => za + (zb - za) * (x - xa) / (xb - xa);
        prism(w, [[s0, zz(s0) - rw.t / cos], [s1, zz(s1) - rw.t / cos], [s1, zz(s1)], [s0, zz(s0)]], rw.foot_top, rw.top,
          { ...o, mat: WALLC, src: `${rw.src}; the wall, 8", to El 246'-6"${spans.length > 1 ? ' (the FE 50 pit\'s south wall and 803\'s casing take its place there, 8-AB4-4.3 H-H)' : ''}` });
      }
      // under the footing: compacted backfill to the rock (El 239), round the pits (ASSUMED: the section draws filter stone on rock)
      // (within the strip's inside faces: over the strip the footing bears on it)
      const Ii = data.ref - data.half, bb: R4 = [Math.max(xa, -Ii), Math.min(za, zb) - rw.foot_w / cos, Math.min(xb, Ii), Math.max(za, zb)];
      const pitR = data.pits.flatMap(pitRects);
      for (const r of rectMinus(bb, [...pitR, ...encR])) {
        let poly: P2[] = [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]];
        const L = wallLines(0)[i], L2 = wallLines(rw.foot_w)[i];
        poly = clip2(poly, L[0], L[1]); if (poly.length < 3) continue;
        poly = clip2(poly, [-L2[0][0], -L2[0][1]], -L2[1]); if (poly.length < 3) continue;
        prism(w, poly, data.excavation, rw.foot_top - rw.foot_t, { mat: FILL, tag: 'fdn:backfill', texel: 1, faces: FACE.ALL & ~FACE.PZ, src: `${rw.src}; under its footing: compacted backfill on the rock (ASSUMED)` });
      }
    }
    notes.push(`${TW}: the pilaster wall between the B6 floor and the PATH side (8-AB4-6.1, A-B-8, R-74)`);
  }

  // ---------------------------------------------------------------- anchor bolts: 1" A307, the nut on the plate, the rest cast in
  let nb = 0;
  for (const a of data.anchors as { col: string; pts: number[][]; T?: number; L: number; top: number; src: string }[]) {
    const p = data.plates.find(q => q.col === a.col)!;
    const ft = footTop(a.col, p.x, p.z), r = 0.5 * IN, nutT = 63 / 64 * IN, af = 1.625 * IN;
    // the bolt's top: T above the foundation (detail X, the schedule's projection); the intermediate columns' (detail Y): 1" of
    // thread over the nut (ASSUMED: the detail gives the bolt 2'-4" long, 1'-6" below the plate)
    const top = a.T !== undefined ? ft + a.T : p.top + nutT + 1 * IN;
    const bottom = a.T !== undefined ? ft + a.T - a.L : p.top - 18 * IN;
    for (const [x, z] of a.pts) {
      const o = { mat: STEEL, src: `${data.tower === 'B' ? 'data/tower_b/foundations.json' : 'data/tower_a/foundations.json'}: ${a.src}`, tag: `fdn:anchor:${a.col}` };
      box(w, x - r, bottom, z - r, x + r, p.top, z + r, { ...o, hide: true });
      if (top > p.top + nutT + 1e-6) roundBar(w, x, z, p.top + nutT, top, r, 16, o);
      hexNut(w, x, z, p.top, p.top + nutT, af, { ...o, src: `${o.src}; 1" heavy hex nut (1 5/8" across flats)` });
      nb++;
    }
  }
  notes.push(`${TW}: ${nb} anchor bolts (SA-151)`);
  return { notes };
}

// ------------------------------------------------------------------ the plan of what is encased (shared by the ground and the architecture)
interface Enc { col: string; kind: 'plate' | 'grillage'; r: R4; full: R4; bottom: number; pit: (typeof data.pits)[number];
  /** inside Tower B's FE 50 pit: the encasement stops under the pit's slab, at this El */
  capTop?: number;
  /** inside Tower A's foundation wall round the elevator pit (structural, cast round the plates): only the slab's seat above it */
  seatOnly?: boolean }
interface Plan {
  I: number; G: number; O: number; enc: Enc[];
  /** the elevator pit's box (its walls' outside faces) and inside */
  elevBox: R4; elevIn: R4;
  /** the condensate pits' boxes (walls' outside) */
  cpBox: R4[];
  /** the trenches: cells of their plan, v 2 = wall (full height), 1 = channel (floor only) */
  trench: { x0: number; z0: number; x1: number; z1: number; v: number }[];
  trenchOuter: R4[]; chan: R4[];
  /** the pipe posts' piers / plates (squares) */
  pp: R4[];
  /** Tower A: the foundation wall's plan round the elevator pit */
  fdnWall: R4 | null;
}
const LAYOUTS = new Map<FD, Plan>();
/** the plan of what is encased and what is cut into the ground (shared by the ground, the structure and the architecture):
 *  the encasements (8-AB4-2.1): a base plate's 3" beyond the plate (A-A "3" min."), a grillage's 6" beyond its beams all round
 *  (B-B), each within its footing; 703 / 704 / 803's round the elevator pit (8-AB4-4.1); the pits, trenches and the posts' piers. */
function layout(): Plan {
  const cached = LAYOUTS.get(data); if (cached) return cached;
  const R = data.ref, H = data.half, I = R - H, O = R + H, G = R - GB;
  const ep = (EPOF() ?? { inner: [1e6, 1e6, 1e6 + 1, 1e6 + 1], wall: 0 }) as EP, ew = ep.wall;   // none: far off
  const ewl = ep.walls ?? { N: ew, S: ew, W: ew, E: ew };
  const elevIn = q3(ep.inner as R4);
  // Tower B's FE 50 box takes in 703's and 803's casings (its slab runs under them)
  const elevBox: R4 = ep.box ? q3(ep.box as R4) : q3([ep.inner[0] - ewl.W, ep.inner[1] - ewl.N, ep.inner[2] + ewl.E, ep.inner[3] + ewl.S]);   // (rounded once: v2.15.18)
  // Tower A: the foundation wall's box round the elevator pit (its outside faces): no ground inside it, nor encasements
  const FW: R4 | null = ep.fdnwall ? q3([ep.fdnwall.r[0] - ep.fdnwall.t, ep.fdnwall.r[1] - ep.fdnwall.t, ep.fdnwall.r[2] + ep.fdnwall.t, ep.fdnwall.r[3] + ep.fdnwall.t]) : null;
  const cpBox = (data.condpits ?? []).map(c => q3([c.inner[0] - c.wall, c.inner[1] - c.wall, c.inner[2] + c.wall, c.inner[3] + c.wall]));
  // trenches: each segment's outside (inside + 6" walls) and channel, the corners squared by running each segment half a width on
  const T = data.trench ?? { inner_w: 0, wall: 0 }, ho = T.inner_w / 2 + T.wall, hi = T.inner_w / 2;
  const seg = (a: number[], b: number[], h: number, ext: number): R4 => [Math.min(a[0], b[0]) - (a[0] === b[0] ? h : ext), Math.min(a[1], b[1]) - (a[1] === b[1] ? h : ext),
    Math.max(a[0], b[0]) + (a[0] === b[0] ? h : ext), Math.max(a[1], b[1]) + (a[1] === b[1] ? h : ext)];
  const outer: R4[] = [], chan: R4[] = [];
  for (const t of data.trenches ?? []) for (let i = 0; i + 1 < t.path.length; i++) {
    const a = t.path[i], b = t.path[i + 1], last = i + 2 === t.path.length;
    const hw = (t as { w?: number }).w ? (t as { w?: number }).w! / 2 : hi;                          // (v2.15.1: a branch to a pit is 2'-8" wide, SCA-1)
    outer.push(q3(seg(a, b, hw + T.wall, ho)));
    // the channel runs to the trench's dead end's wall (6" short of the outside) and through the joints
    const c = seg(a, b, hw, hi);
    if (last) { if (a[0] === b[0]) { if (b[1] > a[1]) c[3] = b[1] + hi; else c[1] = b[1] - hi; } else { if (b[0] > a[0]) c[2] = b[0] + hi; else c[0] = b[0] - hi; } }
    chan.push(q3(c));
  }
  const all = [...outer, ...chan];
  const bb: R4 = [Math.min(...all.map(r => r[0])), Math.min(...all.map(r => r[1])), Math.max(...all.map(r => r[2])), Math.max(...all.map(r => r[3]))];
  const trench = !all.length ? [] : gridRects(cuts(bb, [...all, ...cpBox], 0), cuts(bb, [...all, ...cpBox], 1), (x, z) => {
    if (cpBox.some(r => inR(r, x, z))) return null;
    if (chan.some(r => inR(r, x, z))) return 1;
    return outer.some(r => inR(r, x, z)) ? 2 : null;
  });
  // the posts' piers, each its own size (14 x 14, 8-AB4-2.3 E-E; 2'-0" x 2'-0", 20-A-73)
  const pp = ((data.pipeposts ?? []) as PPost[]).map(q => { const hp = (q.pier ?? data.pp?.pier ?? 0) / 2; return q3([q.x - hp, q.z - hp, q.x + hp, q.z + hp]); });
  const partOf = (c: string) => { for (const p of data.pits) for (const q of p.parts) if (q.col === c) return { p, q }; return null; };
  const enc: Enc[] = [];
  const clip = (r: R4, q: { x0: number; z0: number; x1: number; z1: number }): R4 => q3([Math.max(r[0], q.x0), Math.max(r[1], q.z0), Math.min(r[2], q.x1), Math.min(r[3], q.z1)]);
  for (const pl of data.plates) {
    if (pl.kind === 'exterior') continue;
    const f = partOf(pl.col); if (!f) continue;
    const m = 3 * IN;
    const r = clip([pl.x - pl.sx / 2 - m, pl.z - pl.sz / 2 - m, pl.x + pl.sx / 2 + m, pl.z + pl.sz / 2 + m], f.q);
    // (Tower A: 703 / 704 / 803 stand in the space round the elevator pit, their plates in its floor: no encasement)
    if (FW && inR(FW, pl.x, pl.z)) continue;
    for (const piece of rectMinus(r, [elevBox])) enc.push({ col: pl.col, kind: 'plate', r: piece, full: r, bottom: f.q.top, pit: f.p });
    // Tower B: under the FE 50 pit's slab (its bottom El 241, the plates' tops) the encasement goes on, to the slab
    if (ep.kind === 'B') {
      const ii = q3([Math.max(r[0], elevBox[0]), Math.max(r[1], elevBox[1]), Math.min(r[2], elevBox[2]), Math.min(r[3], elevBox[3])]);
      if (ii[2] - ii[0] > 1e-6 && ii[3] - ii[1] > 1e-6) enc.push({ col: pl.col, kind: 'plate', r: ii, full: r, bottom: f.q.top, pit: f.p, capTop: ep.floor_top - (ep.floor_t ?? 1) });
    }
  }
  for (const g of data.grillages) {
    const f = partOf(g.col); if (!f) continue;
    const m = 6 * IN, hx = Math.max(g.lower.span, g.upper.len) / 2 + m, hz = Math.max(g.lower.len, g.upper.span) / 2 + m;
    const r = clip([g.x - hx, g.z - hz, g.x + hx, g.z + hz], f.q);
    enc.push({ col: g.col, kind: 'grillage', r, full: r, bottom: f.q.top, pit: f.p });
  }
  const plan = { I, G, O, enc, elevBox, elevIn, cpBox, trench, trenchOuter: outer, chan, pp, fdnWall: FW };
  LAYOUTS.set(data, plan); return plan;
}

/** the width of a pit's opening to its trench */
const mouthW = (c: { trench_x: number }, T: { inner_w: number }) => (c as { mouth_w?: number }).mouth_w ?? T.inner_w;

/** the chamfered outer corners (R-72): clip a plan rectangle by the corner lines; null = nothing left */
function chamferClip(r: R4): P2[] | null {
  const R = data.ref, O = R + data.half;
  let poly: P2[] = [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]];
  for (const [sx, sz] of Object.values(data.chamfer as unknown as Record<string, [number, number]>)) {
    const a: P2 = [sx * O, sz * R], b: P2 = [sx * R, sz * O];
    const side = (u: P2) => (b[0] - a[0]) * (u[1] - a[1]) - (b[1] - a[1]) * (u[0] - a[0]);
    const s0 = Math.sign(side([0, 0]));
    const keep = (u: P2) => Math.sign(side(u)) === s0 || Math.abs(side(u)) < 1e-9;
    const out: P2[] = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length];
      if (keep(p)) out.push(p);
      if (keep(p) !== keep(q)) { const t = side(p) / (side(p) - side(q)); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    }
    poly = out.filter((p, i) => Math.hypot(p[0] - out[(i + 1) % out.length][0], p[1] - out[(i + 1) % out.length][1]) > 1e-9);
    if (poly.length < 3) return null;
  }
  return poly;
}

/**
 * TOWER A — THE FOUNDATIONS' ARCHITECTURAL CONCRETE (v2.1.2; tagged arch:, so the Architectural layer shows or hides it): the
 * concrete that encases the foundation steel and the B6 slab on grade (the user, v2.1).  Built after the steel (it is encased
 * in it: the steel stays, inside; checked as embedded joints).
 *   8-AB4-2.1 A-A  base plate encasement: from the footing to the slab's top El 242'-0", 3" beyond the plate; the 6" slab on a 1 1/2"
 *                  seat round its top.  B-B  grillage encasement: all round the beams, 6" beyond them, the same seat.
 *   8-AB4-2.2      columns 501, 508, 1001, 1008: a casing El 242'-0" to 245'-2" (3'-2"), 1'-2" each side of the column's centre across
 *                  it and 1'-2" beyond its ends (plan; ASSUMED from the scale where not dimensioned).
 *   8-AB4-2.3 D-D  the grade beam at the foot of the exterior columns: 4'-3" each side of the column line (SCA-1; D-D: 4'-0" min.),
 *                  top El 242'-0", on the strip footing (D-D draws it down to the foundation round the plates and their grout),
 *                  the struts and braces' feet in it.
 *   SCA-1          the slab: 6" on the filter stone, top El 242'-0", steel trowel finish, round the pits and trenches (their walls to
 *                  its top) and the pipe posts' plates.
 */
export function buildFoundationsArch(w0: World, tower: 'A' | 'B' = 'A'): { notes: string[] } {
  data = tower === 'B' ? dataB : (dataA as FD);
  const w = tower === 'B' ? framedWorld(w0, TOWER_B_FRAME) : w0, TW = `Tower ${tower}`;
  const notes: string[] = [];
  const { enc, elevBox, elevIn, chan, fdnWall } = layout();
  const top = FDN.slabTop, under = FDN.stoneTop;
  const put = (rs: R4[], e0: number, e1: number, o: Opts) => { for (const r of rs) box(w, r[0], e0, r[1], r[2], e1, r[3], o); };
  // Tower B's PATH side (east of the pilaster wall): the encasements rise to its floor, El 245'-0" (8-AB4-2.7 Q-Q, R-R; 2.4 G-G)
  const EAST = { under: 245 - 0.5, top: 245 };
  const isEast = (r: R4) => !!data.retwall && eastOfWall((r[0] + r[2]) / 2, (r[1] + r[3]) / 2);
  // ---------------------------------------------------------------- encasements
  const plates = new Map(data.plates.map(p => [p.col, p]));
  const grills = new Map(data.grillages.map(g => [g.col, g]));
  // Tower B: every encasement rises to El 241'-6" (the slab's and the pilaster wall's bottom); above, west of the wall the slab's seat
  // to El 242, east of it on to the PATH side's floor El 245 (8-AB4-2.7); none where the wall stands on it (A-A: the wall bears on it)
  const rw = data.retwall;
  const poly4 = (r: R4): P2[] => [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]];
  const eastPart = (r: R4): P2[] | null => {
    const E = rw!.east as [number, number][], cx = (r[0] + r[2]) / 2;
    let k = 0; while (k + 2 < E.length && cx > E[k + 1][0]) k++;
    const [nn, c] = wallLines(0)[k], pl = clip2(poly4(r), [-nn[0], -nn[1]], -c);
    return pl.length < 3 ? null : pl;
  };
  const putP = (pl: P2[] | null, e0: number, e1: number, o: Opts) => {
    if (!pl || e1 <= e0 + 1e-6) return;
    const xs = pl.map(p => p[0]), zs = pl.map(p => p[1]), r: R4 = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    if (r[2] - r[0] < 0.005 || r[3] - r[1] < 0.005) return;
    const rect = pl.length === 4 && pl.every(([x, z]) => (Math.abs(x - r[0]) < 1e-9 || Math.abs(x - r[2]) < 1e-9) && (Math.abs(z - r[1]) < 1e-9 || Math.abs(z - r[3]) < 1e-9));
    if (rect) box(w, r[0], e0, r[1], r[2], e1, r[3], o); else prism(w, pl, e0, e1, { ...o, faces: FACE.ALL & ~FACE.PZ });
  };
  for (const e of enc) {
    const o: Opts = { mat: CONC, tag: `arch:fdn:enc:${e.col}`, texel: 1 / 2, src: '' };
    const U = e.capTop ?? under;
    const where = e.capTop !== undefined ? `to the FE 50 pit's slab, El ${e.capTop.toFixed(2)} (8-AB4-4.2)`
      : !rw ? 'to El 241\'-6", the finish floor over it (the user, v2.6.9)'
      : 'to El 241\'-6", the finish floor over it; east of the pilaster wall to the PATH side\'s floor El 245\'-0" (8-AB4-2.7 Q-Q, R-R)';
    if (e.seatOnly) {
      continue;   // in the foundation wall round Tower A's elevator pit (structural)
    } else if (e.kind === 'plate') {
      const p = plates.get(e.col)!, fp: R4 = [p.x - p.sx / 2, p.z - p.sz / 2, p.x + p.sx / 2, p.z + p.sz / 2];
      o.src = `8-AB4-2.1 section A-A: base plate encasement for ${e.col} (3" beyond the plate, ${where})`;
      put(rectMinus(e.r, [fp]), e.bottom, p.top, o);
      if (U > p.top + 1e-6) put([e.r], p.top, U, o);
    } else {
      const g = grills.get(e.col)!, up = SH[g.upper.shape], lo = SH[g.lower.shape];
      const ePl = g.top - g.plate.t * IN, eUp = ePl - up.d * IN, eLo = eUp - lo.d * IN, gU = Math.max(U, g.top);
      o.src = `8-AB4-2.1 section B-B: grillage encasement for ${e.col} (all round the beams, 6" beyond them, ${where})`;
      // v2.4.6 (B6 checked again): the concrete fills between the beams of each tier, cut round each beam's own section (its flanges at
      // their full width over their thickness and the fillets, its web between): v2.1.2 - v2.4.5 stopped at each tier's outline, every
      // beam's inner faces bare in a void (the bare-steel audit).  The grout under the lower tier fills its outline.
      const lowRect: R4 = [g.x - g.lower.span / 2, g.z - g.lower.len / 2, g.x + g.lower.span / 2, g.z + g.lower.len / 2];
      if (eLo > e.bottom + 1e-6) put(rectMinus(e.r, [lowRect]), e.bottom, eLo, o);
      const tier = (sh: Shape, n: number, span: number, along: 'x' | 'z', len: number, e0: number) => {
        const pos: number[] = [];
        for (let i = 0; i < n; i++) pos.push((along === 'z' ? g.x : g.z) - span / 2 + sh.bf * IN / 2 + (i * (span - sh.bf * IN)) / (n - 1));
        const amid = (sh.tw / 2 + sh.bf / 2) / 2, t0 = (sh.kind === 'I' ? sh.tf + (amid - sh.tw / 2) / 6 : sh.tf) * IN;
        const fz = t0 + Math.max(0, sh.k * IN - t0), d = sh.d * IN;
        const holes = (wd: number): R4[] => pos.map(c => along === 'z' ? [c - wd / 2, g.z - len / 2, c + wd / 2, g.z + len / 2] as R4 : [g.x - len / 2, c - wd / 2, g.x + len / 2, c + wd / 2] as R4);
        put(rectMinus(e.r, holes(sh.bf * IN)), e0, e0 + fz, o);
        put(rectMinus(e.r, holes(sh.tw * IN)), e0 + fz, e0 + d - fz, o);
        put(rectMinus(e.r, holes(sh.bf * IN)), e0 + d - fz, e0 + d, o);
      };
      tier(lo, g.lower.n, g.lower.span, 'z', g.lower.len, eLo);
      tier(up, g.upper.n, g.upper.span, 'x', g.upper.len, eUp);
      put(rectMinus(e.r, [[g.x - g.plate.sx / 2, g.z - g.plate.sz / 2, g.x + g.plate.sx / 2, g.z + g.plate.sz / 2]]), ePl, g.top, o);
      if (gU > g.top + 1e-6) put([e.r], g.top, gU, o);
    }
    if (e.capTop !== undefined) continue;
    // v2.6.9 (the user: "the finish floor should be consistent everywhere.  the tops of the foundation encasements should stop under the traditional floor
    // slab"): no seat through the slab any more (8-AB4-2.1 A-A draws the slab on a 1 1/2" seat round the encasement's top)
    if (!rw) continue;
    // Tower B: east of the wall no slab is built (the user): the encasement goes up whole to El 245 (8-AB4-2.7 note 1: "concrete may be cast up
    // to this line")
    const base = Math.max(under, e.kind === 'grillage' ? grills.get(e.col)!.top : plates.get(e.col)!.top);
    if (base < EAST.top) putP(eastPart(e.r), base, EAST.top, o);
  }
  notes.push(`${TW}: ${enc.length} base plate and grillage encasements (8-AB4-2.1${tower === 'B' ? ', 2.7' : ''}, architectural)`);
  // ---------------------------------------------------------------- column casings (8-AB4-2.2): 501, 508, 1001, 1008 (Tower B: 501 and 508,
  // west; 1001 / 1008 stand in the PATH side's encasements to El 245); Tower B's FE 50: 703 / 803 in its west wall (8-AB4-4.2)
  const colTag = tower === 'B' ? 'col:towerB:core' : 'col:core';
  const [CXB, CZB] = colsB.centre as [number, number];
  for (const c of tower === 'B' ? ['501', '508'] : ['501', '508', '1001', '1008']) {
    const ss = tagged(w0, colTag).filter(s => s.tag.startsWith(`${colTag}:${c}:`) || s.tag === `${colTag}:${c}`);
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const s of ss) {
      const b = solidAABB(s); if (b.max[1] < yOf(244) || b.min[1] > yOf(244)) continue;
      // in the tower's frame (Tower B: xA = cz - z, zA = x - cx)
      const [a0, a1, c0, c1] = tower === 'B' ? [CZB - b.max[2], CZB - b.min[2], b.min[0] - CXB, b.max[0] - CXB] : [b.min[0], b.max[0], b.min[2], b.max[2]];
      x0 = Math.min(x0, a0); x1 = Math.max(x1, a1); z0 = Math.min(z0, c0); z1 = Math.max(z1, c1);
    }
    if (!isFinite(x0)) throw new Error(`column ${c} not found for its casing`);
    const g = grills.get(c)!, m = 14 * IN, alongX = x1 - x0 > z1 - z0;
    const r: R4 = alongX ? [x0 - m, g.z - m, x1 + m, g.z + m] : [g.x - m, z0 - m, g.x + m, z1 + m];
    box(w, r[0], top, r[1], r[2], 245 + 2 * IN, r[3], { mat: CONC, tag: `arch:fdn:casing:${c}`, texel: 1 / 2,
      src: `8-AB4-2.2${tower === 'B' ? ' (Tower A\'s, ASSUMED for Tower B)' : ''}: concrete casing round column ${c}, El 242'-0" to 245'-2", 1'-2" each side of its centre and 1'-2" beyond its ends (plan, scaled)` });
  }
  const ep = EPOF();
  if (ep?.casings) for (const [c, rr] of Object.entries(ep.casings)) {
    const r = q3(rr as R4);
    box(w, r[0], ep.floor_top, r[1], r[2], tower === 'B' ? ep.top : under, r[3], { mat: CONC, tag: `arch:fdn:casing:${c}`, texel: 1 / 2,
      src: `${ep.src}: the casing round ${c} in the pit's west wall (W.W.F. all round, 8-AB1-6), 118'-5 1/2" .. 116'-8 1/2", El ${ep.floor_top.toFixed(0)}'-0" to ${ep.top.toFixed(0)}'-0"` });
  }
  // ---------------------------------------------------------------- the grade beam (8-AB4-2.3 D-D; Tower B's PATH side 2.4 F-F, 2.6 K)
  const R = data.ref, H = data.half, Iw = R - H, inner: R4 = [-(R - GB), -(R - GB), R - GB, R - GB];
  const extHoles: R4[] = data.plates.filter(p => p.kind === 'exterior').map(p => [p.x - p.sx / 2, p.z - p.sz / 2, p.x + p.sx / 2, p.z + p.sz / 2]);
  const extTop = Math.max(...data.plates.filter(p => p.kind === 'exterior').map(p => p.top));
  const gb = data.gradebeam;
  let ng = 0;
  // (v2.1.16: hp, half-planes the piece is clipped to: the carried pilaster wall's faces)
  const layer = (rs: R4[], e0: number, e1: number, o: Opts, cut?: [number, number, number], hp: [P2, number][] = []) => {
    for (const r of rs) {
      if (r[2] - r[0] < 1e-6 || r[3] - r[1] < 1e-6) continue;
      let poly = chamferClip(r); if (!poly) continue;
      for (const [nn, cc] of hp) { poly = clip2(poly, nn, cc); if (poly.length < 3) break; }
      if (poly.length < 3) continue;
      const xs = poly.map(p => p[0]), zz = poly.map(p => p[1]);
      if (Math.max(...xs) - Math.min(...xs) < 0.005 || Math.max(...zz) - Math.min(...zz) < 0.005) continue;
      const isRect = poly.length === 4 && poly.every(([x, z]) => (Math.abs(x - r[0]) < 1e-9 || Math.abs(x - r[2]) < 1e-9) && (Math.abs(z - r[1]) < 1e-9 || Math.abs(z - r[3]) < 1e-9));
      if (cut) {
        // a sloping top: El e0 at z = cut[0] rising to cut[2] at z = cut[1] (a cut plane in the box's own frame); the half-planes as
        // vertical cut planes
        const b: R4 = [Math.min(...xs), Math.min(...zz), Math.max(...xs), Math.max(...zz)];
        const [za, zb, eb] = cut, c: V3 = [(b[0] + b[2]) / 2, yOf((e0 + e1) / 2), (b[1] + b[3]) / 2], sl = (eb - FDN.slabTop) / (zb - za);
        if (!isRect && !hp.length) throw new Error('a sloping grade beam piece at a chamfer');
        const vc = hp.map(([nn, cc]) => [nn[0], 0, nn[1], cc - nn[0] * c[0] - nn[1] * c[2]] as [number, number, number, number]);
        w.solid({ c, h: [(b[2] - b[0]) / 2, (e1 - e0) / 2, (b[3] - b[1]) / 2], mat: o.mat, src: o.src, tag: o.tag, texel: o.texel,
          cuts: [[0, 1, -sl, yOf(FDN.slabTop) - sl * za - c[1] + sl * c[2]], ...vc] });
      } else if (isRect) box(w, r[0], e0, r[1], r[2], e1, r[3], o);
      else prism(w, poly, e0, e1, o);
      ng++;
    }
  };
  const clipR = (r: R4, q: R4): R4 => [Math.max(r[0], q[0]), Math.max(r[1], q[1]), Math.min(r[2], q[2]), Math.min(r[3], q[3])];
  for (const q of data.strip) {
    const S: R4 = [q.x0, q.z0, q.x1, q.z1];
    const oD: Opts = { mat: CONC, tag: 'arch:fdn:gradebeam', texel: 1 / 2,
      src: `8-AB4-2.3 section D-D: the grade beam at the foot of the exterior columns, 4'-3" each side of the column line (SCA-1), on the strip footing (top El ${q.top.toFixed(2)}) to El 242'-0", round the base plates and their grout` };
    // v2.6.9: the finish floor runs on over the grade beam (Tower A's with the slab, below; here Tower B's)
    const oF: Opts = { ...oD, mat: SLAB, tag: 'arch:fdn:slab', texel: 1, src: 'SCA-1: the B6 slab\'s steel trowel finish carried over the grade beam, 6", top El 242\'-0" (the user, v2.6.9)' };
    const west = (r: R4) => {   // D-D: 4'-3" each side of the line, to the slab
      const base = clipR(r, [-(R + GB), -(R + GB), R + GB, R + GB]);
      for (const piece of rectMinus(base, [inner])) { layer(rectMinus(piece, extHoles), q.top, extTop, oD); layer([piece], extTop, under, oD); if (gb) layer([piece], under, top, oF); }
    };
    if (!gb) { west(S); continue; }
    const oE: Opts = { ...oD, src: `${gb.src_east}; across the strip's rock trench (top El ${q.top.toFixed(2)}), round the base plates` };
    const eastPart = (r: R4, hp: [P2, number][] = [], lower: R4 = r) => {   // F-F: the strip's trench filled to El 243'-6", the upstand along the column lines to El 246'-0"
      layer(rectMinus(lower, extHoles), q.top, extTop, oE); layer([r], extTop, gb.east_top, oE, undefined, hp);
      const u = gb.up_half, cx = (r[0] + r[2]) / 2, cz = (r[1] + r[3]) / 2;
      // the corners (A-B-8): the upstand wraps the world's SE one (Tower A's frame: -x, +z), stops short of the NE one (+x, +z)
      const corner = Math.abs(cx) > Iw && cz > Iw ? (cx < 0 ? 'SE' : 'NE') : '';
      if (corner && (gb.corners?.[corner] ?? 'wrap') === 'open') return;
      const sq: R4 = [-(R + u), -(R + u), R + u, R + u], bands: R4[] = [];
      const add = (q: R4) => { const c = clipR(clipR(r, q), sq); if (c[2] > c[0] + 1e-6 && c[3] > c[1] + 1e-6) bands.push(...rectMinus(c, bands)); };
      if (cz > Iw) add([-1e6, R - u, 1e6, R + u]);                        // the 300 wall (Tower A's south line)
      for (const sx of [-1, 1]) if (sx * cx > Iw) add([sx * R - u, -1e6, sx * R + u, 1e6]);
      // (v2.1.9: not where the PATH tracks cross the perimeter, path_floor.json)
      // (v2.1.16: between the tracks only a block round each column; none in the vestibule at Stair K-7: the user, A-B-19)
      const cor = tower === 'B' ? [...pathCorridors(), ...pathCurbs().fill, ...(PF.vest?.clear ?? []).map(q => q as R4)] : [];
      layer(bands.flatMap(b => rectMinus(b, cor)), gb.east_top, gb.up_top, { ...oE, src: `${gb.src_east}; the upstand, 1'-7" each side of the steel${corner ? ' (A-B-8: round the corner)' : ''}` }, undefined, hp);
    };
    const cz = (q.z0 + q.z1) / 2, cx = (q.x0 + q.x1) / 2;
    if (cz < -Iw) { west(S); continue; }          // the 100 wall: the B6 side
    if (cz > Iw) { eastPart(S); continue; }       // the 300 wall and its corners: the PATH side
    // the 200 / 400 walls: D-D, then K (sloping over slope_len), then F-F east of where the pilaster wall meets them
    const ze = cx > 0 ? gb.z_end.N : gb.z_end.S, zs = ze - gb.slope_len;
    const pw: R4 = [q.x0, q.z0, q.x1, Math.min(q.z1, zs)], ps: R4 = [q.x0, Math.max(q.z0, zs), q.x1, Math.min(q.z1, ze)], pe: R4 = [q.x0, Math.max(q.z0, ze), q.x1, q.z1];
    if (pw[3] > pw[1] + 1e-6) west(pw);
    const WE = tower === 'B' ? wallEnd(Math.sign(cx)) : null;
    if (WE) {
      // v2.1.16 (the user): the pilaster wall carried on across the grade beam to the foundation's edge; the slope K from where it was
      // to the wall's west face (its end follows the angled wall, not a square line), F-F from the wall's east face; under them the
      // strip's fill as before (split at the old line), the wall between from the fill's top to the pilaster wall's top
      const hW = westOfEnd(WE), hE = eastOfEnd(WE), zf = [WE.zE(q.x0), WE.zE(q.x1)];
      const zWmax = Math.max(...zf), zEmin = Math.min(...zf) - WE.t * 2;
      const oK: Opts = { ...oD, src: `${gb.src_slope}; to the pilaster wall carried across (the user, v2.1.16)` };
      const psW: R4 = [q.x0, Math.max(q.z0, zs), q.x1, Math.min(q.z1, zWmax)];
      if (ps[3] > ps[1] + 1e-6) for (const piece of rectMinus(clipR(ps, [-(R + GB), -1e6, R + GB, 1e6]), [inner])) layer(rectMinus(piece, extHoles), q.top, extTop, oK);
      if (psW[3] > psW[1] + 1e-6) for (const piece of rectMinus(clipR(psW, [-(R + GB), -1e6, R + GB, 1e6]), [inner])) layer([piece], extTop, gb.east_top, oK, [zs, ze, gb.east_top], [hW]);
      const peE: R4 = [q.x0, Math.max(q.z0, zEmin), q.x1, q.z1];
      if (pe[3] > pe[1] + 1e-6) eastPart(peE, [hE], pe);
      // the wall: between its faces, over the strip's width
      const x0 = Math.max(q.x0, WE.x0), x1 = Math.min(q.x1, WE.x1);
      if (x1 > x0 + 1e-6) {
        let band: P2[] = [[x0, Math.max(q.z0, zEmin - 2)], [x1, Math.max(q.z0, zEmin - 2)], [x1, Math.min(q.z1, zWmax + 2)], [x0, Math.min(q.z1, zWmax + 2)]];   // (this strip piece's own length)
        band = clip2(band, WE.n, WE.c0); band = clip2(band, [-hW[0][0], -hW[0][1]], -hW[1]);   // c0 - t <= n · p <= c0
        if (band.length >= 3) prism(w, band, extTop, data.retwall!.top, { mat: WALLC, tag: 'arch:fdn:gradebeam:wall', texel: 1 / 2,
          src: `${data.retwall!.src}; its end run carried on across the grade beam to the foundation's edge, from the strip's fill to El 246'-6" (the user, v2.1.16: to see where the slope and the encasements start and end)` });
      }
    } else {
      if (ps[3] > ps[1] + 1e-6) {
        const oK: Opts = { ...oD, src: gb.src_slope };
        const base = clipR(ps, [-(R + GB), -1e6, R + GB, 1e6]);
        for (const piece of rectMinus(base, [inner])) { layer(rectMinus(piece, extHoles), q.top, extTop, oK); layer([piece], extTop, gb.east_top, oK, [zs, ze, gb.east_top]); }
      }
      // F-F: within the strip's inside 7" (inside the grade beam's D-D face) it starts where the wall's east face crosses the strip's face
      const zeI = (cx > 0 ? gb.z_endI?.N : gb.z_endI?.S) ?? ze, inF = cx > 0 ? R - GB : -(R - GB);
      if (pe[3] > pe[1] + 1e-6) {
        const strip7: R4 = cx > 0 ? [pe[0], pe[1], Math.min(pe[2], inF), pe[3]] : [Math.max(pe[0], inF), pe[1], pe[2], pe[3]];
        for (const r of rectMinus(pe, [[strip7[0], -1e6, strip7[2], Math.max(pe[1], zeI)]])) eastPart(r);
      }
    }
  }
  notes.push(`${TW}: the grade beam (8-AB4-2.3 D-D${gb ? '; the PATH side 2.4 F-F, 2.6 K' : ''}, architectural) in ${ng} pieces`);
  // ---------------------------------------------------------------- the B6 slab on grade (Tower B: west of the pilaster wall only)
  // v2.6.9 (the user): one floor over everything: the encasements, the pits' and trenches' walls and (Tower A) the grade beam end under
  // it; only the real openings are cut: the pits' insides, the trenches' channels, Tower B's FE 50 pit (its own slab at El 242)
  const ep2 = EPOF(), pits = (data.condpits ?? []).map(c => q3(c.inner as R4)), T = data.trench;
  // the trenches' channels and their mouths through the pits' walls, to the pits' inner faces
  const C: R4[] = T ? [...chan, ...(data.condpits ?? []).map((c, k) => { const hi = mouthW(c, T) / 2; return q3(c.side === 'S' ? [c.trench_x - hi, pits[k][3], c.trench_x + hi, pits[k][3] + c.wall + 0.5] : [c.trench_x - hi, pits[k][1] - c.wall - 0.5, c.trench_x + hi, pits[k][1]]); })] : [];
  const AE = 2 * IN, AT = 0.25 * IN;                               // the edge angle's leg on the floor and its thickness
  const grow = (r: R4, d: number): R4 => [r[0] - d, r[1] - d, r[2] + d, r[3] + d];
  // (v2.7.12: Tower A's pit is any but 'B', as everywhere else here; its data names no kind, so 'A' here was never met and the slab stopped at
  // the walls' outer faces and round 703's and 803's casings: the walls' tops 6" ledges, 703 in a 6" hole, the corner's two pieces standing alone)
  const pitOpen: R4[] = ep2 && ep2.kind !== 'B' && ep2.notch ? rectMinus(elevIn, [q3(ep2.notch as R4)]) : ep2 ? [elevBox, ...Object.values(ep2.casings ?? {}).map(r => q3(r as R4))] : [];
  // (v2.10.8: the posts' piers and their grout come up through the slab to its top: 6-AB2-197 detail 550A, 20-A-2, 20-A-73)
  const posts: R4[] = ((data.pipeposts ?? []) as PPost[]).filter(q => Math.abs((q.top ?? data.pp.top) - (q.plate_t ?? data.pp.plate_t) - FDN.slabTop) < 1e-3)
    .map(q => { const hp = (q.pier ?? data.pp.pier) / 2; return [q.x - hp, q.z - hp, q.x + hp, q.z + hp] as R4; });
  // (v2.15.8: and F.E. 50's sill, A-AB-240 N: the saddle on its curb, src/building/fe50.ts)
  const holes: R4[] = [...pitOpen, ...pits, ...C.map(r => grow(r, AE)), ...posts, ...(tower === 'A' && ep2 ? FE50.sills : [])];
  const dom: R4 = tower === 'A' ? [-(R + GB), -(R + GB), R + GB, R + GB] : inner;
  // (split at Tower A's foundation wall box round the elevator pit: inside it the slab's underside is seen, v2.1.9)
  const slab = rectMinus(dom, holes.map(q3)).flatMap(r => {
    if (!fdnWall) return [r];
    const c: R4 = [Math.max(r[0], fdnWall[0]), Math.max(r[1], fdnWall[1]), Math.min(r[2], fdnWall[2]), Math.min(r[3], fdnWall[3])];
    return c[2] - c[0] > 1e-6 && c[3] - c[1] > 1e-6 ? [...rectMinus(r, [fdnWall]), c] : [r];
  });
  const so: Opts = { mat: SLAB, tag: 'arch:fdn:slab', texel: 1, faces: FACE.ALL & ~FACE.NY,
    src: `SCA-1: the B6 slab on grade, 6" on the filter stone, top El 242'-0" (note 1), steel trowel finish, over the encasements, the pits' and trenches' walls and the grade beam (the user, v2.6.9); the elevator pit, the condensate pits and the trenches open${tower === 'B' ? '; west of the pilaster wall' : ''}` };
  if (tower === 'A' && ep2?.chamfer) {   // the pit's inside NW corner, 4" x 4" (detail A), carried up in the slab: whole (v2.7.12: the slab runs
    // over 703's casing, so no longer cut round it, as the wall's chamfer below is)
    const c = ep2.chamfer;
    prism(w, [[elevIn[0], elevIn[1]], [elevIn[0] + c, elevIn[1]], [elevIn[0], elevIn[1] + c]], under, top, so);
  }
  if (C.length) trenchCovers(w, C, pits, AE, AT, so, notes, TW);
  let ns = 0;
  const westOf = data.retwall ? wallLines(data.retwall.t) : [];
  for (const r of slab) {
    let poly: P2[] = tower === 'A' ? chamferClip(r) ?? [] : [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]];
    if (poly.length < 3) continue;
    for (const [nn, c] of westOf) { poly = clip2(poly, nn, c); if (poly.length < 3) break; }
    if (poly.length < 3) continue;
    if (r[2] - r[0] < 0.005 || r[3] - r[1] < 0.005) continue;
    const rect = poly.length === 4 && poly.every(([x, z]) => (Math.abs(x - r[0]) < 1e-9 || Math.abs(x - r[2]) < 1e-9) && (Math.abs(z - r[1]) < 1e-9 || Math.abs(z - r[3]) < 1e-9));
    // (Tower A, v2.1.9: over the open space round the elevator pit its underside is seen)
    const over = !!fdnWall && r[0] >= fdnWall[0] - 1e-6 && r[2] <= fdnWall[2] + 1e-6 && r[1] >= fdnWall[1] - 1e-6 && r[3] <= fdnWall[3] + 1e-6;
    if (rect) box(w, r[0], under, r[1], r[2], top, r[3], over ? { ...so, faces: FACE.ALL } : so); else prism(w, poly, under, top, { ...so, faces: over ? FACE.ALL : FACE.ALL & ~FACE.PZ });
    ns++;
  }
  notes.push(`${TW}: the B6 slab on grade, El 242'-0", ${ns} pieces (SCA-1, architectural)`);
  return { notes };
}

/**
 * THE CONDENSATE TRENCHES' COVERS (v2.6.9; A-AB-238 details N, N1, N2 and "Plan of condensate pit", the user's clips): checkered steel plate flush with the
 * finish floor over every trench, running through to the pit's edge under the rail.
 *   N   a continuous edge angle L3 x 2 x 1/4 on both edges, the 2" leg flush in the floor, the 3" leg down the trench's face (its anchor straps, 2'-0" o.c.,
 *       are cast in: not built); under the plate along each edge a continuous L1 1/2 x 1 1/2 x 1/4 with a neoprene gasket (3/16" by scale) on it;
 *       "T" supports 4'-0" o.c. under the plates' joints (2" x 1 1/2" x 1/4", scaled).  The plate 1/4" (scaled: the sheet gives no figure)
 *   N1  where the pit's branch meets the trench: two L1 1/2 back to back under the joint.  N2  at the pit: an L1 1/2 along the plate's end
 */
function trenchCovers(w: World, C: R4[], pits: R4[], AE: number, AT: number, slab: Opts, notes: string[], TW: string) {
  const top = FDN.slabTop, under = FDN.stoneTop, PT = 0.25 * IN, GK = 3 / 16 * IN, LG = 1.5 * IN, EV = 3 * IN, pt = top - PT - GK, GAP = IN / 8;
  const S = (x: string) => `A-AB-238 ${x}`, st: Opts = { mat: 'steel', tag: 'arch:fdn:cover:angle', texel: 1 / 4, src: '' };
  const inC = (x: number, z: number) => C.some(r => inR(r, x, z)) && !pits.some(r => inR(r, x, z)), inPit = (x: number, z: number) => pits.some(r => inR(r, x, z));
  const bb: R4 = [Math.min(...C.map(r => r[0])) - 1, Math.min(...C.map(r => r[1])) - 1, Math.max(...C.map(r => r[2])) + 1, Math.max(...C.map(r => r[3])) + 1];
  const lines = (ds: number[]) => [...C, ...pits].flatMap(r => ds.map(d => [r[0] - d, r[1] - d, r[2] + d, r[3] + d] as R4));
  const near = (x: number, z: number, d: number, f: (x: number, z: number) => boolean) => [[d, 0], [-d, 0], [0, d], [0, -d], [d, d], [d, -d], [-d, d], [-d, -d]].some(([a, b]) => f(x + a, z + b));
  const e = 1e-4;
  // the edge: outside the channel, 1/4" the leg down its face, on to 2" the leg in the floor; the slab's concrete under both
  const L1 = lines([0, AT, AE]);
  for (const c of gridRects(cuts(bb, L1, 0), cuts(bb, L1, 1), (x, z) => inC(x, z) || inPit(x, z) ? null : near(x, z, AT - e, inC) ? 1 : near(x, z, AE - e, inC) ? 2 : null)) {
    const eb = c.v === 1 ? top - EV : top - AT;
    box(w, c.x0, eb, c.z0, c.x1, top, c.z1, { ...st, src: S('detail N: the continuous edge angle L3 x 2 x 1/4, flush in the floor') });
    box(w, c.x0, under, c.z0, c.x1, eb, c.z1, { ...slab, src: `${slab.src}; under the trench cover's edge angle` });
  }
  // the support under the plate's edges: inside the channel (and along the plate's end at the pit)
  const L2 = lines([0, -AT, -LG]), out = (x: number, z: number) => !inC(x, z);
  for (const c of gridRects(cuts(bb, L2, 0), cuts(bb, L2, 1), (x, z) => !inC(x, z) ? null : near(x, z, AT - e, out) ? 1 : near(x, z, LG - e, out) ? 2 : null)) {
    box(w, c.x0, c.v === 1 ? pt - LG : pt - AT, c.z0, c.x1, pt, c.z1, { ...st, src: S('details N, N2: the continuous L1 1/2 x 1 1/2 x 1/4 under the cover plate\'s edge') });
    box(w, c.x0, pt, c.z0, c.x1, pt + GK, c.z1, { ...st, mat: 'black_paint', tag: 'arch:fdn:cover:gasket', src: S('details N, N2: neoprene gasket (3/16" by scale)') });
  }
  // the runs: the long trenches first, whole; the branches and returns between them
  const order = [...C].sort((a, b) => Math.max(b[2] - b[0], b[3] - b[1]) - Math.max(a[2] - a[0], a[3] - a[1])), done: R4[] = [];
  let np = 0; const seen = new Set<string>();
  const support = (ax: 0 | 1, at: number, c0: number, c1: number, pair: boolean) => {   // across the channel at `at`
    const key = `${ax} ${at.toFixed(3)} ${c0.toFixed(2)}`; if (seen.has(key)) return; seen.add(key);   // (a joint between two runs: once)
    const hw = pair ? LG : IN, sw = pair ? AT : AT / 2, a = c0 + LG, b = c1 - LG; if (b - a < 0.2) return;
    const bx = (h: number, e0: number, e1: number, o: Opts) => ax === 0 ? box(w, at - h, e0, a, at + h, e1, b, o) : box(w, a, e0, at - h, b, e1, at + h, o);
    const what = S(pair ? 'detail N1: two L1 1/2 x 1 1/2 x 1/4 back to back under the joint where the trenches meet' : 'detail N: "T" support, 4\'-0" o.c., under the plates\' joint (2" x 1 1/2" x 1/4", scaled)');
    bx(hw, pt - AT, pt, { ...st, src: what }); bx(sw, pt - LG, pt - AT, { ...st, src: what });
    bx(hw, pt, pt + GK, { ...st, mat: 'black_paint', tag: 'arch:fdn:cover:gasket', src: S('detail N: neoprene gasket (3/16" by scale)') });
  };
  for (const r0 of order) for (const r of rectMinus(r0, [...done, ...pits].map(q3))) {
    if (r[2] - r[0] < 0.1 || r[3] - r[1] < 0.1) continue;
    const ax: 0 | 1 = r[2] - r[0] >= r[3] - r[1] ? 0 : 1, a0 = r[ax], a1 = r[ax + 2], c0 = r[1 - ax], c1 = r[3 - ax], cm = (c0 + c1) / 2, L = a1 - a0;
    const at = (a: number, c: number): [number, number] => ax === 0 ? [a, c] : [c, a];
    const open0 = inC(...at(a0 - 0.02, cm)), open1 = inC(...at(a1 + 0.02, cm));
    let n = Math.max(1, Math.ceil(L / 4 - 1e-6)), sp = 4; if (n > 1 && L - 4 * (n - 1) < 1) { n--; sp = L / n; }
    const from1 = open1 && !open0, side = (j: number) => [c0 - 0.02, c1 + 0.02].some(c => [-LG, 0, LG].some(d => inC(...at(j + d, c))));
    let js = Array.from({ length: n - 1 }, (_, i) => from1 ? a1 - (i + 1) * sp : a0 + (i + 1) * sp).sort((p, q) => p - q);
    // a joint never falls where a branch opens on the side (nothing for the support to stand on there): it then steps back to the branch's edge, the plates
    // 4'-0" or less (v2.15.1: the runs stand where SCA-1's strings put them, with three branches on the south one)
    if (js.some(side)) {
      js = [];
      for (let j = a0 + 4; a1 - j > 0.5; j += 4) { while (side(j)) j -= 1 / 12; if (j - (js.at(-1) ?? a0) < 1) throw new Error(`trench cover: no joint near ${j.toFixed(2)}`); js.push(j); }
      const k = js.length - 1; if (a1 - js[k] < 1 && !side(js[k] - 1)) js[k] -= 1;
    }
    const ed = [a0, ...js, a1];
    for (let i = 0; i + 1 < ed.length; i++) {
      const p = ed[i] + (i === 0 ? open0 ? GAP / 2 : GAP : GAP / 2), q = ed[i + 1] - (i + 2 === ed.length ? open1 ? GAP / 2 : GAP : GAP / 2);
      const [x0, z0] = at(p, c0 + GAP), [x1, z1] = at(q, c1 - GAP);
      box(w, x0, top - PT, z0, x1, top, z1, { mat: 'checker_plate', tag: 'arch:fdn:cover:plate', texel: 1 / 2, src: S('detail N: "checkered stl. pl." trench cover, flush with the finish floor (1/4", scaled)') });
      np++;
    }
    for (const j of js) support(ax, j, c0, c1, false);
    if (open0) support(ax, a0, c0, c1, true); if (open1) support(ax, a1, c0, c1, true);
    done.push(r);
  }
  notes.push(`${TW}: checkered plate covers over the condensate trenches, ${np} plates (A-AB-238)`);
}

// =================================================================================================================================
// TOWER B — THE PATH SIDE'S FLOOR (v2.1.9): east of the core's mini retaining wall, inside the footprint (about 5 ft out where the
// tracks leave it).  Data: data/tower_b/path_floor.json (tools/plans/path_b.py: A-P-87 registered, the tracks traced; the user's
// answers).  The filter stone (6", structural, with the ground) over the rock at El 243; on it the architectural floor (arch:path):
// dustproof gravel fill (ballast) to El 244'-11" between the tracks, dustproof concrete at El 245'-0" in Unassigned Area #4, the crawl
// space under the El 250 platform slab and Stair K-7 / the vestibule; the tracks on their concrete slabs (top El 245'-10"): ties,
// running rails (top El 246'-6"), restraining rails on the sharp curves, the third rail with its cover board; concrete piers round the
// free-standing columns between the tracks.  The walls come later (the user).
// =================================================================================================================================
interface PathFloor {
  ballast_top: number; floor_top: number; floor_t: number; stone_bottom: number; stone_top: number;
  rail: { tor: number; gauge: number; head_w: number; head_h: number; web_w: number; base_w: number; base_h: number; h: number; src: string };
  slab: { top: number; half: number; half_third: number; src: string };
  tie: { len: number; w: number; d: number; sp: number; src: string };
  third: { off: number; rail_w: number; rail_h: number; ins: number; ins_h: number; ins_sp: number; board_w: number; board_t: number; board_gap: number; brk_sp: number; src: string };
  guard: { r_max: number; off: number; src: string };
  pier_top: number;
  tracks: { id: string; pts: number[][]; third: number; branch_of?: string; src: string }[];
  zones: { name: string; kind: string; poly: number[][]; src: string }[];
  piers: { col: string; poly: number[][]; src: string }[];
  walls: { name: string; pts: number[][]; ext?: number[]; t?: number; top?: number; pier_at?: number[]; cols: string[]; piers: number; doors?: { c: number; w: number; h: number; src: string }[]; src: string }[];
  /** v2.1.16: the vestibule in the corner by Stair K-7 (A-B-19): its floor beyond the upstand's face, where the upstand gives way */
  vest?: { floor: number[][]; clear: number[][]; src: string };
  wall: { t: number; conc_top: number; block_top: number; top: number; pier_w: number; pier_d: number; pier_sp: number; fp: number; base: number; src: string; src_col: string };
  nic: { top: number; ledge_t: number; ledge_w: number; src: string };
  cases: { fp: number; base: number; bases: Record<string, number>; src: string };
  slab250: { top: number; t: number; src: string };
  source: string;
}
const PF = pathJson as unknown as PathFloor;

/** a track: its centreline (1-ft points, west to east), arc length, unit tangents, left normals (+1 side: Tower A's +z, south) */
interface Trk { id: string; P: P2[]; s: number[]; T: P2[]; N: P2[]; k: number[]; third: number; branch?: string; src: string }
function trackOf(t: PathFloor['tracks'][number]): Trk {
  const P = t.pts.map(p => [p[0], p[1]] as P2), n = P.length, s = [0], T: P2[] = [], N: P2[] = [], k: number[] = [];
  for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    T.push([(b[0] - a[0]) / l, (b[1] - a[1]) / l]); N.push([-(b[1] - a[1]) / l, (b[0] - a[0]) / l]);
  }
  for (let i = 0; i < n; i++) {
    // signed curvature over +-3 ft (positive: turning toward +N)
    const a = P[Math.max(0, i - 3)], b = P[i], c = P[Math.min(n - 1, i + 3)];
    const ab = Math.hypot(b[0] - a[0], b[1] - a[1]), bc = Math.hypot(c[0] - b[0], c[1] - b[1]), ca = Math.hypot(a[0] - c[0], a[1] - c[1]);
    const cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    k.push(ab * bc * ca > 1e-9 ? (2 * cr) / (ab * bc * ca) : 0);
  }
  return { id: t.id, P, s, T, N, k, third: t.third, branch: t.branch_of, src: t.src };
}
/** a point's distance to a polyline, or null where its nearest point is the polyline's first point (before the polyline starts) */
function distTo(Q: P2[], p: P2): number | null {
  let best = Infinity, first = false;
  for (let i = 0; i + 1 < Q.length; i++) {
    const a = Q[i], b = Q[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2));
    const d = Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t);
    if (d < best) { best = d; first = i === 0 && t <= 0; }
  }
  return first ? null : best;
}
/** a track at arc length s: point, tangent, normal (linear between the 1-ft points) */
function trackAt(t: Trk, s: number): { p: P2; T: P2; N: P2; i: number } {
  let i = 0; while (i + 2 < t.s.length && t.s[i + 1] < s) i++;
  const f = Math.max(0, Math.min(1, (s - t.s[i]) / (t.s[i + 1] - t.s[i])));
  const a = t.P[i], b = t.P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { p: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], T: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], N: [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], i };
}

let PATH_TRACKS: Trk[] | null = null;
const pathTracks = (): Trk[] => (PATH_TRACKS ??= PF.tracks.map(trackOf));
/** each point's separation from the other track of a switch (track 4 from 3, 3 from 4); Infinity where there is no other track */
function sepOf(t: Trk): number[] {
  const tr = pathTracks(), o = t.branch ? tr.find(x => x.id === t.branch) : tr.find(x => x.branch === t.id);
  if (!o) return t.P.map(() => Infinity);
  return t.P.map(p => distTo(o.P, p) ?? Infinity);
}

/** a pier's outline (as scaled on A-P-87), centred on its column (v2.1.11) */
function pierPoly(p: PathFloor['piers'][number]): P2[] {
  const pl = dataB.plates.find(q => q.col === p.col), mx = (p.poly[0][0] + p.poly[3][0]) / 2, mz = (p.poly[0][1] + p.poly[3][1]) / 2;
  const dx = pl ? pl.x - mx : 0, dz = pl ? pl.z - mz : 0;
  return p.poly.map(q => [q[0] + dx, q[1] + dz] as P2);
}
/** where the tracks (and 248's pier) cross the perimeter (Tower B's 200 and 400 rows, Tower A's frame +-x): z ranges, per side, in
 *  which the grade beam's upstand is left out and the ballast runs on over the beam to the strip's outer edge */
/**
 * v2.1.16 (the user): Tower B's pilaster wall's end runs carried on across the grade beam to the foundation's edge.  Per side (+1 the
 * 400's / N, -1 the 200's / S in this frame): its east face's line (n · p = c0, n toward the PATH side), its thickness, its z on the
 * face at x, and the x range it is carried over (from its end on the grade beam's inside face to the grade beam's outer face).
 */
function wallEnd(sd: number): { n: P2; c0: number; t: number; zE: (x: number) => number; x0: number; x1: number; a: P2 } | null {
  const rw = dataB.retwall; if (!rw) return null;
  const E = rw.east as [number, number][], [p, q] = sd > 0 ? [E[E.length - 2], E[E.length - 1]] : [E[0], E[1]];
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n: P2 = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L];
  const a = sd > 0 ? q : p, R = dataB.ref, xo = sd * (R + GB);
  return { n, c0: n[0] * p[0] + n[1] * p[1], t: rw.t, a, zE: (x: number) => p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0]), x0: Math.min(a[0], xo), x1: Math.max(a[0], xo) };
}
/** the half-planes east of the carried wall's east face, west of its west face (clip2's form: n · p <= c kept) */
const eastOfEnd = (W: NonNullable<ReturnType<typeof wallEnd>>): [P2, number] => [[-W.n[0], -W.n[1]], -W.c0];
const westOfEnd = (W: NonNullable<ReturnType<typeof wallEnd>>): [P2, number] => [W.n, W.c0 - W.t / Math.hypot(W.n[0], W.n[1])];


let CORRIDORS: R4[] | null = null;
function pathCorridors(): R4[] {
  if (CORRIDORS) return CORRIDORS;
  const R = dataB.ref, H = dataB.half, u = dataB.gradebeam!.up_half, Ru = R - u, O = R + H, hw = PF.slab.half_third + 0.25;
  const iv: Record<string, [number, number][]> = { '-1': [], '1': [] };
  for (const t of pathTracks()) for (let i = 0; i < t.P.length; i++) {
    const [x, z] = t.P[i]; if (Math.abs(x) < Ru - 6) continue;
    const c = Math.abs(t.T[i][0]), w = hw / Math.max(0.3, c);
    iv[Math.sign(x)].push([z - w, z + w]);
  }
  for (const p of PF.piers) {
    const pp = pierPoly(p), xs = pp.map(q => q[0]), zs = pp.map(q => q[1]);
    if (Math.max(...xs.map(Math.abs)) > Ru) iv[Math.sign(xs[0])].push([Math.min(...zs) - 0.25, Math.max(...zs) + 0.25]);
  }
  const out: R4[] = [];
  for (const sd of [-1, 1]) {
    const L = iv[sd].sort((a, b) => a[0] - b[0]), m: [number, number][] = [];
    for (const r of L) { if (m.length && r[0] <= m[m.length - 1][1]) m[m.length - 1][1] = Math.max(m[m.length - 1][1], r[1]); else m.push([...r]); }
    // v2.1.16: the corridor nearest the pilaster wall's end (track 5's) runs on to the carried wall (the user: the ramp and the wall at
    // track 5's ends; the ballast against the wall); clipped to the wall's east face where it is used
    const W = wallEnd(sd);
    if (W && m.length) {
      const zs = [W.zE(sd * Ru), W.zE(sd * O)], zlo = Math.min(...zs), zhi = Math.max(...zs);
      for (const r of m) if (r[0] < zhi + 15 && r[1] > zlo) r[0] = Math.min(r[0], zlo - 1);
    }
    for (const [z0, z1] of m) out.push(q3(sd > 0 ? [Ru, z0, O, z1] : [-O, z0, -Ru, z1]));
  }
  return (CORRIDORS = out);
}

/**
 * v2.1.16 (the user: the curbs between the tracks "surely did not extend that far past the column"): between two corridors on one
 * side the grade beam's upstand runs from the first column to the last (v2.1.17: unbroken between them), ending at the end columns'
 * base plates + 3"; the rest ballast over the grade beam.
 * fill: those gaps less the blocks (ballast); blocks: the upstand kept.
 */
let CURBS: { fill: R4[]; blocks: R4[] } | null = null;
function pathCurbs(): { fill: R4[]; blocks: R4[] } {
  if (CURBS) return CURBS;
  const R = dataB.ref, H = dataB.half, u = dataB.gradebeam!.up_half, Ru = R - u, O = R + H, cor = pathCorridors(), fill: R4[] = [], blocks: R4[] = [];
  for (const sd of [-1, 1]) {
    const C = cor.filter(r => Math.sign(r[0] + r[2]) === sd).sort((a, b) => a[1] - b[1]);
    for (let i = 0; i + 1 < C.length; i++) {
      const g: R4 = sd > 0 ? [Ru, C[i][3], O, C[i + 1][1]] : [-O, C[i][3], -Ru, C[i + 1][1]];
      if (g[3] <= g[1] + 1e-6) continue;
      // v2.1.17 (the user): the curb runs on unbroken from the first column to the last of the set; only past the end ones is it cut
      // back (to their base plates + 3"), the rest of the gap ballast
      const ps = dataB.plates.filter(p => p.kind === 'exterior' && Math.abs(p.x - sd * R) < 2 && p.z > g[1] && p.z < g[3]);
      if (!ps.length) { fill.push(g); continue; }
      const b0 = Math.max(g[1], Math.min(...ps.map(p => p.z - p.sz / 2)) - 0.25), b1 = Math.min(g[3], Math.max(...ps.map(p => p.z + p.sz / 2)) + 0.25);
      const bl: R4[] = [[sd > 0 ? R - u : -R - u, b0, sd > 0 ? R + u : -R + u, b1]];
      blocks.push(...bl); fill.push(...rectMinus(g, bl));
    }
  }
  return (CURBS = { fill, blocks });
}

/** a plan polygon contains a point (even-odd) */
function inPoly(P: number[][], x: number, z: number): boolean {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, zi] = P[i], [xj, zj] = P[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
/**
 * plan areas cut into trapezoids: vertical strips at every vertex (and every crossing of two edges), each strip cut by the edges
 * that span it; the cells keep the value `val` gives at their centre (null: none), merged along x where their two edges and their
 * value are the same.  Each trapezoid is convex with at most two slanted sides (a solid's four cuts).
 */
function trapezoids(polys: number[][][], xcuts: number[], x0: number, x1: number, val: (x: number, z: number) => string | null): { x0: number; x1: number; lo: [number, number]; hi: [number, number]; v: string }[] {
  type L = [number, number];   // z = a + b x
  const segs: { xa: number; xb: number; l: L }[] = [];
  for (const P of polys) for (let i = 0; i < P.length; i++) {
    const p = P[i], q = P[(i + 1) % P.length];
    if (Math.abs(q[0] - p[0]) < 1e-9) continue;
    const [a, b] = p[0] < q[0] ? [p, q] : [q, p], sl = (b[1] - a[1]) / (b[0] - a[0]);
    segs.push({ xa: a[0], xb: b[0], l: [a[1] - sl * a[0], sl] });
  }
  const xs = new Set<number>([x0, x1, ...xcuts]);
  for (const P of polys) for (const p of P) xs.add(p[0]);
  for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) {
    const A = segs[i], B = segs[j], db = A.l[1] - B.l[1]; if (Math.abs(db) < 1e-12) continue;
    const x = (B.l[0] - A.l[0]) / db; if (x > Math.max(A.xa, B.xa) + 1e-6 && x < Math.min(A.xb, B.xb) - 1e-6) xs.add(x);
  }
  const X = [...xs].filter(x => x >= x0 - 1e-9 && x <= x1 + 1e-9).sort((a, b) => a - b).filter((x, i, a) => i === 0 || x - a[i - 1] > 1e-4);
  const key = (l: L) => `${l[0].toFixed(5)},${l[1].toFixed(7)}`;
  const out: { x0: number; x1: number; lo: L; hi: L; v: string }[] = [];
  let open = new Map<string, { x0: number; x1: number; lo: L; hi: L; v: string }>();
  for (let k = 0; k + 1 < X.length; k++) {
    const xa = X[k], xb = X[k + 1], xm = (xa + xb) / 2;
    const ls = new Map<string, L>();
    for (const s of segs) if (s.xa <= xa + 1e-6 && s.xb >= xb - 1e-6) ls.set(key(s.l), s.l);
    const sorted = [...ls.values()].sort((p, q) => p[0] + p[1] * xm - (q[0] + q[1] * xm));
    const next = new Map<string, { x0: number; x1: number; lo: L; hi: L; v: string }>();
    for (let j = 0; j + 1 < sorted.length; j++) {
      const lo = sorted[j], hi = sorted[j + 1], zm = (lo[0] + lo[1] * xm + hi[0] + hi[1] * xm) / 2;
      if (hi[0] + hi[1] * xm - (lo[0] + lo[1] * xm) < 1e-4) continue;
      const v = val(xm, zm); if (v === null) continue;
      const kk = `${key(lo)}|${key(hi)}|${v}`, prev = open.get(kk);
      if (prev && Math.abs(prev.x1 - xa) < 1e-9) { prev.x1 = xb; next.set(kk, prev); }
      else { const c = { x0: xa, x1: xb, lo, hi, v }; out.push(c); next.set(kk, c); }
    }
    open = next;
  }
  return out;
}

export function buildPathFloor(w0: World): { notes: string[] } {
  data = dataB;
  const w = framedWorld(w0, TOWER_B_FRAME), notes: string[] = [];
  const R = data.ref, H = data.half, I = R - H, O = R + H, u = data.gradebeam!.up_half, Ru = R - u;
  const { enc, elevBox, cpBox } = layout();
  const F = PF, BT = F.ballast_top, FT = F.floor_top, ST = F.stone_top;
  const BAL = 'ballast', RAIL = 'rail', TIMBER = 'timber', PORC = 'porcelain';
  const noBot = FACE.ALL & ~FACE.NY, noBotP = FACE.ALL & ~FACE.PZ;
  const put = (poly: P2[], e0: number, e1: number, o: Opts, bottom = false) => {
    const q = poly.filter((p, i) => Math.hypot(p[0] - poly[(i + 1) % poly.length][0], p[1] - poly[(i + 1) % poly.length][1]) > 1e-6);
    if (q.length < 3 || e1 - e0 < 1e-6) return;
    const xs = q.map(p => p[0]), zs = q.map(p => p[1]), r: R4 = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    if (r[2] - r[0] < 0.004 || r[3] - r[1] < 0.004) return;
    const rect = q.length === 4 && q.every(([x, z]) => (Math.abs(x - r[0]) < 1e-9 || Math.abs(x - r[2]) < 1e-9) && (Math.abs(z - r[1]) < 1e-9 || Math.abs(z - r[3]) < 1e-9));
    if (rect) { box(w, r[0], e0, r[1], r[2], e1, r[3], { ...o, faces: bottom ? FACE.ALL : noBot }); return; }
    // a solid takes four slanted sides: cut triangles off a convex polygon that has more
    const slanted = (p: P2[]) => p.filter((a, i) => { const b = p[(i + 1) % p.length]; return Math.abs(a[0] - b[0]) > 1e-9 && Math.abs(a[1] - b[1]) > 1e-9; }).length;
    let rest = q;
    while (rest.length > 3 && slanted(rest) > 4) { prism(w, [rest[0], rest[1], rest[2]], e0, e1, { ...o, faces: bottom ? FACE.ALL : noBotP }); rest = [rest[0], ...rest.slice(2)]; }
    prism(w, rest, e0, e1, { ...o, faces: bottom ? FACE.ALL : noBotP });
  };
  // ---------------------------------------------------------------- the walls (v2.1.10): their footprints first (the floor is laid round
  // them), built below with the rest
  const WL = F.wall, wallFoot: P2[][] = [];
  type WPiece = { poly: P2[]; e0: number; e1: number; what: string; name: string };
  const wallPieces: WPiece[] = [];
  /** a polyline's offset at o (mitred at its vertices; square at its ends) */
  const offsetLine = (P: P2[], o: number): P2[] => P.map((p, i) => {
    const sn = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    const nA = i > 0 ? sn(P[i - 1], p) : null, nB = i + 1 < P.length ? sn(p, P[i + 1]) : null;
    let m: P2 = nA && nB ? [nA[0] + nB[0], nA[1] + nB[1]] : (nA ?? nB)!; const l = Math.hypot(m[0], m[1]); m = [m[0] / l, m[1] / l];
    const k = 1 / (m[0] * (nA ?? nB)![0] + m[1] * (nA ?? nB)![1]);
    return [p[0] + m[0] * o * k, p[1] + m[1] * o * k];
  });
  // (v2.1.15, the user: once the wall turns to block it stays block to the slab's underside: no concrete cap)
  const layersAll = (e0: number): [number, number, string][] => [[e0, WL.conc_top, 'concrete'], [WL.conc_top, WL.top, 'cmu']];
  for (const wd of F.walls) {
    const tw = wd.t ?? WL.t;
    // (v2.1.19: a wall may stop lower: the buffer at 1202, concrete only)
    const layers = (e0: number): [number, number, string][] => layersAll(e0).map(([a, b, m]) => [a, Math.min(b, wd.top ?? b), m] as [number, number, string]).filter(([a, b]) => b > a + 1e-6);   // (v2.1.16: Stair K-7's 6" and the vestibule's 4" walls, A-B-19)
    const P = wd.pts.map(p => [p[0], p[1]] as P2), L = offsetLine(P, -tw / 2), Rr = offsetLine(P, tw / 2);
    const sAt: number[] = [0]; for (let i = 1; i < P.length; i++) sAt.push(sAt[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const doors = wd.doors ?? [];
    for (let i = 0; i + 1 < P.length; i++) {
      const quad: P2[] = [L[i], L[i + 1], Rr[i + 1], Rr[i]]; wallFoot.push(quad);
      // along a straight two-point wall (along z), its doors: the wall cut round them
      const cuts = doors.length && P.length === 2 ? [P[i][1], ...doors.flatMap(d => [d.c - d.w / 2, d.c + d.w / 2]), P[i + 1][1]].sort((a, b) => a - b) : [];
      if (!cuts.length) { for (const [e0, e1, m] of layers(ST)) wallPieces.push({ poly: quad, e0, e1, what: m, name: wd.name }); continue; }
      for (let k = 0; k + 1 < cuts.length; k++) {
        const z0 = cuts[k], z1 = cuts[k + 1], d = doors.find(q => Math.abs(q.c - (z0 + z1) / 2) < q.w / 2);
        const q: P2[] = [[L[0][0], z0], [L[0][0], z1], [Rr[0][0], z1], [Rr[0][0], z0]];
        for (const [e0, e1, m] of layers(ST)) {
          if (!d) { wallPieces.push({ poly: q, e0, e1, what: m, name: wd.name }); continue; }
          const d0 = FT, d1 = FT + d.h;   // the opening: from the floor up
          if (e0 < d0) wallPieces.push({ poly: q, e0, e1: Math.min(e1, d0), what: m, name: `${wd.name}, under the opening (${d.src})` });
          if (e1 > d1) wallPieces.push({ poly: q, e0: Math.max(e0, d1), e1, what: m, name: `${wd.name}, over the opening (${d.src})` });
        }
      }
    }
    // over the grade beam's upstand (El 246) on to the perimeter column line
    if (wd.ext) {
      const a = P[P.length - 1], b: P2 = [wd.ext[0], wd.ext[1]], ln = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P2 = [-(b[1] - a[1]) / ln, (b[0] - a[0]) / ln], h = tw / 2;
      const q: P2[] = [[a[0] - n[0] * h, a[1] - n[1] * h], [b[0] - n[0] * h, b[1] - n[1] * h], [b[0] + n[0] * h, b[1] + n[1] * h], [a[0] + n[0] * h, a[1] + n[1] * h]];
      for (const [e0, e1, m] of layers(data.gradebeam!.up_top)) wallPieces.push({ poly: q, e0, e1, what: m, name: `${wd.name}, over the grade beam's upstand to the column line` });
    }
    // the piers (pilasters), on the given side, equally spaced between the wall's columns and its ends, at most pier_sp apart
    if (wd.piers) {
      const proj = (c: P2): number => { let best = Infinity, sb = 0; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz; const t = Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dz) / L2)); const d = Math.hypot(c[0] - a[0] - dx * t, c[1] - a[1] - dz * t); if (d < best) { best = d; sb = sAt[i] + t * Math.sqrt(L2); } } return sb; };
      const stations = [0, ...wd.cols.map(c => data.plates.find(p => p.col === c)).filter(Boolean).map(p => proj([p!.x, p!.z])), sAt[sAt.length - 1]].sort((a, b) => a - b);
      // (v2.1.19: where the sheet draws them, at those points: pier_at in the frame's z along a wall run along z)
      const at = (wd.pier_at ?? []).map(z => Math.abs(z - P[0][1]));
      const S0: number[] = [...at];
      if (!at.length) for (let k = 0; k + 1 < stations.length; k++) {
        const len = stations[k + 1] - stations[k], n = Math.ceil(len / WL.pier_sp) - 1;
        for (let j = 1; j <= n; j++) S0.push(stations[k] + (len * j) / (n + 1));
      }
      {
        for (const s0 of S0) {
          let i = 0; while (i + 2 < P.length && sAt[i + 1] < s0) i++;
          const a = P[i], b = P[i + 1], ln = sAt[i + 1] - sAt[i], f = (s0 - sAt[i]) / ln, T: P2 = [(b[0] - a[0]) / ln, (b[1] - a[1]) / ln], N: P2 = [-T[1], T[0]];
          const c: P2 = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], sd = wd.piers, hw = WL.pier_w / 2;
          const at = (u: number, v: number): P2 => [c[0] + T[0] * u + N[0] * v * sd, c[1] + T[1] * u + N[1] * v * sd];
          const q: P2[] = sd > 0 ? [at(-hw, tw / 2), at(hw, tw / 2), at(hw, tw / 2 + WL.pier_d), at(-hw, tw / 2 + WL.pier_d)] : [at(-hw, tw / 2 + WL.pier_d), at(hw, tw / 2 + WL.pier_d), at(hw, tw / 2), at(-hw, tw / 2)];   // (v2.1.20: on the wall's own face, its thickness tw)
          wallFoot.push(q);
          for (const [e0, e1, m] of layers(ST)) wallPieces.push({ poly: q, e0, e1, what: m, name: `${wd.name}, a pier (pilaster) 1'-4" x 8"` });
        }
      }
    }
  }
  // ---------------------------------------------------------------- the ground: filter stone, ballast, the concrete floors
  // the area: east of the pilaster wall's east face (its end runs carried on to the band's edge), to the upstand's inside face
  const E = data.retwall!.east as [number, number][];
  const ext = (a: P2, b: P2, x: number): P2 => [x, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])];
  const wallPts: P2[] = [ext(E[0], E[1], -Ru), ...E.slice(1, -1), ext(E[E.length - 2], E[E.length - 1], Ru)];
  const area: number[][] = [...wallPts, [Ru, Ru], [-Ru, Ru]];
  const ph = data.pp.pier / 2;
  const obst: R4[] = [...enc.map(e => e.r), elevBox, ...cpBox, ...Object.values(EPOF()?.casings ?? {}).map(r => q3(r as R4)),
    ...(data.pipeposts as PPost[]).filter(q => q.top !== undefined).map(q => [q.x - ph, q.z - ph, q.x + ph, q.z + ph] as R4)]
    .filter(r => r[2] > -Ru && r[0] < Ru && r[3] > -10);
  const stoneLine: number[][] = [[-I, I], [I, I], [I, I + 1e-3], [-I, I + 1e-3]];
  const polys = [area, ...F.zones.map(z => z.poly), ...obst.map(r => [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]), stoneLine, ...wallFoot];
  /** a convex polygon (either winding) contains a point */
  const inConvex = (q: P2[], x: number, z: number) => { let pos = 0, neg = 0; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], c = (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]); if (c > 1e-9) pos++; else if (c < -1e-9) neg++; } return !(pos && neg); };
  const cells = trapezoids(polys, [-I, I, ...obst.flatMap(r => [r[0], r[2]])], -Ru, Ru, (x, z) => {
    if (!inPoly(area, x, z) || obst.some(r => inR(r, x, z))) return null;
    const stone = Math.abs(x) < I && z < I;
    if (wallFoot.some(q => inConvex(q, x, z))) return stone ? 'wall+stone' : null;   // the walls stand on the stone
    const zn = F.zones.find(q => inPoly(q.poly, x, z));
    return `${zn ? 'floor' : 'ballast'}${stone ? '+stone' : ''}`;
  });
  const oS: Opts = { mat: STONE, tag: 'fdn:filter', texel: 1, src: `${F.source}: 6" of filter stone on the rock (El 243) under the PATH side's floor (the user, v2.1.9)` };
  const oB: Opts = { mat: BAL, tag: 'arch:path:ballast', texel: 1, src: `${F.source}: dustproof gravel fill (ballast) to El 244'-11" between the tracks (A-K-21 / A-K-23 "areas between tracks fin. El 244'-11""; the user)` };
  const oBu: Opts = { ...oB, src: `${F.source}: gravel fill under the concrete floor` };
  let nb = 0, nf = 0, nst = 0;
  for (const c of cells) {
    const poly: P2[] = [[c.x0, c.lo[0] + c.lo[1] * c.x0], [c.x1, c.lo[0] + c.lo[1] * c.x1], [c.x1, c.hi[0] + c.hi[1] * c.x1], [c.x0, c.hi[0] + c.hi[1] * c.x0]];
    const zn = F.zones.find(q => inPoly(q.poly, (c.x0 + c.x1) / 2, (poly[0][1] + poly[1][1] + poly[2][1] + poly[3][1]) / 4));
    if (c.v.endsWith('+stone')) { put(poly, F.stone_bottom, ST, oS, true); nst++; }   // (its underside seen over the posts' open pits)
    if (c.v.startsWith('wall')) continue;
    if (c.v.startsWith('floor')) {
      put(poly, ST, FT - F.floor_t, oBu);
      put(poly, FT - F.floor_t, FT, { mat: SLAB, tag: 'arch:path:floor', texel: 1, src: `${F.source}: ${zn?.src ?? 'concrete floor'}; 6" of concrete on the gravel fill (ASSUMED), top El 245'-0"` });
      nf++;
    } else { put(poly, ST, BT, oB); nb++; }
  }
  // the corridors where the tracks leave the footprint: the ballast on over the grade beam (El 243'-6") to the strip's outer edge
  // (round the perimeter columns' steel only: v2.1.11, the plates' rectangles left holes beside 248's pier)
  const [CXP, CZP] = colsB.centre as [number, number], perim = new Map<string, R4>();
  for (const sd of w0.solids) {
    const m = /^col:towerB:perimeter:(\d+)/.exec(sd.tag); if (!m) continue;
    const b = solidAABB(sd); if (b.max[1] < yOf(244.2) || b.min[1] > yOf(244.2)) continue;
    const r = perim.get(m[1]) ?? [Infinity, Infinity, -Infinity, -Infinity] as R4;
    perim.set(m[1], [Math.min(r[0], CZP - b.max[2]), Math.min(r[1], b.min[0] - CXP), Math.max(r[2], CZP - b.min[2]), Math.max(r[3], b.max[0] - CXP)]);
  }
  const colHoles = [...perim.values()].map(q3);
  // (v2.1.16: and between the tracks round the columns' blocks (the curbs cut back), against the carried pilaster wall)
  for (const r of [...pathCorridors(), ...pathCurbs().fill]) for (const q of rectMinus(r, colHoles.filter(p => p[2] > r[0] && p[0] < r[2] && p[3] > r[1] && p[1] < r[3]))) {
    let poly: P2[] = [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]];
    const W = wallEnd(Math.sign(q[0] + q[2]));
    if (W) { const [nn, cc] = eastOfEnd(W); poly = clip2(poly, nn, cc); if (poly.length < 3) continue; }
    put(poly, data.gradebeam!.east_top, BT, { ...oB, src: `${oB.src}; over the grade beam where the tracks cross the perimeter (its upstand left out there, the user)` });
  }
  // the vestibule by Stair K-7 in the tower's corner (A-B-19, v2.1.16): gravel and the 6" floor over the grade beam
  for (const r of F.vest?.floor ?? []) {
    const poly: P2[] = [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]];
    put(poly, data.gradebeam!.east_top, FT - F.floor_t, oBu);
    put(poly, FT - F.floor_t, FT, { mat: SLAB, tag: 'arch:path:floor', texel: 1, src: `${F.source}: ${F.vest!.src}; 6" of concrete on gravel, El 245'-0"` });
  }
  notes.push(`Tower B PATH side: filter stone ${nst}, ballast ${nb}, concrete floor ${nf} pieces (${F.zones.map(z => z.name).join(', ')})`);

  // ---------------------------------------------------------------- the tracks
  const tr = pathTracks(), RL = F.rail, g = (RL.gauge + RL.head_w) / 2, rb = RL.tor - RL.h, ST_ = F.slab.top;
  const tieTop = rb, tieBot = rb - F.tie.d;
  let nt = 0, nr = 0, nq = 0;
  /** the switch (v2.1.11): where track 3's slab, widened under track 4, hands over to track 4's own (one cross line, the two slabs
   *  meeting on it without a step or a gap) */
  let SPLIT: { A: P2; B: P2; P: P2; T: P2; s3: number } | null = null;
  for (const t of tr) {
    const sep = sepOf(t), n = t.P.length, sw = t.branch ? sep : t.P.map(() => Infinity);
    const own = sepOf(t);   // track 3: its separation from 4 (where 4 runs beside it)
    // every 4th point (and the last) for the strips
    const idx: number[] = []; for (let i = 0; i < n - 1; i += 4) idx.push(i); idx.push(n - 1);
    const off = (i: number, o: number): P2 => {
      // the mitre at point i: the mean of the two neighbouring segments' normals, scaled to keep the offset square to each
      const a = idx.indexOf(i), p = t.P[i];
      const nA = a > 0 ? segN(idx[a - 1], i) : null, nB = a + 1 < idx.length ? segN(i, idx[a + 1]) : null;
      let m: P2 = nA && nB ? [nA[0] + nB[0], nA[1] + nB[1]] : (nA ?? nB)!;
      const l = Math.hypot(m[0], m[1]); m = [m[0] / l, m[1] / l];
      const k = nA ? 1 / (m[0] * nA[0] + m[1] * nA[1]) : 1;
      return [p[0] + m[0] * o * k, p[1] + m[1] * o * k];
    };
    const segN = (i: number, j: number): P2 => { const a = t.P[i], b = t.P[j], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    const strip = (oa: (i: number) => number, ob: (i: number) => number, e0: number, e1: number, o: Opts, keep: (i: number, j: number) => boolean, bottom = false) => {
      let c = 0;
      for (let a = 0; a + 1 < idx.length; a++) {
        const i = idx[a], j = idx[a + 1]; if (!keep(i, j)) continue;
        put([off(i, oa(i)), off(j, oa(j)), off(j, ob(j)), off(i, ob(i))], e0, e1, o, bottom); c++;
      }
      return c;
    };
    const thirdOn = (i: number) => t.third !== 0 && sw[i] >= 10.5;
    // the slab: 8'-0", 9'-6" on the third rail's side; track 3 widened under track 4 until 4's own slab starts (sep 8 ft); track 4
    // from there
    // track 3: widened (north) by its separation from track 4 on every strip before the hand-over vertex K (sep 8.6 ft), plain after
    let K = -1;
    if (!t.branch) for (let a = 1; a < idx.length; a++) if (own[idx[a]] < 1e9 && own[idx[a]] >= 8.6 && own[idx[a - 1]] < 8.6) { K = a; break; }
    const sK = K > 0 ? t.s[idx[K]] : -Infinity;
    const ext3 = (i: number) => (!t.branch && K > 0 && t.s[i] <= sK + 1e-6 && own[i] < 1e9 ? own[i] : 0);
    const half = (i: number, side: number) => (side === t.third && thirdOn(i) ? F.slab.half_third : F.slab.half);
    const oSl: Opts = { mat: CONC, tag: `arch:path:slab:${t.id}`, texel: 1 / 2, src: `${t.src}; ${F.slab.src}` };
    // track 4: from the cross line at K on (its first piece closes the gap from track 3's widened edge to its own)
    const past = (p: P2, d: number) => !SPLIT || (p[0] - SPLIT.P[0]) * SPLIT.T[0] + (p[1] - SPLIT.P[1]) * SPLIT.T[1] > d;
    let M = 0;
    if (t.branch && SPLIT) { while (M + 1 < idx.length && !past(t.P[idx[M]], 0.25)) M++; }
    for (let a = 0; a + 1 < idx.length; a++) {
      const i = idx[a], j = idx[a + 1];
      if (t.branch && a < M) continue;
      const wide = K > 0 && a < K;
      put([off(i, -half(i, -1) - (wide ? ext3(i) : 0)), off(j, -half(j, -1) - (wide ? ext3(j) : 0)), off(j, half(j, 1)), off(i, half(i, 1))], BT, ST_, oSl); nq++;
    }
    if (K > 0) { const i = idx[K]; SPLIT = { A: off(i, -half(i, -1) - own[i]), B: off(i, -half(i, -1)), P: t.P[i], T: t.T[i], s3: t.s[i] }; }
    if (t.branch && SPLIT) { const i = idx[M]; put([SPLIT.A, off(i, -half(i, -1)), off(i, half(i, 1)), SPLIT.B], BT, ST_, { ...oSl, src: `${oSl.src}; where it leaves track 3's widened slab` }); nq++; }
    // ties, square to the track every 2'-0"
    const oT: Opts = { mat: TIMBER, tag: `arch:path:tie:${t.id}`, texel: 1 / 2, src: `${t.src}; ${F.tie.src}` };
    for (let s = 1; s < t.s[n - 1] - 0.5; s += F.tie.sp) {
      const q = trackAt(t, s), i = q.i;
      if (t.branch && !past(q.p, 0.9)) continue;
      const lo = -F.tie.len / 2 - (t.branch ? 0 : ext3(i)), hi = F.tie.len / 2, hw = F.tie.w / 2;
      const P = (a: number, b: number): P2 => [q.p[0] + q.T[0] * a + q.N[0] * b, q.p[1] + q.T[1] * a + q.N[1] * b];
      put([P(-hw, lo), P(hw, lo), P(hw, hi), P(-hw, hi)], tieBot, tieTop, oT); nt++;
    }
    // running rails (115 RE, built of three stacked strips: base, web, head)
    const rail = (o: number, keep: (i: number, j: number) => boolean, what: string, prof: 'rail' | 'guard' = 'rail') => {
      const oR: Opts = { mat: RAIL, tag: `arch:path:rail:${t.id}`, texel: 1 / 4, src: `${t.src}; ${what}; ${prof === 'rail' ? RL.src : F.guard.src}` };
      if (prof === 'guard') { nr += strip(() => o - 1 / 6, () => o + 1 / 6, rb, RL.tor, oR, keep); return; }
      nr += strip(() => o - RL.base_w / 2, () => o + RL.base_w / 2, rb, rb + RL.base_h, oR, keep);
      nr += strip(() => o - RL.web_w / 2, () => o + RL.web_w / 2, rb + RL.base_h, RL.tor - RL.head_h, oR, keep);
      nr += strip(() => o - RL.head_w / 2, () => o + RL.head_w / 2, RL.tor - RL.head_h, RL.tor, oR, keep);
    };
    const all = () => true, far = (lim: number) => (i: number, j: number) => sw[i] >= lim && sw[j] >= lim;
    if (!t.branch) { rail(-g, all, 'the north running rail'); rail(g, all, 'the south running rail'); }
    else {
      // the diverging track: from the switch points (where its rails clear track 3's: their bases 5 1/2" wide) on; the rail crossing
      // track 3's north rail (the frog) left open where the two would meet
      const cl = RL.base_w + 0.02, frog = (i: number) => Math.abs(sep[i] - 2 * g) >= cl;
      rail(-g, far(cl), 'its north running rail, from the switch points');
      rail(g, (i, j) => far(cl)(i, j) && frog(i) && frog(j), 'its south running rail, from the switch points, open at the frog');
    }
    // restraining rails inside the inner rail where the curve is sharper than 250 ft (not at the switch)
    for (const sd of [-1, 1]) rail(sd * (g - F.guard.off - 1 / 6 + RL.head_w / 2), (i, j) => sd * t.k[i] > 1 / F.guard.r_max && sd * t.k[j] > 1 / F.guard.r_max && Math.min(own[i], own[j], sw[i], sw[j]) >= 16, 'a restraining rail', 'guard');
    // the third rail: insulators every 10 ft, the contact rail, the cover board on brackets every 5 ft
    const TH = F.third, c = t.third * TH.off, eI = ST_ + TH.ins_h, eC = eI + TH.rail_h, eB = eC + TH.board_gap;
    const tk = (i: number, j: number) => thirdOn(i) && thirdOn(j);
    const o3 = (mat: string, what: string, texel = 1 / 4): Opts => ({ mat, tag: `arch:path:third:${t.id}`, texel, src: `${t.src}; ${TH.src}: ${what}` });
    nr += strip(() => c - TH.rail_w / 2, () => c + TH.rail_w / 2, eI, eC, o3(RAIL, 'the contact rail'), tk);
    nr += strip(() => c - TH.board_w / 2, () => c + TH.board_w / 2, eB, eB + TH.board_t, o3(TIMBER, 'the cover board'), tk);
    for (const [step, what] of [[TH.ins_sp, 'insulator'], [TH.brk_sp, 'bracket']] as [number, string][]) for (let s = 2; s < t.s[n - 1] - 1; s += step) {
      const q = trackAt(t, s); if (!thirdOn(Math.max(0, q.i - 4)) || !thirdOn(Math.min(n - 1, q.i + 5))) continue;   // on the slab's full width
      const P = (a: number, b: number): P2 => [q.p[0] + q.T[0] * a + q.N[0] * b, q.p[1] + q.T[1] * a + q.N[1] * b];
      if (what === 'insulator') { const h = TH.ins / 2; put([P(-h, c - h), P(h, c - h), P(h, c + h), P(-h, c + h)], ST_, eI, o3(PORC, 'an insulator')); }
      else { const b0 = c + t.third * (TH.board_w / 2 - 0.12); put([P(-1 / 12, b0 - 1 / 24), P(1 / 12, b0 - 1 / 24), P(1 / 12, b0 + 1 / 24), P(-1 / 12, b0 + 1 / 24)], ST_, eB, { ...o3('steel', 'a cover board bracket'), mat: 'steel' }); }
      nr++;
    }
  }
  notes.push(`Tower B PATH side: tracks ${tr.map(t => t.id).join(', ')}: ${nq} slab strips, ${nt} ties, ${nr} rail and third rail pieces (A-P-87, traced)`);
  // ---------------------------------------------------------------- the piers round the free-standing columns between the tracks
  for (const p of F.piers) {
    // centred on its column (v2.1.11: the outline as scaled, its middle on the column's centre)
    const poly = pierPoly(p), o: Opts = { mat: CONC, tag: `arch:fdn:pier:${p.col}`, texel: 1 / 2, src: p.src };
    const e = enc.find(x => x.col === p.col);
    if (!e) { put(poly, BT, F.pier_top, o); continue; }
    // on its encasement (El 245) and, round it, on the ballast
    const r = e.r;
    for (const [nn, cc] of [[[1, 0], r[0]], [[-1, 0], -r[2]]] as [P2, number][]) put(clip2(poly, nn, cc), BT, FT, o);
    for (const [nn, cc] of [[[0, 1], r[1]], [[0, -1], -r[3]]] as [P2, number][]) put(clip2(clip2(clip2(poly, [-1, 0], -r[0]), [1, 0], r[2]), nn, cc), BT, FT, o);
    put(poly, FT, F.pier_top, o);
  }
  notes.push(`Tower B PATH side: piers round ${F.piers.map(p => p.col).join(', ')} to El 249'-6" (ASSUMED)`);
  // ---------------------------------------------------------------- the walls themselves: concrete to El 249'-6", block to 260'-5 3/8",
  // the concrete cap to the slab's underside (each layer's covered top and bottom left out)
  const bound = (e: number) => Math.abs(e - WL.conc_top) < 1e-6;
  const capped = F.walls.filter(x => x.top !== undefined && x.top <= WL.conc_top + 1e-6).map(x => x.name);
  for (const p of wallPieces) {
    if (p.e1 - p.e0 < 1e-6) continue;
    let faces = FACE.ALL;
    if (bound(p.e1) && !capped.some(n => p.name.startsWith(n))) faces &= ~FACE.NZ;   // (v2.1.19: not on a wall that stops there, the buffer at 1202)
    if (bound(p.e0) || p.e0 <= ST + 1e-6 || Math.abs(p.e0 - data.gradebeam!.up_top) < 1e-6) faces &= ~FACE.PZ;
    const o: Opts = { mat: p.what === 'cmu' ? 'cmu' : 'concrete', tag: `arch:path:wall`, texel: 1 / 2,
      src: `${F.source}: ${p.name}: ${p.what === 'cmu' ? 'concrete block to the slab\'s underside (the user, v2.1.15)' : 'the concrete wall'}; ${WL.src}` };
    const q = p.poly.filter((v, i) => Math.hypot(v[0] - p.poly[(i + 1) % p.poly.length][0], v[1] - p.poly[(i + 1) % p.poly.length][1]) > 1e-6);
    const xs = q.map(v => v[0]), zs = q.map(v => v[1]), r: R4 = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    const rect = q.length === 4 && q.every(([x, z]) => (Math.abs(x - r[0]) < 1e-9 || Math.abs(x - r[2]) < 1e-9) && (Math.abs(z - r[1]) < 1e-9 || Math.abs(z - r[3]) < 1e-9));
    // (a box's top / bottom are PY / NY; a plan prism's NZ / PZ)
    if (rect) box(w, r[0], p.e0, r[1], r[2], p.e1, r[3], { ...o, faces: (FACE.ALL & ~((faces & FACE.NZ) ? 0 : FACE.PY) & ~((faces & FACE.PZ) ? 0 : FACE.NY)) });
    else prism(w, q, p.e0, p.e1, { ...o, faces });
  }
  // the wall's columns: a concrete base round the steel to the concrete wall's top, 3" block fireproofing over it, the cap round it
  const [CXB, CZB] = colsB.centre as [number, number];
  let ncol = 0;
  for (const c of F.walls.flatMap(x => x.cols)) {
    const ss = tagged(w0, 'col:towerB:').filter(s => s.tag.startsWith(`col:towerB:core:${c}:`) || s.tag.startsWith(`col:towerB:interior:${c}:`) || s.tag === `col:towerB:core:${c}` || s.tag === `col:towerB:interior:${c}`);
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const s of ss) {
      const b = solidAABB(s); if (b.max[1] < yOf(255) || b.min[1] > yOf(255)) continue;
      x0 = Math.min(x0, CZB - b.max[2]); x1 = Math.max(x1, CZB - b.min[2]); z0 = Math.min(z0, b.min[0] - CXB); z1 = Math.max(z1, b.max[0] - CXB);
    }
    if (!isFinite(x0)) { notes.push(`Tower B PATH side: ${c} carried on the PATH truss (its posts in the wall, not cased)`); continue; }
    const oc: Opts = { mat: CONC, tag: `arch:path:wall:col:${c}`, texel: 1 / 2, src: `${F.source}: column ${c} in the ${F.walls.find(x => x.cols.includes(c))!.name} wall; ${WL.src_col}` };
    const b = WL.base, f = WL.fp;
    box(w, x0 - b, FT, z0 - b, x1 + b, WL.conc_top, z1 + b, { ...oc, faces: FACE.ALL & ~FACE.NY });
    box(w, x0 - f, WL.conc_top, z0 - f, x1 + f, WL.top - 1 / 96, z1 + f, { ...oc, mat: 'cmu', faces: FACE.ALL & ~FACE.NY });
    ncol++;
  }
  notes.push(`Tower B PATH side: walls ${F.walls.map(x => x.name).join(', ')} in ${wallPieces.length} pieces, ${ncol} columns cased (A-P-87, A-B-8)`);
  // ---------------------------------------------------------------- the 800 row (v2.1.11; v2.1.12 the user: as the other walls): on the
  // pilaster wall concrete to El 249'-6", block, the cap to the slab; along the FE 50 pit block from its walls' top (El 253) up
  {
    const rw = data.retwall!, NI = F.nic, EB = EPOF()?.kind === 'B' ? elevBox : null;
    let nn = 0;
    for (let i = 0; i + 1 < E.length; i++) {
      const [xa, za] = E[i], [xb, zb] = E[i + 1], cos = Math.cos(Math.atan2(zb - za, xb - xa)), zz = (x: number) => za + (zb - za) * (x - xa) / (xb - xa);
      const spans: [number, number][] = EB && EB[0] < xb && EB[2] > xa ? [[xa, EB[0]], [EB[2], xb]] : [[xa, xb]];
      for (const [k, [s0, s1]] of spans.entries()) if (s1 > s0 + 1e-6) {
        const band = (d0: number, d1: number): P2[] => [[s0, zz(s0) - d1 / cos], [s1, zz(s1) - d1 / cos], [s1, zz(s1) - d0 / cos], [s0, zz(s0) - d0 / cos]];
        // (v2.1.12, the user: as the other walls: concrete to their concrete's top, block above, the cap to the slab)
        const oN = (m: string, what: string): Opts => ({ mat: m, tag: 'arch:path:wall:nic', texel: 1 / 2, src: `${F.source}: ${NI.src}; ${what}` });
        prism(w, band(0, rw.t), rw.top, WL.conc_top, { ...oN('concrete', 'the concrete wall on the pilaster wall, to the other walls\' concrete top'), faces: FACE.ALL & ~FACE.PZ & ~FACE.NZ });
        prism(w, band(0, rw.t), WL.conc_top, WL.top, { ...oN('cmu', 'concrete block to the slab\'s underside'), faces: FACE.ALL & ~FACE.PZ });
        // over the FE 50 pit (its south wall to El 253 takes the wall's place below)
        if (spans.length > 1 && k === 0 && EPOF()) {
          const g0 = spans[0][1], g1 = spans[1][0], bandG: P2[] = [[g0, zz(g0) - rw.t / cos], [g1, zz(g1) - rw.t / cos], [g1, zz(g1)], [g0, zz(g0)]];
          prism(w, bandG, EPOF()!.top, WL.top, { ...oN('cmu', 'concrete block over the FE 50 pit\'s wall to the slab\'s underside'), faces: FACE.ALL });
        }
        nn++;
      }
    }
    notes.push(`Tower B PATH side: the 800 row's wall (concrete, block, cap, as the others) in ${nn} runs`);
  }
  // ---------------------------------------------------------------- the other columns east of the wall (v2.1.11): 3" block fireproofing to
  // the slab's underside, on concrete bases where A-B-8 gives them (1001, 1008); over the piers (1301, 1308) from their tops
  {
    const CA = F.cases, walled = new Set(F.walls.flatMap(x => x.cols)), pierTop = new Map(F.piers.map(p => [p.col, F.pier_top]));
    const groups = new Map<string, { x0: number; x1: number; z0: number; z1: number }>();
    for (const sd of w0.solids) {
      // (v2.1.15: and the perimeter column that stands on a pier between the tracks, 248: it was bare above its pier)
      const m = /^col:towerB:(core|interior|perimeter):([0-9NS]+)(:|$)/.exec(sd.tag); if (!m || (m[1] === 'perimeter' && !pierTop.has(m[2]))) continue;
      const b = solidAABB(sd); if (b.max[1] < yOf(255) || b.min[1] > yOf(255)) continue;
      const g = groups.get(m[2]) ?? { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity };
      g.x0 = Math.min(g.x0, CZB - b.max[2]); g.x1 = Math.max(g.x1, CZB - b.min[2]); g.z0 = Math.min(g.z0, b.min[0] - CXB); g.z1 = Math.max(g.z1, b.max[0] - CXB);
      groups.set(m[2], g);
    }
    let nc = 0;
    for (const [c, g] of groups) {
      const cx = (g.x0 + g.x1) / 2, cz = (g.z0 + g.z1) / 2;
      if (walled.has(c) || (!pierTop.has(c) && (!eastOfWall(cx, cz) || Math.abs(cx) > Ru || cz > Ru))) continue;   // (a pier's column: wherever it stands)
      const oc: Opts = { mat: 'cmu', tag: `arch:path:wall:col:${c}`, texel: 1 / 2, src: `${F.source}: column ${c}: ${CA.src}` };
      let e0 = pierTop.get(c) ?? FT;
      const bt = CA.bases[c];
      if (bt !== undefined) { box(w, g.x0 - CA.base, FT, g.z0 - CA.base, g.x1 + CA.base, bt, g.z1 + CA.base, { ...oc, mat: CONC, faces: FACE.ALL & ~FACE.NY, src: `${oc.src}; its concrete base` }); e0 = bt; }
      if (c === '1308') {   // v2.14.7: turned with its column and its pier
        const co = Math.cos(15.6 * Math.PI / 180), si = Math.sin(15.6 * Math.PI / 180), hx = 15.865 / 24 + CA.fp, hz = 8 / 12 + CA.fp;
        prism(w, ([[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]] as P2[]).map(([a, b]) => [cx + a * co + b * si, cz - a * si + b * co] as P2), e0, WL.top - 1 / 96, { ...oc, faces: FACE.ALL }); nc++; continue;
      }
      box(w, g.x0 - CA.fp, e0, g.z0 - CA.fp, g.x1 + CA.fp, WL.top - 1 / 96, g.z1 + CA.fp, { ...oc, faces: pierTop.has(c) ? FACE.ALL : FACE.ALL & ~FACE.NY });   // (over a pier its corners overhang)
      nc++;
    }
    notes.push(`Tower B PATH side: ${nc} more columns fireproofed (A-B-8)`);
  }
  // ---------------------------------------------------------------- the El 250 platform slab over the crawl space (v2.1.11), out to the
  // perimeter column lines (over the grade beam's upstand)
  {
    const S = F.slab250, zone = F.zones.find(z => z.name.startsWith('Unoccupied'))!;
    const poly = zone.poly.map(p => [Math.abs(p[0] - Ru) < 1e-6 ? R : p[0], Math.abs(p[1] - Ru) < 1e-6 ? R : p[1]]);
    const cells = trapezoids([poly], [], Math.min(...poly.map(p => p[0])), Math.max(...poly.map(p => p[0])), (x, z) => (inPoly(poly, x, z) ? 'slab' : null));
    for (const c of cells) put([[c.x0, c.lo[0] + c.lo[1] * c.x0], [c.x1, c.lo[0] + c.lo[1] * c.x1], [c.x1, c.hi[0] + c.hi[1] * c.x1], [c.x0, c.hi[0] + c.hi[1] * c.x0]],
      S.top - S.t, S.top, { mat: SLAB, tag: 'arch:path:slab250', texel: 1, src: `${F.source}: ${S.src}` }, true);
    notes.push(`Tower B PATH side: the El 250 slab in ${cells.length} pieces`);
  }
  return { notes };
}
