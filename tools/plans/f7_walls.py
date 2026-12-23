"""Floor 7's horizontal trusses along the exterior walls (H23 - H28, H51 - H53: 6-AB3-15, -16, -17) and the bridging between the floor beams (B1 - B11: 6-AB3-30 - 33), v2.12.1: their angles.
The trusses: L 4 x 4 x 5/16, their tops at -1'-1 1/4", just under the channels; the working line runs from the apex column's centre on the reference line to the next beam's web 10'-3" in, the heel 1 1/8" off it
(the heel's leg down, the other on top).  An end stops 3/4" clear of what stands there: a column's face, a beam's web, the angle beside it (ASSUMED).  v2.12.2: the gusset plates of details B, DD, K, MM, Q, RR, SS under the angles' level legs (their
top at -1'-1 9/16"), each as wide as the ends it takes (outlines ASSUMED from the details' proportions, 1/2" round the laps); the hanging legs stop 1/2" before a plate, as every detail draws them.
The bridging: L 2 x 2 x 1/4: a chord 1 1/2" under the beams' tops, one 3 1/2" over their undersides, two diagonals from the lower ends to the upper chord's middle."""
import math
from f7_8_common import SH, IN, W, wcol, S, E, REF, B5, SHEET
T4, LEG, TK, HEEL = REF - 13.25 * IN, 4 * IN, 5 / 16 * IN, 1.125 * IN
FACE_IN = 13.5 * IN                                                   # the exterior columns' inner faces from the reference line, Level D
Y2, GAP = 10.25, .75 * IN
GUS = []                                                              # the plates the angles lie on: (outline in plan, thickness in, name, source or None: laid elsewhere)
NNB = []                                                              # detail NN: the angles that pass under x01's channel
DC = (6 + 11 / 12 + 6 + 11 / 12 - 9.375 * IN + 5 * IN) / math.sqrt(2) - (6 + 11 / 12) / math.sqrt(2)   # (upper_wall.ts: the chamfer's reference line joins the points 5" in on the two columns' sides)
def hull(P):
    P = sorted(set((round(x, 6), round(y, 6)) for x, y in P)); cr = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); out = []
    for Q in (P, P[::-1]):
        h = []
        for p in Q:
            while len(h) > 1 and cr(h[-2], h[-1], p) <= 1e-9: h.pop()
            h.append(p)
        out += h[:-1]
    return out
def inside(P, q, d):
    """is q within d of the convex outline P (counter-clockwise)?"""
    return all(((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / math.dist(a, b) > -d for a, b in zip(P, P[1:] + P[:1]))
unit = lambda a, b: ((b[0] - a[0]) / math.dist(a, b), (b[1] - a[1]) / math.dist(a, b))
def pt(w, along, d):
    """a point `d` ft in from a wall's reference line, `along` its world coordinate"""
    return {1: (along, -W + d), 3: (along, W - d), 2: (W - d, along), 4: (-W + d, along)}[w]
def tools(J):
    """the truss angles' and gussets' makers, shared with Floor 9 (f9_walls.py, v2.13.1): angle, fits, G6, onweb and the counts n; hang: the hanging legs, cut by legs() once every plate is known"""
    fl = J['skew']['flats']; n = [0, 0]; GUS.clear(); NNB.clear(); hang = []
    def angle(a, b, heel, s0, s1, src, mark, cuts=()):
        """a wall-truss angle from s0 to s1 along the line a - b, its heel on the side of the world point `heel`; cuts: stretches left out (a beam's web, detail K)"""
        u = unit(a, b); nn = (-u[1], u[0]); at = lambda s, y: (a[0] + u[0] * s + nn[0] * y, a[1] + u[1] * s + nn[1] * y); k = 1 if (heel[0] - a[0]) * nn[0] + (heel[1] - a[1]) * nn[1] > 0 else -1; run = [(s0, s1)]
        for c0, c1 in cuts: run = [q for p, r in run for q in ((p, min(r, c0)), (max(p, c1), r)) if q[1] - q[0] > .02]
        for p, r in run:
            y0, y1 = sorted((k * HEEL, k * (HEEL - LEG))); v0, v1 = sorted((k * HEEL, k * (HEEL - TK))); o = [round(v, 5) for v in a]; U = [round(v, 7) for v in u]; f = lambda *P: [[round(x, 5), round(y, 5)] for x, y in P]
            fl.append(dict(o=o, u=U, pts=f((p, y0), (r, y0), (r, y1), (p, y1)), e0=round(T4 - TK, 5), e1=round(T4, 5), g=mark, src=src, tag=f'walltruss:{mark}'))
            hang.append((dict(o=o, u=U, e0=round(T4 - LEG, 5), e1=round(T4 - TK, 5), g=mark, src=src, tag=f'walltruss:{mark}'), p, r, v0, v1, at))
        n[0] += 1; return lambda s, w=.5 * IN: [at(q, y) for q in (s - w, s + w) for y in (k * HEEL + w * k, k * (HEEL - LEG) - w * k)]
    def fits(a, b, heel, s1, ok):
        """an end's place drawn back until the level leg's two corners satisfy ok"""
        u = unit(a, b); nn = (-u[1], u[0]); k = 1 if (heel[0] - a[0]) * nn[0] + (heel[1] - a[1]) * nn[1] > 0 else -1
        while not all(ok((a[0] + u[0] * s1 + nn[0] * y, a[1] + u[1] * s1 + nn[1] * y)) for y in (k * HEEL, k * (HEEL - LEG))): s1 -= .05 * IN
        return s1
    G6 = lambda d: f'{SHEET}, detail {d}: '
    def onweb(web, corners, t, d, why):
        """a gusset welded to a web: web(point) is the point moved square onto the web's face; its outline round the laps and their feet on the web"""
        GUS.append((hull(corners + [web(p) for p in corners]), t, d, G6(d) + why))
    return angle, fits, G6, onweb, hang, n
S6 = f'{SHEET}, L 4 x 4 x 5/16 "(-1\'-1 1/4")", '
def add(J, BR, mem):
    angle, fits, G6, onweb, hang, n = tools(J)
    # ---- the plain ones: an apex column, its two neighbours' beams
    def wall(c): return c // 100
    def co(c): return wcol(c)
    MARK = {138: 'H24', 338: 'H24', 455: 'H53', 453: 'H52', 407: 'H53', 405: 'H52', 205: 'H52', 207: 'H53', 253: 'H52', 255: 'H53', 218: 'H51', 220: 'H51', 222: 'H51', 444: 'H28', 416: 'H27', 216: 'H27', 244: 'H28'}
    ap = [*range(106, 155, 2), *range(306, 355, 2), 457, 455, 453, 451, 449, 447, 445, 444, *range(442, 417, -2), 416, 415, 413, 411, 409, 407, 405, 403, 203, 205, 207, 209, 211, 213, 215, 216, *range(218, 243, 2), 244, 245, 247, 249, 251, 253, 255, 257]
    ONE = {444: (443,), 416: (417,), 216: (217,), 244: (243,)}
    for c in ap:
        w = wall(c); mk = MARK.get(c, 'H23'); d = 6 + 7 / 12 if mk == 'H51' else Y2; nb = ONE.get(c, (c - 1, c + 1)); axis_pt = pt(w, co(c), 5.)
        for b_ in nb:
            m = mem[f'f{b_}']; tw = SH[m['shape']][3] / 2 * IN; dl = abs(co(b_) - co(c)); L = math.hypot(dl, d); sn, cs = dl / L, d / L
            a, b = pt(w, co(c), 0), pt(w, co(b_), d); out = LEG - HEEL
            s0 = (FACE_IN + GAP + out * sn) / cs                       # square ends: the corner nearest the column's face
            s1 = L - (tw + GAP + out * cs) / sn                        # the toe's corner off the beam's web
            cut = []
            if mk == 'H24':                                            # K: cut either side of the 12WF27's web
                y = 6 + 7 / 12; h = SH['12WF27'][3] / 2 * IN + .5 * IN; cut = [((y - h - HEEL * sn) / cs, (y + h + out * sn) / cs)]; cut = [(min(cut[0]), max(cut[0]))]
            q8 = m['shape'] == '8B13'                                  # Q: that beam ends at the cross beam's web by its angles, 4" out (Book 5: 17.4 K); the truss angle and its plate stop before them
            cross = lambda p: {1: p[1] + W, 3: W - p[1], 2: W - p[0], 4: p[0] + W}[w]
            if q8: s1 = fits(a, b, axis_pt, s1, lambda p: cross(p) < Y2 - 4.6 * IN)
            lap = angle(a, b, axis_pt, s0, s1, S6 + f'wall truss {mk} at column {c}, to {b_}\'s beam (6-AB3-{"16" if mk in ("H25", "H26") else "17" if mk in ("H27", "H28", "H51") else "15"})', mk, cut)
            bx, sd = co(b_), 1 if co(c) > co(b_) else -1; wf = bx + sd * tw; toweb = (lambda p: (wf, p[1])) if w in (1, 3) else (lambda p: (p[0], wf))
            onweb(toweb, lap(s1 - .5 * IN) + lap(s1 - 5.5 * IN), 3 / 8, 'Q' if q8 else 'B', 'PL 3/8 on ' + (f'the 8B13\'s web (6-AB3-11 draws it across under the beam; here Book 5 hangs it by angles, the plate beside them: ASSUMED)' if q8 else 'the beam\'s web (6-AB3-7)') + ', the angle lapping 6"')
            for c0, c1 in cut:
                yw = 6 + 7 / 12; g = SH['12WF27'][3] / 2 * IN
                for se, sg in ((c0, -1), (c1, 1)):
                    P_ = lap(se + sg * .5 * IN) + lap(se + sg * 5.5 * IN); f_ = pt(w, 0, yw + sg * g); onweb((lambda p: (p[0], f_[1])) if w in (1, 3) else (lambda p: (f_[0], p[1])), P_, 3 / 8, 'K', 'PL 3/8 on the 12WF27\'s web, each side of it (6-AB3-10)')
    # ---- the corners, H25 / H26: p along the wall 100 / 300 from the corner of the reference lines, q in from it
    for k, (sx, sz, h) in {'NW': (-1, -1, 'H26'), 'NE': (1, -1, 'H25'), 'SE': (1, 1, 'H26'), 'SW': (-1, 1, 'H25')}.items():
        P = lambda p, q: (sx * (W - p), sz * (W - q)); x1 = 6 + 11 / 12; B = 3 + 4 / 12; xs = [x1 + B * i for i in range(5)]; MM = P(xs[1], Y2); DD = P(xs[2], Y2); BB = P(xs[4], Y2)
        src = lambda t: S6 + f'the corner truss {h}, {t} (6-AB3-16)'
        g, bw = {'NW': ('f458', 'f105'), 'NE': ('f202', 'f155'), 'SE': ('f258', 'f305'), 'SW': ('f402', 'f355')}[k]; t16 = SH[mem[g]['shape']][3] / 2 * IN; t30 = SH[mem[bw]['shape']][3] / 2 * IN; t12 = SH['12WF27'][3] / 2 * IN
        def run(apex, node, heel, t, s0=None, side=0., hold=0.):
            """from an apex column (its face) to a node on the 16WF36's web (or, `side`, beside the beam across it)"""
            L = math.dist(apex, node); dp, dq = abs(node[0] - apex[0]), abs(node[1] - apex[1]); sn, cs = dp / L, dq / L; out = LEG - HEEL
            if s0 is None: s0 = (FACE_IN + GAP + out * sn) / cs
            s1 = min(L - (t16 + GAP) / cs - out * sn / cs, L - (side + GAP + out * cs) / sn if side else 1e9) - hold
            if side == t12: s1 = fits(apex, node, heel, s1, lambda p: abs(p[1]) > W - Y2 + t16 + 1.75 * IN)      # DD: clear of the end plate's bolts
            return angle(apex, node, heel, s0, s1, src(t), h), s1
        def flank(lap_, s1, x, hw, d, why, t=3 / 8): sd = 1 if lap_(s1)[0][0] > x else -1; wf = x + sd * hw; onweb(lambda p: (wf, p[1]), lap_(s1 - .5 * IN) + lap_(s1 - 5.5 * IN), t, d, why)
        a2, a4 = P(xs[1], 0), P(xs[3], 0)
        for q in (run(a2, DD, P(xs[1], 5), 'x02\'s column to x03\'s 12WF27', side=t12), run(a4, DD, P(xs[3], 5), 'x04\'s column to x03\'s 12WF27', side=t12)): flank(*q, DD[0], t12, 'DD', 'PL 3/8 on the 12WF27\'s web, the angle lapping it (6-AB3-8)')
        flank(*run(a4, BB, P(xs[3], 5), 'x04\'s column to x05\'s beam', side=t30), BB[0], t30, 'B', 'PL 3/8 on the beam\'s web (6-AB3-7), the angle lapping 6"')
        fan = [run(P(xs[0], 0), MM, P(xs[2], 0), 'x01\'s column to the node on x02\'s line (MM)', hold=.5)]
        # to the other wall's first column: the same, seen from that wall
        A = P(0, x1); L = math.dist(A, MM); cs = xs[1] / L; sn = (Y2 - x1) / L; e_ = L - (t16 + GAP + (HEEL) * cs) / sn; l_ = angle(A, MM, P(0, 12), (FACE_IN + GAP + HEEL * sn) / cs, e_, src('the other wall\'s first column to the node MM (BB)'), h); fan.append((l_, e_)); NNB.append((A, MM, P(0, 12), k))
        # to the chamfer's middle: the inside of its plate TD4 (SS, at 200 and 400), of column 2 on it, 6" further in (RR, at 100 and 300: 2-AB2-20 h-h).  (v2.12.2: 8" further out than v2.12.1 had them: TD4 stands on the line
        # between the columns' sides 5" in, not between their centres on the reference lines)
        o = (sx * W, sz * W); dg = DC + (7.5 if k in ('NW', 'SE') else 1.5) * IN; LD = math.sqrt(2) * Y2
        l_ = angle(o, MM, P(0, 12), dg + GAP, LD - 1.45, src('the chamfer\'s middle to the node MM (RR, SS)'), h); fan.append((l_, LD - 1.45)); NNB.append((o, MM, P(0, 12), k))
        ud = unit(o, MM); c_ = lambda s, y: (o[0] + ud[0] * s - ud[1] * y, o[1] + ud[1] * s + ud[0] * y); d_ = 'RR' if k in ('NW', 'SE') else 'SS'
        GUS.append((hull([c_(dg + s, y) for s in (0, 5 * IN) for y in ((-3 * IN, 3 * IN) if d_ == 'RR' else (-5 * IN, 5 * IN))]), .375 if d_ == 'RR' else .5, d_, G6(d_) + ('PL 5 x 3/8 x 6" on column 2\'s inner face, its seat 99 (6-AB3-23, 2-AB2-22, 2-AB2-36; v2.12.4a)' if d_ == 'RR' else 'PL 5 x 1/2 x 10" on the chamfer\'s spandrel (6-AB3-23; its size as the seats 76: ASSUMED)')))
        chx = MM[0]; tz = abs(MM[1]) + t16; C_ = [(chx + q * 1.75 * IN, sz * z) for q in (-1, 1) for z in (tz, tz + 6.5 * IN)]
        onweb(lambda p: (p[0], sz * (abs(MM[1]) + t16)), [q for l, e in fan for q in l(e - .5 * IN) + l(e - 4.5 * IN)] + C_, .5, 'MM', 'PL 1/2 on the 16WF36\'s web, the fan of three angles and x02\'s channel on it (6-AB3-10)')
    legs(J, hang, [hull([pt(wall(c), co(c) + q * 10.5 * IN, d * IN) for q in (-1, 1) for d in (13.5, 18.5)]) for c in [*ap, *(w * 100 + k for w in (1, 2, 3, 4) for k in (1, 2, 4, 56, 58, 59))]])
    bridging(J, BR, mem, n)
    J['_wall'] = (BR, {k: dict(a=v['a'], b=v['b'], top=v['top'], shape=v['shape']) for k, v in mem.items()}, NNB)
    J['notes'].append(f'{n[0]} angles of the wall trusses (H23 - H28, H51 - H53), {n[1]} bays of bridging')
def legs(J, hang, SEATS):
    """the gussets, and the angles' hanging legs, 1/2" clear of every plate an angle lies on (SEATS: those of the wall)"""
    fl = J['skew']['flats']
    for P_, t, d, why in GUS:
        fl.append(dict(o=[0., 0.], u=[1., 0.], pts=[[round(x, 5), round(z, 5)] for x, z in P_], e0=round(T4 - TK - t * IN, 5), e1=round(T4 - TK, 5), g='', src=why, tag=f'conn:{d}:gusset'))
    for q, p, r, v0, v1, at in hang:
        near = [P_ for P_ in [g[0] for g in GUS] + SEATS if any(inside(P_, at(p + (r - p) * i / 24, 0), .4) for i in range(25))]; st = .05 * IN; free = [not any(inside(P_, at(p + st * i, y), .5 * IN) for P_ in near for y in (v0, v1)) for i in range(int((r - p) / st) + 1)]
        i0 = i1 = b0 = 0; runs = []
        for i, f_ in enumerate(free + [False]):
            if f_ and (i == 0 or not free[i - 1]): b0 = i
            if not f_ and i and free[i - 1]: runs.append((b0, i - 1))
        i0, i1 = max(runs, key=lambda x: x[1] - x[0]); p, r = p + i0 * st, min(r, p + i1 * st); fl.append(dict(q, pts=[[round(x, 5), round(y, 5)] for x, y in ((p, v0), (r, v0), (r, v1), (p, v1))]))
def bridging(J, BR, mem, n):
    pls = J['skew']['plates']; A2, t2, g38 = 2 * IN, .25 * IN, 3 / 16 * IN
    for ax, i, j, at, mark, txt in BR:
        A, B_ = mem[f'f{i}'], mem[f'f{j}']; ends = sorted((A, B_), key=lambda o: o['a'][0]); x0, x1 = ends[0]['a'][0], ends[1]['a'][0]; top = A['top']; bots = [o['top'] - SH[o['shape']][0] * IN for o in ends]
        src = lambda t: f'{SHEET}, bridging {mark} {txt} between {i}\'s and {j}\'s beams (6-AB3-30 - 33): L 2 x 2 x 1/4, {t}'; o = [0., 0.]
        def band(p, q, up, z0, z1, t):
            """a leg seen from the side: the strip between two offsets under (up -1) or over the line p - q, z0 - z1 across"""
            u = unit(p, q); nr = (-u[1], u[0]) if u[0] > 0 else (u[1], -u[0]); f = lambda P, r: [round(P[0] + nr[0] * r, 5), round(P[1] + nr[1] * r, 5)]; r0, r1 = up
            pls.append(dict(o=[0., round((z0 + z1) / 2, 5)], u=[1., 0.], pts=[f(p, r0), f(q, r0), f(q, r1), f(p, r1)], t=round(abs(z1 - z0), 5), g='bridging', src=src(t), tag=f'bridging:{mark}'))
        hw = [SH[o_['shape']][3] / 2 * IN for o_ in ends]; e = 3.5 * IN; tc = top - 1.5 * IN; s_ = 1 if at < 0 else -1      # (the chords' side of the gusset toward the core: ASSUMED)
        L0, L1 = x0 + hw[0] + e, x1 - hw[1] - e; z = lambda a: at + s_ * a
        band((L0, tc), (L1, tc), (-A2, 0), z(g38), z(g38 + t2), 'the upper chord'); band((L0, tc), (L1, tc), (-t2, 0), z(g38 + t2), z(g38 + A2), 'the upper chord')
        lo = [b + 3.5 * IN - .625 * IN for b in bots]; p, q = (x0 + hw[0] + 5.5 * IN, 0), (x1 - hw[1] - 5.5 * IN, 0); sl = (lo[1] - lo[0]) / (x1 - x0); p = (p[0], lo[0] + sl * (p[0] - x0)); q = (q[0], lo[1] - sl * (x1 - q[0]))
        if mark != 'B12': band(p, q, (0, A2), z(g38), z(g38 + t2), 'the lower chord'); band(p, q, (0, t2), z(g38 + t2), z(g38 + A2), 'the lower chord')      # (B12, Floor 9: none, 6-AB3-31)
        wp = ((x0 + x1) / 2, tc - .625 * IN)
        for x, h_, b_, sd in ((x0, hw[0], bots[0], 1), (x1, hw[1], bots[1], -1)):
            w0 = (x + sd * 2.5 * IN, b_ + 3.5 * IN); u = unit(w0, wp); L = math.dist(w0, wp); a = (w0[0] + u[0] * 4.5 * IN, w0[1] + u[1] * 4.5 * IN); c = (w0[0] + u[0] * (L - 4.5 * IN), w0[1] + u[1] * (L - 4.5 * IN))
            band(a, c, (.625 * IN - A2, .625 * IN), z(-g38 - t2), z(-g38), 'a diagonal'); band(a, c, (.625 * IN - t2, .625 * IN), z(-g38 - A2), z(-g38 - t2), 'a diagonal')
        n[1] += 1
