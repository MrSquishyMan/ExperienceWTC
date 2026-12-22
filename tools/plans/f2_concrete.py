"""Tower A, Floor 2 (the plaza level, El 332'-0") concrete (v2.10.3): the core's slab, the floor round it with its open edges over the lobbies, the lip over the
exterior spandrel, the corners' curbs, the doors' lowered floor, the casings, the shafts' concrete up to Floor 3: SCA-14 rev 2 (the core, 1/4"), SCA-15 rev 3 (the
floor, 1/8"), Book 8's sections at Floor 2 (8-AB3-47.1 - 47.10, 53, 54) and typical details (8-AB3-2, 3, 17, 18; 8-AB1-5).  Floor 1's method
(tools/plans/f1_concrete.py): every opening from its own strings on a 1" raster, what is not square to it as polygons.  The readings: docs/readings/f2_concrete.md.
  npx esbuild tools/plans/band_dump.ts --bundle --platform=node --format=esm --outfile=band_dump.mjs --loader:.json=json
  Q="$(python tools/plans/f2_concrete.py --query)" OUT=f2band.json node band_dump.mjs
usage: python tools/plans/f2_concrete.py f2band.json   -> data/tower_a/f2_concrete.json"""
import json, math, os, sys
from collections import Counter, defaultdict
import numpy as np
import f2_ledge

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
IN = 1 / 12; REF = 103.583; R = IN; REF2 = 2 ** .5
def s_(ft, inch=0.0): return round(REF - (ft + inch / 12), 4)
E2 = 332.0
el = lambda inch: round(E2 + inch * IN, 5)                 # the sheets' "(-2 1/2)": inches from El 332'-0"
TOP, M25, UND = E2, el(-2.5), el(-7)                       # the core's (+-0); the floor's "(-2 1/2)"; both undersides (7" and 4 1/2" thick), 1/2" under the steel's top

QUERY = [[-70, -45, 70, 45, 331, 332.5, 'cols', '^col:core'], [-106, -106, 106, 106, 330, 331, 'wall', '^col:upper:[0-9]+:pl']]
if len(sys.argv) > 1 and sys.argv[1] == '--query': print(json.dumps(QUERY)); sys.exit(0)
Q = json.load(open(sys.argv[1])); L = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'f2_framing.json'))); SH = L['shapes']
def boxes_of(name):
    g, p = {}, defaultdict(list)
    for d in Q[name]:
        t = d['tag'].split(':')
        if t[-1] in ('fillet', 'weld', 'lug', 'dia'): continue
        b = g.setdefault(t[2], [1e9, -1e9, 1e9, -1e9]); b[0] = min(b[0], d['lo'][0]); b[1] = max(b[1], d['hi'][0]); b[2] = min(b[2], d['lo'][2]); b[3] = max(b[3], d['hi'][2])
        p[t[2]].append((d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2]))
    return g, p
COL, PROF = boxes_of('cols'); WALLC, _ = boxes_of('wall'); WH = [tuple(b) for b in WALLC.values()]
print(len(COL), 'core columns,', len(WALLC), 'wall columns')
FACE, V11, V19 = 102.4588, round(REF - 11 * IN, 4), round(REF - 19 * IN, 4)          # the wall columns' inner faces; 11" and 1'-7" inside the column line
WI, WO, FI = 103.5, 103.6667, 103.0833                     # the spandrel's web, its two faces; its flange's inner edge (the top flange El 331'-4" - 331'-6")

# ================================================================ the openings: x0, x1 (E strings), z0, z1 (S strings)
OPEN = []
fz = lambda v: v if isinstance(v, float) else s_(*v)
def O(w, e, n, s, what): OPEN.append((fz(w), fz(e), fz(n), fz(s), what))
def f_(v): return f'"{v[0]}\'-{v[1]:g}""'.replace('.5"', ' 1/2"')
def OS(w, e, n, s, what): O(w, e, n, s, f'SCA-14: {what}, {f_(w)} - {f_(e)}, {f_(n)} - {f_(s)}')
for w, e in (((169, 11), (107, 5)), ((99, 9), (37, 3))):
    OS(w, e, (141, 3.5), (127, 7.5), 'the express elevators\' shaft'); OS(w, e, (79, 6.5), (65, 10.5), 'the express elevators\' shaft')
for w, e, t in (((169, 11), (162, 8), ''), ((151, 5), (136, 5), ', the divider at "143\'-7"" cased'), ((124, 7), (117, 5), ''), ((89, 2), (82, 0), ''), ((70, 9), (55, 9), ', the divider at "62\'-11"" cased'), ((44, 6), (37, 3), '')):
    OS(w, e, (126, 8.5), (96, 7.5), 'the local elevators\' hoistway' + t)
OS((116, 8), (107, 5), (116, 2), (107, 1), 'FE 50\'s hoistway, its north part'); OS((117, 5), (107, 5), (107, 1), (99, 5.5), 'FE 50\'s hoistway, the divider beside it cased'); OS((116, 9), (107, 5), (99, 5.5), (97, 1), 'FE 50\'s hoistway, its south part')
OS((99, 11), (90, 0), (121, 2.5), (108, 2.5), 'Stair 3\'s opening (its west edge as on the First Floor and as the stair\'s wall on A-A-22)'); OS((106, 6), (100, 8), (141, 3.5), (138, 5.5), 'the opening between 504 and 505'); OS((102, 1), (100, 8), (129, 2), (127, 7.5), 'the opening by 605')
OS((106, 6), (100, 8), (70, 8), (65, 10.5), 'the opening between 1004 and 1005'); OS((100, 5), (99, 9), (101, 5), (99, 6), 'the opening by 804 (8-AB3-54)'); OS((92, 2), (90, 0), (101, 3.5), (96, 11.5), 'the shaft by 805 (8-AB3-53)')
OS((161, 7.5), (153, 9.5), (118, 3), (115, 8), 'the A.C. shaft'); OS((53, 4.5), (45, 6.5), (118, 3), (115, 8), 'the A.C. shaft'); OS((128, 9), (125, 6), (126, 8.5), (125, .5), 'the opening by 603')
OS((54, 7), (52, 9), (126, 8.5), (125, 10.5), 'the opening by 607 (its E strings scaled, ASSUMED)'); OS((149, 3.5), (146, 1.5), (88, 4.5), (80, 5.5), 'the shaft by 902'); OS((70, 9.5), (63, 8.5), (82, 11.5), (80, 5.5), 'the opening by 907')
OS((62, 9), (59, 9), (81, 10.5), (80, 5.5), 'the opening by 907'); OS((59, 9), (56, 7), (88, 4.5), (80, 5.5), 'the shaft by 907')
for k in range(4): b = 98 * 12 + 6.5 + k * 26.5; OS((106, 3.5), (105, 9.5), divmod(b + 21, 12), divmod(b, 12), 'a sleeve 1\'-9" long beside the bus ducts, 5 1/2" apart')
def slots(w, e, rows, what):
    for a, b in rows: OS(w, e, a, b, what)
slots((172, 2), (170, 10), (((141, 3.5), (131, 3)), ((130, 7), (127, 10)), ((126, 6), (114, 3.5)), ((113, 0), (110, 3)), ((107, 10.5), (98, 9.5)), ((98, 1.5), (96, 7.5)), ((84, 6), (82, 2)), ((76, 1.5), (65, 10.5))), 'the slot in the core\'s west wall (8-AB3-47.5 L-L)')
slots((36, 4), (35, 0), (((130, 2), (127, 8)), ((108, 10), (107, 0)), ((92, 9), (90, 7)), ((87, 3), (85, 5)), ((76, 1.5), (67, 4))), 'the slot in the core\'s east wall (8-AB3-47.5 L-L)')
slots((174, 6), (173, 10), (((141, 5.5), (139, 3.5)), ((137, 3.5), (135, 1.5)), ((133, 1.5), (130, 11.5)), ((129, 8.5), (127, 6.5)), ((125, 5.5), (123, 3.5)), ((121, 3.5), (119, 1.5)), ((117, 1.5), (114, 11.5)), ((112, 11.5), (109, 9.5)),
       ((107, 9.5), (104, 7.5)), ((102, 7.5), (100, 5.5)), ((98, 8.5), (96, 6.5)), ((94, 10.5), (90, 8.5)), ((88, 11.5), (84, 9.5)), ((79, 9), (77, 7)), ((76, 3), (74, 1)), ((72, 1), (69, 11)), ((67, 11), (65, 9))), 'the 8" slot west of the core (8-AB3-47.5 L-L)')
slots((33, 4), (32, 8), (((142, 6), (139, 10)), ((137, 10), (135, 8)), ((133, 7), (130, 5)), ((126, 7), (123, 11)), ((121, 1), (119, 5)), ((118, 1.5), (115, 11.5)), ((110, 7), (108, 5)), ((107, 1), (104, 11)), ((103, 1), (100, 11)), ((98, 11), (96, 9)),
       ((94, 11), (92, 9)), ((90, 7), (87, 5)), ((85, 3), (82, 1)), ((79, 6), (77, 4)), ((76, 3), (74, 1)), ((72, 1), (69, 11)), ((67, 11), (65, 9))), 'the 8" slot east of the core (8-AB3-47.5 L-L)')
e_ = 'SCA-15: the escalators\' opening, '
O((29, 7.5), (18, .5), (142, 0), (113, 7.5), e_ + '"29\'-7 1/2"" - "18\'-0 1/2"", "142\'-0"" - "113\'-7 1/2""'); O((28, 2), (23, 10), (149, 9), (142, 0), e_ + 'its north part (scaled: "conform with approved Escalator Shop Dwgs")')
O((23, 10), (19, 6), (150, 4), (142, 0), e_ + 'its north part (scaled: "conform with approved Escalator Shop Dwgs")')
# the slots along the walls, 8" wide, 11" to 1'-7" inside the column line: bay by bay, offset | slot | offset in inches off the columns' lines
T_ = (22, 76, 22); A_, B_ = (14, 40, 26), (26, 40, 14); C10 = [-96.667, *range(-90, 91, 10), 96.667]
def bays(over): return [A_, *[over.get(k, T_) for k in range(18)], B_]
WW = bays({3: (21, 80, 19), 4: (19, 66, 35), 5: (22, 79, 19), 6: (21, 76, 23), 11: (23, 76, 21), 12: (19, 79, 22), 13: (35, 66, 19), 14: (19, 80, 21)})
WE = bays({1: (21, 78, 21), 2: (28, 73, 19), 3: (19, 77, 24), 4: (30, 71, 19), 5: (19, 82, 19), 7: None, 8: (29, 72, 19), 9: (20, 80, 20), 10: None, 11: (23, 76, 21), 12: (19, 79, 22), 13: (35, 66, 19), 14: (19, 80, 21)})
JX = round(-V11, 4)                                        # Detail J (8-AB3-47.5): the west wall, the north one from 101 to 124, the south one from 359 to 336: x or z < -20
tj, tb = 'SCA-15, 8-AB3-47.5 detail J: open from 1\'-7" inside the column line to the wall, ', 'SCA-15, 8-AB3-47.1: the slot along the wall, 8" wide, 11" inside the column line, '
for wall, B in (('W', WW), ('E', WE), ('N', bays({})), ('S', bays({}))):
    for k, b in enumerate(B):
        if b is None: continue
        a0, a1 = round(C10[k] + b[0] * IN, 4), round(C10[k + 1] - b[2] * IN, 4); j = wall == 'W' or wall in 'NS' and C10[k + 1] < -19.9; sg = -1 if wall in 'WN' else 1
        lo, hi = sorted((sg * V19, sg * V11)); q = (tj if j else tb) + f'{b[1] // 12}\'-{b[1] % 12}" long, {b[0] // 12}\'-{b[0] % 12}" and {b[2] // 12}\'-{b[2] % 12}" off the columns\' lines'
        O(*((lo, hi, a0, a1) if wall in 'WE' else (a0, a1, lo, hi)), q)
JF = round(FACE - .1 * IN, 4)                              # (a hair short of the columns' faces: the gussets' ends lie in that plane)
for r in ((-V11, -JF, -V11, V11), (-V11, -20.0, -V11, -JF), (-V11, -20.0, JF, V11)): O(*r, 'SCA-15, 8-AB3-47.5 detail J: the slab ends on the columns\' inner faces')
# the express shafts' bays between the 500 / 1000 columns: no slab (8-AB3-17.1 A-A, 17.2 B-B)
CZ1, CZ2, LIP = s_(146, 3.5), s_(60, 10.5), 2.5 * IN; X5 = 66.542
for z0, z1, n in ((CZ1, s_(141, 3.5), 500), (s_(65, 10.5), CZ2, 1000)):
    for x0, x1 in ((-X5, -3.667), (3.667, X5)): O(round(x0, 4), round(x1, 4), round(z0, 4), round(z1, 4), f'8-AB3-17.1 A-A, 17.2 B-B: open between the {n} line\'s columns, from the marble\'s face to the shaft\'s channel')
VX, VZ = 70.5833, 84.5                                     # the lobbies: a rectangle left out of the raster, its concrete put back as polygons
VN = s_(146, 6)
for s in (-1, 1):
    O(-VX, VX, *sorted((s * VZ, s * abs(VN))), 'SCA-15: open over the lobby (the floor in this rectangle: polygons)')
    x5 = COL['501'][0]; O(round(x5, 4), round(-x5, 4), *sorted((s * abs(VN), round(s * abs(CZ1), 4))), 'the core\'s edge on the columns\' faces')

# ================================================================ the levels: (x0, x1, z0, z1, top, thickness inches, what), painted in order
LEV = []
def lev(x0, x1, z0, z1, top, t, what): LEV.append((*(round(v, 4) for v in (x0, x1, z0, z1)), top, t, what))
XW, XW2 = s_(172, 6.5), s_(172, .5); cs = 'SCA-14 "(+-0)": the core\'s slab, 7", its top El 332\'-0"'
lev(XW, -XW, CZ1, CZ2, TOP, 7, cs)
for s in (-1, 1):
    for x in (-1, 1):
        a, b = sorted((x * abs(XW), x * abs(XW2))); za, zb = (VN, s_(141, 8.5)) if s < 0 else (s_(65, 5.5), -VN); lev(a, b, za, zb, M25, 4.5, 'SCA-14: the floor "(-2 1/2)" up to "172\'-0 1/2"" / "35\'-1 1/2"" beside the corner')
        a, b = sorted((x * abs(XW2), x * abs(COL['501'][0]))); lev(a, b, *sorted((s * abs(VN), s * abs(CZ1))), TOP, 7, cs + ', 2 1/2" past the corner column\'s face')
sill = 'SCA-14 "(-1 1/2)": the sill, '
lev(s_(116, 9), s_(107, 5), s_(97, 1), s_(96, 7.5), el(-1.5), 5.5, sill + '5 1/2" wide, at FE 50\'s hoistway'); lev(COL['905'][1] - 10 * IN, COL['906'][0], s_(80, 5.5), s_(79, 6.5), el(-1.5), 5.5, sill + '11" wide, from 905 to 906 at the express shaft')
# the doors in the east wall (8-AB3-47.7 N-N, P-P): 4" inside the columns' lines
D1, D2 = round(20 - 4 * IN, 4), round(10 + 4 * IN, 4); X26, X30, X80, X96 = (round(REF - v, 4) for v in (2.5, 3.0, 8.0, 9.5))
nn, pp = 'SCA-15, 8-AB3-47.7 N-N: the doors\' floor "(-4 1/2)", ', 'SCA-15, 8-AB3-47.7 P-P: between the doors, '
DZ = ((-D1, -D2), (D2, D1)); DM = (-D2, D2)
for z0, z1 in DZ:
    lev(X96, X80, z0, z1, M25, 6.5, nn + 'the floor beside its step 9" deep for 1\'-6"'); lev(X80, X30, z0, z1, el(-4.5), 4.5, nn + 'to 8\'-0" inside the column line'); lev(X30, V11, z0, z1, el(-4.5), 7.5, nn + '7 1/2" thick to 3\'-0"')
lev(X30, X26, *DM, M25, 9.5, pp + 'its underside "(-1\'-0")" to 3\'-0"'); lev(X26, V11, *DM, el(-4.5), 7.5, pp + '"(-4 1/2)" to 2\'-6"')

# ================================================================ the raster (1", every edge of a drawing on a line of its own)
EDGE = round(96.6667 + 6 * IN, 4)                          # the corners: the slab's edge 6" past the beams 7000 / 7001 / 7051 / 7113
TX, TZ = [-V11, V11, -FACE, FACE, -EDGE, EDGE], [-V11, V11, -FACE, FACE, -EDGE, EDGE]
for r in COL.values(): TX += r[:2]; TZ += r[2:]
for ps in PROF.values():
    for p in ps: TX += p[:2]; TZ += p[2:]
for o in OPEN + LEV: TX += o[:2]; TZ += o[2:4]
def grid(T, b):
    t2 = []
    for v in sorted(v for v in T if -b - 1e-6 <= v <= b + 1e-6):
        if not t2 or v - t2[-1] > .05 * IN: t2.append(v)
    a2 = np.array(t2); u = np.arange(-b, b + R / 2, R); keep = [v for v in u if np.min(np.abs(a2 - v)) > .5 * IN]
    return np.array(sorted(keep + t2))
GX, GZ = grid(TX, V11), grid(TZ, V11); NX, NZ = len(GX) - 1, len(GZ) - 1; CX, CZ = (GX[:-1] + GX[1:]) / 2, (GZ[:-1] + GZ[1:]) / 2
ix = lambda x: int(np.abs(GX - x).argmin()); iz = lambda z: int(np.abs(GZ - z).argmin())
sl = lambda x0, x1, z0, z1: (slice(iz(z0), iz(z1)), slice(ix(x0), ix(x1)))
colm, OPENM, CRN = (np.zeros((NZ, NX), bool) for _ in range(3))
for r in list(COL.values()) + WH:
    if r[0] < V11 and r[1] > -V11 and r[2] < V11 and r[3] > -V11: colm[sl(*r)] = True
for o in OPEN: OPENM[sl(*o[:4])] = True
for sx in (-1, 1):
    for sz in (-1, 1): CRN[sl(*sorted((sx * EDGE, sx * V11)), *sorted((sz * EDGE, sz * V11)))] = True
TOPC = np.full((NZ, NX), M25); UNC = np.full((NZ, NX), UND); SRC = np.full((NZ, NX), -1, np.int16)
for n, (x0, x1, z0, z1, top, t, _) in enumerate(LEV): q = sl(x0, x1, z0, z1); TOPC[q] = top; UNC[q] = round(top - t * IN, 5); SRC[q] = n
LIKE = Counter()
def like(c, f, what): TOPC[c], UNC[c], SRC[c], OPENM[c] = TOPC[f], UNC[f], SRC[f], False; LIKE[what] += 1
for x0, x1, z0, z1 in COL.values():                        # a strip of 4" or less between a column's face and an opening's edge is cast with the slab (Floor 1's rule, v2.9.5: it could not be formed)
    i0, i1, j0, j1 = ix(x0), ix(x1), iz(z0), iz(z1)
    for ax, rng, at, dr, face in ((0, range(i0 - 1, i1 + 1), j0 - 1, -1, z0), (0, range(i0 - 1, i1 + 1), j1, 1, z1), (1, range(j0 - 1, j1 + 1), i0 - 1, -1, x0), (1, range(j0 - 1, j1 + 1), i1, 1, x1)):
        C_ = CZ if ax == 0 else CX
        for t in rng:
            cell = lambda q: (q, t) if ax == 0 else (t, q); q = at; cells = []
            if colm[cell(q)] or not OPENM[cell(q)]: continue
            while OPENM[cell(q)] and not colm[cell(q)] and abs(C_[q] - face) < 4 * IN: cells.append(cell(q)); q += dr
            if not OPENM[cell(q)] and not colm[cell(q)] and abs(C_[q] - face) < 4 * IN + .1:
                for c in cells: like(c, cell(q), 'beside a column')
for cid, ps_ in PROF.items():                              # the recesses of a column's section take the slab before them, cast against the steel (Floor 1's rule, v2.9.5)
    r = COL[cid]; i0, i1, j0, j1 = ix(r[0]), ix(r[1]), iz(r[2]), iz(r[3]); st = np.zeros((j1 - j0, i1 - i0), bool)
    for p_ in ps_: q = sl(*p_); st[max(q[0].start - j0, 0):q[0].stop - j0, max(q[1].start - i0, 0):q[1].stop - i0] = True
    SIDES = defaultdict(lambda: defaultdict(list))
    for j, i in np.argwhere(~st).tolist():
        best = None
        for ax, dj, di in ((0, -1, 0), (0, 1, 0), (1, 0, -1), (1, 0, 1)):
            a, b, n = j, i, 0
            while 0 <= a < j1 - j0 and 0 <= b < i1 - i0 and not st[a, b]: a += dj; b += di; n += 1
            if not (0 <= a < j1 - j0 and 0 <= b < i1 - i0) and (best is None or n < best[0]): best = (n, (a + j0, b + i0), ax, dj + di)
        if best and not colm[best[1]]: SIDES[best[2], best[3]][best[1]].append((j + j0, i + i0))
    for (ax, sg), M_ in SIDES.items():
        G_ = GX if ax == 0 else GZ; run = []
        for f in sorted(M_, key=lambda f: f[1 - ax]) + [None]:
            if f and not OPENM[f] and (not run or f[1 - ax] == run[-1][1 - ax] + 1): run.append(f); continue
            if run and G_[run[-1][1 - ax] + 1] - G_[run[0][1 - ax]] > 2.5 * IN:
                for g in run:
                    for c in M_[g]: like(c, g, 'in a column\'s recess'); colm[c] = False
            run = [f] if f and not OPENM[f] else []
print('cast against the columns (cells):', dict(LIKE))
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
slabm = ~colm & ~OPENM & ~CRN; slabs = []
for n in sorted(set(SRC[slabm].tolist())):
    a = slabm & (SRC == n)
    for tc in sorted(set(TOPC[a].tolist())):
        for u in sorted(set(UNC[a & (TOPC == tc)].tolist())):
            for i0, j0, i1, j1 in rects(a & (TOPC == tc) & (UNC == u)):
                if GX[i1] - GX[i0] < 2e-3 or GZ[j1] - GZ[j0] < 2e-3: continue
                slabs.append(dict(x0=round(float(GX[i0]), 4), z0=round(float(GZ[j0]), 4), x1=round(float(GX[i1]), 4), z1=round(float(GZ[j1]), 4), top=round(tc, 5), t=round(tc - u, 5),
                                  src=LEV[n][6] if n >= 0 else 'SCA-15 "(-2 1/2)": the floor\'s slab, 4 1/2"'))

# ================================================================ boxes, polygons, sloped pieces
boxes, polys, slopes, casings = [], [], [], []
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
rd = lambda v, n=4: round(float(v), n)
def pb(x0, x1, z0, z1, bot, top, tag, src, mat='concrete', holes=()):
    if abs(x1 - x0) < 2e-3 or abs(z1 - z0) < 2e-3 or top - bot < 1e-3: return
    for a in less((min(x0, x1), max(x0, x1), min(z0, z1), max(z0, z1)), holes): boxes.append(dict(x0=rd(a[0]), x1=rd(a[1]), z0=rd(a[2]), z1=rd(a[3]), bot=rd(bot, 5), top=rd(top, 5), tag=tag, mat=mat, src=src))
def area(P): return abs(sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P)))) / 2
def tidy(P):
    out = []
    for p in P:
        if not out or math.dist(p, out[-1]) > 1e-3: out.append((rd(p[0]), rd(p[1])))
    return out[:-1] if len(out) > 1 and math.dist(out[0], out[-1]) <= 1e-3 else out
def poly(pts, bot, top, src, tag='slab'):
    pts = tidy(pts)
    if len(pts) >= 3 and area(pts) > 2e-4 and top - bot > 1e-3: polys.append(dict(pts=[list(p) for p in pts], bot=rd(bot, 5), top=rd(top, 5), tag=tag, src=src))
def slope(pts, bot, plane, src, tag='slab'):
    """a convex piece whose top is the plane El = c + a x + b z"""
    pts = tidy(pts)
    if len(pts) >= 3 and area(pts) > 2e-4: slopes.append(dict(pts=[list(p) for p in pts], bot=rd(bot, 5), plane=[round(v, 7) for v in plane], tag=tag, src=src))
def clip(P, a, b, c):
    """the convex P where a x + b z <= c"""
    out = []
    for i in range(len(P)):
        p, q = P[i], P[(i + 1) % len(P)]; u, v = a * p[0] + b * p[1] - c, a * q[0] + b * q[1] - c
        if u <= 1e-9: out.append(p)
        if (u < -1e-9 and v > 1e-9) or (u > 1e-9 and v < -1e-9): t = u / (u - v); out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
    return out
def minus(A, B):
    """the convex A less the convex B: convex pieces"""
    out = []; s = sum(B[i][0] * B[(i + 1) % len(B)][1] - B[(i + 1) % len(B)][0] * B[i][1] for i in range(len(B)))
    if s < 0: B = B[::-1]
    for i in range(len(B)):
        p, q = B[i], B[(i + 1) % len(B)]; a, b = q[1] - p[1], p[0] - q[0]; c = a * p[0] + b * p[1]          # (inside: a x + b z <= c)
        o = clip(A, -a, -b, -c)
        if len(o) >= 3 and area(o) > 2e-4: out.append(o)
        A = clip(A, a, b, c)
        if len(A) < 3 or area(A) < 1e-5: break
    return out

# ---- the open edges over the two lobbies (SCA-15's arcs; 8-AB3-47.10 W-W)
ww = 'SCA-15 "face of concrete", 8-AB3-47.10 W-W: the floor\'s edge over the lobby, '
def arc(c, r, a0, a1, n): return [(c[0] + r * math.cos(a0 + (a1 - a0) * k / n), c[1] + r * math.sin(a0 + (a1 - a0) * k / n)) for k in range(n + 1)]
Rb, Rc, Rs = 352 + 8.75 * IN, 21 + .5 * IN, 80 + 2.5 * IN; crown = REF - (185 + 10.25 * IN)
Cb = (0.0, crown + Rb); Cc = (s_(149, 9), s_(161, 7.75)); Cs = (s_(92, 0), s_(148, 10.5))
def meet(c1, r1, c2, r2):
    """the point where the small circle touches the big one from inside (they are tangent within the strings' rounding)"""
    d = math.dist(c1, c2); return ((c2[0] - c1[0]) / d, (c2[1] - c1[1]) / d)
ang = lambda c, p: math.atan2(p[1] - c[1], p[0] - c[0])
n1 = meet(Cb, Rb, Cc, Rc); n2 = meet(Cs, Rs, Cc, Rc)       # outward along the centres' lines
aB, aS = math.atan2(n1[1], n1[0]), math.atan2(n2[1], n2[0]); print('arcs: tangent within', [round(math.dist(Cb, Cc) + Rc - Rb, 3), round(math.dist(Cs, Cc) + Rc - Rs, 3)], 'ft')
EA = [(Cs[0] - Rs, VN), *arc(Cs, Rs, -math.pi, aS % (2 * math.pi) - 2 * math.pi, 12), *arc(Cc, Rc, aS % (2 * math.pi) - 2 * math.pi, aB, 24)[1:], *arc(Cb, Rb, aB, -math.pi / 2, 24)[1:]]      # the west half, from the core's corner to the crown
def off(P, d):
    """the line P moved d into the floor (to its left: the void is on its right going from the corner to the crown), mitred"""
    out = []
    for i, p in enumerate(P):
        n = []
        for a, b in ((i - 1, i), (i, i + 1)):
            if a < 0 or b >= len(P): continue
            u = (P[b][0] - P[a][0], P[b][1] - P[a][1]); l = math.hypot(*u); n.append((u[1] / l, -u[0] / l))
        if len(n) == 1: n.append(n[0])
        k = 1 + n[0][0] * n[1][0] + n[0][1] * n[1][1]; out.append((p[0] + d * (n[0][0] + n[1][0]) / k, p[1] + d * (n[0][1] + n[1][1]) / k))
    return out
NODES = [(-69.5833, VN), (-69.5833, -70.0), (-50.0, -80.8333), (-30.0, -81.9167), (-10.0, -83.0), (0.0, -83.0)]          # the edge beams' centre lines (SA-10)
E8, B1 = off(EA, 8 * IN), off(NODES, 1.0); assert E8[0][0] < EA[0][0] and B1[1][0] < NODES[1][0], (E8[0], B1[1])
E8[0] = (E8[0][0], VN); E8[-1] = (0.0, E8[-1][1]); B1[-1] = (0.0, B1[-1][1]); E9, SM = el(-9.5), 0.0
def along_line(P):
    d = [0.0]
    for a, b in zip(P, P[1:]): d.append(d[-1] + math.dist(a, b))
    return d
def at_line(P, p):
    """the station on the line P nearest to p"""
    best, d = (1e9, 0.0), 0.0
    for a, b in zip(P, P[1:]):
        l = math.dist(a, b); t = max(0.0, min(1.0, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (l * l))); q = (a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]))
        best = min(best, (math.dist(p, q), d + t * l)); d += l
    return best[1]
def point(P, s):
    for a, b in zip(P, P[1:]):
        l = math.dist(a, b)
        if s <= l + 1e-9: return (a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l)
        s -= l
    return P[-1]
sB, sE = along_line(B1), along_line(E8)
ST = sorted([(at_line(B1, p), s) for p, s in zip(E8, sE)] + [(s, at_line(E8, p)) for p, s in zip(B1[1:-1], sB[1:-1])]); ST[0] = (0.0, 0.0); ST[-1] = (sB[-1], sE[-1])
mx = 0.0; S2 = []
for a, b in ST: mx = max(mx, b); S2.append((a, mx))
for sx in (1, -1):
    for sz in (1, -1):
        m = lambda P: [(sx * x, sz * z) for x, z in P]; pt = lambda P, s: point(P, s)
        for i in range(len(EA) - 1): poly(m([EA[i], EA[i + 1], E8[i + 1], E8[i]]), E9, el(-3.4), ww + 'the last 8" at "(-3 1/2)"')   # (1/10" up: some studs' heads end at -3 1/2)
        for (a, b), (c, d) in zip(S2, S2[1:]): poly(m([pt(B1, a), pt(B1, c), pt(E8, d), pt(E8, b)]), E9, M25, ww + 'its underside "(-9 1/2)" from 1\'-0" behind the edge beam')
        for a, b in zip(B1[1:], B1[2:]): poly(m([(a[0], -VZ), (b[0], -VZ), b, a]), UND, M25, 'SCA-15 "(-2 1/2)": the floor\'s slab, 4 1/2", beside the lobby\'s edge')
# ---- the corners (8-AB3-47.8 detail R, 47.9 detail U): the slab's edge 1'-9 3/8" inside the corner spandrel's web, from 6" past one beam to 6" past the other
WEBI = 200.518; NE_ = round(WEBI - (19.375 + 2) * IN * REF2, 4); RO_ = NE_ - EDGE
for sx in (-1, 1):
    for sz in (-1, 1): poly([(sx * EDGE, sz * EDGE), (sx * RO_, sz * EDGE), (sx * EDGE, sz * RO_)], UND, M25, 'SCA-15, 8-AB3-47.8 / 47.9: the floor in the corner, its edge 1\'-9 3/8" inside the corner spandrel\'s web')

# ---- the lip over the spandrel (8-AB3-47.1 B-B): the east wall, the north one from 124, the south one from 336
CE, CN = round(REF + 39.5 * IN, 4), round(REF + 33.5 * IN, 4); V8, V15, V45 = round(REF + 8 * IN, 4), round(REF + 15 * IN, 4), round(WO + 4.5 * IN, 4); XC = 97.448
b1 = '8-AB3-47.1 B-B: the concrete over the exterior spandrel, '
def rect(wall, u0, u1, v0, v1):
    s = -1 if wall in 'NW' else 1; a, b = sorted((s * v0, s * v1)); return (u0, u1, a, b) if wall in 'NS' else (a, b, u0, u1)
def along(wall, u0, u1, v0, v1, bot, top, tag, src, mat='slab'): pb(*rect(wall, u0, u1, v0, v1), bot, top, tag, src, mat, WH)
def tilt(wall, v0, e0, v1, e1):
    """the plane through El e0 at v0 and El e1 at v1, across the wall"""
    k = (e1 - e0) / (v1 - v0); s = -1 if wall in 'NW' else 1; return (0.0, s * k, e0 - k * v0) if wall in 'NS' else (s * k, 0.0, e0 - k * v0)
def lip(wall, u0, u1, v0, v1, bot, plane, src):
    for a in less(rect(wall, u0, u1, v0, v1), WH): slope([(a[0], a[2]), (a[1], a[2]), (a[1], a[3]), (a[0], a[3])], bot, plane, src, 'band')
RUN = {'N': [(-20.0, XC)], 'S': [(-20.0, XC)], 'E': [(-XC, -D1), (D1, XC)]}
for w, rr in RUN.items():
    c = CE if w == 'E' else CN; pl = tilt(w, V8, el(-4.75), c, el(-5.5))
    for u0, u1 in rr:
        along(w, u0, u1, V11, FI, el(-8), el(-4), 'band', b1 + '"(-4)" from 11" inside the column line, 4" thick to the flange'); along(w, u0, u1, FI, WI, 331.5, el(-4), 'band', b1 + '"(-4)", on its top flange')
        along(w, u0, u1, WI, WO, 331.5, el(-4), 'band', b1 + '"(-4)", on its top flange'); along(w, u0, u1, WO, V8, el(-12), el(-4), 'band', b1 + '"(-4)" to 8" outside the line, round the flange')
        t = f'the lip out to {"3" if w == "E" else "2"}\'-{"3 1/2" if w == "E" else "9 1/2"}", pitched from "(-4 3/4)" to "(-5 1/2)"'
        if u0 == -20.0:                                    # beside 124 / 336 the ledge's level end (f2_ledge.py), then 1'-6" with the soffit "(-1'-0 1/2")" (8-AB3-47.2 detail plan C)
            q0, q1 = round(f2_ledge.END, 4), round(f2_ledge.END + 18 * IN, 4); lip(w, q0, q1, V8, c, el(-12.5), pl, '8-AB3-47.2 detail plan C: ' + t); u0 = q1
        lip(w, u0, u1, V8, V15, el(-12), pl, b1 + t); lip(w, u0, u1, V15, c, el(-10.5), pl, b1 + t)
        along(w, u0, u1, WO, V45, 327.1667, el(-12), 'bandweb', b1 + '4 1/2" on the web\'s outside down to its bottom flange', 'concrete')
pl = tilt('E', WO, el(-4.5), CE, el(-5.5))
for u0, u1, t in ((*DZ[0], nn), (*DM, pp), (*DZ[1], nn)):
    along('E', u0, u1, V11, FI, el(-12), el(-4.5), 'band', t + 'on to the spandrel, 7 1/2" thick'); along('E', u0, u1, FI, WI, el(-12), 331.3333, 'band', t + 'round the spandrel\'s top flange'); along('E', u0, u1, FI, WO, 331.5, el(-4.5), 'band', t + 'over the spandrel\'s top flange')
    lip('E', u0, u1, WO, V15, el(-12), pl, t + 'the lip pitched to "(-5 1/2)" at its edge, no step'); lip('E', u0, u1, V15, CE, el(-10.5), pl, t + 'the lip pitched to "(-5 1/2)" at its edge, no step')
    along('E', u0, u1, WO, V45, 327.1667, el(-12), 'bandweb', b1 + '4 1/2" on the web\'s outside down to its bottom flange', 'concrete')
# the two plaza corners: the curb S-S on the corner spandrel, the lip square to the corner, its two pitches meeting on the hip
WEBO, WT = 200.636, el(-5); K0, K1, K2 = WEBI - 2 * IN * REF2, WEBI + 4 * IN * REF2, WEBI + 8 * IN * REF2
ss, sr = '8-AB3-47.8 S-S: the curb on the corner spandrel, 6" wide, 2" of it inside the web, its top "(+6)"', 'SCA-15, 8-AB3-47.8 detail R / 47.9 detail U: the lip round the corner, '
for sz in (-1, 1):
    m = lambda P: [(x, sz * z) for x, z in P]; strip = lambda a, b: m([(XC, a - XC), (a - XC, XC), (b - XC, XC), (XC, b - XC)])
    poly(strip(K0, WEBI), WT, el(6), ss, 'curb'); poly(strip(WEBI, WEBO), WT, el(6), ss, 'curb'); poly(strip(WEBO, K1), el(-10.5), el(6), ss + ', down through the lip', 'curb')
    poly(strip(K1, K2), el(-10.5), el(-4), sr + '"(-4)" to 8" outside the web', 'band')
    a = K2 - XC; poly(m([(XC, a), (a, XC), (V8, XC), (V8, V8), (XC, V8)]) if a < V8 - 1e-3 else m([(XC, V8), (V8, XC), (V8, V8)]), el(-10.5), el(-4.75), sr + '"(-4 3/4)" at the foot of its two pitches', 'band')
    slope(m([(XC, V8), (V8, V8), (CE, CN), (XC, CN)]), el(-10.5), tilt('S' if sz > 0 else 'N', V8, el(-4.75), CN, el(-5.5)), sr + 'to "El (-5 1/2)" at its edge', 'band')
    slope(m([(V8, XC), (CE, XC), (CE, CN), (V8, V8)]), el(-10.5), tilt('E', V8, el(-4.75), CE, el(-5.5)), sr + 'to "El (-5 1/2)" at its edge', 'band')

# ================================================================ the casings
def case(no, shape, x0, x1, z0, z1, bot, top, holes=()):
    for a in less((min(x0, x1), max(x0, x1), min(z0, z1), max(z0, z1)), holes): casings.append(dict(x0=rd(a[0]), z0=rd(a[2]), x1=rd(a[1]), z1=rd(a[3]), bot=rd(bot), top=rd(top, 5), no=no, shape=shape, cov=3 * IN))
ms = [m for m in L['members'] if m['no']]; CB = [tuple(p) for ps in PROF.values() for p in ps]
bot3 = lambda m, b=3: m['top'] - SH[m['shape']]['d'] * IN - b * IN
find = lambda no, x=None: next(m for m in ms if m['no'] == no and (x is None or abs(m['a'][0] - x) < .1))
Z6, Z9 = (s_(127, 7.5), s_(126, 8.5)), (s_(80, 5.5), s_(79, 6.5))
XEND = 66.5 + 3.5 * IN                                     # the end walls' beams 3002 - 3011 (bare): the casings run to their webs
for r, zz in ((range(1921, 1927), Z6), (range(1927, 1933), Z9)):
    mm = sorted((find(no) for no in r), key=lambda m: m['a'][0]); xs = [-XEND, *[(p['b'][0] + q['a'][0]) / 2 for p, q in zip(mm, mm[1:])], XEND]
    # (over the flange of 3003 / 3005 / 3008 / ..., which ends in the casing's side: 1/8" proud of it)
    zx = (zz[0], zz[1] + .125 * IN) if zz == Z9 else (zz[0] - .125 * IN, zz[1]); F0 = 66.5 - 4 * IN
    for m, a, b in zip(mm, xs, xs[1:]):
        for c, d, z in ((a, max(a, -F0), zx), (max(a, -F0), min(b, F0), zz), (min(b, F0), b, zx)):
            if d - c > 1e-3: case(m['no'], m['shape'], c, d, *z, bot3(m), UND, CB)
    # (the sill from 905 to 906 is 1 1/2" lower: its underside is the slab's, so the casing's top is one plane)
def ends(cid, side, x0, x1):
    """the casing's end on a column, against its steel: (x0, x1, z) lane by lane"""
    ps = PROF[cid]; cut_ = sorted({x0, x1, *[v for p in ps for v in p[:2] if x0 < v < x1]}); out = []
    for a, b in zip(cut_, cut_[1:]):
        h = [p for p in ps if p[0] < (a + b) / 2 < p[1]]
        if b - a > 1e-3: out.append((a, b, (min(p[2] for p in h) if side > 0 else max(p[3] for p in h)) if h else (COL[cid][2] - .1 * IN if side > 0 else COL[cid][3] + .1 * IN)))   # (beside the column: a hair short of its face, the seats' ends lie in it)
    return out
def divider(no, x, x0, x1, n, s, top):
    """a casing between two hoistways, from n to s: an El 332 coordinate or a column"""
    m = find(no, x); lanes = ends(s, 1, x0, x1) if isinstance(s, str) else ends(n, -1, x0, x1) if isinstance(n, str) else [(x0, x1, 0)]; cut_ = sorted({x0, x1, *[q for l in lanes for q in l[:2]]})
    if isinstance(n, str) and isinstance(s, str): cut_ = sorted(set(cut_) | {q for l in ends(n, -1, x0, x1) for q in l[:2]})
    val = lambda e, side, a, b: next(l[2] for l in ends(e, side, x0, x1) if l[0] <= (a + b) / 2 <= l[1]) if isinstance(e, str) else e
    for a, b in zip(cut_, cut_[1:]):
        if b - a > 1e-3: case(no, m['shape'], a, b, val(n, -1, a, b), val(s, 1, a, b), bot3(m), top)
dd = lambda no: next(m['top'] for m in ms if m['no'] == no) + 2 * IN
for x, (w, e), c7, c8, nb in ((s_(143, 11), ((144, 3), (143, 7)), '702', '802', 1864), (s_(63, 3), ((63, 7), (62, 11)), '707', '806', 1871)):
    a, b = s_(*w), s_(*e); divider(nb, x, a, b, Z6[1], c7, dd(nb)); divider(1881 if x < 0 else 1882, x, a, b, c7, c8, dd(1881))
divider(1866, s_(117, .5), s_(117, 5), s_(116, 8), Z6[1], '703', UND); divider(1876, s_(117, 1), s_(117, 5), s_(116, 9), '703', '803', dd(1876))
m = find(1869); case(1869, m['shape'], s_(100, 5), s_(89, 7), s_(122, 1), s_(121, 2.5), bot3(m), UND)
m = find(1906); z_ = m['a'][1]                             # (from the slab beside 703, and from the divider south of it)
case(1906, m['shape'], COL['703'][1], s_(116, 8), z_ - 4 * IN, s_(107, 1), bot3(m), UND)          # (to 703's face, under the slab beside it; v2.10.5)
for x0, za, zb in ((s_(116, 8), z_ - 4 * IN, s_(107, 1)), (s_(116, 9), s_(107, 1), z_ + 4 * IN)): case(1906, m['shape'], x0, COL['704'][0], za, zb, bot3(m), m['top'] + 2 * IN)
# the beams of the doors' floor (8-AB3-47.7 N-N "conc. f.p. to beam, see 8-AB1-5"): 2" round the steel, from the columns to 9'-6" inside
def soffit(x, z):
    d = D2 < abs(z) < D1
    return el(-12) if x > X30 and abs(z) < D1 else el(-9) if d else UND
done = []
for no in (7147, 7162, 7149, 7158, 7148, 7160):
    k = next(b for b in L['skew']['beams'] if b['no'] == no); s = SH[k['shape']]; (ax, az), (bx, bz) = k['wa'], k['wb']; l = math.hypot(bx - ax, bz - az); nx, nz = -(bz - az) / l, (bx - ax) / l; h = s['bf'] / 24 + 2 * IN; mid = nx * ax + nz * az
    P = [(X96, -40.), (FACE, -40.), (FACE, 40.), (X96, 40.)]; P = clip(clip(P, nx, nz, mid + h), -nx, -nz, h - mid); pieces = [P]
    for B in done: pieces = [q for p in pieces for q in minus(p, B)]
    done.append(P); bo = k['top'] - s['d'] * IN - 2 * IN
    for p in pieces:
        for xa, xb in ((X96, X30), (X30, FACE)):
            for za, zb in ((-40, -D1), (-D1, -D2), (-D2, D2), (D2, D1), (D1, 40)):
                q = clip(clip(clip(clip(p, 1, 0, xb), -1, 0, -xa), 0, 1, zb), 0, -1, -za)
                if len(q) >= 3 and area(q) > 2e-4: poly(q, bo, soffit((xa + xb) / 2, (za + zb) / 2), f'SCA-15, 8-AB3-47.7 N-N, 8-AB1-5: casing of {k["shape"]} {no}, 2" round the steel, from its column to 9\'-6" inside the wall', 'casing')

# the groove of 3" or less left beside a casing by the edge of the doors' thicker floor is cast with it (ASSUMED: it could not be formed; v2.10.5)
for P in done:
    za, zb = min(q[1] for q in P), max(q[1] for q in P)
    if sum(abs(q[1] - za) < 2e-3 for q in P) < 2: continue                          # (a skew beam: a wedge, not a groove)
    for e in (D1, D2, -D1, -D2):
        for g0, g1 in ((zb, e), (e, za)):
            if 0 < g1 - g0 < 3 * IN: poly([(X96, g0), (X30, g0), (X30, g1), (X96, g1)], el(-9), UND, 'ASSUMED: the groove between the doors\' floor and the casing beside it, filled', 'casing'); print('groove filled at S', round(g0, 3), round(g1, 3))

# ================================================================ the curved openings round the revolving doors: cut out of the doors' floor
# 8" wide, their outer radius 3'-6 1/2", about a point 3'-11 1/2" inside the column line, midway between the columns ("118'-7"", "88'-7"")
RO, RI, XR = 3 + 6.5 * IN, 2 + 10.5 * IN, round(REF - (3 + 11.5 * IN), 4)
HOLES = []                                                 # (its middle, the side of it, the angle it starts at on the wall's side: 45 degrees past the middle at the other end)
for zc, near in ((-15.0, 1), (15.0, -1)):                  # near: the side of 227 / 233, where the opening runs on 1'-5" past the centre's line
    for sg in (-1, 1): HOLES.append((zc, sg, math.radians(67 if sg == near else 90)))
def lanes(xa, xb, a0):
    """the slab beside one opening between xa and xb (from the centre): trapezoids (x, x, z, z, z, z), the hole's inner and outer edge at each x"""
    q = math.sqrt(.5); xs = [-RO * q, -RI * q, RI * math.cos(a0), RO * math.cos(a0)]
    xs = sorted({round(v, 6) for v in xs + [-RO * q + (RO * math.cos(a0) + RO * q) * k / 20 for k in range(21)] + [xa, xb] if xa - 1e-9 <= v <= xb + 1e-9})
    outer = lambda x: math.sqrt(max(0., RO * RO - x * x)); inner = lambda x: -x if x < -RI * q else math.sqrt(RI * RI - x * x) if x <= RI * math.cos(a0) + 1e-9 else x * math.tan(a0)
    return [(u, v, inner(u), inner(v), outer(u), outer(v)) for u, v in zip(xs, xs[1:]) if v - u > 1e-5]
rest, moved = [], 0
for s in slabs:
    P = [(s['x0'], s['x1'], s['z0'], s['z1'])]
    for zc, sg, a0 in HOLES:
        z_ = sorted((zc + sg * 1.95, zc + sg * 3.6)); br = (max(s['x0'], XR - RO * math.sqrt(.5)), min(s['x1'], XR + RO * math.cos(a0)), max(s['z0'], z_[0]), min(s['z1'], z_[1]))
        if br[1] - br[0] < 1e-4 or br[3] - br[2] < 1e-4: continue
        P = [q for a in P for q in less(a, [br])]; moved += 1; lo, hi = sorted((sg * (br[2] - zc), sg * (br[3] - zc)))
        for u, v, iu, iv, ou, ov in lanes(br[0] - XR, br[1] - XR, a0):
            for zu, zv, wu, wv in ((lo, lo, iu, iv), (ou, ov, hi, hi)):
                poly([(XR + u, zc + sg * zu), (XR + v, zc + sg * zv), (XR + v, zc + sg * wv), (XR + u, zc + sg * wu)], s['top'] - s['t'], s['top'], s['src'] + '; the curved opening round the revolving door, 8" wide, outer radius 3\'-6 1/2"')
    for a in P: rest.append({**s, 'x0': rd(a[0]), 'x1': rd(a[1]), 'z0': rd(a[2]), 'z1': rd(a[3])})
slabs = rest; print('slab pieces cut by the curved openings:', moved)

# ================================================================ the core's edges and walls
qq = '8-AB3-47.7 Q-Q: the upstand round the 8B13 (+4), 11" over El 332, 10" wide (scaled)'
for z0, z1, a, b in ((CZ1, CZ1 + 10 * IN, '504', '505'), (CZ2 - 10 * IN, CZ2, '1004', '1005')): pb(COL[a][1], COL[b][0], z0, z1, TOP, el(11), 'curb', qq, 'slab')
c4 = '8-AB3-53: the curb round the shaft by 805, 4" wide, its top (+4")'; X9, X92, Z0, Z1 = s_(90, 0), s_(92, 2), s_(101, 3.5), s_(96, 11.5); F4 = 4 * IN; h5 = [tuple(COL['805'])]
pb(X92 - F4, X92, Z0 - F4, Z1 + F4, TOP, el(4), 'curb', c4); pb(X92, X9, Z0 - F4, Z0, TOP, el(4), 'curb', c4); pb(X92, X9, Z1, Z1 + F4, TOP, el(4), 'curb', c4); pb(X9, X9 + 8 * IN, Z0 - F4, Z1 + F4, TOP, el(4), 'curb', c4 + ', 8" on the beam\'s strip', 'concrete', h5)
# the channels at the express shafts' edges, cased on the shaft's side over the wall below; the marble's backing; the conduits' casings (8-AB3-17, 18): a storey high, to
# their joints at El 343'-10"
W0, W3 = 328 + 10 * IN, 343 + 10 * IN; ch = '8-AB3-17.2 B-B: the concrete on the shaft\'s side, 6 1/2" thick, from its joint at El 328\'-10" to 2" over the channel'
mb = '8-AB3-17.1 / 17.2 B-B, E-E: the concrete backing to the marble, 8" x 1\'-7", from its joint at El 328\'-10" to the next at 343\'-10", on '
for s, z18, z_o, xs in ((-1, s_(141, 3.5), s_(145, 6), ((159, 3.5), (138, 9), (118, 2.5), (88, 9.5), (68, 4.5), (47, 10.5))), (1, s_(65, 10.5), s_(61, 8), ((159, 3.5), (138, 9.5), (118, 4.5), (88, 11.5), (68, 5), (47, 10.5)))):
    for x0, x1 in ((-X5, s_(107, 5)), (s_(99, 9), X5)):
        pb(x0, x1, z18, z18 + s * 6.5 * IN, W0, round(331 + 5.5 * IN + 2 * IN, 5), 'wall:shaft', ch)
        for cid, r in COL.items():                         # ... and on to the columns' faces, 1 1/2" further (it could not be formed)
            if int(cid) // 100 == (5 if s < 0 else 10): pb(max(x0, r[0]), min(x1, r[1]) if min(x1, r[1]) > max(x0, r[0]) else max(x0, r[0]), z18 + s * 6.5 * IN, r[3] if s < 0 else r[2], W0, round(331 + 5.5 * IN + 2 * IN, 5), 'wall:shaft', ch + ', against the column')
    for f, i in xs: x = s_(f, i); pb(x - 4 * IN, x + 4 * IN, z_o, z_o - s * 19 * IN, W0, W3, 'wall:backing', mb + f'"{f}\'-{i:g}""')
cb = '8-AB3-18 A-A, b-b: the primary conduits\' concrete casing on column '
J2 = 331 + 7.5 * IN
for cid, s in (('505', 1), ('1004', -1)):                  # (505: on its east side, its outer end north; 1004 the other way round); Floor 1's outline, on from its lift's top
    x0, x1, z0, z1 = COL[cid]; face = x1 if s > 0 else x0; o = z0 if s > 0 else z1; oo = o - s * 2.5 * IN; back = (x0 if s > 0 else x1) - s * 2 * IN; ed = x0 if s > 0 else x1; sh_ = s_(141, 3.5) if s > 0 else s_(65, 10.5)
    t10, t2 = cb + cid + ': 10" on its side, from the shaft\'s edge to 2 1/2" past the column', cb + cid + ': 2 1/2" round its outer end'
    for b, t, j in ((W0, J2, ', to its joint at El 331\'-7 1/2"'), (J2, W3, ', from its joint at El 331\'-7 1/2" to the next at 343\'-10"')):
        ch_ = sh_ - s * 6.5 * IN; pb(face, face + s * 10 * IN, ch_, oo, b, t, 'wall:conduit', t10 + j)
        if b == J2: pb(face, face + s * 10 * IN, sh_, ch_, b, t, 'wall:conduit', t10 + j)
        pb(ed, face, o, oo, b, t, 'wall:conduit', t2 + j); pb(back, ed, o, oo, b, t, 'wall:conduit', t2 + j)
print('in the plan:', len(OPEN), 'openings')

op = [dict(what=o[-1], x0=o[0], x1=o[1], z0=o[2], z1=o[3]) for o in OPEN]
out = dict(level='F2', source='SCA-14 rev 2 / SCA-15 rev 3 (Concrete plans floor 2, El 332\'); 8-AB3-2, 3, 17, 18, 47', raster_in=R * 12, slabs=slabs, casings=casings, boxes=boxes, polys=polys, slopes=slopes, rakes=f2_ledge.rakes() + f2_ledge.seats()[0], studs=f2_ledge.seats()[1], prisms=[], guards=[], ladders=[],
           walls=[], stairs=[], steps=[], ramps=[], bays=[], openings=op, zones=[])
json.dump(out, open(os.environ.get('OUT') or os.path.join(ROOT, 'data', 'tower_a', 'f2_concrete.json'), 'w', newline='\n'), indent=0)
print(len(slabs), 'slab pieces', dict(Counter(round(s['top'], 3) for s in slabs)), ';', len(casings), 'casing pieces;', dict(Counter(b['tag'] for b in boxes)), 'boxes;', dict(Counter(p['tag'] for p in polys)), 'polygons;', len(slopes), 'sloped')
if __name__ == '__main__' and len(sys.argv) > 2:           # a plan of it, to look at
    from PIL import Image, ImageDraw
    k = 14; W = int(216 * k); im = Image.new('RGB', (W, W), 'white'); d = ImageDraw.Draw(im); P_ = lambda x, z: ((x + 108) * k, (z + 108) * k); sh = lambda t: (150, 180, 210) if t > 331.99 else (205, 205, 205) if t > 331.78 else (235, 200, 140)
    for s in slabs: d.rectangle([P_(s['x0'], s['z0']), P_(s['x1'], s['z1'])], fill=sh(s['top']))
    for p in polys: d.polygon([P_(*q) for q in p['pts']], fill=(240, 160, 120) if p['tag'] == 'casing' else sh(p['top']), outline=(120, 120, 120))
    for p in slopes: d.polygon([P_(*q) for q in p['pts']], fill=(180, 220, 170), outline=(120, 150, 120))
    for b in boxes: d.rectangle([P_(b['x0'], b['z0']), P_(b['x1'], b['z1'])], fill=(200, 150, 200) if b['tag'] != 'band' else (170, 210, 160))
    for c in casings: d.rectangle([P_(c['x0'], c['z0']), P_(c['x1'], c['z1'])], outline=(200, 60, 40))
    for r in CB + WH: d.rectangle([P_(r[0], r[2]), P_(r[1], r[3])], fill=(40, 40, 40))
    im.save(sys.argv[2])
