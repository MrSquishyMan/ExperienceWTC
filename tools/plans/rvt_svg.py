"""Read a vector sheet (PDF page -> SVG via pdftocairo) into line segments, closed polygons and positioned words.
Coordinates are page points, y down (the same frame pdftotext -bbox uses)."""
import re, subprocess, os, html, shutil, tempfile

NUM = r'-?\d+(?:\.\d+)?(?:e-?\d+)?'

def to_svg(pdf, page, out):
    if not shutil.which('pdftocairo'): return _own_svg(pdf, page, os.path.join(tempfile.gettempdir(), os.path.basename(out)))
    if not os.path.exists(out):
        subprocess.run(['pdftocairo', '-svg', '-f', str(page), '-l', str(page), pdf, out], check=True)
    return out

def _own_svg(pdf, page, out):
    """(v2.12.6: this computer has no pdftocairo) the page's stroked paths, read with zlib alone and written in the form paths() reads"""
    import zlib
    D = open(pdf, 'rb').read(); O = {}
    def stream(b):
        m = re.search(rb'stream\r?\n', b)
        if not m: return b''
        raw = b[m.end():b.rfind(b'endstream')]
        return zlib.decompressobj().decompress(raw) if b'FlateDecode' in b[:m.start()] else raw
    for m in re.finditer(rb'(?<!\d)(\d+) 0 obj(.*?)endobj', D, re.S): O[int(m[1])] = m[2]
    for b in list(O.values()):
        if b'/ObjStm' in b[:300]:
            t = stream(b); n = int(re.search(rb'/N (\d+)', b)[1]); f = int(re.search(rb'/First (\d+)', b)[1]); h = [int(v) for v in t[:f].split()[:2 * n]]
            for k in range(n): O[h[2 * k]] = t[f + h[2 * k + 1]:f + h[2 * k + 3] if k < n - 1 else len(t)]
    refs = lambda b, key: [int(v) for v in re.findall(rb'(\d+) 0 R', (re.search(rb'/' + key + rb'\s*(\[.*?\]|\d+ 0 R)', b, re.S) or [b'', b''])[1])]
    def pages(n):
        for k in refs(O[n], b'Kids'): yield from pages(k) if re.search(rb'/Type\s*/Pages', O[k]) else [k]
    root = next(refs(b, b'Pages')[0] for b in O.values() if re.search(rb'/Type\s*/Catalog', b[:4000]))
    pg = O[list(pages(root))[page - 1]]; box = [float(v) for v in re.search(rb'/MediaBox\s*\[(.*?)\]', pg)[1].split()]
    rot = int((re.search(rb'/Rotate (\d+)', pg) or [0, 0])[1]); W, H = box[2] - box[0], box[3] - box[1]
    base = {0: (1, 0, 0, -1, 0, H), 90: (0, 1, 1, 0, 0, 0), 180: (-1, 0, 0, 1, W, 0), 270: (0, -1, -1, 0, H, W)}[rot]
    mul = lambda a, b: (a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5])
    base = mul((1, 0, 0, 1, -box[0], -box[1]), base); L = ['<svg><defs></defs>']; M, w, col, st, a, d = base, 1.0, (0, 0, 0), [], [], []
    text = re.sub(rb'\((?:\\.|[^\\()])*\)|<[0-9A-Fa-f\s]*>', b' ', b'\n'.join(stream(O[c]) for c in refs(pg, b'Contents')))
    for t in re.findall(rb"/[^\s/\[\]<>]+|[-+.\d]+|[A-Za-z*'\"]+", text):
        if t[0:1] in b'-+.0123456789': a.append(float(t)); continue
        o = t.decode('latin1')
        if o == 'q': st.append((M, w, col))
        elif o == 'Q': M, w, col = st.pop()
        elif o == 'cm': M = mul(a[-6:], M)
        elif o == 'w': w = a[-1]
        elif o == 'RG': col = a[-3:]
        elif o == 'G': col = a[-1:] * 3
        elif o in 'mlc' and len(o) == 1: d.append((o.upper(), a[-6:] if o == 'c' else a[-2:]))
        elif o == 're': x, y, e, f = a[-4:]; d += [('M', (x, y)), ('L', (x + e, y)), ('L', (x + e, y + f)), ('L', (x, y + f)), ('Z', ())]
        elif o == 'h': d.append(('Z', ()))
        elif o in ('S', 's', 'B', 'B*', 'b', 'b*', 'n', 'f', 'f*', 'F'):
            if o not in ('n', 'f', 'f*', 'F') and d:
                if o in 'sb': d.append(('Z', ()))
                L.append('<path fill="none" stroke-width="{:.6g}" stroke="rgb({})" d="{}" transform="matrix({})"/>'.format(w, ','.join(f'{v * 100:g}%' for v in col), ' '.join(k + ' ' + ' '.join(f'{v:.5f}' for v in c) for k, c in d), ','.join(f'{v:.8f}' for v in M)))
            d = []
        a = []
    open(out, 'w', encoding='utf-8').write('\n'.join(L)); return out

def paths(svg_file):
    """yield (stroke_width, stroke_rgb, closed, [pts]) for every stroked path, transformed to page coords"""
    s = open(svg_file, encoding='utf-8').read()
    s = s[s.find('</defs>'):]
    for m in re.finditer(r'<path ([^>]*)/>', s):
        a = m.group(1)
        if 'stroke=' not in a or 'd="' not in a: continue
        d = re.search(r' d="([^"]*)"', a).group(1)
        sw = float(re.search(r'stroke-width="([^"]*)"', a).group(1))
        col = re.search(r'stroke="([^"]*)"', a).group(1)
        t = re.search(r'transform="matrix\(([^)]*)\)"', a)
        M = [float(v) for v in t.group(1).split(',')] if t else [1, 0, 0, 1, 0, 0]
        toks = re.findall(r'[MLCZ]|' + NUM, d)
        sub, cur, i = [], None, 0
        def emit(sub, closed):
            if len(sub) >= 2:
                pts = [(M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]) for x, y in sub]
                return (sw * abs(M[0]), col, closed, pts)
        out = []
        while i < len(toks):
            k = toks[i]
            if k == 'M':
                if sub: r = emit(sub, False); r and out.append(r)
                sub = [(float(toks[i + 1]), float(toks[i + 2]))]; i += 3
            elif k == 'L':
                sub.append((float(toks[i + 1]), float(toks[i + 2]))); i += 3
            elif k == 'C':
                sub.append((float(toks[i + 5]), float(toks[i + 6]))); i += 7
            elif k == 'Z':
                r = emit(sub, True); r and out.append(r); sub = []; i += 1
            else:
                i += 1
        if sub: r = emit(sub, False); r and out.append(r)
        for r in out: yield r

def words(pdf, page):
    """[(x0, y0, x1, y1, text)] page points, y down"""
    out = subprocess.run(['pdftotext', '-f', str(page), '-l', str(page), '-bbox', pdf, '-'], capture_output=True, text=True).stdout
    res = []
    for m in re.finditer(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', out):
        res.append((float(m.group(1)), float(m.group(2)), float(m.group(3)), float(m.group(4)), html.unescape(m.group(5))))
    return res

def rects(ps, tol=0.15):
    """closed (or 4/5-point) axis-aligned rectangles -> (x0,y0,x1,y1, sw)"""
    out = []
    for sw, col, closed, pts in ps:
        q = pts[:-1] if len(pts) == 5 and abs(pts[0][0] - pts[-1][0]) < tol and abs(pts[0][1] - pts[-1][1]) < tol else pts
        if len(q) != 4: continue
        xs = sorted(set(round(p[0] / tol) for p in q)); ys = sorted(set(round(p[1] / tol) for p in q))
        if len(xs) != 2 or len(ys) != 2: continue
        x0, x1 = min(p[0] for p in q), max(p[0] for p in q); y0, y1 = min(p[1] for p in q), max(p[1] for p in q)
        if x1 - x0 < 0.3 or y1 - y0 < 0.3: continue
        out.append((x0, y0, x1, y1, sw))
    return out

def seg_rects(ps, weight, tol=0.25, wtol=0.02):
    """rectangles assembled from separate axis-aligned segments of one line weight -> [(x0,y0,x1,y1)] (deduplicated)"""
    H, V = [], []
    for sw, col, closed, pts in ps:
        if abs(sw - weight) > wtol: continue
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            if abs(ay - by) < tol and abs(ax - bx) > tol: H.append((min(ax, bx), max(ax, bx), (ay + by) / 2))
            elif abs(ax - bx) < tol and abs(ay - by) > tol: V.append((min(ay, by), max(ay, by), (ax + bx) / 2))
    # merge collinear touching segments
    def merge(S):
        S.sort(key=lambda s: (round(s[2] / tol), s[0])); out = []
        for s in S:
            if out and abs(out[-1][2] - s[2]) < tol and s[0] <= out[-1][1] + tol: out[-1] = (out[-1][0], max(out[-1][1], s[1]), out[-1][2])
            else: out.append(s)
        return out
    H, V = merge(H), merge(V)
    from collections import defaultdict
    vx = defaultdict(list)
    for v in V: vx[round(v[2])].append(v)
    def has_v(x, y0, y1):
        for k in (round(x) - 1, round(x), round(x) + 1):
            for a, b, xx in vx.get(k, []):
                if abs(xx - x) < tol and a <= y0 + tol and b >= y1 - tol: return True
        return False
    res = set()
    Hs = sorted(H, key=lambda h: h[2])
    for i, h1 in enumerate(Hs):
        for h2 in Hs[i + 1:]:
            if h2[2] - h1[2] > 400: break
            if h2[2] - h1[2] < tol: continue
            x0 = max(h1[0], h2[0]); x1 = min(h1[1], h2[1])
            # rectangle corners must be segment ends of both horizontals
            for xa in (h1[0], h2[0]):
                for xb in (h1[1], h2[1]):
                    if xb - xa < tol: continue
                    if abs(h1[0] - xa) < tol and abs(h2[0] - xa) < tol and abs(h1[1] - xb) < tol and abs(h2[1] - xb) < tol:
                        if has_v(xa, h1[2], h2[2]) and has_v(xb, h1[2], h2[2]):
                            res.add((round(xa, 2), round(h1[2], 2), round(xb, 2), round(h2[2], 2)))
    return sorted(res)
