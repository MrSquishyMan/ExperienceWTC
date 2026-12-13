#!/usr/bin/env python3
"""Scanned materials (CC0) for the site's four surfaces: downloads the source maps, calibrates them, writes compact packed images.

v2.0.37 (rendering plan step 5, first part).  Sources (CC0, polyhaven.com; credited in the game's credits):
  steel_primer  green_metal_rust   (Rob Tuytel, 1.0 m)  painted structural steel, lightly weathered; its green paint recoloured to the
                                   red-oxide shop primer (sRGB 113, 48, 37, the colour the generator used): the paint's own tone, wear,
                                   rust spots and drips, roughness and relief are the scan's
  concrete      concrete_wall_006  (Charlotte Baglioni, Dario Barresi, 2.0 m)  cast concrete wall, stained: the slurry wall's inside face
  rock          rock_face_04       (Dimitrios Savva, 2.0 m)  dark broken rock face: the bedrock (Manhattan schist) where the excavation exposes it
  fill          brown_mud_dry      (Rob Tuytel, 1.3 m)  dry sandy soil with gravel: the fill and the excavated ground
  filter_stone  gravel_floor_02    (Jenelle van Heerden, Dimitrios Savva, 2.0 m)  grey crushed stone: the filter stone under the B6
                                   slab (SCA-1 note 1, 8-AB4-2.1; v2.1.1)
  concrete_rough rough_concrete    (Dimitrios Savva, 1.23 m)  rough cast concrete, unformed and screeded: the footings, the strip
                                   footing, grout, the encasements and the grade beam (v2.1.2, the user: the concrete wants more detail)
  slab_trowel   brushed_concrete   (Dimitrios Savva, Dario Barresi, 2.5 m)  power-trowelled slab with its swirl marks: the B6 slab on
                                   grade (SCA-1: steel trowel finish; v2.1.2)
Outputs (assets/scans/): <id>_a.webp albedo (sRGB), <id>_n.webp normal (OpenGL, +Y = +v), <id>_d.webp R = ambient occlusion,
G = roughness.  Rows are stored bottom-up (row 0 = v 0, as the renderer's data textures are uploaded), so the runtime copies them
straight.  Usage: python3 tools/materials/scan_import.py [--src /tmp/scans] [--only id,id]   (needs curl, Pillow, numpy)
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'assets', 'scans')
SRC = sys.argv[sys.argv.index('--src') + 1] if '--src' in sys.argv else '/tmp/scans'
# id: (Poly Haven asset, resolution, real size in metres, mean albedo: luminance Y of albedo x AO, linear; None = the scan's own)
# The scans' photographic exposure is not an albedo measurement, so each is scaled to a reflectance for what the surface is:
#   concrete 0.28: weathered concrete measures about 0.2-0.4 (new 0.35-0.45); the slurry wall, cast against bentonite slurry
#                  and exposed wet and dirty during the excavation, a little under the middle (ASSUMED; v2.0.41, the user: more tan,
#                  with dirty spots: the spots are put on in the renderer at the wall's own scale, MatDef.dirt);
#   rock 0.11:     dark mica schist, about 0.1 (the value the generated rock had);
#   fill 0.14:     dry brown sandy fill with gravel, 0.1-0.25 (ASSUMED; the generated fill had 0.12);
#   filter_stone 0.22: clean grey crushed stone, about 0.2-0.3 dry (ASSUMED, v2.1.1);
#   concrete_rough, slab_trowel 0.30: grey concrete some years old, indoors and dry, 0.25-0.4 (ASSUMED, v2.1.2);
#   steel: the scan recoloured to the primer colour, whose luminance it then has (about 0.05).
SCANS = {
    'steel_primer': ('green_metal_rust', '2k', 1.0, None),
    # 'concrete': ('concrete_wall_006', '1k', 2.0, 0.28),   # v2.1.13: dropped (the slurry wall takes concrete_rough; the user: two concrete textures)   # its warm colour kept whole and nudged toward tan (v2.0.37 halved it toward grey)
    'rock': ('rock_face_04', '1k', 2.0, 0.11),
    'fill': ('brown_mud_dry', '1k', 1.3, 0.14),
    'filter_stone': ('gravel_floor_02', '1k', 2.0, 0.22),
    'concrete_rough': ('rough_concrete', '2k', 1.23, 0.30),
    'slab_trowel': ('brushed_concrete', '2k', 2.5, 0.30),
    # v2.1.12 (the user: the walls' textures need drastic improvement): concrete block 8 x 16 in running bond (2.0 m: 5 blocks across,
    # 10 courses), its dark cast taken to grey CMU; formed concrete with its form joints and tie holes (1.805 m), for the cast walls
    'cmu': ('concrete_block_wall', '1k', 2.0, 0.32),
    # 'concrete_formed': ('concrete_wall_009', '1k', 1.805, 0.33),   # v2.1.13: dropped (walls take the floors' smooth concrete, the user)
}
MAPS = {'diff': 'Diffuse', 'nor': 'nor_gl', 'rough': 'Rough', 'ao': 'AO'}
PRIMER_SRGB = np.array([113, 48, 37]) / 255.0


def curl(url, path):
    subprocess.run(['curl', '-s', '--max-time', '180', '-o', path, url], check=True)


def fetch(asset, res):
    d = os.path.join(SRC, asset); os.makedirs(d, exist_ok=True)
    meta = os.path.join(d, 'files.json')
    if not os.path.exists(meta): curl(f'https://api.polyhaven.com/files/{asset}', meta)
    files = json.load(open(meta))
    out = {}
    for k, key in MAPS.items():
        p = os.path.join(d, f'{k}_{res}.jpg')
        if not os.path.exists(p): curl(files[key][res]['jpg']['url'], p)
        out[k] = p
    return out


def lin(s): return np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)
def srgb(l): l = np.clip(l, 0, 1); return np.where(l <= 0.0031308, l * 12.92, 1.055 * l ** (1 / 2.4) - 0.055)


def recolour_primer(rgb):
    """the scan's paint (its hue, green) to the red-oxide primer, channel ratios in linear light; rust (orange-brown) and bare metal
    (grey) kept.  The weight: the pixel's hue within 35 degrees of the paint's (fading to 0 at 70), times its saturation (from 0.08)."""
    import colorsys
    L = lin(rgb)
    hsv = np.asarray(Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).convert('HSV'), dtype=np.float64) / 255
    paint = np.median(L.reshape(-1, 3), axis=0)
    ph = colorsys.rgb_to_hsv(*srgb(paint))[0]
    dh = np.abs(((hsv[..., 0] - ph + 0.5) % 1.0) - 0.5) * 360
    w = np.clip((70 - dh) / 35, 0, 1) * np.clip((hsv[..., 1] - 0.08) / 0.12, 0, 1)
    w = w[..., None]
    target = lin(PRIMER_SRGB)
    rec = L * (target / paint)
    return srgb(rec * w + L * (1 - w))


def fill_tie_holes(rgb, nor, ao, ro):
    """the wall's form-tie holes (blobs 20 levels darker than around them, over 90 px at 1k: about 1" across) filled from around them (OpenCV inpainting): a
    slurry wall is cast against slurry, without forms, so it has none; tiled every 2 m they read as a grid of dots."""
    import cv2
    g = (np.clip(rgb, 0, 1) * 255).astype(np.uint8)
    lum = cv2.cvtColor(g, cv2.COLOR_RGB2GRAY)
    m = (lum.astype(int) < cv2.medianBlur(lum, 31).astype(int) - 20).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 90]).astype(np.uint8)
    keep = cv2.dilate(keep, np.ones((9, 9), np.uint8))
    ip = lambda a: cv2.inpaint(a, keep, 7, cv2.INPAINT_TELEA)
    return ip(g).astype(np.float64) / 255, ip(np.ascontiguousarray(nor)), ip(ao), ip(ro), int(keep.sum())


def main():
    os.makedirs(OUT, exist_ok=True)
    only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else None
    rp = os.path.join(OUT, 'scans.json')
    report = json.load(open(rp)) if only and os.path.exists(rp) else {}
    for mid, (asset, res, metres, target) in SCANS.items():
        if only and mid not in only: continue
        f = fetch(asset, res)
        rgb = np.asarray(Image.open(f['diff']).convert('RGB'), dtype=np.float64) / 255
        if mid == 'steel_primer': rgb = recolour_primer(rgb)
        nor = np.asarray(Image.open(f['nor']).convert('RGB'))
        ao = np.asarray(Image.open(f['ao']).convert('L'), dtype=np.uint8)
        ro = np.asarray(Image.open(f['rough']).convert('L'), dtype=np.uint8)
        if mid == 'concrete': rgb, nor, ao, ro, holes = fill_tie_holes(rgb, nor, ao, ro); print('  tie holes filled:', holes, 'px')
        L = lin(rgb); aof = ao[..., None] / 255.0
        Y = lambda l: float(((l * aof).reshape(-1, 3).mean(0) * [0.2126, 0.7152, 0.0722]).sum())
        y0 = Y(L)
        if mid == 'concrete':
            g = (L * [0.2126, 0.7152, 0.0722]).sum(-1, keepdims=True); L = (g + (L - g)) * np.array([1.04, 1.0, 0.9])   # the scan's own warmth, nudged toward tan (v2.0.41)
        if mid in ('cmu', 'concrete_formed'):   # grey: concrete block and portland cement concrete (the scans' brown cast mostly out)
            g = (L * [0.2126, 0.7152, 0.0722]).sum(-1, keepdims=True); L = g + (L - g) * 0.25
        if mid in ('concrete_rough', 'slab_trowel'):   # the scans' beige cast halved toward grey: portland cement concrete reads grey (the user's photos)
            g = (L * [0.2126, 0.7152, 0.0722]).sum(-1, keepdims=True); L = g + (L - g) * 0.5
        if target: L = L * (target / Y(L))
        clip = float((L > 1).mean()); rgb = srgb(L); L = lin(rgb)
        flip = lambda a: a[::-1].copy()   # row 0 = v 0
        a = Image.fromarray(flip((np.clip(rgb, 0, 1) * 255 + 0.5).astype(np.uint8)))
        n = Image.fromarray(flip(nor))
        dd = Image.fromarray(flip(np.stack([ao, ro, np.zeros_like(ao)], -1)))
        a.save(os.path.join(OUT, f'{mid}_a.webp'), quality=86, method=6)
        n.save(os.path.join(OUT, f'{mid}_n.webp'), quality=88, method=6)
        dd.save(os.path.join(OUT, f'{mid}_d.webp'), quality=88, method=6)
        mean = (L * aof).reshape(-1, 3).mean(0)
        report[mid] = {'asset': asset, 'res': a.size[0], 'metres': metres, 'feet': round(metres / 0.3048, 4), 'scan_Y': round(y0, 4), 'clipped': round(clip, 5), 'Y': round(Y(L), 4),
                       'mean_linear_ao': [round(float(x), 4) for x in mean], 'bytes': sum(os.path.getsize(os.path.join(OUT, f'{mid}_{k}.webp')) for k in 'and')}
        print(mid, report[mid])
    json.dump(report, open(os.path.join(OUT, 'scans.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
