# register a scanned / marked plan image to world (x east, z south, feet): px = s*x + bx, py = s*z + bz (+ a small rotation r)
# by chamfer matching: sample our floor's core walls, minimise the mean distance to the drawing's dark linework.
import json, sys, numpy as np
from PIL import Image
from scipy import ndimage, optimize
Image.MAX_IMAGE_PIXELS = None
def wall_pts(D, box=(-82, -44, 82, 44), step=.5):
    P = []
    for w in D['walls']:
        (ax, az), (bx, bz) = w['a'], w['b']; L = np.hypot(bx - ax, bz - az)
        if L < 1: continue
        n = int(L / step) + 1; t = np.linspace(0, 1, n)
        x, z = ax + (bx - ax) * t, az + (bz - az) * t
        k = (x > box[0]) & (x < box[2]) & (z > box[1]) & (z < box[3])
        # both faces of the wall (the drawing shows faces, not centrelines)
        ux, uz = (bx - ax) / L, (bz - az) / L; nx, nz = uz, -ux
        for s in (1, -1): P.append(np.c_[x[k] + s * nx * w['t'] / 2, z[k] + s * nz * w['t'] / 2])
    return np.vstack(P)
def dist_map(img, thr=110):
    g = np.asarray(img.convert('L'), float); dark = g < thr
    return ndimage.distance_transform_edt(~dark)
def cost(p, P, DT, cap=12):
    s, bx, bz, r = p; c, sn = np.cos(r), np.sin(r)
    X = s * (c * P[:, 0] - sn * P[:, 1]) + bx; Y = s * (sn * P[:, 0] + c * P[:, 1]) + bz
    h, w = DT.shape; k = (X >= 0) & (X < w - 1) & (Y >= 0) & (Y < h - 1)
    if k.mean() < .9: return 1e3
    d = DT[Y[k].astype(int), X[k].astype(int)]; return np.minimum(d, cap).mean()
def fit(img, D, s0, bx0, bz0, span=(.12, 120, 120), box=(-82, -44, 82, 44)):
    P = wall_pts(D, box); DT = dist_map(img); best = None
    for s in np.linspace(s0 * (1 - span[0]), s0 * (1 + span[0]), 25):
        for bx in np.linspace(bx0 - span[1], bx0 + span[1], 25):
            for bz in np.linspace(bz0 - span[2], bz0 + span[2], 25):
                c = cost((s, bx, bz, 0), P, DT, cap=30)
                if best is None or c < best[0]: best = (c, s, bx, bz)
    r = optimize.minimize(lambda p: cost(p, P, DT), [best[1], best[2], best[3], 0], method='Nelder-Mead',
                          options=dict(xatol=1e-3, fatol=1e-4, maxiter=4000, initial_simplex=None))
    return r.x, r.fun, best
