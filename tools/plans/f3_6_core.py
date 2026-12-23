"""Tower A, Floors 3 - 6: the joints inside the core and of its trusses (v2.11.2), called by f3_6_joints.add with its Joints (s).  Where Floor 2 has the same sheet under another letter its function
(f2_core.py) is used with these floors' members (N); here is what only these floors have: 806A / B at 605 and 604, the 16 x 8 boxes' ends (379A, 380A, 816A, 817A, 889A), the tubes on the channels (480), the outer
channels' joint (410B), 172B, 813C.  Read: docs/readings/f3_6_framing.md, docs/readings/core_trusses.md."""
import math
import f2_outer as F
import f2_core as FC, f2_edge, f2_trusses, f3_6_edge
from f2_outer import IN, box4
from f2_core import Fr, shape
from place import CB, CORE_P

ROWS = {3: range(2924, 2936), 4: (2958, 2925, 2960, 2961, 2928, 2963, 2964, 2931, 2932, 2933, 2934, 2965), 5: (3055, 2925, 3057, 3058, 2928, 3060, 3061, 2931, 3063, 3064, 2934, 3066)}; ROWS[6] = ROWS[4]
PAST = {3: dict(c603='205H', c606='205H', c903='205H', c904='335E', c905='307F', c906='205H'), 4: dict(c603='205H', c606='205H', c903='205H', c904='335E', c905='307F', c906='205H'),
        5: dict(c602='205H', c604='335E', c605='205H', c607='205H', c902='205H', c904='335E', c905='307F', c907='205H')}; PAST[6] = PAST[4]
det = lambda m, e: (m.get('sched') or {}).get('left' if e == 'a' else 'right')


def names(J, FL):
    FC.N.update(girders=tuple(m['no'] for m in J['members'] if m['no'] and m['shape'].startswith(('BU16x8', 'BX16x8')) and m['shape'] != 'BX16x8o'), side=(2923, 2921, 2922), row=(ROWS[FL][0], ROWS[FL][6]), rows=tuple(ROWS[FL]), across=1976, at702=(1964, 1965, 1966, 1967), at706=(1706, 1966), at703=(1729, 1965), opp=(1991, 3062),
                c294='294B', c337='337B', c282='282C', c307='307F', c335='335E', c377='377A', web377=.625)


def before(J, FL):
    """what the joints ask of the members and of the library's parts, before anything is set against them"""
    e = next(m for m in J['members'] if m['no'] == 1965)['ends']['b']; e['bf'] = e['web'] = round(max(e.get('bf') or 0, 2.9 * IN), 5)     # 282C: 1965's lower flange and web stop at the erection angle
    has = {m['no'] for m in J['members']}; at = lambda p, x: abs(p - x) < .75
    # 806A, 806B: 2923's 235B stands at the column's far end, its web there without an angle: the seat and the plates turned over about the column's centre
    for col, on in (('605', True), ('604', 3062 not in has)):
        c = CB[col]; x = math.copysign(3.33, c['x']); 
        if not on: continue
        J['conn_parts'][:] = [p for p in J['conn_parts'] if not (p['tag'] == 'conn:2923a:angle' and at(p['lo'][0], x))]
        for p in J['conn_parts']:
            if p['tag'].startswith('conn:2923a:') and at(p['lo'][0], x): p['lo'][2], p['hi'][2] = round(2 * c['z'] - p['hi'][2], 5), round(2 * c['z'] - p['lo'][2], 5); p['src'] = p['src'].replace('6-AB1-42 / 42.1', '6-AB1-42 / 42.1, at the column\'s far end (6-AB1-312, 312.1)')
        J['bolts'][:] = [b for b in J['bolts'] if not ((b.get('src') or '').startswith('2923 (') and '235B' in b['src'] and b['ax'] != 1 and at(b['p'][0] if b['ax'] == 2 else b['c0'], x))]
        for b in J['bolts']:
            if (b.get('src') or '').startswith('2923 (') and '235B' in b['src'] and at(b['p'][0], x): b['p'][1] = round(2 * c['z'] - b['p'][1], 5)
        o = next(m for m in J['members'] if m['no'] == 2923 and at(m['a'][0], x))['ends']['a']; o['web'] = round(max(o.get('web') or 0, 3.6 * IN), 5)         # (its web stops at the girder's flange, as drawn)
    # 66 on 1950 / 1945: the tube's angles and 1946's / 1952's on the two sides of one web take the same bolts: the tube's own two rows left out
    own = [(b['p'], (b['c0'] + b['c1']) / 2) for b in J['bolts'] if b['ax'] == 0 and (b.get('src') or '').startswith(('1946 (', '1952 ('))]
    J['bolts'][:] = [b for b in J['bolts'] if not (b['ax'] == 0 and (b.get('src') or '').startswith('66 (') and any(abs(b['p'][0] - p[0]) < .06 and abs(b['p'][1] - p[1]) < .02 and abs((b['c0'] + b['c1']) / 2 - c) < .04 for p, c in own))]
    for m in J['members']:                                                                          # 1976, 1978: their webs coped clear of the nuts inside the girder's flanges (307F's, the splice's)
        if m['no'] in (1976, 1978):
            q = min((m['ends'][k] for k in 'ab'), key=lambda q: q.get('to') != 'beam'); q['cope_top'] = max(q.get('cope_top') or 0, .19); q['cope_bot'] = max(q.get('cope_bot') or 0, .17)
    sp = [p for p in J['conn_parts'] if p['tag'] == 'conn:2934b:splice']
    for p in J['conn_parts']:
        if p['tag'] == 'conn:1978a:angle' and sp and p['hi'][0] > sp[0]['lo'][0] > p['lo'][0]: p['hi'][0] = round(sp[0]['lo'][0] - .06 * IN, 5)      # (its leg on the splice's side ends at the splice's plate)
        if p['tag'] == 'conn:1130b:seat': p['lo'][0] = round(max(p['lo'][0], CB['903']['x'] - .32), 5)                                            # (between the column's two side plates)
    # 335E: 235B's one angle on the side away from the beam across, whose own two stand opposite
    for no, k, x in ((2921, 'b', -3.3337),) + (((2923, 'a', -3.3337),) if 3062 in has else ()):
        z = next(m for m in J['members'] if m['no'] == no and at(m[k][0], x))[k][1]
        for p in J['conn_parts']:
            if p['tag'] == f'conn:{no}{k}:angle' and at(p['lo'][0], x): p['lo'][0], p['hi'][0] = round(2 * x - p['hi'][0], 5), round(2 * x - p['lo'][0], 5)
        for b in J['bolts']:
            if not (b.get('src') or '').startswith(f'{no} (') or '235B' not in b['src']: continue
            if b['ax'] == 2 and at(b['p'][0], x) and abs((b['c0'] + b['c1']) / 2 - z) < .12: b['p'][0] = round(2 * x - b['p'][0], 5)
            if b['ax'] == 0 and at(b['c0'], x) and abs(b['p'][1] - z) < .5: b['c0'], b['c1'] = round(2 * x - b['c1'], 5), round(2 * x - b['c0'], 5)


def node806(s, d, wp, as_, th):
    """605 (806A) and 604 (806B): the beam to the girder by its web, the one along the column by its flange; at 605 one plate takes the diagonal and the beam too"""
    T = F.TYP; A = d == '806A'; c = CB['605' if A else '604']; m = next(o for o in s.J['members'] if o['no'] in ((1731,) if A else (1732, 2959)) and abs(o['a'][0] - wp[0]) < .3); e = min('ab', key=lambda k: math.dist(m[k], wp)); o = next(o for o in s.J['members'] if o['no'] == 2923 and abs(o['a'][0] - wp[0]) < .6)
    f = Fr(s, wp, (1., 0.), (0., -1.), d, '6-AB1-312' if A else '6-AB1-312.1', '605' if A else '604'); gd, gb, gt, gw = shape(s, next(q for q in s.J['members'] if q['no'] == th.no)); B = T - gd * IN; src = s.src
    a = s.core_arm(m, e, d, wp); f2_edge.inweb(a, 4.5)
    for ph in (1, 2): s.web(a, ('sp', 8, .75, .3125, .3125, 4), th.B + th.tf, th.T - th.tf, th, ph)
    s.src = src; f.flat(-.15625, .15625, gw / 2, gb / 2, T - (gd - gt) * IN, T - gt * IN, 'stiffener', 'stiffener PL 5/16" on the girder\'s other side')
    ax = f.ac(o['a'][0], 0)[0]; r = ax - 1.75 if A else ax + 1.75; d2, b2, t2, w2 = shape(s, o); d1, b1, t1, w1 = shape(s, m); dg = next((q for q in as_ if q.no == 1730), None)
    PS = [[(-6.95, -13.85), (3.5, -13.85), (3.5, -3.7), (-6.95, -3.7)], [(-6.95, -3.7), (.7, -3.7), (.7, 2.6), (-6.95, 2.6)], [(-6.95, 2.6), (.7, 2.6), (4.5, 6.), (4.5, 14.5), (-6.95, 14.5)]] if A else [[(1.1, -2.9), (6.6, -2.9), (6.6, 2.1), (1.1, 2.1)], [(1.1, 2.1), (6.6, 2.1), (6.6, 15.25), (-2.3, 15.25), (-2.3, 4.5)]]     # (one plate, laid in its convex parts)
    if dg:                                                                                          # the diagonal's flanges run on to the beam's and the girder's edges, cut along them as drawn
        s1 = min((x - wp[0]) * dg.u[0] + (z - wp[1]) * dg.u[1] for x, z in dg.top)
        for y0, y1 in ((dg.T - dg.tf, dg.T), (dg.B, dg.B + dg.tf)): s.flat(F.clip(F.clip(dg.strip(0, s1, -dg.bf / 2, dg.bf / 2), (-1., 0.), -(wp[0] - 3.7 * IN)), (0., 1.), wp[1] + 3.75 * IN), y0, y1, 'flange', '1730\'s flange, cut along 1731\'s')
    cs = (5.7, 8.3, 10.7, 13.05) if A else (5.1, 7.8, 10.9, 13.9); D = .75 if A else 1.; ga = [(-5.35, q) for q in (-1.95, 1.95)] + [(-2.25, q) for q in (-1.95, 1.95)] if A else [(q, k) for q in (2.6, 5.1) for k in (-1.9, 1.9)]
    if gd - d2 > .06: f.flat(max(-6.9 if A else -2.2, ax - b2 / 2), min(4.4 if A else 6.5, ax + b2 / 2), 4., 14.4 if A else 15.1, B, T - d2 * IN, 'filler', f'filler PL {gd - d2:.2f}" under 2923')
    if A and gd - d1 > .06: f.flat(-b1 / 2, 3.45, -13.8, -4., B, T - d1 * IN, 'filler', f'filler PL {gd - d1:.2f}" under 1731')
    if dg and dg.B - B > .06 * IN:                                                                   # (v2.11.5)
        P = dg.strip(-1., 1.6, -dg.bf / 2, dg.bf / 2)
        for n_, d_ in (((-1., 0.), -(wp[0] - 3.7 * IN)), ((1., 0.), wp[0] - 6.9 * IN), ((0., 1.), wp[1] + 3.75 * IN), ((0., -1.), -(wp[1] + 13.8 * IN))): P = F.clip(P, n_, d_)
        s.flat(P, B, dg.B, 'filler', f'filler PL {(dg.B - B) / IN:.2f}" under 1730')
    for y0, y1, dn in ((T, T + .5 * IN, True), (B - .5 * IN, B, False)):
        for P in PS: s.flat([f.p(*q) for q in P], y0, y1, 'gusset', f'PL 1/2" {"over" if dn else "under"} the girder, the beams{" and the diagonal" if A else ""}' + (', cut at the column\'s joint' if A else ''))
        y = y1 if dn else y0; g = lambda dp, tf: (.5 + tf + (0 if dn else gd - dp)) * IN
        for q in cs: f.up(r, q, y, 1., g(d2, t2), '2923\'s flange, 4 - 1" ea. flange', dn)
        for q, k in ga: f.up(q, k, y, D, g(gd, gt), f'the girder\'s flange, 4 - {"3/4" if A else "1"}" ea. flange', dn)
        if A:
            for q in (5.55, 8.85, 12.1):
                for k in (-1.85, 1.85): f.up(k, -q, y, .75, g(d1, t1), '1731\'s flange, 6 - 3/4" ea. flange', dn)
            if dg:
                for k in (-1.75, 1.75):
                    n = f.ac(wp[0] + dg.n[0], wp[1] + dg.n[1]); u = f.ac(wp[0] + dg.u[0], wp[1] + dg.u[1]); t = (-5.55 - n[0] / 12 * k) / (u[0] / 12); f.up(-5.55, u[1] / 12 * t + n[1] / 12 * k, y, .75, g(dg.d / IN, dg.tf / IN), '1730\'s flange, 2 - 3/4" ea. flange', dn)


def boxes(s, m, e, d, T):
    """the 16 x 8 box's end between two plates on the column; 816A, 817A, 889A: the plates are the truss's and take its brace too (f2_core.truss)"""
    A = m[e]; col = min(CORE_P, key=lambda k: math.dist((CB[k]['x'], CB[k]['z']), A)); c = CB[col]; sg = 1 if m['b' if e == 'a' else 'a'][0] > A[0] else -1; dp, bf, tf, tw = shape(s, m); y = T - dp / 2 * IN; B = T - dp * IN; h = bf / 2; hx = c['sx'] * 6
    f = Fr(s, (c['x'] + sg * hx * IN, A[1]), (float(sg), 0.), (0., 1.), d, {'379A': '6-AB1-186', '380A': '6-AB1-187', '380C': '6-AB1-187', '816A': '6-AB5-14, 14.1', '817A': '6-AB5-15, 14.1', '889A': '6-AB5-95'}[d], col); a0 = f.ac(*A)[0]; t = .5 if d in ('379A', '889A') else 1.5
    al = [q - hx for q in (20.5, 23.5, 26.5, 29.5)] if d in ('816A', '817A') else [q + 3.4 for q in (0, 3, 6, 9)] if d == '889A' else [a0 + v for v in (1.5, 4.5, 7.5, 10.5)]; L = 31 - hx if d in ('816A', '817A') else 17.2 if d == '889A' else a0 + 12
    for q in (-1, 1):
        if d in ('379A', '380A', '380C'): f.flat(0, L, *sorted((q * h, q * (h + t))), y - 11 * IN, y + 11 * IN, 'gusset', f'PL {"1 1/2" if t > 1 else "1/2"} x 1\'-10" beside the box, C.P. to the column')
        for a in al:
            for i in range(4): f.side(a, q * (h + t), y + (i - 1.5) * 3 * IN, 1., t + tw, 'the box\'s side, 16 - 1" @ 3" ea. side', 'c', -q)
    if d in ('380A', '380C'): b = 17 - hx; f.flat(b, b + .75, -h, h, y - 11 * IN, y + 11 * IN, 'plate', 'PL 3/4" between the two')
    if d in ('817A', '889A'):
        w = 'L 4 x 3 1/2 x 7/16 under the box, 4 - 1" ea. side, 8 - 1" in the box'; ta = 7 / 16
        for q in (-1, 1):
            f.flat(max(a0, .5), L, *sorted((q * (h - ta), q * h)), B - 4 * IN, B, 'angle', w); f.flat(max(a0, .5), L, *sorted((q * (h - 3.5), q * (h - ta))), B - ta * IN, B, 'angle', w)
            for a in al: f.side(a, q * (h + t), B - 2.6 * IN, 1., t + ta, w, 'c', -q); f.up(a, q * 1.75, B - ta * IN, 1., (ta + tf) * IN, w, False)
    else:
        f.flat(a0, L, -h, h, B - .5 * IN, B, 'plate', 'PL 1/2" under the box, 8 - 1"')
        for a in al:
            for r in (-1.5, 1.5): f.up(a, r, B - .5 * IN, 1., (.5 + tf) * IN, 'the box\'s lower plate, 8 - 1"', False)
    if d == '816A': L0 = L + .1                                                                      # (inside the plates the brace comes down to the box: the plate on it starts at their edge)
    else: L0 = L; f.flat(max(a0, .1), L, -h, h, T, T + .5 * IN, 'plate', 'PL 1/2" on the box, welded')
    s.flat([f.p(*q) for q in ((L0, -h), (L0, h), (L + 11, 1), (L + 11, -1))], T, T + .5 * IN, 'plate', 'PL 1/2" on the box, tapered over 11" to 2"')


def tube480(s, m, e, T):
    """a 16 x 5 1/2 box on the back of a 15[40"""
    ch = min((o for o in s.J['members'] if o['shape'] == '15CH40.0'), key=lambda o: abs(o['a'][1] - m[e][1]) + max(0, min(o['a'][0], o['b'][0]) - m[e][0], m[e][0] - max(o['a'][0], o['b'][0]))); cd, cb, ct, cw = shape(s, ch); q = 1. if m['a' if e == 'b' else 'b'][1] > m[e][1] else -1.; h = shape(s, m)[1] / 2
    f = Fr(s, (m[e][0], ch['a'][1] + q * cb / 2 * IN), (1., 0.), (0., q), '480', '', ''); s.src = 'Book 6 p714 (detail 480)'; w = '2 L 4 x 3 1/2 x 5/16 x 0\'-11 1/2", welded to the box, 4 - 3/4" @ 3" in the channel\'s web'; y1 = T - 1.75 * IN; t = .3125
    for sd in (-1, 1):
        f.flat(*sorted((sd * h, sd * (h + 3.5))), 0, t, y1 - 11.5 * IN, y1, 'angle', w); f.flat(*sorted((sd * h, sd * (h + t))), t, 4, y1 - 11.5 * IN, y1, 'angle', w)
        for i in range(4): f.side(sd * (h + 2.1), t, y1 - (5.75 + (i - 1.5) * 3) * IN, .75, t + cw, w, 'c', -1)


def joint410(s, m, T):
    """410B: the outer 15[33.9s, end to end"""
    n = min((o for o in s.J['members'] if o['no'] == 2943), key=lambda o: math.dist(o['a'], m['b'])); cd, cb, ct, cw = shape(s, m); o = 1. if m['b'][0] > 0 else -1.; zm = (m['b'][1] + n['a'][1]) / 2; y = m['top'] - cd / 2 * IN
    f = Fr(s, (m['b'][0] + o * cb / 2 * IN, zm), (0., 1.), (o, 0.), '410B', '', ''); s.src = 'Book 6 p665 (detail 410B)'; w = 'PL 9 x 3/8 x 0\'-9" on the web\'s back, welded to one channel, 3 - 3/4" in the other'
    f.flat(-4.5, 4.5, 0, .375, y - 4.5 * IN, y + 4.5 * IN, 'splice', w)
    for i in (-3, 0, 3): f.side(2.5, .375, y + i * IN, .75, .375 + cw, w, 'c', -1)


def std20(s, m, e, n, L, what):
    """20-AB-16 Det. B, C: "std. bolted conn.", 2 Ls each side of the web, welded to what they stand on (Floor 4: 20-AB-5's 2913 and 8WF48; Floor 6: 20-AB-6's 12[30)"""
    A = m[e]; ax = 0 if abs(m['a'][0] - m['b'][0]) > 1 else 1; g = min((o for o in s.J['members'] if not o.get('kind') and (abs(o['a'][0] - o['b'][0]) > 1) == (ax == 1) and min(o['a'][1 - ax], o['b'][1 - ax]) - .1 < A[1 - ax] < max(o['a'][1 - ax], o['b'][1 - ax]) + .1), key=lambda o: abs(o['a'][ax] - A[ax]))
    wp = (g['a'][0], A[1]) if ax == 0 else (A[0], g['a'][1]); th = s.core_thru(wp); s.code, s.wp, s.src = '20-AB-16', wp, f'Book 20 20-AB-16 Det. {what}'; s.n['nodes'] += 1; a = s.core_arm(m, e, '20-AB-16', wp)
    if m.get('back'): d, bf, tf, tw = shape(s, m); k = m['back'] * (bf - tw) / 2 * IN; a.wp = (wp[0] + (k if ax else 0), wp[1] + (0 if ax else k))      # (a channel: about its web)
    s.web(a, ('L', n, .75, .3125, L, dict(weld=True)), th.B + th.tf, th.T - th.tf, th, 3)


def girder813C(s, col, z, T):
    """813C: 604 on Floor 4, no brace: the girder alone on the column (the bracket the other tower has was cut off)"""
    c = CB[col]; g = next(o for o in s.J['members'] if o['no'] in FC.N['rows'] and abs(o['a'][1] - z) < .2 and min(o['a'][0], o['b'][0]) - .1 < c['x'] < max(o['a'][0], o['b'][0]) + .1); gd, gb, gt, gw = shape(s, g); n = 1 if c['z'] > z else -1; hw = c['sx'] * 6; cf = abs(c['z'] - z) * 12 - c['sz'] * 6
    f = Fr(s, (c['x'], z), (1., 0.), (0., float(n)), '813C', '6-AB5-11.1, 7', col); y = T - gd / 2 * IN; t = 9 / 16
    for sd in (-1, 1):
        a = lambda p, q: tuple(sorted((sd * (hw + p), sd * (hw + q)))); w = 'L 9 x 4 x 9/16 welded to the column, 4 - 1 1/8"'; f.flat(*a(0, t), gw / 2, 9 + gw / 2, y - 5.75 * IN, y + 5.75 * IN, 'angle', w); f.flat(*a(t, 4), gw / 2, gw / 2 + t, y - 5.75 * IN, y + 5.75 * IN, 'angle', w)
        for i in range(4): f.side(sd * (hw + 2.5), gw / 2 + t, y + (i - 1.5) * 3 * IN, 1.125, gw + t, w, 'c', -1)
    f.cut([(-12, -.6), (12, -.6), (12, gb / 2 - .8), (hw, cf), (-hw, cf), (-12, gb / 2 - .8)], T, T + .75 * IN, 'gusset', 'PL 3/4" on the girder, welded to it, C.P. to the column')
    f.flat(-3, 3, cf - 2, cf + 1.45, T + .75 * IN, T + 1.5 * IN, 'plate', 'PL 6" x 3/4" to the column\'s end plate')
    B = T - gd * IN; al = [(i - 2.5) * 4 for i in range(6)]; w = 'PL 3/4" under the girder, C.P. to the column, 8 - 1 1/8"'; f.cut([(-11.75, -gb / 2), (11.75, -gb / 2), (11.75, gb / 2 - .8), (hw, cf), (-hw, cf), (-11.75, gb / 2 - .8)], B - .75 * IN, B, 'gusset', w)
    for a, r in [(a, -2.) for a in al] + [(-10, 2.), (10, 2.)]: f.up(a, r, B - .75 * IN, 1.125, (.75 + gt) * IN, w, False)


def over812(s, B, f, cf): f3_6_edge.column(s, B['col'], '812B', B['z'], F.TYP)


def core(s, FL, T):
    M = s.J['members']; ends = [(m, e, det(m, e)) for m in M for e in 'ab']
    for m, e, d in ends:
        if d in ('798', '799') and e == 'a': FC.strut(s, m, d, T)
        elif d == '376A': FC.chan_end(s, m, e, T)
        elif d == '377A' and m['shape'] == '16WF96': FC.tie377(s, m, e, T)
        elif d in ('379A', '380A', '816A', '817A', '889A') and m.get('kind') == 'box': boxes(s, m, e, d, T)
        elif d in ('378A', '814A', '815A') and m['no'] is None and e == 'a': FC.spl18(s, m, d, T)
        elif d == '480': tube480(s, m, e, T)
        elif d == '410B' and m['no'] == 2942: joint410(s, m, T)
        elif d == '375A' and m['shape'] == 'BX16x5.5t': FC.box375(s, m, e, T)
        elif d == '294B' and m['shape'] == 'BX16x4t': FC.box294(s, m, e, T)
    FC.corner337(s, T); FC.corner282(s, T)
    for c, code in PAST[FL].items(): FC.past205(s, c[1:], code, T)
    for m, e, d in ends:
        if d == '335E' and m['no'] in (1991, 3062): FC.framed(s, m, e, T, d, 2, .75, 5.5)
        elif d == '307F' and m['no'] == 1976: FC.framed(s, m, e, T, d, 3, .75, 9.)
        elif FL == 4 and m['no'] == 2913 and m['a'][1] > 0: std20(s, m, e, 3, 8.5, 'B (25K)' if e == 'a' else 'C (25K, slotted)')
        elif d == '377A' and m['no'] == 2913: FC.framed(s, m, e, T, d, 4, .75, 11.5)
        elif d and d.startswith('20-AB-16'): std20(s, m, e, 2 if m['shape'] == '8WF48' else 3, 5.5 if m['shape'] == '8WF48' else 8.5, d[-1] + ' (35K)')
        elif d == '172B':
            g = min((o for o in M if o['no'] in FC.N['rows']), key=lambda o: abs(o['a'][1] - m[e][1]) + max(0, min(o['a'][0], o['b'][0]) - m[e][0], m[e][0] - max(o['a'][0], o['b'][0]))); wp = (m[e][0], g['a'][1]); th = s.core_thru(wp); s.code, s.wp, s.src = '172B', wp, 'Book 6 p653 (detail 172B)'; s.n['nodes'] += 1
            s.web(s.core_arm(m, e, '172B', wp), ('tab', 4, .75, .5, 1), th.B + th.tf, th.T - th.tf, th, 2)
        elif d in ('810B', '811B') and m['no'] in (1855, 2962):                                    # section h-h: the 16WF that comes to the girder at the column
            z = FC.member(s, FC.N['row'][1])['a'][1]; wp = (m[e][0], z); th = s.core_thru(wp); s.code, s.wp, s.src = d, wp, f'Book 6 6-AB5-{"6" if d == "810B" else "8"} (detail {d}, section h-h)'; s.n['nodes'] += 1; a = s.core_arm(m, e, d, wp); f2_edge.inweb(a, 4.5)
            for ph in (1, 2): s.web(a, ('sp', 8, .75, .3125, .25 if d == '810B' else .3125, 4), th.B + th.tf, th.T - th.tf, th, ph)
    if FL in (3, 5): f2_trusses.add(dict(skew=dict(plates=[]), notes=[]), FL - 1)
    FC.truss(s, FL in (4, 6))
    if FL == 4: girder813C(s, '604', FC.member(s, FC.N['row'][0])['a'][1], T)
