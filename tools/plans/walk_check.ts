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
/** from (x, El, z) toward `dir` until `dist` ft are covered (or 12 s): the height there */
function walk(name: string, x: number, el: number, z: number, dir: string, dist: number, want: number) {
  pl.p = [x, el - 302, z]; pl.yaw = YAW[dir]; pl.vy = 0; pl.god = false; inp.keys.clear();
  for (let k = 0; k < 30; k++) pl.update(1 / 60, inp);
  inp.keys.add('KeyW'); let jump = 0, y = pl.p[1], t = 0; const x0 = pl.p[0], z0 = pl.p[2];
  while (t < 720 && Math.hypot(pl.p[0] - x0, pl.p[2] - z0) < dist) { pl.update(1 / 60, inp); jump = Math.max(jump, Math.abs(pl.p[1] - y)); y = pl.p[1]; t++; }
  const got = pl.p[1] + 302, ok = Math.abs(got - want) < 0.06 && jump < 1.26 && t < 720; if (!ok) bad++;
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
walk('16 / 17 iron stair, up', -12.5, 264.5, -36.67, 'w', 10.2, 274); walk('16 / 17 iron stair, down', -22.2, 274.1, -36.67, 'e', 9.5, 264);
walk('the grating, on to B3\'s floor', -10, 274.1, -30, 's', 10, 274);
console.log(bad ? `${bad} FAILED` : 'every way walks');
