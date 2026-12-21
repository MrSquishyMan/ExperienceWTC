"""Joint views with a real depth buffer (v2.5.11, for the B3 review: the user, "put eyes on each and every single beam, connection,
and concrete section"): the faces from tools/plans/joint_dump.ts (or region_dump.ts) rasterised triangle by triangle into a z-buffer,
perspective camera, flat shading, each member its own colour, edges darkened, labels for the members in view.
usage: python3 tools/plans/joint_render.py /tmp/joints.json OUTDIR [views]     views: a JSON list of [elevation, azimuth] in degrees
       (azimuth 0 = looking north (-z), 90 = looking west (-x)); default four: from the NE, NW, SW above and from below.
       ARCH=1 draws the concrete too (see-through tint is not possible with a z-buffer: concrete is drawn solid, steel shown by HIDE)."""
import json, os, sys, math, colorsys
import numpy as np, cv2

W, H = 900, 700
def basis(el, az):
    """camera axes: forward f (where it looks), right r, up u; el > 0 looks down"""
    e, a = math.radians(el), math.radians(az)
    f = np.array([-math.sin(a) * math.cos(e), -math.sin(e), -math.cos(a) * math.cos(e)])
    r = np.cross(f, [0, 1, 0]); r = r / (np.linalg.norm(r) + 1e-12)
    u = np.cross(r, f)
    return f, r, u

def color_of(tag, pal):
    p = tag.split(':')
    if tag.startswith('col:'): return (165, 111, 74)
    if 'bolt' in tag: return (30, 30, 30)
    if tag.startswith('arch:'): return (199, 205, 210) if 'casing' in tag else (215, 220, 224)
    if len(p) > 2 and p[2] == 'conn': return (61, 163, 232)
    key = p[3] if len(p) > 3 else tag
    if key not in pal:
        h = (len(pal) * 0.161) % 1
        r_, g_, b_ = colorsys.hsv_to_rgb(h, 0.5, 0.92); pal[key] = (int(b_ * 255), int(g_ * 255), int(r_ * 255))
    return pal[key]

def crop(P, lo, hi):
    """the face P inside the box lo..hi, cut on the box's planes (v2.8.8: its corners were moved onto the box, which turned a long skewed web out of its plane)"""
    if (P >= lo).all() and (P <= hi).all(): return P
    for k in range(3):
        for s, v in ((1, lo[k]), (-1, hi[k])):
            q = []
            for i in range(len(P)):
                a, b = P[i], P[(i + 1) % len(P)]; da, db = s * (a[k] - v), s * (b[k] - v)
                if da >= 0: q.append(a)
                if (da < 0) != (db < 0): q.append(a + (b - a) * (da / (da - db)))
            P = np.array(q)
            if len(P) < 3: return P
    return P
def render(items, c, R, el, az, pal, labels=True):
    f, r, u = basis(el, az)
    dist = R * 5.0
    eye = np.array(c) - f * dist
    foc = W * 0.9 / (2 * math.tan(math.radians(14)))
    img = np.full((H, W, 3), 250, np.uint8); zb = np.full((H, W), np.inf)
    L = np.array([0.35, 0.85, 0.4]); L = L / np.linalg.norm(L)
    lab = {}
    lo, hi = np.array(c) - R, np.array(c) + R
    for it in items:
        base = np.array(color_of(it['tag'], pal), float)
        for poly in it['polys']:
            P = np.array(poly, float)
            if len(P) < 3: continue
            if (P.max(0) < lo).any() or (P.min(0) > hi).any(): continue
            P = crop(P, lo, hi)
            if len(P) < 3: continue
            n = np.cross(P[1:-1] - P[0], P[2:] - P[0]).sum(0); nl = np.linalg.norm(n)          # (over the whole outline: a cut face may begin with a doubled point)
            if nl < 1e-12: continue
            n /= nl
            shade = 0.45 + 0.55 * abs(float(n @ L))
            col = np.clip(base * shade, 0, 255)
            V = P - eye; zc = V @ f
            if (zc < 0.05).any(): continue
            sx = W / 2 + foc * (V @ r) / zc; sy = H / 2 - foc * (V @ u) / zc
            for k in range(1, len(P) - 1):
                tri = [(sx[0], sy[0], zc[0]), (sx[k], sy[k], zc[k]), (sx[k + 1], sy[k + 1], zc[k + 1])]
                xs = [t[0] for t in tri]; ys = [t[1] for t in tri]
                x0, x1 = max(int(min(xs)), 0), min(int(max(xs)) + 1, W - 1); y0, y1 = max(int(min(ys)), 0), min(int(max(ys)) + 1, H - 1)
                if x0 > x1 or y0 > y1: continue
                (ax_, ay_, az_), (bx_, by_, bz_), (cx_, cy_, cz_) = tri
                den = (by_ - cy_) * (ax_ - cx_) + (cx_ - bx_) * (ay_ - cy_)
                if abs(den) < 1e-9: continue
                gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
                w0 = ((by_ - cy_) * (gx - cx_) + (cx_ - bx_) * (gy - cy_)) / den
                w1 = ((cy_ - ay_) * (gx - cx_) + (ax_ - cx_) * (gy - cy_)) / den
                w2 = 1 - w0 - w1
                ins = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6)
                if not ins.any(): continue
                iz = w0 / az_ + w1 / bz_ + w2 / cz_          # perspective-correct depth
                d = 1 / iz
                sub = zb[y0:y1 + 1, x0:x1 + 1]
                win = ins & (d < sub - 1e-4)
                sub[win] = d[win]
                img[y0:y1 + 1, x0:x1 + 1][win] = col.astype(np.uint8)
            if labels and it['tag'].startswith('str:') and ':beam:' in it['tag']:
                key = it['tag'].split(':')[3]
                ctr = P.mean(0); V = ctr - eye; zc_ = V @ f
                if zc_ > 0.05: lab.setdefault(key, []).append((W / 2 + foc * (V @ r) / zc_, H / 2 - foc * (V @ u) / zc_, zc_))
    # edges: depth discontinuities darkened
    dz = np.where(np.isinf(zb), 1e9, zb)
    e = (np.abs(np.diff(dz, axis=0, prepend=dz[:1])) > 0.08 * R) | (np.abs(np.diff(dz, axis=1, prepend=dz[:, :1])) > 0.08 * R)
    img[e] = (img[e] * 0.35).astype(np.uint8)
    for k, pts in lab.items():
        # a label at the visible point of the member nearest the middle
        pts = [p for p in pts if 0 <= p[0] < W and 0 <= p[1] < H and abs(zb[int(p[1]), int(p[0])] - p[2]) < 0.3]
        if not pts: continue
        p = min(pts, key=lambda q: (q[0] - W / 2) ** 2 + (q[1] - H / 2) ** 2)
        cv2.putText(img, k, (int(p[0]) - 14, int(p[1])), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 3)
        cv2.putText(img, k, (int(p[0]) - 14, int(p[1])), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 0), 1)
    return img

if __name__ == '__main__':
    J = json.load(open(sys.argv[1])); OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
    views = json.loads(sys.argv[3]) if len(sys.argv) > 3 else [[30, -135], [30, 135], [30, 45], [-30, -135]]
    arch = os.environ.get('ARCH') == '1'; hide = os.environ.get('HIDE', '')
    for nm, J1 in J.items():
        items = [it for it in J1['items'] if not it['tag'].startswith(('slurry', 'terrain', 'ground')) and (arch or not it['tag'].startswith('arch'))
                 and not (hide and any(h in it['tag'] for h in hide.split(',')))]
        cx, cy, cz = J1['c']; R = J1['r']; pal = {}
        tiles = []
        for el, az in views:
            im = render(items, (cx, cy, cz), R, el, az, pal)
            cv2.putText(im, f'{nm}  el {el} az {az}', (10, 24), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
            tiles.append(im)
        rows = [np.hstack(tiles[i:i + 2]) if i + 1 < len(tiles) else np.hstack([tiles[i], np.full_like(tiles[i], 250)]) for i in range(0, len(tiles), 2)]
        cv2.imwrite(os.path.join(OUT, f'{nm}.png'), np.vstack(rows))
        print(nm, len(items))
