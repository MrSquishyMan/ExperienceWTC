"""The joints of a level's concrete (v2.12.6): where two casings, slabs, curbs or walls meet and their faces are almost, but not quite, one.
  jog    a step of under JOG inches in a side: the outline of a horizontal cut turns out and at once back in the old direction
  level  two pieces that touch, their tops (or, seen from below, their undersides) under JOG inches apart
  slot   air under JOG inches wide between two concrete faces
The columns count as solid; what steel hides is marked (steel).  Input: band_dump.ts (every solid as its box):
  CONC=1 ONLY=F7 Q='[[-106,-106,106,106,386,394,"c","^(arch:f7|col:|str:f7)"]]' OUT=x.json node band_dump.mjs
usage: python tools/plans/concrete_joints.py x.json lo hi [JOG 1.6] [tag regex left out]"""
import json, sys, re
import numpy as np
f, lo, hi = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); JOG = (float(sys.argv[4]) if len(sys.argv) > 4 else 1.6) / 12; OUT = re.compile(sys.argv[5] if len(sys.argv) > 5 else r'deck|stud|guard|ladder|rail|grating|ledger|weld|fillet|colcase|tread|riser|stringer')
D = [d for d in json.load(open(f))['c'] if not (d['tag'].startswith('arch') and OUT.search(d['tag'])) and not re.search('bolt|stud|deck', d['tag'])]
up = 302 if max(d['hi'][1] for d in D) < 200 else 0
kind = lambda t: 1 if t.startswith('arch') else 2 if t.startswith('col') else 3
B = [(d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2], d['lo'][1] + up, d['hi'][1] + up, kind(d['tag']), d['tag']) for d in D]
C = [b for b in B if b[6] < 3]; S = [b for b in B if b[6] == 3]
def grid(v, e=1e-4):
    o = []
    for q in sorted(v):
        if not o or q - o[-1] > e: o.append(q)
    return np.array(o)
GX, GZ, GY = grid([q for b in C for q in b[:2]]), grid([q for b in C for q in b[2:4]]), grid([q for b in C if b[6] == 1 for q in b[4:6]])
I = lambda G, x: int(np.abs(G - x).argmin())
CB = [(I(GX, b[0]), I(GX, b[1]), I(GZ, b[2]), I(GZ, b[3]), b) for b in C]
def names(x, z, y, r=.12):
    return sorted({':'.join(b[7].split(':')[1:4]) for b in C if b[0] - r < x < b[1] + r and b[2] - r < z < b[3] + r and b[4] - r < y < b[5] + r})
def steel(x, z, y, r=.09): return any(b[0] - r < x < b[1] + r and b[2] - r < z < b[3] + r and b[4] - r < y < b[5] + r for b in S)
found = {}
def cut(y):
    M = np.zeros((len(GX) - 1, len(GZ) - 1), np.uint8)
    for a, b, c, d, q in CB:
        if q[4] < y < q[5]: M[a:b, c:d] = np.maximum(M[a:b, c:d], q[6])
    return M
ys = [y for y in GY if lo - 1e-6 <= y <= hi + 1e-6]
for y0, y1 in zip(ys, ys[1:]):
    if y1 - y0 < 1e-3: continue
    M = cut((y0 + y1) / 2)
    for ax, A, G, H in ((0, M, GX, GZ), (1, M.T, GZ, GX)):              # the faces square to the axis G: at line i between rows i-1 and i, along H
        F = (A[1:] > 0).astype(np.int8) - (A[:-1] > 0)                  # +1 the concrete begins, -1 it ends, at G[i + 1]
        conc = np.maximum(A[1:], A[:-1])
        for j in range(1, A.shape[1]):                                  # at H[j]: a face left of it at one G, right of it at another, nearer than JOG
            l, r = np.flatnonzero(F[:, j - 1]), np.flatnonzero(F[:, j])
            if not len(l) or not len(r): continue
            for i in l:
                if F[i, j] == F[i, j - 1]: continue
                for k in r[np.abs(G[r + 1] - G[i + 1]) < JOG]:
                    if k == i or F[k, j] != F[i, j - 1] or F[k, j - 1] == F[k, j]: continue
                    if conc[i, j - 1] == 2 or conc[k, j] == 2: continue
                    # the two faces run at least 2" away from the corner, or it is a nib's end
                    found.setdefault(('jog', ax, round(H[j], 3), round(min(G[i + 1], G[k + 1]), 3), round(max(G[i + 1], G[k + 1]), 3)), []).append((y0, y1))
        for j in range(A.shape[1]):
            e = np.flatnonzero(F[:, j])
            for i, k in zip(e, e[1:]):
                if F[i, j] == -1 and F[k, j] == 1 and G[k + 1] - G[i + 1] < JOG and (A[i, j] == 1 or A[k + 1, j] == 1): found.setdefault(('slot', ax, None, round(G[i + 1], 3), round(G[k + 1], 3)), []).append((y0, y1, H[j], H[j + 1]))
# the tops and the undersides
T, U = np.full((len(GX) - 1, len(GZ) - 1), -1.), np.full((len(GX) - 1, len(GZ) - 1), 1e4)
for a, b, c, d, q in CB:
    if q[6] == 1 and q[5] > lo and q[4] < hi: T[a:b, c:d] = np.maximum(T[a:b, c:d], q[5]); U[a:b, c:d] = np.minimum(U[a:b, c:d], q[4])
K = np.zeros_like(T, bool)
for a, b, c, d, q in CB:
    if q[6] == 2: K[a:b, c:d] = True
T[K] = -1; U[K] = 1e4
for nm, A0, void in (('top', T, -1), ('under', U, 1e4)):
    for ax, A, G, H in ((0, A0, GX, GZ), (1, A0.T, GZ, GX)):
        d = np.abs(A[1:] - A[:-1]); ok = (A[1:] != void) & (A[:-1] != void) & (d > 1.5e-3) & (d < JOG)
        for i, j in zip(*np.nonzero(ok)): found.setdefault((nm, ax, round(G[i + 1], 3), round(A[i, j], 3), round(A[i + 1, j], 3)), []).append((0, 0, H[j], H[j + 1]))
L = []
for (k, ax, h, a, b), v in found.items():
    if k == 'jog':
        x, z = ((a + b) / 2, h) if ax == 0 else (h, (a + b) / 2); y = (min(q[0] for q in v), max(q[1] for q in v))
        L.append((k, f'{(b - a) * 12:5.2f}" in {"xz"[ax]}', x, z, y, y[1] - y[0], names(x, z, sum(y) / 2), steel(x, z, sum(y) / 2)))
    else:
        w = sorted({(q[2], q[3]) for q in v}); st = 0
        for n in range(1, len(w) + 1):
            if n == len(w) or w[n][0] - w[n - 1][1] > 1e-3:
                c, d = w[st][0], w[n - 1][1]; st = n
                if k == 'slot':
                    y = (min(q[0] for q in v), max(q[1] for q in v)); g = (a + b) / 2; x, z = (g, (c + d) / 2) if ax == 0 else ((c + d) / 2, g); L.append((k, f'{(b - a) * 12:5.2f}" in {"xz"[ax]}, {(d - c) * 12:.1f}" long', x, z, y, d - c, names(x, z, sum(y) / 2), steel(x, z, sum(y) / 2)))
                else:
                    x, z = (h, (c + d) / 2) if ax == 0 else ((c + d) / 2, h); L.append((k, f'{abs(b - a) * 12:5.2f}" at a line in {"xz"[ax]}, {(d - c) * 12:.1f}" long', x, z, (min(a, b), max(a, b)), d - c, names(x, z, (a + b) / 2), False))
L.sort(key=lambda q: (q[0], str(q[6]), -q[5]))
for k, t, x, z, y, n, nn, st in L: print(f'{k:5} {t:34} ({x:8.3f}, {z:8.3f}) El {y[0]:.3f} - {y[1]:.3f}  {" | ".join(nn)}{"  (steel)" if st else ""}')
print(len(L), 'in all')
