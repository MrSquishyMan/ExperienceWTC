"""Tower A, Floors 3 - 6 (El 344'-0", 355'-6", 367'-0", 378'-6"): the core's concrete (v2.11.3): SCA-16 rev 2 "Concrete plan, floor 3 - 6 (core)", 1/4", one sheet for the
four with its part plans A (Floors 4 - 6), B (4 - 6), C (6) and D (3); Book 8's typical details (8-AB3-2, 3, 4, 17, 18; 8-AB1-5) and its section at these floors (8-AB3-48).
There is no concrete outside the core (the lobby is open to Floor 7 there).  Floor 2's method (tools/plans/f2_concrete.py): the slab's outlines and every opening from their own
strings on a 1" raster, the casings as boxes.  The readings: docs/readings/f3_6_concrete.md.
  npx esbuild tools/plans/band_dump.ts --bundle --platform=node --format=esm --outfile=band_dump.mjs --loader:.json=json
  ONLY=F3,F4,F5,F6 Q="$(python tools/plans/f3_6_concrete.py --query)" OUT=band.json node band_dump.mjs
usage: python tools/plans/f3_6_concrete.py band.json [plans' prefix]   -> data/tower_a/f3_concrete.json .. f6_concrete.json"""
import json, os, sys
from collections import Counter, defaultdict
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); DATA = lambda f: os.path.join(ROOT, 'data', 'tower_a', f)
IN = 1 / 12; REF = 103.583; REFS = {3: 344.0, 4: 355.5, 5: 367.0, 6: 378.5}
def s_(ft, inch=0.0): return round(REF - (ft + inch / 12), 4)
if len(sys.argv) > 1 and sys.argv[1] == '--query': print(json.dumps([q for f, t in REFS.items() for q in ([-75, -50, 75, 50, t - 1, t + .5, f'cols{f}', '^col:core'], [-75, -50, 75, 50, t - .01, t + .01, f'clips{f}', f'^str:f{f}:conn:'])])); sys.exit(0)
Q = json.load(open(sys.argv[1]))
rd = lambda v, n=4: round(float(v), n)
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
Z6, Z9 = (s_(127, 7.5), s_(126, 8.5)), (s_(80, 5.5), s_(79, 6.5))
XEND = round(66.7917 - 3 * IN + .125 * IN, 4)              # the end boxes 2936 - 2940: their inner side plate, 3" inside the centre: the rows' casings run to it (1/8" on, over the joints' plates set in its line)
XW, XE = s_(107, 4), s_(99, 10)                            # the strips over 2921 - 2923, 10" wide, either side of the middle bay
WEBW, WEBE = s_(106, 11), s_(100, 3)                       # ... and those beams' centre lines

def walls(n, COL):
    """the shafts' concrete of the storey over floor n: the marble's piers and the conduits' casings (8-AB3-17, 18), from the joint 2" under the floor to the next; Floor 6's to its top, El 381'-0" """
    out = []; W0 = REFS[n] - 2 * IN; W3 = REFS[n + 1] - 2 * IN if n < 6 else 381.0; e = lambda v: f"{int(v)}'-{round((v % 1) * 12):g}\""
    to = f', El {e(W0)} - {e(W3)}' + (' (its top, 8-AB3-17.1)' if n == 6 else ', joint to joint')
    def pb(x0, x1, z0, z1, tag, src): out.append(dict(x0=rd(min(x0, x1)), x1=rd(max(x0, x1)), z0=rd(min(z0, z1)), z1=rd(max(z0, z1)), bot=rd(W0, 5), top=rd(W3, 5), tag=tag, mat='concrete', src=src + to))
    for s, z_o, xs in ((-1, s_(145, 6), ((159, 3.5), (138, 9), (118, 2.5), (88, 9.5), (68, 4.5), (47, 10.5))), (1, s_(61, 8), ((159, 3.5), (138, 9.5), (118, 4.5), (88, 11.5), (68, 5), (47, 10.5)))):
        for f, i in xs: x = s_(f, i); pb(x - 4 * IN, x + 4 * IN, z_o, z_o - s * 19 * IN, 'wall:backing', f'SCA-16 "8" x 19" typical", 8-AB3-17.1 / 17.2: the concrete backing to the marble, 8" x 1\'-7", on "{f}\'-{i:g}""')
    for cid, s in (('505', 1), ('1004', -1)):              # (505: on its east side, its outer end north; 1004 the other way round), Floor 2's outline
        x0, x1, z0, z1 = COL[cid]; face = x1 if s > 0 else x0; o = z0 if s > 0 else z1; oo = o - s * 2.5 * IN; ed = x0 if s > 0 else x1; sh = s_(141, 3.5) if s > 0 else s_(65, 10.5)
        c = '8-AB3-18 A-A, b-b: the primary conduits\' concrete casing on column ' + cid
        pb(face, face + s * 10 * IN, sh, oo, 'wall:conduit', c + ': 10" on its side, from the shaft\'s edge to 2 1/2" past the column')
        pb(ed, face, o, oo, 'wall:conduit', c + ': 2 1/2" round its outer end'); pb(ed - s * 2 * IN, ed, o, oo, 'wall:conduit', c + ': 2 1/2" round its outer end')
    return out

def floor(n):
    E0 = REFS[n]; el = lambda inch: round(E0 + inch * IN, 5); L = json.load(open(DATA(f'f{n}_framing.json'))); SH = L['shapes']; ms = L['members']
    COL, PROF = {}, defaultdict(list)
    for d in Q[f'cols{n}']:
        t = d['tag'].split(':')
        if t[-1] in ('fillet', 'weld', 'lug', 'dia', 'splice', 'cap') or 'bolt' in t or 'angle' in t: continue
        b = COL.setdefault(t[2], [1e9, -1e9, 1e9, -1e9]); b[0] = min(b[0], d['lo'][0]); b[1] = max(b[1], d['hi'][0]); b[2] = min(b[2], d['lo'][2]); b[3] = max(b[3], d['hi'][2])
        PROF[t[2]].append((d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2]))
    COL = {c: [rd(v) for v in b] for c, b in COL.items()}; assert len(COL) == 47, len(COL)
    UND = el(-4.5); own = f'part plan {"A" if n > 3 else "D"}'
    # ---------------------------------------------------------------- the slab: its outlines (W, E, N, S strings, top, thickness), then the openings out of them
    LEV, OPEN = [], []
    fz = lambda v: v if isinstance(v, float) else s_(*v); f_ = lambda v: f'"{v[0]}\'-{v[1]:g}""'.replace('.5"', ' 1/2"')
    def lev(w, e, nn, s, top, t, what): LEV.append((fz(w), fz(e), fz(nn), fz(s), el(top), t, what))
    def O(w, e, nn, s, what): OPEN.append((fz(w), fz(e), fz(nn), fz(s), f'SCA-16: {what}, {f_(w)} - {f_(e)}, {f_(nn)} - {f_(s)}'))
    cs = 'SCA-16 note 2: the core\'s slab, 4 1/2", its top "(-0)"'
    lev(-XEND, XEND, *Z6, 0, 4.5, cs + ', over the 600 line\'s casing (8-AB3-2.1 A-A, 2.2 G-G)')
    lev((162, 8), (44, 6), (126, 8.5), (96, 7.5), 0, 4.5, cs); lev((170, 10), (36, 4), (96, 7.5), (79, 6.5), 0, 4.5, cs + ', to "170\'-10"" and "36\'-4"" between the 800 and 900 lines')
    lev(XW, XE, (146, 3.5), (127, 7.5), 0, 4.5, cs + ', the middle bay to "146\'-3 1/2"", its strips over 2923 8-AB3-3.1 B-B'); lev(XW, XE, (79, 6.5), (60, 10.5), 0, 4.5, cs + ', the middle bay to "60\'-10 1/2"", its strips over 2921 / 2922 8-AB3-3.1 B-B')
    for w, e in (((162, 8), (151, 5)), ((55, 9), (44, 6))): lev(w, e, (123, 6.5), (96, 7.5), 0, 5, 'SCA-16: slab "5"", #4 @ 8, between the 1943s and the 1983s')
    sill = 'SCA-16, 8-AB3-2.2 J-J: the elevators\' sill "(-2)", 8" wide, '
    lev((117, 6), COL['604'][0], Z6[0], round(Z6[0] + 8 * IN, 4), -2, 2.5, sill + 'from "117\'-6"" to 604'); lev((117, 7), COL['904'][0], round(Z9[1] - 8 * IN, 4), Z9[1], -2, 2.5, sill + 'from "117\'-7"" to 904')
    lev(COL['905'][1], COL['906'][0], round(Z9[1] - 8 * IN, 4), Z9[1], -2, 2.5, sill + 'from 905 to 906')
    fe = 'SCA-16, 8-AB3-4.2 D-D: FE 50\'s sill "(-1 1/2)", '
    lev((116, 9), (107, 5), (97, 1), (96, 7.5), -1.5, 3, fe + '5 1/2" wide')
    lev((116, 8) if n < 6 else (113, 8), (107, 5), (116, 10.5), (116, 2), -1.5, 3, fe + '8 1/2" wide over 1852 (the sheet marks the step down, its figure is not legible: ASSUMED as the sill south of it)')
    for w, e, t in (((151, 5), (136, 5), ', the divider "143\'-7"" cased'), ((124, 7), (117, 5), ''), ((89, 2), (82, 0), ''), ((70, 9), (55, 9), ', the divider "62\'-11"" cased')): O(w, e, (126, 8.5), (96, 7.5), 'the local elevators\' hoistway' + t)
    for w, e in (((161, 11), (152, 2)), ((55, 0), (45, 3))): O(w, e, (126, 8.5), (123, 6.5), 'the shaft between the 1943s (9" strips on them, 8-AB3-3.1 B-B)')
    O((116, 8), (107, 5), (116, 2), (107, 1), 'FE 50\'s hoistway, its north part'); O((117, 5), (107, 5), (107, 1), (99, 5.5), 'FE 50\'s hoistway, 1729 beside it cased'); O((116, 9), (107, 5), (99, 5.5), (97, 1), 'FE 50\'s hoistway, its south part')
    O((128, 10), (125, 9.5), (126, 8.5), (125, 2.5), 'the opening by 603'); O((102, 1), (100, 8), (129, 2), (127, 7.5), 'the opening by 605')
    O((99, 11), (90, 0), (119, 7.5), (108, 4), 'Stair 3\'s opening'); O((92, 2), (90, 0), (101, 3.5), (96, 11.5), 'the shaft by 805 (8-AB3-53)'); O((100, 5), (99, 9), (101, 5), (99, 6), 'the opening by 804 for sleeves (8-AB3-54, as on Floor 2)')
    O((106, 6), (100, 8), (141, 3.5), (132, 6), 'the two openings between 504 and 505, the cased 8B13 between them "138\'-5 1/2"" - "137\'-9 1/2""')
    O((106, 6), (100, 8), (70, 8), (66, 2), 'the opening between 1004 and 1005')
    O((163, 4.5), (150, 8.5) if n == 3 else (153, 1), (88, 4.5), (80, 5.5), 'the shaft by 902' + ('' if n == 3 else ' (part plan A)')); O((149, 3.5), (146, 1.5), (88, 4.5), (80, 5.5), 'the shaft by 902')
    O((70, 9.5), (63, 8.5), (82, 11.5), (80, 5.5), 'the opening by 907'); O((57, 11), (54, 9), (88, 4.5), (80, 5.5), 'the shaft by 907'); O((54, 1), (43, 9.5), (88, 4.5), (80, 5.5), 'the shaft by 907')
    if n == 3: O((62, 9), (59, 9), (81, 11.5), (80, 5.5), 'the opening by 907 (part plan D, Floor 3 only)')
    else: O((101, 10), (100, 7.5), (79, 6.5), (74, 6.5), 'the pipes\' slot by 905 (part plan B, Floors 4 - 6)')
    if n > 4: O((163, 4.5), (161, 10.5), (90, 7), (89, 1), 'the opening "for Fl. 5 & 6"')
    if n == 6: O((116, 8), (113, 8), (126, 8.5), (116, 10.5), 'the shaft beside FE 50\'s (part plan C, Floor 6 only)')
    # ---------------------------------------------------------------- the raster
    CL = [(d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2]) for d in Q[f'clips{n}'] if d['hi'][1] < E0 - 302 + .005]
    BX, BZ = 68.0, 43.0; TX, TZ = [-BX, BX], [-BZ, BZ]
    for r in COL.values(): TX += r[:2]; TZ += r[2:]
    for p in CL: TX += p[:2]; TZ += p[2:]
    for ps in PROF.values():
        for p in ps: TX += p[:2]; TZ += p[2:]
    for o in OPEN + LEV: TX += o[:2]; TZ += o[2:4]
    def grid(T, b):
        t2 = []
        for v in sorted(v for v in T if -b - 1e-6 <= v <= b + 1e-6):
            if not t2 or v - t2[-1] > .05 * IN: t2.append(v)
        a2 = np.array(t2); u = np.arange(-b, b + IN / 2, IN); keep = [v for v in u if np.min(np.abs(a2 - v)) > .5 * IN]
        return np.array(sorted(keep + t2))
    GX, GZ = grid(TX, BX), grid(TZ, BZ); NX, NZ = len(GX) - 1, len(GZ) - 1; CX, CZ = (GX[:-1] + GX[1:]) / 2, (GZ[:-1] + GZ[1:]) / 2
    ix = lambda x: int(np.abs(GX - x).argmin()); iz = lambda z: int(np.abs(GZ - z).argmin()); sl = lambda x0, x1, z0, z1: (slice(iz(z0), iz(z1)), slice(ix(x0), ix(x1)))
    colm = np.zeros((NZ, NX), bool); SRC = np.full((NZ, NX), -1, np.int16)
    for r in COL.values(): colm[sl(*r)] = True
    for k, l in enumerate(LEV): SRC[sl(*l[:4])] = k
    for o in OPEN: SRC[sl(*o[:4])] = -1
    LIKE = Counter()
    for x0, x1, z0, z1 in COL.values():                    # a strip of 4" or less between a column's face and the slab is cast with it (Floor 1's rule, v2.9.5: it could not be formed)
        i0, i1, j0, j1 = ix(x0), ix(x1), iz(z0), iz(z1)
        for ax, rng, at, dr, face in ((0, range(i0, i1), j0 - 1, -1, z0), (0, range(i0, i1), j1, 1, z1), (1, range(j0, j1), i0 - 1, -1, x0), (1, range(j0, j1), i1, 1, x1)):
            C_ = CZ if ax == 0 else CX
            for t in rng:
                cell = lambda q: (q, t) if ax == 0 else (t, q); q = at; cells = []; lim = C_.size
                while 0 <= q < lim and SRC[cell(q)] < 0 and not colm[cell(q)] and abs(C_[q] - face) < 4 * IN: cells.append(cell(q)); q += dr
                if cells and 0 <= q < lim and SRC[cell(q)] >= 0 and not colm[cell(q)] and abs(C_[q] - face) < 4 * IN + .1:
                    for c in cells: SRC[c] = SRC[cell(q)]; LIKE['beside a column'] += 1
    for cid, ps_ in PROF.items():                          # the recesses of a column's section take the slab before them, cast against the steel (Floor 1's rule, v2.9.5)
        r = COL[cid]; i0, i1, j0, j1 = ix(r[0]), ix(r[1]), iz(r[2]), iz(r[3]); st = np.zeros((j1 - j0, i1 - i0), bool)
        for p_ in ps_: q = sl(*p_); st[max(q[0].start - j0, 0):q[0].stop - j0, max(q[1].start - i0, 0):q[1].stop - i0] = True
        SIDES = defaultdict(lambda: defaultdict(list))
        for j, i in np.argwhere(~st).tolist():
            best = None
            for ax, dj, di in ((0, -1, 0), (0, 1, 0), (1, 0, -1), (1, 0, 1)):
                a, b, k = j, i, 0
                while 0 <= a < j1 - j0 and 0 <= b < i1 - i0 and not st[a, b]: a += dj; b += di; k += 1
                if not (0 <= a < j1 - j0 and 0 <= b < i1 - i0) and (best is None or k < best[0]): best = (k, (a + j0, b + i0), ax, dj + di)
            if best and not colm[best[1]]: SIDES[best[2], best[3]][best[1]].append((j + j0, i + i0))
        for (ax, sg), M_ in SIDES.items():
            G_ = GX if ax == 0 else GZ; run = []
            for f in sorted(M_, key=lambda f: f[1 - ax]) + [None]:
                if f and SRC[f] >= 0 and (not run or f[1 - ax] == run[-1][1 - ax] + 1): run.append(f); continue
                if run and G_[run[-1][1 - ax] + 1] - G_[run[0][1 - ax]] > 2.5 * IN:
                    for g in run:
                        for c in M_[g]: SRC[c] = SRC[g]; colm[c] = False; LIKE['in a column\'s recess'] += 1
                run = [f] if f and SRC[f] >= 0 else []
    for c in CL: SRC[sl(*c)] = -1                          # the top clips whose upright leg reaches the floor (4" on a flange at (-4)): the slab stands round the leg (RULES 125)
    slabs = []
    for k in sorted(set(SRC[~colm].tolist()) - {-1}):
        for i0, j0, i1, j1 in rects((SRC == k) & ~colm):
            if GX[i1] - GX[i0] < 2e-3 or GZ[j1] - GZ[j0] < 2e-3: continue
            slabs.append(dict(x0=rd(GX[i0]), z0=rd(GZ[j0]), x1=rd(GX[i1]), z1=rd(GZ[j1]), top=rd(LEV[k][4], 5), t=rd(LEV[k][5] * IN, 5), src=LEV[k][6]))
    # ---------------------------------------------------------------- the casings
    below = [b for b in json.load(open(DATA('f2_concrete.json')))['boxes'] if b['tag'] in ('wall:backing', 'wall:conduit') and b['top'] > 343] if n == 3 else walls(n - 1, COL)
    HB = []
    for b in sorted(below, key=lambda b: (b['x0'], b['x1'], b['z0'])):                       # (two of Floor 2's end to end: one hole)
        if HB and HB[-1][0] == b['x0'] and HB[-1][1] == b['x1'] and abs(HB[-1][3] - b['z0']) < 1e-3: HB[-1] = (*HB[-1][:3], b['z1'])
        else: HB.append((b['x0'], b['x1'], b['z0'], b['z1']))
    CB = [tuple(p) for ps in PROF.values() for p in ps]; casings, boxes = [], []
    def case(m, x0, x1, z0, z1, top, cv=3, bot=None, holes=()):
        for a in less((min(x0, x1), max(x0, x1), min(z0, z1), max(z0, z1)), holes):
            casings.append(dict(x0=rd(a[0]), z0=rd(a[2]), x1=rd(a[1]), z1=rd(a[3]), bot=rd(m['top'] - SH[m['shape']]['d'] * IN - cv * IN if bot is None else bot, 5), top=rd(top, 5), no=m['no'] or 0, shape=m['shape'], cov=rd(cv * IN)))
    near = lambda ax, v, tol=.12: [m for m in ms if abs(m['a'][ax] - v) < tol and abs(m['b'][ax] - v) < tol]
    def line(z, w=66.6): return sorted((m for m in near(1, z) if m['no'] and max(abs(m['a'][0]), abs(m['b'][0])) < w), key=lambda m: m['a'][0])
    at = lambda x, z, no=None: next(m for m in ms if (no is None or m['no'] == no) and abs(m['a'][0] - x) + abs(m['b'][0] - x) < .3 and min(m['a'][1], m['b'][1]) - .1 < z < max(m['a'][1], m['b'][1]) + .1)
    # the 600 and the 900 line, their whole length, 11" wide, against the columns' faces 1/2" off them; under the slab
    for z, zz, r in ((-23.542, Z6, 6), (23.542, Z9, 9)):
        mm = line(z); assert len(mm) == 6, [m['no'] for m in mm]; xs = [-XEND, *[(p['b'][0] + q['a'][0]) / 2 for p, q in zip(mm, mm[1:])], XEND]
        for m, a, b in zip(mm, xs, xs[1:]):
            case(m, a, b, *zz, UND)
            for c, q in COL.items():
                if int(c) // 100 == r and min(b, q[1]) - max(a, q[0]) > 1e-3: case(m, max(a, q[0]), min(b, q[1]), *((q[3], zz[0]) if r == 6 else (zz[1], q[2])), UND)
    def lanes(cid, side, ax, u0, u1):
        """the casing's end on a column, against its steel, lane by lane: (u0, u1, where); side: 1 the casing comes from the low side; ax: the way it runs (0 along x)"""
        c = COL[cid]; o = 1 - ax; ps = PROF[cid]; k = lambda p, a, e: p[2 * a + e]; cut = sorted({u0, u1, *[v for p in ps for v in (k(p, o, 0), k(p, o, 1)) if u0 < v < u1]}); out = []
        for a, b in zip(cut, cut[1:]):
            h = [p for p in ps if k(p, o, 0) < (a + b) / 2 < k(p, o, 1)]
            if b - a > 1e-3: out.append((a, b, (min(k(p, ax, 0) for p in h) if side > 0 else max(k(p, ax, 1) for p in h)) if h else (k(c, ax, 0) - .1 * IN if side > 0 else k(c, ax, 1) + .1 * IN)))
        return out
    def between(m, ax, u0, u1, a, b, top, **kw):
        """a casing between a and b along ax, each a coordinate or a column's name, u0 - u1 across it"""
        A = lanes(a, -1, ax, u0, u1) if isinstance(a, str) else [(u0, u1, a)]; B = lanes(b, 1, ax, u0, u1) if isinstance(b, str) else [(u0, u1, b)]; cut = sorted({q for l in A + B for q in l[:2]})
        for p, q in zip(cut, cut[1:]):
            if q - p < 1e-3: continue
            v = [next(l[2] for l in E if l[0] <= (p + q) / 2 <= l[1]) for E in (A, B)]; case(m, *((v[0], v[1], p, q) if ax == 0 else (p, q, v[0], v[1])), top, **kw)
    # the hoistways' dividers (D-D: 2" over the steel, no slab on them), 8" wide
    for x, u, c7, c8 in ((s_(143, 11), (s_(144, 3), s_(143, 7)), '702', '802'), (s_(63, 3), (s_(63, 7), s_(62, 11)), '707', '806')):
        between(at(x, -15), 1, *u, Z6[1], c7, el(-2)); between(at(x, 0), 1, *u, c7, c8, el(-2))
    between(at(s_(117, .5), -15), 1, s_(117, 5), s_(116, 8), Z6[1], '703', UND)             # beside FE 50's hoistway: 10, under the slab (G-G; south of 1852 A-A)
    between(at(s_(117, 1), 0), 1, s_(117, 5), s_(116, 9), '703', '803', el(-2))             # ... and 1729 (D-D)
    m = next(m for m in ms if m['no'] == 153); web = lambda no: next(q for q in ms if q['no'] == no)['a'][0]
    case(m, web(1731), web(12), s_(120, 6), s_(119, 7.5), UND, 2)                          # along Stair 3's opening (K-K), from 1731's web to 12's
    for x, u in ((s_(163, 8.5), (s_(164, .5), s_(163, 4.5))), (s_(43, 5.5), (s_(43, 9.5), s_(43, 1.5)))): case(at(x, 20, 1854), *u, s_(89, 1), Z9[0], UND)      # 1854 beside the shaft (J-J): the dashed line, to 1853's far side
    # the 500 and the 1000 line: the channels' casing, 7 1/2" (D-D), and the I's, 1'-0"; the slot between them, 1'-2", open
    for s, zc, z2, zi, r in ((-1, -38.02, (s_(141, 11), s_(141, 3.5)), (s_(144, 1), s_(143, 1)), 5), (1, 38.02, (s_(65, 10.5), s_(65, 3)), (s_(64, 1), s_(63, 1)), 10)):
        ch = [m for m in ms if m['shape'] == '15CH40.0' and m['no'] and s * m['a'][1] > 37.5]; assert len(ch) == 6; ch.sort(key=lambda m: m['a'][0]); row = {c: q for c, q in COL.items() if int(c) // 100 == r}
        for part, x0, x1 in ((ch[:3], -XEND, WEBW), (ch[3:], WEBE, XEND)):
            xs = [x0, *[(p['b'][0] + q['a'][0]) / 2 for p, q in zip(part, part[1:])], x1]
            for m, a, b in zip(part, xs, xs[1:]):
                for p, q, top in ((a, min(b, XW), el(-2)), (max(a, XW), min(b, XE), UND), (max(a, XE), b, el(-2))):
                    if q - p < 1e-3: continue
                    up = [u for u in ms if u['no'] == 1126 and u['top'] > el(-3) and p < u['a'][0] < q and s > 0]
                    for u in up:                           # (Floor 4's 1126 at (-2), its top in the casing's: the casing stands round it)
                        e = u['top'] - 16 * IN; h0, h1 = u['a'][0] - 2.75 * IN, u['a'][0] + 2.75 * IN; zt = max(u['a'][1], u['b'][1]); case(m, p, q, *z2, e, holes=HB)
                        case(m, p, h0, *z2, top, bot=e, holes=HB); case(m, h1, q, *z2, top, bot=e, holes=HB); case(m, h0, h1, z2[1], zt + .125 * IN, top, bot=e, holes=HB)
                    if not up: case(m, p, q, *z2, top, holes=HB)
                    for c in row.values():                 # ... on to the columns' faces, 1/2" further
                        if min(q, c[1]) - max(p, c[0]) > 1e-3: case(m, max(p, c[0]), min(q, c[1]), *((c[3], z2[0]) if s < 0 else (z2[1], c[2])), top, holes=HB)
        names = sorted(row, key=lambda c: row[c][0])
        for a, b in zip(names, names[1:]):
            if a in ('504', '1004'): continue              # (2950 between them: bare)
            k = len(casings); xm = (row[a][1] + row[b][0]) / 2; m = next(m for m in ms if m['no'] and abs(m['a'][1] - s * 40) < .1 and min(m['a'][0], m['b'][0]) < xm < max(m['a'][0], m['b'][0]))
            between(m, 0, *zi, a, b, el(-2), cv=3.25, holes=HB)      # (1/4" more under it: the joints' gussets end 3" under the steel, their bolts 1/8" lower)
        zz = (s_(142, 2.5), s_(141, 3.5)) if s < 0 else (s_(66, 2), s_(65, 3)); m = next(m for m in ms if m['no'] in (2913, 2948) and abs(m['a'][1] - s * 38.02) < .2)
        case(m, WEBW, WEBE, *zz, UND)                      # the middle bay's beam at the shaft's line, under the slab, 11" (the dashed line)
        if s < 0:                                          # ... and on past the webs to 504 and 505, the 3 1/2" it is wider there than the channels' casing (v2.11.5; at 1004 / 1005 the two are flush)
            case(m, COL['504'][1], WEBW, zz[0], z2[0], UND); case(m, WEBE, COL['505'][0], zz[0], z2[0], UND)
    m = next(m for m in ms if m['shape'] == '8B13' and abs(m['a'][1] + 34.542) < .02)       # the 8B13 on "138'-1 1/2"" between the two openings (8-AB1-5.1 detail A): 2" all round
    for a, b, t in ((WEBW, s_(106, 6), UND), (s_(106, 6), s_(100, 8), el(-2)), (s_(100, 8), WEBE, UND)): case(m, a, b, s_(138, 5.5), s_(137, 9.5), t, 2)
    # ---------------------------------------------------------------- 8-AB3-48 A-A: the slab's outer edge between 504 / 505 and 1004 / 1005, 10" wide round 2951
    b0, b1, w = {3: (-24.0625, -4.5, 'a down-stand 2\'-0" deep over all, on the 8B13'), 4: (-14, -4.5, 'the casing of the 8B13, 1\'-2" deep over all'), 5: (0, 22, 'the upstand round the 8B13, 1\'-10" over the slab'), 6: (-16, -4.5, 'the casing of the 8B13, 1\'-4" deep over all')}[n]
    for a, b, z0, z1 in (('504', '505', s_(146, 3.5), s_(145, 5.5)), ('1004', '1005', s_(61, 8.5), s_(60, 10.5))):
        boxes.append(dict(x0=COL[a][1], x1=COL[b][0], z0=z0, z1=z1, bot=el(b0), top=el(b1), tag='edge' if n != 5 else 'curb', mat='concrete' if n != 5 else 'slab', src=f'8-AB3-48 A-A, Floor {n}: the slab\'s edge between {a} and {b}, 10" wide: {w}'))
    c4 = '8-AB3-53: the curb round the shaft by 805, 4" wide, its top "(+4)"'; X9, X92, Z0, Z1, F4 = s_(90, 0), s_(92, 2), s_(101, 3.5), s_(96, 11.5), 4 * IN
    for q, t in (((X92 - F4, X92, Z0 - F4, Z1 + F4), ''), ((X92, X9, Z0 - F4, Z0), ''), ((X92, X9, Z1, Z1 + F4), ''), ((X9, X9 + 8 * IN, Z0 - F4, Z1 + F4), ', 8" on the beam\'s strip')):
        for a in less(q, [tuple(COL['805'])]): boxes.append(dict(x0=rd(a[0]), x1=rd(a[1]), z0=rd(a[2]), z1=rd(a[3]), bot=el(0), top=el(4), tag='curb', mat='concrete', src=c4 + t))
    boxes += walls(n, COL)
    ftin = {3: "344'-0\"", 4: "355'-6\"", 5: "367'-0\"", 6: "378'-6\""}[n]
    out = dict(level=f'F{n}', source=f'SCA-16 rev 2 (Concrete plan floor 3 - 6, core: Floor {n}, El {ftin}); 8-AB3-2, 3, 4, 17, 18, 48', raster_in=1, slabs=slabs, casings=casings, boxes=boxes, polys=[], slopes=[], rakes=[], studs=[], prisms=[], guards=[], ladders=[],
               walls=[], stairs=[], steps=[], ramps=[], bays=[], openings=[dict(what=o[-1], x0=o[0], x1=o[1], z0=o[2], z1=o[3]) for o in OPEN], zones=[])
    json.dump(out, open(DATA(f'f{n}_concrete.json'), 'w', newline='\n'), indent=0)
    print(f'F{n}:', len(slabs), 'slab pieces', dict(Counter(round((s['top'] - E0) * 12, 2) for s in slabs)), ';', len(casings), 'casing pieces;', dict(Counter(b['tag'] for b in boxes)), 'boxes;', len(OPEN), 'openings; cast against the columns (cells):', dict(LIKE))
    if len(sys.argv) > 2:                                  # a plan of it, to look at
        from PIL import Image, ImageDraw
        k = 14; W, H = int(140 * k), int(92 * k); im = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(im); P_ = lambda x, z: ((x + 70) * k, (z + 46) * k)
        R_ = lambda b, **kw: d.rectangle([P_(b['x0'], b['z0']), P_(b['x1'], b['z1'])], **kw)
        for s in slabs: R_(s, fill=(235, 200, 140) if s['top'] < E0 - .01 else (150, 180, 210) if s['t'] > .4 else (190, 205, 220))
        for b in boxes: R_(b, fill=(200, 150, 200))
        for c in casings: R_(c, outline=(200, 60, 40), fill=(245, 215, 205) if c['top'] > UND + .01 else None)
        for r in CB: d.rectangle([P_(r[0], r[2]), P_(r[1], r[3])], fill=(40, 40, 40))
        for m in ms: d.line([P_(*m['a'][:2]), P_(*m['b'][:2])], fill=(60, 140, 60))
        im.save(f'{sys.argv[2]}{n}.png')
for n in (3, 4, 5, 6): floor(n)
