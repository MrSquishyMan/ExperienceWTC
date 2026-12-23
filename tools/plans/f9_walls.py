"""Floor 9's horizontal trusses along the exterior walls (H1, H2, H6, H7, H14, H15, H20 - H22, H54 - H56: 6-AB3-2, -4, -6, -14) and the bridging (B9, B12: 6-AB3-30, -31), v2.13.1; the angles' and gussets' makers are
Floor 7's (f7_walls.py: L 4 x 4 x 5/16 at -1'-1 1/4", 1 1/8" from the working line to the back).  New here: the apex's working points stand 2 1/2" each side of the column's centre on the reference line; the angles lie on the
plates Book 2 has on the spandrel (seats 96 - 98), lapping them about 3" (details A, C, L, N, W); at the corners M, DD, G, H, VV.  The gussets' outlines are hulls round the laps (ASSUMED from the details' proportions)."""
import math
import f7_walls as F
from f7_walls import pt, hull, unit, HEEL, LEG, GAP
from f7_8_common import SH, IN, W, wcol, REF
FACE, Y2, OFF = 9.125 * IN, 10.25, 2.5 * IN                           # an angle's nearest corner at the wall: 1 1/4" off the spandrel (7 7/8" from the reference line, dim. X)
def four(P):
    """an outline with at most four slanted edges (what a plate can be cut to): the edges whose going adds the least area are left out, their neighbours carried on to each other"""
    area = lambda Q: abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(Q, Q[1:] + Q[:1]))) / 2; sl = lambda Q: sum(abs(a[0] - b[0]) > 1e-6 and abs(a[1] - b[1]) > 1e-6 for a, b in zip(Q, Q[1:] + Q[:1]))
    while sl(P) > 4:
        best = None; n = len(P)
        for i in range(n):
            a, b, c, d = P[i - 1], P[i], P[(i + 1) % n], P[(i + 2) % n]; u, v = (b[0] - a[0], b[1] - a[1]), (d[0] - c[0], d[1] - c[1]); k = u[0] * v[1] - u[1] * v[0]
            if abs(k) < 1e-9: continue
            s = ((c[0] - b[0]) * v[1] - (c[1] - b[1]) * v[0]) / k; r = ((c[0] - b[0]) * u[1] - (c[1] - b[1]) * u[0]) / k
            if s < 0 or r > 0: continue
            x = (b[0] + u[0] * s, b[1] + u[1] * s); Q = [p for j, p in enumerate(P) if j not in (i, (i + 1) % n)]; Q.insert(i if i + 1 < n else len(Q), x); g = area(Q) - area(P)
            if best is None or g < best[0]: best = (g, Q)
        P = best[1]
    return P
def add(J, V):
    angle, fits, G6, onweb, hang, n = F.tools(J); mem = V.MEM; out = LEG - HEEL; half = lambda s: SH[s][3] / 2 * IN; seats = []
    PG = {'H1': 2, 'H2': 2, 'H6': 4, 'H7': 4}
    def lap3(lap, s0): return lap(s0 + .5 * IN) + lap(s0 + 5.5 * IN)
    def plain(w, c, b_, h):
        """from an apex column to a neighbour's line at the 10'-3" point: on the floor beam's web (B), or, where an 8 Jr ends there, on the plate under its end (P, Q)"""
        m = mem.get(f'f{b_}') or mem[f'j{b_}']; q8 = f'f{b_}' not in mem; tw = half(m['shape']); sg = 1 if wcol(b_) > wcol(c) else -1; a, b = pt(w, wcol(c) + sg * OFF, 0), pt(w, wcol(b_), Y2)
        L = math.dist(a, b); dl = abs(wcol(b_) - wcol(c)) - OFF; sn, cs = dl / L, Y2 / L; s0 = (FACE + out * sn) / cs; s1 = L - (tw + GAP + out * cs) / sn; d_in = lambda p: {1: p[1] + W, 3: W - p[1], 2: W - p[0], 4: p[0] + W}[w]
        if q8: s1 = fits(a, b, pt(w, wcol(c), 5.), s1, lambda p: d_in(p) < Y2 - 5 * IN)       # (clear of the 8 Jr's own angles on the 12B16.5)
        lap = angle(a, b, pt(w, wcol(c), 5.), s0, s1, F.S6 + f'wall truss {h} at column {c}, to {b_}\'s beam (6-AB3-{PG.get(h, 14)})', h); wf = wcol(b_) - sg * tw; web = (lambda p: (wf, p[1])) if w in (1, 3) else (lambda p: (p[0], wf))
        onweb(web, lap3(lap, s1 - 6 * IN), 3 / 8, 'Q' if q8 else 'B', 'PL 3/8 ' + ('under the 8 Jr\'s end, slotted on its web, on to the 12B16.5 (6-AB3-11 P, Q)' if q8 else 'on the beam\'s web (6-AB3-7)') + ', the angle lapping 6"')
    for c_, h in V.MARK.items():
        w = int(c_) // 100
        if h in ('H6', 'H7'):                                          # one angle, from the column beside the 27WF's line to that beam; the 8 Jr's end on the other side by P alone
            ev = {4: {443.5: (444, 443), 416.5: (416, 417)}, 2: {216.5: (216, 217), 243.5: (244, 243)}}[w][c_]; plain(w, ev[0], ev[1], h); seats.append((w, wcol(ev[0]))); continue
        seats.append((w, wcol(c_)))
        for b_ in (c_ - 1, c_ + 1): plain(w, c_, b_, h)
    # ---- the corners H14 / H15: p along the wall 100 / 300 from the corner of the reference lines, q in from it
    for k, (sx, sz, h, cs_, o1, g_) in V.CORN.items():
        P = lambda p, q: (sx * (W - p), sz * (W - q)); inv = lambda pt_: (W - sx * pt_[0], W - sz * pt_[1]); x1 = 6 + 11 / 12; B = 3 + 4 / 12; xs = [x1 + B * i for i in range(5)]; t14, t12, t24 = half('14WF34'), half('12WF27'), half(mem[f'f{cs_[3]}']['shape'])
        MM, DD, BB = P(xs[1], Y2), P(xs[2], Y2), P(xs[4], Y2); src = lambda t: F.S6 + f'the corner truss {h}, {t} (6-AB3-6)'; w = 1 if sz < 0 else 3
        for c_ in (o1,): seats.append((c_ // 100, wcol(c_)))
        seats += [(w, sx * (W - xs[i])) for i in (0, 3)]
        def run(a, b, heel, t, s0, node, near=()):
            """an angle on the 14WF34's web, or on the 12WF27's that ends there: clear of both webs and of that beam's end angles, on the side it comes from; `near`: 1/2" clear of the angles already there, each its line and its heel's side"""
            def band(p_, a_, b_, h_): u = unit(a_, b_); nn = (-u[1], u[0]); k_ = 1 if (h_[0] - a_[0]) * nn[0] + (h_[1] - a_[1]) * nn[1] > 0 else -1; y = k_ * ((p_[0] - a_[0]) * nn[0] + (p_[1] - a_[1]) * nn[1]); return -out - .5 * IN < y < HEEL + .5 * IN
            sd = 1 if inv(a)[0] < node else -1; L = math.dist(a, b)
            def ok(p_): p, q = inv(p_); dp = sd * (node - p); return q < Y2 - t14 - GAP and dp > t12 + GAP and not (dp < 4.6 * IN and q > Y2 - t14 - 4.6 * IN) and not any(band(p_, *n_) for n_ in near)
            s1 = fits(a, b, heel, L - .05, ok); return angle(a, b, heel, s0, s1, src(t), h), s1
        def start(a, b, face=FACE): L = math.dist(a, b); dp, dq = abs(b[0] - a[0]) / L, abs(b[1] - a[1]) / L; return (face + out * dp) / dq
        # DD: from the 12WF27's foot at x02 (G) and from x04 (C); B: from x04 to x05's beam
        ga = P(xs[1], 0); u_ = math.dist(ga, DD); sn = B / u_; sG = (t12 + GAP + HEEL * Y2 / u_ + 0) / sn
        lG, eG = run(ga, DD, P(xs[1], 5), 'the foot of x02\'s 12WF27 (G) to x03\'s', max(sG, start(ga, DD, 1.25 + HEEL)), xs[2]); wf = P(xs[1] + t12, 0)[0]; onweb(lambda p: (wf, p[1]), lap3(lG, max(sG, start(ga, DD, 1.25 + HEEL))), 3 / 8, 'G', 'PL 3/8 on the 12WF27\'s web, the angle lapping 6" (6-AB3-9)')
        a4 = lambda s: P(xs[3] + s * OFF, 0); lC, eC = run(a4(-1), DD, P(xs[3], 5), 'x04\'s column (C) to x03\'s 12WF27', start(a4(-1), DD), xs[2])
        for l_, e_, s in ((lG, eG, -1), (lC, eC, 1)): wd = P(xs[2] + s * t12, 0)[0]; onweb(lambda p, wd=wd: (wd, p[1]), lap3(l_, e_ - 6 * IN), 3 / 8, 'DD', 'PL 3/8 on the 12WF27\'s web, the angle lapping it (6-AB3-8)')
        L = math.dist(a4(1), BB); sn, cs = (B - OFF) / L, Y2 / L; e_ = L - (t24 + GAP + out * cs) / sn; lB = angle(a4(1), BB, P(xs[3], 5), start(a4(1), BB), e_, src('x04\'s column (C) to x05\'s beam'), h); wb = P(xs[4] - t24, 0)[0]
        onweb(lambda p: (wb, p[1]), lap3(lB, e_ - 6 * IN), 3 / 8, 'B', 'PL 3/8 on the beam\'s web (6-AB3-7), the angle lapping 6"')
        # M: the fan of three on the 14WF34's web, on the corner's side of x02's 12WF27
        a1 = P(xs[0] + OFF, 0); av = P(0, x1 + OFF); o = P(0, 0); fan = []
        fan.append(run(a1, MM, P(xs[1], 0), 'x01\'s column (W) to the node M', start(a1, MM), xs[1]))
        L = math.dist(av, MM); fan.append(run(av, MM, P(0, 12), 'the other wall\'s first column (VV) to the node M', (FACE + HEEL * abs(MM[1] - av[1]) / L) / (abs(MM[0] - av[0]) / L), xs[1])); F.NNB.append((av, MM, P(0, 12), k))
        fan.append(run(o, MM, P(0, 12), 'the chamfer\'s column (H) to the node M', V.DG + 1.25 * IN, xs[1], near=((a1, MM, P(xs[1], 0)), (av, MM, P(0, 12))))); F.NNB.append((o, MM, P(0, 12), k))
        onweb(lambda p: (p[0], sz * (W - Y2 + t14)), [q for l, e in fan for q in lap3(l, e - 5 * IN)], .5, 'M', 'PL 1/2 on the 14WF34\'s web, the fan of three angles on it, 1/8" clear of the 12WF27 (6-AB3-10)'); g = F.GUS.pop(); q_ = [inv(p) for p in four(list(g[0]))]
        for f_, lim in ((0, xs[1] - t12 - .125 * IN), (1, Y2 - t14)):                       # cut back to the two webs
            r = []
            for a_, b_ in zip(q_, q_[1:] + q_[:1]):
                if a_[f_] <= lim: r.append(a_)
                if (a_[f_] - lim) * (b_[f_] - lim) < 0: s_ = (lim - a_[f_]) / (b_[f_] - a_[f_]); r.append((a_[0] + (b_[0] - a_[0]) * s_, a_[1] + (b_[1] - a_[1]) * s_))
            q_ = r
        F.GUS.append((hull([P(*p) for p in q_]), *g[1:]))
    F.GUS[:] = [(four(list(P_)), t_, d, why) for P_, t_, d, why in F.GUS]
    k2 = lambda d, a: ((d + a) / math.sqrt(2), (d - a) / math.sqrt(2)); chs = [hull([(sx * (W - k2(d, a)[0]), sz * (W - k2(d, a)[1])) for d in (V.DG, V.DG + 5 * IN) for a in (-3 * IN, 3 * IN)]) for sx in (-1, 1) for sz in (-1, 1)]      # (the chamfer columns' seats 99)
    F.legs(J, hang, chs + [hull([pt(w, at + q * 8.5 * IN, d * IN) for q in (-1, 1) for d in (7.875, 12.875)]) for w, at in seats])
    F.bridging(J, V.BR, mem, n); J['notes'].append(f'{n[0]} angles of the wall trusses (H1, H2, H6, H7, H14, H15, H20 - H22, H54 - H56), {n[1]} bays of bridging (B9, B12)')
