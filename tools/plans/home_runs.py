"""v2.22.11: the light circuits' home runs on B4, B3 and B2 -> data/tower_a/home_runs.json (level_elec.ts draws them).  The user, 2027-01-01: "Everything NEEDS to have a beginning and end point. The path needs to be appropriately determined for each
  discipline, and it needs to have the appropriate connections and origins/destinations."  Until then each circuit's conduit ended in the nearest block wall.  Now: from the top of one of the circuit's own boxes straight up into the slab it hangs under, in the slab, square to the
  building, to electric closet C, down its wall and into the panel the circuit belongs to (E-A-4 to E-A-6: the circuits' numbers; the ways ASSUMED: the sheets show an arrow to the panel).  The emergency panel of B4 to B2 stands on B3 (ERPCSL2A): B2's circuits go down to it through B2's floor, B4's up through B3's.
  How a way is found in a slab: floor_kit.py.   python tools/plans/home_runs.py <site.tsv>     (site_dump.ts <out> 263.5 294.3)"""
import json, os, re, sys, time
import numpy as np
import floor_kit as K
R = K.R; LV = {'b4': dict(slab=r'^arch:b3:(slab|band)$', y=(273.767, 273.891), top=270.6, lp='LPCSL3A', rp='RPCSL3A', fl=264.), 'b3': dict(slab=r'^arch:b2:(slab|band)$', y=(283.767, 283.891), top=280.6, lp='LPCSL2A', rp='RPCSL2A', fl=274.), 'b2': dict(slab=r'^arch:b1:(slab|band)$', y=(293.73, 293.836), top=290.6, lp='LPCSL1A', rp='RPCSL1A', fl=284.)}
rows = [l.rstrip('\n').split('\t') for l in open(sys.argv[1], encoding='utf-8')]; rows = [(r[0], [float(v) + (302 if k in (1, 4) else 0) for k, v in enumerate(r[1:7])]) for r in rows if len(r) > 6]; rows = [r for r in rows if not re.search(r'^slurry|^arch:(paint|b\dp|sign)|:mark|:hanger|:wire:home', r[0])]
T = [r[0] for r in rows]; B = np.array([r[1] for r in rows])
CELL = {}
for i, b in enumerate(B):
    x0, x1, z0, z1 = (int(v // 4) for v in (max(b[0], -116), min(b[3], 116), max(b[2], -116), min(b[5], 116)))
    for cx in range(x0, x1 + 1):
        for cz in range(z0, z1 + 1): CELL.setdefault((cx, cz), []).append(i)
CELL = {k: np.array(v) for k, v in CELL.items()}
def hits(lo, hi, skip):
    L = [CELL[c] for c in {(cx, cz) for cx in range(int(lo[0] // 4), int(hi[0] // 4) + 1) for cz in range(int(lo[2] // 4), int(hi[2] // 4) + 1)} if c in CELL]
    if not L: return []
    i = np.concatenate(L); q = B[i]; i = i[(q[:, :3] < np.array(hi)).all(1) & (q[:, 3:] > np.array(lo)).all(1)]; return sorted({T[k] for k in i if not re.search(skip, T[k])})
PANELS = {}
for t, b in zip(T, B):
    m = re.match(r'elec:b6:panel:(\w+)$|elec:b6:panel:(\w+):', t); n = m and (m[1] or m[2])
    if n: q = PANELS.setdefault(n, [b[:3].copy(), b[3:].copy()]); q[0] = np.minimum(q[0], b[:3]); q[1] = np.maximum(q[1], b[3:])
OUT, bad, taken, GUT, T0, THRU = {}, [], [], {}, time.time(), {}
# the panels along the closet's north wall stand under a beam's concrete: a wireway on the wall over each (its form ASSUMED, the trade's "auxiliary gutter"), deeper than the concrete; the conduits drop into its lid before the beam, two nipples go down to the panel; beside the panel's feeder
GUTTER = {'LPCSL1A': (4.72, 5.80), 'RPCSL1A': (7.28, 8.28), 'RPCSL2A': (5.02, 5.82), 'RPCSL3A': (5.02, 5.82), 'LPCSL2A': (6.93, 7.9), 'LPCSL3A': (6.93, 7.9)}
for n, (x0, x1) in GUTTER.items():
    lo, hi = PANELS[n]; GUT[n] = [x0, float(hi[1]) + .3, float(lo[2]), x1, float(hi[1]) + .8, 2.64]
def slots(name, y_to, skip):
    """places on a panel's top (or foot) where a conduit goes straight up or down along the closet's wall, free to the slab"""
    if name in GUT:
        x0, _, _, x1, y0, _ = GUT[name]; L = []
        for z in (2.43, 2.56):
            for x in np.arange(x0 + .08, x1 - .07, .12):
                if any(np.hypot(x - q[0], z - q[1]) < .11 for q in taken): continue
                h = hits((x - R, y0 + .02, z - R), (x + R, y_to - .02, z + R), skip)
                if not h: L.append((float(x), z, y0, y0, y_to))
                elif 'WHY' in os.environ: print('   ', name, round(float(x), 2), z, h[:4])
        return L
    lo, hi = PANELS[name]; L = []; u = 0 if hi[0] - lo[0] > hi[2] - lo[2] else 2; top = y_to > hi[1]; y0 = hi[1] if top else lo[1]
    for w in (.22, .5, .78):
        for v in np.arange(lo[u] + .1, hi[u] - .09, .14):
            p = [0., 0., 0.]; p[u] = float(v); p[2 - u] = float(lo[2 - u] + w * (hi[2 - u] - lo[2 - u])); a, b = sorted((y0, y_to)); x, z = p[0], p[2]
            if any(np.hypot(x - q[0], z - q[1]) < .115 and min(b, q[3]) > max(a, q[2]) for q in taken): continue
            h = hits((x - R, a + .02, z - R), (x + R, b - .02, z + R), skip)
            if not h: L.append((x, z, y0, a, b))
            elif 'WHY' in os.environ: print('   ', name, round(x, 2), round(z, 2), h[:4])
    return L
def even(pts):
    """a jog with no room for its two bends (4 1/2" each): the stretch before or after it lies that much askew instead"""
    while True:
        k = next((k for k in range(1, len(pts) - 2) if np.hypot(pts[k][0] - pts[k + 1][0], pts[k][2] - pts[k + 1][2]) < .8 and pts[k][1] == pts[k + 1][1] and len(pts) > 4), None)
        if k is None: return pts
        pts = pts[:k] + pts[k + 1:] if k > 1 and (k + 1 == len(pts) - 2 or k > 1) else pts[:k + 1] + pts[k + 2:]
def askew(P, y, ok):
    """the way with its small jogs evened out; none where a stretch that lies askew then meets something"""
    Q = even([(P[0][0], y - 9, P[0][1]), *((m[0], y, m[1]) for m in P), (P[-1][0], y - 9, P[-1][1])])[1:-1]; Q = [(q[0], q[2]) for q in Q]
    for a, b in zip(Q, Q[1:]):
        if min(abs(a[0] - b[0]), abs(a[1] - b[1])) > 1e-6 and not all(ok[K.ix(a[0] + (b[0] - a[0]) * t), K.ix(a[1] + (b[1] - a[1]) * t)] for t in np.linspace(0, 1, 2 + int(np.hypot(b[0] - a[0], b[1] - a[1]) / .08))): return None
    return Q
def near(c, y):
    """a bend's point too near a run laid already?"""
    for y_, L in laid.items():
        if abs(y_ - c[1]) > 2 * R + .01: continue
        for a, b in L:
            v, w = np.subtract(b, a), np.subtract((c[0], c[2]), a); t = np.clip(v @ w / max(v @ v, 1e-9), 0, 1); e = w - t * v
            if e @ e + (y_ - c[1]) ** 2 < (2 * R + .01) ** 2: return True
    return False
def bent(P, y):
    """its first and its last bend, 4 1/2" round, out of the slab's height down to the box or the panel: free of the beams' concrete and steel, of other floors' conduits?"""
    for a, b in ((P[0], P[1]), (P[-1], P[-2])):
        l = np.hypot(b[0] - a[0], b[1] - a[1]); d = ((b[0] - a[0]) / l, (b[1] - a[1]) / l)
        for t in (.05, .3, .5, .7, .9, 1.1, 1.3):
            c = (a[0] + d[0] * .375 * (1 - np.cos(t)), y - .375 * (1 - np.sin(t)), a[1] + d[1] * .375 * (1 - np.cos(t)))
            if hits([v - R - .02 for v in c], [v + R + .02 for v in c], BEND) or any(np.dot(np.subtract(c, e), np.subtract(c, e)) < (2 * R + .01) ** 2 for e in ARCS) or near(c, y): return False
    return True
def arcs(P, y):
    """the same bends as points, for the runs after it"""
    for a, b in ((P[0], P[1]), (P[-1], P[-2])):
        l = np.hypot(b[0] - a[0], b[1] - a[1]); d = ((b[0] - a[0]) / l, (b[1] - a[1]) / l)
        for t in np.arange(0, 1.6, .15): yield (a[0] + d[0] * .375 * (1 - np.cos(t)), y - .375 * (1 - np.sin(t)), a[1] + d[1] * .375 * (1 - np.cos(t)))
if 'ONLY' in os.environ and os.path.exists(f'{K.ROOT}/data/tower_a/home_runs.json'):      # (what the other floors' runs take at the panels they share)
    for lv_, L_ in json.load(open(f'{K.ROOT}/data/tower_a/home_runs.json', encoding='utf-8')).items():
        if lv_ in LV and lv_ != os.environ['ONLY']:
            for n_, P_, _ in L_:
                if 'on to' not in n_ and len(P_) > 1 and lv_ == 'b2' and P_[-1][1] < 283: THRU.setdefault('b3', []).append((P_[-1][0], P_[-1][2]))      # (B2's go down to B3's panel through B2's floor, where B3's own run)
                if 'on to' not in n_ and len(P_) > 1: taken.append((P_[-1][0], P_[-1][2], min(P_[-1][1], P_[-2][1]), max(P_[-1][1], P_[-2][1])))
for lv, o in LV.items():
    if os.environ.get('ONLY', lv) != lv: continue
    BEND = o['slab'] + r'|^arch:(b\dc|light|b\dw)|^elec:%s:(wire:box|light|wire:(hub|hanger|clip|box))|^elec:%s:wire:\d' % (lv, lv)
    d = json.load(open(f'{K.ROOT}/data/tower_a/{lv}_wires.json', encoding='utf-8')); H, B0, B1 = d['box']; box = {}
    for k, x, z, rod in d['lights']: box['l', k] = (x, z, rod)
    for k, x, z in d['vt']: box['v', k] = (x, z, None)
    for k, (x, z, n) in enumerate(d['walls']): box['w', k] = (x, z, None)
    def at(p):
        b = min(box, key=lambda k: max(abs(box[k][0] - p[0]), abs(box[k][1] - p[2]))); return b if max(abs(box[b][0] - p[0]), abs(box[b][1] - p[2])) < .35 else None
    top = {k: k for k in box}
    def find(k):
        while top[k] != k: k = top[k]
        return k
    homes = []; OLD = '^elec:%s:wire:(hub|hanger|clip|box|%s)(:|$)' % (lv, '|'.join(str(k) for k, (n, P) in enumerate(d['runs']) if 'into the wall' in n))      # (the ends in the walls, which this takes the place of)
    for n, P in d['runs']:
        a, b = at(P[0]), at(P[-1])
        if 'into the wall' in n: homes.append((n, a))
        elif a and b: top[find(a)] = find(b)
    slabskip = o['slab'][:-1] + r'|^arch:(b\dc|light)|^elec:%s:(wire:box|light)' % lv; ways = {y: None for y in o['y']}; laid = {y: [] for y in o['y']}; OUT[lv] = []
    rws = [r for r in rows if r[1][4] > min(o['y']) - 1.2 and r[1][1] < max(o['y']) + .6]; raster = {y: K.raster(rws, dict(slab=o['slab'], skip=o['slab'] + r'|^elec:%s:(?!feeder)|^arch:b\dc' % lv), y, []) for y in o['y']}
    before, tried = list(taken), []
    for n, a in [h for h in homes if h[1] is None]: bad.append((lv, n, 'no box'))
    # (in which order: the receptacle panel's few first, for they have the longest ways; the emergency panel's first; the nearest first; the farthest: the fewest without a way, then the shortest)
    def shuffled(seed): g = np.random.default_rng(seed); w = {h[0]: float(g.random()) for h in homes}; return lambda h: w[h[0]]
    for ORDER in (lambda h: not h[0].startswith('RPC'), lambda h: not h[0].startswith('ERPC'), lambda h: 0, lambda h: -far_(h), *map(shuffled, range(14))):
        if len(tried) > 3 and (min(t[0] for t in tried) == 0 or time.time() - T0 > 85): break
        taken[:] = before; laid = {y: [] for y in o['y']}; out, no, say, total = [], [], [], 0.
        ARCS = []; pts = list(THRU.get(lv, []))      # (every conduit that goes up or down through the slab: nothing of another across it)
        off = ((.1, .1), (-.1, .1), (.1, -.1), (-.1, -.1), (.1, 0), (-.1, 0), (0, .1), (0, -.1)); used = {}
        def drop(k, y, ok):
            """from a box straight up to the height y in the slab: beside its rod, the first place that is free"""
            x, z, _ = box[k]
            for ox, oz in off:
                u, w = x + ox, z + oz
                if (ox, oz) in used.get(k, ()) or any(np.hypot(ox - a_, oz - b_) < .14 for a_, b_ in used.get(k, ())): continue
                if ok[K.ix(u), K.ix(w)] and not hits((u - R, B1 + .012, w - R), (u + R, y - .05, w + R), slabskip): return u, w, (ox, oz), []
            # (a beam or a duct over the box: out of its side first, to where the slab is free over it)
            e = (B0 + B1) / 2; C_ = []
            for dx, dz in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if (dx, dz) in used.get(k, ()): continue
                for l in np.arange(.75, 9, .25):
                    u, w = x + dx * l, z + dz * l; a, b = sorted((x + dx * (H + .03), u)), sorted((z + dz * (H + .03), w))
                    if hits((a[0] - R, e - R, b[0] - R), (a[1] + R, e + R, b[1] + R), OLD): break
                    if ok[K.ix(u), K.ix(w)] and not hits((u - R, e - R, w - R), (u + R, y - .05, w + R), slabskip + '|' + OLD): C_.append((l, u, w, (dx, dz), [(x + dx * H, e, z + dz * H)])); break
            if C_: return min(C_, key=lambda c: c[0])[1:]
        pan = lambda n: 'ERPCSL2A' if n.startswith('ERPC') else o['rp'] if n.startswith('RPC') else o['lp']
        done = []; load = {}      # (parts that hang on a panel already: their boxes; what circuits their way home carries)
        far_ = lambda h: abs(box[h[1]][0] - PANELS[pan(h[0])][0][0]) + abs(box[h[1]][1] - PANELS[pan(h[0])][0][2])
        for n, a in sorted([h for h in homes if h[1]], key=lambda h: (ORDER(h), far_(h))):
            panel = pan(n); cn = n.split(':')[0]; best = None; mine = [k for k in box if find(k) == find(a) and k[0] in 'lv']
            if any(k in part for part, _, _ in done for k in mine): say.append((lv, n, '-> hangs together with one that is home already')); out.append(['', [], n]); continue
            for y in o['y']:
                ok = raster[y].copy(); q = 2 * R + .04
                for u, v in laid[y] + [(p_, p_) for p_ in pts]: ok[K.ix(min(u[0], v[0]) - q):K.ix(max(u[0], v[0]) + q, 1), K.ix(min(u[1], v[1]) - q):K.ix(max(u[1], v[1]) + q, 1)] = False
                way = K.Way(ok); S = [(s[0], s[1], None, s) for s in slots(panel, y, slabskip + r'|^arch:b2:(slab|band)$|^arch:b2c:floor' if panel == 'ERPCSL2A' and lv != 'b3' else slabskip) if ok[K.ix(s[0]), K.ix(s[1])]]; S = S[::max(1, len(S) // 7)]
                for part, pn, root in done:
                    if pn != panel or len(load[root] | {cn}) > 6: continue      # (six circuits and two neutrals: eight wires No. 12 in 3/4")
                    for k in sorted(part, key=lambda k: min(abs(box[k][0] - box[m][0]) + abs(box[k][1] - box[m][1]) for m in mine))[:6]:
                        g = drop(k, y, ok)
                        if g and not g[3]: S.append((g[0], g[1], k, g[2]))
                if not S: continue
                for k in sorted(mine, key=lambda k: min(abs(box[k][0] - s[0]) + abs(box[k][1] - s[1]) for s in S))[:12]:
                    x, z, _ = box[k]
                    if best and min(abs(x - s[0]) + abs(z - s[1]) for s in S) > best[0]: continue
                    g = drop(k, y, ok)
                    if not g: continue
                    for s in sorted(S, key=lambda s: abs(x - s[0]) + abs(z - s[1]))[:8]:
                        if best and abs(g[0] - s[0]) + abs(g[1] - s[1]) > best[0]: continue
                        for c, P in way.find((g[0], g[1]), (s[0], s[1]), [], .09):
                            if best is not None and c >= best[0]: continue
                            P = askew(P, y, ok)
                            if P and bent(P, y): best = (c, y, P, s, k, g[2], g[3])
            if not best: no.append((lv, n, 'no way', len(mine), [(round(103.583 - box[k][0], 1), round(103.583 - box[k][1], 1), [(bool(raster[y][K.ix(box[k][0] + .1), K.ix(box[k][1] + .1)]), hits((box[k][0] + .1 - R, B1 + .012, box[k][1] + .1 - R), (box[k][0] + .1 + R, y - .05, box[k][1] + .1 + R), slabskip)[:2]) for y in o['y'][:1]]) for k in mine[:3]])); continue
            c, y, P, s, k, g, side = best; total += c; ARCS.extend(arcs(P, y)); laid[y] += list(zip(P, P[1:])); pts.extend([P[0], P[-1]]); used.setdefault(k, set()).add(g); mid = [(m[0], y, m[1]) for m in P]
            if s[2] is None: root = n; load[root] = {cn}; taken.append((s[0], s[1], s[3][3], s[3][4])); end = s[3][2]; to = panel
            else: root = next(r for part, _, r in done if s[2] in part); load[root].add(cn); used.setdefault(s[2], set()).add(s[3]); end = B1; to = f"the box at E {103.583 - box[s[2]][0]:.1f} N {103.583 - box[s[2]][1]:.1f}, on to {panel}"
            done.append((mine, panel, root)); out.append([f'{cn}, home to {to}', [[round(float(v), 4) for v in q] for q in [*(side + [(P[0][0], side[0][1], P[0][1])] if side else [(P[0][0], B1, P[0][1])]), *mid, (P[-1][0], end, P[-1][1])]], n]); say.append((lv, n, '->', to, f'{c:.0f}', len(P) - 2, 'bends at', y))
        tried.append((len(no), total, out, no, say, list(taken)))
    _, _, OUT[lv], no, say, t_ = min(tried, key=lambda t: t[:2]); taken[:] = t_; bad += no; print([(t[0], round(t[1])) for t in tried])
    for l in say: print(*l)
J = {'gutters': {n: [round(v, 4) for v in g] for n, g in GUT.items()}, 'src': 'tools/plans/home_runs.py (the panels: E-A-4 to E-A-6; the ways ASSUMED)'}; F_ = f'{K.ROOT}/data/tower_a/home_runs.json'
if os.environ.get('ONLY') and os.path.exists(F_): J = json.load(open(F_, encoding='utf-8')) | J      # (ONLY=b3: that level alone, the others kept: each in a process of its own, one after another's end)
json.dump(J | OUT, open(F_, 'w', encoding='utf-8', newline='\n'), indent=0)
for b in bad: print('!!', *b)
