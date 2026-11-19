"""Tower A framing above B5, read from the user's Revit sheets (TowerA_Structural.pdf, vector), same method as extract_b6b5.py:
   S-A-4 Sub-Level 3 (El 264) p6: B4 floor framing, note 1: beams 15" below the reference floor line except as noted
   S-A-5 Sub-Level 2 (El 274) p7: B3 floor framing (outside the core), note 1: beams 4" below the reference floor line except as noted
Beams: 1.8 pt centre lines; labels: size ("16WF" "36"), elevation "(+4' - 0")" (feet relative to the level's reference floor).
Frame: each sheet's perimeter column ring (0.86 pt outlines), 10'-0" column spacing; checked against S-A-1's centre.
Writes data/tower_a/b4b3_rvt.json.   usage: python3 tools/plans/extract_framing.py <TowerA_Structural.pdf>"""
import sys, os, re, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rvt_svg import to_svg, paths, words, seg_rects

PDF = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TMP = '/tmp/wtc_svg'; os.makedirs(TMP, exist_ok=True)
PAGES = {'b4': (6, 264.0, -15 / 12, 'S-A-4 Sub-Level 3 (El 264)'), 'b3': (7, 274.0, -4 / 12, 'S-A-5 Sub-Level 2 (El 274)'),
         'b2': (8, 284.0, -4 / 12, 'S-A-6 Sub-Level 1 (El 284)'), 'b1': (9, 294.0, -4 / 12, 'S-A-7 Service Level (El 294)'),
         'f1': (10, 310.0, -4.5 / 12, 'S-A-8 Floor 1 (El 310)')}
P = {n: list(paths(to_svg(PDF, n, f'{TMP}/p{n}.svg'))) for n in (3, 6, 7, 8, 9, 10)}
W = {n: words(PDF, n) for n in (6, 7, 8, 9, 10)}

def maximal(R):
    return [r for r in R if not any(o != r and o[0] <= r[0] + .3 and o[1] <= r[1] + .3 and o[2] >= r[2] - .3 and o[3] >= r[3] - .3 for o in R)]
def frame(n):
    C = maximal(seg_rects(P[n], 0.8645, wtol=0.01))
    C = [r for r in C if r[0] < 2700]
    cx = [(r[0] + r[2]) / 2 for r in C]; cy = [(r[1] + r[3]) / 2 for r in C]
    north = sorted(((r[0] + r[2]) / 2) for r in C if (r[1] + r[3]) / 2 < min(cy) + 5)
    k = (north[-2] - north[1]) / 180.0
    return {'x0': (min(cx) + max(cx)) / 2, 'y0': (min(cy) + max(cy)) / 2, 'k': k, 'n': len(C)}
F = {n: frame(n) for n in (3, 6, 7, 8, 9, 10)}
print('frames', {n: (round(F[n]['x0'], 2), round(F[n]['y0'], 2), round(F[n]['k'], 4), F[n]['n']) for n in F})
r6 = lambda v: round(v, 4)

def key(s):
    (ax, ay), (bx, by) = s
    return ('h', round((ay + by) / 2, 0)) if abs(ay - by) < 0.5 else ('v', round((ax + bx) / 2, 0)) if abs(ax - bx) < 0.5 else ('d', 0)

out = {'source': 'TowerA_Structural.pdf (user Revit redraft) S-A-4, S-A-5', 'frame': 'feet; origin tower centre = PA N4800.00 W10063.00; +x east, +z south'}
for lv, (n, ref, note, title) in PAGES.items():
    f = F[n]; mx = lambda x: (x - f['x0']) / f['k']; mz = lambda y: (y - f['y0']) / f['k']
    segs = []
    for sw, col, c, pp in P[n]:
        if abs(sw - 1.8) > 0.05: continue
        for a, b in zip(pp, pp[1:]):
            if math.hypot(b[0] - a[0], b[1] - a[1]) / f['k'] > 2.0: segs.append((a, b))
    groups = {}
    for s in segs: groups.setdefault(key(s), []).append(s)
    lines = []
    for kk, ss in groups.items():
        if kk[0] == 'd': lines += ss; continue
        iv = sorted((min(a[0], b[0]), max(a[0], b[0])) if kk[0] == 'h' else (min(a[1], b[1]), max(a[1], b[1])) for a, b in ss)
        m = []
        for lo, hi in iv:
            if m and lo <= m[-1][1] + 0.5: m[-1][1] = max(m[-1][1], hi)
            else: m.append([lo, hi])
        c = sum(((a[1] + b[1]) / 2 if kk[0] == 'h' else (a[0] + b[0]) / 2) for a, b in ss) / len(ss)
        for lo, hi in m: lines.append(((lo, c), (hi, c)) if kk[0] == 'h' else ((c, lo), (c, hi)))
    toks = W[n]; labs = []
    for i, w in enumerate(toks):
        m = re.fullmatch(r'(\d+)(WF|B)(\d+(?:\.\d+)?)?', w[4])
        if not m: continue
        wt = m.group(3)
        nxt = toks[i + 1] if i + 1 < len(toks) else w
        rot = abs((nxt[1] + nxt[3]) / 2 - (w[1] + w[3]) / 2) > abs((nxt[0] + nxt[2]) / 2 - (w[0] + w[2]) / 2)
        near = [v for v in toks[max(0, i - 3):i + 5] if v is not w]
        if not wt:
            for v in near:
                if re.fullmatch(r'\d+(?:\.\d+)?', v[4]) and math.hypot((v[0] + v[2]) / 2 - (w[0] + w[2]) / 2, (v[1] + v[3]) / 2 - (w[1] + w[3]) / 2) < 25: wt = v[4]; break
        el = None
        for j, v in enumerate(near):
            mm = re.fullmatch(r"\(([+-])(\d+)'", v[4])
            if mm and math.hypot((v[0] + v[2]) / 2 - (w[0] + w[2]) / 2, (v[1] + v[3]) / 2 - (w[1] + w[3]) / 2) < 40:
                inch = 0
                for u in near[j + 1:j + 4]:
                    q = re.fullmatch(r'-?(\d+)"\)?', u[4].replace('″', '"').replace('&quot;', '"'))
                    if q: inch = int(q.group(1)); break
                el = (1 if mm.group(1) == '+' else -1) * (int(mm.group(2)) + inch / 12)
        labs.append({'x': (w[0] + w[2]) / 2, 'y': (w[1] + w[3]) / 2, 'size': f'{m.group(1)}{m.group(2)}{wt or ""}', 'rot': rot, 'el': el})
    beams = []
    for (a, b) in lines:
        x0, z0, x1, z1 = mx(a[0]), mz(a[1]), mx(b[0]), mz(b[1])
        L = math.hypot(x1 - x0, z1 - z0)
        if L < 2 or max(abs(x0), abs(x1), abs(z0), abs(z1)) > 110: continue
        horiz = abs(z1 - z0) < abs(x1 - x0)
        best = None
        for l in labs:
            if l['rot'] == horiz: continue
            lx, lz = mx(l['x']), mz(l['y'])
            t = ((lx - x0) * (x1 - x0) + (lz - z0) * (z1 - z0)) / (L * L)
            if t < -0.05 or t > 1.05: continue
            d = abs((lx - x0) * (z1 - z0) - (lz - z0) * (x1 - x0)) / L
            if d < 2.5 and (best is None or d < best[0]): best = (d, l)
        beams.append({'x0': r6(x0), 'z0': r6(z0), 'x1': r6(x1), 'z1': r6(z1), 'size': best[1]['size'] if best else None,
                      'el_rel': best[1]['el'] if best and best[1]['el'] is not None else None})
    out[lv] = {'sheet': title, 'ref': ref, 'note_top_rel': note, 'beams': beams}
    print(lv, len(beams), 'unsized', sum(1 for b in beams if not b['size']), 'tagged', sum(1 for b in beams if b['el_rel'] is not None),
          'sizes', sorted(set(b['size'] for b in beams if b['size'])))
old = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'b4b3_rvt.json')))
for k in ('core_beams', 'core_note'):
    if k in old.get('b3', {}): out['b3'][k] = old['b3'][k]
json.dump(out, open(os.path.join(ROOT, 'data', 'tower_a', 'b4b3_rvt.json'), 'w'), indent=1)
