# The impact holes, read off the two NIST drawings the user sent (plans/day) -> data/impact.json
#   Fig. 2-3  WTC 1, columns 101 - 159 (the NORTH face seen from outside; its caption says "south" -- the user: "1 was hit on the north face")
#   Fig. 3-2  WTC 2, columns 401 - 459 (its south face seen from outside)
# What is read:
#   the hole   the drawings fill every standing panel with a pale tint; the hole is the paper's white.  White pixels (the engine rings and the
#              marks drawn over the hole count where white lies round them), less specks, grown from the largest region
#   by hand    what the white test cannot follow at this resolution (592 px across 59 columns), traced off the drawing and listed below with its
#              pixel coordinates: the thin gashes the wings cut out to where the dashes begin, and the SCARS -- the dashed lines out to the wing
#              tips and up to the fin's tip, where the drawing shows the cladding marked but the columns standing
#   the marks  the wing tips, the engines' rings, the fin's tip (pixels), for the aircraft's place and roll
# Scale: a drawing's columns are 3'-4" apart, its floor lines 12'-0".  Heights are in 1 WTC's floor table (El.), also for WTC 2's drawing (its
# floors 77 - 89 are 12'-0" as 1 WTC's: 2 WTC's El. = this - 6'-0") -- the frame 33_tower2.js keeps its copy in.
import json, sys
from PIL import Image, ImageDraw
import numpy as np
D = '/home/claude/v2/'
def read(name, x57, pxcol, yref, elref, pxft, c0, legend, crop, gash, scar, marks, WHITE=236):
    im = np.asarray(Image.open(D + 'plans/day/' + name).convert('RGB')).astype(int)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    yellow = (r > 200) & (g > 200) & (b < 170)
    white = im.min(2) > WHITE; x0, y0, x1, y1 = legend; white[y0:y1, x0:x1] = False
    over = yellow | (im.max(2) < 90)
    for _ in range(3):
        q = white.copy(); q[1:] |= white[:-1]; q[:-1] |= white[1:]; q[:, 1:] |= white[:, :-1]; q[:, :-1] |= white[:, 1:]; white = white | (q & over)
    er = white.copy(); er[1:] &= white[:-1]; er[:-1] &= white[1:]; er[:, 1:] &= white[:, :-1]; er[:, :-1] &= white[:, 1:]
    hole = er.copy(); hole[1:] |= er[:-1]; hole[:-1] |= er[1:]; hole[:, 1:] |= er[:, :-1]; hole[:, :-1] |= er[:, 1:]; hole &= white
    cx0, cy0, cx1, cy1 = crop; m = np.zeros_like(hole); m[cy0:cy1, cx0:cx1] = hole[cy0:cy1, cx0:cx1]; hole = m
    # components; the largest, and every other of 12 px and more within 14 px of one already kept
    lab = np.zeros(hole.shape, int); comps = []
    for y in range(cy0, cy1):
        for x in range(cx0, cx1):
            if hole[y, x] and not lab[y, x]:
                st = [(y, x)]; lab[y, x] = len(comps) + 1; px = []
                while st:
                    yy, xx = st.pop(); px.append((yy, xx))
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        ny, nx = yy + dy, xx + dx
                        if cy0 <= ny < cy1 and cx0 <= nx < cx1 and hole[ny, nx] and not lab[ny, nx]: lab[ny, nx] = len(comps) + 1; st.append((ny, nx))
                comps.append(np.array(px))
    comps.sort(key=len, reverse=True); kept = [comps[0]]; rest = [c for c in comps[1:] if len(c) >= 12]; grew = True
    while grew:
        grew = False; K = np.concatenate(kept)
        nxt = []
        for c in rest:
            d = np.abs(c[:, None, :] - K[None, ::7, :]).max(2).min()
            if d <= 14: kept.append(c); grew = True
            else: nxt.append(c)
        rest = nxt
    hole = np.zeros_like(hole)
    for c in kept: hole[c[:, 0], c[:, 1]] = True
    # by hand: polylines in the drawing's pixels (given at 3x: as read off the enlarged drawing), a width in pixels
    H, W = hole.shape
    def lines(L):
        im2 = Image.new('L', (W * 4, H * 4), 0); d = ImageDraw.Draw(im2)
        for pts, w in L:
            p = [(x / 3 * 4, y / 3 * 4) for x, y in pts]; d.line(p, fill=255, width=max(1, round(w * 4)), joint='curve')
            for q in p: d.ellipse((q[0] - w * 2, q[1] - w * 2, q[0] + w * 2, q[1] + w * 2), fill=255)
        return np.asarray(im2.resize((W, H), Image.LANCZOS)) > 127
    hole |= lines(gash); sc = lines(scar) & ~hole
    ys, xs = np.nonzero(hole | sc); bx0, bx1, by0, by1 = xs.min() - 3, xs.max() + 4, ys.min() - 3, ys.max() + 4
    rle = lambda a: [[int(v) for v in np.flatnonzero(np.diff(np.concatenate(([0], row.astype(int), [0]))))] for row in a]
    col = lambda x: c0 + 57 - (x - x57) / pxcol; el = lambda y: elref + (yref - y) / pxft
    out = {'x0': int(bx0), 'y0': int(by0), 'w': int(bx1 - bx0), 'h': int(by1 - by0), 'hole': rle(hole[by0:by1, bx0:bx1]), 'scar': rle(sc[by0:by1, bx0:bx1]),
           'x57': x57, 'pxcol': pxcol, 'yref': yref, 'elref': elref, 'pxft': pxft, 'c0': c0,
           'marks': {k: [[round(col(x / 3), 2), round(el(y / 3), 2)] for x, y in v] for k, v in marks.items()}}
    cols = sorted(set(int(round(col(x))) for x in np.nonzero(hole.any(0))[0]))
    print(name, 'hole', int(hole.sum()), 'px =', round(hole.sum() / pxcol / pxft * (10 / 3)), 'sq ft; columns', cols[0], '-', cols[-1], '; El', round(el(np.nonzero(hole.any(1))[0].max()), 1), '-', round(el(np.nonzero(hole.any(1))[0].min()), 1))
    print('  marks', out['marks'])
    return out, hole, sc
# Fig. 2-3: column 157's label at x 104.0, 7.843 px / column; floor 91's line (El 1420) at y 438.67, 2.3583 px / ft
t1, h1, s1 = read('nist_wtc1_north_face_damage_fig2-3.png', 104.0, 7.843, 438.67, 1420.0, 2.3583, 100, (100, 110, 292, 193), (120, 200, 520, 380),
    gash=[([(600, 1020), (680, 1004), (762, 990)], 2.2), ([(1130, 862), (1190, 806), (1282, 768)], 2.4), ([(1282, 768), (1292, 726), (1346, 690)], 2.2)],
    scar=[([(415, 1075), (600, 1020)], 1.5), ([(1346, 690), (1443, 607)], 1.5), ([(845, 663), (880, 730), (880, 748)], 1.3)],
    marks={'tips': [(415, 1075), (1443, 607)], 'engines': [(815, 1015), (1150, 855)], 'fin': [(845, 663)]})
# Fig. 3-2: column 457's label at x 115.0, 7.393 px / column; floor 79's line (1 WTC's table: El 1276) at y 340.67, 2.2187 px / ft
t2, h2, s2 = read('nist_wtc2_south_face_damage_fig3-2.png', 115.0, 7.393, 340.67, 1276.0, 2.2187, 400, (105, 112, 285, 188), (150, 195, 500, 392),
    gash=[([(800, 1090), (850, 1076)], 2.0), ([(1350, 690), (1400, 660)], 2.4)],
    scar=[([(675, 1133), (800, 1090)], 1.5), ([(1400, 660), (1520, 513)], 1.8), ([(985, 680), (1060, 772)], 1.3)],
    marks={'tips': [(675, 1133), (1520, 513)], 'engines': [(1012, 1010), (1293, 797)], 'fin': [(985, 680)]})
json.dump({'t1': t1, 't2': t2}, open(D + 'data/impact.json', 'w'), separators=(',', ':'))
if len(sys.argv) > 1:                                               # the reading laid over the drawing, to look at
    for nm, f, hh, ss in (('t1', 'nist_wtc1_north_face_damage_fig2-3', h1, s1), ('t2', 'nist_wtc2_south_face_damage_fig3-2', h2, s2)):
        a = Image.open(D + 'plans/day/' + f + '.png').convert('RGB'); a = a.resize((a.width * 3, a.height * 3))
        for msk, colr in ((hh, (255, 0, 0)), (ss, (0, 90, 255))):
            mk = Image.fromarray((msk * 255).astype('uint8')).resize(a.size); a = Image.composite(Image.blend(a, Image.new('RGB', a.size, colr), .6), a, mk)
        a.crop((180, 520, 1740, 1260)).save(sys.argv[1] + '_' + nm + '.png')
