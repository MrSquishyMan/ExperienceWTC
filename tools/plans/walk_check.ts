// Walk check (v2.6.7, RULES 134): the player's own code walks every way of B2 (the nine pit stairs, the corridor's and the passage's ramps, the pump
// room's step) and the 16 / 17 shaft's iron stair, up and down.  A walk passes when the body ends at the height expected without a jump over 1'-3".
// usage: npx esbuild tools/plans/walk_check.ts --bundle --platform=node --format=esm --outfile=/tmp/walk_check.mjs --loader:.json=json && node /tmp/walk_check.mjs
import { buildSite } from '../../src/scenes/site';
import { Player } from '../../src/engine/player';
const w = buildSite().world;
const cam = { position: { set() { /* */ } }, rotation: { set() { /* */ } } } as never;
const inp = { keys: new Set<string>(), pressed: new Set<string>(), lookDX: 0, lookDY: 0, moveX: 0, moveY: 0 };
const pl = new Player(w, cam) as unknown as { p: number[]; yaw: number; vy: number; god: boolean; update(dt: number, i: unknown): void };
const YAW: Record<string, number> = { e: -Math.PI / 2, w: Math.PI / 2, n: 0, s: Math.PI };
let bad = 0;
// ONLY=regex walks only the ways named
const ONLY = new RegExp(process.env.ONLY ?? '.');
/** from (x, El, z) toward `dir` until `dist` ft are covered (or 12 s): the height there */
function walk(name: string, x: number, el: number, z: number, dir: string, dist: number, want: number) {
  if (!ONLY.test(name)) return;
  pl.p = [x, el - 302, z]; pl.yaw = YAW[dir]; pl.vy = 0; pl.god = false; inp.keys.clear();
  for (let k = 0; k < 30; k++) pl.update(1 / 60, inp);
  inp.keys.add('KeyW'); let jump = 0, y = pl.p[1], t = 0; const x0 = pl.p[0], z0 = pl.p[2];
  while (t < 1200 && Math.hypot(pl.p[0] - x0, pl.p[2] - z0) < dist) { pl.update(1 / 60, inp); jump = Math.max(jump, Math.abs(pl.p[1] - y)); y = pl.p[1]; t++; }
  const got = pl.p[1] + 302, ok = Math.abs(got - want) < 0.06 && jump < 1.26 && t < 1200; if (!ok) bad++;
  console.log(ok ? 'ok  ' : 'FAIL', name, `to El ${got.toFixed(2)} (want ${want}), moved ${Math.hypot(pl.p[0] - x0, pl.p[2] - z0).toFixed(1)} ft, largest step ${(jump * 12).toFixed(1)}"`);
}
// [column, its face on the stair's side, the way down, the row's z]
const S: [string, number, number, number][] = [['502', -46.583, -1, -40.6], ['503', -25.583, -1, -40.6], ['505', 5.167, 1, -40.6], ['506', 25.667, 1, -40.6], ['507', 46.583, 1, -40.6],
  ['1002', -46.583, -1, 40.6], ['1003', -25.583, -1, 40.6], ['1006', 25.583, 1, 40.6], ['1007', 46.583, 1, 40.6]];
for (const [c, f, d, z] of S) {
  walk(`pit stair at ${c}, down`, f + d * 2, 284.1, z, d > 0 ? 'e' : 'w', 8, 281);
  walk(`pit stair at ${c}, up`, f + d * 10, 281.1, z, d > 0 ? 'w' : 'e', 8, 284);
}
walk('corridor ramp, up', 0, 284.1, -76, 'n', 21, 284.5); walk('corridor ramp, down', 0, 284.6, -98.5, 's', 24, 284);
walk('passage ramp, down', 5, 284.6, -98.5, 'e', 18, 284); walk('passage ramp, up', 24, 284.1, -98.5, 'w', 18, 284.5);
walk('pump room, down its 2" step', 57, 284.1, -80, 'e', 8, 283.8333); walk('pump room, up its 2" step', 65, 284, -80, 'w', 8, 284);
walk('16 / 17 iron stair, up', -14, 264.5, -36.67, 'w', 8.6, 274); walk('16 / 17 iron stair, down', -22.2, 274.1, -36.67, 'e', 8, 264);
walk('the grating, on to B3\'s floor', -10, 274.1, -30, 's', 10, 274);
// B5's roofs (v2.6.8): the three iron stairs, and a lean on the rails (the body stays on the roof)
walk('B5 stair by 445, up', -97.5, 249.6, -17.9, 'e', 9, 255.5); walk('B5 stair by 445, down', -89, 255.6, -17.9, 'w', 8.5, 249.5);
walk('B5 stair by 908, up', 72, 250.6, 29.9, 'w', 8, 254.5); walk('B5 stair by 908, down', 64, 254.6, 29.9, 'e', 8, 250.5);
walk('B5 stair by 608, up', 72, 252.6, -29.95, 'w', 8, 254.5); walk('B5 stair by 608, down', 64, 254.6, -29.95, 'e', 8, 252.5);
// the ladders (v2.6.9): E takes hold from in front of them, W / S climb, the body is put off at the end it was going to; then it walks on
function climb(name: string, x: number, el: number, z: number, look: string, key: 'KeyW' | 'KeyS', want: number, on: string) {
  if (!ONLY.test(name)) return;
  pl.p = [x, el - 302, z]; pl.yaw = YAW[look]; pl.vy = 0; pl.god = false; inp.keys.clear();
  for (let k = 0; k < 30; k++) pl.update(1 / 60, inp);
  const took = (pl as unknown as { useLadder(): boolean }).useLadder(), P = pl as unknown as { ladder: unknown; mv: unknown };
  inp.keys.add(key); let t = 0; const a: number[] = []; const x0 = pl.p[0], z0 = pl.p[2];
  while (t < 600 && (P.ladder || P.mv)) { pl.update(1 / 60, inp); t++; if (t > 20 && P.ladder) a.push(Math.hypot(pl.p[0] - x0, pl.p[2] - z0)); }
  inp.keys.clear(); for (let k = 0; k < 40; k++) pl.update(1 / 60, inp);
  const straight = a.length ? Math.max(...a) - Math.min(...a) : 9, got = pl.p[1] + 302, p1 = [...pl.p];
  pl.yaw = YAW[on]; inp.keys.add('KeyW'); for (let k = 0; k < 60; k++) pl.update(1 / 60, inp); inp.keys.clear();
  const away = Math.hypot(pl.p[0] - p1[0], pl.p[2] - p1[2]);
  const ok = took && t < 600 && Math.abs(got - want) < 0.1 && straight < 0.01 && away > 1.5; if (!ok) bad++;
  console.log(ok ? 'ok  ' : 'FAIL', name, `${took ? '' : 'NOT TAKEN; '}to El ${got.toFixed(2)} (want ${want}) in ${(t / 60).toFixed(1)} s, level drift ${straight.toFixed(3)} ft, then walks on ${away.toFixed(1)} ft`);
}
climb('gooseneck ladder north, up', 0, 242.1, -47.6, 's', 'KeyW', 255.5, 's'); climb('gooseneck ladder north, down', 0, 255.6, -41.2, 'n', 'KeyS', 242, 'n');
climb('gooseneck ladder south-east, up', 86, 242.1, 30, 'w', 'KeyW', 250.5, 'w'); climb('gooseneck ladder south-east, down', 79, 250.6, 30, 'e', 'KeyS', 242, 'e');
climb('condensate pit ladder north, down', 18.05, 242.1, -94.4, 's', 'KeyS', 236.4167, 's'); climb('condensate pit ladder north, up', 18.05, 236.5, -89.5, 'n', 'KeyW', 242, 'n');
climb('condensate pit ladder south, down', -5.02, 242.1, 79.5, 's', 'KeyS', 236.4167, 's'); climb('condensate pit ladder south, up', -5.02, 236.5, 84.4, 'n', 'KeyW', 242, 'n');
walk('over the north trench cover', 5, 242.1, -81, 's', 8, 242); walk('along the south trench cover', -30, 242.1, 77.2, 'w', 20, 242); walk('over the old encasements', -40, 242.1, -33, 'e', 12, 242);
function lean(name: string, x: number, el: number, z: number, dir: string) {
  if (!ONLY.test(name)) return;
  pl.p = [x, el - 302, z]; pl.yaw = YAW[dir]; pl.vy = 0; pl.god = false; inp.keys.clear(); inp.keys.add('KeyW');
  for (let t = 0; t < 240; t++) pl.update(1 / 60, inp);
  const ok = Math.abs(pl.p[1] + 302 - el) < 1.4; if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', name, `stays at El ${(pl.p[1] + 302).toFixed(2)}`);
}
lean('rail, main roof north', -35, 255.5, -39, 'n'); lean('rail, main roof south', -35, 255.5, 39, 's'); lean('rail, main roof east', 36, 255.5, -10, 'e');
lean('rail, main roof west', -88, 255.5, 5, 'w'); lean('rail, NE roof east', 86, 252.5, -33, 'e'); lean('rail, SE roof north', 74, 250.5, 30.5, 'n'); lean('rail, west strip', -94, 249.5, -60, 'e');
lean('curb rail, B6 north pit', 4, 242, -88, 'e'); lean('curb rail, B4 NW shaft', -94, 264, -30, 'e');
console.log(bad ? `${bad} FAILED` : 'every way walks');
