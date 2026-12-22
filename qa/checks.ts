// Offline checks (run in Node by tools/test.mjs): data, geometry, the body's collisions, the sun.  (v2.7.3: the light engine's checks,
// its BVH and kernel physics on the engine test lab, went with the lit renderer: they are at the tag v2.7.2.)
import { buildSite } from '../src/scenes/site';
import { World, solidAABB } from '../src/world/world';
import { solidFace, clipPoly, polyArea, type Plane } from '../src/world/cutgeom';
import { worldFaces, polyDepth, obbDepth } from '../src/world/overlap';
import { FLOOR_EL, FLOORS } from '../data/floors';
import { yOf } from '../src/core/units';
import { solarPosition, SITE } from '../src/world/sky';
import { meshFacePoly } from '../src/render/face_poly';
import { Player } from '../src/engine/player';
import type { Input } from '../src/engine/input';
import type * as THREE from 'three/webgpu';


type SolidT = World['solids'][number];
type V3 = [number, number, number];
const results: { name: string; ok: boolean; info: string }[] = [];
function check(name: string, ok: boolean, info = '') { results.push({ name, ok, info }); }
// v2.8.8: tools/test.mjs runs the sections side by side, one process each (SEC='overlap:1/3'); without SEC all of them run here
const [SEC, PART = '0/1'] = ((globalThis as unknown as { process?: { env: Record<string, string | undefined> } }).process?.env.SEC ?? 'all').split(':');
const [PI, PN] = PART.split('/').map(Number), on = (k: string) => SEC === 'all' || SEC === k;   // (the hidden faces, most of the site's building time, only where the drawn faces are looked at)

// ------------------------------------------------------------- data
if (on('data')) {
  check('floor table: B6 El 242, B5 El 253, 82 El 1312 (legacy datum)', FLOOR_EL[-6] === 242 && FLOOR_EL[-5] === 253 && FLOOR_EL[82] === 1312, `${FLOOR_EL[-6]} ${FLOOR_EL[-5]} ${FLOOR_EL[82]}`);
  let mono = true; for (let i = 1; i < FLOORS.length; i++) if (FLOOR_EL[FLOORS[i]] <= FLOOR_EL[FLOORS[i - 1]]) mono = false;
  check('floor table rises floor by floor', mono);
}
/** every pair of boxes within tol of each other, by 6 ft cells in plan (v2.6.4: the sweep along x alone had grown to minutes) */
type BB = { min: V3; max: V3 };
function pairsNear(bb: BB[], tol: number, f: (i: number, j: number) => void) {
  const C = 6, cells = new Map<string, number[]>(), big: number[] = [], c = (v: number) => Math.floor(v / C);
  bb.forEach((b, i) => {
    if ((b.max[0] - b.min[0]) * (b.max[2] - b.min[2]) > 60 * C * C) { big.push(i); return; }
    for (let x = c(b.min[0] - tol); x <= c(b.max[0] + tol); x++) for (let z = c(b.min[2] - tol); z <= c(b.max[2] + tol); z++) { const k = x + ',' + z, l = cells.get(k); if (l) l.push(i); else cells.set(k, [i]); }
  });
  const near = (a: BB, b: BB) => a.min[0] <= b.max[0] + tol && b.min[0] <= a.max[0] + tol && a.min[1] <= b.max[1] + tol && b.min[1] <= a.max[1] + tol && a.min[2] <= b.max[2] + tol && b.min[2] <= a.max[2] + tol;
  for (const [k, l] of cells) {
    const [x, z] = k.split(',').map(Number); l.sort((i, j) => bb[i].min[1] - bb[j].min[1]);
    for (let q = 0; q < l.length; q++) for (let r = q + 1; r < l.length; r++) {
      const a = bb[l[q]], b = bb[l[r]]; if (b.min[1] > a.max[1] + tol) break;
      if (near(a, b) && x === Math.max(c(a.min[0] - tol), c(b.min[0] - tol)) && z === Math.max(c(a.min[2] - tol), c(b.min[2] - tol))) f(l[q], l[r]);
    }
  }
  const isBig = new Set(big);
  for (const i of big) bb.forEach((b, j) => { if (j !== i && !(isBig.has(j) && j < i) && near(bb[i], b)) f(i, j); });
}
/** joints where one member is meant to sit inside another (hidden), each with its reason */
const EMBED: [RegExp, RegExp, string][] = [
  [/^arch:b5:/, /^(str:b5:|col:|brace:)/, 'the B5 framing cast in its slab and casings: top flanges 1/2" into the slab, the steel inside its casings, the connections, posts\' caps, hangers and 20-A-2\'s post through the slab (SCA-2, 8-AB4-8, v2.2.13)'],
  [/^str:pit16:anchor/, /^arch:b3:(slab|casing)/, 'the 16 / 17 grating\'s anchors set in the shaft\'s casings and slab edge (v2.6.7)'],
  [/^arch:f2:/, /^(str:f2:|str:f1i:|col:|brace:|strut:|spandrel:)/, 'Floor 2\'s framing cast in its slab, casings, lip and curbs: top flanges 1/2" and more into the slab, the gussets on them, the edge beams\' flanges, the spandrel\'s top flange and splices in the lip, the channels, the backings and the conduit casings at the shafts (8-AB3-47, 2, 17, 18; v2.10.3)'],
  [/^arch:f2:wall:conduit/, /^str:f3:(beam:291[78]|conn|bolt):/, 'the conduits\' casings on 505 and 1004 run up to Floor 3\'s slab, cast round its 15[40 there and their joints to the column (8-AB3-18 A-A, v2.11.1, v2.11.2)'],
  [/^arch:f1i?:/, /^(str:f1i?:|str:b1:|col:|brace:|strut:|spandrel:)/, 'Floor 1\'s framing and the intermediate level\'s cast in their slab, casings, walls and strips: typical top flanges 1/2" into the slab, the pit\'s 5288s up through it, the band round the spandrel\'s welds and the columns, the backings and the conduit casings round the hangers and the (+18\'-6") joints, the wall columns\' casings round their splices (SCA-11 - 13, 8-AB4-14, 8-AB3-17 / 18, v2.9.3)'],
  [/^arch:f1:colcase/, /^str:f2:conn:842[AB]:stiffener/, 'the stiffeners under girder 842\'s seats at 151 and 309, their lower ends 1/2" - 5/8" into Floor 1\'s column casings, cast round them (v2.10.2)'],
  [/^arch:b1:/, /^(str:b1:|str:b2:|col:|brace:|strut:)/, 'the B1 framing cast in its slab, casings, conduit banks and the band over the wall: typical top flanges 1/2" into the slab, the (+4) beams through it on section V-V\'s angles, the pipe framing at its shaft\'s edges; the band and the banks cast round the braces and the wall\'s struts (SCA-9 / SCA-10, 8-AB1-5, 8-AB4-13, v2.8.3)'],
  [/^arch:b2:/, /^(str:b2:|str:b3:|col:|brace:|strut:)/, 'the B2 framing cast in its slab, casings and the band over the wall: typical top flanges 1/2" - 14" into the slab, the pits\' 30WF108s through their floors, 4" over them (8-AB4-12.2), the beams hung and passing through the pits\' walls, 3120 in its 6" wall (T-T), the pipe framing at its shafts\' edges; the band cast round the braces and the wall\'s struts (SCA-7 / SCA-8, 8-AB1-5, 8-AB4-12, v2.6.5)'],
  [/^arch:b3:/, /^(str:b3:|str:b4:|col:|brace:|strut:corner:)/, 'the B3 framing cast in its slab, casings and the band over the wall: typical top flanges 1" into the slab, the (+4) members through it, 4" over its top (8-AB3-8.1), the connections inside the casings, the pipe framing at its shafts\' edges; the band cast round the braces (SCA-5 / SCA-6, 8-AB1-5, 8-AB4-11, v2.5.9)'],
  [/^(strut|brace|spandrel):.*:weld$/, /^(strut|brace|spandrel):/, 'the exterior wall\'s weld beads run into each other and into the plates where the joints\' edges meet (1-A2-60 .. 66, v2.6.9)'],
  [/^arch:b4:(band|slab)/, /^strut:\d+:F:weld$/, 'the F struts\' welds cast in the concrete over them (8-AB4-10.4 G-G, v2.6.9)'],
  [/^arch:b4:/, /^(str:b4:|str:b5:|col:|brace:|strut:corner:)/, 'the B4 framing\'s connections and the heavy core members (+4) set up into its 15" slab, their bottom flanges in the H-H down-stands; the slab cast tight to the columns and through the perimeter braces and corner channels, the band over the wall (8-AB4-10.1 A-A) round the braces\' plates (SCA-4 / SCA-3, v2.2.21, v2.3.2)'],
  [/^arch:(b5:stair|pit16:(stair|grating)):rod/, /^arch:(b5:stair|pit16:(stair|grating)):bar/, 'the grating\'s cross rods pressed into its bearing bars (v2.2.15)'],
  [/^(arch:(b\d|f1|pit16):(stair|guard)|fdn:guard):(post|rail)/, /^(arch:(b\d|f1|pit16):(stair|guard)|fdn:guard):(post|rail)/, 'the handrails welded into their posts (v2.2.15)'],
  [/^(arch:(b\d|f1|pit16):(stair|guard|ladder)|fdn:(guard|ladder)):anchor/, /^(arch:(b\d|f1i?):|str:b\d:|arch:fdn:|fdn:(curb|slab|condpit))/, 'the stairs\' anchor bolts set in the slab and the wall (v2.2.15)'],
  [/^arch:stair:\w+:anchor/, /^(arch:|fdn:)/, 'Stair 3\'s and J-4\'s anchors set in the slabs\' edges and the B6 slab (v2.9.4)'],
  [/^stair:.*stringer/, /^(stair:|slab:|casing:|b6:)/, 'a stringer seated on the slab edge / framed into its landing (square-cut end)'],
  [/^fdn:elevpit/, /^(col:|fdn:(plate|anchor))/, 'the elevator pit\'s floor cast round 703 / 704 / 803\'s base plates, its walls round their columns (8-AB4-4.1, v2.1.3)'],
  [/^arch:fdn:/, /^(col:|towerB:(wall|corner)|fdn:(plate|grillage|anchor)|brace|strut|spandrel)/, 'foundation steel encased in its concrete (8-AB4-2.1 - 2.3, v2.1.2)'],
  [/^arch:path:tie/, /^arch:path:slab:/, 'the PATH tracks\' ties set in their concrete slab (v2.1.9)'],
  [/^arch:path:slab250/, /^(arch:path:wall|col:|towerB:(wall|corner)|fdn:)/, 'the El 250 slab borne on the walls, round the columns and the perimeter steel (v2.1.11)'],
  [/^arch:path:wall/, /^(arch:path:wall|arch:fdn:(enc|pier|gradebeam)|col:|fdn:(plate|grillage|anchor)|towerB:(wall|corner))/, 'the PATH side\'s walls, their columns\' bases and fireproofing, round the steel (the posts\' base angles, the perimeter\'s girders at the top) and the encasements (v2.1.10)'],
  [/^arch:path:(ballast|floor)/, /^col:/, 'the PATH side\'s fill and floor round the perimeter columns\' inner plates (v2.1.9)'],
  [/^arch:path:ballast/, /^towerB:wall/, 'the braces\' feet (El 240\'-8") in the ballast between the tracks, where the curbs were cut back (v2.1.16)'],
];
const embedded = (a: string, b: string) => EMBED.some(([p, q]) => (p.test(a) && q.test(b)) || (p.test(b) && q.test(a)));
for (const [name, w] of [['site', buildSite(on('faces') || on('zfight') ? {} : { faces: false }).world]] as [string, World][]) {
  if (on('data')) check(`${name}: every solid and emitter names its source`, w.solids.every(s => s.src.length > 0) && w.emitters.every(e => e.src.length > 0 && e.circuit.length > 0));
  // overlaps: no two static occluders share volume (they may touch), except the listed embedded joints
  if (on('overlap')) {
  let worst = 0, pair = '', n = 0;
  const st = w.solids.filter(s => !s.dynamic && (s.occluder || s.glass));
  const bb = st.map(solidAABB), order = st.map((_, i) => i).sort((i, j) => bb[i].min[0] - bb[j].min[0]);
  pairsNear(bb, 0, (i, j) => {
    if ((i + j) % PN !== PI) return;
    const a = bb[i], b = bb[j];
    if (!(Math.min(a.max[0], b.max[0]) - Math.max(a.min[0], b.min[0]) > 1e-4 && Math.min(a.max[1], b.max[1]) - Math.max(a.min[1], b.min[1]) > 1e-4 && Math.min(a.max[2], b.max[2]) - Math.max(a.min[2], b.min[2]) > 1e-4)) return;
    if (embedded(st[i].tag, st[j].tag)) return;
    const dpt = st[i].cuts.length || st[j].cuts.length ? polyDepth(st[i], st[j]) : obbDepth(st[i], st[j]);
    if (dpt > 1e-3) { n++; if ((globalThis as { OVL?: boolean }).OVL) console.log('  overlap', st[i].tag, st[i].c.map(v => v.toFixed(1)).join(','), '|', st[j].tag, st[j].c.map(v => v.toFixed(1)).join(','), (dpt * 12).toFixed(2) + '"'); if (dpt > worst) { worst = dpt; pair = `${st[i].tag || st[i].id} / ${st[j].tag || st[j].id}`; } }
  });
  check(`${name}: no two solids overlap (RULES 22, 24, 25)${PN > 1 ? `, part ${PI + 1} of ${PN}` : ''}`, worst === 0, worst ? `${n} pairs, worst ${pair} ${(worst * 12).toFixed(2)}"` : '');
  }
  // v2.0.32: no floating steel.  Every steel piece must reach the ground (a solid whose bottom is at or under El 243: column bases,
  // the slurry wall, the terrain) or a non-steel solid, through pieces that touch it (within 1/32").  A piece hanging in the air is a
  // piece built in the wrong place.  (Only the site; contact by separating axes over every face normal and edge pair, full minimum.)
  if (name === 'site' && on('float')) {
    const TOL = 1 / 32 / 12, all = w.solids.filter(s => !s.dynamic && (s.occluder || s.glass));
    const bbs = all.map(solidAABB), par = all.map((_, i) => i);
    const find = (i: number): number => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
    const uni = (i: number, j: number) => { const a = find(i), b = find(j); if (a !== b) par[a] = b; };
    const isAxis = (s: SolidT) => !s.cuts.length && Math.abs(s.basis[0][0]) > 1 - 1e-9 && Math.abs(s.basis[1][1]) > 1 - 1e-9;
    const ed = (fs: { poly: V3[] }[]) => { const d: V3[] = []; for (const f of fs) for (let i = 0; i < f.poly.length; i++) { const p0 = f.poly[i], q = f.poly[(i + 1) % f.poly.length], v: V3 = [q[0] - p0[0], q[1] - p0[1], q[2] - p0[2]], l = Math.hypot(...v); if (l > 1e-9) d.push([v[0] / l, v[1] / l, v[2] / l]); } return d; };
    // (v2.8.8: each piece's normals, edges and corners worked out once, not for every pair it stands in)
    const shapes = new Map<SolidT, { n: V3[]; e: V3[]; v: V3[] }>();
    const shape = (s: SolidT) => { let q = shapes.get(s); if (!q) { const f = worldFaces(s, false); q = { n: f.map(x => x.n as V3), e: ed(f as { poly: V3[] }[]), v: f.flatMap(x => x.poly as V3[]) }; shapes.set(s, q); } return q; };
    const contact = (a: SolidT, b: SolidT): boolean => {
      if (isAxis(a) && isAxis(b)) return true;   // their boxes touch: the AABB test below was exact
      const A = shape(a), B = shape(b), va = A.v, vb = B.v;
      const axes: V3[] = [...A.n, ...B.n];
      for (const u of A.e) for (const v of B.e) { const c: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...c); if (l > 1e-6) axes.push([c[0] / l, c[1] / l, c[2] / l]); }
      for (const n of axes) {
        let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
        for (const q of va) { const d = q[0] * n[0] + q[1] * n[1] + q[2] * n[2]; if (d < a0) a0 = d; if (d > a1) a1 = d; }
        for (const q of vb) { const d = q[0] * n[0] + q[1] * n[1] + q[2] * n[2]; if (d < b0) b0 = d; if (d > b1) b1 = d; }
        if (Math.min(a1, b1) - Math.max(a0, b0) < -TOL) return false;
      }
      return true;
    };
    pairsNear(bbs, TOL, (i, j) => { if (find(i) !== find(j) && contact(all[i], all[j])) uni(i, j); });
    const yBase = yOf(243), grounded = new Set<number>();
    all.forEach((s, i) => { if (bbs[i].min[1] <= yBase || !s.mat.startsWith('steel')) grounded.add(find(i)); });
    const loose = all.filter((s, i) => s.mat.startsWith('steel') && !grounded.has(find(i)));
    if ((globalThis as { OVL?: boolean }).OVL) for (const s of loose.slice(0, 80)) console.log('  floating', s.tag, s.c.map(v => v.toFixed(2)).join(','), s.src.slice(0, 140));
    check('site: no floating steel (every piece reaches the ground through pieces it touches)', loose.length === 0, loose.length ? `${loose.length} pieces, e.g. ${loose[0].tag}` : '');
  }
  // v2.0.40: nothing is walk-through (the user: the player fell through struts, braces and the slurry wall's top).  (1) Dropped onto
  // the top of a sample of solids, the body lands on it or is pushed off it by something beside it, never sinks through untouched;
  // (2) walked into a sample of the pieces standing on the bathtub floor from four sides, it never comes out the other side.
  if (name === 'site' && on('walk')) {
    const cam = { position: { set() { /* */ } }, rotation: { set() { /* */ } } } as unknown as THREE.PerspectiveCamera;
    const inp = { keys: new Set<string>(), pressed: new Set<string>(), lookDX: 0, lookDY: 0, moveX: 0, moveY: 0 } as unknown as Input;
    const pl = new Player(w, cam) as unknown as { p: V3; vy: number; yaw: number; god: boolean; update(dt: number, i: Input): void; span(s: SolidT, x: number, z: number): [number, number] | null };
    const ss = w.solids.filter(s => s.collide && !s.dynamic);
    let drops = 0, sank = 0, ex = '';
    for (let i = 0; i < ss.length; i += Math.floor(ss.length / 150)) {
      const s = ss[i], sp = pl.span(s, s.c[0], s.c[2]); if (!sp) continue;
      pl.p = [s.c[0], sp[1] + 2, s.c[2]]; pl.vy = 0; pl.god = false;
      for (let k = 0; k < 60; k++) pl.update(1 / 60, inp);
      drops++;
      if (pl.p[1] < sp[1] - 0.05 && Math.hypot(pl.p[0] - s.c[0], pl.p[2] - s.c[2]) < 0.05) { sank++; ex ||= s.tag; }
    }
    check('site: the body lands on what it falls onto (a sample of solids\' tops)', sank === 0 && drops > 100, `${drops} drops${sank ? `, ${sank} sank through, e.g. ${ex}` : ''}`);
    const floorY = -61, walkers = ss.filter(s => { if (s.tag.startsWith('terrain')) return false; const b = solidAABB(s); return b.min[1] < floorY + 1.5 && b.max[1] > floorY + 2.5 && b.min[1] > floorY - 3; });   // standing on the bathtub floor (v2.1.3: not Tower B's raised east half)
    (inp as unknown as { keys: Set<string> }).keys.add('KeyW');
    let walks = 0, through = 0; ex = '';
    for (let i = 0; i < walkers.length; i += Math.max(1, Math.floor(walkers.length / 60))) {
      const s = walkers[i], b = solidAABB(s), ext = Math.max(b.max[0] - b.min[0], b.max[2] - b.min[2]) / 2;
      for (let a = 0; a < 4; a++) {
        const yaw = a * Math.PI / 2, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
        pl.p = [s.c[0] - fx * 6, floorY + 0.5, s.c[2] - fz * 6]; pl.yaw = yaw; pl.vy = 0; pl.god = false;
        for (let k = 0; k < 150; k++) pl.update(1 / 60, inp);
        walks++;
        const along = (pl.p[0] - s.c[0]) * fx + (pl.p[2] - s.c[2]) * fz, lateral = Math.abs((pl.p[0] - s.c[0]) * fz - (pl.p[2] - s.c[2]) * fx);
        if (along > ext + 1 && lateral < 0.3 && pl.p[1] < floorY + 3) { through++; ex ||= s.tag; if ((globalThis as { OVL?: boolean }).OVL) console.log("  through", s.tag, s.c.map(v => v.toFixed(2)).join(","), "yaw", a, "end", pl.p.map(v => v.toFixed(2)).join(",")); }
      }
    }
    check('site: nothing is walk-through (walked into a sample of the pieces on the bathtub floor from four sides)', through === 0 && walks > 100, `${walks} walks${through ? `, ${through} through, e.g. ${ex}` : ''}`);
  }
  // what the mesher draws is the solid's own faces: no face of a cut solid drawn where the cuts leave nothing (v2.0.20: full uncut box
  // faces were drawn there, stray strips and hairlines), and every drawn polygon lies on its solid
  if (on('faces')) {
    let bad = 0, first = '';
    for (const so of w.solids) {
      const cf = so.cuts.length ? Array.from({ length: 6 + so.cuts.length }, (_, k) => solidFace(so.h as V3, so.cuts as Plane[], k)) : null;
      for (let k = 0; k < 6 + so.cuts.length; k++) {
        if (!((so.faces >> k) & 1)) continue;
        const mp = meshFacePoly(so, k, cf), sf = cf ? cf[k] : k < 6 ? true : null;
        const ok = mp === null ? !sf : !!sf && mp.every(l => Math.abs(l[0]) <= so.h[0] + 1e-6 && Math.abs(l[1]) <= so.h[1] + 1e-6 && Math.abs(l[2]) <= so.h[2] + 1e-6 && so.cuts.every(c => c[0] * l[0] + c[1] * l[1] + c[2] * l[2] <= c[3] + 1e-6));
        if (!ok) { bad++; if (!first) first = `${so.tag} face ${k}`; }
      }
    }
    check(`${name}: the mesher draws each solid's own faces only (no uncut box face where the cuts leave none)`, bad === 0, bad ? `${bad} faces, first ${first}` : '');
  }
  // z-fighting: two built faces of different solids in one plane, facing the same way, sharing area (every solid, cut or leaning)
  if (on('zfight')) {
    const faces = new Map<string, { id: number; tag: string; n: V3; poly: V3[]; bb: number[] }[]>();
    for (const so of w.solids) {
      if (so.dynamic || !(so.occluder || so.glass) || !so.faces) continue;
      for (const f of worldFaces(so, true)) {
        const d = f.n[0] * f.poly[0][0] + f.n[1] * f.poly[0][1] + f.n[2] * f.poly[0][2];
        const key = `${f.n.map(x => Math.round(x * 2000)).join(',')}|${Math.round(d * 200)}`;
        if (!faces.has(key)) faces.set(key, []);
        const xs = f.poly.map(p => p[0]), ys = f.poly.map(p => p[1]), zs = f.poly.map(p => p[2]);
        faces.get(key)!.push({ id: so.id, tag: so.tag, n: f.n, poly: f.poly, bb: [Math.min(...xs), Math.min(...ys), Math.min(...zs), Math.max(...xs), Math.max(...ys), Math.max(...zs)] });
      }
    }
    let n = 0, first = '';
    for (const list of faces.values()) {
      if (list.length < 2) continue;
      list.sort((p, q) => p.bb[0] - q.bb[0]);
      for (let i = 0; i < list.length; i++) for (let j2 = i + 1; j2 < list.length; j2++) {
        const p = list[i], q = list[j2]; if (q.bb[0] > p.bb[3] + 1e-3) break;
        if (p.id === q.id || embedded(p.tag, q.tag)) continue;
        if (q.bb[1] > p.bb[4] + 1e-3 || p.bb[1] > q.bb[4] + 1e-3 || q.bb[2] > p.bb[5] + 1e-3 || p.bb[2] > q.bb[5] + 1e-3) continue;
        // clip p by q's edges (q is convex, counter-clockwise about n): the shared area
        let poly = p.poly;
        for (let e = 0; e < q.poly.length && poly.length >= 3; e++) {
          const A = q.poly[e], B = q.poly[(e + 1) % q.poly.length], ed: V3 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
          const o: V3 = [ed[1] * q.n[2] - ed[2] * q.n[1], ed[2] * q.n[0] - ed[0] * q.n[2], ed[0] * q.n[1] - ed[1] * q.n[0]];   // outward in the plane
          const l = Math.hypot(...o);
          poly = clipPoly(poly, [o[0] / l, o[1] / l, o[2] / l, (o[0] * A[0] + o[1] * A[1] + o[2] * A[2]) / l - 5e-4]);   // (v2.1.16: 0.006": faces meeting along a line, float slivers, are no z-fight)
        }
        if (poly.length >= 3 && polyArea(poly) > 1e-5) {
          n++; if (!first) first = `${p.tag} / ${q.tag}`;
          if ((globalThis as { OVL?: boolean }).OVL) console.log('  zfight', p.tag, '|', q.tag, polyArea(poly).toFixed(5), p.n.join(','), p.bb.map(v => v.toFixed(2)).join(','), '/', q.bb.map(v => v.toFixed(2)).join(','));
        }
      }
    }
    check(`${name}: no z-fighting (no two built faces coplanar, same facing, overlapping) (RULES 22)`, n === 0, n ? `${n} pairs, e.g. ${first}` : '');
  }
}
// ------------------------------------------------------------- sun
if (on('data')) {
  const { az, el } = solarPosition(SITE.utc, SITE.lat, SITE.lon);
  // NOAA for New York, 2001-09-11 08:00 EDT: about az 96°, el 15° (sunrise was 6:33 EDT)
  check('sun at 8:00 AM EDT, Sept 11 2001: low in the east', az > 85 && az < 105 && el > 8 && el < 20, `az ${az.toFixed(1)}° el ${el.toFixed(1)}°`);
}

let fail = 0;
for (const r of results) { console.log(`${r.ok ? 'ok  ' : 'FAIL'}  ${r.name}${r.info ? '   (' + r.info + ')' : ''}`); if (!r.ok) fail++; }
console.log(fail ? `\n${fail} FAILED` : `\nall ${results.length} offline checks ok`);
(globalThis as unknown as { process?: { exitCode: number } }).process!.exitCode = fail ? 1 : 0;
