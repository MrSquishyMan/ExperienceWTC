"""v2.21.5: the conduits of a level's lights, exposed under the steel over it, for every level from B3 up (b4_wires.py, which has its own copy, made this): from box to box right under the beams, a box beside each light on a rod of
  its own, a flexible whip to it (RULES 164, 167, 189; the user on B4: "theyd have still been mounted to the ceiling").  A level's file (b3_wires.py ...) says which light is joined to which, off its sheet, and calls lay(o):
  floor; elec, out (in data/tower_a); src; site (site_dump.ts's file); skip, walls, roof (tags: not looked at; masonry it goes through; what a rod is fixed to); links {circuit: [((x, z), (x, z)), ...]}, a light by its place on the sheet;
  beside {switch: light}: a row that comes to a switch; own_x {light: x}, own_z {light: z}; shut: rectangles x0, z0, x1, z1 that no conduit crosses (the pits); hand {(light, light): [corners, ...]}, a corner (x or 0: as before, z or 0, or 'b': the second light's), (None, None): the second light's x; more(api): the other nodes and links; home(api): [circuit, node, the x in the wall]; down(api): what runs along walls"""
import collections, itertools, json, os, re, sys
import numpy as np
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
def row(z, *xs): return [((a, z), (b, z)) for a, b in zip(xs, xs[1:])]
def col(x, *zs): return [((x, a), (x, b)) for a, b in zip(zs, zs[1:])]
def lay(o):
    R = 1.05 / 24; GAP = .004; DY = o['floor'] - 264; SLAB = o['floor'] + 10; IN = 1 / 12      # (3/4" conduit; heights as written on B4, a level up by DY)
    D = json.load(open(os.path.join(ROOT, 'data/tower_a', o['elec']), encoding='utf-8')); L, W_, CEIL = D['lights'], D['wall'], D['ceil']
    def light(x, z):
        k = min(range(len(L)), key=lambda j: abs(L[j]['drawn'][0] - x) + 2 * abs(L[j]['drawn'][1] - z)); assert abs(L[k]['drawn'][0] - x) < .6 and abs(L[k]['drawn'][1] - z) < .6, (x, z, L[k]); return k
    LINKS = o['links']; rows = [l.rstrip('\n').split('\t') for l in open(o['site'], encoding='utf-8')]; T = [r[0] for r in rows]; A = np.array([[float(v) for v in r[1:7]] for r in rows]) + [0, 302, 0, 0, 302, 0]
    keep = np.array([not re.search(o['skip'] + r'|:mark|:hanger|^slurry', t) for t in T]) & (A[:, 1] < (273.7 + DY)) & (A[:, 4] > (270.4 + DY)); A = A[keep]; T = [t for t, k in zip(T, keep) if k]
    WALL = re.compile(o['walls']); BOX = (2 * IN, (271.995 + DY), (272.185 + DY))      # (a box: half its width, its foot and top)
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
    for x0, z0, x1, z1 in o.get('shut', ()): put([x0, 270. + DY, z0], [x1, 274. + DY, z1], 'an elevator\'s pit or hoistway')      # (v2.21.5: nothing of the lights' through them)
    def ALONG(j, p, q):
        """the run lies along this piece of a wall, not across it (v2.21.5: through a wall, never inside it)"""
        k = int(np.argmax(np.abs(q - p))); lo, hi, c = A[j][k], A[j][k + 3], (p + q) / 2
        while k != 1 and hi - lo <= 1.3:      # (a wall is made of pieces: this one with those that touch it along the run)
            a, b = c - .01, c + .01; a[k], b[k] = lo - .02, hi + .02; m = [i for i in near(a, b) if WALL.match(T[i])]; l, h = min([lo, *A[m, k]]), max([hi, *A[m, k + 3]])
            if l > lo - 1e-6 and h < hi + 1e-6: break
            lo, hi = l, h
        return k != 1 and hi - lo > 1.3
    def hits(p, q, own=(), r=R + GAP, walls=False):
        """what a conduit from p to q (straight, along an axis or 45 degrees up or down) meets; own: the tags of what it may meet; walls: the masonry too (it goes through by a sleeve)"""
        p, q = np.array(p, float), np.array(q, float); n = 1 if sum(abs(p - q) > 1e-6) <= 1 else max(2, int(np.ceil(np.abs(p - q).max() / .06))); out = set()
        for k in range(n):
            a, b = p + (q - p) * k / n, p + (q - p) * (k + 1) / n; lo, hi = np.minimum(a, b) - r, np.maximum(a, b) + r
            out.update(int(j) for j in near(lo, hi) if T[j] not in own and (walls or not WALL.match(T[j]) or ALONG(j, p, q)))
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
    LV = [(272.044 + DY), (272.052 + DY), (272.06 + DY), (272.08 + DY), (272.1 + DY), (272.12 + DY), (272.137 + DY), (272.14 + DY)]      # (over the lights' housings, 271.99 on B4; under the sprinklers' branches, 272.17; over the ducts, 272.07)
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
            sw = [W_[n]['at'][2] for n, c in o.get('beside', {}).items() if ax == 'z' and light(*c) in M]      # (a row that comes to a switch right beside it: on the switch's own line)
            for v in [v for lo, hi in LH for v in [*np.arange(lo, hi + 1e-6, .04 if ax == 'z' else .1), *(q for q in sw if lo <= q <= hi)]]:
                bad = 0
                for e in mine:
                    a, b = L[e[1]], L[e[2]]; p, q = ((a['x'], v), (b['x'], v)) if ax == 'z' else ((v, a['z']), (v, b['z'])); u, h = level(p, q, (272.137 + DY) if set(M) & EMER else (272.12 + DY) if ax == 'z' else (272.044 + DY)); bad += len({T[k] for k in h}) * 10
                    walls = hits((p[0], (272.1 + DY), p[1]), (q[0], (272.1 + DY), q[1]), walls=True); bad += 4 * len({T[k] for k in walls if WALL.match(T[k])})
                if ax == 'x':
                    for k in M:
                        bad += (3 if min(abs(v - L[k]['x'] - s) for s, _ in L[k]['stems']) < .32 else 0) + (1 if L[k]['n'] == 2 and abs(v - L[k]['x']) < .35 else 0); b = BOX; lo_, hi_ = np.array([v - b[0], b[1], Z[k] - b[0]]) - .01, np.array([v + b[0], b[2], Z[k] + b[0]]) + .01
                        bad += 8 * len({T[j] for j in near(lo_, hi_)})
                if ax == 'z':      # (nothing across the whips' way)
                    for k in M: bad += 6 * len({T[j] for j in near(np.array([L[k]['x'] - .3, L[k]['y'] + .35, min(v, L[k]['z'])]), np.array([L[k]['x'] + .3, (272.15 + DY), max(v, L[k]['z'])])) if not re.match('arch:light', T[j]) and not WALL.match(T[j])})
                    bad += 7 * sum(any(WALL.match(T[j]) for j in near(np.array([L[k]['x'] - 1.2, BOX[1], v - BOX[0] - .02]), np.array([L[k]['x'] + 1.2, BOX[2], v + BOX[0] + .02]))) for k in M)      # (v2.21.5: no box in a wall)
                    # (a line of the emergency circuit runs over lights of another: beside their boxes)
                    for e in E_:
                        if e[3] in ('row', 'jog') and e[1] in Z and e[1] not in M and abs(Z[e[1]] - v) < .245 and any(min(L[e[1]]['x'], L[e[2]]['x']) < max(L[f[1]]['x'], L[f[2]]['x']) + 4 and max(L[e[1]]['x'], L[e[2]]['x']) > min(L[f[1]]['x'], L[f[2]]['x']) - 4 for f in mine): bad += 9
                c = bad + (abs(v - want) * .3 if ax == 'x' else abs(abs(v - want) - .75) + sum(5 * min(abs(v - q), .3) for q in sw))
                if best is None or c < best[0]: best = (c, float(v))
            for k in M: S_[k] = round(best[1], 3)
    for (x, z), v in o.get('own_x', {}).items(): X[light(x, z)] = v
    for (x, z), v in o.get('own_z', {}).items(): Z[light(x, z)] = v
    for e in E_:
        if e[3] == 'col' and abs(X[e[1]] - X[e[2]]) > 1e-3: e[3] = 'jog'
    boxes = sorted({k for e in E_ for k in e[1:3]})
    for k in boxes: put([X[k] - BOX[0], BOX[1], Z[k] - BOX[0]], [X[k] + BOX[0], BOX[2], Z[k] + BOX[0]], f'box:{k}')
    def rod(k):
        """how high the rod of a box goes: to the slab or the beam's concrete right over it; None where something else is over it (its conduits' hangers hold it)"""
        m = [j for j in near(np.array([X[k] - .04, BOX[2] + .01, Z[k] - .04]), np.array([X[k] + .04, SLAB, Z[k] + .04])) if not T[j].startswith(('run:', 'box:'))]; j = min(m, key=lambda j: A[j][1], default=None)
        return round(float(A[j][1]), 4) if j is not None and re.match(o['roof'], T[j]) and A[j][1] > BOX[2] + .05 else None
    for k in boxes:      # (v2.21.5: nothing of another's through its rod and its whip: level_elec.ts)
        if k >= len(L): continue
        top_, s, x_ = rod(k), np.sign(L[k]['z'] - Z[k]), X[k] + (-1 if X[k] > L[k]['x'] else 1) * .108
        if top_: put([X[k] - .03, BOX[2], Z[k] - .03], [X[k] + .03, top_, Z[k] + .03], f'box:{k}')
        za, zb = sorted((Z[k] + s * BOX[0], L[k]['z'] - s * .18)); put([x_ - .05, L[k]['y'] + .37, za], [x_ + .05, (BOX[1] + BOX[2]) / 2 + .05, zb], f'box:{k}')
    def kick(p, q, u, own, low=False):
        """a run with one stretch over or under what is in its way, 45 degrees up and down; before and after it at whatever level is free (low: it may end as low as it went): its points"""
        k = 0 if abs(p[0] - q[0]) > abs(p[1] - q[1]) else 1; g = 1 if q[k] > p[k] else -1; at = lambda s, y: (s, y, p[1]) if k == 0 else (p[0], y, s); ax = 0 if k == 0 else 2; pl = lambda s: (s, p[1]) if k == 0 else (p[0], s)
        B1 = set(hits(at(p[k], u), at(q[k], u), own)); B0 = set(B1); best = None
        for v in LV: B0 &= set(hits(at(p[k], v), at(q[k], v), own))
        leg = lambda c, e, **w: [at(c, u), at(e, u)] if not hits(at(c, u), at(e, u), own) else profile(pl(c), pl(e), own, u, **w)
        for B in [b for n, b in enumerate((B0, B1)) if b and not (n and b == B0)]:      # (what no level clears; else all that is in the way at this one)
            a, b = min(A[j][ax] for j in B) - R, max(A[j][ax + 3] for j in B) + R
            if g < 0: a, b = b, a
            for v in np.arange((270.6 + DY), (273.4 + DY), .02):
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
    def bends(c, d, u, own):
        """the elbow at the corner c on the way to d: 4 1/4" long: not in a wall's face"""
        v = np.subtract(d, c); e = np.add(c, v / max(np.abs(v).max(), 1e-6) * min(.36, np.abs(v).max())); return any(WALL.match(T[j]) for j in hits((c[0], u, c[1]), (e[0], u, e[1]), own, walls=True))
    def path(C, own, prefer):
        """along the corners C on the plan (x, z), each corner at one level: its points"""
        for u in sorted(LV, key=lambda v: abs(v - prefer)):
            if len(C) > 2 and any(hits((c[0] - .02, u, c[1]), (c[0] + .02, u, c[1]), own, walls=True) or bends(c, d, u, own) for d_, c, e_ in zip(C, C[1:], C[2:]) for d in (d_, e_)): continue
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
                for x, z in W: C.append((b[0] if (x, z) == (None, None) else x if x else C[-1][0], (b[1] if z == 'b' else z) if z else C[-1][1]))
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
    HAND = {(light(*a), light(*b)): v for (a, b), v in o.get('hand', {}).items()}
    at = lambda n, d: tuple(W_[n]['at'][k] + W_[n]['out'][k] * d for k in (0, 1, 2))
    def node(k, x, z, half=BOX[0]):
        X[k], Z[k], HALF[k] = round(x, 4), round(z, 4), half; put([x - half, BOX[1], z - half], [x + half, BOX[2], z + half], f'box:{k}'); return k
    V = 2.3 / 24 * 2      # (a vaportight light's own round box is the conduit's box: 2.3" from its middle to its face)
    api = dict(lay=lay, light=light, node=node, at=at, wall=None, X=X, Z=Z, L=L, W=W_, CEIL=CEIL, BOX=BOX, V=V, R=R)
    MORE = o['more'](api)
    place = lambda k: f'{X[k]:.0f}, {Z[k]:.0f}'
    for name, i, j, kind in sorted(E_ + MORE, key=lambda e: (e[3] in ('ell', 'jog') and e[0][0] != 'E', 0 if e[3] == 'col' and e[0][0] != 'E' else 1 if e[0][0] == 'E' else 2)):      # (first the low lines, then the emergency circuits over them, then the rest)
        nm = f'{name}: {place(i)} to {place(j)}'; own = (f'box:{i}', f'box:{j}'); P = join(nm, i, j, kind, own, (272.137 + DY) if name[0] == 'E' else (272.12 + DY) if kind != 'col' else (272.044 + DY))
        if P: lay(nm, P)
        else: bad.append(nm); print('NO WAY', kind, nm, *[sorted({(T[q][:50], *[round(float(v), 1) for v in A[q]]) for a, b in zip(C, C[1:]) for q in hits((a[0], (272.12 + DY), a[1]), (b[0], (272.12 + DY), b[1]), own)})[:6] for C in ([(X[i], Z[i]), (X[j], Z[i]), (X[j], Z[j])], [(X[i], Z[i]), (X[i], Z[j]), (X[j], Z[j])])], sep='\n     ')
    for name, k, x in (o.get('home') or (lambda a: []))(api):
        nm = f'{name}: {place(k)} into the wall'; own = (f'box:{k}',); pr = (272.137 + DY) if name[0] == 'E' else (272.12 + DY); P = line(nm, *faces([(X[k], Z[k]), (x, Z[k])], k, None), own, pr, True)
        for d in sorted([v * g for v in np.arange(.4, 8, .2) for g in (1, -1)], key=abs) if not P else ():      # (beside its row, where the row is taken)
            g = np.sign(x - X[k])
            P = path(faces([(X[k], Z[k]), (X[k] + g, Z[k]), (X[k] + g * (1 + abs(d)), Z[k] + d), (x, Z[k] + d)], k, None), own, pr) or path(faces([(X[k], Z[k]), (X[k], Z[k] + d), (x, Z[k] + d)], k, None), own, pr)
            if P: break
        if P: lay(nm, P)
        else: bad.append(nm); print('NO WAY home', nm, [sorted({T[q][:50] for q in hits((X[k] + .2 * np.sign(x - X[k]), u, Z[k]), (x, u, Z[k]), own)}) for u in LV[::3]])
    # along the walls: down from the boxes to the switches, in the pits, the closets
    DOWN = []
    def wall(name, P, ok=()):
        """along a wall, its points given (x, El, z)"""
        h = {q for a, b in zip(P, P[1:]) for q in hits(a, b, ok, r=R + .002, walls=True)}
        if h: print('IN THE WAY', name, *sorted({(T[q][:56], *[round(float(v), 2) for v in A[q]]) for q in h})[:6], sep='\n      ')
        DOWN.append((name, [[round(float(v), 4) for v in p] for p in P]))
    api['wall'] = wall; o['down'](api)
    print(len(E_) + len(MORE) + 0, 'links,', len(bad), 'without a way;', sum(len(P) > 2 for _, P in OUT), 'not dead straight,', sum(any(abs(a[1] - b[1]) > .15 for a, b in zip(P, P[1:])) for _, P in OUT), 'over or under something;', len(DOWN), 'along walls')
    def clean(P):
        """without the points that lie on a straight line"""
        Q = [P[0]]
        for b, c in zip(P[1:], P[2:]):
            u, v = np.subtract(b, Q[-1]), np.subtract(c, b)
            if np.linalg.norm(u) > 1e-6 and np.linalg.norm(np.cross(u, v)) > 1e-5 * np.linalg.norm(u) * np.linalg.norm(v): Q.append(b)
        return Q + [P[-1]]
    def askew(P):
        """a last leg too short for a bend (the box stands an inch or two beside the run's line): the run goes over to the box's face in a shallow offset over a foot, and into the face it comes to"""
        P = [list(map(float, p)) for p in P]
        for _ in (0, 1):
            P = P[::-1]
            if len(P) > 2 and P[-1][1] == P[-2][1] == P[-3][1] and 1e-6 < np.linalg.norm(np.subtract(P[-1], P[-2])) < .3 and np.linalg.norm(np.subtract(P[-2], P[-3])) > 3:
                e = np.subtract(P[-1], P[-2]); u = np.subtract(P[-2], P[-3]); u /= np.linalg.norm(u); l = np.linalg.norm(e); vt = any(k >= 2000 and np.hypot(P[-1][0] - X[k], P[-1][2] - Z[k]) < V + .02 for k in X); h = V if vt else BOX[0]      # (a round box: into its middle)
                if any(k >= 2000 and np.hypot(P[-2][0] - X[k], P[-2][2] - Z[k]) + R < V for k in X): P = P[:-2] + [list(np.array(P[-2]) - u * h)]; continue      # (v2.21.10: its line meets the box as it is: straight into its side, a little beside its middle)
                off = e / l * (l + h - (0 if vt else .1)); c = np.array(P[-2]); face = c - u * h      # (the box's middle lies over the corner)
                P = P[:-2] + [list(face - u * 1.45), list(face - u * .45 + off), list(face + off)]
        return P
    num = lambda P: [[round(float(v), 4) for v in p] for p in askew(clean(P))]
    json.dump({'src': o['src'], 'box': [round(v, 4) for v in BOX], 'lights': [[k, X[k], Z[k], rod(k)] for k in N], 'vt': [[k, X[2000 + k], Z[2000 + k]] for k in range(len(CEIL)) if 2000 + k in X],
               'walls': [[X[1000 + n], Z[1000 + n], n] for n in range(len(W_)) if 1000 + n in X], 'free': [[X[k], Z[k]] for k in X if k >= 3000], 'runs': [[n, num(P)] for n, P in OUT], 'down': [[n, num(P)] for n, P in DOWN]}, open(os.path.join(ROOT, 'data/tower_a', o['out']), 'w', encoding='utf-8', newline='\n'), indent=0)
    return len(bad)
