"""Openings' outlines and casings' joints (v2.6.9): reads top_map's rasters and lists, level by level,
  - the casings and slabs round each opening whose top is not the floor's;
  - the openings whose outline is not clean: edges under 8" long (notches, nibs, steps), the columns standing in the edge excepted.
usage: node /tmp/top_map.mjs ... ; python3 tools/plans/outline_check.py b2 b3 b4 b5"""
import os, sys, numpy as np
from scipy import ndimage
N, X0 = 2544, -106
TMP = os.environ.get('TOPMAP', '/tmp')                     # (v2.8.3: where top_map wrote its rasters)
BAND = {'f3': (340, 344.0), 'f4': (351.5, 355.5), 'f5': (363, 367.0), 'f6': (374.5, 378.5), 'f2': (328.5, 331.7917), 'f1': (304, 309.5), 'b1': (288, 294.0), 'b2': (278, 284.0), 'b3': (269, 274.0), 'b4': (259, 264.0), 'b5': (246, None)}
def load(lv):
    y0, f = BAND[lv]; c = np.fromfile(f'{TMP}/top_{lv}.con', np.int16).reshape(N, N).astype(float); s = np.fromfile(f'{TMP}/top_{lv}.stl', np.int16).reshape(N, N)
    return np.where(c < 0, np.nan, c / 192 + y0), s >= 0, f
def edges(m):
    """straight runs of the mask's boundary: (axis, at, a, b) in cells"""
    out = []
    P = np.pad(m, 1).astype(np.int8)
    for ax in (0, 1):
        D = np.diff(P, axis=ax)
        for k in range(D.shape[ax]):
            row = D[k] if ax == 0 else D[:, k]
            for sg in (1, -1):
                r = np.diff(np.r_[0, (row == sg).astype(np.int8), 0]); st, en = np.where(r == 1)[0], np.where(r == -1)[0]
                out += [(ax, k - 1 + 0, a - 1, b - 1) for a, b in zip(st, en)]
    return out
if __name__ == '__main__':
    for lv in sys.argv[1:]:
        C, S, f = load(lv); core = np.zeros((N, N), bool); core[int(50 * 12):int(162 * 12), int(0):int(200 * 12)] = True
        low = np.isnan(C) | (C < (f - 1.5 if f else 248.6)); low &= core
        solid = ~low | ndimage.binary_dilation(S & low, iterations=1)
        lab, n = ndimage.label(~solid)
        print('=====', lv)
        for k, sl in enumerate(ndimage.find_objects(lab), 1):
            m = lab[sl] == k; area = m.sum() / 144
            if area < 2 or area > 2500: continue
            x, z = X0 + sl[1].start / 12, X0 + sl[0].start / 12; x1, z1 = X0 + sl[1].stop / 12, X0 + sl[0].stop / 12
            big = tuple(slice(max(q.start - 14, 0), q.stop + 14) for q in sl); M = lab[big] == k; ring = ndimage.binary_dilation(M, iterations=3) & ~M
            tops = C[big][ring & ~np.isnan(C[big])]; tops = tops[tops > (f - 1.5 if f else 248.6)]
            v, c = np.unique(np.round(tops, 2), return_counts=True)
            short = [e for e in edges(m) if e[3] - e[2] < 8]
            st = ndimage.binary_dilation(S[sl], iterations=3)
            keep = []
            for ax, at, a, b in short:
                j, i = (min(max(at, 0), m.shape[0] - 1), (a + b) // 2) if ax == 0 else ((a + b) // 2, min(max(at, 0), m.shape[1] - 1))
                j, i = min(max(j, 0), m.shape[0] - 1), min(max(i, 0), m.shape[1] - 1)
                if not st[j, i]: keep.append((round(x + i / 12, 2), round(z + j / 12, 2), b - a))
            offt = {float(a): int(b) for a, b in zip(v, c) if f is None or abs(a - f) > .01}
            print(f'opening {x:.2f}..{x1:.2f} x {z:.2f}..{z1:.2f} ({area:.0f} sq ft)', 'tops', offt if offt else 'flush', '| short edges', keep[:8] if keep else 'none')
