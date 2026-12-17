"""heavy straight lines on SA-5 that no built member covers (candidates for members left out)"""
import os, sys, json, cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sa5reg as S, reg2
L = json.load(open('/home/claude/experiencewtc/data/tower_a/b3_framing.json'))
ink = (S.G < 140).astype(np.uint8)
heavy = cv2.erode(ink, np.ones((3, 3), np.uint8))                  # lines at least 3 px thick
hl = cv2.morphologyEx(heavy, cv2.MORPH_OPEN, np.ones((1, 30), np.uint8))
vl = cv2.morphologyEx(heavy, cv2.MORPH_OPEN, np.ones((30, 1), np.uint8))
built = np.zeros_like(ink)
for m in L['members']:
    pa = tuple(int(round(v)) for v in reg2.P(*m['a'])); pb = tuple(int(round(v)) for v in reg2.P(*m['b']))
    cv2.line(built, pa, pb, 1, 22)
# the wall line and the columns (perimeter wall drawn as a heavy line along the faces): mask the band outside |n| > 100
H, W = ink.shape
out = []
for name, img in (('EW', hl), ('NS', vl)):
    rest = img & (1 - built)
    n, lab, st, cen = cv2.connectedComponentsWithStats(rest)
    for i in range(1, n):
        x, y, w, h, a = st[i]
        ln = w if name == 'EW' else h
        if ln < 32: continue
        cx, cz = reg2_inv = None, None
        # model coordinates of the centre (linear inverse is enough to locate)
        u, v = x + w / 2, y + h / 2
        X = (u - S.FIT[1]) / S.FIT[0]; Z = (v - S.FIT[3]) / S.FIT[2]
        if max(abs(X), abs(Z)) > 101.5 or max(abs(X), abs(Z)) < -999: continue
        out.append((name, round(X, 1), round(Z, 1), round(ln / S.FIT[0], 1)))
out.sort(key=lambda q: (q[2], q[1]))
print(len(out))
for o in out: print(o)
