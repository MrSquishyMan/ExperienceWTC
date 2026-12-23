"""Tower A, Floor 8: the joints conn_f7.py's hook leaves (v2.12.2), called by f7_8_joints.py: the beams that butt beside a column (350C, 301A, 280A, 303A, 357B, 214A), the boxes and the 6 x 4 tubes on the
columns (296A, 385A, 388A), the beams at a column's edge (201E, 283R, 105A), the louvre posts' (102A), the 6B12s (530 - 533), the posts and the hangers (503A, 505 - 509, 512, 516, 551 - 553, 555).
Read on the page images: docs/readings/f7_8_details.md."""
import json, math, os, re
from f7_shear import snip
import f2_outer as F
from f2_outer import IN, box4
from f2_core import Fr, shape, plates
from f2_edge import member
from place import CB, CORE_P, ROOT
from connections import gage
from f7_8_joints import det, bracket, rows2, beside_z

HZ = lambda c: CB[c]['sz'] * 6
def face(f, a, y, c0=0., far=30.):
    """how far along c the column's steel starts at a"""
    for i in range(int((far - c0) * 20)):
        c = c0 + i / 20
        if any(it[3].startswith('col') for it in f.s.W.hits(f.box(a - .05, a + .05, c, c + .05), y - .01, y + .01, 1e-5)): return round(c, 3)
    return None
def L_top(f, a0, a1, cf, y, h, v, t, why):
    """an angle on a flange (top at y) and up the face at cf"""
    f.flat(a0, a1, cf - h, cf, y, y + t * IN, 'angle', why); f.flat(a0, a1, cf - t, cf, y + t * IN, y + v * IN, 'angle', why)
def L_seat(f, a0, a1, cf, y, h, v, t, why):
    f.flat(a0, a1, cf - h, cf, y - t * IN, y, 'seat', why); f.flat(a0, a1, cf - t, cf, y - v * IN, y - t * IN, 'seat', why)
def ends(s, d): return [(m, e) for m in s.J['members'] for e in 'ab' if det(m, e) == d]
def rest(s, J7):
    """what stands on Floor 7 (its members, its joints' plates)"""
    keep = [k for k in F.fixed(J7) if not k[3].startswith('col')]
    for P, a, b, nm in keep: s.W.add(P, a, b, 'F7 ' + nm)
    for p in J7['conn_parts']: s.W.add(box4(p['lo'][0], p['lo'][2], p['hi'][0], p['hi'][2]), p['lo'][1], p['hi'][1], 'F7 part ' + p['tag'])
    for q in J7['skew']['flats']: u = q['u']; s.W.add([(q['o'][0] + u[0] * a - u[1] * b, q['o'][1] + u[1] * a + u[0] * b) for a, b in q['pts']], q['e0'], q['e1'], 'F7 ' + q['tag'])
    for b in J7.get('bolts', []):
        p, c, r = b['p'], sorted((b['c0'], b['c1'])), .75 * IN
        if b['ax'] == 1: s.W.add(box4(p[0] - r, p[1] - r, p[0] + r, p[1] + r), c[0] - .6 * IN, c[1] + .6 * IN, 'F7 bolt')
    for b in J7['skew']['bolts']:
        p, r = b['p'], .8 * IN
        if abs(b['a'][1]) > .9: y = sorted((p[1], p[1] + b['a'][1] * b['grip'])); s.W.add(box4(p[0] - r, p[2] - r, p[0] + r, p[2] + r), y[0] - .8 * IN, y[1] + .8 * IN, 'F7 bolt')


# ---------------------------------------------------------------------------------------------------------------- two beams that butt beside a column
def butt350(s, col, ms, code):
    """350C: 6-AB1-157; 301A: 6-AB1-108.  A seat and a top angle at each end of the column, a plate across the butt"""
    x = ms[0][0]['a'][0]; u, n, cf = beside_z(col, x); f = Fr(s, (x, CB[col]['z']), u, n, code, {'350C': '6-AB1-157', '301A': '6-AB1-108'}[code], col); hz = HZ(col); lo = 9e9; Ts = []
    for m, e in ms:
        d, bf, tf, tw = shape(s, m); T = m['top']; B = T - d * IN; q = 1 if m['a'][1] + m['b'][1] > 2 * CB[col]['z'] else -1; g = gage(bf) / 2; lo = min(lo, d); Ts.append(tw); in_ = 3.5 if code == '350C' else 4.; a0 = q * (hz - in_)
        al = [a0 - 2 * q, a0 + 2 * q] + ([a0 - 5 * q] if code == '350C' else []); end = a0 - q * (6.5 if code == '350C' else 3.5); w = f'PL 1/2" under the beam on PL 1/2" x 1\'-0", {in_:g}" in from the column\'s edge, C.P. to the column, {len(al) * 2} - 3/4"'
        f.flat(*sorted((q * hz if code == '350C' else a0 + 3.5 * q, end)), -bf / 2, cf, B - .5 * IN, B, 'seat', w); bracket(f, a0, .5, -bf / 2, cf, B - .5 * IN, 12., w, foot=11.)
        rows2(f, al, (-g, g), B - .5 * IN, .75, (.5 + tf) * IN, w, False)
        h, v, t = (6., 4., .3125) if code == '350C' else (5., 3.5, .3125); w = f'L {"6 x 4" if h > 5 else "5 x 3 1/2"} x 5/16 x 0\'-6" on top (shimmed), 2 - 3/4"'; c_ = g if h > 5 or cf - g > 2 else g
        L_top(f, a0 - 3, a0 + 3, cf, T, h, v, t, w); rows2(f, (a0 - 1.5, a0 + 1.5), (c_,), T + t * IN, .75, (t + tf) * IN, w, True)
    T = ms[0][0]['top']; ym = T - lo / 2 * IN; tw = max(Ts); w = 'PL 3/8" across the butt, 3 - 3/4" @ 3" ea. side'; H = min(8.75, lo - 1.8)
    f.flat(-3.25, 3.25, -(tw / 2 + .375), -tw / 2, ym - H / 2 * IN, ym + H / 2 * IN, 'plate', w)
    for a in (-1.75, 1.75):
        for i in (-3, 0, 3): f.side(a, -(tw / 2 + .375), ym + i * IN, .75, .375 + tw, w)

def beside357(s, m, e):
    """357B (6-AB1-164): the 16B26 past 705, between its flanges' tips: a seat over both flanges, an angle at the web"""
    col = '705'; x = m['a'][0]; u, n, cf = beside_z(col, x); f = Fr(s, (x, CB[col]['z']), u, n, '357B', '6-AB1-164', col); d, bf, tf, tw = shape(s, m); T = m['top']; B = T - d * IN; hz = HZ(col); g = gage(bf) / 2
    f.flat(-hz, hz, -bf / 2, cf, B - .5 * IN, B, 'seat', 'PL Q 1/2" under the beam, C.P. to the column\'s flanges, 3 - 3/4" @ 3"')
    for q in (-1, 1): bracket(f, q * (hz - 1.125), .5, -bf / 2, cf, B - .5 * IN, 12., 'PL P 1/2" x 1\'-0", to 1" at its tip, on the column\'s flange')
    rows2(f, (-3, 0, 3), (-g,), B - .5 * IN, .75, (.5 + tf) * IN, 'the seat, K 3 - 3/4" @ 3"', False)
    q = -1 if m['a' if e == 'b' else 'b'][1] < CB[col]['z'] else 1; y = T - 2 * IN; w = 'L S 7 x 4 x 3/8 x 0\'-6": 7" on the column\'s flange, 4" on the web, M 2 - 3/4" @ 3"'
    f.flat(*sorted((q * hz, q * (hz + .375))), tw / 2, tw / 2 + 7, y - 6 * IN, y, 'angle', w); f.flat(*sorted((q * (hz + .375), q * (hz + 4))), tw / 2, tw / 2 + .375, y - 6 * IN, y, 'angle', w)
    for i in (1.5, 4.5): f.side(q * (hz + 2.5), tw / 2 + .375, y - i * IN, .75, .375 + tw, w, 'c', -1)

def stub280(s, ms):
    """280A (6-AB1-87): a piece of 14WF30 on 704's flange, the two beams butting on it by two angles"""
    col = '704'; x = ms[0][0]['a'][0]; u, n, cf = beside_z(col, x); cf = abs(CB[col]['x'] - x) * 12 - CB[col]['sx'] * 6; f = Fr(s, (x, CB[col]['z']), u, n, '280A', '6-AB1-87', col); T = ms[0][0]['top']; w = 'a piece of 14WF30, C.P. to the column'
    hb = max(shape(s, m)[1] for m, _ in ms) / 2; tw = max(shape(s, m)[3] for m, _ in ms)
    for y0, y1 in ((T - .383 * IN, T), (T - 13.84 * IN, T - (13.84 - .383) * IN)): f.flat(-3.365, 3.365, hb + .5, cf, y0, y1, 'stub', w)
    f.flat(-.135, .135, tw / 2 + .5, cf, T - (13.84 - .383) * IN, T - .383 * IN, 'stub', w)
    y = T - 7 * IN; w = '2 L 6 x 6 x 3/8 x 0\'-8 1/2", 6 - 3/4" in the piece\'s web and in each beam\'s'
    for m, _ in ms:
        q = 1 if m['a'][1] + m['b'][1] > 2 * CB[col]['z'] else -1; t = shape(s, m)[3]; w0 = t / 2
        f.flat(*sorted((q * .135, q * 6.135)), w0, w0 + .375, y - 4.25 * IN, y + 4.25 * IN, 'angle', w); f.flat(*sorted((q * .135, q * .51)), w0 + .375, w0 + 6, y - 4.25 * IN, y + 4.25 * IN, 'angle', w)
        for i in (-3, 0, 3):
            for a in (2.4, 4.9): f.side(q * a, w0 + .375, y + i * IN, .75, .375 + t, w, 'c', -1)
    for i in (-3, 0, 3):
        for c in (2.4, 4.9): f.side(-.51, tw / 2 + c, y + (i + .0) * IN, .75, 1.02, w, 'a', 1)

def end303(s, m, e):
    """303A (6-AB1-110): the 16B31's end across a box column's end, on a seat between its side plates"""
    A = m[e]; col = min(('504', '505', '1004', '1005'), key=lambda c: math.dist((CB[c]['x'], CB[c]['z']), A)); c = CB[col]; q = 1. if c['z'] > A[1] else -1.; f = Fr(s, (c['x'], A[1]), (1., 0.), (0., q), '303A', '6-AB1-110', col); d, bf, tf, tw = shape(s, m); T = m['top']; B = T - d * IN; g = gage(bf) / 2
    hw, t2, w1 = plates(col); ce = face(f, 0., B - 3 * IN); w = 'PL Q 1/2" on PL P 1/2" x 1\'-0", C.P. to the column, 4 - 3/4"'; f.cut((-3.5, 3.5, -bf / 2, ce), B - .5 * IN, B, 'seat', w); bracket(f, 0., .5, -bf / 2, ce, B - .5 * IN, 12., w, foot=11.)
    rows2(f, (-2, 2), (-g, g), B - .5 * IN, .75, (.5 + tf) * IN, w, False); h = ce - g + 1.25; w = 'the top clip angle (6-AB1-1), shimmed, 2 - 3/4"'; L_top(f, -2.75, 2.75, ce, T, h, 3.5, .3125, w); rows2(f, (-1.5, 1.5), (g,), T + .3125 * IN, .75, (.3125 + tf) * IN, w, True)

def end214(s, m, e):
    """214A (6-AB1-21): the 8B13's web beside 705's flange: PL P 1/2 lapping both, a fill at the flange"""
    c = CB['705']; q = 1. if m['b' if e == 'a' else 'a'][0] > m[e][0] else -1.; zf = c['z'] - c['sz'] / 2; f = Fr(s, (c['x'] + q * c['sx'] / 2, zf), (q, 0.), (0., -1.), '214A', '6-AB1-21', '705'); d, bf, tf, tw = shape(s, m); T = m['top']; y = T - d / 2 * IN; cw = f.ac(0, m['a'][1])[1] + tw / 2; w = 'PL P 1/2" over the column\'s flange and the beam\'s web, 4 + 4 - 1 1/8"'
    f.flat(-6.25, 6.75, cw, cw + .5, y - 3.1 * IN, y + 3.1 * IN, 'plate', w); f.flat(-6.25, -.05, 0, cw, y - 3.1 * IN, y + 3.1 * IN, 'filler', f'fill PL {cw:.2f}" at the column\'s flange')
    for a in (-4.6, -1.6, 2.1, 5.1):
        for i in (-1.5, 1.5): f.side(a, cw + .5, y + i * IN, 1.125, .5 + (cw + 2.25 if a < 0 else tw), w, 'c', -1)


# ---------------------------------------------------------------------------------------------------------------- beams at a column's edge
def end201(s, m, e):
    """201E (6-AB1-2.2)"""
    c = CB['805']; q = 1. if c['z'] > m[e][1] - .5 and m['b' if e == 'a' else 'a'][1] < c['z'] else -1.; zf = c['z'] - q * c['sz'] / 2; f = Fr(s, (m['a'][0], zf), (1., 0.), (0., -q), '201E', '6-AB1-2.2', '805'); d, bf, tf, tw = shape(s, m); T = m['top']; B = T - d * IN; g = gage(bf) / 2
    w = 'PL Q 1/2" on PL P 1/2" (A 0\'-10", B 0\'-5"), C.P. to the column, K 4 - 3/4"'; f.flat(-bf / 2 - .5, bf / 2 + .5, 0, 8., B - .5 * IN, B, 'seat', w); f.stand(0., .5, [(0, B - .5 * IN), (5, B - .5 * IN), (5, B - 1.5 * IN), (1, B - 10.5 * IN), (0, B - 10.5 * IN)], 'bracket', w)
    rows2(f, (-g, g), (3.5, 6.5), B - .5 * IN, .75, (.5 + tf) * IN, w, False)
    y = T - 2 * IN; sd = 1. if c['x'] > m['a'][0] else -1.; w = 'L R 3 1/2 x 3 1/2 x 5/16 x 0\'-6" on the web, L 2 - 3/4" @ 3"'; fl = lambda a0, a1, c0, c1: f.flat(*sorted((sd * a0, sd * a1)), c0, c1, y - 6 * IN, y, 'angle', w); fl(tw / 2, tw / 2 + 3.5, 0, .3125); fl(tw / 2, tw / 2 + .3125, .3125, 3.5)
    for i in (1.5, 4.5): f.side(sd * (tw / 2 + .3125), 2.1, y - i * IN, .75, .3125 + tw, w, 'a', -sd)

def tab283(s, m, e):
    """283R (6-AB1-90.8): PL P on the end of the column's side plate, beside the beam's web"""
    A = m[e]; col = m['ends'][e]['id']; c = CB[col]; q = 1. if m['b' if e == 'a' else 'a'][1] > A[1] else -1.; f = Fr(s, (A[0], c['z'] + q * c['sz'] / 2), (1., 0.), (0., q), '283R', '6-AB1-90.8', col); d, bf, tf, tw = shape(s, m); y = m['top'] - d / 2 * IN; k = -1. if A[0] > c['x'] + c['sx'] / 2 - plates(col)[1] / 2 * IN else 1.
    if CB[col]['x'] < 0 and False: k = -k
    w = 'PL P 3/8", C.P. to the end of the column\'s side plate, K 3 - 1" @ 3"'; f.flat(*sorted((k * tw / 2, k * (tw / 2 + .375))), 0, 4.25, y - min(4.5, d / 2 - .95) * IN, y + min(4.5, d / 2 - .95) * IN, 'plate', w)
    for i in (-3, 0, 3): f.side(k * (tw / 2 + .375), 2.5, y + i * IN, 1., .375 + tw, w, 'a', -k)

def end105(s, m, e):
    """105A (6-AB2-7.3): a 12B19 on a column's face"""
    A = m[e]; col = m['ends'][e]['id']; c = CB[col]; q = 1. if m['b' if e == 'a' else 'a'][1] > A[1] else -1.; f = Fr(s, (A[0], c['z'] + q * c['sz'] / 2), (1., 0.), (0., -q), '105A', '6-AB2-7.3', col); d, bf, tf, tw = shape(s, m); T = m['top']; B = T - d * IN; g = gage(bf) / 2
    w = 'seat L 7 x 4 x 7/8 x 0\'-6", welded to the column, 4 - 3/4" (3" / 3")'; L_seat(f, -3, 3, 0., B, 7, 4, .875, w); rows2(f, (-g, g), (-2.5, -5.5), B - .875 * IN, .75, (.875 + tf) * IN, w, False); w = 'top L 4 x 4 x 5/16 x 0\'-5 1/2", 2 - 3/4"'; L_top(f, -2.75, 2.75, 0., T, 4, 4, .3125, w); rows2(f, (-g, g), (-2.5,), T + .3125 * IN, .75, (.3125 + tf) * IN, w, True)

def clips(f, tw, y, nr, L, a0, why, lv=3.5, lo=4., t=.3125, back=None, d=.75, low=0.):
    """two angles at a beam's end: c = 0 the face they stand on, the beam toward +c, its web on a = 0; the face's own bolts through `back` inches"""
    for k in (-1, 1):
        f.flat(*sorted((k * tw / 2, k * (tw / 2 + t))), 0, lv, y - L / 2 * IN, y + L / 2 * IN, 'angle', why); f.flat(*sorted((k * (tw / 2 + t), k * (tw / 2 + lo))), 0, t, y - L / 2 * IN, y + L / 2 * IN, 'angle', why)
        if back:
            for i in range(nr): f.side(k * a0, t, y + (i - (nr - 1) / 2) * 3 * IN, d, t + back + (low if i == 0 else 0), why, 'c', -1)
    for i in range(nr): f.side(tw / 2 + t, lv - 1.25, y + (i - (nr - 1) / 2) * 3 * IN, d, 2 * t + tw, why, 'a', -1)

def end102(s, m, e, web):
    """102A (6-AB2-3): the std. connection on a louvre post's web"""
    A = m[e]; q = 1. if m['b' if e == 'a' else 'a'][0] > A[0] else -1.; f = Fr(s, (A[0] - q * .5 * IN, A[1]), (0., 1.), (q, 0.), '102A', '6-AB2-3', 'a louvre post'); d, bf, tf, tw = shape(s, m)
    clips(f, tw, m['top'] - (d / 2 + (.5 if ' at 338' in m['ends'][e].get('what', '') else 0)) * IN, 3, 8.5, 2.75, 'std. conn. 26.5 K: 2 L 4 x 3 1/2 x 5/16 x 0\'-8 1/2" on the post\'s web, 3 - 3/4"', back=web, low=.4375 if ' at 338' in m['ends'][e].get('what', '') else 0.)          # (at 338 the lowest go through the girt's seat angle on the web's other side)


# ---------------------------------------------------------------------------------------------------------------- boxes and tubes on the columns
def box296(s, m, e):
    A = m[e]; col = m['ends'][e]['id']; c = CB[col]; q = 1. if m['b' if e == 'a' else 'a'][1] > A[1] else -1.; f = Fr(s, (A[0], c['z'] + q * c['sz'] / 2), (1., 0.), (0., q), '296A', '6-AB1-103', col); d, bf, tf, tw = shape(s, m); T = m['top']; B = T - d * IN; h = bf / 2
    for k in (-1, 1): f.flat(*sorted((k * h, k * (h + .3125))), 0, 6, T - 15 * IN, T - 1 * IN, 'plate', 'PL P 6 x 5/16 x 1\'-2" each side of the box, welded to it and to the column')
    for y in (T - 2.25 * IN, B + 2.25 * IN): f.side(-(h + .3125), 3.25, y, .75, bf + .625, '2 - 3/4" erection bolts through PL P', 'a', 1)
    w = 'L 3 x 3 x 3/8 x 0\'-6" under the box'; f.flat(-3, 3, 0, 3, B - .375 * IN, B, 'angle', w); f.flat(-3, 3, 0, .375, B - 3 * IN, B - .375 * IN, 'angle', w)

def box385(s, m, e):
    A = m[e]; col = m['ends'][e]['id']; c = CB[col]; q = 1. if m['b' if e == 'a' else 'a'][1] > A[1] else -1.; f = Fr(s, (A[0], c['z'] + q * c['sz'] / 2), (1., 0.), (0., q), '385A', '6-AB1-192', col); d, bf, tf, tw = shape(s, m); T = m['top']; B = T - d * IN; h = bf / 2; t = .3125
    w = 'L 8 x 6 x 1 x 1\'-0" on the column, 4 - 3/4" 3" apart in the box\'s angles'; f.flat(-6, 6, 0, 8, B - 1 * IN, B, 'seat', w); f.flat(-6, 6, 0, 1, B - 6 * IN, B - 1 * IN, 'seat', w)
    for k in (-1, 1):
        w = '2 L 4 x 3 1/2 x 5/16 x 0\'-6" welded to the box, on the seat, 4 - 3/4"'; f.flat(*sorted((k * h, k * (h + 3.5))), 1.5, 7.5, B, B + t * IN, 'angle', w); f.flat(*sorted((k * h, k * (h + t))), 1.5, 7.5, B + t * IN, B + 4 * IN, 'angle', w)
        for a in (3., 6.): f.up(k * (h + 2.1), a, B + t * IN, .75, (t + 1) * IN, w)
        w = '2 L 3 x 3 x 5/16 x 0\'-4", the box\'s top to the column'; f.flat(*sorted((k * h, k * (h + t))), 0, 3, T - 4.5 * IN, T - .5 * IN, 'angle', w); f.flat(*sorted((k * (h + t), k * (h + 3))), 0, t, T - 4.5 * IN, T - .5 * IN, 'angle', w)
        o = min((o for o in s.J['members'] if o.get('kind') == 'box' and o['shape'] == 'BX6x4' for _ in [0] if min(abs(o[i][0] - (A[0] + k * 2.5 * IN)) for i in 'ab') < .02 and abs(o['a'][1] - A[1]) < 2), key=lambda o: 0, default=None)
        if not o: s.note('no tube beside the box'); continue
        ct = f.ac(*o['a'])[1]; To = o['top']; hb = 2.; w = '4 L 3 x 3 x 5/16 x 0\'-4", the tubes to the box'
        for j in (-1, 1): f.flat(*sorted((k * h, k * (h + t))), *sorted((ct + j * hb, ct + j * (hb + 3))), To - 5 * IN, To - 1 * IN, 'angle', w); f.flat(*sorted((k * (h + t), k * (h + 3))), *sorted((ct + j * hb, ct + j * (hb + t))), To - 5 * IN, To - 1 * IN, 'angle', w)
        w = 'erection seat, L 3 x 3 x 5/16 x 0\'-3" (its size ASSUMED)'; f.flat(*sorted((k * h, k * (h + 3))), ct - 1.5, ct + 1.5, To - 6.3125 * IN, To - 6 * IN, 'angle', w); f.flat(*sorted((k * h, k * (h + t))), ct - 1.5, ct + 1.5, To - 9 * IN, To - 6.3125 * IN, 'angle', w)

def tube388(s, m, e):
    """388A (6-AB1-195): the tube past a column's end: PL 1/4 on it to the side plates, an ST7B11 under it from the end plate"""
    A = m[e]; col = m['ends'][e]['id']; c = CB[col]; q = -1. if c['z'] < A[1] else 1.; f = Fr(s, (c['x'], A[1]), (1., 0.), (0., q), '388A', '6-AB1-195', col); d, bf, tf, tw = shape(s, m); T = m['top']; B = T - d * IN; h = bf / 2; hw = c['sx'] * 6; cf = abs(c['z'] - A[1]) * 12 - c['sz'] * 6; ce = face(f, 0., T)
    f.flat(-hw, hw, -h, cf, T, T + .25 * IN, 'plate', 'PL 1/4" on the tube, welded to it and to the column\'s side plates'); w = 'ST7B11 under the tube, from the column\'s end plate, 5/16 welds'
    f.cut((-2.5, 2.5, -h, ce), B - .335 * IN, B, 'tee', w); f.stand(0., .23, [(ce, B - .335 * IN), (-h, B - .335 * IN), (-h, B - 6.86 * IN), (ce, B - 6.86 * IN)], 'tee', w)


# ---------------------------------------------------------------------------------------------------------------- the 6B12s
def small(s):
    for m in s.J['members']:
        if m['shape'] != '6B12': continue
        z = m['a'][1]; T = m['top']; B = T - 6 * IN
        for e in 'ab':
            A = m[e]; q = 1. if m['b' if e == 'a' else 'a'][0] > A[0] else -1.; k = det(m, e)
            if k == '530':                                                                          # on an ST4WF8.5 piece on the crossing beam's flange
                o = min((o for o in s.J['members'] if abs(o['b'][1] - o['a'][1]) > abs(o['b'][0] - o['a'][0]) and min(o['a'][1], o['b'][1]) - .2 < z < max(o['a'][1], o['b'][1]) + .2 and abs(o['top'] - (T - 10 * IN)) < .01), key=lambda o: abs(o['a'][0] - A[0])); x = o['a'][0]
                f = Fr(s, (x, z), (q, 0.), (0., q), '530', '6-AB2-175', f'{o["no"]}'); d, bf, tf, tw = shape(s, o); w = 'a piece of ST4WF8.5 on the beam\'s flange, 2 - 3/4", welded under the 6B12'; h = bf / 2; y = o['top']; g = gage(bf) / 2
                f.flat(-h, h, -2.625, 2.625, y, y + .308 * IN, 'tee', w); f.flat(-h, h, -.115, .115, y + .308 * IN, B, 'tee', w); ws = [(o2['a'], o2['b']) for o2 in s.J['members'] if o2 is not o and abs(o2['a'][1] - o2['b'][1]) < .1 and abs(o2['top'] - o['top']) < .1]
                bad = lambda a, c: any(abs(f.p(a, c)[1] - A_[1]) < 1. * IN and min(A_[0], B_[0]) - .1 < f.p(a, c)[0] < max(A_[0], B_[0]) + .1 for A_, B_ in ws); sg = -1 if bad(g, 1.5) or bad(-g, -1.5) else 1
                for k_ in (-1, 1): f.up(k_ * g, k_ * sg * 1.5, y + .308 * IN, .75, (.308 + tf) * IN, w)
            elif k == '531':                                                                        # under the crossing beam's lower flange
                o = min((o for o in s.J['members'] if abs(o['b'][1] - o['a'][1]) > abs(o['b'][0] - o['a'][0]) and min(o['a'][1], o['b'][1]) < z < max(o['a'][1], o['b'][1]) and o['top'] > 403), key=lambda o: abs(o['a'][0] - A[0])); x = o['a'][0]; d, bf, tf, tw = shape(s, o); y = o['top'] - d * IN
                f = Fr(s, (x, z), (q, 0.), (0., q), '531', '6-AB2-175', f'{o["no"]}'); w = '2 L 3 x 2 x 1/4 on the 6B12\'s web, 2 - 3/4" in the beam\'s lower flange'; g = gage(bf) / 2; a1 = abs(A[0] - x) * 12 + 3
                for j in (-1, 1): f.flat(-bf / 2 + .25, a1, *sorted((j * .115, j * .365)), y - 3 * IN, y, 'angle', w); f.flat(-bf / 2 + .25, a1, *sorted((j * .365, j * 2.115)), y - .25 * IN, y, 'angle', w); f.up(j * g, j * 1.3, y - .25 * IN, .75, (.25 + tf) * IN, w, False)
            elif k == '532':
                c = CB[m['ends'][e]['id']]; f = Fr(s, (c['x'] - q * -1 * 0 - (-q) * -1 * 0 + (c['sx'] / 2 if q > 0 else -c['sx'] / 2), z), (0., 1.), (q, 0.), '532', '6-AB2-175', m['ends'][e]['id']); y = T - 3 * IN; w = '2 L 6 x 3 1/2 x 3/8 x 0\'-4" welded to the column, 2 - 3/4"'
                for j in (-1, 1): f.flat(*sorted((j * .115, j * .49)), 0, 6, y - 2 * IN, y + 2 * IN, 'angle', w); f.flat(*sorted((j * .49, j * 3.615)), 0, .375, y - 2 * IN, y + 2 * IN, 'angle', w)
                for c_ in (2., 4.5): f.side(.49, c_, y, .75, .98, w, 'a', -1)
            elif k == '533':                                                                        # its PL 3/8 on the angle hanger (f8_plan.py): the two bolts
                p = min((p for p in s.J['conn_parts'] if p['tag'] == 'hanger:plate'), key=lambda p: abs((p['lo'][0] + p['hi'][0]) / 2 - A[0])); f = Fr(s, ((p['lo'][0] + p['hi'][0]) / 2, z), (q, 0.), (0., q), '533', '6-AB2-175', 'the angle hanger'); w = '2 - 3/4" in PL 3/8'
                f.up(1.4 if q > 0 else -1.4, -1.1, T + .375 * IN, .75, (.375 + .279) * IN, w); f.up(-1.4 if q > 0 else 1.4, 1.1, T + .375 * IN, .75, (.375 + .279) * IN, w)


# ---------------------------------------------------------------------------------------------------------------- the posts and the hangers
def over(J, x, z, y, up, tol=.7, thru=False):
    """the member whose top (up) or underside is within 2" of y at (x, z): (member, its axis, how far beyond its web the point is, inches; to its ends, ft)"""
    best = None
    for m in J['members']:
        ax = 0 if abs(m['b'][0] - m['a'][0]) > abs(m['b'][1] - m['a'][1]) else 1; p = (x, z); lo, hi = sorted((m['a'][ax], m['b'][ax])); off = p[1 - ax] - m['a'][1 - ax]; lv = m['top'] if up else m['top'] - J['shapes'][m['shape']]['d'] * IN
        if m.get('kind') or not lo - .05 < p[ax] < hi + .05 or abs(off) > tol or abs(lv - y) > .2: continue
        k = (abs(lv - y) > .06, thru and min(p[ax] - lo, hi - p[ax]) < .3, abs(off))                    # (thru: the beam that runs on under a foot, not one that ends there)
        if best is None or k < best[0]: best = (k, (m, ax, off * 12, p[ax] - lo, hi - p[ax]))
    return best and best[1]
def foot(s, J7, p, k):
    x, z, y = p['x'], p['z'], p['e0']; t = {'552': .5, '555': .5, '553': .875}[k]; r = over(J7, x, z, y - t * IN, True, thru=True); sheet = '6-AB2-198' if k in ('553', '555') else '6-AB2-197'
    if not r: s.code, s.wp = k, (x, z); return s.note('nothing under the post')
    m, ax, off, la, lb = r; sh = J7['shapes'][m['shape']]; d, bf, tf, tw = (sh[q] for q in ('d', 'bf', 'tf', 'tw')); T = m['top']; u, n = ((1., 0.), (0., 1.)) if ax == 0 else ((0., 1.), (1., 0.)); g = gage(bf) / 2
    f = Fr(s, (x, z), u, n, k, sheet, f'the post on {m["no"]}'); yb = y - t * IN
    if k == '552':
        w = 'PL 1/2" x 1\'-0" on the beam\'s flange, 4 - 3/4", 8" apart along it'; f.flat(-6, 6, -bf / 2, bf / 2, yb, y, 'plate', w); rows2(f, (-4, 4), (-g, g), y, .75, (.5 + tf) * IN, w, True)
        if abs(z) > 53:                                                                             # "only for posts lying outside of core"
            w = 'deck shelf L 2 x 1 1/4 x 1/4 x 1\'-2" each side, 1/2" under the plate\'s top'
            for j in (-1, 1): f.flat(-7, 7, *sorted((j * bf / 2, j * (bf / 2 + .25))), y - .5 * IN, y + .75 * IN, 'angle', w); f.flat(-7, 7, *sorted((j * (bf / 2 + .25), j * (bf / 2 + 2))), y - .5 * IN, y - .25 * IN, 'angle', w)
    elif k == '553':                                                                                # off the girder's web: 4 bolts across it, a stiffener under the pipe
        o = -off; j = 1. if off > 0 else -1.; w = 'PL 7/8" on the girder\'s flange, 4 - 1" at 4" and 2 3/4"'; f.flat(-5.5, 5.5, o - 4.5, o + 4.5, yb, y, 'plate', w); rows2(f, (-4, 4), (o - 2.75, o + 2.75), y, 1., (.875 + tf) * IN, w, True)
        f.flat(-.25, .25, *sorted((o + j * tw / 2, o + j * (bf / 2 - .2))), T - (d - tf) * IN, T - tf * IN, 'stiffener', 'stiffener PL 1/2" under the post')
    else:                                                                                           # on the 33WF's flange and the end of the 14WF30 copied to it
        a = over(J7, x, z, y - 1.6 * IN, True); r2 = [q for q in J7['members'] if q['shape'] == '14WF30' and abs(q['a'][1] - z) < .1 and min(q['a'][0], q['b'][0]) - 1 < x < max(q['a'][0], q['b'][0]) + 1]
        m2 = r2[0]; q = 1. if (m2['a'][0] + m2['b'][0]) / 2 > x else -1.; f = Fr(s, (x, z), (q, 0.), (0., 1.), k, sheet, f'the post on {m["no"]} and {m2["no"]}'); s2 = J7['shapes']['14WF30']; b2, t2 = s2['bf'], s2['tf']; fe = abs(abs(x - m['a'][0]) * 12 - bf / 2) + .5; w = 'PL 1/2" on the 33WF\'s flange and the 14WF30\'s, 4 - 3/4" at 3 1/4"'
        gz = gage(b2) / 2; f.flat(-5, 5, -b2 / 2, b2 / 2, yb, y, 'plate', w); f.flat(fe, 5, -b2 / 2, b2 / 2, m2['top'], yb, 'filler', f'filler {(yb - m2["top"]) * 12:.2f}" on the 14WF30'); rows2(f, (-3.25,), (-gz, gz), y, .75, (.5 + tf) * IN, w, True); rows2(f, (3.25,), (-gz, gz), y, .75, (.5 + t2) * IN + yb - m2['top'], w, True)
def head(s, p, k):
    x, z, y = p['x'], p['z'], p['e1']; r = over(s.J, x, z, y + (.625 if k == '516' else .5) * IN, False)
    if not r: s.code, s.wp = k, (x, z); return s.note('nothing over the post')
    m, ax, off, la, lb = r; d, bf, tf, tw = shape(s, m); T = m['top']; B = T - d * IN; g = gage(bf) / 2; u, n = ((1., 0.), (0., 1.)) if ax == 0 else ((0., 1.), (1., 0.)); q = 1. if la > lb else -1.; u = (u[0] * q, u[1] * q); near = min(la, lb) * 12          # +a toward the beam's nearer end
    f = Fr(s, (x, z), u, n, k, {'516': '6-AB2-163', '503A': '6-AB2-153', '507': '6-AB2-155'}[k], f'the post under {m["no"]}'); t = (B - y) / IN; e = min(near, 5.)
    if k == '516':
        w = f'cap PL 5/8" to the beam\'s end, 2 - 5/8" 3 1/2" back'; f.flat(-5, near, -bf / 2, bf / 2, y, B, 'plate', w); rows2(f, (-3.5,), (-g, g), y, .625, (t + tf) * IN, w, False)
        for j in (-1, 1):                                                                           # the tubes' tees on a plate in the beam
            o = next((o for o in s.J['members'] if o['shape'] == 'BX6x4' and abs(o['a'][1] - z) < .1 and any(det(o, i) == '516' and abs(abs(f.ac(*o[i])[1]) - 4.25) < .6 and f.ac(*o[i])[1] * j > 0 for i in 'ab')), None)
            if not o: continue
            c = abs(min((f.ac(*o[i])[1] for i in 'ab'), key=abs)); w = 'ST4WF15.5 x 0\'-7" on the tube\'s end, 2 - 7/8" @ 4" in PL 1/2"'; y1 = T - .5 * IN; fl = lambda a0, a1, c0, c1, y0, y1, pt: f.flat(a0, a1, *sorted((j * c0, j * c1)), y0, y1, pt, w)
            fl(-4, 4, c - .433, c, y1 - 7 * IN, y1, 'tee'); fl(-.144, .144, c - 4., c - .433, y1 - 7 * IN, y1, 'tee'); snip(f, .394, .5, j * tw / 2, j * bf / 2, B + tf * IN, T - tf * IN, 'stiffener', 'PL 1/2" in the beam, welded to its web and flanges')
            for i in (1.5, 5.5): f.side(.644, j * 1.7, y1 - i * IN, .875, .788, w, 'a', -1)
    elif k == '503A':
        w = 'PL P 1/2" on the post, 2 - 3/4"'; f.flat(-5, near, -bf / 2, bf / 2, y, B, 'plate', w); g = max(g, tw / 2 + 1.5); rows2(f, (-3.5,), (-g, g), y, .75, (t + tf) * IN, w, False); f.flat(near, near + .375, -bf / 2, bf / 2, B, T, 'plate', 'PL 3/8" on the beam\'s end, 1/4 weld (its thickness ASSUMED)')
    else: w = 'PL 1/2" on the post, 4 - 3/4"'; f.flat(-5, e, -bf / 2, bf / 2, y, B, 'plate', w); rows2(f, (-3.5, 3.5), (-g, g), y, .75, (t + tf) * IN, w, False)
def hanger(s, p, k):
    x, z = p['x'], p['z']; y1 = p['e1']; s.src = ''
    if k == '512':
        y = p['e0']; r = over(s.J, x, z, y - .75 * IN, True)
        if not r: s.code, s.wp = k, (x, z); return s.note('nothing under the hanger')
        m, ax, off, la, lb = r; d, bf, tf, tw = shape(s, m); q = 1. if la > lb else -1.; near = min(la, lb) * 12; code = '508' if near < 6 else '512'; f = Fr(s, (x, z), (q, 0.), (0., 1.), code, '6-AB2-156', f'the hanger on {m["no"]}'); g = gage(bf) / 2; w = 'PL 3/4" on the beam, 4 - 7/8" A325 at 3 1/2"'
        sp = next((q for q in s.J['conn_parts'] if q['tag'].endswith('flangePL') and abs(q['lo'][1] - m['top']) < .01 and abs((q['lo'][2] + q['hi'][2]) / 2 - z) < .1 and q['lo'][0] - 5 * IN < x < q['hi'][0] + 5 * IN), None)
        if sp:                                                                                      # beside the outer line's splice (418A): one plate for both
            xj = (sp['lo'][0] + sp['hi'][0]) / 2; h = abs(x - xj) * 12; q = 1. if x > xj else -1.; f = Fr(s, (xj, z), (q, 0.), (0., 1.), '512', '6-AB2-156, -85', f'the hanger at the splice of {m["no"]}'); w = f'PL 3/4" under the hanger, carried over the splice {h:.0f}" away as its upper plate (418A), 7/8" bolts clear of the pipe (ASSUMED: the two sheets\' plates would lie in one another)'
            s.J['conn_parts'].remove(sp); in_ = lambda p, a, b: sp['lo'][0] < p[0] < sp['hi'][0] and sp['lo'][2] < p[1] < sp['hi'][2] and max(a, b) > m['top']; s.J['bolts'] = [b for b in s.J['bolts'] if not (b['ax'] == 1 and in_(b['p'], b['c0'], b['c1']))]
            for cell in s.W.g.values(): cell[:] = [it for it in cell if not (it[2] > m['top'] + .001 and it[1] > m['top'] - .3 and it[3] in ('bolt', 'part ' + sp['tag']) and in_([(it[4][0] + it[4][2]) / 2, (it[4][1] + it[4][3]) / 2], 9e9, 0))]
            al = [a for a in (2.5, 5.5, 8.5) if abs(a - h) > 3.3]; al += [a for a in (h + 3.5, h + 6.5, h + 9.5) if a > max(al, default=0) + 2.4][:max(3 - len(al), 1)]
            f.flat(-10, max(al) + 1.5, -bf / 2, bf / 2, y - .75 * IN, y, 'plate', w); rows2(f, [-2.5, -5.5, -8.5] + al, (-g, g), y, .875, (.75 + tf) * IN, w, True)
        else: f.flat(-5, min(near, 5.), -bf / 2, bf / 2, y - .75 * IN, y, 'plate', w); rows2(f, (-3.5, 3.5), (-g, g), y, .875, (.75 + tf) * IN, w, True)
    else:
        for m in s.J['members']:
            for e in 'ab':
                if det(m, e) != '509A' or math.dist(m[e], (x, z)) > .5: continue
                q = 1. if m['b' if e == 'a' else 'a'][0] > m[e][0] else -1.; f = Fr(s, (x, z), (q, 0.), (0., 1.), '509A', '6-AB2-157', f'the hanger beside {m["no"]}'); d, bf, tf, tw = shape(s, m); nr = 5 if d > 15 else 3; L = nr * 3 - (.25 if nr == 5 else .6); y = m['top'] - d / 2 * IN; w = f'PL 3/8" on the pipe, {nr} - 3/4" @ 3"' + ('' if nr == 5 else ' (the sheet\'s 5 do not go in a 10WF21)')
                if d < 15: f.flat(2.0, 7.0, tw / 2, tw / 2 + .375, y - L / 2 * IN, y + L / 2 * IN, 'plate', w); [f.side(5.5, tw / 2 + .375, y + (i - (nr - 1) / 2) * 3 * IN, .75, .375 + tw, w, 'c', -1) for i in range(nr)]; continue
                near = [b for b in s.J['bolts'] if b['ax'] == 2 and abs(b['c0'] - z) < .2 and math.dist(b['p'], (x, y)) < 1. and min(b['p'][1] for b in [b]) > 0]; ab = min(f.ac(b['p'][0], z)[0] for b in near); ys = sorted({b['p'][1] for b in near}); sd = -1. if near[0]['c0'] > z else 1.; tl = abs(near[0]['c0'] - near[0]['c1']) - tw * IN      # the beam that frames in beside the hanger: its angle's inner bolts are the plate's too
                w += '; two of them through the angle of the beam behind it'; ys = sorted({ys[-1] - i * 3 * IN for i in range(-1, 5)}, reverse=True); ys = [v for v in ys if m['top'] - 1.6 * IN > v > m['top'] - (d - 1.6) * IN][:5]
                for b in list(s.J['bolts']):
                    if b in near and abs(f.ac(b['p'][0], z)[0] - ab) < .1: s.J['bolts'].remove(b)
                for cell in s.W.g.values(): cell[:] = [it for it in cell if not (it[3] == 'bolt' and abs(f.ac((it[4][0] + it[4][2]) / 2, (it[4][1] + it[4][3]) / 2)[0] - ab) < .1 and abs((it[4][1] + it[4][3]) / 2 - z) < .3 and abs(it[2] - y) < 1.)]
                f.flat(2.0, ab + 1.25, *sorted((sd * tw / 2, sd * (tw / 2 + .375))), min(ys) - 1.25 * IN, max(ys) + 1.25 * IN, 'plate', w); top = {b['p'][1] for b in near}
                for v in ys: f.side(ab, sd * (tw / 2 + .375), v, .75, .375 + tw + (tl / IN if any(abs(v - t) < .01 for t in top) else 0), w, 'c', -sd)
    ew = y1 > 412.4                                                                                 # (v2.13.2: under the two 8B13s of Floor 9 that run east - west, the plate along them)
    f = Fr(s, (x, z), (0., 1.) if ew else (1., 0.), (1., 0.) if ew else (0., 1.), '551', '6-AB2-197', 'the hanger\'s head'); from f7_8_posts import width9; h_ = 2. if ew else width9(x, z) / 2; f.flat(-h_, h_, -6, 6, y1, y1 + .75 * IN, 'plate', 'PL 3/4" x 1\'-0" under Floor 9\'s beam, as wide as it, 4 - 3/4" 8" apart (the bolts with Floor 9\'s steel)')


# ---------------------------------------------------------------------------------------------------------------- Floor 8
def before(J):
    M8 = {m['no']: m for m in J['members']}; m = M8[4469]; h = .375 * IN; m['b'][0] = round(m['b'][0] - h, 5)               # 386A: the tube's end back by its end plate, on the 12B22's web; PL P behind the web at its bolts
    drop = []
    for p in J['conn_parts']:
        if p['tag'] == 'conn:4469b:endPL': p['lo'][0] = round(p['lo'][0] - h, 5); p['hi'][0] = round(p['hi'][0] - h, 5)
        if p['tag'] == 'conn:4394b:plate' : p['lo'][1] = round(p['lo'][1] + .18, 5); p['hi'][1] = round(p['hi'][1] + .18, 5)
        if p['tag'] in ('conn:2364b:angle', 'conn:2365a:angle'):                                       # the leg beside the hanger's pipe
            for k in ('lo', 'hi'):
                if abs(p[k][0]) < 3.5: p[k][0] = math.copysign(3.505, p[k][0])
        if p['tag'].endswith(':stiffener') and '516' in p['src']:                                       # clear of the web's fillets
            i = int(re.match(r'm(\d+)', p['g'])[1]); o = J['members'][i]; ax = 0 if abs(o['b'][0] - o['a'][0]) > abs(o['b'][1] - o['a'][1]) else 1; k = min(('lo', 'hi'), key=lambda k: abs(p[k][2 - 2 * ax] - o['a'][1 - ax])); p[k][2 - 2 * ax] = round(p[k][2 - 2 * ax] + (.075 if k == 'lo' else -.075) * IN, 5)
    for b in J['bolts']:
        if b['src'].startswith('91 (') and abs(b['p'][0] + 14.61991) < .001 and b['ax'] == 2: drop.append(b)          # 91's 450 before 4636's web: its two upper bolts are 4636's own, through both legs
        elif b['src'].startswith('4636 (') and b['ax'] == 2 and abs(b['p'][0] + 14.76033) < .001 and b['c0'] > -40: b['p'][0] = -14.6395; k = 'c0' if b['c0'] > b['c1'] else 'c1'; b[k] = -38.06179; b['src'] += ' + 91 (one bolt through both legs, back to back, RULES 114)'
        elif '386A' in b['src'] and b['src'].startswith('4394'): drop.append(b)
        elif '386A' in b['src'] and b['src'].startswith('4469'): b['c0'] = round(-13.5111 - h, 5); b['c1'] = -13.4478 if b['p'][1] < -3.2 else -13.4895
    J['bolts'] = [b for b in J['bolts'] if not any(b is d for d in drop)]
    for no, e in ((2364, 'b'), (2365, 'a')): M8[no]['ends'][e].update(bf=.15, cope_bot=.05)            # (509A's lowest nut)
    for m in J['members']:
        for e in 'ab':
            d = det(m, e); o = m['b' if e == 'a' else 'a']; ax = 0 if abs(o[0] - m[e][0]) > abs(o[1] - m[e][1]) else 1; q = 1 if o[ax] > m[e][ax] else -1
            if d == '509A' and m['shape'] == '16B26': m[e][ax] = round(m[e][ax] - q * .25 * IN, 5)                        # (its bolts stand on the angle's line beside the pipe)
            if d == '503A' and m['ends'][e].get('to') == 'beam': m['ends'][e]['bf'] = max(m['ends'][e].get('bf') or 0, .2)
            if d in ('283R', '105A', '201E', '385A', '532') and m['ends'][e].get('to') == 'col': m[e][ax] = round(m[e][ax] + q * .5 * IN, 5)          # "1/2" off the column, as drawn
def add(s, J):
    p7 = os.path.join(os.environ.get('OUT') or os.path.join(ROOT, 'data', 'tower_a'), 'f7_framing.json'); J7 = json.load(open(p7, encoding='utf-8')); rest(s, J7)
    by = {}
    for d in ('350C', '301A'):
        for m, e in ends(s, d): c = min(CORE_P, key=lambda k: math.dist((CB[k]['x'], CB[k]['z']), m[e])); by.setdefault((c, d), []).append((m, e))
    for (c, d), ms in by.items(): butt350(s, c, ms, d)
    stub280(s, ends(s, '280A'))
    for d, fn in (('357B', beside357), ('214A', end214), ('201E', end201), ('283R', tab283), ('105A', end105), ('296A', box296), ('385A', box385), ('388A', tube388)):
        for m, e in ends(s, d):
            if d != '385A' or m['ends'][e].get('to') == 'col': fn(s, m, e)
    for m, e in ends(s, '303A'):
        if m['shape'] == '16B31': end303(s, m, e)
    for m, e in ends(s, '102A') + [q for q in ends(s, '103A') if q[0]['shape'] == '12WF27']: end102(s, m, e, .403 if '18WF64' in m['ends'][e].get('what', '') else .335)
    small(s)
    from f7_8_posts import PIPES, KINDS
    for p, (a, b) in zip(PIPES, KINDS):
        if b == '551': hanger(s, p, a)
        else: foot(s, J7, p, a); head(s, p, b)
    import f8_louvre; f8_louvre.add(s, J7)
