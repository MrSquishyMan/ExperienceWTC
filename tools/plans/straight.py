"""v2.19.13: the straightest way for a conduit (tools/plans/straight.mjs does the search): Space(boxes) holds the building, way() asks for a way through it."""
import json, re, subprocess
WALL = re.compile(r'^arch:(b6w|fdn:wall|b5:(wall|slab))')
IGNORE = re.compile(r'^slurry|^rock|^terrain|^tieback|:paint|^arch:fdn:drain|^(mech|plumb|fa|elec:b6:(?!bank)).*:hanger|:shut$|:mark:|^(arch|str|elev).*:mark|^arch:(b6p|paint|light|sign)|^elec:b6|^fa:')   # (lights, signs, the electrical work: put in by who asks, as things to keep a little clear of)
# what a conduit is fastened to
FACE = re.compile(r'^(arch|str):b[45]:(slab|beam|casing|downstand|band)|^arch:b[45]$|^arch:b6w|^arch:fdn:(wall|enc)')
# the open wells of the stairs, F.E. 50's shaft: nothing is run through them
WELLS = [[15.45, 240, -6.1, 25.45, 264, 10.6], [77.9, 240, -102.0, 90.0, 270, -94.1], [-13, 240, -2, -4.2, 264, 6.4]]
class Space:
    def __init__(s, boxes):
        s.p = subprocess.Popen(['node', '--max-old-space-size=6000', 'tools/plans/straight.mjs'], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, encoding='utf-8'); s.queue = []
        for t, b in boxes:
            if not IGNORE.search(t): s.put(b, 1 if WALL.match(t) else 0, None, bool(FACE.match(t)))
        for b in WELLS: s.put(b, 0)
    def put(s, b, kind, id=None, face=False): s.queue.append([[float(v) for v in b], kind] + ([id, int(face)] if face or id is not None else []))   # (id: whose line it is: way(mine=id) goes as if it were not there)
    def drop(s, id): s.flush(); s.p.stdin.write(json.dumps({'drop': id}) + '\n')
    def flush(s):
        if s.queue: s.p.stdin.write(json.dumps({'put': s.queue}) + '\n'); s.queue = []
    def worth(s, P, r, levels, bend=6.0, **k): s.flush(); s.p.stdin.write(json.dumps({'worth': dict(P=[[float(v) for v in p] for p in P], r=r, levels=list(levels), bend=bend, **k)}) + '\n'); s.p.stdin.flush(); return json.loads(s.p.stdout.readline())
    def ask(s, m):
        s.flush(); s.p.stdin.write(json.dumps({'way': m}) + '\n'); s.p.stdin.flush(); return json.loads(s.p.stdout.readline())
def way(S, A, E, r, levels, side=7.0, bend=6.0, **k):
    """A, E: the ways in at both ends [[point, 'x+'], ..]; levels: the heights to lie at.  -> (cost, points, which of A, which of E, the corners that take a conduit body) or None"""
    f = lambda T: [[[round(float(v), 4) for v in p], d] for p, d in T]; o = S.ask(dict(A=f(A), E=f(E), r=r, levels=list(levels), side=side, bend=bend, **k)); return o and (o['c'], o['P'], o['a'], o['e'], o['lb'])
class Pool:
    """several searchers that all know the same building: ahead() has the next few ways looked for at once; what is laid meanwhile is held against them before they are taken (clash)"""
    def __init__(s, boxes, n=8):
        from concurrent.futures import ThreadPoolExecutor
        s.S = [Space(boxes) for _ in range(n)]; s.T = ThreadPoolExecutor(n); s.laid = []; s.all = lambda f: list(s.T.map(f, s.S)); s.all(lambda q: q.flush())
    def put(s, b, kind, id=None, face=False):
        for q in s.S: q.put(b, kind, id, face)
        if kind == 2: s.laid.append(([float(v) for v in b], id))
    def drop(s, id):
        for q in s.S: q.drop(id)
    def ahead(s, jobs):
        """jobs: [f(space)]; their results in order"""
        for q in s.S: q.flush()
        n0 = len(s.laid); return n0, [t.result() for t in [s.T.submit(f, q) for f, q in zip(jobs, s.S)]]
    def clash(s, n0, P, r, mine=None, m=.03):
        return any(all(min(a[k], b[k]) - r - m < q[k + 3] and max(a[k], b[k]) + r + m > q[k] for k in range(3)) for q, id in s.laid[n0:] for a, b in zip(P, P[1:]) if not (id is not None and id == mine))
