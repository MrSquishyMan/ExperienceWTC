"""v2.20.2 (as a module: v2.21.1): which faces of a level's masonry look into which space, and the finish each has there (A-A-4 rev 19) -> data/tower_a/b4_paint.json, b3_paint.json (b6_walls.ts reads them as B6's: two
letters a piece, two bits a side: +x, -x, +z, -z; 1 glazed face block, 2 painted masonry, 3 cement parging, 0 unfinished).
A level of one storey: the plan 2'-0" over its floor, the doors shut and what is hung open closed, tells the spaces apart: each is filled from a point in it; a face belongs to the space before it.  A wall that
passes from one space into another is cut there (`split`).  Used by b4_paint.py and b3_paint.py: [picture.png [out.json]]"""
import json, os, sys
import numpy as np
from scipy import ndimage
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))).replace('\\', '/') + '/'
C = 103.583
R, O, N = 12, -107., 214 * 12                          # cells of 1"
CORR, PAINTED, PARGE, BARE = 1, 2, 3, 0
E_ = lambda f, i=0.: C - f - i / 12
def paint(walls, out, FL, seeds, shut, src):
    """walls, out: the two files; seeds: (name, finish, [(E, N) in feet, ...]); shut: what is hung or stands open, closed: boxes (x0, z0, x1, z1); the plan is taken 2'-0" over the floor"""
    W = json.load(open(ROOT + walls, encoding='utf-8')); H = FL + 2
    G = np.zeros((N, N), np.uint8)                         # [z, x]: 1 something stands
    ix = lambda v: int(round((v - O) * R))
    def fill(x0, z0, x1, z1, G=G): G[max(0, ix(z0)):ix(z1), max(0, ix(x0)):ix(x1)] = 1
    for b in W['boxes']:
        if b[1] < H < b[4] or b[6] == 'cmu' and b[4] < H and b[4] > FL + .3: fill(b[0], b[2], b[3], b[5])
    for ax, n, u0, u1 in W['openings']: fill(*((u0, n - .1, u1, n + .15) if ax == 'x' else (n - .1, u0, n + .15, u1)))      # (v2.20.3: open to the sub-grade: the room's air ends there)
    for p in W['prisms']:
        if min(q[1] for q in p['pts']) < H < max(q[1] for q in p['pts']) and p['axis'] in 'xz':
            u0, u1 = min(q[0] for q in p['pts']), max(q[0] for q in p['pts']); fill(u0, p['n'][0], u1, p['n'][1]) if p['axis'] == 'x' else fill(p['n'][0], u0, p['n'][1], u1)
    xs = (np.arange(N) + .5) / R + O; X, Z = np.meshgrid(xs, xs)
    for p in W['polys']:                                   # (the slanting walls: convex)
        q = np.array(p['pts']); s = np.sign(np.sum(q[:, 0] * np.roll(q[:, 1], -1) - np.roll(q[:, 0], -1) * q[:, 1])); t = np.ones_like(G, bool)
        for a, b in zip(q, np.roll(q, -1, 0)): t &= s * ((b[0] - a[0]) * (Z - a[1]) - (b[1] - a[1]) * (X - a[0])) >= 0
        G[t] = 1
    for d in W['doors']:
        a, h = d['w'] / 2 + .3, d['n']; fill(d['m'] - a, h[0], d['m'] + a, h[1]) if d['axis'] == 'x' else fill(h[0], d['m'] - a, h[1], d['m'] + a)
    for q in shut: fill(*q)
    L, n = ndimage.label(G == 0)
    def at(e, no): v = L[ix(C - no), ix(C - e)]; assert v, f'the seed at E {e}, N {no} is in a wall'; return v
    kind = np.zeros(n + 1, np.uint8); seen = {}
    for name, k, pts in seeds:
        for p in pts:
            v = at(*p); assert kind[v] in (0, k), f'{name} runs into {seen.get(v)}'; kind[v] = k; seen[v] = name
        print(f'{name}: {sum((L == v).sum() for v in {at(*p) for p in pts}) / R / R:.0f} sq ft')
    K = kind[L]; AIR = (G == 0)
    def look(ax, sg, f, u0, u1):
        """along a face (its plane f across ax, looking to sg) from u0 to u1: the finish before each inch, -1 where something stands against it"""
        i = ix(f) + (0 if sg > 0 else -1); a, b = ix(u0), max(ix(u0) + 1, ix(u1)); out = np.full(b - a, -1)
        for d in (2, 1, 0):                                # (the nearest air within 3")
            j = i + sg * d; s, air = (K[a:b, j], AIR[a:b, j]) if ax == 0 else (K[j, a:b], AIR[j, a:b]); out = np.where(air, s.astype(int), out)
        return out
    # (v2.21.7: behind the bracing's plates a wall stands in two depths: the deeper one has its room's air before it only higher up; the parged rooms are looked at again 6'-6" over the floor)
    K2, AIR2 = np.zeros_like(K), np.zeros_like(AIR)
    if any(k == PARGE for _, k, _ in seeds):
        G2 = np.zeros((N, N), np.uint8); y = FL + 6.5
        for b in W['boxes']:
            if b[1] < y < b[4]: fill(b[0], b[2], b[3], b[5], G2)
        for p in W['prisms']:
            if min(q[1] for q in p['pts']) < y < max(q[1] for q in p['pts']) and p['axis'] in 'xz':
                u0, u1 = min(q[0] for q in p['pts']), max(q[0] for q in p['pts']); fill(*((u0, p['n'][0], u1, p['n'][1]) if p['axis'] == 'x' else (p['n'][0], u0, p['n'][1], u1)), G2)
        AIR2 = (G2 == 0) & (ndimage.binary_dilation(K == PARGE, iterations=30))      # (no farther than 2'-6" from what is that room's below)
        K2[AIR2] = PARGE
    def deep(ax, sg, f, u0, u1):
        i = ix(f) + (0 if sg > 0 else -1); a, b = ix(u0), max(ix(u0) + 1, ix(u1)); s, air = (K2[a:b, i], AIR2[a:b, i]) if ax == 0 else (K2[i, a:b], AIR2[i, a:b]); return np.where(air, s.astype(int), -1)
    SIDES = [(0, 1), (0, -1), (2, 1), (2, -1)]; hexa = lambda c: f'{c:02x}'
    def most(v): v = v[v >= 0]; return int(np.bincount(v, minlength=4).argmax()) if len(v) else 0
    def side(b, ax, sg):
        f = b[3 + ax] if sg > 0 else b[ax]; v = look(ax, sg, f, b[2 - ax], b[5 - ax])
        return most(v) if (v >= 0).any() or b[4] < FL + 5 else most(deep(ax, sg, f, b[2 - ax], b[5 - ax]))
    def code(b): return sum(side(b, ax, sg) << (2 * i) for i, (ax, sg) in enumerate(SIDES))
    boxes, split, tally = [], {}, np.zeros(4)
    for n_, b in enumerate(W['boxes']):
        if b[6] not in ('cmu', 'grout', 'edge'): boxes.append('00'); continue
        c = code(b)
        if b[6] == 'edge': c = sum((c >> 2 * i & 3) << 2 * i for i in range(4) if (c >> 2 * i & 3) != PAINTED)      # (v2.20.5: a casing's face in a painted wall is concrete, as the casings are)
        boxes.append(hexa(c))
        for i, (ax, sg) in enumerate(SIDES): tally[c >> (2 * i) & 3] += (b[5 - ax] - b[2 - ax]) * (b[4] - b[1])
        for ax in (0, 2):                                  # does it pass from one finish into another?  (v2.21.4: on either side: the wall between B3's toilets does on both)
            o = 2 - ax; cuts = set()
            for sg in (1, -1):
                v = look(ax, sg, b[3 + ax] if sg > 0 else b[ax], b[o], b[3 + o])
                if len(v) < 5: continue
                i = np.where(v >= 0)[0]; w = v[np.array([i[np.abs(i - q).argmin()] for q in range(len(v))])] if len(i) else v; cut = [q for q in range(1, len(w)) if w[q] != w[q - 1]]
                if cut and min(np.diff([0, *cut, len(w)])) >= 2: cuts |= {q for q in cut if all(abs(q - r) >= 2 for r in cuts)}
            if cuts:
                pts = [b[o], *[round((ix(b[o]) + q) / R + O, 4) for q in sorted(cuts)], b[3 + o]]; part = []
                for p0, p1 in zip(pts, pts[1:]): q = list(b); q[o], q[3 + o] = p0, p1; part.append(hexa(code(q)))
                split[str(n_)] = {'ax': o, 'at': pts[1:-1], 'code': ''.join(part)}; break
    prisms = [hexa(sum(most(look(2 if p['axis'] == 'x' else 0, sg, max(p['n']) if sg > 0 else min(p['n']), min(q[0] for q in p['pts']), max(q[0] for q in p['pts']))) << (2 * i) for i, sg in enumerate((1, -1)))) if p['kind'] in ('cmu', 'grout') and p['axis'] in 'xz' else '00' for p in W['prisms']]
    polys = []
    for p in W['polys']:                                   # (bits: toward the southeast, toward the northwest)
        q = np.array(p['pts']); m = q.mean(0); c = 0
        for i, s in enumerate((1, -1)): z, x = ix(m[1] + s * .45), ix(m[0] + s * .45); c |= int(K[z, x]) << (2 * i)
        polys.append(hexa(c))
    json.dump({'src': src, 'boxes': ''.join(boxes), 'prisms': ''.join(prisms), 'polys': ''.join(polys), 'split': split}, open(ROOT + out if len(sys.argv) < 3 else sys.argv[2], 'w', encoding='utf-8', newline='\n'))
    print('faces, sq ft: unfinished, glazed, painted, parged', np.round(tally).astype(int).tolist(), '; cut', len(split))
    if len(sys.argv) > 1:
        from PIL import Image
        P = np.array([[90, 90, 90], [240, 220, 150], [150, 200, 240], [170, 230, 170], [30, 30, 30]], np.uint8); Image.fromarray(P[np.where(AIR, K, 4)]).resize((1400, 1400), 0).save(sys.argv[1])
