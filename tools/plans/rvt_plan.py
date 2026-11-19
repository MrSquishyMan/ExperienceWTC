"""The user's Revit architectural sheets (vector PDF, 1/8" = 1'-0"): register the page to the tower frame on its steel columns.
Columns are drawn in the 0.864 pt black class; their pieces are merged into outlines, their centres matched to the known columns
(data/tower_a/b6b5_rvt.json) and fitted (px = a*x + b, py = c*z + d, page points)."""
import json, os, sys
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rvt_svg import paths
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def boxes_of(P, w, col='rgb(0%, 0%, 0%)', gap=0.6):
    bb = [(min(p[0] for p in pp), min(p[1] for p in pp), max(p[0] for p in pp), max(p[1] for p in pp)) for sw, c, cl, pp in P if abs(sw - w) < 0.01 and c == col]
    merged = []
    for b in sorted(bb):
        hit = [i for i, m in enumerate(merged) if b[0] <= m[2] + gap and b[2] >= m[0] - gap and b[1] <= m[3] + gap and b[3] >= m[1] - gap]
        if hit:
            m = merged[hit[0]]; merged[hit[0]] = (min(m[0], b[0]), min(m[1], b[1]), max(m[2], b[2]), max(m[3], b[3]))
        else: merged.append(b)
    for _ in range(3):   # pieces merged late may now touch
        out = []
        for b in merged:
            hit = [i for i, m in enumerate(out) if b[0] <= m[2] + gap and b[2] >= m[0] - gap and b[1] <= m[3] + gap and b[3] >= m[1] - gap]
            if hit: m = out[hit[0]]; out[hit[0]] = (min(m[0], b[0]), min(m[1], b[1]), max(m[2], b[2]), max(m[3], b[3]))
            else: out.append(b)
        merged = out
    return merged

def register(svg):
    P = list(paths(svg))
    B = [b for b in boxes_of(P, 0.864) if 4 < b[2] - b[0] < 60 and 4 < b[3] - b[1] < 60]
    C = np.array([((b[0] + b[2]) / 2, (b[1] + b[3]) / 2) for b in B])
    D = json.load(open(os.path.join(ROOT, 'data/tower_a/b6b5_rvt.json')))
    K = np.array([(c['x'], c['z']) for c in D['perimeter_columns'] + D['core_columns'] + D['intermediate_columns']])
    T = cKDTree(C)
    a = c = 9.0; b = (C[:, 0].min() + C[:, 0].max()) / 2; d = (C[:, 1].min() + C[:, 1].max()) / 2
    for tol in (12, 6, 3, 2):
        dd, k = T.query(np.c_[a * K[:, 0] + b, c * K[:, 1] + d]); m = dd < tol
        a, b = np.polyfit(K[m, 0], C[k[m], 0], 1); c, d = np.polyfit(K[m, 1], C[k[m], 1], 1)
    dd, k = T.query(np.c_[a * K[:, 0] + b, c * K[:, 1] + d]); m = dd < 2
    return P, [a, b, c, d], int(m.sum()), len(K), float(np.sqrt((dd[m] ** 2).mean()) / a * 12)

if __name__ == '__main__':
    P, f, n, N, r = register(sys.argv[1]); print(json.dumps({'fit': f, 'matched': n, 'of': N, 'rms_in': r}))
