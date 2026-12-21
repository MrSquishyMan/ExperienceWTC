// The pump platform at the service level, El 294' (v2.8.4): 6-AB2-30 (its plan) and 6-AB2-31 (sections A-A, B-B), the user's two sheets, with 19-A-911 (Book 19, a revision after
// fabrication: a 7/16" plate welded to each end 8WF31 in place of the outer pump seat, and both end pumps' seats 6 1/2" off the pump's line).  It hangs in the pump room's
// opening (SCA-10) between 5629 and 5628:
//   hung     three 8WF31, their tops 1'-6" under El 294', each under the two beams' bottom flanges on four 7/8" bolts; 3/8" stiffeners each side 8" in from the platform's edges
//   isolators two on each, the platform's only bearing.  "See Plumbing Dwgs.": 6-AB2-31 draws their outline alone, 1'-5" long; their make is ASSUMED (a housed spring mount)
//   frame    7'-0" x 18'-0": 8WF31 at both ends and in the middle, 8[11.5 along both sides and, 1'-0" each side of the pumps' line, between them; L 6 x 4 x 3/8 pump seats
//   grating  1 1/2" "Grip Strut" grating, 14 ga. galv., its planks across the platform, top El 294'-0"
// The pumps are not built (plumbing); the grating is left open over their seats ("For opening in grating see approved pump shop dwgs.": ASSUMED, the seats' own outline).
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import type { World } from '../world/world';
import { shapeFt } from '../gen/steel';
import { polyPlate, clip2, type P2 } from '../gen/plate';
import { boltAlong } from '../gen/bolt';
import { pipeAlong } from './iron_stair';

const IN = 1 / 12, ST = 'steel_primer', REF = 103.583, s_ = (ft: number, inch = 0) => REF - (ft + inch / 12);
const W = { d: 8 * IN, bf: 8 * IN, tf: 0.433 * IN, tw: 0.288 * IN };         // 8WF31 (AISC 1966)
const C = { d: 8 * IN, bf: 2.26 * IN, tf: 0.39 * IN, tw: 0.22 * IN };        // 8[11.5
export function buildPumpPlatform(w: World): { notes: string[] } {
  const n0 = w.solids.length;
  const X0 = s_(41, 6), X1 = s_(34, 6), Z0 = s_(196, 8), Z1 = s_(178, 8), XP = X0 + 4;     // the edges; the pumps' line, "4'-0"" from "41'-6""
  const CZ = [s_(196, 4), s_(187, 8), s_(179, 0)];                                         // the 8WF31s, the platform's and the hung ones
  const FL = 294, T = FL - 1.5 * IN, B = T - W.d, HT = FL - 1.5;                           // the grating's top, the frame's top and bottom, the hung beams' top
  const P30 = '6-AB2-30 / 31, the pump platform at El 294\'', R911 = '19-A-911 (Book 19, a revision after fabrication), the pump platform';
  const box = (x0: number, x1: number, e0: number, e1: number, z0: number, z1: number, src: string, part: string, mat = ST, tag = 'str:b1:platform') =>
    w.solid({ c: [(x0 + x1) / 2, (yOf(e0) + yOf(e1)) / 2, (z0 + z1) / 2], h: [Math.abs(x1 - x0) / 2, (e1 - e0) / 2, Math.abs(z1 - z0) / 2], mat, src, tag: `${tag}:${part}`, texel: 1 / 8 });
  const bolt = (p: V3, A: V3, X: V3, grip: number, d: number, src: string) => boltAlong(w, p, A, X, grip, d, { mat: ST, src, tag: 'str:b1:platform:bolt' });
  /** a horizontal plate with round holes: the plate in strips between them, each hole an octagon */
  const holed = (x0: number, x1: number, z0: number, z1: number, e0: number, e1: number, hs: P2[], r: number, src: string, part: string) => {
    const O: V3 = [0, (yOf(e0) + yOf(e1)) / 2, 0], o = { mat: ST, src, tag: `str:b1:platform:${part}`, texel: 1 / 8 }, k = r * Math.tan(Math.PI / 8);
    let x = x0;
    for (const [hx, hz] of hs) {
      box(x, hx - r, e0, e1, z0, z1, src, part); box(hx - r, hx + r, e0, e1, z0, hz - r, src, part); box(hx - r, hx + r, e0, e1, hz + r, z1, src, part);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) polyPlate(w, O, [1, 0, 0], [0, 0, 1], [[hx + sx * r, hz + sz * r], [hx + sx * r, hz + sz * k], [hx + sx * k, hz + sz * r]], e1 - e0, o);
      x = hx + r;
    }
    box(x, x1, e0, e1, z0, z1, src, part);
  };

  // ---- the hung 8WF31s, from 4 1/2" past 5629's line to 4 1/2" past 5628's
  const beams = [{ x: 60, no: 5629, s: shapeFt('12WF79') }, { x: 70, no: 5628, s: shapeFt('12WF85') }], EX = 4.5 * IN, G = 2.75 * IN, ME = (72.6064 + 102.459) / 2, MF = (73.1695 + 102.459) / 2;
  const hs = `${P30}, section A-A: "8WF" hung under 5629 and 5628 (SA-7 "8WF31 (-1'-6)"), its top 1'-6" under El 294'`;
  for (const z of CZ) {
    const h0 = 60 - EX, h1 = 70 + EX;
    box(h0, h1, HT - W.tf, HT, z - W.bf / 2, z + W.bf / 2, hs, 'hung'); box(h0, h1, HT - W.d, HT - W.d + W.tf, z - W.bf / 2, z + W.bf / 2, hs, 'hung');
    box(h0, h1, HT - W.d + W.tf, HT - W.tf, z - W.tw / 2, z + W.tw / 2, hs, 'hung');
    for (const x of [X0 + 8 * IN, X1 - 8 * IN]) for (const sd of [-1, 1])
      box(x - 3 / 16 * IN, x + 3 / 16 * IN, HT - W.d + W.tf, HT - W.tf, z + sd * W.tw / 2, z + sd * (W.bf / 2 - IN / 8), `${P30}, section A-A: "3/8" stiffener PL each side", 8" in from the platform's edge, 5/16" fillets`, 'stiffener');
    beams.forEach((b, k) => {
      // the fill between the hung beam and the beam's flange, or its type 400 cover plate (10 x 3/8 x 20'-0", centred on the beam) where it reaches
      const mid = k ? MF : ME, cover = Math.abs(-z - mid) + W.bf / 2 < 10, part = Math.abs(Math.abs(-z - mid) - 10) < W.bf / 2, fl = 293.6667 - b.s.d, e1 = fl - (cover ? 0.375 * IN : 0);
      if (part) throw new Error('the pump platform\'s hung beam stands across a cover plate\'s end');
      const src = `${P30}, section A-A: the fill between the hung 8WF31 and ${b.no}'s ${cover ? 'cover plate' : 'flange'} (drawn dashed; its size ASSUMED)`;
      box(b.x - EX, b.x + EX, HT, e1, z - W.bf / 2, z + W.bf / 2, src, 'fill');
      for (const dx of [-G, G]) for (const dz of [-G, G]) bolt([b.x + dx, yOf(HT - W.tf), z + dz], [0, 1, 0], [1, 0, 0], fl + b.s.tf - (HT - W.tf), 0.875, `${P30}, section A-A: "4 - 7/8" bolts", the hung 8WF31 to ${b.no}'s flange`);
    });
    // the isolators
    const is = `${P30}, section A-A: "Isolator, see Plumbing Dwgs.", 1'-5" long from the platform's edge as drawn; ASSUMED make (a housed spring mount)`;
    for (const [a, b] of [[X0, X0 + 17 * IN], [X1 - 17 * IN, X1]]) {
      box(a, b, HT, HT + 0.5 * IN, z - 3.5 * IN, z + 3.5 * IN, is, 'isolator'); box(a, b, B - 0.5 * IN, B, z - 3.5 * IN, z + 3.5 * IN, is, 'isolator');
      for (const dx of [-4 * IN, 4 * IN]) pipeAlong(w, [(a + b) / 2 + dx, yOf(HT + 0.5 * IN), z], [(a + b) / 2 + dx, yOf(B - 0.5 * IN), z], 2.25 * IN, 0.25 * IN, [], 'str:b1:platform:isolator', is, 24, ST);
    }
  }

  // ---- the frame.  The channels' flanges stop at the 8WFs' flange tips, their webs run on between the flanges to the 8WF's web
  const g = 0.125 * IN, fs = `${P30}`;
  const wf = (z: number, x0: number, x1: number, f0: number, f1: number, what: string) => {
    box(f0, f1, T - W.tf, T, z - W.bf / 2, z + W.bf / 2, what, 'beam'); box(f0, f1, B, B + W.tf, z - W.bf / 2, z + W.bf / 2, what, 'beam');
    box(x0, x1, B + W.tf, T - W.tf, z - W.tw / 2, z + W.tw / 2, what, 'beam');
  };
  wf(CZ[0], X0, X1, X0, X1, `${fs}: 8WF31 at the north end, on "196'-4""`); wf(CZ[2], X0, X1, X0, X1, `${fs}: 8WF31 at the south end, on "179'-0""`);
  wf(CZ[1], X0 + C.tw + g, X1 - C.tw - g, X0 + C.bf + g, X1 - C.bf - g, `${fs}: 8WF31 in the middle, on "187'-8""`);
  /** a channel along z: its web's back at x, its flanges toward d; the web between two 8WFs' webs */
  const chan = (x: number, d: number, a: number, b: number, what: string) => {
    const f0 = a + W.bf / 2 + g, f1 = b - W.bf / 2 - g, w0 = a + W.tw / 2 + g, w1 = b - W.tw / 2 - g, cope = W.tf + g;
    box(x, x + d * C.bf, T - C.tf, T, f0, f1, what, 'channel'); box(x, x + d * C.bf, B, B + C.tf, f0, f1, what, 'channel');
    box(x, x + d * C.tw, B + C.tf, T - C.tf, f0, f1, what, 'channel');
    box(x, x + d * C.tw, B + cope, T - cope, w0, f0, what, 'channel'); box(x, x + d * C.tw, B + cope, T - cope, f1, w1, what, 'channel');
  };
  chan(X0, 1, CZ[0], CZ[2], `${fs}: 8[11.5 along the west side, "41'-6"", 18'-0"`); chan(X1, -1, CZ[0], CZ[2], `${fs}: 8[11.5 along the east side, "34'-6"", 18'-0"`);
  const I0 = XP - 1, I1 = XP + 1;
  for (const [a, b] of [[CZ[0], CZ[1]], [CZ[1], CZ[2]]]) { chan(I0, -1, a, b, `${fs}: 8[11.5, 1'-0" west of the pumps' line`); chan(I1, 1, a, b, `${fs}: 8[11.5, 1'-0" east of the pumps' line`); }
  const LT = 5 / 16 * IN;
  /** a clip angle standing in the corner of an 8WF's web (z face `zf`, toward dz) and a channel's web (x face `xf`, toward dx) */
  const clip = (xf: number, dx: number, zf: number, dz: number, lx: number, lz: number, h: number, src: string) => {
    const m = (T + B) / 2;
    box(xf, xf + dx * lx, m - h / 2, m + h / 2, zf, zf + dz * LT, src, 'clip'); box(xf, xf + dx * LT, m - h / 2, m + h / 2, zf + dz * LT, zf + dz * lz, src, 'clip');
  };
  const m = (T + B) / 2;
  // the side channels: one L 3 1/2 x 3 x 5/16 at each 8WF, two 7/8" bolts through the 8WF's web, the other leg welded to the channel
  const s1 = `${P30}, section A-A: "1 - L 3 1/2 x 3 x 5/16", "2 - 7/8" bolts, weld other leg as shown" (0'-5 1/2" long, scaled)`;
  for (const [x, d] of [[X0 + C.tw, 1], [X1 - C.tw, -1]]) CZ.forEach((z, k) => {
    const dz = k === 2 ? -1 : 1, zf = z + dz * W.tw / 2; clip(x, d, zf, dz, 3.5 * IN, 3 * IN, 5.5 * IN, s1);
    for (const de of [-1.5 * IN, 1.5 * IN]) bolt([x + d * 2 * IN, yOf(m + de), z - dz * W.tw / 2], [0, 0, dz], [0, 1, 0], W.tw + LT, 0.875, s1);
  });
  // the inner channels: angles both sides of each web at every 8WF, welded on both legs
  const s2 = `${P30}, section A-A: "4 - L's 3 x 3 x 5/16 x 0'-6"", 3/16" fillets each leg (two at an end 8WF, the plan)`;
  for (const [x, d] of [[I0, 1], [I1, -1]]) CZ.forEach((z, k) => { for (const dz of k === 0 ? [1] : k === 1 ? [-1, 1] : [-1]) {
    clip(x, d, z + dz * W.tw / 2, dz, 3 * IN, 3 * IN, 6 * IN, s2); clip(x - d * C.tw, -d, z + dz * W.tw / 2, dz, 3 * IN, 3 * IN, 6 * IN, s2);
  } });

  // ---- the pump seats: pumps 1'-6" from the north end, then every 5'-0"
  const SL = I0 + g, SR = I1 - g, r = 17 / 32 * IN, ST1 = 3 / 8 * IN, holes: { z0: number; z1: number }[] = [];
  const seat = (zp: number, dz: number, off: number, hx: number, src: string) => {
    const zf = zp + dz * off, zh = zp + dz * (off + 1.5 * IN), a = Math.min(zf, zf + dz * 4 * IN), b = Math.max(zf, zf + dz * 4 * IN);
    holed(SL, SR, a, b, T - ST1, T, [[XP - hx, zh], [XP + hx, zh]], r, src, 'seat');                                         // the 4" leg, away from the pump
    box(SL, SR, T - 6 * IN, T - ST1, zf, zf + dz * ST1, src, 'seat');
    const ls = `${P30}, section B-B: "2 - L 3 x 3 x 5/16 x 0'-5 1/2"", a pump seat to the channels: "2 - 3/4" bolts" in each channel's web, welded to the seat`, e1 = T - 0.5 * IN, e0 = e1 - 5.5 * IN, em = (e0 + e1) / 2;
    for (const [x, d] of [[I0, 1], [I1, -1]]) {
      box(x, x + d * LT, e0, e1, zf, zf - dz * 3 * IN, ls, 'clip'); box(x + d * LT, x + d * 3 * IN, e0, e1, zf, zf - dz * LT, ls, 'clip');
      for (const de of [-1.25 * IN, 1.25 * IN]) bolt([x - d * C.tw, yOf(em + de), zf - dz * 1.75 * IN], [d, 0, 0], [0, 1, 0], C.tw + LT, 0.75, ls);
    }
    return zf + dz * 4 * IN;
  };
  const pumps = [0, 1, 2, 3].map(k => Z0 + 1.5 + 5 * k);
  pumps.forEach((zp, k) => {
    if (k === 1 || k === 2) {
      const src = `${P30}: pump seat L 6 x 4 x 3/8, 8" off the pump's line, two 1 1/16" holes 9 1/2" + 9 1/2"`;
      holes.push({ z0: seat(zp, -1, 8 * IN, 9.5 * IN, src), z1: seat(zp, 1, 8 * IN, 9.5 * IN, src) }); return;
    }
    // the end pumps (19-A-911, "revise both ends as shown"): one L seat, and the 7/16" plate from the end 8WF's flange
    const d = k ? -1 : 1, src = `${R911}: pump seat L 6 x 4 x 3/8, 6 1/2" off the pump's line, two 1 1/16" holes 8" + 8"`, in_ = seat(zp, d, 6.5 * IN, 8 * IN, src);
    const p0 = CZ[k ? 2 : 0] + d * W.bf / 2, p1 = zp - d * 6.5 * IN, zh = zp - d * 8 * IN;
    holed(SL, SR, Math.min(p0, p1), Math.max(p0, p1), T - 7 / 16 * IN, T, [[XP - 8 * IN, zh], [XP + 8 * IN, zh]], r, `${R911}: "7/16" PL" welded round to the end 8WF31's flange and the channels, two 1 1/16" holes 8" + 8"`, 'seat');
    holes.push(d > 0 ? { z0: p0, z1: in_ } : { z0: in_, z1: p0 });
  });

  // ---- the grating: Grip Strut planks across the platform, whole or, at a pump, in two lengths each side of its opening
  const ga = 0.0747 * IN, D = 1.5 * IN, gs = `${P30}: "1 1/2" Grip Strut grating, 14 ga. galv.", top El 294'-0"`; let planks = 0;
  const gb = (x0: number, x1: number, e0: number, e1: number, z0: number, z1: number, part: string) => box(x0, x1, e0, e1, z0, z1, gs, part, 'steel', 'arch:b1:grating');
  const plank = (x0: number, x1: number, z0: number, z1: number) => {
    planks++; const MG = 0.6 * IN, LP = 0.5 * IN, a = z0 + MG, b = z1 - MG, wd = b - a, pitch = 3 * IN;
    for (const [z, d] of [[z0, 1], [z1, -1]]) {
      gb(x0, x1, FL - ga, FL, z, z + d * MG, 'top'); gb(x0, x1, FL - D + ga, FL - ga, z, z + d * ga, 'side'); gb(x0, x1, FL - D, FL - D + ga, z, z + d * LP, 'side');
    }
    // the diamonds: two families of strands across the plank, one just over the other
    const n = Math.max(2, Math.round(wd / (2 * IN))), run = n * pitch / 2, tn = wd / run, hw = 0.1 * IN * Math.hypot(1, tn) / tn;
    [1, -1].forEach((sg, f) => {
      const O: V3 = [0, yOf(FL - (f + 0.5) * 0.15 * IN), 0];
      for (let x = x0 - run + pitch / 2; x < x1; x += pitch) {
        const p: P2[] = sg > 0 ? [[x - hw, a], [x + hw, a], [x + run + hw, b], [x + run - hw, b]] : [[x + run - hw, a], [x + run + hw, a], [x + hw, b], [x - hw, b]];
        const q = clip2(clip2(p, [-1, 0], -x0), [1, 0], x1);
        if (q.length > 2) polyPlate(w, O, [1, 0, 0], [0, 0, 1], q, 0.15 * IN, { mat: 'steel', src: gs, tag: 'arch:b1:grating:strand', texel: 1 / 8 });
      }
    });
  };
  const zs = [Z0, ...holes.flatMap(h => [h.z0, h.z1]), Z1], gap = IN / 32;
  for (let k = 0; k + 1 < zs.length; k++) {
    const a = zs[k], b = zs[k + 1], open = k % 2 === 1, n = Math.max(1, Math.round((b - a) / (9.5 * IN)));      // (planks about 9 1/2" wide, ASSUMED)
    for (let i = 0; i < n; i++) {
      const z0 = a + (b - a) * i / n + gap, z1 = a + (b - a) * (i + 1) / n - gap;
      if (open) { plank(X0, I0, z0, z1); plank(I1, X1, z0, z1); } else plank(X0, X1, z0, z1);
    }
  }
  return { notes: [`B1's pump platform (6-AB2-30 / 31, 19-A-911): three hung 8WF31, six isolators, the 7'-0" x 18'-0" frame, four pumps' seats, ${planks} Grip Strut planks (${w.solids.length - n0} solids)`] };
}
