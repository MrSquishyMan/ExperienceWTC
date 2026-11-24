import sys, json, numpy as np
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None
A = '/mnt/user-data/attachments/3a278e2d-8638-5341-8ccd-3c144df8ea34/'
name, f, out = sys.argv[1], sys.argv[2], sys.argv[3]; crop = list(map(int, sys.argv[4:8])); sc = float(sys.argv[8])
T = json.load(open(name + '_reg.json')); D = json.load(open('../../data/f%s.json' % (sys.argv[9] if len(sys.argv) > 9 else '82')))
def W(x, z):
    c, s = np.cos(T['r']), np.sin(T['r']); return T['s'] * (c * x - s * z) + T['bx'], T['s'] * (s * x + c * z) + T['bz']
im = Image.open(A + f).convert('RGB'); d = ImageDraw.Draw(im)
for w in D['walls']:
    a, b = W(*w['a']), W(*w['b']); d.line([a, b], fill=(0, 110, 255), width=3)
im = im.crop(crop); im = im.resize((int(im.width * sc), int(im.height * sc))); im.save(out)
