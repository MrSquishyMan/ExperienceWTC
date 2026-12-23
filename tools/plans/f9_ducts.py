"""Floor 9's header ducts and the deck's power / telephone cells, in plan (v2.13.3): the space on the deck that both the slab (f9_concrete.py) and the beams' studs (f9_joints.py) keep clear.
E-A-16, E-A-121, E-A-122, SCA-21's strings; 8-AB2-7: 18", 12" or 9" wide, 2" or 3" high, on the deck.  The ducts themselves are not built."""
import math
IN = 1 / 12; REF = 103.583
s_ = lambda ft, inch=0.0: round(REF - (ft + inch / 12), 4); fz = lambda v: v if isinstance(v, float) else s_(*v)
P_, T_ = 3.625 * IN, 5.625 * IN                            # a cell: 3 5/8" for power, 5 5/8" for telephone (away from the floor's middle), the barrier between (7-AB5-4)
CELLX = (88.3333, 95., REF - 19 / 6)                       # the barriers in the corner bays, |x| (SA-157, 7-AB5-3.2)
DUCT = []                                                  # (x0, x1, z0, z1, height in inches)
def H(w, e, n, s, h): DUCT.append((fz(w), fz(e), fz(n), fz(s), h))
DW, DE = (175, 11.5), (31, 2.5); N18, S18 = ((152, 4), (150, 10)), ((56, 4), (54, 10)); hN, hS = ((152, 0), (75, 10)), ((131, 9), (55, 4))      # the homeruns' middles
H(DW, hN[0], *N18, 3); H(hN[0], hN[1], *N18, 2); H(hN[1], DE, *N18, 3); H(DW, hS[0], *S18, 3); H(hS[0], hS[1], *S18, 2); H(hS[1], DE, *S18, 3)
H(DW, (174, 11.5), N18[1], S18[0], 2); H((32, 2.5), DE, N18[1], S18[0], 2)
XL = REF - 19 / 6 + T_
for q in (((152, 4), (151, 7)), ((55, 7), (54, 10))): H(-XL, DW, *q, 2); H(DE, XL, *q, 2)
for f, i in hN: H((f, i + 9), (f, i - 9), N18[1], (147, 4), 3)
for f, i in hS: H((f, i + 9), (f, i - 9), (59, 10), S18[0], 3)
H((97, 4.5), (96, 7.5), N18[1], (144, 9), 3); H((110, 10.5), (110, 1.5), (62, 5), S18[0], 3)
def keep_off(row):
    """a beam's studs (rows of pts along x or z) spread evenly over what the ducts, and in the corners the cells, leave of the row's length; the number moved"""
    P = row['pts']; ax = 0 if max(p[0] for p in P) - min(p[0] for p in P) > max(p[1] for p in P) - min(p[1] for p in P) else 1; o = 1 - ax; R = [d[:4] for d in DUCT]; c = 1. * IN; n = 0; out = []
    if ax == 0 and '(14WF34)' in row['src']: R += [(*sorted((s * (b - P_ - .25 * IN), s * (b + T_ + .25 * IN))), -104., 104.) for b in CELLX for s in (-1, 1)]
    for v in sorted({p[o] for p in P}):
        U = sorted(p[ax] for p in P if p[o] == v); B = sorted((r[2 * ax] - c, r[2 * ax + 1] + c) for r in R if r[2 * o] - c < v < r[2 * o + 1] + c)
        if len(U) < 2 or not any(a < u < b for u in U for a, b in B): out += [[u, v] if ax == 0 else [v, u] for u in U]; continue
        a, e = U[0], U[-1]; F, u = [], a
        for b0, b1 in B:
            if b0 > u: F.append((u, min(b0, e)))
            u = max(u, b1)
        if u < e: F.append((u, e))
        F = [q for q in F if q[1] - q[0] > 0]; tot = sum(q - p for p, q in F)
        for i, w in enumerate(U):
            d = tot * i / (len(U) - 1)
            for k, (p, q) in enumerate(F):
                if d <= q - p + 1e-6 or k == len(F) - 1: x = round(min(p + d, q), 4); break
                d -= q - p
            n += abs(x - w) > 1e-3; out.append([x, v] if ax == 0 else [v, x])
    assert len(out) == len(P); row['pts'] = out
    if n: row['src'] += '; spread over what the header ducts (E-A-16) and the deck\'s cells (7-AB5-4) leave free (ASSUMED)'
    return n
