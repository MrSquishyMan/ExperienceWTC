"""Tower A, Floor 9 (El 414'-0"): the concrete and its steel deck (v2.13.3): SCA-20 rev 3 (the core, 1/4"), SCA-21 rev 1 (the floor), SA-157 rev 2 (the deck), Book 7 (7-AB5: the deck, its power / telephone cells),
Book 8 (8-AB2-3, -7: the slab on deck, the header ducts; 8-AB3-2, 3, 4: casings, narrow slabs, depressions; 8-AB1-9: slabs over the pipes' shafts), E-A-16 / -121 / -122 (where the header ducts run), A-A-38.
Floor 7's method (f7_concrete.py): every opening from its own strings on a 1" raster; the corners as polygons.  The readings: docs/readings/f9_concrete.md.
  npx esbuild tools/plans/band_dump.ts --bundle --platform=node --format=esm --outfile=band_dump.mjs --loader:.json=json
  ONLY=F9 Q="$(python tools/plans/f9_concrete.py --query)" OUT=band9.json node band_dump.mjs
usage: python tools/plans/f9_concrete.py band9.json [plan.png]   -> data/tower_a/f9_concrete.json"""
import json, math, os, sys
from collections import Counter, defaultdict
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); DATA = lambda f: os.path.join(ROOT, 'data', 'tower_a', f)
IN = 1 / 12; REF = 103.583; E9 = 414.0; el = lambda i: round(E9 + i * IN, 5); rd = lambda v, n=4: round(float(v), n)
def s_(ft, inch=0.0): return round(REF - (ft + inch / 12), 4)
fz = lambda v: v if isinstance(v, float) else s_(*v); f_ = lambda v: '' if isinstance(v, float) else f'"{v[0]}\'-{v[1]:g}""'.replace('.5"', ' 1/2"')
if sys.argv[1] == '--query': print(json.dumps([[-75, -50, 75, 50, 413, 414.5, 'cols', '^col:core'], [-106, -106, 106, 106, 413.3, 413.9, 'wall', '^col:upper'], [-104, -104, 104, 104, 413.231, 413.95, 'thru', '^str:f9:(beam:.*:cover|(?!beam|stud|deck))']])); sys.exit(0)
Q = json.load(open(sys.argv[1])); L = json.load(open(DATA('f9_framing.json'), encoding='utf-8')); SH, ms = L['shapes'], L['members']
TOP, CB, DT, DB, SHT = el(0), el(-8), el(-7.75), el(-9.25), .03 * IN      # the finish floor; the core's underside; the deck's flats on the floor beams, its valleys on the channels; 22 ga.
WI = round(REF - 7.875 * IN, 5)                            # the spandrel's inner face (dim. X, Floor 9: 7 7/8")
def less(P, holes):
    P = [P]
    for h in holes:
        N = []
        for a in P:
            b = (max(a[0], h[0]), min(a[1], h[1]), max(a[2], h[2]), min(a[3], h[3]))
            if b[1] - b[0] < 1e-4 or b[3] - b[2] < 1e-4: N.append(a); continue
            N += [q for q in ((a[0], a[1], a[2], b[2]), (a[0], a[1], b[3], a[3]), (a[0], b[0], b[2], b[3]), (b[1], a[1], b[2], b[3])) if q[1] - q[0] > 2e-3 and q[3] - q[2] > 2e-3]
        P = N
    return P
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
def clip(P, a, b, c):                                      # the polygon's part with a x + b z >= c
    out = []
    for p, q in zip(P, P[1:] + P[:1]):
        dp, dq = a * p[0] + b * p[1] - c, a * q[0] + b * q[1] - c
        if dp >= -1e-9: out.append(p)
        if (dp > 1e-9 and dq < -1e-9) or (dp < -1e-9 and dq > 1e-9): t = dp / (dp - dq); out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
    return out

# ================================================================ the columns
COL, PROF = {}, defaultdict(list)
for d in Q['cols']:
    t = d['tag'].split(':')
    if t[-1] in ('fillet', 'weld', 'lug', 'dia', 'splice', 'cap') or 'bolt' in t or 'angle' in t: continue
    b = COL.setdefault(t[2], [1e9, -1e9, 1e9, -1e9]); r = (d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2]); PROF[t[2]].append(r)
    for k in (0, 2): b[k] = min(b[k], r[k]); b[k + 1] = max(b[k + 1], r[k + 1])
COL = {c: [rd(v) for v in b] for c, b in COL.items()}; assert len(COL) == 47, len(COL)
SPLP = [(d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2]) for d in Q['wall'] if d['tag'].endswith(':splice') and max(abs(d['lo'][0] + d['hi'][0]), abs(d['lo'][2] + d['hi'][2])) / 2 < WI + .01]      # the spandrels' inner splice plates: the slab is cast against them

# ================================================================ the openings (SCA-20)
OPEN = []; W4 = 4 * IN
def O(w, e, n, s, what, sheet='SCA-20'): OPEN.append((fz(w), fz(e), fz(n), fz(s), f'{sheet}: {what}, {f_(w)} - {f_(e)}, {f_(n)} - {f_(s)}'))
def row(a, b, n, m, s, what):
    """an opening between two columns of the 500 or the 1000 row (or a string): to their faces beside them, 4" off them beyond their outer ends"""
    n_, m_, s0 = fz(n), fz(m), fz(s); wa = COL[a][1] if isinstance(a, str) else fz(a); eb = COL[b][0] if isinstance(b, str) else fz(b); out = (wa + (W4 if isinstance(a, str) else 0), eb - (W4 if isinstance(b, str) else 0))
    O(wa, eb, min(m_, s0), max(m_, s0), what); O(*out, min(n_, m_), max(n_, m_), what + ', on past the columns\' ends')
N0, NC, NS = (147, 4), (146, 3.5), (142, 1); S0, SC, SN = (59, 10), (60, 10.5), (65, 1)      # the rows' openings: outer edge, the columns' outer ends, the 16B31's casing
for a, b, t in (('501', (157, 6), 'the A.C. shaft and the pipe shaft by 501'), ('502', '503', 'the shafts between 502 and 503'), ('503', '504', 'the shafts between 503 and 504'), ((87, .5), '506', 'the A.C. shaft by 506'), ((70, 7), '507', 'the shafts by 507'), ('507', '508', 'the shafts between 507 and 508')): row(a, b, N0, NC, NS, t)
for a, b, t in (('1001', '1002', 'the shafts between 1001 and 1002'), ('1002', (136, 7), 'the shaft by 1002'), ('1003', (120, 0), 'the shaft by 1003'), ('1005', '1006', 'the shafts between 1005 and 1006 (20-AB-8\'s steel stands in it)'), ('1006', '1007', 'the shafts between 1006 and 1007'), ((49, 8), '1008', 'the shafts by 1008')): row(a, b, S0, SC, SN, t)
O(COL['505'][1], (97, 8), NC, NS, 'the conduits\' slot beside 505, 1\'-6" from its middle'); O((109, 6), COL['1004'][0], SN, SC, 'the conduits\' slot beside 1004, 1\'-6" from its middle')
O((94, 4), (90, 4), (142, 10), NS, 'the electric closet\'s slot, 4\'-0" long (its 9" measured)'); O((116, 10), (112, 10), SN, (64, 4), 'the electric closet\'s slot, 4\'-0" long (its 9" measured)')
for w, e in (((152, 9), (151, 3)), ((76, 7), (75, 1))): O(w, e, N0, NC, 'the telephone closet\'s slot, 1\'-6" x 1\'-0 1/2" (its place measured)')
for w, e in (((132, 6), (131, 0)), ((56, 1), (54, 7))): O(w, e, SC, S0, 'the telephone closet\'s slot, 1\'-6" x 1\'-0 1/2" (its place measured)')
for w, e, n, s in (((97, 2.5), (96, 9.5), (144, 9), (144, 0)), ((88, 1.5), (87, 8.5), (144, 9), (144, 0)), ((119, 8), (119, 3), (63, 2), (62, 5)), ((110, 8.5), (110, 3.5), (63, 2), (62, 5))): O(w, e, n, s, 'the electric closet\'s hole, 5" x 9" (measured)')
for w, e in (((170, 3), (107, 3)), ((99, 11), (36, 11))): O(w, e, (141, 3.5), (127, 7.5), 'the express elevators\' shaft'); O(w, e, (79, 6.5), (65, 10.5), 'the express elevators\' shaft')
LN, LS = (126, 8.5), (96, 7.5)
for w, e in (((170, 3), (162, 8)), ((151, 5), (144, 3)), ((143, 7), (136, 5)), ((124, 7), (117, 5)), ((89, 2), (82, 0)), ((70, 9), (63, 7)), ((62, 11), (55, 9)), ((44, 6), (36, 11))): O(w, e, LN, LS, 'the local elevators\' hoistway')
O((116, 8), (107, 3), (116, 2), (107, 3), 'FE 50\'s hoistway, its north part'); O((116, 9), (107, 3), (107, 3), (97, 1), 'FE 50\'s hoistway'); O((99, 11), (90, 0), (119, 7.5), (108, 4), 'Stair 3\'s well')
O((161, 11), (159, 11), (113, 9.5), (107, 2), 'the risers\' shaft by 502\'s beam'); O((81, 3), (79, 3), (113, 3.5), (107, 2), 'the risers\' shaft by 503\'s beam'); O((54, 6), (45, 3), LN, (125, 4.5), 'the opening along the 600 line (8-AB3-3 A)')
O((100, 5), (99, 9), (101, 5), (99, 6), 'the slot for double conduits by 804, 8" wide: A-A-38\'s detail "Col. #804 at 9th Fl." by its scale, the strings those of 8-AB3-54 on the floors below (SCA-20 only sends there)'); O((92, 2), (90, 0), (101, 3.5), (96, 11.5), 'the shaft by 805 (8-AB3-53)')
for w, e, t in (((163, 4.5), (153, 1), 'Stair 2\'s well'), ((152, 5), (149, 5), 'the shaft by Stair 2'), ((78, 7), (75, 7), 'the shaft by 906'), ((54, 1), (43, 9.5), 'Stair 1\'s well')): O(w, e, (88, 4.5), (80, 5.5), t)
O((109, 4), (107, 3), (88, 4.5), (82, 9.5), 'the shaft by 904, its north part, a 6" rib south of it')
# the slabs cast over the pipes' shafts once the pipes stood (8-AB1-9): in the slab's own thickness on a ledge (detail A); beside the 8B13s at (-10 1/2") on their flange, 4" over it (detail C)
# the pipes' sleeves at the wall: M-A-155 (1 1/2" to the foot): two of 7" O.D. at a column with secondary water risers, 1'-1 1/2" and 1'-9" from the reference line, one of 8" at a primary air branch, 1'-5 1/4" (both by its scale: columns 3'-4" apart);
# which columns: M-A-127 - 130 (the risers' diagrams), M-A-26, SCA-21's circles, and the floor beams cut for them (C: 6-AB3-8): all four agree.  The corners' risers, one of 7" each: 4" past column 1 / 59's line (SCA-21 has them on it, M-A-26 8" past it: with 4" they clear the deck's shelf), 1'-9" in, in 7-AB5-14 R's plates
SLV = []; RISER = {1: (10, 20, 30, 40, 50), 2: (11, 20, 30, 40, 49), 3: (10, 20, 30, 40, 50), 4: (11, 20, 30, 40, 49)}; AIR = {1: (4, 8, 12, 18, 22, 28, 32, 38, 42, 48, 52, 56), 2: (3, 9, 13, 18, 22, 28, 32, 38, 42, 47, 51, 57), 3: (4, 8, 12, 18, 22, 28, 32, 38, 42, 48, 52, 56), 4: (3, 9, 13, 18, 22, 28, 32, 38, 42, 47, 51, 57)}
def colv(w, k): return (k - 30) * 10 / 3 * (1 if w in (1, 2) else -1)
def wallpt(w, v, u): return {1: (v, -(REF - u)), 3: (v, REF - u), 2: (REF - u, v), 4: (-(REF - u), v)}[w]
for w in (1, 2, 3, 4):
    for k in RISER[w]: SLV += [(*wallpt(w, colv(w, k), u * IN), 7, 'secondary water') for u in (13.5, 21)]
    for k in AIR[w]: SLV.append((*wallpt(w, colv(w, k), 17.25 * IN), 8, 'primary air'))
    for k in (1, 59): v = colv(w, k); SLV.append((*wallpt(w, v + math.copysign(4 * IN, v), 21 * IN), 7, 'secondary water, the corner\'s'))
SLV += [(s_(94, 3), s_(107, .5), 12, 'by 705'), (s_(92, 9), s_(107, .5), 12, 'by 705')]      # A-A-38 rev 15 (A-A-34 has them too), measured
OVER = []; ov = '8-AB1-9.1 A, SCA-20 "slab over": the slab cast over the pipes\' shaft once the pipes stood (no pipes yet), in the slab\'s thickness'; oc = '8-AB1-9.2 C, SCA-20 "slab over": the slab over the pipes\' shaft on the 8B13\'s flange at (-10 1/2"), 4" over it (its top at (-6 1/2"): ASSUMED from the detail)'
for no, x_, a in ((622, (165, 2), '501'), (622, (112, 4), '504'), (622, (42, 0), '508'), (113, (165, 2), '1001'), (113, (82, 9), '1006'), (113, (42, 0), '1008')):
    x = s_(*x_); c = COL[a]; w = a in ('501', '1001'); no_ = int(a) < 600; lo, hi = (c[1], x) if w else (x, c[0]); z0, z1 = (s_(*N0), s_(*NS)) if no_ else (s_(*SN), s_(*S0)); zc = s_(*(NC if no_ else SC))
    for q in ((lo, hi, zc, z1) if no_ else (lo, hi, z0, zc), (lo + (W4 if w else 0), hi - (0 if w else W4), *((z0, zc) if no_ else (zc, z1)))): OVER.append((*q, el(-11), el(-6.5), oc))

# ================================================================ the floor's levels: (-2") in the toilets and the closets (a 6" slab: the underside stays level), along the elevators' sills; the casings between two openings
LEV = []
def V(w, e, n, s, top, what): LEV.append((fz(w), fz(e), fz(n), fz(s), el(top), what))
c6 = 'SCA-20: "(-2)", the slab 6" ("6"" over the bars\' arrows), its underside level with the 8" slab\'s, '
V((162, 8), (151, 5), LN, (104, 3.5), -2, c6 + 'the toilet north of "104\'-3 1/2""'); V((82, 0), (70, 9), LN, (103, 9.5), -2, c6 + 'the toilet north of "103\'-9 1/2""'); V((136, 5), (124, 7), LN, LS, -2, c6 + 'the toilet by the 800 line'); V((118, 1), (109, 4), (88, 4.5), (80, 5.5), -2, c6 + 'the closet east of "118\'-1"", south of "88\'-4 1/2""')
sj = 'SCA-20, 8-AB3-2.2 J-J: the elevators\' sill, "(-2)", 8" wide, '; V(COL['902'][1], COL['903'][0], (80, 2.5), (79, 6.5), -2, sj + '902 - 903'); V(COL['905'][1], COL['906'][0], (80, 2.5), (79, 6.5), -2, sj + '905 - 906')
V((116, 9), (107, 3), (97, 1), LS, -1.5, 'SCA-20: FE 50\'s sill, 5 1/2" wide (its level not legible: "(-1 1/2)" as Floors 3 - 6, ASSUMED)')
dd = '8-AB3-2.1 D-D: the 16B31\'s casing between two openings, its top 2" under the floor'
for a, b in ((COL['501'][1], (157, 6)), (COL['502'][1], COL['503'][0]), (COL['503'][1], COL['504'][0]), ((70, 7), COL['507'][0]), (COL['507'][1], COL['508'][0])): V(a, b, NS, (141, 3.5), -2, dd)
for a, b in ((COL['1001'][1], COL['1002'][0]), (COL['1002'][1], (136, 7)), (COL['1005'][1], COL['1006'][0]), (COL['1006'][1], COL['1007'][0])): V(a, b, (65, 10.5), SN, -2, dd)
cc = '8-AB3-2.1 C-C: the 600 line\'s casing between two shafts, its top 2" under the floor'
for w, e in (((170, 3), (162, 8)), ((151, 5), (136, 5)), ((124, 7), (117, 5)), ((89, 2), (82, 0)), ((70, 9), (55, 9))): V(w, e, (127, 7.5), LN, -2, cc)
V((44, 6), (36, 11), (127, 7.5), LN, -1, '8-AB3-2.1 E-E: the 600 line\'s casing by 608, its top 1" under the floor')
for w, e in (((144, 3), (143, 7)), ((63, 7), (62, 11))): V(w, e, LN, LS, -2, '8-AB3-2.1 D-D: the hoistways\' divider, 8" wide, its top 2" under the floor')
V((117, 5), (116, 9), (107, 3), LS, -2, '8-AB3-2.1 D-D: the casing of the box 23 between the hoistways, its top 2" under the floor')

# ================================================================ the curbs
CURB = []
def K(w, e, n, s, src, top): CURB.append((fz(w), fz(e), fz(n), fz(s), el(top), src))
c4 = '8-AB3-53: the curb round the shaft by 805, 4" wide, its top "(+4)", on its west, north and south'; K((92, 6), (92, 2), (101, 7.5), (96, 7.5), c4, 4.); K((92, 2), (90, 0), (101, 7.5), (101, 3.5), c4, 4.); K((92, 2), (90, 0), (96, 11.5), (96, 7.5), c4, 4.)
W6 = 6 * IN; ce = 'E-A-83 item 28: "4" high concrete curb around bus duct slot"; A-A-38: "4" x 6" conc. curb" (not on SCA-20)'
for w, e, n, s, out in (((94, 4), (90, 4), (142, 10), NS, -1), ((116, 10), (112, 10), SN, (64, 4), 1)):
    w_, e_, n_, s0 = fz(w), fz(e), fz(n), fz(s); K(w_ - W6, w_, n_ - (W6 if out < 0 else 0), s0 + (W6 if out > 0 else 0), ce, 4.); K(e_, e_ + W6, n_ - (W6 if out < 0 else 0), s0 + (W6 if out > 0 else 0), ce, 4.); K(w_, e_, *((n_ - W6, n_) if out < 0 else (s0, s0 + W6)), ce, 4.)

# ================================================================ the steel deck: ribs along the floor beams; the power / telephone cells between the sheets, 1'-8" from each beam
FB = [m for m in ms if abs(m['top'] - DT) < 1e-3 and m['no'] and abs(m['a'][0] - m['b'][0]) + abs(m['a'][1] - m['b'][1]) > 3]
ew = lambda m: abs(m['a'][0] - m['b'][0]) > abs(m['a'][1] - m['b'][1]); bf = lambda m: SH[m['shape']]['bf'] * IN
LAP, GAP_ = 1 * IN, .75 * IN; P_, T_ = 3.625 * IN, 5.625 * IN      # a cell: 3 5/8" for power, 5 5/8" for telephone, the barrier between; its lips under the deck's valley (7-AB5-4)
strips, angles, ENDS, cells, plates = [], [], [], [], []
d_src = 'SA-157, 7-AB5-5 A-A: the 22 ga. deck, 1 1/2" deep, its ribs along the floor beams, its flats 1" on their flanges, its valleys on the channels'
def span(m, ax): return sorted((m['a'][ax], m['b'][ax]))
def lines(ax, lo, hi, side, far):
    """the floor beams along ax on `side`, sorted across"""
    o = 1 - ax; return sorted((m['a'][o], m) for m in FB if ew(m) == (ax == 0) and lo - .02 < m['a'][o] < hi + .02 and max(side * v for v in span(m, ax)) > far)
def inner(ax, side, lo, hi, lim):
    """the beam across the strip's inner end between lo and hi: its flange's outer edge (the widest where two meet there), and it"""
    o = 1 - ax; p, _, m = max((side * m['a'][ax] + bf(m) / 2, m['no'], m) for m in FB if ew(m) == (ax == 1) and span(m, o)[0] < hi - .1 and span(m, o)[1] > lo + .1 and lim[0] < side * m['a'][ax] < lim[1]); return side * p, m
def sheet(ax, c0, c1, a0, a1, low0=False, low1=False, cham=None):
    if c1 - c0 < 1.5 * IN: return
    strips.append(dict(ax=ax, c0=rd(c0), c1=rd(c1), a0=rd(min(a0, a1)), a1=rd(max(a0, a1)), src=d_src, cuts=[], **(dict(low0=True) if low0 else {}), **(dict(low1=True) if low1 else {}), **(dict(cham=cham) if cham else {})))
def bay(ax, c0, c1, bars, a0, a1, cham=None):
    """a bay's sheets between c0 and c1, broken at its cells: bars [(the barrier, which way the telephone's cell lies)]"""
    c = c0; low = False
    for b, d in sorted(bars):
        l_, r_ = (P_, T_) if d > 0 else (T_, P_); sheet(ax, c, b - l_ - .25 * IN, a0, a1, low, True, cham); c = b + r_ + .25 * IN; low = True
    if c1 is not None: sheet(ax, c, c1, a0, a1, low, False, cham)
    return c
def ledge(ax, side, e, m, c0, c1):
    for x0, x1, y0, y1 in ((e, e + side * .25 * IN, DB - .25 * IN, DB + 1.5 * IN), (e + side * .25 * IN, e + side * 1.75 * IN, DB - .25 * IN, DB)):
        x0, x1 = sorted((x0, x1)); U = [(c0 + LAP + .25 * IN, c1 - LAP - .25 * IN)]
        for n in ms:                                       # cut where a beam under the valleys (its top at (-9 1/4")) comes to the girder
            if ew(n) == (ax == 0) and abs(n['top'] - DB) < .02 and span(n, ax)[0] < max(x0, x1) + .3 and span(n, ax)[1] > min(x0, x1) - .3: v, h = n['a'][1 - ax], bf(n) / 2 + .25 * IN; U = [q for p in U for q in ((p[0], min(p[1], v - h)), (max(p[0], v + h), p[1])) if q[1] - q[0] > 1 * IN] if U[0][0] < v < U[-1][1] else U
        for u0, u1 in U: angles.append(dict(x0=rd(x0 if ax == 0 else u0), x1=rd(x1 if ax == 0 else u1), z0=rd(u0 if ax == 0 else x0), z1=rd(u1 if ax == 0 else x1), y0=rd(y0, 5), y1=rd(y1, 5), src=f'7-AB5-5 C-C / D-D: L 1 3/4 x 1 3/4 x 1/4 on the flange of {m["no"]}, the deck\'s end on it'))
JT = [rd(-96.6667 + 1.6667 + 10 * k) for k in range(20)]        # the spandrels' splices: the deck's edge there on the channel's cut, 3.4" off the spandrel
def cell(ax, b, d, a0, a1, cham=None):
    if abs(a1) > 100 and not cham and any(abs(b - p) < 14 * IN for p in JT): a1 = math.copysign(WI - 3.4 * IN, a1)
    cells.append(dict(ax=ax, c=rd(b), dir=d, a0=rd(min(a0, a1)), a1=rd(max(a0, a1)), **(dict(cham=cham) if cham else {}), src='7-AB5-4, SA-157, SCA-21: the power / telephone cells, 3 5/8" and 5 5/8" wide, 1 1/2" high, 16 ga. under, 18 ga. over, their barrier 1\'-8" from the floor beam'))
def plate(x0, x1, z0, z1, what, t=.06): plates.append(dict(x0=rd(min(x0, x1)), x1=rd(max(x0, x1)), z0=rd(min(z0, z1)), z1=rd(max(z0, z1)), y0=rd(DB, 5), y1=rd(DB + t * IN, 5), src=what))
STEEL, D45 = 57.23 * 2 ** .5 / 12, 64. * 2 ** .5 / 12       # from the corner of the two reference lines, along the diagonal: the chamfer's steel; the deck's edge, on column 2's shelves (7-AB5-14 R)
OUTW = WI - GAP_
C_TYPE = {}                                                 # the wall columns under whose line the pipes' sleeves stand: the trusses H2, H20, H21 and the corners' x04 (6-AB3-8 C)
for w in (1, 2, 3, 4): C_TYPE[w] = []
for m in ms:
    if m['shape'] == '4CH5.4' and (m.get('sched') or {}).get('left') == 'C': k = 1 if ew(m) else 0; w = (1 if m['a'][1] < 0 else 3) if k else (4 if m['a'][0] < 0 else 2); C_TYPE[w].append(rd((m['a'][0] + m['b'][0]) / 2 if k else (m['a'][1] + m['b'][1]) / 2))
for w in (1, 2, 3, 4): assert sorted(rd(v, 1) for v in C_TYPE[w]) == sorted(rd(colv(w, k), 1) for k in (*RISER[w], *AIR[w])), w      # the steel's own list is the same
CUTS = []; NOTCH = []
def middle(ax, side, half, far, lim):
    g = lines(ax, -half, half, side, far); n = 0
    for (c0, m0), (c1, m1) in zip(g, g[1:]):
        e0, e1 = c0 + bf(m0) / 2 - LAP, c1 - bf(m1) / 2 + LAP; mid = (c0 + c1) / 2; e, m = inner(ax, side, e0, e1, lim); a_in = e + side * .75 * IN; a_out = side * OUTW
        bars = [(c0 + 5 / 3, -1), (c1 - 5 / 3, 1)] if abs(mid) < .1 else [(c1 - 5 / 3, 1)] if mid > 0 else [(c0 + 5 / 3, -1)]
        bay(ax, e0, e1, bars, a_in, a_out); [cell(ax, b, d, a_in, a_out) for b, d in bars]; ledge(ax, side, e, m, e0, e1); ENDS.append((ax, *sorted((e, a_in)), e0, e1)); n += 1
        for v in C_TYPE[{(1, -1): 1, (1, 1): 3, (0, -1): 4, (0, 1): 2}[ax, side]]:                 # 7-AB5-10, -11, -13 (M, N, Q): the deck stops at 2'-3" there, a 16 ga. plate with the pipes' sleeves in its place
            if not c0 < v < c1: continue
            if len(bars) == 2: u0, u1 = bars[0][0] + P_ + .25 * IN, bars[1][0] - P_ - .25 * IN
            else: b, d = bars[0]; u0, u1 = sorted((b - d * (P_ + .25 * IN), v - d * 12 * IN))
            r = sorted((side * (REF - 2.25), side * 104.)); CUTS.append((u0, u1, *r) if ax == 1 else (*r, u0, u1)); r = sorted((side * (REF - 2.25), a_out)); q = (u0, u1, *r) if ax == 1 else (*r, u0, u1); NOTCH.append(q); plate(*q, '7-AB5-10, -11, -13: the 16 ga. plate where the pipes\' sleeves stand (the sleeves are the mechanical\'s, their sizes on no sheet read: left out)')
    print('bays along', 'x' if ax == 0 else 'z', side, n)
for side in (-1, 1): middle(1, side, 83.4, 90, (43, 45.5)); middle(0, side, 43.4, 90, (66, 68))
WF14 = [m for m in ms if m['shape'] == '14WF34']; G14 = []
for sx in (-1, 1):
    for sz in (-1, 1):
        m0 = next(m for m in FB if not ew(m) and abs(m['a'][0] - sx * 83.333) < .05 and m['a'][1] * sz > 0); e0 = sx * (83.333 + bf(m0) / 2 - LAP); bars = [(sx * b, sx) for b in (83.333 + 5., 95., REF - 19 / 6)]; e, mi = inner(1, sz, *sorted((sx * 84., sx * 100.)), (42.5, 44.)); cross = sorted((abs(m['a'][1]), m) for m in WF14 if m['a'][1] * sz > 0 and m['a'][0] * sx > 0); assert len(cross) == 4, len(cross)
        ch = [float(sx), float(sz), rd(2 * REF - D45)]; at = [sz * e + .75 * IN]
        for v, m in cross: at += [v - bf(m) / 2 + LAP, v + bf(m) / 2 - LAP]; G14.append((*sorted((sx * 83.9, sx * WI)), sz * v - bf(m) / 2, sz * v + bf(m) / 2))
        at.append(OUTW); lo_, hi_ = sorted((e0, sx * OUTW)); last = sx * (REF - 19 / 6 + T_ + .25 * IN)
        for a0, a1 in zip(at[::2], at[1::2]):
            if sx > 0: bay(1, e0, None, bars, sz * a0, sz * a1, ch if a1 > 96 else None)
            else:
                b_ = sorted(bars); c = b_[0][0] + P_ + .25 * IN; low = True
                for b, d in b_[1:]: sheet(1, c, b - T_ - .25 * IN, sz * a0, sz * a1, low, True, ch if a1 > 96 else None); c = b + P_ + .25 * IN
                sheet(1, c, e0, sz * a0, sz * a1, True, False, ch if a1 > 96 else None)
            z_ = min(a1, 96.) if a1 > 96 else a1; plate(last, sx * OUTW, sz * a0, sz * z_, '7-AB5-12 P: the 26 ga. corrugated form, 1/2" deep, between the last cell and the spandrel (built flat)', .5)
        for b, d in bars: cell(1, b, d, sz * at[0], sz * OUTW, ch if abs(b) > 96 else None)
        ledge(1, sz, e, mi, *sorted((e0, sx * 100.))); ENDS.append((1, *sorted((e, sz * at[0])), lo_, hi_))
CORNER = []                                                 # 7-AB5-14 R: the 16 ga. plate with the corner riser's sleeve, on the 100 and 300 walls from 4 1/2" inside column 1 / 59 to 1'-8" past it, 2'-2" from the reference line, cut off by the closure; the 200 and 400 walls' sleeves stand in the corrugated form
for sx in (-1, 1):
    for sz in (-1, 1):
        x0, x1 = sorted((sx * (96.6667 - 4.5 * IN), sx * (96.6667 + 20 * IN))); z0, z1 = sorted((sz * (REF - 26.25 * IN), sz * OUTW)); CORNER.append((x0, x1, z0, z1)); CUTS.append((x0, x1, *sorted((sz * (REF - 26.25 * IN), sz * 104.)))); plate(x0, x1, z0, z1, '7-AB5-14 R: the 16 ga. plate with the corner riser\'s sleeve'); plates[-1]['cham'] = [float(sx), float(sz), rd(2 * REF - D45)]
# what is cut out of the sheets: at the spandrels' splices round the channels' cut (7-AB5-18 U); the top plates of the 14WF34s and 12WF27s, 3" + 3" x 1'-0" (7-AB5-14 R); what stands up through it
for s in (-1, 1):
    for p in JT: a = sorted((s * (WI - 3.4 * IN), s * 104)); CUTS += [(p - 8.4 * IN, p + 8.4 * IN, *a), (*a, p - 8.4 * IN, p + 8.4 * IN)]
THRU = []
for d in Q['thru']:
    if d['lo'][1] > el(-7.72) - 302: continue
    g = (.12 if d['tag'].endswith('cover') else .5) * IN; r = [d['lo'][0] - g, d['hi'][0] + g, d['lo'][2] - g, d['hi'][2] + g]
    if max(abs(r[0] + r[1]), abs(r[2] + r[3])) / 2 < 102.95 and d['hi'][1] + 302 > DB + .02 * IN and not (d['hi'][1] + 302 < DT - .3 * IN and d['lo'][1] + 302 < DB - .3 * IN and d['hi'][1] + 302 < DB + .3 * IN): THRU.append([rd(v, 3) for v in r])
THRU = [r for i, r in enumerate(THRU) if not any(k[0] <= r[0] and k[1] >= r[1] and k[2] <= r[2] and k[3] >= r[3] and (k != r or j < i) for j, k in enumerate(THRU))]; CUTS += [tuple(r) for r in THRU]
print('cut round', len(THRU), 'joints; the largest', sorted(((rd((r[1] - r[0]) * 12, 1), rd((r[3] - r[2]) * 12, 1)) for r in THRU), key=lambda v: -v[0] * v[1])[:5])
for q in strips:
    r = (q['a0'], q['a1'], q['c0'], q['c1']) if q['ax'] == 0 else (q['c0'], q['c1'], q['a0'], q['a1'])
    for c in CUTS:
        b = (max(r[0], c[0]), min(r[1], c[1]), max(r[2], c[2]), min(r[3], c[3]))
        if b[1] - b[0] > 1e-4 and b[3] - b[2] > 1e-4: q['cuts'].append([rd(v) for v in (b if q['ax'] == 0 else (b[2], b[3], b[0], b[1]))])
for sx in (-1, 1):
    for sz in (-1, 1): plate(sx * 67.7, sx * 69.45, sz * 43.95, sz * 44.72, 'a flat piece of sheet beside the core\'s corner, between the edge girder\'s end and the first floor beam (no sheet draws it: ASSUMED)')
in_corner = lambda q: min(abs(q[0]), abs(q[1])) > REF - 8 and min(abs(q[2]), abs(q[3])) > REF - 8
SQ = [(x - (d / 2 + .25) * IN, x + (d / 2 + .25) * IN, z - (d / 2 + .25) * IN, z + (d / 2 + .25) * IN) for x, z, d, _ in SLV]      # the square round each sleeve
_pl = []
for p in plates:                                           # the plates too go round the channels at the splices and what stands up
    for a in less((p['x0'], p['x1'], p['z0'], p['z1']), [c for c in CUTS if not any(abs(c[0] - n[0]) < 1e-6 and abs(c[1] - n[1]) < 1e-6 or abs(c[2] - n[2]) < 1e-6 and abs(c[3] - n[3]) < 1e-6 for n in NOTCH) and c[:2] not in {q[:2] for q in CORNER}] + SQ): _pl.append(dict(p, x0=rd(a[0]), x1=rd(a[1]), z0=rd(a[2]), z1=rd(a[3])))
plates[:] = _pl

# ================================================================ the header ducts' space: on the deck, in the slab (E-A-16, -121, -122; SCA-21's strings; 8-AB2-7): the ducts themselves are not built
from f9_ducts import DUCT as DU
DUCT = [(*d[:4], el(-7.75 + d[4])) for d in DU]

# ================================================================ the raster: where slab stands, from which level to which
TX = [-WI, WI, *[s * (REF - 8.) for s in (-1, 1)]]; TZ = list(TX)
def put(r): TX.extend(r[:2]); TZ.extend(r[2:4])
CW, CE, CN, CS = s_(170, 9), s_(36, 4), s_(147, 11.5), s_(59, 3)      # the core's 8" slab: to the edge girders' lines
SHP = [(p['pts'], p['e1'], p['o'], p['u']) for p in L['skew']['flats'] if p['tag'].endswith(':shearplate')]; SHP = [(min(q[0] for q in P), max(q[0] for q in P), min(q[1] for q in P), max(q[1] for q in P), y) for P, y, o, u in SHP]; assert len(SHP) == 2 and all(abs(p[1] - p[0]) > 6 for p in SHP), SHP
PLT = [((d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2]), d['hi'][1] + 302) for d in Q['thru'] if abs(d['lo'][1] + 302 - DT) < 1e-3 and d['hi'][1] + 302 < DT + 2 * IN and min(d['hi'][0] - d['lo'][0], d['hi'][2] - d['lo'][2]) > 2.5 * IN]
for r in [*COL.values(), *[p for ps in PROF.values() for p in ps], *OPEN, *OVER, *LEV, *CUTS, *CURB, *NOTCH, *DUCT, *SPLP, *SQ, *G14, *SHP, *[p[0] for p in PLT], (CW, CE, CN, CS)]: put(r)
for q in strips: put((q['a0'], q['a1'], q['c0'], q['c1']) if q['ax'] == 0 else (q['c0'], q['c1'], q['a0'], q['a1']))
for p in plates: put((p['x0'], p['x1'], p['z0'], p['z1']))
G4 = .25 * IN; CELL = [((c['a0'], c['a1'], c['c'] - (P_ if c['dir'] > 0 else T_) - G4, c['c'] + (T_ if c['dir'] > 0 else P_) + G4) if c['ax'] == 0 else (c['c'] - (P_ if c['dir'] > 0 else T_) - G4, c['c'] + (T_ if c['dir'] > 0 else P_) + G4, c['a0'], c['a1'])) for c in cells]
for r in CELL: put(r)
def grid(T, b):
    t2 = []
    for v in sorted(v for v in T if -b - 1e-6 <= v <= b + 1e-6):
        if not t2 or v - t2[-1] > .006 * IN: t2.append(v)
    a2 = np.array(t2); u = np.arange(-b, b + IN / 2, IN); keep = [v for v in u if np.min(np.abs(a2 - v)) > .5 * IN]; return np.array(sorted(keep + t2))
GX, GZ = grid(TX, WI), grid(TZ, WI); NX, NZ = len(GX) - 1, len(GZ) - 1; CX, CZ = (GX[:-1] + GX[1:]) / 2, (GZ[:-1] + GZ[1:]) / 2
ix = lambda x: int(np.abs(GX - x).argmin()); iz = lambda z: int(np.abs(GZ - z).argmin()); sl = lambda x0, x1, z0, z1: (slice(iz(z0), iz(z1)), slice(ix(x0), ix(x1)))
colm = np.zeros((NZ, NX), bool); HAS = np.ones((NZ, NX), bool); BOT = np.full((NZ, NX), DT + SHT, np.float64); TP = np.full((NZ, NX), TOP, np.float64); SRC = np.zeros((NZ, NX), np.int16)
CORE = np.zeros((NZ, NX), bool); CORE[sl(CW, CE, CN, CS)] = True; BOT[CORE] = CB
for r in G14: BOT[sl(*r)] = DB                               # (F-F: over a 14WF34, between the sheets' ends, the slab comes down to its flange)
for ax, a0, a1, c0, c1 in ENDS: BOT[sl(a0, a1, c0, c1) if ax == 0 else sl(c0, c1, a0, a1)] = DB
DK = np.zeros((NZ, NX), bool)
for q in strips:
    r = (q['a0'], q['a1'], q['c0'], q['c1']) if q['ax'] == 0 else (q['c0'], q['c1'], q['a0'], q['a1']); M = np.zeros((NZ, NX), bool); M[sl(*r)] = True
    for c in q['cuts']: M[sl(*(c if q['ax'] == 0 else (c[2], c[3], c[0], c[1])))] = False
    DK |= M
for s in (-1, 1):                                          # beside the spandrel, past the sheets' ends: on the deck's shelf
    a = sorted((s * OUTW, s * WI)); BOT[sl(-WI, WI, *a)] = DB; BOT[sl(*a, -WI, WI)] = DB
    for p in JT: a = sorted((s * (WI - 3.4 * IN), s * WI)); BOT[sl(p - 8.4 * IN, p + 8.4 * IN, *a)] = DB; BOT[sl(*a, p - 8.4 * IN, p + 8.4 * IN)] = DB
BOT[DK] = DT + SHT
for r in CELL: BOT[sl(*r)] = DT + SHT
for p in plates: BOT[sl(p['x0'], p['x1'], p['z0'], p['z1'])] = p['y1']
for r, y in PLT: q = sl(*r); BOT[q] = np.where(BOT[q] < y - 1e-4, y, BOT[q])                 # cast on the plates that lie on the beams
for x0, x1, z0, z1, y in SHP: BOT[sl(x0, x1, z0, z1)] = y                                     # 6-AB7-2.2: the 1/4" plate is the slab's soffit at the corridor's two ends
for x0, x1, z0, z1, y in DUCT: q = sl(x0, x1, z0, z1); BOT[q] = np.where(CORE[q], BOT[q], np.maximum(BOT[q], y))      # (v2.13.6: in the core there is no deck under a duct: the slab's underside stays closed there)
SRCS = ['core', 'deck']
for x0, x1, z0, z1, t, w in LEV: q = sl(x0, x1, z0, z1); TP[q] = t; SRCS.append(w); SRC[q] = len(SRCS) - 1
for r in COL.values(): colm[sl(*r)] = True
for r in SPLP: colm[sl(*r)] = True
for o in OPEN: HAS[sl(*o[:4])] = False
for q in SQ:
    if not in_corner(q): HAS[sl(*q)] = False
def around(cx, cz, d):
    """what the square round a sleeve keeps of the slab: twelve convex pieces round the hole"""
    h, a = (d / 2 + .25) * IN, [math.radians(30 * k) for k in range(13)]; out = []; sq = lambda t: (lambda c, s: (cx + c * h / max(abs(c), abs(s)), cz + s * h / max(abs(c), abs(s))))(math.cos(t), math.sin(t))
    for t0, t1 in zip(a, a[1:]):
        c = [(cx + h * math.copysign(1, math.cos(t0 + .26)), cz + h * math.copysign(1, math.sin(t0 + .26)))] if round(math.degrees(t0)) % 90 == 30 else []
        out.append([(cx + d / 2 * IN * math.cos(t0), cz + d / 2 * IN * math.sin(t0)), sq(t0), *c, sq(t1), (cx + d / 2 * IN * math.cos(t1), cz + d / 2 * IN * math.sin(t1))])
    return out
def minus(P, r):                                           # a convex polygon less a rectangle
    m = clip(clip(P, 1, 0, r[0]), -1, 0, -r[1]) if P else []
    return [q for q in (clip(P, -1, 0, -r[0]), clip(P, 1, 0, r[1]), clip(m, 0, -1, -r[2]) if m else [], clip(m, 0, 1, r[3]) if m else []) if len(q) >= 3]
RING = 'M-A-155, SCA-21: the slab round a pipe sleeve\'s hole ("'
# the corners: polygons (the raster keeps out of them): u, v from the two reference lines
CZN = np.zeros((NZ, NX), bool); polys = []; S = 8.0; ci = REF - WI; r2 = 2 ** .5
for sx in (-1, 1):
    for sz in (-1, 1):
        W = lambda u, v: (sx * (REF - u), sz * (REF - v)); hc, dc = (12.5 if sx == sz else 9.5) * IN * r2, 63.09 * IN * r2; uL = 19 / 6 - T_ - .25 * IN
        LP = []
        def poly(P, bot, src): LP.append((P, bot, src))
        def lay(P, bot, src):
            if len(P) >= 3 and max(p[0] for p in P) - min(p[0] for p in P) > .01 and max(p[1] for p in P) - min(p[1] for p in P) > .01: polys.append(dict(pts=[[rd(c) for c in W(*p)] for p in P], bot=rd(bot, 5), top=rd(TOP, 5), tag='slab', src=src))
        x0, x1 = sorted((sx * WI, sx * (REF - S))); z0, z1 = sorted((sz * WI, sz * (REF - S))); CZN[sl(x0, x1, z0, z1)] = True; R_ = [(ci, ci), (S, ci), (S, S), (ci, S)]; t = 'SCA-21, 7-AB5-14 R: the slab at the corner'
        on = clip(R_, 1, 1, D45); poly(clip(on, 1, 0, uL), DT + SHT, t + ', on the deck'); poly(clip(on, -1, 0, -uL), DB + .5 * IN, t + ', on the corrugated form')
        ring = clip(clip(R_, 1, 1, STEEL), -1, -1, -D45); q_ = t + ', between the deck\'s edge and the chamfer\'s steel, round column 2'
        poly(clip(ring, 1, 1, dc), DB, q_); near = clip(ring, -1, -1, -dc); poly(clip(near, 1, -1, hc), DB, q_); poly(clip(near, -1, 1, hc), DB, q_)
        zone = (REF - 96.6667 - 20 * IN, REF - 96.6667 + 4.5 * IN, ci - .01, 26.25 * IN); LP = [(q, b, w) if b == DT + SHT else (P, b, w) for P, b, w in LP for q in (minus(P, zone) if b == DT + SHT else [P])]
        Z_ = [(zone[0], ci), (zone[1], ci), (zone[1], zone[3]), (zone[0], zone[3])]; LP.append((clip(Z_, 1, 1, D45), DB + .06 * IN, t + ', on the 16 ga. plate with the riser\'s sleeve'))
        for (x, z, d, w), q in zip(SLV, SQ):
            if not in_corner(q) or x * sx < 0 or z * sz < 0: continue
            u, v = REF - abs(x), REF - abs(z); h = (d / 2 + .25) * IN; LP = [(k, b, c) for P, b, c in LP for k in minus(P, (u - h, u + h, v - h, v + h))]; LP += [(k, DB + (.06 if v < u else .5) * IN, f'{RING}{d}" O.D.", {w})') for k in around(u, v, d)]
        for P, b, w in LP: lay(P, b, w)
for (x, z, d, w), q in zip(SLV, SQ):
    if not in_corner(q): polys += [dict(pts=[[rd(c) for c in p_] for p_ in k], bot=rd(BOT[iz(z) - (1 if GZ[iz(z)] > z else 0), ix(x) - (1 if GX[ix(x)] > x else 0)], 5), top=rd(TOP, 5), tag='slab', src=(f'{RING}{d}" O.D.", {w})' if d < 12 else 'A-A-38 rev 15: "2 - pipe sleeves" (12" by the scale; not on SCA-20): the slab round one')) for k in around(x, z, d)]
LIKE = Counter()
for x0, x1, z0, z1 in COL.values():                        # a strip of 4" or less between a column's face and the slab is cast with it (Floor 1's rule)
    i0, i1, j0, j1 = ix(x0), ix(x1), iz(z0), iz(z1)
    for ax, rng, at, dr, face in ((0, range(i0, i1), j0 - 1, -1, z0), (0, range(i0, i1), j1, 1, z1), (1, range(j0, j1), i0 - 1, -1, x0), (1, range(j0, j1), i1, 1, x1)):
        C_ = CZ if ax == 0 else CX
        for t in rng:
            cell_ = lambda q: (q, t) if ax == 0 else (t, q); q = at; cs = []; lim = C_.size
            while 0 <= q < lim and not HAS[cell_(q)] and not colm[cell_(q)] and abs(C_[q] - face) < 4 * IN: cs.append(cell_(q)); q += dr
            if cs and 0 <= q < lim and HAS[cell_(q)] and not colm[cell_(q)] and abs(C_[q] - face) < 4 * IN + .1:
                for c in cs: HAS[c] = True; TP[c] = TP[cell_(q)]; BOT[c] = BOT[cell_(q)]; SRC[c] = SRC[cell_(q)]; LIKE['beside a column'] += 1
for cid, ps_ in PROF.items():                              # the recesses of a column's section take the slab before them (Floor 1's rule)
    r = COL[cid]; i0, i1, j0, j1 = ix(r[0]), ix(r[1]), iz(r[2]), iz(r[3]); stl = np.zeros((j1 - j0, i1 - i0), bool)
    for p_ in ps_: q = sl(*p_); stl[max(q[0].start - j0, 0):q[0].stop - j0, max(q[1].start - i0, 0):q[1].stop - i0] = True
    SIDES = defaultdict(lambda: defaultdict(list))
    for j, i in np.argwhere(~stl).tolist():
        best = None
        for ax, dj, di in ((0, -1, 0), (0, 1, 0), (1, 0, -1), (1, 0, 1)):
            a, b, k = j, i, 0
            while 0 <= a < j1 - j0 and 0 <= b < i1 - i0 and not stl[a, b]: a += dj; b += di; k += 1
            if not (0 <= a < j1 - j0 and 0 <= b < i1 - i0) and (best is None or k < best[0]): best = (k, (a + j0, b + i0), ax, dj + di)
        if best and not colm[best[1]]: SIDES[best[2], best[3]][best[1]].append((j + j0, i + i0))
    for (ax, sg), M_ in SIDES.items():
        G_ = GX if ax == 0 else GZ; run = []
        for f in sorted(M_, key=lambda f: f[1 - ax]) + [None]:
            if f and HAS[f] and (not run or f[1 - ax] == run[-1][1 - ax] + 1): run.append(f); continue
            if run and G_[run[-1][1 - ax] + 1] - G_[run[0][1 - ax]] > 2.5 * IN:
                for g in run:
                    for c in M_[g]: HAS[c] = True; colm[c] = False; BOT[c] = BOT[g]; TP[c] = TP[g]; SRC[c] = SRC[g]; LIKE['in a column\'s recess'] += 1
            run = [f] if f and HAS[f] else []
OK = HAS & ~colm & ~CZN; slabs = []
cs_, ds = 'SCA-20: the core\'s slab, 8" except as noted, its top at the finish floor', 'SCA-21, 8-AB2-3.1 A-A / B-B: the slab, 7 3/4" over the steel deck, its top at the finish floor'
KEY = np.where(OK, np.round((BOT - E9) * 12 * 1000).astype(np.int64) * 100000 + np.round((TOP - TP) * 12 * 10).astype(np.int64) * 1000 + SRC * 2 + CORE, 10 ** 12)
for k in sorted(set(KEY.ravel().tolist()) - {10 ** 12}):
    m_ = KEY == k; j_, i_ = np.argwhere(m_)[0]; b, t, s0, core = BOT[j_, i_], TP[j_, i_], SRC[j_, i_], CORE[j_, i_]
    for i0, j0, i1, j1 in rects(m_):
        if GX[i1] - GX[i0] < 2e-3 or GZ[j1] - GZ[j0] < 2e-3: continue
        slabs.append(dict(x0=rd(GX[i0]), z0=rd(GZ[j0]), x1=rd(GX[i1]), z1=rd(GZ[j1]), top=rd(t, 5), t=rd(t - b, 5), src=SRCS[s0] if s0 else cs_ if core else ds))
boxes = []
for x0, x1, z0, z1, b, t, s0 in OVER:
    for a in less((x0, x1, z0, z1), [r for ps in PROF.values() for r in ps]): boxes.append(dict(x0=rd(a[0]), x1=rd(a[1]), z0=rd(a[2]), z1=rd(a[3]), bot=rd(b, 5), top=rd(t, 5), tag='over', mat='slab', src=s0))
# (the other four "slab over" of 8-AB1-9 A, south of the risers' shafts, by 803 and by 904, are the slab itself: no hole is left)
CT = np.zeros((NZ, NX)); CI = np.full((NZ, NX), -1, np.int16)
for k, c in enumerate(CURB): q = sl(*c[:4]); m = CT[q] <= c[4]; CT[q] = np.where(m, c[4], CT[q]); CI[q] = np.where(m, k, CI[q])
CI[~(HAS & ~colm)] = -1; grp = defaultdict(list)
for k, c in enumerate(CURB): grp[c[4], c[5]].append(k)
for (t, src), ks in grp.items():
    for i0, j0, i1, j1 in rects(np.isin(CI, ks)):
        if GX[i1] - GX[i0] > 2e-3 and GZ[j1] - GZ[j0] > 2e-3: boxes.append(dict(x0=rd(GX[i0]), x1=rd(GX[i1]), z0=rd(GZ[j0]), z1=rd(GZ[j1]), bot=rd(TOP, 5), top=rd(t, 5), tag='curb', mat='slab', src=src))

# ================================================================ the casings (8-AB3-2): 2" each side, 3" under the steel (note 1: Tower A's cores, Floor 9 and below)
casings = []
def case(m, x0, x1, z0, z1, top=CB, cv=3, holes=(), deep=0.):
    for a in less((min(x0, x1), max(x0, x1), min(z0, z1), max(z0, z1)), holes):
        casings.append(dict(x0=rd(a[0]), z0=rd(a[2]), x1=rd(a[1]), z1=rd(a[3]), bot=rd(m['top'] - (SH[m['shape']]['d'] + deep) * IN - cv * IN, 5), top=rd(top, 5), no=m['no'] or 0, shape=m['shape'], cov=rd(cv * IN)))
near = lambda ax, v, tol=.12: [m for m in ms if abs(m['a'][ax] - v) < tol and abs(m['b'][ax] - v) < tol]
at = lambda x, z: next(m for m in ms if m['no'] and not ew(m) and abs(m['a'][0] - x) < .15 and span(m, 1)[0] - .1 < z < span(m, 1)[1] + .1)
XA, XB_ = s_(170, 5), s_(36, 9)
for zs, (n, s), rk in (((141, 8.25), (NS, (141, 3.5)), 5), ((127, 2), ((127, 7.5), LN), 6), ((80, 0), ((80, 5.5), (79, 6.5)), 9), ((65, 5.75), ((65, 10.5), SN), 10)):
    z = s_(*zs); mm = sorted((m for m in near(1, z) if m['no'] and max(abs(m['a'][0]), abs(m['b'][0])) < 67.4), key=lambda m: min(m['a'][0], m['b'][0])); assert len(mm) == 6, (zs, [m['no'] for m in mm])
    zz = (s_(*n), s_(*s)); xs = [XA, *[(span(p, 0)[1] + span(q, 0)[0]) / 2 for p, q in zip(mm, mm[1:])], XB_]; rw = [q for c, q in COL.items() if int(c) // 100 == rk]
    for m, a, b in zip(mm, xs, xs[1:]):
        parts_ = [(a, b, 0.)]
        if m['no'] == 1892: c1, c2 = COL['1005'][1] + 2.25 * IN, COL['1006'][0] + 2 * IN; parts_ = [(a, c1, 16. - 33.), (c1, c2, .875), (c2, b, 16. - 33.)]      # 1'-4" deep at its two ends, 34 3/4" with its plates between
        if m['no'] == 548: c1 = COL['905'][0] + (COL['905'][1] - COL['905'][0]) / 2 + .75 - 2 * IN; parts_ = [(a, c1, 16. - 24.), (c1, b, 0.)]
        for p0, p1, dp in parts_:
            case(m, p0, p1, *zz, holes=rw, deep=dp)
            for q in rw:                                   # ... on to the columns' faces where they stand within 1" of it
                if min(p1, q[1]) - max(p0, q[0]) < 1e-3: continue
                for g0, g1 in ((q[3], zz[0]), (zz[1], q[2])):
                    if 1e-3 < g1 - g0 < 1.01 * IN: case(m, max(p0, q[0] - .125 * IN), min(p1, q[1] + .125 * IN), g0, g1, deep=dp)
def lanes(cid, side, u0, u1):
    c = COL[cid]; ps = PROF[cid]; cut = sorted({u0, u1, *[v for p in ps for v in p[:2] if u0 < v < u1]}); out = []
    for a, b in zip(cut, cut[1:]):
        h = [p for p in ps if p[0] < (a + b) / 2 < p[1]]
        if b - a > 1e-3: out.append((a, b, (min(p[2] for p in h) if side > 0 else max(p[3] for p in h)) if h else (c[2] - .1 * IN if side > 0 else c[3] + .1 * IN)))
    return out
def between(m, u0, u1, a, b, **kw):
    A = lanes(a, -1, u0, u1) if isinstance(a, str) else [(u0, u1, a)]; B = lanes(b, 1, u0, u1) if isinstance(b, str) else [(u0, u1, b)]; cut = sorted({q for l in A + B for q in l[:2]})
    for p, q in zip(cut, cut[1:]):
        if q - p > 1e-3: v = [next(l[2] for l in E if l[0] <= (p + q) / 2 <= l[1]) for E in (A, B)]; case(m, p, q, *v, **kw)
for x, u, c7, c8 in ((s_(143, 11), (s_(144, 3), s_(143, 7)), '702', '802'), (s_(63, 3), (s_(63, 7), s_(62, 11)), '707', '806')): between(at(x, -15), *u, s_(*LN), c7); between(at(x, 0), *u, c7, c8, cv=3.1)      # D-D, P: the hoistways' dividers
between(at(s_(117, .5), -15), s_(117, 5), s_(116, 8), s_(*LN), '703'); between(at(s_(117, 1), 0), s_(117, 5), s_(116, 9), '703', '803')      # A-A, D-D beside FE 50's hoistway
one = lambda no: next(m for m in ms if m['no'] == no)
case(one(652), s_(100, 4), s_(89, 7), s_(120, 5), s_(119, 7.5), cv=2)                          # K-K along Stair 3's well
case(at(s_(163, 9), 20), s_(164, 1.5), s_(163, 4.5), s_(89, 1), s_(80, 5.5)); case(at(s_(43, 5), 20), s_(43, 9.5), s_(43, .5), s_(89, 1), s_(80, 5.5))      # J-J beside Stairs 2 and 1

out = dict(level='F9', source='SCA-20 rev 3, SCA-21 rev 1 (Concrete plans, Floor 9), SA-157 rev 2 (its steel deck); 8-AB1-9, 8-AB2, 8-AB3, 7-AB5; E-A-16, A-A-38', raster_in=1, slabs=slabs, casings=casings, boxes=boxes, polys=polys, slopes=[], rakes=[], studs=[], prisms=[], guards=[], ladders=[],
           walls=[], stairs=[], steps=[], ramps=[], bays=[], openings=[dict(what=o[-1], x0=o[0], x1=o[1], z0=o[2], z1=o[3]) for o in OPEN], zones=[], deck=dict(flat=DT, valley=DB, sheet=rd(SHT, 6), strips=strips, angles=angles, cells=cells, plates=plates))
json.dump(out, open(DATA('f9_concrete.json'), 'w', newline='\n'), indent=0)
print(len(SLV), 'pipe sleeves'); print('F9:', len(slabs), 'slab pieces', dict(Counter(rd(s['t'] * 12, 2) for s in slabs)), ';', len(casings), 'casings;', len(boxes), 'curb pieces and slabs over;', len(polys), 'corner pieces;', len(OPEN), 'openings;', len(strips), 'deck strips,', sum(len(q['cuts']) for q in strips), 'cuts,', len(cells), 'cells,', len(plates), 'plates,', len(angles), 'angle legs; cells:', dict(LIKE))
if len(sys.argv) > 2:
    from PIL import Image, ImageDraw
    k = 12; W0 = int(210 * k); im = Image.new('RGB', (W0, W0), 'white'); d = ImageDraw.Draw(im); PX = lambda x, z: ((x + 105) * k, (z + 105) * k); R_ = lambda b, **kw: d.rectangle([PX(b['x0'], b['z0']), PX(b['x1'], b['z1'])], **kw)
    C = {}
    for s in slabs: t = (rd(s['t'] * 12, 1), rd(s['top'] - E9, 2)); R_(s, fill=C.setdefault(t, [(190, 205, 220), (150, 180, 210), (235, 200, 140), (200, 230, 200), (230, 190, 220), (250, 250, 150), (180, 220, 240), (240, 180, 160)][len(C) % 8]))
    for p in polys: d.polygon([PX(*q) for q in p['pts']], fill=(190, 205, 220) if p['bot'] > DB + .06 else (235, 200, 140))
    for c in casings: R_(c, outline=(200, 60, 40))
    for b in boxes: R_(b, fill=(200, 150, 200) if b['tag'] == 'curb' else (160, 200, 160))
    for r in [p for ps in PROF.values() for p in ps]: d.rectangle([PX(r[0], r[2]), PX(r[1], r[3])], fill=(40, 40, 40))
    for c in CELL: d.rectangle([PX(c[0], c[2]), PX(c[1], c[3])], outline=(90, 90, 200))
    for m in ms: d.line([PX(*m['a'][:2]), PX(*m['b'][:2])], fill=(60, 140, 60))
    im.save(sys.argv[2]); print(C)
