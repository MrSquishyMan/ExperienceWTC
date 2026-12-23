#!/usr/bin/env python3
"""v2.10.9: the user's own textures (four folders they gave, 2048 x 2048 each, DirectX normals) made into the site's concrete and its red steel.

    python tools/materials/user_textures.py --src <the folder that holds the four> [--out unreal/user_scans] [--preview file.png]

  concrete  patchy_cement1, for all the cast concrete: calibrated like the scans (scan_import.py), nothing else changed
  primer    red shop primer over steel in two states, nearly whole and worn (the material lays the worn one in patches a few metres across), mixed (none of the four is painted steel; the user: "mix what we do have"):
              the paint    a flat red-brown, its tone and gloss varied by worn-machine-metal's own scuffs and scratches
              the rust     where rusted-steel has its rust, but only the hearts of its patches, so that most of the paint is whole; its colour, roughness
                           and relief heavily-rusted-metal's; a thin rim of dark mill scale where the paint has let go; the paint round it a little stained
            Paint, rust and mill scale are all dielectrics: no metalness.  The paint's colour from photographs of the towers' steel going up: its median
            in six of them has green 0.30 - 0.51 and blue 0.18 - 0.41 of the red (linear); taken 0.29 and 0.17, the photographs' haze making it paler, and
            dark enough not to turn pink under the open sky (0.155, 0.048, 0.034 did, in the game).
    python tools/materials/user_textures.py --deck <the folder of streaky-metal1's maps>      (v2.12.3: the steel deck alone, the others left as they are)

  deck      streaky-metal1, the galvanized floor deck: "more like the streaky metal, but it's not that reflective, more matte, maybe even a tinge lighter
            hue of that gray" (the user, with a photograph of the deck from below: a pale dull grey, its streaks along the ribs)
    python tools/materials/user_textures.py --dull <the folder of dull_metal's maps>          (v2.12.7: the catwalk's plain steel; may go with --deck)

  dull      dull_metal, plain unpainted steel: the catwalk
Writes T_-ready maps, rows top-down: <id>_a.png albedo (sRGB), <id>_n.png normal (DirectX, as Unreal reads it), <id>_d.png R = ambient occlusion,
G = roughness.  They stay on this computer (.gitignore): the repository is public and the textures' makers do not allow them to be handed on.
Without them the export uses the scans in assets/scans.  Every operation wraps round the edges, so the maps still tile.
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
SRC, OUT = arg('--src'), arg('--out', os.path.join(ROOT, 'unreal', 'user_scans'))
LUM = np.array([0.2126, 0.7152, 0.0722], np.float32)
lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4).astype(np.float32)
def srgb(l): l = np.clip(l, 0, 1); return np.where(l <= 0.0031308, l * 12.92, 1.055 * l ** (1 / 2.4) - 0.055)
blur = lambda a, s: gaussian_filter(a, s, mode='wrap')
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def load(folder, name, grey=True):
    for d in (d for d in os.listdir(SRC) if d.startswith(folder)):
        for r, _, fs in os.walk(os.path.join(SRC, d)):
            for f in fs:
                if f.lower().endswith('.png') and name in f.lower():
                    return np.asarray(Image.open(os.path.join(r, f)).convert('L' if grey else 'RGB'), np.float32) / 255
    raise SystemExit(f'{folder}: no {name}')
def slopes(folder):      # a normal map as slopes, which add
    n = load(folder, 'normal', False) * 2 - 1; z = np.maximum(n[..., 2:], 0.2); return n[..., :2] / z
def save(mid, L, slope, ao, rough, **more):
    n = np.concatenate([slope, np.ones_like(slope[..., :1])], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    img = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
    img(srgb(L)).save(os.path.join(OUT, f'{mid}_a.png')); img(n * 0.5 + 0.5).save(os.path.join(OUT, f'{mid}_n.png'))
    img(np.stack([ao, rough, np.zeros_like(ao)], -1)).save(os.path.join(OUT, f'{mid}_d.png'))
    mean = L.reshape(-1, 3).mean(0)
    rep = {'mean_linear': [round(float(x), 4) for x in mean], 'Y': round(float(mean @ LUM), 4), 'rough': [round(float(np.percentile(rough, p)), 3) for p in (5, 50, 95)], **more}
    print(mid, rep); return rep

def concrete():
    """all the cast concrete.  Its photograph is as bright as fresh plaster (0.54 linear): brought to 0.33, grey concrete some years old (0.25 - 0.4)"""
    L = lin(load('patchy_cement1', 'base_color', False)); y = float((L @ LUM).mean()); L *= 0.33 / y
    return save('user_concrete', L, slopes('patchy_cement1'), load('patchy_cement1', 'occlusion'), load('patchy_cement1', 'roughness'), was_Y=round(y, 3))

PAINT = np.array([0.125, 0.036, 0.021], np.float32)
def primer(mid, share, stained):
    """`share` of the surface rusted through; `stained`: how strongly the paint round the rust is browned"""
    wr = load('worn-machine-metal', 'roughness'); wa = load('worn-machine-metal', 'albedo', False) @ LUM
    sr = 1 - load('rusted-steel', 'metallic')                          # 1 = rust
    ra, rr, rm = lin(load('heavily-rusted-metal', 'albedo', False)), load('heavily-rusted-metal', 'roughness'), load('heavily-rusted-metal', 'metallic')
    # the hearts of rusted-steel's patches, at half their size (its patches are half a metre across at this repeat: on a shop coat they are hands and
    # fingers), broken up by heavily-rusted's grain, gathered where worn-machine's large soft patches lie, so that the half-size repeat does not show
    half = sr.reshape(1024, 2, 1024, 2).mean((1, 3)); small = np.tile(half, (2, 2))
    soft = blur(wr, 40) - float(wr.mean()); gather = soft / float(soft.std())
    grain = blur(rr, 1.0) - blur(rr, 14)
    heart = blur(small, 3.5) * 0.7 + blur(small, 14) * 0.3 + 1.0 * grain + 0.09 * gather
    t = float(np.quantile(heart, 1 - share))
    rust = step(t - 0.030, t + 0.030, heart); lost = step(t - 0.060, t - 0.030, heart); rim = np.clip(lost - rust, 0, 1)
    stain = step(0.0, 0.5, blur(lost, 22) * 1.2 + blur(lost, 6) * 0.6) * (1 - lost)
    # paint: scuffs a little paler and duller, worn-machine's large soft patches as small changes of tone
    fine = wr - blur(wr, 12)
    tone = 1 + 1.6 * fine + 1.6 * soft + 1.2 * (wa - float(wa.mean()))
    L = PAINT * np.clip(tone, 0.6, 1.5)[..., None]
    L = L * (1 - stained * stain[..., None]) + np.array([0.11, 0.043, 0.018], np.float32) * (stained * stain[..., None])
    # rust: heavily-rusted's own colour; its bare spots (metal there) taken as rust of the mean colour
    bare = step(0.25, 0.6, rm)[..., None]; rc = (ra * (1 - bare)).reshape(-1, 3).sum(0) / float((1 - bare).sum())
    R = (ra * (1 - bare) + rc * bare) * np.array([1.08, 0.84, 0.75], np.float32)     # a little redder: the photographs' rust is orange-brown
    scale = np.array([0.050, 0.041, 0.035], np.float32)                # mill scale, dark grey, a little brown: neutral it looked blue under the sky
    w = rust[..., None]; L = L * (1 - lost[..., None]) + scale * rim[..., None] + R * w
    rough = np.clip(0.62 + 0.45 * fine + 0.35 * soft, 0.45, 0.85) * (1 - lost) + 0.6 * rim + np.clip(rr, 0.85, 1) * rust + 0.10 * stain
    # relief: the paint's film (a step at its broken edge), the rust's own, the scuffs
    film = blur(1 - lost, 1.2) * 1.6 + blur(rust, 1.5) * 0.9
    gx = (np.roll(film, -1, 1) - np.roll(film, 1, 1)) / 2; gy = (np.roll(film, -1, 0) - np.roll(film, 1, 0)) / 2
    sl = np.stack([-gx, -gy], -1) + slopes('worn-machine-metal') * 0.8 * (1 - lost[..., None]) + slopes('heavily-rusted-metal') * 1.6 * w
    ao = 1 - 0.25 * rim - (1 - load('heavily-rusted-metal', '_ao')) * 0.8 * rust
    return save(mid, L, sl, ao, np.clip(rough, 0, 1), rusted=round(float(rust.mean()), 3), stained=round(float(stain.mean()), 3))

DECK = np.array([0.300, 0.312, 0.325], np.float32)
def deck(folder):
    """the zinc's dull coat, not bare metal: a plain matte grey a tinge lighter than the streaky metal shows in the light (its lit half: about 0.31 linear), the
    streaks, which the maker put into the gloss alone, carried into the tone too, for matte steel would not show them otherwise.  v2.12.7, looked at in the game beside
    the user's photograph (a pale deck, dark stains drawn out along its ribs): the streaks twice as strong, the ground a little darker"""
    f = lambda n, grey=True: np.asarray(Image.open(os.path.join(folder, f'streaky-metal1_{n}.png')).convert('L' if grey else 'RGB'), np.float32) / 255
    g = f('roughness'); s = (g - float(g.mean())) / float(g.std()); a = f('albedo'); a = (a - float(a.mean())) / float(a.std())
    L = DECK * np.clip(1 + 0.16 * s + 0.03 * a, 0.5, 1.4)[..., None]
    n = f('normal-dx', False) * 2 - 1; sl = n[..., :2] / np.maximum(n[..., 2:], 0.2)
    return save('user_deck', L, sl, f('ao'), np.clip(0.70 - 0.035 * s, 0.55, 0.85))

def dull(folder):
    """v2.12.7: the catwalk's plain steel (the user: "the rest steel.  you can use the dull metal texture on it"): dull_metal's own tone and gloss.  The maker's metal
    mirrors dimly at a roughness of about 0.6; the site's material has no metalness, so the tone is lifted to what such steel gives back, its soft clouds kept"""
    f = lambda n, grey=True: np.asarray(Image.open(os.path.join(folder, f'dull_metal_{n}.png')).convert('L' if grey else 'RGB'), np.float32) / 255
    L = lin(f('albedo', False)); y = float((L @ LUM).mean()); g = f('roughness'); s = (g - float(g.mean())) / float(g.std())
    L = L * (0.16 / y) * np.clip(1 + 0.08 * s, 0.7, 1.3)[..., None]
    n = f('normal-dx', False) * 2 - 1; sl = n[..., :2] / np.maximum(n[..., 2:], 0.2)
    return save('user_dull', L, sl, f('ao'), np.clip(g, 0.35, 0.9), was_Y=round(y, 3))

if __name__ == '__main__':
    if arg('--dull'):
        J = os.path.join(OUT, 'user_scans.json'); os.makedirs(OUT, exist_ok=True); D = json.load(open(J)) if os.path.exists(J) else {}
        D['user_dull'] = dull(arg('--dull')); json.dump(D, open(J, 'w'), indent=1)
        if not arg('--deck'): sys.exit(0)
    if arg('--deck'):
        J = os.path.join(OUT, 'user_scans.json'); os.makedirs(OUT, exist_ok=True); D = json.load(open(J)) if os.path.exists(J) else {}
        D['user_deck'] = deck(arg('--deck')); json.dump(D, open(J, 'w'), indent=1); sys.exit(0)
    if not SRC: raise SystemExit(__doc__)
    os.makedirs(OUT, exist_ok=True)
    J = os.path.join(OUT, 'user_scans.json'); D = json.load(open(J)) if os.path.exists(J) else {}
    D.update({'user_concrete': concrete(), 'user_primer': primer('user_primer', 0.006, 0.45), 'user_primer_worn': primer('user_primer_worn', 0.06, 0.7)}); json.dump(D, open(J, 'w'), indent=1)
    if arg('--preview'):
        W = Image.new('RGB', (2400, 1600))
        for k, m in enumerate(('user_primer', 'user_primer_worn')):
            for j, s in enumerate('and'): W.paste(Image.open(os.path.join(OUT, f'{m}_{s}.png')).resize((800, 800), Image.LANCZOS), (j * 800, k * 800))
        W.save(arg('--preview'))
