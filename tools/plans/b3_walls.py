"""v2.21.1: the masonry of B3 (Sub-level 2, El 274'-0") in Tower A -> data/tower_a/b3_walls.json (src/building/b3_walls.ts builds it).
usage: python tools/plans/b3_walls.py <b3_solids.json from tools/plans/b6_dump.ts ... 272 286>

The rules are B4's (b4_walls.py): every face from its dimension string, nothing traced or scaled; the columns' 3" block first, tight on the steel, the walls up to it; no block in steel; where a wall and a column's block
would step by an inch or two they are flush.  E(ft, in), N(ft, in) are the sheets' strings; which figure comes from where: docs/readings/b3_architecture.md.  A wall with facing tile is one course of glazed face
block, 6" + 2" = 8" (A-A-12 note 8).  Doors without a string stand 6" clear of the rough wall beside them (A-A-5's general note); the others as drawn, said so.  Which bays of the outer columns have a wall: by the
thickness of their lines on A-A-12 ("diag. bracing" with a black line: 6" block before it; dashed: sprayed bracing, no wall)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from wall_level import C, IN, Level, E, N, T3
FL, TOP = 274., 284.
L = Level(sys.argv[1], FL, TOP, 'b3', 'b2', '[234]')
W, U, dr, by, door, kit, SH = L.W, L.U, L.dr, L.by, L.door, L.kit, L.SH
A12, A13, A18, M10 = 'A-A-12 rev 17', 'A-A-13 rev 9, sub-level 2', 'A-A-18 rev 11, plan at El 274', 'M-A-10 rev 9'
GL = 'glazed face block on the corridor\'s side, 6" + 2" (A-A-12 note 8)'; B6_ = f'{A13}: 6" block'; g = 1.25 * IN

# ------------------------------------------------------------------------------------------------ 1. the columns' 3" block
OUT, OUTF, IF = -N(208, 5), -N(208, 11), -N(205, 7)   # (the outer wall's faces, -1'-3" / -1'-9" from the reference lines; the block's inside face, 1'-7" from them: A-A-12's chains at 254 - 257, the northeast plenum and the south shafts)
EC, WC = E(99, 11), E(107, 3)                         # the corridor walls' far faces: the core columns' steel stands on them, the 8" wall itself covers that side
n5, s5, n10, s10 = N(146, 8), N(141, 7), N(65, 4.5), N(60, 6)      # the outer faces of the walls by the 500 and the 1000 row
S6, S8, N9 = N(127, 1.5), N(96, 5.5), N(80, .5)       # the 600 row's south face, the pits' south walls', the 900 row's north face
AT = {'501': ('WENS', dict(N=n5)), '502': ('WENS', dict(N=n5, S=s5)), '503': ('WENS', dict(N=n5, S=s5)), '504': ('WNS', dict(N=n5, S=s5)), '505': ('ENS', dict(N=n5)), '506': ('WENS', dict(N=n5, S=s5)), '507': ('WENS', dict(N=n5, S=s5)), '508': ('WENS', dict(N=n5, S=s5)),
      '602': ('WENS', dict(S=S6)), '603': ('WENS', dict(E=E(127, 11), S=S6)), '604': ('WNS', dict(S=S6)), '605': ('ENS', dict(S=S6)), '606': ('WENS', dict(S=S6)), '607': ('WENS', dict(S=S6)), '608': ('WENS', dict(S=S6)),
      '701': ('WENS', dict(S=N(106, 7))), '702': ('WENS', dict(S=N(107, 1))), '703': ('WENS', dict(E=E(116, 9))), '705': ('ENS', {}), '706': ('WENS', dict(S=N(107, 1))), '707': ('WENS', dict(S=N(107, 1))), '708': ('WENS', dict(S=N(106, 7))),
      '801': ('WENS', dict(S=S8)), '802': ('WENS', dict(S=S8)), '803': ('WENS', dict(E=E(116, 9), S=N(95, 11.5))), '804': ('ENS', dict(S=S8)), '805': ('WENS', dict(S=S8)), '806': ('WENS', dict(S=S8)), '807': ('WENS', dict(S=S8)),
      '902': ('WENS', dict(N=N9)), '903': ('WENS', dict(E=E(127, 11), N=N9)), '904': ('WNS', dict(N=N(80, 2.5))), '905': ('ENS', dict(N=N9)), '906': ('WENS', dict(N=N9)), '907': ('WENS', dict(N=N9)), '908': ('WENS', dict(N=N9)),
      '1001': ('WENS', dict(S=s10)), '1002': ('WENS', dict(N=N(65, 7), S=s10)), '1003': ('WENS', dict(N=n10, S=s10)), '1004': ('WNS', dict(N=n10, S=s10)), '1005': ('ENS', dict(N=n10, S=s10)), '1006': ('WENS', dict(N=n10, S=s10)),
      '1007': ('WENS', dict(N=N(65, 7), S=s10)), '1008': ('WENS', dict(N=n10, S=s10))}
WALLC = lambda c: len(c) == 3 and c[0] in '1234'
WAT = {'130': dict(hi=E(101, 10)), '133': dict(lo=E(95, 4)), '142': dict(lo=E(65, 5))}      # (the lobby's reveals: 3" + 2" tile; 142: flush with the wall of the pipe transfer space beside it)
BARE = ('459', '457', '430', '403', '401', '148')     # no outer wall stands behind them
for c in sorted(SH):
    if WALLC(c): L.wall_col(c, f'A-A-12: column {c}: 3" block round it, tight on the steel (A-A-5), out to the outer wall; its inside face 1\'-7" from the reference line', IF, OUT, c in BARE, **WAT.get(c, {}))
    elif c != '704':                                  # (704 stands bare in the two freight shafts' corner, as at B4 and B5)
        k, at = AT.get(c, ('WENS', {})); L.col(c, f'A-A-12 / A-A-13: column {c}: 3" block round it, tight on the steel (A-A-5)', k, **at)
L.close_columns()

# ------------------------------------------------------------------------------------------------ 2. the corridor (E 107'-3" / 106'-7" and 100'-7" / 99'-11": 6'-0" clear)
WT, ET = E(106, 7), E(100, 7)                         # its two tiled faces
PSN, PSS = N(193, 5), N(192, 9)                       # the passage's south wall
HIGH, D35, DCL = N(148, 8), by(N(108, 8), -1, 3.75), by(N(102, 1.5), -1)      # the storages' doors by 504 / 505; Stair 3's; the closet's
AIR = [(N(170, 2), N(164, 2), 282., TOP), (N(160, 2), N(154, 2), 282., TOP)]  # A-A-12's section mark A / 10 and M-A-10 ("transfer air above clg., see dwg. A-A-10"): the openings over the ceiling of that sheet's section A, at B4's places (ASSUMED)
HOSE = [(N(126, 4.5), N(123, 11.5), FL + 3., FL + 6., 1), (N(83, 1), N(80, 8), FL + 3., FL + 6., 1)]      # the two hose cabinets, as at B4 (A-A-13; A-AB-269 rev 4)
AS = '; its openings over the ceiling: for air transfer (A-A-10, section A)'
DE, DW, DJ, DS = N(92, 10), N(89, 4.5), N(83, 5.5), E(103, 7)      # as drawn (A-A-13): the pair to the east, the pair to the west (6" clear of the janitor's north wall), the janitor's, the south door
w0, w1 = E(118, 3), E(117, 7)                         # the wide part's west wall
W('Corridor, west wall', 'z', WC, WT, -IF, N(96, 7.5), 0, s=f'{A12}, {A13}: {GL} (E 107\'-3" / 106\'-7")' + AS, holes=[dr(HIGH), HOSE[0]] + AIR)
W('Corridor, east wall', 'z', ET, EC, PSN, N(79, 6.5), 0, s=f'{A12}, {A13}: {GL} (E 100\'-7" / 99\'-11")' + AS, holes=[dr(HIGH), dr(D35, 3.75), dr(DCL), dr(DE, 5.), HOSE[1]] + AIR)
W('Corridor, wide part, west wall', 'z', w0, w1, N(95, 11.5), N(80, 2.5), 0, s=f'{A13}: {GL} (E 118\'-3" / 117\'-7": 17\'-0" clear)', holes=[dr(DW, 5.), dr(DJ, 3.)])
W('Corridor, south wall', 'x', N(80, 2.5), N(79, 6.5), w0, EC, 0, s=f'{A13}: {GL} (N 80\'-2 1/2" / 79\'-6 1/2")', holes=[dr(DS)])
SX = f'{A13}: the corridor\'s way on to the south storage, 6" block, bare'
W('Way to the south storage, west wall', 'z', WC, E(106, 9), N(79, 6.5), s10, 0, s=SX + ' (E 107\'-3" / 106\'-9")'); W('Way to the south storage, east wall', 'z', E(100, 5), EC, N(79, 6.5), s10, 0, s=SX + ' (E 100\'-5" / 99\'-11")')
door('Tenant Storage', 'z', WC, WT, HIGH, 3, 7, 1, -1, 'A-2 / R, 11', A13, key='push'); door('Tenant Storage', 'z', ET, EC, HIGH, 3, 7, 1, 1, 'A-2 / R, 11', A13, key='push')
door('Stair 3', 'z', ET, EC, D35, 3.75, 7, 1, 1, 'A-7 / R, 5', A13, push=1); door('the closet', 'z', ET, EC, DCL, 3, 7, 1, -1, 'A-4 / R, 10', A13)
door('Tenant Storage', 'z', ET, EC, DE, 5, 7, 0, 1, 'B-2 / R, 13', A13, leaves=2, key='push'); door('Tenant Storage', 'z', w0, w1, DW, 5, 7, 0, -1, 'B-2 / R, 13', A13, leaves=2, key='push')
door('Janitor\'s Closet', 'z', w0, w1, DJ, 3, 7, 1, 1, 'C-2 / R, 10', A13, louvre=1, key='pull'); door('Tenant Storage', 'x', N(80, 2.5), N(79, 6.5), DS, 3, 7, 1, 1, 'A-2 / R, 11', A13, key='push')

# ------------------------------------------------------------------------------------------------ 3. the way to the elevator lobby (another contract's), the closet by 133, the passage to Stair J-4: floor El 274'-6" down to 274'-0"
LP = E(98, 7)                                         # the pair in the middle between 130 and 133
W('Lobby, north wall', 'x', N(206, 5), -IF, U('130', 'E'), U('133', 'W'), 0, s=f'{A12}, E-A-5: 6" block, facing tile on both sides (10"), its south face in line with the columns\' block', holes=[(*L.mo(LP, 5.), FL, FL + .5 + 7 + .5 * IN, 1)])
door('the elevator lobby', 'x', N(206, 5), -IF, LP, 5, 7, 0, -1, 'B-2 / S, 12', A12, leaves=2, base=FL + .5)
DK = by(N(198, 3), -1)
W('Closet by 133, west wall', 'z', E(95, 4), E(94, 8), -IF, N(197, 7), 0, s=f'{A12}: {GL} (E 95\'-4" / 94\'-8")', holes=[(*L.mo(DK, 3.), FL, FL + .5 + 7 + .5 * IN, 1)])
W('Closet by 133, south wall', 'x', N(198, 3), N(197, 7), E(94, 8), E(73, 7), 0, s=f'{A12}: {GL} (N 198\'-3" / 197\'-7")')
W('Closet by 133, east wall', 'z', E(83, 7), E(82, 11), -IF, N(198, 3), 0, s=f'{A12}: 8" block (11\'-1" clear: E 83\'-7" / 82\'-11")')
door('the closet', 'z', E(95, 4), E(94, 8), DK, 3, 7, -1, 1, 'A-4 / R, 10', A12, base=FL + .5)
W('A.C. shaft 136 - 139, east wall', 'z', E(74, 3), E(73, 7), N(202, 3), N(198, 3), 0, s=f'{A12}: {GL} (E 74\'-3" / 73\'-7")')
W('Pipe transfer space, south wall', 'x', N(202, 3), N(201, 7), E(73, 7), E(53, 7), 0, s=f'{A12}: {GL} (N 202\'-3" / 201\'-7")')
W('A.C. shaft 142 - 145, west wall', 'z', E(65, 5), E(64, 11), -IF, N(202, 3), 0, s=f'{A12}: 6" block, flush with 142\'s (E 65\'-5" / 64\'-11")'); W('A.C. shaft 142 - 145, east wall', 'z', E(54, 3), E(53, 7), -IF, N(202, 3), 0, s=f'{A12}: {GL} (E 54\'-3" / 53\'-7")')
W('Passage, south wall, west part', 'x', PSN, PSS, EC, E(68, 5), 0, s=f'{A12}: {GL} (N 193\'-5" / 192\'-9")'); W('Passage, the step in its south wall', 'z', E(69, 1), E(68, 5), N(196, 8), PSN, 0, s=f'{A12}: {GL} (E 69\'-1" / 68\'-5")')
W('Passage, south wall, east part', 'x', N(197, 4), N(196, 8), E(69, 1), E(32, 8), 0, s=f'{A12}: {GL} (N 197\'-4" / 196\'-8": 4\'-2" clear)')
AC7 = f'{A12}: A.C. shaft by 1107, 6" block'
W('A.C. shaft by 1107, west wall', 'z', E(53, 5), E(52, 11), N(196, 8), N(194, 9), 0, s=AC7 + ' (E 53\'-5" / 52\'-11")'); W('A.C. shaft by 1107, east wall', 'z', E(50, 3), E(49, 9), N(196, 8), N(194, 9), 0, s=AC7 + ' (E 50\'-3" / 49\'-9")')
W('A.C. shaft by 1107, south wall', 'x', N(195, 3), N(194, 9), E(52, 11), E(50, 3), 0, s=AC7 + ' (N 195\'-3" / 194\'-9")')

# ------------------------------------------------------------------------------------------------ 4. Stair J-4 and the northeast A.C. plenum
JW, JD = by(E(32), 1), N(200, 5)                      # its north door 6" clear of its west wall; its west door as drawn (A-A-18: about N 201'-11" - 198'-11")
W('Passage, east wall', 'z', E(32, 8), E(32), -IF, N(197, 2), 0, s=f'{A18}: {GL} (E 32\'-8" / 32\'-0")', holes=[dr(JD)])
W('Stair J-4, south wall', 'x', N(197, 8), N(197, 2), E(32), E(13, 7), 0, s=f'{A18}: 6" block (N 197\'-8" / 197\'-2": 10\'-9" clear to the outer wall)')
over = lambda x0, x1, z0, z1: min([float(b.lo[1]) for b in L.B if b.tag.startswith(('arch:b2:casing', 'arch:b2:slab', 'arch:b2:band')) and b.lo[0] < x1 and b.hi[0] > x0 and b.lo[2] < z1 and b.hi[2] > z0])
W('Stair J-4 and northeast plenum, wall between', 'z', E(14, 1), E(13, 7), -IF, N(197, 2), 0, s=f'{A18}: 6" block (E 14\'-1" / 13\'-7")')
W('Stair J-4, north side, 154 - 157', 'x', N(205, 10), -IF, U('154', 'E'), U('157', 'W'), 0, s=f'{A18}: 3" block before the bracing (N 205\'-10" / 205\'-7")')
door('Stair J-4', 'z', E(32, 8), E(32), JD, 3, 7, 1, 1, 'A-2 / R, 3', A18, push=1); door('the vestibule', 'x', -OUTF, -OUT, JW, 3, 7, -1, 1, 'A-2 / P, 7', A18, push=1)
PW0, PW1 = E(18, 10.5), E(18, 4.5); LV = (N(194, 3), N(185, 9)); h = over(PW0, PW1, *LV); print('the northeast louvre\'s head: El', round(h, 3))
NP = f'{A12}: the A.C. plenum, 6" block'
W('Northeast plenum, west wall', 'z', PW0, PW1, N(197, 2), N(183, 1), 0, s=NP + ' (E 18\'-10 1/2" / 18\'-4 1/2"); its louver 8\'-6" long, "top of louver hard to underside of slab above", its foot 8" over the floor (ASSUMED, as B4\'s)', holes=[(*LV, FL + 8 * IN, h)])
FD = by(E(6, 3), -1, 2.5)
W('Northeast plenum, south wall', 'x', N(183, 7), N(183, 1), PW0, IF, 0, s=NP + ' (N 183\'-7" / 183\'-1")', holes=[dr(FD, 2.5, up=8 * IN)])
door('A.C. Fan Room', 'x', N(183, 7), N(183, 1), FD, 2.5, 7, 1, 1, 'A-1 / P, 1', A12, curb=8 * IN)
AJ = f'{A12}: A.C. shaft south of Stair J-4, 6" block'
W('A.C. shaft south of J-4, west wall', 'z', E(24, 10), E(24, 4), N(197, 2), N(195, 2), 0, s=AJ + ' (E 24\'-10" / 24\'-4")'); W('A.C. shaft south of J-4, south wall', 'x', N(195, 8), N(195, 2), E(24, 4), PW0, 0, s=AJ + ' (N 195\'-8" / 195\'-2")')

# ------------------------------------------------------------------------------------------------ 5. the core, its north band: unoccupied rooms, the pit shaft of elevators 16 and 17, the shafts by the columns
NB = f'{A13}: the core\'s north band, 6" block'; a0, a1, e0, e1 = E(162, 9), E(161, 9), E(169, 2), E(168, 2)
W('North band, north wall, west part', 'x', n5, N(146, 2), U('501', 'E'), WC, 0, s=NB + ' (N 146\'-8" / 146\'-2")'); W('North band, north wall, east part', 'x', n5, N(146, 2), EC, E(36, 8), 0, s=NB + ' (N 146\'-8" / 146\'-2")')
W('North band, south wall, west part', 'x', N(127, 7.5), S6, a1, WC, 0, s=NB + ' (N 127\'-7 1/2" / 127\'-1 1/2")'); W('North band, south wall, east part', 'x', N(127, 7.5), S6, EC, E(36, 8), 0, s=NB + ' (N 127\'-7 1/2" / 127\'-1 1/2")')
W('North band, east wall', 'z', E(37, 2), E(36, 8), U('508', 'S'), U('608', 'N'), 0, s=NB + ' (E 37\'-2" / 36\'-8")')
W('North pit, north wall', 'x', N(142, 1), s5, E(128, 5), WC, 0, s=B6_ + ' (N 142\'-1" / 141\'-7")'); W('North pit, west wall', 'z', E(128, 5), E(127, 11), N(142, 1), N(127, 7.5), 0, s=B6_ + ' (E 128\'-5" / 127\'-11", as B4\'s)')
SB = f'{A13}: 6" block round the shaft'
def by_col(c, side, far, z0, z1, what, ns): L.box(c, side, far, z0, z1, what, SB, ns=ns)
W('Pipe shaft by 501, east wall', 'z', E(164, 8), E(164, 2), N(146, 2), N(142, 1), 0, s=SB + ' (3\'-6" clear)')
by_col('502', 'E', E(144, 1), N(146, 2), s5, 'A.C. shaft', 'S'); W('Steam shaft by 503, east wall', 'z', E(118, 3), E(117, 9), N(146, 2), N(142, 1), 0, s=SB + ' (8\'-10" clear)'); W('Pipe shaft by 504, west wall', 'z', E(110, 10), E(110, 4), N(146, 2), N(142, 1), 0, s=SB + ' (1\'-0" clear)')
by_col('506', 'W', E(84, 10), N(146, 2), s5, 'A.C. shaft', 'S'); by_col('507', 'W', E(65, 7), N(146, 2), s5, 'A.C. shaft', 'S'); by_col('508', 'W', E(42, 6), N(146, 2), s5, 'Pipe and steam shaft', 'S')
# (v2.21.10, the user: the sheet's wall goes round the steam shaft only, an L at the shaft's south-west corner; the rest is one pipe shaft)
W('Pipe and steam shaft by 508, division', 'z', E(41, 6), E(41), N(144, 3), N(142, 1), 0, s=SB + ' (as B4\'s: E 41\'-6" / 41\'-0")'); W('Pipe and steam shaft by 508, division of the west part', 'x', N(144, 3), N(143, 9), E(42, 6), E(41, 6), 0, s=SB + ' (over the floor\'s 8" strip)')
by_col('608', 'E', E(33, 5), U('608', 'N'), S6, 'A.C. shaft', 'NS')
DB = f'{A13}: 6" block round the ducts beside the band'
def nook(what, x0, x1, zf, far):
    """a small duct space standing on a band's wall: x0, x1 its two side walls' outer faces, zf the band's face, far its far wall's outer face"""
    lo, hi = sorted((zf, far)); W(what + ', west wall', 'z', x0, x0 + .5, lo, hi, 0, s=DB); W(what + ', east wall', 'z', x1 - .5, x1, lo, hi, 0, s=DB); W(what + ', far wall', 'x', *sorted((far, far + (.5 if far < zf else -.5))), x0 + .5, x1 - .5, 0, s=DB)
nook('Duct space by 502', E(153, 11), E(150, 5), n5, N(148, 8)); nook('Duct space by 506', E(78), E(74, 6), n5, N(148, 8))
W('Duct space by 601, east wall', 'z', E(156), E(155, 6), S6, N(123, 3), 0, s=DB + ' (E 156\'-0" / 155\'-6")'); W('Duct space by 601, south wall', 'x', N(123, 9), N(123, 3), a1, E(156), 0, s=DB + ' (N 123\'-9" / 123\'-3")')
HC = f'{A13}: the standpipe\'s hose cabinet: 6" block behind it'
W('Hose cabinet by 604, west wall', 'z', E(108, 9), E(108, 3), S6, N(123, 5.5), 0, s=HC + ' (E 108\'-9" / 108\'-3": 1\'-0" clear)'); W('Hose cabinet by 604, south wall', 'x', N(123, 11.5), N(123, 5.5), E(108, 3), WC, 0, s=HC + ' (N 123\'-11 1/2" / 123\'-5 1/2")')

# ------------------------------------------------------------------------------------------------ 6. the freight shafts, Stair 3, the closets, the pits of the 30 and 40 series elevators
FE = f'{A13}: 6" block'
W('F.E. 49 shaft, north wall', 'x', N(116, 8), N(116, 2), E(117, 3), WC, 0, s=FE + ': F.E. 49\'s pit (N 116\'-8" / 116\'-2")', holes=[dr(E(111, 10))]); W('F.E. 49 shaft, west wall', 'z', E(117, 3), E(116, 9), N(116, 8), U('703', 'N'), 0, s=FE + ': F.E. 49\'s pit (E 117\'-3" / 116\'-9")')
door('the pit of elevator 49', 'x', N(116, 8), N(116, 2), E(111, 10), 3, 7, 1, -1, 'A-3 / Y, 1', A13, sill=g)
W('F.E. 49 and 50 shafts, wall between', 'x', N(107, 6), N(107), U('703', 'E') - .5, SH['704'][0], 0, s=FE + ' (N 107\'-6" / 107\'-0")')
W('F.E. 50 shaft, west wall', 'z', E(117, 3), E(116, 9), N(107, 6), N(96, 7.5), 0, s=FE + ': F.E. 50\'s hoistway (E 117\'-3" / 116\'-9": 9\'-6" clear)')
W('F.E. 50 shaft, south wall', 'x', N(96, 7.5), N(95, 11.5), w0, WT, 0, s=f'{A13}: {GL} (N 96\'-7 1/2" / "95\'-11 1/2"": the figure is worn; read so with A-AB-240\'s jamb A, 11 1/4" here against A-1\'s 9 3/4" on B4: the doors of one shaft stand in one line, v2.21.5)', holes=[(E(112) - 2.2625, E(112) + 2.2625, FL, FL + .125 * IN + 7 + 11.5 * IN, 1)])
S3 = f'{A13}: Stair 3, 6" block'
W('Stair 3, north wall', 'x', S6, N(126, 8.5), EC, E(86, 10), 0, s=f'{A13}: the band\'s wall made out by 5" to the stair\'s and the shaft\'s face, N 126\'-8 1/2"')
W('Stair 3 and closets, east wall', 'z', E(90), E(89, 6), N(126, 8.5), S8, 0, s=S3 + ' (E 90\'-0" / 89\'-6"), on as the closets\' and as the west wall of elevator 35\'s pit')
W('A.C. shaft by Stair 3, east wall', 'z', E(87, 4), E(86, 10), N(126, 8.5), N(121, 4.5), 0, s=SB + ' (E 87\'-4" / 86\'-10")'); W('A.C. shaft by Stair 3, south wall', 'x', N(121, 4.5), N(120, 10.5), E(89, 6), E(84, 3), 0, s=SB + ' (N 121\'-4 1/2" / 120\'-10 1/2")')
W('Duct space by the A.C. shaft by Stair 3, east wall', 'z', E(84, 9), E(84, 3), S6, N(121, 4.5), 0, s=DB + ' (E 84\'-9" / 84\'-3", its figure worn: ASSUMED)')
W('Closet, north wall', 'x', N(108, 8), N(108, 2), EC, E(90), 0, s=S3 + ' (N 108\'-8" / 108\'-2")'); W('Electric closet, north wall', 'x', N(102, 1.5), N(101, 7.5), EC, E(90), 0, s=B6_ + ' (N 102\'-1 1/2" / 101\'-7 1/2")')
ED = E(95, 7)                                         # as drawn
P8 = f'{A13}: the pits of the 30 and 40 series elevators, 6" block'
W('Electric closet and pit 35, south wall', 'x', N(96, 11.5), S8, EC, E(81, 8), 0, s=P8 + ' (N 96\'-11 1/2" / 96\'-5 1/2")', holes=[dr(ED, 2.5)])
door('Electric Closet C', 'x', N(96, 11.5), S8, ED, 2.5, 7, -1, 1, 'C-1 / P, 1', A13, key='push')
CB = f'{A13}: conc. curb, 4" wide, 6" high, round the conduits\' opening in Electric Closet C\'s slab'
kit.put('z', E(92, 6), E(92, 2), N(101, 7.5), N(96, 11.5), FL, FL + 6 * IN, 'curb', CB, extra=kit.INSIDE)
DP = N(101, 9.25)                                     # the middle of the pits' eight doors, as drawn (the middle of the pits' 9'-7 1/2")
def pit(no, x0, x1, side):
    """one pit's side wall with its door; the ways between the pits are open"""
    W(f'Pit of elevator {no}, door wall', 'z', x0, x1, N(107, 1), S8, 0, s=P8, holes=[dr(DP)]); door(f'the pit of elevator {no}', 'z', x0, x1, DP, 3, 7, -1, side, 'A-3 / Y, 1', A13, sill=g)
pit(36, E(162, 8), E(162, 2), 1); pit(41, E(151, 11), E(151, 5), -1); pit(42, E(136, 5), E(135, 11), 1); pit(47, E(125, 1), E(124, 7), -1); pit(35, E(82, 2), E(81, 8), 1); pit(30, E(71, 5), E(70, 11), -1); pit(29, E(55, 11), E(55, 5), 1); pit(24, E(45, 2), E(44, 8), -1)
for no, x0, x1 in (('36', E(170, 6), E(162, 2)), ('41 and 42', E(151, 11), E(135, 11)), ('47', E(125, 1), E(117, 3)), ('30 and 29', E(71, 5), E(55, 5)), ('24', E(45, 2), E(36, 8))):
    W(f'Pit of elevator {no}, north wall', 'x', N(107, 1), N(106, 7), x0, x1, 0, s=P8 + ' (N 107\'-1" / 106\'-7")'); W(f'Pit of elevator {no}, south wall', 'x', N(96, 11.5), S8, x0, x1, 0, s=P8 + ' (N 96\'-11 1/2" / 96\'-5 1/2")')
W('Pit of elevator 35, north wall', 'x', N(107, 1), N(106, 7), E(89, 6), E(81, 8), 0, s=P8 + ' (N 107\'-1" / 106\'-7")')
W('Pit of elevator 36, west wall', 'z', E(170, 6), E(170), U('701', 'S'), U('801', 'N'), 0, s=P8 + ' (E 170\'-6" / 170\'-0")')
W('Pit of elevator 24, east wall', 'z', E(37, 2), E(36, 8), U('708', 'S'), U('807', 'N'), 0, s=P8 + ' (E 37\'-4" / 36\'-10" by its string; 2" further east, flush with the block of 708 and 807 and in line with the bands\' walls: no step of 2", ASSUMED)')
W('Pits of elevators 41 and 42, wall between', 'z', E(144, 2), E(143, 8), U('702', 'S'), U('802', 'N'), 0, s=P8 + ' (E 144\'-2" / 143\'-8", on the center line of 702 and 802)'); W('Pits of elevators 30 and 29, wall between', 'z', E(63, 8), E(63, 2), U('707', 'S'), U('806', 'N'), 0, s=P8 + ' (E 63\'-8" / 63\'-2")')

# the pit beams' hung ends (30WF108, beam schedule) reach 2" - 3" past the bands' block: cased with the band's concrete over them, flush with the beams' casing (v2.21.2, ASSUMED: no small jut-outs of bare steel)
for e, a_, b_ in [(v, N(127, 1.5), 103.583 - 126.71) for v in (148.125, 80.04, 59.04)] + [(v, 103.583 - 80.4583, N9) for v in (148.125, 129.375, 77.79, 56.79)]:
    kit.put('x', a_, b_, 103.583 - e - .6, 103.583 - e + .6, 278.7, 282.07, 'edge', f'{A13}, SA-4: a pit beam\'s end (30WF108) in the band\'s wall, cased flush with the beam over it (ASSUMED)', extra=kit.INSIDE)

# ------------------------------------------------------------------------------------------------ 6b. the toilets east of Stairway B (v2.21.2)
# On no construction sheet: the lease exhibit (about 2001) and the REOA plan of September 16, 2002 have them.  No figure on either: every one here ASSUMED, read off the REOA plan fitted to fourteen core columns
# (two inches at the median) and rounded to the block's sizes, what is within an inch or two of a wall that stands made flush with it.  docs/readings/b3_architecture.md
TL = 'REOA plan of September 16, 2002, and the lease exhibit: the toilets east of Stairway B (no figure on either: ASSUMED), '; T6, T4 = TL + '6" block', TL + '4" block'
XA, XB, XD = E(59, 5), E(51), E(38, 5)                # the women's west wall, the wall between the rooms, the men's east wall
W('Toilets, west wall', 'z', E(59, 11), XA, S6, N(107, 1), 0, s=T6); W('Toilets, wall between', 'z', XB, E(50, 8), S6, N(110, 8), 0, s=T4)
W('Women\'s toilet, east wall by the stalls', 'z', E(53, 1), E(52, 9), S6, N(120, 4), 0, s=T4); W('Women\'s toilet, the chase\'s end', 'x', N(120, 4), N(120), E(53, 1), XB, 0, s=T4)
W('Men\'s toilet, west wall by the basins', 'z', E(49, 8), E(49, 4), N(118, 4), N(111, 2), 0, s=T4); W('Men\'s toilet, the chase\'s end', 'x', N(118, 8), N(118, 4), E(50, 8), E(49, 4), 0, s=T4)
W('Men\'s toilet, east wall', 'z', XD, E(37, 11), S6, U('708', 'N'), 0, s=T6 + ', flush with 708\'s block'); W('Men\'s toilet, pipe chase by 608, west wall', 'z', E(40, 4), E(40), S6, N(118, 10), 0, s=T4 + ', round the lines that "drop tight to wall" (P-A-6 rev 7)')
W('Men\'s toilet, pipe chase by 608, south wall', 'x', N(118, 10), N(118, 6), E(40, 4), XD, 0, s=T4 + ', round the lines that "drop tight to wall" (P-A-6 rev 7)')
DWO, DME = E(57, 5), E(43, 1); H8 = 6 + 8 * IN; V1, V2 = by(XB, -1), by(E(50, 6), 1)
W('Women\'s toilet, south wall', 'x', N(115, 2), N(114, 8), XA, XB, 0, s=T6, holes=[dr(DWO, 2 + 8 * IN, H8)]); W('Men\'s toilet, south wall', 'x', N(111, 2), N(110, 8), E(50, 8), XD, 0, s=T6, holes=[dr(DME, 3, H8)])
W('Toilets\' vestibules, wall between', 'z', XB, E(50, 6), N(110, 8), N(103, 8), 0, s=T6)
W('Women\'s vestibule, south wall', 'x', N(104, 2), N(103, 8), E(55, 5), XB, 0, s=T6, holes=[dr(V1, 3, H8)]); W('Men\'s vestibule, south wall', 'x', N(104, 2), N(103, 8), E(50, 6), E(45, 2), 0, s=T6, holes=[dr(V2, 3, H8)])
door('Women\'s Toilet', 'x', N(115, 2), N(114, 8), DWO, 2 + 8 * IN, H8, -1, 1, 'C-2 / R, 11', TL + 'its doors as the storages\'', louvre=2); door('Men\'s Toilet', 'x', N(111, 2), N(110, 8), DME, 3, H8, 1, 1, 'C-2 / R, 11', TL + 'its doors as the storages\'', louvre=2)
door('Women\'s Vestibule', 'x', N(104, 2), N(103, 8), V1, 3, 6 + 8 / 12, 1, -1, 'C-2 / R, 11', TL + 'its doors as the storages\'', louvre=2); door('Men\'s Vestibule', 'x', N(104, 2), N(103, 8), V2, 3, 6 + 8 / 12, -1, -1, 'C-2 / R, 11', TL + 'its doors as the storages\'', louvre=2)

# ------------------------------------------------------------------------------------------------ 7. the core south of the wide corridor
JC = f'{A13}: the janitor\'s closet, 6" block'
W('Janitor\'s closet, west wall', 'z', E(129, 2), E(128, 8), N(86, 4.5), U('903', 'N'), 0, s=JC + ' (E 129\'-2" / 128\'-8")'); W('Janitor\'s closet, north wall', 'x', N(86, 4.5), N(85, 10.5), E(128, 8), w0, 0, s=JC + ' (N 86\'-4 1/2" / 85\'-10 1/2")')
W('A.C. and pipe space, north wall', 'x', N(82, 10.5), N(82, 4.5), E(128, 8), E(125, 11), 0, s=JC + ': the pipe space (N 82\'-10 1/2" / 82\'-4 1/2")'); W('A.C. and pipe space, east wall', 'z', E(126, 5), E(125, 11), N(82, 4.5), N9, 0, s=JC + ': the pipe space (E 126\'-5" / 125\'-11")')
SO = f'{A13}: the core\'s south band, 6" block'; SN, SS = N(79, 6.5), N(61)
W('South band, north wall, west part', 'x', N9, SN, a1, U('903', 'W'), 0, s=SO + ' (N 80\'-0 1/2" / 79\'-6 1/2")'); W('South pit, north wall, at the janitor\'s closet', 'x', N9, SN, U('903', 'E'), w0, 0, s=SO + ' (N 80\'-0 1/2" / 79\'-6 1/2")')
D48 = by(E(89, 8), -1)
W('South band, north wall, east part', 'x', N9, SN, EC, E(36, 8), 0, s=SO + ' (N 80\'-0 1/2" / 79\'-6 1/2")', holes=[dr(D48)]); door('the pit of elevator 48', 'x', N9, SN, D48, 3, 7, 1, -1, 'A-3 / Y, 1', A13, sill=g)
W('South band, south wall, west part', 'x', SS, s10, U('1001', 'E'), WC, 0, s=SO + ' (N 61\'-0" / 60\'-6")'); W('South band, south wall, east part', 'x', SS, s10, EC, E(36, 8), 0, s=SO + ' (N 61\'-0" / 60\'-6")')
W('South band, east wall', 'z', E(37, 2), E(36, 8), U('908', 'S'), U('1008', 'N'), 0, s=SO + ' (E 37\'-2" / 36\'-8")')
W('South pit, west wall', 'z', E(128, 5), E(127, 11), SN, n10, 0, s=B6_ + ' (E 128\'-5" / 127\'-11", as B4\'s)'); W('South pit, south wall', 'x', N(65, 10.5), n10, E(128, 5), WC, 0, s=B6_ + ' (N 65\'-10 1/2" / 65\'-4 1/2": 13\'-8" clear)')
W('Pit 48, east wall', 'z', E(89, 8), E(89, 2), SN, n10, 0, s=B6_ + ' (E 89\'-8" / 89\'-2")'); W('Pit 48, south wall', 'x', N(71, 3.5), N(70, 9.5), EC, E(89, 8), 0, s=B6_ + ' (N 71\'-3 1/2" / 70\'-9 1/2": 8\'-3" clear)')
W('Pit of elevator 5, east wall', 'z', E(79, 3), E(78, 9), SN, n10, 0, s=B6_ + ' (E 79\'-3" / 78\'-9", as B4\'s)'); W('Pit of elevator 5 and A.C. pipe shaft, south wall', 'x', N(65, 10.5), n10, EC, E(78, 9), 0, s=B6_ + ' (N 65\'-10 1/2" / 65\'-4 1/2")')
W('Pipe shaft by 1001, east wall', 'z', E(164, 8), E(164, 2), N(65, 1), SS, 0, s=SB + ' (3\'-6" clear)')
by_col('1002', 'E', E(144, 1), N(66, 1), SS, 'A.C. shaft', 'N'); W('Pipe shaft by 1005, east wall', 'z', E(96, 10), E(96, 4), n10, SS, 0, s=SB + ' (1\'-0" clear)'); W('A.C. shaft by 1006, west wall', 'z', E(90, 1), E(89, 7), n10, SS, 0, s=SB + ' (9\'-6" clear)')
by_col('1007', 'W', E(63, 1), N(66, 1), SS, 'A.C. shaft', 'N'); by_col('1008', 'W', E(42, 6), N(65, 10.5), SS, 'Pipe shaft', 'N')
W('A.C. shaft by 1008, north wall', 'x', N(68, 7), N(68, 1), E(36, 8), E(32), 0, s=SB + ' (N 68\'-7" / 68\'-1")'); W('A.C. shaft by 1008, east wall', 'z', E(32, 6), E(32), N(68, 1), s10, 0, s=SB + ' (E 32\'-6" / 32\'-0")'); W('A.C. shaft by 1008, south wall', 'x', SS, s10, U('1008', 'E'), E(32, 6), 0, s=SB)
nook('Duct space by 907', E(57, 2), E(53, 2), N9, N(82, 6.5)); nook('Duct space by 1002', E(153, 11), E(150, 5), s10, N(58, 6)); nook('Duct space by 1007', E(56, 8), E(52, 8), s10, N(58, 6))
W('Duct space by 901, east wall', 'z', E(160, 9), E(160, 3), N(83, 5), N9, 0, s=DB + ' (E 160\'-9" / 160\'-3")'); W('Duct space by 901, north wall', 'x', N(83, 11), N(83, 5), a1, E(160, 3), 0, s=DB + ' (N 83\'-11" / 83\'-5")')
W('Hose cabinet by 905, east wall', 'z', E(98, 1), E(97, 7), N(83, 1), N9, 0, s=HC + ' (E 98\'-1" / 97\'-7": 1\'-10" clear)'); W('Hose cabinet by 905, north wall', 'x', N(83, 7), N(83, 1), EC, E(97, 7), 0, s=HC + ' (N 83\'-7" / 83\'-1")')

# ------------------------------------------------------------------------------------------------ 8. the plenums and the A.C. shafts between them and the core: 6" on the plenum's side, 2" insulation, 4", 1" parging
P12 = f'{A12}: 1\'-0" double wall of the A.C. transfer plenum'
DN, DQ = by(E(203, 7), 1), by(E(203, 1), 1)           # the plenums' two doors: 6" clear of the shafts' walls beside them
W('Northwest plenum, east wall', 'z', e0, e1, -IF, U('501', 'N'), -1, s=P12 + ' (E 169\'-2" / 168\'-2")')
W('Northwest plenum, south wall', 'x', N(124, 3), N(123, 3), -IF, a1, -1, None, 'm', s=P12 + ' (N 124\'-3" / 123\'-3")', holes=[dr(DN, up=8 * IN)])
W('Northwest plenum, wall by the core', 'z', a0, a1, N(142, 1), N(123, 3), -1, 'm', 'm', s=P12 + ' (E 162\'-9" / 161\'-9")'); W('Northwest plenum, wall by 501', 'x', N(142, 1), N(141, 1), U('501', 'W'), a1, 1, None, 'm', s=P12 + ' (N 142\'-1" / 141\'-1")')
door('the fresh air intake plenum', 'x', N(124, 3) - IN, N(123, 3), DN, 3, 7, -1, -1, 'A-3 / Z1, 1', A12, sill=g, curb=8 * IN)
W('Southwest plenum, north wall', 'x', N(83, 11), N(82, 11), -IF, a1, 1, None, 'm', s=P12 + ' (N 83\'-11" / 82\'-11")', holes=[dr(DQ, up=8 * IN)])
W('Southwest plenum, wall by the core', 'z', a0, a1, N(83, 11), N(65, 1), -1, 'm', 'm', s=P12 + ' (E 162\'-9" / 161\'-9")'); W('Southwest plenum, wall by 1001', 'x', N(66, 1), N(65, 1), U('1001', 'W'), a1, -1, None, 'm', s=P12 + ' (N 66\'-1" / 65\'-1")')
W('Southwest plenum, east wall', 'z', e0, e1, U('1001', 'S'), IF, -1, s=P12 + ' (E 169\'-2" / 168\'-2")')
door('the fresh air intake plenum', 'x', N(83, 11), N(82, 11) + IN, DQ, 3, 7, -1, 1, 'A-3 / Z1, 1', A12, sill=g, curb=8 * IN)

# ------------------------------------------------------------------------------------------------ 9. the shafts along the outer wall, each opening of the floor walled round
SF = f'{A12}: A.C. shaft along the outer wall, 6" block'
d = lambda ft, i=0.: -N(ft, i)                        # (distances from the middle, for the west and north walls)
def shafts(nm, ax, sg, f, u0, u1, ends=(1, 1)): L.shafts(nm, ax, sg, f, u0, u1, IF, SF, ends)
W('Shaft 115 - 124, south wall', 'x', N(201, 11), N(201, 5), E(153, 5), E(122, 11), 0, s=SF + ' (N 201\'-11" / 201\'-5")'); W('Shaft 115 - 124, west wall', 'z', E(153, 5), E(152, 11), -IF, N(201, 11), 0, s=SF + ' (E 153\'-5" / 152\'-11")')
W('Shaft 124 - 127, south wall', 'x', N(201, 1), N(200, 7), E(123, 5), E(113, 9), 0, s=SF + ' (N 201\'-1" / 200\'-7")'); W('Shaft 124 - 127, the step in its south wall', 'z', E(123, 5), E(122, 11), N(201, 5), N(201, 1), 0, s=SF + ' (E 123\'-5" / 122\'-11")')
W('Shaft 124 - 127, east wall', 'z', E(114, 3), E(113, 9), -IF, N(201, 1), 0, s=SF + ' (E 114\'-3" / 113\'-9")'); W('Shaft by 130, south wall', 'x', N(202, 7), N(202, 1), E(113, 9), WC, 0, s=SF + ' (N 202\'-7" / 202\'-1")')
shafts('Shaft 206 - 212', 'z', 1, E(5, 9), N(183, 1), N(163, 6), (0, 1)); shafts('Shaft 218 - 221', 'z', 1, E(3, 11), U('218', 'N'), N(133, 9))
FE_ = by(E(7, 8), 1); LE = (N(111, 7), N(104, 3)); h = over(E(8, 2), E(7, 8), *LE); print('the east fan room\'s louvre\'s head: El', round(h, 3))
ER = f'{A12}: the A.C. fan room by 227 - 230, 6" block'
W('East fan room, west wall', 'z', E(8, 2), E(7, 8), N(113, 5), N(102), 0, s=ER + ' (E 8\'-2" / 7\'-8"); its louver, "top of louver hard to underside of slab above", its foot 8" over the floor (ASSUMED)', holes=[(*LE, FL + 8 * IN, h)])
W('East fan room, north wall', 'x', N(113, 5), N(112, 11), E(7, 8), IF, 0, s=ER + ' (N 113\'-5" / 112\'-11")', holes=[dr(FE_, up=8 * IN)]); W('East fan room, south wall', 'x', N(102, 6), N(102), E(7, 8), IF, 0, s=ER + ' (N 102\'-6" / 102\'-0")')
door('A.C. Fan Room', 'x', N(113, 5), N(112, 11), FE_, 3, 7, 1, -1, 'A-2 / P, 1', A12, curb=8 * IN)
shafts('PATH exhaust shaft', 'z', 1, E(5, 11), N(72, 9), N(69, 8)); shafts('Shaft 254 - 257', 'z', 1, E(8, 3), N(25, 9), N(13, 7))
DH = E(90, 4)                                         # as drawn: E 91'-10" - 88'-10"
shafts('Shaft 345 - 339', 'x', 1, N(7, 7), E(153, 5), E(133, 9)); shafts('Shaft 309 - 303', 'x', 1, N(7, 7), E(33, 5), E(13, 6))
W('Shaft 333 - 315, north wall', 'x', N(8, 1), N(7, 7), E(113, 5), E(53, 9), 0, s=SF + ' (N 8\'-1" / 7\'-7")', holes=[dr(DH)]); W('Shaft 333 - 315, west wall', 'z', E(113, 5), E(112, 11), N(7, 7), IF, 0, s=SF + ' (E 113\'-5" / 112\'-11")'); W('Shaft 333 - 315, east wall', 'z', E(54, 3), E(53, 9), N(7, 7), IF, 0, s=SF + ' (E 54\'-3" / 53\'-9")')
door('the A.C. shaft', 'x', N(8, 1), N(7, 7), DH, 3, 7, -1, -1, 'A-3 / Y, 1', A12, sill=g)
W('Shaft 436 - 439, east wall', 'z', E(204, 1), E(203, 7), N(133, 5), N(124, 3), 0, s=SF + ' (E 204\'-1" / 203\'-7")'); W('Shaft 436 - 439, north wall', 'x', N(133, 5), N(132, 11), -IF, E(204, 1), 0, s=SF + ' (N 133\'-5" / 132\'-11")')
W('Shaft 424 - 415, east wall', 'z', E(203, 7), E(203, 1), N(82, 11), N(53, 6), 0, s=SF + ' (E 203\'-7" / 203\'-1")'); W('Shaft 424 - 415, south wall', 'x', N(54), N(53, 6), -IF, E(203, 7), 0, s=SF + ' (N 54\'-0" / 53\'-6")')

# ------------------------------------------------------------------------------------------------ 10. the outer wall, the skins before the bracing
OW = f'{A12}: the tower\'s outer wall, 6" block outside the perimeter columns (N 208\'-5" / 208\'-11")'; F, O = OUTF, OUT
NE1, NE2 = U('159', 'E'), U('201', 'N'); J0, J1, JO, JFO = E(163, 7), E(122), O + 5 * IN, F + 5 * IN
for k, (a, b) in enumerate(((-F, U('112', 'E')), (U('115', 'W'), U('121', 'E')), (U('124', 'W'), U('130', 'E')), (U('133', 'W'), U('139', 'E')), (U('142', 'W'), U('145', 'E')), (U('151', 'W'), NE1))):
    W(f'Outer wall, north, part {k + 1}', 'x', -F, -O, a, b, 0, s=OW + '; between its parts the bracing stands open to the north, sprayed (dashed)', holes=[dr(JW)] if k == 5 else [])
KD = f'{M10}, section 2 ("typical for risers VS-S7-11 through VS-S7-17") and detail 2: masonry opening 76 1/2" x 65 1/2" for the exhaust duct\'s register, its foot 2" over the floor, "lintel by others El. 279\'-7 1/2""; A-A-12: 6" partitions above and below'
reg = lambda m: (E(m, 7) - 38.25 * IN, E(m, 7) + 38.25 * IN, FL + 2 * IN, 279 + 7.5 * IN, 1); r5 = U('345', 'E')
W('Outer wall, south, west part', 'x', O, F, -F, J0, 0, s=OW)
W('Outer wall, south, the part standing out', 'x', JO, JFO, J0, J1 + .5, 0, s=f'{A12}: from column 348\'s line to 336 the outer wall stands 5" further out, as at B4; {KD}; section 1: VS-S7-18\'s, 54" wide, its lintel at El 280\'-7 1/2"', holes=[(r5, r5 + 54.5 * IN, FL + 2 * IN, 280 + 7.5 * IN, 1), reg(138)])
W('Outer wall, south, east part', 'x', O, F, J1, U('301', 'E'), 0, s=OW + '; ' + KD, holes=[reg(m) for m in (108, 98, 68, 58, 28, 18)])
W('Outer wall, west, 454 - 433', 'z', -F, -O, U('454', 'N'), U('433', 'S'), 0, s=OW); W('Outer wall, west, 427 to Stair K-1\'s south wall', 'z', -F, -O, U('427', 'N'), N(19, 1), 0, s=OW + '; it ends with the wall of Stair K-1 (another contract\'s): A-A-18, N 19\'-7" / 19\'-1"')
W('Northeast corner, the wall south of 159', 'z', NE1 - .5, NE1, -IF, NE2 + .5, 0, s=f'{A12}, {A18}: 6" block, flush with 159\'s block'); W('Northeast corner, the wall west of 201', 'x', NE2, NE2 + .5, NE1, O, 0, s=f'{A12}: 6" block, flush with 201\'s block')
kit.cast((O, FL, NE2), (O + 10 * IN, TOP, U('259', 'S')), f'{A12}: the east wall, 10" of concrete, E -1\'-3" / -2\'-1" ("2\'-10"", "10""): the sub-grade contract\'s wall, drawn on the tower\'s plan')
SK = f'{A12}: the 6" wall before the diagonal bracing, flush with the columns\' block'
for r in ('109 112 115', '121 124', '127 130', '133 136', '145 148 151', '201 203', '212 215', '221 224 227', '233 236 239', '245 248 251', '257 259', '359 357', '351 348 345', '339 336 333', '315 312 309', '303 301', '451 448 445', '436 433', '427 424', '415 412 409'):
    r = r.split()
    for a, b in zip(r, r[1:]): L.skin(a, b, IF, SK, 8 * IN if a in ('145', '148') else .5)
L.diagonal(-1, U('301', 'E'), IF, 'southeast', f'{A12}: the 6" wall across the southeast corner, from 301 to 259, up to the floor over it')

# ------------------------------------------------------------------------------------------------ 10b. Freight Elevator 5's hoistway and the lobby before it (v2.21.6: the user; docs/readings/b3_pits.md)
F2 = 'the later plans of B3 (the lease exhibit, the REOA plan, WTC-581 M-3), the survey of B2 (S-002)'; F2N, F2S, F2W, F2E = N(122.906), N(114.26), E(28, 10), E(15, 8); FP = f'{F2}: Freight Elevator 5\'s hoistway: 8" block (ASSUMED), over its pit\'s walls'; FB = f'{F2}: the lobby before it; 6" block (ASSUMED)'
FE5D = (E(27, 3), E(17, 3), FL, FL + 8, 1)            # its freight doors: 10'-0" x 8'-0" (the width as the survey plan of B2, S-002wtc_284, has it: v2.21.10; the height ASSUMED)
W('Freight Elevator 5\'s hoistway, south wall', 'x', F2S, F2S + 8 * IN, E(29, 6), E(15), 0, s=FP, holes=[FE5D]); W('Freight Elevator 5\'s hoistway, north wall', 'x', F2N - 8 * IN, F2N, E(29, 6), E(15), 0, s=FP)
W('Freight Elevator 5\'s hoistway, west wall', 'z', E(29, 6), F2W, F2N, F2S, 0, s=FP); W('Freight Elevator 5\'s hoistway, east wall', 'z', F2E, E(15), F2N, F2S, 0, s=FP)
# (v2.21.10, the user: "the extra walls round F.E. 5 are not needed yet": the lobby before it, 6" block with a pair of doors in its east wall, came with a later contract: E 15'-6" / 15'-0" and N 104'-0" / 103'-6" of the later plans)

# ------------------------------------------------------------------------------------------------ 11. where the floor is open to the sub-grade, which is not built: open, nothing before it (RULES 175)
S = L.stop
S('x', -(F + .02), U('130', 'E'), U('133', 'W')); S('x', -(F + .6 * IN), JW - 2.5, JW + 2.5)
for a, b in (('112', '115'), ('121', '124'), ('139', '142'), ('145', '148'), ('148', '151')): S('x', -O, U(a, 'E'), U(b, 'W'))
for a, b in ((-O, U('459', 'N')), (U('459', 'S'), U('457', 'N')), (U('457', 'S'), U('454', 'N')), (U('433', 'S'), U('430', 'N')), (U('430', 'S'), U('427', 'N')), (N(19, 1), U('403', 'N')), (U('403', 'S'), U('401', 'N')), (U('401', 'S'), O)): S('z', -O, a, b)

# ------------------------------------------------------------------------------------------------ 12. 1" cement parging on the columns' block in the plenums (as at B4)
kit.parge_columns(L.wraps, [c for c in sorted(L.wraps) if not WALLC(c)], [(E(180), N(170)), (E(180), N(40))], FL + 4.2, FL, TOP, f'{A12}: 1" cement parging on the block of the columns that stand in the plenums, as on B4\'s', L.shut(), [(E(140), N(100)), (0., 0.), (E(140), N(170))])
kit.cut_prisms('x', E(168, 8), lambda n: abs(n) > 100)      # (v2.21.7: the skins before the bracing run through the west plenums' east wall)
L.NOTCHES = [(13.58327, 282.32, -6.3335, 13.6038, 282.75, -6.29167, 'edge'), (13.58327, 282.25, -6.3335, 13.83327, 282.32, -6.29167, 'cmu')]      # (v2.21.8: half an inch left open between column 706's and beam 4894's concrete, in Stairway B)
L.finish('data/tower_a/b3_walls.json', 'tools/plans/b3_walls.py (docs/readings/b3_architecture.md)', lambda n: n.startswith(('Corridor', 'Lobby', 'Passage', 'Closet by 133, west', 'Closet by 133, south', 'Pipe transfer', 'A.C. shaft 136', 'A.C. shaft 142 - 145, east', 'F.E. 50 shaft, south')), ('A-A-12 / A-A-13: column', 'A-A-12: column'))
