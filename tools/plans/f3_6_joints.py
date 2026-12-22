"""Tower A, Floors 3 - 6: the joints of Book 6 that Floor 2 has under another letter or not at all (v2.11.2): called by f3_6_framing.py after the members and the trusses.
f2_joints.py's grammar makes the plan bracing's nodes (6-AB1-306 - 313, details 800A - 807A) and those at the columns (208F, 287G); f2_core.py's frame (Fr) the rest: the 16 x 8 girders (378A - 380A,
814A - 817A, 889A), the channels (375A, 376A), 504 / 505's tie (377A), the lines past the columns (205H, 307F, 335E), the 16 x 4 boxes (294B, 282C, 337B), the edge's boxes and channels
(382A - 383A, 789 - 799), and the trusses' brackets (810 - 813, 812B - E).  Read: docs/readings/f3_6_framing.md."""
import math
from collections import defaultdict
import f2_outer as F
import f2_joints as FJ, f2_core as FC, f2_trusses, f3_6_edge, f3_6_core
from f2_outer import IN, SH, apart, clip, box4
from f2_joints import J8, A9, Arm, Joints, hull, minus, area
from f2_core import Fr, shape, plates
from f2_edge import member
from place import CB, CORE_P
from connections import gage

N1 = '6-AB1'
W4 = ('L', 4, .75, .375, 11.5); W3 = ('L', 3, .75, .3125, 7.5)
J8.update({
    '800A': dict(book=N1, sheet='306', t=1.125, b=1.125, w=9.5, arms=[('*', (12, A9, 3.), W4, {})]),
    '801A': dict(book=N1, sheet='307', t=1.375, b=1.375, thru=(10, .875, 3.), thrub=False, arms=[((1945, 1950), (8, 1., 3.), W4, {}), ('sq', (12, A9, 3.), W4, {}), ((1948, 1953), (10, 1., 3.), None, {}), ('*', (4, .75, 3.), None, {})]),
    '802A': dict(book=N1, sheet='308', t=1.375, b=1.375, thru=(10, .875, 3.), thrub=False, arms=[((1941, 1980), (12, A9, 3.), W4, {}), ('sq', None, W4, {}), ((1957, 1961), (12, A9, 3.), None, {}), ('*', (4, .75, 3.), None, {})]),
    '803A': dict(book=N1, sheet='309.1', t=.5, b=.5, thru=(8, .75, 6.), arms=[('sq', None, W3, {}), ('*', (4, .75, 3.), None, {})]),
    '803B': dict(book=N1, sheet='309', t=.75, b=.75, thru=(16, 1., 3.), arms=[('sq', (6, .75, 4.5), ('L', 4, .75, .3125, 11.5, dict(leg=5)), {}), ('*', (10, 1., 3.), None, {})]),
    '804A': dict(book=N1, sheet='310', t=.625, b=.625, thru=(10, .875, 3.), arms=[('sq', (10, .875, 3.), ('L', 3, .75, .3125, 8.5), {}), ('*', (10, 1., 3.), None, {})]),
    '804C': dict(book=N1, sheet='310.2', t=.875, b=.875, thru=(10, 1., 3.), thrub=False, arms=[('sq', (10, A9, 3.), W3, {}), ('*', (12, A9, 3.), None, {})]),
    '805A': dict(book=N1, sheet='311', t=.375, b=.375, thru=(6, .75, 3.5), arms=[(1991, None, W4, {}), ('sq', (6, .75, 5.), W4, {}), ('*', (4, .75, 3.), None, {})]),
    '806A': dict(book=N1, sheet='312', t=.5, b=.5, thru=(4, .75, 3.), arms=[(2923, (4, 1., 3.), None, {}), ('sq', (6, .75, 3.), ('sp', 8, .75, .3125, .3125, 4), {}), ('*', (2, .75, 3.), None, {})]),
    '806B': dict(book=N1, sheet='312.1', t=.5, b=.5, arms=[(2923, (4, 1., 3.), None, {}), ('*', (4, 1., 3.), ('sp', 8, .75, .3125, .3125, 4), {})]),
})
NODE = {k for k in J8 if k[:2] == '80' and k[-1] in 'AB' and J8[k].get('book') == N1 and k not in ('800B', '801B', '802B', '804B', '805B')}


def find(s, no, x=None, z=None):
    """the member of a number nearest a point"""
    c = [o for o in s.J['members'] if o['no'] == no]
    return min(c, key=lambda o: (abs((o['a'][0] + o['b'][0]) / 2 - x) if x is not None else 0) + (abs((o['a'][1] + o['b'][1]) / 2 - z) if z is not None else 0))
def det(m, e): return (m.get('sched') or {}).get('left' if e == 'a' else 'right')
def line(s, z, x=0.): return next(o for o in s.J['members'] if o['shape'] == '16WF50' and abs(o['a'][1] - z) < .1 and abs(o['b'][1] - z) < .1 and min(o['a'][0], o['b'][0]) - .1 <= x <= max(o['a'][0], o['b'][0]) + .1)
Z6, Z9 = -23.5417, 23.5417


def tubes(J):
    """803B: the 6 x 4 tube on the girder's other side ends on PL 7 x 3/8 x 0'-9 1/2", its two bolts a side the angles' too: in place of Book 5's 451"""
    FJ.TUBES.clear()
    for m in J['members']:
        if m['no'] != 66: continue
        for e, k in (('a', 'left'), ('b', 'right')):
            if m['ends'][e].get('id') not in (1949, 1942): continue
            p, sg = tuple(m[e]), 1 if e == 'a' else -1; w = f'66 (BX6x4) {k} end'; far = lambda q: abs(q - p[0]) > 1.
            J['conn_parts'] = [q for q in J['conn_parts'] if not q['src'].startswith(w) or far(q['lo'][0])]; J['bolts'] = [q for q in J['bolts'] if not q['src'].startswith(w) or far(q['c0'])]
            m[e][0] = round(p[0] + sg * .375 * IN, 5); FJ.TUBES.append((p, sg, m['top'] - 3 * IN))


def nodes(s):
    """the plan bracing's nodes: the diagonals' ends, the core's beams that come to the same point"""
    out = []; T = F.TYP
    ends = [(o, e, det(o, e)) for o in s.J['members'] if o.get('sched') and not o.get('kind') for e in 'ab']
    for m in F.M:
        for e, k in (('a', 'left'), ('b', 'right')):
            r = F.B5[m['no']]; other = {'a': 'b', 'b': 'a'}[e]
            a = s.arm(m, e, s.lr[m['no']][e])
            for q in out:
                if math.dist(q[1], a.wp) < .75: q[2].append(a); break
            else: out.append([a.det, a.wp, [a]])
    for o, e, d in ends:
        if d not in NODE or d == '807A': continue
        A = o[e]; q = next((q for q in out if math.dist(q[1], A) < .6), None)
        if not q:
            th = s.core_thru(A); wp = (th.m['a'][0], A[1]) if th and abs(th.u[0]) < .5 else (A[0], th.m['a'][1]); q = [d, wp, []]; out.append(q)
        if not any(a.no == o['no'] and a.u[0] * (o['b' if e == 'a' else 'a'][0] - A[0]) + a.u[1] * (o['b' if e == 'a' else 'a'][1] - A[1]) > 0 for a in q[2]): q[2].append(s.core_arm(o, e, d, q[1]))
    for q in out:                                                                                   # a square beam that meets the node by its web alone, under its own detail (1958, 1960: 802A; 2923: 235B)
        d, wp, as_ = q
        if d in ('806A', '806B'):
            o = next(o for o in s.J['members'] if o['no'] == 2923 and abs(o['a'][0] - wp[0]) < .6); as_.append(s.core_arm(o, min('ab', key=lambda k: math.dist(o[k], wp)), d, wp))
        if d == '807A': o = find(s, 1734); as_.append(s.core_arm(o, min('ab', key=lambda k: math.dist(o[k], wp)), d, wp))
    return out


def bracing(s):
    n = 0
    for d, wp, as_ in nodes(s):
        th = s.core_thru(wp)
        if d == '807A': face807(s, wp, as_, th); continue
        if d in ('806A', '806B'): f3_6_core.node806(s, d, wp, as_, th); n += 1; continue
        s.node(d, wp, as_, th, None); n += 1
    s.J['notes'].append(f'{n + 1} nodes of the core\'s plan bracing (800A - 807A)')


def face807(s, wp, as_, th):
    """807A: 1731 along 705's face between two shelves, 1734 and the two diagonals (1737: 2 bolts, 1736: 4)"""
    k = CB['705']; x0, z0, z1 = k['x'] - k['sx'] / 2, k['z'] - k['sz'] / 2, k['z'] + k['sz'] / 2
    s.node('807A', wp, as_, th, None, dict(book=N1, sheet='313', t=.5, b=.5, thru=(10, .75, 4.4), arms=[('sq', (2, .75, 3.), ('L', 3, .75, .3125, 8.5), {}), (1737, (2, .75, 3.), None, {}), ('*', (4, .75, 3.), None, {})], extra=[(x0, z0), (x0, z1)]))
    s.src = 'Book 6 6-AB1-313 (detail 807A at 705)'; y = th.B - .5 * IN
    for z in (k['z'] - 11.5 * IN, k['z'] + 11.5 * IN): s.flat(box4(x0 - 9 * IN, z - .3125 * IN, x0, z + .3125 * IN), y - 14 * IN, y, 'stiffener', 'PL 9 x 5/8 x 1\'-2" under the lower shelf')


# ---------------------------------------------------------------------------------------------------------------- at the columns
def low(s, nm, p, T): return min(it[1] for it in s.W.near([(p[0] - .5, p[1] - .5), (p[0] + .5, p[1] - .5), (p[0] + .5, p[1] + .5), (p[0] - .5, p[1] + .5)], T - 3, T) if it[3] == nm)
def row800(s, T):
    """802 - 806: 287G, the beam to the column with the 800 line's two beside it; 704: 208F, 1734 with the two beams across"""
    line8 = [o for o in s.J['members'] if o['no'] in range(1968, 1974)]
    for no, col in ((1974, '802'), (1975, '803'), (1976, '804'), (1977, '805'), (1978, '806')):
        m = find(s, no); c = CB[col]; e = min('ab', key=lambda k: abs(m[k][1] - c['z'])); zf = c['z'] + c['sz'] / 2; X = m[e][0]; wp = (X, line8[0]['a'][1]); hw = c['sx'] / 2; h = min(hw, 8 * IN)
        as_ = [s.core_arm(o, k, '287G', wp) for o in line8 for k in 'ab' if abs(o[k][0] - X) < .3]
        s.node('287G', wp, as_, s.core_thru(wp), None, dict(book=N1, sheet='94.2, 94.3', t=.75, b=.75, thru=(6, .75, 3.), arms=[('*', (4, A9, 3.), ('L', 3, 1., .3125, 8.5), {})], extra=[(max(X - h, c['x'] - hw), zf), (min(X + h, c['x'] + hw), zf)]))
        s.src = f'Book 6 6-AB1-94.2, 94.3 (detail 287G at {col})'; b = low(s, '287G gusset', wp, T)
        s.flat(box4(X - .375 * IN, zf - 1.5 * IN if abs(X - c['x']) < plates(col)[2] / 2 * IN - .5 * IN else zf, X + .375 * IN, zf + 6 * IN), b - 14 * IN, b, 'stiffener', 'PL P 6 x 3/4 (A 1\'-2") under PL Q')
    m = find(s, 1734); c = CB['704']; no = next(o['no'] for o in s.J['members'] if o['no'] in (1732, 2959, 3062)); n_ = find(s, no); s_ = find(s, 1733); wp = (n_['a'][0], m['a'][1]); e = min('ab', key=lambda k: abs(m[k][0] - c['x'])); xf = m[e][0]; h = c['sz'] / 2
    s.node('208F', wp, [s.core_arm(o, min('ab', key=lambda k: math.dist(o[k], wp)), '208F', wp) for o in (n_, s_)], s.core_thru(wp), None, dict(book=N1, sheet='13.1, 13.2', t=.5, b=.5, thru=(6, .75, 3.), arms=[('*', (6, .75, 3.), ('L', 3, .75, .3125, 8.5), {})], extra=[(xf, c['z'] - h), (xf, c['z'] + h)]))
    s.src = 'Book 6 6-AB1-13.1, 13.2 (detail 208F at 704)'; b = low(s, '208F gusset', wp, T); xf = max(xf, c['x'] + c['sx'] / 2); s.flat(box4(xf, wp[1] - .25 * IN, xf + 6 * IN, wp[1] + .25 * IN), b - 1., b, 'stiffener', 'PL P 6 x 1/2 x 1\'-0" under PL Q')


def add(J, FL):
    f3_6_core.names(J, FL); f3_6_core.before(J, FL); tubes(J); keep = FJ.tubes; FJ.tubes = lambda J: None
    try: s = Joints(J)
    finally: FJ.tubes = keep
    s.FL = FL; s.lr = {m['no']: q for m, q in zip(F.M, FJ.sides())}; T = F.TYP
    bracing(s); row800(s, T); f3_6_edge.add(s, FL, T); f3_6_core.core(s, FL, T)
    s.webbolts(); n0 = 0
    for r in J['stud_rows']:                                                                        # no stud where a plate or a bolt's head stands
        q = [p for p in r['pts'] if not s.W.hits(box4(p[0] - .7 * IN, p[1] - .7 * IN, p[0] + .7 * IN, p[1] + .7 * IN), r['top'] + .1 * IN, r['top'] + 3 * IN)]; n0 += len(r['pts']) - len(q); r['pts'] = q
    J['notes'].append(f'{n0} of the studs left out at the joints\' plates'); print('   ', J['notes'][-1])
    for k, v in sorted(s.n.items()): print('   ', k, v)
    [print('   ', t) for t in s.log]; J['notes'] += s.log
