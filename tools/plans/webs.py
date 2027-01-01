"""v2.22.11 (RULES 225): which webs of beams and columns stand open and are to be kept clear of walls and concrete -> data/tower_a/webs.json (src/building/webs.ts; World.solid builds round them).
  'w': a wall that runs along a beam, the web within its thickness: nothing of it from the bottom flange's underside to the top flange's top: "the beam is a gap in the verticality of that wall" (the user)
  'c': the web of a rolled column whose whole mouth stands open to a shaft where a slab passes: no concrete in it "unless the slab fully encloses the column"
  cover: concrete round a cased beam's flange where its casing, cut off at an opening's string, left the flange's edge bare
A wall that only crosses a beam keeps its grout (RULES 178).
usage: RAW=1 ALL=1 node <bundled tools/plans/b6_dump.ts> <raw.json> 236 300 ; python tools/plans/webs.py <raw.json>      (RAW: the world as the builders would have it without this file)"""
import collections, json, os, re, sys
import numpy as np
S = [q for q in json.load(open(sys.argv[1], encoding='utf-8')) if re.match(r'arch:|str:b\d:beam:\w+:(tf|bf|web|pl\d)$|col:(core|interior):\w+:(flange|web)$', q[6])]; B = np.array([q[:6] for q in S]); T = [q[6] for q in S]; clear = []; C = 103.583
E = lambda v: round(C - v, 2)
# ---------------------------------------------------------------- walls along beams
WALL = re.compile(r'arch:(b\dw:(cmu|grout|parge|insul)|b5:edge|flush:edge)$'); wi = np.array([i for i, t in enumerate(T) if WALL.match(t)]); W = B[wi]; F = collections.defaultdict(list)
for i, t in enumerate(T):
    m = re.match(r'str:(b\d):beam:(\w+):(tf|bf|web)$', t)
    if m: F[m[1], m[2]].append((m[3], B[i]))
# (a box beam, two side plates and two between them, in a wall as thick as itself: the same; each one's plates together are its web and its flanges)
X, BOX = collections.defaultdict(list), set()
for i, t in enumerate(T):
    m = re.match(r'str:(b\d):beam:(\w+):pl\d$', t)
    if m and (m[1], m[2]) not in F: X[m[1], m[2]].append(B[i])
for key, L in X.items():
    while L:
        q = [L.pop()]; lo, hi = q[0][:3].copy(), q[0][3:].copy(); more = True
        while more:
            more = [p for p in L if (p[:3] < hi + .05).all() and (p[3:] > lo - .05).all()]; L[:] = [p for p in L if not any(p is r for r in more)]
            for p in more: lo, hi = np.minimum(lo, p[:3]), np.maximum(hi, p[3:])
        if max(hi[0] - lo[0], hi[2] - lo[2]) > 4 and min(hi[0] - lo[0], hi[2] - lo[2]) < 1.5: F[key] += [(k, np.r_[lo, hi]) for k in ('web', 'tf', 'bf')]; BOX.add(key)
for (lv, n), L in F.items():
    for k, w in L:
        if k != 'web': continue
        a = 0 if w[3] - w[0] > w[5] - w[2] else 2; b = 2 - a; c = (w[b] + w[3 + b]) / 2; fl = [f for t, f in L if t != 'web' and f[b] < c < f[3 + b] and f[a] < w[3 + a] and f[3 + a] > w[a]]
        if not fl: continue
        y0, y1, t0, t1 = min(f[1] for f in fl), max(f[4] for f in fl), min(f[b] for f in fl), max(f[3 + b] for f in fl); lo, hi = np.zeros(3), np.zeros(3); lo[1], hi[1], lo[a], hi[a], lo[b], hi[b] = y0 + .06, y1 - .06, w[a], w[3 + a], t0, t1
        if (lv, n) in BOX: lo[b] -= .04; hi[b] += .04      # (what is left of the wall beside it too: hairs of grout)
        hit = sorted((max(q[a], lo[a]), min(q[3 + a], hi[a]), q[b], q[3 + b]) for q in W[((W[:, :3] < hi - .01) & (W[:, 3:] > lo + .01)).all(1)]); run = []
        for p in hit:
            if p[3] - p[2] > 1.3: p = (p[0], p[1], t0, t1)      # (a wall that comes up to this one at a corner keeps what is beside the beam)
            if run and p[0] < run[-1][1] + .05: r = run[-1]; r[1], r[2], r[3] = max(r[1], p[1]), min(r[2], p[2]), max(r[3], p[3])
            else: run.append(list(p))
        for u0, u1, p0, p1 in run:
            if u1 - u0 < 1.2: continue      # (a wall up to 1'-0" and its parging that crosses)
            q = [0, y0 + .002, 0, 0, y1 - .002, 0]; q[a], q[3 + a], q[b], q[3 + b] = u0 - .01, u1 + .01, min(p0, t0) - .02, max(p1, t1) + .02
            clear.append([round(float(v), 3) for v in q] + ['w', f'{lv} {n}: {u1 - u0:.1f} ft'])
# ---------------------------------------------------------------- rolled columns' webs at the slabs
A = np.array([i for i, t in enumerate(T) if re.match(r'arch:(b\dw?|flush)(:\w+)*:(casing|slab|edge|downstand|band|cmu|grout|parge)$', t)]); AB = B[A]; fl, wb = collections.defaultdict(list), collections.defaultdict(list)
for i, t in enumerate(T):
    m = re.match(r'col:(?:core|interior):(\w+):(flange|web)$', t)
    if m: (fl if m[2] == 'flange' else wb)[m[1]].append(B[i])
for c, L in sorted(wb.items()):
    for w in L:
        a = 0 if w[3] - w[0] > w[5] - w[2] else 2; b = 2 - a; f = [q for q in fl[c] if q[1] < w[4] - .1 and q[4] > w[1] + .1]
        if len(f) < 2: continue
        u0, u1, t0, t1 = min(q[3 + a] for q in f), max(q[a] for q in f), min(q[b] for q in f), max(q[3 + b] for q in f)
        for o, p0, p1 in ((-1, t0, w[b]), (1, w[3 + b], t1)):
            lo, hi = np.zeros(3), np.zeros(3); lo[1], hi[1], lo[a], hi[a], lo[b], hi[b] = w[1], min(w[4], 300.), u0, u1, p0, p1; near = AB[((AB[:, :3] < hi + .3) & (AB[:, 3:] > lo - .3)).all(1)]; Y = collections.OrderedDict()
            for q in near:
                if not ((q[:3] < hi - .02).all() and (q[3:] > lo + .02).all()): continue
                e0, e1 = max(q[1], lo[1]), min(q[4], hi[1]); P = np.zeros((9, 3)); P[:, 1] = (e0 + e1) / 2; P[:, a] = np.linspace(u0 + .05, u1 - .05, 9); P[:, b] = (p0 if o < 0 else p1) + o * .01
                if not any(((near[:, :3] < p) & (near[:, 3:] > p)).all(1).any() for p in P): Y[round(float(e0), 3), round(float(e1), 3)] = 1
            for e0, e1 in Y:
                q = [0, e0 - .002, 0, 0, e1 + .002, 0]; q[a], q[3 + a], q[b], q[3 + b] = u0 - .07, u1 + .07, p0 - (.01 if o < 0 else .0), p1 + (.01 if o > 0 else .0); clear.append([round(float(v), 3) for v in q] + ['c', f'column {c}, {("WE" if b == 0 else "NS")[o > 0]} side'])
cover = [[-65.58, 272.34, -37.5, -65.3, 274., -27.67, 'the two beams beside the telephone shafts by 501 / 1001, B3\'s floor: their casing out round the flange (its edge at the opening\'s string, E 169\'-2", left 1 1/2" of the flange bare); 2" of cover'], [-65.58, 272.34, 27.67, -65.3, 274., 37.5, 'as its mate in the north']]
for q in clear: print(q[6], q[7], 'E', E(q[3]), '-', E(q[0]), 'N', E(q[5]), '-', E(q[2]), 'El', q[1], '-', q[4])
json.dump({'src': 'tools/plans/webs.py', 'clear': clear, 'cover': cover}, open(os.path.dirname(os.path.abspath(__file__)) + '/../../data/tower_a/webs.json', 'w', encoding='utf-8', newline='\n'), indent=0)
