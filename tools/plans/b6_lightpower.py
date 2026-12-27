"""TOWER A, B6 and B5: the conduits of the lights, the casings' lights, the receptacles, the sump starters and the first fire alarm's devices (v2.19.7, the user's 70, 87): data/tower_a/b6_lightpower.json.
E-A-2 rev 1 note 5 and E-A-3 rev 1 note 4: in the machine room the lighting conduit is run exposed; the circuits are the sheets'.  Where a circuit's wires run is drawn for the plenum's LPC-1 and LPC-3 only, by the pull box P at
the corridor's west wall; elsewhere, ASSUMED: from light to light by the shortest way, home to the pull box over closet C, 3/4", the stairs' circuits up through B4.  Needs SITE (tools/plans/mep_check.ts); run after b6_light_place.ts."""
import json, math, os, re, subprocess, sys
import numpy as np
SITE = os.environ['SITE'].rstrip('/') + '/'; R = lambda p: json.load(open(p, encoding='utf-8')); i = lambda v: v / 12
F, PW, FA = R('data/tower_a/b6_lights_hung.json')['fixtures'], R('data/tower_a/b6_power.json'), R('data/tower_a/b6_fire.json')['walls']; rr = .04375
SKEW = [(p['size'] / 24 + p.get('ins', 0) / 12, a, c) for p in R('data/tower_a/b6_pipes.json')['pipes'] for a, c in zip(p['pts'], p['pts'][1:]) if sum(abs(x - y) > .6 for x, y in zip(a, c)) > 1]
def skew(t, b):   # (a pipe across the building's lines: a row of small boxes along it, not the one box that holds it all: as in route3d.mjs)
    if t.startswith('mech:pipe') and sum(b[k + 3] - b[k] > 2.5 for k in range(3)) > 1:
        mid = [(b[k] + b[k + 3]) / 2 for k in range(3)]
        for s, a, c in SKEW:
            L = math.dist(a, c); u = sum((mid[k] - a[k]) * (c[k] - a[k]) for k in range(3)) / L / L
            if 0 < u < 1 and math.dist(mid, [a[k] + (c[k] - a[k]) * u for k in range(3)]) < .3:
                n = int(L / .4); return [q for q in ([a[k] + (c[k] - a[k]) * h / n - s for k in range(3)] + [a[k] + (c[k] - a[k]) * h / n + s for k in range(3)] for h in range(n + 1)) if all(q[k] < b[k + 3] + .3 and q[k + 3] > b[k] - .3 for k in range(3))]
    return [b]
B = []
for l in open(SITE + 'all.tsv', encoding='utf-8'):
    p = l.split('\t')
    if p[0].startswith(('elec:b6:wire', 'fa:b6:wire', 'elec:b6:pull_p')): continue
    b = [float(p[2]), float(p[3]) + 302, float(p[4]), float(p[5]), float(p[6]) + 302, float(p[7])]; B += ((p[0], q) for q in skew(p[0], b))
N = []   # the nodes: n(ame), c(ircuit), at, T: the ways in [point, direction]
AX = {'x+': (1, 0, 0), 'x-': (-1, 0, 0), 'y+': (0, 1, 0), 'y-': (0, -1, 0), 'z+': (0, 0, 1), 'z-': (0, 0, -1)}
SIDE = ('x+', 'x-', 'z+', 'z-'); go = lambda p, d, s: [round(p[k] + AX[d][k] * s, 4) for k in range(3)]
def node(n, c, at, T, zone=''): N.append(dict(n=n, c=c, at=at, T=T, used=set(), zone=zone)); return N[-1]
PLENUM = lambda x, y, z: 252.5 < y < 255.12 and any(b[0] < x < b[3] and b[2] < z < b[5] and abs(b[1] - 255.12) < .1 for t, b in B if t.startswith('arch:b5:slab'))
for k, f in enumerate(F):
    t, X = f['type'], f['along'] == 'x'; ax, sd = ('x', 'z') if X else ('z', 'x'); nm = f"{f['circuit']}, {t} at {f['x']:.0f}, {f['z']:.0f}"
    if t[0] == 'F' and f.get('wall'):
        g = 1 if f['wall'][0] == '+' else -1; a = 0 if f['wall'][1] == 'x' else 2; c = [f['x'], f['y'], f['z']]; c[a] = f['face'] - g * i(1)
        T = [[go(c, ax + s, i(24.2)), ax + s] for s in '+-'] + [[go(c, 'y' + s, i(2.125)), 'y' + s] for s in '+-']
    elif t[0] == 'F' and f.get('stems'):
        s, top = f['stems'][0]; c = [f['x'] + (i(s) if X else 0), top - .09, f['z'] + (0 if X else i(s))]; T = [[go(c, d, i(2.34)), d] for d in SIDE]
    elif t[0] == 'F':
        c = [f['x'], f['y'] + i(4.9), f['z']]; e = [f['x'], f['y'] + i(4.9 if t == 'FE' else 5.2), f['z']]; T = [[go(c, ax + s, i(24.2)), ax + s] for s in '+-'] + [[go(e, sd + s, i(2.125)), sd + s] for s in '+-']
    elif t == 'X-2':
        g = 1 if f['wall'][0] == '+' else -1; a = 0 if f['wall'][1] == 'x' else 2; o = 'z' if a == 0 else 'x'; c = [0, f['y'], 0]; c[a] = f['face'] - g * i(8 if f.get('flag') else 1.6); c[2 - a] = f['at']
        T = [[go(c, 'y+', i(7.5)), 'y+']] + ([] if f.get('flag') else [[go(go(c, 'y+', i(3.75)), o + s, i(6)), o + s] for s in '+-'])
    else: c = [f['x'], f['y'] - .068, f['z']]; T = [[go(c, d, .17), d] for d in SIDE]
    node(nm, f['circuit'], c, T, 'P' if f['level'] == 'B6' and PLENUM(c[0], c[1], c[2]) else '')
EXTRA = []
on = lambda s, h, d: go([s['at'][k] + s['out'][k] * d for k in range(3)], 'y+', h)
for r in PW['receptacles']: p = on(r, i(2.3), i(.85)); EXTRA.append(node('the receptacle ' + r['n'], r['circuit'], p, [[p, 'y+']]))
for s in PW['sumps']:
    if s['wall']: p = on(s['wall'], .4, i(2.2))
    else: q = s['post']; p = [q[0], q[1] + 4.7, q[2] + (1 if q[2] < 0 else -1) * i(2.2)]
    EXTRA.append(node('the sump starter ' + s['n'], s['circuit'], p, [[p, 'y+']]))

J, k_ = [], [0]; hits = lambda q, m=.02: any(all(q[k] - m < b[k + 3] and q[k + 3] + m > b[k] for k in range(3)) for t, b in B if not t.startswith('arch:b6p'))
def edge(u, v, **o): J.append(dict(name=f'{len(J)}', u=u, v=v, o=o))
far = lambda u, v: abs(u['at'][0] - v['at'][0]) + abs(u['at'][2] - v['at'][2]) + 1.5 * abs(u['at'][1] - v['at'][1]) + (12 if u['zone'] != v['zone'] else 0)
def tree(L, home):   # the shortest tree, from home; none takes more than its ways in
    load = {id(home): 0}; IN, OUT = [home], list(L)
    while OUT:
        u, v = min(((u, v) for u in IN for v in OUT if load[id(u)] < len(u['T'])), key=lambda q: far(*q)); edge(u, v); load[id(u)] += 1; load[id(v)] = 1; IN.append(v); OUT.remove(v)
# ---- the homes: on the west face of the pull box over closet C
box = PW['closet']['box']; ROWS = [('ERPCSL5A-4', 'ERPCSL5A-2', 'LPC-1 and 3'), ('LPC-2', 'LPC-11', 'ERPCSL5A-6'), ('RPC-13', 'LPC-6', 'LPC-7'), ('LPC-9', '', 'LPC-4'), ('LPC-11, the south half', 'RPC-C', 'the smoke detection panel')]   # (its knockouts, the top row first: who goes north from the north one, who south from the south one, that none turns before another)
H = {c: [box[0], 260.25 - .5 * k, 2.7 + .5 * q] for k, r in enumerate(ROWS) for q, c in enumerate(r) if c}; TURN = [f'closet C, {r[q]}' for r in ROWS for q in ((0, 2, 1) if r[0] in ('ERPCSL5A-4', 'LPC-2', 'RPC-13') else (2, 0, 1)) if r[q]]; TURN.append(TURN.pop(TURN.index('closet C, LPC-6')))
HOME = lambda c: (lambda p: node(f'closet C, {c}', c, p, [[p, 'x-']]))(H.pop(c))
by = {}
for n in N:
    if n not in EXTRA: by.setdefault(n['c'], []).append(n)
# the pull box P (E-A-2 rev 1): on the corridor's west wall by z 10, LPC-1 and LPC-3 (its height and size ASSUMED)
best = None
for t, b in B:
    if not t.startswith('arch:b6w:cmu') or b[3] - b[0] > 1.2 or b[5] - b[2] < 1.1 or not -14.5 < b[0] < -8 or b[4] < 249.5: continue
    for g in (1, -1):
        f = b[3] if g > 0 else b[0]
        for q in range(int((b[5] - b[2] - 1.04) / .125) + 1):
            z = b[2] + .52 + q * .125; w = sorted((f + g * .03, f + g * .35)); c = abs(z - 10) + abs(f + 12)
            if abs(z - 10) < 5 and (not best or c < best[0]) and not hits([w[0], 248, z - .5, w[1], 249, z + .5]): best = (c, dict(at=[round(f, 4), 248.5, round(z, 4)], out=[g, 0, 0]))
Pb = best and best[1]; print('pull box P', best)
if Pb:
    x, y, z = Pb['at'][0] + Pb['out'][0] * .17, 249.0, Pb['at'][2]; p1 = node('the pull box P, in', 'P', [x, y, z - .25], [[[x, y, z - .25], 'y+']]); p2 = node('the pull box P, out', 'P', [x, y, z + .25], [[[x, y, z + .25], 'y+']])
    L = by.pop('LPC-1') + by.pop('LPC-3'); a = min((n for n in L if n['zone'] == 'P'), key=lambda n: math.hypot(n['at'][0] + 12.3, n['at'][2] + 9.8)); L.remove(a); tree(L, a); edge(a, p1); edge(p2, HOME('LPC-1 and 3'), size='1')
def rise(p):   # (where a conduit can go straight up through B4's slab: nothing there but the slab, from El 261.6 to over it; the nearest such place)
    H = np.array([b for t, b in B if t != 'arch:b4:slab' and not re.match('slurry|rock|terrain|tieback|arch:sign|.*:paint', t) and b[4] > 261.6 and b[1] < 265.3 and abs(b[0] - p[0]) < 20 + b[3] - b[0] and abs(b[2] - p[2]) < 20 + b[5] - b[2]]); F = np.array([b for t, b in B if t == 'arch:b4:slab'])
    for d in np.arange(0, 9, .25):
        for a in np.arange(0, 2 * math.pi, math.pi / 16):
            x, z = p[0] + d * math.cos(a), p[2] + d * math.sin(a); lo, hi = np.array([x - .12, 261.6, z - .12]), np.array([x + .12, 265.3, z + .12])
            if not ((H[:, 3:] > lo) & (H[:, :3] < hi)).all(1).any() and abs(x) < 101 and abs(z) < 101: return [round(x, 3), 264.75, round(z, 3)]
    raise SystemExit(f'no way up by {p}')
for c, L in sorted(by.items()):
    if c.startswith('STAIR'):
        q = max(L, key=lambda n: n['at'][1]); T = max(q['T'], key=lambda t: t[1] == 'y+'); up = node(f'up through B4, {c}', c, None, []); up['at'] = rise(q['at']); up['up'] = 1; tree([n for n in L if n is not q] or [], q); edge(q, up)
    else: tree(L, HOME(c))
# (LPC-11 north and south of F.E. 50's shaft: no way from one half to the other but through the shaft: each its own way home)
for j in [j for j in J if {j['u']['n'], j['v']['n']} == {'LPC-11, FH at 2, 10', 'LPC-11, FD at -7, -10'}]: J.remove(j); edge(HOME('LPC-11, the south half'), next(n for n in N if n['n'] == 'LPC-11, FD at 17, -12')); J[-1]['u']['c'] = 'LPC-11'
# the receptacles and the starters: their wires in the nearest light's conduits (those of the emergency panel with its own)
fam = lambda c: c.startswith('ERPC')
for e in EXTRA:
    L = [n for n in N if n not in EXTRA and re.match('E?[LR]PC', n['c']) and fam(n['c']) == fam(e['c']) and len(n['T']) > 1 and sum(n in (j['u'], j['v']) for j in J) < len(n['T'])]; edge(min(L, key=lambda n: far(n, e)), e)
# ---- the casings' lights: from the switch beside the door through the casing, light to light
for r in PW['rooms']:
    if not r['switch']: continue
    own = 'VS-S5-9A' if r['unit'].startswith('VS-S5-9') else r['unit']; p = on(r['switch'], .2, i(1)); sw = 2 if r['switch']['out'][0] else 0; side = lambda e: [p[k] + (e if k == sw else 0) for k in range(3)]; s = node('the switch of ' + r['unit'], 'CL', p, [[side(e), 'y+'] for e in (0, .07, -.07)]); L = []   # (from its box's top, clear of a rib beside it)
    for l in r['lights']: c = [l[0], l[1] - i(1.0 if r['unit'] == 'ACS-S5-2' else .8), l[2]]; L.append(node(f"the casing's light at {l[0]:.0f}, {l[2]:.0f}", 'CL', c, [[go(c, d, i(2.3)), d] for d in SIDE]))
    n0 = len(J); tree(L, s)
    for j in J[n0:]: j['o'].update(own=r['unit'], casing=f'^mech:ahu:{own}:(casing|flange|frame|stiffener|rib|safing)', lo=243, hi=max(l[1] for l in r['lights']) + (7 if r['unit'].startswith('VS-S5-9') else 1.2))   # (VS-S5-9's lights stand on both sides of its filters: over the casing's roof from one to the other)
# ---- the first fire alarm (E-A-2 rev 1: the panel's and the T.S.C.'s wires "to C.P.B.", 1 1/4" between them; E-A-98, E-A-107, E-A-130: horns, station, telephone): to the terminal cabinet, the ways ASSUMED
def dev(n, s, h, d, dz=0.0):
    p = on(s, h, d); a = 2 if s['out'][0] else 0; p[a] += dz; return node(n, 'FA', p, [[p, 'y+']])
t = FA['terminals']; k = 0
for n, s, h, d in [(f"the horn, {q['n']}", q, i(2.6), i(1)) for q in FA['horns'] if q.get('at')] + [('the emergency station', FA['station'], .48, .17), ('the emergency telephone', FA['phone'], .58, .15)]:
    edge(dev(n, s, h, d), dev('the terminal cabinet', t, 1.0, .24, -.42 + .18 * k), fa=1); k += 1
edge(dev('the terminal cabinet', t, 1.0, .24, -.42 + .18 * k), dev('the smoke detection panel', FA['panel'], 1.6, .29, -1.2), fa=1, size='1.25'); edge(dev('the smoke detection panel', FA['panel'], 1.6, .29, .3), HOME('the smoke detection panel'), fa=1, size='1.25')
BOX = {}
def PULL(b):   # (one of the alarm loop's pull boxes: a knockout on each side, two where it is wide enough)
    if b['n'] not in BOX: BOX[b['n']] = node('the pull box ' + b['n'], 'FA', b['at'], [[[p[0], p[1] + e, p[2]] if d[0] != 'y' else p, d] for d in SIDE for e in ((.1, -.1) if d[0] != 'y' else (0,)) for p in [go(b['at'], d, i(2.34))]])
    return BOX[b['n']]
for q in R('data/tower_a/b6_fire.json').get('pulls', []):   # (a pull station to the alarm loop's nearest pull box)
    e = dev('the pull station, ' + q['n'], q, .31, .07); b = min(R('data/tower_a/b6_fire.json')['boxes'], key=lambda b: math.dist(b['at'], e['at'])); 
    if q['n'] != 'the core': edge(e, PULL(b), fa=1)   # (the core's: right under the detectors' terminal box, a nipple into it: FIX)
FIX = [dict(name='the telephone cabinet to the pull box over it', size='1.25', fa=1, pts=[[10.85, 248.6, 2.5], [10.85, box[1], 2.5]]),
       dict(name="the pull station, the core to the detectors' terminal box over it", size='0.75', fa=1, own='x', pts=[[13.085, 246.21, 43.028], [13.085, 246.35, 43.028]])]
# (v2.19.12, the user: "at j-4, make sure that conduit hugs the wall until it has to bump out because of the b5 level framing": on the wall up to the casing of 5359; K-1's on it beside the stair's sign)
HAND = {
        ('the pull station, Stair J-4', 'the pull box 6j'): [[71.013, 246.31, -93.809], [71.013, 251.15, -93.809], [70.25, 251.15, -93.809], [70.25, 258.9, -93.809], [70.25, 258.9, -95.375], [69.32, 258.9, -95.375]],
        ('the pull station, Stair K-1', 'the pull box 8h'): [[-102.014, 246.31, 84.683], [-102.014, 246.45, 84.683], [-102.014, 246.72, 84.84], [-102.014, 258.9, 84.84], [-102.014, 258.9, 75.125], [-93.07, 258.9, 75.125]],
        ("the casing's light at -15, -54", "the casing's light at -12, -46"): [[-14.618, 249.08, -53.58], [-13.25, 249.08, -53.58], [-13.25, 248.7, -53.58], [-12.35, 248.7, -53.58], [-12.35, 249.75, -53.58], [-12.35, 249.75, -47.25], [-12.35, 249.25, -47.25], [-12.35, 249.25, -46.172]],   # (straight up through a low roof)
        ('LPC-1, FD at 18, 14', 'LPC-1, FD at 18, 36'): [[17.857, 250.567, 14.34], [19.5, 250.567, 14.34], [19.5, 250.567, 36.21], [17.757, 250.567, 36.21]],   # (round the emergency light between them, that its own can get out)
        ('STAIR-J4, FE at 74, -96', 'STAIR-J4, FE at 74, -101'): [[74.2, 252.542, -98.387], [74.2, 252.542, -98.63], [73.88, 252.542, -98.63], [73.88, 252.542, -98.883]],
        ('ERPCSL5A-4, FD-E at -45, -10', 'ERPCSL5A-4, FD-E at -97, -32'): [[-47.047, 262.667, -10.19], [-47.5, 262.667, -10.19], [-47.5, 261.108, -10.19], [-72.0, 261.108, -10.19], [-72.0, 261.108, -33.633], [-96.0, 261.108, -33.633], [-96.0, 262.66, -33.633], [-96.455, 262.66, -33.633]]}   # (between ACR-S5-1's duct and the steel; the one before it: half a foot between two lights' ends: straight across, less than the grid can)

# ---- the ways
def clear(t, r, s=.56):   # (from a way in the conduit can go on: nothing but fixtures in its first six inches)
    a, e = go(t[0], t[1], .06), go(t[0], t[1], s); q = [min(a[k], e[k]) - (0 if AX[t[1]][k] else r) for k in range(3)] + [max(a[k], e[k]) + (0 if AX[t[1]][k] else r) for k in range(3)]
    k = str((t, r))
    if k not in SEEN: SEEN[k] = not bool(((HARD[:, 3:] > q[:3]) & (HARD[:, :3] < q[3:])).all(1).any())
    return SEEN[k]
HARD, SEEN = np.array([b for n, b in B if not n.startswith(('slurry', 'rock', 'terrain', 'tieback', 'arch:b6p', 'elec:', 'mech:ahu'))]), {}
for n in N:   # (a sign outside the wall, beyond the router's ground: its conduit straight in through the wall over it)
    if n['at'][2] < -103.9 and n['T'][0][1] == 'y+':
        p = n['T'][0][0]; y = round(p[1] + .3, 3); z = next((z for z in np.arange(-101.75, -99, .25) if clear([[p[0], y, z], 'z+'], .05, .9)), -101.5); n['T'] = [[[p[0], y, round(float(z), 3)], 'z+']]; n['tail'] = [[p[0], y, p[2]], list(p)]; print(n['n'], 'in at z', z)
def other(j, k):
    """two of its circuit's lights to join instead, one on each side of the gap it leaves: the k-th nearest pair"""
    c = j['u']['c']
    if j['v']['n'] == 'the terminal cabinet' and c == 'FA':   # (no room left over the cabinet: to the alarm loop's nearest pull box)
        b = sorted(R('data/tower_a/b6_fire.json')['boxes'], key=lambda b: math.dist(b['at'], j['u']['at'])); b = b[k] if k < len(b) else None
        return b and (j['u'], PULL(b))
    if any(j['v'] is e for e in EXTRA):   # (a receptacle, a starter: the next nearest light of its family)
        L = sorted((n for n in N if not any(n is e for e in EXTRA) and re.match('E?[LR]PC', n['c']) and fam(n['c']) == fam(j['v']['c']) and len(n['used']) < len(n['T'])), key=lambda n: far(n, j['v']))
        return (L[k + 1], j['v']) if k + 1 < len(L) else None
    def side(n, every=False):
        S, G = [n], [n]
        while G:
            m = G.pop()
            for q in J:
                if q is j or any(q is g for g in GONE): continue
                for a, b in ((q['u'], q['v']), (q['v'], q['u'])):
                    if a is m and not any(b is x for x in S) and (every or b['c'] == c): S.append(b); G.append(b)
        return S
    if k >= 2 and re.match('E?[LR]PC', c):   # (a light by itself, too far from its circuit's others: by the nearest of its panel's, its wires with theirs)
        own = side(j['v'], True); lone = j['v']
        if any(n['n'] in TURN for n in own): own = side(j['u'], True); lone = j['u']   # (whichever side the closet is not on)
        L = sorted((n for n in N if not any(n is e for e in own) and not any(n is e for e in EXTRA) and re.match('E?[LR]PC', n['c']) and fam(n['c']) == fam(c) and len(n['used']) < len(n['T'])), key=lambda n: far(n, lone))
        return (L[k - 2], lone) if k - 2 < len(L) else None
    if c != j['v']['c'] or j['v'].get('up'): return None
    load = lambda n: len(n['used']); A, E = side(j['u']), side(j['v']); P = sorted(((far(a, e), x, y) for x, a in enumerate(A) for y, e in enumerate(E) if load(a) < len(a['T']) and load(e) < len(e['T']) and not (a is j['u'] and e is j['v'])), key=lambda q: q[0])
    return (A[P[k][1]], E[P[k][2]]) if k < len(P) else None
GONE = []
def straight(P):   # (no point within a straight stretch, none twice)
    Q = []
    for p in P:
        p = [round(float(v), 4) for v in p]
        if Q and math.dist(Q[-1], p) < .01: continue
        while len(Q) > 1:
            a, b = [[y - x for x, y in zip(u, v)] for u, v in ((Q[-2], Q[-1]), (Q[-1], p))]
            if sum(x * y for x, y in zip(a, b)) > .9999 * math.hypot(*a) * math.hypot(*b): Q.pop()
            else: break
        Q.append(p)
    return Q
def job(j, turn=0):
    u, v, o = j['u'], j['v'], j['o']; r = {'0.75': .04375, '1': .0548, '1.25': .0692}[o.get('size', '0.75')]
    def cost(a, b): pa, pb = go(a[0], a[1], 1), go(b[0], b[1], 1); return sum(abs(pa[k] - pb[k]) for k in range(3)) + (2 if a[1] == 'y-' else 0) + (2 if b[1] == 'y-' else 0)
    Tv = [[[v['at'][0], 262.2, v['at'][2]], 'y-']] if v.get('up') else [[[v['at'][0], 243.25, v['at'][2]], 'y+']] if v['at'][1] < 243.2 else v['T']; free = lambda n, T: [t for t in T if str(t) not in n['used'] and clear(t, r)] or [t for t in T if str(t) not in n['used']]
    W = sorted(((cost(a, b), a, b) for a in free(u, u['T']) for b in free(v, Tv)), key=lambda q: q[0])
    if turn >= len(W): return None
    _, a, b = W[turn]; j['ways'] = (a, b); A, E = a[0], b[0]; back = b[1][0] + ('-' if b[1][1] == '+' else '+'); dx, dz = abs(A[0] - E[0]), abs(A[2] - E[2])
    pl = u['zone'] == v['zone'] == 'P'; q = dict(name=j['name'], r=r, a=A, b=E, da=a[1], db=back, w=dx * dz / max(1, math.hypot(dx, dz)) + 4 + 3 * turn, stick=.02, exact=14, lo=o.get('lo', 252.6 if pl else min(249, A[1] - 2, E[1] - 2)), hi=o.get('hi', 255.05 if pl else max(262.6, A[1] + .3, E[1] + .3)), min=.5, free=.5, gap=.05, hw=1.3, bend=14, max=4e6 if turn < 5 else 1.5e7)
    if not pl and not o.get('own'): q['pref'] = 261
    if o.get('casing'): q['pass'] = o['casing']
    if v.get('up'): q.update(db='y+')
    return q
if __name__ == '__main__':
    small = [b for t, b in B if (re.match('^elec:b6|^fa:|^arch:(light|sign)', t) or t.endswith(':mark') or ':hanger' in t or re.search(':(rib|shut)$', t)) and max(b[k + 3] - b[k] for k in range(3)) > .05]; print(len(N), 'nodes,', len(J), 'conduits'); RUNS, left = [], sorted(J, key=lambda j: min([TURN.index(n['n']) for n in (j['u'], j['v']) if n['n'] in TURN] + [99]))   # (the ways home first: their first feet are the narrowest)
    # `again "<from>|<to>" ...`: these alone, the others kept as they lie in the file (those of the same names dropped)
    AG = [q.split('|') for q in sys.argv[2:]] if sys.argv[1:2] == ['again'] else []
    if AG:
        OLD = R('data/tower_a/b6_lightpower.json')['runs']; RUNS = [q for q in OLD if q['name'] not in {f'{a} to {b}' for a, b in AG} and q['name'] not in {f['name'] for f in FIX} | {f'{a} to {b}' for p in HAND for a, b in (p, p[::-1])}]
        for q in RUNS:
            q['pts'] = straight(q['pts']); small += [[min(a[k], b[k]) - .0438 for k in range(3)] + [max(a[k], b[k]) + .0438 for k in range(3)] for a, b in zip(q['pts'], q['pts'][1:])]
            for n in N:
                for t in n['T']:
                    if min(math.dist(t[0], q['pts'][0]), math.dist(t[0], q['pts'][-1])) < .03: n['used'].add(str(t))
        by_n = {n['n']: n for n in N}; was = {(j['u']['n'], j['v']['n']): j['o'] for j in J}; left = [dict(name=f'a{k}', u=by_n[a], v=by_n[b], o=was.get((a, b)) or ({'fa': 1} if 'FA' in (by_n[a]['c'], by_n[b]['c']) else {})) for k, (a, b) in enumerate(AG)]
    for j in list(J):
        P = HAND.get((j['u']['n'], j['v']['n'])) or HAND.get((j['v']['n'], j['u']['n']))
        if P:
            left = [q for q in left if q is not j]; RUNS.append(dict(name=f"{j['u']['n']} to {j['v']['n']}", size='0.75', **({'own': j['o']['own']} if j['o'].get('own') else {}), pts=P, lb=P[1:-1])); small += [[min(a[k], b[k]) - .0438 for k in range(3)] + [max(a[k], b[k]) + .0438 for k in range(3)] for a, b in zip(P, P[1:])]
            for n in (j['u'], j['v']):
                for t in n['T']:
                    if min(math.dist(t[0], P[0]), math.dist(t[0], P[-1])) < .03: n['used'].add(str(t))
    small += [[n['at'][0] - .5, n['at'][1] - .05, n['at'][2] - .05, n['at'][0], n['at'][1] + .05, n['at'][2] + .05] for n in N if n['n'] in TURN]   # (each one's first half foot kept free of the others)
    json.dump(small, open(SITE + 'laid_l.json', 'w'))
    for turn in range(4 if AG else 7):
        Q = []
        for j in list(left):
            if turn >= 2 and not AG:   # (no way between these two: the next nearest two of the circuit)
                o = other(j, turn - 2)
                if o: n = dict(j, u=o[0], v=o[1]); GONE.append(j); left[left.index(j)] = n; J.append(n); j = n
            q = job(j, turn if turn < 2 or AG else turn % 2)
            if q and turn >= 5: q['max'] = 1.5e7
            if q and AG: q.update(max=3e7, exact=60, w=q['w'] + 6)
            if q and turn >= 3 and not AG: q.update(min=.25, gap=.03, w=q['w'] + 12, free=.8)
            if q: Q.append((j, q)); [n['used'].add(str(t)) for n, t in zip((j['u'], j['v']), j['ways']) if not n.get('up')]
        json.dump([q for _, q in Q], open(SITE + 'jobs_l.json', 'w')); r = subprocess.run(['node', '--max-old-space-size=8000', 'tools/plans/route3d.mjs', SITE + 'jobs_l.json', SITE + 'out_l.json', SITE + 'laid_l.json'], capture_output=True, text=True); print(r.stdout[-30000:] if turn > 1 or AG else '', r.stderr[-600:]); O = R(SITE + 'out_l.json'); done = set()
        for j, q in Q:
            P = O.get(j['name'])
            if not P: [n['used'].discard(str(t)) for n, t in zip((j['u'], j['v']), j['ways'])]; continue
            LB, name, more = O.get(j['name'] + '#lb') or [], f"{j['u']['n']} to {j['v']['n']}", dict(size=j['o'].get('size', '0.75'), **({'fa': 1} if j['o'].get('fa') else {}), **({'own': j['o']['own']} if j['o'].get('own') else {})); done.add(j['name'])
            if j['v']['at'][1] < 243.2:   # (down into a pit; another receptacle's box in its way: in at its top, on from its bottom)
                x, z, y0, y1 = P[-1][0], P[-1][2], P[-1][1], j['v']['T'][0][0][1]
                for t, q0 in sorted(((t, b) for t, b in B if t == 'arch:light:device:box' and b[0] < x < b[3] and b[2] < z < b[5] and b[1] > y1 + .1 and b[4] < y0), key=lambda q: -q[1][4]):
                    P.append([x, q0[4], z]); z = round(z + .025, 4); RUNS.append(dict(name=name, **more, pts=straight(P), **({'lb': LB} if LB else {}))); P, LB, name = [[x, q0[1], z]], [], name + ', on from the box over it'
                P.append([x, y1, z])
            if j['u'].get('tail'): LB = LB + [j['u']['tail'][0]]; P = j['u']['tail'][::-1] + P   # (beyond the wall: a conduit body, no bend)
            if j['v'].get('tail'): LB = LB + [j['v']['tail'][0]]; P += j['v']['tail']
            if j['v'].get('up'): P.append([P[-1][0], 265.2, P[-1][2]])
            RUNS.append(dict(name=name, **more, pts=straight(P), **({'lb': LB} if LB else {})))
        left = [j for j in left if j['name'] not in done]; print('turn', turn, 'left', [(j['u']['n'], j['v']['n']) for j in left], flush=True)
        if not left: break
    # every light with a way home?  (the casings' lights hang on their own switch, the stairs' go up)
    top = {}
    def root(x):
        while top.setdefault(x, x) != x: x = top[x]
        return x
    for q in RUNS + FIX:
        x, y = q['name'].replace(', on from the box over it', '').split(' to ', 1); top[root(x)] = root(y)
    top[root('the pull box P, in')] = root('the pull box P, out'); home = {root(x) for x in list(top) if x.startswith(('closet C', 'the switch of', 'up through', 'the pull box', 'the terminal cabinet', 'the detectors'))}; print('no way home:', [n['n'] for n in N if n['n'] not in ('the pull box P, in',) and root(n['n']) not in home and 'telephone cabinet' not in n['n']])
    print('no way:', [f"{j['u']['n']} to {j['v']['n']}" for j in left]); print('%.0f ft' % sum(math.dist(a, b) for q in RUNS for a, b in zip(q['pts'], q['pts'][1:])))
    json.dump(dict(src='tools/plans/b6_lightpower.py', p=Pb, runs=RUNS + FIX), open('data/tower_a/b6_lightpower.json', 'w', newline='\n'), indent=1)
