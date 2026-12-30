"""v2.20.16: the figure's skin, eyes and hair (tools/figure/dress.py: its clothes).  The skin is painted here from its shape: a tone, its reds (cheeks, nose, ears, lips: where, the engine's own masks say), a shaved beard's
shadow, brows and hair roots stroke by stroke; the hair is some thousands of small strips with strands on them, laid from the crown outward as hair grows, short.
"""
import os
import numpy as np, cv2
from PIL import Image
from scipy.spatial import cKDTree
from dress import D, load, normals, weld, keep, give, ramp, BONES, NECK
rng = np.random.default_rng(7); N = 2048
def tex(n, size=N): return cv2.resize(np.asarray(Image.open(os.path.join(D, 'tex', n + '.png')).convert('RGBA')).astype(np.float32) / 255, (size, size), interpolation=cv2.INTER_AREA)
def noise(size, cell, seed):
    r = np.random.default_rng(seed); k = max(2, size // cell); return cv2.resize(r.normal(0, 1, (k, k)).astype(np.float32), (size, size), interpolation=cv2.INTER_CUBIC)
def srgb(c): c = np.asarray(c, float); return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - 0.055)
def where(P, T, U, size=1024):
    """for each point of the texture, its place on the man (the triangles drawn into the texture)"""
    out = np.zeros((size, size, 3), np.float32); got = np.zeros((size, size), bool); uv = U * size - 0.5; a, b, c = uv[:, 0], uv[:, 1], uv[:, 2]; lo = np.floor(uv.min(1)).astype(int); hi = np.ceil(uv.max(1)).astype(int); A = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
    for i in np.nonzero(np.abs(A) > 1e-9)[0]:
        x0, y0 = np.maximum(lo[i], 0); x1, y1 = np.minimum(hi[i], size - 1)
        if x1 < x0 or y1 < y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); w1 = ((X - a[i, 0]) * (c[i, 1] - a[i, 1]) - (Y - a[i, 1]) * (c[i, 0] - a[i, 0])) / A[i]; w2 = ((b[i, 0] - a[i, 0]) * (Y - a[i, 1]) - (b[i, 1] - a[i, 1]) * (X - a[i, 0])) / A[i]; on = (w1 >= -0.08) & (w2 >= -0.08) & (w1 + w2 <= 1.08)
        if on.any(): p = P[T[i]]; out[Y[on], X[on]] = p[0] * (1 - w1[on] - w2[on])[:, None] + p[1] * w1[on][:, None] + p[2] * w2[on][:, None]; got[Y[on], X[on]] = True
    return out, got

TONE = np.array([0.790, 0.595, 0.490]); HAIR = np.array([0.150, 0.105, 0.078])      # (as they look on a screen; a man of ordinary light skin and dark brown hair: ASSUMED)
def face(lm):
    H, HT, HU, HM, HW, B = load('MH_Head'); on = HM == 0; pos, got = where(H, HT[on], HU[on]); pos = cv2.resize(pos, (N, N), interpolation=cv2.INTER_LINEAR); x, y, z = pos[..., 0], pos[..., 1], pos[..., 2]
    a1, a2, sc, br = tex('T_SkinAccentRegions_001'), tex('T_SkinAccentRegions_002'), tex('T_region_face_A.1001'), tex('T_region_face_G.1001'); blur = lambda m, s: cv2.GaussianBlur(m, (0, 0), s)
    C = np.ones((N, N, 3), np.float32) * TONE; mot = 0.45 * noise(N, 150, 1) + 0.35 * noise(N, 60, 2) + 0.2 * noise(N, 22, 3); fine = noise(N, 5, 4) * 0.6 + noise(N, 3, 5) * 0.4; C *= 1 + 0.022 * mot[..., None]; C += (0.012 * noise(N, 90, 6))[..., None] * [1, -0.7, -0.7]; C *= 1 + 0.012 * fine[..., None]
    mix = lambda C, m, c: C * (1 - m[..., None]) + np.asarray(c) * m[..., None]; red = np.clip(blur(a1[..., 0], 10) * 0.42 + blur(a2[..., 2], 8) * 0.38 + blur(a1[..., 2], 6) * 0.45, 0, 1); C = C * (1 - red[..., None] * [0.02, 0.17, 0.17]); C = C * (1 - blur(a2[..., 1], 5)[..., None] * [0.12, 0.17, 0.15])
    under = np.exp(-(((np.abs(x) - 3.0) / 1.5) ** 2 + ((z - (lm[27][2] - 1.0)) / 0.7) ** 2)) * (y > 8); C *= 1 - under[..., None] * [0.09, 0.11, 0.08]      # (under the eyes)
    # a beard shaved this morning: jaw, chin, lip
    zc, ym = lm[30][2], y; jaw = ramp(zc + 4.2 - z, 0, 3.0) * ramp(z, zc - 6.5, zc - 2.5) * ramp(y, 1.0, 5.0); lip = np.exp(-(((z - lm[5][2] - 0.75) / 0.75) ** 2)) * ramp(4.2 - np.abs(x), 0, 1.4) * (y > 9); beard = np.clip(np.maximum(jaw, lip) * 0.9, 0, 1) * (1 - blur(a2[..., 0], 3)); beard = blur(beard.astype(np.float32), 8); dots = np.clip((noise(N, 2, 11) - 0.55) * 1.4, 0, 1); C = C * (1 - beard[..., None] * [0.15, 0.11, 0.075]) * (1 - (beard * dots)[..., None] * 0.22)
    lips = blur(a2[..., 0], 2.2); C = mix(C, lips * 0.72, np.array([0.66, 0.385, 0.355]) * 1.0); C *= 1 - (lips * np.clip(noise(N, 4, 12), 0, 1) * 0.05)[..., None]
    for _ in range(90):      # freckles and moles, few and faint
        u, v = rng.integers(200, N - 200, 2); r = rng.uniform(1.2, 2.6); s = rng.uniform(0.04, 0.16); cv2.circle(C, (int(u), int(v)), int(np.ceil(r)), (np.array(C[v, u]) * (1 - s * np.array([.8, 1, 1.05]))).tolist(), -1, cv2.LINE_AA)
    # hair roots and brows, stroke by stroke (the direction from the crown, in the texture)
    roots = blur(sc[..., 0], 5) * ramp(z, lm[1][2] - 1.0, lm[1][2] + 4.5); roots = np.where(np.abs(x) > 0, roots, 0); C = mix(C, np.clip(roots, 0, 1) * 0.80, HAIR * 1.25); S = np.zeros((N, N), np.float32); ys, xs = np.nonzero(sc[..., 0] > 0.12); pick = rng.integers(0, len(ys), 52000); gx, gy = cv2.Sobel(z, cv2.CV_32F, 1, 0, ksize=7), cv2.Sobel(z, cv2.CV_32F, 0, 1, ksize=7)
    for k in pick: u, v = xs[k], ys[k]; g = np.array([gx[v, u], gy[v, u]]); l = np.hypot(*g); g = -g / l if l > 1e-6 else np.array([0, 1.0]); L = rng.uniform(5, 13); a = rng.normal(0, 0.25); d = np.array([g[0] * np.cos(a) - g[1] * np.sin(a), g[0] * np.sin(a) + g[1] * np.cos(a)]) * L; cv2.line(S, (int(u * 8), int(v * 8)), (int((u + d[0]) * 8), int((v + d[1]) * 8)), float(rng.uniform(0.35, 0.95)), 1, cv2.LINE_AA, 3)
    C = mix(C, np.clip(S, 0, 1) * np.clip(roots * 1.5, 0, 1) * 0.75, HAIR * 0.8)
    b = blur(br[..., 1], 3); Q = np.zeros((N, N), np.float32); ys, xs = np.nonzero(b > 0.22); xm = N / 2
    for k in rng.integers(0, len(ys), 2600): u, v = xs[k], ys[k]; s = np.sign(u - xm); f = np.clip((abs(u - xm) - 60) / 330, 0, 1); a = np.radians(68 - 78 * f + rng.normal(0, 10)); L = rng.uniform(11, 22) * (1.15 - 0.35 * f); d = np.array([np.cos(a) * s, -np.sin(a)]) * L; cv2.line(Q, (int(u * 8), int(v * 8)), (int((u + d[0]) * 8), int((v + d[1]) * 8)), float(rng.uniform(0.35, 0.9) * min(1, b[v, u] * 1.6)), 1, cv2.LINE_AA, 3)
    C = mix(C, blur(b, 6) * 0.30, HAIR * 1.6); C = mix(C, np.clip(blur(Q, 0.6) * 1.15, 0, 1) * 0.85, HAIR * 1.05)
    ao = np.asarray(Image.open(os.path.join(D, 'tex', 'T_MH_BentNormal_AO.png')).convert('RGBA').resize((N, N))).astype(np.float32)[..., 3] / 255; C *= (0.55 + 0.45 * np.clip(ao * 1.05, 0, 1))[..., None] ** 0.8
    Rg = 0.52 - 0.10 * blur(a2[..., 2], 20) + 0.05 * fine - 0.12 * lips + 0.18 * np.clip(roots, 0, 1); Image.fromarray((np.clip(C, 0, 1) * 255).astype(np.uint8)).save(os.path.join(D, 'T_FigureFace.png')); Image.fromarray((np.clip(Rg, 0, 1) * 255).astype(np.uint8)).save(os.path.join(D, 'T_FigureFaceRough.png'))

def hands():
    """the hands' skin (u 1 to 2 of the body's texture)"""
    P, T, U, M, W, B = load('MH_Body'); pos, got = where(P, T, U - [1, 0]); C = np.ones((1024, 1024, 3), np.float32) * TONE * [1.0, 0.985, 0.98]; C *= 1 + (0.02 * noise(1024, 60, 21) + 0.012 * noise(1024, 6, 22))[..., None]; tip = [np.array(B[f'{f}_03_{s}'][:3]) for s in 'lr' for f in ('index', 'middle', 'ring', 'pinky', 'thumb')]; kn = [np.array(B[f'{f}_0{k}_{s}'][:3]) for s in 'lr' for f in ('index', 'middle', 'ring', 'pinky') for k in (1, 2)]
    d1 = cKDTree(tip).query(pos.reshape(-1, 3))[0].reshape(1024, 1024); d2 = cKDTree(kn).query(pos.reshape(-1, 3))[0].reshape(1024, 1024); r = np.exp(-(d1 / 1.7) ** 2) * 0.8 + np.exp(-(d2 / 1.1) ** 2) * 0.75; C *= 1 - r[..., None] * [0.02, 0.13, 0.13]; Image.fromarray((np.clip(C, 0, 1) * 255).astype(np.uint8)).save(os.path.join(D, 'T_FigureHands.png'))

def eye():
    n = 1024; sc = cv2.resize(np.asarray(Image.open(os.path.join(D, 'tex', 'T_EyeSclera_D.png')).convert('RGB')).astype(np.float32) / 255, (n, n)); ir = np.asarray(Image.open(os.path.join(D, 'tex', 'T_Iris001_01_D.png')).convert('RGB').resize((n, n))).astype(np.float32) / 255; yy, xx = np.mgrid[0:n, 0:n]; r = np.hypot(xx - n / 2, yy - n / 2) / n; R = 0.132; C = sc * [0.98, 0.95, 0.93]; C = C * (1 - 0.35 * ramp(r, 0.2, 0.36))[..., None]
    k = 0.46 / R; u = np.clip((xx - n / 2) * k * 1.0 + n / 2, 0, n - 1).astype(np.float32); v = np.clip((yy - n / 2) * k + n / 2, 0, n - 1).astype(np.float32); I = cv2.remap(ir, u, v, cv2.INTER_LINEAR); I = np.clip(I ** 0.85 * [1.35, 1.2, 1.05], 0, 1); I *= (1 - 0.72 * ramp(r, R * 0.80, R * 1.0))[..., None]; I = np.where((r < R * 0.33)[..., None], 0.008, I); w = 1 - ramp(r, R * 0.96, R * 1.06); C = C * (1 - w[..., None]) + I * w[..., None]; Image.fromarray((np.clip(C, 0, 1) * 255).astype(np.uint8)).save(os.path.join(D, 'T_FigureEye.png'))

def strands():
    """the strips' picture: eight kinds side by side, roots at the top; red how light a strand is, alpha whether there is one"""
    w, h, s = 1024, 512, 2; A = np.zeros((h * s, w * s), np.float32); L = np.zeros_like(A)
    for k in range(8):
        x0, W = k * w * s / 8, w * s / 8; n = 30 if k < 4 else 17
        for j in range(n):
            u = x0 + W * (0.08 + 0.84 * (j + rng.uniform(0, 1)) / n); end = h * s * rng.uniform(0.62, 0.99) * (1 if k < 4 else 0.97); bend = rng.normal(0, W * 0.05); to = x0 + W * 0.5 + (u - x0 - W * 0.5) * rng.uniform(0.75, 1.0) + bend; t = np.linspace(0, 1, 24); X = u + (to - u) * t ** 1.6 + np.sin(t * 5 + rng.uniform(0, 6)) * W * 0.008; Y = t * end; l = float(np.clip(rng.normal(0.52, 0.16), 0.12, 0.98))
            for a in range(23): th = max(1, int(round((3.4 if a < 14 else 3.4 - 0.27 * (a - 14)) * s / 2))); p, q = (int(X[a]), int(Y[a])), (int(X[a + 1]), int(Y[a + 1])); cv2.line(A, p, q, 1.0, th, cv2.LINE_AA); cv2.line(L, p, q, l, th, cv2.LINE_AA)
    m = cv2.dilate(L, np.ones((9, 9))); L = np.where(A > 0.5, L, m); A, L = (cv2.resize(q, (w, h), interpolation=cv2.INTER_AREA) for q in (A, L)); Image.fromarray((np.clip(np.stack([L, L, L, A], -1), 0, 1) * 255).astype(np.uint8), 'RGBA').save(os.path.join(D, 'T_FigureHair.png'))

def hair(man, lm, B, count=3400):
    """the strips themselves: points, triangles, their place in the picture, normals"""
    H, HT, HU, HM, HW, _ = load('MH_Head'); on = HM == 0; T, U = HT[on], HU[on]; m = tex('T_region_face_A.1001', 1024)[..., 0]; c = U.mean(1); w = m[np.clip((c[:, 1] * 1024).astype(int), 0, 1023), np.clip((c[:, 0] * 1024).astype(int), 0, 1023)]; mid = H[T].mean(1); area = np.linalg.norm(np.cross(H[T[:, 1]] - H[T[:, 0]], H[T[:, 2]] - H[T[:, 0]]), axis=1); nape = lm[13][2] - 12.5; ok = (w > 0.35) & (mid[:, 2] > nape + 2.5); p = area * ok; p /= p.sum(); i = rng.choice(len(T), count, p=p); r = np.sort(rng.random((count, 2)), 1); O = H[T[i, 0]] * r[:, :1] + H[T[i, 1]] * (r[:, 1:] - r[:, :1]) + H[T[i, 2]] * (1 - r[:, 1:])
    k = np.unique(T); rr = weld(H); Hn = normals(H, rr[T])[rr]; tree = cKDTree(H[k]); Nn = Hn[k]; Hn = Nn if (Nn * (H[k] - [0, 1, 168])).sum() > 0 else -Nn; crown = np.array([1.2, -5.5, 177.0]) * [1, 1, 0] + [0, 0, lm[60][2] - 1.3]; top = lm[60][2]; V, F, UV, NN = [], [], [], []
    order = np.argsort(O[:, 2]); O = O[order]
    for j, o in enumerate(O):
        hgt = ramp(o[2], top - 11.5, top - 3.5); fr = ramp(o[1], -2, 8); d = o - crown; d = d * [1, 1, 1]; d[1] += 3.0 * hgt * fr; d[0] += 2.6 * hgt * fr; d[2] -= 2.0 * (1 - hgt); L = (0.75 + 0.55 * ramp(o[2], nape + 2, nape + 8) + 2.8 * hgt + 0.5 * hgt * fr) * rng.uniform(0.75, 1.15); lift = (0.16 + 0.62 * hgt) * rng.uniform(0.35, 1.1); W = rng.uniform(0.5, 0.85) * (0.75 + 0.35 * hgt); q = o.copy(); kind = rng.integers(0, 4) if rng.random() < 0.6 else rng.integers(4, 8); seg = 4; row = []; tw = rng.normal(0, 0.22)
        for a in range(seg + 1):
            n = Hn[tree.query(q)[1]]; e = d - (d @ n) * n; e /= np.linalg.norm(e) + 1e-9; s = np.cross(n, e); e = e * np.cos(tw) + s * np.sin(tw); s = np.cross(n, e); t = a / seg; base = H[k][tree.query(q)[1]]; q = q - ((q - base) @ n) * n; pt = q + n * (0.02 + lift * np.sin(min(1, t * 1.25) * np.pi / 2) * (1 - 0.35 * t * t)); row.append(len(V)); ww = W * (1 - 0.35 * t); V += [pt - s * ww / 2, pt + s * ww / 2]; UV += [((kind + 0.03) / 8, t * 0.98 + 0.01), ((kind + 0.97) / 8, t * 0.98 + 0.01)]; NN += [n * 0.9 - s * 0.35 + e * 0.15, n * 0.9 + s * 0.35 + e * 0.15]; q = q + e * L / seg
        for a in range(seg): b = row[a]; F += [(b, b + 1, b + 2), (b + 1, b + 3, b + 2)]
    V, F, UV, NN = map(np.array, (V, F, UV, NN)); NN = NN / np.linalg.norm(NN, axis=1, keepdims=True); W = np.zeros((len(V), len(BONES))); W[:, BONES.index('head')] = 1; return V, F, UV[F], NN, W

def weave():
    """a fine twill, 4 cm of it: its threads as a normal map"""
    n = 512; y, x = np.mgrid[0:n, 0:n] / n; k = 44; a = np.sin(2 * np.pi * (x * k + y * k)) * 0.6 + np.sin(2 * np.pi * x * k * 2) * 0.2 + np.sin(2 * np.pi * y * k * 2) * 0.2; a = a + 0.25 * cv2.resize(np.random.default_rng(3).normal(0, 1, (64, 64)).astype(np.float32), (n, n), interpolation=cv2.INTER_CUBIC); gx, gy = (np.roll(a, -1, 1) - np.roll(a, 1, 1)) * 0.35, (np.roll(a, -1, 0) - np.roll(a, 1, 0)) * 0.35; N_ = np.stack([-gx, -gy, np.ones_like(gx)], -1); N_ /= np.linalg.norm(N_, axis=-1, keepdims=True); Image.fromarray(((N_ * 0.5 + 0.5) * 255).astype(np.uint8)).save(os.path.join(D, 'T_FigureWeave.png'))
