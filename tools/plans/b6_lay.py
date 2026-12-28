"""v2.19.14 (the user, of v2.19.13's conduits: "hug the walls meant hug the walls, not create a jungle gym against them. you also hugged the literal ceiling by dipping the conduit in and out of the depressions to the main slab between
the beams ... just follow the paths on the plans for the equipment, and then link the appropriate lines in their appropriate order in a way that is not insane. ... ALL conduits are bends not sharp corners"): every conduit of B6 and B5
that runs overhead, laid anew as a contractor would: on ONE plane right under the beams, a layer to each system, so that lines pass one another without a bend:
  U0 the lighting circuits, U1 the emergency circuits, U2 the alarm's loops, U3 .. the home runs, feeders and filters' circuits (E-A-3 rev 1: "run up high against ceiling steel");  P0, P1 the plenum's, under B5's beams.
Each light has a box on the plane over it and a straight drop of its own; the boxes of a row stand in one line, so that the circuit runs straight from box to box (E-A-2 rev 1's rows, its circuits); where a way must turn it is a bend.
Needs SITE (mep_check.ts's fine.tsv).  Writes b6_lights_hung.json (B5's lights hung to the plane), b6_lightpower.json, b6_fire.json, b6_power.json.   PARTS=lights,fire,power (all)"""
import json, math, os, re, sys, collections, time
import numpy as np
sys.path.insert(0, os.path.dirname(__file__)); from straight import Pool, IGNORE, WALL, WELLS
SITE = os.environ['SITE'].rstrip('/') + '/'; D_ = 'data/tower_a/b6_'; R = lambda n: json.load(open(D_ + n + '.json', encoding='utf-8')); i = lambda v: v / 12; PARTS = os.environ.get('PARTS', 'lights,fire,power').split(',')
HUNG, LP, FI, PW = R('lights_hung'), R('lightpower'), R('fire'), R('power'); OD = {'0.75': 1.05, '1': 1.315, '1.25': 1.66, '1.5': 1.9, '2': 2.375, '2.5': 2.875, '3': 3.5, '3.5': 4, '4': 4.5, '2x3.5': 9}; rr = i(1.05 / 2)
U = [261.08, 260.90, 260.72, 260.54, 260.36, 260.18]; P = [253.39, 253.21]; PE = [253.0, 252.82]   # (B4's beams end at El 261.17, their seats at 261.13; B5's at 253.6, east of x 38 at 253.07)
AWAY = [262.6, 262.3, 261.9, 261.5, 260.0, 259.7, 259.4, 259.0, 258.5, 258, 257.5, 257, 256.5, 256]   # (over or under a duct that fills the plane)
AX = {'x+': (1, 0, 0), 'x-': (-1, 0, 0), 'y+': (0, 1, 0), 'y-': (0, -1, 0), 'z+': (0, 0, 1), 'z-': (0, 0, -1)}; SIDE = ('x+', 'x-', 'z+', 'z-'); go = lambda p, d, s: [round(float(p[k] + AX[d][k] * s), 4) for k in range(3)]
PAWAY = [253.2, 252.9, 252.7, 254.4, 254.9, 251.5]
MOVES = re.compile(r'^(elec|fa):b6:(wire(?!way)|conduit|jbox|box)|^arch:light')
T, A = [], []
for l in open(SITE + 'fine.tsv', encoding='utf-8'):
    p = l.split('\t')
    if MOVES.match(p[0]): continue
    b = [float(p[2]), float(p[3]) + 302, float(p[4]), float(p[5]), float(p[6]) + 302, float(p[7])]
    if b[4] > 241 and b[1] < 264: T.append(p[0]); A.append(b)
A = np.array(A); OWN = np.array([bool(re.match('^elec:b6|^fa:|^arch:sign', t)) and ':hanger' not in t for t in T]); SOL = np.array([not IGNORE.search(t) for t in T]) | OWN; WAL = np.array([bool(WALL.match(t)) for t in T]); BEAM = np.array([bool(re.match(r'(arch|str):b[45]:(slab|beam|casing|downstand|band)', t)) for t in T])
hits = lambda q, B, m=0.: (B[:, 0] < q[3] + m) & (B[:, 3] > q[0] - m) & (B[:, 1] < q[4] + m) & (B[:, 4] > q[1] - m) & (B[:, 2] < q[5] + m) & (B[:, 5] > q[2] - m)
FIX = []   # the lights: their housings and stems
def light(f):
    X = f['along'] == 'x'; bx = lambda s0, s1, o, y0, y1: [f['x'] + s0, y0, f['z'] - o, f['x'] + s1, y1, f['z'] + o] if X else [f['x'] - o, y0, f['z'] + s0, f['x'] + o, y1, f['z'] + s1]
    if f['type'][0] != 'F' or f.get('wall'): return [[f['x'] - .5, f['y'] - .1, f['z'] - .5, f['x'] + .5, f['y'] + .5, f['z'] + .5]] if f['type'][0] == 'F' or f['type'] == 'X-2' else []
    out = [bx(-2.1, 2.1, .5, f['y'], f['y'] + i(4.35)), bx(-2.02, 2.02, .177, f['y'], f['y'] + i(5.9))]
    for k, (s, y) in enumerate(f.get('stems') or []): q = bx(i(s) - .035, i(s) + .035, .035, f['y'] + .4, y); a = 2 if X else 0; g = (1 if k else -1) * i(f.get('off') or 0); q[a] += g; q[a + 3] += g; out.append(q)
    for q in f.get('rails') or []:
        c = [f['x'] + (i(q['s']) if X else 0), f['z'] + (0 if X else i(q['s']))]; lo, hi = -q['a'], q['b']; out.append([c[0] + lo, q['y'] - .15, c[1] - .08, c[0] + hi, q['y'] + .15, c[1] + .08] if q['ax'] == 'x' else [c[0] - .08, q['y'] - .15, c[1] + lo, c[0] + .08, q['y'] + .15, c[1] + hi])
        for e, t in ((lo, q['ta']), (hi, q['tb'])): x, z = (c[0] + e, c[1]) if q['ax'] == 'x' else (c[0], c[1] + e); out.append([x - .05, q['y'], z - .05, x + .05, t, z + .05])
    return out
# ---- B5's lights on the slab between the beams: hung to the plane, their boxes right on them (E-A-3 note 2: "pendant mounted"), moved aside where a pipe or a duct is
if 'lights' in PARTS:
    B0 = A[SOL]
    for f in HUNG['fixtures']:
        if f['level'] != 'B5' or f['type'][:2] != 'FD' or f.get('stems') or f['circuit'].startswith('STAIR') or f['y'] > 262 and 'was' in f: continue
        X = f['along'] == 'x'; hx, hz = (2.15, .55) if X else (.55, 2.15); y = round(U[0] - .078 - i(5.9) - .004, 4); near = B0[hits([f['x'] - 12, 260, f['z'] - 12, f['x'] + 12, 262.75, f['z'] + 12], B0)]; best = None
        for dx in np.arange(-8, 8.01, .5):
            for dz in np.arange(-8, 8.01, .5):
                x, z = f['x'] + dx, f['z'] + dz
                if best and abs(dx) + abs(dz) >= best[0] or hits([x - hx, y - .05, z - hz, x + hx, U[0] + .12, z + hz], near).any(): continue
                S = []
                for s in (16, 14, 12, 18, 10):
                    ok = []
                    for e in (-s, s):
                        cx, cz = (x + i(e), z) if X else (x, z + i(e)); h = near[hits([cx - .06, y + .5, cz - .06, cx + .06, 262.9, cz + .06], near)]; top = h[:, 1].min() if len(h) else 262.75; ok.append([e, round(float(top), 4)] if not len(h) or top > 261.15 else None)
                    if all(ok): S = ok; break
                if S: best = (abs(dx) + abs(dz), x, z, S)
        if best and best[0] > 0: print('no room for it on the plane at its own place, so it stays tight to the slab there (the user, v2.19.14: "you shouldn\'t have to move any lights to run conduit correctly"); a box beside it on the plane:', f['circuit'], f['x'], f['z']); continue
        if best: f.update(x=round(float(best[1]), 3), z=round(float(best[2]), 3), y=y, stems=best[3])
        else: print('stays where it is:', f['circuit'], f['x'], f['z'], f['y'])
for f in HUNG['fixtures']:   # (its two stems a little to either side: the conduit goes straight over it)
    if 'lights' in PARTS and f['type'][:2] == 'FD' and f.get('stems') and not f['circuit'].startswith('STAIR'): f['off'] = 0 if f.get('rails') else 1.5
for f in HUNG['fixtures']: FIX += [([*b[:4], min(b[4], f['y'] + .15), b[5]] if f['type'] == 'FH' else b, f) for b in light(f)]
B1 = np.concatenate([A[SOL & ~WAL], np.array([b for b, _ in FIX])]); BW = A[SOL & WAL]; WN = [[b[0], b[1], b[2], b[3], b[4], b[5]] for b in WELLS]
tube = lambda a, b, r=rr + .02: [min(a[k], b[k]) - r for k in range(3)] + [max(a[k], b[k]) + r for k in range(3)]
free = lambda q, B, m=0.: not hits(q, B, m).any()
PLANE = {}
def blocked(a, b):   # what a straight piece at one level costs besides its length: a wall 25, a duct in the plane 45
    y = a[1]; k = 0 if abs(a[0] - b[0]) > abs(a[2] - b[2]) else 2
    if y not in PLANE: PLANE[y] = (B1[(B1[:, 1] < y + .07) & (B1[:, 4] > y - .07)], BW[(BW[:, 1] < y + .07) & (BW[:, 4] > y - .07)], np.array(WN))
    S, W, N = PLANE[y]; q = tube(a, b); lo, hi = min(a[k], b[k]), max(a[k], b[k]); q[k] += .3; q[k + 3] -= .3
    if q[k] >= q[k + 3]: return 0
    w = W[hits(q, W)]; c = 45 * len({round(float(v) / 6) for v in S[hits(q, S)][:, k]}) + 200 * int(hits(q, N).any())
    if len(w): c += 90 if ((w[:, k + 3] - w[:, k]) > 1.75).any() else 25 * len({round(float(v) / 2) for v in (w[:, k] + w[:, k + 3]) / 2})
    return c
class Node:
    """a light, or an alarm's place: at(x, z) says whether its box can stand there, and its own connection down"""
    def __init__(s, n, c, y, x, z, tops=(), ends=(), reach=4., f=None): s.n, s.c, s.y, s.x, s.z, s.x0, s.z0, s.tops, s.ends, s.reach, s.f, s.two, s.memo = n, c, y, x, z, x, z, tops, ends, reach, f, None, {}; s.B = B1[hits([x - 9, 240, z - 9, x + 9, 264, z + 9], B1)]; s.W = BW[hits([x - 9, 240, z - 9, x + 9, 264, z + 9], BW)]; s.B = np.concatenate([s.B, s.W])
    def at(s, x, z):
        x, z = round(float(x), 3), round(float(z), 3)
        if (x, z) not in s.memo: s.memo[(x, z)] = s.look(x, z)
        return s.memo[(x, z)]
    def look(s, x, z):
        y = s.y
        if not free([x - .19, y - .07, z - .19, x + .19, y + .1, z + .19], s.B): return None
        if not s.tops and not s.ends: return (1.2 * (abs(x - s.x0) + abs(z - s.z0)), None)
        best = two = None
        for X, t, h0, h1, o, no in s.tops:   # (its housing's top: from h0 to h1 along it, at o across, at the height t)
            u, v = (x, z) if X else (z, x)
            if abs(v - o) < .09 and h0 <= u <= h1 and all(abs(u - w) > .13 for w in no):
                if t > y - .1: return (0, [])
                if free(tube([x, y - .1, z], [x, t + .08, z], rr + .005), s.B): return (0, [[x, t, z], [x, y - .08, z]])
            for u2, w2 in ([(u, 'v')] if h0 <= u <= h1 and all(abs(u - w) > .13 for w in no) else []) + ([(q, 'u') for q in (h0 + .1, (h0 + h1) / 2, h1 - .1) if all(abs(q - w) > .13 for w in no)] if abs(v - o) < .002 else []):   # a leg on the plane, then down on it
                q = [u2, y, o] if X else [o, y, u2]; L = math.dist((q[0], q[2]), (x, z))
                if L < .75 or t > y - .7: continue
                if free(tube([x, y, z], q), s.B) and free(tube(q, [q[0], t + .08, q[2]], rr + .005), s.B) and (best is None or 7 + L < best[0]):
                    d = next(e for e in SIDE if (q[0] - x) * AX[e][0] + (q[2] - z) * AX[e][2] > .1); best = (7 + L, [[q[0], t, q[2]], q, go([x, y, z], d, i(2.0))], d)
        for p, d in s.ends:   # down beside it, then in at its end (round one corner more where a duct hangs over it)
            if best is None and s.reach > 5 and y - p[1] > .7:
                a, c = x - p[0], z - p[2]; L = a * AX[d][0] + c * AX[d][2]; o = 2 if d[0] == 'x' else 0; m = go(p, d, L) if L >= .8 else None; off = abs([x, 0, z][o] - p[o])
                if m and off > .8 and free(tube([x, y - .1, z], [x, p[1], z]), s.B) and free(tube(go(p, d, .1), m), s.B) and free(tube(m, [x, p[1], z]), s.B): two = (24 + L + off, [list(p), m, [x, p[1], z], [x, y - .08, z]]) if two is None or 24 + L + off < two[0] else two
            for a, c in ((x - p[0], z - p[2]),):
                L = a * AX[d][0] + c * AX[d][2]; off = abs(a * AX[d][2]) + abs(c * AX[d][0])
                if off > .003 or L < .5 or y - p[1] < .7: continue
                if free(tube([x, y - .1, z], [x, p[1], z]), s.B) and free(tube([x, p[1], z], go(p, d, .1)), s.B) and (best is None or 8 + L < best[0]): best = (8 + L, [list(p), [x, p[1], z], [x, y - .08, z]])
        return best or two
    def cands(s, near):
        X = {s.x0 + v for v in np.arange(-s.reach, s.reach + .01, .5)} | {s.x} | {v for v, _ in near if abs(v - s.x0) <= s.reach}; Z = {s.z0 + v for v in np.arange(-s.reach, s.reach + .01, .5)} | {s.z} | {v for _, v in near if abs(v - s.z0) <= s.reach}
        for p, d in s.ends: X.add(p[0]); Z.add(p[2])
        for t in s.tops:
            if t[0]: Z.add(t[4])
            else: X.add(t[4])
        if s.ends or s.tops:   # (one bend at most: in line with an end, a side or the housing's top; every other place only where there is none such)
            ex, ez = {p[0] for p, d in s.ends} | {t[4] for t in s.tops if not t[0]}, {p[2] for p, d in s.ends} | {t[4] for t in s.tops if t[0]}
            C = [(x, z) for x in X for z in Z if x in ex or z in ez]
            if s.two is None: s.two = not any(s.at(*c) for c in C)
            if not s.two: return C
        return [(x, z) for x in X for z in Z]
def link(a, b, y):   # one stretch from box to box on the plane: its cost, its corner
    dx, dz = abs(a[0] - b[0]), abs(a[1] - b[1]); p, q = [a[0], y, a[1]], [b[0], y, b[1]]; L = dx + dz
    if min(dx, dz) < .004: return (L + blocked(p, q), None) if L > .8 else (300, None)
    if min(dx, dz) < 1.2: return (L + 70 * (1.3 - min(dx, dz)) + 40, None)
    return min(((L + 16 + blocked(p, m) + blocked(m, q), m) for m in ([b[0], y, a[1]], [a[0], y, b[1]])), key=lambda v: v[0])
def settle(N, E, passes=5):
    nb = collections.defaultdict(list)
    for u, v in E: nb[u].append(v); nb[v].append(u)
    for n in N:
        if n.at(n.x, n.z) is None:
            ok = [(n.at(x, z)[0] + abs(x - n.x0) + abs(z - n.z0), x, z) for x, z in n.cands([]) if n.at(x, z)]
            if ok: _, n.x, n.z = min(ok)
            else: n.bad = 1; print('  no place for a box:', n.n, [round(v, 2) for v in (n.x, n.y, n.z)], sorted({T[k][:50] for k in np.nonzero(hits([n.x - .3, n.y - .1, n.z - .3, n.x + .3, n.y + .1, n.z + .3], A))[0]})[:3], flush=True)
    N = [n for n in N if not getattr(n, 'bad', 0)]
    for _ in range(passes):
        moved = 0
        for n in N:
            near = [(m.x, m.z) for m in nb[n] if not getattr(m, 'bad', 0)]; C = [(n.at(x, z)[0], x, z) for x, z in n.cands(near) if n.at(x, z)]; C.sort(); best = None
            for c, x, z in C:
                if best and c >= best[0]: break
                if any(m is not n and m.y == n.y and abs(m.x - x) < .6 and abs(m.z - z) < .6 for m in N): continue
                v = c + sum(link((x, z), w, n.y)[0] for w in near)
                if best is None or v < best[0] - 1e-6: best = (v, x, z)
            if best and (best[1], best[2]) != (n.x, n.z): n.x, n.z = best[1], best[2]; moved += 1
        if not moved: break
def tree(N, home):   # the shortest tree of straight stretches, from home outwards; no box takes more than four
    IN, OUT, E, deg = [min(N, key=lambda n: abs(n.x - home[0]) + abs(n.z - home[1]) + (0 if n.y > 258 else 0))], None, [], collections.Counter(); OUT = [n for n in N if n is not IN[0]]; root = IN[0]; deg[root] = 1
    def w(a, b): dx, dz = abs(a.x - b.x), abs(a.z - b.z); m = min(dx, dz); return dx + dz + (0 if m <= 2.5 else 14) + min(60, link((a.x, a.z), (b.x, b.z), a.y)[0] - dx - dz) * (.7 if m > .01 else 1)
    memo = {}
    while OUT:
        best = None
        for a in IN:
            if deg[a] >= 4: continue
            for b in OUT:
                k = (id(a), id(b)); memo.setdefault(k, w(a, b)); v = memo[k]
                if best is None or v < best[0]: best = (v, a, b)
        _, a, b = best; E.append((a, b)); deg[a] += 1; deg[b] += 1; IN.append(b); OUT.remove(b)
    return root, E
# ---- the searchers: the building, then what is laid
S = Pool([(t, b) for t, b, k in zip(T, A.tolist(), OWN) if not k], int(os.environ.get('POOL', 8))); [S.put(b, 2) for b, k in zip(A.tolist(), OWN) if k]; [S.put(b, 3 if .3 < min(b[3] - b[0], b[5] - b[2]) < .36 else 0) for b, _ in FIX]
for t, b in zip(T, A.tolist()):   # (the user, of v2.19.13's F-SPAL-3 at the waist across B5's floor: over that floor nothing runs across lower than the beams' own zone)
    if t.startswith('arch:b5:slab') and 249 < b[4] < 255.6 and b[3] - b[0] > .4 and b[5] - b[2] > .4:   # (not in closet C and the pipe space beside it)
        X0, Z0, X1, Z1 = -3., 1.3, 14.5, 11.3
        for a0, c0, a1, c1 in ((b[0], b[2], min(b[3], X0), b[5]), (max(b[0], X1), b[2], b[3], b[5]), (max(b[0], X0), b[2], min(b[3], X1), min(b[5], Z0)), (max(b[0], X0), max(b[2], Z1), min(b[3], X1), b[5])):
            if a1 > a0 and c1 > c0: S.put([a0, b[4] + .1, c0, a1, 260.08, c1], 4)
S.put([-12.98, 226, -1.95, -3.93, 262.75, 6.4], 0)   # (F.E. 50's way: its car goes there)
def lay(q, id): r = OD[q['size']] / 24; [S.put([min(a[k], b[k]) - r for k in range(3)] + [max(a[k], b[k]) + r for k in range(3)], 2, id) for a, b in zip(q['pts'], q['pts'][1:])]
def straight(P): return [v for j, v in enumerate(P) if not 0 < j < len(P) - 1 or any((abs(v[z] - P[j - 1][z]) > 1e-6) != (abs(P[j + 1][z] - v[z]) > 1e-6) for z in range(3))]
from straight import way
T0 = time.time(); JOBS = []   # name, size, A(), E(), levels, extra
def job(name, size, A_, E_, levels, tag, away=AWAY, **o): JOBS.append(dict(name=name, size=size, A=A_, E=E_, levels=levels, tag=tag, away=away, o=o))
USED = collections.defaultdict(set)
def ports(q):   # a node's ways in that are free still
    if isinstance(q, Node): return [[go([q.x, q.y, q.z], d, q.h), d] for d in SIDE if d not in USED[q]]
    return q
def pj(j):   # a circuit's way home comes under its box and turns up into it
    A_, E_ = ports(j['A']), ports(j['E'])
    if j['tag'] == 'home' and isinstance(j['E'], Node) and j['E'].y > 256 and 'y-' not in USED[j['E']]: E_ = E_ + [[go([j['E'].x, j['E'].y, j['E'].z], 'y-', .08), 'y-']]
    if j['tag'] == 'fire' and isinstance(j['A'], Node) and isinstance(j['E'], Thru) and 'y-' not in USED[j['A']]: A_ = A_ + [[go([j['A'].x, j['A'].y, j['A'].z], 'y-', .08), 'y-']]   # (a detector's: out of the box's bottom too)
    return A_, E_
def seek(j, s, hard=0):
    A_, E_ = pj(j); r = OD[j['size']] / 24 + .006
    if not A_ or not E_: return None
    for lv, side, lim, bend in ((j['levels'], 4, 6e4, 14), *(((j['levels'] + [v for v in j['away'] if v >= 259.9], 14, 3e5, 12),) if min(j['levels']) > 259.9 else ()), (j['levels'] + j['away'], 5, 2e5, 14), (j['levels'] + j['away'], 14, 2.5e6 if j['tag'] in ('home', 'power') else 5e5, 10)) + (((j['levels'] + j['away'], 30, 6e6, 8),) if hard else ((sorted({*j['levels'], *(v for v in j['away']), 253.39, 253.21, 252.5, 250.457, 249.5, 249.24, 248.88, 248.12, 261.08, 261.3, 261.5, 260.0, 259.5, 259, 258, 257, 256}, key=lambda v: (v not in j['levels'], v)), 16, 2.5e6, 10), (sorted({*j['levels'], *j['away'], 260, 259, 258, 257, 256}, reverse=True), 15, 1e6, 10))):
        got = way(s, A_, E_, r, lv, side, bend, limit=lim, near=.42 if side != 16 else .1, grid=1.5 if side > 4 else 0, only=True, body=0, low=0, loose=1, span=1 if side != 16 else .5, fall=1.1, wall=25, stay=.4, hurry=1.15 if side < 5 else 1.7)
        if got: return got
    return None
def why(j):
    A_, E_ = ports(j['A']), ports(j['E'])
    if not A_ or not E_: return f'(no free side: {len(A_)}, {len(E_)})'
    a, b = min(((a[0], b[0]) for a in A_ for b in E_), key=lambda v: math.dist(*v)); q = tube(a, b); L = [[x, y] for x, y in S.laid if all(q[k] < x[k + 3] and q[k + 3] > x[k] for k in range(3))]
    return [round(v, 2) for v in a], [round(v, 2) for v in b], sorted({T[k][:40] for k in np.nonzero(hits(q, A))[0]})[:4], [y for x, y in L][:4], sum(all(q[k] < x[k + 3] and q[k + 3] > x[k] for k in range(3)) for x, _ in FIX)
def run():
    global JOBS
    out = []; k = 0; lost = []; JOBS.sort(key=lambda j: (-OD[j['size']], j['o'].get('late', 0), 0 if isinstance(j['A'], Node) and isinstance(j['E'], Node) and min(abs(j['A'].x - j['E'].x), abs(j['A'].z - j['E'].z)) < .005 else 1, sum(abs(a - b) for a, b in zip((ports(j['A']) or [[[0] * 3]])[0][0], (ports(j['E']) or [[[0] * 3]])[0][0]))))
    while k < len(JOBS):
        part = JOBS[k:k + 8]; k += len(part); t0 = time.time(); n0, G = S.ahead([lambda s, j=j: seek(j, s) for j in part])
        if time.time() - t0 > 4: print(f'   {time.time() - t0:.0f} s for', [j['name'] for j in part], flush=True)
        for j, g in zip(part, G):
            id = f"{j['tag']}/{j['name']}"; A_, E_ = pj(j)
            if g and (g[1][0] not in [a for a, _ in A_] or g[1][-1] not in [e for e, _ in E_] or S.clash(n0, g[1], OD[j['size']] / 24, id)): g = seek(j, S.S[0])
            if not g and not os.environ.get('FAST'): g = seek(j, S.S[0], 1)
            if not g and os.environ.get('ONFAIL'): exec(open(os.environ['ONFAIL'], encoding='utf-8').read())
            if not g: lost.append(j['name']); print('NO WAY', j['tag'], j['name'], why(j), flush=True); continue
            P_ = [[round(v, 4) for v in p] for p in g[1]]; q = {'name': j['name'], 'size': j['size'], 'pts': P_, **j['o'].get('put', {})}
            for n, p in ((j['A'], P_[0]), (j['E'], P_[-1])):
                if isinstance(n, Node): USED[n].add(next(d for d in SIDE + ('y-',) if math.dist(go([n.x, n.y, n.z], d, n.h if d != 'y-' else .08), p) < 1e-3))
            used(j["A"], P_[0]); used(j["E"], P_[-1]); lay(q, id); out.append((j['tag'], q))
    JOBS = []; b = sum(len(q['pts']) - 2 for _, q in out); print(len(out), 'runs,', b, 'bends,', round(sum(math.dist(a, c) for _, q in out for a, c in zip(q['pts'], q['pts'][1:]))), 'ft; none for', lost, flush=True); return out
class Thru:   # what a conduit goes into as it is: a corridor's light at its ends and sides, a bracket, a wall box
    def __init__(s, n, c, T): s.n, s.c, s.T, s.used = n, c, T, set(); s.x, s.y, s.z = T[0][0]
_ports = ports
def ports(q): return [[p, d] for p, d in q.T if (tuple(p), d) not in q.used] if isinstance(q, Thru) else _ports(q)
def closet(levels, faces='nws'):   # the pull box over closet C: a knockout on the plane itself, on whichever face looks where the line goes
    out = []
    for y in levels:
        if 'n' in faces: out += [[[x, y, z0], 'z-'] for x in np.arange(7., 13.3, .3).round(3)]
        if 's' in faces: out += [[[x, y, z1], 'z+'] for x in np.arange(7., 13.3, .3).round(3)]
        if 'w' in faces: out += [[[x0, y, z], 'x-'] for z in (2.55, 2.85, 3.15, 3.45, 3.75, 4.0)]
        if 'e' in faces: out += [[[x1, y, z], 'x+'] for z in (2.55, 2.85, 3.15, 3.45, 3.75, 4.0)]
    return out
class Closet:   # (what one line takes is gone for the next)
    def __init__(s, levels, faces='nwse'): s.levels, s.faces = levels, faces
TAKEN = []
_p2 = ports
def ports(q): return [[p, d] for p, d in closet(q.levels, q.faces) if all(math.dist(p, t) > .17 for t in TAKEN) and free([p[0] - .06, p[1] - .06, p[2] - .06, p[0] + .06, p[1] + .06, p[2] + .06], np.array([[min(a[0], b[0]) - .1, a[1] - .1, min(a[2], b[2]) - .1, max(a[0], b[0]) + .1, a[1] + .1, max(a[2], b[2]) + .1] for r in PW['runs'] if r.get('bank') or r['name'].startswith('F-SP') for a, b in zip(r['pts'], r['pts'][1:])]))] if isinstance(q, Closet) else _p2(q)
def used(q, p):
    if isinstance(q, Thru): q.used |= {(tuple(a), d) for a, d in q.T if math.dist(a, p) < 1e-3}
    if isinstance(q, Closet): TAKEN.append(p)
def flush():
    out = run()
    return out
AXD = lambda a, b: next(('xyz'[k] + ('+' if b[k] > a[k] else '-') for k in range(3) if abs(a[k] - b[k]) > 1e-6 and all(abs(a[j] - b[j]) < 1e-6 for j in range(3) if j != k)), None)
def ends_of(q): return [Thru(q['name'], '', [[[round(v, 4) for v in a], AXD(a, b)]]) for a, b in ((q['pts'][0], q['pts'][1]), (q['pts'][-1], q['pts'][-2]))]
# ---- the great feeders first of all, everything else round them: E-A-3 rev 1: F-SPAR-1 and F-SPAL-3 "run up high against clg steel"; E-P-43: PATH's F-SNA-1
# ---- drawn by hand, before all the others: the great feeders (E-A-3: up high, wide bends), F.E. 50's lobby and the corridor (the user's pictures 21-24): the lighting flat on the ceiling, the alarm's lines side by side under it along the west wall, straight down to their cabinet
HAND = {
    'ERPCSL5A-2, FD-E at 18, 25 to the receptacle corridor, by the stair': [[17.5, 250.557, 25.33], [14.57, 250.557, 25.33], [14.57, 250.557, 20.17], [14.57, 243.69, 20.17]],
    'motor shut-downs to MCC-ME-S5-PATH': [[30.788, 248.747, -101.69], [30.788, 255, -101.69], [30.788, 255, -88.0823], [50.9983, 255, -88.0823], [50.9983, 256, -88.0823], [50.9983, 256, -57.3], [99.78, 256, -57.3], [99.78, 255, -57.3], [99.78, 255, -16.933], [99.78, 251.33, -16.933]],
    'the pull box P, out to closet C, LPC-1 and 3': [[7, 258.5, 4.2], [7, 258.5, 9.98], [7, 249.5, 9.98], [-13.71, 249.5, 9.98], [-13.71, 249, 9.98]],
    'the pull box P to LPC-1, FD at -0, 14': [[-13.71, 249, 10.23], [-13.71, 249.5, 10.23], [-13.71, 249.5, 17.05], [-0.23, 249.5, 17.05], [-0.23, 250.557, 17.05], [-0.23, 250.557, 16.36]],
    'the pull box P to LPC-1, FD at -12, -10': [[-13.71, 249, 9.73], [-13.71, 253.39, 9.73], [-13.71, 253.39, -7.4], [-12.28, 253.39, -7.4], [-12.28, 253.39, -9.6517]],
    'LPC-1, FD at -12, -10 to LPC-3, FD at -32, -10': [[-12.4483, 253.39, -9.82], [-32.2517, 253.39, -9.82]],
    'F-SPAR-1': [[5, 251.33, -84.17], [5, 260.55, -84.17], [6.5, 260.55, -84.17], [6.5, 260.55, -24.62], [6.5, 261.4, -24.62], [11.2, 261.4, -24.62], [11.2, 261.4, -19.8567], [11.2, 260.55, -19.8567], [11.2, 260.55, 2.3]],
    'F-SPAL-3': [[34.3, 251.33, 76.18], [34.3, 260.55, 76.18], [47.2889, 260.55, 76.18], [47.2889, 260.55, 34.6414], [33.55, 260.55, 34.6414], [33.55, 260.55, 22.5355], [16.8, 260.55, 22.5355], [16.8, 260.55, 13.456], [12.8, 260.55, 13.456], [12.8, 260.55, 4.2]],
    'LPC-1, FD at -0, 14 to LPC-1, FD at 9, 14': [[-0.05, 250.557, 14.36], [8.65, 250.557, 14.36]],
    'LPC-1, FD at 9, 14 to LPC-1, FD at 18, 14': [[9.01, 250.557, 14.36], [17.5, 250.557, 14.36]],
    'LPC-1, FD at 18, 14 to LPC-1, FD at 18, 36': [[17.86, 250.557, 14.34], [18.5, 250.557, 14.34], [18.5, 250.557, 36.21], [17.76, 250.557, 36.21]],
    "ERPCSL5A-2, FD-E at -9, 12 to the receptacle F.E. 50's pit": [[-9.1, 250.557, 11.52], [-9.74, 250.557, 11.52], [-9.74, 250.557, 9.7], [-9.74, 249.5, 9.7], [-3.74, 249.5, 9.7], [-3.74, 249.5, 2.7], [-3.74, 247.4, 2.7], [-3.74, 247.4, 1.75], [-3.74, 243.18, 1.75]],
    'ERPCSL5A-2, FD-E at -10, 15 to ERPCSL5A-2, FD-E at -32, 10': [[-10.42, 250.557, 13.01], [-10.42, 250.557, 10.6], [-13.72, 250.557, 10.6], [-13.72, 253.21, 10.6], [-31.22, 253.21, 10.6], [-31.22, 253.21, 9.94]],
    'ERPCSL5A-2, FD-E at -9, 12 to ERPCSL5A-2, FD-E at 18, 25': [[-10.6, 250.557, 15.03], [-11.3, 250.557, 15.03], [-11.3, 249.5, 15.03], [-11.3, 249.5, 16.85], [0.8, 249.5, 16.85], [0.8, 250.557, 16.85], [17.68, 250.557, 16.85], [17.68, 250.557, 23.31]],
    'ERPCSL5A-2, FD-E at 18, 25 to the receptacle corridor, south end': [[17.68, 250.557, 27.35], [17.68, 250.557, 28.2], [14.57, 250.557, 28.2], [14.57, 250.557, 40.67], [14.57, 243.69, 40.67]],
    'the emergency telephone to the terminal cabinet': [[11.64, 247.18, 17.14], [11.64, 250.44, 17.14], [15.2, 250.44, 17.14], [15.2, 250.44, 43.05], [21.64, 250.44, 43.05], [21.64, 247.6, 43.05]],
    'the emergency station to the terminal cabinet': [[13.79, 247.08, 17.12], [13.79, 250.32, 17.12], [15.33, 250.32, 17.12], [15.33, 250.32, 43.05], [21.48, 250.32, 43.05], [21.48, 247.6, 43.05]],
    'the horn, corridor to the terminal cabinet': [[14.585, 250.2, 18.61], [14.585, 250.2, 19.35], [15.46, 250.2, 19.35], [15.46, 250.2, 43.05], [21.32, 250.2, 43.05], [21.32, 247.6, 43.05]],
    'the horn, south, by 1005 to the terminal cabinet': [[14.1, 250.42, 43.04], [14.1, 251, 43.04], [21.8, 251, 43.04], [21.8, 247.6, 43.04]],
    'the terminal cabinet to the smoke detection panel': [[22.2, 247.6, 43.2], [22.2, 249, 43.2], [23.4, 249, 43.2], [23.4, 248.2, 43.2]],
    'the pull station, Stair 3 to the pull box 8a': [[13.86, 246.31, 11.36], [13.86, 250.08, 11.36], [15.59, 250.08, 11.36], [15.59, 250.08, 43.3], [19.1, 250.08, 43.3], [19.1, 259.9, 43.3], [19.1, 259.9, 46.625], [16.625, 259.9, 46.625], [16.625, 260.64, 46.625]],
    'the horn, north, by 504 to the terminal cabinet': [[-4.9, 250.42, -43.04], [-4.9, 253.39, -43.04], [-4.9, 253.39, -43.95], [32.8, 253.39, -43.95], [32.8, 260.72, -43.95], [32.8, 260.72, 22.8], [23.1, 260.72, 22.8], [23.1, 260.72, 43.25], [21.96, 260.72, 43.25], [21.96, 247.6, 43.25]],
}
FIRST = {}
JB = i(2.02); BOX = PW['closet']['box']; x0, y0, z0, x1, y1, z1 = BOX
if 'power' in PARTS:
    for q in PW['runs']:
        if q.get('bank') or not (q['size'] == '2x3.5' or q['name'].startswith('F-SNA')): continue
        if q['name'] in HAND: q['pts'] = HAND[q['name']]; lay(q, 'hand'); FIRST[q['name']] = q; continue
        a, e = ends_of(q)
        if q['size'] == '2x3.5': e = Thru(q['name'], '', [[[x, y, z0 if q['pts'][-1][2] < 3 else z1], 'z-' if q['pts'][-1][2] < 3 else 'z+'] for x in (11.2, 11.6, 12.2, 12.8) for y in (260.55, 260.4)])
        lv = [260.55, 260.4] if q['size'] == '2x3.5' else sorted({260.57, q['pts'][0][1], q['pts'][-1][1]} - {251.3}, reverse=True); job(q['name'], q['size'], a, e, lv, 'power', away=[260.8, 260.3, 260.15, 261.0, 261.4, 261.9, 262.2, 259.9, 259.5, 259.0, 258.0, 256, 254, 252.5], put={k: v for k, v in q.items() if k not in ('name', 'size', 'pts', 'lb')})
    for q in PW['runs']:
        if q.get('bank'): lay(q, 'bank')
    FIRST |= {q['name']: q for _, q in run()}
    B1 = np.concatenate([B1] + [np.array([[min(a[k], b[k]) - OD[q['size']] / 24 for k in range(3)] + [max(a[k], b[k]) + OD[q['size']] / 24 for k in range(3)] for a, b in zip(q['pts'], q['pts'][1:])]) for q in [*FIRST.values(), *(q for q in PW['runs'] if q.get('bank'))]])
def grid_of(N, home, key):   # one circuit: its boxes set in lines, its tree
    root, E = tree(N, home)
    for _ in range(2): settle(N, E); N[:] = [n for n in N if not getattr(n, 'bad', 0)]; root, E = tree(N, home)
    settle(N, E); return root, E
def check(E): return f"{sum(min(abs(a.x - b.x), abs(a.z - b.z)) < .01 for a, b in E)} straight,", sum(link((a.x, a.z), (b.x, b.z), a.y)[0] > abs(a.x - b.x) + abs(a.z - b.z) + 17 for a, b in E), 'blocked'
if 'lights' in PARTS:
    CEIL = lambda f: f['level'] == 'B6' and any(BEAM[k] and T[k].startswith('arch:b5:slab') and A[k][0] < f['x'] < A[k][3] and A[k][2] < f['z'] < A[k][5] and 253.5 < A[k][1] < 255.3 for k in np.nonzero(hits([f['x'] - .1, 253, f['z'] - .1, f['x'] + .1, 256, f['z'] + .1], A))[0])
    NODES = collections.defaultdict(list); ODD = []; ALLN = {}
    for f in HUNG['fixtures']:
        t, c = f['type'], f['circuit']; X = f['along'] == 'x'; ax, sd = ('x', 'z') if X else ('z', 'x'); nm = f"{c}, {t} at {f['x']:.0f}, {f['z']:.0f}"
        if c.startswith('STAIR') or t == 'X-2': continue
        if t[0] == 'F' and not f.get('wall'):
            core = f['level'] == 'B6' and CEIL(f); y = (P if f['x'] < 38 else PE)[c.startswith('ERP')] if core else U[c.startswith('ERP')]; corridor = abs(f['y'] - 250.1333) < .01
            cy, ey = f['y'] + i(5.084 if corridor else 4.9), f['y'] + i(5.084 if corridor else 5.2); cc = [f['x'], cy, f['z']]; e = [f['x'], ey, f['z']]; ends = [[go(cc, ax + s, i(24.2)), ax + s] for s in '+-']; sides = [[go(e, sd + s, i(2.125)), sd + s] for s in '+-']
            west = c in ('LPC-1', 'LPC-3', 'ERPCSL5A-2') and not core
            if not corridor and not west and y - f['y'] > .5:
                a, o = (f['x'], f['z']) if X else (f['z'], f['x']); no = [a + i(s) for s, _ in f.get('stems') or []] if f.get('rails') else [] + ([a] if 0 else [])
                n = Node(nm, c, y, f['x'], f['z'], tops=[(X, f['y'] + i(5.9), a - 1.85, a + 1.85, o, no)], ends=ends + sides, f=f); n.h = JB; NODES[(c, 'P' if core else 'U')].append(n); n.reach = 4. if free([f['x'] - .3, f['y'] + .8, f['z'] - .3, f['x'] + .3, y + .1, f['z'] + .3], n.B) else 9.; ALLN[nm] = n; continue
            ODD.append(Thru(nm, c, ends + sides)); ODD[-1].corridor = corridor; ALLN[nm] = ODD[-1]
        elif t[0] == 'F':
            g = 1 if f['wall'][0] == '+' else -1; a = 0 if f['wall'][1] == 'x' else 2; cc = [f['x'], f['y'], f['z']]; cc[a] = f['face'] - g * i(1); ODD.append(Thru(nm, c, [[go(cc, 'y+', i(2.125)), 'y+']] + [[go(cc, ax + s, i(24.2)), ax + s] for s in '+-'])); ODD[-1].corridor = False; ALLN[nm] = ODD[-1]
        else: cc = [f['x'], f['y'] - .068, f['z']]; ODD.append(Thru(nm, c, [[go(cc, d, .17), d] for d in SIDE])); ODD[-1].corridor = False; ALLN[nm] = ODD[-1]
    BOXES, HOMES = [], []
    LOST = []
    for (c, z), N in sorted(NODES.items()):
        # (LPC-11 north and south of F.E. 50's shaft: each half its own way home; the lights west and east of the stair well too)
        groups = [('', N)] if c != 'LPC-11' else [('', [n for n in N if n.z > 0]), (', the north half', [n for n in N if n.z <= 0])]
        for g, M in groups:
            N0 = list(M); root, E = grid_of(M, (10, 3.2) if z == 'U' else (-14, 0), c); print(c, z, len(M), 'boxes,', check(E), 'of', len(E), 'stretches not straight', flush=True)
            for n in M: v = n.at(n.x, n.z); BOXES.append([n.x, n.y, n.z, round(n.y + .0765, 4)]); S.put([n.x - .167, n.y - .08, n.z - .167, n.x + .167, n.y + .078, n.z + .167], 2, 'box'); n.whip = v[1]
            for n in M:
                if n.whip and len(n.whip) == 3 and abs(n.whip[1][1] - n.y) < 1e-6: USED[n].add(n.at(n.x, n.z)[2])
            for a, b in E: job(f'{a.n} to {b.n}', '0.75', a, b, [a.y] if a.y == b.y else [a.y, b.y], 'lights', away=AWAY if a.y > 256 else PAWAY)
            print(f'   settled at {time.time() - T0:.0f} s', flush=True); HOMES.append((c + g, root, z)); LOST += [n for n in N0 if getattr(n, 'bad', 0)]
    for v in LOST: ODD.append(Thru(v.n, v.c, v.ends)); ODD[-1].corridor = False; ALLN[v.n] = ODD[-1]
    for k in NODES: NODES[k] = [n for n in NODES[k] if not getattr(n, 'bad', 0)]
    WH = [(n, n.whip) for M in NODES.values() for n in M if n.whip]
    for n, w in WH: lay({'size': '0.75', 'pts': w}, 'whip')
    # the odd ones: in at one end, out at the other, from the nearest of their circuit; the corridor's on its ceiling
    DEG = collections.Counter()
    for j in JOBS: DEG[j['A']] += isinstance(j['A'], Node); DEG[j['E']] += isinstance(j['E'], Node)
    for _, n, _ in HOMES: DEG[n] += 1
    def near(o, L): return min(L, key=lambda n: abs(n.x - o.T[0][0][0]) + abs(n.z - o.T[0][0][2]) + 3 * abs(n.y - o.y) + (1000 if DEG[n] + len(USED[n]) > 3 else 6 * max(0, DEG[n] - 2)))
    COR = [o for o in ODD if o.corridor]; E1 = lambda n: next(o for o in ODD if o.n == n)
    CY = 250.557
    for a, b in (('LPC-1, FD at -0, 14', 'LPC-1, FD at 9, 14'), ('LPC-1, FD at 9, 14', 'LPC-1, FD at 18, 14'), ('LPC-1, FD at 18, 14', 'LPC-1, FD at 18, 36'), ('ERPCSL5A-2, FD-E at -9, 12', 'ERPCSL5A-2, FD-E at -10, 15'), ('ERPCSL5A-2, FD-E at -9, 12', 'ERPCSL5A-2, FD-E at 18, 25')): job(f'{a} to {b}', '0.75', E1(a), E1(b), [CY], 'corridor', away=[249.79])
    done = {o.n for o in COR}
    pb = [Thru('the pull box P, in', 'P', [[[-13.705, 249.0, 9.728], 'y+']]), Thru('the pull box P, out', 'P', [[[-13.705, 249.0, 10.228], 'y+']]), Thru('the pull box P, on', 'P', [[[-13.705, 249.0, 9.978], 'y+']])]
    plen = NODES[('LPC-1', 'P')] + NODES[('LPC-3', 'P')]; job('the pull box P to ' + (n := min(plen, key=lambda n: abs(n.x + 14) + abs(n.z - 0))).n, '0.75', pb[0], n, [n.y], 'home', away=[250.5, 250.3, 252, 253.3, 253.1]); m = min(NODES[('LPC-3', 'P')], key=lambda n: abs(n.x + 20) + abs(n.z + 10)); m1 = min(NODES[('LPC-1', 'P')], key=lambda n: abs(n.x - m.x) + abs(n.z - m.z))
    job(f'{m1.n} to {m.n}', '0.75', m1, m, [m.y], 'lights'); job('the pull box P to LPC-1, FD at -0, 14', '0.75', pb[2], E1('LPC-1, FD at -0, 14'), [CY], 'corridor', away=[249.79])
    rest = [o for o in ODD if not o.corridor and re.match('LPC|ERPC', o.c)]
    while rest:
        o, m, _ = min(((o, m, abs(m.x - o.T[0][0][0]) + abs(m.z - o.T[0][0][2]) + 3 * abs(m.y - o.y)) for o in rest for m in [near(o, [n for n in ALLN.values() if n.c == o.c and n not in rest] or [None]) if any(n.c == o.c and n not in rest for n in ALLN.values()) else None] if m), key=lambda v: v[2], default=(None, None, 0))
        if o is None: break
        DEG[m] += 1; DEG[o] += 1; job(f'{m.n} to {o.n}', '0.75', m, o, [m.y, o.y], 'odd', away=AWAY + [254.9, 253.5, 253.0, 252, 251, 250, 249.9, 249, 248.9], late=1); rest.remove(o)
    r1 = E1(next(o.n for o in ODD if o.n.startswith('RPC-13'))); rc = sorted([o for o in ODD if o.c == 'RPC-C'], key=lambda o: -o.y)
    INC = [259.5, 259, 258.5, 258, 257.5, 257, 256.5, 256, 255.057, 254, 253.5, 252, 250.54, 250.4, 249.5]
    job('closet C, RPC-13 to ' + r1.n, '0.75', Closet([259.4, 259.1, 258.8]), r1, [259.4, 259.1, 258.8], 'home', away=INC, late=1); job('closet C, RPC-C to ' + rc[0].n, '0.75', Closet([259.4, 259.1, 258.8]), rc[0], [259.4, 259.1, 258.8, 262.682], 'home', away=INC, late=1); job(f'{rc[0].n} to {rc[1].n}', '0.75', rc[0], rc[1], [262.682], 'home', away=INC, late=1)
    job('the pull box P, out to closet C, LPC-1 and 3', '1', Closet([259.4, 259.1, 258.8, 258.5]), pb[1], [259.4, CY - .02, 250.4], 'home', away=INC); job('closet C, ERPCSL5A-2 to ERPCSL5A-2, FD-E at -9, 12', '0.75', Closet([259.4, 259.1, 258.8, 258.5]), E1('ERPCSL5A-2, FD-E at -9, 12'), [259.1, CY, 250.4], 'home', away=INC, late=1)
    e2 = NODES[('ERPCSL5A-2', 'P')]; n = min(e2, key=lambda n: abs(n.x + 10) + abs(n.z - 12)); job(f'ERPCSL5A-2, FD-E at -10, 15 to {n.n}', '0.75', E1('ERPCSL5A-2, FD-E at -10, 15'), n, [n.y, CY], 'home', away=[250.4, 250.2, 252, 253.0])
    for c, root, z in HOMES:
        if z == 'U': job(f'closet C, {c} to {root.n}', '0.75', Closet(U[3:]), root, U[3:], 'home', away=[260.9, 260.0, 259.8] + [root.y] + AWAY)
    # the receptacles and the sump starters: from the nearest light of theirs along the plane, straight down
    on = lambda s, h, d: go([s['at'][k] + s['out'][k] * d for k in range(3)], 'y+', h); fam = lambda c: c.startswith('ERPC'); X_ = []
    for r in PW['receptacles']: X_.append(('the receptacle ' + r['n'], r['circuit'], on(r, i(2.3), i(.85))))
    for s in PW['sumps']: q = s['post']; X_.append(('the sump starter ' + s['n'], s['circuit'], on(s['wall'], .4, i(2.2)) if s['wall'] else [q[0], q[1] + 4.7, q[2] + (1 if q[2] < 0 else -1) * i(2.2)]))
    old = {q['name'].split(' to ')[-1].split(',')[0]: q for q in LP['runs']}
    for nm, c, p in X_:
        o = Thru(nm, c, [[p, 'y+']])
        if 'pit' in nm and 'receptacle' in nm: continue   # (it stands under the pit's floor: its own way stays)
        L = [n for n in ALLN.values() if fam(n.c) == fam(c) and re.match('E?[LR]PC', n.c) and (n.y > 258) == ('corridor' not in nm and 'pit' not in nm)]
        if 'pit' in nm: L = [r1]
        n = near(o, L); DEG[n] += 1; job(f'{n.n} to {nm}', '0.75', n, o, [n.y], 'odd', away=AWAY + [255, 254, 253.5, 252, 250.4, 250], late=2)
    HL = [{'name': n, 'size': next((q['size'] for q in LP['runs'] if q['name'] == n), '0.75'), 'pts': P} for n, P in HAND.items() if n not in {q['name'] for q in PW['runs']}]
    for q in HL:
        lay(q, 'hand')
        for j in JOBS:   # (the sides of a light it takes)
            for n in (j['A'], j['E']):
                for t in (n.T if isinstance(n, Thru) else [[go([n.x, n.y, n.z], d, n.h), d] for d in SIDE] if isinstance(n, Node) else []):
                    if any(math.dist(t[0], e) < .12 for e in (q['pts'][0], q['pts'][-1])): n.used.add((tuple(t[0]), t[1])) if isinstance(n, Thru) else USED[n].add(t[1])
    JOBS[:] = [j for j in JOBS if j['name'] not in HAND]
    WELL = ("closet C, ERPCSL5A-2 to", 'closet C, RPC-13 to', 'closet C, RPC-C to', 'RPC-C, R at 6', "RPC-13, R at -0, 3 to the sump starter F.E. 50")   # (closet C's and F.E. 50's: v2.19.13's ways, their corners bends now)
    OLD = [q for q in LP['runs'] if q['name'].startswith(WELL)]; assert len(OLD) == 5, [q['name'] for q in OLD]
    for q in OLD:
        lay(q, 'well'); j = next((j for j in JOBS if j['name'] == q['name']), None)
        for n in ((j['A'], j['E']) if j else ()):
            if isinstance(n, Thru): t = min(n.T, key=lambda t: min(math.dist(t[0], q['pts'][0]), math.dist(t[0], q['pts'][-1]))); n.used.add((tuple(t[0]), t[1]))
    JOBS[:] = [j for j in JOBS if j['name'] not in {q['name'] for q in OLD}]
    got = flush() + [('hand', q) for q in HL if not re.match('the (horn|emerg|pull station|terminal)', q['name'])] + [('well', {k: v for k, v in q.items() if k != 'lb'}) for q in OLD]; keep = [q for q in LP['runs'] if q['name'] not in {n for n in HAND if not re.match('the (horn|emerg|pull station|terminal)', n)}] ; keep = [q for q in keep if q.get('own') or q.get('fa') or 'pit, on' in q['name'] or "F.E. 50's pit" in q['name'] and 'receptacle' in q['name']]
    LP['runs'] = keep + [{'name': f'the box over it to {n.n}, its own connection', 'size': '0.75', 'pts': [[round(float(v), 4) for v in p] for p in w], 'drop': 1} for n, w in WH] + [q for _, q in got]; LP['boxes'] = [[round(float(v), 4) for v in b] for b in BOXES] + [b for b in LP['boxes'] if len(b) == 3]
if os.environ.get('DBG'): exec(open(os.environ['DBG'], encoding='utf-8').read()); os._exit(0)
if 'lights' not in PARTS:   # (what the circuits took already)
    for q in LP['runs']:
        if not q.get('fa') and not ('own' in PARTS and q.get('own') and any(math.dist(a, b) < .74 for a, b in zip(q['pts'][1:], q['pts'][2:-1]))): lay(q, 'lights')
    for b in LP['boxes']: S.put([b[0] - .167, b[1] - .08, b[2] - .167, b[0] + .167, b[1] + .08, b[2] + .167], 2, 'box')
else:
    for q in LP['runs']:
        if q.get('own') and not ('own' in PARTS and any(math.dist(a, b) < .74 for a, b in zip(q['pts'][1:], q['pts'][2:-1]))): lay(q, 'own')
for q in PW['runs']:
    if q.get('bank') and not FIRST: lay(q, 'bank')
STAY = [q for q in PW['runs'] if not q.get('bank') and q['name'] not in FIRST and not q.get('path') and not q.get('lb') and (len(q['pts']) <= 4 or max(p[1] for p in q['pts']) < 253.6 and len(q['pts']) <= 6)] + [q for q in PW['runs'] if q.get('path') and q['name'] not in FIRST and not q.get('lb') and max(p[1] for p in q['pts']) < 254.6]
if 'power' not in PARTS: STAY = [q for q in PW['runs'] if not q.get('bank')]
for q in STAY: lay(q, 'power') if q['name'] not in FIRST else None
# ---- the feeders, the filters' and the motors' circuits (E-A-3 rev 1, E-P-43 rev 7): off the wireway's side up to the plane, along it, straight down on what they feed; what the wireway passes close by stays at its height
if 'power' in PARTS:
    JP = Node('PATH', '', U[3], PW['pathjb'][0], PW['pathjb'][2], reach=3.); JP.h = JB
    if JP.at(JP.x, JP.z) is None: JP.x, JP.z = min(((abs(x - JP.x0) + abs(z - JP.z0), x, z) for x, z in JP.cands([]) if JP.at(x, z)))[1:]
    PW['pathjb'] = [JP.x, JP.y, JP.z]; LP['boxes'] = [b for b in LP['boxes'] if len(b) == 4] + [[JP.x, JP.y, JP.z, round(JP.y + .0765, 4)]]; S.put([JP.x - .167, JP.y - .08, JP.z - .167, JP.x + .167, JP.y + .078, JP.z + .167], 2, 'box'); JP = Thru('PATH', '', [[go([JP.x, JP.y, JP.z], d, JB if d[0] != 'y' else .08), d] for d in SIDE + ('y-',)]); GO_ = []
    for q in PW['runs']:
        if q in STAY or q.get('bank') or q['name'] in FIRST: continue
        a, e = ends_of(q); y0, y1 = q['pts'][0][1], q['pts'][-1][1]
        if 'to its junction box' in q['name']: e = JP
        elif q['name'].startswith('LP-MES5-3') and ' to the switch' in q['name']: a = JP
        big = q['size'] == '2x3.5'; lv = [260.55, 260.35] if big else U[3:]; near = max(p[1] for p in q['pts']) < 253.6
        if near: lv = [y0]
        job(q['name'], q['size'], a, e, lv, 'power', away=[261.0, 260.15, 259.9, 259.5, 259.0, 258.0, 252.2, 251.5, 251, 250.5, 249.5] + ([254, 255, 256, 257] if not big else []), put={k: v for k, v in q.items() if k not in ('name', 'size', 'pts', 'lb')}); GO_.append(q['name'])
    got = {**FIRST, **{q['name']: q for _, q in run()}}; PW['runs'] = [got.get(q['name'], q) for q in PW['runs']]; print('power: as before', [n for n in GO_ if n not in got])
# ---- the alarm (WTC-861.082 E-3: its loops in their order, box to box; E-2, E-3: the panel's conduits; E-A-2, E-A-98, E-A-130: the first panel's)
if 'fire' in PARTS:
    PB = {}
    for b in FI['boxes']: n = PB[b['n']] = Node(b['n'], 'FA', U[2], b['at'][0], b['at'][2], reach=2.5); n.h = i(2.36)
    LOOP = [m.groups() for q in FI['runs'] if (m := re.match(r'^(\w+)-(\w+)$', q['name'])) and m[1] in PB and m[2] in PB]; N = list(PB.values())
    for n in N:   # (where a duct hangs over the whole of its reach: farther aside)
        if n.at(n.x, n.z) is None and not any(n.at(x, z) for x, z in n.cands([])): n.reach = 6.; print('  farther aside:', n.n)
    settle(N, [(PB[a], PB[b]) for a, b in LOOP], 8); print('the loops:', check([(PB[a], PB[b]) for a, b in LOOP]), len(LOOP))
    for b in FI['boxes']: n = PB[b['n']]; b['at'] = [round(n.x, 4), n.y, round(n.z, 4)]; S.put([n.x - .195, n.y - .09, n.z - .195, n.x + .195, n.y + .1, n.z + .195], 2, 'box')
    def end(q, w):   # (at one of the boxes, or where it is)
        t = ends_of(q)[w]; m = re.match(r'^(\w+)-(\w+)$', q['name'])
        if m and m[1] in PB and m[2] in PB: return PB[m[1 + w]]
        if not w and (m := re.match(r'^(\w+)-(\d{3}-\d{3}|TD)$', q['name'])): return PB[m[1]]
        if w and q['name'] in ('loops 5 and 8', 'loops 6 and 7'): return min(PB.values(), key=lambda n: abs(n.x - t.x) + abs(n.z - t.z))
        if w and (m := re.search(r'to the pull box (\w+)$', q['name'])) and m[1] in PB: return PB[m[1]]
        return t
    OF, FIN = {}, {}; TAIL = {'5l-005-054': [-92.6, 258.82, -55.705], '6f-006-049': [56.5, 255.32, -50.36]}   # (one bend right behind the detector; through the casing's roof)
    for L, src in ((FI['runs'], 'fire'), ([q for q in LP['runs'] if q.get('fa') and not q.get('own') and not q['name'].startswith('the terminal strip')], 'first')):
        for q in L:
            if src == 'fire' and re.search("^PATH", q['name']): lay(q, 'fire'); continue
            if q['name'] in HAND: q['pts'] = HAND[q['name']]; lay(q, 'hand') if 'lights' not in PARTS else None; continue
            a, e = end(q, 0), end(q, 1); y1 = q['pts'][-1][1]; low = src == 'first' and re.search('horn, corridor|emergency', q['name']); lv = [250.557] if low else [U[2]] + ([y1] if isinstance(e, Thru) and e.T[0][1][0] != 'y' else [])
            if q['name'].startswith('the smoke detection panel to closet'): e = Closet(U[3:]); lv = U[3:]
            if q['name'].startswith('power, from the fuse'): p = q['pts'][-1]; e = Thru(q['name'], '', [[[p[0], 258.6, p[2]], 'y+']]); FIN[q['name']] = ([], [p])   # (straight down in closet C)
            if q['name'] in TAIL: p = q['pts'][-1]; e = Thru(q['name'], '', [[TAIL[q['name']], 'y+']]); FIN[q['name']] = ([], [p])
            if q['name'].startswith('the pull station, Stair K-1'): FIN[q['name']] = (q['pts'][:3], []); a = Thru(q['name'], '', [[[q['pts'][2][0], 253., q['pts'][2][2]], 'y+']])   # (an offset at its box: the sign stands over it)
            if low: a.T = [[p, d] for p, d in a.T]
            job(q['name'], q['size'], a, e, lv, src, away=[249.79, 251.6, 252.] if low else AWAY + ([255, 254, 253, 252, 251, 250] if src == 'fire' and q['name'][0] in '5678' and isinstance(e, Thru) else []), late=(1 if q['name'] != '7b-007-042' else .5) if isinstance(e, Thru) else 0, put={k: v for k, v in q.items() if k not in ('name', 'size', 'pts', 'lb')}); OF[q['name']] = src
    NW = 'LPC-3, FD at -72, -10 to LPC-3, FH at -73, -42'   # (from B5's light down the wall of the pit to B6's: over the wall between, under B4's beams)
    if not any(q['name'] == NW for q in LP['runs']) and (bx := next((b for b in LP['boxes'] if abs(b[0] + 73.65) < 1 and abs(b[2] + 9.9) < 1), None)):
        job(NW, '0.75', Thru(NW, '', [[go(bx[:3], d, .18), d] for d in SIDE]), Thru(NW, '', [[[-73.255, 250.1, -41.79], 'y+']]), [bx[1], U[0]], 'odd', away=[253.21, 261.3, 261.5, 260., 259.], late=1); FIN[NW] = ([], [[-73.255, 249.64, -41.79]]); LP['runs'].append({'name': NW})
    if os.environ.get('DBG2'): exec(open(os.environ['DBG2'], encoding='utf-8').read()); os._exit(0)
    if os.environ.get('ONLY'): JOBS[:] = [j for j in JOBS if re.search(os.environ['ONLY'], j['name'])]
    got = {q['name']: q for _, q in run()}
    for n, (h, t) in FIN.items():
        if n in got: got[n]['pts'] = h + got[n]['pts'] + t
    print('alarm: as before', [n for n in OF if n not in got])
    for D in (FI, LP): D['runs'] = [got.get(q['name'], q) for q in D['runs']]
# ---- inside the machines' casings, from light to light: where two bends stood closer than 9" (square bodies till v2.19.13): at another height, or round
if 'own' in PARTS:
    SHORT = lambda q: any(math.dist(a, b) < .74 for a, b in zip(q['pts'][1:], q['pts'][2:-1])); OWNS = [q for q in LP['runs'] if q.get('own') and SHORT(q)]; keep = {id(q) for q in OWNS}
    for q in OWNS:
        a, e = ends_of(q); Y = {q['pts'][0][1], q['pts'][-1][1]}; y = max(Y); job(q['name'], q['size'], a, e, sorted(Y, reverse=True), 'own', away=[y + v for v in (.75, -.75, 1., -1., 1.4, 1.75, -1.5, -2)], put={k: v for k, v in q.items() if k not in ('name', 'size', 'pts', 'lb')})
    got = {q['name']: q for _, q in run()}; LP['runs'] = [got.get(q['name'], q) if id(q) in keep else q for q in LP['runs']]; print('casings: as before', [q['name'] for q in OWNS if q['name'] not in got], 'of', len(OWNS))
def wide(P):   # a hop over a frame: its bends cut the corners, so its two short legs stand 1 1/4" farther out
    P = [list(p) for p in P]
    for k in range(1, len(P) - 3):
        u, h, d = ([b - a for a, b in zip(P[k + t], P[k + t + 1])] for t in range(3)); l = [math.dist(P[k + t], P[k + t + 1]) for t in range(3)]
        if max(l[0], l[2]) > .75 or l[1] < .5 or abs(sum(x * y for x, y in zip(u, d)) + l[0] * l[2]) > 1e-6: continue
        t = [v / l[1] for v in h]; a, b = P[k - 1], P[k + 3]; g0, g1 = math.dist(a, P[k]), math.dist(b, P[k + 2]); 
        for j, s_, g in ((k, -1, g0), (k + 2, 1, g1)):
            w = min(.105, g - .3)
            if w > 0 and abs(sum(x * y for x, y in zip([v - z for v, z in zip(P[j], P[j - 1])] if s_ < 0 else [v - z for v, z in zip(P[j + 2] if j + 2 < len(P) else P[j + 1], P[j + 1])], t))) > .1:
                for z in (j, j + 1): P[z] = [round(v + s_ * w * c, 4) for v, c in zip(P[z], t)]
    return P
for q in LP['runs']:
    if q.get('own') and len(q['pts']) > 4 and not q.get('w'): q['pts'] = wide(q['pts']); q['w'] = 1
for D in (LP, FI, PW):
    for q in D['runs']: q.pop('lb', None); q['pts'] = straight(q['pts'])
# ---- the last meeting points put right by hand after the plan, and the casings' lights: over the casing's roof from light to light (each up through the roof's sheet out of its box, along over the ribs, down into the next one's; under a duct: out of the box's side and through the roof beside it)
LED = json.load(open('tools/plans/b6_hand.json', encoding='utf-8'))
for D in (LP, FI, PW):
    for q in D['runs']: q['pts'] = LED.get(q['name'], q['pts']); q.pop('w', None)
if __name__ == '__main__':
    for n, d in (('lights_hung', HUNG), ('lightpower', LP), ('fire', FI), ('power', PW)):
        if os.environ.get('DRY'): json.dump(d, open(os.environ['DRY'] + f'/{n}.json', 'w')); continue
        json.dump(d, open(D_ + n + '.json', 'w', newline='\n'), indent=1)
