// v2.19.13 (the user: conduits "in general are a little different than normal pipes. its not often you see them straying on their own in some crazy zig zag pattern"): the straightest way for a conduit between two places, a bend as dear as
// several feet.  Not a fine grid as route3d.mjs: only the lines through both ends, some beside them, and the heights that offer a hold (tight under a slab, under the beams).  Every stretch is held against the true boxes; walls and slabs are
// gone through squarely, with room for the bend before and after.  Spoken to line by line in JSON by tools/plans/straight.py: {put: [[box, kind]..]} (0 solid, 1 to be gone through squarely, 2 another conduit, a box, a light: kept .035 ft
// clear of, but at one's own ends), {way: {A, E, r, levels, side, bend, limit, near, grid}} -> {c, P, a, e, n} or null.
import readline from 'node:readline';
const DIR = { 'x+': [0, 1], 'x-': [0, -1], 'y+': [1, 1], 'y-': [1, -1], 'z+': [2, 1], 'z-': [2, -1] }, WAYS = Object.values(DIR), R4 = v => Math.round(v * 1e4) / 1e4;
const C = 1.5, X0 = -105, Y0 = 240, NX = 140, NY = 18, cell = new Array(NX * NX * NY), I = (v, o, n) => Math.max(0, Math.min(n - 1, Math.floor((v - o) / C)));   // (what stands in each 18" cube)
let TOL = 0.2; /* how far round one's own end what one enters may be touched: a thick conduit's own width */ let mine = null; const gone = new Set();   // (whose own lines do not count; what was taken up)
const SURF = [], faces = new Array(NX * NX * NY), LINES = new Set();   // (the faces a conduit is fastened to: slabs, beams, walls)
function put(b, kind, id, surf) { if (surf) { SURF.push(b); for (let a = I(b[0], X0, NX); a <= I(b[3], X0, NX); a++) for (let c = I(b[2], X0, NX); c <= I(b[5], X0, NX); c++) for (let y = I(b[1], Y0, NY); y <= I(b[4], Y0, NY); y++) (faces[(a * NX + c) * NY + y] ??= []).push(b); } if (b[4] < Y0 || b[1] > Y0 + NY * C) return; const e = [b, kind, id, surf ? 1 : 0]; for (let a = I(b[0] - 0.04, X0, NX); a <= I(b[3] + 0.04, X0, NX); a++) for (let c = I(b[2] - 0.04, X0, NX); c <= I(b[5] + 0.04, X0, NX); c++) for (let y = I(b[1] - 0.04, Y0, NY); y <= I(b[4] + 0.04, Y0, NY); y++) (cell[(a * NX + c) * NY + y] ??= []).push(e); }
function hit(q, k, ends, walls) {
  const a1 = I(q[3], X0, NX), c1 = I(q[5], X0, NX), y1 = I(q[4], Y0, NY);
  for (let a = I(q[0], X0, NX); a <= a1; a++) for (let c = I(q[2], X0, NX); c <= c1; c++) for (let y = I(q[1], Y0, NY); y <= y1; y++) for (const [b, kind, id] of cell[(a * NX + c) * NY + y] ?? []) {
    const m = kind === 2 ? 0.035 : kind === 3 ? 0.002 /* (a light's housing: a conduit goes close over it) */ : -0.004; if (b[3] + m <= q[0] || b[0] - m >= q[3] || b[4] + m <= q[1] || b[1] - m >= q[4] || b[5] + m <= q[2] || b[2] - m >= q[5]) continue;
    if (id !== undefined && (id === mine || gone.has(id))) continue; if (kind === 0) return true; if (kind === 4) { if (k !== 1) return true; continue; } /* (over a floor, below head height: only straight up and down) */ if (kind === 1) { if (!walls || b[k + 3] - b[k] > 1.75) return true; continue; }
    if (!ends.some(e => { for (let z = 0; z < 3; z++) if (Math.max(b[z], q[z]) < e[z] - TOL || Math.min(b[z + 3], q[z + 3]) > e[z] + TOL || b[z] > e[z] + 0.12 || b[z + 3] < e[z] - 0.12) return false; return true; })) return true;   // (what it leaves or enters: there alone, not through the rest of it)
  }
  return false;
}
// v2.19.13 (the user: "you should be hugging surfaces and ceilings; if the beginning and end are in the corridor you shouldn't be taking it out of the corridor floating"): is there a face to fasten it to within `m` of this stretch
function held(q) {
  const a1 = I(q[3], X0, NX), c1 = I(q[5], X0, NX), y1 = I(q[4], Y0, NY);
  for (let a = I(q[0], X0, NX); a <= a1; a++) for (let c = I(q[2], X0, NX); c <= c1; c++) for (let y = I(q[1], Y0, NY); y <= y1; y++) for (const b of faces[(a * NX + c) * NY + y] ?? []) if (b[3] > q[0] && b[0] < q[3] && b[4] > q[1] && b[1] < q[4] && b[5] > q[2] && b[2] < q[5]) return true;
  return false;
}
/** what a foot of it costs: on a slab, a beam or a wall 1; from beam to beam (none farther off than 4 ft before and behind) `span`; on nothing `loose`; and each wall gone through `wall` more */
const HOLD = 0.3;
function lie(p, q, k, r, o) {
  const a = Math.min(p[k], q[k]), b = Math.max(p[k], q[k]), n = Math.max(1, Math.round((b - a) / 1.5)); let c = 0;
  for (let j = 0; j < n; j++) {
    const s0 = a + (b - a) * j / n, s1 = a + (b - a) * (j + 1) / n, m = r + HOLD, box = (x0, x1) => { const v = [0, 1, 2].map(z => z === k ? x0 : p[z] - m).concat([0, 1, 2].map(z => z === k ? x1 : p[z] + m)); return v; };
    c += (s1 - s0) * (held(box(s0, s1)) ? 1 : k !== 1 && held(box(s0 - 4, s0)) && held(box(s1, s1 + 4)) ? o.span : k === 1 ? o.fall : o.loose);
  }
  if (o.wall) { const u = tubeOf(p, q, r), a0 = I(u[0], X0, NX), a1 = I(u[3], X0, NX), c0 = I(u[2], X0, NX), c1 = I(u[5], X0, NX), y0 = I(u[1], Y0, NY), y1 = I(u[4], Y0, NY); let last = null; for (let x = a0; x <= a1; x++) for (let z = c0; z <= c1; z++) for (let y = y0; y <= y1; y++) for (const [w, kind] of cell[(x * NX + z) * NY + y] ?? []) if (kind === 1 && w[3] > u[0] && w[0] < u[3] && w[4] > u[1] && w[1] < u[4] && w[5] > u[2] && w[2] < u[5]) { const mid = (w[k] + w[k + 3]) / 2; if (mid >= a && mid < b && last === null) last = mid; } if (last !== null) c += o.wall; }
  return c;
}
const tubeOf = (a, b, r) => [0, 1, 2].map(k => Math.min(a[k], b[k]) - r).concat([0, 1, 2].map(k => Math.max(a[k], b[k]) + r));
function way({ A, E, r, levels, side = 7, bend = 6, low = 0.02, limit = 1e6, near = 0.42, grid = 1, span = 1.25, loose = 3, fall = loose, wall = 25, hurry = 1.35, only = false /* these levels and no others */, body = 1 /* v2.19.14: 0: never a corner without room for its bend */, stay = 0 /* a foot off the first level costs this more */ }) {
  const ends = [...A, ...E].map(q => q[0]), lo = [0, 1, 2].map(k => Math.min(...ends.map(p => p[k]))), hi = [0, 1, 2].map(k => Math.max(...ends.map(p => p[k]))), G = [0, 1, 2].map(k => {
    const keep = new Set(ends.map(p => R4(p[k]))), v = new Set(keep);
    // (tight on the faces round about: under slabs and beams, on the walls; two more beside each, for one's neighbours)
    for (const b of SURF) {
      let far = false; for (let z = 0; z < 3; z++) if (b[z] > hi[z] + (z === 1 ? 14 : 4) || b[z + 3] < lo[z] - (z === 1 ? 2 : 4)) far = true; if (far) continue;
      if (k === 1) { if (!only && b[3] - b[0] > 0.3 && b[5] - b[2] > 0.3 && Math.max(b[3] - b[0], b[5] - b[2]) > 1.5 && b[1] > 248) for (const o of [0, 0.14]) v.add(R4(b[1] - r - 0.015 - o)); }
      else if (b[4] - b[1] > 2.5 && b[5 - k] - b[2 - k] > 1) for (const o of [0, 0.14, 0.27]) { v.add(R4(b[k] - r - 0.015 - o)); v.add(R4(b[k + 3] + r + 0.015 + o)); }
    }
    if (k === 1) for (const y of levels) v.add(y); else { for (const p of ends) for (const o of [0.5, 0.75, 1, 1.5, 2, 3, 4]) { v.add(R4(p[k] + o)); v.add(R4(p[k] - o)); } if (grid) { const n = Math.floor((hi[k] - lo[k] + 2 * side) / grid); for (let j = 0; j <= n; j++) v.add(R4(lo[k] - side + (hi[k] - lo[k] + 2 * side) * j / Math.max(1, n))); } }
    const L = []; for (const w of [...v].sort((a, b) => a - b)) { if (L.length && w - L[L.length - 1] < (k === 1 ? 0.12 : 0.1) && !(keep.has(w) && keep.has(L[L.length - 1]))) { if (keep.has(w)) L[L.length - 1] = w; continue; } L.push(w); } return L; });
  const N = G.map(L => L.length); if (process.env.TRACE) console.error('grid', N.join('x')); const top = Math.max(...levels), idx = G.map(L => new Map(L.map((v, j) => [v, j]))), nid = p => ((idx[0].get(R4(p[0])) * N[1]) + idx[1].get(R4(p[1]))) * N[2] + idx[2].get(R4(p[2])), at = n => [G[0][Math.floor(n / N[2] / N[1])], G[1][Math.floor(n / N[2]) % N[1]], G[2][n % N[2]]], ST = [N[1] * N[2], N[2], 1];
  const goal = new Map(); E.forEach(([p, d], j) => { const [k, g] = DIR[d]; goal.set(nid(p) * 6 + k * 2 + (-g > 0 ? 0 : 1), j); });
  const est = (p, k, g) => { let m = Infinity; for (const [q] of E) { let s = 0, n = 0; for (let j = 0; j < 3; j++) { const v = Math.abs(p[j] - q[j]); if (v > 1e-6) { s += v; n++; } } m = Math.min(m, s + bend * Math.max(0, n - ((q[k] - p[k]) * g > 1e-6 ? 1 : 0))); } return m * hurry; };
  // state: node * 12 + way * 2 + (room for a bend behind it)
  const H = [], best = new Map(), prev = new Map(), runs = new Map(), first = new Map(), done = new Set(), memo = new Map(), tight = new Set(), push = (f, s, c) => { H.push([f, s, c]); let i = H.length - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } }, pop = () => { const t = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { let a = 2 * i + 1; if (a >= H.length) break; if (a + 1 < H.length && H[a + 1][0] < H[a][0]) a++; if (H[i][0] <= H[a][0]) break; [H[a], H[i]] = [H[i], H[a]]; i = a; } } return t; };
  A.forEach(([p, d], j) => { const [k, g] = DIR[d], s = nid(p) * 12 + (k * 2 + (g > 0 ? 0 : 1)) * 2; best.set(s, 0); runs.set(s, 0.3); first.set(s, j); push(est(p, k, g), s, 0); });
  const tube = (a, b) => [0, 1, 2].map(k => Math.min(a[k], b[k]) - r).concat([0, 1, 2].map(k => Math.max(a[k], b[k]) + r));
  const paid = new Map(), cost = (y, p, q, k) => { let v = paid.get(y); if (v === undefined) paid.set(y, (v = lie(p, q, k, r, { span, loose, fall, wall }))); return v; };
  let n = 0;
  while (H.length) {
    const [, s, c] = pop(); if (done.has(s)) continue; done.add(s); if (++n > limit) { if (process.env.TRACE) console.error('limit', n); return null; } const nd = Math.floor(s / 12), w = Math.floor(s % 12 / 2), k = w >> 1, g = w & 1 ? -1 : 1, p = at(nd), run = runs.get(s);
    if (goal.has(nd * 6 + w) && prev.has(s)) { const P = []; let q = s, last = s; while (q !== undefined) { P.push(at(Math.floor(q / 12))); last = q; q = prev.get(q); } P.reverse(); const Q = P.filter((v, j) => !j || j === P.length - 1 || [0, 1, 2].some(z => (Math.abs(v[z] - P[j - 1][z]) > 1e-9) !== (Math.abs(P[j + 1][z] - v[z]) > 1e-9))); return { c, P: Q, lb: Q.slice(1, -1).filter(v => tight.has(v.map(R4).join())), a: first.get(last), e: goal.get(nd * 6 + w), n }; }
    const room = (j, z, v) => { const y = -(nd * 6 + j) - 1; let o = memo.get(y); if (o === undefined) { const q = [...p]; q[z] += v * near; o = !hit(tube(p, q), z, ends, false); memo.set(y, o); } return o; };
    // (a bend cuts its corner: three places of its curve; where that is not free but the corner itself is, a conduit body, dearer)
    const RB = 0.376 * r / 0.0438 > 0.8 ? 0.8 : Math.max(0.376, 0.376 * r / 0.0618), curve = j => { const y = -(1e9 + nd * 36 + w * 6 + j); let o = memo.get(y); if (o === undefined) { const [k2, g2] = WAYS[j]; o = 1; for (const a of [22.5, 45, 67.5]) { const u = RB * (1 - Math.sin(a * Math.PI / 180)), v = RB * (1 - Math.cos(a * Math.PI / 180)), q = [...p]; q[k] -= g * u; q[k2] += g2 * v; const h = tube(q, q).map((v, z) => v + (z < 3 ? -0.022 : 0.022)); if (hit(h, k, ends, false)) { o = 0; break; } } if (!o && !hit([p[0] - 0.055, p[1] - 0.055, p[2] - 0.055, p[0] + 0.055, p[1] + 0.055, p[2] + 0.055], k, ends, false)) o = 2; memo.set(y, o); } return o; };
    for (let j = 0; j < 6; j++) {
      const [k2, g2] = WAYS[j]; if (k2 === k && g2 !== g) continue; const turn = j !== w; if (turn && (run < 0.7 || !prev.has(s) || !room(w ^ 1, k, -g) || !room(j, k2, g2))) continue; const bent = turn ? curve(j) : 1; if (!bent || bent === 2 && !body) continue;
      const i2 = (k2 === 0 ? Math.floor(nd / ST[0]) : k2 === 1 ? Math.floor(nd / N[2]) % N[1] : nd % N[2]) + g2; if (i2 < 0 || i2 >= N[k2]) continue; const nd2 = nd + g2 * ST[k2], q = at(nd2), y = (g2 > 0 ? nd : nd2) * 3 + k2; let o = memo.get(y); if (o === undefined) { o = !hit(tube(p, q), k2, ends, true); memo.set(y, o); } if (!o) continue;
      const l = Math.abs(q[k2] - p[k2]), c2 = c + cost(y, p, q, k2) + l * (k2 !== 1 ? low * Math.max(0, top - q[1]) : 0) + (stay && k2 !== 1 && Math.abs(q[1] - levels[0]) > 0.02 ? l * stay : 0) + (turn ? bend + (bent === 2 ? 9 : 0) : 0), run2 = turn ? l : run + l, t = nd2 * 12 + j * 2 + (run2 >= 0.7 ? 1 : 0); if (c2 < (best.get(t) ?? 1e9) - 1e-9 && !done.has(t)) { best.set(t, c2); prev.set(t, s); if (bent === 2) tight.add(p.map(R4).join()); runs.set(t, run2); push(c2 + est(q, k2, g2), t, c2); }
    }
  }
  return null;
}
/** what a way that is there already costs by the same measure */
const worth = ({ P, r, levels, bend = 6, low = 0.02, span = 1.25, loose = 3, fall = loose, wall = 25 }) => { const top = Math.max(...levels); let c = bend * (P.length - 2); for (let j = 0; j + 1 < P.length; j++) { const d = [0, 1, 2].map(k => Math.abs(P[j][k] - P[j + 1][k])), k = d.indexOf(Math.max(...d)); c += lie(P[j], P[j + 1], k, r, { span, loose, fall, wall }) + (k !== 1 ? d[k] * low * Math.max(0, top - P[j][1]) : 0); } return c; };
readline.createInterface({ input: process.stdin }).on('line', l => { const m = JSON.parse(l); if (m.put) { for (const [b, k, id, s] of m.put) put(b, k, id ?? undefined, s); return; } if (m.drop !== undefined) { gone.add(m.drop); return; } if (m.worth) { process.stdout.write(JSON.stringify(worth(m.worth)) + '\n'); return; } mine = m.way.mine ?? null; TOL = Math.max(0.2, m.way.r + 0.06); process.stdout.write(JSON.stringify(way(m.way)) + '\n'); });
