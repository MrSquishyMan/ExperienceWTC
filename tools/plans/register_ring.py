"""Register a scanned plan to the tower frame on its ring of perimeter columns (hollow squares).
usage: python3 register_ring.py <image> -> prints a, b, c, d with px = a*x + b, py = c*z + d (and the rms in px)"""
import cv2, numpy as np, json, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
per = json.load(open(os.path.join(ROOT, 'data/tower_a/b6b5_rvt.json')))['perimeter_columns']
def boxes(g, lo=7, hi=26):
    b = (g < 150).astype(np.uint8) * 255
    cs, hier = cv2.findContours(b, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    out = []
    for i, c in enumerate(cs):
        x, y, w, h = cv2.boundingRect(c)
        if lo <= w <= hi and lo <= h <= hi and hier[0][i][3] >= 0 and 0.6 < w / h < 1.6: out.append((x + w / 2, y + h / 2))
    return np.array(out)
def register(path):
    g = cv2.imread(path, 0); B = boxes(g)
    # initial guess: the ring is the largest square of boxes; use the extreme quantiles
    xs, ys = np.sort(B[:, 0]), np.sort(B[:, 1])
    best = None
    for it in range(6):
        if best is None:
            # coarse: find x range / y range containing many boxes along lines
            hx = np.histogram(B[:, 0], bins=200)[0]; hy = np.histogram(B[:, 1], bins=200)[0]
            ex = np.histogram(B[:, 0], bins=200)[1]; ey = np.histogram(B[:, 1], bins=200)[1]
            cx = sorted(np.argsort(hx)[-2:]); cy = sorted(np.argsort(hy)[-2:])
            x0, x1 = (ex[cx[0]] + ex[cx[0] + 1]) / 2, (ex[cx[1]] + ex[cx[1] + 1]) / 2
            y0, y1 = (ey[cy[0]] + ey[cy[0] + 1]) / 2, (ey[cy[1]] + ey[cy[1] + 1]) / 2
            a = (x1 - x0) / (2 * 103.583); b = (x0 + x1) / 2; c = (y1 - y0) / (2 * 103.583); d = (y0 + y1) / 2
        else: a, b, c, d = best
        PX, PZ = [], []
        for p in per:
            u, v = a * p['x'] + b, c * p['z'] + d
            dd = np.hypot(B[:, 0] - u, B[:, 1] - v); k = int(np.argmin(dd))
            if dd[k] < 8: PX.append((p['x'], B[k, 0])); PZ.append((p['z'], B[k, 1]))
        PX, PZ = np.array(PX), np.array(PZ)
        a, b = np.polyfit(PX[:, 0], PX[:, 1], 1); c, d = np.polyfit(PZ[:, 0], PZ[:, 1], 1)
        best = (a, b, c, d)
    r = np.sqrt(np.mean((PX[:, 1] - (a * PX[:, 0] + b)) ** 2 + (PZ[:, 1] - (c * PZ[:, 0] + d)) ** 2))
    return best, len(PX), r
if __name__ == '__main__':
    f, n, r = register(sys.argv[1]); print(json.dumps({'fit': f, 'n': n, 'rms_px': r}))
