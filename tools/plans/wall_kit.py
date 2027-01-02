"""v2.20.1: what cuts and collects a level's masonry, taken out of b6_walls.py word for word so that B6 / B5 and the levels above build their walls with the same tools (RULES: shared builder, no second copy).
A Walls holds the level's bodies (what is built) and what has been laid; b6_walls.py and b4_walls.py use its functions by their names there.  How block is cut: block_cut.py."""
import json, re
import numpy as np
from block_cut import Body, layer
IN = 1 / 12
LT = 5 / 16 * IN                                    # a lintel's flat leg
FILLED = 'the user, v2.15.4 ("meet the top of the concrete with the CMU and fill that one sliver with concrete"); A-A-9 A/9, B/9, C/9: the beam\'s and the slab\'s concrete out to the wall\'s face'
GROUT = 'the joint round the steel where it stands in or passes through the block, filled with grout, 1/8" behind the face (the user, v2.15.5); no sheet: ASSUMED'
CUTB = 'a cut block where the steel leaves more than a joint (the user, 2027-01-01: no large grouted spots); no sheet: ASSUMED'

class Walls:
    def __init__(self, B, cast_in):
        """B: the bodies (block_cut.Body); cast_in: a pattern for the tags that are cast in where concrete is laid (the framing), all else is left out of it"""
        self.B = B; self.LO, self.HI = np.array([b.lo for b in B]), np.array([b.hi for b in B])
        self.boxes, self.prisms, self.polys, self.doors, self.srcs, self.done, self.INSIDE, self.EDGE = [], [], [], [], [], [], [], []; self.openings = []; self.walls = []
        self.SOLID = [b for b in B if not cast_in.match(b.tag)]
    def reach(self, L, lo, hi):
        """v2.23.1: the bodies of the list L (it only grows) whose boxes come into lo .. hi, in their order; their corners are kept in arrays"""
        C = self.__dict__.setdefault('_reach', {}).setdefault(id(L), [L, 0, np.zeros((256, 3)), np.zeros((256, 3))]); n = len(L)
        if n > len(C[2]): m = 2 * n; C[2:] = [np.vstack([A[:C[1]], np.zeros((m - C[1], 3))]) for A in C[2:]]
        for i in range(C[1], n): C[2][i], C[3][i] = L[i].lo, L[i].hi
        C[1] = n; return [L[i] for i in np.where(((C[2][:n] < hi) & (C[3][:n] > lo)).all(1))[0]]
    def src(self, s):
        if s not in self.srcs: self.srcs.append(s)
        return self.srcs.index(s)
    def put(self, axis, n0, n1, u0, u1, y0, y1, kind, s, lid=False, extra=(), beside=True):
        """one layer, cut round all that is in its way"""
        if min(n1 - n0, u1 - u0, y1 - y0) < .02: return
        lo, hi = np.array((u0, y0, n0) if axis == 'x' else (n0, y0, u0)), np.array((u1, y1, n1) if axis == 'x' else (n1, y1, u1))
        near = [self.B[i] for i in np.where(((self.LO < hi + .05) & (self.HI > lo - .05)).all(1))[0]] + self.reach(self.done, lo + 1e-5, hi - 1e-5) + [b for b in extra if (b.lo < hi - 1e-5).all() and (b.hi > lo + 1e-5).all()]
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
        n0, n1 = sorted((n0, n1)); u0, u1 = sorted((u0, u1)); self.walls.append([name, axis, *(float(v) for v in (n0, n1, u0, u1, bot, top)), [[float(v) for v in h[:4]] for h in holes]])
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
    def parge_columns(self, wraps, cols, seeds, h, y0, y1, s, shut=(), closed=()):
        """v2.20.7: 1" of cement parging on the block of `cols` where they stand in a room (b6_walls.py's `parged`, taken over for the levels above): the room is flooded in plan at El h from `seeds`;
        shut: boxes (x0, z0, x1, z1) that count as wall (doors, openings to what is not built); closed: points the flood must not reach"""
        G = .25; ng = int(2 * 107 / G); at = lambda v: int((v + 107) / G); solid = np.zeros((ng, ng), bool)
        def fill(x0, z0, x1, z1): solid[max(0, at(x0)):at(x1 - 1e-4) + 1, max(0, at(z0)):at(z1 - 1e-4) + 1] = True
        for v in self.boxes:
            if v[1] < h < v[4]: fill(v[0], v[2], v[3], v[5])
        for b in self.INSIDE:
            if b.lo[1] < h < b.hi[1]: fill(b.lo[0], b.lo[2], b.hi[0], b.hi[2])
        for q in shut: fill(*q)
        air = np.zeros_like(solid); go = [(at(a), at(b)) for a, b in seeds]
        for a in go: assert not solid[a], 'the seed stands in a wall'; air[a] = True
        while go:
            i, j = go.pop()
            for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                if 0 <= a < ng and 0 <= b < ng and not solid[a, b] and not air[a, b]: air[a, b] = True; go.append((a, b))
        assert not air[0].any() and not any(air[at(a), at(b)] for a, b in closed), 'the room is not closed'
        print('parged room:', round(air.sum() * G * G), 'sq ft; columns:', end=' ')
        for c in cols:
            b, on = wraps[c][0], {}
            for f, k, face, sg in (('W', 0, b.lo[0], -1), ('E', 0, b.hi[0], 1), ('N', 2, b.lo[2], -1), ('S', 2, b.hi[2], 1)):
                u = 2 - k; run = [v for v in np.arange(b.lo[u] + .05, b.hi[u], .1) if air[tuple(at(q) for q in ((face + sg * .3, v) if k == 0 else (v, face + sg * .3)))]]
                if run: on[f] = (k, u, face, sg, max(b.lo[u], min(run) - .4), min(b.hi[u], max(run) + .4))      # (.4: the plan's squares by a wall count as wall; what runs into it is cut)
            for f, (k, u, face, sg, u0, u1) in on.items():
                if k == 0:                              # (the corners: the west and the east sides run on over the ends of the others)
                    if 'N' in on and u0 < b.lo[u] + .11: u0 = b.lo[u] - IN
                    if 'S' in on and u1 > b.hi[u] - .11: u1 = b.hi[u] + IN
                self.put('z' if k == 0 else 'x', *sorted((face, face + sg * IN)), float(u0), float(u1), y0, y1, 'parge', s, True, self.INSIDE)
            if on: print(c + ':' + ''.join(on), end=' ')
        print()
    def cast(self, lo, hi, s):
        """a box of concrete less what stands in it"""
        lo, hi = np.array(lo, float), np.array(hi, float); obs = self.reach(self.SOLID, lo + 2e-3, hi - 2e-3) + [b for b in self.INSIDE + self.EDGE if (b.lo < hi - 2e-3).all() and (b.hi > lo + 2e-3).all()]; ax = []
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
    def seal(self, tiled=lambda name: False, deep=2 * IN):
        """v2.20.3 (the user, on the slots left beside the steel: "fix these little openings at the bottoms of steel beams with grout or whatever and then let the facing tile cover it"): what is still open in a
        wall's face when all is laid, closed 2" deep with grout, 1/8" behind the face; flush where `tiled` says that the glazed block runs over it.  The columns' hollows are left"""
        import re as _re
        col = {}
        for b in self.B:
            m = _re.match(r'col:\w+:\d+', b.tag)
            if m: q = col.setdefault(m[0], [b.lo.copy(), b.hi.copy()]); q[0] = np.minimum(q[0], b.lo); q[1] = np.maximum(q[1], b.hi)
        P = [(b.lo, b.hi, b) for b in list(self.B) + list(self.done) + list(self.INSIDE)] + [(a, b, None) for a, b in col.values()]
        LO, HI = np.array([p[0] for p in P]), np.array([p[1] for p in P]); new, area, cut_ = [], 0., 0
        for name, axis, n0, n1, u0, u1, bot, top, holes in self.walls:
            k, u = (2, 0) if axis == 'x' else (0, 2)
            for way in ((-1, 1) if not name.startswith('column ') else (int(name.split()[2]),)):      # (a column's block: its outer faces alone)
                fl = tiled(name); f = (n0 if way < 0 else n1) - way * (0 if fl else IN / 8); lo, hi = np.zeros(3), np.zeros(3)
                lo[u], hi[u], lo[1], hi[1] = u0, u1, bot, top; lo[k], hi[k] = sorted((f, f - way * deep)); near = np.where(((LO < hi - 1e-4) & (HI > lo + 1e-4)).all(1))[0]; ax = []
                obs = [(LO[i], HI[i], P[i][2]) for i in near if not (name.startswith('column ') and P[i][2] is not None and P[i][2].tag == 'column')] + [(a, b, None) for a, b in new if (a < hi - 1e-4).all() and (b > lo + 1e-4).all()]
                for h in holes: a, b = lo.copy(), hi.copy(); a[u], b[u], a[1], b[1] = h[0], h[1], h[2], h[3] + LT; obs.append((a, b, None))
                for t in range(3):
                    v = sorted({float(lo[t]), float(hi[t])} | {float(q) for o in obs for q in (o[0][t], o[1][t]) if lo[t] < q < hi[t]} | ({float(q) for o in obs if t != u and o[2] is not None and o[2].tag.startswith('brace') and o[0][k] < lo[k] - .1 and o[1][k] > hi[k] + .1 for q in (np.arange(max(lo[1], o[0][1]), min(hi[1], o[1][1]), IN / 2)[1:] if t == 1 else [f - way * IN / 2, f - way * IN])})); c = [v[0]]   # (v2.20.6: beside a slanted brace in steps of 1/2", up and in)
                    for q in v[1:]:
                        if q - c[-1] > 1.5e-3: c.append(q)
                    c[-1] = float(hi[t]); ax.append(np.array(c))
                m = [(a[:-1] + a[1:]) / 2 for a in ax]; free = np.ones([len(q) for q in m], bool)
                w_ = [(a[1:] - a[:-1]) / 2 for a in ax]
                for a, b, o in obs:
                    ix = np.ix_(*[(m[t] > a[t] - 1e-9) & (m[t] < b[t] + 1e-9) for t in range(3)])
                    if o is not None and getattr(o, 'planes', None) is not None:      # (a cut piece or turned plate: not its whole box)
                        g = np.stack(np.meshgrid(*[m[t][(m[t] > a[t] - 1e-9) & (m[t] < b[t] + 1e-9)] for t in range(3)], indexing='ij'), -1); N, D = np.array(o.planes[0]), np.array(o.planes[1]); e = np.stack(np.meshgrid(*[w_[t][(m[t] > a[t] - 1e-9) & (m[t] < b[t] + 1e-9)] for t in range(3)], indexing='ij'), -1); free[ix] &= ~((g @ N.T - e @ np.abs(N).T) < D - 1e-3).all(-1)      # (any cell it touches)
                    else: free[ix] = False
                g = np.moveaxis(free, k, 0); g = g[::-1] if way > 0 else g; g = np.logical_and.accumulate(g, 0); g = g[::-1] if way > 0 else g; free = np.moveaxis(g, 0, k).copy(); n = free.shape; s = self.src(GROUT)
                for i, j, l in np.argwhere(free):
                    if not free[i, j, l]: continue
                    i1, j1, l1 = i + 1, j + 1, l + 1
                    while i1 < n[0] and free[i1, j, l]: i1 += 1
                    while l1 < n[2] and free[i:i1, j, l1].all(): l1 += 1
                    while j1 < n[1] and free[i:i1, j1, l:l1].all(): j1 += 1
                    free[i:i1, j:j1, l:l1] = False; a, b = np.array([ax[0][i], ax[1][j], ax[2][l]]), np.array([ax[0][i1], ax[1][j1], ax[2][l1]]); d = b - a
                    if d.min() < .004 or max(d[u], d[1]) < .03: continue
                    if d[u] * d[1] > 6 and d[k] < deep - .01: continue      # (a steel plate's whole face, an inch behind the wall's: the tower's corners)
                    a, b = a + .0016, b - .0016; a[k], b[k] = (a[k] - .0016, b[k]) if way < 0 else (a[k], b[k] + .0016)      # (a hair clear of its neighbours, its face kept)
                    if not fl and min(d[u], d[1]) >= .5 and d[k] >= .1:      # (v2.22.11, the user: "no large grouted spots": six inches and more each way is a cut block, out to the wall's face)
                        o_, h_ = a.copy(), b.copy(); cut_ += 1
                        if way < 0: o_[k], h_[k] = a[k] - IN / 8, a[k]
                        else: o_[k], h_[k] = b[k], b[k] + IN / 8
                        if not ((LO < h_ - 1e-4) & (HI > o_ + 1e-4)).all(1).any() and not any((p_ < h_ - 1e-4).all() and (q_ > o_ + 1e-4).all() for p_, q_ in new): a[k], b[k] = (a[k] - IN / 8, b[k]) if way < 0 else (a[k], b[k] + IN / 8)
                        new.append((a, b)); self.boxes.append([round(float(q), 5) for q in (*a, *b)] + ['cmu', self.src(CUTB)]); continue
                    new.append((a, b)); area += d[u] * d[1] * 144; self.boxes.append([round(float(q), 5) for q in (*a, *b)] + ['cmu' if fl else 'grout', s])
        for a, b in new: self.done.append(Body(a, b, 'here', False))
        print(f'closed in the faces: {len(new)} pieces, {area:.0f} sq in; {cut_} of them cut blocks')
    def cut_prisms(self, axis, v, where=lambda n: True):
        """v2.21.7: the slant-cut pieces of walls along `axis` that run through the cross wall at v, cut in two there: each room's part has its own finish (level_paint.py takes the most of a whole piece)"""
        out, n = [], 0
        for p in self.prisms:
            P = p['pts']; u = [q[0] for q in P]
            if p['axis'] != axis or not where(sum(p['n']) / 2) or not min(u) + .02 < v < max(u) - .02: out.append(p); continue
            for sg in (1, -1):
                Q = []
                for a, b in zip(P, P[1:] + P[:1]):
                    da, db = sg * (v - a[0]), sg * (v - b[0])
                    if da >= 0: Q.append(list(a))
                    if da * db < 0: t = da / (da - db); Q.append([round(float(v), 5), round(a[1] + (b[1] - a[1]) * t, 5)])
                Q = [q for i, q in enumerate(Q) if abs(q[0] - Q[i - 1][0]) + abs(q[1] - Q[i - 1][1]) > 1e-4]
                if len(Q) > 2: out.append({**p, 'pts': Q})
            n += 1
        self.prisms[:] = out; print('slant-cut pieces parted at a cross wall:', n)
    def tile_over(self, tiled, deep=2 * IN):
        """v2.21.7: in a wall of glazed block the grout beside steel stops 2" behind the face and the block runs over it (the user, v2.20.3: "and then let the facing tile cover it"); where the steel comes nearer, right before it"""
        STEEL = [b for b in self.B if b.tag.startswith(('str:', 'col:', 'brace', 'strut', 'spandrel'))]; n = 0; SL, SH = np.array([b.lo for b in STEEL]), np.array([b.hi for b in STEEL])
        GR = [g for g in self.boxes if g[6] == 'grout']; GA = np.array([g[:6] for g in GR]); SK = [s for s in self.boxes if s[6] == 'cmu' and min(s[3] - s[0], s[5] - s[2]) < .02]      # (v2.23.1: the grout, the skins of block: kept beside the list)
        for name, axis, n0, n1, u0, u1, bot, top, holes in self.walls:
            if name.startswith('column ') or not tiled(name): continue
            k, u = (2, 0) if axis == 'x' else (0, 2)
            for ig in np.where((GA[:, k] > n0 - .02) & (GA[:, k + 3] < n1 + .02) & (GA[:, u] > u0 - .02) & (GA[:, u + 3] < u1 + .02) & (GA[:, 1] > bot - .02) & (GA[:, 4] < top + .02))[0]:
                g = GR[ig]; NS = [STEEL[i] for i in np.where(((SL < np.array(g[3:6]) + .01) & (SH > np.array(g[:3]) - .01)).all(1))[0]]
                for way in (-1, 1):
                    f = n0 if way < 0 else n1; m = g[k] if way < 0 else g[k + 3]
                    if abs(m - f) > .013: continue
                    d = min([deep, g[k + 3] - g[k] - .02] + [abs(f - float(b.hi[k] if way > 0 else b.lo[k])) - .01 for b in NS if b.lo[u] < g[u + 3] - 1e-3 and b.hi[u] > g[u] + 1e-3 and b.lo[1] < g[4] - 1e-3 and b.hi[1] > g[1] + 1e-3 and b.lo[k] < g[k + 3] and b.hi[k] > g[k]])
                    if d < .04: continue
                    c = list(g); c[6] = 'cmu'
                    if way < 0: c[k], c[k + 3] = round(float(f), 5), round(float(f + d), 5); g[k] = c[k + 3]
                    else: c[k], c[k + 3] = round(float(f - d), 5), round(float(f), 5); g[k + 3] = c[k]
                    self.boxes.append(c); n += 1; GA[ig] = g[:6]
                    for s in [s for s in SK if s[k + 3] - s[k] < .02 and s[k] > c[k] - .002 and s[k + 3] < c[k + 3] + .002 and all(s[i] < c[i + 3] - 1e-4 and s[i + 3] > c[i] + 1e-4 for i in (1, u))]:      # (the skin of block that had stood before the grout)
                        self.boxes.remove(s); SK.remove(s); lo, hi = max(s[1], c[1]), min(s[4], c[4])
                        for y0, y1, v0, v1 in ((s[1], lo, s[u], s[u + 3]), (hi, s[4], s[u], s[u + 3]), (lo, hi, s[u], c[u]), (lo, hi, c[u + 3], s[u + 3])):
                            if y1 - y0 > 1e-3 and v1 - v0 > 1e-3: t = list(s); t[1], t[4], t[u], t[u + 3] = y0, y1, v0, v1; self.boxes.append(t); SK.append(t)
        print('facing tile over the grout:', n)
    def cast_skins(self, casts, tiled, src):
        """v2.21.8: a skin of block under 3/8" right before a beam's or a slab's concrete is that concrete (the user, v2.15.4: not "a sliver of a texture"): what of it has concrete behind it, flush with the wall's face; not where glazed block runs"""
        T = [((n0, n1, u0, u1) if axis == 'z' else (u0, u1, n0, n1), bot, top) for name, axis, n0, n1, u0, u1, bot, top, holes in self.walls if not name.startswith('column ') and tiled(name)]; n = 0
        for g in [g for g in self.boxes if g[6] == 'cmu' and min(g[3] - g[0], g[5] - g[2]) < .031]:
            k = 0 if g[3] - g[0] < g[5] - g[2] else 2; u = 2 - k; mx, mz = (g[0] + g[3]) / 2, (g[2] + g[5]) / 2
            if any(x0 < mx < x1 and z0 < mz < z1 and b < g[4] and t > g[1] for (x0, x1, z0, z1), b, t in T): continue
            parts = [g]
            for b in casts:
                if min(abs(float(b.hi[k]) - g[k]), abs(float(b.lo[k]) - g[k + 3])) > .003 or any(b.lo[i] > g[i + 3] - .01 or b.hi[i] < g[i] + .01 for i in (1, u)): continue
                rest = []
                for q in parts:
                    I = list(q); ok = True
                    for i in (1, u):
                        I[i], I[i + 3] = max(q[i], float(b.lo[i])), min(q[i + 3], float(b.hi[i]))
                        if I[i] - q[i] < .021: I[i] = q[i]           # (no thread of block left beside it)
                        if q[i + 3] - I[i + 3] < .021: I[i + 3] = q[i + 3]
                        ok = ok and I[i + 3] - I[i] > .02
                    if not ok: rest.append(q); continue
                    r = list(q)
                    for i in (1, u):
                        if I[i] - r[i] > 1e-4: c = list(r); c[i + 3] = I[i]; rest.append(c)
                        if r[i + 3] - I[i + 3] > 1e-4: c = list(r); c[i] = I[i + 3]; rest.append(c)
                        r[i], r[i + 3] = I[i], I[i + 3]
                    I[6:] = ['edge', src]; self.boxes.append([round(float(v), 5) for v in I[:6]] + I[6:]); n += 1
                parts = rest
            if parts != [g]: self.boxes.remove(g); self.boxes.extend([round(float(v), 5) for v in q[:6]] + q[6:] for q in parts)
        print('skins of block before concrete, now concrete:', n)
    def write(self, path, source):
        out = {'_source': source, 'srcs': self.srcs, 'boxes': self.boxes, 'prisms': self.prisms, 'polys': self.polys, 'doors': self.doors}
        if self.openings: out['openings'] = self.openings      # (along an axis at n from u to u: open to what is not built)
        open(path, 'w', encoding='utf-8', newline='\n').write(json.dumps(out, separators=(',', ':'), ensure_ascii=True).replace('],[', '],\n['))
