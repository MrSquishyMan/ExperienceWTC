"""v2.17.0: B6 and B5's ducts, Tower A -> data/tower_a/b6_ducts.json: python tools/plans/b6_ducts.py
Where: M-A-3 rev 7 (the upper plan; its columns' centres fit the model's within 1.2" rms: tools/plans/ma3_cal.json), M-A-2 rev 4 for what runs low.  How high: the sections of M-A-4 rev 4 and M-A-5
rev 5.  How big: the sizes written on the plans (wide x high, inches).  Where a duct leaves through the floor over the room its opening is SCA-4's (data/tower_a/b4_concrete.json): checked below.
u1 .. u9: pieces of M-A-3 as they were looked at: (piece, x, y) in its own pixels.  El: the duct's middle.  (These are equipment: no strings; walls are never read this way.)"""
import json, math, os, re
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, '..', '..')); CAL = json.load(open(os.path.join(HERE, 'ma3_cal.json')))
def U(c, x, y):
    lx, ly, k = CAL['crops'][c]; u, v = ((lx + x / k) - CAL['mu'][0]) / CAL['sc'], ((ly + y / k) - CAL['mu'][1]) / CAL['sc']
    f = np.array([1, u, v, u * u, u * v, v * v, u ** 3, u * u * v, u * v * v, v ** 3]); q = f @ np.array(CAL['Q']); return float(q[0]), float(q[1])
SCHED = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'b6_schedules.json'))); TS = open(os.path.join(ROOT, 'src', 'building', 'b6_units.ts'), encoding='utf-8').read()
W = dict(N=(0, -1), S=(0, 1), EA=(1, 0), W=(-1, 0), P30=(0.8660254, 0.5), Q30=(-0.5, 0.8660254)); PAD = {'PAD': 10 / 12, 'i(4)': 4 / 12, '0': 0.0}
def fan(n):   # its outlet's middle (x, z, El), the way the air leaves, its size: across (along the shaft) and along
    m = re.search(r"\{ n: '" + n + r"', at: \[([-.\d]+), ([-.\d]+)\], shaft: (\w+), out: (\w+), turn: (\d+), motor: [-.\d]+, pad: ([^,}]+)(?:, high: ([.\d]+))?", TS); x, z, sh, out, turn, pad, high = m.groups()
    s = (SCHED['supply'].get(n) or SCHED['other'].get(n) or SCHED['path'].get(n))['fan']; D = s['wheel_in'] / 12; t = math.radians(int(turn)); o = W[out]; pad = PAD[pad.strip()]; base = pad + (6.5 if D > 4 else 5.5) / 12; y = base + (1.06 - 0.3 * (90 + int(turn)) / 270 + 0.03) * D
    H = float(high or 0.82) * D; d = 0.53 * D * math.cos(t) - H * math.sin(t); e = 0.53 * D * math.sin(t) + H * math.cos(t); wide = D * (1.44 if 'DWDI' in s['width'] else 0.8)
    return dict(p=(float(x) + o[0] * d, float(z) + o[1] * d, 242 + y + e), dir=(-o[0] * math.sin(t), -o[1] * math.sin(t), math.cos(t)), wide=wide, long=1.06 * D, ew=sh in ('EA', 'W'))
OUT, NOTE, BOX = [], [], []
def box(name, what, plan, lo, hi): BOX.append(dict(name=name, what=what, plan=[[round(p[0], 4), round(p[1], 4)] for p in plan], y=[round(lo - 302, 4), round(hi - 302, 4)]))
def duct(name, what, nodes, size, **k):
    """nodes: (x, z, El), or (piece, px, py, El); a None coordinate: as the node before"""
    P = []
    for q in nodes:
        if isinstance(q[0], str): x, z = U(q[0], q[1], q[2]); el = q[3]
        else: x, z, el = q
        if P: x = P[-1][0] if x is None else x; z = P[-1][1] if z is None else z; el = P[-1][2] if el is None else el
        P.append([x, z, el])
    for a, b in zip(P, P[1:]):   # a leg that lies along an axis lies on it exactly
        for j in (0, 1, 2):
            if abs(a[j] - b[j]) < 0.3 and not k.get('loose'): b[j] = a[j]
    sh = set(k.pop('shift', []))   # a leg a little off its way (a taper drawn to one side, a small rise) keeps the way and shifts aside
    for i, (a, b) in enumerate(zip(P, P[1:])):
        v = [abs(b[j] - a[j]) for j in (0, 1, 2)]; m = max(v); o = math.hypot(*[q for q in v if q is not m][:2]) if v.count(m) == 1 else m
        if 1e-6 < o < 0.27 * m and i not in k.get('own', ()): sh.add(i)   # (`own`: legs that do run at that small angle)
    if sh: k['shift'] = sorted(sh)
    OUT.append(dict(name=name, what=what, pts=[[round(p[0], 4), round(p[2] - 302, 4), round(p[1], 4)] for p in P], size=[[i, round(a / 12, 4), round(b / 12, 4)] for i, a, b in size], **{q: v for q, v in k.items() if q not in ('loose', 'own')})); return P
def inches(f): return f['wide'] * 12 - 0.6, f['long'] * 12 - 0.6
OUTW = 106.83   # (v2.18.0: what leaves through the perimeter walls ends 1'-6" beyond the outer block)
LOW = 251.95   # (S5-3: what leaves for Sub-level 5 has its top right under the slab of Sub-level 4, El 252)
TOP = 265.2   # (through the floor over the room, El 264; closed there until B4's own round)

# ---------------------------------------------------------------- the north side
F = fan('VS-S5-2'); a, b = inches(F); x0, z0, e0 = F['p']
duct('VS-S5-2', 'garage make-up air, El 264', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, e0 + 2.8), (None, None, 258.95), (-68.05, None, 258.95), ('u1', 990, 921, 258.95), ('u1', 1241, 921, 258.95), (None, -100.15, None), (None, None, TOP)], [(0, b, a), (2, 48, 36), (3, 48, 26), (5, 72, 26)], start='flex', side=[0, 0, 1], r=1.0, square=[3, 7], shift=[4])
F = fan('E-S5-7'); a, b = inches(F); duct('E-S5-7', 'mechanical room exhaust', [F['p'], (None, None, F['p'][2] + 0.8), (None, -100.2, F['p'][2] + 3.3), (None, None, TOP)], [(0, a, b), (2, a, 40)], start='flex', loose=True, shift=[1])
F = fan('ACS-S5-1'); a, b = inches(F); x0, z0, e0 = F['p']; zm = U('u1', 1100, 1283)[1]
duct('ACS-S5-1', 'building services', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, e0 + 3.2), (None, None, 258.9), ('u1', 1035, 1283, 258.9), ('u1', 1085, 1283, 258.9), ('u1', 1290, 1283, 258.9)], [(0, b, a), (2, 44, 30), (5, 66, 30)], start='flex', side=[0, 0, 1])
duct('ACS-S5-1, to the shaft by 502', 'building services', [(U('u1', 1290, 1283)[0], U('u1', 1290, 1240)[1], 258.9), ('u1', 1548, 1240, 258.9), ('u1', 1548, 1395, 258.9), (None, -47.75, 258.9), (None, -47.05, 258.9), (None, -45.0, 259.24), (None, -41.72, 259.24), (None, None, TOP)], [(0, 22, 30), (3, 40, 24), (5, 40, 17)], r=1.0, vds=[[1, 1.4]], coils=[[3, 0.35, 'RCS-S5-3']], square=[6], shift=[4], plain=[0, 3], loose=True)
F = fan('VS-S5-3'); a, b = inches(F); x0, z0, e0 = F['p']
ZB = -52.55   # (the long run's middle: M-A-3's lines at both ends, within 0.4 ft of one straight line)
# (flat-bottomed at El 255.5 east of 1108: M-A-5 S5-8 (48 x 32: 255.5 - 258.2), S5-3 (48 x 23), M-A-4 S5-2 (48 x 14: 255.5 - 256.7))
duct('VS-S5-3', 'mechanical room ventilation, east', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 255.55), ('u1', 1400, 1126, 255.55), ('u1', 1540, 1126, 255.55), (-38.2, ZB, 255.55), (-29.5, ZB, 255.55), (-21.2, ZB, 256.83), (3.1, ZB, 256.83), (5.5, ZB, 256.58), (27.0, ZB, 256.58), (28.6, ZB, 256.46), (50.9, ZB, 256.46), (53.3, ZB, 256.29), (75.3, ZB, 256.29), (77.7, ZB, 256.08), (95.4, ZB, 256.08), (99.2, -53.7, 256.08), (108.6, None, 256.08)], end='cap', loose=True, shift=[16], plain=[17], size=[(0, 48, 62), (2, 48, 62), (3, 48, 44), (5, 48, 38), (7, 48, 32), (9, 48, 26), (11, 48, 23), (13, 48, 19), (15, 48, 14)], start='flex', side=[0, 0, 1], square=[2], vds=[[5, 2], [9, 4]],
     regs=[[k, u, f, 3, 1, '36 x 12, 1725 cfm'] for k, u in ((7, 14), (9, 6), (9, 17), (11, 6), (11, 17), (13, 6), (13, 17), (15, 9)) for f in 'LR'] + [[17, 7.6, 'B', 1.5, 3, '36 x 18']])
xw = x0 - 62 / 24
duct('VS-S5-3, west', 'mechanical room ventilation, west', [(xw, z0, 256.75), ('u1', 938, 1128, 256.75), ('u1', 888, 1128, 256.75), ('u1', 655, 1128, 256.75), ('u1', 610, 1128, 256.75), ('u1', 457, 1128, 256.75)], [(0, 48, 14), (2, 30, 14), (4, 20, 14)], end='cap', vds=[[0, 1]], regs=[[2, 6, 'R', 3, 1, '36 x 12'], [4, 2.5, 'L', 3, 0.8, '36 x 12'], [4, 2.5, 'R', 3, 0.8, '36 x 12']])
F = fan('VS-S5-4'); a, b = inches(F); x0, z0, e0 = F['p']
P4 = duct('VS-S5-4', 'tenant storage, El 264, 274, 284', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 254.4)], [(0, a, b)], start='flex', plain=[0, 1])
bn, bs = b * 30 / 58, b * 28 / 58; zn, zs = z0 - b / 24 + bn / 24, z0 + b / 24 - bs / 24
NH = 258.35
duct('VS-S5-4, north', 'tenant storage', [(x0, zn, 254.4), (None, None, NH), (None, U('u2', 136, 850)[1], NH)], [(0, a, bn - 0.2), (1, 77, bn - 0.2), (2, 77, 30)], square=[1], plain=[0])
zq = U('u2', 136, 850)[1]
duct('VS-S5-4, north, top', 'tenant storage, up by the north wall (74 x 20)', [(x0, zq, NH + 7.6 / 12), (None, -81.6, NH + 7.6 / 12), (-35.9, -87.5, 259.0), (None, -100.88, 259.0), (None, None, TOP)], [(0, 77, 14.8), (2, 74, 20)], square=[3], shift=[1], bare=[[0, -0.1, 9.0]], vds=[[2, 1.0]])
duct('VS-S5-4, north, bottom', 'tenant storage, east ("DOWN" x -29 to -21) and up by the north wall (76 x 20)', [(x0, zq, NH - 7.6 / 12), (None, -77.65, NH - 7.6 / 12), (-29.4, None, 257.85), (-20.9, None, 257.32), ('u2', 1160, 700, 257.32), ('u2', 1600, 390, 257.32), (24.9, -96.2, 257.32), (None, None, TOP)], [(0, 77, 14.8), (2, 76, 20)], r=1.0, square=[6], plain=[0], shift=[1, 2], bare=[[3, -0.1, 1]], vds=[[3, 23]])
XC = -35.35
XC = -35.35
duct('VS-S5-4, south', 'core ventilation, over the casing, straight down over the edge of the plenum, into the core (78 x 32)', [(x0, zs, 254.4), (None, None, 259.4), (XC, zs + 6, 259.4), (None, -45.75, 259.4), (None, -43.1, 259.86), (None, -16.7, 259.86), (None, None, 256.85), (None, -6.2, 256.85), (-15.1, 14.05, 256.85)], [(0, a, bs - 0.2), (1, 78, bs - 0.2), (2, 78, 32)], square=[1, 5, 6], r=0.8, plain=[0], shift=[3], bare=[[2, 12.6, 13.6], [3, -0.1, 2.8], [4, -0.1, 1.6], [6, -0.1, 11], [7, -0.1, 28.2]], loose=True, vds=[[2, 5]])
F = fan('VS-S5-5'); a, b = inches(F); x0, z0, e0 = F['p']
duct('VS-S5-5', 'tenant storage, El 264, 274, 284', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 254.7)], [(0, a, b)], start='flex', plain=[0, 1])
duct('VS-S5-5, west', 'tenant storage, west and north (96 x 28)', [(x0 - 1.5, z0, 254.7), (None, None, 256.95), ('u2', 1170, 1077, 256.95), ('u2', 1000, 1034, 256.95), ('u2', 735, 1034, 256.95), ('u2', 590, 1034, 255.15), ('u2', 408, 1034, 255.15), ('u2', 408, 560, 255.15)], [(0, 57, 36), (1, 57, 28), (3, 96, 28)], side=[0, 0, 1], square=[1], r=0.4)
duct('VS-S5-5, west, right half', 'tenant storage, through the north wall', [(U('u2', 458, 560)[0], U('u2', 408, 560)[1], 255.15), ('u2', 458, 460, 255.15), (-24.82, U('u2', 402, 275)[1], 257.6), (None, U('u2', 396, 185)[1], 260.1), (None, -OUTW, None)], [(0, 47, 28), (3, 78, 18)], r=0.6, shift=[1, 2], vds=[[3, 1.5]], plain=[0])
XL = -34.95; xl, zl = U('u2', 358, 520)
duct('VS-S5-5, west, left half', 'tenant storage, El 242: under the one of VS-S5-4, straight down inside the north wall and out (78 x 18)', [(U('u2', 358, 560)[0], U('u2', 408, 560)[1], 255.15), ('u2', 358, 520, 255.15), (XL, zl - (xl - XL), 255.15), (None, -100.95, 255.15), (None, None, LOW - 0.75), (None, -OUTW, None)], [(0, 47, 28), (2, 76, 18)], r=0.6, square=[3, 4], plain=[0], loose=True, vds=[[1, 6]])
duct('VS-S5-5, east', 'tenant storage, El 242: straight down inside the north wall and out (78 x 36)', [(x0 + 1.5, z0, 254.7), (None, None, 256.93), ('u2', 1500, 1077, 256.93), ('u2', 1622, 1077, 256.93), ('u2', 1622, 640, 256.93), ('u3', 160, 400, 256.93), ('u3', 236, 300, 256.93), (34.55, -99.8, 256.93), (None, None, LOW - 1.5), (None, -OUTW, None)], [(0, 57, 36), (3, 78, 36), (8, 73, 36)], side=[0, 0, 1], square=[1, 7, 8], r=0.8)
F = fan('VS-S5-6'); a, b = inches(F); x0, z0, e0 = F['p']; hi = b * 36 / 94; lo = b - hi; eh = e0 + b / 24 - hi / 24; el = e0 - b / 24 + lo / 24
duct('VS-S5-6', 'truck dock', [(x0, z0, e0), (x0 + 1.6, None, None)], [(0, a, b)], start='flex')
zs6 = z0 + a / 24
duct('VS-S5-6, top', 'truck dock, up by the east wall (58 x 42)', [(x0 + 1.6, z0, eh), (88.2, z0, eh), (92.1, zs6 - 66 / 24, 257.32), (95.2, zs6 - 61 / 24, 257.32), (99.6, None, 257.32), (None, None, 259.1), (None, zs6 - 29 / 12, 262.4), (None, None, TOP)], [(0, a, hi), (2, 66, 39), (3, 61, 41), (6, 58, 41)], shift=[1, 2, 5], square=[4], plain=[0], loose=True)
duct('VS-S5-6, bottom', 'truck dock, north and up by the east wall (96 x 42)', [(x0 + 1.6, z0, el), (88.2, None, el), (92.1, None, 253.05), (98.2, None, 253.05), (None, -75.0, 253.05), (None, None, 256.0), (99.6, None, 261.4), (None, None, TOP)], [(0, a, lo), (2, 71, 58), (3, 72, 58), (6, 41, 96)], square=[3, 4], shift=[1, 5], plain=[0, 1], loose=True)
F = fan('E-S5-8'); a, b = inches(F); duct('E-S5-8', 'mechanical room exhaust', [F['p'], (None, None, F['p'][2] + 0.8), (None, None, F['p'][2] + 1.6)], [(0, a, b)], start='flex')
x0, z0, e0 = F['p']; w1 = a * 48 / 86 - 0.3; w2 = a * 38 / 86 - 0.3
duct('E-S5-8, west half', 'mechanical room exhaust, up by the north wall', [(x0 - a / 24 + w1 / 24, z0, e0 + 1.6), (45.0, -100.55, 259.0), (None, None, TOP)], [(0, w1, b), (1, 84, 26)], shift=[0])
duct('E-S5-8, east half', 'mechanical room exhaust, up by the north wall', [(x0 + a / 24 - w2 / 24, z0, e0 + 1.6), (None, -100.3, 256.6), (55.0, None, 259.6), (None, None, TOP)], [(0, w2, b), (1, w2, 38), (2, 84, 38)], shift=[0, 1], bare=[[2, -0.1, 12]])
F = fan('ACR-S5-2'); a, b = inches(F); x0, z0, e0 = F['p']
xr = U('u2', 642, 122)[0]
EC = 247.82   # (S5-5: 43 high, El 246.06 to 249.58)
duct('ACR-S5-2', 'to where its discharge splits', [(x0, z0, e0), (x0 - 0.7, None, None), (-7.4, -97.08, EC), (-8.0, None, None)], [(0, a, b), (2, 64, 43)], start='flex', loose=True, shift=[1], plain=[0, 2])
duct('ACR-S5-2, to ACS-S5-2', "over to ACS-S5-2's casing (46 x 28, 72 x 20)", [(-8.0, -95.75, EC), (-9.8, -95.35, EC), (-12.83, None, EC), (None, None, 259.8), (None, -79.7, 259.8), (-13.05, -75.8, 259.8), (None, -59.0, 259.8), (-14.7, -52.0, 259.47), (None, -45.3, 259.47), (None, None, 251.6), (None, -45.35, 249.5)], [(0, 31.8, 43), (1, 28, 43), (3, 28, 46), (7, 20, 72), (10, 38, 72)], r=0.8, shift=[0, 4, 6, 9], square=[8], loose=True, plain=[0, 1])
duct('ACR-S5-2, spill', 'the rest up by the north wall (43 x 48, 68 x 20)', [(-8.0, -98.42, EC), (-11.0, -99.7, EC), (-15.0, None, EC), (None, None, 251.7), (None, -100.85, 255.8), (None, None, TOP)], [(0, 31.8, 43), (1, 48, 43), (4, 20, 68)], r=0.5, shift=[0, 3], loose=True, plain=[0, 1, 2])
box('ACR-S5-2, inlet box', "the box before the fan's inlet, its two returns into it", [(-3.4, -101.15), (2.95, -101.15), (2.95, -98.55), (-3.4, -98.55)], 242.6, 250.6)
duct('ACR-S5-2, inlet', "from the box to the fan's inlet", [(0.3, -96.82, 245.42), (None, -98.55, 245.42)], [(0, 42, 42)], start='flex', plain=[0], hang=False)
duct('ACR-S5-2, return', "from the substations and pump rooms down into the fan's box (46 x 24)", [(-12.65, -98.65, TOP), (None, None, 256.9), (-8.4, None, 256.9), (-4.4, -100.15, 256.9), (-0.7, None, 256.9), (None, None, 250.6)], [(0, 46, 24)], side=[1, 0, 0], r=0.35, shift=[2], loose=True, vds=[[4, 3.4]])
duct('ACR-S5-2, 25 x 13', "out of the fan's box, east and up by 1108's exhaust (25 x 13)", [(2.05, -100.1, 250.6), (None, None, 257.85), (4.6, None, 257.85), (10.0, None, 253.75), (12.0, None, 253.75), (18.0, -93.0, 253.75), (39.9, None, 253.75), (45.9, None, 256.0), (55.2, None, 256.0), (None, -98.1, 256.0), (None, None, TOP)], [(0, 13, 25)], side=[1, 0, 0], square=[1, 9, 10], shift=[2, 6], r=0.5, loose=True, plain=[1, 9], vds=[[0, 1.2]])
z1 = U('u3', 300, 480)[1]
duct('ACS-S5-2, 28 x 13', "from the underside of ACS-S5-2's duct, east and up by the north wall (28 x 13)", [(-17.0, -86.5, 258.63), (None, None, 255.4), (8.0, None, 255.4), (13.0, None, 254.7), (57.6, None, 254.7), (None, -98.1, 254.7), (None, None, TOP)], [(0, 13, 28)], side=[1, 0, 0], square=[1, 5], r=0.8, shift=[2], vds=[[2, 22]], loose=True, plain=[0, 5])
# ---------------------------------------------------------------- the south side
RISE = 99.665   # (the row of openings along the south wall, 4'-8" deep)
F = fan('VS-S5-9A'); a, b = inches(F); x0, z0, e0 = F['p']; c = 257.2; t = (c - e0) / 0.5
duct('VS-S5-9A', 'refrigeration room ventilation', [(x0, z0, e0), (None, z0 + 0.8660254 * t, c), (None, 77.6, c)], [(0, a, b), (1, a, b), (2, a, 86)], start='flex', r=0.4, loose=True)
top, bot = c + 22.4 / 12, c - 22.4 / 12; zE = U('u5', 400, 1243)[1]
duct('VS-S5-9A, top', 'refrigeration room ventilation', [(x0, 77.6, top), (None, zE, top), ('u5', 695, 1243, top)], [(0, a, 42.5), (1, 131, 42)], r=0.3, swell=[1])
xs = U('u5', 695, 1243)[0]; zn, zs = zE - 33 / 12 - 0.02, zE + 33 / 12 + 0.02
duct('VS-S5-9A, top, south half', 'up by the south wall', [(xs, zs, top), (-5, None, top), (None, RISE, top), (None, None, TOP)], [(0, 65, 42), (1, 78, 43.4)], r=3.0, square=[2], swell=[1])
dx = 5.0 - (xs + 5.68)
duct('VS-S5-9A, top, north half', 'up by the south wall', [(xs, zn, top), (xs + 5.68, None, top), (5.0, zn + dx, top), (None, RISE, top), (None, None, TOP)], [(0, 65, 42), (2, 78, 43.4)], r=0.3, square=[3], swell=[2], plain=[1], loose=True)
duct('VS-S5-9A, bottom, west half', 'up by the south wall', [(x0 - a / 48 - 0.02, 77.6, bot), (None, 82.6, bot), (-45, 94.0, bot), (None, RISE, bot), (None, None, TOP)], [(0, a / 2 - 0.4, 42.5), (1, 67, 42.5), (2, 78, 42.5)], plain=[0], r=1.9, swell=[1, 2])
duct('VS-S5-9A, bottom, east half', 'up by the south wall', [(x0 + a / 48 + 0.02, 77.6, bot), (None, 80.2, bot), (-35, 91.5, bot), (None, RISE, bot), (None, None, TOP)], [(0, a / 2 - 0.4, 42.5), (2, 78, 42.5)], loose=True, plain=[0], swell=[2], r=1.9)
F = fan('VS-S5-9C'); a, b = inches(F); x0, z0, e0 = F['p']; c = 256.45; t = (c - e0) / 0.5; zM = U('u6', 200, 1271)[1]; dz = zM - 78.2
P9 = duct('VS-S5-9C', 'refrigeration room ventilation', [(x0, z0, e0), (None, z0 + 0.8660254 * t, c), (None, 78.2, c), (x0 + dz, zM, c), (16.5, zM, c), (20.0, zM, c), (27.4, zM, c)], [(0, a, b), (1, a, 86), (5, 94, 102)], start='flex', r=0.3, loose=True)
top, bot = c + 26.7 / 12, c - 26.7 / 12; zn, zs = zM - 2.0, zM + 2.0   # "eq. T & B split": the top half serves the first two risers, over 9B's duct; the bottom half goes on under it and rises ("rise")
duct('VS-S5-9C, top, north half', 'up by the south wall', [(27.4, zn - 0.04, top), (45, None, top), (None, RISE, top), (None, None, TOP)], [(0, 46.5, 51), (1, 78, 44)], r=2.6, square=[2], swell=[1], plain=[0])
duct('VS-S5-9C, top, south half', 'up by the south wall', [(27.4, zs + 0.04, top), (35, None, top), (None, RISE, top), (None, None, TOP)], [(0, 46.5, 51), (1, 78, 44)], r=2.6, square=[2], swell=[1], plain=[0])
duct('VS-S5-9C, bottom', 'refrigeration room ventilation', [(27.4, zM, bot), (52, None, bot), (65, None, top), ('u6', 1038, 1271, top)], [(0, 94, 51)], plain=[0])
xe = U('u6', 1038, 1271)[0]
duct('VS-S5-9C, bottom, south half', 'up by the south wall', [(xe, zs + 0.04, top), (75, None, top), (None, RISE, top), (None, None, TOP)], [(0, 46.5, 51), (1, 78, 44)], r=2.6, square=[2], swell=[1], plain=[0])
duct('VS-S5-9C, bottom, north half', 'up by the south wall', [(xe, zn - 0.04, top), (85, None, top), (None, RISE, top), (None, None, TOP)], [(0, 46.5, 51), (1, 78, 44)], r=2.6, square=[2], swell=[1], plain=[0])
F = fan('VS-S5-9B'); a, b = inches(F); x0, z0, e0 = F['p']
duct('VS-S5-9B', 'refrigeration room ventilation, low along the south wall', [(x0, z0, e0), (None, 78.6, e0), (-25.6, 88.8, e0), (None, 91.0, e0)], [(0, a, b), (1, a, b)], start='flex', r=0.4)
duct('VS-S5-9B, east', 'refrigeration room ventilation, through the east wall', [(-25.6 + a / 24 - 4, 91.0, e0), (None, 97.3, e0), (-1.4, None, e0), (69.8, 98.9, e0), (78.4, 98.9, e0), (80, 99.1, e0), (88.6, 99.1, e0), (91, 99.5, e0), (97.0, 99.5, e0), (OUTW, 99.5, e0)], [(0, 95, 85), (3, 55, 85), (5, 50, 85), (7, 40, 85), (8, 48, 85)], square=[1], shift=[2, 4, 6, 7], loose=True, bare=[[1, 0, 30], [3, 3.2, 7.2], [5, 3, 7]])
# (v2.18.0: one level top over its 86, 64, 48 and 40": M-A-5 S5-3, S5-4: about El 253.8; 253.4 here, under VS-S5-9A's duct; drawn 24 wide, 19 between the risers and the wall's columns)
WBOT = e0 - 85 / 24; wx = -25.6 - a / 24 + 0.8
duct('VS-S5-9B, west', 'refrigeration room ventilation, along the south wall', [(wx, 91.0, e0), (None, 98.6, WBOT + 85 / 24), (None, 100.2, None), (-30.5, None, WBOT + 85 / 24), (-31.75, None, WBOT + 64 / 24), (-50, None, None), (-51.5, None, WBOT + 48 / 24), (-58, None, None), (-61, None, WBOT + 40 / 24), (-70, None, None)], [(0, 19, 85), (4, 19, 64), (6, 19, 48), (8, 16, 40)], end='cap', square=[2], shift=[0, 3, 5, 7], plain=[0, 1], loose=True, bare=[[4, 0.1, 6.7], [4, 9.8, 16.6], [6, 1.4, 5.6], [8, 1.9, 6.1]])
# their outlets into the refrigeration room, 42 x 24 through the perimeter wall between its columns, one in each bay (M-A-2 rev 4, M-A-3 rev 7: the pairs of lines; M-A-5 S5-3, S5-4: El 250.5 - 252.7; 7" lower and
# 22" high here, to pass under B5's edge and its channel: ASSUMED)
for k, x in enumerate(range(-65, 86, 10)):
    face = 100.867 if x < -61 else 100.992 if x < -30 else 101.26 if x < -1.4 else round(101.26 - (x + 1.4) / 71.2 * 0.067, 3) if x < 69.8 else 101.194 if x < 79 else 101.183
    duct(f'VS-S5-9B, outlet {k + 1}', 'refrigeration room ventilation, through the south wall (42 x 24)', [(x, face, 250.92), (None, 105.45, None)], [(0, 42, 24)], plain=[0], end='grille', hang=False, loose=True)
F = fan('VS-S5-10'); a, b = inches(F); x0, z0, e0 = F['p']
duct('VS-S5-10', 'tenant storage', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 256.0)], [(0, a, b)], start='flex', plain=[1])
bh = b / 2 - 0.1; NH10, SH10 = 259.25, 258.3
duct('VS-S5-10, north', 'tenant storage, toward the west wall (76 x 37)', [(x0, z0 - b / 48, 256.0), (None, None, NH10), (None, 56.4, NH10), (x0 + 5 / 12, 53.9, NH10), (None, 44.8, NH10), (-88.5, None, NH10)], [(0, a, bh), (1, a, bh), (3, 76, 37)], square=[1], plain=[0], r=0.9, vds=[[1, 5]], shift=[2], loose=True)
zw = 44.8
duct('VS-S5-10, north, bottom 25', 'tenant storage, to where it parts again', [(-88.5, zw, NH10 - 6 / 12), (-97.4, None, NH10 - 6 / 12)], [(0, 76, 24.8)], plain=[0], vds=[[0, 4]], loose=True)
duct('VS-S5-10, north, top 10', 'tenant storage, up by the west wall (65 x 14)', [(-97.4, zw, NH10 + 1.5 / 12), (-99.0, None, NH10 + 1.5 / 12), (-99.95, None, NH10 + 3.5 / 12), (-100.95, None, NH10 + 3.5 / 12), (None, None, TOP)], [(0, 76, 9.8), (2, 65, 13.8)], square=[3], plain=[0, 2], shift=[1], loose=True)
duct('VS-S5-10, north, bottom 15', 'tenant storage, El 242, straight down by the west wall and out through it (76 x 18)', [(-97.4, zw, NH10 - 11 / 12), (-98.2, None, NH10 - 11 / 12), (-99.4, None, NH10 - 12.5 / 12), (-101.52, None, NH10 - 12.5 / 12), (None, None, LOW - 0.75), (-OUTW, None, LOW - 0.75)], [(0, 76, 14.8), (2, 76, 17.8)], square=[3, 4], plain=[0, 2, 3], shift=[1], loose=True)
duct('VS-S5-10, north, top 12', 'tenant storage, up by the west wall by 1000 (72 x 14)', [(-88.5, zw, NH10 + 12.6 / 12), (-95.7, None, NH10 + 12.6 / 12), (None, 34.95, NH10 + 12.6 / 12), (-100.9, None, NH10 + 12.6 / 12), (None, None, TOP)], [(0, 76, 11.8), (2, 72, 11.8), (3, 72, 13.8)], square=[1, 2, 3], plain=[0], vds=[[1, 5]], loose=True)
duct('VS-S5-10, south', 'tenant storage, west and up by the west wall (86 x 35)', [(x0, z0 + b / 48, 256.0), (None, None, SH10), (None, 75.6, SH10), (None, 79.8, 255.4), (None, 84.7, 255.4), (-95.6, None, 255.4), (None, 75.5, 255.4)], [(0, a, bh), (3, a, 35)], square=[1, 4], plain=[0], r=0.6, vds=[[1, 7]], shift=[2], loose=True)
F = fan('VS-S5-8'); a, b = inches(F); x0, z0, e0 = F['p']; c = 254.57; t = (c - e0) / 0.5
duct('VS-S5-8', 'truck dock, up by the east wall (90 x 70)', [(x0, z0, e0), (None, z0 + 0.8660254 * t, c), (None, 80.6, c), (66, None, c), (76, None, 257.6), (82.5, None, 257.6), (92, 84.9, 257.6), (98.65, 84.9, 257.6), (None, None, TOP)], [(0, a, b), (1, a, 70), (4, 86, 66)], start='flex', r=0.55, square=[7], loose=True)
F = fan('VS-S5-7'); a, b = inches(F); x0, z0, e0 = F['p']; zh = U('u6', 700, 507)[1]
ZA, ZC = 58.0, 63.65
B7, HI7, LO7 = 255.3, 260.2, 256.68   # (S5-11: the 72 x 24's bottom; S5-3: the 72 x 20, El 259.35 - 261; S5-6: the 36 x 14, El 255.5 - 256.6, west of the casing's roof)
duct('VS-S5-7', 'mechanical room ventilation', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 253.4)], [(0, 48, 62)], start='flex', side=[0, 0, 1], plain=[0, 1])
duct('VS-S5-7, main', 'mechanical room ventilation, west (72 x 28, 72 x 24, 72 x 20)', [(x0 - 10 / 12, z0, 253.4), (None, None, 255.95), (72.6, None, 255.95), (68.0, None, B7 + 14 / 12), (60.2, None, B7 + 14 / 12), (57.5, None, B7 + 1), (39.6, None, B7 + 1), (37.1, None, B7 + 10 / 12), (24.15, None, B7 + 10 / 12), (22.0, 60.15, B7 + 10 / 12), (None, None, HI7), (18.5, 63.65, HI7), (-8.8, None, HI7)],
     [(0, 48, 42.8), (3, 72, 28), (5, 72, 24), (7, 72, 20)], side=[0, 0, 1], square=[1, 9, 10], shift=[2, 4, 6], r=0.6, vds=[[3, 1]], loose=True, regs=[[3, 4.0, 'L', 3, 1.17, '36 x 14, 2000 cfm'], [7, 2.0, 'L', 3, 1.17, '36 x 14, 2000 cfm']])
duct('VS-S5-7, west', 'mechanical room ventilation, 51 of the 72 (68 x 14)', [(-8.8, 63.65 - 10.5 / 12, HI7), (-11.0, None, HI7), (-20.0, 60.65 + 34 / 12, HI7), (-51.0, None, HI7)], [(0, 50.8, 20), (2, 68, 14)], plain=[0], shift=[1], vds=[[2, 9]], loose=True)
duct('VS-S5-7, west, 47', 'mechanical room ventilation, 47 of the 68, straight down by 1202 and west (50 x 14)', [(-51.0, 60.65 + 23.5 / 12, HI7), (-52.55, None, HI7), (None, None, LO7), (-54.0, None, LO7), (-57.5, 60.65 + 25 / 12, LO7), (-59.4, None, LO7), (-62.2, None, 256.05), (-66.1, 60.65 + 50 / 12 - 1.5, 256.05), (-69.3, None, 256.05), (None, 69.5, 256.05), (-80.6, None, 256.05), (-82.2, 69.6, 256.05), (-88.4, None, 256.05), (-91.8, 70.0, 253.35), (-99.2, None, 253.35)],
     [(0, 46.8, 14), (4, 50, 14), (7, 36, 14), (11, 36, 12), (13, 24, 11)], square=[1, 2], shift=[3, 5, 6, 10, 12], r=0.6, plain=[0, 1, 2], end='cap', vds=[[4, 1]], bare=[[4, -0.1, 1]], loose=True, regs=[[9, 8.7, 'L', 3, 0.85, '36 x 12, 1500 cfm'], [11, 3.6, 'R', 3, 0.85, '36 x 12, 1500 cfm'], [13, 4.6, 'L', 3, 0.8, '36 x 12, 1500 cfm']])
_t = math.hypot(3.9, 1.35)   # (the sheet's two registers where the 50 comes in to 36: one on the straight south side, one square to the slanted north side)
duct('VS-S5-7, west, 47, register south', 'register 36 x 14, 2000 cfm', [(-64.15, 60.65 + 50 / 12 + 0.05, 256.05), (None, 60.65 + 50 / 12 + 0.35, 256.05)], [(0, 36, 13)], plain=[0], end='grille', rim=0.45, hang=False, loose=True)
xb = U('u4', 1268, 900)[0]
duct('VS-S5-7, south branch', 'mechanical room ventilation, 21 of the 68, straight down by 1202 and south (28 x 14, 28 x 10)', [(-51.0, 60.65 + 57.5 / 12, HI7), (-52.55, None, HI7), (None, None, LO7 + 0.33), (None, 66.6, LO7 + 0.33), (-52.87, 69.0, LO7), (None, 77.6, LO7), (None, 80.0, LO7), (None, 92.2, LO7)], [(0, 20.8, 14), (4, 14, 28), (6, 10, 28)], square=[1, 2], shift=[3, 5], end='cap', plain=[0, 1, 2], vds=[[4, 3]], bare=[[3, -0.1, 2.5], [4, -0.1, 5]], loose=True, regs=[[4, 7.4, 'B', 2, 2, '24 x 24, 2000 cfm'], [6, 9.9, 'B', 2, 2, '24 x 24, 2000 cfm']])

xb = U('u5', 666, 850)[0] - 0.2
duct('VS-S5-7, branch by 1204', 'mechanical room ventilation, 21 of the 72, south (36 x 14)', [(-8.8, 63.65 + 25.5 / 12, HI7), (-12.25, None, HI7), (None, 69.0, HI7), (-12.9, 71.7, HI7), (None, 78.8, HI7)], [(0, 20.8, 20), (3, 36, 14)], r=0.6, vds=[[3, 2.4]], shift=[2], plain=[0], loose=True)
duct('VS-S5-7, branch by 1204, west', 'mechanical room ventilation, half of the 36, west (25 x 12)', [(-13.66, 78.8, HI7), (None, 80.65, HI7), (-17.2, None, HI7), (-31.1, None, HI7)], [(0, 17.6, 14), (1, 25, 12)], end='cap', r=0.35, plain=[0], swell=[1], loose=True, regs=[[2, 11.4, 'B', 2, 1.5, '24 x 18, 2000 cfm']])
duct('VS-S5-7, branch by 1204, south', 'mechanical room ventilation, half of the 36, south, down before VS-S5-9A and on under its duct (25 x 12)', [(-12.14, 78.8, HI7), (-11.7, 80.2, HI7), (None, 81.2, HI7), (None, None, 256.55), (None, 85.9, 256.55)], [(0, 17.6, 14), (1, 25, 12)], square=[2, 3], plain=[0, 1], shift=[0], end='cap', loose=True, regs=[[3, 3.2, 'B', 2, 1.5, '24 x 18, 2000 cfm']])
xe = x0 + 62 / 24; zq = U('u6', 1480, 507)[1]
E7E = 254.72; xe = x0 + 22 / 12
duct('VS-S5-7, east', 'mechanical room ventilation, 20 of the 64, east to where it parts in three', [(xe, z0, 253.4), (None, None, E7E), (81.6, None, E7E)], [(0, 48, 18.8)], side=[0, 0, 1], square=[1], plain=[0, 1], loose=True)
duct('VS-S5-7, east, straight', 'mechanical room ventilation, the middle 17, out through the east wall (20 x 20, 30 x 14)', [(81.6, z0 + 0.18, E7E), (84.0, z0 + 0.3, E7E), (89.3, None, E7E), (93.6, 55.0, E7E), (96.0, None, E7E), (98.2, None, 255.4), (OUTW + 0.6, None, 255.4)], [(0, 17, 18.8), (1, 20, 20), (5, 30, 14)], plain=[0, 1, 5], shift=[0, 4], r=0.6, end='cap', loose=True, bare=[[2, -0.1, 1]], vds=[[5, 1.0]], regs=[[5, 8.3, 'B', 1.5, 2, '24 x 18, 2000 cfm']])
duct('VS-S5-7, east, north', 'mechanical room ventilation, 21 of the 48, north by the reducing station (24 x 20, 20 x 15)', [(81.6, z0 - 1.41, E7E), (85.6, None, E7E), (None, 55.4, E7E), (85.7, 53.7, E7E), (None, 48.4, E7E), (86.45, 45.9, E7E), (None, 44.4, E7E), (None, None, 252.8), (87.5, None, 252.8), (88.5, None, 252.8)], [(0, 20.6, 18.8), (3, 39, 18.8), (5, 20, 15), (9, 14, 36)], square=[1, 6, 7], plain=[0, 1, 5, 7], shift=[2, 4], end='grille', loose=True, vds=[[3, 1.0]], regs=[[3, 3.7, 'B', 2, 2, '24 x 24, 2000 cfm']])
duct('VS-S5-7, east, south', 'mechanical room ventilation, 10 of the 48, south (20 x 16)', [(81.6, z0 + 1.58, E7E), (83.4, z0 + 2.1, E7E), (86.4, None, E7E), (None, 68.25, E7E)], [(0, 9.6, 18.8), (2, 20, 16)], r=0.35, swell=[2], plain=[0], shift=[0], end='cap', loose=True, bare=[[2, 3.5, 9]], regs=[[2, 5.9, 'L', 3, 1.17, '36 x 14, 2000 cfm']])
# ---------------------------------------------------------------- PATH's five machines (v2.18.3): "not in contract", drawn on M-A-2 rev 4 and M-A-3 rev 7; levels M-A-4 S5-2, S5-11, M-A-5 S5-7
# VS-S5-S11, the track's supply (v2.19.13, the user's 51): PATH's own contract, M-J-35 rev 1 (the ways and sizes), M-J-36 S5-1, S5-2, S5-3 (the heights: every top at El 258.35).  M-A-2 and M-A-3 had it otherwise ("not in contract").
#   East off its fan, north-east 104 x 70, split 49 / 55: the 55 x 70 east and down in the bay south of 206, out low through the east wall (50 x 78); the 49 x 70 on to 65 x 55, split 34 / 31: 42 x 50 north
#   through the wall between 157 and 159, 60 x 28 north, east and up by 201 and out through the east wall (28 x 60)
F = fan('VS-S5-S11'); a, b = inches(F); x0, z0, e0 = F['p']; T11 = 258.35; ca, sa = 0.9373, 0.3486
XV = 69.98; al = lambda P, d: (P[0] + ca * d, P[1] - sa * d); of = lambda P, d: (P[0] + sa * d, P[1] + ca * d)   # (along the slant; off it, southward)
C1 = al((XV, z0), 17.15); BJ = al((XV, z0), 9.65); A1 = al((XV, z0), 2.1)
duct('VS-S5-S11', 'PATH track supply (104 x 70)', [(x0, z0, e0), (x0 + 1.4, None, e0), (XV, None, e0), (*A1, e0), (*BJ, T11 - 35 / 12), (*C1, T11 - 35 / 12)], [(0, a, b), (4, 104, 70)], start='flex', r=0.6, shift=[3], loose=True)
S1 = of(C1, 49 / 24); V1 = al(S1, (S1[1] + 82.7) / sa)
XR = 99.25
duct('VS-S5-S11, east', 'PATH track supply, the 55 of the 104, east (55 x 70)', [(*S1, T11 - 35 / 12), (*V1, T11 - 35 / 12), (XR - 29 / 12, -82.7, T11 - 35 / 12)], [(0, 54.8, 70)], r=1.5, plain=[0], loose=True)
box('VS-S5-S11, east, its turn down', 'PATH track supply, where it turns down (vaned)', [(XR - 29 / 12, -82.7 - 27.4 / 12), (XR + 29 / 12, -82.7 - 27.4 / 12), (XR + 29 / 12, -82.7 + 27.4 / 12), (XR - 29 / 12, -82.7 + 27.4 / 12)], T11 - 70 / 12, T11)
LO, LH = 242.47, 78 / 12
duct('VS-S5-S11, east, down', 'PATH track supply, straight down (55 x 58)', [(XR, -82.7, T11 - 70 / 12), (None, None, LO + LH)], [(0, 58, 54.8)], side=[1, 0, 0], plain=[0])
box('VS-S5-S11, east, its foot', 'PATH track supply, the drop closed below, open to the south', [(XR - 29 / 12, -82.7 - 27.4 / 12), (XR + 29 / 12, -82.7 - 27.4 / 12), (XR + 29 / 12, -82.7 + 27.4 / 12), (XR - 29 / 12, -82.7 + 27.4 / 12)], LO, LO + LH)
duct('VS-S5-S11, east, low', 'PATH track supply, south and out through the east wall between 206 and 209 (50 x 78)', [(XR - 4 / 12, -82.7 + 27.4 / 12, LO + LH / 2), (None, -75.0, None), (OUTW, None, None)], [(0, 50, 78)], square=[1])
N1 = of(C1, -55 / 24); N2 = of(al(N1, 4.1), -8 / 12); N3 = al(N2, 2.45)
duct('VS-S5-S11, north', 'PATH track supply, the 49 of the 104 (49 x 70, 65 x 55)', [(*N1, T11 - 35 / 12), (*N2, T11 - 27.5 / 12), (*N3, T11 - 27.5 / 12)], [(0, 48.8, 70), (1, 65, 55)], lean=[0], loose=True)
M1 = of(N3, -15.5 / 12); XN = 93.12; V2 = al(M1, (XN - M1[0]) / ca)
duct('VS-S5-S11, north, out', 'PATH track supply, north and out through the wall between 157 and 159 (34 x 55, 42 x 50)', [(*M1, T11 - 27.5 / 12), (*V2, None), (None, -93.6, None), (93.55, -98.55, T11 - 26.4 / 12), (None, -OUTW, None)], [(0, 33.8, 55), (3, 42, 50)], r=0.9, shift=[2], plain=[0], loose=True, vds=[[3, 2.0]])
M2 = of(N3, 17 / 12); J1 = (95.95, -90.95); J2 = (98.28, -96.95); V3 = al(M2, 4.21)
duct('VS-S5-S11, corner', 'PATH track supply, north, east and up by 201, out through the east wall at the ceiling (31 x 55, 60 x 28, 28 x 60; 15" lower than drawn there, under the strut across the corner: ASSUMED)', [(*M2, T11 - 27.5 / 12), (*V3, None), (*J1, None), (*J2, T11 - 14 / 12), (J2[0] + 0.208 * 3.37, -100.25, None), (103.3, None, None), (None, None, 259.88), (OUTW, None, None)], [(0, 30.8, 55), (3, 60, 28)], r=0.58, lean=[2], own=[1, 2, 3], square=[5, 6], plain=[0], loose=True)
# ACS-S5-S6, the mezzanine's supply: 64 x 86 east, parted top and bottom: 78 x 40 up by the east wall, 72 x 44 south and up
F = fan('ACS-S5-S6'); a, b = inches(F); x0, z0, e0 = F['p']; EM = 256.3; XS = 66.0
duct('ACS-S5-S6', 'PATH mezzanine supply (64 x 86)', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 257.05), (60.5, None, 257.05), (63.6, None, EM), (XS, None, EM)], [(0, b, a), (4, 64, 86)], start='flex', side=[0, 0, 1], square=[2], shift=[3])
top, bot = EM + 21.6 / 12, EM - 21.6 / 12
duct('ACS-S5-S6, top', 'PATH mezzanine supply, up by the east wall (78 x 40)', [(XS, z0, top), (69.1, None, top), (84.05, -25.2, top), (100.165, None, top), (None, None, TOP)], [(0, 64, 42.9), (1, 78, 40)], r=0.5, square=[3], loose=True)
duct('ACS-S5-S6, bottom', 'PATH mezzanine supply, south and up by the east wall (72 x 44)', [(XS, z0, bot), (70.4, None, bot), (None, 14.5, bot), (91.4, 27.0, bot), (None, 37.0, bot), (None, 44.5, 257.35), (None, 65.0, 257.35), (100.09, None, 257.35), (None, None, TOP)], [(0, 64, 42.9), (1, 72, 42.9), (5, 72, 39)], r=0.6, square=[1, 7], loose=True)
# ACR-S5-S6, the mezzanine's return: two 72 x 30 down by the east wall and into its box; its fan's 78 x 54 west: to ACS-S5-S6's roof (144 x 42) and north over the plenum to VS-S5-S11's
RX, RE = 94.6, 259.95
duct('ACR-S5-S6, north return', 'PATH mezzanine return, from the north (72 x 30)', [(100.0, -54.9, TOP), (None, None, RE), (RX, None, RE), (None, -46.5, RE), (None, -41.0, 254.9), (None, -6.7, 254.9), (None, None, 252.6)], [(0, 30, 72)], side=[1, 0, 0], square=[1, 2, 5], shift=[3])
duct('ACR-S5-S6, south return', 'PATH mezzanine return, from the south (72 x 30)', [(100.4, 25.0, TOP), (None, None, RE - 0.1), (RX, None, RE - 0.1), (None, 6.45, RE - 0.1), (None, None, 252.6)], [(0, 30, 72)], side=[1, 0, 0], square=[1, 2, 3])
F = fan('ACR-S5-S6'); a, b = inches(F); x0, z0, e0 = F['p']; EW = 258.8
duct('ACR-S5-S6', 'PATH mezzanine return, west (78 x 54; 74 between the seats of the beams at 708 and 807: ASSUMED)', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, EW), (43.0, None, EW)], [(0, a, b), (2, 74, 54)], start='flex', square=[2], side=[0, 0, 1], end='cap', plain=[0, 1], bare=[[2, x0 - 67.1, x0 - 65.0], [2, x0 - 59.5, x0 - 42.9]])
duct('ACR-S5-S6, to ACS-S5-S6', 'PATH mezzanine return, down into the mezzanine supply (144 x 42)', [(53.2, z0 + 37 / 12, 259.05), (None, 15.0, 259.05), (None, None, 252.6)], [(0, 144, 42)], square=[1])
# (north: 96 x 54, flat enough to pass under ACS-S5-5's 60 x 14 (El 258.4) and over the plenum's roof, then over its guard rail and down: M-A-3; how it passes the two is ASSUMED)
duct('ACR-S5-S6, to VS-S5-S11', 'PATH mezzanine return, north and down into the track supply (136 x 40)', [(47.4, z0 - 37 / 12, EW), (None, -14.1, EW), (48.9, -16.7, EW), (53.5, -24.673, 256.45), (54.9, -27.1, 256.45), (None, -38.4, 256.45), (None, -41.9, 257.95), (None, -44.85, 257.95), (None, None, 254.49)],   # (v2.19.13: its last part and its drop 136 x 40 as M-J-35 rev 1 and M-J-36 S5-2; 1 ft lower than there, under the standpipe to 509: ASSUMED)
     [(0, 96, 52), (3, 120, 40), (6, 136, 40)], square=[7], loose=True, r=0.4)
# ACS-S5-S7, the offices' and lockers' supply: up leaning north out of its casing, 78 x 36 north-east and up by the east wall
F = fan('ACS-S5-S7'); a, b = inches(F); x0, z0, e0 = F['p']; E7 = 258.1; dz = F['dir'][1] / F['dir'][2]; zt = z0 + dz * (E7 - e0)
duct('ACS-S5-S7', 'PATH offices and lockers supply (78 x 36)', [(x0, z0, e0), (None, z0 + dz * 2.1, e0 + 2.1), (None, zt, E7), (None, 68.6 - x0, E7), (68.6 + 15.3, -15.3, E7), (100.165, None, E7), (None, None, TOP)], [(0, a, b), (2, 78, 36)], start='flex', r=0.33, square=[5], loose=True, plain=[0],
     regs=[[4, 6.0, 'B', 2, 1.17, '24 x 14, 1625 cfm']])
# ACR-S5-S7, the offices' and lockers' return: in from the floor's opening to its inlet, up, west and north (84 x 24) to ACS-S5-S7's roof
F = fan('ACR-S5-S7'); a, b = inches(F); x0, z0, e0 = F['p']
duct('ACR-S5-S7', 'PATH offices and lockers return, to ACS-S5-S7 and VS-S5-6 (84 x 24)', [(x0, z0, e0), (None, None, e0 + 0.7), (None, None, 255.2), (93.6, None, 255.2), (90.6, None, 255.2), (84.7, None, 255.2), (None, -8.2, 255.2), (76.3, -16.6, 255.2), (None, -22.9, 255.2)],
     [(0, b, a), (2, 52, 38), (4, 84, 24)], side=[0, 0, 1], start='flex', r=2.15, square=[2], loose=True, plain=[0, 1])
box('ACR-S5-S7, over ACS-S5-S7', 'where a part of it goes down into ACS-S5-S7', [(72.8, -26.8), (79.8, -26.8), (79.8, -22.9), (72.8, -22.9)], 254.2, 256.2)
duct('ACR-S5-S7, to ACS-S5-S7', "down into ACS-S5-S7's casing, by its automatic louver damper", [(76.3, -24.85, 254.2), (None, None, 250.7)], [(0, 84, 42)], plain=[0], loose=True)
duct('ACR-S5-S7, to VS-S5-6', "on north and down into VS-S5-6's casing, by its automatic louver damper (64 x 24, 104 x 24, 104 x 36)", [(76.1, -26.8, 255.2), (None, -29.2, 255.2), (78.6, -40.8, 256.7), (None, -44.9, 256.7), (None, None, 254.9), (None, None, 253.9), (None, None, 252.88)], [(0, 64, 24), (2, 100, 24), (5, 100, 34)], square=[3], shift=[1], plain=[3], loose=True)
duct('ACR-S5-S7, riser', 'PATH offices and lockers return, down from the floor over the room to its fan (28 x 72)', [(100.45, 15.0, TOP), (None, None, 243.2)], [(0, 28, 72)], side=[1, 0, 0], end='cap', bare=[[0, 15.7, 20.8]], loose=True)
duct('ACR-S5-S7, inlet', "from the riser to the fan's inlet", [(98.335, 15.4, 247.0), (99.28, None, 247.0)], [(0, 56, 56)], start='flex', plain=[0], hang=False, loose=True)
# --- ACS-S5-5: 45 x 32 to the core, 76 x 20 up by the south wall
F = fan('ACS-S5-5'); a, b = inches(F); x0, z0, e0 = F['p']   # its shaft runs north-south: a along z
duct('ACS-S5-5', 'plaza and building services', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 254.6)], [(0, b, a)], start='flex', side=[1, 0, 0])
EH5, EC5, ER5 = 259.855, 256.44, 259.0   # (over ACR-S5-5's level 58 x 44, El 254 - 257.9; S5-3 through the core: 64 x 20 El 255.9 - 257.6, after its rise 258.2 - 259.8)
an, au = a * 26 / 48, a * 22 / 48; zn, zs = z0 - a / 24 + an / 24, z0 + a / 24 - au / 24
duct('ACS-S5-5, north', 'building services, to the core (64 x 32, 45 x 32, 64 x 20)', [(x0, zn, 254.6), (None, None, EH5), (None, zn - 3.2, EH5), (29.1, 57.5, EH5), (None, 46.5, EH5), (28.42, 46.0, EH5), (28.42, 39.4, EH5), (29.15, 36.1, EC5), (None, -15.8, EC5), (None, -19.9, ER5)], [(0, b, an - 0.2), (1, 64, an - 0.2), (2, 64, 32), (5, 45, 32), (7, 64, 20)], square=[1], plain=[0], shift=[4, 6, 8], bare=[[3, 2.5, 9.0], [5, 0, 4.4], [7, 0.1, 3.6], [7, 43.5, 44.9]], loose=True)
# (the 64 x 32 parts by 1006: 45 x 32 on to the core, 19 x 32 east through RCS-S5-6 to riser 1S; a branch west out of the 45 x 32 through RCS-S5-10 to riser 15)
duct('ACS-S5-5, by 1007', 'through reheat coil RCS-S5-6 to the shaft west of 1007 (36 x 20)', [(31.075, 46.0, EH5), (31.22, 42.95, EH5), (None, 40.35, EH5), (36.15, None, EH5), (38.0, None, EH5), (38.7, None, EH5), (40.0, None, EH5), (42.35, None, EH5), (None, None, TOP)], [(0, 18.6, 32), (3, 24, 28), (4, 47, 22), (6, 36, 20)], r=0.6, square=[7], coils=[[4, 0.35, 'RCS-S5-6']], vds=[[6, 0.8]], shift=[0], bare=[[1, -0.1, 1.2]], plain=[4, 6], loose=True)
duct('ACS-S5-5, by 1006', 'through reheat coil RCS-S5-10 to the shaft by 1005A (26 x 12)', [(26.45, 34.7, 256.8), (23.6, None, 257.8), (21.95, None, 257.8), (21.2, None, 257.8), (19.9, None, 257.8), (15.115, None, 257.8), (None, 39.2, 257.8), (None, None, TOP)], [(0, 26, 12), (2, 38, 14), (4, 24, 12)], r=0.5, square=[6], coils=[[2, 0.375, 'RCS-S5-10']], vds=[[5, 2.2]], plain=[2], bare=[[0, 0, 1.2]], shift=[0], loose=True)
duct('ACS-S5-5, south', 'plaza, up by the south wall', [(x0, zs, 254.6), (None, None, 258.55), (25.05, None, 258.55), (None, 72.15, 258.55), (24.3, 74.2, 258.55), (None, 74.9, 258.55), (24.75, 77.2, 258.55), (None, 81.0, 261.77), (None, 94.0, 261.77), (None, 98.0, 260.3), (None, 100.4, 260.3), (None, None, TOP)], [(0, b, au - 0.2), (1, 32, au - 0.2), (3, 20, 71), (4, 24, 89), (6, 20, 76)], square=[1, 2, 10], plain=[0, 1, 4], coils=[[4, 0.35, 'RCS-S5-9']], vds=[[7, 5]], shift=[3, 5], loose=True)
xk = 29.15
duct('ACS-S5-5, core, 18 part', 'to the shaft west of 506', [(xk - 1.92, -19.9, ER5), (None, -25.5, ER5), (28.2, -27.4, ER5), (None, -28.6, ER5), (23.55, -34.26, ER5), (22.972, -34.954, ER5), (21.1, -38.2, ER5), (None, -41.3, ER5), (None, None, TOP)], [(0, 17.8, 20), (2, 36, 20), (4, 50, 20), (6, 50, 10)], plain=[0, 2, 4], square=[7], r=0.3, coils=[[4, 0.35, 'RCS-S5-5']], loose=True, shift=[1])
duct('ACS-S5-5, core, 46 part', 'to the shafts by 507 and the east wall', [(xk + 0.75, -19.9, ER5), (None, -23.3, ER5), (37.6, None, ER5), (40.0, -25.7, ER5)], [(0, 45.8, 20)], plain=[0, 1, 2], square=[1], r=0.3)
q = 0.70710678; o1, o2 = 5.8 / 12 * q, 17.2 / 12 * q
duct('ACS-S5-5, east wall', 'loading dock, by 607, up by the east wall', [(40.0 + o1, -25.7 + o1, ER5), (44.6 + o1, -30.3 + o1, ER5), (46.6 + o1, -30.95 + o1, ER5), (60.4, -35.22, ER5), (64.0, None, ER5), (67.0, None, 260.3), (81.65, -35.3, 260.3), (84.4, None, 260.3), (85.1, None, 260.3), (87.1, None, 260.3), (100.9, None, 260.3), (None, None, TOP)], [(0, 34, 20), (3, 60, 14), (7, 66, 15), (9, 60, 14)], r=0.5, square=[10], plain=[0, 1, 7], coils=[[7, 0.35, 'RCS-S5-7']], loose=True, vds=[[5, 6]])
duct('ACS-S5-5, by 507', 'to the shaft west of 507', [(40.0 - o2, -25.7 - o2, ER5), (41.5, -25.7 - 2 * o2 - 1.5 + 0.0, ER5), (None, -31.6, ER5), (None, -33.2, ER5), (None, -34.9, ER5), (None, -35.6, ER5), (None, -37.0, ER5), (None, -39.35, ER5), (None, None, TOP)], [(0, 11.6, 20), (2, 36, 10), (4, 36, 15), (6, 36, 10)], r=0.3, square=[7], plain=[0, 4], coils=[[4, 0.35, 'RCS-S5-8']], vds=[[6, 0.8]], loose=True)

F = fan('ACR-S5-5'); a, b = inches(F); x0, z0, e0 = F['p']
E58 = 255.98
duct('ACR-S5-5, spill', 'building services return, spill down into the plenum (58 x 44), level all its way', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, E58), (16.05, None, E58), (None, 52.1, E58), (74.85, None, E58), (None, 42.5, E58), (None, None, 251.77)], [(0, a, b), (3, 44, 58), (6, 42, 84)], start='flex', side=[1, 0, 0], square=[2, 3, 6], r=0.5, loose=True, bare=[[4, 10.0, 21.0], [4, 33, 52]])
duct('ACR-S5-5, to ACS-S5-5', "off its north side, down into ACS-S5-5's casing, by its automatic louver damper (95 x 40)", [(32.6, 49.65, E58), (None, 45.0, E58), (None, None, 252.1)], [(0, 95, 43.6), (1, 95, 40)], square=[1], plain=[0], loose=True)
duct('ACR-S5-5, core', 'return from the core (60 x 18)', [(24.6, -16.0, 260.85), (25.6, -15.0, 260.85), (28.1, -12.5, 260.1), (29.2, -11.4, 260.1), (None, 14.0, 260.1), (24.8, 18.4, 260.1), (18.8, 24.4, 256.36), (16.1, 27.1, 256.36), (None, 44.5, 256.36), (None, None, 252.95), (None, 58.6, 252.95), (None, 62.6, 252.3), (None, 72.0, 249.6), (None, 74.4, 249.6)], [(0, 60, 18), (10, 36, 26)], square=[8, 9], r=0.6, bare=[[0, -0.1, 0.8]], loose=True)
duct('ACR-S5-5, core, top 12', 'return from the core, down by stair B (60 x 14)', [(15.38, -20.4, TOP), (None, None, 261.1), (20.2, None, 261.1), (24.6, -16.0, 261.1)], [(0, 14, 60), (1, 11.8, 60)], side=[1, 0, 0], square=[1], r=0.6, bare=[[2, -0.1, 9.0]], loose=True, vds=[[1, 1.2]])
duct('ACR-S5-5, core, bottom 6', 'return from the core, down by column 506 (42 x 10)', [(20.67, -39.95, TOP), (None, None, 260.64), (None, -26.4, 260.64), (None, -23.2, 260.17), (None, -19.85, 260.17), (21.82, -18.7, 260.17), (24.6, -16.0, 260.34)], [(0, 42, 10), (6, 60, 5.8)], side=[1, 0, 0], square=[1], r=0.3, loose=True, shift=[2], lean=[5], bare=[[3, -0.1, 4], [4, -0.1, 2]])
duct('ACR-S5-5, plaza', 'return from the plaza, up by the south wall (76 x 20)', [(15.8, 80.65, 251.7), (14.0, None, 261.77), (None, 94.0, 261.77), (None, 98.0, 260.3), (None, 100.5, 260.3), (None, None, TOP)], [(0, 43, 26), (1, 43, 20), (2, 76, 20)], square=[1, 4], vds=[[1, 6]])
# ---------------------------------------------------------------- the core, the west side
duct('VS-S5-4, core, top 18', 'the top 18 of its split: east and up by 1005 (76 x 20)', [(-15.1, 14.05, 257.43), (-12.35, 16.8, 257.43), (-9.0, None, 257.43), (-2.8, None, 259.53), (4.9, None, 259.53), (8.8, 20.4606, 259.53), (13.2, 24.5906, 259.9), (18.75, 29.8, 259.9), (19.5, 33.0, 259.9), (None, 40.5, 259.9), (None, None, TOP)], [(0, 78, 17.6), (3, 76, 20)], square=[9], r=0.4, vds=[[3, 1]], plain=[0, 1], bare=[[4, 4.2, 6.2], [5, -0.1, 1.6]], loose=True, shift=[2])
duct('VS-S5-4, core, bottom 14', 'the bottom 14 of its split: south and up by 1004 (60 x 18)', [(-15.1, 14.05, 256.1), (-13.45, 15.7, 256.1), (None, 20.6, 256.1), (-12.85, 26.1, 258.6), (None, 40.45, 258.6), (None, None, TOP)], [(0, 78, 13.6), (2, 60, 14), (3, 60, 18)], square=[4], r=0.4, shift=[2], plain=[0], loose=True)
F = fan('ACS-S5-1'); zz = U('u1', 1290, 1283)[1]
duct('ACS-S5-1, core', 'building services, through reheat coil RCS-S5-1 into the core', [(U('u1', 1290, 1283)[0], zz + 1.04, 258.9), (-49.4, None, 258.9), (None, -47.6, 258.9), (None, -45.55, 258.9), (None, -44.85, 258.9), (None, -42.0, 258.9), (None, -36.4, 258.9)], [(0, 43.5, 30), (3, 72, 34), (5, 30, 42)], r=0.4, coils=[[3, 0.35, 'RCS-S5-1']], plain=[0, 3], loose=True)
duct('ACS-S5-1, core, top 20', 'building services, to the shaft east of 1002 (30 x 20, 42 x 16)', [(-49.4, -36.4, 259.8), (None, -28.0, 259.8), (None, -21.0, 258.35), (None, -12.4, 258.35), (None, 0.0, 256.9), (None, 9.5, 256.9), (-42.45, 21.6, 256.9), (None, 40.4, 256.9), (None, None, TOP)], [(0, 30, 19.8), (5, 42, 16)], r=0.6, plain=[0], square=[7], vds=[[0, 2]], loose=True, shift=[1, 3])
duct('ACS-S5-1, core, bottom 22', 'building services, back to the shaft east of 502 (40 x 18)', [(-49.4, -36.4, 258.05), (None, -33.5, 258.05), (-42.6, None, 258.05), (None, -39.6, 258.05), (None, None, TOP)], [(0, 30, 21.8), (2, 40, 18)], square=[1, 2, 3], plain=[0])
zz = U('u1', 1105, 1350)[1]
duct('ACS-S5-1, west', 'building services, through reheat coil RCS-S5-2, along the west wall (10 x 16)', [(-59.7, zz + 0.1, 258.4), (None, -45.1, 258.4), (-68.0, None, 258.4), (-69.4, None, 258.4), (-70.1, None, 258.4), (-71.3, None, 258.4), (-94.0, None, 258.4), (-96.0, None, 256.45), (-101.52, None, 256.45), (None, -19.5, 256.45), (None, -16.0, 257.85), (None, 21.4, 257.85), (None, None, 259.3), (-101.3, 21.62, 261.0), (None, None, TOP)], [(0, 10, 16), (3, 22.6, 18), (5, 10, 16)], r=0.4, square=[8, 11], shift=[6, 9, 12], loose=True, coils=[[3, 0.35, 'RCS-S5-2']], plain=[3], vds=[[0, 1.5]])   # (v2.21.3: its end turns up: riser IS S7-8 by column 424, M-A-3 rev 7, M-A-9, M-A-10, M-A-11; until then it had ended here in a grille)
# v2.18.0 (RULES 159): what a duct ends at.  VS-S5-4's south duct parts into the core's two in a box; ACR-S5-5's two returns come together in the box before its one closed inlet (their forms ASSUMED)
0 and box('VS-S5-4, where the south duct parts', 'a box where the duct parts into the core\'s two', [(-19.898, 15.848), (-15.302, 11.252), (-10.6, 13.83), (-10.6, 17.7), (-15.95, 17.7)], 256.07, 258.73)
box('ACS-S5-5, by 1007, where it parts', 'where the duct to the shaft by 1007 parts from the main one', [(31.765, 46.5), (30.295, 46.0), (31.765, 46.0)], EH5 - 16 / 12, EH5 + 16 / 12)
_r = lambda x0, z0, x1, z1: [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
for q in ((_r(13.14, 74.4, 17.6, 81.8), 244.9, 250.6), (_r(14.0, 74.4, 17.6, 79.5), 250.6, 251.2), (_r(14.0, 79.5, 17.6, 81.8), 250.6, 251.7)): box('ACR-S5-5, inlet box', "the box before the fan's inlet, its two returns into it", *q)
# ACR-S5-1: hung over the plenum's roof along the west wall; it draws from the core (46 x 18) and gives to VS-S5-2's and ACS-S5-1's casings (40 x 34, two 72 x 30), the rest up (V.D., top)
duct('ACR-S5-1, core', 'return from the core (46 x 18)', [(-8.15, 40.4, TOP), (None, None, 256.6), (None, 29.38, 256.6), (-28.5, None, 256.6), (-34.0, 25.0, 256.6), (-44.5, 7.3, 256.6), (None, -17.4, 256.6), (-52.6, None, 256.6), (-60.8, None, 260.3), (-99.05, None, 260.3), (None, -19.95, 260.3), (None, -22.4, 259.3)], [(0, 46, 24), (1, 46, 18)], r=0.6, square=[1], loose=True, vds=[[6, 6]], side=[1, 0, 0], shift=[7, 10])   # (v2.19: over B5's west stair right under the steel, El 261.18: a body bends under it, none crawls; down to its plenum after it: the user's 39c)
XF, ZF0, ZF1 = -99.43, -40.2, -34.3   # (the fan's casing: b6_gear.ts)
box('ACR-S5-1, plenum', 'its plenum, 76 x 60 x 30', [(-101.7, -28.3), (-96.65, -28.3), (-96.65, -22.4), (-101.7, -22.4)], 259.3 - 1.25, 259.3 + 1.25)
duct('ACR-S5-1, spill', "from the plenum's top up by the west wall (60 x 20 \"TOP\", V.D.; 60 x 14 through SCA-4's 1'-6\" opening)", [(-100.87, -25.2, 260.55), (-101.3, None, 262.0), (None, None, TOP)], [(0, 20, 60), (1, 13.5, 60)], shift=[0], plain=[0, 1])
duct('ACR-S5-1, inlet', 'from the plenum to the fan (46 x 24)', [(XF, ZF1, 259.3), (None, -33.5, 259.3), (-99.4, -29.3, 259.3), (None, -28.3, 259.3)], [(0, 40, 30), (2, 46, 24)], start='flex', plain=[0, 2], loose=True)
zn1, zn2 = U('u1', 300, 973)[1], U('u1', 300, 1328)[1]
duct('ACR-S5-1, north', 'to VS-S5-2, ACS-S5-1 and the room (40 x 34)', [(XF, ZF0, 259.3), (None, -41.0, 259.3), (-99.6, -45.0, 259.3), (None, -71.0, 259.3), (-98.517, -79.6, 259.3)], [(0, 40, 30), (2, 40, 34), (4, 14, 34)], start='flex', end='cap', plain=[0], bare=[[2, 2.5, 11.2], [2, 16.8, 26.0]], loose=True, shift=[1, 3])
duct('ACR-S5-1, register', 'to the mechanical room (44 x 12, 3010 cfm)', [(-97.93, -76.2, 259.3), (-97.3, None, 259.3)], [(0, 44, 12)], plain=[0], end='grille', hang=False, loose=True)
for n, zc, top in (('VS-S5-2', zn1, 249.12), ('ACS-S5-1', zn2, 250.07)):
    duct(f'ACR-S5-1, to {n}', f"into {n}'s casing, by its automatic louver damper (72 x 30)", [(-97.93, zc + 1.25, 259.3), (-94.0, zc, 259.3), (-87.4, None, 259.3), (None, None, top)], [(0, (72 if n == 'VS-S5-2' else 60) + 30, 30), (1, 72 if n == 'VS-S5-2' else 60, 30)], square=[2], shift=[0], loose=True)
# VS-S5-1: its two halves west
F = fan('VS-S5-1'); a, b = inches(F); x0, z0, e0 = F['p']
z1, z2 = U('u1', 520, 418)[1], U('u1', 520, 545)[1]
duct('VS-S5-1', 'tenant storage, El 242, 253', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 257.2), (-76.9, -87.85, 257.2)], [(0, b, a), (2, 36, a), (3, 36, 100)], start='flex', side=[1, 0, 0], square=[2])
q = 0.70710678
duct('VS-S5-1, north half', 'tenant storage, toward the north-west corner (75 x 36)', [(-76.9, -88.9, 257.2), (-89.9, None, 257.2), (-93.5, -92.5, 257.2)], [(0, 74.2, 36)], r=1.2, plain=[0], loose=True)
duct('VS-S5-1, corner', 'tenant storage, 53 of the 75 to the corner', [(-93.5 + 11 / 12 * q, -92.5 - 11 / 12 * q, 257.2), (-93.5 + 11 / 12 * q - 1.1 * q, -92.5 - 11 / 12 * q - 1.1 * q, 257.2), (-97.2, -97.38, 257.2)], [(0, 52.6, 36), (2, 72, 40)], plain=[0], lean=[1], loose=True)   # (clear of the columns' blocks on both sides of the corner)
duct('VS-S5-1, corner, top', 'tenant storage, El 253, out through the corner (72 x 20: "EQ. T. & B. SPLIT")', [(-97.2, -97.38, 258.04), (-102.4, -102.58, 258.04)], [(0, 70, 19.8)], bare=[[0, -0.1, 1.5]], loose=True)
duct('VS-S5-1, corner, bottom', 'tenant storage, El 242, down inside the corner and out through it (72 x 20)', [(-97.2, -97.38, 256.36), (-98.85, -99.03, 256.36), (None, None, LOW - 8.3 / 12), (-102.4, -102.58, LOW - 8.3 / 12)], [(0, 70, 19.8), (1, 70, 16.6)], square=[1, 2], plain=[0], loose=True)
duct('VS-S5-1, 22 part', 'tenant storage, El 253, out through the west wall (22 of the 75, 38 x 20 at the wall)', [(-93.5 - 26.5 / 12 * q, -92.5 + 26.5 / 12 * q, 257.2), (-93.5 - 26.5 / 12 * q - 0.75, -92.5 + 26.5 / 12 * q - 0.75, 257.2), (-100.4, -93.8, 257.2), (-OUTW, None, 257.2)], [(0, 20.4, 36), (2, 38, 20)], r=0.1, plain=[0], shift=[1], loose=True, vds=[[2, 1.0]])
duct('VS-S5-1, south half', 'tenant storage, El 242, down by the west wall and out through it (70 x 18)', [(-76.9, -84.73, 257.2), (-81.9, -83.93, 257.2), (-90.0, None, 257.2), (-92.6, -84.35, 257.2), (-98.0, -84.427, 257.2), (-100.85, None, 257.2), (None, None, LOW - 9 / 12), (-OUTW, None, LOW - 9 / 12)], [(0, 24.6, 36), (1, 45, 27), (3, 53, 24), (4, 66, 18)], square=[5, 6], shift=[0, 2, 3], loose=True, plain=[1, 4], vds=[[3, 2.0]])
# VS-S5-10's south duct divides by the west wall: its top into two 43 x 20 up by the wall, its bottom (86 x 15) west into B5's storage
xs, zq = -95.6, 75.5
duct('VS-S5-10, south, west riser', 'tenant storage, up by the west wall (40 x 24)', [(xs - 1.79, zq, 256.03), (None, 72.0, 256.03), (None, 69.2, 256.33), (None, 62.3, 256.33), (-101.0, None, 256.33), (None, None, TOP)], [(0, 42.8, 19.8), (2, 40, 22)], r=0.3, square=[3, 4], plain=[0], shift=[1], loose=True)
duct('VS-S5-10, south, east riser', 'tenant storage, up by the west wall (40 x 24)', [(xs + 1.79, zq, 256.03), (None, 72.0, 256.03), (None, 69.2, 256.33), (None, 57.7, 256.33), (-101.0, None, 256.33), (None, None, TOP)], [(0, 42.8, 19.8), (2, 40, 22)], r=0.5, square=[4], plain=[0], shift=[1], loose=True)
duct('VS-S5-10, south, bottom', "west to the wall (86 x 15, 72 x 20)", [(xs, zq, 254.57), (None, 64.75, 254.57), (-100.2, None, 254.57)], [(0, 86, 14.8), (2, 72, 19.8)], square=[1], bare=[[0, -0.1, 7.0]], loose=True)
duct('VS-S5-10, south, bottom, out', 'tenant storage, El 253, on out through the west wall', [(-100.2, 64.75, 254.98), (-OUTW, None, 254.98)], [(0, 72, 9.8)], plain=[0], loose=True)
duct('VS-S5-10, south, bottom, down', 'tenant storage, El 242, down at the wall and out through it (72 x 20)', [(-100.2, 64.6, 254.16), (-102.75, None, 254.16), (None, None, 253.6), (None, None, 252.2), (None, None, LOW - 10 / 12), (-OUTW, None, LOW - 10 / 12)], [(0, 71, 9.8), (3, 71, 20)], square=[1, 4], plain=[0], loose=True)
F = fan('VS-S5-11'); a, b = inches(F); x0, z0, e0 = F['p']
E11 = 251.45
duct('VS-S5-11', 'generator room, under the ducts of VS-S5-10 (70 x 28), at the corner 28 x 70 down to El 242 and out', [(x0, z0, e0), (None, z0 + E11 - e0, E11), (None, 65.0, E11), (-94.2, 70.0, E11), (None, 78.4, E11), (-98.3, 82.5, E11), (None, 88.4, E11), (-100.15, 97.0, 254.9), (None, 101.35, 254.9), (None, None, LOW - 14 / 12), (-OUTW, None, LOW - 14 / 12)], [(0, a, b), (1, a, 28), (3, 70, 28), (7, 28, 70)], start='flex', side=[1, 0, 0], r=0.35, shift=[2, 6], square=[8, 9], loose=True, vds=[[3, 4]])
# ---------------------------------------------------------------- the cabinet units (their outlets: tools/plans, b6_units.ts CABINETS)
for k, xa, xm in ((0, -17.35, -18.44), (1, -12.85, -16.51)):   # (S5-1, S5-8: two of its fans' outlets, low, coming together: 46b)
    duct(f'ACS-S5-2, {"west" if k == 0 else "east"} outlet', 'utilities, substation and pump rooms, to where the two come together (23 x 24)', [(xa, -60.0, 248.95), (None, None, 249.5), (None, None, 252.3), (None, -63.2, 252.3), (xm, -70.4, 252.3)], [(0, 21, 24), (4, 23, 24)], start='flex', square=[2], shift=[3], side=[1, 0, 0], loose=True)
duct('ACS-S5-2', 'utilities, substation and pump rooms, straight up, north and up by the north wall (46 x 28)', [(-17.475, -70.4, 252.3), (None, -72.9, 252.3), (None, None, 259.8), (None, -76.0, 259.8), (-17.0, -80.0, 259.8), (None, -92.0, 259.8), (None, -98.65, 259.8), (None, None, TOP)], [(0, 46, 24), (2, 46, 28), (6, 46, 24)], r=0.9, shift=[3], plain=[0], loose=True, vds=[[5, 2]])
duct('ACS-S5-3', 'loading dock, over its casing to the shaft west of 507 (70 x 20)', [(32.3, -61.6, 248.95), (None, None, 249.5), (None, None, 255.6), (None, None, 259.36), (None, -57.6, 259.36), (41.012, -50.2, 259.36), (None, -41.45, 259.36), (None, None, TOP)], [(0, 40, 24), (3, 70, 20)], start='flex', square=[3, 6], side=[1, 0, 0], r=0.5)
F = fan('ACR-S5-3'); a, b = inches(F); x0, z0, e0 = F['p']
duct('ACR-S5-3', 'loading dock return, to ACS-S5-3 and VS-S5-5 (36 x 20)', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 254.4), (None, -67.2, 254.4), (23.3, -67.2 + x0 - 23.3, 254.4), (None, -47.2, 254.4)], [(0, b, a), (2, 36, 20)], start='flex', side=[1, 0, 0], r=0.5, loose=True, bare=[[4, 8.0, 14.5]])
box('ACR-S5-3, where it parts', 'where it parts to ACS-S5-3 and VS-S5-5', [(21.8, -47.2), (24.8, -47.2), (24.8, -44.2), (21.8, -44.2)], 254.4 - 10 / 12, 254.4 + 10 / 12)
duct('ACR-S5-3, to ACS-S5-3', "down into ACS-S5-3's casing (36 x 18, 42 x 21, its automatic louver damper)", [(24.8, -45.7, 254.4), (31.75, None, 254.4), (None, None, 253.2), (None, None, 251.2), (None, None, 249.52)], [(0, 36, 18), (3, 24, 42)], square=[1], plain=[1, 3], loose=True)
duct('ACR-S5-3, to VS-S5-5', "down into VS-S5-5's casing (36 x 18)", [(21.8, -45.7, 254.4), (12.25, None, 254.4), (None, None, 253.6), (None, None, 252.8), (None, None, 252.45)], [(0, 36, 18), (3, 36, 42)], square=[1], plain=[1, 3], loose=True)
box('ACR-S5-3, inlet box', "the box before the fan's inlet, its return into it", [(31.5, -73.5), (34.6, -73.5), (34.6, -72.0), (31.5, -72.0)], 242.8, 247.5)
duct('ACR-S5-3, inlet', "from the box to the fan's inlet", [(33.4, -70.49, 245.02), (None, -72.0, 245.02)], [(0, 28, 28)], start='flex', plain=[0], hang=False)
duct('ACR-S5-3, return riser', "up from the box before the fan's inlet (16 x 37, 42 x 37)", [(33.05, -72.75, 247.5), (None, None, 252.6), (None, -72.25, 256.9), (None, None, 258.18)], [(0, 37, 15), (2, 37, 41.8)], side=[1, 0, 0], shift=[1], plain=[2])
box('ACR-S5-3, return corner', 'where its return turns down', [(31.5, -74.05), (34.6, -74.05), (34.6, -70.55), (31.5, -70.55)], 258.18, 259.52)
duct('ACR-S5-3, return', 'return from the loading dock (42 x 16)', [(34.6, -72.3, 258.85), (44.5, None, 258.85), (None, -51.15, 258.85), (68.9, None, 258.85), (None, -25.8, 258.85), (None, None, 259.95)], [(0, 42, 16)], square=[4], r=2.0, loose=True)      # (v2.20.18: over it B4's part begins, that goes through SCA-4's opening, 3'-3" x 3'-1 1/2")
json.dump(dict(src='M-A-3 rev 7, M-A-2 rev 4; levels: M-A-4 rev 4, M-A-5 rev 5 (tools/plans/b6_ducts.py)', ducts=OUT, boxes=BOX), open(os.path.join(ROOT, 'data', 'tower_a', 'b6_ducts.json'), 'w', newline='\n'), indent=0)
OP = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'b4_concrete.json')))['openings']; bad = 0
for d in OUT:
    p, q = d['pts'][-2:]
    if q[1] + 302 > 264 and abs(q[1] - p[1]) > 0.1:
        a, b = [s for s in d['size'] if s[0] <= len(d['pts']) - 1][-1][1:]; o = [o for o in OP if o['x0'] < q[0] < o['x1'] and o['z0'] < q[2] < o['z1']]; print(f"{d['name']:34s} up at {q[0]:7.2f} {q[2]:7.2f}", 'opening', [round(o[0][k], 2) for k in ('x0', 'x1', 'z0', 'z1')] if o else 'NONE', f'{a * 12:.0f} x {b * 12:.0f}'); bad += not o
for d in OUT:   # (legs a little off every axis: is each meant?)
    for i, (a, b) in enumerate(zip(d['pts'], d['pts'][1:])):
        v = [abs(q - p) for p, q in zip(a, b)]; L = math.hypot(*v); t = math.degrees(math.acos(min(1, max(v) / L))) if L else 90
        if 0.05 < t < 40 and i not in d.get('shift', []): print('  leans', d['name'], i, f'{t:.0f} deg', [round(q, 1) for q in a], [round(q, 1) for q in b])
print(len(OUT), 'ducts;', bad, 'risers without an opening')
