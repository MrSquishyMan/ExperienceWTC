"""v2.21.3: a level's ducts from their places in the building's own feet (E, N as the sheets' ordinates run; El): what b4_ducts.py did in its sheet's pixels, for every level from B3 up.
A node: (E, N, El); None: as the node before.  Used by b3_ducts.py."""
import json, math, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, '..', '..')); C, IN = 103.583, 1 / 12
load = lambda f: json.load(open(os.path.join(ROOT, 'data', 'tower_a', f), encoding='utf-8'))
class Level:
    def __init__(s): s.out = []
    def duct(s, name, what, nodes, size, regs=(), access=(), **k):
        """size: (from node, a, b in inches: a level, across; b high); regs: (E, N, way N S E W B, wide, high, cfm) on the leg it lies by; access: (E, N) or (E, N, El), in its side with 'L' or 'R' after it"""
        P = []
        for q in nodes:
            x, z, el = (None if q[0] is None else C - q[0]), (None if q[1] is None else C - q[1]), q[2]
            if P: x, z, el = (P[-1][j] if v is None else v for j, v in enumerate((x, z, el)))
            P.append([x, z, el])
        legs = list(zip(P, P[1:])); R, V = [], []
        def on(e, n, el=None):
            p = np.array([C - e, C - n, 0 if el is None else el]); best = None
            for i, (a, b) in enumerate(legs):
                a, b = np.array(a, float), np.array(b, float)
                if el is None:
                    if math.hypot(*(b - a)[:2]) < .3 or abs(b[2] - a[2]) > .3 * math.hypot(*(b - a)[:2]): continue
                    a[2] = b[2] = 0
                L = np.linalg.norm(b - a); t = float(np.clip((p - a) @ (b - a) / L, 0, L)); f = np.linalg.norm(a + (b - a) / L * t - p)
                if best is None or f < best[0] - 1e-6: best = (f, i, t, (b - a) / L)
            assert best and best[0] < 1.2, (name, e, n, best); return best[1:]
        for e, n, way, w, h, cfm in regs:
            i, t, d = on(e, n); lab = cfm if isinstance(cfm, str) else f'{w} x {h}, {cfm} cfm'
            if way == 'B': R.append([i, round(t, 3), 'B', round(w * IN, 4), round(h * IN, 4), lab]); continue
            v = dict(N=(0, -1), S=(0, 1), E=(1, 0), W=(-1, 0))[way]; f = -d[1] * v[0] + d[0] * v[1]; assert abs(f) > .7, (name, e, n); R.append([i, round(t, 3), 'R' if f > 0 else 'L', round(w * IN, 4), round(h * IN, 4), lab])
        for q in access: i, t, _ = on(*[v for v in q if not isinstance(v, str)]); V.append([i, round(t, 3), *[v for v in q if isinstance(v, str)]])
        if R: k['regs'] = R
        if V: k['access'] = V; k['bare'] = k.get('bare', []) + [[i, round(t - .85, 3), round(t + .85, 3)] for i, t, *_ in V]
        k.setdefault('mat', 'galv_sheet')
        if 'cut' in k: k['cut'] = [[round(v, 4) for v in (C - a, lo - 302, C - c, C - b, hi - 302, C - d)] for a, b, c, d, lo, hi in k['cut']]   # (E, E, N, N, El, El: where the masonry stands close round an elbow or beside it)
        s.out.append(dict(name=name, what=what, pts=[[round(p[0], 4), round(p[2] - 302, 4), round(p[1], 4)] for p in P], size=[[i, round(a * IN, 4), round(b * IN, 4)] for i, a, b in size], **k)); return s.out[-1]
    def join(s):
        """where another duct joins: no standing joint of the main there"""
        for c in s.out:
            p = np.array(c['pts'][0]); d = np.array(c['pts'][1]) - p; d = d / np.linalg.norm(d); half = c['size'][0][1] / 2 + .16
            for m in s.out:
                if m is c or abs(d[1]) > .5: continue
                for i, (a, b) in enumerate(zip(m['pts'], m['pts'][1:])):
                    a, b = np.array(a), np.array(b); L = np.linalg.norm(b - a); t = (b - a) / L; w = [q for q in m['size'] if q[0] <= i][-1]; at = (p - a) @ t; w = w[1] / 2 if abs(t[1]) < .1 else (w[1] if abs(d[0]) > .9 else w[2]) / 2   # (a riser: its first size lies E - W)
                    if abs(t @ d) < .1 and 0 < at < L and abs(np.linalg.norm(p - a - at * t) - w) < .12: m.setdefault('bare', []).append([i, 0 if at - half < .4 else round(at - half, 3), round(at + half, 3)])
    def write(s, file, src, **more):
        s.join(); open(file if ':' in file else os.path.join(ROOT, file), 'w', encoding='utf-8', newline='\n').write(json.dumps({'src': src, 'ducts': s.out, **more}, separators=(',', ':')).replace('},{', '},\n{') + '\n'); print(len(s.out), 'ducts,', sum(len(d.get('regs', [])) for d in s.out), 'registers')
