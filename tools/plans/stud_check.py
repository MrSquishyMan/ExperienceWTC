"""Every stud on a beam's flange against the concrete over it (v2.10.7: the user found studs in the escalators' opening).
    python tools/plans/stud_check.py            lists, for each level that has them (Floors 1 and 2 on the flanges, B4 on the webs; B1 - B3 none), the studs with no concrete round them, and those whose heads stand out of it
take_out(J, level): the first kind taken out of a level's framing as it is written (f2_framing.py; the concrete's file must be there: run f2_framing.py again when an
opening has moved)
shorten(J, level): the second kind made short enough to stay in it"""
import json, os, sys
from collections import Counter, defaultdict
IN = 1 / 12; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'tower_a'); R = 0.625 * IN; COVER = 0.5          # the head's radius; the concrete over a shortened stud (in)
rd = lambda f: json.load(open(os.path.join(D, f), encoding='utf-8'))
def inside(P, x, z):
    c = False
    for (a, b), (e, f) in zip(P, P[1:] + P[:1]):
        if (b > z) != (f > z) and x < a + (z - b) / (f - b) * (e - a): c = not c
    return c
def solids(names):
    """(x0, x1, z0, z1, bottom, top(x, z), polygon or None) of the level's concrete, in a grid of 4 ft"""
    G = defaultdict(list)
    def add(x0, x1, z0, z1, bot, top, P=None):
        for i in range(int(x0 // 4), int(x1 // 4) + 1):
            for j in range(int(z0 // 4), int(z1 // 4) + 1): G[i, j].append((x0, x1, z0, z1, bot, top, P))
    for n in names:
        C = rd(n)
        for k in ('slabs', 'boxes', 'casings'):
            for b in C.get(k, []): add(b['x0'], b['x1'], b['z0'], b['z1'], b['bot'] if 'bot' in b else b['top'] - b['t'], lambda x, z, t=b['top']: t)
        for k in ('polys', 'slopes', 'prisms'):
            for b in C.get(k, []):
                if 'pts' not in b or ('bot' not in b and 't' not in b) or ('top' not in b and 'plane' not in b): continue
                P = b['pts']; X, Z = [p[0] for p in P], [p[1] for p in P]; pl = b.get('plane'); add(min(X), max(X), min(Z), max(Z), b['bot'] if 'bot' in b else b['top'] - b['t'], (lambda x, z, q=pl: q[2] + q[0] * x + q[1] * z) if pl else (lambda x, z, t=b['top']: t), P)
    return G
def cover(G, x, z, foot):
    """the concrete's top at (x, z) over the flange at `foot`, or None"""
    t = [q[5](x, z) for q in G[int(x // 4), int(z // 4)] if q[0] <= x <= q[1] and q[2] <= z <= q[3] and q[4] < foot + 2 * IN and q[5](x, z) > foot + .5 * IN and (not q[6] or inside(q[6], x, z))]
    return max(t) if t else None
def look(lv, conc, L=None):
    L = L or rd(f'{lv}_framing.json'); G = solids(conc); bare, out = [], Counter(); n = 0
    for r in L.get('stud_rows') or []:
        for p in r['pts']:
            n += 1; c = [cover(G, p[0] + a * R, p[1] + b * R, r['top']) for a, b in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1))]
            if None in c: bare.append((r, p))
            elif r['top'] + r['h'] * IN > min(c) + 1e-3: out[r['src'].split(':')[0], round((r['top'] + r['h'] * IN - min(c)) * 12, 2)] += 1
    return L, n, bare, out
def take_out(J, lv):
    _, n, bare, _ = look(lv, [f'{lv}_concrete.json'], J); kill = {(id(r), tuple(p)) for r, p in bare}
    for r in J['stud_rows']: r['pts'] = [p for p in r['pts'] if (id(r), tuple(p)) not in kill]
    J['stud_rows'] = [r for r in J['stud_rows'] if r['pts']]; by = dict(Counter(r['src'].split(':')[0] for r, _ in bare))
    J['notes'].append(f'{len(bare)} studs left out where no slab is cast round them, an opening or its edge (ASSUMED; v2.10.7): {by}'); print('   ', J['notes'][-1])
def shorten(J, lv):
    """v2.10.10 (the user): a stud whose head would stand out of the concrete is made shorter, its head COVER under the surface (the lowest beside it).  Book 5 has 3" for them all"""
    G = solids([f'{lv}_concrete.json']); rows, by, n = [], Counter(), 0
    for r in J['stud_rows']:
        new = defaultdict(list)
        for p in r['pts']:
            c = [cover(G, p[0] + a * R, p[1] + b * R, r['top']) for a, b in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1))]
            new[round((min(c) - r['top']) * 12 - COVER, 2) if None not in c and r['top'] + r['h'] * IN > min(c) + 1e-3 else r['h']].append(p)
        for h, pts in new.items():
            q = dict(r, h=h, pts=pts)
            if h != r['h']: q['src'] += f"; {h:g}\" long in place of {r['h']:g}\", its head {COVER:g}\" under the slab's top (the user, v2.10.10; ASSUMED)"; by[h] += len(pts); n += len(pts)
            rows.append(q)
    J['stud_rows'] = rows; J['notes'].append(f'{n} studs shortened to stay in the slab, {COVER:g}" under its top (the user, v2.10.10; ASSUMED), by length {dict(by)}'); print('   ', J['notes'][-1])
def anchors(lv, conc):
    """B4's anchors, lying off the webs (`studs`: an axis, 0 x, 1 y, 2 z; the point across it; the weld c0 and the head c1): the head's middle in the concrete or not"""
    G = solids(conc); S = rd(f'{lv}_framing.json').get('studs') or []; bare = Counter()
    for s in S:
        a, b = s['p']; e = s['c1'] - (s['c1'] - s['c0']) * .02; x, y, z = [(e, a, b), (a, e, b), (a, b, e)][s['ax']]
        if not any(q[0] <= x <= q[1] and q[2] <= z <= q[3] and q[4] <= y <= q[5](x, z) and (not q[6] or inside(q[6], x, z)) for q in G[int(x // 4), int(z // 4)]): bare[s['src'].split(' ')[0], s['ax'], round(y, 2)] += 1
    return len(S), bare
if __name__ == '__main__':
    for lv, conc in (('f1', ['f1_concrete.json']), ('f2', ['f2_concrete.json']), *((f'f{n}', [f'f{n}_concrete.json']) for n in (3, 4, 5, 6))):
        L, n, bare, out = look(lv, conc); by = Counter(r['src'].split(':')[0] for r, _ in bare)
        print(f'{lv}: {n} studs; {len(bare)} with no concrete round them {dict(by.most_common(12))}; heads out of the concrete: {sum(out.values())}, by inches {dict(Counter({}) + sum((Counter({k[1]: v}) for k, v in out.items()), Counter()))}')
        for r, p in bare[:0 if not '-v' in sys.argv else 60]: print('   ', r['src'][:22], [round(v, 2) for v in p])
    n, bare = anchors('b4', ['b4_concrete.json']); print(f'b4: {n} anchors on the webs; {sum(bare.values())} with the head outside the concrete {dict(bare.most_common(8))}')
