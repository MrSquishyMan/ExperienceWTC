"""v2.15.5: walls that step by a little (the user: "there are generally not going to be random minor jut-outs of walls where they suddenly are seated an inch or two further proud than the rest").
Two exposed faces of block, parging or concrete that look the same way, side by side (or one over the other) and 1/4" to 3 1/4" apart in depth -> listed by the pieces they belong to.
usage: python tools/plans/b6_proud.py <b6_solids.json> [data/tower_a/b6_walls.json]"""
import collections, json, re, sys
import numpy as np
IN = 1 / 12
W = json.load(open(sys.argv[2] if len(sys.argv) > 2 else 'data/tower_a/b6_walls.json', encoding='utf-8')); P = []
for b in W['boxes']:
    if b[6] in ('cmu', 'parge', 'edge', 'concrete'): P.append((b[:6], b[6], re.sub(r': (\d+"|1" cement).*', '', W['srcs'][b[7]])[:70]))
for q in json.load(open(sys.argv[1], encoding='utf-8')):
    if re.match(r'arch:b5:(slab|casing|hh|band)', q[6]) and not (len(q) > 8 and q[8]): P.append((q[:6], 'conc', q[6]))
B = np.array([p[0] for p in P], float); n = len(P); found = collections.defaultdict(list)
def free(p, k=None, sg=0):          # is this point in the open (a hair before a face); with k: with 1'-9" of room before it (no cavity)
    if k is None: return not ((B[:, :3] < p) & (B[:, 3:] > p)).all(1).any()
    o = 2 - k; m = (B[:, o] < p[o]) & (B[:, o + 3] > p[o]) & (B[:, 1] < p[1]) & (B[:, 4] > p[1])
    return not (m & ((B[:, k] < p[k] + 1.75) & (B[:, k + 3] > p[k]) if sg > 0 else (B[:, k + 3] > p[k] - 1.75) & (B[:, k] < p[k]))).any()
for k in (0, 2):
    u = 2 - k
    for sg in (-1, 1):
        F = B[:, k + 3] if sg > 0 else B[:, k]; order = np.argsort(F); f = F[order]
        for a in range(n):
            i = order[a]; hi = np.searchsorted(f, f[a] + 3.25 * IN); J = order[a + 1:hi]; J = J[np.abs(F[J] - F[i]) > .25 * IN]
            if not len(J): continue
            du = np.maximum(B[J, u], B[i, u]) - np.minimum(B[J, u + 3], B[i, u + 3]); dy = np.minimum(B[J, 4], B[i, 4]) - np.maximum(B[J, 1], B[i, 1])
            for j, g in zip(J[(np.abs(du) < .02) & (dy > 1)], dy[(np.abs(du) < .02) & (dy > 1)]):
                y = (max(B[j, 1], B[i, 1]) + min(B[j, 4], B[i, 4])) / 2; e = max(B[j, u], B[i, u]); side = 1 if B[j, u] >= B[i, u + 3] - .02 else -1
                ok = True
                for q, d in ((i, -side), (j, side)):
                    p = np.zeros(3); p[1] = y; p[k] = F[q] + sg * .1 * IN; p[u] = e + d * .6 * IN
                    if not free(p, k, sg): ok = False
                if ok: found[(P[i][2], P[j][2], 'WE'[sg > 0] if k == 0 else 'NS'[sg > 0])].append((round(abs(F[i] - F[j]) * 12, 2), round(float(F[i]), 2), round(float(e), 2), round(float(y), 1), round(float(g), 1)))
for t, v in sorted(found.items()): m = max(v, key=lambda q: q[4]); print(f'{m[0]:5}"  {t[2]}  {t[0]}  |  {t[1]}   face {m[1]}, at {m[2]}, El {m[3]}, {m[4]} ft high ({len(v)})')
print(len(found), 'small steps')
