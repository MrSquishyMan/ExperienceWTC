// TOWER A — THE FOUNDATIONS (v2.1.1), structural: the footings (each filling its pit in the rock), the continuous strip footing under
// the exterior walls, the grillages, the base plates and their grout, the anchor bolts; the rock cut to the excavation grades and the
// filter stone over it.  Data: data/tower_a/foundations.json, written by tools/plans/foundations.py (every schedule transcribed
// there, with its sheet); readings: docs/readings/foundations.md.
//   The user (v2.1): R-72's footings are the pits dug out, filled with concrete; the elevation in ( ) is the pit's bottom, SA-1's the
//   footing's top: the footing's depth is the difference.  Joined footings (R-72) are one pit: each column's SA-1 footing rises to its
//   own top, the rest of the pit stops at the lower one (the user: ok).  Concrete that encases steel (the base plate and grillage
//   encasements, the grade beam over the strip, the column casings) and the B6 slab are architectural: next rounds, tagged arch:.
//   The filter stone stays with the ground (the user).
// Grillages (SA-151, SA-152): the lower tier's beams run north-south (z), spread over L1 in x out to out; the upper tier's run
// east-west (x) over L4 in z; the base plate on top; the plate's top at El 241'-0" (SA-1, typical grillage detail).  American
// Standard I beams have their flanges' inside faces sloped 16 2/3 %: built exactly (each flange half one cut plate), fillets in 8
// strips like the columns' (k - the flange's thickness at the web).
import { yOf } from '../core/units';
import { FACE, type World } from '../world/world';
import { polyPlate, type P2 } from '../gen/plate';
import type { Terrain } from '../world/terrain';
import type { V3 } from '../core/math';
import data from '../../data/tower_a/foundations.json';

const IN = 1 / 12;
const STEEL = 'steel_primer', CONC = 'concrete', STONE = 'filter_stone';
const SRC = 'data/tower_a/foundations.json';
interface Shape { d: number; bf: number; tf: number; tw: number; k: number; kind: string; src: string }
const SH = data.shapes as Record<string, Shape>;
export const FDN = { ref: data.ref, half: data.half, excavation: data.excavation, stoneTop: 242 - 0.5 };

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

export function buildFoundations(w: World, ter: Terrain): { notes: string[] } {
  const notes: string[] = [];
  const { ref: R, half: H } = data, O = R + H, I = R - H;
  // ---------------------------------------------------------------- the rock: the tower's general excavation, the strip, the pits
  ter.excavate(-O, -O, O, O, yOf(data.excavation), 'R-72 rev 6: general excavation grade El 239\'-0" inside Tower A');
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
      prism(w, ch, s.bottom, s.top, { mat: CONC, src: `${SRC}: ${s.src}; the outer corner chamfered (R-72 draws the NW, SW, SE corners cut; legs to the side wall's reference line, ASSUMED from the scale)`, tag: 'fdn:strip', texel: 1 / 2 });
    } else {
      ter.excavate(s.x0, s.z0, s.x1, s.z1, yOf(s.bottom), `R-72: the strip footing's pit (${s.src})`);
      box(w, s.x0, s.bottom, s.z0, s.x1, s.top, s.z1, { mat: CONC, src: `${SRC}: ${s.src}`, tag: 'fdn:strip', texel: 1 / 2 });
    }
  }
  for (const p of data.pits) {
    ter.excavate(p.x0, p.z0, p.x1, p.z1, yOf(p.bottom), `R-72: the pit for ${p.cols.join(', ')}`);
    const lo = Math.min(...p.parts.map(q => q.top));
    box(w, p.x0, p.bottom, p.z0, p.x1, lo, p.z1, { mat: CONC, src: `${SRC}: ${p.src}`, tag: `fdn:footing:${p.cols.join('-')}`, texel: 1 / 2 });
    for (const q of p.parts) if (q.top > lo + 1e-6)
      box(w, q.x0, lo, q.z0, q.x1, q.top, q.z1, { mat: CONC, src: `${SRC}: ${p.src}; ${q.col}'s footing to its own top El ${q.top.toFixed(2)} (SA-1)`, tag: `fdn:footing:${q.col}`, texel: 1 / 2 });
  }
  notes.push(`Tower A: ${data.pits.length} footing pits (${data.pits.reduce((n, p) => n + p.cols.length, 0)} footings) and the strip footing (${data.strip.length} stretches), R-72 / SA-1`);

  // ---------------------------------------------------------------- the filter stone: El 239 to the slab's underside, inside the strip, round the pits
  {
    const holes = data.pits.map(p => [p.x0, p.z0, p.x1, p.z1]);
    const xs = [...new Set([-I, I, ...holes.flatMap(h => [h[0], h[2]])])].filter(v => v >= -I && v <= I).sort((a, b) => a - b);
    const zs = [...new Set([-I, I, ...holes.flatMap(h => [h[1], h[3]])])].filter(v => v >= -I && v <= I).sort((a, b) => a - b);
    const nx = xs.length - 1, nz = zs.length - 1, used = new Uint8Array(nx * nz);
    const open = (i: number, j: number) => { const x = (xs[i] + xs[i + 1]) / 2, z = (zs[j] + zs[j + 1]) / 2; return !holes.some(h => x > h[0] && x < h[2] && z > h[1] && z < h[3]); };
    let n = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      if (used[j * nx + i] || !open(i, j)) continue;
      let a = 1; while (i + a < nx && !used[j * nx + i + a] && open(i + a, j)) a++;
      let b = 1; grow: while (j + b < nz) { for (let k = 0; k < a; k++) if (used[(j + b) * nx + i + k] || !open(i + k, j + b)) break grow; b++; }
      for (let q = 0; q < b; q++) for (let k = 0; k < a; k++) used[(j + q) * nx + i + k] = 1;
      box(w, xs[i], data.excavation, zs[j], xs[i + a], FDN.stoneTop, zs[j + b], { mat: STONE, faces: FACE.ALL & ~FACE.NY,
        src: 'SCA-1 note 1: the slab on prepared filter stone (6" slab, top El 242\'-0"); 8-AB4-2.1; on the rock at the general excavation grade El 239\'-0" (R-72)', tag: 'fdn:filter', texel: 1 });
      n++;
    }
    notes.push(`Tower A: filter stone El 239'-0" - 241'-6" in ${n} pieces (round the pits)`);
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
    box(w, p.x - p.sx / 2, bot, p.z - p.sz / 2, p.x + p.sx / 2, p.top, p.z + p.sz / 2, { mat: STEEL, src: `${SRC}: ${p.src}`, tag });
    if (p.X) {
      // 704 is rolled with its depth along x (columns.json): its plate X turned to suit (X 19" across the flanges, z; Y 22" along the depth, x)
      const [xx, zz] = p.col === '704' ? [p.X.sz, p.X.sx] : [p.X.sx, p.X.sz];
      box(w, p.x - xx / 2, p.X.top - p.X.t, p.z - zz / 2, p.x + xx / 2, p.X.top, p.z + zz / 2, { mat: STEEL, src: `${SRC}: ${p.X.src}${p.col === '704' ? '; turned with the rolled column (its depth along x)' : ''}`, tag: `${tag}:X` });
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
  notes.push(`Tower A: ${data.plates.length} base plates with their grout (SA-152)`);

  // ---------------------------------------------------------------- grillages
  for (const g of data.grillages) {
    const tag = `fdn:grillage:${g.col}`, lo = SH[g.lower.shape], up = SH[g.upper.shape];
    const pt = g.plate.t * IN, ePl = g.top - pt, eUp = ePl - up.d * IN, eLo = eUp - lo.d * IN;
    const src = `${SRC}: ${g.src}`;
    box(w, g.x - g.plate.sx / 2, ePl, g.z - g.plate.sz / 2, g.x + g.plate.sx / 2, g.top, g.z + g.plate.sz / 2, { mat: STEEL, src: `${src}; base PL ${(g.plate.sx * 12).toFixed(0)}" x ${g.plate.t}" x ${(g.plate.sz * 12).toFixed(1)}"`, tag: `${tag}:plate` });
    // lower tier: n beams along z, out to out L1 in x
    const xsLo: number[] = [];
    for (let i = 0; i < g.lower.n; i++) xsLo.push(g.x - g.lower.span / 2 + lo.bf * IN / 2 + (i * (g.lower.span - lo.bf * IN)) / (g.lower.n - 1));
    for (const x of xsLo) beam(w, 'z', x, g.z, eLo, g.lower.len, lo, `${tag}:lower`, `${src}; lower tier ${g.lower.n}-${g.lower.shape}, ${g.lower.len.toFixed(3)} ft long, eq. spaced in ${g.lower.span.toFixed(3)} ft`);
    const zsUp: number[] = [];
    for (let i = 0; i < g.upper.n; i++) zsUp.push(g.z - g.upper.span / 2 + up.bf * IN / 2 + (i * (g.upper.span - up.bf * IN)) / (g.upper.n - 1));
    for (const z of zsUp) beam(w, 'x', g.x, z, eUp, g.upper.len, up, `${tag}:upper`, `${src}; upper tier ${g.upper.n}-${g.upper.shape}, ${g.upper.len.toFixed(3)} ft long, eq. spaced in ${g.upper.span.toFixed(3)} ft`);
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
  notes.push(`Tower A: ${data.grillages.length} grillages (SA-151, SA-152)`);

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
      const o = { mat: STEEL, src: `${SRC}: ${a.src}`, tag: `fdn:anchor:${a.col}` };
      box(w, x - r, bottom, z - r, x + r, p.top, z + r, { ...o, hide: true });
      if (top > p.top + nutT + 1e-6) roundBar(w, x, z, p.top + nutT, top, r, 16, o);
      hexNut(w, x, z, p.top, p.top + nutT, af, { ...o, src: `${o.src}; 1" heavy hex nut (1 5/8" across flats)` });
      nb++;
    }
  }
  notes.push(`Tower A: ${nb} anchor bolts (SA-151)`);
  return { notes };
}
