"""v2.21.10: what stood open round steel on B3 and B4, closed -> data/tower_a/b3_walls.json, b4_walls.json and their paint
  1. (the user: "concrete at the ends of the pits' beams cleaned up"): the pit beams' ends that stand out of the band's wall on B3, cased flush with the beam over them, had an open slot from their top to the casing, the hanger bare in it: now one plain block
  2. (the user: "framing connection aid plates were not cut to stubs"): the slots of the erection lugs in the block before columns 603, 703 and 803 (the lugs are knocked off: src/building/b4_tabs.ts), and the slots before the stubs of the seats' stiffeners
  3. the concrete across column 803 (b3_over_pits.py) cut round the plates in it
  python tools/plans/b3_pit_ends.py <solids.json>      (all solids as rows [x0, El0, z0, x1, El1, z1, tag, ...], built with this script's boxes or without them; run after b3_walls.py, b4_walls.py and b3_over_pits.py; again: the same)"""
import json, re, sys, numpy as np
put = lambda d: json.dumps(d, separators=(',', ':'), ensure_ascii=True).replace('],[', '],\n['); NOTE = ' (closed: the user, 2026-12-31)'
R = [r for r in json.load(open(sys.argv[1])) if not re.match(r'mech:|plumb:|elec:|fa:|arch:b[34]w:|arch:b5:edge', r[6]) and not re.search(r':(coat|line|glow)$', r[6]) and r[4] > 270 and r[1] < 285]; A = np.array([r[:6] for r in R])
def carve(q, O):
    """the box q less the boxes O, in few boxes"""
    X, Y, Z = (sorted({q[k], q[k + 3]} | {round(float(v), 5) for o in O for v in (o[k], o[k + 3]) if q[k] + .0015 < v < q[k + 3] - .0015}) for k in range(3)); G = np.ones((len(X) - 1, len(Y) - 1, len(Z) - 1), bool); mx, my, mz = ((np.array(v[1:]) + v[:-1]) / 2 for v in (X, Y, Z)); out = []
    for o in O: G[np.ix_((mx > o[0]) & (mx < o[3]), (my > o[1]) & (my < o[4]), (mz > o[2]) & (mz < o[5]))] = False
    while G.any():      # grown along x, then z, then El
        i, j, k = map(int, np.argwhere(G)[0]); a, b, c = i + 1, j + 1, k + 1
        while a < len(mx) and G[a, j, k]: a += 1
        while c < len(mz) and G[i:a, j, c].all(): c += 1
        while b < len(my) and G[i:a, b, k:c].all(): b += 1
        G[i:a, j:b, k:c] = False; v = [X[i], Y[j], Z[k], X[a], Y[b], Z[c]]
        if min(v[3] - v[0], v[4] - v[1], v[5] - v[2]) > .003: out.append([round(e, 5) for e in v])
    return out
class Level:
    def __init__(s, lv):
        s.lv = lv; s.P, s.Q = f'data/tower_a/{lv}_walls.json', f'data/tower_a/{lv}_paint.json'; s.raw = open(s.P, encoding='utf-8').read(); s.D = json.loads(s.raw); s.praw = open(s.Q, encoding='utf-8').read(); s.C = json.loads(s.praw)['boxes']; D = s.D; s.of = {k: tuple(D['boxes'][int(k)][:6]) for k in json.loads(s.praw)['split']}; assert len(s.C) == 2 * len(D['boxes'])
        mine = [n for n, v in enumerate(D['srcs']) if v.endswith(NOTE)]; keep = [i for i, b in enumerate(D['boxes']) if b[7] not in mine]; s.code = [s.C[2 * i:2 * i + 2] for i in keep]; D['boxes'] = [D['boxes'][i] for i in keep]
    def fill(s, q, kind, src, on_steel=True):
        src += NOTE
        if src not in s.D['srcs']: s.D['srcs'].append(src)
        n = s.D['srcs'].index(src); hit = np.where(((A[:, :3] < np.array(q[3:]) - .0005) & (A[:, 3:] > np.array(q[:3]) + .0005)).all(1))[0]
        new = carve(q, [A[i] for i in hit] + [b[:6] for b in s.D['boxes'] if all(b[k] < q[k + 3] - .0005 and b[k + 3] > q[k] + .0005 for k in range(3))]); s.D['boxes'] += [b + [kind, n] for b in new]; s.code += ['00'] * len(new); return len(new)
    def snap(s, like):
        """the pieces put in (their source holds `like`) take their neighbours' own edges, where these differ by less than 1/64": else two faces lie in one another by a hair"""
        n = 0; V = s.D['boxes']; A2 = np.array([b[:6] for b in V], float); own = [i for i, b in enumerate(V) if any(q in s.D['srcs'][b[7]] for q in like)]
        mine = set(own)
        for i in own:
            for k in range(6):
                o = [j for j in range(3) if j != k % 3]; v = A2[i, k]; near = np.where((np.abs(A2[:, [k % 3, k % 3 + 3]] - v) < .0013).any(1) & (A2[:, o] < A2[i, [j + 3 for j in o]] + .002).all(1) & (A2[:, [j + 3 for j in o]] > A2[i, o] - .002).all(1))[0]
                near = [j for j in near if j not in mine] or [j for j in near if j < i]
                if not near: continue
                w = min((float(A2[j, q]) for j in near for q in (k % 3, k % 3 + 3)), key=lambda w: abs(w - v))
                if w != v: V[i][k] = w; A2[i, k] = w; n += 1
        print(s.lv, 'edges brought onto their neighbours\'', n)
    def write(s):
        at = {tuple(b[:6]): i for i, b in reversed(list(enumerate(s.D['boxes'])))}; q = json.loads(s.praw); j0 = s.praw.index('{', s.praw.index('"split"') + 7); split = s.praw[j0:json.JSONDecoder().raw_decode(s.praw, j0)[1]]; assert s.praw.count(split) == 1      # (the paint's `split` goes by the boxes' numbers)
        open(s.P, 'w', encoding='utf-8', newline='\n').write(put(s.D) + s.raw[len(s.raw.rstrip('\n')):]); open(s.Q, 'w', encoding='utf-8', newline='\n').write(s.praw.replace(split, json.dumps({str(at[s.of[k]]): v for k, v in q['split'].items()}, separators=(',', ':'))).replace(s.C, ''.join(s.code))); print(s.lv, len(s.D['boxes']), 'boxes')
B3, B4 = Level('b3'), Level('b4'); D = B3.D
# ---- 1
OLD = next(i for i, v in enumerate(D['srcs']) if "a pit beam's end" in v and not v.endswith(NOTE))
for x0, x1, z0, z1 in [(a, b, -23.54, -23.13) for a, b in ((-45.14, -43.94), (22.94, 24.14), (43.94, 45.14))] + [(a, b, 23.12, 23.54) for a, b in ((-45.14, -43.94), (-26.39, -25.19), (25.19, 26.39), (46.19, 47.39))]:
    B = [b for b in D['boxes'] if b[7] == OLD and b[0] > x0 - .02 and b[3] < x1 + .02 and b[2] > z0 - .02 and b[5] < z1 + .02]; assert len(B) > 9, (x0, z0)
    print('beam end', x0, z0, B3.fill([min(b[0] for b in B), 280.3, min(b[2] for b in B), max(b[3] for b in B), max(b[4] for b in B), max(b[5] for b in B)], 'edge', D['srcs'][OLD] + '; one block up to the beam\'s own concrete, its hanger cast in'), 'boxes')
# ---- 2
wrap = lambda L, c: next(v for v in L.D['srcs'] if re.search(rf'column {c}: 3" block', v))
for c, x0, x1, z0, z1 in (('603', -24.5, -24.334, -25.334, -24.416), ('703', -13.292, -13.167, -6.0413, -3.791), ('803', -13.375, -13.167, 4.416, 6.6665)): print('lugs of', c, B3.fill([x0, 276.24, z0, x1, 277.88, z1], 'cmu', wrap(B3, c) + '; before the erection lugs, knocked off'), 'boxes')
#    the slots before the stubs that can be seen: the stub's box, the way out, the block's face
for L, c, q in ((B4, '903', [-24.12, 271.31, 23.833, -24.05, 272.30, 23.92]), (B4, '1004', [-3.50, 271.80, 38.77, -3.417, 272.62, 38.82]), (B4, '704', [-3.56, 271.29, -3.73, -3.417, 272.54, -3.61]),
                (B3, '805', [14.51, 281.39, 7.12, 14.57, 282.61, 7.208]), (B3, '807', [66.47, 281.30, 7.12, 66.54, 282.59, 7.208]), (B3, '908', [66.53, 280.98, 23.833, 66.60, 282.27, 23.92]), (B3, '903', [-24.15, 280.98, 23.833, -24.09, 282.29, 23.92]), (B3, '603', [-24.66, 280.98, -23.92, -24.59, 282.25, -23.833])):
    try: s = wrap(L, c)
    except StopIteration: s = f'column {c}: 3" block round it'
    print('stub at', c, L.lv, L.fill(q, 'grout', s + "; before the stub of a seat's stiffener"), 'boxes')
# ---- 3
v = 'A-A-13 rev 9, S-A-13: the concrete of the beam between columns 703 and 803 goes on across 803 to the south wall\'s (the user, 2026-12-31: "as elsewhere")'
if v in D['srcs']:      # (b3_over_pits.py's one box)
    n = D['srcs'].index(v); L = [i for i, b in enumerate(D['boxes']) if b[7] == n]; B3.code = [c for i, c in enumerate(B3.code) if i not in L]; D['boxes'] = [b for b in D['boxes'] if b[7] != n]
print('across 803', B3.fill([-13.375, 282.07, 4.125, -13.084, 283.625, 6.948], 'edge', v), 'boxes')
B3.snap((NOTE, 'before the stub of', 'goes on across 803')); B4.snap((NOTE, 'before the stub of'))
B3.write(); B4.write()
