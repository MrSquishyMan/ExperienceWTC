"""Block in the beams' webs (v2.20.3, the user: "its caused you to put walls in the webbing of tons of beams which is not allowed"; RULES 177): every piece of block that stands between the flanges of an uncased beam, by beam.
usage: python tools/plans/web_block.py <all.json> [from-El to-El]     (ALL=1 tools/plans/b6_dump.ts <all.json> 240 276)"""
import json, re, sys, collections
import numpy as np
S = json.load(open(sys.argv[1], encoding='utf-8')); lo, hi = (float(v) for v in sys.argv[2:4]) if len(sys.argv) > 3 else (240, 276); E = lambda v: 103.58333 - v
F = collections.defaultdict(dict)
for s in S:
    m = re.match(r'str:(b\d):beam:(\w+):(tf|bf|web)$', s[6])
    if m and lo < s[1] < hi: F[m[1], m[2], round((s[0] + s[3]) / 2, 1), round((s[2] + s[5]) / 2, 1)][m[3]] = s[:6]
# (a member's three plates have the same middle in plan but where it is coped: matched by the web)
W = [(k, v['web']) for k, v in F.items() if 'web' in v]; FL = [(k, n, v[n]) for k, v in F.items() for n in ('tf', 'bf') if n in v]
block = [s for s in S if re.match(r'arch:b\dw:(cmu|edge)', s[6])]; BL = np.array([s[:6] for s in block]); out = []
for k, w in W:
    a = 0 if w[3] - w[0] > w[5] - w[2] else 2; b = 2 - a; bf = [f for q, n, f in FL if q[:2] == k[:2] and f[b] < (w[b] + w[3 + b]) / 2 < f[3 + b] and f[a] < w[3 + a] and f[3 + a] > w[a]]
    if not bf: continue
    p0, p1 = min(f[b] for f in bf), max(f[3 + b] for f in bf); y0, y1 = w[1], w[4]; L = []
    for i in np.where((BL[:, b] < p1 - .02) & (BL[:, 3 + b] > p0 + .02) & (BL[:, 1] < y1 - .05) & (BL[:, 4] > y0 + .05) & (BL[:, a] < w[3 + a] - .02) & (BL[:, 3 + a] > w[a] + .02))[0]:
        q = BL[i]; L.append((max(q[a], w[a]), min(q[3 + a], w[3 + a]), (min(q[4], y1) - max(q[1], y0)) * (min(q[3 + b], p1) - max(q[b], p0)), block[i][6]))
    if not L: continue
    L.sort(); u = []; vol = sum((q[1] - q[0]) * q[2] for q in L)
    for p in L:
        if u and p[0] < u[-1][1] + .3: u[-1][1] = max(u[-1][1], p[1])
        else: u.append([p[0], p[1]])
    out.append((k[0], k[1], 'xz'[a // 2], E((w[b] + w[3 + b]) / 2), [(round(float(E(q[1])), 1), round(float(E(q[0])), 1)) for q in u], sum(q[1] - q[0] for q in u), vol))
out.sort(key=lambda t: (t[0], -t[5])); print(len(out), 'beams with block between their flanges')
for t in out: print(f'{t[0]} {t[1]:6s} {"E-W at N" if t[2] == "x" else "N-S at E"} {t[3]:7.2f}: {t[5]:5.1f} ft, {t[6]:5.1f} cu ft, {"E" if t[2] == "x" else "N"} {t[4]}')
