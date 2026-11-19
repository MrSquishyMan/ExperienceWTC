"""Check a candidate beam line against a registered framing scan: the fraction of its length drawn in ink, and the stroke's weight.
Beams are drawn as heavy single lines; dimension, leader and grid lines are light.  coverage: samples every 1 px along the line,
a sample counts when ink lies within +-tol px across it; weight: the median width (px) of the dark run across the line.
usage (module): ink(g, fit, beam) -> (coverage, weight)"""
import numpy as np

def ink(g, fit, b, tol=2, thr=150, trim_ft=1.5):
    a, bb, c, d = fit
    x0, z0, x1, z1 = b['x0'], b['z0'], b['x1'], b['z1']
    h = abs(z1 - z0) < 0.1
    P = lambda x, z: (a * x + bb, c * z + d)
    lo, hi = (min(x0, x1), max(x0, x1)) if h else (min(z0, z1), max(z0, z1))
    lo, hi = lo + trim_ft, hi - trim_ft          # ends sit in columns / girders: judge the span
    if hi - lo < 1: lo, hi = lo - trim_ft * 0.8, hi + trim_ft * 0.8
    line = z0 if h else x0
    n = max(4, int((hi - lo) * a))
    hits, widths = 0, []
    H, W = g.shape
    for t in np.linspace(lo, hi, n):
        px, py = P(t, line) if h else P(line, t)
        px, py = int(round(px)), int(round(py))
        if not (8 <= px < W - 8 and 8 <= py < H - 8): continue
        prof = g[py - 6:py + 7, px] if h else g[py, px - 6:px + 7]
        dark = prof < thr
        if dark[6 - tol:6 + tol + 1].any():
            hits += 1
            # width of the dark run through the nearest dark sample to the centre
            idx = [i for i in range(13) if dark[i]]
            k = min(idx, key=lambda i: abs(i - 6)); l = k; r = k
            while l > 0 and dark[l - 1]: l -= 1
            while r < 12 and dark[r + 1]: r += 1
            widths.append(r - l + 1)
    return hits / n, (float(np.median(widths)) if widths else 0.0)
