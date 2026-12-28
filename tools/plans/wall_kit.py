"""v2.20.1: what cuts and collects a level's masonry, taken out of b6_walls.py word for word so that B6 / B5 and the levels above build their walls with the same tools (RULES: shared builder, no second copy).
A Walls holds the level's bodies (what is built) and what has been laid; b6_walls.py and b4_walls.py use its functions by their names there.  How block is cut: block_cut.py."""
import json, re
import numpy as np
from block_cut import Body, layer
IN = 1 / 12
LT = 5 / 16 * IN                                    # a lintel's flat leg
FILLED = 'the user, v2.15.4 ("meet the top of the concrete with the CMU and fill that one sliver with concrete"); A-A-9 A/9, B/9, C/9: the beam\'s and the slab\'s concrete out to the wall\'s face'
GROUT = 'the joint round the steel where it stands in or passes through the block, filled with grout, 1/8" behind the face (the user, v2.15.5); no sheet: ASSUMED'

class Walls:
    def __init__(self, B, cast_in):
        """B: the bodies (block_cut.Body); cast_in: a pattern for the tags that are cast in where concrete is laid (the framing), all else is left out of it"""
        self.B = B; self.LO, self.HI = np.array([b.lo for b in B]), np.array([b.hi for b in B])
        self.boxes, self.prisms, self.polys, self.doors, self.srcs, self.done, self.INSIDE, self.EDGE = [], [], [], [], [], [], [], []
        self.SOLID = [b for b in B if not cast_in.match(b.tag)]
    def src(self, s):
        if s not in self.srcs: self.srcs.append(s)
        return self.srcs.index(s)
    def put(self, axis, n0, n1, u0, u1, y0, y1, kind, s, lid=False, extra=(), beside=True):
        """one layer, cut round all that is in its way"""
        if min(n1 - n0, u1 - u0, y1 - y0) < .02: return
        lo, hi = np.array((u0, y0, n0) if axis == 'x' else (n0, y0, u0)), np.array((u1, y1, n1) if axis == 'x' else (n1, y1, u1))
        near = [self.B[i] for i in np.where(((self.LO < hi + .05) & (self.HI > lo - .05)).all(1))[0]] + [b for b in list(self.done) + list(extra) if (b.lo < hi - 1e-5).all() and (b.hi > lo + 1e-5).all()]
        k = self.src(s)
        k0, kind0 = k, kind
        for a, b, q, what in layer(near, axis, n0, n1, u0, u1, y0, y1, lid, beside, kind == 'cmu'):
            kind, k = ('edge', self.src(FILLED)) if what == 'conc' else ('grout', self.src(GROUT)) if what else (kind0, k0)
            (ua, ya), (ub, yb), (_, yc), (_, yd) = q
            if abs(ya - yb) < 1e-4 and abs(yc - yd) < 1e-4:
                v = [ua, ya, a, ub, yc, b] if axis == 'x' else [a, ya, ua, b, yc, ub]
                self.boxes.append([round(float(t), 5) for t in v] + [kind, k]); self.done.append(Body(v[:3], v[3:], 'here', False))
            else:
                p = [q[i] for i in range(4) if abs(q[i][0] - q[(i + 1) % 4][0]) + abs(q[i][1] - q[(i + 1) % 4][1]) > 1e-4]
                if len(p) < 3: continue
                self.prisms.append({'axis': axis, 'n': [round(a, 5), round(b, 5)], 'pts': [[round(float(t), 5) for t in c] for c in p], 'kind': kind, 'src': k}); self.done.append(self.prism(axis, a, b, p))
    def prism(self, axis, a, b, p):
        P = np.array(p); k, u = (2, 0) if axis == 'x' else (0, 2)
        lo, hi = np.zeros(3), np.zeros(3); lo[u], lo[1] = P.min(0); hi[u], hi[1] = P.max(0); lo[k], hi[k] = a, b
        o = Body(lo, hi, 'here', False); e = np.zeros(3); e[k] = 1; n, d = [e, -e], [b, -a]
        for i in range(len(P)):
            s, t = P[i], P[(i + 1) % len(P)]; v = np.zeros(3); v[u], v[1] = t[1] - s[1], s[0] - t[0]; v /= np.linalg.norm(v); w = np.zeros(3); w[u], w[1] = s; n.append(v); d.append(v @ w)
        o.planes = (np.array(n), np.array(d)); return o
    def lintel(self, axis, a, b, u0, u1, y, s, extra=()):
        """(v2.15.26) the flat leg, laid whole between what stands in its way (the columns' block, the roofs' concrete): too thin for the cutter, which had dropped them all"""
        k = 2 if axis == 'x' else 0; w = 2 - k; near = [q for q in self.INSIDE + self.EDGE + [self.B[i] for i in np.where((self.LO[:, 1] < y + .2) & (self.HI[:, 1] > y))[0]] if q.lo[1] < y + LT and q.hi[1] > y and q.lo[k] < b and q.hi[k] > a and q.lo[w] < u1 and q.hi[w] > u0]
        X = [(u0, u1)]
        for q in near: X = [t for p0, p1 in X for t in ((p0, min(p1, float(q.lo[w]))), (max(p0, float(q.hi[w])), p1)) if t[1] - t[0] > 1.2]      # (where a floor's concrete is the head there is none, nor a stub beside it)
        for p0, p1 in X:
            v = [p0, y, a, p1, y + LT, b] if axis == 'x' else [a, y, p0, b, y + LT, p1]; self.boxes.append([round(float(t), 5) for t in v] + ['lintel', self.src(s)]); self.done.append(Body(v[:3], v[3:], 'here', False))
    def W(self, name, axis, n0, n1, u0, u1, bot, top, plenum=0, e0=None, e1=None, holes=(), lid=False, s='', parge=True):
        """a wall along `axis` from u0 to u1, its faces n0, n1; plenum -1 / +1: the side the plenum is on (0: a single wall); e0, e1: how it ends at a corner: 'p' the corner stands out into the
        plenum, 'm' away from it (each layer runs on to the same layer of the wall it meets), None square.  holes: (u0, u1, bottom, top, 1 = on a lintel)"""
        n0, n1 = sorted((n0, n1)); u0, u1 = sorted((u0, u1))
        if plenum == 0: L = [('cmu', n0, n1, 0, 0, f'{round((n1 - n0) * 12)}" block')]
        else:
            assert abs(n1 - n0 - 1) < 1e-4, name; L = []
            for k, a, b, w in (('parge', -IN, 0., '1" cement parging'), ('cmu', 0., .5, '6" block'), ('insul', .5, 8 * IN, '2" rigid insulation'), ('cmu', 8 * IN, 1., '4" block')):
                if k == 'parge' and not parge: continue
                lo, hi = (n0 + a, n0 + b) if plenum < 0 else (n1 - b, n1 - a); L.append((k, lo, hi, a, 1 - b, w))
        for k, a, b, dp, dm, w in L:
            d = {'p': dp, 'm': dm, None: 0}; ua, ub = u0 + d[e0], u1 - d[e1]; cut = [Body((h[0], h[2], a) if axis == 'x' else (a, h[2], h[0]), (h[1], h[3] + (LT if len(h) > 4 else 0), b) if axis == 'x' else (b, h[3] + (LT if len(h) > 4 else 0), h[1]), 'hole', False) for h in holes]
            self.put(axis, a, b, ua, ub, bot, top, k, f'{name}: {w}. {s}', lid, self.INSIDE + cut)
        for h in holes:       # the loose lintels (A-A-6: angles 5 x 3 1/2 x 5/16, one under each wythe): the flat leg, all that shows, in the head of the opening
            if len(h) < 5: continue
            for k, a, b, *_ in L:
                if k == 'cmu': self.lintel(axis, a + .02, b - .02, h[0], h[1], h[3], f'{name}: lintel over the opening, L 5 x 3 1/2 x 5/16 under each wythe (A-A-6, loose lintel schedule; note 3 on A-A-8: "provide loose lintels as required over all fan, pipe and duct openings in masonry partitions")', extra=self.INSIDE)
    def cast(self, lo, hi, s):
        """a box of concrete less what stands in it"""
        lo, hi = np.array(lo, float), np.array(hi, float); obs = [b for b in self.SOLID + self.INSIDE + self.EDGE if (b.lo < hi - 2e-3).all() and (b.hi > lo + 2e-3).all()]; ax = []
        for k in range(3):
            v = sorted({float(lo[k]), float(hi[k])} | {float(q) for b in obs for q in (b.lo[k], b.hi[k]) if lo[k] < q < hi[k]}); c = [v[0]]
            for q in v[1:]:
                if q - c[-1] > 2.5e-3: c.append(q)
            c[-1] = float(hi[k]); ax.append(np.array(c))
        m = [(a[:-1] + a[1:]) / 2 for a in ax]; free = np.ones([len(q) for q in m], bool)
        for b in obs: free[np.ix_(*[(m[k] > b.lo[k]) & (m[k] < b.hi[k]) for k in range(3)])] = False
        k = self.src(s); n = free.shape
        for i, j, l in np.argwhere(free):
            if not free[i, j, l]: continue
            i1 = i + 1
            while i1 < n[0] and free[i1, j, l]: i1 += 1
            l1 = l + 1
            while l1 < n[2] and free[i:i1, j, l1].all(): l1 += 1
            j1 = j + 1
            while j1 < n[1] and free[i:i1, j1, l:l1].all(): j1 += 1
            free[i:i1, j:j1, l:l1] = False; v = [ax[0][i], ax[1][j], ax[2][l], ax[0][i1], ax[1][j1], ax[2][l1]]
            if min(v[3] - v[0], v[4] - v[1], v[5] - v[2]) < .004: continue
            self.boxes.append([round(float(q), 5) for q in v] + ['edge', k]); e = Body(v[:3], v[3:], 'edge', False); self.EDGE.append(e); self.done.append(e)
    def write(self, path, source):
        out = {'_source': source, 'srcs': self.srcs, 'boxes': self.boxes, 'prisms': self.prisms, 'polys': self.polys, 'doors': self.doors}
        open(path, 'w', encoding='utf-8', newline='\n').write(json.dumps(out, separators=(',', ':'), ensure_ascii=True).replace('],[', '],\n['))
