"""v2.20.16 (the user: "can we make sure the outlets that have conduits dropping to the floor are properly run through encased cable trays / conduit lines?"): the receptacles' conduits in B4's slab -> data/tower_a/b4_floor.json
  (src/building/b4_elec.ts draws them).  E-A-4 rev 1 writes each receptacle's circuit of RPCSL3A and draws its conduit in long dashes, "conduit run concealed in floor" (E-A-1); its ways are curves there, so: from the panel in closet C
  down into the slab, from outlet to outlet, square to the building, no more than four quarter bends between two boxes in all but the tightest places.  A circuit is a chain, each outlet's box with one conduit in and one on; each circuit
  has a level of its own in the slab (15" thick), so that they can cross; the corridor's cleaning receptacles stand in finished walls: theirs go up inside them.  Order and ways ASSUMED.
  python tools/plans/b4_floor.py <SITE>      (SITE: the folder with mep_check.ts's fine.tsv)"""
import itertools, json, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, '..', '..')); D = json.load(open(os.path.join(ROOT, 'data/tower_a/b4_elec.json'), encoding='utf-8'))['wall']
G, X0, R = .125, -106., 1.05 / 24; N = int(212 / G); SOLID = re.compile(r'^arch:b4:slab$'); SKIP = re.compile(r'^(arch:b4:(slab|pad|band|edge)|arch:paint|slurry|elec:b4:wire:floor)|:hanger')
CIRC = {3: 263.105, 6: 263.196, 1: 263.287, 2: 263.378, 4: 263.469}      # (a circuit's level: all five over the steel's tops; 6: the cleaning receptacles', 6, 8 and 10 in one conduit)
rows = [(p[0], [float(v) for v in p[2:8]]) for p in (l.rstrip('\n').split('\t') for l in open(os.path.join(sys.argv[1], 'fine.tsv'), encoding='utf-8'))]
rows = [(t, b) for t, b in rows if b[1] < 263.6 - 302 and b[4] > 263 - 302]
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
def gap(a, b):
    """the least distance of two stretches on the plan"""
    side = lambda p, q, r: (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    if side(*a, b[0]) * side(*a, b[1]) < 0 and side(*b, a[0]) * side(*b, a[1]) < 0: return 0.
    def pt(p, u, v): t = np.clip((p - u) @ (v - u) / max(1e-9, (v - u) @ (v - u)), 0, 1); return np.linalg.norm(p - u - t * (v - u))
    return min(pt(b[0], *a), pt(b[1], *a), pt(a[0], *b), pt(a[1], *b))
BEND, LEAST = 9., 1.      # (what a bend is worth in feet of pipe; the least between two bends)
class Way:
    """v2.20.18 (the user: "the runs in the slab are atrocious ... I do not forsee the shortest possible route like that being used each time. it would've largely been done right"): square to the building: straight, with one bend, two, three or
    at most four, whatever is shortest when a bend counts as 9 ft of pipe; no slanting run"""
    def __init__(s, ok):
        bad = (~ok).astype(np.int32); s.ok = ok; s.a = np.vstack([np.zeros((1, N), np.int32), bad.cumsum(0)]); s.b = np.hstack([np.zeros((N, 1), np.int32), bad.cumsum(1)])
    def k(s, v): return np.clip(((np.asarray(v) - X0) / G).astype(int), 0, N - 1)
    def alongx(s, x0, x1, z):
        i0, i1, j = s.k(np.minimum(x0, x1)), s.k(np.maximum(x0, x1)), s.k(z); return s.a[i1 + 1, j] - s.a[i0, j] == 0
    def alongz(s, z0, z1, x):
        j0, j1, i = s.k(np.minimum(z0, z1)), s.k(np.maximum(z0, z1)), s.k(x); return s.b[i, j1 + 1] - s.b[i, j0] == 0
    def find(s, p, q, old, near):
        g = np.round(np.arange(-104, 104.01, .25), 2); (px, pz), (qx, qz) = p, q; C = []
        def add(P):
            P = [P[0]] + [v for u, v in zip(P, P[1:]) if abs(u[0] - v[0]) + abs(u[1] - v[1]) > 1e-6]; C.append((sum(abs(u[0] - v[0]) + abs(u[1] - v[1]) for u, v in zip(P, P[1:])) + BEND * (len(P) - 2), [tuple(map(float, v)) for v in P]))
        far = lambda u, v: np.abs(np.asarray(u) - v) >= LEAST
        if abs(px - qx) < 1e-6 and s.alongz(pz, qz, px) or abs(pz - qz) < 1e-6 and s.alongx(px, qx, pz): add([p, q])
        if far(px, qx) and far(pz, qz):
            if s.alongx(px, qx, pz) and s.alongz(pz, qz, qx): add([p, (qx, pz), q])
            if s.alongz(pz, qz, px) and s.alongx(px, qx, qz): add([p, (px, qz), q])
        for x in g[far(g, px) & far(g, qx) & s.alongx(px, g, pz) & s.alongz(pz, qz, g) & s.alongx(g, qx, qz)] if far(pz, qz) else (): add([p, (x, pz), (x, qz), q])
        for z in g[far(g, pz) & far(g, qz) & s.alongz(pz, g, px) & s.alongx(px, qx, g) & s.alongz(g, qz, qx)] if far(px, qx) else (): add([p, (px, z), (qx, z), q])
        def pick():      # (the best that comes in along x, the best along z: the next conduit has to leave beside it)
            R_ = {}
            for c, P in sorted(C, key=lambda c: c[0])[:3000]:
                k = abs(P[-1][0] - P[-2][0]) > 1e-6
                if k not in R_ and all(gap(a, b) >= near for a in zip(map(np.array, P), map(np.array, P[1:])) for b in old): R_[k] = (c, P)
                if len(R_) == 2: break
            return list(R_.values())
        r = pick()
        if r: return r      # (two bends or fewer)
        xs = g[far(g, px) & s.alongx(px, g, pz)]; zs = g[far(g, qz) & s.alongz(g, qz, qx)]      # (three bends: out along x, over along z, in along z)
        for x in xs[far(xs, qx)][::2]:
            for z in zs[far(zs, pz)][::2]:
                if s.alongz(pz, z, x) and s.alongx(x, qx, z): add([p, (x, pz), (x, z), (qx, z), q])
        zt = g[far(g, pz) & s.alongz(pz, g, px)]; xt = g[far(g, qx) & s.alongx(g, qx, qz)]
        for z in zt[far(zt, qz)][::2]:
            for x in xt[far(xt, px)][::2]:
                if s.alongx(px, x, z) and s.alongz(z, qz, x): add([p, (px, z), (x, z), (x, qz), q])
        r = pick()
        if r: return r
        if True:      # (four)
            for x in xs[::4]:
                for y in xt[::4]:
                    if not far(x, y): continue
                    for z in g[far(g, pz) & far(g, qz) & s.alongz(pz, g, x) & s.alongx(x, y, g) & s.alongz(g, qz, y)][::3]: add([p, (x, pz), (x, z), (y, z), (y, qz), q])
            for z in zt[::4]:
                for y in zs[::4]:
                    if not far(z, y): continue
                    for x in g[far(g, px) & far(g, qx) & s.alongx(px, g, z) & s.alongz(z, y, g) & s.alongx(g, qx, y)][::3]: add([p, (px, z), (x, z), (x, y), (qx, y), q])
        return pick()
IN = 1 / 12; F = R + .04; SB = 2.3 * IN; OUT = []; bad = []; prev = ''
PANEL = {c: (5.23 + .27 * k, 2.17) for k, c in enumerate((4, 3, 6, 1, 2))}
if len(sys.argv) < 3:      # (each circuit by itself, all at once)
    import subprocess, tempfile; T = tempfile.mkdtemp(); PS = [(c, subprocess.Popen([sys.executable, __file__, sys.argv[1], str(c), os.path.join(T, f'{c}.json')])) for c in CIRC]
    for c, q in PS: q.wait(); part = json.load(open(os.path.join(T, f'{c}.json'))); OUT += part['runs']; bad += part['bad']
    CIRC = {}
else: CIRC = {int(sys.argv[2]): CIRC[int(sys.argv[2])]}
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
    R0 = Way(ok); tries = [0]
    def lay(k, place, runs):
        """the chain from its k-th outlet on; of an outlet's two conduits either may be the one that comes in"""
        if k == len(best): return runs
        n = best[k]; w = D[n]; along = np.array((abs(w['out'][2]), abs(w['out'][0]))); old = [(np.array(a), np.array(b)) for _, P in runs for a, b in zip(P, P[1:])]; L = []
        for g in (1, -1) if k < len(best) - 1 else (0,):
            q = tuple(float(v) for v in np.array(at[n]) - along * .0625 * g); tries[0] += 1
            if tries[0] > 60: return None
            r = R0.find(place, q, old, NEAR); L += [(c_, g, P_) for c_, P_ in r]
            if r: pass
            elif len(sys.argv) > 4: print('  no way', c, 'to', n, [round(v, 2) for v in place], [round(v, 2) for v in q], NEAR, tries[0], flush=True)
        for _, g, P in sorted(L, key=lambda v: v[0]):
            R_ = lay(k + 1, tuple(float(v) for v in np.array(at[n]) + along * .0625 * g), runs + [(n, P)])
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
    print(c, y, NEAR, best, 'bends in the slab', [len(P) - 2 for _, P in runs], flush=True)
if len(sys.argv) > 3: json.dump({'runs': OUT, 'bad': bad}, open(sys.argv[3], 'w')); sys.exit()
L = sum(sum(np.linalg.norm(np.subtract(a, b)) for a, b in zip(p, p[1:])) for _, p in OUT); print(f'{len(OUT)} runs, {L:.0f} ft; {len(bad)} without a way'); json.dump({'src': 'tools/plans/b4_floor.py (E-A-4 rev 1: the circuits, "concealed in floor"; order and ways ASSUMED)', 'runs': OUT}, open(os.path.join(ROOT, 'data/tower_a/b4_floor.json'), 'w', encoding='utf-8', newline='\n'), separators=(',', ':'))
