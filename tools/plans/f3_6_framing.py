"""Tower A, Floors 3, 4, 5 and 6 (El 344'-0", 355'-6", 367'-0", 378'-6"): SA-11, 12, 13 and 14, all rev 5, with 20-AB-5 (Floor 4) and 20-AB-6 (Floor 6), v2.11.1: steel in place.
The core only, all round it open.  One plan for the four; what differs from floor to floor (the numbers, the splices, the outer channels' heights, single beams) stands in the table F below, read sheet by
sheet (docs/readings/f3_6_framing.md, f3_6_sources.md).  Note 1 of each sheet: "Beams at -4" below reference floor line except as noted".  Floors 4 and 6 bring the trusses that stand on them
(6-AB5-2 - 4: Floors 4 - 5 and 6 - 7; the tier from Floor 2 to 3 is Floor 2's).

usage: python tools/plans/f3_6_framing.py [3|4|5|6] [noconn]      writes data/tower_a/f<n>_framing.json; without a floor all four, side by side"""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
FL = next((int(a) for a in sys.argv[1:] if a in ('3', '4', '5', '6')), None)
if FL is None and __name__ == '__main__':
    ps = [(n, subprocess.Popen([sys.executable, os.path.abspath(__file__), str(n)] + sys.argv[1:], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, env={**os.environ, 'PYTHONIOENCODING': 'utf-8'})) for n in (3, 4, 5, 6)]; bad = 0
    for n, p in ps: o = p.communicate()[0].decode('utf-8', 'replace'); bad |= p.returncode; print(f'======== Floor {n}\n{o}')
    sys.exit(bad)
import f1_book5, f2_book5, f3_6_book5
f1_book5.R.clear(); f1_book5.R.update(f2_book5.R)
import place as P, f1_common, f2_outer as O                          # (f2_outer lays Floor 2's own beams when it is read: they are taken out again)
from f1_common import *
R_ = f1_book5.R; R_.clear(); R_.update(f3_6_book5.R)
for q in R_.values():
    if q['shape'] == '6BX15.4': q.update(shape=None, size='6BX15.4', pl1=(3.5, .25), pl2=(6, .25))
REF = f1_common.REF = {3: 344.0, 4: 355.5, 5: 367.0, 6: 378.5}[FL]
U = json.load(open(os.path.join(ROOT, 'data', 'upper.json')))['core']['A']
for cid, c in CORE_P.items(): c['pieces'] = c['pieces'] + U[cid]
TYP = REF - 4 * IN; SHEET = f'SA-{FL + 8} rev 5'
O.M.clear(); O.cols.clear(); O.TYP = TYP; O.COLEL[:] = [REF - 30., REF + 13.]; O.SHEET = SHEET
SH.update({'16WF96': (16.32, 11.533, 0.875, 0.535), '8WF48': (8.5, 8.117, .683, .405), '12CH30.0': (12.0, 3.17, .501, .51), 'BX16x4t': (16.0, 4.0, .375, .75), 'BX16x8': (16.0, 8.0, 1.25, .375), 'BX16x8o': (16.0, 8.0, .5, .5)})
def bu(no):
    """a type 300 girder: PL 1 (w, t) its flanges, PL 2 (h, t) its web"""
    (w, t), (h, tw) = B5[no]['pl1'], B5[no]['pl2']; k = f'BU{h + 2 * t:g}x{w:g}x{t:g}x{tw:g}'; SH[k] = (h + 2 * t, w, t, tw); return k
_box = f1_common.box_shape
def box_shape(no): t = B5[no]['type']; return bu(no) if t == 300 else 'BX16x8' if t == 220 else 'BX16x8o' if t == 252 else 'BX16x4t' if tuple(B5[no]['pl1']) == (2.5, .375) else _box(no)
f1_common.box_shape = box_shape

# ---- what differs: the numbers and heights by floor -------------------------------------------------------------------------------------------------------------------------------------
F = {3: dict(n=(1985, 1986, 1981, 1982, 1989, 1990), s=(1985, 1986, 1987, 1988, 1989, 1990), r6=(2924, 2925, 2926, 2927, 2928, 2929), r9=(2930, 2931, 2932, 2933, 2934, 2935), edge=(2936, 2937, 2938, 2939, 2940), out=9., n2951=-24.,
             a106=1732, by902=1855, spl=(50, 36), d=('793', '796', '790'), strut=8.),
     4: dict(n=(2886, 2887, 2888, 2889, 2890, 2891), s=(2886, 2887, 2892, 2893, 2890, 2891), r6=(2958, 2925, 2960, 2961, 2928, 2963), r9=(2964, 2931, 2932, 2933, 2934, 2965), edge=(2936, 2937, 2938, 2939, 2940), out=4., n2951=-4.,
             a106=2959, by902=2962, spl=(50, 36), d=('794', '797', '791'), strut=5.5),
     5: dict(n=(2987, 2988, 2989, 2990, 2991, 2992), s=(2987, 2988, 2993, 2994, 2991, 2992), r6=(3055, 2925, 3057, 3058, 2928, 3060), r9=(3061, 2931, 3063, 3064, 2934, 3066), edge=(4036, 3059, 2938, 3056, 3065), out=17., n2951=6.,
             a106=3062, by902=4037, spl=(36, 50), d=('792', '795', '789'), strut=7.)}
F[6] = {**F[4]}; V = F[FL]; D_ = V['d']
if FL == 6: R_[2960] = {**R_[2960], 'right': '813G'}
R_[2941].update(left=D_[0], right=D_[2]); R_[2942].update(left=D_[2]); R_[2943].update(right=D_[2]); R_[2944].update(left=D_[2], right=D_[0])

pl = Plan(TYP); m = pl.m
cz = lambda c: CB[c]['z']; cx = lambda c: CB[c]['x']
half = lambda s: SH[s][1] / 2 * IN
back = lambda shape, at, bk: round(at - bk * SH[shape][1] / 2 * IN, 4)
q8 = .125 * IN; cut = lambda v, w: X(round(v, 4), w)
Z5, Z10, ZC5, ZC10 = S(143, 7), S(63, 7), S(141, 5.5), S(65, 8.5)
Z6, Z9, Z7, Z8 = S(127, 1.5), S(80, .5), S(106, 8.5), S(96, 2.5)
t6, t9, t7, t8 = '"127\'-1 1/2""', '"80\'-0 1/2""', '"106\'-8 1/2""', '"96\'-2 1/2""'
C33 = '15CH33.9'; bfC, twC, tfC = 3.4 * IN, .4 * IN, .65 * IN; OUT = REF - V['out'] * IN; OSIDE = {}

# --- the core's west and east edges -----------------------------------------------------------------------------------------------------------------------------------------------------------
for sd, xB, tB, col, xo, to, xc, tc, spl4 in ((-1, E(170, 4.5), '"170\'-4 1/2""', ('501', '601', '701', '801', '901', '1001'), E(172, 6.5), '"172\'-6 1/2""', E(172, .5), '"172\'-0 1/2""', (103, 0)),
                                              (1, E(36, 9.5), '"36\'-9 1/2""', ('508', '608', '708', '807', '908', '1008'), E(34, 7.5), '"34\'-7 1/2""', E(35, 1.5), '"35\'-1 1/2""', (103, 7))):
    w = 'W' if sd < 0 else 'E'; cn, c6, c7, c8, c9, cs = col; zn = cz(cn) + 26 * IN - 21 * IN; zs = cz(cs) - 26 * IN + 21 * IN; at = lambda a, b: (a, b) if sd < 0 else (b, a)
    # the box girders, spliced on the columns' centres (382B, C, 812B), 5" each side of 701's (382A), 1'-9" along the corner columns (383A)
    ends = [(zs, f'1\'-9" along {cs}\'s side (383A)'), (cz(c9), f'the splice on {c9}\'s centre'), (cz(c8), f'the splice on {c8}\'s centre'), (cz(c7), c7), (cz(c6), f'the splice on {c6}\'s centre'), (zn, f'1\'-9" along {cn}\'s side (383A)')]
    for i, no in enumerate(V['edge']):
        g = lambda k: 5 * IN if k == 3 else 0 if k in (0, 5) else q8
        e = lambda k, s: cut(ends[k][0] + s * g(k), ends[k][1] if k != 3 else f'5" off {c7}\'s centre, the 16WF40 between the two boxes (382A)')
        m(no, e(i, -1), e(i + 1, 1), xB, tB, axis=1, tag=f'E{w}{i}')
    # the outer channels, their backs out
    cb = back(C33, xo, sd); toeS, toeN = ZC10 + bfC, ZC5 - bfC; g4 = .25 * IN
    pts = [(toeS, 'at the return channel, its toes'), (Z9, 'the joint at the 16WF40 on the 900 line'), (S(*spl4), f'the joint 410B ("{spl4[0]}\'-{spl4[1]}"")'), (Z6, 'the joint at the 16WF40 on the 600 line'), (toeN, 'at the return channel, its toes')]
    for i, no in enumerate((2941, 2942, 2943, 2944)):
        m(no, cut(pts[i][0] - (g4 if i else 0), pts[i][1]), cut(pts[i + 1][0] + (g4 if i < 3 else 0), pts[i + 1][1]), cb, f'{to}, its back (detail {D_[1]}: 2\'-2" from the box\'s centre), top {V["out"]:g}" under the floor', top=OUT, back=sd, axis=1, tag=f'O{w}{i}')
    # the 16WF40 struts between them
    for z, t, inner, i in ((Z6, '600 line', SD(f'E{w}3'), 2), (cz(c7), f'{c7}\'s centre ("108\'-4"")', C(c7), 2), (Z8, '800 line', SD(f'E{w}1'), 1), (Z9, '900 line', SD(f'E{w}1'), 0)):
        o = cut(xo - sd * (bfC + .5 * IN), 'clear of the channel\'s toes, a PL 3/8 under it (789)') if FL == 5 else G(f'O{w}{i}')
        m(None, *at(o, inner), z, f'16WF40 on the {t}, between the box and the outer channel (detail {D_[2]})', shape='16WF40', plan=at(D_[2], '812B' if FL == 5 and t[:3] in ('600', '900') else '382A' if inner[0] == 'c' else '382C' if t[0] == '8' else '382B'), axis=0, tag=f'S{w}{t[:3]}')
    # the 12[20.7 struts
    ts = REF - V['strut'] * IN; d12, f12 = 12 * IN, .501 * IN; bot = ts - d12
    for z, t in ((S(130, 10.5), '130\'-10 1/2"'), (S(113, 7), '113\'-7"'), (S(98, 11), '98\'-11"'), (S(76, 3.5), '76\'-3 1/2"')):
        xi, xe = xB + sd * 3.5 * IN, xo - sd * (twC + .5 * IN if FL != 5 else bfC + 1.5 * IN); st = []
        c_ = (abs(xe - xo) if FL != 5 else 0); fl_ = bfC - twC - .5 * IN + .25 * IN
        if FL == 3: st = [(xi, dict(bf=1.25 * IN, cope_bot=.75 * IN)), (xe, dict(tf=round(fl_, 4), cope_top=round(ts - OUT + tfC + .25 * IN, 4)))]
        elif FL == 5: st = [(xi, dict(bf=1.25 * IN, cope_bot=.75 * IN))]
        m(None, *at(cut(xe, f'the outer channel ({D_[1]})'), cut(xi, f'the box\'s web ({D_[1]})')), back('12CH20.7', z, 1), f'12[20.7 between the box and the outer channel, "{t}" (detail {D_[1]}: its top {V["strut"] - 4:g}" under the box\'s)', top=ts, shape='12CH20.7', back=1, plan=(D_[1], D_[1]), axis=0, tag=f'P{w}', set=st)
    # round the corner columns: the return on the 15[40's line, the piece along the column, the piece back to it (792 - 794)
    for s, zr, c_, i, ze, te, tr in ((-1, ZC5, cn, 3, S(146, 4.5), '"146\'-4 1/2""', '"141\'-5 1/2""'), (1, ZC10, cs, 0, S(60, 9.5), '"60\'-9 1/2""', '"65\'-8 1/2""')):
        n_ = 'N' if s < 0 else 'S'; bx = SD(f'E{w}{4 if s < 0 else 0}')
        o = cut(xo - sd * (bfC + .5 * IN), 'clear of the outer channel\'s toes, a PL 3/8 under it (792)') if FL == 5 else G(f'O{w}{i}')
        m(None, *at(o, bx), back(C33, zr, -s), f'15[33.9 on the 15[40\'s line {tr}, from the box to the outer channel (383A, {D_[0]})', shape=C33, back=-s, plan=at(D_[0], '383A'), axis=0, tag=f'R{w}{n_}')
        m(None, *at(cut(xc, 'flush with the corner\'s back'), C(c_)), back(C33, ze, s), f'15[33.9 {te}, from {c_}\'s side to the corner ({D_[0]})', top=OUT, shape=C33, back=s, plan=(D_[0], D_[0]), axis=0, tag=f'Q{w}{n_}')
        zi = zr + s * twC                                             # the return's web, its face to the column
        a = cut(zi, f'the PL 3/8 under the return channel (792)') if FL == 5 else G(f'R{w}{n_}')
        m(None, a, G(f'Q{w}{n_}'), back(C33, xc, sd), f'15[33.9 {tc}, its back, along {c_} ({D_[0]})', top=OUT, shape=C33, back=sd, plan=(D_[0], D_[0]), axis=1, tag=f'B{w}{n_}', set=[(zi, dict(tf=round(bfC - twC + IN / 8, 4), cope_top=2.5 * IN))] if FL == 5 else [])

# --- rows 500 and 1000: the trusses' girders and the channels ------------------------------------------------------------------------------------------------------------------------------------
D8, D3 = 28 * IN, 23 * IN                                             # 814A / 815A 2'-4", 378A 1'-11" from the column's centre
Q15 = '15CH40.0'; NEAR = ('379A', '889A'); KBAY = (1, 2, 3, 5, 6, 7)
over = lambda c, sd: cut(cx(c) - sd * (P.piece(CORE_P[c], TYP - .5)['B'] / 2 - P.piece(CORE_P[c], TYP - .5)['T2'] - 1) * IN, f'past {c}\'s centre, 1" inside its far plate (376A)')
for r, z, tz, nos in (('50', Z5, '"143\'-7""', V['n']), ('100', Z10, '"63\'-7""', V['s'])):
    c = lambda k: r + str(k)
    def gend(k, sd, det):
        if det in NEAR: return cut(cx(c(k)) + sd * (CB[c(k)]['sx'] / 2 + .75 * IN), f'3/4" off {c(k)}, between its two plates ({det})')
        if det in ('380A', '816A', '817A'): return cut(cx(c(k)) + sd * 19 * IN, f'1\'-7" from {c(k)}\'s centre, between its two plates ({det})')
        return cut(cx(c(k)) + sd * ((D3 if det == '378A' else D8) + q8), f'spliced {23 if det == "378A" else 28}" from {c(k)}\'s centre ({det})')
    for no, k in zip(nos, KBAY):
        L_, R2 = B5[no]['left'], B5[no]['right']; m(no, gend(k, 1, L_), gend(k + 1, -1, R2), z, tz, axis=0, tag=f'T{r}{k}')
        if B5[no]['type'] == 220: continue
        for c_, sd, det in ((c(k), 1, L_), (c(k + 1), -1, R2)):       # their ends at the columns: short stubs of the same plates, welded to the column (C.P.)
            f = cut(cx(c_) + sd * CB[c_]['sx'] / 2, f'welded to {c_}\'s face (C.P., {det})'); s = cut(cx(c_) + sd * ((D3 if det == '378A' else D8) - q8), f'the splice ({det})')
            m(None, *((f, s) if sd > 0 else (s, f)), z, f'the stub of {no} on {c_}: plates as the girder\'s ({det})', shape=bu(no), plan=(det, det), axis=0, tag=f'S{no}{sd}')
m(2950, C('504'), C('505'), Z5, '"143\'-7"", between 504 and 505'); m(2950, C('1004'), C('1005'), Z10, '"63\'-7"", between 1004 and 1005')
for r, z, tz, bk, bn, en_ in (('50', ZC5, '"141\'-5 1/2""', 1, 1125, 4), ('100', ZC10, '"65\'-8 1/2""', -1, 1127, 0)):
    c = lambda k: r + str(k)
    for no, k in zip((2915, 2916, 2917, 2918, 2919, 2920), KBAY):
        def en(k_, sd):
            if k_ in (1, 8): return SD(f'E{"W" if k_ == 1 else "E"}{en_}')
            if k_ in (4, 5): return over(c(k_), sd)
            return SD(1130 if (r, k_) == ('100', 3) else bn, E(*{2: (149, 3), 3: (128, 4) if r == '100' else (128, 3), 6: (78, 11), 7: (57, 11)}[k_]))
        m(no, en(k, 1), en(k + 1, -1), back(Q15, z, bk), tz + ' (the channel\'s back)', back=bk, axis=0, tag=f'K{r}{k}')
        a_, b_ = cx(c(k)) + CB[c(k)]['sx'] / 2, cx(c(k + 1)) - CB[c(k + 1)]['sx'] / 2; gno = (V['n'] if r == '50' else V['s'])[KBAY.index(k)]
        for j in (1, 2):
            d_ = '798' if B5[gno]['type'] == 220 else '799'
            m(None, G(f'T{r}{k}'), G(f'K{r}{k}'), round(a_ + (b_ - a_) * j / 3, 4), f'a strut 12[20.7 at a third of the bay {c(k)} - {c(k + 1)} ("3 equal spaces typical"; detail {d_}, 6-AB1-305: its top 1 1/2" under the girder\'s)', shape='12CH20.7', back=1,
              top=TYP - 1.5 * IN, plan=(d_, d_), axis=1)
# --- 500 - 600 and 900 - 1000 ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
L6, L7, L8, L9 = G('L6'), G('L7'), G('L8'), G('L9')
q = lambda f, i: f'"{f}\'-{i:g}""'.replace('.5"', ' 1/2"')
for f, i in ((159, 9), (138, 9), (117, 9), (89, 5), (68, 5), (47, 5)): m(1124, G('K50'), L6, E(f, i), q(f, i))
for c5, c6, f, i in (('502', '602', 149, 3), ('503', '603', 128, 3), ('506', '606', 78, 11), ('507', '607', 57, 11)): m(1125, C(c5), C(c6), E(f, i), q(f, i))
for f, i in ((159, 9), (138, 9), (117, 9), (68, 5), (47, 5)):
    lo = FL == 4 and f == 138; m(1126, L9, G('K100'), E(f, i), q(f, i) + (' "(-2)"' if lo else ''), top=REF - 2 * IN if lo else None)
for c9, c10, f, i in (('902', '1002', 149, 3), ('906', '1006', 78, 11), ('907', '1007', 57, 11)): m(1127, C(c9), C(c10), E(f, i), q(f, i))
m(1130, C('903'), C('1003'), E(128, 4), q(128, 4))
XW, XE_ = E(106, 11), E(100, 3); g5 = lambda z, s: cut(z + s * (half('16WF96') + .5 * IN), '1/2" off the 16WF96\'s flange, on the column\'s shelf (377A)')
m(2923, g5(Z5, 1), L6, XW, f'{q(106, 11)}, beside 504 (377A)', axis=1); m(2923, g5(Z5, 1), L6, XE_, f'{q(100, 3)}, beside 505 (377A)', axis=1)
m(2921, L9, g5(Z10, -1), XW, f'{q(106, 11)}, beside 1004 (377A)', axis=1); m(2922, L9, g5(Z10, -1), XE_, f'{q(100, 3)}, beside 1005 (377A)', axis=1)
for a, b, z, t in (('504', '505', S(145, 10.5), q(145, 10.5)), ('1004', '1005', S(61, 3.5), q(61, 3.5))): m(2951, C(a), C(b), z, f'{t} "({V["n2951"]:+g})"', top=REF + V['n2951'] * IN)
NW, NE = G(2923, XW), G(2923, XE_); SW, SE = G(2921), G(2922)
m(2913, NW, NE, S(141, 9), '"141\'-9"", relocated', axis=0)
for f, i in ((138, 1.5), (132, 2)): m(None, NW, NE, S(f, i), f'{q(f, i)}, 8B13, no number, "Std. conn. 17.4k ea. end", "Relocate beam"', shape='8B13', plan=('17.4K', '17.4K'), axis=0)
if FL == 6: m(None, NW, NE, back('12CH30.0', S(138, 9), -1), '"138\'-9"" (20-AB-6: a 12[30.4 (-4) added after the plans; its back ASSUMED north, away from the 8B13 beside it)', shape='12CH30.0', back=-1, plan=('20-AB-16 B', '20-AB-16 C'), axis=0)
if FL == 4:                                                          # 20-AB-5: 2913 and 2948 change places, an 8WF48 for the pipe anchor
    m(2948, SW, SE, S(70, 11.5), q(70, 11.5), axis=0); m(2948, SW, SE, S(65, 8.5), q(65, 8.5) + ' (20-AB-5: "Members No 2913 & 2948 are reversed in position")', axis=0); m(2913, SW, SE, S(74, 2), q(74, 2) + ' (20-AB-5)', axis=0, tag='A2913')
    m(None, G('A2913'), G(2950, Z10), E(103, 6), '"103\'-6"" (20-AB-5: an 8WF48 "(-1\'-0")" added for a pipe anchor)', shape='8WF48', top=REF - 1, plan=('20-AB-16 B', '20-AB-16 B'), axis=1)
else:
    m(2948, SW, SE, S(74, 2), q(74, 2), axis=0); m(2948, SW, SE, S(70, 11.5), q(70, 11.5), axis=0); m(2913, SW, SE, S(65, 8.5), q(65, 8.5), axis=0)
m(1129, L9, G('K100'), E(89, 6), q(89, 6)); m(1128, SE, G(1129), S(71, 1.5), q(71, 1.5))
# --- the 600 line and the 900 line: from edge box to edge box beside the columns, spliced as drawn ----------------------------------------------------------------------------------------------------
def line(tag, z, txt, cs, nos, mid, eg, md):
    a, b_ = V['spl']; v = [cx(cs[0]) + a * IN, cx(cs[1]) - b_ * IN, mid, cx(cs[2]) + b_ * IN, cx(cs[3]) - a * IN]; ft = lambda i: f'{i // 12}\'-{i % 12}"'
    w = [f'{cs[0]} + {ft(a)}', f'{cs[1]} - {ft(b_)}', 'the middle', f'{cs[2]} + {ft(b_)}', f'{cs[3]} - {ft(a)}']; e = lambda i, s: cut(v[i] + s * q8, f'the splice at {w[i]} ({md if i == 2 else "401C"})')
    for i, no in enumerate(nos): m(no, SD(f'EW{eg}') if i == 0 else e(i - 1, 1), SD(f'EE{eg}') if i == 5 else e(i, -1), z, txt, tag=tag + 'abcdef'[i], axis=0)
line('L6', Z6, t6, ('602', '603', '606', '607'), V['r6'], E(104, 0), 3, '474A'); line('L9', Z9, t9, ('902', '903', '906', '907'), V['r9'], E(103, 7), 1, '405')
# --- 600 - 700 ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
X1 = lambda no, f, i, a=L6, b=L7: m(no, a, b, E(f, i), q(f, i)); g_ = lambda no, f, i: G(no, E(f, i))
N106 = V['a106']
for no, f, i in ((1943, 162, 3), (1943, 151, 10), (1950, 135, 9), (1949, 125, 3.5), (1942, 81, 5), (1945, 71, 4), (1943, 55, 4), (1943, 44, 11)): X1(no, f, i)
m(1944, L6, C('702'), E(143, 11), q(143, 11)); m(1944, L6, C('707'), E(63, 3), q(63, 3)); m(10, L6, C('703'), E(117, .5), q(117, .5)); m(12, L6, C('706'), E(89, 7), q(89, 7))
Zr = S(107, 3); m(N106, L6, G(1734), E(106, 9), q(106, 9) + ', to 1734 beside 704 (208F)'); m(1731, L6, cut(cz('705') + 14 * IN, '1\'-2" past 705\'s centre, along its face (807A)'), E(100, 5), q(100, 5) + ', along 705\'s face', axis=1)
Zt = S(116, 11); tt = '"116\'-11"" "(-7)"'; T7 = REF - 7 * IN
for no, a, b in ((68, SD('EW3'), g_(1943, 162, 3)), (66, g_(1943, 151, 10), g_(1944, 143, 11)), (66, g_(1944, 143, 11), G(1950)), (66, G(1949), G(10)), (66, G(12), G(1942)), (66, G(1945), g_(1944, 63, 3)), (66, g_(1944, 63, 3), g_(1943, 55, 4)), (67, g_(1943, 44, 11), SD('EE3'))): m(no, a, b, Zt, tt, top=T7, axis=0, **(dict(off=-.5 * IN) if no != 66 else {}))          # (68, 67: to 1/2" off the edge box's web, which stands 1" in from its flanges' edges, v2.11.5)
m(1946, G(1950), G(1949), Zt, '"116\'-11""', axis=0); m(1952, G(1942), G(1945), Zt, '"116\'-11""', axis=0)
for a, b in (((162, 3), (151, 10)), ((55, 4), (44, 11))): m(2947, g_(1943, *a), g_(1943, *b), S(123, 3), q(123, 3), axis=0)
m(1852, G(10), G(N106), S(116, 6.5), q(116, 6.5)); m(1735, G(N106), G(1731), S(117, 3), q(117, 3)); m(153, G(1731), G(12), back('9CH13.4', S(119, 9.5), 1), q(119, 9.5) + ' (9[13.4)', back=1)
if FL == 6: m(None, L6, G(1852), E(113, 4), '"113\'-4"", 8B13, no number (SA-14 only)', shape='8B13', plan=('17.4K', '17.4K'), axis=1)
# --- the 700 line and the row of 704 / 705 ---------------------------------------------------------------------------------------------------------------------------------------------------------------
past = lambda c, sd: cut(cx(c) + sd * 2 * IN, f'2" past {c}\'s centre, on its seat (382A)')
m(1964, past('701', -1), SD(1710), Z7, t7 + ', from 701\'s seat (382A) to the 16 x 4 that runs through to 702 (294B)', tag='L7a', axis=0); m(1965, SD(1710), SD(1729), Z7, t7 + ', from the 16 x 4 at 702 (294B) to the one at 703 (282C)', tag='L7b', axis=0)
m(1966, SD(1706), SD(1711), Z7, t7 + ', from 1706 at 706 (337B) to the 16 x 4 that runs through to 707 (294B)', tag='L7c', axis=0); m(1967, SD(1711), past('708', 1), Z7, t7 + ', from the 16 x 4 at 707 (294B) to 708\'s seat (382A)', tag='L7d', axis=0)
m(1937, C('703'), C('704'), Zr, '"107\'-3"" "(-7)", 704 / 705\'s row', top=T7); m(1734, C('704'), G(1731), Zr, '"107\'-3"", 704 / 705\'s row, to 1731 (807A)', axis=0); m(676, C('705'), C('706'), S(107, 11.5), q(107, 11.5))
# --- 700 - 800 ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
for no, f, i in ((1983, 162, 3), (1983, 151, 10), (1979, 135, 9), (1980, 125, 3.5), (1941, 81, 5), (1956, 71, 4), (1983, 55, 4), (1983, 44, 11)): X1(no, f, i, L7, L8)
m(1710, C('702'), C('802'), E(143, 11), '702 / 802\'s centre line ("143\'-11"")'); m(1711, C('707'), C('806'), E(63, 3), '707 / 806\'s centre line ("63\'-3"")'); m(1729, C('703'), C('803'), E(117, 1), q(117, 1))
m(1733, G(1734), L8, E(106, 9), q(106, 9) + ', from 1734 beside 704 (208F)'); m(1984, C('705'), C('804'), E(99, 2), '705 / 804\'s centre line ("99\'-2"")'); m(1706, C('706'), C('805'), E(89, 7), '12\'s line ("89\'-7"")')
m(598, G(1984), G(1706), S(101, 7), q(101, 7))
# --- the 800 line, between the beams that run up to the columns (287G), and 800 - 900 ---------------------------------------------------------------------------------------------------------------------
for no, a, b, k in ((1968, SD('EW1'), G(1974), 'a'), (1969, G(1974), G(1975), 'b'), (1970, G(1975), G(1976), 'c'), (1971, G(1976), G(1977), 'd'), (1972, G(1977), G(1978), 'e'), (1973, G(1978), SD('EE1'), 'f')): m(no, a, b, Z8, t8, tag='L8' + k, axis=0)
for no, f, i in ((1854, 163, 8.5), (V['by902'], 149, 9), (1955, 135, 9), (1960, 125, 3.5), (1991, 106, 9), (1958, 81, 5), (1959, 71, 4), (V['by902'], 58, 5), (1854, 43, 5.5)): X1(no, f, i, L8, L9)
for no, a, x, t in ((1974, '802', E(143, 11), '802\'s line ("143\'-11"")'), (1975, '803', E(117, 7), q(117, 7)), (1976, '804', E(99, 2), '804\'s line ("99\'-2"")'), (1977, '805', E(89, .5), '805\'s line ("89\'-0 1/2"")'), (1978, '806', E(63, 3), '806\'s line ("63\'-3"")')): m(no, C(a), L9, x, t, axis=1)
B9 = V['by902']; m(1277 if FL == 3 else 1853, g_(1854, 163, 8.5), g_(B9, 149, 9), S(88, 9), q(88, 9), axis=0, tag='C9W'); m(1853, g_(B9, 58, 5), g_(1854, 43, 5.5), S(88, 9), q(88, 9), axis=0, tag='C9E')
if FL != 3: m(2949, G('C9W'), L9, E(152, 8.5), q(152, 8.5), axis=1)
m(2949, G('C9E'), L9, E(54, 5.5), q(54, 5.5), axis=1)
m(598, G(1959), G(1978), S(83, 7 if FL == 6 else 4), q(83, 7 if FL == 6 else 4))
# --- the plan bracing: every diagonal between the nodes the sheet draws it to --------------------------------------------------------------------------------------------------------------------------------
x35, x25, x81, x71, x106, x100 = E(135, 9), E(125, 3.5), E(81, 5), E(71, 4), E(106, 9), E(100, 5); Zd = S(117, 3)
for no, p, r in ((1947, (x35, Z6), (x25, Zt)), (1948, (x35, Z7), (x25, Zt)), (1951, (x81, Zt), (x71, Z6)), (1953, (x81, Zt), (x71, Z7)), (1730, (x106, Zd), (x100, Z6)), (1737, (x106, Zd), (x100, Zr)),
                 (1962, (x35, Z7), (x25, Z8)), (1736, (x106, Z8), (x100, Zr)), (1954, (x81, Z8), (x71, Z7)), (1961, (x35, Z9), (x25, Z8)), (1957, (x81, Z8), (x71, Z9))):
    O.b(no, p, r, 'a diagonal of the core\'s plan bracing, between the nodes the sheet draws it to', top=TYP, core=1)

def hook(out, part, parts, notes):
    """the edge boxes along the columns: what lies past the column's face cut away, its inner web and the flanges' inner edge (382A - C, 383A, 812B: the column's face stands 1 1/2" from the box's centre)"""
    for o in out:
        if (o.get('box') or {}).get('inset') is None: continue
        x = o['a'][0]; z0, z1 = o['b'][1], o['a'][1]                   # a is the south end
        for c in CORE_P:
            b = CB.get(c)
            if not b or c[-1] not in '178' or c in ('702', '707', '807') and abs(b['x']) < 60: continue
            if abs(abs(b['x']) - b['sx'] / 2 - 0) < 1 or not abs(b['x']) - .1 < abs(x) < abs(b['x']) + b['sx'] / 2 + 1: continue
            n, s = b['z'] - b['sz'] / 2, b['z'] + b['sz'] / 2; face = abs(b['x']) + b['sx'] / 2; keep = round(abs(x) - face - .25 * IN, 5); sd = -1 if x > 0 else 1
            for e, l in (('a', z1 - n if z1 > n and z1 <= s + .1 else 0), ('b', s - z0 if z0 < s and z0 >= n - .1 else 0)):
                if l > 0: o['ends'][e]['cut'] = dict(len=round(l + .5 * IN, 4), side=sd, ax=0, keep=keep, at=c)

if __name__ == '__main__':
    J = finish(pl, f'F{FL}', f'Floor {FL} (El {REF:g}), {SHEET}', SHEET, f'tools/plans/f3_6_framing.py {FL} ({SHEET}{"; 20-AB-5" if FL == 4 else "; 20-AB-6" if FL == 6 else ""}; Book 5 5-AB1, 5-AB2; Book 6)', hook=hook)
    O.add(J)
    import f2_trusses; f2_trusses.add(J, FL) if FL in (4, 6) else None
    if 'noconn' not in sys.argv: import f3_6_joints; f3_6_joints.add(J, FL)
    if os.path.exists(os.path.join(ROOT, 'data', 'tower_a', f'f{FL}_concrete.json')): import stud_check; stud_check.take_out(J, f'f{FL}'); stud_check.shorten(J, f'f{FL}')
    O.write(J)
