"""v2.23.4: a floor's concrete run out to the faces of the walls under it (wall kit 'edge', RULES 227): each piece once, none of it in the steel that stands at the floor's edge (1/8" clear, as grout round steel).
  fit(D, solids, over): D the level's walls (boxes [x0, El0, z0, x1, El1, z1, kind, src]), solids the dump they were made from ([x0, El0, z0, x1, El1, z1, tag] ...), over: only the pieces that reach over this El.  A piece that only touches steel stays.
usage (on walls already made): python tools/plans/edge_fit.py data/tower_a/b1_walls.json <all.json> 309"""
import json, re, sys
STEEL = re.compile(r'^(str:(?!.*:stud)|spandrel:|col:)'); GAP, LEAST = .0104, .012
def less(b, o):
    a = [max(b[k], o[k]) for k in range(3)]; z = [min(b[k + 3], o[k + 3]) for k in range(3)]
    if any(z[k] - a[k] < 2e-4 for k in range(3)): return [b]
    out, r = [], list(b)
    for k in (1, 0, 2):
        if a[k] - r[k] > 0: q = list(r); q[k + 3] = a[k]; out.append(q); r[k] = a[k]
        if r[k + 3] - z[k] > 0: q = list(r); q[k] = z[k]; out.append(q); r[k + 3] = z[k]
    return [q for q in out if min(q[k + 3] - q[k] for k in range(3)) > LEAST]
def fit(D, solids, over):
    its = lambda b: b[6] == 'edge' and b[4] > over + .2; E = [b for b in D['boxes'] if its(b)]; rest = [b for b in D['boxes'] if not its(b)]; done, cut = [], 0
    ST = [s[:6] for s in solids if STEEL.match(s[6]) and s[4] > over - 2 and s[1] < over + 2]; SL = [s[:6] for s in solids if re.match(r'arch:f1:(slab|band|casing|colcase)', s[6]) and s[4] > over]
    for b in sorted(E, key=lambda b: -(b[3] - b[0]) * (b[4] - b[1]) * (b[5] - b[2])):
        near = lambda L, g=0.: [[*(v - g for v in o[:3]), *(v + g for v in o[3:6])] for o in L if all(o[k] < b[k + 3] - 2e-4 and o[k + 3] > b[k] + 2e-4 for k in range(3))]
        R = [b[:6]]
        for o in near(done) + near(SL) + near(ST, GAP): R = [v for r in R for v in less(r, o)]
        cut += R != [b[:6]]; done += [[*(round(v, 5) for v in r), *b[6:]] for r in R]
    SEAT = [s[:6] for s in solids if re.match(r'str:f1:conn:.*:seat$', s[6])]; low = []      # (the pieces lower down: only out of the beam seats)
    for b in rest:
        R = [b[:6]]
        if b[6] == 'edge':
            for o in SEAT:
                if all(o[k] < b[k + 3] - 2e-3 and o[k + 3] > b[k] + 2e-3 for k in range(3)): R = [v for r in R for v in less(r, [*(v - GAP for v in o[:3]), *(v + GAP for v in o[3:6])])]
        low += [b] if R == [b[:6]] else [[*(round(v, 5) for v in r), *b[6:]] for r in R]
    D['boxes'] = low + done; return len(E), cut, len(done)
if __name__ == '__main__':
    D = json.load(open(sys.argv[1], encoding='utf-8')); print('edges, cut, pieces now:', fit(D, json.load(open(sys.argv[2], encoding='utf-8')), float(sys.argv[3])))
    open(sys.argv[1], 'w', encoding='utf-8', newline='\n').write(json.dumps(D, separators=(',', ':'), ensure_ascii=True).replace('],[', '],\n['))
