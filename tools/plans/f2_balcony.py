"""Floor 2's balcony joints (Book 6 6-AB5-28 - 40.1, details 830 - 842), v2.10.2: called by f2_joints.add with its Joints (s).

At the free end (830 - 835): the cantilever's end plate, bolted through the edge girder's web behind a 1/2" shim ("hold end of cant. beam back 1/2""), a bracket under its shallow end, the edge
girders' splice where they meet, and each diagonal spliced to a stub welded on the cantilever.  At the wall (839 - 842): the haunch, the two slotted gussets of a diagonal, the girders' seats.
Rows of bolts the sheets do not dimension stand clear of the flanges; so laid out they are ASSUMED (docs/readings/f2_details.md)."""
import math
import f2_outer as F
from f2_outer import IN, apart, clip

SHIM = .5
# end plate t; bolts: (columns each side of the web, first and further gage), rows (from the first, in), d; first row under the girder's top; bracket: (t, out at the beam, out at the girder);
# splice of the edge girders: (bolts a flange n, d, pitch), plates (t, inner t | 0), strap (width over the beam, length); stub: web t, splice's centre, bolts top (n, d), bottom ('pl', n, d) | ('L', n, d)
R3 = [0, 3, 6, 9, 12, 18, 21]; R35 = [3.5 * i for i in range(7)]; R4 = [0, 3.5, 7, 10.5, 14, 18.5, 22]
END = {
    '830A': dict(sheet='28', t=.625, cols=2, rows=R3, d=1., br=(.5, 9., 3.), stub=(.3125, 24., (8, 1.), ('pl', 8, 1.))),
    '831A': dict(sheet='29', t=.625, cols=2, rows=R3, d=1.125, br=(.5, 12., 10.), sp=((9, 1.125, 3.5), .625, 0), strap=(4., 10.), stub=(.3125, 24., (8, 1.), ('pl', 8, 1.))),
    '832A': dict(sheet='30', t=.75, cols=1, rows=R3, d=1.125, br=(.5, 9., 3.), stub=(.3125, 25., (8, 1.), ('pl', 8, 1.))),
    '832C': dict(sheet='30.1', t=.75, cols=1, rows=R35, d=1.125, stub=(.3125, 24., (8, 1.), ('L', 6, .875)), w=12.),
    '833A': dict(sheet='31', t=.625, cols=2, rows=R3, d=1.125, br=(.5, 9., 3.), sp=((5, 1.125, 3.5), .5, .625), far=.625, stub=(.3125, 24., (8, 1.), ('pl', 8, 1.))),
    '833B': dict(sheet='31.1', t=.625, cols=2, rows=R35, d=1.125, sp=((5, 1.125, 3.5), .5, .625), far=.625, stub=(.3125, 24., (8, 1.), ('L', 6, .875))),
    '834A': dict(sheet='32', t=.75, cols=3, rows=R4, d=1.125, br=(.625, 15., 12.), sp=((11, 1.125, 3.5), .625, 0), strap=(5., 14.), stub=(.375, 27., (8, .875), ('pl', 8, .875))),
    '834B': dict(sheet='32.1', t=.75, cols=3, rows=R35, d=1.125, sp=((11, 1.125, 3.5), .625, 0), strap=(5., 14.), under=(6., 13.), stub=(.375, 27., (8, .875), ('L', 6, .75))),
    '835A': dict(sheet='33', t=.625, cols=1, rows=[0, 4, 8, 12, 16], d=1., w=12., stub=(.375, 37., (8, .875), ('L', 6, .75)), s0=12.),
}
END['832B'] = END['832A']; END['835B'] = END['835A']
FIRST = {'830A': 5., '831A': 5., '832A': 5., '832B': 5., '833A': 5., '834A': 4.}
HAUNCH = {'839A': (.5, 10., .75, 0), '840A': (.5, 10., .75, 13), '840B': (.5, 10., .875, 13), '840C': (.5, 10.5, .875, 13), '840D': (.5, 10.5, .875, 13), '841A': (.625, 15., 1., 9), '841B': (.625, 14., 1., 9)}

def dot(a, b): return a[0] * b[0] + a[1] * b[1]
def back(m, e, det):
    """how much farther off the edge girder the cantilever's end stands than the 1/2" of its shim: its end plate"""
    return END[det]['t'] * IN if det in END else 0.

def end(s, det, wp, as_, thru):
    S = END[det]; s.code, s.wp = det, wp; s.src = f'Book 6 6-AB5-{S["sheet"]} (detail {det})'; s.n['nodes'] += 1
    can = next(a for a in as_ if a.m.get('pr') == 3); dg = [a for a in as_ if a.m.get('diag')]; ed = [a for a in as_ if a.m.get('pr') == 2]; t = S['t'] * IN; sh = SHIM * IN
    if not thru and not ed: s.note(f'no edge girder {[(a.no, a.e, a.det) for a in as_]}'); return
    G = thru or ed[0]; T, B = G.T, G.B; tw = G.tw; inn = can.u
    sides = [(a, a.u) for a in ed] if ed else [(thru, thru.u), (thru, (-thru.u[0], -thru.u[1]))]
    y0, y1 = B + G.tf + .5 * IN, T - G.tf - .25 * IN; first = T - FIRST.get(det, (T - (can.T - can.tf + can.B + can.tb) / 2) / IN - S['rows'][-1] / 2) * IN; g0 = 2.75 if S['cols'] > 1 else 3.
    w = S['w'] / 2 if S.get('w') else g0 + (S['cols'] - 1) * 3. + 1.5
    # the end plate, its shim (and 833's plate on the far side): one half along each girder's web, mitred where they bend
    for G_, v in sides:
        n = (-v[1], v[0]); n = n if dot(n, inn) > 0 else (-n[0], -n[1]); mate = next(q for g_, q in sides if q is not v); b = (v[0] - mate[0], v[1] - mate[1]); l = math.hypot(*b); b = (b[0] / l, b[1] / l); at = lambda al, ac: (wp[0] + v[0] * al + n[0] * ac, wp[1] + v[1] * al + n[1] * ac)
        def half(a0, a1): return clip([at(-6 * IN, a0), at(w * IN, a0), at(w * IN, a1), at(-6 * IN, a1)], b, dot(b, wp))
        s.flat(half(tw / 2, tw / 2 + sh), y0, y1, 'shim', 'the shim behind the cantilever\'s end plate, 1/2" ("hold end of cant. beam back 1/2"")')
        s.flat(half(tw / 2 + sh, tw / 2 + sh + t), y0, y1, 'end', f'the cantilever\'s end plate, PL {S["t"]:g}", {len(S["rows"]) * S["cols"] * 2} - {S["d"]:g}"'); far = 0.
        if S.get('far'): far = S['far'] * IN; s.flat(half(-tw / 2 - far, -tw / 2), y0, y1, 'end', f'the girders\' web splice, PL {S["far"]:g}" on the far side')
        for r in S['rows']:
            for c in range(S['cols']): P = at((g0 + 3 * c) * IN, tw / 2 + sh + t); s.bolt((P[0], first - r * IN, P[1]), (-n[0], 0, -n[1]), (0, 1, 0), tw + sh + t + far, S['d'], f'the end plate, {len(S["rows"]) * S["cols"] * 2} - {S["d"]:g}"')
    face = min((dot(p, inn) - dot(wp, inn) for it in s.W.near(can.strip(0, 1, -.02, .02), can.B - .2, can.B - .1) if it[3].endswith(' end') for p in it[0] if apart(can.strip(0, 1, -.02, .02), it[0]) < 0), default=0); face = tw / 2 + sh + t
    c_ = dot(inn, next((-v[1], v[0]) if dot((-v[1], v[0]), inn) > 0 else (v[1], -v[0]) for G_, v in sides)); face = face / c_
    if S.get('br'):                                                                                 # the bracket under the shallow end
        tb, w0, w1 = S['br']; f1 = face + tb / 2 * IN * math.sqrt(1 - c_ * c_) / c_; yb = B if S.get('sp') and not S.get('far') else y0
        s.upright(wp, inn, [(f1, yb), (max(w1 * IN, f1 + 1 * IN), yb), (w0 * IN, can.B), (f1, can.B)], tb * IN, 'bracket', f'the bracket under its shallow end, PL {tb:g}"')
    if S.get('sp'):                                                                                 # the edge girders' flanges spliced
        (n_, d, p), tp, ti = S['sp']; tp *= IN; ti *= IN
        for i in (0, 1):
            y = (T, T + tp) if i == 0 else (B - tp, B); pts = []; put = []
            for a in ed:
                inside = (T - a.tf - ti, T - a.tf) if i == 0 else (B + a.tb, B + a.tb + ti); nut = (inside[0] - 1.45 * IN, inside[0]) if i == 0 else (inside[1], inside[1] + 1.45 * IN)
                q = s.rows(a, a.top if i == 0 else a.bot, n_, d, p, nut, (T + tp, T + tp + .7 * IN) if i == 0 else (B - tp - .7 * IN, B - tp), pair=True)
                if not q: continue
                s1 = max(k[0] for k in q) + s.edge(d); pts += a.strip(a.sw, s1, -a.bf / 2 + .02 * IN, a.bf / 2 - .02 * IN); put.append((a, q, s1))
                if ti:
                    for sd in (-1, 1):
                        P = s.cutto(a.strip(a.sw, s1, *sorted((sd * (a.tw / 2 + .55 * IN), sd * (a.tw / 2 + 4.8 * IN)))), *inside, a.at(s1 - .02, sd * (a.tw / 2 + 2 * IN)), only=lambda nm: 'bolt' not in nm); s.flat(P, *inside, 'gusset', f'PL {ti / IN:g} x 4 1/4 inside the flange')
            lap = S.get('strap') and (i == 0 or S.get('br') or S.get('under'))
            if lap:
                wd, ln = S['strap'] if i == 0 else S.get('under') or (S['br'][2], S['strap'][1]); r = can.bf / 2 + 0 * IN; far = G.bf / 2 + .75 * IN; a0 = far / c_; a1 = a0 + (1.5 if i == 0 else 1.) * IN if i == 0 or S.get('under') else S['br'][2] * IN
                pts += [can.at(a1, -ln / 2 * IN), can.at(a1, ln / 2 * IN)]
                if i == 0: s.flat(s.cutto(can.strip(a0, a0 + wd * IN, -ln / 2 * IN, ln / 2 * IN), can.T, T, can.at(a0 + wd / 2 * IN)), can.T, T, 'filler', f'PL {wd:g} x {(T - can.T) / IN:.2g} x {ln:g}" on the cantilever, welded to the plate over it')
                elif S.get('under') and can.B - B > .02 * IN: s.flat(s.cutto(can.strip(a0, a0 + wd * IN, -ln / 2 * IN, ln / 2 * IN), B, can.B, can.at(a0 + wd / 2 * IN)), B, can.B, 'filler', f'PL {wd:g} x {(can.B - B) / IN:.2g} x {ln:g}" under the cantilever, welded to the plate below')
            from f2_joints import hull
            s.flat(hull(pts), *y, 'gusset', f'PL {tp / IN:g}" {"over" if i == 0 else "under"} the edge girders\' flanges, {n_} - {d:g}" each side')
            for a, q, _ in put:
                for k in q: P = a.at(*k); s.bolt((P[0], y[1] if i == 0 else y[0], P[1]), (0, -1 if i == 0 else 1, 0), (a.u[0], 0, a.u[1]), tp + ti + (a.tf if i == 0 else a.tb), d, f'the edge girders\' splice, {n_} - {d:g}" ea. flange each side')
    for a in dg: stub(s, S, can, a)

def stub(s, S, can, a):
    """a diagonal's splice to its stub on the cantilever"""
    from f2_joints import minus, area
    tw, c, (nt, dt), low = S['stub']; tw *= IN; c *= IN; e = c - .25 * IN; h = a.bf / 2; T, Bb = can.T, can.B; tp = .5 * IN; no = a.no; keep = lambda nm: 'stub' not in nm; why = f'the stub for {no} on {can.no}'
    s0 = S.get('s0', 4.) * IN
    s.flat(s.cutto(a.strip(s0, e, -h, h), T - tp, T, a.at(e - .02), only=keep), T - tp, T, 'stub', f'{why}: PL 1/2" flange'); s.flat(s.cutto(a.strip(s0, e, -h, h), Bb, Bb + tp, a.at(e - .02), only=keep), Bb, Bb + tp, 'stub', f'{why}: PL 1/2" flange')
    P1 = s.cutto(a.strip(s0, e, -tw / 2, tw / 2), Bb + tp, T - tp, a.at(e - .02), only=keep); s.flat(P1, Bb + tp, T - tp, 'stub', f'{why}: PL {tw / IN:g}" web')
    y0, y1 = Bb + can.tb + .02 * IN, T - can.tf - .02 * IN; P2 = s.cutto(a.strip(s0, e, -tw / 2, tw / 2), y0, y1, a.at(e - .02), only=lambda nm: 'stub' not in nm)
    q = [r for r in (minus(P2, P1) if len(P1) > 2 else [P2]) if area(r) > 1e-4]
    if q: s.flat(max(q, key=area), y0, y1, 'stub', f'{why}: PL {tw / IN:g}" web, in to the cantilever\'s')
    # the web splice: 16 - 7/8", 2 columns and 4 rows each side
    ym = a.T - a.d / 2; R = max(tw, a.tw) / 2; d = .875; t = .375 * IN
    for sd in (1, -1):
        s.flat(s.cutto(a.strip(c - 6.25 * IN, c + 6.25 * IN, *sorted((sd * R, sd * (R + t)))), ym - 5.75 * IN, ym + 5.75 * IN, a.at(c, sd * (R + t / 2))), ym - 5.75 * IN, ym + 5.75 * IN, 'splice', f'{no}\'s web splice, PL 3/8" each side, 16 - 7/8"')
        for x0, x1, th in ((c - 6.25 * IN, e, tw), (a.sw, c + 6.25 * IN, a.tw)):
            if R - th / 2 > .03 * IN: s.flat(s.cutto(a.strip(x0, x1, *sorted((sd * th / 2, sd * R))), ym - 5.75 * IN, ym + 5.75 * IN, a.at((x0 + x1) / 2, sd * (R + th / 2) / 2)), ym - 5.75 * IN, ym + 5.75 * IN, 'shim', 'shim plate')
    for x in (c - 4.75 * IN, c - 1.75 * IN, c + 1.75 * IN, c + 4.75 * IN):
        for i in range(4): P = a.at(x, R + t); s.bolt((P[0], ym + (i - 1.5) * 3 * IN, P[1]), (-a.n[0], 0, -a.n[1]), (0, 1, 0), 2 * (R + t), d, f'{no}\'s web splice, 16 - 7/8"')
    # the top flange's
    g = 2. * IN; k = nt // 4; xs = [c + sg * (1.75 + 3 * i) * IN for sg in (-1, 1) for i in range(k)]; L = (1.75 + 3 * (k - 1) + 1.5) * IN
    s.flat(s.cutto(a.strip(c - L, c + L, -h, h), a.T, a.T + tp, a.at(c)), a.T, a.T + tp, 'splice', f'{no}\'s top flange splice, PL 1/2", {nt} - {dt:g}"')
    for x in xs:
        for sd in (1, -1): P = a.at(x, sd * g); s.bolt((P[0], a.T + tp, P[1]), (0, -1, 0), (a.u[0], 0, a.u[1]), tp + (tp if x < c else a.tf), dt, f'{no}\'s flange splice, {nt} - {dt:g}" ea. flange')
    kind, n, d = low
    if kind == 'pl':                                                                                 # a plate on the stub's lower flange, notched at its web, and a filler up to the beam's
        z0 = Bb + tp; z1 = z0 + .625 * IN; s.flat(a.strip(e, c + L, -h, h), z0, z1, 'splice', f'{no}\'s bottom flange splice, PL 5/8", {n} - {d:g}"')
        if a.B - z1 > .03 * IN: s.flat(a.strip(a.sw, c + L, -h, h), z1, a.B, 'filler', f'filler PL {(a.B - z1) / IN:.2f}" under {no}')
        for sd in (1, -1): s.flat(s.cutto(a.strip(c - L, e, *sorted((sd * tw / 2, sd * h))), z0, z1, a.at(e - .02, sd * g)), z0, z1, 'splice', f'{no}\'s bottom flange splice, PL 5/8", cut round the stub\'s web')
        for x in xs:
            for sd in (1, -1): P = a.at(x, sd * g); lo, hi = (Bb, z1) if x < c else (z0, a.B + a.tb); s.bolt((P[0], lo, P[1]), (0, 1, 0), (a.u[0], 0, a.u[1]), hi - lo, d, f'{no}\'s flange splice, {n} - {d:g}" ea. flange')
    else:                                                                                            # two angles 5 x 3 1/2 x 3/8 on the stub's web, under the beam's flange
        t = .375 * IN; z1 = a.B; z0 = z1 - 5 * IN; xa, xb = c - 12.5 * IN, c + (1.75 + 6 + 1.5) * IN
        s.flat(a.strip(a.sw, xb, -tw / 2, tw / 2), z0, z1, 'filler', f'filler PL {tw / IN:g}" between the angles')
        for sd in (1, -1):
            s.flat(s.cutto(a.strip(xa, xb, *sorted((sd * tw / 2, sd * (tw / 2 + t)))), z0, z1, a.at(c, sd * (tw / 2 + t / 2))), z0, z1, 'angle', f'{no}\'s bottom flange on 2 L 5 x 3 1/2 x 3/8'); s.flat(s.cutto(a.strip(xa, xb, *sorted((sd * (tw / 2 + t), sd * (tw / 2 + 3.5 * IN)))), z1 - t, z1, a.at(c, sd * 2 * IN)), z1 - t, z1, 'angle', f'{no}\'s bottom flange on 2 L 5 x 3 1/2 x 3/8')
            for i in range(n // 2): P = a.at(c + (1.75 + 3 * i) * IN, sd * 2.2 * IN); s.bolt((P[0], a.B + a.tb, P[1]), (0, -1, 0), (a.u[0], 0, a.u[1]), a.tb + t, d, f'{no}\'s bottom flange, {n // 2} - {d:g}" each side')
        for x in [c - (1.75 + 3 * i) * IN for i in range(4)] + [c + 3.25 * IN, c + 6.25 * IN]: P = a.at(x, tw / 2 + t); s.bolt((P[0], z0 + 1.75 * IN, P[1]), (-a.n[0], 0, -a.n[1]), (0, 1, 0), tw + 2 * t, .75, f'the angles\' upright legs, 4 - 3/4" in the stub\'s web, 2 - 3/4" in the filler')

def wall(s, det, wp, as_, col):
    """839 - 841: a cantilever's haunch at its column, and the diagonal beside it between two slotted gussets"""
    from f2_joints import hull
    tw, w, t, nb = HAUNCH[det]; tw, w, t = tw * IN, w * IN, t * IN; s.code, s.wp = det, wp; s.src = f'Book 6 6-AB5-{ {"839": "37", "840": "38", "841": "39"}[det[:3]]} (detail {det} at {col})'; s.n['nodes'] += 1
    can = next(a for a in as_ if a.m.get('pr') == 3); r = F.colrect(col); f = r[3] - F.cols[col][1] if col[0] == '1' else F.cols[col][1] - r[1]; out = f + 26 * IN; low = can.T - 53 * IN; B = can.B
    L = math.hypot(26 * IN, B - low); a_ = (26 * IN / L, (B - low) / L); n_ = (-a_[1], a_[0])        # the sloped flange, its outer face from the column at 4'-5" to the beam at 2'-2"
    k = t / a_[0]; s.upright(wp, can.u, [(f, low), (out, B), (out - t / a_[1] , B), (f, low + k)], w, 'haunch', f'the haunch\'s flange, PL {w / IN:g} x {t / IN:g} at 45 degrees, from 4\'-5" under the top')
    s.upright(wp, can.u, [(f, low + k), (out - t / a_[1], B), (f, B)], tw, 'haunch', f'the haunch\'s web, PL {tw / IN:g}"')
    for sd in (1, -1): s.flat(can.strip(out - .375 * IN, out + .375 * IN, *sorted((sd * can.tw / 2, sd * (can.bf / 2 - .25 * IN)))), B + can.tb, can.T - can.tf, 'stiffener', 'stiffener PL 3/4" each side, 2\'-2" from the column')
    for a in as_:
        if a is can or not nb: continue
        tp = .625 * IN; lat = lambda P: (P[0] - wp[0]) * can.n[0] + (P[1] - wp[1]) * can.n[1]; sg = 1 if lat(a.at(3)) > 0 else -1; xs = []
        nut = (a.T - a.tf - 1.35 * IN, a.T - a.tf); ks = s.rows(a, a.top, nb, 1., 3., nut, (a.B + a.tb, a.B + a.tb + 1.35 * IN), smax=9)
        if not ks: continue
        s1 = max(k[0] for k in ks) + 1.5 * IN; s0 = min(k[0] for k in ks) - 1.5 * IN
        for i in (0, 1):
            y0, y1 = (a.T, a.T + tp) if i == 0 else (a.B - tp, a.B); x0 = 1. * IN if i == 0 else can.tw / 2; reach = max(10 * IN, sg * lat(a.at(s0, sg * a.bf / 2)), sg * lat(a.at(s0, -sg * a.bf / 2)))
            P = hull([can.at(f, sg * x0), can.at(f, sg * reach), can.at(f + 21 * IN, sg * x0)] + a.strip(s0, s1, -a.bf / 2, a.bf / 2)); P = clip(P, can.u, dot(can.u, wp) + f); P = clip(P, (sg * can.n[0], sg * can.n[1]), sg * dot(can.n, wp) + x0)
            s.flat(P, y0, y1, 'gusset', f'PL 5/8" {"over" if i == 0 else "under"} {a.no}, welded to the column and the cantilever, slotted 1 1/2"'); q = 0
            z0, z1 = (y1, y1 + .25 * IN) if i == 0 else (y0 - .25 * IN, y0); g = max(abs(k[1]) for k in ks) + 1.2 * IN; s.flat(a.strip(s0 + .25 * IN, s1 - .25 * IN, -g, g), z0, z1, 'washer', 'PL 1/4" with round holes over the slots')
            for k_ in ks: P0 = a.at(*k_); s.bolt((P0[0], z1 if i == 0 else z0, P0[1]), (0, -1 if i == 0 else 1, 0), (a.u[0], 0, a.u[1]), tp + .25 * IN + (a.tf if i == 0 else a.tb), 1., f'{a.no}\'s flanges, {nb} - 1" A490 in slots')
