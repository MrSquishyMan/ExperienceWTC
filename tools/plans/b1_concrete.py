"""Tower A, B1 (the service level, El 294'-0") concrete (v2.8.3): the slab over the B1 framing, the beams' casings, the conduit banks, the band
over the wall and the curbs, from SCA-9 rev. 3 (the core, 1/4") and SCA-10 rev. 3 (the floor, 1/8"), Book 8's sections at El 294 (8-AB4-13.1 -
13.8), A-A-16 (the curbs) and the B1 framing (data/tower_a/b1_framing.json).  B2's method (tools/plans/b2_concrete.py).
  npx esbuild tools/plans/band_dump.ts --bundle --platform=node --format=esm --outfile=band_dump.mjs --loader:.json=json
  Q="$(python tools/plans/b1_concrete.py --query)" OUT=b1band.json node band_dump.mjs
usage: python tools/plans/b1_concrete.py b1band.json   -> data/tower_a/b1_concrete.json   (--check DIR: drawn over the scans in DIR, DIR/chk_*.png)

The readings, each with its source: docs/readings/b1_concrete.md.  In short:
  * the slab 4 1/2" (both sheets' note 1), its top El 294'-0", 4" over the typical steel; 6" along the corridor through the core and where marked;
  * the "(-2)" areas (8-AB3-4: the slab whole 2" down, the high side as deep for 1'-6" beside it): the pump room (A-A-16) and the core's two
    toilet rooms; the 8" sill strips along the hoistways;
  * the electric conduit banks: the slab 14 1/2" deep (8-AB4-13.3 - 13.5) along the core's north and south sides, turning north at 5787 - 5786 on two
    diagonals, and into the east wall at 215 - 218 and 245 - 248, where they drop under the wall's struts to 2'-4" (13.7 R-R);
  * the (+4) beams 2561 - 2575: the 4 1/2" slab on section V-V's angles, the beams' webs through it, their lower parts bare (SCA-9 draws no casing
    along them; the same section V-V and the same slab as B2's pits);
  * the band over the wall: 4 1/2" to 1'-7" inside the exterior column line, 11" to 1'-9" outside it, solid between the struts' face plates down to
    their webs (13.1, 13.2), stopping on the corner columns at all four corners;
  * the curbs of A-A-16 (their rails with v2.8.4).
No concrete round the columns, no block walls (RULES 122); the box beams and small beams across the open elevator shafts bare (RULES 132)."""
import json, os, sys
import numpy as np
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
IN = 1 / 12
# the two sheets' affine fits on the tower's columns (px of the scan = A [x z 1]): SCA-9 24 core columns, rms 4.0 px = 1.9"; SCA-10 111 columns, rms 1.5 px = 1.4"
A9 = [[24.8888, -0.2373, 3365.8228], [0.1913, 24.9017, 1693.9915]]
A10 = [[12.4547, 0.0173, 3026.3383], [-0.0197, 12.4578, 1624.502]]
TOP = 294.0                                              # the slab's top (8-AB4-13; 4" over the typical beams, SA-7 note 1)
T_CORE, T_FLOOR = 4.5, 4.5                               # inches (SCA-9 note 1, SCA-10 note 2)
BANK = 14.5                                              # the conduit banks (8-AB4-13.3: 1'-2 1/2")
COVER, COVER_CORE = 2 * IN, 3 * IN
R = IN
REF = 103.583
def s_(ft, inch=0.0): return REF - (ft + inch / 12)
BANDE = round(REF - 19 * IN, 4)                          # 102.0: the band's inner edge (13.1 C-C "1'-7""), the wall openings' outer edges
OUTE = round(REF + 21 * IN, 4)                           # 105.333: its outer edge (13.2 D-D "1'-9"")
T_BAND, T_LIP = 11.0, 4.5                                # 13.1 / 13.2: 11" on the plaza side, the slab's 4 1/2" on the tower side
CC = 97.448                                              # the corner columns' outer faces along each wall (as B4)
CORE = (-66.9, -43.9, 66.9, 43.9)                        # SCA-9's extent: the core to its outer beams' casings

QUERY = [[-106, -106, 106, 106, 290.3, 295.5, 'cols', '^col:(core|interior)'],
         [-106, -106, 106, 106, 290.3, 295.5, 'wall', '^(col:perimeter|brace:)'],
         [-106, -106, 106, 106, 292.9, 294.6, 'clips', '^str:b1:conn:.*:top$'],
         [-106, -106, 106, 106, 291.5, 294.0, 'struts', '^strut:[0-9]+:D:(pl|web)$']]
if len(sys.argv) > 1 and sys.argv[1] == '--query':
    print(json.dumps(QUERY)); sys.exit(0)
BANDQ = json.load(open(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else 'b1band.json'))
L = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'b1_framing.json')))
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
def _m(m): return (m['a'][0] + m['b'][0]) / 2, (m['a'][1] + m['b'][1]) / 2
# not cased: 20-AB-3's pipe supports in the shaft between 503 and 504 (as 20-A-1's on B2); the box beams and the small beams across the open
# elevator shafts (RULES 132); the (+4) beams, whose slab sits on section V-V's angles (SCA-9 draws no casing along them)
SHAFT = {90, 91, 92, 93, 3135, 3138, 3143, 3145}
PLUS4 = {i for i, m in enumerate(ms) if abs(m['top'] - TOP - 4 * IN) < 1e-3}; assert len(PLUS4) == 16
UNCASED = {i for i, m in enumerate(ms) if (m['no'] is None and abs(_m(m)[0]) < 30 and abs(_m(m)[1]) > 37) or m['no'] in SHAFT} | PLUS4
SKEW = next(i for i, m in enumerate(ms) if m['no'] == 5557 and abs(m['a'][1] - m['b'][1]) > 1)      # the 10WF21 to 215, 3'-7" out of square: its casing below
UNCASED.add(SKEW)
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
CLASS_B = [291.67, 292.32, 292.52, 292.57, 292.68, 292.83, 292.92, 292.99]       # the classes' steel bottoms (24", 16", 14", 12", 10" at (-5), 10", 9", 8")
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
BOXF = {3110: (s_(116, 9) - 8 * IN, s_(116, 9))}
for i, m in enumerate(ms):
    if i in UNCASED: continue
    hz, ln, _, _ = _band(m); lo, hi = BAND[i]
    if hz and abs(abs(ln) - 43.25) < 0.02: lo, hi = (lo, _N) if ln < 0 else (_S, hi)
    if hz and abs(abs(ln) - 23.5835) < 0.02: lo, hi = (_P6, hi) if ln < 0 else (lo, _P9)
    if not hz and abs(abs(ln) - 67.208) < 0.02: lo, hi = (lo, _W) if ln < 0 else (_E, hi)
    if not hz and abs(abs(ln) - 3.208) < 0.02: lo, hi = (s_(107, 3), hi) if ln < 0 else (lo, s_(99, 11))
    if m['no'] == 3141: hi = s_(116, 8)                      # (8-AB3-2 J'-J': the metal edge at "116'-8"")
    if m['no'] in (3105, 3120): lo, hi = ln - 4 * IN, ln + 4 * IN      # (8-AB3-3 B-B: the 8" strip round the box beam)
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
        elif to in ('free', 'splice') and tj == to and abs(cj - c) < 0.1: pass          # (v2.8.5: the splices too; their casings had kept each its own faces)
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
LIM = 3.5 * IN; NB = list(BAND); BOT = {i: casing(ms[i])[1] for i in range(len(ms)) if i not in UNCASED}
for r_, g in runs.items():
    lo, hi = min(BAND[i][0] for i in g), max(BAND[i][1] for i in g)
    # (v2.8.5) ... and one soffit, the deeper's, where they are 2" apart or less (RULES 127)
    for i in g: BOT[i] = min(casing(ms[j])[1] for j in g if 0 <= casing(ms[i])[1] - casing(ms[j])[1] <= 2.01 * IN)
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
    elif to in ('free', 'splice'): v = c; ENDLOG['butt splice'] += 1
    elif to == 'box' and not any(t == 'box' and d == id_ and s != sd_ and abs(q - c) < 1 for _, s, q, t, d in ENDS):
        # (v2.8.4: 3102 on the box beam 3110 by 703, nothing in line beyond it: on to its casing's far face, FE 50's hoistway's edge; it ran 4" into the shaft)
        v = far(min((j for j, q in enumerate(ms) if q['no'] == id_), key=lambda j: abs(LN[j] - c))); ENDLOG["to the box beam casing's far face"] += 1
    else:
        C_ = COLBOX.get(str(id_)); k = 0 if HZ[i] else 2
        wall_ = C_ is None
        if wall_: v = c + sg * 1.0; ENDLOG['to the wall'] += 1            # (a wall column: on to the wall, under the band)
        elif PART[(i, sd_)] is not None and BOT[i] < BOT[PART[(i, sd_)]] - 1e-3:
            # (v2.8.5: the deeper of the two in line runs on to the far face of the shallower casings crossing at the column, else to the column's far face: its step
            # stood on the column's centre line)
            cross = [far(j) for (j, sj, cj, tj, idj) in ENDS if HZ[j] != HZ[i] and tj in ('col', 'beside') and idj == id_ and BOT[j] > BOT[i] + 1e-3]
            v = max(cross, key=lambda q: q * sg) if cross else C_[k + 1] if sd_ else C_[k]; ENDLOG['the deeper in line, past the column'] += 1
        elif PART[(i, sd_)] is not None: v = (C_[k] + C_[k + 1]) / 2 + sg * IN; ENDLOG['meets the member in line'] += 1
        else:
            cross = [j for (j, sj, cj, tj, idj) in ENDS if HZ[j] != HZ[i] and tj in ('col', 'beside') and idj == id_]
            # (those that reach this strip's side: their own end stands within 1'-6" of it)
            cross = [j for j in cross if (far(j) - c) * sg > -1e-6 and min(SPAN[j][0], SPAN[j][1]) - 1.5 < BAND[i][1] and max(SPAN[j]) + 1.5 > BAND[i][0]]
            if cross: v = max((far(j) for j in cross), key=lambda q: q * sg); ENDLOG['a closed corner'] += 1
            elif to == 'beside':
                # (v2.8.6: a deeper beam ending beside the column its steel lower than the casing of a line that passes it, 3139 / 2560 / 3147 / 2541 at the core's corners: on to that line's far
                # face; its steel's end lay open in the casing's end face, RULES 125)
                over = [j for j in range(len(ms)) if j not in UNCASED and HZ[j] != HZ[i] and BOT[j] > ms[i]['top'] - dims(ms[i])[0] + 1e-3 and BAND[j][0] < c + sg * IN < BAND[j][1] and _band(ms[j])[3][0] < LN[i] < _band(ms[j])[3][1]]
                if over: v = max((far(j) for j in over), key=lambda q: q * sg); ENDLOG['under the line that passes the column'] += 1; print('  passes under:', ms[i]['no'], 'to', round(v, 3), [ms[j]['no'] for j in over])
                else: v = C_[k + 1] if sd_ else C_[k]; ENDLOG['the column\'s far face'] += 1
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
ZP, YP = s_(157, 4.5), s_(161, 9.5)
# the "(-2)" areas (8-AB3-4: whole, 2" down): the pump room ("44'-1"", "200'-7"", "32'-6"", "197'-8"", "157'-4 1/2""; round the opening by 148 along "161'-9 1/2"" and
# "38'-4""), east of the stair up to the shafts' edge ("201'-8"") and to "5'-9"", less the (0) floor by the door east of "6'-7""; the core's toilet rooms
W16 = next(BAND[i][0] for i, m in enumerate(ms) if m['no'] == 5716)         # (v2.8.5: the stair shaft's east edge stands on 5716's casing; the sunk floor beyond it from there, not 2" on)
DEP = [(s_(44, 1), s_(38, 4), s_(200, 7), YP), (s_(38, 4), s_(32, 6), s_(200, 7), ZP), (s_(32, 6), s_(14, 1), s_(197, 8), ZP),
       (W16, s_(6, 7), s_(201, 8), ZP), (s_(6, 7), s_(5, 9), s_(201, 8), s_(162, 6)),
       (s_(81, 6), s_(71, 3), _P6, s_(111, 11)), (s_(55, 3), s_(45, 0), _P6, s_(111, 11))]
H_ = 'SCA-10 "(-2)", 8-AB3-4: the slab 4 1/2", 2" down, and the 1\'-6" beside it as deep'
G_ = 'SCA-10: "14 1/2"", the conduit bank (8-AB4-13.%s)'
ZONES = [
    (-3.208, 3.208, CORE[1], CORE[3], 6, 'SCA-9: "6"" along the corridor through the core'),
    (s_(81, 6), s_(71, 3), _P6, s_(111, 11) + 1.5, 6.5, 'SCA-9 "(-2)", 8-AB3-4: the slab 4 1/2", 2" down, and the 1\'-6" south of it as deep'),
    (s_(55, 3), s_(45, 0), _P6, s_(111, 11) + 1.5, 6.5, 'SCA-9 "(-2)", 8-AB3-4: the slab 4 1/2", 2" down, and the 1\'-6" south of it as deep'),
    (-10, s_(99, 2), s_(152, 2), -40, 6, 'SCA-10: "6"" south of "152\'-2""'),
    (s_(99, 2), 10, s_(152, 2), -40, BANK, G_ % '3 F-F'),
    (0, 10, s_(180, 2), -72.584, BANK, G_ % '4 K-K'),
    (0, 10, -72.584, s_(167, 2), BANK, G_ % '4 K-K'),
    (s_(44, 1) - 1.5, s_(32, 6) + 1.5, s_(200, 7) - 1.5, ZP, 6.5, H_),
    (s_(32, 6), s_(23, 7), s_(197, 8) - 1.5, ZP, 6.5, H_),
    (s_(23, 7), s_(5, 9), s_(197, 8), ZP, 6.5, H_),
    (W16, s_(5, 9), s_(201, 8), ZP, 6.5, H_),
    (10, 20, s_(158, 2), -40, BANK, G_ % '4 K-K'),
    (20, s_(6, 7), ZP, -40, BANK, G_ % '3 F-F, G-G'),
    (s_(6, 7), B, s_(160, 11), -40, BANK, G_ % '7 R-R'),
    (-10, 30, 40, s_(55, 0), BANK, G_ % '4 H-H'), (30, 40, 40, s_(54, 8), BANK, G_ % '4 H-H'), (40, 50, 40, s_(53, 9), BANK, G_ % '4 H-H'),
    (50, 60, 40, s_(51, 6), BANK, G_ % '4 H-H'), (60, 70, s_(56, 2), s_(49, 9), BANK, G_ % '4 J-J'), (70, 80, s_(54, 5), s_(48, 0), BANK, G_ % '4 J-J'),
    (80, 93, 50, s_(46, 7), BANK, G_ % '4 H-H'), (93, B, 50, 60, BANK, G_ % '7 R-R'),
]
# bays of the core by a point in each: (x, z, inches, what)
THICK_AT = [(-8.5, -18, 6, 'SCA-9: "6"" between 3141 and 3122'), (9, -8.5, 6, 'SCA-9: "6"" between 3121 and 3125')]
PART_T = []
# the banks' two diagonals: the slab's 4 1/2" in the raster, the bank's depth under it as polygons (x, z)
DIAG = [([(s_(98, 11), s_(167, 2)), (10, s_(167, 2)), (10, s_(157, 2))], 'SCA-10: the bank\'s diagonal edge, "98\'-11"" at "167\'-2"" to 5782 at "157\'-2""'),
        ([(10, s_(168, 2)), (20, s_(158, 2)), (10, s_(158, 2))], 'SCA-10: the bank\'s diagonal edge, 5782 at "168\'-2"" to 5786 at "158\'-2""'),
        # (v2.22.11, ASSUMED: at two beams the last conduit's sleeve (5-AB2-23 types 415, 416) lies some inches beyond the edge SCA-10 draws for the bay beside it: the envelope widened there, tapering to SCA-10's edge)
        ([(20, s_(158, 2)), (30, ZP), (20, ZP)], 'the bank widened round the northernmost conduit at 5786, whose sleeve lies 5" beyond SCA-10\'s "157\'-4 1/2"" (ASSUMED)'),
        ([(40, s_(53, 9)), (50, s_(53, 9)), (50, s_(53, 3))], 'the bank widened round the southernmost conduit at 7270, whose sleeve cuts SCA-10\'s "53\'-9"" (ASSUMED)')]

# ---------------------------------------------------------------- openings: a point inside, and the edges the strings give (None: the
# bay's own edge, the casing face of the beam it is drawn on)
def O(x, z, what, W=None, E=None, N=None, S=None): return dict(at=(x, z), what=what, W=W, E=E, N=N, S=S)
# beside a core column the edge stands 3" off its face (the sheets' "3"", 8-AB1-6 / 8-AB1-7); a string is the same edge on every level (RULES 128)
def CF(cid, side):
    r = COLBOX[cid]; return round(r[1] + 0.25, 4) if side == 'E' else round(r[0] - 0.25, 4)
ZN, ZS = s_(142, 1), s_(65, 1)                             # the shafts' core-side edges along the 500 / 1000 rows
OPEN = [
    # SCA-9, the 500 row
    O(-63.0, -40.5, 'SCA-9: the shaft by 501, 3" off 501 to "164\'-8"", "146\'-2"" to "142\'-1""', W=CF('501', 'E'), E=s_(164, 8), N=_N, S=ZN),
    O(-42.6, -40.5, 'SCA-9: the shaft by 502, 3" off 502 to "144\'-1"", "146\'-2"" to "142\'-1""', W=CF('502', 'E'), E=s_(144, 1), N=_N, S=ZN),
    O(-19.0, -40.5, 'SCA-9: the steam shaft at 503 (20-AB-3\'s channels in it), 3" off 503 to "118\'-3"", "146\'-2"" to "142\'-1""', W=CF('503', 'E'), E=s_(118, 3), N=_N, S=ZN),
    O(-6.1, -40.5, 'SCA-9: the narrow shaft by 504, "110\'-4"" to 3" off 504, "146\'-2"" to "142\'-1""', W=s_(110, 4), E=CF('504', 'W'), N=_N, S=ZN),
    O(35.5, -39.0, 'SCA-9: the duct, "69\'-9"" to "66\'-3"", "143\'-5"" to "142\'-1""', W=s_(69, 9), E=s_(66, 3), N=s_(143, 5), S=ZN),
    O(41.0, -40.5, 'SCA-9: the shaft by 507, "65\'-7"" to 3" off 507, "146\'-2"" to "142\'-1""', W=s_(65, 7), E=CF('507', 'W'), N=_N, S=ZN),
    O(61.6, -41.6, 'SCA-9: the shafts by 508, "42\'-6"", 1\'-0" wide, "146\'-2"", 1\'-10" long', W=s_(42, 6), E=s_(41, 6), N=_N, S=_N + 22 * IN),
    O(61.6, -39.3, 'SCA-9: the shafts by 508, "42\'-6"", 1\'-0" wide, past the 8" strip to "142\'-1""', W=s_(42, 6), E=s_(41, 6), N=_N + 30 * IN, S=ZN),
    O(63.5, -40.5, 'SCA-9: the shafts by 508, "41\'-0"", 2\'-0" wide, "146\'-2"" to "142\'-1""', W=s_(41, 0), E=s_(39, 0), N=_N, S=ZN),
    # the elevator shafts between the 500 and 600 rows (the pits' upper part)
    O(-60.0, -34.0, 'SCA-9: the elevator shaft 601 - 604, "170\'-0"" to "107\'-3"", "141\'-3 1/2"" to "127\'-7 1/2"" (the box beams 90 / 91 across it)', W=_W, E=s_(107, 3), N=s_(141, 3.5), S=_P6),
    O(10.0, -34.0, 'SCA-9: the elevator shaft 605 - 608, "99\'-11"" to "37\'-2"", "141\'-3 1/2"" to "127\'-7 1/2"" (the box beams 90 / 91 across it)', W=s_(99, 11), E=_E, N=s_(141, 3.5), S=_P6),
    # SCA-9, the 600 - 700 bays
    O(-24.4, -22.0, 'SCA-9: the opening by 603, "130\'-6"" to 2545\'s casing, 3151\'s casing to "124\'-4 1/2""', W=s_(130, 6), S=s_(124, 4.5)),
    O(-8.0, -9.0, 'SCA-9: FE 50\'s north hoistway, "116\'-8"" to "107\'-3"", "116\'-2"" to 3120\'s casing', W=s_(116, 8), E=s_(107, 3), N=s_(116, 2)),
    O(-8.0, 2.0, 'SCA-9: FE 50\'s south hoistway, "116\'-9"" to "107\'-3"", 3120\'s casing to "97\'-1"" (the 8" sill strip (-2") south of it)', W=s_(116, 9), E=s_(107, 3), S=s_(97, 1)),
    O(8.5, -17.5, 'SCA-9: the opening "99\'-11"" to "90\'-0"", "126\'-8 1/2"" to "116\'-3 1/2"" (3121\'s casing)', W=s_(99, 11), E=s_(90, 0), N=s_(126, 8.5), S=s_(116, 3.5)),
    # SCA-9, the 700 - 800 bays: the local elevators' hoistways, "106'-3"" to "96'-7 1/2""
    *[O(x, 2.0, f'SCA-9: the hoistway {a}, "106\'-3"" to "96\'-7 1/2""', W=w, E=e, N=s_(106, 3), S=s_(96, 7.5)) for x, a, w, e in (
        (-62.5, 'by 701 / 801, "170\'-0"" to "162\'-8""', s_(170, 0), s_(162, 8)),
        (-44.5, 'west of 702 / 802, "151\'-5"" to 3105', s_(151, 5), s_(143, 11) - 4 * IN), (-36.5, 'east of 702 / 802, 3105 to "136\'-5""', s_(143, 11) + 4 * IN, s_(136, 5)),
        (-17.5, 'by 703 / 803, "124\'-7"" to 3110\'s 8" strip', s_(124, 7), s_(116, 9) - 8 * IN), (18.0, 'by 706 / 805, "89\'-2"" to "82\'-0""', s_(89, 2), s_(82, 0)),
        (36.5, 'west of 707 / 806, "70\'-9"" to 3105', s_(70, 9), s_(63, 3) - 4 * IN), (44.0, 'east of 707 / 806, "62\'-11"" to "55\'-9""', s_(63, 3) + 4 * IN, s_(55, 9)),
        (62.5, 'by 708 / 807, "44\'-6"" to "37\'-2""', s_(44, 6), s_(37, 2)))],
    O(12.5, 4.0, 'SCA-9: the small shaft by 805 (8-AB1-6), "92\'-2"" to "90\'-0"", "101\'-3 1/2"" to "96\'-11 1/2""', W=s_(92, 2), E=s_(90, 0), N=s_(101, 3.5), S=s_(96, 11.5)),
    # the elevator shafts between the 900 and 1000 rows
    O(-60.0, 34.0, 'SCA-9: the elevator shaft 901 - 904, "170\'-0"" to "107\'-3"", "79\'-6 1/2"" to "65\'-10 1/2"" (the box beams 92 / 93, 3138, 3135 across it)', W=_W, E=s_(107, 3), N=_P9, S=s_(65, 10.5)),
    O(20.0, 34.0, 'SCA-9: the elevator shaft 905 - 908, "99\'-11"" to "37\'-2"", "79\'-6 1/2"" to "65\'-10 1/2"" (the box beams 92 / 93, 3143 and 3145 across it)', W=s_(99, 11), E=_E, N=_P9, S=s_(65, 10.5)),
    # SCA-9, the 1000 row
    O(-63.0, 40.5, 'SCA-9: the shaft by 1001, 3" off 1001 to "164\'-8"", "65\'-1"" to "61\'-0""', W=CF('1001', 'E'), E=s_(164, 8), N=ZS, S=_S),
    O(-20.0, 40.5, 'SCA-9: the pipe shaft at 1003, 3" off 1003 to "120\'-5"", "65\'-1"" to "61\'-0""', W=CF('1003', 'E'), E=s_(120, 5), N=ZS, S=_S),
    O(6.2, 40.5, 'SCA-9: the narrow opening by 1005, 3" off 1005 to "96\'-10"", "65\'-1"" to "61\'-0""', W=CF('1005', 'E'), E=s_(96, 10), N=ZS, S=_S),
    O(19.0, 40.5, 'SCA-9: the shaft west of 1006, "89\'-7"" to 3" off 1006, "65\'-1"" to "61\'-0""', W=s_(89, 7), E=CF('1006', 'W'), N=ZS, S=_S),
    O(62.5, 40.5, 'SCA-9: the shaft west of 1008, "42\'-6"" to 3" off 1008, "65\'-1"" to "61\'-0""', W=s_(42, 6), E=CF('1008', 'W'), N=ZS, S=_S),
    # SCA-10, the A.C. shafts at the north-west and south-west corners
    O(-96.0, -93.5, 'SCA-10: the NW shaft between 5601 and 5602 ("194\'-0""), to the band'), O(-93.5, -99.5, 'SCA-10: the NW shaft north of 5601, to the band'),
    O(-85.0, -96.0, 'SCA-10: the NW shaft between 5612 and 5611 (8" off each), "193\'-11"" to the band'),
    O(-75.0, -96.0, 'SCA-10: the NW shaft between 5611 and 5626 ("174\'-2""), "193\'-11"" to the band'),
    O(-96.0, 85.0, 'SCA-10: the SW shaft between two 5602s (5" off each), to the band'), O(-96.0, 93.5, 'SCA-10: the SW shaft between 5602 and 5601, to the band'),
    O(-93.5, 99.5, 'SCA-10: the SW shaft south of 5601, to the band'), O(-85.0, 91.0, 'SCA-10: the SW shaft between 5614 and 5616 (8" off each), 4" off 5332 ("23\'-7"") to the band'),
    O(-75.0, 96.0, 'SCA-10: the SW shaft between 5616 and 5615 (8" off each), 4" off 5332 ("13\'-7"") to the band'),
    # SCA-10, along the walls behind the 5332s
    O(-15.0, -101.0, 'SCA-10: the shaft along the north wall between 5630 and 5626, "202\'-11"" to the band', S=s_(202, 11)),
    O(-5.0, -101.0, 'SCA-10: the shaft along the north wall between 5626 and "107\'-3"", "202\'-7"" to the band', E=s_(107, 3), S=s_(202, 7)),
    O(-101.2, -25.0, 'SCA-10: the shaft along the west wall between 5594 and 5595 (8" off each), 4" off 5332 ("203\'-9"") to the band'),
    O(-68.5, -34.0, 'SCA-9 / SCA-10: the slot west of 3106, 1\'-3 1/2" wide, 8" off its line ("170\'-9 1/2""), "141\'-3 1/2"" to "134\'-3"', W=s_(172, 9), E=s_(171, 5.5), N=s_(141, 3.5), S=s_(134, 3)),
    O(-96.5, 21.5, 'SCA-10: the small opening south of 5597, 6\'-4" in from the west wall\'s line, 1\'-4" x 2\'-0", 8" off the beam', W=s_(207, 2) + 6 + 4 * IN, E=s_(207, 2) + 7 + 8 * IN, N=20 + 8 * IN, S=22 + 8 * IN),
    O(15.0, 100.6, 'SCA-10: the shaft along the south wall between 327 and 324 (7" off the beams), "4\'-3"" to the band'),
    O(25.0, 100.6, 'SCA-10: the shaft along the south wall between 324 and 321 (7" off the beams), "4\'-3"" to the band'),
    O(98.5, 85.0, 'SCA-10: the A.C. shaft between 254 and 257, 4" off 5332 ("8\'-7""), 6" off the two 5557s, to the band', W=s_(8, 3), N=80.5, S=89.5),
    # SCA-10, the north-east
    O(6.5, -74.5, 'SCA-10: the opening in the bank by 1105, "99\'-0"" to "95\'-0"", "177\'-2"" and 1\'-10" north', W=s_(99, 0), E=s_(95, 0), N=s_(179, 0), S=s_(177, 2)),
    O(52.8, -94.5, 'SCA-10: the small A.C. shaft by 1107, 1\'-2" off 5626 ("52\'-5""), 2\'-8" wide, "197\'-5"" and 1\'-5" north', W=s_(52, 5), E=s_(49, 9), N=s_(198, 10), S=s_(197, 5)),
    O(65.5, -84.0, 'SCA-10: the pump platform\'s opening, "41\'-7"" to "34\'-5"", "196\'-9"" to "178\'-7"" (1" round 6-AB2-30\'s 7\'-0" x 18\'-0")', W=s_(41, 7), E=s_(34, 5), N=s_(196, 9), S=s_(178, 7)),
    O(61.8, -56.0, 'SCA-10: the A.C. shaft east of 5786, "42\'-11"" to "40\'-8"", "161\'-3 1/2"" to "157\'-4 1/2""', W=s_(42, 11), E=s_(40, 8), N=s_(161, 3.5), S=ZP),
    O(84.5, -98.0, 'SCA-10: the north-east stair, "23\'-7"" to "14\'-1"", "197\'-8"" to the band', W=s_(23, 7), E=s_(14, 1), S=s_(197, 8)),
    O(93.5, -100.0, 'SCA-10: the NE shaft between 5716 and 5634 (8" off it), "201\'-8"" to the band', E=96.667 - 8 * IN, S=s_(201, 8)),
    O(99.5, -93.5, 'SCA-10: the shaft along the east wall, "5\'-9"" to the band, between the 8B15 and 5557 (4" and 5" off)', W=s_(5, 9)),
    *[O(99.5, z, 'SCA-10: the shaft along the east wall, "5\'-9"" to the band, between two 10WF21s (5" off each)', W=s_(5, 9)) for z in (-85.0, -75.0, -65.0)],
    # (the iron stair's well by 1109, "183'-2"" to "176'-2"", is not built: the stair to B2's pump room was removed, the user, v2.8.2; the slab runs through)
    # SCA-10, east of 1008
    O(68.6, 28.6, 'SCA-10: the small shaft by 1008, "35\'-8 1/2"" to "34\'-2 1/2"", "75\'-11"" to "74\'-3""', W=s_(35, 8.5), E=s_(34, 2.5), N=s_(75, 11), S=s_(74, 3)),
    O(68.6, 32.8, 'SCA-10: the shaft by 1008, "35\'-8 1/2"" to "34\'-2 1/2"", "72\'-11"" to "68\'-9""', W=s_(35, 8.5), E=s_(34, 2.5), N=s_(72, 11), S=s_(68, 9)),
    O(69.5, 37.5, 'SCA-10: the shaft by 1008, "35\'-8 1/2"" to "32\'-6"", "68\'-1"" to "64\'-1""', W=s_(35, 8.5), E=s_(32, 6), N=s_(68, 1), S=s_(64, 1)),
]
# the hoistways' sill strips, 8" wide, their top 2" down ("(-2)")
SILLS = [(s_(116, 8), s_(107, 3), s_(116, 10), s_(116, 2)), (s_(116, 9), s_(107, 3), s_(97, 1), s_(97, 1) + 8 * IN), (s_(117, 6), s_(107, 3), _P6, _P6 + 8 * IN),
         (COLBOX['903'][1], s_(107, 3), _P9 - 8 * IN, _P9), (s_(99, 11), s_(79, 3), _P9 - 8 * IN, _P9)]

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
for (x0, x1, z0, z1) in DEP + SILLS: TX += [x0, x1]; TZ += [z0, z1]
CHAM = 2 * CC + (FACE_IN - CC)                             # x + z on the corner's chamfer, corner column to corner column (199.907)
CQ = CHAM - BANDE                                          # (97.907: where it meets the band's inner edge)
TX += [-CQ, CQ]; TZ += [-CQ, CQ, s_(201, 8)]
TX += [-102.3335, 102.3335]; TZ += [-102.3335, 102.3335]
# the parts that stand up through the floor (the (+4) beams' cuts and clips, 101B / 102B's top angles): the concrete stops on their bottoms
# round them (v2.5.11: no two faces in one plane)
FOOT = [(p['lo'][0], p['hi'][0], p['lo'][2], p['hi'][2], p['lo'][1]) for p in L['conn_parts'] if p.get('hi') and p['hi'][1] > TOP + 2e-3 and p['lo'][1] < TOP - 1e-4]
def built(f_):
    """the same leg where the build stands it (v2.6.1: eight ends at the wall's corners move 1 1/2" in with their beam, off a brace's plate)"""
    for d in BANDQ['clips']:
        b_ = (d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2])
        if all(abs((b_[k + 1] - b_[k]) - (f_[k + 1] - f_[k])) < 1e-3 for k in (0, 2)) and 1e-3 < abs(b_[0] - f_[0]) + abs(b_[2] - f_[2]) < 3.1 * IN and d['hi'][1] > -8.001:
            return (*b_, f_[4])
    return f_
FOOT = [built(f_) for f_ in FOOT]
for f_ in FOOT: TX += [f_[0], f_[1]]; TZ += [f_[2], f_[3]]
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
# the wall's struts D at this level (El 292'-11 1/2"): the casings stop on their tower-side face plates
STP = [(d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2]) for d in BANDQ['struts'] if d['tag'].endswith(':pl')]
STW = [(d['lo'], d['hi']) for d in BANDQ['struts'] if d['tag'].endswith(':web')]
order = sorted(range(len(ms)), key=lambda i: (BOT.get(i, casing(ms[i])[1]), i))          # the lowest soffit first: where two casings cross, the deeper shows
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
# the corners' triangles behind the chamfer (A-A-16: "Open"): their whole bay, the 6" strip on the chamfer below; north-east down to "201'-8""
NEZ = s_(201, 8)
for sx, sz, what in ((-1, -1, 'north-west corner, between 5601, 5634'), (-1, 1, 'south-west corner, between 5601, 5633'), (1, -1, 'north-east corner, between 5634, "201\'-8""')):
    _k = bay_at(sx * 97.4, sz * (97.4 if sx < 0 else 98.6)); assert _k, what
    mk = lab == _k
    if sx > 0: mk &= CZZ < NEZ
    OPENM |= mk; bb = bbox(_k)
    openlog.append(dict(what=f'SCA-10: the triangular shaft in the {what} and the strip on the chamfer', x0=round(bb[0], 4), x1=round(bb[1], 4), z0=round(bb[2], 4), z1=round(min(bb[3], NEZ) if sx > 0 else bb[3], 4), bay=None, strings={}))
# 3120 stands cased between FE 49 / FE 50's hoistways, no slab on it (as B2, the user, v2.6.6)
i3120 = next(i for i, m in enumerate(ms) if m['no'] == 3120)
OPENM |= (mem == i3120) & (CXX > s_(116, 9)) & ~colm

# ---------------------------------------------------------------- thickness (inches) per cell
T = np.where(core_cell, T_CORE, T_FLOOR)
ZSRC = np.full((NZ, NX), -1, np.int16)
for n, (x0, x1, z0, z1, t, what) in enumerate(ZONES):
    mk = (CXX > x0) & (CXX < x1) & (CZZ > z0) & (CZZ < z1)
    mk &= core_cell if what.startswith('SCA-9') else ~core_cell          # (each sheet its own part: SCA-9 the core, SCA-10 the floor)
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
for (x0, x1, z0, z1) in SILLS: TOPC[iz(z0):iz(z1), ix(x0):ix(x1)] = TOP - 2 * IN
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
KEEP = {i3120}                                             # cased in an opening, up to the floor's level (the user, v2.6.6 / v2.6.9)
for i in order:
    if i in UNCASED: continue
    m = ms[i]; bot = BOT[i]
    cm = (mem == i) & inside & ~colm & ~OPENM & ~STM
    if i in KEEP: cm = (mem == i) & inside & ~colm
    if not cm.any(): continue
    ceil = np.round(np.where(inside_b, TOP - T * IN, TOP - TBD * IN), 4)
    if i in KEEP: ceil = np.where(OPENM, TOP, ceil)
    if i in KEEP: cm = (mem == i) & inside & ~colm
    for c in sorted(set(ceil[cm].tolist())):
        if c - bot < 1e-3: continue
        for i0, j0, i1, j1 in rects(cm & (np.abs(ceil - c) < 1e-6)):
            casings.append(dict(x0=round(fx(i0), 4), z0=round(fz(j0), 4), x1=round(fx(i1), 4), z1=round(fz(j1), 4), bot=round(bot, 4), top=round(c, 4),
                                no=m['no'], shape=m['shape'], cov=round(cover_b(m), 4)))

# ---------------------------------------------------------------- the band over the wall (8-AB4-13.1, 13.2), round the columns and braces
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
# SCA-10: the band stops on the corner columns' outer faces at all four corners (the chamfer between them)
SQ = [(sx * CC, sx * (E + 1), sz * CC, sz * (E + 1)) for sx, sz in ((-1, -1), (-1, 1), (1, 1), (1, -1))]
OP = 104.8335                                              # the struts' plaza-side face plates' outer faces: 4 1/2" to them, 11" beyond
region = [(-E, E, -E, E, 1), (-OP, OP, -OP, OP, 4), (-BANDE, BANDE, -BANDE, BANDE, 0)] + \
         [(min(a_, b_), max(a_, b_), min(c_, d_), max(c_, d_), 0) for a_, b_, c_, d_ in SQ]
FB = [f_ for f_ in FOOT if max(abs((f_[0] + f_[1]) / 2), abs((f_[2] + f_[3]) / 2)) > BANDE]
for k, f_ in enumerate(FB): region.append((f_[0], f_[1], f_[2], f_[3], 10 + k))
BANDQ['wall'] = [d for d in BANDQ['wall'] if d['tag'].startswith('col:')]      # (the diagonal braces are cast in: the user, v2.6.1)
WB = blockers('wall') + blockers('cols')
boxes, prisms, polys = [], [], []
def pb(x0, x1, z0, z1, bot, top, tag, src, mat='concrete'):
    if x1 - x0 < 1e-4 or z1 - z0 < 1e-4 or top - bot < 1e-4: return
    boxes.append(dict(x0=round(x0, 4), x1=round(x1, 4), z0=round(z0, 4), z1=round(z1, 4), bot=round(bot, 4), top=round(top, 4), tag=tag, mat=mat, src=src))
for x0, x1, z0, z1, v in rects_v(region, [b[:4] for b in WB]):
    if x1 <= -E or x0 >= E or z1 <= -E or z0 >= E: continue
    t = T_LIP if v == 4 or (v >= 10 and max(abs(x0 + x1), abs(z0 + z1)) / 2 < OP) else T_BAND
    pb(x0, x1, z0, z1, TOP - t * IN, round(FB[v - 10][4], 5) if v >= 10 else TOP, 'band',
       '8-AB4-13.1 / 13.2 (A-A - E-E): the band over the wall, 11" on the plaza side to 1\'-9" outside the exterior column reference line, the slab\'s 4 1/2" on the tower side to 1\'-7" inside it (over the struts\' face plates), corner column to corner column, cast round the columns and the braces', 'slab')
# solid between the struts' face plates down to their lapped webs (13.1 A-A), over each web's own length
for lo_, hi_ in STW:
    hz = abs(hi_[0] - lo_[0]) > abs(hi_[2] - lo_[2]); k_ = 2 if hz else 0                 # the web runs along x on the N / S walls
    a_, b_ = lo_[k_], hi_[k_]; inner = min(abs(a_), abs(b_)) < 102.6; sg = 1 if a_ > 0 else -1
    u0, u1 = (min(abs(a_), abs(b_)), max(abs(a_), abs(b_))) if inner else (max(abs(v) for d in STW for v in (d[0][k_], d[1][k_]) if 102.6 < abs(v) < 104), max(abs(a_), abs(b_)))
    c0, c1 = sorted((sg * u0, sg * u1)); e0 = round(hi_[1] + 302, 4); e1 = round(TOP - T_LIP * IN, 4)
    f = dict(x0=lo_[0], x1=hi_[0], z0=c0, z1=c1) if hz else dict(x0=c0, x1=c1, z0=lo_[2], z1=hi_[2])
    pb(f['x0'], f['x1'], f['z0'], f['z1'], e0, e1, 'band:trough', '8-AB4-13.1 A-A: the concrete between the struts\' face plates, down to their lapped webs', 'slab')
def poly(pts, bot, top, src, tag='corner'): polys.append(dict(pts=[[round(a_, 4), round(b_, 4)] for a_, b_ in pts], bot=round(bot, 4), top=round(top, 4), tag=tag, src=src))
US = TOP - 4.5 * IN                                        # the 4 1/2" slab's underside
poly([(CQ, CQ), (BANDE, CQ), (CQ, BANDE)], US, TOP, 'SCA-10: the south-east corner, 4 1/2", to the chamfer between the corner columns')
nw = 97.2                                                  # (the triangle's edge, scaled: 6" inside the chamfer, as B2's north-west corner)
for sx, sz, what in ((-1, -1, 'north-west'), (-1, 1, 'south-west')):
    poly([(sx * BANDE, sz * nw), (sx * BANDE, sz * CQ), (sx * CQ, sz * BANDE), (sx * nw, sz * BANDE)], US, TOP, f'SCA-10: the strip on the {what} corner\'s chamfer, 6" wide (scaled), outside the open triangle')
sm, vo = BANDE + nw, -NEZ                                  # (the strip's inner line u + v = 199.2; the opening's south edge v = 98.083)
poly([(sm - vo, -vo), (CHAM - vo, -vo), (CQ, -BANDE), (nw, -BANDE)], US, TOP, 'SCA-10: the strip on the north-east corner\'s chamfer, 6" wide (scaled), outside the open triangle')
poly([(CQ, -CQ), (BANDE, -CQ), (CHAM - vo, -vo), (CQ, -vo)], US, TOP, 'SCA-10: the north-east corner\'s slab strip beside the 8B15, to "201\'-8""')

# ================================================================ the conduit banks' diagonals, and their drop into the east wall
UB = TOP - BANK * IN
def clip(P, k, v, keep_low):
    """the part of polygon P with coordinate k below / above v"""
    out, s = [], (1 if keep_low else -1)
    for a_, b_ in zip(P, P[1:] + P[:1]):
        da, db = s * (a_[k] - v), s * (b_[k] - v)
        if da <= 1e-9: out.append(a_)
        if (da < -1e-9 and db > 1e-9) or (da > 1e-9 and db < -1e-9):
            t = da / (da - db); out.append(tuple(a_[q_] + t * (b_[q_] - a_[q_]) for q_ in (0, 1)))
    return out
for P, what in DIAG:
    xm, zm = sum(p[0] for p in P) / 3, sum(p[1] for p in P) / 3
    bx0, bx1, _, _ = bbox(bay_at(xm, zm)); P = clip(clip(P, 0, bx0, False), 0, bx1, True)
    poly(P, UB, US, what + ', 14 1/2" (8-AB4-13.4 K-K)', 'bank')
def side(no, x=None, z=None, hi=True):
    """a face of the casing of member `no` nearest the point"""
    c = [i for i, m in enumerate(ms) if m['no'] == no and i not in UNCASED]
    i = min(c, key=lambda i: abs(_m(ms[i])[0] - (x if x is not None else _m(ms[i])[0])) + abs(_m(ms[i])[1] - (z if z is not None else _m(ms[i])[1]))); return BAND[i][1 if hi else 0]
# v2.8.5: 20-AB-3's 18I54.7 ends on 260's corner column north of the column's own side: the slab over its casing's end there
i = next(i for i, m in enumerate(ms) if m['no'] is None and m['b'][0] > 102 and m['b'][1] < -97); pb(BANDE, FACE_IN, BAND[i][0], -97.448, TOP - T_LIP * IN, TOP, 'band', 'the slab over the end of the pipe shaft beam at the north-east corner column (20-AB-3), to the column face')
PI_, PO_ = 102.3335, 104.8335                              # the struts' face plates' outer faces, tower and plaza side
PB_ = min(d['lo'][1] for d in BANDQ['struts'] if d['tag'].endswith(':pl')) + 302           # their bottoms (El 292'-2 1/2")
X5, X2, UD = s_(5, 0), s_(2, 4), TOP - 28 * IN             # R-R: 2'-8" of slope to 2'-4" inside the reference line, the underside 2'-4" down
rr = '8-AB4-13.7 R-R: the conduit bank into the east wall, its underside dropping 1\'-1 1/2" over 2\'-8" and on level, 2\'-4" under El 294, below the struts'
for z0, z1 in ((s_(160, 11), side(5608, hi=False)), (side(5832, hi=True), side(5932, hi=False))):
    prisms.append(dict(pts=[[round(X5, 4), round(UB, 4)], [round(X2, 4), round(UB, 4)], [round(X2, 4), round(UD, 4)]], z0=round(z0, 4), z1=round(z1, 4), tag='bank', mat='slab', src=rr))
    reg = [(X2, BANDE, z0, z1, 1), (BANDE, PI_, z0, z1, 2), (PI_, PO_, z0, z1, 3), (PO_, E, z0, z1, 4)]
    for a_, b_, c_, d_, v in rects_v(reg, [b[:4] for b in WB]):
        pb(a_, b_, c_, d_, UD, {1: UB, 2: US, 3: PB_, 4: TOP - T_BAND * IN}[v], 'bank', rr + (' (the hollow under the lapped webs left, as drawn)' if v == 3 else ''), 'slab')
# 5557 to 215 runs 3'-7" out of square: its casing a skewed strip, 2" round the steel, under the bank (and, at its west end, under the lowered slab)
m = ms[SKEW]; (ax_, az_), (bx_, bz_) = sorted((m['a'], m['b'])); w2 = casing(m)[0] / 2; ln_ = np.hypot(bx_ - ax_, bz_ - az_); ux, uz = (bx_ - ax_) / ln_, (bz_ - az_) / ln_
xw = side(5784, hi=True); far = 104.0
P = [(ax_ - 3 * ux - w2 * uz, az_ - 3 * uz + w2 * ux), (far * 1.0 - w2 * uz, az_ + (far - ax_) * uz / ux + w2 * ux), (far * 1.0 + w2 * uz, az_ + (far - ax_) * uz / ux - w2 * ux), (ax_ - 3 * ux + w2 * uz, az_ - 3 * uz - w2 * ux)]
P = clip(clip(P, 0, xw, False), 0, X5, True); sb = casing(m)[1]; sk = 'SCA-10, 8-AB1-5: casing of 10WF21 5557, skewed to 215 (SA-7), 2" round the steel, '
poly(clip(P, 1, ZP, False), sb, UB, sk + 'under the 14 1/2" bank', 'casing'); poly(clip(P, 1, ZP, True), sb, TOP - 6.5 * IN, sk + 'under the lowered slab', 'casing')
# 8-AB1-6: the 6" x 18" concrete beam between 508's shafts
pb(s_(41, 6), s_(41, 0), _N, ZN, TOP - 1.5, US, 'beam', 'SCA-9: "6" x 18" conc. bm." between the two shafts by 508')

# ================================================================ the curbs (A-A-16, SCA-10): 8" high, on the slab along the shafts' edges
cs = '"8" high conc. curb with 3\'-0" high guard rail over"'
def curb(x0, x1, z0, z1, src, bot=TOP):
    for a_, b_, c_, d_, _ in rects_v([(x0, x1, z0, z1, 1)], [b[:4] for b in WB]):
        if min(b_ - a_, d_ - c_) > 2e-3: pb(a_, b_, c_, d_, bot, TOP + 8 * IN, 'curb', src)      # (the columns' faces, 0.0002 ft off FACE_IN)
XW = -nw
curb(XW, s_(173, 6), -FACE_IN, -BANDE, f'A-A-16: {cs}: the north-west A.C. shafts, along the wall (5 1/2" from the lip to the columns\' faces)')
curb(s_(174, 2), s_(173, 6), -BANDE, side(5332, -75, -90, True), f'A-A-16: {cs}: the north-west A.C. shafts\' east side, 8" wide, "174\'-2"" to "173\'-6""')
XS = side(5615, -70, 91, False)                           # (on the shaft's edge, 5615's casing: 1" west of "174'-2"")
curb(XW, XS + 8 * IN, BANDE, FACE_IN, f'A-A-16, SCA-10 "Curb": {cs}: the south-west A.C. shafts, along the wall (5 1/2" from the lip to the columns\' faces)')
curb(XS, XS + 8 * IN, side(5332, -75, 90, False), BANDE, f'A-A-16, SCA-10 "Curb": {cs}: the south-west A.C. shafts\' east side, 8" wide, "174\'-2"" to "173\'-6""')
LOW = TOP - 2 * IN
curb(s_(12, 3), s_(11, 7), s_(162, 6), ZP, 'SCA-10 "Curb to El (+8")", A-A-16: the 8" curb round the pump room\'s door by 215, west side', LOW)
curb(s_(11, 7), s_(6, 7), s_(162, 6), s_(161, 10), 'SCA-10 "Curb to El (+8")", A-A-16: the 8" curb round the pump room\'s door by 215, north side', LOW)
curb(s_(8, 9), s_(8, 3), 80.5, 90.0, 'A-A-16: the 6" conc. curb round the A.C. shaft between 254 and 257, west side (its height smudged: 8" as the others, ASSUMED)')
curb(s_(8, 3), BANDE, 89.5, 90.0, 'A-A-16: the 6" conc. curb round the A.C. shaft between 254 and 257, south side (its height smudged: 8" as the others, ASSUMED)')
pb(s_(154, 7), s_(154, 1), s_(183, 3.5), s_(180, 2.5), TOP, TOP + 4 * IN, 'curb', 'A-A-16: "4" high conc. curb" in the electric sub-station\'s west doorway by 1103, 6" wide, as long as the doorway (its place by E-A-72, which lies on the columns to 1/2"; scaled)')

pb(s_(92, 6), s_(91, 10), s_(183, 3.5), s_(180, 2.5), TOP, TOP + 4 * IN, 'curb', 'A-A-16: "4" high conc. curb" in the electric sub-station\'s east doorway, as wide as the 8" wall, for the door\'s frame stands on it (drawn 6", scaled), as long as the doorway (E-A-72; scaled)')      # (v2.23.0: left out till then)
pb(s_(92, 6), s_(92, 2), s_(101, 7.5), s_(96, 7.5), TOP, TOP + 4 * IN, 'curb', 'A-A-17: conc. curb, 4" high and 4" wide, before the shaft in electric closet C')

# the rails over the plenum shafts' curbs (v2.8.4), on the curbs' middle, as B2's: "3'-0" high guard rail over"
gs = 'A-A-16: "3\'-0" high guard rail over" the curb (1 1/2" std pipe, ASSUMED make; unpainted inside the plenums, the user, v2.6.7)'
_g = lambda *pts: dict(pts=[[round(x, 4), round(z, 4)] for x, z in pts], base=round(TOP + 8 * IN, 4), h=3.0, mat='steel', src=gs)
_zc, _xn, _xs = (BANDE + FACE_IN) / 2, s_(173, 10), XS + 4 * IN
# (v2.23.1: between the columns' 3" of block (b1_walls.json) and the plenums' walls, the posts 4" clear of them: until then one line from corner to corner, before the columns had their block)
_bays = [(-95.636, -91.583), (-88.417, -81.583), (-78.417, -71.583)]; _c = 4 * IN
GUARDS = [_g((a + _c, z), (b - _c, z)) for z in (-_zc, _zc) for a, b in _bays] + [_g((_xn, -102. + _c), (_xn, -90.5)), _g((_xs, 102. - _c), (_xs, 90.1))]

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

out = dict(level='B1', source='SCA-9 rev. 3 / SCA-10 rev. 3 (Concrete plans service level, El 294\'), registered on the columns; 8-AB1-5, 8-AB3-4, 8-AB4-13',
           raster_in=R * 12, slabs=slabs, casings=casings, boxes=boxes, polys=polys, prisms=prisms, guards=GUARDS, walls=[], stairs=[], steps=[], ramps=[], bays=bays, openings=openlog,
           zones=[dict(x0=z[0], x1=z[1], z0=z[2], z1=z[3], t=z[4], what=z[5]) for z in ZONES])
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from joints import close; close(out, 'b1')
sys.path.insert(0, os.path.join(ROOT, 'tools', 'plans')); import casing_ends; casing_ends.apply('b1', out, L['members'])          # (v2.8.8)
json.dump(out, open(os.path.join(ROOT, 'data', 'tower_a', 'b1_concrete.json'), 'w', newline='\n'), indent=0)
from collections import Counter
print(len(bays), 'bays,', len(openlog), 'openings,', len(slabs), 'slab pieces', dict(Counter(round((s['t'] + TOP - s['top']) * 12, 1) for s in slabs)), ';', len(casings), 'casing pieces;',
      dict(Counter(b['tag'] for b in boxes)), 'boxes;', len(polys), 'polygons;', len(prisms), 'prisms')

if '--check' in sys.argv:
    # the built openings (red), thickness (shaded), curbs (blue) over each sheet, rectified
    import cv2
    DIR = sys.argv[sys.argv.index('--check') + 1]
    for path, A, name, box, p in (('SCA-9.png', A9, 'core', (-70, -46, 70, 46), 26), ('SCA-10.png', A10, 'floor', (-107, -107, 107, 107), 18)):
        A = np.array(A); M = np.array([[A[0, 0] / p, A[0, 1] / p, A[0] @ [box[0], box[1], 1]], [A[1, 0] / p, A[1, 1] / p, A[1] @ [box[0], box[1], 1]]])
        g = cv2.cvtColor(cv2.warpAffine(cv2.imread(os.path.join(DIR, path), 0), M, (int((box[2] - box[0]) * p), int((box[3] - box[1]) * p)), flags=cv2.INTER_AREA | cv2.WARP_INVERSE_MAP, borderValue=255), cv2.COLOR_GRAY2BGR)
        P_ = lambda x, z: (int(round((x - box[0]) * p)), int(round((z - box[1]) * p)))
        ov = np.full_like(g, 255); ov[:] = (170, 170, 170); col = {4.5: (255, 255, 255), 6.0: (200, 230, 200), 6.5: (170, 200, 255), 14.5: (230, 190, 140)}
        for s in slabs: cv2.rectangle(ov, P_(s['x0'], s['z0']), P_(s['x1'], s['z1']), (120, 120, 255) if s['top'] < TOP - 0.1 else col.get(round(s['t'] * 12, 1), (0, 255, 255)), -1)
        for q_ in polys: cv2.fillPoly(ov, [np.array([P_(*a) for a in q_['pts']])], (230, 160, 90) if q_['tag'] == 'bank' else (210, 255, 210))
        for c in casings: cv2.rectangle(ov, P_(c['x0'], c['z0']), P_(c['x1'], c['z1']), (150, 200, 150), 1)
        for b in boxes:
            if b['tag'] == 'curb': cv2.rectangle(ov, P_(b['x0'], b['z0']), P_(b['x1'], b['z1']), (255, 0, 0), -1)
        g = cv2.addWeighted(g, 0.5, ov, 0.5, 0)
        for o in openlog: cv2.rectangle(g, P_(o['x0'], o['z0']), P_(o['x1'], o['z1']), (0, 0, 255), 1)
        cv2.imwrite(os.path.join(DIR, f'chk_{name}.png'), g)
