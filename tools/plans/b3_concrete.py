"""Tower A, B3 (sub-level 2, El 274'-0") concrete (v2.5.9): the slab over the B3 framing, the beams' casings, the band over the wall
and the corridor's ramps, from SCA-5 rev. 2 (the core, 1/4") and SCA-6 rev. 2 (the floor, 1/8"), each registered on the tower's columns,
and the B3 framing (data/tower_a/b3_framing.json).
What stands through the concrete is read off the built site, each solid's own footprint (RULES 117; tools/plans/band_dump.ts):
  npx esbuild tools/plans/band_dump.ts --bundle --platform=node --format=esm --outfile=/tmp/band_dump.mjs --loader:.json=json
  Q="$(python3 tools/plans/b3_concrete.py --query)" OUT=/tmp/b3band2.json node /tmp/band_dump.mjs
usage: python3 tools/plans/b3_concrete.py /tmp/b3band2.json  -> data/tower_a/b3_concrete.json
       (--sheet: the bays' contact sheets; --check: the built openings and zones drawn over the scans, work/b3c/chk_*.png)

The sheets' notes.  SCA-5: 1. slab thickness 5" stone concrete, f'c 4000 psi, unless noted; 4. reinforcing 8-AB4-11.5, 8-AB1-10 at
the ends of raised steel beams; 5. "Beams are encased in concrete, unless otherwise shown.  For details see 8-AB1-5"; 7. for the floor
outside the core see SCA-6.  SCA-6: 1. slab thickness 4 1/2" unless noted; 4. beams encased unless otherwise shown, 8-AB1-5; 6. sections
8-AB4-11.  A-A-12 note 5: the finish floor is the top of the slab, El 274'-0".  So the slab's top is El 274'-0" (4" over the typical
beams' tops, SA-5 note 1), its thickness as the sheets mark it (below).
Casings (8-AB1-5.1 Detail A, "At WF beam" / "At box beam" / "At channel"): 2" round the steel (sides and soffit, "typ. unless noted"),
up to the slab's underside; the soffit 3" in the core (8-AB3-2.1 note 1: "b = 3" in Tower A cores, floor 9 & below", as B5).
The (+4) members (El 274'-4", v2.6.1) stand 4" over the slab, the slab 8" round them (8-AB3-8.1 - 8.3, the elevator pit
sections A-A, B-B, F-F, G-G: the top flange over the slab, the bottom flange cased 2" under it): every bay
of the core framed by a (+4) member is 8" (SCA-5's "8"" marks in those bays).
No concrete round the columns, no walls (RULES 122: the columns get CMU, the walls come with the architecture); each piece stops on the
column's outline.  Openings: the boxes the sheets cross corner to corner, each edge from its string where the sheet gives one, else the
casing face of the beam it is drawn on (RULES 118).
The band over the wall (8-AB4-11.1 - 11.3, the sections at El 274): 11" (B-B, C-C, G-G ...), from 1'-7" inside the exterior column
reference line (|x|, |z| = 102.0; C-C "1'-7" unless shown", the openings' outer edges, D-D) to 1'-9" outside it (105.333, "1'-9""
plaza side), square round the corners (as B4, the user v2.3.3); along the south wall 18" (SCA-6 "G" "18" thick", "End of 40" x 18"
conc. section": 40" = 1'-7" + 1'-9", from corner column to corner column).  The user (v2.5.9): the south face has no slab running out
(the refrigeration plant is several floors tall there), the band goes between the columns -- SCA-6's 40" section ends 6 1/4" past the
columns' outer plates (105.333 vs 104.812): built as drawn, flagged.
The corridor north of the core (SCA-6, A-A-12): "Ramp up" 6" over 12'-0" from "(+0)" to "(+6")" at "193'-5"", the corridor 6'-0" wide
to "100'-5""; the "(+6")" floor beyond it to the band; the passage east to the ramp down to "(+0)" at "73'-9"" ("95'-4"", "4'-6"").

Method (as B5): the plan in a raster whose lines include every true face; every beam's casing strip and every column is a wall; the
rest falls into bays; each bay's reading (thickness, opening) from the lists below, located by a point inside it."""
import json, os, sys
import numpy as np, cv2
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
IN = 1 / 12
SCA5, SCA6 = '/tmp/SCA-5.png', '/tmp/SCA-6.png'       # (PNG copies of SCA-5_revision-2.tif / SCA-6_revision-2.tif)
FIT5 = [24.9259, 3262.5718, 24.9928, 1670.667]          # SCA-5 (1/4"): 9 core columns, rms 2.1 px (1")
FIT6 = [12.469539646070032, 3037.4250403298256, 12.459432705684732, 1631.3887005661165]   # SCA-6 (1/8"): 106 columns, rms 1.4 px
TOP = 274.0                                              # the slab's top (A-A-12 note 5; 4" over the typical beams)
T_CORE, T_FLOOR = 5.0, 4.5                               # inches (SCA-5 note 1, SCA-6 note 1)
COVER, COVER_CORE = 2 * IN, 3 * IN
R = IN
REF = 103.583
def s_(ft, inch=0.0): return REF - (ft + inch / 12)
BANDE = round(REF - 19 * IN, 4)                          # 102.0: the band's inner edge (C-C "1'-7""), the wall openings' outer edges
OUTE = round(REF + 21 * IN, 4)                           # 105.333: its outer edge ("1'-9"")
T_BAND, T_BAND_S = 11.0, 18.0
CC = 97.448                                              # the corner columns' outer faces along each wall (as B4)
CORE = (-66.9, -43.9, 66.9, 43.9)                        # SCA-5's extent: the core to its outer beams' casings

QUERY = [[-106, -106, 106, 106, 270.5, 274.6, 'cols', '^col:(core|interior)'],
         [-106, -106, 106, 106, 270.5, 274.6, 'wall', '^(col:perimeter|brace:)'],
         [-106, -106, 106, 106, 273.0, 274.6, 'clips', '^str:b3:conn:.*:top$']]
if len(sys.argv) > 1 and sys.argv[1] == '--query':
    print(json.dumps(QUERY)); sys.exit(0)
BANDQ = json.load(open(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else '/tmp/b3band2.json'))
L = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'b3_framing.json')))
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
# the pipe framing inside the two pipe shafts (SCA-5 draws the shafts' crossed boxes round it): the channels at 503 (8CH8.5) and the
# 8I23.0 / 10WF21 frame by 1003 (El 273'-7"): steel in an opening, not cased
UNCASED = {i for i, m in enumerate(ms) if m['no'] is None}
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
CLASS_B = [272.15, 272.32, 272.59, 272.75, 272.92, 273.32]       # the classes' steel bottoms (18", 16", 12", 10", 8", the (+4) 12WF50s)
def casing(m):
    d, bf, tf, tw = dims(m)
    b = m['top'] - d; cb = max((c for c in CLASS_B if c <= b + 0.02), default=b)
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
# ---------------------------------------------------------------- thickness zones (SCA-6, painted in order; edges on the beam lines,
# which lie on the 10 ft grid round the core; each: x0, x1, z0, z1, inches, what)
B = BANDE
ZONES = [
    # the north wall: "8"" in every bay to the dashed line "193'-5""
    (-B, B, -B, s_(193, 5), 8, 'SCA-6: "8"" bays along the north wall, to the dashed line "193\'-5""'),
    (-B, -70, -80, -72.584, 8, 'SCA-6: "8"" south of the NW shafts, to 5690'),
    (-70, -60, s_(193, 5), -72.584, 8, 'SCA-6: "8" #6@10 T&B" between 5700 and 5701'),
    # the west wall
    (-B, -84, -40, -20, 8, 'SCA-6: "8"" (#5@10 / #6@10 T&B) between the wall and 5337, beside the plenum shafts'),
    (-B, -66.084, -20, -10, 8, 'SCA-6: "8"" between 5568 and 5704'),
    (-B, -66.084, -10, 10, 5, 'SCA-6: "5"" between 5704 and 5704'),
    (-B, -66.084, 10, 20, 8, 'SCA-6: "8"" between 5704 and 5568'),
    (-B, -84, 20, 40, 12, 'SCA-6: "12"" between the wall and 5337, beside the plenum shafts'),
    # the south half: "8"" (#6@10 / #5@10 / #4@10 T&B) in every bay
    (-B, B, 40, B, 8, 'SCA-6: "8"" bays south of the core'),
    (-B, -90, 40, 80, 16, 'SCA-6: "16"" between the west wall and the 12WF79 line (circled beams, note 8; "1\'-4" slab see SCK-57")'),
    (-90, -80, 40, 72.583, 12, 'SCA-6: "12" #8@5T #6@5B" between 5682 and 5683'),
    (-90, -60, 72.583, 80, 12, 'SCA-6: "12"" south of 5693'),
    (-70, -50, 72.583, 95.666, 12, 'SCA-6: "12" #8@10 T&B" by the SW shafts'),
    (-90, -50, 95.666, B, 18, 'SCA-6: "18" 12-#11@5 T&B" along the south wall\'s west part'),
    (-B, -90, 90, B, 18, 'SCA-6: "18"" in the SW corner'),
    # the south-east
    (80, B, 40, 50, 5, 'SCA-6: "5"" (14 1/2" #4@12) south-east bay'),
    (95, B, 40, 50, 8, 'SCA-6: "8"" against the east wall'),
    (80, B, 50, 70, 8, 'SCA-6: "8"" (v2.5.10: read against the sheet\'s own 6" and 8" marks, the user: "i see both in different places"; the "6"" marks are the F shaft\'s edges)'),
    (80, B, 70, 90, 12, 'SCA-6: "12""'),
    (80, 90, 90, B, 12, 'SCA-6: "12""'),
    (90, B, 90, B, 16, 'SCA-6: "16"" in the SE corner'),
    # the east wall: "5"" from the core to the 5331 / 5333 line, "8"" between it and the wall ("14'-3"", its casing's face), north row "8""
    (66.041, B, -40, -30, 8, 'SCA-6: "8"" north-east row'),
    (66.041, 90, -30, 40, 5, 'SCA-6: "5"" between the core and the 12WF79 line'),
    (66.041, 71.4, 30, 40, 8, 'SCA-6: "8"" north of the A.C. shaft by 1008, to 5332'),
    (90, B, -30, 10, 8, 'SCA-6: "8"" between the 12WF79 line ("14\'-3"") and the east wall'),
    (90, B, 10, 40, 5, 'SCA-6: "5""'),
    (90, B, s_(193, 5), -40, 8, 'SCA-6: "8"" along the east wall north of the core'),
    # the core: "5"" unless noted (SCA-5 note 1), the corridor through it "8""
    (-3.0, 3.208, -43.9, 43.9, 8, 'SCA-5: "8"" in the corridor through the core'),
]
# bays of the core marked "8"" that no (+4) member frames: (x, z, inches, what)
THICK_AT = [(9.0, -8.5, 8, 'SCA-5: "8" #5@10 T&B" north of 2645')]

# ---------------------------------------------------------------- openings: a point inside, and the edges the strings give (None: the
# bay's own edge, the casing face of the beam it is drawn on).  The wall shafts framed by the 5332 headers are added below.
def O(x, z, what, W=None, E=None, N=None, S=None): return dict(at=(x, z), what=what, W=W, E=E, N=N, S=S)
# v2.6.1 (the user: "most of the slab openings are not perfectly consistent across each level"): every edge read again on SCA-3 / SCA-5 /
# SCA-7 side by side.  An edge with a string takes it; beside a core column the edge stands 3" off its face (the sheets' "3"" at every box
# column's shaft, 8-AB1-6 / 8-AB1-7); else the casing's face.  The same string gives the same edge on every level.
def CF(cid, side):
    r = COLBOX[cid]; return round(r[1] + 0.25, 4) if side == 'E' else round(r[0] - 0.25, 4)
_N, _S = s_(146, 2), s_(61, 0)
OPEN = [
    # SCA-5, the north row
    O(-63.0, -40.5, 'SCA-5: the shaft east of 501, 3" off 501 to "164\'-8"", "146\'-2""', W=CF('501', 'E'), E=s_(164, 8), N=_N),
    O(-42.6, -40.5, 'SCA-5: the shaft east of 502, 3" off 502 to "144\'-1"", "146\'-2"" / 5 1/4" off 2659 (its casing)', W=CF('502', 'E'), E=s_(144, 1), N=_N),
    O(-6.1, -40.5, 'SCA-5: the narrow shaft by 504, from "110\'-4"" to 3" off 504, "146\'-2""', W=s_(110, 4), E=CF('504', 'W'), N=_N),
    O(21.0, -40.5, 'SCA-5: the shaft west of 506, "84\'-10"" to 3" off 506, "146\'-2""', W=s_(84, 10), E=CF('506', 'W'), N=_N),
    O(41.0, -40.5, 'SCA-5: the shaft west of 507, "65\'-7"" to 3" off 507, "146\'-2"" / 5 1/4" off 2662 (v2.6.1: it had been left out)', W=s_(65, 7), E=CF('507', 'W'), N=_N),
    # SCA-5, the openings at col 508: the chain from 508's centre line "37'-10"": 11" | 3" | 10" | 7" | 7" | 6" | 1'-0" (SCA-7 writes it whole:
    # "42'-6"", "41'-0""), "146'-2"" | 1'-10" | 8"
    O(61.6, -41.6, 'SCA-5: the openings at col 508 (the chain, "146\'-2"", 1\'-10")', W=s_(42, 6), E=s_(41, 6), N=_N, S=_N + 22 * IN),
    O(61.6, -39.5, 'SCA-5: the openings at col 508 (the chain, 8" past the one north of it)', W=s_(42, 6), E=s_(41, 6), N=_N + 30 * IN),
    O(62.9, -40.3, 'SCA-5: the openings at col 508 (the chain, "41\'-0"", 7")', W=s_(41, 0), E=s_(40, 5), N=_N),
    O(64.1, -40.3, 'SCA-5: the openings at col 508 (the chain, 10", 3" off 508)', W=s_(39, 10), E=s_(39, 0), N=_N),
    # SCA-5, the corners of the core (the A/C shafts): "7"" each side of 2617 / 2719's centre lines between the two of a pair
    O(-62.0, -32.0, 'SCA-5: the shaft by 601, "169\'-2"" to "162\'-9"", "141\'-1"" to 7" off 2617\'s centre line', W=s_(169, 2), E=s_(162, 9), N=s_(141, 1), S=-25.584 - 7 * IN),
    O(-62.0, -23.0, 'SCA-5: the shaft south of it, "169\'-2"" to "162\'-9"", 7" off 2617\'s centre line to "124\'-3""', W=s_(169, 2), E=s_(162, 9), N=-25.584 + 7 * IN, S=s_(124, 3)),
    O(-62.0, 23.0, 'SCA-5: the shaft by 901, "169\'-2"" to "162\'-9"", "82\'-11"" to 7" off 2719\'s centre line', W=s_(169, 2), E=s_(162, 9), N=s_(82, 11), S=25.583 - 7 * IN),
    O(-62.0, 31.0, 'SCA-5: the shaft south of it, "169\'-2"" to "162\'-9"", 7" off 2719\'s centre line to "66\'-1""', W=s_(169, 2), E=s_(162, 9), N=25.583 + 7 * IN, S=s_(66, 1)),
    # SCA-5, the middle of the core
    O(-19.0, -30.0, 'SCA-5: the shaft between 603 and 604 ("8-AB1-6"), "127\'-11"" to "107\'-3"", "141\'-3 1/2"" to "127\'-7 1/2""', W=s_(127, 11), E=s_(107, 3), N=s_(141, 3.5), S=s_(127, 7.5)),
    O(8.5, -17.5, 'SCA-5: the opening east of 2685, "99\'-11"" to "90\'-0"", "126\'-8 1/2"" to "116\'-3 1/2"" (3121\'s casing)', W=s_(99, 11), E=s_(90, 0), N=s_(126, 8.5), S=s_(116, 3.5)),
    O(15.4, -20.5, 'SCA-5: the narrow opening, "89\'-1"" to "87\'-4"", "126\'-8 1/2"" to "121\'-4 1/2""', W=s_(89, 1), E=s_(87, 4), N=s_(126, 8.5), S=s_(121, 4.5)),
    O(-8.0, 2.0, 'SCA-5: FE 50\'s hoistway ("Sim. to 8-AB3-8"), "116\'-9"" to "107\'-3"", "107\'-0"" to "97\'-1"", the 8" sill strip (-2") south of it', W=s_(116, 9), E=s_(107, 3), N=s_(107, 0), S=s_(97, 1)),
    O(12.5, 4.0, 'SCA-5: the opening west of 805 (8-AB3-53), "92\'-2"" to "90\'-0"", "101\'-3 1/2"" to "96\'-11 1/2"" (v2.6.4: misread 97\'-1 1/2" in v2.6.1; B5 and B4 have the same four)', W=s_(92, 2), E=s_(90, 0), N=s_(101, 3.5), S=s_(96, 11.5)),
    O(-19.0, 31.0, 'SCA-5: the shaft between 903 and 904, "127\'-11"" to "107\'-3"", "79\'-6 1/2"" to "65\'-10 1/2""', W=s_(127, 11), E=s_(107, 3), N=s_(79, 6.5), S=s_(65, 10.5)),
    O(19.0, 31.0, 'SCA-5: the shaft by 906, "89\'-2"" (2731\'s casing) to "79\'-3"" (2550\'s), "79\'-6 1/2"" to 2667\'s casing', W=s_(89, 10), E=s_(79, 3), N=s_(79, 6.5)),
    O(9.0, 36.0, 'SCA-5: the opening south of the (+4) bays, "99\'-11"" to "89\'-10"", from "70\'-10 1/2"" to 2667\'s casing (5 1/4")', W=s_(99, 11), N=s_(70, 10.5), S=38.104 - 5.25 * IN),
    O(-24.0, 22.3, 'SCA-5: the opening north of 903, "128\'-8"" to 2693\'s casing, from "82\'-0 1/2""', W=s_(128, 8), E=s_(126, 5), N=s_(82, 0.5)),
    O(-21.85, 22.3, 'SCA-5: the 8" opening east of 2693\'s casing, from "82\'-0 1/2"" (v2.6.1: it had been left out)', W=s_(125, 9), E=s_(125, 1), N=s_(82, 0.5)),
    # SCA-5, the south row
    O(-62.7, 40.5, 'SCA-5: the shaft east of 1001, 3" off 1001 to "164\'-8"", "61\'-0""', W=CF('1001', 'E'), E=s_(164, 8), S=_S),
    O(-42.8, 40.5, 'SCA-5: the shaft east of 1002, 3" off 1002 to "144\'-1"", "61\'-0""', W=CF('1002', 'E'), E=s_(144, 1), S=_S),
    O(6.2, 40.5, 'SCA-5: the narrow opening east of 1005, 1\'-0" wide to "96\'-10"", "61\'-0""', W=s_(96, 10) - 1.0, E=s_(96, 10), S=_S),
    O(19.0, 40.5, 'SCA-5: the shaft west of 1006, "89\'-7"" to 3" off 1006, "61\'-0""', W=s_(89, 7), E=CF('1006', 'W'), S=_S),
    O(42.3, 40.5, 'SCA-5: the shaft west of 1007, "63\'-1"" to 3" off 1007, "61\'-0""', W=s_(63, 1), E=CF('1007', 'W'), S=_S),
    O(62.7, 40.5, 'SCA-5: the shaft west of 1008, "42\'-6"" to 3" off 1008, "61\'-0""', W=s_(42, 6), E=CF('1008', 'W'), S=_S),
    # SCA-6, the floor
    O(-96.0, -85.0, 'SCA-6: the NW shaft between 5674 and 5675 ("G")'),
    O(-85.0, -85.0, 'SCA-6: the shaft between 5674 and 5675'),
    O(-75.0, -85.0, 'SCA-6: the shaft between 5674 and 5675'),
    O(-96.0, 85.0, 'SCA-6: the SW shaft between 5675 and 5674 ("C")'),
    O(-85.0, 85.0, 'SCA-6: the shaft between 5675 and 5674'),
    O(-75.0, 85.0, 'SCA-6: the shaft between 5675 and 5674'),
    O(-75.0, -35.0, 'SCA-6: the A/C plenum shaft west of the core, "187\'-7""'),
    O(-75.0, -25.0, 'SCA-6: the A/C plenum shaft west of the core'),
    O(-75.0, 25.0, 'SCA-6: the A/C plenum shaft west of the core'),
    O(-75.0, 35.0, 'SCA-6: the A/C plenum shaft west of the core'),
    # (v2.6.7, the audit: these two had been opened over their whole bays; SCA-6 crosses a small box in each, A-A-13's "A.C. shaft"; B2 the same)
    O(68.7, -25.6, 'SCA-6 / A-A-13: the A.C. shaft east of 608 (8-AB1-7.1), 3" off 608 to 5332\'s casing, "130\'-9"" to "127\'-7 1/2"" (3\'-1 1/2", as B2)', W=CF('608', 'E'), N=s_(130, 9), S=s_(130, 9) + 3.125),
    O(69.0, 37.0, 'SCA-6 / A-A-13: the A.C. shaft by 1008, "36\'-8"" to 4" off 5332 ("32\'-2""), "68\'-1"" to 5345\'s casing', W=s_(36, 8), N=s_(68, 1)),
    O(85.0, -98.0, 'SCA-6: the north-east stair, "24\'-3"" to the 12WF line, to the band (B-B / D-D)', W=s_(24, 3)),
    O(92.5, -99.0, 'SCA-6: the shaft north of 5678, 5698\'s casing to "9\'-8"" (v2.6.7: it had run on to the next beam)', E=s_(9, 8)),
    # (v2.21.0: this one, the shaft south of Stair J-4 (E 22'-11" - 19'-11", N 196'-10" - 195'-8") and the 3'-6" opening by 224 - 230 are put right on the JSON by b3_slab_v221.py, the ramps and the (+6") floors too)
    O(52.5, -92.5, 'SCA-6: the small opening, "52\'-5"" to "49\'-9"", "196\'-8"" to "195\'-3"" (SCA-8 the same)', W=s_(52, 5), E=s_(49, 9), N=s_(196, 8), S=s_(195, 3)),
    O(25.0, -96.3, 'SCA-6: the shaft between the two 5332 headers north of the corridor\'s passage (one box crossed over both)'),
]
# the wall shafts: each 5332 header frames one between it and the band (D-D: the band's inner edge 1'-7" in from the line)
for m in ms:
    if m['no'] != 5332: continue
    (ax_, az_), (bx_, bz_) = m['a'], m['b']
    hz = abs(bx_ - ax_) > abs(bz_ - az_)
    if hz: x, z = (ax_ + bx_) / 2, (az_ + np.sign(az_) * BANDE) / 2
    else: x, z = (ax_ + np.sign(ax_) * BANDE) / 2, (az_ + bz_) / 2
    if (abs(az_) if hz else abs(ax_)) < 94.5: continue      # (the 5332s at the shafts' rows, z +-80 / +-90, frame those shafts)
    OPEN.append(O(round(x, 3), round(z, 3), f'SCA-6: the shaft along the wall behind 8B13 5332 ({"z" if hz else "x"} {az_ if hz else ax_:g}), to the band', E=(s_(107, 3) if hz and -10 < x < 0 and z < 0 else None)))      # (SCA-6 "107'-3"": the shaft by the corridor stops at its west side)

# v2.6.7: where an opening's string stands up to 3 1/2" off the casing of the beam beside it, that casing comes out to the string: one flush face from
# the slab's top to the casing's soffit (the user, v2.6.1: "if something had to be slightly thicker to line up its okay"; as B2)
NFL = 0
for o in OPEN:
    e = {k_: o[k_] for k_ in 'WENS'}; x_, z_ = o['at']
    for k_, hz_, sg in (('W', False, 1), ('E', False, -1), ('N', True, 1), ('S', True, -1)):
        if e[k_] is None: continue
        for i, m in enumerate(ms):
            if i in UNCASED or HZ[i] != hz_: continue
            face = BAND[i][1] if sg > 0 else BAND[i][0]; c_ = x_ if hz_ else z_
            if not (SPAN[i][0] - 0.1 < c_ < SPAN[i][1] + 0.1): continue
            if 0.004 < (e[k_] - face) * sg <= LIM: BAND[i] = (BAND[i][0], e[k_]) if sg > 0 else (e[k_], BAND[i][1]); NFL += 1; print('casing out to the opening:', m['no'], k_, round((e[k_] - face) * sg * 12, 2), 'in')
# the corridor's ramps and its "(+6")" floor (SCA-6, A-A-12); on the slab
RAMPS = [dict(x0=s_(106, 5), x1=s_(100, 5), z_low=s_(181, 5), z_high=s_(193, 5), bot=TOP, rise=0.5,
              src='SCA-6 (A-A-12): "Ramp up" 6" over 12\'-0" from "(+0)" to "(+6")" at "193\'-5"", the corridor 6\'-0" wide to "100\'-5""'),
         dict(axis='x', z0=None, z1=s_(193, 3), x_low=s_(73, 9), x_high=s_(95, 4), bot=TOP, rise=0.5,
              src='SCA-6: "Ramp up" in the passage north of the core, 4\'-6" wide from "193\'-3"", from "(+0)" at "73\'-9"" to "(+6")" at "95\'-4""')]
RAMPS[1]['z0'] = round(RAMPS[1]['z1'] - 4.5, 4)
PADS = [((s_(106, 5), s_(100, 5), -BANDE, s_(193, 5)), 'SCA-6: the corridor\'s "(+6")" floor from the ramp\'s top to the band (as B4: the user, v2.3), a 6" topping'),
        ((s_(100, 5), s_(95, 4), RAMPS[1]['z0'], RAMPS[1]['z1']), 'SCA-6: the passage\'s "(+6")" floor between the corridor and the ramp, a 6" topping'),
        # v2.5.10 (the user: "you can, thats fine"): the two rooms north of the passage, SCA-6 "10'-5 1/2" (+6")" and "10'-6" (+6")"
        # (closets on A-A-12), between the shafts by 104 / 105 (their casing faces) and from the passage's north side to the band
        ((s_(106, 5), 20.667, -BANDE, RAMPS[1]['z0']), 'SCA-6: the rooms north of the passage, "10\'-5 1/2" (+6")" and "10\'-6" (+6")" (closets on A-A-12), a 6" topping (the user, v2.5.10)')]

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
TX += [s_(116, 9), s_(107, 3), CF('503', 'E'), s_(118, 3), CF('1003', 'E'), CF('1004', 'W')]; TZ += [s_(97, 1), s_(97, 1) + 8 * IN, _N, _S]
for (x0, x1, z0, z1), _ in PADS: TX += [x0, x1]; TZ += [z0, z1]
# the clips' legs that stand up to the floor's top (101B / 102B "top" angles 4" over the beam): the concrete stops on their bottoms
# round them, so their tops are the floor (v2.5.11: no two faces in one plane)
FOOT = [(p['lo'][0], p['hi'][0], p['lo'][2], p['hi'][2], p['lo'][1]) for p in L['conn_parts'] if p['hi'][1] > TOP + 2e-3 and p['lo'][1] < TOP - 1e-4]      # (v2.6.9: what ends level with the floor is 1/8" under it, framing.ts: the slab runs over it)
def built(f_):
    """the same leg where the build stands it (v2.6.1: eight ends at the wall's corners move 1 1/2" in with their beam, off a brace's plate)"""
    for d in BANDQ['clips']:
        b_ = (d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2])
        if all(abs((b_[k + 1] - b_[k]) - (f_[k + 1] - f_[k])) < 1e-3 for k in (0, 2)) and 1e-3 < abs(b_[0] - f_[0]) + abs(b_[2] - f_[2]) < 3.1 * IN and d['hi'][1] > -28.001:
            return (*b_, f_[4])
    return f_
FOOT = [built(f_) for f_ in FOOT]
for f_ in FOOT: TX += [f_[0], f_[1]]; TZ += [f_[2], f_[3]]
CH = [i for i in UNCASED if ms[i]['shape'] in ('8CH8.5', '10WF21')]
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
    if any(v is None for v in ed.values()):
        # a string that falls in the casing of the beam the opening is drawn on (within 1'-6" outside the bay) is read to that casing's
        # face, the bay's own edge: no beam left bare in a shaft (RULES 118: the beam it is drawn on)
        pj, pi = iz(o['at'][1]), ix(o['at'][0])
        ii = np.nonzero(Bm[pj])[0]; jj = np.nonzero(Bm[:, pi])[0]
        own = dict(W=fx(ii.min()), E=fx(ii.max() + 1), N=fz(jj.min()), S=fz(jj.max() + 1))
        for sd, sg in (('W', -1), ('E', 1), ('N', -1), ('S', 1)):
            v = ed[sd]
            if v is not None and 0.01 < (v - own[sd]) * sg < 1.5: snapped.append(f'{sd} {v:.3f} -> the casing face {own[sd]:.3f}'); ed[sd] = None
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
    else:
        mk = np.ones((NZ, NX), bool)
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
# the two pipe shafts: the sheet's whole crossed box, their framing (uncased) inside it (v2.6.1: they had stopped at the channels' backs)
def casing_edge(no, side, x):
    """the casing face of member `no` nearest x, on its north (-) or south (+) side"""
    c = [i for i, m in enumerate(ms) if m['no'] == no and HZ[i] and min(m['a'][0], m['b'][0]) - 1 < x < max(m['a'][0], m['b'][0]) + 1]
    return BAND[c[0]][0 if side < 0 else 1]
for (x0, x1, z0, z1, what) in [(CF('503', 'E'), s_(118, 3), _N, casing_edge(2660, -1, -19.0), 'SCA-5: the steam shaft at 503 (pipe supports, 20-AB-13), 3" off 503 to "118\'-3"", "146\'-2"" to 4 3/4" off 2660\'s centre line; 20-A-1\'s channels in it'),
                                (CF('1003', 'E'), CF('1004', 'W'), casing_edge(2666, 1, -15.0), _S, 'SCA-5: the pipe shaft between 1003 and 1004, 3" off each, from 2666\'s casing to "61\'-0"", its 8I23.0 / 10WF21 framing inside it')]:
    mk = np.zeros((NZ, NX), bool); mk[iz(z0):iz(z1), ix(x0):ix(x1)] = True; mk &= ~colm & inside_b
    OPENM |= mk
    openlog.append(dict(what=what, x0=round(x0, 4), x1=round(x1, 4), z0=round(z0, 4), z1=round(z1, 4), bay=None, strings={}))
SILL = (s_(116, 9), s_(107, 3), s_(97, 1), s_(97, 1) + 8 * IN)      # FE 50's sill strip, 8" wide, its top 2" down ("(-2)")

# ---------------------------------------------------------------- thickness (inches) per cell
T = np.where(core_cell, T_CORE, T_FLOOR)
ZSRC = np.full((NZ, NX), -1, np.int16)
for n, (x0, x1, z0, z1, t, what) in enumerate(ZONES):
    mk = (CXX > x0) & (CXX < x1) & (CZZ > z0) & (CZZ < z1)
    mk &= core_cell if what.startswith('SCA-5') else ~core_cell          # (each sheet its own part: SCA-5 the core, SCA-6 the floor)
    T = np.where(mk, t, T); ZSRC[mk] = n
# the core's bays framed by a (+4) member: 8" (8-AB3-8); the bays THICK_AT names
PLUS4 = {i for i, m in enumerate(ms) if abs(m['top'] - TOP - 4 * IN) < 1e-3}; assert len(PLUS4) == 20
bayT = {}
for k in range(1, nb + 1):
    s = OBJ[k - 1]
    if s is None: continue
    s2 = (slice(max(s[0].start - 3, 0), min(s[0].stop + 3, NZ)), slice(max(s[1].start - 3, 0), min(s[1].stop + 3, NX)))
    m_ = lab[s2] == k
    ring = ndimage.binary_dilation(m_, iterations=2) & ~m_
    rm = set(int(v) for v in mem[s2][ring] if v >= 0)
    cx_, cz_ = (fx(s[1].start) + fx(s[1].stop)) / 2, (fz(s[0].start) + fz(s[0].stop)) / 2
    if in_core(cx_, cz_) and rm & PLUS4: bayT[k] = (8.0, 'SCA-5 / 8-AB3-8: a bay framed by a (+4) member, 8"')
for (x, z, t, what) in THICK_AT:
    k = bay_at(x, z)
    if k: bayT[k] = (float(t), what)
for k, (t, _) in bayT.items(): T[lab == k] = np.maximum(T[lab == k], t)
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
# the slab: every cell inside the band's edge but the columns and openings
slabm = inside_b & ~colm & ~OPENM
# v2.6.1: the (+4) members stand 4" over the slab (El 274'-4": the user; 8-AB3-8.1 A-A / B-B), their webs through it: the slab whole round them
TOPC = np.full((NZ, NX), TOP)
TOPC[iz(SILL[2]):iz(SILL[3]), ix(SILL[0]):ix(SILL[1])] = TOP - 2 * IN
for (x0, x1, z0, z1, b0) in FOOT:
    mk = np.zeros((NZ, NX), bool); mk[iz(z0):iz(z1), ix(x0):ix(x1)] = True
    TOPC = np.where(mk, np.minimum(TOPC, round(b0, 5)), TOPC)
slabs = []
for t in sorted(set(T[slabm].tolist())):
    for tc in sorted(set(TOPC[slabm & (T == t)].tolist())):
        for i0, j0, i1, j1 in rects(slabm & (T == t) & (TOPC == tc)):
            slabs.append(dict(x0=round(fx(i0), 4), z0=round(fz(j0), 4), x1=round(fx(i1), 4), z1=round(fz(j1), 4), top=round(tc, 5), t=round(t * IN - (TOP - tc), 5)))
# the band's thickness where a casing runs out under it to the wall's face (south: 18")
TBD = np.where((CZZ > BANDE) & (np.abs(CXX) < CC), T_BAND_S, T_BAND)
casings = []
KEEP = set()   # v2.6.6 (the user): the box beams 91 / 93 across the open elevator shafts (16 / 17, 6 / 7) are bare, as at B2
for i in order:
    if i in UNCASED: continue
    m = ms[i]; _, bot = casing(m)
    cm = (mem == i) & inside & ~colm & ~OPENM
    if not cm.any(): continue
    ceil = np.round(np.where(inside_b, TOP - T * IN, TOP - TBD * IN), 4)
    if i in KEEP: ceil = np.where(OPENM, round(m['top'] + COVER, 4), ceil); cm = (mem == i) & inside & ~colm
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
region = [(-E, E, -E, E, 1), (-CC, CC, BANDE, E, 2), (-BANDE, BANDE, -BANDE, BANDE, 0)]
FB = [f_ for f_ in FOOT if max(abs((f_[0] + f_[1]) / 2), abs((f_[2] + f_[3]) / 2)) > BANDE]
for k, f_ in enumerate(FB): region.append((f_[0], f_[1], f_[2], f_[3], 10 + 2 * k + (1 if (f_[2] + f_[3]) / 2 > BANDE and abs((f_[0] + f_[1]) / 2) < CC else 0)))
# v2.6.9 (the user): "at the south wall of the facade, the 274 slab should stop at the steel and not extend into the refrigeration plant":
# along the whole south wall the band ends on the columns' outer faces, not the 1'-9" past the line (B4's east of x -45 likewise)
COLF = q(REF + 13.5 * IN)
region.append((-E, E, COLF, E, 0))
BANDQ['wall'] = [d for d in BANDQ['wall'] if d['tag'].startswith('col:')]      # v2.6.1 (the user: no openings round the diagonal bracing: "match b4"): the braces cast in
WB = blockers('wall') + blockers('cols')
boxes = []
for x0, x1, z0, z1, v in rects_v(region, [b[:4] for b in WB]):
    t = T_BAND_S if v == 2 or (v >= 10 and (v - 10) % 2) else T_BAND
    tp = round(FB[(v - 10) // 2][4], 5) if v >= 10 else TOP
    boxes.append(dict(x0=x0, x1=x1, z0=z0, z1=z1, bot=round(TOP - t * IN, 4), top=tp, tag='band', mat='slab',
                      src='SCA-6 "G" "18" thick", "End of 40" x 18" conc. section" (8-AB4-11 G-G): the band along the south wall, 18", from 1\'-7" inside the reference line to the columns\' outer faces (the refrigeration plant stands beyond: the user, v2.6.9), corner column to corner column' if v == 2 else
                      '8-AB4-11.1 - 11.3 (B-B, C-C, D-D, G-G at El 274): the band over the wall, 11", from 1\'-7" inside the exterior column reference line to 1\'-9" outside it, square round the corners (as B4), cast round the columns and the braces'))
# the corridor's "(+6")" floors, on the slab (cut at the openings beside them)
padm = np.zeros((NZ, NX), bool)
for (x0, x1, z0, z1), what in PADS:
    mk = np.zeros((NZ, NX), bool); mk[iz(z0):iz(z1), ix(x0):ix(x1)] = True; mk &= slabm & ~padm; padm |= mk
    for i0, j0, i1, j1 in rects(mk):
        boxes.append(dict(x0=round(fx(i0), 4), z0=round(fz(j0), 4), x1=round(fx(i1), 4), z1=round(fz(j1), 4), bot=TOP, top=TOP + 0.5, tag='pad', mat='slab', src=what))

# v2.6.6 / v2.6.7 (A-A-12, A-A-13): "8" high conc. curb with 3'-0" high guard rail over", 6" wide ("6"" beside "173'-9"" and "187'-8""), on the
# edges of the A.C. shafts in the two transfer plenums: round the NW and SW rows (north, south and east sides; the west is the wall), and on the
# west and outer sides of the two beside 501 / 1001 (their inner sides are the plenums' walls)
cs = 'A-A-12 / A-A-13: "8" high conc. curb with 3\'-0" high guard rail over", 6" wide, on the edge of the A.C. shaft'
def curb(x0, x1, z0, z1): boxes.append(dict(x0=round(x0, 4), x1=round(x1, 4), z0=round(z0, 4), z1=round(z1, 4), bot=TOP, top=round(TOP + 8 * IN, 4), tag='curb', mat='concrete', src=cs))
CB6 = 0.5
for zi, zo in ((-80.4062, -89.5938), (80.4062, 89.5938)):
    sg = 1 if zi > 0 else -1; a_, b_ = sorted((zi - sg * CB6, zi)); c_, d_ = sorted((zo, zo + sg * CB6))
    curb(-BANDE, -70.6771 + CB6, a_, b_); curb(-BANDE, -70.6771 + CB6, c_, d_); curb(-70.6771, -70.6771 + CB6, min(zi, zo), max(zi, zo))
for sg in (-1, 1):
    a_, b_ = sorted((sg * 39.3229, sg * (39.3229 + CB6))); curb(s_(187, 8), -66.667, a_, b_)
    a_, b_ = sorted((sg * 20.6771, sg * 39.3229)); curb(s_(187, 8), -83.594, a_, b_)
gs = 'A-A-12 / A-A-13: "3\'-0" high guard rail over" the curb (1 1/2" std pipe, ASSUMED make; unpainted inside the plenums, the user, v2.6.7)'
GUARDS = [dict(pts=[[-101.65, sg * 89.8438], [-70.4271, sg * 89.8438], [-70.4271, sg * 80.1562], [-101.65, sg * 80.1562]], base=round(TOP + 8 * IN, 4), h=3.0, mat='steel', src=gs) for sg in (-1, 1)] + \
         [dict(pts=[[-67.0, sg * 39.5729], [-83.8339, sg * 39.5729], [-83.8339, sg * 20.95]], base=round(TOP + 8 * IN, 4), h=3.0, mat='steel', src=gs) for sg in (-1, 1)]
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

out = dict(level='B3', source='SCA-5 rev. 2 / SCA-6 rev. 2 (Concrete plans sub-level #2, El 274\'), registered on the columns; 8-AB1-5, 8-AB3-8, 8-AB4-11',
           raster_in=R * 12, slabs=slabs, casings=casings, boxes=boxes, polys=[], guards=GUARDS, walls=[], stairs=[], steps=[], ramps=RAMPS, bays=bays, openings=openlog,
           zones=[dict(x0=z[0], x1=z[1], z0=z[2], z1=z[3], t=z[4], what=z[5]) for z in ZONES])
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from joints import close; close(out, 'b3')     # v2.6.9
sys.path.insert(0, os.path.join(ROOT, 'tools', 'plans')); import casing_ends; casing_ends.apply('b3', out, L['members'])          # (v2.8.8)
json.dump(out, open(os.path.join(ROOT, 'data', 'tower_a', 'b3_concrete.json'), 'w'), indent=0)
from collections import Counter
print(len(bays), 'bays,', len(openlog), 'openings,', len(slabs), 'slab pieces', dict(Counter(round(s['t'] * 12, 1) for s in slabs)), ';', len(casings), 'casing pieces;',
      dict(Counter(b['tag'] for b in boxes)), 'boxes')

if '--check' in sys.argv:
    # the built openings (red) and the thickness (shaded by inches) drawn over each scan, for review
    for path, F, name, box in ((SCA5, FIT5, 'core', (-69, -46, 69, 46)), (SCA6, FIT6, 'floor', (-106, -106, 106, 106))):
        g = cv2.cvtColor(cv2.imread(path, 0), cv2.COLOR_GRAY2BGR)
        a, b, c, d = F
        ov = g.copy()
        col = {4.5: (255, 255, 255), 5.0: (230, 230, 170), 6.0: (200, 230, 200), 8.0: (150, 220, 150), 12.0: (120, 170, 250), 16.0: (90, 120, 240), 18.0: (60, 60, 220)}
        for s in slabs:
            p0 = (int(a * s['x0'] + b), int(c * s['z0'] + d)); p1 = (int(a * s['x1'] + b), int(c * s['z1'] + d))
            cv2.rectangle(ov, p0, p1, col.get(round(s['t'] * 12, 1), (200, 200, 200)), -1)
        g = cv2.addWeighted(g, 0.6, ov, 0.4, 0)
        for o in openlog:
            cv2.rectangle(g, (int(a * o['x0'] + b), int(c * o['z0'] + d)), (int(a * o['x1'] + b), int(c * o['z1'] + d)), (0, 0, 255), 2)
        (u0, v0), (u1, v1) = (int(a * box[0] + b), int(c * box[1] + d)), (int(a * box[2] + b), int(c * box[3] + d))
        cv2.imwrite(f'/home/claude/work/b3c/chk_{name}.png', g[max(v0, 0):v1, max(u0, 0):u1])
