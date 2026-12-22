"""The core's trusses, first tier, Floor 2 to Floor 3 (Book 6 6-AB5-2 - 6-AB5-16; docs/readings/core_trusses.md), v2.10.1: members and the brackets they end on.
Rows 500 / 1000: member A, 2 - 15[33.9 toes in, a box 8" x 15", in the plane of the 18 x 8 girders.  Rows 600 / 900: members B (14WF48, 3/8" side plates) and C (14WF53, 1/2") in the plane of the
18 x 7 girders / 18WF60s, ending on brackets of cut 14WF (811C, 813B / D, 885A, 881A at Floor 2; 810A / B, 812A at Floor 3).  Floor 3's own beams come with their floor.

Everything lies in one upright plane: an outline is [x, El]."""
import math
from place import IN, CB, S
F2, F3 = 332., 344.
ENDS_A, BRACKETS = [], []                                            # what f2_core.truss() builds the joints from (v2.10.2)
def add(J):
    out = J['skew']['plates']; ENDS_A.clear(); BRACKETS.clear()
    def v(z, pts, t, part, src, off=0.): out.append(dict(o=[0., round(z + off, 5)], u=[1., 0.], pts=[[round(a, 5), round(b, 5)] for a, b in pts], t=round(t, 5), tag=f'truss:{part}', g='truss', src=src))
    x = lambda c: CB[c]['x']; n = [0, 0]
    def frame(c0, e0, c1, e1):
        """the brace from its low work point to its high one: length, along, across (up)"""
        dx, dy = x(c1) - x(c0), e1 - e0; L = math.hypot(dx, dy); a = (dx / L, dy / L); q = (-a[1], a[0]) if a[0] > 0 else (a[1], -a[0])
        return L, lambda s, r: (x(c0) + a[0] * s + q[0] * r, e0 + a[1] * s + q[1] * r)
    # ---------------------------------------------------------------- rows 500 and 1000: member A
    WL2, WH3 = F2 - 2.5 * IN, F3 - 1.75
    for z, rows in ((S(143, 7), (('501', '815B', '502', '814A'), ('503', '815B', '502', '814A'), ('503', '815B', '504', '814A'), ('506', '818A', '505', '817A'), ('506', '815B', '507', '814A'), ('508', '815B', '507', '814A'))),
                    (S(63, 7), (('1001', '815B', '1002', '814A'), ('1003', '815B', '1002', '814A'), ('1003', '818A', '1004', '817A'), ('1006', '815B', '1005', '814A'), ('1006', '815B', '1007', '814A'), ('1008', '815B', '1007', '814A')))):
        for lo, dl, hi, dh in rows:
            L, P = frame(lo, WL2, hi, WH3); sg = 1 if x(hi) > x(lo) else -1; c = abs(x(hi) - x(lo)) / L; k = (WH3 - WL2) / L
            src = f'6-AB5-2 A-A, 6-AB5-5 member "A" ({lo} at Floor 2 - {hi} at Floor 3): 2 - 15[33.9, flanges in, 8" x 15"; {dl} at {lo}, {dh} at {hi}'
            # its ends, along the line at the height r off it: square 1'-6" from the work point (815B, 814A); upright 3/4" off the column (818A), 1'-7" from its centre (817A)
            sL = (lambda r: 1.5) if dl == '815B' else (lambda r: (CB[lo]['sx'] / 2 + .75 * IN + r * k) / c)
            sH = (lambda r: L - 1.5) if dh == '814A' else (lambda r: L - (19 * IN - r * k) / c)
            bar = lambda r0, r1: [P(sL(r0), r0), P(sH(r0), r0), P(sH(r1), r1), P(sL(r1), r1)]; h, tf, tw = 7.5 * IN, .65 * IN, .4 * IN
            for sd in (-1, 1):
                v(z, bar(-h, h), tw, 'A:web', src, sd * 3.8 * IN)
                for r0, r1 in ((h - tf, h), (-h, -h + tf)): v(z, bar(r0, r1), 3 * IN, 'A:flange', src, sd * 2.1 * IN)
            for r0, r1 in ((h, h + .375 * IN), (-h - .375 * IN, -h)):
                s0, s1 = max(sL(r0), sL(r1)) + 6 * IN, min(sH(r0), sH(r1)) - 6 * IN
                for i in range(6): s = s0 + (s1 - s0) * i / 5; v(z, [P(s - 3.5 * IN, r0), P(s + 3.5 * IN, r0), P(s + 3.5 * IN, r1), P(s - 3.5 * IN, r1)], 7 * IN, 'A:tie', src + '; 6-AB5-5: tie PL 7 x 3/8 x 7, six equally spaced each side, the end ones 6" in')
            n[0] += 1
            for det, col, y0, up, sg_, f_ in ((dl, lo, WL2, 1, sg, lambda s, r, P=P: P(s * IN, r * IN)), (dh, hi, WH3, -1, -sg, lambda s, r, P=P, L=L: P(L - s * IN, -r * IN))):
                ENDS_A.append(dict(det=det, col=col, z=z, P=f_, up=up, c=c, k=k, sg=sg_, y0=y0))
    # ---------------------------------------------------------------- rows 600 and 900: members B, C and their brackets
    B, C = dict(d=13.81, bf=8.031, tf=.593, tw=.339, sp=.375, nm='B', sh='14WF48'), dict(d=13.94, bf=8.062, tf=.658, tw=.370, sp=.5, nm='C', sh='14WF53')
    H3 = F3 - (12 + 1 / 8) * IN; hb3 = 16.25 / 2 * IN                  # Floor 3's 16WF: its centre 1'-0 1/8" under the floor, 16 1/4" deep (16WF50: ASSUMED until its floor)
    ends = {}                                                         # a bracket: (row z, column, floor) -> the braces' slopes that meet there
    for z, W, low, hb2, rows in ((S(127, 1.5), B, F2 - 15.5 * IN, 9 * IN, (('601', '885A', '602', '810A'), ('603', '811C', '602', '810A'), ('603', '811C', '604', '812A'), ('606', '811C', '605', '812A'), ('606', '811C', '607', '810A'), ('608', '881A', '607', '810A'))),
                                 (S(80, .5), C, F2 - 15.625 * IN, 9.12 * IN, (('901', '885A', '902', '810B'), ('903', '813B', '902', '810B'), ('906', '813D', '907', '810B'), ('908', '885A', '907', '810B')))):
        d, bf, tf, tw = (W[k] * IN for k in ('d', 'bf', 'tf', 'tw'))
        for lo, dl, hi, dh in rows:
            L, P = frame(lo, low, hi, H3); src = f'6-AB5-{3 if W is B else 4}, 6-AB5-5 member "{W["nm"]}" ({lo} at Floor 2 - {hi} at Floor 3): {W["sh"]}'
            s0, s1 = 41 * IN + .125 * IN, L - 41 * IN - .125 * IN; bar = lambda a, b, r0, r1: [P(a, r0), P(b, r0), P(b, r1), P(a, r1)]
            v(z, bar(s0, s1, d / 2 - tf, d / 2), bf, f'{W["nm"]}:tf', src); v(z, bar(s0, s1, -d / 2, -d / 2 + tf), bf, f'{W["nm"]}:bf', src); v(z, bar(s0, s1, -d / 2 + tf, d / 2 - tf), tw, f'{W["nm"]}:web', src)
            for sd in (-1, 1): v(z, bar(41 * IN + 1, L - 41 * IN - 1, -d / 2 + tf, d / 2 - tf), W['sp'] * IN, f'{W["nm"]}:side', f'{src}; side plates {W["sp"]:g}" each side to 12" from the splices\' centres', sd * (bf / 2 - W['sp'] * IN / 2))
            sg = 1 if x(hi) > x(lo) else -1; c, k = abs(x(hi) - x(lo)) / L, (H3 - low) / L
            ends.setdefault((z, lo, 2), []).append((sg, c, k, dl, low, hb2, W)); ends.setdefault((z, hi, 3), []).append((-sg, c, k, dh, H3, hb3, W)); n[1] += 1
    for (z, col, fl), es in ends.items():
        up = 1 if fl == 2 else -1; pl = .75 * IN; W = es[0][6]; d, bf, tf, tw = (W[k] * IN for k in ('d', 'bf', 'tf', 'tw')); el, hb = es[0][4:6]; tops, feet, kk = [], [], []
        src0 = f'6-AB5-{dict([("885A", "83"), ("881A", "79"), ("811C", "8"), ("813B", "11"), ("813D", "11.2"), ("810A", "6"), ("810B", "6"), ("812A", "10")])[es[0][3]]} ({es[0][3]} at {col}): the bracket of cut {W["sh"]}'
        for sg, c, k, det, *_ in es:
            # in the bracket's own frame: X away from the column toward the brace's other end, Y from the girder toward the brace
            Q = lambda s, r, X=x(col), sg=sg, c=c, k=k, el=el, up=up: (X + sg * (c * s - k * r), el + up * (k * s + c * r)); sK = (hb + (d / 2 + pl) * c) / k      # where the brace's near flange meets the girder's
            h = d / 2 + pl; t = .5 * IN; v(z, [Q(sK - t, -h + t * k / c), Q(sK, -h), Q(sK, h), Q(sK - t, h)], bf, 'bracket:end', src0 + '; PL 1/2" at the kink')
            for r0, r1, w, part, sE in ((d / 2, h, bf, 'flange', 51.75 * IN), (-h, -d / 2, bf, 'flange', 51.75 * IN), (-d / 2, d / 2, .375 * IN, 'web', 40.875 * IN)):
                v(z, [Q(sK, r0), Q(sE, r0), Q(sE, r1), Q(sK, r1)], w, f'bracket:{part}', src0 + ('; past the kink PL 3/4" outside the brace\'s flange' if part == 'flange' else '; past the kink its web PL 3/8", to the splice 3\'-5" from the work point'))
            tops.append((sg, Q(sK - t, h))); feet.append((sg, Q(sK - t, -h + t * k / c), Q(sK - t, h))); kk.append(dict(sg=sg, c=c, k=k, det=det, kink=Q(sK, -h)[0], Q=lambda s, r, Q=Q: Q(s * IN, r * IN)))
        # the level part: from kink to kink, or past the column's centre to its free end (1'-0"; 813D 9")
        Yt = tops[0][1][1]; Yg = el + up * hb; det = es[0][3]; free = {'813D': 9 * IN}.get(det, 1.)
        side = {sg: p[0] for sg, p in tops}; xe = {s: side.get(s, x(col) + s * free) for s in (-1, 1)}
        v(z, [(xe[-1], Yt), (xe[1], Yt), (xe[1], Yt - up * tf), (xe[-1], Yt - up * tf)], bf, 'bracket:flange', src0 + (f'; its free end {free * 12:.0f}" past the column\'s centre' if len(tops) < 2 else ''))
        def edge(s):
            """the web's end on side s: [at the girder, at the flange]"""
            for sg, p, q in feet:
                if sg == s: f = lambda y: p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]); return f(Yg), f(Yt - up * tf)
            return x(col) + s * free, x(col) + s * free
        BRACKETS.append(dict(z=z, col=col, fl=fl, W=W, es=kk, Yt=Yt, Yg=Yg, up=up, free=free * 12)); a, b = edge(-1), edge(1); v(z, [(a[0], Yg), (b[0], Yg), (b[1], Yt - up * tf), (a[1], Yt - up * tf)], tw, 'bracket:web', src0)
    J['notes'].append(f'core trusses, Floor 2 - 3: {n[0]} members A, {n[1]} B and C on {len(ends)} brackets'); print(J['notes'][-1])
