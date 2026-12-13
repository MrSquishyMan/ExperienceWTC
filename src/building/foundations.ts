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
import { yOf } from '../core/units';
import { FACE, solidAABB, type World } from '../world/world';
import { polyPlate, clip2, type P2 } from '../gen/plate';
import type { Terrain } from '../world/terrain';
import type { V3 } from '../core/math';
import dataA from '../../data/tower_a/foundations.json';
import dataBJson from '../../data/tower_b/foundations.json';
import { framedTerrain, framedWorld, quarterTurn, type Frame } from '../world/frame';
import colsB from '../../data/tower_b/columns.json';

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
type PPost = { x: number; z: number; bottom?: number; top?: number };
const dataB = dataBJson as unknown as FD;
/** the tower being built (the builders below are called for one tower at a time) */
let data: FD = dataA as FD;

const IN = 1 / 12;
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
    const zN = q3([0, In[1] - ewl.N, 0, 0])[1];
    const ow: Opts = { ...o, src: `${ep.src}; walls N 1'-2", S 1'-0", W / E 8", El 227'-0" to 242'-0"` };
    const pockets = (EP2.pockets ?? []).map(k => ({ r: q3(k.r as R4), top: k.top }));
    const wallA = (r: R4, what: string) => {
      const pk = pockets.filter(k => k.r[0] < r[2] - 1e-6 && k.r[2] > r[0] + 1e-6 && k.r[1] < r[3] - 1e-6 && k.r[3] > r[1] + 1e-6);
      const pt = pk.length ? Math.max(...pk.map(k => k.top)) : ep.floor_top;
      for (const q of rectMinus(r, pk.map(k => k.r))) box(w, q[0], ep.floor_top, q[1], q[2], pt, q[3], { ...ow, src: `${ow.src}; ${what}` });
      box(w, r[0], pt, r[1], r[2], ep.top, r[3], { ...ow, src: `${ow.src}; ${what}${pk.length ? '; over the beam pocket (5\'-6" to 109\'-9", 7 1/2" deep, 1\'-6" high: detail A, arch section B)' : ''}` });
    };
    wallA([cw, zN, notch[0], In[1]], 'the north wall, 107\'-0" to 108\'-2", from 703\'s casing');
    wallA([notch[0], zN, B[2], notch[3]], 'the north wall stepped in to 106\'-4" round 704 (from 109\'-3")');
    wallA([In[2], notch[3], B[2], In[3]], 'the east wall, 107\'-3" to 106\'-7"');
    wallA([cw, In[3], B[2], B[3]], 'the south wall, 97\'-1" to 96\'-1", from 803\'s casing');
    // the west wall and its access opening (2'-0" x 4'-0", its sill the pit's floor: into the space round the pit)
    const Wr: R4 = [In[0] - ewl.W, c703[3], In[0], c803[1]], ac = EP2.access;
    if (ac) {
      const a0 = ac.zc - ac.w / 2, a1 = ac.zc + ac.w / 2, sw = 'the west wall, 116\'-9" to 117\'-5", between the casings';
      box(w, Wr[0], ep.floor_top, Wr[1], Wr[2], ep.top, a0, { ...ow, src: `${ow.src}; ${sw}` });
      box(w, Wr[0], ep.floor_top, a1, Wr[2], ep.top, Wr[3], { ...ow, src: `${ow.src}; ${sw}` });
      box(w, Wr[0], ep.floor_top + ac.h, a0, Wr[2], ep.top, a1, { ...ow, src: `${ow.src}; ${sw}; over the access opening (detail A "Access opng see Arch."; arch section A: 4'-0" high; 2'-0" wide ASSUMED)` });
    } else wallA(Wr, 'the west wall');
    // the inside NW corner, 4" x 4" (detail A), round 703's casing
    if (EP2.chamfer) {
      const c = EP2.chamfer, T: P2[] = [[In[0], In[1]], [In[0] + c, In[1]], [In[0], In[1] + c]];
      for (const [nn, cc] of [[[0, -1], -c703[3]], [[-1, 0], -c703[2]]] as [P2, number][]) {
        // the part south of the casing's south face, then the part east of its east face (and north of that face)
        let pl = clip2(T, nn, cc);
        if (nn[0] === -1) pl = clip2(pl, [0, 1], c703[3]);
        if (pl.length >= 3) prism(w, pl, ep.floor_top, ep.top, { ...ow, src: `${ow.src}; the inside NW corner, 4" x 4" (detail A)`, faces: FACE.ALL & ~FACE.PZ });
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
      for (const r of rectMinus(FO, [PB])) box(w, r[0], fw.bottom, r[1], r[2], fw.floor, r[3], { ...of, src: `${fw.src}: the end slab under the wall and the space, El 224'-5" to 225'-5" (outside the joined pit's footing)` });
      for (const r of [[FO[0], FO[1], FO[2], F[1]], [FO[0], F[3], FO[2], FO[3]], [FO[0], F[1], F[0], F[3]], [F[2], F[1], FO[2], F[3]]] as R4[])
        box(w, r[0], fw.floor, r[1], r[2], FDN.stoneTop, r[3], of);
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
    const zN = q3([0, In[1] - ewl.N, 0, 0])[1];
    const o: Opts = { mat: CONC, tag: 'fdn:elevpit', texel: 1 / 2, src: `${ep.src}: the pit's slab, 1'-0" at El 242'-0" ("Pit El 242'-0"", "1'-0" thick slab @ El 242'-0""), on the filter stone` };
    box(w, B[0], fb, B[1], B[2], ep.floor_top, B[3], o);
    const ow: Opts = { ...o, src: `${ep.src}: walls on the slab (keyed, E-E / F-F) to El 253'-0" (G-G: the slab SCB-2 at the top), N 1'-2", S 1'-0", W / E 8"` };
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
      const hi = T.inner_w / 2, o0 = c.trench_x - hi, o1 = c.trench_x + hi;
      const walls: [string, R4][] = [['N', [B[0], B[1], B[2], In[1]]], ['S', [B[0], In[3], B[2], B[3]]], ['W', [B[0], In[1], In[0], In[3]]], ['E', [In[2], In[1], B[2], In[3]]]];
      for (const [side, r] of walls) {
        if (side !== c.side) { box(w, r[0], c.floor_top, r[1], r[2], FDN.slabTop, r[3], o); continue; }
        const alongX = side === 'N' || side === 'S';
        const part = (a: number, b: number): R4 => alongX ? [a, r[1], b, r[3]] : [r[0], a, r[2], b];
        const [a0, a1] = alongX ? [r[0], r[2]] : [r[1], r[3]];
        for (const q of [part(a0, o0), part(o1, a1)]) box(w, q[0], c.floor_top, q[1], q[2], FDN.slabTop, q[3], o);
        const q = part(o0, o1);
        box(w, q[0], c.floor_top, q[1], q[2], tf, q[3], { ...o, src: `${o.src}; the trench's opening, its sill at the trench's floor` });
      }
    });
    for (const c of L.trench) {
      const e0 = tf - T.floor, e1 = c.v === 2 ? FDN.slabTop : tf;
      box(w, c.x0, e0, c.z0, c.x1, e1, c.z1, { mat: CONC, tag: 'fdn:trench', texel: 1 / 2,
        src: `8-AB4-3.2 section C-C: trench 2'-2" inside, 2'-1" deep, 6" walls and floor, on the filter stone; SCA-1 plan (scaled) — ${c.v === 2 ? 'wall' : 'floor'}` });
    }
    notes.push(`${TW}: ${data.condpits.length} condensate pit(s) and ${data.trenches.length} trench run(s) (8-AB4-3; SCA-1 / A-B-8)`);
  }
  // ---------------------------------------------------------------- the pipe posts' piers, grout, plates and anchor bolts (8-AB4-2.3 E-E)
  if (data.pp) {
    const P = data.pp, hp = P.pier / 2, hl = P.plate / 2;
    for (const q of data.pipeposts as PPost[]) {
      const top = q.top ?? P.top, bottom = q.bottom ?? P.bottom, pt = top - P.plate_t, gt = pt - P.grout;
      const src = tower === 'B' ? `R-74 P.P. (Tower B), the piers as Tower A's (8-AB4-2.3 E-E, ASSUMED): the pipe post at (${q.x.toFixed(2)}, ${q.z.toFixed(2)})${q.top ? `, its plate at the PATH side's floor El ${top.toFixed(2)} (8-AB4-2.7, ASSUMED)` : ''}`
        : `8-AB4-2.3 section E-E, SA-1: the pipe post at (${q.x.toFixed(2)}, ${q.z.toFixed(2)}) (the user's Revit S-A-1)`;
      if (bottom > data.excavation + 1e-6) ter.excavate(q.x - hp, q.z - hp, q.x + hp, q.z + hp, yOf(bottom), `${src}: its pier's hole in the rock, El ${bottom.toFixed(2)} (R-74)`);
      box(w, q.x - hp, bottom, q.z - hp, q.x + hp, gt, q.z + hp, { mat: CONC, tag: 'fdn:pp:pier', texel: 1 / 2, src: `${src}: 14 x 14 concrete pier (by others) on the rock, El ${bottom.toFixed(2)} (${tower === 'B' ? 'R-74' : 'R-72'})` });
      box(w, q.x - hl, gt, q.z - hl, q.x + hl, pt, q.z + hl, { mat: CONC, tag: 'fdn:pp:grout', texel: 1 / 4, src: `${src}: 2" grout` });
      const pr = q3([q.x - hl, q.z - hl, q.x + hl, q.z + hl]);
      box(w, pr[0], pt, pr[1], pr[2], top, pr[3], { mat: STEEL, tag: 'fdn:pp:plate', src: `${src}: base plate 1'-2" square ("7" + 7""), top El ${top.toFixed(2)}; 1" thick ASSUMED` });
      const r = P.bolt_d / 2 * IN, nt = 5 / 8 * IN, af = 1.0625 * IN;
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const bx = q.x + sx * P.bolt_off, bz = q.z + sz * P.bolt_off, o: Opts = { mat: STEEL, tag: 'fdn:pp:anchor', src: `${src}: 5/8" A307 anchor bolt, 4" thread (SA-151); 4 1/2" off the centre ASSUMED` };
        box(w, bx - r, top - 1, bz - r, bx + r, top, bz + r, { ...o, hide: true });
        hexNut(w, bx, bz, top, top + nt, af, { ...o, src: `${o.src}; 5/8" hex nut (1 1/16" across flats)` });
        roundBar(w, bx, bz, top + nt, top + nt + 0.5 * IN, r, 12, o);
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
          { ...o, src: `${rw.src}; the wall, 8", to El 246'-6"${spans.length > 1 ? ' (the FE 50 pit\'s south wall and 803\'s casing take its place there, 8-AB4-4.3 H-H)' : ''}` });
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
  trenchOuter: R4[];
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
  const elevBox: R4 = ep.box ? q3(ep.box as R4) : q3([elevIn[0] - ewl.W, elevIn[1] - ewl.N, elevIn[2] + ewl.E, elevIn[3] + ewl.S]);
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
    outer.push(q3(seg(a, b, ho, ho)));
    // the channel runs to the trench's dead end's wall (6" short of the outside) and through the joints
    const c = seg(a, b, hi, hi);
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
  const hp = (data.pp?.pier ?? 0) / 2;
  const pp = (data.pipeposts ?? []).map(q => q3([q.x - hp, q.z - hp, q.x + hp, q.z + hp]));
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
  const plan = { I, G, O, enc, elevBox, elevIn, cpBox, trench, trenchOuter: outer, pp, fdnWall: FW };
  LAYOUTS.set(data, plan); return plan;
}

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
  const { enc, elevBox, cpBox, trenchOuter } = layout();
  const top = FDN.slabTop, seat = 1.5 * IN, under = FDN.stoneTop;
  const inset = (r: R4): R4 => [r[0] + seat, r[1] + seat, r[2] - seat, r[3] - seat];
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
  const westPart = (r: R4): P2[] | null => {
    let pl = poly4(r);
    for (const [nn, c] of wallLines(rw!.t)) { pl = clip2(pl, nn, c); if (pl.length < 3) return null; }
    return pl;
  };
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
  const cap = (r: R4, q: R4): R4 | null => { const t: R4 = [Math.max(r[0], q[0]), Math.max(r[1], q[1]), Math.min(r[2], q[2]), Math.min(r[3], q[3])]; return t[2] - t[0] > 1e-6 && t[3] - t[1] > 1e-6 ? t : null; };
  for (const e of enc) {
    const o: Opts = { mat: CONC, tag: `arch:fdn:enc:${e.col}`, texel: 1 / 2, src: '' };
    const U = e.capTop ?? under;
    const where = e.capTop !== undefined ? `to the FE 50 pit's slab, El ${e.capTop.toFixed(2)} (8-AB4-4.2)`
      : !rw ? 'to El 242\'-0", the slab on a 1 1/2" seat'
      : 'to El 241\'-6"; west of the pilaster wall the slab\'s seat to El 242\'-0", east of it to the PATH side\'s floor El 245\'-0" (8-AB4-2.7 Q-Q, R-R)';
    if (e.seatOnly) {
      // in the foundation wall round Tower A's elevator pit (structural): only the encasement's seat through the slab
      o.src = `8-AB4-2.1 section A-A: the seat of ${e.col}'s encasement through the slab (below it the elevator pit's foundation wall, 8-AB4-4.1)`;
    } else if (e.kind === 'plate') {
      const p = plates.get(e.col)!, fp: R4 = [p.x - p.sx / 2, p.z - p.sz / 2, p.x + p.sx / 2, p.z + p.sz / 2];
      o.src = `8-AB4-2.1 section A-A: base plate encasement for ${e.col} (3" beyond the plate, ${where})`;
      put(rectMinus(e.r, [fp]), e.bottom, p.top, o);
      if (U > p.top + 1e-6) put([e.r], p.top, U, o);
    } else {
      const g = grills.get(e.col)!, up = SH[g.upper.shape];
      const ePl = g.top - g.plate.t * IN, eUp = ePl - up.d * IN, gU = Math.max(U, g.top);
      o.src = `8-AB4-2.1 section B-B: grillage encasement for ${e.col} (all round the beams, 6" beyond them, ${where})`;
      put(rectMinus(e.r, [[g.x - g.lower.span / 2, g.z - g.lower.len / 2, g.x + g.lower.span / 2, g.z + g.lower.len / 2]]), e.bottom, eUp, o);
      put(rectMinus(e.r, [[g.x - g.upper.len / 2, g.z - g.upper.span / 2, g.x + g.upper.len / 2, g.z + g.upper.span / 2]]), eUp, ePl, o);
      put(rectMinus(e.r, [[g.x - g.plate.sx / 2, g.z - g.plate.sz / 2, g.x + g.plate.sx / 2, g.z + g.plate.sz / 2]]), ePl, g.top, o);
      if (gU > g.top + 1e-6) put([e.r], g.top, gU, o);
    }
    if (e.capTop !== undefined) continue;
    const seatR = cap(inset(e.full), e.r), base = Math.max(under, e.kind === 'grillage' ? grills.get(e.col)!.top : plates.get(e.col)!.top);
    if (!rw) { if (seatR) put([seatR], under, top, o); continue; }
    // Tower B
    // east of the wall no slab is built (the user): the encasement goes up whole to El 245 (8-AB4-2.7 note 1: "concrete may be cast up
    // to this line"), without the slab's seat
    if (base < EAST.top) putP(eastPart(e.r), base, EAST.top, o);
    if (seatR) putP(westPart(seatR), base, top, o);
  }
  notes.push(`${TW}: ${enc.length} base plate and grillage encasements (8-AB4-2.1${tower === 'B' ? ', 2.7' : ''}, architectural)`);
  // ---------------------------------------------------------------- column casings (8-AB4-2.2): 501, 508, 1001, 1008 (Tower B: 501 and 508,
  // west; 1001 / 1008 stand in the PATH side's encasements to El 245); Tower B's FE 50: 703 / 803 in its west wall (8-AB4-4.2)
  const colTag = tower === 'B' ? 'col:towerB:core' : 'col:core';
  const [CXB, CZB] = colsB.centre as [number, number];
  for (const c of tower === 'B' ? ['501', '508'] : ['501', '508', '1001', '1008']) {
    const ss = w0.solids.filter(s => s.tag.startsWith(`${colTag}:${c}:`) || s.tag === `${colTag}:${c}`);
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
    box(w, r[0], ep.floor_top, r[1], r[2], ep.top, r[3], { mat: CONC, tag: `arch:fdn:casing:${c}`, texel: 1 / 2,
      src: `${ep.src}: the casing round ${c} in the pit's west wall (W.W.F. all round, 8-AB1-6), 118'-5 1/2" .. 116'-8 1/2", El ${ep.floor_top.toFixed(0)}'-0" to ${ep.top.toFixed(0)}'-0"` });
  }
  // ---------------------------------------------------------------- the grade beam (8-AB4-2.3 D-D; Tower B's PATH side 2.4 F-F, 2.6 K)
  const R = data.ref, H = data.half, Iw = R - H, inner: R4 = [-(R - GB), -(R - GB), R - GB, R - GB];
  const extHoles: R4[] = data.plates.filter(p => p.kind === 'exterior').map(p => [p.x - p.sx / 2, p.z - p.sz / 2, p.x + p.sx / 2, p.z + p.sz / 2]);
  const extTop = Math.max(...data.plates.filter(p => p.kind === 'exterior').map(p => p.top));
  const gb = data.gradebeam;
  let ng = 0;
  const layer = (rs: R4[], e0: number, e1: number, o: Opts, cut?: [number, number, number]) => {
    for (const r of rs) {
      if (r[2] - r[0] < 1e-6 || r[3] - r[1] < 1e-6) continue;
      const poly = chamferClip(r); if (!poly) continue;
      const isRect = poly.length === 4 && Math.abs(poly[0][0] - r[0]) < 1e-9 && Math.abs(poly[2][0] - r[2]) < 1e-9 && Math.abs(poly[0][1] - r[1]) < 1e-9 && Math.abs(poly[2][1] - r[3]) < 1e-9;
      if (cut) {
        // a sloping top: El e0 at z = cut[0] rising to cut[2] at z = cut[1] (a cut plane in the box's own frame)
        const [za, zb, eb] = cut, c: V3 = [(r[0] + r[2]) / 2, yOf((e0 + e1) / 2), (r[1] + r[3]) / 2], sl = (eb - FDN.slabTop) / (zb - za);
        if (!isRect) throw new Error('a sloping grade beam piece at a chamfer');
        w.solid({ c, h: [(r[2] - r[0]) / 2, (e1 - e0) / 2, (r[3] - r[1]) / 2], mat: o.mat, src: o.src, tag: o.tag, texel: o.texel,
          cuts: [[0, 1, -sl, yOf(FDN.slabTop) - sl * za - c[1] + sl * c[2]]] });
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
    const west = (r: R4) => {   // D-D: 4'-3" each side of the line, to El 242
      const base = clipR(r, [-(R + GB), -(R + GB), R + GB, R + GB]);
      for (const piece of rectMinus(base, [inner])) { layer(rectMinus(piece, extHoles), q.top, extTop, oD); layer([piece], extTop, top, oD); }
    };
    if (!gb) { west(S); continue; }
    const oE: Opts = { ...oD, src: `${gb.src_east}; across the strip's rock trench (top El ${q.top.toFixed(2)}), round the base plates` };
    const eastPart = (r: R4) => {   // F-F: the strip's trench filled to El 243'-6", the upstand along the column lines to El 246'-0"
      layer(rectMinus(r, extHoles), q.top, extTop, oE); layer([r], extTop, gb.east_top, oE);
      const u = gb.up_half, cx = (r[0] + r[2]) / 2, cz = (r[1] + r[3]) / 2;
      // the corners (A-B-8): the upstand wraps the world's SE one (Tower A's frame: -x, +z), stops short of the NE one (+x, +z)
      const corner = Math.abs(cx) > Iw && cz > Iw ? (cx < 0 ? 'SE' : 'NE') : '';
      if (corner && (gb.corners?.[corner] ?? 'wrap') === 'open') return;
      const sq: R4 = [-(R + u), -(R + u), R + u, R + u], bands: R4[] = [];
      const add = (q: R4) => { const c = clipR(clipR(r, q), sq); if (c[2] > c[0] + 1e-6 && c[3] > c[1] + 1e-6) bands.push(...rectMinus(c, bands)); };
      if (cz > Iw) add([-1e6, R - u, 1e6, R + u]);                        // the 300 wall (Tower A's south line)
      for (const sx of [-1, 1]) if (sx * cx > Iw) add([sx * R - u, -1e6, sx * R + u, 1e6]);
      layer(bands, gb.east_top, gb.up_top, { ...oE, src: `${gb.src_east}; the upstand, 1'-7" each side of the steel${corner ? ' (A-B-8: round the corner)' : ''}` });
    };
    const cz = (q.z0 + q.z1) / 2, cx = (q.x0 + q.x1) / 2;
    if (cz < -Iw) { west(S); continue; }          // the 100 wall: the B6 side
    if (cz > Iw) { eastPart(S); continue; }       // the 300 wall and its corners: the PATH side
    // the 200 / 400 walls: D-D, then K (sloping over slope_len), then F-F east of where the pilaster wall meets them
    const ze = cx > 0 ? gb.z_end.N : gb.z_end.S, zs = ze - gb.slope_len;
    const pw: R4 = [q.x0, q.z0, q.x1, Math.min(q.z1, zs)], ps: R4 = [q.x0, Math.max(q.z0, zs), q.x1, Math.min(q.z1, ze)], pe: R4 = [q.x0, Math.max(q.z0, ze), q.x1, q.z1];
    if (pw[3] > pw[1] + 1e-6) west(pw);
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
  notes.push(`${TW}: the grade beam (8-AB4-2.3 D-D${gb ? '; the PATH side 2.4 F-F, 2.6 K' : ''}, architectural) in ${ng} pieces`);
  // ---------------------------------------------------------------- the B6 slab on grade (Tower B: west of the pilaster wall only)
  const ph = data.pp.plate / 2;
  const posts = (data.pipeposts as PPost[]).filter(q => (q.top ?? data.pp.top) === top);
  const holes: R4[] = [...[...new Set(enc.map(e => e.full))].map(inset), elevBox, ...Object.values(EPOF()?.casings ?? {}).map(r => q3(r as R4)), ...cpBox, ...trenchOuter, ...posts.map(q => [q.x - ph, q.z - ph, q.x + ph, q.z + ph] as R4)];
  const slab = rectMinus(inner, holes.map(q3));
  const so: Opts = { mat: SLAB, tag: 'arch:fdn:slab', texel: 1, faces: FACE.ALL & ~FACE.NY,
    src: `SCA-1: the B6 slab on grade, 6" on the filter stone, top El 242'-0" (note 1), steel trowel finish; round the encasements on their 1 1/2" seats (8-AB4-2.1); the elevator pit, the condensate pit${tower === 'B' ? '' : 's'} and the trenches open, round the pipe posts' plates${tower === 'B' ? '; west of the pilaster wall (8-AB4-6.1 A-A: the slab on its footing)' : ''}` };
  let ns = 0;
  const westOf = data.retwall ? wallLines(data.retwall.t) : [];
  for (const r of slab) {
    let poly: P2[] = [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]];
    for (const [nn, c] of westOf) { poly = clip2(poly, nn, c); if (poly.length < 3) break; }
    if (poly.length < 3) continue;
    if (r[2] - r[0] < 0.005 || r[3] - r[1] < 0.005) continue;
    const rect = poly.length === 4 && poly.every(([x, z]) => (Math.abs(x - r[0]) < 1e-9 || Math.abs(x - r[2]) < 1e-9) && (Math.abs(z - r[1]) < 1e-9 || Math.abs(z - r[3]) < 1e-9));
    if (rect) box(w, r[0], under, r[1], r[2], top, r[3], so); else prism(w, poly, under, top, { ...so, faces: FACE.ALL & ~FACE.PZ });
    ns++;
  }
  notes.push(`${TW}: the B6 slab on grade, El 242'-0", ${ns} pieces (SCA-1, architectural)`);
  return { notes };
}
