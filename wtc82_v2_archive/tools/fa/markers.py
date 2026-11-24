import sys, json, numpy as np
from PIL import Image
from scipy import ndimage
Image.MAX_IMAGE_PIXELS = None
A = '/mnt/user-data/attachments/3a278e2d-8638-5341-8ccd-3c144df8ea34/'
def find(f, kind, grow=6):
    a = np.asarray(Image.open(A + f).convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = {'red': (r > 170) & (g < 110) & (b < 110) & (r - g > 90),
         'magenta': (r > 170) & (b > 170) & (g < 120),
         'green': (g > 170) & (r < 140) & (b < 140) & (g - r > 60)}[kind]
    big = ndimage.binary_dilation(m, iterations=grow); lab, n = ndimage.label(big); out = []
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        k = (lab[sl] == i) & m[sl]; ys, xs = np.nonzero(k)
        if len(xs) < 30: continue
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        fill = len(xs) / float(h * w)
        out.append(dict(px=float(xs.mean() + sl[1].start), py=float(ys.mean() + sl[0].start), w=w, h=h, fill=round(fill, 3), n=len(xs)))
    return out
def to_world(T, px, py):
    c, s = np.cos(T['r']), np.sin(T['r']); u, v = (px - T['bx']) / T['s'], (py - T['bz']) / T['s']
    return c * u + s * v, -s * u + c * v
if __name__ == '__main__':
    name, f, kind = sys.argv[1:4]; T = json.load(open(name + '_reg.json')); M = find(f, kind)
    for m in M: m['x'], m['z'] = [round(v, 2) for v in to_world(T, m['px'], m['py'])]
    M.sort(key=lambda m: (m['z'], m['x'])); json.dump(M, open(name + '_marks.json', 'w'), indent=0)
    for m in M: print(m['x'], m['z'], 'size', m['w'], m['h'], 'fill', m['fill'])
    print(len(M))
