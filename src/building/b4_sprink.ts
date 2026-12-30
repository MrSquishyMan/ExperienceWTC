// TOWER A: B4's sprinklers (v2.20.9), as installed: Courter-Sand-Margolin's shop drawings SP-1 rev 6 and SP-2 rev 7 (contract WTC-510.00, 2-7-75); places in data/tower_a/b4_sprink.json (tools/plans/b4_sprink.ts).
//   Black steel pipe with screwed fittings, hung from inserts in B3's slab; 1/2" heads: upright and pendent brass, flush pendent chrome where there is a ceiling.  The make of heads and fittings is on no sheet: their
//   shapes and sizes are the common ones of the time (125 lb cast iron screwed fittings; heads of 1/2" orifice with a soldered link), ASSUMED; the pipe unpainted (ASSUMED).
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import { World, type Solid } from '../world/world';
import { mover } from '../gen/door';
import { Kit } from '../gen/kit';
import type { P2 } from '../gen/plate';
import { openLater } from '../gen/openings';
import { add, barrelNormal, cross, dot, hangLater, inch, len, OD, pipeRun, sub, unit, type PipeDef } from '../gen/mep';
import D from '../../data/tower_a/b4_sprink.json';

interface Run { name: string; size: number; pts: V3[]; valves: PipeDef['valves']; end?: 'floor'; flow?: [number, number]; what: string }
interface Out { d: V3; s: number; to: V3 }
interface Node { p: V3; line: string; out: Out[]; head?: string }
/** 125 lb cast iron screwed fittings: center to face, the band's outside diameter, its width (inches) */
const FIT: Record<string, [number, number, number]> = { '0.5': [1.12, 1.34, 0.25], '1': [1.5, 1.95, 0.38], '1.25': [1.75, 2.39, 0.42], '1.5': [1.94, 2.68, 0.45], '2': [2.25, 3.28, 0.5], '2.5': [2.7, 3.86, 0.6], '3': [3.08, 4.62, 0.65], '4': [3.79, 5.79, 0.75], '5': [4.5, 7.05, 0.85] };
const IRON = 'cast_iron', PIPE = 'pipe_black', SRC = 'SP-1 rev 6, SP-2 rev 7 (WTC-510.00), as installed', T0 = 'plumb:b4:sprinkler', I3: [V3, V3, V3] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const O: V3 = [0, 0, 0], rb = (s: number) => inch(FIT[String(s)][1] / 2 - 0.13), key = (p: V3) => p.map(v => Math.round(v * 500)).join(',');
const snap = (d: V3): V3 => { const m = Math.max(...d.map(Math.abs)), q = d.map(v => Math.abs(v) > m * 0.45 ? Math.sign(v) : 0) as V3; return unit(q); };
/** two ways across d, the first level where it can be */
const sides = (d: V3): [V3, V3] => { const u: V3 = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : unit(cross([0, 1, 0], d)); return [u, cross(d, u)]; };

/** the plan tool builds the world without them, to look for their way through it */
export const SPRINKLERS = { build: true };
export function buildB4Sprink(w: World): string {
  if (!SPRINKLERS.build) return 'no sprinklers';
  const at = ([x, e, z]: number[]): V3 => [x, yOf(e), z], N = new Map<string, Node>(), errors: string[] = [];
  const node = (p: V3, line: string) => { const k = key(p); let n = N.get(k); if (!n) N.set(k, n = { p, line, out: [] }); return n; };
  for (const q of D.pipes) { const a = at(q.a), b = at(q.b); if (len(sub(a, b)) < 0.02) continue; const t = unit(sub(b, a)); node(a, q.line).out.push({ d: t, s: q.size, to: b }); node(b, q.line).out.push({ d: [-t[0], -t[1], -t[2]], s: q.size, to: a }); }
  for (const h of D.heads) { const n = node(at(h.at), h.line); n.head = h.kind; if (h.kind !== 'F' || h.at[1] - (h as { ceil: number }).ceil > 0.205) n.out.push({ d: h.kind === 'S' ? (h as unknown as { dir: V3 }).dir : [0, h.kind === 'U' ? 1 : -1, 0], s: 0.5, to: n.p }); }
  for (const h of D.hoses as unknown as { line: string; at: number[]; dir: V3; size: number }[]) { const n = node(at(h.at), h.line), none = add(n.p, h.dir, 77); n.out.push({ d: h.dir, s: h.size, to: none }, { d: [0, -1, 0], s: 1, to: none }); }
  // ---------------------------------------------------------------- the risers with their valves: what ends on the grid is fitted to it
  const runs = (D.runs as unknown as Run[]).map(r => ({ ...r, pts: r.pts.map(at) }));
  for (const r of runs) for (const e of [0, r.pts.length - 1]) { const p = r.pts[e], q = r.pts[e ? e - 1 : 1]; if (Math.abs(p[1]) > 27 && Math.abs(p[1]) < 38) node(p, r.name).out.push({ d: unit(sub(q, p)), s: r.size, to: q }); }
  // (a length is parted where another one, a head or a riser comes onto it)
  { const C = new Map<string, V3[]>(), cell = (p: V3) => `${Math.floor(p[0] / 6)},${Math.floor(p[2] / 6)}`; for (const n of N.values()) { const c = cell(n.p); if (!C.has(c)) C.set(c, []); C.get(c)!.push(n.p); }
    for (const [k, n] of [...N]) for (const o of [...n.out]) { const j = key(o.to); if (o.s === 0.5 || !N.has(j) || k > j || runs.some(r => [0, r.pts.length - 1].some(e => key(r.pts[e]) === k && key(r.pts[e ? e - 1 : 1]) === j))) continue; const L = len(sub(o.to, n.p)), on: [number, V3][] = [], lo = [0, 2].map(i => Math.floor((Math.min(n.p[i], o.to[i]) - 0.1) / 6)), hi = [0, 2].map(i => Math.floor((Math.max(n.p[i], o.to[i]) + 0.1) / 6));
      for (let x = lo[0]; x <= hi[0]; x++) for (let z = lo[1]; z <= hi[1]; z++) for (const p of C.get(`${x},${z}`) ?? []) { const s = dot(sub(p, n.p), o.d); if (s > 0.02 && s < L - 0.02 && len(sub(p, add(n.p, o.d, s))) < 0.012) on.push([s, p]); }
      if (!on.length) continue; on.sort((a, b) => a[0] - b[0]); const m = N.get(j)!, back: V3 = [-o.d[0], -o.d[1], -o.d[2]], q = [n.p, ...on.map(v => v[1]), m.p]; o.to = q[1]; m.out.find(v => key(v.to) === k && v.s === o.s)!.to = q[q.length - 2]; for (let i = 1; i + 1 < q.length; i++) N.get(key(q[i]))!.out.push({ d: back, s: o.s, to: q[i - 1] }, { d: o.d, s: o.s, to: q[i + 1] }); } }
  // ---------------------------------------------------------------- lengths that go on straight through a place with nothing on it are one
  for (const [k, n] of N) if (n.out.length === 2 && !n.head && n.out[0].s === n.out[1].s && dot(n.out[0].d, n.out[1].d) < -0.9999) {
    const [a, b] = n.out, A = N.get(key(a.to)), B = N.get(key(b.to)); if (!A || !B) continue; const ia = A.out.findIndex(o => key(o.to) === k), ib = B.out.findIndex(o => key(o.to) === k); if (ia < 0 || ib < 0) continue; A.out[ia].to = B.p; B.out[ib].to = A.p; N.delete(k); }
  // ---------------------------------------------------------------- the fittings
  const reach = new Map<string, number>(); let fits = 0;
  for (const [k, n] of N) {
    const O = n.out.map(o => ({ ...o, u: snap(o.d) })).sort((a, b) => b.s - a.s), c = rb(O[0].s), tag = `${T0}:${n.line.replace(/[^\w.-]+/g, '_')}`, K = new Kit(w, { o: n.p, z: [1, 0, 0], y: [0, 1, 0], d: [0, 0, 1] }, SRC, tag), L = (s: number) => c + inch(FIT[String(s)][0]) - rb(s); fits++;
    for (const o of O) reach.set(`${k}|${key(o.to)}|${o.s}`, L(o.s)); const thru = O.flatMap((a, i) => O.slice(i + 1).filter(b => dot(a.u, b.u) < -0.999).map(b => [a, b])).sort((a, b) => b[0].s + b[1].s - a[0].s - a[1].s)[0];
    const what = `a screwed fitting, ${O.map(o => `${o.s}"`).join(' x ')}`, along = (d: V3) => { const [u, v] = sides(d); return new Kit(w, { o: n.p, z: d, y: u, d: v }, SRC, tag); }, band = (o: { u: V3; s: number }) => { const F = FIT[String(o.s)], l = L(o.s); along(o.u).turn([0, 0, 0], 'z', [[l - inch(F[2]), inch(F[1] / 2)], [l, inch(F[1] / 2)]], IRON, what, 'fitting'); return l - inch(F[2]); };
    if (O.length === 1) { const o = O[0], X = along(o.u), e = band(o); X.turn([0, 0, 0], 'z', [[-inch(0.35), c * 0.8], [-inch(0.1), c], [e, c]], IRON, n.head === 'F' ? 'a reducing coupling, 1" x 1/2"' : `${what}: its end closed with a plug`, 'fitting'); continue; }
    const rest = [...O];
    if (thru) {   // a tee, a cross or a reducer: its barrel, and each other outlet's neck off it
      const [a, b] = thru, X = along(a.u), ea = band(a), eb = band(b); for (const o of thru) rest.splice(rest.indexOf(o), 1); const st: P2[] = [[-eb, rb(b.s)]]; if (rb(b.s) < c - 1e-6) st.push([-c * 1.02, rb(b.s)], [-c * 0.7, c]); if (rb(a.s) < c - 1e-6) st.push([c * 0.7, c], [c * 1.02, rb(a.s)]); st.push([ea, rb(a.s)]); X.turn([0, 0, 0], 'z', st.filter((q, i) => !i || q[0] > st[i - 1][0] + 1e-6), IRON, what, 'fitting');
      for (const o of rest) { const e = band(o), r = rb(o.s); if (Math.abs(dot(o.u, a.u)) > 0.1) { along(o.u).turn([0, 0, 0], 'z', [[c * 1.35, r], [Math.max(e, c * 1.4), r]], IRON, what, 'fitting'); continue; } if (e > c) along(o.u).turn([0, 0, 0], 'z', [[c, r], [e, r]], IRON, what, 'fitting');
        const v = cross(a.u, o.u), R1 = c / Math.cos(Math.PI / 24), J = new Kit(w, { o: n.p, z: a.u, y: v, d: o.u }, SRC, tag), nm = barrelNormal(n.p, o.u), F0 = X.f;   // (the neck between the barrel's facets and the outlet's own round)
        const base = Math.round(Math.atan2(dot(o.u, F0.d), dot(o.u, F0.y)) / (Math.PI / 12)); void base;
        for (let i = 1; i <= 6; i++) { const z0 = R1 * Math.sin((i - 0.5) * Math.PI / 12), z1 = Math.min(r, R1 * Math.sin(Math.min((i + 0.5) * Math.PI / 12, Math.PI / 2))); if (z1 - z0 < inch(0.02)) break; const h = (z: number) => Math.sqrt(Math.max(1e-8, r * r - z * z)), f = i * Math.PI / 12;
          for (const s of [1, -1]) J.prism([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], s > 0 ? [[-h(z0), z0], [h(z0), z0], [h(z1), z1], [-h(z1), z1]] : [[-h(z1), -z1], [h(z1), -z1], [h(z0), -z0], [-h(z0), -z0]], 0, c, IRON, what, 'fitting', [[0, -s * Math.sin(f), -Math.cos(f), -c]]).smooth = nm; } }
    } else {   // an elbow: its bend in pieces; a third outlet's neck beside it
      const [a, b] = O; rest.splice(0, 2); const ang = Math.acos(Math.max(-1, Math.min(1, -dot(a.u, b.u)))), la = band(a), lb = band(b), tan = Math.tan(ang / 2), R = Math.max(c * 1.06, Math.min(la, lb) / tan * 0.995), back = R * tan, m = Math.max(2, Math.round(ang / (Math.PI / 12))), da = ang / m, nrm = unit(add(b.u, a.u, -dot(b.u, a.u))), ax = cross(a.u, nrm);
      if (back > Math.min(la, lb) + 1e-6) errors.push(`${n.line}: no room for an elbow of ${a.s}" at ${n.p.map(v => v.toFixed(2))}`);
      for (const [o, e] of [[a, la], [b, lb]] as [Out & { u: V3 }, number][]) if (e - back > inch(0.03)) along(o.u).turn([0, 0, 0], 'z', [[back, c], [e, c]], IRON, what, 'fitting');
      const C = add(add([0, 0, 0], a.u, back), nrm, R), W = add(n.p, C), t0: V3 = [-a.u[0], -a.u[1], -a.u[2]], dir = (f: number): [V3, V3] => [add([-nrm[0] * Math.cos(f), -nrm[1] * Math.cos(f), -nrm[2] * Math.cos(f)], t0, Math.sin(f)), add([t0[0] * Math.cos(f), t0[1] * Math.cos(f), t0[2] * Math.cos(f)], nrm, Math.sin(f))];
      for (let i = 0; i < m; i++) { const f = (i + 0.5) * da, [e, t] = dir(f), hl = (R + c) * Math.tan(da / 2), cuts: [number, number, number, number][] = []; for (let j = 0; j < 16; j++) if (j % 4) cuts.push([Math.cos(j * Math.PI / 8), Math.sin(j * Math.PI / 8), 0, c]); const q = R / Math.cos(da / 2) * 1; void q;
        for (const s of [1, -1]) cuts.push([-Math.sin(da / 2), 0, s * Math.cos(da / 2), Math.sin(da / 2) * R]);
        w.solid({ c: add(W, e, R), h: [c, c, hl], axes: [e, ax, t], cuts, mat: IRON, src: `${SRC}: ${what}`, tag: `${tag}:fitting`, collide: false, texel: 1 / 16 }).smooth = (P, F) => { const v = sub(P, W), h = dot(v, ax), l = add(v, ax, -h), g = unit(l), r2 = add(add([0, 0, 0], g, len(l) - R), ax, h); if (len(r2) < 1e-6) return null; const u = unit(r2); return dot(u, F) > 0.8 ? u : null; }; }
      for (const o of rest) { const e = band(o); along(o.u).turn([0, 0, 0], 'z', [[c * 0.98, rb(o.s)], [Math.max(e, c), rb(o.s)]], IRON, what, 'fitting'); } }
    void K;
  }
  // ---------------------------------------------------------------- the pipes between them, their hangers
  const done = new Set<string>(); let lengths = 0, feet = 0;
  for (const [k, n] of N) for (const o of n.out) {
    if (o.s === 0.5) continue; const j = key(o.to); if (!N.has(j)) continue; const id = [k, j].sort().join('|'); if (done.has(id)) continue; done.add(id); if (runs.some(r => [0, r.pts.length - 1].some(e => key(r.pts[e]) === k && key(r.pts[e ? e - 1 : 1]) === j))) continue;
    const m = N.get(j)!, l0 = reach.get(`${k}|${j}|${o.s}`), l1 = reach.get(`${j}|${k}|${o.s}`), Lg = len(sub(m.p, n.p)); if (l0 === undefined || l1 === undefined) { errors.push(`${n.line}: a length without its other end at ${n.p.map(v => v.toFixed(2))}`); continue; }
    if (Lg - l0 - l1 < inch(0.3)) { errors.push(`${n.line}: ${o.s}" too short for its fittings, ${(Lg * 12).toFixed(1)}" at ${n.p[0].toFixed(2)}, El ${(n.p[1] + 302).toFixed(2)}, ${n.p[2].toFixed(2)} to ${m.p[0].toFixed(2)}, ${(m.p[1] + 302).toFixed(2)}, ${m.p[2].toFixed(2)}`); continue; }
    const a = add(n.p, o.d, l0 - inch(0.004)), b = add(m.p, o.d, -l1 + inch(0.004)), tag = `${T0}:${n.line.replace(/[^\w.-]+/g, '_')}`; lengths++; feet += Lg;
    try { pipeRun(w, { src: `${SRC}, line ${n.line}`, tag, size: o.s, ins: 0, mat: PIPE, pts: [a, b], valves: [], what: `${o.s}" sprinkler pipe, line ${n.line}`, collide: o.s >= 2, close: o.s >= 3 }); } catch (e) { errors.push((e as Error).message); }
    // (type 6 of the sheets: a rod from an insert in the slab, about one to ten feet)
    const l = len(sub(b, a)); if (Math.abs(o.d[1]) < 0.05 && l > 2.5) { const c = Math.max(1, Math.round(l / 10)); for (let i = 0; i < c; i++) { const s = l * (i + 0.5) / c; hangLater(w, { src: `${SRC}: hanger type 6`, tag, p: add(a, o.d, s), d: o.d, side: unit(cross([0, 1, 0], o.d)), a: 0, b: 0, from: -s + 0.2, to: l - s - 0.2, pipe: inch(OD[String(o.s)] / 2), only: 'hung', clip: /^(pit|39)/.test(n.line) ? 'hang' : undefined }); } }
    // what the ceilings' channels and tiles give way to
    const lo = [0, 1, 2].map(i => Math.min(a[i], b[i])), hi = [0, 1, 2].map(i => Math.max(a[i], b[i])), r = inch(OD[String(o.s)] / 2 + 0.35), rf = inch(FIT[String(o.s)][1] / 2 + (o.s >= 3 ? 0.25 : 0.02)), cased = lo[1] + 302 > 272.2, ax = [0, 1, 2].find(i => hi[i] - lo[i] > 0.05 && Math.abs(o.d[i]) > 0.999) as 0 | 1 | 2 | undefined;
    if (ax === 1) openLater(w, { k: 1, c: a, from: lo[1], to: hi[1] + 0.2, round: { n: 16, r }, on: s => /^arch:b4c:(tile|tee)/.test(s.tag) });
    else if (ax !== undefined) openLater(w, { k: ax, c: a, from: lo[ax] - 0.35, to: hi[ax] + 0.35, rect: [rf, rf], on: s => /^arch:b4c:(carrier|hanger)/.test(s.tag) || cased && /^arch:(b3:casing|b5:edge)/.test(s.tag) });
  }
  // ---------------------------------------------------------------- v2.20.16: the drain valves with a hose end at mains A's and F's west ends (their make ASSUMED: a 1" bronze gate valve, a capped hose thread)
  for (const h of D.hoses as unknown as { line: string; at: number[]; dir: V3; size: number }[]) { const i = inch, c = rb(h.size), y0 = c + i(FIT['1'][0]) - rb(1), K = new Kit(w, { o: at(h.at), z: cross([0, -1, 0], h.dir), y: [0, -1, 0], d: h.dir }, `${SRC}: "drain valve c/w hose end connection"`, `${T0}:${h.line.replace(/[^\w.-]+/g, '_')}`), W = "a main's drain valve with a hose end", B = 'brass', T = (a: number, b: number, r: number, r2 = r, m = B, n = W) => K.turn([0, 0, 0], 'y', [[y0 + i(a), i(r)], [y0 + i(b), i(r2)]], m, n, 'valve');
    T(0.02, 0.6, 0.657, 0.657, PIPE, `${W}: its nipple`); T(0.6, 1.1, 0.95); T(1.1, 1.5, 0.8, 1.0); T(1.5, 2.6, 1.0); T(2.6, 3.0, 1.0, 0.8); T(3.0, 3.5, 0.95); T(3.5, 4.2, 0.62); T(4.2, 5.0, 0.8, 0.8, B, `${W}: the cap on its hose thread`);
    K.turn([0, y0 + i(2.05), 0], 'd', [[i(1.0), i(0.55)], [i(1.7), i(0.55)], [i(1.9), i(0.35)], [i(2.3), i(0.35)]], B, `${W}: its bonnet`, 'valve'); K.turn([0, y0 + i(2.05), 0], 'd', [[i(2.3), i(0.16)], [i(2.6), i(0.16)]], 'steel', `${W}: its stem`, 'valve'); K.turn([0, y0 + i(2.05), 0], 'd', [[i(2.6), i(1.1)], [i(2.75), i(1.2)], [i(2.9), i(1.1)]], 'fa_red', `${W}: its handwheel`, 'valve'); }
  // ---------------------------------------------------------------- the risers
  for (const r of runs) { const tag = `${T0}:${r.name.replace(/[^\w.-]+/g, '_')}`, n = r.pts.length, pts = [...r.pts], open: ('blind' | undefined)[] = ['blind', 'blind']; let cut0 = 0;
    for (const e of [0, n - 1]) { const p = r.pts[e], q = r.pts[e ? e - 1 : 1], l = reach.get(`${key(p)}|${key(q)}|${r.size}`); if (l === undefined) continue; pts[e] = add(p, unit(sub(q, p)), l - inch(0.004)); open[e ? 1 : 0] = undefined; if (!e) cut0 = l; }
    try { pipeRun(w, { src: `${SRC}: ${r.what}`, tag, size: r.size, ins: 0, mat: PIPE, pts, valves: (r.valves ?? []).map(v => ({ ...v, system: 'SPK', at: v.leg ? v.at : v.at - cut0 })), what: r.what, hang: 10, end: r.end ?? open[1], begin: open[0] }); } catch (e) { errors.push((e as Error).message); }
    if (r.flow) { const a = r.pts[r.flow[0]], d = unit(sub(r.pts[r.flow[0] + 1], a)), c = add(a, d, r.flow[1]), [u, v] = sides(d), R = inch(OD[String(r.size)] / 2), F = new Kit(w, { o: c, z: d, y: [0, 1, 0], d: Math.abs(d[1]) > 0.9 ? v : u }, `${SRC}: "flow detector" (its make ASSUMED: a vane in the pipe, a switch in a box on a saddle)`, tag), i = inch;
      F.prism([0, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0], [[-i(1.1), R + i(0.01)], [i(1.1), R + i(0.01)], [i(1.1), R + i(0.7)], [-i(1.1), R + i(0.7)]], -i(1.5), i(1.5), IRON, 'its saddle', 'flow'); F.collide = true; F.box(-i(2.6), R + i(0.7), -i(1.7), i(2.6), R + i(4.1), i(1.7), 'fa_red', 'the flow detector', 'flow'); F.collide = false;
      for (const s of [-1, 1]) { F.turn([s * i(1.9), 0, 0], 'y', [[-R - i(0.55), i(0.32)], [-R - i(0.25), i(0.32)]], 'steel', 'its U bolt\'s nut', 'flow'); F.turn([s * i(2.1), R + i(4.1), 0], 'y', [[0, i(0.2)], [i(0.08), i(0.16)]], 'satin_chrome', "a cover's screw", 'flow'); for (let q = 0; q < 12; q++) { const f = (g: number, rr: number): P2 => [rr * Math.cos(g), rr * Math.sin(g)], g0 = -Math.PI + Math.PI * q / 12, g1 = g0 + Math.PI / 12; F.prism([0, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0], [f(g0, R + i(0.06)), f(g0, R + i(0.24)), f(g1, R + i(0.24)), f(g1, R + i(0.06))], s * i(1.9) - i(0.12), s * i(1.9) + i(0.12), 'steel', 'its U bolt', 'flow'); } } } }
  // ---------------------------------------------------------------- the heads
  const HEAD: Record<string, string> = { U: 'an upright sprinkler head, brass', P: 'a pendent sprinkler head, brass', F: 'a concealed sprinkler head', S: 'a sidewall sprinkler head, brass' }; let heads = 0;
  // (v2.20.15: which valves stand before each head: from each riser along its pipes)
  const before = new Map<string, string[]>(); for (const [r, e, needs] of [['riser A, on', 0, ['B4-SP-A']], ['riser A, on', 1, ['B4-SP-A']], ['pit 16 and 17, feed', 1, ['B4-SP-A', 'B4-SP-P']], ['riser B, on', 0, ['B4-SP-B']], ['riser B, on', 1, ['B4-SP-B']]] as [string, number, string[]][]) {
    const P = runs.find(q => q.name === r)!.pts, todo = [key(P[e ? P.length - 1 : 0])]; while (todo.length) { const k = todo.pop()!; if (before.has(k) || !N.has(k)) continue; before.set(k, needs); for (const o of N.get(k)!.out) if (!runs.some(q => q.pts.some(v => key(v) === key(o.to)))) todo.push(key(o.to)); } }
  const lids = new Map<unknown, { s: Solid; o: V3; role: string }[]>();
  for (const h of D.heads) { const p = at(h.at), n = N.get(key(p))!, s = h.kind === 'U' ? 1 : -1, c = rb(Math.max(...n.out.map(o => o.s))), i = inch; heads++;
    const D3 = (h as unknown as { dir?: V3 }).dir, K = new Kit(w, D3 ? { o: p, z: [0, 1, 0], y: D3, d: cross([0, 1, 0], D3) } : { o: p, z: [1, 0, 0], y: [0, s, 0], d: [0, 0, s] }, `${SRC}: ${HEAD[h.kind]}`, `${T0}:head`), y0 = c + i(FIT['0.5'][0]) - rb(0.5) , B = 'brass';
    if (h.kind === 'F') {      // v2.20.18 (the user, with the maker's sheet: "drop ceiling type of sprinkler head should have the cover that falls in heat and then the head that pops out"): Reliable's concealed head, Model G4 (its bulletin 121): a flat
      // cover (chrome: SP-1 lists the ceilings' heads as chrome), 3 5/16" across, 3/16" under the ceiling, soldered to the skirt of a cup let through a hole of 2 5/8"; in the cup the head, its deflector drawn up on two pins.  First the cover falls, then the link lets go and the deflector drops
      const G4 = `${SRC}: a sprinkler head in the ceiling, concealed: Reliable Model G4 (the user; which one the contractor hung no sheet says)`, up = h.at[1] - (h as unknown as { ceil: number }).ceil, y = up + i(0.06), f = (v: number) => y + i(v), from = up > 0.205 ? y0 : i(0.35), top = Math.max(-1.25, (from - y) * 12 + 0.12), C = new Kit(w, K.f, G4, K.tag);
      openLater(w, { k: 1, c: p, from: p[1] - y - 0.02, to: p[1] - y + 0.1, round: { n: 24, r: i(1.3125) }, on: s => /^arch:b4c:(tile|tee)/.test(s.tag) }); if (f(top) > from + 1e-4) C.turn(O, 'y', [[from, i(0.42)], [f(top), i(0.42)]], 'steel', 'its nipple', 'head');
      C.turn(O, 'y', [[f(top), i(1.19)], [f(top + 0.06), i(1.19)]], 'galv_sheet', "its cup's bottom", 'head'); { const n = 16, t = Math.PI / n, R = 1.19, q = 1.13; for (let k = 0; k < n; k++) { const u = (j: number, r: number): P2 => [i(r / Math.cos(t)) * Math.cos(2 * t * (k + j)), i(r / Math.cos(t)) * Math.sin(2 * t * (k + j))]; C.prism(O, [1, 0, 0], [0, 0, 1], [0, 1, 0], [u(-0.5, q), u(-0.5, R), u(0.5, R), u(0.5, q)], f(top + 0.06), f(-0.04), 'galv_sheet', "its cup's side", 'head'); } }
      C.turn(O, 'y', [[f(top + 0.06), i(0.5)], [f(top + 0.34), i(0.5)], [f(top + 0.34), i(0.24)], [f(top + 0.44), i(0.24)]], B, 'its body', 'head'); for (const e of [1, -1]) C.turn([e * i(0.36), 0, 0], 'y', [[f(top + 0.34), i(0.085)], [f(top + 0.5), i(0.085)]], B, "a guide of its deflector's pin", 'head');
      const kit = () => new Kit(new World('head'), { ...K.f, o: O }, G4, K.tag), [cover, link, defl] = [kit(), kit(), kit()], at0 = top + 0.62 /* (the deflector, drawn up) */;
      cover.turn(O, 'y', [[f(0.1875), i(1.6563)], [f(0.2275), i(1.6563)]], 'satin_chrome', 'its cover, 3 5/16"', 'head'); for (let k = 0; k < 3; k++) { const a = 2 * Math.PI * k / 3; cover.prism(O, [Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)], [[i(1.04), f(-0.2)], [i(1.09), f(-0.2)], [i(1.09), f(0.1875)], [i(1.04), f(0.1875)]], -i(0.2), i(0.2), 'steel', "a tab of its cover's skirt, soldered", 'head'); }
      link.box(-i(0.13), f(top + 0.44), -i(0.03), i(0.13), f(at0 - 0.02), i(0.03), 'copper', 'its fusible link', 'head');
      defl.turn(O, 'y', [[f(at0), i(0.4)], [f(at0 + 0.045), i(0.4)]], B, 'its deflector', 'head'); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, u: V3 = [Math.cos(a), 0, Math.sin(a)], t: V3 = [-Math.sin(a), 0, Math.cos(a)]; defl.prism(O, u, t, [0, 1, 0], [[i(0.39), -i(0.1)], [i(0.62), -i(0.14)], [i(0.62), i(0.14)], [i(0.39), i(0.1)]], f(at0), f(at0 + 0.045), B, "its deflector's tine", 'head'); }
      for (const e of [1, -1]) defl.turn([e * i(0.36), 0, 0], 'y', [[f(at0 - 1.05), i(0.05)], [f(at0), i(0.05)]], B, "its deflector's pin", 'head');
      lids.set(h, ([['cover', cover], ['link', link], ['drop', defl]] as [string, Kit][]).flatMap(([role, k]) => mover(w, k.w, () => ({ p, yaw: 0 })).parts.map(r => ({ ...r, role })))); continue; }
    const q0 = 0.87, y = (v: number) => y0 + i(v * q0), hex: P2[] = Array.from({ length: 6 }, (_, k) => [i(0.56) * Math.cos(k * Math.PI / 3), i(0.56) * Math.sin(k * Math.PI / 3)]);
    K.prism([0, y0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0], hex, 0, i(0.3 * q0), B, 'its wrench boss', 'head');
    for (const e of [1, -1]) { const q: P2[] = [[0.3, 0.3], [0.52, 0.3], [0.68, 0.85], [0.52, 0.85]], q2: P2[] = [[0.52, 0.85], [0.68, 0.85], [0.6, 1.2], [0.46, 1.16]], q3: P2[] = [[0.46, 1.16], [0.6, 1.2], [0.2, 1.72], [0.14, 1.55]]; for (const g of [q, q2, q3]) K.prism([0, y0, 0], [e, 0, 0], [0, 1, 0], [0, 0, 1], g.map(v => [i(v[0]), i(v[1] * q0)] as P2), -i(0.1), i(0.1), B, "its frame's arm", 'head'); }
    K.turn([0, 0, 0], 'y', [[y(0.3), i(0.24)], [y(0.46), i(0.17)]], B, 'its cap', 'head'); K.box(-i(0.14), y(0.46), -i(0.03), i(0.14), y(1.5), i(0.03), 'copper', 'its soldered link', 'head'); K.turn([0, 0, 0], 'y', [[y(1.55), i(0.15)], [y(1.8), i(0.2)], [y(1.86), i(0.2)]], B, 'its screw', 'head');
    if (h.kind === 'S') { K.box(-i(0.35), y(1.86), -i(0.7), i(0.76), y(1.9), i(0.7), B, 'its deflector', 'head'); K.box(i(0.72), y(1.05), -i(0.7), i(0.76), y(1.86), i(0.7), B, "its deflector's lip over the frame", 'head'); }
    else if (h.kind === 'U') { K.turn([0, 0, 0], 'y', [[y(1.86), i(0.72)], [y(1.9), i(0.72)]], B, 'its deflector', 'head'); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, u: V3 = [Math.cos(a), 0, Math.sin(a)], t: V3 = [-Math.sin(a), 0, Math.cos(a)]; K.prism([0, y(1.9), 0], u, [0, 1, 0], t, [[i(0.69), -i(0.04)], [i(0.72), -i(0.04)], [i(0.76), -i(0.24)], [i(0.73), -i(0.24)]], -i(0.14), i(0.14), B, "its deflector's tine", 'head'); } }
    else { K.turn([0, 0, 0], 'y', [[y(1.86), i(0.42)], [y(1.9), i(0.42)]], B, 'its deflector', 'head'); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, u: V3 = [Math.cos(a), 0, Math.sin(a)], t: V3 = [-Math.sin(a), 0, Math.cos(a)]; K.prism([0, y(1.86), 0], u, t, [0, 1, 0], [[i(0.41), -i(0.1)], [i(0.66), -i(0.15)], [i(0.66), i(0.15)], [i(0.41), i(0.1)]], 0, i(0.04), B, "its deflector's tine", 'head'); } }
  }
  for (const h of D.heads) { const p = at(h.at), d = ((h as unknown as { dir?: V3 }).dir ?? [0, -1, 0]) as V3, needs = before.get(key(p)); if (!needs) { errors.push(`no riser reaches the head at ${p.map(v => v.toFixed(2))}`); continue; } const s = h.kind === 'S' ? 1 : 0;
    w.heads.push({ at: [p[0] + d[0] * 0.25 * s, h.kind === 'F' ? yOf((h as unknown as { ceil: number }).ceil) - 0.05 : p[1] + (h.kind === 'U' ? 0.25 : s ? 0 : -0.25), p[2] + d[2] * 0.25 * s], dir: d, land: [p[0] + d[0] * 3 * s, yOf(264), p[2] + d[2] * 3 * s], needs, label: `sprinkler head, ${/^F\.E/.test(h.line) ? h.line : /^pit/.test(h.line) ? `the ${h.line.replace('pit', 'pit of elevators')}` : needs.includes('B4-SP-A') ? 'riser A' : 'riser B'}`, tag: `${T0}:head`, ...(lids.has(h) ? { home: p, parts: lids.get(h) } : {}) }); }
  if (errors.length) throw new Error(`B4's sprinklers:\n${errors.slice(0, 60).join('\n')}\n(${errors.length})`); void I3;
  return `B4's sprinklers: ${heads} heads, ${lengths} lengths (${feet.toFixed(0)} ft), ${fits} fittings`;
}
