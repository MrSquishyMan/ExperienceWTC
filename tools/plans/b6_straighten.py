"""v2.19.13 (the user: conduits "in general are a little different than normal pipes. its not often you see them straying on their own in some crazy zig zag pattern"): the conduits of the power (b6_power.json) between the
same two ends, by the straightest way (straight.mjs), wherever that spares bends (the alarm's: b6_firewire.py).  Run after mep_check.ts; needs SITE."""
import json, math, os, re, sys
sys.path.insert(0, os.path.dirname(__file__)); from straight import Pool, way, WELLS
SITE = os.environ['SITE'].rstrip('/') + '/'; R = lambda p: json.load(open(p, encoding='utf-8')); OD = {'0.75': 1.05, '1': 1.315, '1.25': 1.66, '1.5': 1.9, '2': 2.375, '2.5': 2.875, '3': 3.5, '3.5': 4, '4': 4.5, '2x3.5': 9}
FILES = {k: R(f'data/tower_a/b6_{k}.json') for k in ('fire', 'power', 'lightpower')}; B = []
for l in open(SITE + 'all.tsv', encoding='utf-8'):
    p = l.split('\t')
    if re.match(r'^(elec|fa):b6:(wire(?!way)|conduit)', p[0]): continue
    B.append((p[0], [float(p[2]), float(p[3]) + 302, float(p[4]), float(p[5]), float(p[6]) + 302, float(p[7])]))
S = Pool(B)
for t, b in B:
    if re.match('^elec:b6|^fa:|^arch:(light|sign)', t) and (':hanger' not in t or 'b6:bank' in t): S.put(b, 2)
def lay(q, id): r = OD[q['size']] / 24; [S.put([min(a[k], b[k]) - r for k in range(3)] + [max(a[k], b[k]) + r for k in range(3)], 2, id) for a, b in zip(q['pts'], q['pts'][1:])]
for k, D in FILES.items():
    for g in ('own', 'runs'):
        for n, q in enumerate(D.get(g) or []): lay(q, f'{k}/{g}/{n}')
AX = 'xyz'; d = lambda a, b: next((AX[k] + ('+' if b[k] > a[k] else '-') for k in range(3) if abs(a[k] - b[k]) > 1e-6 and all(abs(a[j] - b[j]) < 1e-6 for j in range(3) if j != k)), None)
HIGH = [262.6, 261.3, 261.2, 261.1, 261.0, 260.85, 260.7, 260.5, 260.2, 259.9, 259.5, 259.0, 258.5, 258.0, 257.0, 256.0, 255.0, 254.0, 253.0, 252.0, 251.0]
NORTH = {'F-SPAR-1': [[[x, y, 2.3], 'z-'] for x in (12.4, 11.5, 10.8, 10, 9.2) for y in (260.75, 260.6, 260.4)]}   # (the riser's pull box in closet C: from its north side, not round stair 3)
def well(P): return any(max(a[1], b[1]) > 250 and min(a[0], b[0]) < w[3] and max(a[0], b[0]) > w[0] and min(a[2], b[2]) < w[5] and max(a[2], b[2]) > w[2] for a, b in zip(P, P[1:]) for w in WELLS)
# (v2.19.13, the review: "you should be hugging surfaces and ceilings": every run is looked for anew, tight on the slab, the beams and the walls, only its drop to the machine free; the better of the two by one measure stays:
#  a foot on a face 1, from beam to beam 1.25, on nothing 4 (a drop 1.5), a bend 8, a wall gone through 25)
HUG = dict(loose=4, fall=1.5); k = 'power'; was = now = 0; from_, to_ = [0.] * 2, [0.] * 2; RUN = FILES[k]['runs']; L = lambda P: sum(math.dist(a, b) for a, b in zip(P, P[1:])); go = lambda p, e, f=.45: [p[j] + (f if e[1] == '+' else -f) * (AX[j] == e[0]) for j in range(3)]
ONLY = re.compile(os.environ.get('ONLY', '')); TRY = ((5, 2, 3e5, .42), (12, 2, 5e5, .3)) if not os.environ.get('ONLY') else ((8, 1.5, 1.5e6, .42), (16, 1.5, 3e6, .3), (24, 2, 4e6, .1))   # (ONLY: some runs alone, looked for longer)
def seek(n, S):
    q = RUN[n];
    if not ONLY.search(q['name']): return None
    P = q['pts']; A, E = d(P[0], P[1]), d(P[-1], P[-2]); out = well(P)   # (through a stair's well: another way, whatever it costs)
    if not A or not E or q.get('bank'): return None
    P0, P1 = (go(P[0], A), go(P[-1], E)) if out else (P[0], P[-1])   # (its first and last inches stay)
    r = OD[q['size']] / 24; lv = sorted(set(HIGH + [p[1] for p in P]), reverse=True); Z = NORTH.get(q['name']) if out else None; old = math.inf if out else S.worth(P, r + .018, lv, 8, **HUG); got = None
    for side, grid, limit, near in TRY + (((24, 2, 4e6, .1),) if out else ()):
        got = way(S, [[P0, A]], [[go(p, e), e] for p, e in Z] if Z else [[P1, E]], r + .018, lv, side, 8, limit=limit, near=near, grid=grid, mine=f'{k}/runs/{n}', low=.02, **HUG)
        if got and (out or got[0] < old - 2): break
    if out and got: got[1][0], got[1][-1] = P[0], Z[got[3]][0] if Z else P[-1]
    if out and not got: print('IN A WELL, no other way:', q['name'])
    return (got, out) if got and (out or got[0] < old - 2) else None
order = sorted(range(len(RUN)), key=lambda n: (-OD[RUN[n]['size']], L(RUN[n]['pts']))); at = 0
while at < len(order):
    part = order[at:at + 8]; n0, G = S.ahead([lambda s, n=n: seek(n, s) for n in part]); at += len(part)
    for n, g in zip(part, G):
        q = RUN[n]; id = f'{k}/runs/{n}'
        if g and S.clash(n0, g[0][1], OD[q['size']] / 24, id): g = seek(n, S.S[0])
        was += len(q['pts']) - 2; now += len(g[0][1] if g else q['pts']) - 2
        if not g: continue
        got = g[0]; print(f"{k} {q['name']}: {len(q['pts']) - 2} -> {len(got[1]) - 2} bends, {L(q['pts']):.0f} -> {L(got[1]):.0f} ft", flush=True); S.drop(id); q['pts'] = [[round(v, 4) for v in p] for p in got[1]]; q.pop('lb', None); lay(q, id + '/new'); q.update({'lb': got[4]} if got[4] else {})
print(k, 'bends', was, '->', now); json.dump(FILES[k], open(f'data/tower_a/b6_{k}.json', 'w', newline='\n'), indent=1)
