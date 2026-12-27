// v2.19.10: the trenches' cover plates, lifted aside in the browser as in the game (WTCCover.cpp, whose figures these are): carried over to the nearest clear floor beside the trench, and back.
import * as THREE from 'three/webgpu';
import type { V3 } from '../core/math';
import { solidAABB, type Solid, type World } from '../world/world';
import type { Built } from './dev_view';

const LIFT = 1.1, SECONDS = 1.5, TILT = 7 * Math.PI / 180, MARGIN = 0.4, REST = 0.0033, LEVEL = 0.033, REACH_Z = 0.5;
const OUT = [0, 0.5, 1, 2, 3, 4, 5, 6, 8, 10], SLIDE = [0, 0.5, -0.5, 1, -1, 2, -2, 3, -3, 4, -4, 6, -6, 8, -8];
export type CoverUse = 'ready' | 'stood on' | 'in the way' | 'no room' | 'moving';
interface Cover { s: Solid; home: V3; from: V3; to: V3; t: number; aside: boolean; spot?: { at: V3 | null; key: string } }
interface Box { min: V3; max: V3; plate: boolean }
export const isCover = (s: Solid) => s.tag === 'arch:fdn:cover:plate';

export class CoverView {
  private readonly covers = new Map<number, Cover>(); private version = 0; moving = false;
  constructor(private readonly w: World, private readonly built: Built) { for (const s of w.solids) if (isCover(s)) { s.dynamic = true; /* (the body looks for it where it is now) */ this.covers.set(s.id, { s, home: [...s.c] as V3, from: s.c, to: s.c, t: 1, aside: false }); } }
  of(s: Solid): Cover | undefined { return this.covers.get(s.id); }
  list() { return [...this.covers.values()].map(c => ({ home: c.home, at: [...c.s.c], half: c.s.h, aside: c.aside, moving: c.t < 1 })); }

  ask(c: Cover, feet: V3): CoverUse {
    if (c.t < 1) return 'moving'; const h = c.s.h, over = (m: V3) => Math.hypot(Math.max(Math.abs(feet[0] - m[0]) - h[0], 0), Math.max(Math.abs(feet[2] - m[2]) - h[2], 0)) <= 0.45;
    if (over(c.s.c) && Math.abs(feet[1] - (c.s.c[1] + h[1])) < 0.5) return 'stood on'; if (c.aside && over(c.home) && feet[1] < c.home[1] + 1.5) return 'in the way';
    return c.aside || this.spot(c, feet) ? 'ready' : 'no room';
  }
  hint(c: Cover, feet: V3, key: string): string { return { ready: `${key}   ${c.aside ? 'put the cover back' : 'lift the cover aside'}`, 'stood on': 'step off the cover to lift it', 'in the way': 'step out of the trench to put the cover back', 'no room': 'no clear floor beside it for the cover', moving: '' }[this.ask(c, feet)]; }
  use(c: Cover, feet: V3) { if (this.ask(c, feet) !== 'ready') return; const to = c.aside ? c.home : this.spot(c, feet)!; c.from = [...c.s.c] as V3; c.to = to; c.aside = !c.aside; c.t = 0; c.s.collide = false; this.version++; }

  step(dt: number) {
    this.moving = false;
    for (const c of this.covers.values()) {
      if (c.t >= 1) continue; this.moving = true; c.t = Math.min(1, c.t + dt / SECONDS); const ease = (a: number, b: number) => { const u = Math.min(1, Math.max(0, (c.t - a) / (b - a))); return u * u * (3 - 2 * u); };
      const up = ease(0, 0.35) * (1 - ease(0.68, 1)), al = ease(0.18, 0.82), p = c.from.map((v, k) => v + (c.to[k] - v) * al) as V3; p[1] += LIFT * up;
      c.s.c = c.t >= 1 ? [...c.to] as V3 : p; const m = this.built.dynamic.get(c.s.id), d = new THREE.Vector3(c.to[2] - c.from[2], 0, c.from[0] - c.to[0]).normalize();
      if (m) { m.position.set(...c.s.c); m.quaternion.setFromAxisAngle(d, -TILT * up); } if (c.t >= 1) c.s.collide = true;
    }
  }

  /** the nearest place it can be set down (kept while nothing has moved and the body stays about where it is) */
  private spot(c: Cover, feet: V3): V3 | null {
    const key = `${this.version}|${feet.map(v => Math.round(v)).join()}`; if (c.spot?.key === key) return c.spot.at;
    const [hx, hy, hz] = c.s.h, H = c.home, top = H[1] + hy, near: Box[] = [], R = 14 + Math.max(hx, hz);
    for (const s of this.w.solids) { if (!s.collide || s === c.s || Math.abs(s.c[1] - top) > 200) continue; const b = solidAABB(s); if (b.max[0] < H[0] - R || b.min[0] > H[0] + R || b.max[2] < H[2] - R || b.min[2] > H[2] + R || b.max[1] < top - REACH_Z || b.min[1] > top + LIFT + 0.2) continue; near.push({ min: b.min as V3, max: b.max as V3, plate: isCover(s) }); }
    const side = [feet[0] - H[0], feet[2] - H[2]], L = Math.hypot(side[0], side[1]) || 1, tries: { x: number; z: number; cost: number }[] = [];
    for (const ax of [0, 1]) for (const s of [1, -1]) for (const o of OUT) for (const k of SLIDE) { const out = s * (2 * (ax ? hz : hx) + MARGIN + o), x = ax ? k : out, z = ax ? out : k, D = Math.hypot(x, z); tries.push({ x: H[0] + x, z: H[2] + z, cost: D + Math.abs(k) * 0.5 + 4 * Math.max(0, (x * side[0] + z * side[1]) / D / L) }); }
    const clear = (x: number, z: number, y0: number, y1: number, g: number) => !near.some(b => b.min[0] < x + hx + g && b.max[0] > x - hx - g && b.min[2] < z + hz + g && b.max[2] > z - hz - g && b.min[1] < y1 && b.max[1] > y0);
    let at: V3 | null = null;
    for (const q of tries.sort((a, b) => a.cost - b.cost)) {
      let lo = Infinity, hi = -Infinity, ok = true;   // (one level floor under it all, near its own, no other plate)
      for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { if (!ok) continue; const x = q.x + i * (hx - 0.03), z = q.z + j * (hz - 0.03); let f: Box | null = null; for (const b of near) if (x > b.min[0] && x < b.max[0] && z > b.min[2] && z < b.max[2] && b.max[1] < top + LIFT && (!f || b.max[1] > f.max[1])) f = b; if (!f || f.plate || Math.abs(f.max[1] - top) > REACH_Z) { ok = false; continue; } lo = Math.min(lo, f.max[1]); hi = Math.max(hi, f.max[1]); }
      if (!ok || hi - lo > LEVEL || !clear(q.x, q.z, hi + 0.01, top + LIFT, 0.033)) continue;
      if (Math.abs(feet[0] - q.x) < hx + 0.9 && Math.abs(feet[2] - q.z) < hz + 0.9 && Math.abs(feet[1] - hi) < 6) continue;
      const n = Math.ceil(Math.hypot(q.x - H[0], q.z - H[2]) / 0.5); for (let k = 0; k <= n && ok; k++) ok = clear(H[0] + (q.x - H[0]) * k / n, H[2] + (q.z - H[2]) * k / n, top + LIFT - 0.13, top + LIFT + 0.13, 0); if (!ok) continue;
      at = [q.x, hi + hy + REST, q.z]; break;
    }
    c.spot = { at, key }; return at;
  }
}
