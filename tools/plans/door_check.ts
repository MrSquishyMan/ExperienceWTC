// Door check (v2.15.1): every door's moving parts against each other and against all that stands round it, shut, a quarter, half, three quarters and fully open (the overlap check
// proper leaves moving pieces out).  A part may touch; it may not run into another by more than 1/32".
// usage: npx esbuild tools/plans/door_check.ts --bundle --platform=node --format=esm --outfile=<tmp>/door_check.mjs --loader:.json=json && node --max-old-space-size=8192 <tmp>/door_check.mjs
import { buildSite } from '../../src/scenes/site';
import { dirToWorld, solidAABB, type Solid } from '../../src/world/world';
import { clipPoly, polyArea, solidFace } from '../../src/world/cutgeom';
import type { V3 } from '../../src/core/math';
import { solidDepth } from '../../src/world/overlap';
import { placeDoor } from '../../src/gen/door';
import { TRAVEL } from '../../src/gen/lift';
const SUITE = process.env.SEC === 'doors' ? '      ' : '';   // (in tools/test.mjs: one line)
const w = buildSite({ faces: false }).world, TOL = 1 / 32 / 12, box = (s: Solid) => solidAABB(s);
const still = w.solids.filter(s => !s.dynamic).map(s => ({ s, b: box(s) }));
const hit = (a: ReturnType<typeof box>, b: ReturnType<typeof box>) => [0, 1, 2].every(k => a.max[k] > b.min[k] + TOL && b.max[k] > a.min[k] + TOL);
const part = (s: Solid) => s.tag.replace('arch:door:', ''), kin = (s: Solid) => part(s).split(':').pop()!;
// one assembly: its own pieces are let into one another
const one = (a: Solid, b: Solid) => kin(a) === kin(b) || [a, b].every(s => ['hinge', 'screw'].includes(kin(s))) || [a, b].every(s => ['closer', 'arm', 'screw'].includes(kin(s))) || [a, b].every(s => ['jamb', 'head'].includes(kin(s))) || [a, b].some(s => kin(s) === 'screw');
let bad = 0;
for (const d of w.doors.filter(q => !process.env.ONLY || new RegExp(process.env.ONLY).test(q.label))) {
  const said = new Map<string, number>(), near = still.filter(({ b }) => Math.abs((b.min[0] + b.max[0]) / 2 - d.hinge[0]) < (b.max[0] - b.min[0]) / 2 + 7 && Math.abs((b.min[2] + b.max[2]) / 2 - d.hinge[2]) < (b.max[2] - b.min[2]) / 2 + 7 && b.max[1] > d.hinge[1] - (d.lift ? 6 : 1) && b.min[1] < d.hinge[1] + (d.lift ? 14 : 9));      // (v2.21.10: an elevator's panels may part up and down)
  for (const open of [0, 0.25, 0.5, 0.75, 1]) {
    d.open = open; placeDoor(d); if (d.lift && d.mate) { d.mate.open = open; placeDoor(d.mate); }
    d.movers.forEach((m, mi) => { for (const { s } of m.parts) { const b = box(s);
      const others = [...near, ...d.movers.slice(mi).flatMap(x => x.parts.map(p => ({ s: p.s, b: box(p.s) }))).filter(x => x.s.id > s.id), ...(d.mate && (open === 0 || d.lift) ? d.mate.movers.flatMap(x => x.parts.map(p => ({ s: p.s, b: box(p.s) }))) : [])];
      for (const o of others) if (hit(b, o.b) && !one(s, o.s)) { const v = solidDepth(s, o.s) * 12; if (v > TOL * 12) { const k = `${part(s)} x ${part(o.s)} at ${open}`; said.set(k, Math.max(said.get(k) ?? 0, v)); } } } });
  }
  d.open = 0; placeDoor(d); if (d.lift && d.mate) { d.mate.open = 0; placeDoor(d.mate); } if (said.size) bad++;
  if (!SUITE || said.size) console.log(said.size ? `${SUITE}FAIL` : 'ok  ', `${d.label} (${d.hinge.map(v => v.toFixed(1)).join(', ')}), ${d.movers.reduce((n, m) => n + m.parts.length, 0)} moving pieces`, [...said].slice(0, 14).map(([k, v]) => `\n       ${k}: ${v.toFixed(3)}"`).join(''));
}
// v2.18.4: the elevator's car on its way (src/gen/lift.ts TRAVEL): all that goes with it, every foot up its shaft, against all that stays
for (const l of w.lifts) if (!process.env.ONLY || /car/.test(process.env.ONLY)) {
  const T = l.tag.replace(/.*:/, ''), goes = (s: Solid) => new RegExp(`^elev:${T}:(car:|governor:arm)`).test(s.tag) && !/:(cable[abr]|cableloop|hitch:rope|plunger[bc]?|head[bc])$/.test(s.tag) /* (the jack's stages go a part of its way: src/render/lift_view.ts WAY) */, car = w.solids.filter(goes), ends = car.map(box), lo = [0, 2].map(k => Math.min(...ends.map(b => b.min[k])) - 0.1), hi = [0, 2].map(k => Math.max(...ends.map(b => b.max[k])) + 0.1), said = new Map<string, number>();
  const stay = w.solids.filter(s => !goes(s) && !new RegExp(`^elev:${T}:(car:|pit:|comp:)?.*(rope|cable[abr]|cableloop|plunger[bc]?|head[bc])$`).test(s.tag)).map(s => ({ s, b: box(s) })).filter(({ b }) => b.max[0] > lo[0] && b.min[0] < hi[0] && b.max[2] > lo[1] && b.min[2] < hi[1]);
  // (v2.20.3: up to its highest entrance built; TRAVEL.top had gone in v2.19.13 and with it, unseen, every step of this; TOP=<ft>: farther)
  const top = +(process.env.TOP ?? (l.landings.length ? Math.max(...l.landings.map(q => l.floors[q.floor].y)) : 0.5));      // (none over its lowest built yet: the bit it goes on inspection) if (!(top > 0)) throw new Error('no way to try');
  for (let at = -TRAVEL.over; at <= top + TRAVEL.over + 1e-6; at += 0.5) for (const s of car) { const y = s.c[1]; s.c[1] = y + at; const b = box(s); for (const o of stay) if (hit(b, o.b)) { const v = solidDepth(s, o.s) * 12; if (v > TOL * 12) { const k = `${s.tag} x ${o.s.tag}`; if (!said.has(k)) said.set(k, at); } } s.c[1] = y; }
  if (said.size) bad++; console.log(said.size ? `${SUITE}FAIL` : `${SUITE}ok  `, `${l.name}'s car on its way: ${car.length} pieces, ${stay.length} beside them`, [...said].slice(0, 20).map(([k, v]) => `\n       ${k}: from ${v} ft`).join(''));
}
// one door's own pieces, fixed and moving, shut: no shared volume over 0.012" and no two faces in one plane facing the same way (qa/checks.ts's two rules, which see fixed pieces only)
const own = new Map<string, number>(), eg = new Map<string, string>(), tell = (k: string, v: number, s: Solid) => { own.set(k, (own.get(k) ?? 0) + 1); if (!eg.has(k)) eg.set(k, `${v.toFixed(4)} at ${s.c.map((x, i) => (i === 1 ? x + 302 : x).toFixed(3)).join(', ')} | ${s.src.split(': ').slice(-2).join(': ')}`); };
const D = w.solids.filter(s => s.tag.startsWith('arch:door')).map(s => ({ s, b: box(s) })).sort((p, q) => p.b.min[0] - q.b.min[0]);
const F = new Map(D.map(({ s }) => [s.id, Array.from({ length: 6 + s.cuts.length }, (_, k) => solidFace(s.h, s.cuts, k)).filter(f => !!f).map(f => ({ n: dirToWorld(s, f!.n), p: f!.poly.map(v => dirToWorld(s, v).map((x, i) => x + s.c[i]) as V3) }))]));
D.forEach((p, i) => { for (let j = i + 1; j < D.length && D[j].b.min[0] < p.b.max[0] + 1e-3; j++) { const q = D[j]; if ([1, 2].some(k => p.b.max[k] < q.b.min[k] - 1e-3 || q.b.max[k] < p.b.min[k] - 1e-3)) continue;
  const name = [part(p.s), part(q.s)].sort().join(' x '), v = solidDepth(p.s, q.s); if (v > 1e-3) tell('shares volume: ' + name, v * 12, p.s);
  for (const f of F.get(p.s.id)!) for (const g of F.get(q.s.id)!) { if (f.n[0] * g.n[0] + f.n[1] * g.n[1] + f.n[2] * g.n[2] < 0.999999) continue; const d = [0, 1, 2].reduce((t, k) => t + f.n[k] * (f.p[0][k] - g.p[0][k]), 0); if (Math.abs(d) > 2e-4) continue;
    let o = f.p; for (let e = 0; e < g.p.length && o.length > 2; e++) { const A = g.p[e], B = g.p[(e + 1) % g.p.length], t = [0, 1, 2].map(k => B[k] - A[k]), m: V3 = [t[1] * g.n[2] - t[2] * g.n[1], t[2] * g.n[0] - t[0] * g.n[2], t[0] * g.n[1] - t[1] * g.n[0]], l = Math.hypot(...m) || 1; o = clipPoly(o, [m[0] / l, m[1] / l, m[2] / l, (m[0] * A[0] + m[1] * A[1] + m[2] * A[2]) / l - 5e-4]); }
    if (o.length > 2 && polyArea(o) > 1e-5) tell('flickers: ' + name, polyArea(o) * 144, p.s); } } });
for (const [k, n] of [...own].sort((a, b) => b[1] - a[1])) { bad++; console.log(`${SUITE}FAIL`, k, n, eg.get(k)); }
const sum = `${w.doors.length} leaves, ${w.solids.filter(s => s.tag.startsWith('arch:door')).length} pieces, ${w.solids.filter(s => s.dynamic).length} moving`;
console.log(SUITE ? `${bad ? 'FAIL' : 'ok  '}  site: the doors' pieces clear of each other and of all round them, shut to open   (${bad ? `${bad} findings; ` : ''}${sum})` : `${sum}\n${bad ? `${bad} FAILED` : 'all doors clear'}`); process.exitCode = bad ? 1 : 0;
