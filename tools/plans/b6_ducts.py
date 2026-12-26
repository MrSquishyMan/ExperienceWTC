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
        if 1e-6 < o < 0.27 * m: sh.add(i)
    if sh: k['shift'] = sorted(sh)
    OUT.append(dict(name=name, what=what, pts=[[round(p[0], 4), round(p[2] - 302, 4), round(p[1], 4)] for p in P], size=[[i, round(a / 12, 4), round(b / 12, 4)] for i, a, b in size], **{q: v for q, v in k.items() if q != 'loose'})); return P
def inches(f): return f['wide'] * 12 - 0.6, f['long'] * 12 - 0.6
OUTW = 106.83   # (v2.18.0: what leaves through the perimeter walls ends 1'-6" beyond the outer block)
TOP = 265.2   # (through the floor over the room, El 264; closed there until B4's own round)

# ---------------------------------------------------------------- the north side
F = fan('VS-S5-2'); a, b = inches(F); x0, z0, e0 = F['p']
duct('VS-S5-2', 'garage make-up air, El 264', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, e0 + 2.8), (None, None, 258.95), (-68.05, None, 258.95), ('u1', 990, 921, 258.95), ('u1', 1241, 921, 258.95), (None, -100.15, None), (None, None, TOP)], [(0, b, a), (2, 48, 36), (3, 48, 26), (5, 72, 26)], start='flex', side=[0, 0, 1], r=1.0, square=[3, 7], shift=[4])
F = fan('E-S5-7'); a, b = inches(F); duct('E-S5-7', 'mechanical room exhaust', [F['p'], (None, None, F['p'][2] + 0.8), (None, -100.2, F['p'][2] + 3.3), (None, None, TOP)], [(0, a, b), (2, a, 40)], start='flex', loose=True, shift=[1])
F = fan('ACS-S5-1'); a, b = inches(F); x0, z0, e0 = F['p']; zm = U('u1', 1100, 1283)[1]
duct('ACS-S5-1', 'building services', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, e0 + 3.2), (None, None, 258.9), ('u1', 1035, 1283, 258.9), ('u1', 1085, 1283, 258.9), ('u1', 1290, 1283, 258.9)], [(0, b, a), (2, 44, 30), (5, 66, 30)], start='flex', side=[0, 0, 1])
duct('ACS-S5-1, to the shaft by 502', 'building services', [(U('u1', 1290, 1283)[0], U('u1', 1290, 1240)[1], 258.9), ('u1', 1548, 1240, 258.9), ('u1', 1548, 1395, 258.9), ('u1', 1548, 1470, 258.9), (None, -41.72, 258.9), (None, None, TOP)], [(0, 22, 30), (3, 40, 17)], r=1.0, vds=[[1, 2.5]], coils=[[3, 0.9, 'RCS-S5-3']], square=[4], plain=[0])
F = fan('VS-S5-3'); a, b = inches(F); x0, z0, e0 = F['p']
ZB = -52.55   # (the long run's middle: M-A-3's lines at both ends, within 0.4 ft of one straight line)
# (flat-bottomed at El 255.5 east of 1108: M-A-5 S5-8 (48 x 32: 255.5 - 258.2), S5-3 (48 x 23), M-A-4 S5-2 (48 x 14: 255.5 - 256.7))
duct('VS-S5-3', 'mechanical room ventilation, east', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 255.55), ('u1', 1400, 1126, 255.55), ('u1', 1540, 1126, 255.55), (-38.2, ZB, 255.3), (-29.5, ZB, 255.3), (-21.2, ZB, 256.83), (3.1, ZB, 256.83), (5.5, ZB, 256.58), (27.0, ZB, 256.58), (28.6, ZB, 256.46), (50.9, ZB, 256.46), (53.3, ZB, 256.29), (75.3, ZB, 256.29), (77.7, ZB, 256.08), (95.4, ZB, 256.08)], end='cap', size=[(0, 48, 62), (2, 48, 62), (3, 48, 44), (5, 48, 38), (7, 48, 32), (9, 48, 26), (11, 48, 23), (13, 48, 19), (15, 48, 14)], start='flex', side=[0, 0, 1], square=[2], vds=[[5, 2], [9, 4]],
     regs=[[7, 5, 'B', 3, 1, '36 x 12, 1725 cfm'], [7, 17, 'B', 3, 1, '36 x 12, 1725 cfm'], [9, 6, 'B', 3, 1, '36 x 12, 1725 cfm'], [9, 17, 'B', 3, 1, '36 x 12, 1725 cfm'], [11, 6, 'B', 3, 1, '36 x 12, 1725 cfm'], [11, 17, 'B', 3, 1, '36 x 12, 1725 cfm'], [13, 6, 'B', 3, 1, '36 x 12, 1725 cfm'], [13, 17, 'B', 3, 1, '36 x 12, 1725 cfm'], [15, 9, 'B', 3, 1, '36 x 12, 1725 cfm']])
xw = x0 - 62 / 24
duct('VS-S5-3, west', 'mechanical room ventilation, west', [(xw, z0, 256.75), ('u1', 938, 1128, 256.75), ('u1', 888, 1128, 256.75), ('u1', 655, 1128, 256.75), ('u1', 610, 1128, 256.75), ('u1', 457, 1128, 256.75)], [(0, 48, 14), (2, 30, 14), (4, 20, 14)], end='cap', vds=[[0, 1]], regs=[[2, 6, 'R', 3, 1, '36 x 12'], [4, 2.5, 'L', 3, 0.8, '36 x 12'], [4, 2.5, 'R', 3, 0.8, '36 x 12']])
F = fan('VS-S5-4'); a, b = inches(F); x0, z0, e0 = F['p']
P4 = duct('VS-S5-4', 'tenant storage, El 264, 274, 284', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 254.4)], [(0, a, b)], start='flex', plain=[0, 1])
bn, bs = b * 30 / 58, b * 28 / 58; zn, zs = z0 - b / 24 + bn / 24, z0 + b / 24 - bs / 24
duct('VS-S5-4, north', 'tenant storage', [(x0, zn, 254.4), (None, None, 257.45), (None, U('u2', 136, 850)[1], 257.45)], [(0, a, bn - 0.2), (1, 77, bn - 0.2), (2, 77, 30)], square=[1], plain=[0])
zq = U('u2', 136, 850)[1]
duct('VS-S5-4, north, top', 'tenant storage, up by the north wall', [(x0, zq, 258.08), ('u2', 136, 605, 258.4), ('u2', 116, 452, 258.4), (U('u2', 116, 150)[0], -100.88, 258.4), (None, None, TOP)], [(0, 77, 14.8), (1, 77, 20), (2, 74, 20), (3, 74, 20)], square=[3], shift=[0, 1], vds=[[2, 1.0]])
duct('VS-S5-4, north, bottom', 'tenant storage, east and up by the north wall', [(x0, zq, 256.8), (None, U('u2', 480, 700)[1], 256.8), ('u2', 1160, 700, 257.1), ('u2', 1600, 390, 257.1), (24.9, -96.2, 257.1), (None, None, TOP)], [(0, 77, 14.8), (1, 76, 14.8), (2, 76, 20)], r=1.0, square=[1, 4], plain=[0], vds=[[2, 2]])
XC = -35.35
duct('VS-S5-4, south', 'core ventilation, over the casing into the core (78 x 32)', [(x0, zs, 254.4), (None, None, 259.3), (XC, zs + 6, 259.3), (None, -46.0, 259.3), (None, -33.0, 257.4), (None, -6.0, 257.4), (None, -4.2, 257.4), (-17.6, 13.55, 257.4)], [(0, a, bs - 0.2), (1, 78, bs - 0.2), (2, 78, 32)], square=[1], r=0.8, plain=[0], loose=True, vds=[[4, 6]])
F = fan('VS-S5-5'); a, b = inches(F); x0, z0, e0 = F['p']
duct('VS-S5-5', 'tenant storage, El 264, 274, 284', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 254.7)], [(0, a, b)], start='flex', plain=[0, 1])
duct('VS-S5-5, west', 'tenant storage, west and north', [(x0 - 1.5, z0, 254.7), (None, None, 257.0), ('u2', 1170, 1077, 257.0), ('u2', 1000, 1034, 257.0), ('u2', 735, 1034, 257.0), ('u2', 590, 1034, 254.85), ('u2', 408, 1034, 254.85), ('u2', 408, 560, 254.85)], [(0, 57, 36), (1, 57, 28), (3, 96, 28)], side=[0, 0, 1], square=[1], r=0.4)
duct('VS-S5-5, west, right half', 'tenant storage, through the north wall', [(U('u2', 458, 560)[0], U('u2', 408, 560)[1], 254.85), ('u2', 458, 460, 254.85), (-24.82, U('u2', 402, 275)[1], 257.6), (None, U('u2', 396, 185)[1], 260.1), (None, -OUTW, None)], [(0, 47, 28), (3, 78, 18)], r=0.6, shift=[1, 2], vds=[[3, 1.5]], plain=[0])
duct('VS-S5-5, west, left half', 'tenant storage, up by the north wall', [(U('u2', 358, 560)[0], U('u2', 408, 560)[1], 254.85), ('u2', 358, 520, 254.85), ('u2', 150, 300, 254.85), (-36.15, -100.6, 253.32), (None, -OUTW, None)], [(0, 47, 28), (2, 60, 20)], r=0.6, plain=[0, 1], shift=[2])
duct('VS-S5-5, east', 'tenant storage, through the north wall', [(x0 + 1.5, z0, 254.7), (None, None, 256.93), ('u2', 1500, 1077, 256.93), ('u2', 1622, 1077, 256.93), ('u2', 1622, 640, 256.93), ('u3', 160, 400, 256.93), ('u3', 236, 300, 256.93), (36.6, -101.4, 253.65), (None, -OUTW, None)], [(0, 57, 36), (3, 78, 36), (7, 48, 36)], side=[0, 0, 1], square=[1], r=0.8, shift=[6])
F = fan('VS-S5-6'); a, b = inches(F); x0, z0, e0 = F['p']; hi = b * 36 / 94; lo = b - hi; eh = e0 + b / 24 - hi / 24; el = e0 - b / 24 + lo / 24
duct('VS-S5-6', 'truck dock', [(x0, z0, e0), (x0 + 1.6, None, None)], [(0, a, b)], start='flex')
duct('VS-S5-6, top', 'truck dock, up by the east wall (58 x 42)', [(x0 + 1.6, z0, eh), (88.2, z0, eh), (95.1, -63.65, eh + 0.4), (99.92, None, eh + 0.4), (None, None, TOP)], [(0, a, hi), (2, 72, 40)], shift=[1], square=[3], plain=[0])
duct('VS-S5-6, bottom', 'truck dock, north and up by the east wall (96 x 42)', [(x0 + 1.6, z0, el), (88.2, None, el), (91.7, -64.4, el), (96.9, None, el), (None, -68.2, el), (99.9, -72.3, el + 0.76), (None, -75.0, el + 0.76), (None, None, 256.0), (None, None, 261.4), (None, None, TOP)], [(0, a, lo), (2, 58, 58), (5, 42, 58), (8, 42, 96)], square=[3, 6], shift=[1, 4], plain=[0, 1], loose=True)
F = fan('E-S5-8'); a, b = inches(F); duct('E-S5-8', 'mechanical room exhaust', [F['p'], (None, None, F['p'][2] + 0.8), (None, None, F['p'][2] + 1.6)], [(0, a, b)], start='flex')
x0, z0, e0 = F['p']; w1 = a * 48 / 86 - 0.3; w2 = a * 38 / 86 - 0.3
duct('E-S5-8, west half', 'mechanical room exhaust, up by the north wall', [(x0 - a / 24 + w1 / 24, z0, e0 + 1.6), (45.0, -100.55, 259.0), (None, None, TOP)], [(0, w1, b), (1, 84, 26)], shift=[0])
duct('E-S5-8, east half', 'mechanical room exhaust, up by the north wall', [(x0 + a / 24 - w2 / 24, z0, e0 + 1.6), (None, -100.3, 256.6), (55.0, None, 259.6), (None, None, TOP)], [(0, w2, b), (1, w2, 38), (2, 84, 38)], shift=[0, 1])
F = fan('ACR-S5-2'); a, b = inches(F); x0, z0, e0 = F['p']
xr = U('u2', 642, 122)[0]
duct('ACR-S5-2', 'substation and pump room return', [(x0, z0, e0), (x0 - 1.4, None, None), (x0 - 3.6, None, None), (xr, None, e0), (None, None, 252.3), (None, -101.1, 256.6), (None, None, TOP)], [(0, a, b), (2, 48, 43), (5, 20, 68)], start='flex', square=[3], shift=[4], loose=True)
z1 = U('u3', 300, 480)[1]
duct('ACR-S5-2, minimum outside air', '28 x 13, up by the north wall', [(-16.6, z1, 252.4), (None, None, 254.1), (7.0, None, 254.1), (11.0, None, 254.7), (U('u3', 780, 300)[0], None, 254.7), (None, -98.05, 254.7), (None, None, TOP)], [(0, 28, 13), (5, 46, 13)], start='grille', side=[0, 0, 1], square=[1, 5], r=0.8, vds=[[1, 7.8]], plain=[5], bare=[[3, 21.5, 26]])   # (v2.18.0: on west under the 46 x 28 ducts to the dashed opening at x -16.6, down)
# ---------------------------------------------------------------- the south side
RISE = 99.665   # (the row of openings along the south wall, 4'-8" deep)
F = fan('VS-S5-9A'); a, b = inches(F); x0, z0, e0 = F['p']; c = 257.2; t = (c - e0) / 0.5
duct('VS-S5-9A', 'refrigeration room ventilation', [(x0, z0, e0), (None, z0 + 0.8660254 * t, c), (None, 77.6, c)], [(0, a, b), (1, a, b), (2, a, 86)], start='flex', r=0.4, loose=True)
top, bot = c + 22.4 / 12, c - 22.4 / 12; zE = U('u5', 400, 1243)[1]
duct('VS-S5-9A, top', 'refrigeration room ventilation', [(x0, 77.6, top), (None, zE, top), (-34.0, None, top), (-31.0, None, top), ('u5', 695, 1243, top)], [(0, a, 42.5), (3, 131, 42)], r=0.3)
xs = U('u5', 695, 1243)[0]; zn, zs = zE - 33 / 12 - 0.02, zE + 33 / 12 + 0.02
duct('VS-S5-9A, top, south half', 'up by the south wall', [(xs, zs, top), (-5, None, top), (None, RISE, top), (None, None, TOP)], [(0, 65, 42)], r=3.9, square=[2])
dx = 5.0 - (xs + 5.6)
duct('VS-S5-9A, top, north half', 'up by the south wall', [(xs, zn, top), (xs + 5.6, None, top), (5.0, zn + dx, top), (None, RISE, top), (None, None, TOP)], [(0, 65, 42)], r=0.3, square=[3], loose=True)
duct('VS-S5-9A, bottom, west half', 'up by the south wall', [(x0 - a / 48 - 0.02, 77.6, bot), (None, 82.6, bot), (-45, 94.0, bot), (None, RISE, bot), (None, None, TOP)], [(0, a / 2 - 0.4, 42.5), (2, 78, 42.5)], r=1.0, plain=[0, 1], square=[3])
duct('VS-S5-9A, bottom, east half', 'up by the south wall', [(x0 + a / 48 + 0.02, 77.6, bot), (None, 80.2, bot), (-35, 91.5, bot), (None, RISE, bot), (None, None, TOP)], [(0, a / 2 - 0.4, 42.5)], r=1.0, loose=True, plain=[0, 1])
F = fan('VS-S5-9C'); a, b = inches(F); x0, z0, e0 = F['p']; c = 256.45; t = (c - e0) / 0.5; zM = U('u6', 200, 1271)[1]; dz = zM - 78.2
P9 = duct('VS-S5-9C', 'refrigeration room ventilation', [(x0, z0, e0), (None, z0 + 0.8660254 * t, c), (None, 78.2, c), (x0 + dz, zM, c), (16.5, zM, c), (20.0, zM, c), (27.4, zM, c)], [(0, a, b), (1, a, 86), (5, 94, 102)], start='flex', r=0.3, loose=True)
top, bot = c + 26.7 / 12, c - 26.7 / 12; zn, zs = zM - 2.0, zM + 2.0   # "eq. T & B split": the top half serves the first two risers, over 9B's duct; the bottom half goes on under it and rises ("rise")
duct('VS-S5-9C, top, north half', 'up by the south wall', [(27.4, zn, top), (45, None, top), (None, 95.5, top), (None, RISE, top), (None, None, TOP)], [(0, 46.5, 51), (3, 78, 44)], r=2.6, square=[3], plain=[0])
duct('VS-S5-9C, top, south half', 'up by the south wall', [(27.4, zs, top), (35, None, top), (None, 95.5, top), (None, RISE, top), (None, None, TOP)], [(0, 46.5, 51), (3, 78, 44)], r=2.6, square=[3], plain=[0])
duct('VS-S5-9C, bottom', 'refrigeration room ventilation', [(27.4, zM, bot), (52, None, bot), (65, None, top), ('u6', 1038, 1271, top)], [(0, 94, 51)], plain=[0])
xe = U('u6', 1038, 1271)[0]
duct('VS-S5-9C, bottom, south half', 'up by the south wall', [(xe, zs, top), (75, None, top), (None, 95.5, top), (None, RISE, top), (None, None, TOP)], [(0, 46.5, 51), (3, 78, 44)], r=2.6, square=[3], plain=[0])
duct('VS-S5-9C, bottom, north half', 'up by the south wall', [(xe, zn, top), (85, None, top), (None, 95.5, top), (None, RISE, top), (None, None, TOP)], [(0, 46.5, 51), (3, 78, 44)], r=2.6, square=[3], plain=[0])
F = fan('VS-S5-9B'); a, b = inches(F); x0, z0, e0 = F['p']
duct('VS-S5-9B', 'refrigeration room ventilation, low along the south wall', [(x0, z0, e0), (None, 78.6, e0), (-25.6, 88.8, e0), (None, 91.0, e0)], [(0, a, b), (1, a, b)], start='flex', r=0.4)
duct('VS-S5-9B, east', 'refrigeration room ventilation, through the east wall', [(-25.6 + a / 24 - 4, 91.0, e0), (None, 97.3, e0), (-1.4, None, e0), (69.8, 98.9, e0), (78.4, 98.9, e0), (80, 99.1, e0), (88.6, 99.1, e0), (91, 99.5, e0), (97.3, 99.5, 255.75), (OUTW, 99.5, 255.75)], [(0, 95, 85), (3, 55, 85), (5, 50, 85), (7, 40, 85), (8, 48, 60)], square=[1], shift=[2, 4, 6, 7], loose=True, bare=[[1, 0, 30], [3, 3.2, 7.2], [5, 3, 7]])
# (v2.18.0: one level top over its 86, 64, 48 and 40": M-A-5 S5-3, S5-4: about El 253.8; 253.4 here, under VS-S5-9A's duct; drawn 24 wide, 19 between the risers and the wall's columns)
WTOP = 253.4; wx = -25.6 - a / 24 + 0.8
duct('VS-S5-9B, west', 'refrigeration room ventilation, along the south wall', [(wx, 91.0, e0), (None, 98.6, WTOP - 85 / 24), (None, 100.2, None), (-41, None, WTOP - 85 / 24), (-42.5, None, WTOP - 64 / 24), (-50, None, None), (-51.5, None, WTOP - 48 / 24), (-58, None, None), (-61, None, WTOP - 40 / 24), (-70, None, None)], [(0, 19, 85), (4, 19, 64), (6, 19, 48), (8, 16, 40)], end='cap', square=[2], shift=[0, 3, 5, 7], plain=[0, 1], loose=True, bare=[[2, wx + 35 - 2, wx + 35 + 2], [4, 0.5, 4.5], [6, 1.5, 5.5], [8, 2, 6]])
# their outlets into the refrigeration room, 42 x 24 through the perimeter wall between its columns, one in each bay (M-A-2 rev 4, M-A-3 rev 7: the pairs of lines; M-A-5 S5-3, S5-4: El 250.5 - 252.7; 7" lower and
# 22" high here, to pass under B5's edge and its channel: ASSUMED)
for k, x in enumerate(range(-65, 86, 10)):
    face = 100.867 if x < -61 else 100.992 if x < -30 else 101.26 if x < -1.4 else round(101.26 - (x + 1.4) / 71.2 * 0.067, 3) if x < 69.8 else 101.194 if x < 79 else 101.183
    duct(f'VS-S5-9B, outlet {k + 1}', 'refrigeration room ventilation, through the south wall (42 x 24)', [(x, face, 250.9), (None, 105.45, None)], [(0, 42, 19 if x < -61 else 22)], plain=[0], end='grille', hang=False, loose=True)
F = fan('VS-S5-10'); a, b = inches(F); x0, z0, e0 = F['p']
duct('VS-S5-10', 'tenant storage', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 256.9)], [(0, a, b)], start='flex')
duct('VS-S5-10, north', 'tenant storage, toward the west wall (76 x 37)', [(x0, z0 - 1.35, 256.9), (None, None, 259.25), ('u4', 720, 440, 259.25), ('u4', 720, 320, 259.25), ('u4', 720, 176, 259.25), (-91.0, None, 259.25)], [(0, a, 31), (3, 76, 35)], square=[1], r=0.9, vds=[[4, 8]])
zw = U('u4', 720, 176)[1]
duct('VS-S5-10, north, bottom 25', 'tenant storage, up by the west wall', [(-91.0, zw, 258.58), (-92.0, None, 258.58), (-94.0, 45.0, 258.58), (-100.75, None, 258.58), (None, None, TOP)], [(0, 76, 23.6), (2, 75, 24)], square=[3], shift=[1], plain=[0, 1, 2], loose=True)
duct('VS-S5-10, north, top 12', 'tenant storage, up by the west wall by 1000 (72 x 14)', [(-91.0, zw, 260.2), (-95.7, None, 260.2), (None, 35.0, 260.2), (-100.8, None, 260.2), (None, None, TOP)], [(0, 76, 10.6), (2, 72, 10.6), (3, 72, 14)], square=[1, 2, 3], plain=[0])
duct('VS-S5-10, south', 'tenant storage, west and up by the west wall (86 x 35)', [(x0, z0 + 1.35, 256.9), (None, None, 258.25), (-75.3, 71.6, 258.25), (None, 76.3, 255.65), ('u4', 706, 1168, 255.65), ('u4', 212, 1168, 255.65), ('u4', 212, 780, 255.65)], [(0, a, 31), (2, a, 32)], square=[1, 4], r=0.6, vds=[[3, 1.5]], shift=[1])
F = fan('VS-S5-8'); a, b = inches(F); x0, z0, e0 = F['p']; c = 254.57; t = (c - e0) / 0.5
duct('VS-S5-8', 'truck dock, up by the east wall (90 x 70)', [(x0, z0, e0), (None, z0 + 0.8660254 * t, c), (None, 80.6, c), (66, None, c), (76, None, 257.6), (82, None, 257.6), (92, 84.9, 257.6), (98.65, 84.9, 257.6), (None, None, TOP)], [(0, a, b), (1, a, 70), (4, 86, 66)], start='flex', r=0.55, square=[7], loose=True)
F = fan('VS-S5-7'); a, b = inches(F); x0, z0, e0 = F['p']; zh = U('u6', 700, 507)[1]
ZA, ZC = 58.0, 63.65
duct('VS-S5-7', 'mechanical room ventilation, west', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 258.5), ('u6', 1130, 505, 258.5), ('u6', 1040, 507, 259.95), ('u6', 850, 507, 259.95), ('u6', 780, 507, 260.1), ('u6', 330, 507, 260.1), ('u6', 270, 507, 260.28), (25.4, None, 260.28), ('u5', 1545, 512, 260.28), (17.6, ZC, 260.28), ('u5', 1300, 650, 260.28), ('u5', 780, 650, 260.28), ('u5', 700, 650, 260.28), (-53.95, ZC, 260.28), (-54.68, ZC - 0.7, 260.28), (-64.9, ZC - 0.7, 260.28)],
     [(0, 48, 62), (3, 48, 44), (4, 72, 28), (6, 72, 24), (8, 72, 20), (14, 68, 18), (16, 50, 14)], start='flex', side=[0, 0, 1], square=[2], shift=[3, 15], r=0.6, vds=[[4, 2], [14, 20]],
     bare=[[14, 0, 3.4], [14, 38.5, 43], [16, 0, 6]], regs=[[4, 5, 'B', 3, 1.17, '36 x 14, 2000 cfm'], [6, 9, 'B', 3, 1.17, '36 x 14, 2000 cfm'], [12, 9, 'B', 2, 1.5, '24 x 18, 2000 cfm'], [14, 22, 'B', 2, 1.5, '24 x 18, 2000 cfm']])
xb = U('u4', 1268, 900)[0]
duct('VS-S5-7, south branch', 'mechanical room ventilation, by 1202', [(xb, ZC + 2.84, 260.28), (None, U('u4', 1268, 1000)[1], 260.28), (None, U('u4', 1268, 1060)[1], 260.28), (None, U('u4', 1268, 1365)[1], 260.28)], [(0, 28, 14), (2, 28, 10)], end='cap', plain=[0], vds=[[0, 2]], regs=[[0, 9, 'L', 1.5, 0.67, '18 x 8, 2000 cfm'], [2, 10, 'R', 1.5, 0.67, '18 x 8, 2000 cfm']])
duct('VS-S5-7, west end', 'mechanical room ventilation, by 1201 and 1200', [(-64.9, ZC - 0.7, 260.5), (-69.6, None, 260.5), (None, 69.3, 260.5), (-86.4, None, 260.5)], [(0, 50, 14), (1, 36, 14), (2, 36, 12)], end='cap', r=0.6, regs=[[2, 4, 'R', 3, 0.8, '36 x 12, 1500 cfm'], [2, 9, 'L', 3, 0.8, '36 x 12, 1500 cfm'], [2, 14, 'R', 3, 0.8, '36 x 12, 1500 cfm']])
xb = U('u5', 666, 850)[0] - 0.2
duct('VS-S5-7, branch by 1204', 'mechanical room ventilation', [(xb, ZC + 2.84, 260.28), (None, 73.0, 260.28), (None, 76.8, 259.8), (None, 78.3, 259.8)], [(0, 36, 14)], vds=[[0, 3]], plain=[0, 2])
duct('VS-S5-7, branch by 1204, west', 'mechanical room ventilation', [(xb - 0.77, 78.3, 259.8), (None, 80.6, 259.8), (-31.6, None, 259.8)], [(0, 17.6, 14)], end='cap', r=0.3, plain=[0], regs=[[1, 11, 'L', 2, 1.0, '24 x 18, 2000 cfm']])
duct('VS-S5-7, branch by 1204, south', 'mechanical room ventilation', [(xb + 0.77, 78.3, 259.8), (None, 81.4, 259.8)], [(0, 17.6, 14)], plain=[0], end='grille')
xe = x0 + 62 / 24; zq = U('u6', 1480, 507)[1]
duct('VS-S5-7, east', 'mechanical room ventilation, toward the pressure reducing station', [(xe, z0, 257.7), (xe + 0.9, None, 257.7), (xe + 3.9, None, 260.15), ('u6', 1555, 507, 260.15), ('u6', 1655, 430, 260.15), (99.6, None, 260.15)], [(0, 48, 20), (2, 20, 20)], r=0.4, vds=[[2, 2]], end='grille')
# ---------------------------------------------------------------- PATH's five machines (v2.18.3): "not in contract", drawn on M-A-2 rev 4 and M-A-3 rev 7; levels M-A-4 S5-2, S5-11, M-A-5 S5-7
# ACS-S5-S11, the track's supply: 92 x 76 across the north-east corner, down in the corner, split in two 38 x 92 that leave low through the east wall ("E.S.", "F.D. & A.D.")
F = fan('ACS-S5-S11'); a, b = inches(F); x0, z0, e0 = F['p']; XB, ZB1 = 98.05, -89.6
duct('ACS-S5-S11', 'PATH track supply (92 x 76)', [(x0, z0, e0), (x0 + 0.4, z0 - 0.6928, e0), (x0 + 3.1, z0 - 5.3694, 255.28), (x0 + 3.95, z0 - 6.8416, 255.28), (91.6, ZB1, 255.28), (XB, ZB1, 255.28), (None, None, 251.2)], [(0, a, b), (2, 92, 76)], start='flex', r=0.6, square=[5], shift=[1], loose=True)
LO = 246.1   # (the low part, 7'-8" high: El 242.15 - 249.8; no section shows it: ASSUMED, under VS-S5-6's duct, which rises 7" to its riser)
box('ACS-S5-S11, the foot of its drop', 'PATH track supply, the drop closed below, open to the south', [(XB - 41 / 12, ZB1 - 46 / 12), (XB + 41 / 12, ZB1 - 46 / 12), (XB + 41 / 12, ZB1 + 46 / 12), (XB - 41 / 12, ZB1 + 46 / 12)], LO - 46 / 12, 251.2)
duct('ACS-S5-S11, east', 'PATH track supply, through the east wall (38 x 92)', [(XB + 20.3 / 12, ZB1 + 46 / 12, LO), (None, -83.5, LO), (OUTW, None, LO)], [(0, 37.8, 92)], square=[1], plain=[0])
duct('ACS-S5-S11, south', 'PATH track supply, south and through the east wall (38 x 92)', [(XB - 20.3 / 12, ZB1 + 46 / 12, LO), (None, -75.9, LO), (OUTW, None, LO)], [(0, 37.8, 92)], r=0.8, plain=[])
# ACS-S5-S6, the mezzanine's supply: 64 x 86 east, parted top and bottom: 78 x 40 up by the east wall, 72 x 44 south and up
F = fan('ACS-S5-S6'); a, b = inches(F); x0, z0, e0 = F['p']; EM = 256.3; XS = 66.0
duct('ACS-S5-S6', 'PATH mezzanine supply (64 x 86)', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 257.05), (60.5, None, 257.05), (63.6, None, EM), (XS, None, EM)], [(0, b, a), (4, 64, 86)], start='flex', side=[0, 0, 1], square=[2], shift=[3])
top, bot = EM + 21.6 / 12, EM - 21.6 / 12
duct('ACS-S5-S6, top', 'PATH mezzanine supply, up by the east wall (78 x 40)', [(XS, z0, top), (69.1, None, top), (84.05, -25.2, top), (100.165, None, top), (None, None, TOP)], [(0, 64, 42.9), (1, 78, 40)], r=0.5, square=[3], loose=True)
duct('ACS-S5-S6, bottom', 'PATH mezzanine supply, south and up by the east wall (72 x 44)', [(XS, z0, bot), (70.4, None, bot), (None, 14.5, bot), (91.4, 27.0, bot), (None, 37.0, bot), (None, 44.5, 257.35), (None, 65.0, 257.35), (100.09, None, 257.35), (None, None, TOP)], [(0, 64, 42.9), (1, 72, 42.9), (5, 72, 39)], r=0.6, square=[1, 7], loose=True)
# ACR-S5-S6, the mezzanine's return: two 72 x 30 down by the east wall and into its box; its fan's 78 x 54 west: to ACS-S5-S6's roof (144 x 42) and north over the plenum to ACS-S5-S11's
RX, RE = 94.6, 259.95
duct('ACR-S5-S6, north return', 'PATH mezzanine return, from the north (72 x 30)', [(100.0, -54.9, TOP), (None, None, RE), (RX, None, RE), (None, -46.5, RE), (None, -41.0, 254.9), (None, -6.7, 254.9), (None, None, 252.6)], [(0, 30, 72)], side=[1, 0, 0], square=[1, 2, 5], shift=[3])
duct('ACR-S5-S6, south return', 'PATH mezzanine return, from the south (72 x 30)', [(100.4, 25.0, TOP), (None, None, RE - 0.1), (RX, None, RE - 0.1), (None, 6.45, RE - 0.1), (None, None, 252.6)], [(0, 30, 72)], side=[1, 0, 0], square=[1, 2, 3])
F = fan('ACR-S5-S6'); a, b = inches(F); x0, z0, e0 = F['p']; EW = 258.8
duct('ACR-S5-S6', 'PATH mezzanine return, west (78 x 54; 74 between the seats of the beams at 708 and 807: ASSUMED)', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, EW), (43.0, None, EW)], [(0, a, b), (2, 74, 54)], start='flex', square=[2], side=[0, 0, 1], end='cap', plain=[0, 1], bare=[[2, x0 - 67.1, x0 - 65.0], [2, x0 - 59.5, x0 - 42.9]])
duct('ACR-S5-S6, to ACS-S5-S6', 'PATH mezzanine return, down into the mezzanine supply (144 x 42)', [(53.2, z0 + 37 / 12, 259.05), (None, 15.0, 259.05), (None, None, 252.6)], [(0, 144, 42)], square=[1])
# (north: 96 x 54, flat enough to pass under ACS-S5-5's 60 x 14 (El 258.4) and over the plenum's roof, then over its guard rail and down: M-A-3; how it passes the two is ASSUMED)
duct('ACR-S5-S6, to ACS-S5-S11', 'PATH mezzanine return, north and down into the track supply (136 x 40)', [(47.9, z0 - 37 / 12, EW), (None, -14.1, EW), (49.4, -16.7, EW), (54.0, -24.673, 256.45), (55.4, -27.1, 256.45), (None, -38.4, 256.45), (None, -41.9, 258.72), (None, -44.85, 258.72), (None, None, 252.6)],
     [(0, 96, 52), (3, 120, 40), (6, 130, 23.4), (8, 130, 38)], square=[7], loose=True, r=0.4)
# ACS-S5-S7, the offices' and lockers' supply: up leaning north out of its casing, 78 x 36 north-east and up by the east wall
F = fan('ACS-S5-S7'); a, b = inches(F); x0, z0, e0 = F['p']; E7 = 258.1; dz = F['dir'][1] / F['dir'][2]; zt = z0 + dz * (E7 - e0)
duct('ACS-S5-S7', 'PATH offices and lockers supply (78 x 36)', [(x0, z0, e0), (None, z0 + dz * 2.1, e0 + 2.1), (None, zt, E7), (None, 68.6 - x0, E7), (68.6 + 15.3, -15.3, E7), (100.165, None, E7), (None, None, TOP)], [(0, a, b), (2, 78, 36)], start='flex', r=0.33, square=[5], loose=True, plain=[0],
     regs=[[4, 6.0, 'B', 2, 1.17, '24 x 14, 1625 cfm']])
# ACR-S5-S7, the offices' and lockers' return: in from the floor's opening to its inlet, up, west and north (84 x 24) to ACS-S5-S7's roof
F = fan('ACR-S5-S7'); a, b = inches(F); x0, z0, e0 = F['p']
duct('ACR-S5-S7', 'PATH offices and lockers return, to ACS-S5-S7 (84 x 24)', [(x0, z0, e0), (None, None, e0 + 0.7), (None, None, 255.2), (93.6, None, 255.2), (90.6, None, 255.2), (84.7, None, 255.2), (None, -8.2, 255.2), (76.3, -16.6, 255.2), (None, -25.0, 255.2), (None, None, 250.7)],
     [(0, b, a), (2, 52, 38), (4, 84, 24), (9, 84, 38)], side=[0, 0, 1], start='flex', r=2.15, square=[2, 8], loose=True, plain=[0, 1])
# --- ACS-S5-5: 45 x 32 to the core, 76 x 20 up by the south wall
F = fan('ACS-S5-5'); a, b = inches(F); x0, z0, e0 = F['p']   # its shaft runs north-south: a along z
duct('ACS-S5-5', 'plaza and building services', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 254.6)], [(0, b, a)], start='flex', side=[1, 0, 0])
an, au = a * 26 / 48, a * 22 / 48; zn, zs = z0 - a / 24 + an / 24, z0 + a / 24 - au / 24
duct('ACS-S5-5, north', 'building services, to the core (64 x 32, 45 x 32)', [(x0, zn, 254.6), (None, None, 257.9), (None, zn - 3.2, 257.9), (29.1, 57.5, 257.9), (None, 54.4, 257.9), (None, 50.5, 258.75), (None, 46.5, 258.75), (28.42, 46.0, 258.75), (28.42, 43.0, 258.75), (None, 33.5, 257.6), (29.15, 29.0, 257.6), (None, 10.0, 256.44), (None, -16.55, 256.44), (None, -20.2, 259.2)], [(0, b, an - 0.2), (1, 64, an - 0.2), (2, 64, 32), (7, 45, 32), (10, 64, 20)], square=[1], plain=[0], shift=[6, 7, 9, 12], vds=[[10, 1.5]])
# (the 64 x 32 parts by 1006: 45 x 32 on to the core, 19 x 32 east through RCS-S5-6 to riser 1S; a branch west out of the 45 x 32 through RCS-S5-10 to riser 15)
duct('ACS-S5-5, by 1007', 'through reheat coil RCS-S5-6 to the shaft west of 1007 (36 x 20)', [(31.075, 46.0, 258.75), (31.22, 42.95, 258.75), (None, 40.35, 258.75), (35.0, None, 258.75), (36.9, None, 258.75), (42.35, None, 258.75), (None, None, TOP)], [(0, 18.6, 32), (3, 24, 28), (4, 36, 20)], r=0.6, square=[5], coils=[[4, 1.2, 'RCS-S5-6']], vds=[[5, 2.2]], shift=[0], loose=True)
duct('ACS-S5-5, by 1006', 'through reheat coil RCS-S5-10 to the shaft by 1005A (26 x 12)', [(26.5, 34.7, 258.34), (19.0, None, 258.34), (15.115, None, 258.34), (None, 39.2, 258.34), (None, None, TOP)], [(0, 26, 12), (2, 24, 12)], r=0.5, square=[3], coils=[[0, 2.5, 'RCS-S5-10']], vds=[[2, 2.2]], loose=True)
duct('ACS-S5-5, south', 'plaza, up by the south wall', [(x0, zs, 254.6), (None, None, 258.55), (24.5, None, 258.55), (None, 73.0, 258.55), (None, 77.0, 258.55), (None, 81.0, 261.77), (None, 94.0, 261.77), (None, 98.0, 260.3), (None, 100.4, 260.3), (None, None, TOP)], [(0, b, au - 0.2), (1, 32, au - 0.2), (3, 20, 76)], square=[1, 2, 8], plain=[0, 1], coils=[[3, 1.6, 'RCS-S5-9']], vds=[[5, 5]], loose=True)
xk = 29.15
duct('ACS-S5-5, core, 18 part', 'to the shaft west of 506', [(xk - 1.92, -20.2, 259.2), (None, -25.5, 259.2), (28.2, -27.4, 259.2), (None, -28.6, 259.2), (23.0, -35.0, 259.2), (21.1, -38.2, 259.2), (None, -40.9, 259.2), (None, None, TOP)], [(0, 17.8, 20), (2, 36, 20), (5, 50, 10)], plain=[0, 2], square=[6], r=0.3, coils=[[3, 5.0, 'RCS-S5-5']], loose=True, shift=[1])
duct('ACS-S5-5, core, 46 part', 'to the shafts by 507 and the east wall', [(xk + 0.75, -20.2, 259.2), (None, -23.3, 259.2), (37.6, None, 259.2), (40.0, -25.7, 259.2)], [(0, 45.8, 20)], plain=[0, 1, 2], square=[1], r=0.3)
q = 0.70710678; o1, o2 = 5.8 / 12 * q, 17.2 / 12 * q
duct('ACS-S5-5, east wall', 'loading dock, by 607, up by the east wall', [(40.0 + o1, -25.7 + o1, 259.2), (44.6 + o1, -30.3 + o1, 259.2), (46.6 + o1, -30.95 + o1, 259.2), (60.4, -35.3, 259.2), (64.0, None, 259.2), (67.0, None, 259.8), (81.0, None, 259.8), (85.0, None, 259.8), (100.9, None, 259.8), (None, None, TOP)], [(0, 34, 20), (3, 60, 14)], r=0.5, square=[8], plain=[0, 1], coils=[[6, 2.0, 'RCS-S5-7']], loose=True, vds=[[5, 6]])
duct('ACS-S5-5, by 507', 'to the shaft west of 507', [(40.0 - o2, -25.7 - o2, 259.2), (41.5, -25.7 - 2 * o2 - 1.5 + 0.0, 259.2), (None, -31.6, 259.2), (None, -35.6, 259.2), (None, -39.35, 259.2), (None, None, TOP)], [(0, 11.6, 20), (2, 36, 10)], r=0.3, square=[4], plain=[0], coils=[[2, 2.2, 'RCS-S5-8']], vds=[[3, 1]], loose=True)

F = fan('ACR-S5-5'); a, b = inches(F); x0, z0, e0 = F['p']
duct('ACR-S5-5, spill', 'building services return, spill down into the plenum (58 x 44)', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 256.1), (16.05, None, 256.1), (None, 52.3, 256.1), (20.2, None, 256.1), (24.4, None, 254.5), (44.55, None, 254.5), (46.6, None, 256.1), (74.7, None, 256.1), (None, 42.6, 256.1), (None, None, 251.77)], [(0, a, b), (3, 44, 58), (10, 42, 84)], start='flex', side=[1, 0, 0], square=[2, 3, 10], r=0.5, loose=True)
duct('ACR-S5-5, core', 'return from the core (60 x 18)', [(15.38, -20.4, TOP), (None, None, 259.9), (20.2, None, 259.9), (29.2, -11.4, 259.9), (None, 14.0, 259.9), (24.8, 18.4, 259.9), (18.8, 24.4, 256.85), (16.1, 27.1, 256.85), (None, 44.5, 256.85), (None, None, 253.1), (None, 58.6, 253.1), (None, 62.6, 252.3), (None, 72.0, 249.6), (None, 74.4, 249.6)], [(0, 20, 60), (1, 14, 60), (2, 18, 60), (11, 36, 26)], side=[1, 0, 0], square=[1, 8, 9], r=0.6, loose=True, vds=[[1, 1.2]])
duct('ACR-S5-5, plaza', 'return from the plaza, up by the south wall (76 x 20)', [(15.8, 80.65, 251.7), (14.0, None, 261.77), (None, 94.0, 261.77), (None, 98.0, 260.3), (None, 100.5, 260.3), (None, None, TOP)], [(0, 43, 26), (1, 43, 20), (2, 76, 20)], square=[1, 4], vds=[[1, 6]])
# ---------------------------------------------------------------- the core, the west side
duct('VS-S5-4, core, top 18', 'to the shaft by 1004 (60 x 18)', [(-13.45, 17.7, 257.0), (-12.85, 23.0, 258.7), (None, 40.45, 258.7), (None, None, TOP)], [(0, 60, 14), (1, 60, 18)], square=[2], shift=[0], vds=[[1, 3]])
duct('VS-S5-4, core, bottom 14', 'to the shaft west of 1006 (76 x 20)', [(-10.6, 17.0, 257.0), (-9.0, None, 257.0), (-2.8, None, 259.9), (4.9, None, 259.9), (18.75, 29.8, 259.9), (19.5, 33.0, 259.9), (None, 40.5, 259.9), (None, None, TOP)], [(0, 76, 14), (2, 76, 20)], square=[6], r=0.4, vds=[[1, 4]], loose=True, shift=[1])
F = fan('ACS-S5-1'); zz = U('u1', 1290, 1283)[1]
duct('ACS-S5-1, core', 'building services, through reheat coil RCS-S5-1 into the core', [(U('u1', 1290, 1283)[0], zz + 1.04, 258.9), (-49.4, None, 258.9), (None, -46.6, 258.9), (None, -42.9, 258.9), (None, -39.5, 258.9), (None, -36.4, 258.9)], [(0, 43.5, 30), (4, 30, 42)], r=0.4, coils=[[2, 1.9, 'RCS-S5-1']], plain=[0])
duct('ACS-S5-1, core, top 20', 'building services, to the shaft east of 1002 (30 x 20, 42 x 16)', [(-49.4, -36.4, 259.8), (None, -28.0, 259.8), (None, -21.0, 258.35), (None, -12.4, 258.35), (None, 0.0, 256.9), (None, 9.5, 256.9), (-42.45, 21.6, 256.9), (None, 40.4, 256.9), (None, None, TOP)], [(0, 30, 19.8), (5, 42, 16)], r=0.6, plain=[0], square=[7], vds=[[0, 2]], loose=True, shift=[1, 3])
duct('ACS-S5-1, core, bottom 22', 'building services, back to the shaft east of 502 (40 x 18)', [(-49.4, -36.4, 258.05), (None, -33.5, 258.05), (-42.6, None, 258.05), (None, -39.6, 258.05), (None, None, TOP)], [(0, 30, 21.8), (2, 40, 18)], square=[1, 2, 3], plain=[0])
zz = U('u1', 1105, 1350)[1]
duct('ACS-S5-1, west', 'building services, through reheat coil RCS-S5-2, along the west wall (10 x 16)', [(-59.7, zz + 0.1, 258.4), (None, -45.1, 258.4), (-94.0, None, 258.4), (-96.0, None, 256.9), (-101.52, None, 256.9), (None, 21.4, 256.9)], [(0, 10, 16), (4, 10, 16)], r=0.4, square=[4], shift=[2], coils=[[1, 7.6, 'RCS-S5-2']], vds=[[0, 1.5]], end='grille')
# v2.18.0 (RULES 159): what a duct ends at.  VS-S5-4's south duct parts into the core's two in a box; ACR-S5-5's two returns come together in the box before its one closed inlet (their forms ASSUMED)
box('VS-S5-4, where the south duct parts', 'a box where the duct parts into the core\'s two', [(-19.898, 15.848), (-15.302, 11.252), (-10.6, 13.83), (-10.6, 17.7), (-15.95, 17.7)], 256.07, 258.73)
box('ACS-S5-5, by 1007, where it parts', 'where the duct to the shaft by 1007 parts from the main one', [(31.765, 46.5), (30.295, 46.0), (31.765, 46.0)], 258.75 - 16 / 12, 258.75 + 16 / 12)
_r = lambda x0, z0, x1, z1: [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
for q in ((_r(13.14, 74.4, 17.6, 81.8), 244.9, 250.6), (_r(14.0, 74.4, 17.6, 79.5), 250.6, 251.2), (_r(14.0, 79.5, 17.6, 81.8), 250.6, 251.7)): box('ACR-S5-5, inlet box', "the box before the fan's inlet, its two returns into it", *q)
# ACR-S5-1: hung over the plenum's roof along the west wall; it draws from the core (46 x 18) and gives to VS-S5-2's and ACS-S5-1's casings (40 x 34, two 72 x 30), the rest up (V.D., top)
duct('ACR-S5-1, core', 'return from the core (46 x 18)', [(-8.15, 40.4, TOP), (None, None, 256.6), (None, 29.38, 256.6), (-28.5, None, 256.6), (-34.0, 25.0, 256.6), (-44.5, 7.3, 256.6), (None, -17.2, 256.6), (-82.5, None, 256.6), (-88.0, None, 259.3), (-98.88, None, 259.3), (None, -23.2, 259.3), (None, -29.0, 259.3), (None, -30.7, 259.3)], [(0, 46, 24), (1, 46, 18), (9, 46, 24), (12, 46.6, 34.6)], r=0.6, square=[1], loose=True, vds=[[6, 6]], side=[1, 0, 0])
zn1, zn2 = U('u1', 300, 973)[1], U('u1', 300, 1328)[1]
zr = U('u1', 184, 745)[1]; ZF = -39.5   # (the in-line fan's end plate: b6_gear.ts)
duct('ACR-S5-1, north', 'return to the outside air casings of VS-S5-2 and ACS-S5-1 (40 x 34)', [(-98.75, ZF, 259.3), (None, -73.2, 259.3), (-98.08, -79.9, 259.3)], [(0, 40, 34), (2, 24, 34)], start='flex', end='cap', bare=[[0, ZF - zn1 - 3.2, ZF - zn1 + 3.2], [0, ZF - zn2 - 2.7, ZF - zn2 + 2.7]])
duct('ACR-S5-1, register', 'mechanical room return (44 x 12, 3010 cfm)', [(-97.08, zr, 259.3), (-96.9, None, 259.3)], [(0, 44, 12)], plain=[0], end='grille', hang=False, loose=True)
for n, zc, top in (('VS-S5-2', zn1, 249.12), ('ACS-S5-1', zn2, 250.07)):
    duct(f'ACR-S5-1, to {n}', f"return into {n}'s casing, by its automatic louver damper (72 x 30)", [(-97.08, zc, 259.3), (-87.4, None, 259.3), (None, None, top)], [(0, 72 if n == 'VS-S5-2' else 60, 30)], square=[1], plain=[0])
# VS-S5-1: its two halves west
F = fan('VS-S5-1'); a, b = inches(F); x0, z0, e0 = F['p']
z1, z2 = U('u1', 520, 418)[1], U('u1', 520, 545)[1]
duct('VS-S5-1', 'tenant storage, El 242, 253', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 257.2), (-76.9, -87.85, 257.2)], [(0, b, a), (2, 36, a), (3, 36, 100)], start='flex', side=[1, 0, 0], square=[2])
duct('VS-S5-1, north half', 'tenant storage, through the north-west corner', [(-76.9, -87.85 - 50 / 12 + 37.5 / 12, 257.2), (-87.85 - 50 / 12 + 37.5 / 12, None, 257.2), (-87.85 - 50 / 12 + 37.5 / 12 - 13.75, -87.85 - 50 / 12 + 37.5 / 12 - 13.75, 257.2)], [(0, 74.2, 36)], r=1.2, plain=[0], loose=True, vds=[[0, 8]])
duct('VS-S5-1, south half', 'tenant storage, down through B5 by the west wall', [(-76.9, -87.85 + 50 / 12 - 12.5 / 12, 257.2), (-90.4, None, 257.2), (-96.8, -85.0, 257.2), (-99.7, None, 257.2), (None, None, 249.0)], [(0, 24.6, 36), (2, 70, 18)], end='grille', plain=[0], square=[3], vds=[[2, 1.0]], loose=True, shift=[1])
# VS-S5-10's south duct divides by the west wall: its top into two 43 x 20 up by the wall, its bottom (86 x 15) west into B5's storage
xs, zq = U('u4', 212, 780); xs = -95.5
duct('VS-S5-10, south, west riser', 'tenant storage, up by the west wall (40 x 24)', [(xs - 1.79, zq, 256.33), (None, 64.6, 256.33), (None, 62.5, 256.33), (-101.05, None, 256.33), (None, None, TOP)], [(0, 42.6, 19.6)], r=0.3, square=[2, 3], plain=[0], loose=True)
duct('VS-S5-10, south, east riser', 'tenant storage, up by the west wall (40 x 24)', [(xs + 1.79, zq, 256.33), (None, 57.5, 256.33), (-101.05, None, 256.33), (None, None, TOP)], [(0, 42.6, 19.6)], r=0.3, square=[1, 2], plain=[0], loose=True)
duct('VS-S5-10, south, bottom', "west into B5's tenant storage (72 x 20)", [(xs, zq, 254.72), (None, 64.95, 254.72), (-OUTW, None, 254.72)], [(0, 85.4, 14.6), (1, 72, 14.6)], square=[1])
F = fan('VS-S5-11'); a, b = inches(F); x0, z0, e0 = F['p']
duct('VS-S5-11', 'generator room, El 264, under the ducts of VS-S5-10 (70 x 28, 28 x 70)', [(x0, z0, e0), (None, z0 + 252.85 - e0, 252.85), (None, 65.0, 252.85), (-94.35, 70.0, 252.85), (None, 78.4, 252.85), (-98.25, 82.3, 252.85), (None, 87.5, 252.85), (-100.02, 96.6, 252.85), (None, OUTW, 252.85)], [(0, a, b), (1, a, 28), (3, 70, 28), (7, 28, 70)], start='flex', side=[1, 0, 0], r=0.35, shift=[2, 6], loose=True, vds=[[3, 4]])
# ---------------------------------------------------------------- the cabinet units (their outlets: tools/plans, b6_units.ts CABINETS)
for k, (xa, xb_, pxs) in enumerate(((-17.35, -16.6, None), (-12.85, -12.52, None))):
    duct(f'ACS-S5-2, {"west" if k == 0 else "east"} outlet', 'utilities, substation and pump rooms, up by the north wall (46 x 28)', [(xa, -60.0, 248.95), (None, None, 249.5), (None, None, 252.2), (None, -69.6, 252.2), (None, -74.1, 259.8), (None, -78.0, 259.8), (xb_, -83.0, 259.8), (None, -98.8, 259.8), (None, None, TOP)], [(0, 21, 24), (2, 46, 24), (4, 46, 28)], start='flex', square=[2, 7], shift=[5], side=[1, 0, 0], r=0.6, loose=True, vds=[[6, 9]])
duct('ACS-S5-3', 'loading dock, over its casing to the shaft west of 507 (70 x 20)', [(32.3, -61.6, 248.95), (None, None, 249.5), (None, None, 259.12), (None, -57.6, 259.12), (41.0, -50.2, 259.12), (None, -41.45, 259.12), (None, None, TOP)], [(0, 40, 24), (2, 70, 20)], start='flex', square=[2, 5], side=[1, 0, 0], r=0.5)
F = fan('ACR-S5-3'); a, b = inches(F); x0, z0, e0 = F['p']
z1 = U('u3', 300, 827)[1]; x1 = U('u3', 478, 1100)[0]
duct('ACR-S5-3', 'loading dock return, spill (42 x 16)', [(x0, z0, e0), (None, None, e0 + 0.8), (None, None, 254.3), (None, z1, 254.3), (x1, None, 254.3), (None, -53.3, 254.3), (65.95, None, 254.3), (69.75, -49.5, 254.3), (None, -45.75, 254.3), (None, None, 258.35), (None, -27.3, 258.35), (None, None, 262.75)], [(0, b, a), (2, 34, 16), (4, 42, 16)], start='flex', side=[1, 0, 0], square=[2, 3], r=0.8, loose=True)

json.dump(dict(src='M-A-3 rev 7, M-A-2 rev 4; levels: M-A-4 rev 4, M-A-5 rev 5 (tools/plans/b6_ducts.py)', ducts=OUT, boxes=BOX), open(os.path.join(ROOT, 'data', 'tower_a', 'b6_ducts.json'), 'w'), indent=0)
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
