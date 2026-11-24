import json, numpy as np, cv2, sys
from PIL import Image
sys.path.insert(0, '.'); from markers import to_world
Image.MAX_IMAGE_PIXELS = None
A = '/mnt/user-data/attachments/3a278e2d-8638-5341-8ccd-3c144df8ea34/'
a = np.asarray(Image.open(A + 'bafcf5bf-image.jpg').convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
m = ((r > 170) & (g < 110) & (b < 110) & (r - g > 90)).astype(np.uint8) * 255
# accumulate ring evidence: for a ring of radius R, every red pixel votes for centres at distance R (vectorised via filtering)
R = 62; k = np.zeros((2 * R + 9, 2 * R + 9), np.float32); cv2.circle(k, (R + 4, R + 4), R, 1, 3)
acc = cv2.filter2D(m.astype(np.float32) / 255, -1, k)
T = json.load(open('strobe_reg.json')); out = []
acc2 = acc.copy()
while True:
    i = np.argmax(acc2); y, x = divmod(i, acc2.shape[1]); v = acc2[y, x]
    if v < 700: break
    out.append((x, y, float(v))); cv2.circle(acc2, (int(x), int(y)), 45, 0, -1)
res = []
for x, y, v in out:
    wx, wz = to_world(T, x, y); res.append(dict(px=int(x), py=int(y), x=round(wx, 2), z=round(wz, 2), v=round(v)))
res.sort(key=lambda d: (d['z'], d['x'])); json.dump(res, open('strobe_rings.json', 'w'), indent=0)
for d in res: print(d)
print(len(res), 'max vote', k.sum())
