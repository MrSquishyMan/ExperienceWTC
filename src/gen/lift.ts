// An elevator's controls and what they do (v2.16.0): one set of rules for the page and for the game (unreal/WTC1/Source/WTC1/WTCLift.cpp follows this file line by line; qa: tools/plans/lift_check.ts).
//   After Manual No. 20 (The Elevator System): pp. 2-7 to 2-9, 2-22 to 2-24 (automatic, attendant, independent service), 4-1 to 4-5 (firemen's emergency service).
//   v2.19.13 (the user: "allow me to use all the floor buttons now and inspection mode"): the car goes to every floor it serves, B6 to 108 (B5 and 8 have no door); the hoistway door is built at B6 alone: elsewhere
//   the car's own opens.
import type { V3 } from '../core/math';
import type { Solid, World } from '../world/world';
import type { Door } from './door';

/** at, out: its middle and the way it faces; r: how near the look must come (feet); parts: what moves when it is used */
export interface Control { id: string; label: string; at: V3; out: V3; r: number; parts: Solid[];
  /** v2.19.1: it swings about a hinge: a point of it, its axis, how far (radians); how far a button goes in (inches); the cord from a fixed end a to b, which goes with it */
  swing?: { pivot: V3; axis: V3; angle: number }; way?: number; cord?: { parts: Solid[]; a: V3; b: V3 };
  /** v2.19.13: it sits on a panel that swings: goes with that one (its id) */ rides?: string;
  /** it can be used from both sides; from how far (feet; 5 else); how it goes with the hoistway door's leaf as that opens; where the body climbs through: below, in the opening, above */
  both?: boolean; far?: number; slide?: V3; way3?: [V3, V3, V3] }
export interface Lift {
  /** v2.21.10: its pieces' tag without a car's or a door's part ('elev:fe50'); how fast it goes (ft a second; else TRAVEL.fast); the switch or breaker its machine hangs on (src/world/plant.ts), and is that shut now */
  tag: string; fast?: number; power?: string; dead?: boolean; /** v2.22.11: a hydraulic elevator's valves by their names in the plant: the shutoff in its oil line (shut: the car stands), the manual lowering valve (open: it sinks, with current or without); how they stand now */ oil?: string; lower?: string; shutoff?: boolean; sinks?: boolean; /** what its car's light hangs on, and is that off now; where its pump stands: heard there as it goes up, its valve as it goes down (a hydraulic elevator) */ lights?: string; dark?: boolean; pump?: V3;
  name: string; controls: Control[]; doors: Door[];
  /** v2.20.3: its entrances over B6 (`doors` is B6's, with the car's own leaves): the floor's place in `floors`, its hoistway doors; its buttons and keyholes are the controls `hall@2`, `halld@2`, `hkey@2`, `hin@2` */
  landings: { floor: number; doors: Door[] }[];
  /** v2.19.13: the floors it passes, from the lowest up: what the read-outs say, how high over B6 (ft), does it stop there */
  floors: Floor[];
  /** what lights up, by what it tells */
  glow: Record<string, Solid[]>;
  /** v2.19.1: what turns as the car goes: about a point of its axis, right-handed as the car goes up, its rope r from it (feet) */
  spins: { parts: Solid[]; at: V3; axis: V3; r: number; /** v2.21.10: only as the car goes up (a hydraulic elevator's pump) */ up?: boolean }[];
  /** v2.20.18: its counterweight, as it hangs with the car at its highest floor (where its compensating ropes leave their wheel, its foot, where its hoist ropes start, world y); it goes up as the car goes down; seen under `top`, as far as the shaft is built.  In a world of its own: the game's */
  weight?: { w: World; low: number; foot: number; head: number; top: number };
  /** its lamps' circuit */
  circuit: string;
  state: LiftState;
}
export interface Floor { n: string; y: number; stop: boolean }
export interface LiftState {
  /** v2.19.13: the floors called in the car or, B6, from its lobby (b6), by their places in `floors`; the way it goes (+1, -1); the car's door open away from B6; the firemen's panel swung open */
  calls: number[]; dir: number; cab: boolean; fpanel: boolean;
  /** switches: off / on; the fan's speed 1 .. 3 */
  light: boolean; fan: boolean; speed: number; stop: boolean; insp: boolean; ind: boolean; att: boolean; gen: boolean; ann: boolean; recall: boolean; fire: boolean; limit: boolean; phone: boolean;
  /** v2.19.1: on the car's roof: its inspection switch (on: the roof's UP and DOWN alone move the car), its STOP; the emergency exit in the ceiling, open; the hoistway door opened with its key */
  tinsp: boolean; tstop: boolean; hatch: boolean; key: boolean;
  /** v2.20.3: the landing (its place in `floors`) whose door the key has opened; the way asked for by the last hall button over B6 (+1, -1, 0 none): its lantern shows it */
  keyAt: number; want: number;
  /** the button held down now ('' none) */
  held: string;
  /** the call for B6, registered until the door stands open; the lantern, lit from the call till the door is shut again */
  b6: boolean; lantern: boolean;
  /** the seconds the door has stood open */
  open: number;
  /** v2.18.4: how far it stands over B6 (ft), and how fast it goes (ft a second, up): on inspection, held by UP or DOWN */
  pos: number; vel: number;
  /** what sounds: the alarm bell under the car; one stroke of the arrival bell, or of the buzzer (told once, by its count) */
  chimes: number; buzzes: number;
  /** v2.20.7 (the user: "elevator doors dont ding each time they open, they ding when arriving at a floor"): the car has gone since its doors last opened */
  went: boolean;
}
export const atRest = (): LiftState => ({ calls: [], dir: 1, cab: false, fpanel: false, light: true, fan: true, speed: 2, stop: false, insp: false, ind: false, att: false, gen: true, ann: true, recall: false, fire: false, limit: false, phone: false, tinsp: false, tstop: false, hatch: false, key: false, keyAt: 0, want: 0, held: '', b6: false, lantern: false, open: 0, pos: 0, vel: 0, chimes: 0, buzzes: 0, went: false });

/** how a control moves: a button is pushed in, a switch's lever tips over, a key turns, the telephone is lifted off, a mushroom head stays in */
const moveOf1 = (id: string): 'push' | 'tip' | 'turn' | 'lift' | 'swing' | 'none' => HELD.has(id) || id === 'hall' || id === 'halld' || /^f(B?\d+)$/.test(id) || id === 'b6' || id === 'stop' || id === 'tstop' ? 'push' : id === 'hatch' || id === 'fpanel' ? 'swing' : id === 'hkey' || id === 'hin' || id === 'climb' ? 'none' : id === 'phone' ? 'lift' : ['att', 'gen', 'fire', 'limit', 'speed'].includes(id) ? 'turn' : 'tip';

export const moveOf = (id: string) => moveOf1(id.split('@')[0]);
/** v2.20.3: a control at a landing (`hall@2`): what it is, its floor's place in `floors` (B6: 0); one in the car or on it: null */
export const landingOf = (id: string): { is: string; at: number } | null => { const m = /^(halld?|hkey|hin)(?:@(\d+))?$/.exec(id); return m && { is: m[1], at: +(m[2] ?? 0) }; };
/** the hoistway doors of a landing (B6's have the car's leaves with them) */
export const pairAt = (l: Lift, floor: number): Door[] => floor ? l.landings.find(q => q.floor === floor)?.doors ?? [] : l.doors;

/** v2.18.4: on inspection it goes as long as UP or DOWN is held, at 75 ft a minute (codes: no more than 150; ASSUMED), its door shut; from B6 to its highest floor, and with the limits bypassed 6" past either end.
 *  v2.19.13: in service 1200 ft a minute (L-A-14), gathering speed at 4 ft/s2 (ASSUMED); with no call it stands where it is; off inspection between two floors it goes to the nearest */
export const TRAVEL = { v: 1.25, acc: 1.6, over: 0.5, fast: 20, gain: 4, /** v2.22.11: the manual lowering valve open: 20 ft a minute (ASSUMED) */ sink: 1 / 3 };
/** v2.19.1: how far the hoistway door is opened with its key: its keyhole and the release behind it stay in sight */
export const KEYED = 0.88;
/** automatic service: how long the door stands open (the manual, p. 2-9: "door opening times are adjustable": ASSUMED) */
export const DWELL = 6;
/** buttons that act as long as they are held down */
export const HELD = new Set(['open', 'close', 'call', 'up', 'down', 'nonstop', 'tup', 'tdown']);
const SWITCH = ['light', 'fan', 'insp', 'ind', 'att', 'gen', 'ann', 'recall', 'fire', 'limit', 'phone', 'tinsp', 'tstop', 'hatch', 'fpanel'] as const;
type Switch = (typeof SWITCH)[number];

export const bell = (s: LiftState) => s.stop || s.held === 'call';
/** v2.19.1: nothing moves: a STOP is pushed in, the car's or its roof's; it goes by inspection, from the roof if the roof's switch is on, else from the car: +1 up, -1 down */
export const halted = (l: Lift) => l.state.stop || l.state.tstop || !!l.dead;
const inspecting = (s: LiftState) => s.insp || s.tinsp;
const asked = (s: LiftState) => { const [u, d] = s.tinsp ? ['tup', 'tdown'] : ['up', 'down']; return s.held === u ? 1 : s.held === d ? -1 : 0; };
/** hall calls are answered in automatic service, and by an attendant who does not hold NONSTOP */
const answers = (s: LiftState) => !s.fire && !s.ind && !inspecting(s) && !s.key && s.gen && !s.recall && s.held !== 'nonstop';

/** the floor it stands at (its place in `floors`), or the one it is nearest to: what the read-outs say: they tick at every floor it passes */
export const nearestFloor = (l: Lift): number => { let k = 0; l.floors.forEach((f, i) => { if (Math.abs(f.y - l.state.pos) < Math.abs(l.floors[k].y - l.state.pos)) k = i; }); return k; };
const standsAt = (l: Lift): number => { const k = nearestFloor(l); return l.floors[k].stop && Math.abs(l.floors[k].y - l.state.pos) < 0.02 && !l.state.vel ? k : -1; };
/** v2.20.16 (the user: "i can't open hoistway doors in inspection mode which is kinda important"): how far off a landing the car's door still takes the hoistway's along on inspection (its vane between that one's rollers: ASSUMED 9") */
export const ZONE = 0.75;
const landed = (l: Lift): number => { if (!inspecting(l.state)) return standsAt(l); const k = nearestFloor(l); return l.floors[k].stop && Math.abs(l.floors[k].y - l.state.pos) <= ZONE && !l.state.vel ? k : -1; };
/** told to open or shut; no door of its own accord moves while STOP is pushed in.  In service it opens at its floors; on inspection wherever the car stands (v2.19.13, the user), the car's own door alone: away from a
 *  landing the hoistway's stays locked */
function tell(l: Lift, open: boolean) { const s = l.state, k = standsAt(l), q = l.doors[0]; if (s.key || open && (s.vel || k < 0 && !inspecting(s))) return;
  if (open && q.open === 0) { s.cab = landed(l) !== 0; for (const d of l.doors) d.cab = s.cab; }
  s.open = 0; for (const d of l.doors) d.target = open ? 1 : 0; if (open && q.open < 1) { if (s.went && !inspecting(s)) s.chimes++; s.went = false; s.lantern = true; } }
/** a floor called in the car */
function call(l: Lift, k: number) { const s = l.state; if (inspecting(s) || !s.gen || !l.floors[k]?.stop) return; if (standsAt(l) === k) { tell(l, true); return; } if (!s.calls.includes(k)) s.calls.push(k); s.open = Math.max(s.open, DWELL - 2); }

/** a control is pressed, or a switch turned */
export function press(l: Lift, id: string) {
  const s = l.state;
  if (HELD.has(id)) s.held = id;
  const here = landingOf(id);
  if (here && here.is[1] !== 'a') {   // (v2.19.1: the hoistway door's key: its two leaves alone, the car's stay shut; the car stands still as long as they are open; v2.20.3: one landing's at a time; v2.20.16: on inspection from the open car too, by the release on its back)
    const P = pairAt(l, here.at); if (s.key) { if (s.keyAt === here.at) for (const q of P) q.target = 0; } else if ((l.doors[0].open === 0 || inspecting(s) && here.at && s.cab) && P[0]?.open === 0) { s.key = true; s.keyAt = here.at; for (const q of P) { q.only = true; q.hold = false; q.target = KEYED; } } return; }
  if (here) { if (s.att && s.ann && !s.fire && !l.dead) s.buzzes++; if (answers(s) && !halted(l)) { if (here.at) { s.want = here.is === 'hall' ? 1 : -1; call(l, here.at); } else { s.b6 = true; if (Math.abs(s.pos) < 0.02) tell(l, true); } } return; }
  if (id === 'stop') { s.stop = !s.stop; return; }              // (push to stop, pull to run)
  if (id === 'speed') { s.speed = s.speed % 3 + 1; return; }
  if ((SWITCH as readonly string[]).includes(id)) {
    const k = id as Switch; s[k] = !s[k];
    if (k === 'gen' && !l.dead) tell(l, s.gen);                              // (p. 2-12: STOP shuts the door and stops the generator, START opens it and puts the car back in service)
    return;
  }
  if (halted(l)) return;
  if (/^fB?\d/.test(id)) { call(l, l.floors.findIndex(f => f.n === id.slice(1))); return; }
  if (id === 'b6' && !(inspecting(s) && s.pos) && !s.key) { s.b6 = true; if (s.pos) s.open = Math.max(s.open, DWELL - 2); }
  if (id === 'open' || id === 'b6' && Math.abs(s.pos) < 0.02) tell(l, true);
  if (id === 'close' || (id === 'up' || id === 'down') && (s.att || s.fire || s.ind || s.insp) || (id === 'tup' || id === 'tdown') && s.tinsp) tell(l, false);
}
/** the button is let go */
export function release(l: Lift) {
  const s = l.state, was = s.held, q = l.doors[0].open; s.held = ''; if (halted(l)) return;
  if (was === 'open' && s.fire && q < 1) tell(l, false);          // (p. 4-1: the fireman holds OPEN until the door is fully open)
  if ((was === 'up' || was === 'down') && s.att && !s.vel && (q > 0 || !s.b6 && !s.calls.length)) tell(l, true);   // (p. 2-24: let go before the car starts, the door opens again)
}
/** one step; inWay: somebody is in the doorway; travels: the car can go (the page's stands) */
export function stepLift(l: Lift, dt: number, inWay: boolean, travels = false) {
  step(l, dt, inWay, travels);
  // (v2.20.3: where the car stands at a landing its vane takes that one's hoistway doors along; the others' stay locked)
  const s = l.state, m = l.doors[0], at = s.cab && !s.key && !s.vel ? landed(l) : -1;
  for (const L of l.landings) { if (s.key && s.keyAt === L.floor) continue; for (const q of L.doors) { q.hold = !!m.hold; q.target = at === L.floor ? m.target : 0; } }
}
function step(l: Lift, dt: number, inWay: boolean, travels: boolean) {
  const s = l.state, d = l.doors[0], shutting = d.target < 0.5 && d.open > 0;
  for (const q of l.doors) q.hold = halted(l) && !s.key;
  // (v2.22.11, the user: "when an elevator is disconnected from its power source it should completely die": no lamp, no bell, no door, and the relays that held its calls fall off; no battery: none is on a sheet or in the manual)
  if (l.dead) { s.calls = []; s.b6 = s.lantern = false; s.want = 0; }
  if (s.key) { const P = pairAt(l, s.keyAt), k = P[0]; if (k.target < 0.5 && k.open > 0 && inWay) for (const q of P) q.target = KEYED; else if (k.open === 0 && k.target < 0.5) { s.key = false; s.keyAt = 0; for (const q of P) q.only = false; } s.vel = 0; return; }
  if (travels && l.sinks && !l.shutoff && d.open === 0 && s.pos > 0) { s.pos = Math.max(0, s.pos - TRAVEL.sink * dt); s.vel = s.pos ? -TRAVEL.sink : 0; s.went = true; return; }      // (the oil let back into its tank by hand)
  if (halted(l)) { s.vel = 0; return; }
  if (travels) travel(l, dt);
  if (shutting && inWay && !s.fire) { tell(l, true); return; }    // (the door's safety shoe and light ray)
  if (d.open === 0 && d.target < 0.5) { if (s.lantern) s.want = 0; s.lantern = false; if (s.cab) { s.cab = false; for (const q of l.doors) q.cab = false; } }
  if (d.open < 1 || d.target < 0.5) return;
  if (!s.cab) s.b6 = false; else { const k = standsAt(l); s.calls = s.calls.filter(c => c !== k); }
  if (inWay || s.held === 'open' || s.fire || s.ind || s.att || inspecting(s) || !s.gen) { s.open = 0; return; }
  s.open += dt; if (s.open >= DWELL) tell(l, false);
}
/** the car's way (v2.18.4; v2.19.13: to every floor called: on the way it goes first, then back) */
function travel(l: Lift, dt: number) {
  if (l.shutoff || l.sinks) { l.state.vel = 0; return; }      // (v2.22.11: no oil comes to its jack, or none stays)
  const s = l.state, d = l.doors[0], shut = d.open === 0 && d.target < 0.5, over = s.limit ? TRAVEL.over : 0, insp = inspecting(s), acc = insp ? TRAVEL.acc : TRAVEL.gain; let to = s.pos, at = -1;
  if (shut && s.gen) {
    if (insp) { const a = asked(s); to = a > 0 ? l.floors.filter(f => f.stop).pop()!.y + over : a < 0 ? -over : s.pos; }
    else {
      const C = [...(s.b6 ? [0] : []), ...s.calls], dir = s.vel ? Math.sign(s.vel) : s.dir, need = s.vel * s.vel / (2 * acc) - 0.05, best = (L: number[]) => L.reduce((m, k) => (m < 0 || Math.abs(l.floors[k].y - s.pos) < Math.abs(l.floors[m].y - s.pos) ? k : m), -1);
      at = best(C.filter(k => (l.floors[k].y - s.pos) * dir >= Math.max(0, need))); if (at < 0) at = best(C); if (at < 0 && standsAt(l) < 0) at = best(l.floors.map((_, k) => k).filter(k => l.floors[k].stop)); if (at >= 0) to = l.floors[at].y;
    }
  }
  const left = to - s.pos, want = Math.abs(left) < 1e-9 ? 0 : Math.sign(left), v = want ? want * Math.min(insp ? TRAVEL.v : l.fast ?? TRAVEL.fast, Math.sqrt(1.7 * acc * Math.abs(left)) + 0.02) : 0;
  s.vel += Math.max(-acc * dt, Math.min(acc * dt, v - s.vel)); if (!shut || insp && !want && Math.abs(s.vel) < 1e-6) s.vel = 0; if (!s.vel) { if (at >= 0 && !want && shut) arrive(l, at); return; }
  s.dir = Math.sign(s.vel); const was = s.pos; s.pos += s.vel * dt; s.went = true;
  if (want && (to - s.pos) * want <= 0 && (to - was) * want >= 0) { s.pos = to; s.vel = 0; if (at >= 0) arrive(l, at); }
}
function arrive(l: Lift, k: number) { const s = l.state; if (!s.calls.includes(k) && !(k === 0 && s.b6)) return; s.calls = s.calls.filter(c => c !== k); tell(l, true); }
/** v2.20.3: the way it goes on from here, as the lantern of a landing over B6 tells it: as was asked there, else to the next call */
const onward = (l: Lift): number => { const s = l.state, C = [...(s.b6 ? [0] : []), ...s.calls], some = (d: number) => C.some(k => (l.floors[k].y - s.pos) * d > 0.02); return s.want || (some(s.dir) ? s.dir : some(-s.dir) ? -s.dir : s.dir); };
/** v2.19.13: the read-outs' three figures of seven bars each (a at the top, on round to f, g in the middle), the last two for two: B6, 44, 108 */
const BARS: Record<string, string> = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', B: 'cdefg' };
/** what lights: each glow group, on or off */
export function lit(l: Lift, name: string): boolean {
  if (l.dead) return false;      // (v2.22.11)
  const s = l.state, bar = /^s(\d)([a-g])$/.exec(name); if (bar) return (BARS[l.floors[nearestFloor(l)].n.padStart(3)[+bar[1]]] ?? '').includes(bar[2]);
  const fl = /^([fud])(B?\d+)$/.exec(name); if (fl) return s.calls.some(k => l.floors[k].n === fl[2] && (fl[1] === 'f' || (l.floors[k].y - s.pos) * (fl[1] === 'u' ? 1 : -1) > 0.02));      // (v2.20.4, Manual No. 20, p. 2-23: the number, and the arrow of the way the car goes to it)
  const lan = /^lan([ud])@(\d+)$/.exec(name); if (lan) return s.lantern && s.cab && standsAt(l) === +lan[2] && onward(l) === (lan[1] === 'u' ? 1 : -1);
  switch (name) {
    case 'b6': return s.b6; case 'b6up': return s.b6 && s.pos < -0.02; case 'b6dn': return s.b6 && s.pos > 0.02; case 'lantern': return s.lantern && !s.cab; case 'up': return s.held === 'up' || s.vel > 0; case 'down': return s.held === 'down' || s.vel < 0; case 'tlamp': return s.tinsp;
    case 'readup': return s.lantern && !s.cab || s.held === 'up' || s.vel > 0; case 'readdown': return s.held === 'down' || s.vel < 0; case 'tubes': return s.light && !l.dark; case 'lanpu': return s.vel > 0; case 'lanpd': return s.vel < 0;
    case 'pfan': return s.fan; case 'plight': return s.light; case 'pann': return s.ann; case 'patt': return s.att; case 'precall': return s.recall; default: return false;
  }
}
/** v2.19.1: can it be used now?  Through the exit one climbs while it is open and the car stands */
export const offered = (l: Lift, c: Control) => c.id !== 'climb' || l.state.hatch && !l.state.vel;
/** what E does there */
export function hintOf(l: Lift, c: Control): string {
  const s = l.state; if (/^fB?\d/.test(c.id)) return inspecting(s) ? `${c.label} (not on inspection)` : c.label;
  const here = landingOf(c.id), mine = s.key && s.keyAt === here?.at;
  switch (here?.is ?? c.id) {
    case 'halld': return 'call the elevator, to go down'; case 'hkey': return mine ? 'shut the hoistway door' : 'open the hoistway door with its key'; case 'hin': return mine ? 'shut the hoistway door' : "release the hoistway door's lock and push it open"; case 'climb': return 'climb through the emergency exit'; case 'fpanel': return s.fpanel ? "shut the firemen's panel" : "swing the firemen's panel open"; case 'hatch': return s.hatch ? 'shut the emergency exit' : 'open the emergency exit';
    case 'tinsp': return s.tinsp ? 'back to normal service' : 'inspection from the roof'; case 'tstop': return s.tstop ? 'pull to run' : 'push to stop'; case 'tup': return s.tinsp ? 'up (hold)' : 'up: set the switch to INSPECTION first'; case 'tdown': return s.tinsp ? 'down (hold)' : 'down: set the switch to INSPECTION first';
    case 'hall': return here!.at ? 'call the elevator, to go up' : 'call the elevator'; case 'b6': return c.label; case 'stop': return s.stop ? 'pull to run' : 'push to stop'; case 'speed': return `fan speed (${s.speed} of 3)`;
    case 'open': return 'open the door (hold)'; case 'close': return 'close the door'; case 'call': return 'emergency call (hold)'; case 'phone': return s.phone ? 'hang up the telephone' : 'lift the telephone';
    case 'up': case 'down': case 'nonstop': return c.label; case 'gen': return s.gen ? 'stop the generator' : 'start the generator'; case 'att': return s.att ? 'automatic service' : 'attendant service';
    default: return `${c.label}: ${(s as unknown as Record<string, boolean>)[c.id] ? 'off' : 'on'}`;
  }
}
