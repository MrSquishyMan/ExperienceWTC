"""Openings (rectangles crossed by an X) on a registered concrete-plan scan, found by ink along cell diagonals.
Cells: every rectangle between two horizontal and two vertical lines of the scan's own linework (raster_lines.lines) up to
max_ft a side; a cell is an opening when BOTH of its diagonals are inked along >= frac of their length (and its edges too).
Diagonal reinforcing bars run corner to corner over several bays, so they ink one diagonal of a cell, not both.
usage: python3 xboxes.py <image> '<fit>' '<box x0,z0,x1,z1>' [max_ft] -> JSON [[x0,z0,x1,z1], ...]"""
import cv2, numpy as np, json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from raster_lines import lines

def xboxes(path, fit, box, max_ft=26.0, frac=0.72):
    a, b, c, d = fit
    g = cv2.imread(path, 0)
    ink = cv2.dilate((g < 160).astype(np.uint8), np.ones((3, 3), np.uint8))
    segs = lines(g, k=max(10, int(1.6 * a)), thr=160, min_len=int(2.5 * a))
    P = lambda x, z: (a * x + b, c * z + d)
    x0p, y0p = P(box[0], box[1]); x1p, y1p = P(box[2], box[3])
    H = sorted(set(round(s[2]) for s in segs if s[0] == 'h' and y0p <= s[2] <= y1p))
    V = sorted(set(round(s[1]) for s in segs if s[0] == 'v' and x0p <= s[1] <= x1p))
    def dedup(v):
        out = []
        for t in v:
            if not out or t - out[-1] > max(3, 0.5 * a): out.append(t)
        return out
    H, V = dedup(H), dedup(V)
    def along(p, q, n=None):
        n = n or int(max(abs(q[0] - p[0]), abs(q[1] - p[1])))
        if n < 4: return 0
        xs = np.linspace(p[0], q[0], n).astype(int); ys = np.linspace(p[1], q[1], n).astype(int)
        m = (xs >= 0) & (ys >= 0) & (xs < g.shape[1]) & (ys < g.shape[0])
        return ink[ys[m], xs[m]].mean() if m.any() else 0
    hits = []
    mx = max_ft * a
    for i, ya in enumerate(H):
        for yb in H[i + 1:i + 7]:
            if yb - ya < 1.2 * a: continue
            if yb - ya > mx: break
            for j, xa in enumerate(V):
                for xb in V[j + 1:j + 7]:
                    if xb - xa < 1.2 * a: continue
                    if xb - xa > mx: break
                    if along((xa, ya), (xb, yb)) < frac or along((xa, yb), (xb, ya)) < frac: continue
                    e = [along((xa, ya), (xb, ya)), along((xa, yb), (xb, yb)), along((xa, ya), (xa, yb)), along((xb, ya), (xb, yb))]
                    if min(e) < 0.6: continue
                    hits.append((xa, ya, xb, yb))
    # keep minimal boxes (a box containing a hit is not itself an opening unless no hit is inside it)
    hits = [h for h in hits if not any(o != h and o[0] >= h[0] - 2 and o[1] >= h[1] - 2 and o[2] <= h[2] + 2 and o[3] <= h[3] + 2 for o in hits)]
    return [[round((h[0] - b) / a, 2), round((h[1] - d) / c, 2), round((h[2] - b) / a, 2), round((h[3] - d) / c, 2)] for h in hits]

if __name__ == '__main__':
    r = xboxes(sys.argv[1], json.loads(sys.argv[2]), json.loads(sys.argv[3]), float(sys.argv[4]) if len(sys.argv) > 4 else 26.0)
    print(json.dumps(r))
