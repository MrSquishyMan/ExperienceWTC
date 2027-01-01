// v2.19.10 (the user's item 2): the building heard in the browser: the machines beside one, the horns with an alarm, water and steam in the large pipes, the air of the room and of the plenum, what the hand turns,
// the doors, the elevator and the feet: the game's own sounds (building_sounds.ts) and its rules for them (WTCPlant::MakeVoices, Hear, Sweep; WTCDoor; WTCAudio), distances in feet.
import * as THREE from 'three/webgpu';
import DUCTS from '../../data/tower_a/b6_ducts.json';
import NET from '../../data/tower_a/b6_net.json';
import ZONES from '../../data/tower_a/b6_zones.json';
import type { V3 } from '../core/math';
import type { Door } from '../gen/door';
import { bell, type Lift } from '../gen/lift';
import type { Plant } from '../world/plant';
import type { World } from '../world/world';
import { SOUNDS, SR } from './building_sounds';
import { settings } from './settings';
import { ensure } from './sound';
import { TAP } from '../render/plant_view';

/** how a sound fades: in full to `near` ft, 42 dB down `far` ft beyond, and on at the same slope; behind something it is lower and duller */
interface Fade { near: number; far: number; muffle: number; through: number }
const NEAR: Fade = { near: 5, far: 55, muffle: 1400, through: 0.6 }, FAR: Fade = { near: 8, far: 170, muffle: 1100, through: 0.6 }, LOUD: Fade = { near: 14, far: 230, muffle: 750, through: 0.3 }, CLOSE: Fade = { near: 2.5, far: 26, muffle: 1800, through: 0.5 };
// v2.19.13 (the user: "the actual fan units' and pumps' sounds just don't travel far"): a machine is heard across its half of the room; what flows, a unit's intake, a duct's sheets, a motor control centre
const MACH: Fade = { near: 9, far: 116, muffle: 900, through: 0.6 }, FLOW: Fade = { near: 3.5, far: 38, muffle: 1500, through: 0.5 }, TAKE: Fade = { near: 6, far: 84, muffle: 900, through: 0.6 }, SHEET: Fade = { near: 5, far: 52, muffle: 700, through: 0.55 }, HUM: Fade = { near: 2.5, far: 24, muffle: 1500, through: 0.4 };
// v2.19.15 (the user: "make sure as a player approaches or walks away from a source of sound there isnt a cut-off point ... it should fade until the player hears less than 1db then cut to 0"): it goes on down until it is 84 dB
// lower than in full, and only there out (WTCAudio::MakeFade; the loudest here is some 84 dB at the ear, ASSUMED: that much lower is under 1 dB)
const SILENT = 84, QUIET = 10 ** (-SILENT / 20), reachOf = (f: Fade) => f.near + f.far * SILENT / 42;
type Kind = 'fan' | 'horn' | 'panel' | 'water' | 'blow' | 'phone' | 'flow' | 'steam' | 'room' | 'plenum' | 'bell' | 'run' | 'line' | 'intake' | 'hum';
interface Voice { kind: Kind; of: string; at: V3; sound: string; fade: Fade | null; loud: number; pitch: number; tag: string; out?: V3; now: number; src?: AudioBufferSourceNode; gain?: GainNode; low?: BiquadFilterNode; pan?: StereoPannerNode; clear: number; db?: number; asked?: number; /** how large the thing itself is (ft): what stands between is looked for up to that far from it */ own?: number }
interface Line { kind: 'duct' | 'water' | 'steam'; unit: string; tag: string; size: number; pts: V3[]; /** its stretch of the pipes' net (b6_net.py) */ node: number }
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const nearest = (p: V3, a: V3, b: V3): V3 => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; return lerp3(a, b, L ? Math.min(1, Math.max(0, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / L)) : 0); };
/** what is left of a sound's highs behind walls that take so many dB of it: the thicker the lower */
const dull = (muffle: number, db: number) => Math.max(150, Math.min(muffle, 1900 * 2 ** (-db / 11)));
const between = (a: number, b: number) => a + (b - a) * Math.random();
/** the way what is seen of a duct or a pipe is named (its layer's switch: b6_ducts.ts, b6_pipes.ts) */
const LINES: Line[] = [...(DUCTS.ducts as unknown as { name: string; pts: V3[]; size: number[][] }[]).map(d => ({ kind: 'duct' as const, unit: d.name.split(',')[0], tag: `mech:duct:${d.name.replace(/[ ,:]+/g, '_')}`, size: Math.max(d.size[0][1], d.size[0][2]) * 12, pts: d.pts, node: -1 })),
  ...(NET.lines as unknown as [number, 'water' | 'steam', number, string, V3[]][]).map(([node, kind, size, name, pts]) => ({ kind, unit: name, node, tag: `mech:pipe:${name.replace(/["' ,.]+/g, '_')}`, size, pts: pts.map(q => [q[0], q[1] - 302, q[2]] as V3) /* (theirs are elevations) */ }))];

export class PlantSound {
  private readonly buffers = new Map<string, AudioBuffer>();
  private readonly voices: Voice[] = [];
  private readonly sweeps: { line: Line; way: number; next: number; length: number }[] = [];
  private readonly still = new Set<string>();
  /** where each unit takes its air out of the plenum, and how much of it */
  private readonly intakes: { of: string; at: V3; share: number }[] = [];
  private readonly heardOf: [number, number, boolean][] = [];
  private turn = 0; private foot = 0; private sinceClear = 0; private round = 0; private bus: Partial<Record<'building' | 'player', GainNode>> = {};
  private cam: V3 = [0, 0, 0]; private right: V3 = [1, 0, 0];

  /** seen: is what has this tag shown; blocked: does something stand between the ear and this point; walls: how much the walls, slabs and doors between take of a sound, dB (Player.walls; WTCAudio::Walls) */
  constructor(private readonly w: World, /** none: the feet and the doors alone are heard (v2.22.10: the page without its equipment) */ private readonly plant: Plant | null, private readonly seen: (tag: string) => boolean, private readonly blocked: (at: V3) => boolean, private readonly walls: (at: V3) => number = () => 0) {
    const add = (kind: Kind, of: string, at: V3, sound: string, fade: Fade | null, loud: number, pitch: number, tag: string, out?: V3) => { this.voices.push({ kind, of, at, sound, fade, loud, pitch, tag, out, now: 0, clear: 1 }); return this.voices[this.voices.length - 1]; };
    if (!plant) return; const done = new Set<string>();
    for (const r of w.rotors) {
      if (done.has(r.unit)) continue; done.add(r.unit); const pump = r.reach < 1.5, own = 0.95 + 0.1 * ((done.size * 0.618) % 1), tag = r.parts[0].tag;   // (no two quite alike)
      const v = pump ? add('fan', r.unit, r.at, 'mach_pump', MACH, 0.6, own, tag)
        : add('fan', r.unit, r.at, 'mach_fan', MACH, Math.min(1, Math.max(0.5, 0.4 + 0.12 * r.reach)), own * Math.min(1.35, Math.max(0.75, (Math.max(Math.abs(r.rpm), 100) / 600) ** 0.35)), tag); v.own = r.reach + 1.5;
    }
    for (const s of w.sounders) {
      if (s.kind === 'horn') add('horn', s.of, s.at, 'fa_horn', LOUD, 1, 1, 'fa:b6:horn', s.out); else if (s.kind === 'panel') add('panel', s.of, s.at, 'fa_buzzer', NEAR, 0.35, 1, 'fa:b6:cabinet');
      else if (s.kind === 'water') add('water', s.of, s.at, s.of.endsWith('-FLUSH') ? 'water_flush' : 'water_tap', NEAR, s.of.endsWith('-FLUSH') ? 0.55 : 0.4, 1, 'plumb:b6:hb');
      else if (s.kind === 'intake') add('intake', s.of, s.at, 'air_intake', TAKE, Math.min(0.9, Math.max(0.25, Math.sqrt((s.size ?? 0) / 60000))), 0.94 + 0.12 * ((w.sounders.indexOf(s) * 0.618) % 1), 'mech:ald'); else if (s.kind === 'hum') add('hum', s.of, s.at, 'mcc_hum', HUM, 0.9 * (s.size ?? 1), 1, 'elec:b6:mcc').own = 1; else add('blow', s.of, s.at, 'flow_steam', FAR, 0.85, 1.35, 'mech:pipe:3_vent');
    }
    for (const d of plant.items) if (d.plant!.kind === 'phone') add('phone', d.plant!.id, d.movers[0]?.at(0).p ?? d.hinge, 'phone_tone', CLOSE, 0.4, 1, d.leaf.tag);
    // the elevator's: its alarm bell under the car, its run on the rails, its telephone's line (WTCLift)
    w.lifts.forEach((l, k) => { const q = l.doors[0].hinge, tel = l.controls.find(c => c.id === 'phone'); this.heardOf.push([l.state.chimes, l.state.buzzes, l.state.phone]); add('bell', `${k}`, [q[0], q[1] - 1, q[2] - 4], 'lift_bell', NEAR, 1, 1, `${l.tag}:car:shell`); add('run', `${k}`, [q[0], q[1] + 7, q[2] - 4], 'lift_run', NEAR, 0.5, 1, `${l.tag}:car:shell`); if (tel) add('line', `${k}`, tel.at, 'phone_tone', CLOSE, 0.3, 1, `${l.tag}:car:shell`); });
    add('flow', '', [0, 0, 0], 'flow_water', FLOW, 0.8, 1, '').own = 1; add('steam', '', [0, 0, 0], 'flow_steam', FLOW, 0.6, 1, '').own = 1; add('room', '', [0, 0, 0], 'air_room', null, 0.4, 1, ''); add('plenum', '', [0, 0, 0], 'air_tunnel', null, 0.8, 1, '');
    for (const s of w.sounders) if (s.kind === 'intake') this.intakes.push({ of: s.of, at: s.at, share: s.size ?? 0 }); { const all = Math.hypot(...this.intakes.map(q => q.share)) || 1; for (const q of this.intakes) q.share /= all; }
  }

  private buffer(name: string): AudioBuffer | null {
    const c = ensure(), s = SOUNDS.get(name); if (!c || !s) return null; let b = this.buffers.get(name);
    if (!b) { const ch = s.make(); b = c.createBuffer(ch.length, ch[0].length, SR); ch.forEach((d, k) => b!.getChannelData(k).set(d)); this.buffers.set(name, b); }
    return b;
  }
  /** the long loops made one after another while nothing waits for them (the longest takes some tenths of a second) */
  prepare() {
    const L = [...new Set(this.voices.map(v => v.sound))].filter(n => !this.buffers.has(n)), next = () => { const n = L.shift(); if (!n) return; this.buffer(n); setTimeout(next, 120); }; next();
  }
  /** QA: what sounds now, and how loud */
  /** v2.22.9: for the test of the fading alone (qa/plant_page.py, whose listener is carried through walls): what stands between takes nothing */
  open = false;
  playing(): { kind: string; of: string; loud: number }[] { return this.voices.filter(v => v.now > 0).map(v => ({ kind: v.kind, of: v.of, loud: v.now })); }
  private out(kind: 'building' | 'player'): GainNode | null { const c = ensure(); if (!c || c.state !== 'running') return null; let g = this.bus[kind]; if (!g) { g = this.bus[kind] = c.createGain(); g.connect(c.destination); } g.gain.value = Math.min(1, settings.vol.master * 1.15) * settings.vol[kind]; return g; }
  private level(at: V3, f: Fade) { const d = dist(at, this.cam); return d <= f.near ? 1 : d >= reachOf(f) ? 0 : 10 ** (-42 * (d - f.near) / f.far / 20); }
  private side(at: V3) { const v = at.map((q, k) => q - this.cam[k]), d = Math.hypot(v[0], v[1], v[2]); return d < 0.5 ? 0 : 0.8 * (v[0] * this.right[0] + v[1] * this.right[1] + v[2] * this.right[2]) / d; }

  /** a sound once: at a place, or (at: null) the body's own */
  once(name: string, at: V3 | null, gain: number, pitch = 1, fade: Fade = NEAR, kind: 'building' | 'player' = 'building') {
    const c = ensure(), bus = this.out(kind); if (!c || !bus) return; const v = gain * (at ? this.level(at, fade) : 1); if (v < QUIET) return; const b = this.buffer(name); if (!b) return;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = pitch; g.gain.value = v; let end: AudioNode = s.connect(g);
    if (at) { const p = c.createStereoPanner(); p.pan.value = this.side(at); end = end.connect(p); if (this.blocked(at)) { const l = c.createBiquadFilter(), db = this.walls(at); l.type = 'lowpass'; l.frequency.value = dull(fade.muffle, db); g.gain.value = v * Math.min(fade.through, 10 ** (-db / 20)); end = end.connect(l); } }
    end.connect(bus); s.start();
  }
  /** v2.22.10: all that sounds is let out: another floor comes */
  stop() { for (const v of this.voices) if (v.src) { v.src.stop(); v.src = undefined; v.now = 0; } }
  step(on: string, gait: 'walk' | 'run' | 'soft' | 'land', gain: number) {
    const n = gait === 'land' ? 2 : 4, k = 1 + (this.foot++ % 2 + 2 * Math.floor(Math.random() * n / 2)) % n; this.once(`step_${on}_${on === 'rung' ? 'walk' : gait}_${k}`, null, gain * between(0.82, 1.12), between(0.94, 1.06), NEAR, 'player');
  }
  door(d: Door, shut: boolean) { const small = (d.reach ?? 3) < 1.7 || d.label.startsWith('panel door'); this.once(shut ? 'door_shut' : 'door_open', [d.hinge[0], d.hinge[1] + (small ? 0 : 3.5), d.hinge[2]], small ? 0.3 : 0.6, small ? 1.5 : between(0.96, 1.04)); }
  /** v2.20.18: an elevator's button goes in */
  button(at: V3) { this.once('lift_button', at, 0.8, between(0.97, 1.03)); }
  lock(at: V3, on: boolean) { this.once('act_lock', at, 0.6, on ? 1 : 1.1); }

  frame(dt: number, cam: THREE.Camera, walking: boolean) {
    const p = cam.position, e = cam.matrixWorld.elements; this.cam = [p.x, p.y, p.z]; this.right = [e[0], e[1], e[2]]; const P = this.plant, bus = this.out('building'); if (!P) return;
    for (const d of P.pressed.splice(0)) {
      if (d.plant!.kind === 'access') { this.once(d.target > 0.5 ? 'door_open' : 'door_shut', d.hinge, 0.3, 1.5); continue; }
      const k = d.plant!.kind, name = k === 'valve' ? `${TAP.test(d.plant!.id) ? 'act_tap' : 'act_valve'}_${1 + this.turn++ % 3}` : k === 'phone' ? 'act_phone' : /^(start|stop|trip|reset|station|detector|ack|silence|key)$/.test(k) ? 'act_button' : /^LOS-|^MCC-(?!.*-(LP-\d+|HOA)$)|-MAIN$/.test(d.plant!.id) ? 'act_disconnect' : k === 'breaker' ? 'act_breaker' : 'act_switch';   // (v2.19.13: those of 480 V, and the panels' mains, are heavier)
      if (k === 'station' && d.target > 0.5) this.once('act_glass', d.hinge, 0.6, between(0.96, 1.05));      // (its rod breaks: v2.21.10)
      this.once(name, d.movers[0]?.at(0).p ?? d.hinge, 0.5, k === 'valve' ? between(0.9, 1.1) : 1);
    }
    this.w.lifts.forEach((l: Lift, k) => {   // (its chime and its buzzer, a stroke for each; its handset)
      const s = l.state, h = this.heardOf[k], q = l.doors[0].hinge, at: V3 = [q[0], q[1] + 8 + s.pos, q[2]]; if (h[0] !== s.chimes) this.once('lift_chime', at, 1); if (h[1] !== s.buzzes) this.once('lift_buzzer', at, 1);
      if (h[2] !== s.phone) this.once('act_phone', l.controls.find(c => c.id === 'phone')?.at ?? at, 0.5); this.heardOf[k] = [s.chimes, s.buzzes, s.phone];
    });
    const c = ensure(), ear = this.cam; this.sinceClear += dt; const look = this.sinceClear > 0.06; if (look) this.sinceClear = 0; let asks = look ? 1 : 0, first = 2;   // (is a wall between: some fifteen are asked for a second, in turn, and two new ones a frame: v2.19.10)
    // v2.19.13 (the user: "the fans, pumps, and pipes are what make noise in the room ... when everything is off it should be near silent"; the plenum's "should incrementally get louder based on how many units are on ... somewhat directional"):
    //   the room's air is only what the machines near one leave in it; the plenum's is the sum of what each running unit draws, less with the way to its intake
    // v2.19.12 (the user: "that sound is just the flow of air coming from the FAI shafts to the units louvers, so if a unit isn't on it wouldn't be blowing")
    let blow = 0, draw = 0; for (const v of this.voices) if (v.kind === 'fan') blow += (v.loud * P.speedOf(v.of) ** 1.6 * Math.exp(-dist(v.at, ear) / 30)) ** 2; blow = Math.min(1, Math.sqrt(blow)); for (const q of this.intakes) draw += (q.share * P.speedOf(q.of) * Math.exp(-dist(q.at, ear) / 90)) ** 2; draw = Math.min(1, 1.7 * Math.sqrt(draw));
    const air = settings.visible.mechanical, off = (kind: string) => { let m = 1e6; const o = (q: number, a: number, b: number) => Math.max(a - q, 0, q - b); for (const z of ZONES.zones) if (z.kind === kind) m = Math.min(m, Math.hypot(o(ear[0], z.x0, z.x1), o(ear[1], z.y0 - 302, z.y1 - 302), o(ear[2], z.z0, z.z1))); return m; };
    // (v2.19.15: outside the room and the plenum their air is not cut at the line of a wall but goes on down with the way, 10 dB a foot: gone some eight feet behind the wall or the door; it stays in: v2.19.12)
    const past = (d: number) => d * 10 >= SILENT ? 0 : 10 ** (-d * 10 / 20), offPlenum = off('plenum'), inRoom = past(off('room')), inPlenum = past(offPlenum);
    const alarms = settings.working.firealarm ? P.countAlarms() : 0;
    for (const v of this.voices) {
      let want = 0, pitch = v.pitch;
      if (!walking) want = 0;
      else if (v.kind === 'room') want = air ? v.loud * blow * inRoom : 0;
      else if (v.kind === 'plenum') want = air ? v.loud * draw * inPlenum : 0;
      else if (v.kind === 'flow' || v.kind === 'steam') {
        let best = reachOf(FLOW), size = 0; for (const l of LINES) if (l.kind === (v.kind === 'flow' ? 'water' : 'steam') && P.flowsIn(l.node)) for (let k = 0; k + 1 < l.pts.length; k++) { const q = nearest(ear, l.pts[k], l.pts[k + 1]), d = Math.max(0, dist(q, ear) - l.size / 24); if (d < best && this.seen(l.tag)) { best = d; v.at = q; size = l.size; } }
        want = size ? v.loud * Math.min(1.1, Math.max(0.5, Math.sqrt(size / 24))) : 0;
      }
      else if (v.kind === 'bell') want = bell(this.w.lifts[+v.of].state) && !this.w.lifts[+v.of].dead ? v.loud : 0;
      else if (v.kind === 'run') { const x = Math.min(1, Math.abs(this.w.lifts[+v.of].state.vel) / (this.w.lifts[+v.of].fast ?? 20)) ** 0.5; want = x ? v.loud * (0.55 + 0.45 * x) * (this.w.lifts[+v.of].pump && this.w.lifts[+v.of].state.vel < 0 ? 0.3 : 1) : 0; pitch *= 0.55 + 0.45 * x; }   // (v2.19.15: the motor comes up and runs down with the car)
      else if (v.kind === 'line') want = this.w.lifts[+v.of].state.phone ? v.loud : 0;
      else if (v.kind === 'fan') { const x = P.speedOf(v.of); want = v.loud * x ** 1.6; pitch *= 0.45 + 0.55 * x; }
      else if (v.kind === 'intake') { const x = P.speedOf(v.of); want = v.loud * x ** 1.4 * inPlenum; pitch *= 0.7 + 0.3 * x; }
      else if (v.kind === 'hum') want = settings.working.electrical && P.isFed(v.of) ? v.loud : 0;
      else if (v.kind === 'blow') want = P.blows(v.of) ? v.loud : 0;
      else if (v.kind === 'water') want = P.runsWater(v.of) ? v.loud : 0;
      else if (v.kind === 'phone') want = P.isOpen(v.of) ? v.loud : 0;
      else if (alarms > (v.kind === 'horn' ? P.silenced : P.acked)) { want = v.loud; if (v.kind === 'horn') { if (v.out) { const d = dist(v.at, ear) || 1; want *= 0.3 + 0.7 * (0.5 + 0.5 * ((ear[0] - v.at[0]) * v.out[0] + (ear[1] - v.at[1]) * v.out[1] + (ear[2] - v.at[2]) * v.out[2]) / d) ** 1.4; } } }
      if (v.kind === 'bell' || v.kind === 'run' || v.kind === 'line') { const l = this.w.lifts[+v.of], q = l.doors[0].hinge; v.at = v.kind === 'run' && l.pump ? l.pump : v.kind === 'line' ? l.controls.find(c => c.id === 'phone')!.at : [q[0], q[1] + (v.kind === 'bell' ? -1 : 7) + l.state.pos, q[2] - 4]; }   // (with the car)
      if (v.tag && want && !this.seen(v.tag)) want = 0;
      if (v.fade) { if (want) { want *= this.level(v.at, v.fade); if (want >= QUIET) { if (v.asked === undefined ? first-- > 0 : asks > 0 && v.asked <= this.round) { if (v.asked !== undefined) asks--; v.asked = this.round + 1; const d = dist(v.at, ear), t = v.own ? Math.max(0, 1 - v.own / (d || 1)) : 1; const to = lerp3(ear, v.at, t); v.db = 0; if (this.open || v.own && d < v.own || !this.blocked(to)) v.clear = 1; else { v.db = v.kind === 'intake' ? 0 : this.walls(to); v.clear = Math.min(v.fade.through, 10 ** (-v.db / 20)); } } want *= v.clear; } } }
      v.now = want < QUIET ? 0 : want; if (!c || !bus) continue;
      if (want < QUIET) { if (v.src) { const s = v.src; v.gain!.gain.setTargetAtTime(0, c.currentTime, 0.15); s.stop(c.currentTime + 0.8); v.src = undefined; } continue; }
      if (!v.src) {
        const b = this.buffers.get(v.sound); if (!b) continue;   // (not made yet: prepare)
        v.src = c.createBufferSource(); v.src.buffer = b; v.src.loop = true; v.gain = c.createGain(); v.gain.gain.value = 0; v.low = c.createBiquadFilter(); v.low.type = 'lowpass'; v.low.frequency.value = 20000; v.pan = c.createStereoPanner();
        v.src.connect(v.gain).connect(v.low).connect(v.pan).connect(bus); v.src.start(0, v.kind === 'horn' || v.kind === 'panel' ? 0 : Math.random() * b.duration);
      }
      v.src.playbackRate.value = pitch; v.gain!.gain.setTargetAtTime(want, c.currentTime, v.fade ? 0.08 : v.kind === 'plenum' && offPlenum > 0 ? 0.1 : 0.4);
      if (v.fade) { v.pan!.pan.setTargetAtTime(this.side(v.at), c.currentTime, 0.05); v.low!.frequency.setTargetAtTime(v.clear < 1 ? dull(v.fade.muffle, v.db ?? 0) : 20000, c.currentTime, 0.12); }
    }
    if (asks > 0) this.round++;   // (all asked: the next round)
    this.sweep(dt);
  }

  /** a unit starts: its ducts' sheets give one after another as the air comes (WTCPlant::Sweep; its pace ASSUMED) */
  private sweep(dt: number) {
    for (const [u, v] of this.plant!.speed) {
      if (v <= 0.02) { this.still.add(u); continue; } if (v < 0.12 || !this.still.delete(u)) continue; const r = this.w.rotors.find(q => q.unit === u);
      for (const line of LINES) if (line.kind === 'duct' && line.unit === u) this.sweeps.push({ line, way: r ? -0.6 * Math.min(60, dist(r.at, line.pts[0])) : 0, next: 0, length: line.pts.slice(1).reduce((s, q, k) => s + dist(q, line.pts[k]), 0) });
    }
    for (let k = this.sweeps.length - 1; k >= 0; k--) {
      const s = this.sweeps[k], L = s.line; s.way += 13 * dt;
      if (s.way >= s.next) {
        let left = s.next, at = L.pts[L.pts.length - 1]; for (let j = 0; j + 1 < L.pts.length; j++) { const d = dist(L.pts[j], L.pts[j + 1]); if (left <= d) { at = lerp3(L.pts[j], L.pts[j + 1], left / (d || 1)); break; } left -= d; }
        s.next += between(2.2, 5.5); if (dist(at, this.cam) < reachOf(SHEET) && Math.abs(at[1] - this.cam[1]) < 11 && this.seen(L.tag)) this.once(`duct_pop_${1 + this.turn++ % 4}`, at, between(0.55, 1), Math.min(1.1, Math.max(0.7, 1.15 - L.size / 180)) * between(0.88, 1.12), SHEET);
      }
      if (s.way > s.length) this.sweeps.splice(k, 1);
    }
  }
}
