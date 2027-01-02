"""v2.23.1: the masonry of B1 (Service Level, El 294'-0") in Tower A -> data/tower_a/b1_walls.json (src/building/b1_walls.ts builds it).
usage: python tools/plans/b1_walls.py <b1_solids.json from tools/plans/b6_dump.ts ... 292 312>

The rules are B2's (b2_walls.py): every face from its dimension string; the columns' 3" block first, tight on the steel, the walls up to it; no block in steel; where a wall and a column's block would step by an inch or
two they are flush.  E(ft, in), N(ft, in) are the sheets' strings; which figure comes from where: docs/readings/b1_architecture.md (D the core, E outside it, G the doors).  The base building is A-A-16 rev 24 / A-A-17 rev 20,
Stair J-4 A-A-18 rev 11; outside the core the 1/8" sheet has walls without a figure: those stand on what is built beside them (a column's block, an opening's edge, a wall run on) and say ASSUMED.
A wall with facing tile is one course of glazed face block, 6" + 2" = 8" (A-A-17's note).  What the tenants drew (the commissary's zigzag walls, N.I.C.) is not built, but the one that closes the plenum."""
import json, os, re, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import block_cut
from wall_level import C, IN, Level, E, N, T3, ROOT
FL, TOP = 294., 310.

class B1(Level):
    """Floor 1 over it: a slab of 11" and 10 1/2", 5" to 7" over the core's N - S corridor; its beams' casings, the walls' concrete beams, the escalators' pit"""
    def __init__(self, dump):
        super().__init__(dump, FL, TOP, 'b1', 'f1', '[12]:|str:f1'); block_cut.CONC = re.compile(r'^arch:(?:b1|f1):(slab|casing|hh|band|collar|edge|corner|wallbeam|pit)|^edge$')
    def top_out(self, _):
        """RULES 227 on a floor of several thicknesses: a wall with a floor over it was cut at that floor's underside when it was laid; where its thickness stands out past the floor's edge, in a shaft, it ends at the same
        height and the floor's concrete runs out to its face"""
        kit, boxes = self.kit, self.boxes; F = TOP; near = [b for b in self.B if b.hi[1] > 308 and b.lo[1] < F]
        box = lambda b: (float(b.lo[0]), float(b.lo[2]), float(b.hi[0]), float(b.hi[2]), float(b.lo[1]), float(b.hi[1]))
        SL = np.array([box(b) for b in near if re.match(r'arch:f1:(slab|band)', b.tag) and b.hi[1] > 309.4]); CO = np.array([box(b) for b in near if block_cut.CONC.match(b.tag) and b.hi[1] > 309.02])
        ST = np.array([box(b) for b in near if re.match(r'str:f1:beam', b.tag) and min(b.hi[0] - b.lo[0], b.hi[2] - b.lo[2]) > .2])
        hit = lambda A, r, e: A[(A[:, 0] < r[2] + e) & (A[:, 2] > r[0] - e) & (A[:, 1] < r[3] + e) & (A[:, 3] > r[1] - e)]
        def under(r):
            for e in (.02, .3, 1.5):
                q = hit(SL, r, e)
                if len(q): return float(q[:, 4].min())
            return 309.0833
        def less(rs, o, e=2e-3):
            out = []
            for x0, z0, x1, z1 in rs:
                a0, b0, a1, b1 = max(x0, o[0]), max(z0, o[1]), min(x1, o[2]), min(z1, o[3])
                if a1 - a0 < e or b1 - b0 < e: out.append((x0, z0, x1, z1)); continue
                out += [q for q in ((x0, z0, x1, b0), (x0, b1, x1, z1), (x0, b0, a0, b1), (a1, b0, x1, b1)) if q[2] - q[0] > e and q[3] - q[1] > e]
            return out
        bare, n = {}, 0
        for g in list(boxes):
            if g[6] not in ('cmu', 'grout', 'parge', 'insul') or g[4] < 309.06: continue
            r = (g[0], g[2], g[3], g[5]); q = hit(SL, r, -.004)
            if len(q) and abs(q[:, 4] - g[4]).min() < .012: continue      # (it ends under a floor, a thin one)
            u = under(r); n += 1
            if g[4] <= u + .003: continue
            if g[6] in ('cmu', 'parge'):
                R = [r]
                for o in hit(CO, r, -.002): R = less(R, o)
                bare.setdefault(round(u, 4), []).extend(R)
            if g[1] > u - .01: boxes.remove(g)
            else: g[4] = round(u, 5)
        for p in list(kit.prisms):
            P = p['pts']; top = max(q[1] for q in P); us = [q[0] for q in P]; r = (min(us), p['n'][0], max(us), p['n'][1]) if p['axis'] == 'x' else (p['n'][0], min(us), p['n'][1], max(us))
            if top < 309.06: continue
            q = hit(SL, r, -.004); u = under(r)
            if len(q) and abs(q[:, 4] - top).min() < .012 or top <= u + .003: continue
            Q = []
            for a, b in zip(P, P[1:] + P[:1]):
                if a[1] <= u: Q.append(list(a))
                if (a[1] - u) * (b[1] - u) < 0: t = (u - a[1]) / (b[1] - a[1]); Q.append([round(a[0] + (b[0] - a[0]) * t, 5), round(u, 5)])
            Q = [v for i, v in enumerate(Q) if abs(v[0] - Q[i - 1][0]) + abs(v[1] - Q[i - 1][1]) > 1e-4]; n += 1
            if len(Q) > 2: p['pts'] = Q
            else: kit.prisms.remove(p)
        WB = np.array([g[:6] for g in boxes if g[6] in ('cmu', 'grout', 'parge') and g[4] > 308.9]); PB = [(min(q[0] for q in p['pts']), p['n'][0], max(q[0] for q in p['pts']), p['n'][1], max(q[1] for q in p['pts'])) if p['axis'] == 'x' else (p['n'][0], min(q[0] for q in p['pts']), p['n'][1], max(q[0] for q in p['pts']), max(q[1] for q in p['pts'])) for p in kit.prisms]
        put, skip = 0., {}; kit.INSIDE = self.INSIDE = []
        for u, rs in bare.items():
            xs = sorted({round(v, 4) for r in rs for v in (r[0], r[2])}); zs = sorted({round(v, 4) for r in rs for v in (r[1], r[3])}); cells = set(); ix, iz = {v: i for i, v in enumerate(xs)}, {v: i for i, v in enumerate(zs)}
            for r in rs: cells |= {(i, j) for i in range(ix[round(r[0], 4)], ix[round(r[2], 4)]) for j in range(iz[round(r[1], 4)], iz[round(r[3], 4)])}
            while cells:
                i, j = min(cells); i1, j1 = i + 1, j + 1
                while (i1, j) in cells: i1 += 1
                while all((k, j1) in cells for k in range(i, i1)): j1 += 1
                cells -= {(a, b) for a in range(i, i1) for b in range(j, j1)}; r = (xs[i], zs[j], xs[i1], zs[j1]); a = (r[2] - r[0]) * (r[3] - r[1])
                if min(r[2] - r[0], r[3] - r[1]) < .02: continue
                w = hit(ST, r, 0); ov = (np.minimum(w[:, 2], r[2]) - np.maximum(w[:, 0], r[0]) > .6 * (r[2] - r[0])) & (np.minimum(w[:, 3], r[3]) - np.maximum(w[:, 1], r[1]) > .6 * (r[3] - r[1])) if len(w) else np.array([])
                if ov.any(): skip['over a beam'] = skip.get('over a beam', 0) + a; continue
                if not len(hit(CO, r, .05)): skip['no floor beside it'] = skip.get('no floor beside it', 0) + a; continue
                o = WB[(WB[:, 0] < r[2] - .002) & (WB[:, 3] > r[0] + .002) & (WB[:, 2] < r[3] - .002) & (WB[:, 5] > r[1] + .002)]; u1 = max([u, *o[:, 4], *(t for x0, z0, x1, z1, t in PB if x0 < r[2] - .002 and x1 > r[0] + .002 and z0 < r[3] - .002 and z1 > r[1] + .002)])      # (where two walls cross, over the higher one)
                if u1 > F - .05: continue
                kit.cast((r[0], u1, r[1]), (r[2], F, r[3]), f'the floor over it, its concrete run out to the face of the wall under it, {round(F - u, 2)} ft (RULES 227)'); put += a
        print(f'walls\' tops under Floor 1: {n} pieces looked at; its concrete run out over {put:.1f} sq ft; left open', {k: round(v, 1) for k, v in skip.items()})
L = B1(sys.argv[1])
W, U, dr, by, door, kit, SH, S = L.W, L.U, L.dr, L.by, L.door, L.kit, L.SH, L.stop
A16, A17, A18, M12, AB, AAA = 'A-A-16 rev 24', 'A-A-17 rev 20', 'A-A-18 rev 11, plan at El 294', 'M-A-12 rev 4', 'A-AB-238 rev 9', 'ASSUMED'
GL = 'glazed face block on the corridor\'s side, 6" + 2" (A-A-17\'s note)'; B6_ = f'{A17}: 6" block'; g = 1.25 * IN
def X(name, n0, n1, e0, e1, s, holes=(), **k): W(name, 'x', N(*n0), N(*n1), E(*e0) if isinstance(e0, tuple) else e0, E(*e1) if isinstance(e1, tuple) else e1, 0, s=s, holes=holes, **k)      # (an east - west wall between the strings n0 and n1, from e0 to e1)
def Z(name, e0, e1, n0, n1, s, holes=(), **k): W(name, 'z', E(*e0), E(*e1), N(*n0) if isinstance(n0, tuple) else n0, N(*n1) if isinstance(n1, tuple) else n1, 0, s=s, holes=holes, **k)        # (a north - south wall)

# ------------------------------------------------------------------------------------------------ 1. the columns' 3" block
OUT, OUTF, IF, IT = -N(208, 5), -N(208, 11), -N(205, 7), -N(205, 5)      # (the outer wall's faces, 1'-3" / 1'-9" outside the reference lines; the block's inside face, 1'-7" inside them, and the facing tile's, 1'-9": A-A-18, A-A-16's string at N 40)
DEEP = ('136', '139', '142', '145', '148', '151', '215', '218', '221', '224', '227', '230', '233', '236', '239', '242', '245', '248', '251', '309', '312', '412', '415', '418', '421', '424')      # in tiled walls
BRK = lambda ft: N(ft, 10.5); BRK_ = lambda ft: N(ft, 3.5)                   # A-AB-238 A - D: 4" face brick and its joint round the columns beside an opening to the loading platform, 6'-7" clear
WAT = {'133': dict(hi=E(91, 10)), '136': dict(lo=E(85, 4)), '151': dict(hi=E(32)), '218': dict(hi=BRK(141)), '221': dict(lo=BRK_(135)), '224': dict(hi=BRK(121)), '227': dict(lo=BRK_(115)), '233': dict(hi=BRK(91)), '236': dict(lo=BRK_(85)),
       '245': dict(hi=BRK(51)), '248': dict(lo=BRK_(45)), '251': dict(hi=BRK(31)), '254': dict(lo=BRK_(25)), '303': dict(hi=E(11, 9)), '312': dict(lo=E(45, 4)), '315': dict(hi=E(51, 10)), '412': dict(hi=N(41, 10))}
BARE = ('101', '103', '106', '109', '112', '459', '448', '445', '442', '433', '415', '412', '403', '401', '359', '357', '354', '351', '348', '345', '342', '339', '336', '333', '330', '318', '301')      # no outer wall stands behind them on A-A-16
p5, p6, s5, s6 = N(146, 8), N(146, 10), N(141, 3.5), N(127, 1.5); cw, ce = E(170, 6), E(36, 6)
AT = {'501': ('WENS', dict(W=cw, N=p5, S=s5)), '502': ('WENS', dict(N=p5, S=s5)), '503': ('WENS', dict(N=p5, S=s5)), '504': ('WNS', dict(N=p5, S=s5)), '505': ('ENS', dict(S=s5)), '506': ('WENS', dict(N=p6, S=s5)), '507': ('WENS', dict(N=p6, S=s5)),
      '508': ('WENS', dict(N=p6, S=s5, E=ce)), '601': ('WENS', dict(W=cw, S=s6)), '602': ('WENS', dict(S=s6)), '603': ('WENS', dict(E=E(127, 11), S=s6)), '604': ('WNS', dict(S=N(127, 2))), '605': ('ENS', dict(S=s6)), '606': ('WENS', dict(S=s6)),
      '607': ('WENS', dict(S=s6)), '608': ('WENS', dict(S=s6, E=ce)), '701': ('WENS', dict(W=cw, S=N(106, 7))), '702': ('WENS', dict(S=N(107, 1))), '703': ('WENS', dict(E=E(116, 9), S=N(106, 7))), '705': ('ENS', {}), '706': ('WENS', dict(S=N(107, 1))),
      '707': ('WENS', dict(S=N(107, 1))), '708': ('WENS', dict(S=N(106, 7), E=ce)), '801': ('WEN', dict(W=cw)), '802': ('WENS', dict(S=N(96, 7.5))), '803': ('WEN', dict(E=E(116, 9))), '804': ('ENS', dict(S=N(96, 7.5))), '805': ('WEN', {}),
      '806': ('WENS', dict(S=N(96, 7.5))), '807': ('WEN', dict(E=ce)), '901': ('WES', dict(W=cw)), '902': ('WES', {}), '903': ('WENS', dict(E=E(127, 4), N=N(80, 2.5))), '904': ('WNS', dict(N=N(80))), '905': ('ENS', dict(N=N(80))), '906': ('WENS', dict(N=N(80))),
      '907': ('WES', {}), '908': ('WES', {}), '1001': ('WENS', dict(W=cw, N=N(65, 4.5), S=N(60, 6))), '1002': ('WENS', dict(N=N(65, 4.5))), '1003': ('WENS', dict(N=N(65, 4.5))), '1004': ('WNS', dict(N=N(65, 4.5))), '1005': ('ENS', dict(N=N(65, 4.5), S=N(60, 6))),
      '1006': ('WENS', dict(N=N(65, 4.5), S=N(60, 6))), '1007': ('WENS', dict(N=N(65, 4.5))), '1008': ('WENS', dict(N=N(65, 4.5), S=N(60, 6))), '1101': ('WENS', dict(E=E(172, 7))), '1102': ('WENS', dict(W=E(154, 7), S=N(174, 11))),
      '1103': ('WENS', dict(S=N(174, 11))), '1104': ('WENS', dict(S=N(174, 11))), '1105': ('WENS', dict(E=E(92, 6), S=N(174, 11))), '509': ('WENS', dict(W=E(14, 4), E=E(12, 10), N=N(144, 7), S=N(142, 7))),
      '1009': ('WENS', dict(W=E(24, 2), E=E(22, 10), N=N(64, 7), S=N(62, 7))), '1209': ('WENS', dict(W=E(24, 2), E=E(22, 10), N=N(32), S=N(30)))}
WALLC = lambda c: len(c) == 3 and c[0] in '1234'
for c in sorted(SH):
    if WALLC(c):
        t = c in DEEP; L.wall_col(c, f'A-A-16: column {c}: 3" block round it, tight on the steel (A-A-5), out to the outer wall; its inside face 1\'-7" from the reference line' + (', and 2" of facing tile' if t else ''), IT if t else IF, OUT, c in BARE, **WAT.get(c, {}))
    elif c != '704':
        k, at = AT.get(c, ('WENS', {})); L.col(c, f'A-A-16 / A-A-17: column {c}: 3" block round it, tight on the steel (A-A-5)' + (', and 2" of facing tile' if c in ('509', '1009', '1209') else ''), k, **at)
L.close_columns()

# ------------------------------------------------------------------------------------------------ 2. the core: its outer walls, the north row with its shafts and closets
WC, WT, ET, EC = (107, 3), (106, 7), (100, 7), (99, 11)      # the N - S corridor's walls, their far faces and their tiled ones
CO = f'{A17}: {GL}'
DS3, DPN = by(N(108, 8), -1, 3.75), N(150)
HOSE = [(N(149, 7), N(147, 5), FL + 3., FL + 6., 1), (N(59, 8), N(57, 6), FL + 3., FL + 6., 1)]      # the two hose cabinets, 2'-2" wide (A-A-17); their height as on B2
ent = lambda m, w: (m - w / 2 - .0125, m + w / 2 + .0125, FL, FL + .125 * IN + 7 + 11.5 * IN, 1)      # an elevator's entrance, 7'-6" high, its lantern's box over it (A-AB-240 rev 6)
CH = (N(105, 9), N(99, 5)); CHM = (CH[0] + CH[1]) / 2      # A-AB-238 H, J: the bundle and letter box's aluminum front, 6'-4" long, from an inch off 705's block
Z('Corridor, west wall, north part', WC, WT, (152, 11.5), (126, 6), CO + ' (E 107\'-3" / 106\'-7")', [HOSE[0]]); Z('Corridor, west wall, middle part', WC, WT, (117, 2), (95, 11.5), CO + ' (E 107\'-3" / 106\'-7")'); Z('Corridor, west wall, south part', WC, WT, (80, 8), (53, 6), CO + ' (E 107\'-3" / 106\'-7")', [HOSE[1]])
Z('Corridor, east wall, north part', ET, EC, (152, 11.5), (95, 11.5), CO + ' (E 100\'-7" / 99\'-11")', [dr(DS3, 3.75), (CH[0], CH[1], FL + 2 + 10 * IN, FL + 5 + 10 * IN, 1), (CHM - 1 - .5 * IN, CHM + 1 + .5 * IN, FL, FL + 2 + .5 * IN, 1)])
DMP = N(57)
Z('Corridor, east wall, south part', ET, EC, (80, 8), (53, 6), CO + ' (E 100\'-7" / 99\'-11")', [dr(DMP, 5.)])
door('Stair 3', 'z', E(*ET), E(*EC), DS3, 3.75, 7, 1, 1, 'A-7 / R, 5', A17, push=1); door('the U.S. Mail Room', 'z', E(*ET), E(*EC), DMP, 5, 7, 0, 1, 'B-2 / T, 13', A17, leaves=2, key='push')
door('the letter box', 'z', E(*ET), E(*EC), CHM, 2, 2, -1, -1, 'A-28 / R, 1', f'{AB}, details H and J: "2\'-0" wide H.M. door with 4-sided frame with neoprene gasket", under the box; A-A-17: "access door below mail & bundle chute"', base=FL, sill=g)
CRS = f'{A17}: the cross corridor, {GL}; its three pairs of doors were gone by 1998 (K 14): left out, its west end closed by a wall (the user, 2027-01-01)'
X('Cross corridor, south wall, west part', (152, 11.5), (152, 3.5), (109, 4), WC, CRS); X('Cross corridor, south wall, east part', (152, 11.5), (152, 3.5), EC, (92, 6), CRS); X('Cross corridor, north wall', (159, 7.5), (158, 11.5), (109, 4), (91, 10), CRS); Z('Cross corridor, west end', (109, 4), (108, 8), (158, 11.5), (152, 11.5), CRS)
Z('Closet of the hose cabinet, west wall', (109, 4), (108, 10), (152, 3.5), p5, B6_ + ' (E 109\'-4" / 108\'-10")')
DSE, DSN = N(181, 9), N(190)      # SS-PA's door by E-A-72 (the curb in b1_concrete.py), and the pair of the plans of 1998 and 2001
SSE = f'{A16}, {A17}: {GL} (E 92\'-6" / 91\'-10")'
Z('Corridor by the sub-station, west wall, south part', (92, 6), (91, 10), (152, 11.5), (146, 2), SSE, [dr(DPN, 2.5)]); Z('Corridor by the sub-station, west wall, north part', (92, 6), (91, 10), -IT, (159, 7.5), SSE, [dr(DSE, up=4 * IN), dr(DSN, 5.)])
door('the Primary Pull Chamber', 'z', E(92, 6), E(91, 10), DPN, 2.5, 7, 1, 1, 'C-13 / R, 1', A17, key='pull')
door('the Electric Sub-Station', 'z', E(92, 6), E(91, 10), DSE, 3, 7, 1, -1, 'D-3 / R, 1', A16, curb=4 * IN, key='push'); L.doors[-1]['cast'] = 1; door('the Electric Sub-Station', 'z', E(92, 6), E(91, 10), DSN, 5, 7, 0, 1, 'D-3 / R, 1', 'the plans of 1998 and 2001 (K 5), a pair for the new equipment, 5\'-0" wide and about N 190: ASSUMED', leaves=2, key='pull')
NB = f'{A17}: the core\'s north row, 6" block'
P20, D14, C1, C2, C3 = by(U('506', 'E'), 1), by(E(139), -1), E(83, 3), E(72, 1), E(49, 6)
HD = 'a door into the hoistway on the plans of 1998 and 2001 (K 9), on no dimensioned sheet: type A-3 as the pits\' doors, 6" clear of what stands beside it, ASSUMED (the user, 2027-01-01)'
X('North row, pits\' north wall, west part', (141, 9.5), (141, 3.5), (173, 3), WC, NB + ' (N 141\'-9 1/2" / 141\'-3 1/2")', [dr(D14)]); X('North row, pits\' north wall, east part', (141, 9.5), (141, 3.5), EC, (36, 8), NB + ' (N 141\'-9 1/2" / 141\'-3 1/2")', [dr(P20)])
door('the hoistway of elevator 14', 'x', N(141, 9.5), N(141, 3.5), D14, 3, 7, 1, -1, 'A-3 / Y, 1', HD, sill=g, key='pull'); door('the hoistway of elevator 20', 'x', N(141, 9.5), N(141, 3.5), P20, 3, 7, 1, -1, 'A-3 / Y, 1', HD, sill=g, key='pull')
X('North row, pits\' south wall, west part', (127, 7.5), (127, 1.5), (170, 6), (117, 6), NB + ' (N 127\'-7 1/2" / 127\'-1 1/2")'); X('North row, pits\' south wall, east part', (127, 7.5), (127, 1.5), EC, (36, 8), NB + ' (N 127\'-7 1/2" / 127\'-1 1/2")')
CW = f'{A17}: the core\'s west wall, 6" block (E 170\'-6" / 170\'-0")'
Z('Core, west wall, by 501', (170, 6), (170,), U('501', 'S'), U('601', 'N'), CW); Z('Core, west wall, between 601 and 701', (170, 6), (170,), U('601', 'S'), U('701', 'N'), CW); Z('Core, west wall, hoistway 36', (170, 6), (170,), U('701', 'S'), U('801', 'N'), CW); Z('Core, west wall, south row', (170, 6), (170,), U('901', 'S'), U('1001', 'N'), CW)
TC = f'{A17}: the telephone conduits\' shaft, 6" block'
Z('Telephone conduit shaft west, west wall', (173, 3), (172, 9), (141, 3.5), (133, 9), TC + ' (E 173\'-3" / 172\'-9")'); X('Telephone conduit shaft west, south wall', (134, 3), (133, 9), (172, 9), (170, 6), TC + ' (N 134\'-3" / 133\'-9")')
SB = f'{A17}: 6" block round the shaft'
X('Pipe shaft by 501, north wall', (146, 8), (146, 2), U('501', 'E'), (164, 2), SB + ' (N 146\'-8" / 146\'-2")'); Z('Pipe shaft by 501, east wall', (164, 8), (164, 2), (146, 2), (141, 9.5), SB + ' (3\'-6" clear)')
X('A.C. shaft by 502, north wall', (146, 8), (146, 2), U('502', 'E'), (143, 7), SB + ' (N 146\'-8" / 146\'-2")'); Z('A.C. shaft by 502, east wall', (144, 1), (143, 7), (146, 2), (141, 9.5), SB + ' (4\'-0" clear)')
DTN = E(114, 11)
X('Steam shaft and telephone closet, north wall', (146, 8), (146, 2), U('503', 'E'), U('504', 'W'), SB + ' (N 146\'-8" / 146\'-2")', [dr(DTN, 2.5)]); Z('Steam shaft, east wall', (118, 3), (117, 9), (146, 2), (141, 9.5), SB + ' (8\'-10" clear)'); Z('Pipe shaft by 504, west wall', (110, 10), (110, 4), (146, 2), (141, 9.5), SB + ' (1\'-0" clear)')
door('Telephone Closet N.W.', 'x', N(146, 8), N(146, 2), DTN, 2.5, 7, 1, -1, 'C-1 / P, 1A', A17, key='pull')
Z('Primary pull chamber north, west wall', (98, 8), (98, 2), (152, 3.5), U('505', 'N'), f'{A17}: 6" block (E 98\'-8" / 98\'-2": 5\'-8" clear)')
X('Northeast corridor, core\'s north wall', (146, 10), (146, 2), (92, 6), (36, 6), f'{A17}: {GL} (N 146\'-10" / 146\'-2")', [dr(C1), dr(C2), dr(C3)])
for m, h in ((C1, -1), (C2, 1), (C3, 1)): door('the closet', 'x', N(146, 10), N(146, 2), m, 3, 7, h, -1, 'A-2 / R, 10', A17, key='pull')
for nm, a, b in (('Closet by 506, west wall', (87,), (86, 6)), ('A.C. shaft by 507, west wall', (66, 1), (65, 7)), ('Pipe shaft by 508, west wall', (43,), (42, 6)), ('Pipe shaft by 508, division', (41, 6), (41,))): Z(nm, a, b, (146, 2), (141, 9.5), NB)
Z('A.C. duct in the closet, west wall', (70, 3), (69, 9), (143, 11), (141, 9.5), NB + ' (the slab\'s opening N 143\'-5", SCA-9)'); X('A.C. duct in the closet, north wall', (143, 11), (143, 5), (69, 9), (66, 1), NB + ' (N 143\'-11" / 143\'-5")'); X('Pipe shaft by 508, division of the west part', (144, 3), (143, 9), (42, 6), (41, 6), NB + ', over the slab between its two openings (SCA-9)')
for nm, a, b, c, d in (('Pits 13 and 14, wall between', (149, 6), (149,), '502', '602'), ('Pits 15 and 16, wall between', (128, 5), (127, 11), '503', '603'), ('Pits 19 and 20, wall between', (79, 2), (78, 8), '506', '606'), ('Pits 21 and 22, wall between', (58, 2), (57, 8), '507', '607')): Z(nm, a, b, U(c, 'S'), U(d, 'N'), B6_ + ' (1" + 6" + 1" on A-A-17: the block, as on B2)')
CE = f'{A17}: the core\'s east wall, {GL} (E 37\'-2" / 36\'-6")'
Z('East corridor, core\'s wall by 508', (37, 2), (36, 6), U('508', 'S'), U('608', 'N'), CE); Z('East corridor, core\'s wall between 608 and 708', (37, 2), (36, 6), U('608', 'S'), U('708', 'N'), CE); Z('East corridor, core\'s wall by hoistway 24', (37, 2), (36, 6), U('708', 'S'), U('807', 'N'), CE)

# ------------------------------------------------------------------------------------------------ 3. Carriage Elevator 17, the freight elevators' lobby, F.E. 49 and 50, Stair 3 and the rooms south of it
F17, F49, F50 = E(113, 3), E(112), E(112)
X('F.E. lobby, front of C.E. 17', (127, 2), (126, 6), (117, 6), WT, f'{A17}: {GL} (N 127\'-2" / 126\'-6", 5 1/2" off the slab\'s edge)', [ent(F17, 5 + 2 * IN)]); Z('F.E. lobby, west wall', (117, 4), (116, 8), (127, 2), (117, 2), f'{A17}: {GL} (E 117\'-4" / 116\'-8")')
X('F.E. lobby, front of F.E. 49', (117, 2), (116, 6), (117, 4), WT, f'{A17}: {GL} (N 117\'-2" / 116\'-6")', [ent(F49, 4.5)]); Z('F.E. 49 and 50 shafts, west wall, north part', (117, 3), (116, 9), (116, 6), U('703', 'N'), B6_ + ' (E 117\'-3" / 116\'-9", as on B2)'); Z('F.E. 49 and 50 shafts, west wall, south part', (117, 3), (116, 9), U('703', 'S'), U('803', 'N'), B6_ + ' (E 117\'-3" / 116\'-9": 9\'-6" clear)')
S3 = f'{A17}: Stair 3, 6" block'
X('Stair 3, north wall', (127, 1.5), (126, 8.5), EC, (89, 6), f'{A17}: the row\'s wall made out by 1" + 4" to the stair\'s face, N 126\'-8 1/2"'); Z('Stair 3 and closets, east wall', (90,), (89, 6), (126, 8.5), (96, 7.5), S3 + ' (E 90\'-0" / 89\'-6")')
X('Stair 3, south wall', (108, 2), (107, 8), EC, (90,), S3 + ' (N 108\'-2" / 107\'-8")'); X('Electric closet, north wall', (102, 1.5), (101, 7.5), (98, 7), (90,), B6_ + ' (N 102\'-1 1/2" / 101\'-7 1/2")')
Z('Electric closet and unassigned space, west wall', (99, 1), (98, 7), U('705', 'S'), (96, 7.5), f'{A17} (E 99\'-1" / 98\'-7"); {AB} J: 6" solid cinder block, 10" behind the bundle and letter box', [(N(104, 8), N(102, 2.5), FL, FL + 2 + 9 * IN, 1)])      # (detail J: an opening 2'-5 1/2" wide through the 6" wall behind the box, on a loose lintel: the way into the unassigned space, which has no door on any sheet)

# ------------------------------------------------------------------------------------------------ 4. the four passenger lobbies with their entrances, the pits and rooms behind them
ENT = N(101, 11); DPD = N(109, .5)                     # (the entrances N 103'-11" - 99'-11"; the pits' doors in the middle of the 3'-11" between the rooms' front and the hoistway's wall)
PL = f'{A17}: {GL}, 4" off the slab\'s edge'; RB = f'{A17}: 6" block'
LOB = [('36', '41', '37 and 38', '39 and 40', (162, 4), (161, 8), (152, 5), (151, 9), (162, 8), (162, 2), (151, 11), (151, 5)), ('42', '47', '43 and 44', '45 and 46', (136, 1), (135, 5), (125, 7), (124, 11), (136, 5), (135, 11), (125, 1), (124, 7)),
       ('35', '30', '33 and 34', '31 and 32', (81, 8), (81,), (71, 9), (71, 1), (82,), (81, 6), (71, 3), (70, 9)), ('29', '24', '27 and 28', '25 and 26', (55, 5), (54, 9), (45, 6), (44, 10), (55, 9), (55, 3), (45,), (44, 6))]
for a, b, pa, pb, w0, w1, e0, e1, pw0, pw1, pe0, pe1 in LOB:
    Z(f'Elevator lobby, front of elevator {a}', w0, w1, (111, 8), (95, 11.5), PL, [ent(ENT, 4.), dr(DPD)]); Z(f'Elevator lobby, front of elevator {b}', e0, e1, (111, 8), (95, 11.5), PL, [ent(ENT, 4.), dr(DPD)])
    door(f'the pit of elevators {pa}', 'z', E(*w0), E(*w1), DPD, 3, 7, -1, 1, 'A-3 / R, 1', A17, sill=g); door(f'the pit of elevators {pb}', 'z', E(*e0), E(*e1), DPD, 3, 7, -1, -1, 'A-3 / R, 1', A17, sill=g)
    Z(f'Pit of elevators {pa}, east wall', pw0, pw1, (127, 1.5), (111, 8), RB); Z(f'Pit of elevators {pb}, west wall', pe0, pe1, (127, 1.5), (111, 8), RB)
DST, DJC, DMN, DWO, DWI = E(157, 1.5), E(130, 6), E(79, 1), E(47, 5), by(N(111, 8), -1)      # (the two toilets' doors: 3'-0" by their mark, where the sheet draws 2'-5": between the lobby's wall and the vestibule's)
for nm, a, b, h in (('Elevator lobby, pad storage\'s front', (162, 2), (151, 11), [dr(DST)]), ('Elevator lobby, janitor\'s closet\'s front', (135, 11), (125, 1), [dr(DJC)]), ('Elevator lobby, men\'s front', (81, 6), (71, 3), [dr(DMN)]), ('Elevator lobby, women\'s front', (55, 3), (45,), [dr(DWO)])): X(nm, (111, 8), (111,), a, b, f'{A17}: {GL} (N 111\'-8" / 111\'-0")', h)
door('Elevator Pad Storage', 'x', N(111, 8), N(111), DST, 3, 7, 1, 1, 'C-2 / R, 10', A17, louvre=1, key='pull'); door('Janitor\'s Closet', 'x', N(111, 8), N(111), DJC, 3, 7, 1, 1, 'C-2 / R, 10', A17, louvre=1, key='pull')
door('Men\'s Toilet', 'x', N(111, 8), N(111), DMN, 3, 7, -1, -1, 'C-2 / U, 7A', A17, louvre=2, key='push'); door('Women\'s Toilet', 'x', N(111, 8), N(111), DWO, 3, 7, 1, -1, 'C-2 / T, 6', A17, louvre=2, key='push')
T4 = f'{A17}: 4" block'; GY = f'{A17}: the chase\'s partition, gypsum boards on metal studs, 2 1/2", ceramic tile on it (A-A-4)'
Z('Men\'s toilet, vestibule\'s east wall', (77, 4), (77,), (111, 8), (115, 1), T4 + ' (E 77\'-4" / 77\'-0"; the open way north of it as drawn)'); X('Men\'s toilet, vestibule\'s north wall', (117, 9.5), (117, 5.5), (81, 6), (77,), T4 + ' (N 117\'-9 1/2" / 117\'-5 1/2")')
Z('Men\'s toilet, east chase wall', (72,), (71, 9.5), (125, 10), (111, 8), GY + ' (E 72\'-0")'); X('Men\'s toilet, north chase wall', (126, .5), (125, 10), (81, 6), (71, 9.5), GY + ' (N 125\'-10")'); X('Men\'s toilet, screen wall', (119, 6), (119, 3.5), (74,), (72,), GY + ' (N 119\'-3 1/2", 2\'-0" long)')
Z('Women\'s toilet, west chase wall, south part', (54, 8.5), (54, 6), (121, 4), (111, 8), GY + ' (E 54\'-6")'); Z('Women\'s toilet, west chase wall, north part', (54, 2.5), (54,), (127, 1.5), (121, 4), GY + ' (E 54\'-0": 9\'-0" from the east wall)'); X('Women\'s toilet, chase wall', (121, 4), (120, 9.5), (54, 8.5), (48,), GY.replace('2 1/2"', '6 1/2" over all') + ' (N 120\'-9 1/2")')
X('Women\'s toilet, vestibule\'s north wall', (115, 9), (115, 5), (49, 6), (45,), T4 + ' (N 115\'-9" / 115\'-5")'); Z('Women\'s toilet, vestibule\'s west wall', (49, 6), (49, 2), (115, 5), (111, 8), T4 + ' (E 49\'-6" / 49\'-2")', [dr(DWI)])
door('Women\'s Toilet', 'z', E(49, 6), E(49, 2), DWI, 3, 7, 1, -1, 'C-2 / V, 7A', A17, louvre=2, key='push')
JC = f'{A17}: the janitor\'s closet, 6" block'
Z('Janitor\'s closet, box by 602, east wall', (134,), (133, 6), (127, 1.5), (124, 10.5), JC + ' (E 134\'-0" / 133\'-6")'); X('Janitor\'s closet, box by 602, south wall', (125, 4.5), (124, 10.5), (135, 11), (134,), JC + ' (N 125\'-4 1/2" / 124\'-10 1/2")')
Z('Janitor\'s closet, A.C. shaft\'s west wall', (130, 6), (130,), (127, 1.5), (122, 2), JC + ' (E 130\'-6" / 130\'-0")'); X('Janitor\'s closet, A.C. shaft\'s south wall', (122, 8), (122, 2), (130,), (125, 1), JC + ' (N 122\'-8" / 122\'-2")')
P8 = f'{A17}: the hoistways of elevators 24 to 47, 6" block (N 107\'-1" / 106\'-7")'
for no, a, b in (('36', (170,), (162, 4)), ('41 and 42', (151, 9), (136, 1)), ('47', (124, 11), (117, 3)), ('35', (89, 6), (81, 8)), ('30 and 29', (71, 1), (55, 5)), ('24', (44, 10), (37, 2))): X(f'Hoistway of elevator {no}, north wall', (107, 1), (106, 7), a, b, P8)
for nm, a, b, c, d in (('Pits 39 and 44, wall between', (144, 2), (143, 8), (127, 1.5), U('702', 'N')), ('Hoistways of elevators 41 and 42, wall between', (144, 2), (143, 8), U('702', 'S'), U('802', 'N')), ('Pits 32 and 27, wall between', (63, 6), (63,), (127, 1.5), U('707', 'N')), ('Hoistways of elevators 30 and 29, wall between', (63, 6), (63,), U('707', 'S'), U('806', 'N'))): Z(nm, a, b, c, d, B6_ + ' (1" + 6" + 1" on A-A-17: the block)')

# ------------------------------------------------------------------------------------------------ 5. the main corridor: its north and its south wall, its west end, Vestibule #1, the office, Corridor #2
MN = f'{A17}: {GL} (N 96\'-7 1/2" / 95\'-11 1/2")'; DEC = E(95, 9)
for nm, a, b, h in (('hoistway 36', (170, 6), (161, 8), []), ('hoistways 41 and 42', (152, 5), (135, 5), []), ('hoistway 47 and F.E. 50', (125, 7), WT, [ent(F50, 4.5)]), ('closet C and hoistway 35', ET, (81,), [dr(DEC, 2.5)]), ('hoistways 30 and 29', (71, 9), (54, 9), []), ('hoistway 24', (45, 6), (36, 6), [])): X(f'Main corridor, north wall, {nm}', (96, 7.5), (95, 11.5), a, b, MN, h)
door('Electric Closet C', 'x', N(96, 7.5), N(95, 11.5), DEC, 2.5, 7, 1, 1, 'C-1 / R, 1', A17, key='pull')
MS = f'{A17}: {GL} (N 80\'-2 1/2" / 79\'-6 1/2")'; MF = f'{A17}: {GL} (N 80\'-8" / 80\'-0", 5 1/2" before the rest of the wall)'
H10, H9, H4, H3, H2 = by(U('902', 'W'), -1), by(E(139), -1), by(U('906', 'E'), 1), by(U('907', 'W'), -1), E(51, 10)
X('Main corridor, south wall, west part', (80, 2.5), (79, 6.5), (170, 6), (128, 7), MS, [dr(H10), dr(H9)]); X('Main corridor, south wall, east part', (80, 2.5), (79, 6.5), (78, 9), (31, 10), MS, [dr(H4), dr(H3), dr(H2)])
X('Main corridor, south wall, fronts of elevators 7 and 6', (80, 8), (80,), (128, 7), WT, MF, [ent(E(122, 7), 5 + 2 * IN), ent(E(113, 1), 5 + 2 * IN)]); X('Main corridor, south wall, fronts of elevators 48 and 5', (80, 8), (80,), ET, (78, 7), MF, [ent(E(93, 7), 4.5), ent(E(85), 5 + 2 * IN)])
for no, m in ((10, H10), (9, H9), (4, H4), (3, H3), (2, H2)): door(f'the hoistway of elevator {no}', 'x', N(80, 2.5), N(79, 6.5), m, 3, 7, 1, -1, 'A-3 / Y, 1', HD, sill=g, key='pull')
V1 = N(88, 7); VE = f'{A17}: the corridor\'s west end, facing tile on both sides, 2" + 6" + 2" (E 170\'-8" / 169\'-10")'
Z('Main corridor, west end', (170, 8), (169, 10), (96, 1.5), (85, 5.5), VE, [dr(V1, 5.)]); Z('Main corridor, west end, south piece', (170, 6), (169, 10), (85, 5.5), (80, 2.5), f'{A17}: {GL} (E 170\'-6" / 169\'-10")')
door('the corridor', 'z', E(170, 8), E(169, 10), V1, 5, 7, 0, 1, 'B-2 / S, 49', A17, leaves=2, push=1)
J49 = f'{A17} draws it, its figures are on A-J-49, which is not in the archive'
DOF, DC2 = N(104, 3), E(192, 3)
Z('Vestibule 1 and office, west wall', (179, 1), (178, 7), (106, 5), (85, 5.5), f'{J49}: 6" block, E 179\'-1" / 178\'-7" {AAA} within 2"', [dr(DOF), dr(V1, 5.)]); X('Office, north wall', (106, 5), (105, 11), (178, 7), (170, 6), f'{J49}: 6" block, N 106\'-5" / 105\'-11" {AAA} within 2"')
X('Vestibule 1, north wall', (96, 7.5), (95, 11.5), (178, 7), (170, 6), f'{A17}: {GL}, in one line with the main corridor\'s north wall')
door('the Office', 'z', E(179, 1), E(178, 7), DOF, 3, 7, -1, 1, 'A-2 / P, 11', A16, key='push'); door('the corridor', 'z', E(179, 1), E(178, 7), V1, 5, 7, 0, 1, 'B-2 / P, 49', A16, leaves=2, push=1)
C2 = f'{A16}: Corridor no. 2\'s north wall, 6" block, flush with 430\'s block (N 102\'-6" / 102\'-0": drawn within 2" of it, its figure on A-J-49: {AAA})'
X('Corridor 2, north wall', (102, 6), (102,), (194, 6), (179, 1), C2, [dr(DC2)]); X('Corridor 2, north wall, stub by 430', (102, 6), (102,), -IF, (203, 9), C2)
door('Maintenance Storage', 'x', N(102, 6), N(102), DC2, 3, 7, 1, 1, 'A-2 / P, 10', A16, key='pull')
CN = f'{A17}: {GL}, on the corridor no. 2\'s and Vestibule no. 1\'s side (N 85\'-5 1/2" / 84\'-9 1/2")'
X('Corridor 2, south wall', (85, 5.5), (84, 9.5), (201, 6), (170, 6), CN)

# ------------------------------------------------------------------------------------------------ 6. the core south of the main corridor: the pits, the shafts by the 1000 row, the chamber, the telephone closet
SP_ = f'{A17}: the core\'s south row, 6" block'
X('South row, pits\' south wall, west part', (65, 10.5), (65, 4.5), (170, 6), WC, SP_ + ' (N 65\'-10 1/2" / 65\'-4 1/2")'); X('South row, pits\' south wall, east part', (65, 10.5), (65, 4.5), EC, (36, 8), SP_ + ' (N 65\'-10 1/2" / 65\'-4 1/2")')
for nm, a, b, c, d in (('Pits 10 and 9, wall between', (149, 6), (149,), '902', '1002'), ('Pit 8 and elevator 7, wall between', (128, 5), (127, 11), '903', '1003'), ('Elevator 5 and pit 4, wall between', (79, 1), (78, 7), '906', '1006'), ('Pits 3 and 2, wall between', (58, 2), (57, 8), '907', '1007')): Z(nm, a, b, U(c, 'S'), U(d, 'N'), B6_ + ' (1" + 6" + 1" on A-A-17: the block, as on B2)')
Z('Core, east wall, south row', (37, 2), (36, 8), U('908', 'S'), U('1008', 'N'), SP_ + ' (E 37\'-2" / 36\'-8")')
X('F.E. 48 shaft, south wall', (71, 3.5), (70, 9.5), EC, (89, 10), SP_ + ' (N 71\'-3 1/2" / 70\'-9 1/2")'); Z('F.E. 48 and C.E. 5, wall between', (89, 10), (89, 2), (80,), (65, 10.5), f'{A17}: 8" block (E 89\'-10" / 89\'-2")')
Z('Pipe shaft by 1001, east wall', (164, 8), (164, 2), (65, 4.5), (61,), SB + ' (3\'-6" clear)'); X('Pipe shaft by 1001, south wall', (61,), (60, 6), U('1001', 'E'), (164, 2), SB + ' (N 61\'-0" / 60\'-6")')
Z('A.C. shaft by 1003, west wall', (129, 6), (129,), U('1003', 'S'), (59,), SB + ', in line with 1003\'s block'); X('A.C. shaft by 1003, south wall', (59, 6), (59,), (129,), (115, 2), SB + f' (N 59\'-6" / 59\'-0": no string, {AAA} within 2")')
Z('A.C. shaft by 1003, east wall', (120, 5), (119, 11), (65, 4.5), (59, 6), SB + ' (6\'-9" clear)')
DPS = by(N(54), -1, 2.5)
Z('Primary pull chamber south, west wall', (115, 2), (114, 8), (65, 4.5), (53, 6), SP_ + ' (E 115\'-2" / 114\'-8")', [dr(DPS, 2.5)]); Z('Primary pull chamber south, east wall', (109, 2), (108, 8), U('1004', 'S'), (54,), SP_ + ' (E 109\'-2" / 108\'-8", 1\'-5" from the corridor\'s)')
door('the Primary Pull Chamber', 'z', E(115, 2), E(114, 8), DPS, 2.5, 7, -1, -1, 'C-13 / P, 1', A17, key='pull')
X('Primary pull chamber south, south wall', (54,), (53, 6), (114, 8), WC, SP_ + ' (N 54\'-0" / 53\'-6")')
DSP = E(103, 7)
X('Corridor, south end', (54, 2), (53, 6), WT, ET, f'{A17}: {GL} (N 54\'-2" / 53\'-6")', [dr(DSP, 5.)]); door('the corridor', 'x', N(54, 2), N(53, 6), DSP, 5, 7, 0, 1, 'B-2 / R, 13', A17, leaves=2, push=1)
DTS = E(93)
Z('Pipe shaft by 1005, east wall', (96, 10), (95, 10), (65, 4.5), (61,), f'{A17}: 6" + 6" block (1\'-0" clear beside 1005)'); Z('Telephone closet S.E., east wall', (90, 1), (89, 7), (65, 4.5), (61,), SB + ' (5\'-9" clear)')
X('Telephone closet S.E. and A.C. shaft, south wall', (61,), (60, 6), U('1005', 'E'), U('1006', 'W'), SP_ + ' (N 61\'-0" / 60\'-6")', [dr(DTS, 2.5)]); door('Telephone Closet S.E.', 'x', N(61), N(60, 6), DTS, 2.5, 7, -1, 1, 'C-1 / P, 1', A17, key='pull')
Z('Pipe shaft by 1008, west wall', (43,), (42, 6), (65, 4.5), (60, 6), SB + ' (3\'-6" clear)'); X('Pipe shaft by 1008, south wall', (61,), (60, 6), (42, 6), U('1008', 'W'), SB + ' (N 61\'-0" / 60\'-6")'); X('A.C. shaft by 1008, south wall', (61,), (60, 6), U('1008', 'E'), (32, 6), SB + ' (N 61\'-0" / 60\'-6")')
X('Telephone conduit shaft east, south wall', (68, 7), (68, 1), (36, 8), (32, 6), SB + ' (N 68\'-7" / 68\'-1")')
DEM, SVN, SVW = N(43), (7, 9), (51, 10)                # the mail room's pair as drawn; the south vestibule: 6'-0" clear before the outer wall's tile, its west wall on 315's block
Z('East corridor, mail room\'s side', (32, 6), (31, 10), (80, 2.5), (7, 9), f'{A16}, {A17}: {GL} (E 32\'-6" / 31\'-10")', [dr(DEM, 5.)]); door('the U.S. Mail Room', 'z', E(32, 6), E(31, 10), DEM, 5, 7, 0, -1, 'B-2 / R, 13', A16, leaves=2, key='push')
X('Mail room, south wall', (30, 2), (29, 8), EC, (32, 6), f'{A16}: 6" block (N 30\'-2" / 29\'-8")'); Z('Mail room, west wall', (100, 5), EC, (53, 6), (29, 8), f'{A16}: 6" block (E 100\'-5" / 99\'-11")')

# ------------------------------------------------------------------------------------------------ 7. the main substation, the fan room and the northwest shafts
SS = f'{A16}: the electric sub-station\'s'; DSW = N(181, 9)
Z('Sub-station, west wall, south part', (154, 7), (154, 1), (193, 2), (174, 11), f'{SS} west wall, 6" block (E 154\'-7" / 154\'-1")', [dr(DSW, up=4 * IN)]); door('the Electric Sub-Station', 'z', E(154, 7), E(154, 1), DSW, 3, 7, 1, 1, 'D-3 / P, 1', A16, curb=4 * IN, key='push'); L.doors[-1]['cast'] = 1      # (its curb is cast: b1_concrete.json)
Z('Sub-station, west wall, north part', (155, 1), (153, 11), -IF, (193, 2), f'{SS} west wall beside the plenum, 2" + 8" + 6" (E 155\'-3" / 153\'-11"): the block'); X('Sub-station, south wall', (175, 5), (174, 11), (154, 1), (92, 6), f'{SS} south wall, 6" block (N 175\'-5" / 174\'-11": the figure\'s last digit worn, {AAA})')
CW_ = f'{A16}, {M12}: the chilled water shaft in the sub-station\'s north side, 6" block'
X('Chilled water shaft, south wall', (201, 2), (200, 8), U('124', 'W'), (106, 9), f'{CW_} (N 201\'-2" / 200\'-8": both sheets draw it there, no figure: {AAA})'); Z('Chilled water shaft, west wall', (125, 2), (124, 8), -IF, (201, 2), f'{CW_} (flush with 124\'s block: {AAA} within 1")'); Z('Chilled water shaft, east wall', (107, 3), (106, 9), -OUT, (201, 2), f'{CW_} (E 107\'-3" / 106\'-9")')
FR = f'{A16}: the A.C. fan room\'s'; DPL, DFR = E(158, 2), E(182, 6)
X('Fan room and plenum, wall between', (193, 8), (193, 2), -OUT, (155, 1), f'{FR} north wall, 6" block (N 193\'-8" / 193\'-2")', [dr(DPL)]); door('the fresh air intake plenum', 'x', N(193, 8), N(193, 2), DPL, 3, 7, 1, 1, 'A-3 / Y, 1', A16, sill=g, key='pull')
X('Fan room, south wall', (175, 10), (175, 4), -OUT, (172, 7), f'{FR} south wall, 6" block, flush with the block of 451, 1100 and 1101 as drawn (its string gives N 176\'-1" / 175\'-7": {AAA})', [dr(DFR)]); door('the A.C. Fan Room', 'x', N(175, 10), N(175, 4), DFR, 3, 7, 1, 1, 'A-3 / P, 1', A16, key='pull')
Z('Fan room, east wall', (173, 1), (172, 7), (193, 2), (175, 10), f'{FR} east wall, 6" block (E 173\'-1" / 172\'-7")')

# ------------------------------------------------------------------------------------------------ 8. the janitorial office area, the passage to Stair J-4, the stair, the pump room
JA = f'{A16}: {GL}'; DJA, DPU, DV2 = by(E(44, 7), -1, 5.), E(9, 1), by(E(5, 9), 1)
Z('Corridor by the sub-station, east wall', (85, 4), (84, 8), (201, 3), (156, 8.5), JA + ' (E 85\'-4" / 84\'-8")'); X('Northeast corridor, north wall', (157, 4.5), (156, 8.5), (85, 4), OUT, JA + ' (N 157\'-4 1/2" / 156\'-8 1/2")', [dr(DJA, 5.), dr(DPU), dr(DV2)])
door('the Janitorial Office Area', 'x', N(157, 4.5), N(156, 8.5), DJA, 5, 7, 0, -1, 'B-2 / R, 13', A17, leaves=2, key='push'); door('the Pump Room', 'x', N(157, 4.5), N(156, 8.5), DPU, 3, 7, 1, -1, 'A-2 / R, 1', A16, key='push'); door('the vestibule', 'x', N(157, 4.5), N(156, 8.5), DV2, 3, 7, -1, -1, 'A-2 / R, 5', A16, push=1)
JD, JN = by(-IF, 1), by(U('154', 'W'), -1)
X('Passage, south wall', (201, 3), (200, 7), (85, 4), (32, 8), f'{A18}: {GL} (N 201\'-3" / 200\'-7")')
ring = [(a, b) for a, b in zip(('136', '139', '142', '145', '148'), ('139', '142', '145', '148', '151'))]
for a, b in ring: X(f'Passage, north wall, {a} - {b}', (206, 1), (205, 5), U(a, 'E'), U(b, 'W'), f'{A18}: {GL} (N 206\'-1" / 205\'-5": 4\'-2" clear)')
Z('Stair J-4, west wall', (32, 8), (32,), U('151', 'S'), (197, 2), f'{A18}: {GL} (E 32\'-8" / 32\'-0")', [dr(JD)]); door('Stair J-4', 'z', E(32, 8), E(32), JD, 3, 7, -1, 1, 'A-2 / R, 5', A18, push=1)
X('Stair J-4, south wall', (197, 8), (197, 2), (32,), (13, 7), f'{A18}: 6" block (N 197\'-8" / 197\'-2")'); Z('Stair J-4, east wall', (14, 1), (13, 7), (201, 7), (197, 8), f'{A18}: 6" block (E 14\'-1" / 13\'-7")')
J4 = f'{A18}: 4" block before the columns (N 205\'-11" / 205\'-7")'
X('Stair J-4, north side, 154 - 157', (205, 11), (205, 7), U('154', 'E'), U('157', 'W'), J4); X('Stair J-4, north side, 157 - 159', (205, 11), (205, 7), U('157', 'E'), U('159', 'W'), J4); X('Stair J-4, upper passage, north wall', (205, 11), (205, 7), U('159', 'E'), OUT, J4 + ', on past the corner; "block partitions to be carried on stair stringers and up to underside of stair above"')
X('Stair J-4, upper passage, south wall', (201, 7), (201, 1), (14, 1), OUT, f'{A18}: 6" block (N 201\'-7" / 201\'-1")')
kit.W('Stair J-4, partition under its upper platform', 'z', E(14, 1), E(13, 7), N(205, 7), N(201, 7), FL, 300.04, 0, s=f'{A18}: "partition below", 6" block, in line with the stair\'s east wall, up to the platform\'s channels')
PW = f'{A16}: 6" block'
Z('Pump room, west wall', (44, 7), (44, 1), (200, 7), (157, 4.5), PW + ' (E 44\'-7" / 44\'-1")'); Z('Pump room, A.C. shaft\'s east wall', (38, 10), (38, 4), (161, 9.5), (157, 4.5), PW + ' (E 38\'-10" / 38\'-4")'); X('Pump room, A.C. shaft\'s north wall', (161, 9.5), (161, 3.5), (44, 1), (38, 10), PW + ' (N 161\'-9 1/2" / 161\'-3 1/2")')
Z('Pump room, east wall', (6, 7), (5, 9), (201, 1), (157, 4.5), f'{A16} (28\'-0" from 34\'-7") and SCA-10\'s curb: its west face E 6\'-7"; {A18}: its east face E 5\'-9", as B2\'s: 10" block, on as the vestibule\'s west wall')
X('Vestibule by 215, north wall', (162, 2), (161, 6), (5, 9), OUT, f'{A16}: the shaft\'s end wall, 6" block and 2" of tile on the vestibule\'s side, flush with 212\'s block (N 162\'-2" / 161\'-6": figure unreadable, {AAA})')
A7 = f'{A16}: A.C. shaft by 1107, 6" block round the slab\'s opening (figures unreadable: {AAA})'
Z('A.C. shaft by 1107, west wall', (52, 11), (52, 5), (200, 7), (196, 11), A7); Z('A.C. shaft by 1107, east wall', (49, 9), (49, 3), (200, 7), (196, 11), A7); X('A.C. shaft by 1107, south wall', (197, 5), (196, 11), (52, 5), (49, 9), A7)
LP = E(88, 7)
X('Corridor by the sub-station, north end', (206, 3), (205, 5), U('133', 'E'), U('136', 'W'), f'{A16}: the corridor\'s north end, 2" + 6" + 2", facing tile on both sides (N 206\'-3" / 205\'-5": {AAA})', [dr(LP, 5.)]); door('the elevator lobby', 'x', N(206, 3), N(205, 5), LP, 5, 7, 0, 1, 'B-2 / S, 14', A16 + '; it swings south on the plans of 1998 and 2001', leaves=2, push=1)

# ------------------------------------------------------------------------------------------------ 9. the east side: the wall to the loading platform, the air locks, the loading dock vestibule, the compressor room
OB = f'{A16}, {AB}: 6" block and 4" of face brick on the loading platform\'s side (E -1\'-3" / -2\'-1")'; EO = OUT + 10 * IN; PD = by(N(161, 6), 1)
REC = [(U('218', 'S'), U('221', 'N')), (U('224', 'S'), U('227', 'N')), (U('233', 'S'), U('236', 'N')), (U('245', 'S'), U('248', 'N')), (U('251', 'S'), U('254', 'N'))]      # the five openings to the platform
ups = [(N(205, 7), N(201, 7), 300.04, TOP)]
# (one wall from end to end: over the five openings it goes on from +10'-0" up on its lintel: A-AB-238, details A, C and C-1, "lintel for openings from loading platform to loading dock vestibule to be similar")
W('Loading platform\'s wall', 'z', OUT, EO, N(205, 11), U('259', 'S'), 0, s=OB, holes=ups + [dr(PD)] + [(*r, FL, FL + 10, 1) for r in REC])
door('the loading platform', 'z', OUT, EO, PD, 3, 7, -1, 1, 'A-2 / R, 10', A16, push=1)
iw = lambda a, b: W(f'East corridor, wall before {a} - {b}', 'z', E(1, 9), E(1, 1), U(a, 'S'), U(b, 'N'), 0, s=f'{A16}: {GL}, 1\'-9" from the reference line')
for a, b in (('215', '218'), ('221', '224'), ('227', '230'), ('230', '233'), ('236', '239'), ('239', '242')): iw(a, b)
DN1, DN3, DN2 = N(138, 7), N(88, 7), N(118, 7); RW = f'{AB}, details A to D: 2" of glazed face block, solid cinder block, 4" of face brick on the platform\'s side (E 1\'-9" / 0\'-9")'
W('East corridor, north doors to the platform', 'z', E(1, 9), E(0, 9), *REC[0], 0, s=RW, holes=[dr(DN1, 5.)]); W('East corridor, revolving door to the platform', 'z', E(1, 9), E(0, 9), *REC[1], 0, s=RW, holes=[(DN2 - 2.2604, DN2 + 2.2604, FL, FL + 7 + 1.125 * IN, 1)]); W('East corridor, south doors to the platform', 'z', E(1, 9), E(0, 9), *REC[2], 0, s=RW, holes=[dr(DN3, 5.)])
for m in (DN1, DN3): door('the loading platform', 'z', E(1, 9), E(0, 9), m, 5, 7, 0, -1, 'B-2 / P, 14', AB, leaves=2, push=1)
AL = f'{A16}: 1\'-0", 2" + 8" + 2", glazed on both faces'; ALN, ALS = ((76, 6.5), (75, 6.5)), ((56, 7), (55, 7)); DW, DE = E(18, 6.5), E(6, 10); DL1, DL2 = N(43), by(N(22, 6), -1, 5.)
Z('East corridor, east side by the air locks', (25, 2), (24, 2), (80, 2.5), (22, 6), AL + ' (E 25\'-2" / 24\'-2")', [dr(DL1, 5.), dr(DL2, 5.)]); Z('Air locks, wall between', (12, 11), (11, 11), ALN[1], ALS[0], AL + ' (E 12\'-11" / 11\'-11")')
W('Inner wall before 242 - 245, air lock', 'z', E(1, 9), E(1, 1), U('242', 'S'), U('245', 'N'), 0, s=f'{A16}: {GL}, 1\'-9" from the reference line')
X('Air locks, north wall', *ALN, (24, 2), (1, 9), AL + f' (N 76\'-6 1/2" / 75\'-6 1/2": one digit worn, {AAA} within 1 1/2")', [dr(DW, 5.), dr(DE, 5.)]); X('Air locks, south wall', *ALS, (24, 2), (1, 9), AL + f' (N 56\'-7" / 55\'-7": the digits worn, {AAA} within 2")', [dr(DW, 5.), dr(DE, 5.)])
door('the air lock', 'x', N(*ALN[0]), N(*ALN[1]), DW, 5, 7, 0, 1, 'B-2 / S, 18', A16 + '; its electric operator: ' + AB + ' E, F; the west lock keeps its north pair (K 2)', leaves=2, push=1); door('the air lock', 'x', N(*ALS[0]), N(*ALS[1]), DE, 5, 7, 0, -1, 'B-2 / S, 18', A16 + '; its electric operator: ' + AB + ' E, F; the east lock keeps its south pair (K 2)', leaves=2, push=1)
for m in (DL1, DL2): door('the loading dock', 'z', E(25, 2), E(24, 2), m, 5, 7, 0, -1, 'B-2 / S, 14', AB + ', details A1 and B1', leaves=2, push=1)
W('Loading dock vestibule, wall before 248 - 251', 'z', E(1, 9), E(1, 1), U('248', 'S'), U('251', 'N'), 0, s=f'{A16}: {GL}, 1\'-9" from the reference line')
X('Loading dock vestibule, south wall, west part', (22, 6), (21, 6), (24, 2), (11, 9), f'{A16}: 1\'-0", glazed on the vestibule\'s side (N 22\'-6" / 21\'-6": one digit worn, {AAA} within 2")'); X('Loading dock vestibule, south wall, east part', (25, 3.5), (24, 7.5), (12, 5), (1, 7), f'{A16}: the shaft\'s north wall, B2\'s 6" block and 2" of tile on the vestibule\'s side (N 25\'-3 1/2" / 24\'-7 1/2", flush with 254\'s brick: figure unreadable, {AAA})')
DCP, DDT = by(N(21, 6), 1), by(N(10, 5), 1)
Z('East corridor, compressor room\'s wall', (25, 2), (24, 6), (22, 6), N(1, 1), f'{A16}: {GL} (E 25\'-2" / 24\'-6")', [dr(DCP)]); door('the Compressor Room', 'z', E(25, 2), E(24, 6), DCP, 3, 7, -1, 1, 'A-2 / R, 1', A16, key='push')
Z('Compressor room, east wall', (12, 5), (11, 9), (25, 3.5), U('303', 'N'), f'{A16}: 8" block (E 12\'-5" / 11\'-9": the figure worn, {AAA} within 2")', [dr(DDT)]); door('the duct transfer space', 'z', E(12, 5), E(11, 9), DDT, 3, 7, -1, 1, 'A-3 / P, 1', A16, sill=g, key='push')
S25 = f'{A16}: A.C. shaft 254 - 257, 6" block on the slab\'s curb'
Z('Shaft 254 - 257, west wall', (8, 9), (8, 3), (24, 8), (13, 7), S25 + ' (E 8\'-9" / 8\'-3")'); X('Shaft 254 - 257, south wall', (14, 1), (13, 7), (8, 3), (1, 7), S25 + ' (N 14\'-1" / 13\'-7", as on B2)'); X('Duct transfer space, north wall', (10, 11), (10, 5), (11, 9), OUT, f'{A16}: 6" block (N 10\'-11" / 10\'-5": no figure, {AAA} within 3")')

# ------------------------------------------------------------------------------------------------ 10. the south vestibule, the south side, the shaft 327 - 321
SV = f'{A16}, {M12}: the south vestibule, {GL}'; DSV, DVO = E(28, 6), E(48, 7)
X('South vestibule, north wall', (8, 5), SVN, (52, 6), (25, 2), f'{SV} (N 8\'-5" / 7\'-9": 6\'-0" clear, no figure: {AAA} within 2")', [dr(DSV, 5.)]); door('the south vestibule', 'x', N(8, 5), N(*SVN), DSV, 5, 7, 0, -1, 'B-2 / S, 13', A16, leaves=2, push=1)
Z('South vestibule, west wall', (52, 6), SVW, SVN, U('315', 'N'), f'{SV} (E 52\'-6" / 51\'-10", on 315\'s block: {AAA} within 2")')
for a, b in (('312', '309'), ('309', '306')): X(f'South vestibule, wall before {a} - {b}', (1, 9), (1, 1), U(a, 'E'), U(b, 'W'), f'{A16}: {GL}, 1\'-9" from the reference line')
X('Compressor room, wall before 306 - 303', (1, 7), (1, 1), U('306', 'E'), U('303', 'W'), f'{A16}: 6" block, 1\'-7" from the reference line')
OW = f'{A16}: the tower\'s outer wall, 6" block outside the perimeter columns, 1\'-3" / 1\'-9" from the reference line'; F, O = OUTF, OUT
W('Outer wall, south, by the vestibule', 'x', O, F, U('315', 'W'), U('303', 'E'), 0, s=OW, holes=[dr(DVO, 5.)]); door('the escalators', 'x', O, F, DVO, 5, 7, 0, -1, 'B-2 / R, 13', A16, leaves=2, push=1)
W('Outer wall, south, by the shaft', 'x', O, F, U('327', 'W'), U('321', 'E'), 0, s=f'{M12}: {OW}')
for a, b in (('318', '315'), ('339', '336'), ('336', '333'), ('333', '330')): X(f'South side, wall before {a} - {b}', (1, 7), (1, 1), U(a, 'E'), U(b, 'W'), f'{A16}: 6" block, 1\'-7" from the reference line')
SF = f'{M12}, the plans of 1998 and 2001: the A.C. shaft 327 - 321 passes B1: B2\'s walls straight up, 6" block'
L.shafts('Shaft 327 - 321', 'x', 1, N(4, 3), U('327', 'W'), U('321', 'E'), IF, SF)
CU = f'{A16}: "4\'-0" high conc. curb" along the slab\'s south edge, 8"'
for a, b in (('351', '348'), ('348', '345'), ('345', '342')): kit.cast((U(a, 'E'), FL, O - 2 * IN), (U(b, 'W'), FL + 4, F), CU)

# ------------------------------------------------------------------------------------------------ 11. the west side: the commissary's wall, the west corridor, the shafts, the southwest plenum
CM = f'{A16}: {GL} (E 201\'-6" / 200\'-10")'; DCM = N(49, 3)
way = f'an open way as drawn, no door and no figure on the sheet; 7\'-0" high {AAA}'
Z('West corridor, commissary\'s wall', (201, 6), (200, 10), (85, 5.5), (35, 2), CM + '; ' + way, [dr(DCM, 5.)])
DC4 = N(77, 9)                                         # (the sheet sets the walls of these bays by turns: the outer one alone 430 - 424 and 421 - 418, the inner one alone in the others, two open ways in them)
for a, b in (('424', '421'), ('418', '415'), ('415', '412')): Z(f'West corridor, wall before {a} - {b}', (206, 1), (205, 5), U(a, 'S'), U(b, 'N'), f'{A16}: {GL}, 1\'-9" from the reference line' + ('' if a == '418' else '; ' + way), {'415': [dr(DCM, 4.)], '424': [dr(DC4, 2 + 8 * IN)]}.get(a, []))
X('West corridor, south wall', (35, 10), (35, 2), -F, (201, 6), f'{A16}, {A18}: {GL}, flush with 409\'s block (N 35\'-10" / 35\'-2")')
NW_ = f'{A16}: A.C. shaft in the commissary\'s corner, 6" block, 6" off the slab\'s opening (no figure: {AAA})'
Z('A.C. shaft by the west corridor, east wall', (199,), (198, 6), (84, 9.5), (79, 11), NW_); X('A.C. shaft by the west corridor, south wall', (80, 5), (79, 11), (200, 10), (199,), NW_)
ow = lambda nm, a, b, h=(): W(f'Outer wall, west, {nm}', 'z', -F, -O, a, b, 0, s=OW, holes=h)
DO1, DO2 = N(98, 7), N(88, 7)
ow('by the fan room', U('457', 'N'), U('451', 'S')); ow('by the shaft', U('439', 'N'), U('436', 'S')); ow('from 430 to 424', U('430', 'N'), U('424', 'S'), [dr(DO1, 5.), dr(DO2, 5.)]); ow('from 421 to 418', U('421', 'N'), U('418', 'S')); ow('by Stair K-1', N(35, 10), N(19, 1))
for m in (DO1, DO2): door('the parking', 'z', -F, -O, m, 5, 7, 0, -1, 'B-2 / P, X', A16 + ', panic hardware set X', leaves=2, push=1)
L.shafts('Shaft 436 - 439', 'z', -1, -N(204, 1), N(133, 5), N(123, 9), IF, f'{A16}: A.C. shaft along the outer wall, B2\'s lines straight up, 6" block (E 204\'-1" / 203\'-7": {AAA})')
PP = f'{A16}: the southwest plenum\'s'
X('Southwest plenum, north wall, west part', (24, 5), (23, 11), -OUT, (182, 11), f'{PP} north wall, 6" block, 9 3/4" from the slab\'s opening as the fan room\'s (N 24\'-5" / 23\'-11": {AAA})'); Z('Southwest plenum, step', (183, 5), (182, 11), (23, 11), (13, 11), f'{PP} wall, 6" block (E 183\'-5" / 182\'-11")'); X('Southwest plenum, north wall, east part', (14, 5), (13, 11), (182, 11), (173, 7), f'{PP} north wall, 6" block (N 14\'-5" / 13\'-11": {AAA})')
def slant(P, s, kind='cmu'):
    """an upright wall of any plan (four corners, in turn), up to the concrete over each part of it"""
    def clip(q, t, v, sg):
        out = []
        for i in range(len(q)):
            a, b = q[i], q[(i + 1) % len(q)]; da, db = sg * (a[t] - v), sg * (b[t] - v)
            if da >= -1e-9: out.append(a)
            if (da > 1e-9 and db < -1e-9) or (da < -1e-9 and db > 1e-9): u = da / (da - db); out.append([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u])
        return out
    lo, hi = np.min(P, 0), np.max(P, 0); ov = [b for b in L.B if 303 < b.lo[1] < 309.9 and b.lo[0] < hi[0] and b.hi[0] > lo[0] and b.lo[2] < hi[1] and b.hi[2] > lo[1]]; k = kit.src(s); n = 0
    xs, zs = (sorted({round(float(lo[t]), 4), round(float(hi[t]), 4)} | {round(float(v), 4) for o in ov for v in (o.lo[2 * t], o.hi[2 * t]) if lo[t] < v < hi[t]}) for t in (0, 1))
    for x0, x1 in zip(xs, xs[1:]):
        for z0, z1 in zip(zs, zs[1:]):
            q = P
            for t, v, sg in ((0, x0, 1), (0, x1, -1), (1, z0, 1), (1, z1, -1)): q = clip(q, t, v, sg)
            if len(q) < 3 or abs(sum(q[i][0] * q[(i + 1) % len(q)][1] - q[(i + 1) % len(q)][0] * q[i][1] for i in range(len(q)))) / 2 < 4e-4: continue
            m = ((x0 + x1) / 2, (z0 + z1) / 2); t = min([float(o.lo[1]) for o in ov if o.lo[0] < m[0] < o.hi[0] and o.lo[2] < m[1] < o.hi[2]] or [309.0833]); n += 1
            kit.polys.append({'pts': [[round(v, 4) for v in p] for p in q], 'bot': FL, 'top': round(t, 4), 'kind': kind, 'src': k})
    print('slanting wall:', n, 'pieces')
sa, sb = np.array([E(173, 7), N(14, 5)]), np.array([U('348', 'W'), U('348', 'N')]); d = (sb - sa) / np.linalg.norm(sb - sa); w6 = .5 / d[0]      # (from the jog's corner to 348's block: both stand; 6" square to its run)
slant([[float(sa[0]), float(sa[1])], [float(sb[0]), float(sb[1])], [float(sb[0]), float(sb[1] + w6)], [float(sa[0]), float(sa[1] + w6)]], f'{A16}: the plenum\'s slanting east wall, 6" block, drawn from the plenum\'s corner to column 348 (the commissary contract\'s wall: its ends stand on what is built, {AAA})')

# ------------------------------------------------------------------------------------------------ 12. the north outer wall; Freight Elevator 5's hoistway and the closet north of it
W('Outer wall, north, part 1', 'x', -F, -O, U('115', 'W'), U('133', 'E'), 0, s=OW); W('Outer wall, north, part 2', 'x', -F, -O, U('136', 'W'), U('159', 'E'), 0, s=OW, holes=[dr(JN)]); door('the vestibule', 'x', -F, -O, JN, 3, 7, -1, 1, 'A-2 / P, 7', A18, push=1)
F2 = 'the plans of 1998, 1999 and 2001'; F2N, F2S, F2W, F2E = N(122.906), N(114.26), E(28, 10), E(15, 8); FP = f'{F2}: Freight Elevator 5\'s hoistway: 8" block, B2\'s lines straight up, glazed on the hall\'s side ({AAA})'; WG = N(113)
W('Hall of F.E. 5, hoistway\'s south wall', 'x', F2S, F2S + 8 * IN, E(29, 6), E(15), 0, s=FP, holes=[(E(27, 3), E(17, 3), FL, FL + 8, 1)]); W('Hall of F.E. 5, hoistway\'s north wall', 'x', F2N - 8 * IN, F2N, E(29, 6), E(15), 0, s=FP)
W('Hall of F.E. 5, hoistway\'s west wall', 'z', E(29, 6), F2W, F2N, F2S, 0, s=FP); W('Hall of F.E. 5, hoistway\'s east wall', 'z', F2E, E(15), F2N, F2S, 0, s=FP)
for nm, x0, x1 in (('west', E(29, 6), F2W), ('east', F2E, E(15))): W(f'Hall of F.E. 5, {nm} wing', 'z', x0, x1, F2S + 8 * IN, WG, 0, s=f'{F2}: the short wing beside the freight elevator\'s door, to about N 113 ({AAA})')
CF = f'{F2}: the closet north of Freight Elevator 5: 8" block, glazed on the hall\'s side ({AAA}: scaled off the plan of 1999 against the hoistway)'; DCF = by(E(28, 10), 1)
Z('Hall of F.E. 5, closet\'s west wall', (29, 6), (28, 10), (135, 5), F2N - 8 * IN, CF); Z('Hall of F.E. 5, closet\'s east wall', (19, 2), (18, 6), (135, 5), F2N - 8 * IN, CF); X('Hall of F.E. 5, closet\'s north wall', (135, 5), (134, 9), (28, 10), (19, 2), CF, [dr(DCF)])
door('the closet', 'x', N(135, 5), N(134, 9), DCF, 3, 7, -1, 1, 'A-2 / R, 10', F2, key='push')

# ------------------------------------------------------------------------------------------------ 13. where the floor is open to the sub-grade, which is not built: open, nothing before it (RULES 175)
n_, s_, w_ = -F, F, -F
for a, b in (('101', '103'), ('103', '106'), ('106', '109'), ('109', '112'), ('112', '115')): S('x', -O, U(a, 'E'), U(b, 'W'))
S('x', -O, -F - .5, U('101', 'W')); S('z', -O, -F - .5, U('459', 'N')); S('z', -O, U('459', 'S'), U('457', 'N'))      # (the northwest corner)
for a, b in (('451', '448'), ('448', '445'), ('445', '442'), ('442', '439'), ('436', '433'), ('433', '430'), ('403', '401')): S('z', -O, U(a, 'S'), U(b, 'N'))
S('z', -O, N(19, 1), U('403', 'N')); S('z', -O, U('401', 'S'), F + .5); S('x', O, -F - .5, U('359', 'W')); S('z', -F, U('412', 'S'), N(35, 10))
for a, b in (('359', '357'), ('357', '354'), ('354', '351'), ('351', '348'), ('348', '345'), ('345', '342'), ('342', '339'), ('330', '327'), ('321', '318'), ('303', '301')): S('x', O, U(a, 'E'), U(b, 'W'))
S('x', O, U('301', 'E'), F + .5); S('z', O, U('259', 'S'), F + .5); S('x', -F, U('133', 'E'), U('136', 'W')); S('z', -O, U('424', 'S'), U('421', 'N')); S('z', -O, U('418', 'S'), U('415', 'N')); S('z', -O, U('415', 'S'), U('412', 'N'))
for r in REC: S('z', EO, *r)

# ------------------------------------------------------------------------------------------------ 14. 1" cement parging in the two west plenums
PG = f'{A16}, "parging": 1" cement parging in the A.C. transfer plenum'; sh = L.shut([(min(q[0] for q in p['pts']), min(q[1] for q in p['pts']), max(q[0] for q in p['pts']), max(q[1] for q in p['pts'])) for p in kit.polys])
kit.parge_columns(L.wraps, ['101', '103', '106', '109', '112', '115', '457', '459', '359', '357', '354', '351', '401', '403', '406'], [(E(180), N(200)), (E(190), N(10)), (E(165), N(200))], FL + 4.2, FL, TOP, PG + ', on the columns\' block', sh, [(E(140), N(100)), (0., 0.), (E(180), N(100))])
t = IN; z348 = float(sb[1] + w6); slant([[float(sa[0]), float(sa[1] + w6)], [float(sb[0]), z348], [float(sb[0]), z348 + t / float(d[0])], [float(sa[0]), float(sa[1] + w6 + t / d[0])]], PG + ', on the slanting wall', 'parge'); kit.put('z', U('348', 'W') - t, U('348', 'W'), z348 + t / float(d[0]), U('348', 'S'), FL, TOP, 'parge', PG + ', on the columns\' block', True, kit.INSIDE); pg = lambda ax, n0, n1, u0, u1: kit.put(ax, n0, n1, u0, u1, FL, TOP, 'parge', PG, True, kit.INSIDE + [block_cut.Body((E(158, 2) - 1.72, FL, -200), (E(158, 2) + 1.72, FL + 7.22, 200), 'hole', False)])
pg('x', N(193, 8) - t, N(193, 8), U('457', 'E'), E(155, 1)); pg('z', E(155, 1) - 2 * IN, E(155, 1), U('115', 'S'), N(193, 8) - t); pg('x', N(23, 11), N(23, 11) + t, U('406', 'E'), E(183, 5) - t); pg('z', E(183, 5) - t, E(183, 5), N(23, 11), N(13, 11)); pg('x', N(13, 11), N(13, 11) + t, E(183, 5) - t, E(173, 7)); pg('z', -O, -O + t, U('406', 'S'), N(19, 1))

L.under = 309.08
TILED = ('Corridor, ', 'Cross corridor', 'Corridor by the sub-station', 'Northeast corridor', 'East corridor', 'F.E. lobby', 'Elevator lobby', 'Main corridor', 'Vestibule 1, north', 'Corridor 2, south', 'Passage', 'Stair J-4, west', 'Air locks', 'Inner wall before', 'Loading dock vest', 'South vestibule', 'West corridor', 'Hall of F.E. 5', 'Vestibule by 215')
L.finish('data/tower_a/b1_walls.json', 'tools/plans/b1_walls.py (docs/readings/b1_architecture.md)', lambda n: n.startswith(TILED), ('A-A-16 / A-A-17: column', 'A-A-16: column'))

# ------------------------------------------------------------------------------------------------ 15. the cement fill of the lowered slabs (the two toilets, the pump room): 2" on the membrane, up to El 294
q = [s for s in json.load(open(sys.argv[1], encoding='utf-8')) if s[6] in ('arch:b1:slab', 'arch:b1:curb')]; fill = []
cur = [s for s in q if s[6].endswith('curb')]
def minus(r, o):
    a0, b0, a1, b1 = max(r[0], o[0]), max(r[1], o[1]), min(r[2], o[2]), min(r[3], o[3])
    return [r] if a1 - a0 < 1e-3 or b1 - b0 < 1e-3 else [v for v in ((r[0], r[1], r[2], b0), (r[0], b1, r[2], r[3]), (r[0], b0, a0, b1), (a1, b0, r[2], b1)) if v[2] - v[0] > 1e-3 and v[3] - v[1] > 1e-3]
for s in q:
    if not s[6].endswith('slab') or not 293.82 < s[4] < 293.845: continue
    if not any(E(a) < (s[0] + s[3]) / 2 < E(c) and N(b) < (s[2] + s[5]) / 2 < N(d) for a, b, c, d in ((44.3, 201.8, 5.5, 157.2), (81.7, 127.2, 71.6, 111.5), (54.9, 127.2, 44.8, 111.5), (136.1, 127.2, 124.9, 111.5))): continue      # (the pump room, the two toilets, the janitor's closet; the other lowered places are the elevators' sills)
    R = [(s[0], s[2], s[3], s[5])]
    for c in cur: R = [v for r in R for v in minus(r, (c[0], c[2], c[3], c[5]))]
    for f in fill: R = [v for r in R for v in minus(r, (f[0], f[2], f[3], f[5]))]      # (two pieces of the slab that lap: the fill once)
    fill += [[round(v, 4) for v in (r[0], round(s[4], 4), r[1], r[2], 294., r[3])] for r in R]
D = json.load(open(ROOT + 'data/tower_a/b1_walls.json', encoding='utf-8')); D['fill'] = fill
# the thin pieces of the joints round the steel that begin up to a quarter inch inside the piece beside them (the hairs' grid): cut back to it
J = [b for b in D['boxes'] if D['srcs'][b[7]].startswith('the joint round the steel')]; A = np.array([b[:6] for b in J]); cutb = 0
for i, b in enumerate(J):
    lo, hi = np.maximum(A[:, :3], A[i, :3]), np.minimum(A[:, 3:], A[i, 3:]); d = hi - lo
    for k in np.nonzero((d > 1e-4).all(1))[0]:
        if k == i: continue
        ax = int(np.argmin(d[k]))
        if d[k][ax] > .021: continue
        if A[i, ax] < A[k, ax]: A[i, ax + 3] = b[ax + 3] = round(float(A[k, ax]), 4)
        else: A[i, ax] = b[ax] = round(float(A[k, ax + 3]), 4)
        cutb += 1; break
n0 = len(D['boxes']); D['boxes'] = [b for b in D['boxes'] if min(b[3] - b[0], b[4] - b[1], b[5] - b[2]) > 4e-3]; print('joint pieces cut back:', cutb, '; gone:', n0 - len(D['boxes']))
from edge_fit import fit; print('the floor\'s concrete over the walls: pieces, cut, now:', fit(D, json.load(open(sys.argv[1], encoding='utf-8')), 309.))
open(ROOT + 'data/tower_a/b1_walls.json', 'w', encoding='utf-8', newline='\n').write(json.dumps(D, separators=(',', ':'), ensure_ascii=True).replace('],[', '],\n[')); print('cement fill:', len(fill), 'pieces,', round(sum((f[3] - f[0]) * (f[5] - f[2]) for f in fill)), 'sq ft')
