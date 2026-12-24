"""v2.15.4: block too thin to be block: a strip of a wythe under 2 7/8" that stands against the face of a beam's or a slab's concrete with no block before or behind it (the user: "you cant just cover it
with a sliver of a texture"; it is concrete, the block starts on the concrete's top).  b6_walls.py makes concrete of what `skins` finds.   python tools/plans/b6_skins.py <b6_solids.json>; none is a pass"""
import json, re, sys
import numpy as np
CAST = re.compile(r'arch:b5:(slab|casing|hh|band|collar)')

def skins(boxes, conc):
    """boxes: [x0, y0, z0, x1, y1, z1, kind, ...]; conc: the same six numbers of the cast concrete -> [(index, thickness)]"""
    C = np.array(conc + [b[:6] for b in boxes if b[6] == 'edge'], float); K = [i for i, b in enumerate(boxes) if b[6] in ('cmu', 'insul')]
    M = np.array([boxes[i][:6] for i in K], float); kind = np.array([boxes[i][6] for i in K]); out = []
    def on(A, b, ax, side):
        """do pieces of A cover more than a third of the box's face `side` across `ax`"""
        o = 2 - ax; A = A[np.abs(A[:, ax] - b[ax + 3]) < .012 if side else np.abs(A[:, ax + 3] - b[ax]) < .012]
        a = np.clip(np.minimum(A[:, o + 3], b[o + 3]) - np.maximum(A[:, o], b[o]), 0, None) * np.clip(np.minimum(A[:, 4], b[4]) - np.maximum(A[:, 1], b[1]), 0, None)
        return a.sum() > (b[o + 3] - b[o]) * (b[4] - b[1]) / 3
    for n, i in enumerate(K):
        v = M[n]
        for ax in (0, 2):
            t = v[ax + 3] - v[ax]
            if t > (2.9 if kind[n] == 'cmu' else 1.9) / 12: continue
            if (on(C, v, ax, 0) or on(C, v, ax, 1)) and not any(on(M[kind == kind[n]], v, ax, z) for z in (0, 1)): out.append((i, t)); break
    return out

if __name__ == '__main__':
    W = json.load(open(__file__.replace('\\', '/').rsplit('/tools/', 1)[0] + '/data/tower_a/b6_walls.json'))
    R = skins(W['boxes'], [q[:6] for q in json.load(open(sys.argv[1])) if CAST.match(q[6])])
    for i, t in R: print(round(t * 12, 2), W['boxes'][i][:7], W['srcs'][W['boxes'][i][7]][:80])
    print('skins of block over concrete:', len(R))
