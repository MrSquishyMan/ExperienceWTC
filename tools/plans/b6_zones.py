"""v2.19.1: where the air of the machine room and of the plenum (with its two shafts) is heard: boxes in plan, off the raster tools/plans/b6_paint.ts writes (its third argument: <tmp>/paint.pgm,
at El 246 and El 258), for the game's sounds (WTCPlant's zones).   python tools/plans/b6_zones.py <tmp>/paint.pgm data/tower_a/b6_zones.json   (seconds; after b6_paint.ts, when walls have moved)"""
import json, sys
import numpy as np
C, X0 = 0.25, -108
def raster(p):
    b = open(p, 'rb').read(); w = n = 864; return np.frombuffer(b[-w * n:], np.uint8).reshape(n, w)
def boxes(m):
    """squares of 1 ft, most of them in it, gathered greedily into the largest boxes"""
    k = 4; a = m.reshape(m.shape[0] // k, k, m.shape[1] // k, k).sum((1, 3)) >= 8; a = a.copy(); out = []
    while a.any():
        best = (0,); H = np.zeros(a.shape[1], int)
        for z in range(a.shape[0]):
            H = np.where(a[z], H + 1, 0); st = []
            for x in range(a.shape[1] + 1):
                h = H[x] if x < a.shape[1] else 0; s = x
                while st and st[-1][1] >= h:
                    s, q = st.pop()
                    if q * (x - s) > best[0]: best = (q * (x - s), s, z - q + 1, x, z + 1)
                st.append((s, h))
        if best[0] < 6: break
        _, x0, z0, x1, z1 = best; a[z0:z1, x0:x1] = False; out.append([X0 + x0, X0 + z0, X0 + x1, X0 + z1])
    return out
# (v2.19.13, the user: "i can hear the plenum sound on all of B4 - it shouldn't be coming through the slabs": up to B4's slab, El 262.7; higher only in the two shafts, where the slab is open)
R = []
for lev, y0, y1 in (('6', 241.8, 256), ('5', 256, 262.7)):
    r = raster(f'{sys.argv[1]}{lev}.pgm')
    for kind, v in (('room', 200), ('plenum', 120)):
        B = boxes(r == v); R += [{'kind': kind, 'x0': int(b[0]), 'z0': int(b[1]), 'x1': int(b[2]), 'z1': int(b[3]), 'y0': y0, 'y1': 274 if kind == 'plenum' and y0 == 256 and b[2] <= -67 else y1} for b in B]; print(f'El {y0} - {y1}: {kind}: {len(B)} boxes, {sum((b[2]-b[0])*(b[3]-b[1]) for b in B)} sq ft of {(r == v).sum() / 16:.0f}')
# (v2.20.7, the user: "FAI plenum sounds should continue up the shaft to the spaces on b4 (and ... follow up as we get to each floor)": B4's two fresh air intake plenums, each with the bay before the shaft it takes its air
#  down to B5 by: their walls' faces, data/tower_a/b4_walls.json)
for x0, z0, x1, z1 in ((-102, -89, -64, -21), (-64, -37, -50, -21), (-99, 21.75, -64, 102), (-64, 21, -50, 38)): R.append({'kind': 'plenum', 'x0': x0, 'z0': z0, 'x1': x1, 'z1': z1, 'y0': 262.7, 'y1': 274})
json.dump({'src': 'tools/plans/b6_zones.py, off the raster of tools/plans/b6_paint.ts', 'zones': R}, open(sys.argv[2], 'w', newline='\n'), indent=0)
