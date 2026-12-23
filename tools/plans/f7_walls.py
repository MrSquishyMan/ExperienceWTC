"""Floor 7's horizontal trusses along the exterior walls (H23 - H28, H51 - H53: 6-AB3-15, -16, -17) and the bridging between the floor beams (B1 - B11: 6-AB3-30 - 33), v2.12.1: their angles.
The trusses: L 4 x 4 x 5/16, their tops at -1'-1 1/4", just under the channels; the working line runs from the apex column's centre on the reference line to the next beam's web 10'-3" in, the heel 1 1/8" off it
(the heel's leg down, the other on top).  An end stops 3/4" clear of what stands there: a column's face, a beam's web, the angle beside it (ASSUMED; the details draw them on their gusset plates, v2.12.2).
The bridging: L 2 x 2 x 1/4: a chord 1 1/2" under the beams' tops, one 3 1/2" over their undersides, two diagonals from the lower ends to the upper chord's middle."""
import math
from f7_8_common import SH, IN, W, wcol, S, E, REF, B5, SHEET
T4, LEG, TK, HEEL = REF - 13.25 * IN, 4 * IN, 5 / 16 * IN, 1.125 * IN
FACE_IN = 13.5 * IN                                                   # the exterior columns' inner faces from the reference line, Level D
Y2, GAP = 10.25, .75 * IN
unit = lambda a, b: ((b[0] - a[0]) / math.dist(a, b), (b[1] - a[1]) / math.dist(a, b))
def pt(w, along, d):
    """a point `d` ft in from a wall's reference line, `along` its world coordinate"""
    return {1: (along, -W + d), 3: (along, W - d), 2: (W - d, along), 4: (-W + d, along)}[w]
def add(J, BR, mem):
    fl, pls = J['skew']['flats'], J['skew']['plates']; n = [0, 0]
    def angle(a, b, heel, s0, s1, src, mark, cuts=()):
        """a wall-truss angle from s0 to s1 along the line a - b, its heel on the side of the world point `heel`; cuts: stretches left out (a beam's web, detail K)"""
        u = unit(a, b); nn = (-u[1], u[0]); k = 1 if (heel[0] - a[0]) * nn[0] + (heel[1] - a[1]) * nn[1] > 0 else -1; run = [(s0, s1)]
        for c0, c1 in cuts: run = [q for p, r in run for q in ((p, min(r, c0)), (max(p, c1), r)) if q[1] - q[0] > .02]
        for p, r in run:
            y0, y1 = sorted((k * HEEL, k * (HEEL - LEG))); v0, v1 = sorted((k * HEEL, k * (HEEL - TK))); o = [round(v, 5) for v in a]; U = [round(v, 7) for v in u]; f = lambda *P: [[round(x, 5), round(y, 5)] for x, y in P]
            fl.append(dict(o=o, u=U, pts=f((p, y0), (r, y0), (r, y1), (p, y1)), e0=round(T4 - TK, 5), e1=round(T4, 5), g=mark, src=src, tag=f'walltruss:{mark}'))
            fl.append(dict(o=o, u=U, pts=f((p, v0), (r, v0), (r, v1), (p, v1)), e0=round(T4 - LEG, 5), e1=round(T4 - TK, 5), g=mark, src=src, tag=f'walltruss:{mark}'))
        n[0] += 1
    S6 = f'{SHEET}, L 4 x 4 x 5/16 "(-1\'-1 1/4")", '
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
            angle(a, b, axis_pt, s0, s1, S6 + f'wall truss {mk} at column {c}, to {b_}\'s beam (6-AB3-{"16" if mk in ("H25", "H26") else "17" if mk in ("H27", "H28", "H51") else "15"})', mk, cut)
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
            angle(apex, node, heel, s0, s1, src(t), h)
        a2, a4 = P(xs[1], 0), P(xs[3], 0)
        run(a2, DD, P(xs[1], 5), 'x02\'s column to x03\'s 12WF27', side=t12); run(a4, DD, P(xs[3], 5), 'x04\'s column to x03\'s 12WF27', side=t12); run(a4, BB, P(xs[3], 5), 'x04\'s column to x05\'s beam', side=t30)
        run(P(xs[0], 0), MM, P(xs[2], 0), 'x01\'s column to the node on x02\'s line (MM)', hold=.5)
        # to the other wall's first column: the same, seen from that wall
        A = P(0, x1); L = math.dist(A, MM); cs = xs[1] / L; sn = (Y2 - x1) / L; angle(A, MM, P(0, 12), (FACE_IN + GAP + HEEL * sn) / cs, L - (t16 + GAP + (HEEL) * cs) / sn, src('the other wall\'s first column to the node MM (BB)'), h)
        # to the chamfer's middle: its plate TD4 5" - 6 1/2" inside the line between the two columns; at 100 and 300 column 2 stands 6" further in, its face 1 1/2" beyond (RR), at 200 and 400 the bare plate (SS)
        o = (sx * W, sz * W); dg = x1 / math.sqrt(2) + (14.25 if k in ('NW', 'SE') else 6.5) * IN; LD = math.sqrt(2) * Y2
        angle(o, MM, P(0, 12), dg + GAP, LD - 1.45, src('the chamfer\'s middle to the node MM (RR, SS)'), h)
    # ---- the bridging
    A2, t2, g38 = 2 * IN, .25 * IN, 3 / 16 * IN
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
        band(p, q, (0, A2), z(g38), z(g38 + t2), 'the lower chord'); band(p, q, (0, t2), z(g38 + t2), z(g38 + A2), 'the lower chord')
        wp = ((x0 + x1) / 2, tc - .625 * IN)
        for x, h_, b_, sd in ((x0, hw[0], bots[0], 1), (x1, hw[1], bots[1], -1)):
            w0 = (x + sd * 2.5 * IN, b_ + 3.5 * IN); u = unit(w0, wp); L = math.dist(w0, wp); a = (w0[0] + u[0] * 4.5 * IN, w0[1] + u[1] * 4.5 * IN); c = (w0[0] + u[0] * (L - 4.5 * IN), w0[1] + u[1] * (L - 4.5 * IN))
            band(a, c, (.625 * IN - A2, .625 * IN), z(-g38 - t2), z(-g38), 'a diagonal'); band(a, c, (.625 * IN - t2, .625 * IN), z(-g38 - A2), z(-g38 - t2), 'a diagonal')
        n[1] += 1
    J['notes'].append(f'{n[0]} angles of the wall trusses (H23 - H28, H51 - H53), {n[1]} bays of bridging')
