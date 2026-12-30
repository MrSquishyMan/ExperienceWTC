"""v2.20.8: B4's ducts, Tower A -> data/tower_a/b4_ducts.json: python tools/plans/b4_ducts.py
Where and how big: M-A-9 rev 7 (7-31-73), laid on the model by its 155 columns (tools/plans/ma9_cal.json: every column's place on the sheet, the rest between them; good to 2").
How high: the sheet gives no heights.  Everything of B3's steel ends at El 272'-7"; a 12" duct that crosses it runs with its top at 272'-1" (ASSUMED; v2.20.9: 1 1/2" lower than at first, the sprinklers' lines "tight to beams" pass over it), 7'-1" clear under it; what leaves through the
walls has its top there too.  The risers: B6's and B5's (b6_ducts.json), up from El 265.2 where they had stopped; every one of them has its opening in B3's slab over it (SCA-5, SCA-6: checked below), and the seven
that have none are the ones M-A-9 turns out through the walls on this floor.
A point: 'rc:u,v': piece rc of the sheet (row, column) as it was looked at, in its own pixels.  What no sheet says is marked ASSUMED here and in the solid's `src`."""
import json, math, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, '..', '..')); CAL = json.load(open(os.path.join(HERE, 'ma9_cal.json')))
CP, CN = np.array(CAL['P']), CAL['pts']; X0, Y0 = (1700, 3500, 5300), (400, 1600, 2800, 4000, 5000)
def res(x, z):
    w = np.array([1 / (4 + (x - p[1]) ** 2 + (z - p[2]) ** 2) for p in CN]) ** 1.5; return (w[:, None] * np.array([[p[3], p[4]] for p in CN])).sum(0) / w.sum()
def U(s):
    rc, q = s.split(':'); u, v = (float(t) for t in q.split(',')); P = np.array([X0[int(rc[1])] + u / .8, Y0[int(rc[0])] + v / .8]); A = CP[:, :2]; f = np.linalg.solve(A, P - CP[:, 2])
    for _ in range(3): f = np.linalg.solve(A, P - CP[:, 2] - res(*f))
    return float(f[0]), float(f[1])
IN = 1 / 12; EL = 271.57; TOPD = 272.07; OUTW = 106.83; UP = 275.2   # (a floor duct's middle; the top of the low ones; what leaves through the outer walls ends 1'-6" beyond them; through B3's slab, where B3's own go on)
CORR = 271.05                                                      # (a corridor's register: right under the ceiling at 272)
OUT = []
def duct(name, what, nodes, size, regs=(), access=(), **k):
    """nodes: ('rc:u,v', El) or (x, z, El); None: as the node before.  regs: ('rc:u,v', way N S E W, w, h, cfm); access: 'rc:u,v'"""
    P = []
    for q in nodes:
        if isinstance(q[0], str) and len(q) == 2: x, z = U(q[0]); el = q[1]
        else: x, z, el = q; x = U(x)[0] if isinstance(x, str) else x; z = U(z)[1] if isinstance(z, str) else z
        if P: x, z, el = (P[-1][j] if v is None else v for j, v in enumerate((x, z, el)))
        P.append([x, z, el])
    jog = k.pop('jog', ())
    for n_, (a, b) in enumerate(zip(P, P[1:])):   # a leg along an axis lies on it exactly (jog: but for these)
        for j in (0, 1, 2) if n_ not in jog else ():
            if abs(a[j] - b[j]) < 0.35: b[j] = a[j]
    legs = list(zip(P, P[1:])); R, V = [], []
    def on(u):   # the leg a point of the sheet belongs to, and how far along it
        x, z = U(u); best = None
        for i, (a, b) in enumerate(legs):
            d = np.array([b[0] - a[0], b[1] - a[1]]); L = math.hypot(*d)
            if L < 0.3 or abs(b[2] - a[2]) > 0.3 * L: continue
            t = float(np.clip(((x - a[0]) * d[0] + (z - a[1]) * d[1]) / L, 0, L)); e = math.hypot(a[0] + d[0] / L * t - x, a[1] + d[1] / L * t - z)
            if best is None or e < best[0] - 1e-6: best = (e, i, t, d / L)
        assert best[0] < 2.6, (name, u, best); return best[1:]
    for u, way, w, h, cfm in regs:
        i, t, d = on(u); n = dict(N=(0, -1), S=(0, 1), E=(1, 0), W=(-1, 0))[way]; right = (-d[1], d[0]); s = right[0] * n[0] + right[1] * n[1]; assert abs(s) > .7, (name, u)
        R.append([i, round(t, 3), 'R' if s > 0 else 'L', round(w * IN, 4), round(h * IN, 4), f'{w} x {h}, {cfm} cfm'])
    for u in access: u, off = u if isinstance(u, tuple) else (u, 0); i, t, _ = on(u); V.append([i, round(t + off, 3)])   # (off: ft along the flow, clear of the angle round the opening)
    if R: k['regs'] = R
    if 1 in k.get('swell', []) or abs(size[0][1] % 1 - .4) < .01: k.setdefault('plain', [0])   # (where one duct parts into two side by side: no joints there)
    if V: k['access'] = V; k['bare'] = k.get('bare', []) + [[i, round(t - .85, 3), round(t + .85, 3)] for i, t in V]   # (no joint across the door)
    k.setdefault('mat', 'galv_sheet')   # (the storage rooms are bare: no paint on what hangs there, ASSUMED)
    OUT.append(dict(name=name, what=what, pts=[[round(p[0], 4), round(p[2] - 302, 4), round(p[1], 4)] for p in P], size=[[i, round(a * IN, 4), round(b * IN, 4)] for i, a, b in size], **k))
TS = 'tenant storage, El 264'
def rg(at, ways, w, h, cfm): return [(a, y, w, h, cfm) for a in at for y in ways]
NW = 'VS-S5-4, B4, west of the corridor'; NE = 'VS-S5-4, B4, east of the corridor'; SW = 'VS-S5-4 core 14, B4, south-west'; SE = 'VS-S5-4 core 18, B4, south-east'   # (risers VS S7-3, S7-5, S7-24, S7-23)

# ---------------------------------------------------------------- north-west: from VS S7-3 by column 118, south
xm = -36.15
duct(NW, TS + ' (52, 42, 26 and 23 x 12)', [(xm, -100.88 + 10.05 * IN, EL), (None, '00:1527,537', None), (None, '00:1527,608', None), (None, '10:1525,222', None), (None, '10:1525,293', None), (None, '10:1525,655', None), (None, '10:1525,672', None), (None, '10:1525,808', None)],
     [(0, 52, 12), (2, 42, 12), (4, 26, 12), (6, 23, 12)], regs=[('10:1525,700', 'W', 8, 6, 110), ('10:1525,700', 'E', 8, 6, 110)], access=[('01:87,322', 1.2)])
def tap(x, z, el=None): return (x, z, EL if el is None else el)
z1 = U('00:1300,491')[1]
duct(NW + ', first branch, west', TS, [tap(xm - 26 * IN, z1), ('00:1240,491', None, None), ('00:1225,491', None, None), ('00:1030,491', None, None), ('00:1015,491', None, None), ('00:985,491', None, None), (None, -91.8, None), ('00:505,430', None, None)],
     [(0, 18, 10), (2, 13, 10), (4, 8, 8), (6, 8, 6)], end='cap', r=0.35, regs=rg(['00:1311,491', '00:1097,491'], 'NS', 10, 4, 135) + rg(['00:840,430', '00:557,430'], 'N', 10, 4, 100))
duct(NW + ', first branch, east', TS, [tap(xm + 26 * IN, z1), ('01:400,496', None, None), ('01:416,496', None, None), ('01:568,496', None, None)], [(0, 14, 10), (2, 9, 10)], end='cap', regs=rg(['01:313,496', '01:525,496'], 'NS', 10, 4, 135))
z2 = U('10:1200,170')[1]
duct(NW + ', second branch, west', TS, [tap(xm - 21 * IN, z2), ('10:1270,170', None, None), ('10:1255,170', None, None), ('10:1048,170', None, None)], [(0, 16, 10), (2, 10, 10)], end='cap', regs=rg(['10:1322,170', '10:1088,170'], 'NS', 10, 6, 190))
duct(NW + ', second branch, east', TS, [tap(xm + 21 * IN, z2), ('11:340,172', None, None), ('11:356,172', None, None), ('11:556,172', None, None)], [(0, 16, 10), (2, 10, 10)], end='cap', regs=rg(['11:284,172', '11:507,172'], 'NS', 10, 6, 190))
ze = U('10:1525,808')[1]; zr = U('11:400,853')[1]
duct(NW + ', its end, west', TS, [(xm - 3.5 * IN, ze, EL), (None, zr, None), ('10:1241,853', None, None), (None, '10:1000,909', None), ('10:1060,909', None, None), ('10:1045,909', None, None), ('10:502,909', None, None)],
     [(0, 15.4, 12), (1, 19, 10), (3, 15, 10), (5, 12, 10)], swell=[1, 3], end='cap', r=0.35, regs=rg(['10:1196,909', '10:882,909', '10:562,909'], 'S', 14, 6, 270))
duct(NW + ', its end, east', TS + '; a register for the corridor', [(xm + 8 * IN, ze, EL), (None, zr, None), ('11:440,853', None, None), ('11:480,853', None, CORR), (-2.9997, None, None)],
     [(0, 6.4, 12), (1, 10, 10), (3, 12, 6)], swell=[1], shift=[2], end='grille', r=0.35, regs=rg(['11:125,853', '11:402,853'], 'S', 14, 6, 270), access=[('11:690,853', -1.5)], cfm='12 x 6, 200 cfm')

# ---------------------------------------------------------------- north-east: from VS S7-5 by column 136
xe = 24.12; zs = U('01:1298,486')[1]
duct(NE, TS + ' (72 x 12)', [(xe, -96.2 + 10.05 * IN, EL), (None, zs, None)], [(0, 72, 12)], access=[('01:1298,420', 1.0)])
xa = xe - 8 * IN; xb = U('01:1172,750')[0]; xc = U('01:1164,900')[0]
duct(NE + ', south', TS + ' (56, 54, 44 x 12)', [(xa, zs, EL), (None, zs + 1.9, None), (xb, '01:1172,655', None), (None, '01:1172,792', None), (xc, '01:1164,842', None), (None, '11:1164,128', None)], [(0, 55.4, 12), (2, 54, 12), (4, 44, 12)], shift=[3], swell=[2], r=0.5)
zq = U('11:1164,128')[1]
duct(NE + ', first branch, east', TS, [(xe + 28 * IN, zs, EL), (None, U('02:400,543')[1], None), ('02:228,543', None, None), ('02:248,543', None, None), ('02:550,543', None, None), ('02:566,543', None, None), ('02:890,543', None, None), ('02:906,543', None, None), ('02:1118,543', None, None)],
     [(0, 15.4, 12), (1, 26, 10), (3, 20, 10), (5, 16, 10), (7, 10, 10)], swell=[1], end='cap', r=0.7, regs=[('02:78,543', 'N', 10, 4, 135), ('02:78,543', 'S', 16, 6, 300)] + rg(['02:400,543', '02:720,543', '02:1069,543'], 'N', 10, 4, 135) + rg(['02:400,543', '02:720,543', '02:1069,543'], 'S', 12, 6, 235))
duct(NE + ', to the corridor', TS + '; a register for the corridor', [tap(xb - 27 * IN, -74.68), ('01:1020,765', None, None), ('01:975,765', None, CORR), (3.0, None, None)], [(0, 12, 10), (2, 12, 6)], shift=[1], end='grille', regs=[('01:1070,765', 'N', 12, 6, 235)], access=[('01:930,765', .9)], cfm='12 x 6, 200 cfm')
z3 = U('12:400,176')[1]; xs = U('11:1147,400')[0]
duct(NE + ', second branch, east', TS, [(xc + 13.5 * IN, zq, EL), (None, z3, None), ('12:230,176', None, None), ('12:246,176', None, None), ('12:550,176', None, None), ('12:566,176', None, None), ('12:870,176', None, None), ('12:886,176', None, None), ('12:1090,176', None, None)],
     [(0, 16.4, 12), (1, 30, 10), (3, 24, 10), (5, 18, 10), (7, 11, 10)], swell=[1], end='cap', r=0.7, regs=rg(['11:1518,175'], 'NS', 16, 6, 300) + rg(['12:398,176', '12:720,176', '12:1040,176'], 'NS', 12, 6, 235))
xk = U('11:1171,720')[0]
duct(NE + ', on south', TS + ' (28 x 12)', [(xc - 10.2 * IN, zq, EL), (None, -37.6, None), (xk, -33.18, None), (None, zr + 0.0, None), ('12:-140,850', None, None), ('12:-108,850', None, None), ('12:226,850', None, None), ('12:242,850', None, None), ('12:556,850', None, None), ('12:572,850', None, None), ('12:800,850', None, None), ('12:816,850', None, None), ('12:1085,850', None, None)],
     [(0, 26.4, 12), (2, 28, 12), (5, 34, 10), (7, 26, 10), (9, 19, 10), (11, 12, 10)], shift=[1], square=[3], end='cap', bare=[[2, 6.6, 9.0]],
     regs=rg(['12:72,850'], 'NS', 16, 6, 300) + [('12:395,850', 'N', 12, 6, 235), ('12:395,850', 'S', 16, 6, 305), ('12:635,850', 'N', 12, 6, 235), ('12:713,850', 'S', 16, 6, 305), ('12:1036,850', 'N', 12, 6, 235), ('12:1036,850', 'S', 16, 6, 305)])
duct(NE + ', stub at the second branch', TS, [tap(xc - 23.6 * IN, z3), ('11:955,172', None, None)], [(0, 11, 10)], end='cap', regs=rg(['11:997,172'], 'NS', 12, 6, 235))
duct(NE + ', stub north of Stair 3', TS, [tap(xk - 14 * IN, -24.12), ('11:963,811', None, None)], [(0, 8, 10)], end='cap', regs=rg(['11:1007,811'], 'N', 12, 6, 235))

# ---------------------------------------------------------------- south-west: from VS S7-24 by column 1004
xr = -13.0; za = U('31:533,423')[1]; zw = U('31:395,480')[1]
duct(SW, TS + ' (56 x 12)', [(xr, 40.45 + 9.05 * IN, EL), (None, za, None)], [(0, 56, 12)], access=[('31:533,262', 1.0)])
xl = xr - 10 * IN; xn = U('31:131,300')[0]; xt = U('31:180,480')[0]
duct(SW + ', west', TS + ' (37, 34 x 12)', [(xl, za, EL), (None, zw, None), ('31:331,480', None, None), ('31:260,480', None, None), (xt, None, None)], [(0, 35.4, 12), (1, 37, 12), (3, 34, 12)], swell=[1], r=0.7, regs=rg(['31:378,480'], 'NS', 10, 6, 200))
zc = U('21:132,850')[1]; zm = U('21:50,799')[1]
duct(SW + ', north', TS + ' (32 x 12, 32 and 28 x 10)', [(xt, zw - 5 * IN, EL), (xn, None, None), (None, '31:131,330', None), (None, '31:131,300', None), (None, '21:131,997', None), (None, '21:131,968', None), (None, zc, None)],
     [(0, 23.4, 12), (1, 32, 12), (3, 32, 10), (5, 28, 10)], swell=[1], r=0.7, regs=rg(['31:131,86'], 'EW', 10, 6, 205))
duct(SW + ', west end', TS, [(xt, zw + 12 * IN, EL), ('31:135,496', None, None), ('31:80,496', '30:1450,493', None), ('30:1387,493', None, None), ('30:1345,493', None, None), ('30:1115,493', None, None)], [(0, 9.4, 12), (1, 10, 12), (2, 16, 10), (4, 10, 10)], shift=[1], end='cap', regs=rg(['30:1470,493', '30:1160,493'], 'NS', 10, 6, 200))
zj = 18.85   # (beside the wall's north face, 19.67: the sheet's 19.2 is within its reading)
duct(SW + ', north, west end', TS, [(xn - 4 * IN, zc, EL), (None, 23.05, None), ('20:1420,799', None, None), ('20:1400,799', None, None), ('20:1249,799', None, None), (None, zj, None), ('20:1020,712', None, None), ('20:1004,712', None, None), ('20:710,712', None, None), ('20:694,712', None, None), ('20:242,712', None, None)],
     [(0, 19.4, 10), (1, 22, 10), (3, 14, 10), (5, 16, 10), (7, 12, 10), (9, 8, 10)], swell=[1, 5], end='cap', r=0.35, regs=rg(['20:1480,799', '20:1167,712', '20:878,712', '20:560,712', '20:275,712'], 'N', 14, 6, 270))
zv = 16.95; xj = U('21:487,640')[0]
duct(SW + ', north, east end', TS + '; past the janitor\'s closet, a register for the corridor', [(xn + 10 * IN, zc, EL), (None, zm, None), ('21:273,799', None, None), (None, zv, None), (xj, None, None), (None, '21:487,601', None)],
     [(0, 7.4, 10), (1, 11, 10), (3, 11, 7.1)], swell=[1, 3], end='cap', r=0.35, regs=rg(['21:403,681'], 'N', 14, 6, 270))
zz = U('21:505,633')[1]
duct(SW + ', the corridor by the closet', 'the corridor', [(xj + 5.5 * IN, zz, CORR), (-14.17, None, None)]   # (v2.20.13, the user: "broken duct + register next to FE50 lobby": it had left its duct 2" under the duct's bottom)
   , [(0, 12, 6)], end='grille', hang=False, cfm='12 x 6, 200 cfm')
xq = U('31:447,700')[0]; x26 = xr + 18 * IN
duct(SW + ', south', TS + ' (20 x 12, 26 x 10)', [(xr + 18 * IN, za, EL), (None, '31:560,452', None), (None, '31:560,467', None), (None, '31:560,530', None), (xq, '31:447,610', None), (None, '41:447,268', None), (None, '41:447,292', None)],
     [(0, 19.4, 12), (2, 26, 10), (6, 26, 10)], shift=[1], r=0.6, bare=[[5, 11.0, 13.4]])
duct(SW + ', stub by the corridor', TS, [tap(x26 + 13 * IN, '31:640,482'), ('31:705,482', None, None)], [(0, 10, 10)], end='cap', regs=rg(['31:660,482'], 'NS', 10, 6, 200))
duct(SW + ', to the corridor, south', 'the corridor', [tap(xq + 13 * IN, '31:600,875'), ('31:520,875', None, None), ('31:560,875', None, CORR), (-2.9997, None, None)], [(0, 12, 6)], shift=[1], end='grille', access=['31:680,875'], cfm='12 x 6, 200 cfm')
zb = U('41:447,292')[1]; zk = U('41:300,331')[1]
duct(SW + ', south, west end', TS, [(xq - 3 * IN, zb, EL), (None, zk, None), ('41:180,331', None, None), ('41:164,331', None, None), ('40:1002,331', None, None)], [(0, 19.4, 10), (1, 20, 10), (3, 14, 10)], swell=[1], end='cap', r=0.35, regs=rg(['41:375,331', '41:72,331', '40:1190,331'], 'N', 10, 6, 200))
duct(SW + ', south, east end', TS, [(xq + 10 * IN, zb, EL), (None, zk, None), ('41:697,331', None, None)], [(0, 5.4, 10), (1, 10, 10)], swell=[1], end='cap', r=0.35, regs=rg(['41:657,331'], 'N', 10, 6, 200))
for n, u in (('east', '41:197,331'), ('west', '40:1128,331')):
    duct(SW + f', south, drop to the south wall, {n}', TS, [tap(U(u)[0], zk + (10.2 if n == 'east' else 7) * IN), (None, zk + 34 * IN, None)], [(0, 10, 4)], end='grille', cfm='10 x 4, 135 cfm')

# ---------------------------------------------------------------- south-east: from VS S7-23 by column 1006
xr = 19.56; za = U('31:1188,420')[1]; xg = U('31:1155,700')[0]
duct(SE, TS + ' (70 x 12)', [(xr, 40.5 + 10.05 * IN, EL), (None, za, None)], [(0, 70, 12)], access=[('31:1188,268', 1.5)])
zd = U('41:1155,256')[1]; zp = U('42:300,307')[1]
duct(SE + ', south', TS + ' (33 x 10)', [(xr - 22.5 * IN, za, EL), (None, '31:1155,455', None), (xg, '31:1155,522', None), (None, zd, None)], [(0, 24.4, 12), (2, 33, 10)], shift=[1])
duct(SE + ', south, west end', TS, [(xg - 13.5 * IN, zd, EL), (None, zp, None), ('41:922,303', None, None)], [(0, 5.4, 10), (1, 10, 10)], swell=[1], end='cap', r=0.35, regs=[('41:960,303', 'N', 12, 6, 200), ('41:960,303', 'S', 10, 4, 135)])
duct(SE + ', south, east end', TS, [(xg + 3 * IN, zd, EL), (None, zp, None), ('41:1330,305', None, None), ('41:1366,305', None, None), ('42:220,307', None, None), ('42:236,307', None, None), ('42:540,307', None, None), ('42:556,307', None, None), ('42:860,307', None, None), ('42:876,307', None, None), ('42:1077,307', None, None)],
     [(0, 26.4, 10), (1, 28, 10), (3, 24, 10), (5, 20, 10), (7, 15, 10), (9, 10, 10)], swell=[1], end='cap', r=0.7, regs=rg(['41:1258,305', '42:63,307', '42:393,307', '42:710,307', '42:1028,307'], 'N', 12, 6, 200) + rg(['41:1258,305', '42:63,307', '42:393,307', '42:710,307', '42:1028,307'], 'S', 10, 4, 135))
duct(SE + ', stub by the corridor', TS, [tap(xr - 35 * IN, '31:1000,481'), ('31:900,481', None, None)], [(0, 12, 10)], end='cap', regs=rg(['31:935,481'], 'NS', 12, 6, 200))
zf = U('32:60,485')[1]; xo = U('32:393,487')[0]
duct(SE + ', east', TS + ' (50, 44 x 12)', [(xr + 12.5 * IN, za, EL), (None, zf, None), ('32:128,485', None, None), ('32:161,487', None, None), (xo, None, None)], [(0, 44.4, 12), (1, 50, 12), (3, 44, 12)], swell=[1], r=0.7, regs=[('31:1303,485', 'S', 12, 6, 200), ('31:1513,485', 'N', 12, 6, 200), ('31:1513,485', 'S', 12, 6, 200), ('32:348,487', 'N', 12, 6, 200)])
xh = U('32:441,300')[0]; zg = U('22:445,830')[1]; zy = 22.0   # (north of B3's encasement, 22.9, that hangs to 271.9)
duct(SE + ', north', TS + ' (32 x 12)', [(xo, zf - 7 * IN, EL), (xh, None, None), (None, zg, None)], [(0, 29.4, 12), (1, 32, 12)], swell=[1], r=0.7)
duct(SE + ', east end', TS, [(xo, zf + 15 * IN, EL), ('32:430,503', None, None), ('32:490,509', '32:600,509', None), ('32:775,509', None, None), ('32:812,509', None, None), ('32:1084,509', None, None)], [(0, 13.4, 12), (1, 14, 12), (2, 17, 10), (4, 12, 10)], shift=[1], end='cap', regs=rg(['32:600,509'], 'S', 12, 6, 200) + rg(['32:714,509', '32:1032,509'], 'NS', 12, 6, 200))
duct(SE + ', north, west end', TS, [(xh - 6 * IN, zg, EL), (None, zy, None), ('21:1390,787', None, None), ('21:1374,787', None, None), ('21:1150,787', None, None), ('21:1134,787', None, None), ('21:935,787', None, None)], [(0, 19.4, 12), (1, 20, 10), (3, 14, 10), (5, 10, 10)], swell=[1], end='cap', r=0.5,
     regs=[('22:354,787', 'N', 16, 6, 305), ('22:354,787', 'S', 12, 6, 205), ('22:71,787', 'N', 16, 6, 305), ('22:71,787', 'S', 12, 6, 205), ('21:1198,787', 'N', 12, 6, 230), ('21:977,787', 'N', 12, 6, 230), ('21:977,787', 'S', 10, 6, 100)])
duct(SE + ', north, east end', TS, [(xh + 10 * IN, zg, EL), (None, zy, None), ('22:812,787', None, None), ('22:828,787', None, None), ('22:1077,787', None, None)], [(0, 11.4, 12), (1, 20, 10), (3, 13, 10)], swell=[1], end='cap', r=0.35,
     regs=[('22:717,787', 'N', 16, 6, 305), ('22:755,787', 'S', 12, 6, 205), ('22:1030,787', 'N', 16, 6, 305), ('22:1030,787', 'S', 12, 6, 205)])

# ---------------------------------------------------------------- the risers
B6 = {d['name']: d for d in json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'b6_ducts.json')))['ducts']}; B3 = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'b3_concrete.json')))['openings']; FROM = 265.2
def last(d):   # a riser of B6 at El 265.2: middle, the way its a lies, a and b (ft)
    P = [np.array(p) for p in d['pts']]; T = [(b - a) / np.linalg.norm(b - a) for a, b in zip(P, P[1:])]; top = 0 if abs(P[0][1] + 302 - FROM) < .01 else -1
    if top == 0: P = P[::-1]; T = [-t for t in T[::-1]]
    ew = None
    side = np.array(d['side'], float) if d.get('side') and top == -1 else (np.array([1., 0, 0]) if abs(T[0][1]) > .9 else np.cross([0, 1, 0], T[0]) / np.linalg.norm(np.cross([0, 1, 0], T[0])))
    if top == -1:
        for k in range(1, len(T)):
            if k - 1 in d.get('shift', []) or k in d.get('shift', []): continue
            t = T[k] - T[k - 1] * (T[k] @ T[k - 1])
            if np.linalg.norm(t) > .02 and abs(t / np.linalg.norm(t) @ side) > .5: side = np.cross(np.cross(T[k - 1], side), T[k]); side /= np.linalg.norm(side)
    a, b = (d['size'][-1] if top == -1 else d['size'][0])[1:]; return P[-1], side, a, b
AABB = json.load(open(os.path.join(HERE, 'b4_risers.json')))   # (each riser as it stands at El 265.2: x0, z0, x1, z1, read off the built site by tools/plans/b4_ducts.py's own check, inches kept)
def hole(c, w, d): return next((o for o in B3 if o['x0'] < c[0] - w / 2 + .02 and o['x1'] > c[0] + w / 2 - .02 and o['z0'] < c[1] - d / 2 + .02 and o['z1'] > c[1] + d / 2 - .02), None)
SOUTH = 274.1   # (v2.21.3: B3 is built: its ducts go on from here (b3_ducts.py); those of the south wall turn out right over its floor)
bad = []; TIGHT = ('VS-S5-6, bottom', 'VS-S5-6, top', 'ACR-S5-2, return')   # (B3's opening an inch from them: no standing joints)
def riser(n, sheet, to=None, at=None, y=(265.7, 268.2), no_hole=False, **kw):
    x0, z0, x1, z1 = AABB[n]; c = ((x0 + x1) / 2, (z0 + z1) / 2); w, d = (x1 - x0) * 12, (z1 - z0) * 12; what = B6[n]['what'].split(', up ')[0].split(' (')[0]
    N = [(c[0], c[1], FROM)]; size = [(0, w, d)]; k = {}
    if to: N += [(None, None, y[0]), (at[0] if at else None, at[1] if at else None, y[1])]; size.append((2, *to)); k['shift'] = [1]
    N.append((None, None, 273.9 if n in TIGHT else to and SOUTH or UP)); e = at or c;   # (v2.21.1: the three that B3's walls stand close to: no cap over its floor; B3's own ducts go on from there)
    e2 = to or (w, d)
    if not no_hole and not hole((e[0] if e[0] is not None else c[0], e[1] if e[1] is not None else c[1]), e2[0] / 12, e2[1] / 12): bad.append((n, 'no opening in B3', e, e2))
    P = N[:]; OUT.append(None); OUT.pop(); duct(n + ', B4', f'{what}: riser {sheet}, on up', P, size, side=[1, 0, 0], **k, **({'plain': [0], 'end': 'plain'} if n in TIGHT else {}))
for n, sheet in (('E-S5-7', 'VS S7-2'), ('VS-S5-4, north, top', 'VS S7-3'), ('ACR-S5-2, spill', 'VS S7-4'), ('ACS-S5-2', 'IS S7-1'), ('E-S5-8, west half', 'VS S7-7'), ('VS-S5-4, north, bottom', 'VS S7-5'), ('VS-S5-6, bottom', 'VS S7-8'), ('VS-S5-6, top', 'VS S7-9'),
                 ('ACS-S5-1, to the shaft by 502', 'IS S7-9'), ('ACS-S5-1, core, bottom 22', 'IS S7-10'), ('ACS-S5-3', 'IS S7-13'), ('ACS-S5-5, by 507', 'IS S7-12'), ('ACS-S5-5, core, 18 part', 'IS S7-11'), ('ACS-S5-5, east wall', 'IS S7-3'), ('ACR-S5-1, spill', 'RA S7-7'),
                 ('VS-S5-10, north, top 12', 'VS S7-22'), ('VS-S5-10, north, top 10', 'VS S7-21'), ('ACS-S5-5, by 1006', 'IS S7-15'), ('VS-S5-4, core, top 18', 'VS S7-23'), ('VS-S5-4, core, bottom 14', 'VS S7-24'), ('ACS-S5-1, core, top 20', 'IS S7-16'), ('ACS-S5-5, by 1007', 'IS S7-14'),
                 ('VS-S5-8', 'VS S7-10'), ('ACS-S5-5, south', 'IS S7-7'), ('ACR-S5-5, plaza', 'RA S7-6')): riser(n, sheet)
# (the south wall's: "76 x 65 up"; VS S7-18 54 x 65; to the middles of B3's openings, clear of the band)
for n, sheet, x in (('VS-S5-9A, bottom, west half', 'VS S7-18', U('40:1306,558')[0]), ('VS-S5-9A, bottom, east half', 'VS S7-17', -35), ('VS-S5-9A, top, south half', 'VS S7-16', -5), ('VS-S5-9A, top, north half', 'VS S7-15', 5), ('VS-S5-9C, top, south half', 'VS S7-14', 35), ('VS-S5-9C, top, north half', 'VS S7-13', 45), ('VS-S5-9C, bottom, south half', 'VS S7-12', 75), ('VS-S5-9C, bottom, north half', 'VS S7-11', 85)):
    riser(n, sheet, (54 if '-18' in sheet else 76, 65), (x, 98.95))
for n, sheet in (('ACR-S5-5, core, top 12', 'RA S7-8'), ('ACR-S5-5, core, bottom 6', 'RA S7-9'), ('ACR-S5-2, return', 'RA S7-1'), ('ACR-S5-1, core', 'RA S7-11'), ('ACS-S5-1, west', 'IS S7-8')): riser(n, sheet)

# ---------------------------------------------------------------- out through the walls on this floor
def out(n, sheet, way, w, h, at=None, what=None, deep=None, y=(.5, 2), **k):
    """up from B6's riser and out: w wide along the wall, h high, its top under the steel"""
    x0, z0, x1, z1 = AABB[n]; c = [(x0 + x1) / 2, (z0 + z1) / 2]; ew = way in 'EW'; e = TOPD - h * IN / 2; dx, dz = dict(N=(0, -1), S=(0, 1), E=(1, 0), W=(-1, 0))[way]; a0, b0 = ((z1 - z0) * 12, (x1 - x0) * 12) if ew else ((x1 - x0) * 12, (z1 - z0) * 12)
    q = [c[0], c[1]]; j = 0 if ew else 1; q[1 - j] = at if at is not None else c[1 - j]
    if deep: q[j] = deep[1]
    elif abs(b0 - h) > .3: q[j] = c[j] - dict(N=-1, S=1, E=1, W=-1)[way] * (h - b0) * IN / 2      # (its outer face stays where the riser's is)
    N = [(*c, FROM)]; size = [(0, a0, b0)]; kk = {}
    if abs(a0 - w) > .3 or abs(b0 - h) > .3 or q != c: N += [(None, None, FROM + y[0]), (*q, FROM + y[1])]; size.append((2, w, deep[0] if deep else h)); kk['shift'] = [1]
    if deep: size.append((3, w, h)); kk['swell'] = [3]; kk['r'] = .15; kk['plain'] = [2]
    N += [(None, None, e), (dx * OUTW if ew else None, None if ew else dz * OUTW, None)]
    duct(n + ', B4, out', f"{what or B6[n]['what'].split(', up ')[0].split(' (')[0]}: {sheet}, out through the {dict(N='north', S='south', E='east', W='west')[way]} wall ({w} x {h}), F.D. and A.D.", N, size, side=[0, 0, 1] if ew else [1, 0, 0], square=[] if deep else [len(N) - 2], **kk, **k)
out('VS-S5-2', 'VS S7-1', 'N', 72, 26); out('E-S5-8, east half', 'VS S7-6', 'N', 72, 42, deep=(20, -101.06))   # (the riser itself 72 x 20, drawn: IS S7-2 passes south of it)
out('ACS-S5-S6, top', 'IS S7-4', 'E', 78, 40); out('ACS-S5-S7', 'IS S7-5', 'E', 78, 38); out('ACS-S5-S6, bottom', 'IS S7-6', 'E', 78, 40)
out('ACR-S5-S6, north return', 'RA S7-3', 'E', 72, 30); out('ACR-S5-S6, south return', 'RA S7-5', 'E', 72, 30); out('ACR-S5-S7, riser', 'RA S7-4', 'E', 72, 30)
out('VS-S5-10, south, west riser', 'VS S7-19', 'W', 72, 14, at=U('30:216,670')[1], y=(3.2, 4.9)); out('VS-S5-10, south, east riser', 'VS S7-20', 'W', 72, 14, at=U('30:216,472')[1], y=(3.2, 4.9))
# from the garage, up through B3's own opening by 227 (to B3's transfer fan T-S2-1, M-A-10), and by 157 (T-S2-2)
xv, zv = U('22:1381,260'); zv = 103.583 - 107 - 2 / 12   # (v2.21.0: the sheet's place lay 3.8" north of it: the middle of B3's opening, SCA-5 / A-A-12, 3'-6" long)
duct('T-S2-1, B4', 'transfer air from the east, up to B3\'s fan T-S2-1 (36 x 20)', [(OUTW, zv, TOPD - 10 * IN), (100.86, None, None), (None, None, UP)], [(0, 36, 20)], square=[1])
xv, zv = U('02:1243,271'); duct('T-S2-2, B4', 'transfer air from the north, up to B3\'s fan T-S2-2 (28 x 56)', [(93.24, -OUTW, TOPD - 28 * IN), (None, -102.72, None), (92.58, -101.7, None), (None, -99.33, None), (None, None, UP)], [(0, 28, 56)], shift=[1], square=[3])   # (B3's opening, SCA-6, lies 7" west of the duct M-A-9 draws)
# T-S3-1's own: from its outlet (58" along its shaft, 42 1/2" high; its middle El 269.19) round to the north, 40 x 58, through the corner's wall to the northeast garage
duct('T-S3-1, B4', 'transfer air to the northeast garage, El 264 (40 x 58)', [(97.9327, -91.8327, 269.1916), (100.0, -93.9, None), (None, -OUTW, None)], [(0, 57.6, 42.4), (1, 40, 58)], start='flex', swell=[1], r=1.9, end='cap')
# building services by the north wall: IS S7-2 (28 x 13) and RA S7-2 (25 x 13) come up in the shaft, run "in haunch" under B3's slab and go up again
# (IS over RA where they cross; B3's opening for IS: SCA-6, "52'-5" / 49'-9""; RA goes up in the small shaft south of Stair J-4 that M-A-10 draws: SCA-6 has no opening there, cut by others)
x0, z0, x1, z1 = AABB['ACS-S5-2, 28 x 13']; ci = ((x0 + x1) / 2, (z0 + z1) / 2); eh = 272.18 - 6.5 * IN; zi = U('02:450,278')[1]
duct('ACS-S5-2, 28 x 13, B4', 'utilities, substation and pump rooms: IS S7-2 (28 x 13), up in the shaft, under B3\'s slab to its opening and up', [(*ci, FROM), (None, None, FROM + .5), (None, zi, FROM + 3.5), (None, None, eh - .012), (52.04, None, None), (None, -92.375, None), (None, None, UP)],
     [(0, 28, 13), (2, 13, 28)], side=[1, 0, 0], plain=[2, 3], shift=[1], square=[3, 4, 5])
# (v2.20.15, the user: "this duct should go around the stair vest not through it": M-A-9 rev 7 has the vestibule's south wall 3'-6" farther north than the architect's later plan, and draws RA along its south side: so along the south side of the wall that is there, on the line of its last leg)
x0, z0, x1, z1 = AABB['ACR-S5-2, 25 x 13']; cr = ((x0 + x1) / 2, (z0 + z1) / 2); zr2 = U('02:930,405')[1] + .1; el = eh - 14.6 * IN
# (v2.21.1: IS S7-2 and RA S7-2 rise in the middles of B3's openings, SCA-6: E 52'-11" - 50'-3", and E 22'-11" - 19'-11", N 196'-10" - 195'-8": 5 1/2" and 9" from where they had been measured off the sheet)
RX, RZ = (80.6663 + 83.6663) / 2, (-93.2503 - 92.0837) / 2
duct('ACR-S5-2, 25 x 13, B4', 'return: RA S7-2 (25 x 13), from the shaft south of Stair J-4 round its vestibule to the shaft by 148', [(*cr, FROM), (None, None, el), (None, zr2, None), (cr[0] + 2.2, None, None), (cr[0] + 5.4, None, eh), ('02:940,405', None, None), (U('02:968,405')[0], RZ, TOPD - 13.1 * IN), (RX, None, None), (None, None, 273.9)],
     [(0, 25, 13), (6, 13, 25)], side=[1, 0, 0], plain=[0, 7], jog=[5], shift=[3, 5], square=[1, 2, 7], end='plain', r=0.3)
# the toilets' exhaust: TX S7-1, from the east between 242 and 248, in two halves to the shaft by 1008 (B3's opening there: SCA-6 / A-A-13); TX S7-1A out of the janitor's closet
et = TOPD - 6.5 * IN - .33; xq2 = U('32:1333,360')[0]; zt = U('32:1450,481')[1]; ztop = U('32:1333,318')[1]
duct('TX S7-1, B4', 'toilet exhaust, from the east (70 x 13)', [(OUTW, zt, et), (xq2, None, None), (None, ztop, None)], [(0, 70, 13)], square=[1], mat='galv_sheet', access=[('32:1498,481', 3.85)])
zn2, zs2 = U('32:1000,112')[1] + .1, U('32:1000,243')[1]
duct('TX S7-1, north half, B4', 'toilet exhaust, to the shaft by 1008 and up (44 x 12, 27 x 16)', [(xq2 + 17.5 * IN, ztop, et), (None, zn2, None), ('32:1283,112', None, None), ('32:1217,112', None, TOPD - 6 * IN), ('32:833,112', None, None), ('32:797,112', None, TOPD - 8 * IN), (67.75, None, None), (None, None, UP)], [(0, 34.4, 13), (1, 44, 12), (5, 27, 16)], swell=[1], shift=[2, 4], square=[6], r=.9)
duct('TX S7-1, south half, B4', 'toilet exhaust, to the shaft by 1008 and up (44 x 12)', [(xq2 - 17.5 * IN, ztop, et), (None, zs2, None), (69.04, None, None), (None, 38.85, None), (None, None, UP)], [(0, 34.4, 13), (1, 44, 12)], swell=[1], square=[2, 3], r=.6)
duct('TX S7-1A, B4', 'exhaust from the janitor\'s closet (10 x 10, 75 cfm), up in the shaft by 903', [(-21.8, 22.22, 270.9), (-23.6, None, None), (None, None, UP)], [(0, 10, 10)], square=[1], start='grille', hang=False, rim=1.0)
# the return from the loading dock (B6 leaves it under B4's steel, 42 x 16; v2.20.18: 22 x 32 from under the slab, as SCA-4's opening is too small for the other): up in the shaft east of 608 to B3's opening (RA S7-10)
q = B6['ACR-S5-3, return']['pts'][-1]
duct('ACR-S5-3, return, B4', 'return from the loading dock: RA S7-10, through the floor and on up (32 x 22)', [(q[0], q[2], q[1] + 302), (68.42, -25.8, 262.35), (None, None, UP)], [(0, 42, 16), (1, 22, 32)], side=[1, 0, 0], shift=[0])
# where another duct joins: no standing joint of the main there
for c in OUT:
    p = np.array(c['pts'][0]); d = np.array(c['pts'][1]) - p; d = d / np.linalg.norm(d); half = c['size'][0][1] / 2 + .16
    for m in OUT:
        if m is c or abs(d[1]) > .5: continue
        for i, (a, b) in enumerate(zip(m['pts'], m['pts'][1:])):
            a, b = np.array(a), np.array(b); L = np.linalg.norm(b - a); t = (b - a) / L; w = [s for s in m['size'] if s[0] <= i][-1][1] / 2; at = (p - a) @ t
            if abs(t[1]) < .1 and abs(t @ d) < .1 and 0 < at < L and abs(np.linalg.norm(p - a - at * t) - w) < .12: m.setdefault('bare', []).append([i, 0 if at - half < .4 else round(at - half, 3), round(at + half, 3)])
# v2.20.9: the 12" condensate main runs where the sprinklers' contractor found it (SP-2 rev 4, 5 and 7: straight south at 130'-6" east, "EL. 7'-10""), not by the plenums' wall as M-A-9: four ducts cross it at its own height and
# drop under it, 45 degrees down and up (ASSUMED: no sheet has the two together)
def dip(name, pts, leg, regs=None, bare=None, **k):
    """new points (x, z, drop) for a duct; leg: old leg -> new leg (register, door and bare numbers move with it: {old: (new, feet to add)})"""
    q = next(o for o in OUT if o['name'] == name); q['pts'] = [[x, round(EL - 302 - d, 4) if d is not None else y, z] for x, z, d, *y in [(a[0], a[1], a[2], *([a[3]] if len(a) > 3 else [])) for a in pts] for y in [y[0] if y else None]]
    for f in ('regs', 'access', 'bare'):
        if f in q: q[f] = [[leg[r[0]][0], round(r[1] + leg[r[0]][1], 3), *([round(r[2] + leg[r[0]][1], 3)] if f == 'bare' else r[2:])] for r in q[f] ]
    q.update(k)
A1, A2, B1, B2 = -29.04, -28.0, -25.83, -24.79   # (the main at x -26.92, 15 3/4" over its covering)
if __name__ == '__main__':
    def P(n): return next(o for o in OUT if o['name'] == n)['pts']
    q = P(NW + ', its end, east'); zr = q[1][2]; dip(NW + ', its end, east', [(q[0][0], q[0][2], 0), (q[1][0], zr, 0), (A1, zr, 0), (A2, zr, 1.04), (B1, zr, 1.04), (B2, zr, 0), (q[2][0], zr, 0), (q[3][0], zr, None, q[3][1]), (q[4][0], zr, None, q[4][1])], {1: (1, 0), 3: (7, 0)}, size=[[0, .5333, 1.0], [1, .8333, .8333], [7, 1.0, .5]], shift=[6])
    q = next(o for o in OUT if o['name'] == NW + ', its end, east'); q['regs'][1] = [5, round(-20.04 - B2, 3), *q['regs'][1][2:]]
    q = P(SW + ', west'); z = q[1][2]; dip(SW + ', west', [(q[0][0], q[0][2], 0), (q[1][0], z, 0), (-21.95, z, 0), (-22.95, z, 0), (-23.7, z, 0), (-24.83, z, 1.13), (-28.0, z, 1.13), (-29.13, z, 0), (q[4][0], z, 0)], {1: (1, 0)}, size=[[0, 2.95, 1.0], [1, 3.0833, 1.0], [3, 2.8333, 1.0]])
    q = P(SW + ', north, east end'); z0, z1, z2 = q[0][2], q[1][2], q[3][2]; XJ = -28.3; dip(SW + ', north, east end', [(q[0][0], z0, 0), (q[0][0], z1, 0), (XJ, z1, 0), (XJ, 21.4, 0), (XJ, 20.46, .94), (XJ, z2, .94), (-25.65, z2, .94), (-25.23, z2, .52), (q[4][0], z2, .52), (q[5][0], q[5][2], .52)], {3: (7, round(q[2][0] + 25.23, 3)), 4: (8, 0)}, size=[[0, .6167, .8333], [1, .9167, .8333], [5, .9167, .5917]], swell=[1, 5])
    q = P(SW + ', south, west end'); z = q[1][2]; dip(SW + ', south, west end', [(q[0][0], q[0][2], 0), (q[1][0], z, 0), (B2, z, 0), (B1, z, 1.04), (A2, z, 1.04), (A1, z, 0), (q[2][0], z, 0), (q[3][0], z, 0), (q[4][0], z, 0)], {1: (1, 0), 3: (7, 0)}, size=[[0, 1.6167, .8333], [1, 1.6667, .8333], [7, 1.1667, .8333]])
    next(o for o in OUT if o['name'] == SW + ', south, west end')['bare'][0] = [5, .205, 1.359]
json.dump({'src': 'M-A-9 rev 7 by tools/plans/b4_ducts.py; heights ASSUMED under B3\'s steel (the sheet gives none)', 'ducts': OUT}, open(os.path.join(ROOT, 'data', 'tower_a', 'b4_ducts.json'), 'w'), separators=(',', ':'))
print(len(OUT), 'ducts,', sum(len(d.get('regs', [])) for d in OUT), 'registers'); [print('CHECK', b) for b in bad]
