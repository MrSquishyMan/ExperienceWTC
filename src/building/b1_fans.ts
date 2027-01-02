// TOWER A: B1's fan room (v2.23.4): the garage's fresh air unit VS SL-1, M-A-12 rev 4 (its plan), M-A-139 rev 6 (its figures):
//   15,000 cfm at 2", fan series 8000, size 8045, one 45" wheel with one inlet, 585 rpm, 10 hp, discharge TAU 30 degrees, clockwise, arrangement 1, 3/8" isolators; a preheat coil of 2 sections, 24 7/8" high, tubes 6'-6", 1 row.
//   Casing E 195.5 - 179, N 191.3 - 184.2, three access doors in its south side; the filters E 187 - 185; the coil E 191.3 - 190.6; the fan west of it, its discharge 66 x 23 west through the outer wall by N 177.
//   "FAI": a masonry opening 4'-0" x 7'-0" with 1/2" wire mesh in the plenum's south wall, E 183 - 179, behind it an automatic louver damper 4'-0" x 7'-0".
//   ASSUMED: the casing's height (8'-0"), the opening's sill 10" up, a roll filter as the other fresh air units have (M-A-140's rows were not read), the pads 4" high, the fan's motor on its south side.
import type { World } from '../world/world';
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import { buildCasing } from '../gen/ahu';
import { buildFan, lowest } from '../gen/fan';
import { Kit } from '../gen/kit';
import { openLater } from '../gen/openings';

const i = (v: number) => v / 12, C = 103.583, FL = yOf(294), PAD = i(4), D = 45 / 12;
/** the casing: its east end, its middle (N), its length; the fan's middle (E), its shaft over the floor */
const E0 = 179, NM = 187.75, LEN = 16.5, HALF = 3.55, ROOF = 8.0, EF = 197.73, YF = PAD + i(5.5) + (lowest(60) + 0.03) * D;
export function buildB1Fans(w: World): string {
  const src = 'VS SL-1, M-A-12 rev 4, M-A-139 rev 6', tag = 'mech:ahu:VS-SL-1', h = 0.56 * D;
  const P = new Kit(w, { o: [0, 0, 0], z: [1, 0, 0], y: [0, 1, 0], d: [0, 0, 1] }, `${src}: its pad (4" high: ASSUMED)`, `${tag}:pad`); P.collide = true;
  const pad = (e0: number, e1: number, n0: number, n1: number, what: string) => P.box(C - e1, FL, C - n1, C - e0, FL + PAD, C - n0, 'concrete', what, 'pad');
  pad(178.8, 195.75, 184.0, 191.5, "the casing's pad"); pad(195.95, 202.0, 182.3, 192.0, "the fan's pad");
  // ---- the casing: the fresh air comes in at its north side, goes west through the filters and the coil to the fan
  const cs = buildCasing(w, { name: 'VS-SL-1', tag, src: `${src}: VS-SL-1`, label: 'VS-SL-1', o: [C - E0, C - NM], a: [-1, 0], b: [0, 1], floor: FL, base: PAD, sides: [{ a: 0, b0: -HALF, b1: HALF }, { a: LEN, b0: -HALF, b1: HALF }], roof: [{ a: 0, y: ROOF }, { a: LEN, y: ROOF }],
    doors: [2.5, 9.0, 14.25].map(at => ({ side: 'b1' as const, at, w: at === 9 ? i(20) : 2, h: at === 9 ? i(45) : 5, foot: i(12.3), flip: at > 10 })), endHoles: [[-h, h, YF - h, YF + h]], pipes: [[0, 1.65], [0, 3.3], [1, 11.7], [1, 11.95], [1, 10.7]], filter: { a0: 6.0, a1: 8.1, kind: 'roll' }, coils: [{ kind: 'preheat', a0: 11.6, a1: 12.3, sections: 2, tube: 6.5, rows: 1, tier: i(24.875) }], stencil: ['VS-SL-1', 'SUB-GRADE GARAGE', 'FRESH AIR'] });
  const K = cs.K, M = 'casing_cream', T = i(2); K.collide = true;
  K.box(-HALF + T, PAD, 0, HALF - T, ROOF, T, M, 'its casing, its east end', 'casing'); for (const b of [-1.2, 1.2]) K.box(b - i(0.1), PAD, -i(1), b + i(0.1), ROOF, 0, M, 'its casing, its east end: an angle up it', 'rib');
  // ---- the intake: the opening in the plenum's wall, its mesh, the damper, the sheet metal between the wall and the casing
  const a0 = 0, a1 = 4, y0 = i(10), y1 = y0 + 7, wall = -(193.1667 - NM), far = -(193.6667 - NM), zc = C - (193.1667 + 193.6667) / 2, at: V3 = [C - E0 - 2, FL + (y0 + y1) / 2, zc], t = i(0.19), FAI = 'the fresh air intake (4\'-0" x 7\'-0")';
  openLater(w, { k: 2, c: at, from: zc - 2.4, to: zc + 0.6, rect: [2, 3.5], on: s => /^arch:b1w:/.test(s.tag) });
  openLater(w, { k: 2, c: [at[0], at[1], C - 191.2], from: C - 191.55, to: C - 190.85, rect: [2 - i(0.3) - T, 3.5 - i(0.3)], on: s => s.tag === `${tag}:casing` });
  const B0 = wall + i(0.02), B1 = -HALF - i(0.02), e0 = a0 + T + i(0.3), e1 = a1 - T - i(0.3);   // (its frame: b across, y up, a along)
  for (const [p, q, r, s] of [[y0, a0 + T, y0 + t, a1 - T], [y1 - t, a0 + T, y1, a1 - T], [y0 + t, a0 + T, y1 - t, a0 + T + t], [y0 + t, a1 - T - t, y1 - t, a1 - T]]) K.box(B0, p, q, B1, r, s, 'galv_sheet', `${FAI}: the sheet metal from the wall to the casing`, 'intake');
  const DM = `${FAI}: its automatic louver damper`, bm = (B0 + B1) / 2, n = 10, dy = (y1 - y0 - 2 * t) / n; void e0; void e1;
  for (const [p, q, r, s] of [[y0 + t, a0 + T + t, y0 + t + i(1.5), a1 - T - t], [y1 - t - i(1.5), a0 + T + t, y1 - t, a1 - T - t], [y0 + t + i(1.5), a0 + T + t, y1 - t - i(1.5), a0 + T + t + i(1.5)], [y0 + t + i(1.5), a1 - T - t - i(1.5), y1 - t - i(1.5), a1 - T - t]]) K.box(bm - i(2.5), p, q, bm + i(2.5), r, s, 'galv_deck', `${DM}, its frame`, 'damper');
  K.collide = false; const s0 = a0 + T + t + i(1.55), s1 = a1 - T - t - i(1.55); for (let k = 0; k < n; k++) { const y = y0 + t + i(1.6) + (y1 - y0 - 2 * t - i(3.2)) * (k + 0.5) / n, c = Math.SQRT1_2, r = Math.min(i(2.3), dy * 0.62); K.prism([bm, y, 0], [c, c, 0], [-c, c, 0], [0, 0, 1], [[-r, -i(0.08)], [r, -i(0.08)], [r, i(0.08)], [-r, i(0.08)]], s0, s1, 'galv_deck', `${DM}, a blade, open`, 'damper'); }
  // (the mesh on the plenum's side: 1/2" meshes are drawn 2" apart; its angle frame)
  const F = far - i(0.3), G = `${FAI}: its 1/2" wire mesh`; for (const [p, q, r, s] of [[y0 - i(1.5), a0 - i(1.5), y0, a1 + i(1.5)], [y1, a0 - i(1.5), y1 + i(1.5), a1 + i(1.5)], [y0, a0 - i(1.5), y1, a0], [y0, a1, y1, a1 + i(1.5)]]) K.box(F - i(1.9), p, q, F - i(1.7), r, s, 'galv_deck', `${G}, its frame`, 'mesh');
  for (let k = 1; k < 24; k++) K.box(F - i(1.86), y0, a0 + k / 6 - i(0.03), F - i(1.81), y1, a0 + k / 6 + i(0.03), 'galv_deck', G, 'mesh'); for (let k = 1; k < 42; k++) K.box(F - i(1.8), y0 + k / 6 - i(0.03), a0, F - i(1.75), y0 + k / 6 + i(0.03), a1, 'galv_deck', G, 'mesh');
  // ---- the fan, its inlet through a canvas connection to the casing's end
  const r = buildFan(w, { tag: 'mech:fan:VS-SL-1', src: `${src}: VS-SL-1`, label: 'VS-SL-1', at: [C - EF, FL + YF, C - NM], shaft: [-1, 0], out: [0, -1], D, dw: false, turn: 60, rpm: 585, hp: 10, motorRpm: 1750, motor: -3.6, base: FL + PAD + i(5.5), pad: FL + PAD, closed: true, stencil: ['VS-SL-1', 'SUB-GRADE GARAGE', 'FRESH AIR'] });
  const c0 = LEN - i(1), c1 = EF - E0 - r.W / 2 - i(1.55), q = i(0.2); K.collide = true;
  for (const [l, m, p, s] of [[-h, -h + q, -h, h], [h - q, h, -h, h], [-h + q, h - q, h - q, h], [-h + q, h - q, -h, -h + q]]) K.box(l, YF + p, c0, m, YF + s, c1, 'duct_canvas', "the canvas connection to its fan's inlet", 'canvas');
  return `VS-SL-1 (outlet E ${(C - r.outlet[0]).toFixed(3)}, N ${(C - r.outlet[2]).toFixed(3)}, El ${(r.outlet[1] + 302).toFixed(3)}, way ${r.dir.map(v => v.toFixed(3))}, ${(r.width * 12).toFixed(1)} x ${(r.len * 12).toFixed(1)})`;
}
