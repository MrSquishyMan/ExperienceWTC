"""Register a scanned plan to the tower frame without hand-picked points: every hollow box in the scan is a column candidate; the
fit (px = a*x + b, py = c*z + d, a ~ c) that lands the most known columns on boxes wins, then is refined by least squares.
usage: python3 register_auto.py <image> [core|ring|all] [min_px_per_ft max_px_per_ft]"""
import cv2, numpy as np, json, sys, os
from scipy.spatial import cKDTree
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = json.load(open(os.path.join(ROOT, 'data/tower_a/b6b5_rvt.json')))
def columns(kind):
    if kind == 'core': return [(c['x'], c['z']) for c in D['core_columns']]
    if kind == 'ring': return [(c['x'], c['z']) for c in D['perimeter_columns']]
    return [(c['x'], c['z']) for c in D['core_columns'] + D['perimeter_columns']]
def boxes(g):
    b = (g < 150).astype(np.uint8) * 255
    cs, hier = cv2.findContours(b, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    out = []
    for i, c in enumerate(cs):
        x, y, w, h = cv2.boundingRect(c)
        if 4 <= w <= 70 and 4 <= h <= 90 and hier[0][i][3] >= 0: out.append((x + w / 2, y + h / 2))
    return np.array(out)
def register(path, kind='core', smin=4.0, smax=30.0):
    g = cv2.imread(path, 0); B = boxes(g); T = cKDTree(B)
    C = np.array(columns(kind))
    i0 = int(np.argmin(C[:, 0] + C[:, 1])); i1 = int(np.argmax(C[:, 0] + C[:, 1]))   # NW and SE extremes
    best = (0, None)
    for p in B:
        for q in B:
            a = (q[0] - p[0]) / (C[i1, 0] - C[i0, 0]); c = (q[1] - p[1]) / (C[i1, 1] - C[i0, 1])
            if not (smin < a < smax) or abs(a / c - 1) > 0.04: continue
            b = p[0] - a * C[i0, 0]; d = p[1] - c * C[i0, 1]
            P = np.c_[a * C[:, 0] + b, c * C[:, 1] + d]
            n = int((T.query(P)[0] < max(3, 0.3 * a)).sum())
            if n > best[0]: best = (n, (a, b, c, d))
    a, b, c, d = best[1]
    for tol in (0.5, 0.3, 0.2):
        P = np.c_[a * C[:, 0] + b, c * C[:, 1] + d]; dd, k = T.query(P); m = dd < max(2.5, tol * a)
        a, b = np.polyfit(C[m, 0], B[k[m], 0], 1); c, d = np.polyfit(C[m, 1], B[k[m], 1], 1)
    P = np.c_[a * C[:, 0] + b, c * C[:, 1] + d]; dd, k = T.query(P); m = dd < max(2.5, 0.2 * a)
    return [a, b, c, d], int(m.sum()), float(np.sqrt((dd[m] ** 2).mean()))
if __name__ == '__main__':
    kind = sys.argv[2] if len(sys.argv) > 2 else 'core'
    s = [float(v) for v in sys.argv[3:5]] if len(sys.argv) > 4 else [4.0, 30.0]
    f, n, r = register(sys.argv[1], kind, *s); print(json.dumps({'fit': f, 'n': n, 'rms_px': r}))
