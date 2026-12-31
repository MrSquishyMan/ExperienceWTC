"""v2.21.3: B3's ducts, Tower A -> data/tower_a/b3_ducts.json: python tools/plans/b3_ducts.py [another file to write]
Where and how big: M-A-10 rev 9 (Contract WTC-546's set), laid on the tower's columns (1.2" at the median): every place below is read there in the building's feet; where the architect's strings give a duct space, its middle.
How high: the sheet's sections 1 and 2 (the south registers' sills El 274'-2", lintels 279'-7 1/2" and 280'-7 1/2"), "under 281 slab", "in haunch", "drop dn."; else as on B4: the 12" ducts' tops 3 1/2" under the encased steel
(it ends at El 282.36; the sprinklers' lines pass between), so their tops at 282'-1" nearly; under the core's 281 slab right below its 30WF108s (El 278'-10").  What no sheet says is marked ASSUMED here and in the solid's `src`."""
import sys
from level_ducts import Level, load, C, IN
L = Level(); duct = L.duct; TOP = 282.07; EL = TOP - .5; LOW = 278.3; LO12 = 278.15; CORR = 281.05; UP = 285.2; OUTS = 3.247   # (a floor duct's middle; under the 281 slab; a corridor's register; blanked over B2's floor until its own round; 1'-6" beyond the outer walls)
B4 = {d['name']: d for d in load('b4_ducts.json')['ducts']}; B2 = load('b2_concrete.json')['openings']; TS = 'tenant storage, El 274'
def r(at, n, ways, w, h, cfm): return [(a, n, y, w, h, cfm) for a in (at if isinstance(at, (list, tuple)) else [at]) for y in ways]
def parts(mid, whole, *w):
    """where a duct's end parts into two or three side by side (.3" between them): their middles in ft from the side of the larger ordinate"""
    out, a = [], mid + whole * IN / 2 + .15 * IN
    for q in w: out.append(round(a - (q / 2 + .15) * IN, 4)); a -= (q + .3) * IN
    return out
KN = {'ACS-S5-2, 28 x 13': (28, 13), 'ACR-S5-2, 25 x 13': (25, 13), 'TX S7-1, north half': (16, 27), 'TX S7-1, south half': (44, 12)}   # (after their turns: E - W, N - S)
def low(n):
    """a riser of B4's where it ends: E, N, El, its size E - W and N - S (in)"""
    d = B4[n + ', B4']; p = d['pts'][-1]; s = KN.get(n) or [v * 12 for v in d['size'][-1][1:]]; return C - p[0], C - p[2], round(p[1] + 302, 3), *s
bad = []
def through(n, e, m, w, d):
    x, z = C - e, C - m
    if not any(o['x0'] < x - w * IN / 2 + .02 and o['x1'] > x + w * IN / 2 - .02 and o['z0'] < z - d * IN / 2 + .02 and o['z1'] > z + d * IN / 2 - .02 for o in B2): bad.append((n, 'no opening in B2', round(e, 2), round(m, 2), w, d))
WH = lambda n: B4[n + ', B4']['what'].split(': riser')[0].split(' (')[0]
def riser(n, sheet, at=None, y=(276, 278.5), what=None, **k):
    """on up through the floor and B2's; at: moved over to another place (E, N)"""
    e, m, el, w, d = low(n); P = [(e, m, el)]; e2, m2 = at or (e, m)
    if at: P += [(None, None, y[0]), (e2, m2, y[1])]; k['shift'] = [1]
    P.append((None, None, UP)); through(n, e2, m2, w, d); duct(f'{n}, B3', f"{what or WH(n)}: riser {sheet}, on up", P, [(0, w, d)], side=[1, 0, 0], end='cap', **k)

# ================================================================ north-west: VS S7-3 by columns 118 - 121
NW = 'VS-S5-4, B3, north-west'
riser('VS-S5-4, north, top', 'VS S7-3')
duct(NW, TS + ' (50 x 12, 26 x 10; under the 281 slab)', [(138.5, 203.63, EL), (None, 171.3, None), (138.95, 166.6, None), (None, 148.0, None), (141.6, None, None), (146.8, 147.45, TOP - 13 * IN), (152.17, None, None), (None, None, LOW), (None, 135.6, None), (156.6, 130.8, None), (None, 129.6, None), (None, 128.0, LOW + 8 * IN), (None, 125.2, None), (None, None, 280.3)],
     [(0, 50, 12), (2, 26, 10), (5, 10, 26), (11, 26, 10)], square=[6, 7, 12], shift=[1, 4, 10], access=[(138.5, 199.9)], plain=[6, 12])
duct(NW + ', west', TS, [(138.5 + 25 * IN, 173.9, EL), (152.0, None, None), (154.0, None, None), (162.2, None, None)], [(0, 26, 10), (2, 15, 10)], end='cap', regs=r([147.0, 159.8], 173.9, 'NS', 20, 6, 385))
duct(NW + ', east', TS, [(138.5 - 25 * IN, 173.9, EL), (127.0, None, None), (125.0, None, None), (115.2, None, None)], [(0, 26, 10), (2, 15, 10)], end='cap', regs=r([130.4, 117.6], 173.9, 'NS', 20, 6, 385))
n1, n2 = parts(125.2, 26, 15.4, 9.4)
duct(NW + ', by 601, east', TS + '; a register for the corridor', [(156.6, n1, 280.3), (None, None, EL), (151.0, None, None), (149.6, None, None), (136.6, None, None), (135.2, None, None), (120.4, None, None), (119.0, n1 - .16, CORR), (106.578, None, None)],
     [(0, 15.4, 10), (1, 16, 10), (3, 15, 10), (5, 11, 10), (7, 12, 6)], side=[0, 0, 1], swell=[1], r=.35, end='grille', regs=r([153.0, 139.8, 122.8], n1, 'S', 20, 5, 280), plain=[0], access=[(109.75, n1, CORR)], cfm='12 x 6, 200 cfm', cut=[(156.05, 155.45, n1 + .72, n1 - .72, 280.75, 282.04)])   # (its elbow in the wall: the masonry close round it)
duct(NW + ', by 601, west', TS, [(156.6, n2, 280.3), (None, None, EL), (None, 122.35, None), (158.2, None, None), (159.2, None, None), (175.2, None, None), (176.4, None, None), (190.3, None, None)], [(0, 10, 9.4), (1, 10, 10), (4, 12, 10), (6, 8, 10)], side=[1, 0, 0], swell=[1], r=.35, end='cap', regs=r([172.4, 188.3], 122.35, 'S', 20, 5, 280), plain=[0, 1])
# IS S7-10 leaves its shaft low, goes west under the 26 x 10 and up again in the duct space by 601
e, m, el, w, d = low('ACS-S5-1, core, bottom 22')
duct('ACS-S5-1, core, bottom 22, B3', WH('ACS-S5-1, core, bottom 22') + ': riser IS S7-10 (40 x 18), out of its shaft under the 281 slab to the duct space by 601, on up', [(e, m, el), (None, None, 276.93), (None, 137.8, None), (159.985, None, None), (None, 125.7, None), (None, None, UP)], [(0, 40, 18)], side=[1, 0, 0], square=[1, 4], r=.75, end='cap', plain=[0, 4]); through('IS S7-10', 160, 125.7, 40, 18)

# ================================================================ north-east: VS S7-5 by columns 136 - 139, which ends here
NE = 'VS-S5-4, B3, north-east'; HA = 282.97   # ("in haunch": hard under the deck over the passage)
e, m, el, w, d = low('VS-S5-4, north, bottom')
duct('VS-S5-4, north, bottom, B3', WH('VS-S5-4, north, bottom') + ': riser VS S7-5, its head', [(e, m, el), (None, None, 283.472)], [(0, w, d)], side=[1, 0, 0], end='cap')
duct(NE, TS + ' (68 x 12; "in haunch" over the passage)', [(78.9, m - 10 * IN, HA), (None, 190.2, None), (None, 187.0, EL), (None, 176.3, None)], [(0, 68, 12)], shift=[1], access=[(78.9, 191.6, HA)], bare=[[0, 0, .3], [0, 2.4, 5.8]])   # (no joint over the passage's light at N 195'-6")
a, b, c = parts(78.9, 68, 12.4, 20, 35)
duct(NE + ', west', TS + '; a register for the corridor', [(a, 176.3, EL), (None, 173.6, None), (89.2, None, None), (90.0, None, None), (93.5, None, None), (95.0, None, CORR), (100.588, None, None)], [(0, 12.4, 12), (1, 18, 10), (5, 12, 6)], swell=[1], plain=[0], r=.35, end='grille', regs=r(91.6, 173.6, 'NS', 20, 6, 375), access=[(98.2, 173.6, CORR)], cfm='12 x 6, 200 cfm')
duct(NE + ', east', TS + ' (37, 26 x 12, 24 and 15 x 10)', [(c, 176.3, EL), (None, 173.5, None), (72.0, None, None), (70.8, None, None), (64.0, None, None), (62.6, None, None), (47.4, None, None), (46.0, None, None), (27.6, None, None), (26.2, None, None), (14.8, None, None)],
     [(0, 34.6, 12), (1, 35, 12), (3, 37, 12), (5, 26, 12), (7, 24, 10), (9, 15, 10)], swell=[1], plain=[0], r=.5, end='cap', regs=r(68.0, 173.5, 'NS', 22, 8, 555) + r(50.6, 173.5, 'NS', 20, 6, 375) + r(30.4, 173.5, 'N', 20, 6, 375) + r(34.6, 173.5, 'S', 20, 6, 375) + r(16.9, 173.5, 'N', 16, 6, 325) + r(16.9, 173.5, 'S', 20, 6, 375))
duct(NE + ', south', TS + ' (26 x 12; under the 281 slab)', [(b, 176.3, EL), (None, 172.4, None), (84.6, 167.9, None), (None, 148.0, None), (82.6, None, None), (79.6, 147.45, TOP - 13 * IN), (76.25, None, None), (None, None, LO12), (None, 139.95, None), (85.25, None, None), (None, 133.4, None), (85.75, 131.0, LO12 + 7 * IN), (None, 125.4, None), (None, None, EL), (76.0, None, None), (74.6, 125.5, None), (62.5, None, None), (61.2, None, 281.75), (46.4, None, None), (45.0, None, None), (32.0, None, None), (30.6, None, None), (16.3, None, None)],
     [(0, 19.4, 12), (2, 26, 12), (5, 12, 26), (11, 26, 12), (15, 24, 12), (17, 24, 10), (19, 22, 10), (21, 17, 10)], shift=[4, 10, 14, 16], square=[6, 7, 12, 13], end='cap', plain=[0, 6, 12],
     regs=r([82.0, 68.0], 125.45, 'S', 16, 6, 315) + r(36.0, 125.5, 'S', 16, 6, 315) + r(18.7, 125.5, 'NS', 16, 6, 315))
# (its register at E 52 stands over the women's toilet's ceiling now, REOA 2002: down into it; ASSUMED)
duct(NE + ", south, the women's toilet", "the women's toilet: its register in the ceiling (ASSUMED)", [(51.9, 125.5, 281.75 - 5 * IN), (None, None, 280.994)], [(0, 16, 6)], side=[1, 0, 0], end='grille', hang=False, cfm='16 x 6, 315 cfm')

# ================================================================ south-east: VS S7-23 by columns 1006
NN = 81.2; E2 = EL - .025; SE = 'VS-S5-4 core 18, B3, south-east'; e, m, el, w, d = low('VS-S5-4, core, top 18')
duct('VS-S5-4, core, top 18, B3', WH('VS-S5-4, core, top 18') + ': riser VS S7-23, its head', [(e, m, el), (None, None, 282.2)], [(0, w, d)], side=[1, 0, 0], end='cap')
duct(SE, TS + ' (65 x 12)', [(84.15, m - 10 * IN, EL), (None, 39.0, None)], [(0, 65, 12)], access=[(84.15, 58.8)])
a, b = parts(84.15, 65, 11.7, 52.7)
duct(SE + ', west', TS + ' (14 x 12)', [(a, 39.0, EL), (None, 32.6, None), (98.0, None, None)], [(0, 11.7, 12), (1, 14, 12)], swell=[1], plain=[0], r=.35, end='cap', regs=r(96.6, 32.6, 'N', 22, 8, 555) + r(96.6, 32.6, 'S', 20, 6, 370))
duct(SE + ', east', TS + ' (56, 48 x 12)', [(b, 39.0, EL), (None, 34.45, None), (72.6, None, None), (69.6, 34.1, None), (56.6, None, None)], [(0, 52.7, 12), (1, 56, 12), (3, 48, 12)], swell=[1], plain=[0], shift=[2], r=.4, regs=r(77.8, 34.45, 'S', 20, 6, 370) + r(67.7, 34.1, 'N', 22, 8, 555) + r(67.7, 34.1, 'S', 20, 6, 370))
a, b = parts(34.1, 48, 27.4, 19.7)
duct(SE + ', north', TS + ' (32 x 10; under the 281 slab)', [(56.6, a, EL), (54.67, None, None), (None, 59.9, None), (None, None, LO12), (None, 73.6, None), (55.17, 76.8, None), (None, NN, None), (None, None, 280.3)], [(0, 27.4, 12), (1, 32, 10)], swell=[1], shift=[4], r=.3, square=[2, 3, 6], plain=[2, 6])
duct(SE + ', east end', TS + ' (26 x 12, 24 and 15 x 10)', [(56.6, b, EL), (54.4, None, None), (52.8, 33.15, None), (47.5, None, None), (46.1, None, None), (31.4, None, None), (30.0, None, None), (14.9, None, None)], [(0, 19.7, 12), (2, 26, 12), (4, 24, 10), (6, 15, 10)], shift=[1], plain=[0], end='cap', regs=r(49.0, 33.15, 'NS', 20, 6, 370) + r(36.4, 33.15, 'S', 20, 6, 370) + r(33.8, 33.15, 'N', 20, 6, 370) + r(16.8, 33.15, 'NS', 20, 6, 370))
a, b = parts(55.17, 32, 11.7, 19.7)
duct(SE + ', by 907, east', TS, [(b, NN, 280.3), (None, None, E2), (32.6, None, None), (31.2, None, None), (14.8, None, None)], [(0, 10, 19.7), (1, 20, 10), (3, 16, 10)], side=[0, 0, 1], square=[1], end='cap', regs=r([50.9, 35.8, 19.7], NN, 'N', 16, 6, 320) + r(19.7, NN, 'S', 16, 6, 320), plain=[0], bare=[[1, 18.2, 20.7]])   # (the toilets' exhaust dips under it)
duct(SE + ', by 907, west', TS, [(a, NN, 280.3), (None, None, E2), (65.0, None, None), (66.2, NN + .42, None), (72.6, None, None), (73.8, None, None), (85.7, None, None)], [(0, 10, 11.7), (1, 12, 10), (3, 16, 10), (5, 12, 10)], side=[0, 0, 1], square=[1], end='cap', regs=r([68.2, 83.9], NN, 'N', 16, 6, 320), plain=[0])

# ================================================================ south-west: VS S7-24 by column 1003
SW = 'VS-S5-4 core 14, B3, south-west'; e, m, el, w, d = low('VS-S5-4, core, bottom 14')
duct('VS-S5-4, core, bottom 14, B3', WH('VS-S5-4, core, bottom 14') + ': riser VS S7-24, its head', [(e, m, el), (None, None, 282.2)], [(0, w, d)], side=[1, 0, 0], end='cap')
duct(SW, TS + ' (50 x 12)', [(116.8, m - 9 * IN, EL), (None, 54.4, None), (122.2, 45.0, None), (None, 36.9, None)], [(0, 50, 12)], access=[(116.8, 59.0)])
a, b = parts(122.2, 50, 40.7, 8.7)
duct(SW + ', west', TS + ' (42, 36, 28 x 12)', [(a, 36.9, EL), (None, 33.75, None), (129.8, None, None), (131.8, 33.5, None), (142.0, None, None), (144.2, 33.2, None), (150.2, None, None)], [(0, 40.7, 12), (1, 42, 12), (3, 36, 12), (5, 28, 12)], swell=[1], plain=[0], shift=[2, 4], r=.4, regs=r(127.6, 33.75, 'NS', 20, 6, 380) + r(139.8, 33.5, 'NS', 20, 6, 380))
duct(SW + ', east', TS + ' (15 x 10)', [(b, 36.9, EL), (None, 32.75, None), (107.9, None, None)], [(0, 8.7, 12), (1, 15, 10)], swell=[1], plain=[0], r=.35, end='cap', regs=r(110.2, 32.75, 'NS', 20, 6, 380))
a, b = parts(33.2, 28, 17.7, 9.7)
# (P-A-6 rev 7 by column 1002: "el. +7'-7" bot. duct", between the beams: v2.21.4)
duct(SW + ', north', TS + ' (27 x 10; P-A-6 rev 7: "el. +7\'-7" bot. duct"; under the 281 slab)', [(150.2, a, EL), (151.72, None, None), (None, 36.5, None), (None, 39.5, 274 + 7 + 12 * IN), (None, 53.4, None), (152.17, 57.6, EL), (None, 59.9, None), (None, None, LOW), (None, 70.1, None), (160.5, None, None), (None, 73.8, None), (161.25, 76.6, LOW + 8.5 * IN), (None, 81.73, None), (None, None, 280.3)], [(0, 17.7, 12), (1, 27, 10), (11, 10, 27)], swell=[1], shift=[2, 4, 10], r=.3, square=[6, 7, 12], plain=[6, 11, 12])
duct(SW + ', west end', TS + ' (15 x 10)', [(150.2, b, EL), (150.72, b - .09, None), (151.7, None, None), (154.4, 32.75, None), (160.0, None, None)], [(0, 9.7, 12), (3, 15, 10)], shift=[0, 2], plain=[1], end='cap', regs=r(158.0, 32.75, 'NS', 20, 6, 380))
a, b = parts(81.73, 27, 9.7, 16.7)
duct(SW + ', by 901, east', TS + "; past the janitor's closet, a register for the corridor before F.E. 50", [(161.25, b, 280.3), (None, None, EL), (142.6, None, None), (141.2, None, None), (136.6, None, None), (135.4, None, None), (130.0, None, None), (None, 86.99, None), (125.8, None, None), (124.6, None, None), (119.2, None, None), (None, 94.3, None)],
     [(0, 16.7, 10), (1, 18, 10), (3, 15, 10), (5, 12, 10), (9, 10, 8)], side=[0, 0, 1], swell=[1], r=.35, end='cap', regs=r([156.4, 139.6], b, 'N', 20, 5, 280) + r(123.0, 86.99, 'N', 20, 5, 280), plain=[0], cut=[(160.8, 160.2, b + .82, b - .82, 280.75, 282.04)])
duct(SW + ', by 901, the corridor', 'the corridor before F.E. 50', [(119.2 - 5 * IN, 93.2, CORR), (117.578, None, None)], [(0, 12, 6)], end='grille', hang=False, cfm='12 x 6, 200 cfm')   # (the sheet has it at N 89'-4", over the storage's double door of A-A-13, which leaves no room for it: just north of the door)
duct(SW + ', by 901, west', TS, [(161.25, a, 280.3), (None, None, EL), (None, 84.54, None), (163.0, None, None), (164.0, None, None), (175.2, None, None), (176.4, None, None), (190.3, None, None)], [(0, 10, 9.7), (1, 10, 10), (4, 12, 10), (6, 8, 10)], side=[1, 0, 0], swell=[1], r=.15, end='cap', regs=r([172.2, 188.3], 84.54, 'N', 20, 5, 280), plain=[0, 1])

# ================================================================ the risers that go on
for n, sheet in (('ACS-S5-2', 'IS S7-1'), ('ACR-S5-2, return', 'RA S7-1'), ('VS-S5-6, bottom', 'VS S7-8'), ('VS-S5-6, top', 'VS S7-9'), ('ACS-S5-1, to the shaft by 502', 'IS S7-9'), ('ACS-S5-3', 'IS S7-13'), ('ACS-S5-5, by 507', 'IS S7-12'), ('ACS-S5-5, core, 18 part', 'IS S7-11'),
                 ('ACS-S5-5, east wall', 'IS S7-3'), ('ACR-S5-1, spill', 'RA S7-7'), ('ACS-S5-1, west', 'IS S7-8'), ('ACS-S5-5, by 1006', 'IS S7-15'), ('ACS-S5-1, core, top 20', 'IS S7-16'), ('ACS-S5-5, by 1007', 'IS S7-14'), ('VS-S5-8', 'VS S7-10'), ('ACS-S5-5, south', 'IS S7-7'),
                 ('ACR-S5-5, plaza', 'RA S7-6'), ('ACR-S5-5, core, top 12', 'RA S7-8'), ('ACR-S5-5, core, bottom 6', 'RA S7-9'), ('ACR-S5-1, core', 'RA S7-11'), ('ACR-S5-2, 25 x 13', 'RA S7-2')): riser(n, sheet, **({'plain': [0]} if n in ('VS-S5-6, bottom', 'VS-S5-6, top', 'ACR-S5-2, return', 'ACR-S5-2, 25 x 13') else {}))
riser('ACR-S5-3, return', 'RA S7-10', at=(34.58, 129.25)); riser('ACS-S5-2, 28 x 13', 'IS S7-2', at=(51.25, 195.96), y=(281.2, 283.0), plain=[2], cut=[(50.26, 50.06, 196.53, 195.39, 281.4, 284.01)])
# (to B2's openings: the one 6 1/2" east of B3's; the other 6" east, SCA-8's and SCA-10's "52'-5"", where A-A-12's shaft is at 52'-11": it jogs under the slab, 2" into the wall's head: ASSUMED)
e, m, el, w, d = low('ACR-S5-2, spill')
duct('ACR-S5-2, spill, B3', WH('ACR-S5-2, spill') + ': riser VS S7-4, west in the shaft and on up (68 x 20, 60 x 20)', [(e, m, el), (None, None, 278.6), (128.7, None, None), (None, None, UP)], [(0, 68, 20), (1, 42, 20), (2, 60, 20)], side=[1, 0, 0], swell=[1, 2], r=.3, end='cap'); through('VS S7-4', 128.7, m, 60, 20)
# TX S7-1: its two halves become one, to B2's opening; TX S7-1A with a register out of the janitor's closet
e, m, el, w, d = low('TX S7-1, north half'); T1 = 'TX S7-1, B3'; e2, m2, el2, w2, d2 = low('TX S7-1, south half'); XT, MT = 34.75, 66.05; a, b = parts(MT, 43, 26.7, 15.7)
duct('TX S7-1, north half, B3', 'toilet exhaust, into the one riser', [(e, m, el), (None, None, 275.7), (XT, a, 278.7), (None, None, 279.1)], [(0, w, d), (2, 20, 26.7)], side=[1, 0, 0], shift=[1], plain=[0, 2])
duct('TX S7-1, south half, B3', 'toilet exhaust, into the one riser', [(e2, m2, el2), (None, None, 275.7), (XT, b, 278.7), (None, None, 279.1)], [(0, w2, d2), (2, 20, 15.7)], side=[1, 0, 0], shift=[1], plain=[0, 2])
duct(T1, 'toilet exhaust: riser TX S7-1 (20 x 43), on up', [(XT, MT, 279.1), (None, None, UP)], [(0, 20, 43)], side=[1, 0, 0], end='cap'); through('TX S7-1', XT, MT, 20, 43)
riser('TX S7-1A', 'TX S7-1A', plain=[0])
duct("TX S7-1A, from the closet", "exhaust from the janitor's closet (type H, 10 x 10, 75 cfm)", [(125.4, 81.36, 280.6), (127.18 - 5 * IN, None, None)], [(0, 10, 10)], start='grille', hang=False, rim=1.0, plain=[0])

# ================================================================ out through the walls on this floor
def out(n, sheet, way, w, h, to=None, high=None, r_=.1):
    e, m, el, a, b = low(n); ew = way == 'W'; y = TOP - h * IN / 2; e2 = to or e
    P = [(e, m, el)]; S = [(0, b, a) if ew else (0, a, b)]; k = {}
    if abs(a - w) > .3 and not ew: P += [(None, None, el + .3), (e2, None, el + 1.4)]; S.append((2, w, b)); k['shift'] = [1]
    P.append((None, None, y)); j = len(P) - 1
    if abs(b - h) > .3 and not ew: S.append((j, w, h)); k.update(swell=[j], r=r_)
    else: k['square'] = [j]
    P.append((2 * C + OUTS, None, None) if ew else (None, 2 * C + OUTS, None)); duct(n + ', B3, out', f"{WH(n)}: {sheet}, out through the {dict(N='north', W='west')[way]} wall ({w} x {h}), F.D. and A.D.", P, S, side=[0, 0, 1] if ew else [1, 0, 0], plain=[0], **k)
out('E-S5-7', 'VS S7-2', 'N', 72, 60, to=148.3); out('E-S5-8, west half', 'VS S7-7', 'N', 76, 54, to=58.6); out('VS-S5-10, north, top 12', 'VS S7-22', 'W', 72, 14); out('VS-S5-10, north, top 10', 'VS S7-21', 'W', 65, 14)
# the south registers, type E with frame, 76 x 65 (sections 1 and 2): sills El 274'-2", the ducts' undersides 274'-2 1/4"; VS S7-18: 54 x 77, a register 54 x 46 below, 54 x 29 over it going on out
SILL = 274 + 2.25 * IN; FACE = lambda sheet: -2.172 if sheet == 'VS S7-17' or sheet == 'VS S7-18' else -1.75   # (the outer wall's outer face, A-A-13)
for n, sheet in (('VS-S5-9A, bottom, east half', 'VS S7-17'), ('VS-S5-9A, top, south half', 'VS S7-16'), ('VS-S5-9A, top, north half', 'VS S7-15'), ('VS-S5-9C, top, south half', 'VS S7-14'), ('VS-S5-9C, top, north half', 'VS S7-13'), ('VS-S5-9C, bottom, south half', 'VS S7-12'), ('VS-S5-9C, bottom, north half', 'VS S7-11')):
    e, m, el, w, d = low(n); duct(n + ', B3, out', f'{WH(n)}: {sheet}, out through the south wall, its end a type E register with frame, 76 x 65, behind it a multi-blade fire damper (M-A-10 rev 9, section 2)', [(e, m, el), (None, None, SILL + d * IN / 2), (None, FACE(sheet), None)], [(0, w, d)], side=[1, 0, 0], square=[1], end='grille', cfm='33,330 cfm', plain=[0], hang=False)
n = 'VS-S5-9A, bottom, west half'; e, m, el, w, d = low(n); H = 77 * IN
duct(n + ', B3, out', f'{WH(n)}: VS S7-18, to the south wall (54 x 77)', [(e, m, el), (None, None, SILL + H / 2), (None, -.9, None)], [(0, w, d), (1, 54, 77)], side=[1, 0, 0], swell=[1], r=.04, plain=[0, 1], hang=False, cut=[(e + 2.27, e + 2.1, 1.65, -.91, 274.1, 280.62)])
duct(n + ', B3, out, below', f'{WH(n)}: VS S7-18, out through the south wall, its end a type E register with frame, 54 x 46 (M-A-10 rev 9, section 1)', [(e, -.9, SILL + 23 * IN), (None, FACE('VS S7-18'), None)], [(0, 53.7, 46)], end='grille', cfm='16,665 cfm', plain=[0], hang=False, cut=[(e + 2.25, e + 2.1, -.89, FACE('VS S7-18'), 274.1, 278.1)])
duct(n + ', B3, out, above', f'{WH(n)}: VS S7-18, on out through the south wall (54 x 29)', [(e, -.9, SILL + H - 14.5 * IN), (None, -OUTS, None)], [(0, 53.7, 29)], plain=[0], hang=False, cut=[(e + 2.25, e + 2.1, -.89, -2.3, 278.1, 280.62)])

# ================================================================ the transfer fans' ducts
e, m, el, w, d = 11.0, 202.91, 275.2, 28, 56; FY, FN = 279.525, 190.0
duct('T-S2-2, B3', 'transfer air from fan T-S2-2 to the northeast garage, El 274 (28 x 56), down through the floor', [(11.0, FN + .82 * 40 * IN + .005, FY), (None, 193.4, None), (None, 195.4, 279.6), (None, m, None), (None, None, el)], [(0, 31.7, 42.1), (2, 28, 56)], start='flex', shift=[1], square=[3], access=[(11.0, 198.9)], plain=[0])
duct('T-S2-1, B3', 'transfer air to the east garage, El 279\'-3", from fan T-S2-1, down through the floor (20 x 36)', [(2.72, 107.1667, 280.5 - .82 * 20 * IN - .005), (None, None, 278.4), (None, None, 277.3), (None, None, 275.2)], [(0, 21.2, 28.8), (2, 20, 36)], side=[1, 0, 0], start='flex', shift=[1])
duct('transfer, 32 x 92, B3', 'transfer air from the north garage through the corner room to the east (32 x 92)', [(3.95, 203.6, 277.93), (None, 189.25, None), (-OUTS, None, None)], [(0, 32, 92), (1, 41, 92)], swell=[1], r=2.2, hang=False, access=[(3.95, 202.4, 'L')], cut=[(-1.2, -2.2, 189.25 + 41 * IN / 2 + .01, 189.25 - 41 * IN / 2 - .01, 274.07, 281.79)], bare=[[1, 3.9, 7]])   # (its door, M-A-10's dashed square, in its east side: it hangs to the floor)

# ================================================================ the toilets' exhaust (REOA 2002's toilets, on no mechanical sheet: ASSUMED): a register in each ceiling, along the east side to shaft S7-27, dipping under the 16 x 10
XE, NX = 35.25, 117.0; EX = 281.72
duct('TX S7-1, the toilets of B3', "exhaust from the two toilets (14 x 6; on no sheet: ASSUMED)", [(57.4, NX, EX), (XE, None, None), (None, 84.6, None), (None, 83.4, 280.85), (None, 79.0, None), (None, 77.8, EX), (None, MT + 21.5 * IN + .005, None)], [(0, 14, 6)], start='plain', shift=[2, 4], r=.4, square=[1], plain=[3], bare=[[0, .2, 1.8], [0, 11.6, 13.2]])
for n_, e_ in (("women's", 56.4), ("men's", 45.0)): duct(f'TX S7-1, the {n_} toilet, B3', f"exhaust from the {n_} toilet: its register in the ceiling (ASSUMED)", [(e_, NX, EX - 3 * IN), (None, None, 280.994)], [(0, 14, 8)], side=[1, 0, 0], end='grille', hang=False, cfm='14 x 8, 400 cfm')
# v2.22.3: B2's own ducts go on from their ends (tools/plans/b2_ducts.py): no blanks over its floor any more; VS S7-8, which turns there with all the room's height, ends in the slab
for d in L.out:
    if d.get('end') == 'cap' and abs(d['pts'][-1][1] + 302 - UP) < 1e-6:
        del d['end']
        if d['name'] == 'VS-S5-6, bottom, B3': d['pts'][-1][1] = round(283.7 - 302, 4)
if bad: print('**', *bad, sep='\n   ')
L.write(sys.argv[1] if len(sys.argv) > 1 else 'data/tower_a/b3_ducts.json', "M-A-10 rev 9 by tools/plans/b3_ducts.py; heights by its sections and notes, else ASSUMED under B2's steel")
