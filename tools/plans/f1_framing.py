"""Tower A, Floor 1 framing (SA-8 rev 4, "Framing Plan Floor 1 (Elev. 310')"), v2.9.1: steel in place.  Every member at the position its dimension
string gives (RULES 111), its shape, type and supports from Book 5 (f1_book5.py).  Readings: docs/readings/f1_framing.md (the plan), f1_details.md
(Book 6: where an end stops), f1_sources.md (why the steel's top is -10 1/2").  The engine is place.py, the writer f1_common.py.

usage: python tools/plans/f1_framing.py      writes data/tower_a/f1_framing.json"""
from f1_common import *
TYP = REF - 10.5 * IN                  # note 1, its first figure worn off: -10 1/2" (f1_sources.md)
HI, TUBE = REF - 4.5 * IN, REF - 13.5 * IN      # 5288 "(-4 1/2")"; the 6 x 4 boxes "(-1'-1 1/2")"
pl = Plan(TYP); m = pl.m
back_ = lambda s, at, bk: round(at - bk * SH[s][1] / 2 * IN, 4)      # a channel's string on its back, the side its sign's web is drawn on (as 20-AB-4's plan and Sec. d-d show)
cx = lambda c: CB[c]['x']
col = lambda w: f'column {w}\'s line'

ICOL_N = {-90: '1100', -70: '1101', -50: '1102', -30: '1103', -10: '1104', 10: '1105', 30: '1106', 50: '1107', 70: '1108', 90: '1109'}
ICOL_S = {-90: '1200', -70: '1201', -50: '1202', -30: '1203', -10: '1204', 10: '1205', 30: '1206', 50: '1207', 70: '1208', 80: '1209'}
# --- north band: the wall to the 1100 row -------------------------------------------------------------------------------------------
NJ = dict(zip(range(-90, 100, 10), (5319, 5303, 5301, 5311, 5301, 5303, 5301, 5311, 5301, 5303, 5301, 5311, 5301, 5303, 5301, 5311, 5301, 5303, 5319)))
for x, no in NJ.items():
    wc = str(103 + 3 * (x + 90) // 10); m(no, C(wc), C(ICOL_N[x]) if x in ICOL_N else G('N1100', x), float(x), f'on {col(wc)}')
for x in range(-90, 90, 20): m(5310, C(ICOL_N[x]), C(ICOL_N[x + 20]), S(176, 2), '"176\'-2"" (the 1100 row)', tag='N1100')
NB = lambda x: G(NJ[x], float(x))
t36 = '16WF36, no number, "26.5K conn. each end"'
m(None, NB(70), NB(80), S(196, 0), f'"196\'-0"", {t36}', shape='16WF36', plan=('26.5K', '26.5K'), tag='N196')
m(None, G('N196'), G('N1100'), E(30, 6), f'"30\'-6"", {t36}', shape='16WF36', plan=('26.5K', '26.5K'))
# --- north middle: the 1100 row to the 500 row / the core's outer line --------------------------------------------------------------------
NM = (5321, 5307, 5309, 5304, 5306, 5304, 5306, 5304, 5306, 5304, 5306, 5304, 5306, 5304, 5306, 5304, 5309, 5307, 5321)
for x, no in zip(range(-90, 100, 10), NM):
    s_ = C('500') if x == -90 else C('509') if x == 90 else G(5324, -40.0) if x in (-80, -70) else G(5325) if x in (70, 80) else G('O50')
    m(no, C(ICOL_N[x]) if x in ICOL_N else G('N1100', x), s_, float(x), 'on ' + (f'{ICOL_N[x]}\'s line' if x in ICOL_N else 'its wall column\'s line'))
m(5322, C('442'), C('500'), -40.0, '442 / 500\'s line'); m(5324, C('500'), G('WL'), -40.0, '500\'s row')
m(5325, G('EL'), C('509'), -40.0, '509\'s row'); m(5323, C('509'), C('218'), -40.0, '509 / 218\'s line')
# --- the west band ------------------------------------------------------------------------------------------------------------------------
m(5314, C('459'), NB(-90), -96.667, col('459'))
for z, no, wc in [(-90, 5312, '457'), (-80, 5312, '454')]: m(no, C(wc), NB(-90), float(z), col(wc))
for z, no, wc in [(-70, 5312, '451'), (-60, 5313, '448'), (-50, 5312, '445')]: m(no, C(wc), G(5321, -90.0), float(z), col(wc))
SP = -102.376 + .5 * IN                # the spandrel's inner plate, its face at x = -102.376 (the wall's spandrel C), the beam 1/2" off it (772A)
s772 = 'off the spandrel (772A, 6-AB1-261), no column there'
m(5326, C('439'), G('WL'), -30.0, col('439'))
m(5328, X(SP, s772), G('WL'), S(126, 11), f'"126\'-11"", {s772}'); m(5958, X(SP, s772), G('W172'), S(120, 3), f'"120\'-3"", {s772}, to the "172\'-10"" line')
m(5957, C('433'), G('WL'), -10.0, col('433'))
m(5328, X(SP, s772), G('WL'), S(106, 11), f'"106\'-11"", {s772}'); m(5958, X(SP, s772), G('W172'), S(100, 3), f'"100\'-3"", {s772}, to the "172\'-10"" line')
m(5326, C('427'), G('WL'), 10.0, col('427')); m(5327, C('424'), G('WL'), 20.0, col('424')); m(5326, C('421'), G('WL'), 30.0, col('421'))
m(5322, C('418'), C('1000'), 40.0, '418 / 1000\'s line'); m(5324, C('1000'), G('WL'), 40.0, '1000\'s row')
for z, no, wc in [(50, 5312, '415'), (60, 5313, '412'), (70, 5312, '409')]: m(no, C(wc), G(5321, -90.0), float(z), col(wc))
for z, no, wc in [(80, 5312, '406'), (90, 5312, '403'), (96.667, 5314, '401')]: m(no, C(wc), G(5318), float(z), col(wc))
# the "172'-10"" line, between the west beams
XB = E(172, 10); s1, s2 = S(126, 11), S(106, 11)
for no, a, b in ((5390, G(5324, -40.0), G(5326, -30.0)), (5387, G(5326, -30.0), G(5328, s1)), (5959, G(5328, s1), G(5957)), (5386, G(5957), G(5328, s2)),
                 (5959, G(5328, s2), G(5326, 10.0)), (5385, G(5326, 10.0), G(5327)), (5384, G(5327), G(5326, 30.0)), (5960, G(5326, 30.0), G(5324, 40.0))):
    m(no, a, b, XB, '"172\'-10""', tag='W172', axis=1)
# --- the east band ------------------------------------------------------------------------------------------------------------------------
m(5317, NB(90), C('201'), -96.667, col('201'))
for z, no, wc in [(-90, 5315, '203'), (-80, 5315, '206')]: m(no, NB(90), C(wc), float(z), col(wc))
for z, no, wc in [(-70, 5315, '209'), (-60, 5316, '212'), (-50, 5315, '215')]: m(no, G(5321, 90.0), C(wc), float(z), col(wc))
for z, no, wc in [(-30, 5961, '221'), (-20, 5962, '224'), (-10, 5963, '227'), (20, 5962, '236'), (30, 5961, '239')]: m(no, G('EL'), C(wc), float(z), col(wc))
m(5964, G('EL'), C('233'), S(92, 10), '"92\'-10"" (233\'s own line is "93\'-7"")', axis=0)
m(5966, G(5963), G(5964), E(28, 8.5), '"28\'-8 1/2""'); m(5965, G(5963), G(5964), E(18, 11), '"18\'-11""'); m(5950, G(5965), C('230'), 0.0, col('230'))
for f, i, t in ((109, 11, '109\'-11"'), (95, 8.75, '95\'-8 3/4"')): m(5288, G(5966), G(5965), S(f, i), f'"{t}" "(-4 1/2")"', top=HI)
m(5933, G('EL'), C('1009'), 40.0, '1009\'s row'); m(5949, C('1009'), C('242'), 40.0, '1009 / 242\'s line')
m(5332, G(5961, 30.0), G(5933), E(34, 4), '"34\'-4"" (the sheet writes 5932, in Book 5 an 8WF17; the 8B13 is 5332)')
for z, no, wc in [(50, 5950, '245'), (60, 5952, '248'), (70, 5950, '251')]: m(no, G(5954), C(wc), float(z), col(wc))
for z, no, wc in [(80, 5950, '254'), (90, 5950, '257'), (96.667, 5951, '259')]: m(no, G(5953), C(wc), float(z), col(wc))
# --- south middle -------------------------------------------------------------------------------------------------------------------------
SM = (5321, 5307, 5308, 5304, 5305, 5304, 5305, 5304, 5305, 5304, 5305, 5304, 5305, 5304, 5305, 5304, 5308, 5954)
for x, no in zip(range(-90, 90, 10), SM):
    n_ = C('1000') if x == -90 else C('1009') if x == 80 else G(5324, 40.0) if x in (-80, -70) else G(5933) if x == 70 else G('O100')
    m(no, C(ICOL_S[x]) if x in ICOL_S else G('S1200', x), n_, float(x), 'on ' + (f'{ICOL_S[x]}\'s line' if x in ICOL_S else 'its wall column\'s line'))
for x in range(-90, 70, 20): m(5310, C(ICOL_S[x]), C(ICOL_S[x + 20]), S(31, 0), '"31\'-0"" (the 1200 row)', tag='S1200')
m(5955, C('1208'), C('1209'), S(31, 0), '"31\'-0"" (the 1200 row)', tag='S1200')
# --- south band ---------------------------------------------------------------------------------------------------------------------------
SJ = dict(zip(range(-90, 90, 10), (5318, 5302, 5300, 5320, 5300, 5302, 5300, 5320, 5300, 5302, 5300, 5320, 5300, 5302, 5300, 5320, 5300, 5953)))
for x, no in SJ.items():
    wc = str(357 - 3 * (x + 90) // 10); m(no, C(wc), C(ICOL_S[x]) if x in ICOL_S else G('S1200', x), float(x), col(wc))
m(5956, C('303'), G(5951), 90.0, col('303')); m(5631, C('301'), G(5951), E(6, 11), '"6\'-11"" (301\'s line)'); m(5631, C('359'), G(5314, 96.667), E(200, 3), '"200\'-3"" (359\'s line)')
m(5632, C('101'), G(5314, -96.667), E(200, 3), '"200\'-3"" (101\'s line)'); m(5632, C('159'), G(5317), E(6, 11), '"6\'-11"" (159\'s line)')

# --- the core -----------------------------------------------------------------------------------------------------------------------------
# the outer lines, beside the columns; spliced 3'-0" (414A) east of 502, west of 503, west of 505, east of 506, west of 507
for row, z, txt in (('50', S(146, 9), '146\'-9"'), ('100', S(60, 5), '60\'-5"')):
    c = lambda k: row + str(k); nos = (1844, 1845, 1846, 1847, 1848, 1849)
    v = [cx(c(2)) + 3, cx(c(3)) - 3, cx(c(5)) - 3, cx(c(6)) + 3, cx(c(7)) - 3]; sp = lambda i, n: X(v[i], f'splice 414A with {n}, 3\'-0" from the column')
    for i, no in enumerate(nos):
        m(no, ('xo', c(1)) if i == 0 else sp(i - 1, nos[i - 1]), ('xo', c(8)) if i == 5 else sp(i, nos[i + 1]), z, f'the core\'s outer line "{txt}"', tag=f'O{row}{i + 1}', axis=0)
# the west and east lines, beside the columns, broken at the 600, 700, 800 and 900 columns' centres (234A / C)
for x, txt, cs, nos, tag in ((E(170, 5), '170\'-5"', ('501', '601', '701', '801', '901', '1001'), (1839, 1838, 1850, 1837, 1836), 'WL'),
                             (E(36, 9), '36\'-9"', ('508', '608', '708', '807', '908', '1008'), (1843, 1842, 1851, 1841, 1840), 'EL')):
    for k, no in enumerate(nos): m(no, ('xo' if k == 0 else 'b', cs[k]), ('xo' if k == 4 else 'b', cs[k + 1]), x, f'"{txt}", beside the columns', tag=tag, axis=1)
# the inner lines: the two beams 9" clear of the centre line where a box comes to the column (254A / B); spliced at "103'-7""
for row, z, txt, nos, det, spd in (('50', S(141, 8.25), '141\'-8 1/4"', (1818, 1819, 1820, 1821, 1822, 1823), '254A', '474A'), ('100', S(65, 5.75), '65\'-5 3/4"', (1812, 1813, 1814, 1815, 1816, 1817), '254B', '406')):
    c = lambda k: row + str(k); n9 = lambda k: ('b', c(k), 6 * IN, 3 * IN); mid = lambda n: X(0.0, f'splice {spd} with {n}, "103\'-7""')
    for no, a, b in zip(nos, (('xo', c(1)), n9(2), n9(3), mid(nos[2]), n9(6), n9(7)), (n9(2), n9(3), mid(nos[3]), n9(6), n9(7), ('xo', c(8)))):
        m(no, a, b, z, f'"{txt}", beside the columns\' ends ({det} where a box comes)', tag=f'I{row}', axis=0)
XW, XE = E(106, 10), E(100, 4)
TW, TE = '"106\'-10""', '"100\'-4""'
# 500 - 600
for f, i in ((159, 9), (138, 9), (117, 9), (89, 5), (68, 5), (47, 5)): m(718, G('I50'), G('R6'), E(f, i), f'"{f}\'-{i}""')
for c5, c6, f, i in (('502', '602', 149, 3), ('503', '603', 128, 3), ('506', '606', 78, 11), ('507', '607', 57, 11)): m(719, C(c5), C(c6), E(f, i), f'"{f}\'-{i}""')
m(720, G('I50'), G('R6'), XW, TW + ', past 604 (235B)'); m(630, G('I50'), G('R6'), XE, TE + ', past 605 (235B)')
m(13, G(720), G(630), S(138, 1.5), '"138\'-1 1/2""')
# the 600 and 900 lines, beside the columns
Z6, Z9 = S(127, 2), S(80, 0)
SPL = lambda v, n: X(v, f'splice 401B with {n}, 3\'-0" from the column')
def line(tag, z, txt, cs, nos, spd):
    p = [cx(cs[1]) + 3, cx(cs[2]) - 3, cx(cs[3]) + 3, cx(cs[4]) - 3]; mid = lambda n: X(0.0, f'splice {spd} with {n}, "103\'-7""')
    ends = [(('xo', cs[0]), SPL(p[0], nos[1])), (SPL(p[0], nos[0]), SPL(p[1], nos[2])), (SPL(p[1], nos[1]), mid(nos[3])), (mid(nos[2]), SPL(p[2], nos[4])), (SPL(p[2], nos[3]), SPL(p[3], nos[5])), (SPL(p[3], nos[4]), ('xo', cs[5]))]
    for no, (a, b), t in zip(nos, ends, 'abcdef'): m(no, a, b, z, txt, tag=tag + t, axis=0)
line('R6', Z6, '"127\'-2""', ('601', '602', '603', '606', '607', '608'), (1824, 1825, 1826, 1827, 1828, 1829), '474A')
# 600 - 700
R6, R7, R8, R9 = G('R6'), G('R7'), G('R8'), G('R9')
D7 = ((162, 3), (151, 10), (136, 0), (125, 0), (81, 7), (71, 2), (55, 4), (44, 11))
for f, i in D7: m(431, R6, R7, E(f, i), f'"{f}\'-{i}""'); m(1983, R7, R8, E(f, i), f'"{f}\'-{i}""')
m(625, R6, C('702'), E(143, 11), '702\'s line ("143\'-11"")'); m(625, R6, C('707'), E(63, 3), '707\'s line ("63\'-3"")')
m(433, R6, C('703'), E(117, .5), '"117\'-0 1/2""'); m(434, R6, G(659), XW, TW + ', into 659 at 704 (368A)'); m(435, R6, G(659), XE, TE + ', into 659 at 705 (218A)'); m(436, R6, C('706'), E(89, 7), '"89\'-7""')
m(591, G(433), G(434), S(116, 6.5), '"116\'-6 1/2""'); m(592, G(435), G(436), back_('9CH13.4', S(112, 11.5), -1), '"112\'-11 1/2"" (9[13.4)', back=-1)
Zt = S(116, 11); tb = '"116\'-11"" "(-1\'-1 1/2")"'
at7 = lambda f, i: G(431, E(f, i)); w6, e6 = G(625, E(143, 11)), G(625, E(63, 3))
for no, a, b in ((68, G('WL'), at7(162, 3)), (66, at7(151, 10), w6), (66, w6, at7(136, 0)), (66, at7(125, 0), G(433)), (66, G(436), at7(81, 7)), (66, at7(71, 2), e6), (66, e6, at7(55, 4)), (67, at7(44, 11), G('EL'))):
    m(no, a, b, Zt, tb, top=TUBE, axis=0)
# the 700 line, "106'-8 1/2"": beside 701 / 708 (338D), to the boxes at 702, 703, 707 (453A, 282B), into 658 at 706; the row of 704 / 705
Z7 = S(106, 8.5); t7 = '"106\'-8 1/2""'; Zr = S(107, 3)
OFF = dict.fromkeys((660, 662, 701, 717), 1.25 * IN)          # 453A's beams 1/2" off 247C / F's plates (3/4") on the box's sides
m(660, ('xo', '701'), SD(672, 'W'), Z7, f'{t7}, to the box at 702 (453A)', tag='R7a', axis=0, off=1.25 * IN)
m(662, SD(672, 'W'), SD(646), Z7, f'{t7}, the box at 702 to the one at 703 (453A / 282B)', tag='R7b', axis=0, off=1.25 * IN)
m(701, G(658), SD(672, 'E'), Z7, f'{t7}, 658 at 706 to the box at 707 (453A)', tag='R7c', axis=0, off=1.25 * IN)
m(717, SD(672, 'E'), ('xo', '708'), Z7, f'{t7}, from the box at 707 (453A)', tag='R7d', axis=0, off=1.25 * IN)
m(736, C('703'), C('704'), Zr, '704 / 705\'s row, "107\'-3""'); m(659, C('704'), C('705'), Zr, '704 / 705\'s row, "107\'-3""'); m(676, C('705'), C('706'), S(107, 11.5), '"107\'-11 1/2""')
# 700 - 800
m(672, C('702'), C('802'), E(143, 11), '702 / 802\'s centre line ("143\'-11"")'); m(672, C('707'), C('806'), E(63, 3), '707 / 806\'s centre line ("63\'-3"")'); m(646, C('703'), C('803'), E(117, 1), '"117\'-1""')
B5[645].update(left='26.5K', right='26.5K', remark='19-A-905: the scheduled beam (370A / 218A) voided, a new one in its place')
m(651, G(659), G(853), XW, TW); m(645, G(659), G(853), E(100, 9.5), '"100\'-9 1/2"", a new 14B22 11\'-0" long, 26.5K each end (19-A-905: the scheduled beam voided)')
m(730, C('705'), C('804'), back_('9CH13.4', E(98, 11), -1), '"98\'-11"" (9[13.4)', back=-1); m(658, C('706'), C('805'), E(89, 7), '"89\'-7""'); m(598, G(730), G(658), S(101, 7.5), '"101\'-7 1/2""')
# the 800 line between the north-south beams at the columns (287F)
Z8 = S(96, 1.5)
for no, a, b, t in ((851, ('xo', '801'), G(737), 'a'), (852, G(737), G(753), 'b'), (853, G(753), G(758), 'c'), (854, G(758), G(761), 'd'), (855, G(761), G(765), 'e'), (856, G(765), ('xo', '807'), 'f')):
    m(no, a, b, Z8, '"96\'-1 1/2""', tag='R8' + t, axis=0)
# 800 - 900
for f, i in ((161, 10), (152, 10), (135, 3), (126, 7), (71, 4), (55, 4), (45, 4)): m(735, R8, R9, E(f, i), f'"{f}\'-{i}""')
for no, a, x, t in ((737, C('802'), E(143, 11), '802\'s line ("143\'-11"")'), (753, C('803'), E(117, 7), '803\'s line ("117\'-7"")'), (757, R8, cx('904'), '904\'s line ("107\'-10"")'), (758, C('804'), E(99, 2), '804\'s line ("99\'-2"")'),
                    (761, C('805'), E(89, .5), '805\'s line ("89\'-0 1/2"")'), (757, R8, cx('906'), '906\'s line ("79\'-5"")'), (765, C('806'), E(63, 3), '806\'s line ("63\'-3"")')): m(no, a, R9, x, t, axis=1)
line('R9', Z9, '"80\'-0""', ('901', '902', '903', '906', '907', '908'), (1830, 1831, 1832, 1833, 1834, 1835), '405')
# 900 - 1000
for f, i in ((159, 9), (138, 9), (68, 5), (47, 5)): m(732, R9, G('I100'), E(f, i), f'"{f}\'-{i}""')
for c9, c10, f, i in (('902', '1002', 149, 3), ('906', '1006', 78, 11), ('907', '1007', 57, 11)): m(733, C(c9), C(c10), E(f, i), f'"{f}\'-{i}""')
m(727, C('903'), C('1003'), E(128, 3), '"128\'-3"" "Beam" (1003\'s own is "128\'-4"")'); m(841, R9, G('I100'), E(117, 9), '"117\'-9""')
m(848, R9, G('I100'), XW, TW + ', past 904 (235E)'); m(849, R9, G('I100'), XE, TE + ', past 905 (235E)'); m(850, R9, G('I100'), E(89, 6), '"89\'-6""')
m(13, G(848), G(849), S(73, .5), '"73\'-0 1/2""'); m(593, G(849), G(850), S(71, 1.5), '"71\'-1 1/2""')

# --- the pipe anchor between 504 / 505 and 604 / 605 (SA-8: "20-AB-4, Added pipe anchor framing not shown") --------------------------------------------
# strings on the channels' backs: the 15[40s' in line with the columns' faces (Sec. d-d), the plan's [ signs turned with them; (-2): 2" under the floor
AN = REF - 2 * IN; s20 = '20-AB-4: '; hw = lambda s: SH[s][1] / 2 * IN; ZI = S(141, 8.25)
ZC = ZI + SH['16B31'][1] / 2 * IN + 9 * IN                          # Det. A: the web cut 45 deg. from 7" deep, 1" clear of the inner line's flange, to its full 15"
for x, t, bk, c5, c6 in ((E(107, 3), '"107\'-3""', -1, '504', '604'), (E(99, 11), '"99\'-11""', 1, '505', '605')):
    m(None, X(round(ZC, 4), f'cut down to 7" over the inner line, on to {c5} (Det. A)'), X(round(CB[c6]['z'] - CB[c6]['sz'] / 2 - .5 * IN, 4), f'1/2" off {c6}, on a 5/8" PL (Det. B)'), round(x - bk * hw('15CH40.0'), 4),
      f'{s20}{t}, 15[40.0 (-2) Fy 50', top=AN, shape='15CH40.0', back=bk, plan=('20-AB-4 B', '20-AB-4 A'), tag='PA' + c5, axis=1)
for z, t, bk in ((S(141, 3.5), '"141\'-3 1/2""', 1), (S(138, 5.5), '"138\'-5 1/2""', -1)):
    m(None, G('PA504'), G('PA505'), round(z - bk * hw('12CH25.0'), 4), f'{s20}{t}, 12[25.0 (-2) Fy 50', top=AN, shape='12CH25.0', back=bk, plan=('55K', '55K'), tag='PB', axis=0)

def anchor(out, part, parts, notes):
    """Det. A: the 15[40s' reduced ends over the inner line to 504 / 505; the 12[25s' lower corners cut over 720 and 630, which stand 3 1/2" into them"""
    d, bf, tf, tw = (v * IN for v in SH['15CH40.0'])
    for o in out:
        if o['shape'] == '15CH40.0':
            s = o['back']; xb = o['a'][0] + s * bf / 2; xi = xb - s * tw; xt = xb - s * bf; zn = min(o['a'][1], o['b'][1]); c = '504' if s < 0 else '505'
            ze = CB[c]['z'] + CB[c]['sz'] / 2 - 2 * IN; e7 = AN - 7 * IN; g = f'beam:x:cut@{c}'; src = f'SA-8 rev 4 / 20-AB-4 Det. A at {c}: the 15[40.0 cut down to 7" deep, a piece of 15[40.0 for its lower flange, on past the inner line to 2" beside the column'
            x0, x1 = sorted((xb, xi)); f0, f1 = sorted((xi, xt)); z7 = zn - 8 * IN
            P_ = [[round(zn, 5), round(AN - d, 5)], [round(zn, 5), round(AN, 5)], [round(ze, 5), round(AN, 5)], [round(ze, 5), round(e7, 5)], [round(z7, 5), round(e7, 5)]]
            parts.append(dict(lo=[round(x0, 5), round(AN - d, 5), round(ze, 5)], hi=[round(x1, 5), round(AN, 5), round(zn, 5)], g=g, src=src, tag='beam:x:cut', poly=P_, up=0))
            part((f0, AN - tf, ze), (f1, AN, zn), g, src); part((f0, e7, ze), (f1, e7 + tf, z7 + 6.4 * IN), g, src)
        if o['shape'] == '12CH25.0':
            for e in ('a', 'b'):
                q = next(b for b in out if b['no'] == (720 if o[e][0] < 0 else 630)); r = abs(o[e][0]) - abs(q['a'][0]) + sh(q['shape'])['bf'] / 2 + .5 * IN
                o['ends'][e].update(bf=round(r, 4), cope_bot=round(max(q['top'], AN - 7 * IN + tf - .25 * IN if o[e][1] < ZC else 0) - (AN - 12 * IN) + .5 * IN, 4), what=f'its lower corner cut over {q["no"]} (20-AB-16 note 2: "Cope beam flanges where required"; the cut ASSUMED)')
    notes.append('the pipe anchor (20-AB-4): 2 15[40.0, 2 12[25.0')

def shear_plates(out, part, parts, bolts, notes):
    """SA-8's "1/4" PL" notes: 6-AB7-5 at 601, 6-AB7-6 at 701, 6-AB7-9 at 501 and 1001: a 1/4" plate over the west beams' top flanges between the "172'-10"" line and the
    core's, bolted through fills to each flange, a 3/8" strip welded C.P. to the column, L 3 x 3 x 3/8 under its free edges.  It lies 3/4" up: over 515's and 202B's plates"""
    T = TYP; P0, P1 = T + .75 * IN, T + 1. * IN; xW = E(170, 5); xf = CB['601']['x'] - CB['601']['sx'] / 2; n0 = len(bolts)
    tfl = lambda no: sh(next(o for o in out if o['no'] == no)['shape'])['tf']
    def bl(x, z, db, tf_, g, src): bolts.append(dict(ax=1, p=[round(x, 5), round(z, 5)], c0=round(P1, 5), c1=round(T - tf_, 5), d=db, flat='x', g=g, src=src))
    def ell(x0, x1, z, s, g, src):                                   # the angle under the plate, its back s (+-1) toward the free edge
        part((x0, P0 - .375 * IN, z), (x1, P0, z - s * 3 * IN), g, src + '; L 3 x 3 x 3/8 under the edge, welded 5/16'); part((x0, P0 - 3 * IN, z), (x1, P0 - .375 * IN, z - s * .375 * IN), g, src)
    for cid, z5, det, wno, nw in (('601', S(126, 11), '6-AB7-5', 5387, 11), ('701', S(106, 11), '6-AB7-6', 5386, 7)):
        c = CB[cid]; zN, zS = c['z'] - c['sz'] / 2, c['z'] + c['sz'] / 2; g = f'shear:{cid}'; src = f'SA-8 "1/4\" PL {det}" at {cid}: the shear plate 1/4" between the "172\'-10"" line, 5328 and the core\'s line'
        x0, x1, z1 = XB + 1 * IN, xf - 1 * IN, z5 - 1.3 * IN; part((x0, P0, zN), (x1, P1, z1), g, src)
        wb = sh('8WF58')['bf'] / 2; z515 = z5 - 13.2 * IN
        part((x0, T, zN), (XB + wb, P0, z515), g, src + '; fill 3/4"'); part((XB + 4.05 * IN, T, z5 - sh('21WF62')['bf'] / 2), (xW - 4.2 * IN, P0, z1), g, src + '; fill 3/4"')
        zz0, zz1 = zN + 7.75 * IN, zS - 7.75 * IN; part((xW - 3.5 * IN, T, zz0), (xf, T + .375 * IN, zz1), g, src + '; PL 3/8 on the core line\'s flange, C.P. to the column'); part((xW - 3.5 * IN, T + .375 * IN, zz0), (x1, P0, zz1), g, src + '; fill 3/8"')
        for za, zb in ((zN + .1 * IN, zN + 7.6 * IN), (zS - 7.6 * IN, min(zS - .1 * IN, z1))): part((xW - 3.5 * IN, T + 5 / 16 * IN, za), (x1, P0, zb), g, src + '; fill 7/16" on 234A\'s angle')
        ell(XB + wb + .2 * IN, xW - 4.3 * IN, zN + .5 * IN, -1, g, src)
        for j in range(nw): bl(XB + 2.75 * IN, zN + (1.5 + 3 * j) * IN, .75, tfl(wno), g, src + f'; {nw} - 3/4" @ 3" to the "172\'-10"" line')
        xa, xb = XB + 5.6 * IN, xW - 5.2 * IN
        for j in range(7): bl(xa + (xb - xa) * j / 6, z5 - 2.75 * IN, .75, tfl(5328), g, src + '; 8 - 3/4" to 5328 (the first one 515\'s own bolt)')
        for j in range(8): bl(xW - 2 * IN, zz0 + 1.2 * IN + (zz1 - zz0 - 2.4 * IN) * j / 7, .75, tfl(1838), g, src + '; 8 - 3/4" to the core\'s line')
        if cid == '601':
            part((xW - 3.5 * IN, T, zS + .3 * IN), (x1, P0, z1), g, src + '; fill 3/4"')
            for j in range(2): bl(xW - 2 * IN, zS + (1.6 + 2.9 * j) * IN, .75, tfl(1838), g, src + '; 2 - 3/4" south of the column')
    for b in bolts[:n0]:                                           # 515's own top bolts under the plate's edge pass through it
        if b['ax'] == 1 and abs(b['c0'] - P0) < 1e-3 and any(XB + 1.6 * IN < b['p'][0] < xf - 1.6 * IN and CB[c]['z'] - CB[c]['sz'] / 2 < b['p'][1] < z5 - 1.9 * IN for c, z5 in (('601', S(126, 11)), ('701', S(106, 11)))): b['c0'] = round(P1, 5)
    for cid, zr, q, nn, nl in (('501', -40.0, -1, 5309, 5390), ('1001', 40.0, 1, 5308, 5960)):          # q: the outer side
        c = CB[cid]; zo, zi = c['z'] + q * c['sz'] / 2, c['z'] - q * c['sz'] / 2; g = f'shear:{cid}'; src = f'SA-8 "1/4\" PL 6-AB7-9" at {cid}: the shear plate 1/4" between {nn}, {nl}, the {"500" if q < 0 else "1000"} row and the core\'s line'
        x1 = xf - 1 * IN; zk = zr + q * 4.7 * IN
        P_ = [[-70.0, zo], [x1, zo], [x1, zi], [XB, zi], [-70.0, zk]]; P_ = [[round(a, 5), round(b, 5)] for a, b in P_]
        for quad in (P_[:2] + [[P_[1][0], P_[4][1]], P_[4]], [P_[4], [P_[1][0], P_[4][1]], P_[2], P_[3]]):
            xs, zs = [v[0] for v in quad], [v[1] for v in quad]; parts.append(dict(lo=[min(xs), round(P0, 5), min(zs)], hi=[max(xs), round(P1, 5), max(zs)], g=g, src=src, tag=g.split(':')[0], poly=quad))
        w5, w6, w3 = sh('21WF62')['bf'] / 2, sh('24WF68')['bf'] / 2, sh('8WF58')['bf'] / 2; far = zr + q * (w6 + .2 * IN); nr = zr - q * (w6 + .2 * IN)
        part((-70.0, T, zo), (-70 + w5, P0, far), g, src + '; fill 3/4"'); part((-69.95, T, zr - w6), (xW - 3.6 * IN, P0, zr + w6), g, src + '; fill 3/4"'); part((XB + .6 * IN, T, nr), (XB + w3, P0, zi), g, src + '; fill 3/4"')
        part((xf - 3 * IN, T + .375 * IN, zo - q * 14.7 * IN), (xf, P0, zi), g, src + '; PL 3/8, 3" wide, welded C.P. to the column, under the plate\'s edge')
        ell(-70 + w5 + .2 * IN, xW - 4.3 * IN, zo - q * .5 * IN, q, g, src); ell(-70 + w5 + .2 * IN, xW - 4.3 * IN, zo - q * 14.5 * IN, q, g, src); ell(XB + w3 + .2 * IN, xW - 4.3 * IN, zi + q * .5 * IN, -q, g, src)
        for j in range(9): bl(-70 + 2.75 * IN, zo - q * (1.5 + 2.9 * j) * IN, 1., tfl(nn), g, src + f'; 9 - 1" to {nn}')
        for j in range(10):
            xj = -69.6 + 2.25 * j / 9; xj = xj if abs(xj - XB) > 2.4 * IN else XB + (2.4 if xj > XB else -2.4) * IN          # (clear of the web coming in on the "172'-10"" line)
            for s in (-1, 1): bl(xj, zr + s * 2.75 * IN, 1., tfl(5324), g, src + '; 20 - 1" to 5324')
        for j in range(5): bl(XB + 2.75 * IN, nr - q * (1.6 + 2.75 * j) * IN, 1., tfl(nl), g, src + f'; 5 - 1" to {nl}')
    notes.append(f'the four 1/4" shear plates of the west side (6-AB7-5, 6, 9), {len(bolts) - n0} bolts')

def details(out):
    """ends the details cut: 434's foot off to 659's level over 368A's plates"""
    for o in out:
        if o['no'] == 434: o['ends']['a'].update(bf=round(13.4 * IN, 4), cope_bot=round((SH['16B26'][0] - SH['14B22'][0] + .625) * IN, 4), web=round(.5 * IN, 4))
        if o['no'] in (660, 662, 701, 717): o['off_'] = OFF[o['no']] / IN if o['no'] != 662 else 1.25

def clear_lines(out, part, parts, notes):
    """the east-west beams that run on beside 501 / 601 ... to the columns' outer faces stop 1/2" off the west / east lines' flanges (their strings leave the 24I's
    flange 1 1/2" inside the columns' faces, the tops level)"""
    ln = [o for o in out if o['shape'].startswith('24I')]; n = 0
    for o in out:
        if abs(o['a'][1] - o['b'][1]) > 1e-6: continue
        for e in ('a', 'b'):
            x, z = o[e]
            if o['ends'][e].get('at') != 'outer face': continue
            for l in ln:
                f = abs(l['a'][0]) - sh(l['shape'])['bf'] / 2 - .5 * IN; z0, z1 = sorted((l['a'][1], l['b'][1]))
                if x * l['a'][0] > 0 and abs(x) > f and z0 - .3 < z < z1 + .3:
                    o[e][0] = round(f * (1 if x > 0 else -1), 4); dl = abs(x - o[e][0]); o['ends'][e]['held'] = f'1/2" off {l["no"]}\'s flange (ASSUMED clearance)'; n += 1
                    if o['ends'][e].get('cut'): o['ends'][e]['cut']['len'] = round(o['ends'][e]['cut']['len'] - dl, 4)
                    break
    anchor(out, part, parts, notes); details(out)
    notes.append(f'{n} ends beside the corner columns stopped 1/2" off the west / east lines\' flanges')

if __name__ == '__main__':
    finish(pl, 'F1', 'Floor 1 framing (El 310, the concourse), SA-8 rev 4', 'SA-8 rev 4', 'tools/plans/f1_framing.py (SA-8 rev 4; Book 5 5-AB1; Book 6; Book 19 19-A-905 / 906 / 907; Book 20 20-AB-4)', hook=clear_lines, after=shear_plates,
           notes=['no web opening is scheduled or drawn on Floor 1 (Book 5 types 100, 200 - 207, 404, 600)'])
