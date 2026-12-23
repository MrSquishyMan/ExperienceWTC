"""Tower A, Floor 9: what stands at the exterior wall (v2.13.2), called by f9_joints.py: the floor beams' ends on Book 2's seats (152, 153, 155, 157, 158: 6-AB2-52, 54), the damping units B1 and B2 (Book D, D-AB3-1;
DA-1 - 3), the deck's shelves and the channels over the spandrel's splices (A, C, L, N, H, W, VV, TT: 6-AB3-7 - 11.1, 24), DD, the bridging's plates (X, Y, YY, Z: 6-AB3-33) and the hangers' heads (551: 6-AB2-197).
The seats themselves are the wall's (src/building/upper_wall.ts, data/tower_a/f9_seats.json).  a along the wall from the column's line, c inward from the reference line, inches."""
import json, math, os
import f2_outer as F, f7_wallends as W7, f7_walls as FW
from f2_outer import IN, clip
from f2_core import Fr, shape
from f7_shear import snip
from f7_walls import pt, W
from f7_8_common import wcol
from f7_8_joints import det, built, rows2
from place import ROOT
from connections import gage

EL = 414.; Y = lambda v: EL + v * IN; FACE = 7.875; UN = W7.UN
SEATS = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'f9_seats.json'), encoding='utf-8')); SEAT = {int(p) - 1 + i: d for p, q in SEATS['panels'].items() for i, d in enumerate(q)}
X = {'152': 12.875, '153': 12.875, '155': 12.875, '157': 12.875, '158': 10.875}      # (157: 6-AB2-54 writes 10 7/8"; the slots of its seat 93 are at 12 7/8", 2-AB2-34)
WALLS = {'152': '52', '153': '52', '155': '54', '157': '54', '158': '54'}

def before(J):
    """DD: the 12WF27's end back by its end plate and the shim"""
    for m in J['members']:
        for e in 'ab':
            if det(m, e) == 'DD': q = 1 if m['b' if e == 'a' else 'a'][1] > m[e][1] else -1; m[e][1] = round(m[e][1] + q * .75 * IN, 5)
def wall_of(A): return max((1, 2, 3, 4), key=lambda w: {1: -A[1], 3: A[1], 2: A[0], 4: -A[0]}[w])
def frame(s, w, at, code, sheet, where): u, n = UN[w]; return Fr(s, pt(w, at, 0.), u, n, code, sheet, where)

def beamend(s, m, e, d):
    A = m[e]; w = wall_of(A); at = A[0] if w in (1, 3) else A[1]; k = min(range(1, 60), key=lambda k: abs(wcol(w * 100 + k) - at)); c = w * 100 + k; assert abs(wcol(c) - at) < .02, (m['no'], c, d); q = SEATS['details'][str(SEAT[c])]; low = d == '158'
    f = frame(s, w, at, d, f'6-AB2-{WALLS[d]}', f'column {c}, seat {SEAT[c]}'); D_, bf, tf, tw = shape(s, m); T = m['top']; cut = d in ('152', '153'); C = q['A'] if low else q['C']; ts = .625 if low else q['t']; B = T - (15 if cut else D_) * IN; tl = 1. if cut else tf; gap = (B - Y(-C)) / IN; g = 2.75 if cut else 1.75
    if gap > .03: f.flat(-(g + 1.5), g + 1.5, 9., FACE + (6 if low else 7), Y(-C), B, 'shim', 'the plate between the seat and the beam, its thickness as required')
    th = .75 if cut else .375; f.flat(-3, 3, FACE, FACE + 12, T, T + th * IN, 'plate', f'PL 6 x {"3/4" if cut else "3/8"} x 1\'-0" on the beam, C.P. to the spandrel, 5/16" welds')
    for q_ in (-1, 1): f.up(q_ * g, X[d], Y(-C - ts), .75, (ts + max(gap, 0) + tl) * IN, '2 - 3/4", hand tight (A307, or A325 loosened after the top plate is welded), in the seat\'s 7/8 x 1 slots', False)
    if cut:
        f.flat(-4.5, 4.5, 8.5, 9., B, T, 'endPL', 'PL 1/2" on the beam\'s end, C.P.')
        for q_ in (-1, 1): f.flat(*sorted((q_ * tw / 2, q_ * (tw / 2 + .3125))), 9., 29.5, B + tl * IN, T - tf * IN, 'webPL', 'PL 5/16" each side of the web, over the cut and the slotted plate\'s lap, C.P.')
    if low: return
    # the damping unit
    code = 'B1' if cut else 'B2'; s.code = code; s.src = f'Book D, D-AB1-3, D-AB3-1 detail {code} at column {c}; Book 6 6-AB2-{WALLS[d]} (detail {d})'; y = Y(-45.875); Bu = T - D_ * IN; wd = {'152': 16., '153': 18., '155': 18., '157': 22.}[d]; r0, z0 = 27.125, 2 - UN[w][0].index(1.) * 0
    ax = 0 if w in (2, 4) else 2; cv = [(min(abs(abs(p[k_][ax]) - W) for k_ in ('lo', 'hi')) / IN, p['hi'][1] - p['lo'][1]) for p in s.J['conn_parts'] if p['tag'] == f'beam:{m["no"]}:cover' and p['hi'][1] < T and abs((p['lo'][2 - ax] + p['hi'][2 - ax]) / 2 - at) < .1 and p['lo'][ax] * A[ax // 2] > 0]; cov = min(cv, default=(99., 0.))
    r1 = r0 + wd; P = [(r0, y - 2.25 * IN), (37.625, y - 2.25 * IN)]; x_ = min(r1, 1e9)
    if cov[0] <= r0: P += [(r1, Bu - cov[1]), (r0, Bu - cov[1])]
    elif cov[0] < r1:
        P += [(r1, Bu - cov[1]), (r0, Bu - cov[1])]; f.stand(.5625, .625, [(r0, Bu - cov[1]), (cov[0] - .1, Bu - cov[1]), (cov[0] - .1, Bu), (r0, Bu)], 'gusset', 'PL 5/8", up to the flange beside the cover plate')
    else: P += [(r1, Bu), (r0, Bu)]
    f.stand(.5625, .625, P, 'gusset', f'PL 5/8" under the beam, {int(wd // 12)}\'-{wd % 12:g}" wide at its flange, 1/4" off the beam\'s centre, slotted holes 1 3/8 x 1 1/4')
    f.stand(0., .5, [(12.875, y - 2 * IN), (36.875, y - 2 * IN), (36.875, y + 2 * IN), (12.875, y + 2 * IN)], 'damper', 'the damping unit type B (DA-2): the bar 4 x 1/2 x 2\'-0"')
    for q_ in (-1, 1):
        f.stand(q_ * .375, .25, [(12.875, y - 2 * IN), (25.875, y - 2 * IN), (25.875, y + 2 * IN), (12.875, y + 2 * IN)], 'damper', 'the damping unit (DA-1, 3): the flange of an ST4B6.5 bonded to the bar by a viscoelastic slab 0.05" x 4" x 10"')
        for a_, r_, r2 in ((.5, 12.875, 25.875), (.75, 8.875, 12.875)): f.flat(*sorted((q_ * a_, q_ * 4.)), r_, r2, Y(-46), Y(-45.77), 'damper', 'the damping unit (DA-1): the web of an ST4B6.5, on the wall\'s plate')
        f.up(q_ * 2.25, 10.625, Y(-46.375), 1., .605 * IN, 'the unit to the wall\'s plate, 2 - 1" A490', False)
    for c_ in (30., 34.75): f.side(-.25, c_, y, 1.25, 1.125, 'the unit to the beam\'s gusset, 2 - 1 1/4" A490', 'a', 1)

def ell(f, a0, a1, c0, y, why, L=3., t=.25, leg=2., at='c0'):
    f.flat(a0, a1, c0, c0 + L, y - t * IN, y, 'angle', why); f.flat(a0, a1, c0, c0 + t, y - leg * IN, y - t * IN, 'angle', why)

def shelves(s, V):
    """the deck's shelf L 3 x 2 x 1/4 (-9 1/4") on the spandrel, open where the beams, the trusses' notched plates and the channels stand; 18[42.7 round the splice's bolts midway between two columns, every third bay"""
    M = s.J['members']; y = Y(-9.25)
    for w in (1, 2, 3, 4):
        sg = 1 if wcol(w * 100 + 2) > wcol(w * 100 + 1) else -1; p = lambda v: sg * (v - wcol(w * 100 + 1)) * 12          # p: inches along the wall from its first column
        op = []
        for m in M:
            for e in 'ab':
                A = m[e]; o = m['b' if e == 'a' else 'a']; r = A[1] if w in (1, 3) else A[0]; at = A[0] if w in (1, 3) else A[1]; run = abs(o[1] - A[1]) if w in (1, 3) else abs(o[0] - A[0])
                if abs(abs(r) - W) > .9 or r * (1 if w in (2, 3) else -1) < 0 or run < 1: continue
                d_ = det(m, e); bf = shape(s, m)[1]
                if d_ in ('N', 'VV'): b = m.get('back', 1) * sg; q = p(at + m['back'] * bf / 2 * IN); lo, hi = ((1., 3.) if d_ == 'N' else (2., 4.)); op.append((q - (hi if b > 0 else lo), q + (lo if b > 0 else hi)))      # the channel's back on the column's line: the short side behind it
                else: h = max(4., bf / 2 + .5); op.append((p(at) - h, p(at) + h))
        op += [(p(wcol(int(c))) - 3.5, p(wcol(int(c))) + 3.5) for c, h in V.MARK.items() if int(c) == c and int(c) // 100 == w and h in ('H2', 'H20', 'H21')] + [(p(wcol(c)) - 3.5, p(wcol(c)) + 3.5) for c in {1: (104, 156), 3: (304, 356), 2: (), 4: ()}[w]]
        joints = [40. * (k - 1) + 20 for k in range(1, 59, 3)]
        for j in joints:
            f = frame(s, w, wcol(w * 100 + 1) + sg * j * IN, 'TT', '6-AB3-24', f'the spandrel\'s splice {round(j / 40 + .5):d} of wall {w}00'); why = '18[42.7 laid flat over the splice\'s bolts, 4 3/4" out, its web cut 15 3/8" x 2 3/4" round them, its top at (-9 1/4)'
            for a0, a1, c0 in ((-9, -7.6875, FACE), (7.6875, 9, FACE), (-7.6875, 7.6875, FACE + 2.75)): f.flat(a0, a1, c0, FACE + 4.75, y - .45 * IN, y, 'channel', why)
            for q in (-1, 1): f.flat(*sorted((q * 9, q * 8.375)), FACE, FACE + 4.75, y - 3.95 * IN, y - .45 * IN, 'channel', why)
        op += [(j - 9.5, j + 9.5) for j in joints]; op.sort(); at_ = -8. if w in (1, 3) else -8.5; end = 58 * 40 + (8. if w in (1, 3) else 8.5); segs = []
        for a, b in op:
            if a > at_ + 1.: segs.append((at_, a))
            at_ = max(at_, b)
        if end > at_ + 1.: segs.append((at_, end))
        for a, b in segs:
            k = round((a + b) / 80); f = frame(s, w, wcol(w * 100 + 1) + sg * (a + b) / 2 * IN, 'A', '6-AB3-7', f'near column {w * 100 + 1 + k}'); ell(f, -(b - a) / 2, (b - a) / 2, FACE, y, 'the deck\'s shelf L 3 x 2 x 1/4 on the spandrel, its top 9 1/4" under the floor line')
    # the chamfers (H) and the angle from them to x01's truss (W)
    r = math.sqrt(.5)
    for nm, (sx, sz) in dict(NW=(-1, -1), NE=(1, -1), SE=(1, 1), SW=(-1, 1)).items():
        f = Fr(s, (sx * W, sz * W), (-sx * r, sz * r), (-sx * r, -sz * r), 'H', '6-AB3-9', f'the {nm} chamfer'); yb, hc = (11., 12.5) if nm in ('NW', 'SE') else (8., 9.5); why = 'the deck\'s shelf L 3 x 2 x 1/4 (-9 1/4), '      # u toward the wall 100 / 300, n inward; corner 100 is the north-west one, 300 the south-east
        def L(a0, a1, c0, w_):
            for c_0, c_1, y0, y1 in ((c0, c0 + 3, y - .25 * IN, y), (c0, c0 + .25, y - 2 * IN, y - .25 * IN)): f.s.flat([f.p(a0, c_0), f.p(a1, c_0), f.p(a1, c_1), f.p(a0, c_1)], y0, y1, 'angle', why + w_)
        Q = lambda a0, a1, c0, c1, y0, y1, w_: f.s.flat([f.p(a0, c0), f.p(a1, c0), f.p(a1, c1), f.p(a0, c1)], y0, y1, 'angle', why + w_)
        for q in (-1, 1): L(*sorted((q * (yb + .1), q * 45.)), 57.25, 'on the chamfer\'s spandrel, from the column out')
        L(6.5, 21, 63.1, 'on column 2\'s cover plate and on past it, 6" to 1\'-9" from the truss\'s line'); Q(-hc - 3.01, -hc - .01, 62.4, 71.1, y - .25 * IN, y, 'on the edge of column 2\'s cover plate, 8" past it'); Q(-hc - .26, -hc - .01, 62.4, 71.1, y - 2 * IN, y - .25 * IN, 'on the edge of column 2\'s cover plate, 8" past it')
        s.code = 'W'; s.src = f'Book 6 6-AB3-11.1 (detail W at the {nm} corner)'; P = lambda p, q: (sx * (W - p * IN), sz * (W - q * IN)); why = 'L 4 x 3 x 1/4 (-9 1/4), 2\'-2" from the reference line, from the chamfer\'s shelf to the truss\'s angle'
        bx = lambda p0, p1, q0, q1: F.box4(*(min(v) for v in zip(P(p0, q0), P(p1, q1))), *(max(v) for v in zip(P(p0, q0), P(p1, q1)))); p1 = 96.5
        s.flat(bx(61.2, p1, 26, 29), y - .25 * IN, y, 'angle', why); s.flat(bx(61.2, p1, 26, 26.25), Y(-12.9375), y - .25 * IN, 'angle', why); s.flat(bx(93., p1, 26, 29), Y(-13.25), Y(-12.9375), 'shim', 'PL 5/16" between it and the truss\'s L 4 x 4')
        s.flat(bx(57.2, 64.2, 26.3, 29.3), y - .625 * IN, y - .25 * IN, 'plate', 'PL 3/8" under the chamfer\'s shelf and the angle')

def corners(s):
    """N, VV, H: 5/16" plates under the channels on the wall's plates; DD"""
    for m in s.J['members']:
        for e in 'ab':
            d = det(m, e)
            if d not in ('N', 'VV', 'H', 'DD'): continue
            A = m[e]; o = m['b' if e == 'a' else 'a']; v = (o[0] - A[0], o[1] - A[1]); l = math.hypot(*v); n = (v[0] / l, v[1] / l); d_, bf, tf, tw = shape(s, m); T = m['top']; f = Fr(s, tuple(A), (-n[1], n[0]), n, d, {'N': '6-AB3-10', 'VV': '6-AB3-11.1', 'H': '6-AB3-9', 'DD': '6-AB3-8'}[d], '')
            if d != 'DD': f.cut((-bf / 2 - .4, bf / 2 + .4, .4 if d != 'H' else 1.4, 4.4 if d != 'H' else 5.6), Y(-13.5625), T - d_ * IN, 'plate', 'PL 5/16" between the channel and the wall\'s plate, 1/4" welds', names=('truss',), least=.01); continue
            y1 = T - 1.1 * IN; f.flat(-3.5, 3.5, -.5, 0, T - d_ * IN, y1, 'plate', 'PL 1/2" welded on the 12WF27\'s end, under the 14WF34\'s flange'); f.flat(-3.5, 3.5, -.75, -.5, T - d_ * IN, y1, 'shim', '1/4" shim')
            g = next(k for k in s.J['members'] if k['shape'] == '14WF34' and k['a'][1] == k['b'][1] and abs(k['a'][1] - A[1]) < .2 and min(k['a'][0], k['b'][0]) < A[0] < max(k['a'][0], k['b'][0])); G = shape(s, g); w0 = -.75 - G[3]
            for sg in (-1, 1): snip(f, sg * 4.15, .5, w0, w0 - (G[1] - G[3]) / 2, g['top'] - (G[0] - G[2]) * IN, g['top'] - G[2] * IN, 'stiffener', 'PL 1/2" on the 14WF34\'s web behind the joint (one each side of the bolts: their place ASSUMED)')
            for a in (-2.5, 2.5):
                for y in (-11.75, -15.25): f.side(a, w0, Y(y), .875, G[3] + .75, '4 - 7/8", 5" across', 'c', 1)
            built((m['no'], e, d))

def heads(s):
    """551: the four bolts through the plate on each of Floor 8's hangers into Floor 9's beam over it"""
    J8 = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'f8_framing.json'), encoding='utf-8')); n = 0
    for q in J8['skew']['flats']:
        if ':551:' not in q['tag'] and not q['tag'].startswith('conn:551'): continue
        P = [(q['o'][0] + q['u'][0] * a - q['u'][1] * b, q['o'][1] + q['u'][1] * a + q['u'][0] * b) for a, b in q['pts']]; x, z = (sum(p[i] for p in P) / len(P) for i in (0, 1)); y1 = q['e1']; best = None
        for m in s.J['members']:
            if m.get('kind') or not m.get('sched'): continue
            ax = 0 if abs(m['b'][0] - m['a'][0]) > abs(m['b'][1] - m['a'][1]) else 1; p = (x, z); lo, hi = sorted((m['a'][ax], m['b'][ax])); B = m['top'] - shape(s, m)[0] * IN
            if lo < p[ax] < hi and abs(p[1 - ax] - m['a'][1 - ax]) < .1 and abs(B - y1) < .15 and (best is None or abs(B - y1) < best[0]): best = (abs(B - y1), m, ax, B)
        if not best: s.code, s.wp = '551', (x, z); s.note('no beam of Floor 9 over the hanger'); continue
        _, m, ax, B = best; d, bf, tf, tw = shape(s, m); f = Fr(s, (x, z), (1., 0.) if ax == 0 else (0., 1.), (0., 1.) if ax == 0 else (1., 0.), '551', '6-AB2-197', f'the hanger under {m["no"]}'); g = max(gage(bf) / 2, tw / 2 + .95)
        rows2(f, (-4, 4), (-g, g), y1 - .75 * IN, .75, (.75 + tf) * IN + B - y1, '4 - 3/4", 8" apart along the beam', False); n += 1
    s.J['notes'].append(f'{n} hangers of Floor 8 bolted to Floor 9\'s beams (551)')

def add(s, V):
    J = s.J
    for q in J['skew']['flats']:
        if q['tag'].startswith('walltruss') or q['tag'].startswith('conn:') and q['src'].startswith('SA-17'): o, u = q['o'], q['u']; s.W.add([(o[0] + u[0] * a - u[1] * b, o[1] + u[1] * a + u[0] * b) for a, b in q['pts']], q['e0'], q['e1'], 'truss')
    for m in J['members']:
        for e in 'ab':
            d = det(m, e)
            if d in WALLS: beamend(s, m, e, d); built((m['no'], e, d))
            elif d == '163A': built((m['no'], e, d))                                                  # (its slotted plate is the member's: f9_plan.py; welded to the wall's plate)
    shelves(s, V); corners(s); W7.bridging(s, V.BR, V.MEM); heads(s)
