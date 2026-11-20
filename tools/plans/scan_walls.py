"""Walls off a registered scan of an original architectural plan (A-A-9..17).  The originals draw walls as heavy strokes (solid
poche, or two lines close enough to read as one band) and annotation as thin lines; so:
  1. ink, closed across the gap of a double-line wall (closing by ~2"), then opened with a square of the thinnest wall
     (`tmin_ft`): thin lines, lettering, hatching, X's in shafts fall away;
  2. columns (known positions, + 4") and the sheet's margins are cleared;
  3. the rest is cut into rectangles; each piece longer than `min_len` keeps its centre line and takes the nearest thickness of the
     set dimensioned on the user's A-A-8 (3", 4", 6", 8", 12", 16"); short or compact pieces (symbols, tags) are dropped;
  4. collinear pieces of one thickness meeting end to end are joined.
usage (module): walls(img, fit, box=(x0,z0,x1,z1), tmin_ft, keep=lambda x,z: True) -> [[x0,z0,x1,z1,t_in], ...]"""
import cv2, json, os, sys
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = json.load(open(os.path.join(ROOT, 'data/tower_a/b6b5_rvt.json')))
COLS = D['perimeter_columns'] + D['core_columns'] + D['intermediate_columns']
SET = [3, 4, 6, 8, 12, 16]

def rects(mask):
    m = mask.copy().astype(np.uint8); H, W = m.shape; out = []
    ys, xs = np.nonzero(m)
    order = np.lexsort((xs, ys))
    for idx in order:
        y0, x0 = ys[idx], xs[idx]
        if not m[y0, x0]: continue
        x1 = x0
        while x1 + 1 < W and m[y0, x1 + 1]: x1 += 1
        y1 = y0
        while y1 + 1 < H and m[y1 + 1, x0:x1 + 1].all(): y1 += 1
        m[y0:y1 + 1, x0:x1 + 1] = 0
        out.append((x0, y0, x1 + 1, y1 + 1))
    return out

def walls(img, fit, box, tmin_ft=0.4, min_len=2.0, thr=140, keep=lambda x, z: True, col_margin=0.35):
    a, b, c, d = fit
    g = cv2.imread(img, 0)
    P = lambda x, z: (int(round(a * x + b)), int(round(c * z + d)))
    X0, Y0 = P(box[0], box[1]); X1, Y1 = P(box[2], box[3])
    X0, Y0 = max(X0, 0), max(Y0, 0); X1, Y1 = min(X1, g.shape[1]), min(Y1, g.shape[0])
    sub = (g[Y0:Y1, X0:X1] < thr).astype(np.uint8)
    cl = max(1, int(round(0.17 * a)))
    sub = cv2.morphologyEx(sub, cv2.MORPH_CLOSE, np.ones((cl, cl), np.uint8))
    k = max(2, int(round(tmin_ft * a)))
    sub = cv2.morphologyEx(sub, cv2.MORPH_OPEN, np.ones((k, k), np.uint8))
    for q in COLS:   # columns (and their boxing, drawn with them) cleared; the intermediates' heavy fireproofing outline wider
        m = col_margin + (0.45 if q in D['intermediate_columns'] else 0)
        u0, v0 = P(q['x'] - q['sx'] / 2 - m, q['z'] - q['sz'] / 2 - m); u1, v1 = P(q['x'] + q['sx'] / 2 + m, q['z'] + q['sz'] / 2 + m)
        sub[max(0, v0 - Y0):max(0, v1 - Y0), max(0, u0 - X0):max(0, u1 - X0)] = 0
    out = []
    for (x0, y0, x1, y1) in rects(sub):
        w, h = (x1 - x0) / a, (y1 - y0) / c
        L, t = max(w, h), min(w, h)
        if L < min_len or t > 1.6 or L < 3 * t: continue
        horiz = w >= h
        X = lambda px: (px + X0 - b) / a; Z = lambda py: (py + Y0 - d) / c
        rx0, rz0, rx1, rz1 = X(x0), Z(y0), X(x1), Z(y1)
        cx, cz = (rx0 + rx1) / 2, (rz0 + rz1) / 2
        if not keep(cx, cz): continue
        ti = min(SET, key=lambda s: abs(s - t * 12)); tf = ti / 12
        if horiz: rz0, rz1 = cz - tf / 2, cz + tf / 2
        else: rx0, rx1 = cx - tf / 2, cx + tf / 2
        out.append([rx0, rz0, rx1, rz1, ti])
    # join collinear pieces of one thickness meeting end to end (within 6")
    out.sort(key=lambda r: (r[4], round((r[1] + r[3]) / 2, 1) if r[2] - r[0] > r[3] - r[1] else round((r[0] + r[2]) / 2, 1)))
    joined = []
    for r in out:
        hz = r[2] - r[0] > r[3] - r[1]
        for j in joined:
            if j[4] != r[4] or (j[2] - j[0] > j[3] - j[1]) != hz: continue
            if hz and abs((j[1] + j[3]) / 2 - (r[1] + r[3]) / 2) < 0.15 and r[0] <= j[2] + 0.5 and r[2] >= j[0] - 0.5:
                j[0], j[2] = min(j[0], r[0]), max(j[2], r[2]); break
            if not hz and abs((j[0] + j[2]) / 2 - (r[0] + r[2]) / 2) < 0.15 and r[1] <= j[3] + 0.5 and r[3] >= j[1] - 0.5:
                j[1], j[3] = min(j[1], r[1]), max(j[3], r[3]); break
        else: joined.append(list(r))
    return [[round(v, 3) for v in r[:4]] + [r[4]] for r in joined]

def group(pieces, tol=0.35, gap=1.5, min_len=3.0):
    """collinear pieces (one orientation, centre lines within `tol`, gaps under `gap`) are one wall: its thickness the
    length-weighted median of the pieces' (snapped to the set), its extent their union"""
    H = [p for p in pieces if p[2] - p[0] >= p[3] - p[1]]; V = [p for p in pieces if p[2] - p[0] < p[3] - p[1]]
    out = []
    for horiz, L in ((True, H), (False, V)):
        cen = (lambda p: (p[1] + p[3]) / 2) if horiz else (lambda p: (p[0] + p[2]) / 2)
        lo = (lambda p: p[0]) if horiz else (lambda p: p[1]); hi = (lambda p: p[2]) if horiz else (lambda p: p[3])
        L = sorted(L, key=lambda p: (cen(p), lo(p)))
        groups = []
        for p in sorted(L, key=lambda p: lo(p)):
            for g in groups:
                if abs(g['c'] - cen(p)) < tol and lo(p) <= g['hi'] + gap and hi(p) >= g['lo'] - gap:
                    g['ps'].append(p); g['lo'] = min(g['lo'], lo(p)); g['hi'] = max(g['hi'], hi(p)); break
            else: groups.append({'c': cen(p), 'lo': lo(p), 'hi': hi(p), 'ps': [p]})
        for g in groups:
            if g['hi'] - g['lo'] < min_len: continue
            ws = sorted(((p[4], hi(p) - lo(p)) for p in g['ps']))
            half, acc, t = sum(w for _, w in ws) / 2, 0, ws[-1][0]
            for ti, wl in ws:
                acc += wl
                if acc >= half: t = ti; break
            c = sum(cen(p) * (hi(p) - lo(p)) for p in g['ps']) / sum(hi(p) - lo(p) for p in g['ps'])
            tf = t / 12
            out.append([g['lo'], c - tf / 2, g['hi'], c + tf / 2, t] if horiz else [c - tf / 2, g['lo'], c + tf / 2, g['hi'], t])
    return [[round(v, 3) for v in r[:4]] + [r[4]] for r in out]

def ink_cover(g, fit, r, thr=150):
    """fraction of a wall's centre line drawn in ink on the scan (within 3" across it)"""
    a, b, c, d = fit
    horiz = r[2] - r[0] >= r[3] - r[1]
    cz, cx = (r[1] + r[3]) / 2, (r[0] + r[2]) / 2
    lo, hi = (r[0], r[2]) if horiz else (r[1], r[3])
    n = max(4, int((hi - lo) * a)); hit = 0
    tol = max(1, int(round(0.25 * a)))
    for t in np.linspace(lo, hi, n):
        px, py = (a * t + b, c * cz + d) if horiz else (a * cx + b, c * t + d)
        px, py = int(round(px)), int(round(py))
        if not (tol <= px < g.shape[1] - tol and tol <= py < g.shape[0] - tol): continue
        win = g[py - tol:py + tol + 1, px] if horiz else g[py, px - tol:px + tol + 1]
        if (win < thr).any(): hit += 1
    return hit / n

def level_walls(img, fit, box, templates, tmin_ft=0.45, keep=0.7, **kw):
    """the level's walls: template walls (the user's Revit B6, exact) where the scan draws them, then the scan's own walls"""
    g = cv2.imread(img, 0)
    kept = []
    for r in templates:
        if max(r[2] - r[0], r[3] - r[1]) < 2: continue
        if not (box[0] <= (r[0] + r[2]) / 2 <= box[2] and box[1] <= (r[1] + r[3]) / 2 <= box[3]): continue
        if ink_cover(g, fit, r) >= keep: kept.append(list(r) + ['rep'])
    raw = walls(img, fit, box, tmin_ft=tmin_ft, **kw)
    own = []
    for w in group(raw):
        horiz = w[2] - w[0] >= w[3] - w[1]
        def near(k):
            kh = k[2] - k[0] >= k[3] - k[1]
            if kh != horiz: return False
            if horiz: return abs((k[1] + k[3]) / 2 - (w[1] + w[3]) / 2) < 0.8 and min(k[2], w[2]) - max(k[0], w[0]) > 0.5 * (w[2] - w[0])
            return abs((k[0] + k[2]) / 2 - (w[0] + w[2]) / 2) < 0.8 and min(k[3], w[3]) - max(k[1], w[1]) > 0.5 * (w[3] - w[1])
        if not any(near(k) for k in kept): own.append(w + ['scan'])
    return kept, own

def close_ends(ws, reach=1.25):
    """a wall end stopping short of a perpendicular wall or a column (within `reach`) is carried to it: the scan's gaps at corners
    and at columns are where the column clearing and the opening took ink away, not openings"""
    cols = [(q['x'] - q['sx'] / 2, q['z'] - q['sz'] / 2, q['x'] + q['sx'] / 2, q['z'] + q['sz'] / 2) for q in COLS]
    out = [list(w) for w in ws]
    for w in out:
        hz = w[2] - w[0] >= w[3] - w[1]
        targets = [o for o in out if o is not w and (o[2] - o[0] >= o[3] - o[1]) != hz] + [list(c) for c in cols]
        for end in (0, 1):
            if hz:
                ex = w[2] if end else w[0]; best = None
                for o in targets:
                    if o[1] > w[3] - 0.02 or o[3] < w[1] + 0.02: continue      # must lie across the wall's line
                    gap = (o[0] - ex) if end else (ex - o[2])
                    if -0.05 < gap <= reach and (best is None or gap < best[0]):
                        best = (gap, o)
                if best:
                    o = best[1]
                    if end: w[2] = max(w[2], (o[0] + o[2]) / 2 if o in out else o[0])
                    else: w[0] = min(w[0], (o[0] + o[2]) / 2 if o in out else o[2])
            else:
                ez = w[3] if end else w[1]; best = None
                for o in targets:
                    if o[0] > w[2] - 0.02 or o[2] < w[0] + 0.02: continue
                    gap = (o[1] - ez) if end else (ez - o[3])
                    if -0.05 < gap <= reach and (best is None or gap < best[0]):
                        best = (gap, o)
                if best:
                    o = best[1]
                    if end: w[3] = max(w[3], (o[1] + o[3]) / 2 if o in out else o[1])
                    else: w[1] = min(w[1], (o[1] + o[3]) / 2 if o in out else o[3])
    return [[round(v, 3) for v in w[:4]] + w[4:] for w in out]

def bridge(ws, img, fit, maxgap=10.0, cover=0.85):
    """collinear walls of a line whose gap the scan inks along its whole length (a wall drawn lighter there, or broken by the
    clearing) are one wall; a gap with no ink (a door, an opening) stays open"""
    g = cv2.imread(img, 0)
    ws = [list(w) for w in ws]
    changed = True
    while changed:
        changed = False
        for i, p in enumerate(ws):
            hp = p[2] - p[0] >= p[3] - p[1]
            for j, q in enumerate(ws):
                if j == i or (q[2] - q[0] >= q[3] - q[1]) != hp: continue
                if hp:
                    if abs((p[1] + p[3]) / 2 - (q[1] + q[3]) / 2) > 0.35 or not (0 < q[0] - p[2] <= maxgap): continue
                    c = (p[1] + p[3]) / 2; gap = [p[2], c, q[0], c]
                else:
                    if abs((p[0] + p[2]) / 2 - (q[0] + q[2]) / 2) > 0.35 or not (0 < q[1] - p[3] <= maxgap): continue
                    c = (p[0] + p[2]) / 2; gap = [c, p[3], c, q[1]]
                if ink_cover(g, fit, gap) < cover: continue
                Lp, Lq = max(p[2] - p[0], p[3] - p[1]), max(q[2] - q[0], q[3] - q[1])
                keep = p if Lp >= Lq else q
                t = keep[4] / 12
                if hp: m = [p[0], c - t / 2, q[2], c + t / 2]
                else: m = [c - t / 2, p[1], c + t / 2, q[3]]
                ws[i] = m + keep[4:]; del ws[j]; changed = True; break
            if changed: break
    return [[round(v, 3) for v in w[:4]] + w[4:] for w in ws]
