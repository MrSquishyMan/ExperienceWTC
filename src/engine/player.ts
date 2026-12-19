// The player: first person, walking with collisions against every solid that stops you (RULES: nothing solid is walk-through),
// stepping up onto anything 1'-3" or lower (stairs, curbs), falling under gravity; or god mode: free flight, no collisions.
import * as THREE from 'three/webgpu';
import { settings } from '../ui/settings';
import type { World, Solid } from '../world/world';
import { solidAABB, toLocal, dirToWorld } from '../world/world';
import type { Input } from './input';
import type { V3 } from '../core/math';

const R = 0.9, HEIGHT = 5.9, EYE = 5.4, EYE_CROUCH = 3.4, STEP = 1.25, G = 32.17;
/** v2.1.9: crouched, the body is 3'-10" tall (through a 2'-0" x 4'-0" opening crouched only) */
const HEIGHT_CROUCH = 3.85;
/** v2.1.15: the body narrows crouched (shoulders drawn in): 1'-6" across, so a 2'-0" opening is passed with room */
const R_CROUCH = 0.75;
/** the feet: the centre and two rings of 8 (0.4 and 0.8 ft out) */
const FOOT: [number, number][] = [[0, 0], ...[0.4, 0.8].flatMap(r => Array.from({ length: 8 }, (_, i) => [r * Math.cos(i * Math.PI / 4), r * Math.sin(i * Math.PI / 4)] as [number, number]))];

export class Player {
  p: V3 = [0, 0, 0]; vy = 0; yaw = 0; pitch = 0; god = false; grounded = false; crouch = 0;
  /** the body's height now (it follows the crouch); the free height over the feet at the last step */
  private h = HEIGHT; private r = R; private headroom = Infinity; private bobA = 0; private bobPh = 0;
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
    for (const s of this.dyn) out.push(s);
  }

  update(dt: number, inp: Input) {
    const sens = 0.0022 * settings.sensitivity, inv = settings.invertY ? -1 : 1;
    this.yaw -= inp.lookDX * sens; this.pitch = Math.max(-1.55, Math.min(1.55, this.pitch - inv * inp.lookDY * sens));
    const k = inp.keys;
    if (inp.pressed.has('KeyG')) { this.god = !this.god; this.vy = 0; }
    let f = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - inp.moveY;
    let r = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) + inp.moveX;
    const l = Math.hypot(f, r); if (l > 1) { f /= l; r /= l; }
    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
    const fx = -sy, fz = -cy, rx = cy, rz = -sy;   // yaw 0 looks north (-z)
    const sprint = k.has('ShiftLeft') || k.has('ShiftRight');
    // under something lower than standing height the body stays crouched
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
      const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n, x0 = this.p[0], z0 = this.p[2];
      for (let i = 0; i < n; i++) this.step(h, (fx * f + rx * r) * sp, (fz * f + rz * r) * sp, k.has('Space'));
      // v2.1.16 (the user: very slight view bobbing, its intensity a setting): the head rises once a step (a step ~2 1/2 ft, half a
      // stride) and sways once a stride, with the speed over the ground actually covered; at 100% 0.08 ft up and down, 0.04 ft aside
      const v = dt > 0 ? Math.hypot(this.p[0] - x0, this.p[2] - z0) / dt : 0, onGround = Math.abs(this.vy) < 0.5;
      this.bobA += ((onGround ? Math.min(1.3, v / walk) : 0) - this.bobA) * Math.min(1, dt * 8);
      this.bobPh = (this.bobPh + v * dt * (Math.PI / 2.5)) % (Math.PI * 2);
    }
    const eye = this.god ? EYE : EYE_CROUCH + (EYE - EYE_CROUCH) * (this.h - HEIGHT_CROUCH) / (HEIGHT - HEIGHT_CROUCH);
    const I = this.god ? 0 : (settings.viewBob ?? 0.5) * this.bobA;
    const by = -0.08 * I * (0.5 - 0.5 * Math.cos(2 * this.bobPh)), bx = 0.04 * I * Math.sin(this.bobPh);
    this.cam.position.set(this.p[0] + rx * bx, this.p[1] + eye + by, this.p[2] + rz * bx);
    this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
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
    const R = this.r, on = line(p), past = (s: Solid) => !!on && on.c.tags.some(t => s.tag.startsWith(t));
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
    let ny = p[1] + this.vy * dt, ground = on ? on.y : -Infinity, ceil = Infinity;
    for (const s of this.ns) {
      if (past(s)) continue;
      const bb = solidAABB(s);
      if (bb.max[0] < p[0] - R || bb.min[0] > p[0] + R || bb.max[2] < p[2] - R || bb.min[2] > p[2] + R) continue;
      if (bb.min[1] > p[1] + HEIGHT + 2 && bb.min[1] > ny + HEIGHT + 2) continue;
      for (const [ox, oz] of FOOT) {
        const sp = this.span(s, p[0] + ox, p[2] + oz); if (!sp) continue;
        const [bot, top] = sp;
        if (top <= p[1] + STEP + 1e-4 && top > ground) ground = top;
        if (bot >= p[1] + this.h - 1e-4 && bot < ceil) ceil = bot;
      }
    }
    if (ny <= ground && this.vy <= 0) { ny = ground; this.vy = 0; this.grounded = true; }
    else if (ground > ny - 0.05 && ground <= p[1] && this.vy <= 0) { ny = ground; this.vy = 0; this.grounded = true; }
    else this.grounded = false;
    if (ny + this.h > ceil) { ny = ceil - this.h; this.vy = Math.min(0, this.vy); }
    if (ground > -Infinity && ground > p[1] && ground <= p[1] + STEP) ny = Math.max(ny, ground);   // step up
    p[1] = ny;
    this.headroom = ceil - ny;
  }

  /** first solid along the view within reach */
  pick(reach = 7): { solid: Solid; t: number } | null {
    const o = this.cam.position, d = new THREE.Vector3(); this.cam.getWorldDirection(d);
    let best: { solid: Solid; t: number } | null = null;
    for (const s of this.world.solids) {
      if (!s.occluder && !s.glass) continue;
      const b = solidAABB(s); if (b.max[0] < o.x - reach || b.min[0] > o.x + reach || b.max[2] < o.z - reach || b.min[2] > o.z + reach || b.max[1] < o.y - reach || b.min[1] > o.y + reach) continue;
      const l = toLocal(s, [o.x, o.y, o.z]), B = s.basis;
      const ld = [d.x * B[0][0] + d.y * B[0][1] + d.z * B[0][2], d.x * B[1][0] + d.y * B[1][1] + d.z * B[1][2], d.x * B[2][0] + d.y * B[2][1] + d.z * B[2][2]];
      let tn = -Infinity, tf = Infinity;
      for (let a = 0; a < 3; a++) {
        const inv = 1 / (Math.abs(ld[a]) < 1e-9 ? 1e-9 : ld[a]), t1 = (-s.h[a] - l[a]) * inv, t2 = (s.h[a] - l[a]) * inv;
        tn = Math.max(tn, Math.min(t1, t2)); tf = Math.min(tf, Math.max(t1, t2));
      }
      if (tn <= tf && tn > 0 && tn < reach && (!best || tn < best.t)) best = { solid: s, t: tn };
    }
    return best;
  }
}
