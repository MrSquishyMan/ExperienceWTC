"""Tower A, Floor 7: what stands at the exterior wall (v2.12.2): the columns' seats (Book 2, 2-AB2-31 - 33, by f7_8_seats.py), the floor beams' ends on them (159, 160, 161, 161A, 163, 163C: 6-AB2-55, 56, 58),
the damping units type B (Book D, D-AB3-3; DA-1 - 3), the deck shelves (UU, WW, AA, RR, SS: 6-AB3-12, 23, 25), the corner trusses' channels and 12WF27s (CC, FF, DD, MM, NN: 6-AB3-8, 10, 12, 13)
and the bridging's plates (X, Y, Z: 6-AB3-33).  The wall trusses' own gussets are in f7_walls.py."""
import math
import f2_outer as F, f7_walls as FW
from f7_shear import snip
from f2_outer import IN, box4, clip
from f2_core import Fr, shape
from f7_walls import pt, W, DC, hull, unit
from f7_8_common import wcol
from f7_8_seats import SEAT, DET, DAMP
R7 = 390.
UN = {1: ((1., 0.), (0., 1.)), 3: ((1., 0.), (0., -1.)), 2: ((0., 1.), (-1., 0.)), 4: ((0., 1.), (1., 0.))}
Y = lambda v: R7 + v * IN
WALLS = {'159': '55', '160': '55', '161': '56', '161A': '56', '163': '58', '163C': '58'}

def before(J):
    """DD: the 12WF27's end back by its end plate and the shim; the corner's channel at MM stops where it stood"""
    for m in J['members']:
        for e, k in (('a', 'left'), ('b', 'right')):
            if (m.get('sched') or {}).get(k) == 'DD': o = m['b' if e == 'a' else 'a']; q = 1 if o[1] > m[e][1] else -1; m[e][1] = round(m[e][1] + q * .75 * IN, 5)

def frame(s, c, code, sheet):
    w = c // 100; u, n = UN[w]; return Fr(s, pt(w, wcol(c), 0.), u, n, code, sheet, f'column {c}')
def ell(f, a0, a1, c0, c1, y, t, leg, why, part, at='c0'):
    """a level leg over the box with its hanging leg along one edge (c0, c1, a0 or a1), `leg` deep"""
    f.flat(a0, a1, c0, c1, y - t * IN, y, part, why)
    h = dict(c0=(a0, a1, c0, c0 + t), c1=(a0, a1, c1 - t, c1), a0=(a0, a0 + t, c0, c1), a1=(a1 - t, a1, c0, c1))[at]; f.flat(*h, y - leg * IN, y - t * IN, part, why)

def seat(s, c):
    d = SEAT.get(str(c), '76'); cor = 0 if str(c) in SEAT else (1 if wcol(c) > 0 else -1)
    if d == '76':
        f = frame(s, c, 'seat 76', '-'); s.src = f'Drawing Book 2, 2-AB2-33 detail 76 at column {c}' + (' (a corner panel\'s column: as the panels\' ASSUMED)' if cor else ''); f.flat(-10.5, 10.5, 13.5, 18.5, Y(-13.5625 - .5), Y(-13.5625), 'seat', 'PL 5 x 1/2 x 1\'-9", its top 1\'-1 9/16" under the floor line, for the wall truss')
        for q in (-1, 1): a = sorted((q * 9.375, q * 12.375)); ell(f, *a, 10.5 if q == cor else 8.5, 18.5, Y(-14.0625), .375, 3, 'L 3 x 3 x 3/8 x 0\'-10" on the column\'s side under it' + (', stopped at the chamfer\'s plate' if q == cor else ''), 'angle', 'a0' if q > 0 else 'a1')
        return
    w_, tA, B, C, D, _ = DET[d]; low = d in ('74', '75'); f = frame(s, c, 'seat ' + d, '-'); s.src = f'Drawing Book 2, 2-AB2-{32 if low else 31} detail {d} at column {c}'
    for q in (-1, 1): a = sorted((q * 9.375, q * 12.375)); ell(f, *a, 5.5, 21.5, Y(-9.25 if low else -7.75), .375, 3, 'L 3 x 3 x 3/8 x 1\'-4" on the column\'s side, 8" past its face', 'angle', 'a0' if q > 0 else 'a1')
    if low: ell(f, -4.5, 4.5, 13.5, 19.5, Y(-C), .625, 4, 'L 6 x 4 x 5/8 x 0\'-9", ' + f'its top {int(C // 12)}\'-{C % 12:g}" under the floor line', 'seat', 'c0'); return
    f.flat(-(D + 1.5), D + 1.5, 13.5, 19., Y(-C - tA), Y(-C), 'seat', f'the seat plate, as thick as plate A, its top {C:g}" under the floor line'); f.flat(-11, 11, 15.5, 15.5 + tA, Y(-C - tA - w_), Y(-C - tA), 'seat', f'plate A {w_:g} x {tA:g} x 1\'-10"')
    for q in (-1, 1):
        a = sorted((q * 9.375, q * 9.875)); f.flat(*a, 7.5, 15.5, Y(-C - tA - B), Y(-C - tA), 'gusset', f'PL 1/2 x 8" x {B:g}" on the column\'s side'); f.flat(*a, 7.5, 18.75, Y(-48), Y(-44), 'gusset', 'PL 1/2 x 4" on the column\'s side for the damping unit\'s plate')
    f.flat(-9.375, 9.375, 13.5, 18.75, Y(-46.5), Y(-46), 'plate', 'PL 1/2 for the damping unit, its top 3\'-10" under the floor line, 2 - 1 3/16" holes at 4 1/2", 3 1/2" off the face')

def beamend(s, m, e, det):
    A = m[e]; w = max((1, 2, 3, 4), key=lambda w: {1: -A[1], 3: A[1], 2: A[0], 4: -A[0]}[w]); al = A[0] if w in (1, 3) else A[1]; k = min(range(1, 60), key=lambda k: abs(wcol(w * 100 + k) - al)); c = w * 100 + k; d = SEAT[str(c)]; C, D, tA = DET[d][3], DET[d][4], DET[d][1]
    assert abs(wcol(c) - al) < .02 and (d in ('70', '71')) == (det in ('159', '160')) and (d in ('72A', '73')) == (det in ('161', '161A')), (m['no'], c, d, det)
    f = frame(s, c, det, f'6-AB2-{WALLS[det]}'); d_, bf, tf, tw = shape(s, m); T = m['top']; low = d in ('74', '75'); cope = det in ('159', '160'); c0 = 14.5 if not low else 14.
    fl = {27: .625, 30: .75, 33: 1.}[round(d_ / 3) * 3] if cope else tf; bot = T - (15 if cope else d_) * IN; gap = (bot - Y(-C)) / IN
    if gap > .03: f.flat(-(D + 1.5), D + 1.5, c0, 19., Y(-C), bot, 'shim', 'the shim between the seat and the beam, its thickness as required')
    th = .75 if low else .375; f.flat(-10.5, 10.5, 13.5, 21.5, T, T + th * IN, 'plate', f'PL 8 x {"3/4" if low else "3/8"} x 1\'-9" on the beam and the two angles at the column\'s sides, 5/16" welds')
    for q in (-1, 1): f.up(q * D, 16.5 if low else 18., Y(-C - (.625 if low else tA)), .75, ((.625 if low else tA) + max(gap, 0) + fl) * IN, '2 - 3/4", hand tight, in the seat\'s 7/8 x 1 slots', False)
    P = [f.p(a, r) for a in ((-2.8, 2.8) if low else (-4.5, 0., 4.5)) for r in ((16.4, 19.) if low else (15.4, 19.2))]; h = 4.5 if low else 3
    s.studs.append(dict(top=round(T + th * IN, 5), d=.75, h=h, pts=[[round(x, 4), round(z, 4)] for x, z in P], src=f'{s.src}; {len(P)} - 3/4" x {"4 1/2" if low else "3"}" headed studs on the top plate'))
    if cope:                                                                                        # v2.13.8: 6-AB2-55, the elevation at the end and section a-a (left out until now)
        wp = {27: 10., 30: 10.5, 33: 12.}[round(d_ / 3) * 3] / 2; f.flat(-wp, wp, 14.5, 15., bot + fl * IN, T - tf * IN, 'endPL', 'PL 1/2" on the web\'s end, between the top flange and the slotted plate')
        for q in (-1, 1): f.flat(*sorted((q * tw / 2, q * (tw / 2 + .3125))), 15., 37., bot + fl * IN, T - tf * IN, 'webPL', 'PL 5/16" each side of the web, over the cut and the slotted plate\'s lap, C.P.')
    if low: return
    s.code = 'WW'; s.src = f'Book 6 6-AB3-25 (detail WW at column {c})'
    for q in (-1, 1): ell(f, *sorted((q * (tw / 2 + (.375 if cope else .25)), q * 13)), 21.5, 24.5, Y(-9.25), .25, 2, 'the deck\'s shelf L 3 x 2 x 1/4 x 1\'-1" each side of the web, on the column\'s side angles', 'angle', 'c0')
    # the damping unit
    y = Y(-45.875); B_ = T - d_ * IN; wd = {27: 16., 30: 13., 33: 11.}[round(d_ / 3) * 3] if cope else 23.; s.code = DAMP[str(c)]; s.src = f'Drawing Book D, D-AB3-3 detail {DAMP[str(c)]} at column {c}; Book 6 6-AB2-{WALLS[det]} (detail {det})'
    ax = 0 if w in (2, 4) else 2; cv = [(min(abs(abs(p[k_][ax]) - W) for k_ in ('lo', 'hi')) / IN, (p['hi'][1] - p['lo'][1])) for p in s.J['conn_parts'] if p['tag'] == f'beam:{m["no"]}:cover' and p['hi'][1] < T and abs((p['lo'][2 - ax] + p['hi'][2 - ax]) / 2 - al) < .1 and p['lo'][ax] * A[ax // 2] > 0]
    r_ = 33.5 + wd; g = [(33.5, y - 2.25 * IN), (44., y - 2.25 * IN)]; cov = min(cv, default=(99, 0))
    if cov[0] <= 33.5: g += [(r_, B_ - cov[1]), (33.5, B_ - cov[1])]
    elif cov[0] < r_: g += [(r_, B_ - cov[1]), (33.5, B_ - cov[1])]
    else: g += [(r_, B_), (33.5, B_)]
    if 33.5 < cov[0] < r_: f.stand(.5625, .625, [(33.5, B_ - cov[1]), (cov[0] - .1, B_ - cov[1]), (cov[0] - .1, B_), (33.5, B_)], 'gusset', 'PL 5/8, up to the flange beside the cover plate')
    f.stand(.5625, .625, g, 'gusset', f'PL 5/8 under the beam, {wd:g}" wide at its flange, beside the unit\'s bar (9/16" off the beam\'s centre so that the unit stands on it: ASSUMED), slotted holes')
    f.stand(0., .5, [(19.25, y - 2 * IN), (43.25, y - 2 * IN), (43.25, y + 2 * IN), (19.25, y + 2 * IN)], 'damper', 'the damping unit type B (DA-2): the bar 4 x 1/2 x 2\'-0"')
    for q in (-1, 1):
        f.stand(q * .375, .25, [(19.25, y - 2 * IN), (32.25, y - 2 * IN), (32.25, y + 2 * IN), (19.25, y + 2 * IN)], 'damper', 'the damping unit (DA-1, 3): the flange of an ST4B6.5 bonded to the bar by a viscoelastic slab 0.05" x 4" x 10"')
        for a_, r0, r1 in ((.5, 19.25, 32.25), (.75, 15.25, 19.25)): f.flat(*sorted((q * a_, q * 4.3)), r0, r1, Y(-46), Y(-45.77), 'damper', 'the damping unit (DA-1): the web of an ST4B6.5, on the column\'s plate')
        f.up(q * 2.25, 17., Y(-46.5), 1., .73 * IN, 'the unit to the column\'s plate, 2 - 1" A490', False)
    for c_ in (36.375, 41.125): f.side(-.25, c_, y, 1.25, 1.125, 'the unit to the beam\'s gusset, 2 - 1 1/4" A490', 'a', 1)

def shelves(s):
    for w in (1, 2, 3, 4):
        for k in range(1, 59):
            c, c2 = w * 100 + k, w * 100 + k + 1; sg = 1 if wcol(c2) > wcol(c) else -1; sp = k % 3 == 1; f = frame(s, c, 'UU' if sp else 'AA', '6-AB3-25' if sp else '6-AB3-12'); q = lambda a, b: sorted((sg * a, sg * b))
            if not sp: ell(f, *q(9.875, 30.125), .75, 3.75, Y(-9.25), .25, 2, f'the deck\'s shelf L 3 x 2 x 1/4 on the spandrel between {c} and {c2}, its top 9 1/4" under the floor line', 'angle', 'c0'); continue
            for a in ((9.375, 12.375), (27.625, 30.625)): f.flat(*q(*a), 3.25, 3.75, Y(-12), Y(-9), 'plate', 'PL 3 x 1/2 x 3 on the column\'s side at the spandrel\'s splice')
            ell(f, *q(10.125, 29.875), 3.75, 6.75, Y(-9.25), .25, 2, f'the deck\'s shelf L 3 x 2 x 1/4 between {c} and {c2}, clear of the spandrel\'s splice', 'angle', 'c0')
    for sx, sz, h in ((-1, -1, 'RR'), (1, 1, 'RR'), (1, -1, 'SS'), (-1, 1, 'SS')):                 # u toward the wall 100 / 300 column (CC's side)
        r = math.sqrt(.5); f = Fr(s, (sx * W, sz * W), (-sx * r, sz * r), (-sx * r, -sz * r), h, '6-AB3-23', 'the chamfer'); d0 = DC / IN + 1.5; why = 'the deck\'s shelf L 3 x 2 x 1/4, its top 9 1/4" under the floor line, '
        def L(a0, a1, c0, w_):
            for c_0, c_1, y0, y1 in ((c0, c0 + 3, -9.5, -9.25), (c0, c0 + .25, -11.25, -9.5)): f.s.flat([f.p(a0, c_0), f.p(a1, c_0), f.p(a1, c_1), f.p(a0, c_1)], Y(y0), Y(y1), 'angle', why + w_)
        if h == 'SS': L(-37, 41, d0, 'on the chamfer\'s spandrel, 3\'-1" and 3\'-5" from its middle')
        else: L(-37, 41, d0 + 6, 'on column 2\'s face, 3\'-1" and 3\'-5" from its middle'); L(-37, -13, d0, 'on the spandrel beside column 2'); L(13, 41, d0, 'on the spandrel beside column 2')

def corners(s):
    for m in s.J['members']:
        for e, k in (('a', 'left'), ('b', 'right')):
            d = (m.get('sched') or {}).get(k)
            if d not in ('CC', 'FF', 'MM', 'DD'): continue
            x, z = m[e]; q = 1. if m['b' if e == 'a' else 'a'][1] > z else -1.; d_, bf, tf, tw = shape(s, m); T = m['top']; f = Fr(s, (x, z), (1., 0.), (0., q), d, {'DD': '6-AB3-8', 'MM': '6-AB3-10'}.get(d, '6-AB3-13 (section a-a)'), '')
            if d == 'DD':                                                                              # c from the 12WF27's end into it
                f.flat(-3.5, 3.5, -.5, 0, T - d_ * IN, T, 'plate', 'PL 1/2 welded on the 12WF27\'s end'); f.flat(-3.5, 3.5, -.75, -.5, T - d_ * IN, T, 'shim', '1/4" shim')
                g = next(o for o in s.J['members'] if o['shape'].startswith('16WF') and o['a'][1] == o['b'][1] and abs(o['a'][1] - z) < .2 and min(o['a'][0], o['b'][0]) < x < max(o['a'][0], o['b'][0])); G = shape(s, g); w0 = -.75 - G[3]
                for sg in (-1, 1): snip(f, sg * 4.15, .5, w0, w0 - (G[1] - G[3]) / 2, g['top'] - (G[0] - G[2]) * IN, g['top'] - G[2] * IN, 'stiffener', 'PL 1/2 on the 16WF36\'s web behind the joint (one each side of the bolts: their place ASSUMED)')
                for a in (-2.5, 2.5):
                    for y in (-11.06, -17.06): f.side(a, w0, Y(y), .875, G[3] + .75, '4 - 7/8", 5" across', 'c', 1)
                s.done.append((m['no'], e, d)); continue
            top = Y(-13.5625); b = m.get('back', 1); L = 4.5 if d != 'MM' else 5.; a0 = .5 if d != 'MM' else .6
            f.flat(-bf / 2 - .4, bf / 2 + .4, a0, L, top, T - d_ * IN, 'plate', 'PL 5/16 between the channel and the ' + ('gusset' if d == 'MM' else 'column\'s seat plate') + ', 1/4" welds')
    ch = [m for m in s.J['members'] if m['shape'] == '4CH7.25']
    for a, b, heel, k in FW.NNB:                                                                       # NN: the channel on x01's line over the two angles that pass under it
        u = unit(a, b); nn = (-u[1], u[0]); sg = 1 if (heel[0] - a[0]) * nn[0] + (heel[1] - a[1]) * nn[1] > 0 else -1; o = (a[0] + nn[0] * sg * (FW.HEEL - FW.LEG / 2 - .2 * IN), a[1] + nn[1] * sg * (FW.HEEL - FW.LEG / 2 - .2 * IN))
        m = max((m for m in ch if m['a'][0] * b[0] > 0 and m['a'][1] * b[1] > 0), key=lambda m: abs(m['a'][0])); d_, bf, tf, tw = shape(s, m); x = m['a'][0] - m.get('back', 1) * tw / 2 * IN; t = (x - o[0]) / u[0]; z = o[1] + u[1] * t; f = Fr(s, (x, z), (1., 0.), (0., 1.), 'NN', '6-AB3-10')
        f.up(0, 0, m['top'] - (d_ - tf) * IN, .75, (tf + 5 / 16) * IN, '1 - 3/4" where the channel crosses the truss angle', True)

def bridging(s, BR, mem):
    g = 3 / 8
    for ax, i, j, at, mark, txt in BR:
        A, B_ = mem[f'f{i}'], mem[f'f{j}']; en = sorted((A, B_), key=lambda o: o['a'][0]); top = A['top']; sh = [shape(s, o) for o in en]; bot = [o['top'] - q[0] * IN for o, q in zip(en, sh)]; X = [o['a'][0] for o in en]; k = 1 if at < 0 else -1
        tc = top - 1.5 * IN; lo = [b + 3.5 * IN - .625 * IN for b in bot]; wp = ((X[0] + X[1]) / 2, tc - .625 * IN)
        f = Fr(s, (0., at), (1., 0.), (0., float(k)), 'X', '6-AB3-33', f'{i} - {j}'); put = lambda pts, c0, t, why: f.s.upright((0., at + k * (c0 + t / 2) * IN), (1., 0.), pts, t * IN, 'plate', why); strips = []
        for x, (d, bf, tf, tw), b, q, o in zip(X, sh, bot, (1, -1), en):
            w0 = x + q * tw / 2 * IN; P = lambda a, y: (w0 + q * a * IN, y); cut = lambda *v: [P(*p) for p in v]; bx = 2.5 - tw / 2
            s.code = 'X'; put(cut((0, top - 7.25 * IN), (4., top - 7.25 * IN), (4., top - tf * IN), (0, top - tf * IN)), -1.5 * g, g, 'PL 3/8 on the beam\'s web and top flange'); put(cut((.5, top - 7 * IN), (4., top - 7 * IN), (8., top - 4.5 * IN), (8., top - 1.375 * IN), (.5, top - 1.375 * IN)), -.5 * g, g, 'PL 3/8 on the upper chord, 3/16" welds 4" long')
            for y in (-2.75, -5.7): f.side((w0 - 0) / IN + q * bx, -1.5 * g, top + y * IN, .75, 2 * g, '2 - 3/4" A325', 'c', 1)
            s.code = 'Y'; bb = b + tf * IN; h = b + 9 * IN; put(cut((0, bb), (4., bb), (4., h), (0, h)), -1.5 * g, g, 'PL 3/8 on the beam\'s web and bottom flange')
            s0 = (x + q * 2.5 * IN, b + 3.5 * IN); u = unit(s0, wp); L = math.dist(s0, wp); nr = (-u[1], u[0]) if u[0] > 0 else (u[1], -u[0]); st = lambda t, r: (s0[0] + u[0] * t * IN + nr[0] * r * IN, s0[1] + u[1] * t * IN + nr[1] * r * IN)
            put(hull(cut((.5, bb + .5 * IN), (9.5, bb + .5 * IN), (.5, h)) + [st(8.75, .9), st(8.75, -1.6), (st(4., 1.)[0], h)]), -.5 * g, g, 'PL 3/8 with the lower chord and the diagonal welded to it')
            for y in (3.5, 6.5): f.side(w0 / IN + q * bx, -1.5 * g, b + y * IN, .75, 2 * g, '2 - 3/4" A325', 'c', 1)
            LL = L / IN; strips += [st(LL - 4.5, .9), st(LL - 4.5, -1.6), st(LL - 8.75, .9), st(LL - 8.75, -1.6)]
        s.code = 'Z'; Zp = hull(strips + [(wp[0] + q * 7.5 * IN, tc - r * IN) for q in (-1, 1) for r in (.1, 1.9)])
        for q in (1., -1.): put(clip(Zp, (q, 0.), q * wp[0]), -.5 * g, g, 'PL 1\'-3" long under the upper chord\'s middle, the diagonals welded to it (1/4" on the sheet, drawn 3/8" as the lower plates so that the angles lie flat)')

def add(s, BR, mem, nnb):
    FW.NNB[:] = nnb
    s.studs = []; s.done = []; J = s.J
    for q in J['skew']['flats']:
        if q['tag'].startswith('walltruss') or q['tag'].startswith('conn:') and q['src'].startswith('SA-15'): o, u = q['o'], q['u']; s.W.add([(o[0] + u[0] * a - u[1] * b, o[1] + u[1] * a + u[0] * b) for a, b in q['pts']], q['e0'], q['e1'], 'truss')
    for w in (1, 2, 3, 4):
        for k in range(1, 60):
            v = wcol(w * 100 + k); P = [pt(w, v + a * IN, c * IN) for a, c in ((-9.375, -7), (9.375, -7), (9.375, 13.5), (-9.375, 13.5))]; s.W.add(P, 370., 395., 'wallcol')
        P = [pt(w, a, c * IN) for a, c in ((-96.6, -.75), (96.6, -.75), (96.6, .75), (-96.6, .75))]; s.W.add(P, 383.67, 391.16, 'spandrel')
        for k in range(1, 60): seat(s, w * 100 + k)
    for m in J['members']:
        for e, k in (('a', 'left'), ('b', 'right')):
            d = (m.get('sched') or {}).get(k)
            if d in WALLS: beamend(s, m, e, d)
    shelves(s); corners(s); bridging(s, BR, mem); return s.done
