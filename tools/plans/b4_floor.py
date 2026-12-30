"""v2.20.16 (the user: "can we make sure the outlets that have conduits dropping to the floor are properly run through encased cable trays / conduit lines?"): the receptacles' conduits in B4's slab -> data/tower_a/b4_floor.json
  (src/building/b4_elec.ts draws them).  E-A-4 rev 1 writes each receptacle's circuit of RPCSL3A and draws its conduit in long dashes, "conduit run concealed in floor" (E-A-1); its ways are curves there, so: from the panel in closet C
  down into the slab, from outlet to outlet, straight under the floor as they are laid before a slab is poured, a bend only round what is in the way.  A circuit is a chain, each outlet's box with one conduit in and one on; each circuit
  has a level of its own in the slab (15" thick), so that they can cross; the corridor's cleaning receptacles stand in finished walls: theirs go up inside them.  Order and ways ASSUMED.
  python tools/plans/b4_floor.py <SITE>      (SITE: the folder with mep_check.ts's fine.tsv)"""
import itertools, json, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, '..', '..')); D = json.load(open(os.path.join(ROOT, 'data/tower_a/b4_elec.json'), encoding='utf-8'))['wall']
G, X0, R = .125, -106., 1.05 / 24; N = int(212 / G); SOLID = re.compile(r'^arch:b4:slab$'); SKIP = re.compile(r'^(arch:b4:(slab|pad|band|edge)|arch:paint|slurry|elec:b4:wire:floor)|:hanger')
CIRC = {3: 263.105, 6: 263.196, 1: 263.287, 2: 263.378, 4: 263.469}      # (a circuit's level: all five over the steel's tops; 6: the cleaning receptacles', 6, 8 and 10 in one conduit)
rows = [(p[0], [float(v) for v in p[2:8]]) for p in (l.rstrip('\n').split('\t') for l in open(os.path.join(sys.argv[1], 'fine.tsv'), encoding='utf-8'))]
ix = lambda v, up=False: int(np.clip(np.ceil((v - X0) / G) if up else np.floor((v - X0) / G), 0, N))
def raster(y):
    """where a conduit's middle may be at this height: in the slab, an inch and a half from its edges, clear of steel and of what goes through"""
    ok = np.zeros((N, N), bool); e = y - 302
    for t, b in rows:
        if SOLID.match(t) and b[1] < e - R - .03 and b[4] > e + R + .1: ok[ix(b[0]):ix(b[3], 1), ix(b[2]):ix(b[5], 1)] = True
    hole = ~ok; m = 1
    for dx, dz in itertools.product(range(-m, m + 1), repeat=2): ok &= ~np.roll(np.roll(hole, dx, 0), dz, 1)
    r = R + .05
    for t, b in rows:
        if b[1] < e + r and b[4] > e - r and not SKIP.search(t): ok[ix(b[0] - r):ix(b[3] + r, 1), ix(b[2] - r):ix(b[5] + r, 1)] = False
    return ok
def clear(ok, p, q):
    n = max(2, int(np.hypot(q[0] - p[0], q[1] - p[1]) / (G / 2))); t = np.linspace(0, 1, n); return ok[((p[0] + (q[0] - p[0]) * t - X0) / G).astype(int), ((p[1] + (q[1] - p[1]) * t - X0) / G).astype(int)].all()
def turn(a, b, c):
    u, v = np.subtract(b, a), np.subtract(c, b); return float(np.degrees(np.arccos(np.clip(u @ v / np.linalg.norm(u) / np.linalg.norm(v), -1, 1))))
def gap(a, b):
    """the least distance of two stretches on the plan"""
    side = lambda p, q, r: (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    if side(*a, b[0]) * side(*a, b[1]) < 0 and side(*b, a[0]) * side(*b, a[1]) < 0: return 0.
    def pt(p, u, v): t = np.clip((p - u) @ (v - u) / max(1e-9, (v - u) @ (v - u)), 0, 1); return np.linalg.norm(p - u - t * (v - u))
    return min(pt(b[0], *a), pt(b[1], *a), pt(a[0], *b), pt(a[1], *b))
def way(ok, p, q, mid, old=()):
    """from p to q: straight, else by one place, by two, by more; never nearer to the circuit's own runs so far (old) than their size"""
    good = lambda P: all(gap(a, b) >= NEAR for a in zip(map(np.array, P), map(np.array, P[1:])) for b in old)
    if clear(ok, p, q) and good([p, q]): return [p, q]
    d = lambda a, b: float(np.hypot(a[0] - b[0], a[1] - b[1])); see = [m for m in mid if d(p, m) > 1.2 and clear(ok, p, m)]; end = [m for m in mid if d(q, m) > 1.2 and clear(ok, m, q)]; both = {m for m in set(see) & set(end) if turn(p, m, q) < 92}
    both = sorted(both, key=lambda m: d(p, m) + d(m, q))
    for m in both[:30] + both[30:600:12] + both[600::60]:
        if good([p, m, q]): return [p, m, q]
    see.sort(key=lambda m: d(p, m) + d(m, q)); end.sort(key=lambda m: d(p, m) + d(m, q)); best = None
    for a, b in itertools.product(see[:40] + see[40::max(1, len(see) // 90)], end[:40] + end[40::max(1, len(end) // 90)]):
        c = d(p, a) + d(a, b) + d(b, q)
        if d(a, b) > 1.2 and (best is None or c < best[0]) and turn(p, a, b) < 92 and turn(a, b, q) < 92 and clear(ok, a, b) and good([p, a, b, q]): best = (c, [p, a, b, q])
    if best: return best[1]
    K = [p, *mid[:900], q]; far = {0: 0.}; back, done = {}, set()      # (farther round: from place to place)
    while far:
        k = min(far, key=lambda j: far[j]); c = far.pop(k); done.add(k)
        if k == len(K) - 1:
            P = [K[k]]
            while k: k = back[k]; P.append(K[k])
            P = P[::-1]; j = 1
            while j < len(P) - 1:
                if clear(ok, P[j - 1], P[j + 1]) and (j < 2 or turn(P[j - 2], P[j - 1], P[j + 1]) < 92) and (j + 2 >= len(P) or turn(P[j - 1], P[j + 1], P[j + 2]) < 92): P.pop(j); j = max(1, j - 1)
                else: j += 1
            return P if good(P) else None
        for j, m in enumerate(K):
            if j in done or not 1.2 < d(K[k], m) < 30: continue
            if k and turn(K[back[k]], K[k], m) > 92: continue
            v = c + d(K[k], m) + 1.5
            if v < far.get(j, 1e9) and clear(ok, K[k], m): far[j] = v; back[j] = k
    return None
IN = 1 / 12; F = R + .04; SB = 2.3 * IN; OUT = []; bad = []; rng = np.random.default_rng(7)
PANEL = {c: (5.23 + .27 * k, 2.17) for k, c in enumerate((4, 3, 6, 1, 2))}
for c, y in CIRC.items():
    ok = raster(y); W = [n for n, w in enumerate(D) if w['kind'] in ('duplex', 'clean') and int(w['circuit'].split('-')[-1]) in ((6, 8, 10) if c == 6 else (c,))]
    at = {n: tuple(D[n]['at'][k] + D[n]['out'][k] * (F if D[n]['kind'] == 'duplex' else -.22) for k in (0, 2)) for n in W}; best = None      # (as b4_wires.py puts the switches'; the cleaning ones' in the wall behind them)
    def cost(o): return sum(np.hypot(*np.subtract(a, b)) for a, b in zip([PANEL[c]] + [at[n] for n in o], [at[n] for n in o]))
    for s in W:      # (the shortest chain: the nearest next, then turned about while it gets shorter)
        o = [s]
        while len(o) < len(W): o.append(min((n for n in W if n not in o), key=lambda n: np.hypot(*np.subtract(at[n], at[o[-1]]))))
        while True:
            m = min((o[:i] + o[i:j][::-1] + o[j:] for i in range(len(o)) for j in range(i + 2, len(o) + 1)), key=cost, default=o)
            if cost(m) < cost(o) - 1e-6: o = m
            else: break
        if best is None or cost(o) < cost(best): best = o
    MID = [m for m in map(tuple, np.round(rng.uniform(-104, 104, (60000, 2)), 2)) if ok[int((m[0] - X0) / G), int((m[1] - X0) / G)]]; tries = [0]
    def lay(k, place, runs):
        """the chain from its k-th outlet on; of an outlet's two conduits either may be the one that comes in"""
        if k == len(best): return runs
        n = best[k]; w = D[n]; along = np.array((abs(w['out'][2]), abs(w['out'][0]))); old = [(np.array(a), np.array(b)) for _, P in runs for a, b in zip(P, P[1:])]
        for g in (1, -1) if k < len(best) - 1 else (0,):
            q = tuple(np.array(at[n]) - along * .0625 * g); lo, hi = np.minimum(place, q) - 14, np.maximum(place, q) + 14; tries[0] += 1
            if tries[0] > 40: return None
            P = way(ok, place, q, [m for m in MID if lo[0] < m[0] < hi[0] and lo[1] < m[1] < hi[1]], old); R_ = P and lay(k + 1, tuple(np.array(at[n]) + along * .0625 * g), runs + [(n, P)])
            if R_: return R_
        return None
    for NEAR in (.115, .105, .096, .09):      # (a conduit is .0875 thick)
        tries = [0]; runs = lay(0, PANEL[c], [])
        if runs: break
    prev = 'the panel'
    if not runs: bad.append(c); print('NO WAY', c, best); continue
    up = lambda v, m: [v[0], (267 if m == 'the panel' else 264.0 if D[int(m.split()[-1])]['kind'] == 'clean' else round(265.5 - SB, 4)), v[1]]
    for n, P in runs:
        me = f'receptacle {n}'; OUT.append([f'circuit {c if c != 6 else "6, 8, 10"}: {prev} to {me}', [[round(float(t), 4) for t in v] for v in [up(P[0], prev), *[[m[0], y, m[1]] for m in P], up(P[-1], me)]]]); prev = me
    print(c, y, NEAR, best, flush=True)
L = sum(sum(np.linalg.norm(np.subtract(a, b)) for a, b in zip(p, p[1:])) for _, p in OUT); print(f'{len(OUT)} runs, {L:.0f} ft; {len(bad)} without a way'); json.dump({'src': 'tools/plans/b4_floor.py (E-A-4 rev 1: the circuits, "concealed in floor"; order and ways ASSUMED)', 'runs': OUT}, open(os.path.join(ROOT, 'data/tower_a/b4_floor.json'), 'w', encoding='utf-8', newline='\n'), separators=(',', ':'))
