"""v2.22.1 (out of shaft_fill.py, v2.20.3; RULES 174): the floors' concrete in shafts and stairs run out to the faces of the block over and under it.
Each entry of `out`: the wall's face toward the shaft (the one of the walls over and under the floor that stands farther in), which way the wall lies, how long, from which height to which: filled there up to `deep` ft behind the
face wherever nothing stands.  Used by shaft_fill.py (B6 to B3) and b2_fill.py; tools/plans/shaft_flush.ts measures what is left."""
import json, os
import numpy as np
ROOT = os.path.dirname(os.path.abspath(__file__)) + '/../../'
from block_cut import Body
class Fill:
    def __init__(self, dump):
        self.B = [Body(s[:3], s[3:6], s[6], False, *[a or None for a in s[8:10]]) for s in json.load(open(dump, encoding='utf-8')) if s[0] is not None and not s[6].startswith(('slurry', 'arch:flush'))]; self.LO, self.HI = np.array([b.lo for b in self.B]), np.array([b.hi for b in self.B]); self.srcs, self.boxes = [], []
    def out(self, axis, face, way, u0, u1, y0, y1, src, mat='concrete', deep=.5):
        """axis: the face's normal, x or z; way +1 / -1: the wall lies that way"""
        a, b = sorted((face, face + way * deep)); lo, hi = (np.array(v, float) for v in (((a, y0, u0), (b, y1, u1)) if axis == 'x' else ((u0, y0, a), (u1, y1, b))))
        near = ((self.LO < hi - 2e-3) & (self.HI > lo + 2e-3)).all(1); B, boxes, srcs = self.B, self.boxes, self.srcs; obs = [(B[i].lo, B[i].hi, B[i].planes) for i in np.where(near)[0]] + [(np.array(q[:3]), np.array(q[3:6]), None) for q in boxes]; ax = []
        for k in range(3):
            v = sorted({float(lo[k]), float(hi[k])} | {float(q) for o in obs for q in (o[0][k], o[1][k]) if lo[k] < q < hi[k]}); c = [v[0]]
            for q in v[1:]:
                if q - c[-1] > 1.5e-3: c.append(q)
            c[-1] = float(hi[k]); ax.append(np.array(c))
        m = [(q[:-1] + q[1:]) / 2 for q in ax]; free = np.ones([len(q) for q in m], bool)
        obs = [(l - (.0016 if P is None else 0), h + (.0016 if P is None else 0), P) for l, h, P in obs]      # (a hair clear of what stands there)
        for l, h, P in obs:
            in_ = [(m[k] > l[k]) & (m[k] < h[k]) for k in range(3)]
            if P is None: free[np.ix_(*in_)] = False; continue
            g = np.stack(np.meshgrid(*[m[k][in_[k]] for k in range(3)], indexing='ij'), -1); e = np.stack(np.meshgrid(*[((ax[k][1:] - ax[k][:-1]) / 2)[in_[k]] for k in range(3)], indexing='ij'), -1); free[np.ix_(*in_)] &= ~((g @ np.array(P[0]).T - e @ np.abs(np.array(P[0])).T) < np.array(P[1]) - 1e-3).all(-1)      # (a cut or turned piece: any cell it touches)
        # only what is open toward the shaft: from the face inward as far as nothing stands
        k = 0 if axis == 'x' else 2; f = np.moveaxis(free, k, 0); f = f if way > 0 else f[::-1]; f = np.logical_and.accumulate(f, 0); f = f if way > 0 else f[::-1]; free = np.moveaxis(f, 0, k).copy(); n = free.shape; got = 0.
        if src not in srcs: srcs.append(src)
        for i, j, l in np.argwhere(free):
            if not free[i, j, l]: continue
            i1, j1, l1 = i + 1, j + 1, l + 1
            while i1 < n[0] and free[i1, j, l]: i1 += 1
            while l1 < n[2] and free[i:i1, j, l1].all(): l1 += 1
            while j1 < n[1] and free[i:i1, j1, l:l1].all(): j1 += 1
            free[i:i1, j:j1, l:l1] = False; v = [ax[0][i], ax[1][j], ax[2][l], ax[0][i1], ax[1][j1], ax[2][l1]]
            if min(v[3] - v[0], v[4] - v[1], v[5] - v[2]) < .003: continue
            v = [q + (.0008 if t < 3 else -.0008) for t, q in enumerate(v)]      # (a hair clear of what it is cast against)
            boxes.append([round(float(q), 5) for q in v] + [mat, srcs.index(src)]); got += (v[3] - v[0]) * (v[4] - v[1]) * (v[5] - v[2])
        print(f'{src[:70]:70s} {axis} {face:8.3f}  {got:6.2f} cu ft')
    def write(self, name): print(len(self.boxes), 'pieces'); json.dump({'srcs': self.srcs, 'boxes': self.boxes}, open(ROOT + 'data/tower_a/' + name, 'w'), separators=(',', ':'))
