"""Scans made for Unreal out of what may be handed on (v2.15.15): assets/scans/<id>_{a,n,d}.webp, laid out as the others there (rows upwards; build_site.py reads them so).
  python tools/materials/unreal_scans.py            (python tools/materials/unreal_scans.py glazed: the glazed block, the vinyl and the acoustic tile alone)
  cmu_plain   the block wall's relief as plain block has it: flat faces, joints struck 1/8" back, a little grain.  (The scan's own relief is split-face block's, rough as rock: the
              towers' was plain, the user's photographs.)  Normals and roughness; the colour stays the scan's
  cmu_paint   the same wall under paint: the colour near white with the block's light and dark at 45% (as assets/page/cmu_paint.webp; the paint's own colour is the material's tint),
              the grain half filled, a semi-gloss sheen
  cmu_glazed  (v2.20.2) glazed face block, B4's corridor (A-A-10 note 8): the same wall, each face smooth and nearly flat under its fired glaze (a wave of a few thousandths, no grain), its edge eased into the
              joint, the joints struck and grey; near white, the glaze's colour is the material's tint; also the page's (assets/page/cmu_glazed.webp).  Its make: ASSUMED, no sheet gives it
  checker     (v2.20.7: python tools/materials/unreal_scans.py checker) checkered floor plate: the condensate trenches' covers
  sfrm        the sprayed mineral fibre: the page's (assets/page/sfrm.webp, made by page_textures.py), v2.15.17: lumpy, 5/8" deep
Both walls are 5 blocks by 8 courses a repeat, 80" x 64" (tools/unreal/export.ts lays them so, a course joint on the model's zero)."""
import os, sys, numpy as np
from PIL import Image
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); D = os.path.join(ROOT, 'assets', 'scans'); N = 1024
lin = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
load = lambda p: np.asarray(Image.open(os.path.join(ROOT, p)).convert('RGB'), float) / 255
def blur(a, s):
    f = np.fft.fftfreq(N); g = np.exp(-2 * (np.pi * s) ** 2 * (f[:, None] ** 2 + f[None] ** 2)); return np.real(np.fft.ifft2(np.fft.fft2(a) * g))
def save(name, kind, a, q=90):
    f = os.path.join(D, f'{name}_{kind}.webp'); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(f, quality=q, method=6); print(name, kind, os.path.getsize(f) // 1024, 'KB', a.reshape(-1, 3).mean(0).round(3))
def normal(h, px, py):
    """h: the height in inches; px, py: a pixel's size in inches along and up; Unreal's own (green down the picture's rows)"""
    x = -(np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * px); y = -(np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * py); n = np.stack([x, y, np.ones_like(h)], 2); return n / np.linalg.norm(n, axis=2, keepdims=True) * .5 + .5

if sys.argv[1:] == ['checker']:
    # v2.20.7 (the user: "metal floors (like the trench covers for B6) should be diamond plated right?"; A-AB-238 detail N: "checkered stl. pl."): rolled checkered floor plate, 12" a repeat: lugs 1 3/16" x 3/8", 1/16" high,
    # 1 1/2" on centres, every one across its neighbours (the pattern of the mills' "diamond" plate; its size ASSUMED); mill steel, the lugs' tops worn bright, dirt round their feet
    P, L, W, H = N // 8, 1.19 / 2, .375 / 2, .0625; y, x = np.mgrid[0:N, 0:N]; gx, gy = np.floor(x / P), np.floor(y / P); u, v = ((x % P) - P / 2 + .5) * 12 / N, ((y % P) - P / 2 + .5) * 12 / N
    s = np.where((gx + gy) % 2 == 0, 1, -1); a, b = (u + s * v) / 2 ** .5, (v - s * u) / 2 ** .5; edge = W * np.sqrt(np.clip(1 - (a / L) ** 2, 0, 1)); d = np.clip((edge - np.abs(b)) / .055, 0, 1); d = d * d * (3 - 2 * d)
    r = np.random.default_rng(71); nz = lambda q: (lambda k: k / k.std())(blur(r.standard_normal((N, N)), q)); g1, g2, g3 = nz(1.1), nz(14), nz(60); h = blur(H * d, .8) + .0009 * g1
    foot = np.clip(blur(d, 9) * 1.6 - d * 2, 0, 1); c = .165 * (1 + .05 * g1 + .06 * np.clip(g2, -2, 2) + .05 * np.clip(g3, -2, 2)) * (1 - .32 * foot) + .13 * blur(d, 1.2) ** 3 * np.clip(1 + .25 * g2, .4, 1.6)
    save('checker', 'a', srgb(c[..., None] * np.array([1, 1.005, 1.02])), 88); save('checker', 'n', normal(h, 12 / N, 12 / N), 92); save('checker', 'd', np.stack([1 - .35 * foot, np.clip(.52 + .1 * foot + .04 * np.clip(g2, -2, 2) - .16 * d, 0, 1), np.zeros((N, N))], 2), 90); sys.exit()
if sys.argv[1:] == ['tile']:
    # v2.21.2: the toilets' ceramic tile (B3's, ASSUMED: no sheet has the rooms): on the walls glazed 4 1/4" tile, 1/16" joints, 8 a repeat of 34 1/2"; on the floors unglazed 2" mosaic, 1/8" joints, 12 a repeat of 25 1/2"
    r = np.random.default_rng(91); nz = lambda q: (lambda k: k / k.std())(blur(r.standard_normal((N, N)), q))
    def tiles(k, size, joint, ease):
        """how far each pixel is a tile's face (1) or the joint (0), its height's round edge, a number for each tile"""
        c = N / k; t = np.arange(N) % c; d = np.minimum(t, c - t) * size / N; m = np.minimum(d[:, None], d[None]) - joint / 2; i = (np.arange(N) // c).astype(int); return np.clip(m / (34.5 / N * 1.2) + .5, 0, 1), np.clip(m / ease, 0, 1), r.normal(0, 1, (k, k))[i[:, None], i[None]]
    for name, k, size, jt, ease, base, vary, grout, ro, deep in (('wall_tile', 8, 34.5, .0625, .10, (.70, .685, .63), .012, .42, .10, .03), ('floor_tile', 12, 25.5, .125, .06, (.21, .21, .205), .07, .16, .50, .045)):
        f, e, each = tiles(k, size, jt, ease); g1, g2 = nz(.8), nz(40); face = np.array(base) * (1 + vary * each + (.004 if name == 'wall_tile' else .05) * np.clip(g1, -2, 2))[..., None]
        a = face * f[..., None] + grout * (1 + .06 * np.clip(g2, -2, 2) + .05 * g1)[..., None] * np.array([1, .98, .94]) * (1 - f[..., None]); save(name, 'a', srgb(np.clip(a, 0, 1)), 98)
        tilt = .0015 * each * np.sin(np.arange(N) * 2 * np.pi * k / N)[None]; save(name, 'n', normal(blur(deep * (1 - (1 - e) ** 2) + tilt + .0006 * nz(18), .7), size / N, size / N), 92); save(name, 'd', np.stack([.75 + .25 * f, ro * f + .85 * (1 - f) + .02 * np.clip(g2, -2, 2), np.zeros((N, N))], 2), 92)
    sys.exit()
if sys.argv[1:] == ['brick']:
    # v2.23.1: the loading platform's face brick (A-A-4 rev 19, A-AB-238 A - D): modular brick 7 5/8" x 2 1/4" in running bond, 3/8" joints, three courses to the block's 8"; 8 bricks by 24 courses a repeat of 64".  Colour and make: on no sheet, ASSUMED red-brown
    r = np.random.default_rng(23); nz = lambda q: (lambda k: k / k.std())(blur(r.standard_normal((N, N)), q)); S = 64 / N; y, x = np.mgrid[0:N, 0:N] * S; row = (y // (8 / 3)).astype(int); u = x + 4 * (row % 2); col = (u // 8).astype(int) % 8
    dx, dy = u % 8, y % (8 / 3); dx, dy = np.minimum(dx, 8 - dx), np.minimum(dy, 8 / 3 - dy); m = np.minimum(dx, dy) - .1875 + .02 * nz(3); f = np.clip(m / .09 + .5, 0, 1); e = np.clip(m / .12, 0, 1)
    each, hue = r.normal(0, 1, (24, 8))[row, col], r.normal(0, 1, (24, 8))[row, col]; g1, g2 = nz(.8), nz(9); face = np.array([.205, .082, .052]) * (1 + .13 * np.clip(each, -2, 2) + .07 * np.clip(g1, -2, 2) + .05 * np.clip(g2, -2, 2))[..., None] * (1 + np.stack([0 * hue, .10 * hue, .14 * hue], 2))
    a = face * f[..., None] + .30 * (1 + .06 * g1 + .05 * g2)[..., None] * np.array([1, .96, .89]) * (1 - f[..., None]); save('brick', 'a', srgb(np.clip(a, 0, 1)), 88); save('brick', 'n', normal(blur(.16 * (1 - (1 - e) ** 2) + .006 * g1 + .01 * nz(4), .7), S, S), 90)
    save('brick', 'd', np.stack([.6 + .4 * f, .86 + .05 * np.clip(g1, -2, 2) * f, np.zeros((N, N))], 2), 90); print('brick, mean linear', a.reshape(-1, 3).mean(0).round(3)); sys.exit()
lum = lin(load('assets/scans/cmu_a.webp')).mean(2); lum /= lum.mean()
# the joints, where the scan has them: its courses every 128 rows from row 67, its upright joints found course by course along the scan's own dark lines
dark = blur(lum, 2.5) - blur(lum, 25); R0 = 67
joint = np.zeros((N, N)); rows = np.arange(N); half = lambda d, w: np.clip(1.5 - np.abs(d) / w, 0, 1)
for c in range(8):
    y0 = R0 + 128 * c; joint = np.maximum(joint, half((rows - y0 + N / 2) % N - N / 2, 3.0)[:, None])
    band = np.array([(y0 + k) % N for k in range(16, 112)]); prof = dark[band].mean(0); comb = [sum(prof[int(round(s + k * N / 5)) % N] for k in range(5)) for s in range(205)]; s = int(np.argmin(comb))
    u = np.min([np.abs((np.arange(N) - s - k * N / 5 + N / 2) % N - N / 2) for k in range(5)], 0); inside = ((rows - y0) % N < 128)[:, None]; joint = np.maximum(joint, half(u, 2.4)[None] * inside)
    print('course', c, 'upright joints at', s, 'depth', round(min(comb), 3))
joint = blur(joint, 1.1); grain = blur(lum, .8) - blur(lum, 5); r = np.random.default_rng(3); fine = blur(r.standard_normal((N, N)), .9); fine /= fine.std()
wall = lambda g: -.125 * joint + g * (.012 * np.clip(grain / grain.std(), -2, 2) + .006 * fine) * (1 - joint)
ao = 1 - .45 * joint
wave = blur(np.random.default_rng(21).standard_normal((N, N)), 26); wave /= wave.std(); fleck = blur(np.random.default_rng(22).standard_normal((N, N)), .7); fleck /= fleck.std(); J = np.zeros((N, N))
for c in range(8):                                                       # (stack bond, as in the photograph of the orange elevator lobby: 1WTC, October 2000; the courses where the scan has them)
    y0 = R0 + 128 * c; u = np.min([np.abs((np.arange(N) - 35 - k * N / 5 + N / 2) % N - N / 2) for k in range(5)], 0); J = np.maximum(J, half((rows - y0 + N / 2) % N - N / 2, 2.6)[:, None]); J = np.maximum(J, half(u, 2.1)[None] * ((rows - y0) % N < 128)[:, None])
J = np.clip(blur(J, 1.0) * 1.3, 0, 1)
save('cmu_glazed', 'n', normal(-.125 * J + .004 * wave * (1 - J), 80 / N, 64 / N), 92); save('cmu_glazed', 'd', np.stack([1 - .3 * J, .16 + .72 * J, np.zeros((N, N))], 2), 92)
g = np.clip(.88 * (1 + .012 * fleck) * (1 - J) + .50 * (1 + .03 * fleck) * J, 0, 1); save('cmu_glazed', 'a', srgb(g)[..., None].repeat(3, 2), 85)
Image.fromarray((np.roll(srgb(g), -R0, 0) * 255 + .5).astype(np.uint8)).convert('RGB').save(os.path.join(ROOT, 'assets', 'page', 'cmu_glazed.webp'), quality=80, method=6)
print('glazed, mean linear', round(float(g.mean()), 3))
tone = lambda c: 1.8 * c / (1 + .8 * c); page = lambda name, c: Image.fromarray((np.clip(srgb(tone(np.clip(c, 0, 1))), 0, 1) * 255 + .5).astype(np.uint8)).convert('RGB').save(os.path.join(ROOT, 'assets', 'page', name + '.webp'), quality=80, method=6)
noise = lambda seed, s: (lambda n: n / n.std())(blur(np.random.default_rng(seed).standard_normal((N, N)), s))
# the vinyl asbestos tile, 4 ft a repeat: 12" tiles laid butt, each marbled its own way, the grain turned from tile to tile; near black, waxed
f = np.fft.fftfreq(N); streak = lambda seed, sx, sy: (lambda q: q / q.std())(np.real(np.fft.ifft2(np.fft.fft2(np.random.default_rng(seed).standard_normal((N, N))) * np.exp(-2 * np.pi ** 2 * ((sx * f[None]) ** 2 + (sy * f[:, None]) ** 2)))))
ii, jj = np.meshgrid(np.arange(N) // 256, np.arange(N) // 256); odd = (ii + jj) % 2; mar = np.where(odd, streak(31, 11, 3), streak(32, 3, 11)); each = np.random.default_rng(33).normal(0, .05, (4, 4))[jj, ii]
d0 = np.minimum(np.minimum(np.arange(N) % 256, 255 - np.arange(N) % 256)[None], np.minimum(np.arange(N) % 256, 255 - np.arange(N) % 256)[:, None]); seam = np.clip(1.4 - d0, 0, 1)
v = .05 * (1 + each + .07 * np.clip(mar, -2, 2.6) + .05 * noise(34, .7)) * (1 - .7 * seam); v = v[..., None] * np.array([1, 1, 1.12]); save('vinyl', 'a', srgb(v), 85); page('vinyl', v)
save('vinyl', 'n', normal(-.012 * seam + .0012 * noise(35, 40), 48 / N, 48 / N), 92); save('vinyl', 'd', np.stack([1 - .2 * seam, .34 + .03 * np.clip(noise(36, 12), -2, 2) + .2 * seam, np.zeros((N, N))], 2), 92)
# the acoustic tile's face, 3 ft a repeat: mineral fibre with short fissures and pinholes, white (its joints are the model's own)
fis = np.clip((streak(41, 7, 2.2) + .35 * noise(42, 1.2) - 1.75) * 1.6, 0, 1); pin = np.clip((noise(43, 1.1) - 2.9) * 2.5, 0, 1); hole = np.maximum(fis, pin); c = .74 * (1 - .5 * hole) * (1 + .012 * noise(44, .8)); c = c[..., None] * np.array([1, 1, .975])
save('acoustic', 'a', srgb(c), 85); page('acoustic', c); save('acoustic', 'n', normal(-.05 * blur(hole, .8), 36 / N, 36 / N)); save('acoustic', 'd', np.stack([1 - .4 * hole, np.full((N, N), .95), np.zeros((N, N))], 2))
if sys.argv[1:] == ['glazed']: sys.exit()
for name, g, ro in (('cmu_plain', 1.0, .94 + .04 * joint), ('cmu_paint', .45, .42 + .05 * np.clip(fine, -2, 2) * .5 + .2 * joint)):
    save(name, 'n', normal(wall(g), 80 / N, 64 / N)); save(name, 'd', np.stack([ao, ro, np.zeros_like(ao)], 2))
save('cmu_paint', 'a', srgb(np.clip(.88 * (1 + .45 * (lum - 1)) * (1 - .12 * joint), 0, 1))[..., None].repeat(3, 2), 85)
# the page's picture is a finished colour (trueTone: 1.8 c / (1 + 0.8 c)): undone
c = lin(load('assets/page/sfrm.webp')); c = c / (1.8 - .8 * c)
# v2.15.17 (the user: "try to coarse up the fireproofing"): lumps as they come off the gun: rounded, creases between them, some 2", 1" and 3/8" across, 5/8" from the deepest crease to
# the highest lump, a fibrous grain on them (sizes ASSUMED, after photographs of sprayed mineral fibre)
def billow(inches, seed):
    n = blur(np.random.default_rng(seed).standard_normal((N, N)), inches / 36 * N * .42); b = np.abs(n / n.std()); return (b - b.mean()) / b.std()
h = .115 * billow(2.2, 11) + .062 * billow(1.0, 12) + .024 * billow(.38, 13); h = np.clip(h, -.3, .42); grain2 = blur(np.random.default_rng(14).standard_normal((N, N)), .8); h = h + .007 * grain2 / grain2.std()
cavity = np.clip((blur(h, 1.5) - blur(h, 28)) / .2, -1, 1); print('sfrm relief', round(float(h.min()), 2), round(float(h.max()), 2))
save('sfrm', 'a', srgb(c * (1 + .28 * cavity)[..., None]), 85); save('sfrm', 'n', normal(blur(h, .7), 36 / N, 36 / N)); save('sfrm', 'd', np.stack([np.clip(.78 + .34 * cavity, .35, 1), np.full((N, N), .98), np.zeros((N, N))], 2))
