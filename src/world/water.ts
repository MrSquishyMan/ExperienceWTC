// v2.20.16 (the user: "if a sprinkler comes on where there is already a puddle forming ... it should just add to that momentum of the puddle"; "it should favor the direction of gravity at the ramp"; "if doors open the water should
// be able to travel through them; but only when open"; "when the elevator opens it just pours down the shaft and gives the sump pump a real use"): the water on the floors, one body of it for the whole building.
//   The floor is looked at in places half a foot square, each found by a line down from beside the last: how high it lies, how deep the water on it is.  Between two places water goes from the higher surface to the lower, as much
//   as stands over the film that clings to the floor; so it runs down a ramp, gathers in the low, rises in a closed room, joins what is there.  A wall or a shut door between two places holds it (doors are asked again and again);
//   where the floor ends it falls, to whatever floor is under it, a pit's or a stair's.  A floor drain takes it; a sump pump's float starts the pump when the pit is wet enough.  What lies still dries.
//   No floor is dead level: a few hundredths of an inch, always the same at a place, give the puddles their edges.
//   Drying (the user: "the puddles wouldn't necessarily evaporate very quickly, especially larger puddles but we're inside a building yknow"): indoors a wet film goes in some twenty minutes from a puddle's edge, a quarter as
//   fast in the middle of one, where the air over it is damp already: a deep puddle lasts for hours, or until it is mopped (still faster than life: a pool in a still room loses 1/16" in about a day).  Water that lies still is
//   reckoned only twice a second.
//   v2.21.11 (the user: "with F.E. 50's sump pumps off the water should pool in that little hole and, long enough, the shaft"): water that stands in a hole reaches what is beside it as its surface comes up to it: the higher it stands the
//   higher the way out is looked for (every 3"); over an edge it only falls while what is under the edge stands lower than it, and from there on the two are one level.
//   The game's WTCField.cpp follows this file line by line: a change there is made here.  Feet, seconds, cubic feet.  ASSUMED: the film (1/16"), how fast it dries, the pumps' floats, the unevenness.
import type { V3 } from '../core/math';
import type { World } from './world';

export const CELL = 0.5, FILM = 0.0052, OVER = 0.3, UNDER = 0.02, GPM = 1 / 448.83;
const STEP = 1 / 30, WALL = -1, UNKNOWN = -2, VOID = -3, SHUT = -4, LEDGE = 0.9, DEEP = 70, DRY = 1200, REST = 3, SLOW = 15, ASK = 0.5, FLOAT_ON = 0.1, FLOAT_OFF = 0.03, DRAIN = 60 * GPM, WAYS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
const KEY = (ix: number, iz: number) => (ix + 32768) * 65536 + iz + 32768;
/** how far the floor of a place lies over its true level */
export const uneven = (x: number, z: number) => 0.0021 * (Math.sin(x * 0.9 + 1.7 * Math.sin(z * 0.63)) * Math.cos(z * 0.8 + 1.3 * Math.sin(x * 0.47)) + 0.4 * Math.sin(x * 2.3 + z * 1.9) + 1.4);
/** the way from o along d: 0 clear, 1 something stands there, 2 a shut door does */
export type Way = (o: V3, d: V3, reach: number) => 0 | 1 | 2;
/** how far under o the floor is (null: none within the reach) */
export type Floor = (o: V3, reach: number) => number | null;
export interface Place { x: number; z: number; floor: number }
/** a doorway: its middle, on the floor, how far about it a leaf may stand, how far open it is now (asked: what is beside a place there is looked at again only when that has changed) */
export interface Gate { at: V3; r: number; open: () => number; /** its door's number in w.doors */ door: number }
export interface SumpDef { unit: string; at: V3; gpm: number }

/** the doorways of the building: doors and elevators' entrances, no valves, no small doors of cabinets */
export const gatesOf = (w: World): Gate[] => [...new Set(w.doors.concat(w.lifts.flatMap(l => l.landings.flatMap(q => q.doors))))].filter(d => !d.valve && (d.reach ?? 0) > 1.5 && d.parts.length).map(d => { const b = d.parts[0].s, y = Math.min(...d.parts.map(p => p.s.c[1] - p.s.h[1])); return { at: [b.c[0], y, b.c[2]] as V3, r: (d.reach ?? 3) * 0.6 + 0.7, open: () => d.open, door: w.doors.indexOf(d) }; });

export class WaterField {
  /** places on the floor: their middles, how high the floor is, how deep the water */
  readonly x: number[] = []; readonly z: number[] = []; readonly floor: number[] = []; readonly bed: number[] = []; readonly d: number[] = []; private readonly to: number[] = []; private readonly asked: number[] = [];
  private readonly drain: boolean[] = []; private readonly sump: number[] = []; private readonly doorway: number[][] = []; private readonly stood: number[] = []; private readonly inflow: number[] = []; /** how deep it stood when the ways out were last looked for (ft) */ private readonly sought: number[] = [];
  private readonly by = new Map<number, number[]>(); readonly wet = new Set<number>(); private owed = 0; private t = 0; /** when water last ran */ private fed = 0; private quiet = 0; private damp = 0; /** how much faster than it should it dries: for the tests */ haste = 1;
  /** where water falls now: from, to, how much (cu ft a second, eased) */
  readonly falls = new Map<number, { from: V3; to: V3; q: number; way: V3 }>(); readonly pumping = new Set<string>(); stamp = 0; looks = 0;
  constructor(private readonly way: Way, private readonly down: Floor, private readonly drains: V3[] = [], private readonly sumps: SumpDef[] = [], private readonly doors: Gate[] = [], private readonly runs: (unit: string) => boolean = () => true, private readonly most = 60) {}

  private at(ix: number, iz: number, floor: number, make = true): number {
    const key = KEY(ix, iz); let L = this.by.get(key); if (L) for (const n of L) if (Math.abs(this.floor[n] - floor) < 0.2) {
      if (make && floor < this.floor[n] - UNDER) { this.floor[n] = floor; this.bed[n] = floor + uneven(this.x[n], this.z[n]); for (let k = 0; k < 4; k++) this.to[4 * n + k] = UNKNOWN; }   // (found from above on a flange or a plate: the floor under it is the floor)
      return n;
    }
    if (!make) return -1;
    if (!L) this.by.set(key, (L = [])); const n = this.x.length, x = (ix + 0.5) * CELL, z = (iz + 0.5) * CELL, near = (p: V3, r: number, up: number) => Math.hypot(p[0] - x, p[2] - z) < r && Math.abs(p[1] - floor) < up; L.push(n);
    this.x.push(x); this.z.push(z); this.floor.push(floor); this.bed.push(floor + uneven(x, z)); this.d.push(0); this.inflow.push(0); this.sought.push(0); this.to.push(UNKNOWN, UNKNOWN, UNKNOWN, UNKNOWN); this.asked.push(0);
    this.drain.push(this.drains.some(p => near(p, 0.55, 0.5))); this.sump.push(this.sumps.findIndex(s => near(s.at, 2.2, 1.5))); this.doorway.push(this.doors.flatMap((p, k) => near(p.at, p.r, 1.5) ? [k] : [])); this.stood.push(this.stands(n)); return n;
  }
  private stands(n: number) { let s = 0; for (const k of this.doorway[n]) s = s * 7 + this.doors[k].open(); return s; }
  /** the place under a point (water falling there): -1: no floor */
  under(p: V3): number { const ix = Math.floor(p[0] / CELL), iz = Math.floor(p[2] / CELL), L = this.by.get(KEY(ix, iz)); if (L) { let b = -1; for (const n of L) if (this.floor[n] <= p[1] + 0.05 && p[1] - this.floor[n] < 1.4 && (b < 0 || this.floor[n] > this.floor[b])) b = n; if (b >= 0) return b; } const f = this.down([(ix + 0.5) * CELL, p[1] + 0.05, (iz + 0.5) * CELL], DEEP); return f === null ? -1 : this.at(ix, iz, p[1] + 0.05 - f); }
  /** so much water (cu ft) comes down on a place, spread over the four about it */
  pour(p: V3, much: number) { const n = this.under(p); if (n >= 0) this.add(n, much); }
  add(n: number, much: number) { this.fed = this.t; this.quiet = 0; this.d[n] += much / (CELL * CELL); this.wet.add(n); }
  /** a mop: takes what lies within r of a point, no more than `most` (cu ft); how much it was */
  mop(p: V3, r: number, most = Infinity): number { let left = most / (CELL * CELL), got = 0; for (const n of this.wet) if (left > 0 && Math.hypot(this.x[n] - p[0], this.z[n] - p[2]) < r && Math.abs(this.floor[n] - p[1]) < 0.4) { const g = Math.min(left, this.d[n]); got += g; left -= g; this.d[n] -= g; if (this.d[n] <= 1e-6) { this.d[n] = 0; this.wet.delete(n); } this.stamp++; } if (got > 0) this.quiet = 0; return got * CELL * CELL; }
  /** what is beside a place, that way */
  private look(n: number, k: number) {
    const [dx, dz] = WAYS[k], o: V3 = [this.x[n], this.floor[n] + Math.max(OVER, this.d[n] + UNDER), this.z[n]]; let is = this.way(o, [dx, 0, dz], CELL); this.looks++;
    // (v2.20.17: what stands off the floor holds no water: where the way is barred, or goes up a step, the way close over the floor is tried; a door's leaf, shut, bars it whatever is under it)
    const q: V3 = [o[0] + dx * CELL, o[1], o[2] + dz * CELL]; let f = is ? null : this.down(q, DEEP), y = o[1];
    if (is === 1 || f !== null && y - f > this.floor[n] + UNDER) { const lo = this.floor[n] + UNDER, was = is; is = this.way([o[0], lo, o[2]], [dx, 0, dz], CELL); if (!is) { y = lo; f = this.down([q[0], lo, q[2]], DEEP); } else if (!was) is = 0; }
    if (is) { this.to[4 * n + k] = is === 2 ? SHUT : WALL; return; }
    this.to[4 * n + k] = f === null ? VOID : this.at(Math.floor(q[0] / CELL), Math.floor(q[2] / CELL), y - f);
  }
  /** the place beside one, dx and dz places on, on the same floor (-1: none known) */
  beside(n: number, dx: number, dz: number): number { const L = this.by.get(KEY(Math.floor(this.x[n] / CELL) + dx, Math.floor(this.z[n] / CELL) + dz)); if (L) for (const m of L) if (Math.abs(this.floor[m] - this.floor[n]) < 0.25 || this.d[n] > 0.1 && this.d[m] > 0 && Math.abs(this.floor[m] + this.d[m] - this.floor[n] - this.d[n]) < 0.12) return m; return -1; }
  /** how deep it is at a point of the floor (ft), 0 dry */
  depthAt(p: V3): number { const L = this.by.get(KEY(Math.floor(p[0] / CELL), Math.floor(p[2] / CELL))); if (L) for (const n of L) if (Math.abs(this.floor[n] - p[1]) < 0.35) return this.d[n]; return 0; }
  /** how much floor is wet (sq ft), about a point no farther than r (all: none given) */
  area(p?: V3, r = Infinity): number { let a = 0; for (const n of this.wet) if (this.d[n] > FILM * 0.3 && (!p || Math.hypot(this.x[n] - p[0], this.z[n] - p[2]) < r && Math.abs(this.floor[n] - p[1]) < 3)) a++; return a * CELL * CELL; }
  get volume(): number { let v = 0; for (const n of this.wet) v += this.d[n]; return v * CELL * CELL; }

  step(dt: number): boolean {
    if (!this.wet.size) { this.falls.clear(); this.pumping.clear(); this.owed = 0; return false; }
    this.owed = Math.min(this.owed + dt, 4 * STEP); let moved = false; this.looks = 0; while (this.owed >= STEP) { this.owed -= STEP; if (this.quiet > REST) { this.t += STEP; if (++this.idle < SLOW) continue; this.idle = 0; this.t -= STEP * SLOW; this.one(SLOW); } else this.one(1); moved = true; } if (moved) this.stamp++; return moved;
  }
  private idle = 0;
  /** one step, or so many at once of water that lies still */
  private one(by: number) {
    this.t += STEP * by; this.damp += STEP * by * this.haste; const dry = this.damp > 1 ? FILM / DRY * this.damp : 0; if (dry) this.damp = 0; let still = !this.pumping.size; const D = this.d, B = this.bed, T = this.to, I = this.inflow, W = [...this.wet], from = Math.floor(this.t * 9973) % W.length; for (const f of this.falls.values()) f.q *= 0.94;
    for (let j = 0; j < W.length; j++) {   // (from another place every time: only so many are looked at in a step, and all have their turn)
      const n = W[(j + from) % W.length];
      const d = D[n]; if (d <= 0) continue; if (this.t - this.asked[n] > ASK) { this.asked[n] = this.t + (this.doorway[n].length ? 0 : 3 * ASK); const s = this.stands(n), door = s !== this.stood[n]; this.stood[n] = s; for (let k = 0; k < 4; k++) { const m = T[4 * n + k]; if (m === SHUT && (door || !this.doorway[n].length) || door && (m >= 0 || m === VOID)) this.look(n, k); } }   // (a leaf may have moved)
      if (d > OVER * 0.8 && Math.abs(d - this.sought[n]) > 0.25 && this.looks < this.most) { this.sought[n] = d; for (let k = 0; k < 4; k++) if (T[4 * n + k] === WALL) this.look(n, k); }      // (it stands higher: the way out may be over the wall of its hole)
      if (d <= FILM * 0.3) continue; const s = B[n] + d; let all = 0; const q = [0, 0, 0, 0];
      for (let k = 0; k < 4; k++) {
        let m = T[4 * n + k]; if (m === UNKNOWN) { if (d < FILM * 0.8 || this.looks >= this.most) continue; this.look(n, k); m = T[4 * n + k]; } if (m === WALL || m === UNKNOWN || m === SHUT) continue;
        // (over an edge or down a slope less clings to the floor)
        const fall = m === VOID || this.falling(n, m), drop = fall ? 1 : B[n] - B[m], over = d - FILM * (drop > 0.012 ? 0.35 : 1); if (over <= 0) continue; const head = fall ? 1 : s - Math.max(B[m] + D[m], B[n]); if (head <= 0) continue;
        q[k] = Math.min(over, fall ? over : head * 0.2); all += q[k];
      }
      if (all <= 0) continue; const most = Math.max(0, d - FILM * 0.35), f = all > most ? most / all : 1;
      for (let k = 0; k < 4; k++) { if (!q[k]) continue; const g = q[k] * f, m = T[4 * n + k]; I[n] -= g; if (m === VOID) continue; I[m] += g; this.wet.add(m);
        if (this.falling(n, m)) { const key = 4 * n + k, [dx, dz] = WAYS[k], w = this.falls.get(key) ?? { from: [this.x[n] + dx * CELL * 0.55, this.floor[n], this.z[n] + dz * CELL * 0.55] as V3, to: [this.x[m], this.floor[m], this.z[m]] as V3, way: [dx, 0, dz] as V3, q: 0 }; w.q += g * CELL * CELL / STEP * 0.06; this.falls.set(key, w); } }
    }
    const pits = this.sumps.map(() => ({ n: [] as number[], deep: 0 }));
    for (const n of this.wet) {
      const i = I[n]; I[n] = 0; D[n] += i; if (Math.abs(i) > 1e-6) still = false; if (this.drain[n]) D[n] = Math.max(0, D[n] - DRAIN * STEP / (CELL * CELL)); const u = this.sump[n]; if (u >= 0) { pits[u].n.push(n); pits[u].deep = Math.max(pits[u].deep, D[n]); }
      if (dry) { let open = 0; for (let k = 0; k < 4; k++) { const m = T[4 * n + k]; if (m < 0 || D[m] < FILM * 0.1) open++; } D[n] -= dry * (0.25 + 0.1875 * open); } if (D[n] <= 1e-6) { D[n] = 0; this.wet.delete(n); }
    }
    this.quiet = still && this.t - this.fed > REST ? this.quiet + STEP * by : 0;
    this.sumps.forEach((s, k) => { const p = pits[k], on = this.pumping.has(s.unit) ? p.deep > FLOAT_OFF : p.deep > FLOAT_ON; if (on && this.runs(s.unit)) { this.pumping.add(s.unit); const each = s.gpm * GPM * STEP / (CELL * CELL) / p.n.length; for (const n of p.n) D[n] = Math.max(0, D[n] - each); } else this.pumping.delete(s.unit); });
    for (const [k, f] of this.falls) if (f.q < 2e-5) this.falls.delete(k);
  }
  /** it falls from one to the other: a drop, and what is below stands lower than the edge */
  private falling(n: number, m: number) { return this.floor[n] - this.floor[m] > LEDGE && this.bed[m] + this.d[m] < this.bed[n] - 0.03; }
}
