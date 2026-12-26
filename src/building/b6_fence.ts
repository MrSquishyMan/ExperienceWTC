// TOWER A: B6's wire mesh fence in the north-east corner, by Stair J-4 (v2.18.0).  On no original sheet; the user knows it from newer plans and gives its place in words: off the end of J-4's south wall, and
//   from there east to the perimeter column (their 202, 203 on our sheets, whose block it meets; v2.18.3: broken by the duct that comes down there): a simple L, a double swinging gate in it, 10'-0" high, lockable.
//   Its make after a detail the user sent of another area's ("7 WIRE MESH PARTITION", A1.01): 10 gage steel wire woven to a 1 1/2" diamond mesh in vertical frames of 1 1/4" x 5/8" cold rolled C sections, 1" x 1/2" cold
//   rolled channels across, a rail at mid height, posts on foot plates, a clear gap at the floor, a plate with the locking device by the gate's edge.  Its divisions, the gate's width and height: ASSUMED.
//   Easy to change: LEGS and GATE below are all there is to its plan.
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import { World } from '../world/world';
import { Kit, type Frame } from '../gen/kit';
import { carried, mover, type Door } from '../gen/door';

const IN = 1 / 12, i = (v: number) => v * IN, F = 242, H = 10, GAP = i(3), T = i(0.105), WIRE = i(0.135), PITCH = i(1.5) + WIRE, M = 'galv_sheet', POST = i(2), SRC = "the wire mesh fence by Stair J-4 (the user, v2.18.0; its make after A1.01's detail 7)";
/** the corner post's middle; where the first leg comes off J-4's south wall (its face); where the second meets column 203's block (its face) */
const CORNER: [number, number] = [89.8, -90], WALL = -93.5832, COL = 102.0838;
/** the double gate in the second leg: from, to (its posts' inner faces), its height; its leaves swing south.  v2.18.3: PATH's track supply comes down in this corner (ACS-S5-S11, M-A-2 rev 4: x 94.6 .. 101.5, to the
 *  floor): the fence closes against it on both sides, the gate stands between the corner post and it */
const GATE = { x0: 89.8 + POST / 2 + i(0.05), x1: 94.1, h: 8 }, DUCT = [94.63, 101.47];

/** a framed panel of mesh, z0 .. z1 along the kit's axis, y0 .. y1 over the floor; `mid`: its middle rail's height */
function panel(K: Kit, z0: number, z1: number, y0: number, y1: number, mid?: number) {
  const D = i(0.3125), W = i(1.25), R = i(1);
  for (const [a, s] of [[z0, 1], [z1, -1]] as const) { const b = (u: number, v: number, d0: number, d1: number, t: string) => K.box(Math.min(a + s * u, a + s * v), y0, d0, Math.max(a + s * u, a + s * v), y1, d1, M, 'its frame, 1 1/4" x 5/8" C', t); b(0, T, -D, D, 'frame'); b(T, W, -D, -D + T, 'frame'); b(T, W, D - T, D, 'frame'); }
  const rail = (y: number, s: number, what: string) => { const b = (u: number, v: number, d0: number, d1: number) => K.box(z0 + T, Math.min(y + s * u, y + s * v), d0, z1 - T, Math.max(y + s * u, y + s * v), d1, M, what, 'rail'), I = D - T - 1e-3; b(0, T, -I, I); b(T, R, -I, -I + T * 0.55); b(T, R, I - T * 0.55, I); };
  rail(y0, 1, 'its foot channel, 1" x 1/2"'); rail(y1, -1, 'its head channel, 1" x 1/2"');
  if (mid) for (const s of [-1, 1]) K.box(z0 + W, mid - R / 2, s > 0 ? WIRE * 1.05 : -WIRE * 1.05 - T, z1 - W, mid + R / 2, s > 0 ? WIRE * 1.05 + T : -WIRE * 1.05, M, 'its middle rail', 'rail');
  // the wires, one way in front of the other (woven: drawn side by side, touching), from frame to frame
  const a0 = z0 + T, a1 = z1 - T, b0 = y0 + T, b1 = y1 - T, q = Math.SQRT1_2, r = WIRE / 2, was = K.collide, step = PITCH / q; K.collide = false;
  for (const s of [1, -1]) {   // (the line b = b0 + c + s (a - a0))
    const span = (b1 - b0) + (a1 - a0), n = Math.floor(span / step), off = (span - n * step) / 2;
    for (let k = 0; k <= n; k++) { const c = off + k * step - (s > 0 ? a1 - a0 : 0), lo = Math.max(a0, s > 0 ? a0 - c : a0 + c - (b1 - b0)), hi = Math.min(a1, s > 0 ? a0 - c + (b1 - b0) : a0 + c); if (hi - lo < i(1.2)) continue; const p: V3 = [lo, b0 + c + s * (lo - a0), s * r];
      K.prism(p, [-s * q, q, 0], [0, 0, 1], [q, s * q, 0], [[-r, 0], [0, -r], [r, 0], [0, r]], r, (hi - lo) / q - r, M, 'its mesh, 10 gage wire, 1 1/2" diamond', 'mesh'); }
  }
  // (what the body meets and the eye picks in the page: a sheet beside the mesh that nobody sees; the game has the wires themselves)
for (const [a, b] of mid ? [[y0 + R, mid - R / 2], [mid + R / 2, y1 - R]] : [[y0 + R, y1 - R]]) K.w.solid({ c: K.at((z0 + z1) / 2, (a + b) / 2, i(0.2)), h: [(z1 - z0) / 2 - W - i(0.02), (b - a) / 2 - i(0.02), i(0.05)], axes: [K.f.z, K.f.y, K.f.d], mat: M, faces: 0, occluder: false, collide: true, src: `${K.src}: its mesh as the body meets it`, tag: `${K.tag}:sheet` });
  K.collide = was;
}
/** a post, 2" square, on a foot plate with two anchor bolts */
function post(K: Kit, z: number, top = H, feet: V3 | null = [0, 0, 1]) {
  const h = POST / 2; K.box(z - h, feet ? i(0.25) : GAP, -h, z + h, top, h, M, 'a post, 2" square', 'post'); K.box(z - h - i(0.06), top, -h - i(0.06), z + h + i(0.06), top + i(0.12), h + i(0.06), M, "a post's cap", 'post');
  if (!feet) return; K.box(z - i(2), 0, -i(3), z + i(2), i(0.25), i(3), M, "a post's foot plate", 'post'); for (const s of [-1, 1]) { K.turn([z, i(0.25), s * i(2.1)], 'y', [[0, i(0.42)], [i(0.32), i(0.42)]], 'steel', 'its anchor bolt', 'post'); K.turn([z, i(0.57), s * i(2.1)], 'y', [[0, i(0.19)], [i(0.4), i(0.19)]], 'steel', 'its anchor bolt', 'post'); }
}

export function buildB6Fence(w: World): { notes: string[] } {
  const n0 = w.solids.length, y = yOf(F), h = POST / 2;
  const KA = new Kit(w, { o: [CORNER[0], y, 0], z: [0, 0, 1], y: [0, 1, 0], d: [1, 0, 0] }, SRC, 'arch:b6f'), KB = new Kit(w, { o: [0, y, CORNER[1]], z: [1, 0, 0], y: [0, 1, 0], d: [0, 0, 1] }, SRC, 'arch:b6f'); KA.collide = KB.collide = true;
  const g = i(0.05), mid = GAP + (H - GAP) / 2;
  // (by the wall the concrete round B5's beam comes down to El 251.49, 4" out over it: a narrow piece goes under it)
  const BEAM = -93.25; panel(KA, WALL + g, BEAM + i(0.6) - g, GAP, 251.44 - F); panel(KA, BEAM + i(0.6), CORNER[1] - h - g, GAP, H, mid); post(KB, CORNER[0]);
  post(KB, GATE.x1 + h); panel(KB, GATE.x1 + POST + g, DUCT[0] - i(0.6), GAP, H, mid); panel(KB, DUCT[1] + i(0.6), COL - g, GAP, H, mid);
  panel(KB, GATE.x0 + g, GATE.x1 - g, GATE.h + i(1.5), H); K2(KB);
  // the clips that hold it to the wall and to the column's block
  for (const yy of [1.2, 5.1, 9]) { KA.box(WALL, yy - i(1.2), i(0.32), WALL + i(1.4), yy + i(1.2), i(0.42), M, 'a clip to the wall', 'clip'); KB.box(COL - i(1.4), yy - i(1.2), i(0.32), COL, yy + i(1.2), i(0.42), M, "a clip to the column's block", 'clip'); }
  // the gate: two leaves hung on its posts, the right one with the lock, the left one with a drop bolt
  const leaf = (hx: number, side: 1 | -1, active: boolean): Door => {   // side: +1 the leaf goes east from its hinge
    const out = h + i(0.45), bench = new World('fence'), S = side, fr: Frame = { o: [0, 0, 0], z: [0, 0, 1], y: [0, 1, 0], d: [1, 0, 0] }, K = new Kit(bench, fr, `${SRC}: the double gate`, 'arch:b6f:gate'), dm = S * out /* (its middle plane, from the pins south of it) */, LW = (GATE.x1 - GATE.x0) / 2 - i(0.2);
    const KL = new Kit(bench, { ...fr, o: [dm, 0, 0] }, K.src, K.tag); K.collide = KL.collide = true; panel(KL, i(0.3), LW, GAP, GATE.h, i(38));
    // its hinges: a strap round the frame and a barrel on the pin
    for (const yy of [1, 4.4, 7.5]) { K.turn([0, yy - i(2), 0], 'y', [[0, i(0.36)], [i(4), i(0.36)]], M, "a hinge's barrel", 'hinge'); K.box(0, yy - i(1.4), Math.min(dm - S * i(0.4375), dm - S * i(0.3225)), i(2.2), yy + i(1.4), Math.max(dm - S * i(0.4375), dm - S * i(0.3225)), M, "a hinge's strap", 'hinge'); K.box(0, yy - i(1.4), Math.min(S * i(0.365), dm - S * i(0.4375)), i(0.12), yy + i(1.4), Math.max(S * i(0.365), dm - S * i(0.4375)), M, "a hinge's strap", 'hinge'); }
    const P = i(0.42), zk = LW - i(3), hand = new World('fence lever'), H = new Kit(hand, fr, K.src, K.tag);
    let lock: Door['lock']; const ky = i(38), south = -S;   // (local x: north for the left leaf, south for the right one once turned; the south side is -S)
    if (active) {   // the locking device on its plate, by the edge
      const z0 = LW - i(9); K.box(z0, ky - i(6), dm - P, LW - i(0.02), ky + i(6), dm - i(0.325), M, 'the plate of its lock', 'plate'); K.box(z0, ky - i(6), dm + i(0.325), LW - i(0.02), ky + i(6), dm + P, M, 'the plate of its lock', 'plate');
      for (const s of [-1, 1]) { K.turn([zk, ky, dm + s * P], 'd', [[0, i(1.1)], [s * i(0.2), i(0.95)]], 'satin_chrome', "its lever's rose", 'lever'); // (v2.19.0, item 95: the shank and the lever turn on the spindle: a group of their own, about its middle)
        H.turn([0, 0, s * (P + i(0.2))], 'd', [[0, i(0.38)], [s * i(1.5), i(0.38)]], 'satin_chrome', "its lever's shank", 'lever'); H.box(-i(4.4), -i(0.4), Math.min(s * (P + i(1.7)), s * (P + i(2.2))), i(0.4), i(0.4), Math.max(s * (P + i(1.7)), s * (P + i(2.2))), 'satin_chrome', 'its lever', 'lever'); }
      const f = dm + south * P; K.turn([zk, ky + i(3.6), f], 'd', [[0, i(0.79)], [south * i(0.24), i(0.66)]], 'satin_chrome', "its key cylinder's collar", 'cylinder'); K.turn([zk, ky + i(3.6), f + south * i(0.24)], 'd', [[0, i(0.27)], [south * i(0.03), i(0.27)]], 'satin_chrome', "its key cylinder's plug", 'cylinder'); K.box(zk - i(0.03), ky + i(3.45), Math.min(f + south * i(0.272), f + south * i(0.28)), zk + i(0.03), ky + i(3.75), Math.max(f + south * i(0.272), f + south * i(0.28)), 'black_paint', 'the keyway', 'cylinder');
      lock = { at: [f + south * i(0.24), ky + i(3.6), zk], out: [south, 0, 0] };
    } else {   // a drop bolt into the floor
      const z = LW - i(2.1), d = dm + south * i(0.75); K.turn([z, i(0.5), d], 'y', [[0, i(0.3)], [i(20), i(0.3)]], 'steel', 'its drop bolt', 'bolt'); for (const yy of [i(6), i(15)]) for (const c of [-1, 1]) K.box(Math.min(z + c * i(0.32), z + c * i(0.8)), yy, Math.min(dm + south * i(0.33), d + south * i(0.45)), Math.max(z + c * i(0.32), z + c * i(0.8)), yy + i(1), Math.max(dm + south * i(0.33), d + south * i(0.45)), M, "its drop bolt's guide", 'plate'); K.box(z - i(0.3), i(20.5), Math.min(d, d + south * i(2)), z + i(0.3), i(21), Math.max(d, d + south * i(2)), 'steel', "its drop bolt's handle", 'plate');
    }
    // (closed it lies along x: its own axis z turned a quarter; it opens 100 degrees to the south)
    const pin: V3 = [hx + S * i(0.02), y, CORNER[1] + out], yaw0 = S * Math.PI / 2, turn = -S * (S > 0 ? 100 : 90) * Math.PI / 180, m = mover(w, bench, open => ({ p: pin, yaw: yaw0 + turn * open })), movers = [m];
    if (active) { const h2 = mover(w, hand, open => { const yaw = yaw0 + turn * open; return { p: carried([dm, ky, zk], pin, yaw), yaw }; }); h2.roll = -40 * Math.PI / 180; movers.push(h2); }
    return { leaf: m.parts[0].s, hinge: pin, closedYaw: yaw0, swing: Math.sign(turn), open: 0, target: 0, label: `the double gate in the wire mesh fence by Stair J-4, ${S > 0 ? 'its left' : 'its right'} leaf`, locked: '', reach: LW, movers, parts: m.parts, lock };
  };
  const L = leaf(GATE.x0, 1, false), R = leaf(GATE.x1, -1, true); L.mate = R; R.mate = L; w.doors.push(L, R);
  return { notes: [`Tower A: B6's wire mesh fence by Stair J-4: 10'-0" high, two legs, a double gate (${w.solids.length - n0} pieces)`] };
}
/** (the transom's rail under the panel over the gate) */
function K2(K: Kit) { K.box(GATE.x0, GATE.h + i(0.35), -i(0.6), GATE.x1, GATE.h + i(1.4), i(0.6), M, 'the rail over the gate', 'rail'); }
