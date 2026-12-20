"""v2.7.4: the six stops side by side (run with the system Python and Pillow, not inside Unreal):
    python unreal/scripts/sheet.py <out.png> <label>=<folder> [<label>=<folder> ...]
Each folder holds 1_*.png .. 6_*.png (the same names the benchmark gives its pictures); v2.7.8: the rows are the numbered pictures the
first folder has (0_spawn_B6 since v2.7.8)."""
import glob, os, sys
from PIL import Image, ImageDraw, ImageFont
out, cols = sys.argv[1], [a.split('=', 1) for a in sys.argv[2:]]
W, H, PAD, HEAD = 640, 360, 6, 34
try: font = ImageFont.truetype('segoeui.ttf', 20); small = ImageFont.truetype('segoeui.ttf', 15)
except OSError: font = small = ImageFont.load_default()
ROWS = sorted({os.path.basename(f).split('_')[0] for f in glob.glob(os.path.join(cols[0][1], '[0-9]_*.png'))})
sheet = Image.new('RGB', (len(cols) * (W + PAD) + PAD, HEAD + len(ROWS) * (H + PAD) + PAD), (24, 24, 26)); d = ImageDraw.Draw(sheet)
for c, (label, folder) in enumerate(cols):
    x = PAD + c * (W + PAD); d.text((x + 4, 6), label, fill=(235, 235, 235), font=font)
    for r, n in enumerate(ROWS):
        f = sorted(glob.glob(os.path.join(folder, f'{n}_*.png')))
        y = HEAD + PAD + r * (H + PAD)
        if not f: d.rectangle([x, y, x + W, y + H], outline=(90, 90, 90)); d.text((x + 10, y + 10), 'missing', fill=(200, 80, 80), font=small); continue
        sheet.paste(Image.open(f[0]).convert('RGB').resize((W, H), Image.LANCZOS), (x, y))
        if c == 0: d.text((x + 8, y + H - 24), os.path.basename(f[0])[2:-4].replace('_', ' '), fill=(255, 255, 255), font=small, stroke_width=2, stroke_fill=(0, 0, 0))
sheet.save(out); print(out, sheet.size)
