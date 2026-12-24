// TOWER B — THE CORE COLUMNS, THE CORE TRUSSES OVER THE PATH TUBE, THE INTERIOR COLUMNS TO FLOOR 1 (v2.0.18, v2.0.20).
// Data: data/tower_b/core.json from tools/plans/towerb_core.py (its header lists the sheets).  The columns are built by the same
// plate-by-plate code as Tower A's (src/building/tower_a_columns.ts), in Tower B's frame (Tower A's turned a quarter).
// The trusses (3-B3-2 .. 7, members 3-B1-49) stand in the vertical plane of their row, along the core's long axis (north - south):
//   PT507, PT707, PT806, PT1007 carry their column (from El 310, or 296 for 707 / 806) on an apex of two diagonals down to a tie at
//   El 286'-6" (290 for PT1007), the tie on two posts N / S down to the base plates at El 241 (detail 602A) either side of the tube;
//   TT607, TT907 the same: the structural sheets mark their posts "temporary column" (3-B3-3 / 6) and schedule a "permanent" column
//   through the truss, but the architectural sheets (A-B-10, A-B-12) still show the trusses: they stayed, and the permanent column
//   under the apex was never added (the user, v2.0.20).  607B / 907B start on the apex like the PT trusses' columns.
//   Diagonals and posts are boxes (section 1-1): PL2 (T2) the full D at the two B ends, PL1 (T1 x W1) between them, 1/2" in from the
//   D ends.  The tie (section 2-2): a plate T1 x W1 at mid depth between two channels (15C50 / 15C40, toes out).
//   Joints (details A1 .. D, 3-B3-9 .. 14, ASSUMED where not dimensioned): the diagonals meet on the column centre line under the
//   column, stand on the tie's top and stop at the posts' outer faces; a 1" bearing plate on each post.
// Interior columns: positions from the ordinate strings of A-B-12 / A-B-10 (v2.0.20; Tower B's pattern is not Tower A's), with the
// rows 1300 / 1400 Tower B alone has; pieces and shapes Book 6.
import { yOf } from '../core/units';
import { boxMinMax, type World } from '../world/world';
import { polyPlate, clip2, type P2 } from '../gen/plate';
import type { Cavity } from '../world/cull';
import { buildCoreColumns, buildInteriorColumns, type WFDim } from './tower_a_columns';
import data from '../../data/tower_b/core.json';
import cols from '../../data/tower_b/columns.json';

const IN = 1 / 12, MAT = 'steel_primer';
const SRC_T = 'Drawing Book 3: 3-B3-2 .. 16 (core trusses), 3-B1-49 (members)';
const ROWNAME: Record<string, string> = { '274': '274 242', '1': '1 274', '286': '286 242', '290': '290 242', '1x': '1 286 / 1 290', '296': '1 296', '3': '3 1' };

export function buildTowerBCore(w: World): { notes: string[]; cavities: Cavity[] } {
  const wf = data.wf as Record<string, WFDim>;
  const core = buildCoreColumns(w, { cols: data.core as never, wf, swap: true, tower: 'B', src: 'Drawing Book 3: 3-B1 core column schedule', tag: 'col:towerB:core', rowName: r => ROWNAME[r] ?? r });
  const inner = buildInteriorColumns(w, { cols: data.interior, wf, depthAlong: 'x', tower: 'B', src: 'Drawing Book 6 (WTCI-000023-L pp. 149 .. 152): interior columns to Floor 1, placed by the ordinate strings of A-B-12 / A-B-10', tag: 'col:towerB:interior' });
  // type 216 (1406B's lowest piece): 12WF36, a plate 1-3/16" x 16" across its flanges' tips on either side of the web (3-AB2-6; v2.14.7: on the flanges' faces before, ASSUMED then)
  for (const c of data.interior as { id: string; x: number; z: number; pieces: { el0: number; el1: number; shape: string; cover?: { t: number; w: number; type: string } }[] }[])
    for (const p of c.pieces) if (p.cover) {
      const s = wf[p.shape], a = s.bf / 2 * IN, t = p.cover.t * IN, hw = p.cover.w / 2 * IN, R = 0.5 * IN, at = `Drawing Book 6 p. 152: column ${c.id}B, El ${p.el0} - ${p.el1.toFixed(2)}, type ${p.cover.type} (3-AB2-6): ${p.shape} + PL ${p.cover.t}" x ${p.cover.w}"`;
      for (const sg of [-1, 1]) {
        w.solid({ ...boxMinMax([c.x + Math.min(sg * a, sg * (a + t)), yOf(p.el0), c.z - hw], [c.x + Math.max(sg * a, sg * (a + t)), yOf(p.el1), c.z + hw]), mat: MAT, src: `${at} across the flanges' tips`, tag: `col:towerB:interior:${c.id}:cover` });
        for (const sz of [-1, 1]) polyPlate(w, [c.x + sg * a, (yOf(p.el0) + yOf(p.el1)) / 2, c.z + sz * s.d / 2 * IN], [-sg, 0, 0], [0, 0, sz], [[0, 0], [R, 0], [0, R]], (p.el1 - p.el0) - 2 * R, { mat: MAT, src: `${at}: 1/2" fillet, plate to flange`, tag: `col:towerB:interior:${c.id}:weld` });
      }
    }
  const tr = buildTrusses(w);
  return { notes: [...core.notes, ...inner.notes, ...tr.notes, ...data.notes], cavities: [...core.cavities, ...tr.cavities] };
}

interface Box { B: number; D: number; T1: number; W1: number; T2: number }
interface Truss { name: string; col: string; za: number; xa: { col: number; S: number; N: number }; apex: number; through: boolean; tieEl: number;
  members: { S: Box; N: Box; tie: { ch: string; T1: number; W1: number }; postS: Box; postN: Box }; names: string[]; channel: number[] }

function buildTrusses(w: World): { notes: string[]; cavities: Cavity[] } {
  const [CX, CZ] = cols.centre, cavities: Cavity[] = [];
  const colPiece = (id: string, el: number) => (data.core as { id: string; pieces: { el0: number; el1: number; type?: string; B?: number; D?: number; T1?: number; T2?: number }[] }[]).find(c => c.id === id)!.pieces.find(p => p.el0 <= el && el <= p.el1)!;
  for (const t of data.trusses as Truss[]) {
    // the truss's plane: u = Tower A's x along the row (world -z), e = El; across = Tower A's z (world +x)
    const O = (a: number): [number, number, number] => [CX + t.za + a * IN, yOf(0), CZ];
    const X: [number, number, number] = [0, 0, -1], V: [number, number, number] = [0, 1, 0];
    const box = (u0: number, u1: number, e0: number, e1: number, a0: number, a1: number, src: string, tag: string) =>
      w.solid({ ...boxMinMax([CX + t.za + a0 * IN, yOf(e0), CZ - u1], [CX + t.za + a1 * IN, yOf(e1), CZ - u0]), mat: MAT, src, tag });
    const tagT = `col:towerB:truss:${t.name}`;
    const [chD, chBf, chTf, chTw] = t.channel, tie = t.members.tie;
    const tieTop = t.tieEl + chD / 2 * IN, tieBot = t.tieEl - chD / 2 * IN;
    const uC = t.xa.col, uS = t.xa.S, uN = t.xa.N;
    // ---------------------------------------------------------------- the posts (box columns), El 241 to a 1" bearing plate under the tie
    for (const [side, u, P, nm] of [['S', uS, t.members.postS, t.names[3]], ['N', uN, t.members.postN, t.names[4]]] as [string, number, Box, string][]) {
      // every post bears on the underside of the tie's plate at mid depth (detail B, 3-B3-12: the plate runs over the post, "finish"
      // both faces, the channels stop short of the joint); v2.0.32 did this only for posts narrower than the channels' gap, the others
      // stood under the channels' bottom flanges (v2.0.40, the user: the bracing did not reach the web)
      const seat = t.tieEl - tie.T1 / 2 * IN;
      const top = seat - IN, b = P.B / 2 * IN, src = `${SRC_T}: post ${nm} (${side} of the tube; 3-B1-49 ${P.B}" x ${P.D}"), El 241 - ${top.toFixed(2)} on base plate 602A`;
      const d = P.D / 2, t2 = P.T2, t1 = P.T1;
      box(u - b, u - b + t2 * IN, 241, top, -d, d, `${src}; PL2 ${t2}" x ${P.D}"`, `${tagT}:post`);
      box(u + b - t2 * IN, u + b, 241, top, -d, d, `${src}; PL2 ${t2}" x ${P.D}"`, `${tagT}:post`);
      box(u - b + t2 * IN, u + b - t2 * IN, 241, top, -d + 0.5, -d + 0.5 + t1, `${src}; PL1 ${t1}" x ${P.W1}", 1/2" in (section 1-1)`, `${tagT}:post`);
      box(u - b + t2 * IN, u + b - t2 * IN, 241, top, d - 0.5 - t1, d - 0.5, `${src}; PL1 ${t1}" x ${P.W1}", 1/2" in (section 1-1)`, `${tagT}:post`);
      box(u - b, u + b, top, seat, -d, d, `${SRC_T}: post ${nm}: 1" bearing plate under the tie's plate (ASSUMED; 3-B3-16: the tie ground for full bearing)`, `${tagT}:post`);
      const v = [CX + t.za + (-d + 0.5 + t1) * IN, yOf(241), CZ - (u + b - t2 * IN), CX + t.za + (d - 0.5 - t1) * IN, yOf(top), CZ - (u - b + t2 * IN)];
      cavities.push({ min: [v[0], v[1], v[2]], max: [v[3], v[4], v[5]], why: `${nm}: closed by the ground and its bearing plate` });
    }
    // ---------------------------------------------------------------- the tie: two channels toes out, the plate at mid depth between them
    const u0 = uS - t.members.postS.B / 2 * IN, u1 = uN + t.members.postN.B / 2 * IN, hw = tie.W1 / 2;
    const srcTie = `${SRC_T}: tie ${t.names[2]} (section 2-2): ${tie.ch} x 2, toes out, and PL ${tie.T1}" x ${tie.W1}" at mid depth; from post to post`;
    // v2.0.40 (detail B, 3-B3-12): at each end the diagonal lands on the plate and the post bears under it; the channels stop short of
    // the joint: at the diagonal's inner edge on the plate or the post's inner face, whichever is nearer the middle (their ends square,
    // ASSUMED: the detail draws them closing in toward the plate, section 2-2 of 3-B3-16)
    const dSeat = t.tieEl + tie.T1 / 2 * IN;
    const chEnd = (uP: number, M: Box, post: Box) => {
      const run = uP - uC, rise = t.tieEl - t.apex, L = Math.hypot(run, rise), dir = Math.sign(run);
      const d0 = run / L, d1 = rise / L, e0 = -d1, e1 = d0, B = M.B / 2 * IN;
      let inner = uP - dir * post.B / 2 * IN;
      for (const c of [-B, B]) { const sv = (dSeat - t.apex - e1 * c) / d1, u = uC + e0 * c + d0 * sv; if (Math.abs(u - uC) < Math.abs(inner - uC)) inner = u; }
      return inner;
    };
    const c0 = chEnd(uS, t.members.S, t.members.postS), c1 = chEnd(uN, t.members.N, t.members.postN);
    for (const sg of [-1, 1]) {
      const a0 = sg > 0 ? hw : -hw - chTw, a1 = sg > 0 ? hw + chTw : -hw;
      box(c0, c1, tieBot, tieTop, a0, a1, `${srcTie}; channel web, stopped short of the joints (detail B)`, `${tagT}:tie`);
      const f0 = sg > 0 ? hw + chTw : -hw - chBf, f1 = sg > 0 ? hw + chBf : -hw - chTw;
      box(c0, c1, tieTop - chTf * IN, tieTop, f0, f1, `${srcTie}; channel flange (its slope ASSUMED square)`, `${tagT}:tie`);
      box(c0, c1, tieBot, tieBot + chTf * IN, f0, f1, `${srcTie}; channel flange (its slope ASSUMED square)`, `${tagT}:tie`);
    }
    const cp = colPiece(t.col, t.tieEl), cB = t.through ? (cp.B! / 2) * IN : 0;
    const spans: [number, number][] = t.through ? [[u0, uC - cB], [uC + cB, u1]] : [[u0, u1]];
    for (const [a, b] of spans) box(a, b, t.tieEl - tie.T1 / 2 * IN, t.tieEl + tie.T1 / 2 * IN, -hw, hw, srcTie + (t.through ? `; stopped at ${t.col}B's faces (detail C, ASSUMED)` : ''), `${tagT}:tie`);
    // ---------------------------------------------------------------- the diagonals: boxes from the apex to the posts' workpoints
    // TT607 / TT907 (detail A2, 3-B3-10): the column above runs down through the apex; the diagonals frame into its faces (full
    // penetration) and it ends under them ("finish"), with a 1/2" plate inside it at El 310.  v2.0.20 - 31 stood it on the apex with the
    // diagonals meeting on its centre line, which left it touching them along an edge only (found by the floating-steel check).
    const tt = t.name.startsWith('TT');
    const cApex = t.through ? colPiece(t.col, t.apex - 0.01) : tt ? colPiece(t.col, t.apex + 0.01) : null;
    // PT507 / PT1007 (detail A1, 3-B3-9): the column stands on a cap PL 24" x 4" x 4'-6" (Fy as the column; 24" along the truss, 4'-6"
    // across) whose top is El 310; the diagonals stop under it against a PL 3" (PT507) / 2" (PT1007) on the centre line between them
    // (full penetration).  PT707 / PT806 (detail A3, 3-B3-11): cap PL 28" x 6" x 2'-8" with its top at El 296, the diagonals meeting on
    // the centre line under it (their stiffeners inside, section 4-4, not built).  v2.0.18 - 31 had neither cap nor plate (v2.0.32).
    const apexDet = /^PT(507|1007)$/.test(t.name) ? 'A1' : /^PT(707|806)$/.test(t.name) ? 'A3' : '';
    const capT = apexDet === 'A1' ? 4 : apexDet === 'A3' ? 6 : 0, midT = t.name === 'PT507' ? 3 : t.name === 'PT1007' ? 2 : 0;
    const eTop = t.apex - capT * IN;
    if (apexDet) {
      const [cu, ca, cl] = apexDet === 'A1' ? [24, 54, `24" x 4" x 4'-6"`] : [28, 32, `28" x 6" x 2'-8"`];
      box(uC - cu / 2 * IN, uC + cu / 2 * IN, eTop, t.apex, -ca / 2, ca / 2, `${SRC_T}: detail ${apexDet} (3-B3-${apexDet === 'A1' ? 9 : 11}): cap PL ${cl} under ${t.col}B, its top El ${t.apex}`, `${tagT}:cap`);
      if (midT) {
        let eLow = eTop;
        for (const [uP, M] of [[uS, t.members.S], [uN, t.members.N]] as [number, Box][]) {
          const run = Math.abs(uP - uC), rise = t.apex - t.tieEl, L = Math.hypot(run, rise);
          eLow = Math.min(eLow, t.apex - midT / 2 * IN * rise / run - (M.B / 2) * IN * L / run);
        }
        const Dm = Math.max(t.members.S.D, t.members.N.D) / 2;
        box(uC - midT / 2 * IN, uC + midT / 2 * IN, eLow, eTop, -Dm, Dm, `${SRC_T}: detail A1 (3-B3-9): PL ${midT}" on the centre line between the diagonals, full penetration`, `${tagT}:apex`);
      }
    }
    if (tt && cApex) {
      const B2 = cApex.B! / 2, D2 = cApex.D! / 2, t1 = cApex.T1!, t2 = cApex.T2!;
      // the lowest point where a diagonal's lower face meets the column's face
      let eBot = t.apex;
      for (const [uP, M] of [[uS, t.members.S], [uN, t.members.N]] as [number, Box][]) {
        const run = Math.abs(uP - uC), rise = t.apex - t.tieEl, L = Math.hypot(run, rise);
        eBot = Math.min(eBot, t.apex - B2 * IN * rise / run - (M.B / 2) * IN * L / run);
      }
      const cs = `${SRC_T}: column ${t.col}B carried down through the apex (detail A2, 3-B3-10), El ${eBot.toFixed(2)} - ${t.apex}, as its El ${t.apex} piece (type ${cApex.type}, ${cApex.B}" x ${cApex.D}")`;
      box(uC - B2 * IN, uC - B2 * IN + t2 * IN, eBot, t.apex, -D2, D2, `${cs}; PL2 ${t2}"`, `${tagT}:col`);
      box(uC + B2 * IN - t2 * IN, uC + B2 * IN, eBot, t.apex, -D2, D2, `${cs}; PL2 ${t2}"`, `${tagT}:col`);
      box(uC - B2 * IN + t2 * IN, uC + B2 * IN - t2 * IN, eBot, t.apex, -D2 + 1.5, -D2 + 1.5 + t1, `${cs}; PL1 ${t1}", 1 1/2" in`, `${tagT}:col`);
      box(uC - B2 * IN + t2 * IN, uC + B2 * IN - t2 * IN, eBot, t.apex, D2 - 1.5 - t1, D2 - 1.5, `${cs}; PL1 ${t1}", 1 1/2" in`, `${tagT}:col`);
      box(uC - B2 * IN + t2 * IN, uC + B2 * IN - t2 * IN, t.apex - 0.5 * IN, t.apex, -D2 + 1.5 + t1, D2 - 1.5 - t1, `${cs}; PL 1/2" inside it at El ${t.apex} (detail A2)`, `${tagT}:col`);
      box(uC - B2 * IN, uC + B2 * IN, eBot - 0.5 * IN, eBot, -D2, D2, `${cs}; its foot closed by a 1/2" plate (ASSUMED: the detail draws the end "finish")`, `${tagT}:col`);
    }
    for (const [side, uP, M, nm] of [['S', uS, t.members.S, t.names[0]], ['N', uN, t.members.N, t.names[1]]] as [string, number, Box, string][]) {
      const P: P2 = [uC, t.apex], Q: P2 = [uP, t.tieEl], L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
      const d: P2 = [(Q[0] - P[0]) / L, (Q[1] - P[1]) / L], e: P2 = [-d[1], d[0]], dir = Math.sign(uP - uC);
      const post = side === 'S' ? t.members.postS : t.members.postN;
      // on the tie's plate at mid depth (detail B, 3-B3-12, full penetration; v2.0.40: every diagonal, the channels stopped short of
      // the joint), under the apex
      const clips: [P2, number][] = [[[0, -1], -dSeat], [[0, 1], eTop],
        [[-dir, 0], -dir * (uC + dir * (cApex ? (cApex.B! / 2) * IN : midT / 2 * IN))],     // its side of the column's centre line / face / the apex plate
        [[dir, 0], dir * (uP + dir * post.B / 2 * IN)]];                         // the post's outer face
      const slice = (c0: number, c1: number): P2[] => {
        let p: P2[] = [[P[0] - d[0] * 3 + e[0] * c0, P[1] - d[1] * 3 + e[1] * c0], [Q[0] + d[0] * 3 + e[0] * c0, Q[1] + d[1] * 3 + e[1] * c0],
          [Q[0] + d[0] * 3 + e[0] * c1, Q[1] + d[1] * 3 + e[1] * c1], [P[0] - d[0] * 3 + e[0] * c1, P[1] - d[1] * 3 + e[1] * c1]];
        for (const [n, c] of clips) p = clip2(p, n, c);
        return p;
      };
      const src = `${SRC_T}: diagonal ${nm} (${M.B}" x ${M.D}", section 1-1), apex El ${t.apex} on ${t.col}B to the ${side} post at El ${t.tieEl}`;
      const B = M.B / 2 * IN, t2 = M.T2 * IN, dd = M.D / 2;
      for (const [c0, c1] of [[-B, -B + t2], [B - t2, B]]) polyPlate(w, O(0), X, V, slice(c0, c1), M.D * IN, { mat: MAT, src: `${src}; PL2 ${M.T2}" x ${M.D}"`, tag: `${tagT}:diag` });
      for (const a of [-dd + 0.5 + M.T1 / 2, dd - 0.5 - M.T1 / 2]) polyPlate(w, O(a), X, V, slice(-B + t2, B - t2), M.T1 * IN, { mat: MAT, src: `${src}; PL1 ${M.T1}" x ${M.W1}", 1/2" in`, tag: `${tagT}:diag` });
    }
  }
  return { notes: [`Tower B: ${data.trusses.length} core trusses over the tube (PT507, TT607, PT707, PT806, TT907, PT1007) with their posts`], cavities };
}
