"""v2.22.3: B2's ducts, Tower A -> data/tower_a/b2_ducts.json: python tools/plans/b2_ducts.py [another file to write]
Where and how big: M-A-11 rev 7 (7-31-73, Contract WTC-546's set), laid on the tower's columns: every place below is read there in the building's feet; where the architect's strings give a duct space, its middle.
How high: the sheet has no heights but words: "in haunch" (up between two beams, hard under B1's slab), "up", "dn", "bottom duct down 3"", "dn to pass between spr. and beam", "grilles below ceiling".  B1's encased steel ends at
El 292.40, so the ducts' tops stand at 292.07 as B3's do under B2 (3 1/2": the sprinklers' branches pass between); where the words say so, over or under what they cross: the telephone conduits (E-A-6: "run hard to underside of steel"),
the sprinklers' mains (+7'-7"), another duct.  All ASSUMED within those words.  The tenants' partitions are not built: their transfer grilles are left out, the ducts and their registers are the base building's."""
import sys
from level_ducts import Level, load, C, IN
L = Level(); duct = L.duct; TOP = 292.07; T = lambda h: round(TOP - h * IN / 2, 4)   # (the middle of a duct h inches high, its top at TOP)
UNDER = 291.62; U = lambda h: round(UNDER - h * IN / 2, 4)   # (under the 4" conduits that hang tight to the steel; v2.22.5: 3 1/2" lower, for the sprinklers' lines over those)
FACE_N, FACE_S = 209.0, -1.75
B3 = {d['name']: d for d in load('b3_ducts.json')['ducts']}; B1 = load('b1_concrete.json')['openings']; UP = 295.2
def r(at, n, ways, w, h, cfm): return [(a, n, y, w, h, cfm) for a in (at if isinstance(at, (list, tuple)) else [at]) for y in ways]
def r6(at, n, ways, w, cfm, h=4.9): return r(at, n, ways, w, h, f'{w} x 6, {cfm} cfm')   # (a 6" register on a duct 6 or 7" high: its neck within the joints)
def parts(mid, whole, *w):
    """where a duct's end parts into two or three side by side (.3" between them): their middles in ft from the side of the larger ordinate"""
    out, a = [], mid + whole * IN / 2 + .15 * IN
    for q in w: out.append(round(a - (q / 2 + .15) * IN, 4)); a -= (q + .3) * IN
    return out
def out(mid, w0, w1, way):
    """a duct's middle after it has grown from w0 to w1 inches to one side alone (way 1: toward the larger ordinate): its other side runs straight on"""
    return round(mid + way * (w1 - w0) / 2 * IN, 4)
def low(n):
    """a riser of B3's where it ends: E, N, El, its size E - W and N - S (in)"""
    d = B3[n + ', B3']; p = d['pts'][-1]; s = [v * 12 for v in d['size'][-1][1:]]; return C - p[0], C - p[2], round(p[1] + 302, 3), *s
bad = []
def through(n, e, m, w, d):
    x, z = C - e, C - m
    if not any(o['x0'] < x - w * IN / 2 + .02 and o['x1'] > x + w * IN / 2 - .02 and o['z0'] < z - d * IN / 2 + .02 and o['z1'] > z + d * IN / 2 - .02 for o in B1): bad.append((n, 'no opening in B1', round(e, 2), round(m, 2), w, d))
WH = lambda n: B3[n + ', B3']['what'].split(': riser')[0].split(' (')[0]
def riser(n, sheet, at=None, y=(287, 289), what=None, **k):
    e, m, el, w, d = low(n); P = [(e, m, el)]; e2, m2 = at or (e, m)
    if at: P += [(None, None, y[0]), (e2, m2, y[1])]; k['shift'] = [1]
    P.append((None, None, UP)); through(n, e2, m2, w, d); duct(f'{n}, B2', f"{what or WH(n)}: riser {sheet}, on up", P, [(0, w, d)], side=[1, 0, 0], end='cap', **k)
DCA = []
def dca(e, n, core, cfm, throw, el=None):
    """a ceiling diffuser, type DCA (Anemostat, the sheet's table): its place, its core's side (in), how it throws ("4S4T": four sides, four tiers), under the duct over it; el: its underside (a ceiling), else 2 1/2" below the duct"""
    best = None
    for d in L.out:
        for i, (a, b) in enumerate(zip(d['pts'], d['pts'][1:])):
            if abs(a[1] - b[1]) > .02: continue
            s = [q for q in d['size'] if q[0] <= i][-1]; x, z = C - e, C - n; al = abs(b[0] - a[0]) > abs(b[2] - a[2]); lo, hi = sorted((a[0], b[0]) if al else (a[2], b[2])); off = abs((z - a[2]) if al else (x - a[0])); t = x if al else z
            if lo - .1 <= t <= hi + .1 and off <= s[1] / 2 - core * IN / 2 + .02: yb = a[1] - s[2] / 2; best = (yb, d['name'], s[1] * 12 - 24 * off, d, i, abs(t - (a[0] if al else a[2]))) if best is None or yb < best[0] else best
    if best is None: bad.append(('no duct over the diffuser', e, n)); return
    best[3].setdefault('bare', []).append([best[4], round(max(0, best[5] - .8), 3), round(best[5] + .8, 3)])   # (no joint over its neck)
    DCA.append(dict(at=[round(C - e, 4), round(best[0], 4), round(C - n, 4)], core=core, cfm=cfm, throw=throw, low=round((el - 302) if el else best[0] - 2.5 * IN, 4), duct=best[1], wide=round(best[2], 2)))

# ================================================================ north-west: shaft S7-1 by columns 118 - 121: VS S7-3 for the storage, VS S7-4 out to the north garage
ST = 'the storage'; NW = 'VS S7-3, B2'; LOW = 287.45
e, m, el, w, d = low('VS-S5-4, north, top')
duct('VS-S5-4, north, top, B2', WH('VS-S5-4, north, top') + ': riser VS S7-3, its head', [(e, m, el), (None, None, LOW + .55)], [(0, w, d)], side=[1, 0, 0], end='cap', plain=[0])
duct(NW, ST + ' (48 x 10, 38 x 10): under the 29 x 42 and up at the shaft\'s wall', [(139.0, m - 10 * IN, LOW), (None, 201.17, None), (None, None, T(10)), (None, 187.2, None), (138.75, 185.4, None), (None, 173.1, None)], [(0, 48, 10), (4, 38, 10)], side=[1, 0, 0], square=[1, 2], shift=[3], plain=[0, 1], access=[(139.0, 198.6, T(10))])
a, b = parts(138.75, 38, 23.4, 13.7); NS = 170.6
duct(NW + ', west', ST + ' (26 x 10, 26, 20, 12 x 8)', [(a, 173.1, T(10)), (out(a, 23.4, 26, 1), NS, None), (146.6, None, None), (147.6, None, None), (166.6, None, None), (167.8, None, None), (182.4, None, None), (183.6, None, None), (199.4, None, None)], [(0, 23.4, 10), (1, 26, 10), (3, 26, 8), (5, 20, 8), (7, 12, 8)], shift=[0], plain=[0], r=.6, end='cap',
     regs=r([197.9, 180.7], NS, 'N', 14, 5, 145) + r([164.9, 149.4], NS, 'N', 14, 5, 265) + r([197.9, 180.7, 164.9, 149.4], NS, 'S', 14, 4, 215))
duct(NW + ', east', ST + ' (22, 14 x 8)', [(b, 173.1, T(10)), (out(b, 13.7, 22, -1), NS, None), (130.2, None, None), (129.0, None, None), (114.3, None, None)], [(0, 13.7, 10), (1, 22, 8), (3, 14, 8)], shift=[0], plain=[0], r=.35, end='cap', regs=r([131.9, 116.1], NS, 'N', 14, 5, 265) + r([131.9, 116.1], NS, 'S', 14, 4, 215))
duct(NW + ', by the shaft, west', ST + ' (16, 12 x 8)', [(141.0 + .005, 188.5, T(10)), (150.0, None, None), (151.2, None, None), (166.4, None, None)], [(0, 16, 8), (2, 12, 8)], end='cap', regs=r([148.4, 164.7], 188.5, 'N', 14, 5, 195))
duct(NW + ', by the shaft, east', ST + ' (12 x 8, 10 x 6)', [(137.0 - .005, 188.5, T(10)), (131.4, None, None), (130.2, None, None), (113.8, None, None)], [(0, 12, 8), (2, 10, 6)], end='cap', regs=r([133.1, 116.0], 188.5, 'N', 10, 4, 140))
e, m, el, w, d = low('ACR-S5-2, spill'); H42 = 290.15; NM = 203.94
duct('ACR-S5-2, spill, B2, out', WH('ACR-S5-2, spill') + ': VS S7-4 (29 x 42) out through the north wall, a floor type "J" register with vertical face bars and frame, 62 x 42', [(e, m, el), (None, None, 287.8), (None, None, H42), (132.0, None, None), (133.4, NM, None), (138.95, None, None), (None, 205.75, None), (139.2, 207.2, None), (None, FACE_N, None)], [(0, w, d), (1, 42, 20), (4, 42, 29), (7, 42, 62)], side=[1, 0, 0], square=[2, 5], shift=[3, 6], end='grille', cfm='62 x 42, 12,800 cfm', plain=[0, 5, 7], hang=False)
# the transfer fan T-S1-1's: from the storage to the north garage
duct('T-S1-1, B2', 'transfer air from the storage to the north garage by fan T-S1-1 (36 x 12), out through the north wall, a floor type "J" register with vertical face bars and frame, 36 x 24', [(155.575 + .82 * 15 * IN + .005, 200.9, 290.7 + .53 * 15 * IN), (157.8, None, None), (160.5, None, None), (167.15, None, None), (None, 204.4, None), (None, 205.6, 290.9), (None, FACE_N, None)], [(0, 1.44 * 15, 1.06 * 15), (2, 36, 12), (5, 36, 24)], start='flex', shift=[4], r=.9, end='grille', cfm='36 x 24, 3,320 cfm', plain=[1, 5])

# ================================================================ west: IS S7-10 by column 601
SM = 'the structural maintenance shop'; IS10 = 'IS S7-10, B2'; e, m, el, w, d = low('ACS-S5-1, core, bottom 22')
HD = T(12)
duct('ACS-S5-1, core, bottom 22, B2', WH('ACS-S5-1, core, bottom 22') + ': riser IS S7-10, its head and the 68 x 12 out of it', [(e, m, el), (None, None, HD), (None, 124.85, None), (159.1, 123.85, None), (None, 119.4, None)], [(0, w, d), (1, 40, 12), (3, 68, 12)], side=[1, 0, 0], swell=[1], shift=[2], r=.1, plain=[0], access=[(159.1, 121.3)])
a, b = parts(159.1, 68, 45.7, 21.7); NM = 115.4
duct(IS10 + ', west', SM + ' (48 x 9)', [(a, 119.4, HD), (out(a, 45.7, 48, 1), 118.1, None), (None, NM, None), (171.0, None, None), (172.6, None, 291.77), (175.9, None, None), (177.6, None, HD), (179.2, None, None)], [(0, 45.7, 12), (1, 48, 9)], square=[2], shift=[0, 3, 5], plain=[0, 6])   # ("up", "dn": over the conduits by E 175)
n1, n2, n3 = parts(NM, 48, 15.7, 20.9, 10.5); WX, EX = 197.15, 180.78
duct(IS10 + ', west, middle', SM + ' (21 x 9, 44 x 6)', [(179.2, n2, HD), (181.9, None, None), (184.8, 115.15, None), (194.75, None, None)], [(0, 20.9, 9), (2, 44, 6)], shift=[1], plain=[0])
HA = 292.98   # ("in haunch": over the ten 4" telephone conduits that cross from the west wall to E 172.5 at N 145 - 136)
duct(IS10 + ', west leg, north', SM + ' (22, 16 x 6; "in haunch" over the conduits)', [(194.75, 115.15 + 11.15 * IN, HD), (WX, None, None), (None, 123.3, None), (197.4, 124.7, None), (None, 134.95, None), (None, 136.35, HA), (None, 142.6, None)], [(0, 21.7, 6), (3, 16, 6)], shift=[2, 4], r=1.3, end='cap', plain=[0])
duct(IS10 + ', west leg, south', SM + ' (22 x 6; 22 x 5 under the conduits)', [(194.75, 115.15 - 11.15 * IN, HD), (WX, None, None), (None, 102.4, None), (None, 101.0, U(5)), (None, 86.3, None)], [(0, 21.7, 6), (3, 22, 5)], shift=[2], r=1.3, end='cap', plain=[0])
duct(IS10 + ', east leg, north', SM + ' (22 x 8, 22 x 6; the sheet: "in haunch"; under the conduits here, for a beam crosses it at N 143.6: ASSUMED) and corridor no. 2 (16 x 6)', [(179.2, n1, HD), (EX, None, None), (None, 118.6, None), (None, 122.9, None), (None, 123.7, U(6)), (None, 141.6, None), (181.05, 142.9, None), (None, 144.4, None), (None, 145.9, 291.9), (None, 149.75, None), (178.1, None, None)],
     [(0, 15.7, 9), (2, 22, 8), (4, 22, 6), (6, 16, 6)], shift=[3, 5, 7], r=.2, end='cap', vds=[(2, .9)], plain=[0, 1])
duct(IS10 + ', east leg, south', SM + ' (22 x 6; 22 x 5 under the conduits)', [(179.2, n3, HD), (180.5, None, None), (None, 113.0, None), (EX, 111.2, None), (None, 99.4, None), (None, 98.0, U(5)), (None, 86.4, None)], [(0, 10.5, 9), (3, 22, 6), (5, 22, 5)], shift=[2, 4], r=.2, end='cap', plain=[0, 1], vds=[(3, 1.2)])
dca(197.4, 141.4, 6, 300, '4S4T', el=291.72)   # (its neck down between the conduits)
for q in ((165.0, NM), (197.15, 121.9), (EX, 121.2), (EX, 141.1), (WX, 104.9), (EX, 104.9), (WX, 87.9), (EX, 88.0)): dca(*q, 6, 300, '4S3T' if q[1] < 89 else '4S4T')
dca(179.0, 149.75, 6, 300, '4S2T', el=291.295)
SO = "the structural contractor's office"; NE_ = 117.2
duct(IS10 + ', east', SO + ' (24 x 12)', [(b, 119.4, HD), (out(b, 21.7, 24, -1), NE_, None), (155.4, None, None)], [(0, 21.7, 12), (1, 24, 12)], shift=[0], r=.22, plain=[0, 1])
n1, n2 = parts(NE_, 24, 11.7, 11.7)
duct(IS10 + ', east, on', SO + " and the P.A. structural office (18 x 8, 18 x 6, 6 x 6; under the toilets' exhaust)", [(155.4, n1, HD), (151.9, None, None), (150.6, 118.0, 291.14), (143.0, None, None), (142.0, None, None), (125.7, None, None), (124.4, 118.5, None), (117.0, None, None), (None, 122.9, None)],
     [(0, 11.7, 12), (2, 18, 8), (4, 18, 6), (6, 6, 6)], shift=[1, 5], r=.4, end='cap', plain=[0])
duct(IS10 + ', east, south', SO + ' and the room west of it (18 x 8, 10 x 8; under the conduits)', [(155.4, n2, HD), (153.35, out(n2, 11.7, 18, -1), None), (None, 98.9, None), (None, 97.4, U(8)), (None, 87.0, None), (153.0, 86.2, None), (None, 83.95, None)], [(0, 11.7, 12), (1, 18, 8), (5, 10, 8)], shift=[0, 2, 4], r=.25, end='cap', vds=[(1, 3.0)],
     regs=r(153.35, 101.6, 'W', 12, 6, 140) + r(153.35, 90.0, 'W', 12, 6, 300))
dca(144.3, 118.0, 6, 320, '4S4T'); dca(127.0, 118.0, 6, 300, '4S4T'); dca(117.0, 121.7, 4, 75, '2R1T')

# ================================================================ the toilets' exhaust: men's toilets by 1002, TX S7-1A, up through shaft S7-28
TX = 'toilet exhaust'; E1 = round(U(9) + .28, 4); TXL = 291.36
NT = 50.65
duct('TX S7-1A, showers, B2', TX + ' from the shower room (18 x 6, copper; 18 x 7)', [(113.6, 53.6, T(7)), (None, NT, None), (115.4, None, None), (116.5, None, None), (133.3, None, None), (134.2, None, None), (142.1, None, None), (143.6, None, 291.04), (150.0, None, None), (151.5, None, T(7)), (156.6, None, None), (157.9, 50.3, None), (161.5, None, None), (163.6, 50.68, None), (172.4, None, None), (173.9, None, E1), (175.4, None, None), (176.6, None, T(9)), (178.2, None, None), (None, 76.4, None), (None, 77.9, E1), (None, 82.02, None), (170.7, None, None), (168.6, None, T(9)), (131.0, None, None), (None, 83.9, None), (None, 86.7, 293.0), (None, 90.9, None), (130.3, 92.98, TXL), (parts(128.68, 50, 37.4, 11.9)[0], 95.6, None)],
     [(0, 12, 6), (3, 18, 6), (5, 18, 7), (11, 30, 8), (13, 34, 9), (28, 37.4, 7)], shift=[6, 8, 10, 12, 14, 16, 19, 22, 25, 27, 28], square=[18, 21, 24], r=.3, start='plain', plain=[28])   # (high between the beams, over the southern telephone conduits; down before the northern ones: v2.22.5; steeper since v2.22.12: it comes down over the low part of corridor no. 3's ceiling alone)
for e_, n_, s in ((167.75, 50.68 - 17 * IN, 'west'), (155.8, 50.42 - 11 * IN, 'east')):   # (its south side there)
    duct(f"TX S7-1A, the men's toilets, {s}, B2", TX + " from the men's toilets (type F, 18 x 18, 360 cfm each; the branch's own size ASSUMED)", [(e_, n_ - .005, T(8)), (None, 38.3, None)], [(0, 20, 8)], end='cap', regs=r(e_, 47.4, 'B', 18, 18, 360) + r(e_, 39.6, 'B', 18, 18, 360))
e, m, el, w, d = low('TX S7-1A')
duct('TX S7-1A, B2', "exhaust from the janitor's closets: riser TX S7-1A, on north", [(e, m, el), (None, None, TXL), (None, 92.6, None), (parts(128.68, 50, 37.4, 11.9)[1], 94.4, None), (None, 95.6, None)], [(0, w, d), (1, 12, 7), (3, 11.9, 7)], side=[1, 0, 0], swell=[1], r=.12, shift=[3], plain=[0], regs=r(e, 84.9, 'E', 10, 5.9, '10 x 6, 75 cfm'))
TX5 = 127.66   # (the middle of shaft S7-28)
duct('TX S7-1A, on, B2', TX + ': the two together (50 x 7, "dn to pass between spr. and beam"; 50 x 12), up through shaft S7-28', [(128.68, 95.6, TXL), (None, 98.1, None), (TX5, 102.0, None), (None, 103.2, None), (None, 105.6, 291.9), (None, 119.4, None), (None, 122.1, T(12)), (None, 125.55, None), (None, None, UP)], [(0, 50, 7), (6, 50, 12), (8, 50, 18)], shift=[1, 3, 5], swell=[8], r=.05, end='cap', access=[(TX5, 123.0, T(12))], plain=[8]); through('TX S7-1A', TX5, 125.55, 50, 18)

# ================================================================ south-west: IS S7-16 by column 1002
LR = 'the maintenance lunch room'; IS16 = 'IS S7-16, B2'; e, m, el, w, d = low('ACS-S5-1, core, top 20'); H16 = 292.17; XM = 146.8
duct('ACS-S5-1, core, top 20, B2', WH('ACS-S5-1, core, top 20') + ': riser IS S7-16, its head (42 x 16, 54 x 16 "in haunch")', [(e, m, el), (None, None, 291.36), (None, 58.4, None), (None, 56.6, H16), (None, 53.9, None), (XM, 52.5, None), (None, 52.2, None)], [(0, w, d), (5, 54, 16)], side=[1, 0, 0], square=[1], shift=[2, 4], plain=[0, 3], access=[(e, 59.3, 291.36)])
TOPD, BOT = H16 + 5.05 * IN, H16 - 2.95 * IN
XT = 146.3
duct(IS16 + ', top', 'the maintenance operators\' locker room (54 x 6, the upper half of the split; 40 x 9)', [(XM, 52.2, TOPD), (None, 45.6, None), (XT, 42.8, 292.72), (None, 34.1, None), (None, 31.2, T(9)), (None, 28.45, None)], [(0, 54, 5.6), (2, 40, 9)], shift=[1, 3], plain=[0])
BL = T(10)
duct(IS16 + ', bottom', LR + ' and the drying room (54 x 10, the lower half, "down 3"")', [(XM, 52.2, BOT), (None, 48.6, None), (None, 46.2, BL), (None, 41.3, None)], [(0, 54, 9.9)], shift=[1], plain=[0])
a, b = parts(XM, 54, 31.7, 21.7); NW_ = 35.7
duct(IS16 + ', west', LR + ' (32 x 10, 32 x 9 under the conduits)', [(a, 41.3, BL), (None, NW_, None), (166.6, None, None), (169.1, None, None), (172.4, None, None), (173.9, None, E1), (175.9, None, None), (177.0, None, T(9)), (177.8, None, None)], [(0, 31.7, 10), (3, 32, 9)], shift=[4, 6], r=.9, vds=[(1, 4.8)], plain=[0])
n1, n2 = parts(NW_, 32, 12.4, 19.3)
WL, EL_ = 197.65, 181.0
duct(IS16 + ', west, east leg', LR + ' (22 x 8, 22 x 6, 16 x 6)', [(177.8, n1, T(9)), (EL_, None, None), (None, 39.4, None), (None, 41.9, None), (None, 43.0, None), (None, 57.0, None), (180.93, 58.1, None), (None, 73.0, None)], [(0, 12.4, 9), (2, 22, 8), (4, 22, 6), (6, 16, 6)], shift=[5], r=.7, end='cap', plain=[0])
NSo = out(n2, 19.3, 30, -1)
duct(IS16 + ', west, on', LR + ' (30 x 8)', [(177.8, n2, T(9)), (179.5, NSo, None), (182.6, None, None), (184.6, 35.35, None), (195.4, None, None)], [(0, 19.3, 9), (1, 30, 8)], shift=[0, 2])
a, b = parts(35.35, 30, 21.7, 7.9)
duct(IS16 + ', west leg, north', LR + ' (22 x 8, 22 x 6, 16 x 6)', [(195.4, a, T(9)), (198.0, None, None), (None, 41.5, None), (None, 42.8, None), (None, 57.0, None), (197.8, 58.1, None), (None, 73.0, None)], [(0, 21.7, 8), (3, 22, 6), (5, 16, 6)], shift=[4], r=.75, end='cap', plain=[0])
duct(IS16 + ', west leg, south', LR + ' (12 x 6)', [(195.4, b, T(9)), (WL, None, None), (None, 33.4, None), (None, 32.2, None), (None, 26.0, None)], [(0, 7.9, 8), (3, 12, 6)], r=.6, end='cap', plain=[0, 1])
duct(IS16 + ', west, south leg', LR + ' (12 x 6)', [(180.1, NSo - 15 * IN - .005, T(8)), (None, 26.0, None)], [(0, 12, 6)], end='cap')
for q in ((181.0, 40.6), (198.0, 40.3), (181.0, 55.7), (198.0, 55.7), (180.93, 71.7), (197.8, 71.7)): dca(*q, 6, 300, '4S4T')
for q in ((WL, 27.0), (180.1, 27.0)): dca(*q, 6, 195, '4S3T')
DR = 'the drying room'; ND = 39.25; XE = 110.85
duct(IS16 + ', east', DR + ' (22 x 10, 28 x 8, 28 x 7) and the rooms south of the shuttles (20, 14, 9 x 7)', [(parts(XM, 54, 31.7, 21.7)[1], 41.3, BL), (None, ND, None), (138.7, None, None), (137.4, 39.0, None), (117.0, None, None), (115.6, None, None), (XE, None, None), (None, 50.2, None), (106.2, None, None), (104.5, 49.95, None), (100.5, None, None), (99.4, 49.7, None), (88.7, None, None), (87.7, 49.5, None), (73.2, None, None)],
     [(0, 21.7, 10), (3, 28, 8), (5, 28, 7), (9, 20, 7), (11, 14, 7), (13, 9, 7)], square=[6, 7], swell=[1], r=.2, shift=[2, 8, 10, 12], end='cap', plain=[0], regs=r([128.1, 119.3], 39.0, 'S', 8, 6, 100) + r6([97.6, 89.9], 49.7, 'N', 12, 180, 5.9) + r6(75.0, 49.5, 'N', 12, 180, 5.9))
duct(IS16 + ', corridor no. 5', 'corridor no. 5 (16 x 7, 12 x 7)', [(105.35, 50.2 + 14 * IN + .005, T(10)), (None, 55.2, None), (None, 57.4, 291.775), (None, 60.9, None), (105.96, 62.8, None), (None, 69.2, None), (None, 70.1, None), (None, 79.15, None)], [(0, 16, 7), (6, 12, 7)], shift=[1, 3], end='cap')
for q in ((106.0833, 67.9583), (106.0833, 77.9583)): dca(*q, 4, 240, '4S2T', el=291.295)   # (v2.22.11: 1 3/4" up, over the way's ceiling; its two registers, 10 x 6, are diffusers in that)
ML = "the maintenance operators' and elevator men's lockers"; a, b = parts(XT, 40, 19.7, 19.7); NL = 27.55
duct(IS16 + ', top, west', ML + ' (20 x 9, 20 x 8, 8 x 8)', [(a, 28.45, T(9)), (None, NL, None), (150.0, None, None), (151.0, None, None), (156.7, None, None), (158.0, 28.0, None), (165.3, None, None)], [(0, 19.7, 9), (3, 20, 8), (5, 8, 8)], square=[1], shift=[4], end='cap', plain=[0], regs=r(148.9, NL, 'S', 12, 6, 300) + r(155.4, NL, 'S', 12, 6, 300) + r(164.4, 28.0, 'S', 12, 6, 300))
duct(IS16 + ', top, east', ML + ' (20 x 9, 20 x 8, 8 x 8)', [(b, 28.45, T(9)), (None, NL, None), (137.4, None, None), (136.4, None, None), (128.5, None, None), (127.2, 28.0, None), (120.2, None, None)], [(0, 19.7, 9), (3, 20, 8), (5, 8, 8)], square=[1], shift=[4], end='cap', plain=[0], regs=r(139.4, NL, 'S', 12, 6, 300) + r(130.2, NL, 'S', 12, 6, 300) + r(121.4, 28.0, 'S', 12, 6, 300))
# (its first diffusers' and registers' places a foot or so off the sheet's where a duct's sheets end there)

# ================================================================ north-east: IS S7-11 by column 506: the electrical maintenance shop
ES = 'the electrical maintenance shop'; IS11 = 'IS S7-11, B2'; e, m, el, w, d = low('ACS-S5-5, core, 18 part'); X0, X1 = 82.15, 80.87; HH = 292.70
duct('ACS-S5-5, core, 18 part, B2', WH('ACS-S5-5, core, 18 part') + ': riser IS S7-11, its head and the 50 x 9 out of it', [(e, m, el), (None, None, T(10)), (None, 150.0, None), (None, 151.0, None), (None, 153.4, None), (81.25, 157.4, None), (None, 158.2, None)], [(0, w, d), (3, 50, 9)], side=[1, 0, 0], square=[1], shift=[4], plain=[0], access=[(e, 148.4, T(10))])
a, b, c = parts(81.25, 50, 7.7, 22.7, 18.9); NA, NB = 161.4, 160.9
duct(IS11 + ', north', ES + ' (23 x 8, 40 x 8; "in haunch" over the sprinklers\' main)', [(b, 158.2, T(10)), (None, 162.4, T(10) - .05), (X1, 165.2, None), (None, 166.4, None), (None, 168.4, HH), (None, 170.8, None), (None, 172.9, T(10)), (None, 182.6, None), (None, 183.9, None)], [(0, 22.7, 9), (2, 40, 8)], shift=[0, 1, 3, 5], plain=[0, 6])   # (3/8" lower under the plumbers' rack)
duct(IS11 + ', first row, west', ES + ' (16 x 8, 10 x 8)', [(a, 158.2, T(10)), (out(a, 7.7, 16, 1), NA, None), (86.7, None, None), (87.7, 161.7, None), (94.6, None, None)], [(0, 7.7, 9), (1, 16, 8), (3, 10, 8)], shift=[0, 2], r=.35, plain=[0], end='cap', regs=r(85.2, NA, 'NS', 10, 6, 135) + r(93.3, 161.7, 'NS', 10, 6, 135))
duct(IS11 + ', first row, east', ES + ' (30 x 8, 17 x 10)', [(c, 158.2, T(10)), (out(c, 18.9, 30, -1), NB, None), (72.3, None, None), (69.2, 160.85, None), (60.2, None, None)], [(0, 18.9, 9), (1, 30, 8), (3, 17, 10)], shift=[0, 2], r=.2, plain=[0], regs=r(73.8, NB, 'NS', 10, 6, 135) + r(65.0, 160.85, 'NS', 10, 6, 135))
n1, n2 = parts(160.85, 17, 9.7, 6.9); EX_ = 58.42; NF = 174.55; EF = 47.4
duct(IS11 + ', the offices, north', "the electrical foreman's office (10 x 10, 8 x 8) and the corridor's foot (8 x 6)", [(60.2, n1, T(10)), (EX_, None, None), (None, 162.05, None), (None, 162.75, T(10) - .19), (None, 165.6, None), (None, 166.6, None), (None, NF, None), (55.2, None, None), (53.6, None, 292.02), (EF, None, None), (None, 187.0417, None), (45.3, None, None)], [(0, 9.7, 10), (5, 8, 8), (8, 8, 6)], r=.12, shift=[2, 7], end='cap', plain=[0, 10], regs=r(EX_, 164.2, 'E', 12, 6, 240) + r(EX_, 171.8, 'E', 8, 6, 90))
duct(IS11 + ', the offices, south', "the electrical contractor's office (8 x 10)", [(60.2, n2, T(10)), (58.35, None, None), (None, 150.6, None)], [(0, 6.9, 10), (1, 8, 10)], swell=[1], r=.12, end='cap', plain=[0], regs=r(58.35, 151.9, 'E', 12, 6, 240))
dca(46.0833, 187.0417, 4, 120, '2R2T', el=291.295)
a, b, c = parts(X1, 40, 13.7, 7.7, 17.7); NR = 185.4
duct(IS11 + ', second row, west', ES + ' (16 x 8, 10 x 8)', [(a, 183.9, T(10)), (out(a, 13.7, 16, 1), NR, None), (86.3, None, None), (87.3, 185.55, None), (94.6, None, None)], [(0, 13.7, 8), (1, 16, 8), (3, 10, 8)], shift=[0, 2], r=.3, plain=[0], end='cap', regs=r(85.0, NR, 'NS', 10, 6, 135) + r(93.2, 185.55, 'NS', 10, 6, 135))
duct(IS11 + ', second row, east', ES + " (18 x 8, 14 x 8) and the supervisors' office (5 x 8)", [(c, 183.9, T(10)), (out(c, 17.7, 18, -1), 185.3, None), (72.4, None, None), (71.4, 185.5, None), (63.9, None, None), (63.2, None, None), (61.7, None, None)], [(0, 17.7, 8), (1, 18, 8), (3, 14, 8), (5, 10.4, 8)], shift=[0, 2], r=.3, plain=[0], regs=r(73.5, 185.3, 'NS', 10, 6, 135) + r(65.0, 185.5, 'NS', 10, 6, 135))
n1, n2 = parts(185.5, 10.4, 5, 5)
duct(IS11 + ", supervisors' office, north", "the supervisors' office (5 x 8)", [(61.7, n1, T(10)), (60.45, None, None), (None, 191.0, None)], [(0, 5, 8)], r=.5, end='cap', regs=r(60.45, 189.9, 'E', 12, 4, 100))
duct(IS11 + ", supervisors' office, south", "the supervisors' office (5 x 8)", [(61.7, n2, T(10)), (60.45, None, None), (None, 179.0, None)], [(0, 5, 8)], r=.5, end='cap', regs=r(60.45, 180.0, 'E', 12, 4, 100))
HC = 292.0   # (over corridor no. 1's ceiling, between two beams)
duct(IS11 + ', corridor no. 1', 'corridor no. 1 (8 x 8, 14 x 8)', [(b, 183.9, T(10)), (None, 186.3, None), (81.07, 187.8, None), (None, 191.8, None), (82.0833, 195.3, None), (None, 196.0, None), (None, 197.6, HC), (None, 203.9, None)], [(0, 7.7, 8), (2, 14, 8)], shift=[1, 3, 5], end='cap', plain=[0], access=[(82.0833, 200.6, HC)])
dca(82.0833, 202.0417, 6, 300, '4S2T', el=291.295)
# IS S7-2 goes on up, its return RA S7-2 begins here
riser('ACS-S5-2, 28 x 13', 'IS S7-2', at=(51.1, 198.1), y=(287, 290), plain=[0])
e, m, el, w, d = low('ACR-S5-2, 25 x 13')
duct('ACR-S5-2, 25 x 13, B2', 'return from the pump room and the rooms by it: RA S7-2, its head, a type H register, 24 x 24, with its fire damper, in shaft S7-4A\'s south side', [(e, m, el), (None, None, 290.7), (None, 194.245, None)], [(0, w, d), (1, 24, 24)], side=[1, 0, 0], swell=[1], r=.06, end='grille', cfm='24 x 24, 2,300 cfm', plain=[0], hang=False)

# ================================================================ east: IS S7-3 by column 218: the P.A. offices, the lockers, the mechanical contractor's office
IS3 = 'IS S7-3, B2'; OF = 'the P.A. electrical and mechanical offices'; e, m, el, w, d = low('ACS-S5-5, east wall'); ND = 138.72; HE = T(14)
duct('ACS-S5-5, east wall, B2', WH('ACS-S5-5, east wall') + ': riser IS S7-3, its head and the 60 x 14 out of it', [(e, m, el), (None, None, HE), (7.8, None, None), (9.9, None, None)], [(0, d, w), (1, 60, 14), (3, 60, 10)], side=[0, 0, 1], square=[1], plain=[0], access=[(5.9, m, HE)])
a, b = parts(m, 60, 15.9, 43.8); HE2 = HE
duct(IS3 + ', north', OF + ' (16 x 10, 12 x 10, 12 x 8, 12 x 6)', [(9.9, a, HE), (11.45, None, None), (None, 145.6, None), (12.0, 147.2, None), (None, 152.4, None), (11.9, 153.4, None), (None, 159.0, None), (22.2, None, None), (23.4, None, None), (24.6, None, None), (None, 165.0, None), (31.2, None, None)],
     [(0, 15.9, 10), (5, 12, 10), (6, 12, 8), (8, 12, 6)], swell=[6], shift=[2, 4], r=.3, end='cap', plain=[0], regs=r(12.0, 150.6, 'W', 12, 6, 150) + r(12.0, 150.6, 'E', 16, 6, 165) + r6([20.4, 14.4], 159.0, 'N', 10, 175, 5.9))
dca(30.0, 165.0, 6, 200, '2R1T')
XS = 13.0   # (the sheet has it at E 16.8, where Freight Elevator 5's hoistway came later (E 28.3 - 15.7, N 122.9 - 114.3): close by its east wall, the branch to the west along its north wall: ASSUMED)
duct(IS3 + ', south', "the P.A. mechanical office (44 x 10, 44 x 9)", [(9.9, b, HE), (XS, None, None), (None, 134.6, None), (None, 133.4, None), (None, 127.3, None)], [(0, 43.8, 10), (3, 44, 9)], square=[1], plain=[0])
a, b = parts(XS, 44, 19.7, 23.9)
for q in ((XS, 132.4), (XS, 128.4)): dca(*q, 6, 360, '4S4T')
MC = "the mechanical contractor's office"
duct(IS3 + ', south, on', "the chart room, the mechanical supervisor's office (18 x 12), " + MC + ' (32 x 7, 32 x 6, 14 x 6)', [(b, 127.3, HE), (None, 125.0, None), (12.6, 121.4, None), (None, 107.2, None), (16.05, 101.6, None), (None, 96.6, None), (None, 95.6, None), (None, 87.0, None)], [(0, 23.9, 9), (2, 18, 12), (4, 32, 7), (6, 32, 6)], shift=[1, 3], plain=[0, 6], regs=r(12.6, 109.3, 'W', 12, 6, 145) + r(12.6, 109.3, 'E', 10, 6, 170))
a, b = parts(16.05, 32, 17.7, 13.9); HX = 292.66
duct(IS3 + ', south, end', MC + ' (14 x 6)', [(b, 87.0, HE), (None, 84.9, None), (None, 77.0, None)], [(0, 13.9, 6)], end='cap', plain=[0])
for q in ((16.05, 98.2), (16.05, 88.7), (b, 78.2)): dca(*q, 6, 250, '4S4T')
NJ = 85.5; NK = 84.08
duct(IS3 + ', the lockers', "the unassigned space, the janitors' lockers (18 x 6 over the toilets' exhaust; 14 x 6, 8 x 6)", [(a, 87.0, HE), (None, NJ, None), (18.7, None, None), (20.7, None, HX), (33.05, None, None), (35.35, None, T(6)), (38.4, None, None), (42.4, NK, None), (50.7, None, None), (51.7, None, None), (94.2, None, None)], [(0, 17.7, 6), (7, 14, 6), (9, 8, 6)], shift=[2, 4, 6], r=.3, end='cap', plain=[0, 1])
dca(37.1, NJ, 4, 160, '4S4T'); dca(49.6, NK, 4, 120, '4S4T'); dca(93.4, NK, 4, 110, '4S4T')
LK = 'the security lockers'; HS = 291.15; NC = 119.85; NH = 125.0; NQ = 117.7   # (under the two rooms' returns and the lockers' exhaust that cross it)
duct(IS3 + ', west', LK + ", the janitors' office (26 x 8, 26 x 6, 24 x 6)", [(parts(XS, 44, 19.7, 23.9)[0], 127.3, HE), (out(parts(XS, 44, 19.7, 23.9)[0], 19.7, 26, 1), NH, None), (30.76, None, None), (None, 123.45, None), (None, 121.5, HS), (None, NC, None), (37.2, None, None), (41.0, NQ, None), (50.4, None, None), (51.4, None, None), (63.6, None, None), (64.6, None, None), (74.2, None, None)], [(0, 19.7, 9), (1, 26, 8), (9, 26, 6), (11, 24, 6)], r=.3, shift=[0, 4, 6], plain=[0], regs=r6([54.9, 61.6], NQ, 'NS', 10, 120))
n1, n2 = parts(NQ, 24, 8.7, 14.9); JO = "the janitors' office"
duct(IS3 + ", west, janitors' office, north", JO + ' (9 x 6)', [(74.2, n1, HS), (75.55, None, None), (None, 120.75, None)], [(0, 8.7, 6)], r=.4, end='cap', plain=[0], regs=r6(75.55, 119.9, 'W', 12, 150))
duct(IS3 + ", west, janitors' office, south", JO + ' (15 x 6, 8 x 6)', [(74.2, n2, HS), (75.75, None, None), (None, 111.4, None), (75.5, 110.4, None), (None, 107.0, None), (78.4, None, None)], [(0, 14.9, 6), (3, 8, 6)], shift=[2], r=.3, end='cap', regs=r6(75.75, 112.8, 'W', 12, 150) + r6(77.4, 107.0, 'S', 12, 150))
duct(IS3 + ', west, lockers, south', LK + ' (8 x 6)', [(51.95, NQ - 13 * IN - .005, HS), (None, 107.1, None), (54.4, None, None)], [(0, 8, 6)], r=.3, end='cap', regs=r6(53.5, 107.1, 'S', 10, 120))

# ================================================================ the return of the rooms between the shuttles: RA S7-8 by Stair 3, over the supply that crosses
RT = 'return'; H14, H18, HI = T(14), T(18), 292.4; e, m, el, w, d = low('ACR-S5-5, core, top 12')
duct('ACR-S5-5, core, top 12, B2', WH('ACR-S5-5, core, top 12') + ': RA S7-8, its head (60 x 14, 66 x 14)', [(e, m, el), (None, None, H14), (82.4, None, None), (80.4, 123.75, None), (75.6, None, None)], [(0, d, w), (1, 60, 14), (3, 66, 14)], side=[0, 0, 1], square=[1], shift=[2], plain=[0], access=[(84.3, m, H14)])
a, b = parts(123.75, 66, 37.7, 27.7); RX, RY, NE0 = 73.45, 48.35, 96.455; G4 = 290.45   # (v2.22.11: the grilles on corridor no. 4 down under its ceiling: "grilles below ceiling")
duct("RA S7-8, B2, the janitors' office", RT + " from the janitors' office and corridor no. 3 (28 x 14, 36 x 12, over the supply)", [(75.57, b, H14), (RX, b - .04, None), (None, 120.7, None), (None, 119.3, HI), (None, 116.2, None), (None, 113.7, T(12)), (None, 100.3, None), (73.72, 97.7, G4), (None, NE0, None)], [(0, 27.7, 14), (1, 36, 12), (7, 48, 18)], swell=[1], r=.1, shift=[2, 4, 6], lean=[0], plain=[0], end='grille', cfm='type H, 48 x 18, 3,100 cfm', regs=r(RX, 108.4, 'B', 14, 10, 425))
duct('RA S7-8, B2, east', RT + ' from the lockers and corridor no. 7 (38 x 14, 32 x 18)', [(75.6, a, H14), (71.0, None, None), (67.4, 125.25, H18), (51.0, None, None)], [(0, 37.7, 14), (2, 32, 18)], shift=[1], plain=[0])
a, b = parts(125.25, 32, 14.9, 16.7)
duct('RA S7-8, B2, the lockers', RT + ' from the security lockers and corridor no. 3 (17 x 18, 36 x 12, over the supply)', [(51.0, b, H18), (RY, None, None), (None, 122.7, None), (None, 121.4, T(12)), (None, 120.7, None), (None, 119.3, HI), (None, 116.2, None), (None, 113.7, T(12)), (None, 100.3, None), (None, 97.7, G4), (None, NE0, None)], [(0, 16.7, 18), (3, 36, 12), (9, 48, 18)], r=.7, shift=[2, 4, 6, 8], plain=[0], end='grille', cfm='type H, 48 x 18, 3,100 cfm', regs=r(RY, 108.4, 'B', 12, 8, 260))
duct('RA S7-8, B2, corridor no. 7', RT + " from the open floor by the P.A. offices, corridor no. 7 (15 x 18, 24 x 12), its register type G, 36 x 16, with its fire damper (a little lower than the duct, for the supply that passes before it: ASSUMED)", [(51.0, a, H18), (48.4, None, None), (47.0, 125.55, None), (37.3, None, None), (34.95, 124.9, 290.9), (32.915, None, None)], [(0, 14.9, 18), (2, 24, 12), (4, 36, 16)], shift=[1, 3], plain=[0], end='grille', cfm='type G, 36 x 16, 2,000 cfm')

# ================================================================ TX S7-1 by column 1008: the exhaust of the toilets and lockers in the core's east half
T1 = 'TX S7-1, B2'; XT1 = 23.95; HB = 291.55; HX6 = 291.95; NA1 = 111.55
a, b = parts(NA1, 20, 9.7, 9.7)
duct(T1 + ', north, east leg', TX + ' (type F, 12 x 8, 170 cfm; 10 x 6)', [(35.75, 123.1, HX6), (None, 121.3, None), (None, 117.6, None), (None, 115.4, T(6)), (None, a, None), (35.2, None, None)], [(0, 9.7, 6)], shift=[2], square=[4], start='plain', plain=[0, 1, 4], regs=r(35.75, 122.2, 'B', 12, 8, 170))
duct(T1 + ', north, west leg', TX + ' (type F, 12 x 8, 170 cfm; 10 x 6)', [(43.9, 124.0, HX6), (None, 115.6, None), (None, 114.4, T(6)), (None, b, None), (35.2, None, None)], [(0, 9.7, 6)], shift=[1], r=.6, start='plain', plain=[0, 3], regs=r(43.9, 122.8, 'B', 12, 8, 170))
duct(T1 + ', north', TX + ' (20 x 6, 24 x 5)', [(35.2, NA1, T(6)), (25.45, None, None), (None, 102.4, None), (XT1, 98.4, HB + 3.05 * IN), (None, 79.2, None)], [(0, 20, 6), (3, 24, 4.9)], shift=[2], square=[1], access=[(31.9, NA1), (28.4, NA1)], plain=[3])
duct(T1 + ', west', TX + ' (24 x 6; lined: 12 x 10, 9 x 9, 9 x 7)', [(XT1, 79.2, HB - 2.5 * IN), (None, 81.95, None), (35.4, None, None), (37.1, None, T(6)), (53.3, None, None), (54.6, 82.4, T(10)), (65.6, None, None), (66.6, None, None), (74.6, None, None), (75.4, None, None), (78.4, None, None)], [(0, 24, 5.9), (5, 12, 10), (7, 9, 9), (9, 9, 7)], shift=[2, 4, 6], r=.7, plain=[0], end='cap')   # (its three registers: in the low ceiling under it, TOILET below)
e, m, el, w, d = low('TX S7-1')
riser('TX S7-1', 'TX S7-1')
duct(T1 + ', main', TX + ' (24 x 11), into the riser in shaft S7-27', [(XT1, 79.2, HB), (None, 78.4, None), (None, 75.9, 291.3), (None, 71.6, None), (None, 69.4, 291.46), (None, m, None), (27.4, None, None), (29.2, None, 291.3), (e - w * IN / 2 - .005, None, None)], [(0, 24, 11)], shift=[1, 3, 6], r=.6, access=[(31.0, m, 291.3)])

# ================================================================ the other returns: RA S7-9 by 506, RA S7-10 in shaft S7-20, RA S7-11 by 1004
e, m, el, w, d = low('ACR-S5-5, core, bottom 6')
duct('ACR-S5-5, core, bottom 6, B2', 'return from the electrical maintenance shop: RA S7-9, its head (18 x 20, covered with two 1" layers of vermiculite by others), a type H register, 42 x 18, with its fire damper', [(e, m, el), (None, None, T(18)), (87.6, None, None), (None, 144.75, None), (None, 145.9, None), (None, 146.675, None)], [(0, w, d), (1, 18, 20), (3, 18, 42)], side=[1, 0, 0], swell=[1], r=.12, square=[2], end='grille', cfm='42 x 18, 2,840 cfm', plain=[0, 1, 2], hang=False)
e, m, el, w, d = low('ACR-S5-3, return'); NB1 = 159.335
duct('ACR-S5-3, return, B2', WH('ACR-S5-3, return') + ': RA S7-10 in shaft S7-20, north (22 x 30, 18 x 36)', [(e, m, el), (None, None, 290.65), (None, 151.5, None), (None, 153.7, None), (None, 161.05, None)], [(0, w, d), (1, 22, 30), (3, 18, 36)], side=[1, 0, 0], swell=[1], r=.1, plain=[0], end='cap', hang=False)
duct('ACR-S5-3, return, B2, up', WH('ACR-S5-3, return') + ': RA S7-10 on west (36 x 18) and up', [(e + 9 * IN + .005, NB1, 290.94), (41.79, None, None), (None, None, UP)], [(0, 36, 18)], square=[1], end='cap', plain=[1], access=[(38.3, NB1, 290.94)]); through('RA S7-10', 41.79, NB1, 18, 36)
e, m, el, w, d = low('ACR-S5-1, core')
duct('ACR-S5-1, core, B2', 'return from corridor no. 5: RA S7-11, its head, a type H register, 60 x 36, with its fire damper', [(e, m, el), (None, None, 287.8), (None, None, 290.42), (None, 60.42, None)], [(0, w, d), (1, 60, 36)], side=[1, 0, 0], square=[2], end='grille', cfm='60 x 36, 7,740 cfm', plain=[0], hang=False)

# ================================================================ south-east: IS S7-14 by column 1007: the mechanical maintenance shop, the offices west of it
MS = 'the mechanical maintenance shop'; IS14 = 'IS S7-14, B2'; e, m, el, w, d = low('ACS-S5-5, by 1007'); X14 = 62.2
duct('ACS-S5-5, by 1007, B2', WH('ACS-S5-5, by 1007') + ': riser IS S7-14, its head (36 x 20) and the 60 x 12 out of it', [(e, m, el), (None, None, 288.0), (None, None, T(20)), (None, 58.3, None), (X14, 56.1, T(12)), (None, 52.7, None)], [(0, w, d), (1, 36, 20), (4, 60, 12)], side=[1, 0, 0], shift=[3], square=[2], plain=[0, 1], access=[(e, 59.4, T(20))])
a, b = parts(X14, 60, 33.7, 25.7); NM1 = 49.55; T10 = T(12)
duct(IS14 + ', first row', MS + ' (38, 34, 30 x 10, 30 x 9, 22 x 8)', [(b, 52.7, T10), (out(b, 25.7, 38, -1), NM1, None), (52.4, None, None), (51.2, 49.95, None), (42.4, None, None), (41.3, 50.2, None), (32.5, None, None), (31.5, None, None), (22.8, None, None), (21.8, 50.35, None), (12.4, None, None)], [(0, 25.7, 12), (1, 38, 10), (3, 34, 10), (5, 30, 10), (7, 30, 9), (9, 22, 8)], r=.25, shift=[0, 2, 4, 8], plain=[0], end='cap',
     regs=r(54.6, NM1, 'S', 12, 6, 300) + r(44.4, 49.95, 'S', 12, 6, 300) + r(44.4, 49.95, 'N', 12, 6, 140) + r(33.9, 50.2, 'S', 12, 6, 300) + r(23.9, 50.2, 'NS', 12, 6, 300) + r(13.9, 50.35, 'N', 12, 6, 300) + r(13.9, 50.35, 'S', 20, 6, 600))
X54 = 62.3
duct(IS14 + ', south', MS + ' (36 x 12, 54 x 9)', [(a, 52.7, T10), (None, 48.3, None), (X54, 46.0, None), (None, 36.9, None)], [(0, 33.7, 12), (2, 54, 9)], shift=[1], plain=[0])
a, b = parts(X54, 54, 17.7, 35.7); NW1 = 35.35; NW2 = 34.75; NW3 = 34.45
duct(IS14 + ', south, on', MS + ' (36 x 9, 48 x 9)', [(b, 36.9, T10), (None, 34.2, None), (62.05, 32.6, None), (None, 28.8, None)], [(0, 35.7, 9), (2, 48, 9)], shift=[1], plain=[0])
OP = "the P.A. supervisor's office, the maintenance schedulers' office"
duct(IS14 + ', west', OP + ' (18 x 9, 34 x 8)', [(a, 36.9, T10), (None, NW1, None), (65.7, None, None), (67.9, NW2, None), (72.7, None, None)], [(0, 17.7, 9), (3, 34, 8)], shift=[2], r=.6, plain=[0], access=[(70.6, NW2)])
c1, c2 = parts(NW2, 34, 11.7, 21.7)
duct(IS14 + ", west, schedulers' office", "the maintenance schedulers' office (12 x 8)", [(72.7, c1, T10), (73.75, None, None), (None, 42.3, None)], [(0, 11.7, 8)], r=.4, end='cap', plain=[0], regs=r(73.75, 41.0, 'W', 16, 6, 325))
duct(IS14 + ', west, on', OP + ' (26 x 8)', [(72.7, c2, T10), (74.6, None, None), (75.8, NW3, None), (94.0, None, None)], [(0, 21.7, 8), (2, 26, 8)], shift=[1], plain=[0])
c1, c2 = parts(NW3, 26, 9.9, 15.7)
duct(IS14 + ", west, supervisor's office, north", "the P.A. supervisor's office (10 x 8)", [(94.0, c1, T10), (95.15, None, None), (None, 42.4, None)], [(0, 9.9, 8)], r=.4, end='cap', regs=r(95.15, 41.4, 'W', 16, 6, 270))
duct(IS14 + ", west, supervisor's office, south", "the P.A. supervisor's office (16 x 8, 10 x 8)", [(94.0, c2, T10), (95.45, None, None), (None, 24.2, None), (95.2, 23.1, None), (None, 8.1, None)], [(0, 15.7, 8), (3, 10, 8)], shift=[2], r=.4, end='cap', regs=r(95.45, 25.8, 'W', 16, 6, 270) + r(95.2, 9.2, 'W', 16, 6, 270))
a, b = parts(62.05, 48, 16.7, 30.9); NM2 = 25.9; NS2 = 21.75
duct(IS14 + ', second row', MS + ' (34, 26, 22, 16, 10 x 8)', [(b, 28.8, T10), (out(b, 30.9, 34, -1), NM2, None), (52.0, None, None), (51.0, 26.25, None), (42.2, None, None), (41.2, 26.45, None), (32.4, None, None), (31.4, 26.65, None), (22.8, None, None), (21.8, 26.9, None), (13.15, None, None)], [(0, 30.9, 9), (1, 34, 8), (3, 26, 8), (5, 22, 8), (7, 16, 8), (9, 10, 8)], r=.3, shift=[0, 2, 4, 6, 8], plain=[0], end='cap',
     regs=r(54.0, NM2, 'S', 12, 6, 300) + r(44.0, 26.25, 'S', 12, 6, 300) + r(33.8, 26.45, 'S', 12, 6, 300) + r(24.2, 26.65, 'S', 12, 6, 300) + r(14.6, 26.9, 'S', 12, 6, 300))
duct(IS14 + ', south-west', "corridor no. 6 and the maintenance schedulers' office (20 x 9, 24 x 8)", [(a, 28.8, T10), (63.5, 26.9, None), (None, 25.0, None), (None, 24.0, None), (None, NS2, None), (72.7, None, None)], [(0, 16.7, 9), (1, 20, 9), (3, 24, 8)], shift=[0], r=.2, regs=r(68.2, NS2, 'NS', 8, 6, 85))
c1, c2 = parts(NS2, 24, 11.7, 11.7)
for q, y, n_, at in ((c1, 'north', 28.0, 26.6), (c2, 'south', 11.8, 13.2)): duct(IS14 + f", south-west, {y}", "the maintenance schedulers' office (12 x 8)", [(72.7, q, T10), (73.75, None, None), (None, n_, None)], [(0, 11.7, 8)], r=.4, end='cap', regs=r(73.75, at, 'W', 16, 6, 325))

# ================================================================ the risers that go on
for n, sheet in (('ACS-S5-1, to the shaft by 502', 'IS S7-9'), ('ACS-S5-3', 'IS S7-13'), ('ACR-S5-1, spill', 'RA S7-7'), ('VS-S5-8', 'VS S7-10'), ('ACS-S5-5, south', 'IS S7-7'), ('ACR-S5-5, plaza', 'RA S7-6')): riser(n, sheet)
riser('VS-S5-6, top', 'VS S7-9', plain=[0])
riser('ACS-S5-2', 'IS S7-1', at=(120.58, 204.25), y=(287, 290)); riser('ACR-S5-2, return', 'RA S7-1', at=(116.23, 204.25), y=(287, 290), plain=[0, 2])
def across(n, sheet, at, y, **k):
    """over in its shaft to B1's opening: up, across, up"""
    e, m, el, w, d = low(n); e2, m2 = at; duct(f'{n}, B2', f'{WH(n)}: riser {sheet}, over to its place on B1 and on up', [(e, m, el), (None, None, y), (e2, None, None), (None, None, UP)], [(0, w, d)], side=[1, 0, 0], end='cap', **k); through(sheet, e2, m2, w, d)
e, m, *_ = low('ACS-S5-5, by 507'); across('ACS-S5-5, by 507', 'IS S7-12', (68.0, m), 289.6, square=[1, 2], plain=[0, 1, 2])
e, m, *_ = low('ACS-S5-5, by 1006'); across('ACS-S5-5, by 1006', 'IS S7-15', (81.6, m), 290.6, square=[1, 2], plain=[0, 2])
e, m, *_ = low('ACS-S5-1, west'); across('ACS-S5-1, west', 'IS S7-8', (200.17, m), 291.2, square=[1, 2], plain=[0, 2])
# VS S7-8 turns north along the east wall (42 x 96, all the room's height) and out by the corner
e, m, el, w, d = low('VS-S5-6, bottom'); HV = 288.04
duct('VS-S5-6, bottom, B2, out', WH('VS-S5-6, bottom') + ': VS S7-8 north along the east wall and out by the northeast corner (42 x 96)', [(3.8, 210.4, HV), (None, m - 4.05, None)], [(0, 42, 96)], start='plain', end='cap', hang=False, plain=[0])
duct('VS-S5-6, bottom, B2', WH('VS-S5-6, bottom') + ': VS S7-8, its head', [(e, m, el), (None, None, HV - 4 - .003)], [(0, w, d)], side=[1, 0, 0], plain=[0], hang=False)
if bad: print('**', *bad, sep='\n   ')
# ================================================================ the grilles for transfer air in what is built: "W.T.G. type G" through a wall, a ceiling transfer grille in place of the tiles; what the tenants' partitions hold is left out with them
#   (the one 48 x 18 by E 136, N 54.5: its wall gave way to corridor no. 5).  Heights: "grilles below ceiling"; over a hung ceiling's end in the wall across; else under the steel or the duct over it (ASSUMED)
for (e0, n0), (e1, n1), el, w_, h_, cfm, at in (((201.1, 146.8393), (201.1, 146.1607), 290.55, 40, 12, '1,000 cfm', "corridor no. 2's south wall, west"), ((176.1, 146.8393), (176.1, 146.1607), 290.55, 40, 12, '1,000 cfm', "corridor no. 2's south wall, east"),
        ((143.9, 90.4643), (143.9, 89.9523), 290.6, 40, 12, '1,350 cfm', "the plumbing pipe space's north wall"), ((151.9227, 82.3), (151.4107, 82.3), 290.2, 36, 12, '1,135 cfm', "the structural contractor's office"),
        ((103.58, 99.1727), (103.58, 98.494), 292.45, 60, 14, '1,870 cfm', "over corridor no. 3's hung ceiling, its south end"), ((37.3393, 173.08), (36.6607, 173.08), 292.3, 40, 12, '850 cfm', "over the passage's hung ceiling, its east end"),
        ((168.0893, 57.3), (167.5773, 57.3), 292.3, 48, 16, '2,190 cfm', "over the opening of corridor no. 5's west end")):
    duct(f'transfer grille, {at}, B2', 'transfer air: a wall transfer grille, type G, with its fire damper', [(e0, n0, el), (e1, n1, None)], [(0, w_, h_)], start='grille', end='grille', cfm=f'{w_} x {h_}, {cfm}', plain=[0], hang=False)
# (v2.22.11: each in the middle of its tiles: the grid of b2_ceiling.py)
CEIL = []; TOILET = [(64.4167, 82.4375, 12, 8, 200, "the women's toilet"), (73.4167, 82.4375, 8, 8, 120, "the secretaries' toilet"), (77.4167, 82.4375, 12, 8, 210, "the men's toilet")]
for e_, n_, w_, h_, el, cfm, at in ((103.5833, 189.0417, 24, 12, 291.993, 350, 'the north - south corridor, north'), (103.5833, 148.9583, 24, 12, 291.326, 350, 'the north - south corridor by 504'), (55.0833, 202.5417, 12, 24, 291.326, 350, "corridor no. 1"), (46.0833, 177.0417, 12, 12, 291.326, 150, "the passage's leg"), (103.5833, 104.9583, 30, 30, 291.326, 1520, 'the north - south corridor by 604')):
    CEIL.append(dict(at=[round(C - e_, 4), round(el - 302, 4), round(C - n_, 4)], w=w_, h=h_, cfm=cfm, where=at))
for e_, n_, w_, h_, cfm, at in TOILET: CEIL.append(dict(at=[round(C - e_, 4), round(290.843 - 302, 4), round(C - n_, 4)], w=w_, h=h_, cfm=cfm, where=at, up=round(292.07 - 10 * IN - 302, 4), into=T1 + ', west'))
for d in L.out:   # (v2.23.3: B1's own ducts go on from their ends (b1_ducts.py): no blanks over its floor any more)
    if d['pts'][-1][1] > UP - 302 - .01 and d.get('end') == 'cap': d.pop('end')
L.write(sys.argv[1] if len(sys.argv) > 1 else 'data/tower_a/b2_ducts.json', "M-A-11 rev 7 by tools/plans/b2_ducts.py; heights by its words, else ASSUMED under B1's steel", diffusers=DCA, ceilings=CEIL)
