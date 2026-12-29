"""v2.20.6: the letters of every sign, marker and label, from Roboto Bold (Christian Robertson, Google; Apache License 2.0; it comes with Unreal: Engine/Content/Slate/Fonts).  The Port Authority's
own signs are in Helvetica, whose outlines are not free: this is the nearest there is at hand (ASSUMED).
  python tools/plans/letter_sheet.py [Roboto-Bold.ttf]
writes  data/letters.json          each letter, its capitals 1 high: how far it carries the line on, its outline as convex pieces that meet and never overlap (for raised letters: coarse and fine), its place on the sheet
        assets/page/letters.webp   the sheet: each letter as a field of distances to its edge (0.5 at the edge), so that it stays sharp however near one comes; painted and printed words are drawn from it
        unreal/letters.png         the same for the game"""
import json, math, os, struct, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.expanduser('~'), 'Epic Games', 'UE_5.9', 'Engine', 'Content', 'Slate', 'Fonts', 'Roboto-Bold.ttf')
CHARS = [chr(c) for c in range(33, 127)] + ['°']
# v2.20.7 (the user's drawing of the stairs' signs: "bold", "not bold"): a second, lighter weight, Roboto Regular: the same letters 0xE000 further on (lettering.ts: light())
LIGHT, LCHARS = SRC.replace('Bold', 'Regular'), [c for c in CHARS if c.isalnum() or c in '-.,/&\'']
U = lambda f, o: struct.unpack_from('>' + f, b, o); at = lambda t: T[t][0]
def font(path):
    global b, T, LONG, NHM
    b = open(path, 'rb').read(); T = {}
    for i in range(U('H', 4)[0]): T[b[12 + 16 * i:16 + 16 * i].decode()] = U('II', 20 + 16 * i)
    LONG, NHM = U('h', at('head') + 50)[0], U('H', at('hhea') + 34)[0]
def cmap():
    c = at('cmap'); best = {}
    for i in range(U('H', c + 2)[0]):
        p, e, o = U('HHI', c + 4 + 8 * i); s = c + o
        if (p, e) not in ((3, 1), (0, 3)) or U('H', s)[0] != 4: continue
        n = U('H', s + 6)[0] // 2; E = U(f'{n}H', s + 14); A = U(f'{n}H', s + 16 + 2 * n); D = U(f'{n}h', s + 16 + 4 * n); R = U(f'{n}H', s + 16 + 6 * n)
        for k in range(n):
            for ch in range(A[k], min(E[k], 0x2FF) + 1):
                g = (ch + D[k]) & 0xFFFF if not R[k] else U('H', s + 16 + 6 * n + 2 * k + R[k] + 2 * (ch - A[k]))[0]
                if R[k] and g: g = (g + D[k]) & 0xFFFF
                if g: best[ch] = g
    return best
def outline(g):
    """its contours: lists of (x, y, on the curve)"""
    o, e = (U('II', at('loca') + 4 * g) if LONG else [2 * v for v in U('HH', at('loca') + 2 * g)])
    if o == e: return []
    p = at('glyf') + o; n = U('h', p)[0]; p += 10
    if n < 0:
        out = []
        while True:
            fl, gi = U('HH', p); p += 4; dx, dy = U('hh' if fl & 1 else 'bb', p); p += 4 if fl & 1 else 2; m = [1, 0, 0, 1]
            if fl & 8: v = U('h', p)[0] / 16384; m = [v, 0, 0, v]; p += 2
            elif fl & 64: a, d = U('hh', p); m = [a / 16384, 0, 0, d / 16384]; p += 4
            elif fl & 128: m = [v / 16384 for v in U('hhhh', p)]; p += 8
            out += [[(m[0] * x + m[2] * y + dx, m[1] * x + m[3] * y + dy, c) for x, y, c in q] for q in outline(gi)]
            if not fl & 32: return out
    ends = U(f'{n}H', p); p += 2 * n; p += 2 + U('H', p)[0]; N = ends[-1] + 1; F = []
    while len(F) < N:
        f = b[p]; p += 1; F.append(f)
        if f & 8: F += [f] * b[p]; p += 1
    P = []
    for short, same in ((2, 16), (4, 32)):
        v, L = 0, []
        for f in F:
            if f & short: v += b[p] if f & same else -b[p]; p += 1
            elif not f & same: v += U('h', p)[0]; p += 2
            L.append(v)
        P.append(L)
    pts = [(x, y, f & 1) for x, y, f in zip(P[0], P[1], F)]; out, i = [], 0
    for e in ends: out.append(pts[i:e + 1]); i = e + 1
    return out
def flat(c, turn):
    """a contour as a polygon: a curve in as many strips as it turns by `turn` degrees"""
    q = []
    for i, a in enumerate(c):
        n = c[(i + 1) % len(c)]; q.append(a)
        if not a[2] and not n[2]: q.append(((a[0] + n[0]) / 2, (a[1] + n[1]) / 2, 1))
    k = next(i for i, a in enumerate(q) if a[2]); q = q[k:] + q[:k]; out, i = [], 0
    while i < len(q):
        a = q[i]; out.append(a[:2])
        if i + 1 < len(q) and not q[i + 1][2]:
            m, z = q[i + 1], q[(i + 2) % len(q)]; ang = abs(math.degrees(math.remainder(math.atan2(z[1] - m[1], z[0] - m[0]) - math.atan2(m[1] - a[1], m[0] - a[0]), 2 * math.pi))); n = max(1, round(ang / turn))
            out += [((1 - t) ** 2 * a[0] + 2 * t * (1 - t) * m[0] + t * t * z[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * m[1] + t * t * z[1]) for t in (j / n for j in range(1, n))]; i += 2
        else: i += 1
    r = [p for j, p in enumerate(out) if math.dist(p, out[j - 1]) > 1.5]
    return [p for j, p in enumerate(r) if abs(cr(r[j - 1], p, r[(j + 1) % len(r)])) > 0.004 * math.dist(r[j - 1], p) * math.dist(p, r[(j + 1) % len(r)])]      # (points on a straight line left out)
cr = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
area = lambda p: sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p))) / 2
def inside(p, x, y): return sum((a[1] > y) != (c[1] > y) and x < (c[0] - a[0]) * (y - a[1]) / (c[1] - a[1]) + a[0] for a, c in zip(p, p[1:] + p[:1])) % 2 == 1
def convex(C):
    """the letter (outer contours and holes) in convex pieces"""
    big = [p if area(p) > 0 else p[::-1] for p in C if sum(inside(q, *p[0]) for q in C if q is not p) % 2 == 0]; holes = [p if area(p) < 0 else p[::-1] for p in C if sum(inside(q, *p[0]) for q in C if q is not p) % 2 == 1]; out = []
    for p in big:
        for h in sorted((h for h in holes if inside(p, *h[0])), key=lambda h: -max(v[0] for v in h)):   # (each hole joined to the outside by the shortest cut that crosses nothing)
            E = [(a, c) for q in [p, *holes] for a, c in zip(q, q[1:] + q[:1])]
            free = lambda a, c: not any(cr(a, c, u) * cr(a, c, v) < 0 and cr(u, v, a) * cr(u, v, c) < 0 for u, v in E)
            _, i, j = min((math.dist(a, c), i, j) for i, a in enumerate(p) for j, c in enumerate(h) if free(a, c)); p = p[:i + 1] + h[j:] + h[:j + 1] + p[i:]
        I = list(range(len(p))); tri = []
        while len(I) > 3:
            best = None
            for k in range(len(I)):
                a, m, c = (p[I[k - 1]], p[I[k]], p[I[(k + 1) % len(I)]])
                if cr(a, m, c) <= 1e-6 or any(q not in (a, m, c) and cr(a, m, q) >= 0 and cr(m, c, q) >= 0 and cr(c, a, q) >= 0 for q in (p[v] for v in I)): continue
                s = min(cr(a, m, c) / (math.dist(a, m) * math.dist(m, c)), cr(a, m, c) / (math.dist(a, c) * math.dist(m, c)), cr(a, m, c) / (math.dist(a, m) * math.dist(a, c)))
                if not best or s > best[0]: best = (s, k)
            k = best[1]; tri.append([I[k - 1], I[k], I[(k + 1) % len(I)]]); I.pop(k)
        tri.append(I); same = True
        while same:                                                                    # (neighbours joined while what comes of them is convex, the longest common side first)
            same = False; ed = {(t[i - 1], t[i]): n for n, t in enumerate(tri) for i in range(len(t))}
            for (u, v), n in sorted(ed.items(), key=lambda e: -math.dist(p[e[0][0]], p[e[0][1]])):
                m = ed.get((v, u))
                if m is None or m == n: continue
                A, B = tri[n], tri[m]; i, j = A.index(v), B.index(u); q = A[i:] + A[:i] + (B[j:] + B[:j])[1:-1]
                if all(cr(p[q[k - 1]], p[q[k]], p[q[(k + 1) % len(q)]]) >= -1e-6 for k in range(len(q))): tri[n] = q; tri.pop(m); same = True; break
        out += [[p[i] for i in t] for t in tri]
    return out
def pieces(C, turns):
    """the first of these finenesses at which the cutter finds its way (Regular's 8 and B not at 15 deg)"""
    for a in turns:
        try: return convex([flat(c, a) for c in C]), a
        except TypeError: pass
    raise ValueError('no way to cut this letter')
ARROW = {'<': [(.15, .5), (.85, 0), (.85, 1)], '>': [(.15, 0), (.85, .5), (.15, 1)], '^': [(.1, 0), (.9, 0), (.5, .9)]}      # (a keyboard's arrows, solid: v2.19.13)
G = {}; tiles = []
PX, PAD, OV = 80, 9, 8                       # pixels to a capital's height, round it, finer while it is measured
for key, path in [(c, SRC) for c in CHARS] + [(chr(0xE000 + ord(c)), LIGHT) for c in LCHARS]:
    if path != globals().get('NOW'): NOW = path; font(path); M = cmap(); cap = max(y for c in outline(M[ord('H')]) for _, y, _ in c)
    ch = chr(ord(key) & 0xFF)
    g = M[ord(ch)]; C = outline(g) if ch not in ARROW else [[(x * cap, y * cap, 1) for x, y in ARROW[ch]]]; adv = U('H', at('hmtx') + 4 * min(g, NHM - 1))[0] / cap if ch not in ARROW else 1; r5 = lambda P: [[round(x / cap, 5), round(y / cap, 5)] for x, y in P]
    (co, _), (fi, tf) = pieces(C, (45,)), pieces(C, (15, 16, 13, 18, 11, 30)); X = [x / cap for q in fi for x, _ in q]; Y = [y / cap for q in fi for _, y in q]
    for P in (co, fi): assert abs(sum(area(q) for q in P) - abs(sum(area(flat(c, 45 if P is co else tf)) for c in C))) < 60 * len(P) + 400, (ch, 'its pieces are not its outline')
    x0, y0 = math.floor(min(X) * PX) - PAD, math.floor(min(Y) * PX) - PAD; w, h = math.ceil(max(X) * PX) + PAD - x0, math.ceil(max(Y) * PX) + PAD - y0
    im = np.zeros((h * OV, w * OV), bool)
    for c in C:
        t = Image.new('1', (w * OV, h * OV)); ImageDraw.Draw(t).polygon([((x / cap * PX - x0) * OV, (h - (y / cap * PX - y0)) * OV) for x, y in flat(c, 4)], fill=1); im ^= np.array(t)
    d = (distance_transform_edt(im) - distance_transform_edt(~im)) / OV; d = d[OV // 2::OV, OV // 2::OV]
    tiles.append((h, w, key, np.clip(d / (2 * PAD) + .5, 0, 1))); G[key] = dict(adv=round(adv, 5), coarse=[r5(p) for p in co], fine=[r5(p) for p in fi], box=[round(v, 5) for v in (x0 / PX, y0 / PX, (x0 + w) / PX, (y0 + h) / PX)])
W = 1024; x = y = row = 0; put = []
for h, w, ch, d in sorted(tiles, key=lambda t: (-t[0], t[2])):
    if x + w > W: x, y, row = 0, y + row, 0
    put.append((x, y, ch, d)); x += w; row = max(row, h)
H = 512 * math.ceil((y + row) / 512); sheet = np.zeros((H, W), np.uint8)
for x, y, ch, d in put: h, w = d.shape; sheet[y:y + h, x:x + w] = np.round(d * 255); G[ch]['uv'] = [round(v, 6) for v in (x / W, y / H, (x + w) / W, (y + h) / H)]       # (left, top, right, foot; from the sheet's top left corner)
im = Image.fromarray(sheet); im.save(os.path.join(ROOT, 'unreal', 'letters.png'), optimize=True); im.convert('RGB').save(os.path.join(ROOT, 'assets', 'page', 'letters.webp'), lossless=True, quality=100, method=6)
json.dump(dict(src='tools/plans/letter_sheet.py: Roboto Bold and Regular, Apache License 2.0', spread=round(PAD / PX, 5), letters=G), open(os.path.join(ROOT, 'data', 'letters.json'), 'w', encoding='utf-8', newline='\n'), separators=(',', ':'), ensure_ascii=False)
print(len(G), 'letters; sheet', sheet.shape, '; pieces: coarse', sum(len(v['coarse']) for v in G.values()), 'fine', sum(len(v['fine']) for v in G.values()), {c: (len(G[c]['coarse']), len(G[c]['fine'])) for c in 'EOSB38&'})
