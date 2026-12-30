"""v2.20.18 (the user: "the opening extends out from under the wall"): every place of a floor where one would look down, as built (after every later cut: ducts, pipes, conduits), against the walls that stand on it.
usage: ALL=1 node <tmp>/b6_dump.mjs <tmp>/b4_all.json 260 276 ; python tools/plans/floor_voids.py <tmp>/b4_all.json 264 [least square feet]
A void a walking person comes to (doors count as open) and a void that runs out from under a wall on its room side are listed; what is a stair, a grating or a pit has to be known by the reader."""
import json, sys
import numpy as np
from scipy import ndimage as nd
D = json.load(open(sys.argv[1])); EL = float(sys.argv[2]); LEAST = float(sys.argv[3]) if len(sys.argv) > 3 else 0.02; G = 1 / 24; R = 104.6; N = int(2 * R / G); ix = lambda v: int(round((v + R) / G))
def mask(lo, hi, want):
    """cells that have something of `want` between the two elevations"""
    m = np.zeros((N, N), bool)
    for q in D:
        if q[4] <= lo or q[1] >= hi or not want(q[6]): continue
        if q[8]:      # (turned or cut pieces: their box in the plan would cover too much: only small ones count by their box)
            if (q[3] - q[0]) * (q[5] - q[2]) > 4: continue
        a, b, c, d = (min(N, max(0, ix(q[k]))) for k in (0, 3, 2, 5)); m[c:d, a:b] = True
    return m
floor = mask(EL - 0.9, EL + 0.05, lambda t: True); wall = mask(EL + 0.3, EL + 1.2, lambda t: t.startswith(('arch:b4w', 'arch:b6w', 'arch:b3w', 'arch:b2w', 'col:', 'arch:wrap')))
void = ~floor & ~wall; free = ~wall; lab, n = nd.label(free); big = np.argmax(np.bincount(lab[free & floor])) if n else 0
v, k = nd.label(void & (lab == big)); out = []
for i, s in enumerate(nd.find_objects(v), 1):
    a = (v[s] == i).sum() * G * G
    if a >= LEAST: out.append((round(a, 2), [round(s[1].start * G - R, 2), round(s[1].stop * G - R, 2)], [round(s[0].start * G - R, 2), round(s[0].stop * G - R, 2)]))
print(len(out), 'places in the rooms one can look down (sq ft, x, z):'); [print(' ', *o) for o in sorted(out, reverse=True)]
