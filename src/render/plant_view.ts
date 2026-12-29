// v2.19.10: the plant seen in the browser (src/world/plant.ts says how it stands): valves' wheels, handles and buttons go with the hand, the machines' wheels turn, the gauges' pointers point, the lamps of a
// circuit go dark, dust drifts at the grilles and water runs out of a hose bibb.  As the game's WTCDoor::Place and WTCPlant::Tick, in the building's own right-handed axes.
import * as THREE from 'three/webgpu';
import type { V3 } from '../core/math';
import type { Door } from '../gen/door';
import type { Plant } from '../world/plant';
import type { Solid, World } from '../world/world';
import type { Built } from './dev_view';

const WHEEL = 0.7, HANDLE = 6;            // of its way a second: a valve's wheel; a lever, a breaker's handle
const SEEN = 60, MOTES = 45, PER_SQFT = 2.5, MOST = 2400;   // ft: a wheel farther off is not turned, dust farther off not drawn; specks to a square foot (ASSUMED)
const POLE = 14, HAND = 7;                // ft: a detector is tried with the magnet on its pole
const v3 = (p: V3) => new THREE.Vector3(...p);

interface Speck { p: THREE.Vector3; way: THREE.Vector3; at: number; life: number }

export class PlantView {
  private readonly base = new Map<THREE.Mesh, THREE.Matrix4>();
  private readonly pieces: { d: Door; parts: { s: Solid; o: V3 }[] }[];
  private readonly angle: number[]; private readonly dark: THREE.Material; private lit = -1;
  private readonly specks: Speck[][]; private readonly air: THREE.InstancedMesh; private airOn = 0;
  /** something was moved, or drifts: the still view is drawn again */
  moving = false;

  constructor(private readonly w: World, private readonly built: Built, private readonly plant: Plant, private readonly hidden: (tag: string) => boolean) {
    this.pieces = plant.items.map(d => ({ d, parts: d.movers.flatMap(m => m.cord ? [] : m.parts) }));
    this.angle = w.rotors.map((_, k) => (k * 137.5) % 360);
    this.dark = new THREE.MeshBasicNodeMaterial({ name: 'dev:lamp off', color: 0x55564f });
    for (const d of plant.items) this.place(d);
    const rnd = (() => { let s = 50; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), span = (a: number, b: number) => a + (b - a) * rnd();
    this.specks = w.vents.map(v => {
      const wet = plant.taps.has(v.unit), side = v3(v.side), out = v3(v.out), up = new THREE.Vector3().crossVectors(out, side).normalize(), n = wet ? 40 : Math.min(120, Math.max(24, Math.round(4 * v.half[0] * v.half[1] * PER_SQFT)));
      return Array.from({ length: n }, () => ({
        p: v3(v.at).addScaledVector(side, span(-0.96, 0.96) * v.half[0]).addScaledVector(up, span(-0.96, 0.96) * v.half[1]).addScaledVector(out, 0.05),
        way: out.clone().addScaledVector(side, span(-0.18, 0.18)).addScaledVector(up, span(-0.18, 0.18)).normalize().multiplyScalar(v.v * span(0.6, 1.05)), at: rnd(), life: wet ? 0.55 : 1.6 }));
    });
    this.air = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicNodeMaterial({ name: 'dev:air', color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false }), MOST);
    this.air.frustumCulled = false; this.air.count = 0; this.air.visible = false; this.air.renderOrder = 11; built.group.add(this.air);
  }

  /** a mesh turned by q about the point p, and moved, from where it is built */
  private put(m: THREE.Mesh | undefined, p: V3, q: THREE.Quaternion, by?: THREE.Vector3) {
    if (!m) return; let B = this.base.get(m); if (!B) { m.updateMatrix(); this.base.set(m, (B = m.matrix.clone())); m.matrixAutoUpdate = false; }
    const T = new THREE.Matrix4().makeTranslation(p[0] + (by?.x ?? 0), p[1] + (by?.y ?? 0), p[2] + (by?.z ?? 0)).multiply(new THREE.Matrix4().makeRotationFromQuaternion(q)).multiply(new THREE.Matrix4().makeTranslation(-p[0], -p[1], -p[2]));
    m.matrix.multiplyMatrices(T, B); m.matrixWorldNeedsUpdate = true; this.moving = true;
  }
  /** v2.19.13: the fire alarm's displays: their text on a clear sheet just before each, drawn anew when it says something else */
  private readonly texts: { of: World['screens'][number]; mesh: THREE.Mesh; ctx: CanvasRenderingContext2D; map: THREE.CanvasTexture; said: string }[] = [];
  private screens(eye: THREE.Vector3) {
    if (!this.texts.length) for (const s of this.w.screens) {
      const c = document.createElement('canvas'), H = s.line ? s.line * 2 : s.h * 1.5; c.width = 1024; c.height = Math.round(1024 * H / s.w); const map = new THREE.CanvasTexture(c), mesh = new THREE.Mesh(new THREE.PlaneGeometry(s.w, H), new THREE.MeshBasicNodeMaterial({ name: 'dev:screen', map, transparent: true, depthWrite: false }));
      mesh.matrixAutoUpdate = false; mesh.matrix.makeBasis(v3(s.right), new THREE.Vector3().crossVectors(v3(s.out), v3(s.right)), v3(s.out)).setPosition(v3(s.at)); mesh.matrixWorldNeedsUpdate = true; mesh.renderOrder = 10; this.built.group.add(mesh); this.texts.push({ of: s, mesh, ctx: c.getContext('2d')!, map, said: '-' });
    }
    for (const t of this.texts) {
      const near = eye.distanceTo(v3(t.of.at)) < 40 && !this.hidden(t.of.tag); if (t.mesh.visible !== near) { t.mesh.visible = near; this.moving = true; } if (!near) continue;
      const L = this.plant.screen(t.of.own), said = L.join('|'); if (said === t.said) continue; t.said = said; const g = t.ctx, { width: W, height: Hp } = g.canvas, px = t.of.h / t.of.w * W; g.clearRect(0, 0, W, Hp); g.fillStyle = '#16180f'; g.textBaseline = 'middle'; g.textAlign = t.of.own ? 'center' : 'left'; g.font = `800 ${px * 1.3}px "Consolas", "Courier New", monospace`;
      L.forEach((q, k) => g.fillText(q, t.of.own ? W / 2 : 8, Hp * (k + 0.5) / L.length, W - 16)); t.map.needsUpdate = true; this.moving = true;
    }
  }
  private meshOf(parts: { s: Solid }[]) { const s = parts[0]?.s; return s && this.built.dynamic.get(s.lead ?? s.id); }
  /** the handle, the wheel, the button where it stands now */
  private place(d: Door) {
    const f = d.valve; if (!f) return; const a = v3(f.axis).normalize(), off = d.open - (f.rest ?? 0), q = new THREE.Quaternion().setFromAxisAngle(a, off * f.turns * 2 * Math.PI), into = a.clone().multiplyScalar(-(f.push ?? 0) * Math.abs(off));
    for (const m of d.movers) if (!m.cord) this.put(this.meshOf(m.parts), m.at(0).p, q, into);
    const hand = d.movers[0]?.at(0).p; if (!hand) return;
    for (const m of d.movers) if (m.cord) {   // (a coiled cord: its other end goes with the handset: drawn out and turned)
      const mesh = this.meshOf(m.parts), A = v3(m.at(0).p), b0 = v3(m.cord.b), b = b0.clone().sub(v3(hand)).applyQuaternion(q).add(v3(hand)).add(into); if (!mesh) continue;
      let B = this.base.get(mesh); if (!B) { mesh.updateMatrix(); this.base.set(mesh, (B = mesh.matrix.clone())); mesh.matrixAutoUpdate = false; }
      const c0 = b0.sub(A), c = b.sub(A), u = c0.clone().normalize(), k = c.length() / c0.length() - 1, S = new THREE.Matrix4().set(1 + k * u.x * u.x, k * u.x * u.y, k * u.x * u.z, 0, k * u.x * u.y, 1 + k * u.y * u.y, k * u.y * u.z, 0, k * u.x * u.z, k * u.y * u.z, 1 + k * u.z * u.z, 0, 0, 0, 0, 1);
      mesh.matrix.makeTranslation(A.x, A.y, A.z).multiply(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(u, c.clone().normalize()))).multiply(S).multiply(new THREE.Matrix4().makeTranslation(-A.x, -A.y, -A.z)).multiply(B); mesh.matrixWorldNeedsUpdate = true;
    }
  }

  /** the plant's thing under the middle of the view: `clear`: how far the eye sees (the first solid in the way) */
  look(eye: THREE.Vector3, dir: THREE.Vector3, clear: number): Door | null {
    let best: Door | null = null, near = Infinity;
    for (const { d, parts } of this.pieces) {
      const reach = d.plant!.kind === 'detector' ? POLE : HAND; if (!parts.length || Math.abs(d.hinge[0] - eye.x) > reach + 2 || Math.abs(d.hinge[2] - eye.z) > reach + 2 || this.hidden(d.leaf.tag)) continue;
      for (const { s } of parts) {
        const o = [eye.x - s.c[0], eye.y - s.c[1], eye.z - s.c[2]], B = s.basis; let lo = -Infinity, hi = Infinity;
        for (let a = 0; a < 3; a++) {   // (half an inch round it: a small handle can be met)
          const p = o[0] * B[a][0] + o[1] * B[a][1] + o[2] * B[a][2], v = dir.x * B[a][0] + dir.y * B[a][1] + dir.z * B[a][2], h = s.h[a] + 1 / 24, i = 1 / (Math.abs(v) < 1e-9 ? 1e-9 : v), t0 = (-h - p) * i, t1 = (h - p) * i;
          lo = Math.max(lo, Math.min(t0, t1)); hi = Math.min(hi, Math.max(t0, t1));
        }
        if (lo <= hi && hi > 0 && lo < reach && lo < clear + 0.15 && lo < near) { near = lo; best = d; }
      }
    }
    return best;
  }

  step(dt: number, cam: THREE.Camera) {
    this.moving = false; const eye = cam.position, P = this.plant;
    for (const d of P.items) if (d.open !== d.target) { d.open += Math.sign(d.target - d.open) * Math.min(Math.abs(d.target - d.open), dt * (Math.abs(d.valve?.turns ?? 0) < 1 ? HANDLE : WHEEL)); this.place(d); }
    this.w.rotors.forEach((r, k) => {
      const v = P.speedOf(r.unit); if (v <= 0) return; this.angle[k] = (this.angle[k] + r.rpm * 6 * v * dt) % 360;
      if (eye.distanceTo(v3(r.at)) < SEEN && !this.hidden(r.parts[0].tag)) this.put(this.built.dynamic.get(r.parts[0].id), r.at, new THREE.Quaternion().setFromAxisAngle(v3(r.axis).normalize(), this.angle[k] * Math.PI / 180));
    });
    this.w.needles.forEach((n, k) => {   // (made standing at the middle of its scale, 270 degrees over all; seen from before it turns with the clock)
      const x = P.shown[k]; if (Math.abs(x - (this.at[k] ?? -1)) < 2e-4) return; this.at[k] = x; this.put(this.built.dynamic.get(n.parts[0].id), n.at, new THREE.Quaternion().setFromAxisAngle(v3(n.axis).normalize(), -1.5 * Math.PI * (x - 0.5)));
    });
    if (this.lit !== P.stamp) {
      this.lit = P.stamp; this.moving = true;
      for (const [c, L] of this.built.lamps) if (P.knows(c)) { const on = P.isLit(c); for (const m of L) { m.userData.lit ??= m.material; m.material = on ? m.userData.lit : this.dark; } }
    }
    this.screens(eye); this.drift(dt, cam);
  }
  private readonly at: number[] = [];

  private drift(dt: number, cam: THREE.Camera) {
    let n = 0; const M = new THREE.Matrix4(), S = new THREE.Vector3(), p = new THREE.Vector3(), P = this.plant;
    this.w.vents.forEach((v, k) => {
      if (n >= MOST || cam.position.distanceTo(v3(v.at)) > MOTES) return; const wet = P.taps.has(v.unit), blow = v.unit.startsWith('SV-'), on = wet ? +P.runsWater(v.unit) : blow ? +P.blows(v.unit) : P.speedOf(v.unit);
      if (on < 0.02 || this.hidden(wet ? v.unit.endsWith('-JAN') ? 'plumb:b4:faucet' : 'plumb:b6:hb' : blow ? 'mech:pipe:3_vent' : `mech:duct:${v.unit}`)) return;
      for (const q of this.specks[k]) {
        q.at += dt * (wet ? 1 : on) / q.life; q.at -= Math.floor(q.at); if (n >= MOST) break;
        const t = q.at * q.life, away = v.v > 0 ? t * (1 - 0.25 * q.at) : q.life - t;   // (out of a supply they fly on and slow down; into a return they gather)
        p.copy(q.p).addScaledVector(q.way, v.v > 0 ? away : -away); if (wet) p.y -= 16 * t * t;
        const size = (wet ? 0.03 : blow ? 0.5 + 1.2 * q.at : 0.012) * Math.sin(Math.PI * Math.min(1, q.at + 0.05)); this.air.setMatrixAt(n++, M.compose(p, cam.quaternion, S.setScalar(size)));
      }
    });
    this.air.count = n; this.air.visible = n > 0; if (n) { this.air.instanceMatrix.needsUpdate = true; this.moving = true; } else if (this.airOn) this.moving = true; this.airOn = n;
  }
}
