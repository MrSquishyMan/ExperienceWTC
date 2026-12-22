"""Tower A, Floors 3 - 6: the core's edge (v2.11.2), called by f3_6_joints.add with its Joints (s).  Book 6 6-AB1-189 - 189.4 (382A - C), 190 (383A), 302 - 304 (789 - 797), 305 (798, 799).
The 16 x 8 box runs along the columns, its inner web and flanges cut away at them (their face stands 1 1/2" inside the box's centre); frame: a along the edge from the column's centre toward the core beam
that comes in beside it, c outward from the box's centre, inches."""
import f2_outer as F
from f2_outer import IN
from f2_core import Fr, shape
from place import CB

XB = 66.7917                                                          # the box's centre
def B_(T): return T - 16 * IN                                         # the box's underside (type 252: 16" deep)


def notched(f, c0, t, a0, L, half, slot, y, why):
    """a plate on the box's inner web, C.P. to the column's end: a 2" slot from its free edge, for the weld to the web"""
    f.flat(a0, a0 + L - slot, *sorted((c0, c0 - t)), y - half * IN, y + half * IN, 'plate', why)
    for q0, q1 in ((-half, -1), (1, half)): f.flat(a0 + L - slot, a0 + L, *sorted((c0, c0 - t)), y + q0 * IN, y + q1 * IN, 'plate', why)


def column(s, col, code, zl, T):
    """one column on the edge: the box's seat, top plate, stiffeners and plates; then what the detail has for the 16WFs"""
    c = CB[col]; o = -1. if c['x'] < 0 else 1.; sg = (1. if zl > c['z'] else -1.) if zl is not None else 1.; h = c['sz'] * 6; al = abs(zl - c['z']) * 12 if zl is not None else 0.; cc = (abs(c['x']) - XB) * 12; far = cc - c['sx'] * 6
    f = Fr(s, (o * XB, c['z']), (0., sg), (o, 0.), code, {'382A': '6-AB1-189, 189.1', '382B': '6-AB1-189.2, 189.3', '382C': '6-AB1-189.4', '812B': '6-AB5-10.2, 10.3', '383A': '6-AB1-190'}[code], col); B = B_(T); ym = T - 8 * IN
    if code == '383A': return corner(s, f, h, T)
    L, st = {'382A': (18.5, 16.), '382B': (20.5, 19.), '812B': (20.5, 19.), '382C': (17., 15.)}[code]; tl = {'382A': None, '382B': 20.9, '812B': 20.9, '382C': 16.}[code]
    f.flat(-L, L, -1.5, 5., B - .5 * IN, B, 'seat', f'PL 6 1/2 x 1/2 x {int(2 * L // 12)}\'-{2 * L % 12:g}" under the box, C.P. to the column')
    for a in (-st, 0., st): f.flat(a - .25, a + .25, -1.5, 4., B - 12.5 * IN, B - .5 * IN, 'stiffener', 'PL 5 1/2 x 1/2 x 1\'-0" under it, C.P. to the column')
    if code == '382A':
        for q in (-1, 1): f.flat(*sorted((q * 5., q * 22.)), -1.5, 1.5, T, T + .5 * IN, 'plate', 'PL 3 x 1/2 x 1\'-5" on the box, welded to the column')
    else: f.flat(-tl, tl, -1.5, 1.75 if code in ('382B', '812B') else 1.5, T, T + .5 * IN, 'plate', 'PL 1/2" on the box, welded to the column' if code in ('382B', '812B') else 'PL 3 x 1/2 x 2\'-8" on the box, welded to the column')
    for q in (-1, 1):
        f.flat(q * st - .1875, q * st + .1875, -1.2, 2.5, B + .5 * IN, T - .5 * IN, 'stiffener', 'stiffener PL 3/8" in the box, over the seat\'s')
        for a in ((6.5, 9.5) if code == '382A' else (2., 4.2)): f.up(q * a, .75, B - .5 * IN, .75, 1. * IN, '4 - 3/4" erection bolts', False)
    if code != '382A': f.flat(-6, 6, 3., 3.5, ym - 6 * IN, ym + 6 * IN, 'plate', 'PL 12 x 1/2 x 1\'-0" on the box\'s web, over the notch at the erection bolts')
    w = 'on the box\'s inner web, C.P. to the column, slotted 2"'; src = s.src; f8 = Fr(s, f.o, (0., -sg), (o, 0.), code, '', col); s.src = src; s.n['nodes'] -= 1
    notched(f8, -3., .75, h, 8., 6., 5., ym, 'PL 8 x 3/4 x 1\'-0" ' + w)
    if code == '812B': notched(f, -3., .875, h, 14., 6., 6., ym, 'PL 12 x 7/8 x 1\'-2" ' + w)
    else: notched(f, -3., .75, h, *{'382A': (8., 6., 5.), '382B': (12., 7., 6.), '382C': (11., 6., 5.)}[code], ym, {'382A': 'PL 8 x 3/4 x 1\'-0" ', '382B': 'PL 12 x 3/4 x 1\'-2" ', '382C': 'PL 11 x 3/4 x 1\'-0" '}[code] + w)
    if code in ('382B', '812B'):
        for g in (f, f8):
            for y0, y1 in ((T, T + .75 * IN), (B - .75 * IN, B)): g.flat(h, h + 5, -4.5, -.5, y0, y1, 'plate', 'PL 4 x 3/4 x 5" on the box\'s flange, C.P. to the column') if g is f8 else None
    if code == '382A': return at701(s, f, h, al, cc, far, T, o)
    # ------------------------------------------------------------ the 16WF40 outside and the core's 16WF50 inside, on one line
    W5, W4 = '16WF50', '16WF40'; d5, b5, t5, w5 = F.SH[W5]; d4, b4, t4, w4 = F.SH[W4]; B5, B4 = T - d5 * IN, T - d4 * IN
    f.flat(al - .1875, al + .1875, -2.5, 2.5, B + .5 * IN, T - .5 * IN, 'stiffener', 'stiffener PL 3/8" in the box, in the 16WF\'s line')
    if code == '812B':                                               # over the stub's 10WF45, which comes with the braces (f2_core.stub812): the plate over both 16WFs and the box, the web's
        P = [(al + 3.5, 11.3), (al - 3.5, 11.3), (h, -1.6), (h, far + .1), (al - 3.5, -22.2), (al + 3.5, -22.2)]; f.cut(P, T, T + .875 * IN, 'gusset', 'PL 7/8" over the box and both 16WFs, F.P. to the column', names=('col',)); Y = B5
        f.flat(al - b4 / 2, al + b4 / 2, -4., cc + 20., Y, B, 'filler', f'filler PL {(B - Y) / IN:.2f}" under the box and the 16WF40')
        for a in (al - 2, al + 2):
            for q in (6.5, 9.5): f.up(a, q, T + .875 * IN, .875, (.875 + t4) * IN, 'the 16WF40, 2 - 7/8" ea. side top and bottom'); f.up(a, q, Y - .618 * IN, .875, .618 * IN + B - Y + t4 * IN, 'the 16WF40, 2 - 7/8" ea. side top and bottom', False)
            for q in (1.5, -1.5, -4.5, -9., -12.): f.up(a, cc + q, T + .875 * IN, 1., (.875 + t5) * IN, 'the 16WF50, 5 - 1" ea. side')
        y5 = T - d5 / 2 * IN; h1 = al - w5 / 2 - .5; s.upright(f.p(0, far - .3125), f.u, [(a * IN, y5 + q * IN) for a, q in ((h - 5, -8.05), (h, -8.05), (h + 2, -7.05), (h1, -7.05), (h1, 7.05), (h + 2, 7.05), (h, 8.05), (h - 5, 8.05))], .625 * IN, 'plate', 'PL 5/8" on the column\'s side, 5" along it, to the plate on the 16WF50\'s web')
        f.flat(h1, h1 + .5, far - 8.7, far + .3, y5 - 6.5 * IN, y5 + 6.5 * IN, 'plate', 'PL 9 x 1/2 x 1\'-1" on the 16WF50\'s web, 6 - 1", slotted holes')
        for q in (2.1, 5.4):
            for i in (-3.5, 0, 3.5): f.side(h1, far - q, y5 + i * IN, 1., .5 + w5, 'the 16WF50\'s web, 6 - 1"', 'a', 1)
        w = 'L 3 x 4 x 7/16 on the plate at the box, 4 - 7/8" in the 16WF50\'s web'; a0, c0 = al + w5 / 2, -3.875; f.flat(a0, a0 + 3, c0 - .4375, c0, ym - 5.5 * IN, ym + 5.5 * IN, 'angle', w); f.flat(a0, a0 + .4375, c0 - 4, c0 - .4375, ym - 5.5 * IN, ym + 5.5 * IN, 'angle', w)
        for i in range(4): f.side(a0 + .4375, c0 - 2.6, ym + (i - 1.5) * 3 * IN, .875, .4375 + w5, w, 'a', -1)
        return
    if code == '382B':
        P = [(al + 3.5, 12.1), (al - 3.5, 12.1), (h, -1.6), (h, far + .1), (al - 3.5, cc - 12.2), (al + 3.5, cc - 12.2)]; f.cut(P, T, T + .75 * IN, 'gusset', 'PL 3/4" over the box and both 16WFs, F.P. to the column', names=('col',))
        e = '8WF48'; d8, b8, t8, w8 = F.SH[e]; c0, c1 = cc - 12., cc + 20.; Y = B5
        f.flat(al - b8 / 2, al + b8 / 2, c0, c1, Y - t8 * IN, Y, 'bracket:flange', '8WF48 under the box and both 16WFs, 1\'-8" out and 1\'-0" in from the column\'s centre'); f.flat(al - b8 / 2, al + b8 / 2, c0, c1, Y - d8 * IN, Y - (d8 - t8) * IN, 'bracket:flange', '8WF48'); f.flat(al - w8 / 2, al + w8 / 2, c0, c1, Y - (d8 - t8) * IN, Y - t8 * IN, 'bracket:web', '8WF48')
        f.flat(al - b4 / 2, al + b4 / 2, -4., c1, Y, B, 'filler', f'filler PL {(B - Y) / IN:.2f}" under the box and the 16WF40')
        for a in (al - 2, al + 2):
            for q in (6.5, 9.5): f.up(a, q, T + .75 * IN, .875, (.75 + t4) * IN, 'the 16WF40, 2 - 7/8" ea. side top and bottom'); f.up(a, q, Y - t8 * IN, .875, t8 * IN + B - Y + t4 * IN, 'the 16WF40, 2 - 7/8" ea. side top and bottom', False)
            for i in range(5): f.up(a, cc + 1.5 - 3 * i, T + .75 * IN, 1., (.75 + t5) * IN, 'the 16WF50, 5 - 1" @ 3" ea. side')
        y = Y - d8 * IN; f.flat(h, h + 12, cc - 10, cc + 10, y - .75 * IN, y, 'seat', 'PL 3/4" under the 8WF48, F.P. to the column, 5 - 1" ea. side')
        for q in (-5.5, 5.5): f.flat(h, h + 8, cc + q - .375, cc + q + .375, y - 15.75 * IN, y - .75 * IN, 'stiffener', 'PL 8 x 3/4 x 1\'-3" under it')
        for a in (al - 2.75, al + 2.75):
            for q in (-8, -3, 0, 3, 8): f.up(a, cc + q, y - .75 * IN, 1., (.75 + t8) * IN, 'the 8WF48, 5 - 1" ea. side', False)
        return
    # 382C
    for y0, y1, lo, dn in ((T, T + .5 * IN, -12.1, True), (B4 - .5 * IN, B4, -1.45, False)):
        f.flat(al - 3.5, al + 3.5, lo, 10.5, y0, y1, 'gusset', f'PL 1/2" {"over the box and both 16WFs" if dn else "under the box and the 16WF40"}')
        for a in (al - 2, al + 2):
            for q in (6.05, 8.95) + ((-7.2, -10.1) if dn else ()): f.up(a, q, y1 if dn else y0, .875, (.5 + (t4 if q > 0 else t5)) * IN, 'the 16WFs, 2 - 7/8" ea. side' + (' top only' if q < 0 else ''), dn)
    y = B5; f.flat(h, h + 10, far - 5.7, -1.5, y - .625 * IN, y, 'seat', 'PL 5/8" under the 16WF50, C.P. to the column, 8 - 1"'); f.flat(al - 3.5, al + 3.5, -4., -1.5, y, B, 'filler', f'filler PL {(B - y) / IN:.2f}" under the box')
    f.flat(h, h + 8, cc - 5.125 - .3125, cc - 5.125 + .3125, y - 12.625 * IN, y - .625 * IN, 'stiffener', 'PL 8 x 5/8 x 1\'-0" under it')
    for a in (al - 2, al + 2):
        for q in (0, 3, 8, 11): f.up(a, cc - q, y - .625 * IN, 1., (.625 + t5) * IN, 'the 16WF50\'s seat, 8 - 1"', False)
    f.flat(al + w4 / 2, al + w4 / 2 + .375, 3., 8., ym - 5.75 * IN, ym + 5.75 * IN, 'splice', 'PL 3/8" on the box\'s web, 4 - 3/4" @ 3" in the 16WF40\'s web')
    for i in range(4): f.side(al + w4 / 2 + .375, 6.2, ym + (i - 1.5) * 3 * IN, .75, .375 + w4, 'the 16WF40\'s web, 4 - 3/4" @ 3"', 'a', -1)


def at701(s, f, h, al, cc, far, T, o):
    """382A: the 16WF40 stands on the seat between the two boxes; the 16WF50 passes the column's end to 2" past its centre, on its own seat"""
    d5, b5, t5, w5 = F.SH['16WF50']; d4, b4, t4, w4 = F.SH['16WF40']; B = T - 16 * IN; Y = T - d5 * IN
    f.flat(-5, 5, 5., 8.6, B - .5 * IN, B, 'seat', 'the seat on out under the 16WF40 (its outline there faint on the sheet: ASSUMED), 3 - 7/8" ea. side'); f.flat(-3, 3, -1.5, 1.5, T, T + .5 * IN, 'plate', 'PL 1/2" on the 16WF40, welded to the column')
    for a in (-2, 2):
        for q in (.9, 3.9, 6.9): f.up(a, q, B - .5 * IN, .875, (.5 + t4) * IN, 'the 16WF40, 3 - 7/8" ea. side', False)
    w = 'PL 5/8" under the 16WF50, C.P. to the column, 7 - 7/8"'; f.flat(h, al + 4.7, far, -1.5, Y - .625 * IN, Y, 'seat', w); f.flat(h - 3.2, al + 4.7, far - 8.5, far, Y - .625 * IN, Y, 'seat', w)
    f.flat(h, h + 3.5, cc - 5.8125, cc - 5.1875, Y - 8.625 * IN, Y - .625 * IN, 'stiffener', 'PL 5/8 x 0\'-8" under it'); g = 1.75
    f.flat(h, al + 3.5, -4., -1.5, Y, B, 'filler', f'filler PL {(B - Y) / IN:.2f}" under the box')
    for q in (0, 3, 8, 11, 14): f.up(al + 2, cc - q - (0 if q else 0), Y - .625 * IN, .875, (.625 + t5) * IN, w, False)
    for q in (11, 14): f.up(al - 2, cc - q, Y - .625 * IN, .875, (.625 + t5) * IN, w, False)
    w = 'L 3 x 3 x 3/8 x 0\'-7" on the 16WF50, welded to it and to the column'; f.flat(h - 4, h + 3, far - 3, far, T, T + .375 * IN, 'angle', w); f.flat(h - 4, h, far - .375, far, T + .375 * IN, T + 3 * IN, 'angle', w)


def corner(s, f, h, T):
    """383A: the box's end 1'-9" along the corner column, the two 15["""
    B = T - 16 * IN; ym = T - 8 * IN
    f.flat(4, 26, -1.5, 5, B - .5 * IN, B, 'seat', 'PL 6 1/2 x 1/2 x 1\'-10" under the box, C.P. to the column'); f.flat(5, 26, -1.5, .5, T, T + .5 * IN, 'plate', 'PL 2 x 1/2 x 1\'-9" on the box, welded to the column')
    for a in (5.5, 24.5): f.flat(a - .25, a + .25, -1.5, 4, B - 12.5 * IN, B - .5 * IN, 'stiffener', 'PL 5 1/2 x 1/2 x 1\'-0" under it, 1\'-7" apart')
    for a in (8.5, 12.): f.up(a, .75, B - .5 * IN, .75, 1. * IN, '2 - 3/4" erection bolts', False)
    f.flat(24.5 - .1875, 24.5 + .1875, -1.2, 2.5, B + .5 * IN, T - .5 * IN, 'stiffener', 'stiffener PL 3/8" in the box')
    k = min((o for o in s.J['members'] if o['shape'] == '15CH40.0'), key=lambda o: min(abs(f.ac(*o[e])[0] - 30) + abs(f.ac(*o[e])[1] + 4) for e in 'ab')); cd, cb, ct, cw = shape(s, k); mid = f.ac(*k['a'])[0]; back = mid + cb / 2; wi = back - cw
    f.flat(wi - .1875, wi + .1875, -2.5, 2.5, B + .5 * IN, T - .5 * IN, 'stiffener', 'stiffener PL 3/8" in the box, in the channels\' line')
    f.flat(26, 30, -3.625, -3, ym - 6 * IN, ym + 6 * IN, 'plate', 'PL 4 x 5/8 x 1\'-0" on the box\'s inner web, C.P. to the column'); r = back - 2.
    for c0, c1 in ((4.5, 10.9), (-13.1, -4.5)): f.flat(back - 3.5, back, c0, c1, B, T - 15 * IN, 'filler', 'filler PL 1" under the channel')
    for y0, y1, dn in ((T, T + .625 * IN, True), (B - .625 * IN, B, False)):
        f.flat(back - 3.9, back + .1, -13.1, 10.9, y0, y1, 'gusset', f'PL 4 x 5/8 x 2\'-0" {"over" if dn else "under"} the box and both channels')
        for q in (6, 9, -5.7, -8.7, -11.7): f.up(r, q, y1 if dn else y0, .875, (.625 + (0 if dn else 1) + ct) * IN, 'the channels\' flanges, 2 - 7/8" outside, 3 - 7/8" inside', dn)
    for q, d, n in ((1, .75, '3 - 3/4"'), (-1, .875, '3 - 7/8"')):
        w = f'PL 3 1/2 x 3/8 x 0\'-9" on the box\'s web, {n} @ 3" in the channel\'s web'; tw = cw if q < 0 else F.SH['15CH33.9'][3]; e = back - tw if q < 0 else back - F.SH['15CH33.9'][3]
        f.flat(e - .375, e, *sorted((q * 3., q * 6.5)), ym - 4.5 * IN, ym + 4.5 * IN, 'splice', w)
        for i in (-3, 0, 3): f.side(e - .375, q * 5.35, ym + i * IN, d, .375 + tw, w, 'a', 1)


# ---------------------------------------------------------------------------------------------------------------- the outer channels
def outer(s, FL, T):
    """789 - 797: the struts and the corner pieces on the 15[33.9s 2'-2" out"""
    M = s.J['members']; ch = [o for o in M if o['no'] in (2941, 2942, 2943, 2944)]; OUT = ch[0]['top']; cd, cb, ct, cw = F.SH['15CH33.9']; xb = abs(ch[0]['a'][0]) + cb / 2 * IN; IN_ = xb - (cw + .02) * IN     # the channels' backs, their webs' inner faces
    d_ = {3: ('790', '796', '793'), 4: ('791', '797', '794'), 5: ('789', '795', '792'), 6: ('791', '797', '794')}[FL]
    def ang(o, z, sd, q, hung, d, code, sheet, tw, n='16WF40'):
        """L 4 x 3 x 3/8 x 0'-6" on a channel's web at (x = o * IN_, z), its 4" leg along what comes in, 2 bolts"""
        y1 = OUT - 1.6 * IN if FL == 3 else T - 5 * IN if FL != 5 else T - 16.9 * IN; y0 = y1 - 6 * IN; w = f'L 4 x 3 x 3/8 x 0\'-6" on the channel\'s web, welded, 2 - {F_(d)} in {n}'; f = Fr(s, (o * IN_, z), (0., float(sd)), (-float(o), 0.), code, sheet); r = tw / 2
        if q >= 0: f.flat(r, r + .375, .375, 4., y0, y1, 'angle', w); f.flat(r, r + 3, 0, .375, y0, y1, 'angle', w)
        if q:
            for y in (y0 + 1.5 * IN, y0 + 4.5 * IN): f.side(r + .375, 2.5, y, d, tw + .375 * abs(q), w, 'a', -1)
        return y0, y1, f
    F_ = lambda d: '7/8"' if d == .875 else '3/4"'
    for m in M:
        if m['no'] is not None: continue
        if m['shape'] == '16WF40':                                    # the struts: 789, 790, 791
            o = -1 if m['a'][0] < 0 else 1; z = m['a'][1]; tw = F.SH['16WF40'][3]; split = abs(abs(z) - 23.54) < .1; e = 'a' if o < 0 else 'b'; end = abs(m[e][0])
            if FL == 5:
                f = Fr(s, (o * end, z), (0., 1.), (float(o), 0.), d_[0], '6-AB1-302'); tw = .375; f.flat(-.1875, .1875, -7.5, (IN_ - end) * 12 - .5, T - 24 * IN, T - 16 * IN, 'plate', 'PL 3/8" under the 16WF40, welded')
            for sd, q_ in (((1, 0), (-1, 0), (1, -2)) if split else ((1, 1),)): ang(o, z, sd, q_, FL == 5, .875, d_[0], '6-AB1-302', tw)
        elif m['shape'] == '12CH20.7' and abs(m['a'][0]) > 66: chan(s, m, FL, T, OUT, IN_, d_[1])
        elif m['shape'] == '15CH33.9':
            o = -1 if m['a'][0] < 0 else 1; ax = 0 if abs(m['a'][1] - m['b'][1]) < .01 else 1; bk = m['back']
            if ax == 1: continue
            zb = m['a'][1] + bk * cb / 2 * IN; ze = zb - bk * cw / 2 * IN; to = [m['ends'][k]['to'] for k in 'ab']
            if 'box' in to:                                           # the return on the 15[40's line, on the outer channel (its web is what the bolts take)
                e = 'a' if o < 0 else 'b'; end = abs(m[e][0]); tw = cw; zz = ze
                if FL == 5:
                    f = Fr(s, (o * end, ze), (0., 1.), (float(o), 0.), d_[2], '6-AB1-303'); f.flat(-.1875, .1875, -7.5, (IN_ - end) * 12 - .5, T - 24 * IN, T - 15 * IN, 'plate', 'PL 3/8" under the return channel, welded'); tw = .375
                ang(o, zz, -1 if o * 0 + (1 if zb < 0 else -1) > 0 else 1, 1, FL == 5, .875, d_[2], '6-AB1-303', tw, 'the return')
            elif 'col' in to: loose(s, m, FL, T, OUT, d_[2])


def chan(s, m, FL, T, OUT, IN_, code):
    """795 - 797: a 12[20.7 between the box and the outer channel"""
    o = -1 if m['a'][0] < 0 else 1; bk = m.get('back', 1); dp, bf, tf, tw = shape(s, m); z = m['a'][1] + bk * bf / 2 * IN; f = Fr(s, (o * XB, z), (0., float(bk)), (float(o), 0.), code, '6-AB1-304'); ts = m['top']; back = (IN_ - XB) * 12 + .4; w = '3 - 3/4" @ 3" each end'
    # (the plates stand on the channel's back, the bolts' heads on them)
    y = [ts - v * IN for v in ((2.9, 5.9, 8.9) if FL in (4, 6) else (2., 5., 8.) if FL == 3 else (1.5, 4.5, 7.5))]; f.flat(0, .375, 3., 6.4, y[2] - 1.5 * IN, y[0] + 1.5 * IN, 'plate', f'PL 3/8" on the box\'s web, {w}')
    for q in y: f.side(.375, 5.1, q, .75, .375 + tw, w, 'a', -1)
    f.cut((.1875, .5625, -2.5, 2.5), T - 15.5 * IN, T - .5 * IN, 'stiffener', 'stiffener PL 3/8" in the box'); y0, y1 = OUT - (15 - .65) * IN, OUT - .65 * IN
    f.flat(0, .375, back - 3.35, back - .4, y0, y1, 'stiffener', 'stiffener PL 3/8" in the channel')
    if FL == 5:
        b = ts - 12 * IN; f.flat(-.375, 0, back - 7.8, back - .9, b - 9 * IN, b, 'plate', 'PL 3/8" under the 12[, welded')
        for q in (3.1, 7.3): f.side(.375, back - 2.25, b - q * IN, .875, .75, '2 - 7/8"', 'a', -1)
    else:
        for q in ([ts - v * IN for v in (3.9, 6.9, 9.9)] if FL == 3 else y): f.side(.375, back - 2.25, q, .75, .375 + tw, w, 'a', -1)


def loose(s, m, FL, T, OUT, code):
    """792 - 794: round the corner column: the piece on its side (L 5 x 3 1/2), the corner, the piece along it on the return, and the brace"""
    cd, cb, ct, cw = F.SH['15CH33.9']; o = -1 if m['a'][0] < 0 else 1; bk = m['back']; e = next(k for k in 'ab' if m['ends'][k]['to'] == 'col'); c = CB[m['ends'][e]['id']]; z = m['a'][1] + bk * cb / 2 * IN; q = -bk      # q: from the back toward the toes (along z)
    f = Fr(s, (c['x'] + o * c['sx'] / 2, z), (0., float(q)), (float(o), 0.), code, '6-AB1-303', m['ends'][e]['id']); ym = OUT - 7.5 * IN; w = 'L 5 x 3 1/2 x 3/8 on the column\'s side, welded, 3 - 3/4"'
    f.flat(cw, cw + 3.5, 0, .375, ym - 5.5 * IN, ym + 5.5 * IN, 'angle', w); f.flat(cw, cw + .375, .375, 5, ym - 5.5 * IN, ym + 5.5 * IN, 'angle', w)
    for i in (-4, 0, 4): f.side(cw + .375, 2.6, ym + i * IN, .75, cw + .375, w, 'a', -1)
    B = min((k for k in s.J['members'] if k['shape'] == '15CH33.9' and abs(k['a'][0] - k['b'][0]) < .01 and k['no'] is None and k['a'][0] * o > 0), key=lambda k: abs(k['a'][1] - z) if k['a'][1] * z > 0 else 99)
    xo = f.ac(B['a'][0] + o * cb / 2 * IN, z)[1]; xi = xo - cw; w = 'L 4 x 3 x 3/8 x 0\'-6", 2 - 3/4"'                                                   # the long piece's back and web
    f.flat(cw, cw + .375, xi - 3, xi, ym - 3 * IN, ym + 3 * IN, 'angle', w + ' at the corner'); f.flat(cw + .375, cw + 4, xi - .375, xi, ym - 3 * IN, ym + 3 * IN, 'angle', w + ' at the corner')
    for y in (-1.5, 1.5): f.side(cw + .375, xi - 1.75, ym + y * IN, .75, cw + .375, w, 'a', -1)
    r = next(k for k in s.J['members'] if k['shape'] == '15CH33.9' and k['no'] is None and 'box' in (k['ends']['a']['to'], k['ends']['b']['to']) and k['a'][0] * o > 0 and k['a'][1] * z > 0); zr = f.ac(0, r['a'][1] + r['back'] * cb / 2 * IN)[0]; wr = zr - cw          # the return's back; its toes toward the column
    end = max(f.ac(*B[k])[0] for k in 'ab'); d3 = {3: 0, 5: 0}.get(FL, 0); y1 = OUT - 1.6 * IN if FL == 3 else T - 5 * IN if FL != 5 else T - 16.9 * IN
    t0 = wr if FL != 5 else zr - cw / 2 - .1875; f.flat(t0 - .375, t0, xi - 3, xi, y1 - 6 * IN, y1, 'angle', w + ' on the return'); f.flat(t0 - 4, t0 - .375, xi - .375, xi, y1 - 6 * IN, y1, 'angle', w + ' on the return')
    for y in (1.5, 4.5): f.side(t0 - .375, xi - 1.75, y1 - y * IN, .75, cw + .375 if FL != 5 else .75, w, 'a', 1)
    # the brace: 6" in from the column's end
    a = f.ac(0, c['z'] - q * c['sz'] / 2)[0] + 6.; P1, P2 = (1.9, OUT - 24.2 * IN), (xo - 2.3, OUT - 5.2 * IN)
    f.flat(a - .1875, a + .1875, xo - 5.4, xi, OUT - 14.35 * IN, OUT - .65 * IN, 'plate', 'PL 5 x 3/8" in the channel, 2 - 3/4"'); f.flat(a - .1875, a + .1875, 0, 4.5, OUT - 27 * IN, OUT - 21 * IN, 'plate', 'PL 4 1/2 x 3/8 x 0\'-6", C.P. to the column, 2 - 3/4"')
    dx, dy = P2[0] - P1[0], (P2[1] - P1[1]) / IN; L = (dx * dx + dy * dy) ** .5; u = (dx / L, dy / L); n = (-u[1], u[0]); pt = lambda t, r: (P1[0] + u[0] * t + n[0] * r, P1[1] + (u[1] * t + n[1] * r) * IN); w = '2 L 3 x 2 x 1/4, 2 - 3/4" each end'
    for sd in (-1, 1):
        f.stand(a + sd * (.1875 + .125), .25, [pt(-1.1, -1.5), pt(L + 1.1, -1.5), pt(L + 1.1, 1.5), pt(-1.1, 1.5)], 'angle', w); f.stand(a + sd * (.1875 + 1.125), 1.75, [pt(-1.1, 1.25), pt(L + 1.1, 1.25), pt(L + 1.1, 1.5), pt(-1.1, 1.5)], 'angle', w)
    for t in (0, 2.6, L - 3.3, L):
        x, y = pt(t, -.1); f.side(a + .4375, x, y, .75, .875, w, 'a', -1)


def add(s, FL, T):
    for cols in (('501', '601', '701', '801', '901', '1001'), ('508', '608', '708', '807', '908', '1008')):
        for col, code, zl in zip(cols, ('383A', '382B', '382A', '382C', '382B', '383A'), (-37.875, -23.5417, -3.125, 7.375, 23.5417, 37.875)):
            if code == '382B' and FL == 5: continue                   # 812B: with the truss
            column(s, col, code, zl, T)
    outer(s, FL, T)
