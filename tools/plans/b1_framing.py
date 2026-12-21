"""Tower A, B1 framing (SA-7 rev 5, "Framing Plan Service Level (Elev. 294')"), v2.8.1: steel in place.  Every member at the position its
dimension string gives (RULES 111), its shape, type and supports from Book 5 (b1_book5.py).  Readings: docs/readings/b1_framing.md.
The engine (how a line and its ends become a placed member) is place.py.

Sources: SA-7 rev 5 (read in rectified tiles at 24 - 60 px a foot); SCA-9 rev 3 (confirms "146'-10"", 4900's "117'-7""); Book 5 5-AB1 (pages
in b1_book5.py) and 5-AB2 (types 200, 201, 204, 208, 400, 415, 416, 417, 470); Book 6 where an end's detail says where it stops (254B / C,
294A, 331A, 337A, 359A, 472G / L, 350C, 370D, 364A / B); Book 20 20-AB-3 (the pipe shaft's channels between 503 and 504).

usage: python tools/plans/b1_framing.py      writes data/tower_a/b1_framing.json"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from place import ROOT, IN, E, S, CB, place, kind
from b1_book5 import R as B5, DIM_A
REF = 294.0
TYP = REF - 4 * IN                     # note 1: 4" below the floor line, except as noted
UP = REF + 4 * IN                      # "(+4)": 4" above the finished floor (RULES 129)
M5, M6, M7 = REF - 5 * IN, REF - 6 * IN, REF - 7 * IN

# ---------------------------------------------------------------- shapes (inches: d, bf, tf, tw), the 1966 Manual (= src/gen/steel.ts SHAPES)
SH = {
    '8B13': (8.0, 4.0, 0.254, 0.23), '8B15': (8.12, 4.015, 0.314, 0.245), '8WF17': (8.0, 5.25, 0.308, 0.23),
    '10WF21': (9.9, 5.75, 0.34, 0.24), '10WF25': (10.08, 5.76, 0.43, 0.252), '10WF54': (10.12, 10.028, 0.618, 0.368), '10WF89': (10.88, 10.275, 0.998, 0.615),
    '12B19': (12.16, 4.0, 0.35, 0.235), '12B22': (12.31, 4.03, 0.425, 0.26), '14B22': (13.72, 5.0, 0.335, 0.23), '16B31': (15.84, 5.525, 0.44, 0.275),
    '12WF27': (11.96, 6.5, 0.4, 0.24), '12WF31': (12.09, 6.525, 0.465, 0.265), '12WF36': (12.24, 6.56, 0.54, 0.305), '12WF45': (12.06, 8.042, 0.576, 0.336),
    '12WF50': (12.19, 8.077, 0.641, 0.371), '12WF53': (12.06, 9.995, 0.576, 0.345), '12WF58': (12.19, 10.014, 0.641, 0.359), '12WF65': (12.12, 12.0, 0.606, 0.39),
    '12WF72': (12.25, 12.04, 0.671, 0.43), '12WF79': (12.38, 12.08, 0.736, 0.47), '12WF85': (12.5, 12.105, 0.796, 0.495), '12WF92': (12.62, 12.155, 0.856, 0.545),
    '12WF99': (12.75, 12.192, 0.921, 0.582), '12WF106': (12.88, 12.22, 0.986, 0.61), '12WF120': (13.12, 12.32, 1.106, 0.71),
    '16WF40': (16.0, 7.0, 0.503, 0.307), '16WF45': (16.12, 7.04, 0.563, 0.346), '18WF64': (17.87, 8.715, 0.686, 0.403), '18WF70': (18.0, 8.75, 0.751, 0.438),
    '18WF85': (18.32, 8.838, 0.911, 0.526), '24I79.9': (24.0, 7.0, 0.871, 0.5), '18I54.7': (18.0, 6.0, 0.691, 0.46),
    '9CH13.4': (9.0, 2.43, 0.413, 0.23), '18CH42.7': (18.0, 3.95, 0.625, 0.45),
    # the boxes (type 200's section, 5-AB2-2: d, bf = the outside width, tf = PL1, tw = PL2)
    'BX16x5.5': (16.0, 5.5, 0.375, 0.75), 'BX16x5.5h': (16.0, 5.5, 0.375, 0.875), 'BX12x5.5': (12.0, 5.5, 0.375, 1.25),
}
B, BH, B12 = 'BX16x5.5', 'BX16x5.5h', 'BX12x5.5'

M = []
def m(no, a, b, at, src, top=TYP, **k): M.append(dict(no=no, a=a, b=b, at=at, src=src, top=top, **k))
def C(cid): return ('c', cid)
def G(no, n=None): return ('g', no, n)
def X(v, what='a splice'): return ('x', v, what)
def SD(no, n=None): return ('side', no, n)
cx = lambda c: CB[c]['x']
cz = lambda c: CB[c]['z']
col = lambda w: f'column {w}\'s line'

ICOL_N = {-90: '1100', -70: '1101', -50: '1102', -30: '1103', -10: '1104', 10: '1105', 30: '1106', 50: '1107', 70: '1108', 90: '1109'}
ICOL_S = {-90: '1200', -70: '1201', -50: '1202', -30: '1203', -10: '1204', 10: '1205', 30: '1206', 50: '1207', 70: '1208', 80: '1209'}
# --- north band: the wall to the 1100 row -------------------------------------------------------------------------------------------
NJ = dict(zip(range(-90, 100, 10), (5612, 5611, 5626, 5629, 5627, 5625, 5626, 5630, 5626, 5625, 5627, 5629, 5626, 5625, 5626, 5629, 5628, 5823, 5716)))
XN = lambda x: E(24, 3) if x == 80 else E(13, 5) if x == 90 else float(x)
for x, no in NJ.items():
    wc = str(103 + 3 * (x + 90) // 10)
    how = {80: '"24\'-3"" (the NE stair\'s west side)', 90: '"13\'-5"" (2" east of 157\'s centre line)'}.get(x, f'on {col(wc)} (its string)')
    m(no, C(wc), C(ICOL_N[x]) if x in ICOL_N else G('N1100', XN(x)), XN(x), how, **(dict(cover=1) if x in (60, 70) else {}))
for x, no in zip(range(-90, 90, 20), (5621, 5621, 5824, 5824, 5820, 5622, 5622, 5622, 5822)): m(no, C(ICOL_N[x]), C(ICOL_N[x + 20]), S(176, 2), '"176\'-2"" (the 1100 row)', tag='N1100')
NB = lambda x: G(NJ[x], XN(x))
for x0, z, t in ((-90, -90.0, 'on 457\'s line'), (-80, -90.0, 'on 457\'s line'), (-20, S(201, 1), '"201\'-1""'), (-10, S(201, 1), '"201\'-1""')): m(5332, NB(x0), NB(x0 + 10), z, t)
m(None, NB(80), NB(90), S(197, 2), '"197\'-2"", 10WF21, no number: "Std. conn. (17.4K)"', shape='10WF21', plan=('17.4K', '17.4K'))
# --- the corners ---------------------------------------------------------------------------------------------------------------------
m(5634, C('101'), G(5601, -96.667), E(200, 3), '"200\'-3"" (101\'s line)'); m(5601, C('459'), NB(-90), -96.667, col('459'))
m(None, NB(90), C('201'), S(201, 0), '"201\'-0"", 8B15, no number; at 201 detail 771 (6-AB1-260)', shape='8B15', plan=('17.4K', '771B'), tag='NE201')
m(5634, C('159'), G('NE201'), E(6, 11), '"6\'-11"" (159\'s line)')
t633 = 'no row in Book 5: ASSUMED as 5634'
m(5633, C('359'), G(5601, 96.667), E(200, 3), f'"200\'-3"" (359\'s line); {t633}'); m(5633, C('301'), G(5559), E(6, 11), f'"6\'-11"" (301\'s line); {t633}')
# --- west and east of the north middle -------------------------------------------------------------------------------------------------
for z, no, wc in [(-90, 5602, '457'), (-80, 5602, '454')]: m(no, C(wc), NB(-90), float(z), col(wc))
for z, no, wc in [(-70, 5602, '451'), (-60, 5603, '448'), (-50, 5602, '445')]: m(no, C(wc), G(5794), float(z), col(wc))
m(5604, C('442'), C('500'), -40.0, '442 / 500\'s line')
for z, no, wc in [(-90, 5557, '203'), (-80, 5557, '206')]: m(no, NB(90), C(wc), float(z), col(wc))
for z, no, wc in [(-70, 5557, '209'), (-60, 5558, '212')]: m(no, G(5784), C(wc), float(z), col(wc))
m(5557, G(5784), C('215'), (-54.0, -50.0), 'to column 215, its west end 4\'-0" north of 215\'s line (skewed)', axis=0)
m(5608, C('509'), C('218'), -40.0, '509 / 218\'s line')
t62 = '"6\'-3"" (SCA-10 reads 6\'-1")'
m(5332, G('NE201'), G(5557, -90.0), E(6, 3), t62); m(5332, G(5557, -90.0), G(5557, -80.0), E(6, 3), t62)
m(5332, G(5557, -80.0), G(5557, -70.0), E(6, 3), t62); m(5332, G(5557, -70.0), G(5558), E(6, 3), t62)
# --- north middle: the 1100 row to the core's outer line / the 500 row ------------------------------------------------------------------
NM = (5794, 5793, 5792, 5789, 5790, 5789, 5790, 5789, 5788, 5787, 7267, 7268, 5782, 5786, 5782, 5786, 5783, 5785, 5784)
for x, no in zip(range(-90, 100, 10), NM):
    s_ = C('500') if x == -90 else C('509') if x == 90 else G(5600) if x in (-80, -70) else G(5607) if x in (70, 80) else G('O50')
    m(no, C(ICOL_N[x]) if x in ICOL_N else G('N1100', x), s_, float(x), 'on ' + (f'{ICOL_N[x]}\'s line' if x in ICOL_N else 'its wall column\'s line'))
m(5600, C('500'), G('WL'), -40.0, '500\'s row ("143\'-7"")'); m(5607, G('EL'), C('509'), -40.0, '509\'s row')
# --- the west and east bands -------------------------------------------------------------------------------------------------------------
for z, no, wc in [(-30, 5594, '439'), (-20, 5595, '436'), (-10, 5594, '433'), (0, 5594, '430'), (10, 5596, '427'), (20, 5597, '424'), (30, 5594, '421')]: m(no, C(wc), G('WL'), float(z), col(wc))
for z, no, wc in [(-30, 5624, '221'), (-20, 5623, '224'), (-10, 5624, '227'), (0, 5624, '230'), (10, 5624, '233'), (20, 5598, '236')]: m(no, G('EL'), C(wc), float(z), col(wc))
m(5579, G('EL'), C('239'), 30.0, col('239') + ', "(-5)"', top=M5)
m(5332, G(5594, -30.0), G(5595, -20.0), E(203, 9), '"203\'-9""')
# the sunken east bay
s5 = '"(-5)"'
m(5544, G(5598), G(5579), 80.0, f'1009\'s line, {s5}', top=M5); m(5218, G(5579), C('1009'), 80.0, f'1009\'s line, {s5}', top=M5)
for a, b in ((5598, 5579), (5579, 5711), (5711, 5832)): m(5544, G(a), G(b), E(12, 4), f'"12\'-4"", {s5}', top=M5)
m(5711, C('1009'), C('242'), 40.0, f'1009 / 242\'s line, {s5}', top=M5); m(5832, G(5828), C('245'), 50.0, f'{col("245")}, {s5}', top=M5)
m(5833, G(5832), G(5374), E(10, 7), f'"10\'-7"", {s5}', top=M5); m(5932, G(5833), C('248'), 60.0, col('248') + ' (no level written: the typical -4")')
m(5374, G(5828), C('251'), 70.0, col('251')); m(5712, G('EL'), C('1009'), 40.0, '1009\'s row')
m(5332, G(5579), G(5712), E(32, 2), '"32\'-2""', tag='E322'); m(5332, G('EL'), G('E322'), S(68, 5), '"68\'-5""')
# --- south middle --------------------------------------------------------------------------------------------------------------------------
m(5604, C('418'), C('1000'), 40.0, '418 / 1000\'s line'); m(5600, C('1000'), G('WL'), 40.0, '1000\'s row')
for z, no, wc in [(50, 5602, '415'), (60, 5603, '412'), (70, 5602, '409')]: m(no, C(wc), G(5794), float(z), col(wc))
SM = (5794, 5793, 5830, 5831, 5829, 5831, 5829, 5831, 5829, 5827, 5826, 5827, 5826, 7269, 7270, 7271, 5825, 5828)
for x, no in zip(range(-90, 90, 10), SM):
    n_ = C('1000') if x == -90 else C('1009') if x == 80 else G(5600, 40.0) if x in (-80, -70) else G(5712) if x == 70 else G('O100')
    m(no, C(ICOL_S[x]) if x in ICOL_S else G('S1200', x), n_, float(x), 'on ' + (f'{ICOL_S[x]}\'s line' if x in ICOL_S else 'its wall column\'s line'))
for x, no in zip(range(-90, 70, 20), (5621,) * 4 + (5824,) * 4): m(no, C(ICOL_S[x]), C(ICOL_S[x + 20]), S(31, 0), '"31\'-0"" (the 1200 row)', tag='S1200')
m(5373, C('1208'), C('1209'), S(31, 0), '"31\'-0"" (the 1200 row)', tag='S1200')
# --- south band -----------------------------------------------------------------------------------------------------------------------------
SJ = dict(zip(range(-90, 100, 10), (5614, 5616, 5615, 5617, 5614, 5618, 5614, 5619, 5620, 5613, 5620, 5619, 5620, 5613, 5614, 5606, 5609, 5609, 5605)))
for x, no in SJ.items():
    wc = str(357 - 3 * (x + 90) // 10); m(no, C(wc), G(5374) if x == 90 else C(ICOL_S[x]) if x in ICOL_S else G('S1200', x), float(x), col(wc))
SB = lambda x: G(SJ[x], float(x))
for z, no, wc in [(80, 5602, '406'), (90, 5602, '403'), (96.667, 5601, '401')]: m(no, C(wc), SB(-90), float(z), col(wc))
for z, no, wc in [(80, 5557, '254'), (90, 5557, '257'), (96.667, 5559, '259')]: m(no, SB(90), C(wc), float(z), col(wc))
for x, z, t in ((-90, S(23, 7), '"23\'-7""'), (-80, S(13, 7), '"13\'-7""'), (10, S(4, 7), '"4\'-7""'), (20, S(4, 7), '"4\'-7""')): m(5332, SB(x), SB(x + 10), z, t)
m(5332, G(5557, 80.0), G(5557, 90.0), E(8, 7), '"8\'-7""')

# --- the core -------------------------------------------------------------------------------------------------------------------------------
# the outer lines ("146'-10"", "60'-4""): spliced 3'-0" from 502 / 503, 506 / 507 (445A); at 504 / 505 the beams stop beside the column (364A / B)
for row, z, txt, nos in (('50', S(146, 10), '146\'-10"', (3127, 3126, 3128, 2984, 3159, 3160, 3161)), ('100', S(60, 4), '60\'-4"', (3162, 3163, 3164, 2986, 3165, 3166, 3167))):
    c = lambda k: row + str(k)
    v = [cx(c(2)) + 3, cx(c(3)) - 3, cx(c(6)) + 3, cx(c(7)) - 3]; sp = lambda i, n: X(v[i], f'splice 445A with {n}, 3\'-0" from the column')
    ends = [(('xo', c(1)), sp(0, nos[1])), (sp(0, nos[0]), sp(1, nos[2])), (sp(1, nos[1]), ('b', c(4))), (('b', c(4)), ('b', c(5))), (('b', c(5)), sp(2, nos[5])), (sp(2, nos[4]), sp(3, nos[6])), (sp(3, nos[5]), ('xo', c(8)))]
    for i, (a, b) in enumerate(ends): m(nos[i], a, b, z, f'the core\'s outer line "{txt}"', tag=f'O{row}{i + 1}', axis=0)
# the west and east lines ("170'-9 1/2"", "36'-4 1/2""), beside the columns: spliced 3'-9 1/2" from 601 / 901, 3'-0" from 701 / 801 (445A)
d1, d2 = 3 + 9.5 * IN, 3.0
zs = [cz('601') + d1, cz('701') - d2, cz('801') + d2, cz('901') - d1]
for x, txt, cn, cs, nos, tag in ((E(170, 9.5), '170\'-9 1/2"', '501', '1001', (3106, 3112, 3153, 3111, 3133), 'WL'), (E(36, 4.5), '36\'-4 1/2"', '508', '1008', (3158, 3157, 3156, 3155, 3154), 'EL')):
    ends = [('xo', cn)] + [X(v, 'splice 445A') for v in zs] + [('xo', cs)]
    for k, no in enumerate(nos): m(no, ends[k], ends[k + 1], x, f'"{txt}", beside the columns; splices 3\'-9 1/2" from the 600 / 900 columns, 3\'-0" from the 700 / 800 columns', tag=tag, axis=1)
# the inner lines ("141'-8 1/4"", "65'-5 3/4""): at 502, 503, 506, 507 and 1002, 1003, 1006, 1007 the two beams stop 9" each side of the
# column's centre line, the box between them (254B / C)
ZN, ZS = S(141, 8.25), S(65, 5.75)
for row, z, txt, nos, det in (('50', ZN, '141\'-8 1/4"', (3129, 3130, 3131, 3132, 3168, 3169), '254C'), ('100', ZS, '65\'-5 3/4"', (3170, 3171, 3172, 3146, 3173, 3174), '254B')):
    c = lambda k: row + str(k); n9 = lambda k: ('b', c(k), 6 * IN, 3 * IN)          # 254's section a-a: the web cut back 9" off the centre line, the flanges run on to 6" (5" inside a 22" column's edge)
    for no, a, b in zip(nos, (('xo', c(1)), n9(2), n9(3), ('xo', c(5)), n9(6), n9(7)), (n9(2), n9(3), ('xo', c(4)), n9(6), n9(7), ('xo', c(8)))):
        m(no, a, b, z, f'"{txt}", beside the columns\' ends; 9" clear of the centre lines where a box comes to the column ({det})', tag=f'I{row}', axis=0)
XW, XE = E(106, 9.5), E(100, 4.5)
TW, TE = '"106\'-9 1/2""', '"100\'-4 1/2""'
m(4862, G(3136, 'W'), G(3136, 'E'), ZN, 'on the "141\'-8 1/4"" line'); m(4865, G(3054), G(2650), ZS, 'on the "65\'-5 3/4"" line')
# 500 - 600
for f, i in ((159, 9), (138, 9), (117, 9), (89, 5), (68, 5), (47, 5)): m(91, G('I50'), G('R6'), E(f, i), f'"{f}\'-{i}""', shape=B)
for c5, c6, f, i in (('502', '602', 149, 3), ('503', '603', 128, 3), ('506', '606', 78, 11), ('507', '607', 57, 11)): m(90, C(c5), C(c6), E(f, i), f'"{f}\'-{i}""', shape=B)
for x, t, c5, c6 in ((XW, TW, '504', '604'), (XE, TE, '505', '605')): m(3136, ('xo', c5), ('b', c6), x, f'{t}, beside {c5} / {c6}; butts on the beam south of it at {c6}\'s centre line (350C)')
# the 600 line ("127'-2""), 24I79.9, beside the columns' south faces; spliced 3'-0" from 602 / 603, 606 / 607 (409A)
Z6, Z9 = S(127, 2), S(80, 0)
p6 = [cx('602') + 3, cx('603') - 3, cx('606') + 3, cx('607') - 3]; p9 = [cx('902') + 3, cx('903') - 3, cx('906') + 3, cx('907') - 3]
SPL = lambda v, n, d='409A': X(v, f'splice {d} with {n}, 3\'-0" from the column')
for no, a, b, tg in ((3139, ('xo', '601'), SPL(p6[0], 3140), 'a'), (3140, SPL(p6[0], 3139), SPL(p6[1], 3151), 'b'), (3151, SPL(p6[1], 3140), ('xo', '604'), 'c'),
                     (3152, ('xo', '605'), SPL(p6[2], 2559), 'd'), (2559, SPL(p6[2], 3152), SPL(p6[3], 2560), 'e'), (2560, SPL(p6[3], 2559), ('xo', '608'), 'f')): m(no, a, b, Z6, '"127\'-2""', tag='R6' + tg, axis=0)
m(4862, G(3122), G(3124), Z6, 'on the "127\'-2"" line')
# 600 - 700: the (+4) beams (4" above the floor) and the 12B22s between them
R6, R7 = G('R6'), G('R7')
def up(no, x, a, b): m(no, a, b, E(*x), f'"{x[0]}\'-{x[1]}"" "(+4)"', top=UP)
up(2561, (169, 2), ('over', '601', 'R6'), C('701')); up(2575, (38, 0), ('over', '608', 'R6'), C('708'))
for no, x in ((2562, (165, 6)), (2562, (148, 7)), (2566, (139, 3)), (2566, (121, 9)), (2570, (84, 10)), (2570, (67, 11)), (2573, (58, 7)), (2573, (41, 8))): up(no, x, R6, R7)
for no, x, c in ((2564, (144, 11), '702'), (2565, (142, 11), '702'), (2568, (118, 1), '703'), (2569, (88, 6), '706'), (2546, (64, 3), '707'), (2572, (62, 3), '707')): up(no, x, R6, C(c))
for no, xs in ((2542, ((162, 4), (151, 9))), (2545, ((136, 1), (124, 11))), (2543, ((81, 8), (71, 1))), (2547, ((55, 5), (44, 10)))):
    for x in xs: m(no, R6, R7, E(*x), f'"{x[0]}\'-{x[1]}""')
m(2969, G(2545, 'W'), G(2545, 'E'), S(124, 0), '"124\'-0""'); m(3141, R6, C('703'), E(117, 0), '"117\'-0""'); m(3119, G(3141), G(3122), S(116, 6.5), '"116\'-6 1/2""')
m(3122, ('b', '604'), G(3142), XW, TW); m(3124, ('b', '605'), G(3142), XE, TE)
m(3121, G(3124), G(3123), S(116, 1.5), '"116\'-1 1/2"" (9[13.4)', back=-1); m(3123, R6, C('706'), E(89, 7), '"89\'-7""')
# the 700 line ("106'-11 1/4""): beside the box beams of 702, 703 and 707 (294A, 331A), at 706 into 3134's web (337A)
Z7 = S(106, 11.25)
m(3101, C('701'), SD(3105, 'W'), Z7, '"106\'-11 1/4"", to the box beam at 702 (294A)', tag='R7a', axis=0)
m(3102, SD(3105, 'W'), SD(3110), Z7, '"106\'-11 1/4"", the box beam at 702 to the one at 703 (294A / 331A)', tag='R7b', axis=0)
m(3103, G(3134), SD(3105, 'E'), Z7, '"106\'-11 1/4"", 3134 at 706 (337A) to the box beam at 707 (294A)', tag='R7c', axis=0)
m(3104, SD(3105, 'E'), C('708'), Z7, '"106\'-11 1/4"", from the box beam at 707 (294A)', tag='R7d', axis=0)
m(3120, C('703'), C('704'), S(107, 3), '"107\'-3"" "(-7)"', top=M7); m(3142, C('704'), C('705'), S(107, 3), '"107\'-3"" (704 / 705\'s row)'); m(3125, C('705'), C('706'), S(108, 4), '"108\'-4""')
# 700 - 800
for f, i in ((162, 4), (151, 9), (136, 1), (124, 11), (81, 8), (71, 1), (55, 5), (44, 10)): m(3100, R7, G('R8'), E(f, i), f'"{f}\'-{i}""')
m(3105, C('702'), C('802'), E(143, 11), '702 / 802\'s centre line ("143\'-11"")', shape=B12); m(3105, C('707'), C('806'), E(63, 3), '707 / 806\'s centre line ("63\'-3"")', shape=B12)
m(3110, C('703'), C('803'), E(117, 1), '"117\'-1""', shape=B12); m(3109, G(3142), G('R8c'), XW, TW)
m(3108, C('705'), C('804'), E(99, 2), '"99\'-2"" (705 / 804\'s centre line)'); m(3134, C('706'), C('805'), E(89, 7), '"89\'-7""'); m(598, G(3108), G(3134), S(101, 7.5), '"101\'-7 1/2""')
# the 800 line ("95'-11 1/2""), between the north-south beams south of the 800 columns
Z8 = S(95, 11.5)
for no, a, b, tg in ((3113, ('xo', '801'), G(4899), 'a'), (3114, G(4899), G(4900), 'b'), (3115, G(4900), G(4902), 'c'), (3116, G(4902), G(4903), 'd'), (3117, G(4903), G(4905), 'e'), (3118, G(4905), ('xo', '807'), 'f')):
    m(no, a, b, Z8, '"95\'-11 1/2""', tag='R8' + tg, axis=0)
# 800 - 900
for f, i in ((161, 10), (151, 10), (135, 3), (126, 7), (71, 1), (54, 4), (45, 4)): m(2693, G('R8'), G('R9'), E(f, i), f'"{f}\'-{i}""')
for no, a, x, t in ((4899, C('802'), E(143, 11), '"143\'-11"" (802\'s centre line)'), (4900, C('803'), E(117, 7), '"117\'-7"" (803\'s centre line)'), (4901, G('R8'), cx('904'), 'on 904\'s centre line, as drawn (no string)'),
                    (4902, C('804'), E(99, 2), '"99\'-2"" (804\'s centre line)'), (4903, C('805'), E(89, 0.5), '"89\'-0 1/2"" (805\'s centre line)'), (4904, G('R8'), cx('906'), 'on 906\'s centre line, as drawn (no string)'),
                    (4905, C('806'), E(63, 3), '"63\'-3"" (806\'s centre line)')): m(no, a, G('R9'), x, t, axis=1)
# the 900 line ("80'-0""): spliced 3'-0" from 902 / 903, 906 / 907 (401B) and 8" past 3054's / 2650's lines (435A, the sheet's "8"")
e9W, e9E = XW + 8 * IN, XE - 8 * IN
S4 = lambda v, n: SPL(v, n, '401B')
S5 = lambda v, n, w: X(v, f'splice 435A with {n}, "8"" from {w}\'s line')
for no, a, b, tg in ((3147, ('xo', '901'), S4(p9[0], 3148), 'a'), (3148, S4(p9[0], 3147), S4(p9[1], 3149), 'b'), (3149, S4(p9[1], 3148), S5(e9W, 4864, 3054), 'c'), (4864, S5(e9W, 3149, 3054), S5(e9E, 3150, 2650), 'x'),
                     (3150, S5(e9E, 4864, 2650), S4(p9[2], 3175), 'd'), (3175, S4(p9[2], 3150), S4(p9[3], 2541), 'e'), (2541, S4(p9[3], 3175), ('xo', '908'), 'f')): m(no, a, b, Z9, '"80\'-0""', tag='R9' + tg, axis=0)
# 900 - 1000
for f, i in ((159, 9), (138, 9), (68, 5), (47, 5)): m(93, G('R9'), G('I100'), E(f, i), f'"{f}\'-{i}""', shape=B)
for c9, c10, f, i in (('902', '1002', 149, 3), ('906', '1006', 78, 11), ('907', '1007', 57, 11)): m(92, C(c9), C(c10), E(f, i), f'"{f}\'-{i}""', shape=B)
m(3138, C('903'), C('1003'), E(128, 3), '"128\'-3"" (903\'s centre line; 1003\'s own is "128\'-4"")', shape=BH); m(3135, G('R9'), G('I100'), E(117, 9), '"117\'-9""', shape=BH)
m(3054, G('R9c'), ('xo', '1004'), XW, TW + ', beside 904 / 1004'); m(2650, G('R9d'), ('xo', '1005'), XE, TE + ', beside 905 / 1005')
m(3145, G('R9'), G('I100'), E(89, 6), '"89\'-6""'); m(3143, G(2650), G(3145), S(71, 1.5), '"71\'-1 1/2""')
m(110, G('I100'), G('O100'), E(120, 1), '"120\'-1"" "(-6)"', top=M6); m(2552, G('I100'), G('O100'), E(89, 11), '"89\'-11""')
# the pipe shaft between 503 and 504: SA-7 "see 20-AB-3": two 18[42.7 back to back over the shaft's gap, their webs' backs on the strings, the flanges
# away from each other (sec. d-d), into a north-south beam at "110'-8""
s3 = '20-AB-3 (SA-7 sends there): '
m(None, G('O503'), G('I50'), E(110, 8), s3 + '"110\'-8"" "(-6)"; the sheet writes "18 I 23.0", no such size: 18I54.7, the lightest 18" I (ASSUMED)', top=M6, shape='18I54.7', ref20='20-AB-3', tag='P110')
bf2 = 3.95 / 2 * IN
for z, t, bk in ((S(145, 6), '145\'-6"', 1), (S(142, 10), '142\'-10"', -1)): m(None, C('503'), G('P110'), round(z - bk * bf2, 4), s3 + f'18[42.7 (-6), its web\'s back on "{t}"', top=M6, shape='18CH42.7', back=bk, ref20='20-AB-3')

# ---------------------------------------------------------------- place, then write
members, notes = place(M, SH, B5)
def sh(s): return dict(zip(('d', 'bf', 'tf', 'tw'), (v * IN for v in SH[s])))
parts = []
def part(lo, hi, g, src): parts.append(dict(lo=[round(min(a, b), 5) for a, b in zip(lo, hi)], hi=[round(max(a, b), 5) for a, b in zip(lo, hi)], g=g, src=src, tag=g))
def where(d, e):
    """a support's centre line along the member: the column's centre, or the girder's web"""
    t = d['ends'][e]
    return (CB[t['id']]['x'], CB[t['id']]['z'])[d['ax']] if t['to'] == 'col' else members[t['gi']]['p']['a'][d['ax']]
# Book 5's supports against the ends as placed: a "K" connection stands on a beam, 101 / 102 / 759 - 761 on a column, a splice on a splice
WANT = lambda det: 'beam' if det.endswith('K') or det[:3] in ('172', '450', '464', '472') else 'col' if det[:3] in ('101', '102', '111', '283', '759', '760', '761') else 'splice' if det in ('445A', '409A', '401B', '435A') else None
out_m = []
for d in members:
    r = B5.get(d['no']) if d['no'] else None; no = d['no']; ax = d['ax']; bt = r['type'] if r else None
    sched = (dict(type=bt, fy=r['fy'], shape=r['shape'] or r['size'], left=r['left'], right=r['right'], remark=r['remark'], page=r['page'], studs=r['studs']) if r
             else dict(type=100, fy=36, shape=d['shape'], left=d['plan'][0], right=d['plan'][1], remark='on SA-7 itself', page='SA-7', studs=None) if d.get('plan') else None)
    if r:
        for e, k in (('a', 'left'), ('b', 'right')):
            w = WANT(r[k])
            if w and d['ends'][e]['to'] != w: notes.append(f'CHECK {no} ({d["src"]}) end {e}: Book 5 has {r[k]}, placed on {d["ends"][e]["to"]} {d["ends"][e].get("id", "")}')
    o = dict(no=no, shape=d['shape'], a=[round(v, 4) for v in d['p']['a']], b=[round(v, 4) for v in d['p']['b']], top=round(d['top'], 4),
             src=f'SA-7 rev 5 {"beam " + str(no) if no else "(no number)"} ({d["shape"].replace("BX", "box ").rstrip("h")}): {d["src"]}', sched=sched, ends=d['ends'], pl=None)
    S_ = sh(d['shape']); lat = o['a'][1 - ax]; T = d['top']
    if kind(d['shape']) == 'box':
        p1, p2 = r['pl1'], r['pl2']; o['kind'] = 'box'
        o['box'] = dict(recess_top=0.5 * IN, recess_bot=1.25 * IN, pl1=[v * IN for v in p1], pl2=[v * IN for v in p2],
                        src=f'5-AB2-2 type {bt}: PL2 {p2[0]} x {p2[1]} sides, PL1 {p1[0]} x {p1[1]} between them, 1/2" down from the top, 1 1/4" up from the bottom')
        if bt in (201, 204):
            z_, t_ = (S(134, 5.5), '"134\'-5 1/2""') if bt == 204 else (S(72, 8.5), '"72\'-8 1/2""')
            o['box']['bplate'] = dict(at=z_, w=4.75 * IN, t=0.25 * IN, len=2.0, src=f'5-AB2-2.1 type {bt}: PL 4 3/4 x 1/4 x 2\'-0" on top, centred on {t_}')
        if bt == 208:                                        # a bracket on the box's top at "72'-8 1/2"": 10" high, 2'-0" long
            z_ = S(72, 8.5); g = f'plate:208:{no}'; w = 5.5 / 2 * IN; h = 4.25 / 2 * IN
            src = f'{no}: 5-AB2-2 type 208: the bracket on top at "72\'-8 1/2"", 10" high: 2 PL 9 3/4 x 1/4 x 2\'-0", PL 5 1/2 x 1/4 x 2\'-0" on them, 3 PL 4 1/4 x 1/4 between'
            for q in (-1, 1): part((lat + q * h, T, z_ - 1), (lat + q * (h + 0.25 * IN), T + 9.75 * IN, z_ + 1), g, src)
            part((lat - w, T + 9.75 * IN, z_ - 1), (lat + w, T + 10 * IN, z_ + 1), g, src)
            for k in (-1, 0, 1): part((lat - h, T, z_ + k * 0.95 - .125 * IN), (lat + h, T + 9.75 * IN, z_ + k * 0.95 + .125 * IN), g, src)
    elif kind(d['shape']) == 'chan': o['kind'] = 'chan'; o['back'] = d.get('back', 1)
    if d.get('cover'): o['cover'] = dict(w=10 * IN, t=0.375 * IN, len=20.0, src='SA-7 "C.PL 10 x 3/8 x 20\'-0", see beam type 400" (5-AB2-10): under the bottom flange, centred on the beam (no dimension A)')
    # web holes: from a support's centre line
    a0 = o['a'][ax]; sg = 1 if o['b'][ax] > a0 else -1                                  # 'a' the left (south / west) support
    def hole(c, y=-6.0, **k): return dict(t=round((c - a0) * sg, 4), y=round(y * IN, 4), r=0.25, **k)
    if bt == 415:
        o['holes'] = [hole(where(d, 'b') - sg * (DIM_A[no] + 9 - k)) for k in range(10)]
        o['holes_src'] = f'5-AB2-23 type 415: 10 - 6" dia. holes through the web @ 1\'-0", centred 6" down, the last {DIM_A[no]:.2f} ft from the right support\'s centre line'
    if bt == 416:
        o['holes'] = [hole(where(d, 'a') + sg * (DIM_A[no] + k)) for k in range(5)]
        o['holes_src'] = f'5-AB2-23 type 416: 5 - 6" dia. holes through the web @ 1\'-0", centred 6" down, the first {DIM_A[no]:.2f} ft from the left support\'s centre line'
    if bt == 417:
        o['holes'] = [hole(where(d, 'b') - sg * (1 + k)) for k in range(4, -1, -1)]
        o['holes_src'] = '5-AB2-23 type 417: 5 - 6" dia. holes through the web @ 1\'-0", centred 6" down, the last 1\'-0" from the right support\'s centre line'
    if bt == 470:
        cR = where(d, 'b'); at = [9.5]
        for v in (2 + 4 / 12, 2 + 2 / 12, 2.0, 1 + 10 / 12): at.append(at[-1] + v)      # the five slots' centres, from the right support back
        Ls = (18, 16.5, 15, 13.5, 12); t0 = at[-1] + 6 + 10 / 12
        o['holes'] = [hole(cR - sg * (t0 + k * 10 * IN)) for k in range(4, -1, -1)] + [hole(cR - sg * at[k], y=-8.5, s=round((Ls[k] - 6) / 2 * IN, 4)) for k in range(4, -1, -1)]
        o['holes_src'] = '5-AB2-23 type 470: 5 - 6" dia. holes @ 10", centred 6" down, then 5 slots 6" high, centred 8 1/2" down, 1\'-0" to 1\'-6" long, the last 9\'-6" from the right support\'s centre line'
        g = 'plate:470'; src = f'{no}: 5-AB2-23 type 470: PL 10 x 3/8 on the top flange and L 6 x 4 x 3/8 each side of the web just above the slots, both 9" past the end slots'
        u = sorted((cR - sg * (at[0] - 18 * IN), cR - sg * (at[4] + 15 * IN))); e0 = T - 5.5 * IN      # the slots' top edge; the 6" leg out level on it, the 4" leg up the web (ASSUMED)
        part((lat - 5 * IN, T, u[0]), (lat + 5 * IN, T + .375 * IN, u[1]), g, src)
        for q in (-1, 1):
            w0 = lat + q * S_['tw'] / 2
            part((w0, e0, u[0]), (w0 + q * 6 * IN, e0 + .375 * IN, u[1]), g, src); part((w0, e0 + .375 * IN, u[0]), (w0 + q * .375 * IN, e0 + 4 * IN, u[1]), g, src)
    if d.get('ref20'): o['ref20'] = d['ref20']
    # the clearances the details give: 364A / B's ends 1/2" off the 14WF61 piece's web, 350C's two beams 1/4" off the column's centre line (as B2)
    if sched:
        for e_, k_ in (('a', 'left'), ('b', 'right')):
            if o['ends'][e_]['to'] == 'beside' and sched[k_] in ('364A', '364B', '350C') and 'at' not in o['ends'][e_]:
                g_, w_ = ((0.375 / 2 + 0.5) * IN, '1/2" off the 14WF61 piece\'s web (364A / B, ASSUMED clearance)') if sched[k_] != '350C' else (0.25 * IN, '1/4" off the column\'s centre line: the butt of 350C\'s two beams (ASSUMED gap)')
                o[e_][ax] = round(o[e_][ax] + (sg if e_ == 'a' else -sg) * g_, 4); o['ends'][e_]['held'] = w_
    out_m.append(o)
# 20-AB-3's bracing angles under the channels: L 3 x 2 x 5/16 at 5'-0" at most, "along entire channel span clear of piping"; three are drawn
ch = [o for o in out_m if o['shape'] == '18CH42.7']; x0, x1 = max(o['a'][0] for o in ch), min(o['b'][0] for o in ch); eb = ch[0]['top'] - 18 * IN
zN, zS = S(145, 6) - 3.95 * IN, S(142, 10) + 3.95 * IN
for k in range(1, 4):
    x = x0 + (x1 - x0) * k / 4; src = '20-AB-3 Det. B / sec. d-d: L 3 x 2 x 5/16 across under the two channels, welded, its 3" leg down; the three the plan draws, evenly spaced (at most 5\'-0")'
    part((x - 1 * IN, eb - 5 / 16 * IN, zN), (x + 1 * IN, eb, zS), 'plate:20AB3', src); part((x - 1 * IN, eb - 3 * IN, zN), (x - 11 / 16 * IN, eb - 5 / 16 * IN, zS), 'plate:20AB3', src)
# 472L as 19-A-910 (a revision after fabrication) cut it: the beam's upper part off 9" from the girder's web line (scaled), a piece of 8WF31 in its place;
# 19-A-901: 2559's left end, its flanges cut to 3/4" off the web for 1'-6" on the side the sheet draws below (the south, ASSUMED)
for o in out_m:
    for e_, k_ in (('a', 'left'), ('b', 'right')):
        if (o['sched'] or {}).get(k_) == '472L': o['ends'][e_]['tf'] = round((9 - sh(next(q for q in out_m if q['no'] == o['ends'][e_]['id'])['shape'])['tw'] / IN / 2) * IN, 4)
    if o['no'] == 2559: o['ends']['a']['cut'] = dict(len=1.5, side=1, ax=1, keep=.75 * IN, at='19-A-901')
# v2.8.2: every end's plates, angles and bolts as Book 6 details it (connections.py, with conn_b2's and conn_b1's own details)
import connections, conn_b1
from place import CORE_P, COLS, box, piece, is_box, col_face, col_span
KIN = {'16B31': 13 / 16, '14B22': 13 / 16, '12B22': 3 / 4, '12B19': 11 / 16, '8B13': 9 / 16, '8B15': 5 / 8, '8WF17': 11 / 16, '10WF21': 0.69, '10WF25': 0.81, '12WF27': 0.88, '12WF36': 1.0, '16WF40': 1.0, '16WF45': 1.06,
       '24I79.9': 1.625, '18I54.7': 1.375}
def axis_(q): return 0 if abs(q['b'][0] - q['a'][0]) > abs(q['b'][1] - q['a'][1]) else 1
DET20 = {'18CH42.7': dict(left='20A', right='20B'), '18I54.7': dict(left='20B', right='20B')}      # 20-AB-3: "20-AB-16 Dtl. A (35K)" at 503, "Dtl. B (35K)" at the other ends
cm = [dict(o, sched=o['sched'] or (DET20.get(o['shape']) if o['no'] is None else None)) for o in out_m]
connections.FINE.update(end=1.0, toe=1.0, g364=2.5, skew=True, own=True)          # (v2.8.5)
conns = connections.build(cm, [], sh, axis_, CB, col_face, extra=dict(k=KIN, x73=1e9, span=col_span, lap=True, hook=conn_b1.make(dict(piece=lambda cid: piece(CORE_P[cid], 293.5) if is_box(cid, 293.5) else {}))))
notes += conns['notes']
# 20-AB-3 Det. C: 3131's end at 504 reinforced: L 6 x 4 x 3/8 x 1'-0" between the flanges at the column's edge, its 4" leg on the web, its 6" leg on to the column's side
o = next(q for q in out_m if q['no'] == 3131); S_ = sh('16B31'); c = CB['504']; x = c['x'] - c['sx'] / 2; zw = o['b'][1] - S_['tw'] / 2; em = o['top'] - S_['d'] / 2; t_ = .375 * IN
src = '3131 at 504: 20-AB-3 Det. C / sec. e-e "Reinforce support": L 6 x 4 x 3/8 x 1\'-0" welded 1/4 to the web and 5/16 to the column\'s side'
part((x - t_, em - .5, zw - .5), (x, em + .5, zw), 'conn:detC', src); part((x - 4 * IN, em - .5, zw - t_), (x - t_, em + .5, zw), 'conn:detC', src)
# SA-7 "For Sect. V see SA-6": the shelf angles on the (+4) beams
vv = conn_b1.shelf_angles([o for o in out_m if o['shape'].startswith('18WF')], out_m, conns['parts'] + parts, conns['bolts'], sh, axis_, [box(c) for c in COLS])
parts += vv; notes.append(f'section V-V (SA-6): {len(vv) // 2} lengths of L 3 x 2 x 5/16 on the (+4) beams; 20-AB-3 Det. C at 504')
# v2.8.5: a seat or a flange splice level under the deeper of two beams leaves the shallower one's flange over 1/16" off it: a fill between them, as wide as they lap
_fl = []
for m in out_m:
    if m.get('kind') == 'box' or m['shape'].startswith('BX'): continue
    S_ = sh(m['shape']); ax_ = axis_(m); lat_ = m['a'][1 - ax_]; u0, u1 = sorted((m['a'][ax_], m['b'][ax_])); B_ = m['top'] - S_['d']
    if abs(m['b'][1 - ax_] - lat_) > .01: continue
    ea_, eb_ = (m['ends'].get('a') or {}), (m['ends'].get('b') or {}); lo_, hi_ = (ea_, eb_) if m['a'][ax_] <= m['b'][ax_] else (eb_, ea_)
    u0 += lo_.get('bf') or 0; u1 -= hi_.get('bf') or 0          # (its bottom flange as it is cut back at its ends)
    f0, f1 = (lat_ - S_['bf'] / 2, lat_ + S_['bf'] / 2) if S_.get('kind') != 'chan' else (lat_, lat_)
    _fl.append((m, B_, (u0, u1, f0, f1) if ax_ == 0 else (f0, f1, u0, u1)))
_n, _seen = 0, {}
for p in conns['parts']:
    if p['tag'].endswith((':seatPL', ':flangePL')): _seen.setdefault((p['g'], p['hi'][1]), []).append(p)
for (g_, e_), ps in _seen.items():
    own = [b for b in conns['bolts'] if b['ax'] == 1 and min(b['c0'], b['c1']) < e_ + .001 and max(b['c0'], b['c1']) > e_ + .003 and any(p['lo'][0] < b['p'][0] < p['hi'][0] and p['lo'][2] < b['p'][1] < p['hi'][2] for p in ps)]
    for m, B_, r in _fl:
        gap = B_ - e_; laps = []
        if not IN / 16 < gap < 1.5 * IN: continue
        for p in ps:
            x0, x1, z0, z1 = max(r[0], p['lo'][0]), min(r[1], p['hi'][0]), max(r[2], p['lo'][2]), min(r[3], p['hi'][2])
            if x1 - x0 > .1 * IN and z1 - z0 > .1 * IN: laps.append((x0, z0, x1, z1))
        if not laps: continue
        x0, z0, x1, z1 = (f([v[k] for v in laps]) for k, f in enumerate((min, min, max, max)))          # (a seat built in pieces: one fill over them)
        if any(q['tag'].endswith(':fill') and abs(q['lo'][1] - e_) < .1 * IN and min(q['hi'][0], x1) - max(q['lo'][0], x0) > 1e-3 and min(q['hi'][2], z1) - max(q['lo'][2], z0) > 1e-3 for q in conns['parts']): continue          # (its detail lays its own)
        if not any(x0 < b['p'][0] < x1 and z0 < b['p'][1] < z1 for b in own): continue
        parts.append(dict(lo=[round(x0, 5), round(e_, 5), round(z0, 5)], hi=[round(x1, 5), round(B_, 5), round(z1, 5)], g=g_, tag=ps[0]['tag'].rsplit(':', 1)[0] + ':fill',
                          src=ps[0]['src'] + f"; a fill {gap / IN:.2f}\" under {m['no']}'s flange (the plate stands level under the deeper beam beside it; ASSUMED)")); _n += 1
notes.append(f'{_n} fills under a shallower beam on a shared seat or splice plate (v2.8.5)')
nos = sorted({d['no'] for d in members if d['no']})
notes.append(f'B1 (SA-7 rev 5): {len(members)} members, {len(nos)} numbers')
out = dict(level='B1', name='Service Level framing (El 294), SA-7 rev 5', ref=REF, typ=TYP, shapes={k: dict(zip(('d', 'bf', 'tf', 'tw'), v)) for k, v in SH.items()},
           source='tools/plans/b1_framing.py (SA-7 rev 5; Book 5 5-AB1; Book 20 20-AB-3)', members=out_m, posts=[], angles=[], conn_parts=conns['parts'] + parts, bolts=conns['bolts'], notes=notes)
if __name__ == '__main__':
    json.dump(out, open(os.path.join(ROOT, 'data', 'tower_a', 'b1_framing.json'), 'w', newline='\n'), indent=1)
    print(len(out_m), 'members;', len(nos), 'numbers'); [print(' ', n) for n in notes]
