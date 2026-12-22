"""Floor 2's girder seats at the wall (Book 6 6-AB5-40, 40.1: details 842A, 842B) and the light bracing under the balconies (6-AB5-86, 86.1), v2.10.2: called by f2_joints.add with its Joints (s)."""
import math
import f2_outer as F
from f2_outer import IN, box4


def fit(s, a, P, inside, outside, n=8, g=2., d=1.):
    """n bolts on two rows of a flange inside an outline, 3" apart (2 3/4" or 2 1/2" where that is what fits)"""
    from f2_joints import depth_in
    ok = lambda x, r: depth_in(P, a.at(x, r * IN)) >= .95 * IN and s.room(a.at(x, r * IN), *inside, d) and s.room(a.at(x, r * IN), *outside, d); st = sorted((22 + k / 8 for k in range(-64, 65)), key=lambda v: abs(v - 22))
    for v in st:                                                                                     # as the sheet draws them: 2 3/4" on, side to side, the first 1'-10" from the work point (or as near as fits)
        for sg in (1, -1):
            q = [((v + 2.75 * i) * IN, g * sg * (-1) ** i) for i in range(n)]
            if q[0][0] > a.sw + 1 * IN and all(ok(*k) for k in q): return [(x, r * IN) for x, r in q]
    for pitch in (3., 2.75, 2.5):
        out = []
        for r in (g, -g):
            x, last, k = a.sw, -9., 0
            while k < n // 2 and x < a.sw + 4:
                P0 = a.at(x, r * IN)
                if x - last >= pitch * IN - 1e-6 and depth_in(P, P0) >= .95 * IN and s.room(P0, *inside, d) and s.room(P0, *outside, d): out.append((x, r * IN)); last = x; k += 1
                x += .125 * IN
        if len(out) == n: break
    return out


def seat(s, det, wp, as_, col):
    """842: the girder's end on its seat at the wall column, and the diagonal beside it between two slotted plates"""
    from f2_joints import meet_
    G = next((a for a in as_ if a.shape in ('48x14', '42x14')), None); s.code, s.wp = det, wp; s.src = f'Book 6 6-AB5-40{".1" if det[-1] == "B" else ""} (detail {det} at {col})'; s.n['nodes'] += 1
    if not G: s.note('no girder at the seat'); return
    r = F.colrect(col); q = 1 if col[0] == '1' else -1; fz = r[3] if q > 0 else r[1]; B, gx, H, i1 = G.B, G.wp[0], (31 if det == '842A' else 27) * IN, 1 * IN
    def bx(x0, x1, a, b): z = sorted((fz + q * a * IN, fz + q * b * IN)); return box4(min(x0, x1), z[0], max(x0, x1), z[1])
    s.flat(bx(r[0], r[2], 0, 10), B - i1, B, 'seat', 'the girder\'s seat, PL 1" (its thickness scaled: ASSUMED), 10" out'); s.flat(bx(gx - .4375 * IN, gx + .4375 * IN, 0, 10), B - H, B - i1, 'stiffener', f'PL 7/8 x 10" to {H * 12:.0f}" under the girder')
    for x0 in (r[0] - i1, r[2]): s.flat(bx(x0, x0 + i1, -11, 10), B - 2.5 * IN, B + 1.5 * IN, 'tie', 'tie PL 4 x 1 x 1\'-9"')
    for sx in (-4., 4.):
        for d in (3., 7.5): s.bolt((gx + sx * IN, B - i1, fz + q * d * IN), (0, 1, 0), (1, 0, 0), i1 + G.tb, 1.125, 'the girder\'s seat, 4 - 1 1/8"')
    w = 'L 5 x 3 1/2 x 7/16 x 1\'-4", welded'; s.flat(bx(gx - 8 * IN, gx + 8 * IN, 0, .4375), G.T, G.T + 5 * IN, 'angle', w); s.flat(bx(gx - 8 * IN, gx + 8 * IN, .4375, 3.5), G.T, G.T + .4375 * IN, 'angle', w)
    for a in as_:
        if a is G: continue
        side = 1 if a.at(3)[0] > gx else -1; tp = .5 * IN; hw = 15.25 * IN; z0, z1 = 5., 31.5; y0, y1 = B + G.tb, G.T - G.tf
        for d in (4.75, 31.75):
            for sd in (1, -1):
                P = bx(gx + sd * G.tw / 2, gx + sd * 6.75 * IN, d - .25, d + .25)
                for u0, u1 in (((y0, a.B - tp), (a.B, y1)) if sd == side else ((y0, y1),)): s.flat(P, u0, u1, 'stiffener', 'the girder\'s stiffener, PL 1/2" each side')
        pl = bx(gx + side * 7.05 * IN, gx + side * hw, z0, z1); g = meet_(a.strip(a.sw, 4.2, -a.bf / 2, a.bf / 2), pl); gap = G.T - a.T
        if gap > .03 * IN: s.flat(g, a.T, G.T, 'filler', f'filler PL {gap / IN:g}" over {a.no}')
        for i in (0, 1):
            g = meet_(a.top if i == 0 else a.bot, pl)                                                # (the flange as it is cut beside the girder's)
            y0, y1 = (G.T, G.T + tp) if i == 0 else (a.B - tp, a.B); w0, w1 = (y1, y1 + .25 * IN) if i == 0 else (y0 - .25 * IN, y0)
            s.flat(bx(gx + side * (0 if i == 0 else G.tw / 2), gx + side * hw, z0, z1), y0, y1, 'gusset', f'PL 1/2" {"over" if i == 0 else "under"} {a.no}, welded to the girder, slotted 1 1/2"')
            ok = fit(s, a, g, (a.T - a.tf - 1.35 * IN, a.T - a.tf) if i == 0 else (a.B + a.tb, a.B + a.tb + 1.35 * IN), (w0, w1 + .7 * IN) if i == 0 else (w0 - .7 * IN, w1))
            if len(ok) < 8: s.note(f'{a.no}: {len(ok)} of 8 slotted bolts find room')
            if not ok: continue
            s.flat(meet_(a.strip(min(k[0] for k in ok) - 1.25 * IN, max(k[0] for k in ok) + 1.25 * IN, -3.2 * IN, 3.2 * IN), pl), w0, w1, 'washer', 'PL 1/4" with round holes over the slots')
            for k in ok: P0 = a.at(*k); s.bolt((P0[0], w1 if i == 0 else w0, P0[1]), (0, -1 if i == 0 else 1, 0), (a.u[0], 0, a.u[1]), tp + .25 * IN + (gap + a.tf if i == 0 else a.tb), 1., f'{a.no}\'s flanges, 8 - 1" A490 in slots')


def hanger(s, code, wp, thru, y):
    """what holds the intermediate level's hangers under the node's lower plate (its underside at y): 800B a PL 8 x 3/8 x 1'-3" welded on edge under it, 802B and 805B an ST 8WF20 bolted up through it; the hanger's angle on
    its web with 2 - 3/4" @ 3" on a filler (800B, 802B), or welded in an L 7 x 4 x 3/8 x 0'-8" that is bolted to it (805B).  -> the tee's flange, for the bolts through it"""
    H = [h for h in s.HG if math.dist(((h[0][0] + h[1][0]) / 2, (h[0][2] + h[1][2]) / 2), wp) < .8]
    if len(H) != 2: s.note(f'{len(H)} hanger pieces at the bracket') if H or code != '800B' else None; return None
    leg = next(h for h in H if h[1][0] - h[0][0] < .1); top = leg[1][1]; zm = thru.wp[1]; tee = None; x0, x1, z0, z1 = leg[0][0], leg[1][0], leg[0][2], leg[1][2]
    if not .5 * IN < y - top < 2 * IN: s.note(f'the hanger\'s top {(y - top) / IN:.2f}" under the plate')
    if code == '805B':                                                                               # the tee along the through beam, the L 7 x 4's 4" leg on its web, the hanger welded to the 7" leg
        c = x0 - 2.5 * IN; a0, a1 = c - 4.4 * IN, c + 5.6 * IN; tee = box4(a0, zm - 3.5 * IN, a1, zm + 3.5 * IN); q = 1 if zm > z1 else -1; f = zm - q * .1535 * IN; zz = lambda a, b: sorted((f - q * a * IN, f - q * b * IN))
        s.flat(tee, y - .503 * IN, y, 'tee', 'the ST 8WF20 for the hanger, its flange up'); s.flat(box4(a0, zm - .1535 * IN, a1, zm + .1535 * IN), y - 8 * IN, y - .503 * IN, 'tee', 'the ST 8WF20 for the hanger, its web')
        k = zz(0, .375); s.flat(box4(x0 - 4 * IN, k[0], x0, k[1]), y - 9 * IN, y - 1 * IN, 'angle', 'L 7 x 4 x 3/8 x 0\'-8" on the tee\'s web'); k = zz(.375, 7); s.flat(box4(x0 - .375 * IN, k[0], x0, k[1]), y - 9 * IN, y - 1 * IN, 'angle', 'L 7 x 4 x 3/8 x 0\'-8", the hanger welded to it 5/16 all around')
        for e in (3., 6.): s.bolt((c, y - e * IN, f - q * .375 * IN), (0, 0, q), (0, 1, 0), (.375 + .307) * IN, .75, 'the L 7 x 4 to the tee, 2 - 3/4" @ 3"')
        return tee
    xm = min((w_ for a in s.J['members'] for w_ in [a['a'][0]] if abs(a['a'][0] - a['b'][0]) < 1e-3 and abs(a['a'][0] - wp[0]) < .1), key=lambda v: abs(v - wp[0]), default=wp[0]); q = 1 if xm > x1 else -1; fx = x1 if q > 0 else x0                    # the bracket's web on the line of the beams that meet here
    t = (.375 if code == '800B' else .307) * IN; sd = 1 if zm > z1 else -1; far = z0 if sd > 0 else z1; face = xm - q * t / 2; P = lambda a, b, c, d: box4(min(a, c), min(b, d), max(a, c), max(b, d))
    if code == '800B': s.flat(P(xm - t / 2, zm - 7.5 * IN, xm + t / 2, zm + 7.5 * IN), y - 8 * IN, y, 'bracket', 'PL 8 x 3/8 x 1\'-3" for the hanger, welded under the lower plate')
    else:
        far_ = zm - sd * 7 * IN; tee = P(xm - 3.5 * IN, far_, xm + 3.5 * IN, zm + sd * 4 * IN); s.flat(tee, y - .503 * IN, y, 'tee', 'the ST 8WF20 for the hanger, its flange up'); s.flat(P(xm - t / 2, far_, xm + t / 2, zm + sd * 4 * IN), y - 8 * IN, y - .503 * IN, 'tee', 'the ST 8WF20 for the hanger, its web')
    s.flat(P(fx, z0, face, z1), y - 8 * IN, top, 'filler', f'filler PL {abs(face - fx) / IN:.2f}" between the hanger and its bracket')
    for e in (3., 6.): s.bolt((xm + q * t / 2, y - e * IN, far + sd * 1.5 * IN), (-q, 0, 0), (0, 1, 0), abs(face - fx) + t + (x1 - x0), .75, 'the hanger to its bracket, 2 - 3/4" @ 3"')
    return tee


def bracing(s, arms):
    """the light beams under the balconies' 16WFs: on the cantilevers' lower flanges, 2 - 3/4", with a tongue or a packing piece where the depths differ; 2 - 3/4" each side to the 16WFs they pass under"""
    from f2_joints import meet_
    s.code = '8AB86'; s.src = 'Book 6 6-AB5-86, 86.1 (bracing of the cantilever beams)'; g = 1.12 * IN; ends = [a for a in arms if a.det == '8AB86']
    for a in ends:
        s.wp = a.wp; s.n['nodes'] += 1; best = None
        for m in F.M:
            if m is a.m or not (m.get('pr') == 3 or F.B5[m['no']]['type'] in F.GT): continue
            x, z = a.wp[0] - m['a'][0], a.wp[1] - m['a'][1]; t = x * m['u'][0] + z * m['u'][1]
            if abs(-x * m['u'][1] + z * m['u'][0]) < .3 and .3 < t < m['L'] - .3: best = (m, t); break
        if not best: s.note(f'{a.no} {a.e}: nothing to stand on'); continue
        m, t = best; u = m['u']; ps = [p for p in F.prof(m) if p[0] < t < p[1]]
        girder = F.B5[m['no']]['type'] in (312, 313)
        if not girder and not any(p[6] in ('bf', 'pl') for p in ps): s.note(f'{a.no} ({a.shape}, bottom {a.B:.3f}) stands at {t:.2f} of {m["no"]} (type {F.B5[m["no"]]["type"]}): {[(p[6], round(p[0], 2), round(p[1], 2), round(p[4], 3), round(p[5], 3)) for p in ps]}'); continue
        p = min((p for p in ps if p[6] in ('bf', 'pl', 'sl')), key=lambda p: p[5]); fb, ft, hw = p[4], p[5], p[3]; web = next(p for p in ps if p[6] == 'web')[3]
        d = (-u[1], u[0]) if -u[1] * a.u[0] + u[0] * a.u[1] > 0 else (u[1], -u[0]); c = d[0] * a.u[0] + d[1] * a.u[1]; x0, x1 = web / c, hw / c; gap = a.B - ft; bolt = lambda P0, y, grip, why: s.bolt((P0[0], y, P0[1]), (0, 1, 0), (a.u[0], 0, a.u[1]), grip, .75, why)
        if girder:                                                                    # 86.1: the web bent to lie on a stiffener of the 42 x 14
            y0, y1 = max(a.B + a.tb, ft) + .4 * IN, a.T - a.tf - .4 * IN; st = next((q for q in F.prof(m) if q[6] == 'stiff' and abs((q[0] + q[1]) / 2 - t) < .1), None); o_ = (st[0] + st[1]) / 2 - t if st else 0.; w_ = lambda al, ac: (a.wp[0] + u[0] * (al + o_) + d[0] * ac, a.wp[1] + u[1] * (al + o_) + d[1] * ac); ts, tw = st[1] - st[0] if st else .5 * IN, a.tw; bp = a.at(a.sw); v = (bp[0] - a.wp[0], bp[1] - a.wp[1]); al, ac = v[0] * u[0] + v[1] * u[1], v[0] * d[0] + v[1] * d[1]; sg = 1 if al > 0 else -1
            if not st: s.flat([w_(-ts / 2, web), w_(ts / 2, web), w_(ts / 2, hw - .25 * IN), w_(-ts / 2, hw - .25 * IN)], ft, m['top'] - 1.25 * IN, 'stiffener', 'the girder\'s stiffener, PL 1/2" (ASSUMED), that takes the bracing\'s bent web')
            s.flat(s.cutto([w_(sg * ts / 2, web + 1 * IN), w_(sg * (ts / 2 + tw), web + 1 * IN), w_(sg * (ts / 2 + tw), ac + 1 * IN), w_(sg * ts / 2, ac + 1 * IN)], y0, y1, w_(sg * (ts / 2 + tw / 2), web + 1.5 * IN)), y0, y1, 'web', f'{a.no}\'s web, bent to lie on the stiffener')
            for y in (-1.5, 1.5): P0 = w_(sg * (ts / 2 + tw), web + 3 * IN); s.bolt((P0[0], (y0 + y1) / 2 + y * IN, P0[1]), (-sg * u[0], 0, -sg * u[1]), (0, 1, 0), ts + tw, .75, f'{a.no}\'s web to the stiffener, 2 - 3/4"')
            continue
        s0 = max(a.sw, x0 + .3 * IN)
        if gap > 3 * IN:                                                                             # a 5WF16 over a 30WF's flange: an 8WF17, 10" long, between
            tf = .308 * IN; w = 'an 8WF17 x 0\'-10" between the flange and the 5WF16'; P = a.strip(s0, s0 + 10 * IN, -2.625 * IN, 2.625 * IN)
            s.flat(P, ft, ft + tf, 'pack', w); s.flat(P, a.B - tf, a.B, 'pack', w); s.flat(a.strip(s0, s0 + 10 * IN, -.115 * IN, .115 * IN), ft + tf, a.B - tf, 'pack', w)
            for sd in (1, -1):
                bolt(a.at((s0 + x1) / 2, sd * 1.4 * IN), fb, ft - fb + tf, 'the packing piece, 2 - 3/4"')
                for i in range(3): bolt(a.at(s0 + (2 + 3 * i) * IN, sd * 1.4 * IN), a.B - tf, a.tb + tf, f'{a.no} on its packing piece, 3 - 3/4" each side')
        elif a.sw > x1 + .1 * IN or gap < -.03 * IN:                                                 # its end stops beside the flange: a tongue PL 5/16 through its web
            th, w = .3125 * IN, (3 if a.shape == '5WF16' else 2.5) * IN; k0 = x0 + .3 * IN + w * math.sqrt(max(1 - c * c, 0)) / c; s.flat(a.strip(k0, a.sw, -w, w), ft, ft + th, 'tongue', f'PL 5/16 x {w * 24:.0f}", 9" into {a.no}\'s web, on the flange')
            for sd in (1, -1):
                if a.B + a.tb < ft: s.flat(a.strip(a.sw, a.sw + 9 * IN, *sorted((sd * a.tw / 2, sd * w))), ft, ft + th, 'tongue', f'PL 5/16", welded each side of {a.no}\'s web')
                bolt(a.at((k0 + min(a.sw, x1)) / 2, sd * 1.4 * IN), fb, ft - fb + th, f'{a.no}\'s tongue, 2 - 3/4"')
        else:
            if gap > .03 * IN: s.flat(a.strip(a.sw, x1, -a.bf / 2, a.bf / 2), ft, a.B, 'filler', f'filler PL {gap / IN:.2f}" under {a.no}')
            for sd in (1, -1): bolt(a.at((s0 + x1) / 2, sd * g), fb, a.B - fb + a.tb, f'{a.no} on the lower flange, 2 - 3/4"')
    for m in {id(a.m): a.m for a in ends}.values():                                                 # where they pass under the 16WFs
        tf = F.SH[m['shape']][2] * IN; bf = F.SH[m['shape']][1] * IN; u = m['u']; n = (-u[1], u[0]); T = m['top']
        for k in F.M:
            if not k.get('diag'): continue
            X = F.meet(m['a'], m['b'], k['a'], k['b'])
            if not X: continue
            t = (X[0] - m['a'][0]) * u[0] + (X[1] - m['a'][1]) * u[1]; w = (X[0] - k['a'][0]) * k['u'][0] + (X[1] - k['a'][1]) * k['u'][1]
            if not (.5 < t < m['L'] - .5 and .5 < w < k['L'] - .5): continue
            kd, _, kt = F.SH[k['shape']][:3]; B = k['top'] - kd * IN; kt *= IN; gap = B - T; s.wp = X
            if gap < -1e-3 or gap > 1 * IN: s.note(f'{m["no"]} passes {k["no"]} {gap / IN:.2f}" under it'); continue
            at = lambda q, r: (X[0] + u[0] * q + n[0] * r, X[1] + u[1] * q + n[1] * r); c = abs(u[0] * -k['u'][1] + u[1] * k['u'][0])
            if gap > .03 * IN: s.flat(meet_([at(-.8, -bf / 2), at(.8, -bf / 2), at(.8, bf / 2), at(-.8, bf / 2)], [(X[0] + k['u'][0] * q - k['u'][1] * r, X[1] + k['u'][1] * q + k['u'][0] * r) for q, r in ((-1, -3.4 * IN), (1, -3.4 * IN), (1, 3.4 * IN), (-1, 3.4 * IN))]), T, B, 'filler', f'filler PL {gap / IN:.2f}"')
            kn = (-k['u'][1], k['u'][0])
            for q in (1, -1):                                                                        # 2" off the 16WF's web, on both sides of it and of the bracing's web
                for r in (g, -g): z = (q * 2 * IN - r * (n[0] * kn[0] + n[1] * kn[1])) / (u[0] * kn[0] + u[1] * kn[1]); P0 = at(z, r); s.bolt((P0[0], B + kt, P0[1]), (0, -1, 0), (u[0], 0, u[1]), kt + gap + tf, .75, f'{m["no"]} under {k["no"]}, 2 - 3/4" each side')
