"""v2.20.14 (the user: "lights n such are missing conduits again"): the conduits of B4's lights, exposed under B3's steel -> data/tower_a/b4_wires.json (src/building/b4_elec.ts draws them)
  Which light is joined to which: E-A-4 rev 1 (12-18-67), read line by line (LINKS below; each end is the light's place on the sheet).  How they run: not on the sheet (it draws them as curves): as a contractor would and the user
  asked at B6 (RULES 164, 167, 189): one plane right under the beams, straight from box to box, a box over each light with a nipple of its own down to it; a bend only where a row changes.
  v2.20.16 (the user: "the lights all are held up in the air by them. theyd have still been mounted to the ceiling lol"): the conduits and their boxes run beside the lights, each box on a rod of its own from the
  slab, a flexible whip from it to the light: the light hangs on its stems alone, and is seen to.
  python tools/plans/b4_wires.py <SITE>      (SITE: the folder with tools/plans/mep_check.ts's fine.tsv)"""
import json, os, re, sys, itertools, collections
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, '..', '..')); D = json.load(open(os.path.join(ROOT, 'data/tower_a/b4_elec.json'), encoding='utf-8')); IN = 1 / 12
L = D['lights']; R = 1.05 / 24; GAP = .004                       # (3/4" conduit)
def light(x, z):
    k = min(range(len(L)), key=lambda j: abs(L[j]['x'] - x) + 2 * abs(L[j]['z'] - z)); assert abs(L[k]['x'] - x) < 1.6 and abs(L[k]['z'] - z) < 1.2, (x, z, L[k]); return k
def row(z, *xs): return [((a, z), (b, z)) for a, b in zip(xs, xs[1:])]
def col(x, *zs): return [((x, a), (x, b)) for a, b in zip(zs, zs[1:])]
LINKS = {
 'LPC-8': row(-95.7, -89.4, -75.7, -60, -43.8, -27.9, -11.8) + col(-43.8, -95.7, -80.2, -64.2, -47.7) + row(-80.2, -59.7, -43.9) + row(-64.2, -59.6, -43.9, -27.8, -11.8) + col(-11.8, -80.2, -64.2, -48.4) + row(-47.7, -59.9, -43.9),
 'LPC-12': col(-43.7, -47.7, -32.3, -16.4, -.2, 15.8) + row(-32.3, -43.6, -29.9) + row(-16.4, -95.6, -75.6, -59.8, -43.9, -27.8, -11.8) + row(-.2, -59.7, -43.7) + row(15.8, -91.5, -75.5, -59.6, -43.1, -27.6) + col(-91.6, .9, 15.8),
 'LPC-10': row(-91.1, 11.9, 30.3) + col(11.5, -91.1, -80.3, -64.1, -48.3, -32.2) + row(-91.1, 44, 60, 76) + col(44, -91.1, -80, -64.1) + row(-80, 44.1, 60) + row(-64.1, 11.2, 27.9, 44, 60.1, 76, 91.8) + col(91.8, -78, -64.1)
         + row(-48.3, 11.2, 27.8, 44, 60, 76, 92) + [((12.1, -32.2), (28.1, -16.4))] + row(-16.4, 28.1, 43.9, 60, 76, 92) + row(-32.2, 43.9, 60) + col(43.9, -32.2, -16.4) + col(92, -32.2, -16.4) + [((91.8, -78), (96.3, -82.3)), ((96.3, -82.3), (93.3, -92.5))],
 'LPC-2': [((12.2, 15.8), (10.7, 28.2)), ((10.7, 28.2), (30.2, 31.8))] + row(31.8, 30.2, 44.1, 60, 76.2, 92.2) + col(44.1, 31.8, 15.8, -.1) + row(-.1, 30, 43.9, 60, 76, 92) + row(15.8, 44.2, 60) + col(92, 15.8, 31.8),
 'LPC-6': [((30.2, 31.8), (28.2, 47.7))] + row(47.7, 12.2, 28.2, 44.1, 60.3, 76.2, 91.5) + col(12.2, 47.9, 63.6, 79.5, 93.5) + col(44.1, 47.7, 63.6, 79.5, 93.5) + row(63.6, 44.1, 60.1) + col(92, 48.2, 63.6) + row(79.5, 12.1, 28.3) + row(79.5, 44.2, 60.1, 76.3) + [((76.3, 79.5), (92.3, 77.5))] + row(93.5, 12.4, 28.2) + row(93.5, 44.1, 60.1, 76.2, 92.2),
 'LPC-4': col(-43.1, 31.7, 47.7) + row(47.7, -59.2, -42.8, -27.6, -11.9) + col(-11.6, 47.9, 63.5, 79.5) + row(63.5, -59.4, -43.8, -11.4) + row(79.5, -59.4, -43.8, -27.2, -11.4),
 'ERPC-9': col(-27.9, -80.2, -48.4, -.2) + row(-80, 28, 76.1) + row(-32.2, 28.3, 76) + row(-.5, -75.7, -27.8),
 'ERPC-7': row(15.8, 28.1, 76) + [((-27.8, -.2), (-29.7, 31.7)), ((-29.7, 31.7), (-27.4, 63.5))] + row(63.6, 28.4, 76.3)}
SITE = sys.argv[1]; A = np.load(os.path.join(SITE, 'b4A.npy')); T = open(os.path.join(SITE, 'b4T.txt'), encoding='utf-8').read().split('\n')
keep = np.array([not re.search(r'^arch:(paint|b4p|sign)|^elec:b4(?!:conduit)|:mark|:hanger|^slurry', t) for t in T]) & (A[:, 1] < 273.7) & (A[:, 4] > 270.4); A = A[keep]; T = [t for t, k in zip(T, keep) if k]; OWN = [None] * len(T)
WALL = re.compile(r'^arch:b4w'); BOX = (2 * IN, 271.995, 272.185)      # (a box: half its width, its foot and top)
CELL = 3; GRID = collections.defaultdict(list); M = 0; A = np.vstack([A, np.zeros((6000, 6))])      # (room for what is laid; the boxes by the 3 ft square of the plan they stand in)
def cells(x0, z0, x1, z1): return itertools.product(range(int(x0 // CELL), int(x1 // CELL) + 1), range(int(z0 // CELL), int(z1 // CELL) + 1))
def put(lo, hi, tag):
    A[len(T)] = [*lo, *hi]; T.append(tag)
    for c in cells(lo[0], lo[2], hi[0], hi[2]): GRID[c].append(len(T) - 1)
for j_ in range(len(T)):
    for c in cells(A[j_][0], A[j_][2], A[j_][3], A[j_][5]): GRID[c].append(j_)
def near(lo, hi):
    """the boxes that this one meets"""
    m = np.array(sorted({j for c in cells(lo[0], lo[2], hi[0], hi[2]) for j in GRID.get(c, ())}), int); return m[np.all((A[m, :3] < hi) & (A[m, 3:] > lo), 1)] if len(m) else m
def hits(p, q, own=(), r=R + GAP, walls=False):
    """what a conduit from p to q (straight, along an axis or 45 degrees up or down) meets; own: the tags of what it may meet; walls: the masonry too (it goes through by a sleeve)"""
    p, q = np.array(p, float), np.array(q, float); n = 1 if sum(abs(p - q) > 1e-6) <= 1 else max(2, int(np.ceil(np.abs(p - q).max() / .06))); out = set()
    for k in range(n):
        a, b = p + (q - p) * k / n, p + (q - p) * (k + 1) / n; lo, hi = np.minimum(a, b) - r, np.maximum(a, b) + r
        out.update(int(j) for j in near(lo, hi) if T[j] not in own and (walls or not WALL.match(T[j])))
    return sorted(out)
N = range(len(L)); par = {(a, k): (a, k) for k in N for a in 'xz'}
def top(a):
    while par[a] != a: a = par[a]
    return a
E_ = []
for name, K in LINKS.items():
    for a, b in K:
        i, j = light(*a), light(*b); dx, dz = abs(L[i]['x'] - L[j]['x']), abs(L[i]['z'] - L[j]['z']); room = sum(3.9 if L[k]['n'] == 2 else 1.8 for k in (i, j))
        kind = 'row' if dz <= .36 else 'jog' if dz < 3 and dx > 10 else 'col' if dx < room - .3 else 'ell'; E_.append([name, i, j, kind])
        if kind == 'row': par[top(('z', i))] = top(('z', j))
        elif kind == 'col': par[top(('x', i))] = top(('x', j))
OFF = (.65, 1.04)      # (how far beside the light's middle its box stands: clear of the housing, near enough for a short whip)
span = lambda k, ax, g=1: tuple(sorted((L[k]['z'] + g * OFF[0], L[k]['z'] + g * OFF[1]))) if ax == 'z' else (L[k]['x'] - (3.9 if L[k]['n'] == 2 else 1.8), L[k]['x'] + (3.9 if L[k]['n'] == 2 else 1.8))
G = collections.defaultdict(list); X, Z = {}, {}
for q in par: G[top(q)].append(q[1])
EMER = {k for e in E_ if e[0][0] == 'E' for k in e[1:3]}
LV = [272.044, 272.052, 272.06, 272.08, 272.1, 272.12, 272.137, 272.14]      # (over the lights' housings, 271.99; under the sprinklers' branches, 272.17; over the ducts, 272.07)
def level(p, q, prefer, own=()):
    best = None
    for u in sorted(LV, key=lambda v: abs(v - prefer)):
        h = hits((p[0], u, p[1]), (q[0], u, q[1]), own)
        if not h: return u, h
        if best is None or len({T[k] for k in h}) < len({T[k] for k in best[1]}): best = (u, h)
    return best
for ax, S_ in (('z', Z), ('x', X)):
    for g, M in sorted(G.items(), key=lambda q: (not set(q[1]) & EMER, -len(q[1]))):
        if g[0] != ax: continue
        LH = [q for q in ((max(span(k, ax, g_)[0] for k in M), min(span(k, ax, g_)[1] for k in M)) for g_ in ((1, -1) if ax == 'z' else (1,))) if q[0] <= q[1]]
        if not LH: sys.exit(f'no common {ax}: {[(L[k]["x"], L[k]["z"]) for k in M]}')
        mine = [e for e in E_ if e[3] == ('row' if ax == 'z' else 'col') and e[1] in M]; want = sum(L[k]['x'] + (L[k]['stems'][0][0] * (.8 if L[k]['n'] == 2 else .6)) for k in M) / len(M) if ax == 'x' else sum(L[k]['z'] for k in M) / len(M) + (.17 if set(M) & EMER else -.12); best = None
        sw = [D['wall'][n]['at'][2] for n, c in ((33, (-11.8, -48.4)), (34, (11.2, -48.3))) if ax == 'z' and light(*c) in M]      # (a row that comes to a switch right beside it: on the switch's own line)
        for v in [v for lo, hi in LH for v in [*np.arange(lo, hi + 1e-6, .04 if ax == 'z' else .1), *(q for q in sw if lo <= q <= hi)]]:
            bad = 0
            for e in mine:
                a, b = L[e[1]], L[e[2]]; p, q = ((a['x'], v), (b['x'], v)) if ax == 'z' else ((v, a['z']), (v, b['z'])); u, h = level(p, q, 272.137 if set(M) & EMER else 272.12 if ax == 'z' else 272.044); bad += len({T[k] for k in h}) * 10
                walls = hits((p[0], 272.1, p[1]), (q[0], 272.1, q[1]), walls=True); bad += 4 * len({T[k] for k in walls if WALL.match(T[k])})
            if ax == 'x':
                for k in M:
                    bad += (3 if min(abs(v - L[k]['x'] - s) for s, _ in L[k]['stems']) < .32 else 0) + (1 if L[k]['n'] == 2 and abs(v - L[k]['x']) < .35 else 0); b = BOX; lo_, hi_ = np.array([v - b[0], b[1], Z[k] - b[0]]) - .01, np.array([v + b[0], b[2], Z[k] + b[0]]) + .01
                    bad += 8 * len({T[j] for j in near(lo_, hi_)})
            if ax == 'z':      # (nothing across the whips' way)
                for k in M: bad += 6 * len({T[j] for j in near(np.array([L[k]['x'] - .3, L[k]['y'] + .35, min(v, L[k]['z'])]), np.array([L[k]['x'] + .3, 272.15, max(v, L[k]['z'])])) if not re.match('arch:light', T[j]) and not WALL.match(T[j])})
                # (a line of the emergency circuit runs over lights of another: beside their boxes)
                for e in E_:
                    if e[3] in ('row', 'jog') and e[1] in Z and e[1] not in M and abs(Z[e[1]] - v) < .245 and any(min(L[e[1]]['x'], L[e[2]]['x']) < max(L[f[1]]['x'], L[f[2]]['x']) + 4 and max(L[e[1]]['x'], L[e[2]]['x']) > min(L[f[1]]['x'], L[f[2]]['x']) - 4 for f in mine): bad += 9
            c = bad + (abs(v - want) * .3 if ax == 'x' else abs(abs(v - want) - .75) + sum(5 * min(abs(v - q), .3) for q in sw))
            if best is None or c < best[0]: best = (c, float(v))
        for k in M: S_[k] = round(best[1], 3)
X[light(-27.8, -.2)] = X[light(-27.6, 15.8)] = -30.6      # (west of the condensate main, room to go under it)
X[light(12.2, 15.8)] = X[light(10.7, 28.2)] = 8.42      # (west of the sprinklers' line 38)
X[light(93.3, -92.5)] = 94.1      # (beside its stem)
X[light(28.1, -16.4)] = 27.3      # (clear of column 606's block)
for e in E_:
    if e[3] == 'col' and abs(X[e[1]] - X[e[2]]) > 1e-3: e[3] = 'jog'
boxes = sorted({k for e in E_ for k in e[1:3]})
for k in boxes: put([X[k] - BOX[0], BOX[1], Z[k] - BOX[0]], [X[k] + BOX[0], BOX[2], Z[k] + BOX[0]], f'box:{k}')
def kick(p, q, u, own, low=False):
    """a run with one stretch over or under what is in its way, 45 degrees up and down; before and after it at whatever level is free (low: it may end as low as it went): its points"""
    k = 0 if abs(p[0] - q[0]) > abs(p[1] - q[1]) else 1; g = 1 if q[k] > p[k] else -1; at = lambda s, y: (s, y, p[1]) if k == 0 else (p[0], y, s); ax = 0 if k == 0 else 2; pl = lambda s: (s, p[1]) if k == 0 else (p[0], s)
    B1 = set(hits(at(p[k], u), at(q[k], u), own)); B0 = set(B1); best = None
    for v in LV: B0 &= set(hits(at(p[k], v), at(q[k], v), own))
    leg = lambda c, e, **w: [at(c, u), at(e, u)] if not hits(at(c, u), at(e, u), own) else profile(pl(c), pl(e), own, u, **w)
    for B in [b for n, b in enumerate((B0, B1)) if b and not (n and b == B0)]:      # (what no level clears; else all that is in the way at this one)
        a, b = min(A[j][ax] for j in B) - R, max(A[j][ax + 3] for j in B) + R
        if g < 0: a, b = b, a
        for v in np.arange(270.6, 273.4, .02):
            d = abs(v - u)
            if d < .2 or best and d >= best[0]: continue
            for m in (.05, .3, .8, 1.5):
                s0, s1 = a - g * m, b + g * m; up = (q[k] - s1 - g * d) * g >= .4; P = [at(s0 - g * d, u), at(s0, v), at(s1, v), at(s1 + g * d, u)] if up else [at(s0 - g * d, u), at(s0, v), at(q[k], v)]
                if (s0 - g * d - p[k]) * g < .4 or not (up or low): continue
                if any(hits(e, f, own) for e, f in zip(P, P[1:])): continue
                l0, l1 = leg(p[k], s0 - g * d, b=u), leg(s1 + g * d, q[k], a=u) if up else P[2:]
                if not l0 or not l1: continue
                best = (d, l0 + (P[1:3] if up else P[1:2]) + l1); break
        if best: return best[1]
    return None
OUT, bad = [], []
STEP, SLOPE = .5, 2                # a run's level is looked at every half foot; from one level to the next (an inch at most) it slopes over a foot (5 degrees: an offset of the bender's)
def profile(p, q, own, prefer, a=None, b=None):
    """a straight run whose height changes by an inch at most, where a duct wants it high and a sprinkler line low: its points; a, b: the level it must have at its start, its end"""
    k = 0 if abs(p[0] - q[0]) > abs(p[1] - q[1]) else 1; n = max(1, int(abs(q[k] - p[k]) / STEP)); at = lambda t, u: ((p[0] + (q[0] - p[0]) * t / n, u, p[1] + (q[1] - p[1]) * t / n))
    free = [[not hits(at(t, u), at(t + 1, u), own) for t in range(n)] for u in LV]; cost = {(0, l): (abs(LV[l] - prefer), None) for l in range(len(LV)) if a is None or LV[l] == a}
    for t in range(n):
        for l in range(len(LV)):
            c = cost.get((t, l))
            if c is None: continue
            if free[l][t]:
                v = c[0] + abs(LV[l] - prefer) * .2
                if v < cost.get((t + 1, l), (1e9,))[0]: cost[t + 1, l] = (v, (t, l))
            if t and t + SLOPE < n and cost[t, l][1] and cost[t, l][1][1] == l:
                for g in range(len(LV)):
                    v = c[0] + 2 + abs(LV[l] - LV[g]) * 5
                    if g != l and v < cost.get((t + SLOPE, g), (1e9,))[0] and not hits(at(t, LV[l]), at(t + SLOPE, LV[g]), own): cost[t + SLOPE, g] = (v, (t, l))
    E = [(c[0], l) for (t, l), c in cost.items() if t == n and (b is None or LV[l] == b)]
    if not E: return None
    W = [(n, min(E)[1])]
    while cost[W[-1]][1]: W.append(cost[W[-1]][1])
    W = W[::-1]; P = [at(t, LV[l]) for t, l in W]; return [P[0]] + [b for a, b, c in zip(P, P[1:], P[2:]) if abs((b[1] - a[1]) * np.hypot(c[0] - b[0], c[2] - b[2]) - (c[1] - b[1]) * np.hypot(b[0] - a[0], b[2] - a[2])) > 1e-6] + [P[-1]]
def line(name, p, q, own, prefer, low=False):
    u, h = level(p, q, prefer, own)
    if not h: return [(p[0], u, p[1]), (q[0], u, q[1])]
    P = profile(p, q, own, prefer)
    if P: return P
    for u in sorted(LV, key=lambda v: abs(v - prefer)):
        P = kick(p, q, u, own, low)
        if P: return P
    return None
def lay(name, P):
    for a, b in zip(P, P[1:]):
        n = 1 if sum(abs(np.subtract(a, b)) > 1e-6) <= 1 else 6
        for k in range(n):
            c, d = np.add(a, np.subtract(b, a) * k / n), np.add(a, np.subtract(b, a) * (k + 1) / n); put(np.minimum(c, d) - R, np.maximum(c, d) + R, f'run:{name}')
    OUT.append((name, [[round(float(v), 4) for v in p] for p in P]))
HALF = collections.defaultdict(lambda: BOX[0])
def path(C, own, prefer):
    """along the corners C on the plan (x, z), each corner at one level: its points"""
    for u in sorted(LV, key=lambda v: abs(v - prefer)):
        if len(C) > 2 and any(hits((c[0] - .02, u, c[1]), (c[0] + .02, u, c[1]), own) for c in C[1:-1]): continue
        P = []
        for k, (a, b) in enumerate(zip(C, C[1:])):
            Q = profile(a, b, own, u, a=u if k else None, b=u if k + 2 < len(C) else None)
            if not Q and len(C) > 2: Q = kick(a, b, u, own) if abs(a[0] - b[0]) < 1e-6 or abs(a[1] - b[1]) < 1e-6 else None
            if not Q: break
            P += Q[1:] if P else Q
        else: return P
    return None
def faces(C, i, j):
    """the corners from middle to middle, cut back to the two boxes' faces"""
    C = [tuple(map(float, c)) for k, c in enumerate(C) if not k or np.abs(np.subtract(c, C[k - 1])).max() > 1e-6]
    for a, b, k in ((0, 1, i), (-1, -2, j)):
        if k is not None: t = np.subtract(C[b], C[a]); C[a] = tuple(map(float, np.add(C[a], t / np.abs(t).max() * HALF[k])))
    return C
def join(name, i, j, kind, own, prefer):
    a, b = (X[i], Z[i]), (X[j], Z[j])
    if kind in ('row', 'col'): return line(name, *faces([a, b], i, j), own, prefer)
    if (i, j) in HAND:
        for W in HAND[i, j]:
            C = [a]
            for x, z in W: C.append((b[0] if (x, z) == (None, None) else x if x else C[-1][0], z if z else C[-1][1]))
            if C[-1][0] != b[0]: C.append((b[0], C[-1][1]))
            P = path(faces(C + [b], i, j), own, prefer)
            if P: return P
        return None
    if kind == 'jog':      # (two rows a little out of line: 45 degrees over, where it is free)
        k = 0 if abs(a[0] - b[0]) > abs(a[1] - b[1]) else 1; g = np.sign(b[k] - a[k]); d = abs(b[1 - k] - a[1 - k]); at = lambda s, o: (s, o) if k == 0 else (o, s)
        for m in sorted(np.arange(.7, abs(b[k] - a[k]) - d - .7, .25), key=lambda v: abs(v + d / 2 - abs(b[k] - a[k]) / 2)):
            P = path(faces([a, at(a[k] + g * m, a[1 - k]), at(a[k] + g * (m + d), b[1 - k]), b], i, j), own, prefer)
            if P: return P
        return None
    for c in ((b[0], a[1]), (a[0], b[1])):
        P = path(faces([a, c, b], i, j), own, prefer)
        if P: return P
    for m in (.5, .35, .65, .2, .8):      # (two bends)
        for C in ([a, (a[0] + (b[0] - a[0]) * m, a[1]), (a[0] + (b[0] - a[0]) * m, b[1]), b], [a, (a[0], a[1] + (b[1] - a[1]) * m), (b[0], a[1] + (b[1] - a[1]) * m), b]):
            P = path(faces(C, i, j), own, prefer)
            if P: return P
    return None
# by hand, where the way is no straight line and no corner (RULES 189): (from, to): the corners between, tried in turn, and why
HAND = {((12.1, -32.2), (28.1, -16.4)): [[(None, zz), (None, None)] for zz in (-29.3, -29.0, -28.6, -29.7, -30.2)],              # round Stair 3's shaft: south, east, south
        ((10.7, 28.2), (30.2, 31.8)): [[(xx, 0), (xx, zz)] for xx in (12.4, 12.0, 12.8, 13.2) for zz in (22.6, 22.2, 21.8, 21.2, 20.6)]}      # round elevator 5's pit by the north, as the sheet draws it
HAND = {(light(*a), light(*b)): v for (a, b), v in HAND.items()}
W_ = D['wall']; CEIL = D['ceil']; at = lambda n, d: tuple(W_[n]['at'][k] + W_[n]['out'][k] * d for k in (0, 1, 2))
def node(k, x, z, half=BOX[0]):
    X[k], Z[k], HALF[k] = round(x, 4), round(z, 4), half; put([x - half, BOX[1], z - half], [x + half, BOX[2], z + half], f'box:{k}'); return k
# a box on the wall over each switch: the lights' conduit comes to it, one goes down from it, the one from the panel comes out of the wall behind it (concealed: the corridor's side is finished)
SW = {33: (-11.8, -48.4), 34: (11.2, -48.3), 35: (-27.6, 15.8), 36: (12.2, 15.8), 37: (12.2, 47.9), 38: (-11.9, 47.9), 42: (96.3, -82.3)}
for n in [*SW, 40, 41]: q = at(n, BOX[0] + .002); node(1000 + n, q[0], 42.4 if n in (37, 38) else q[2])      # (the shafts' walls begin right beside them)
V = 2.3 / 24 * 2      # (a vaportight light's own round box is the conduit's box: 2.3" from its middle to its face)
for g, xz in (((0, 1, 2, 3), 'x'), ((4, 5, 6, 7), 'x'), ((10, 12, 14, 16), 'x'), ((11, 13, 15, 17), 'x')):      # (a row of lights read to a few hundredths: on one line)
    m = sum(CEIL[k]['at'][0] for k in g) / len(g)
    for k in g: node(2000 + k, m, CEIL[k]['at'][2], V)
for k in (8, 9): node(2000 + k, CEIL[k]['at'][0], CEIL[k]['at'][2], V)
node(3040, CEIL[8]['at'][0], W_[40]['at'][2])      # (in the north plenum, across from its switch)
MORE = [('LPC to switch', light(*q), 1000 + n, 'ell') for n, q in SW.items()]
MORE += [('RPC-7', 2000 + a, 2000 + b, 'col') for a, b in ((0, 1), (1, 2), (2, 3))] + [('RPC-9', 2000 + a, 2000 + b, 'col') for a, b in ((4, 5), (5, 6), (6, 7))] + [('RPC-5', 2000 + a, 2000 + b, 'col') for a, b in ((10, 12), (12, 14), (14, 16), (11, 13), (13, 15), (15, 17))]
MORE += [('RPC-7, 9', 2003, 2007, 'jog'), ('RPC-7, 9', 2003, 2008, 'jog'), ('RPC-7, 9', 2008, 3040, 'col'), ('RPC-7, switched', 3040, 1040, 'row'), ('RPC-7, 9', 3040, 1041, 'jog'), ('RPC-5', 1041, 2009, 'jog'), ('RPC-5', 2009, 2010, 'jog'), ('RPC-5', 2010, 2011, 'jog')]
# into the walls of the corridor, of F.E. 50's lobby and of the janitor's closet, over their ceilings (concealed beyond): the emergency circuits, the plenums' home run: (node, the x where it is in the wall)
HOME = [('ERPC-9', light(-27.9, -80.2), -3.35), ('ERPC-9', light(28, -80), 3.35), ('ERPC-9', light(-27.8, -48.4), -3.35), ('ERPC-9', light(28.3, -32.2), 3.35), ('ERPC-7', light(-27.8, -.2), -13.42), ('ERPC-7', light(28.1, 15.8), 3.35), ('ERPC-7', light(-27.4, 63.5), -3.35), ('ERPC-7', light(28.4, 63.6), 3.35), ('RPC-5, 7, 9', 1041, -25.4)]
place = lambda k: f'{X[k]:.0f}, {Z[k]:.0f}'
for name, i, j, kind in sorted(E_ + MORE, key=lambda e: (e[3] in ('ell', 'jog') and e[0][0] != 'E', 0 if e[3] == 'col' and e[0][0] != 'E' else 1 if e[0][0] == 'E' else 2)):      # (first the low lines, then the emergency circuits over them, then the rest)
    nm = f'{name}: {place(i)} to {place(j)}'; own = (f'box:{i}', f'box:{j}'); P = join(nm, i, j, kind, own, 272.137 if name[0] == 'E' else 272.12 if kind != 'col' else 272.044)
    if P: lay(nm, P)
    else: bad.append(nm); print('NO WAY', kind, nm, *[sorted({(T[q][:50], *[round(float(v), 1) for v in A[q]]) for a, b in zip(C, C[1:]) for q in hits((a[0], 272.12, a[1]), (b[0], 272.12, b[1]), own)})[:6] for C in ([(X[i], Z[i]), (X[j], Z[i]), (X[j], Z[j])], [(X[i], Z[i]), (X[i], Z[j]), (X[j], Z[j])])], sep='\n     ')
for name, k, x in HOME:
    nm = f'{name}: {place(k)} into the wall'; own = (f'box:{k}',); pr = 272.137 if name[0] == 'E' else 272.12; P = line(nm, *faces([(X[k], Z[k]), (x, Z[k])], k, None), own, pr, True)
    for d in sorted([v * g for v in np.arange(.4, 5, .2) for g in (1, -1)], key=abs) if not P else ():      # (beside its row, where the row is taken)
        g = np.sign(x - X[k])
        P = path(faces([(X[k], Z[k]), (X[k] + g, Z[k]), (X[k] + g * (1 + abs(d)), Z[k] + d), (x, Z[k] + d)], k, None), own, pr) or path(faces([(X[k], Z[k]), (X[k], Z[k] + d), (x, Z[k] + d)], k, None), own, pr)
        if P: break
    if P: lay(nm, P)
    else: bad.append(nm); print('NO WAY home', nm, [sorted({T[q][:50] for q in hits((X[k] + .2 * np.sign(x - X[k]), u, Z[k]), (x, u, Z[k]), own)}) for u in LV[::3]])
# straight down from the box to the switch; in the pits and the closets along the walls (E-A-4: "exposed", short dashes; the closets' concealed there, exposed here as in the storage)
DOWN = []
def wall(name, P, ok=()):
    """along a wall, its points given (x, El, z)"""
    h = {q for a, b in zip(P, P[1:]) for q in hits(a, b, ok, r=R + .002, walls=True)}
    if h: print('IN THE WAY', name, *sorted({(T[q][:56], *[round(float(v), 2) for v in A[q]]) for q in h})[:6], sep='\n      ')
    DOWN.append((name, [[round(float(v), 4) for v in p] for p in P]))
SBOX = 2.3 / 12; LB = 2.04 / 12; F = 1 / 12      # (half the height of a switch's box on the wall, half a lampholder's box; how far a conduit's middle stands off the wall)
for n in [*SW, 40, 41]: q = at(n, F); wall(f'down to the switch: {W_[n]["what"]}', [(q[0], BOX[1], q[2]), (q[0], q[1] + SBOX, q[2])], (f'box:{1000 + n}',))
for n, m in ((46, 53), (47, 54), (48, 55)): q = at(n, F); assert abs(W_[n]['at'][0] - W_[m]['at'][0]) < .02; wall(f'up to the lampholder: {W_[n]["what"]}', [(q[0], q[1] + SBOX, q[2]), (q[0], W_[m]['at'][1] - LB, q[2])])
OVER = 271.32      # (over the pit's door, under the sprinklers' pipe)
for m, k in ((53, 49), (54, 51)): a, b = at(m, F), at(k, F); wall(f'over the door: {W_[k]["what"]}', [(a[0], a[1] + LB, a[2]), (a[0], OVER, a[2]), (b[0], OVER, a[2]), (b[0], b[1] + LB, a[2])])
a, b = at(49, F), at(50, F); wall('round the west side: the pit of elevators 16 and 17', [(a[0] - LB, a[1], a[2]), (-24.25, a[1], a[2]), (-24.25, a[1], b[2]), (b[0] - LB, a[1], b[2])])
a, b = at(54, F), at(52, F); wall('round the east side: the pit of elevators 7 and 6', [(a[0] + LB, a[1], a[2]), (-5.29, a[1], a[2]), (-5.29, a[1], 27.51), (-3.75, a[1], 27.51), (-3.75, a[1], b[2]), (b[0], a[1], b[2]), (b[0], b[1] - LB, b[2])])
c, q = CEIL[18]['at'], at(45, F); wall("closet C's light", [(c[0], q[1] + SBOX, q[2]), (c[0], 271.85, q[2]), (c[0], 272.12, q[2] - .27), (c[0], c[1] - F, q[2] - .27), (c[0], c[1] - F, c[2] + LB)])
c, q = CEIL[19]['at'], at(44, F); wall("the closet's light", [(c[0], q[1] + SBOX, q[2]), (c[0], c[1] - F, q[2]), (c[0], c[1] - F, c[2] + LB)])
for n, w in enumerate(W_):      # (the storage's receptacles: E-A-4 has their conduit "concealed in floor", long dashes: up out of it)
    if False and w['kind'] == 'duplex': q = at(n, F); wall(f'up out of the floor: receptacle {n}', [(q[0], 264, q[2]), (q[0], q[1] - SBOX, q[2])])
print(len(E_) + len(MORE) + len(HOME), 'links,', len(bad), 'without a way;', sum(len(P) > 2 for _, P in OUT), 'not dead straight,', sum(any(abs(a[1] - b[1]) > .15 for a, b in zip(P, P[1:])) for _, P in OUT), 'over or under something;', len(DOWN), 'along walls')
def clean(P):
    """without the points that lie on a straight line"""
    Q = [P[0]]
    for b, c in zip(P[1:], P[2:]):
        u, v = np.subtract(b, Q[-1]), np.subtract(c, b)
        if np.linalg.norm(u) > 1e-6 and np.linalg.norm(np.cross(u, v)) > 1e-5 * np.linalg.norm(u) * np.linalg.norm(v): Q.append(b)
    return Q + [P[-1]]
def rod(k):
    """how high the rod of a box goes: to the slab or the beam's concrete right over it; None where something else is over it (its conduits' hangers hold it)"""
    m = [j for j in near(np.array([X[k] - .04, BOX[2] + .01, Z[k] - .04]), np.array([X[k] + .04, 274, Z[k] + .04])) if not T[j].startswith(('run:', 'box:'))]; j = min(m, key=lambda j: A[j][1], default=None)
    return round(float(A[j][1]), 4) if j is not None and re.match(r'arch:b3|str:b3', T[j]) and A[j][1] > BOX[2] + .05 else None
num = lambda P: [[round(float(v), 4) for v in p] for p in clean(P)]
json.dump({'src': 'tools/plans/b4_wires.py (E-A-4 rev 1: which light is joined to which; the ways ASSUMED)', 'box': [round(v, 4) for v in BOX], 'lights': [[k, X[k], Z[k], rod(k)] for k in N], 'vt': [[k, X[2000 + k], Z[2000 + k]] for k in range(18)],
           'walls': [[X[1000 + n], Z[1000 + n], n] for n in [*SW, 40, 41]], 'free': [[X[3040], Z[3040]]], 'runs': [[n, num(P)] for n, P in OUT], 'down': [[n, num(P)] for n, P in DOWN]}, open(os.path.join(ROOT, 'data/tower_a/b4_wires.json'), 'w', encoding='utf-8', newline='\n'), indent=0)
