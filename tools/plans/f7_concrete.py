"""Tower A, Floor 7 (El 390'-0", the lower mechanical floor): the concrete and its steel deck (v2.12.3): SCA-17 rev 3 (the core, 1/4"), SCA-18 rev 3 (the floor,
1/8"), SA-156 rev 3 (the deck), A-A-31 / 32 (the curbs, the shafts' strings), Book 8 (8-AB1-8 curbs, 8-AB2-3 the slab on deck, 8-AB2-10 the wall's sills and curbs,
8-AB3-2 / 3 casings and narrow slabs, 8-AB3-19 the conduits' slots), Book 7 (7-AB5 the deck).  Floors 3 - 6's method (f3_6_concrete.py): every opening from its own
strings on a 1" raster; the corners as polygons.  The readings: docs/readings/f7_8_concrete.md.
  npx esbuild tools/plans/band_dump.ts --bundle --platform=node --format=esm --outfile=band_dump.mjs --loader:.json=json
  ONLY=F7,F8 Q="$(python tools/plans/f7_concrete.py --query)" OUT=band7.json node band_dump.mjs
usage: python tools/plans/f7_concrete.py band7.json [plan.png]   -> data/tower_a/f7_concrete.json"""
import json, math, os, sys
from collections import Counter, defaultdict
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); DATA = lambda f: os.path.join(ROOT, 'data', 'tower_a', f)
IN = 1 / 12; REF = 103.583; E7 = 390.0; el = lambda i: round(E7 + i * IN, 5); rd = lambda v, n=4: round(float(v), n)
def s_(ft, inch=0.0): return round(REF - (ft + inch / 12), 4)
fz = lambda v: v if isinstance(v, float) else s_(*v); f_ = lambda v: '' if isinstance(v, float) else f'"{v[0]}\'-{v[1]:g}""'.replace('.5"', ' 1/2"')
if sys.argv[1] == '--query': print(json.dumps([[-75, -50, 75, 50, 389, 390.5, 'cols', '^col:core'], [-106, -106, 106, 106, 389.3, 390.5, 'wall', '^col:upper'], [-106, -106, 106, 106, 389.0, 389.23, 'shelf', '^str:f7:conn:(AA|UU|WW)'], [-104, -104, 104, 104, 389.231, 389.9, 'thru', '^str:f[78]:(beam:.*:cover|(?!beam|stud|deck))'], [-106, -106, 106, 106, 390.9, 391.1, 'flush', '^col:upper']])); sys.exit(0)
Q = json.load(open(sys.argv[1])); L = json.load(open(DATA('f7_framing.json'), encoding='utf-8')); SH, ms = L['shapes'], L['members']
TOP, CB, DT, DB, SHT = el(-2), el(-8), el(-7.75), el(-9.25), .03 * IN      # the slab's top; the core's underside; the floor's (the deck's flats), the valleys'; 22 ga.
WI = 103.5205                                              # the spandrel's inner face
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
WC = [round(10 / 3 * k, 4) for k in range(-29, 30)]; HW, FACE = .78125, 102.4583          # the wall's columns along each wall: 3'-4" apart, 1'-6 3/4" wide, their inner face
for d in Q['wall']:                                        # (checked on the built ones)
    if d['tag'].endswith((':D', ':C')) and abs(max(map(abs, (d['lo'][0], d['hi'][0]))) - FACE) > .3 and abs(max(map(abs, (d['lo'][2], d['hi'][2]))) - FACE) > .3:
        k = 0 if abs(d['lo'][2]) > abs(d['lo'][0]) else 2; p = (d['lo'][k] + d['hi'][k]) / 2; assert min(abs(p - w) for w in WC) < HW + .01, d
SPL = sorted({(rd((d['lo'][k] + d['hi'][k]) / 2, 2), k, 1 if d['lo'][2 - k] > 0 else -1) for d in Q['wall'] if d['tag'].endswith(':splice') for k in [0 if abs(d['lo'][2]) > abs(d['lo'][0]) else 2]})   # the spandrels' splices: where along, which axis, which side
WALLC = [(p - HW, p + HW, *sorted((s * FACE, s * WI))) for s in (-1, 1) for p in WC]; WALLC += [(c, d, a, b) for a, b, c, d in WALLC]

# ================================================================ the openings
OPEN = []
# (99'-10.85", 107'-3.15", 97'-8.75": 1/8" off the string, the joints' plates there lie in its plane)
def O(w, e, n, s, what, sheet='SCA-17'): OPEN.append((fz(w), fz(e), fz(n), fz(s), f'{sheet}: {what}, {f_(w)} - {f_(e)}, {f_(n)} - {f_(s)}'))
for w, e in (((169, 11), (107, 3.15)), ((99, 10.85), (37, 3))): O(w, e, (141, 3.5), (127, 7.5), 'the express elevators\' shaft'); O(w, e, (79, 6.5), (65, 10.5), 'the express elevators\' shaft')
LOC = (((169, 11), (162, 8), ''), ((151, 5), (136, 5), ', the divider "143\'-7"" cased'), ((124, 7), (117, 5), ''), ((89, 2), (82, 0), ''), ((70, 9), (55, 9), ', the divider "62\'-11"" cased'), ((44, 6), (37, 3), ''))
for w, e, t in LOC: O(w, e, (126, 8.5), (96, 7.5), 'the local elevators\' hoistway' + t)
O((116, 8), (107, 3), (116, 2.5), (107, 1), 'FE 50\'s hoistway, its north part'); O((117, 5), (107, 3), (107, 1), (97, 1), 'FE 50\'s hoistway, 4304 beside it cased')
O((161, 11), (152, 2), (126, 8.5), (123, 6.5), 'the A.C. shaft north of 2947'); O((55, 0), (45, 3), (126, 8.5), (123, 6.5), 'the A.C. shaft north of 2947')
O((128, 10), (125, 9.5), (126, 8.5), (125, 2.5), 'the A.C. shaft by 603, 3\'-0 1/2" x 1\'-6", 1\'-2 1/2" from the hoistway (v2.12.4b)'); O((116, 8), (113, 8), (126, 8.5), (116, 10.5), 'the A.C. shaft, 3\'-0" wide'); O((109, 3), (107, 3), (126, 8.5), (121, 4.5), 'the A.C. shaft, 2\'-0" x 5\'-4"')
O((99, 11), (90, 0), (120, 6), (108, 4), 'Stair 3\'s opening'); O((92, 2), (90, 0), (101, 1), (96, 11.5), 'the shaft by 805 (8-AB3-53)'); O((100, 5), (99, 9), (101, 5), (99, 6), 'the slot by 804 (8-AB3-54)'); O((81, 0), (80, 4), (106, 3.5), (104, 3.5), 'the A.C. duct\'s opening, 8" x 2\'-0"')
O((164, 2), (153, 1), (88, 4.5), (80, 5.5), 'Stair 2\'s opening'); O((152, 3), (144, 4.5), (83, 7.5), (80, 5.5), 'the A.C. shaft by 902, 3\'-2" deep'); O((54, 1), (43, 0), (88, 4.5), (80, 5.5), 'Stair 1\'s opening')
O((70, 9.5), (63, 8), (82, 11.5), (80, 5.5), 'the A.C. shaft by 907'); O((62, 9.5), (54, 11), (83, 7.5), (80, 5.5), 'the A.C. shaft by 907, 3\'-2" deep')
O(COL['503'][1], (118, 6), (146, 3.5), (144, 1), 'the steam shaft by 503 (8-AB1-9)')
O((97, 8.75), (97, 2), (146, 2), (142, 2.5), 'the conduits\' slot by 505, 7", 1\'-5" from the column\'s middle (8-AB3-19A; v2.12.4b: east of its string, as on both sheets)'); O((94, 4), (90, 4), (143, 0), (142, 2.5), 'the slot by 505, 4\'-0" x 9 1/2"'); O((97, 9), (97, 2), (147, 8.5), (147, 1.5), 'the conduit\'s hole, 7" (round on 8-AB3-19A)')
O((109, 8), (109, 1), (64, 11.5), (61, 0), 'the conduits\' slot by 1004, 7" (8-AB3-19A)'); O((116, 10), (112, 10), (64, 11.5), (64, 2), 'the slot by 1004, 4\'-0" x 9 1/2"'); O((109, 8), (109, 1), (60, .5), (59, 5.5), 'the conduit\'s hole, 7" (round on 8-AB3-19A)')
a18 = 'SCA-18 / A-A-32'
for n, s in (((139, 8.5), (134, 1.5)), ((133, .5), (131, 3)), ((126, 4.5), (114, 1.5)), ((113, .5), (109, 11)), ((106, 4.5), (96, 7.5))): O((172, 2), (170, 9), n, s, 'the pipes\' and conduits\' shaft along the core', a18)
O((35, 8), (34, 8), (73, .5), (67, 5.5), 'the conduits\' shaft by 908', a18); a31 = 'SCA-18 / A-A-31'
RING = [((191, 8.5), (183, 10.5), (144, 9.5), (140, 9)), ((196, 5.5), (188, 9), (93, 1), (87, 5)), ((23, 5), (15, 11), (139, 8.5), (134, 8.5)), ((14, 7), (9, 1), (143, 6.5), (140, 9.5)), ((14, 7), (9, 1), (133, .5), (128, 6.5)), ((21, 3), (13, 9), (93, 1), (87, 5))]
for r in RING: O(*r, 'the air shaft', a31)
O((186, 1.5), (180, 10), (169, 10.5), (165, 9), 'the A.C. duct\'s opening', 'SCA-18, A-A-31, M-A-19; SA-15\'s channel at 165\'-7" along its south side'); O((36, 0), (34, 2), (159, 4), (154, 6), 'the opening cut in the field', 'SCA-18, SA-156')

# ================================================================ the curbs (top in inches from the finished floor), on the slab
CURB = []
def K(w, e, n, s, src, top=8.): CURB.append((fz(w), fz(e), fz(n), fz(s), el(top), src))
c6 = 'SCA-17 "6" conc. curb 8-AB1-8", A-A-32'; c9 = 'SCA-17 (9" wide, 8-AB1-8), A-A-32 "conc. curb"'; ca = 'SCA-18 note 4, A-A-31: the 6" curb round the opening'
for w, e in (((170, 5), (106, 9)), ((100, 5), (36, 9))):
    K(w, e, (141, 9.5), (141, 3.5), c6); K(w, e, (127, 7.5), (127, 1.5), c6); K(w, e, (80, .5), (79, 6.5), c6); K(w, e, (65, 10.5), (65, 4.5), c6)
K((170, 5), (169, 11), (146, 3.5), (140, 2.5), c6); K((170, 5), (169, 11), (80, .5), (60, 10.5), c6); K((37, 3), (36, 9), (146, 3.5), (95, 10.5), c6); K((37, 3), (36, 9), (80, .5), (60, 10.5), c6)
K((172, 8), (172, 2), (140, 2.5), (95, 10.5), c6 + ': 8" high round the shafts'); K((172, 8), (169, 11), (140, 2.5), (139, 8.5), c6)
c7 = c6 + ': both sides of the corridor, on past the girders'
WCRB = 98.0                                                # the wall curb's inner face: the sub-stations' curbs run to it
K((107, 3), (106, 9), (150, 9), (120, 10.5), c7); K((107, 3), (106, 9), (116, 8.5), (95, 10.5), c7);      # (v2.12.4a: none across the A.C. shaft room's opening, A-A-32)
K((100, 5), (99, 11), -WCRB, (95, 10.5), c7); K((107, 3), (106, 9), (80, .5), WCRB, c7); K((100, 5), (99, 11), (80, .5), (56, 5), c7)
sb = c6 + ': the electric sub-station\'s side'; K((77, 11), (77, 5), -WCRB, (141, 3.5), sb); K((129, 9), (129, 3), (65, 10.5), WCRB, sb)
st = c6 + ': round the steam shaft'; K((128, 9), (128, 3), (147, 11), (141, 3.5), st); K((118, 6), (118, 0), (147, 11), (141, 3.5), st); K((128, 9), (118, 0), (147, 11), (147, 5), st)
for w, e in (((172, 8), (161, 11)), ((152, 2), (135, 8)), ((125, 4), (114, 7)), ((110, 0), (106, 9)), ((100, 5), (97, 6)), ((95, 1), (81, 3)), ((71, 6), (55, 0)), ((45, 3), (36, 9))): K(w, e, (96, 7.5), (95, 10.5), c9)
for w, e in (((162, 8), (161, 11)), ((152, 2), (151, 5)), ((136, 5), (135, 8)), ((125, 4), (124, 7)), ((82, 0), (81, 3)), ((71, 6), (70, 9)), ((55, 9), (55, 0)), ((45, 3), (44, 6))): K(w, e, (127, 1.5), (95, 10.5), c9)
for w, e in (((161, 11), (152, 2)), ((55, 0), (45, 3))): K(w, e, (123, 6.5), (123, .5), 'SCA-17 "Curb 6" wide, El (+1\'-8")"', 20.)
NR = (127, 1.5)                                            # v2.12.4b: the legs run on north to the row's curb, along the elevators' wall (both sheets)
K((129, 4), (128, 10), NR, (124, 8.5), c6); K((129, 4), (125, 4), (125, 2.5), (124, 8.5), c6); K((125, 9.5), (125, 4), NR, (124, 8.5), c6 + ', to the 9" curb beside it')
k4 = 'SCA-17 "6" curbs to El (+1\'-4")"'; K((113, 8), (113, 2), NR, (116, 2.5), k4, 16.); K((109, 9), (109, 3), NR, (120, 10.5), k4, 16.); K((109, 9), (106, 9), (121, 4.5), (120, 10.5), k4, 16.); K((107, 3), (106, 9), NR, (120, 10.5), k4 + ', A-A-32: on the corridor\'s side too (v2.12.4b)', 16.); K((113, 2), (106, 9), (116, 8.5), (116, 2.5), c6)
K((81, 3), (79, 10), (106, 9.5), (103, 9.5), c6 + ': round the duct\'s opening')
c4 = '8-AB3-53, A-A-32 "(+1\'-0") high conc. curb": 4" wide round the shaft by 805'; K((92, 6), (92, 2), (101, 5), (96, 7.5), c4, 12.); K((92, 6), (90, 0), (101, 5), (101, 1), c4, 12.); K((92, 6), (90, 0), (96, 11.5), (96, 7.5), c4, 12.)
K((165, .5), (152, 3), (88, 10.5), (88, 4.5), c6 + ': Stair 2'); K((152, 9), (152, 3), (88, 10.5), (83, 7.5), c6); K((152, 9), (143, 10.5), (84, 1.5), (83, 7.5), c6); K((144, 4.5), (143, 10.5), (84, 1.5), (79, 11.5), c6)
K((54, 11), (42, 1.5), (88, 10.5), (88, 4.5), c6 + ': Stair 1'); K((54, 11), (54, 5), (88, 10.5), (83, 7.5), c6)
c9b = c6 + ' (SCA-17 "Curb 8-AB1-8"): one curb round the outside of the two shafts by 907, stepped at 62\'-9 1/2", none between them (v2.12.4b, the user)'
K((63, 3.5), (54, 5), (84, 1.5), (83, 7.5), c9b); K((63, 3.5), (62, 9.5), (84, 1.5), (82, 11.5), c9b); K((71, 3.5), (62, 9.5), (83, 5.5), (82, 11.5), c9b); K((71, 3.5), (70, 9.5), (83, 5.5), (79, 11.5), c9b)
K((36, 9), (34, 2), (73, 6.5), (73, .5), c6 + ': round the conduits\' shaft'); K((36, 9), (34, 2), (67, 5.5), (66, 11.5), c6 + ': round the conduits\' shaft'); K((34, 8), (34, 2), (73, 6.5), (66, 11.5), c6 + ': round the conduits\' shaft')
# v2.12.4a: A-A-32: Stair 2's curb runs on west to the post at 170'-7 1/2", with a block 10" x 8" ("curb") round it; Stair 1's the other hand (strings that add up to 207'-2")
OHS = lambda t: (lambda v: (int(v // 12), v % 12))(2486 - (t[0] * 12 + t[1]))
for w, e, n, s, t_ in (((170, 11.5), (165, .5), (88, 10.5), (88, 6.5), ', on to the post'), ((170, 11.5), (170, 1.5), (89, 4), (88, 10.5), ', the block round the post')):
    K(w, e, n, s, c6 + ': Stair 2' + t_); K(OHS(e), OHS(w), n, s, c6 + ': Stair 1' + t_)
for w, e, n, s in RING:
    w, e, n, s, h = fz(w), fz(e), fz(n), fz(s), 6 * IN
    for q in ((w - h, e + h, n - h, n), (w - h, e + h, s, s + h), (w - h, w, n - h, s + h), (e, e + h, n - h, s + h)): K(*q, ca)
# v2.12.4: the curb round the duct's opening by the plenum (A-A-32), and the base round every louvre post (the user: "aren't the bases of these strut walls encased?")
cp = 'A-A-32: "conc. curb" round the A.C. duct\'s opening by the plenum, 6"'; K((37, 3), (33, 8), (159, 10), (159, 4), cp); K((37, 3), (36, 9), (159, 10), (156, 4), cp); K((34, 2), (33, 8), (159, 10), (154, 0), cp); K((36, 9), (33, 8), (154, 6), (154, 0), cp)
sb7 = 'A-AB-322 B, -314 C, -317 E / F: the concrete base round the louvre post, 1\'-0" wide, "top of conc. curb El. +1\'-1\"" (its cement base with the finishes)'
LP = {}
for q in json.load(open(DATA('f8_framing.json'), encoding='utf-8'))['conn_parts']:
    if q['tag'].startswith('louvre') and q['tag'].endswith('flange'): b = LP.setdefault(q['g'], [9e9, -9e9, 9e9, -9e9]); b[:] = min(b[0], q['lo'][0]), max(b[1], q['hi'][0]), min(b[2], q['lo'][2]), max(b[3], q['hi'][2])
assert len(LP) == 36
for x0, x1, z0, z1 in LP.values():
    r0, r1 = 96.256 - 2.5 * IN, REF - (5 + 7 / 12)              # 2 1/2" past the inner flange; the wall's curb
    if abs(z0) > 96: m, a = (x0 + x1) / 2, sorted((math.copysign(r0, z0), math.copysign(r1, z0))); K(m - .5, m + .5, a[0], a[1], sb7, 13.)
    else: m, a = (z0 + z1) / 2, sorted((math.copysign(r0, x0), math.copysign(r1, x0))); K(a[0], a[1], m - .5, m + .5, sb7, 13.)
# the wall's sills and curbs (8-AB2-10.1 detail C, 10.5 detail Q)
v_ = lambda v: REF - v; EC = v_(6 + 11 / 12); BC = v_(10 + 6.25 / 12); s1, s2, s3 = v_(1 + 6.5 / 12), v_(4 + 11 / 12), v_(5 + 7 / 12)
bb = '8-AB2-10.1 B-B: the sill along the wall, 1\'-6 1/2" from the columns\' line, its top (+1\'-1")'; aa = '8-AB2-10.1 A-A: the curb 4\'-11" inside the columns\' line, 8" wide, its top (+1\'-9")'
for s in (-1., 1.):
    a, b = sorted((s * s1, s * WI)); K(-EC, EC, a, b, bb, 13.); K(a, b, -EC, EC, bb, 13.); a, b = sorted((s * s2, s * s3)); K(-BC, BC, a, b, aa, 21.); K(a, b, -BC, BC, aa, 21.)

# ================================================================ the steel deck: strips between the floor beams, its ribs along them
FB = [m for m in ms if abs(m['top'] - DT) < 1e-3 and m['no'] and abs(m['a'][0] - m['b'][0]) + abs(m['a'][1] - m['b'][1]) > 3]
ew = lambda m: abs(m['a'][0] - m['b'][0]) > abs(m['a'][1] - m['b'][1]); bf = lambda m: SH[m['shape']]['bf'] * IN; HI = [m for m in ms if m['top'] > el(-6.3) and m['no']]
LAP = 1 * IN; XC, ZN = 83.333, 43.333                      # the edge beams of the north and south bays (186'-11", 20'-3"); the lines the bays end on (146'-11", 60'-3")
strips, angles, ENDS = [], [], []
def span(m, ax): return sorted((m['a'][ax], m['b'][ax]))
def rows(ax, lo, hi, side):
    """the floor beams along axis ax that reach the wall on `side`, sorted across, between lo and hi: joined end to end where a line has two"""
    o = 1 - ax; out = {}
    for m in FB:
        if ew(m) != (ax == 0) or not lo - .02 < m['a'][o] < hi + .02 or max(side * v for v in span(m, ax)) < 84: continue
        out.setdefault(round(m['a'][o], 1), []).append(m)
    return [(sum(m['a'][o] for m in v) / len(v), sorted(v, key=lambda m: m['a'][ax])) for k, v in sorted(out.items())]
def end_beam(ax, side, c):
    """the beam across the strip's inner end at c: its flange's outer edge, its top"""
    o = 1 - ax; best = None
    for m in FB + HI:
        if ew(m) == (ax == 0) or not span(m, o)[0] - .3 < c < span(m, o)[1] + .3: continue
        p = side * m['a'][ax]; lim = (42, 44) if ax == 1 else (66, 70) if abs(c) < ZN else (82, 85)
        if lim[0] < p < lim[1] and (best is None or p > best[0]): best = (p, m)
    assert best, (ax, side, c); p, m = best; return side * (p + bf(m) / 2), m
def strip(ax, side, c0, c1, v0=False, v1=False, notch=()):
    c = (c0 + c1) / 2; e, m = end_beam(ax, side, c); e = side * max(side * end_beam(ax, side, v)[0] for v in (c, c0 + .1, c1 - .1) if abs(v) < 100); hi = m['top'] > el(-6.3); a_in = e + side * .75 * IN; a_out = side * (WI - .75 * IN)
    strips.append(dict(ax=ax, c0=rd(c0), c1=rd(c1), a0=rd(min(a_in, a_out)), a1=rd(max(a_in, a_out)), v0=v0, v1=v1, src='SA-156, 7-AB5-5 A-A: the 22 ga. deck, 1 1/2" deep, its ribs along the floor beams, its flats 1" on their flanges', cuts=[]))
    # the angle its inner end stands on (C-C / D-D 1 3/4 x 1 3/4 x 1/4; DD-DD 3 1/2 x 2 1/2 x 1/4, its long leg up, at the girders whose top is (-6))
    lg = 2.5 if hi else 1.75; u0, u1 = c0 + (3.25 if v0 else LAP + .25 * IN), c1 - (3.25 if v1 else LAP + .25 * IN)
    t = '7-AB5-5 ' + ('DD-DD: L 3 1/2 x 2 1/2 x 1/4' if hi else 'C-C / D-D: L 1 3/4 x 1 3/4 x 1/4') + f' on the flange of {m["no"]}, the deck\'s end on it'
    for x0, x1, y0, y1 in ((e, e + side * .25 * IN, DB - .25 * IN, min(m['top'], DB + (3.25 if hi else 1.5) * IN)), (e + side * .25 * IN, e + side * lg * IN, DB - .25 * IN, DB)):
        x0, x1 = sorted((x0, x1)); angles.append(dict(x0=rd(x0 if ax == 0 else u0), x1=rd(x1 if ax == 0 else u1), z0=rd(u0 if ax == 0 else x0), z1=rd(u1 if ax == 0 else x1), y0=rd(y0, 5), y1=rd(y1, 5), src=t))
    ENDS.append((ax, *sorted((e, a_in)), c0, c1))
edge = lambda g, sg: g[0] + sg * (max(bf(m) for m in g[1]) / 2 - LAP)
for side in (-1, 1):
    g = rows(1, -XC, XC, side); assert len(g) >= 20, (side, [k for k, _ in g])
    for p, q in zip(g, g[1:]): strip(1, side, edge(p, 1), edge(q, -1))
    g = rows(0, -96, 96, side); wl = WI - .75 * IN
    for p, q in zip([None] + g, g + [None]): strip(0, side, edge(p, 1) if p else -wl, edge(q, -1) if q else wl, v0=p is None, v1=q is None)
    print('bays, side', side, ':', len(rows(1, -XC, XC, side)) - 1, 'and', len(g) + 1)
# what is cut out of it: the openings; the wall's columns (7-AB5-9 detail K: 10" either side to 1'-1 1/2", with a beam 1'-0 1/2" to 1'-9 1/2"); the spandrels' splices (3 3/4")
CUTS = [o[:4] for o in OPEN]
def wall_cut(k, s, p, h, d): a = sorted((s * v_(d), s * 104)); CUTS.append((p - h, p + h, *a) if k == 0 else (*a, p - h, p + h))
BC_ = {(o, 1 if m['a'][ax] > 0 else -1, round(m['a'][o] / (10 / 3))) for m in ms for ax in [0 if ew(m) else 1] for o in [1 - ax] if m['no'] and max(abs(m['a'][ax]), abs(m['b'][ax])) > 100}
BC_ |= {(o, s, k) for o, s, k in ((1 - (0 if ew(m) else 1), 1 if m['b'][0 if ew(m) else 1] > 0 else -1, round(m['a'][1 - (0 if ew(m) else 1)] / (10 / 3))) for m in ms if m['no'] and max(abs(m['b'][0]), abs(m['b'][1])) > 100)}
for ax in (0, 1):
    for s in (-1, 1):
        for k in range(-29, 30): b = (ax, s, k) in BC_; wall_cut(ax, s, k * 10 / 3, (12.5 if b else 10) * IN, (21.5 if b else 13.5) * IN)
for p, k, s in SPL: wall_cut(k // 2, s, p, 20 * IN, 3.75 * IN + REF - WI)
THRU = []                                                  # what stands up through the deck from the floor beams (Floor 8's posts and their plates, the joints'): it is cut out round them, 1/2" clear
for d in Q['thru']:
    if d['lo'][1] > 389.3565 - 302: continue
    g = (.12 if d['tag'].endswith('cover') else .5) * IN; r = [d['lo'][0] - g, d['hi'][0] + g, d['lo'][2] - g, d['hi'][2] + g]
    if max(abs(r[0] + r[1]), abs(r[2] + r[3])) / 2 < 102.7: THRU.append([rd(v, 3) for v in r])
THRU = [r for i, r in enumerate(THRU) if not any(k[0] <= r[0] and k[1] >= r[1] and k[2] <= r[2] and k[3] >= r[3] and (k != r or j < i) for j, k in enumerate(THRU))]
print('cut round', len(THRU), 'posts and joints; the largest', sorted(((rd((r[1] - r[0]) * 12, 1), rd((r[3] - r[2]) * 12, 1)) for r in THRU), key=lambda v: -v[0] * v[1])[:6]); CUTS += [tuple(r) for r in THRU]
STEEL = 6.7278                                             # the chamfer plate's inner face: u + v from the two columns' lines (built)
DECK45 = {(-1, -1): 7.5, (1, 1): 7.5, (1, -1): 1.5, (-1, 1): 1.5}      # 7-AB5-17 detail T: the deck off the chamfer's steel, corners 100 / 300 and 200 / 400
for q in strips:
    o = 1 - q['ax']; r = (q['a0'], q['a1'], q['c0'], q['c1']) if q['ax'] == 0 else (q['c0'], q['c1'], q['a0'], q['a1'])
    for c in CUTS:
        b = (max(r[0], c[0]), min(r[1], c[1]), max(r[2], c[2]), min(r[3], c[3]))
        if b[1] - b[0] > 1e-4 and b[3] - b[2] > 1e-4: q['cuts'].append([rd(v) for v in (b if q['ax'] == 0 else (b[2], b[3], b[0], b[1]))])      # along, along, across, across
    cx, cz = (r[0] + r[1]) / 2, (r[2] + r[3]) / 2
    if max(abs(r[0]), abs(r[1])) > 100 and max(abs(r[2]), abs(r[3])) > 95.5 and q['ax'] == 0:
        sx, sz = np.sign(cx), np.sign(cz); q['cham'] = [float(sx), float(sz), rd(2 * REF - STEEL - DECK45[(sx, sz)] * IN * 2 ** .5)]       # keep sx x + sz z <= d

# ================================================================ the raster: where slab stands, and to what depth
TX = [-WI, WI, *[s * (REF - u) for s in (-1, 1) for u in (REF - FACE, 8., REF - WC[-1] - HW)]]; TZ = list(TX)
def put(r): TX.extend(r[:2]); TZ.extend(r[2:4])
for r in [*COL.values(), *[p for ps in PROF.values() for p in ps], *OPEN, *WALLC, *CUTS, *CURB]: put(r)
PLT = [((d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2]), d['hi'][1] + 302) for d in Q['thru'] if abs(d['lo'][1] + 302 - DT) < 1e-3 and d['hi'][1] + 302 < DT + 2 * IN and min(d['hi'][0] - d['lo'][0], d['hi'][2] - d['lo'][2]) > 2.5 * IN]
for r, _ in PLT: put(r)
# the spandrel's top flange (D7) and its splices end level with the sill, (+1'-1") : the concrete is cast up to the flange's underside, and against the splice plates
FLUSH = [((d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2]), d['lo'][1] + 302 if d['tag'].endswith(':D7') else 0) for d in Q['flush'] if abs(d['hi'][1] + 302 - el(13)) < 2e-3 and d['tag'].endswith((':D7', ':splice')) and max(map(abs, (d['lo'][0] + d['hi'][0], d['lo'][2] + d['hi'][2]))) / 2 < WI]
for r, _ in FLUSH: put(r)
SHELF = [(d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2]) for d in Q['shelf'] if d['tag'].endswith('angle') and d['hi'][1] - d['lo'][1] < .5 * IN and d['hi'][1] > DB - 302 - .01]
for q in strips: put((q['a0'], q['a1'], q['c0'], q['c1']) if q['ax'] == 0 else (q['c0'], q['c1'], q['a0'], q['a1']))
FL = [((m['a'][0] + m['b'][0]) / 2 - (abs(m['a'][0] - m['b'][0]) / 2 if ew(m) else bf(m) / 2), (m['a'][0] + m['b'][0]) / 2 + (abs(m['a'][0] - m['b'][0]) / 2 if ew(m) else bf(m) / 2),
       (m['a'][1] + m['b'][1]) / 2 - (bf(m) / 2 if ew(m) else abs(m['a'][1] - m['b'][1]) / 2), (m['a'][1] + m['b'][1]) / 2 + (bf(m) / 2 if ew(m) else abs(m['a'][1] - m['b'][1]) / 2), m['top']) for m in HI + [m for m in FB if m['shape'] == '16WF58' and abs(m['a'][0] + 69.25) < .1 and not ew(m)]]
CW, CE, CN, CS = s_(172, 10), s_(36, 5), s_(146, 9), s_(60, 5); FL = [f for f in FL if min(abs(f[0] + f[1]) / 2, 69.3) <= 69.3]
for r in FL + SHELF + [(CW, CE, CN, CS)]: put(r)
def grid(T, b):
    t2 = []
    for v in sorted(v for v in T if -b - 1e-6 <= v <= b + 1e-6):
        if not t2 or v - t2[-1] > .006 * IN: t2.append(v)
    a2 = np.array(t2); u = np.arange(-b, b + IN / 2, IN); keep = [v for v in u if np.min(np.abs(a2 - v)) > .5 * IN]; return np.array(sorted(keep + t2))
GX, GZ = grid(TX, WI), grid(TZ, WI); NX, NZ = len(GX) - 1, len(GZ) - 1; CX, CZ = (GX[:-1] + GX[1:]) / 2, (GZ[:-1] + GZ[1:]) / 2
ix = lambda x: int(np.abs(GX - x).argmin()); iz = lambda z: int(np.abs(GZ - z).argmin()); sl = lambda x0, x1, z0, z1: (slice(iz(z0), iz(z1)), slice(ix(x0), ix(x1)))
colm = np.zeros((NZ, NX), bool); HAS = np.ones((NZ, NX), bool); BOT = np.full((NZ, NX), DT + SHT, np.float64)          # (one underside, the deck's top, over the bare flanges between the sheets too: 0.03")
CORE = np.zeros((NZ, NX), bool); CORE[sl(CW, CE, CN, CS)] = True; BOT[CORE] = CB
for r in SHELF: BOT[sl(*r)] = DB
for ax, a0, a1, c0, c1 in ENDS: BOT[sl(a0, a1, c0, c1) if ax == 0 else sl(c0, c1, a0, a1)] = DB
DK = np.zeros((NZ, NX), bool)
for q in strips:
    r = (q['a0'], q['a1'], q['c0'], q['c1']) if q['ax'] == 0 else (q['c0'], q['c1'], q['a0'], q['a1']); M = np.zeros((NZ, NX), bool); M[sl(*r)] = True
    for c in q['cuts']: M[sl(*(c if q['ax'] == 0 else (c[2], c[3], c[0], c[1])))] = False
    DK |= M
BOT[DK] = DT + SHT
for x0, x1, z0, z1, t in FL: BOT[sl(x0, x1, z0, z1)] = t
for r, y in PLT: q = sl(*r); BOT[q] = np.where(BOT[q] < y - 1e-4, y, BOT[q])                 # cast on the plates that lie on the beams (their undersides seen from below)
for r in COL.values(): colm[sl(*r)] = True
for r in WALLC: colm[sl(*r)] = True
for o in OPEN: HAS[sl(*o[:4])] = False
# the corners: polygons (the raster keeps out of them): u, v from the two columns' lines
CZN = np.zeros((NZ, NX), bool); polys = []; S = 8.0; ci = REF - FACE
for sx in (-1, 1):
    for sz in (-1, 1):
        W = lambda u, v: (sx * (REF - u), sz * (REF - v)); box_ = lambda u0, u1, v0, v1: [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]; D = STEEL + DECK45[(sx, sz)] * IN * 2 ** .5; uc = REF - WC[-1] - HW
        def poly(P, bot, top, tag, src):
            if len(P) >= 3: polys.append(dict(pts=[[rd(c) for c in W(*p)] for p in P], bot=rd(bot, 5), top=rd(top, 5), tag=tag, src=src))
        for u0, u1, v0, v1 in ((ci, S, ci, S), (REF - WI, uc, REF - WI, ci), (REF - WI, ci, REF - WI, uc)):
            x0, x1 = sorted((sx * (REF - u0), sx * (REF - u1))); z0, z1 = sorted((sz * (REF - v0), sz * (REF - v1))); CZN[sl(x0, x1, z0, z1)] = True
            R_ = box_(u0, u1, v0, v1); t = 'SCA-18 note 2, 7-AB5-17 detail T: the slab at the corner'
            poly(clip(R_, 1, 1, D), DT + SHT, TOP, 'slab', t + ', on the deck'); poly(clip(clip(R_, 1, 1, STEEL), -1, -1, -D), DB, TOP, 'slab', t + ', between the deck and the chamfer\'s steel')
        K1, K2 = STEEL + (14 * IN) * 2 ** .5, STEEL + (22 * IN) * 2 ** .5; uE = 6 + 11 / 12; vE = 1 + 10 / 12; c1 = uE - vE; c2 = c1 - 8 * IN * 2 ** .5; h1 = el(13); u7 = lambda k, c: ((k + c) / 2, (k - c) / 2); q7 = '8-AB2-10.5 detail Q, R-R: the corner\'s curbs, 8" wide, their top (+1\'-1")'
        m_ = lambda P: [(v, u) for u, v in P]; qs = q7 + ', along the chamfer, 1\'-2" inside its steel'
        poly([u7(K1, c1), u7(K2, c1), u7(K2, -c1), u7(K1, -c1)], TOP, h1, 'curb', qs)
        for f in (lambda P: P, m_):
            poly(f([(uE, K1 - uE), (uE, vE), u7(K1, c1)]), TOP, h1, 'curb', qs + ', its end at the sill')
            poly(f([(uE - HW, ci), (uE, ci), (uE, K1 - uE), (uE - HW, K1 - uE + HW)]), TOP, h1, 'curb', qs + ', its stub 9 3/8" wide against the end column (A-AB-322 B; v2.12.4a)')
        a4, b4, ub = 4 + 11 / 12, 5 + 7 / 12, 10 + 6.25 / 12
        for f in (lambda P: P, m_): poly(f([u7(K2, c1), (a4 + c1, a4), (b4 + c2, b4), u7(K2, c2)]), TOP, h1, 'curb', q7 + ', from the wall\'s curb to the end column'); poly(f([(a4 + c1, a4), (ub, a4), (ub, b4), (b4 + c2, b4)]), TOP, h1, 'curb', q7 + ', from the wall\'s curb to the end column')
LIKE = Counter()
for x0, x1, z0, z1 in COL.values():                        # a strip of 4" or less between a column's face and the slab is cast with it (Floor 1's rule)
    i0, i1, j0, j1 = ix(x0), ix(x1), iz(z0), iz(z1)
    for ax, rng, at, dr, face in ((0, range(i0, i1), j0 - 1, -1, z0), (0, range(i0, i1), j1, 1, z1), (1, range(j0, j1), i0 - 1, -1, x0), (1, range(j0, j1), i1, 1, x1)):
        C_ = CZ if ax == 0 else CX
        for t in rng:
            cell = lambda q: (q, t) if ax == 0 else (t, q); q = at; cells = []; lim = C_.size
            while 0 <= q < lim and not HAS[cell(q)] and not colm[cell(q)] and abs(C_[q] - face) < 4 * IN: cells.append(cell(q)); q += dr
            if cells and 0 <= q < lim and HAS[cell(q)] and not colm[cell(q)] and abs(C_[q] - face) < 4 * IN + .1:
                for c in cells: HAS[c] = True; LIKE['beside a column'] += 1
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
                    for c in M_[g]: HAS[c] = True; colm[c] = False; BOT[c] = BOT[g]; LIKE['in a column\'s recess'] += 1
            run = [f] if f and HAS[f] else []
OK = HAS & ~colm & ~CZN; slabs = []
cs, ds = 'SCA-17 notes 1, 5: the core\'s slab, 6", its top (-2")', 'SCA-18 note 2, 8-AB2-3.2 C-C: the slab, 5 3/4" over the steel deck, its top (-2")'
KEY = np.where(OK, np.round((BOT - E7) * 12 * 1000).astype(np.int64) * 2 + CORE, 10 ** 9)
for k in sorted(set(KEY.ravel().tolist()) - {10 ** 9}):
    core = bool(k & 1); b = E7 + (k >> 1) / 12000
    for i0, j0, i1, j1 in rects(KEY == k):
        if GX[i1] - GX[i0] < 2e-3 or GZ[j1] - GZ[j0] < 2e-3: continue
        slabs.append(dict(x0=rd(GX[i0]), z0=rd(GZ[j0]), x1=rd(GX[i1]), z1=rd(GZ[j1]), top=rd(TOP, 5), t=rd(TOP - b, 5), src=cs if core else ds))
# the curbs: painted on the slab in their order, the later over the earlier; none over an opening
CT = np.zeros((NZ, NX)); CI = np.full((NZ, NX), -1, np.int16); BASE = (HAS | CZN) & ~colm
for k, c in enumerate(CURB): q = sl(*c[:4]); m = CT[q] <= c[4]; CT[q] = np.where(m, c[4], CT[q]); CI[q] = np.where(m, k, CI[q])
CI[~BASE] = -1; boxes = []
for t in sorted({y for _, y in FLUSH}):
    if t: CURB.append((0, 0, 0, 0, rd(t, 5), bb + '; here up to the underside of the spandrel\'s top flange, D7, which ends level with it'))
    for r, y in FLUSH:
        if y == t: q = sl(*r); CI[q] = np.where(CI[q] >= 0, len(CURB) - 1 if t else -1, -1)
grp = defaultdict(list)
for k, c in enumerate(CURB): grp[c[4], c[5]].append(k)
for (t, src), ks in grp.items():
    for i0, j0, i1, j1 in rects(np.isin(CI, ks)):
        if GX[i1] - GX[i0] < 2e-3 or GZ[j1] - GZ[j0] < 2e-3: continue
        boxes.append(dict(x0=rd(GX[i0]), x1=rd(GX[i1]), z0=rd(GZ[j0]), z1=rd(GZ[j1]), bot=rd(TOP, 5), top=rd(t, 5), tag='curb', mat='slab', src=src))

# ================================================================ the casings (8-AB3-2): 2" round the steel, 3" under it
casings = []
def case(m, x0, x1, z0, z1, top, cv=3, holes=()):
    for a in less((min(x0, x1), max(x0, x1), min(z0, z1), max(z0, z1)), holes):
        casings.append(dict(x0=rd(a[0]), z0=rd(a[2]), x1=rd(a[1]), z1=rd(a[3]), bot=rd(m['top'] - SH[m['shape']]['d'] * IN - cv * IN, 5), top=rd(top, 5), no=m['no'] or 0, shape=m['shape'], cov=rd(cv * IN)))
near = lambda ax, v, tol=.12: [m for m in ms if abs(m['a'][ax] - v) < tol and abs(m['b'][ax] - v) < tol]
at = lambda x, z: next(m for m in ms if m['no'] and not ew(m) and abs(m['a'][0] - x) < .15 and span(m, 1)[0] - .1 < z < span(m, 1)[1] + .1)
XA, XB = s_(170, 1), s_(36, 9.5)                           # the rows' casings run from the west girder's flange to the east one's
for zs, (n, s), rk in (((141, 8.5), ((142, 2.5), (141, 3.5)), 5), ((127, 1.5), ((127, 7.5), (126, 8.5)), 6), ((80, .5), ((80, 5.5), (79, 6.5)), 9), ((65, 5.5), ((65, 10.5), (64, 11.5)), 10)):
    z = s_(*zs); mm = sorted((m for m in near(1, z) if m['no'] and max(abs(m['a'][0]), abs(m['b'][0])) < 67.4), key=lambda m: min(m['a'][0], m['b'][0])); assert len(mm) == 6, (zs, [m['no'] for m in mm])
    zz = (s_(*n), s_(*s)); xs = [XA, *[(span(p, 0)[1] + span(q, 0)[0]) / 2 for p, q in zip(mm, mm[1:])], XB]; row = [q for c, q in COL.items() if int(c) // 100 == rk]
    for m, a, b in zip(mm, xs, xs[1:]):
        case(m, a, b, *zz, CB, holes=row)
        for q in row:                                      # ... on to the columns' faces where they stand within 1" of it
            if min(b, q[1]) - max(a, q[0]) < 1e-3: continue
            for g0, g1 in ((q[3], zz[0]), (zz[1], q[2])):
                if 1e-3 < g1 - g0 < 1.01 * IN: case(m, max(a, q[0]), min(b, q[1]), g0, g1, CB)
def lanes(cid, side, u0, u1):
    c = COL[cid]; ps = PROF[cid]; cut = sorted({u0, u1, *[v for p in ps for v in p[:2] if u0 < v < u1]}); out = []
    for a, b in zip(cut, cut[1:]):
        h = [p for p in ps if p[0] < (a + b) / 2 < p[1]]
        if b - a > 1e-3: out.append((a, b, (min(p[2] for p in h) if side > 0 else max(p[3] for p in h)) if h else (c[2] - .1 * IN if side > 0 else c[3] + .1 * IN)))
    return out
def between(m, u0, u1, a, b, top, **kw):
    A = lanes(a, -1, u0, u1) if isinstance(a, str) else [(u0, u1, a)]; B = lanes(b, 1, u0, u1) if isinstance(b, str) else [(u0, u1, b)]; cut = sorted({q for l in A + B for q in l[:2]})
    for p, q in zip(cut, cut[1:]):
        if q - p > 1e-3: v = [next(l[2] for l in E if l[0] <= (p + q) / 2 <= l[1]) for E in (A, B)]; case(m, p, q, *v, top, **kw)
for x, u, c7, c8 in ((s_(143, 11), (s_(144, 3), s_(143, 7)), '702', '802'), (s_(63, 3), (s_(63, 7), s_(62, 11)), '707', '806')):      # D-D: the dividers, 2" over their steel
    between(at(x, -15), *u, s_(126, 8.5), c7, el(-5.5)); between(at(x, 0), *u, c7, c8, el(-5.5))
between(at(s_(117, .5), -15), s_(117, 5), s_(116, 8), s_(126, 8.5), '703', CB); between(at(s_(117, 1), 0), s_(117, 5), s_(116, 9), '703', '803', el(-5.5))        # C beside FE 50's hoistway; D 4304
one = lambda no: next(m for m in ms if m['no'] == no)
case(one(4282), s_(116, 8), s_(106, 10), s_(116, 10.5), s_(116, 2.5), CB, 2); case(one(4281), s_(100, 4), s_(89, 7), s_(121, 1.5), s_(120, 5.4), CB, 2)
case(at(s_(164, 7), 20), s_(165, .5), s_(164, 2), s_(89, 1), s_(80, 5.5), CB); case(at(s_(42, 7), 20), s_(43, 0), s_(42, 1.5), s_(89, 1), s_(80, 5.5), CB)
# ================================================================ v2.12.4: the raised stair floors, the guard rails, the ladders, the setback's railing
FILL = 'A-A-31 note 6, A-A-32: the stair\'s floor raised to (+0\'-8"), light-weight fill on the slab with a cement finish'
# (v2.14.3, the user: the stair's floor carried on to the curb's back, 88'-6 1/2": a slot 2" wide was left between them)
XB = [(q['x0'], q['x1'], q['z0'], q['z1']) for q in boxes] + [r for ps in PROF.values() for r in ps]
def fill(w, e, n, s, what):
    for a in less((fz(w), fz(e), fz(n), fz(s)), XB): boxes.append(dict(x0=rd(a[0]), x1=rd(a[1]), z0=rd(a[2]), z1=rd(a[3]), bot=rd(TOP, 5), top=rd(el(8), 5), tag='fill', mat='slab', src=f'{FILL}: {what}')); XB.append(a)
OH = lambda t: (lambda v: (int(v // 12), v % 12))(2486 - (t[0] * 12 + t[1]))      # Stair 1 is Stair 2 the other hand (strings that add up to 207'-2")
for w, e, n, s, what in (((175, 7), (170, 3), (88, 6.5), (80, .5), 'the vestibule and the platform beside it'), ((175, 7), (170, 5), (80, .5), (79, 2), 'the platform by the ladder (its south edge scaled)'), ((170, 3), (164, 2), (88, 6.5), (80, .5), 'the stair\'s floor')):
    fill(w, e, n, s, 'Stair 2, ' + what); fill(OH(e), OH(w), n, s, 'Stair 1, ' + what)
fill((99, 11), (90, 0), (127, 5.5), (120, 5), 'Stair 3\'s floor')
# v2.12.4a: the raised floors and their ramps (A-A-32: "El. (+0'-8")", "ramp up"; note 6, A-AB-238 Y: 2 1/2" cement finish over high density foam on the slab, 4" at an open edge)
FR = 'A-A-32 note 6, A-AB-238 Y: the floor raised to (+0\'-8"), 2 1/2" cement finish over rigid foam on the slab'; SLOPES = []; RR = REF - (70 + 11 / 12), REF - (54 + 4.5 / 12), REF - (124 + 9 / 12), REF - (116 + 7 / 12)
ZN, ZS = s_(127, .5), s_(79, 10.5)                         # the corridor's ramps, 19'-0" long, start on these lines and end on 504's and 1004's outer faces
def ramp(x0, x1, z0, z1, ax, lo, hi, what):
    """up from (+0'-0") at lo to (+0'-8") at hi, along axis ax"""
    g = 8 * IN / (hi - lo); pl = [0, 0, 0]; pl[ax] = g; pl[2] = E7 - g * lo
    for a in less((x0, x1, z0, z1), XB + [o[:4] for o in OPEN]):
        SLOPES.append(dict(pts=[[rd(a[0]), rd(a[2])], [rd(a[1]), rd(a[2])], [rd(a[1]), rd(a[3])], [rd(a[0]), rd(a[3])]], bot=rd(TOP, 5), plane=[round(pl[0], 7), round(pl[1], 7), round(pl[2], 6)], tag='fill', src=f'{FR}: {what}, the ramp up from (+0\'-0")')); XB.append(a)
def raised(w, e, n, s, what):
    for a in less((fz(w), fz(e), fz(n), fz(s)), XB + [o[:4] for o in OPEN]): boxes.append(dict(x0=rd(a[0]), x1=rd(a[1]), z0=rd(a[2]), z1=rd(a[3]), bot=rd(TOP, 5), top=rd(el(8), 5), tag='fill', mat='slab', src=f'{FR}: {what}')); XB.append(a)
CX0, CX1, ZA, ZB = s_(106, 9), s_(100, 5), s_(97, 1), s_(79, 6.5)
ramp(RR[2], RR[3], ZA, ZB, 0, RR[2], RR[3], 'the cross corridor and the tool storage, west, 8\'-2"'); ramp(RR[0], RR[1], ZA, ZB, 0, RR[1], RR[0], 'the cross corridor and the tool storage, east')
ramp(CX0, CX1, COL['504'][2], ZN, 1, COL['504'][2], ZN, 'the corridor by 504 / 505, 19\'-0"'); ramp(CX0, CX1, ZS, COL['1004'][3], 1, COL['1004'][3], ZS, 'the corridor by 1004 / 1005, 19\'-0"')
raised(CX0, CX1, ZN, ZS, 'the corridor'); raised(RR[3], CX0, ZA, ZB, 'the cross corridor and the tool storage'); raised(CX1, RR[0], ZA, ZB, 'the cross corridor and the tool storage')
raised((113, 2), (106, 9), (127, 1.5), (116, 2.5), 'the A.C. shafts\' room by 604 (its curbs at (+1\'-4") stand 8" over it)'); raised((100, 5), (89, 6), (108, 1), (97, 1), 'the closet and the electric closet, entered from the corridor (their level ASSUMED)')
raised((82, 0), (70, 9), (127, 1.5), (97, 1), 'the tool storage west of P.E. 32, entered from the corridor (its level ASSUMED: the ramp starts on its east wall\'s line)')
# v2.12.4a: the equipment's concrete pads: outlines traced off A-A-31 rev 13 (registered on the 40 core columns, within 1"); (z, west edge, east edge) down each pad
PADS = [('air unit ACS-7-13', 8, [(-98., -86.68, -70.02), (-59.7, -86.68, -70.02)]), ('air unit ACS-7-5', 8, [(-98., -56.17, -39.95), (-96.05, -56.17, -40.12), (-95.36, -56.17, -40.12), (-91.83, -56.17, -40.46), (-68.83, -56.17, -40.46), (-64.73, -56.17, -48.75)]),
    ('air unit ACS-7-1', 8, [(-98., -33.27, -23.06), (-89.83, -33.27, -23.06), (-86.65, -32.18, -23.06), (-74., -32.18, -23.06)]), ('air unit ACS-7-9', 8, [(-98., -13.1, -6.25), (-96.05, -13.24, -6.0), (-93.43, -13.55, -5.63), (-92.66, -13.62, -5.63), (-74.05, -13.62, -5.63)]),
    ('air unit ACS-7-6', 8, [(-98., 30.25, 49.5), (-96.05, 30.66, 49.5), (-91.1, 31.95, 48.96), (-65.2, 31.95, 48.96)]), ('air unit ACS-7-2', 8, [(-98., 53.74, 63.9), (-89.7, 53.74, 63.9), (-86.78, 54.88, 63.9), (-74.53, 54.88, 63.9)]),
    ('air unit ACS-7-14', 8, [(-98., 70.95, 86.91), (-96.05, 71.05, 86.91), (-92.69, 71.31, 86.91), (-69.11, 71.31, 86.91), (-65.4, 71.31, 77.53)]),
    ('air unit ACS-7-11', 8, [(63.35, -86.12, -70.5), (91.97, -86.12, -70.5), (96.15, -87.1, -70.5), (96.15, -86.75, -70.85), (98., -86.75, -70.85)]), ('air unit ACS-7-4', 8, [(74.85, -63.32, -54.13), (87.7, -63.32, -54.13), (90.13, -63.58, -53.74), (97., -63.58, -53.74), (97., -63.35, -54.), (98., -63.35, -54.)]),
    ('air unit ACS-7-8', 8, [(66.22, -47., -31.5), (92., -47., -31.5), (97., -47.5, -30.), (97., -47., -30.4), (98., -47., -30.4)]), ('air unit ACS-7-10', 8, [(64.83, 3.86, 17.), (73.88, 3.86, 17.), (77.4, 6., 15.2), (93.6, 6., 15.2), (96.05, 4.55, 15.8), (97.5, 3.75, 16.17), (98., 3.75, 16.17)]),
    ('air unit ACS-7-3', 8, [(74.92, 23.58, 32.6), (87.47, 23.58, 32.6), (90.14, 23.58, 33.74), (97., 23.58, 33.74), (97., 23.8, 33.35), (98., 23.8, 33.35)]), ('air unit ACS-7-7', 8, [(64.21, 49.27, 56.58), (68.53, 40.52, 56.58), (92.9, 40.52, 56.6), (96.05, 40.25, 57.02), (97., 40.1, 57.15), (97., 40.4, 56.6), (98., 40.4, 56.6)]),
    ('air unit ACS-7-12', 8, [(64.35, 65.66, 83.65), (90.05, 65.66, 83.65), (95.35, 64.66, 83.65), (97.4, 64.5, 83.65), (97.4, 64.68, 83.5), (98., 64.68, 83.5)])]
sq = lambda what, t, x0, x1, z0, z1: PADS.append((what, t, [(z0, x0, x1), (z1, x0, x1)]))
for z in (20.84, 31.74): sq('pump P-7-1 / P-7-2, its base', 4, -86.67, -83.56, z, z + 8.); sq('its motor\'s side', 4, -83.56, -78.63, z + 2.55, z + 5.45)
for z in (-10.4, -.78): sq('pump P-7-3 / P-7-4, its base', 4, 86.19, 88.83, z, z + 6.6); sq('its motor\'s side', 4, 88.83, 93.77, z + 2.06, z + 4.5)
sq('converter SC-7-1, its north saddle', 4, -94.82, -92.22, 31.19, 32.64); sq('converter SC-7-1, its south saddle', 4, -94.82, -92.22, 47.85, 49.35); sq('converter SC-7-2, its north saddle', 4, 78.11, 80.43, -9.93, -8.73); sq('converter SC-7-2, its south saddle', 4, 78.11, 80.43, 6.1, 7.11)
sq('converter HX-7-3', 4, 85.02, 87.02, 31.59, 38.8); sq('pump P-7-5', 4, 90.07, 95.14, 31.58, 33.62); sq('pump P-7-6', 4, 90.07, 95.14, 36.68, 38.78)
for a in (('the hot water circulation pumps\' base', 8, -95.42, -89.86, -31.23, -26.22), ('hot water heaters 2 and 3, their base', 8, -95.42, -89.86, -26.22, -21.35), ('preheater 1, its base', 8, -92.91, -89.89, -16.36, -10.83), ('the starter\'s base', 8, -95.07, -92.04, -2.7, 1.31), ('fire pump 2, its base', 8, -95.06, -85.04, 4.06, 8.02)): sq(*a)
pm = {8: 'A-A-31 rev 13 "conc. pad" / "conc. curb" (note 7: tops (+0\'-8")); M-A-21 7-1 .. 7-4: 10" over the slab', 4: 'A-A-31 rev 13 "conc. pad"; A-AB-238 X: the lower base, 4" over the finished floor (its upper base on springs comes with the pump)'}
np_ = 0
for what, t, rows in PADS:
    for (za, a0, a1), (zb, b0, b1) in zip(rows, rows[1:]):
        P = [[a0, za], [a1, za], [b1, zb], [b0, zb]]; np_ += 1
        hit = [o for o in OPEN if o[0] < max(a1, b1) and o[1] > min(a0, b0) and o[2] < zb and o[3] > za]
        if zb - za < 1e-6: continue                        # (a step in its side)
        if not hit:                                        # (v2.12.4b: on to the wall's curb, round the bases of the louvre posts)
            PC = [P]
            for b in boxes:
                if b['src'] != sb7: continue
                N = []
                for p in PC:
                    m = clip(clip(p, 1, 0, b['x0']), -1, 0, -b['x1']); m = clip(clip(m, 0, 1, b['z0']), 0, -1, -b['z1']) if len(m) > 2 else []
                    if len(m) < 3: N.append(p); continue
                    q = clip(clip(p, 1, 0, b['x0']), -1, 0, -b['x1']); N += [clip(p, -1, 0, -b['x0']), clip(p, 1, 0, b['x1']), clip(q, 0, -1, -b['z0']), clip(q, 0, 1, b['z1'])]
                PC = [p for p in N if len(p) > 2 and min(max(v[k] for v in p) - min(v[k] for v in p) for k in (0, 1)) > .01]
            for p in PC: polys.append(dict(pts=[[rd(v) for v in q] for q in p], bot=rd(TOP, 5), top=rd(el(t), 5), tag='pad', src=f'{pm[t]}: {what}'))
            continue
        assert a0 == b0 and a1 == b1, what                 # (the duct's opening through the unit's pad)
        for q in less((a0, a1, za, zb), [o[:4] for o in hit]): polys.append(dict(pts=[[rd(q[0]), rd(q[2])], [rd(q[1]), rd(q[2])], [rd(q[1]), rd(q[3])], [rd(q[0]), rd(q[3])]], bot=rd(TOP, 5), top=rd(el(t), 5), tag='pad', src=f'{pm[t]}: {what}'))
GUARDS = []
def rail(src, *pts, top=8., drops=()):
    GUARDS.append(dict(pts=[[fz(x), fz(z)] for x, z in pts], base=rd(el(top), 5), h=3.0, mat='safety_yellow', src=src + ' (1 1/2" std pipe, ASSUMED make; yellow as a rule, the user)', **(dict(drops=list(drops)) if drops else {})))
g31 = 'A-A-31: "3\'-0" iron guard rail" on the curb round the A.C. duct\'s opening'; g32 = 'A-A-32: "conc. curb with 3\'-0" iron guard rail over"'
for w, e, n, s in RING:
    w, e, n, s, h = fz(w), fz(e), fz(n), fz(s), 3 * IN; rail(g31, (w - h, n - h), (e + h, n - h), (e + h, s + h), (w - h, s + h), (w - h, n - h))
for w, e in (((161, 8), (152, 5)), ((54, 9), (45, 6))): rail(g32 + ', the A.C. shaft', (w, (123, 3.5)), (e, (123, 3.5)), top=20.)
rail(g32 + ', the A.C. shaft by 902', ((151, 11), (83, 10.5)), ((144, 1.5), (83, 10.5)), ((144, 1.5), (80, 3)))
rail(g32 + ', the A.C. shafts by 907', ((55, 3), (83, 10.5)), ((63, .5), (83, 10.5)), ((63, .5), (83, 2.5)), ((71, .5), (83, 2.5)), ((71, .5), (80, 3)))
rail(g32 + ', the A.C. shaft', ((113, 5), (126, 5)), ((113, 5), (116, 5.5)), top=16.)
rail(g32 + ', the A.C. shaft by 603', ((109, 6), (126, 5)), ((109, 6), (121, 1.5)), ((107, 0), (121, 1.5)), ((107, 0), (126, 5)), top=16.)
rail('A-A-32: "opening for A.C. duct, conc. curb with 3\'-0" high guard rail over", by the plenum', ((37, 0), (156, 7)), ((37, 0), (159, 7)), ((33, 11), (159, 7)), ((33, 11), (154, 3)), ((36, 6), (154, 3)))
LADDERS = []; a31l = 'A-A-31'; rv = 'A-A-32: "iron ladder up to riser control valve"'
for name, face, out, x in (('beside 901', fz((170, 3)), -1, 0), ('beside 908', fz((36, 11)), 1, 0)):
    LADDERS.append(dict(name=name, axis='x', out=out, face=face, at=s_(77, 8.5), bot=rd(TOP, 5), top=400.0, bracket=[391.6, 399.4], on='column', cc=1.5, off=rd(8.5 * IN), reach=394.5, src=rv + ' (its height ASSUMED)'))
LADDERS.append(dict(name='in Stair 3', axis='z', out=1, face=s_(127, 5.5), at=s_(94, 9), bot=rd(el(8), 5), top=rd(400.4275, 5), bracket=[], soffit=True, cc=rd(17.5 * IN), off=.25, reach=394.5, src=rv + ' (its height ASSUMED: up to the casing over it)'))
LADDERS.append(dict(name='by 804, up to the transformer\'s space', axis='z', out=1, face=s_(95, 9.5), at=s_(93, 6.5), bot=rd(el(8), 5), top=rd(390 + 148.1 / 12, 5), bracket=[402.16], on='slab\'s edge', cc=2.0, off=rd(4.25 * IN), src='A-A-32: "iron ladder up to transformer space, set to clear beam above"'))
LADDERS.append(dict(name='in the A.C. pipe shaft', axis='z', out=1, face=rd(32.458 + .0096), at=8.87, bot=E7, top=402.0, bracket=[401.5], on='column', base='grating', cc=1.5, off=rd(33.11 - 32.468), reach=394.5, src='A-A-32: the A.C. pipe shaft by 1005, "iron ladder up to bm. above" (Floor 8\'s beam 4440, its bent bars on the web)'))
# v2.12.4b: the A.C. pipe shaft's cover (A-A-32: "cover over shaft with 70% free area subway type grating")
GRATINGS = [dict(x0=s_(99, 10.85), x1=13.95, z0=32.5, z1=s_(65, 10.5), top=E7, depth=1.25, thick=.1875, pitch=1.1875, rods=4., ledgers=['w', 's'],
    bars=[dict(x0=3.9, x1=13.95, z0=32.55, z1=32.6125, bot=el(-7.5), what='4340'), dict(x0=13.8875, x1=13.95, z0=32.6125, z1=37.66, bot=el(-7.5), what='4933')],
    src='A-A-32: the A.C. pipe shaft by 1005, "cover over shaft with 70% free area subway type grating" (B3\'s make; its level, the finished floor\'s, and its supports ASSUMED)')]
gn = 'A-A-31: "iron gooseneck ladder up to roof of elec. sub-station at El. (+14\'-0")"'
LADDERS += [dict(name='to the north sub-station\'s roof', axis='x', out=1, face=s_(77, 8), at=s_(160, 7), bot=rd(TOP, 5), top=404.0, inset=rd(4 * IN), bracket=[403.81], on='slab\'s edge', src=gn + ', placed as the south one from the post (scaled)'),
    dict(name='to the south sub-station\'s roof', axis='x', out=-1, face=s_(129, 6), at=s_(33, 7), bot=rd(TOP, 5), top=404.0, inset=rd(4 * IN), bracket=[403.81], on='slab\'s edge', src=gn + ' (scaled)')]
RAILING = dict(top=rd(TOP + 50 * IN, 5), low=rd(TOP + 33 * IN, 5), near=rd(REF - 21 * IN, 5), steel=FACE, at=[rd(10 / 3 * k, 5) for k in range(-28, 29)], end=rd(29 * 10 / 3 - 6.25 * IN, 5),
    src='A-AB-313 E / H, -314 A / C, -317 A, -322 B: the mechanical floor\'s railing along the setback, 3/4" x 3/4" aluminum')
out = dict(level='F7', source='SCA-17 rev 3, SCA-18 rev 3 (Concrete plans, Floor 7), SA-156 rev 3 (its steel deck); 8-AB2, 8-AB3, 7-AB5', raster_in=1, slabs=slabs, casings=casings, boxes=boxes, polys=polys, slopes=SLOPES, rakes=[], studs=[], prisms=[], guards=GUARDS, ladders=LADDERS, gratings=GRATINGS, railing=RAILING,
           walls=[], stairs=[], steps=[], ramps=[], bays=[], openings=[dict(what=o[-1], x0=o[0], x1=o[1], z0=o[2], z1=o[3]) for o in OPEN], zones=[], deck=dict(flat=DT, valley=DB, sheet=rd(SHT, 6), strips=strips, angles=angles))
json.dump(out, open(DATA('f7_concrete.json'), 'w', newline='\n'), indent=0)
print('F7:', len(slabs), 'slab pieces', dict(Counter(rd(s['t'] * 12, 2) for s in slabs)), ';', len(casings), 'casings;', len(boxes), 'curb pieces;', len(polys), 'corner pieces;', len(OPEN), 'openings;', len(strips), 'deck strips,', sum(len(q['cuts']) for q in strips), 'cuts,', len(angles), 'angle legs; cells:', dict(LIKE))
if len(sys.argv) > 2:
    from PIL import Image, ImageDraw
    k = 12; W0 = int(210 * k); im = Image.new('RGB', (W0, W0), 'white'); d = ImageDraw.Draw(im); P_ = lambda x, z: ((x + 105) * k, (z + 105) * k); R_ = lambda b, **kw: d.rectangle([P_(b['x0'], b['z0']), P_(b['x1'], b['z1'])], **kw)
    C = {}
    for s in slabs: t = rd(s['t'] * 12, 1); R_(s, fill=C.setdefault(t, [(190, 205, 220), (150, 180, 210), (235, 200, 140), (200, 230, 200), (230, 190, 220), (250, 250, 150)][len(C) % 6]))
    for p in polys: d.polygon([P_(*q) for q in p['pts']], fill=(200, 150, 200) if p['tag'] == 'curb' else (190, 205, 220) if p['bot'] > DB + .01 else (235, 200, 140))
    for c in casings: R_(c, fill=(245, 215, 205) if c['top'] > CB + .01 else None, outline=(200, 60, 40))
    for b in boxes: R_(b, fill={8: (200, 150, 200), 13: (150, 120, 200), 21: (120, 80, 160)}.get(round((b['top'] - E7) * 12), (220, 110, 160)))
    for r in [p for ps in PROF.values() for p in ps] + WALLC: d.rectangle([P_(r[0], r[2]), P_(r[1], r[3])], fill=(40, 40, 40))
    for m in ms: d.line([P_(*m['a'][:2]), P_(*m['b'][:2])], fill=(60, 140, 60))
    im.save(sys.argv[2]); print(C)
