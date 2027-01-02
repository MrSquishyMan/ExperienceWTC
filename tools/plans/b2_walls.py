"""v2.22.1: the masonry of B2 (Sub-level 1, El 284'-0") in Tower A -> data/tower_a/b2_walls.json (src/building/b2_walls.ts builds it).
usage: python tools/plans/b2_walls.py <b2_solids.json from tools/plans/b6_dump.ts ... 282 296>

The rules are B3's (b3_walls.py): every face from its dimension string, nothing traced or scaled; the columns' 3" block first, tight on the steel, the walls up to it; no block in steel; where a wall and a column's block would step by an inch or two they are flush.
E(ft, in), N(ft, in) are the sheets' strings; which figure comes from where: docs/readings/b2_architecture.md.  The base building is A-A-14 / A-A-15; the corridors, and the rooms whose walls make them, T-A-A-284 (both sheets send there).  A wall with facing tile is one course of
glazed face block, 6" + 2" = 8" (A-A-14's note); T-A-A-284's new walls without it are 6" block.  Doors without a string stand 6" clear of the rough wall beside them (A-A-5's general note); the others as drawn, said so."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from wall_level import C, IN, Level, E, N, T3
FL, TOP = 284., 294.
L = Level(sys.argv[1], FL, TOP, 'b2', 'b1', '[123]')
W, U, dr, by, door, kit, SH, S = L.W, L.U, L.dr, L.by, L.door, L.kit, L.SH, L.stop
A14, A15, A18, T284, M11 = 'A-A-14 rev 18', 'A-A-15 rev 12, sub-level 1', 'A-A-18 rev 11, plan at El 284', 'T-A-A-284 rev 15', 'M-A-11 rev 7'
GL = 'glazed face block on the corridor\'s side, 6" + 2" (A-A-14\'s note)'; B6_ = f'{A15}: 6" block'; g = 1.25 * IN

# ------------------------------------------------------------------------------------------------ 1. the columns' 3" block
OUT, OUTF, IF = -N(208, 5), -N(208, 11), -N(205, 7)   # (the outer wall's faces, 1'-3" / 1'-9" outside the reference lines; the block's inside face, 1'-7" inside them: as B3, A-A-14's chains at 254 - 257 and the plenums)
EC, WC, WT, ET = E(99, 11), E(107, 3), E(106, 7), E(100, 7)      # the N - S corridor's walls, their far faces and their tiled ones
n5, s5, n10, s10 = N(146, 8), N(141, 7), N(65, 4.5), N(60, 6)    # the outer faces of the walls by the 500 and the 1000 row
T5 = N(146, 10)                                       # corridor #2's tiled south face
S6, S8, N9 = N(127, 1.5), N(96, 5.5), N(80, .5)       # the 600 row's south face, the hoistways' south walls', the 900 row's north face
n65 = N(65, 7)
AT = {'501': ('WENS', dict(N=T5, S=s5)), '502': ('WENS', dict(N=T5, S=s5)), '503': ('WENS', dict(N=T5, S=s5)), '504': ('WNS', dict(N=T5, S=s5)), '505': ('ENS', dict(N=n5)), '506': ('WENS', dict(N=n5, S=s5)), '507': ('WENS', dict(N=n5, S=s5)), '508': ('WENS', dict(N=n5, S=s5)),
      '601': ('WENS', dict(S=S6)), '602': ('WENS', dict(S=S6)), '603': ('WENS', dict(E=E(127, 11), S=S6)), '604': ('WNS', dict(S=S6)), '605': ('ENS', dict(S=S6)), '606': ('WENS', dict(S=S6)), '607': ('WENS', dict(S=S6)), '608': ('WENS', dict(S=S6)),
      '701': ('WENS', dict(S=N(106, 7))), '702': ('WENS', dict(S=N(107, 1))), '703': ('WENS', dict(E=E(116, 9), S=N(106, 7))), '705': ('ENS', {}), '706': ('WENS', dict(S=N(107, 1))), '707': ('WENS', dict(S=N(107, 1))), '708': ('WENS', dict(S=N(106, 7))),
      '801': ('WENS', dict(S=S8)), '802': ('WENS', dict(S=S8)), '803': ('WENS', dict(E=E(116, 9), S=N(95, 11.5))), '804': ('ENS', dict(S=S8)), '805': ('WENS', dict(S=S8)), '806': ('WENS', dict(S=S8)), '807': ('WENS', dict(S=S8)),
      '901': ('WENS', dict(N=N9)), '902': ('WENS', dict(N=N9)), '903': ('WENS', dict(E=E(127, 11), N=N9)), '904': ('WNS', dict(N=N(80, 2.5))), '905': ('ENS', dict(N=N9)), '906': ('WENS', dict(N=N9)), '907': ('WENS', dict(N=N9)), '908': ('WENS', dict(N=N9)),
      '1001': ('WENS', dict(N=n65, S=s10)), '1002': ('WENS', dict(N=n65, S=s10)), '1003': ('WENS', dict(N=n10, S=s10)), '1004': ('WNS', dict(N=n10, S=s10)), '1005': ('ENS', dict(N=n10, S=s10)), '1006': ('WENS', dict(N=n10, S=s10)),
      '1007': ('WENS', dict(N=n65, S=s10)), '1008': ('WENS', dict(N=n10, S=s10)), '1108': ('WENS', dict(S=N(175, 3))), '1109': ('WENS', dict(S=N(175, 3)))}
WALLC = lambda c: len(c) == 3 and c[0] in '1234'
WAT = {'130': dict(hi=E(101, 10)), '133': dict(lo=E(95, 4))}      # (the lobby's reveals: 3" + 2" tile)
BARE = ('459', '457', '403', '401')                   # no outer wall stands behind them
for c in sorted(SH):
    if WALLC(c): L.wall_col(c, f'A-A-14: column {c}: 3" block round it, tight on the steel (A-A-5), out to the outer wall; its inside face 1\'-7" from the reference line', IF, OUT, c in BARE, **WAT.get(c, {}))
    elif c != '704':                                  # (704 stands bare in the two freight shafts' corner, as below)
        k, at = AT.get(c, ('WENS', {})); L.col(c, f'A-A-14 / A-A-15: column {c}: 3" block round it, tight on the steel (A-A-5)', k, **at)
L.close_columns()

# ------------------------------------------------------------------------------------------------ 2. the N - S corridor (E 107'-3" / 106'-7" and 100'-7" / 99'-11": 6'-0" clear)
PSN, PSS = N(199, 6), N(198, 10)                      # corridor #1's south wall
C2N, C2B = N(152, 10), N(153, 6)                      # corridor #2's north wall
D1, D35, DCL = N(149, 10), by(N(108, 8), -1, 3.75), by(N(102, 1.5), -1)      # the electrical shop's door (on corridor #2's middle, as drawn); Stair 3's; the closet's
HOSE = [(N(126, 4.5), N(123, 11.5), FL + 3., FL + 6., 1), (N(83, 1), N(80, 8), FL + 3., FL + 6., 1)]      # the two hose cabinets, as on B3 (A-A-15; A-AB-269 rev 4)
DR = SH['1105'][1] + (SH['1105'][3] - SH['1105'][1]) / 2 + 4      # (T-A-A-284: "4'-0"" from the line of 1105)
W('Corridor, west wall, north part', 'z', WC, WT, -IF, C2N, 0, s=f'{A14}, {A15}, {T284}: {GL} (E 107\'-3" / 106\'-7"); the storage\'s door of A-A-15 just north of corridor #2 is closed on T-A-A-284 (M-A-11 and the survey of about 2001 too)')
W('Corridor, west wall, south part', 'z', WC, WT, T5, N(96, 7.5), 0, s=f'{A15}: {GL} (E 107\'-3" / 106\'-7")', holes=[HOSE[0]])
W('Corridor, east wall, north part', 'z', ET, EC, PSN, DR - 3, 0, s=f'{A14}, {T284}: {GL} (E 100\'-7" / 99\'-11")')
W('Corridor, east wall, middle part', 'z', ET, EC, DR + 3, S8, 0, s=f'{A14}, {A15}: {GL} (E 100\'-7" / 99\'-11")', holes=[dr(D1), dr(D35, 3.75), dr(DCL)])
W('Corridor, east wall, south part', 'z', ET, EC, N(90, 5.5), N(79, 6.5), 0, s=f'{A15}, {T284} ("existing glazed masonry"): {GL} (E 100\'-7" / 99\'-11")', holes=[HOSE[1]])
door('the Electrical Shop', 'z', ET, EC, D1, 3, 7, 1, 1, 'A-2 / R, 11', A15, key='push'); door('Stair 3', 'z', ET, EC, D35, 3.75, 7, 1, 1, 'A-7 / R, 5', A15, push=1); door('the closet', 'z', ET, EC, DCL, 3, 7, 1, -1, 'A-4 / R, 10', A15)
RC = f'{T284}, {M11}, SP-5 as installed: the recess in the corridor\'s east wall by 1105, {GL}'; r0, r1 = E(97, 8), E(97)
W('Corridor, recess by 1105, north wall', 'x', DR - 3 - 8 * IN, DR - 3, EC, r1, 0, s=RC + ' (6\'-0" clear: ASSUMED within an inch)'); W('Corridor, recess by 1105, south wall', 'x', DR + 3, DR + 3 + 8 * IN, EC, r1, 0, s=RC + ' (6\'-0" clear: ASSUMED within an inch)')
W('Corridor, recess by 1105, east wall', 'z', r0, r1, DR - 3, DR + 3, 0, s=RC + ' (E 97\'-8" / 97\'-0": ASSUMED within an inch)', holes=[dr(DR, 5.)])
door('the Electrical Shop', 'z', r0, r1, DR, 5, 7, 0, 1, 'B-2 / R, 11', T284, leaves=2, key='push')
XN, XM = (N(99, 2), N(98, 6)), E(103, 7)
W('Corridor, cross wall', 'x', *XN, WT, ET, 0, s=f'{T284}, {M11} ("hung ceiling ends"), SP-5 as installed (a 2 x 8 sleeve through it): 8" of glazed face block across the corridor (N 99\'-2" / 98\'-6": no string, ASSUMED within an inch)', holes=[dr(XM, 5.)])
door('the corridor', 'x', *XN, XM, 5, 7, 0, -1, 'B-2 / S, 13', T284, leaves=2, push=1)
SX = f'{A15}: the corridor\'s way on to the south, 6" block; the door between is on T-A-A-284 "remove existing"'
W('Way to the south, west wall', 'z', WC, E(106, 9), N(79, 6.5), s10, 0, s=SX + ' (E 107\'-3" / 106\'-9")'); W('Way to the south, east wall', 'z', E(100, 5), EC, N(79, 6.5), s10, 0, s=SX + ' (E 100\'-5" / 99\'-11")')

# ------------------------------------------------------------------------------------------------ 3. corridor #1: the lobby's pair, the passage along the north wall, its leg by the pump room, its foot
LP = E(98, 7)                                         # the pair in the middle between 130 and 133
W('Lobby, north wall', 'x', N(206, 5), -IF, U('130', 'E'), U('133', 'W'), 0, s=f'{A14}, E-A-6: 6" block, facing tile on both sides (10"), its south face in line with the columns\' block', holes=[(*L.mo(LP, 5.), FL, FL + .5 + 7 + .5 * IN, 1)])
door('the elevator lobby', 'x', N(206, 5), -IF, LP, 5, 7, 0, -1, 'B-2 / S, 12', A14, leaves=2, base=FL + .5)
W('Passage, south wall', 'x', PSN, PSS, ET, E(47, 11), 0, s=f'{A14}, {T284}: {GL} (N 199\'-6" / 198\'-10")'); W('Passage, west wall of its leg', 'z', E(48, 7), E(47, 11), PSN, N(170, 3), 0, s=f'{A14}, {T284}: {GL} (E 48\'-7" / 47\'-11": 4\'-2" clear)')
DF, DG = by(E(47, 11), 1), by(N(175, 1), 1)           # its foot's two doors, 6" clear of the walls beside them
W('Passage, south wall of its foot', 'x', N(170, 11), N(170, 3), E(47, 11), E(36, 8), 0, s=f'{A14}, {T284}: {GL} (N 170\'-11" / 170\'-3")', holes=[dr(DF)]); W('Passage, north wall of its foot', 'x', N(175, 9), N(175, 1), E(43, 9), E(36, 8), 0, s=f'{A14}, {T284}: the pump room\'s south wall, {GL} (N 175\'-9" / 175\'-1": 4\'-2" clear)')
W('Passage, east wall of its foot', 'z', E(37, 4), E(36, 8), N(175, 1), N(170, 11), 0, s=f'{A14}: {GL} (E 37\'-4" / 36\'-8", in line with the wall south of it)', holes=[dr(DG)])
door('the Electrical Shop', 'x', N(170, 11), N(170, 3), DF, 3, 7, 1, 1, 'A-2 / R, 15', T284, key='push'); door('the east hall', 'z', E(37, 4), E(36, 8), DG, 3, 7, -1, 1, 'A-2 / R, 15', A14, push=1)
W('Passage, east wall of its leg', 'z', E(43, 9), E(43, 1), N(197, 10), N(175, 9), 0, s=f'{A14}, {T284}: the pump room\'s west wall, {GL} (E 43\'-9" / 43\'-1")')
PP = E(39, 1)                                         # as drawn: E 41'-5" - 36'-9"
W('Passage, wall of the pump room', 'x', N(197, 10), N(197, 2), E(43, 9), E(35, 8), 0, s=f'{A14}: the pump room\'s north wall, {GL} (N 197\'-10" / 197\'-2")', holes=[dr(PP, 5.)])
door('the Pump Room', 'x', N(197, 10), N(197, 2), PP, 5, 7, 0, -1, 'B-2 / R, 1', A14, leaves=2, key='pull')
AC7 = f'{A14}: A.C. shaft by 1107, 6" block'
W('A.C. shaft by 1107, west wall', 'z', E(52, 11), E(52, 5), PSS, N(194, 9), 0, s=AC7 + ' (E 52\'-11" / 52\'-5")'); W('A.C. shaft by 1107, south wall', 'x', N(195, 3), N(194, 9), E(52, 5), E(48, 7), 0, s=AC7 + ' (N 195\'-3" / 194\'-9")')

# ------------------------------------------------------------------------------------------------ 4. Stair J-4, the pump room, the A.C. duct space east of it
JW, JD = by(U('151', 'E'), 1), by(-IF, 1)             # its north door 6" clear of 151's block; its west door 6" clear of the north wall (A-A-18: N 205'-0" - 202'-0")
W('Passage, east end', 'z', E(35, 8), E(35), -IF, N(197, 2), 0, s=f'{A18}: {GL} (E 35\'-8" / 35\'-0")', holes=[dr(JD)])
W('Stair J-4, south wall', 'x', N(197, 8), N(197, 2), E(35), E(13, 7), 0, s=f'{A18}: 6" block (N 197\'-8" / 197\'-2")'); W('Stair J-4 and pump room, wall between', 'z', E(14, 1), E(13, 7), -IF, N(197, 8), 0, s=f'{A18}: 6" block (E 14\'-1" / 13\'-7")')
W('Stair J-4, north side, 154 - 157', 'x', N(205, 10), -IF, U('154', 'E'), U('157', 'W'), 0, s=f'{A18}: 3" block before the bracing (N 205\'-10" / 205\'-7")')
door('Stair J-4', 'z', E(35, 8), E(35), JD, 3, 7, -1, 1, 'A-2 / R, 3', A18, push=1); door('the vestibule', 'x', -OUTF, -OUT, JW, 3, 7, -1, 1, 'A-2 / P, 7', A18, push=1)
W('Pump room, south wall', 'x', N(175, 9), N(175, 3), E(36, 8), E(6, 3), 0, s=f'{A14}: 6" block (N 175\'-9" / 175\'-3": 21\'-5" clear)')
W('Pump room, east wall', 'z', E(6, 3), E(5, 9), -IF, N(163, 6), 0, s=f'{A14}: 6" block (E 6\'-3" / 5\'-9": 36\'-10" clear), on along the A.C. shafts'); W('Shaft 209 - 212, south wall', 'x', N(164), N(163, 6), E(5, 9), IF, 0, s=f'{A14}: 6" block (N 164\'-0" / 163\'-6")')
AJ = f'{A14}: A.C. shaft south of Stair J-4, 6" block'
W('A.C. shaft south of J-4, west wall', 'z', E(23, 5), E(22, 11), N(197, 2), N(194, 3), 0, s=AJ + ' (E 23\'-5" / 22\'-11")'); W('A.C. shaft south of J-4, east wall', 'z', E(19, 11), E(19, 5), N(197, 2), N(194, 3), 0, s=AJ + ' (E 19\'-11" / 19\'-5": 3\'-0" clear)'); W('A.C. shaft south of J-4, south wall', 'x', N(194, 9), N(194, 3), E(22, 11), E(19, 11), 0, s=AJ + ' (N 194\'-9" / 194\'-3", its figure worn: ASSUMED)')
DT = f'{A14}: the duct transfer space, 6" block'
W('Electrical shop, east wall', 'z', E(37, 2), E(36, 8), N(170, 3), n5, 0, s=f'{A14}: 6" block (E 37\'-2" / 36\'-8": 30\'-5" to the shafts\' wall)')
W('Duct transfer space, north wall', 'x', N(161, 10), N(161, 4), E(36, 8), E(32, 11), 0, s=DT + ' (N 161\'-10" / 161\'-4", its figure worn: ASSUMED)')
DC1, DC2 = N(106, 7), N(100, 2)                       # as drawn
W('Duct transfer space, east wall', 'z', E(33, 5), E(32, 11), N(161, 4), S8, 0, s=DT + f' (E 33\'-5" / 32\'-11"); on south to corridor #4: {T284}, the survey of about 2001', holes=[dr(DC1, 2.5), dr(DC2, 2.5)])

# ------------------------------------------------------------------------------------------------ 5. corridor #2 and the core's north band: the pits of 12 - 23 with their landings, the shafts by the columns
c2 = lambda what: f'{A15}, {T284}: corridor #2\'s {what}, {GL}'
DW2, DP2, DT2 = N(149, 6), E(143, 7), E(199, 8)       # the door in the outer wall as drawn; the storage's pair, "36'-4"" from the corridor's west wall; the storage's west door as drawn
W('Corridor 2, north wall', 'x', C2B, C2N, -IF, WT, 0, s=c2('north wall') + ' (N 153\'-6" / 152\'-10": 6\'-0" clear)', holes=[dr(DP2, 5.), dr(DT2)])
door('Storage', 'x', C2B, C2N, DP2, 5, 7, 0, -1, 'B-2 / R, 13', T284, leaves=2, key='push'); door('Storage', 'x', C2B, C2N, DT2, 3, 7, -1, -1, 'C-2 / R, 11', T284, louvre=1, key='push')
P12, P14, DST, DTN = by(U('502', 'W'), -1), by(U('503', 'W'), -1), by(U('503', 'E'), 1, 2.5), E(114, 6)      # 6" clear of the columns' block; the telephone closet's as drawn
W('Corridor 2, south wall', 'x', T5, N(146, 2), -OUT, WT, 0, s=c2('south wall') + ' (N 146\'-10" / 146\'-2")', holes=[dr(P12), dr(P14), dr(DST, 2.5), dr(DTN, 2.5)])
for no, m in (('12 and 13', P12), ('14 and 15', P14)): door(f'the pit of elevators {no}', 'x', T5, N(146, 2), m, 3, 7, 1, 1, 'A-3 / R, 1', A15, sill=g)
door('the steam shaft', 'x', T5, N(146, 2), DST, 2.5, 7, 1, -1, 'A-20 / R, 1', A15, sill=g); door('Telephone Closet N.W.', 'x', T5, N(146, 2), DTN, 2.5, 7, -1, -1, 'C-1 / R, 1A', A15, key='pull')
NB = f'{A15}: the core\'s north band, 6" block'; w0, w1, e0, e1 = E(170, 6), E(170), E(37, 2), E(36, 8)
P18, P20, P22 = (by(U(c, 'E'), 1) for c in ('505', '506', '507'))
W('North band, north wall, east part', 'x', n5, N(146, 2), EC, e1, 0, s=NB + ' (N 146\'-8" / 146\'-2")', holes=[dr(P18), dr(P20), dr(P22)])
for no, m in (('18 and 19', P18), ('20 and 21', P20), ('22 and 23', P22)): door(f'the pit of elevators {no}', 'x', n5, N(146, 2), m, 3, 7, -1, 1, 'A-3 / Y, 1', A15, sill=g)
W('North band, south wall, west part', 'x', N(127, 7.5), S6, w0, WC, 0, s=NB + ' (N 127\'-7 1/2" / 127\'-1 1/2")'); W('North band, south wall, east part', 'x', N(127, 7.5), S6, EC, E(32, 11), 0, s=NB + ' (N 127\'-7 1/2" / 127\'-1 1/2"), on to the duct transfer space\'s east wall')
W('North band, west wall', 'z', w0, w1, U('501', 'S'), U('601', 'N'), 0, s=NB + ' (E 170\'-6" / 170\'-0")'); W('North band, east wall', 'z', e0, e1, U('508', 'S'), U('608', 'N'), 0, s=NB + ' (E 37\'-2" / 36\'-8")')
W('Pits 13 and 14, wall between', 'z', E(149, 6), E(149), U('502', 'S'), U('602', 'N'), 0, s=B6_ + ' (E 149\'-6" / 149\'-0": 20\'-6" from the west wall)'); W('Pits 15 and 16, wall between', 'z', E(128, 5), E(127, 11), U('503', 'S'), U('603', 'N'), 0, s=B6_ + ' (E 128\'-5" / 127\'-11": in line with B3\'s wall and the slab\'s edge, SCA-7; A-A-15 an inch west)')
W('Pits 19 and 20, wall between', 'z', E(79, 2), E(78, 8), U('506', 'S'), U('606', 'N'), 0, s=B6_ + ' (E 79\'-2" / 78\'-8")'); W('Pits 21 and 22, wall between', 'z', E(58, 2), E(57, 8), U('507', 'S'), U('607', 'N'), 0, s=B6_ + ' (E 58\'-2" / 57\'-8")')
W('North pit, north wall', 'x', N(142, 1), s5, E(128, 5), WC, 0, s=B6_ + ' (N 142\'-1" / 141\'-7")')
SB = f'{A15}: 6" block round the shaft'; PF = FL          # (in the pits B3's walls stand under these: they rise from the pits' floors, 3'-0" down, to El 284)
def P(name, *a, s, holes=()): kit.W(name, *a[:5], PF, TOP, 0, s=s, holes=holes)
P('Pipe shaft by 501, east wall', 'z', E(164, 8), E(164, 2), N(146, 2), s5, s=SB + ' (3\'-6" clear)'); P('Pipe shaft by 501, south wall', 'x', N(142, 1), s5, w1, E(164, 8), s=SB + ' (N 142\'-1" / 141\'-7")')
P('A.C. shaft by 502, east wall', 'z', E(144, 1), E(143, 7), N(146, 2), s5, s=SB + ' (4\'-0" clear)'); P('A.C. shaft by 502, south wall', 'x', N(142, 1), s5, U('502', 'E'), E(144, 1), s=SB + ' (N 142\'-1" / 141\'-7")')
W('Steam shaft by 503, east wall', 'z', E(118, 3), E(117, 9), N(146, 2), N(142, 1), 0, s=SB + ' (8\'-10" clear)'); W('Pipe shaft by 504, west wall', 'z', E(110, 10), E(110, 4), N(146, 2), N(142, 1), 0, s=SB + ' (1\'-0" clear)')
P('A.C. shaft by 506, west wall', 'z', E(85, 4), E(84, 10), N(146, 2), s5, s=SB + ' (E 85\'-4" / 84\'-10")'); P('A.C. shaft by 506, south wall', 'x', N(142, 1), s5, E(84, 10), U('506', 'W'), s=SB + ' (N 142\'-1" / 141\'-7")')
P('A.C. shaft by 507, west wall', 'z', E(66, 1), E(65, 7), N(146, 2), s5, s=SB + ' (E 66\'-1" / 65\'-7")'); P('A.C. shaft by 507, south wall', 'x', N(142, 1), s5, E(65, 7), U('507', 'W'), s=SB + ' (N 142\'-1" / 141\'-7")')
P('Pipe and steam shaft by 508, west wall', 'z', E(43), E(42, 6), N(146, 2), s5, s=SB + ' (E 43\'-0" / 42\'-6")'); P('Pipe and steam shaft by 508, south wall', 'x', N(142, 1), s5, E(42, 6), U('508', 'W'), s=SB + ' (N 142\'-1" / 141\'-7")')
P('Pipe and steam shaft by 508, division', 'z', E(41, 6), E(41), N(144, 3), N(142, 1), s=SB + ' (E 41\'-6" / 41\'-0": an L round the steam shaft only, as below)'); P('Pipe and steam shaft by 508, division of the west part', 'x', N(144, 3), N(143, 9), E(42, 6), E(41, 6), s=SB)
DB = f'{A15}: 6" block round the duct space south of the pits'
W('Duct space by 602, west wall', 'z', E(162, 6), E(162), S6, N(123, 3.5), 0, s=DB + ' (E 162\'-6" / 162\'-0")'); W('Duct space by 602, east wall', 'z', E(151, 11), E(151, 5), S6, N(123, 3.5), 0, s=DB + ' (E 151\'-11" / 151\'-5")'); W('Duct space by 602, south wall', 'x', N(123, 9.5), N(123, 3.5), E(162), E(151, 11), 0, s=DB + ' (N 123\'-9 1/2" / 123\'-3 1/2")')
W('Duct space by 603, west wall', 'z', E(130, 6), E(130), S6, N(123, 11.5), 0, s=DB + ' (E 130\'-6" / 130\'-0")'); W('Duct space by 603, east wall', 'z', E(125, 4), E(124, 10), S6, N(123, 11.5), 0, s=DB + ' (E 125\'-4" / 124\'-10": 4\'-8" clear)'); W('Duct space by 603, south wall', 'x', N(124, 5.5), N(123, 11.5), E(130), E(125, 4), 0, s=DB + ' (N 124\'-5 1/2" / 123\'-11 1/2")')
HC = f'{A15}: the standpipe\'s hose cabinet: 6" block behind it'
W('Hose cabinet by 604, west wall', 'z', E(108, 9), E(108, 3), S6, N(123, 5.5), 0, s=HC + ' (E 108\'-9" / 108\'-3": 1\'-0" clear)'); W('Hose cabinet by 604, south wall', 'x', N(123, 11.5), N(123, 5.5), E(108, 3), WC, 0, s=HC + ' (N 123\'-11 1/2" / 123\'-5 1/2")')

# ------------------------------------------------------------------------------------------------ 6. the freight shafts, Stair 3, the closets, the hoistways of the 30 and 40 series elevators (no doors on B2)
FE = f'{A15}: 6" block'
W('F.E. 49 shaft, north wall', 'x', N(116, 8), N(116, 2), E(117, 3), WC, 0, s=FE + ' (N 116\'-8" / 116\'-2")'); W('F.E. 49 shaft, west wall', 'z', E(117, 3), E(116, 9), N(116, 8), U('703', 'N'), 0, s=FE + ' (E 117\'-3" / 116\'-9")')
W('F.E. 49 and 50 shafts, wall between', 'x', N(107, 6), N(107), U('703', 'E') - .5, SH['704'][0], 0, s=FE + ' (N 107\'-6" / 107\'-0")'); W('F.E. 50 shaft, west wall', 'z', E(117, 3), E(116, 9), N(107, 6), N(96, 7.5), 0, s=FE + ' (E 117\'-3" / 116\'-9": 9\'-6" clear)')
W('F.E. 50 shaft, south wall', 'x', N(96, 7.5), N(95, 11.5), E(118, 3), WT, 0, s=f'{A15}: {GL} (N 96\'-7 1/2" / 95\'-11 1/2")', holes=[(E(112) - 2.2625, E(112) + 2.2625, FL, FL + .125 * IN + 7 + 11.5 * IN, 1)])
S3 = f'{A15}: Stair 3, 6" block'
W('Stair 3, north wall', 'x', S6, N(126, 8.5), EC, E(86, 4), 0, s=f'{A15}: the band\'s wall made out by 5" to the stair\'s and the shaft\'s face, N 126\'-8 1/2"')
W('Stair 3 and closets, east wall', 'z', E(90), E(89, 6), N(126, 8.5), S8, 0, s=S3 + ' (E 90\'-0" / 89\'-6"), on as the closets\' and as the west wall of elevator 35\'s hoistway')
W('A.C. shaft by Stair 3, east wall', 'z', E(86, 4), E(85, 10), S6, N(120, 10.5), 0, s=SB + ' (E 86\'-4" / 85\'-10": a foot east of B3\'s)'); W('A.C. shaft by Stair 3, south wall', 'x', N(121, 4.5), N(120, 10.5), E(89, 6), E(86, 4), 0, s=SB + ' (N 121\'-4 1/2" / 120\'-10 1/2")')
W('Closet, north wall', 'x', N(108, 8), N(108, 2), EC, E(90), 0, s=S3 + ' (N 108\'-8" / 108\'-2")'); W('Electric closet, north wall', 'x', N(102, 1.5), N(101, 7.5), EC, E(90), 0, s=B6_ + ' (N 102\'-1 1/2" / 101\'-7 1/2")')
ED = E(95, 7)                                         # as drawn
P8 = f'{A15}: the hoistways of the 30 and 40 series elevators, 6" block'
W('Electric closet and hoistway 35, south wall', 'x', N(96, 11.5), S8, EC, E(81, 8), 0, s=P8 + ' (N 96\'-11 1/2" / 96\'-5 1/2")', holes=[dr(ED, 2.5)])
door('Electric Closet C', 'x', N(96, 11.5), S8, ED, 2.5, 7, -1, 1, 'C-1 / P, 1', A15, key='push')
CB = f'{A15}: conc. curb, 4" wide, 6" high, round the conduits\' opening in Electric Closet C\'s slab'
kit.put('z', E(92, 6), E(92, 2), N(101, 7.5), N(96, 11.5), FL, FL + 6 * IN, 'curb', CB, extra=kit.INSIDE)
kit.put('x', -IF - 2 * IN, -IF, 8.4167, 28.75, FL, FL + .5, 'cmu', A14 + ': the corridor\'s facing tile down to its floor before the band\'s 6" step (SCA-8 "(+6")")')   # v2.22.11 (the user: "the concrete shows through the wall")
for no, x0, x1 in ((36, E(162, 8), E(162, 2)), (41, E(151, 11), E(151, 5)), (42, E(136, 5), E(135, 11)), (47, E(125, 1), E(124, 7)), (35, E(82, 2), E(81, 8)), (30, E(71, 5), E(70, 11)), (29, E(55, 11), E(55, 5)), (24, E(45, 2), E(44, 8))): W(f'Hoistway of elevator {no}, side wall', 'z', x0, x1, N(107, 1), S8, 0, s=P8)
for no, x0, x1 in (('36', w0, E(162, 2)), ('41 and 42', E(151, 11), E(135, 11)), ('47', E(125, 1), E(117, 3)), ('30 and 29', E(71, 5), E(55, 5)), ('24', E(45, 2), e1)):
    W(f'Hoistway of elevator {no}, north wall', 'x', N(107, 1), N(106, 7), x0, x1, 0, s=P8 + ' (N 107\'-1" / 106\'-7")'); W(f'Hoistway of elevator {no}, south wall', 'x', N(96, 11.5), S8, x0, x1, 0, s=P8 + ' (N 96\'-11 1/2" / 96\'-5 1/2")')
W('Hoistway of elevator 35, north wall', 'x', N(107, 1), N(106, 7), E(89, 6), E(81, 8), 0, s=P8 + ' (N 107\'-1" / 106\'-7")')
W('Hoistway of elevator 36, west wall', 'z', w0, w1, U('701', 'S'), U('801', 'N'), 0, s=P8 + ' (E 170\'-6" / 170\'-0")'); W('Hoistway of elevator 24, east wall', 'z', e0, e1, U('708', 'S'), U('807', 'N'), 0, s=P8 + ' (E 37\'-2" / 36\'-8", flush with the columns\' block as on B3)')
W('Hoistways of elevators 41 and 42, wall between', 'z', E(144, 2), E(143, 8), U('702', 'S'), U('802', 'N'), 0, s=P8 + ' (E 144\'-2" / 143\'-8", on the center line of 702 and 802)'); W('Hoistways of elevators 30 and 29, wall between', 'z', E(63, 8), E(63, 2), U('707', 'S'), U('806', 'N'), 0, s=P8 + ' (E 63\'-8" / 63\'-2")')

# ------------------------------------------------------------------------------------------------ 7. corridors #3 and #4 (T-A-A-284, the survey of about 2001), the rooms that make them
T6 = f'{T284}: 6" block'; T4 = f'{T284}, P-A-7 rev 7: the pipe chase, 4" block (no figure: ASSUMED)'; NC, SC = N(90, 5.5), N(89, 11.5)      # (both corridors' south wall, 6'-0" from the hoistways' fronts)
DA, DB4 = by(E(81, 8), 1), by(E(55, 5), 1)            # corridor #4's north wall: the doors to unassigned space #2, 6" clear of the hoistways
W('Corridor 4, north wall, between hoistways 35 and 30', 'x', N(96, 11.5), S8, E(81, 8), E(71, 5), 0, s=T6 + ' (N 96\'-11 1/2" / 96\'-5 1/2")', holes=[dr(DA)]); W('Corridor 4, north wall, between hoistways 29 and 24', 'x', N(96, 11.5), S8, E(55, 5), E(45, 2), 0, s=T6 + ' (N 96\'-11 1/2" / 96\'-5 1/2")', holes=[dr(DB4)])
W('Corridor 4, north wall, east end', 'x', N(96, 11.5), S8, e1, E(33, 5), 0, s=T6 + ' (N 96\'-11 1/2" / 96\'-5 1/2")')
door('Unassigned Space', 'x', N(96, 11.5), S8, DA, 3, 7, -1, -1, 'A-2 / P, 11', T284, key='pull'); door('Unassigned Space', 'x', N(96, 11.5), S8, DB4, 3, 7, -1, -1, 'C-2 / P, 11', T284, louvre=1, key='pull')
DM, DSE, DWL, DPO = by(E(99, 11), 1), by(E(68, 5), -1), by(E(43, 5), -1), by(E(28, 6), -1)
W('Corridor 4, south wall', 'x', NC, SC, EC, E(28), 0, s=T6 + ' (N 90\'-5 1/2" / 89\'-11 1/2": 6\'-0" clear)', holes=[dr(DM), dr(DSE), dr(DWL), dr(DPO)])
door('Janitors\' Lockers, Men', 'x', NC, SC, DM, 3, 7, -1, 1, 'C-2 / P, 10', T284, louvre=1, key='push'); door('Secretaries\' Toilet', 'x', NC, SC, DSE, 3, 7, 1, 1, 'C-2 / P, 6', T284, louvre=2)
door('Janitors\' Lockers, Women', 'x', NC, SC, DWL, 3, 7, 1, 1, 'C-2 / P, 6', T284, louvre=1, key='push'); door('Police Register Room', 'x', NC, SC, DPO, 3, 7, 1, 1, 'A-2 / P, 12', T284, key='push')
DTM = N(86, 4)                                        # as drawn: N 87'-8" - 85'-0"
for nm, a, b, h in (('Janitors\' men\'s lockers and men\'s toilet', E(88, 5), E(87, 11), [dr(DTM)]), ('Men\'s and secretaries\' toilets', E(75, 11), E(75, 5), []), ('Secretaries\' and women\'s toilets', E(68, 5), E(67, 11), []), ('Women\'s toilet and janitors\' women\'s lockers', E(55, 11), E(55, 5), [dr(DTM)]), ('Janitors\' women\'s lockers and police register room', E(43, 5), E(42, 11), []), ('Police register room, east wall', E(28, 6), E(28), [])):
    W(nm + ('' if 'east wall' in nm else ', wall between'), 'z', a, b, SC, N9, 0, s=T6 + ' (its string closes from 99\'-11" to 28\'-0")', holes=h)
door('Men\'s Toilet', 'z', E(88, 5), E(87, 11), DTM, 3, 7, -1, 1, 'C-2 / P, 10', T284, louvre=2); door('Women\'s Toilet', 'z', E(55, 11), E(55, 5), DTM, 3, 7, -1, -1, 'C-2 / P, 10', T284, louvre=2)
K0, K1 = N(81, 5), N(81, 1)
for nm, a, b in (('Men\'s toilet', E(87, 11), E(75, 11)), ('Secretaries\' toilet', E(75, 5), E(68, 5)), ('Women\'s toilet', E(67, 11), E(55, 11))): W(nm + ', chase wall', 'x', K0, K1, a, b, 0, s=T4)
DV, DS3 = N(93, 5.5), E(130, 11)                      # the pair at corridor #3's west end; the door in its south wall as drawn
W('Corridor 3, west end', 'z', E(151, 11), E(151, 5), S8, N9, 0, s=T6 + ' (E 151\'-11" / 151\'-5", in line with hoistway 41\'s wall), on as the west wall of the room south of the corridor', holes=[dr(DV, 5.)]); door('the corridor', 'z', E(151, 11), E(151, 5), DV, 5, 7, 0, 1, 'B-2 / P, 13', T284, leaves=2, push=1)
W('Corridor 3, south wall', 'x', NC, SC, E(151, 5), E(125, 8), 0, s=T6 + ' (N 90\'-5 1/2" / 89\'-11 1/2": 6\'-0" clear)', holes=[dr(DS3)]); door('Unassigned Room', 'x', NC, SC, DS3, 3, 7, 1, 1, 'A-2 / P, 11', T284, key='push')
W('Corridor 3, the step in its south wall', 'z', E(126, 2), E(125, 8), SC, N(86, 6.5), 0, s=T6 + ' (E 126\'-2" / 125\'-8")')
W('Closet west of 708, west wall', 'z', E(45, 2), E(44, 8), N(110, 6), N(107, 1), 0, s=T6 + ' (E 45\'-4" / 44\'-10" by its string; flush with hoistway 24\'s wall, ASSUMED)', holes=[dr(N(108, 6.5), 2.5)]); door('the closet', 'z', E(45, 2), E(44, 8), N(108, 6.5), 2.5, 7, -1, 1, 'C-1 / P, 10', T284, key='push')
W('Closets east of 708, wall between', 'x', N(104), N(103, 6), e1, E(33, 5), 0, s=T6 + ' (N 104\'-0" / 103\'-6")')
for m in (DC1, DC2): door('the closet', 'z', E(33, 5), E(32, 11), m, 2.5, 7, -1, 1, 'C-1 / P, 10', T284, key='pull')
DSC = N(112, 4)                                       # as drawn: N 113'-8" - 110'-9"
W('Security toilet, south wall', 'x', N(110, 6), N(110), E(45, 2), E(33, 5), 0, s=T6 + ' (N 110\'-6" / 110\'-0")'); W('Security toilet, west wall by the chase', 'z', E(46, 8), E(46, 2), S6, N(114, 2), 0, s=T6 + ' (E 46\'-8" / 46\'-2", measured: ASSUMED)'); W('Security toilet, the step in its west wall', 'x', N(114, 8), N(114, 2), E(46, 2), E(44, 8), 0, s=T6)
W('Security toilet, west wall by the door', 'z', E(45, 2), E(44, 8), N(114, 2), N(110, 6), 0, s=T6 + ' (E 45\'-4" / 44\'-10" by its string; flush with hoistway 24\'s wall, ASSUMED)', holes=[dr(DSC)]); door('Security Toilet', 'z', E(45, 2), E(44, 8), DSC, 3, 7, -1, 1, 'C-2 / P, 10', T284, louvre=2)
W('Security toilet, west chase wall', 'z', E(45, 6), E(45, 2), S6, N(114, 8), 0, s=T4); W('Security toilet, east chase wall', 'z', E(34, 11), E(34, 7), S6, N(110, 6), 0, s=T4 + ' (E 34\'-11": 9\'-11" from the west wall)')

# ------------------------------------------------------------------------------------------------ 8. the core south of corridors #3 and #4: the janitor's closet and store, the pits of 1 - 11, 48, 5 - 7
JC = f'{A15}: the janitor\'s closet, 6" block'; j0, j1 = E(118, 3), E(117, 7); DJO, DJS = N(83, 5.5), N(82, 10)
W('Janitor\'s closet, west wall', 'z', E(129, 2), E(128, 8), N(86, 4.5), N9, 0, s=JC + ' (E 129\'-2" / 128\'-8")'); W('Janitor\'s closet, north wall, in the room west of it', 'x', N(86, 4.5), N(85, 10.5), E(128, 8), E(126, 2), 0, s=JC + ' (N 86\'-4 1/2" / 85\'-10 1/2")')
W('Corridor 3, north wall of the janitor\'s closets', 'x', N(86, 6.5), N(85, 10.5), E(126, 2), WT, 0, s=f'{T284}: "new glazed masonry soap" 2" over the closet\'s old wall, "new glazed masonry block" on to the corridor (N 86\'-6 1/2" / 85\'-10 1/2")')
W('Janitor\'s closet and store, wall between', 'z', j0, j1, N(85, 10.5), N(80, 2.5), 0, s=f'{A15}: the wide corridor\'s old west wall (E 118\'-3" / 117\'-7"), {T284}: "existing glazed masonry", its opening kept without a door', holes=[dr(DJO)])
W('Corridor, west wall by the janitor\'s store', 'z', WC, WT, N(85, 10.5), N(79, 6.5), 0, s=f'{T284}: "new glazed masonry block" (E 107\'-3" / 106\'-7")', holes=[dr(DJS)]); door('Janitor\'s Closet', 'z', WC, WT, DJS, 3, 7, 1, 1, 'C-2 / R, 10', T284, louvre=1, key='pull')
W('A.C. and pipe space, north wall', 'x', N(82, 10.5), N(82, 4.5), E(128, 8), E(125, 11), 0, s=JC + ': the pipe space (N 82\'-10 1/2" / 82\'-4 1/2")'); W('A.C. and pipe space, east wall', 'z', E(126, 5), E(125, 11), N(82, 4.5), N9, 0, s=JC + ': the pipe space (E 126\'-5" / 125\'-11")')
SO = f'{A15}: the core\'s south band, 6" block'; SN, SS = N(79, 6.5), N(61)
W('South band, north wall, west part', 'x', N9, SN, w0, j0, 0, s=SO + ' (N 80\'-0 1/2" / 79\'-6 1/2")'); W('Corridor, old south wall in the janitor\'s store', 'x', N(80, 2.5), SN, j0, WC, 0, s=f'{A15}, {T284} ("existing glazed masonry"): {GL} (N 80\'-2 1/2" / 79\'-6 1/2")'); W('South band, north wall, east part', 'x', N9, SN, EC, E(28), 0, s=SO + ' (N 80\'-0 1/2" / 79\'-6 1/2"), on over the telephone splice room')
P10, P9 = by(U('1002', 'W'), -1), by(U('1003', 'W'), -1); P4, P2, DTS = by(U('1006', 'E'), 1), by(U('1007', 'E'), 1), E(93, 1)
W('South band, south wall, west part', 'x', SS, s10, U('1001', 'E'), WC, 0, s=SO + ' (N 61\'-0" / 60\'-6")', holes=[dr(P10), dr(P9)]); W('South band, south wall, east part', 'x', SS, s10, EC, E(32), 0, s=SO + ' (N 61\'-0" / 60\'-6")', holes=[dr(DTS, 2.5), dr(P4), dr(P2)])
for no, m, hg in (('10 and 11', P10, 1), ('8 and 9', P9, 1), ('3 and 4', P4, -1), ('1 and 2', P2, -1)): door(f'the pit of elevators {no}', 'x', SS, s10, m, 3, 7, hg, -1, 'A-3 / Y, 1', A15, sill=g)
door('Telephone Closet S.E.', 'x', SS, s10, DTS, 2.5, 7, -1, 1, 'C-1 / P, 1A', A15, key='push')
W('South band, west wall', 'z', w0, w1, U('901', 'S'), U('1001', 'N'), 0, s=SO + ' (E 170\'-6" / 170\'-0")'); W('South band, east wall', 'z', e0, e1, U('908', 'S'), U('1008', 'N'), 0, s=SO + ' (E 37\'-2" / 36\'-8")')
W('Pits 10 and 9, wall between', 'z', E(149, 6), E(149), U('902', 'S'), U('1002', 'N'), 0, s=B6_ + ' (E 149\'-6" / 149\'-0")'); W('Pits 8 and 7, wall between', 'z', E(128, 5), E(127, 11), U('903', 'S'), U('1003', 'N'), 0, s=B6_ + ' (E 128\'-5" / 127\'-11", as the north side\'s)')
W('Pits 5 and 4, wall between', 'z', E(79, 1), E(78, 7), U('906', 'S'), U('1006', 'N'), 0, s=B6_ + ' (E 79\'-1" / 78\'-7": 10\'-1" from 89\'-2")'); W('Pits 3 and 2, wall between', 'z', E(58, 2), E(57, 8), U('907', 'S'), U('1007', 'N'), 0, s=B6_ + ' (E 58\'-2" / 57\'-8": 20\'-5")')
W('South pit, south wall', 'x', N(65, 10.5), n10, E(128, 5), WC, 0, s=B6_ + ' (N 65\'-10 1/2" / 65\'-4 1/2": 13\'-8" clear)'); W('Pit 48, south wall', 'x', N(71, 3.5), N(70, 9.5), EC, E(89, 2), 0, s=B6_ + ' (N 71\'-3 1/2" / 70\'-9 1/2")')
W('A.C. pipe shaft, east wall', 'z', E(89, 8), E(89, 2), N(70, 9.5), N(65, 10.5), 0, s=B6_ + ' (E 89\'-8" / 89\'-2")'); W('Pit of elevator 5 and A.C. pipe shaft, south wall', 'x', N(65, 10.5), n10, EC, E(78, 7), 0, s=B6_ + ' (N 65\'-10 1/2" / 65\'-4 1/2")')
P('Pipe shaft by 1001, east wall', 'z', E(164, 8), E(164, 2), n65, SS, s=SB + ' (3\'-6" clear)'); P('Pipe shaft by 1001, north wall', 'x', n65, N(65, 1), w1, E(164, 8), s=SB + ' (N 65\'-7" / 65\'-1")')
P('A.C. shaft by 1002, east wall', 'z', E(144, 1), E(143, 7), n65, SS, s=SB + ' (4\'-0" clear)'); P('A.C. shaft by 1002, north wall', 'x', n65, N(65, 1), U('1002', 'E'), E(144, 1), s=SB + ' (N 65\'-7" / 65\'-1")')
W('Pipe shaft by 1005, east wall', 'z', E(96, 4), E(95, 10), n10, SS, 0, s=SB + ' (1\'-0" clear)'); W('A.C. shaft by 1006, west wall', 'z', E(90, 1), E(89, 7), n10, SS, 0, s=SB + ' (9\'-6" clear)')
P('A.C. shaft by 1007, west wall', 'z', E(63, 7), E(63, 1), n65, SS, s=SB + ' (E 63\'-7" / 63\'-1")'); P('A.C. shaft by 1007, north wall', 'x', n65, N(65, 1), E(63, 1), U('1007', 'W'), s=SB + ' (N 65\'-7" / 65\'-1")')
P('Pipe shaft by 1008, west wall', 'z', E(43), E(42, 6), N(65, 10.5), SS, s=SB + ' (E 43\'-0" / 42\'-6")'); P('Pipe shaft by 1008, north wall', 'x', N(65, 10.5), n10, E(42, 6), U('1008', 'W'), s=SB + ' (N 65\'-10 1/2" / 65\'-4 1/2")')
kit.put('x', N(65, 10.5), n65, E(43), U('1008', 'W'), FL - 3, FL, 'cmu', SB + ': its north wall stands 3 1/2" north of B3\'s (N 65\'-7" / 65\'-1"): the course under it, from the pit\'s floor')
DSP = by(N(68, 7), -1, 2.5); TS = f'{A15}: the telephone splice room, 6" block'
W('Telephone splice room, east wall', 'z', E(28, 6), E(28), N9, N(68, 1), 0, s=TS + ' (E 28\'-6" / 28\'-0": 8\'-2" clear)', holes=[dr(DSP, 2.5)]); W('Telephone splice room, south wall', 'x', N(68, 7), N(68, 1), e1, E(28, 6), 0, s=TS + ' (N 68\'-7" / 68\'-1")'); door('Telephone Splice Room', 'z', E(28, 6), E(28), DSP, 2.5, 7, 1, 1, 'C-1 / P, 1', A15, key='pull')
W('A.C. shaft by 1008, east wall', 'z', E(32, 6), E(32), N(68, 1), SS, 0, s=SB + ' (E 32\'-6" / 32\'-0")')
W('Hose cabinet by 905, east wall', 'z', E(98, 1), E(97, 7), N(83, 1), N9, 0, s=HC + ' (E 98\'-1" / 97\'-7": 1\'-10" clear)'); W('Hose cabinet by 905, north wall', 'x', N(83, 7), N(83, 1), EC, E(97, 7), 0, s=HC + ' (N 83\'-7" / 83\'-1")')

# ------------------------------------------------------------------------------------------------ 9. corridor #5 and the men's toilets south of it (T-A-A-284, P-A-7 detail 2)
q0, q1 = N(54, 6), N(54); DV5, DMT = N(57, 6), N(34, 6)      # the pair at the corridor's west end; the toilets' door as drawn (N 36'-0" - 33'-0")
W('Corridor 5, south wall', 'x', q0, q1, E(170, 7), E(139, 5), 0, s=T6 + ' (N 54\'-6" / 54\'-0": 6\'-0" clear)'); W('Corridor 5, west end', 'z', E(168, 1), E(167, 7), s10, q0, 0, s=T6 + ' (E 168\'-1" / 167\'-7": 2\'-6" from the toilets\' west wall)', holes=[dr(DV5, 5.)]); door('the corridor', 'z', E(168, 1), E(167, 7), DV5, 5, 7, 0, -1, 'B-2 / P, 13', T284, leaves=2, push=1)
W('Men\'s toilets, west wall', 'z', E(170, 7), E(170, 1), q1, N(28, 8), 0, s=T6 + ' (E 170\'-7" / 170\'-1")'); W('Men\'s toilets, east wall', 'z', E(139, 11), E(139, 5), q1, N(28, 8), 0, s=T6 + ' (E 139\'-11" / 139\'-5": 30\'-2" clear)', holes=[dr(DMT)]); W('Men\'s toilets, south wall', 'x', N(29, 2), N(28, 8), E(170, 1), E(139, 11), 0, s=T6 + ' (N 29\'-2" / 28\'-8": 24\'-10" clear)')
door('Men\'s Toilets', 'z', E(139, 11), E(139, 5), DMT, 3, 7, 1, 1, 'C-2 / P, 10', T284, louvre=2)
k0, k1 = N(38, 2), N(37, 10)
W('Men\'s toilets, west chase wall', 'z', E(169, 4), E(169), q1, k1, 0, s=T4); W('Men\'s toilets, west chase\'s end', 'x', k0, k1, E(170, 1), E(169, 4), 0, s=T4)
W('Men\'s toilets, middle chase, west wall', 'z', E(154, 2), E(153, 10), q1, k1, 0, s=T4); W('Men\'s toilets, middle chase, east wall', 'z', E(152, 10), E(152, 6), q1, k1, 0, s=T4); W('Men\'s toilets, middle chase\'s end', 'x', k0, k1, E(153, 10), E(152, 10), 0, s=T4)
T4A = T4 + '; P-A-7 detail 2 draws this chase 1\'-0" deep as the others'      # (v2.22.12: till then 8", too thin for its pipes)
W('Men\'s toilets, east chase wall', 'z', E(140, 11), E(140, 7), q1, k1, 0, s=T4A); W('Men\'s toilets, east chase\'s end', 'x', k0, k1, E(140, 7), E(139, 11), 0, s=T4A); W('Men\'s toilets, south chase wall', 'x', N(30, 2), N(29, 10), E(170, 1), E(139, 11), 0, s=T4A)

# ------------------------------------------------------------------------------------------------ 10. the plenums: 6" on the plenum's side, 2" insulation, 4", 1" parging
P1 = f'{A14}: 1\'-0" double wall of the A.C. transfer plenum'; DN = by(E(174, 2), -1)      # the plenum's door: 6" clear of its east wall
W('Northwest plenum, east wall', 'z', E(174, 2), E(173, 2), -IF, N(182, 11), -1, None, 'm', s=P1 + ' (E 174\'-2" / 173\'-2")'); W('Northwest plenum, south wall', 'x', N(183, 11), N(182, 11), -IF, E(173, 2), -1, None, 'm', s=P1 + ' (N 183\'-11" / 182\'-11")', holes=[dr(DN, up=8 * IN)])
door('the fresh air intake plenum', 'x', N(183, 11) - IN, N(182, 11), DN, 3, 7, -1, -1, 'A-3 / Z1, 1', A14, sill=g, curb=8 * IN)
W('Southwest plenum, north wall', 'x', N(24, 3), N(23, 3), -IF, E(173, 2), 1, None, 'm', s=P1 + ' (N 24\'-3" / 23\'-3"); no door in it: its door is in the sub-grade contract\'s part'); W('Southwest plenum, east wall', 'z', E(174, 2), E(173, 2), N(24, 3), IF, -1, 'm', None, s=P1 + ' (E 174\'-2" / 173\'-2")')
PG = f'{A14}, "parging": 1" cement parging in the A.C. transfer plenum'

# ------------------------------------------------------------------------------------------------ 11. the shafts along the outer wall, each opening of the floor walled round
SF = f'{A14}: A.C. shaft along the outer wall, 6" block'; d = lambda ft, i=0.: -N(ft, i)      # (distances from the middle, for the west wall)
W('Shaft 118 - 124, south wall', 'x', N(200, 1), N(199, 7), E(145, 2), E(113, 9), 0, s=SF + ' (N 200\'-1" / 199\'-7": 3\'-2" from the slab\'s edge, the figure worn: ASSUMED within an inch)'); W('Shaft 118 - 124, west wall', 'z', E(145, 2), E(144, 8), -IF, N(200, 1), 0, s=SF + ' (E 145\'-2" / 144\'-8")')
W('Shaft 118 - 127, wall between', 'z', E(123, 6), E(123), -IF, N(200, 1), 0, s=SF + ' (E 123\'-6" / 123\'-0")'); W('Shaft 124 - 127, east wall', 'z', E(114, 3), E(113, 9), -IF, N(200, 1), 0, s=SF + ' (E 114\'-3" / 113\'-9")'); W('Shaft by 130, south wall', 'x', N(202, 7), N(202, 1), E(113, 9), WC, 0, s=SF + ' (N 202\'-7" / 202\'-1")')
def shafts(nm, ax, sg, f, u0, u1, ends=(1, 1)): L.shafts(nm, ax, sg, f, u0, u1, IF, SF, ends)
shafts('Shaft 218 - 221', 'z', 1, E(3, 7), U('218', 'N'), N(133, 9)); shafts('Shaft 254 - 257', 'z', 1, E(8, 3), N(25, 2), N(13, 7)); shafts('Shaft 327 - 321', 'x', 1, N(4, 3), U('327', 'W'), U('321', 'E'))
shafts('Shaft 436 - 439', 'z', -1, d(204, 1), N(133, 5), N(123, 9)); shafts('Shaft 421 - 424', 'z', -1, d(202, 11), N(83, 5), N(73, 9))
KE = f'{A14}: the kitchen exhaust shaft south of 239, 6" block'; KA = (N(72, 3), N(70, 3)); KM = (KA[0] + KA[1]) / 2
W('Kitchen exhaust shaft, west wall', 'z', E(6, 3), E(5, 9), N(72, 9), N(69, 9), 0, s=KE + ' (E 6\'-3" / 5\'-9")', holes=[(KM - 1 - .5 * IN, KM + 1 + .5 * IN, FL + 3, FL + 5 + .5 * IN, 1)]); door('the kitchen exhaust shaft', 'z', E(6, 3), E(5, 9), KM, 2, 2, -1, -1, 'A-28 / P, 1', A14, base=FL + 3, sill=g); W('Kitchen exhaust shaft, north wall', 'x', N(72, 9), N(72, 3), E(5, 9), IF, 0, s=KE + ' (N 72\'-9" / 72\'-3")'); W('Kitchen exhaust shaft, south wall', 'x', N(70, 3), N(69, 9), E(5, 9), OUT, 0, s=KE + ' (N 70\'-3" / 69\'-9": 2\'-0" clear)')
VS = f'{A14}: the vestibule to the parking, 6" block'; V0, V1 = U('318', 'E'), U('315', 'W'); VM = (V0 + V1) / 2; print('vestibule clear between 318 and 315:', round(V1 - V0, 3), "(6'-10\" on the sheet)")
W('Vestibule, west wall', 'z', V0 - .5, V0, N(4, 8), IF, 0, s=VS + ' (flush with 318\'s block)'); W('Vestibule, east wall', 'z', V1, V1 + .5, N(4, 8), IF, 0, s=VS + ' (flush with 315\'s block: 6\'-10" clear)'); W('Vestibule, north wall', 'x', N(4, 8), N(4, 2), V0, V1, 0, s=VS + ' (N 4\'-8" / 4\'-2", no string: ASSUMED)', holes=[dr(VM, 5.)])
door('the vestibule', 'x', N(4, 8), N(4, 2), VM, 5, 7, 0, -1, 'B-2 / P, 18', A14, leaves=2, push=1); door('the parking', 'x', OUT, OUTF, VM, 5, 7, 0, -1, 'B-2 / P, 17', A14, leaves=2, push=1)

# ------------------------------------------------------------------------------------------------ 12. the outer wall, the skins before the bracing
OW = f'{A14}: the tower\'s outer wall, 6" block outside the perimeter columns (N 208\'-5" / 208\'-11")'; F, O = OUTF, OUT; NE1, NE2 = U('159', 'E'), U('201', 'N')
W('Outer wall, north, part 1', 'x', -F, -O, -F, U('130', 'E'), 0, s=OW); W('Outer wall, north, part 2', 'x', -F, -O, U('133', 'W'), NE1, 0, s=OW, holes=[dr(JW)])
W('Outer wall, south', 'x', O, F, -F, U('301', 'E'), 0, s=OW, holes=[dr(VM, 5.)]); W('Outer wall, west', 'z', -F, -O, U('454', 'N'), N(19, 1), 0, s=OW + '; it ends with the wall of Stair K-1 (another contract\'s): A-A-18, N 19\'-7" / 19\'-1"', holes=[dr(DW2, 3.75)])
door('the parking', 'z', -F, -O, DW2, 3.75, 7, -1, 1, 'A-7 / R, 7', A14, push=1)
W('Northeast corner, the wall south of 159', 'z', NE1 - .5, NE1, -IF - .5, -O, 0, s=f'{A14}: 6" block, flush with 159\'s block, on to the pump room\'s east wall')
kit.cast((O, FL, NE2), (O + 10 * IN, TOP, U('259', 'S')), f'{A14}: the east wall, 10" of concrete, E -1\'-3" / -2\'-1": the sub-grade contract\'s wall, drawn on the tower\'s plan')
SK = f'{A14}: the 6" wall before the diagonal bracing, flush with the columns\' block'
for r in ('109 112 115', '127 130', '133 136 139 142 145 148 151', '157 159', '212 215', '221 224 227', '233 236 239', '245 248 251', '257 259', '351 348 345', '339 336 333', '315 312 309', '303 301', '451 448 445', '436 433', '427 424', '415 412 409'):
    r = r.split()
    for a, b in zip(r, r[1:]): L.skin(a, b, IF, SK, 8 * IN if a[0] == '1' and '133' <= a <= '148' else .5)
L.diagonal(-1, U('301', 'E'), IF, 'southeast', f'{A14}: the 6" wall across the southeast corner, from 301 to 259, up to the floor over it')

# ------------------------------------------------------------------------------------------------ 13. Freight Elevator 5's hoistway, as on B3; open to the hall south of it
F2 = 'the later plans of B2 (the lease exhibit, the REOA plan, the survey S-002)'; F2N, F2S, F2W, F2E = N(122.906), N(114.26), E(28, 10), E(15, 8); FP = f'{F2}: Freight Elevator 5\'s hoistway: 8" block (ASSUMED), over B3\'s'
W('Freight Elevator 5\'s hoistway, south wall', 'x', F2S, F2S + 8 * IN, E(29, 6), E(15), 0, s=FP, holes=[(E(27, 3), E(17, 3), FL, FL + 8, 1)]); W('Freight Elevator 5\'s hoistway, north wall', 'x', F2N - 8 * IN, F2N, E(29, 6), E(15), 0, s=FP)
W('Freight Elevator 5\'s hoistway, west wall', 'z', E(29, 6), F2W, F2N, F2S, 0, s=FP); W('Freight Elevator 5\'s hoistway, east wall', 'z', F2E, E(15), F2N, F2S, 0, s=FP)

# ------------------------------------------------------------------------------------------------ 14. where the floor is open to the sub-grade, which is not built: open, nothing before it (RULES 175)
S('x', -(F + .02), U('130', 'E'), U('133', 'W')); S('x', -(F + .6 * IN), JW - 2.5, JW + 2.5); S('z', -(F + .6 * IN), DW2 - 2.5, DW2 + 2.5); S('x', F + .6 * IN, VM - 3, VM + 3); S('x', -IF, E(5, 9), O); S('z', O, -IF, NE2)
for a, b in ((-O, U('459', 'N')), (U('459', 'S'), U('457', 'N')), (U('457', 'S'), U('454', 'N')), (N(19, 1), U('403', 'N')), (U('403', 'S'), U('401', 'N')), (U('401', 'S'), O)): S('z', -O, a, b)

# ------------------------------------------------------------------------------------------------ 15. 1" cement parging in the plenums: the columns' block and the outer wall between them
kit.parge_columns(L.wraps, ['101', '103', '106', '109', '454', '457', '459', '359', '357', '354', '351', '401', '403', '406'], [(E(180), N(190)), (E(180), N(10))], FL + 4.2, FL, TOP, PG + ', on the columns\' block', L.shut(), [(E(140), N(100)), (0., 0.), (E(180), N(100))])
for a, b in (('101', '103'), ('103', '106'), ('106', '109')): kit.put('x', -O, -O + IN, U(a, 'E'), U(b, 'W'), FL, TOP, 'parge', PG + ', on the outer wall between the columns', True, kit.INSIDE)
for a, b in (('359', '357'), ('357', '354'), ('354', '351')): kit.put('x', O - IN, O, U(a, 'E'), U(b, 'W'), FL, TOP, 'parge', PG + ', on the outer wall between the columns', True, kit.INSIDE)
# the side of each door its lock's key is on: the side of the corridor, the hall or the open floor (-1: the wall's north or west face); the others (stairs, vestibules, lobby, corridor) as every door
KEY = {'the Electrical Shop': -1, 'the closet': -1, 'the east hall': -1, 'the Pump Room': -1, 'Storage': 1, 'the steam shaft': -1, 'Telephone Closet N.W.': -1, 'Electric Closet C': 1, 'Unassigned Space': 1, "Janitors' Lockers, Men": -1, "Janitors' Lockers, Women": -1, "Secretaries' Toilet": -1,
       'Police Register Room': -1, "Men's Toilet": -1, "Women's Toilet": 1, 'Unassigned Room': -1, 'Security Toilet': -1, "Janitor's Closet": 1, 'Telephone Closet S.E.': 1, 'Telephone Splice Room': 1, "Men's Toilets": 1, 'the fresh air intake plenum': 1}
for d in L.doors:
    o = (-1 if d['n'][0] < 0 else 1) if d['name'].startswith('the pit of') else 1 if d['name'] == 'the closet' and d['n'][0] > 70 else KEY.get(d['name'])
    if o: d['key'] = 'pull' if o == d['swing'] else 'push'
L.under = 293.62                                       # B1's underside (RULES 227)
TILED = ('Corridor, ', 'Corridor 2', 'Corridor 3, north wall of', 'Lobby', 'Passage', 'F.E. 50 shaft, south')
L.finish('data/tower_a/b2_walls.json', 'tools/plans/b2_walls.py (docs/readings/b2_architecture.md)', lambda n: n.startswith(TILED), ('A-A-14 / A-A-15: column', 'A-A-14: column'))
def tips(path):
    """v2.22.12: where a seat's stiffener of B1's steel comes down into the block just under a hung ceiling (columns 801, 805, 807: 3/8" under corridors no. 3's and 4's), the block goes up to its foot and the grout beside it is flush with the block: a notch with holes stood in the wall's edge"""
    import json
    D = json.load(open(path, encoding='utf-8')); n = 0
    for b in D['boxes']:
        if abs(b[2] - 6.964) > .01 or b[5] > 7.126 or min(abs((b[0] + b[3]) / 2 - x) for x in (-66.5, 14.5417, 66.5)) > .08: continue
        if b[4] == 291.25: b[4] = 291.3; n += 1
        elif b[6] == 'grout' and b[1] == 291.251: b[1], b[2], b[5] = 291.3005, 6.95827, 7.12467; n += 1
    open(path, 'w', encoding='utf-8', newline='\n').write(json.dumps(D, separators=(',', ':'), ensure_ascii=True).replace('],[', '],\n[')); print('beside stiffeners\' feet:', n)
tips('data/tower_a/b2_walls.json')
