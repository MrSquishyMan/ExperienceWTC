"""Tower A, B6 / B5 (Sub-Levels 5 and 4) structure, read from the user's Revit sheets (TowerA_Structural.pdf, vector):
   S-A-1 Foundation Plan (p3): footings (0.36 pt rectangles) + their top-of-concrete elevations; intermediate columns and pipe posts (1.8 pt)
   S-A-2 Sub-Level 5 (p4):     column outlines (0.86 pt; core box columns drawn as plate clusters) + perimeter column numbers
   S-A-3 Sub-Level 4 (p5):     B5 beams (1.8 pt centre lines) with their size and elevation labels
Model frame: feet, origin at the tower centre (the centre of the ring of perimeter columns) = Port Authority N4800.00 W10063.00 (R-64);
+x east, +z south.  Scale: 1/8" = 1'-0", calibrated on the 10'-0" perimeter column spacing.
Writes data/tower_a/b6b5.json.   usage: python3 tools/plans/extract_b6b5.py <TowerA_Structural.pdf>"""
import sys, os, re, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rvt_svg import to_svg, paths, words, seg_rects

PDF = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TMP = '/tmp/wtc_svg'; os.makedirs(TMP, exist_ok=True)
P = {n: list(paths(to_svg(PDF, n, f'{TMP}/p{n}.svg'))) for n in (3, 4, 5)}
W = {n: words(PDF, n) for n in (3, 4, 5)}
SRC = 'TowerA_Structural.pdf (user Revit redraft) '

def maximal(R):
    return [r for r in R if not any(o != r and o[0] <= r[0] + .3 and o[1] <= r[1] + .3 and o[2] >= r[2] - .3 and o[3] >= r[3] - .3 for o in R)]
def cluster(boxes, gap):
    cl = []
    for b in boxes:
        b = list(b[:4])
        hit = [c for c in cl if b[0] < c[2] + gap and b[2] > c[0] - gap and b[1] < c[3] + gap and b[3] > c[1] - gap]
        for c in hit: cl.remove(c); b = [min(b[0], c[0]), min(b[1], c[1]), max(b[2], c[2]), max(b[3], c[3])]
        cl.append(b)
    return cl

# ---------------------------------------------------------------- frame, from each sheet's perimeter column ring
def frame(n):
    C = maximal(seg_rects(P[n], 0.8645, wtol=0.01))
    C = [r for r in C if r[0] < 2700]               # (S-A-3's 'Part framing plan' detail sits right of the plan)
    cx = [(r[0] + r[2]) / 2 for r in C]; cy = [(r[1] + r[3]) / 2 for r in C]
    north = sorted(((r[0] + r[2]) / 2) for r in C if (r[1] + r[3]) / 2 < min(cy) + 5)
    k = (north[-2] - north[1]) / 180.0                       # 103 .. 157 = 18 @ 10'-0"
    return {'x0': (min(cx) + max(cx)) / 2, 'y0': (min(cy) + max(cy)) / 2, 'k': k, 'C': C}
F = {n: frame(n) for n in (3, 4, 5)}
F[5]['x0'], F[5]['y0'] = F[3]['x0'], F[3]['y0']   # same view placement on every sheet (checked: S-A-3's north row lies on S-A-1's x)
def mx(n, x): return (x - F[n]['x0']) / F[n]['k']
def mz(n, y): return (y - F[n]['y0']) / F[n]['k']
def r6(v): return round(v, 4)

out = {'source': SRC + 'S-A-1, S-A-2, S-A-3', 'frame': 'feet; origin tower centre = PA N4800.00 W10063.00; +x east, +z south',
       'scale_pt_per_ft': {n: r6(F[n]['k']) for n in F}}

# ---------------------------------------------------------------- perimeter columns (S-A-2)
f4 = F[4]; C4 = f4['C']
ring = [r for r in C4 if abs(mx(4, (r[0] + r[2]) / 2)) > 95 or abs(mz(4, (r[1] + r[3]) / 2)) > 95]
labels = [w for w in W[4] if re.fullmatch(r'[1-4]\d\d', w[4])]
per = []
for r in ring:
    x, z = mx(4, (r[0] + r[2]) / 2), mz(4, (r[1] + r[3]) / 2)
    sx, sz = (r[2] - r[0]) / f4['k'], (r[3] - r[1]) / f4['k']
    if abs(z) > abs(x): wall = 100 if z < 0 else 300
    else: wall = 200 if x > 0 else 400
    # its number: the label on the same line (same x for walls 100/300, same z for 200/400), outside the ring
    best = None
    for w in labels:
        lx, lz = mx(4, (w[0] + w[2]) / 2), mz(4, (w[1] + w[3]) / 2)
        d = abs(lx - x) if wall in (100, 300) else abs(lz - z)
        side = (lz < z) if wall == 100 else (lz > z) if wall == 300 else (lx > x) if wall == 200 else (lx < x)
        if side and d < 3 and (best is None or d < best[0]): best = (d, w[4])
    per.append({'id': best[1] if best else '?', 'x': r6(x), 'z': r6(z), 'sx': r6(sx), 'sz': r6(sz), 'wall': wall})
per.sort(key=lambda c: c['id'])
out['perimeter_columns'] = per

# ---------------------------------------------------------------- core + intermediate columns (S-A-2): every 0.86 pt segment, clustered -> outlines
segb = [(min(p[0] for p in pp), min(p[1] for p in pp), max(p[0] for p in pp), max(p[1] for p in pp)) for sw, col, c, pp in P[4] if abs(sw - 0.8645) < 0.02]
cl = [c for c in cluster(segb, f4['k'] * 0.11) if abs(mx(4, (c[0] + c[2]) / 2)) < 92 and abs(mz(4, (c[1] + c[3]) / 2)) < 92]
core, mids, posts = [], [], []
for c in cl:
    e = {'x': r6(mx(4, (c[0] + c[2]) / 2)), 'z': r6(mz(4, (c[1] + c[3]) / 2)), 'sx': r6((c[2] - c[0]) / f4['k']), 'sz': r6((c[3] - c[1]) / f4['k'])}
    big = max(e['sx'], e['sz'])
    if big < 0.8: posts.append(e)
    elif abs(e['sx'] - e['sz']) < 0.15 and big < 1.4 and (abs(e['z']) > 70 or abs(e['x']) > 75): mids.append(e)
    else: core.append(e)
core.sort(key=lambda c: c['z'])
rows, cur = [], []
for c in core:
    if cur and c['z'] - cur[-1]['z'] > 6: rows.append(cur); cur = []
    cur.append(c)
rows.append(cur)
for i, row in enumerate(rows):
    row.sort(key=lambda c: c['x'])
    for j, c in enumerate(row): c['id'] = str((5 + i) * 100 + j + 1); c['row'] = (5 + i) * 100
out['core_columns'] = [c for row in rows for c in row]
out['core_rows'] = [[c['id'] for c in row] for row in rows]
# intermediate columns (SA-2 numbering: north row 1100-1109 west->east; west / east ends of the core rows 500 / 509 and 1000 / 1009;
# south row named 1200-1209 here: ASSUMED, its bubbles are not legible as text)
for m in mids:
    if m['z'] < -70: m['id'] = str(1100 + round((m['x'] + 90) / 20))
    elif m['z'] > 70: m['id'] = str(1200 + round((m['x'] + 90) / 20)) if m['x'] < 75 else '1209'
    elif m['z'] < 0: m['id'] = '500' if m['x'] < 0 else '509'
    else: m['id'] = '1000' if m['x'] < 0 else '1009'
out['intermediate_columns'] = sorted(mids, key=lambda c: c['id'])
out['pipe_posts'] = sorted(posts, key=lambda c: (c['z'], c['x']))

f3 = F[3]
# ---------------------------------------------------------------- footings (S-A-1, 0.36 pt) + top of concrete
els = []
for i, w in enumerate(W[3]):
    if w[4] == 'El.':
        # the number follows (same line, or the next word for rotated text)
        for v in W[3][i + 1:i + 3]:
            if re.fullmatch(r'\d{3}\.\d{2}', v[4]): els.append(((w[0] + v[2]) / 2, (w[1] + v[3]) / 2, float(v[4]))); break
ftg = []
for r in maximal(seg_rects(P[3], 0.36018, wtol=0.01)):
    x, z = mx(3, (r[0] + r[2]) / 2), mz(3, (r[1] + r[3]) / 2)
    sx, sz = (r[2] - r[0]) / f3['k'], (r[3] - r[1]) / f3['k']
    if sx > 30 or sz > 30: continue
    # elevation label: inside or nearest within 8 ft of the outline
    best = None
    for ex, ey, e in els:
        ux, uz = mx(3, ex), mz(3, ey)
        dx = max(abs(ux - x) - sx / 2, 0); dz = max(abs(uz - z) - sz / 2, 0); d = math.hypot(dx, dz)
        if best is None or d < best[0]: best = (d, e)
    ftg.append({'x': r6(x), 'z': r6(z), 'sx': r6(sx), 'sz': r6(sz), 'top': best[1] if best and best[0] < 8 else None, 'top_label_dist': r6(best[0]) if best else None})
out['footings'] = sorted(ftg, key=lambda f: (round(f['z']), f['x']))

# ---------------------------------------------------------------- B5 beams (S-A-3, 1.8 pt centre lines)
f5 = F[5]
segs = []
for sw, col, c, pp in P[5]:
    if abs(sw - 1.8) > 0.05: continue
    for a, b in zip(pp, pp[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L / f5['k'] > 2.0: segs.append((a, b))
# merge collinear overlapping/touching segments
def key(s):
    (ax, ay), (bx, by) = s
    return ('h', round((ay + by) / 2, 0)) if abs(ay - by) < 0.5 else ('v', round((ax + bx) / 2, 0)) if abs(ax - bx) < 0.5 else ('d', 0)
groups = {}
for s in segs: groups.setdefault(key(s), []).append(s)
lines = []
for k, ss in groups.items():
    if k[0] == 'd':
        lines += ss; continue
    iv = sorted((min(a[0], b[0]), max(a[0], b[0])) if k[0] == 'h' else (min(a[1], b[1]), max(a[1], b[1])) for a, b in ss)
    m = []
    for lo, hi in iv:
        if m and lo <= m[-1][1] + 0.5: m[-1][1] = max(m[-1][1], hi)
        else: m.append([lo, hi])
    c = sum(((a[1] + b[1]) / 2 if k[0] == 'h' else (a[0] + b[0]) / 2) for a, b in ss) / len(ss)
    for lo, hi in m: lines.append(((lo, c), (hi, c)) if k[0] == 'h' else ((c, lo), (c, hi)))
# labels: size tokens "16WF" + weight, "12B" + "16.5"; elevation "(+8'" + "-6\")" relative to El 242
toks = W[5]
labs = []
for i, w in enumerate(toks):
    m = re.fullmatch(r'(\d+)(WF|B)(\d+(?:\.\d+)?)?', w[4])
    if not m: continue
    wt = m.group(3)
    # orientation from the word that follows it in the label (the weight): beside it -> horizontal text, below it -> vertical
    nxt = toks[i + 1] if i + 1 < len(toks) else w
    rot = abs((nxt[1] + nxt[3]) / 2 - (w[1] + w[3]) / 2) > abs((nxt[0] + nxt[2]) / 2 - (w[0] + w[2]) / 2)
    near = [v for v in toks[max(0, i - 3):i + 5] if v is not w]
    if not wt:
        for v in near:
            if re.fullmatch(r'\d+(?:\.\d+)?', v[4]) and math.hypot((v[0] + v[2]) / 2 - (w[0] + w[2]) / 2, (v[1] + v[3]) / 2 - (w[1] + w[3]) / 2) < 25: wt = v[4]; break
    el = None
    for j, v in enumerate(near):
        mm = re.fullmatch(r"\(\+(\d+)'", v[4])
        if mm and math.hypot((v[0] + v[2]) / 2 - (w[0] + w[2]) / 2, (v[1] + v[3]) / 2 - (w[1] + w[3]) / 2) < 40:
            inch = 0
            for u in near[j + 1:j + 4]:
                q = re.fullmatch(r'-?(\d+)"\)?', u[4].replace('″', '"').replace('&quot;', '"'))
                if q: inch = int(q.group(1)); break
            el = int(mm.group(1)) + inch / 12
    labs.append({'x': (w[0] + w[2]) / 2, 'y': (w[1] + w[3]) / 2, 'size': f'{m.group(1)}{m.group(2)}{wt or ""}', 'rot': rot, 'el': el})
beams = []
for (a, b) in lines:
    x0, z0, x1, z1 = mx(5, a[0]), mz(5, a[1]), mx(5, b[0]), mz(5, b[1])
    L = math.hypot(x1 - x0, z1 - z0)
    if L < 2: continue
    horiz = abs(z1 - z0) < abs(x1 - x0)
    best = None
    for l in labs:
        if l['rot'] == horiz: continue
        lx, lz = mx(5, l['x']), mz(5, l['y'])
        # distance from the label to the segment, must lie alongside it
        t = ((lx - x0) * (x1 - x0) + (lz - z0) * (z1 - z0)) / (L * L)
        if t < -0.05 or t > 1.05: continue
        d = abs((lx - x0) * (z1 - z0) - (lz - z0) * (x1 - x0)) / L
        if d < 2.5 and (best is None or d < best[0]): best = (d, l)
    beams.append({'x0': r6(x0), 'z0': r6(z0), 'x1': r6(x1), 'z1': r6(z1), 'size': best[1]['size'] if best else None,
                  'top_rel': best[1]['el'] if best and best[1]['el'] is not None else None})
out['b5_beams'] = beams
out['b5_note'] = 'S-A-3 note 1: beams at +13\'-2" above reference El 242 except as noted (top_rel, feet above El 242)'

p = os.path.join(ROOT, 'data', 'tower_a', 'b6b5_rvt.json')
json.dump(out, open(p, 'w'), indent=1)
print('perimeter', len(per), 'unnamed', sum(1 for c in per if c['id'] == '?'), '| core', len(out['core_columns']), [len(r) for r in rows],
      '| intermediate', len(mids), 'posts', len(posts), '| footings', len(ftg), 'no El', sum(1 for f in ftg if f['top'] is None),
      '| beams', len(beams), 'unsized', sum(1 for b in beams if not b['size']), 'offset', sum(1 for b in beams if b['top_rel']))
print('scale', out['scale_pt_per_ft'], 'centres', {n: (round(F[n]['x0'], 1), round(F[n]['y0'], 1)) for n in F})
