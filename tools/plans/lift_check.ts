// The elevator's rules tried out (v2.16.0): every control of F.E. 50 as Manual No. 20 has it, in the model itself (src/gen/lift.ts, src/building/fe50.ts); seconds.
//   npx esbuild tools/plans/lift_check.ts --bundle --platform=node --format=esm --loader:.json=json --outfile=... ; node ...
import { World } from '../../src/world/world';
import { buildFe50 } from '../../src/building/fe50';
import { atRest, bell, DWELL, lit, press, release, stepLift, TRAVEL, type LiftState } from '../../src/gen/lift';
import { stepDoor } from '../../src/gen/door';
const w = new World('lift'); buildFe50(w); const l = w.lifts[0]; let bad = 0, n = 0;
const fresh = (o: Partial<LiftState> = {}, open = 0) => { l.state = { ...atRest(), ...o }; for (const d of l.doors) { d.open = d.target = open; d.hold = false; } };
const run = (sec: number, inWay = false) => { for (let t = 0; t < sec; t += 0.02) { stepLift(l, 0.02, inWay, true); for (const d of l.doors) stepDoor(d, 0.02, null); } };
const open = () => l.doors[0].open, ok = (what: string, v: boolean) => { n++; if (!v) { bad++; console.log('FAIL  ', what, JSON.stringify(l.state), open()); } };
const ids = l.controls.map(c => c.id);
ok('21 controls, each once', ids.length === 21 && new Set(ids).size === 21); ok('each has its pieces', l.controls.every(c => c.parts.length > 0)); ok('each glow has its pieces', Object.values(l.glow).every(g => g.length > 0));
ok('no floor but B6 can be called', !ids.some(q => /^\d|^b[1-5]$/.test(q)));
fresh(); ok('at rest: shut, dark lantern, light and fan on', open() === 0 && !lit(l, 'lantern') && l.state.light && l.state.fan && !bell(l.state));
press(l, 'hall'); ok('the hall button: one stroke of the bell, the lantern, the call', l.state.chimes === 1 && lit(l, 'lantern') && l.state.b6); run(1.5); ok('the door opens, the call is answered', open() === 1 && !l.state.b6);
run(DWELL - 1); ok('it stands open', open() === 1); run(3); ok('it shuts by itself', open() === 0); run(0.1); ok('the lantern goes out', !lit(l, 'lantern'));
fresh({}, 1); run(DWELL + 3, true); ok('it waits for whoever is in the doorway', open() === 1);
fresh({}, 1); press(l, 'close'); release(l); run(0.5); const half = open(); ok('CLOSE shuts it', half < 1 && half > 0); run(0.1, true); run(1); ok('somebody in the way: it opens again', open() === 1);
fresh(); press(l, 'open'); run(DWELL + 4); ok('OPEN held keeps it open', open() === 1); release(l); run(DWELL + 2); ok('let go, it shuts', open() === 0);
fresh({ att: true }, 1); run(20); ok('attendant: it stands open', open() === 1); press(l, 'up'); run(0.5); release(l); run(1.5); ok('UP let go early: it opens again', open() === 1);
press(l, 'down'); run(2); ok('DOWN held shuts it, its light on', open() === 0 && lit(l, 'down')); release(l); run(1.5); ok('nowhere to go: it opens again', open() === 1);
fresh({ att: true }); press(l, 'nonstop'); press(l, 'hall'); run(1.5); ok('NONSTOP passes the hall call, the buzzer tells', open() === 0 && l.state.buzzes === 1); release(l); press(l, 'hall'); run(1.5); ok('without it the call is answered', open() === 1);
fresh({ ind: true }); press(l, 'hall'); run(1.5); ok('independent: no hall calls', open() === 0); press(l, 'b6'); run(1.5); ok('but the car\'s own', open() === 1); run(20); ok('and it stays open', open() === 1);
fresh({ fire: true }); press(l, 'hall'); run(1.5); ok('firemen: no hall calls', open() === 0); press(l, 'open'); run(0.5); release(l); run(1.5); ok('OPEN let go early: it shuts again', open() === 0); press(l, 'open'); run(1.5); release(l); run(30); ok('held until open: it stays', open() === 1); press(l, 'close'); release(l); run(1.5, true); ok('CLOSE shuts it, whatever is in the light ray', open() === 0);
fresh({}, 1); press(l, 'close'); run(0.4); press(l, 'stop'); const at = open(); run(3); ok('STOP: the door stays where it is, the bell rings', open() === at && bell(l.state)); press(l, 'open'); run(1); ok('STOP: no button moves it', open() === at); press(l, 'stop'); release(l); run(2); ok('pulled out: it goes on, the bell is quiet', open() === 0 && !bell(l.state));
fresh(); press(l, 'call'); ok('EMERG CALL rings as long as it is held', bell(l.state)); release(l); ok('and no longer', !bell(l.state));
fresh({}, 1); press(l, 'gen'); run(2); ok('generator STOP shuts the door', open() === 0); press(l, 'hall'); run(1.5); ok('and takes the car out of service', open() === 0); press(l, 'gen'); run(1.5); ok('START opens it', open() === 1);
fresh(); for (const [a, b] of [[1, 3], [2, 1], [3, 2]]) { press(l, 'speed'); ok(`the fan\'s speed, turn ${a}`, l.state.speed === b); }
for (const k of ['light', 'fan', 'insp', 'ind', 'att', 'ann', 'recall', 'fire', 'limit', 'phone'] as const) { fresh(); const q = l.state[k]; press(l, k); ok(`${k} turns`, l.state[k] === !q); press(l, k); ok(`${k} turns back`, l.state[k] === q); }
fresh({ limit: true }); press(l, 'b6'); run(1.5); ok('nobody is locked in: OPEN and B6 work whatever the switches say', open() === 1); for (const k of ['insp', 'recall', 'fire', 'ind', 'att'] as const) { fresh({ [k]: true }); press(l, 'open'); run(1.5); ok(`OPEN with ${k} on`, open() === 1); }
// v2.18.4: its travel on inspection
const pos = () => l.state.pos;
fresh(); press(l, 'up'); run(3); release(l); ok('UP does nothing off inspection', pos() === 0);
fresh({ insp: true }, 1); press(l, 'up'); run(1); ok('on inspection UP shuts the door first', pos() === 0 && open() < 0.2); run(3); ok('then it goes up, its arrow lit', pos() > 1 && lit(l, 'up') && lit(l, 'readup')); release(l); run(1.2); const at1 = pos(); run(2); ok('let go it stands', pos() === at1 && l.state.vel === 0 && !lit(l, 'up'));
press(l, 'open'); run(1); ok('away from its landing the door stays locked', open() === 0); release(l); press(l, 'b6'); run(1); ok('B6 does not move it on inspection', pos() === at1 && !l.state.b6);
press(l, 'up'); run(12); ok('it stops where the shaft is built to', pos() === TRAVEL.top); release(l); press(l, 'stop'); press(l, 'down'); run(2); ok('STOP holds it', pos() === TRAVEL.top); release(l); press(l, 'stop'); press(l, 'down'); run(1); press(l, 'stop'); const at2 = pos(); run(1); ok('STOP on the way: it stands at once', pos() === at2 && at2 < TRAVEL.top); press(l, 'stop'); release(l);
press(l, 'limit'); press(l, 'down'); run(12); ok('the limits bypassed: 6" past B6', Math.abs(pos() + TRAVEL.over) < 1e-9); release(l); press(l, 'open'); run(1); ok('and there too the door stays locked', open() === 0); release(l); press(l, 'limit'); press(l, 'up'); run(3); release(l); run(1);
press(l, 'hall'); run(1); ok('no hall call on inspection', !l.state.b6); press(l, 'insp'); press(l, 'hall'); ok('off inspection the hall call is taken', l.state.b6 && open() === 0); run(9); ok('it comes back to B6 by itself and opens', pos() === 0 && open() === 1 && !l.state.b6); run(12); ok('and is in service again', open() === 0);
console.log(bad ? `${bad} of ${n} FAILED` : `ok     the elevator's controls: all ${n} tries as Manual No. 20 has them`); process.exitCode = bad ? 1 : 0;
