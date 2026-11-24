import json, re, subprocess, numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
A = '/mnt/user-data/attachments/3a278e2d-8638-5341-8ccd-3c144df8ea34/'
im = Image.open(A + 'bafcf5bf-image.jpg').convert('RGB'); a = np.asarray(im).astype(int)
R = json.load(open('strobe_rings.json'))
for d in R:
    x, y = d['px'], d['py']; c = a[y - 140:y + 140, x - 170:x + 170].copy()
    r, g, b = c[..., 0], c[..., 1], c[..., 2]; red = (r - g > 60) & (r - b > 60); c[red] = 255
    img = Image.fromarray(c.astype(np.uint8)).convert('L').resize((680, 560)); img.save('/tmp/ocr.png')
    t = subprocess.run(['tesseract', '/tmp/ocr.png', '-', '--psm', '11'], capture_output=True, text=True).stdout
    m = re.findall(r'(\d{2,3})\s*c\s*d', t.replace('O', '0').replace('o', '0'))
    d['cd'] = [int(v) for v in m]; d['txt'] = ' '.join(t.split())[:60]
    print(d['x'], d['z'], d['cd'], '|', d['txt'])
json.dump(R, open('strobe_rings.json', 'w'), indent=0)
