# a sheet of renders with captions (the round's before / after): python3 sheet.py out.png cols "caption=path" ...
import sys
from PIL import Image, ImageDraw, ImageFont
out, cols, items = sys.argv[1], int(sys.argv[2]), [a.split('=', 1) for a in sys.argv[3:]]
W, PAD, CAP = 900, 14, 44
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 24)
except Exception: font = ImageFont.load_default()
ims = []
for cap, path in items:
    im = Image.open(path).convert('RGB'); im = im.resize((W, round(W * im.height / im.width)), Image.LANCZOS); ims.append((cap, im))
H = max(im.height for _, im in ims); rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (W + PAD) + PAD, rows * (H + CAP + PAD) + PAD), (245, 244, 240)); d = ImageDraw.Draw(sheet)
for i, (cap, im) in enumerate(ims):
    x = PAD + (i % cols) * (W + PAD); y = PAD + (i // cols) * (H + CAP + PAD); sheet.paste(im, (x, y)); d.text((x + 4, y + H + 8), cap, fill=(25, 25, 25), font=font)
sheet.save(out); print(out, sheet.size)
