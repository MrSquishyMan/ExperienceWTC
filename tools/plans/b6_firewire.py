"""v2.19.13 (the user: conduits "in general are a little different than normal pipes. its not often you see them straying on their own in some crazy zig zag pattern", not "floating with pipe hangers"): the fire alarm's loops
(data/tower_a/b6_fire.json; what joins what is b6_fire.py's, after E-3): the pull boxes up on B4's slab, the nearest clear place to where they were, the conduits from box to box tight under the slab and the beams (straight.mjs), down to each
detector by its shortest way.  Run after b6_fire.py and mep_check.ts, before b6_lightpower.py; needs SITE."""
import json, math, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from straight import Space, way
SITE = os.environ['SITE'].rstrip('/') + '/'; R = lambda p: json.load(open(p, encoding='utf-8')); OD = {'0.75': 1.05, '1': 1.315, '1.25': 1.66, '1.5': 1.9, '2': 2.375, '2.5': 2.875, '3': 3.5, '3.5': 4, '4': 4.5, '2x3.5': 9}
D, PW, LP = (R(f'data/tower_a/b6_{k}.json') for k in ('fire', 'power', 'lightpower')); B = []
for l in open(SITE + 'all.tsv', encoding='utf-8'):
    p = l.split('\t')
    if not re.match(r'^(elec|fa):b6:(wire(?!way)|conduit|jbox)|^fa:b6:box', p[0]): B.append((p[0], [float(p[2]), float(p[3]) + 302, float(p[4]), float(p[5]), float(p[6]) + 302, float(p[7])]))
CELL = {}
for t, b in B:
    if re.search(r'^slurry|^rock|^terrain|^tieback|:paint|^(mech|plumb|fa|elec:b6:(?!bank)).*:hanger|:mark:|^arch:(b6p|paint)', t): continue
    o = bool(re.match('(arch|str):b[45]:(slab|beam|casing)|arch:b[45]:(downstand|band)', t))
    for a in range(max(-28, int(b[0] // 4)), min(28, int(b[3] // 4) + 1)):
        for c in range(max(-28, int(b[2] // 4)), min(28, int(b[5] // 4) + 1)): CELL.setdefault((a, c), []).append((b, o))
def free(q): return not any(b[3] > q[0] and b[0] < q[3] and b[5] > q[2] and b[2] < q[5] and b[4] > q[1] and b[1] < q[4] for a in range(int(q[0] // 4), int(q[3] // 4) + 1) for c in range(int(q[2] // 4), int(q[5] // 4) + 1) for b, _ in CELL.get((a, c), ()))
def over(x, z, y): return min((b[1] for b, o in CELL.get((int(x // 4), int(z // 4)), ()) if o and b[0] < x < b[3] and b[2] < z < b[5] and b[1] > y), default=None)
S = Space(B); lay = lambda q: [S.put([min(a[k], b[k]) - OD[q['size']] / 24 for k in range(3)] + [max(a[k], b[k]) + OD[q['size']] / 24 for k in range(3)], 2) for a, b in zip(q['pts'], q['pts'][1:])]
for t, b in B:
    if re.match('^elec:b6|^fa:|^arch:(light|sign)', t) and (':hanger' not in t or 'b6:bank' in t): S.put(b, 2)
for q in PW['runs'] + D['own'] + [q for q in LP['runs'] if q.get('drop') or q.get('own')]: lay(q)
for b in LP['boxes']: S.put([b[0] - .167, b[1] - .08, b[2] - .167, b[0] + .167, b[3] if len(b) > 3 else b[1] + .13, b[2] + .167], 2)
JB = [b[:3] for b in LP['boxes']]; WELLS = [[14.5, -7, 26.4, 11.6], [66, -104, 91, -93.0]]; NEW = {}
for b in D['boxes']:
    x, y, z = b['at']; best = None
    for i in range(-24, 25):
        for k in range(-24, 25):
            p = [x + i * .125, 0, z + k * .125]; c = math.hypot(i, k) * .125
            if best and c >= best[0] or (b['n'] != '6j' and any(w[0] < p[0] < w[2] and w[1] < p[2] < w[3] for w in WELLS)): continue
            s = over(p[0], p[2], 258)
            if s is None or s < 262 or any(over(p[0] + e, p[2] + f, 258) != s for e in (-.6, .6) for f in (-.6, .6)) or not free([p[0] - .55, s - .35, p[2] - .55, p[0] + .55, s - .01, p[2] + .55]) or any(math.hypot(p[0] - q[0], p[2] - q[2]) < .9 for q in JB): continue
            best = (c, [round(p[0], 4), round(s - .13, 4), round(p[2], 4)])
    if not best: print('NO PLACE on the slab for', b['n']); continue
    NEW[b['n']] = best[1]; JB.append(best[1])
print(len(NEW), 'boxes on the slab,', max(math.dist([D_['at'][0], D_['at'][2]], [NEW[D_['n']][0], NEW[D_['n']][2]]) for D_ in D['boxes'] if D_['n'] in NEW).__round__(2), 'ft the farthest')
WAYS = {n: [[[p[0] + (g * .2 if a == 'x' else e), p[1] , p[2] + (g * .2 if a == 'z' else e)], a + ('+' if g > 0 else '-')] for a in 'xz' for g in (1, -1) for e in (.09, -.09)] for n, p in NEW.items()}
for p in NEW.values(): S.put([p[0] - .195, p[1] - .06, p[2] - .195, p[0] + .195, p[1] + .13, p[2] + .195], 2)
AX = 'xyz'; d = lambda a, b: next(AX[k] + ('+' if b[k] > a[k] else '-') for k in range(3) if abs(a[k] - b[k]) > 1e-6); HIGH = [262.62, 261.3, 261.22, 261.12, 261.0, 260.85, 260.7, 260.5, 260.2, 259.9, 259.5, 259.0, 258.5, 258.0, 257.0, 256.0, 255.0, 254.0, 253.0, 252.0, 251.0, 250.3]
def at(P, k):   # which box this end is at
    b = min(D['boxes'], key=lambda b: math.dist(b['at'], P[k])); return b['n'] if math.dist(b['at'], P[k]) < .3 and b['n'] in NEW else None
JOBS = []
for n, q in enumerate(D['runs']): JOBS.append((n, q, at(q['pts'], 0), at(q['pts'], -1)))
LONG = re.compile('^(motor|power|58-8a)')   # (the long ones through the whole room: before all others)
for n, q, u, v in JOBS:
    if not u and not v and not LONG.match(q['name']): lay(q)
L = lambda P: sum(math.dist(a, b) for a, b in zip(P, P[1:])); was = sum(len(q['pts']) - 2 for q in D['runs']); LOST = []
for n, q, u, v in sorted((j for j in JOBS if j[2] or j[3] or LONG.match(j[1]['name'])), key=lambda j: (not LONG.match(j[1]['name']), not (j[2] and j[3]), L(j[1]['pts']))):   # (the one through the core before all; the loop, the short ones before the long)
    P = q['pts']; A = WAYS[u] if u else [[P[0], d(P[0], P[1])]]; E = WAYS[v] if v else [[P[-1], d(P[-1], P[-2])]]; r = OD[q['size']] / 24; got = None; ends = [p[1] for p in (P[0], P[-1])]; lv = sorted(set(HIGH + [round(y - o, 3) for y in ends for o in (.5, .8, 1.2, -.5, -.8, -1.2) if 249.5 < y - o < 262.5]), reverse=True)
    for side, grid, limit, near in ((14, 2, 3e6, .3), (24, 2, 4e6, .1)) if LONG.match(q['name']) else ((4, 0, 1e5, .42), (6, 2, 2e5, .42), (12, 1.5, 4e5, .2), (24, 2, 4e6, .1)):
        got = way(S, A, E, r + .018, lv, side, 7, limit=limit, near=near, grid=grid)
        if got and (len(got[1]) < 8 or side > 5): break
    if not u and not v and (not got or len(got[1]) >= len(P)): lay(q); print('as it was:', q['name']); continue
    if not got: LOST.append(q['name']); print('NO WAY', q['name']); continue
    if u: WAYS[u].pop(got[2])
    if v: WAYS[v].pop(got[3])
    print(f"{q['name']}: {len(P) - 2} -> {len(got[1]) - 2} bends, {L(P):.0f} -> {L(got[1]):.0f} ft", flush=True); q['pts'] = [[round(e, 4) for e in p] for p in got[1]]
    if got[4]: q['lb'] = got[4]
    lay(q)
for b in D['boxes']:
    if b['n'] in NEW: b['at'] = NEW[b['n']]; b['slab'] = 1
print('bends', was, '->', sum(len(q['pts']) - 2 for q in D['runs']), 'lost', LOST)
for q in D['runs']:   # (under the beam at x 30 it passes below the power and motor conduits too, not between: RULES 164)
    if q['name'] == '58-8a':
        for e in q['pts']: e[1] = 260.98 if e[2] < -96 and 261.2 < e[1] < 261.4 else e[1]
if not LOST: json.dump(D, open('data/tower_a/b6_fire.json', 'w', newline='\n'), indent=1)
