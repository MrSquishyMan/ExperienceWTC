// Everything electrical has its line (v2.22.12): the graph behind tools/plans/fed_check.ts (the lasting check) and tools/plans/device_ways.ts (which gives each thing that has none its way).
//   Nodes: the pieces of boxes, fixtures, devices, panels; the conduits.  Pieces join where they touch; a conduit joins only what its two ends go into, so one that merely passes by feeds nobody.  Each kind of thing must come to its own kind of source (KIND).
import { solidAABB, type Solid } from '../../src/world/world';
import type { V3 } from '../../src/core/math';
export interface RunEnd { tag: string; what: string; p: V3; d: V3; r: number; closed?: boolean }
/** what is electrical; the cars travel: what is in them hangs on their travelling cable */
const ELEC = /^(elec:|fa:|arch:light:|elev:fe\d+:(button|indicator|switch|lantern|controller|conduit|panel|unit:(motor|box|wires|valve)|trough|way|station)|mech:ahu:[^:]+:conduit_box)/;
const SKIP = /:(hanger|clip|clamp|sleeve|collar|mark|rod|strap)$/;
/** what each kind of thing must come to */
export const KIND: [string, RegExp, RegExp][] = [
  ['break-glass station', /^fa:b\d:station:/, /^OUT:elec:b\d:conduit:the_communication/], ['horn', /^fa:b\d:horn:/, /^OUT:elec:b\d:conduit:the_communication/], ['speaker', /^fa:b\d:speaker:/, /^OUT:elec:b\d:conduit:the_communication/],
  ['bell', /^fa:b\d:bell:/, /^OUT:/], ['telephone', /^fa:b\d:phone:/, /^OUT:/], ['detector', /^fa:b\d:detector:/, /:cabinet:/], ['alarm panel or box', /^fa:b\d:(smoke_panel|td|terminals|flowbox|fuse|cpb|box):/, /^OUT:|:cabinet:/],
  ['light', /^(arch:light:(?!exit)|elec:b\d:light:)/, /:(panel|mcc):/], ['exit sign', /^arch:light:exit/, /:(panel|mcc):/], ['switch', /^elec:b\d:switch:/, /:(panel|mcc):/], ['receptacle', /^elec:b\d:receptacle:/, /:(panel|mcc):/],
  ["fan's or pump's switch", /^elec:b\d:(stand|sump|filter):/, /:(mcc|panel|tcp):/], ['disconnect switch', /^elec:b\d:disconnect:/, /^OUT:|:mcc:/], ['panel', /^elec:b\d:(panel|tcp|mcc):/, /^OUT:|:mcc:/],
  ["elevator's landing device", /^elev:fe\d+:(button|indicator|lantern|panel)/, /^OUT:elev|:controller:/], ["elevator's machine", /^elev:fe\d+:(controller|switch|unit)/, /^OUT:/],
];
export const LEVELS = ['B6', 'B5', 'B4', 'B3', 'B2'], levelOf = (e: number) => e < 252.6 ? 'B6' : e < 263.6 ? 'B5' : e < 273.6 ? 'B4' : e < 283.6 ? 'B3' : 'B2';
export function fedGraph(solids: Solid[], ENDS: RunEnd[]) {
  const S: Solid[] = [], RUN: boolean[] = [], tags = new Set(ENDS.map(e => e.tag)), base = (t: string) => t.slice(0, t.lastIndexOf(':'));
  for (const s of solids) { if (!ELEC.test(s.tag) || SKIP.test(s.tag) || s.c[1] > -7.5 || Math.abs(s.c[0]) > 125 || Math.abs(s.c[2]) > 125) continue; S.push(s); RUN.push(tags.has(base(s.tag))); }
  const B = S.map(solidAABB), C = 2, G = new Map<number, number[]>(), key = (x: number, y: number, z: number) => ((x + 100) * 256 + y + 128) * 256 + z + 100, cell = (v: number) => Math.floor(v / C);
  B.forEach((b, k) => { for (let x = cell(b.min[0]); x <= cell(b.max[0]); x++) for (let y = cell(b.min[1]); y <= cell(b.max[1]); y++) for (let z = cell(b.min[2]); z <= cell(b.max[2]); z++) { const q = key(x, y, z), g = G.get(q); if (g) g.push(k); else G.set(q, [k]); } });
  const dot = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /** two boxes of any orientation no further apart than t */
  const meet = (a: Solid, b: Solid, t: number) => { const d = [0, 1, 2].map(k => b.c[k] - a.c[k]), far = (n: number[]) => { const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-6) return false; return Math.abs(dot(d, n)) / l > (a.basis.reduce((s, v, k) => s + Math.abs(dot(v, n)) * a.h[k], 0) + b.basis.reduce((s, v, k) => s + Math.abs(dot(v, n)) * b.h[k], 0)) / l + t; };
    for (const n of a.basis) if (far(n)) return false; for (const n of b.basis) if (far(n)) return false;
    for (const u of a.basis) for (const v of b.basis) if (far([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]])) return false; return true; };
  const inside = (s: Solid, p: number[], t: number) => { const d = [0, 1, 2].map(k => p[k] - s.c[k]), l = s.basis.map(a => dot(a, d)); return l.every((v, q) => Math.abs(v) <= s.h[q] + t) && s.cuts.every(c => c[0] * l[0] + c[1] * l[1] + c[2] * l[2] <= c[3] + t); };
  const near = (lo: number[], hi: number[], f: (k: number) => void) => { for (let x = cell(lo[0]); x <= cell(hi[0]); x++) for (let y = cell(lo[1]); y <= cell(hi[1]); y++) for (let z = cell(lo[2]); z <= cell(hi[2]); z++) for (const k of G.get(key(x, y, z)) ?? []) f(k); };
  // ---- the nodes: S.length pieces; then the runs (by their tag)
  const runs = new Map<string, number>(), ids: string[] = []; for (const e of ENDS) if (!runs.has(e.tag) && ELEC.test(`${e.tag}:x`)) { runs.set(e.tag, S.length + ids.length); ids.push(e.tag); }
  const P = Array.from({ length: S.length + ids.length }, (_, k) => k), find = (a: number): number => { while (P[a] !== a) a = P[a] = P[P[a]]; return a; }, FAM = Array.from({ length: S.length }, (_, k) => k), ff = (a: number): number => { while (FAM[a] !== a) a = FAM[a] = FAM[FAM[a]]; return a; };
  const TOL = 0.006, fam = (t: string) => t.split(':').slice(0, 3).join(':').replace(/^(arch:light):.*/, '$1').replace(/^(elev:fe\d+):(indicator|lantern|panel)$/, '$1:landing');
  const own = (k: number) => RUN[k] ? runs.get(base(S[k].tag))! : k;
  S.forEach((s, a) => { const b = B[a]; if (RUN[a]) return; near(b.min.map(v => v - TOL), b.max.map(v => v + TOL), c => { if (c <= a || RUN[c] || ff(a) === ff(c) && find(a) === find(c)) return; const q = B[c]; for (let k = 0; k < 3; k++) if (b.min[k] - TOL > q.max[k] || q.min[k] - TOL > b.max[k]) return; if (!meet(s, S[c], TOL)) return; if (fam(s.tag) === fam(S[c].tag)) FAM[ff(a)] = ff(c); P[find(a)] = find(c); }); });
  // (a panel, a control centre, a lock-out station: one thing with its door, its gauges and its plate, whatever hangs in its hinges)
  { const one = new Map<string, number>(); S.forEach((s, k) => { const m = /^(elec:b\d:(panel|tcp|mcc|stand|filter):[^:]+|fa:b\d:cabinet:(?!channel|wireway)[^:]+|elev:fe\d+:(controller|unit))/.exec(s.tag); if (!m || RUN[k]) return; const j = one.get(m[0]); if (j === undefined) one.set(m[0], k); else { FAM[ff(k)] = ff(j); P[find(k)] = find(j); } }); }
  // (a casing's detector and its box on the casing's roof: the wires go through the roof's panel between them; a break-glass station: its leaf, its plates and its box round one another)
  { const one = new Map<string, number>(); S.forEach((s, k) => { const m = /^fa:b\d:(detector|box):/.test(s.tag) && /smoke detector ([\d-]+), casing/.exec(s.src); if (!m) return; const j = one.get(m[1]); if (j === undefined) one.set(m[1], k); else P[find(k)] = find(j); }); }
  S.forEach((s, a) => { if (!/^fa:b\d:station:/.test(s.tag)) return; const b = B[a]; near(b.min.map(v => v - 0.06), b.max.map(v => v + 0.06), c => { if (/^fa:b\d:station:/.test(S[c].tag) && [0, 1, 2].every(k => b.min[k] - 0.06 < B[c].max[k] && B[c].min[k] - 0.06 < b.max[k])) { FAM[ff(a)] = ff(c); P[find(a)] = find(c); } }); });
  // ---- a run's ends: into the piece they go into, or the run that takes them on
  const OUT = new Set<number>(), E8 = new Map<string, number[]>(), ek = (p: V3) => p.map(v => Math.round(v * 4)); ENDS.forEach((e, k) => { if (!runs.has(e.tag)) return; const [a, b, c] = ek(e.p); for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) { const q = `${a + x},${b + y},${c + z}`, g = E8.get(q); if (g) g.push(k); else E8.set(q, [k]); } });
  const LOOSE: { tag: string; say: string }[] = [];
  ENDS.forEach((e, k) => { const me = runs.get(e.tag); if (me === undefined) return; let hit = 0;
    for (const j of E8.get(ek(e.p).join(',')) ?? []) { const o = ENDS[j]; if (o.tag !== e.tag && Math.hypot(o.p[0] - e.p[0], o.p[1] - e.p[1], o.p[2] - e.p[2]) < 0.1) { P[find(me)] = find(runs.get(o.tag)!); hit++; } }
    for (const f of [0, 0.02, 0.05, 0.08, -0.02]) { const p = [0, 1, 2].map(q => e.p[q] + e.d[q] * f); near(p, p, c => { if (own(c) === me || !inside(S[c], p, 0.012)) return; P[find(me)] = find(own(c)); hit++; }); }
    if (!hit) near(e.p.map(v => v - 0.2), e.p.map(v => v + 0.2), c => { if (/:flex$/.test(S[c].tag) && [0, 1, 2].every(q => B[c].min[q] < e.p[q] + 0.2 && B[c].max[q] > e.p[q] - 0.2)) hit++; });      // (a flexible conduit takes it on)
    const el = e.p[1] + 302; if (el > 293.4 || Math.max(Math.abs(e.p[0]), Math.abs(e.p[2])) > 102) OUT.add(me); else if (!hit && el < 294) LOOSE.push({ tag: e.tag, say: `${e.tag} ${e.what.replace(/^.*, its/, 'its')} @ ${e.p.map((v, q) => (q === 1 ? el : v).toFixed(2)).join(' ')}` }); });
  // ---- what each thing must come to
  const comp = new Map<number, Set<string>>(), put = (k: number, t: string) => { const r = find(k), g = comp.get(r); if (g) g.add(t); else comp.set(r, new Set([t])); };
  S.forEach((s, k) => { if (/:(panel|tcp|mcc):|:cabinet:|:controller:|:pullbox:|^elec:b6:conduit:|^elev:fe\d+:unit:/.test(s.tag)) put(k, s.tag.split(':').slice(0, 4).join(':')); }); S.forEach((s, k) => { if (/^elev:fe\d+:trough/.test(s.tag) && B[k].max[1] + 302 > 293.4) put(k, `OUT:${s.tag}`); }); for (const r of OUT) put(r, `OUT:${ids[r - S.length]}`);
  const has = (k: number, r: RegExp) => [...comp.get(find(k)) ?? []].some(t => r.test(t));
  /** the things: their kind, their pieces, whether they come to a source */
  const byKind = new Map<string, number[]>(); S.forEach((s, k) => { if (RUN[k]) return; const q = KIND.findIndex(v => v[1].test(s.tag)); if (q < 0) return; const r = `${q}:${ff(k)}`, g = byKind.get(r); if (g) g.push(k); else byKind.set(r, [k]); });
  const things = [...byKind].map(([r, g]) => { const [name, , want] = KIND[+r.split(':')[0]], lo = [0, 1, 2].map(k => Math.min(...g.map(j => B[j].min[k]))), hi = [0, 1, 2].map(k => Math.max(...g.map(j => B[j].max[k]))); return { kind: name, g, lo, hi, lv: levelOf(lo[1] + 302), ok: g.some(k => has(k, want)), comes: [...new Set(g.flatMap(k => [...comp.get(find(k)) ?? []]))] }; });
  return { S, RUN, B, things, find, own, comp, fam, LOOSE };
}
