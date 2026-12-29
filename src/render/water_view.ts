// v2.20.15 (the user: "since we don't have fire, i should be able to click a sprinkler and it work. Also underneath hose bibbs, sprinklers, and other water outlets that free flow to the ground, water should [spread] inside
// the enclosed room they're in"): the sprinkler heads set off by hand, and the water on the floor.  As the game's WTCWater.cpp (a change there is made here): from where it falls the water spreads over the floor, half a foot
// at a time, the nearest first, round what stands there; a wall or a shut door holds it, an open door lets it through, over an edge it is gone.  Shut off, it dries.  How fast: ASSUMED (a head 25 gpm, a bibb 5, a film 1/16").
import * as THREE from 'three/webgpu';
import { texture, smoothstep, uv } from 'three/tsl';
import type { V3 } from '../core/math';
import type { Plant } from '../world/plant';
import type { World } from '../world/world';

const N = 256, CELL = 0.5, HEAD = 8, TAP = 1.6, OVER = 0.3, STEP = 0.1, DRY = 60, REACH = 14, DROPS = 420, MOST = 3400, NEAR = 60;
/** no floor is dead level: how readily the water takes a place (WTCWater.cpp `Slow`) */
const slow = (x: number, y: number) => 1 + 0.45 * Math.sin(x * 0.9 + 1.7 * Math.sin(y * 0.63)) * Math.cos(y * 0.8 + 1.3 * Math.sin(x * 0.47)) + 0.25 * Math.sin(x * 2.3 + y * 1.9);
type Ray = (o: V3, d: V3, reach: number) => number | null;

/** the water of one outlet on the floor */
class Pool {
  readonly level = new Float32Array(N * N); private readonly way = new Float32Array(N * N).fill(Infinity); private readonly done = new Uint8Array(N * N); private readonly todo: number[] = [];
  private readonly bytes = new Uint8Array(N * N * 4); readonly map: THREE.DataTexture; readonly mesh: THREE.Mesh; on = true; private owed = 1; private rest = 0; private wet: number[] = []; private live: number[] = []; private dried = false; cells = 0; gone = false;
  constructor(readonly at: V3, private readonly rate: number, private readonly ray: Ray) {
    this.map = new THREE.DataTexture(this.bytes, N, N); this.map.magFilter = this.map.minFilter = THREE.LinearFilter;
    const m = new THREE.MeshBasicNodeMaterial({ name: 'dev:wet', color: 0x1b2227, transparent: true, depthWrite: false }); m.opacityNode = smoothstep(0.25, 0.55, texture(this.map, uv()).r).mul(0.45);
    const g = new THREE.PlaneGeometry(N * CELL, N * CELL); g.rotateX(-Math.PI / 2); this.mesh = new THREE.Mesh(g, m); this.mesh.position.set(at[0], at[1] + 0.012, at[2]); this.mesh.renderOrder = 9;
    const c = N / 2 * N + N / 2; this.way[c] = 0; this.todo.push(c);
  }
  /** a cell's middle, over the floor */
  private mid(c: number): V3 { return [this.at[0] + ((c % N) + 0.5 - N / 2) * CELL, this.at[1] + OVER, this.at[2] + (Math.floor(c / N) + 0.5 - N / 2) * CELL]; }
  private spread() {
    let b = 0; for (let k = 1; k < this.todo.length; k++) if (this.way[this.todo[k]] < this.way[this.todo[b]]) b = k;
    const c = this.todo[b]; this.todo[b] = this.todo[this.todo.length - 1]; this.todo.pop(); if (c === undefined) return false; if (this.done[c]) return true; this.done[c] = 1; this.cells++; this.wet.push(c); this.live.push(c);
    const x = c % N, z = Math.floor(c / N), o = this.mid(c);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const i = x + dx, j = z + dz, n = j * N + i, l = Math.hypot(dx, dz) * CELL; if (i < 1 || j < 1 || i > N - 2 || j > N - 2 || this.done[n]) continue; const q = this.mid(n), far = this.way[c] + l * slow(q[0], q[2]); if (far >= this.way[n]) continue;
      if (this.ray(o, [dx * CELL / l, 0, dz * CELL / l], l) !== null) continue; const f = this.ray(q, [0, -1, 0], OVER + STEP); if (f === null || f < OVER - STEP) continue;
      this.way[n] = far; this.todo.push(n);
    }
    return true;
  }
  step(dt: number): boolean {
    let moved = false;
    if (this.on) { this.rest = 0; this.owed += dt * this.rate / (CELL * CELL); for (let k = 0; this.owed >= 1 && k < 24; k++) { this.owed--; if (!this.spread()) { this.owed = 0; break; } } } else this.rest += dt;
    const up = this.on ? dt / 2.5 : 0, down = !this.on && this.rest > 6 ? dt / DRY : 0; let left = false;
    const set = (c: number, v: number) => { this.level[c] = v; this.bytes[c * 4] = Math.round(v * 255); moved = true; };
    if (up) { if (this.dried) { this.live = [...this.wet]; this.dried = false; } this.live = this.live.filter(c => { set(c, Math.min(1, this.level[c] + up)); return this.level[c] < 1; }); }
    else if (down) { this.dried = true; for (const c of this.wet) if (this.level[c] > 0) { set(c, Math.max(0, this.level[c] - down)); if (this.level[c] > 0) left = true; } }
    if (moved) this.map.needsUpdate = true; if (down && !left) this.gone = true; return moved;
  }
}

export class WaterView {
  readonly open = new Set<number>(); private readonly pools = new Map<string, Pool>(); private readonly drops: THREE.InstancedMesh; private readonly seeds: [number, number, number, number][]; private t = 0; moving = false;
  constructor(private readonly w: World, private readonly plant: Plant, private readonly group: THREE.Object3D, private readonly ray: Ray, private readonly hidden: (tag: string) => boolean) {
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; this.seeds = Array.from({ length: DROPS }, () => [r() * 2 * Math.PI, Math.sqrt(r()), r(), r()]);
    this.drops = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicNodeMaterial({ name: 'dev:drops', color: 0xdfe8ee, transparent: true, opacity: 0.5, depthWrite: false }), MOST); this.drops.frustumCulled = false; this.drops.count = 0; this.drops.visible = false; this.drops.renderOrder = 11; group.add(this.drops);
  }
  /** each drop of a head: its way out (ft/s; no farther than the wall there), down, how long it falls */
  private readonly ways = new Map<number, [number, number, number, number][]>();
  private way(k: number) {
    let W = this.ways.get(k); if (W) return W; const h = this.w.heads[k], side = Math.abs(h.dir[1]) < 0.5, H = h.at[1] - h.land[1];
    W = this.seeds.map(([a, r, v]) => {
      const out = 2 + 10 * r, vx = Math.cos(a) * out * (side ? 0.55 : 1) + (side ? h.dir[0] * 9 : 0), vz = Math.sin(a) * out * (side ? 0.55 : 1) + (side ? h.dir[2] * 9 : 0), vy = 1 + 3 * v, L = (-vy + Math.sqrt(vy * vy + 64.4 * H)) / 32.2;
      const s = Math.hypot(vx, vz) || 1, clear = this.ray([h.at[0], h.at[1] - 1.5, h.at[2]], [vx / s, 0, vz / s], s * L + 0.2), f = clear === null ? 1 : Math.min(1, Math.max(0, clear - 0.15) / (s * L)); return [vx * f, vy, vz * f, L] as [number, number, number, number]; });
    this.ways.set(k, W); return W;
  }
  private wet(k: number) { return this.w.heads[k].needs.every(v => this.plant.isOpen(v)); }
  running(): V3[] { return [...this.open].filter(k => this.wet(k)).map(k => this.w.heads[k].at); }
  runs(k: number) { return this.open.has(k) && this.wet(k); }
  /** the head under the middle of the view, from the floor too */
  look(eye: THREE.Vector3, dir: THREE.Vector3, clear: number): number {
    let best = -1, off = 0.3; this.w.heads.forEach((h, k) => {
      const x = h.at[0] - eye.x, y = h.at[1] - eye.y, z = h.at[2] - eye.z, t = x * dir.x + y * dir.y + z * dir.z; if (t < 0.3 || t > REACH || t > clear + 0.5) return;
      const d = Math.hypot(x - dir.x * t, y - dir.y * t, z - dir.z * t); if (d < off && !this.hidden(h.tag)) { off = d; best = k; } });
    return best;
  }
  use(k: number) { this.ways.delete(k); if (!this.open.delete(k)) this.open.add(k); }
  hint(k: number, key: string) { const on = this.open.has(k); return `${key}   ${on ? 'shut it off, a new head in its place' : 'set off'}: ${this.w.heads[k].label}${on ? this.wet(k) ? '\nwater runs' : '\nno water comes: a valve before it is shut' : ''}`; }
  areaOf(name: string) { return (this.pools.get(name)?.cells ?? 0) * CELL * CELL; }
  step(dt: number, cam: THREE.Camera) {
    this.moving = false; this.t += dt; const on = new Set<string>();
    for (const k of this.open) if (this.wet(k)) { const n = `head ${k}`; on.add(n); if (!this.pools.has(n)) this.pour(n, this.w.heads[k].land, HEAD); }
    for (const v of this.w.vents) if (/^HB-/.test(v.unit) && this.plant.taps.has(v.unit) && this.plant.runsWater(v.unit)) { on.add(v.unit); if (!this.pools.has(v.unit)) { const p: V3 = [v.at[0] + v.out[0] * 0.6, v.at[1], v.at[2] + v.out[2] * 0.6], f = this.ray(p, [0, -1, 0], 8); if (f !== null) this.pour(v.unit, [p[0], p[1] - f, p[2]], TAP); } }
    for (const [n, p] of this.pools) { p.on = on.has(n); if (p.step(dt)) this.moving = true; if (p.gone) { this.group.remove(p.mesh); p.mesh.geometry.dispose(); (p.mesh.material as THREE.Material).dispose(); p.map.dispose(); this.pools.delete(n); this.moving = true; } }
    // the drops: out from the deflector and down
    let n = 0; const M = new THREE.Matrix4(), S = new THREE.Vector3(0.026, 0.13, 1), q = new THREE.Vector3(), e = cam.position;
    for (const k of this.open) if (this.wet(k)) { const h = this.w.heads[k]; if (Math.hypot(h.at[0] - e.x, h.at[1] - e.y, h.at[2] - e.z) > NEAR) continue; const W = this.way(k);
      for (let j = 0; j < DROPS; j++) { if (n >= MOST) break; const [vx, vy, vz, L] = W[j], t = ((this.t / L + this.seeds[j][3]) % 1) * L;
        q.set(h.at[0] + vx * t, h.at[1] - vy * t - 16.1 * t * t, h.at[2] + vz * t); this.drops.setMatrixAt(n++, M.compose(q, cam.quaternion, S)); } }
    const was = this.drops.count; this.drops.count = n; this.drops.visible = n > 0; if (n) { this.drops.instanceMatrix.needsUpdate = true; this.moving = true; } else if (was) this.moving = true;
  }
  private pour(n: string, at: V3, rate: number) { const p = new Pool(at, rate, this.ray); this.pools.set(n, p); this.group.add(p.mesh); }
}
