# Floor 82 ceilings, room by room.  The plan is rasterised at 1/8 ft; walls (whole length, openings included), masses and the
# perimeter (flat faces at WH, corner walls stepped in to the sill face and angled between) are barriers; every connected free
# area is one ceiling.  Each ceiling gets its own 2' x 4' grid centred on the room (the 4' side across the room's short axis) and
# troffers in a centred, regular layout on that grid -- one centred row in rooms / corridors narrower than 12'.  Big open-office
# areas keep one building-wide grid so the tiles run straight across them.  Output: tile rectangles, tee segments, fixtures.
import math
import numpy as np
from scipy import ndimage
RES = .125
def plan_raster(W, M, WH, QC, SILLF, res, breaks=(), pass_open=False):
    """free-space mask of the floor plate: walls (openings included, except full 'open' ones when pass_open), masses and
    ceiling breaks are barriers; outside the perimeter (flat faces at WH, corner steps and diagonals) is not free."""
    n = int(math.ceil(2 * WH / res)) + 2; x0 = -WH - res
    xs = x0 + (np.arange(n) + .5) * res
    X, Z = np.meshgrid(xs, xs, indexing='xy')        # [row=z, col=x]
    free = (np.abs(X) <= WH) & (np.abs(Z) <= WH) & (np.abs(X) + np.abs(Z) <= WH + QC - SILLF)
    free &= ~((np.abs(X) > QC) & (np.abs(Z) > WH - SILLF)) & ~((np.abs(Z) > QC) & (np.abs(X) > WH - SILLF))   # the corner steps
    I = lambda v: int(round((v - x0) / res))
    def block(xa, za, xb, zb): free[max(0, I(za)):max(0, I(zb)), max(0, I(xa)):max(0, I(xb))] = False
    for w in W:
        spans = [(w['a'], w['b'])]
        if pass_open:
            for o in w['ops']:
                if o[0] == 'open': spans = [p for a, b in spans for p in ((a, o[1]), (o[2], b)) if p[1] - p[0] > 0]
        for a, b in spans:
            if w['o'] == 'H': block(a, w['k'] - w['t'] / 2, b, w['k'] + w['t'] / 2)
            else: block(w['k'] - w['t'] / 2, a, w['k'] + w['t'] / 2, b)
    for q in M:
        if q.get('type') != 'opening': block(q['x0'], q['z0'], q['x1'], q['z1'])
    for o, k, a, b in breaks:                          # ceiling breaks: the grid changes here (a metal seam strip marks it)
        if o == 'H': free[I(k) - 1:I(k) + 1, I(a):I(b)] = False
        else: free[I(a):I(b), I(k) - 1:I(k) + 1] = False
    return free, x0
def light_zones(W, M, WH, QC, SILLF, res=.25):
    """lighting zones: connected free space with walls and closed doors as barriers (light passes the open lobby mouth).
    0 = outside the building.  Returns run-length rows and, per zone, whether it has windows (touches the perimeter)."""
    free, x0 = plan_raster(W, M, WH, QC, SILLF, res, pass_open=True)
    lab, nl = ndimage.label(free)
    n = free.shape[0]; xs = x0 + (np.arange(n) + .5) * res
    X, Z = np.meshgrid(xs, xs, indexing='xy')
    near = (np.maximum(np.abs(X), np.abs(Z)) > WH - 2.2) | (np.abs(X) + np.abs(Z) > WH + QC - SILLF - 3)
    lit = sorted(set(np.unique(lab[near & free]).tolist()) - {0})
    rows = []
    for r in range(n):
        row = lab[r]; runs = []; c = 0
        while c < n:
            v = int(row[c]); e = c
            while e < n and row[e] == v: e += 1
            runs += [v, e - c]; c = e
        rows.append(runs)
    return dict(x0=round(x0, 4), res=res, n=n, rows=rows, windows=lit, count=int(nl))
def plan_ceilings(W, M, WH, QC, SILLF, lobby_rect, breaks, special=(), exposed=(), fixed=(), open_area=1200., extra=()):
    """fixed: (kind, x, z) fixtures from an electrical plan: a ceiling holding any of them takes those (each snapped into the
    grid cell it falls in) instead of the automatic layout.  Light entries: [x, z, o, kind] with o = the fixture's 4' direction
    ('x' / 'z', 's' = a 2' x 2' cell)."""
    """exposed: rectangles of rooms with no ceiling (open to the structure above): masked out of the plan"""
    free, x0 = plan_raster(W, M, WH, QC, SILLF, RES, breaks)
    I = lambda v: int(round((v - x0) / RES))
    for e in exposed: free[max(0, I(e[1])):max(0, I(e[3])), max(0, I(e[0])):max(0, I(e[2]))] = False   # rooms open to the structure: no ceiling, and a barrier
    lab, nl = ndimage.label(free)
    out = []
    for li in range(1, nl + 1):
        m = lab == li; area = m.sum() * RES * RES
        if area < 4: continue
        rows, cols = np.where(m); r0, r1, c0, c1 = rows.min(), rows.max() + 1, cols.min(), cols.max() + 1
        sub = m[r0:r1, c0:c1]
        bx0, bz0 = x0 + c0 * RES, x0 + r0 * RES; bx1, bz1 = x0 + c1 * RES, x0 + r1 * RES
        cx, cz = (bx0 + bx1) / 2, (bz0 + bz1) / 2
        lob = lobby_rect[0] < cx < lobby_rect[2] and lobby_rect[1] < cz < lobby_rect[3]
        sp = [d for d in special if d['rect'][0] < cx < d['rect'][2] and d['rect'][1] < cz < d['rect'][3]]
        # rectangles: runs per row, merged down while identical
        rects, openr = [], {}
        for r in range(sub.shape[0]):
            row = sub[r]; runs = []; c = 0
            while c < len(row):
                if row[c]:
                    e = c
                    while e < len(row) and row[e]: e += 1
                    runs.append((c, e)); c = e
                else: c += 1
            nxt = {}
            for rn in runs:
                if rn in openr: nxt[rn] = openr.pop(rn)
                else: nxt[rn] = r
            for rn, rs in openr.items(): rects.append((rn[0], rs, rn[1], r))
            openr = nxt
        for rn, rs in openr.items(): rects.append((rn[0], rs, rn[1], sub.shape[0]))
        R = [[round(bx0 + a * RES, 3), round(bz0 + b * RES, 3), round(bx0 + c * RES, 3), round(bz0 + d * RES, 3)] for a, b, c, d in rects]
        C = dict(rects=R, area=round(area, 1), bbox=[bx0, bz0, bx1, bz1], kind='lobby' if lob else 'drywall' if sp else 'layin')
        if sp: C['cans'] = [[round(cx + dx, 3), round(cz + dz, 3)] for dx, dz in sp[0]['cans']]
        if C['kind'] != 'layin': out.append(C); continue
        inside = lambda x, z: 0 <= int((z - bz0) / RES) < sub.shape[0] and 0 <= int((x - bx0) / RES) < sub.shape[1] and sub[int((z - bz0) / RES), int((x - bx0) / RES)]
        def fits(x, z, hx, hz, mg=.3):
            for px in np.linspace(x - hx - mg, x + hx + mg, 7):
                for pz in np.linspace(z - hz - mg, z + hz + mg, 5):
                    if not inside(px, pz): return False
            return True
        Lx, Lz = bx1 - bx0, bz1 - bz0
        if area > open_area:                                   # building-wide grid: mains N-S every 4', cross tees every 2'
            C['grid'] = dict(xs=[x for x in range(-100, 101, 4)], zs=[z for z in range(-100, 101, 2)])
            lights = [(x, z, 'x') for x in range(-98, 99, 8) for z in range(-97, 98, 8) if fits(x, z, 2, 1)]
        else:
            across_x = Lx <= Lz                                 # the 4' side of the tile lies across the short axis
            cs, cl = (cx, cz) if across_x else (cz, cx); Ls, Ll = (Lx, Lz) if across_x else (Lz, Lx)
            narrow = min(Ls, area / Ll) < 4.6                   # (mean) width under a tile length: the 4' side runs along the room
            ms, ml = (2, 4) if narrow else (4, 2)
            sl = [cs + ms / 2 + ms * k for k in range(-120, 120) if abs(ms * k + ms / 2) < Ls / 2]  # lines parallel to the long axis
            ll = [cl + ml / 2 + ml * k for k in range(-120, 120) if abs(ml * k + ml / 2) < Ll / 2]  # lines across
            C['grid'] = dict(xs=sl, zs=ll) if across_x else dict(xs=ll, zs=sl)
            def spaced(L, mod, target=8.):
                nn = max(1, int(round(L / target))); best = None
                for s in np.arange(mod, 20.01, mod):
                    if nn % 2 == 0 and (s / 2) % mod: continue
                    if best is None or abs(s - L / nn) < abs(best - L / nn): best = s
                return [best * (i - (nn - 1) / 2) for i in range(nn)]
            offs_l = spaced(Ll, float(ml)); offs_s = [0.] if Ls < 12 else spaced(Ls, 4.)
            o = ('z' if across_x else 'x') if narrow else ('x' if across_x else 'z')   # fixture's 4' side: across the room (along it when narrow)
            lights = []
            for a in offs_s:
                for b in offs_l:
                    x, z = (cs + a, cl + b) if across_x else (cl + b, cs + a)
                    hx, hz = (2, 1) if o == 'x' else (1, 2)
                    if fits(x, z, hx, hz, .1 if narrow else .3): lights.append((x, z, o))
            if not lights and fits(cx, cz, 1, 1, .2): lights = [(cx, cz, 's')]                    # small room: one 2' x 2'
        lights = [(x, z, o, '') for x, z, o in lights]
        mine = [f for f in fixed if inside(f[1], f[2])]
        if mine:                                               # the electrical plan's fixtures, each filling the grid cell it falls in
            xs, zs = sorted(C['grid']['xs']), sorted(C['grid']['zs'])
            def cell(v, L, lo, hi):
                sp = (L[1] - L[0]) if len(L) > 1 else 4.
                a = max([l for l in L if l <= v], default=None); b = min([l for l in L if l > v], default=None)
                if a is None: a = (b if b is not None else v + sp / 2) - sp
                if b is None: b = a + sp
                return a, b
            lights, seen = [], set()
            spx = (xs[1] - xs[0]) if len(xs) > 1 else 4.; spz = (zs[1] - zs[0]) if len(zs) > 1 else 4.
            for k, fx, fz in mine:                             # the cell it falls in, or the nearest whole cell inside the room
                best = None
                for di in range(-2, 3):
                    for dj in range(-2, 3):
                        ax, bx = cell(fx + di * spx, xs, bx0, bx1); az, bz = cell(fz + dj * spz, zs, bz0, bz1)
                        mx, mz = (ax + bx) / 2, (az + bz) / 2
                        ex, ez = (.3, .3) if k == 'R' else ((bx - ax) / 2 - .1, (bz - az) / 2 - .1)   # a lampholder needs only its own spot
                        if not fits(mx, mz, ex, ez, .05): continue
                        d = (mx - fx) ** 2 + (mz - fz) ** 2
                        if best is None or d < best[0]: best = (d, ax, bx, az, bz)
                if not best: continue
                _, ax, bx, az, bz = best; key = (round(ax, 2), round(az, 2))
                if key in seen: continue
                seen.add(key); wx, wz = bx - ax, bz - az
                lights.append(((ax + bx) / 2, (az + bz) / 2, 'x' if wx > wz + .5 else 'z' if wz > wx + .5 else 's', k))
        for k, fx, fz in extra:                                # added fixtures (2' x 2' in a half cell where a narrow passage runs through a grid)
            if inside(fx, fz) and fits(fx, fz, .95, .95, .05): lights.append((fx, fz, 's', k))
        C['lights'] = [[round(x, 3), round(z, 3), o, k] for x, z, o, k in lights]
        # tees: every grid line, cut to where it runs inside this ceiling, ends pushed 0.1' into the walls
        tees = []
        for x in C['grid']['xs']:
            if not (bx0 < x < bx1): continue
            c = int((x - bx0) / RES); col = sub[:, c]; r = 0
            while r < len(col):
                if col[r]:
                    e = r
                    while e < len(col) and col[e]: e += 1
                    tees.append(['z', round(x, 3), round(bz0 + r * RES - .1, 3), round(bz0 + e * RES + .1, 3)]); r = e
                else: r += 1
        for z in C['grid']['zs']:
            if not (bz0 < z < bz1): continue
            r = int((z - bz0) / RES); row = sub[r, :]; c = 0
            while c < len(row):
                if row[c]:
                    e = c
                    while e < len(row) and row[e]: e += 1
                    tees.append(['x', round(z, 3), round(bx0 + c * RES - .1, 3), round(bx0 + e * RES + .1, 3)]); c = e
                else: c += 1
        C['tees'] = tees; del C['grid']
        out.append(C)
    return out
