// TOWER A: the masonry of B6 (El 242) and of B5's rooms and shafts, its openings and doors (v2.15.1; v2.15.3 anew from the strings alone).
//   data/tower_a/b6_walls.json (tools/plans/b6_walls.py; the sheets and what was read on them: docs/readings/b6_b5_architecture.md):
//   the plenum's 1'-0" double walls (6" block and 1" parging on its side, 2" insulation, 4" block), the core's 6" walls, 3" block round every column, the tower's outer
//   6" wall, the concrete bases, the lintels, the insulation under the plenum's roof; the doors: src/building/door_set.ts (A-A-6 rev 33).
import SIGNS from '../../data/tower_a/b6_signs.json';
import SIGNS4 from '../../data/tower_a/b4_signs.json';
import SIGNS3 from '../../data/tower_a/b3_signs.json';
import SIGNS2 from '../../data/tower_a/b2_signs.json';
import SIGNS1 from '../../data/tower_a/b1_signs.json';
import { exitSign, reentryHere, reentrySign, RE_W } from './exit_sign';
import { roomSign } from './b6_lights';
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import type { Plane } from '../world/cutgeom';
import { polyPlate, type P2 } from '../gen/plate';
import { doorSet } from './door_set';
import data from '../../data/tower_a/b6_walls.json';
import PAINT from '../../data/tower_a/b6_paint.json';

interface DoorDef { name: string; axis: string; n: number[]; m: number; w: number; h: number; base: number; curb: number; cast?: number; sill: number; hinge: number; swing: number; leaves: number; louvre: number; push: number; lip: number; /** the side its lock's key is on, where the plan's swing alone does not say it (v2.20.1) */ key?: 'pull' | 'push'; src: string }
/** a level's walls as its generator writes them */
export type WallData = { srcs: string[]; boxes: [number, number, number, number, number, number, string, number][]; prisms: { axis: string; n: number[]; pts: P2[]; kind: string; src: number }[]; polys: { pts: P2[]; bot: number; top: number; kind: string; src: number }[]; doors: DoorDef[] };
/** the faces' paint (tools/plans/b6_paint.ts): two letters for each piece */
export interface Paint { boxes: string; prisms: string; polys: string; split: unknown; /** v2.20.2: what the codes 1, 2, 3 are (B6's: yellow, cream, parging) */ mats?: [string, string, string]; /** code 1 (B4's glazed block): under `band` this material, over `top` bare block (El) */ band?: { el: number; mat: string }; top?: number; /** v2.22.1: in these places (x0, z0, x1, z1), where no ceiling hangs, the block over `top` is painted (code 2), elsewhere it is bare */ over?: [number, number, number, number][]; /** v2.20.5: in these rooms (x0, z0, x1, z1) what is painted (code 2) has this finish, what is parged (code 3) that one */ rooms?: { at: [number, number, number, number]; mat?: string; parge?: string }[];
  /** v2.20.6: the glazed block's outside corners (x, z, the way out along x and z): rounded, as the photograph of the elevator lobby has them; radius in feet */ round?: { r: number; at: [number, number, number, number][] } }
const IN = 1 / 12, MAT: Record<string, string> = { cmu: 'cmu', parge: 'concrete', insul: 'rigid_insul', concrete: 'concrete', edge: 'concrete', curb: 'concrete', lintel: 'steel_primer', grout: 'concrete', fire: 'sfrm', stop: 'plywood' };

/** v2.15.9: the paint (tools/plans/b6_paint.ts): a letter for each piece, two bits a side: 1 the room's yellow, 2 the stairs' and corridor's cream, 3 cement parging (v2.15.25: the plenum and the A.C. shafts); +a, -a (a box: +x, -x, then +z, -z) */
const coat = (code: number, sides: V3[], M: Paint['mats'] = ['cmu_yellow', 'cmu_cream', 'concrete']) => { const y: V3[] = [], c: V3[] = [], p: V3[] = []; sides.forEach((d, i) => { const v = (code >> (2 * i)) & 3; if (v === 1) y.push(d); if (v === 2) c.push(d); if (v === 3) p.push(d); }); return [...(y.length ? [{ mat: M[0], dirs: y }] : []), ...(c.length ? [{ mat: M[1], dirs: c }] : []), ...(p.length ? [{ mat: M[2], dirs: p }] : [])]; };
const code = (list: string, i: number) => parseInt(list.slice(2 * i, 2 * i + 2), 16) || 0, SIDES: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];

interface OnDoor { kind: string; lines: string[]; door: string; on?: string; base?: number; side?: number; m?: number }
export const buildB6Walls = (w: World) => buildWalls(w, data as unknown as WallData, 'arch:b6w', 'B6 and B5', PAINT);
/** one level's masonry and doors; T: its tag; without `P` the block is bare */
export function buildWalls(w: World, D: WallData, T: string, name: string, P?: Paint): { notes: string[] } {
  const bare = (n: number) => '00'.repeat(n), PAINT: Paint = P ?? { boxes: bare(D.boxes.length), prisms: bare(D.prisms.length), polys: bare(D.polys.length), split: {} };
  if (PAINT.boxes.length !== 2 * D.boxes.length || PAINT.prisms.length !== 2 * D.prisms.length || PAINT.polys.length !== 2 * D.polys.length) throw new Error(`the paint is not of these walls (${name}): run tools/plans/b6_paint.ts`);
  // (a piece that runs past a cross wall, cut at it: each room's part has its own paint)
  const SPLIT = PAINT.split as unknown as Record<string, { ax: number; at: number[]; code: string } | undefined>;
  const parts = D.boxes.flatMap((b, i) => { const q = SPLIT[i]; if (!q) return [{ b, k: code(PAINT.boxes, i) }]; const P = [b[q.ax] as number, ...q.at, b[3 + q.ax] as number]; return P.slice(1).map((e, n) => { const p = [...b] as (number | string)[]; p[q.ax] = P[n]; p[3 + q.ax] = e; return { b: p as unknown as typeof b, k: code(q.code, n) }; }); });
  const own = (x0: number, z0: number, x1: number, z1: number, m: Paint['mats']): Paint['mats'] => (PAINT.rooms ?? []).reduce<Paint['mats']>((q, R) => (q && x0 < R.at[2] + 0.03 && x1 > R.at[0] - 0.03 && z0 < R.at[3] + 0.03 && z1 > R.at[1] - 0.03 ? [q[0], R.mat ?? q[1], R.parge ?? q[2]] : q), m);
  // (the face on side i of a piece lies in one of the places without a ceiling)
  const open = (b: readonly (number | string)[], i: number) => { const n = b as readonly number[], x = i === 0 ? n[3] + 0.05 : i === 2 ? n[0] - 0.05 : (n[0] + n[3]) / 2, z = i === 4 ? n[5] + 0.05 : i === 6 ? n[2] - 0.05 : (n[2] + n[5]) / 2; return (PAINT.over ?? []).some(q => x > q[0] && x < q[2] && z > q[1] && z < q[3]); };
  const M = PAINT.mats, all = parts.flatMap(({ b, k }) => {     // (the glazed block's band and its top: a piece is cut there, its courses run on)
    const one = [0, 2, 4, 6].some(i => ((k >> i) & 3) === 1), at = [PAINT.band?.el, PAINT.top].filter((v): v is number => v !== undefined && one && v > (b[1] as number) + 5e-3 && v < (b[4] as number) - 5e-3), P = [b[1] as number, ...at, b[4] as number];
    return P.slice(1).map((e, n) => { const p = [...b] as (number | string)[]; p[1] = P[n]; p[4] = e; const m = (P[n] + e) / 2, over = PAINT.top !== undefined && m > PAINT.top; let c = k; if (over) for (const i of [0, 2, 4, 6]) if (((c >> i) & 3) === 1) c = (c & ~(3 << i)) | (open(b, i) ? 2 << i : 0); return { b: p as unknown as typeof b, k: c, M: (M && PAINT.band && m < PAINT.band.el ? [PAINT.band.mat, M[1], M[2]] : M) as Paint['mats'] }; });
  });
  // (the glazed corners: every piece that reaches into one is cut by the same three planes, the cuts glazed as the faces beside them; what lies wholly outside the round is left out)
  const Q = PAINT.round, bend = (x0: number, e0: number, z0: number, x1: number, e1: number, z1: number, m: Paint['mats']) => {
    const q = Q?.at.find(c => x0 < Math.max(c[0], c[0] - c[2] * Q.r) - 1e-5 && x1 > Math.min(c[0], c[0] - c[2] * Q.r) + 1e-5 && z0 < Math.max(c[1], c[1] - c[3] * Q.r) - 1e-5 && z1 > Math.min(c[1], c[1] - c[3] * Q.r) + 1e-5); if (!q || !Q) return null;
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2, cuts: Plane[] = [], dirs: V3[] = []; let out = false;
    for (const a of [22.5, 45, 67.5]) { const n: V3 = [q[2] * Math.cos(a * Math.PI / 180), 0, q[3] * Math.sin(a * Math.PI / 180)], c = Q.r + n[0] * (q[0] - q[2] * Q.r - cx) + n[2] * (q[1] - q[3] * Q.r - cz), reach = Math.abs(n[0]) * hx + Math.abs(n[2]) * hz; if (c <= -reach + 1e-4) out = true; if (c < reach - 1e-5) { cuts.push([n[0], 0, n[2], c]); dirs.push(n); } }
    return { out, cuts, paint: m && (e0 + e1) / 2 < (PAINT.top ?? 1e9) ? [{ mat: m[0], dirs }] : [] };
  };
  // (v2.21.7: only the corner's own inch is cut: a long piece with a cut at its end had all its lines drawn, though block runs on beside it)
  const inch = all.flatMap(o => {
    const b = o.b as unknown as number[], c = Q?.at.find(c => b[0] < Math.max(c[0], c[0] - c[2] * Q.r) - 1e-5 && b[3] > Math.min(c[0], c[0] - c[2] * Q.r) + 1e-5 && b[2] < Math.max(c[1], c[1] - c[3] * Q.r) - 1e-5 && b[5] > Math.min(c[1], c[1] - c[3] * Q.r) + 1e-5); if (!c || !Q) return [o];
    const out: typeof all = [], cut = (p: number[], ax: 0 | 2, v: number): number[][] => (v > p[ax] + 2e-3 && v < p[ax + 3] - 2e-3 /* (v2.23.4: no slice thinner than a hair) */ ? [p.map((q, i) => (i === ax + 3 ? v : q)), p.map((q, i) => (i === ax ? v : q))] : [p]);
    for (const p of cut(b, 0, c[0] - c[2] * Q.r)) for (const r of cut(p, 2, c[1] - c[3] * Q.r)) out.push({ ...o, b: r as unknown as typeof o.b });
    return out;
  });
  for (const { b: [x0, e0, z0, x1, e1, z1, kind, s], k, M } of inch) {
    const q = bend(x0, e0, z0, x1, e1, z1, M); if (q?.out) continue;
    w.solid({ paint: [...coat(k, SIDES, own(x0, z0, x1, z1, M)), ...(q?.paint ?? [])], ...(q?.cuts.length ? { cuts: q.cuts } : {}), c: [(x0 + x1) / 2, (yOf(e0) + yOf(e1)) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (e1 - e0) / 2, (z1 - z0) / 2], mat: MAT[kind], src: D.srcs[s], tag: kind === 'edge' ? 'arch:b5:edge' : `${T}:${kind}`, ...(kind === 'grout' || q?.cuts.length ? { seams: 63 } : {}) });   // (grout, a rounded corner's inch: no lines between its pieces; edge: the roofs' concrete out to the walls' faces)
  }
  // (block cut on a slant, round the bracing: a piece of the wall's own plane, as thick as its layer; v2.21.1: glazed ones cut at the band and at the glaze's top as the straight ones are)
  const part = (P: P2[], y: number, up: 1 | -1): P2[] => P.flatMap((a, i) => { const b = P[(i + 1) % P.length], da = up * (a[1] - y), db = up * (b[1] - y), t = da / (da - db); return [...(da >= 0 ? [a] : []), ...(da * db < 0 ? [[a[0] + (b[0] - a[0]) * t, y] as P2] : [])]; });
  const layers = (p: WallData['prisms'][number], k: number): { pts: P2[]; k: number; M: Paint['mats'] }[] => {
    if (!M || ![0, 2].some(i => ((k >> i) & 3) === 1)) return [{ pts: p.pts, k, M }];
    const y = p.pts.map(q => q[1]), at = [PAINT.band?.el, PAINT.top].filter((v): v is number => v !== undefined && v > Math.min(...y) + 1e-3 && v < Math.max(...y) - 1e-3), E = [-1e9, ...at, 1e9];
    return E.slice(1).map((e, n) => { const pts = part(part(p.pts, E[n], 1), e, -1), m = (Math.min(...pts.map(q => q[1])) + Math.max(...pts.map(q => q[1]))) / 2; let c = k; if (PAINT.top !== undefined && m > PAINT.top) for (const i of [0, 2]) if (((c >> i) & 3) === 1) c &= ~(3 << i); return { pts, k: c, M: PAINT.band && m < PAINT.band.el ? [PAINT.band.mat, M[1], M[2]] : M }; });
  };
  for (const [i, p] of D.prisms.entries()) for (const L of layers(p, code(PAINT.prisms, i))) {
    const m = (p.n[0] + p.n[1]) / 2, r = Math.SQRT1_2, [O, X]: [V3, V3] = p.axis === 'x' ? [[0, 0, m], [1, 0, 0]] : p.axis === 'z' ? [[m, 0, 0], [0, 0, 1]] : [[m * r, 0, m * r], [r, 0, -r]];   // ('d': the northwest corner's, at 45 deg)
    polyPlate(w, O, X, [0, 1, 0], L.pts.map(q => [q[0], yOf(q[1])] as P2), p.n[1] - p.n[0], { mat: MAT[p.kind], src: D.srcs[p.src], tag: `${T}:${p.kind}`, seams: 15, paint: coat(L.k, p.axis === 'x' ? [[0, 0, 1], [0, 0, -1]] : p.axis === 'z' ? [[1, 0, 0], [-1, 0, 0]] : [[r, 0, r], [-r, 0, -r]], L.M) });
  }
  const ds: V3[] = [...SIDES, [Math.SQRT1_2, 0, Math.SQRT1_2], [-Math.SQRT1_2, 0, -Math.SQRT1_2]];
  for (const [i, p] of D.polys.entries()) polyPlate(w, [0, yOf((p.bot + p.top) / 2), 0], [1, 0, 0], [0, 0, 1], p.pts, p.top - p.bot, { mat: MAT[p.kind], src: D.srcs[p.src], tag: `${T}:${p.kind}`, paint: coat(code(PAINT.polys, i), ds.slice(4), M) });
  for (const d of D.doors) door(w, d, T);
  return { notes: [`${name}: ${D.boxes.length + D.prisms.length + D.polys.length} pieces of masonry, ${D.doors.length} doors`] };
}

/** a door in its buck (door_set.ts), over its concrete curb */
/** A-A-6 rev 33, the door schedule: the types with the dot under F.P. and none under F.P.S.C. */
const FP_ONLY = new Set(['A-4', 'A-9', 'A-11', 'A-18', 'A-22', 'A-25', 'A-28', 'A-30', 'B-5', 'B-9', 'B-10', 'B-13', 'B-15', 'C-1', 'C-7', 'C-8', 'C-9', 'C-11', 'C-12', 'C-14', 'C-16', 'C-17', 'C-18', 'C-20']);
function door(w: World, q: DoorDef, T: string) {
  const X = q.axis === 'x', s = q.swing, access = /door A-28 /.test(q.src), face = (s > 0 ? q.n[1] : q.n[0]) + s * 0.5 * IN, deep = q.n[1] - q.n[0] + (access ? 0.5 : 1) * IN, y0 = yOf(q.base + q.curb), W = q.w / 2 + 0.5 * IN;
  const at = (u: number, y: number, d: number): V3 => X ? [q.m + u, y, face - s * d] : [face - s * d, y, q.m + u];
  if (q.curb && !q.cast) {   // (cast: with the floor: b1_concrete.json)
    const a = at(-W, yOf(q.base), 0.5 * IN), b = at(W, y0, deep - 0.5 * IN);
    w.solid({ c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], h: [Math.abs(a[0] - b[0]) / 2, Math.abs(a[1] - b[1]) / 2, Math.abs(a[2] - b[2]) / 2], mat: 'concrete', src: `${q.src}: the concrete curb under it, ${Math.round(q.curb * 12)}" high`, tag: `${T}:curb` });
  }
  // (v2.15.22: the emergency plate, the re-entry sign inside the stairs, the rooms' names: the last in the leaf's upper third, in the middle)
  const signs = ([...SIGNS.signs, ...SIGNS4.signs, ...SIGNS3.signs, ...SIGNS2.signs, ...SIGNS1.signs] as OnDoor[]).filter(g => g.on === 'door' && g.door === q.name && g.base === q.base && Math.abs((g.m ?? q.m) - q.m) < 0.02).map(g => ({ side: (g.side === s ? 'pull' : 'push') as 'pull' | 'push', y: g.kind === 'room' ? 5.55 : g.kind === 'reentry' ? 5.25 : 5.1, w: g.kind === 'reentry' ? RE_W : undefined,
    put: (b: World, o: V3, z: V3, into: V3) => (g.kind === 'room' ? roomSign : g.kind === 'reentry' ? reentrySign : exitSign)(b, o, z, into, g.lines, q.name) }));
  // (v2.20.8, the user: "stair doors should be locked on non re-entry floors": by the plate on the stair's side of the leaf)
  const plate = ([...SIGNS.signs, ...SIGNS4.signs, ...SIGNS3.signs, ...SIGNS2.signs, ...SIGNS1.signs] as OnDoor[]).find(g => g.on === 'door' && g.kind === 'reentry' && g.door === q.name && g.base === q.base && Math.abs((g.m ?? q.m) - q.m) < 0.02), shutIn = !!plate && !reentryHere(plate.lines);
  const [, type, buck] = /door (\S+) \/ (\w+)/.exec(q.src)!, plenum = buck.startsWith('Z');
  // (v2.22.11, the user: "If the plans say to add or not add a closer to a door then that supersedes my recommendation": A-A-6 rev 33's columns F.P.S.C. (fireproof, self-closing: a closer) and F.P. (none), type by type; v2.21.10 had gone by the doors' places)
  const shuts = !FP_ONLY.has(type);
  // (v2.21.10, the user: "certain doors start locked: elevator pits, mechanical rooms on levels that are no full-floor MER, large plenums, shaft doors")
  const shut0 = /^the pit|fan room|machine room|plenum|(A\.C\.|steam|exhaust) shaft/i.test(q.name);
  // (the plenum's doors: the closer on the push side, its arms inside the deep buck: a beam's casing stands on the head of the one west of 501)
  doorSet(w, { o: at(0, y0, 0), along: X ? [1, 0, 0] : [0, 0, 1], into: X ? [0, 0, -s] : [-s, 0, 0], w: q.w, h: q.h, deep, access, sill: q.sill > 0, gasket: plenum || buck === 'Y', lip: q.lip, leaves: q.leaves as 1 | 2, hinge: q.hinge || 1,
    signs,
    louvre: q.louvre === 2 ? 'toilet' : !!q.louvre, exit: !!q.push, closer: !shuts ? '' : plenum || q.name === 'Tenant Storage' && Math.abs(q.m - 63.583) < 0.1 /* (v2.20.8: B4's by Stair J-4: the return duct ACR-S5-2 runs right over its head on the other side) */ ? 'push' : 'pull',
    // (v2.15.23, the user: "make sure the locks are on the right side of the door": the plenum's and the electric closets' doors open inward; their keyholes had been on the inside)
    key: q.push ? 'pull' : q.key ?? (plenum || type[0] === 'C' ? 'push' : 'pull'), // (v2.20.6: from inside a room, a closet, a plenum or a pit a thumbturn; where both sides are open to many, stairs, vestibules, lobbies, the way to the plant, a second cylinder: ASSUMED; v2.20.8, the user: with an exit device one cylinder alone, on the knob's side)
    back: q.push || access ? undefined : /closet|storage|plenum|the pit|fan room|machine room|shaft/i.test(q.name) ? 'turn' : 'key', keyed: shutIn || shut0, tight: q.name === 'Stair K-1' || q.name === 'the Office', label: q.name, src: q.src });
}
