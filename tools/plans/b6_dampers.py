"""v2.15.26: the automatic louvre dampers (A.L.D.) in the openings of B6's fresh air plenum -> data/tower_a/b6_dampers.json (src/building/dampers.ts builds them).
Sizes and air: M-A-2 rev 4, at each opening; what they are: M-A-158 rev 1 ("auto louver dampers": blades on axles, turning against one another), M-A-5 rev 5, sections S5-3, S5-4: in the wall's thickness, on
the block sill; where two are noted the one over the other, MIN on top (S5-3 at ACS-S5-3: 2'-6" over 2'-0").  The clear openings are measured in the walls as built (data/tower_a/b6_walls.json).
usage: python tools/plans/b6_dampers.py <b6_solids.json from tools/plans/b6_dump.ts>"""
import json, re, sys
ROOT = __file__.replace('\\', '/').rsplit('/tools/', 1)[0] + '/' if '/tools/' in __file__.replace('\\', '/') else './'
C = 103.583
def E(f, i=0.): return C - f - i / 12
N = E
# the unit, the wall's axis, a point in its depth (the 6" block's middle), the side the plenum is on, a point in the opening (along, El), the dampers from the top: width, height, air (CFM), which
A = [('VS-S5-1', 'z', None, 1, N(191, 4), 246, [(13, 6.5, 51320, '')]), ('VS-S5-2', 'z', None, 1, N(169, 10), 246, [(6, 1, 4250, 'MIN'), (6, 3, 10605, 'VAR')]), ('ACS-S5-1', 'z', None, 1, N(155, 10), 246, [(6, 2.5, 8735, 'MIN'), (6, 3, 10605, 'VAR')]),
     ('VS-S5-3', 'x', 'N', 1, E(157, 1), 246, [(7, 6.5, 50830, '')]), ('VS-S5-4', 'x', 'N', 1, E(138, 6), 246, [(12, 7, 49720, '')]), ('ACS-S5-2', 'x', 'N', 1, E(118, 5), 246, [(6, 4, 13800, '')]),
     ('VS-S5-5', 'x', 'N', 1, E(90, 6), 246, [(12, 7, 49530, 'MIN'), (12, 1, 5500, 'VAR')]), ('ACS-S5-3', 'x', 'N', 1, E(71, 8), 246, [(5, 2.5, 7440, 'MIN'), (5, 2, 5500, 'VAR')]),
     ('VS-S5-S11', 'x', 'N', 1, E(47, 10), 246, [(15, 5, 55000, 'MIN'), (15, 3.5, 40000, 'VAR')]), ('VS-S5-6', 'x', 'N', 1, E(24, 2), 246, [(16, 6, 57530, 'MIN'), (16, 1.5, 15970, 'VAR')]),
     ('ACS-S5-S7', 'x', (N(131, 6), N(130, 6)), -1, E(27, 4), 247, [(9, 2, 10650, 'MIN'), (9, 3, 15970, 'VAR')]), ('ACS-S5-S6', 'x', (N(86, 6), N(85, 6)), 1, E(50, 9), 247, [(15, 3, 26700, 'MIN'), (15, 4.5, 40000, 'VAR')]),
     ('VS-S5-11', 'x', (N(63, 9), N(62, 9)), -1, E(198, 11), 246, [(5.5, 5.5, 25000, '')]), ('VS-S5-10', 'x', (N(63, 9), N(62, 9)), -1, E(180, 3), 246, [(15, 6, 60300, '')]),
     ('VS-S5-9A', 'x', 'S', -1, E(156), 248, [(13, 10, 87000, '')]), ('VS-S5-9A / 9B', 'x', 'S', -1, E(134), 248, [(7.5, 10, 46330, ''), (133 / 12, 10, 60000, '')]),
     ('VS-S5-9B / 9C', 'x', 'S', -1, E(113), 248, [(151 / 12, 10, 73330, ''), (67 / 12, 10, 34330, '')]), ('VS-S5-9C', 'x', 'S', -1, E(101), 248, [(82 / 12, 10, 47800, '')]), ('VS-S5-9C, east', 'x', 'S', -1, E(94), 248, [(7.25, 10, 51200, '')]),
     ('ACS-S5-5', 'x', 'S', -1, E(71, 2), 247, [(9, 3, 16445, 'MIN'), (9, 4, 21180, 'VAR')]), ('VS-S5-8', 'x', 'S', -1, E(47, 10), 247, [(15, 8, 73500, '')]),
     ('VS-S5-7', 'x', (N(64, 7), N(63, 7)), -1, E(28, 11), 246, [(7, 1, 7020, 'MIN'), (7, 5, 21180, 'VAR')])]
B = json.load(open(ROOT + 'data/tower_a/b6_walls.json', encoding='utf-8')); S = [q for q in json.load(open(sys.argv[1], encoding='utf-8')) if not q[6].startswith(('arch:b5:guard', 'slurry'))]      # (the slurry wall runs askew: its box covers half the site)
print(len(A), 'openings'); out = []
def clear(k, n, u, y, SOL):
    """the free rectangle round (u, y) in the wall's depth n: first along, then up and down over its whole width"""
    w = 2 - k; at = lambda q, lo, hi, a, b: q[k] < n[1] - .02 and q[k + 3] > n[0] + .02 and q[w] < hi and q[w + 3] > lo and q[1] < b and q[4] > a; L = [q for q in SOL if q[k] < n[1] - .02 and q[k + 3] > n[0] + .02]
    row = [q for q in L if q[1] < y < q[4]]; u0 = max(q[w + 3] for q in row if q[w + 3] <= u); u1 = min(q[w] for q in row if q[w] >= u)
    col = [q for q in L if q[w] < u1 - .02 and q[w + 3] > u0 + .02]; y0 = max(q[4] for q in col if q[4] <= y); y1 = min(q[1] for q in col if q[1] >= y)
    row = [q for q in L if q[1] < y1 - .02 and q[4] > y0 + .02]; return max(q[w + 3] for q in row if q[w + 3] <= u), min(q[w] for q in row if q[w] >= u), y0, y1
SOL = [b[:6] for b in B['boxes']] + [q[:6] for q in S]
for name, ax, wall, side, u, y, D in A:
    k = 2 if ax == 'x' else 0; n = (N(146, 6.5), N(145, 6.5)) if wall == 'N' else (N(61, 7.5), N(60, 7.5)) if wall == 'S' else wall or (E(195, 3), E(194, 3)); n = tuple(sorted(n)); m = sum(n) / 2; u0, u1, y0, y1 = clear(k, (m - .23, m + .23), u, y, SOL)      # (in the depth of the frame)
    beside = len(D) > 1 and D[0][3] == '' and D[0][1] == D[1][1]; W, H = (sum(d[0] for d in D), D[0][1]) if beside else (D[0][0], sum(d[1] for d in D))
    print(f"{name:16s} clear {u1 - u0:6.2f} x {y1 - y0:5.2f} ft, noted {W:6.2f} x {H:5.2f}; El {y0:.2f} .. {y1:.2f}", '' if abs(u1 - u0 - W) < .15 and abs(y1 - y0 - H) < .15 else '   <- differs')
    out.append(dict(name=name, axis=ax, n=[round(v, 4) for v in n], side=side, u=[round(u0, 4), round(u1, 4)], y=[round(y0, 4), round(y1, 4)], beside=beside, alds=[dict(w=round(d[0], 4), h=d[1], cfm=d[2], kind=d[3]) for d in D]))
open(ROOT + 'data/tower_a/b6_dampers.json', 'w', encoding='utf-8', newline='\n').write(json.dumps(dict(_source='tools/plans/b6_dampers.py (M-A-2 rev 4, M-A-158 rev 1, M-A-5 rev 5)', openings=out), separators=(',', ':')).replace('},{"name"', '},\n{"name"'))
