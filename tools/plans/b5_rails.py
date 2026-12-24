"""v2.15.1: B5's guard rails stop at the block round the columns and at the A.C. shafts' walls (data/tower_a/b6_walls.json): an end post's 4" plate 1/4" clear of the face.
usage: python tools/plans/b5_rails.py   (after b6_walls.py; rewrites `guards` in data/tower_a/b5_concrete.json; run twice it changes nothing.  b5_concrete.py calls clip() too)"""
import json
ROOT = __file__.replace('\\', '/').rsplit('/tools/', 1)[0] + '/data/tower_a/'
HALF, GAP = 2 / 12, 2.25 / 12
def clip(guards, boxes):
    out = []
    for g in guards:
        runs, cur = [], [g['pts'][0]]
        for a, b in zip(g['pts'], g['pts'][1:]):
            ax = 0 if abs(a[0] - b[0]) > abs(a[1] - b[1]) else 1; n = a[1 - ax]; sg = 1 if b[ax] > a[ax] else -1; u = sorted((a[ax], b[ax])); hit = []
            for q in boxes:
                lo, hi = (q[0], q[2]), (q[3], q[5])
                if q[4] < g['base'] + .02 or q[1] > g['base'] + g['h'] or not (lo[1 - ax] < n + HALF - 1e-4 and hi[1 - ax] > n - HALF + 1e-4): continue
                if hi[ax] + GAP > u[0] + 1e-3 and lo[ax] - GAP < u[1] - 1e-3: hit.append((lo[ax] - GAP, hi[ax] + GAP))
            hit.sort(); free, p = [], u[0]
            for h0, h1 in hit:
                if h0 > p + 1e-3: free.append((p, h0))
                p = max(p, h1)
            if p < u[1] - 1e-3: free.append((p, u[1]))
            free = [f for f in free if f[1] - f[0] > 1.3]                   # (no stubs, nothing inside a column's block)
            if sg < 0: free = [(f[1], f[0]) for f in reversed(free)]
            P = lambda v: [round(v, 4), n] if ax == 0 else [n, round(v, 4)]
            if not free or abs(free[0][0] - a[ax]) > 1e-3:
                if len(cur) > 1: runs.append(cur)
                cur = []
            for i, (p0, p1) in enumerate(free):
                if not cur: cur = [P(p0)]
                cur.append(P(p1))
                if abs(p1 - b[ax]) > 1e-3: runs.append(cur); cur = []
        if len(cur) > 1: runs.append(cur)
        out += [{**g, 'pts': r} for r in runs]
    return out
def boxes(): return json.load(open(ROOT + 'b6_walls.json', encoding='utf-8'))['boxes']
if __name__ == '__main__':
    f = ROOT + 'b5_concrete.json'; t = open(f, encoding='utf-8').read(); d = json.loads(t); a = json.dumps(d['guards']); n = clip(d['guards'], boxes())
    for g in n: print(g['base'], g['pts'])
    print(len(d['guards']), 'rails ->', len(n)); d['guards'] = n
    assert json.dumps(json.loads(t), indent=0) == t.rstrip(), 'the file is not as b5_concrete.py writes it: nothing written'
    open(f, 'w', encoding='utf-8', newline='\n').write(json.dumps(d, indent=0))
