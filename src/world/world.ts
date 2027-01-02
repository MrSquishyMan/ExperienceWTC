// The world: every built thing is a data entry that names its source.
// Solids are oriented boxes (any orientation), optionally trimmed by up to four planes (cutgeom.ts).  They are at once what is drawn, what light is traced against, and what stops the player.
// Emitters are the only sources of light besides the sun and the sky (through openings / glass).
import type { Spray } from './spray';
import type { V3 } from '../core/math';
import { MAX_CUTS, type Plane } from './cutgeom';
import type { Door } from '../gen/door';
import type { Lift } from '../gen/lift';

/** Faces of a box, in the order the light engine and the mesher use: +x, -x, +y, -y, +z, -z. */
export const FACE = { PX: 1, NX: 2, PY: 4, NY: 8, PZ: 16, NZ: 32, ALL: 63, SIDES: 1 | 2 | 16 | 32 } as const;
/** a box face's two in-plane axes, by its axis (x, y, z): [u, v] (v2.7.3: from the light engine's prepare.ts, which went with the lit view) */
export const FACE_UV: readonly (readonly [number, number])[] = [[2, 1], [0, 2], [0, 1]];
/** the material a face shows, by its outward normal in the world */
export const faceMat = (s: { mat: string; paint?: { mat: string; dirs: V3[] }[] }, n: V3): string => s.paint?.find(p => p.dirs.some(d => d[0] * n[0] + d[1] * n[1] + d[2] * n[2] > 0.999))?.mat ?? s.mat;
/** the bit of a solid's face k in its faces mask (k 0..5 the box faces, 6 + j cut j) */
export const faceBit = (k: number) => 1 << k;

export interface SolidDef {
  /** centre (ft, model coordinates) */
  c: V3;
  /** half extents (ft) in the solid's own frame */
  h: V3;
  /** rotation about +y (radians, three.js convention); ignored when axes are given */
  yaw?: number;
  /** full orientation: the solid's local x, y, z axes in world (orthonormal).  Leaning members (braces) use this. */
  axes?: [V3, V3, V3];
  /** material id (src/render/materials.ts) */
  mat: string;
  /** faces to build (FACE bitmask; bit 6 + j is cut j's face). Faces nobody can see are not built (RULES 6). Default all; a cut's
   *  face is built unless its bit is cleared afterwards (the culling pass, src/world/cull.ts) */
  faces?: number;
  /** blocks light (default true unless glass) */
  occluder?: boolean;
  /** glass: lets light through, tinted by its material's transmission */
  glass?: boolean;
  /** stops the player (default true) */
  collide?: boolean;
  /** moves at run time (doors): shaded from the light probes, re-traced live */
  dynamic?: boolean;
  /** where the geometry comes from: a sheet, a dimension string, the user's answer, or 'TEST' / 'ASSUMED: ...' */
  src: string;
  tag?: string;
  /** lightmap texel size for this solid (ft); default the engine's (large plain surfaces such as terrain use coarser) */
  texel?: number;
  /** trimming planes in the solid's own frame, [nx, ny, nz, d] keeping n·p <= d (src/world/cutgeom.ts); each cut is a built face */
  cuts?: Plane[];
  /** v2.15.9: paint: the faces that look one of these ways (world) have this material's colour: a wall is painted on the room's side only */
  paint?: { mat: string; dirs: V3[] }[];
  /** v2.12.7: the box faces (FACE bitmask) where this piece runs on into the next piece of the same plate (a curved edge in short strips): the plain
   *  view draws no line there */
  seams?: number;
}

export interface EmitterDef {
  /** centre of the luminous face (ft) */
  c: V3;
  /** half-extent vectors of the luminous rectangle */
  u: V3;
  v: V3;
  /** outward normal (light leaves this side only) */
  n: V3;
  /** luminous flux leaving the face (lumens) */
  lumens: number;
  /** linear RGB, luminance 1 */
  color: V3;
  /** circuit name: power and switching hook on to this (Electrical); until then lights are simply on */
  circuit: string;
  src: string;
  on?: boolean;
  /** the solid whose face the lens covers (the lens is drawn on it and reflects that face's light when off) */
  host?: number;
}

export interface Solid extends Required<Omit<SolidDef, 'tag' | 'texel' | 'axes' | 'cuts' | 'paint'>> { id: number; paint?: { mat: string; dirs: V3[] }[]; tag: string; texel: number; basis: [V3, V3, V3]; cuts: Plane[];
  /** v2.14.2: of its built faces, those covered only while the structure's concrete is shown (src/world/cull.ts): not drawn then */
  inner: number;
  /** v2.18.0: those covered only by the framing or the ground: drawn only while one of these is hidden */
  base: number;
  /** v2.15.10: sprayed fireproofing round this piece (src/world/spray.ts) */
  spray?: Spray;
  /** v2.15.1: a moving piece's own axes in the frame of what carries it (moveSolid turns them by the carrier's yaw), and the solid whose mesh it is drawn with */
  own?: [V3, V3, V3]; lead?: number;
  /** v2.14.3: a piece of a round pipe: a point of the pipe's axis, the axis' direction, its outside radius (world, ft): the texture is laid round the pipe, not on
   *  each facet by itself (tools/unreal/export.ts) */
  round?: { p: V3; d: V3; r: number };
  /** v2.18.1 (the user: the round pipes' flat facets): a flat piece of something round: the true normal at a point of its surface (world, ft), given the piece's own flat one; the game shades with it
   *  (tools/unreal/export.ts); null: this face is flat.  Turned pieces need none: the export sees by their ring of cuts that they are round */
  smooth?: (P: V3, N: V3) => V3 | null;
  /** v2.22.10: the page's: what `smooth` gives each of its faces (src/render/round_face.ts), and its lamp's circuit, as worked out when the floors' files were written (src/page/pack.ts) */
  tones?: ({ tone: number[]; joint: boolean[] } | undefined)[]; circuit?: string;
  /** v2.20.6: a painted or printed line of words, drawn from the sheet of letters (src/gen/lettering.ts textQuads): where it starts, its way along and up, each as long as a letter is high (the piece's own axes, ft) */
  text?: { t: string; o: V3; u: V3; v: V3 };
  /** v2.18.4 (the user's flash tank: a dished end in facets): a turned piece: its axis is its own third axis, `off` from its middle along the first; how fast its radius falls along it.  The export shades
   *  it round, and over the edge to the next piece on the same axis as one surface */
  flat?: boolean;   // v2.18.5 (the user: "all text can be 2D" but on metal plates and raised signs): painted or printed: its front face alone, no shadow of its own
  prof?: { off: number; sl: number; /** at its far and its near end: the shared normal, away from the axis and along it (the export's) */ ends?: [[number, number], [number, number]] } }
export interface Emitter extends Required<Omit<EmitterDef, 'host'>> { id: number; area: number; host: number }

export interface SkyDef {
  /** sun direction (unit, towards the sun) in model coordinates */
  sunDir: V3;
  /** sun's angular radius (rad) */
  sunRadius: number;
  /** illuminance from the sun on a surface facing it (fc = lm/ft²), linear RGB */
  sunE: V3;
  /** equirect sky radiance (linear RGB, cd/ft²), width*height*4 */
  sky: Float32Array; skyW: number; skyH: number;
  label: string;
}

/** v2.22.11: a panel's leaves (its controls ride on them) and its controls: each where it stands on its leaf shut, from the leaf's hinge (ft, the site's axes); `unit`: the plant's machine it starts and stops ('' none built: the panel keeps its state),
 *  `name`: what it bears, `where`: its section, `purges`: what a key keeps going in smoke; `parts`: one of each part about its own middle, where that is from the control's (off), its half width and height */
export interface Board {
  name: string; /** what feeds its lamps and its control wires */ feed: string; tag: string; right: V3; out: V3; /** how far its buttons stand out */ up: number; leaves: Door[];
  /** v2.22.12: what each kind of its controls does (src/building/big_blue.ts MEANING): buttons or an indicator, what its lights follow, its three parts' colours (linear, and how much is left of them unlit) and
   *  how bright each burns (off, on, alarm), what the hint says then */
  kinds: { what: string; push: boolean; shows: string; looks: number[][]; burns: number[][]; states: string[] }[];
  /** (kind: of `kinds`, -1: a key) */
  items: { leaf: number; kind: number; at: V3; on: boolean; unit: string; name: string; where: string; purges: string[] }[];
  parts: { kind: number; role: string; off: V3; half: [number, number]; solids: Solid[] }[];
}

export interface ProbeRegion { min: V3; max: V3; spacing: number }

export class World {
  readonly solids: Solid[] = [];
  readonly emitters: Emitter[] = [];
  /** v2.6.6: steep stairs (ship ladders) the body climbs along their nosing line: inside the plan rectangle it stands on the line from `a` (the foot: x or z, y)
   *  to `b` (the head), passing the solids whose tag starts with one of `tags` (a 70 deg stair's next treads are in the body's way); `pace`: the share of the walking speed (0.4; a ladder's less, v2.6.8) */
  readonly climbs: { x0: number; x1: number; z0: number; z1: number; axis: 0 | 2; a: [number, number]; b: [number, number]; tags: string[]; low?: string[]; by: Solid; pace?: number }[] = [];   // (`low`, v2.15.4: tags passed only by pieces no higher than the line's top: the wall climbed to, not the walls beside)
  /** v2.6.9: upright ladders, taken with E or a click, then climbed with W and S: the body's middle on them (x, z), the wall's way (nx, nz: from the body to the
   *  ladder), the feet's lowest and highest (world y), where it steps off at the foot and at the top (v2.9.4: the head on the ladder itself: nothing to step off on to, it stops there), the rungs' spacing */
  readonly ladders: { name: string; x: number; z: number; nx: number; nz: number; bot: number; top: number; foot: [number, number]; head: [number, number]; rung: number; by: Solid }[] = [];
  /** v2.15.1: the doors (src/gen/door.ts), opened and closed with E */
  readonly doors: Door[] = [];
  /** v2.16.0: the elevators and their controls (src/gen/lift.ts) */
  readonly lifts: Lift[] = [];
  /** v2.17.0: what turns all the time (the fans' wheels): its pieces, a point on its shaft, the shaft's way, revolutions a minute, how far it reaches; turned in the game (WTCRotor) */
  readonly rotors: { label: string; unit: string; parts: Solid[]; at: V3; axis: V3; rpm: number; reach: number; /** v2.19.2: no voice of its own (a motor's sheave: its fan is heard) */ quiet?: boolean }[] = [];
  /** v2.17.0: where air comes out of a duct's grille or register, or goes into one (v under 0): its middle, the way it faces, a way along it, its half sizes along that and across (ft), the air's
   *  speed through it (ft a second), whose fan's: in the game dust shows it (WTCPlant) */
  readonly vents: { unit: string; at: V3; out: V3; side: V3; half: [number, number]; v: number; /** v2.21.11: a basin's faucet: the middle of its strainer, where its water goes down (the game: it pools there while it runs) */ drain?: V3 }[] = [];
  /** v2.20.15: a sprinkler head that can be set off: its deflector, the way it throws, where that falls on the floor, the valves before it */
  readonly heads: { at: V3; dir: V3; land: V3; needs: string[]; label: string; tag: string; /** v2.20.18: a concealed one's pieces that move when it is set off: its cover, its link, its deflector on two pins; home: where their own points are about */ home?: V3; parts?: { s: Solid; o: V3; role: string }[] }[] = [];
  /** v2.20.16: what one can take in hand (a fire extinguisher, a mop): its pieces, where it hangs or stands at rest and the way it faces there, how much it holds (gallons), how near one must look, its height;
   *  each piece's part in it (`role`: a hose, a nozzle, a lever, moved by themselves), points and ways of it about its foot (`marks`), pieces seen only while it is in use (`aside`: the game's only) */
  readonly items: { kind: 'extinguisher' | 'mop' | 'broom'; name: string; home: V3; out: V3; parts: { s: Solid; o: V3; role: string }[]; aside?: { role: string; w: World }[]; marks: Record<string, V3>; holds: number; reach: number; height: number; tag: string }[] = [];
  /** v2.20.16: where water leaves a floor (src/world/water.ts): the floor drains; the pits' sump pumps, by their running lamp */
  readonly drains: V3[] = []; readonly sumps: { unit: string; at: V3; gpm: number }[] = [];
  /** v2.17.0: what feeds what (motors by their unit's name, breakers and switches by their ids: gen/door.ts `plant`) */
  readonly feeds: { to: string; from: string }[] = [];
  /** v2.17.3: a smoke detector: its id in the plant, its unit, in the casing or in the duct, the machines it stops, and those that stop when the unit's casing and duct both have smoke */
  readonly alarms: { id: string; unit: string; casing: boolean; stops: string[]; cross: string[] }[] = [];
  /** v2.18.2: a gauge's pointer: whose, what it shows (temp, air, chw, stm, main: WTCPlant), its pieces standing at the middle of the scale, a point of its pivot, the way it faces */
  readonly needles: { unit: string; reads: string; parts: Solid[]; at: V3; axis: V3 }[] = [];
  /** v2.18.2: what sounds, and where: a horn, the fire alarm panel's buzzer, water out of a bibb (of: its circuit) */
  readonly sounders: { kind: 'horn' | 'panel' | 'water' | 'blow' | 'intake' | 'hum'; of: string; at: V3; /** v2.19.1: the way a horn blows */ out?: V3; /** v2.19.13: a unit's intake in the plenum's wall: its air, cfm; v2.21.10: a panel's hum: how loud against a motor control centre's */ size?: number }[] = [];
  /** v2.19.13: a display that says how the fire alarm stands (src/world/panel.ts): whose, its own words (one line; '' the panel's two lines), its middle, the way its text runs, the way it faces, its width, its signs' height, a line's height (ft), what it is shown with */
  readonly screens: { of: string; own: string; at: V3; right: V3; out: V3; w: number; h: number; line: number; tag: string }[] = [];
  /** v2.22.11: panels of remote controls and key switches too many for a door's piece each ("Big Blue"): the game draws them as copies of a few parts and works them (WTCBoard); the page shows them as they stand at the start */
  readonly boards: Board[] = [];
  sky: SkyDef | null = null;
  probes: ProbeRegion | null = null;
  /** default exposure guess (auto exposure takes over) */
  exposure = 0.05;
  spawn: { p: V3; yaw: number; pitch: number } = { p: [0, 6, 0], yaw: 0, pitch: 0 };
  readonly listeners = new Set<(e: WorldEvent) => void>();

  /** v2.1.2: solids whose tag this returns true for are not built (a hidden layer); solid() hands back an unregistered solid */
  skip: ((tag: string) => boolean) | null = null;

  /** v2.22.11 (RULES 225): places kept clear of whatever a builder lays there (the webs of beams and columns that stand open: src/building/webs.ts): a straight piece whose tag `of` names is built round them */
  clear: { lo: V3; hi: V3; of: RegExp }[] = [];

  constructor(readonly name: string) {}

  /** the piece less the places kept clear: its parts, each with its own faces; null: nothing of it is in one */
  private round(d: SolidDef): SolidDef[] | null {
    const ax = d.axes ?? [[1, 0, 0], [0, 1, 0], [0, 0, 1]] as [V3, V3, V3]; if (d.yaw || !ax.every(a => a.some(v => Math.abs(v) > 0.99999))) return null;
    const of = ax.map(a => a.findIndex(v => Math.abs(v) > 0.99999)), at = (k: number) => of.indexOf(k), lo = [0, 1, 2].map(k => d.c[k] - d.h[at(k)]), hi = [0, 1, 2].map(k => d.c[k] + d.h[at(k)]), E = 1e-3;
    const meets = (a: number[], b: number[], q: { lo: V3; hi: V3 }) => [0, 1, 2].every(k => a[k] < q.hi[k] - E && b[k] > q.lo[k] + E), Q = this.clear.filter(q => meets(lo, hi, q) && q.of.test(d.tag ?? '')); if (!Q.length) return null;
    let P: [number[], number[]][] = [[lo, hi]];
    for (const q of Q) P = P.flatMap(([a, b]) => { if (!meets(a, b, q)) return [[a, b]]; const out: [number[], number[]][] = [], m = [...a], n = [...b]; for (const k of [1, 0, 2]) { if (q.lo[k] > m[k] + E) { const e = [...n]; e[k] = q.lo[k]; out.push([[...m], e]); m[k] = q.lo[k]; } if (q.hi[k] < n[k] - E) { const e = [...m]; e[k] = q.hi[k]; out.push([e, [...n]]); n[k] = q.hi[k]; } } return out; });
    return P.filter(([a, b]) => [0, 1, 2].every(k => b[k] - a[k] > 4e-3)).map(([a, b]) => {
      const c = [0, 1, 2].map(k => (a[k] + b[k]) / 2) as V3, h = of.map(k => (b[k] - a[k]) / 2) as V3, off = [0, 1, 2].map(i => ax[i].reduce((t, v, k) => t + v * (c[k] - d.c[k]), 0));
      return { ...d, c, h, cuts: (d.cuts ?? []).map(q => { const l = Math.hypot(q[0], q[1], q[2]); return [q[0] / l, q[1] / l, q[2] / l, q[3] / l - (q[0] * off[0] + q[1] * off[1] + q[2] * off[2]) / l] as Plane; }) };
    }).filter(p => (p.cuts ?? []).every(q => -(Math.abs(q[0]) * p.h[0] + Math.abs(q[1]) * p.h[1] + Math.abs(q[2]) * p.h[2]) < q[3] - 1e-3)).map(p => ({ ...p, cuts: p.cuts!.filter(q => Math.abs(q[0]) * p.h[0] + Math.abs(q[1]) * p.h[1] + Math.abs(q[2]) * p.h[2] > q[3] + 1e-5) }));
  }

  solid(d: SolidDef): Solid {
    if (this.clear.length && d.tag?.startsWith('arch:')) { const P = this.round(d); if (P) { const was = this.clear; this.clear = []; const S = P.map(p => this.solid(p)); let out = S[0]; if (!out) { const k = this.skip; this.skip = () => true; out = this.solid(d); this.skip = k; } this.clear = was; return out; } }
    const glass = d.glass ?? false;
    const s: Solid = {
      id: this.solids.length, c: [...d.c] as V3, h: [...d.h] as V3, yaw: d.yaw ?? 0, mat: d.mat,
      faces: d.faces ?? FACE.ALL, occluder: d.occluder ?? !glass, glass, collide: d.collide ?? true,
      dynamic: d.dynamic ?? false, seams: d.seams ?? 0, inner: 0, base: 0, src: d.src, tag: d.tag ?? '', texel: d.texel ?? 0,
      basis: d.axes ? (d.axes.map(a => [...a]) as [V3, V3, V3]) : yawBasis(d.yaw ?? 0),
      cuts: (d.cuts ?? []).map(c => { const l = Math.hypot(c[0], c[1], c[2]); return [c[0] / l, c[1] / l, c[2] / l, c[3] / l] as Plane; }),
    };
    if (d.paint?.length) s.paint = d.paint;
    // v2.12.8: three axes that make a left-handed frame would turn every face inside out (seen from its back: black in Unreal; the iron stairs' stringers on the
    // stairs that climb west or south): the same box with its third axis the other way round
    const [A, B, C] = s.basis;
    if (A[0] * (B[1] * C[2] - B[2] * C[1]) - A[1] * (B[0] * C[2] - B[2] * C[0]) + A[2] * (B[0] * C[1] - B[1] * C[0]) < 0) {
      s.basis[2] = [-C[0], -C[1], -C[2]]; s.cuts.forEach(c => { c[2] = -c[2]; });
      const swap = (m: number) => (m & ~(FACE.PZ | FACE.NZ)) | (m & FACE.PZ ? FACE.NZ : 0) | (m & FACE.NZ ? FACE.PZ : 0); s.faces = swap(s.faces); s.seams = swap(s.seams);
    }
    if (s.cuts.length > MAX_CUTS) throw new Error(`more than ${MAX_CUTS} cuts (${d.src})`);
    s.faces = (s.faces & FACE.ALL) | (((1 << s.cuts.length) - 1) << 6);
    if (!(s.h[0] > 0 && s.h[1] > 0 && s.h[2] > 0)) throw new Error(`solid with non-positive size (${d.src})`);
    if (this.skip?.(s.tag)) { s.id = -1; return s; }
    this.solids.push(s);
    return s;
  }

  emitter(d: EmitterDef): Emitter {
    const ul = Math.hypot(...d.u), vl = Math.hypot(...d.v);
    const e: Emitter = { ...d, on: d.on ?? true, host: d.host ?? -1, id: this.emitters.length, area: 4 * ul * vl };
    this.emitters.push(e);
    return e;
  }

  /** Live changes: the light engine and the renderer listen. */
  setEmitter(id: number, on: boolean): void {
    const e = this.emitters[id]; if (e.on === on) return; e.on = on;
    this.emit({ kind: 'emitter', id });
  }
  setCircuit(circuit: string, on: boolean): void {
    let any = false;
    for (const e of this.emitters) if (e.circuit === circuit && e.on !== on) { e.on = on; any = true; }
    if (any) this.emit({ kind: 'circuit', circuit });
  }
  moveSolid(id: number, c: V3, yaw: number): void {
    const s = this.solids[id]; if (!s.dynamic) throw new Error('only dynamic solids move');
    s.c = [...c] as V3; s.yaw = yaw; s.basis = turned(s.own, yaw); this.emit({ kind: 'solid', id });
  }
  private emit(e: WorldEvent) { for (const l of this.listeners) l(e); }

  bounds(): { min: V3; max: V3 } {
    const mn: V3 = [Infinity, Infinity, Infinity], mx: V3 = [-Infinity, -Infinity, -Infinity];
    for (const s of this.solids) { const b = solidAABB(s); for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], b.min[k]); mx[k] = Math.max(mx[k], b.max[k]); } }
    return { min: mn, max: mx };
  }
}

const TAGGED = new WeakMap<World, Map<string, { n: number; L: Solid[] }>>();
/** v2.22.10: the solids whose tag begins so, in their order: read through once, then only what has come since (each register had read all 1.9 million) */
export function tagged(w: World, start: string): readonly Solid[] {
  let M = TAGGED.get(w); if (!M) TAGGED.set(w, (M = new Map())); let q = M.get(start); if (!q) M.set(start, (q = { n: 0, L: [] }));
  for (; q.n < w.solids.length; q.n++) if (w.solids[q.n].tag.startsWith(start)) q.L.push(w.solids[q.n]); return q.L;
}

export type WorldEvent = { kind: 'emitter'; id: number } | { kind: 'circuit'; circuit: string } | { kind: 'solid'; id: number };

/** local axes of a solid turned by yaw about +y (three.js convention) */
export function yawBasis(yaw: number): [V3, V3, V3] {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return [[c, 0, -s], [0, 1, 0], [s, 0, c]];
}

/** a moving piece's axes: its own ones in its carrier's frame, turned with the carrier */
export function turned(own: [V3, V3, V3] | undefined, yaw: number): [V3, V3, V3] {
  const B = yawBasis(yaw); if (!own) return B;
  return own.map(v => [B[0][0] * v[0] + B[2][0] * v[2], v[1], B[0][2] * v[0] + B[2][2] * v[2]]) as [V3, V3, V3];
}

export function solidAABB(s: { c: V3; h: V3; basis: [V3, V3, V3] }): { min: V3; max: V3 } {
  const B = s.basis, e: V3 = [0, 0, 0];
  for (let k = 0; k < 3; k++) e[k] = Math.abs(B[0][k]) * s.h[0] + Math.abs(B[1][k]) * s.h[1] + Math.abs(B[2][k]) * s.h[2];
  return { min: [s.c[0] - e[0], s.c[1] - e[1], s.c[2] - e[2]], max: [s.c[0] + e[0], s.c[1] + e[1], s.c[2] + e[2]] };
}

/** world <-> a solid's local frame */
export const toLocal = (s: { c: V3; basis: [V3, V3, V3] }, p: V3): V3 => {
  const d = [p[0] - s.c[0], p[1] - s.c[1], p[2] - s.c[2]], B = s.basis;
  return [d[0] * B[0][0] + d[1] * B[0][1] + d[2] * B[0][2], d[0] * B[1][0] + d[1] * B[1][1] + d[2] * B[1][2], d[0] * B[2][0] + d[1] * B[2][1] + d[2] * B[2][2]];
};
export const dirToWorld = (s: { basis: [V3, V3, V3] }, l: V3): V3 => {
  const B = s.basis;
  return [B[0][0] * l[0] + B[1][0] * l[1] + B[2][0] * l[2], B[0][1] * l[0] + B[1][1] * l[1] + B[2][1] * l[2], B[0][2] * l[0] + B[1][2] * l[1] + B[2][2] * l[2]];
};

/** A box from its min and max corners (axis aligned). */
export function boxMinMax(min: V3, max: V3): { c: V3; h: V3 } {
  return { c: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], h: [(max[0] - min[0]) / 2, (max[1] - min[1]) / 2, (max[2] - min[2]) / 2] };
}
