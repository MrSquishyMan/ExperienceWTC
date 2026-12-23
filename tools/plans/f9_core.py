"""Tower A, Floor 9: the joints inside the core (v2.13.2), called by f9_joints.py: the 700 line at 702, 703 and 707 (274A, 282A), the 800 line's at 802 - 806 (208C, 287E), the beams that cross at the columns' ends
(335C, 307J, 310B), the 600 line's ends (220K), the ends on the rolled columns (201A, 214A, 216A, 105A, 105D), the boxes (296A, 247A, 458B, 467C), the splice 435B.  Read: docs/readings/f9_details.md."""
import math
import f2_core as FC, f8_joints as G8
import f2_outer as F
from f2_outer import IN, box4
from f2_core import Fr, shape, plates
from f7_8_joints import det, built, bracket, rows2, across
from f7_shear import snip
from f8_joints import L_top, L_seat
from place import CB
from connections import gage

def rect(f, a, t, c0, c1, y, A, why, part='bracket'): f.stand(a, t, [(c0, y - A * IN), (c1, y - A * IN), (c1, y), (c0, y)], part, why)
def ends(s, *ds): return [(m, e) for m in s.J['members'] for e in 'ab' if det(m, e) in ds]
def done(s, *q): built(*[(m['no'], e, det(m, e)) for m, e in q])
def at(s, d, x, z, no=None): return min((q for q in ends(s, d) if no is None or q[0]['no'] == no), key=lambda q: math.dist(q[0][q[1]], (x, z)))
def swap(s, wp, code, d, why, src=None):
    """the bolts another beam's end has through the girder's web at wp, on the far side of a joint made here: taken out, given back as the joint's own list keeps them (both angles' bolts one)"""
    bs = [b for b in s.J['bolts'] if b['ax'] == 2 and abs(b['p'][0] - wp[0]) < .7 and abs((b['c0'] + b['c1']) / 2 - wp[1]) < .12]; s.J['bolts'][:] = [b for b in s.J['bolts'] if not any(b is q for q in bs)]
    for cell in s.W.g.values(): cell[:] = [it for it in cell if not (it[3] == 'bolt' and any(abs((it[4][0] + it[4][2]) / 2 - b['p'][0]) < .02 and abs((it[1] + it[2]) / 2 - b['p'][1]) < .02 and it[4][1] < wp[1] < it[4][3] for b in bs))]
    return bs

# ---------------------------------------------------------------------------------------------------------------- the 700 line
def node274(s, col):
    """702, 707: a along the 700 line from the column's centre, c out from the column's cover plate; the 16 x 4 box between the two 16WFs"""
    c = CB[col]; bx = next(q for q in ends(s, '274A') if q[0].get('kind') == 'box' and abs(q[0]['a'][0] - c['x']) < .1); T = bx[0]['top']; xb = bx[0]['a'][0]; f = Fr(s, (xb, c['z'] + c['sz'] / 2), (1., 0.), (0., 1.), '274A', '6-AB1-81 Alt., 81.1', col); hb = shape(s, bx[0])[1] / 2; B = T - 16.25 * IN
    es = sorted([q for q in ends(s, '274A') if q[0].get('kind') != 'box' and abs(q[0][q[1]][0] - xb) < .5], key=lambda q: q[0]['a'][0] + q[0]['b'][0]); cc = f.ac(*es[0][0]['a'])[1]; fw = 8.94; cv = {'702': 2.5625, '707': 2.25}[col]; yt = T + .5625 * IN; al = (5.6, 8.6, 11.6); L = 13.2; bf = max(shape(s, m)[1] for m, _ in es); out = cc + bf / 2
    f.flat(-3.95, 3.95, .1, out, T, T + .5 * IN, 'plate', 'PL V 8 x 1/2 on the box, welded to PL R'); f.flat(-hb, hb, .1, out, B, T - 16 * IN, 'filler', 'fill PL W under the box')
    f.flat(-L, L, 0, out, yt, yt + .625 * IN, 'gusset', 'PL R 5/8" over the three beams, C.P. to the column'); f.flat(-L, L, 0, out, B - .625 * IN, B, 'seat', 'PL Q 5/8" under the three beams, C.P. to the column'); f.flat(-8, 8, 0, 2, yt + .625 * IN, yt + 1.25 * IN, 'plate', 'PL U 2 x 5/8 on PL R to the column')
    rect(f, 0., .625, 0, 6, B - .625 * IN, 12., 'PL P 5/8" x 6" (A 1\'-0") under PL Q, C.P. to the column')
    for q in (-1, 1): f.flat(*sorted((q * fw, q * (fw + .6875))), -(cv + 1), cc - bf / 2 - .15, B, yt, 'sidePL', 'PL T 11/16" on the column\'s flange edge, between PL Q and PL R')
    for q, (m, e) in zip((-1, 1), es):
        d, b_, tf, tw = shape(s, m); g = gage(b_) / 2; B2 = T - d * IN; w = 'L 6 - 1 1/8" @ 3" top and bottom flange'; f.flat(*sorted((q * 4.2, q * L)), cc - b_ / 2, cc + b_ / 2, T, yt, 'filler', 'fill 9/16" on the 16WF')
        if B2 - B > .03 * IN: f.flat(*sorted((q * 4.2, q * L)), cc - b_ / 2, cc + b_ / 2, B, B2, 'filler', f'fill {(B2 - B) / IN:.2f}" under the 16WF')
        rows2(f, [q * a for a in al], (cc - g, cc + g), yt + .625 * IN, 1.125, (1.1875 + tf) * IN, w, True); rows2(f, [q * a for a in al], (cc - g, cc + g), B - .625 * IN, 1.125, (.625 + tf) * IN + B2 - B, w, False)
        y = T - d / 2 * IN; w = 'PL S (two, 3/8") on the box\'s side, C.P., each side of the 16WF\'s web, K 8 - 3/4" @ 3"'
        for k in (-1, 1): f.flat(*sorted((q * hb, q * (hb + 7.2))), *sorted((cc + k * tw / 2, cc + k * (tw / 2 + .375))), y - 5.75 * IN, y + 5.75 * IN, 'plate', w)
        for a in (hb + 2.7, hb + 5.7):
            for i in range(4): f.side(q * a, cc + tw / 2 + .375, y + (i - 1.5) * 3 * IN, .75, .75 + tw, w, 'c', -1)
    done(s, bx, *es)

# ---------------------------------------------------------------------------------------------------------------- the 800 line and what crosses it at the columns
def node800(s, col, code):
    """208C at 802, 805, 806; 287E at 803, 804: the beam that ends on the column runs through, the 800 line's two frame into it; a plate over and one under, a bracket under the lower one"""
    c = CB[col]; zf = c['z'] + c['sz'] / 2; th_ = min((q for q in ends(s, code) if abs(q[0]['a'][0] - q[0]['b'][0]) < .05), key=lambda q: math.dist(q[0][q[1]], (c['x'], zf))); m = th_[0]; X = m['a'][0]; es = [q for q in ends(s, code) if abs(q[0]['a'][1] - q[0]['b'][1]) < .05 and abs(q[0][q[1]][0] - X) < .3 and abs(q[0][q[1]][1] - zf) < 1.5]; Z = es[0][0]['a'][1]; wp = (X, Z)
    A = code == '208C'; hw = c['sx'] / 2; t = .5625 if A else .625; box = 'W1' in __import__('place').piece(__import__('place').CORE_P[col], F.TYP - .5); ex = [(c['x'] - hw, zf), (c['x'] + hw, zf)]
    J = dict(book='6-AB1', sheet='13.1, 13.3' if A else '94.2, 94.3', t=t, b=t, thru=(8, 1., 3.) if A else (6, .75, 3.), arms=[('*', (8, 1., 3.) if A else (4, .75, 3.), ('L', 3, .75, .25 if A else .3125, 8.5), {} if A else {'bot': True})], extra=ex)
    s.node(code, wp, [s.core_arm(m_, e, code, wp) for m_, e in es], s.core_thru(wp), None, J); s.src = f'Book 6 6-AB1-{J["sheet"]} (detail {code} at {col})'
    T = m['top']; b = min((it[1] for it in s.W.near(box4(X - .5, Z - .5, X + .5, Z + .5), T - 3, T) if it[3] == code + ' gusset'), default=T - 1.4); f = Fr(s, (X, zf), (1., 0.), (0., 1.), code, '6-AB1-' + J['sheet'], col); P_ = 'PL P 6 x 9/16' if A else 'PL P 6 x 5/8'; rect(f, 0., .5625 if A else .625, -1.5 if box and abs(X - c['x']) < plates(col)[2] / 2 * IN - .05 else 0., 6., b, 12., P_ + ' x 1\'-0" under PL Q, C.P. to the column')
    if A:
        fw = {'802': 8.94, '805': 8.34, '806': 8.94}[col]; cv = {'802': 2.1875, '805': 1.875, '806': 1.8125}[col]; o = (c['x'] - X) * 12; bt = b + t * IN; near = Z - zf - max(shape(s, q[0])[1] for q in es) / 24
        for q in (-1, 1): f.flat(*sorted((o + q * fw, o + q * (fw + .8125))), -(cv + 1.5), near * 12 - .5, bt, T, 'sidePL', 'PL S 13/16" on the column\'s flange edge, between the two plates')
    done(s, th_, *es)

def node335C(s, col, thru, arm, opp):
    """604, 605, 904: a along the 16WF40 from the column's centre, c toward the column"""
    c = CB[col]; m = next(o for o in s.J['members'] if o['no'] == thru); z = m['a'][1]; u, n, cf = across(s, col, z); f = Fr(s, (c['x'], z), u, n, '335C', '6-AB1-142, 142.2', col); hw, t2, w1 = plates(col); d, bf, tf, tw = shape(s, m); T = m['top']; B = T - d * IN; g = gage(bf) / 2
    o, e = arm; p = next(k for k in s.J['members'] if k['no'] == opp and abs(k['a'][0] - o['a'][0]) < .1); ao = f.ac(o['a'][0], 0)[0]; so, sp = shape(s, o), shape(s, p)
    w = 'PL Q 3/4" top and bottom, C.P. to the column, L 4 - 1" @ 3"'
    for y0, y1, y, dn in ((T, T + .75 * IN, T + .75 * IN, True), (B - .75 * IN, B, B - .75 * IN, False)): f.flat(-hw, hw, -bf / 2, cf, y0, y1, 'gusset', w); rows2(f, (-4.5, -1.5, 1.5, 4.5), (-g,), y, 1., (.75 + tf) * IN, w, dn)
    for k in (-1, 1): rect(f, k * (hw - t2 / 2), .375, -bf / 2, cf, B - .75 * IN, 12., 'PL P 3/8" (A 1\'-0") under PL Q, C.P. to the column')
    w = 'PL R 5/8" over the three beams, K 8 - 3/4" @ 3", four in each of the two that end here'; r0 = bf / 2 + .5 + 1.4; L = r0 + 3 + 1.4; f.flat(ao - so[1] / 2, ao + so[1] / 2, -L, L, T, T + .625 * IN, 'splice', w)
    for q, s_ in ((-1, so), (1, sp)): rows2(f, (ao - gage(s_[1]) / 2, ao + gage(s_[1]) / 2), (q * r0, q * (r0 + 3)), T + .625 * IN, .75, (.625 + s_[2]) * IN, w, True)
    bs = swap(s, (o['a'][0], z), '335C', 1., ''); ys = sorted({round(b['p'][1], 5) for b in bs}); y0 = ys[0] if ys else T - d / 2 * IN - 1.5 * IN; Y = [y0 + i * 3 * IN for i in ((-1, 0, 1) if ys else (0, 1, 2))]; ab = {round(f.ac(b['p'][0], z)[0], 3) for b in bs}
    w = 'angles W 4 x 3 x 3/8 x 0\'-8 1/2", welded to this beam (B 3"), M 3 - 1" @ 3" in the 16WF40\'s web'; t = .375; ym = Y[1]
    for k in (-1, 1):
        a0 = ao + k * so[3] / 2; f.flat(*sorted((a0, a0 + k * 4)), -tw / 2 - t, -tw / 2, ym - 4.25 * IN, ym + 4.25 * IN, 'angle', w); f.flat(*sorted((a0, a0 + k * t)), -tw / 2 - 3, -tw / 2 - t, ym - 4.25 * IN, ym + 4.25 * IN, 'angle', w)
        same = next((v for v in ab if (v - ao) * k > 0), None); a = same if same is not None else a0 + k * 2.4
        for y in Y: two = same is not None and any(abs(y - v) < .01 for v in ys); f.side(a, -tw / 2 - t, y, 1., t + tw + (.3125 if two else 0), w + (f'; through {opp}\'s angle too' if two else ''), 'c', 1)
    done(s, arm); [done(s, q) for q in ends(s, '335C') if q[0]['no'] == thru]

def cross900(s, col, code):
    """307J at 905, 310B at 906: the 24I90 past the column's end on a seat, the beam that frames in opposite tied by a plate over both; a along the 24I from the column's centre, c toward the column"""
    J_ = code == '307J'; c = CB[col]; m = next(o for o in s.J['members'] if o['no'] == 548); z = m['a'][1]; u, n, cf = across(s, col, z); f = Fr(s, (c['x'], z), u, n, code, '6-AB1-114.4' if J_ else '6-AB1-117.1, 117.2', col); hw, t2, w1 = plates(col); d, bf, tf, tw = shape(s, m); T = m['top']; d = 16. if J_ else d; tb = .75 if J_ else tf; B = T - d * IN; g = gage(bf) / 2
    q_ = next(q for q in ends(s, code) if q[0]['ends'][q[1]].get('to') == 'beam'); o = q_[0]; ao = f.ac(o['a'][0], 0)[0]; so = shape(s, o); go = gage(so[1]) / 2; tt, tr = (.375, .375) if J_ else (.3125, .3125); al = (-4.25, -1.6, 1.05, 4.1) if J_ else (-4.5, -1.5, 1.5, 4.5)          # (307J: clear of 525's web)
    r0 = -(bf / 2 + .5 + 1.6); lo = r0 - 3 - 1.5; w = f'PL {"" if J_ else "R "}{"3/8" if J_ else "5/16"}" over both (shimmed), C.P. to the column, 8 - 3/4" @ 3" in the 24I, 4 - 7/8" in {o["no"]}'
    f.s.flat([f.p(*v) for v in ((-hw, cf), (hw, cf), (hw, -bf / 2), (ao + so[1] / 2, lo), (ao - so[1] / 2, lo), (-hw, -bf / 2))], T, T + tt * IN, 'gusset', w); rows2(f, al, (-g, g), T + tt * IN, .75, (tt + tf) * IN, w, True); rows2(f, (ao - go, ao + go), (r0, r0 - 3), T + tt * IN, .875, (tt + so[2]) * IN, w, True)
    w = f'PL {"" if J_ else "S "}5/8" under the 24I, C.P. to the column, 8 - 3/4" @ 3"'; f.flat(-hw, hw, -bf / 2, cf, B - .625 * IN, B, 'seat', w); rows2(f, al, (-g, g), B - .625 * IN, .75, (.625 + tb) * IN, w, False)
    h = w1 / 2 - 1; [f.flat(-h, h, cf - 1.5, cf + 1.5, y0, y1, 'plate', f'PL {"3 x 3/8" if J_ else "Q, U 3 x 5/16"} to the column\'s end plate') for y0, y1 in ((T + tt * IN, T + (tt + tr) * IN), (B - (.625 + tr) * IN, B - .625 * IN))]
    for k in (-1, 1): rect(f, k * (hw - 1 if not J_ else hw - 1.1), .625, -bf / 2 if J_ else cf - 8, cf, B - .625 * IN, 14., f'PL {"" if J_ else "T 8 x "}5/8 x 1\'-2" under it, C.P. to the column')
    done(s, q_, *[q for q in ends(s, code) if q[0]['no'] == 548])

def end220K(s, m, e):
    """601, 608: a from the column's outer side inward, c toward the column's end"""
    col = '601' if m['a'][0] < 0 else '608'; c = CB[col]; z = m['a'][1]; q = 1. if col == '601' else -1.; cf = abs(c['z'] - z) * 12 - c['sz'] * 6; f = Fr(s, (c['x'] - q * c['sx'] / 2, z), (q, 0.), (0., 1. if c['z'] > z else -1.), '220K', '6-AB1-27.2, 27.5', col); hw, t2, w1 = plates(col); W_ = 2 * hw; d, bf, tf, tw = shape(s, m); T = m['top']; B = T - d * IN; g = gage(bf) / 2; ae = f.ac(*m[e])[0]
    a0 = max(ae, 0); al = [a0 + 2.8 + 3.1 * i for i in range(4)]; L = max(W_, al[-1] + 1.8); w = 'PL {} 7/8" {} the beam, C.P. to the column, M 6 - 1 1/8" ea. flange, 4 near, 2 far'; r1 = min(g, cf - 1.3)
    for y0, y1, y, dn, n_ in ((T, T + .875 * IN, T + .875 * IN, True, ('R', 'over')), (B - .875 * IN, B, B - .875 * IN, False, ('Q', 'under'))):
        f.flat(a0, L, -bf / 2, cf, y0, y1, 'gusset', w.format(*n_)); rows2(f, al, (r1,), y, 1.125, (.875 + tf) * IN, w.format(*n_), dn); rows2(f, (al[0], al[3]), (-g,), y, 1.125, (.875 + tf) * IN, w.format(*n_), dn)
    w = 'PL S 3/4" in the column\'s recess, 1 1/2" + 1" clear of its side plates, C.P. to the end plate'; [f.flat(hw - w1 / 2 + 1, hw + w1 / 2 - 1.5, cf - 1.5, cf + 1.5, y0, y1, 'plate', w) for y0, y1 in ((T + .875 * IN, T + 1.625 * IN), (B - 1.625 * IN, B - .875 * IN))]
    rect(f, max(1.3, a0 + .35), .625, -bf / 2, cf, B - .875 * IN, 14., 'PL P 5/8" x 1\'-2", C.P. to the column'); done(s, (m, e))

# ---------------------------------------------------------------------------------------------------------------- ends on the rolled columns
def end201A(s, m, e):
    """642 at 805: a from the beam's web toward the flange's near edge, c out from the cover plate"""
    c = CB['805']; f = Fr(s, (m['a'][0], c['z'] - c['sz'] / 2), (-1., 0.) if m['a'][0] < c['x'] else (1., 0.), (0., -1.), '201A', '6-AB1-2, 2.1', '805'); d, bf, tf, tw = shape(s, m); T = m['top']; B = T - d * IN; g = gage(bf) / 2; ae = 8.34 - abs(c['x'] - m['a'][0]) * 12; cv = 1.875
    f.flat(ae - 9.62, ae + .875, .05, 15, B - .5 * IN, B, 'seat', 'PL R 10 1/2 x 1/2 under the beam, C.P. to the column and PL P, K 6 - 7/8" @ 3", the first 7 1/2" from the column'); f.flat(ae, ae + .875, -(cv + 2), 6 - cv, B - 12.5 * IN, B - .5 * IN, 'plate', 'PL P 8 x 7/8 x 1\'-0" on the flange\'s edge, 3/4 welds')
    rect(f, 0., .375, .05, 5, B - .5 * IN, 6., 'PL Q 5 x 3/8 (A 0\'-6") under the web, fit to bear'); rows2(f, (-g, g), (7.5, 10.5, 13.5), B - .5 * IN, .875, (.5 + tf) * IN, 'K 6 - 7/8" @ 3"', False)
    w = 'L 4 x 3 x 3/8 x 0\'-6" on the web, 2 - 3/4", 3" and 6" under the beam\'s top'; y = T - 4.5 * IN; f.flat(-tw / 2 - 3, -tw / 2, 0, .375, y - 3 * IN, y + 3 * IN, 'angle', w); f.flat(-tw / 2 - .375, -tw / 2, .375, 4, y - 3 * IN, y + 3 * IN, 'angle', w)
    for i in (-1.5, 1.5): f.side(-tw / 2 - .375, 2.5, y + i * IN, .75, .375 + tw, w, 'a', 1)
    done(s, (m, e))

def end216A(s, m, e):
    """520 at 705: on the column's web between its flanges; a north-south, c out from the web"""
    c = CB['705']; q = -1. if m['b' if e == 'a' else 'a'][0] < c['x'] else 1.; f = Fr(s, (c['x'] + q * 1.3125 / 24, m['a'][1]), (0., 1.), (q, 0.), '216A', '6-AB1-23, 23.1', '705'); d, bf, tf, tw = shape(s, m); T = m['top']; B = T - d * IN; g = gage(bf) / 2; w = 'PL {} 1/2" {} the beam, 7" out from the column\'s web, C.P., K 4 - 3/4" @ 3"'; h = bf / 2 + .5
    for y0, y1, y, dn, n_ in ((T, T + .5 * IN, T + .5 * IN, True, ('R', 'over')), (B - .5 * IN, B, B - .5 * IN, False, ('Q', 'under'))): f.s.flat(f.box(-h, h, 0, 7), y0, y1, 'gusset', w.format(*n_), quiet=True); rows2(f, (-g, g), (2.4, 5.4), y, .75, (.5 + tf) * IN, w.format(*n_), dn)
    rect(f, 0., .5, 0, 7, B - .5 * IN, 12., 'PL P 7 x 1/2 (A 1\'-0") under PL Q, C.P. to the column\'s web'); done(s, (m, e))

def end105D(s, m, e):
    A = m[e]; c = CB[m['ends'][e]['id']]; q = 1. if m['b' if e == 'a' else 'a'][1] > A[1] else -1.; f = Fr(s, (A[0], c['z'] + q * c['sz'] / 2), (1., 0.), (0., -q), '105D', '6-AB2-7.2, 7.4', c['id']); d, bf, tf, tw = shape(s, m); T = m['top']; B = T - d * IN; g = gage(bf) / 2
    w = 'seat L 7 x 4 x 7/8 x 0\'-5", K 4 - 7/8" (3" / 3")'; L_seat(f, -2.5, 2.5, 0., B, 7, 4, .875, w); rows2(f, (-g, g), (-2.6, -5.6), B - .875 * IN, .875, (.875 + tf) * IN, w, False); w = 'PL P 1/2" on the beam (shimmed), C.P. to the column, L 4 - 7/8" @ 3"'; f.flat(-2.5, 2.5, -7, 0, T, T + .5 * IN, 'plate', w); rows2(f, (-g, g), (-2.6, -5.6), T + .5 * IN, .875, (.5 + tf) * IN, w, True); done(s, (m, e))

# ---------------------------------------------------------------------------------------------------------------- the boxes, the splice
def end247(s, m, e):
    """903: two plates beside the box, in the column's recess to its end plate (the Alternate's PL Q is at the 7th floor only)"""
    c = CB['903']; f = Fr(s, (m[e][0], c['z'] + c['sz'] / 2), (1., 0.), (0., 1.), '247A', '6-AB1-53 Alt., 53.1 Alt.', '903'); T = m['top']; ym = T - 8 * IN; h = shape(s, m)[1] / 2; w = 'PL P, R 5/8 x 1\'-6" x 11" beside the box, C.P. to the column\'s end plate, welded to the box, 2 - 3/4" erection bolts'
    for k in (-1, 1):
        f.flat(*sorted((k * h, k * (h + .625))), -1.5, 9.5, ym - 9 * IN, ym + 9 * IN, 'plate', w)
        for y in (-4, 4): f.side(k * (h + .625), 1.9, ym + y * IN, .75, .625 + .75, w, 'a', -k)
    done(s, (m, e))
def end458(s, m, e):
    """6951's ends: two angles welded to the box's sides, 4 - 3/4" ea. side in the girder's web"""
    A = m[e]; q = 1. if m['b' if e == 'a' else 'a'][1] > A[1] else -1.; g_ = s.J['members'][int(m['ends'][e]['gi'])]; G = shape(s, g_); f = Fr(s, (A[0], g_['a'][1] + q * G[3] / 2 * IN), (1., 0.), (0., q), '458B', '6-AB2-109', f'{g_["no"]}'); d, bf, tf, tw = shape(s, m); y = m['top'] - d / 2 * IN; h = bf / 2; w = '2 L 3 1/2 x 3 x 5/16 x 0\'-11 1/2" welded to the box, 4 - 3/4" @ 3" ea. side'
    in_ = next((b['inset'] for b in [m.get('box') or {}] if b.get('inset')), 0) / IN; h -= in_; lap = f.ac(*A)[1]
    for k in (-1, 1):
        f.flat(*sorted((k * h, k * (h - .5))), .5, lap, m['top'] - (d - .5) * IN, g_['top'] - (G[2] + .35) * IN, 'boxPL', 'the box\'s sides run on between the girder\'s flanges, the upper corner coped')
        f.flat(*sorted((k * h, k * (h + 3.5))), 0, .3125, y - 5.75 * IN, y + 5.75 * IN, 'angle', w); f.flat(*sorted((k * h, k * (h + .3125))), .3125, 3, y - 5.75 * IN, y + 5.75 * IN, 'angle', w)
        for i in range(4): f.side(k * (h + 1.85), .3125, y + (i - 1.5) * 3 * IN, .75, .3125 + G[3], w, 'c', -1)
    done(s, (m, e))
def end467(s, m, e):
    """6952 on 6951: PL 3/8 through the box's near wall, on the channel's web"""
    A = m[e]; q = 1. if m['b' if e == 'a' else 'a'][0] > A[0] else -1.; bx = next(o for o in s.J['members'] if o['no'] == 6951); d, bf, tf, tw = shape(s, m); bk = m.get('back', 1); zw = A[1] + bk * bf / 2 * IN; f = Fr(s, (bx['a'][0] + q * shape(s, bx)[1] / 2 * IN, zw), (0., float(bk)), (q, 0.), '467C', '6-AB2-118', '6951'); in_ = ((bx.get('box') or {}).get('inset') or 0) / IN; y = m['top'] - d / 2 * IN; w = 'PL 3/8" welded through the box\'s wall, 5 - 1" @ 3" in the channel\'s web'
    f.flat(0, .375, -in_, f.ac(*A)[1] + 3.6, y - 7.4 * IN, y + 7.4 * IN, 'plate', w); [f.side(.375, f.ac(*A)[1] + 1.9, y + i * 3 * IN, 1., .375 + tw, w, 'a', -1) for i in range(-2, 3)]; done(s, (m, e))
def splice435(s):
    a_, b_ = next(q for q in ends(s, '310B') if q[0]['no'] == 548), next(q for q in ends(s, '435B')); m, o = a_[0], b_[0]; x = (m[a_[1]][0] + o[b_[1]][0]) / 2; f = Fr(s, (x, m['a'][1]), (1., 0.), (0., 1.), '435B', '6-AB2-90, 90.1'); S1, S2 = shape(s, m), shape(s, o); T = m['top']; w_ = min(S1[1], S2[1]) / 2; g = min(gage(S1[1]), gage(S2[1])) / 2; fa = (2.2, 5.2, 8.2); L = 9.7; R = max(S1[3], S2[3]) / 2
    w = 'PL Q 1/2" on both (shimmed), L 6 - 7/8" ea. side; nothing below'; f.flat(-L, L, -w_, w_, T, T + .5 * IN, 'splice', w); [rows2(f, [q * a for a in fa], (-g, g), T + .5 * IN, .875, (.5 + t[2]) * IN, w, True) for q, t in ((-1, S1), (1, S2))]
    y = T - 8 * IN; w = 'PL P 3/8" ea. side of the webs, K 6 - 7/8" ea. side in two rows @ 3"'
    for q in (-1, 1):
        f.flat(-6.7, 6.7, *sorted((q * R, q * (R + .375))), y - 4.4 * IN, y + 4.4 * IN, 'splice', w)
        for a0, a1, t in ((-6.7, -.2, S1[3]), (.2, 6.7, S2[3])):
            if R - t / 2 > .02: f.flat(a0, a1, *sorted((q * t / 2, q * R)), y - 4.4 * IN, y + 4.4 * IN, 'shim', 'shim plate')
    for a in (-5.1, -2.1, 2.1, 5.1): [f.side(a, R + .375, y + i * 3 * IN, .875, 2 * (R + .375), w, 'c', -1) for i in (-1, 0, 1)]
    done(s, b_)

def end254D(s):
    """1892's deep end at 1006 (6-AB1-59.2, as 20-AB-8 Det. B leaves it): a along the beam from the column's centre, c from its web toward the column"""
    m = next(o for o in s.J['members'] if o['no'] == 1892); c = CB['1006']; z = m['a'][1]; u, n, cf = across(s, '1006', z); f = Fr(s, (c['x'], z), (-1., 0.), n, '254D', '6-AB1-59.2; Book 20 20-AB-8 Det. B', '1006'); hw = c['sx'] * 6; d, bf, tf, tw = shape(s, m); T = m['top']; h = tw / 2
    rows2(f, (8, 13, 16), (-1.75, 1.75), T + .5 * IN, 1., (.5 + tf) * IN, '6 - 1" in the upper flange, through the plate over it', True)
    w = 'L 4 x 3 x 1/2 x 2\'-5" under the plate below the joint, 6 - 1" in the deep beam\'s web'; yb = T - 16.5 * IN; f.flat(5.2, 31, -h - 3, -h, yb - .5 * IN, yb, 'angle', w); f.flat(5.2, 31, -h - .5, -h, yb - 4 * IN, yb - .5 * IN, 'angle', w); [f.side(hw + 4.6 + 2.8 * i, -h - .5, yb - 2.3 * IN, 1., .5 + tw, w, 'c', 1) for i in range(6)]
    w = 'L 6 x 3 1/2 x 5/16 x 2\'-3" on the column\'s side, 9 - 7/8" @ 3" in the web (20-AB-8: its holes reamed to 15/16")'; ym = T - 18.4 * IN; f.flat(hw, hw + .3125, h, h + 6, ym - 13.5 * IN, ym + 13.5 * IN, 'angle', w); f.flat(hw + .3125, hw + 3.5, h, h + .3125, ym - 13.5 * IN, ym + 13.5 * IN, 'angle', w); [f.side(hw + 2.1, h + .3125, ym + i * 3 * IN, .875, .3125 + tw + (.5 if i == 0 else 0), w, 'c', -1) for i in range(-4, 5)]
    w = 'PL 6 x 6 x 3/8 under the plate, at the box'; f.flat(-.1875, .1875, -2.7, cf - 1.5, yb - 6 * IN, yb, 'stiffener', w); f.flat(-.1875, .1875, cf - 1.5, cf + 1.5, yb - 6 * IN, yb - .5 * IN, 'stiffener', w); built((1892, 'b', '254D'))
def raised(s):
    """20-AB-10: the two 21WF68s over the floor between 503 and 504, each on PL 1/2 x 1'-0" on the columns' sides"""
    for m, e in ends(s, '20-AB-10 A', '20-AB-10 B'):
        d_ = det(m, e); A_ = d_[-1] == 'A'; col = '503' if A_ else '504'; c = CB[col]; q = 1. if A_ else -1.; f = Fr(s, (c['x'] + q * c['sx'] / 2, m['a'][1]), (0., 1.), (q, 0.), d_, 'x', col); s.src = f'Book 20 20-AB-10 detail {d_[-1]} at {col}'; d, bf, tf, tw = shape(s, m); y = m['top'] - d / 2 * IN; nr, p = (5, 2.4) if A_ else (3, 3.75)
        w = 'PL 1/2 x 1\'-0" on the column\'s side, 3/8" welds, ' + ('10 - 3/4" in two lines (2.4" apart: ASSUMED, the 1\'-0" leaves no more)' if A_ else '6 - 3/4" in slots 13/16 x 1 3/4 (their places ASSUMED)'); f.flat(-tw / 2 - .5, -tw / 2, 0, 6.2, y - 6 * IN, y + 6 * IN, 'plate', w)
        for c_ in (1.9, 4.8): [f.side(-tw / 2 - .5, c_, y + (i - (nr - 1) / 2) * p * IN, .75, .5 + tw, w, 'a', 1) for i in range(nr)]
        built((m['no'], e, d_))

def before(J):
    """what these joints ask of the members' ends"""
    M = {m['no']: m for m in J['members'] if m['no']}; e = M[510]['ends']['b']; e['bf'] = e['web'] = round(max(e.get('bf') or 0, 3.1 * IN), 5)          # 282A: the lower flange and the web stop at the box's erection angle
def add(s, T):
    M = s.J['members']; X = lambda no: next(o for o in M if o['no'] == no)
    for c in ('702', '707'): node274(s, c)
    FC.N.update(FC.N2, at703=(23, 510), c282='282A'); FC.corner282(s, T); done(s, *ends(s, '282A'))
    for c, d in (('802', '208C'), ('805', '208C'), ('806', '208C'), ('803', '287E'), ('804', '287E')): node800(s, c, d)
    for col, th, no, op in (('604', 553, 512, 522), ('605', 554, 519, 522), ('904', 547, 516, 539)): node335C(s, col, th, next(q for q in ends(s, '335C') if q[0]['no'] == no), op)
    cross900(s, '905', '307J'); cross900(s, '906', '310B'); splice435(s)
    for d, fn in (('220K', end220K), ('201A', end201A), ('214A', G8.end214), ('105A', G8.end105), ('105D', end105D), ('296A', G8.box296), ('247A', end247), ('458B', end458), ('467C', end467)):
        for m, e in ends(s, d): fn(s, m, e); done(s, (m, e))
    end254D(s); raised(s)
    end216A(s, *next(q for q in ends(s, '216A') if q[0]['no'] == 520)); done(s, *ends(s, '435B'))
