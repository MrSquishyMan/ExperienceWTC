"""v2.23.1: the black boards at waist height along B1's glazed walls (the user and their picture: "a solid black board ~12" high at waist height"; docs/readings/b1_plan.md: every glazed corridor, vestibule and lobby; 12" high, its middle 3'-0" up, 1" proud: ASSUMED) -> data/tower_a/b1_board.json
usage: python tools/plans/b1_board.py      (after b1_walls.py and b1_paint.py: the faces painted "glazed" at that height, run together; they stop 2 1/4" before an opening, clear of the doors' and entrances' frames, lap at the outside corners and butt at the inside ones)"""
import json, os
from collections import defaultdict
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))).replace('\\', '/') + '/'
C, IN = 103.583, 1 / 12
D = json.load(open(ROOT + 'data/tower_a/b1_walls.json')); P = json.load(open(ROOT + 'data/tower_a/b1_paint.json')); K = P['boxes']
LO, HI, T, STOP = 296.5, 297.5, 1 * IN, 2.25 * IN
SPRAY = [tuple(C - v for v in q) for q in ((84.72, 200.63, 44.6, 157.3), (135.97, 127.2, 125.05, 110.95))]      # (the janitorial office and the janitor's closet: spray glaze, no board)
SIDES = [(0, 1), (0, -1), (1, 1), (1, -1)]                    # (b6_walls.ts's SIDES: +x, -x, +z, -z)
BX = [b for b in D['boxes'] if b[1] < 297 < b[4]]
def free(n, sg, ax, u0, u1, near):
    """the parts of a face with nothing of the walls before them"""
    p = n + sg * .06; L = [(o[2], o[5]) if ax == 0 else (o[0], o[3]) for o in near if ((o[0] < p < o[3]) if ax == 0 else (o[2] < p < o[5]))]; R = [(u0, u1)]
    for a, b in L: R = [q for c, d in R for q in ((c, min(d, a)), (max(c, b), d)) if q[1] - q[0] > 2e-3]
    return R
F = defaultdict(list)                                         # (axis of the normal, sign, plane) -> [u0, u1, lo, hi]
for i, b in enumerate(D['boxes']):
    if b[4] <= LO + 1e-4 or b[1] >= HI - 1e-4: continue
    k = int(K[2 * i:2 * i + 2], 16)
    for s, (ax, sg) in enumerate(SIDES):
        if (k >> (2 * s)) & 3 != 1: continue
        n = (b[3] if sg > 0 else b[0]) if ax == 0 else (b[5] if sg > 0 else b[2]); u0, u1 = (b[2], b[5]) if ax == 0 else (b[0], b[3])
        x, z = (n + sg * .05, (u0 + u1) / 2) if ax == 0 else ((u0 + u1) / 2, n + sg * .05)
        if any(q[0] < x < q[2] and q[1] < z < q[3] for q in SPRAY): continue
        for a, c in free(n, sg, ax, u0, u1, BX): F[(ax, sg, round(n, 3))].append((a, c, b[1], b[4]))
def merge(L, gap=.02):
    o = []
    for a, b in sorted(L):
        if o and a <= o[-1][1] + gap: o[-1][1] = max(o[-1][1], b)
        else: o.append([a, b])
    return o
RUN = []
for (ax, sg, n), L in F.items():
    at = [merge([(a, b) for a, b, lo, hi in L if lo < y < hi]) for y in (LO + .02, LO + .25, (LO + HI) / 2, HI - .25, HI - .02)]; R = at[0]
    for o in at[1:]: R = [[max(a, c), min(b, d)] for a, b in R for c, d in o if min(b, d) - max(a, c) > .01]
    for a, b in R: RUN.append({'ax': ax, 'sg': sg, 'n': n, 'u': [a, b]})
# planes a hair apart (two walls' faces): one
J, more = RUN, True
while more:
    RUN, J, more = sorted(J, key=lambda r: (r['ax'], r['sg'], r['n'], r['u'][0])), [], False
    for r in RUN:
        o = next((q for q in J if q['ax'] == r['ax'] and q['sg'] == r['sg'] and abs(q['n'] - r['n']) < .004 and (abs(q['u'][1] - r['u'][0]) < .02 or abs(q['u'][0] - r['u'][1]) < .02)), None)
        if o: o['u'] = [min(o['u'][0], r['u'][0]), max(o['u'][1], r['u'][1])]; o['n'] = (max if r['sg'] > 0 else min)(o['n'], r['n']); more = True      # (again until nothing joins: one wall's piece may close the gap between two)
        else: J.append(r)
# (the sides of a doorway: its frame stands on them, no board; and the wall beside it then ends at an opening, not at a corner)
def reveal(r):
    for d in D['doors']:
        if (d['axis'] == 'x') != (r['ax'] == 0): continue
        if min(abs(r['n'] - (d['m'] + s * (d['w'] / 2 + .5 * IN))) for s in (-1, 1)) < .05 and r['u'][0] > d['n'][0] - .05 and r['u'][1] < d['n'][1] + .05: return True
    return False
n0 = len(J); J = [r for r in J if not reveal(r)]; print('doorways\' sides left out:', n0 - len(J))
out, cnt = [], defaultdict(int)
for r in J:
    e = []
    for k, d in ((0, -1), (1, 1)):
        u = r['u'][k]; kind = 'stop'
        for q in J:
            if q['ax'] == r['ax'] or abs(q['n'] - u) > .09: continue
            a, b = q['u']
            if q['sg'] == -d and a - .09 < r['n'] < b + .09 and (b if r['sg'] > 0 else -a) > (r['n'] if r['sg'] > 0 else -r['n']) + .05: kind = 'in'; break            # (a wall stands before its end)
            if q['sg'] == d and (abs(b - r['n']) < .09 if r['sg'] > 0 else abs(a - r['n']) < .09): kind = 'out'; break                                                       # (the wall turns away)
        cnt[kind] += 1; m = {'stop': -STOP, 'in': 0. if r['ax'] == 1 else -T, 'out': T if r['ax'] == 1 else 0.}[kind]; e.append(u + d * m)
    # (clear of what stands on the same wall: the roll-up doors' guides in the loading dock vestibule, the revolving door, the guard angles at the platform's brick corners)
    if r['ax'] == 0 and abs(r['n'] - (C - 24 - 2 * IN)) < .02:
        for m in (43., 25.5):
            lo, hi = C - m - 3.03, C - m + 3.03
            if e[0] < lo < e[1] < hi + .4: e[1] = lo
            if lo - .4 < e[0] < hi < e[1]: e[0] = hi
    if r['ax'] == 1 and r['sg'] < 0 and abs(r['n'] - (C - 22.5)) < .02: e[0] = max(e[0], C - 24 - 2 * IN + 3.6 * IN)
    if r['ax'] == 1 and e[1] > C + 1: e[1] = min(e[1], C + 1 + 8 * IN)
    if r['ax'] == 1 and e[0] > C - 1.9 and abs(abs(r['n'] - (C - 118 - 7 * IN)) - 2.2604) < .1: cnt['the revolving door'] += 1; continue
    if r['ax'] == 0 and abs(r['n'] - (C - 1.75)) < .02:
        lo, hi = C - 118 - 7 * IN - 3.8, C - 118 - 7 * IN + 3.8
        if lo <= e[0] and e[1] <= hi: cnt['the revolving door'] += 1; continue
        if e[0] < lo < e[1] <= hi: e[1] = lo
        if lo <= e[0] < hi < e[1]: e[0] = hi
    if e[1] - e[0] < 3 * IN: cnt['left out, under 3"'] += 1; continue
    n = max(1, int((e[1] - e[0]) // 10 + 1)); w = (e[1] - e[0]) / n                                     # (boards of 10'-0" at most, butted)
    for k in range(n): out.append([r['ax'], r['sg'], round(r['n'], 4), round(e[0] + k * w, 4), round(e[0] + (k + 1) * w, 4)])
# ---- the cement base, 2" thick and 6" high, of the two rooms with a membrane under their floor (A-A-16, A-A-17: "membrane to turn up 6" at all curbs and partitions with 2" cement finish over"): every wall face that stands free in them
ROOMS = [tuple(C - v for v in q) for q in ((44.084, 201.67, 6.58, 157.37), (135.92, 127.13, 125.08, 111.66))]; BT, BH, Y = 2 * IN, 6 * IN, 294.25; W = [b for b in D['boxes'] if b[1] < Y < b[4]] + [[q['x0'], q['bot'], q['z0'], q['x1'], q['top'], q['z1']] for q in json.load(open(ROOT + 'data/tower_a/b1_concrete.json'))['boxes'] if q['tag'] == 'curb' and q['top'] > 294.5]; base = []
HOLLOW = [tuple(C - v for v in q) for q in ((34.1, 177, 33.05, 175.35), (14.2, 177, 13., 175.35), (32.01, 205.7, 13.57, 197.65), (13.6, 205.7, -2, 201.55))]      # (inside the block round columns 1108, 1109; Stair J-4 and its upper passage)
BASIN = tuple(C - v for v in (133.5, 127.125, 130.5, 125.1))      # (the mop basin fills its niche)
for q in ROOMS:
    inn = lambda x, z: q[0] - 1e-3 < x < q[2] + 1e-3 and q[1] - 1e-3 < z < q[3] + 1e-3; G = defaultdict(list); near = [b for b in W if b[0] < q[2] + .1 and b[3] > q[0] - .1 and b[2] < q[3] + .1 and b[5] > q[1] - .1]
    for b in near:
        for ax, sg in SIDES:
            n = (b[3] if sg > 0 else b[0]) if ax == 0 else (b[5] if sg > 0 else b[2]); u0, u1 = (b[2], b[5]) if ax == 0 else (b[0], b[3]); cut = [u0, u1]
            for o in near: cut += [v for v in ((o[2], o[5]) if ax == 0 else (o[0], o[3])) if u0 < v < u1]
            cut = sorted(cut)
            for a, c in zip(cut, cut[1:]):
                m = (a + c) / 2; x, z = (n + sg * .06, m) if ax == 0 else (m, n + sg * .06)
                if c - a > 1e-3 and inn(x, z) and not any(h[0] < x < h[2] and h[1] < z < h[3] for h in [BASIN] + HOLLOW) and not any(o[0] < x < o[3] and o[2] < z < o[5] for o in near): G[(ax, sg, round(n, 2))].append((a, c, n))
    runs = []
    for (ax, sg, _), L in G.items():
        n = (max if sg > 0 else min)(v[2] for v in L)
        for a, c in merge([v[:2] for v in L]): runs.append([ax, sg, n, a, c])
    def doorway(r):
        return any((d['axis'] == 'x') == (r[0] == 0) and min(abs(r[2] - (d['m'] + s * (d['w'] / 2 + .5 * IN))) for s in (-1, 1)) < .05 and r[3] > d['n'][0] - .05 and r[4] < d['n'][1] + .05 for d in D['doors'])
    runs = [r for r in runs if r[4] - r[3] > .1 and not doorway(r)]
    for ax, sg, n, a, c in runs:
        e = []
        for u, d in ((a, -1), (c, 1)):
            t = 0.
            for ax2, sg2, n2, a2, c2 in runs:
                if ax2 == ax or abs(n2 - u) > .05: continue
                if sg2 == -d and a2 - .05 < n < c2 + .05 and (c2 if sg > 0 else -a2) > sg * n + .05: t = 0. if ax == 1 else -BT; break
                if sg2 == d and abs((c2 if sg > 0 else a2) - n) < .05: t = BT if ax == 1 else 0.; break
            e.append(u + d * t)
        for d in D['doors']:                                  # (clear of a door's frame)
            if (d['axis'] == 'x') != (ax == 1) or not d['n'][0] - .1 < n < d['n'][1] + .1: continue
            h = d['w'] / 2 + 2.3 * IN
            if e[0] < d['m'] < e[1]: print('base before a door', d['name'])
            if abs(e[1] - (d['m'] - d['w'] / 2)) < .2: e[1] = d['m'] - h
            if abs(e[0] - (d['m'] + d['w'] / 2)) < .2: e[0] = d['m'] + h
        if e[1] - e[0] > .05: base.append([ax, sg, round(n, 4), round(e[0], 4), round(e[1], 4)])
print('base:', len(base), 'pieces,', round(sum(q[4] - q[3] for q in base)), 'ft')
json.dump({'base': base, 'base_t': round(BT, 5), 'base_h': BH, 'src': __doc__.split('\n')[0], 'lo': LO, 'hi': HI, 't': round(T, 5), 'boards': out}, open(ROOT + 'data/tower_a/b1_board.json', 'w', newline='\n'), separators=(',', ':'))
print(len(J), 'faces', len(out), 'boards', round(sum(q[4] - q[3] for q in out)), 'ft', dict(cnt))
