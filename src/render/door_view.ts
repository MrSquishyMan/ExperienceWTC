// v2.19.10: what the hand does to a door, seen in the browser: a lever turns down, an exit device's bar goes in before the leaf swings and comes out again (WTCDoor::Tick, its times; src/gen/door.ts Mover roll, press).
import * as THREE from 'three/webgpu';
import type { V3 } from '../core/math';
import type { Door } from '../gen/door';
import { placeMesh, type Built } from './dev_view';

const IN = 0.16, OUT = 0.3, TURN = 0.24;   // seconds in, and out
export class DoorView {
  private readonly how = new Map<Door, { pressed: number; pushed: boolean; lever: boolean }>();
  constructor(doors: Door[], private readonly built: Built) { for (const d of doors) if (!d.valve && !d.lift && d.movers.some(m => m.press || m.roll || m.key || m.slide)) this.how.set(d, { pressed: 0, pushed: false, lever: d.movers.some(m => m.roll) }); }
  /** before the leaf's own step: must it wait for the latch, and did something move */
  step(d: Door, dt: number, feet: V3): { wait: boolean; moved: boolean } {
    const h = this.how.get(d); if (!h) return { wait: false, moved: false };
    if (d.open === 0 && d.target > 0.5 && h.pressed === 0) h.pushed = h.lever || this.atBar(d, feet);
    const want = h.pushed && d.target > 0.5 && d.open < (h.lever ? 0.35 : 1) ? 1 : 0, was = h.pressed; if (was !== want) h.pressed = want > was ? Math.min(1, was + dt / IN) : Math.max(0, was - dt / OUT);
    const bolt = d.thrown ?? 0, to = d.keyed ? 1 : 0; if (bolt !== to) d.thrown = to > bolt ? Math.min(1, bolt + dt / TURN) : Math.max(0, bolt - dt / TURN);   // (v2.20.7: the thumbturn)
    return { wait: d.open === 0 && d.target > 0.5 && h.pressed < want, moved: h.pressed !== was || bolt !== to };
  }
  /** after the leaf is placed: its handles with it, turned as far as they are pressed */
  place(d: Door) {
    const h = this.how.get(d); if (!h) return; const ease = (x: number) => x * x * (3 - 2 * x);
    for (const m of d.movers) {
      if (!m.press && !m.roll && !m.key && !m.slide) continue; const t = ease(m.key || m.slide ? d.thrown ?? 0 : h.pressed); const s = m.parts[0]?.s, mesh = s && this.built.dynamic.get(s.lead ?? s.id); if (!mesh) continue; placeMesh(mesh, s); if (!t) continue;
      if (m.slide) { const q = m.slide, { yaw } = m.at(d.open), c = Math.cos(yaw), n = Math.sin(yaw); mesh.position.add(new THREE.Vector3(c * q[0] + n * q[2], q[1], -n * q[0] + c * q[2]).multiplyScalar(t)); continue; }   // (v2.22.11: a stall's bolt)
      const { p, yaw } = m.at(d.open), R = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), q = R.clone().multiply(new THREE.Quaternion().setFromAxisAngle(m.roll || m.key ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1), (m.key ?? m.roll ?? m.press ?? 0) * t)).multiply(R.clone().invert()), P = new THREE.Vector3(...p);
      mesh.position.sub(P).applyQuaternion(q).add(P); mesh.quaternion.premultiply(q);
    }
  }
  list() { return [...this.how].map(([d, h]) => ({ label: d.label, at: d.hinge, reach: d.reach, yaw: d.closedYaw, swing: d.swing, open: d.open, lever: h.lever, bar: d.movers.some(m => m.press), pressed: h.pressed })); }
  /** is it opened from the side its bar is on */
  private atBar(d: Door, feet: V3): boolean {
    const b = d.movers.find(m => m.press); if (!b) return false; const { yaw } = b.at(0), s = b.press! > 0 ? -1 : 1, H = d.hinge; return (feet[0] - H[0]) * s * Math.cos(yaw) + (feet[2] - H[2]) * -s * Math.sin(yaw) > 0;
  }
}
