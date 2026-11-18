// The player: first person, walking with collisions against every solid that stops you (RULES: nothing solid is walk-through),
// stepping up onto anything 1'-3" or lower (stairs, curbs), falling under gravity; or god mode: free flight, no collisions.
import * as THREE from 'three/webgpu';
import type { World, Solid } from '../world/world';
import { solidAABB } from '../world/world';
import type { Input } from './input';
import type { V3 } from '../core/math';

const R = 0.9, HEIGHT = 5.9, EYE = 5.4, EYE_CROUCH = 3.4, STEP = 1.25, G = 32.17;

export class Player {
  p: V3 = [0, 0, 0]; vy = 0; yaw = 0; pitch = 0; god = false; grounded = false; crouch = 0;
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
  private near(x: number, z: number, out: Solid[]) {
    out.length = 0; const seen = new Set<number>();
    for (let gx = Math.floor((x - 2) / this.cell); gx <= Math.floor((x + 2) / this.cell); gx++)
      for (let gz = Math.floor((z - 2) / this.cell); gz <= Math.floor((z + 2) / this.cell); gz++) {
        const l = this.grid.get(gx * 73856093 ^ gz * 19349663); if (l) for (const id of l) if (!seen.has(id)) { seen.add(id); out.push(this.world.solids[id]); }
      }
    for (const s of this.world.solids) if (s.dynamic && s.collide) out.push(s);
  }

  update(dt: number, inp: Input) {
    const sens = 0.0022;
    this.yaw -= inp.lookDX * sens; this.pitch = Math.max(-1.55, Math.min(1.55, this.pitch - inp.lookDY * sens));
    const k = inp.keys;
    if (inp.pressed.has('KeyG')) { this.god = !this.god; this.vy = 0; }
    let f = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - inp.moveY;
    let r = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) + inp.moveX;
    const l = Math.hypot(f, r); if (l > 1) { f /= l; r /= l; }
    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
    const fx = -sy, fz = -cy, rx = cy, rz = -sy;   // yaw 0 looks north (-z)
    const sprint = k.has('ShiftLeft') || k.has('ShiftRight');
    const crouching = !this.god && (k.has('ControlLeft') || k.has('ControlRight') || k.has('KeyC'));
    this.crouch += ((crouching ? 1 : 0) - this.crouch) * Math.min(1, dt * 10);
    if (this.god) {
      const sp = sprint ? 90 : 22, up = (k.has('Space') ? 1 : 0) - (k.has('ControlLeft') || k.has('KeyC') ? 1 : 0);
      this.p[0] += (fx * f + rx * r) * sp * dt; this.p[2] += (fz * f + rz * r) * sp * dt; this.p[1] += up * sp * dt;
    } else {
      const sp = crouching ? 2.2 : sprint ? 11 : 4.6;
      const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
      for (let i = 0; i < n; i++) this.step(h, (fx * f + rx * r) * sp, (fz * f + rz * r) * sp, k.has('Space'));
    }
    const eye = this.god ? EYE : EYE + (EYE_CROUCH - EYE) * this.crouch;
    this.cam.position.set(this.p[0], this.p[1] + eye, this.p[2]);
    this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }

  private ns: Solid[] = [];
  private step(dt: number, vx: number, vz: number, jump: boolean) {
    const p = this.p; p[0] += vx * dt; p[2] += vz * dt;
    this.near(p[0], p[2], this.ns);
    // horizontal: push out of every solid overlapping the body above step height
    for (let it = 0; it < 3; it++) for (const s of this.ns) {
      const top = s.c[1] + s.h[1], bot = s.c[1] - s.h[1];
      if (top <= p[1] + STEP || bot >= p[1] + HEIGHT) continue;
      const c = Math.cos(s.yaw), sn = Math.sin(s.yaw), dx = p[0] - s.c[0], dz = p[2] - s.c[2];
      const lx = c * dx - sn * dz, lz = sn * dx + c * dz;
      const qx = Math.max(-s.h[0], Math.min(s.h[0], lx)), qz = Math.max(-s.h[2], Math.min(s.h[2], lz));
      let ex = lx - qx, ez = lz - qz, d = Math.hypot(ex, ez);
      if (d >= R) continue;
      let push: number;
      if (d < 1e-6) { // centre inside: out along the shallowest side
        const px = s.h[0] - Math.abs(lx), pz = s.h[2] - Math.abs(lz);
        if (px < pz) { ex = Math.sign(lx) || 1; ez = 0; push = px + R; } else { ex = 0; ez = Math.sign(lz) || 1; push = pz + R; }
      } else { ex /= d; ez /= d; push = R - d; }
      p[0] += (c * ex + sn * ez) * push; p[2] += (-sn * ex + c * ez) * push;
    }
    // vertical
    this.vy -= G * dt; if (jump && this.grounded) this.vy = 12;
    let ny = p[1] + this.vy * dt, ground = -Infinity, ceil = Infinity;
    for (const s of this.ns) {
      const c = Math.cos(s.yaw), sn = Math.sin(s.yaw), dx = p[0] - s.c[0], dz = p[2] - s.c[2];
      const lx = c * dx - sn * dz, lz = sn * dx + c * dz;
      const qx = Math.max(-s.h[0], Math.min(s.h[0], lx)), qz = Math.max(-s.h[2], Math.min(s.h[2], lz));
      if (Math.hypot(lx - qx, lz - qz) > R * 0.6) continue;
      const top = s.c[1] + s.h[1], bot = s.c[1] - s.h[1];
      if (top <= p[1] + STEP + 1e-4 && top > ground) ground = top;
      if (bot >= p[1] + HEIGHT - 1e-4 && bot < ceil) ceil = bot;
    }
    if (ny <= ground && this.vy <= 0) { ny = ground; this.vy = 0; this.grounded = true; }
    else if (ground > ny - 0.05 && ground <= p[1] && this.vy <= 0) { ny = ground; this.vy = 0; this.grounded = true; }
    else this.grounded = false;
    if (ny + HEIGHT > ceil) { ny = ceil - HEIGHT; this.vy = Math.min(0, this.vy); }
    if (ground > -Infinity && ground > p[1] && ground <= p[1] + STEP) ny = Math.max(ny, ground);   // step up
    p[1] = ny;
  }

  /** first solid along the view within reach */
  pick(reach = 7): { solid: Solid; t: number } | null {
    const o = this.cam.position, d = new THREE.Vector3(); this.cam.getWorldDirection(d);
    let best: { solid: Solid; t: number } | null = null;
    for (const s of this.world.solids) {
      if (!s.occluder && !s.glass) continue;
      const b = solidAABB(s); if (b.max[0] < o.x - reach || b.min[0] > o.x + reach || b.max[2] < o.z - reach || b.min[2] > o.z + reach || b.max[1] < o.y - reach || b.min[1] > o.y + reach) continue;
      const c = Math.cos(s.yaw), sn = Math.sin(s.yaw), px = o.x - s.c[0], py = o.y - s.c[1], pz = o.z - s.c[2];
      const l = [c * px - sn * pz, py, sn * px + c * pz], ld = [c * d.x - sn * d.z, d.y, sn * d.x + c * d.z];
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
