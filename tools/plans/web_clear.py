"""B6's and B5's walls round B4's beams made right (v2.20.3; the user, 2026-12-28: "its caused you to put walls in the webbing of tons of beams which is not allowed"; RULES 177):
  * under and beside a cased beam (tools/plans/b4_concrete.py CASED) the wall ends at the casing;
  * along an uncased beam no block stands between its flanges: the wall goes up beside the flanges' edges;
  * where a wall or a column's block crosses a beam, the opening round it is closed with grout, no block.
usage: python tools/plans/web_clear.py <all.json>        (ALL=1 tools/plans/b6_dump.ts <all.json> 240 276; run again after b6_walls.py / b6_paint.ts: what is right already is left as it is)
Each piece keeps its paint (data/tower_a/b6_paint.json), so that both files stay of one make."""
import collections, json, os, re, sys
ROOT = os.path.dirname(os.path.abspath(__file__)) + '/../../data/tower_a/'
W, P = (json.load(open(ROOT + f, encoding='utf-8')) for f in ('b6_walls.json', 'b6_paint.json')); CAS = [(b['x0'] - .006, b['bot'] - .0002, b['z0'] - .006, b['x1'] + .006, b['top'], b['z1'] + .006) for b in json.load(open(ROOT + 'b4_concrete.json'))['boxes'] if b['tag'] == 'casing']
F = collections.defaultdict(list)
for s in json.load(open(sys.argv[1], encoding='utf-8')):
    m = re.match(r'str:b4:beam:(\w+):(tf|bf|web)$', s[6])
    if m: F[m[1]].append((m[2], s[:6]))
def over(a, b, e=1e-4): return all(a[k] < b[3 + k] - e and b[k] < a[3 + k] - e for k in range(3))
def minus(r, o):
    """a box less a box"""
    if not over(r, o): return [r]
    out, c = [], list(r)
    for k in (1, 0, 2):
        if o[k] - c[k] > 1e-4: p = c[:]; p[3 + k] = o[k]; out.append(p); c[k] = o[k]
        if c[3 + k] - o[3 + k] > 1e-4: p = c[:]; p[k] = o[3 + k]; out.append(p); c[3 + k] = o[3 + k]
    return out
POCK = []                                                    # each beam's two pockets, between the flanges, web to edge
for n, L in F.items():
    for kind, w in L:
        if kind != 'web': continue
        a = 0 if w[3] - w[0] > w[5] - w[2] else 2; b = 2 - a; c = (w[b] + w[3 + b]) / 2; fl = {k: [f for t, f in L if t == k and f[b] < c < f[3 + b] and f[a] < w[3 + a] and f[3 + a] > w[a]] for k in ('bf', 'tf')}
        if not fl['bf']: continue
        t0, t1 = min(f[b] for f in fl['bf']), max(f[3 + b] for f in fl['bf']); y0, y1 = max(f[4] for f in fl['bf']), min([f[1] for f in fl['tf']] or [w[4]])
        for p0, p1 in ((t0, w[b]), (w[3 + b], t1)):
            q = [0, y0, 0, 0, y1, 0]; q[a], q[3 + a], q[b], q[3 + b] = w[a], w[3 + a], p0, p1; POCK.append((n, a, q))
GROUT = next((i for i, s in enumerate(W['srcs']) if s.startswith('the joint round the steel')), None); near = [i for i, b in enumerate(W['boxes']) if b[4] > 260.9 and b[1] < 262.8]; plan = collections.defaultdict(list); T = collections.Counter()
for n, a, q in POCK:
    hit = sorted((W['boxes'][i][a], W['boxes'][i][3 + a], i) for i in near if W['boxes'][i][6] != 'fire' and over(W['boxes'][i], q)); run = []
    for u0, u1, i in hit:
        if run and u0 < run[-1][1] + .02: run[-1][1] = max(run[-1][1], u1); run[-1][2].append(i)
        else: run.append([u0, u1, [i]])
    for u0, u1, I in run:
        along = min(u1, q[3 + a]) - max(u0, q[a]) > (.7 if any(re.search(r'details A/8|3" block round', W['srcs'][W['boxes'][i][7]]) for i in I) else 1.2)      # (a wall up to 1'-0" and its parging, or a 3" wrap, that crosses; else it runs along the beam)
        for i in I: plan[i].append((q, along))
        if along: T[f'{n}: {min(u1, q[3 + a]) - max(u0, q[a]):.1f} ft along'] += 1
boxes, codes, split, parent, tally = [], [], {}, [], collections.Counter()
for i, b in enumerate(W['boxes']):
    code = P['boxes'][2 * i:2 * i + 2]; sp = P['split'].get(str(i)); R = [(list(b[:6]), b[6], b[7])]
    if b[4] > 260.9 and b[1] < 262.8:
        for c in CAS:
            if over(b, c): R = [(r, k, s) for q, k, s in R for r in minus(q, c)]; tally['cut at a casing'] += 1
        for q, along in plan.get(i, []):
            new = []
            for r, k, s in R:
                if not over(r, q): new.append((r, k, s)); continue
                new += [(t, k, s) for t in minus(r, q)]
                if along: tally['taken out of a web'] += 1
                elif k == 'cmu': new.append(([max(r[t], q[t]) for t in range(3)] + [min(r[3 + t], q[3 + t]) for t in range(3)], 'grout', GROUT if GROUT is not None else s)); tally['block to grout'] += 1
                else: new.append(([max(r[t], q[t]) for t in range(3)] + [min(r[3 + t], q[3 + t]) for t in range(3)], k, s))
            R = new
    R = [r for r in R if min(r[0][3 + k] - r[0][k] for k in range(3)) > .003] if len(R) != 1 or R[0][0] != b[:6] else R
    for r, k, s in R:
        cd = code
        if sp:
            ax, at = sp['ax'], sp['at']; edges = [b[ax], *at, b[3 + ax]]; inside = [t for t in at if r[ax] + 1e-4 < t < r[3 + ax] - 1e-4]; part = next(n for n in range(len(edges) - 1) if (r[ax] + 1e-4) < edges[n + 1])
            if inside: split[str(len(boxes))] = {'ax': ax, 'at': inside, 'code': sp['code'][2 * part:2 * (part + len(inside) + 1)]}
            cd = sp['code'][2 * part:2 * part + 2]
            if len(R) == 1 and r == list(b[:6]): cd = code
        boxes.append([round(v, 5) for v in r] + [k, s]); codes.append(cd)
print(len(W['boxes']), 'pieces ->', len(boxes), dict(tally)); print('along beams:', '; '.join(f'{k} x{v}' if v > 1 else k for k, v in sorted(T.items())))
def bb(p): u = [t[0] for t in p['pts']]; y = [t[1] for t in p['pts']]; n = p['n']; return [min(u), min(y), n[0], max(u), max(y), n[1]] if p['axis'] == 'x' else [n[0], min(y), min(u), n[1], max(y), max(u)]
def clip(pts, k, v, keep):
    """a polygon (u, y) cut at coordinate k = v, the side below (-1) or above (+1) kept"""
    out = []
    for p, q in zip(pts, pts[1:] + pts[:1]):
        a, b = ((v - p[k]) * -keep, (v - q[k]) * -keep)
        if a >= -1e-9: out.append(p)
        if a * b < -1e-12: t = a / (a - b); out.append([round(p[j] + t * (q[j] - p[j]), 5) for j in range(2)])
    return out
def area(p): return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2 if len(p) > 2 else 0
prisms, pc = [], []
for i, p in enumerate(W['prisms']):
    R = [p] if p['axis'] in ('x', 'z') else []
    if not R or bb(p)[4] < 260.9 or bb(p)[1] > 262.8: prisms.append(p); pc.append(P['prisms'][2 * i:2 * i + 2]); continue
    for c in CAS + [q for n, a, q in POCK if p['kind'] != 'fire']:
        new = []
        for r in R:
            if not over(bb(r), c, 2e-3): new.append(r); continue
            u = 0 if r['axis'] == 'x' else 2; k = 2 - u; rest = [q for q in r['pts']]; tally['a cut piece trimmed'] += 1
            for ax, v, side in ((1, c[1], -1), (1, c[4], 1), (0, c[u], -1), (0, c[3 + u], 1)):
                piece = clip(rest, ax, v, side); rest = clip(rest, ax, v, -side)
                if area(piece) > 1e-4: new.append({**r, 'pts': piece})
                if area(rest) < 1e-4: break
            else:                                              # (what is in the box in plan and height: left before and behind it)
                for n0, n1 in ((r['n'][0], c[k]), (c[3 + k], r['n'][1])):
                    if n1 - n0 > .003: new.append({**r, 'n': [round(n0, 5), round(n1, 5)], 'pts': rest})
        R = new
    prisms += R; pc += [P['prisms'][2 * i:2 * i + 2]] * len(R)
print(len(W['prisms']), 'cut pieces ->', len(prisms)); W['boxes'], W['prisms'] = boxes, prisms; P['boxes'], P['prisms'], P['split'] = ''.join(codes), ''.join(pc), split
if '--dry' not in sys.argv:
    open(ROOT + 'b6_walls.json', 'w', encoding='utf-8', newline='\n').write(json.dumps(W, separators=(',', ':'), ensure_ascii=True).replace('],[', '],\n[')); json.dump(P, open(ROOT + 'b6_paint.json', 'w', encoding='utf-8', newline='\n'), separators=(',', ':'), ensure_ascii=True)
