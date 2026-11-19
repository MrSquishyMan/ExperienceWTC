"""Beam centre lines off a scanned framing plan (1/8" or 1/4"), registered to the tower frame (register_auto.py).
1. long thin dark runs (morphological opening, raster_lines.lines) -> segments -> tower feet
2. collinear pieces merged (gaps under 1'-2" bridged: text and column outlines break the lines)
3. kept only if both ends are supported: a column (any), another kept beam crossing or meeting it, or the exterior wall line
   (iterated: unsupported dimension and leader lines fall away)
usage: python3 raster_framing.py <image> '<fit>' <out.json> [region: tower|core]"""
import cv2, numpy as np, json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from raster_lines import lines
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = json.load(open(os.path.join(ROOT, 'data/tower_a/b6b5_rvt.json')))
COLS = D['core_columns'] + D['perimeter_columns'] + D['intermediate_columns']

def framing(path, fit, region='tower', min_len=4.0, keep_len=7.0, kf=2.2):
    a, b, c, d = fit
    g = cv2.imread(path, 0)
    segs = lines(g, k=max(14, int(kf * a)), thr=150, min_len=int(min(min_len, 2.5) * a))
    X = lambda px: (px - b) / a; Z = lambda py: (py - d) / c
    lim = (103.0, 103.0) if region == 'tower' else (67.5, 43.6)
    S = []
    for k, x0, y0, x1, y1 in segs:
        s = [k, X(x0), Z(y0), X(x1), Z(y1)]
        mx, mz = (s[1] + s[3]) / 2, (s[2] + s[4]) / 2
        if abs(mx) < lim[0] and abs(mz) < lim[1]: S.append(s)
    def merge(k):
        L = [s for s in S if s[0] == k]
        key = (lambda s: s[2]) if k == 'h' else (lambda s: s[1])
        lo = (lambda s: s[1]) if k == 'h' else (lambda s: s[2]); hi = (lambda s: s[3]) if k == 'h' else (lambda s: s[4])
        L.sort(key=lambda s: (round(key(s) / 0.5), lo(s)))
        out = []
        for s in L:
            for o in out:
                if abs(o['c'] - key(s)) < 0.4 and lo(s) <= o['hi'] + 1.2 and hi(s) >= o['lo'] - 1.2:
                    o['lo'] = min(o['lo'], lo(s)); o['hi'] = max(o['hi'], hi(s)); o['cs'].append(key(s)); break
            else: out.append({'k': k, 'c': key(s), 'lo': lo(s), 'hi': hi(s), 'cs': [key(s)]})
        for o in out: o['c'] = float(np.median(o['cs'])); del o['cs']
        return [o for o in out if o['hi'] - o['lo'] >= min_len]
    M = merge('h') + merge('v')
    # column outlines are not beams: a line lying along a column's face, no longer than the column, goes
    def on_col(o):
        for q in COLS:
            hx, hz = q['sx'] / 2 + 0.6, q['sz'] / 2 + 0.6
            if o['k'] == 'h' and abs(o['c'] - q['z']) < hz and o['lo'] > q['x'] - hx - 1 and o['hi'] < q['x'] + hx + 1: return True
            if o['k'] == 'v' and abs(o['c'] - q['x']) < hx and o['lo'] > q['z'] - hz - 1 and o['hi'] < q['z'] + hz + 1: return True
        return False
    M = [o for o in M if not on_col(o)]
    def ends(o): return [(o['lo'], o['c']), (o['hi'], o['c'])] if o['k'] == 'h' else [(o['c'], o['lo']), (o['c'], o['hi'])]
    def sup(p, o, live):
        x, z = p
        for q in COLS:
            if abs(x - q['x']) < q['sx'] / 2 + 1.0 and abs(z - q['z']) < q['sz'] / 2 + 1.0: return True
        for q in live:
            if q is o or q['k'] == o['k']: continue
            if q['k'] == 'h' and abs(z - q['c']) < 1.0 and q['lo'] - 1.0 < x < q['hi'] + 1.0: return True
            if q['k'] == 'v' and abs(x - q['c']) < 1.0 and q['lo'] - 1.0 < z < q['hi'] + 1.0: return True
        if region == 'tower' and (abs(x) > 101 or abs(z) > 101): return True
        return False
    live = list(M)
    for _ in range(8):
        keep = [o for o in live if o['hi'] - o['lo'] >= keep_len or all(sup(p, o, live) for p in ends(o))]
        if len(keep) == len(live): break
        live = keep
    return [{'x0': round(o['lo'] if o['k'] == 'h' else o['c'], 3), 'z0': round(o['c'] if o['k'] == 'h' else o['lo'], 3),
             'x1': round(o['hi'] if o['k'] == 'h' else o['c'], 3), 'z1': round(o['c'] if o['k'] == 'h' else o['hi'], 3)} for o in live]

if __name__ == '__main__':
    B = framing(sys.argv[1], json.loads(sys.argv[2]), sys.argv[4] if len(sys.argv) > 4 else 'tower')
    json.dump(B, open(sys.argv[3], 'w')); print(len(B), 'beams')
