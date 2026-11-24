import sys, json, numpy as np
from PIL import Image
sys.path.insert(0, '.'); import register as R
D = json.load(open('../../data/f82.json'))
A = '/mnt/user-data/attachments/3a278e2d-8638-5341-8ccd-3c144df8ea34/'
name, f, s0, bx0, bz0, sp = sys.argv[1], sys.argv[2], *map(float, sys.argv[3:6]), float(sys.argv[6])
img = Image.open(A + f).convert('RGB')
# the markup colours are not linework: blank them before matching
a = np.asarray(img).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
col = ((r - g > 60) & (r - b > 60)) | ((r > 180) & (b > 180) & (g < 120)) | ((g - r > 60) & (g - b > 60))
a[col] = 255; img = Image.fromarray(a.astype(np.uint8))
P = R.wall_pts(D); np.random.seed(1); idx = np.random.choice(len(P), min(5000, len(P)), replace=False)
R.wall_pts_cache = P[idx]
orig = R.wall_pts; R.wall_pts = lambda D, box=None: P[idx]
p, c, best = R.fit(img, D, s0, bx0, bz0, span=(sp, 160, 160))
print(name, 'coarse', [round(v, 3) for v in best], 'fit', [round(v, 4) for v in p], 'cost', round(c, 3))
json.dump(dict(s=p[0], bx=p[1], bz=p[2], r=p[3], cost=c), open(name + '_reg.json', 'w'))
