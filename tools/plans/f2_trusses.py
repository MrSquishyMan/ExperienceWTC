"""The core's trusses, Floors 2 - 3 (v2.10.1), 4 - 5 and 6 - 7 (v2.11.1) (Book 6 6-AB5-2 - 6-AB5-16; docs/readings/core_trusses.md): members and the brackets they end on.
Rows 500 / 1000: member A, 2 - 15[33.9 toes in, a box 8" x 15", in the plane of the 18 x 8 girders.  Rows 600 / 900: members B (14WF48, 3/8" side plates) and C (14WF53, 1/2") in the plane of the
18 x 7 girders / 18WF60s, ending on brackets of cut 14WF (811C, 813B / D, 885A, 881A at Floor 2; 810A / B, 812A at Floor 3).  Floor 3's own beams come with their floor.

Everything lies in one upright plane: an outline is [x, El]."""
import math
from place import IN, CB, S
# the tiers: the floors and the work points under them (row 500 / 1000's, then the 600's and 900's with the half depth of the girder there), the braces low -> high.  From Floor 4 up the 16WF50s' centres
# are the work points; at Floor 7 the 16WF50 at its W.P. is ASSUMED (it comes with its floor)
def _up(top):
    """tiers 4 - 5 and 6 - 7, rows 500 and 1000: low at 502, 504, 505, 507; 814B at 503 / 1006 where the box's 889A stands on the other side of the row's middle bay"""
    r5 = (('502', '815A', '501', '814A'), ('502', '815A', '503', '814A'), ('504', '815A', '503', '814B'), ('505', '816A', '506', '889A'), ('507', '815A', '506', '814A'), ('507', '815A', '508', '814A'))
    r10 = (('1002', '815A', '1001', '814A'), ('1002', '815A', '1003', '814A'), ('1004', '816A', '1003', '889A'), ('1005', '815A', '1006', '814B'), ('1007', '815A', '1006', '814A'), ('1007', '815A', '1008', '814A'))
    return tuple(tuple((a, b, c, d if d == '889A' else top or d) for a, b, c, d in r) for r in (r5, r10))
TIERS = {
    2: dict(fl=(2, 3), el=(332., 344.), wa=(2.5, 21.), low={'B': (15.5, 9.), 'C': (15.625, 9.12)}, high=(12 + 1 / 8, 16.25 / 2),
            a=((('501', '815B', '502', '814A'), ('503', '815B', '502', '814A'), ('503', '815B', '504', '814A'), ('506', '818A', '505', '817A'), ('506', '815B', '507', '814A'), ('508', '815B', '507', '814A')),
               (('1001', '815B', '1002', '814A'), ('1003', '815B', '1002', '814A'), ('1003', '818A', '1004', '817A'), ('1006', '815B', '1005', '814A'), ('1006', '815B', '1007', '814A'), ('1008', '815B', '1007', '814A'))),
            b=(('601', '885A', '602', '810A'), ('603', '811C', '602', '810A'), ('603', '811C', '604', '812A'), ('606', '811C', '605', '812A'), ('606', '811C', '607', '810A'), ('608', '881A', '607', '810A')),
            c=(('901', '885A', '902', '810B'), ('903', '813B', '902', '810B'), ('906', '813D', '907', '810B'), ('908', '885A', '907', '810B')), d=()),
    4: dict(fl=(4, 5), el=(355.5, 367.), wa=(3., 21.), low={'B': (12 + 1 / 8, 16.25 / 2), 'C': (12 + 1 / 8, 16.25 / 2)}, high=(12 + 1 / 8, 16.25 / 2), a=_up(None),
            b=(('602', '811A', '601', '812B'), ('602', '811A', '603', '810C'), ('605', '813G', '606', '810A'), ('607', '811A', '606', '810A'), ('607', '811A', '608', '812B')),
            c=(('902', '811B', '901', '812B'), ('902', '811B', '903', '812A'), ('907', '811B', '906', '812H'), ('907', '811B', '908', '812B')), d=(('602', '601'), ('602', '603'))),
    6: dict(fl=(6, 7), el=(378.5, 390.), wa=(3., 24.5), low={'B': (12 + 1 / 8, 16.25 / 2), 'C': (12 + 1 / 8, 16.25 / 2)}, high=(15.625, 16.25 / 2), a=_up('814B'),
            b=(('602', '811A', '601', '812D'), ('602', '811A', '603', '810A'), ('604', '813G', '603', '810A'), ('605', '813G', '606', '810A'), ('607', '811A', '606', '810A'), ('607', '811A', '608', '812C')),
            c=(('902', '811B', '901', '812E'), ('902', '811B', '903', '812A'), ('907', '811B', '906', '812G'), ('907', '811B', '908', '812C')), d=())}
SHEET = {'885A': '83', '881A': '79', '811A': '8', '811B': '8', '811C': '8', '813B': '11', '813D': '11.2', '813G': '11.4', '810A': '6', '810B': '6', '810C': '6.1', '812A': '10', '812B': '10.2', '812C': '10.4', '812D': '10.6', '812E': '10.6', '812G': '10.9', '812H': '10.9'}
FREE = {'813D': 9., '813G': 8., '812H': 9., '812G': 9.}               # (ft of level bracket past the column's centre at its free end: 1'-0" but for these)
# the brackets whose 14WF runs up to the girder itself (6-AB5-10.2, 10.4, 10.6): the wide flange beside it (d, bf, tf, tw), its end past the column's centre, the splice from the work point
STUB = {'812B': ('10WF45', (10.12, 8.022, .618, .35), 20., 41.), '812C': ('12WF50', (12.19, 8.077, .641, .371), None, 43.), '812D': ('14WF53', (13.94, 8.062, .658, .37), None, 43.), '812E': ('14WF53', (13.94, 8.062, .658, .37), None, 43.)}
REF7 = 390.; FLOORS = [2, 3]; ENDS_A, BRACKETS = [], []                                            # what f2_core.truss() builds the joints from (v2.10.2)
def stub(v, z, col, fl, e, src0, X0):
    """812B - E: the brace's own 14WF runs on from its splice to the underside of the 16WF; beside it, under the girder over the column, a wide flange whose lower flange meets the stub's"""
    sg, c, k, det, el, hb, W = e; d, bf, tf, tw = (W[q] * IN for q in ('d', 'bf', 'tf', 'tw')); nm, (d1, b1, t1, w1), e1, sp = STUB[det]; d1, b1, t1, w1 = (q * IN for q in (d1, b1, t1, w1))
    Q = lambda s, r: (X0 + sg * (c * s + k * r), el - k * s + c * r)    # s along the brace from the work point down, r across it (up)
    top = lambda r: (hb + c * r) / k                                   # where the line r meets the girder's underside
    sE = (sp - .125) * IN; bar = lambda r0, r1: [Q(top(r0), r0), Q(sE, r0), Q(sE, r1), Q(top(r1), r1)]; src = src0.replace(': the bracket of cut', ': the stub of')
    v(z, bar(d / 2 - tf, d / 2), bf, 'stub:flange', src); v(z, bar(-d / 2, -d / 2 + tf), bf, 'stub:flange', src); v(z, bar(-d / 2 + tf, d / 2 - tf), tw, 'stub:web', src)
    Yg = el - hb; Yb = Yg - d1; far = X0 - sg * ((e1 or (17 if det == '812C' else 10.5)) * IN)       # (812C, D, E: the end by the next beam's flange, to scale)
    sl = lambda y: X0 + sg * (c * ((el - y - c * d / 2) / k) - k * d / 2)       # the stub's lower flange's lower face at the height y
    w = f'{src0.split(": the bracket")[0]}: the {nm} under the girder over the column'
    # v2.12.1, under Floor 7: it stops 1/2" off the bottom flange of the edge girder beside the column (812C, 812D sec. a-a); 812D's and E's lower part runs on under that flange
    tip, gb = {'812C': (8.51, 29.91), '812D': (5., 30.), '812E': (4.1065, 24.16)}.get(det, (None, None)); far2, Ys = far, None
    if tip:
        far2 = X0 - sg * (tip - .5) * IN; Ys = REF7 - (gb + .5) * IN
        if det == '812C': far = far2; Ys = None
    v(z, [(far2, Yg), (sl(Yg), Yg), (sl(Yg - t1), Yg - t1), (far2, Yg - t1)], b1, 'under:flange', w); v(z, [(far, Yb), (sl(Yb), Yb), (sl(Yb + t1), Yb + t1), (far, Yb + t1)], b1, 'under:flange', w)
    if Ys: v(z, [(far2, Yg - t1), (sl(Yg - t1), Yg - t1), (sl(Ys), Ys), (far2, Ys)], w1, 'under:web', w); v(z, [(far, Ys), (sl(Ys), Ys), (sl(Yb + t1), Yb + t1), (far, Yb + t1)], w1, 'under:web', w)
    else: v(z, [(far, Yg - t1), (sl(Yg - t1), Yg - t1), (sl(Yb + t1), Yb + t1), (far, Yb + t1)], w1, 'under:web', w)
    s0 = (el - Yb - c * d / 2) / k                                      # the stiffener square to the brace where the two lower flanges meet: 8", tapered
    for sd in (-1, 1): v(z, [Q(s0 - .25 * IN, -d / 2 + tf), Q(s0 + .25 * IN, -d / 2 + tf), Q(s0 + .25 * IN, -d / 2 + tf + 8 * IN), Q(s0 - .25 * IN, -d / 2 + tf + 8 * IN)], (bf - tw) / 2, 'stub:stiffener', src + '; PL 1/2" x 8" across it where the lower flanges meet', sd * (bf + tw) / 4)
    BRACKETS.append(dict(z=z, col=col, fl=fl, W=W, up=-1, stub=det, sg=sg, c=c, k=k, el=el, Yg=Yg, Yb=Yb, far=far, meet=sl(Yb), sp=sp, es=[dict(det=det, sg=sg, c=c, k=k)], Q=lambda s, r: Q(s * IN, r * IN), under=(nm, b1, t1, w1)))
def add(J, tier=2):
    V = TIERS[tier]; (fa, fb), (F2, F3) = V['fl'], V['el']
    out = J['skew']['plates']; ENDS_A.clear(); BRACKETS.clear(); FLOORS[:] = [fa, fb]
    def v(z, pts, t, part, src, off=0.): out.append(dict(o=[0., round(z + off, 5)], u=[1., 0.], pts=[[round(a, 5), round(b, 5)] for a, b in pts], t=round(t, 5), tag=f'truss:{part}', g='truss', src=src))
    x = lambda c: CB[c]['x']; n = [0, 0]
    def frame(c0, e0, c1, e1):
        """the brace from its low work point to its high one: length, along, across (up)"""
        dx, dy = x(c1) - x(c0), e1 - e0; L = math.hypot(dx, dy); a = (dx / L, dy / L); q = (-a[1], a[0]) if a[0] > 0 else (a[1], -a[0])
        return L, lambda s, r: (x(c0) + a[0] * s + q[0] * r, e0 + a[1] * s + q[1] * r)
    # ---------------------------------------------------------------- rows 500 and 1000: member A
    WL2, WH3 = F2 - V['wa'][0] * IN, F3 - V['wa'][1] * IN
    for z, rows in ((S(143, 7), V['a'][0]), (S(63, 7), V['a'][1])):
        for lo, dl, hi, dh in rows:
            L, P = frame(lo, WL2, hi, WH3); sg = 1 if x(hi) > x(lo) else -1; c = abs(x(hi) - x(lo)) / L; k = (WH3 - WL2) / L
            src = f'6-AB5-2 A-A, 6-AB5-5 member "A" ({lo} at Floor {fa} - {hi} at Floor {fb}): 2 - 15[33.9, flanges in, 8" x 15"; {dl} at {lo}, {dh} at {hi}'
            # its ends, along the line at the height r off it: square 1'-6" from the work point (815B, 814A); upright 3/4" off the column (818A, 889A), 1'-7" from its centre (816A, 817A)
            sL = (lambda r: 1.5) if dl in ('815A', '815B') else (lambda r: (19 * IN + r * k) / c) if dl == '816A' else (lambda r: (CB[lo]['sx'] / 2 + .75 * IN + r * k) / c)
            sH = (lambda r: L - 1.5) if dh in ('814A', '814B') else (lambda r: L - max((CB[hi]['sx'] / 2 + .75 * IN + 7.5 * IN * k) / c, (c * r + 3.4 * IN) / k)) if dh == '889A' else (lambda r: L - (19 * IN - r * k) / c)
            def bar(r0, r1):
                p = [P(sL(r0), r0), P(sH(r0), r0), P(sH(r1), r1), P(sL(r1), r1)]
                if dh == '889A' and r1 - r0 > 6 * IN:                   # 6-AB5-95: its end square, 3/4" off the column at the lower corner, the upper corner cut level under the box girder's angle
                    s_ = sH(r0); r_ = (k * (L - s_) - 3.4 * IN) / c; p[2:3] = [P(sH(r1), r1), P(s_, r_)][::-1]
                if dh == '817A':                                        # its upper corner cut level under the angles of the 16 x 8 box over it (6-AB5-15, sec. c-c: they hang 4" under it)
                    y_, o_ = WH3 - 3.1 * IN, []
                    for a, b in zip(p, p[1:] + p[:1]):
                        if a[1] <= y_: o_.append(a)
                        if (a[1] - y_) * (b[1] - y_) < 0: o_.append((a[0] + (b[0] - a[0]) * (y_ - a[1]) / (b[1] - a[1]), y_))
                    p = o_
                return p
            h, tf, tw = 7.5 * IN, .65 * IN, .4 * IN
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
    H3 = F3 - V['high'][0] * IN; hb3 = V['high'][1] * IN               # the upper floor's 16WF: its centre, 16 1/4" deep (16WF50)
    ends = {}                                                         # a bracket: (row z, column, floor) -> the braces' slopes that meet there
    for z, W, rows in ((S(127, 1.5), B, V['b']), (S(80, .5), C, V['c'])):
        low, hb2 = F2 - V['low'][W['nm']][0] * IN, V['low'][W['nm']][1] * IN
        d, bf, tf, tw = (W[k] * IN for k in ('d', 'bf', 'tf', 'tw'))
        for lo, dl, hi, dh in rows:
            L, P = frame(lo, low, hi, H3); src = f'6-AB5-{3 if W is B else 4}, 6-AB5-5 member "{W["nm"]}" ({lo} at Floor {fa} - {hi} at Floor {fb}): {W["sh"]}'
            tH = STUB[dh][3] if dh in STUB else 41; D = (lo, hi) in V['d']; s0, s1 = 41 * IN + .125 * IN, L - tH * IN - .125 * IN; bar = lambda a, b, r0, r1: [P(a, r0), P(b, r0), P(b, r1), P(a, r1)]
            v(z, bar(s0, s1, d / 2 - tf, d / 2), bf, f'{W["nm"]}:tf', src); v(z, bar(s0, s1, -d / 2, -d / 2 + tf), bf, f'{W["nm"]}:bf', src); v(z, bar(s0, s1, -d / 2 + tf, d / 2 - tf), tw, f'{W["nm"]}:web', src)
            if D: src = src.replace('member "B"', 'member "D"')
            for sd in (-1, 1):
                v(z, bar(41 * IN + 1, L - tH * IN - 1, -d / 2 + tf, d / 2 - tf), W['sp'] * IN, f'{W["nm"]}:side', f'{src}; side plates {W["sp"]:g}" each side to 12" from the splices\' centres', sd * (bf / 2 - W['sp'] * IN / 2))
                if D: v(z, bar(41 * IN + 1, L - tH * IN - 1, -4 * IN, 4 * IN), 5 / 16 * IN, 'D:inner', src + '; PL 8 x 5/16 on the inside of each side plate', sd * (bf / 2 - (W['sp'] + 5 / 32) * IN))
            sg = 1 if x(hi) > x(lo) else -1; c, k = abs(x(hi) - x(lo)) / L, (H3 - low) / L
            ends.setdefault((z, lo, fa), []).append((sg, c, k, dl, low, hb2, W)); ends.setdefault((z, hi, fb), []).append((-sg, c, k, dh, H3, hb3, W)); n[1] += 1
    for (z, col, fl), es in ends.items():
        up = 1 if fl == fa else -1; pl = .75 * IN; W = es[0][6]; d, bf, tf, tw = (W[k] * IN for k in ('d', 'bf', 'tf', 'tw')); el, hb = es[0][4:6]; tops, feet, kk = [], [], []
        src0 = f'6-AB5-{SHEET[es[0][3]]} ({es[0][3]} at {col}): the bracket of cut {W["sh"]}'
        if es[0][3] in STUB: stub(v, z, col, fl, es[0], src0, x(col)); continue
        for sg, c, k, det, *_ in es:
            # in the bracket's own frame: X away from the column toward the brace's other end, Y from the girder toward the brace
            Q = lambda s, r, X=x(col), sg=sg, c=c, k=k, el=el, up=up: (X + sg * (c * s - k * r), el + up * (k * s + c * r)); sK = (hb + (d / 2 + pl) * c) / k      # where the brace's near flange meets the girder's
            h = d / 2 + pl; t = .5 * IN; v(z, [Q(sK - t, -h + t * k / c), Q(sK, -h), Q(sK, h), Q(sK - t, h)], bf, 'bracket:end', src0 + '; PL 1/2" at the kink')
            for r0, r1, w, part, sE in ((d / 2, h, bf, 'flange', 51.75 * IN), (-h, -d / 2, bf, 'flange', 51.75 * IN), (-d / 2, d / 2, .375 * IN, 'web', 40.875 * IN)):
                v(z, [Q(sK, r0), Q(sE, r0), Q(sE, r1), Q(sK, r1)], w, f'bracket:{part}', src0 + ('; past the kink PL 3/4" outside the brace\'s flange' if part == 'flange' else '; past the kink its web PL 3/8", to the splice 3\'-5" from the work point'))
            tops.append((sg, Q(sK - t, h))); feet.append((sg, Q(sK - t, -h + t * k / c), Q(sK - t, h))); kk.append(dict(sg=sg, c=c, k=k, det=det, kink=Q(sK, -h)[0], Q=lambda s, r, Q=Q: Q(s * IN, r * IN)))
        # the level part: from kink to kink, or past the column's centre to its free end (1'-0"; 813D 9")
        Yt = tops[0][1][1]; Yg = el + up * hb; det = es[0][3]; free = FREE.get(det, 12.) * IN
        side = {sg: p[0] for sg, p in tops}; xe = {s: side.get(s, x(col) + s * free) for s in (-1, 1)}
        v(z, [(xe[-1], Yt), (xe[1], Yt), (xe[1], Yt - up * tf), (xe[-1], Yt - up * tf)], bf, 'bracket:flange', src0 + (f'; its free end {free * 12:.0f}" past the column\'s centre' if len(tops) < 2 else ''))
        def edge(s):
            """the web's end on side s: [at the girder, at the flange]"""
            for sg, p, q in feet:
                if sg == s: f = lambda y: p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]); return f(Yg), f(Yt - up * tf)
            return x(col) + s * free, x(col) + s * free
        BRACKETS.append(dict(z=z, col=col, fl=fl, W=W, es=kk, Yt=Yt, Yg=Yg, up=up, free=free * 12)); a, b = edge(-1), edge(1); v(z, [(a[0], Yg), (b[0], Yg), (b[1], Yt - up * tf), (a[1], Yt - up * tf)], tw, 'bracket:web', src0)
    J['notes'].append(f'core trusses, Floor {fa} - {fb}: {n[0]} members A, {n[1]} B and C on {len(ends)} brackets'); print(J['notes'][-1])
