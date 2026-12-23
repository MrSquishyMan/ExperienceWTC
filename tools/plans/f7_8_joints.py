"""Tower A, Floors 7 and 8: the joints of several members (v2.12.2), called by f7_8_framing.py after the members, the library's ends (connections.py with conn_f7.py) and the wall trusses.
Where Floors 2 - 6 have the same sheet, f2_core.py's / f3_6_core.py's function is used with these floors' members (N); here is what only these floors have: the core girders' joints at the 500 and 1000
columns (261A, 271A, 272A), their unlike splices (419A, 449A), the edge line's at 601 - 901 (234B, 390A, 812C / D / E), the 800 line's (279A), the 16WF58s through the floor beams (463A / B), 335B, 208B, 217B, 247A.
Read on the page images: docs/readings/f7_8_details.md."""
import math
from collections import defaultdict
import f2_outer as F
import f2_joints as FJ, f2_core as FC, f2_edge, f2_trusses, f3_6_core, f3_6_edge
import conn_f7, f7_shear
from f2_outer import IN, apart, clip, box4
from f2_joints import Joints, area, minus
from f2_core import Fr, shape, plates
from f2_edge import member
from place import CB, CORE_P
from connections import gage

R7 = 390.
def det(m, e): return (m.get('sched') or {}).get('left' if e == 'a' else 'right')
def built(*q):
    """strike an end off the list of those left to this file"""
    for no, e, d in q: conn_f7.later[:] = [t for t in conn_f7.later if t != (no, e, d)] if (no, e, d) in conn_f7.later else conn_f7.later
def stiff(f, a, t, m, T, sides=(-1, 1), why='stiffener', part='stiffener'):
    """plates square to the web at a, between the flanges"""
    d, bf, tf, tw = m
    for q in sides: f.flat(a - t / 2, a + t / 2, *sorted((q * tw / 2, q * bf / 2)), T - (d - tf) * IN, T - tf * IN, part, why)
def bracket(f, a, t, c0, c1, y, A, why, foot=1.):
    """a bracket under a seat whose underside is at y: square to the face, from the column (c1) out to c0, A deep there, `foot` at its tip"""
    f.stand(a, t, [(c1, y), (c0, y), (c0, y - foot * IN), (c1 - min(foot, c1 - c0), y - A * IN), (c1, y - A * IN)], 'bracket', why)
def rows2(f, al, rs, y, d, grip, why, dn):
    for a in al:
        for r in rs: f.up(a, r, y, d, grip, why, dn)
def across(s, col, z, x=None):
    """the frame at a column of a beam along x beside it: a along x from the column's centre, c toward the column; how far the column's face is"""
    c = CB[col]; q = 1. if c['z'] > z else -1.; return (1., 0.), (0., q), abs(c['z'] - z) * 12 - c['sz'] * 6
def beside_z(col, x):
    c = CB[col]; q = 1. if c['x'] > x else -1.; return (0., 1.), (q, 0.), abs(c['x'] - x) * 12 - c['sx'] * 6


def cover(s, m, x):
    """the cover plates on a member where its line passes x (along x): (over it, under it) in inches"""
    ps = [p for p in s.J['conn_parts'] if p['tag'] == f'beam:{m["no"]}:cover' and p['lo'][0] <= x <= p['hi'][0]]; th = lambda q: max([(p['hi'][1] - p['lo'][1]) / IN for p in q], default=0.); return th([p for p in ps if p['hi'][1] > m['top']]), th([p for p in ps if p['hi'][1] < m['top']])
def standing(J, orig):
    """what stands (f2_outer.fixed), the webs with their ends' copes and the cuts along them"""
    cols = orig(dict(J, members=[])); out = list(cols)
    for o in J['members']:
        es = orig(dict(J, members=[o]))[len(cols):]; e = o['ends']; w = o.get('wcuts') or []
        if o.get('kind') or not (w or any((e[k].get(c) or 0) > 0 for k in 'ab' for c in ('cope_top', 'cope_bot'))): out += es; continue
        P, y0, y1, nm = es[-1]; s_ = J['shapes'][o['shape']]; T, d, tf = o['top'], s_['d'] * IN, s_['tf'] * IN; ax = 0 if abs(o['b'][0] - o['a'][0]) > abs(o['b'][1] - o['a'][1]) else 1; sg = 1 if o['b'][ax] > o['a'][ax] else -1; L = abs(o['b'][ax] - o['a'][ax]); l0, l1 = min(p[1 - ax] for p in P), max(p[1 - ax] for p in P); h = s_['bf'] / 2 * IN; c = o['a'][1 - ax]
        g = lambda k, q: e[k].get(q) or 0; ts = sorted({0., L, *(min(max(t, 0), L) for t in (g('a', 'web'), L - g('b', 'web'), g('a', 'tf'), g('a', 'bf'), L - g('b', 'tf'), L - g('b', 'bf'), *(q[k] for q in w for k in ('t0', 't1'))))})
        def put(t0, t1, h0, h1, a, b): u0, u1 = sorted((o['a'][ax] + sg * t0, o['a'][ax] + sg * t1)); out.append((box4(u0, h0, u1, h1) if ax == 0 else box4(h0, u0, h1, u1), a, b, nm))
        out += es[:-1] if not w else [q for q in es[:-1] if q[2] > T - .01 or q[1] > T - d + .1]
        for t0, t1 in zip(ts, ts[1:]):
            m = (t0 + t1) / 2
            if t1 - t0 < 1e-4: continue
            lo = max([T - d + tf] + [T - d + g(k, 'cope_bot') for k, r in (('a', m), ('b', L - m)) if r < g(k, 'bf')] + [T + q['y'] for q in w if q['t0'] < m < q['t1']]); hi = min([T - tf] + [T - g(k, 'cope_top') for k, r in (('a', m), ('b', L - m)) if r < g(k, 'tf') and g(k, 'cope_top') > 0])
            if g('a', 'web') <= m <= L - g('b', 'web') and hi > lo: put(t0, t1, l0, l1, lo, hi)
            if w and m > g('a', 'bf') and L - m > g('b', 'bf') and not any(q['t0'] < m < q['t1'] for q in w): put(t0, t1, c - h, c + h, T - d, T - d + tf)
    return out


# ---------------------------------------------------------------------------------------------------------------- the core girders along 500 and 1000
def girder261(s, m, col):
    z, T = m['a'][1], m['top']; c = CB[col]; u, n, cf = across(s, col, z); f = Fr(s, (c['x'], z), u, n, '261A', '6-AB1-66, 66.1', col); hw, t2, w1 = plates(col); sh = d, bf, tf, tw = shape(s, m); g = gage(bf) / 2; k = hw - t2 / 2; ct, cb = cover(s, m, c['x']); T0 = T; T += ct * IN; B = T0 - (d + cb) * IN
    f.cut((-hw, hw, -bf / 2, cf), B - 1 * IN, B, 'seat', 'PL Q 1" under the girder, C.P. to the column, 8 - 3/4"'); f.cut((-hw, hw, tw / 2 + .6, cf), T, T + .5 * IN, 'gusset', 'PL R 1/2" on the girder (shimmed), C.P. to the column, 4 - 3/4"')
    for q in (-1, 1):
        bracket(f, q * k, 1., -bf / 2, cf, B - 1 * IN, 16., 'PL P 1" x 1\'-4", to 1" at its foot, C.P. to the column'); stiff(f, q * k, .5, sh, T0, why='stiffener PL 1/2" over the bracket')
        for a in (k - 2.5, k - 5.5): rows2(f, [q * a], (-g, g), B - 1 * IN, .75, (1 + cb + tf) * IN, 'the seat, 8 - 3/4"', False); f.up(q * a, g, T + .5 * IN, .75, (.5 + ct + tf) * IN, 'the top plate, 4 - 3/4"')

def corner271(s, col):
    """501, 508, 1001, 1008: the core's girder and the floor beam from the wall lap their webs, 2" apart, on a filler; the girder's top flange and the floor beam's bottom one run on over the column's width"""
    c = CB[col]; o = next(m for m in s.J['members'] if m['no'] in (5813, 5814) and abs(m['a'][1] - c['z']) < 3.5 and abs(m['a'][0]) * c['x'] and m['a'][0] * c['x'] > 0 and min(abs(m[e][0] - c['x']) for e in 'ab') < 2)
    m = next(k for k in s.J['members'] if '271A' in (det(k, 'a'), det(k, 'b')) and k['no'] not in (5813, 5814) and abs(k['a'][1] - c['z']) < 3.5 and min(abs(k[e][0] - c['x']) for e in 'ab') < 2)
    z = m['a'][1]; u, n, cf = across(s, col, z); f = Fr(s, (c['x'], z), u, n, '271A', '6-AB1-76, 76.1', col); hw, t2, w1 = plates(col); d, bf, tf, tw = shape(s, m); d2, b2, tf2, tw2 = shape(s, o); T, T2 = m['top'], o['top']; B2 = T2 - d2 * IN; co = f.ac(*o['a'])[1]; g = gage(bf) / 2; g2 = gage(b2) / 2
    f.cut((-hw, hw, co - b2 / 2, cf), B2 - 1 * IN, B2, 'seat', 'PL R 1" under the floor beam, C.P. to the column, 12 - 3/4"'); f.cut((-hw, hw, tw / 2 + .6, cf), T, T + .5 * IN, 'gusset', 'PL S 1/2" on the girder (shimmed), C.P. to the column, 4 - 3/4"')
    for a, t in ((-hw + 3.5, 1.5), (0., 1.), (hw - 3.5, 1.5)):
        bracket(f, a, t, co - b2 / 2, cf, B2 - 1 * IN, 14., f'PL {"Q 1" if t == 1 else "P 1 1/2"}" x 1\'-2", to 1" at its foot, C.P. to the column')
        rows2(f, (a - 2, a + 2), (co - g2, co + g2), B2 - 1 * IN, .75, (1 + tf2) * IN, 'M 12 - 3/4"', False)
    for q in (-1, 1):
        for a in (hw - 1.5, hw - 4.5): f.up(q * a, g, T + .5 * IN, .75, (.5 + tf) * IN, 'L 4 - 3/4"')
    lo, hi = max(T - (d - tf) * IN, B2 + (tf2 + .6) * IN), min(T - tf * IN, T2 - tf2 * IN); c0, c1 = co + tw2 / 2, -tw / 2; y = (lo + hi) / 2; h = 10.6; p = 3.
    if c1 - c0 > .03: f.flat(-hw, hw, c0, c1, y - h * IN, y + h * IN, 'filler', f'filler PL {c1 - c0:.2f}" between the two webs')
    for q in (-1, 1):
        for a in (hw - 2, hw - 6):
            for i in range(7): f.side(q * a, tw / 2, y + (i - 3) * p * IN, .75, tw + (c1 - c0) + tw2, 'the two webs, 7 - 3/4" in 4 rows', 'c', -1)
    built(*[(k['no'], e, '271A') for k in (m, o) for e in 'ab'])

def butt272(s, col):
    """504, 505, 1004, 1005: the girders butt at the column's centre; a 27WF is cut to the 24WF's depth beside it, PL 10 x 5/8 its lower flange"""
    c = CB[col]; es = [(m, e) for m in s.J['members'][:14] for e in 'ab' if det(m, e) == '272A' and abs(m[e][0] - c['x']) < .3 and abs(m[e][1] - c['z']) < 3.5]; es.sort(key=lambda q: q[0]['a'][0] + q[0]['b'][0]); (m1, e1), (m2, e2) = es; z = m1['a'][1]; X = (m1[e1][0] + m2[e2][0]) / 2; T = m1['top']
    u, n, cf = across(s, col, z); f = Fr(s, (c['x'], z), u, n, '272A', '6-AB1-77, 77.1', col); a0 = (X - c['x']) * 12; hw, t2, w1 = plates(col); k = hw - t2 / 2; S_ = {-1: shape(s, m1), 1: shape(s, m2)}; dd = {q: (23.91 if v[0] > 26 else v[0]) for q, v in S_.items()}; cv = {q: cover(s, m, c['x'] + q * 1.) for q, m in ((-1, m1), (1, m2))}; hiT = T + max(v[0] for v in cv.values()) * IN; low = T - max(dd[q] + cv[q][1] for q in dd) * IN; bw = max(v[1] for v in S_.values()) / 2
    fb = next(o for o in s.J['members'] for e in 'ab' if det(o, e) == '272A' and abs(o['a'][0] - o['b'][0]) < .1 and abs(o[e][1] - z) < .2 and abs(o[e][0] - c['x']) < 2); qf = 1 if fb['a'][0] > c['x'] else -1
    L0 = k + 6.5 + 1.6; f.cut((-L0, L0, -bw, cf), low - 1 * IN, low, 'seat', 'PL Q 1" under both girders, C.P. to the column, 16 - 1"', names=('col', 'part')); f.cut((-(k + 4.7) if qf < 0 else -L0, k + 4.7 if qf > 0 else L0, -bw, cf), hiT, hiT + 1 * IN, 'gusset', 'PL R 1" over both girders (shimmed), C.P. to the column, 14 - 1"')
    for q in (-1, 1):
        d, bf, tf, tw = S_[q]; g = gage(bf) / 2; ct, cb = cv[q]; B = T - (dd[q] + cb) * IN; tb = (.625 if d > 26 else tf) + cb; aq = abs(a0) if q * a0 > 0 else -abs(a0)          # (the 27WF's PL 10 x 5/8: f7_plan.py)
        if hiT - T > (ct + .03) * IN: f.cut((*sorted((q * aq, q * (L0 if q != qf else k + 4.7))), -bw, cf - .5), T + ct * IN, hiT, 'filler', f'filler PL {(hiT - T) / IN - ct:.2f}" on the girder without a cover plate', names=('col', 'part'))
        if B - low > .03 * IN: f.cut((*sorted((q * aq, q * L0)), -bw, cf - .5), low, B, 'filler', f'filler PL {(B - low) / IN:.2f}" under the shallower girder', names=('col', 'part'))
        bracket(f, q * k, 1., -bw, cf, low - 1 * IN, 16., 'PL P 1" x 1\'-4", to 1" at its foot, C.P. to the column'); P = f.box(q * k - .25, q * k + .25, -bf / 2, -tw / 2); w_ = 'stiffener PL 1/2" (detail 1)'; hs = [h for h in s.W.hits(P, B + tb * IN, T - tf * IN) if 'corepl' in h[3]]
        for y0, y1 in ((B + tb * IN, hs[0][1]), (hs[0][2], T - tf * IN)) if hs else ((B + tb * IN, T - tf * IN),): s.flat(P, y0, y1, 'stiffener', w_ + (', fitted over and under the floor beam\'s PL 12 x 2' if hs else ''))
        ab = abs(fb['a'][0] - c['x']) * 12
        for v in (max(k - 6.5, 1.3 + (abs(a0) if q * a0 > 0 else -abs(a0))), k - 3, k + 3, k + 6.5):
            vb = v if q != qf or abs(v - ab) >= 1.5 else ab + (1.5 if v > ab else -1.5); rows2(f, [q * vb], (-g, g), low - 1 * IN, 1., (1 + tb) * IN + B - low, 'K 16 - 1"', False)
            if not (q == qf and v > k + 4): rows2(f, [q * v], (-g, g), hiT + 1 * IN, 1., (1 + tf) * IN + hiT - T, 'L 14 - 1"', True)
    built(*[(m['no'], e, '272A') for m, e in es])

SHARE = {}
def share449(J):
    """the floor beam 5502 stands 8" from the splice 4362 | 4363: its angles' legs lie on the splice's outer PL 1/2 (filled out beyond it), its nearer four bolts through both"""
    i, m = next((i, m) for i, m in enumerate(J['members']) if m['no'] == 5502 and abs(m['a'][0] + 43.3337) < .01 and m['a'][1] < 0); h = .53 * IN; m['ends']['a'].update(tf=round(3.3 * IN, 5), cope_bot=.39, cope_top=round((J['shapes'][m['shape']]['tf'] + .25) * IN, 5)); m['a'][1] = round(m['a'][1] - h, 5); x = m['a'][0]; ys = []
    for p in J['conn_parts']:
        if p['tag'].startswith('conn:5502a') and abs((p['lo'][0] + p['hi'][0]) / 2 - x) < 1 and p['lo'][2] < 0: p['lo'][2] = round(p['lo'][2] - h, 5); p['hi'][2] = round(p['hi'][2] - h, 5)
    for b in J['bolts']:
        if not b['src'].startswith('5502 ') or 'left end' not in b['src']: continue
        if b['ax'] == 0 and abs((b['c0'] + b['c1']) / 2 - x) < 1 and abs(b['p'][1] + 43.4) < .5: b['p'][1] = round(b['p'][1] - h, 5)
        if b['ax'] == 2 and abs(b['p'][0] - x) < 1 and abs((b['c0'] + b['c1']) / 2 + 43.2) < .5:
            lo, hi = ('c0', 'c1') if b['c0'] < b['c1'] else ('c1', 'c0'); b[lo] = round(b[lo] - h, 5)
            if b['p'][0] > x: b[hi] = round(b[hi] + h, 5); ys.append(b['p'][1])
    SHARE[4362, 4363] = sorted(ys)
def share430(J, no, e, x, n):
    """the floor beams 5086, 5084, 5508 stand 7 5/8" from the splices 430A: as 449A's, the angles on the splice's outer PL 1/2 and a filler beside it, the inner bolts the splice's own"""
    m = next(m for m in J['members'] if m['no'] == no and abs(m[e][0] - x) < .01 and m[e][1] * n > 0); h = .0418; dy = -.052; m[e][1] = round(m[e][1] + n * h, 5); m['ends'][e].update(tf=round(.6 * IN, 5), cope_bot=.39, cope_top=round((J['shapes'][m['shape']]['tf'] + .25) * IN, 5)); sx = 1 if x > 0 else -1
    near = lambda v: abs(abs(v) - 43.3) < .5 and v * n > 0; A = [p for p in J['conn_parts'] if p['tag'] == f'conn:{no}{e}:angle' and abs((p['lo'][0] + p['hi'][0]) / 2 - x) < 1 and near(p['lo'][2])]; assert len(A) == 4
    for p in A:
        for k in ('lo', 'hi'): p[k][2] = round(p[k][2] + n * h, 5); p[k][1] = round(p[k][1] + dy, 5)
    own = [b for b in J['bolts'] if b['src'].startswith(f'{no} (') and (b['ax'] == 0 and abs((b['c0'] + b['c1']) / 2 - x) < .5 and near(b['p'][1]) or b['ax'] == 2 and abs(b['p'][0] - x) < .5 and near(b['c0']))]; J['bolts'] = [b for b in J['bolts'] if not (b['ax'] == 2 and any(b is o for o in own))]
    for b in own:
        if b['ax'] == 0: b['p'] = [round(b['p'][0] + dy, 5), round(b['p'][1] + n * h, 5)]
    sp = [b for b in J['bolts'] if b['ax'] == 2 and '430A' in b['src'] and near(b['c0']) and abs(b['p'][0] - (x - sx * .26)) < .1]; assert len(sp) == 7, len(sp); y0, y1 = A[0]['lo'][1], A[0]['hi'][1]; face = max(abs(p[k][2]) for p in A for k in ('lo', 'hi') if p['hi'][2] - p['lo'][2] < .04)
    for b in sp:
        b['p'][0] = round(x - sx * .2276, 5)
        if y0 < b['p'][1] < y1: b[max(('c0', 'c1'), key=lambda k: abs(b[k]))] = round(n * face, 5); q = dict(b); q['p'] = [round(x + sx * .2276, 5), b['p'][1]]; q[min(('c0', 'c1'), key=lambda k: abs(b[k]))] = round(n * (43.167 - .0193), 5); q['src'] = A[0]['src']; q['g'] = A[0]['g']; J['bolts'].append(q)
    xs = sorted((x - sx * .12, x + sx * .347)); zs = sorted((n * 43.1864, n * 43.228)); J['conn_parts'].append(dict(lo=[round(xs[0], 5), round(y0 + .006, 5), round(zs[0], 5)], hi=[round(xs[1], 5), round(y1 - .006, 5), round(zs[1], 5)], g=A[0]['g'], src=A[0]['src'] + '; filler PL 1/2" beside the splice\'s plate (430A)', tag=f'conn:{no}{e}:filler'))

def mend7(J, M7):
    """ends that two details share: each made to clear the other"""
    h = .5 * IN; fl = []
    for p in J['conn_parts']:
        if p['tag'] == 'conn:4363b:flangePL':                                                       # 430A over 4364's cover plates: shimmed on 4363
            up = p['lo'][1] > 389; f_ = dict(p, lo=list(p['lo']), hi=list(p['hi']), tag='conn:4363b:filler', src=p['src'] + '; filler PL 1/2" on 4363, 4364\'s cover plate being as thick'); f_['hi'][0] = -27.6771
            for k in ('lo', 'hi'): p[k][1] = round(p[k][1] + (h if up else -h), 5)
            f_['lo'][1], f_['hi'][1] = (389.5, p['lo'][1]) if up else (p['hi'][1], round(p['hi'][1] + h, 5)); fl.append(f_)
        if p['tag'] in ('conn:84a:topPL', 'conn:102a:topPL'): p['lo'][0] = -66.49                    # 220D: the plate stops at the edge girder's flange
        if p['tag'] == 'conn:4326a:seatPL': p['lo'][0] = -66.41                                      # 220I: the seat stops at 541's flange
        if p['tag'] == 'conn:4326a:stiffener': p['lo'][0], p['hi'][0] = -66.4, -66.35833
    J['conn_parts'] += fl
    for b in J['bolts']:
        if b['ax'] == 1 and '430A' in b['src'] and 'slid +1.00' in b['src'].replace('-1.00', '+1.00'):         # the flange bolt slid off the floor beam's angles: 1/2" does it (1" stood on the plate's end)
            b['p'][0] = round(b['p'][0] - math.copysign(h, b['p'][0]), 5)
        if b['ax'] == 1 and b['src'].startswith('4363 / 4364'):
            up = b['c0'] > 388.5; k = (max if up else min)(('c0', 'c1'), key=lambda k: b[k]); b[k] = round(b[k] + (h if up else -h), 5)
    for m in J['members']:                                                                           # 555: the 14WF30s coped under the 33WF200's flange, clear of the post's nuts
        for e in 'ab':
            if m['shape'] == '14WF30' and m['ends'][e].get('to') == 'beam' and J['members'][m['ends'][e]['gi']]['shape'] == '33WF200' and abs(m['a'][0] + m['b'][0]) / 2 > 3.4 and abs(m[e][0]) < 3.6: m['ends'][e].update(tf=.665, cope_top=.115)

def fill449(s):
    m = next(m for m in s.J['members'] if m['no'] == 5502 and abs(m['a'][0] + 43.3337) < .01 and m['a'][1] < 0); f = Fr(s, (m['a'][0], -43.167), (1., 0.), (0., -1.), '449A', '6-AB2-84'); ys = SHARE[4362, 4363]; tw = shape(s, member(s, 4362))[3]; f.flat(-4.5, .75, tw / 2, tw / 2 + .5, ys[0] - 1.25 * IN, ys[-1] + 1.25 * IN, 'filler', 'filler PL 1/2" beside the splice\'s plate, under the floor beam\'s other angle'); s.log[:] = [t for t in s.log if not ('449A at (-43.33' in t and 'filler in bolt' in t)]

def unlike(s, code, deep, lo):
    """419A, 449A: two girders of unlike depth, end to end"""
    n0 = len(s.log); unlike_(s, code, deep, lo)
    if (deep['no'], lo['no']) in SHARE: s.log[n0:] = [t for t in s.log[n0:] if ' in bolt by' not in t]   # (the floor beam's bolts go through them)
def unlike_(s, code, deep, lo):
    e1 = min('ab', key=lambda e: min(math.dist(deep[e], lo[k]) for k in 'ab')); e2 = min('ab', key=lambda e: math.dist(lo[e], deep[e1])); P = tuple((deep[e1][i] + lo[e2][i]) / 2 for i in (0, 1)); o = lo['a' if e2 == 'b' else 'b']; L = math.dist(o, P); u = tuple(round((o[i] - P[i]) / L) for i in (0, 1)); T = lo['top']
    f = Fr(s, P, tuple(map(float, u)), (float(-u[1]), float(u[0])), code, '6-AB2-84'); d1, b1, t1, w1 = shape(s, deep); d2, b2, t2, w2 = shape(s, lo); B = T - d2 * IN; A = code == '419A'; tt = .75 if A else .625; fa = [2.5 + 3.375 * i for i in range(3)]; Lf = fa[-1] + 1.7; g = min(gage(b1), gage(b2)) / 2; w = min(b1, b2) / 2; D = 1.125
    f.flat(-Lf, Lf, -w, w, T, T + tt * IN, 'splice', f'PL {"3/4" if A else "5/8"}" over both, 6 - 1 1/8" @ 3 3/8" ea. side'); [rows2(f, [q * a for a in fa], (-g, g), T + tt * IN, D, (tt + t_) * IN, '6 - 1 1/8" ea. side, top', True) for q, t_ in ((-1, t1), (1, t2))]
    n, tp, d = (4, .375, .875) if A else (7, .5, .875); R = max(w1, w2) / 2; hi = T - (max(t1, t2) + .5) * IN; y = (hi + B + (t2 + .5) * IN) / 2; h = min((n * 3 - .5) / 2, (hi - B) / IN / 2 - .3); p = min(3., (2 * h - 2.5) / (n - 1)); why = f'the web, PL {"3/8" if A else "1/2"}" ea. side, {2 * n} - 7/8" ea. side @ 3"'
    sh_ = SHARE.get((deep['no'], lo['no']))
    if sh_: y = sh_[0] + round((y - sh_[0]) / (3 * IN)) * 3 * IN; p = 3.; why += ', four of them through the floor beam\'s angle'
    for q in (-1, 1):
        f.flat(-7.2, 7.2, *sorted((q * R, q * (R + tp))), y - h * IN, y + h * IN, 'splice', why)
        for x0, x1, th in ((-7.2, -.15, w1), (.15, 7.2, w2)):
            if R - th / 2 > .02: f.flat(x0, x1, *sorted((q * th / 2, q * R)), y - h * IN, y + h * IN, 'shim', 'shim plate')
    for a in (-5.5, -2.5, 2.5, 5.5):
        for i in range(n):
            yy = y + (i - (n - 1) / 2) * p * IN
            if not (sh_ and a == -5.5 and any(abs(yy - v) < .03 for v in sh_)): f.side(a, R + tp, yy, d, 2 * (R + tp), why, 'c', -1)
    if A:
        why = '2 L 4 x 4 x 3/8 on the deeper web, 3 - 1 1/8", under the other\'s flange, 6 - 1 1/8" @ 3 3/8"'
        for q in (-1, 1): f.flat(-Lf, Lf, *sorted((q * w1 / 2, q * (w1 / 2 + 4))), B - .375 * IN, B, 'angle', why); f.flat(-Lf, Lf, *sorted((q * w1 / 2, q * (w1 / 2 + .375))), B - 4 * IN, B - .375 * IN, 'angle', why)
        for a in fa: f.side(-a, w1 / 2 + .375, B - 2.4 * IN, D, w1 + .75, why, 'c', -1)
        rows2(f, fa, (-g, g), B - .375 * IN, D, (.375 + t2) * IN, why, False)
    else:
        why = 'PL 7 x 5/8 slotted over the deeper web, 1\'-0", 3/8" weld, under the other\'s flange, 6 - 1 1/8" @ 3 3/8"'
        for q in (-1, 1): f.flat(-12, .1, *sorted((q * w1 / 2, q * 3.5)), B - .625 * IN, B, 'splice', why)
        f.flat(.1, Lf, -3.5, 3.5, B - .625 * IN, B, 'splice', why); rows2(f, fa, (-2.7, 2.7), B - .625 * IN, D, (.625 + t2) * IN, why, False)
    built((deep['no'], e1, code), (lo['no'], e2, code), (deep['no'], e1, '261A'), (lo['no'], e2, '261A'))


# ---------------------------------------------------------------------------------------------------------------- the edge line at 601 - 901, x = -66.792
def edge234(s, col):
    """701: two 24Is butt at its centre, the floor beam's web on a plate (conn_f7.py)"""
    x = -66.792; c = CB[col]; es = [(m, e) for m in s.J['members'] for e in 'ab' if det(m, e) == '234B' and abs(m[e][1] - c['z']) < .3 and abs(m['a'][0] - x) < .1 and abs(m['b'][0] - x) < .1]; m = es[0][0]; u, n, cf = beside_z(col, m['a'][0]); f = Fr(s, (m['a'][0], c['z']), u, n, '234B', '6-AB1-41.2', col)
    hz = c['sz'] * 6; T = m['top']; d, bf, tf, tw = shape(s, m); B = T - d * IN; g = gage(bf) / 2; hb = hz - 4; al = (3, 6, 9, 12, 17); w = 'PL 1/2" under the girders, C.P. to the column, 5 - 7/8" @ 3" ea. side'
    f.cut((-18.6, 18.6, -bf / 2, cf), B - .5 * IN, B, 'seat', w)
    for q in (-1, 1):
        bracket(f, q * hb, .5, -bf / 2, cf, B - .5 * IN, 12., 'PL 1/2" x 1\'-0" under it, C.P. to the column', 11.); f.cut((*sorted((q * .5, q * 17.5)), cf - 3, cf), T, T + .5 * IN, 'plate', 'PL 3 x 1/2 x 1\'-5" on the girder, C.P. to the column')
        rows2(f, [q * a for a in al], (-g,), B - .5 * IN, .875, (.5 + tf) * IN, w, False)
        f.flat(*sorted((q * .5, q * (17.5 if q < 0 else 12.))), -tw / 2 - 6.5, -tw / 2, f7_shear.YS - .375 * IN, f7_shear.YS, 'shelf', 'PL 3/8" on the girder\'s web for the shear plate')
    built(*[(m['no'], e, '234B') for m, e in es])

def edge390(s, col):
    """801: the 24I and the 18WF77 butt at its centre, each on a seat of its own"""
    c = CB[col]; es = sorted([(m, e) for m in s.J['members'] for e in 'ab' if det(m, e) == '390A'], key=lambda q: q[0]['a'][1] + q[0]['b'][1]); x = es[0][0]['a'][0]; u, n, cf = beside_z(col, x); f = Fr(s, (x, (es[0][0][es[0][1]][1] + es[1][0][es[1][1]][1]) / 2), u, n, '390A', '6-AB1-197', col); hz = c['sz'] * 6; T = es[0][0]['top']; hb = hz - .875
    f.cut((-21.6, 21.6, -4.2, cf), T, T + .875 * IN, 'gusset', 'PL 7/8" over both (shimmed), C.P. to the column')
    for q, (m, e) in zip((-1, 1), es):
        d, bf, tf, tw = shape(s, m); B = T - d * IN; g = gage(bf) / 2; deep = d > 20; A = 8. if deep else 12.; w = 'PL 7/8" under the girder, C.P. to the column, 6 - 1 1/8"'
        f.cut((*sorted((q * .3, q * (hb + 7.6))), -bf / 2, cf), B - .875 * IN, B, 'seat', w); bracket(f, q * hb, .75, -bf / 2, cf, B - .875 * IN, A, f'PL 3/4" x {A:g}" under it, C.P. to the column', A - 1)
        rows2(f, [q * (hb + v) for v in (5.875, 2.5, -2.5, -5.875, -9.25, -12.625)], (-g,), B - .875 * IN, 1.125, (.875 + tf) * IN, w, False); rows2(f, [q * (3 + 3.375 * i) for i in range(6)], (-g,), T + .875 * IN, 1.125, (.875 + tf) * IN, 'the top plate, 6 - 1 1/8" @ 3 3/8" ea. side', True)
    built(*[(m['no'], e, '390A') for m, e in es])

def edge812(s, col, code):
    """601 (D), 901 (E): the edge's girders butt at the column's centre; their seats, the shelves for the shear plate"""
    c = CB[col]; es = sorted([(m, e) for m in s.J['members'][:20] for e in 'ab' if det(m, e) == code and abs(m[e][1] - c['z']) < .3], key=lambda q: (q[0]['a'][1] + q[0]['b'][1]) * (1 if code == '812D' else -1)); x = es[0][0]['a'][0]; q0 = -1. if code == '812D' else 1.
    u, n, cf = beside_z(col, x); f = Fr(s, (x, c['z']), (0., -q0), n, code, '6-AB5-10.8', col); T = es[0][0]['top']; o = -1.
    for q, (m, e) in zip((-1, 1), es):                                                               # q -1: away from the brace's line (the 24I's 1'-9" of shelf), +1: toward the floor beam
        d, bf, tf, tw = shape(s, m); B = T - d * IN; same = code == '812D'; w7 = 7. if d < 20 else 6.; co = cf - w7; t = .625
        L = 21.5 if same else 21.; w = f'PL {w7:g} x 5/8 x {"3-7" if same else "1-9"}" under the girder, C.P. to the column'.replace('3-7', '3\'-7').replace('1-9', '1\'-9')
        f.cut((*sorted((q * .1, q * L)), co, cf), B - t * IN, B, 'seat', w); bracket(f, q * 18., .625, co, cf, B - t * IN, 14., f'PL {w7:g} x 5/8 x 1\'-2" under it, C.P. to the column', 13.)
        f.cut((*sorted((q * .5, q * (20.5 if q < 0 else 22.5))), cf - 3, cf), T, T + (.5 if q < 0 else .625) * IN, 'plate', f'PL 3 x {"1/2 x 1-8" if q < 0 else "5/8 x 1-10"}" on the girder, C.P. to the column'.replace('1-', '1\'-'))
        f.flat(*sorted((q * .5, q * (21.5 if q < 0 else 24.5))), -tw / 2 - 6.5, -tw / 2, f7_shear.YS - .375 * IN, f7_shear.YS, 'shelf', 'PL 6 1/2 x 3/8 on the girder\'s web for the shear plate')
    built(*[(m['no'], e, code) for m, e in es])

def seat812C(s, col):
    """608, 908 (section h-h): the 24WF76 past the column on two brackets"""
    c = CB[col]; m = next(o for o in s.J['members'] for e in 'ab' if o['shape'] == '24WF76' and det(o, e) == '812C' and abs(o[e][1] - c['z']) < 5); x = m['a'][0]; u, n, cf = beside_z(col, x); f = Fr(s, (x, c['z']), u, n, '812C', '6-AB5-10.5', col); hz = c['sz'] * 6; d, bf, tf, tw = sh = shape(s, m); T = m['top']; B = T - d * IN; g = gage(bf) / 2
    for q in (-1, 1):
        w = 'PL 10 x 7/8 x 1\'-0" under the 24WF, C.P. to the column, 2 - 1"'; f.cut((*sorted((q * (hz - 10), q * hz)), cf - 12, cf), B - .875 * IN, B, 'seat', w); bracket(f, q * 16.5, .875, cf - 9.5, cf, B - .875 * IN, 15.875, 'PL 9 1/2 x 7/8 x 1\'-3" under it, C.P. to the column', 14.9)
        for a in (q * 14.2, q * 18.8): f.up(a, -g, B - .875 * IN, 1., (.875 + tf) * IN, w, False)
        f.cut((*sorted((q * (hz - 12), q * hz)), cf - 6, cf), T, T + .5 * IN, 'plate', 'PL 6 x 1/2 x 1\'-0" on the 24WF, C.P. to the column')
    built(*[(m['no'], e, '812C') for e in 'ab'])

def share812(s, col, code):
    """section k-k: the 16WF50's end plate and the floor beam's two unlike angles, 2 1/2" apart, on the two sides of the girder's web, 8 bolts through both"""
    c = CB[col]; M = s.J['members']; es = [(m, e) for m in M for e in 'ab' if det(m, e) == code and m['ends'][e].get('to') == 'beam' and abs(m[e][1] - c['z']) < 4 and abs(m[e][0] - c['x']) < 3]; st = next(q for q in es if q[0]['shape'] == '16WF50'); fb = next(q for q in es if q[0]['shape'] == '16WF58'); g_ = M[int(fb[0]['ends'][fb[1]]['gi'])]
    q = 1. if c['x'] > 0 else -1.; zs, zf = st[0]['a'][1], fb[0]['a'][1]; u = 1. if zf > zs else -1.; f = Fr(s, (g_['a'][0], zs), (0., u), (q, 0.), code, '6-AB5-10.5 (section k-k)' if code == '812C' else '6-AB5-10.7, 10.8', col); o = f.ac(0, zf)[0]; tw = shape(s, g_)[3]; ts, tf_ = shape(s, st[0])[3], shape(s, fb[0])[3]; d, bf, t_, _ = shape(s, st[0]); y = st[0]['top'] - d / 2 * IN; al = (o - 2.4, o + 4.4) if False else (o - 5., o + 2.4)
    w = 'PL 11 x 3/8 x 1\'-0" on the 16WF50\'s end, 5/16" weld'; f.flat(al[0] - 1.5, al[1] + 1.5, -tw / 2 - .375, -tw / 2, y - 6 * IN, y + 6 * IN, 'plate', w)
    for sg, L, nm in ((-1, 6., 'L 6 x 3 1/2 x 3/8 x 0\'-11 1/2"'), (1, 4., 'L 4 x 3 1/2 x 3/8 x 0\'-11 1/2"')):
        a0 = o + sg * tf_ / 2; w = nm + ' on the floor beam\'s web, 8 - 7/8" through the girder and the 16WF50\'s end plate, 4 through its own web'; f.flat(*sorted((a0, a0 + sg * L)), tw / 2, tw / 2 + .375, y - 5.75 * IN, y + 5.75 * IN, 'angle', w); f.flat(*sorted((a0, a0 + sg * .375)), tw / 2 + .375, tw / 2 + 3.5, y - 5.75 * IN, y + 5.75 * IN, 'angle', w)
    for i in range(4):
        yy = y + (i - 1.5) * 3 * IN
        for a in al: f.side(a, tw / 2 + .375, yy, .875, .75 + tw, w, 'c', -1)
        f.side(o + tf_ / 2 + .375, tw / 2 + 2.2, yy, .875, .75 + tf_, w, 'a', -1)
    built((st[0]['no'], st[1], code), (fb[0]['no'], fb[1], code))

def strut812(s, B, f, cf):
    """812C / D / E: the 16WF50 that takes the brace: a plate over it to the column, its web tied to the column's two sides"""
    code, col, z = B['stub'], B['col'], B['z']; T = R7 - 7.5 * IN; C_ = code == '812C'; sg = float(B['sg']); c = CB[col]; f = Fr(s, (c['x'], z), (sg, 0.), (0., 1. if c['z'] > z else -1.), code, '6-AB5-10.4, 10.5' if C_ else '6-AB5-10.6, 10.7', col); hw, t2, w1 = plates(col)
    m = next(o for o in s.J['members'] if o['shape'] == '16WF50' and abs(o['a'][1] - z) < .1 and min(o['a'][0], o['b'][0]) < c['x'] < max(o['a'][0], o['b'][0])); d, bf, tf, tw = sh = shape(s, m); tp = 1.25 if C_ else 1.375; g = 2.75          # the bolts' rows: clear of the plate beside the web that ties it to the column (its edge 7" from the column's centre)
    al = [-3.2 + 3 * i for i in range(6 if C_ else 7)]; A0, A1 = al[0] - 1.7, al[-1] + 1.7; ym = T - d / 2 * IN
    w = f'PL {"1 1/4" if C_ else "1 3/8"}" (Fy 50) over the 16WF50 (shimmed), C.P. to the column, {2 * len(al)} - 1 1/8" @ 3"'; f.cut([(max(A0, -99), -bf / 2), (A1, -bf / 2), (A1, bf / 2), (hw, cf), (-hw, cf), (A0, bf / 2 - .5)], T, T + tp * IN, 'gusset', w); rows2(f, al, (-g, g), T + tp * IN, 1.125, (tp + tf) * IN, w, True)
    tp = .625 if C_ else .75; pt = 'PL 5/8' if C_ else 'PL 3/4'; R = tw / 2; H = 7.
    for q, cols, L0, hh, n in ((1, (3.2, 6.2), 5., 7.5, 3),) + (((-1, (2.6,), 4., 6.5, 4),) if C_ else ()):    # toward the brace: 6 - 1 1/8", away from it (812C): 4
        x0 = q * hw; w = f'{pt}" on the column\'s side, {L0:g}" along it, to the plate on the 16WF50\'s web'; f.stand(x0 + q * tp / 2, tp, [(cf + L0, ym + hh * IN), (cf, ym + hh * IN), (cf - .8, ym + min(hh, 6.9) * IN - .0), (R + .5, ym + min(hh, 6.9) * IN), (R + .5, ym - min(hh, 6.9) * IN), (cf - .8, ym - min(hh, 6.9) * IN), (cf, ym - hh * IN), (cf + L0, ym - hh * IN)], 'plate', w)
        L = cols[-1] + 1.8; w = f'PL {"9" if n == 3 else "5"} x 1/2 x 1\'-1" on the 16WF50\'s web, {n * len(cols)} - 1 1/8", slotted'; f.flat(*sorted((x0 - q * (9 - L if n == 3 else .4), x0 + q * L)), R, R + .5, ym - 6.5 * IN, ym + 6.5 * IN, 'plate', w)
        for a in cols:
            for i in range(n): f.side(x0 + q * (a + tp / 2), R + .5, ym + (i - (n - 1) / 2) * (4. if n == 3 else 3.) * IN, 1.125, tw + .5, w, 'c', -1)
    yb = T - (d - tf) * IN
    for q in (-1, 1): f.stand(0., .375, [(q * tw / 2, yb), (q * (bf / 2 - .2), yb), (q * (bf / 2 - .2), yb + 1 * IN), (q * 1.4, ym), (q * tw / 2, ym)], 'stiffener', 'stiffener PL 3/8" in the 16WF50\'s lower half where the brace\'s flange meets it')
    for e in 'ab': built((m['no'], e, code))


# ---------------------------------------------------------------------------------------------------------------- the 800 line and the middle
def node279(s, m):
    """802 - 806: the 21WF55 to the column between the two 16WFs across it"""
    e = min('ab', key=lambda k: abs(m[k][1])); col = m['ends'][e]['id']; c = CB[col]; zf = c['z'] + c['sz'] / 2; f = Fr(s, (m[e][0], zf), (1., 0.), (0., 1.), '279A', '6-AB1-86, 86.1', col); T = m['top']; d, bf, tf, tw = shape(s, m); B = T - d * IN; g = gage(bf) / 2; ac = f.ac(c['x'], zf)[0]; hx = c['sx'] * 6
    os_ = sorted([(o, k) for o in s.J['members'] for k in 'ab' if det(o, k) == '279A' and o is not m and abs(o[k][0] - m[e][0]) < .3 and abs(o['a'][1] - o['b'][1]) < .1], key=lambda q: q[0]['a'][0] + q[0]['b'][0]); cc = f.ac(*os_[0][0]['a'])[1]; S_ = {q: shape(s, o) for q, (o, k) in zip((-1, 1), os_)}; b2 = max(v[1] for v in S_.values()); low = T - max(v[0] for v in S_.values()) * IN
    a0 = bf / 2 + .5 + 1.75; al = [a0 + 3 * i for i in range(3)]; L = al[-1] + 1.75; c1_ = next(v for v in (2.1 + .05 * i for i in range(60)) if abs((cc - v + 1.5) % 3 - 1.5) >= 1.2); cl = [c1_ + 3 * i for i in range(5)]; cL = cl[-1] + 1.6; w0, w1_ = max(-hx + ac, -L), min(hx + ac, L)
    P = [(w0, 0), (w1_, 0), (L, cc - b2 / 2), (L, cc + b2 / 2), (bf / 2 + .4, cL), (-bf / 2 - .4, cL), (-L, cc + b2 / 2), (-L, cc - b2 / 2)]
    f.cut(P, T, T + .75 * IN, 'gusset', 'PL P 3/4" over the three beams (shimmed), C.P. to the column', names=('col',)); h = min(3.5, bf / 2); f.flat(-h, h, 0, 1.1, T + .75 * IN, T + 1.5 * IN, 'plate', 'PL S 3/4" to the column')
    Pb = [(w0, 0), (w1_, 0), (L, cc - b2 / 2), (L, cc + b2 / 2), (-L, cc + b2 / 2), (-L, cc - b2 / 2)]
    for q in (-1, 1):                                                                                # PL S under the two 16WFs, through a slot in the 21WF's web
        f.cut(clip_a([v for v in Pb], q, tw / 2 + .02), low - .75 * IN, low, 'gusset', 'PL S 3/4" under the two 16WFs, C.P. to the column, through a slot in the 21WF55\'s web', names=('col',)); d2, b_, t_, w_ = S_[q]; g2 = gage(b_) / 2; Bq = T - d2 * IN; o, k = os_[0 if q < 0 else 1]
        if Bq - low > .03 * IN: f.flat(*sorted((q * (a0 - 1.6), q * L)), cc - b_ / 2, cc + b_ / 2, low, Bq, 'filler', f'filler PL {(Bq - low) / IN:.2f}" under {o["no"]}')
        rows2(f, [q * a for a in al], (cc - g2, cc + g2), T + .75 * IN, 1.125, (.75 + t_) * IN, 'K 6 - 1 1/8" @ 3" top and bottom', True); rows2(f, [q * a for a in al], (cc - g2, cc + g2), low - .75 * IN, 1.125, (.75 + t_) * IN + Bq - low, 'K 6 - 1 1/8" @ 3" top and bottom', False)
        built((o['no'], k, '279A'))
    rows2(f, (-g, g), cl, T + .75 * IN, 1., (.75 + tf) * IN, 'L 10 - 1" @ 3", top', True); w = 'PL R 3/4" under the 21WF55, C.P. to the column, N 10 - 1" @ 3"'; f.cut((-max(bf / 2, 4.5), max(bf / 2, 4.5), 0, cL), B - .75 * IN, B, 'seat', w, names=('col',)); rows2(f, (-g, g), cl, B - .75 * IN, 1., (.75 + tf) * IN, w, False)
    f.stand(0, .75, [(0, B - .75 * IN), (6, B - .75 * IN), (6, B - 18.75 * IN), (0, B - 18.75 * IN)], 'bracket', 'PL Q 6 x 3/4 (A 1\'-6") under it, C.P. to the column')
    wp = (m[e][0], os_[0][0]['a'][1]); th = s.core_thru(wp); src = s.src
    for o, k in os_: s.code, s.wp, s.src = '279A', wp, src; a = s.core_arm(o, k, '279A', wp); s.web(a, ('L', 3, .75, .375, 8.5), low + .7 * IN, T - tf * IN, th, 3)
    built((m['no'], e, '279A'))

def clip_a(P, q, a0):
    """the part of an outline (a, c) on the side q of a = q a0"""
    return clip(P, (float(q), 0.), a0)

def box247(s, m, e):
    """903: the 16 x 5 1/2 box between two plates on PL Q"""
    col = '903'; c = CB[col]; q = 1. if m['a' if e == 'b' else 'b'][1] > c['z'] else -1.; f = Fr(s, (m[e][0], c['z'] + q * c['sz'] / 2), (1., 0.), (0., q), '247A', '6-AB1-53 Alt., 53.1', col); T = m['top']; ym = T - 8 * IN; hx = c['sx'] * 6; ac = f.ac(c['x'], c['z'])[0]
    f.flat(ac - hx + .5, ac + hx - .5, 0, 1, ym - 13 * IN, ym + 13 * IN, 'plate', 'PL Q 1" x 2\'-2" on the column (plan A, G Alt.: "247A - use at col. 903 @ 7th floor")'); w = 'PL P, R 5/8 x 1\'-6" x 11" beside the box, C.P. to PL Q, welded to the box, 2 - 3/4" erection bolts'
    for k in (-1, 1):
        f.flat(*sorted((k * 2.75, k * 3.375)), 1, 12, ym - 9 * IN, ym + 9 * IN, 'plate', w)
        for y in (-4, 4): f.side(k * 3.375, 3.2, ym + y * IN, .75, .625 + .75, w, 'a', -k)
    built((m['no'], e, '247A'))

def node463(s):
    """463A, 463B: the 16WF58s along x = -69.25 made continuous through every floor beam they meet"""
    P = defaultdict(list)
    for m in s.J['members']:
        for e in 'ab':
            if det(m, e) in ('463A', '463B') : P[round(m['ends'][e]['gi'])].append((m, e))
    for gi, es in P.items():
        g_ = s.J['members'][gi]; dg, bg, tg, wg = shape(s, g_); x, z = es[0][0]['a'][0], g_['a'][1]; T = g_['top']; code = det(*es[0]); f = Fr(s, (x, z), (0., 1.), (1., 0.), code, '6-AB2-114'); d, bf, tf, tw = shape(s, es[0][0]); g = gage(bf) / 2; a0 = bg / 2 + .5 + 1.75; al = [a0 + 3 * i for i in range(4)]; L = al[-1] + 1.75; B = T - d * IN; Bg = T - dg * IN; ym = T - d / 2 * IN
        qs = sorted({1 if m['a' if e == 'b' else 'b'][1] > z else -1 for m, e in es}); A0, A1 = (-L if -1 in qs else -bg / 2), (L if 1 in qs else bg / 2); w = 'PL 7/8" through over and under the floor beam, 8 - 1 1/8" ea. side'
        up = .25 if any(abs(z - v) < .05 for v in f7_shear.RAISED) else 0.                         # (over a shear plate: the splice on 1/4" shims, 463B)
        if up: f.cut((A0, A1, -bf / 2, bf / 2), T, T + up * IN, 'filler', '1/4" shim beside the shear plate', names=('part', '6-AB7')); T += up * IN
        f.cut((A0, A1, -bf / 2, bf / 2), T, T + .875 * IN, 'splice', w, names=('part',)); f.cut((A0, A1, -bf / 2, bf / 2), min(B, Bg) - .875 * IN, min(B, Bg), 'splice', w, names=('part',))
        for m, e in es:
            q = 1 if m['a' if e == 'b' else 'b'][1] > z else -1; rows2(f, [q * a for a in al], (-g, g), T + .875 * IN, 1.125, (.875 + up + tf) * IN, w, True); rows2(f, [q * a for a in al], (-g, g), min(B, Bg) - .875 * IN, 1.125, (.875 + tf) * IN + B - min(B, Bg), w, False)
            f.flat(*sorted((q * wg / 2, q * (wg / 2 + 6.1))), tw / 2, tw / 2 + .5, ym - 5.75 * IN, ym + 5.75 * IN, 'plate', 'PL 1/2" on the floor beam\'s web, C.P., 4 - 3/4"')
            for i in range(4): f.side(q * (wg / 2 + 4.6), tw / 2 + .5, ym + (i - 1.5) * 3 * IN, .75, tw + .5, 'the web, 4 - 3/4" @ 3"', 'c', -1)
            built((m['no'], e, det(m, e)))

def pass335(s, col, m, o):
    """335B at 504, 505, 1004, 1005: the 16B31 past the column on a seat, the 14B22 that frames into it tied to the column's side by its flanges"""
    c = CB[col]; z = m['a'][1]; u, n, cf = across(s, col, z); f = Fr(s, (c['x'], z), u, n, '335B', '6-AB1-142.1, 142.2', col); hw, t2, w1 = plates(col); d, bf, tf, tw = shape(s, m); d2, b2, tf2, tw2 = shape(s, o); T = m['top']; B = T - d * IN; B2 = o['top'] - d2 * IN; g = gage(bf) / 2; ao = f.ac(*o['a'])[0]; q = 1 if ao > 0 else -1; al = (-4.5, 0, 4.5); w = 'K, L 6 - 7/8" @ 4 1/2" ea. flange'
    f.cut((-hw, hw, -bf / 2, cf), B - .375 * IN, B, 'seat', 'PL Q 3/8" under the 16B31, C.P. to the column', names=('col', 'part')); f.cut((-hw, hw, -bf / 2, cf), T, T + .75 * IN, 'gusset', 'PL R 3/4" over the 16B31 (shimmed), C.P. to the column', names=('col', 'part'))
    rows2(f, al, (-g, g), B - .375 * IN, .875, (.375 + tf) * IN, w, False); rows2(f, al, (-g, g), T + .75 * IN, .875, (.75 + tf) * IN, w, True); h = min(4.5, w1 / 2 - .2)
    for y0, y1 in ((T + .75 * IN, T + 1.25 * IN), (B - .875 * IN, B - .375 * IN)): f.flat(-h, h, min(cf + .4, max(cf - 1.2, g + .85)), cf + 1.45, y0, y1, 'plate', 'PL S 1/2 x 9" to the column\'s end plate')
    for k in (-1, 1): bracket(f, k * (hw - t2 / 2), .5, -bf / 2, cf, B - .375 * IN, 8., 'PL P 1/2" (A 8") under PL Q, C.P. to the column', 7.)
    # the 14B22's flanges: V over it and on along the column's side, T under it through a slot in the 16B31's web
    r = gage(b2) / 2; ed = q * hw; far = -bf / 2 - 7.; cb = [-(bf / 2 + .5 + 1.6) - 3 * i for i in range(2)]; lo_ = cb[-1] - 1.7; a1 = ed + q * 8.
    f.cut((*sorted((ed + q * .02, a1)), lo_, .1), T, T + .25 * IN, 'filler', '1/4" shim beside the shear plate', names=('part',)); f.cut((*sorted((ed + q * .02, a1)), lo_, cf + c['sz'] * 12), T + .25 * IN, T + 1. * IN, 'plate', 'PL V 8 x 3/4 over the 14B22 and along the column\'s side, C.P. (6-AB7-2: the shear plate\'s edge)', names=('col', 'part')); yt = B2
    f.cut((*sorted((ed + q * .02, a1)), lo_, -tw / 2 - .02), yt - .75 * IN, yt, 'plate', 'PL T 3/4" x 8" under the 14B22, through the 16B31\'s web and 1\'-6 1/2" along the column\'s side, C.P.', names=('part',)); f.cut((*sorted((ed + q * .02, a1)), tw / 2 + .02, cf + 18.5), yt - .75 * IN, yt, 'plate', 'PL T 3/4" x 8" under the 14B22, through the 16B31\'s web and 1\'-6 1/2" along the column\'s side, C.P.', names=('col', 'part'))
    rows2(f, (ao - r, ao + r), cb, T + 1. * IN, 1., (1. + tf2) * IN, 'M 4 - 1" A490 ea. flange', True); rows2(f, (ao - r, ao + r), cb, yt - .75 * IN, 1., (.75 + tf2) * IN, 'M 4 - 1" A490 ea. flange', False)

def mid704(s, T):
    """704 (208B): 4315 to the column between 4289 and 4305; 705 (217B): 4315 to its side, 4290 framing in"""
    m = member(s, 4315); c = CB['704']; n_, s_ = member(s, 4289), member(s, 4305); wp = (n_['a'][0], m['a'][1]); e = min('ab', key=lambda k: abs(m[k][0] - c['x'])); xf = c['x'] + c['sx'] / 2; h = c['sz'] / 2
    s.node('208B', wp, [s.core_arm(o, min('ab', key=lambda k: math.dist(o[k], wp)), '208B', wp) for o in (n_, s_)], s.core_thru(wp), None, dict(book='6-AB1', sheet='13.1, 13.2', t=.5, b=.5, thru=(6, .75, 3.), arms=[('*', (6, .75, 3.), ('L', 2, .75, .25, 5.5), {})], extra=[(xf, c['z'] - h), (xf, c['z'] + h)]))
    s.src = 'Book 6 6-AB1-13.1, 13.2 (detail 208B at 704)'; b = min(it[1] for it in s.W.near(box4(wp[0] - .5, wp[1] - .5, wp[0] + .5, wp[1] + .5), T - 3, T) if it[3] == '208B gusset'); s.flat(box4(xf, wp[1] - .25 * IN, xf + 6 * IN, wp[1] + .25 * IN), b - 1., b, 'stiffener', 'PL P 6 x 1/2 x 1\'-0" under PL Q')
    built((4315, e, '208B'), (4289, 'a', '208B'), (4305, 'b', '208B'))
    c = CB['705']; o = member(s, 4290); xf = c['x'] - c['sx'] / 2; q = 1. if o['b'][1] > o['a'][1] else -1.; f = Fr(s, (o['a'][0], m['a'][1]), (1., 0.), (0., q), '217B', '6-AB1-24', '705'); d, bf, tf, tw = shape(s, m); d2, b2, t_2, w2 = shape(s, o); ax = f.ac(xf, 0)[0]; B = T - d * IN; g = gage(bf) / 2; ym = T - 5.95 * IN
    w = 'PL 5/8" x 1\'-3" over both beams (shimmed), C.P. to the column, 8 - 3/4"'; f.cut([(-5.2, -bf / 2), (ax, -bf / 2), (ax, bf / 2), (max(b2 / 2, 2.8), bf / 2 + 8.6), (-b2 / 2, bf / 2 + 8.6), (-5.2, bf / 2)], T, T + .625 * IN, 'gusset', w)
    ks = min(2.75, ax - 1.); rows2(f, (-2.75, ks), (-g, g), T + .625 * IN, .75, (.625 + tf) * IN, w, True); r = gage(b2) / 2; rows2(f, (-r, r), (bf / 2 + .5 + 1.6, bf / 2 + 5.1 + 2.), T + .625 * IN, .75, (.625 + t_2) * IN, w, True)
    w = 'PL 5/8" on the beam\'s web, C.P. to the column, 8 - 3/4"'; f.flat(-4.4, ax, -tw / 2 - .625, -tw / 2, ym - 5.1 * IN, ym + 5.1 * IN, 'plate', w)
    w = '2 L 4 x 3 1/2 x 5/16 on the beam framing in, 4 - 3/4" ea. leg (10 1/2" long, the sheet 1\'-0": the beam is 11 7/8" deep here, SA-15 section G-G)'
    for k in (-1, 1): f.flat(*sorted((k * w2 / 2, k * (w2 / 2 + 4))), tw / 2, tw / 2 + .3125, ym - 5.1 * IN, ym + 5.1 * IN, 'angle', w); f.flat(*sorted((k * w2 / 2, k * (w2 / 2 + .3125))), tw / 2 + .3125, tw / 2 + 3.5, ym - 5.1 * IN, ym + 5.1 * IN, 'angle', w)
    for i in range(4):
        yy = ym + (i - 1.5) * 2.65 * IN; f.side(w2 / 2 + .3125, tw / 2 + 2.2, yy, .75, .625 + w2, w, 'a', -1)
        for k in (-1, 1): f.side(k * 2.75, tw / 2 + .3125, yy, .75, .9375 + tw, 'PL 5/8" on the beam\'s web, 8 - 3/4", through the angles', 'c', -1)
    built((4315, 'b', '217B'), (4290, 'a', '217B'))


# ---------------------------------------------------------------------------------------------------------------- Floor 7
def names7(J):
    FC.N.clear(); FC.N.update(FC.N2, girders=(4391, 4398), side=(4273, 4338, 4339), row=(4297, 4350), rows=(4295, 4296, 4297, 4298, 4299, 4300, 4348, 4349, 4350, 4351, 4352, 4353), across=4334, at702=(4311, 4312, 4313, 4314), at706=(4307, 4313), at703=(4304, 4312), opp=(4289, 4290, 4321),
                c294='294B', c337='337B', c282='282A', c307='307H', c335='335E', side_code='235C')

def before(J):
    """what the joints ask of the members' ends"""
    M = J['members']; M7 = {}
    for m in M: M7.setdefault(m['no'], m)
    if 4312 not in M7: return
    e = M7[4312]['ends']['b']; e['bf'] = e['web'] = round(max(e.get('bf') or 0, 2.9 * IN), 5)       # 282A: the lower flange and the web stop at the erection angle
    for no, k, col in ((4356, 'b', '601'), (4357, 'a', '601'), (4354, 'b', '901'), (541, 'a', '901')):   # 812D / E: the girder's flanges cut on past the 16WF50 and the plate over it, as the plan draws them
        m = M7[no]; zs = -23.542 if col == '601' else 23.5413
        if (m['a'][1] + m['b'][1]) / 2 * zs / abs(zs) < abs(m[k][1]): m['ends'][k]['cut']['len'] = round(abs(m[k][1] - zs) + 5.2 * IN, 4)
    for m in M:                                                                                     # 812C / D / E: the 16WF50's end plate; 272A, 307H: the lower flange clear of the seat
        for k in 'ab':
            d = det(m, k); q = 1 if k == 'a' else -1
            if d in ('812C', '812D', '812E') and m['shape'] == '16WF50': m[k][0] = round(m[k][0] + (1 if m['b' if k == 'a' else 'a'][0] > m[k][0] else -1) * .375 * IN, 5)
            if d == '272A' and m['ends'][k].get('to') == 'beam' and True:
                if m['ends'][k].get('bf', 0) < 5: m['ends'][k]['bf'] = round(5.6 * IN, 5)
                m['ends'][k].update(tf=round(5.2 * IN, 5), cope_top=round((J['shapes'][m['shape']]['tf'] + .25) * IN, 5))
            if d == '307H' and m['no'] == 4334: m['ends'][k].update(bf=round(4.1 * IN, 5), cope_bot=.59, cope_top=.157)
    share449(J); [share430(J, *q) for q in ((5086, 'a', 43.333, -1.), (5084, 'b', -43.3337, 1.), (5508, 'b', 43.333, 1.))]; mend7(J, M7)
    b = M7[277]; b['b'][1] = round(CB['903']['z'] + CB['903']['sz'] / 2 + 1.5 * IN, 4)                # 247A: the box starts 1/2" off PL Q

def add(J, FL):
    if FL == 7: import f7_wallends; names7(J); before(J); f7_wallends.before(J)
    else: import f8_joints; f8_joints.before(J)
    T = F.TYP = R7 - 7.5 * IN if FL == 7 else 402.; keep = FJ.tubes; FJ.tubes = lambda J: None
    fx = F.fixed; F.fixed = lambda J: standing(J, fx)
    try: s = Joints(J)
    finally: FJ.tubes = keep; F.fixed = fx
    s.FL = FL; M = J['members']
    if FL == 7:
        for no, cols in ((4362, ('502',)), (4364, ('503',)), (4366, ('506',)), (4368, ('507',)), (4369, ('1002',)), (4371, ('1003',)), (4373, ('1006',)), (4375, ('1007',))):
            for c in cols: girder261(s, member(s, no), c)
        for m in M[:14]:
            for e in 'ab': built((m['no'], e, '261A'))
        for c in ('501', '508', '1001', '1008'): corner271(s, c)
        for c in ('504', '505', '1004', '1005'): butt272(s, c)
        unlike(s, '449A', member(s, 4362), member(s, 4363)); fill449(s); unlike(s, '449A', member(s, 4374), member(s, 4373)); unlike(s, '419A', member(s, 4361), member(s, 1220)); unlike(s, '419A', member(s, 4358), member(s, 1219))
        edge234(s, '701'); edge390(s, '801'); edge812(s, '601', '812D'); edge812(s, '901', '812E'); seat812C(s, '608'); seat812C(s, '908')
        for c, d in (('601', '812D'), ('901', '812E'), ('608', '812C'), ('908', '812C')): share812(s, c, d)
        f2_trusses.add(dict(skew=dict(plates=[]), notes=[]), 6); keep = f3_6_core.over812; f3_6_core.over812 = strut812
        try: FC.truss(s, False)
        finally: f3_6_core.over812 = keep
        m = member(s, 4322); z = member(s, 4351)['a'][1]; wp = (m['a'][0], z); th = s.core_thru(wp); s.code, s.wp, s.src = '812G', wp, 'Book 6 6-AB5-10.9 (detail 812G, section h-h)'; s.n['nodes'] += 1; a = s.core_arm(m, 'a', '812G', wp); f2_edge.inweb(a, 4.5)
        for ph in (1, 2): s.web(a, ('sp', 8, .75, .3125, .25, 4), th.B + th.tf, th.T - th.tf, th, ph)
        built((4322, 'a', '812G'))
        for m in M:
            for e in 'ab':
                d = det(m, e)
                if d in ('814B', '378C') and m['no'] is None and e == 'a': FC.spl18(s, m, d, T); [built((o['no'], k, d)) for o in M for k in 'ab' if o['shape'] == '16WF78' and det(o, k) == d]
                elif d in ('380C', '889A') and m.get('kind') == 'box': f3_6_core.boxes(s, m, e, d, T)
                elif d == '338F': FC.past338(s, m, e, T); built((m['no'], e, d))
                elif d == '294B' and m.get('kind') == 'box': FC.box294(s, m, e, T); [built((o['no'], k, d)) for o in M for k in 'ab' if det(o, k) == d]
                elif d == '279A' and m['shape'] == '21WF55': node279(s, m)
                elif d == '247A': box247(s, m, e)
                elif d == '335E' and m['no'] in (4289, 4290, 4321): FC.framed(s, m, e, T, d, 2, .75, 5.5); built((m['no'], e, d))
                elif d == '307H' and m['no'] == 4334: FC.framed(s, m, e, T, d, 3, 1., 9.); built((m['no'], e, d))
        FC.corner337(s, T); FC.corner282(s, T); built((4307, 'b', '337B'), (4313, 'a', '337B'), (4304, 'b', '282A'), (4312, 'b', '282A'))
        for col, code in (('602', '205H'), ('607', '205H'), ('902', '205H'), ('907', '205H'), ('604', '335E'), ('605', '335E'), ('904', '335E'), ('905', '307H')): FC.past205(s, col, code, T)
        for col, no, o in (('504', 86, 4273), ('505', 87, 4273), ('1004', 4343, 4338), ('1005', 4344, 4339)): pass335(s, col, member(s, no), min((k for k in M if k['no'] == o), key=lambda k: abs(k['a'][0] - CB[col]['x'])))
        f7_shear.add(s); node463(s); mid704(s, T)
        f7_wallends.add(s, *J['_wall']); built(*[(None, e, d) for e in 'ab' for d in ('DD', 'MM')])
    else: f8_joints.add(s, J)
    s.webbolts(); n0 = 0; J.pop('_wall', None)
    if FL == 7:                                                                                     # nor where Floor 8's posts stand
        from f7_8_posts import FEET
        for x, z, h in FEET: s.W.add(box4(x - h, z - h, x + h, z + h), T - .3, T + 1, 'a post\'s foot')
    for r in J['stud_rows']:                                                                        # no stud where a plate or a bolt's head stands
        q = [p for p in r['pts'] if not s.W.hits(box4(p[0] - .7 * IN, p[1] - .7 * IN, p[0] + .7 * IN, p[1] + .7 * IN), r['top'] + .1 * IN, r['top'] + 3 * IN)]; n0 += len(r['pts']) - len(q); r['pts'] = q
    J['stud_rows'] += getattr(s, 'studs', [])
    J['notes'].append(f'{n0} of the studs left out at the joints\' plates'); print('   ', J['notes'][-1])
    for k, v in sorted(s.n.items()): print('   ', k, v)
    [print('   ', t) for t in s.log]; J['notes'] += s.log
    for t in sorted(set(conn_f7.later), key=str): print('    STILL TO BUILD', t)
