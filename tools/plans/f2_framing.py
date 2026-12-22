"""Tower A, Floor 2 (the Plaza Level, El 332'-0"): SA-10 rev 5, "Framing Plan Floor 2", v2.10.1: steel in place.
This file is the core (rows 500 - 1000, the core's edge girders), its members square to the axes, through place.py; f2_outer.py is the rest: the west and east floors, the balconies,
every skewed beam (the core's 18 diagonals too) and the built-up girders whose depth changes.  Both write one level, data/tower_a/f2_framing.json.
Note 1: "Beams at -6 1/2" below reference floor line except as noted": El 331'-5 1/2".

A channel's string is taken to its back, the side its sign's web is drawn on (as the intermediate level's).

usage: python tools/plans/f2_framing.py [noconn]      writes data/tower_a/f2_framing.json"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import f1_book5, f2_book5
f1_book5.R.clear(); f1_book5.R.update(f2_book5.R)                   # f1_common reads its level's schedule through this table
import place as P
import f1_common
from f1_common import *
REF = f1_common.REF = 332.0
U = json.load(open(os.path.join(ROOT, 'data', 'upper.json')))['core']['A']      # the core columns above the El 313 splice
for cid, c in CORE_P.items(): c['pieces'] = c['pieces'] + U[cid]
TYP = REF - 6.5 * IN
SH.update({
    '16WF96': (16.32, 11.533, 0.875, 0.535), '18WF60': (18.24, 7.558, 0.695, 0.416), '8B13': SH['8B13'], '12WF27': (11.96, 6.5, 0.4, 0.24), '18WF55': (18.12, 7.532, 0.63, 0.39),
    'BX18x8': (18.0, 8.0, 1.125, 0.375), 'BX18x4': (18.0, 4.0, 0.375, 0.75)})
def bu(no):
    """a type 300 girder: PL 1 (w, t) its flanges, PL 2 (h, t) its web"""
    (w, t), (h, tw) = B5[no]['pl1'], B5[no]['pl2']; k = f'BU{h + 2 * t:g}x{w:g}x{t:g}x{tw:g}'; SH[k] = (h + 2 * t, w, t, tw); return k
_box = f1_common.box_shape
def box_shape(no):
    r = B5[no]
    if r['type'] == 300: return bu(no)
    if r['type'] == 220: return 'BX18x8'
    if r['pl2'] and r['pl2'][0] == 18: return 'BX18x4'
    return _box(no)
f1_common.box_shape = box_shape

pl = Plan(TYP); m = pl.m
cz = lambda c: CB[c]['z']; cx = lambda c: CB[c]['x']
half = lambda s: SH[s][1] / 2 * IN
back = lambda shape, at, bk: round(at - bk * SH[shape][1] / 2 * IN, 4)
CWx, CEx = E(170, 4.5), E(36, 9.5); tW, tE = '"170\'-4 1/2""', '"36\'-9 1/2""'
q8 = .125 * IN
cut = lambda v, w: X(round(v, 4), w)

# --- the core's edge girders, spliced on their columns' centres (883A - 885A, 887A), at the corners 7 1/2" and more off the 48 x 14 I's and the 42 x 14 I's line (886A, 879A) ---------
for x, t, col, nos in ((CWx, tW, '1', (3002, 3003, 3004, 3005, 3006)), (CEx, tE, '8', (3011, 3010, 3009, 3008, 3007))):
    rows = ['601', '701', '801', '901'] if col == '1' else ['608', '708', '807', '908']
    n0 = -40.0 + 8 * IN if col == '1' else cz('508') + 8.25 * IN
    ends = [n0] + [cz(c) for c in rows] + [40.0 - 8 * IN]
    lab = ['the corner joint (886A)' if col == '1' else 'the corner joint (879A)'] + [f'the splice on {c}\'s centre' for c in rows] + ['the corner joint (886A)']
    for i, no in enumerate(nos):
        m(no, cut(ends[i] + (q8 if i else 0), lab[i]), cut(ends[i + 1] - (q8 if i < 4 else 0), lab[i + 1]), x, t, axis=1, tag=f'E{col}{i}')
EW, EE = G('E1'), G('E8')
# --- rows 500 and 1000: the trusses' lower girders and the channels --------------------------------------------------------------------------------------------------------------------
Z5, Z10, ZC5, ZC10 = S(143, 7), S(63, 7), S(141, 5.5), S(65, 8.5)
def sp(c, sd, d, det): return cut(cx(c) + sd * (d + q8), f'spliced {d:.2f} ft from {c}\'s centre ({det})')
D8, D3 = 28 * IN, 23 * IN                                           # 815B 2'-4", 378B 1'-11"
bx = lambda c, sd: cut(cx(c) + sd * (CB[c]['sx'] / 2 + .75 * IN), f'3/4" off {c}, between its two plates (818A / 380B)')
for r, z, tz, nos in (('50', Z5, '"143\'-7""', (1909, 1910, 1911, 1912, 1913, 1914)), ('100', Z10, '"63\'-7""', (1915, 1916, 1917, 1918, 1919, 1920))):
    c = lambda k: r + str(k)
    for no, k in zip(nos, (1, 2, 3, 5, 6, 7)):
        L_, R_ = B5[no]['left'], B5[no]['right']; f = lambda k_, sd, d: bx(c(k_), sd) if d == '818A' else cut(cx(c(k_)) + sd * 19 * IN, f'1\'-7" from {c(k_)}\'s centre, between its two plates (380B)') if d == '380B' else sp(c(k_), sd, D8 if d == '815B' else D3, d)
        m(no, f(k, 1, L_), f(k + 1, -1, R_), z, tz, axis=0, tag=f'T{r}{k}')
m(3000, C('504'), C('505'), Z5, '"143\'-7"", between 504 and 505'); m(3013, C('1004'), C('1005'), Z10, '"63\'-7"", between 1004 and 1005')
over = lambda c, sd: cut(cx(c) - sd * (P.piece(CORE_P[c], TYP - .5)['B'] / 2 - P.piece(CORE_P[c], TYP - .5)['T2'] - 1) * IN, f'past {c}\'s centre, 1" inside its far plate (376A)')
Q15 = '15CH40.0'
# their ends at the columns are short stubs of the same plates, welded to the column (C.P.: 815B, 378B); the boxes (818A, 380B) go to the column themselves
for r, z, nos in (('50', Z5, (1909, 1910, 1911, 1912, 1913, 1914)), ('100', Z10, (1915, 1916, 1917, 1918, 1919, 1920))):
    for no, k in zip(nos, (1, 2, 3, 5, 6, 7)):
        if B5[no]['type'] == 220: continue
        for c_, sd, det in ((r + str(k), 1, B5[no]['left']), (r + str(k + 1), -1, B5[no]['right'])):
            f = cut(cx(c_) + sd * CB[c_]['sx'] / 2, f'welded to {c_}\'s face (C.P., {det})'); s = cut(cx(c_) + sd * ({'815B': D8}.get(det, D3) - q8), f'the splice ({det})')
            m(None, *((f, s) if sd > 0 else (s, f)), z, f'the stub of {no} on {c_}: plates as the girder\'s ({det})', shape=bu(no), plan=(det, det), axis=0, tag=f'S{no}{sd}')
for r, z, tz, nos, bk, bn in (('50', ZC5, '"141\'-5 1/2""', (4038, 2916, 2917, 2918, 2919, 4039), 1, 1857), ('100', ZC10, '"65\'-8 1/2""', (4038, 2916, 2917, 2918, 2919, 4039), -1, 1861)):
    c = lambda k: r + str(k)
    for no, k in zip(nos, (1, 2, 3, 5, 6, 7)):
        def en(k_, sd): return over(c(k_), sd) if k_ in (1, 4, 5, 8) else SD(1935 if (r, k_) == ('100', 3) else bn, E(*{2: (149, 3), 3: (128, 3), 6: (78, 11), 7: (57, 11)}[k_]))
        m(no, en(k, 1), en(k + 1, -1), back(Q15, z, bk), tz + ' (the channel\'s back)', back=bk, axis=0, tag=f'K{r}{k}')
        # the struts 12[20.7 between girder and channel at the thirds (DET. 799; 798 at the boxes): "3 equal spaces typical"
        if k != 4:
            a_, b_ = cx(c(k)) + CB[c(k)]['sx'] / 2, cx(c(k + 1)) - CB[c(k + 1)]['sx'] / 2
            for j in (1, 2):
                d_ = '798' if no in (2918, 2917) and nos.index(no) == (3 if r == '50' else 2) else '799'
                m(None, G(f'T{r}{k}'), G(f'K{r}{k}'), round(a_ + (b_ - a_) * j / 3, 4), f'a strut 12[20.7 at a third of the bay {c(k)} - {c(k + 1)} ("3 equal spaces typical"; detail {d_}, 6-AB1-305: its top 1 1/2" under the girder\'s)', shape='12CH20.7', back=1,
                  top=TYP - 1.5 * IN, plan=(d_, d_), axis=1)
# --- 500 - 600 and 900 - 1000 ------------------------------------------------------------------------------------------------------------------------------------------------------------
Z6, Z9, Z7, Z8 = S(127, 1.5), S(80, .5), S(106, 8.5), S(96, 2)
t6, t9, t7, t8 = '"127\'-1 1/2""', '"80\'-0 1/2""', '"106\'-8 1/2""', '"96\'-2""'
L6, L7, L8, L9 = G('L6'), G('L7'), G('L8'), G('L9')
for f, i in ((159, 9), (138, 9), (117, 9), (89, 5), (68, 5), (47, 5)): m(1856, G('K50'), L6, E(f, i), f'"{f}\'-{i}""')
for c5, c6, f, i in (('502', '602', 149, 3), ('503', '603', 128, 3), ('506', '606', 78, 11), ('507', '607', 57, 11)): m(1857, C(c5), C(c6), E(f, i), f'"{f}\'-{i}""')
for f, i in ((159, 9), (138, 9), (117, 9), (68, 5), (47, 5)): m(1860, L9, G('K100'), E(f, i), f'"{f}\'-{i}""')
for c9, c10, f, i in (('902', '1002', 149, 3), ('906', '1006', 78, 11), ('907', '1007', 57, 11)): m(1861, C(c9), C(c10), E(f, i), f'"{f}\'-{i}""')
m(1935, C('903'), C('1003'), E(128, 3), '"128\'-3"" "Beam" (1003\'s own is "128\'-4"")')
XW, XE_ = E(106, 11.5), E(100, 2.5); sW, sE = '"106\'-11 1/2""', '"100\'-2 1/2""'
g5 = lambda z, s: cut(z + s * (half('16WF96') + .5 * IN), '1/2" off the 16WF96\'s flange, on the column\'s shelf (377B)')
m(1858, g5(Z5, 1), L6, XW, f'{sW} (1938\'s string; the sheet writes none at 1858), beside 504 (377B: "cope flange at floor 2")', axis=1); m(3014, g5(Z5, 1), L6, XE_, f'{sE}, beside 505 (377B)', axis=1)
m(1938, L9, g5(Z10, -1), XW, f'{sW}, beside 1004 (377B)', axis=1); m(1859, L9, g5(Z10, -1), XE_, f'{sE}, beside 1005 (377B)', axis=1)
m(3001, G(1858), G(3014), ZC5, '"141\'-5 1/2"", between 1858 and 3014 (377B)', axis=0); m(3012, G(1938), G(1859), ZC10, '"65\'-8 1/2"", between 1938 and 1859 (377B)', axis=0)
UP = REF + 4 * IN
m(2951, C('504'), C('505'), S(145, 10.5), '"145\'-10 1/2"" "(+4)"', top=UP); m(2951, C('1004'), C('1005'), S(61, 3.5), '"61\'-3 1/2"" "(+4)"', top=UP)
t17 = '8B13, no number, "Std. conn. 17.4k ea. end", "Relocate beams" (rev. K)'
m(None, G(1858), G(3014), S(138, 1.5), f'"138\'-1 1/2"", {t17}', shape='8B13', plan=('17.4K', '17.4K'), axis=0); m(None, G(1858), G(3014), S(132, 2), f'"132\'-2"", {t17}', shape='8B13', plan=('17.4K', '17.4K'), axis=0)
m(1862, L9, G('K100'), E(89, 6), '"89\'-6""'); m(1902, G(1859), G(1862), S(71, 1.5), '"71\'-1 1/2""'); m(2948, G(1938), G(1859), S(70, 11.5), '"70\'-11 1/2""')
# --- the 600 line and the 900 line: from edge girder to edge girder beside the columns, spliced as drawn ------------------------------------------------------------------------------
def line(tag, z, txt, cs, nos, mid, dets):
    v = [cx(cs[0]) + 3, cx(cs[1]) - 50 * IN, mid, cx(cs[2]) + 50 * IN, cx(cs[3]) - 3]; w = [f'{cs[0]} + 3\'-0"', f'{cs[1]} - 4\'-2"', 'the middle', f'{cs[2]} + 4\'-2"', f'{cs[3]} - 3\'-0"']
    e = lambda i, s: cut(v[i] + s * q8, f'the splice at {w[i]} ({dets[i]})')
    for i, no in enumerate(nos): m(no, EW if i == 0 else e(i - 1, 1), EE if i == 5 else e(i, -1), z, txt, tag=tag + 'abcdef'[i], axis=0)
line('L6', Z6, t6, ('602', '603', '606', '607'), (1921, 1922, 1923, 1924, 1925, 1926), E(104, 0), ('205H, 408A', '811C, 401C', '408A', '811C, 401C', '205H, 408A'))
line('L9', Z9, t9, ('902', '903', '906', '907'), (1927, 1928, 1929, 1930, 1931, 1932), E(103, 7), ('205H, 414B', '813B, 414B', '414B', '813D, 414B', '205H, 414B'))
# --- 600 - 700 ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
X1 = lambda no, f, i, a=L6, b=L7: m(no, a, b, E(f, i), f'"{f}\'-{i:g}""')
for no, f, i in ((3018, 162, 1.5), (1863, 151, 11.5), (1870, 135, 10.5), (1863, 125, 1.5), (3025, 81, 5.5), (1865, 71, 3.5), (1872, 55, 2.5), (1865, 45, .5)): X1(no, f, i)
m(1864, L6, C('702'), E(143, 11), '"143\'-11""'); m(1871, L6, C('707'), E(63, 3), '"63\'-3""'); m(1866, L6, C('703'), E(117, .5), '"117\'-0 1/2""'); m(1873, L6, C('706'), E(89, 7), '"89\'-7""')
Zr = S(107, 3); tr = '"107\'-3""'
m(1867, L6, G(1890), E(106, 9), '"106\'-9"", against 1890 beside 704 (208G)'); m(1868, L6, cut(cz('705') + 14 * IN, '1\'-2" past 705\'s centre, along its face (807B)'), E(100, 5), '"100\'-5"", along 705\'s face', axis=1)
Zt = S(116, 11); tt = '"116\'-11"" "(-9)"'; T9 = REF - 9 * IN
at = lambda no, f, i: G(no, E(f, i))
for a, b in ((G(3003), at(3018, 162, 1.5)), (at(1863, 151, 11.5), at(1864, 143, 11)), (at(1864, 143, 11), at(1870, 135, 10.5)), (at(1863, 125, 1.5), at(1866, 117, .5)), (at(1873, 89, 7), at(3025, 81, 5.5)),
             (at(1865, 71, 3.5), at(1871, 63, 3)), (at(1871, 63, 3), at(1872, 55, 2.5)), (at(1865, 45, .5), G(3010))): m(66, a, b, Zt, tt, top=T9, axis=0)
m(3021, at(1870, 135, 10.5), at(1863, 125, 1.5), Zt, '"116\'-11""', axis=0); m(3023, at(3025, 81, 5.5), at(1865, 71, 3.5), Zt, '"116\'-11""', axis=0)
m(1903, G(1866), G(1867), S(116, 6.5), '"116\'-6 1/2""'); m(3030, G(1867), G(1868), S(117, 3), '"117\'-3""'); m(1869, G(1868), G(1873), back('9CH13.4', S(121, 4.5), 1), '"121\'-4 1/2"" (9[13.4)', back=1)
# --- the 700 line and the row of 704 / 705 --------------------------------------------------------------------------------------------------------------------------------------------------
m(1904, ('xo', '701'), SD(1881), Z7, t7 + ', beside 701 (338F) to the 18 x 4 that runs through to 702 (294C)', tag='L7a', axis=0); m(1905, SD(1881), SD(1876), Z7, t7 + ', from the 18 x 4 at 702 (294C) to the one at 703 (282D)', tag='L7b', axis=0)
m(1907, SD(1879), SD(1882), Z7, t7 + ', from 1879 at 706 (337C) to the 18 x 4 that runs through to 707 (294C)', tag='L7c', axis=0); m(1908, SD(1882), ('xo', '708'), Z7, t7 + ', from the 18 x 4 at 707 (294C), beside 708 (338F)', tag='L7d', axis=0)
m(1906, C('703'), C('704'), Zr, f'{tr} "(-7)", 704 / 705\'s row', top=REF - 7 * IN); m(1890, C('704'), G(1868), Zr, f'{tr}, 704 / 705\'s row, to 1868 (807B)', axis=0); m(1894, C('705'), C('706'), S(107, 11.5), '"107\'-11 1/2""')
# --- 700 - 800 ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
for no, f, i in ((1874, 162, 1.5), (3015, 151, 11.5), (1874, 135, 10.5), (1880, 125, 1.5), (1883, 81, 5.5), (1875, 71, 3.5), (1883, 55, 2.5), (1875, 45, .5)): X1(no, f, i, L7, L8)
m(1881, C('702'), C('802'), E(143, 11), '702 / 802\'s centre line ("143\'-11"")'); m(1882, C('707'), C('806'), E(63, 3), '707 / 806\'s centre line ("63\'-3"")'); m(1876, C('703'), C('803'), E(117, 1), '"117\'-1""')
m(1877, G(1890), L8, E(106, 9), '"106\'-9"", from 1890 beside 704 (208G)'); m(1878, C('705'), C('804'), E(99, 2), '705 / 804\'s centre line ("99\'-2"")'); m(1879, C('706'), C('805'), E(89, 7), '1873\'s line ("89\'-7"")')
m(598, G(1878), G(1879), S(101, 7), '"101\'-7""')
# --- the 800 line, between the beams that run up to the columns (287H), and 800 - 900 -------------------------------------------------------------------------------------------------------
for no, a, b, k in ((1885, EW, G(1888), 'a'), (1887, G(1888), G(1891), 'b'), (1889, G(1891), G(1895), 'c'), (1893, G(1895), G(1900), 'd'), (1898, G(1900), G(1901), 'e'), (1899, G(1901), EE, 'f')): m(no, a, b, Z8, t8, tag='L8' + k, axis=0)
for no, f, i in ((1884, 162, 1.5), (3020, 151, 11.5), (1884, 135, 10.5), (3020, 125, 1.5), (3033, 106, 9), (3027, 81, 5.5), (1897, 71, 3.5), (3027, 55, 2.5), (1897, 45, .5)): X1(no, f, i, L8, L9)
for no, a, x, t in ((1888, '802', E(143, 11), '802\'s line ("143\'-11"")'), (1891, '803', E(117, 7), '"117\'-7""'), (1895, '804', E(99, 2), '804\'s line ("99\'-2"")'), (1900, '805', E(89, .5), '805\'s line ("89\'-0 1/2"")'), (1901, '806', E(63, 3), '806\'s line ("63\'-3"")')):
    m(no, C(a), L9, x, t, axis=1)
m(598, at(3020, 151, 11.5), G(1888), S(88, 9), '"88\'-9""'); m(598, at(1897, 71, 3.5), G(1901), S(83, 4), '"83\'-4""')
m(598, G(1901), at(3027, 55, 2.5), S(88, 9), '"88\'-9"" (the sheet writes 593 over 8B13; Book 5\'s 8B13 is 598: ASSUMED 598)')

def hook(out, part, parts, notes):
    """the edge girders' inner flange halves, cut back along the columns, are cut on past 701 / 708 where 1904 / 1908 end on the columns' outer faces (338F)"""
    for o in out:
        if o['no'] in (3004, 3009): o['ends']['b']['cut'].update(len=round(abs(Z7 + SH['18WF60'][1] / 2 * IN + .5 * IN - o['b'][1]), 4), src='338F: 1904 / 1908 end on the column\'s outer face')

if __name__ == '__main__':
    J = finish(pl, 'F2', 'Floor 2, the Plaza Level (El 332), SA-10 rev 5', 'SA-10 rev 5', 'tools/plans/f2_framing.py + f2_outer.py (SA-10 rev 5; Book 5 5-AB1, 5-AB2; Book 6)', hook=hook)
    if os.path.exists(os.path.join(ROOT, 'tools', 'plans', 'f2_outer.py')) and 'core' not in sys.argv:
        import f2_outer, f2_trusses; f2_outer.add(J); f2_trusses.add(J)
        if 'noconn' not in sys.argv: import f2_core, f2_joints; f2_core.before(J); f2_joints.add(J)
        if os.path.exists(os.path.join(ROOT, 'data', 'tower_a', 'f2_concrete.json')): import stud_check; stud_check.take_out(J, 'f2'); stud_check.shorten(J, 'f2')
        f2_outer.write(J)
