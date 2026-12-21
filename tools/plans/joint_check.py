"""The casings' joints seen from below (v2.6.9): gaps a casing leaves short of its neighbour (under 20" wide, no column in them) and nibs standing past one
(under 14" long), from top_map's LOW=1 TAG=':(casing|pit|band|fill|downstand)' rasters /tmp/cs_<level>,
and the columns (COL=1 TAG=none ... /tmp/col_<level>, the floor's own 4 - 6 ft).  usage: python3 tools/plans/joint_check.py b5 b3 b2"""
import os, sys, numpy as np
from scipy import ndimage
N, X0 = 2544, -106
TMP = os.environ.get('TOPMAP', '/tmp')                     # (v2.8.3: where top_map wrote its rasters)
for lv in sys.argv[1:]:
    c = np.fromfile(f'{TMP}/cs_{lv}.con', np.int16).reshape(N, N); s = np.fromfile(f'{TMP}/cs_{lv}.stl', np.int16).reshape(N, N)
    M = c >= 0; col = np.fromfile(f'{TMP}/col_{lv}.stl', np.int16).reshape(N, N) >= 0; col = ndimage.binary_closing(np.pad(col, 40), np.ones((31, 31)))[40:-40, 40:-40]
    W = M | col
    print('=====', lv)
    for name, D in (('gap', (ndimage.binary_closing(np.pad(W, 30), np.ones((1, 23)))[30:-30, 30:-30] | ndimage.binary_closing(np.pad(W, 30), np.ones((23, 1)))[30:-30, 30:-30]) & ~W),
                    ('nib', M & ~(ndimage.binary_opening(W, np.ones((1, 15))) & ndimage.binary_opening(W, np.ones((6, 1))) | ndimage.binary_opening(W, np.ones((15, 1))) & ndimage.binary_opening(W, np.ones((1, 6)))))):
        lab, n = ndimage.label(D)
        for k, sl in enumerate(ndimage.find_objects(lab), 1):
            h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start; a = (lab[sl] == k).sum()
            if min(h, w) < 2 or a < 8 or (name == 'gap' and max(h, w) > 26): continue
            x, z = X0 + sl[1].start / 12, X0 + sl[0].start / 12
            if abs(x) > 98 or abs(z) > 98: continue
            print(f'{name} x {x:.2f}..{x + w / 12:.2f} z {z:.2f}..{z + h / 12:.2f} ({w}" x {h}")')
