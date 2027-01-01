"""Tower A, B2 (sub-level 1, El 284'-0") concrete (v2.6.5): the slab over the B2 framing, the beams' casings, the band over the wall, the
nine elevator pits and the corridor's ramps, from SCA-7 rev. 2 (the core, 1/4") and SCA-8 rev. 2 (the floor, 1/8"), Book 8's sections at
El 284 (8-AB4-12.1 - 12.7), and the B2 framing (data/tower_a/b2_framing.json).  Copied from B3's (tools/plans/b3_concrete.py): the method is its.
  npx esbuild tools/plans/band_dump.ts --bundle --platform=node --format=esm --outfile=/tmp/band_dump.mjs --loader:.json=json
  Q="$(python3 tools/plans/b2_concrete.py --query)" OUT=/tmp/b2band.json node /tmp/band_dump.mjs
usage: python3 tools/plans/b2_concrete.py /tmp/b2band.json  -> data/tower_a/b2_concrete.json   (--check: drawn over the scans, work/b2c/chk_*.png)

The readings, each with its source: docs/readings/b2_concrete.md.  In short:
  * the slab's top El 284'-0", 4" over the typical steel; thickness bay by bay as both sheets mark it (4 1/2" / 5" / 6" / 8", 18" in the
    corridor through the core, stepping 16 / 12 / 8 / 6" outside it: 8-AB4-12.7 U-U);
  * the pump room's "(-2)" area in the north-east (8-AB3-4: the slab whole 2" down, its underside too, the high side thickened 1'-6" wide);
  * the nine pits (8-AB4-12.2 / 12.3 / 12.7): the floor's top 3'-0" down, 4 1/2" thick, 8" walls from the upper beams' casings down to its
    underside, the 12WF27s cased under it, the 30WF108s bare (4" of them over it); a landing and a concrete stair into each;
  * v2.6.6 (the user): 3120 between FE 49 / FE 50's hoistways cased as the rest, 2" over it (no T-T wall: the arch. plan has a CMU wall there);
    the beams across the open elevator shafts bare (91, 93, 2651 along FE 48's opening); the A.C. plenums' 8" curbs and their guard rails (A-A-14);
  * the band over the wall 11" (8-AB4-12.4), stopping on the corner columns' chamfer at the NW, SW and SE corners, square in the NE (SCA-8).
No concrete round the columns, no block walls (RULES 122)."""
import json, os, sys
import numpy as np, cv2
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
IN = 1 / 12
SCA7, SCA8 = '/tmp/SCA-7.png', '/tmp/SCA-8.png'       # (PNG copies of SCA-7_revision-2.tif / SCA-8_revision-2.tif)
# the two sheets' affine fits on the tower's columns (px = A [x z 1]): SCA-7 39 columns, rms 2.9 px; SCA-8 44 columns, rms 1.8 px
A7 = [[24.8875, -0.3196, 3316.74], [0.3164, 24.9601, 1708.92]]
A8 = [[12.4352, -0.014, 3026.06], [0.0029, 12.4309, 1614.17]]
TOP = 284.0                                              # the slab's top (8-AB4-12; 4" over the typical beams, SA-6 note 1)
T_CORE, T_FLOOR = 4.5, 4.5                               # inches (every bay is marked: the zones below)
COVER, COVER_CORE = 2 * IN, 3 * IN
R = IN
REF = 103.583
def s_(ft, inch=0.0): return REF - (ft + inch / 12)
BANDE = round(REF - 19 * IN, 4)                          # 102.0: the band's inner edge (C-C "1'-7""), the wall openings' outer edges
OUTE = round(REF + 21 * IN, 4)                           # 105.333: its outer edge ("1'-9"")
T_BAND, T_LIP = 11.0, 10.0                               # 8-AB4-12.4: 11" on the plaza side, 10" on the tower side, on the struts' face plates
CC = 97.448                                              # the corner columns' outer faces along each wall (as B4)
CORE = (-66.9, -43.9, 66.9, 43.9)                        # SCA-7's extent: the core to its outer beams' casings

QUERY = [[-106, -106, 106, 106, 280.3, 285.5, 'cols', '^col:(core|interior)'],
         [-106, -106, 106, 106, 280.3, 285.5, 'wall', '^(col:perimeter|brace:)'],
         [-106, -106, 106, 106, 282.9, 284.6, 'clips', '^str:b2:conn:.*:top$'],
         [-106, -106, 106, 106, 281.5, 284.0, 'struts', '^strut:[0-9]+:E:(pl|web)$']]
if len(sys.argv) > 1 and sys.argv[1] == '--query':
    print(json.dumps(QUERY)); sys.exit(0)
BANDQ = json.load(open(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else '/tmp/b2band.json'))
L = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'b2_framing.json')))
SH = L['shapes']
from collections import defaultdict
FP = defaultdict(list)
for d in BANDQ['cols']:
    t = d['tag'].split(':')
    if t[-1] in ('fillet', 'wing'): continue
    FP[t[2]].append((d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2], t[-1]))
COLBOX = {cid: (min(r[0] for r in v), max(r[1] for r in v), min(r[2] for r in v), max(r[3] for r in v)) for cid, v in FP.items()}
WALLFP = [(d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2], d['tag']) for d in BANDQ['wall'] if not d['tag'].endswith((':head', ':nut', ':end', ':shank'))]
WALLFP = [w_ for w_ in WALLFP if max(abs(w_[0]), abs(w_[1])) < 106 and max(abs(w_[2]), abs(w_[3])) < 106]
_fi = [min(abs(w_[0]), abs(w_[1])) for w_ in WALLFP if 'col:perimeter' in w_[4] and min(abs(w_[0]), abs(w_[1])) > 102] + \
      [min(abs(w_[2]), abs(w_[3])) for w_ in WALLFP if 'col:perimeter' in w_[4] and min(abs(w_[2]), abs(w_[3])) > 102]
FACE_IN = min(_fi)                                       # the wall columns' inner plates (102.4585)

ms = [m for m in L['members'] if m['shape'] in SH]
# not cased with the slab: the pipe framing inside the two pipe shafts (20-A-1's channels at 503, 20-A-2's 10WF21s at 1003: SCA-7 draws the
# shafts' crossed boxes round it); the pits' steel (below El 282: its own casings with the pits); (v2.6.6: 3120 is cased)
def _m(m): return (m['a'][0] + m['b'][0]) / 2, (m['a'][1] + m['b'][1]) / 2
UNCASED = {i for i, m in enumerate(ms) if (m['no'] is None and abs(_m(m)[0]) < 30 and abs(_m(m)[1]) > 37) or m['top'] < 282}
def in_core(x, z): return CORE[0] <= x <= CORE[2] and CORE[1] <= z <= CORE[3]
def mid(m): return (m['a'][0] + m['b'][0]) / 2, (m['a'][1] + m['b'][1]) / 2
def cover_b(m): return COVER_CORE if in_core(*mid(m)) else COVER
def dims(m):
    s = SH[m['shape']]; return s['d'] * IN, s['bf'] * IN, s['tf'] * IN, s['tw'] * IN       # (the shapes in inches: feet here)
# ---- v2.6.1, the casings as they were formed (the user: "you currently have most stopping at centered points on joints or being limited
# to a finite dimension around the beam ... the ends were generally flush with one another, if something had to be slightly thicker to
# line up its okay").  2" round the steel is the least; on top of it:
#   soffits: the beams of one depth class (12", 10", 8" ...) on one soffit, the deepest steel's of the class
#   sides:   the width to the next 1/4" over the widest of the class's flange; members in line across a column or a girder share their
#            faces (the wider's, up to 3 1/2" thicker a side)
#   ends:    onto a girder: on to the girder casing's far face (flush with it where this casing is the deeper); at a column with a member
#            in line beyond it: the two meet; at a column with none: to the far face of the casing crossing there (a closed corner), else the
#            column's face; a member ending beside a column: the column's far face
CLASS_B = [282.32, 282.52, 282.57, 282.84, 282.91, 282.99]       # the classes' steel bottoms (16", 14", 12", 10", 9", 8")
def casing(m):
    d, bf, tf, tw = dims(m)
    b = m['top'] - d; cb = max((c for c in CLASS_B if c <= b + 0.02), default=b)
    if m['no'] == 3120: return 8 * IN, round(b - COVER_CORE, 4)          # (at (-7), alone between two hoistways: 2" round it, 3" under)
    bfw = 12.25 if bf * 12 > 11.9 else np.ceil(bf * 12 * 4 - 0.4) / 4
    return bfw * IN + 2 * COVER, round(cb - cover_b(m), 4)
def _band(m):
    w, _ = casing(m)
    (ax_, az_), (bx_, bz_) = m['a'], m['b']
    hz = abs(bx_ - ax_) > abs(bz_ - az_)
    ln = (az_ + bz_) / 2 if hz else (ax_ + bx_) / 2
    if m.get('kind') == 'chan':
        d, bf, tf, tw = dims(m); ln += m.get('back', 1) * (bf / 2 - tw / 2)      # (a channel's casing centred on its section)
    return hz, ln, w, sorted((ax_, bx_)) if hz else sorted((az_, bz_))
BAND = []
for m in ms:
    hz, ln, w, _ = _band(m)
    skew = abs((m['b'][1] - m['a'][1]) if hz else (m['b'][0] - m['a'][0]))
    BAND.append((ln - w / 2 - skew / 2, ln + w / 2 + skew / 2))     # (a skewed member's strip covers its whole run)
# the faces the sheets' strings give (SCA-7, 8-AB4-12.2 / 12.3): the casings along the pits and the box beams stand on them, so the pits'
# walls run straight on down from the casings
_N, _S, _P6, _P9, _W, _E = s_(146, 2), s_(61, 0), s_(127, 7.5), s_(79, 6.5), s_(170, 0), s_(37, 2)
BOXF = {2627: (s_(127, 11) - 8 * IN, s_(127, 11)), 2652: (s_(127, 11) - 8 * IN, s_(127, 11)), 2682: (s_(78, 7) - 8 * IN, s_(78, 7)),
        2631: (s_(116, 9) - 8 * IN, s_(116, 9)), 2651: (s_(89, 6) - 4 * IN, s_(89, 6) + 4 * IN)}
for k_ in (2627, 2652, 2682): BOXF[k_] = (BOXF[k_][0] - IN / 16, BOXF[k_][1] + IN / 16)       # (1/16" past their end plates, 8" wide: no two faces in one plane)
for i, m in enumerate(ms):
    if i in UNCASED: continue
    hz, ln, _, _ = _band(m); lo, hi = BAND[i]
    if hz and abs(abs(ln) - 43.25) < 0.02: lo, hi = (lo, _N) if ln < 0 else (_S, hi)
    if hz and abs(abs(ln) - 23.5835) < 0.02: lo, hi = (_P6, hi) if ln < 0 else (lo, _P9)
    if not hz and abs(abs(ln) - 67.208) < 0.02: lo, hi = (lo, _W) if ln < 0 else (_E, hi)
    if not hz and abs(abs(ln) - 3.208) < 0.02: lo, hi = (s_(107, 3), hi) if ln < 0 else (lo, s_(99, 11))
    if m['no'] == 2612: hi = s_(116, 8)                      # (8-AB4-12.1 A-A: the metal edge at "116'-8"")
    if m['no'] in (2630, 3120): lo, hi = ln - 4 * IN, ln + 4 * IN
    if m['no'] in BOXF: lo, hi = BOXF[m['no']]
    BAND[i] = (lo, hi)
assert len(ms) == len(L['members'])                                 # (the ends' `gi` count the framing's own list)
HZ = [_band(m)[0] for m in ms]; LN = [_band(m)[1] for m in ms]
ENDS = []                                                           # (member, 0 low / 1 high end, its coordinate, what it meets, id / girder)
for i, m in enumerate(ms):
    if i in UNCASED: continue
    k = 0 if HZ[i] else 1
    lo = 'a' if m['a'][k] < m['b'][k] else 'b'
    for side, en in ((0, lo), (1, 'b' if lo == 'a' else 'a')):
        e = m['ends'][en]; ENDS.append((i, side, m[en][k], e.get('to'), e.get('gi') if e.get('to') == 'beam' else e.get('id')))
def partner(i, side, c, to, id_):
    """the member in line with this one beyond what its end meets (the same column, the same girder, or a butt splice)"""
    best = None
    for (j, sj, cj, tj, idj) in ENDS:
        if j == i or HZ[j] != HZ[i] or sj == side or abs(LN[j] - LN[i]) > 0.5: continue
        if to == 'beam' and tj == 'beam' and idj == id_: pass
        elif to in ('col', 'beside') and tj in ('col', 'beside') and idj == id_: pass
        elif to == 'free' and tj == 'free' and abs(cj - c) < 0.1: pass
        else: continue
        if best is None or abs(LN[j] - LN[i]) < abs(LN[best] - LN[i]): best = j
    return best
PART = {(i, sd_): partner(i, sd_, c, t, d) for i, sd_, c, t, d in ENDS}
# the members in line: one pair of faces
par = list(range(len(ms)))
def root(i):
    while par[i] != i: i = par[i]
    return i
for (i, sd_), j in PART.items():
    if j is not None: par[root(i)] = root(j)
runs = defaultdict(list)
for i in range(len(ms)):
    if i not in UNCASED: runs[root(i)].append(i)
LIM = 3.5 * IN; NB = list(BAND)
for r_, g in runs.items():
    lo, hi = min(BAND[i][0] for i in g), max(BAND[i][1] for i in g)
    for i in g:
        # the run's faces, or (where they are more than 3 1/2" off this member's) those of the members within reach
        l2 = min(BAND[j][0] for j in g if BAND[i][0] - BAND[j][0] <= LIM); h2 = max(BAND[j][1] for j in g if BAND[j][1] - BAND[i][1] <= LIM)
        NB[i] = (min(l2, BAND[i][0]), max(h2, BAND[i][1]))
BAND = NB
for i, m in enumerate(ms):
    if m['no'] == 3120: BAND[i] = (LN[i] - 4 * IN, LN[i] + 4 * IN)          # (between the two hoistways: its own 8", v2.6.6)
SPAN = [None] * len(ms); ENDLOG = defaultdict(int)
for i, m in enumerate(ms):
    e0, e1 = _band(m)[3]; SPAN[i] = [e0 - COVER, e1 + COVER]
for (i, sd_, c, to, id_) in ENDS:
    sg = 1 if sd_ else -1; far = lambda j: BAND[j][1] if sd_ else BAND[j][0]
    if to == 'beam': v = far(id_); ENDLOG['to the girder casing\'s far face'] += 1
    elif to == 'free': v = c; ENDLOG['butt splice'] += 1
    else:
        C_ = COLBOX.get(str(id_)); k = 0 if HZ[i] else 2
        wall_ = C_ is None
        if wall_: v = c + sg * 1.0; ENDLOG['to the wall'] += 1            # (a wall column: on to the wall, under the band)
        elif PART[(i, sd_)] is not None: v = (C_[k] + C_[k + 1]) / 2 + sg * IN; ENDLOG['meets the member in line'] += 1
        else:
            cross = [j for (j, sj, cj, tj, idj) in ENDS if HZ[j] != HZ[i] and tj in ('col', 'beside') and idj == id_]
            # (those that reach this strip's side: their own end stands within 1'-6" of it)
            cross = [j for j in cross if (far(j) - c) * sg > -1e-6 and min(SPAN[j][0], SPAN[j][1]) - 1.5 < BAND[i][1] and max(SPAN[j]) + 1.5 > BAND[i][0]]
            if cross: v = max((far(j) for j in cross), key=lambda q: q * sg); ENDLOG['a closed corner'] += 1
            elif to == 'beside': v = C_[k + 1] if sd_ else C_[k]; ENDLOG['the column\'s far face'] += 1
            else: v = C_[k] if sd_ else C_[k + 1]; ENDLOG['the column\'s face'] += 1
    SPAN[i][sd_] = max(v, c) if sd_ else min(v, c)
SPAN = [tuple(v) for v in SPAN]
print('casing ends:', dict(ENDLOG), '; runs of members in line:', sum(len(g) > 1 for g in runs.values()))
def steel_faces(m):
    """the steel's own extent across its line (a channel: back to toes)"""
    hz, ln, w, _ = _band(m); d, bf, tf, tw = dims(m)
    return ln - bf / 2, ln + bf / 2

# ================================================================ the reading
# ---------------------------------------------------------------- thickness zones (painted in order; edges on the beam lines)
B = BANDE
DEP = [(s_(43, 1), s_(6, 3), s_(197, 2), s_(175, 9)), (s_(13, 3), s_(6, 3), -B, s_(197, 2))]     # the "(-2)" area (the pump room, A-A-14)
ZONES = [
    (-90, -40, -B, -72.584, 6, 'SCA-8: "6"" bays along the north wall, west part'),
    (40, 90.167, -B, -72.584, 5, 'SCA-8: "5"" bays along the north wall, east part'),
    (-90, -50, -72.584, -40, 5, 'SCA-8: "5"" between 5662 and 5664'),
    (50, 90.167, -72.584, -40, 5, 'SCA-8: "5"" between 5665 and 5948'),
    # 8-AB4-12.7 U-U: 6 | 8 | 12 | 16 | 18" into the corridor, each step 4'-0"
    (-10, 10, -72.584, -40, 6, 'SCA-8: "6"" either side of 5937'),
    (-10, 10, -43.25 - 12, -40, 8, 'SCA-8: "8"", 4\'-0" wide (8-AB4-12.7 U-U)'),
    (-10, 10, -43.25 - 8, -40, 12, 'SCA-8: "12"", 4\'-0" wide (8-AB4-12.7 U-U)'),
    (-10, 10, -43.25 - 4, -40, 16, 'SCA-8: "16"", 4\'-0" wide (8-AB4-12.7 U-U)'),
    (-10, 10, 40, 72.583, 6, 'SCA-8: "6"" either side of 5651'),
    (-10, 10, 40, 43.25 + 12, 8, 'SCA-8: "8"", 4\'-0" wide (8-AB4-12.7 U-U)'),
    (-10, 10, 40, 43.25 + 8, 12, 'SCA-8: "12"", 4\'-0" wide (8-AB4-12.7 U-U)'),
    (-10, 10, 40, 43.25 + 4, 16, 'SCA-8: "16"", 4\'-0" wide (8-AB4-12.7 U-U)'),
    # the west and east sides between the core and the walls
    (-B, -66.5, -40, 40, 5, 'SCA-8: "5"" between the west wall and the core'),
    (66.5, B, -40, 40, 5, 'SCA-8: "5"" between the core and the east wall'),
    # the south half
    (-90, -60, 40, 72.583, 5, 'SCA-8: "5"" between 5648 and 5651'),
    (60, B, 40, B, 5, 'SCA-8: "5"", the south-east'),
    (80, B, 90, 96.67, 8, 'SCA-8: "8"" between 5941 and 5943'),
    (-80, -50, 72.583, B, 5, 'SCA-8: "5"" by the SW shafts'),
    # 8-AB3-4 A-A, H-H: the pump room's slab 2" down whole, the high side as deep for 1'-6" beside it
    (DEP[0][0], 90.167, DEP[0][2] - 1.5, DEP[0][3] + 1.5, 7, 'SCA-8 "(-2)", 8-AB3-4: 5" slab 2" down, the 1\'-6" beside it as deep'),
    (90.167, DEP[0][1] + 1.5, -B, DEP[0][3] + 1.5, 6.5, 'SCA-8 "(-2)", 8-AB3-4 A-A: 4 1/2" slab 2" down, the 1\'-6" beside it as deep'),
    # the core's 800 - 900 row
    (CORE[0], CORE[2], 7.6, 23.583, 5, 'SCA-7: "5"" in every bay between 2639 - 2644 and the 900 line'),
]
# bays of the core by a point in each: (x, z, inches, what)
THICK_AT = [(-8.5, -18, 8, 'SCA-7: "8"" north of 2646'), (9, -8.5, 8, 'SCA-7: "8"" between 3121 and 2645'),
            (-18, -15, 6, 'SCA-7: "6"" between 4897 and 2612'), (18, -15, 6, 'SCA-7: "6"" between 2634 and 4897'), (20.5, -19.5, 6, 'SCA-7: "6"", the bay\'s north end (3969)'),
            (18, -4.1, 8, 'SCA-7: "8"" north of the shaft by 706')] + \
           [(0.0, z, 18, 'SCA-7: "18"" in the corridor through the core') for z in (-40.5, -30, -15, 0, 15, 30, 40.5)]
# the sheets' part-bay thickness: the top strip south of 2645, "8"" to the dashed line "105'-6""
PART_T = [(4.9, 13.4, -4.75, s_(105, 6), 8, 'SCA-7: "8"" from 2645 to the dashed line "105\'-6""')]

# ---------------------------------------------------------------- openings: a point inside, and the edges the strings give (None: the
# bay's own edge, the casing face of the beam it is drawn on).  The wall shafts framed by the 5332 headers are added below.
def O(x, z, what, W=None, E=None, N=None, S=None): return dict(at=(x, z), what=what, W=W, E=E, N=N, S=S)
# v2.6.1 (the user: "most of the slab openings are not perfectly consistent across each level"): every edge read again on SCA-3 / SCA-5 /
# SCA-7 side by side.  An edge with a string takes it; beside a core column the edge stands 3" off its face (the sheets' "3"" at every box
# column's shaft, 8-AB1-6 / 8-AB1-7); else the casing's face.  The same string gives the same edge on every level.
def CF(cid, side):
    r = COLBOX[cid]; return round(r[1] + 0.25, 4) if side == 'E' else round(r[0] - 0.25, 4)
ZN, ZS = s_(142, 1), s_(65, 1)                             # the shafts' core-side edges along the 500 / 1000 rows
OPEN = [
    # SCA-7, the 500 row
    O(-19.0, -40.5, 'SCA-7: the steam shaft at 503 (20-A-1\'s channels in it), 3" off 503 to "118\'-3"", "146\'-2"" to "142\'-1""', W=CF('503', 'E'), E=s_(118, 3), N=_N, S=ZN),
    O(-6.1, -40.5, 'SCA-7: the narrow shaft by 504, "110\'-4"" to 3" off 504, "146\'-2"" to "142\'-1""', W=s_(110, 4), E=CF('504', 'W'), N=_N, S=ZN),
    O(-19.0, -30.0, 'SCA-7: the shaft between 603 and 604, "127\'-11"" to "107\'-3"", "141\'-3 1/2"" to "127\'-7 1/2"" (box beam 91 across it)', W=s_(127, 11), E=s_(107, 3), N=s_(141, 3.5), S=_P6),
    # SCA-7, the 600 - 700 bays
    O(-56.0, -22.0, 'SCA-7: the shaft beside 4897, 4\'-0" x 2\'-0" from "162\'-0""', W=s_(162, 0), E=s_(158, 0), S=-23.115 + 2.0),
    O(-8.0, -9.0, 'SCA-7: FE 50\'s north hoistway, "116\'-8"" to "107\'-3"", "116\'-2"" to 3120\'s casing', W=s_(116, 8), E=s_(107, 3), N=s_(116, 2)),
    O(-8.0, 2.0, 'SCA-7: FE 50\'s south hoistway, "116\'-9"" to "107\'-3"", 3120\'s casing to "97\'-1"" (the 8" sill strip (-2") south of it)', W=s_(116, 9), E=s_(107, 3), S=s_(97, 1)),
    O(8.5, -17.5, 'SCA-7: the opening "99\'-11"" to "90\'-0"", "126\'-8 1/2"" to "116\'-3 1/2"" (3121\'s casing)', W=s_(99, 11), E=s_(90, 0), N=s_(126, 8.5), S=s_(116, 3.5)),
    O(15.4, -20.5, 'SCA-7: the narrow opening, "89\'-1"" to "87\'-4"", "126\'-8 1/2"" to "121\'-4 1/2""', W=s_(89, 1), E=s_(87, 4), N=s_(126, 8.5), S=s_(121, 4.5)),
    # SCA-7, the 700 - 800 bays: the local elevators' hoistways, "106'-3"" to "96'-7 1/2""
    *[O(x, 2.0, f'SCA-7: the hoistway {a}, "106\'-3"" to "96\'-7 1/2""', W=w, E=e, N=s_(106, 3), S=s_(96, 7.5)) for x, a, w, e in (
        (-62.5, 'by 701 / 801, "170\'-0"" to "162\'-8""', s_(170, 0), s_(162, 8)),
        (-44.5, 'west of 702 / 802, "151\'-5"" to 2630', s_(151, 5), s_(143, 11) - 4 * IN), (-36.5, 'east of 702 / 802, 2630 to "136\'-5""', s_(143, 11) + 4 * IN, s_(136, 5)),
        (-17.5, 'by 703 / 803, "124\'-7"" to 2631', s_(124, 7), s_(116, 9) - 8 * IN), (18.0, 'by 706 / 805, "89\'-2"" to "82\'-0""', s_(89, 2), s_(82, 0)),
        (36.5, 'west of 707 / 806, "70\'-9"" to 2630', s_(70, 9), s_(63, 3) - 4 * IN), (44.0, 'east of 707 / 806, 2630 to "55\'-9""', s_(63, 3) + 4 * IN, s_(55, 9)),
        (62.5, 'by 708 / 807, "44\'-6"" to "37\'-2""', s_(44, 6), s_(37, 2)))],
    O(12.5, 4.0, 'SCA-7: the small shaft by 805 (8-AB3-53), "92\'-2"" to "90\'-0"", "101\'-3 1/2"" to "96\'-11 1/2""', W=s_(92, 2), E=s_(90, 0), N=s_(101, 3.5), S=s_(96, 11.5)),
    # SCA-7, the 900 - 1000 bays
    O(-24.0, 22.3, 'SCA-7: the opening north of 903, "128\'-8"" to "126\'-5"", 1\'-7" deep', W=s_(128, 8), E=s_(126, 5), N=s_(82, 0.5)),
    O(-19.0, 31.0, 'SCA-7: the shaft between 903 and 904, "127\'-11"" to "107\'-3"", "79\'-6 1/2"" to "65\'-10 1/2"" (box beam 93 across it)', W=s_(127, 11), E=s_(107, 3), N=_P9, S=s_(65, 10.5)),
    O(9.0, 28.0, 'SCA-7: the shaft between 905 and 906, west part, "99\'-11"" to 2651, "79\'-6 1/2"" to 2649\'s 8" strip (2651 across it)', W=s_(99, 11), E=s_(89, 6), N=_P9, S=s_(71, 1.5) - 4 * IN),
    O(19.0, 31.0, 'SCA-7: the shaft between 905 and 906, east part, 2651 to "78\'-7"" less 8", "79\'-6 1/2"" to "65\'-10 1/2""', W=s_(89, 6) + 4 * IN, E=s_(78, 7) - 8 * IN, N=_P9, S=s_(65, 10.5)),
    O(9.0, 35.0, 'SCA-7: the opening south of 2649\'s strip, "99\'-11"" to 2651\'s strip, to "65\'-10 1/2""', W=s_(99, 11), E=s_(89, 6) - 4 * IN, N=s_(71, 1.5) + 4 * IN, S=s_(65, 10.5)),
    # SCA-7, the 1000 row
    O(-20.0, 40.5, 'SCA-7: the pipe shaft at 1003 (20-A-2\'s beams in it), 3" off 1003 to "120\'-5"", "65\'-1"" to "61\'-0""', W=CF('1003', 'E'), E=s_(120, 5), N=ZS, S=_S),
    O(-11.0, 40.5, 'SCA-7: the pipe shaft at 1004, "119\'-9"" to 3" off 1004, "65\'-1"" to "61\'-0""', W=s_(119, 9), E=CF('1004', 'W'), N=ZS, S=_S),
    O(6.2, 40.5, 'SCA-7: the narrow opening east of 1005, 1\'-0" wide to "96\'-10"", "65\'-1"" to "61\'-0""', W=s_(96, 10) - 1.0, E=s_(96, 10), N=ZS, S=_S),
    O(19.0, 40.5, 'SCA-7: the shaft west of 1006, "89\'-7"" to 3" off 1006, "65\'-1"" to "61\'-0""', W=s_(89, 7), E=CF('1006', 'W'), N=ZS, S=_S),
    # SCA-8, the floor
    O(-96.0, -93.5, 'SCA-8: the NW shaft between 5637 and 5639'), O(-96.0, -85.0, 'SCA-8: the NW shaft between two 5639s'),
    O(-93.5, -99.5, 'SCA-8: the NW shaft north of 5637, to the band'), O(-85.0, -91.0, 'SCA-8: the NW shaft (8-AB1-8 curb) between 5633 and 5634, to the band'),
    O(-75.0, -98.0, 'SCA-8: the NW shaft between 5634 and 5635, 5332 to the band'),
    O(-96.0, 85.0, 'SCA-8: the SW shaft between two 5639s'), O(-96.0, 93.5, 'SCA-8: the SW shaft between 5639 and 5637'),
    O(-93.5, 99.5, 'SCA-8: the SW shaft south of 5637, to the band'), O(-85.0, 91.0, 'SCA-8: the SW shaft between 5647 and 5646, 5332 to the band'),
    O(-75.0, 91.0, 'SCA-8: the SW shaft between 5646 and 5647, 5332 to the band'),
    O(52.8, -92.4, 'SCA-8: the small A.C. shaft, "52\'-5"" to "49\'-9"", "196\'-8"" to "195\'-3""', W=s_(52, 5), E=s_(49, 9), N=s_(196, 8), S=s_(195, 3)),
    O(82.0, -92.7, 'SCA-8: the small A.C. shaft south of the NE stair, "22\'-11"", 3\'-0" wide, 1\'-5" deep as its twin', W=s_(22, 11), E=s_(19, 11), N=s_(197, 0), S=s_(197, 0) + 17 * IN),
    O(85.0, -98.0, 'SCA-8: the north-east stair, 8" either side from 5713 ("24\'-3"") and 5388 ("13\'-3""), to the band'),
    O(69.0, -25.6, 'SCA-8: the A.C. shaft east of 608, 2\'-3 1/2" to "33\'-5"", 3\'-1 1/2" north from "127\'-7 1/2""', E=s_(33, 5), N=_P6 - 3.125, S=_P6),
    O(69.0, 37.0, 'SCA-8: the A.C. shaft by 1008, 8" off the core\'s line to 5" off 5332 ("32\'-1""), 4\'-0" north from 5344\'s casing ("68\'-1"")', E=s_(32, 1) - 5 * IN, N=s_(68, 1)),
]
# the wall shafts: each 5332 header frames one between it and the band (D-D: the band's inner edge 1'-7" in from the line)
for m in ms:
    if m['no'] != 5332: continue
    (ax_, az_), (bx_, bz_) = m['a'], m['b']
    hz = abs(bx_ - ax_) > abs(bz_ - az_)
    if hz: x, z = (ax_ + bx_) / 2, (az_ + np.sign(az_) * BANDE) / 2
    else: x, z = (ax_ + np.sign(ax_) * BANDE) / 2, (az_ + bz_) / 2
    if (abs(az_) if hz else abs(ax_)) < 94.5: continue      # (the 5332s at the shafts' rows, z +-80 / +-90, frame those shafts)
    OPEN.append(O(round(x, 3), round(z, 3), f'SCA-8: the shaft along the wall behind 8B13 5332 ({"z" if hz else "x"} {az_ if hz else ax_:g}), to the band', E=(s_(107, 3) if hz and -10 < x < 0 and z < 0 else None)))      # (SCA-8 "107'-3"": the shaft by the corridor stops at its west side)

# the corridor's ramps and its "(+6")" floor (SCA-8, A-A-14; 8-AB4-12.6 R-R: the slab's top 6" up, its underside as it is)
CW, CE, ZR, ZP = s_(100, 5) - 76 * IN, s_(100, 5), s_(199, 6), s_(199, 4)
RAMPS = [dict(x0=CW, x1=CE, z_low=s_(181, 6) - .0015, z_high=ZR, bot=TOP, rise=0.5,
              src='SCA-8: "Ramp up" 6" over 18\'-0", "181\'-6"" to "199\'-6"", 6\'-4" wide to "100\'-5""'),
         dict(axis='x', z0=-BANDE, z1=ZP, x_low=s_(83, 8), x_high=s_(95, 2), bot=TOP, rise=0.5,
              src='SCA-8: "Ramp up" in the passage along the north wall, 6\'-4" wide to "199\'-4"", from "(+0)" at "83\'-8"" to "(+6")" at "95\'-2""')]
PADS = [((CW, CE, -BANDE, ZR), 'SCA-8, 8-AB4-12.6 R-R: the "(+6")" floor from the corridor ramp\'s top to the wall'),
        ((CE, s_(95, 2), -BANDE, ZP), 'SCA-8, 8-AB4-12.6 R-R: the "(+6")" floor between the two ramps')]
BAND6 = (1.25, 28.75)                                      # the band itself at (+6") between columns 104's and 107's lines (the "(+6")" / "(0)" step along its inner edge, SCA-8)

# ================================================================ the raster
X0, Z0, X1, Z1 = -FACE_IN - 1, -FACE_IN - 1, FACE_IN + 1, FACE_IN + 1
TX, TZ = [-FACE_IN, FACE_IN, -BANDE, BANDE], [-FACE_IN, FACE_IN, -BANDE, BANDE]
for r_ in list(COLBOX.values()) + [w_[:4] for w_ in WALLFP if w_[4].startswith('col:')]: TX += [r_[0], r_[1]]; TZ += [r_[2], r_[3]]
for k, m in enumerate(ms):
    hz = _band(m)[0]
    if hz: TZ += list(BAND[k]); TX += list(SPAN[k])
    else: TX += list(BAND[k]); TZ += list(SPAN[k])
for o in OPEN:
    TX += [v for v in (o['W'], o['E']) if v is not None]; TZ += [v for v in (o['N'], o['S']) if v is not None]
for zn in ZONES: TX += [zn[0], zn[1]]; TZ += [zn[2], zn[3]]
TX += [s_(116, 9), s_(107, 3)]; TZ += [s_(97, 1), s_(97, 1) + 8 * IN]
for (x0, x1, z0, z1) in DEP: TX += [x0, x1]; TZ += [z0, z1]
# the pits' extents at El 284 and their stair landings (below)
PITS = [(_W, s_(127, 11) - 8 * IN, _N, _P6), (s_(99, 11), _E, _N, _P6), (_W, s_(127, 11) - 8 * IN, _P9, _S), (s_(78, 7), _E, _P9, _S)]
STAIR = [('502', -1, -1), ('503', -1, -1), ('505', 1, -1), ('506', 1, -1), ('507', 1, -1), ('1002', -1, 1), ('1003', -1, 1), ('1006', 1, 1), ('1007', 1, 1)]     # (column, the way down along x, the row's side)
def stair_u(cid, sg, u):
    f = COLBOX[cid][1 if sg > 0 else 0]; return f + sg * u
LAND = []
for cid, sg, rw in STAIR:
    a_, b_ = sorted((stair_u(cid, sg, 0), stair_u(cid, sg, 4.75)))
    LAND.append((a_, b_, _N, _N + 53.5 * IN) if rw < 0 else (a_, b_, _S - 53.5 * IN, _S))
for r_ in PITS + LAND: TX += [r_[0], r_[1]]; TZ += [r_[2], r_[3]]
for (x0, x1, z0, z1, t, _) in PART_T: TX += [x0, x1]; TZ += [z0, z1]
CHAM = 2 * CC + (FACE_IN - CC)                             # x + z on the corner's chamfer, corner column to corner column (199.907)
CQ = CHAM - BANDE                                          # (97.907: where it meets the band's inner edge)
TX += [-CQ, CQ]; TZ += [-CQ, CQ]
for (x0, x1, z0, z1), _ in PADS: TX += [x0, x1]; TZ += [z0, z1]
TX += [-102.3335, 102.3335]; TZ += [-102.3335, 102.3335]
# the clips' legs that stand up to the floor's top (101B / 102B "top" angles 4" over the beam): the concrete stops on their bottoms
# round them, so their tops are the floor (v2.5.11: no two faces in one plane)
FOOT = [(p['lo'][0], p['hi'][0], p['lo'][2], p['hi'][2], p['lo'][1]) for p in L['conn_parts'] if p['hi'][1] > TOP + 2e-3 and p['lo'][1] < TOP - 1e-4]      # (v2.6.9: what ends level with the floor is 1/8" under it, framing.ts: the slab runs over it)
def built(f_):
    """the same leg where the build stands it (v2.6.1: eight ends at the wall's corners move 1 1/2" in with their beam, off a brace's plate)"""
    for d in BANDQ['clips']:
        b_ = (d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2])
        if all(abs((b_[k + 1] - b_[k]) - (f_[k + 1] - f_[k])) < 1e-3 for k in (0, 2)) and 1e-3 < abs(b_[0] - f_[0]) + abs(b_[2] - f_[2]) < 3.1 * IN and d['hi'][1] > -18.001:
            return (*b_, f_[4])
    return f_
FOOT = [built(f_) for f_ in FOOT]
for f_ in FOOT: TX += [f_[0], f_[1]]; TZ += [f_[2], f_[3]]
CH = [i for i in UNCASED if ms[i]['no'] is None]
for i in CH:
    f0, f1 = steel_faces(ms[i]); (TZ if _band(ms[i])[0] else TX).extend([f0, f1])
def grid(T, a, b):
    T = sorted(v for v in T if a < v < b)
    t2 = []
    for v in T:
        if not t2 or v - t2[-1] > 0.05 * IN: t2.append(v)
    u = np.arange(a, b + R / 2, R)
    keep = [v for v in u if not t2 or np.min(np.abs(np.array(t2) - v)) > 0.5 * IN]
    return np.array(sorted(keep + t2))
GX, GZ = grid(TX, X0, X1), grid(TZ, Z0, Z1)
NX, NZ = len(GX) - 1, len(GZ) - 1
def ix(x): return int(np.abs(GX - x).argmin())
def iz(z): return int(np.abs(GZ - z).argmin())
def fx(i): return float(GX[min(max(i, 0), NX)])
def fz(j): return float(GZ[min(max(j, 0), NZ)])
CX, CZ = (GX[:-1] + GX[1:]) / 2, (GZ[:-1] + GZ[1:]) / 2

mem = np.full((NZ, NX), -1, np.int32)
colm = np.zeros((NZ, NX), bool)
for r_ in list(COLBOX.values()) + [w_[:4] for w_ in WALLFP if w_[4].startswith('col:')]:
    colm[max(iz(r_[2]), 0):max(iz(r_[3]), 0), max(ix(r_[0]), 0):max(ix(r_[1]), 0)] = True
# the wall's struts E at this level (El 282'-8"): the casings stop on their tower-side face plates
STP = [(d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2]) for d in BANDQ['struts'] if d['tag'].endswith(':pl')]
STW = [(d['lo'], d['hi']) for d in BANDQ['struts'] if d['tag'].endswith(':web')]
order = sorted(range(len(ms)), key=lambda i: (casing(ms[i])[1], i))          # the lowest soffit first: where two casings cross, the deeper shows
for i in order:
    if i in UNCASED: continue             # (audit, v2.6.7: an uncased member claims no strip: the pits' beams had cut gaps in the casings over them)
    m = ms[i]; hz = _band(m)[0]
    if hz: x0, x1, z0, z1 = SPAN[i][0], SPAN[i][1], BAND[i][0], BAND[i][1]
    else: z0, z1, x0, x1 = SPAN[i][0], SPAN[i][1], BAND[i][0], BAND[i][1]
    sl = (slice(iz(z0), iz(z1)), slice(ix(x0), ix(x1)))
    free = (mem[sl] < 0) & ~colm[sl]
    mem[sl][free] = i
# a slot of 4" or less between a casing running past a column and the column's face is filled (it could not be formed)
for (x0, x1, z0, z1) in COLBOX.values():
    i0, i1, j0, j1 = ix(x0), ix(x1), iz(z0), iz(z1); gw = 4 * IN
    for ax_, at_, dr in ((0, i0 - 1, -1), (0, i1, 1), (1, j0 - 1, -1), (1, j1, 1)):
        for t_ in (range(j0, j1) if ax_ == 0 else range(i0, i1)):
            q_, cells = at_, []
            while 0 <= q_ < (NX if ax_ == 0 else NZ):
                cen = CX[q_] if ax_ == 0 else CZ[q_]; face = (x0 if dr < 0 else x1) if ax_ == 0 else (z0 if dr < 0 else z1)
                c_ = (t_, q_) if ax_ == 0 else (q_, t_)
                if abs(cen - face) > gw or colm[c_]: break
                if mem[c_] >= 0:
                    if HZ[mem[c_]] == bool(ax_):
                        for c2 in cells: mem[c2] = mem[c_]
                    break
                cells.append(c_); q_ += dr
def sq(e):
    a = np.zeros((NZ, NX), bool); a[iz(-e):iz(e), ix(-e):ix(e)] = True; return a
inside, inside_b = sq(FACE_IN), sq(BANDE)
CRN = np.zeros((NZ, NX), bool)                             # the four corner squares (CQ to the band): the triangles below, as polygons
for sx in (-1, 1):
    for sz in (-1, 1):
        a_, b_ = sorted((sx * CQ, sx * BANDE)); c_, d_ = sorted((sz * CQ, sz * BANDE)); CRN[iz(c_):iz(d_), ix(a_):ix(b_)] = True
wall = (mem >= 0) | colm | ~inside_b

# ---------------------------------------------------------------- bays
lab, nb = ndimage.label(~wall)
OBJ = ndimage.find_objects(lab)
def bay_at(x, z):
    k = int(lab[iz(z), ix(x)])
    return k if k > 0 else None
def bbox(k):
    s = OBJ[k - 1]; return fx(s[1].start), fx(s[1].stop), fz(s[0].start), fz(s[0].stop)
CXX, CZZ = np.meshgrid(CX, CZ)
core_cell = (CXX >= CORE[0]) & (CXX <= CORE[2]) & (CZZ >= CORE[1]) & (CZZ <= CORE[3])

# ---------------------------------------------------------------- the openings' masks
OPENM = np.zeros((NZ, NX), bool)
openlog = []
for o in OPEN:
    k = bay_at(*o['at'])
    if k is None: print('opening on a wall:', o['what'][:60], file=sys.stderr); continue
    Bm = lab == k
    bx0, bx1, bz0, bz1 = bbox(k)
    ed = {s: o[s] for s in 'WENS'}
    snapped = []
    full = all(v is not None for v in ed.values())
    if True:
        # a string that falls in the casing of the beam the opening is drawn on (within 1'-6" outside the bay) is read to that casing's
        # face, the bay's own edge: no beam left bare in a shaft (RULES 118: the beam it is drawn on)
        pj, pi = iz(o['at'][1]), ix(o['at'][0])
        ii = np.nonzero(Bm[pj])[0]; jj = np.nonzero(Bm[:, pi])[0]
        own = dict(W=fx(ii.min()), E=fx(ii.max() + 1), N=fz(jj.min()), S=fz(jj.max() + 1))
        for sd, sg in (('W', -1), ('E', 1), ('N', -1), ('S', 1)):
            v = ed[sd]
            if v is not None and (-0.07 < (v - own[sd]) * sg < 0 or 0 < (v - own[sd]) * sg < (0.07 if full else 1.5)): snapped.append(f'{sd} {v:.3f} -> the casing face {own[sd]:.3f}'); ed[sd] = None
        # the bay as the rectangle its row and column through the point span (a bay that wraps round a strip's end keeps to its body)
        lim = np.zeros((NZ, NX), bool); lim[iz(own['N']):iz(own['S']), ix(own['W']):ix(own['E'])] = True
        Bm = Bm & lim
        mk = Bm.copy()
        for j in np.nonzero(Bm.any(axis=1))[0]:
            ii = np.nonzero(Bm[j])[0]
            if ed['W'] is not None and ix(ed['W']) < ii.min(): mk[j, ix(ed['W']):ii.min()] = True
            if ed['E'] is not None and ix(ed['E']) > ii.max() + 1: mk[j, ii.max() + 1:ix(ed['E'])] = True
        for i in np.nonzero(Bm.any(axis=0))[0]:
            jj = np.nonzero(Bm[:, i])[0]
            if ed['N'] is not None and iz(ed['N']) < jj.min(): mk[iz(ed['N']):jj.min(), i] = True
            if ed['S'] is not None and iz(ed['S']) > jj.max() + 1: mk[jj.max() + 1:iz(ed['S']), i] = True
        if full:
            e4 = [own[k_] if ed[k_] is None else ed[k_] for k_ in 'WENS']
            mk = (CXX > e4[0]) & (CXX < e4[1]) & (CZZ > e4[2]) & (CZZ < e4[3])
    if ed['W'] is not None: mk &= CXX > ed['W']
    if ed['E'] is not None: mk &= CXX < ed['E']
    if ed['N'] is not None: mk &= CZZ > ed['N']
    if ed['S'] is not None: mk &= CZZ < ed['S']
    mk &= ~colm & inside_b
    OPENM |= mk
    ys, xs = np.nonzero(mk)
    openlog.append(dict(what=o['what'] + (' (' + '; '.join(snapped) + ')' if snapped else ''), x0=round(fx(xs.min()), 4), x1=round(fx(xs.max() + 1), 4),
                        z0=round(fz(ys.min()), 4), z1=round(fz(ys.max() + 1), 4), bay=[round(v, 3) for v in (bx0, bx1, bz0, bz1)],
                        strings={s: o[s] for s in 'WENS' if o[s] is not None}))
# the nine pits: open at El 284 from wall to wall but for the stairs' landings (their floors, walls and stairs below)
PITM, LANDM = np.zeros((NZ, NX), bool), np.zeros((NZ, NX), bool)
for (x0, x1, z0, z1) in PITS: PITM[iz(z0):iz(z1), ix(x0):ix(x1)] = True
for (x0, x1, z0, z1) in LAND: LANDM[iz(z0):iz(z1), ix(x0):ix(x1)] = True
OPENM |= PITM & ~LANDM & ~colm
for (x0, x1, z0, z1) in PITS:
    openlog.append(dict(what='SCA-7: the elevator pits\' opening at El 284 (8-AB4-12.2 C-C), the stairs\' landings in it', x0=round(x0, 4), x1=round(x1, 4), z0=round(z0, 4), z1=round(z1, 4), bay=None, strings={}))
# SCA-8: the north-west corner's crossed triangle (between 5636, 5637 and the chamfer): its whole bay open, the 6" strip on the chamfer below
_k = bay_at(-97.4, -97.4); OPENM |= lab == _k
openlog.append(dict(what='SCA-8: the triangular shaft in the north-west corner, between 5636, 5637 and the strip on the chamfer', x0=-BANDE, x1=round(bbox(_k)[1], 4), z0=-BANDE, z1=round(bbox(_k)[3], 4), bay=None, strings={}))
# v2.6.6 (the user): 3120 stands cased between FE 49 / FE 50's hoistways, no slab on it; 2651 bare along FE 48's opening (cased again by the
# pipe shaft south of 2649's strip)
i3120, i2651 = (next(i for i, m in enumerate(ms) if m['no'] == n) for n in (3120, 2651))
OPENM |= (mem == i3120) & (CXX > s_(116, 9)) & ~colm
OPENM |= (mem == i2651) & (CZZ > _P9) & (CZZ < s_(71, 1.5) - 4 * IN) & ~colm
SILL = (s_(116, 9), s_(107, 3), s_(97, 1), s_(97, 1) + 8 * IN)      # FE 50's sill strip, 8" wide, its top 2" down ("(-2)")

# ---------------------------------------------------------------- thickness (inches) per cell
T = np.where(core_cell, T_CORE, T_FLOOR)
ZSRC = np.full((NZ, NX), -1, np.int16)
for n, (x0, x1, z0, z1, t, what) in enumerate(ZONES):
    mk = (CXX > x0) & (CXX < x1) & (CZZ > z0) & (CZZ < z1)
    mk &= core_cell if what.startswith('SCA-7') else ~core_cell          # (each sheet its own part: SCA-7 the core, SCA-8 the floor)
    T = np.where(mk, t, T); ZSRC[mk] = n
bayT = {}
for (x, z, t, what) in THICK_AT:
    k = bay_at(x, z)
    if k: bayT[k] = (float(t), what)
for k, (t, _) in bayT.items(): T[lab == k] = np.maximum(T[lab == k], t)
for (x0, x1, z0, z1, t, _) in PART_T: T[iz(z0):iz(z1), ix(x0):ix(x1)] = t
# v2.6.1: where a thickness line falls just off a casing's face (the sheet draws the two as one line), the sliver between them, under 14"
# wide, takes the rest of its bay's thickness: the step stands at the casing, as drawn
nsl = 0
for k in range(1, nb + 1):
    s = OBJ[k - 1]
    if s is None: continue
    m_ = lab[s] == k; Tk = T[s]; vals = sorted(set(Tk[m_].tolist()))
    if len(vals) < 2: continue
    step_ = CXX[0, 1] - CXX[0, 0]; w_ = int(14 * IN / step_) | 1
    keep = np.zeros(m_.shape, bool); thin = np.zeros(m_.shape, bool)
    for t in vals:
        r_ = np.pad(m_ & (Tk == t), w_)
        cl_, n_ = ndimage.label(r_); e_ = ndimage.minimum_filter(r_.astype(np.uint8), size=w_)
        big = set(np.unique(cl_[e_ > 0]).tolist()) - {0}
        g_ = np.isin(cl_, list(big))[w_:-w_, w_:-w_]
        keep |= g_; thin |= (m_ & (Tk == t)) & ~g_
    if thin.any() and keep.any():
        ii = ndimage.distance_transform_edt(~keep, return_distances=False, return_indices=True)
        Tk[thin] = Tk[ii[0][thin], ii[1][thin]]; nsl += 1
print('bays with a thickness sliver taken in:', nsl)
# the strips (casings) under the slab: the thicker of the bays either side (the slab runs over the beam at the thicker bay's depth)
bayc = (lab > 0) & ~OPENM
Tb = np.where(bayc, T, 0.0)
Mx = ndimage.maximum_filter(Tb, size=41)
strip = ~bayc & ~colm & inside_b & ~OPENM
T = np.where(strip & (Mx > 0), Mx, T)

# ================================================================ the pieces
def rects(mask):
    """rectangles covering a raster mask: row runs merged down while identical"""
    out, open_ = [], {}
    for j in range(mask.shape[0] + 1):
        runs = set()
        if j < mask.shape[0]:
            row = np.r_[False, mask[j], False].astype(np.int8); dv = np.diff(row)
            st, en = np.where(dv == 1)[0], np.where(dv == -1)[0]
            runs = set(zip(st.tolist(), en.tolist()))
        for r_ in list(open_):
            if r_ not in runs: out.append((r_[0], open_.pop(r_), r_[1], j))
        for r_ in runs:
            if r_ not in open_: open_[r_] = j
    return out
# the slab: every cell inside the band's edge but the columns, the openings and the corners' squares
slabm = inside_b & ~colm & ~OPENM & ~CRN
TOPC = np.full((NZ, NX), TOP)
TOPC[iz(SILL[2]):iz(SILL[3]), ix(SILL[0]):ix(SILL[1])] = TOP - 2 * IN
DEPM = np.zeros((NZ, NX), bool)
for (x0, x1, z0, z1) in DEP: DEPM[iz(z0):iz(z1), ix(x0):ix(x1)] = True
TOPC = np.where(DEPM, TOP - 2 * IN, TOPC)
for (x0, x1, z0, z1, b0) in FOOT:
    mk = np.zeros((NZ, NX), bool); mk[iz(z0):iz(z1), ix(x0):ix(x1)] = True
    TOPC = np.where(mk, np.minimum(TOPC, round(b0, 5)), TOPC)
slabs = []
for t in sorted(set(T[slabm].tolist())):
    for tc in sorted(set(TOPC[slabm & (T == t)].tolist())):
        for i0, j0, i1, j1 in rects(slabm & (T == t) & (TOPC == tc)):
            slabs.append(dict(x0=round(fx(i0), 4), z0=round(fz(j0), 4), x1=round(fx(i1), 4), z1=round(fz(j1), 4), top=round(tc, 5), t=round(t * IN - (TOP - tc), 5)))
TBD = np.full((NZ, NX), T_LIP)
STM = np.zeros((NZ, NX), bool)
for (x0, x1, z0, z1) in STP:
    if min(abs(x0), abs(x1)) < 102.5 and abs(x1 - x0) < 1 or min(abs(z0), abs(z1)) < 102.5 and abs(z1 - z0) < 1: STM[iz(max(z0, Z0)):iz(min(z1, Z1)), ix(max(x0, X0)):ix(min(x1, X1))] = True
casings = []
KEEP = {i3120}                                             # cased in an opening, up to the floor's level; 91 / 93 / 2651 cross open elevator shafts: bare (the user, v2.6.6)
for i in order:
    if i in UNCASED: continue
    m = ms[i]; _, bot = casing(m)
    cm = (mem == i) & inside & ~colm & ~OPENM & ~STM
    if i in KEEP: cm = (mem == i) & inside & ~colm
    if not cm.any(): continue
    ceil = np.round(np.where(inside_b, TOP - T * IN, TOP - TBD * IN), 4)
    if i in KEEP: ceil = np.where(OPENM, TOP, ceil);   # (v2.6.9, the user: to the finish floor's level; 2" over the steel before)
    if i in KEEP: cm = (mem == i) & inside & ~colm
    for c in sorted(set(ceil[cm].tolist())):
        if c - bot < 1e-3: continue
        for i0, j0, i1, j1 in rects(cm & (np.abs(ceil - c) < 1e-6)):
            casings.append(dict(x0=round(fx(i0), 4), z0=round(fz(j0), 4), x1=round(fx(i1), 4), z1=round(fz(j1), 4), bot=round(bot, 4), top=round(c, 4),
                                no=m['no'], shape=m['shape'], cov=round(cover_b(m), 4)))

# ---------------------------------------------------------------- the band over the wall (8-AB4-11), round the columns and braces
def q(v): return round(v * 192) / 192
def qo(lo, hi):
    a, b = q(lo), q(hi)
    return a - (1 / 192 if a > lo + 1e-9 else 0), b + (1 / 192 if b < hi - 1e-9 else 0)
def blockers(name):
    g = defaultdict(list)
    for d in BANDQ[name]: g[':'.join(d['tag'].split(':')[:3])].append(d)
    out = []
    for n, P in g.items():
        if any(d['tag'].endswith((':pl1', ':pl2')) for d in P):
            P = [dict(tag=n, lo=[min(d['lo'][k] for d in P) for k in range(3)], hi=[max(d['hi'][k] for d in P) for k in range(3)])]
        else:
            P = [d for d in P if not d['tag'].endswith(':fillet')]
        for d in P:
            x0, x1 = qo(d['lo'][0], d['hi'][0]); z0, z1 = qo(d['lo'][2], d['hi'][2]); out.append((x0, x1, z0, z1, d['tag']))
    return out
def rects_v(region, holes):
    xs, zs = set(), set()
    for r in list(region) + list(holes): xs.update(r[:2]); zs.update(r[2:4])
    XA, XB = min(r[0] for r in region), max(r[1] for r in region); ZA, ZB = min(r[2] for r in region), max(r[3] for r in region)
    xs = np.array(sorted({round(v, 6) for v in xs if XA - 1e-9 <= v <= XB + 1e-9})); zs = np.array(sorted({round(v, 6) for v in zs if ZA - 1e-9 <= v <= ZB + 1e-9}))
    cx = (xs[:-1] + xs[1:]) / 2; cz = (zs[:-1] + zs[1:]) / 2
    K = np.zeros((len(cz), len(cx)), np.int32)
    def mark(x0, x1, z0, z1, v):
        K[np.searchsorted(cz, z0):np.searchsorted(cz, z1), np.searchsorted(cx, x0):np.searchsorted(cx, x1)] = v
    for r in region: mark(*r[:4], r[4])
    for h in holes: mark(*h[:4], 0)
    res = []
    for v in sorted(set(K[K > 0].tolist())):
        for i0, j0, i1, j1 in rects(K == v):
            res.append((round(float(xs[i0]), 4), round(float(xs[i1]), 4), round(float(zs[j0]), 4), round(float(zs[j1]), 4), int(v)))
    return res
E = q(OUTE)
# SCA-8: the band stops on the corner columns' outer faces at the NW, SW and SE corners (the chamfer between them, "8-AB1-6" at its joint);
# the NE corner goes on square, 7" thick
SQ = [(sx * CC, sx * (E + 1), sz * CC, sz * (E + 1)) for sx, sz in ((-1, -1), (-1, 1), (1, 1))]
OP = 104.8335                                              # the struts' plaza-side face plates' outer faces: 10" to them, 11" beyond
region = [(-E, E, -E, E, 1), (-OP, OP, -OP, OP, 4), (BAND6[0], BAND6[1], -E, -OP, 3), (BAND6[0], BAND6[1], -OP, -BANDE, 5), (CC, E, -E, -BANDE, 2), (BANDE, E, -E, -CC, 2), (-BANDE, BANDE, -BANDE, BANDE, 0)] + \
         [(min(a_, b_), max(a_, b_), min(c_, d_), max(c_, d_), 0) for a_, b_, c_, d_ in SQ]
FB = [f_ for f_ in FOOT if max(abs((f_[0] + f_[1]) / 2), abs((f_[2] + f_[3]) / 2)) > BANDE]
for k, f_ in enumerate(FB): region.append((f_[0], f_[1], f_[2], f_[3], 10 + k))
BANDQ['wall'] = [d for d in BANDQ['wall'] if d['tag'].startswith('col:')]      # v2.6.1 (the user: no openings round the diagonal bracing: "match b4"): the braces cast in
WB = blockers('wall') + blockers('cols')
boxes = []
for x0, x1, z0, z1, v in rects_v(region, [b[:4] for b in WB]):
    if x1 <= -E or x0 >= E or z1 <= -E or z0 >= E: continue
    t = 7.0 if v == 2 else T_LIP if v in (4, 5) or (v >= 10 and max(abs(x0 + x1), abs(z0 + z1)) / 2 < OP) else T_BAND
    tp = round(FB[v - 10][4], 5) if v >= 10 else TOP + 0.5 if v in (3, 5) else TOP
    boxes.append(dict(x0=x0, x1=x1, z0=z0, z1=z1, bot=round(TOP - t * IN, 4), top=tp, tag='band', mat='slab',
                      src='SCA-8: the north-east corner, square, 7" ("7"" outside the corner columns\' chamfer)' if v == 2 else
                      'SCA-8 "(+6")" / "(0)" along the wall between 104 and 107, 8-AB4-12.6 R-R: the band over the wall, its top 6" up' if v in (3, 5) else
                      '8-AB4-12.4 / 12.5 (H-H, J-J, K-K, M-M, N-N, P-P): the band over the wall, 11" on the plaza side to 1\'-9" outside the exterior column reference line, 10" on the tower side to 1\'-7" inside it (on the struts\' face plates), corner column to corner column, cast round the columns and the braces'))
# v2.22.11 (the user: "the concrete shows through the wall" right of the lobby's doors): where the corridor's floor lies at El 284 the band's top 6" stand back 2" behind the wall's face, for a course of the wall's tile (b2_walls.py)
for d in [d for d in boxes if d['tag'] == 'band' and d['top'] == TOP + 0.5 and abs(d['z1'] + 101.9997) < 1e-3 and d['x1'] > 20]:
    d['x1'], x1 = 8.4167, d['x1']; boxes.append({**d, 'x0': 8.4167, 'x1': x1, 'top': TOP}); boxes.append({**d, 'x0': 8.4167, 'x1': x1, 'z1': -102.1667, 'bot': TOP})
# the trough between the struts' face plates filled down to their lapped webs (8-AB4-12.4 H-H), over each web's own length
for lo_, hi_ in STW:
    hz = abs(hi_[0] - lo_[0]) > abs(hi_[2] - lo_[2]); k_ = 2 if hz else 0                 # the web runs along x on the N / S walls
    a_, b_ = lo_[k_], hi_[k_]; inner = min(abs(a_), abs(b_)) < 102.6; sg = 1 if a_ > 0 else -1
    u0, u1 = (min(abs(a_), abs(b_)), max(abs(a_), abs(b_))) if inner else (max(abs(v) for d in STW for v in (d[0][k_], d[1][k_]) if 102.6 < abs(v) < 104), max(abs(a_), abs(b_)))
    c0, c1 = sorted((sg * u0, sg * u1)); e0 = round(hi_[1] + 302, 4); e1 = round(TOP - T_LIP * IN, 4)
    f = dict(x0=lo_[0], x1=hi_[0], z0=c0, z1=c1) if hz else dict(x0=c0, x1=c1, z0=lo_[2], z1=hi_[2])
    boxes.append(dict({k: round(v, 4) for k, v in f.items()}, bot=e0, top=e1, tag='band:trough', mat='slab', src='8-AB4-12.4 H-H: the band\'s concrete between the struts\' face plates, down to their lapped webs'))
# the corners inside the band: the slab to the chamfer between the corner columns (SCA-8)
polys = []
def tri(pts, t, src, tag='corner', low=0.0): polys.append(dict(pts=[[round(a_, 4), round(b_, 4)] for a_, b_ in pts], bot=round(TOP - t * IN, 4), top=round(TOP - low, 4), tag=tag, src=src))
for sx, sz, t, what in ((1, 1, 5.0, 'SCA-8: the south-east corner, 5", to the chamfer between the corner columns'), (-1, 1, 4.5, 'SCA-8: the south-west corner, 4 1/2", to the chamfer between the corner columns'),
                        (1, -1, 4.5, 'SCA-8: the north-east corner, 4 1/2" inside the chamfer')):
    tri([(sx * CQ, sz * CQ), (sx * BANDE, sz * CQ), (sx * CQ, sz * BANDE)], t, what)
tri([(BANDE, -BANDE), (BANDE, -CQ), (CQ, -BANDE)], 7.0, 'SCA-8: the north-east corner, "7"" outside the chamfer')
# the corridor's "(+6")" floors, on the slab (cut at the openings beside them)
padm = np.zeros((NZ, NX), bool)
for (x0, x1, z0, z1), what in PADS:
    mk = np.zeros((NZ, NX), bool); mk[iz(z0):iz(z1), ix(x0):ix(x1)] = True; mk &= slabm & ~padm; padm |= mk
    for i0, j0, i1, j1 in rects(mk):
        boxes.append(dict(x0=round(fx(i0), 4), z0=round(fz(j0), 4), x1=round(fx(i1), 4), z1=round(fz(j1), 4), bot=TOP, top=TOP + 0.5, tag='pad', mat='slab', src=what))

# ================================================================ the north-west corner: an opening behind a 6" strip on the chamfer
nw = -97.2                                                 # (the crossed triangle's edge, scaled: 0'-8 1/2" inside the chamfer along each wall, a strip 6" wide)
tri([(-BANDE, nw), (-BANDE, -CQ), (-CQ, -BANDE), (nw, -BANDE)], 4.5, 'SCA-8: the strip on the north-west corner\'s chamfer, 6" wide (scaled), outside the crossed triangle')

# ================================================================ the nine pits (SCA-7; 8-AB4-12.2, 12.3, 12.7)
PF, PB = 281.0, 281.0 - 4.5 * IN                            # the floor's top, 3'-0" under El 284, and its underside
prisms = []
def pb(x0, x1, z0, z1, bot, top, tag, src, mat='concrete'):
    if x1 - x0 < 1e-4 or z1 - z0 < 1e-4 or top - bot < 1e-4: return
    boxes.append(dict(x0=round(x0, 4), x1=round(x1, 4), z0=round(z0, 4), z1=round(z1, 4), bot=round(bot, 4), top=round(top, 4), tag=tag, mat=mat, src=src))
def soffit(no, x=None, z=None):
    """the casing's underside of member `no` over a point"""
    c = [casing(ms[i])[1] for i, m in enumerate(ms) if m['no'] == no and (x is None or (m['a'][0] < 0) == (x < 0)) and (z is None or (m['a'][1] < 0) == (z < 0))]
    return round(min(c), 4)
CB = COLBOX; WT = 8 * IN
_w3 = s_(99, 11); D1, D2 = s_(148, 11), s_(57, 7)           # the dividers' east faces (S-S)
F1, F2 = s_(127, 11), s_(78, 7)                            # the box beams' walls' east faces (F-F)
Wsrc = '8-AB4-12.2 C-C: the pit\'s 8" wall, its inner face flush with the casing over it, from that casing\'s underside to the pit floor\'s underside'
for rw, nin, nout, nos in ((-1, _P6, _N, dict(out=2675, inn=4887, w=2605, e=2608, f1=2627, f2=None, c=('501', '502', '503', '506', '507', '508'), k=('601', '602', '603', '606', '607', '608'))),
                           (1, _P9, _S, dict(out=2675, inn=2669, w=2637, e=2635, f1=2652, f2=2682, c=('1001', '1002', '1003', '1006', '1007', '1008'), k=('901', '902', '903', '906', '907', '908')))):
    so, si = soffit(nos['out'], z=rw), soffit(nos['inn'])
    zo = sorted((nout, nout + rw * WT)); zi = sorted((nin, nin - rw * WT))
    xe0 = _w3 - WT if rw < 0 else F2 - WT                   # the east group's west end: on 2628's line (G-G sim.) / the box beam's (F-F)
    for x0, x1 in ((_W - WT, F1), (xe0, _E + WT)):
        pb(x0, x1, *zo, PB, so, 'pit:wall', Wsrc); pb(x0, x1, *zi, PB, si, 'pit:wall', Wsrc)
    def span(k):                                            # between the 500 / 1000 row's column and the 600 / 900 row's
        a_, b_ = CB[nos['c'][k]], CB[nos['k'][k]]; return (a_[3], b_[2]) if rw < 0 else (b_[3], a_[2])
    gs = '8-AB4-12.3 G-G: the pit\'s 8" side wall under the cased 12WF, to the pit floor\'s underside'
    pb(_W - WT, _W, *span(0), PB, soffit(nos['w']), 'pit:wall', gs); pb(_E, _E + WT, *span(5), PB, soffit(nos['e']), 'pit:wall', gs)
    fs = '8-AB4-12.3 F-F: the 8" wall round the box beam, 4" either side of it, El 284 to the pit floor\'s underside (below the casing)'
    pb(*BOXF[nos['f1']], *span(2), PB, soffit(nos['f1']), 'pit:wall', fs)
    if rw < 0: pb(_w3 - WT, _w3, CB['505'][3], CB['605'][2], PB, soffit(2628), 'pit:wall', gs + ' ("Sim.")')
    else: pb(*BOXF[nos['f2']], *span(3), PB, soffit(nos['f2']), 'pit:wall', fs)
    ds = '8-AB4-12.7 S-S: the 8" wall between two pits, El 284 to the pit floor\'s underside, from column to column (its 2" at the columns\' faces is their fireproofing: not built, RULES 122)'
    for e, k in ((D1, 1), (D2, 4)) + (((F2, 3),) if rw < 0 else ()):
        a_, b_ = (e - WT, e) if e != D2 else (e - WT, e)
        pb(a_, b_, *span(k), PB, TOP, 'pit:wall', ds)
# the floors, 4 1/2", wall to wall, the shafts through them (SCA-7; "3" x 4 1/2" deep" by the columns, 8-AB1-7)
fl = [(_W, D1 - WT, _N, _P6), (D1, BOXF[2627][0], _N, _P6), (_w3, F2 - WT, _N, _P6), (F2, D2 - WT, _N, _P6), (D2, _E, _N, _P6),
      (_W, D1 - WT, _P9, _S), (D1, BOXF[2652][0], _P9, _S), (BOXF[2682][1], D2 - WT, _P9, _S), (D2, _E, _P9, _S)]
SH_ = [(CF('501', 'E'), s_(164, 8), _N, ZN), (CF('502', 'E'), s_(144, 1), _N, ZN), (s_(84, 10), CF('506', 'W'), _N, ZN), (s_(65, 7), CF('507', 'W'), _N, ZN),
       # 508's chain: "42'-6"", 1'-0", 6", 7", 7", 10", 3" off 508; "146'-2"", 1'-10", 8"
       (s_(42, 6), s_(41, 6), _N, _N + 22 * IN), (s_(42, 6), s_(41, 6), _N + 30 * IN, ZN), (s_(41, 0), s_(40, 5), _N, ZN), (s_(39, 10), s_(39, 0), _N, ZN),
       (CF('1001', 'E'), s_(164, 8) - IN / 8, ZS, _S), (CF('1002', 'E'), s_(144, 1), ZS, _S), (s_(63, 1), CF('1007', 'W'), ZS, _S), (s_(42, 6), CF('1008', 'W'), ZS, _S)]
# the pit beams that run on past the columns into four shafts' corners: the floor keeps round their ends (drawn notched)
NOTCH = []
for i, m in enumerate(ms):
    if m['shape'] == '30WF108' and abs(m['a'][0] - m['b'][0]) < 0.1:
        x = m['a'][0]; ze = max((m['a'][1], m['b'][1]), key=abs)
        for h in SH_:
            zc = h[3] if ze < 0 else h[2]
            if h[0] - 0.5 < x < h[1] + 0.5 and abs(ze) > abs(zc) and (ze < 0) == (h[2] < 0):
                hb = SH[m['shape']]['bf'] * IN / 2 + IN
                NOTCH.append((max(x - hb, h[0]), min(x + hb, h[1]), min(zc, ze - IN) if ze < 0 else zc, zc if ze < 0 else ze + IN))
print('pit shafts notched round a beam\'s end:', [[round(v, 3) for v in n] for n in NOTCH])
reg = [(*f_, 1) for f_ in fl]; holes = [(*h, 0) for h in SH_]
for x0, x1, z0, z1, _ in rects_v(reg + holes + [(*n, 1) for n in NOTCH], [(c_[0], c_[1], c_[2], c_[3]) for c_ in COLBOX.values()]):
    pb(x0, x1, z0, z1, PB, PF, 'pit:floor', 'SCA-7, 8-AB4-12.2 C-C: the pit\'s floor, 4 1/2", its top 3\'-0" under El 284', 'slab')
# the 12WF27s under the floors, and 2602, cased 2" round, 3" under (8-AB1-5); the 30WF108s bare (C-C, S-S)
for i, m in enumerate(ms):
    if m['top'] > 281 or m['shape'] not in ('12WF27', '8B13'): continue
    d, bf, tf, tw = dims(m); hz = HZ[i]; ln = LN[i]; w = casing(m)[0]; bot = round(m['top'] - d - COVER_CORE, 4)
    if hz:
        f = (ZN, ZN + w) if ln < 0 else (ZS - w, ZS)        # ("142'-1"", "65'-1"": the casing's face, the shafts' edge)
        pb(m['a'][0], m['b'][0], *f, bot, PB, 'pit:casing', f'8-AB4-12.2 C-C, 8-AB1-5: casing of {m["shape"]} {m["no"]} under the pit floor, 2" round the steel, 3" under it')
    else:
        pb(s_(164, 8) - IN / 8, ln + w / 2 + IN / 16, ZS, _S + WT, bot, PB, 'pit:casing', f'SCA-8, 8-AB1-5: casing of {m["shape"]} {m["no"]} under the pit floor, its shaft side on "164\'-8""')
# the stairs (D-D, E-E): 4'-9" of landing, 3'-2" down in five 7.2" risers and four 9 1/2" treads, 1" nosings; the sloped slab 4 1/2" thick; the
# 6" cheek wall on the pit side from 3'-5" off the column; the bottom step solid to the floor, 1'-4"
U0, U1, SB0, SB1 = 43 * IN, 77 * IN, TOP - 4.5 * IN, PF + 5.5 * IN      # the soffit: from the landing's underside at 3'-7" to 5 1/2" over the floor at 6'-5"
def us(e): return U0 + (SB0 - e) / (SB0 - SB1) * (U1 - U0)
for cid, sg, rw in STAIR:
    z0, z1 = (_N, _N + 53.5 * IN) if rw < 0 else (_S - 53.5 * IN, _S)
    cz0, cz1 = (z1 - 6 * IN, z1) if rw < 0 else (z0, z0 + 6 * IN)
    ss = f'8-AB4-12.2 D-D / E-E: the pit stair at {cid}, five 7.2" risers, four 9 1/2" treads (3\'-2"), 1" nosings, a 4 1/2" sloped slab between the outer wall and a 6" cheek wall'
    def pr(pts, a_, b_): prisms.append(dict(pts=[[round(stair_u(cid, sg, u), 5), round(e, 5)] for u, e in pts], z0=round(a_, 4), z1=round(b_, 4), tag='pit:stair', mat='concrete', src=ss))
    R_ = 0.6; ed = [4.75 + k * 9.5 * IN for k in range(5)]; nose = IN
    e0 = SB0; e1 = TOP - R_
    pr([(us(e0), e0), (ed[0], e0), (ed[0] - nose, e1), (us(e1), e1)], z0, z1)
    for k in range(1, 5):
        t_, b_ = TOP - R_ * k, TOP - R_ * (k + 1)
        if k < 4: pr([(us(t_), t_), (ed[k], t_), (ed[k] - nose, b_), (us(b_), b_)], z0, z1)
        else:                                              # (the bottom step: the sloped slab's foot, and the solid under it)
            um = ed[4] - nose * (t_ - SB1) / (t_ - PF)
            pr([(us(t_), t_), (ed[4], t_), (um, SB1), (U1, SB1)], z0, z1); pr([(U1, SB1), (um, SB1), (ed[4] - nose, PF), (U1, PF)], z0, z1)
    pr([(41 * IN, PF), (U1, PF), (U1, SB1), (U0, SB0), (41 * IN, SB0)], cz0, cz1)
# the A.C. transfer plenums' curbs (SCA-8 "Curb 8-AB1-8"; A-A-14 "8" high conc. curb with 3'-0" high guard rail over"), v2.6.6: 8" x 8" on the beams'
# casing strips along the shafts' edges.  NW: "184'-2"" - "183'-6"", on north along 5634's shaft and east along 5332 to the wall; SW: the corner
# floor's two edges, along 5637 and 5636
cs = 'SCA-8 "Curb 8-AB1-8", A-A-14: "8" high conc. curb with 3\'-0" high guard rail over", 8" wide ('
CURB = [(s_(184, 2), s_(183, 6), -94.167, -80.4062, cs + 'the NW plenum, "8"" between the shaft and "183\'-6"")'), (s_(183, 6), -70.5833, -94.167, -93.5003, cs + 'the NW plenum, along 5332)'),
        (-101.9997, -96.3337, 96.3337, 97.0003, cs + 'the SW corner, along 5637)'), (-97.0003, -96.3337, 97.0003, 101.9997, cs + 'the SW corner, along 5636)')]
for x0, x1, z0, z1, src in CURB: pb(x0, x1, z0, z1, TOP, TOP + 8 * IN, 'curb', src)
gs = 'A-A-14: "3\'-0" high guard rail over" the curb (1 1/2" std pipe, ASSUMED make; unpainted inside the plenums, the user, v2.6.7)'
GUARDS = [dict(pts=[[-80.25, -80.75], [-80.25, -93.8337], [-70.9, -93.8337]], base=round(TOP + 8 * IN, 4), h=3.0, mat='steel', src=gs),
          dict(pts=[[-101.65, 96.6670], [-96.667, 96.6670], [-96.667, 101.65]], base=round(TOP + 8 * IN, 4), h=3.0, mat='steel', src=gs)]

bays = []
for k in range(1, nb + 1):
    s = OBJ[k - 1]
    if s is None: continue
    mk = lab[s] == k
    area = float((mk * np.diff(GZ)[s[0]][:, None] * np.diff(GX)[s[1]][None, :]).sum())
    if area < 0.5: continue
    op = bool((OPENM[s] & mk).sum() > 0.5 * mk.sum())
    bays.append(dict(k=k, bbox=[round(fx(s[1].start), 3), round(fz(s[0].start), 3), round(fx(s[1].stop), 3), round(fz(s[0].stop), 3)], area=round(area, 1),
                     opening=op, why='', top=TOP, t=float(np.median(T[s][mk]))))

out = dict(level='B2', source='SCA-7 rev. 2 / SCA-8 rev. 2 (Concrete plans sub-level 1, El 284\'), registered on the columns; 8-AB1-5, 8-AB3-4, 8-AB4-12',
           raster_in=R * 12, slabs=slabs, casings=casings, boxes=boxes, polys=polys, prisms=prisms, guards=GUARDS, walls=[], stairs=[], steps=[], ramps=RAMPS, bays=bays, openings=openlog,
           zones=[dict(x0=z[0], x1=z[1], z0=z[2], z1=z[3], t=z[4], what=z[5]) for z in ZONES])
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from joints import close; close(out, 'b2')     # v2.6.9
sys.path.insert(0, os.path.join(ROOT, 'tools', 'plans')); import casing_ends; casing_ends.apply('b2', out, L['members'])          # (v2.8.8)
json.dump(out, open(os.path.join(ROOT, 'data', 'tower_a', 'b2_concrete.json'), 'w'), indent=0)
from collections import Counter
print(len(bays), 'bays,', len(openlog), 'openings,', len(slabs), 'slab pieces', dict(Counter(round(s['t'] * 12, 1) for s in slabs)), ';', len(casings), 'casing pieces;',
      dict(Counter(b['tag'] for b in boxes)), 'boxes')

if '--check' in sys.argv:
    # the built openings (red), thickness (shaded), pits (blue) over each sheet, rectified
    for path, A, name, box, p in ((SCA7, A7, 'core', (-70, -46, 70, 46), 22), (SCA8, A8, 'floor', (-107, -107, 107, 107), 14)):
        A = np.array(A); M = np.array([[A[0, 0] / p, A[0, 1] / p, A[0] @ [box[0], box[1], 1]], [A[1, 0] / p, A[1, 1] / p, A[1] @ [box[0], box[1], 1]]])
        g = cv2.cvtColor(cv2.warpAffine(cv2.imread(path, 0), M, (int((box[2] - box[0]) * p), int((box[3] - box[1]) * p)), flags=cv2.INTER_AREA | cv2.WARP_INVERSE_MAP, borderValue=255), cv2.COLOR_GRAY2BGR)
        P = lambda x, z: (int((x - box[0]) * p), int((z - box[1]) * p))
        ov = g.copy(); col = {4.5: (255, 255, 255), 5.0: (230, 230, 170), 6.0: (200, 230, 200), 6.5: (160, 160, 255), 7.0: (140, 140, 255), 8.0: (150, 220, 150), 12.0: (120, 170, 250), 16.0: (90, 120, 240), 18.0: (60, 60, 220)}
        for s in slabs: cv2.rectangle(ov, P(s['x0'], s['z0']), P(s['x1'], s['z1']), col.get(round(s['t'] * 12, 1), (200, 200, 200)), -1)
        g = cv2.addWeighted(g, 0.6, ov, 0.4, 0)
        for o in openlog: cv2.rectangle(g, P(o['x0'], o['z0']), P(o['x1'], o['z1']), (0, 0, 255), 2)
        for b in boxes:
            if b['tag'].startswith('pit') and b['tag'] != 'pit:casing': cv2.rectangle(g, P(b['x0'], b['z0']), P(b['x1'], b['z1']), (255, 80, 0) if b['tag'] == 'pit:wall' else (200, 160, 0), 1)
        for q_ in polys: cv2.polylines(g, [np.array([P(*a) for a in q_['pts']])], True, (200, 0, 200), 2)
        cv2.imwrite(f'/home/claude/work/b2c/chk_{name}.png', g)
