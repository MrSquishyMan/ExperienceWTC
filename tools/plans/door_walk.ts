// Door walk (v2.15.1, RULES 85, 134): the player's own code at every door: shut it stops the body from both sides; open it lets it through both ways, over its curb or sill.
// usage: npx esbuild tools/plans/door_walk.ts --bundle --platform=node --format=esm --outfile=<tmp>/door_walk.mjs --loader:.json=json && node --max-old-space-size=8192 <tmp>/door_walk.mjs
import { buildSite } from '../../src/scenes/site';
import { Player } from '../../src/engine/player';
import { lockOf, placeDoor, stepDoor, useDoor, CLOSER } from '../../src/gen/door';
import data from '../../data/tower_a/b6_walls.json';
import b4 from '../../data/tower_a/b4_walls.json';   // (v2.20.1)
// ONLY=<regex>: the doors told by `level name`, B6 or B4
const w = buildSite({ faces: false }).world, cam = { position: { set() { /* */ } }, rotation: { set() { /* */ } } } as never;
const inp = { keys: new Set<string>(), pressed: new Set<string>(), lookDX: 0, lookDY: 0, moveX: 0, moveY: 0 };
const pl = new Player(w, cam) as unknown as { p: number[]; yaw: number; vy: number; god: boolean; update(dt: number, i: unknown): void };
type D = { h: number; name: string; axis: string; n: number[]; m: number; base: number; curb: number; leaves: number };
let bad = 0, k = 0;
for (const [level, d] of [...(data as unknown as { doors: D[] }).doors.map(d => ['B6', d] as const), ...(b4 as unknown as { doors: D[] }).doors.map(d => ['B4', d] as const)]) {
  const mine = w.doors.slice(k, k + d.leaves); k += d.leaves; if (process.env.ONLY && !new RegExp(process.env.ONLY).test(`${level} ${d.name}`)) continue;
  // (a 4'-0" door is gone through crouched; B5's door north of Stair J-4 opens over the slab 11 ft below: the body drops on its north side, never out of the model)
  const low = d.h < 5, drop = d.base > 250 && d.axis === 'x' && d.m > 60, mid = (d.n[0] + d.n[1]) / 2, said: string[] = []; let ok = true;
  // (v2.20.3: B4's three doors to the sub-grade, not built, nothing stands outside: tried from inside alone; through the open door it goes, and falls)
  const hoard = level === 'B4' && /^(the elevator lobby|the space north|the refrigeration)/.test(d.name), inside = d.name.startsWith('the refrigeration') ? -1 : 1;
  for (const open of [0, 1]) {
    for (const q of mine) { q.open = q.target = open; placeDoor(q, (id, c, yaw) => w.moveSolid(id, c, yaw)); }
    for (const s of hoard ? [inside] : [-1, 1]) {                                          // from the side s, toward the other
      const at = mid + s * 3.2, u = d.m; pl.p = d.axis === 'x' ? [u, d.base - 302 + 0.05, at] : [at, d.base - 302 + 0.05, u]; pl.vy = 0; pl.god = false; inp.keys.clear(); if (low) inp.keys.add('KeyC');
      pl.yaw = d.axis === 'x' ? (s > 0 ? 0 : Math.PI) : (s > 0 ? Math.PI / 2 : -Math.PI / 2);
      for (let i = 0; i < 60; i++) pl.update(1 / 60, inp);
      const from = pl.p[1] + 302; inp.keys.add('KeyW'); for (let i = 0; i < 150; i++) pl.update(1 / 60, inp); inp.keys.delete('KeyW'); for (let i = 0; i < 90; i++) pl.update(1 / 60, inp);
      const now = ((d.axis === 'x' ? pl.p[2] : pl.p[0]) - mid) * s, through = now < -1.2, held = now > 0.3;
      if (open ? (hoard ? !through : !through && !(drop && s < 0)) : !held) ok = false; if (!hoard && pl.p[1] + 302 < d.base - 13) ok = false;
      said.push(`${open ? 'open' : 'shut'} from ${s < 0 ? '-' : '+'}: ${through ? 'through' : held ? 'held' : 'STUCK IN IT'} (${now.toFixed(1)} ft, El ${from.toFixed(1)} -> ${(pl.p[1] + 302).toFixed(1)})`);
    }
  }
  for (const q of mine) { q.open = q.target = 0; placeDoor(q, (id, c, yaw) => w.moveSolid(id, c, yaw)); }
  if (!ok) bad++;
  console.log(ok ? 'ok  ' : 'FAIL', `${d.name}, El ${d.base}, ${d.axis} ${d.m}:`, said.join('; '));
}
// v2.15.4: the closers: opened, a door stands 3 s and shuts; it waits for a body in its way; one without a closer stays open
{
  const run = (d: (typeof w.doors)[number], s: number, body: [number, number, number] | null) => { for (let i = 0; i < s * 60; i++) for (const q of d.mate ? [d, d.mate] : [d]) stepDoor(q, 1 / 60, body); };
  let wrong = 0, shuts = 0, stays = 0; const shutIn: string[] = [];
  for (const d of w.doors.filter(d => !d.valve && !d.lift)) {
    const open = 1 / 0.9, near: [number, number, number] = [d.hinge[0], d.hinge[1], d.hinge[2]];
    // (v2.20.8, the user: the stairs' doors locked to the stair's side on the floors of no re-entry, the bar always free, no cylinder on its side)
    const k = lockOf(d), by = (s: number) => k!.at.map((v, j) => v + s * k!.out[j] * 2) as [number, number, number], out = d.keyed ? by(-1) : undefined; if (k?.door.lock!.bar && k.back) { wrong++; console.log('FAIL a cylinder on the bar\'s side', d.label); }
    if (d.keyed) { shutIn.push(`${d.label} El ${(d.hinge[1] + 302).toFixed(0)}`); useDoor(d, by(1)); if (d.target) { wrong++; console.log('FAIL locked, it opens by its knob', d.label); d.target = 0; } }
    useDoor(d, out); run(d, open + CLOSER - 0.3, null); let ok = d.open === 1;
    run(d, 3, near); ok &&= d.open === 1; run(d, 0.6, null);                               // (somebody in its way: it waits)
    if (d.closer) { const half = d.open; ok &&= half < 1 && half > 0; run(d, 1, near); ok &&= d.open === half; run(d, 2, null); ok &&= d.open === 0; shuts++; }
    else { run(d, 20, null); ok &&= d.open === 1; useDoor(d); run(d, 3, null); ok &&= d.open === 0; stays++; }
    if (!ok) { wrong++; console.log('FAIL closer', d.label, d.open); }
  }
  if (wrong) bad++; else console.log(`ok   closers: ${shuts} leaves shut by themselves after ${CLOSER} s and wait for a body in the way; ${stays} without one stay open\nok   ${shutIn.length} locked to the stair's side, free by the bar: ${shutIn.join(', ')}`);
}
console.log(bad ? `${bad} FAILED` : 'all doors ok'); process.exitCode = bad ? 1 : 0;
