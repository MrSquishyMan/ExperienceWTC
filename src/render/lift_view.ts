// v2.19.10: the elevator seen in the browser (src/gen/lift.ts says what its controls do): its buttons, switches and keys go with the hand, its lamps burn, the car travels on inspection with whoever stands in it or
// on it, its ropes stretch and its sheaves turn, the exit in its ceiling swings.  As the game's WTCLift (its pieces are divided as tools/unreal/export.ts does it), in the building's own right-handed axes.
import * as THREE from 'three/webgpu';
import type { V3 } from '../core/math';
import { lit, moveOf, type Lift, landingOf } from '../gen/lift';
import { solidAABB, type Solid, type World } from '../world/world';
import type { Built } from './dev_view';

/** what is between the car and something that stays is stretched: how much of the car's way its foot and its head go */
const WAY: Record<string, [number, number]> = { hoistrope: [1, 0], carrope: [0, 1], cablea: [0.5, 0], cableb: [0.5, 1], cableloop: [0.5, 0.5], cabler: [0.5, 1e-4] /* (its upper end made fast in the shaft) */, plunger: [2 / 3, 1], plungerb: [0, 1 / 3], headb: [1 / 3, 1 / 3], plungerc: [1 / 3, 2 / 3], headc: [2 / 3, 2 / 3] /* (v2.22.11: F.E. 5's jack of three stages) */ };
const LIT: Record<string, number> = { s: 0xff4030, f: 0xfff0d0, tubes: 0xffffff }, colour = (n: string) => LIT[n] ?? (/^s\d[a-g]$|^read/.test(n) ? LIT.s : /^(fB?\d+|b6)$/.test(n) ? LIT.f /* (v2.20.5: B6's number as all the others) */ : /^lan/.test(n) ? (n[3] === 'u' ? LIT.f : LIT.s) : 0), QUICK = 9;   // (a control's way in a ninth of a second)
/** the groups an elevator is drawn in: each moves by itself */
export function liftGroups(w: World, l: Lift): Map<string, { at: V3; parts: Solid[] }> {
  const G = new Map<string, { at: V3; parts: Solid[] }>(), done = new Set<Solid>(l.doors.flatMap(d => d.movers.flatMap(m => m.parts.map(p => p.s)))), glow = new Map<Solid, string>(), O = l.controls[0].at;
  for (const [n, L] of Object.entries(l.glow)) for (const s of L) glow.set(s, n);
  const put = (s: Solid, group: string, at: V3) => { if (done.has(s)) return; done.add(s); const k = `${group}|${glow.get(s) ?? ''}${s.glass ? '|g' : ''}`; let g = G.get(k); if (!g) G.set(k, (g = { at, parts: [] })); g.parts.push(s); };
  l.controls.forEach((c, j) => { for (const s of c.parts) put(s, `control:${j}`, c.at); for (const s of c.cord?.parts ?? []) put(s, `cord:${j}`, c.cord!.a); });
  l.spins.forEach((q, j) => { for (const s of q.parts) put(s, `spin:${j}`, q.at); });
  const mine = (s: Solid) => s.tag.startsWith(`${l.tag}:`), CAR = `${l.tag}:car:`;
  for (const s of glow.keys()) put(s, s.tag.startsWith(CAR) ? 'car:lamps' : 'stays', O);
  for (const s of w.solids) {
    if (!mine(s)) continue; const m = s.tag.startsWith(CAR) ? /^\w+/.exec(s.tag.slice(CAR.length))?.[0] : undefined; if (s.tag.startsWith(`${CAR}light:tube`)) glow.set(s, 'tubes');
    const own = /:hitch:rope$/.test(s.tag) ? 'hoistrope' : /:(carrope|cablea|cabler|cableb|cableloop|plungerb?)$/.exec(s.tag)?.[1] ?? (s.tag.startsWith(`${l.tag}:governor:arm`) ? 'governorarm' : m); if (own && s.id >= 0) put(s, `car:${WAY[own] ? own : 'body'}`, O);
  }
  return G;
}

interface Group { kind: string; j: number; glow: string; at: V3; parts: Solid[]; c0: number[]; mesh?: THREE.Mesh; z: [number, number] }
export class LiftView {
  private readonly groups: Group[]; private readonly moved: number[]; private pos = 0; private gone = 0; private seen = ''; private readonly lit = new Map<string, THREE.Material>();
  private readonly doorY: { d: Lift['doors'][number]; o: number[][] }[]; private readonly at0: V3[]; private readonly out0: V3[]; private readonly box: { min: V3; max: V3 };
  moving = false;
  constructor(w: World, built: Built, private readonly l: Lift) {
    this.groups = [...liftGroups(w, l)].map(([k, g]) => {
      const [group, glow] = k.split('|'), [kind, j] = group.split(':'), B = g.parts.map(s => solidAABB(s)); let z0 = 1e9, z1 = -1e9; for (const b of B) { z0 = Math.min(z0, b.min[1]); z1 = Math.max(z1, b.max[1]); }
      return { kind: kind === 'car' ? j : kind, j: +j, glow, at: g.at, parts: g.parts, c0: g.parts.map(s => s.c[1]), mesh: built.dynamic.get(g.parts[0].id), z: [z0, z1] };
    });
    this.moved = l.controls.map(() => 0); this.at0 = l.controls.map(c => [...c.at] as V3); this.out0 = l.controls.map(c => (c.out = [...c.out] as V3, [...c.out] as V3)); this.doorY = l.doors.map(d => ({ d, o: d.movers.map(m => m.car ? m.parts.map(p => p.o[1]) : []) }));
    const body = this.groups.filter(g => g.kind === 'body').flatMap(g => g.parts).map(s => solidAABB(s)); this.box = { min: [0, 1, 2].map(k => Math.min(...body.map(b => b.min[k]))) as V3, max: [0, 1, 2].map(k => Math.max(...body.map(b => b.max[k]))) as V3 };
  }
  private isLit(n: string): boolean { return lit(this.l, n); }
  private set(id: string): boolean | number { const s = this.l.state as unknown as Record<string, boolean | number | string>; if (s.held === id || id === 'b6' && this.l.state.b6) return true; if (id === 'speed') return (this.l.state.speed - 1) / 2; const v = s[id]; return typeof v === 'boolean' ? v : false; }
  /** is somebody with these feet in the car or on it */
  carries(p: V3): boolean { const b = this.box; return p[0] > b.min[0] && p[0] < b.max[0] && p[2] > b.min[2] && p[2] < b.max[2] && p[1] > b.min[1] + this.pos - 0.5 && p[1] < b.max[1] + this.pos + 2; }

  /** one step; how far the car went (the body goes with it) */
  step(dt: number): number {
    const s = this.l.state, by = s.pos - this.pos; this.moving = by !== 0; this.pos = s.pos; this.gone += Math.max(0, by); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), v = (p: V3) => new THREE.Vector3(...p);
    let turned = false; this.l.controls.forEach((c, j) => { const want = Number(this.set(c.id)); if (this.moved[j] !== want) { this.moved[j] += Math.sign(want - this.moved[j]) * Math.min(Math.abs(want - this.moved[j]), dt * (c.swing ? 0.8 : moveOf(c.id) === 'lift' ? 4 : QUICK)); turned = true; } });
    const now = this.groups.map(g => g.glow && this.isLit(g.glow) ? 1 : 0).join('');
    if (now !== this.seen) { this.seen = now; this.moving = true; this.groups.forEach((g, k) => { const m = g.mesh; if (!m || !g.glow) return; m.userData.unlit ??= m.material; let L = this.lit.get(g.glow); if (!L) this.lit.set(g.glow, (L = new THREE.MeshBasicNodeMaterial({ name: `dev:lift ${g.glow}`, color: colour(g.glow) || 0xffa030 }))); m.material = now[k] === '1' ? L : m.userData.unlit; }); }
    if (!by && !turned && this.started) return 0; this.started = true; this.moving = true;
    if (by) {   // what the body meets, and the eye finds, goes with it
      for (const g of this.groups) if (g.kind === 'body' || g.kind === 'control' && this.inCar(g.j)) g.parts.forEach((q, k) => { q.c[1] = g.c0[k] + this.pos; });
      this.doorY.forEach(({ d, o }) => d.movers.forEach((m, n) => { if (m.car) m.parts.forEach((p, k) => { p.o[1] = o[n][k] + this.pos; }); }));
    }
    // (where each control is now: with the car, with the panel it is on)
    this.l.controls.forEach((c, j) => { if (!this.inCar(j)) return; const k = c.rides ? this.l.controls.findIndex(q => q.id === c.rides) : c.id === 'fpanel' ? j : -1, p = v(this.at0[j]), o = v(this.out0[j]); if (k >= 0) { const [T, H] = this.swung(k); p.sub(H).applyQuaternion(T).add(H); o.applyQuaternion(T); } c.at[0] = p.x; c.at[1] = p.y + this.pos; c.at[2] = p.z; c.out[0] = o.x; c.out[1] = o.y; c.out[2] = o.z; });
    for (const g of this.groups) {
      const m = g.mesh; if (!m) continue; const w = WAY[g.kind], up = g.kind === 'body' || g.kind === 'lamps' ? this.pos : 0; m.matrixAutoUpdate = false;
      if (w) { const [z0, z1] = g.z, f = z0 + w[0] * this.pos, top = z1 + w[1] * this.pos, k = ((w[1] === 0 ? Math.max(top, w[0] === 1 ? f + 8 : z0 + this.pos + 20) : top) - f) / (z1 - z0) - 1, base = g.at[1]; m.matrix.makeScale(1, 1 + k, 1).setPosition(g.at[0], base + this.pos * w[0] + k * (base - z0), g.at[2]); }   // (v2.19.13: over what is built of the shaft the ropes go on 8 ft over the car)
      else if (g.kind === 'spin') { const q = this.l.spins[g.j]; m.matrix.compose(v(g.at), Q.setFromAxisAngle(v(q.axis).normalize(), (q.up ? this.gone : this.pos) / q.r), new THREE.Vector3(1, 1, 1)); }
      else if (g.kind === 'control') {
        const c = this.l.controls[g.j], h = this.inCar(g.j) ? this.pos : 0, x = this.moved[g.j], out = v(this.out0[g.j]), move = moveOf(c.id), P = v(this.at0[g.j]); Q.identity();
        if (move === 'push') P.addScaledVector(out, -x * (c.way ?? 0.067) / 12); else if (move === 'turn') Q.setFromAxisAngle(out, -x * Math.PI * (c.id === 'speed' ? 2 / 3 : 0.5)); else if (move === 'tip') Q.setFromAxisAngle(out, -x * Math.PI);
        else if (move === 'lift') P.addScaledVector(out, x * 0.46).add(new THREE.Vector3(0, x * 0.16, 0)); else if (move === 'swing' && c.swing) { const H = v(c.swing.pivot); Q.setFromAxisAngle(v(c.swing.axis).normalize(), x * x * (3 - 2 * x) * c.swing.angle); P.sub(H).applyQuaternion(Q).add(H); }
        const ride = c.rides ? this.l.controls.findIndex(q => q.id === c.rides) : -1; if (ride >= 0) { const [T, H] = this.swung(ride); P.sub(H).applyQuaternion(T).add(H); Q.premultiply(T); }
        P.y += h; m.matrix.compose(P, Q, new THREE.Vector3(1, 1, 1));
      }
      else if (g.kind === 'cord') {
        const c = this.l.controls[g.j], x = this.moved[g.j], A = v(c.cord!.a), c0 = v(c.cord!.b).sub(A), c1 = c0.clone().addScaledVector(v(c.out), x * 0.46).add(new THREE.Vector3(0, x * 0.16, 0)), u = c0.clone().normalize(), k = c1.length() / c0.length() - 1;
        m.matrix.makeTranslation(A.x, A.y + this.pos, A.z).multiply(M.makeRotationFromQuaternion(Q.setFromUnitVectors(u, c1.clone().normalize()))).multiply(new THREE.Matrix4().set(1 + k * u.x * u.x, k * u.x * u.y, k * u.x * u.z, 0, k * u.x * u.y, 1 + k * u.y * u.y, k * u.y * u.z, 0, k * u.x * u.z, k * u.y * u.z, 1 + k * u.z * u.z, 0, 0, 0, 0, 1));
      }
      else m.matrix.makeTranslation(g.at[0], g.at[1] + up, g.at[2]);
      m.matrixWorldNeedsUpdate = true;
    }
    return by;
  }
  /** how a panel that swings stands now (without the car's way): its turn, a point of its hinge */
  private swung(j: number): [THREE.Quaternion, THREE.Vector3] { const q = this.l.controls[j].swing!, x = this.moved[j]; return [new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...q.axis).normalize(), x * x * (3 - 2 * x) * q.angle), new THREE.Vector3(...q.pivot)]; }
  private started = false;
  /** a control in the car or on its roof (the hall's button and keyhole stay) */
  private inCar(j: number): boolean { return !landingOf(this.l.controls[j].id); }
}
