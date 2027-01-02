// The player: first person, walking with collisions against every solid that stops you (RULES: nothing solid is walk-through),
// stepping up onto anything 1'-3" or lower (stairs, curbs), falling under gravity; or god mode: free flight, no collisions.
import * as THREE from 'three/webgpu';
import { settings } from '../ui/settings';
import type { World, Solid } from '../world/world';
import { solidAABB, toLocal, dirToWorld } from '../world/world';
import type { Input } from './input';
import type { V3 } from '../core/math';
import { groundOf } from '../ui/synth';

const R = 0.9, HEIGHT = 5.9, EYE = 5.4, EYE_CROUCH = 3.4, STEP = 1.25, G = 32.17;
/** v2.1.9: crouched, the body is 3'-10" tall (through a 2'-0" x 4'-0" opening crouched only) */
const HEIGHT_CROUCH = 3.85;
/** v2.1.15: the body narrows crouched (shoulders drawn in): 1'-6" across, so a 2'-0" opening is passed with room */
const R_CROUCH = 0.75;
/** what a wall, a slab, a door is made of (Player.walls; WTCAudio.cpp WALLS) */
export const WALLS = new Set(['concrete', 'slab', 'slab_trowel', 'concrete_rough', 'cmu', 'cmu_yellow', 'cmu_cream', 'spray_glaze', 'glazed_blue', 'glazed_orange', 'glazed_yellow', 'glazed_slate', 'glazed_white', 'face_brick', 'rock', 'fill', 'paint', 'hm_door', 'wall_tile']);
/** v2.6.9, on a ladder: climbing speeds (ft/s) and how near the body must be to take hold (ft, level; from the line of the rungs) */
const CLIMB = 5.2, CLIMB_FAST = 8.5, REACH = 4.5;
/** the feet: the centre and two rings of 8 (0.4 and 0.8 ft out) */
const FOOT: [number, number][] = [[0, 0], ...[0.4, 0.8].flatMap(r => Array.from({ length: 8 }, (_, i) => [r * Math.cos(i * Math.PI / 4), r * Math.sin(i * Math.PI / 4)] as [number, number]))];

export class Player {
  p: V3 = [0, 0, 0]; vy = 0; yaw = 0; pitch = 0; god = false; grounded = false; crouch = 0;
  /** the body's height now (it follows the crouch); the free height over the feet at the last step */
  private h = HEIGHT; private r = R; private headroom = Infinity; private bobA = 0; private bobPh = 0;
  /** v2.6.9: the ladder in hand; `mv`: a short move on to it, or off it at an end */
  ladder: World['ladders'][number] | null = null;
  private mv: { from: V3; to: V3; t: number; T: number; off: boolean } | null = null;
  /** a step's sound (main.ts gives it to the sound maker): what is underfoot, how hard (0 .. 1.5) */
  onStep: ((on: string, gait: 'walk' | 'run' | 'soft' | 'land', gain: number) => void) | null = null;   // (v2.19.10: src/ui/plant_sound.ts)
  private walked = 0; private under: Solid | null = null; private onLine: Solid | null = null; private fell = 0;
  /** v2.19.10: a way the body goes by itself (through the elevator's ceiling), its feet's points still to come */
  through: V3[] = [];
  private grid = new Map<number, number[]>(); private cell = 16;
  constructor(private world: World, readonly cam: THREE.PerspectiveCamera) {
    const s = world.spawn; this.p = [s.p[0], s.p[1] - EYE, s.p[2]]; this.yaw = s.yaw; this.pitch = s.pitch;
    for (const so of world.solids) {
      if (!so.collide || so.dynamic) continue;
      const b = solidAABB(so);
      for (let gx = Math.floor(b.min[0] / this.cell); gx <= Math.floor(b.max[0] / this.cell); gx++)
        for (let gz = Math.floor(b.min[2] / this.cell); gz <= Math.floor(b.max[2] / this.cell); gz++) {
          const k = gx * 73856093 ^ gz * 19349663; let l = this.grid.get(k); if (!l) this.grid.set(k, (l = [])); l.push(so.id);
        }
    }
  }
  private dyn: Solid[] | null = null;
  private nearAt = '';
  /** v2.1.16: the solids of the layers switched off (they stay in the world; the body passes them while hidden) */
  private skipFn: ((s: Solid) => boolean) | null = null;
  setSkip(f: ((s: Solid) => boolean) | null) { this.skipFn = f; this.nearAt = ''; }
  private near(x: number, z: number, out: Solid[]) {
    // v2.0.40: the list is kept while the body stays in the same 1-ft square (the 2-ft margin covers it); moving solids each time
    const key = `${Math.floor(x)},${Math.floor(z)}`;
    if (!this.dyn) this.dyn = this.world.solids.filter(s => s.dynamic && s.collide);
    if (key === this.nearAt) return;
    this.nearAt = key; x = Math.floor(x) + 0.5; z = Math.floor(z) + 0.5;
    out.length = 0; const seen = new Set<number>();
    for (let gx = Math.floor((x - 2.5) / this.cell); gx <= Math.floor((x + 2.5) / this.cell); gx++)
      for (let gz = Math.floor((z - 2.5) / this.cell); gz <= Math.floor((z + 2.5) / this.cell); gz++) {
        const l = this.grid.get(gx * 73856093 ^ gz * 19349663); if (l) for (const id of l) if (!seen.has(id)) { seen.add(id); const so = this.world.solids[id]; if (!this.skipFn || !this.skipFn(so)) out.push(so); }
      }
    // within reach of the square only (the grid cells are 16 ft)
    let k = 0;
    for (const s of out) { const b = solidAABB(s); if (b.max[0] >= x - 2.5 && b.min[0] <= x + 2.5 && b.max[2] >= z - 2.5 && b.min[2] <= z + 2.5) out[k++] = s; }
    out.length = k;
    // (v2.15.1: only the doors near by: a leaf stays within 5 ft of its hinges, a leaf's pieces are many)
    for (const s of this.dyn) if (Math.abs(s.c[0] - x) < 9 && Math.abs(s.c[2] - z) < 9 && (!this.skipFn || !this.skipFn(s))) out.push(s);
  }

  update(dt: number, inp: Input) {
    const sens = 0.0022 * settings.sensitivity, inv = settings.invertY ? -1 : 1;
    this.yaw -= inp.lookDX * sens; this.pitch = Math.max(-1.55, Math.min(1.55, this.pitch - inv * inp.lookDY * sens));
    const k = inp.keys;
    if (inp.pressed.has('KeyG')) { this.god = !this.god; this.vy = 0; this.ladder = null; this.mv = null; }
    let f = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - inp.moveY;
    let r = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) + inp.moveX;
    const l = Math.hypot(f, r); if (l > 1) { f /= l; r /= l; }
    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
    const fx = -sy, fz = -cy, rx = cy, rz = -sy;   // yaw 0 looks north (-z)
    const sprint = k.has('ShiftLeft') || k.has('ShiftRight');
    if (!this.god && this.through.length) {   // (some 4 ft a second, past what it would meet)
      const t = this.through[0], d = [0, 1, 2].map(a => t[a] - this.p[a]), L = Math.hypot(d[0], d[1], d[2]), go = Math.min(L, 4 * dt); for (const a of [0, 1, 2]) this.p[a] += L ? d[a] * go / L : 0;
      if (L <= 4 * dt) this.through.shift(); this.vy = this.fell = 0; this.duck(); this.place(0, 0); return;
    }
    // under something lower than standing height the body stays crouched
    if (!this.god && (this.ladder || this.mv)) { this.climb(dt, f, sprint, k.has('Space') && inp.pressed.has('Space')); this.place(0, 0); return; }
    const crouching = !this.god && (k.has('ControlLeft') || k.has('ControlRight') || k.has('KeyC') || this.headroom < HEIGHT);
    this.crouch += ((crouching ? 1 : 0) - this.crouch) * Math.min(1, dt * 10);
    if (crouching && this.crouch > 0.999) this.crouch = 1;
    this.h = this.god ? HEIGHT : HEIGHT + (HEIGHT_CROUCH - HEIGHT) * this.crouch;
    this.r = this.god ? R : R + (R_CROUCH - R) * this.crouch;
    if (this.god) {
      const sp = sprint ? 90 : 22, up = (k.has('Space') ? 1 : 0) - (k.has('ControlLeft') || k.has('KeyC') ? 1 : 0);
      this.p[0] += (fx * f + rx * r) * sp * dt; this.p[2] += (fz * f + rz * r) * sp * dt; this.p[1] += up * sp * dt;
    } else {
      const walk = Math.min(8.8, Math.max(2.3, settings.walkSpeed ?? 5.3));   // (v2.1.17: the Gameplay setting)
      const sp = crouching ? 2.2 : sprint ? 11 : walk;
      const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n, x0 = this.p[0], y0 = this.p[1], z0 = this.p[2];
      for (let i = 0; i < n; i++) this.step(h, (fx * f + rx * r) * sp, (fz * f + rz * r) * sp, k.has('Space'));
      // v2.1.16 (the user: very slight view bobbing, its intensity a setting): the head rises once a step (a step ~2 1/2 ft, half a
      // stride) and sways once a stride, with the speed over the ground actually covered; at 100% 0.08 ft up and down, 0.04 ft aside
      this.steps(Math.hypot(this.p[0] - x0, this.p[2] - z0), this.p[1] - y0, sp);
      const v = dt > 0 ? Math.hypot(this.p[0] - x0, this.p[2] - z0) / dt : 0, onGround = Math.abs(this.vy) < 0.5;
      this.bobA += ((onGround ? Math.min(1.3, v / walk) : 0) - this.bobA) * Math.min(1, dt * 8);
      this.bobPh = (this.bobPh + v * dt * (Math.PI / 2.5)) % (Math.PI * 2);
    }
    this.place(sy, cy);
  }

  /** the camera at the eyes, with the walk's bob */
  private place(_sy: number, _cy: number) {
    const rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
    const eye = this.god ? EYE : EYE_CROUCH + (EYE - EYE_CROUCH) * (this.h - HEIGHT_CROUCH) / (HEIGHT - HEIGHT_CROUCH);
    const I = this.god ? 0 : (settings.viewBob ?? 0.5) * this.bobA;
    const by = -0.08 * I * (0.5 - 0.5 * Math.cos(2 * this.bobPh)), bx = 0.04 * I * Math.sin(this.bobPh);
    this.cam.position.set(this.p[0] + rx * bx, this.p[1] + eye + by, this.p[2] + rz * bx);
    this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }

  // ------------------------------------------------------------------------------------------------ ladders (v2.6.9)
  /** the ladder within reach that the view is turned to (or at arm's length, whichever way it looks) */
  ladderAt(): World['ladders'][number] | null {
    if (this.god || this.ladder || this.mv) return null;
    const p = this.p, vx = -Math.sin(this.yaw), vz = -Math.cos(this.yaw);
    let best: World['ladders'][number] | null = null, bd = REACH;
    for (const l of this.world.ladders) {
      if (p[1] < l.bot - 1.5 || p[1] > l.top + 1.5 || (this.skipFn && this.skipFn(l.by))) continue;
      const cx = l.x + l.nx * 1.15, cz = l.z + l.nz * 1.15, dx = cx - p[0], dz = cz - p[2], d = Math.hypot(dx, dz);   // to the rungs
      if (d < bd && (d < 1.2 || (dx * vx + dz * vz) / d > 0.35) && this.clear([p[0], p[1] + this.h - 0.4, p[2]], [l.x, Math.max(l.bot + 3, Math.min(l.top + 4, p[1] + this.h - 0.4)), l.z])) { bd = d; best = l; }
    }
    return best;
  }
  /** v2.15.19: nothing solid between two points (a ladder is not taken, nor left at its top, through a wall or a shut door); whole boxes only: a cut piece's box is larger than it */
  private clear(a: V3, b: V3): boolean {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (L < 0.05) return true;
    return !this.ray(a, [(b[0] - a[0]) / L, (b[1] - a[1]) / L, (b[2] - a[2]) / L], L, s => s.collide && !s.cuts.length);
  }
  /** take hold of the ladder in reach, or let go of the one in hand; true when either happened */
  useLadder(): boolean {
    if (this.ladder) { this.ladder = null; this.mv = null; this.vy = 0; this.walked = 0; return true; }
    const l = this.ladderAt(); if (!l) return false;
    const y = Math.max(l.bot + 0.3, Math.min(l.top - 1, this.p[1])), from: V3 = [...this.p], to: V3 = [l.x, y, l.z];
    this.ladder = l; this.vy = 0; this.walked = 0;
    this.mv = { from, to, t: 0, T: 0.28, off: false };
    return true;
  }
  /** on the ladder: straight up with W, straight down with S; off at the end it is going to */
  private climb(dt: number, f: number, fast: boolean, drop: boolean) {
    const m = this.mv;
    if (m) {
      m.t = Math.min(m.T, m.t + dt); const u = m.t / m.T, s = u * u * (3 - 2 * u);
      for (const a of [0, 1, 2]) this.p[a] = m.from[a] + (m.to[a] - m.from[a]) * s;
      if (m.off) this.p[1] += 0.35 * Math.sin(Math.PI * u);                  // the hop
      if (u >= 1) { this.mv = null; if (m.off) { this.vy = 0; this.fell = 0; this.duck(); } else this.onStep?.('rung', 'walk', 0.8); }
      return;
    }
    const l = this.ladder!;
    if (drop) { this.ladder = null; this.vy = 0; return; }
    this.crouch += (0 - this.crouch) * Math.min(1, dt * 10); this.h = HEIGHT + (HEIGHT_CROUCH - HEIGHT) * this.crouch;
    const y0 = this.p[1], dy = (f > 0.15 ? f : f < -0.15 ? f : 0) * (fast ? CLIMB_FAST : CLIMB) * dt;
    this.p[0] = l.x; this.p[2] = l.z; this.p[1] = y0 + dy; this.bobA = 0;
    // a hand's width of sway from side to side, a rung of each foot in turn, and its sound every other rung
    this.walked += Math.abs(dy); const every = 2 * l.rung;
    if (this.walked >= every) { this.walked -= every; this.onStep?.('rung', 'walk', fast ? 1.1 : 0.9); }
    if (this.p[1] >= l.top && (dy <= 0 || l.head[0] === l.x && l.head[1] === l.z || !this.clear([l.x, l.top + 3.2, l.z], [l.head[0], l.top + 3.2, l.head[1]]))) { this.p[1] = l.top; return; }   // v2.9.4: nothing to step off on to up there
    const end = this.p[1] >= l.top ? l.head : this.p[1] <= l.bot ? l.foot : null;
    if (end) {
      const y = this.p[1] >= l.top ? l.top : l.bot; this.p[1] = y;
      this.ladder = null; this.mv = { from: [...this.p], to: [end[0], y, end[1]], t: 0, T: 0.3, off: true };
    }
  }
  /** off a ladder under something low: the body is crouched from the start */
  private duck() {
    const p = this.p; let ceil = Infinity; this.near(p[0], p[2], this.ns);
    for (const s of this.ns) for (const [ox, oz] of FOOT) { const sp = this.span(s, p[0] + ox, p[2] + oz); if (sp && sp[0] > p[1] + HEIGHT_CROUCH - 0.5 && sp[0] < ceil) ceil = sp[0]; }
    this.headroom = ceil - p[1]; if (this.headroom < HEIGHT) { this.crouch = 1; this.h = HEIGHT_CROUCH; }
  }
  /** the feet's sound: one every stride on metal, one a landing (d: ground covered, dy: rise) */
  private steps(d: number, dy: number, sp: number) {
    if (!this.grounded) { this.fell = Math.max(this.fell, -this.vy); return; }
    const on = this.surface();
    if (this.fell > 4) { if (on) this.onStep?.(on, 'land', Math.min(1.5, 0.6 + this.fell / 20)); this.walked = 0; }
    this.fell = 0;
    // a step: 2 1/2 ft at a walk, longer at a run; on stairs two risers' climb
    const stairs = Math.abs(dy) > 0.25 * d; this.walked += stairs ? Math.hypot(d, dy) : d;
    const every = stairs ? 1.55 : sp > 8.9 ? 3.6 : sp < 2.3 ? 1.7 : 2.5;
    if (this.walked >= every) { this.walked %= every; if (on) this.onStep?.(on, sp < 2.3 ? 'soft' : sp > 8.9 ? 'run' : 'walk', sp < 2.3 ? 0.8 : 1); }
  }
  private surface(): string | null {
    const s = this.onLine ?? this.under; return this.onLine ? 'stair' : s && groundOf(s);
  }

  private ns: Solid[] = [];
  /** v2.0.40: each solid's bounding planes in its own frame (the box's six, then its cuts): [nx, ny, nz, d], inside n·p <= d */
  private planes = new Map<number, Float64Array>();
  private planesOf(s: Solid): Float64Array {
    let P = this.planes.get(s.id);
    if (!P) {
      P = new Float64Array((6 + s.cuts.length) * 4);
      for (let a = 0; a < 3; a++) { P[a * 8 + a] = 1; P[a * 8 + 3] = s.h[a]; P[a * 8 + 4 + a] = -1; P[a * 8 + 7] = s.h[a]; }
      s.cuts.forEach((c, j) => P!.set(c, (6 + j) * 4));
      this.planes.set(s.id, P);
    }
    return P;
  }
  /** the solid's extent along the vertical line through (x, z): [bottom, top] in world y, or null where the line misses it */
  private span(s: Solid, x: number, z: number): [number, number] | null {
    const P = this.planesOf(s), B = s.basis, y0 = s.c[1];
    const l = toLocal(s, [x, y0, z]), dl = [B[0][1], B[1][1], B[2][1]];   // world up in the solid's frame
    let lo = -Infinity, hi = Infinity;
    for (let i = 0; i < P.length; i += 4) {
      const nd = P[i] * dl[0] + P[i + 1] * dl[1] + P[i + 2] * dl[2], r = P[i + 3] - (P[i] * l[0] + P[i + 1] * l[1] + P[i + 2] * l[2]);
      if (Math.abs(nd) < 1e-9) { if (r < 0) return null; continue; }
      if (nd > 0) hi = Math.min(hi, r / nd); else lo = Math.max(lo, r / nd);
      if (lo > hi) return null;
    }
    return [y0 + lo, y0 + hi];
  }
  /** a sphere's separation from a solid: the largest signed distance to its planes (exact on faces, a little generous at edges and
   *  corners) and that plane's normal in world */
  private sep(s: Solid, p: V3, out: V3): number {
    const P = this.planesOf(s), l = toLocal(s, p);
    let best = -Infinity, bi = 0;
    for (let i = 0; i < P.length; i += 4) { const d = P[i] * l[0] + P[i + 1] * l[1] + P[i + 2] * l[2] - P[i + 3]; if (d > best) { best = d; bi = i; } }
    const n = dirToWorld(s, [P[bi], P[bi + 1], P[bi + 2]]); out[0] = n[0]; out[1] = n[1]; out[2] = n[2];
    return best;
  }

  /**
   * v2.0.40: every solid that collides stops the body and carries it, whatever its orientation or cuts (leaning braces, struts,
   * plates cut to their joints, the slurry wall's mitred top).  The body: spheres of radius R every 0.5 ft from step height to the
   * head, pushed out of each solid horizontally; the feet: vertical lines (the centre and two rings, 0.4 and 0.8 ft out) through
   * the solids give the highest top within step height (ground) and the lowest bottom above the head (ceiling).
   */
  private step(dt: number, vx: number, vz: number, jump: boolean) {
    const p = this.p;
    // v2.6.6: on a ship ladder (world.climbs): slower, along its nosing line, past the ladder's own pieces
    const line = (q: V3) => { const c = this.world.climbs.find(k => q[0] > k.x0 && q[0] < k.x1 && q[2] > k.z0 && q[2] < k.z1 && !(this.skipFn && this.skipFn(k.by)));
      if (!c) return null;
      const t = Math.max(0, Math.min(1, (q[c.axis] - c.a[0]) / (c.b[0] - c.a[0]))), y = c.a[1] + (c.b[1] - c.a[1]) * t;
      return q[1] > y - STEP && q[1] < c.b[1] + 1 ? { c, y } : null; };
    const at0 = line(p), slow = at0 ? at0.c.pace ?? 0.4 : 1;
    p[0] += vx * dt * slow; p[2] += vz * dt * slow;
    const R = this.r, on = line(p), past = (s: Solid) => !!on && (on.c.tags.some(t => s.tag.startsWith(t)) || !!on.c.low?.some(t => s.tag.startsWith(t)) && solidAABB(s).max[1] <= on.c.b[1] + 0.01);
    this.near(p[0], p[2], this.ns);
    const n: V3 = [0, 0, 0];
    for (let it = 0; it < 3; it++) for (const s of this.ns) {
      const bb = solidAABB(s);
      if (past(s)) continue;
      if (on && bb.min[1] > p[1] + HEIGHT_CROUCH + R_CROUCH) continue;       // (v2.6.8: on a ladder the body ducks under what hangs over its head, 4007 over the north one)
      if (bb.max[1] <= p[1] + STEP || bb.min[1] >= p[1] + this.h + R) continue;
      if (bb.max[0] < p[0] - R || bb.min[0] > p[0] + R || bb.max[2] < p[2] - R || bb.min[2] > p[2] + R) continue;
      let worst = 0, wx = 0, wz = 0;
      for (let hy = p[1] + STEP + 0.05, top = Math.max(p[1] + STEP + 0.05, p[1] + this.h - R); hy <= top + 1e-6; hy = hy + 0.5 > top && hy < top ? top : hy + 0.5) {
        const d = this.sep(s, [p[0], hy, p[2]], n);
        if (d >= R) continue;
        const nh = Math.hypot(n[0], n[2]);
        if (nh < 0.3) continue;                                     // a floor or a ceiling: the feet and the head deal with it
        const push = Math.min(1.5, (R - d) / nh);
        if (push > worst) { worst = push; wx = n[0] / nh; wz = n[2] / nh; }
      }
      if (worst > 0) { p[0] += wx * worst; p[2] += wz * worst; }
    }
    // vertical
    this.vy -= G * dt; if (jump && this.grounded) this.vy = 12;
    let ny = p[1] + this.vy * dt, ground = on ? on.y : -Infinity, ceil = Infinity, under: Solid | null = null;
    for (const s of this.ns) {
      if (past(s)) continue;
      const bb = solidAABB(s);
      if (bb.max[0] < p[0] - R || bb.min[0] > p[0] + R || bb.max[2] < p[2] - R || bb.min[2] > p[2] + R) continue;
      if (bb.min[1] > p[1] + HEIGHT + 2 && bb.min[1] > ny + HEIGHT + 2) continue;
      for (const [ox, oz] of FOOT) {
        const sp = this.span(s, p[0] + ox, p[2] + oz); if (!sp) continue;
        const [bot, top] = sp;
        if (top <= p[1] + STEP + 1e-4 && top > ground) { ground = top; under = s; }
        if (bot >= p[1] + this.h - 1e-4 && bot < ceil) ceil = bot;
      }
    }
    if (ny <= ground && this.vy <= 0) { ny = ground; this.vy = 0; this.grounded = true; }
    else if (ground > ny - 0.05 && ground <= p[1] && this.vy <= 0) { ny = ground; this.vy = 0; this.grounded = true; }
    else this.grounded = false;
    if (ny + this.h > ceil) { ny = ceil - this.h; this.vy = Math.min(0, this.vy); }
    if (ground > -Infinity && ground > p[1] && ground <= p[1] + STEP) ny = Math.max(ny, ground);   // step up
    p[1] = ny; if (this.grounded) { this.under = under; this.onLine = on && !under ? on.c.by : null; }
    this.headroom = ceil - ny;
  }

  /** first solid along the view within reach */
  pick(reach = 7): { solid: Solid; t: number } | null {
    const o = this.cam.position, d = new THREE.Vector3(); this.cam.getWorldDirection(d);
    return this.ray([o.x, o.y, o.z], [d.x, d.y, d.z], reach);
  }
  /** v2.19.10: does something stand between the eye and this point (a foot short of it, that what sounds is not in its own way) */
  blocked(at: V3): boolean { const o = this.cam.position, v = [at[0] - o.x, at[1] - o.y, at[2] - o.z], d = Math.hypot(v[0], v[1], v[2]); return d > 1.5 && !!this.ray([o.x, o.y, o.z], [v[0] / d, v[1] / d, v[2] / d], d - 1.2, s => s.collide && !s.dynamic, true); }
  /** v2.21.10 (the user: "sound should be fairly muffled through CMU walls and slabs, the more so the thicker"): what the walls, slabs and doors between the eye and this point take of a sound, dB: each by its thickness on the way (a door's
   *  leaf 14, 6" of block 24, a foot of concrete 31, ASSUMED after the mass law), all together no more than 66 */
  walls(at: V3): number {
    const o = this.cam.position, v = [at[0] - o.x, at[1] - o.y, at[2] - o.z], d = Math.hypot(v[0], v[1], v[2]); if (d < 1.5) return 0; const D: V3 = [v[0] / d, v[1] / d, v[2] / d], had = new Set<Solid>(); let end = -1, thick = 0, db = 0;
    const O: V3 = [o.x, o.y, o.z], add = () => { if (thick > 0.05) db += 6 + 9 * Math.log2(1 + thick * 6); };
    for (let k = 0; k < 14 && db < 66; k++) {
      const h = this.ray(O, D, d - 0.5, s => WALLS.has(s.mat) && !had.has(s)); if (!h) break; const s = h.solid; had.add(s); let tf = Infinity;
      for (let a = 0; a < 3; a++) { const B = s.basis[a], ld = D[0] * B[0] + D[1] * B[1] + D[2] * B[2], l = (O[0] - s.c[0]) * B[0] + (O[1] - s.c[1]) * B[1] + (O[2] - s.c[2]) * B[2], q = 1 / (Math.abs(ld) < 1e-9 ? 1e-9 : ld); tf = Math.min(tf, Math.max((-s.h[a] - l) * q, (s.h[a] - l) * q)); }
      if (h.t > end + 0.1) { add(); thick = tf - h.t; } else thick += Math.max(0, tf - Math.max(end, h.t)); end = Math.max(end, tf);      // (pieces of one wall that touch are one)
    }
    add(); return Math.min(66, db);
  }
  /** the first solid a line meets; any: whichever is found first (is there one at all).  v2.19.10: through the grid's cells in the line's own order, the nearest first, and only what the line comes near is looked at */
  ray(O: V3, D: V3, reach: number, only?: (s: Solid) => boolean, any = false): { solid: Solid; t: number } | null {
    let best: { solid: Solid; t: number } | null = null;
    const test = (s: Solid) => {
      const x = s.c[0] - O[0], y = s.c[1] - O[1], z = s.c[2] - O[2], t = x * D[0] + y * D[1] + z * D[2], r2 = s.h[0] * s.h[0] + s.h[1] * s.h[1] + s.h[2] * s.h[2];
      if (x * x + y * y + z * z - t * t > r2 + 1e-4 || !s.occluder && !s.glass || this.skipFn?.(s) || only && !only(s)) return;
      let tn = -Infinity, tf = Infinity;
      for (let a = 0; a < 3; a++) {
        const B = s.basis[a], ld = D[0] * B[0] + D[1] * B[1] + D[2] * B[2], l = -(x * B[0] + y * B[1] + z * B[2]), inv = 1 / (Math.abs(ld) < 1e-9 ? 1e-9 : ld), t1 = (-s.h[a] - l) * inv, t2 = (s.h[a] - l) * inv;
        tn = Math.max(tn, Math.min(t1, t2)); tf = Math.min(tf, Math.max(t1, t2)); if (tn > tf) return;
      }
      if (tn > 0 && tn < reach && (!best || tn < best.t)) best = { solid: s, t: tn };
    };
    if (!this.dyn) this.dyn = this.world.solids.filter(s => s.dynamic && s.collide);
    for (const s of this.dyn) test(s);
    const c = this.cell, S = this.world.solids; let gx = Math.floor(O[0] / c), gz = Math.floor(O[2] / c); const sx = Math.sign(D[0]), sz = Math.sign(D[2]), dx = sx ? c / Math.abs(D[0]) : Infinity, dz = sz ? c / Math.abs(D[2]) : Infinity;
    let nx = sx ? ((gx + (sx > 0 ? 1 : 0)) * c - O[0]) / D[0] : Infinity, nz = sz ? ((gz + (sz > 0 ? 1 : 0)) * c - O[2]) / D[2] : Infinity;
    while (true) {
      for (const id of this.grid.get(gx * 73856093 ^ gz * 19349663) ?? []) { test(S[id]); if (any && best) return best; }
      const t = Math.min(nx, nz); if (t > reach || best && (best as { t: number }).t <= t) return best;
      if (nx < nz) { gx += sx; nx += dx; } else { gz += sz; nz += dz; }
    }
  }
}
