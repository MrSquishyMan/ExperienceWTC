"""Openings on a scanned concrete plan: each is drawn as a rectangle crossed by an X.  Long diagonal strokes are found with a
probabilistic Hough transform; a rising and a falling diagonal whose boxes coincide make one opening (their common box).
usage: python3 find_openings.py <image> '<fit json [a,b,c,d]>' [min_ft] -> JSON list of [x0, z0, x1, z1] in tower feet"""
import cv2, numpy as np, json, sys

def find(path, fit, min_ft=1.5):
    a, b, c, d = fit
    g = cv2.imread(path, 0)
    bw = (g < 150).astype(np.uint8) * 255
    L = cv2.HoughLinesP(bw, 1, np.pi / 360, threshold=int(1.2 * a), minLineLength=int(min_ft * a), maxLineGap=int(0.25 * a))
    up, dn = [], []
    for x1, y1, x2, y2 in (L.reshape(-1, 4) if L is not None else []):
        dx, dy = x2 - x1, y2 - y1
        if abs(dx) < 3 or abs(dy) < 3: continue
        ang = abs(np.degrees(np.arctan2(dy, dx))) % 180
        ang = min(ang, 180 - ang)
        if not 12 < ang < 78: continue
        box = (min(x1, x2), min(y1, y2), max(x1, x2), max(y1, y2))
        (up if dx * dy < 0 else dn).append(box)
    def iou(p, q):
        ix = max(0, min(p[2], q[2]) - max(p[0], q[0])); iy = max(0, min(p[3], q[3]) - max(p[1], q[1]))
        A = (p[2] - p[0]) * (p[3] - p[1]) + (q[2] - q[0]) * (q[3] - q[1]) - ix * iy
        return ix * iy / A if A > 0 else 0
    out = []
    for p in up:
        best = max(dn, key=lambda q: iou(p, q), default=None)
        if best is None or iou(p, best) < 0.6: continue
        bx = (min(p[0], best[0]), min(p[1], best[1]), max(p[2], best[2]), max(p[3], best[3]))
        r = [(bx[0] - b) / a, (bx[1] - d) / c, (bx[2] - b) / a, (bx[3] - d) / c]
        if any(abs(r[0] - o[0]) < 0.8 and abs(r[1] - o[1]) < 0.8 and abs(r[2] - o[2]) < 0.8 and abs(r[3] - o[3]) < 0.8 for o in out): continue
        out.append([round(v, 2) for v in r])
    return out

if __name__ == '__main__':
    print(json.dumps(find(sys.argv[1], json.loads(sys.argv[2]), float(sys.argv[3]) if len(sys.argv) > 3 else 1.5)))
