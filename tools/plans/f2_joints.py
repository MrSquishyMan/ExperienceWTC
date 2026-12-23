"""Floor 2's joints of Book 6's 800 series (6-AB5) and of the core's plan bracing (6-AB1-306 - 313), v2.10.2.

One grammar makes most of them (docs/readings/f2_details.md): beams meet at a work point, on a column or on a beam that runs through; a plate lies over their top flanges and one under their bottom
flanges, bolted to each; the webs meet stiffeners (two splice plates), a tab, or two angles; a shallower beam stands on a haunch or a filler; ties hold the plates to the column's sides.
J8 holds each detail's numbers as its sheet gives them; node() lays them out: a plate is the hull of its bolts' laps, cut where columns and webs stand; bolts start 1 1/4 diameters + 1/2" from the
flange's cut edge.  What the sheets do not dimension (the hull's corners, first bolts, the splice plates' lengths) is so laid out and ASSUMED."""
import json, math, os
from collections import defaultdict
import f2_outer as F
import f2_balcony, f2_core, f2_edge, f2_wall
from f2_outer import SH, IN, B5, TYP, apart, clip, bb
from place import CB, CORE_P, ROOT, piece
from connections import gage

def cross(o, a, b): return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
def hull(P):
    P = sorted(set((round(x, 6), round(z, 6)) for x, z in P)); out = []
    for seq in (P, P[::-1]):
        k = len(out)
        for p in seq:
            while len(out) > k + 1 and cross(out[-2], out[-1], p) <= 1e-9: out.pop()
            out.append(p)
        out.pop()
    return out
def area(P): return abs(sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P)))) / 2
def edges(Q):
    """a convex outline's edges as (outward normal, c)"""
    s = sum(Q[i][0] * Q[(i + 1) % len(Q)][1] - Q[(i + 1) % len(Q)][0] * Q[i][1] for i in range(len(Q))); out = []
    for i in range(len(Q)):
        (x0, z0), (x1, z1) = Q[i], Q[(i + 1) % len(Q)]; l = math.hypot(x1 - x0, z1 - z0)
        if l < 1e-7: continue
        n = ((z1 - z0) / l, (x0 - x1) / l) if s > 0 else ((z0 - z1) / l, (x1 - x0) / l); out.append((n, n[0] * x0 + n[1] * z0))
    return out
def depth_in(P, p):
    """how far inside a convex outline a point is (< 0: outside)"""
    return min(c - n[0] * p[0] - n[1] * p[1] for n, c in edges(P))
def minus(P, Q):
    """a convex outline less another: convex pieces, the largest cut first"""
    es = sorted(edges(Q), key=lambda e: -area(clip(P, *e)) if len(clip(P, *e)) > 2 else 0); out, rest = [], P
    for n, c in es:
        a = clip(rest, n, c)
        if len(a) > 2 and area(a) > 1e-5: out.append(a)
        rest = clip(rest, (-n[0], -n[1]), -c)
        if len(rest) < 3: break
    return out

class World:
    """what stands: (outline, El, El, name), by 4 ft squares"""
    def __init__(s): s.g = defaultdict(list); s.n = 0
    def add(s, P, e0, e1, name):
        x0, z0, x1, z1 = bb(P); it = (P, e0, e1, name, (x0, z0, x1, z1)); s.n += 1
        for i in range(int(x0 // 4), int(x1 // 4) + 1):
            for j in range(int(z0 // 4), int(z1 // 4) + 1): s.g[i, j].append(it)
    def near(s, P, e0, e1):
        x0, z0, x1, z1 = bb(P); seen = set()
        for i in range(int(x0 // 4), int(x1 // 4) + 1):
            for j in range(int(z0 // 4), int(z1 // 4) + 1):
                for it in s.g.get((i, j), ()):
                    b = it[4]
                    if id(it) in seen or b[0] > x1 or b[2] < x0 or b[1] > z1 or b[3] < z0 or it[1] > e1 - 2e-4 or it[2] < e0 + 2e-4: continue
                    seen.add(id(it)); yield it
    def hits(s, P, e0, e1, tol=2e-4): return [it for it in s.near(P, e0, e1) if apart(P, it[0]) < -tol]

class Arm:
    """a beam's end at a node: u from the node into the beam, sw where its web starts, its flanges' outlines"""
    def __init__(a, no, wp, u, T, sh, sw, top, bot, m=None, e=None, det=''):
        a.no, a.wp, a.u, a.T, a.sw, a.top, a.bot, a.m, a.e, a.det = no, wp, u, T, sw, top, bot, m, e, det
        a.n = (-u[1], u[0]); a.d, a.bf, a.tf, a.tw = sh; a.B = T - a.d; a.shape = ''
        az = abs(math.degrees(math.atan2(u[1], u[0]))); a.fold = min(az, 180 - az); a.pair = False
    def at(a, s, r=0.): return (a.wp[0] + a.u[0] * s + a.n[0] * r, a.wp[1] + a.u[1] * s + a.n[1] * r)
    def strip(a, s0, s1, r0, r1): return [a.at(s0, r0), a.at(s1, r0), a.at(s1, r1), a.at(s0, r1)]
    def is_(a, k):
        if k == '*': return True
        if isinstance(k, int): return a.no == k
        if k == 'sq': return a.fold < .6 or a.fold > 89.4
        if k == 'sk': return not a.is_('sq')
        if k == 'pair': return a.pair
        if isinstance(k, tuple): return any(a.is_(q) for q in k)
        return a.shape.startswith(k)

# ---------------------------------------------------------------- the details' numbers.  t, b: the plates over and under (in); arms: [(which, bolts a flange (n, d, pitch) or None, web, more)];
# thru: the bolts in the beam that runs through; web: ('sp', n, d, splice PL, stiffener PL, rows) | ('tab', n, d, PL, columns) | ('L', n, d, t, length) | ('st', PL) a plain stiffener
A9 = 1.125
def STRAP(t, w, n, d, p=3., **k): return dict(t=t, b=t, w=w, thru=(4, .75, 3.), arms=[('*', (n, d, p), k.get('web'), {})], sheet=k['sheet'])
J8 = {
    '844A': dict(sheet='42', t=.75, b=.75, ties=(4, .625, 12, 5.5), arms=[('*', (4, 1., 3.), ('sp', 10, .875, .375, .625, 5), {})]),
    '845A': dict(sheet='43', t=.375, b=.375, thru=(5, .75, 3.), arms=[('*', (2, .75, 3.), ('tab', 3, .75, .375, 1), {})]),
    '846A': dict(sheet='44', arms=[('sq', None, ('sp', 10, 1., .375, .4375, 5), {}), ('sk', None, ('tab', 10, .75, .5, 2), {})]),
    '846B': dict(sheet='44', arms=[('sq', None, ('sp', 10, 1., .375, .4375, 5), {}), ('sk', None, ('tab', 10, .75, .5, 2), {})]),
    '847A': dict(sheet='45', t=.5, b=.5, arms=[((7006, 7049, 7110, 7181), (6, 1., 3.), ('tab', 4, .75, .375, 1), {}), ('pair', (6, 1., 3.), None, {}), ('*', (2, .875, 3.), None, {})]),
    '848A': dict(sheet='46', t=.75, b=.75, ties=(4, .625, 12, 5.5), arms=[('sq', None, ('sp', 10, 1., .375, .625, 5), {}), ('*', (4, 1., 3.), ('sp', 10, .875, .375, .5, 5), {})]),
    '849A': dict(sheet='47', t=.625, b=.625, thru=(4, .75, 3.), arms=[('pair', (5, 1., 3.), ('st', .375), {}), ('*', (2, .75, 3.), None, {})]),
    '852A': dict(sheet='50', t=.5, b=.75, shelf=22., ties=(3, .5, 10, 4), tieb=True, arms=[('sq', None, ('sp', 20, 1., .375, .625, 5), {}), ('*', (2, .875, 3.), None, {})]),
    '852B': dict(sheet='50.1', t=.5, b=.5, shelf=19., ties=(4, .625, 12, 5.5), tieb=True, arms=[('sq', None, ('tab', 5, 1., .5, 1, 'in'), {}), ('*', (2, .875, 3.), None, {})]),
    '852C': dict(sheet='50.2', t=.75, b=.75, ties=(4, .625, 11, 4), arms=[('sq', None, ('tab', 5, .875, .5, 1), {}), (7146, (9, 1., 3.), None, {}), ('*', (7, 1., 3.), None, {})]),
    '853A': dict(sheet='51', t=1.25, b=1.25, arms=[('18WF45', (3, .875, 3.), None, {}), ('*', (16, A9, 3.5), ('sp', 20, 1., .5, .625, 5), {})]),
    '853B': dict(sheet='51.1', t=1.25, b=1.25, arms=[('18WF45', (3, .875, 3.), None, {}), ('*', (16, A9, 3.5), ('sp', 20, 1., .5, .625, 5), {})]),
    '854A': dict(sheet='52', t=.625, b=1., shelf=19., ties=(3, .625, 12, 5.5), tieb=True, arms=[('sq', None, ('sp', 10, 1., .375, .625, 5), {}), ('*', (2, .875, 3.), None, {})]),
    '855A': dict(sheet='53', t=.75, b=.75, arms=[('sq', (16, A9, 3.), ('sp', 12, 1., .375, .75, 6), {}), ('*', (16, A9, 3.5), ('sp', 8, 1., .375, .5, 4), dict(haunch=30))]),
    '856A': dict(sheet='54', t=.625, b=.625, thru=(13, 1., 3.), thrub=False, lvl='arm', arms=[('18WF55', (11, A9, 3.5), None, {}), ((7164, 7059, 7055), (6, A9, 3.5), ('sp', 16, 1., .375, .875, 4), dict(under=1)), ('*', None, ('sp', 56, 1., .625, .875, 14), {})]),
    '857A': STRAP(.5, 8, 6, .875, sheet='55'), '857B': STRAP(1., 10, 10, A9, 3.5, sheet='55'), '857C': STRAP(1., 10, 10, A9, 3.5, sheet='55'), '857D': STRAP(.5, 8, 4, .75, sheet='55.1'), '857E': STRAP(1., 8, 8, A9, 3.5, sheet='55.1'),
    '857F': STRAP(.5, 8, 4, .75, sheet='55.1'), '857G': STRAP(1., 10, 11, A9, 3.5, sheet='55.2'),
    '857H': dict(sheet='55.2', t=.5, b=.5, w=8, thru=(4, .75, 3.), arms=[(7028, (5, .75, 3.), ('tab', 5, .875, .5, 1), {}), ('*', (5, .75, 3.), None, {})]),
    '857J': dict(sheet='55.2', t=.5, b=.5, w=8, thru=(4, .75, 3.), arms=[(7026, (5, .75, 3.), ('tab', 5, .875, .5, 1), {}), ('*', (5, .75, 3.), None, {})]),
    '858A': dict(sheet='56', t=.75, b=.75, ties=(4, 1., 16.5, 9), arms=[('18WF85', (10, A9, 3.5), ('sp', 10, 1., .375, .5625, 5), {}), ('*', (10, A9, 3.5), None, {})]),
    '859A': dict(sheet='57', t=1.375, b=1.375, thru=(6, .75, 3.), arms=[('18WF45', (5, .875, 3.), ('tab', 5, .875, .5, 1), {}), ('18WF105', (16, A9, 3.5), ('sp', 10, 1., .375, .5, 5), {}), ('*', (16, A9, 3.5), ('L', 5, .75, .375, 14.5, dict(weld=1)), {})]),
    '859B': dict(sheet='57.1', t=1.5, b=1.5, thru=(6, .75, 3.), arms=[('18WF45', (8, 1., 3.), ('tab', 5, .875, .5, 1), {}), ('18WF96', (14, A9, 3.5), ('sp', 10, 1., .375, .5, 5), {}), ('*', (16, A9, 3.5), ('L', 5, .75, .375, 14.5, dict(weld=1)), {})]),
    '860A': dict(sheet='58', t=1.25, b=1.25, thru=(4, .75, 3.), arms=[('*', (14, A9, 3.5), ('sp', 10, 1., .375, .5625, 5), {})]),
    '861A': dict(sheet='59', t=None, b=.875, arms=[(7118, (12, A9, 3.5), None, {}), (7120, (14, A9, 3.5), None, {}), (7117, None, ('tab', 4, .75, .375, 1), {})]),
    '863A': dict(sheet='61', t=1., b=1., lvl='arm', arms=[(7119, (10, A9, 3.5), ('sp', 8, 1., .375, .5, 4), {}), (7123, (7, A9, 3.5), ('sp', 8, 1., .375, .5, 4), {}), (7121, (4, .875, 3.), ('sp', 10, 1., .375, .5, 5), {}), (7124, (6, A9, 3.5), None, {}), (7122, None, ('sp', 10, 1., .375, .5, 5), {})]),
    '864A': dict(sheet='62', t=.625, b=.625, lvl='arm', arms=[(7121, (4, .875, 3.), ('L', 4, .75, .3125, 11.5), {}), (7125, (8, 1., 3.), None, {}), (7107, None, ('bent', 4, .75, .375, 0), dict(at=5.5))]),
    '865A': dict(sheet='63', t=.625, b=.625, lvl='arm', arms=[(7139, (8, A9, 3.5), ('tab', 6, 1., .5, 1), {}), (7126, (3, .875, 3.), ('tab', 12, 1., .5, 2), {}), (7125, (8, 1., 3.), None, dict(haunch=18))]),
    '866A': dict(sheet='64', t=.625, b=.625, thru=(6, .75, 3.), arms=[(7140, (8, A9, 3.5), ('L', 5, .75, .3125, 14.5), {}), (7124, (8, A9, 3.5), None, dict(haunch=18))]),
    '867A': dict(sheet='65', t=.75, b=.75, ties=(4, .75, 18.5, 9), arms=[(7126, (4, .875, 3.), None, dict(bot=1)), ('*', (8, A9, 3.5), None, {})]),
    '868A': dict(sheet='66', t=.5, b=.5, thru=(14, 1., 4.5), arms=[(7144, (11, A9, 3.5), None, dict(haunch=24)), (7146, (9, 1., 3.), None, dict(haunch=18)), (7145, (4, .75, 3.), ('L', 4, .75, .3125, 11.5), dict(haunch=8))]),
    '869A': dict(sheet='67', t=.75, b=.75, thru=(8, .875, 3.), arms=[(7140, (6, 1., 3.), ('L', 5, .75, .3125, 14.5), {}), (7150, (8, A9, 3.5), None, dict(haunch=18)), (7148, (7, 1., 3.), None, dict(haunch=15.625))]),
    '871A': dict(sheet='69', t=.5, b=.5, thru=(8, .75, 4.5), arms=[(7156, (8, A9, 3.5), None, {}), (7159, (7, A9, 3.5), ('sp', 10, .75, .375, .3125, 5), {}), (7160, (7, 1., 3.), ('sp', 10, 1., .375, .3125, 5), {}), ('*', (4, .75, 3.), None, {})]),
    '872A': dict(sheet='70', t=.75, b=.75, ties=(4, 1.25, 12.5, 5), arms=[(7160, (8, 1., 3.), None, {}), (7162, (8, A9, 3.5), ('sp', 10, 1., .375, .5625, 5), {}), (7163, (10, A9, 3.5), None, {})]),
    '873A': dict(sheet='71', arms=[(7099, None, ('sp', 18, 1., .375, .75, 9), {}), (7127, None, ('sp', 10, .75, .375, .4375, 5), {})]),
    '874A': dict(sheet='72', t=.375, b=.375, thru=(6, .75, 4.5), arms=[(7128, (5, 1., 3.), ('tab', 5, .75, .5, 1), {}), (7129, (6, 1., 3.), None, {}), (7127, None, ('tab', 5, .75, .5, 1), {})]),
    '875A': dict(sheet='73', t=.375, b=.375, thru=(9, .875, 3.), arms=[('*', (4, 1., 3.), ('tab', 6, 1., .5, 1), {})]),
    '876A': dict(sheet='74', t=.375, b=.375, thru=(6, .75, 4.), arms=[('sq', (6, .875, 3.), ('L', 4, .75, .3125, 11.5), {}), ('*', (6, .875, 3.), None, {})]),
    '877A': dict(sheet='75', t=.5, b=.5, thru=(8, .75, 3.), arms=[('sq', (8, A9, 3.5), ('L', 4, .75, .3125, 11.5), {}), (7134, (6, 1., 3.), None, {}), ('*', (8, 1., 3.), None, {})]),
    '878A': dict(sheet='76', t=.75, b=.75, thru=(6, .875, 4.), arms=[(7137, (10, A9, 3.5), ('sp', 12, .875, .375, .5, 6), {}), (7138, (8, 1., 3.), None, {}), (7154, (14, A9, 3.5), ('sp', 10, 1., .375, .5625, 5), dict(haunch=30)), (7151, (4, .75, 3.), None, dict(haunch=14))]),
}
J8['860B'] = J8['860C'] = J8['860A']
PK45 = dict(d=10.12, bf=8.022, tf=.618, tw=.35, up=(10, .875, 3.), lo=(4, .875, 3.), nm='10WF45')     # the packing piece under the 18WF45s (836A, 862A section c-c)
J8.update({
    '836A': dict(sheet='34', t=1.5, b=1., lvl='arm', over=('30WF116', .75), arms=[('30WF116', (9, A9, 3.5), ('sp', 28, 1., .625, .5625, 7), {}), ('27WF145', (12, A9, 3.5), ('sp', 28, 1., .625, .625, 7), {}), ('18WF60', (2, .75, 3.), ('sp', 20, .875, .375, .5, 5), dict(top=1, at=10.25)), ('*', (4, 1., 3.), None, dict(pack=PK45))]),
    '862A': dict(sheet='60', t=1.5, b=1., lvl='arm', over=('30WF116', .75), arms=[('30WF116', (9, A9, 3.5), ('sp', 28, 1., .625, .5625, 7), {}), ('27WF94', (4, A9, 3.5), ('sp', 28, .75, .5, .5, 7), dict(at=10.25)),
                 ('18WF96', (8, A9, 3.5), ('sp', 8, A9, .5, .5, 4), dict(pack=dict(sp=('sp', 4, A9, .5, .5, 2), d=10.25, bf=10.075, tf=.683, tw=.415, L=48., nm='10WF60'))), ('*', (4, 1., 3.), None, dict(pack=PK45))]),
    '837A': dict(sheet='35', arms=[('*', None, ('bent', 4, .75, .375, 1), {})]), '838A': dict(sheet='36', arms=[('18WF60', None, ('L', 4, .75, .3125, 11.5), {}), ('*', None, ('bent', 4, .75, .375, 0), dict(at=5.5))]),
    # the core's plan bracing (6-AB1-306 - 313) and the diagonals' ends on its edge girders
    '800B': dict(book='6-AB1', sheet='306.1', t=1., b=1., w=8, arms=[('*', (10, 1., 3.), ('L', 4, .75, .375, 11.5), {})]),
    '801B': dict(book='6-AB1', sheet='307.1', t=.75, b=.75, thru=(10, .75, 3.), arms=[((1874, 1875), (10, 1., 3.), ('L', 4, .75, .375, 11.5), {}), ('sq', (6, 1., 3.), ('L', 4, .75, .375, 11.5), {}), ((1934, 3026), (4, .75, 3.), None, {}), ('*', (6, 1., 3.), None, {})]),
    '802B': dict(book='6-AB1', sheet='308.1', t=.75, b=.75, thru=(10, .75, 3.5), arms=[((3015, 1880, 1883), (8, 1., 3.), ('L', 4, .75, .375, 11.5), {}), ('sq', None, ('L', 4, .75, .375, 11.5), {}), ((1934, 3026), (4, .75, 3.), None, {}), ('*', (8, 1., 3.), None, {})]),
    '803C': dict(book='6-AB1', sheet='309.1', t=.5, b=.5, thru=(8, .75, 6.), arms=[('sq', None, ('L', 3, .75, .3125, 8.5), {}), ('*', (4, .75, 3.), None, {})]),
    '803D': dict(book='6-AB1', sheet='309.2', t=.5, b=.5, thru=(12, .875, 5.2), arms=[('*', (6, 1., 3.), None, {})]),
    '803E': dict(book='6-AB1', sheet='309.3', t=.5, b=.5, thru=(12, .875, 5.2), arms=[('sq', (4, .75, 3.), ('L', 4, .75, .3125, 12.5, dict(leg=5, ps=(3, 4, 3))), {}), ('*', (6, 1., 3.), None, {})]),
    '804B': dict(book='6-AB1', sheet='310.1', t=.5, b=.5, thru=(8, .75, 3.5), arms=[('sq', (6, .875, 3.), ('L', 4, .75, .3125, 11.5), {}), ('*', (6, 1., 3.), None, {})]),
    '804D': dict(book='6-AB1', sheet='310.3', t=.5, b=.5, thru=(8, .75, 3.5), arms=[('sq', (10, 1., 3.), ('L', 4, .75, .3125, 11.5), {}), ('*', (10, 1., 3.), None, {})]),
    '805B': dict(book='6-AB1', sheet='311.1', t=.375, b=.375, thru=(6, .75, 3.5), thrub=(10, .75, 3.5), arms=[(3033, None, ('L', 4, .75, .375, 11.5), {}), ('sq', (6, .75, 5.), ('L', 4, .75, .375, 11.5), {}), ('*', (4, .75, 3.), None, {})]),
    '806C': dict(book='6-AB1', sheet='312', t=.5, b=.5, thru=(4, .75, 3.), arms=[(3014, (4, 1., 3.), None, {}), ('sq', (6, .75, 3.), ('sp', 8, .75, .3125, .3125, 4), {}), ('*', (4, .75, 3.), None, {})]),
    '880A': dict(sheet='78', t=.625, b=.625, thru=(6, 1., 3.), arms=[('*', (5, 1., 3.), ('tab', 5, .75, .5, 1), {})]),
    '882A': dict(sheet='80', t=.625, b=.625, thru=(10, A9, 3.5), arms=[('sq', (8, A9, 3.5), ('tab', 6, .875, .5, 1), {}), ('*', (10, A9, 3.5), ('sp', 12, .875, .375, .5, 6), {})]),
})
for k_, n_, d_, t_ in (('27.0K', 2, .75, .3125), ('30.0K', 3, .75, .3125), ('33.0K', 3, .75, .3125), ('62.0K', 3, 1., .4375), ('79.5K', 6, .75, .3125), ('108.0K', 6, .875, .375)):
    J8[k_] = dict(sheet='', src=f'Book 5\'s {k_}: the standard framed connection (the 1966 Manual\'s Table I: {n_} rows of {d_:g}" A325 @ 3", 2 L 4 x 3 1/2 x {t_:g}; Book 20 note 5)', arms=[('*', None, ('L', n_, d_, t_, (n_ - 1) * 3 + 2.5), {})])

HEX = {.625: (1.0625, 25 / 64, 39 / 64), .75: (1.25, 15 / 32, 47 / 64), .875: (1.4375, 35 / 64, 55 / 64), 1.: (1.625, 39 / 64, 63 / 64), 1.125: (1.8125, 11 / 16, 1 + 7 / 64), 1.25: (2., 25 / 32, 1 + 7 / 32), 1.5: (2.375, 15 / 16, 1 + 15 / 32)}
def edge(d): return (1.75 if d > 1.05 else 1.5 if d > .8 else 1.25) * IN
def rot(P, u): return [(x * u[0] + z * u[1], -x * u[1] + z * u[0]) for x, z in P]
def slants(P):
    x0, z0, x1, z1 = bb(P); n = 0
    for i in range(len(P)):
        a, b = P[i], P[(i + 1) % len(P)]
        if math.dist(a, b) < 1e-6: continue
        n += not ((abs(a[0] - b[0]) < 1e-6 and min(abs(a[0] - x0), abs(a[0] - x1)) < 1e-6) or (abs(a[1] - b[1]) < 1e-6 and min(abs(a[1] - z0), abs(a[1] - z1)) < 1e-6))
    return n
def tidy(P):
    """an outline without its doubled points and those on a straight edge"""
    P = [p for i, p in enumerate(P) if math.dist(p, P[i - 1]) > 2e-4]
    return [p for i, p in enumerate(P) if abs(cross(P[i - 1], p, P[(i + 1) % len(P)])) > 1e-7] if len(P) > 3 else P
def meet_(P, Q):
    """two convex outlines' common part"""
    for n, c in edges(Q): P = clip(P, (-n[0], -n[1]), -c)
    return P

TUBES = []
def tubes(J):
    """the 6 x 4 tubes' ends at 803D and 803E: Book 6 draws a PL 7 x 3/8 x 0'-9 1/2" on the tube, 2 - 3/4" each side, shared with the 5" angles on the web's other side (803E): in place of Book 5's 451"""
    if TUBES: return
    for m in J['members']:
        if m['no'] != 66: continue
        for e, k in (('a', 'left'), ('b', 'right')):
            if m['ends'][e].get('id') not in (1863, 1872, 3025): continue
            p, sg = tuple(m[e]), 1 if e == 'a' else -1; w = f'66 (BX6x4) {k} end'; far = lambda q: abs(q - p[0]) > 1.
            J['conn_parts'] = [q for q in J['conn_parts'] if not q['src'].startswith(w) or far(q['lo'][0])]; J['bolts'] = [q for q in J['bolts'] if not q['src'].startswith(w) or far(q['c0'])]
            m[e][0] = round(p[0] + sg * .375 * IN, 5); TUBES.append((p, sg, m['top'] - 3 * IN))
def convex(P):
    """an outline with a corner turned in, as pieces without one (v2.12.2: a plate is drawn by cutting its box along the outline's edges, which an inward corner's edges cut wrong); any other as it is"""
    n = len(P); A = sum(P[i - 1][0] * P[i][1] - P[i][0] * P[i - 1][1] for i in range(n)); sg = 1 if A > 0 else -1
    for i in range(n):
        a, b, c = P[i - 1], P[i], P[(i + 1) % n]; v = sg * ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])); l = math.dist(a, b) * math.dist(b, c)
        if l < 1e-9 or v > -1e-3 * l: continue
        best = None                                                                                  # cut along whichever of its two sides leaves the larger pieces' slants least: level or upright first
        for d in sorted(((b[0] - a[0], b[1] - a[1]), (c[0] - b[0], c[1] - b[1]), (1., 0.), (0., 1.)), key=lambda d: min(abs(d[0]), abs(d[1])) / max(abs(d[0]), abs(d[1]))):
            m = (-d[1], d[0]); k = m[0] * b[0] + m[1] * b[1]; q = [_half(P, m, k), _half(P, (-m[0], -m[1]), -k)]
            if min(abs(sum(r[j - 1][0] * r[j][1] - r[j][0] * r[j - 1][1] for j in range(len(r)))) for r in q) > 2e-5:
                w = max(len(r) for r in q)
                if best is None or w < best[0]: best = (w, q)
        if best: return [x for r in best[1] for x in convex(r)]
    return [P]
def _half(P, n, c):
    out = []
    for i in range(len(P)):
        a, b = P[i], P[(i + 1) % len(P)]; da, db = n[0] * a[0] + n[1] * a[1] - c, n[0] * b[0] + n[1] * b[1] - c
        if da > -1e-9: out.append(a)
        if (da > 1e-9 and db < -1e-9) or (da < -1e-9 and db > 1e-9): q = da / (da - db); out.append((a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q))
    return [p for i, p in enumerate(out) if math.dist(p, out[i - 1]) > 1e-6]

class Joints:
    def __init__(s, J):
        tubes(J); s.tub = s.tee = None
        s.J, s.js, s.W, s.log, s.n = J, J.get('skew') or dict(plates=[]), World(), [], defaultdict(int); s.code = s.src = ''; s.webb = []
        for P, e0, e1, nm in F.fixed(J):
            c_ = nm.split()[1] if nm.startswith('col') else None; q_ = piece(CORE_P[c_], F.TYP - .5) if c_ in CORE_P else {}
            if 'T2' not in q_ or CB[c_]['sx'] > CB[c_]['sz']: s.W.add(P, e0, e1, nm); continue      # a core box: its two side plates, the end plates 1 1/2" in from their ends
            x0, z0, x1, z1 = F.bb(P); t2 = q_['T2'] * IN; s.W.add(F.box4(x0, z0, x0 + t2, z1), e0, e1, nm); s.W.add(F.box4(x1 - t2, z0, x1, z1), e0, e1, nm); s.W.add(F.box4(x0 + t2, z0 + 1.5 * IN, x1 - t2, z1 - 1.5 * IN), e0, e1, nm)
        for m in F.M:
            for q in F.quads(m): s.W.add(F.flange(m, *q) if q[3] not in ('web', 'stiff') else q[0], q[1], q[2], f'{m["no"]} {q[3]}')
        r = .75 * IN; s.HG = []
        for b in J.get('bolts', []):
            p, c = b['p'], sorted((b['c0'], b['c1'])); lo, hi = c[0] - .55 * IN, c[1] + 1. * IN
            s.W.add(*((F.box4(p[0] - r, p[1] - r, p[0] + r, p[1] + r), lo, hi) if b['ax'] == 1 else (F.box4(lo, p[1] - r, hi, p[1] + r), p[0] - r, p[0] + r) if b['ax'] == 0 else (F.box4(p[0] - r, lo, p[0] + r, hi), p[1] - r, p[1] + r)), 'bolt')
        for q in json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'f1i_framing.json'), encoding='utf-8'))['conn_parts']:
            if q['tag'] == 'hanger' and q['hi'][1] > 328: s.HG.append((q['lo'], q['hi'])); s.W.add(F.box4(q['lo'][0], q['lo'][2], q['hi'][0], q['hi'][2]), q['lo'][1], q['hi'][1], 'hanger')
        for p in J.get('conn_parts', []): s.W.add(F.box4(p['lo'][0], p['lo'][2], p['hi'][0], p['hi'][2]), p['lo'][1], p['hi'][1], 'part ' + p['tag'])
        for p in s.js['plates']:
            if p.get('g') == 'truss':
                xs = [q[0] for q in p['pts']]; ys = [q[1] for q in p['pts']]; z = p['o'][1]; s.W.add(F.box4(min(xs), z - p['t'] / 2, max(xs), z + p['t'] / 2), min(ys), max(ys), 'truss') if max(ys) - min(ys) < 1.2 else None
    def note(s, t): s.log.append(f'CHECK {s.code} at ({s.wp[0]:.2f}, {s.wp[1]:.2f}): {t}')
    # ------------------------------------------------------------ what is written
    def flat(s, P, e0, e1, part, why, tag=None, quiet=False, nm=''):
        """a plate whose outline is given in plan, El e0 - e1"""
        P = tidy(P)
        if len(P) < 3 or area(P) < 1e-4 or e1 - e0 < 1e-3: return
        if (Q := convex(P)) and len(Q) > 1: return [s.flat(q, e0, e1, part, why, tag, quiet, nm) for q in Q]
        if not quiet:
            for it in s.W.hits(P, e0, e1, 6e-4):
                if it[3] != 'webbolt': s.note(f'{part} in {it[3]} by {-apart(P, it[0]) * 12:.2f}"')
        us = [(1., 0.)] + [((b[0] - a[0]) / l, (b[1] - a[1]) / l) for a, b in zip(P, P[1:] + P[:1]) for l in [math.dist(a, b)]]; u = min(us, key=lambda u: slants(rot(P, u))); R = rot(P, u)
        if slants(R) > 4:
            x0, z0, x1, z1 = bb(R); k = min((x0 + (x1 - x0) * t / 20 for t in range(3, 18)), key=lambda k: max(slants(tidy(clip(R, (1., 0.), k))), slants(tidy(clip(R, (-1., 0.), -k)))) * 10 + abs(k - (x0 + x1) / 2)); back = (u[0], -u[1])
            for A in (clip(R, (1., 0.), k), clip(R, (-1., 0.), -k)): s.flat(rot(A, back), e0, e1, part, why, tag, True)
            if not quiet: s.W.add(P, e0, e1, f'{s.code} {part}{nm}')
            return
        x0, z0, x1, z1 = (round(q, 5) for q in bb(R)); sn = lambda v, lo, hi: lo if abs(v - lo) < 4e-5 else hi if abs(v - hi) < 4e-5 else v; R = [(sn(a, x0, x1), sn(b, z0, z1)) for a, b in R]
        s.js['flats'].append(dict(o=[0., 0.], u=[round(q, 8) for q in u], pts=[[round(a, 5), round(b, 5)] for a, b in R], e0=round(e0, 5), e1=round(e1, 5), g='', tag=f'conn:{tag or s.code}:{part}', src=f'{s.src}; {why}')); s.n[part] += 1
        if not quiet: s.W.add(P, e0, e1, f'{s.code} {part}{nm}')
    def upright(s, o, u, pts, t, part, why, tag=None):
        if len(Q := convex(pts)) > 1: return [s.upright(o, u, q, t, part, why, tag) for q in Q]
        s.js['plates'].append(dict(o=[round(q, 5) for q in o], u=[round(q, 8) for q in u], pts=[[round(a, 5), round(b, 5)] for a, b in pts], t=round(t, 5), g='', tag=f'conn:{tag or s.code}:{part}', src=f'{s.src}; {why}')); s.n[part] += 1
        xs = [q[0] for q in pts]; n = (-u[1], u[0]); s.W.add([(o[0] + u[0] * a + n[0] * b, o[1] + u[1] * a + n[1] * b) for a, b in ((min(xs), -t / 2), (max(xs), -t / 2), (max(xs), t / 2), (min(xs), t / 2))], min(q[1] for q in pts), max(q[1] for q in pts), f'{s.code} {part}')
    def bolt(s, p, a, x, grip, d, why):
        s.js['bolts'].append(dict(p=[round(q, 5) for q in p], a=[round(q, 8) for q in a], x=[round(q, 8) for q in x], grip=round(grip, 5), d=d, src=f'{s.src}; {why}')); s.n['bolts'] += 1
        af, hh, nh = (q * IN for q in HEX[d]); r = af / 2 / math.cos(math.pi / 6)
        if abs(a[1]) > .5:
            y0, y1 = sorted((p[1] - a[1] * hh, p[1] + a[1] * (grip + nh + .25 * IN))); q = math.atan2(x[2], x[0]) + math.pi / 6; s.W.add([(p[0] + r * math.cos(q + k * math.pi / 3), p[2] + r * math.sin(q + k * math.pi / 3)) for k in range(6)], y0, y1, 'bolt')
        else:
            A = (a[0], a[2]); B = (-a[2], a[0]); s.W.add([(p[0] + A[0] * k + B[0] * q, p[2] + A[1] * k + B[1] * q) for k, q in ((-hh, -r), (grip + nh + .25 * IN, -r), (grip + nh + .25 * IN, r), (-hh, r))], p[1] - r, p[1] + r, 'bolt')
    def room(s, p, e0, e1, d, skip=()):
        """is there room for a bolt's head or nut at p between two levels"""
        r = HEX[d][0] / 2 / math.cos(math.pi / 6) * IN + .02 * IN; P = [(p[0] + r * math.cos(k * math.pi / 6), p[1] + r * math.sin(k * math.pi / 6)) for k in range(12)]
        return not s.W.hits(P, e0, e1)
    def cutto(s, P, e0, e1, far, gap=0., only=None):
        """an outline cut back at whatever stands in it, the part round the point far kept"""
        for it in s.W.hits(P, e0, e1):
            if len(P) < 3 or apart(P, it[0]) > -2e-4 or only and not only(it[3]): continue
            ps = [q for q in minus(P, it[0]) if depth_in(q, far) > -1e-6] or minus(P, it[0]); P = max(ps, key=area) if ps else P
            if gap and ps: n, c = max(edges(it[0]), key=lambda e: min(e[0][0] * x + e[0][1] * z for x, z in P) - e[1]); P = clip(P, n, c + gap)
        return P

    # ------------------------------------------------------------ the beams' ends
    def arm(s, m, e, det):
        L, u = m['L'], m['u']; wp = m[e]; d_ = m['d' + e]; q = u if e == 'a' else (-u[0], -u[1]); r = B5[m['no']]; P = F.prof(m); near = (lambda p0, p1: (p0, p1)) if e == 'a' else (lambda p0, p1: (L - p1, L - p0))
        at = [(near(p[0], p[1]), p) for p in P]; here = lambda k: next((p for (a, b), p in at if p[6] in k and a < d_ + .3 < b + 1e-6), None)
        tf, bf, web = here(('tf',)), here(('pl',)) or here(('bf',)), here(('web',)); T, B = tf[5], bf[4]
        a = Arm(m['no'], wp, q, T, (T - B, min(tf[3], bf[3]) * 2, tf[5] - tf[4], web[3] * 2), d_, None, None, m, e, det); a.tb = bf[5] - bf[4]; a.shape = m['shape'] or f'{ {310: "48x14", 311: "48x14", 312: "42x14", 313: "42x14", 307: "32x14"}[r["type"]]}'
        for nm, p in (('top', tf), ('bot', bf)): setattr(a, nm, F.flange(m, [a.at(k, r_) for k, r_ in ((d_, -p[3]), (d_ + 9, -p[3]), (d_ + 9, p[3]), (d_, p[3]))], p[4], p[5], p[6]))
        return a
    def core_arm(s, o, e, det, wp=None):
        """a member of f2_framing.py's (square to the building)"""
        sh = s.J['shapes'][o['shape']]; d, bf, tf, tw = (sh[k] * IN for k in ('d', 'bf', 'tf', 'tw')); A, B = o[e], o['b' if e == 'a' else 'a']; L = math.dist(A, B); u = ((B[0] - A[0]) / L, (B[1] - A[1]) / L); E_ = o['ends'][e]
        w = wp or tuple(A); sw = (A[0] - w[0]) * u[0] + (A[1] - w[1]) * u[1]; a = Arm(o['no'], w, u, o['top'], (d, bf, tf, tw), sw, None, None, o, e, det); a.tb = tf; a.shape = o['shape']; a.core = True
        a.top = a.strip(sw + (E_.get('tf') or 0), sw + 7, -bf / 2, bf / 2); a.bot = a.strip(sw + (E_.get('bf') or 0), sw + 7, -bf / 2, bf / 2); a.cope = (E_.get('cope_top') or 0, E_.get('cope_bot') or 0); a.J = s; return a
    def reweb(s, a):
        """a core member's web, shorter now, where the World keeps it"""
        for c, l in s.W.g.items():
            for i, it in enumerate(l):
                if it[3] == f'core {a.no}' and it[2] - it[1] > .8 and apart(it[0], a.strip(-.5, a.sw + 1, -.02, .02)) < 0: P = clip(it[0], a.u, a.wp[0] * a.u[0] + a.wp[1] * a.u[1] + a.sw); l[i] = (P, it[1], it[2], it[3], tuple(bb(P))) if len(P) > 2 else (it[0], -9., -8., '', it[4])

    # ------------------------------------------------------------ bolts on a flange
    def rows(s, a, out, n, d, p, e0, e1, g=None, smax=9., pair=False, col=None):
        """n bolts in two rows along a flange of outline out: (s, r) of each; e0 - e1: what a head or nut on the inside needs"""
        g = (g or max(gage(a.bf / IN), 5.5 if a.bf > 9.5 * IN else 0)) * IN; ps = []; E_ = min(edge(d), (a.bf - g) / 2 - .01 * IN); k0 = [n - n // 2, n // 2]
        for sd, k in zip((1, -1), k0):
            r = sd * g / 2; t = a.sw - .5
            while t < a.sw + 4:
                if depth_in(out, a.at(t, r)) >= E_ - 1e-6 and (not col or -depth_in(col, a.at(t, r)) > 1.15 * d * IN) and all(s.room(a.at(t + i * p * IN, r), *z, d) for i in range(k) for z in (e0, e1)): break
                t += .0625 * IN
            else: s.note(f'{a.no}: no room for {n} bolts on a flange'); return []
            ps += [(t + i * p * IN, r) for i in range(k)]
        if pair and n > 1:                                                                          # both rows from the farther one's first bolt
            t = max(min(q[0] for q in ps if q[1] * sd > 0) for sd in (1, -1)); ps = [(t + i * p * IN, sd * g / 2) for sd, k in zip((1, -1), k0) for i in range(k)]
        return ps
    edge = staticmethod(edge)

    # ------------------------------------------------------------ webs
    def stiff(s, a, w, e0, e1):
        ts = (w[4] if w[0] == 'sp' else w[1]) * IN; end = a.sw - .5 * IN
        return s.cutto(a.strip(-1.2, end, -ts / 2, ts / 2), e0, e1, a.at(end - .01), only=lambda nm: 'bolt' not in nm)
    def headroom(s, a, xs, w, y):
        """have the heads and nuts of a web splice's bolts, xs along the beam, room beside what stands there (not the beam's own parts)?"""
        r = HEX[w[2]][0] / 2 / math.cos(math.pi / 6) * IN; R = max(w[4] * IN, a.tw) / 2 + w[3] * IN; own = (f'#{a.no}', f'{a.no} ')
        for x in xs:
            for r0, r1 in ((w[4] * IN / 2, R + HEX[w[2]][1] * IN), (-R - (HEX[w[2]][2] + .25) * IN, -w[4] * IN / 2)):
                if any(it[3].startswith('col') or it[3].split()[-1] == 'web' and not it[3].startswith(own[1]) or '#' in it[3] and not it[3].endswith(own[0]) for it in s.W.hits(a.strip(x - r, x + r, r0, r1), y - .15, y + .15)): return False
        return True
    def web(s, a, w, lo, hi, thru, ph=0):
        k = w[0]; mid = lambda q: s.cutto(q[0], q[1], q[2], q[3]); IN_ = IN; cp = getattr(a, 'cope', None); lo0, hi0 = a.B + a.tb, a.T - a.tf; tw = a.tw
        far = a.at(a.sw - .55 * IN); e0, e1 = max(lo, lo0 if not thru else lo), min(hi, hi0 if not thru else hi)
        if k in ('sp', 'st'):
            ts = (w[4] if k == 'sp' else w[1]) * IN; end = a.sw - .5 * IN
            if ph != 2 and thru:                                                                    # the girder's own stiffener where it has one there (846B: "girder stiffeners")
                own = next((it for it in s.W.hits(a.strip(.1, a.sw, -.4 * IN, .4 * IN), e0 + .3, e1 - .3) if it[3] == f'{thru.no} stiff'), None)
                if own: v_ = [((x - a.wp[0]) * a.u[0] + (z - a.wp[1]) * a.u[1], (x - a.wp[0]) * a.n[0] + (z - a.wp[1]) * a.n[1]) for x, z in own[0]]; a.st = own[0]; a.stt = max(q[1] for q in v_) - min(q[1] for q in v_); a.ste = max(q[0] for q in v_)
            if getattr(a, 'stt', 0): ts, end = a.stt, min(end, a.ste)
            elif ph != 2: a.st = s.stiff(a, w, e0, e1); s.flat(a.st, e0, e1, 'stiffener', f'the stiffener for {a.no}\'s web, PL {ts / IN:g}"', nm=f' #{a.no}')
            if k == 'st' or ph == 1: return
            P = a.st
            _, n, d, t, _, rows = w; t *= IN; c = n // 2 // rows; h0, h1 = max(lo0, e0) + .75 * IN, min(hi0, e1) - .75 * IN; p = min((3.5 if n in (18,) else 3.) * IN, (h1 - h0 - 2.5 * IN) / max(rows - 1, 1)); hm = (h0 + h1) / 2; E_ = min(edge(d), 1.5 * IN)
            R = max(ts, tw) / 2; back = min(((x - a.wp[0]) * a.u[0] + (z - a.wp[1]) * a.u[1]) for x, z in P); face = max((x - a.wp[0]) * a.u[0] + (z - a.wp[1]) * a.u[1] for x, z in P if ((x - a.wp[0]) * a.u[0] + (z - a.wp[1]) * a.u[1]) < back + 1.2 * ts + .05) if P else 0
            q = 3. * IN; room = end - face - E_ - 1.25 * IN                                          # what the stiffener has for its columns of bolts
            if c > 1 and room < (c - 1) * q: q = max(room / (c - 1), 2.25 * d * IN)
            while c > 1 and q > 2.4 * IN and not s.headroom(a, [end - E_ - j * q for j in range(c)], w, hm): q -= .125 * IN
            if room < (c - 1) * q - 1e-6: s.note(f'{a.no}: {c} columns of web bolts, the stiffener has {(end - face) / IN:.1f}"')
            y0, y1 = hm - (rows - 1) * p / 2 - 1.25 * IN, hm + (rows - 1) * p / 2 + 1.25 * IN; s0, s1 = end - E_ - (c - 1) * q - E_, a.sw + E_ + (c - 1) * q + E_
            for sd in (1, -1):
                S_ = s.cutto(a.strip(s0, s1, *sorted((sd * R, sd * (R + t)))), y0, y1, a.at(a.sw + .05, sd * (R + t / 2))); s.flat(S_, y0, y1, 'splice', f'{a.no}\'s web splice PL {t / IN:g}" each side, {n} - {d:g}" ({w[1]} on the sheet)', nm=f' #{a.no}')
                for x0, x1, th in ((s0, end, ts), (a.sw, s1, tw)):
                    if R - th / 2 > .03 * IN: s.flat(s.cutto(a.strip(x0, x1, *sorted((sd * th / 2, sd * R))), y0, y1, a.at((x0 + x1) / 2, sd * (R + th / 2) / 2)), y0, y1, 'shim', 'shim plate')
            for i in range(rows):
                for j in range(c):
                    for x in (end - E_ - j * q, a.sw + E_ + j * q): P0 = a.at(x, R + t); s.bolt((P0[0], hm + (i - (rows - 1) / 2) * p, P0[1]), (-a.n[0], 0, -a.n[1]), (0, 1, 0), 2 * (R + t), d, f'{a.no}\'s web splice, {n} - {d:g}"')
            return
        n, d, t = w[1], w[2], w[3] * IN; rows = n if k in ('L', 'bent') else n // w[4]; c = 1 if k in ('L', 'bent') else w[4]; E_ = min(edge(d), 1.5 * IN)
        h0, h1 = max(lo0, lo) + .75 * IN, min(hi0, hi) - .75 * IN; p = min(3. * IN, (h1 - h0 - 2.5 * IN) / max(rows - 1, 1)); hm = (h0 + h1) / 2
        if k == 'tab' and len(w) > 5:                                                              # the flanges stop at the ledges, the web runs in between them to 1" off the column
            X = s.cutto(a.strip(-1.2, a.sw, -tw / 2, tw / 2), h0, h1, a.at(a.sw - .01), only=lambda nm: nm.startswith('col')); f0 = min((x - a.wp[0]) * a.u[0] + (z - a.wp[1]) * a.u[1] for x, z in X) + 1 * IN
            s.flat(a.strip(f0, a.sw, -tw / 2, tw / 2), lo + .25 * IN if lo > lo0 else lo0, hi - .25 * IN if hi < hi0 else hi0, 'web', f'{a.no}\'s web, coped between the ledges'); a.b0 = f0 + 1.5 * IN + (1.5 * IN if a.sw - f0 > 6 * IN else 0)
        if k == 'tab':
            y0, y1 = hm - (rows - 1) * p / 2 - 1.25 * IN, hm + (rows - 1) * p / 2 + 1.25 * IN; best = None
            for sd in (1, -1):
                P = s.cutto(a.strip(-1.2, getattr(a, 'b0', a.sw + E_) + E_ + (c - 1) * 3 * IN, *sorted((sd * tw / 2, sd * (tw / 2 + t)))), y0, y1, a.at(getattr(a, 'b0', a.sw + .05), sd * (tw / 2 + t / 2))); q = (len(s.W.hits(P, y0, y1)), sd != 1, sd, P); best = min(best, q, key=lambda q: q[:2]) if best else q
            sd, P = best[2:]; s.flat(P, y0, y1, 'tab', f'{a.no}\'s web on a PL {t / IN:g}", {n} - {d:g}"')
            for i in range(rows):
                for j in range(c): P0 = a.at(getattr(a, 'b0', a.sw + E_) + j * 3 * IN, sd * (tw / 2 + t)); s.bolt((P0[0], hm + (i - (rows - 1) / 2) * p, P0[1]), (-sd * a.n[0], 0, -sd * a.n[1]), (0, 1, 0), t + tw, d, f'{a.no}\'s web tab, {n} - {d:g}"')
        if k in ('L', 'bent'):                                                                     # two angles 4 x 3 1/2: the web runs in to 1/2" off the through beam's, coped between its flanges; or one bent plate
            if not thru: s.note(f'{a.no}: no beam to frame into'); return
            more = w[5] if len(w) > 5 else {}; leg = more.get('leg', 3.5) * IN; ax_ = lambda p_, q_: p_[0] * q_[0] + p_[1] * q_[1]; al = lambda p_: ax_(p_, a.u) - ax_(a.wp, a.u); opp = [b_ for b_ in s.webb if b_['th'] == thru.no and math.dist(b_['wp'], a.wp) < 1.]
            ys = [hm + (i - (n - 1) / 2) * p for i in range(n)]
            if more.get('ps'): q = [sum(more['ps'][:i]) for i in range(n)]; ys = [hm + (v_ - q[-1] / 2) * IN for v_ in q]
            if s.tub: ys = [s.tub + v_ * IN for v_ in ((-7.5, -4.5, -1.5, 1.5) if s.code == '803B' else (-8.5, -5.5, -1.5, 1.5))]; hm = (ys[0] + ys[-1]) / 2
            if opp and len(opp[0]['ys']) == n: ys = opp[0]['ys']; hm = (ys[0] + ys[-1]) / 2
            w4 = w[4] if k == 'L' else (n - 1) * 3 + 2.5; y0, y1 = hm - w4 / 2 * IN, hm + w4 / 2 * IN; X = s.cutto(a.strip(-1.2, a.sw, -tw / 2, tw / 2), h0, h1, a.at(a.sw - .01), only=lambda nm: 'bolt' not in nm); f0 = min(map(al, X)); tt = thru.tw
            if k == 'L' and not getattr(a, 'core', None):
                fw = max(q for q in map(al, X) if q < f0 + .08) + .5 * IN
                if a.sw - fw > .1 * IN: s.flat(a.strip(fw, a.sw, -tw / 2, tw / 2), max(lo0, lo + .25 * IN), min(hi0, hi - .25 * IN), 'web', f'{a.no}\'s web, coped to 1/2" off the through beam\'s')
            sides = (1, -1) if k == 'L' else (1 if ax_(thru.u, a.n) * ax_(thru.u, a.u) < 0 else -1,); what = (f'2 L 4 x {leg / IN:g} x {t / IN:g}, ' + (f'{n} - {d:g}" in its web, welded to the through beam\'s' if more.get('weld') else f'{n} - {d:g}" ea. leg')) if k == 'L' else f'bent PL {t / IN:g}"'
            st_ = -.4 * tt if k == 'L' and abs(ax_(a.u, thru.u)) < .02 else -1.2                       # (v2.11.5: a square end's angles are not cut by the heavier web on the girder's other side: 1941's, 1980's)
            for sd in sides:
                L1 = s.cutto(a.strip(st_, a.sw + 4, *sorted((sd * tw / 2, sd * (tw / 2 + t)))), y0, y1, a.at(a.sw + .02, sd * (tw / 2 + t / 2)), only=lambda nm: 'bolt' not in nm); f1 = max(q for q in map(al, L1) if q < a.sw + .3); ln = 4 * IN if k == 'L' else a.sw + (3 if w[4] else 3.5) * IN - f1
                L1 = clip(L1, (-a.u[0], -a.u[1]), -(ax_(a.wp, a.u) + f1 + ln))
                # the leg on the through beam's web: along it, its bolts those of a leg on the other side where there is one, else where a head and a nut have room
                v = thru.u if ax_(thru.u, a.n) * sd > 0 else (-thru.u[0], -thru.u[1]); nn = (-v[1], v[0]); nn = nn if ax_(nn, a.u) > 0 else (-nn[0], -nn[1])
                c0 = min(ax_(p_, nn) for p_ in L1); lines = sorted(o['at'][0] * ax_(o['v'], v) for o in opp if ax_(o['nn'], nn) < -.99 and len(o['ys']) == n) if k == 'bent' else []; f_ = 0.
                if lines:                                                                             # the bent plate's leg under both the angles' rows across the web: the filler that moves its bend out past them
                    b_ = max(ax_(p_, v) for p_ in L1 if ax_(p_, nn) < c0 + t * 1.5); f_ = max(0, math.ceil((b_ - lines[0] + 1.1 * IN) * abs(ax_(a.u, nn)) / abs(ax_(a.u, v)) / IN * 16) / 16 * IN); c0 += f_; L1 = clip(L1, nn, c0)
                s.flat(L1, y0, y1, 'angle', f'{a.no}: {what}'); b0 = max(ax_(p_, v) for p_ in L1 if ax_(p_, nn) < c0 + t * 1.5); w_ = lambda q0, q1: (v[0] * q0 + nn[0] * q1, v[1] * q0 + nn[1] * q1); quad = lambda q0, q1, r0, r1: [w_(q0, r0), w_(q1, r0), w_(q1, r1), w_(q0, r1)]; bl = b0 + max(2., leg / IN - 1.5) * IN - t
                near = [] if more.get('weld') else [(abs(q - bl), q, o) for o in opp if ax_(o['nn'], nn) < -.99 and len(o['ys']) == n for q in [o['at'][0] * ax_(o['v'], v)] if b0 + .95 * IN < q < b0 + 6 * IN]; r_, hh, nh = HEX[d][0] / 2 / math.cos(math.pi / 6) * IN, HEX[d][1] * IN, (HEX[d][2] + .3) * IN
                if lines: bl = lines[-1]
                elif s.tub: bl = ax_(a.wp, v) + 3.25 * IN
                elif near: _, bl, o = min(near, key=lambda q: q[0])
                elif not more.get('weld'):
                    free = lambda q: not any(s.W.hits(quad(q - r_, q + r_, *z), y - r_, y + r_) for y in ys for z in ((c0 + t, c0 + t + hh), (c0 - tt - nh, c0 - tt))); q = next((bl + i / 8 * IN for i in range(49) if free(bl + i / 8 * IN)), None)
                    if q is None: s.note(f'{a.no}: no room for the bolts through the web')
                    else: bl = q
                    for y in ys: s.W.add(quad(bl - r_, bl + r_, c0 - tt - nh, c0 + t + hh), y - r_, y + r_, 'webbolt')
                end = max(b0 + leg - t, bl + 1.4 * IN) if not more.get('weld') else b0 + leg - t; s.flat(s.cutto(quad(b0, end, c0, c0 + t), y0, y1, w_(b0 + 1 * IN, c0 + t / 2), only=lambda nm: 'bolt' not in nm), y0, y1, 'angle', f'{a.no}: {what}')
                if f_ > .03 * IN: s.flat(quad(b0 + .1 * IN, end, c0 - f_, c0), y0, y1, 'filler', f'filler PL {f_ / IN:.2f}" under the bent plate')
                for bl, ys_ in [] if more.get('weld') else [(bl, ys[:2]), (bl, ys[2:])] if s.tub else [(q, ys) for q in lines or [bl]]: s.webb.append(dict(th=thru.no, wp=a.wp, v=v, at=[bl], nn=nn, c0=c0 - f_, t=t + f_, tt=tt, d=d, ys=ys_, why=f'{a.no}\'s {"angles" if k == "L" else "bent plate"} to the through beam\'s web, {n} - {d:g}"', code=s.code, src=s.src))
            s0 = f1 + 2.5 * IN if k == 'L' else a.sw + 1.5 * IN
            if k == 'L' or w[4]:
                for y in ys: P0 = a.at(s0, tw / 2 + t if k == 'L' else sides[0] * (tw / 2 + t)); q = 1 if k == 'L' else sides[0]; s.bolt((P0[0], y, P0[1]), (-q * a.n[0], 0, -q * a.n[1]), (0, 1, 0), (2 if k == 'L' else 1) * t + tw, d, f'{a.no}\'s {"angles" if k == "L" else "bent plate"}, {n} - {d:g}"')
    def webbolts(s):
        """the bolts through the through beams' webs: a pair of legs back to back shares its bolts"""
        done = set()
        for i, a in enumerate(s.webb):
            if i in done: continue
            s.code, s.src = a['code'], a['src']; x = lambda q, c: (a['v'][0] * q + a['nn'][0] * c, a['v'][1] * q + a['nn'][1] * c); P0 = x(a['at'][0], a['c0'] + a['t']); m_ = None
            for j, b in enumerate(s.webb):
                if j <= i or j in done or b['th'] != a['th'] or math.dist(a['wp'], b['wp']) > 1. or a['nn'][0] * b['nn'][0] + a['nn'][1] * b['nn'][1] > -.99 or abs(a['ys'][0] - b['ys'][0]) > 1e-3 or len(a['ys']) != len(b['ys']): continue
                q = (b['v'][0] * b['at'][0] + b['nn'][0] * b['c0'], b['v'][1] * b['at'][0] + b['nn'][1] * b['c0'])
                if abs((q[0] - P0[0]) * a['v'][0] + (q[1] - P0[1]) * a['v'][1]) < .06 * IN: m_ = b; done.add(j); break
            for y in a['ys']: s.bolt((P0[0], y, P0[1]), (-a['nn'][0], 0, -a['nn'][1]), (0, 1, 0), a['t'] + a['tt'] + (m_['t'] if m_ else 0), a['d'], a['why'] + (' (through both beams\')' if m_ else ''))

    # ------------------------------------------------------------ a node
    def spec(s, S, a):
        for k in S['arms']:
            if a.is_(k[0]): return k
        s.note(f'{a.no}: no arm in the table'); return ('*', None, None, {})
    def node(s, code, wp, arms, thru, col, S=None):
        S = S or J8[code]; s.code, s.wp = code, wp; s.src = S.get('src') or f'Book 6 {S.get("book", "6-AB5")}-{S["sheet"]} (detail {code}{" at " + col if col else ""})'; s.n['nodes'] += 1
        for a in arms: a.pair = any(b is not a and a.u[0] * b.u[0] + a.u[1] * b.u[1] < -.999 for b in arms)
        for a in arms: a.k = s.spec(S, a)
        for a in arms:
            if getattr(a, 'core', None) and a.k[2] and a.k[2][0] == 'sp': f2_edge.inweb(a, 4.5)
        ov = S.get('over'); fl = [a for a in arms if a.k[1]]; ta = [a for a in fl if not a.k[3].get('bot')]; ba = [a for a in fl if not a.k[3].get('top')]; oa = [a for a in fl if ov and a.is_(ov[0])]; tt, tb = (S.get('t') or 0) * IN, (S.get('b') or 0) * IN; crect = F.colrect(col) if col and col in F.cols else None
        low = S.get('lvl') == 'arm' or not thru                                                     # the lower plate at the arms' own bottom flanges (inside a deeper girder), or under the through beam's
        zt = max([a.T for a in ta if a not in oa] + ([thru.T] if thru else [])) if ta else max(a.T for a in arms); zb = min(a.B for a in ba) if low and ba else thru.B if thru else min(a.B for a in arms); zb = min([zb] + [a.B for a in arms if zb - 1.5 * IN < a.B] + ([thru.B] if thru and zb - 1.5 * IN < thru.B else []))
        zt0, tt0 = zt, tt
        s.tub = None
        for p, sg, ym in TUBES if code in ('803B', '803D', '803E') else ():
            if math.dist(p, wp) > .5: continue
            s.tub = ym; s.flat(F.box4(min(p[0], p[0] + sg * .375 * IN), p[1] - 4.75 * IN, max(p[0], p[0] + sg * .375 * IN), p[1] + 4.75 * IN), ym - 3.5 * IN, ym + 3.5 * IN, 'endplate', 'the 6 x 4 tube\'s end, PL 7 x 3/8 x 0\'-9 1/2" welded round it')
            for q in (1, -1): s.webb.append(dict(th=thru.no, wp=wp, v=(0., float(q)), at=[q * p[1] + 3.25 * IN], nn=(float(sg), 0.), c0=sg * p[0], t=.375 * IN, tt=thru.tw, d=.75, ys=[ym - 1.5 * IN, ym + 1.5 * IN], why='the tube\'s end plate to the web, 2 - 3/4" ea. side', code=s.code, src=s.src))
        # the webs first: the flange bolts keep clear of them
        lo, hi = (zb if low else thru.B + thru.tf, thru.T - thru.tf if thru else zt)
        turn = {'sp': (1, 2), 'st': (1,), 'tab': (2,), 'L': (3,), 'bent': (4,)}
        for ph in (1, 2, 3, 4):                                                                     # (all stiffeners, then the splice plates on them, then the angles)
            for a in arms:
                if not a.k[2] or ph not in turn[a.k[2][0]]: continue
                l_ = lo if a.k[1] or not thru else thru.B + thru.tf                                  # a beam bolted by its web alone: the girder's full inside
                if S.get('shelf') and not thru: s.web(a, a.k[2], a.B, a.T, None, ph)
                else: s.web(a, a.k[2], l_, hi, thru, ph)
        for a in arms:
            if a.k[3].get('under'): s.under(a, thru, zb - tb)
        if not fl: return
        strap = S.get('w')
        # haunches, then the bolts on each flange
        for a in fl: s.haunch(a, a.k[3].get('haunch'), zb, thru) if not a.k[3].get('pack') else s.pack(a, a.k[3]['pack'], zb, thru)
        for a in fl: a.lo = (a.k[3].get('pack') or {}).get('lo') or a.k[1]; a.yt = (a.T, a.T + ov[1] * IN) if a in oa else (zt, zt + tt)
        plan = {}; cr_ = F.box4(*crect) if crect else None
        for a in fl:
            n, d, p = a.k[1]; h, nh = HEX[d][1] * IN, (HEX[d][2] + .3) * IN; g = min(gage(a.bf / IN), strap - 3.) if strap else None
            yt = a.T - a.tf; yb = zb + a.hf if a.hf else a.B + a.tb
            nl, dl, pl_ = a.lo; hl, nl_ = HEX[dl][1] * IN, (HEX[dl][2] + .3) * IN; plan[a] = (s.rows(a, a.top, n, d, p, (yt - nh, yt), (a.yt[1], a.yt[1] + h), g, col=cr_) if a in ta else [], s.rows(a, a.hp if a.hf else a.bot, nl, dl, pl_, (yb, yb + nl_), (zb - tb - hl, zb - tb), g, col=cr_) if a in ba else [])
        # the plates' outlines
        out = [None, None]
        for i, use in ((0, [a for a in ta if a not in oa]), (1, ba)):
            if not (tt if i == 0 else tb): continue
            pts = []
            for a in use:
                if not plan[a][i]: continue
                E_ = edge((a.k[1] if i == 0 else a.lo)[1]); s1 = max(q[0] for q in plan[a][i]) + E_; w = min(a.bf, strap * IN if strap else 9e9) / 2; pts += a.strip(min(s1, a.sw), s1, -w, w) + ([a.at(-.3, -w), a.at(-.3, w)] if crect else [])
            pts += ([wp] if not oa or i else thru.strip(-.9, .9, -6 * IN, 6 * IN)) if not strap else []
            pts += S.get('extra', [])
            if S.get('shelf') and crect: pts += s.shelf(col, S['shelf'] * IN)
            if not pts: continue
            H = hull(pts)
            if thru and S.get('thru') and not strap and (i == 0 or S.get('thrub', True)):
                n, d, p = S['thrub'] if i == 1 and isinstance(S.get('thrub'), tuple) else S['thru']; k = (n + 1) // 2; hl = ((k - 1) * p / 2 + edge(d) / IN) * IN; w = thru.bf / 2 - .25 * IN; C_ = thru.at; Q = clip(clip(H, thru.n, thru.n[0] * wp[0] + thru.n[1] * wp[1] - w), (-thru.n[0], -thru.n[1]), -(thru.n[0] * wp[0] + thru.n[1] * wp[1]) - w)
                ss = [(x - wp[0]) * thru.u[0] + (z - wp[1]) * thru.u[1] for x, z in Q] or [0, 0]; c = (min(ss) + max(ss)) / 2; pts += thru.strip(c - hl, c + hl, -w, w); H = hull(pts)
            e = (zt, zt + tt) if i == 0 else (zb - tb, zb); bp = [a.at(*q) for a in use for q in plan[a][i]]; ps = [H]
            for it in list(s.W.hits(H, *e)):
                nm = it[3]
                if nm == 'bolt' or not (nm.startswith('col') or 'web' in nm or 'part' in nm or 'hanger' in nm or 'stiff' in nm or 'truss' in nm or 'core' in nm or oa and i == 0 and nm.split()[0] == str(oa[0].no)): continue
                ps = [r for P in ps for r in (minus(P, it[0]) if apart(P, it[0]) < -2e-4 else [P])]
            big = max(map(area, ps)); ps = [P for P in ps if area(P) > .02 and (area(P) == big or any(depth_in(P, b) > -1.6 * IN for b in bp) or crect and area(P) > .25)]
            # pieces that lie edge to edge round a corner stay two solids; a piece behind the column is not the plate's
            if crect: ps = [P for P in ps if any(depth_in(P, b) > -1.6 * IN for b in bp) or s.inside(col, P)]
            out[i] = ps
            for P in ps: s.flat(P, *e, 'gusset', f'PL {(tt if i == 0 else tb) / IN:g}" {"over" if i == 0 else "under"} the flanges')
        for a in oa:                                                                               # the plate over the higher beam, lapped on the thick one over the girder
            if not plan[a][0]: continue
            s1 = max(q[0] for q in plan[a][0]) + edge(a.k[1][1]); H = hull(a.strip(a.sw, s1, -a.bf / 2, a.bf / 2) + [q for P in out[0] for q in meet_(P, thru.strip(-.8, .8, -6 * IN, 6 * IN))]); s.flat(H, *a.yt, 'gusset', f'PL {ov[1]:g}" over {a.no}, welded to the plate over the girder')
        s.tee = f2_wall.hanger(s, code, wp, thru, zb - tb) if thru and code in ('800B', '802B', '805B') else None
        for a in fl:
            for i in (0, 1):
                n, d, p = a.k[1] if i == 0 else a.lo
                if not plan[a][i] or not out[i]: continue
                zt, tt = (a.T, ov[1] * IN) if a in oa else (zt0, tt0)
                s0, s1 = min(q[0] for q in plan[a][i]) - edge(d), max(q[0] for q in plan[a][i]) + edge(d); src_ = a.top if i == 0 else a.hp if a.hf else a.bot; y0, y1 = (a.T, zt) if i == 0 else (zb, zb if a.hf else a.B)
                if y1 - y0 > .03 * IN: s.flat(meet_(a.strip(min(s0, a.sw), s1, -a.bf / 2, a.bf / 2), src_), y0, y1, 'filler', f'filler PL {(y1 - y0) / IN:.2f}" at {a.no}')
                th = tt + zt - a.T + a.tf if i == 0 else tb + (a.hf if a.hf else a.B - zb + a.tb); y = zt + tt if i == 0 else zb - tb
                for q in plan[a][i]: P0 = a.at(*q); e_ = .503 * IN if i == 1 and s.tee and depth_in(s.tee, P0) > .8 * IN else 0.; s.bolt((P0[0], y - e_, P0[1]), (0, -1 if i == 0 else 1, 0), (a.u[0], 0, a.u[1]), th + e_, d, f'{a.no}\'s flange, {n} - {d:g}" ea. flange')
        zt, tt = zt0, tt0
        if thru and out[1] and thru.B - zb > .03 * IN and thru.B - zb < 1.5 * IN:                      # a shim under the through beam where an arm is the deeper one
            for P in out[1]:
                Q = P
                for sd in (1, -1): Q = clip(Q, (-sd * thru.n[0], -sd * thru.n[1]), -sd * (thru.n[0] * wp[0] + thru.n[1] * wp[1]) - thru.bf / 2)
                if len(Q) > 2: s.flat(Q, zb, thru.B, 'filler', 'shim plate under the through beam')
        if thru and S.get('thru'): s.thrubolts(S, thru, out, zt, zb, tt, tb, strap)
        if S.get('ties') and crect: s.ties(S, col, out, zt, zb, tt, tb)

    def inside(s, col, P):
        x, z = F.cols[col]; cx, cz = sum(p[0] for p in P) / len(P), sum(p[1] for p in P) / len(P); r = F.colrect(col)
        return {'1': cz > r[3] - .01, '3': cz < r[1] + .01, '2': cx < r[0] + .01, '4': cx > r[2] - .01}[col[0]]
    def shelf(s, col, reach):
        """a plate as wide as the column, to so far from its centre"""
        x, z = F.cols[col]; r = F.colrect(col)
        return {'1': [(r[0], z), (r[2], z), (r[2], z + reach), (r[0], z + reach)], '3': [(r[0], z), (r[2], z), (r[2], z - reach), (r[0], z - reach)], '2': [(x, r[1]), (x, r[3]), (x - reach, r[3]), (x - reach, r[1])], '4': [(x, r[1]), (x, r[3]), (x + reach, r[3]), (x + reach, r[1])]}[col[0]]
    def haunch(s, a, L, zb, thru):
        """a piece cut from a wide flange under a shallower beam, its end cut at 45 degrees"""
        a.hf = None
        if not L or a.B - zb < .1: return
        L *= IN; tf = {'18WF45': .499, '18WF55': .63, '18WF96': .831, '18WF105': .911}.get(a.shape, .5) * IN; P = a.strip(a.sw, a.sw + L, -a.bf / 2, a.bf / 2)
        for it in s.W.hits(P, zb, a.B):
            if it[3] == 'bolt': continue
            n, c = max(edges(it[0]), key=lambda e: min(e[0][0] * x + e[0][1] * z for x, z in a.strip(a.sw + L - .1, a.sw + L, -.05, .05)) - e[1]); P = clip(P, n, c + .5 * IN)
        s.flat(P, zb, zb + tf, 'haunch', f'{a.no}: the piece cut from its own shape under it, {L * 12:g}" long'); s.upright(a.at(0), a.u, [(a.sw, zb + tf), (a.sw + L, zb + tf), (a.sw + L + a.B - zb - tf, a.B), (a.sw, a.B)], a.tw, 'haunch', f'{a.no}: the web of the piece under it'); a.hf, a.hp = tf, P
    def under(s, a, thru, y1):
        """856A, section b-b: a 30WF116 13'-6" long under the 18WF, to the girder's full depth: welded to the lower gusset and the 18WF, its lower flange C.P. to the girder's, its web spliced to a stiffener (32 - 1" A490)"""
        tf, tw, h = .85 * IN, .564 * IN, 5.25 * IN; y0 = thru.B; L = 13.5; w = f'the cut 30WF116 under {a.no}, 13\'-6" long, its upper flange coped under the gusset'; e = s.cutto(a.strip(-1.2, a.sw + 2, -h, h), y0, y0 + tf, a.at(a.sw + 1.9), only=lambda nm: 'bolt' not in nm); s0 = min((x - a.wp[0]) * a.u[0] + (z - a.wp[1]) * a.u[1] for x, z in e)
        s.flat(a.strip(s0, L, -h, h), y0, y0 + tf, 'pack', w); g = 3.2                                  # over the gusset's reach its upper flange stands on the gusset, past it on the 18WF itself
        s.flat(a.strip(g, L, -h, h), y1 - tf, y1, 'pack', w); s.flat(a.strip(a.sw, L, -tw / 2, tw / 2), y0 + tf, y1 - tf, 'pack', w); s.flat(a.strip(a.sw, g, -tw / 2, tw / 2), y1 - tf, y1, 'pack', w)
        s.flat(a.strip(g, L, -h, h), y1, a.B, 'filler', f'filler PL {(a.B - y1) / IN:.2f}" between the 18WF and the 30WF, past the gusset'); s.pk = g
        b = Arm(a.no, a.wp, a.u, y1, (y1 - y0, 2 * h, tf, tw), a.sw, None, None, a.m, a.e, a.det); b.tb = tf
        for ph in (1, 2): s.web(b, ('sp', 32, 1., .625, .875, 8), y0 + thru.tb, y1, thru, ph)
    def pack(s, a, K, zb, thru=None):
        """a wide flange laid under a shallower beam to reach the lower plate, bolted to it (or welded: 862A's 10WF60)"""
        d, tf, tw, h = K['d'] * IN, K['tf'] * IN, K['tw'] * IN, K['bf'] / 2 * IN; up = K.get('up'); L = K.get('L', (up[0] // 2 - 1) * up[2] + 3.5 if up else 0) * IN + (.8 if up and 'L' not in K else 0); y = min(a.B, zb + d); a.hf, sw = tf, a.sw; P = a.strip(sw, sw + L, -h, h)
        for it in s.W.hits(P, zb, a.B):
            if it[3] == 'bolt': continue
            n, c = max(edges(it[0]), key=lambda e: min(e[0][0] * x + e[0][1] * z for x, z in a.strip(sw + L - .1, sw + L, -.05, .05)) - e[1]); P = clip(P, n, c + .5 * IN)
        qs = []
        if up:
            n, d_, p = up; Q = meet_(P, a.bot); hh, nh = HEX[d_][1] * IN, (HEX[d_][2] + .3) * IN; b_ = a.bf; a.bf = min(a.bf, 2 * h); qs = s.rows(a, Q, n, d_, p, (y - tf - nh, y - tf), (a.B + a.tb, a.B + a.tb + hh)); a.bf = b_
            if qs and 'L' not in K: L = max(q[0] for q in qs) + 1.75 * IN - sw; P = clip(P, (-a.u[0], -a.u[1]), -(a.wp[0] * a.u[0] + a.wp[1] * a.u[1] + sw + L))
        s.flat(P, zb, zb + tf, 'pack', f'{a.no}: the packing piece {K["nm"]} under it'); s.flat(P, y - tf, y, 'pack', f'{a.no}: the packing piece {K["nm"]} under it'); s.flat(a.strip(sw, sw + L, -tw / 2, tw / 2), zb + tf, y - tf, 'pack', f'{a.no}: the packing piece {K["nm"]} under it'); a.hp = P
        if K.get('sp') and thru:                                                                    # 862A, section a-a: its web spliced below the 18WF's (4 - 1 1/8" A490)
            b = Arm(a.no, a.wp, a.u, y, (y - zb, 2 * h, tf, tw), a.sw, None, None, a.m, a.e, a.det); b.tb = tf; b.st = a.st
            for ph in (2,): s.web(b, K['sp'], zb, y, thru, ph)
        if a.B - y > .03 * IN: s.flat(meet_(P, a.strip(sw, sw + L, -a.bf / 2, a.bf / 2)), y, a.B, 'filler', f'filler PL {(a.B - y) / IN:.2f}" over the packing piece')
        if up:
            for q in qs: P0 = a.at(*q); s.bolt((P0[0], a.B + a.tb, P0[1]), (0, -1, 0), (a.u[0], 0, a.u[1]), a.tb + a.B - y + tf, d_, f'{a.no} to its packing piece, {n} - {d_:g}"')
    def thrubolts(s, S, t, out, zt, zb, tt, tb, strap):
        N_ = S['thru']; n, d, p = N_; g = gage(t.bf / IN) * IN if t.bf < 9.5 * IN else 5.5 * IN; h, nh = HEX[d][1] * IN, (HEX[d][2] + .3) * IN; why = f'the through beam\'s flange, {n} - {d:g}" ea. flange'; tee = lambda P0: .503 * IN if s.tee and depth_in(s.tee, P0) > .8 * IN else 0.
        for i in (0, 1):
            if not out[i] or i == 1 and not S.get('thrub', True) or i == 0 and zt - t.T > 2 * IN: continue
            if i == 1 and isinstance(S.get('thrub'), tuple): n, d, p = S['thrub']; why = why.replace(f'{N_[0]} - ', f'{n} - ')
            for sd, k in ((1, n - n // 2), (-1, n // 2)):
                cs = []
                for P in out[i]:
                    ss = [q for q in [x * .03125 - 6 for x in range(385)] if depth_in(P, t.at(q, sd * g / 2)) >= edge(d) - .3 * IN]
                    if ss and (not cs or len(ss) > len(cs)): cs = ss
                if not cs: s.note('no line for the through beam\'s bolts'); continue
                pp = min(p * IN, (cs[-1] - cs[0]) / max(k - 1, 1)); c = (cs[0] + cs[-1]) / 2; y = zt + tt if i == 0 else zb - tb; th = tt + zt - t.T + t.tf if i == 0 else tb + t.B - zb + t.tf; z_ = (t.T - t.tf - nh, t.T - t.tf) if i == 0 else (t.B + t.tf, t.B + t.tf + nh); put = []
                for j in range(k):
                    q0 = c + (j - (k - 1) / 2) * pp; best = None
                    for f in sorted((x * .125 * IN for x in range(-40, 41)), key=abs):
                        q = q0 + f
                        if cs[0] - 1e-6 <= q <= cs[-1] + 1e-6 and all(abs(q - o) > 2.3 * d * IN for o in put) and s.room(t.at(q, sd * g / 2), *z_, d) and s.room(t.at(q, sd * g / 2), *((y, y + h) if i == 0 else (y - tee(t.at(q, sd * g / 2)) - h, y - tee(t.at(q, sd * g / 2)))), d): best = q; break
                    if best is None: s.note(f'a bolt of the through beam ({"top" if i == 0 else "bottom"}) has no room'); continue
                    put.append(best); P0 = t.at(best, sd * g / 2); e_ = tee(P0) if i == 1 else 0; s.bolt((P0[0], y - e_, P0[1]), (0, -1 if i == 0 else 1, 0), (t.u[0], 0, t.u[1]), th + e_, d, why)
    def ties(s, S, col, out, zt, zb, tt, tb):
        """the ties: upright plates on the column's sides, half over and half under the gusset's edge"""
        w, t, L, o = S['ties'][:4]; w, t, L, o = w * IN, t * IN, L * IN, o * IN; r = F.colrect(col); c = col[0]
        o0 = o
        for i, (y0, y1) in enumerate(((zt, zt + tt), (zb - tb, zb))):
            if i == 0 and S.get('tieb') or not out[i]: continue
            for sd in (0, 1):
              for o in [o0 - k * .25 * IN for k in range(int(o0 / IN * 4) - 6)]:
                if c in '13': f = r[3] if c == '1' else r[1]; q = 1 if c == '1' else -1; x = (r[0] - t, r[0]) if sd == 0 else (r[2], r[2] + t); P = F.box4(x[0], min(f + q * o, f + q * (o - L)), x[1], max(f + q * o, f + q * (o - L)))
                else: f = r[0] if c == '2' else r[2]; q = -1 if c == '2' else 1; z = (r[1] - t, r[1]) if sd == 0 else (r[3], r[3] + t); P = F.box4(min(f + q * o, f + q * (o - L)), z[0], max(f + q * o, f + q * (o - L)), z[1])
                if i == 1 and L - o > 11.4 * IN: k = f - q * 11.4 * IN; P = clip(P, *(((0., float(q)), q * k) if c in '13' else ((float(q), 0.), q * k)))      # (867A: C.P. to the spandrel's web)
                m = (y0 + y1) / 2; over = any(apart(P, g) < -1e-4 for g in out[i])
                if any(it[3] == 'bolt' for it in s.W.hits(P, m - w / 2, m + w / 2)): continue
                for a, b in (((m - w / 2, y0), (y1, m + w / 2)) if over else ((m - w / 2, m + w / 2),)):
                    if b - a < .3 * IN: continue
                    h = [it for it in s.W.hits(P, a, b) if it[3] != 'bolt']
                    if h: s.n['ties left out'] += 1; continue
                    s.flat(P, a, b, 'tie', f'tie PL {S["ties"][0]:g} x {S["ties"][1]:g} x {L * 12:g}"' + (', notched for the gusset' if over else ''))
                break

    # ------------------------------------------------------------ ledges on the exterior columns (843A, 850A, 851, 870A)
    def core_thru(s, wp):
        """the core's own member that runs through a point"""
        best = None
        for o in s.J['members']:
            if o.get('kind') in ('box', 'chan'): continue
            L = math.dist(o['a'], o['b']); u = ((o['b'][0] - o['a'][0]) / L, (o['b'][1] - o['a'][1]) / L); x, z = wp[0] - o['a'][0], wp[1] - o['a'][1]; t = x * u[0] + z * u[1]; q = abs(-x * u[1] + z * u[0])
            if q < .15 and .3 < t < L - .3 and (not best or q < best[0]): best = (q, o, u)
        if not best: return None
        _, o, u = best; sh = s.J['shapes'][o['shape']]; d, bf, tf, tw = (sh[k] * IN for k in ('d', 'bf', 'tf', 'tw')); th = Arm(o['no'], wp, u, o['top'], (d, bf, tf, tw), 0, None, None, o); th.tb = tf; th.shape = o['shape']; return th
    def core_nodes(s, nodes):
        """the core's square members at the nodes of its plan bracing join them; 800B's nodes have no diagonal and are made here"""
        ends = [(o, e, o['sched'][k]) for o in s.J['members'] if o.get('sched') and not o.get('kind') for e, k in (('a', 'left'), ('b', 'right'))]; n = 0
        for o, e, det in ends:
            if det != '800B': continue
            A = o[e]; th = s.core_thru(A); wp = (th.m['a'][0], A[1]) if th and abs(th.u[0]) < .5 else (A[0], th.m['a'][1]); q = next((q for q in nodes if q[0] == det and math.dist(q[1], wp) < .1), None)
            if not q: q = (det, wp, []); nodes.append(q)
            q[2].append(s.core_arm(o, e, det, wp))
        for det, wp, as_ in nodes:
            if det[:3] not in ('801', '802', '803', '804', '805', '806'): continue
            for o, e, dd in ends:
                L = math.dist(o['a'], o['b']); u = ((o['b'][0] - o['a'][0]) / L, (o['b'][1] - o['a'][1]) / L); x, z = wp[0] - o[e][0], wp[1] - o[e][1]
                if math.hypot(x, z) < .5 and abs(-x * u[1] + z * u[0]) < .25 and not (det == '803D') and (dd == det or dd[:1] == '8'): as_.append(s.core_arm(o, e, det, wp)); n += 1
        return n
    def corner(s, code, a, col):
        s.code, s.wp = code, a.wp; s.src = f'Book 6 6-AB5-68 (detail {code} at {col})'; s.web(a, ('tab', 5, .75, .5, 1), a.B, a.T, None)
    def ledge(s, code, a, col, S, all_):
        s.code, s.wp = code, a.wp; s.src = f'Book 6 6-AB5-{S["sheet"]} (detail {code} at {col})'; s.n['nodes'] += 1; r = F.colrect(col); c = col[0]; tP, wP, tQ, wQ = (q and q * IN for q in S['pl']); ax = 0 if c in '13' else 1
        face = {'1': r[3], '3': r[1], '2': r[0], '4': r[2]}[c]; q = 1 if c in '14' else -1; reach = S['reach'] * IN; out_ = F.cols[col][1 - ax] + q * reach; mid = a.at((face - a.wp[1 - ax]) / a.u[1 - ax] + .2)[ax]; cc = F.cols[col][ax]
        def bar(w, m): lo, hi = m - w / 2, m + w / 2; return F.box4(lo, min(face, out_), hi, max(face, out_)) if ax == 0 else F.box4(min(face, out_), lo, max(face, out_), hi)
        full = r[2] - r[0] if ax == 0 else r[3] - r[1]
        cP, cQ = mid if wP else cc, cc if not wQ or wQ >= full else mid
        if len(all_) > 1:                                                                          # 843A: the top one the column's width, the bottom one run on past it under the slanting beam
            far = max((b_.at((face - b_.wp[1 - ax]) / b_.u[1 - ax] + .2)[ax] - cc for b_ in all_), key=abs); cP = cc + math.copysign((full - wP) / 2 + 2 * IN, far); cQ = cc + math.copysign((wQ - full) / 2, far)
        if a is all_[0]: s.flat(bar(wP or full, cP), a.T - tP, a.T, 'ledge', f'the top ledge, PL {tP / IN:g}" welded to the column'); s.flat(bar(wQ or full, cQ), a.B, a.B + tQ, 'ledge', f'the bottom ledge, PL {tQ / IN:g}" welded to the column')
        s.web(a, S['web'], a.B + tQ, a.T - tP, None)
        if S.get('strap'):
            t, w, n, d = S['strap']; t, w = t * IN, w * IN; E_ = edge(d); g = (3.5 if w > 7 * IN else 2.75) * IN
            for i, (y0, y1) in enumerate(((a.T, a.T + t), (a.B - t, a.B))):
                P = s.cutto(a.strip(-1.5, a.sw + 2 * E_ + .5 * IN, -w / 2, w / 2), y0, y1, a.at(a.sw)); s.flat(P, y0, y1, 'strap', f'splice PL {t / IN:g}" over the ledge and the flange')
                for sd in (1, -1):
                    st = a.sw + E_
                    while depth_in(a.top if i == 0 else a.bot, a.at(st, sd * g / 2)) < edge(d) - .3 * IN and st < a.sw + 1: st += .0625 * IN
                    L_ = bar(wP or full, cP) if i == 0 else bar(wQ or full, cQ); si = a.sw - .5 * IN
                    while si > 0 and min(depth_in(L_, a.at(si, sd * g / 2)), depth_in(P, a.at(si, sd * g / 2))) < 1.1 * IN: si -= .0625 * IN
                    for x, th in ((st, a.tf if i == 0 else a.tb), (si, tP if i == 0 else tQ)):
                        if x <= 0: s.note('no room on the ledge'); continue
                        P0 = a.at(x, sd * g / 2); s.bolt((P0[0], y1 if i == 0 else y0, P0[1]), (0, -1 if i == 0 else 1, 0), (a.u[0], 0, a.u[1]), t + th, d, f'strap, {n} - {d:g}" ea. flange')
        if S.get('ties'):
            out = [[bar(wP or full, cP)], [bar(wQ or full, cQ)]]; s.ties(S, col, out, a.T - tP, a.B + tQ, tP, tQ)

LEDGE = {  # (top t, width | None: the column's), (bottom t, width), reach from the column's centre, web, strap (t, w, n, d), ties
    '843A': dict(sheet='41', pl=(.5, 26, .5, 39), reach=18.5, web=('sp', 8, .75, .3125, .3125, 4), strap=(.5, 7.5, 4, .875)),
    '850A': dict(sheet='48', pl=(.5, 10, .5, None), reach=15.25, web=('tab', 3, .75, .375, 1, 'in'), strap=(.5, 7.5, 4, .75), ties=(3, .5, 10, 5), tieb=True),
    '851A': dict(sheet='49', pl=(.625, 12, 1., None), reach=18.5, web=('sp', 10, 1., .375, .625, 5), ties=(3, .625, 12, 5), tieb=True), '851E': dict(sheet='49', pl=(.5, 12, .75, None), reach=18.5, web=('sp', 10, .875, .375, .5, 5), ties=(3, .625, 12, 5), tieb=True),
    '870A': dict(sheet='68', pl=(.5, 12, .5, 32), reach=18.5, web=('tab', 6, 1., .5, 1, 'in')),
}
LEDGE['851C'] = LEDGE['851D'] = LEDGE['851A']; LEDGE['851B'] = dict(LEDGE['851A'], web=('sp', 10, .875, .375, .625, 5)); LEDGE['851F'] = LEDGE['851E']

AFTER = ('879A', '881A', '884A', '885A', '886A', '807B', '8AB86')                                      # laid after the nodes, by f2_edge and f2_wall
def sides(s=None):
    """each member's details by end: Book 5's left and right are the other way round where that agrees with what the other ends at its nodes ask for"""
    lr = [{'a': B5[m['no']]['left'], 'b': B5[m['no']]['right']} for m in F.M]
    def score(i, e, det): return sum(lr[j][f] == det for j, k in enumerate(F.M) if j != i for f in 'ab' if math.dist(k[f], F.M[i][e]) < .75)
    for _ in range(2):
        for i, m in enumerate(F.M):
            a, b = lr[i]['a'], lr[i]['b']
            if a != b and score(i, 'a', b) + score(i, 'b', a) > score(i, 'a', a) + score(i, 'b', b): lr[i] = {'a': b, 'b': a}
    for i, m in enumerate(F.M):                                                                    # (the girders alone at their nodes: 842A / B is their seat at the wall, 879A at 508, 886A at the core)
        for d, e in (('842A', 'a'), ('842B', 'a'), ('886A', 'b')):
            if m['no'] in (7060, 7054, 7180, 7099, 7019, 7035, 7167) and d in lr[i].values() and lr[i][e] != d: lr[i] = {'a': lr[i]['b'], 'b': lr[i]['a']}
    for i, m in enumerate(F.M):
        if (m.get('pr') == 3 or m.get('diag')) and lr[i]['b'][:3] in ('839', '840', '841', '842'): lr[i] = {'a': lr[i]['b'], 'b': lr[i]['a']}
    return lr
def setback(J):
    """an end whose web is spliced on a stiffener stands far enough off for the stiffener to hold its bolts"""
    s = Joints(J); lr = sides(); n = 0
    for i, m in enumerate(F.M):
        for e in 'ab':
            t_ = f2_balcony.back(m, e, lr[i][e]) if m.get('pr') == 3 else 0
            if t_:
                m['d' + e] += t_; u = m['u'] if e == 'a' else (-m['u'][0], -m['u'][1]); m['k' + e] = [(n_, c_ + t_, *q) for n_, c_, *q in m['k' + e]]
            S = J8.get(lr[i][e])
            if not S: continue
            a = s.arm(m, e, lr[i][e]); s.wp = a.wp; s.code = lr[i][e]; k_ = next((k for k in S['arms'] if a.is_(k[0])), (0, 0, None, {})); w = k_[2]
            if k_[3].get('at') and m['d' + e] < k_[3]['at'] * IN: m['d' + e] = k_[3]['at'] * IN; continue
            if not w or w[0] != 'sp': continue
            c = w[1] // 2 // w[5]; E_ = min(edge(w[2]), 1.5 * IN); y = a.T - a.d / 2; sw = a.sw
            def ok():
                a.sw = sw + k / 8 * IN; end = a.sw - .5 * IN; xs = [end - E_ - j * 2.4 * IN for j in range(c)]; P = s.stiff(a, w, y - .2, y + .2); q = [(x - a.wp[0]) * a.u[0] + (z - a.wp[1]) * a.u[1] for x, z in P]
                if len(q) < 3 or area(P) < 1e-3: return False
                back = min(q); near = max(v for v in q if v < back + 1.2 * w[4] * IN + .05); return near <= xs[-1] - 1.2 * IN and s.headroom(a, xs, w, y)
            for k in range(65):
                if ok(): break
            else: s.log.append(f'{a.no}: no set-back found at {lr[i][e]}'); continue
            if k: m['d' + e] += k / 8 * IN; n += 1
    return [f'{n} ends stand further off for their web splices']
def add(J):
    s = Joints(J); s.FL = 2; used = set(); arms = []
    lr = sides(s)
    for i, m in enumerate(F.M):
        for e in 'ab': arms.append(s.arm(m, e, lr[i][e]))
    from place import CORE_P
    nodes = []                                                                                      # ends of one detail at one work point
    for a in arms:
        for q in nodes:
            if q[0] == a.det and math.dist(q[1], a.wp) < .75: q[2].append(a); break
        else: nodes.append((a.det, a.wp, [a]))
    for q in nodes:                                                                                 # a cantilever's two ends take in whatever meets there: its own detail governs
        c_ = next((a for a in q[2] if a.m.get('pr') == 3), None)
        if not c_: continue
        for o in nodes:
            if o is not q and math.dist(o[1], q[1]) < .75 and any(a.m.get('diag') or a.m.get('pr') == 2 for a in o[2]):
                k_ = [a for a in o[2] if a.m.get('diag') or a.m.get('pr') == 2]; q[2].extend(k_); o[2][:] = [a for a in o[2] if a not in k_]
                if o[0] != q[0]: s.log.append(f'{c_.no} at ({q[1][0]:.1f}, {q[1][1]:.1f}): {q[0]} governs {[(a.no, a.det) for a in k_]}')
    nodes = [q for q in nodes if q[2]]
    core = s.core_nodes(nodes); todo = defaultdict(int)
    for det, wp, as_ in nodes:
        col = next((c for a in as_ for c in [a.m.get('c' + a.e)] if c and c in F.cols), None)
        if det in LEDGE and col:
            for a in as_: s.ledge(det, a, col, LEDGE[det], as_) if det != '870A' or a.shape == '24WF110' else s.corner(det, a, col)
            continue
        if det in AFTER: continue
        if det[:3] == '842' and col: f2_wall.seat(s, det, wp, as_, col); continue
        if det in f2_balcony.HAUNCH and col: f2_balcony.wall(s, det, wp, as_, col); continue
        if det not in J8 and det not in f2_balcony.END: todo[det] += len(as_); continue
        th = None
        if not col:                                                                                 # the beam that runs through: the deepest whose line passes the point
            c = []
            for m in F.M:
                x, z = wp[0] - m['a'][0], wp[1] - m['a'][1]; t = x * m['u'][0] + z * m['u'][1]; q = abs(-x * m['u'][1] + z * m['u'][0])
                if q < .35 and .4 < t < m['L'] - .4: c.append((m, t))
            if not c: th = s.core_thru(wp)
            if c:
                m, t = max(c, key=lambda c: s.depth(c[0])); P = F.prof(m); at = lambda k: next(p for p in P if p[6] == k and p[0] < t < p[1]); tf, bf, web = at('tf'), next(p for p in P if p[6] in ('bf', 'pl', 'sl') and p[0] < t < p[1]), at('web')
                th = Arm(m['no'], (m['a'][0] + m['u'][0] * t, m['a'][1] + m['u'][1] * t), m['u'], tf[5], (tf[5] - bf[4], min(tf[3], bf[3]) * 2, tf[5] - tf[4], web[3] * 2), 0, None, None, m); th.tb = bf[5] - bf[4]; th.shape = m['shape']
        if det in f2_balcony.END: f2_balcony.end(s, det, wp, as_, None if any(a.m.get('pr') == 2 for a in as_) else th); continue
        s.node(det, wp, as_, th, col)
    f2_edge.core_edges(s, nodes); f2_core.core(s, nodes); f2_core.truss(s); f2_wall.bracing(s, arms); f2_core.shear(s); s.webbolts(); n0 = 0
    for r in J['stud_rows']:                                                                        # no stud where a plate or a bolt's head stands
        q = [p for p in r['pts'] if not s.W.hits(F.box4(p[0] - .7 * IN, p[1] - .7 * IN, p[0] + .7 * IN, p[1] + .7 * IN), r['top'] + .1 * IN, r['top'] + 3 * IN)]; n0 += len(r['pts']) - len(q); r['pts'] = q
    outer_studs(s)
    J['notes'].append(f'{n0} of the core beams\' studs left out at the joints\' plates'); print('   ', J['notes'][-1])
    for k, v in sorted(s.n.items()): print('   ', k, v)
    print('   not yet:', dict(todo)); [print('   ', t) for t in s.log]
    J['notes'] += s.log
def outer_studs(s):
    """Book 5's studs on the outer beams: 5-AB1's count, 5-AB3-2 (one row on a flange 9" wide or less, two at its quarters on a wider one), 5-AB3-3 placement A (evenly between the connections)"""
    from f2_book5 import R
    n = lost = nb = 0
    for m in F.M:
        k = (R.get(m['no']) or {}).get('studs')
        if not k: continue
        P = [p for p in F.prof(m) if p[6] == 'tf']; L, u = F.unit(m); v = (-u[1], u[0]); s0, s1 = m['da'], L - m['db']; d, h = R[m['no']]['stud']
        def at(t): return next((p for p in P if p[0] - 1e-6 <= t <= p[1] + 1e-6), None)
        def ok(t, r):
            p = at(t)
            if not p: return None
            x, z = m['a'][0] + u[0] * t + v[0] * r, m['a'][1] + u[1] * t + v[1] * r; return None if s.W.hits(F.box4(x - .7 * IN, z - .7 * IN, x + .7 * IN, z + .7 * IN), p[5] + .1 * IN, p[5] + h * IN) else (round(x, 4), round(z, 4), p[5])
        bf = at((s0 + s1) / 2)[3] * 2; two = bf > 9.01 * IN; rows = (bf / 4, -bf / 4) if two else (0.,); q = [s0 + 1.5 * IN + i * IN for i in range(int((s1 - s0) * 12) - 2)]; q = [t for t in q if all(ok(t, r) for r in rows)]
        if not q: continue
        c = -(-k // len(rows)); pts = [ok(q[0] + (q[-1] - q[0]) * (i + (.5 if c == 1 else 0)) / max(c - 1, 1), r) for i in range(c) for r in rows][:k]; good = [p for p in pts if p]; lost += k - len(good); n += len(good); nb += 1
        for top in sorted({p[2] for p in good}): s.J['stud_rows'].append(dict(top=round(top, 5), d=d, h=h, pts=[[p[0], p[1]] for p in good if p[2] == top], src=f'{m["no"]} ({m["shape"]}): Book 5 5-AB1 studs {k} - 3/4" x {h}" on the top flange; 5-AB3-2: {"two rows at a quarter of the flange" if two else "one row"}; 5-AB3-3 placement A (evenly between the connections)'))
    s.J['notes'].append(f'Book 5 studs on the outer beams: {n} on {nb} beams, {lost} left out where a plate or a bolt stands'); print('   ', s.J['notes'][-1])
def _depth(s, m): P = F.prof(m); return max(p[5] for p in P) - min(p[4] for p in P)
Joints.depth = _depth
