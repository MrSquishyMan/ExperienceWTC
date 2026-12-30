"""P-J-2 rev 3 (SUB-GRADE PLAN - ZONE "J", SUB-LEVEL 5 - EL 242, TOWER "A"; 5-15-68, rev 3 of 12-19-69): the drains, soil, waste and vent lines under B6's slab.  v2.20.16
The sheet is registered on the columns (COLS: where each is drawn, in the pixels of the scan; a straight fit, its error below 0.4 ft), the lines read off it with their written centre line elevations
("CL EL."); between two elevations the pipe falls evenly, "SET DN." is a step.  P-X-27 and the foundation sheets give no more of them.  Where an end lies on a built thing (a stack, a drain) that thing's place is taken.
Note 2: these lines "terminate with a hub connection directly above the 242' slab"; note 3: "the dimensions indicated from CL of piping to CL column are approximate"."""
import json, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
OFF = dict(t1=(951, 133), t2=(2079, 133), t3=(951, 1238), t4=(2056, 1305), t5=(796, 2211), t6=(2167, 2211))      # (the tiles the readings were taken in: their corners on the scan)
COLS = [('t1', 200, 194, '103'), ('t1', 326, 193, '106'), ('t1', 573, 191, '112'), ('t1', 824, 190, '118'), ('t1', 507, 984, '501'), ('t1', 757, 982, '502'), ('t1', 1020, 980, '503'), ('t2', 322, 184, '133'), ('t2', 569, 182, '139'), ('t2', 818, 180, '145'), ('t2', 1070, 178, '151'),
        ('t2', 257, 976, '505'), ('t2', 509, 972, '506'), ('t2', 773, 970, '507'), ('t2', 1021, 966, '508'), ('t3', 512, 900, '1001'), ('t3', 763, 899, '1002'), ('t3', 1025, 896, '1003'), ('t3', 1282, 893, '1004'), ('t4', 538, 823, '1006'), ('t4', 799, 821, '1007'), ('t4', 1051, 820, '1008'), ('t4', 728, 247, '707'), ('t4', 729, 381, '806'),
        ('t5', 197, 50, '415'), ('t5', 198, 175, '412'), ('t6', 1408, 152, '248'), ('t6', 1408, 403, '254')]
C = json.load(open(os.path.join(ROOT, 'data/tower_a/columns.json'), encoding='utf-8')); XZ = {c['id']: (c['x'], c['z']) for g in ('perimeter', 'core', 'interior') for c in C[g]}
A = np.array([[OFF[t][0] + x, OFF[t][1] + y, 1] for t, x, y, _ in COLS]); B = np.array([XZ[c] for *_, c in COLS]); M, *_ = np.linalg.lstsq(A, B, rcond=None); ERR = np.abs(A @ M - B)
def at(t, x, y): return tuple(float(v) for v in np.array([OFF[t][0] + x, OFF[t][1] + y, 1]) @ M)
X = lambda t, x: at(t, x, 700)[0] if t != 't5' else at(t, x, 230)[0]
Z = lambda t, y: at(t, 700, y)[1]
F, DR = 242.0, .1; SRC = 'P-J-2 rev 3 (under the slab; read off the sheet, registered on its columns); P-X-27 rev 6: cast iron, tar coated, caulked'; ft = lambda f, i=0: f + i / 12
def lines(drain):
    """the rows of b6_plumb.json; drain(kind, x, z): a floor drain's place, told to the caller"""
    R = []
    def pipe(name, size, pts, sys='W', **k):
        P = []; last = [None] * 3
        for p in pts:
            last = [last[i] if v is None else round(float(v), 4) for i, v in enumerate(p)]; P.append(last)
        k.setdefault('src', SRC); R.append(dict(name=name, sys=sys, size=size, ins=0, pts=P, valves=[], red=[], mat='cast_iron', r=.7, buried=True, **k)); return P
    along = lambda a, b, v, y0, y1: y0 + (y1 - y0) * (v - a) / (b - a)      # (the height at v on a pipe that falls from y0 at a to y1 at b)
    # ---------------------------------------------------------------- the west outlet: the mechanical room's south half, the corridor, the janitor's closet
    zs, zw = Z('t5', 418), Z('t5', 232)                       # the main along the south; the line out through the west wall between 409 and 412
    xw, xm, x3, xb, xe = X('t5', 75), X('t5', 527), X('t4', 445), X('t4', 947), X('t4', 1314); xl = X('t3', 253)
    pipe('8" drain out through the west wall, to the subgrade\'s ejectors', 8, [(xw, ft(236, 5), zw), (X('t5', 340), ft(236, 8), None)], begin='blind', src=SRC + ': "for cont. see dwg P-J-1", ductile iron in a sleeve through the foundation wall, CL El 236\'-6", invert 236\'-2"')
    pipe('6" drain, the mechanical room, west', 6, [(X('t5', 340) + .5, ft(236, 8.2), zw), (xm - 1.3, ft(236, 9), None), (xm, ft(236, 9.3), zw + 1.3), (None, ft(237, 0), zs - 1.3), (xm + 1.3, ft(237, .3), zs), (x3 - .75, ft(237, 11), None)], joins='8" drain out through the west wall, to the subgrade\'s ejectors')
    y6 = lambda x: along(xm + 1.3, x3 - .75, x, ft(237, .3), ft(237, 11))
    pipe('5" drain, the mechanical room, south', 5, [(x3 - .25, ft(237, 11.1), zs), (xb - .3, ft(238, 4), None)], joins='6" drain, the mechanical room, west')
    y5 = lambda x: along(x3 - .25, xb - .3, x, ft(237, 11.1), ft(238, 4))
    pipe('3" drain, the mechanical room, south-east', 3, [(xb + .1, ft(238, 4.1), zs), (xe - 1.3, ft(238, 7.6), None), (xe, ft(238, 8), zs - 1.3), (None, ft(238, 11), Z('t4', 985)), (None, ft(239, 5), Z('t4', 960)), (None, ft(240, 6), Z('t4', 672)), (None, ft(240, 6.5), Z('t4', 652)), (xe + .9, ft(240, 7), Z('t4', 652) - .9), (X('t4', 1420), ft(240, 9), None), (None, F - DR, None)], joins='5" drain, the mechanical room, south', end='spill')
    drain('B', X('t4', 1420), Z('t4', 652) - .9, 3)
    ye = lambda x: along(xb + .1, xe - 1.3, x, ft(238, 4.1), ft(238, 7.6))
    # the 5" up to soil stack SL-4, the 3" on north
    zt4 = Z('t4', 824)
    pipe('5" drain, by column 1008', 5, [(xb - 1.3, y5(xb - 1.3), zs), (xb, ft(238, 7), zs - 1.3), (None, ft(238, 10), Z('t4', 985)), (None, ft(239, 6), Z('t4', 958)), (None, ft(240, 0), zt4 + 1.3)])
    # (each soil line rises over the column's base plate, whose top is El 241: 1 1/2" of clearance less than the vents' CL El 241'-3" on the sheet)
    OV = 241.2; xs = 62.4
    pipe('5" soil, SL-4', 5, [(xb, along(Z('t4', 958), zt4 + 1.3, zt4 + 2.2, ft(239, 6), ft(240, 0)), zt4 + 2.2), (xb + 1.4, ft(240, 4), 41.6), (xs - 1.2, ft(240, 4.2), None)], 'S')
    pipe('4" soil, SL-4, to its stack', 4, [(xs - .8, ft(240, 4.3), 41.6), (xs, ft(240, 4.5), None), (None, OV, None), (63.9, None, None), (None, F, None)], 'S', joins='5" soil, SL-4', end='spill')
    pipe('3" drain, by column 908', 3, [(xb, ft(240, .15), zt4 + .9), (None, ft(240, 3), Z('t4', 690)), (None, ft(240, 5.4), Z('t4', 540)), (xb + 1.0, ft(240, 5.6), Z('t4', 521)), (X('t4', 1095), ft(240, 7), None), (None, F - DR, None)], joins='5" drain, by column 1008', end='spill')
    drain('F', X('t4', 1095), Z('t4', 521), 3)
    zv = Z('t4', 672); pipe('3" vent, SL-4, under the slab', 3, [(xe, along(Z('t4', 960), Z('t4', 672), zv + .8, ft(239, 5), ft(240, 6)), zv + .8), (xe - .8, ft(241, 1), zv), (63.9, ft(241, 3), None), (None, None, 40.5), (None, F, None)], 'V', end='spill')
    # the south floor drains
    for t, x, y, xt in (('t6', 493, 432, 470), ('t6', 1123, 428, 1105)):
        q, z = X(t, x), Z(t, y); l = z - zs; m = q - l; h = (y5 if m < xb else ye)(m); pipe(f'3" to the floor drain at ({q:.0f}, {z:.0f})', 3, [(m, h, zs), (q, ft(238, 11), z), (None, F - DR, None)], end='spill'); drain('A', q, z, 3)
    q, z0 = X('t6', 630), Z('t6', 169); pipe(f'3" to the floor drain at ({q:.0f}, {z0:.0f})', 3, [(q - 1.0, y5(q - 1.0), zs), (q, ft(238, 4), zs - 1.0), (None, ft(240, 6), z0), (None, F - DR, None)], end='spill'); drain('F', q, z0, 3)
    pipe('3" to the floor drain by the south condensate pit', 3, [(-18.4, y6(-18.4), zs), (-16.4, ft(238, 0), zs + 2.0), (None, ft(238, 9), 89.1167), (None, F - DR, None)], end='spill')
    # the west floor drain, the 5" to soil stack SL-3
    q, z = X('t5', 372), Z('t5', 454); zc = Z('t5', 421); xh = X('t5', 498)
    pipe('3" drain, by column 406', 3, [(xm, ft(236, 11.4), zs - 1.3 - 2.3), (xh, ft(238, 6), zc), (q + (z - zc), ft(238, 7.4), None), (q, ft(238, 8.4), z), (None, F - DR, None)], end='spill'); drain('A', q, z, 3)
    zn, zk = Z('t3', 967), Z('t3', 1156)
    pipe('5" drain, by column 1000', 5, [(xl - (zw - zk), ft(236, 8.4), zw), (xl, ft(238, .5), zk), (None, ft(238, 10), Z('t3', 1078)), (None, ft(239, 6), Z('t3', 1050)), (None, ft(240, 2), 46.5)])
    pipe('5" soil, SL-3', 5, [(xl, ft(240, 1), zn + 2.0), (xl + 2.0, ft(240, 3), zn), (-63.8 - 1.2, ft(240, 5), None)], 'S')
    pipe('4" soil, SL-3, to its stack', 4, [(-63.8 - .8, ft(240, 5.1), zn), (-63.8, ft(240, 5.4), None), (None, OV, None), (None, None, 40.9), (None, F, None)], 'S', joins='5" soil, SL-3', end='spill')
    zd = Z('t3', 765); pipe('3" drain, the transfer plenum, south', 3, [(xl, ft(240, 2.2), 46.1), (None, ft(240, 6), zd), (None, F - DR, None)], joins='5" drain, by column 1000', end='spill'); drain('A', xl, zd, 3)
    zv = 37.1; xv = X('t3', 266); pipe('3" vent, SL-3, under the slab', 3, [(xl, along(46.1, zd, zn - 1.2, ft(240, 2.2), ft(240, 6)), zn - 1.2), (xv, ft(240, 10), zn - 2.2), (None, ft(241, 3), zv), (-63.8, None, None), (None, None, 39.4), (None, F, None)], 'V', end='spill')
    # past Stairway B and under the corridor to column 903: the janitor's closet, F.E. 50's drain
    zq, zo = Z('t4', 870), Z('t4', 490); xk = 100; xj = -25.395
    pipe('6" drain, by Stairway B', 6, [(x3 - .75 - .8, y6(x3 - 1.55), zs), (x3, ft(238, 0), zs - 1.55), (None, ft(238, 6), Z('t4', 985)), (None, ft(238, 7), zq + .3)])
    q = 13.35      # (clear of the pad beside it)
    pipe('6" to the floor drain in the corridor', 6, [(x3, ft(238, 6.7), zq + 1.3), (x3 - 1.0, ft(239, 6), zq + .3), (q, ft(240, 0), None), (None, F - DR, None)], end='spill'); drain('D', q, zq + .3, 6)
    pipe('3" waste, by Stairway B', 3, [(x3, ft(238, 7.1), zq - .1), (None, ft(238, 9), Z('t4', 692)), (None, ft(238, 11), zo + 1.2), (x3 - .5, ft(239, 5), zo + .5), (x3 - 1.0, ft(240, 1.5), zo), (X('t4', 218), ft(240, 3), None), (xj + 1.0, ft(240, 7), None), (xj, ft(240, 7.3), zo + 1.0), (None, ft(240, 8.4), 20.85), (None, 241.17, None), (None, None, 22.7), (None, F, None)], joins='6" drain, by Stairway B', end='spill', src=SRC + ': "3" W. up & dn." by column 903: the waste of the janitor\'s closet of B4')
    q, z = X('t4', 366), Z('t4', 697); pipe(f'3" to the floor drain at ({q:.0f}, {z:.0f})', 3, [(x3, ft(238, 8.7), z + 1.2), (x3 - 1.2, ft(239, 4), z), (q, ft(240, 0), None), (None, F - DR, None)], end='spill'); drain('A', q, z, 3)
    q, z = -2.3, -3.42      # (9" west of its place on the sheet: the pit's foundation wall stands there)
    pipe('3" to the floor drain by F.E. 50', 3, [(q + .9, along(x3 - 1.0, X('t4', 218), q + .9, ft(240, 1.5), ft(240, 3)) if q + .9 > X('t4', 218) else along(X('t4', 218), xj + 1, q + .9, ft(240, 3), ft(240, 7)), zo), (q, ft(240, 4), zo - .9), (None, ft(240, 6), z), (None, F - DR, None)], end='spill'); drain('B', q, z, 3)
    # ---------------------------------------------------------------- the north outlet
    zn_, xo = Z('t1', 478), X('t1', 896); zN = Z('t2', 474); zS = Z('t1', 508)
    pipe('8" drain out under the north footing, to the subgrade\'s ejectors', 8, [(xo, ft(237, 8), Z('t1', 65)), (None, ft(237, 9), Z('t1', 322)), (None, ft(237, 11), -81.0)], begin='blind', src=SRC + ': "for cont. see dwg. P-J-1", ductile iron in a 12" sleeve through the footing between 118 and 121, CL El 237\'-8", invert 237\'-4"')
    pipe('6" drain, by column 503', 6, [(xo, ft(237, 11.2), -80.5), (None, ft(238, 9), Z('t1', 648)), (None, ft(238, 10), Z('t1', 700)), (None, ft(239, 6), Z('t1', 728)), (None, ft(239, 9), Z('t1', 870)), (xo + 1.0, ft(239, 9.5), Z('t1', 883)), (X('t2', 65), ft(240, 0), None), (X('t2', 77), ft(240, .4), Z('t1', 883) + .96), (None, ft(240, 1), Z('t2', 931)), (None, F - DR, None)], joins='8" drain out under the north footing, to the subgrade\'s ejectors', end='spill')
    drain('D', X('t2', 77), Z('t2', 931), 6)
    q, z = X('t1', 1078), Z('t1', 832); pipe(f'3" to the floor drain at ({q:.0f}, {z:.0f})', 3, [(q - .9, ft(239, 10.4), Z('t1', 883)), (q, ft(240, 2), Z('t1', 883) - .9), (None, ft(240, 6), z), (None, F - DR, None)], end='spill'); drain('F', q, z, 3)
    ys = lambda z: along(-80.5, Z('t1', 648), z, ft(237, 11.2), ft(238, 9)); xa = X('t1', 355)
    pipe('5" drain, the mechanical room, north-west', 5, [(xo, ys(zS + 1.2) , zS + 1.2), (xo - 1.2, ft(238, 4), zS), (xa + 1.2, ft(238, 9), None), (xa, ft(238, 9.4), zS + 1.2), (None, ft(238, 11), Z('t1', 738)), (None, ft(239, 6), Z('t1', 762)), (None, ft(240, 3), -47.6)])
    q, z = X('t1', 266), Z('t1', 545); l = z - zS; pipe(f'3" to the floor drain at ({q:.0f}, {z:.0f})', 3, [(xa, ft(238, 9.6), zS + 2.2), (xa - 2.2, ft(239, 1), zS), (q + l, ft(239, 3), None), (q, ft(239, 6), z), (None, F - DR, None)], end='spill'); drain('F', q, z, 3)
    q, z = X('t1', 374), Z('t1', 748); pipe(f'3" to the floor drain at ({q:.0f}, {z:.0f})', 3, [(xa, ft(238, 10.6), z - (q - xa)), (q, ft(239, 6), z), (None, F - DR, None)], end='spill'); drain('F', q, z, 3)
    zu = Z('t1', 907); pipe('5" soil, SL-1', 5, [(xa, along(Z('t1', 762), -47.6, zu - 2.4, ft(239, 6), ft(240, 3)), zu - 2.4), (xa + 2.4, ft(240, 4), zu), (-63.8 - 1.2, ft(240, 6), None)], 'S')
    pipe('4" soil, SL-1, to its stack', 4, [(-63.8 - .8, ft(240, 6.1), zu), (-63.8, ft(240, 6.4), None), (None, OV, None), (None, None, -41.3), (None, F, None)], 'S', joins='5" soil, SL-1', end='spill')
    zf = Z('t1', 1111); pipe('3" drain, the transfer plenum, north', 3, [(xa, ft(240, 3.1), -47.2), (None, ft(240, 6), zf), (None, F - DR, None)], joins='5" drain, the mechanical room, north-west', end='spill'); drain('A', xa, zf, 3)
    zv = Z('t1', 1028); xv = X('t1', 374); zg = Z('t1', 912); pipe('3" vent, SL-1, under the slab', 3, [(xa, along(-47.2, zf, zg, ft(240, 3.1), ft(240, 6)), zg), (xv, ft(240, 11), zg + (xv - xa)), (None, ft(241, 3), zv), (-63.8, None, None), (None, None, -39.6), (None, F, None)], 'V', end='spill')
    # the north main, east
    xi = X('t2', 892); xz = X('t2', 1300)
    pipe('5" drain, the mechanical room, north', 5, [(xo, along(Z('t1', 322), -81.0, zN - 1.8, ft(237, 9), ft(237, 11)), zN - 1.8), (xo + 1.8, ft(238, 0), zN), (X('t2', 553) - 3, ft(238, 5), None), (xi - 1.4, ft(238, 8), None)])
    pipe('5" drain, the fan rooms and the east', 5, [(xi - 2.0, ft(238, 7.9), zN), (xi, ft(238, 8.3), zN + 2.0), (None, ft(238, 10), Z('t2', 688)), (None, ft(239, 6), Z('t2', 716)), (None, ft(239, 10), Z('t2', 800)), (None, ft(240, 4), -41.9)])
    yN = lambda x: along(X('t2', 553), xi - 1.4, x, ft(238, 5), ft(238, 8)) if x > X('t2', 553) else along(xo + 1.8, X('t2', 553), x, ft(238, 0), ft(238, 5))
    q, z = X('t2', 1322), Z('t2', 486); l = z - zN; pipe('3" drain, the mechanical room, north-east', 3, [(xi - 1.0, ft(238, 8.1), zN), (X('t2', 1008), ft(239, 3), None), (X('t2', 1030), ft(240, 3), None), (q - l, ft(240, 6), None), (q, ft(240, 7), z), (None, F - DR, None)], joins='5" drain, the mechanical room, north', end='spill'); drain('A', q, z, 3)
    q, z = X('t1', 959), Z('t1', 460); pipe(f'3" to the floor drain at ({q:.0f}, {z:.0f})', 3, [(q, yN(q), zN), (None, ft(239, 0), z), (None, F - DR, None)], end='spill'); drain('A', q, z, 3)
    q, z = X('t2', 573), Z('t2', 494); l = z - zN; pipe(f'3" to the floor drain at ({q:.0f}, {z:.0f})', 3, [(q - l, yN(q - l), zN), (q, ft(239, 0), z), (None, F - DR, None)], end='spill'); drain('A', q, z, 3)
    pipe('3" to the floor drain by the north condensate pit', 3, [(5.6 - 1.0, yN(4.6), zN), (5.6, ft(238, 9), zN - 1.0), (None, ft(239, 3), -90.9833), (None, F - DR, None)], end='spill')
    # the branches off its south leg
    q, z = X('t2', 697), Z('t2', 808); pipe(f'3" to the floor drain at ({q:.0f}, {z:.0f})', 3, [(xi, along(Z('t2', 716), Z('t2', 800), z - 1.0, ft(239, 6), ft(239, 10)), z - 1.0), (xi - 1.0, ft(239, 11), z), (q, ft(240, 6), None), (None, F - DR, None)], end='spill'); drain('F', q, z, 3)
    q, z, z5 = X('t2', 1370), Z('t2', 1021), Z('t2', 821); pipe('3" drain, by column 509', 3, [(xi, ft(239, 9.8), z5 - 1.2), (xi + 1.2, ft(239, 11), z5), (q - 1.2, ft(240, 3), None), (q, ft(240, 3.5), z5 + 1.2), (None, ft(240, 7), z), (None, F - DR, None)], end='spill'); drain('B', q, z, 3)
    q2 = X('t2', 1259); pipe('3" to the floor drain in the room by column 509', 3, [(q, ft(240, 6), z - 2.8), (q - 2.8, ft(240, 6.6), z), (q2, ft(240, 9), None), (None, F - DR, None)], end='spill'); drain('A', q2, z, 3)
    pipe('5" soil, SL-2', 5, [(xi, along(Z('t2', 800), -41.9, -41.6 - 1.4, ft(239, 10), ft(240, 4)), -41.6 - 1.4), (xi + 1.4, ft(240, 5), -41.6), (xs - 1.2, ft(240, 5.5), None)], 'S')
    pipe('4" soil, SL-2, to its stack', 4, [(xs - .8, ft(240, 5.6), -41.6), (xs, ft(240, 5.9), None), (None, OV, None), (64.17, None, None), (None, F, None)], 'S', joins='5" soil, SL-2', end='spill')
    zr = -16.2      # (3" south of the sheet's: the pipe post's pier, z -16.5)
    xW, xE = X('t4', 734), X('t4', 1117)
    pipe('3" drain, the fan rooms by column 707', 3, [(xi, ft(240, 4.1), -41.5), (None, ft(240, 6), zr - 1.2), (xi - 1.2, ft(240, 6.4), zr), (xW + 1.2, ft(240, 9), None), (xW, ft(240, 9.3), zr + 1.2), (None, ft(240, 10), Z('t4', 178)), (None, F - DR, None)], joins='5" drain, the fan rooms and the east', end='spill'); drain('F', xW, Z('t4', 178), 3)
    pipe('3" drain, the fan rooms by column 708', 3, [(xi, ft(240, 5.8), zr - 2.4), (xi + 2.4, ft(240, 6.6), zr), (xE - 1.2, ft(240, 9), None), (xE, ft(240, 9.3), zr + 1.2), (None, ft(240, 10), Z('t4', 174)), (None, F - DR, None)], end='spill'); drain('F', xE, Z('t4', 174), 3)
    pipe('3" vent, SL-2, under the slab', 3, [(xi, ft(240, 4.4), -40.3 + 2.0), (xi + 1.2, ft(241, 1), -40.3 + .8), (xi + 2.0, ft(241, 3), -40.3), (64.17, None, None), (None, F, None)], 'V', end='spill')
    # every branch begins on the very axis of the line it runs into, every reducer in line with the pipe after it
    by = {q['name']: q for q in R}; v3 = lambda p: np.array(p, float)
    for q in R:
        P = q['pts']
        if 'joins' in q: a = v3(by[q['joins']]['pts'][-1]); d = v3(P[1]) - a; P[0] = [round(float(v), 5) for v in a + d / np.linalg.norm(d) * np.linalg.norm(v3(P[0]) - a)]; continue
        if 'begin' in q: continue
        best = None
        for o in R:
            if o is q: continue
            for a, b in zip(o['pts'], o['pts'][1:]):
                a, b, p = v3(a), v3(b), v3(P[0]); t = b - a; L = float(t @ t); k = float((p - a) @ t) / L
                if t[0] == t[2] == 0 or not 0 < k < 1: continue
                c = a + t * k; e = float(np.linalg.norm(c - p))
                if best is None or e < best[0]: best = (e, c, o['name'])
        assert best and best[0] < .6, (q['name'], best and (best[0], best[2])); P[0] = [round(float(v), 5) for v in best[1]]; q['into'] = best[2]
    # no line within another's body but at its own joint
    seg = [(q, v3(a), v3(b)) for q in R for a, b in zip(q['pts'], q['pts'][1:])]; bad = []
    for i, (q, a, b) in enumerate(seg):
        for o, c, d in seg[i + 1:]:
            if o is q: continue
            need = (q['size'] + o['size']) / 24 + .05; T = np.linspace(0, 1, 200)[:, None]; P, Q = a + (b - a) * T, c + (d - c) * T; D = np.linalg.norm(P[:, None] - Q[None], axis=2); u, w = np.unravel_index(D.argmin(), D.shape)
            joint = [v3(x['pts'][0]) for x in (q, o) if x.get('into', x.get('joins')) in (q['name'], o['name'])]
            if D.min() < need and not any(np.linalg.norm(P[u] - j) < 1.6 for j in joint): bad.append((q['name'], o['name'], round(float(D.min()), 2), P[u].round(1).tolist()))
    assert not bad, bad
    return R
if __name__ == '__main__':
    print('scale', np.abs(M[0, 0]), np.abs(M[1, 1]), 'worst', ERR.max(0), 'mean', ERR.mean(0))
    for (t, x, y, c), e in zip(COLS, ERR): print(c, e.round(2))
    for n, p in dict(jan=('t3', 1018, 677), sl1=('t1', 531, 977), sl2=('t2', 1000, 964), sl3=('t3', 537, 905), sl4=('t4', 1025, 824), fdn=('t2', 260, 360), fds=('t5', 1275, 459)).items(): print(n, [round(v, 2) for v in at(*p)])
    D = []; R = lines(lambda *a: D.append(a))
    for r in R: print(r['size'], r['name'], [[round(v, 2) for v in p] for p in r['pts']])
    print(len(R), 'lines;', len(D), 'drains', [(k, round(x, 1), round(z, 1)) for k, x, z, _ in D])
