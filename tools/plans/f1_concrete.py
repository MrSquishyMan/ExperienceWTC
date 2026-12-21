"""Tower A, Floor 1 (the concourse, El 310'-0") concrete (v2.9.3): the slab over the Floor 1 framing, the beams' casings, the curbs, the band over the wall, the
escalator pit, the core's marble backings and conduit casings, the wall columns' casings: SCA-11 rev 3 (the core, 1/4"), SCA-12 rev 4 (the floor, 1/8"), Book 8's
sections at Floor 1 (8-AB4-14.1 - 14.5) and typical details (8-AB1-5 / 6, 8-AB3-2, 3, 4, 17, 18, 47.3).  B1's method (tools/plans/b1_concrete.py), every opening from
its own four strings.  The readings: docs/readings/f1_concrete.md.
  npx esbuild tools/plans/band_dump.ts --bundle --platform=node --format=esm --outfile=band_dump.mjs --loader:.json=json
  Q="$(python tools/plans/f1_concrete.py --query)" OUT=f1band.json node band_dump.mjs
usage: python tools/plans/f1_concrete.py f1band.json   -> data/tower_a/f1_concrete.json"""
import json, math, os, sys
from collections import Counter, defaultdict
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
IN = 1 / 12; REF = 103.583
def s_(ft, inch=0.0): return round(REF - (ft + inch / 12), 4)
FLOOR, TOP = 310.0, 309.5                                  # (+-0); the slab's top (-6") (SCA-11 / 12 note 1)
Z0_, M2, M25 = FLOOR, FLOOR - 2 * IN, FLOOR - 2.5 * IN     # the service rooms; "(-2)"; the 500 / 1000 lines' curbs "(-2 1/2)"
T5 = 5 * IN; UND = round(TOP - T5, 5)                      # 5" thick; its underside, 1/2" under the steel's top
FACE = 102.3754                                            # the spandrel's tower-side plate
PI_, PO_, CAV = 102.4588, 104.7082, 104.7915               # its cavity face; the plaza plate's cavity face and outer face
PLT, FLT = 309.25, 309.0                                   # the plates' tops; the inner flanges' tops
CC = 97.448                                                # the corner columns' outer faces along each wall
COVER, COVER_CORE, R = 2 * IN, 3 * IN, IN

QUERY = [[-70, -45, 70, 45, 306, 309.9, 'cols', '^col:core'], [-106, -106, 106, 106, 306, 309, 'inner', '^col:interior'], [-106, -106, 106, 106, 309, 309.45, 'wall', '^col:perimeter'],
         [-106, -106, 106, 106, 309.7, 317, 'up', '^col:perimeter:[0-9]+:pl'], [-106, -106, 106, 106, 318.5, 327, 'up2', '^col:upper:[0-9]+:pl']]
if len(sys.argv) > 1 and sys.argv[1] == '--query': print(json.dumps(QUERY)); sys.exit(0)
Q = json.load(open(sys.argv[1])); L = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'f1_framing.json'))); SH = L['shapes']
def boxes_of(name):
    g = {}
    for d in Q[name]:
        t = d['tag'].split(':')
        if t[-1] in ('fillet', 'weld', 'lug'): continue
        b = g.setdefault(t[2], [1e9, -1e9, 1e9, -1e9]); b[0] = min(b[0], d['lo'][0]); b[1] = max(b[1], d['hi'][0]); b[2] = min(b[2], d['lo'][2]); b[3] = max(b[3], d['hi'][2])
    return g
COL, INNER, WALLC, UP, UP2 = (boxes_of(n) for n in ('cols', 'inner', 'wall', 'up', 'up2'))
ms = L['members']; assert all(m['shape'] in SH for m in ms)
num = lambda m: m['no']
# ================================================================ which beams are cased
# SCA-12 draws the 8-AB1-5 casing (the dashed pairs) along these; the other beams outside the core are single lines: bare
FLOOR_CASED = {5312, 5313, 5314, 5315, 5316, 5317, 5322, 5323, 5631, 5632, 5933, 5949, 5950, 5951, 5952, 5956}
# SCA-11 note 6: the core's beams cased "unless otherwise shown": bare are "no conc. encasement to beams on this line" (the 24Is), the beams across the open shafts (single
# lines, RULES 132), and those under a narrow slab with a metal edge (8-AB3-3 A-A: 720, 630, 848, 849)
CORE_BARE = {1836, 1837, 1838, 1839, 1840, 1841, 1842, 1843, 1850, 1851, 718, 719, 727, 732, 733, 841, 850, 593, 736, 66, 67, 68, 720, 630, 848, 849}
CORE_CASED = {no for no in {num(m) for m in ms if num(m)} if no < 5000} - CORE_BARE
CASED = [i for i, m in enumerate(ms) if num(m) in FLOOR_CASED | CORE_CASED]; isc = set(CASED)
KEEP = {i: ms[i]['top'] + 2 * IN for i in CASED if num(ms[i]) in (625, 672, 646)}      # the dividers between two hoistways: cased to 2" over the steel (8-AB3-2.1 D-D), no floor on them
def dims(m): s = SH[m['shape']]; return s['d'] * IN, s['bf'] * IN
HZ = [abs(m['b'][0] - m['a'][0]) > abs(m['b'][1] - m['a'][1]) for m in ms]
LN = [(m['a'][1] if hz else m['a'][0]) for m, hz in zip(ms, HZ)]
CLASS_B = [307.625, 307.765, 307.972, 308.125, 308.29, 308.375, 308.458]       # the classes' steel bottoms (18", 16", 14", 12", 10", 9", 8")
def casing(m):
    d, bf = dims(m); b = m['top'] - d; cb = max((c for c in CLASS_B if c <= b + 0.02), default=b); core = num(m) < 5000
    return math.ceil(bf * 12 * 4 - 0.4) / 4 * IN + 2 * COVER, round(cb - (COVER_CORE if core else COVER), 4)
# ---- the faces the strings give (the casing stands on the opening's edge): (number, its line) -> the two faces
W95 = 9.5 * IN; FACES = {}
for f, i, e, sd in ((162, 3, s_(162, 8), 0), (151, 10, s_(151, 5), 1), (136, 0, s_(136, 5), 0), (125, 0, s_(124, 7), 1), (81, 7, s_(82, 0), 0), (71, 2, s_(70, 9), 1), (55, 4, s_(55, 9), 0), (44, 11, s_(44, 6), 1)):
    for no in (431, 1983): FACES[no, s_(f, i)] = (e, round(e + W95, 4)) if sd == 0 else (round(e - W95, 4), e)
for no in range(1824, 1830): FACES[no, s_(127, 2)] = (s_(127, 7.5), s_(126, 8.5))
for no in range(1830, 1836): FACES[no, s_(80, 0)] = (s_(80, 5.5), s_(79, 6.5))
for no in range(851, 857): FACES[no, s_(96, 1.5)] = (s_(96, 7.5), s_(95, 7.5))
for no in range(1818, 1824): FACES[no, s_(141, 8.25)] = (s_(142, 1), s_(141, 3.5))
for no in range(1812, 1818): FACES[no, s_(65, 5.75)] = (s_(65, 10.5), s_(65, 1))
FACES.update({(433, s_(117, .5)): (s_(117, 5), s_(116, 8)), (434, s_(106, 10)): (s_(107, 3), s_(106, 5)), (651, s_(106, 10)): (s_(107, 3), s_(106, 5)), (435, s_(100, 4)): (s_(100, 9), s_(99, 11)),
              (645, s_(100, 9.5)): (s_(101, 2), s_(100, 5)), (436, s_(89, 7)): (s_(90, 0), s_(89, 2)), (658, s_(89, 7)): (s_(90, 0), s_(89, 2)), (646, s_(117, 1)): (s_(117, 5), s_(116, 9)),
              (625, s_(143, 11)): (s_(144, 3), s_(143, 7)), (672, s_(143, 11)): (s_(144, 3), s_(143, 7)), (625, s_(63, 3)): (s_(63, 7), s_(62, 11)), (672, s_(63, 3)): (s_(63, 7), s_(62, 11)),
              (591, s_(116, 6.5)): (s_(116, 10), s_(116, 2)), (592, None): (s_(113, 1.5), s_(112, 7)), (730, None): (s_(99, 1), s_(98, 6.5))})
hit = lambda no, at, i: no == num(ms[i]) and (at is None or abs(at - LN[i]) < .02)
used = set(); BAND = [None] * len(ms); fixed = set()
for i in CASED:
    w, _ = casing(ms[i]); BAND[i] = (LN[i] - w / 2, LN[i] + w / 2)
    for (no, at), f in FACES.items():
        if hit(no, at, i): BAND[i] = f; used.add((no, at)); fixed.add(i)
print('faces not used:', [k for k in FACES if k not in used])
# ================================================================ the casings' runs and ends (B1's rules, v2.6.1 - v2.8.6)
ENDS = []
for i in CASED:
    k = 0 if HZ[i] else 1; lo = 'a' if ms[i]['a'][k] < ms[i]['b'][k] else 'b'
    for side, en in ((0, lo), (1, 'b' if lo == 'a' else 'a')):
        e = ms[i]['ends'][en]; to = e.get('to'); ENDS.append((i, side, ms[i][en][k], to, e.get('gi') if to == 'beam' else e.get('bi') if to == 'box' else e.get('id')))
def partner(i, side, c, to, id_):
    best = None
    for (j, sj, cj, tj, idj) in ENDS:
        if j == i or HZ[j] != HZ[i] or sj == side or abs(LN[j] - LN[i]) > 0.5: continue
        if to in ('beam', 'box') and tj == to and idj == id_: pass
        elif to in ('col', 'beside') and tj in ('col', 'beside') and idj == id_: pass
        elif to in ('free', 'splice') and tj == to and abs(cj - c) < 0.1: pass
        else: continue
        if best is None or abs(LN[j] - LN[i]) < abs(LN[best] - LN[i]): best = j
    return best
PART = {(i, sd): partner(i, sd, c, t, d) for i, sd, c, t, d in ENDS}
par = list(range(len(ms)))
def root(i):
    while par[i] != i: i = par[i]
    return i
for (i, sd), j in PART.items():
    if j is not None: par[root(i)] = root(j)
runs = defaultdict(list)
for i in CASED: runs[root(i)].append(i)
LIM = 3.5 * IN; NB = list(BAND); BOT = {i: casing(ms[i])[1] for i in CASED}
for g in runs.values():
    for i in g:
        BOT[i] = min(casing(ms[j])[1] for j in g if 0 <= casing(ms[i])[1] - casing(ms[j])[1] <= 2.01 * IN)
        l2 = min(BAND[j][0] for j in g if BAND[i][0] - BAND[j][0] <= LIM); h2 = max(BAND[j][1] for j in g if BAND[j][1] - BAND[i][1] <= LIM); NB[i] = (min(l2, BAND[i][0]), max(h2, BAND[i][1]))
BAND = [BAND[i] if i in fixed else NB[i] for i in range(len(ms))]
ALLC = {**COL, **INNER}
SPAN = [None] * len(ms); LOG = Counter()
for i in CASED: k = 0 if HZ[i] else 1; SPAN[i] = sorted((ms[i]['a'][k], ms[i]['b'][k]))
for (i, sd, c, to, id_) in ENDS:
    sg = 1 if sd else -1; far = lambda j: BAND[j][1] if sd else BAND[j][0]
    if to in ('beam', 'box'):
        if to == 'beam' and id_ in isc: v = far(id_); LOG['to the girder casing\'s far face'] += 1
        elif num(ms[id_]) == 5965: SPAN[i][sd] = round(2 * LN[id_] - s_(19, 6), 4); LOG['to the pit\'s casing'] += 1; continue
        else: v = LN[id_]; LOG['to the bare girder\'s web'] += 1
    elif to in ('free', 'splice'): v = c; LOG['butt splice'] += 1
    else:
        C_ = ALLC.get(str(id_)); k = 0 if HZ[i] else 2; cross = [j for (j, sj, cj, tj, idj) in ENDS if HZ[j] != HZ[i] and tj in ('col', 'beside') and idj == id_]
        if C_ is None: v = sg * FACE; LOG['to the wall'] += 1
        elif PART[i, sd] is not None and BOT[i] < BOT[PART[i, sd]] - 1e-3:
            cr = [far(j) for j in cross if BOT[j] > BOT[i] + 1e-3]; v = max(cr, key=lambda q: q * sg) if cr else C_[k + 1] if sd else C_[k]; LOG['the deeper in line, past the column'] += 1
        elif PART[i, sd] is not None: v = (C_[k] + C_[k + 1]) / 2 + sg * IN; LOG['meets the member in line'] += 1
        else:
            cr = [j for j in cross if (far(j) - c) * sg > -1e-6 and min(SPAN[j]) - 1.5 < BAND[i][1] and max(SPAN[j]) + 1.5 > BAND[i][0]]
            if cr: v = max((far(j) for j in cr), key=lambda q: q * sg); LOG['a closed corner'] += 1
            elif to == 'beside': v = (C_[k + 1] if sd else C_[k]) + (sg * COVER if num(ms[i]) in (1844, 1849) else 0); LOG['the column\'s far face'] += 1          # (the outer lines' ends: 2" over the steel, which ends on the column's face)
            else: v = C_[k] if sd else C_[k + 1]; LOG['the column\'s face'] += 1
    SPAN[i][sd] = max(v, c) if sd else min(v, c)
print('casing ends:', dict(LOG))

# ================================================================ the openings: x0, x1 (E strings), z0, z1 (S strings)
OPEN = []
def O(w, e, n, s, what): OPEN.append(tuple(v if isinstance(v, float) else s_(*v) for v in (w, e, n, s)) + (what,))
for (w, e, wt) in (((169, 11), (107, 3), '"169\'-11"" - "107\'-3""'), ((99, 11), (37, 3), '"99\'-11"" - "37\'-3""')):
    O(w, e, (141, 3.5), (127, 7.5), f'SCA-11: the express elevators\' shaft, {wt}, "141\'-3 1/2"" - "127\'-7 1/2""'); O(w, e, (79, 6.5), (65, 10.5), f'SCA-11: the express elevators\' shaft, {wt}, "79\'-6 1/2"" - "65\'-10 1/2""')
for w, e, wt in (((169, 11), (162, 8), '"169\'-11"" - "162\'-8""'), ((151, 5), (136, 5), '"151\'-5"" - "136\'-5"", the divider at "143\'-7"" cased'), ((124, 7), (117, 5), '"124\'-7"" - "117\'-5""'),
                 ((89, 2), (82, 0), '"89\'-2"" - "82\'-0""'), ((70, 9), (55, 9), '"70\'-9"" - "55\'-9"", the divider at "62\'-11"" cased'), ((44, 6), (37, 3), '"44\'-6"" - "37\'-3""')):
    O(w, e, (126, 8.5), (96, 7.5), f'SCA-11: the local elevators\' hoistway {wt}, "126\'-8 1/2"" - "96\'-7 1/2""')
O((117, 5), (107, 3), (116, 2), (97, 1), 'SCA-11: FE 50\'s hoistway, "116\'-8"" - "107\'-3"", "116\'-2"" - "97\'-1""')
O((99, 11), (90, 0), (126, 8.5), (113, 1.5), 'SCA-11: the opening "99\'-11"" - "90\'-0"", "126\'-8 1/2"" - "113\'-1 1/2""')
O((106, 6), (100, 8), (141, 3.5), (138, 5.5), 'SCA-11: the opening between 504 and 505, "106\'-6"" - "100\'-8"", "141\'-3 1/2"" - "138\'-5 1/2""')
O((102, 1), (100, 8), (129, 2), (127, 7.5), 'SCA-11: the opening by 605, "102\'-1"" - "100\'-8"", "129\'-2"" - "127\'-7 1/2""')
O((106, 6), (100, 8), (72, 8.5), (65, 10.5), 'SCA-11: the opening between 1004 and 1005, "106\'-6"" - "100\'-8"", "72\'-8 1/2"" - "65\'-10 1/2""')
O((100, 5), (99, 1), (103, 6.5), (101, 5), 'SCA-11: the opening by 705, "100\'-5"" - "99\'-1"", "103\'-6 1/2"" - "101\'-5""')
O((100, 5), (99, 9), (101, 5), (99, 6), 'SCA-11: the opening by 804, "100\'-5"" - "99\'-9"", "101\'-5"" to 5" off the column (scaled)')
O((92, 2), (90, 0), (101, 3.5), (96, 11.5), 'SCA-11: the shaft by 805, "92\'-2"" - "90\'-0"", "101\'-3 1/2"" - "96\'-11 1/2""')
for a, b, t in (((141, 3.5), (134, 3), '"141\'-3 1/2"" - "134\'-3""'), ((132, 11), (131, 3.125), '"132\'-11"" - "131\'-3""'), ((126, 5), (114, 3), '"126\'-5"" - "114\'-3""'), ((112, 11), (109, 11), '"112\'-11"" - "109\'-11""'),
                ((106, 5), (96, 7.5), '"106\'-5"" - "96\'-7 1/2""'), ((79, 6.5), (74, 3), '"79\'-6 1/2"" - "74\'-3""'), ((72, 11), (65, 10.5), '"72\'-11"" - "65\'-10 1/2""')):
    O((172, 2), (170, 10), a, b, f'SCA-11: the slot west of the core, 1\'-4" wide from "170\'-10"", {t}')
for a, b, t in (((75, 11), (74, 3), '"75\'-11"" - "74\'-3""'), ((72, 11), (68, 9), '"72\'-11"" - "68\'-9""')): O((36, 4), (35, 0), a, b, f'SCA-11 / 12: the slot east of the core, "36\'-4"" - "35\'-0"", {t}')
Z5288 = s_(95, 8.75); PX0, PX1, PZ0 = s_(28, 2), s_(19, 6), s_(109, 5.5)
O(PX0, PX1, PZ0, Z5288, 'SCA-12: the escalators\' pit, "28\'-2"" - "19\'-6"", "109\'-5 1/2"" to the south 5288 (its floor at (-4\'-0"): 8-AB4-14.1 A-A)')
SLOTE = round(-REF + 1 + 11.5 * IN, 4)                     # 8-AB4-14.4 G-G: the slab's edge 1'-11 1/2" off the column line at its bottom, 1'-9 1/2" at its top
g_ = 'SCA-12: the opening along the west wall, between the spandrel and the slab (8-AB4-14.4 G-G), '
SLOTS = [(s_(198, 9), s_(195, 7), '3\'-2" from "198\'-9""'), (s_(11, 7), s_(8, 5), '3\'-2" to "8\'-5""')]
for z in (-90, -80, -70, -60, -50, -40, 20, 30, 40, 50, 60, 70, 80): SLOTS.append((z + 22 * IN, z + 98 * IN, '6\'-4", 1\'-10" off the columns\' lines'))
for z, d in ((-30, 1), (-10, 1), (10, -1)): SLOTS.append((*sorted((z + d * 22 * IN, z + d * 74 * IN)), '4\'-4" from 1\'-10" off the column\'s line, to 6" off the beam beside it'))
for a, b, t in SLOTS: O(-FACE, SLOTE, round(a, 4), round(b, 4), g_ + t)
# the curved ones round the revolving doors: a rectangle left out of the raster, its concrete put back as polygons
RI, RO, XCN = 3 + 6.5 * IN, 4 + 2.5 * IN, s_(203, 2.5); ARC = []
for zc, t in ((s_(118, 7), '"118\'-7""'), (s_(88, 7), '"88\'-7""')):
    for sg in (-1, 1): ARC.append((-FACE, round(XCN + 3.0, 4), *sorted((round(zc + sg * 2.4, 4), round(zc + sg * 4.25, 4))), zc, sg, f'SCA-12: the curved opening round the revolving door at "203\'-2 1/2"", {t}: 8" wide, radius 3\'-6 1/2", to 45 degrees past the middle'))

# ================================================================ the levels: (x0, x1, z0, z1, top, thickness inches, what), painted in order
E0, E1, X9 = s_(107, 3), s_(99, 11), s_(90, 0); LEV = []
H = 'SCA-11, 8-AB3-4.4 H-H: the high slab as deep as the low one for 1\'-6" beside the step'
def lev(x0, x1, z0, z1, top, t, what): LEV.append((x0, x1, z0, z1, top, t, what))
ZN, ZS, Z27, Z96, Z80 = s_(146, 2.5), s_(60, 11.5), s_(127, 0), s_(96, 5.5), s_(80, 1.5)
lev(E0, E1, ZN, Z27, M2, 5, 'SCA-11 "(-2)": the floor between 504 / 604 and 505 / 605, El 309\'-10"'); lev(E0, E1, ZN, ZN + 1.5, M2, 9, H)
lev(E0, E1, Z27, Z96, Z0_, 5, 'SCA-11 "(+-0)": the corridor between 434 and 435, El 310\'-0"'); lev(s_(117, 5), E0, s_(127, 7.5), s_(116, 2), Z0_, 5, 'SCA-11 "(+-0)": the room between 433 and 434, El 310\'-0"')
lev(E1, X9, s_(113, 1.5), Z96, Z0_, 5, 'SCA-11 "(+-0)": the rooms round 705 and 804, El 310\'-0"'); lev(E0, X9, Z96 - 1.5, Z96, Z0_, 11, H)
lev(E0, E1, Z80, ZS, Z0_, 5, 'SCA-11 "(+-0)": the floor between 904 / 1004 and 905 / 1005, El 310\'-0"'); lev(E0, E1, Z80, Z80 + 1.5, Z0_, 11, H); lev(E0, E1, ZS - 1.5, ZS, Z0_, 11, H)
c2 = 'SCA-11 "(-2)", 8-AB3-2.2 J-J: the curb at the hoistway\'s sill, '
lev(s_(117, 5), E0, s_(127, 7.5), s_(126, 11.5), M2, 9, c2 + '8" from "127\'-7 1/2""'); lev(s_(116, 8), E0, s_(116, 10), s_(116, 2), M2, 9, c2 + '8" to "116\'-2""')
lev(s_(116, 9), E0, s_(97, 1), s_(97, 1) + 8.5 * IN, M2, 9, c2 + '8 1/2" from "97\'-1""')
for x0, x1 in ((COL['903'][1], COL['904'][1]), (COL['905'][0], COL['906'][0])): lev(x0, x1, s_(79, 6.5) - 8.5 * IN, s_(79, 6.5), M2, 9, c2 + '8 1/2" from "79\'-6 1/2""')
for (f, i), sd in (((162, 8), 1), ((151, 5), -1), ((136, 5), 1), ((124, 7), -1), ((82, 0), 1), ((70, 9), -1), ((55, 9), 1), ((44, 6), -1)):
    x = s_(f, i); x0, x1 = sorted((x, round(x + sd * 9 * IN, 4))); lev(x0, x1, s_(126, 8.5), s_(96, 7.5), M2, 9, f'SCA-11 "9" curb" "(-2)": along the local hoistway\'s edge "{f}\'-{i}""')
k5 = 'SCA-11 "9" curb" "El (-2 1/2)": along the express shaft\'s edge '
for x0, x1 in ((s_(169, 11) - 4.5 * IN, E0), (E1, s_(37, 3) + 4.5 * IN)):
    lev(x0, x1, s_(141, 3.5) - 9 * IN, s_(141, 3.5), M25, 8.5, k5 + '"141\'-3 1/2"", its end 4 1/2" past the shaft'); lev(x0, x1, s_(65, 10.5), s_(65, 10.5) + 9 * IN, M25, 8.5, k5 + '"65\'-10 1/2"", its end 4 1/2" past the shaft')

# ================================================================ the raster (1", every edge of a drawing on a line of its own)
UN, US_ = 199.907 - 1.25 * 2 ** .5, 199.907                # the corners: |x| + |z| of the slab's edge at 101 / 459 and 359 / 401 (J-J: 1'-3" off the plate), and of the plates' tower faces
UP_ = US_ + .1179                                          # ... and of their plaza faces
CQN, CQS = round(UN - FACE, 4), round(US_ - FACE, 4)
TX, TZ = [-FACE, FACE, -CQN, CQS, -CQS], [-FACE, FACE, -CQN, CQN, -CQS, CQS]
for r in list(COL.values()) + list(INNER.values()): TX += r[:2]; TZ += r[2:]
for i in CASED: (TZ if HZ[i] else TX).extend(BAND[i]); (TX if HZ[i] else TZ).extend(SPAN[i])
for o in OPEN + LEV + ARC: TX += o[:2]; TZ += o[2:4]
# what stands up through the slab's own top: the concrete stops under it (v2.5.11: no two faces in one plane)
def top_at(x, z):
    t = TOP
    for l in LEV:
        if l[0] < x < l[1] and l[2] < z < l[3]: t = l[4]
    return t
FOOT = []
for p in L['conn_parts']:
    t = top_at((p['lo'][0] + p['hi'][0]) / 2, (p['lo'][2] + p['hi'][2]) / 2)
    if p['hi'][1] > t - 1e-3 and p['lo'][1] < t - 1e-3: FOOT.append((p['lo'][0], p['hi'][0], p['lo'][2], p['hi'][2], p['lo'][1]))
for m, hz in zip(ms, HZ):                                  # the pipe anchor's channels, level with the (-2) floor: their top flanges show in it
    if num(m) is None and m.get('kind') == 'chan':
        s = SH[m['shape']]; k = 0 if hz else 1; u = sorted((m['a'][k], m['b'][k])); c = m['a'][1 - k]; v = (c - s['bf'] / 24, c + s['bf'] / 24); b_k = c + m['back'] * s['bf'] / 24; (TZ if hz else TX).extend((b_k, b_k - m['back'] * s['tw'] * IN)); e = m['top'] - s['tf'] * IN; FOOT.append((*u, *v, e) if hz else (*v, *u, e))
print('parts up through the floor:', len(FOOT))
for f in FOOT: TX += f[:2]; TZ += f[2:4]
def grid(T, b):
    t2 = []
    for v in sorted(v for v in T if -b - 1e-6 <= v <= b + 1e-6):
        if not t2 or v - t2[-1] > .05 * IN: t2.append(v)
    a2 = np.array(t2); u = np.arange(-b, b + R / 2, R); keep = [v for v in u if np.min(np.abs(a2 - v)) > .5 * IN]
    return np.array(sorted(keep + t2))
GX, GZ = grid(TX, FACE), grid(TZ, FACE); NX, NZ = len(GX) - 1, len(GZ) - 1
ix = lambda x: int(np.abs(GX - x).argmin()); iz = lambda z: int(np.abs(GZ - z).argmin()); fx = lambda i: float(GX[i]); fz = lambda j: float(GZ[j])
sl = lambda x0, x1, z0, z1: (slice(iz(z0), iz(z1)), slice(ix(x0), ix(x1)))
colm = np.zeros((NZ, NX), bool); colc = colm.copy()
for r in COL.values(): colm[sl(*r)] = True
for r in list(COL.values()) + list(INNER.values()): colc[sl(*r)] = True      # (the interior columns end under the slab)
mem = np.full((NZ, NX), -1, np.int32); order = sorted(CASED, key=lambda i: (BOT[i], i))
for i in order:
    q = sl(*SPAN[i], *BAND[i]) if HZ[i] else sl(*BAND[i], *SPAN[i]); free = (mem[q] < 0) & ~colc[q]; mem[q][free] = i
for i in KEEP:                                             # the dividers run whole through their hoistways, the row's deeper casings stopping at the opening
    q = sl(*BAND[i], *SPAN[i]); free = ~colc[q]
    for o in OPEN:
        if o[0] < LN[i] < o[1] and o[2] < ms[i]['a'][1] + 25 and o[3] > SPAN[i][0]: op_ = np.zeros((NZ, NX), bool); op_[sl(*o[:4])] = True; mem[q][free & op_[q]] = i
# a slot of 4" or less between a casing running past a column and the column's face is filled (it could not be formed)
CX, CZ = (GX[:-1] + GX[1:]) / 2, (GZ[:-1] + GZ[1:]) / 2
for (x0, x1, z0, z1) in COL.values():
    i0, i1, j0, j1 = ix(x0), ix(x1), iz(z0), iz(z1)
    for ax, at, dr in ((0, i0 - 1, -1), (0, i1, 1), (1, j0 - 1, -1), (1, j1, 1)):
        for t in (range(j0, j1) if ax == 0 else range(i0 - 1, i1 + 1)):          # (an inch past the column's corners: a seat as wide as the column stays inside)
            q, cells = at, []
            while 0 <= q < (NX if ax == 0 else NZ):
                cen = CX[q] if ax == 0 else CZ[q]; face = (x0 if dr < 0 else x1) if ax == 0 else (z0 if dr < 0 else z1); c = (t, q) if ax == 0 else (q, t)
                if abs(cen - face) > 4 * IN or colc[c]: break
                if mem[c] >= 0:
                    if HZ[mem[c]] == bool(ax):
                        for c2 in cells: mem[c2] = mem[c]
                    break
                cells.append(c); q += dr
OPENM = np.zeros((NZ, NX), bool)
for o in OPEN + ARC: OPENM[sl(*o[:4])] = True
for (x0, x1, z0, z1) in COL.values():                      # an opening's sliver of 4" or less between a column's end and the next concrete is cast (it could not be formed)
    for a, b, at, dr in ((ix(x0), ix(x1), iz(z0) - 1, -1), (ix(x0), ix(x1), iz(z1), 1)):
        j = at
        while OPENM[j, a:b].all() and abs(CZ[j] - (z0 if dr < 0 else z1)) < 4 * IN: j += dr
        if j != at and not OPENM[j, a:b].any() and not colm[j, a:b].any(): r_ = slice(min(at, j - dr), max(at, j - dr) + 1); OPENM[r_, a - 1:b + 1] = False
WEBM = np.zeros((NZ, NX), bool)                            # the pipe anchor's channels stand in the floor's edges: their webs are the form, no concrete in them
for m, hz in zip(ms, HZ):
    if num(m) is None and m.get('kind') == 'chan':
        s = SH[m['shape']]; k = 0 if hz else 1; u = sorted((m['a'][k], m['b'][k])); bk = m['a'][1 - k] + m['back'] * s['bf'] / 24; v = sorted((bk, bk - m['back'] * s['tw'] * IN)); WEBM[sl(*u, *v) if hz else sl(*v, *u)] = True
CRN = np.zeros((NZ, NX), bool)                             # the corner squares: triangles, as polygons
for sx in (-1, 1):
    for sz in (-1, 1): c = CQN if sx < 0 else CQS; CRN[sl(*sorted((sx * c, sx * FACE)), *sorted((sz * c, sz * FACE)))] = True
TOPC = np.full((NZ, NX), TOP); UNC = np.full((NZ, NX), UND); SRC = np.full((NZ, NX), -1, np.int16)
for n, (x0, x1, z0, z1, top, t, _) in enumerate(LEV): q = sl(x0, x1, z0, z1); TOPC[q] = top; UNC[q] = round(top - t * IN, 5); SRC[q] = n
FT = TOPC.copy()
for (x0, x1, z0, z1, b) in FOOT: q = sl(x0, x1, z0, z1); FT[q] = np.minimum(FT[q], round(b, 5))
def rects(mask):
    out, open_ = [], {}
    for j in range(mask.shape[0] + 1):
        runs_ = set()
        if j < mask.shape[0]: dv = np.diff(np.r_[False, mask[j], False].astype(np.int8)); runs_ = set(zip(np.where(dv == 1)[0].tolist(), np.where(dv == -1)[0].tolist()))
        for r in list(open_):
            if r not in runs_: out.append((r[0], open_.pop(r), r[1], j))
        for r in runs_:
            if r not in open_: open_[r] = j
    return out
slabm = ~colm & ~OPENM & ~CRN & ~WEBM; slabs, casings = [], []
for n in sorted(set(SRC[slabm].tolist())):
    a = slabm & (SRC == n)
    for tc in sorted(set(FT[a].tolist())):
        for u in sorted(set(UNC[a & (FT == tc)].tolist())):
            if tc - u < 1e-3: continue
            for i0, j0, i1, j1 in rects(a & (FT == tc) & (UNC == u)):
                slabs.append(dict(x0=round(fx(i0), 4), z0=round(fz(j0), 4), x1=round(fx(i1), 4), z1=round(fz(j1), 4), top=round(tc, 5), t=round(tc - u, 5), **({'src': LEV[n][6]} if n >= 0 else {})))
for i in order:
    m = ms[i]; cm = (mem == i) & ~colc & ~WEBM; ceil = UNC.copy()
    if i in KEEP: ceil = np.where(OPENM, round(KEEP[i], 4), ceil)
    else: cm &= ~OPENM
    for c in sorted(set(ceil[cm].tolist())):
        if c - BOT[i] < 1e-3: continue
        for i0, j0, i1, j1 in rects(cm & (ceil == c)):
            casings.append(dict(x0=round(fx(i0), 4), z0=round(fz(j0), 4), x1=round(fx(i1), 4), z1=round(fz(j1), 4), bot=round(BOT[i], 4), top=round(c, 4), no=num(m), shape=m['shape'], cov=COVER_CORE if num(m) < 5000 else COVER))

# ================================================================ polygons, the band, the corners
boxes, polys, prisms = [], [], []
def pb(x0, x1, z0, z1, bot, top, tag, src, mat='concrete', holes=()):
    P = [(min(x0, x1), max(x0, x1), min(z0, z1), max(z0, z1))]
    for h in holes:
        N = []
        for a in P:
            b = (max(a[0], h[0]), min(a[1], h[1]), max(a[2], h[2]), min(a[3], h[3]))
            if b[1] - b[0] < 1e-4 or b[3] - b[2] < 1e-4: N.append(a); continue
            N += [q for q in ((a[0], a[1], a[2], b[2]), (a[0], a[1], b[3], a[3]), (a[0], b[0], b[2], b[3]), (b[1], a[1], b[2], b[3])) if q[1] - q[0] > 2e-3 and q[3] - q[2] > 2e-3]
        P = N
    for a in P: boxes.append(dict(x0=round(a[0], 4), x1=round(a[1], 4), z0=round(a[2], 4), z1=round(a[3], 4), bot=round(bot, 4), top=round(top, 4), tag=tag, mat=mat, src=src))
def poly(pts, bot, top, src, tag='slab'): polys.append(dict(pts=[[round(a, 4), round(b, 4)] for a, b in pts], bot=round(bot, 4), top=round(top, 4), tag=tag, src=src))
# the curved openings' concrete: slices along x between the rectangle's edges and the arcs
for (x0, x1, z0, z1, zc, sg, what) in ARC:
    q = math.sqrt(.5); xie, xoe = RI * q, RO * q; w0 = x0 - XCN
    xs = sorted({w0, x1 - XCN, 0., xie, xoe, *[w0 * k / 10 for k in range(1, 10)], *[xie * k / 8 for k in range(1, 8)]})
    up = lambda x: math.sqrt(max(0., RO * RO - x * x)); lo = lambda x: math.sqrt(max(0., RI * RI - x * x)) if x <= xie + 1e-9 else x         # (past the inner arc's end the opening's end, a radius at 45 degrees)
    zi, zo = sorted((sg * (z0 - zc), sg * (z1 - zc)))
    quad = lambda a, b, za, zb, zc_, zd: [(XCN + a, zc + sg * za), (XCN + b, zc + sg * zb), (XCN + b, zc + sg * zc_), (XCN + a, zc + sg * zd)]
    for a, b in zip(xs, xs[1:]):
        if b - a < 1e-6: continue
        if (a + b) / 2 > xoe: poly(quad(a, b, zi, zi, zo, zo), UND, TOP, what + '; the slab beside it'); continue
        poly(quad(a, b, up(a), up(b), zo, zo), UND, TOP, what + '; the slab outside it')
        if min(lo(a), lo(b)) > zi + 1e-6: poly(quad(a, b, zi, zi, lo(b), lo(a)), UND, TOP, what + '; the slab inside it')
# the straight ones' bevelled edge: 1'-9 1/2" off the column line at the top
for a, b, t in SLOTS: prisms.append(dict(pts=[[SLOTE, round(UND, 4)], [SLOTE, TOP], [round(SLOTE - 2 * IN, 4), TOP]], z0=round(a, 4), z1=round(b, 4), tag='slab', mat='slab', src='8-AB4-14.4 G-G: the slab\'s edge at the opening along the west wall, sloped back 2" under its top'))
# the corners: the slab to the chamfer's plate (north-east, south-east), or 1'-3" short of it (J-J) with the two beams' casings on to their columns
for sx, sz, no1, no2 in ((-1, -1, 5314, 5632), (-1, 1, 5314, 5631), (1, -1, 0, 0), (1, 1, 0, 0)):
    c = CQN if sx < 0 else CQS
    poly([(sx * c, sz * c), (sx * FACE, sz * c), (sx * c, sz * FACE)], UND, TOP, 'SCA-12, 8-AB4-14.5 J-J: the slab stops 1\'-3" from the corner\'s spandrel plate' if sx < 0 else 'SCA-12: the slab to the corner\'s spandrel plate')
    if sx > 0:
        t = 'SCA-12: the slab to the corner\'s spandrel plate, beside its columns'
        poly([(sx * CC, sz * FACE), (sx * c, sz * FACE), (sx * CC, sz * (US_ - CC))], UND, TOP, t); poly([(sx * FACE, sz * CC), (sx * FACE, sz * c), (sx * (US_ - CC), sz * CC)], UND, TOP, t)
        poly([(sx * CC, sz * (US_ - CC)), (sx * (US_ - CC), sz * CC), (sx * (UP_ - CC), sz * CC), (sx * CC, sz * (UP_ - CC))], PLT, TOP, 'SCA-12: the slab on over the corner\'s spandrel plate', 'band')
    for no, hz in ((no1, True), (no2, False)):
        if not no: continue
        i = min((i for i in CASED if num(ms[i]) == no and HZ[i] == hz), key=lambda i: abs(LN[i] - (sz if hz else sx) * 96.667)); b0, b1 = sorted(abs(v) for v in BAND[i])
        q = [(UN - b0, b0), (FACE, b0), (FACE, b1), (UN - b1, b1)]
        poly([(sx * a, sz * b) if hz else (sx * b, sz * a) for a, b in q], UND, TOP, f'SCA-12: {no}\'s casing up to the slab\'s top, across the open corner to its column')
# the band over the wall (8-AB4-14.2 C-C, 14.3 F-F, 14.4 G-G / H-H)
WH = [tuple(b) for b in WALLC.values()]; END = 95.886
bs = '8-AB4-14.2 C-C: the slab over the spandrel, solid between its plates down on their inner flanges, to the plaza plate (0" past it, "where not otherwise shown")'
def along(wall, u0, u1, v0, v1, bot, top, tag, src, mat='slab'):
    """a strip along a wall: u along it, v the distance out from the tower's centre"""
    s = -1 if wall in 'NW' else 1
    if wall in 'NS': pb(u0, u1, s * v0, s * v1, bot, top, tag, src, mat, WH)
    else: pb(s * v0, s * v1, u0, u1, bot, top, tag, src, mat, WH)
for w in 'NSE': along(w, -END, END, FACE, PI_, PLT, TOP, 'band', bs)
for w in 'NSEW': along(w, -END, END, PI_, PO_, FLT, TOP, 'band', bs if w != 'W' else '8-AB4-14.4 G-G / H-H: the band over the west wall, solid between the spandrel\'s plates (its 2\'-7" plaza part is the below-grade contract\'s)')
z = -END                                                   # the west: over the tower-side plate only where the slab runs on (H-H)
for a, b, _ in sorted(SLOTS) + [(END, END, '')]:
    if a - z > 1e-4: along('W', z, a, FACE, PI_, PLT, TOP, 'band', '8-AB4-14.4 H-H: the slab on over the west wall\'s spandrel')
    z = b
ff = '8-AB4-14.3 F-F: the band\'s lip, 6" past the spandrel, 8" deep'
for w, x1, t in (('N', -55.1, ', from 101 to 4\'-10" past 112 (scaled)'), ('S', -39.4, ', from 359 to 342 (scaled)')):
    along(w, -END, x1, PO_, CAV, PLT, TOP, 'band', ff + t); along(w, -END, x1, CAV, REF + 19.5 * IN, TOP - 8 * IN, TOP, 'band', ff + t)
# J-J's curbs, their top 6" over El 310
cj = '8-AB4-14.5 J-J, SCA-12 "Curb El (+6)": the curb 10" wide, its top 6" over El 310'; UC = US_ + 10 * IN * 2 ** .5
cham = lambda sz, a, b: [(-CC, sz * (a - CC)), (-(a - CC), sz * CC), (-(b - CC), sz * CC), (-CC, sz * (b - CC))]
for sz in (-1, 1):
    poly(cham(sz, US_, UP_), PLT, FLOOR + .5, cj + ', over the corner\'s spandrel plate', 'curb')
    poly(cham(sz, UP_, UC), 309.1667, FLOOR + .5, cj + ', on the plate\'s plaza-side flange (down to the plaza\'s own slab, not built)', 'curb')
    along('N' if sz < 0 else 'S', -END, -91.3333, REF, REF + 10 * IN, TOP, FLOOR + .5, 'curb', cj + (', between 101 and 103' if sz < 0 else ', between 359 and 357') + ', from the columns\' line out')

# ================================================================ the escalators' pit (8-AB4-14.1 A-A, B-B)
idx = lambda n: next(i for i, m in enumerate(ms) if num(m) == n)
i66, i65, i64, i88 = idx(5966), idx(5965), idx(5964), idx(5288); PF = FLOOR - 4.0; PB = round(PF - T5, 4); z63 = LN[idx(5963)]; ps = '8-AB4-14.1 A-A, SCA-12: the escalators\' pit: '
Wx = (round(2 * LN[i66] - PX0, 4), PX0); Ex = (PX1, round(2 * LN[i65] - PX1, 4)); Nz = (round(2 * s_(109, 11) - PZ0, 4), PZ0); Sz = (s_(93, 5.5), round(2 * LN[i64] - s_(93, 5.5), 4))
for (a, b), i in ((Wx, i66), (Ex, i65)):
    pb(a, b, Nz[0], Sz[1], PB, UND, 'pit', ps + f'{num(ms[i])}\'s casing, 2" each side, down round the pit to its floor'); pb(a, b, z63, Nz[0], round(ms[i]['top'] - dims(ms[i])[0] - COVER, 4), UND, 'pit', f'SCA-12: casing of {ms[i]["shape"]} {num(ms[i])} beyond the pit, 2" round the steel')
pb(PX0, PX1, *Nz, PB, UND, 'pit', ps + 'the north 5288\'s casing down to the floor'); pb(PX0, PX1, *Sz, PB, UND, 'pit', ps + '5964\'s casing down to the floor')
pb(PX0, PX1, PZ0, Sz[0], PB, PF, 'pit', ps + 'its floor, 5" at (-4\'-0")', 'slab')
d88, b88 = dims(ms[i88]); t88 = ms[i88]['top']; so = round(t88 - d88 - COVER, 4)
bb = '8-AB4-14.1 B-B: the south 5288, cased round its lower part, 2" under it, a ledge 8" under its top on the pit\'s side; the beam stands up through the slab'
pb(PX0, PX1, Z5288 - b88 / 2 - 1.5 * IN, Z5288, so, round(t88 - 8 * IN, 4), 'pit', bb); pb(PX0, PX1, Z5288, Z5288 + b88 / 2 + COVER, so, UND, 'pit', bb)

# ================================================================ the core's concrete walls (8-AB3-17, 18)
WT = 328 + 10 * IN; IS = round(BOT[idx(1820)], 4)          # the walls' joint at El 328'-10"; the inner lines' soffit
OUTER = lambda s: next(BAND[k] for k in CASED if HZ[k] and 1844 <= num(ms[k]) <= 1849 and LN[k] * s > 0)      # the outer line's casing, north (s = -1) or south
mb = '8-AB3-17.1 / 17.2 B-B, D-D: the concrete backing to the marble, 8" x 3\'-5 1/2", El 309\'-6" to its joint at 328\'-10" (Floor 2\'s 8" x 1\'-7" pier from there), on '
for z_i, z_o, zc_, s, xs in ((s_(142, .5), s_(145, 6), s_(142, 1), -1, ((159, 3.5), (138, 9), (118, 2.5), (88, 9.5), (68, 4.5), (47, 10.5))), (s_(65, 1.5), s_(61, 8), s_(65, 1), 1, ((159, 3.5), (138, 9.5), (118, 4.5), (88, 11.5), (68, 5), (47, 10.5)))):
    for f, i in xs:
        x = s_(f, i); pb(x - 4 * IN, x + 4 * IN, z_i, z_o, TOP, WT, 'wall:backing', mb + f'"{f}\'-{i:g}""')
        pb(x - 4 * IN, x + 4 * IN, zc_, OUTER(s)[1 if s < 0 else 0], IS, UND, 'wallbeam', '8-AB3-17.2 C-C: the 8" beam under the backing, between the two lines\' casings')
cb = '8-AB3-18 b-b: the primary conduits\' concrete casing on column '
for cid, s in (('505', 1), ('1004', -1)):                  # (505: on its east side, its outer end north; 1004 the other way round)
    x0, x1, z0, z1 = COL[cid]; face = x1 if s > 0 else x0; out_ = face + s * 10 * IN; sh_ = s_(141, 3.5) if s > 0 else s_(65, 10.5); o = z0 if s > 0 else z1; oo = o - s * 2.5 * IN; back = (x0 if s > 0 else x1) - s * 2 * IN
    cu = s_(142, .5) if s > 0 else s_(65, 1.5); fl = M2 if s > 0 else Z0_; ed = x0 if s > 0 else x1                      # (it stands on the curb along the shaft, on the higher floor beside it)
    t10, t2 = cb + cid + ': 10" on its side, from the shaft\'s edge to 2 1/2" past the column', cb + cid + ': 2 1/2" round its outer end'
    pb(face, out_, sh_, cu, M25, WT, 'wall:conduit', t10); pb(face, out_, cu, oo, TOP, WT, 'wall:conduit', t10); pb(ed, face, o, oo, TOP, WT, 'wall:conduit', t2)
    e2 = ZN if s > 0 else ZS                                   # (the step at the outer line: "146'-2 1/2"", "60'-11 1/2"")
    pb(back, ed, o, oo, TOP if abs(o) >= abs(e2) - 1e-6 else fl, WT, 'wall:conduit', t2)
    pb(face, out_, s_(142, 1) if s > 0 else s_(65, 1), OUTER(-s)[1 if s > 0 else 0], IS, UND, 'wallbeam', '8-AB3-18 A-A: the 10" beam under the conduits\' casing')

# ================================================================ the wall columns' casings (SCA-12 note 6, 8-AB1-6 B)
SEAT = {106: 314 + 5.5 * IN, 109: 314 + 5.5 * IN, 112: 319 + 11.5 * IN, 115: 319 + 11.5 * IN, 118: 325 + 5.5 * IN, 121: 325 + 5.5 * IN}
SEAT.update({460 - k: v for k, v in SEAT.items()})         # 354 / 351, 348 / 345, 342 / 339
nc = 0
for cid, b1 in sorted(UP.items(), key=lambda q: int(q[0])):
    n = int(cid)
    if not 106 <= n <= 354: continue
    b2 = UP2.get(cid, b1); assert max(abs(p - q) for p, q in zip(b1, b2)) < .02, cid
    h = SEAT.get(n, 327.0); x0, x1, z0, z1 = b1; nc += 1
    pb(x0 - COVER, x1 + COVER, z0 - COVER, z1 + COVER, TOP, h, 'colcase', f'SCA-12 note 6, 8-AB1-6 detail B: column {cid} cased in concrete, 2" round the steel, to El {int(h)}\'-{round((h - int(h)) * 12, 1):g}"' + (' (8-AB3-47.3 G-G: under the stair along the wall)' if n in SEAT else ''), 'concrete', [(x0, x1, z0, z1)])
print('wall columns cased:', nc)

# ================================================================ the steam shaft's rail and ladder (A-A-20 rev 14, v2.9.4)
# "3'-0" high guard rail": A-A-20 draws it from wall to wall just south of the opening, 3" from its edge (scaled); the walls' faces from the
# opening's own string, 7" + 5'-10" + 7": E 107'-1" and 100'-1".  The end posts stand 3 3/4" from the walls, every plate on the concrete, clear
# of the channels' flanges (S 138'-2 1/2", E 106'-11 1/2", 100'-2 1/2")
A20, FL2 = 'A-A-20 rev 14', 309 + 10 / 12
GUARDS = [dict(pts=[[s_(106, 9.25), s_(138, .25)], [s_(100, 4.75), s_(138, .25)]], base=FL2, h=3.0, mat='safety_yellow', src=A20 + ': "3\'-0" high guard rail" south of the steam shaft\'s opening (1 1/2" std pipe, ASSUMED make; yellow as a rule, the user)')]
# "iron ladder" on the west wall: drawn 1'-3" wide, S 137'-9" - 136'-6" (scaled; 1 1/2" in, clear of the narrow slab's corner).  It leads up
# past the intermediate level's opening; neither A-A-20a nor A-A-22 draws it: ASSUMED to end level with the narrow slab at (+14'-6"), held to its
# edge, E 106'-7".  Nothing is there to step off on to: the feet stop 3'-6" under its top
LADDERS = [dict(name="up the steam shaft", axis='x', out=1, face=s_(107, 1), at=s_(136, 10.5), bot=FL2, top=324.5, off=7.25 * IN, cc=15 * IN, hold=324.25, reach=321.0, bracket=[], src=A20 + ': "iron ladder" on the steam shaft\'s west wall')]

op = [dict(what=o[-1], x0=o[0], x1=o[1], z0=o[2], z1=o[3]) for o in OPEN + ARC]
out = dict(level='F1', source='SCA-11 rev 3 / SCA-12 rev 4 (Concrete plans floor 1, El 310\'); 8-AB1-5 / 6, 8-AB3-2, 8-AB4-14', raster_in=R * 12, slabs=slabs, casings=casings, boxes=boxes, polys=polys, prisms=prisms, guards=GUARDS, ladders=LADDERS, walls=[], stairs=[], steps=[],
           ramps=[], bays=[], openings=op, zones=[])
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from joints import close; close(out, 'f1')
import casing_ends; casing_ends.apply('f1', out, ms)
json.dump(out, open(os.path.join(ROOT, 'data', 'tower_a', 'f1_concrete.json'), 'w', newline='\n'), indent=0)
print(len(slabs), 'slab pieces', dict(Counter(round(s['top'], 3) for s in slabs)), ';', len(casings), 'casing pieces;', dict(Counter(b['tag'] for b in boxes)), 'boxes;', len(polys), 'polygons;', len(op), 'openings')
