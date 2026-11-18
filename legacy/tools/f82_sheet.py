# reading sheets: authored floor-82 walls / masses / doors drawn over the base sheet (E-082-4) or the markup
import json, math, sys
sys.path.insert(0, '/home/claude/v2/tools')
from PIL import Image, ImageDraw, ImageFont
from f82_zoom import crop
W = json.load(open('/home/claude/v2/tools/f82_trimmed.json'))
import f82_plan as PL
FT = .17
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 12)
SW = {'H': {'N': -1, 'S': 1}, 'V': {'W': -1, 'E': 1}}
HG = {'H': {'W': 'a', 'E': 'b'}, 'V': {'N': 'a', 'S': 'b'}}
def leaves(w):
    for ty, s, e, hg, sw in w['ops']:
        if ty in ('door', 'pair'):
            if sw == 'B': sw = list(SW[w['o']])[0] + list(SW[w['o']])[1]   # double-acting: draw one leaf each way
            g = lambda c: SW[w['o']][c]
            L = [(s + FT, e - FT, HG[w['o']][hg], g(sw[0]))] if ty == 'door' else [(s + FT, (s + e) / 2, 'a', g(sw[0])), ((s + e) / 2, e - FT, 'b', g(sw[-1]))]
            for l0, l1, he, sg in L: yield ty, s, e, l0, l1, he, sg
def overlay(d, X, Z, lw=1):
    P = lambda u, n, w: (X(u), Z(n)) if w['o'] == 'H' else (X(n), Z(u))
    for q in PL.MASSES:
        d.rectangle([X(q['x0']), Z(q['z0']), X(q['x1']), Z(q['z1'])], outline=(120, 0, 160), width=lw)
        d.line([X(q['x0']), Z(q['z0']), X(q['x1']), Z(q['z1'])], fill=(170, 90, 200), width=1)
    for w in W:
        k, t = w['k'], w['t']
        pts = [P(w['a'], k - t / 2, w), P(w['b'], k - t / 2, w), P(w['b'], k + t / 2, w), P(w['a'], k + t / 2, w)]
        d.polygon(pts, outline=(0, 70, 255) if t >= .5 else (0, 160, 255)); d.line([pts[0],pts[1]],fill=(0,120,255),width=2); d.line([pts[2],pts[3]],fill=(0,120,255),width=2)
        for ty, s, e, hg, sw in w['ops']:
            col = {'door': (255, 255, 255), 'pair': (255, 255, 255), 'open': (255, 255, 160), 'elev': (255, 200, 0)}[ty]
            d.polygon([P(s, k - t / 2 - .05, w), P(e, k - t / 2 - .05, w), P(e, k + t / 2 + .05, w), P(s, k + t / 2 + .05, w)], outline=(0, 0, 0))
        for ty, s, e, l0, l1, he, sg in leaves(w):
            L = l1 - l0; hx = l0 if he == 'a' else l1; dn = 1 if he == 'a' else -1; n0 = k + sg * t / 2
            d.line([P(hx, n0, w), P(hx, n0 + sg * L, w)], fill=(230, 0, 0), width=lw + 1)
            arc = [P(hx + dn * L * math.cos(a / 20 * math.pi / 2), n0 + sg * L * math.sin(a / 20 * math.pi / 2), w) for a in range(21)]
            d.line(arc, fill=(230, 0, 0), width=lw)
if __name__ == '__main__':
    src, x0, x1, z0, z1, out = sys.argv[1], *map(float, sys.argv[2:6]), sys.argv[6]
    sc = float(sys.argv[7]) if len(sys.argv) > 7 else 1.0
    crop(src, x0, x1, z0, z1, sc, ov=overlay, fade=.45).save(out)
