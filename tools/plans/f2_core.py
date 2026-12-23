"""Floor 2's joints inside the core and of its trusses (Book 6 6-AB1: 205H, 208G, 282D, 287H, 294C, 307G, 335F, 337C, 338F, 375A - 380B, 798, 799; 6-AB5-6 - 16), v2.10.2:
called by f2_joints.add with its Joints (s).  Read on the sheets: docs/readings/f2_details.md, docs/readings/core_trusses.md.

Fr is a joint's own frame, in inches: a along the beam or the column's face, c square to it (away from the column, or toward it, as each joint says), y an elevation in feet."""
import math
import f2_outer as F
import f2_trusses
from f2_outer import IN, apart, clip, box4
from place import CB, CORE_P, piece
from connections import gage
from f2_edge import member


class Fr:
    def __init__(f, s, o, u, n, code, sheet, at=''):
        f.s, f.o, f.u, f.n = s, o, u, n; s.code, s.wp = code, o; s.src = f'Book 6 {sheet} (detail {code}{" at " + at if at else ""})'; s.n['nodes'] += 1
    def p(f, a, c): return (f.o[0] + (f.u[0] * a + f.n[0] * c) * IN, f.o[1] + (f.u[1] * a + f.n[1] * c) * IN)
    def ac(f, x, z): x -= f.o[0]; z -= f.o[1]; return ((x * f.u[0] + z * f.u[1]) / IN, (x * f.n[0] + z * f.n[1]) / IN)
    def box(f, a0, a1, c0, c1): (x0, z0), (x1, z1) = f.p(a0, c0), f.p(a1, c1); return box4(min(x0, x1), min(z0, z1), max(x0, x1), max(z0, z1))
    def flat(f, a0, a1, c0, c1, y0, y1, part, why): f.s.flat(f.box(a0, a1, c0, c1), y0, y1, part, why)
    def cut(f, P, y0, y1, part, why, names=('col',), least=.03):
        """an outline (or a box a0, a1, c0, c1) cut round what stands in it; the pieces laid"""
        from f2_joints import minus, area
        ps = [f.box(*P) if not isinstance(P[0], tuple) else [f.p(*q) for q in P]]
        for it in list(f.s.W.hits(ps[0], y0, y1)):
            if it[3].startswith(names): ps = [r for Q in ps for r in (minus(Q, it[0]) if apart(Q, it[0]) < -2e-4 else [Q])]
        ps = [Q for Q in ps if area(Q) > least]
        for Q in ps: f.s.flat(Q, y0, y1, part, why)
        return ps
    def up(f, a, c, y, d, grip, why, down=True): x, z = f.p(a, c); f.s.bolt((x, y, z), (0, -1 if down else 1, 0), (f.u[0], 0, f.u[1]), grip, d, why)
    def side(f, a, c, y, d, grip, why, ax='c', sg=1):
        """a level bolt from its head's face at (a, c) along +-c or +-a"""
        x, z = f.p(a, c); v = f.n if ax == 'c' else f.u; f.s.bolt((x, y, z), (sg * v[0], 0, sg * v[1]), (0, 1, 0), grip * IN, d, why)
    def stand(f, a0, t, pts, part, why):
        """an upright plate square to the face, t thick round a0: its outline (c, El)"""
        f.s.upright(f.p(a0, 0), f.n, [(c * IN, y) for c, y in pts], t * IN, part, why)


# the members a joint is made of, by floor (Floors 3 - 6 set their own: f3_6_core.py)
N = {}; N2 = dict(girders=tuple(range(1909, 1921)), side=(1858, 3014, 1938, 1859), row=(1921, 1927), rows=tuple(range(1921, 1933)), across=1895, at702=(1904, 1905, 1907, 1908), at706=(1879, 1907), at703=(1876, 1905), opp=(1867, 3033),
     c294='294C', c337='337C', c282='282D', c307='307G', c335='335F', c377='377B', web377=.375, st377=.625)
N.update(N2)
def shape(s, m): q = s.J['shapes'][m['shape']]; return q['d'], q['bf'], q['tf'], q['tw']
def plates(c): p = piece(CORE_P[c], F.TYP - .5); return p['B'] / 2, p['T2'], min(p.get('W1') or 99, p['B'] - 2 * p['T2'])


def core(s, nodes):
    T = F.TYP; M = s.J['members']; done = set()
    det = lambda m, e: (m.get('sched') or {}).get('left' if e == 'a' else 'right')
    ends = [(m, e, det(m, e)) for m in M for e in 'ab']
    for m, e, d in ends:
        if d in ('798', '799') and e == 'a': strut(s, m, d, T)
        if d == '376A': chan_end(s, m, e, T)
        if d == '377B' and m['shape'] == '16WF96': tie377(s, m, e, T)
        if d in ('380B', '818A'): boxend(s, m, e, d, T)
        if d in ('378B', '815B') and m['no'] is None and e == 'a': spl18(s, m, d, T)
        if d == '338F': past338(s, m, e, T)
    for m in M:
        if m['shape'] == 'BX16x5.5t':
            for e in 'ab':
                if det(m, e) == '375A': box375(s, m, e, T)
        if m['shape'] == 'BX18x4': box294(s, m, 'b', T)
    corner337(s, T); corner282(s, T)
    low = lambda nm, p: min(it[1] for it in s.W.near([(p[0] - .5, p[1] - .5), (p[0] + .5, p[1] - .5), (p[0] + .5, p[1] + .5), (p[0] - .5, p[1] + .5)], T - 3, T) if it[3] == nm)
    # the beams that end on a column with the 800 line's two beside them (287H), and 704's row (208G): f2_joints' own nodes
    for no, col, x in ((1888, '802', 0), (1891, '803', 0), (1895, '804', 0), (1900, '805', 0), (1901, '806', 0)):
        m = member(s, no); e = min('ab', key=lambda k: abs(m[k][1] - CB[col]['z'])); c = CB[col]; zf = c['z'] + c['sz'] / 2; X = m[e][0]; wp = (X, member(s, 1885)['a'][1]); hw = c['sx'] / 2; h = min(hw, 8 * IN)
        as_ = [s.core_arm(o, k, '287H', wp) for o in M for k in 'ab' if o['no'] in (1885, 1887, 1889, 1893, 1898, 1899) and abs(o[k][0] - X) < .3]
        s.node('287H', wp, as_, s.core_thru(wp), None, dict(book='6-AB1', sheet='94.2, 94.3', t=.75, b=.875, thru=(6, .75, 3.), arms=[('*', (4, .75, 3.), ('L', 3, 1., .3125, 8.5), {})], extra=[(max(X - h, c['x'] - hw), zf), (min(X + h, c['x'] + hw), zf)]))
        s.src = f'Book 6 6-AB1-94.2, 94.3 (detail 287H at {col})'; b = low('287H gusset', wp); s.flat(box4(X - .4375 * IN, zf - 1.5 * IN if abs(X - c['x']) < plates(col)[2] / 2 * IN - .5 * IN else zf, X + .4375 * IN, zf + 8 * IN), b - 14 * IN, b, 'stiffener', 'PL P 8 x 7/8 (A 1\'-2") under PL Q')
    m = member(s, 1890); c = CB['704']; wp = (member(s, 1867)['a'][0], m['a'][1]); xf = m['a'][0]; h = c['sz'] / 2
    s.node('208G', wp, [s.core_arm(member(s, 1867), 'a', '208G', wp), s.core_arm(member(s, 1877), 'b', '208G', wp)], s.core_thru(wp), None, dict(book='6-AB1', sheet='13.2, 13.4', t=.5, b=.5, thru=(6, .75, 3.), arms=[('*', (6, .75, 3.), ('L', 3, .75, .3125, 8.5), {})], extra=[(xf, c['z'] - h), (xf, c['z'] + h)]))
    s.src = 'Book 6 6-AB1-13.2, 13.4 (detail 208G at 704)'; b = low('208G gusset', wp); xf = max(xf, c['x'] + c['sx'] / 2); s.flat(box4(xf, wp[1] - .25 * IN, xf + 6 * IN, wp[1] + .25 * IN), b - 1., b, 'stiffener', 'PL P 6 x 1/2 x 1\'-0" under PL Q')
    # the 600 and 900 lines past the columns
    for col, code in (('602', '205H'), ('607', '205H'), ('604', '335F'), ('605', '205H'), ('902', '205H'), ('907', '205H'), ('904', '335F'), ('905', '307G')): past205(s, col, code, T)
    for no, e, by in ((1867, 'b', 1923), (3033, 'a', 1929), (1895, 'a', 1930)): framed(s, no, e, T, '335F' if no != 1895 else '307G', *((2, .75, 5.5) if no != 1895 else (3, .75, 9.)))
    for no in (3001, 3012):
        for e in 'ab': framed(s, no, e, T, '377B', 4, .75, 11.5)
    for no, e in ((3021, 'a'), (3023, 'b')):                                                        # 174A: the 18WF45 and the 6 x 4 tube on the two sides of one web, 3 bolts a side through both
        m = member(s, no); A = m[e]; g = min((o for o in M if o['no'] in (1870, 1865)), key=lambda o: abs(o['a'][0] - A[0]) + abs(min(o['a'][1], o['b'][1]) + 23.5) * 9); wp = (g['a'][0], A[1]); th = s.core_thru(wp); q = -1. if A[0] < 0 else 1.
        s.code, s.wp = '174A', wp; s.src = 'Book 6 6-AB2-76 (detail 174A)'; s.n['nodes'] += 1; xw = wp[0] + q * th.tw / 2; ys = [331.25 - v * IN for v in (8.5, 5.5, 2.5)]; w = 'L P 4 x 3 1/2 x 3/8 on the tube\'s side, welded'; bx = lambda a0, a1, c0, c1: box4(min(xw + q * a0 * IN, xw + q * a1 * IN), wp[1] + min(c0, c1) * IN, max(xw + q * a0 * IN, xw + q * a1 * IN), wp[1] + max(c0, c1) * IN)
        for sd in (-1, 1): s.flat(bx(0, .375, sd * 2, sd * 5.5), 331.25 - 10 * IN, 331.25 - 1 * IN, 'angle', w); s.flat(bx(.375, 4, sd * 2, sd * 2.375), 331.25 - 10 * IN, 331.25 - 1 * IN, 'angle', w); s.webb.append(dict(th=th.no, wp=wp, v=(0., float(sd)), at=[sd * wp[1] + 4 * IN], nn=(q, 0.), c0=q * xw, t=.375 * IN, tt=th.tw, d=.75, ys=ys, why='the tube\'s and the beam\'s angles on the two sides of the web, K 3 - 3/4" @ 3" ea. leg', code='174A', src=s.src))
        a = s.core_arm(m, e, '174A', wp); s.web(a, ('L', 3, .75, .375, 9., dict(leg=6)), th.B + th.tf, th.T - th.tf, th, 3)


def framed(s, no, e, T, code, n, d, L):
    """a beam's web on two angles in the web of the one it meets"""
    m = no if isinstance(no, dict) else member(s, no); no = m['no']; A = m[e]; ax = 0 if abs(m['a'][0] - m['b'][0]) > 1 else 1; g = min((o for o in s.J['members'] if not o.get('kind') and (abs(o['a'][0] - o['b'][0]) > 1) == (ax == 1) and min(o['a'][1 - ax], o['b'][1 - ax]) - .1 < A[1 - ax] < max(o['a'][1 - ax], o['b'][1 - ax]) + .1), key=lambda o: abs(o['a'][ax] - A[ax]))
    wp = (g['a'][0], A[1]) if ax == 0 else (A[0], g['a'][1]); th = s.core_thru(wp)
    s.code, s.wp = code, wp; s.src = {'335E': 'Book 6 6-AB1-142 (detail 335E: "std. conn. 26.5 K")', '307F': 'Book 6 6-AB1-114.1, 114.2 (detail 307F, angles V, N 3 - 3/4")', '307H': 'Book 6 6-AB1-114.2, 114.3 (detail 307H, angles V, N 3 - 1")', '377A': 'Book 6 6-AB1-184 (detail 377A)', '335F': 'Book 6 6-AB1-142 (detail 335F: "std. conn. 26.5 K")', '307G': 'Book 6 6-AB1-114.1, 114.2 (detail 307G, angles V, N 3 - 3/4")', '377B': 'Book 6 6-AB1-184.1 (detail 377B)'}[code]
    if no in N['opp']:                                                                         # 1858 / 1938 stand across: their two bolts go through both beams' angles
        q = -1. if wp[1] < 0 else 1.; bs = [b for b in s.J['bolts'] if b['ax'] == 2 and abs(b['p'][0] - wp[0]) < .7 and abs((b['c0'] + b['c1']) / 2 - wp[1]) < .12 and N.get('side_code', '235B') in (b.get('src') or '')]
        s.J['bolts'][:] = [b for b in s.J['bolts'] if b not in bs]
        for cell in s.W.g.values(): cell[:] = [it for it in cell if not (it[3] == 'bolt' and any(abs((it[4][0] + it[4][2]) / 2 - b['p'][0]) < .02 and abs((it[1] + it[2]) / 2 - b['p'][1]) < .02 and it[4][1] < wp[1] < it[4][3] for b in bs))]
        if bs: s.webb.append(dict(th=th.no, wp=wp, v=(1., 0.), at=[bs[0]['p'][0]], nn=(0., q), c0=q * wp[1] + th.tw / 2, t=.3125 * IN, tt=th.tw, d=.75, ys=sorted(b['p'][1] for b in bs), why=f'{N.get("side_code", "235B")}\'s angle to the girder\'s web, 2 - 3/4", through the angles of the beam across', code=N.get('side_code', '235B'), src=bs[0]['src']))
    a = s.core_arm(m, e, code, wp); s.web(a, ('L', n, d, .3125, L), th.B + th.tf, th.T - th.tf, th, 3)


def strut(s, m, d, T):
    """a strut 12[20.7 between the edge girder and the channel, on a stiffener at each end"""
    g = min((o for o in s.J['members'] if o['no'] in N['girders']), key=lambda o: abs(o['a'][1] - m['a'][1]) + max(0, min(o['a'][0], o['b'][0]) - m['a'][0], m['a'][0] - max(o['a'][0], o['b'][0]))); ch = min((o for o in s.J['members'] if o['shape'] == '15CH40.0'), key=lambda o: abs(o['a'][1] - m['a'][1]) + max(0, min(o['a'][0], o['b'][0]) - m['a'][0], m['a'][0] - max(o['a'][0], o['b'][0])))
    zg = g['a'][1]; q = 1 if ch['a'][1] > zg else -1; dp, bf, tf, tw = shape(s, m); bk = m.get('back', 1); x = m['a'][0] + bk * bf / 2 * IN; f = Fr(s, (x, zg), (float(bk), 0.), (0., float(q)), d, '6-AB1-305'); top = m['top']; mid = top - 6 * IN; box = g.get('kind') == 'box'; gd, gb, gt, gw = shape(s, g); cd, cb, ct, cw = shape(s, ch)
    back = (ch['a'][1] - zg) * q * 12 + cb / 2                                                     # the channel's back
    for e in 'ab':                                                                                  # the strut stops 1/2" short of the web at each end, as drawn
        near = abs(m[e][1] - zg) < 1.; m[e][1] = round(zg + q * ((gb / 2 if box else gw / 2) + .5 if near else back - cw - .5) * IN, 5)
    for c0, c1, y0, y1, cb_, w in (((4., 7., mid - 6 * IN, mid + 6 * IN, 5.75, 'on the box\'s side') if box else (gw / 2, gb / 2, T - (gd - gt) * IN, T - gt * IN, 2.5, 'in the girder')), (back - cb + .1, back - cw, T - (cd - ct) * IN, T - ct * IN, back - 2.25, 'in the channel')):
        f.flat(0, .375, c0, c1, y0, y1, 'stiffener', f'stiffener PL 3/8" {w}')
        for i in (-3, 0, 3): f.side(.375, cb_, mid + i * IN, .75, .375 + tw, 'the strut, 3 - 3/4" @ 3" each end', 'a', -1)


def box375(s, m, e, T):
    """the 16 x 5 1/2 box on a 500 or 1000 column between the ends of two 15[40, each with one flange line of 4 bolts under a plate that spans the box"""
    c = CB[m['ends'][e]['id']]; q = 1 if m['b' if e == 'a' else 'a'][1] > m[e][1] else -1; f = Fr(s, (m[e][0], c['z'] + q * c['sz'] / 2), (1., 0.), (0., float(q)), '375A', '6-AB1-182', c['id']); hw, t2, w1 = plates(c['id'])
    ch = min((o for o in s.J['members'] if o['shape'] == '15CH40.0'), key=lambda o: min(math.dist(o[k], m[e]) for k in 'ab')); cd, cb, ct, cw = shape(s, ch); mid = f.ac(*ch['a'])[1]; toe, back = mid - cb / 2, mid + cb / 2; dy = T - 15 * IN; by = T - 16 * IN; rb = back - 2.
    for sg in (-1, 1):
        a = lambda v0, v1: tuple(sorted((sg * v0, sg * v1))); w = 'L 4 x 3 1/2 x 3/8 x 1\'-0", welded to the box, on the channel\'s back, 4 - 3/4" @ 3"'; ym = T - 7.5 * IN
        f.flat(*a(2.75, 6.75), back, back + .375, ym - .5, ym + .5, 'angle', w); f.flat(*a(2.75, 3.125), back + .375, back + 3.5, ym - .5, ym + .5, 'angle', w)
        for i in range(4): f.side(sg * 5.3, back + .375, ym + (i - 1.5) * 3 * IN, .75, .375 + cw, w, 'c', -1)
        f.flat(*a(3.25, 15.3), toe, back, by, dy, 'filler', 'filler PL 1" under the channel (15" deep beside the 16" box; ASSUMED)')
        w = 'PL 1/2 x 4" on the column, 2 - 3/4" erection bolts in the box\'s side'; f.flat(*a(2.75, 3.25), -1.5, min(2.4, toe - .1), T - 13.5 * IN, T - 2.5 * IN, 'plate', w)
        for y in (-4., 4.): f.side(sg * 3.25, .6, T + (y - 8) * IN, .75, 1.25, w, 'a', -sg)
    f.flat(-15.3, 15.3, toe - .1, back + .2, T, T + .625 * IN, 'gusset', 'PL 5/8" over both channels and the box'); f.flat(-15.3, 15.3, 2.6, back + .2, by - .625 * IN, by, 'gusset', 'PL 5/8" under both channels and the box')
    for sg in (-1, 1):
        for i in range(4):
            f.up(sg * (4.75 + 3 * i), rb, T + .625 * IN, .75, (.625 + ct) * IN, 'the channel\'s flange, 4 - 3/4" @ 3" ea. flange'); f.up(sg * (4.75 + 3 * i), rb, by - .625 * IN, .75, (1.625 + ct) * IN, 'the channel\'s flange, 4 - 3/4" @ 3" ea. flange', False)
    h = min(6., w1 / 2 - .1 - abs(c['x'] - m[e][0]) * 12); w = 'seat L 8 x 4 x 7/8 x 1\'-0" under the box'; f.flat(-h, h, -1.5, 2.5, by - .875 * IN, by, 'seat', w); f.flat(-h, h, -1.5, -.625, by - 8 * IN, by - .875 * IN, 'seat', w)


def chan_end(s, m, e, T):
    """376A: a channel's end across a column's face"""
    A = m[e]; col = min(CB, key=lambda k: math.dist((CB[k]['x'], CB[k]['z']), A) if k in CORE_P else 99); c = CB[col]; o = m['b' if e == 'a' else 'a']; sg = 1 if o[0] > A[0] else -1; q = 1 if A[1] > c['z'] else -1
    f = Fr(s, (c['x'], c['z'] + q * c['sz'] / 2), (float(sg), 0.), (0., float(q)), '376A', '6-AB1-183', col); hw, t2, w1 = plates(col); cd, cb, ct, cw = shape(s, m); a0, mid = f.ac(*A); toe, back = mid - cb / 2, mid + cb / 2; st = hw - t2 / 2; r = back - 2.; w = '6 - 3/4" ea. flange'
    p = min(3., (st - 3 - a0 - 1.5) / 3); al = [st + 6, st + 3] + [st - 3 - i * p for i in range(4)]
    for y0, y1, dn in ((T, T + .625 * IN, True), (T - (cd + .625) * IN, T - cd * IN, False)):
        f.flat(a0, st + 7.6, 0, back + .2, y0, y1, 'gusset', f'PL 5/8" {"over" if dn else "under"} the channel, C.P. to the column')
        for a in al: f.up(a, r, y1 if dn else y0, .75, (.625 + ct) * IN, w, dn)
    b = T - (cd + .625) * IN; f.stand(st, .625, [(0, b), (back, b), (1, b - 14 * IN), (0, b - 14 * IN)], 'stiffener', 'PL 5/8" x 1\'-2", tapered to 1", under the lower plate'); f.flat(st - .1875, st + .1875, toe, back - cw, T - (cd - ct) * IN, T - ct * IN, 'stiffener', 'PL 3/8" in the channel')


def tie377(s, m, e, T):
    """504 / 505 and 1004 / 1005: the 16WF96 between the columns, and the 18WF45 beside each on its own shelf"""
    col = m['ends'][e]['id']; c = CB[col]; sg = 1 if m['b' if e == 'a' else 'a'][0] > m[e][0] else -1; q = 1 if m[e][1] < 0 else -1; f = Fr(s, tuple(m[e]), (float(sg), 0.), (0., float(q)), N['c377'], '6-AB1-184.1' if N['c377'] == '377B' else '6-AB1-184', col); dp, bf, tf, tw = shape(s, m); B = T - dp * IN
    for y0, y1, dn in ((T, T + .875 * IN, True), (B - .875 * IN, B, False)):
        f.flat(0, 22.75, -6, 6, y0, y1, 'gusset', f'PL 7/8 x 1\'-0" {"over" if dn else "under"} the 16WF96, C.P. to the column')
        for i in range(7):
            for sd in (-1, 1): f.up(3 + 3 * i, sd * (4.25 if i % 2 == 0 else 2.75), y1 if dn else y0, 1.125, (.875 + tf) * IN, '14 - 1 1/8" @ 3" ea. flange', dn)
    y = T - dp / 2 * IN; f.flat(0, 7.2, tw / 2, tw / 2 + N['web377'], y - .5, y + .5, 'plate', f'PL {"3/8" if N["web377"] == .375 else "5/8"}" on the web, C.P. to the column, 8 - 1"')
    for a in (2.4, 5.4):
        for i in range(4): f.side(a, tw / 2 + N['web377'], y + (i - 1.5) * 3 * IN, 1., tw + N['web377'], 'the web, 8 - 1"', 'c', -1)
    o = min((o for o in s.J['members'] if o['no'] in N['side']), key=lambda o: min(math.dist(o[k], m[e]) for k in 'ab')); k = min('ab', key=lambda k: math.dist(o[k], m[e])); dp, bf, tf, tw = shape(s, o); ax, c0 = f.ac(*o[k]); B = T - dp * IN; ce = (c['z'] + q * c['sz'] / 2 - m[e][1]) * q * 12
    for y0, y1, dn in ((T, T + .625 * IN, True), (B - .625 * IN, B, False)):
        f.cut((0, ax + bf / 2, c0 + .05, ce), y0, y1, 'gusset', f'PL 5/8" {"over" if dn else "under"} {o["no"]}, C.P. to the column')
        for v in (-1.75, 1.75):
            for cc in (ce - 1.75, ce - 7.25, ce - 10.25): f.up(ax + v, cc, y1 if dn else y0, .75, (.625 + tf) * IN, f'{o["no"]}\'s flange, 6 - 3/4" ea. flange', dn)
    f.flat(0, 9, ce - 4.5 - .3125, ce - 4.5 + .3125, B - 10.625 * IN, B - .625 * IN, 'stiffener', 'PL 5/8 x 9 x 10" under the lower shelf')


def spl18(s, m, d, T):
    """378B / 815B: the 18 x 8 I's spliced a little off the column to the stub welded to it"""
    e = next(k for k in 'ab' if m['ends'][k]['to'] == 'splice' or 'splice' in (m['ends'][k].get('what') or '')); sg = 1 if m[e][0] > m['a' if e == 'b' else 'b'][0] else -1; x = m[e][0] + sg * .125 * IN; dp, bf, tf, tw = shape(s, m); big = d[0] == '8'; D = 1.125 if big else 1.
    f = Fr(s, (x, m[e][1]), (1., 0.), (0., 1.), d, ('6-AB5-13, 13.1' if d[:3] == '815' else '6-AB5-12, 13.1') if big else '6-AB1-185'); hw_ = min(1.5 * (2.85 if big else 3.) + 1.6, dp / 2 - tf - 1.06); fa = (1.75, 4.75, 7.75) if big else (1.5, 4.5, 7.5); wa = (3.5, 6.5) if big else (3., 6.); rp = min(2.85 if big else 3., (hw_ - (1.5 if big else 1.2)) / 1.5); L = fa[-1] + 1.75; Lw = wa[-1] + 1.7; n = f'{D:g}"'.replace('1.125', '1 1/8'); B = T - dp * IN
    for y0, y1, i0, dn in ((T, T + .75 * IN, T - (tf + 1) * IN, True), (B - .75 * IN, B, B + tf * IN, False)):
        f.flat(-L, L, -bf / 2, bf / 2, y0, y1, 'splice', 'PL 3/4" outside the flange')
        for c0, c1 in ((-bf / 2, -.75), (.75, bf / 2)): f.flat(-L, L, c0, c1, i0, i0 + 1 * IN, 'splice', 'PL 1" inside the flange')
        for a in fa:
            for q in (-1, 1):
                for c in (-2.75, 2.75): f.up(q * a, c, y1 if dn else y0, D, (1.75 + tf) * IN, f'12 - {n} ea. flange', dn)
    y = T - dp / 2 * IN
    for q in (-1, 1): f.flat(-Lw, Lw, *sorted((q * tw / 2, q * (tw / 2 + .5))), y - hw_ * IN, y + hw_ * IN, 'splice', 'PL 1/2" ea. side of the web')
    for a in wa:
        for q in (-1, 1):
            for i in range(4): f.side(q * a, tw / 2 + .5, y + (i - 1.5) * rp * IN, D, tw + 1, f'the web, 16 - {n}', 'c', -1)


def boxend(s, m, e, d, T):
    """the 18 x 8 box between two plates on the column (380B; 818A, whose plates take the brace too: truss())"""
    A = m[e]; col = min((k for k in CORE_P), key=lambda k: math.dist((CB[k]['x'], CB[k]['z']), A)); c = CB[col]; sg = 1 if m['b' if e == 'a' else 'a'][0] > A[0] else -1; dp, bf, tf, tw = shape(s, m); y = T - dp / 2 * IN; B = T - dp * IN; h = bf / 2
    f = Fr(s, (c['x'] + sg * c['sx'] / 2, A[1]), (float(sg), 0.), (0., 1.), d, '6-AB1-187' if d == '380B' else '6-AB5-16', col); a0 = f.ac(*A)[0]; t, L, y0, y1, al = (1.5, a0 + 12, y - 11 * IN, y + 11 * IN, [a0 + v for v in (1.5, 4.5, 7.5, 10.5)]) if d == '380B' else (.5, 14.7, y - 1., y + 33 * IN, [3.6, 6.6, 9.6, 12.6])
    for q in (-1, 1):
        f.flat(0, L, *sorted((q * h, q * (h + t))), y0, y1, 'gusset', f'PL {"1 1/2" if t > 1 else "1/2"} x {"1 10" if d == "380B" else "3 9"}" beside the box, C.P. to the column'.replace('1 10"', '1\'-10"').replace('3 9"', '3\'-9"'))
        for a in al:
            for i in range(4): f.side(a, q * (h + t), y + (i - 1.5) * 3 * IN, 1., t + tw, 'the box\'s side, 16 - 1" @ 3" ea. side', 'c', -q)
    if d == '380B': b = 17 - c['sx'] * 6; f.flat(b, b + .75, -h, h, y0, y1, 'plate', 'PL 3/4" between the two')
    p0 = a0 if d == '380B' else 0; f.flat(p0, L, -h, h, B - .5 * IN, B, 'plate', 'PL 1/2" under the box, 8 - 1"')
    for a in al:
        for r in (-1.5, 1.5): f.up(a, r, B - .5 * IN, 1., (.5 + tf) * IN, 'the box\'s lower plate, 8 - 1"', False)
    f.flat(p0, L, -h, h, T, T + .5 * IN, 'plate', 'PL 1/2" on the box, welded'); s.flat([f.p(*q) for q in ((L, -h), (L, h), (L + 11, 1), (L + 11, -1))], T, T + .5 * IN, 'plate', 'PL 1/2" on the box, tapered over 11" to 2"')


def past205(s, col, code, T):
    """a beam past a column's end between two plates, 12 - 1" in each (205H; 335F the same; 307G's upper plate reaches on to the beam across)"""
    c = CB[col]; q = 1 if c['z'] < 0 else -1; z = member(s, N['row'][0 if q > 0 else 1])['a'][1]; f = Fr(s, (c['x'], z), (1., 0.), (0., float(-q)), code, {'205': '6-AB1-9.3, 9.4', '335': '6-AB1-142, as 205H, 6-AB1-9.3, 9.4', '307': '6-AB1-114.1, 114.2'}[code[:3]], col); hw, t2, w1 = plates(col)
    m = next(o for o in s.J['members'] if o['no'] in N['rows'] and abs(o['a'][1] - z) < .1 and min(o['a'][0], o['b'][0]) < c['x'] < max(o['a'][0], o['b'][0])); dp, bf, tf, tw = shape(s, m); B = T - dp * IN; cf = abs(c['z'] - z) * 12 - c['sz'] * 6; g = gage(bf) / 2
    lim = [-10.1, 10.1]                                                                            # what stands beside: 235B's plates of the beam next to the column
    for o in s.J['members']:
        if o['no'] in N['side']:
            for k in 'ab':
                a, cc = f.ac(*o[k])
                if abs(cc) < 2 and abs(a) < 15: lim = [lim[0], min(lim[1], a - 3.95)] if a > 0 else [max(lim[0], a + 3.95), lim[1]]
    p = min(3.375, (lim[1] - lim[0] - 3.) / 5); mid = (lim[0] + lim[1]) / 2; al = [mid + (i - 2.5) * p for i in range(6)]; A0, A1 = max(lim[0], al[0] - 1.65), min(lim[1], al[-1] + 1.65); why = ('' if p > 3.37 else f' (their spacing {p:.2f}", beside 235B\'s plates; the sheet 3 3/8")')
    for y0, y1, dn in ((T, T + 1 * IN, True), (B - 1 * IN, B, False)):
        P = [(A0, -bf / 2), (A1, -bf / 2), (A1, bf / 2 - 1), (min(A1, hw), cf), (max(A0, -hw), cf), (A0, bf / 2 - 1)]; f.cut(P, y0, y1, 'gusset', f'PL {"R" if dn else "Q"} 1" {"over" if dn else "under"} the beam, C.P. to the column', names=('col', 'part'))
        for a in al:
            for r in (-g, g): f.up(a, r, y1 if dn else y0, 1., (1 + tf) * IN, f'12 - 1" ea. flange{why}', dn)
    st = [mid + 2 * p, mid - 2 * p]                                                                 # midway between the first two bolts, as drawn
    for a in st:
        f.flat(a - .25, a + .25, -bf / 2, cf, B - 15 * IN, B - 1 * IN, 'stiffener', 'PL P 1/2" (A 1\'-2") under PL Q')
    if code[:3] == '307':
        o = member(s, N['across']); a, cc = f.ac(*o['a' if abs(o['a'][1] - z) < 1 else 'b']); w = shape(s, o)[1] / 2; e = -bf / 2; s.flat([f.p(*v) for v in ((A0, e), (A1, e), (a + w + .3, e - 6.6), (a - w - .3, e - 6.6))], T, T + 1 * IN, 'gusset', 'PL R 1" on over the beam across, 4 - 7/8"')
        for r in (-2., 2.):
            for k in (2.2, 5.2): f.up(a + r, e - k, T + 1 * IN, .875, (1 + shape(s, o)[2]) * IN, f'{o["no"]}\'s top flange, 4 - 7/8" @ 3"')


def box294(s, m, e, T):
    """702 / 707: the 18 x 4 box runs to the column, the two 18WF60s stop at its sides between one pair of plates"""
    col = m['ends'][e]['id']; c = CB[col]; f = Fr(s, (m[e][0], c['z'] + c['sz'] / 2), (1., 0.), (0., 1.), N['c294'], '6-AB1-101.2', col); hw, t2, w1 = plates(col); os_ = [(o, k) for o in s.J['members'] for k in 'ab' if o['no'] in N['at702'] and abs(o[k][0] - m[e][0]) < .4]
    dp, bf, tf, tw = shape(s, os_[0][0]); cc = f.ac(*os_[0][0]['a'])[1]; b = 2.; g = gage(bf) / 2; al = [b + 2.2 + 3 * i for i in range(5)]; L = al[-1] + 1.6; B = T - dp * IN; Bb = T - shape(s, m)[0] * IN; lo = min(B, Bb)
    for y0, y1, dn in ((T, T + .875 * IN, True), (lo - .875 * IN, lo, False)):
        f.cut([(-hw, 0), (hw, 0), (L, cc - bf / 2), (L, cc + bf / 2), (-L, cc + bf / 2), (-L, cc - bf / 2)], y0, y1, 'gusset', f'PL 7/8" {"over" if dn else "under"} the box and both beams, cut to the column, C.P.')
        for a in al:
            for q in (-1, 1):
                for r in (-g, g): f.up(q * a, cc + r, y1 if dn else y0, 1., (.875 + tf) * IN, '10 - 1" @ 3" ea. flange each side', dn)
    if Bb - lo > .03 * IN: f.flat(-b, b, .1, cc + bf / 2, lo, Bb, 'filler', f'filler PL {(Bb - lo) / IN:.2f}" under the box')
    h = w1 / 2 - .15; f.flat(-h, h, -1.45, 2., T + .875 * IN, T + 1.4375 * IN, 'plate', 'PL 9/16 x 3 1/2 cut to fit the column'); y = T - dp / 2 * IN
    for q in (-1, 1):
        f.flat(*sorted((q * b, q * (b + 5.5))), cc + tw / 2, cc + tw / 2 + .5625, y - 6.5 * IN, y + 6.5 * IN, 'plate', 'PL 5 1/2 x 9/16 x 1\'-1" on the box, 4 - 7/8" @ 3" in the beam\'s web')
        for i in range(4): f.side(q * (b + 3.6), cc + tw / 2 + .5625, y + (i - 1.5) * 3 * IN, .875, tw + .5625, 'the beam\'s web, 4 - 7/8" @ 3"', 'c', -1)
        f.flat(*sorted((q * 1.5, q * 2.)), -1.5 if h > 2 else 0, 5, lo - (.875 + 12) * IN, lo - .875 * IN, 'stiffener', 'PL 5 x 1/2 x 1\'-0" under the lower plate, 3 1/2" apart')
    a1 = cc - bf / 2 - .1; w = 'L 3 x 2 x 7/16 x 0\'-5 1/2" on the box, 2 - 3/4" erection bolts'; k0 = lo; f.flat(b, b + .4375, a1 - 5.5, a1, k0 + (.4375 * IN if Bb - lo < .5 * IN else 0), k0 + 2 * IN, 'angle', w); f.flat(b, b + 3, a1 - 5.5, a1, k0, k0 + .4375 * IN, 'angle', w)
    for r in (a1 - 1.3, a1 - 3.6): f.up(b + 1.75, r, k0 - .875 * IN, .75, 1.3125 * IN, w, False)


def past338(s, m, e, T):
    """701 / 708: the 18WF60 ends beside the column, flush with its outer face; its near flange is cut along it"""
    A = m[e]; col = m['ends'][e]['id']; c = CB[col]; sg = 1 if m['b' if e == 'a' else 'a'][0] > A[0] else -1; f = Fr(s, tuple(A), (float(sg), 0.), (0., -1.), '338F', '6-AB1-145, 145.1', col); hw, t2, w1 = plates(col); dp, bf, tf, tw = shape(s, m); B = T - dp * IN; g = gage(bf) / 2; cf = f.ac(c['x'], c['z'] + c['sz'] / 2)[1]; ce = abs(c['x'] + sg * c['sx'] / 2 - A[0]) * 12
    y0, y1 = B - .75 * IN, B; w = 'PL Q 3/4" under the beam, C.P. to the column'; f.flat(0, ce, -bf / 2, cf, y0, y1, 'gusset', w); f.flat(ce, ce + 6, -bf / 2, bf / 2, y0, y1, 'gusset', w)
    for i in range(4): f.up(2.5 + 3 * i, -g, y0, 1., (.75 + tf) * IN, 'K 4 - 1" @ 3"', False)
    for r in (-g, g): f.up(ce + 3.2, r, y0, 1., (.75 + tf) * IN, 'L 2 - 1"', False)
    a = ce - t2 / 2; f.flat(a - .375, a + .375, -bf / 2, cf, y0 - 6 * IN, y0, 'stiffener', 'PL P 3/4" (A 0\'-6") under PL Q')
    w = 'L 4 x 3 x 5/16 on the column\'s side, 2 - 3/4" in the top flange'; r0 = -g - 1.25; f.flat(ce, ce + 4, r0, 3, T, T + .3125 * IN, 'angle', w); f.flat(ce, ce + .3125, r0, 3, T + .3125 * IN, T + 3 * IN, 'angle', w)
    for r in (-g, 1.75): f.up(ce + 2.4, r, T + .3125 * IN, .75, (.3125 + tf) * IN, w)


def corner337(s, T):
    """706: 1879 comes to the column's corner, 1907 frames into its side; both between two plates"""
    m, o = member(s, N['at706'][0]), next(k for k in s.J['members'] if k['no'] == N['at706'][1] and min(k['a'][0], k['b'][0]) < 15.5 < max(k['a'][0], k['b'][0])); col = '706'; c = CB[col]; zf = c['z'] + c['sz'] / 2; f = Fr(s, (c['x'], zf), (1., 0.), (0., 1.), N['c337'], '6-AB1-144.1, 144.2', col); hw, t2, w1 = plates(col); dp, bf, tf, tw = shape(s, m); d2, b2, t_2, w2 = shape(s, o); am = f.ac(*m['a'])[0]; ao, cc = f.ac(*o['a']); B = T - max(dp, d2) * IN; hi = cc + b2 / 2; g = gage(b2) / 2; g1 = gage(bf) / 2
    f.flat(am - bf / 2, hw, 0, hi, B - .75 * IN, B, 'gusset', 'PL Q 3/4" under both beams, C.P. to the column'); a0 = max(ao, am + bf / 2 + .1); f.flat(a0, hw, 0, hi, T, T + .75 * IN, 'gusset', 'PL S 3/4" over 1907, C.P. to the column')
    if dp < d2 - .05: f.flat(am - bf / 2, am + bf / 2 - .05, 0, hi, B, T - dp * IN, 'filler', f'filler PL {d2 - dp:.2f}" under 1879')
    for a in (hw - 5.2, hw - 2.2):
        for r in (-g, g): f.up(a, cc + r, T + .75 * IN, 1., (.75 + t_2) * IN, 'K 4 - 1" top and bottom'); f.up(a, cc + r, B - .75 * IN, 1., (.75 + t_2) * IN, 'K 4 - 1" top and bottom', False)
    w = 'L U 4 x 4 x 5/16 x 0\'-6" on 1879, 2 - 3/4"'; f.flat(am - 3, am + 3, 0, 4, T, T + .3125 * IN, 'angle', w); f.flat(am - 3, am + 3, 0, .3125, T + .3125 * IN, T + 4 * IN, 'angle', w)
    for r in (-1.75, 1.75): f.up(am + r, 2.5, T + .3125 * IN, .75, (.3125 + tf) * IN, w); f.up(am + r, 2.6, B - .75 * IN, .75, (.75 + max(d2 - dp, 0) + tf) * IN, 'L 2 - 3/4" in 1879\'s lower flange', False)
    y = T - (9 if dp > 17 else 8) * IN; e = f.ac(*o['a'])[0]; f.flat(am + tw / 2 + .5, e, cc - w2 / 2, cc + w2 / 2, max(T - dp * IN + (tf + .75) * IN, B + (t_2 + .1) * IN), T - (tf + .75) * IN, 'web', '1907\'s web, coped to 1/2" off 1879\'s'); w = 'L T 4 x 4 x 5/16 x 0\'-11 1/2", 1907\'s web to 1879\'s, M 4 - 3/4" @ 3" ea. leg'; f.flat(am + tw / 2, am + tw / 2 + .3125, cc + w2 / 2, cc + w2 / 2 + 4, y - 5.75 * IN, y + 5.75 * IN, 'angle', w); f.flat(am + tw / 2 + .3125, am + tw / 2 + 4, cc + w2 / 2, cc + w2 / 2 + .3125, y - 5.75 * IN, y + 5.75 * IN, 'angle', w)
    for i in range(4): yy = y + (i - 1.5) * 3 * IN; f.side(am + tw / 2 + 2.6, cc + w2 / 2 + .3125, yy, .75, .3125 + w2, w, 'c', -1); f.side(am + tw / 2 + .3125, cc + w2 / 2 + 2.6, yy, .75, .3125 + tw, w, 'a', -1)
    b = B - .75 * IN; k = am if abs(am) < w1 / 2 - .4 else am; f.flat(k - .3125, k + .3125, 0, 4, b - 14 * IN, b, 'stiffener', 'PL P 5/8" (B 1\'-2", C 0\'-4") under 1879'); a = hw - 3.7; f.flat(a - .5, a + .5, 0, hi, b - 14 * IN, b, 'stiffener', 'PL R 1" (A 1\'-2") under 1907')


def corner282(s, T):
    """703: the 18 x 4 I (1876) to the column at one side, 1905 passes across to it"""
    m, o = member(s, N['at703'][0]), member(s, N['at703'][1]); col = '703'; c = CB[col]; f = Fr(s, (c['x'], c['z'] + c['sz'] / 2), (-1., 0.), (0., 1.), N['c282'], '6-AB1-89, 89.1', col); hw, t2, w1 = plates(col); dp, bf, tf, tw = shape(s, m); d2, b2, t_2, w2 = shape(s, o); am = f.ac(*m['a'])[0]; ao, cc = f.ac(*o['b']); g = gage(b2) / 2; hi = cc + b2 / 2; B = T - max(dp, d2) * IN; k = hw - t2 / 2; al = [k - 5.5, k - 2.5, k + 2.5, k + 5.5]; L = al[-1] + 1.6
    for y0, y1, dn in ((T, T + .75 * IN, True), (B - .75 * IN, B, False)):
        f.flat(am - max(bf / 2, 2.2), L, 0, hi, y0, y1, 'gusset', f'PL {"R" if dn else "Q"} 3/4" {"over" if dn else "under"} both beams, C.P. to the column')
        for a in al:
            for r in (-g, g): f.up(a, cc + r, y1 if dn else y0, 1., (.75 + t_2) * IN, 'K 8 - 1" ea. flange', dn)
    if d2 - dp > .05: f.flat(am - bf / 2, am + bf / 2, 0, hi, B, T - dp * IN, 'filler', f'filler PL {d2 - dp:.2f}" under 1876')
    w = 'L 3 x 2 x 7/16 x 0\'-5 1/2" on 1876, 2 - 3/4" erection bolts'; q = am + bf / 2; f.flat(q, q + 3, cc - 2.75, cc + 2.75, B, B + .4375 * IN, 'angle', w); f.flat(q, q + .4375, cc - 2.75, cc + 2.75, B + .4375 * IN, B + 2 * IN, 'angle', w)
    for v in (-1.5, 1.5): f.up(q + 1.75, cc + v, B - .75 * IN, .75, 1.1875 * IN, w, False)
    h = w1 / 2 - .5; f.flat(-h, h, -1.45, 1.4, T + .75 * IN, T + 1.5 * IN, 'plate', 'PL S 3/4" to the column\'s end plate'); b = B - .75 * IN
    tp = .21875 if N['c282'] == '282A' else .3125
    for a in (-k, k): f.flat(a - tp, a + tp, 0, hi, b - 15 * IN, b, 'stiffener', f'PL P {"7/16" if tp < .25 else "5/8"}" (A 1\'-3") under PL Q')


# ---------------------------------------------------------------------------------------------------------------- the trusses
def under(q, y):
    """the part of an outline at and under the height y"""
    o = []
    for (x0, y0), (x1, y1) in zip(q, q[1:] + q[:1]):
        if y0 <= y: o.append((x0, y0))
        if (y0 - y) * (y1 - y) < 0: o.append((x0 + (x1 - x0) * (y - y0) / (y1 - y0), y))
    return o
def truss(s, own=True):
    """the joints of the first tier: everything in the braces' upright plane; an outline is [x, El], a plate's distance off the plane in feet"""
    T = F.TYP
    def v(z, off, pts, t, part, why): s.js['plates'].append(dict(o=[0., round(z + off, 5)], u=[1., 0.], pts=[[round(a, 5), round(b, 5)] for a, b in pts], t=round(t * IN, 5), g='', tag=f'conn:{s.code}:{part}', src=f'{s.src}; {why}')); s.n[part] += 1
    def b_(p, a, x, grip, d, why): s.js['bolts'].append(dict(p=[round(q, 5) for q in p], a=[round(q, 8) for q in a], x=[round(q, 8) for q in x], grip=round(grip * IN, 5), d=d, src=f'{s.src}; {why}')); s.n['bolts'] += 1
    lo_, hi_ = f2_trusses.FLOORS; SH_ = f2_trusses.SHEET
    for A in f2_trusses.ENDS_A if own else ():                                                                     # member A: the two channels on the column
        det, col, z, P, up, c, k, sg, y0 = (A[q] for q in ('det', 'col', 'z', 'P', 'up', 'c', 'k', 'sg', 'y0')); s.code = det; h = CB[col]['sx'] * 6; along = (sg * c, 0 if False else up * k, 0.)
        # P(s, r): inches along the brace from its work point, inches off its line on the side away from the floor's girder
        if det in ('815A', '815B', '814A', '814B'):
            s.src = f'Book 6 {"6-AB5-13, 13.1" if det[:3] == "815" else "6-AB5-12, 13.1"} (detail {det} at {col}, Floor {lo_ if up > 0 else hi_})'; at = lambda r: (h + k * r) / c; q = [P(at(-6), -6), P(31, -6), P(31, 6), P(at(6), 6)]
            if det == '815A': q = [(a, -b) for a, b in under([(a, -b) for a, b in q], -(y0 - 1 * IN))]      # (clear over the 16 x 8 it stands on)
            if det in ('814A', '814B'): q = under(q, y0 + (.68 if hi_ == 7 else 1) * IN)              # (v2.11.1: clear under the 16 x 8 it stands under, whose underside is 1" over the work point)
            for sd in (-1, 1): v(z, sd * 3.225 * IN, q, .75, 'gusset', 'PL 3/4" x 1\'-0" inside the brace\'s channel, C.P. to the column')
            v(z, 0., [P(at(-.375), -.375), P(31, -.375), P(31, .375), P(at(.375), .375)], 5.7, 'gusset', 'PL 3/4" between the two')
            for sd in (-1, 1):
                for a in (20, 23, 26, 29):
                    for r in (-4.5, -1.5, 1.5, 4.5): x, y = P(a, r); b_((x, y, z + sd * 4 * IN), (0, 0, -sd), along, .4 + .75, 1.125, 'the channel\'s web, 16 - 1 1/8" ea. side')
        else:
            t, xs, d = (.5, [h + q for q in (3.6, 6.6, 9.6, 12.6)], 1.) if det == '818A' else (1.5, [20.5, 23.5, 26.5, 29.5], 1.); s.src = f'Book 6 {"6-AB5-16" if det == "818A" else "6-AB5-14.1, 15"} (detail {det} at {col}, Floor {lo_ if up > 0 else hi_})'
            if det == '889A': end889(s, A, v, b_, h, along, f'Book 6 6-AB5-95 (detail 889A at {col}, Floor {hi_})'); continue
            if det == '816A': t, xs = 1.5, [20.5, 23.5, 26.5, 29.5]; s.src = f'Book 6 6-AB5-14, 14.1 (detail 816A at {col}, Floor {lo_})'
            if det in ('816A', '817A'):
                X = lambda a: CB[col]['x'] + sg * a * IN; e0, e1 = (y0 - 22 * IN, y0 + 20 * IN) if det == '817A' else (y0 - 20 * IN, y0 + 22 * IN)
                for sd in (-1, 1): v(z, sd * 4.75 * IN, [(X(h), e0), (X(31), e0), (X(31), e1), (X(h), e1)], 1.5, 'gusset', 'PL 1 1/2" x 3\'-6", C.P. to the column')
                v(z, 0., [(X(17), e0), (X(17.75), e0), (X(17.75), e1), (X(17), e1)], 8., 'plate', 'PL 3/4" between the two')
            for sd in (-1, 1):
                for a in xs:
                    for r in (-4.5, -1.5, 1.5, 4.5): x, y = P((a + k * r) / c, r); b_((x, y, z + sd * (4 + t) * IN), (0, 0, -sd), along, .4 + t, d, 'the brace, 16 - 1" ea. side')
    for B in f2_trusses.BRACKETS:
        if B.get('stub'): stub812(s, B, v, b_, own); continue
        if not own and B['fl'] != s.FL: continue
        z, col, fl, W, es, Yt, Yg, up, free = (B[q] for q in ('z', 'col', 'fl', 'W', 'es', 'Yt', 'Yg', 'up', 'free')); det = es[0]['det']; s.code = det; c = CB[col]; X0 = c['x']; n = 1 if c['z'] > z else -1; hw = c['sx'] * 6; cf = abs(c['z'] - z) * 12 - c['sz'] * 6; d, bf, tf, tw = (W[q] for q in ('d', 'bf', 'tf', 'tw'))
        s.src = f'Book 6 6-AB5-{ {"885A": "83, 11", "881A": "79, 79.1, 11", "811C": "7, 8, 9", "813B": "7, 9, 11", "813D": "7.2, 9, 11.2", "810A": "6, 7, 9", "810B": "6, 7, 9", "812A": "7, 9, 10"}.get(det) or f"{SH_[det]}, 7, 9"} (detail {det} at {col}, Floor {fl})'
        for E in es if own else ():                                                                 # the brace spliced on, 3'-5" from the work point
            Q, sg, cc, k = E['Q'], E['sg'], E['c'], E['k']; ax = (sg * cc, up * k, 0.); no = (-sg * k, up * cc, 0.); tm = max(tw, .375) / 2
            for sd in (-1, 1): v(z, sd * (tm + .1875) * IN, [Q(41 - 6.75, -5.2), Q(41 + 6.75, -5.2), Q(41 + 6.75, 5.2), Q(41 - 6.75, 5.2)], .375, 'splice', 'the brace\'s web, PL 3/8" ea. side, 12 - 1 1/8"')
            for a in (-5, -1.75, 1.75, 5):
                for r in (-3.5, 0, 3.5): x, y = Q(41 + a, r); b_((x, y, z + (tm + .375) * IN), (0, 0, -1), ax, 2 * tm + .75, 1.125, 'the brace\'s web, 12 - 1 1/8"')
            for sd in (-1, 1):
                for a in (3, 6, 9):
                    for g in (-2.75, 2.75): x, y = Q(41 + a, sd * (d / 2 + .75)); b_((x, y, z + g * IN), tuple(-sd * q for q in no), (0, 0, 1), .75 + tf, 1.125, 'the brace\'s flange on the bracket\'s PL 3/4", 6 - 1 1/8" ea. flange')
        # the bracket on the column: angles on its web, the plate over (under, at Floor 3) its level flange
        f = Fr(s, (X0, z), (1., 0.), (0., float(n)), det, ''); s.src = f'Book 6 6-AB5-{ {"885A": "83, 83.1", "881A": "79, 79.1", "811C": "7, 8", "813B": "7, 11", "813D": "7.2, 11.2", "810A": "6, 7", "810B": "6, 7", "812A": "7, 10"}.get(det) or f"{SH_[det]}, 7"} (detail {det} at {col}, Floor {fl})'
        lo, hi = (-99., 99.) if len(es) > 1 else ((-free, 99.) if es[0]['sg'] > 0 else (-99., free)); D = 1. if det == '885A' else 1.125; ds = '1"' if D == 1 else '1 1/8"'; tp = {'885A': 1.25, '881A': .875}.get(det, .75); H = 5.15; m = Yg + up * {'885A': 6.9, '881A': 6.9}.get(det, 6.2) * IN; ht = 5. if det in ('885A', '881A') else H; ya, yb = m - ht * IN, m + ht * IN
        def angle(sd, ym, y0, y1, k, dd, web, own=False):
            """an angle at the column's side sd: 9" out to the column's side (813D's: 7", inside its end), 4" along the web"""
            a0 = (own if own is not True else -5) if own else sd * hw; w = f'L {"7" if own else "9"} x 4 x 9/16 welded to the column, {k} - {ds}'; a = lambda p, q: tuple(sorted((a0 + sd * p, a0 + sd * q))); t = 9 / 16
            f.flat(*a(0, t), web / 2, cf if own else 9 + web / 2, y0, y1, 'angle', w); f.flat(*a(t, 4), web / 2, web / 2 + t, y0, y1, 'angle', w)
            for i in range(k): f.side(a0 + sd * 2.5, web / 2 + t, ym + (i - (k - 1) / 2) * 3 * IN, dd, web + t, w, 'c', -1)
        cutoff = det in ('813D', '813G', '812H', '812G'); sf = -es[0]['sg']                         # (the end cut off: the angle there inside it)
        for sd in (-1, 1) if own else (): angle(sd, m, ya, yb, 3, D, tw, cutoff and sd == sf and sf * (4 if det == '813G' else 5))
        def shelf(y0, y1, dn, w_, tf_, al, inner, d_, lo, hi, who):
            """a plate on a flange, out to the column's end: the outer row of bolts whole, some inside"""
            g = 2.75 if w_ > 7.4 else 2.; r = max(max(map(abs, al)), max(map(abs, inner))) + 1.75; L, R = max(-r, lo), min(r, hi); P = [(L, -w_ / 2), (R, -w_ / 2), (R, w_ / 2 - .8), (min(hw, R), cf), (max(-hw, L), cf), (L, w_ / 2 - .8)]; why = f'PL {(y1 - y0) / IN:g}" {who}, C.P. to the column, {len(al) + len(inner)} - {d_}'
            f.cut(P, y0, y1, 'gusset', why)
            for a, cc in [(a, -g) for a in al] + [(a, g) for a in inner]: f.up(a, cc, y1 if dn else y0, {'1"': 1.}.get(d_, 1.125), y1 - y0 + tf_ * IN, why, dn)
        y0, y1 = (Yt, Yt + tp * IN) if up > 0 else (Yt - tp * IN, Yt); w = 'over the bracket' if up > 0 else 'under the bracket'
        if not own: pass
        elif cutoff: al_ = [-sf * q for q in (-6.2 if det == '813G' else -6.5, -2.4, 1.7, 5.8, 9.9)]; shelf(y0, y1, up > 0, bf, tf, al_, [-sf * 9.9], '1 1/8" A490' if det == '813D' else '1 1/8"', *((-free, 99.) if sf < 0 else (-99., free)), w)
        elif det == '813D': shelf(y0, y1, True, bf, tf, [-6.5, -2.4, 1.7, 5.8, 9.9], [9.9], '1 1/8" A490', -free, 99., w)
        elif det == '885A': shelf(y0, y1, True, bf, tf, [(i - 3) * 3.3 for i in range(7)], [-9.9, 5.8, 9.9] if es[0]['sg'] > 0 else [-9.9, -5.8, 9.9], '1 1/8"', lo, hi, w)
        else: shelf(y0, y1, up > 0, bf, tf, [(i - 2.5) * 4 for i in range(6)], [-10, 10], '1"' if det == '881A' else '1 1/8"', lo, hi, w)
        if fl != s.FL: continue                                                                        # Floor 3's girder brings its own four bolts an angle, its stiffeners and its upper plate
        g_ = next(o for o in s.J['members'] if o['no'] and o['no'] in N['rows'] and abs(o['a'][1] - z) < .2 and min(o['a'][0], o['b'][0]) - .1 < X0 < max(o['a'][0], o['b'][0]) + .1); gd, gb, gt, gw = shape(s, g_)
        for E in es:
            for x in (E['kink'],):
                for q in (-1, 1):
                    a = f.ac(x, z)[0]
                    if s.FL != 2: a = min((a + k * .125 for k in range(-16, 17)), key=lambda v: (bool(s.W.hits(f.box(v - .3, v + .3, *sorted((q * gw / 2, q * gb / 2))), T - (gd - gt) * IN, T - gt * IN)), abs(v - a)))     # (off the angles of a beam that comes in there)
                    f.flat(a - .25, a + .25, *sorted((q * gw / 2, q * gb / 2)), T - (gd - gt) * IN, T - gt * IN, 'stiffener', 'PL 1/2" in the girder under the bracket\'s end')
        if s.FL != 2 or det in ('811C', '813B', '813D'):
            y = T - gd / 2 * IN
            for sd in (-1, 1): angle(sd, y, y - 5.75 * IN, y + 5.75 * IN, 4, 1.125, gw)
            if up < 0: shelf(T, T + .75 * IN, True, gb, gt, [(i - 2.5) * 4 for i in range(6)], [-10, 10], '1 1/8"', -99., 99., 'over the girder')
            else: shelf(T - (gd + .75) * IN, T - gd * IN, False, gb, gt, [(i - 2.5) * 4 for i in range(6)], [-10, 10], '1 1/8"', -99., 99., 'under the girder')


def end889(s, A, v, b_, h, along, src):
    """889A: the brace's end between two PL 1/2 x 3'-3" C.P. to the column, which take the box over it too"""
    col, z, P, c, k, sg, y0 = (A[q] for q in ('col', 'z', 'P', 'c', 'k', 'sg', 'y0')); s.src = src; X = lambda a: CB[col]['x'] + sg * a * IN; yc = y0 + 9 * IN
    for sd in (-1, 1): v(z, sd * 4.25 * IN, [(X(h), yc - 28.2 * IN), (X(h + 17.2), yc - 28.2 * IN), (X(h + 17.2), yc + 10.8 * IN), (X(h), yc + 10.8 * IN)], .5, 'gusset', 'PL 1/2" x 3\'-3", C.P. to the column')
    n = 0; s0 = (h + .75 + 7.5 * k) / c                                # the end, square, 3/4" off the column at its lower corner; the upper corner cut level
    for r in (4.5, 1.5, -1.5, -4.5):                                  # (r: inches on the side away from the floor's girder)
        a = s0 - 1.3
        for i in range(5 if r == 4.5 else 4):
            a += 3; x, y = P(a, r)
            while y > yc - 13.4 * IN: a += .25; x, y = P(a, r)
            if abs(x - CB[col]['x']) * 12 > h + 15.8 or n >= 17: continue
            n += 1
            for sd in (-1, 1): b_((x, y, z + sd * 4.5 * IN), (0, 0, -sd), along, .9, 1., 'the brace, 17 - 1" ea. side')
    if n < 17: s.log.append(f'889A at {col}: {n} of the 17 bolts a side have room')


def stub812(s, B, v, b_, own):
    n0 = len(s.log); _stub812(s, B, v, b_, own); s.log[n0:] = [t for t in s.log[n0:] if ' in truss by' not in t]      # (the World holds the sloped flanges as level boxes: steel_check.ts measures these)
def _stub812(s, B, v, b_, own):
    """812B - E: with the braces' floor the stub's splice, the seat under the wide flange and what is in it; with the floor above the plates on the 16WF"""
    det = B['stub']; z, col, fl, W, sg, Q = (B[q] for q in ('z', 'col', 'fl', 'W', 'sg', 'Q')); c = CB[col]; n = 1 if c['z'] > z else -1; d, bf, tf, tw = (W[q] for q in ('d', 'bf', 'tf', 'tw')); nm = B['under'][0]; b1, t1, w1 = (q * 12 for q in B['under'][1:]); big = det != '812B'
    f = Fr(s, (c['x'], z), (float(sg), 0.), (0., float(n)), det, f'6-AB5-{f2_trusses.SHEET[det]}', col); cf = abs(c['z'] - z) * 12 - c['sz'] * 6; s.src = f'Book 6 6-AB5-{f2_trusses.SHEET[det]} (detail {det} at {col}, Floor {fl})'
    if own:
        sp = B['sp']; ax = (Q(1, 0)[0] - Q(0, 0)[0], Q(1, 0)[1] - Q(0, 0)[1]); l = math.hypot(*ax); ax = (ax[0] / l, ax[1] / l, 0.); no = (Q(0, 1)[0] - Q(0, 0)[0], Q(0, 1)[1] - Q(0, 0)[1]); no = (no[0] / l, no[1] / l, 0.); L = 9.25; bar = lambda a, b, r0, r1: [Q(a, r0), Q(b, r0), Q(b, r1), Q(a, r1)]
        for q in (-1, 1):
            o_, i_ = d / 2, d / 2 - tf
            v(z, 0., bar(sp - L, sp + L, *sorted((q * o_, q * (o_ + .5)))), bf, 'splice', 'the flange\'s splice, PL 1/2" outside, 6 - 7/8" ea. side')
            for sd in (-1, 1): v(z, sd * (bf / 4 + .4) * IN, bar(sp - L, sp + L, *sorted((q * i_, q * (i_ - .75)))), bf / 2 - .8, 'splice', 'the flange\'s splice, two PL 3/4" inside')
            for a in (1.75, 4.75, 7.75):
                for e in (-1, 1):
                    for g in (-2.75, 2.75): x, y = Q(sp + e * a, q * (o_ + .5)); b_((x, y, z + g * IN), tuple(-q * w for w in no), (0, 0, 1), 1.25 + tf, .875, 'the flange\'s splice, 6 - 7/8" ea. side')
        for sd in (-1, 1): v(z, sd * (tw / 2 + .1875) * IN, bar(sp - 6.3, sp + 6.3, -4.4, 4.4), .375, 'splice', 'the web\'s splice, PL 3/8" ea. side, 12 - 7/8"')
        for a in (-4.75, -1.75, 1.75, 4.75):
            for r in (-3., 0, 3.): x, y = Q(sp + a, r); b_((x, y, z + (tw / 2 + .375) * IN), (0, 0, -1), ax, tw + .75, .875, 'the web\'s splice, 12 - 7/8"')
        y = B['Yb']; far = (B['far'] - c['x']) * sg * 12; r = b1 / 2 - 1.28; D = 1.125 if big else 1.; ds = '1 1/8"' if big else '1"'
        top = {'812B': (-11, -8, -3, 3, 8, 11), '812C': (-14, -11, -8, -3, 3, 8, 11, 14), '812D': (-8, -3, 0, 3, 8, 11, 14), '812E': (-8, -3, 0, 3, 8, 11, 14)}[det]; m_ = (B['meet'] - c['x']) * sg * 12 - 1.8
        out = [a for a in top if far + 1.5 < a < m_]; n_ = {'812B': 10, '812C': 12}.get(det, 14); inn = sorted([a for a in out if abs(a) > 6.2 or n_ == 14], key=lambda a: -abs(a))[:max(0, n_ - len(out))]
        A0, A1 = min(out) - 1.6, min(max(out) + 1.6, m_ + 1.6); w = f'PL 7/8" under the {nm}, C.P. to the column, {n_} - {ds}'
        f.flat(A0, A1, -b1 / 2 - .1, cf, y - .875 * IN, y, 'seat', w)
        for a, cc in [(a, -r) for a in out] + [(a, r) for a in inn]: f.up(a, cc, y - .875 * IN, D, (.875 + t1) * IN, w, False)
        if len(out) + len(inn) < n_: s.log.append(f'{det} at {col}: {len(out) + len(inn)} of the {n_} bolts of the seat')
        for a in (-5.5, 5.5): f.flat(a - .4375, a + .4375, cf - 9.5, cf, y - 15.875 * IN, y - .875 * IN, 'stiffener', 'PL 9 1/2 x 7/8 x 1\'-3" under it')
        for q in (-1, 1) if n_ < 14 else (): f.flat(-.25, .25, *sorted((q * w1 / 2, q * b1 / 2)), y + t1 * IN, B['Yg'] - t1 * IN, 'stiffener', f'stiffener PL 1/2" in the {nm} at the column\'s centre')
    if s.FL == fl: import f3_6_core; f3_6_core.over812(s, B, f, cf)


def before(J):
    """what the core's joints ask of the members and of the library's parts, before anything is set against them"""
    M = {m['no']: m for m in J['members'] if m['no']}
    e = M[1905]['ends']['b']                                                                        # 282D: 1905's lower flange and web stop at the erection angle, its upper flange runs on to 1876
    e['bf'] = e['web'] = round(max(e.get('bf') or 0, 2.9 * IN), 5)
    for no, k in ((1858, 'a'), (1938, 'b')):                                                        # 235B's one angle on the side away from the beam across (335F), whose own two stand opposite
        x = M[no][k][0]; tag = f'conn:{no}{k}:'; z = M[no][k][1]
        for p in J['conn_parts']:
            if p['tag'] == tag + 'angle': p['lo'][0], p['hi'][0] = round(2 * x - p['hi'][0], 5), round(2 * x - p['lo'][0], 5)
        for b in J['bolts']:
            if not (b.get('src') or '').startswith(f'{no} (') or '235B' not in b['src']: continue
            if b['ax'] == 2 and abs((b['c0'] + b['c1']) / 2 - z) < .12: b['p'][0] = round(2 * x - b['p'][0], 5)
            if b['ax'] == 0 and abs(b['p'][1] - z) < .5: b['c0'], b['c1'] = round(2 * x - b['c1'], 5), round(2 * x - b['c0'], 5)
    out = lambda p: abs(abs(p[0]) - 32.29) < .4 and abs(p[2] + 13.33) < .6                           # 174A: the tube's own two angles (451) are the sheet's P there
    J['conn_parts'][:] = [p for p in J['conn_parts'] if not (p['tag'].startswith('conn:66') and out(p['lo']))]; J['bolts'][:] = [b for b in J['bolts'] if not ((b.get('src') or '').startswith('66 ') and b['ax'] == 0 and out((b['c0'], 0, b['p'][1])))]


def shear(s):
    """the 1/4" shear plates on top of the steel (6-AB7-7 at 701, 6-AB7-8 at 501, 1001, 1008): over the joints' own plates, level on fills; the bolts they share go through"""
    T = F.TYP
    def lay(f, a0, a1, c0, c1, fills, rows, angles, own):
        P = f.box(a0, a1, c0, c1); tops = [it for it in s.W.hits(P, T + .001, T + .2) if it[3] != 'bolt' and it[1] < T + .001 and it[2] < T + .2]; y = max(it[2] for it in tops); yt = y + .25 * IN
        for b in s.js['bolts']:                                                                     # what holds the plates under it goes through it too
            p = b['p']
            if b['a'][1] < -.9 and T < p[1] < y + .01:
                u_, v_ = f.ac(p[0], p[2])
                if a0 - .2 < u_ < a0 + 1.2 and c0 < v_ < c1: p[0], p[2] = (round(q, 5) for q in f.p(a0 + 1.45, v_))       # (a bolt at the plate's very edge stands where the sheet has it, inside)
            if b['a'][1] < -.9 and T < p[1] < y + .01 and P[0][0] < p[0] < P[2][0] and P[0][1] < p[2] < P[2][1]: b['grip'] = round(b['grip'] + yt - p[1], 5); p[1] = round(yt, 5); s.n['shared bolts'] += 1
        for cell in s.W.g.values(): cell[:] = [(it[0], it[1], T - .01, *it[3:]) if it[3] == 'bolt' and T < it[2] < y + .12 and apart(it[0], P) < 0 else it for it in cell]
        for q in fills: f.cut(q, T, y, 'filler', f'fill {(y - T) / IN:g}" under the shear plate', names=tuple({it[3] for it in tops}) + ('col',), least=.02)
        f.flat(a0, a1, c0, c1, y, yt, 'shearplate', 'shear plate, PL 1/4"')
        for q0, q1, c, sg in angles: w = 'L 3 x 3 x 3/8 under the free edge, 1/2" in'; f.flat(q0, q1, *sorted((c, c + sg * 3)), y - .375 * IN, y, 'angle', w); f.flat(q0, q1, *sorted((c, c + sg * .375)), y - 3 * IN, y - .375 * IN, 'angle', w)
        for al, cl, flange, why in rows:
            for a in al:
                for c in cl: f.up(a, c, yt, 1., .25 * IN + y - T + flange * IN, why)
        return y, yt
    # 701: along the edge girder's splice, to 7057's flange
    c = CB['701']; b7 = next(b for b in s.J['skew']['beams'] if b['no'] == 7057); f = Fr(s, (b7['a'][0], c['z']), (1., 0.), (0., 1.), '6-AB7-7', '6-AB7-7', '701'); s.src = 'Book 6 6-AB7-7 (the shear plate at 701)'; tf = F.SH['18WF105'][2]; bf = F.SH['18WF105'][1] / 2; xg = f.ac(member(s, 3003)['a'][0], 0)[0]
    lay(f, 1.1, xg - .95, -25.5, 14.5, [(1.1, bf, -25.5, 14.5)], [([2.75], [-24 + 3.7 * i for i in range(11)], tf, '11 - 1"')], [(bf + .4, xg - 5.4, -25, 1), (bf + .4, xg - 5.4, 14, -1)], None)
    # 501, 1001, 1008: over the 48 x 14's end, between the outer line's beams and the column
    for col, no, nn, ns in (('501', 7019, 7060, 7059), ('1001', 7035, 7054, 7055), ('1008', 7167, 7180, 7164)):
        c = CB[col]; B = {b['no']: b for b in F.M}; xo = B[ns]['a'][0]; sg = 1. if xo < c['x'] else -1.; q = 1. if c['z'] < 0 else -1.; f = Fr(s, (xo, c['z']), (sg, 0.), (0., q), '6-AB7-8', '6-AB7-8', col); s.src = f'Book 6 6-AB7-8 (the shear plate at {col})'; face = f.ac(c['x'] - sg * c['sx'] / 2, 0)[0]; m = f.ac(0, B[no]['a'][1])[1]
        def fl(o): it = min((i for i in F.quads(B[o]) if i[3] == 'tf'), key=lambda i: min(abs(p[1] - c['z']) for p in i[0])); return max(abs(p[0] - xo) for p in it[0]) * 12, (it[2] - it[1]) / IN
        bn, tn = fl(nn); it = min((i for i in F.quads(B[no]) if i[3] == 'tf'), key=lambda i: min(abs(p[0] - c['x']) for p in i[0])); tg = (it[2] - it[1]) / IN; en = f.ac(*min((B[nn]['a'], B[nn]['b']), key=lambda p: abs(p[1] - c['z'])))[1]
        y, yt = lay(f, 1.4, face - .7, -26, 26.2, [(1.4, bn, -26, min(en, -.9)), (5.9, face - 5.2, m - 4.7, m + 4.7)],
                    [([2.75], [-24.5 + 2.95 * i for i in range(8)], tn, '8 - 1" in the line\'s beam'), ([7. + 3.1 * i for i in range(8)], [m - 2.75, m + 2.75], tg, '16 - 1" in the girder')], [(bn + .5, face - 4, -25.5, 1), (7., face - 6.2, 25.7, -1)], None)
        f.flat(face - 3.5, face, -26, m - 7.1, yt, yt + .375 * IN, 'plate', 'PL 3/8" on the shear plate, C.P. to the column')
        for i in range(8): f.up(face - 1.9, -24.3 + (m - 7.1 - 1.9 + 24.3) / 7 * i, yt + .375 * IN, 1., .625 * IN, '8 - 1" in PL 3/8"')
