"""Floor 9 (El 414'-0"), SA-17 rev 4 with Book 20's 20-AB-8 / 8.1, 20-A-9 and 20-AB-10, v2.13.1: the plan, member by member (docs/readings/f9_framing.md).  Notes 1 and 2: core beams at (-7 1/2") under the
reference floor line, floor beams at (-9 1/4"), except as noted: the 24s, 27s, 18s and the core's edge girders (-7 3/4").
A channel's string is its back; the sheet's U lies open north (west), its upside-down U open south (east).  A string with no writing on the sheet is said to be so in its member's text."""
import math
from f7_8_common import *
TYP, FB, F9, TUBE, T10 = REF - 7.5 * IN, REF - 7.75 * IN, REF - 9.25 * IN, REF - 9 * IN, REF - 10.5 * IN
pl = Plan(TYP); m = pl.m
ZN, ZS, XW, XE_ = S(147, 11.5), S(59, 3), E(170, 9), E(36, 4)
def ft(i): i = round(i * 16) / 16; return f'{int(i // 12)}\'-{i % 12:g}"'
wall_ = lambda ax, s, inch: X(round(s * (W - inch * IN), 4), f'its end at the wall, {ft(inch)} from the reference line')
def rng(a, b, s=2): return range(a, b + (1 if s > 0 else -1), s)
ln = lambda c: f'on {c}\'s line'
edge = lambda c, ax, s: (cx(c) if ax == 0 else cz(c)) + s * CB[c]['sx' if ax == 0 else 'sz'] / 2      # a core column's edge

# --- the core's edge (-7 3/4") -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sp = lambda c, d, det: (cx(c) + d, f'the splice {ft(abs(d) * 12)} {"past" if d > 0 else "before"} {c} ({det})')
for tag, z, t, nos, brk in (('EN', ZN, '"147\'-11 1/2""', (572, 573, 574, 1222, 576, 577, 578), (sp('502', 3, '430A'), sp('503', -3, '430A'), 'f129', 'f131', sp('506', 3, '430A'), sp('507', -3, '430A'))),
                            ('ES', ZS, '"59\'-3""', (565, 566, 567, 1087, 569, 570, 571), (sp('1002', 3, '430A'), sp('1003', -3, '430A'), 'f331', 'f329', sp('1006', -4.5, '433A'), sp('1007', -3, '430A')))):
    en = lambda i, s: G(('EW' if i < 0 else 'EE')) if not 0 <= i < 6 else G(brk[i]) if isinstance(brk[i], str) else cut(brk[i][0] + s * q8, brk[i][1])
    for i, no in enumerate(nos): m(no, en(i - 1, 1), en(i, -1), z, t + ' "(-7 3/4)"', top=FB, axis=0, tag=f'{tag}{i}')
hb = SH['27WF84'][1] / 2 * IN
for tag, x, t, cs, nos in (('EW', XW, '"170\'-9""', ('901', '801', '701', '601'), (557, 558, 935, 559, 560)), ('EE', XE_, '"36\'-4""', ('908', '807', '708', '608'), (561, 562, 946, 563, 564))):
    v = [(ZS + hb, 'its end at the south edge girder\'s outer flange edge (237A)', 0), (cz(cs[0]) - 45.5 * IN, f'the splice 3\'-9 1/2" north of {cs[0]} (419A)', .125), (cz(cs[1]) + 3, f'the splice 3\'-0" south of {cs[1]} (414B)', .125),
         (cz(cs[2]) - 3, f'the splice 3\'-0" north of {cs[2]} (414B)', .125), (cz(cs[3]) + 45.5 * IN, f'the splice 3\'-9 1/2" south of {cs[3]} (419A)', .125), (ZN - hb, 'its end at the north edge girder\'s outer flange edge (237A, B)', 0)]
    for i, no in enumerate(nos): m(no, cut(v[i][0] - v[i][2] * IN, v[i][1]), cut(v[i + 1][0] + v[i + 1][2] * IN, v[i + 1][1]), x, t + ' "(-7 3/4)"', top=FB, axis=1, tag=f'{tag}{i}')

# --- the floor beams, each on its wall column's line --------------------------------------------------------------------------------------------------------------------------------------------------------
from f9_book5 import AT
N9, S9, W9, E9 = ({c: no for c, no in AT.items() if c // 100 == w and c % 2} for w in (1, 3, 4, 2)); K4, K2 = ({c: no for c, no in AT.items() if c // 100 == w and not c % 2} for w in (4, 2))
D202 = dict(bf=16 * IN, cope_bot=14 * IN)                              # 202D: notched 1'-4" x 1'-2" at its end, where 335G's 16B31 passes under it
for c_, no in W9.items(): m(no, wall_(0, -1, 9 if no == 5536 else 8.5), G('EW'), wcol(c_), ln(c_), top=FB, axis=0, tag=f'f{c_}')
for c_, no in E9.items(): m(no, G('EE'), wall_(0, 1, 8.5 if no == 5138 else 9), wcol(c_), ln(c_), top=FB, axis=0, tag=f'f{c_}')
for c_, no in N9.items():
    k = {129: '504', 131: '505'}.get(c_); u = k and edge(k, 1, 1)
    m(no, cut(u, f'its end at {k}\'s far edge, along its side (202D)') if k else G('f443') if c_ <= 109 else G('f217') if c_ >= 151 else G('EN'), wall_(1, -1, 9), wcol(c_), ln(c_), top=FB, axis=1, tag=f'f{c_}', set=[(u, D202)] if k else [])
for c_, no in S9.items():
    k = {331: '1004', 329: '1005'}.get(c_); u = k and edge(k, 1, -1)
    m(no, wall_(1, 1, 9), cut(u, f'its end at {k}\'s far edge, along its side (202D)') if k else G('f417') if c_ >= 351 else G('f243') if c_ <= 309 else G('ES'), wcol(c_), ln(c_), top=FB, axis=1, tag=f'f{c_}', set=[(u, D202)] if k else [])
for c_, no in K4.items(): m(no, wall_(0, -1, 8.5), G('f105') if c_ > 430 else G('f355'), wcol(c_), ln(c_), top=F9, axis=0, tag=f'f{c_}')
for c_, no in K2.items(): m(no, G('f155') if c_ < 230 else G('f305'), wall_(0, 1, 8.5), wcol(c_), ln(c_), top=F9, axis=0, tag=f'f{c_}')

# --- the corner bays: the 12B16.5s on the 10'-3" line, the 8 Jr 6.5s and 6[8.2s ----------------------------------------------------------------------------------------------------------------------------
Y1, Y2, YC = 5.5, 10.25, 2 + 3.625 / 12                                 # the trusses' chords and detail C's cross channel, from the reference line
C4, CR = '4CH5.4', ('R', 'R'); BR = []                                 # (BR: the bridging, laid by f9_walls.py)
STD = '"4[ / 8 Jr": SA-17 names no connection of the 8 Jr: std. 17.4 K (ASSUMED)'
def ch(g1, g2, ax, at, u, txt, shape=C4, plan=CR, top=F9, **k): m(None, g1 if isinstance(g1, tuple) else G(g1), g2 if isinstance(g2, tuple) else G(g2), back(shape, at, u), txt, shape=shape, back=u, top=top, plan=plan, axis=ax, **k)
PAIRS = {4: ((458, 454), (454, 450), (450, 446), (446, 443), (417, 414), (414, 410), (410, 406), (406, 402)), 2: ((202, 206), (206, 210), (210, 214), (214, 217), (243, 246), (246, 250), (250, 254), (254, 258))}
X12 = {4: E(196, 11), 2: E(10, 3)}
for w, prs in PAIRS.items():
    for i, j in prs: m(5144 if {i, j} & {443, 417, 217, 243} else 5143, G(f'f{i}'), G(f'f{j}'), X12[w], f'10\'-3" from the wall, between {i}\'s and {j}\'s beams', top=F9, axis=1, tag=f'k{i}')
    for i, j in prs:                                                   # from the wall to it, on the even columns' lines
        c_ = {443: 444, 417: 416, 217: 216, 243: 244}.get(j) or {417: 416, 243: 244}.get(i) or (i + j) // 2; e = wall_(0, -1 if w == 4 else 1, 8.5)
        m(None, *((e, G(f'k{i}')) if w == 4 else (G(f'k{i}'), e)), wcol(c_), ln(c_) + ', from the wall to the 12B16.5', shape='8JR6.5', top=F9, plan=('163A', '17.4K') if w == 4 else ('17.4K', '163A'), axis=0, tag=f'j{c_}')
DZ = [10.25 + k * 40 / 9 for k in range(10)] + [55.25]                 # the lines parallel to the north and south walls: 458's, 454's, 450's and 446's with two at the thirds between, one half way on to 443's
def lz(sg, k): return round(sg * (W - DZ[k]), 4)
def tz(k): return {0: '10\'-3" from the reference line', 9: 'on 446\'s (414\'s) line', 10: 'half way between 446\'s and 443\'s (414\'s and 417\'s) lines (no string; measured 0.47 - 0.53 of the way)'}.get(k, f'at a third between two 14WF34s\' lines, {ft(DZ[k] * 12)} from the reference line (no string)')
for sg, b4, b2, kk in ((-1, 'f105', 'f155', (458, 454, 450, 446, 202, 206, 210, 214)), (1, 'f355', 'f305', (406, 410, 414, 417, 254, 250, 246, 243))):
    for k in (1, 2, 4, 5, 7, 8, 10):
        n = (k - 1) // 3 if k < 10 else 3
        for w, i, b_ in ((4, kk[n], b4), (2, kk[4 + n], b2)):
            a = (G(f'k{i}'), G(b_)) if w == 4 else (G(b_), G(f'k{i}'))
            if sg < 0: m(None, *a, lz(sg, k), tz(k), shape='8JR6.5', top=F9, plan=('17.4K', '17.4K'), axis=0)
            else: ch(*a, 0, lz(sg, k), -1, tz(k) + '; "6[8.2"', shape='6CH8.2')

# --- the 4[5.4s between the floor beams, the wall trusses' chords and detail C's cross channels -------------------------------------------------------------------------------------------------------------
def bays(a, b, s): return [(c, c + s) for c in rng(a, b - s, s)]
for sg, bb_ in ((-1, bays(105, 155, 2)), (1, bays(355, 305, -2))):
    for i, j in bb_:
        p, r = f'f{i}', f'f{j}'; ch(p, r, 0, round(sg * (W - Y1), 4), -sg, 'the wall truss\'s chord at 5\'-6" (6-AB3-2)')
        for k in range(11):
            if k in (3, 6): BR.append((0, i, j, lz(sg, k), 'B12' if {i, j} in ({125, 127}, {327, 325}) else 'B9', ln({(-1, 3): 454, (-1, 6): 450, (1, 3): 406, (1, 6): 410}[(sg, k)])))
            elif k == 9 and i in (139, 143): m(None, G(p), G(r), S(156, 4), '"156\'-4"", for Floor 8\'s hanger, in place of the channel on 446\'s line', shape='8B13', top=F9, plan=('17.4K', '17.4K'), axis=0, tag=f'h{i}')
            else: ch(p, r, 0, lz(sg, k), -sg, tz(k) + (' (the trusses\' chord)' if k == 0 else ''))
DX = [10.25 + k * (207 + 2 / 12 - 170.75 - 10.25) / 6 for k in range(6)]
for w, bb_, u in ((4, bays(443, 417, -2), 1), (2, bays(217, 243, 2), -1)):
    for i, j in bb_:
        for k, d in enumerate([Y1] + DX): ch(f'f{i}', f'f{j}', 1, round(-u * (W - d), 4), u, ('the wall truss\'s chord at 5\'-6" (6-AB3-2)' if k == 0 else 'the trusses\' chord, 10\'-3" from the reference line' if k == 1 else f'{ft(d * 12)} from the reference line, evenly spaced on to the core\'s edge girder (no string)'))
# the trusses' marks by their apex column (the west wall's and its corners read off SA-17; the north and south walls alike)
MARK = {}
for h in (100, 300):
    for c_ in range(6, 55, 2): MARK[h + c_] = 'H1' if c_ in (6, 14, 16, 24, 26, 34, 36, 44, 46, 54) else 'H2'
for h in (200, 400):
    for c_ in range(18, 43, 2): MARK[h + c_] = 'H1' if c_ in (24, 26, 34, 36) else 'H2'
MARK.update({457: 'H21', 455: 'H22', 453: 'H54', 451: 'H20', 449: 'H21', 447: 'H20', 445: 'H56', 443.5: 'H7', 203: 'H20', 205: 'H54', 207: 'H22', 209: 'H21', 211: 'H20', 213: 'H21', 215: 'H55', 216.5: 'H6',
             243.5: 'H7', 245: 'H56', 247: 'H20', 249: 'H21', 251: 'H20', 253: 'H54', 255: 'H22', 257: 'H21', 416.5: 'H6', 415: 'H55', 413: 'H21', 411: 'H20', 409: 'H21', 407: 'H22', 405: 'H54', 403: 'H20'})
def cross(w, c_, h):
    """detail C's 4[5.4 laid over the two angles, open to the wall, 1'-10" long (scaled off 6-AB3-8)"""
    at = wcol(c_); s = {1: -1, 2: 1, 3: 1, 4: -1}[w]; ax = 0 if w in (1, 3) else 1; e = [X(round(at + q_ * 11 * IN, 4), 'over the angle') for q_ in (-1, 1)]
    ch(*e, ax, round(s * (W - YC), 4), -s, f'over the two angles of {h} at {c_}, its back 2\'-3 5/8" from the reference line (6-AB3-8 detail C)', plan=('C', 'C'), tag=f'x{c_}')
for c_, h in MARK.items():
    w = int(c_) // 100
    if h == 'H2': cross(w, c_, h)
    if h in ('H20', 'H21', 'H22', 'H54', 'H55', 'H56'):                 # the corners' side walls: a 4[7.25 on the apex column's line to the 12B16.5; open to the right of one looking in from the wall in H20, H22, H55, to the left in their other hands
        s = -1 if w == 4 else 1; u = (1 if w == 4 else -1) * (-1 if h in ('H20', 'H22', 'H55') else 1); k = next(i for i, j in PAIRS[w] if min(i, j) < c_ < max(i, j)); C_ = h in ('H20', 'H21')
        if C_: cross(w, c_, h)
        e = X(round(s * (W - (YC if C_ else 8.25 * IN)), 4), 'on the back of the cross channel (6-AB3-8 detail C, X-X)' if C_ else 'on the wall\'s plate, 8 1/4" from the reference line (6-AB3-10 detail N)')
        ch(*((e, G(f'k{k}')) if w == 4 else (G(f'k{k}'), e)), 0, wcol(c_), u, f'{ln(c_)}, the truss {h} (6-AB3-14)', shape='4CH7.25', plan=('C' if C_ else 'N', 'T') if w == 4 else ('T', 'C' if C_ else 'N'), tag=f't{c_}')
# the corner trusses H14 / H15 (6-AB3-6): p from the corner along the wall 100 / 300, q in from it
CORN = {'NW': (-1, -1, 'H15', (102, 103, 104, 105), 459, 'f458'), 'NE': (1, -1, 'H14', (158, 157, 156, 155), 201, 'f202'), 'SE': (1, 1, 'H15', (302, 303, 304, 305), 259, 'f258'), 'SW': (-1, 1, 'H14', (358, 357, 356, 355), 401, 'f402')}
YH = 3 + 11.5 / 12                                                     # the chamfer column's channel (H), scaled off 6-AB3-6
DG = 5.257                                                             # the chamfer column's inner plate from the reference lines' corner, along the diagonal (upper_wall.ts)
for k_, (sx, sz, h, cs, o1, g_) in CORN.items():
    for c_, d in ((cs[0], 'M'), (cs[1], 'DD')):
        a = (G(g_), wall_(1, sz, 8.5)); a = a if sz < 0 else a[::-1]; m(None, *a, wcol(c_), f'{ln(c_)}, the corner truss {h} (6-AB3-6; at the wall 158)', shape='12WF27', top=F9, plan=(('26.5K' if d == 'M' else 'DD'), '158')[::1 if sz < 0 else -1], axis=1, tag=f'c{c_}')
    cross(1 if sz < 0 else 3, cs[2], h)
    j = lambda p: X(round(sx * (W - p), 4), 'on the wall\'s plate, 8 1/4" from the reference line (6-AB3-11.1 detail VV)' if p < 1 else 'on the chamfer column\'s plate (6-AB3-9 detail H)')
    for z, p, sh_, d in ((wcol(o1), 8.25 * IN, '4CH7.25', 'VV'), (round(sz * (W - YH), 4), math.sqrt(2) * (DG + 1 * IN) + 1.58 * IN - YH, C4, 'H')):
        a = (j(p), G(f'c{cs[0]}')); a = a if sx < 0 else a[::-1]; ch(*a, 0, z, sz, (ln(o1) if d == 'VV' else '3\'-11 1/2" from the reference line (scaled off 6-AB3-6)') + f', the corner truss {h} (6-AB3-6)', shape=sh_, plan=((d, 'T') if sx < 0 else ('T', d)), tag=f'v{k_}{d}')
    for p, r in ((f'c{cs[0]}', f'c{cs[1]}'), (f'c{cs[1]}', f'f{cs[3]}')): ch(*((p, r) if sx < 0 else (r, p)), 0, round(sz * (W - Y1), 4), -sz, f'5\'-6" from the reference line, the corner truss {h} (6-AB3-6)', plan=('T', 'T') if r[0] == 'c' else ('T', 'R') if sx < 0 else ('R', 'T'))

# --- inside the core -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
Z6, Z7, Z8, Z9, K5, K10 = S(127, 2), S(106, 8.5), S(96, 2.5), S(80, 0), S(141, 8.25), S(65, 5.75); MID = E(103, 7)
b254 = lambda c_: ('b', c_, 6 * IN, 3 * IN)
for r, z, tz_, nos in (('50', K5, '"141\'-8 1/4""', (84, 85, 543, 544, 88, 89)), ('100', K10, '"65\'-5 3/4""', (102, 103, 948, 1892, 6954, 107))):
    c = lambda k: r + str(k); w_ = 'the splice at "103\'-7"" (406)'; e = [(('xo', c(1)), b254(c(2))), (b254(c(2)), b254(c(3))), (b254(c(3)), cut(MID - q8, w_)), (cut(MID + q8, w_), b254(c(6))), (b254(c(6)), b254(c(7))), (b254(c(7)), ('xo', c(8)))]
    for i, no in enumerate(nos): m(no, *e[i], z, f'{tz_}, along the columns\' inner ends', axis=0, tag=f'K{r}{i}')
KN, KS, EN_, ES_ = G('K50'), G('K100'), G('EN'), G('ES')
def line(tag, z, txt, nos, brk):
    r = '60' if tag == 'L6' else '90'; c = lambda k: r + str(k); v = [(cx(c(2)) + 3, f'the splice 3\'-0" past {c(2)} ({brk[0]})'), (cx(c(3)) - 3, f'the splice 3\'-0" before {c(3)} ({brk[1]})'), (MID, 'the splice at "103\'-7"" (405)'), (cx(c(6)) + 3, f'the splice 3\'-0" past {c(6)} ({brk[2]})'), (cx(c(7)) - 3, f'the splice 3\'-0" before {c(7)} ({brk[3]})')]
    for i, no in enumerate(nos): m(no, ('xo', c(1)) if i == 0 else cut(v[i - 1][0] + q8, v[i - 1][1]), ('xo', c(8)) if i == 5 else cut(v[i][0] - q8, v[i][1]), z, txt, axis=0, tag=tag + 'abcdef'[i])
line('L6', Z6, '"127\'-2"", the 600 line', (551, 552, 553, 554, 555, 556), ('401A',) * 4); line('L9', Z9, '"80\'-0"", the 900 line', (545, 546, 547, 548, 549, 550), ('402A', '402A', '435B', '402A'))
L6, L7, L8, L9 = (G(k) for k in ('L6', 'L7', 'L8', 'L9'))
X1 = lambda no, f, i, a, b, **k: m(no, a, b, E(f, i), q(f, i), axis=1, **k); at_ = lambda no, f, i: G(no, E(f, i))
# between the edge and the 16B31s: the pipe shafts' 8B13s (-10 1/2")
for no, f, i, top in ((622, 165, 2, T10), (624, 138, 9, REF - 17.5 * IN), (622, 118, 3, T10), (622, 112, 4, T10), (622, 50, 3, T10), (622, 42, 0, T10)): m(no, KN, EN_, E(f, i), q(f, i) + (' "(-17 1/2)"' if no == 624 else ' "(-10 1/2)"'), top=top, axis=1, tag=f'P5{f}')
for no, f, i in ((113, 165, 2), (112, 156, 11), (113, 82, 9), (112, 68, 5), (113, 42, 0)): m(no, G('A24') if f == 82 else ES_, KS, E(f, i), q(f, i) + ' "(-10 1/2)"' + ('; 20-AB-8 (11-20-68): "shorten bm to fit" to its 24WF100, at "82\'-9"" (SA-17 "82\'-1"")' if f == 82 else ''), top=T10, axis=1, tag=f'P10{f}')
# 500 - 600, 900 - 1000
for a, b, f, i in (('602', '502', 149, 3), ('603', '503', 128, 3), ('606', '506', 78, 11), ('607', '507', 57, 11)): m(90, C(a), C(b), E(f, i), q(f, i))
for f, i in ((159, 9), (138, 9), (117, 9), (89, 5), (68, 5), (47, 5)): X1(91, f, i, L6, KN)
for f, i in ((106, 10), (100, 4)): X1(522, f, i, L6, KN)
for f, i in ((159, 9), (138, 9), (117, 9), (68, 5), (47, 5)): X1(93, f, i, KS, L9)
for no, a, b, f, i in ((92, '1002', '902', 149, 3), (277, '1003', '903', 128, 4), (6953, '1006', '906', 78, 11), (92, '1007', '907', 57, 11)): m(no, C(a), C(b), E(f, i), q(f, i) + (' (the sheet writes 6753)' if no == 6953 else ''))
X1(539, 106, 10, KS, L9); X1(540, 100, 5, KS, L9); X1(6951, 89, 6, KS, L9)
m(6952, G(540), G(6951), back('18CH58', S(71, 1.5), 1), '"71\'-1 1/2"", 18[58, open north', back=1, axis=0)
# 600 - 700
for no, f, i in ((502, 162, 3), (501, 151, 10), (507, 135, 0), (508, 125, 9), (502, 81, 7), (501, 71, 2), (527, 55, 4.5), (527, 44, 10.5)): X1(no, f, i, L7, L6)
X1(9, 143, 11, C('702'), L6); X1(9, 63, 3, C('707'), L6); X1(639, 117, .5, C('703'), L6); X1(644, 89, 7, C('706'), L6); X1(512, 106, 10, G(520), L6); X1(519, 100, 4, G(520), L6)
tt = '"116\'-11"" "(-9)"'
for no, a, b in ((68, G('EW'), at_(502, 162, 3)), (66, at_(501, 151, 10), G(9, E(143, 11))), (66, G(9, E(143, 11)), G(507)), (66, G(508), G(639)), (66, G(644), at_(502, 81, 7)), (66, at_(501, 71, 2), G(9, E(63, 3))), (66, G(9, E(63, 3)), at_(527, 55, 4.5)), (67, at_(527, 44, 10.5), G('EE'))): m(no, a, b, S(116, 11), tt, top=TUBE, axis=0)
m(500, at_(502, 162, 3), at_(501, 151, 10), S(114, 1), q(114, 1), axis=0); m(500, at_(502, 81, 7), at_(501, 71, 2), S(113, 7), q(113, 7) + ' "(-5 1/2)"', top=REF - 5.5 * IN, axis=0)
m(511, G(639), G(512), S(116, 6.5), q(116, 6.5), axis=0); m(652, G(519), G(644), back('9CH13.4', S(119, 9.5), 1), q(119, 9.5) + ', 9[13.4, open north', back=1, axis=0)
# the 700 line and 704's / 705's rows
t7 = '"106\'-8 1/2"", the 700 line'
m(505, ('xo', '701'), SD(640), Z7, t7, tag='L7a', axis=0); m(510, SD(640), SD(23), Z7, t7, tag='L7b', axis=0); m(653, G(642), SD(643), Z7, t7, tag='L7c', axis=0); m(529, SD(643), ('xo', '708'), Z7, t7, tag='L7d', axis=0)
m(74, C('703'), C('704'), S(107, 3), q(107, 3), axis=0); m(520, C('704'), C('705'), S(107, 3), q(107, 3), axis=0); m(75, C('705'), C('706'), S(107, 11.5), q(107, 11.5), axis=0)
# 700 - 800
for no, f, i in ((503, 162, 3), (504, 151, 10), (641, 136, .5), (509, 124, 11.5), (503, 81, 7), (504, 71, 2), (528, 55, 4.5), (528, 44, 10.5)): X1(no, f, i, L8, L7)
X1(640, 143, 11, C('802'), C('702')); X1(23, 117, 1, C('803'), C('703')); X1(643, 63, 3, C('806'), C('707')); X1(513, 106, 10, L8, G(520)); X1(521, 99, 2, C('804'), C('705')); X1(642, 89, 7, C('805'), C('706'))
m(53, G(641), G(509), S(100, 6), q(100, 6) + ' "(-8 1/2)"', top=REF - 8.5 * IN, axis=0); m(598, G(521), G(642), S(101, 7), q(101, 7), axis=0)
# the 800 line and 800 - 900
t8 = '"96\'-2 1/2"", the 800 line'
for no, a, b, k in ((506, ('xo', '801'), G(535), 'a'), (518, G(535), G(536), 'b'), (517, G(536), G(525), 'c'), (523, G(525), G(537), 'd'), (526, G(537), G(538), 'e'), (530, G(538), ('xo', '807'), 'f')): m(no, a, b, Z8, t8, tag='L8' + k, axis=0)
for no, c_, f, i in ((535, '802', 143, 11), (536, '803', 117, 7), (525, '804', 99, 2), (537, '805', 89, .5), (538, '806', 63, 3)): X1(no, f, i, L9, C(c_))
for no, f, i in ((648, 163, 9), (647, 135, 3), (647, 126, 7), (514, 109, 6.5), (516, 106, 10), (629, 79, 5), (628, 73, 3), (627, 55, 6), (533, 43, 5)): X1(no, f, i, L9, L8)
m(649, G(648), G(535), S(88, 9.5), q(88, 9.5), axis=0); X1(534, 152, 8.5, L9, G(649)); X1(650, 149, 1.5, L9, G(649)); m(861, G(627), G(533), S(88, 9), q(88, 9), axis=0)

# --- Book 20's added steel --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
s8 = '20-AB-8, between 1005 and 1006: '
def add(shape, a, b, ax, at, txt, plan, u=None, top=TYP, **k): m(None, a, b, at if u is None else back(shape, at, u), txt, shape=shape, top=top, plan=plan, axis=ax, **({} if u is None else dict(back=u)), **k)
add('24WF100', C('1005'), C('1006'), 0, S(61, 3), s8 + '24WF100 "(-7 1/2)" "61\'-3""', ('20A200', '20D150'), tag='A24')
add('18CH45.8', G('A24'), G(1892), 1, E(90, 4), s8 + '18[45.8 "(-10 1/2)" "90\'-4"", open east', ('20B50', '20B90'), u=-1, top=T10, tag='A18b')
add('18CH45.8', C('1005'), G('A18b'), 0, S(64, 6), s8 + '18[45.8 "(-10 1/2)" "64\'-6"", open north', ('20A90', '20B90'), u=1, top=T10, tag='A18a')
for f, i, u in ((98, 0, 1), (94, 5, 1), (90, 6, -1)): add('15CH33.9', G(1892), G(6952), 1, E(f, i), s8 + f'15[33.9 {q(f, i)}, open {"west" if u > 0 else "east"}', ('20B50', '20B50'), u=u, tag=f'A15{f}')
s9 = '20-A-9, the pipe supports '
for f, i, u in ((145, 6, -1), (143, 6, 1)): add('8CH8.5', C('507'), G('P550'), 0, S(f, i), s9 + f'by 507: 8[8.5 "(-10 1/2)" {q(f, i)}, open {"north" if u > 0 else "south"}', ('20A15', '20B15'), u=u, top=T10, tag=f'A8n{f}')
for f, i, u in ((63, 6, -1), (61, 5, 1)): add('8CH8.5', G('P10156'), C('1002'), 0, S(f, i), s9 + f'by 1002: 8[8.5 "(-10 1/2)" {q(f, i)}, open {"north" if u > 0 else "south"}', ('20B20', '20A20'), u=u, top=T10, tag=f'A8s{f}')
for f, i in ((146, 2), (142, 1)): add('21WF68', X(edge('503', 0, 1) + .5 * IN, '1/2" off 503\'s face'), X(edge('504', 0, -1) - .5 * IN, '1/2" off 504\'s face'), 0, S(f, i), f'20-AB-10, between 503 and 504, over the floor: 21WF68 "(+1\'-10")" {q(f, i)}', ('20-AB-10 A', '20-AB-10 B'), top=REF + 22 * IN, tag=f'A21{f}')

# --- what the types and the details cut ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
MEM = {}
STEP = 20 / 3
HOLES = {400: [B_ + 0 for B_ in (20.25 + k * STEP for k in range(5))], 413: [20.25, 20.25 + STEP, 20.25 + 2 * STEP, 20.25 + 2 * STEP + 31 / 12], 453: [6 + 11 / 12 + d for d in (0, STEP, 10, 10 + STEP)]}
HOLES[405] = HOLES[451] = HOLES[400]
def hook(out, part, parts, notes):
    assert len(out) == len(pl.M)
    for i, (o, d) in enumerate(zip(out, pl.M)):
        t_ = d.get('tag'); no = o['no']; A = Along(o, i, parts); inch = lambda v: v * IN
        if t_: MEM[t_] = o
        if o['shape'] in (C4, '4CH7.25', '6CH8.2'):                    # details R, T: the channel's end 1/2" off the web its angle stands on
            for e in 'ab':
                if o['ends'][e]['to'] == 'beam': s = A.sg if e == 'a' else -A.sg; o[e][A.ax] = round(o[e][A.ax] + s * inch(.5), 4)
        A = Along(o, i, parts); r = B5.get(no) if no else None
        def shallow(e, ln, D2, w, th, lap, src, tag='cutpl', lap_to=None):
            """an end cut from below to the depth D2 over ln (ft), PL w x th its lower flange, slotted, lapping the full web"""
            t = (lambda s: s) if e == 'a' else (lambda s: A.L - s); o['ends'][e].update(bf=round(ln, 5), cope_bot=round(A.d - inch(D2 - th), 5)); clear = max(0., o['ends'][e].get('tf') or 0.)
            A.box(t(clear), t(ln), -inch(w) / 2, inch(w) / 2, inch(D2 - th), inch(D2), tag, src); A.halves(t(ln), t(ln + lap), inch(w), inch(D2 - th), inch(D2), tag, src)
        if o['shape'] == '8JR6.5' and (o['sched']['left'] == '163A' or o['sched']['right'] == '163A'):
            shallow('a' if o['sched']['left'] == '163A' else 'b', 4.625 * IN, 4.3125, 4, .375, 6 * IN, '163A (6-AB2-58): cut over the wall\'s plate for 4 5/8" (4" on the sheet; Book 2\'s plate, 2-AB2-36, reaches 3/8" further than that), PL 4 x 3/8 slotted, lapping 6"', 'wallpl')
        def over(e, at, half, y):
            """what runs into a beam cut shallow: its web and lower flange stop 1/2" over and beside that beam's plate (as Floor 7; ASSUMED: no detail shows it)"""
            w = (A.t(at) + half * IN) if e == 'a' else (A.t(at) - half * IN); o.setdefault('wcuts', []).append(dict(t0=0. if e == 'a' else round(w, 5), t1=round(w, 5) if e == 'a' else round(A.L, 5), y=round(-inch(y), 5)))
        if no == 540: over('b', Z9, 4, 14.75); over('a', K10, 3.25, 14.5)
        if no == 525: over('a', Z9, 4, 14.75)
        if t_ == 'A24': shallow('b', 3., 16, 12, .75, 9.5 * IN, '20-AB-8.1 detail D: 16" deep over 3\'-0", PL 12 x 3/4 its lower flange, slotted (lapping 9 1/2": scaled)')
        if not r: continue
        T_ = r['type']; e = next((e_ for e_, k in (('a', 'left'), ('b', 'right')) if r[k] in WALLD), None); t = (lambda s: s) if e != 'b' else (lambda s: A.L - s); off = W - abs(o[e][A.ax]) if e else 0.
        if e and r['left' if e == 'a' else 'right'] in ('152', '153'):
            det = r['left' if e == 'a' else 'right']; shallow(e, 8.5 * IN, 15, 9, 1, 1., f'{det} (6-AB2-52): cut to 1\'-3" at the wall, 9" from its end plate on, PL 9 x 1 its lower flange, slotted, lapping 1\'-0"', 'wallpl')
        if T_ in HOLES and r['holeB']:
            hs = [(h, 12., 6., 0.) for h in HOLES[T_]] + ([(HOLES[413][-1] + a_, SH[o['shape']][0] - 7, 4., 5.) for a_ in (3., 3 + 43 / 12)] + [(HOLES[413][-1] + 3 + 43 / 12 + 50 / 12, 12., 6., 0.)] if T_ == 413 else [])
            o['holes'] = [dict(t=round(t(h - off), 5), y=round(-inch(y), 5), r=inch(rr), **({'s': round(inch(s_), 5)} if s_ else {})) for h, y, rr, s_ in sorted(hs)]
            o['holes_src'] = f'5-AB2 type {T_}: ' + ', '.join(f'{int(h)}\'-{round((h % 1) * 12, 1):g}"' for h, *_ in sorted(hs)) + ' from the wall\'s line, 12" dia.' + (', the two slots 18 x 8' if T_ == 413 else '')
        end_ = 'b' if e == 'a' else 'a'
        if T_ == 451: shallow(end_, 2.75, 13, 9, .75, 1., '5-AB2-35 type 451: the core\'s end 1\'-1" deep over 2\'-9", PL 9 x 3/4 its lower flange, slotted, lapping 1\'-0"', 'corepl')
        if T_ == 420:                                                  # over 5'-8" from the right support's centre line
            c_ = wcol(129) if no == 574 else XE_; shallow('b', round(A.L - A.t(c_ - 68 * IN), 5), A.d * 12 - 11, 12, .625, 11 * IN, '5-AB2-23 type 420: cut 11" up over 5\'-8" from the right support\'s centre, PL 12 x 5/8 its lower flange, slotted, lapping 11"')
        if T_ == 421:
            s_ = '5-AB2-23 type 421: cut 11" up over 3\'-7", PL 12 x 7/8 its lower flange, slotted, lapping 1\'-0"'; shallow('a', 43 * IN, A.d * 12 - 11, 12, .875, 1., s_)
            for k in (-1, 1)[:1]: A.box(0, 55 * IN, k * A.tw / 2, k * (A.tw / 2 + inch(.375)), A.tf + inch(.05), A.tf + inch(.05 + 13.625), 'webpl', '5-AB2-23 type 421: web PL 3/8 x 1\'-1 5/8" x 4\'-7" (on one side: ASSUMED)')
        if no == 548: shallow('a', round(A.t(cx('905') + .75), 5), 16, 7, .75, .75, '307J (6-AB1-114.4): 16" deep from 9" east of 905\'s centre to the splice at "103\'-7"", PL 7 x 3/4 its lower flange, slotted, lapping 9"')
        if no == 1892:
            c1, c2 = A.t(edge('1005', 0, 1) + 4.25 * IN), A.t(edge('1006', 0, -1)); shallow('a', round(c1, 5), 16, 5.5, 1, 1., '335M (6-AB1-142.9): 1\'-4" deep from 4 1/4" off 1005 (1" off its seat\'s plate, 20-AB-8 Det. A) to the splice, PL 5 1/2 x 1 its lower flange, slotted, lapping 1\'-0"')
            o['ends']['b'].update(bf=round(A.L - c2 + .5 * IN, 5), cope_bot=round(A.d - 16 * IN, 5)); s_ = '20-AB-8 Det. C, Book 5 remark 2: "add PL 4 1/2 x 7/8" top and bottom, revised after fabrication, from the cut at 1005 to 1\'-0" off 1006 (254D)'
            for y0, y1 in ((-inch(.875), 0.), (A.d, A.d + inch(.875))): A.box(c1, c2 - 1, -inch(2.25), inch(2.25), y0, y1, 'cover', s_)
        if r['pl1'] and o.get('kind') != 'box' and T_ in (400, 402, 413, 451, 453) and r['plLen']:
            w, th = (inch(v) for v in r['pl1']); ln_ = r['plLen']; s0 = r['dimA'] - off if r['dimA'] is not None and e else (A.L - ln_) / 2; a_, b_ = s0, s0 + ln_
            if no == 569: a_ += .29; b_ += .29                           # (between the plates of 482C and 433A, that leave it 14'-0 1/2")
            if T_ == 451: b_ = min(b_, A.L - 2.75)
            if no in (5133, 5134): b_ = min(b_, A.L - 16 * IN)
            s_ = f'5-AB1, type {T_}: cover plate {r["pl1"][0]:g} x {r["pl1"][1]:g} x {ln_:.2f} ft, ' + (f'dim. A {round(r["dimA"], 2)} ft from the reference line' if r['dimA'] is not None else 'centred on the beam')
            for y0, y1 in [(A.d, A.d + th)] + ([(-th, 0.)] if T_ == 402 else []): A.box(t(a_), t(b_), -w / 2, w / 2, y0, y1, 'cover', s_ + (', top and bottom' if T_ == 402 else ''))
