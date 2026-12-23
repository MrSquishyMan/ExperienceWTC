"""Floor 7 (El 390'-0"), SA-15 rev 6 with 19-AB-925 and 20-AB-7, v2.12.1: the plan, member by member (docs/readings/f7_8_framing.md).  Notes 1 and 2: "Core beams at -7 1/2" below reference floor line
except as noted", "Floor beams at -9 1/4" ... except as noted": the beams from the walls (-7 3/4") by their numbers, the channels, 14WF30s, 8B13s and 8WF24s between them (-9 1/4").
A channel's string is its back; the sheet's U lies open north (west), its upside-down U open south (east)."""
from f7_8_common import *
TYP = REF - 7.5 * IN; FB, F9, EDGE, TUBE = REF - 7.75 * IN, REF - 9.25 * IN, REF - 6 * IN, REF - 9 * IN
pl = Plan(TYP); m = pl.m; A13 = .25 * IN
ZN, ZS, XW, XE_ = S(146, 9), S(60, 5), E(170, 4.5), E(36, 5)
wall_ = lambda ax, s, inch=14.5: X(round(s * (W - inch * IN), 4), f'its end on the wall\'s seat, {ft(inch)} from the reference line')
ft = lambda i: f'{int(i // 12)}\'-{i % 12:g}"'
def rng(a, b, s=2): return range(a, b + (1 if s > 0 else -1), s)

# --- the core's edge: north and south (-6"), west and east (-6") ------------------------------------------------------------------------------------------------------------------------------------------
G4 = {'449A': q8, '430A': q8, '272A': q8, '261A': q8}
for tag, z, t, r, nos in (('EN', ZN, '"146\'-9""', '50', (4362, 4363, 4364, 4365, 4366, 4367, 4368)), ('ES', ZS, '"60\'-5""', '100', (4369, 4370, 4371, 4372, 4373, 4374, 4375))):
    c = lambda k: r + str(k); f = CB[c(1)]['sx'] / 2, CB[c(8)]['sx'] / 2
    v = [(cx(c(1)) - f[0], f'{c(1)}\'s outer edge (271A)'), (cx(c(2)) + 3, f'the splice 3\'-0" past {c(2)}'), (cx(c(3)) - 3, f'the splice 3\'-0" before {c(3)}'), (cx(c(4)), f'the splice on {c(4)}\'s centre (272A)'), (cx(c(5)), f'the splice on {c(5)}\'s centre (272A)'),
         (cx(c(6)) + 3, f'the splice 3\'-0" past {c(6)}'), (cx(c(7)) - 3, f'the splice 3\'-0" before {c(7)}'), (cx(c(8)) + f[1], f'{c(8)}\'s outer edge (271A)')]
    for i, no in enumerate(nos):
        cl = 22.5 * IN; bot = SH[B5[no]['shape']][2] * IN + .5 * IN; st = []
        if i in (0, 6): st = [(v[0 if i == 0 else 7][0], dict(bf=cl, cope_bot=bot))]                    # 271A: over the corner column its bottom flange cut away beside 5813's / 5814's web
        m(no, cut(v[i][0] + (q8 if i else 0), v[i][1].replace('the splice', 'the splice') if i else 'its end at ' + v[i][1]), cut(v[i + 1][0] - (q8 if i < 6 else 0), v[i + 1][1] if i < 6 else 'its end at ' + v[i + 1][1]), z, t + ' "(-6)"', top=EDGE, axis=0, tag=f'{tag}{i}', set=st)
for tag, x, t, pts, nos in (('EW', XW, '"170\'-4 1/2""', [(cz('1001') + 26 * IN, 'its end at 1001\'s south edge (202C)', 0), (cz('901'), 'the splice on 901\'s centre (812E)', .5), (cz('801'), 'the splice on 801\'s centre (390A)', .125), (cz('701'), 'the splice on 701\'s centre (234B)', .25),
                                                         (cz('601'), 'the splice on 601\'s centre (812D)', .5), (cz('501') - 26 * IN, 'its end at 501\'s north edge (202C)', 0)], (4354, 541, 575, 4356, 4357)),
                            ('EE', XE_, '"36\'-5""', [(cz('1008') + 26 * IN, 'its end at 1008\'s south edge (370H)', 0), (cz('908') - 45.5 * IN, 'the splice 3\'-9 1/2" north of 908 (419A)', .125), (cz('807') + 3, 'the splice 3\'-0" south of 807 (414B)', .125),
                                                    (cz('708') - 3, 'the splice 3\'-0" north of 708 (414B)', .125), (cz('608') + 45.5 * IN, 'the splice 3\'-9 1/2" south of 608 (419A)', .125), (cz('508') - 26 * IN, 'its end at 508\'s north edge (370H)', 0)], (4358, 1219, 580, 1220, 4361))):
    for i, no in enumerate(nos): m(no, cut(pts[i][0] - pts[i][2] * IN, pts[i][1]), cut(pts[i + 1][0] + pts[i + 1][2] * IN, pts[i + 1][1]), x, t + ' "(-6)"', top=EDGE, axis=1, tag=f'{tag}{i}')
EN, ES, EW, EE = (G(k) for k in ('EN', 'ES', 'EW', 'EE'))

# --- the floor beams, each on its wall column's line ---------------------------------------------------------------------------------------------------------------------------------------------------------
N7 = dict(zip(rng(105, 155), (5010, 5011, 5086, 5086, 5086, 5086, 5502, 5509, 5503, 5503, 5403, 5403, 5406, 5098, 5099, 5503, 5095, 5093, 5503, 5086, 5502, 5086, 5086, 5086, 5086, 5446)))
S7 = dict(zip(rng(355, 305, -2), (5131, 5084, 5084, 5084, 5084, 5084, 5084, 5504, 5092, 5094, 5504, 5096, 5097, 5236, 5521, 5504, 5504, 5504, 5501, 5508, 5084, 5084, 5084, 5084, 5084, 5131)))
W7 = {458: 5456, 456: 5490, 454: 5058, 452: 5490, 450: 5449, 448: 5449, 446: 5449, 444: 5809, 443: 5813, 441: 5036, 439: 5036, 437: 5090, 435: 5584, 433: 5921, 431: 5821, 429: 5584, 427: 5127, 425: 5921, 423: 5082, 421: 5921, 419: 5921, 417: 5813,
      416: 5809, 414: 5449, 412: 5449, 410: 5449, 408: 5490, 406: 5058, 404: 5490, 402: 5456}
E7 = {202: 5531, 204: 5532, 206: 5535, 208: 5532, 210: 5569, 212: 5569, 214: 5569, 216: 5810, 217: 5814, 219: 5576, 221: 5576, 223: 5091, **{k: 5576 for k in rng(225, 235)}, 237: 5091, 239: 5576, 241: 5576, 243: 5814, 244: 5810, 246: 5569, 248: 5569, 250: 5569, 252: 5532, 254: 5535, 256: 5532, 258: 5531}
b271 = lambda no: dict(tf=22.5 * IN, cope_top=(SH[B5[no]['shape']][2] + .5) * IN)
for c_, no in W7.items():
    big = c_ in (443, 417); k = '501' if c_ == 443 else '1001'; xe = cx(k) + CB[k]['sx'] / 2
    e = cut(xe, f'{k}\'s inner edge, beside the core\'s edge girder (271A)') if big else G('f105') if c_ >= 444 else G('f355') if c_ <= 416 else G('WS') if c_ in (435, 429) else EW
    if no == 5058: e = G(5779)
    m(no, wall_(0, -1, 14 if no == 5058 else 14.5), e, wcol(c_), f'on {c_}\'s line', top=F9 if no == 5058 else FB, axis=0, tag=f'f{c_}', set=[(xe, b271(no))] if big else [])
for c_, no in E7.items():
    big = c_ in (217, 243); k = '508' if c_ == 217 else '1008'; xe = cx(k) - CB[k]['sx'] / 2
    e = cut(xe, f'{k}\'s inner edge, beside the core\'s edge girder (271A)') if big else G('f155') if c_ <= 216 else G('f305') if c_ >= 244 else EE
    if no == 5535: e = G(5779)
    m(no, e, wall_(0, 1, 14 if no == 5535 else 14.5), wcol(c_), f'on {c_}\'s line', top=F9 if no == 5535 else FB, axis=0, tag=f'f{c_}', set=[(xe, b271(no))] if big else [])
for c_, no in N7.items(): m(no, G('f443') if c_ <= 109 else G('f217') if c_ >= 151 else EN, wall_(1, -1), wcol(c_), f'on {c_}\'s line', top=FB, axis=1, tag=f'f{c_}')
for c_, no in S7.items(): m(no, wall_(1, 1), G('f417') if c_ >= 351 else G('f243') if c_ <= 309 else ES, wcol(c_), f'on {c_}\'s line', top=FB, axis=1, tag=f'f{c_}')
for w, x1, t1, x2, t2 in (('4', E(196, 11), '10\'-3" from the wall', E(191, 11), '"191\'-11""'), ('2', E(10, 3), '10\'-3" from the wall', E(15, 3), '"15\'-3""')):
    for p, r in ((('456', '452'), ('408', '404')) if w == '4' else (('204', '208'), ('252', '256'))):
        for no, x, t in ((5779, x1, t1), (5780, x2, t2)): m(no, G('f' + p), G('f' + r), x, f'{t}, between {p}\'s and {r}\'s 16WF36s, over {(int(p) + int(r)) // 2}\'s 8B13\'s end' if no == 5779 else f'{t}, between {p}\'s and {r}\'s 16WF36s', top=F9, axis=1)

# --- the 4[5.4s, the 14WF30s and the wall trusses' chords between them; `u`: +1 the sheet's U (open north / west), -1 the other ---------------------------------------------------------------------------------
C4, CR = '4CH5.4', ('R', 'R'); CH, BR = [], []                         # (BR: the bridging, set by f7_walls.py)
def ch(g1, g2, ax, at, u, txt, shape=C4, plan=CR, **k): m(None, G(g1), G(g2), back(shape, at, u), txt, shape=shape, back=u, top=F9, plan=plan, axis=ax, **k)
Y1, Y2 = 6 + 7 / 12, 10.25                                             # the trusses' chords, from the reference line
ln = lambda c: f'on {c}\'s line'
def bays(a, b, s): return [(c, c + s) for c in rng(a, b - s, s)]
for i, j in bays(105, 155, 2):                                         # the north floor
    p, r = f'f{i}', f'f{j}'; b_ = {105: 'B3', 129: 'B8', 135: 'B8', 139: 'B3', 153: 'B4'}.get(i, 'B1'); z = lambda f, n=0: S(f, n)
    if i == 137: m(None, G(p), G(r), S(200, 7), 'the wall truss H24\'s chord at 6\'-7": 12WF27 (6-AB3-15)', shape='12WF27', top=F9, plan=('26.5K', '26.5K'), axis=0, tag='H24')
    else: ch(p, r, 0, S(200, 7), 1, 'the wall truss\'s chord at 6\'-7" (6-AB3-15)')
    ch(p, r, 0, S(196, 11), 1, 'the wall truss\'s chord at 10\'-3" (6-AB3-15)')
    if i in (131, 137):
        ch(p, r, 0, S(192, 6.5), 1, '"192\'-6 1/2""')
        for no, f in (((5060, 188), (5060, 182), (5061, 175), (5060, 168), (5062, 162)) if i == 131 else ((5063, 188), (5063, 175), (5065, 162))): m(no, G(p), G(r), S(f, 2), q(f, 2), top=F9, axis=0, tag=f'w{no}')
        if i == 137: BR.extend((0, i, j, S(f, 2), 'B11', q(f, 2)) for f in (182, 168))
        ls = (446, 444)
    else:
        ls = (456, 452, 448, 446, 444); BR.extend((0, i, j, wcol(c_), b_, ln(c_)) for c_ in (454, 450))
    for c_ in ls:
        if i == 105 and c_ == 448: ch(p, r, 0, S(165, 7), -1, '"165\'-7"", for the opening'); ch(p, r, 0, S(161, 0), -1, '"161\'-0"", for the opening')
        elif i == 149 and c_ in (446, 444): f = 159 if c_ == 446 else 153; ch(p, r, 0, S(f, 6), 1, f'{q(f, 6)} (19-AB-925: relocated from {c_}\'s line)')
        elif c_ == 446 and i in (125, 127): continue                   # "Remove after slab has been cast"
        else: ch(p, r, 0, wcol(c_), 1, ln(c_))
for i, j in bays(355, 305, -2):                                        # the south floor
    p, r = f'f{i}', f'f{j}'; b_ = {355: 'B3', 341: 'B4', 331: 'B6', 307: 'B4'}.get(i, 'B1')
    if i == 339: m(None, G(p), G(r), S(6, 7), 'the wall truss H24\'s chord at 6\'-7": 12WF27 (6-AB3-15)', shape='12WF27', top=F9, plan=('26.5K', '26.5K'), axis=0, tag='H24')
    else: ch(p, r, 0, S(6, 7), -1, 'the wall truss\'s chord at 6\'-7" (6-AB3-15)')
    ch(p, r, 0, S(10, 3), -1, 'the wall truss\'s chord at 10\'-3" (6-AB3-15)')
    if i in (339, 333):
        ch(p, r, 0, S(14, 7.5), -1, '"14\'-7 1/2""')
        for no, f in (((5067, 45), (5069, 32), (5071, 19)) if i == 339 else ((5066, 45), (5066, 39), (5068, 32), (5066, 25), (5070, 19))): m(no, G(p), G(r), S(f), q(f), top=F9, axis=0, tag=f'w{no}')
        if i == 339: BR.extend((0, i, j, S(*f), 'B5', q(*f)) for f in ((38, 6), (25, 0)))
        ls = (414, 416)
    else:
        ls = (404, 408, 412, 414, 416); BR.extend((0, i, j, wcol(c_), b_, ln(c_)) for c_ in (406, 410))
    for c_ in ls:
        if i == 327 and c_ == 416: continue                            # 20-AB-7: deleted
        ch(p, r, 0, wcol(c_), -1, ln(c_))
    for f in {329: (55 + 7 / 12, 51 + 7 / 12), 327: (59., 55.)}.get(i, ()):
        m(None, G(p), G(r), S(int(f), round(f % 1 * 12)), f'{q(int(f), round(f % 1 * 12))} "(-10)": 6B12 (20-AB-7)', shape='6B12', top=REF - 10 * IN, plan=('20-AB-16 B', '20-AB-16 B'), axis=0)
SW = {'f': lambda w, d: E(207 - int(d) - (1 if d % 1 else 0), round((2 + 12 * (1 if d % 1 else 0) - (d % 1) * 12) * 2) / 2) if w == 4 else E(int(d), round(d % 1 * 24) / 2)}['f']      # d ft from the west (4) or the east (2) wall
xs = lambda w, d: round(-W + d, 4) if w == 4 else round(W - d, 4)
def side(w, i, j, ds):
    """one bay of the west (4) or the east (2) floor: (distance from the wall, u, what) each"""
    for d, u, t in ds: ch(f'f{i}', f'f{j}', 1, xs(w, d), u, t)
def T(d, u, t=None): return (d, u, t or f'{ft(round(d * 24) / 2)} from the reference line')
CHD = lambda u: [T(Y1, u, 'the wall truss\'s chord at 6\'-7" (6-AB3-15)'), T(Y2, u, 'the wall truss\'s chord at 10\'-3" (6-AB3-15)')]
R3 = (16 + 11 / 12, 23 + 7 / 12, 30.25)
for i, j in bays(443, 417, -2):                                        # the west floor
    ds = CHD(1) + [T(d, 1) for d in R3]
    if i == 443: ds[2] = T(207 + 2 / 12 - 191 - 10.5 / 12, 1, '"191\'-10 1/2""')
    if i == 427: ds[2] = T(207 + 2 / 12 - 196 - 7.5 / 12, 1, '"196\'-7 1/2""'); ds.append(T(207 + 2 / 12 - 188 - 10 / 12, -1, '"188\'-10""'))
    side(4, i, j, ds)
D = lambda f, i, u: T(f + i / 12, u, q(f, i))
ESP = {217: [D(30, 3, -1), D(23, 7, -1), D(16, 11, -1), D(14, 9, 1), D(9, 3, -1)], 219: [D(30, 3, -1), D(23, 7, 1), D(15, 9, -1), D(10, 3, 1)], 221: [D(30, 3, -1), D(23, 7, -1), D(16, 11, -1), D(14, 9, 1), D(8, 11, -1)],
       233: [D(30, 3, -1), D(23, 7, -1), D(21, 5, 1), D(13, 7, -1), D(10, 3, -1)]}
for i, j in bays(217, 243, 2):                                         # the east floor: H51 at 218, 220 and 222
    side(2, i, j, CHD(-1)[:1] + ESP[i] if i in ESP else CHD(-1) + [T(d, -1) for d in R3] + ([D(34, 6, -1)] if i == 239 else []))
for w, prs, u, t in ((4, ((458, 456), (456, 454), (454, 452), (452, 450), (450, 448), (448, 446), (446, 444), (444, 443), (417, 416), (416, 414), (414, 412), (412, 410), (410, 408), (408, 406), (406, 404), (404, 402)), 1, '"191\'-11""'),
                     (2, ((202, 204), (204, 206), (206, 208), (208, 210), (210, 212), (212, 214), (214, 216), (216, 217), (243, 244), (244, 246), (246, 248), (248, 250), (250, 252), (252, 254), (254, 256), (256, 258)), -1, '"15\'-3""')):
    for i, j in prs:                                                   # the corner bays
        small = {454, 406, 206, 254} & {i, j}; half_ = {i, j} & {443, 417, 217, 243}; side(w, i, j, CHD(u)[:1] + ([] if small else CHD(u)[1:]) + ([] if small or half_ else [T(15.25, u, t)]))
# the corner trusses H25 / H26 (6-AB3-16): 4[7.25s on x01's, x02's and x04's lines, a 12WF27 on x03's, from the wall to the first 16WF36
CORN = {'NW': (100, 1, 'f458', -1), 'NE': (159, -1, 'f202', -1), 'SE': (300, 1, 'f258', 1), 'SW': (359, -1, 'f402', 1)}     # the wall's first column of that corner, counting inward
for k, (c0, s, g_, sz) in CORN.items():
    cs = [c0 + 1 + n if s > 0 else c0 - n for n in range(4)]; ex = 1 if k[1] == 'W' else -1; h = {'NW': 'H26', 'NE': 'H25', 'SE': 'H26', 'SW': 'H25'}[k]
    for n, c_ in enumerate(cs):
        x = wcol(c_)
        if n == 2: a = (G(g_), wall_(1, sz, 14)); m(None, *a, x, f'on {c_}\'s line, the corner truss {h} (6-AB3-16; at the wall 163C)', shape='12WF27', top=F9, plan=('DD', '163C') if sz < 0 else ('163C', 'DD'), axis=1, tag=f'c{c_}')
        else: a = (G(g_), X(round(sz * (W - 14 * IN), 4), '1\'-2" from the reference line, on the gusset of the column\'s face (CC, FF)')); m(None, *a, back('4CH7.25', x, -ex), f'on {c_}\'s line, its back to the corner: the corner truss {h} (6-AB3-16)', shape='4CH7.25', back=-ex, top=F9, plan=('R', 'CC' if n < 2 else 'FF') if sz < 0 else ('CC' if n < 2 else 'FF', 'R'), axis=1, tag=f'c{c_}')

# --- inside the core -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
Z5, Z10, K5, K10 = S(143, 7), S(63, 7), S(141, 8.5), S(65, 5.5)
Z6, Z7, Zr, Z8, Z9 = S(127, 1.5), S(106, 8.5), S(107, 3), S(96, 2.5), S(80, .5)
D8, D3 = 28 * IN, 23 * IN                                             # 814A / B 2'-4", 378C 1'-11" from the column's centre to the splice
KB = (1, 2, 3, 5, 6, 7)
for r, z, tz, nos in (('50', Z5, '"143\'-7""', (4382, 4389, 4390, 4391, 4393, 4397)), ('100', Z10, '"63\'-7""', (4382, 4389, 4398, 4430, 4393, 4397))):
    c = lambda k: r + str(k)
    def gend(k, sd, det):
        if det == '889A': return cut(cx(c(k)) + sd * (CB[c(k)]['sx'] / 2 + .75 * IN), f'3/4" off {c(k)}, between its two plates (889A)')
        if det == '380C': return cut(cx(c(k)) + sd * 26 * IN, f'2\'-2" from {c(k)}\'s centre, between its two plates (380C)')
        return cut(cx(c(k)) + sd * ((D3 if det[:3] == '378' else D8) + q8), f'spliced {23 if det[:3] == "378" else 28}" from {c(k)}\'s centre ({det})')
    for no, k in zip(nos, KB):
        L_, R2 = B5[no]['left'], B5[no]['right']; m(no, gend(k, 1, L_), gend(k + 1, -1, R2), z, tz, axis=0, tag=f'T{r}{k}')
        for c_, sd, det in ((c(k), 1, L_), (c(k + 1), -1, R2)):       # the stubs of the same section on the columns (C.P.)
            if det in ('889A', '380C'): continue
            f = cut(cx(c_) + sd * CB[c_]['sx'] / 2, f'welded to {c_}\'s face (C.P., {det})'); s = cut(cx(c_) + sd * ((D3 if det[:3] == '378' else D8) - q8), f'the splice ({det})')
            m(None, *((f, s) if sd > 0 else (s, f)), z, f'the stub of {no} on {c_}: plates as the girder\'s ({det})', shape='16WF78', plan=(det, det), axis=0, tag=f'S{no}{sd}')
b254 = lambda c_: ('b', c_, 6 * IN, 3 * IN)
for r, z, tz, nos in (('50', K5, '"141\'-8 1/2""', (84, 85, 86, 87, 88, 89)), ('100', K10, '"65\'-5 1/2""', (102, 103, 4343, 4344, 106, 107))):
    c = lambda k: r + str(k); mid = E(103, 7); w_ = 'the splice at "103\'-7"" (406)'; e = [(('xo', c(1)), b254(c(2))), (b254(c(2)), b254(c(3))), (b254(c(3)), cut(mid - q8, w_)), (cut(mid + q8, w_), b254(c(6))), (b254(c(6)), b254(c(7))), (b254(c(7)), ('xo', c(8)))]
    for i, no in enumerate(nos): m(no, *e[i], z, f'{tz}, along the columns\' inner ends', axis=0, tag=f'K{r}{i}')
def line(tag, z, txt, r, nos, dets):
    c = lambda k: r + str(k); v = [(cx(c(2)) + 3, f'the splice 3\'-0" past {c(2)} (401C)'), (cx(c(3)) - 50 * IN, f'the splice 4\'-2" before {c(3)} (401C)'), (E(103, 7), 'the splice at "103\'-7"" (405)'), (cx(c(6)) + 50 * IN, f'the splice 4\'-2" past {c(6)} (401C)'), (cx(c(7)) - 3, f'the splice 3\'-0" before {c(7)} (401C)')]
    for i, no in enumerate(nos): m(no, EW if i == 0 else cut(v[i - 1][0] + q8, v[i - 1][1]), EE if i == 5 else cut(v[i][0] - q8, v[i][1]), z, txt, axis=0, tag=tag + 'abcdef'[i])
line('L6', Z6, '"127\'-1 1/2"", the 600 line', '60', (4295, 4296, 4297, 4298, 4299, 4300), 0); line('L9', Z9, '"80\'-0 1/2"", the 900 line', '90', (4348, 4349, 4350, 4351, 4352, 4353), 0)
L6, L7, L8, L9, KN, KS = (G(k) for k in ('L6', 'L7', 'L8', 'L9', 'K50', 'K100'))
# 500 - 600, 900 - 1000
for a, b, f, i in (('602', '502', 149, 3), ('603', '503', 128, 3), ('606', '506', 78, 11), ('607', '507', 57, 11)): m(90, C(a), C(b), E(f, i), q(f, i))
for f, i in ((159, 9), (138, 9), (117, 9), (89, 5), (68, 5), (47, 5)): m(91, L6, KN, E(f, i), q(f, i))
for f, i in ((106, 10), (100, 4)): m(4273, L6, KN, E(f, i), f'{q(f, i)}, beside {"504 and 604" if f == 106 else "505 and 605"}')
for a, b, f, i in (('1002', '902', 149, 3), ('1006', '906', 78, 11), ('1007', '907', 57, 11)): m(92, C(a), C(b), E(f, i), q(f, i))
m(277, C('1003'), C('903'), E(128, 4), q(128, 4))
for f, i in ((159, 9), (138, 9), (117, 9), (68, 5), (47, 5)): m(93, KS, L9, E(f, i), q(f, i))
m(4338, KS, L9, E(106, 10), q(106, 10) + ', beside 1004 and 904'); m(4339, KS, L9, E(100, 4), q(100, 4) + ', beside 1005 and 905'); m(4933, KS, L9, E(89, 6), q(89, 6)); m(4340, G(4339), G(4933), S(71, 1.5), q(71, 1.5))
# 600 - 700
X1 = lambda no, f, i, a, b: m(no, a, b, E(f, i), q(f, i)); at_ = lambda no, f, i: G(no, E(f, i))
for no, f, i in ((4285, 162, 3), (4285, 151, 10), (4287, 136, 0), (4287, 125, 0), (4292, 81, 7), (4292, 71, 2), (4294, 55, 4), (4294, 44, 11)): X1(no, f, i, L7, L6)
m(4286, C('702'), L6, E(143, 11), q(143, 11)); m(4293, C('707'), L6, E(63, 3), q(63, 3)); m(4288, C('703'), L6, E(117, .5), q(117, .5)); m(4291, C('706'), L6, E(89, 7), q(89, 7))
m(4289, G(4315), L6, E(106, 10), q(106, 10) + ', from 704\'s side (208B)'); m(4290, cut(Zr + 2.75 * IN, 'past 4315 beside 705 (217B)'), L6, E(100, 4), q(100, 4), axis=1)
for a, b in ((at_(4285, 162, 3), at_(4285, 151, 10)), (at_(4294, 55, 4), at_(4294, 44, 11))): m(2947, a, b, S(123, 2.5), q(123, 2.5), axis=0)
Zt, tt = S(116, 11), '"116\'-11"" "(-9)"'
for no, a, b in ((68, EW, at_(4285, 162, 3)), (66, at_(4285, 151, 10), G(4286)), (66, G(4286), at_(4287, 136, 0)), (66, at_(4287, 125, 0), G(4288)), (66, G(4291), at_(4292, 81, 7)), (66, at_(4292, 71, 2), G(4293)), (66, G(4293), at_(4294, 55, 4)), (67, at_(4294, 44, 11), EE)): m(no, a, b, Zt, tt, top=TUBE, axis=0)
m(4282, G(4288), G(4289), S(116, 6.5), q(116, 6.5)); m(4281, G(4290), G(4291), back('12CH20.7', S(120, 7), 1), q(120, 7) + ' (12[20.7)', back=1)
for f, i in ((113, 4), (109, 7)): m(None, G(4282), L6, E(f, i), f'{q(f, i)}, 8B13, no number, "Std. conn. 17.4k ea. end"', shape='8B13', plan=('17.4K', '17.4K'), axis=1)
# the 700 line and 704's / 705's row
t7 = '"106\'-8 1/2"", the 700 line'
m(4311, ('xo', '701'), SD(4302), Z7, t7, tag='L7a', axis=0); m(4312, SD(4302), SD(4304), Z7, t7, tag='L7b', axis=0); m(4313, SD(4307), SD(4309), Z7, t7, tag='L7c', axis=0); m(4314, SD(4309), ('xo', '708'), Z7, t7, tag='L7d', axis=0)
m(4283, C('703'), C('704'), Zr, q(107, 3)); m(4315, C('704'), G(4290), Zr, q(107, 3), axis=0); m(4284, C('705'), C('706'), S(107, 11.5), q(107, 11.5))
# 700 - 800
for no, f, i in ((4301, 162, 3), (4301, 151, 10), (4303, 136, 0), (4303, 125, 0), (4308, 81, 7), (4308, 71, 2), (4310, 55, 4), (4310, 44, 11)): X1(no, f, i, L8, L7)
m(4302, C('802'), C('702'), E(143, 11), q(143, 11)); m(4304, C('803'), C('703'), E(117, 1), q(117, 1)); m(4309, C('806'), C('707'), E(63, 3), q(63, 3))
m(4305, L8, G(4315), E(106, 10), q(106, 10)); m(4306, C('804'), C('705'), E(99, 2), q(99, 2)); m(4307, C('805'), C('706'), E(89, 7), q(89, 7)); m(1936, G(4306), G(4307), S(101, 7), q(101, 7))
# the 800 line and 800 - 900: the 21WF55s run up to the columns, the 800 line's beams between them (279A)
t8 = '"96\'-2 1/2"", the 800 line'
for no, a, b, k in ((4326, ('xo', '801'), G(4332), 'a'), (4327, G(4332), G(4333), 'b'), (4328, G(4333), G(4334), 'c'), (4329, G(4334), G(4335), 'd'), (4330, G(4335), G(4336), 'e'), (4331, G(4336), ('xo', '807'), 'f')): m(no, a, b, Z8, t8, tag='L8' + k, axis=0)
for no, c_, f, i in ((4332, '802', 143, 11), (4333, '803', 117, 7), (4334, '804', 99, 2), (4335, '805', 89, .5), (4336, '806', 63, 3)): m(no, L9, C(c_), E(f, i), q(f, i), axis=1)
for no, f, i in ((4318, 164, 7), (4319, 152, 8.5), (4320, 135, 2), (4320, 126, 4), (4321, 106, 10), (4322, 79, 5), (4323, 71, 2), (4324, 54, 6.5), (4325, 42, 7)): X1(no, f, i, L9, L8)
m(4316, G(4318), G(4319), S(88, 9), q(88, 9), axis=0); m(4317, G(4324), G(4325), S(88, 9), q(88, 9), axis=0)
# beside the west girder, between the floor beams
for i, (no, a, b) in enumerate(((2895, 443, 441), (4406, 441, 439), (4347, 439, 437), (4407, 437, 433), (4347, 433, 431), (4407, 431, 427), (4406, 427, 425), (4347, 425, 423), (4355, 423, 421), (4406, 421, 419), (2971, 419, 417))):
    m(no, G(f'f{b}'), G(f'f{a}'), E(172, 10), f'"172\'-10"", between {a}\'s and {b}\'s beams' + (f', {a - 2}\'s ending on it' if a - b == 4 else ''), top=FB, axis=1, tag=f'WS{i}')

# --- what the sections, the types and the details cut ---------------------------------------------------------------------------------------------------------------------------------------------------------
MEM = {}
def hook(out, part, parts, notes):
    assert len(out) == len(pl.M)
    for i, (o, d) in enumerate(zip(out, pl.M)):
        t_ = d.get('tag'); no = o['no']; A = Along(o, i, parts)
        if t_: MEM[t_] = o
        inch = lambda v: v * IN; near = lambda w: min(max(A.t(w), 0), A.L); bfp = lambda v: inch(v) / 2
        if o['shape'] in (C4, '4CH7.25'):                              # detail R: the channel's end 1/2" off the web its angle stands on
            for e in 'ab':
                if o['ends'][e]['to'] == 'beam': s = A.sg if e == 'a' else -A.sg; o[e][A.ax] = round(o[e][A.ax] + s * inch(.5), 4)
        if no == 4390:                                                 # type 458 (5-AB2-31): both flanges cut on the north side to 2" off the web's face, from 2'-6" over 6'-6"
            o['fcuts'] = [dict(t0=2.5, t1=9., side=-1, keep=round(A.tw / 2 + inch(2), 5))]
        if no == 5097:                                                 # 20-AB-7 Det. A: the east side of the bottom flange cut back 3 3/8" over the 12'-0" to the core's edge girder
            keep = round(A.bf / 2 - inch(3.375), 5); t0 = round(A.t(ZS + 12), 5); o['fcuts'] = [dict(t0=t0, t1=round(A.L, 5), side=1, keep=keep, part='bf', l=1)]
        if no in (4366, 4371):                                         # 272A: the 27WF's end cut to the 24WF's depth 2'-0" from the column's centre; type 434: the half round
            e = 'a' if no == 4366 else 'b'; c = cx('505' if no == 4366 else '1004'); L_ = lambda s: A.t(c + (s if no == 4366 else -s)); D24 = SH['24WF76'][0]; s_ = '272A (6-AB1-79): the end cut to the 24WF\'s depth 2\'-0" from the column\'s centre, PL 10 x 5/8 its lower flange, slotted, lapping 10"'
            o['ends'][e].update(bf=round(abs(L_(2) - (0 if e == 'a' else A.L)), 5), cope_bot=round(A.d - inch(D24 - .625), 5)); w = near(E(97, 5.5) if no == 4366 else E(109, 8.5)); r = inch(3.5); side = -1 if no == 4366 else 1; t0, t1 = sorted((L_(0), L_(2)))
            for v_ in (t0, t1):                          # (the half round ends where the plate does, to 0.004": one line)
                if abs(w + r - v_) < 2e-3 or abs(w - r - v_) < 2e-3: w = v_ - r if abs(w + r - v_) < 2e-3 else v_ + r
            notch = lambda lo, hi, hw, y0, y1, tag, s: half_round(A, lo, hi, hw, w, r, side, y0, y1, tag, s); s4 = 'type 434 (5-AB2-31): a half round cut, 3 1/2" radius, in both flanges\' edge on the exterior wall\'s side'
            o['fcuts'] = [dict(t0=round(w - r, 5), t1=round(w + r, 5), side=side, keep=round(A.bf / 2 - r, 5))]; notch(w - r, w + r, A.bf / 2, 0, A.tf, 'tf', s4)
            inside = t0 < w < t1; y0, y1 = inch(D24 - .625), inch(D24); hw = inch(5)
            if inside:
                for a_, b_ in ((t0, w - r), (w + r, t1)):
                    if min(b_, A.L) - max(a_, 0) > .01: A.box(max(a_, 0), min(b_, A.L), -hw, hw, y0, y1, 'plate272', s_)
                A.box(w - r, w + r, *sorted((-side * hw, side * (hw - r))), y0, y1, 'plate272', s_); notch(w - r, w + r, hw, y0, y1, 'plate272', s_ + '; ' + s4)
            else: A.box(max(t0, 0), min(t1, A.L), -hw, hw, y0, y1, 'plate272', s_); notch(w - r, w + r, A.bf / 2, A.d - A.tf, A.d, 'bf', s4)
            l0, l1 = sorted((L_(2), L_(2 + 10 * IN))); A.halves(l0, l1, inch(10), y0, y1, 'plate272', s_)
            if inside: o['fcuts'][0]['part'] = 'tf'
        # SA-15's sections
        if no in (4297, 4298):                                         # D-D: 604 - 605
            c, sd = (cx('604'), 1) if no == 4297 else (cx('605'), -1); e = 'b' if no == 4297 else 'a'; s = lambda v: A.t(c + sd * v); end = A.L if e == 'b' else 0; s_ = 'SA-15 section D-D: 1\'-0" deep from 1\'-0" inside the column\'s line, PL 7 x 3/4 its lower flange, slotted, lapping to 2" past the column\'s line'
            o['ends'][e].update(bf=round(abs(end - s(1)), 5), cope_bot=round(A.d - inch(12 - .75), 5)); A.box(*sorted((s(1), end)), -bfp(7), bfp(7), inch(11.25), inch(12), 'cutpl', s_); A.halves(*sorted((s(-2 * IN), s(1))), inch(7), inch(11.25), inch(12), 'cutpl', s_)
        if no == 4289:                                                 # E-E: 704 - 604
            s = lambda v: A.t(cz('704') - v); s_ = 'SA-15 section E-E: 1\'-0" deep from 9\'-4" off 704\'s centre, PL 5 1/2 x 1/2 its lower flange, slotted, lapping 1\'-0"'
            o['ends']['b'].update(bf=round(A.L - s(9 + 4 / 12), 5), cope_bot=round(A.d - inch(11.5), 5)); A.box(s(9 + 4 / 12), A.t(Z6 + 4 * IN), -bfp(5.5), bfp(5.5), inch(11.5), inch(12), 'cutpl', s_); A.halves(s(8 + 4 / 12), s(9 + 4 / 12), inch(5.5), inch(11.5), inch(12), 'cutpl', s_)
        if no == 4315:                                                 # F-F: 704 - 705
            t0, t1 = A.t(cx('704') + 20.75 * IN), A.t(cx('705') - 19.25 * IN); s_ = 'SA-15 section F-F: 1\'-0" deep between two end plates 5 1/2 x 1/2, 1\'-8 3/4" off 704 and 1\'-7 1/4" off 705, PL 5 1/2 x 1/2 its lower flange'
            o['wcuts'] = [dict(t0=round(t0, 5), t1=round(t1, 5), y=round(-inch(11.5), 5))]; A.box(t0 + inch(.5), t1 - inch(.5), -bfp(5.5), bfp(5.5), inch(11.5), inch(12), 'cutpl', s_)
            for a_, b_ in ((t0, t0 + inch(.5)), (t1 - inch(.5), t1)):
                A.halves(a_, b_, inch(5.5), A.tf, inch(11.5), 'cutpl', s_); A.box(a_, b_, -bfp(5.5), bfp(5.5), inch(11.5), A.d - A.tf, 'cutpl', s_)
        if no == 4290:                                                 # G-G: at 705
            s = lambda v: A.t(cz('705') - v); s_ = 'SA-15 section G-G: 11 7/8" deep over 3\'-0", ending 1\'-10 1/2" off 705\'s centre, PL 5 1/2 x 1/2 its lower flange, slotted, lapping 1\'-0"'; a_, b_ = s(22.5 * IN), s(4 + 10.5 / 12)
            o['ends']['a'].update(bf=round(b_, 5), cope_bot=round(A.d - inch(11.375), 5)); A.box(0, b_, -bfp(5.5), bfp(5.5), inch(11.375), inch(11.875), 'cutpl', s_); A.halves(b_, b_ + 1, inch(5.5), inch(11.375), inch(11.875), 'cutpl', s_)
            s_ = 'SA-15 section G-G: an ST4WF12 under the plate, down to the 16B31\'s own depth'; A.box(0, a_, -bfp(6.495), bfp(6.495), A.d - inch(.4), A.d, 'tee', s_); A.box(0, a_, -bfp(.23), bfp(.23), inch(11.875), A.d - inch(.4), 'tee', s_)
        if no == 4328:                                                 # H-H: west of 804
            t0, t1 = A.t(cx('804') - 4), A.t(cx('804') - 2); s_ = 'SA-15 section H-H: a notch 2\'-0" long, 2\'-0" off 804\'s centre, 1\'-0" of the beam left over it, PL 2 1/2 x 1/2 each side 3/8" over its edge, 1\'-0" past it each end'
            o['wcuts'] = [dict(t0=round(t0, 5), t1=round(t1, 5), y=-1.)]
            for k in (-1, 1): A.box(t0 - 1, t1 + 1, k * A.tw / 2, k * (A.tw / 2 + inch(2.5)), inch(12 - .375 - .5), inch(12 - .375), 'cutpl', s_)
        # what runs into a beam cut shallow: its own web and lower flange stop 1/2" over and beside that beam's plate (ASSUMED: no detail shows it)
        def over(e, at, half, y): w = (A.t(at) + half * IN) if e == 'a' else (A.t(at) - half * IN); o.setdefault('wcuts', []).append(dict(t0=0. if e == 'a' else round(w, 5), t1=round(w, 5) if e == 'a' else round(A.L, 5), y=round(-inch(y), 5)))
        if no == 4273: over('a', Z6, 4, 10.75)
        if no in (4289, 4290): over('b', Z6, 4, 10.75)
        if no == 4282: over('b', E(106, 10), 3.25, 11)
        if no == 4315: over('b', E(100, 4), 3.75, 10.875)
        if no == 541: o['ends']['b']['cut']['len'] = round(abs(o['b'][1] - Z8) + (3.5 + .5) * IN, 4)                    # (its lower flange clear of 4326's, 1/8" over it)
        dress(o, i, parts, notes)
        if B5.get(no, {}).get('type') == 409:                          # the 7" holes at the plan's strings
            ws = {4362: (166, 1), 4369: (166, 1), 4364: (111, 5), 4368: (41, 1), 4375: (41, 1), 4373: (82, 2)}[no]; o['holes'] = [dict(t=round(A.t(E(*ws)), 5), y=round(-inch(11), 5), r=round(inch(3.5), 5))]; o['holes_src'] = f'5-AB2-11 type 409, a hole 7" dia. 1\'-5" under the floor line at {q(*ws)}'
        for f in o.get('fcuts', ()): f.pop('l', None)
def half_round(A, t0, t1, hw, w, r, side, y0, y1, tag, s_):
    """the flange's edge either side of a half round hole centred on it, in strips"""
    import math
    N = 4
    for sg in (-1, 1):
        for k in range(N):
            a, b = r * k / N, r * (k + 1) / N; f = lambda v: hw - math.sqrt(max(0, r * r - v * v)); P_ = [(w + sg * a, side * (hw - r)), (w + sg * b, side * (hw - r)), (w + sg * b, side * f(b)), (w + sg * a, side * f(a))]
            if k == 0: P_ = P_[:3] if abs(P_[3][1] - P_[0][1]) < 1e-6 else P_
            A.poly(P_, y0, y1, tag, s_)
