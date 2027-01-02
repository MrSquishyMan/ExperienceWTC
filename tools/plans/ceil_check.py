"""v2.22.12: every hung ceiling of B2, B3 and B4 along its whole outline and round all that comes through it, seen from below: what is open.  The target is zero.
usage: node <rts.mjs> tools/plans/ceil_dump.ts <out.tsv>; python tools/plans/ceil_check.py <out.tsv> [b2 b3 b4]      (about 20 - 40 seconds a level)
HOLE: an opening in the ceiling (none is allowed that holds a square of 1/16"), STRIP: one at its side, before the finished wall, OPEN END: a side with neither wall nor board; what stands beside it.  The rectangles come out of the
generators themselves (b2_ceiling.py, b3_ceiling.py, b4_ceiling.py).  Things less than 1/64" apart count as touching.  The lights: none may hang on a ceiling's face.  Faces in one plane: tools/scoped.mjs on the same tags."""
import collections, json, os, re, sys, time
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '')
import level_ceiling
LV = sys.argv[2:] or ['b2', 'b3', 'b4']; RECTS = {}; keep = sys.argv
for lv in LV:
    got = []; level_ceiling.ceiling = lambda dump, walls, out_, FL, mid, z00, zones, *a, **k: got.extend((z[0], z[1], [list(r) for r in z[2]]) for z in zones)
    src = open(os.path.join(ROOT, 'tools', 'plans', f'{lv}_ceiling.py'), encoding='utf8').read().split("    D = json.load(open(ROOT + J)); r =")[0]; sys.argv = [f'{lv}_ceiling.py', 'none']      # (its own zones, nothing written)
    exec(compile(src, lv, 'exec'), {'__name__': '__main__', '__file__': os.path.join(ROOT, 'tools', 'plans', f'{lv}_ceiling.py')}); RECTS[lv] = got
sys.argv = keep
t0 = time.time(); IN = 1 / 12
B, T = [], []
for l in open(sys.argv[1], encoding='utf8'):
    f = l.rstrip('\n').split('\t'); f = f[1:7] + [f[0]]
    y0, y1 = float(f[1]), float(f[4])
    if y1 < 270 or y0 > 294: continue
    B.append([float(f[0]), y0, float(f[2]), float(f[3]), y1, float(f[5])]); T.append(f[6])
RR = [(z[1], r) for lv in LV for z in RECTS[lv] for r in z[2]]
B = np.array(B); T = np.array(T, dtype=object); K_ = np.zeros(len(B), bool)
for h, r in RR: K_ |= (B[:, 0] < r[2] + .4) & (B[:, 3] > r[0] - .4) & (B[:, 2] < r[3] + .4) & (B[:, 5] > r[1] - .4) & (B[:, 1] < h + .6) & (B[:, 4] > h - .6)
B, T = B[K_], T[K_]; B[:, [0, 2]] -= 6e-4; B[:, [3, 5]] += 6e-4      # (1/64" between two things is no gap)
FAM = re.compile(r'^arch:b\dc:(tile|edge|tee|step|trim|fascia|ring)|^arch:light:(frame|housing|lens)|:(grille|neck|baffle|collar)(:|$)|^fa:b\d:speaker|:escutcheon|plumb:b\d:sprinkler:head')
fam = np.array([bool(FAM.search(t)) for t in T])
# (a register or a diffuser is open between its blades: each one as a whole)
GR = np.where([bool(re.search(r':(grille|neck)(:|$)', t)) for t in T])[0]; seen = set(); add = []
by = collections.defaultdict(list)
for k in GR: by[T[k].rsplit(':grille', 1)[0].rsplit(':neck', 1)[0]].append(k)
for t, K in by.items():
    K = np.array(K); left = set(K.tolist())
    while left:
        st = [left.pop()]; c = []
        while st:
            q = st.pop(); c.append(q); L_ = np.array(sorted(left), dtype=int)
            if len(L_):
                hit = L_[np.all(B[L_, :3] <= B[q, 3:] + .12, axis=1) & np.all(B[L_, 3:] >= B[q, :3] - .12, axis=1)]; st += hit.tolist(); left -= set(hit.tolist())
        add.append(([*B[c, :3].min(0), *B[c, 3:].max(0)], t + ':grille:whole'))
B = np.vstack([B, np.array([a for a, _ in add])]); T = np.concatenate([T, np.array([t for _, t in add], dtype=object)]); fam = np.concatenate([fam, np.ones(len(add), bool)])
tot = collections.Counter()
def comps(mask):
    """4-connected components of a boolean grid, as lists of (i, j)"""
    from scipy import ndimage
    lab, n = ndimage.label(mask); return [np.argwhere(lab == k + 1) for k in range(n)] if n < 4000 else []
def square(M, xs, zs, c, q, r):
    lo, hi = c.min(0), c.max(0) + 1; m = np.zeros((hi[0] - lo[0] + 1, hi[1] - lo[1] + 1)); m[c[:, 0] - lo[0] + 1, c[:, 1] - lo[1] + 1] = 1; P = m.cumsum(0).cumsum(1)
    for i, j in c:
        if xs[i] > r[2] + q / 2 or xs[i] + q < r[0] - q / 2 or zs[j] > r[3] + q / 2 or zs[j] + q < r[1] - q / 2: continue      # (not in the ceiling or at its side: a hollow in the wall behind a hairline)
        if xs[i] + q > xs[hi[0]] + 1e-9 or zs[j] + q > zs[hi[1]] + 1e-9: continue
        a = np.searchsorted(xs, xs[i] + q - 1e-9); b = np.searchsorted(zs, zs[j] + q - 1e-9); i0, j0, i1, j1 = i - lo[0], j - lo[1], a - lo[0], b - lo[1]
        if P[i1, j1] - P[i0, j1] - P[i1, j0] + P[i0, j0] == (i1 - i0) * (j1 - j0): return True
    return False
def zone(lv, name, h, rects, allrects):
    G = 4 * IN; out = []
    for r in rects:
        # the region: the rectangle, outward by 4", but not into other ceilings
        R = (r[0] - G, r[1] - G, r[2] + G, r[3] + G)
        near = (B[:, 0] < R[2]) & (B[:, 3] > R[0]) & (B[:, 2] < R[3]) & (B[:, 5] > R[1])
        cov = near & ((fam & (B[:, 1] < h + 1.5 * IN) & (B[:, 4] > h - 6 * IN)) | (~fam & (B[:, 1] <= h + .76 * IN) & (B[:, 4] >= h - .02)))
        C = np.where(cov)[0]
        xs = np.unique(np.round(np.clip(np.concatenate([[R[0], r[0], r[2], R[2]], B[C, 0], B[C, 3]]), R[0], R[2]), 5)); zs = np.unique(np.round(np.clip(np.concatenate([[R[1], r[1], r[3], R[3]], B[C, 2], B[C, 5]]), R[1], R[3]), 5))
        M = np.ones((len(xs) - 1, len(zs) - 1), bool)
        for c in C:
            b = B[c]; i0, i1 = np.searchsorted(xs, [b[0] + 1e-5, b[3] - 1e-5]); j0, j1 = np.searchsorted(zs, [b[2] + 1e-5, b[5] - 1e-5]); i0 = max(0, i0 - (xs[min(i0, len(xs) - 1)] > b[0] + 1e-5)); j0 = max(0, j0 - (zs[min(j0, len(zs) - 1)] > b[2] + 1e-5)); M[i0:i1, j0:j1] = False
        for o in allrects:      # (the other ceilings' own rectangles are measured by themselves)
            if o[0] == r: continue
            b = o[0]; i0, i1 = np.searchsorted(xs, [b[0] - 1e-5, b[2] + 1e-5]); j0, j1 = np.searchsorted(zs, [b[1] - 1e-5, b[3] + 1e-5])
            if i1 > i0 and j1 > j0 and b[0] < R[2] and b[2] > R[0] and b[1] < R[3] and b[3] > R[1]: M[i0:max(i0, i1 - 1), j0:max(j0, j1 - 1)] = False
        for c in comps(M):
            a = [xs[c[:, 0].min()], zs[c[:, 1].min()], xs[c[:, 0].max() + 1], zs[c[:, 1].max() + 1]]; area = sum((xs[i + 1] - xs[i]) * (zs[j + 1] - zs[j]) for i, j in c) * 144
            inn = sum(max(0, min(xs[i + 1], r[2]) - max(xs[i], r[0])) * max(0, min(zs[j + 1], r[3]) - max(zs[j], r[1])) for i, j in c) * 144
            edge = a[0] <= R[0] + 1e-4 or a[1] <= R[1] + 1e-4 or a[2] >= R[2] - 1e-4 or a[3] >= R[3] - 1e-4
            w, d = (a[2] - a[0]) * 12, (a[3] - a[1]) * 12
            if inn < .02 and edge:      # outside alone: does it touch the rectangle's own side?
                touch = any((xs[i] <= r[2] + 1e-4 and xs[i + 1] >= r[0] - 1e-4 and zs[j] <= r[3] + 1e-4 and zs[j + 1] >= r[1] - 1e-4) and (abs(xs[i] - r[2]) < 1e-4 or abs(xs[i + 1] - r[0]) < 1e-4 or abs(zs[j] - r[3]) < 1e-4 or abs(zs[j + 1] - r[1]) < 1e-4) and min(xs[i + 1], r[2]) - max(xs[i], r[0]) + min(zs[j + 1], r[3]) - max(zs[j], r[1]) > .01 for i, j in c)
                if not touch: continue
                # how long it is open along the sides
                L = sum(max(0, min(zs[j + 1], r[3]) - max(zs[j], r[1])) * (abs(xs[i] - r[2]) < 1e-4 or abs(xs[i + 1] - r[0]) < 1e-4) + max(0, min(xs[i + 1], r[2]) - max(xs[i], r[0])) * (abs(zs[j] - r[3]) < 1e-4 or abs(zs[j + 1] - r[1]) < 1e-4) for i, j in c)
                if L < .02 or not square(M, xs, zs, c, 1 / 16 * IN + 1e-4, r): continue
                out.append(('OPEN END', L * 12, a, w, d, area, '')); continue
            if area < .004 or not square(M, xs, zs, c, 1 / 16 * IN + 1e-4, r): continue      # (no open square of 1/16" in it: a hairline)
            if inn < .02 and not any(min(xs[i + 1], r[2]) - max(xs[i], r[0]) > -2e-3 and min(zs[j + 1], r[3]) - max(zs[j], r[1]) > -2e-3 and min(xs[i + 1], r[2]) - max(xs[i], r[0]) + min(zs[j + 1], r[3]) - max(zs[j], r[1]) > .004 for i, j in c): continue      # (a hollow in the wall, no opening of the ceiling)
            kind = 'STRIP' if inn < .02 else 'HOLE'
            t = {re.sub(r'\d+', '#', ':'.join(T[k].split(':')[:4])) for k in C if not fam[k] and B[k, 0] < a[2] + .02 and B[k, 3] > a[0] - .02 and B[k, 2] < a[3] + .02 and B[k, 5] > a[1] - .02}
            out.append((kind, area, a, w, d, area, ', '.join(sorted(t)[:3])))
    return out
bad = 0
for lv in LV:
    RECT = RECTS[lv]; ALL = [(tuple(r), z[1]) for z in RECT for r in z[2]]
    cnt = collections.Counter()
    for name, h, rects in RECT:
        L = zone(lv, name, h, [tuple(r) for r in rects], ALL)
        if L: print(f'-- {lv} {name}  El {h:.3f}')
        for k, v, a, w, d, area, t in sorted(L, key=lambda q: (q[0], -q[1])):
            cnt[k] += 1; print(f'   {k:8} x {a[0]:.3f}..{a[2]:.3f} z {a[1]:.3f}..{a[3]:.3f}  {w:.2f}" x {d:.2f}"  ' + (f'open along {v:.1f}"' if k == 'OPEN END' else f'{area:.2f} sq in') + (f'  by {t}' if t else ''))
    lights = [q for f in (f'{lv}_ceiling', f'{lv}_toilets') if os.path.exists(ROOT + f'data/tower_a/{f}.json') for q in json.load(open(ROOT + f'data/tower_a/{f}.json', encoding='utf8')).get('fixtures', [])]; low = [q for q in lights if q[5] < 2.5]; bad += sum(cnt.values()) + len(low)
    print(f'== {lv}:', dict(cnt) or 'nothing open', f'; {len(lights)} lights, {len(low)} not in the ceiling', low or '')
print(round(time.time() - t0, 1), 's'); sys.exit(1 if bad else 0)
