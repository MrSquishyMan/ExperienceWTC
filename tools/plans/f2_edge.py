"""Floor 2's joints at the core's edge (Book 6 6-AB5-77 - 85, details 879 - 887; 807B, 6-AB1-313), v2.10.2: called by f2_joints.add with its Joints (s).

The edge girders (18 x 8, 18 x 7, 24 x 8 I's) run just outside the core columns' faces: their splices stand on plates welded to the columns, and the outer beams and the core's braces meet
there.  Bolts the sheets show without room beside what is built stand moved or are reported (docs/readings/f2_details.md)."""
import math
import f2_outer as F
from f2_outer import IN, apart, clip, box4
from place import CB

EDGE = ('501', '601', '701', '801', '901', '1001', '508', '608', '708', '807', '908', '1008')
WEB = 66.7917                                                                                         # the edge girders' webs, from the building's middle


class Edge:
    """one core column seen from its edge girder: al along +z from the column's centre, ac outward from the girder's web, inches"""
    def __init__(e, s, col, det, sheet):
        c = CB[col]; e.s, e.c, e.col = s, c, col; e.o = -1 if c['x'] < 0 else 1; e.xw = WEB * e.o; e.zc = c['z']
        e.face = (abs(c['x']) + c['sx'] / 2 - WEB) * 12; e.end = c['sz'] / 2 * 12; e.mid = e.face - c['sx'] * 6; e.back = e.face - c['sx'] * 12
        s.code, s.wp = det, (e.xw, c['z']); s.src = f'Book 6 {sheet} (detail {det} at {col})'; s.n['nodes'] += 1

    def p(e, al, ac): return (e.xw + e.o * ac * IN, e.zc + al * IN)
    def al(e, z): return (z - e.zc) * 12
    def box(e, a0, a1, c0, c1): (x0, z0), (x1, z1) = e.p(a0, c0), e.p(a1, c1); return box4(min(x0, x1), min(z0, z1), max(x0, x1), max(z0, z1))
    def flat(e, a0, a1, c0, c1, y0, y1, part, why): e.s.flat(e.box(a0, a1, c0, c1), y0, y1, part, why)

    def cut(e, P, y0, y1, part, why, names=('col', 'truss', 'core', '7', '859B'), least=.03):
        """a plate cut round what stands in it (an outline, or a box a0, a1, c0, c1); the pieces laid are returned"""
        from f2_joints import minus, area
        ps = [e.box(*P) if len(P) == 4 and not isinstance(P[0], tuple) else P]
        for it in list(e.s.W.hits(ps[0], y0, y1)):
            if it[3].startswith(names): ps = [r for Q in ps for r in (minus(Q, it[0]) if apart(Q, it[0]) < -2e-4 else [Q])]
        ps = [Q for Q in ps if area(Q) > least]
        for Q in ps: e.s.flat(Q, y0, y1, part, why)
        return ps

    def up(e, a, c, y, d, grip, why, down=True): x, z = e.p(a, c); e.s.bolt((x, y, z), (0, -1 if down else 1, 0), (0, 0, 1), grip, d, why)

    def splice(e, T, dep, tf, t_out, t_in, als, d, near, stiff, why, inner=(), w_out=4.5):
        """the edge girder's flanges spliced over the column: plates over and under welded to it, a bar 3 1/2" wide inside the outer half, one row of bolts; inner: bolts of the half next to the core, past the column's end"""
        t_out *= IN; t_in *= IN; ft = tf * IN; every = als + [a for a, _ in inner]; lo, hi = min(every) - 1.5, max(every) + 1.5; n = len(als) + len(inner)
        for i in (0, 1):
            y0, y1 = (T, T + t_out) if i == 0 else (T - dep - t_out, T - dep); y = y1 if i == 0 else y0; nm = 'over' if i == 0 else 'under'
            e.cut((lo, hi, e.face if not inner else -4.5, w_out), y0, y1, 'gusset', f'{why}: PL {t_out / IN:g}" {nm}, welded to the column')
            nr = [a for a in als if abs(a) < near]
            if t_in: e.flat(min(nr) - 1.5, max(nr) + 1.5, .4, 3.9, *((T - ft - t_in, T - ft) if i == 0 else (T - dep + ft, T - dep + ft + t_in)), 'gusset', f'{why}: PL 3 1/2 x {t_in / IN:g}" inside the flange')
            for a in als: e.up(a, 2.5, y, d, t_out + ft + (t_in if a in nr else 0), f'{why}, {n} - {d:g}" ea. flange', i == 0)
            for a, c in inner: e.up(a, c, y, d, t_out + ft, f'{why}, {n} - {d:g}" ea. flange', i == 0)
        for a, t, w, h in stiff: e.flat(a - t / 2, a + t / 2, e.face, e.face + w, T - dep - t_out - h * IN, T - dep - t_out, 'stiffener', f'{why}: stiffener PL {w:g} x {t:g} x {h:g}" under the lower plate')


def core_edges(s, nodes):
    T = F.TYP; take = lambda det: [q for q in nodes if q[0] == det]; at = lambda q: min(EDGE, key=lambda k: math.dist(q, (CB[k]['x'], CB[k]['z'])))
    # ------------------------------------------------------------ 887A at 701: 18 x 8s
    e = Edge(s, '701', '887A', '6-AB5-85'); a = [2.5 + 3.5 * i for i in range(4)]
    e.splice(T, 1.5, .875, .75, .875, [-q for q in a] + a + [-18., -21., -24.], 1., 13.1, [(q, .75, 5.5, 12.) for q in (-15.5, 15.5)], 'the edge girders\' splice', inner=[(-21., -2.4), (-24., -2.4)])
    # ------------------------------------------------------------ 883A at 708: 18 x 8 and 24 x 8, each on its shelf, welded
    e = Edge(s, '708', '883A', '6-AB5-81')
    for sg, dep, t, L, h, st in ((1, 1.5, .5, 18., 10., .5), (-1, 2., .75, 21., 12., .75)):
        q = lambda x0, x1: tuple(sorted((sg * x0, sg * x1))); w = f'the {"18" if sg > 0 else "24"} x 8 I'
        e.flat(*q(0, L), e.face, e.face + 3, T, T + t * IN, 'gusset', f'{w}: PL 3 x {t:g} x {L:g}" on top, welded'); e.flat(*q(0, L), e.face, e.face + 7, T - dep - t * IN, T - dep, 'gusset', f'{w}: its shelf PL 7 x {t:g} x {L:g}"')
        for x in (3., 16.): e.flat(*q(x - st / 2, x + st / 2), e.face, e.face + 5.5, T - dep - (t + h) * IN, T - dep - t * IN, 'stiffener', f'{w}: PL {st:g}" under its shelf')
    for det, wp, as_ in take('884A'): node884(s, at(wp), wp, as_, T)
    for det, wp, as_ in take('885A'): node885(s, at(wp), wp, as_, T)
    for det, wp, as_ in take('881A'): node881(s, wp, as_, T)
    for det, wp, as_ in take('886A'): end886(s, at(wp), as_[0], T)
    if take('879A'): end879(s, [a for q in take('879A') for a in q[2]], T)
    for det, wp, as_ in take('807B'): face807(s, wp, as_)


def member(s, no): return next(o for o in s.J['members'] if o['no'] == no)

def inweb(b, at):
    """a core member whose web stops `at` inches off the edge girder's centre, where a splice takes it"""
    if b.sw < at * IN: b.m['ends'][b.e]['web'] = max(b.m['ends'][b.e].get('web') or 0, at * IN - b.sw); b.sw = at * IN; b.J.reweb(b)

def node884(s, col, wp, as_, T):
    """801 and 807: the 18 x 8s spliced at the column; 7029 / 7158 from outside, 1885 / 1899 from inside on a seat"""
    e = Edge(s, col, '884A', '6-AB5-82'); q = [2.5 + 3 * i for i in range(4)]; lo, hi = T - 1.5 + .875 * IN, T - .875 * IN; th = s.core_thru(wp); s.wp = wp
    for ph in (1, 2):
        for a in as_: s.web(a, ('sp', 10, 1., .375, .5625, 5), lo, hi, th, ph)
    o = member(s, 1885 if e.o < 0 else 1899); k = min('ab', key=lambda k: abs(abs(o[k][0]) - WEB)); wb = (e.xw, o[k][1]); b = s.core_arm(o, k, '884A', wb); inweb(b, 4.6); tb = s.core_thru(wb); s.wp = wb
    for ph in (1, 2): s.web(b, ('sp', 8, .75, .25, .4375, 4), lo, hi, tb, ph)
    sg = 1 if wb[1] > e.zc else -1
    e.splice(T, 1.5, .875, .75, .875, [-x for x in q] + q + [sg * 17., sg * 20.], 1., 11.6, [(x, .75, 5.5, 12.) for x in (-14., 14.)], 'the edge girders\' splice', inner=[(sg * 20., -2.4)])
    y = b.B; m = e.al(wb[1]); z0, z1 = sorted((sg * e.end, sg * max(e.end + 8, sg * m + 1.75 + 1.25))); t = .625 * IN      # (8" on the sheet; the beam's line stands further out here)
    e.flat(z0, z1, e.back, -4.6, y - t, y, 'gusset', f'{b.no}\'s seat, PL 5/8", welded to the column')
    for x in (-5.9, -8.9, -14.9):
        for r in (1.75, -1.75):
            e.up(m + r, x, y - t, 1., t + b.tb, f'{b.no}\'s seat, 6 - 1"', False)
    e.flat(z0, z1, -12.2, -11.575, y - t - 1., y - t, 'stiffener', f'PL 5/8 x 8 x 1\'-0" under {b.no}\'s seat')

def node885(s, col, wp, as_, T):
    """601, 901, 908: the 18 x 8s' splice, and the 1 1/4" plates along the brace's line that take 7023 / 7031 / 7162 and the brace's girder"""
    from f2_joints import hull, meet_
    e = Edge(s, col, '885A', '6-AB5-83 - 83.2'); sg = 1 if wp[1] > e.zc else -1; q = [2.5 + 3 * i for i in range(5)]; t = 1.25 * IN
    e.splice(T, 1.5, .875, .625, 1.25, [-x for x in q] + q, 1., 20., [(x, .75, 5.5, 12.) for x in (-17., 17.)], 'the edge girders\' splice')
    th = s.core_thru(wp); s.wp = wp; a = as_[0]
    for ph in (1, 2): s.web(a, ('sp', 10, 1., .375, .5625, 5), th.B + th.tb, th.T - th.tf, th, ph)
    br = member(s, {'601': 1921, '901': 1927, '908': 1932}[col]); k = min('ab', key=lambda k: abs(br[k][0] - wp[0])); g = s.core_arm(br, k, '885A', wp); zb = e.al(wp[1])
    zl = min(g.B, a.B, th.B)                                                                     # the lower plate at the deepest of them, the others on fillers
    for i in (0, 1):
        y0, y1 = (T, T + t) if i == 0 else (zl - t, zl); y = y1 if i == 0 else y0; nm = 'over' if i == 0 else 'under'
        ks = s.rows(a, a.top if i == 0 else a.bot, 12, 1.125, 3.5, (T - a.tf - 1.5 * IN, T - a.tf) if i == 0 else (a.B + a.tb, a.B + a.tb + 1.5 * IN), (y1, y1 + .7 * IN) if i == 0 else (y0 - .7 * IN, y0))
        s1 = max([x for x, _ in ks], default=a.sw + 1.7) + 1.75 * IN; xin = e.mid - 6 if i == 0 else -39.
        P = hull(a.strip(s1 - .1, s1, -a.bf / 2, a.bf / 2) + [e.p(zb + r, x) for r in (-5., 5.) for x in (xin, 4)]); P = clip(P, (0., float(sg)), sg * e.zc + (e.end + .02) * IN)
        e.cut(P, y0, y1, 'gusset', f'PL 1 1/4" {nm}, along the brace\'s line, welded to the column', least=.05)
        f0, f1 = (a.T, T) if i == 0 else (zl, a.B)
        if f1 - f0 > .03 * IN: s.flat(meet_(a.strip(a.sw, s1, -a.bf / 2, a.bf / 2), a.bot if i else a.top), f0, f1, 'filler', f'filler PL {(f1 - f0) / IN:.2f}" at {a.no}')
        for x in ks: P0 = a.at(*x); s.bolt((P0[0], y, P0[1]), (0, -1 if i == 0 else 1, 0), (a.u[0], 0, a.u[1]), t + f1 - f0 + (a.tf if i == 0 else a.tb), 1.125, f'{a.no}\'s flange, 12 - 1 1/8" A490 ea. flange')
    for r in (-2.25, 2.25):
        r, c = next(((q, c) for q in [r * f for f in (1., 1.1, 1.2, 1.3, 1.4, .9)] for c in (2.2, 2.4, 2.6, 2.8, 3., 1.9) if s.room(e.p(zb + q, c), T - 2.8 * IN, T - .875 * IN, 1.125)), (r, 2.75)); e.up(zb + r, c, T + t, 1.125, t + .875 * IN, 'the edge girder\'s flange, 2 - 1 1/8" A490')
    z0, z1 = sorted((sg * e.end, sg * (e.end + 9.5)))
    for x in (-5.75, 5.75): e.flat(z0, z1, e.mid + x - .4375, e.mid + x + .4375, zl - t - 1.5, zl - t, 'stiffener', 'PL 7/8 x 9 1/2 x 1\'-6" under the lower plate')
    if g.B - zl > .03 * IN: e.flat(zb - 3.7, zb + 3.7, -38.5, -4.05, zl, g.B, 'filler', f'filler PL {(g.B - zl) / IN:.2f}" under the brace\'s girder')
    y = zl - t                                                                                        # the brace's girder: 13 bolts in two rows, clear of the stiffeners
    for r, m in ((sg * 2.25, 8), (-sg * 2.25, 5)):
        x, last, n = -5.4, 99., 0
        while n < m and x > -37.2:
            P0 = e.p(zb + r, x)
            if last - x >= 3.499 and all(s.room(P0, *z, 1.125) for z in ((y - .7 * IN, y), (g.B + g.tb, g.B + g.tb + 1.5 * IN))): e.up(zb + r, x, y, 1.125, t + g.B - zl + g.tb, 'the brace\'s girder, 13 - 1 1/8" A490', False); last = x; n += 1
            x -= .125
        if n < m: s.note(f'{m - n} of the 13 bolts have no room')
    webangles(s, e, g, sg, zb, 1.)

def webangles(s, e, g, sg, za, d):
    """the brace girder's web to the edge girder's (L 6 x 4 x 9/16) and to the column's far face (L 9 x 4 x 9/16), 4 bolts each"""
    t = 9 / 16; m = g.T - g.d / 2; y0, y1 = m - 5.75 * IN, m + 5.75 * IN; tw = g.tw / IN / 2; wt = s.core_thru(e.p(za, 0)).tw / IN / 2; q = lambda r0, r1: tuple(sorted((za + sg * r0, za + sg * r1))); ys = [m + (i - 1.5) * 3 * IN for i in range(4)]
    w = f'L 6 x 4 x 9/16, {g.no}\'s web to the edge girder\'s'; e.flat(*q(tw, tw + t), -(wt + 6), -wt, y0, y1, 'angle', w); e.flat(*q(tw + t, tw + 4), -(wt + t), -wt, y0, y1, 'angle', w)
    for y in ys: x, z = e.p(za + sg * (tw + 2.6), -(wt + t)); s.bolt((x, y, z), (e.o, 0, 0), (0, 1, 0), (2 * wt + t) * IN, d, 'the angle to the edge girder\'s web, 4 bolts')
    w = f'L 9 x 4 x 9/16, welded to the column, to {g.no}\'s web'; e.flat(*sorted((sg * (e.end - 4.), za - sg * tw)), e.back - t, e.back, y0, y1, 'angle', w); e.flat(*q(-tw - t, -tw), e.back - 4, e.back - t, y0, y1, 'angle', w)
    for y in ys: x, z = e.p(za - sg * (tw + t), e.back - 2.5); s.bolt((x, y, z), (0, 0, sg), (0, 1, 0), (2 * tw + t) * IN, d, f'the angle to {g.no}\'s web, 4 bolts')

def node881(s, wp, as_, T):
    """608: the 24 x 8s spliced, 7133 and 7134, the 18 x 7 of the brace with a deeper foot under it"""
    e = Edge(s, '608', '881A', '6-AB5-79 - 79.2'); q = [2.25 + 3.5 * i for i in range(5)]
    e.splice(T, 2., 1., .75, 1.5, [-x for x in q] + q[:4], 1.125, 20., [(x, .5, 5.5, 12.) for x in (-14.5, 14.5)], 'the edge girders\' splice')
    for a0, a1, h0, h1 in ((-10, 10, 2, 8), (-10, 10, -8, -2), (-4, 4, -2, 2)): e.flat(a0, a1, .375, 1.125, T - 1. + h0 * IN, T - 1. + h1 * IN, 'splice', 'the webs\' splice, PL 3/4", welded')
    za = e.al(wp[1]); s.node('881A', wp, as_, s.core_thru(wp), None, dict(sheet='79 - 79.2', t=.75, b=.875, thru=(10, 1., 3.), arms=[('sq', (6, 1., 3.), ('sp', 12, .75, .375, .4375, 6), {}), ('*', (6, 1.125, 3.5), None, {})], extra=[e.p(za + r, -20.) for r in (-4., 4.)]))
    s.code = '881A'; s.src = 'Book 6 6-AB5-79 - 79.2 (detail 881A at 608)'; g = s.core_arm(member(s, 1926), 'b', '881A', wp); zl = T - 2.; t = .75 * IN
    e.flat(za - 4, za + 4, -20., -5., zl, zl + t, 'foot', 'PL 8 x 3/4 on the lower gusset, the foot of the 18 x 7 I'); e.flat(za - .3125, za + .3125, -20., -5., zl + t, g.B, 'foot', 'PL 5/8 between the 18 x 7 I\'s lower flange and the foot')
    for x in (-6.5, -9.5, -12.5, -17.5):
        for r in (-2.5, 2.5):
            P0 = e.p(za + r, x); y = zl - .875 * IN
            if s.room(P0, y - .7 * IN, y, 1.) and s.room(P0, zl + t, zl + t + 1.1 * IN, 1.): e.up(za + r, x, y, 1., t + .875 * IN, 'the foot, 8 - 1"', False)
            else: s.note('a bolt of the foot has no room')
    for x in (-5.5, 4.2): e.cut((e.end, e.end + 9., e.mid + x - .4375, e.mid + x + .4375), zl - .875 * IN - 1.5, zl - .875 * IN, 'stiffener', 'PL 7/8 x 9 x 1\'-6" under the lower gusset')
    webangles(s, e, g, 1, za, 1.125)

def end886(s, col, a, T):
    """501, 1001, 1008: the 48 x 14's end on the column, the 18 x 8's beside it"""
    e = Edge(s, col, '886A', '6-AB5-84'); sg = 1 if e.zc < 0 else -1; f = e.face; za = e.al(a.wp[1]); tw = a.tw / IN / 2; t = .875; sw = abs(a.at(a.sw)[0] - e.xw) * 12; w = f'{a.no}\'s web to the column, PL 7/8", 18 - 1 1/8" @ 3 1/2"'
    e.flat(*sorted((za + sg * tw, za + sg * (tw + t))), f, sw + 7., T - (5 + 28 + 1.75) * IN, T - 3.25 * IN, 'splice', w)
    for i in range(9):
        for x in (sw + 1.75, sw + 5.25): P0 = e.p(za + sg * (tw + t), x); s.bolt((P0[0], T - (5 + 3.5 * i) * IN, P0[1]), (0, 0, -sg), (0, 1, 0), (2 * tw + t) * IN, 1.125, w)
    B = a.B; e.flat(za - 6, za + 6, f, f + 8.5, B - 1 * IN, B, 'seat', f'{a.no}\'s seat, PL 1 x 1\'-0"'); e.flat(za - t / 2, za + t / 2, f, f + 7.5, B - 25 * IN, B - 1 * IN, 'stiffener', 'PL 7/8 x 7 1/2 x 2\'-0" under the seat')
    for r in (-3., 3.): e.up(za + r, max(sw + 1.6, f + 5.5), B - 1 * IN, 1., 1 * IN + a.tb, f'{a.no}\'s seat, 2 - 1"', False)
    w = f'L 5 x 5 x 5/8 x 0\'-9" on {a.no}, welded'; e.flat(za - 4.5, za + 4.5, f, f + .625, T, T + 5 * IN, 'angle', w); e.flat(za - 4.5, za + 4.5, f + .625, f + 5, T, T + .625 * IN, 'angle', w)
    g = {'501': 3002, '1001': 3006, '1008': 3007}[col]; m = member(s, g); z = min((m['a'][1], m['b'][1]), key=lambda z: abs(z - e.zc)); al = [e.al(z) + sg * (1.75 + x) for x in (0, 3, 9, 12, 15, 18)]; past = [q for q in al if abs(q) > e.end + 1.2][-3:]
    lo, hi = sorted((al[0] - sg * 1.5, al[-1] + sg * 1.5)); n = len(al) + len(past)
    for i in (0, 1):
        y0, y1 = (T, T + .625 * IN) if i == 0 else (T - 1.5 - .625 * IN, T - 1.5); e.cut((lo, hi, -4., 4.5), y0, y1, 'gusset', f'{g}\'s end: PL 5/8" {"over" if i == 0 else "under"}, welded to the column')
        for q, c in [(q, 2.2) for q in al] + [(q, -2.4) for q in past]: e.up(q, c, y1 if i == 0 else y0, 1., 1.5 * IN, f'{g}\'s end, 9 - 1" ea. flange', i == 0)
    if n < 9: s.note(f'{n} of the 9 bolts of {g}\'s flanges')
    c = za + sg * 16.5; e.flat(c - .25, c + .25, f, f + 5.5, T - 1.5 - 10.625 * IN, T - 1.5 - .625 * IN, 'stiffener', 'PL 5 1/2 x 1/2 x 0\'-10" under the lower plate')

def end879(s, as_, T):
    """508: the 42 x 14's end, 3011's, and the three 24WF68s"""
    from f2_joints import hull, depth_in, meet_
    e = Edge(s, '508', '879A', '6-AB5-77, 77.1'); G = next(a for a in as_ if a.shape == '42x14'); W = [a for a in as_ if a is not G]; f = e.face; s.wp = G.wp; tw = G.tw / 2; t = .75 * IN; n_ = lambda a: 5 if a.no == 7128 else 6
    m = member(s, 3011); z0 = e.al(max(m['a'][1], m['b'][1]) if abs(max(m['a'][1], m['b'][1]) - e.zc) < abs(min(m['a'][1], m['b'][1]) - e.zc) else min(m['a'][1], m['b'][1])); zn = max(e.al(a.wp[1]) for a in W) + 14.5; zb = T - 2.; out = []
    for i in (0, 1):
        y0, y1 = (T, T + t) if i == 0 else (zb - t, zb); y = y1 if i == 0 else y0; nm = 'over' if i == 0 else 'under'; pts = [e.p(z0 - 6, f), e.p(z0 - 6, 6.), e.p(zn, -4.), e.p(zn, 4.)]; plan = []
        for a in W:
            ks = s.rows(a, a.top if i == 0 else a.bot, n_(a), 1., 3., (a.T - a.tf - 1.35 * IN, a.T - a.tf) if i == 0 else (a.B + a.tb, a.B + a.tb + 1.35 * IN), (y1, y1 + .65 * IN) if i == 0 else (y0 - .65 * IN, y0))
            s1 = max([x for x, _ in ks], default=a.sw + .6) + 1.5 * IN; pts += a.strip(a.sw, s1, -a.bf / 2, a.bf / 2); plan.append((a, ks, s1))
        out += [(i, R) for R in e.cut(hull(pts), y0, y1, 'gusset', f'PL 3/4" {nm} the flanges, welded to the column', names=('col', '7120'), least=.12)]
        for a, ks, s1 in plan:
            gap = T - a.T if i == 0 else a.B - zb
            if gap > .03 * IN: s.flat(meet_(a.strip(a.sw, s1, -a.bf / 2, a.bf / 2), a.bot if i else a.top), *((a.T, T) if i == 0 else (zb, a.B)), 'filler', f'filler PL {gap / IN:.2f}" at {a.no}')
            for k in ks: P0 = a.at(*k); s.bolt((P0[0], y, P0[1]), (0, -1 if i == 0 else 1, 0), (a.u[0], 0, a.u[1]), t + max(gap, 0) + (a.tf if i == 0 else a.tb), 1., f'{a.no}\'s flange, {n_(a)} - 1" ea. flange')
        n = 0; zs = ((y1, y1 + .65 * IN), (T - 2.3 * IN, T - 1 * IN)) if i == 0 else ((y0 - .65 * IN, y0), (zb + 1 * IN, zb + 2.3 * IN))     # 3011's 17 bolts in two rows, clear of what stands
        for c, most in ((2.2, 10), (-2.4, 7)):
            x, last, k = z0 + 1.5, -99., 0
            while k < most and x < zn - 1.4:
                P0 = e.p(x, c)
                if (c > 0 or x > e.end + 1.2) and x - last >= 2.7 and all(s.room(P0, *z, 1.) for z in zs) and any(q[0] == i and depth_in(q[1], P0) > 1.1 * IN for q in out): e.up(x, c, y, 1., 1 * IN + t, '3011\'s flange, 17 - 1" ea. flange', i == 0); last = x; k += 1; n += 1
                x += .125
        if n < 17: s.log.append(f'879A: {n} of 3011\'s 17 bolts a flange find room {nm}')
    # the 42 x 14's web: PL 1" on the side that is free, 30 - 1" in three columns; the lower gusset is cut for it
    ys = [0, 3.25, 6.5, 9.75, 13., 16.25, 20.75, 24., 27.25, 30.5]; top = T - 4.4 * IN; y0, y1 = top - 32 * IN, top + 1.5 * IN; best = None; th = 1 * IN; only = lambda nm: nm.startswith('col')
    for sd in (1, -1):
        P = s.cutto(G.strip(-.8, G.sw + 9.5 * IN, *sorted((sd * tw, sd * (tw + th)))), y0, y1, G.at(G.sw + .1, sd * (tw + th / 2)), only=only); h = [it for it in s.W.hits(P, y0, y1) if 'gusset' not in it[3]]
        if best is None or len(h) < best[0]: best = (len(h), sd, P)
    _, sd, P = best; g = any(q[0] == 1 and apart(q[1], P) < 0 for q in out); w = '7120\'s web to the column, PL 1", 30 - 1"'
    for a, b in (((y0, zb - t), (zb, y1)) if g else ((y0, y1),)): s.flat(P, a, b, 'splice', w)
    for q in ys:
        for x in (1.75, 5., 8.25):
            P0 = G.at(G.sw + x * IN, sd * (tw + th)); y = top - q * IN
            if g and zb - t - 1.1 * IN < y < zb + 1.1 * IN: y = zb + 1.2 * IN if y > zb - .375 * IN else zb - t - 1.2 * IN
            s.bolt((P0[0], y, P0[1]), (-sd * G.n[0], 0, -sd * G.n[1]), (0, 1, 0), 2 * tw + th, 1., w)
    B = G.B; xf = abs(e.p(0, f)[0]); al = e.al(G.at((xf - G.wp[0]) / G.u[0])[1]); e.flat(al - 8, al + 4, f, f + 8, B - th, B, 'seat', '7120\'s seat, PL 1 x 1\'-0" x 8"')
    P = s.cutto(G.strip(-.8, 2., -th / 2, th / 2), B - 25 * IN, B - th, G.at(1.99), only=only); s.flat(clip(P, (-1., 0.), -xf - 9 * IN), B - 25 * IN, B - th, 'stiffener', 'PL 9 x 1 x 2\'-0" under 7120\'s seat')

def face807(s, wp, as_):
    """807B: the beam along 705's face between two shelves, 1890 and the two diagonals"""
    k = CB['705']; x0, z0, z1 = k['x'] - k['sx'] / 2, k['z'] - k['sz'] / 2, k['z'] + k['sz'] / 2; th = s.core_thru(wp); o = member(s, 1890); e = min('ab', key=lambda q: math.dist(o[q], wp))
    s.node('807B', wp, as_ + [s.core_arm(o, e, '807B', wp)], th, None, dict(book='6-AB1', sheet='313', t=.5, b=.5, thru=(10, .75, 4.4), arms=[('sq', (2, .75, 3.), ('L', 3, .75, .3125, 8.5), {}), (3031, (2, .75, 3.), None, {}), ('*', (4, .75, 3.), None, {})], extra=[(x0, z0), (x0, z1)]))
    s.src = 'Book 6 6-AB1-313 (detail 807B at 705)'; y = th.B - .5 * IN
    for z in (k['z'] - 11.5 * IN, k['z'] + 11.5 * IN): s.flat(box4(x0 - 9 * IN, z - .3125 * IN, x0, z + .3125 * IN), y - 14 * IN, y, 'stiffener', 'PL 9 x 5/8 x 1\'-2" under the lower shelf')
