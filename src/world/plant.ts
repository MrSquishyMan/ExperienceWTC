// v2.19.10 (the user's item 2: "Everything else should be there"): the plant at work in the browser too: what a valve, a switch, a button does, by the same rules as the game's (WTCPlant.cpp, whose
// words these are; a change there is made here).  Nothing here draws or sounds: src/render/plant_view.ts turns the wheels and the pointers, src/ui/plant_sound.ts lets one hear them.
import { Panel } from './panel';
import NET from '../../data/tower_a/b6_net.json';
import type { Door } from '../gen/door';
import type { World } from './world';

const UP_S = 10, DOWN_S = 25;   // ASSUMED: a belted fan comes up to its speed, and runs down (v2.19.13, the user: "a touch longer": from 7 and 18)
const SPRINGS = new Set(['reset', 'start', 'set', 'ack', 'silence', 'key', 'trip']), DEPTH = 24;
type Works = (system: 'mechanical' | 'electrical' | 'firealarm') => boolean;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t, clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** an outlet that water runs out of: a hose bibb, a janitor's faucet (v2.20.11), a basin's tap, a flush valve (v2.21.7) */
export const tap = (n: string) => n.startsWith('HB-') || /-(JAN|TAP|FLUSH)$/.test(n);
/** a load's name for the eye, and what it is fed with */
function loadOf(n: string): [string, string] {
  if (n.startsWith('STM-RCS')) return [`the reheat coil ${n.slice(4)}`, 'steam'];
  if (n.startsWith('STM-')) { const u = n.slice(4); return [u.endsWith('-REHEAT') ? `the reheat coil of ${u.slice(0, -7)}` : `the preheat coil of ${u}`, 'steam']; }
  if (n.startsWith('CHW')) return [`the cooling coil of ${n.slice(7)}`, 'chilled water'];
  if (n.startsWith('HB-')) return [`the hose bibb by column ${n.slice(3)}`, 'water'];
  if (tap(n)) return [`${n.slice(3, 5)}'s ${n.endsWith('-JAN') ? 'mop basin' : n.endsWith('-TAP') ? 'wash basins' : n.includes('-U') ? 'urinals' : 'water closets'}`, 'water'];
  return [n.startsWith('=') ? n.slice(1) : n, 'its supply'];
}

export class Plant {
  readonly items: Door[];
  readonly by = new Map<string, Door>();
  readonly speed = new Map<string, number>();
  /** a gauge's pointer, 0 .. 1, as the world's needles go */
  readonly shown: number[] = [];
  readonly taps = new Set<string>();
  /** what has been pressed since the last look (its sound: src/ui/plant_sound.ts) */
  pressed: Door[] = [];
  acked = 0; silenced = 0;
  /** goes up with every change of a switch, a lamp, an alarm: the lamps are looked over again */
  stamp = 0;
  private readonly fedBy = new Map<string, string>();
  private readonly hangs = new Map<string, Set<string>>();
  private readonly ways: [number, string][][] = [];
  private readonly loads: [number, string][];
  private readonly cuts = new Map<string, string[]>();
  private readonly shares = new Map<string, { loads: Set<string>; others: Set<string> }>();
  private readonly temp = new Map<string, number>();
  private readonly setAt = new Map<string, number>();
  private readonly was: boolean[];
  private supply: Map<string, number>;
  /** v2.20.16: does water run through this sprinkler riser */
  flowing: (riser: string) => boolean = () => false;
  /** v2.20.16: the sump pumps that run now, by their lamps' names (the game's only: the page has no water) */
  pumping: () => Set<string> = () => new Set();
  /** v2.19.13: does it flow in this stretch of the pipes' net: on a way from a source to something that takes it */
  flows: boolean[] = [];
  private since = 0; private last = '';

  constructor(private readonly w: World, private readonly works: Works, private readonly lamps: (circuit: string) => number = () => 0, /** v2.22.10: as it stood on the floor one comes from */ was?: Plant) {
    if (was) { for (const [u, v] of was.setAt) this.setAt.set(u, v); for (const q of was.latched) this.latched.add(q); this.acked = was.acked; this.silenced = was.silenced; }
    this.items = w.doors.filter(d => d.plant); for (const d of this.items) this.by.set(d.plant!.id, d);
    this.was = this.items.map(d => this.isOn(d));
    for (const f of w.feeds) this.fedBy.set(f.to, f.from);
    for (const r of w.rotors) if (!this.speed.has(r.unit)) this.speed.set(r.unit, was?.speed.get(r.unit) ?? (this.runs(r.unit) ? 1 : 0));
    // the pipes as a net (tools/plans/b6_net.py)
    const N = NET as unknown as { n: number; joins: [number, number][]; valves: [number, number, string][]; loads: [number, string][] };
    this.loads = N.loads; for (let k = 0; k < N.n; k++) this.ways.push([]);
    for (const [a, b, v] of [...N.joins.map(([a, b]) => [a, b, ''] as [number, number, string]), ...N.valves]) { this.ways[a].push([b, v]); this.ways[b].push([a, v]); }
    this.supply = this.walk(); this.flows = this.flow();
    const lost = (...flip: string[]) => [...this.walk(...flip)].filter(([n, v]) => v !== this.supply.get(n) && !n.startsWith('SV-')).map(([n]) => n);
    for (const [, , v] of N.valves) this.cuts.set(v, lost(v));
    // (the valves that alone cut nothing off, two by two: what both together do and neither does alone)
    const spare = [...this.cuts].filter(([v, c]) => !c.length && this.isOpen(v)).map(([v]) => v);
    spare.forEach((v, i) => spare.slice(i + 1).forEach(o => {
      const L = lost(v, o); if (!L.length) return;
      for (const [p, q] of [[v, o], [o, v]]) { let s = this.shares.get(p); if (!s) this.shares.set(p, (s = { loads: new Set(), others: new Set() })); L.forEach(l => s!.loads.add(l)); s.others.add(q); }
    }));
    for (const [, n] of N.loads) if (tap(n) && this.by.has(n)) this.taps.add(n);
    // what hangs on each switch: the ends of the feeds, up the chain
    for (const f of w.feeds) {
      if (this.by.has(f.to.split('/')[0]) || f.to.startsWith('RUN-')) continue;
      let id: string | undefined = f.from; for (let n = 0; n < DEPTH && id; n++) { const own = id.split('/')[0]; let h = this.hangs.get(own); if (!h) this.hangs.set(own, (h = new Set())); h.add(f.to); id = this.fedBy.get(id); }
    }
    for (const u of this.speed.keys()) this.temp.set(u, u.startsWith('ACS') ? 55 : u.startsWith('VS') ? 70 : 75);
    for (const n of w.needles) this.shown.push(this.reading(n.unit, n.reads));
  }

  /** v2.19.13: the fire alarm panel's display and keys */
  readonly panel = new Panel(() => ({ acked: this.acked, silenced: this.silenced, power: this.isFed('FA-POWER'), stopped: [...this.speed.keys()].filter(u => this.isStopped(u)).length,
    list: this.items.filter(d => /^(detector|station)$/.test(d.plant!.kind)).map(d => { const a = this.w.alarms.find(q => q.id === d.plant!.id); return { id: d.plant!.id, unit: a?.unit ?? '', casing: !!a?.casing, label: d.label, on: this.inAlarm(d), station: d.plant!.kind === 'station', stops: a?.stops.length ?? 0 }; }) }));
  /** what a display says now: two lines, or one; none while the fire alarm is off in the Options */
  screen(own: string): string[] { return !this.works('firealarm') ? [] : own ? [this.panel.line(own)] : this.panel.lines(); }
  isOn(d: Door): boolean { return d.target > 0.5; }
  /** (v2.20.13: "B4-SW-35/2": the second pole of B4-SW-35, a switch that breaks two circuits) */
  isOpen(id: string): boolean { const d = this.by.get(id.split('/')[0]); return !d || this.isOn(d); }
  isFed(id: string): boolean { return this.breakOf(id) === ''; }
  /** the first switch up the chain that is off */
  breakOf(id: string): string { let q: string | undefined = id; for (let n = 0; n < DEPTH && q; n++) { if (!this.isOpen(q)) return q.split('/')[0]; q = this.fedBy.get(q); } return ''; }
  runs(u: string): boolean { return this.works('mechanical') && this.works('electrical') && this.isFed(u) && !this.isStopped(u); }
  /** v2.19.14 (the user: "the alert remains present even if you put the pull handle back. you have to reset it at the panel"): the stations that have given their alarm */
  private readonly latched = new Set<string>();
  inAlarm(d: Door): boolean { return /^(detector|station)$/.test(d.plant!.kind) && (this.isOn(d) || this.latched.has(d.plant!.id)); }
  private smells(id: string): boolean { const d = this.by.get(id); return !!d && this.inAlarm(d); }
  isStopped(u: string): boolean {
    if (!this.works('firealarm')) return false; const A = this.w.alarms;
    return A.some(a => this.smells(a.id) && (a.stops.includes(u) || a.cross.includes(u) && A.some(b => b.unit === a.unit && b.casing !== a.casing && this.smells(b.id))));
  }
  countAlarms(): number { return this.items.filter(d => this.inAlarm(d)).length; }
  isLit(c: string): boolean {
    if (c === 'FA-ALARM') return this.countAlarms() > 0;
    if (c === 'FA-SILENCED') return this.silenced > 0;
    if (c.startsWith('FA-Z-')) return this.w.alarms.some(a => a.unit === c.slice(5) && this.smells(a.id));
    if (c === 'FA-TROUBLE') return !this.isFed('FA-POWER');
    const d = this.by.get(c); if (d && /^(detector|station)$/.test(d.plant!.kind)) return this.inAlarm(d);
    if (c.startsWith('RUN-SUMP-')) return this.pumping().has(c) && this.isFed(c);   // (v2.20.16: water in its pit: src/world/water.ts)
    if (c.startsWith('RUN-') && this.speed.has(c.slice(4))) return this.runs(c.slice(4));
    return this.isFed(c);
  }
  /** has this circuit a switch, or a state of its own (else its lamps burn always) */
  knows(c: string): boolean { return this.fedBy.has(c) || this.by.has(c) || /^(FA-(ALARM|TROUBLE|SILENCED|Z-)|RUN-)/.test(c); }
  speedOf(u: string): number { return this.speed.get(u) ?? 0; }
  supplyOf(n: string): number { return this.supply.get(n) ?? 0; }
  /** water runs out of this hose bibb */
  runsWater(id: string): boolean { return this.isOpen(id) && this.supplyOf(id) > 0; }
  setOf(u: string): number { const cool = u.startsWith('ACS'); return (cool ? 50 : 60) + 5 * (this.setAt.get(u) ?? (cool ? 1 : 2)); }
  tempOf(u: string): number { return this.temp.get(u) ?? 75; }

  /** from the sources through the open valves (flip: as if these stood the other way) */
  private walk(...flip: string[]): Map<string, number> {
    const wet = new Set<number>((NET as unknown as { sources: number[] }).sources), todo = [...wet];
    while (todo.length) for (const [b, v] of this.ways[todo.pop()!]) if (!wet.has(b) && (!v || this.isOpen(v) !== flip.includes(v))) { wet.add(b); todo.push(b); }
    const got = new Map<string, [number, number]>(); for (const [at, n] of this.loads) { const q = got.get(n) ?? [0, 0]; got.set(n, [q[0] + (wet.has(at) ? 1 : 0), q[1] + 1]); }
    return new Map([...got].map(([n, [a, b]]) => [n, a / b]));
  }
  flowsIn(stretch: number): boolean { return this.flows[stretch] ?? false; }
  /** a safety valve blows: its lever is lifted and its tank has steam */
  blows(id: string): boolean { return this.isOpen(id) && this.supplyOf(id) > 0; }
  /** where it flows: the wet stretches less every dead end (what is shut off, capped, or feeds a coil whose other pipe is shut): WTCPlant::Flow */
  private flow(): boolean[] {
    const src = (NET as unknown as { sources: number[] }).sources, n = this.ways.length, wet = new Array<boolean>(n).fill(false), todo = [...src]; for (const s of src) wet[s] = true;
    while (todo.length) for (const [b, v] of this.ways[todo.pop()!]) if (!wet[b] && (!v || this.isOpen(v))) { wet[b] = true; todo.push(b); }
    const takes = new Set<number>(); for (const [at, l] of this.loads) if (wet[at] && (l.startsWith('CHW') ? this.cold(l.slice(7)) > 0 : tap(l) || l.startsWith('SV-') ? this.isOpen(l) : !/^=.*(fill|capped|vent of)/.test(l))) takes.add(at);
    const links = this.ways.map((w, a) => (wet[a] ? [...new Set(w.filter(([b, v]) => b !== a && wet[b] && (!v || this.isOpen(v))).map(([b]) => b))] : [])), deg = links.map(l => l.length), on = [...wet], ends = new Set(src), cut: number[] = [];
    for (let k = 0; k < n; k++) if (on[k] && deg[k] < 2 && !takes.has(k) && !ends.has(k)) cut.push(k);
    while (cut.length) { const k = cut.pop()!; if (!on[k]) continue; on[k] = false; for (const b of links[k]) if (on[b] && --deg[b] < 2 && !takes.has(b) && !ends.has(b)) cut.push(b); }
    const seen = new Array<boolean>(n).fill(false); for (let k = 0; k < n; k++) { if (!on[k] || seen[k]) continue; const part = [k]; seen[k] = true; for (const q of part) for (const b of links[q]) if (on[b] && !seen[b]) { seen[b] = true; part.push(b); } if (!part.some(q => takes.has(q))) for (const q of part) on[q] = false; }
    return on;
  }
  private cold(u: string) { return Math.min(this.supplyOf(`CHWS-L-${u}`), this.supplyOf(`CHWR-L-${u}`)); }
  private reading(u: string, reads: string): number {
    if (reads === 'main') return this.isFed(u) ? 0.66 : 0;
    if (reads === 'oil') { const v = this.w.lifts.find(l => l.power === u)?.state.vel ?? 0; return v > 0 ? 0.47 : v < 0 ? 0.31 : 0.38; }   // (v2.22.11: a hydraulic elevator's, of 1,000 psi: what its car's weight makes, more as the pump lifts it, less as its oil runs back: ASSUMED)
    if (reads === 'set') return (this.setOf(u) - 30) / 90;
    if (reads === 'air') return 0.62 * this.speedOf(u) ** 2;
    if (reads === 'stm') return 0.58 * this.supplyOf(`STM-${u}`);
    if (reads === 'chw') return 0.6 * this.cold(u);
    return clamp((this.tempOf(u) - 30) / 90, 0, 1);   // (30 - 120 deg F)
  }

  /** E on one of the plant's things; a detector in alarm stays so until the panel is reset, a STOP pressed until START is */
  use(d: Door) { const k = d.plant!.kind, on = this.isOn(d); if (k === 'flow' || k === 'detector' && on || k === 'stop' && !on) return; d.target = on ? 0 : 1; }

  private look() {
    let any = false;
    this.items.forEach((d, i) => {
      const on = this.isOn(d); if (on === this.was[i]) return; this.was[i] = on; any = true;
      const { id, kind } = d.plant!; if (!SPRINGS.has(kind) || on) this.pressed.push(d); if (!on) return;
      if (kind === 'station') this.latched.add(id);
      if (kind === 'start') { const s = this.by.get(`${id.slice(0, -5)}STOP`); if (s) s.target = 1; }
      if (kind === 'trip') { const b = this.by.get(id.slice(0, -5)); if (b) b.target = 0; }   // (v2.21.10: the main it is on is thrown)
      if (kind === 'set') { const u = id.slice(4); this.setAt.set(u, ((this.setAt.get(u) ?? (u.startsWith('ACS') ? 1 : 2)) + 1) % 5); }
      if (kind === 'key') this.panel.key(id.slice(7));
      if (kind === 'ack') this.acked = this.countAlarms();
      if (kind === 'silence') this.silenced = this.countAlarms();
      if (kind === 'reset') { for (const q of this.items) if (q.plant!.kind === 'detector') q.target = 0; for (const s of [...this.latched]) if (!this.isOpen(s)) this.latched.delete(s); }   // (a station still pulled gives its alarm at once again)
    });
    for (const d of this.items) if (SPRINGS.has(d.plant!.kind) && this.isOn(d) && d.open > 0.99) d.target = 0;
    const n = this.countAlarms(); this.acked = Math.min(this.acked, n); this.silenced = Math.min(this.silenced, n);
    if (any) { this.supply = this.walk(); this.flows = this.flow(); }
    const now = `${this.works('mechanical')}${this.works('electrical')}${this.works('firealarm')}${this.silenced}`; if (any || now !== this.last) { this.last = now; this.stamp++; }
  }

  step(dt: number) {
    this.panel.step(dt);
    if ((this.since += dt) > 0.2) { this.since = 0; this.look(); }
    for (const [u, v] of this.speed) { const want = this.runs(u) ? 1 : 0; if (v !== want) this.speed.set(u, want > v ? Math.min(1, v + dt / UP_S) : Math.max(0, v - dt / DOWN_S)); }
    // the air each machine supplies (ASSUMED, a mild morning): its controller holds the set point as far as the coil can; without control air the springs shut the chilled water and open the steam
    for (const [u, t] of this.temp) {
      const v = this.speedOf(u), air = this.isFed(`AIR-${u}`), hot = this.supplyOf(`STM-${u}`), cold = this.cold(u); let want = 75;
      if (u.startsWith('ACS')) want = air ? Math.max(this.setOf(u), lerp(78, 50, cold)) : lerp(78, 98, hot); else if (u.startsWith('VS')) want = air ? Math.min(this.setOf(u), lerp(62, 90, hot)) : lerp(62, 98, hot);
      this.temp.set(u, t + (lerp(82, want, clamp(v * 2, 0, 1)) - t) * (1 - Math.exp(-dt / 9)));
    }
    this.w.needles.forEach((n, k) => { this.shown[k] += (this.reading(n.unit, n.reads) - this.shown[k]) * (1 - Math.exp(-dt * 2.5)); });
  }

  /** the line under the middle of the view, and under it what hangs on it (`key`: what one presses) */
  hint(d: Door, key: string): string {
    if (!d.plant) return ''; const { id, kind, system } = d.plant, on = this.isOn(d), says = this.says(d), L = d.label + (says ? `\n${says}` : ''), E = `${key}   `;
    if (id.endsWith('-FLUSH')) return on ? 'it flushes' : `${E}flush: ${L}`; if (id.endsWith('-TAP')) return `${E}turn ${on ? 'off' : 'on'}: ${L}`;   // (v2.21.7)
    switch (kind) {
      case 'detector': return (on ? 'in alarm until the panel is reset: ' : `${E}test it with the magnet: `) + L;
      case 'station': return E + (on ? 'set back: ' : id.includes('PULL') ? 'pull: ' : 'press: ') + L;
      case 'phone': return E + (on ? 'hang up: ' : 'lift off: ') + d.label;
      case 'flow': return `${d.label}\n${this.flowing(id.slice(-1)) ? 'water flows: its switch has closed, its flag falls at the annunciator in the control room on B4' : 'no flow'}`;
      case 'access': return `${E}${on ? 'shut' : 'open'} the ${d.label}`;
      case 'set': return `${E}turn: ${L}`;
      case 'reset': return `${E}reset: ${L}`;
      case 'trip': return this.isOpen(id.slice(0, -5)) ? `${E}push to trip: ${L}` : `tripped, its handle sets it again: ${L}`;
      case 'ack': case 'silence': case 'start': case 'key': return `${E}press: ${L}`;
      case 'stop': return (on ? `${E}press: ` : 'pressed in, START lets it run again: ') + L;
    }
    return `${E}${kind === 'valve' || system === 'AIR' ? `${on ? 'close' : 'open'} the valve` : `switch ${on ? 'off' : 'on'}`}: ${L}`;
  }

  private machine(u: string, by: string): string {
    const v = this.speedOf(u); if (this.runs(u)) return u + (v > 0.99 ? ' runs' : ' comes up to speed');
    const b = this.breakOf(u), why = this.isStopped(u) ? ' (stopped by the fire alarm)' : b && b !== by ? ` (off: ${this.by.get(b)?.label ?? b})` : '';
    return u + (v > 0.01 ? ' runs down' : ' stands') + why;
  }
  says(d: Door): string {
    const { id, kind, system } = d.plant!, on = this.isOn(d), n = this.countAlarms();
    if (kind === 'set') { const u = id.slice(4), at = `set to ${this.setOf(u)} F, its air ${this.tempOf(u).toFixed(0)} F`; return at + (!this.isFed(`AIR-${u}`) ? ' (no control air: it holds nothing)' : this.speedOf(u) < 0.1 ? ' (the fan stands)' : ''); }
    if (kind === 'key' || kind === 'access') return '';
    { const l = this.w.lifts.find(q => q.oil === id || q.lower === id); if (l) return l.oil === id ? (on ? 'oil can go to and from its jack' : 'no oil goes to or from its jack: the car stands') : on ? (l.shutoff ? 'the shutoff valve holds the oil' : l.state.pos > 0 ? 'its oil runs back into the tank: the car sinks' : 'the car is down') : 'shut, as it should be'; }   // (v2.22.11)
    if (kind === 'ack') return !n ? 'no alarm' : this.acked >= n ? "the panel's sounder is quiet" : 'the panel sounds';
    if (kind === 'silence') return !n ? 'no alarm' : this.silenced >= n ? 'the horns are quiet' : 'the horns sound';
    if (id.startsWith('SV-')) return on ? (this.blows(id) ? 'steam blows down into the plenum' : 'nothing blows: its tank has no steam') : "it lifts by itself when the tank's pressure is too high";
    if (this.taps.has(id)) return !on ? '' : this.supplyOf(id) > 0 ? 'water runs' : 'no water comes: a valve before it is shut';
    const a = this.w.alarms.find(q => q.id === id); if (a) return on ? a.stops.map(u => this.machine(u, id)).join(', ') : '';
    if (kind === 'station' || kind === 'reset') return !n ? 'no alarm' : `${n === 1 ? '1 alarm' : `${n} alarms`}, the horns ${this.silenced >= n ? 'are silenced' : 'sound'}${kind === 'station' && this.latched.has(id) ? ', until RESET at the alarm panel' : kind === 'reset' && [...this.latched].some(s => this.isOpen(s)) ? '; a station is still pulled: set it back first' : ''}`;
    const c = this.cuts.get(id); if (c) return this.saysValve(d, id, c, on);
    const H = [...this.hangs.get(kind === 'start' ? `${id.slice(0, -5)}STOP` : kind === 'trip' ? id.slice(0, -5) : id) ?? []];
    if (system === 'AIR') return on ? 'its controllers hold the temperatures' : 'no control air: springs shut the chilled water and open the steam';
    const lights = (k: string) => { const m = this.lamps(k); return m ? `${m} lights ${this.isLit(k) ? 'burn' : 'are dark'}` : ''; }, own = lights(id);
    if (!H.length) return own ? `its ${own}` : kind === 'valve' || d.label.includes('spare') ? '' : on ? 'live' : 'dead';
    const M = H.filter(u => this.speed.has(u)); if (M.length === 1) return this.machine(M[0], id);
    if (M.length > 1) return `${M.length} machines hang on it, ${M.filter(u => this.runs(u)).length} run`;
    const one = H[0], fed = this.isFed(one), car = this.w.lifts.find(l => !!l.power && H.includes(l.power)); if (car) return `${car.name} ${this.isFed(car.power!) ? 'has its current' : 'is dead: its car, its doors, its lights'}`;   // (v2.22.11)
    if (one.startsWith('FILTER ')) return `the filter's drive is ${fed ? 'live' : 'dead'}`;
    if (one.startsWith('SUMP ')) return !fed ? 'the pump cannot start' : this.pumping().has(`RUN-SUMP-${/^SUMP F/.test(one) ? 'FE50' : one.slice(5)}`) ? 'the pump runs: water in its pit' : 'the pump waits for its float';
    const all = H.reduce((s, k) => s + this.lamps(k), 0); if (all && H.every(k => this.lamps(k))) return `${all} lights ${H.every(k => this.isLit(k)) ? 'burn' : H.some(k => this.isLit(k)) ? 'hang on it, part of them burn' : 'are dark'}`;   // (v2.20.13: one switch, several circuits of lamps)
    return lights(one) || (own ? `its ${own}` : H.length === 1 ? `${one} is ${fed ? 'fed' : 'not fed'}` : on ? 'live' : 'dead');
  }
  private saysValve(d: Door, id: string, c: string[], on: boolean): string {
    const s = this.shares.get(id);
    if (!c.length && s) {
      const L = [...s.loads], has = L.filter(l => this.supplyOf(l) > 0).length, ways = [...s.others].filter(o => this.isOpen(o)).length, many = L.length > 1, [name, fed] = loadOf(L[0]), one = many ? `${L.length} coils and lines` : name;
      if (!has) return `${one} ${many ? 'are' : 'is'} cut off: ${!on && !ways ? 'every valve to it' : 'a valve before it'} is shut`;
      if (has < L.length) return `${one} hang on it, ${L.length - has} cut off`;
      return `${one} ${many ? 'have' : 'has'} ${fed}${!on ? ' by its other valve' : ways ? ', by its other valve too' : ' by this valve alone'}`;
    }
    if (!c.length) return d.plant!.normal ? 'what it feeds is fed another way too' : '';
    const has = c.filter(l => this.supplyOf(l) > 0).length, [one, fed] = loadOf(c[0]);
    if (c.length === 1) return one + (has ? ` has ${fed}` : ' is cut off');
    return `${c.length} coils and lines hang on it, ${has === c.length ? 'all fed' : `${c.length - has} cut off`}`;
  }
}
