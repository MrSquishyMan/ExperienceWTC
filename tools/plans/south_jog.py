"""v2.20.6: B5's part of the south outer wall under B4's part that stands out (tools/plans/b4_walls.py): from E 149'-10 1/2" to the plant's stair, E 122'-0", it ends at El 257'-0", where the wall
that stands 5" further out begins (A-A-9 rev 9, clouded: "line of wall above at El. 257'-0""; the user, 2026-12-28).  Edits data/tower_a/b6_walls.json; a second run changes nothing.
Each piece keeps its paint (b6_paint.json)."""
import json, os
P = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'data/tower_a/b6_walls.json')
J = json.load(open(P, encoding='utf-8')); C = 103.583; X0, X1, Y = round(C - 149 - 10.5 / 12, 5), round(C - 122, 5), 257.
PP = P.replace('b6_walls', 'b6_paint'); Q = json.load(open(PP, encoding='utf-8')); out, code, new, n = [], [], {}, 0
for k, q in enumerate(J['boxes']):
    c = Q['boxes'][2 * k:2 * k + 2]
    if not (J['srcs'][q[7]].startswith('Outer wall, south:') and q[2] > C + 1.2 and q[0] < X1 - 1e-4 and q[3] > X0 + 1e-4 and q[4] > Y + 1e-4): new[k] = len(out); out.append(q); code.append(c); continue
    n += 1; a, y0, z0, b, y1, z1, *r = q; m = len(out)
    if a < X0: out.append([a, y0, z0, X0, y1, z1, *r])
    if b > X1: out.append([X1, y0, z0, b, y1, z1, *r])
    if y0 < Y: out.append([max(a, X0), y0, z0, min(b, X1), Y, z1, *r])
    code += [c] * (len(out) - m)
# (the block cut on a slant round the bracing: the same line; pieces whose paint goes by their own number)
def low(p):
    o = []
    for (x0, a), (x1, b) in zip(p, p[1:] + p[:1]):
        if a <= Y + 1e-6: o.append([x0, a])
        if (a - Y) * (b - Y) < -1e-9: o.append([round(x0 + (x1 - x0) * (Y - a) / (b - a), 4), Y])
    return o if len(o) > 2 and max(v for _, v in o) - min(v for _, v in o) > 0.02 else None
pr, pc = [], []; mid = lambda p: (min(v[0] for v in p['pts']) + max(v[0] for v in p['pts'])) / 2
for k, p in enumerate(J['prisms']):
    c = Q['prisms'][2 * k:2 * k + 2]
    if p['axis'] == 'x' and p['n'][1] > C + 1.2 and J['srcs'][p['src']].startswith('Outer wall, south:') and X0 < mid(p) < X1 and max(v[1] for v in p['pts']) > Y + 1e-4:
        n += 1; q = low(p['pts'])
        if q: pr.append(dict(p, pts=q)); pc.append(c)
    else: pr.append(p); pc.append(c)
J['prisms'] = pr; Q['prisms'] = ''.join(pc)
J['boxes'] = out; print(n, 'pieces cut,', len(out), 'boxes'); Q['boxes'] = ''.join(code)
if n:
    Q['split'] = {str(new[int(k)]): v for k, v in Q['split'].items()}      # (no cut piece has one: KeyError else)
    open(P, 'w', encoding='utf-8', newline='\n').write(json.dumps(J, separators=(',', ':'), ensure_ascii=True).replace('],[', '],\n['))
    open(PP, 'w', encoding='utf-8', newline='\n').write(json.dumps(Q, separators=(',', ':'), ensure_ascii=True))
