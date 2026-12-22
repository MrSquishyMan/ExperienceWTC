"""The narrow slots, nibs and ledges of a level's concrete (v2.9.5): what a carpenter would not form.  The level's horizontal cuts, every inch or
so where a top or a bottom changes: along x and along z, each run of air under 4" between two concrete (or column) faces, each run of concrete under
3" between two of air, and in the top view each strip under 3" whose level is another than both its neighbours'.  Columns and spandrel plates count as
solid; a casing round a column (colcase) is not a ledge.
  npx esbuild tools/plans/band_dump.ts ... ; Q='[[-106,-106,106,106,<lo>,<hi>,"c","^(arch:f1|col:)"]]' OUT=x.json node band_dump.mjs   (every solid as its box)
usage: python tools/plans/sliver_check.py x.json lo hi [slot inches 4] [nib inches 3]"""
import json, sys
import numpy as np
f, lo, hi = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); SL = float(sys.argv[4]) if len(sys.argv) > 4 else 4; NB = float(sys.argv[5]) if len(sys.argv) > 5 else 3
D = [d for d in json.load(open(f))['c'] if 'colcase' not in d['tag'] and not d['tag'].split(':')[-1] in ('fillet', 'weld', 'lug') and 'guard' not in d['tag'] and 'ladder' not in d['tag']]
B = [(d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2], d['lo'][1], d['hi'][1], 2 if not d['tag'].startswith('arch') else 1, d['tag']) for d in D]
B = [(a, b, c, e, y0 + 302 if y0 < 200 else y0, y1 + 302 if y1 < 200 else y1, k, t) for a, b, c, e, y0, y1, k, t in B]
def grid(v):
    o = []
    for q in sorted(v):
        if not o or q - o[-1] > 2e-3: o.append(q)
    return np.array(o)
GX = grid([q for b in B for q in b[:2]]); GZ = grid([q for b in B for q in b[2:4]]); ys = [y for y in grid([q for b in B if b[6] == 1 for q in b[4:6]]) if lo - 1e-6 <= y <= hi + 1e-6]
ix = lambda x: int(np.abs(GX - x).argmin()); iz = lambda z: int(np.abs(GZ - z).argmin()); NX, NZ = len(GX) - 1, len(GZ) - 1
def runs(M, G, T, out, y):
    """M[row, i]: 0 air, 1 concrete, 2 column; the runs along i"""
    for r in range(M.shape[0]):
        row = M[r]; ch = np.flatnonzero(np.diff(row != 0)) + 1; e = np.r_[0, ch, len(row)]
        for a, b in zip(e[1:-2], e[2:-1]):
            w = (G[b] - G[a]) * 12; s = row[a] != 0
            if s and (row[a:b] == 2).any(): continue
            if w < (NB if s else SL) and w > .02 and not (not s and row[a - 1] == 2 and row[b] == 2): out.setdefault((s, a, b), []).append((r, y))
res = {}
for y0, y1 in zip(ys, ys[1:]):
    y = (y0 + y1) / 2; M = np.zeros((NZ, NX), np.uint8)
    for b in B:
        if b[4] < y < b[5]: q = (slice(iz(b[2]), iz(b[3])), slice(ix(b[0]), ix(b[1]))); M[q] = np.maximum(M[q], b[6])
    for ax, A, G in ((0, M, GX), (1, M.T, GZ)): runs(A, G, None, res.setdefault(ax, {}), (y0, y1))
T = np.zeros((NZ, NX))
for b in B:
    q = (slice(iz(b[2]), iz(b[3])), slice(ix(b[0]), ix(b[1])))
    if b[6] == 2: T[q] = 999
    elif b[5] <= hi + 8: T[q] = np.where(T[q] == 999, 999, np.maximum(T[q], b[5]))
L = []
for ax in (0, 1):
    G, H = (GX, GZ) if ax == 0 else (GZ, GX)
    for (s, a, b), v in res[ax].items():
        byy = {}
        for r, y in v: byy.setdefault(r, []).append(y)
        rs = sorted(byy); st = 0
        for k in range(1, len(rs) + 1):
            if k == len(rs) or rs[k] != rs[k - 1] + 1:
                yy = [q for r in rs[st:k] for q in byy[r]]; L.append(('nib ' if s else 'slot', ax, G[a], G[b], H[rs[st]], H[rs[k - 1] + 1], min(q[0] for q in yy), max(q[1] for q in yy))); st = k
    A = T if ax == 0 else T.T; seen = {}
    for r in range(A.shape[0]):
        ch = np.flatnonzero(np.abs(np.diff(A[r])) > 1e-3) + 1; e = np.r_[0, ch, A.shape[1]]
        for a, b in zip(e[1:-2], e[2:-1]):
            if A[r, a] in (0, 999): continue
            w = (G[b] - G[a]) * 12
            if .02 < w < NB: seen.setdefault((a, b, round(A[r, a], 3), round(A[r, a - 1], 3), round(A[r, b], 3)), []).append(r)
    for (a, b, t, p, q), rs in seen.items():
        st = 0
        for k in range(1, len(rs) + 1):
            if k == len(rs) or rs[k] != rs[k - 1] + 1: L.append(('step', ax, G[a], G[b], H[rs[st]], H[rs[k - 1] + 1], t, (p, q))); st = k
L.sort(key=lambda q: (q[0], -(q[5] - q[4])))
for k, ax, a, b, c, d, y0, y1 in L:
    if d - c < .5 / 12: continue
    print(f'{k} {"xz"[ax]} {(b - a) * 12:5.2f}" wide {(d - c) * 12:7.1f}" long  {"x" if ax == 0 else "z"} {a:.3f} {b:.3f}  {"z" if ax == 0 else "x"} {c:.3f} {d:.3f}  ' + (f'El {y0:.3f} - {y1:.3f}' if k != 'step' else f'top {y0:.3f} between {y1[0]:.3f} and {y1[1]:.3f}'))
print(len(L), 'in all')
