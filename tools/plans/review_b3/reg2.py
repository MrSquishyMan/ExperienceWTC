"""SA-5 local registration for the review (v2.5.12): each column's drawn box found as the union of the holes inside its outline (a beam
line drawn through a box splits it in two: one hole's centre is a quarter of the box off), matched to the column's true centre; a point's
pixel is the quadratic fit plus the IDW of the 4 nearest columns' residuals."""
import os, sys, json, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import sa5reg as S
D = json.load(open('/home/claude/experiencewtc/data/tower_a/b6b5_rvt.json'))
ALL = D['core_columns'] + D['perimeter_columns'] + D.get('intermediate_columns', [])
b = (S.G < 150).astype(np.uint8) * 255
cs, hier = cv2.findContours(b, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
H = np.array([cv2.boundingRect(c) for i, c in enumerate(cs) if hier[0][i][3] >= 0], float)    # holes: x, y, w, h
HC = np.c_[H[:, 0] + H[:, 2] / 2, H[:, 1] + H[:, 3] / 2]
a = S.FIT[0]
RES = []
for c in ALL:
    u, v = S.px(c['x'], c['z']); hw, hh = c['sx'] / 2 * a, c['sz'] / 2 * S.FIT[2]
    sel = (np.abs(HC[:, 0] - u) < hw + 6) & (np.abs(HC[:, 1] - v) < hh + 6) & (H[:, 2] < 2 * hw + 4) & (H[:, 3] < 2 * hh + 4)
    if not sel.any(): continue
    x0, y0 = H[sel, 0].min(), H[sel, 1].min(); x1, y1 = (H[sel, 0] + H[sel, 2]).max(), (H[sel, 1] + H[sel, 3]).max()
    if (x1 - x0) < 0.35 * 2 * hw or (y1 - y0) < 0.35 * 2 * hh: continue
    RES.append((c['x'], c['z'], (x0 + x1) / 2 - u, (y0 + y1) / 2 - v))
RES = np.array(RES)
def P(x, z, n=4):
    u, v = S.px(x, z)
    d = np.hypot(RES[:, 0] - x, RES[:, 1] - z); i = np.argsort(d)[:n]; w = 1 / (d[i] + 3)
    return u + (w * RES[i, 2]).sum() / w.sum(), v + (w * RES[i, 3]).sum() / w.sum()
if __name__ == '__main__':
    r = np.hypot(RES[:, 2], RES[:, 3])
    print(len(ALL), 'columns,', len(RES), 'matched; residual px: median', np.median(r).round(2), 'p90', np.percentile(r, 90).round(2), 'max', r.max().round(2))
