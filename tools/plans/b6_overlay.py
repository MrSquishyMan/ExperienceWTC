"""v2.15.6: B6's and B5's walls laid over their sheets: a check only, nothing is ever taken off the scan (RULES 156).  It answers two questions the other checks cannot: is a wall drawn that is not built,
is a wall built where none is drawn.  What it finds is read off the strings and built from them.
usage: python tools/plans/b6_overlay.py <sheet.tif> <El> <out.png>      (A-A-8 at El 246, A-A-9 at El 258; about 1 1/2 min)
green: built and drawn; red: built, no ink; blue: heavy ink, nothing built.  `long`: straight heavy ink over 1.6 ft with nothing on it: a wall left out, else a roof's edge, a stair's string, a column line, lettering."""
import json, sys
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
Image.MAX_IMAGE_PIXELS = None
W = json.load(open(__file__.replace('\\', '/').rsplit('/tools/', 1)[0] + '/data/tower_a/b6_walls.json', encoding='utf-8'))
def cut(y):
    """the walls' section at El y: boxes, the pieces cut on a slope, the corner wall"""
    R = [[b[0], b[2], b[3], b[5]] for b in W['boxes'] if b[6] in ('cmu', 'parge', 'insul', 'edge', 'concrete') and b[1] < y < b[4]]
    for p in W['prisms']:
        if p['axis'] not in ('x', 'z'): continue
        Q = p['pts']; X = sorted(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) for a, b in zip(Q, Q[1:] + Q[:1]) if (a[1] > y) != (b[1] > y)); n0, n1 = sorted(p['n'])
        for i in range(0, len(X) - 1, 2): R.append([X[i], n0, X[i + 1], n1] if p['axis'] == 'x' else [n0, X[i], n1, X[i + 1]])
    return R, [p['pts'] for p in W['polys'] if p['bot'] < y < p['top']]
def mask(R, P, f, size):
    m = Image.new('L', size, 0); d = ImageDraw.Draw(m)
    for x0, z0, x1, z1 in R:
        a, b = f(x0, z0), f(x1, z1); d.rectangle((min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1])), fill=255)
    for p in P: d.polygon([tuple(f(*q)) for q in p], fill=255)
    return np.asarray(m) > 0
to = lambda q: (lambda x, z: (q[0] + x * q[2] + z * q[4], q[1] + z * q[3] - x * q[4]))          # (q: the tower's middle in pixels, pixels to the foot both ways, turn)
def register(ink, R, P):
    size = ink.shape[::-1]; score = lambda q: (lambda m: (ink & m).sum() / m.sum())(mask(R, P, to(q), size)); s = 11.74
    small = ink[:ink.shape[0] // 4 * 4, :ink.shape[1] // 4 * 4].reshape(ink.shape[0] // 4, 4, -1, 4).any((1, 3)); m = mask(R, P, to([110 * s / 4, 110 * s / 4, s / 4, s / 4, 0]), (int(55 * s), int(55 * s)))
    F = np.fft.rfft2(small.astype(float)); G = np.fft.rfft2(m.astype(float), small.shape); c = np.fft.irfft2(F * np.conj(G), small.shape); j, i = np.unravel_index(c.argmax(), c.shape)
    q = [i * 4 + 110 * s, j * 4 + 110 * s, s, s, 0.]; best = score(q); st = [4, 4, .02, .02, .02]
    for _ in range(9):
        up = True
        while up:
            up = False
            for k in range(5):
                for g in (1, -1):
                    t = list(q); t[k] += g * st[k]; v = score(t)
                    if v > best + 1e-6: best, q, up = v, t, True
        st = [v / 2 for v in st]
    return q, best
def blobs(M, least):
    seen = np.zeros(M.shape, bool)
    for i, j in np.argwhere(M):
        if seen[i, j]: continue
        Q, n = deque([(i, j)]), []; seen[i, j] = True
        while Q:
            u, v = Q.popleft(); n.append((u, v))
            for s, t in ((u + 1, v), (u - 1, v), (u, v + 1), (u, v - 1)):
                if 0 <= s < M.shape[0] and 0 <= t < M.shape[1] and M[s, t] and not seen[s, t]: seen[s, t] = True; Q.append((s, t))
        if len(n) >= least: n = np.array(n); yield len(n), n.min(0), n.max(0)
if __name__ == '__main__':
    im = Image.open(sys.argv[1]).convert('L'); R, P = cut(float(sys.argv[2])); q, best = register(np.asarray(im) < 128, R, P); print('on the sheet:', [round(v, 3) for v in q], 'of the walls on ink:', round(best, 3))
    f = to(q); a, b = f(-110, -110), f(110, 110); box = (max(int(a[0]), 0), max(int(a[1]), 0), int(b[0]), int(b[1])); K = 2; im = im.crop(box); im = im.resize((im.width * K, im.height * K)); ink = np.asarray(im) < 140
    m = mask(R, P, lambda x, z: tuple((v - w) * K for v, w in zip(f(x, z), box)), im.size)
    grow = lambda a, r, F=ImageFilter.MaxFilter: np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(F(2 * r + 1))) > 0
    heavy = grow(grow(ink, 3, ImageFilter.MinFilter), 3); red, blue = m & ~grow(ink, 5), heavy & ~grow(m, 5)
    o = np.full(ink.shape + (3,), 255, np.uint8); o[ink] = 150; o[m] = (120, 200, 120); o[m & ink] = (40, 90, 40); o[red] = (255, 0, 0); o[blue] = (0, 60, 255); Image.fromarray(o).save(sys.argv[3])
    ft = lambda p: ((p[1] / K + box[0] - q[0]) / q[2], (p[0] / K + box[1] - q[1]) / q[3])
    for name, M in (('built, no ink', red), ('long', blue)):
        L = []
        for n, lo, hi in blobs(M, 120):
            (x0, z0), (x1, z1) = ft(lo), ft(hi); l, w = max(x1 - x0, z1 - z0), min(x1 - x0, z1 - z0); area = n / (K * q[2]) ** 2
            if name != 'long' or (l > 1.6 and w < 1.6 and area > .62 * l * w and max(abs(v) for v in (x0, z0, x1, z1)) < 106.5): L.append((l, w, x0, x1, z0, z1))
        for v in sorted(L, reverse=True)[:40]: print('%-14s %5.1f x %.2f ft   x %7.1f .. %6.1f   z %7.1f .. %6.1f' % (name, *v))
