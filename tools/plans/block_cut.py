"""v2.15.3: cuts a layer of a wall round everything that is built in its way, exactly: no block passes through steel (the user: "CMU doesn't phase through steel").
A layer is a flat slab of masonry: axis ('x' / 'z': the way it runs), its faces n0 < n1, from u0 to u1 along it and from y0 to y1.  Each obstacle is a convex body; the part of it inside
the layer is laid flat on the wall as a convex polygon.  Concrete is met tight, steel with a 1/2" joint.  Where the steel takes only part of the layer's depth, the block goes on beside it
if enough of it is left (1" by a splice or a bolt, 3" along a beam); else it stops there."""
import itertools, re
import numpy as np
IN = 1 / 12
JOINT, KEEP, KEEP_BEAM, EPS = .5 * IN, .9 * IN, 2.9 * IN, 2e-4
TOUCH = 1e-3          # (v2.23.1: steel that reaches less than this into a layer only touches it: 0.0003 ft of a column's plate, with the bolts over it, had hollowed the wall before it from floor to ceiling)

CONC = re.compile(r'^arch:b5:(slab|casing|hh|band|collar|edge)|^edge$')        # the cast floors, roofs and the concrete round their beams
FILL = 2.9 * IN       # less than this left in front of them is no block

class Body:
    """a convex body: its planes (n.p <= d) if it is not a plain box"""
    __slots__ = ('lo', 'hi', 'tag', 'soft', 'planes', 'verts')
    def __init__(s, lo, hi, tag, soft, obb=None, cuts=None):
        s.lo, s.hi, s.tag, s.soft, s.planes, s.verts = np.array(lo, float), np.array(hi, float), tag, soft, None, None
        if obb:
            c, h, A = np.array(obb[:3]), np.array(obb[3:6]), np.array(obb[6:15]).reshape(3, 3)
            P = [(q * A[k], h[k] + q * (A[k] @ c)) for k in range(3) for q in (1, -1)] + [(np.array(k[:3]) @ A, k[3] + (np.array(k[:3]) @ A) @ c) for k in cuts or []]
            s.planes = (np.array([p[0] for p in P]), np.array([p[1] for p in P]))

def corners(N, d):
    """the corners of a convex body given by planes"""
    T = np.array(list(itertools.combinations(range(len(N)), 3))); M = N[T]; det = np.linalg.det(M); ok = np.abs(det) > 1e-7
    if not ok.any(): return np.zeros((0, 3))
    p = np.linalg.solve(M[ok], d[T[ok]][..., None])[..., 0]
    return p[(p @ N.T <= d + 1e-5).all(1)]

def hull(P):
    P = sorted(set((round(float(a), 6), round(float(b), 6)) for a, b in P))
    if len(P) < 3: return []
    def half(Q):
        o = []
        for p in Q:
            while len(o) > 1 and (o[-1][0] - o[-2][0]) * (p[1] - o[-2][1]) - (o[-1][1] - o[-2][1]) * (p[0] - o[-2][0]) <= 1e-10: o.pop()
            o.append(p)
        return o[:-1]
    return half(P) + half(P[::-1])

def flat(b, axis, n0, n1):
    """the part of a body between the layer's faces -> (polygon on the wall, nearest and farthest depth), or None"""
    k, u = (2, 0) if axis == 'x' else (0, 2)
    a0, a1 = max(b.lo[k], n0), min(b.hi[k], n1)
    if a1 - a0 < (TOUCH if b.soft or b.tag in ('here', 'column') else 1e-5): return None
    if b.planes is None: return [(b.lo[u], b.lo[1]), (b.hi[u], b.lo[1]), (b.hi[u], b.hi[1]), (b.lo[u], b.hi[1])], a0, a1
    N, d = b.planes; e = np.zeros(3); e[k] = 1
    p = corners(np.vstack([N, e, -e]), np.r_[d, n1 - EPS / 2, -(n0 + EPS / 2)])
    if len(p) < 4 or np.ptp(p[:, k]) < EPS: return None
    return hull(p[:, [u, 1]]), p[:, k].min(), p[:, k].max()

def grow(P, j): return hull([(x + dx, y + dy) for x, y in P for dx, dy in ((j, j), (j, -j), (-j, j), (-j, -j))]) if j else P

def area(P): return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(P, P[1:] + P[:1]))) / 2

def edges(P):
    """a convex polygon -> its under and upper edges as lines over u: (u from, u to, slope, height at 0)"""
    lo, up = [], []
    for (x0, y0), (x1, y1) in zip(P, P[1:] + P[:1]):
        if abs(x1 - x0) < 1e-7: continue
        m = (y1 - y0) / (x1 - x0); (lo if x1 > x0 else up).append((min(x0, x1), max(x0, x1), m, y0 - m * x0))
    return lo, up

def union(iv, y0, top):
    un = []
    for t in sorted(iv, key=lambda t: t[:2]):
        if t[1] <= y0 or t[0] >= top: continue
        if un and t[0] <= un[-1][1] + 1e-6:
            if t[1] > un[-1][1]: un[-1] = [un[-1][0], t[1], un[-1][2], t[3]]
        else: un.append(list(t))
    return un

def strips(P, u0, u1, y0, y1, covered, lids=(), less=(), fine=False):
    """the part of the rectangle outside (covered: inside) the polygons -> convex pieces [(u, y) ...].  lids: polygons that end the wall under them; less: (covered) polygons left out"""
    E = [edges(p) for p in list(P) + list(less)]; nP = len(P); X = {u0, u1}
    for p in list(P) + list(lids) + list(less): X |= {x for x, _ in p}
    S = [l for e in E for h in e for l in h if abs(l[2]) > 1e-6]; F = [l for e in E for h in e for l in h]
    for a in S:
        for b in F:
            if a is b or abs(a[2] - b[2]) < 1e-9: continue
            x = (b[3] - a[3]) / (a[2] - b[2])
            if max(a[0], b[0]) < x < min(a[1], b[1]): X.add(x)
        for y in (y0, y1):
            x = (y - a[3]) / a[2]
            if a[0] < x < a[1]: X.add(x)
    X = sorted(x for x in X if u0 - 1e-9 <= x <= u1 + 1e-9); C = [X[0]]
    for x in X[1:]:
        if x - C[-1] > 5e-4: C.append(x)
    C[-1] = u1 if u1 - C[-1] < 1e-3 else C[-1]
    LE = [edges(p) for p in lids]; open_, out = [], []
    for a, b in zip(C[:-1], C[1:]):
        m = (a + b) / 2; iv = []; top = y1
        for lo, _ in LE:
            for l in lo:
                if l[0] <= m <= l[1]: top = min(top, l[2] * m + l[3])
        dv = []
        for i, (lo, up) in enumerate(E):
            p = [l for l in lo if l[0] <= m <= l[1]]; q = [l for l in up if l[0] <= m <= l[1]]
            if p and q: (iv if i < nP else dv).append((p[0][2] * m + p[0][3], q[0][2] * m + q[0][3], p[0][2:], q[0][2:]))
        un, ud = union(iv, y0, top), union(dv, y0, top)
        fl = lambda y: (0., y); now = []
        if covered:
            for t in un:
                c, cl, e, el = (t[0], t[2], t[1], t[3]); c, cl = (c, cl) if c > y0 else (y0, fl(y0)); e, el = (e, el) if e < top else (top, fl(top))
                for d in ud:
                    if d[1] <= c or d[0] >= e: continue
                    if d[0] > c + 1e-6: now.append((cl, d[2]))
                    c, cl = d[1], d[3]
                if e > c + 1e-6: now.append((cl, el))
        else:
            c, cl = y0, fl(y0)
            for t in un:
                if t[0] > c + 1e-6: now.append((cl, t[2]))
                if t[1] > c: c, cl = t[1], t[3]
            if top > c + 1e-6: now.append((cl, fl(top)))
        nxt = []
        for lo, up in now:
            for o in open_:
                if abs(o[1] - a) < 1e-6 and all(abs(o[2][i] - lo[i]) < 1e-5 and abs(o[3][i] - up[i]) < 1e-5 for i in (0, 1)): o[1] = b; nxt.append(o); break
            else: o = [a, b, lo, up]; out.append(o); nxt.append(o)
        open_ = nxt
    R = []
    for a, b, lo, up in out:
        q = [(a, lo[0] * a + lo[1]), (b, lo[0] * b + lo[1]), (b, up[0] * b + up[1]), (a, up[0] * a + up[1])]
        h = max(q[3][1] - q[0][1], q[2][1] - q[1][1])
        if fine:
            if h > .12 * IN and b - a > .12 * IN and (area(q) if len(q) > 2 else 0) > .6 * IN * IN: R.append(q)
            continue
        if h < 1 * IN or b - a < .1 * IN or b - a < .7 * IN and h < 4 * IN: continue           # (no crumbs)
        R.append(q)
    return R if fine else level(R)

COURSE = 8 * IN
def level(R):
    """pieces cut on a slant are cut level at the block courses nearest their slants; what lies side by side between the same courses is one piece"""
    out = []
    for q in R:
        lo, hi = max(q[0][1], q[1][1]), min(q[2][1], q[3][1]); a = np.ceil((lo - 242) / COURSE - 1e-6) * COURSE + 242; b = np.floor((hi - 242) / COURSE + 1e-6) * COURSE + 242
        slant = abs(q[0][1] - q[1][1]) > 1e-5 or abs(q[2][1] - q[3][1]) > 1e-5
        if b - a < COURSE - 1e-6 or not slant: out.append(q); continue
        x0, x1 = q[0][0], q[1][0]
        out.append([(x0, a), (x1, a), (x1, b), (x0, b)])
        if a - min(q[0][1], q[1][1]) > 1e-4: out.append([q[0], q[1], (x1, a), (x0, a)])
        if max(q[2][1], q[3][1]) - b > 1e-4: out.append([(x0, b), (x1, b), q[2], q[3]])
    box = lambda q: abs(q[0][1] - q[1][1]) < 1e-5 and abs(q[2][1] - q[3][1]) < 1e-5
    rest = [q for q in out if not box(q)]; done = []
    for q in sorted((q for q in out if box(q)), key=lambda q: (round(q[0][1], 4), round(q[2][1], 4), q[0][0])):
        if done and abs(done[-1][0][1] - q[0][1]) < 1e-5 and abs(done[-1][2][1] - q[2][1]) < 1e-5 and abs(done[-1][1][0] - q[0][0]) < 1e-6: d = done[-1]; done[-1] = [d[0], (q[1][0], d[1][1]), (q[1][0], d[2][1]), d[3]]
        else: done.append(q)
    return done + rest

def groups(L):
    """polygons that touch or overlap, together"""
    B = [(min(x for x, _ in p[0]), min(y for _, y in p[0]), max(x for x, _ in p[0]), max(y for _, y in p[0])) for p in L]; G = list(range(len(L)))
    def f(i):
        while G[i] != i: G[i] = G[G[i]]; i = G[i]
        return i
    order = sorted(range(len(L)), key=lambda i: B[i][0]); live = []
    for i in order:
        live = [j for j in live if B[j][2] >= B[i][0]]
        for j in live:
            if B[j][1] <= B[i][3] and B[j][3] >= B[i][1]: G[f(i)] = f(j)
        live.append(i)
    o = {}
    for i in range(len(L)): o.setdefault(f(i), []).append(L[i])
    return list(o.values())

def layer(near, axis, n0, n1, u0, u1, y0, y1, lid=False, beside=True, grout=False):
    """-> [(n0, n1, polygon, '' block / 'conc' concrete / 'grout')]; grout: the joints round the steel are filled; near: the bodies about it; lid: the wall stops under the first concrete over it"""
    L, lids = [], []
    for b in near:
        r = flat(b, axis, n0, n1)
        if not r or len(r[0]) < 3: continue
        p = grow(r[0], JOINT if b.soft else 0)
        w = [max(q[i] for q in p) - min(q[i] for q in p) for i in (0, 1)] if p else [1, 1]
        if b.soft and (area(p) > .96 * w[0] * w[1] or max(w) < .5):      # (square cuts to the next 1/2" outward, as a mason's: neighbours' cuts fall together; round and small things in square pockets)
            s = IN / 2; f = lambda v: np.floor(v / s + 1e-6) * s; c = lambda v: np.ceil(v / s - 1e-6) * s
            x0, y0_, x1, y1_ = f(min(q[0] for q in p)), f(min(q[1] for q in p)), c(max(q[0] for q in p)), c(max(q[1] for q in p)); p = [(x0, y0_), (x1, y0_), (x1, y1_), (x0, y1_)]
        m0, m1, s = min(q[0] for q in p), max(q[0] for q in p), IN / 16      # (a face within 1/16" of the layer's own end is that end: no sliver between them)
        if u0 < m0 < u0 + s: p = [(u0 if q[0] == m0 else q[0], q[1]) for q in p]
        if u1 - s < m1 < u1: p = [(u1 if q[0] == m1 else q[0], q[1]) for q in p]
        x = [q[0] for q in p]; y = [q[1] for q in p]
        if max(x) <= u0 + 1e-6 or min(x) >= u1 - 1e-6 or max(y) <= y0 + 1e-4 or min(y) >= y1 - 1e-4: continue      # (v2.23.1: 1e-4, not 1e-6: the slab a wall stands on ends within its rounding of the wall's foot: taken for an obstacle, it had hollowed the wall where a joint of the slab ran under it)
        L.append((p, r[1], r[2], b, r[0]))
        if lid and not b.soft and b.tag != 'hole' and min(y) > y0 + 1: lids.append(p)      # (v2.15.26: an opening is no lid: from v2.15.3 on the block over the plenum's openings had been left out)
    P = [l[0] for l in L]
    out = [(n0, n1, q, '') for q in strips(P, u0, u1, y0, y1, False, lids)]
    if beside:
        def keep(l):
            if CONC.match(l[3].tag): return .02
            x, y = [q[0] for q in l[0]], [q[1] for q in l[0]]; return KEEP_BEAM if l[3].soft and max(x) - min(x) > 2 and max(y) - min(y) < 4 else KEEP
        for front in (True, False):                 # what leaves enough of the depth on this side is passed over, the block thinner there; what does not stays open
            over = [l for l in L if (l[1] - n0 if front else n1 - l[2]) >= keep(l)]; deep = [l for l in L if (l[1] - n0 if front else n1 - l[2]) < keep(l)]
            left = lambda l: l[1] - n0 if front else n1 - l[2]
            for g in groups(over):
                # (v2.15.4: concrete or a column's block that reaches less far in than its neighbours keeps its own depth: one depth for all left a slot beside 803's block, under the casing)
                m = min(left(l) for l in g); own = [l for l in g if not l[3].soft and left(l) - m >= 1.5 * IN]; rest = [l for l in g if not any(l is q for q in own)]
                for h, less in ((rest, []), (own, [l[0] for l in rest])):
                    if not h: continue
                    o = IN / 16 if any(l[3].soft for l in h) else 0      # (against concrete tight)
                    a, b = (n0, min(l[1] for l in h) - o) if front else (max(l[2] for l in h) + o, n1); Q = [l[0] for l in h]
                    x0, x1 = max(u0, min(x for p in Q for x, _ in p)), min(u1, max(x for p in Q for x, _ in p))
                    D = [p for p in [l[0] for l in deep] + less if max(x for x, _ in p) > x0 and min(x for x, _ in p) < x1]
                    # (v2.15.4, the user: "you cant just cover it with a sliver of a texture. I had said to meet the top of the concrete with the CMU and fill that one sliver with concrete":
                    # what is left of a wythe in front of a beam's or a slab's concrete is concrete, as high as that concrete; the block goes up to it and stands on it)
                    cc = [l[0] for l in h if CONC.match(l[3].tag)] if b - a < min(FILL, n1 - n0 - .01) else []
                    if cc:                                      # (tight on the concrete it is cast to; the steel in it is cast in)
                        d = [l for l in h if CONC.match(l[3].tag)]; a1, b1 = (n0, min(l[1] for l in d)) if front else (max(l[2] for l in d), n1)
                        out += [(a1, b1, q, 'conc') for q in strips(cc, x0, x1, y0, y1, True, (), D)]
                    ot = [l[0] for l in h if not any(l[0] is c for c in cc)]
                    if ot: out += [(a, b, q, '') for q in strips(ot, x0, x1, y0, y1, True, lids, D + cc)]
    if grout: out += joints(L, out, n0, n1, u0, u1, y0, y1, lids)
    return out

SMALL = re.compile(r':(weld|bolt|nut|lug|fillet|head|end|washer|stud)(:|$)|^col:')
BACK = .14 * IN       # the grout lies this far behind the block's face (off the round eighths the steel's own faces stand on)
def joints(L, out, n0, n1, u0, u1, y0, y1, lids):
    """v2.15.5 (the user: "a touch of grouting or something around beams where they cut through walls so there's not random gaps you can see through"): what is open round the steel, between it and
    the block, as deep as the layer less BACK at each face; what lies before or behind the steel itself stays as it is"""
    bb = lambda p: (min(q[0] for q in p), min(q[1] for q in p), max(q[0] for q in p), max(q[1] for q in p)); hit = lambda a, b: a[0] < b[2] and a[2] > b[0] and a[1] < b[3] and a[3] > b[1]
    big = lambda q: max(bb(q)[2] - bb(q)[0], bb(q)[3] - bb(q)[1]) > .45
    soft = [l for l in L if l[3].soft and big(l[4]) and not SMALL.search(l[3].tag)]; ring = [(grow(l[4], .8 * IN),) for l in soft]        # (beams, braces, plates, posts: what passes through a wall; bolts and lugs stand in closed pockets)
    fil = [hull([v for l in g for v in l[4]]) for g in groups([(grow(l[4], .003), l) for l in L if l[3].tag.endswith(':fillet')]) for g in [[q[1] for q in g]]]      # (a fillet's strips: one piece)
    true = [(q, bb(q)) for q in [grow(l[4], .002) if l[3].soft else l[4] for l in L if not l[3].tag.endswith(':fillet')] + [grow(q, .002) for q in fil] if len(q) > 2]
    block = [(a, b, q, bb(q)) for a, b, q, _ in out]; R = []
    for g in groups(ring):
        P = [p for p, in g if len(p) > 2]
        if not P: continue
        x = [bb(p) for p in P]; box = (min(t[0] for t in x), min(t[1] for t in x), max(t[2] for t in x), max(t[3] for t in x)); a0, a1, b0, b1 = max(u0, box[0]), min(u1, box[2]), max(y0, box[1]), min(y1, box[3])
        if a1 - a0 < .01 or b1 - b0 < .01: continue
        T = [q for q, t in true if hit(t, box)]; K = [k for k in block if hit(k[3], box)]; d0, d1 = n0 + BACK, n1 - BACK
        D = [d0]
        for d in sorted({v for k in K for v in k[:2] if d0 + .02 < v < d1 - .02}):
            if d - D[-1] > .02: D.append(d)
        D.append(d1)
        for a, b in zip(D[:-1], D[1:]):
            R += [(a, b, q, 'grout') for q in strips(P, a0, a1, b0, b1, True, lids, T + [grow(k[2], .001) for k in K if k[0] < b - 1e-6 and k[1] > a + 1e-6], fine=True)]
    # (v2.15.12: a flange or a plate seen on its edge, back from the face: the slot before it is pointed too.  Not before a web or a broad plate that stands as near the face: a channel in the wall, a brace)
    thin = lambda l: min(bb(l[4])[2] - bb(l[4])[0], bb(l[4])[3] - bb(l[4])[1]) < .15
    for l in soft:
        if not thin(l): continue
        P = [grow(l[4], .8 * IN)]; t = bb(P[0]); a0, a1, b0, b1 = max(u0, t[0]), min(u1, t[2]), max(y0, t[1]), min(y1, t[3])
        if a1 - a0 < .01 or b1 - b0 < .01: continue
        for a, b, d in ((n0 + BACK, l[1] - .003, lambda q: q[1] - n0), (l[2] + .003, n1 - BACK, lambda q: n1 - q[2])):
            if b - a < .7 * IN or any(d(q) < d(l) + 1 * IN and not thin(q) and hit(bb(q[4]), t) for q in soft): continue
            K = [k for k in block + [(*r[:3], bb(r[2])) for r in R] if hit(k[3], t) and k[0] < b - 1e-6 and k[1] > a + 1e-6]; T = [grow(q[4], .002) if q[3].soft else q[4] for q in L if q[1] < b - 1e-6 and q[2] > a + 1e-6 and hit(bb(q[4]), t)]
            D = [a]
            for v in sorted({v for k in K for v in k[:2] if a + .02 < v < b - .02}):
                if v - D[-1] > .02: D.append(v)
            D.append(b)
            for e, f in zip(D[:-1], D[1:]): R += [(e, f, q, 'grout') for q in strips(P, a0, a1, b0, b1, True, lids, [x for x in T if len(x) > 2] + [grow(k[2], .001) for k in K if k[0] < f - 1e-6 and k[1] > e + 1e-6], fine=True)]
    return R
