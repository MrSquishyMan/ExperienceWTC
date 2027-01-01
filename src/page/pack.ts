// v2.22.10: a floor's pieces as a file, and back.  Written once as the page is built (tools/pack_floors.ts), read by the page (src/main.ts): what a generator takes a minute to work out is there at once.
// The file: raw deflate over [the heading's length, the heading (JSON), the columns].  A column is one property of every piece: numbers that differ little from one to the next, kept as differences, their bytes sorted by weight, which
// deflate packs to a few.  A place or a size is a whole number of 1/100,000 ft.
import { World, type Solid } from '../world/world';
import type { Plane } from '../world/cutgeom';
import type { Door } from '../gen/door';
import type { V3 } from '../core/math';
import { OUTSIDE, PAGE_FLOORS } from './floors';

export const PACK = 1, UNIT = 1e5;
type Kind = 'i' | 'f' | 'b';   // whole numbers as differences, fractions (32 bits), bytes
export interface PackHead {
  v: number; /** the page's own build: a page left open meets the next one's files */ build: string; floor: string; n: number; cols: [name: string, kind: Kind, count: number][];
  mats: string[]; tags: string[]; circuits: string[]; paints: NonNullable<Solid['paint']>[]; texts: [number, NonNullable<Solid['text']>][]; sprays: [number, NonNullable<Solid['spray']>][];
  /** the doors, the ladders ..: a piece in them as { $: its number }, a door as { '@': its number } */
  doors: unknown[]; climbs: unknown[]; ladders: unknown[]; lifts: unknown[]; /** the turning pieces here, by their place in the works' lists */ rotors: [number, number[]][]; needles: [number, number[]][];
  spawn: World['spawn'];
}
/** what the equipment needs of the whole building, whatever floor is loaded (floors/works.json) */
export interface Works {
  build: string; items: { plant: NonNullable<Door['plant']>; label: string; hinge: V3; tag: string; open: number; target: number; closer?: boolean; valve?: Door['valve'] }[];
  rotors: (Omit<World['rotors'][number], 'parts'> & { tag: string })[]; needles: (Omit<World['needles'][number], 'parts'> & { tag: string })[];
  feeds: World['feeds'][number][]; alarms: World['alarms'][number][]; sounders: World['sounders'][number][]; screens: World['screens'][number][]; /** how many lamps burn on a circuit */ burn: Record<string, number>;
}
export type Columns = Record<string, Int32Array | Float32Array | Uint8Array>;
/** a piece's bits in the column `is` */
export const IS = { occluder: 1, glass: 2, collide: 4, dynamic: 8, flat: 16, /** another floor's own, here because it reaches into this one: left out where that floor is loaded too */ guest: 32 } as const;

export function packColumn(a: Int32Array | Float32Array | Uint8Array): Uint8Array {
  if (a instanceof Uint8Array) return a; const n = a.length, out = new Uint8Array(4 * n), w = new DataView(new ArrayBuffer(4)); let was = 0;
  for (let i = 0; i < n; i++) { if (a instanceof Int32Array) { const d = (a[i] - was) | 0; was = a[i]; w.setInt32(0, (d << 1) ^ (d >> 31), true); } else w.setFloat32(0, a[i], true); for (let k = 0; k < 4; k++) out[k * n + i] = w.getUint8(k); }
  return out;
}
function unpackColumn(b: Uint8Array, kind: Kind, n: number): Int32Array | Float32Array | Uint8Array {
  if (kind === 'b') return b.slice(0, n); const u = new Uint32Array(n); for (let i = 0; i < n; i++) u[i] = b[i] | b[n + i] << 8 | b[2 * n + i] << 16 | b[3 * n + i] << 24;
  if (kind === 'f') return new Float32Array(u.buffer); const a = new Int32Array(u.buffer); let was = 0; for (let i = 0; i < n; i++) { const z = u[i]; was = (was + ((z >>> 1) ^ -(z & 1))) | 0; a[i] = was; } return a;
}
export async function readPack(file: ArrayBuffer): Promise<{ head: PackHead; col: Columns }> {
  const b = new Uint8Array(await new Response(new Blob([file]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()), len = new DataView(b.buffer).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + len))) as PackHead, col: Columns = {}; let at = 4 + len;
  for (const [name, kind, n] of head.cols) { const size = kind === 'b' ? n : 4 * n; col[name] = unpackColumn(b.subarray(at, at + size), kind, n); at += size; }
  return { head, col };
}

/** the packs by their numbers (the column `home`) */
const PAGES = [...PAGE_FLOORS.map(f => f.id), OUTSIDE], GONE = Symbol('not here') as unknown;
export const pageNo = (id: string) => PAGES.indexOf(id);
/** a door's piece goes from open 0 to 1 by these places (x, y, z, its turn), one after another at even steps */
const along = (S: number[][]) => (open: number): { p: V3; yaw: number } => { const t = Math.min(1, Math.max(0, open)) * (S.length - 1), i = Math.min(S.length - 2, Math.floor(t)), f = t - i, a = S[i], b = S[i + 1], m = (k: number) => a[k] + (b[k] - a[k]) * f; return { p: [m(0), m(1), m(2)], yaw: m(3) }; };
/** an ordinary door, that a hand opens; the others are the equipment's (a valve's wheel, a switch, an elevator's door) */
export const isDoor = (d: Door) => !d.valve && !d.lift;

/** the shapes of the cut pieces: pieces of one shape and size have one list of cuts between them (their faces are worked out once: dev_view.ts) */
const shapesOf = (C: Columns): Plane[][] => { let at = 0; return Array.from(C.sides, n => Array.from({ length: n }, () => [C.q0[at], C.q1[at], C.q2[at], C.q3[at++]] as Plane)); };
/**
 * The world of the packs read.  works: with the equipment (the machines turn, the switches act, the elevators go); without it every piece but the doors' stands still and is drawn with what is round it.
 * More than one pack: the pieces one of them only borrows from another that is there too are left out.
 */
export function openPacks(name: string, packs: { head: PackHead; col: Columns }[], works: Works | null): World {
  const w = new World(name), here = new Set(packs.map(p => p.head.floor)), NONE: Plane[] = [], rotor = new Map<number, Solid[]>(), needle = new Map<number, Solid[]>();
  for (const { head: H, col: C } of packs) {
    const n = H.n, ids = new Int32Array(n).fill(-1), B: Solid['basis'][] = [], is = C.is, shape = shapesOf(C), c0 = C.c0, c1 = C.c1, c2 = C.c2, h0 = C.h0, h1 = C.h1, h2 = C.h2, all = w.solids, first = all.length; let sh = 0, mv = 0, pt = 0, ln = 0, tn = 0;
    for (let i = 0; i < C.basis.length; i += 9) B.push([0, 3, 6].map(k => [C.basis[i + k], C.basis[i + k + 1], C.basis[i + k + 2]]) as unknown as Solid['basis']);
    for (let i = 0; i < n; i++) {
      const b = is[i], moves = (b & IS.dynamic) > 0, basis = B[C.turn[i]], cuts = C.cut[i] ? shape[C.shape[sh++]] : NONE;
      const paint = C.painted[i] ? H.paints[C.paint[pt++]] : undefined, lead = moves ? C.lead[ln++] : -1, own = moves ? B[C.own[mv]] : undefined, yaw = moves ? C.yaw[mv++] : 0; let tones: Solid['tones'];
      if (C.round[i]) { tones = []; for (let f = C.round[i]; f > 0; f--) { const k = C.tones[tn++], m = C.tones[tn++], tone: number[] = [], joint: boolean[] = []; for (let j = 0; j < m; j++) tone.push(C.tones[tn + j] / 100); tn += m; for (let j = 0; j < m; j++) joint.push(C.tones[tn + j] > 0); tn += m; tones[k] = { tone, joint }; } }
      if (b & IS.guest && here.has(PAGES[C.home[i]])) continue;
      const s: Solid = { id: all.length, c: [c0[i] / UNIT, c1[i] / UNIT, c2[i] / UNIT], h: [h0[i] / UNIT, h1[i] / UNIT, h2[i] / UNIT], yaw, mat: H.mats[C.mat[i]], faces: C.faces[i], occluder: (b & IS.occluder) > 0, glass: (b & IS.glass) > 0, collide: (b & IS.collide) > 0,
        dynamic: !!works && moves, seams: C.seams[i], inner: C.inner[i], base: C.base[i], src: '', tag: H.tags[C.tag[i]], texel: 0, basis, cuts, paint, circuit: H.circuits[C.circuit[i]], tones, lead: moves ? lead : undefined, own, flat: (b & IS.flat) > 0 };
      ids[i] = s.id; all.push(s);
    }
    const at = (i: number): Solid | undefined => ids[i] < 0 ? undefined : all[ids[i]];
    for (const [i, t] of H.texts) { const s = at(i); if (s) s.text = t; } for (const [i, t] of H.sprays) { const s = at(i); if (s) s.spray = t; }
    for (let k = first; k < all.length; k++) { const s = all[k]; if (s.lead !== undefined) s.lead = ids[s.lead]; }
    // what is told of them
    const doors: Door[] = [], alive = (v: unknown): unknown => {
      if (v === null || typeof v !== 'object') return v; if (Array.isArray(v)) return v.map(alive).filter(x => x !== GONE); const o = v as Record<string, unknown>; if ('$' in o) return at(o.$ as number) ?? GONE; if ('@' in o) return doors[o['@'] as number];
      const r: Record<string, unknown> = {}; for (const k in o) { const x = alive(o[k]); if (x === GONE) return GONE; r[k] = k === 'at' && Array.isArray(x) && Array.isArray(x[0]) ? along(x as number[][]) : x; } return r;
    };
    for (let k = 0; k < H.doors.length; k++) doors.push({} as Door);   // (a pair's leaves name each other)
    H.doors.forEach((d, i) => { const r = alive(d) as Door | typeof GONE; if (r === GONE) { doors[i] = GONE as unknown as Door; return; } Object.assign(doors[i], r); if (typeof (doors[i].parts as unknown) === 'number') doors[i].parts = doors[i].movers[doors[i].parts as unknown as number].parts; });
    for (const d of doors) if ((d as unknown) !== GONE && (works || isDoor(d))) { w.doors.push(d); for (const m of d.movers) for (const q of m.parts) q.s.dynamic = true; }
    for (const l of H.climbs) { const r = alive(l); if (r !== GONE) w.climbs.push(r as World['climbs'][number]); } for (const l of H.ladders) { const r = alive(l); if (r !== GONE) w.ladders.push(r as World['ladders'][number]); }
    if (works) {
      for (const l of H.lifts) { const r = (l as unknown as { doors: { '@': number }[] }).doors.some(d => (doors[d['@']] as unknown) === GONE) ? GONE : alive(l) /* (only borrowed, and there by its own floor's file: an empty one else) */; if (r !== GONE) w.lifts.push(r as World['lifts'][number]); }
      for (const [L, M] of [[H.rotors, rotor], [H.needles, needle]] as const) for (const [k, q] of L) { const S = q.map(at).filter(s => !!s) as Solid[]; if (S.length) M.set(k, S); }
    }
    w.spawn = H.spawn;
  }
  if (works) {
    // (a machine, a gauge, a switch on another floor: it works all the same: its pieces are not there to be seen)
    const far = (tag: string) => ({ id: -1, tag }) as unknown as Solid, has = new Set(w.doors.filter(d => d.plant).map(d => d.plant!.id));
    works.rotors.forEach(({ tag, ...r }, k) => { w.rotors.push({ ...r, parts: rotor.get(k) ?? [far(tag)] }); }); works.needles.forEach(({ tag, ...r }, k) => { w.needles.push({ ...r, parts: needle.get(k) ?? [far(tag)] }); });
    for (const q of works.items) if (!has.has(q.plant.id)) w.doors.push({ leaf: far(q.tag), hinge: q.hinge, closedYaw: 0, swing: 1, open: q.open, target: q.target, label: q.label, movers: [], parts: [], locked: '', plant: q.plant, closer: q.closer, valve: q.valve ?? { axis: [0, 1, 0], turns: 0 } });
    w.feeds.push(...works.feeds); w.alarms.push(...works.alarms); w.sounders.push(...works.sounders); w.screens.push(...works.screens);
  }
  return w;
}
