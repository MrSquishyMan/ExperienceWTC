"""v2.21.5: the receptacles' conduits in a level's slab ("conduit run concealed in floor", E-A-1), for every level from B3 up (b4_floor.py, which has its own copy, made this): from the panel in closet C down into the slab, from outlet to
  outlet, square to the building, as few bends as it finds (four quarters between two boxes, five or six where walls and shafts stand in the way); a circuit is a chain, each outlet's box with one conduit in and one on; order and ways ASSUMED (the sheet draws curves).  B3's slab is 4 1/2" at its
  thinnest, no room for a level to each circuit as in B4's: two levels, the circuits on one level clear of each other (tried in many orders).  A level's file (b3_floor.py ...) calls lay(o):
  floor; elec, out (in data/tower_a); src; site (site_dump.ts's file); slab (tag); skip (tags not in the way); levels; circ [[name, the level tried first, [the outlets, by their numbers in elec's wall], (x, z) at the panel, El of its foot, (a sixth word: on no other level)]]"""
import itertools, json, os, re, time
import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
G, X0, R = .125, -106., 1.05 / 24; N = int(212 / G); IN = 1 / 12; F = R + .04; SB = 2.3 * IN
ix = lambda v, up=False: int(np.clip(np.ceil((v - X0) / G) if up else np.floor((v - X0) / G), 0, N))
def gap(a, b):
    """the least distance of two stretches on the plan"""
    side = lambda p, q, r: (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    if side(*a, b[0]) * side(*a, b[1]) < 0 and side(*b, a[0]) * side(*b, a[1]) < 0: return 0.
    def pt(p, u, v): t = np.clip((p - u) @ (v - u) / max(1e-9, (v - u) @ (v - u)), 0, 1); return np.linalg.norm(p - u - t * (v - u))
    return min(pt(b[0], *a), pt(b[1], *a), pt(a[0], *b), pt(a[1], *b))
BEND, LEAST = 9., 1.      # (what a bend is worth in feet of pipe; the least between two bends)
class Way:
    """square to the building, the shortest way when a bend counts as 9 ft of pipe (B4's rule, the user's: v2.20.18): over a net of lines a foot apart and the two ends' own lines"""
    def __init__(s, ok):
        bad = (~ok).astype(np.int32); s.a = np.vstack([np.zeros((1, N), np.int32), bad.cumsum(0)]); s.b = np.hstack([np.zeros((N, 1), np.int32), bad.cumsum(1)])
    def k(s, v): return np.clip(((np.asarray(v) - X0) / G).astype(int), 0, N - 1)
    def find(s, p, q, old, near, shut=()):
        """the best that comes in along x, the best along z (the next conduit has to leave beside it), clear of the circuit's earlier runs and of the rectangles `shut` (the other circuits)"""
        def lines(u, v): g = np.arange(-104, 104.01, 1.); return np.unique(np.concatenate([g[(np.abs(g - u) >= LEAST) & (np.abs(g - v) >= LEAST)], [u, v]]))
        X, Z = lines(p[0], q[0]), lines(p[1], q[1]); nx, nz = len(X), len(Z); I, J = s.k(X), s.k(Z); A = np.arange(nx * nz).reshape(nx, nz)
        ax = s.a[I[1:, None] + 1, J[None, :]] - s.a[I[:-1, None], J[None, :]] == 0; az = s.b[I[:, None], J[None, 1:] + 1] - s.b[I[:, None], J[None, :-1]] == 0      # (free from line to line)
        for x0, z0, x1, z1 in shut:
            ax[max(0, np.searchsorted(X, x0, 'right') - 1):np.searchsorted(X, x1), np.searchsorted(Z, z0, 'right'):np.searchsorted(Z, z1)] = False
            az[np.searchsorted(X, x0, 'right'):np.searchsorted(X, x1), max(0, np.searchsorted(Z, z0, 'right') - 1):np.searchsorted(Z, z1)] = False
        dx = np.broadcast_to(np.diff(X)[:, None], ax.shape)[ax]; dz = np.broadcast_to(np.diff(Z)[None, :], az.shape)[az]; n = nx * nz      # (nodes: a crossing, going along x; the same, going along z)
        f = np.concatenate([A[:-1][ax], A[:, :-1][az] + n, A.ravel()]); t = np.concatenate([A[1:][ax], A[:, 1:][az] + n, A.ravel() + n]); M = csr_matrix((np.concatenate([dx, dz, np.full(n, BEND)]), (f, t)), shape=(2 * n, 2 * n))
        i0, j0, i1, j1 = np.searchsorted(X, p[0]), np.searchsorted(Z, p[1]), np.searchsorted(X, q[0]), np.searchsorted(Z, q[1]); S, E = A[i0, j0], A[i1, j1]; D_, P_ = dijkstra(M, directed=False, indices=[S, S + n], return_predecessors=True); R_ = {}
        for a in (0, 1):
            for e in (0, 1):
                c, u = D_[a][E + e * n], E + e * n
                if not np.isfinite(c): continue
                W = [u]
                while W[-1] != S + a * n: W.append(P_[a][W[-1]])
                C = [(float(X[(w % n) // nz]), float(Z[(w % n) % nz])) for w in W[::-1]]; C = [C[0]] + [v for u_, v in zip(C, C[1:]) if u_ != v]
                C = [C[0]] + [v for u_, v, w in zip(C, C[1:], C[2:]) if not (u_[0] == v[0] == w[0] or u_[1] == v[1] == w[1])] + C[-1:]
                if len(C) < 2 or any(gap(g, h) < near for g in zip(map(np.array, C), map(np.array, C[1:])) for h in old): continue
                k = C[-1][0] != C[-2][0]
                if k not in R_ or c < R_[k][0]: R_[k] = (c, C)
        return list(R_.values())
def raster(rows, o, y, laid):
    """where a conduit's middle may be at this height: in the slab, clear of its edges, of steel, of what goes through, of what lies there already"""
    ok = np.zeros((N, N), bool); solid = re.compile(o['slab'])
    for t, b in rows:
        if solid.match(t) and b[1] < y - R - .05 and b[4] > y + R + .06: ok[ix(b[0]):ix(b[3], 1), ix(b[2]):ix(b[5], 1)] = True
    hole = ~ok
    for dx, dz in itertools.product((-1, 0, 1), repeat=2): ok &= ~np.roll(np.roll(hole, dx, 0), dz, 1)
    r = R + .04; skip = re.compile(o['skip'])
    for t, b in rows:
        if b[1] < y + R + .004 and b[4] > y - R - .004 and not skip.search(t): ok[ix(b[0] - r):ix(b[3] + r, 1), ix(b[2] - r):ix(b[5] + r, 1)] = False
    q = 2 * R + .02
    for a, b in laid: ok[ix(min(a[0], b[0]) - q):ix(max(a[0], b[0]) + q, 1), ix(min(a[1], b[1]) - q):ix(max(a[1], b[1]) + q, 1)] = False
    return ok
def chain(at, start):
    """the shortest chains, the best four: the nearest next, then turned about while it gets shorter"""
    def cost(o): return sum(np.hypot(*np.subtract(a, b)) for a, b in zip([start] + [at[n] for n in o], [at[n] for n in o]))
    L = []
    for s in at:
        o = [s]
        while len(o) < len(at): o.append(min((n for n in at if n not in o), key=lambda n: np.hypot(*np.subtract(at[n], at[o[-1]]))))
        while True:
            m = min((o[:i] + o[i:j][::-1] + o[j:] for i in range(len(o)) for j in range(i + 2, len(o) + 1)), key=cost, default=o)
            if cost(m) < cost(o) - 1e-6: o = m
            else: break
        if o not in L: L.append(o)
    return sorted(L, key=cost)[:4]
def attempt(o, D, rows, base, order, lvs):
    """all the circuits, one after another, each on the first of its levels where there is a way"""
    FL = o['floor']; OUT, bad, laid = [], [], {y: [] for y in base}
    # (the panels' and the outlets' own drops through the slab: nothing of another circuit across them)
    face = {n: tuple(w['at'][k] + w['out'][k] * (F if w['kind'] != 'clean' else -.22) for k in (0, 2)) for n, w in enumerate(D)}; drops = [(p, i) for i, c in enumerate(o['circ']) for p in [c[3]] + [face[n] for n in c[2]]]
    for i in order:
        name, _, W, start, foot = o['circ'][i][:5]; at = {n: face[n] for n in W}; ends = [start, *at.values()]; others = [((p[0] - .02, p[1] - .02), (p[0] + .02, p[1] + .02)) for p, j in drops if j != i and min(np.hypot(p[0] - q[0], p[1] - q[1]) for q in ends) > .1]; chains = chain(at, start); runs = None
        for best, y in ((b, y) for b in chains for y in lvs[i]):
            q_ = 2 * R + .012; shut = [(min(u[0], v[0]) - q_, min(u[1], v[1]) - q_, max(u[0], v[0]) + q_, max(u[1], v[1]) + q_) for u, v in laid[y] + others]
            back = {m: None if D[m]['kind'] == 'clean' else [f(at[m][j] - D[m]['out'][2 * j] * v + s * abs(D[m]['out'][2 - 2 * j]) * .1 for v in (.05, .15)) for f, s in ((min, -1), (max, 1)) for j in (0, 1)] for m in W}      # (v2.21.5: none under its outlet's own wall: the bend up would come out inside the block)
            R0 = base[y]; tries = [0]
            def go(k, place, done):
                """the chain from its k-th outlet on; of an outlet's two conduits either may be the one that comes in"""
                if k == len(best): return done
                n = best[k]; w = D[n]; along = np.array((abs(w['out'][2]), abs(w['out'][0]))); front = np.array((w['out'][0], w['out'][2])); old = [(np.array(u), np.array(v)) for _, P in done for u, v in zip(P, P[1:])]; seen = set()
                for way in (None, front, along, -along):      # (the best way; then one that does not come from the room, from the one side, from the other)
                    L = []
                    for g in (1, -1) if k < len(best) - 1 else (0,):
                        q = tuple(float(v) for v in np.array(at[n]) - along * .0625 * g); tries[0] += 1
                        if tries[0] > 60: return None
                        no = [b for b in (back[n], back.get(best[k - 1]) if k else None) if b]
                        if way is not None: c_ = np.array(q) + way * .1; no.append([c_[0] - .05, c_[1] - .05, c_[0] + .05, c_[1] + .05])
                        L += [(c, g, P) for c, P in R0.find(place, q, old, .092, shut + no) if str(P) not in seen]      # (a conduit is .0875 thick)
                    seen |= {str(P) for _, _, P in L}
                    for _, g, P in sorted(L, key=lambda v: v[0]):
                        T = go(k + 1, tuple(float(v) for v in np.array(at[n]) + along * .0625 * g), done + [(n, P)])
                        if T: return T
                if not seen: far.add((name, n, y))
                return None
            runs = go(0, start, [])
            if runs: break
        if not runs: bad.append(name); continue
        # (a jog of an inch before a rise has no room for a bend: the stretch lies that much askew instead)
        runs = [(n, [p for j, p in enumerate(P) if j in (0, len(P) - 1) or not (np.hypot(*np.subtract(p, P[j + 1])) < .2 or (j == 1 and np.hypot(*np.subtract(p, P[0])) < .2))]) for n, P in runs]
        prev = 'the panel'
        for n, P in runs:
            k = D[n]['kind']; me = f'receptacle {n}'; top = FL if k == 'clean' else round(D[n]['at'][1] - SB, 4); u = foot if prev == 'the panel' else up
            OUT.append([f'circuit {name}: {prev} to {me}', [[round(float(t), 4) for t in v] for v in [(P[0][0], u, P[0][1]), *[(m[0], y, m[1]) for m in P], (P[-1][0], top, P[-1][1])]]]); prev, up = me, top; laid[y] += list(zip(P, P[1:]))
    return OUT, bad
far = set()
def feet(OUT): return sum(sum(np.linalg.norm(np.subtract(u, v)) for u, v in zip(p, p[1:])) for _, p in OUT)
def bends(OUT): return sum(len(p) - 4 for _, p in OUT)
def many(OUT): return sum(max(0, len(p) - 6) for _, p in OUT)      # (bends over the four quarters between two boxes)
def write(o, OUT): json.dump({'src': o['src'], 'runs': OUT}, open(os.path.join(ROOT, 'data/tower_a', o['out']), 'w', encoding='utf-8', newline='\n'), indent=0)
def pick(o, b):
    """the best of those that ran at once"""
    import glob
    c, OUT, bad = min((json.load(open(f)) for f in glob.glob(b + '.*')), key=lambda v: v[0]); write(o, OUT); print(f'{len(OUT)} runs, {feet(OUT):.0f} ft, {bends(OUT)} bends in the slab, {many(OUT)} over four; without a way: {bad}'); return len(bad)
def lay(o, seconds=50):
    """tried in turn: the circuits in this order and that, on this level or that; the fewest without a way, then the fewest feet and bends"""
    D = json.load(open(os.path.join(ROOT, 'data/tower_a', o['elec']), encoding='utf-8'))['wall']; FL = o['floor']; rows = [l.rstrip('\n').split('\t') for l in open(o['site'], encoding='utf-8')]; rows = [(r[0], [float(v) + (302 if k in (1, 4) else 0) for k, v in enumerate(r[1:7])]) for r in rows]
    rows = [(t, b) for t, b in rows if b[1] < FL + .02 and b[4] > FL - 1.6]; Y = o['levels']; base = {y: Way(raster(rows, o, y, [])) for y in Y}; T0 = time.time(); best = None; seed = int(os.environ.get('SEED', 7)); G_ = np.random.default_rng(seed); n = len(o['circ']); t = 0
    while time.time() - T0 < seconds:
        order = list(range(n)) if not t and seed == 7 else list(G_.permutation(n)); lvs = [[c[1]] + [y for y in Y if y != c[1]] if not t else [Y[k] for k in G_.permutation(len(Y))] for c in o['circ']]; lvs = [[c[1]] if len(c) > 5 else v for c, v in zip(o['circ'], lvs)]; OUT, bad = attempt(o, D, rows, base, order, lvs); t += 1; c = (len(bad), feet(OUT) + BEND * bends(OUT) + 60 * many(OUT))
        if best is None or c < best[0]: best = (c, OUT, bad); print(t, 'without a way:', bad, f'{feet(OUT):.0f} ft, {bends(OUT)} bends', flush=True)
    _, OUT, bad = best
    if bad: print('   where:', sorted({f for f in far if f[0] in bad}))
    if os.environ.get('BEST'):      # (several of these at once, each with its own SEED: the best is kept)
        b = os.environ['BEST']; json.dump([best[0], OUT, bad], open(f'{b}.{seed}', 'w')); print(seed, best[0], many(OUT), 'bends too many,', t, 'tried'); return len(bad)
    print(f'{len(OUT)} runs, {feet(OUT):.0f} ft, {bends(OUT)} bends in the slab; {len(bad)} without a way; {t} tried'); write(o, OUT); return len(bad)
