"""Tower A, Floor 9: the joints of several members and those the library's hook (conn_f9.py) leaves (v2.13.2), called by f9_framing.py after the wall trusses.  Where Floors 7 and 8 have the same sheet their function
is used (f7_8_joints.py, f8_joints.py).  Here the core's edge: its corners (237A, B), the box brackets under the north and south girders (251A - C), the 24WFs' bearings beside 504, 505, 1004, 1005 (202D, 335G, 335M),
the girders' seats and splices (317A, B, 419A, 433A), the plates over the 24WFs (473A, 482A, C).  f9_core.py: inside the core; f9_wallends.py: the walls, the bridging, the hangers' heads.
Read on the page images: docs/readings/f9_details.md."""
import math
import f2_outer as F, f2_joints as FJ, f7_8_joints as G7
from f2_outer import IN, box4
from f2_joints import Joints
from f2_core import Fr, shape, plates
from f7_8_joints import det, built, bracket, rows2, stiff, cover, standing, across, beside_z
from f8_joints import L_top
from place import CB
from connections import gage
import conn_f7

def rect(f, a, t, c0, c1, y, A, why, part='bracket'): f.stand(a, t, [(c0, y - A * IN), (c1, y - A * IN), (c1, y), (c0, y)], part, why)
def ends(s, *ds): return [(m, e) for m in s.J['members'] for e in 'ab' if det(m, e) in ds]
def near(s, d, x, z, tol=2.): return min((q for q in ends(s, d)), key=lambda q: math.dist(q[0][q[1]], (x, z)))
def thru(s, no, x=None, z=None): return next(m for m in s.J['members'] if m['no'] == no and (x is None or min(m['a'][0], m['b'][0]) - .01 <= x <= max(m['a'][0], m['b'][0]) + .01) and (z is None or min(m['a'][1], m['b'][1]) - .01 <= z <= max(m['a'][1], m['b'][1]) + .01))
def girder_at(s, ax, at, u):
    """the member along ax on the line `at` that passes u"""
    return next(m for m in s.J['members'] if not m.get('kind') and abs(m['a'][1 - ax] - at) < .05 and abs(m['b'][1 - ax] - at) < .05 and min(m['a'][ax], m['b'][ax]) < u < max(m['a'][ax], m['b'][ax]))
def through(s, f, a0, a1, y0, y1, c, t):
    """the bolts of what frames in from the girder's other side go through this angle too: those whose line lies on it (a0 - a1, y0 - y1; its web side at c, its thickness t, inches) are made longer.  Gives their (a, El)"""
    ax = 2 if abs(f.n[1]) > .5 else 0; hit = []; e0, e1 = (f.p(0, v)[1 if ax == 2 else 0] for v in (c, c + t))
    for b in s.J['bolts']:
        if b['ax'] != ax: continue
        q = b['p']; P = (q[0], e0) if ax == 2 else (e0, q[1]); y = q[1] if ax == 2 else q[0]; a = f.ac(*P)[0]
        if a0 - 1.1 < a < a1 + 1.1 and y0 - .1 < y < y1 + .1 and min(b['c0'], b['c1']) - 1.2 * IN < e0 < max(b['c0'], b['c1']) + 1.2 * IN:
            hit.append((a, y))
            if a0 - .01 < a < a1 + .01 and y0 < y < y1: k = min(('c0', 'c1'), key=lambda k: abs(b[k] - e0)); b[k] = round(e1, 5); b['src'] += ' (through the angle of the box bracket behind the web too)' if 'behind the web too' not in b['src'] else ''
    for cell in s.W.g.values(): cell[:] = [it for it in cell if not (it[3] == 'bolt' and any(abs(f.ac((it[4][0] + it[4][2]) / 2, e0)[0] - a) < .15 and abs((it[1] + it[2]) / 2 - y) < .02 and it[4][1] - .01 < f.p(0, c)[1] + .1 and it[4][3] > f.p(0, c)[1] - .1 for a, y in hit))]
    return hit
def behind(s, f, a, y, c, r=.86):
    """what stands on the web's other side (its face at c) where a bolt's nut would: None if it is in the way, else what the bolt goes through there too (inches)"""
    x = 0.
    for it in s.W.hits(f.box(a - r, a + r, c - 1.4, c - .03), y - r * IN, y + r * IN):
        if it[3] == 'bolt': continue
        q = [f.ac(*p) for p in it[0]]; a0, a1, c0, c1 = min(p[0] for p in q), max(p[0] for p in q), min(p[1] for p in q), max(p[1] for p in q)
        if not (it[3].startswith('part') and a0 <= a - r and a1 >= a + r and it[1] <= y - r * IN and it[2] >= y + r * IN and c1 - c0 < .8): return None
        x = max(x, c1 - c0)
    return x
def clear(s, f, c, hit, al, ys, tries):
    """of the places tried (da, dy in inches) the one whose bolts stand farthest from those already there, with room for their nuts"""
    d = lambda q: min((math.hypot(a + q[0] - h[0], (y - h[1]) * 12 + q[1]) for a in al for y in ys for h in hit), default=9.); no = lambda q: sum(behind(s, f, a + q[0], y + q[1] * IN, c) is None for a in al for y in ys)
    best = max(tries, key=lambda q: (min(d(q), 1.75) - 3 * no(q), -abs(q[0]) - abs(q[1]))); return best, d(best), no(best)
XW, XE, ZN, ZS = -67.1667, 67.25, -44.375, 44.3333

# ---------------------------------------------------------------------------------------------------------------- the core's edge
def corner237(s, col):
    """a along the west / east girder from the column's outer end inward, c from its web to the column"""
    c = CB[col]; sx, sz = (1. if c['x'] > 0 else -1.), (1. if c['z'] > 0 else -1.); w, k = next(q for q in ends(s, '237A', '237B') if abs(q[0]['a'][0] - q[0]['b'][0]) < .01 and math.dist(q[0][q[1]], (c['x'], c['z'])) < 6); code = det(w, k); x = w['a'][0]
    n = next(q[0] for q in ends(s, '237A', '237B') if q[0]['shape'] == '27WF84' and math.dist(q[0][q[1]], (c['x'], c['z'])) < 6); f = Fr(s, (x, c['z'] + sz * c['sz'] / 2), (0., -sz), (-sx, 0.), code, '6-AB1-44, 44.1, 44.2', col); sh = d, bf, tf, tw = shape(s, w); T = w['top']; B = T - d * IN; cf = (abs(x) - abs(c['x'])) * 12 - c['sx'] * 6; g = gage(bf) / 2; D = c['sz'] * 12
    why = 'PL T 1" top and bottom, C.P. to the column, M 4 - 1"'; al = (3.5, 8.5, 13.5)
    f.flat(0, 17, -bf / 2, cf, T, T + 1 * IN, 'gusset', why); f.flat(0, 17, -bf / 2, cf, B - 1 * IN, B, 'seat', why)
    for a, r in [(a, -g) for a in al] + [(al[0], g)]: f.up(a, r, T + 1 * IN, 1., (1 + tf) * IN, why); f.up(a, r, B - 1 * IN, 1., (1 + tf) * IN, why, False)
    for a in (5.5, 11.5): rect(f, a, 1., -bf / 2, cf, B - 1 * IN, 18., 'PL Q 1" x 1\'-6", C.P. to the column'); stiff(f, a, .5, sh, T, why='PL 1/2" each side of the web (detail I)')
    why = 'PL R 1" x 1\'-10" under the girder, C.P. to the column, K 10 - 1"'; f.flat(D - 22, D, -bf / 2, cf, B - 1 * IN, B, 'seat', why); rect(f, D - 5.5, 1., -bf / 2, cf, B - 1 * IN, 16., 'PL P 1" x 1\'-4", C.P. to the column'); rows2(f, [D - v for v in (3, 8, 11, 14, 17)], (-g, g), B - 1 * IN, 1., (1 + tf) * IN, why, False)
    why = 'PL S 1" on the girder (shimmed), C.P. to the column, L 10 - 1" @ 3"'; f.flat(D - 16.5, D, -bf / 2, cf, T, T + 1 * IN, 'gusset', why); rows2(f, [D - v for v in (2.25, 5.25, 8.25, 11.25, 14.25)], (-g, g), T + 1 * IN, 1., (1 + tf) * IN, why, True)
    # the stub in line with the column's other side plate, to the north / south girder's web
    B2 = code == '237B'; t2 = plates(col)[1]; cs = cf + c['sx'] * 12 - t2 / 2; an = -(abs(n['a'][1]) - abs(c['z'])) * 12 + D / 2; dn, bn, tfn, twn = shape(s, n); dn -= 11. if B2 else 0.; tv = 1.5 if B2 else 1.; T2 = n['top']; b2 = T2 - dn * IN; bl = 12. if B2 else bn;      # (578's end is cut 11" up here, PL 12 its lower flange)
    nm = 'a stub in line with the column\'s side plate, C.P. to it: '
    for y0, y1, b_ in ((T2 - tv * IN, T2, bn), (b2, b2 + tv * IN, bl)): f.flat(an + b_ / 2 + .5, 0, cs - 2.5, cs + 2.5, y0, y1, 'stub', nm + f'PL V {tv:g}" x 5" (its width scaled off the plan)')
    f.flat(an + twn / 2 + .4, 0, cs - .25, cs + .25, b2 + tv * IN, T2 - tv * IN, 'stub', nm + 'PL U 1/2"'); nr, db, t, L = (4, 1., .4375, 11.5) if B2 else (7, .75, .3125, 20.5); y = T2 - dn / 2 * IN; why = f'angles B 2 L 4 x 3 1/2 x {"7/16 x 0-11 1/2" if B2 else "5/16 x 1-8 1/2"}, J {nr} - {"1" if B2 else "3/4"}" @ 3" ea. leg'.replace('0-', '0\'-').replace('1-8', '1\'-8'); a0 = an + twn / 2
    for q in (-1, 1): f.flat(a0, a0 + t, *sorted((cs + q * .25, cs + q * 4.25)), y - L / 2 * IN, y + L / 2 * IN, 'angle', why); f.flat(a0 + t, a0 + 3.5, *sorted((cs + q * .25, cs + q * (.25 + t))), y - L / 2 * IN, y + L / 2 * IN, 'angle', why)
    for i in range(nr):
        yy = y + (i - (nr - 1) / 2) * 3 * IN; f.side(a0 + 2.2, cs + .25 + t, yy, db, .5 + 2 * t, why, 'c', -1)
        for q in (-1, 1): f.side(a0 + t, cs + q * 2.75, yy, db, t + twn, why, 'a', -1)

def box251(s, col, code):
    """a along the girder from the column's centre, c from its web to the column"""
    c = CB[col]; z = ZN if c['z'] < 0 else ZS; m = next(o for o in s.J['members'][:14] if abs(o['a'][1] - z) < .1 and min(o['a'][0], o['b'][0]) < c['x'] < max(o['a'][0], o['b'][0])); z = m['a'][1]; u, n, cf = across(s, col, z); f = Fr(s, (c['x'], z), u, n, code, '6-AB1-56, 56.1, 56.2', col); hw, t2, w1 = plates(col)
    d, bf, tf, tw = shape(s, m); T = m['top']; B = T - d * IN; g = gage(bf) / 2; t = .625 if code == '251B' else .5; tr = .875 if code == '251B' else .625; C_ = code == '251C'; web = tw / 2; w9 = .375 if C_ else 0.          # (C: 570's web PL 3/8 on the column's side)
    why = f'PL Q {"5/8" if t > .5 else "1/2"}" over and under the box and the girder (shimmed), L 6 - 3/4" @ 3"'; al = [-7.5 + 3 * i for i in range(6)]
    for y0, y1, y, dn in ((T, T + t * IN, T + t * IN, True), (B - t * IN, B, B - t * IN, False)): f.flat(-hw, hw, -bf / 2, cf, y0, y1, 'gusset', why); rows2(f, al, (-g,), y, .75, (t + tf) * IN, why, dn)
    h = w1 / 2 - 1; why = f'PL R 6 x {"7/8" if tr > .7 else "5/8"}" on PL Q, C.P. to the column\'s end plate'; [f.flat(-h, h, cf - 4.5, cf + 1.5, y0, y1, 'plate', why) for y0, y1 in ((T + t * IN, T + (t + tr) * IN), (B - (t + tr) * IN, B - t * IN))]
    p1 = hw - 1.; why = f'PL P {"5/8" if t > .5 else "1/2"}", C.P. to the column\'s side plate, 1/2 weld to the girder'
    for q in (-1, 1):
        a0, a1 = sorted((q * (p1 - t), q * p1)); c0 = web + .06 + (w9 if q < 0 else 0); ce = bf / 2 + .4; w_ = (a0 + a1) / 2
        if C_ and q < 0: ce = 6.1
        cy = [B + (tf + .06) * IN, T - (tf + .06) * IN]; cy = [cy[0], T - (d - 11 + .05) * IN, T - (d - 11 - .875 - .05) * IN, cy[1]] if C_ and q < 0 else cy
        for y0, y1 in zip(cy[::2], cy[1::2]): f.stand(w_, t, [(c0, y0), (ce, y0), (ce, y1), (c0, y1)], 'boxPL', why)
        f.stand(w_, t, [(ce, B), (cf, B), (cf, T), (ce, T)], 'boxPL', why)
        if C_ and q < 0: continue
        why2 = 'angle S 6 x 4 x 9/16 x 1\'-8 1/2", 4" on the girder\'s web, welded to PL P, K 7 - 1" @ 3"'; y = T - d / 2 * IN; hit = through(s, f, *sorted((q * p1, q * (p1 + 4))), y - 11.5 * IN, y + 11.5 * IN, web, .5625)
        (da, dy), dm, no = clear(s, f, -web, hit, [q * (p1 + 2.2)], [y + i * 3 * IN for i in range(-3, 4)], [(q * u_ / 8, v / 4) for u_ in range(-3, 5) for v in range(-5, 6)]); y += dy * IN; s.note(f'angle S: {dm:.2f}\" to the next bolt, {no} nuts in the way') if dm < 1.65 or no else None
        f.flat(*sorted((q * p1, q * (p1 + 4))), web, web + .5625, y - 10.25 * IN, y + 10.25 * IN, 'angle', why2); f.flat(*sorted((q * p1, q * (p1 + .5625))), web + .5625, web + 6, y - 10.25 * IN, y + 10.25 * IN, 'angle', why2)
        for i in range(-3, 4): f.side(q * (p1 + 2.2) + da, web + .5625, y + i * 3 * IN, 1., .5625 + tw + (behind(s, f, q * (p1 + 2.2) + da, y + i * 3 * IN, -web) or 0), why2, 'c', -1)
    if C_:
        for b in s.J['bolts']:                                                                       # 5089's bolts beyond the angle go through 570's web PL too
            if b['ax'] == 2 and b['src'].startswith('5089 (') and 'right' in b['src'] and c['x'] - 55 * IN < b['p'][0] < c['x']: k = min(('c0', 'c1'), key=lambda k: b[k]); b[k] = round(min(b[k], f.p(0, web + w9)[1]), 5)
        cw = web + w9; y = T - (tf + (d - 11 - .875)) / 2 * IN; why = 'angle T 8 x 8 x 1 x 0\'-11 1/2" on the shallow end\'s web, welded to PL P, M 8 - 1 1/8"'; hit = through(s, f, -(p1 + 8), -p1, y - 6.5 * IN, y + 6.5 * IN, web, 1 + w9); al = (-(p1 + 2.05), -(p1 + 4.7)); ys = [y + (i - 1.5) * 3 * IN for i in range(4)]
        (da, dy), dm, no = clear(s, f, -web, hit, al, ys, [(0, v / 4) for v in range(-5, 6)]); y += dy * IN; s.note(f'angle T: {dm:.2f}\" to the next bolt, {no} nuts in the way') if dm < 1.7 or no else None
        f.flat(-(p1 + 7.88), -p1, cw, cw + 1, y - 5.75 * IN, y + 5.75 * IN, 'angle', why); f.flat(-(p1 + 1), -p1, cw + 1, cw + 8, y - 5.75 * IN, y + 5.75 * IN, 'angle', why)
        for a in al:
            for i in range(4): f.side(a + da, cw + 1, y + (i - 1.5) * 3 * IN, 1.125, 1 + w9 + tw + (behind(s, f, a + da, y + (i - 1.5) * 3 * IN, -web) or 0), why, 'c', -1)

def bear202(s, col, m, e):
    """202D: a along the 24WF from the column's outer end inward, c from its web to the column.  Where 335G's / 335M's plate V lies over the inner 1'-3" its 5 - 1" take U's place"""
    c = CB[col]; x = m['a'][0]; sz = 1. if c['z'] > 0 else -1.; q = 1. if c['x'] > x else -1.; f = Fr(s, (x, c['z'] + sz * c['sz'] / 2), (0., -sz), (q, 0.), '202D', '6-AB1-5, 5.1, 5.2', col); cf = abs(c['x'] - x) * 12 - c['sx'] * 6; D = c['sz'] * 12; d, bf, tf, tw = shape(s, m); T = m['top']; g = gage(bf) / 2
    cb = 0.; B = T - d * IN
    w = 'PL T 1" x 2\'-0" under the beam, C.P. to the column, M 7 - 1" (2 1/2" each side of PL S, then @ 3")'; f.flat(0, 24, -bf / 2, cf, B - 1 * IN, B, 'seat', w); rect(f, 4.5, 1., -bf / 2, cf, B - 1 * IN, 18., 'PL S 1" x 1\'-6", C.P. to the column'); al = [2., 7.] + [10. + 3 * i for i in range(5)]; rows2(f, al, (-g,), B - 1 * IN, 1., (1 + cb + tf) * IN, w, False)
    for c0, c1 in ((-bf / 2 + .1, -tw / 2), (tw / 2, cf - .1)): f.flat(4.25, 4.75, c0, c1, T - (d - tf) * IN, T - tf * IN, 'stiffener', 'PL 1/2" stiffener over PL S')

def end335(s, col, m, o, code):
    """335G at 504, 505, 1004 and 335M at 1005: the beam along the columns' inner ends (m) on a seat between two brackets, a plate over it; the beam that frames into it (o) tied by its flanges to the column's side; the plate
    over the 24WF beside the column is the same one carried on (6-AB7-2.2).  a along m from the column's centre, c from m's web to the column"""
    c = CB[col]; z = m['a'][1]; u, n, cf = across(s, col, z); M_ = code == '335M'; f = Fr(s, (c['x'], z), u, n, code, '6-AB1-142.9' if M_ else '6-AB1-142.3, 142.2', col); hw, t2, w1 = plates(col); d, bf, tf, tw = shape(s, m); d = 16. if M_ else d; T = m['top']; B = T - d * IN; g = gage(bf) / 2
    d2, b2, tf2, tw2 = shape(s, o); d2 = o['ends']['a' if abs(o['a'][1] - z) < 1 else 'b'].get('d_', d2); ao = f.ac(*o['a'])[0]; q = 1 if ao > 0 else -1; ed = q * hw; h = w1 / 2 - 1
    if not M_:
        al = (-4.5, 0, 4.5); w = 'K, L 6 - 7/8" @ 4 1/2" ea. flange'; f.flat(-hw, hw, -bf / 2, cf, B - .625 * IN, B, 'seat', 'PL Q 5/8" under the 16B31, C.P. to the column'); f.flat(-hw, hw, -bf / 2, cf, T, T + .75 * IN, 'gusset', 'PL R 3/4" over the 16B31 (shimmed), C.P. to the column')
        rows2(f, al, (-g, g), B - .625 * IN, .875, (.625 + tf) * IN, w, False); rows2(f, al, (-g, g), T + .75 * IN, .875, (.75 + tf) * IN, w, True); h = 4.5
        for y0, y1 in ((T + .75 * IN, T + 1.25 * IN), (B - 1.125 * IN, B - .625 * IN)): f.flat(-h, h, min(cf + .4, max(cf - 1.2, g + .9)), cf + 1.5, y0, y1, 'plate', 'PL S 1/2 x 9" to the column\'s end plate')
        for k in (-1, 1): rect(f, k * (hw - t2 / 2), .5, -bf / 2, cf, B - .625 * IN, 8., 'PL P 1/2" (A 8") under PL Q, C.P. to the column')
    else:
        w = '8 - 3/4" top and bottom'; hs = hw + 1.6; al = [(-hw + .3) + i * (2 * hw - .6) / 5 for i in range(6)]
        for y0, y1, yb, dn in ((T, T + 1 * IN, T + 1 * IN, True), (B - 1 * IN, B, B - 1 * IN, False)):
            f.flat(-hs, hs, -bf / 2, cf - .05, y0, y1, 'gusset', f'PL 1" {"over" if dn else "under"} the beam (shimmed), C.P. to the column'); rows2(f, al, (-g,), yb, .75, (1 + (tf if dn else 1.)) * IN, w, dn); rows2(f, (al[0], al[-1]), (g,), yb, .75, (1 + (tf if dn else 1.)) * IN, w, dn)
        for y0, y1 in ((T + 1 * IN, T + 1.5 * IN), (B - 1.5 * IN, B - 1 * IN)): f.flat(-h, h, cf - 1.5, cf + 1.5, y0, y1, 'plate', 'PL 1/2" top and bottom to the column\'s end plate')
        for k, A in ((-q, 14.), (q, 12.)):
            a = k * 9.3; rect(f, a, 1., -bf / 2, cf, B - 1 * IN, A, f'PL 1" x {A:g}" under it, C.P. to the column')
            for c0, c1 in ((-bf / 2, -tw / 2), (tw / 2 + (.375 if k == -q else 0), bf / 2)): a_ = k * 8.2 if k == -q and c0 < 0 else a; f.flat(a_ - .25, a_ + .25, c0, c1, B + 1 * IN, T - tf * IN, 'stiffener', 'PL 1/2" web stiffeners' + (', this one 1" further in, clear of the 15[33.9 that frames in' if a_ != a else ''))
        e_ = -q; a1, a2 = e_ * 25., e_ * 1.5; c_ = lambda v0, v1: tuple(sorted((v0, v1))); w = '3/8" PL web reinforcement on the column\'s side, from 1\'-0" past the cut to the column\'s middle'; rf = tw / 2 + .375; f.flat(*c_(a2, a1), tw / 2, rf, B + 1.06 * IN, T - (tf + .06) * IN, 'webPL', w)
        w = 'L 7 x 4 x 3/4 x 1\'-0" on the column\'s side (20-AB-8 Det. A, section d-d), 4 - 1 1/8" in the reinforced web'; ch = [p for p in s.J['conn_parts'] if p['tag'].endswith('a:angle') and 'detail B (50K)' in p['src'] and abs(p['lo'][2] - z) < .3 and 5.3 < p['lo'][0] < 5.9]; y = (ch[0]['lo'][1] + ch[0]['hi'][1]) / 2 - .32 * IN; a0 = e_ * hw;          # (level with the angles of the 15[33.9 that frames in behind)
        f.flat(*c_(a0, a0 + e_ * 4), rf, rf + .75, y - 6 * IN, y + 6 * IN, 'angle', w); f.flat(*c_(a0, a0 + e_ * .75), rf + .75, rf + 7, y - 6 * IN, y + 6 * IN, 'angle', w)
        for i in range(4):
            v = a0 + e_ * 2.35, y + (i - 1.5) * 2.9 * IN; x = behind(s, f, *v, -tw / 2, r=.95); f.side(v[0], rf + .75, v[1], 1.125, 1.125 + tw + (x or 0), w, 'c', -1); s.note('a nut of the L 7 x 4 stands in what frames in behind') if x is None else None
    # the plates that tie the other beam's flanges to the column's side: V over it and on along the whole column, T under it through a slot in m's web, to 1'-6 1/2" from that web
    nb, db, nm = (3, .875, '6 - 7/8" ea. flange') if M_ else (2, 1., 'M 4 - 1" A490 @ 3" ea. flange'); r = gage(b2) / 2 + (0 if M_ else .05); cb = [-(bf / 2 + .5 + 1.6) - 3 * i for i in range(nb)]; lo_ = cb[-1] - 1.6; a1 = ed + q * 8.; L = c['sz'] * 12; e0 = ed + q * .02; ev = q * (hw + 1.8) if M_ else e0; yt = T + .25 * IN; w = f'PL {"" if M_ else "V "}3/4 x 8" over the beam and on along the column\'s side (one plate with 202D\'s U, as 6-AB7-2.2 draws it)'
    f.s.flat([f.p(*v) for v in ((e0, cf + L), (a1, cf + L), (a1, -bf / 2), (ao + q * b2 / 2, lo_), (ao - q * b2 / 2, lo_), (ev, -bf / 2)) + (((ev, cf), (e0, cf)) if M_ else ())], yt, yt + .75 * IN, 'gusset', w)
    f.s.flat([f.p(*v) for v in ((ao + q * (b2 / 2 - .05), -bf / 2 - .4), (ao + q * (b2 / 2 - .05), lo_), (ao - q * (b2 / 2 - .05), lo_), (ao - q * (b2 / 2 - .05), -bf / 2 - .4))], T, yt, 'shim', '1/4" shim, the shear plate\'s thickness'); f.flat(*sorted((ev, q * (hw + 3.9))), -bf / 2, tw / 2, T, yt, 'shim', '1/4" shim beside the shear plate')
    rows2(f, (ao - r, ao + r), cb, yt + .75 * IN, db, (1. + tf2) * IN, nm, True)
    w = f'PL {"" if M_ else "T "}3/4 x 8" under the beam, through the other\'s web and to 1\'-6 1/2" along the column\'s side, C.P.'; yb = o['top'] - (d2 + .75) * IN; c0 = min(18.5, cf + 15.4); up = yb + .75 * IN
    f.s.flat([f.p(*v) for v in ((e0, -tw / 2 - .02), (a1, -tw / 2 - .02), (a1, -bf / 2), (ao + q * b2 / 2, lo_), (ao - q * b2 / 2, lo_), (e0, -bf / 2))], yb, up, 'gusset', w); f.flat(*sorted((e0, a1)), tw / 2 + .02, c0, yb, up, 'gusset', w); rows2(f, (ao - r, ao + r), cb, yb, db, (.75 + tf2) * IN, nm, False)

def shear(s):
    """6-AB7-2.2, 2.3 between 504 and 505, 1004 and 1005: a along x from the middle, c from the 16B31s' web to the edge girder's.  The plate lies level on the 16B31s; the floor beams and the edge girder, 1/4" lower, take a fill"""
    M = s.J['members']
    for q, cs, nos in ((-1., ('504', '505'), (543, 1222)), (1., ('1004', '1005'), (948, 1087))):
        m, G = thru(s, nos[0]), thru(s, nos[1]); z = m['a'][1]; f = Fr(s, (0., z), (1., 0.), (0., q), '6-AB7-2.2', '6-AB7-2.2, 2.3', ' - '.join(cs)); T = m['top']; d, bf, tf, tw = shape(s, m); dg, bg, tg, wg = shape(s, G); cg = abs(G['a'][1] - z) * 12; y = T + .25 * IN; TG = G['top']; B = 40.; b24 = 6.; g = 1.5 if '1005' in cs else gage(bf) / 2
        w = 'the shear plate, PL 1/4"'; f.flat(-B + .1, B - .1, .2, cg - .3, T, y, 'shearplate', w); fl = lambda *v: f.flat(*v, TG, T, 'filler', '1/4" fill under the shear plate: these beams stand at (-7 3/4), the core\'s at (-7 1/2)'); hs = SPL_ - .03
        fl(-hs, hs, cg - bg / 2, cg - .3)
        w = '24 - 7/8" in the 16B31s\' upper flanges: 3 1/2", ten equal spaces, 3 1/2" at the joint, ten, 3 1/2"'
        for k in (-1, 1):
            tf_ = shape(s, thru(s, 1892))[2] if q > 0 and k > 0 else tf
            for a in [1.75 + i * 32.35 / 10 for i in range(11)] + [37.6]: v = a > 36.2; f.up(k * (a if not v else 37.6), g, y + (.75 * IN if v else 0), .875, (.25 + tf_ + (.75 if v else 0)) * IN, w, True)
        n_ = int((2 * hs - 2.6) // 2.92); w = '24 - 7/8" equally spaced on the edge girder: those between the plates over the 24WFs, whose own 1 1/8" bolts go through it at the ends'; [f.up((i - n_ / 2) * 2.92, cg - gage(bg) / 2, y, .875, (.5 + tg) * IN, w, True) for i in range(n_ + 1)]
        for k in (-6.1, -18.3, -30.5, 6.1, 18.3, 30.5):
            w = 'six L 2 x 1 1/2 x 1/4 under it, spaced equally, 1/4" welds'; f.flat(k - .125, k + .125, bf / 2 + .5, cg - bg / 2 - .5, T - 2 * IN, T, 'angle', w); f.flat(k + .125, k + 1.375, bf / 2 + .5, cg - bg / 2 - .5, T - 2 * IN, T - 1.75 * IN, 'angle', w)
        c0, c1 = bf / 2, cg - bg / 2; P = [(a, c) for c in (c0 + 3, c1 - 7, c1 - 3) for a in (-30.5, -18.3, -6.1, 6.1, 18.3, 30.5)] + [(a, c0 + 9 + 12 * i) for i in range(4) for a in (-24.4, -12.2, 0, 12.2, 24.4)]; s.studs.append(dict(top=round(y, 5), d=.75, h=3, pts=[[round(v, 4) for v in f.p(*p)] for p in P], src=f'{s.src}; 38 - 3/4" x 3" studs: six, four rows of five at 1\'-0", twelve'))
        for col in cs:
            c = CB[col]; k = 1 if c['x'] > 0 else -1; fb = next(o for o, e in ends(s, '202D') if o['a'][0] * k > 0 and o['a'][1] * q > 0); df, bff, tff, twf = shape(s, fb); cf = abs(c['z'] - z) * 12 - c['sz'] * 6; L = c['sz'] * 12; ab = abs(fb['a'][0]) * 12; a_ = lambda v0, v1: tuple(sorted((k * v0, k * v1))); wh = 'fill on the 24WF beside the column, (-7 3/4)'
            f.flat(*a_(ab - bff / 2, 44 - .1), cf + .15, cg - 8, TG, T, 'filler', '1/4" ' + wh); f.flat(*a_(ab, 44 - .1), cf + .15, cf + L, T, y, 'shim', '1/4" shim beside the shear plate on the 24WF')
            w = f'15 - 1" equally spaced along {col}, through the plate beside the column, the shear plate and the 24WF\'s flange'; [f.up(k * (ab - 2.75), cf + (L - 2.2 if i == 14 else 1.9 + 3.4 * i), y + .75 * IN, 1., (1.25 + tff) * IN, w, True) for i in range(15)]
            w = 'PL 3 x 3/8 x 4\'-4" on it, welded to the column\'s side'; f.flat(*a_(41, 44 - .02), cf, cf + L, y + .75 * IN, y + 1.125 * IN, 'plate', w)
            [f.up(k * (ab - 2.75), cf + L + v, y, .875, (.5 + tff) * IN, f'4 - 7/8" on the 24WF past {col}', True) for v in (1.6, 4.5, 7.4, 10.3)]
SPL_ = 19.7                                                            # to where the plates over the 24WFs leave the edge girder's middle: 40" less their half length

def plates473(s, x, m, code, west, east):
    """over the 24WF m at x: a along x, c north-south; laid over the shear plate (6-AB7-2.2), filled out beyond it"""
    d, bf, tf, tw = shape(s, m); z = west['a'][1]; T0 = m['top']; T = T0 + .5 * IN; A = code == '473A'; f = Fr(s, (x, z), (1., 0.), (0., 1.), code, '6-AB2-124' if A else '6-AB2-133'); t = .5 if A else .75; a0 = bf / 2 + .5 + 1.9; al = [a0 + 3.375 * i for i in range(4)]; L = 40. - SPL_; hs = {-1: shape(s, west), 1: shape(s, east)}; w = max(v[1] for v in hs.values()) / 2; g = gage(bf) / 2
    f.flat(-L, L, -w, w, T0, T0 + .25 * IN, 'filler', '1/4" fill under the shear plate and beside it'); f.cut((-L, L, -w, w), T0 + .25 * IN, T, 'filler', '1/4" fill beyond the shear plate', names=('6-AB7-2.2 shear',))
    if A:
        for q in (-1, 1): f.flat(-bf / 2, bf / 2, *sorted((q * w, q * 7.9)), T0, T0 + .25 * IN, 'filler', '1/4" fill on the 24WF'); f.cut((-bf / 2, bf / 2, *sorted((q * w, q * 7.9))), T0 + .25 * IN, T, 'filler', '1/4" fill on the 24WF beyond the shear plate', names=('6-AB7-2.2 shear',))
    why = 'PL 1/2" over the three beams, 8 - 1 1/8" @ 3 3/8" in each' if A else 'PL 3/4" over both girders, 8 - 1 1/8" ea. side'; f.s.flat([f.p(*q) for q in (((-L, -w), (-bf / 2, -7.9), (bf / 2, -7.9), (L, -w), (L, w), (bf / 2, 7.9), (-bf / 2, 7.9), (-L, w)) if A else ((-L, -w), (L, -w), (L, w), (-L, w)))], T, T + t * IN, 'splice', why)
    for q in (-1, 1): rows2(f, [q * a for a in al], (-gage(hs[q][1]) / 2, gage(hs[q][1]) / 2), T + t * IN, 1.125, (t + .5 + hs[q][2]) * IN, why, True)
    if A: rows2(f, (-g, g), (-6.125, -2.75, 2.75, 6.125), T + t * IN, 1.125, (t + .5 + tf) * IN, why, True)

def splice433(s):
    """569 / 570: a from the joint, east +"""
    m1, m2 = thru(s, 569), thru(s, 570); x = (max(m1['a'][0], m1['b'][0]) + min(m2['a'][0], m2['b'][0])) / 2; z = m1['a'][1]; f = Fr(s, (x, z), (1., 0.), (0., 1.), '433A', '6-AB2-89'); d, bf, tf, tw = shape(s, m1); T = m1['top']; g = gage(bf) / 2; al = [2.25 + 3 * i for i in range(4)]; L = al[-1] + 1.75
    w = 'PL 3/4" on both, 8 - 1 1/8" ea. side'; f.flat(-L, L, -bf / 2, bf / 2, T, T + .75 * IN, 'splice', w); rows2(f, [q * a for q in (-1, 1) for a in al], (-g, g), T + .75 * IN, 1.125, (.75 + tf) * IN, w, True)
    w = 'PL 3/8" ea. side of the web, 8 - 3/4" ea. side; nothing below'; y = T - (tf + .5 + 6.2) * IN; h = 5.75; R0, R1 = tw / 2 + .375, tw / 2          # (570's web PL 3/8 lies on the north side)
    for c0, c1 in ((-R0 - .375, -R0), (R1, R1 + .375)): f.flat(-6.7, 6.7, c0, c1, y - h * IN, y + h * IN, 'splice', w)
    f.flat(-6.7, -.15, -R0, -tw / 2, y - h * IN, y + h * IN, 'shim', 'shim plate beside 570\'s web PL 3/8"')
    for a in (2., 5.):
        for q in (-1, 1):
            for i in range(4): f.side(q * a, R1 + .375, y + (i - 1.5) * 3 * IN, .75, .75 + .375 + tw, w, 'c', -1)

def seats317(s, col, code):
    """a along the girder from the column's centre, c from its web to the column"""
    c = CB[col]; x = XW if c['x'] < 0 else XE; m = girder_at(s, 1, x, c['z']); x = m['a'][0]; u, n, cf = beside_z(col, x); f = Fr(s, (x, c['z']), u, n, code, '6-AB1-124, 124.1', col); hz = c['sz'] * 6; d, bf, tf, tw = shape(s, m); T = m['top']; B = T - d * IN; g = gage(bf) / 2; tq, A = (1.25, 12.) if code == '317A' else (1., 14.)
    for q in (-1, 1):
        w = f'PL Q {"1 1/4" if tq > 1 else "1"}" x 9" under the girder, C.P. to the column, K 4 - 7/8"'; f.flat(*sorted((q * (hz - 9), q * hz)), -bf / 2, cf, B - tq * IN, B, 'seat', w); a = q * (hz - 4.5); rect(f, a, 1., -bf / 2, cf, B - tq * IN, A, f'PL P 1" x {"1-0" if A == 12 else "1-2"}", C.P. to the column'.replace('1-', '1\'-')); rows2(f, (a - 2.5, a + 2.5), (g,), B - tq * IN, .875, (tq + tf) * IN, w, False); fb = [f.ac(*o[k])[0] for o in s.J['members'] for k in 'ab' if o['shape'] == '18WF45' and abs(o[k][0] - x) < .1]
        for a_ in (a - 2.5, a + 2.5): v = min(fb, key=lambda v: abs(v - a_)); a_ = v + math.copysign(1.15, a_ - v) if abs(v - a_) < 1.15 else a_; f.up(a_, -g, B - tq * IN, .875, (tq + tf) * IN, w, False)
        lg = 6. if bf / 2 - (cf - 4) < 1.6 else 4.; w = f'top L {lg:g} x 4 x 5/16 x 0\'-6" (shimmed), 2 - 3/4" @ 3"' + ('; its leg 6" where the sheet has 4": the east girder stands 1" farther from the column than the west one (ASSUMED)' if lg > 4 else ''); L_top(f, a - 3, a + 3, cf, T, lg, 4, .3125, w); r = (max(cf - lg, tw / 2 + .5) + bf / 2) / 2 if cf - lg + .85 > g else g; rows2(f, (a - 1.5, a + 1.5), (r,), T + .3125 * IN, .75, (.3125 + tf) * IN, w, True)

def edge(s):
    M = s.J['members']; m = lambda *q: thru(s, *q)
    for c in ('501', '508', '1001', '1008'): corner237(s, c)
    for c, d in (('502', '251B'), ('503', '251B'), ('506', '251A'), ('507', '251A'), ('1002', '251A'), ('1003', '251A'), ('1006', '251C'), ('1007', '251A')): box251(s, c, d)
    for q in ends(s, '251A', '251B', '251C', '317A', '317B', '433A'): built((q[0]['no'], q[1], det(*q)))
    for o, e in ends(s, '202D'):
        col = min(('504', '505', '1004', '1005'), key=lambda c: abs(CB[c]['x'] - o['a'][0]) + abs(CB[c]['z'] - o[e][1])); bear202(s, col, o, e); built((o['no'], e, '202D'))
    for col, no, o, d in (('504', 543, (522, -3.25), '335G'), ('505', 544, (522, 3.25), '335G'), ('1004', 948, (539, -3.25), '335G'), ('1005', 1892, (540, 3.1667), '335M')): end335(s, col, m(no), min((k for k in M if k['no'] == o[0]), key=lambda k: abs(k['a'][0] - o[1])), d)
    shear(s); [built((q[0]['no'], q[1], det(*q))) for q in ends(s, '335G', '335M')]
    z = lambda no, x: next(o for o in M if o['no'] == no and abs(o['a'][0] - x) < .1)
    plates473(s, -3.3333, z(5134, -3.3333), '473A', m(574), m(1222)); plates473(s, 3.3333, z(5134, 3.3333), '482A', m(1222), m(576)); plates473(s, -3.3333, z(5133, -3.3333), '482A', m(567), m(1087)); plates473(s, 3.3333, z(5133, 3.3333), '482C', m(1087), m(569))
    splice433(s)
    for c in ('601', '608', '901', '908'): seats317(s, c, '317B')
    for c in ('701', '708', '801', '807'): seats317(s, c, '317A')
    for d, l in ((560, 559), (557, 558), (561, 562), (564, 563)): G7.unlike(s, '419A', m(d), m(l))

def share430(J, no, x, sz):
    """the floor beams on x = 43.33 stand 8" from the splices 430A (6-AB2-81): their angles lie on the splice's outer PL 1/2 and a filler beside it, the inner bolts are the splice's own (as Floor 7)"""
    h = .5 * IN; Z = ZN if sz < 0 else ZS; m, e = next((m, e) for m in J['members'] for e in 'ab' if m['no'] == no and abs(m['a'][0] - x) < .05 and abs(m[e][1] - Z) < .3); x = m['a'][0]; sx = 1 if x > 0 else -1; m[e][1] = round(m[e][1] + sz * h, 5); tag = f'conn:{no}{e}:angle'
    A = [p for p in J['conn_parts'] if p['tag'] == tag and abs((p['lo'][0] + p['hi'][0]) / 2 - x) < .5]; assert len(A) == 4; y0, y1 = A[0]['lo'][1], A[0]['hi'][1]; out = max(A, key=lambda p: p['hi'][0] - p['lo'][0]); face = max((abs(out[k][2]) for k in ('lo', 'hi')))
    sp = [b for b in J['bolts'] if b['ax'] == 2 and '430A' in b['src'] and abs((b['c0'] + b['c1']) / 2 - Z) < .05 and abs(b['p'][0] - (x - sx * .24)) < .03]; assert len(sp) == 7, len(sp); own = [b for b in J['bolts'] if b['src'].startswith(f'{no} (') and abs((b['p'][0] if b['ax'] == 2 else (b['c0'] + b['c1']) / 2) - x) < .5 and abs((b['c0'] if b['ax'] == 2 else b['p'][1]) - Z) < .5]
    ys = sorted({round(b['p'][1] if b['ax'] == 2 else b['p'][0], 4) for b in own}); dy = min((b['p'][1] - ys[0] for b in sp), key=abs)
    for p in A:
        for k in ('lo', 'hi'): p[k][2] = round(p[k][2] + sz * h, 5); p[k][1] = round(p[k][1] + dy, 5)
    y0 += dy; y1 += dy; lx = abs(sp[0]['p'][0]); fc = (max(abs(p['lo'][2]) for p in A if p['hi'][2] - p['lo'][2] < .05) if sz < 0 else max(abs(p['hi'][2]) for p in A if p['hi'][2] - p['lo'][2] < .05))
    J['bolts'][:] = [b for b in J['bolts'] if not (b['ax'] == 2 and any(b is o for o in own) and (b['p'][0] - x) * sx < 0)]
    for b in own:
        if b['ax'] == 0: b['p'] = [round(b['p'][0] + dy, 5), round(b['p'][1] + sz * h, 5)]
        else: k = max(('c0', 'c1'), key=lambda k: abs(b[k])); b[k] = round(b[k] + sz * h, 5); b['p'][1] = round(b['p'][1] + dy, 5)
    for b in sp:
        if y0 < b['p'][1] < y1: k = max(('c0', 'c1'), key=lambda k: abs(b[k])); b[k] = round(sz * fc, 5); b['src'] += f'; through {no}\'s angle too'
    edge_ = max(abs(p['lo'][0]) if sx < 0 else abs(p['hi'][0]) for p in J['conn_parts'] if ':splice' in p['tag'] and '430A' in p['src'] and abs((p['lo'][2] + p['hi'][2]) / 2 - Z) < .2 and abs(abs((p['lo'][0] + p['hi'][0]) / 2) - 42.67) < .1 and (p['lo'][0] > 0) == (sx > 0)); xs = sorted((sx * (edge_ + .002), sx * max(abs(p[k][0]) for p in A for k in ('lo', 'hi')))); web = SH_W; zs = sorted((sz * (abs(Z) + web), sz * (abs(Z) + web + h)))
    J['conn_parts'].append(dict(lo=[round(xs[0], 5), round(y0 + .006, 5), round(zs[0], 5)], hi=[round(xs[1], 5), round(y1 - .006, 5), round(zs[1], 5)], g=A[0]['g'], src=A[0]['src'] + '; filler PL 1/2" beside the splice\'s plate (430A)', tag=f'conn:{no}{e}:filler'))
def mend(J):
    """ends that two details share: each made to clear the other"""
    M = J['members']; one = lambda no, x=None: next(m for m in M if m['no'] == no and (x is None or abs(m['a'][0] - x) < .05))
    for q in ((5150, -43.3337, -1.), (5135, 43.333, -1.), (5149, -43.3337, 1.), (5149, 43.333, 1.)): share430(J, *q)
    for p in J['conn_parts']:                                                                      # 5150 at 574's shallow end: its connection a row higher, over 574's slotted plate
        if p['tag'].startswith('conn:5150a') and abs((p['lo'][0] + p['hi'][0]) / 2 + 10) < .5:
            for k in ('lo', 'hi'): p[k][1] = round(p[k][1] + .25, 5)
        if p['tag'] == 'conn:6953a:seatPL': p['lo'][0] = 23.755                                       # 254D: the lower plate stops at the deep beam's web
    for b in J['bolts']:
        if b['src'].startswith('5150 (') and 'left' in b['src'] and abs((b['p'][0] if b['ax'] == 2 else b['c0']) + 10) < .5: k = 1 if b['ax'] == 2 else 0; b['p'][k] = round(b['p'][k] + .25, 5)
    for p in J['conn_parts']:                                                                      # 430A beside the floor beams at 43.33: the flange plates 1/2" longer there, for the bolt slid off the beam's web
        if p['tag'].endswith(':flangePL') and '430A' in p['src'] and abs(p['hi'][0] - 43.5) < .02: p['hi'][0] = round(p['hi'][0] + .5 * IN, 5)
    q = one(512); q['ends']['a'].update(bf=1.11); q = one(653); q['ends']['a'].update(bf=.27)          # 368A's lower plate under 520; 283M's seat under 642
    q = next(m for m in M if m['shape'] == '15CH33.9' and abs(m['a'][0] - 5.44) < .2); q['ends']['a']['bf'] = max(q['ends']['a'].get('bf') or 0, round(3.3 * IN, 5))                    # clear of 335M's nuts on 1892's lower flange
    n91 = [b for b in J['bolts'] if b['src'].startswith('91 (') and b['ax'] == 2]; o = [b for b in J['bolts'] if b['src'].startswith(('622 (', '624 (', '112 (', '113 (')) and b['ax'] == 2]
    drop = [b for b in n91 if any(math.dist(b['p'], c['p']) < 1.6 * IN and abs(b['c0'] - c['c0']) < .3 for c in o)]; J['bolts'][:] = [b for b in J['bolts'] if not any(b is d for d in drop)]          # one bolt through both legs, back to back (RULES 114)
SH_W = .46 / 24                                                        # half a 27WF84's web

def add(J, V):
    import f9_core, f9_wallends
    f9_core.before(J); f9_wallends.before(J); mend(J)
    T = F.TYP = 414. - 7.5 * IN; keep = FJ.tubes; FJ.tubes = lambda J: None; fx = F.fixed; F.fixed = lambda J: standing(J, fx)
    try: s = Joints(J)
    finally: FJ.tubes = keep; F.fixed = fx
    s.FL = 9; s.studs = []; M = J['members']
    edge(s); f9_core.add(s, T); f9_wallends.add(s, V)
    s.webbolts(); n0 = 0; J.pop('_wall', None)
    from f9_ducts import keep_off
    nm = sum(keep_off(r) for r in J['stud_rows'] if r['pts']); J['notes'].append(f'{nm} studs spread off the header ducts and the deck\'s cells'); print('   ', J['notes'][-1])      # v2.13.3
    for r in J['stud_rows']:                                                                        # no stud where a plate or a bolt's head stands
        q = [p for p in r['pts'] if not s.W.hits(box4(p[0] - .7 * IN, p[1] - .7 * IN, p[0] + .7 * IN, p[1] + .7 * IN), r['top'] + .1 * IN, r['top'] + 3 * IN)]; n0 += len(r['pts']) - len(q); r['pts'] = q
    for r in s.studs: r['pts'] = [p for p in r['pts'] if not s.W.hits(box4(p[0] - .7 * IN, p[1] - .7 * IN, p[0] + .7 * IN, p[1] + .7 * IN), r['top'] + .1 * IN, r['top'] + 3 * IN)]
    J['stud_rows'] += s.studs; J['notes'].append(f'{n0} of the studs left out at the joints\' plates'); print('   ', J['notes'][-1])
    for k, v in sorted(s.n.items()): print('   ', k, v)
    [print('   ', t) for t in s.log]; J['notes'] += s.log
    for t in sorted(set(conn_f7.later), key=str): print('    STILL TO BUILD', t)
