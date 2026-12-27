// An elevator's controls and what they do (v2.16.0): one set of rules for the page and for the game (unreal/WTC1/Source/WTC1/WTCLift.cpp follows this file line by line; qa: tools/plans/lift_check.ts).
//   After Manual No. 20 (The Elevator System): pp. 2-7 to 2-9, 2-22 to 2-24 (automatic, attendant, independent service), 4-1 to 4-5 (firemen's emergency service).
//   The car stands at B6, the only landing built that it serves: the other floors' buttons do nothing yet (the user: "only allow floors that have been built to be traveled to"); every other control works.
import type { V3 } from '../core/math';
import type { Solid } from '../world/world';
import type { Door } from './door';

/** at, out: its middle and the way it faces; r: how near the look must come (feet); parts: what moves when it is used */
export interface Control { id: string; label: string; at: V3; out: V3; r: number; parts: Solid[];
  /** v2.19.1: it swings about a hinge: a point of it, its axis, how far (radians); how far a button goes in (inches); the cord from a fixed end a to b, which goes with it */
  swing?: { pivot: V3; axis: V3; angle: number }; way?: number; cord?: { parts: Solid[]; a: V3; b: V3 };
  /** it can be used from both sides; from how far (feet; 5 else); how it goes with the hoistway door's leaf as that opens; where the body climbs through: below, in the opening, above */
  both?: boolean; far?: number; slide?: V3; way3?: [V3, V3, V3] }
export interface Lift {
  name: string; controls: Control[]; doors: Door[];
  /** what lights up, by what it tells */
  glow: Record<string, Solid[]>;
  /** v2.19.1: what turns as the car goes: about a point of its axis, right-handed as the car goes up, its rope r from it (feet) */
  spins: { parts: Solid[]; at: V3; axis: V3; r: number }[];
  /** its lamps' circuit */
  circuit: string;
  state: LiftState;
}
export interface LiftState {
  /** switches: off / on; the fan's speed 1 .. 3 */
  light: boolean; fan: boolean; speed: number; stop: boolean; insp: boolean; ind: boolean; att: boolean; gen: boolean; ann: boolean; recall: boolean; fire: boolean; limit: boolean; phone: boolean;
  /** v2.19.1: on the car's roof: its inspection switch (on: the roof's UP and DOWN alone move the car), its STOP; the emergency exit in the ceiling, open; the hoistway door opened with its key */
  tinsp: boolean; tstop: boolean; hatch: boolean; key: boolean;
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
}
export const atRest = (): LiftState => ({ light: true, fan: true, speed: 2, stop: false, insp: false, ind: false, att: false, gen: true, ann: true, recall: false, fire: false, limit: false, phone: false, tinsp: false, tstop: false, hatch: false, key: false, held: '', b6: false, lantern: false, open: 0, pos: 0, vel: 0, chimes: 0, buzzes: 0 });

/** how a control moves: a button is pushed in, a switch's lever tips over, a key turns, the telephone is lifted off, a mushroom head stays in */
export const moveOf = (id: string): 'push' | 'tip' | 'turn' | 'lift' | 'swing' | 'none' => HELD.has(id) || id === 'hall' || id === 'b6' || id === 'stop' || id === 'tstop' ? 'push' : id === 'hatch' ? 'swing' : id === 'hkey' || id === 'hin' || id === 'climb' ? 'none' : id === 'phone' ? 'lift' : ['att', 'gen', 'fire', 'limit', 'speed'].includes(id) ? 'turn' : 'tip';

/** v2.18.4: on inspection it goes as long as UP or DOWN is held, at 75 ft a minute (codes: no more than 150; ASSUMED), its door shut; up as far as the shaft is built (its crosshead under El 262.6),
 *  down to B6, and with the limits bypassed 6" past either end.  The floors' buttons wait for their floors (the user).  Off inspection it comes back to B6 by itself */
export const TRAVEL = { v: 1.25, acc: 1.6, top: 7.5, over: 0.5, /** v2.19.1: from the roof it goes no higher than somebody standing there has room for, under El 262.6 */ roof: 5.4 };
/** v2.19.1: how far the hoistway door is opened with its key: its keyhole and the release behind it stay in sight */
export const KEYED = 0.88;
/** automatic service: how long the door stands open (the manual, p. 2-9: "door opening times are adjustable": ASSUMED) */
export const DWELL = 6;
/** buttons that act as long as they are held down */
export const HELD = new Set(['open', 'close', 'call', 'up', 'down', 'nonstop', 'tup', 'tdown']);
const SWITCH = ['light', 'fan', 'insp', 'ind', 'att', 'gen', 'ann', 'recall', 'fire', 'limit', 'phone', 'tinsp', 'tstop', 'hatch'] as const;
type Switch = (typeof SWITCH)[number];

export const bell = (s: LiftState) => s.stop || s.held === 'call';
/** v2.19.1: nothing moves: a STOP is pushed in, the car's or its roof's; it goes by inspection, from the roof if the roof's switch is on, else from the car: +1 up, -1 down */
export const halted = (s: LiftState) => s.stop || s.tstop;
const inspecting = (s: LiftState) => s.insp || s.tinsp;
const asked = (s: LiftState) => { const [u, d] = s.tinsp ? ['tup', 'tdown'] : ['up', 'down']; return s.held === u ? 1 : s.held === d ? -1 : 0; };
/** hall calls are answered in automatic service, and by an attendant who does not hold NONSTOP */
const answers = (s: LiftState) => !s.fire && !s.ind && !inspecting(s) && !s.key && s.gen && !s.recall && s.held !== 'nonstop';

/** told to open or shut; no door of its own accord moves while STOP is pushed in */
function tell(l: Lift, open: boolean) { const s = l.state; if (s.key || open && Math.abs(s.pos) > 0.02) return;   // (away from its landing the doors stay locked)
  s.open = 0; for (const d of l.doors) d.target = open ? 1 : 0; if (open && l.doors[0].open < 1) { if (!s.lantern) s.chimes++; s.lantern = true; } }

/** a control is pressed, or a switch turned */
export function press(l: Lift, id: string) {
  const s = l.state;
  if (HELD.has(id)) s.held = id;
  if (id === 'hkey' || id === 'hin') {   // (v2.19.1: the hoistway door's key: its two leaves alone, the car's stay shut; the car stands still as long as they are open)
    if (s.key) for (const q of l.doors) q.target = 0; else if (l.doors[0].open === 0) { s.key = true; for (const q of l.doors) { q.only = true; q.target = KEYED; } } return; }
  if (id === 'hall') { if (s.att && s.ann && !s.fire) s.buzzes++; if (answers(s) && !halted(s)) { s.b6 = true; tell(l, true); } return; }
  if (id === 'stop') { s.stop = !s.stop; return; }              // (push to stop, pull to run)
  if (id === 'speed') { s.speed = s.speed % 3 + 1; return; }
  if ((SWITCH as readonly string[]).includes(id)) {
    const k = id as Switch; s[k] = !s[k];
    if (k === 'gen') tell(l, s.gen);                              // (p. 2-12: STOP shuts the door and stops the generator, START opens it and puts the car back in service)
    return;
  }
  if (halted(s)) return;
  if (id === 'b6' || id === 'open') { if (id === 'b6' && !(inspecting(s) && s.pos)) s.b6 = true; tell(l, true); }
  if (id === 'close' || (id === 'up' || id === 'down') && (s.att || s.fire || s.ind || s.insp) || (id === 'tup' || id === 'tdown') && s.tinsp) tell(l, false);
}
/** the button is let go */
export function release(l: Lift) {
  const s = l.state, was = s.held, q = l.doors[0].open; s.held = ''; if (halted(s)) return;
  if (was === 'open' && s.fire && q < 1) tell(l, false);          // (p. 4-1: the fireman holds OPEN until the door is fully open)
  if ((was === 'up' || was === 'down') && s.att) tell(l, true);   // (p. 2-24: let go before the car starts, the door opens again; with no floor to go to it never starts)
}
/** one step; inWay: somebody is in the doorway; travels: the car can go (the page's stands) */
export function stepLift(l: Lift, dt: number, inWay: boolean, travels = false) {
  const s = l.state, d = l.doors[0], shutting = d.target < 0.5 && d.open > 0;
  for (const q of l.doors) q.hold = halted(s) && !s.key;
  if (s.key) { if (shutting && inWay) for (const q of l.doors) q.target = KEYED; else if (d.open === 0 && d.target < 0.5) { s.key = false; for (const q of l.doors) q.only = false; } s.vel = 0; return; }
  if (halted(s)) { s.vel = 0; return; }
  if (travels) travel(l, dt);
  if (shutting && inWay && !s.fire) { tell(l, true); return; }    // (the door's safety shoe and light ray)
  if (d.open === 0 && d.target < 0.5) s.lantern = false;
  if (d.open < 1 || d.target < 0.5) return;
  s.b6 = false;
  if (inWay || s.held === 'open' || s.fire || s.ind || s.att || inspecting(s) || !s.gen) { s.open = 0; return; }
  s.open += dt; if (s.open >= DWELL) tell(l, false);
}
/** the car's way (v2.18.4) */
function travel(l: Lift, dt: number) {
  const s = l.state, d = l.doors[0], shut = d.open === 0 && d.target < 0.5, over = s.limit ? TRAVEL.over : 0; let want = 0;
  if (shut && s.gen) want = inspecting(s) ? asked(s) : -Math.sign(s.pos);
  // (it slows down before its end)
  const end = !inspecting(s) ? 0 : want > 0 ? (s.tinsp ? TRAVEL.roof : TRAVEL.top) + over : -over, left = (end - s.pos) * want, v = want && left > 0 ? want * Math.min(TRAVEL.v, Math.sqrt(2 * TRAVEL.acc * left) + 0.02) : 0;
  s.vel += Math.max(-TRAVEL.acc * dt, Math.min(TRAVEL.acc * dt, v - s.vel)); if (!shut) s.vel = 0; if (!s.vel) return;
  const was = s.pos; s.pos += s.vel * dt;
  if (want && (end - s.pos) * want <= 0 && (end - was) * want >= 0) { s.pos = end; s.vel = 0; if (!inspecting(s) && s.b6) tell(l, true); }
}
/** what lights: each glow group, on or off */
export function lit(l: Lift, name: string): boolean {
  const s = l.state;
  switch (name) {
    case 'b6': return s.b6; case 'lantern': return s.lantern; case 'up': return s.held === 'up' || s.vel > 0; case 'down': return s.held === 'down' || s.vel < 0; case 'tlamp': return s.tinsp;
    case 'readup': return s.lantern || s.held === 'up' || s.vel > 0; case 'readdown': return s.held === 'down' || s.vel < 0; case 'floor': case 'seg': return true;
    case 'pfan': return s.fan; case 'plight': return s.light; case 'pann': return s.ann; case 'patt': return s.att; case 'precall': return s.recall; default: return false;
  }
}
/** v2.19.1: can it be used now?  Through the exit one climbs while it is open and the car stands */
export const offered = (l: Lift, c: Control) => c.id !== 'climb' || l.state.hatch && !l.state.vel;
/** what E does there */
export function hintOf(l: Lift, c: Control): string {
  const s = l.state;
  switch (c.id) {
    case 'hkey': return s.key ? 'shut the hoistway door' : 'open the hoistway door with its key'; case 'hin': return s.key ? 'shut the hoistway door' : 'release the hoistway door'; case 'climb': return 'climb through the emergency exit'; case 'hatch': return s.hatch ? 'shut the emergency exit' : 'open the emergency exit';
    case 'tinsp': return s.tinsp ? 'back to normal service' : 'inspection from the roof'; case 'tstop': return s.tstop ? 'pull to run' : 'push to stop'; case 'tup': return s.tinsp ? 'up (hold)' : 'up: set the switch to INSPECTION first'; case 'tdown': return s.tinsp ? 'down (hold)' : 'down: set the switch to INSPECTION first';
    case 'hall': return 'call the elevator'; case 'b6': return 'B6'; case 'stop': return s.stop ? 'pull to run' : 'push to stop'; case 'speed': return `fan speed (${s.speed} of 3)`;
    case 'open': return 'open the door (hold)'; case 'close': return 'close the door'; case 'call': return 'emergency call (hold)'; case 'phone': return s.phone ? 'hang up the telephone' : 'lift the telephone';
    case 'up': case 'down': case 'nonstop': return c.label; case 'gen': return s.gen ? 'stop the generator' : 'start the generator'; case 'att': return s.att ? 'automatic service' : 'attendant service';
    default: return `${c.label}: ${(s as unknown as Record<string, boolean>)[c.id] ? 'off' : 'on'}`;
  }
}
