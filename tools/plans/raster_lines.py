"""Beam centre lines off a raster framing plan (scan), registered to the tower frame on the columns.
Long thin dark runs are kept by morphological opening with long horizontal / vertical kernels; each run becomes a segment.
register(img, pairs): least-squares x = a*px + b, z = c*py + d from (px, py, x, z) pairs.   (no rotation: the scans are square)
usage (module): segs = lines(gray, kernel_px); then to_model(segs, fit)"""
import cv2, numpy as np

def binar(g, thr=150): return (g < thr).astype(np.uint8)

def lines(g, k=28, thr=150, min_len=20):
    b = binar(g, thr)
    out = []
    for axis in ('h', 'v'):
        ker = cv2.getStructuringElement(cv2.MORPH_RECT, (k, 1) if axis == 'h' else (1, k))
        m = cv2.morphologyEx(b, cv2.MORPH_OPEN, ker)
        n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
        for i in range(1, n):
            x, y, w, h, a = st[i]
            if axis == 'h' and w >= min_len and h <= 6: out.append(('h', x, y + h / 2, x + w, y + h / 2))
            if axis == 'v' and h >= min_len and w <= 6: out.append(('v', x + w / 2, y, x + w / 2, y + h))
    return out

def fit(pairs):
    P = np.array(pairs, float)
    a, b = np.polyfit(P[:, 0], P[:, 2], 1); c, d = np.polyfit(P[:, 1], P[:, 3], 1)
    return a, b, c, d
