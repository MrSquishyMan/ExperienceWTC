"""Register a scanned CORE plan (1/4" scale, no perimeter ring) to the tower frame on the core columns.
usage: python3 register_core.py <image> <px501> <py501> <px1008> <py1008>  (rough pixel centres of columns 501 and 1008)"""
import cv2, numpy as np, json, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
core = json.load(open(os.path.join(ROOT, 'data/tower_a/b6b5_rvt.json')))['core_columns']
g = cv2.imread(sys.argv[1], 0)
b = (g < 150).astype(np.uint8) * 255
cs, hier = cv2.findContours(b, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
B = []
for i, c in enumerate(cs):
    x, y, w, h = cv2.boundingRect(c)
    if 5 <= w <= 40 and 8 <= h <= 60 and hier[0][i][3] >= 0: B.append((x + w / 2, y + h / 2))
B = np.array(B)
p0 = np.array([float(v) for v in sys.argv[2:4]]); p1 = np.array([float(v) for v in sys.argv[4:6]])
c0 = next(c for c in core if c['id'] == '501'); c1 = next(c for c in core if c['id'] == '1008')
a = (p1[0] - p0[0]) / (c1['x'] - c0['x']); bb = p0[0] - a * c0['x']; cc = (p1[1] - p0[1]) / (c1['z'] - c0['z']); d = p0[1] - cc * c0['z']
for tol in (25, 12, 8, 6):
    PX = []
    for c in core:
        u, v = a * c['x'] + bb, cc * c['z'] + d
        dd = np.hypot(B[:, 0] - u, B[:, 1] - v); k = int(np.argmin(dd))
        if dd[k] < tol: PX.append((c['x'], c['z'], B[k, 0], B[k, 1]))
    P = np.array(PX)
    a, bb = np.polyfit(P[:, 0], P[:, 2], 1); cc, d = np.polyfit(P[:, 1], P[:, 3], 1)
r = np.sqrt(np.mean((P[:, 2] - (a * P[:, 0] + bb)) ** 2 + (P[:, 3] - (cc * P[:, 1] + d)) ** 2))
print(json.dumps({'fit': [a, bb, cc, d], 'n': len(P), 'rms_px': r}))
