"""Walls and encasements off the user's Revit plan (vector PDF): regions bounded by the cut outlines (1.296 pt) and filled with a
hatch (0.24 pt: dark grey = masonry wall, mid grey = concrete encasement), rasterised at 1 px = 1", decomposed into rectangles.
usage: python3 rvt_walls.py <svg> <out.json>"""
import json, os, sys
import numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rvt_plan import register

PX = 36.0          # px per ft (3 px an inch: the 3" layers survive the outline)
EXT = 116.0        # ft each side of the centre
DARK, MID = 'rgb(9.803772%, 9.803772%, 9.803772%)', 'rgb(52.157593%, 52.157593%, 52.157593%)'

def rects(mask):
    """greedy maximal rectangles covering a binary mask (row runs merged downward)"""
    m = mask.copy().astype(np.uint8); H, W = m.shape; out = []
    while True:
        ys, xs = np.nonzero(m)
        if not len(ys): break
        y0, x0 = ys[0], xs[0]
        x1 = x0
        while x1 + 1 < W and m[y0, x1 + 1]: x1 += 1
        y1 = y0
        while y1 + 1 < H and m[y1 + 1, x0:x1 + 1].all(): y1 += 1
        m[y0:y1 + 1, x0:x1 + 1] = 0
        out.append((x0, y0, x1 + 1, y1 + 1))
    return out

def walls(svg):
    P, fit, n, N, rms = register(svg)
    a, b, c, d = fit
    S = int(2 * EXT * PX)
    toPx = lambda p: (((p[0] - b) / a + EXT) * PX, ((p[1] - d) / c + EXT) * PX)
    edge = np.zeros((S, S), np.uint8); hd = np.zeros((S, S), np.uint8); hm = np.zeros((S, S), np.uint8)
    for sw, col, cl, pp in P:
        pts = np.array([toPx(p) for p in pp], np.float64)
        q = np.round(pts * 4).astype(np.int32)   # 2 fractional bits
        if abs(sw - 1.296) < 0.01 and col == 'rgb(0%, 0%, 0%)': cv2.polylines(edge, [q], cl, 1, 1, cv2.LINE_8, 2)
        elif abs(sw - 0.24) < 0.01 and col == DARK: cv2.polylines(hd, [q], cl, 1, 1, cv2.LINE_8, 2)
        elif abs(sw - 0.24) < 0.01 and col == MID: cv2.polylines(hm, [q], cl, 1, 1, cv2.LINE_8, 2)
    # outlines thickened by a pixel for the regions: a hairline gap in an outline must not join a wall to the room beside it
    edge_t = cv2.dilate(edge, np.ones((3, 3), np.uint8))
    free = (edge_t == 0).astype(np.uint8)
    n, lab = cv2.connectedComponents(free, connectivity=4)
    area = np.bincount(lab.ravel(), minlength=n)
    sd = np.bincount(lab.ravel(), weights=(hd > 0).ravel().astype(float), minlength=n)
    sm = np.bincount(lab.ravel(), weights=(hm > 0).ravel().astype(float), minlength=n)
    dens_d, dens_m = sd / np.maximum(area, 1), sm / np.maximum(area, 1)
    big = area > 0.35 * S * S / 4   # the rooms (and the outside) are large and unhatched
    wall = (dens_d > 0.006) & (dens_d >= dens_m) & ~big; wall[0] = False   # hatched only: an unhatched enclosed space is a void (chase)
    enc = (dens_m > 0.006) & (dens_m > dens_d) & ~big; enc[0] = False
    out = {}
    for name, sel in (('wall', wall), ('encasement', enc)):
        mask = sel[lab]
        # the outline pixels belong to the solid they bound: grow by one pixel into edges only
        grown = cv2.dilate(mask.astype(np.uint8), np.ones((5, 5), np.uint8)) & (edge_t > 0) & (cv2.dilate(mask.astype(np.uint8), np.ones((3, 3), np.uint8)) | (edge > 0))
        mask = mask | (grown > 0)
        R = rects(mask)
        out[name] = [[round(x0 / PX - EXT, 3), round(y0 / PX - EXT, 3), round(x1 / PX - EXT, 3), round(y1 / PX - EXT, 3)] for x0, y0, x1, y1 in R if (x1 - x0) * (y1 - y0) >= 36]
    out['fit'] = fit; out['rms_in'] = rms
    return out, edge, lab, wall, enc

if __name__ == '__main__':
    o, edge, lab, wall, enc = walls(sys.argv[1])
    json.dump(o, open(sys.argv[2], 'w'))
    print({k: len(v) for k, v in o.items() if isinstance(v, list) and k != 'fit'})
    im = np.full(edge.shape + (3,), 255, np.uint8)
    im[wall[lab]] = (60, 60, 200); im[enc[lab]] = (60, 170, 60); im[edge > 0] = (0, 0, 0)
    return_mask = None
    cv2.imwrite('/tmp/rvt_walls.png', cv2.resize(im, None, fx=0.15, fy=0.15, interpolation=cv2.INTER_AREA))
