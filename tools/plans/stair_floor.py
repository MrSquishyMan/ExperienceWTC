"""v2.20.7 (the user: "as you go up and enclose the stairwells, you may paint the concrete floor to match the color and have the appropriate stripe for egress"): the floor slab inside each enclosed stairwell, painted the landings' grey, and
the luminous line on it from the flight below to the flight up (to a door at an exit floor alone) -> data/tower_a/stair_floor.json (src/building/stair_floor.ts builds it).
  [ONLY=B3] python tools/plans/stair_floor.py <solids.jsonl> [picture.png]      (the solids' boxes by their cut shapes: a stringer cut off at the slab's edge does not stand on the slab: tools/plans/stair_solids.ts)
The clear floor is found, not drawn: from a point on it outwards over the slab to whatever stands on it (walls, columns' block, bucks, newels, a flight's foot), a shut door's leaf the end of it.  A new storey: a row in ROOMS once its walls stand."""
import json, sys, os
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))).replace('\\', '/') + '/data/tower_a/'; C = 103.58333; B = 2.75 / 12
# (v2.20.8, the user: "the stair stripes don't go to the doors unless its an actual exit floor": at the others the line goes from flight to flight alone; B6, B5 and B4 have no way out)
# name, El, a point of its floor (x, z), the box looked at (x0, z0, x1, z1), the luminous lines (x, z)
ROOMS = [
    ('Stair 3, B4', 264, (14, -9), (2, -25, 28, -4.542), [[(17.95, -4.6), (17.95, -7.5), (6.12, -7.5), (6.12, -12.4)]]),
    ('Stair 3, B6', 242, (23, 0), (15.35, -12, 26, 10.6), []),
    ('Stair J-4, B4', 264, (78, -98), (71.45, -106, 80.0, -94), [[(79.95, -96.04), (77.6, -96.04), (77.6, -100.1), (79.95, -100.1)]]),
    ('Stair J-4, B5', 253, (77, -98), (71.45, -106, 79.2, -94), [[(79.15, -96.04), (76.8, -96.04), (76.8, -100.1), (79.15, -100.1)]]),
    ('Stair J-4, B6', 242, (78, -99), (75.95, -106, 90, -94), []),
    ('Stair 3, B3', 274, (9, -9), (2, -14, 16, -5.07), [[(11.12, -12.65), (11.12, -10.3), (6.12, -10.3), (6.12, -12.65)]]),      # (v2.21.1)
    ('Stair J-4, B3', 274, (76, -98), (70.5, -107, 80.2, -93.5), [[(79.95, -96.04), (77.6, -96.04), (77.6, -100.1), (79.95, -100.1)]]),
    ('Stair 3, B2', 284, (9, -9), (2, -14, 16, -5.07), [[(11.12, -12.65), (11.12, -10.3), (6.12, -10.3), (6.12, -12.65)]]),      # (v2.22.2)
    ('Stair J-4, B2', 284, (76, -98), (67.8, -107, 80.2, -93.5), [[(79.95, -96.04), (77.6, -96.04), (77.6, -100.1), (79.95, -100.1)]]),
]
# (ONLY=B3: these rooms alone are found, the others kept as they are in the file)
ONLY = os.environ.get('ONLY', ''); OLD = {r['name']: r for r in json.load(open(ROOT + 'stair_floor.json', encoding='utf-8'))['rooms']} if ONLY else {}
SOL = []
for l in open(sys.argv[1], encoding='utf-8'):
    q = json.loads(l); a, b = q['lo'], q['hi']
    if a[1] < 284.6 - 302 and b[1] > 241.9 - 302 and a[0] < 105 and b[0] > 0 and a[2] < 13 and b[2] > -107: SOL.append((a, b, q['t'], q['m']))
def merge(cells, xs, zs):
    '''few rectangles: runs along x, then runs of the same span along z'''
    left, R = cells.copy(), []
    while left.any():
        i, j = map(int, np.argwhere(left)[0]); a = i
        while a + 1 < len(xs) - 1 and left[a + 1, j]: a += 1
        b = j
        while b + 1 < len(zs) - 1 and left[i:a + 1, b + 1].all(): b += 1
        left[i:a + 1, j:b + 1] = False; R.append([round(v, 4) for v in (xs[i], zs[j], xs[a + 1], zs[b + 1])])
    return R
def stripe(L, rects, h=4 / 12):
    '''the lines' own rectangles, 8" wide, square at their corners, on the painted floor alone, none over another'''
    Q = [[min(p[0], q[0]) - (h if p[0] == q[0] or p in m else 0), min(p[1], q[1]) - (h if p[1] == q[1] or p in m else 0), max(p[0], q[0]) + (h if p[0] == q[0] or q in m else 0), max(p[1], q[1]) + (h if p[1] == q[1] or q in m else 0)]
         for l in L for m in [l[1:-1]] for p, q in [sorted(s) for s in zip(l, l[1:])]]
    if not Q: return []
    xs = sorted({v for q in Q + rects for v in (q[0], q[2])}); zs = sorted({v for q in Q + rects for v in (q[1], q[3])}); X = (np.array(xs[1:]) + xs[:-1]) / 2; Z = (np.array(zs[1:]) + zs[:-1]) / 2
    on = lambda K: np.any([np.outer((X > q[0]) & (X < q[2]), (Z > q[1]) & (Z < q[3])) for q in K], axis=0); return merge(on(Q) & on(rects), xs, zs)
def close(rects, stand, e=.0125):
    """v2.22.11 (the user: "the finish floor of the landings has slits"): two pieces that face each other over a hair (left where a door frame's rounded corner made a row of cells too thin to hold a point) meet: one goes on to the other, where nothing stands between"""
    for k in (0, 1):
        for i, r in enumerate(rects):
            o = 1 - k; gaps = [q[k] - r[k + 2] for q in rects if q is not r and 1e-5 < q[k] - r[k + 2] <= e and min(q[o + 2], r[o + 2]) - max(q[o], r[o]) > 1e-4]
            if not gaps: continue
            t = list(r); t[k], t[k + 2] = r[k + 2], r[k + 2] + min(gaps)
            if any(a[0] < t[2] - 1e-5 and b[0] > t[0] + 1e-5 and a[2] < t[3] - 1e-5 and b[2] > t[1] + 1e-5 for a, b, *_ in stand): continue
            if any(q is not r and min(q[2], t[2]) - max(q[0], t[0]) > 1e-5 and min(q[3], t[3]) - max(q[1], t[1]) > 1e-5 for q in rects): continue
            r[k + 2] = round(t[k + 2], 4)
    return rects
out = []
for name, el, seed, R, lines in ROOMS:
    if ONLY and not name.endswith(ONLY) and name in OLD: out.append(OLD[name]); continue
    y = el - 302; S = [q for q in SOL if q[0][0] < R[2] and q[1][0] > R[0] and q[0][2] < R[3] and q[1][2] > R[1]]
    tops = sorted({round(q[1][1] + 302, 3) for q in S if q[0][0] < seed[0] < q[1][0] and q[0][2] < seed[1] < q[1][2]}); print(name, 'tops under the point:', [v for v in tops if abs(v - el) < 1])
    if el == 242: S.append(([R[0], -61, R[1]], [R[2], 242 - 302, R[3]], 'fdn:slab', '')); tops = [242]   # (the foundation's slab, all of it)
    y = min(tops, key=lambda v: abs(v - el)) - 302; assert abs(y + 302 - el) < .05, (name, 'no slab at its El'); slab = [q for q in S if not q[2].endswith((':mark', ':coat', ':line')) and abs(q[1][1] - y) < .004]; stand = [q for q in S if not q[2].startswith('brace:') and q[0][1] < y + .45 and q[1][1] > y + .002 and not q[2].endswith((':coat', ':line', ':sign'))]
    xs = sorted({min(max(v, R[0]), R[2]) for q in slab + stand for v in (q[0][0], q[1][0])} | {R[0], R[2]}); zs = sorted({min(max(v, R[1]), R[3]) for q in slab + stand for v in (q[0][2], q[1][2])} | {R[1], R[3]})
    thin = lambda L: [L[0]] + [b for a, b in zip(L, L[1:]) if b - a > 1e-4]; xs, zs = thin(xs), thin(zs); nx, nz = len(xs) - 1, len(zs) - 1; fine = xs, zs
    free = np.zeros((nx, nz), bool); X = (np.array(xs[1:]) + xs[:-1]) / 2; Z = (np.array(zs[1:]) + zs[:-1]) / 2
    for a, b, *_ in slab: free[np.ix_((X > a[0]) & (X < b[0]), (Z > a[2]) & (Z < b[2]))] = True
    for a, b, *_ in stand: free[np.ix_((X > a[0]) & (X < b[0]), (Z > a[2]) & (Z < b[2]))] = False
    i, j = int(np.argmin(abs(X - seed[0]))), int(np.argmin(abs(Z - seed[1]))); assert free[i, j], (name, 'the point is not on clear floor', [(q[2], q[0], q[1]) for q in stand if q[0][0] < seed[0] < q[1][0] and q[0][2] < seed[1] < q[1][2]][:4])
    seen = np.zeros_like(free); st = [(i, j)]; seen[i, j] = True
    while st:
        i, j = st.pop()
        for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if 0 <= a < nx and 0 <= b < nz and free[a, b] and not seen[a, b]: seen[a, b] = True; st.append((a, b))
    # (v2.21.10: no brace stands on a stair's floor: the box round G109A's plates had kept the paint out of the alcove before J-4's north door on B3)
    # (the steps of round feet and the like, under 1/8", evened out: the paint ends at the nearer of them, never under what stands there)
    def even(L):
        G = [[L[0]]]
        for v in L[1:]: G[-1].append(v) if v - G[-1][0] < .0105 else G.append([v])
        return G
    GX, GZ = even(xs), even(zs); cell = lambda G, k: (G[k][-1], G[k + 1][0]); cx, cz = [cell(GX, k) for k in range(len(GX) - 1)], [cell(GZ, k) for k in range(len(GZ) - 1)]
    big = np.array([[bool(seen[np.ix_((X > a) & (X < b), (Z > c) & (Z < d))].all()) and bool(((X > a) & (X < b)).any()) and bool(((Z > c) & (Z < d)).any()) for c, d in cz] for a, b in cx]); rects = []
    for i0, j0, i1, j1 in merge(big, list(range(len(cx) + 1)), list(range(len(cz) + 1))):
        i0, j0, i1, j1 = int(i0), int(j0), int(i1), int(j1); near = lambda s: s.size and bool(s.any())
        w = (GX[i0][0] + GX[i0][-1]) / 2 if i0 and near(big[i0 - 1, j0:j1]) else GX[i0][-1]; e = (GX[i1][0] + GX[i1][-1]) / 2 if i1 < len(cx) and near(big[i1, j0:j1]) else GX[i1][0]
        n = (GZ[j0][0] + GZ[j0][-1]) / 2 if j0 and near(big[i0:i1, j0 - 1]) else GZ[j0][-1]; s = (GZ[j1][0] + GZ[j1][-1]) / 2 if j1 < len(cz) and near(big[i0:i1, j1]) else GZ[j1][0]
        P = [(w, n, e, s)]   # (v2.20.7: and never under what stands there: its own rectangle taken out, what is left under 1/8" dropped)
        for a, b, *_ in stand:
            P = [r for p in P for r in ([p] if a[0] >= p[2] or b[0] <= p[0] or a[2] >= p[3] or b[2] <= p[1] else
                 [(p[0], p[1], a[0], p[3]), (b[0], p[1], p[2], p[3]), (max(p[0], a[0]), p[1], min(p[2], b[0]), a[2]), (max(p[0], a[0]), b[2], min(p[2], b[0]), p[3])]) if r[2] - r[0] > .0104 and r[3] - r[1] > .0104]
        rects += [[round(v, 4) for v in p] for p in P]
    rects = close(rects, stand)
    print('  ', len(rects), 'pieces,', round(sum((r[2] - r[0]) * (r[3] - r[1]) for r in rects), 1), 'sq ft, x', min(r[0] for r in rects), max(r[2] for r in rects), 'z', min(r[1] for r in rects), max(r[3] for r in rects))
    out.append(dict(name=name, el=round(y + 302, 4), rects=rects, lines=stripe(lines, rects)))
json.dump(dict(src='tools/plans/stair_floor.py', rooms=out), open(ROOT + 'stair_floor.json', 'w', encoding='utf-8', newline='\n'), separators=(',', ':'))
if len(sys.argv) > 2:
    from PIL import Image, ImageDraw
    k = 26; I = Image.new('RGB', (1900, 760 * ((len(out) + 1) // 2)), 'white'); D = ImageDraw.Draw(I)
    for n, r in enumerate(out):
        x0, z0 = min(q[0] for q in r['rects']) - 1, min(q[1] for q in r['rects']) - 1; ox, oy = 950 * (n % 2) + 10, 760 * (n // 2) + 20; P = lambda x, z: (ox + (x - x0) * k, oy + (z - z0) * k); D.text((ox, oy - 16), f"{r['name']} El {r['el']}  x from {x0:.1f} z from {z0:.1f}", fill='red')
        for q in r['rects']: D.rectangle([P(q[0], q[1]), P(q[2], q[3])], fill=(170, 175, 185), outline=(90, 90, 90))
        for q in r['lines']: D.rectangle([P(q[0], q[1]), P(q[2], q[3])], fill=(180, 170, 40))
        for v in range(int(x0), int(x0) + 34, 2): D.text((P(v, z0)[0], oy), str(v), fill='blue')
        for v in range(int(z0), int(z0) + 28, 2): D.text((ox, P(x0, v)[1]), str(v), fill='blue')
    I.save(sys.argv[2])
