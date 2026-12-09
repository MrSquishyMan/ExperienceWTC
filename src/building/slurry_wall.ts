// THE SLURRY WALL (the bathtub) and TOWER B's perimeter columns.
// Source: the user's site plan 242.dxf (Revit, "Elevation 242'-0" Sub-Level No.5 (B6 Level)"), read by tools/plans/slurry_wall.py
// -> data/site/slurry_wall.json.  Registered on Tower A: its perimeter columns' centre in the DXF is (0, 0); Tower B's columns land
// on Tower A's column pattern exactly (73 of 73 positions), a check on the registration.
//   the wall: drawn as its two faces (3'-0" apart); built as one run per straight length along its centre line, El 241'-0" to
//             El 305'-0" (the user, v2.0.9: "generally, other spots we will raise later").  Runs meeting at a corner are mitred
//             (each cut on the line halving the turn: they meet face to face, no overlap); a run stopping against another (the boxes
//             on the west side) is cut at that one's face.  Faces against the soil are not built.
//   inside the wall: dug out to El 241 (the general excavation grade).  The terrain is cut to the wall's outside face exactly
//             (`SLURRY.outer`, worked out from the runs): the soil meets the wall face to face and stands over its top in one face.
//   Tower B: its perimeter columns only (the user, v2.0.9), box columns at the drawn sizes from El 241 (the bathtub floor;
//             foundations not drawn yet, ASSUMED) to El 310 (Floor 1, as Tower A's).
import data from '../../data/site/slurry_wall.json';
import { yOf } from '../core/units';
import { FACE, type World } from '../world/world';
import { buildColumn } from '../gen/column';
import { polyPlate, clip2, type P2 } from '../gen/plate';

/** the wall's outside face all round (counter-clockwise in x, z): the centre lines' graph (runs split at their T's) walked round
 *  its outer face, each edge set out by half its run's thickness, corners where neighbouring set-out lines meet */
function outerFace(): [number, number][] {
  const W = data.wall, key = (p: number[]) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`;
  const nodes = new Map<string, number[]>();
  for (const r of W) for (const p of [r.a, r.b]) nodes.set(key(p), p);
  type E = { u: string; v: string; k: number };
  const edges: E[] = [];
  W.forEach((r, k) => {
    const dx = r.b[0] - r.a[0], dz = r.b[1] - r.a[1], L = Math.hypot(dx, dz), ts = [0, L];
    for (const p of nodes.values()) {
      const t = ((p[0] - r.a[0]) * dx + (p[1] - r.a[1]) * dz) / L;
      if (t > 1e-3 && t < L - 1e-3 && Math.abs((p[0] - r.a[0]) * dz - (p[1] - r.a[1]) * dx) / L < 1e-3) ts.push(t);
    }
    ts.sort((x, y) => x - y);
    const pts = ts.map(t => [r.a[0] + (dx / L) * t, r.a[1] + (dz / L) * t]);
    pts.forEach(p => nodes.set(key(p), nodes.get(key(p)) ?? p));
    for (let i = 0; i + 1 < pts.length; i++) edges.push({ u: key(pts[i]), v: key(pts[i + 1]), k });
  });
  const adj = new Map<string, [string, number][]>();
  for (const e of edges) { (adj.get(e.u) ?? adj.set(e.u, []).get(e.u)!).push([e.v, e.k]); (adj.get(e.v) ?? adj.set(e.v, []).get(e.v)!).push([e.u, e.k]); }
  const used = new Set<string>(), N = (q: string) => nodes.get(q)!;
  let best: { area: number; cyc: [string, string, number][] } | null = null;
  for (const e of edges) for (const [s0, t0] of [[e.u, e.v], [e.v, e.u]]) {
    if (used.has(s0 + '>' + t0)) continue;
    const cyc: [string, string, number][] = [];
    let a = s0, b = t0, k = e.k;
    while (!used.has(a + '>' + b)) {
      used.add(a + '>' + b); cyc.push([a, b, k]);
      const pa = N(a), pb = N(b), ain = Math.atan2(pa[1] - pb[1], pa[0] - pb[0]);
      let pick: [number, string, number] | null = null;
      for (const [c, kk] of adj.get(b)!) {
        if (c === a && adj.get(b)!.length > 1) continue;
        const pc = N(c); let d = (ain - Math.atan2(pc[1] - pb[1], pc[0] - pb[0])) % (2 * Math.PI); if (d < 0) d += 2 * Math.PI; if (d < 1e-9) d = 2 * Math.PI;
        if (!pick || d < pick[0]) pick = [d, c, kk];
      }
      a = b; b = pick![1]; k = pick![2];
    }
    const area = cyc.reduce((s, [p, q]) => s + N(p)[0] * N(q)[1] - N(q)[0] * N(p)[1], 0) / 2;
    if (!best || area < best.area) best = { area, cyc };
  }
  // the outer face: walked with the open ground on its left; set each edge out to its left by half the run's thickness
  const lines = best!.cyc.map(([p, q, k]) => {
    const A = N(p), B = N(q), L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [-(B[1] - A[1]) / L, (B[0] - A[0]) / L];
    return { n, c: n[0] * A[0] + n[1] * A[1] + W[k].t / 2 };
  });
  const out: [number, number][] = [];
  lines.forEach((l1, i) => {
    const l2 = lines[(i + 1) % lines.length], det = l1.n[0] * l2.n[1] - l1.n[1] * l2.n[0];
    if (Math.abs(det) < 1e-6) return;   // collinear (a T on the far side): no corner
    out.push([(l1.c * l2.n[1] - l2.c * l1.n[1]) / det, (l1.n[0] * l2.c - l2.n[0] * l1.c) / det]);
  });
  return out.reverse();
}
export const SLURRY = { bottomEl: 241, topEl: 305, outer: outerFace() };
const SRC = "the user's site plan 242.dxf (El 242'-0\" B6 level): slurry wall, faces 3'-0\" apart";

export function buildSlurryWall(w: World) {
  const notes: string[] = [];
  const Y = yOf;
  // each run as one solid in its own frame: its plan a strip along its centre line, trimmed at an L corner by the mitre (the line
  // through the corner of its centre lines, halving the turn) and at a T by the face of the run it stops against
  const runs = data.wall.map(r => { const L = Math.hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]); return { ...r, d: [(r.b[0] - r.a[0]) / L, (r.b[1] - r.a[1]) / L] as P2, L }; });
  const near = (p: number[], q: number[]) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-3;
  const bot = Y(SLURRY.bottomEl), top = Y(SLURRY.topEl), H = top - bot;
  runs.forEach((r, k) => {
    const e: P2 = [-r.d[1], r.d[0]];
    let poly: P2[] = [[r.a[0] - r.d[0] * 8 - e[0] * r.t / 2, r.a[1] - r.d[1] * 8 - e[1] * r.t / 2], [r.b[0] + r.d[0] * 8 - e[0] * r.t / 2, r.b[1] + r.d[1] * 8 - e[1] * r.t / 2],
      [r.b[0] + r.d[0] * 8 + e[0] * r.t / 2, r.b[1] + r.d[1] * 8 + e[1] * r.t / 2], [r.a[0] - r.d[0] * 8 + e[0] * r.t / 2, r.a[1] - r.d[1] * 8 + e[1] * r.t / 2]];
    for (const [end, dAway] of [[r.a, r.d], [r.b, [-r.d[0], -r.d[1]]]] as [number[], P2][]) {
      const other = runs.find((o, j) => j !== k && (near(o.a, end) || near(o.b, end)));
      if (other) {   // L: the mitre, through the meeting points of the two runs' inner faces and of their outer faces
        const od: P2 = near(other.a, end) ? other.d : [-other.d[0], -other.d[1]];
        const faceLines = (rr: typeof r) => { const ee: P2 = [-rr.d[1], rr.d[0]], c = ee[0] * rr.a[0] + ee[1] * rr.a[1]; return [[ee, c + rr.t / 2], [ee, c - rr.t / 2]] as [P2, number][]; };
        const meet = ([n1, c1]: [P2, number], [n2, c2]: [P2, number]): P2 => { const det = n1[0] * n2[1] - n1[1] * n2[0]; return [(c1 * n2[1] - c2 * n1[1]) / det, (n1[0] * c2 - n2[0] * c1) / det]; };
        const [f1, f2] = faceLines(r), [g1, g2] = faceLines(other);
        const bis: P2 = [dAway[0] + od[0], dAway[1] + od[1]];
        const diag = [[meet(f1, g1), meet(f2, g2)], [meet(f1, g2), meet(f2, g1)]].map(([p, q]) => { const v: P2 = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...v); return { p, v: [v[0] / l, v[1] / l] as P2 }; })
          .sort((x, y) => Math.abs(y.v[0] * bis[0] + y.v[1] * bis[1]) - Math.abs(x.v[0] * bis[0] + x.v[1] * bis[1]))[0];
        let n: P2 = [-diag.v[1], diag.v[0]];
        if (n[0] * dAway[0] + n[1] * dAway[1] > 0) n = [-n[0], -n[1]];
        poly = clip2(poly, n, n[0] * diag.p[0] + n[1] * diag.p[1]);
      } else {       // T: the face of the run whose centre line this end lies on
        let best = -1, bd = Infinity;
        runs.forEach((o, j) => { if (j === k) return; const oe: P2 = [-o.d[1], o.d[0]], dist = Math.abs((end[0] - o.a[0]) * oe[0] + (end[1] - o.a[1]) * oe[1]); if (dist < bd) { bd = dist; best = j; } });
        const o = runs[best], oe: P2 = [-o.d[1], o.d[0]];
        const q: P2 = [end[0] + dAway[0] * 3, end[1] + dAway[1] * 3], sg = Math.sign((q[0] - o.a[0]) * oe[0] + (q[1] - o.a[1]) * oe[1]);
        const n: P2 = [-sg * oe[0], -sg * oe[1]];
        poly = clip2(poly, n, n[0] * o.a[0] + n[1] * o.a[1] - o.t / 2);
      }
    }
    const loc = poly.map(p => [(p[0] - r.a[0]) * r.d[0] + (p[1] - r.a[1]) * r.d[1], (p[0] - r.a[0]) * e[0] + (p[1] - r.a[1]) * e[1]] as P2);
    // local x along the run, y = e (its left), z = x × y = down: faces +y / -y are the run's two faces, -z its top
    let faces = FACE.NZ | FACE.PX | FACE.NX;
    if (r.inPos) faces |= FACE.PY;
    if (r.inNeg) faces |= FACE.NY;
    polyPlate(w, [r.a[0], (top + bot) / 2, r.a[1]], [r.d[0], 0, r.d[1]], [e[0], 0, e[1]], loc, H,
      { mat: 'concrete', faces, texel: 2, src: `${SRC}; El ${SLURRY.bottomEl} to ${SLURRY.topEl} (the user); mitred at its corners`, tag: `slurry:wall:${k}` });
  });
  notes.push(`slurry wall: ${data.wall.length} runs, El ${SLURRY.bottomEl}-${SLURRY.topEl}, 3'-0" thick (242.dxf)`);
  for (const [i, c] of data.towerB_perimeter_columns.entries()) {
    buildColumn(w, { id: `B${i}`, x: c.x, z: c.z, sx: c.sx, sz: c.sz, kind: 'perimeter' }, SLURRY.bottomEl, 310,
      `${SRC.replace('slurry wall, faces 3\'-0" apart', 'Tower B perimeter column at its drawn size')}; El 241 (bathtub floor, ASSUMED: no foundations yet) to El 310`, 'col:towerB:perimeter');
  }
  notes.push(`Tower B: ${data.towerB_perimeter_columns.length} perimeter columns (centre ${data.towerB_centre.join(', ')} ft from Tower A's)`);
  return { notes };
}
