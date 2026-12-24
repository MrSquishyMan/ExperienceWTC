"""The browser page's textures (v2.15.2): assets/page/*.webp, what each material looks like without light, as Unreal's True-Color view shows it.
  python tools/materials/page_textures.py
Each picture is the finished colour: the material's own colour (TRUE_BASE) with its texture's light and dark, through trueTone (src/render/plain_colour.ts).
  cmu, rock, fill, filter_stone, ballast   the scans Unreal lays on them (assets/scans, Poly Haven, CC0)
  concrete, primer, steel, deck, slurry    Unreal has the user's own textures there, which may not be handed on: NOTHING of them is here.  Cloudy grain made by
                                           this script (random, seamless) with the same mean colour, contrast and coarseness (measured 2026-12-24)
The block is laid at its true size: the scan is 8 courses by 5 blocks, so 5'-4" x 6'-8" of 8" x 16" block (Unreal lays it 2.0 m square: courses of 9.8"), a joint at
row 0, so the courses start on B6's floor (El 242 is 90 courses under El 302, the model's zero)."""
import os, re, numpy as np
from PIL import Image
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); OUT = os.path.join(ROOT, 'assets', 'page'); os.makedirs(OUT, exist_ok=True)
src = open(os.path.join(ROOT, 'src/render/plain_colour.ts'), encoding='utf-8').read()
cast = [float(v) for v in re.search(r'const CAST: V3 = \[([^\]]+)\]', src)[1].split(',')]
def base(m):
    r = re.search(rf'\b{m}: (CAST|\[[^\]]+\])', src[src.index('TRUE_BASE'):])[1]; return np.array(cast if r == 'CAST' else [float(v) for v in r[1:-1].split(',')])
lin = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
def save(name, ratio, m, q=82):
    c = np.clip(base(m) * ratio, 0, 1); c = 1.8 * c / (1 + .8 * c); f = os.path.join(OUT, name + '.webp')
    Image.fromarray((np.clip(srgb(c), 0, 1) * 255 + .5).astype(np.uint8)).save(f, quality=q, method=6); print(name, c.shape[:2], os.path.getsize(f) // 1024, 'KB')
def scan(name, m, size, prep=lambda a: a):
    a = lin(np.asarray(prep(Image.open(os.path.join(ROOT, f'assets/scans/{name}_a.webp')).convert('RGB')), float) / 255); s = a.shape[0] // size
    a = a.reshape(size, s, size, s, 3).mean((1, 3)); return a / a.mean((0, 1))
def clouds(seed, slope, std, stretch=1.0, n=512, tint=0.0):
    """seamless grain: a random spectrum falling as r^slope (power), `stretch` > 1 drawn out downwards; std: its contrast against the mean"""
    r = np.random.default_rng(seed); fy, fx = np.meshgrid(np.fft.fftfreq(n) * n, np.fft.fftfreq(n) * n, indexing='ij'); k = np.hypot(fx, fy * stretch); k[0, 0] = 1
    g = lambda: np.real(np.fft.ifft2(np.exp(2j * np.pi * r.random((n, n))) * k ** (slope / 2) * (np.hypot(fx, fy) > .5)))
    a = g(); a = 1 + a / a.std() * std; out = np.repeat(np.clip(a, .3, 1.8)[..., None], 3, 2)
    if tint: b = g(); b = b / b.std() * tint; out *= np.stack([1 + b, np.ones_like(b), 1 - b], 2)
    return out / out.mean((0, 1))
save('cmu', scan('cmu', 'cmu', 1024, lambda im: Image.fromarray(np.roll(np.asarray(im), -67, 0))), 'cmu', 78)
# (v2.15.9: painted block: the block's relief at 45%, near white; the paint's own colour is the face's)
r = 1 + .45 * (scan('cmu', 'cmu', 1024, lambda im: Image.fromarray(np.roll(np.asarray(im), -67, 0))).mean(2, keepdims=True).repeat(3, 2) - 1); f = os.path.join(OUT, 'cmu_paint.webp')
Image.fromarray((np.clip(srgb(np.clip(.88 * r, 0, 1)), 0, 1) * 255 + .5).astype(np.uint8)).save(f, quality=72, method=6); print('cmu_paint', os.path.getsize(f) // 1024, 'KB')
for m in ('rock', 'fill', 'filter_stone'): save(m, scan(m, m, 512), m, 78)
save('ballast', scan('filter_stone', 'ballast', 512), 'ballast', 78)
save('concrete', clouds(1, -1.81, .123), 'concrete'); save('primer', clouds(2, -2.04, .064, tint=.03), 'steel_primer')
save('steel', clouds(3, -2.84, .143), 'steel'); save('deck', clouds(4, -2.3, .163, 3.0), 'galv_deck'); save('slurry', clouds(5, -1.81, .123), 'slurry')
# (v2.15.10: sprayed mineral fibre, 3 ft a repeat: lumps of 1/4" to 3/4" with dark between them, soiled in clouds; made here, after the photographs 2MVC-007X and 6MVC-008X)
def fibre(n=1024, seed=6):
    r = np.random.default_rng(seed); fy, fx = np.meshgrid(np.fft.fftfreq(n) * n, np.fft.fftfreq(n) * n, indexing='ij'); k = np.hypot(fx, fy)
    band = lambda k0, s: (lambda a: (a - a.mean()) / a.std())(np.real(np.fft.ifft2(np.exp(2j * np.pi * r.random((n, n))) * np.exp(-((np.log(k + 1e-6) - np.log(k0)) / s) ** 2))))
    def lumps(m):   # one lump to each of m x m cells, somewhere in it: how far out from its middle, against its neighbour's, and its own shade
        px, py, sh = r.random((m, m)), r.random((m, m)), r.random((m, m)); y, x = np.mgrid[0:n, 0:n] * (m / n); x = x + .22 * band(60, .5); y = y + .22 * band(60, .5); cx, cy = np.floor(x).astype(int), np.floor(y).astype(int)
        d1 = np.full((n, n), 9.); d2 = d1.copy(); s = np.zeros((n, n))
        for a in range(-2, 3):
            for b in range(-2, 3):
                i, j = cx + a, cy + b; d = np.hypot(i + px[j % m, i % m] - x, j + py[j % m, i % m] - y); near = d < d1
                d2 = np.where(near, d1, np.minimum(d2, d)); s = np.where(near, sh[j % m, i % m], s); d1 = np.minimum(d, d1)
        return np.clip((d2 - d1) / .55, 0, 1) ** .6, s
    e, s = lumps(80); f, q = lumps(170); a = (.45 + .55 * e) * (.72 + .56 * s) * (.80 + .2 * f + .15 * (q - .5)) * (1 + .11 * band(5, .6)); a /= a.mean(); w = .012 * band(4, .6)
    out = np.stack([a * (1 + w), a, a * (1 - w)], 2); return out / out.mean((0, 1))
save('sfrm', fibre(), 'sfrm', 74)
