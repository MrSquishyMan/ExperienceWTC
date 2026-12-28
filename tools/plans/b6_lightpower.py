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
    if re.match('(elec|fa):b6:(wire(?!way)|pull_p|jbox)', p[0]): continue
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
        s, top = f['stems'][0]; c = [f['x'] + (i(s) if X else 0), top - .13, f['z'] + (0 if X else i(s))]; T = [[go(c, d, i(2.34)), d] for d in SIDE]
    elif t[0] == 'F':
        c = [f['x'], f['y'] + i(4.9), f['z']]; e = [f['x'], f['y'] + i(4.9 if t == 'FE' else 5.2), f['z']]; T = [[go(c, ax + s, i(24.2)), ax + s] for s in '+-'] + [[go(e, sd + s, i(2.125)), sd + s] for s in '+-']
    elif t == 'X-2':
        g = 1 if f['wall'][0] == '+' else -1; a = 0 if f['wall'][1] == 'x' else 2; o = 'z' if a == 0 else 'x'; c = [0, f['y'], 0]; c[a] = f['face'] - g * i(8 if f.get('flag') else 1.6); c[2 - a] = f['at']
        T = [[go(c, 'y+', i(7.5)), 'y+']] + ([] if f.get('flag') else [[go(go(c, 'y+', i(3.75)), o + s, i(6)), o + s] for s in '+-'])
    else: c = [f['x'], f['y'] - .068, f['z']]; T = [[go(c, d, .17), d] for d in SIDE]
    node(nm, f['circuit'], c, T, 'P' if f['level'] == 'B6' and PLENUM(c[0], c[1], c[2]) else '')
# v2.19.13 (the user: "lighting conduits needs to be run along the underside of the floor slab above the fixture, and hit a junction box in or near the fixture which has a separate connection to the light. not all the
# jumping around or floating"): each light has a box on the slab over it (or on its own outlet there) and one connection of its own down to it, with one bend at most where there is room; the circuits run from box to
# box on the slab along the beams' bays, and straight on under the beams where they cross them.  The stairs' conduit is in their walls (E-A-2 note 5 and E-A-3 note 4 have it exposed in the machine room alone).
STAIRS = [n for n in N if n['c'].startswith('STAIR')]; N[:] = [n for n in N if not n['c'].startswith('STAIR')]
SOL = [(t, b) for t, b in B if not re.match('slurry|rock|terrain|tieback|arch:b6p|arch:light:device', t) and not re.search('^(mech|plumb|fa|elec:b6:(?!bank)).*:hanger|:paint|:mark', t)]; CELL = {}   # (what stands over each 4 ft square)
for t, b in SOL:
    o = bool(re.match('(arch|str):b[45]:(slab|beam|casing)|arch:b[45]:(downstand|band)', t))
    for a in range(max(-28, int(b[0] // 4)), min(28, int(b[3] // 4) + 1)):
        for c in range(max(-28, int(b[2] // 4)), min(28, int(b[5] // 4) + 1)): CELL.setdefault((a, c), []).append((b, o))
def free(q): return not any(b[3] > q[0] and b[0] < q[3] and b[5] > q[2] and b[2] < q[5] and b[4] > q[1] and b[1] < q[4] for a in range(int(q[0] // 4), int(q[3] // 4) + 1) for c in range(int(q[2] // 4), int(q[5] // 4) + 1) for b, _ in CELL.get((a, c), ()))
def over(x, z, y): return min((b[1] for b, o in CELL.get((int(x // 4), int(z // 4)), ()) if o and b[0] < x < b[3] and b[2] < z < b[5] and b[1] > y), default=None)
def flat(x, z, y):   # (one flat underside over a box)
    v = over(x, z, y); return v if v is not None and all(over(x + a, z + c, y) == v for a in (-.2, .2) for c in (-.2, .2)) else None
R0 = .06; tube = lambda a, b: [min(a[k], b[k]) - R0 for k in range(3)] + [max(a[k], b[k]) + R0 for k in range(3)]
def ups(q, d):   # from q (the way d) on and up to a box: [(length, box, its underside, path)]
    c = flat(q[0], q[2], q[1])
    if c is None or c - q[1] < .5: return None
    if free(tube(go(q, 'y+', .17), [q[0], c - .24, q[2]])) and free([q[0] - .2, c - .24, q[2] - .2, q[0] + .2, c - .005, q[2] + .2]): return c
def bent(q, d, e):   # (room for the bend at q, come along d, gone along e: three places of its curve)
    R = .376; return all(free([v - R0 for v in p] + [v + R0 for v in p]) for a in (22.5, 45, 67.5) for p in [go(go(q, d, -R * (1 - math.sin(math.radians(a)))), e, R * (1 - math.cos(math.radians(a))))])
def drops(n):
    out = []
    for p, d in n['T']:
        if d == 'y+':
            c = ups(p, d)
            if c: out.append((0, [p[0], c - .13, p[2]], [list(p), [p[0], c - .21, p[2]]], None))
            continue
        c = flat(p[0], p[2], p[1] - .3)
        if c is not None and c - p[1] < .35:   # (it hangs right on the slab: its box beside it there)
            for s in np.arange(.75, 5, .125):
                q = go(p, d, float(s)); v = flat(q[0], q[2], p[1] - .3)
                if v is None or abs(v - c) > .02 or not free(tube(go(p, d, .17), q)): break
                if free([q[0] - .2, c - .24, q[2] - .2, q[0] + .2, c - .005, q[2] + .2]): out.append((float(s), [q[0], p[1], q[2], c], [list(p), go(q, d[0] + '-+'[d[1] == '-'], .167)], d))
            continue
        for s in np.arange(.5, 7, .125):
            q = go(p, d, float(s))
            if not free(tube(go(p, d, .17), q)): break
            c = ups(q, d) if bent(q, d, 'y+') else None
            if c: out.append((float(s), [q[0], c - .13, q[2]], [list(p), q, [q[0], c - .21, q[2]]], None))
            if s % .5 == 0:
                for e in SIDE:
                    if e[0] == d[0]: continue
                    for s2 in np.arange(.5, 6, .5):
                        q2 = go(q, e, float(s2))
                        if not free(tube(q, q2)): break
                        c = ups(q2, e) if bent(q, d, e) and bent(q2, e, 'y+') else None
                        if c: out.append((float(s + s2) + 5, [q2[0], c - .13, q2[2]], [list(p), q, q2, [q2[0], c - .21, q2[2]]], None)); break
    return out
DROPS, BOXES = [], []
CAND = {}
for n in N:
    p = n['T'][0][0]; c = over(n['at'][0], n['at'][2], n['at'][1])
    if len(n['T']) == 4 and all(d in SIDE for _, d in n['T']) and c is not None and c - n['at'][1] < .3 and abs(math.dist(n['T'][0][0], n['at']) - i(2.34)) < .01: n['on'] = 1; continue
    if ', R at' in n['n']: n['on'] = 1; continue   # (its stem's outlet on the slab or the beam is its box)
    # (the user: "The lights can act as a junction box as well, in one end and out the other. junction boxes are for multi-way splits": a light right under its slab takes the conduit in at one end and lets it out at the other;
    #  only where its circuit splits there is a box beside it)
    if all(d in SIDE for _, d in n['T']) and c is not None and any((v := flat(q[0], q[2], q[1] - .3)) is not None and v - q[1] < .35 for q, d in n['T'][:2]): n.update(on=1, through=1, T2=list(n['T']), T=n['T'][:2]); CAND['* ' + n['n']] = drops(dict(n, T=n['T2'])); continue
    CAND[n['n']] = drops(n)
    if not CAND[n['n']]: print('NO BOX over', n['n'], [round(v, 2) for v in n['at']], 'under', c)
PICK = {k: min(v, key=lambda q: q[0]) for k, v in CAND.items() if v and k[0] != '*'}; where = lambda n: PICK[n['n']][1][:3] if n['n'] in PICK else n['at']
for _ in range(4):   # (in one line with their circuit's others)
    for n in N:
        if n['n'] not in PICK: continue
        near = [where(m) for m in N if m is not n and m['c'] == n['c'] and math.dist(where(m), where(n)) < 32]
        def cost(q):
            v = 0
            for a, o in ((0, 2), (2, 0)):
                L = [abs(w[a] - q[1][a]) for w in near if abs(w[a] - q[1][a]) < 3 and abs(w[o] - q[1][o]) > 3]
                if L: v += min(3, min(L) * 6) - 3
            return q[0] + v
        PICK[n['n']] = min(CAND[n['n']], key=cost)
def boxed(n, pick):
    if 1:
        s, b, P, d = pick; b = [round(float(v), 4) for v in b]; DROPS.append((n['n'], [[round(float(v), 4) for v in p] for p in P])); n['at'] = b; back = d and d[0] + '-+'[d[1] == '-']; T4 = [[go(b, e, i(2.34)), e] for e in SIDE if e != back]; n['T'] = [w for w in T4 if free(tube(go(w[0], w[1], .07), go(w[0], w[1], .6)))] or T4; BOXES.append((b + [round(b[1] + .13, 4)])[:4]); n['on'] = 1; n['at'] = b[:3]; n.pop('through', 0)
for n in N:
    if n['n'] in PICK: boxed(n, PICK[n['n']])
print(len(N), 'lights,', len(BOXES), 'boxes of their own,', sum(len(P) - 2 for _, P in DROPS), 'bends in their connections')
EXTRA = []
on = lambda s, h, d: go([s['at'][k] + s['out'][k] * d for k in range(3)], 'y+', h)
for r in PW['receptacles']: p = on(r, i(2.3), i(.85)); EXTRA.append(node('the receptacle ' + r['n'], r['circuit'], p, [[p, 'y+']]))
for s in PW['sumps']:
    if s['wall']: p = on(s['wall'], .4, i(2.2))
    else: q = s['post']; p = [q[0], q[1] + 4.7, q[2] + (1 if q[2] < 0 else -1) * i(2.2)]
    EXTRA.append(node('the sump starter ' + s['n'], s['circuit'], p, [[p, 'y+']]))

J, k_ = [], [0]; hits = lambda q, m=.02: any(all(q[k] - m < b[k + 3] and q[k + 3] + m > b[k] for k in range(3)) for t, b in B if not t.startswith('arch:b6p'))
def edge(u, v, **o): J.append(dict(name=f'{len(J)}', u=u, v=v, o=o))
CROSS = {}
def cross(a, b):   # (how many beams a straight way under the slab meets)
    k = (tuple(a), tuple(b))
    if k not in CROSS:
        n = max(1, int(math.dist(a, b) / .4)); v = [over(a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n, 258.5) for q in range(n + 1)]; v = [w is not None and w < 262.5 for w in v]; CROSS[k] = sum(1 for p, q in zip(v, v[1:]) if q and not p)
    return CROSS[k]
WL = np.array([b for t, b in B if t.startswith('arch:b6w:cmu')]); WM = {}
def walls(a, b):   # (how many walls stand between two places, by the better of the two ways round)
    k = (tuple(a), tuple(b))
    if k not in WM:
        y = min(a[1], b[1]) - .3; Q = WL[(WL[:, 1] < y) & (WL[:, 4] > y)]
        def leg(p, q, z):   # along x (z 0) or z (2)
            o = 2 - z; lo, hi = sorted((p[z], q[z])); I = sorted((w[z], w[z + 3]) for w in Q[(Q[:, o] < p[o]) & (Q[:, o + 3] > p[o]) & (Q[:, z + 3] > lo) & (Q[:, z] < hi)]); n, end = 0, -1e9
            for s0, s1 in I: n += s0 > end + .4; end = max(end, s1)
            return n
        m1, m2 = (b[0], 0, a[2]), (a[0], 0, b[2]); WM[k] = min(leg(a, m1, 0) + leg(m1, b, 2), leg(a, m2, 2) + leg(m2, b, 0))
    return WM[k]
def far(u, v):   # (along the beams' bays rather than across them, straight rather than round a corner)
    a, b = u['at'], v['at']; dx, dz = abs(a[0] - b[0]), abs(a[2] - b[2]); A, E = (a[0], a[2]), (b[0], b[2])
    return dx + dz + 1.5 * abs(a[1] - b[1]) + (12 if u['zone'] != v['zone'] else 0) + 4 * min(cross(A, m) + cross(m, E) for m in ((a[0], b[2]), (b[0], a[2]))) + (5 if min(dx, dz) > .2 else 0) + 25 * walls(a, b)
def tree(L, home):   # the shortest tree, from home; none takes more than its ways in
    load = {id(home): 0}; IN, OUT = [home], list(L)
    while OUT:
        u, v = min(((u, v) for u in IN for v in OUT if load[id(u)] < (4 if u.get('through') else len(u['T']))), key=lambda q: far(*q) + (14 if q[0].get('through') and load[id(q[0])] > 1 else 0)); edge(u, v); load[id(u)] += 1; load[id(v)] = 1; IN.append(v); OUT.remove(v)
# ---- the homes: on the west face of the pull box over closet C
box = PW['closet']['box']; ROWS = [('ERPCSL5A-4', 'ERPCSL5A-2', 'LPC-1 and 3'), ('LPC-2', 'LPC-11', 'ERPCSL5A-6'), ('RPC-13', 'LPC-6', 'LPC-7'), ('LPC-9', '', 'LPC-4'), ('LPC-11, the south half', 'RPC-C', 'the smoke detection panel')]   # (its knockouts, the top row first: who goes north from the north one, who south from the south one, that none turns before another)
H = {c: [box[0], 260.25 - .5 * k, 2.7 + .5 * q] for k, r in enumerate(ROWS) for q, c in enumerate(r) if c}; TURN = [f'closet C, {r[q]}' for r in ROWS for q in ((0, 2, 1) if r[0] in ('ERPCSL5A-4', 'LPC-2', 'RPC-13') else (2, 0, 1)) if r[q]]; MID = {f'closet C, {r[1]}' for r in ROWS}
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
    L = [n for n in N if n not in EXTRA and re.match('E?[LR]PC', n['c']) and fam(n['c']) == fam(e['c']) and len(n['T']) > 1 and sum(n is j['u'] or n is j['v'] for j in J) < (4 if n.get('through') else len(n['T']))]; edge(min(L, key=lambda n: far(n, e) + (14 if n.get('through') and sum(n is j['u'] or n is j['v'] for j in J) > 1 else 0)), e)
for n in N:   # (where a circuit splits at such a light: its box beside it, the nearest)
    if n.get('through') and sum(n is j['u'] or n is j['v'] for j in J) > 2:
        if CAND['* ' + n['n']]: boxed(n, min(CAND['* ' + n['n']], key=lambda q: q[0]))
        else: n['T'] = n['T2']; print('no place for a box by', n['n'])
print(sum(1 for n in N if n.get('through')), 'lights that the conduit goes through,', len(BOXES), 'boxes in all')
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
FIX = [dict(name='the terminal strip cabinet to the pull box over it', size='1.25', fa=1, pts=[[10.85, 248.6, 2.5], [10.85, box[1], 2.5]]),
       dict(name="the pull station, the core to the detectors' terminal box over it", size='0.75', fa=1, own='x', pts=[[13.085, 246.21, 43.028], [13.085, 246.35, 43.028]])]
# (v2.19.12, the user: "at j-4, make sure that conduit hugs the wall until it has to bump out because of the b5 level framing": on the wall up to the casing of 5359; K-1's on it beside the stair's sign)
HAND = {
        ('the pull station, Stair J-4', 'the pull box 6j'): [[71.013, 246.31, -93.809], [71.013, 251.15, -93.809], [70.25, 251.15, -93.809], [70.25, 261.2, -93.809], [70.25, 261.2, -94.75], [69.6, 261.2, -94.75], [69.6, 262.62, -94.75], [69.2, 262.62, -94.75]],
        ('LPC-2, FD at -51, -67', 'LPC-2, FD at -65, -67'): [[-50.805, 262.62, -68.2733], [-54.805, 262.62, -68.2733], [-54.805, 261.036, -68.2733], [-54.805, 261.036, -74.8383], [-65.08, 261.036, -74.8383], [-65.08, 261.036, -72.8383]],
        ('the pull station, Stair K-1', 'the pull box 8h'): [[-102.014, 246.31, 84.683], [-102.014, 246.45, 84.683], [-102.014, 246.72, 84.84], [-102.014, 261.5, 84.84], [-102.014, 261.5, 75.125], [-93.8, 261.5, 75.125], [-93.8, 262.62, 75.125], [-93.075, 262.62, 75.125]],
        ("the casing's light at -15, -54", "the casing's light at -12, -46"): [[-14.618, 249.08, -53.58], [-13.25, 249.08, -53.58], [-13.25, 248.7, -53.58], [-12.35, 248.7, -53.58], [-12.35, 249.75, -53.58], [-12.35, 249.75, -47.25], [-12.35, 249.25, -47.25], [-12.35, 249.25, -46.172]]}   # (straight up through a low roof)

# ---- the ways (v2.19.13: tools/plans/straight.py: the straightest, tight under the slab along the beams' bays, under the beams across them; the casings' lights keep the ways they have)
from straight import Pool, way
HIGH = [262.62, 261.3, 261.22, 261.12, 261.0, 260.85, 260.7, 260.5, 260.25, 260.0, 259.6, 259.2, 258.8, 258.4, 258.0, 257.0, 256.0]; PLEN = [254.85, 254.6, 254.35, 254.1, 253.8, 253.4, 253.0]
R_ = {'0.75': .04375, '1': .0548, '1.25': .0692}
if __name__ == '__main__':
    OLD = [q for q in R('data/tower_a/b6_lightpower.json')['runs'] if q.get('own', 'x') != 'x' or q['name'].startswith(('the switch of', "the casing's light"))]; S = Pool(B); RUNS, left = [], []
    for t, b in B:   # (lights, signs, the other conduits, boxes)
        if re.match('^elec:b6|^fa:|^arch:(light|sign)', t) and (':hanger' not in t or 'b6:bank' in t): S.put(b, 2)
    def laid(P, r): [S.put([min(a[k], b[k]) - r for k in range(3)] + [max(a[k], b[k]) + r for k in range(3)], 2) for a, b in zip(P, P[1:])]
    def keep(q): RUNS.append(q); laid(q['pts'], R_[q['size']])
    for nm, P in DROPS: keep(dict(name=f'the box over it to {nm}, its own connection', size='0.75', drop=1, pts=P[::-1]))
    for b in BOXES: S.put([b[0] - .167, b[1] - .08, b[2] - .167, b[0] + .167, b[3], b[2] + .167], 2)
    if Pb: x, y, z = [Pb['at'][k] + Pb['out'][k] * .17 for k in range(3)]; S.put([x - .17, y - .5, z - .5, x + .17, y + .5, z + .5], 2)
    HN = {f'{a} to {b}' for a, b in HAND}
    for f in FIX + [q for q in OLD if q['name'] not in HN]: keep(f)
    for n in N:
        if n['n'] in TURN: S.put([n['at'][0] - (2.2 if n['n'] in MID else .5), n['at'][1] - .05, n['at'][2] - .05, n['at'][0], n['at'][1] + .05, n['at'][2] + .05], 2, n['n'])   # (each one's first half foot kept free of the others; the middle ones', between two others, 2 ft)
    # (two groups by the west wall behind ducts: by hand; the one's wires with LPC-9's nearest light)
    LAST = {}; LAST.update({('LPC-9, FD at -97, -54', 'LPC-3, FD at -96, -53'): [[-97.38, 262.62, -56.1467], [-97.38, 262.62, -55.85], [-96.36, 262.62, -55.85], [-96.36, 249.85, -55.85], [-96.36, 249.85, -54.8267]],
                 ('LPC-3, FD at -90, 10', 'LPC-3, FD at -92, 27'): [[-90.0, 254.8283, 8.415], [-90.0, 254.8283, 9.0], [-90.0, 256.0, 9.0], [-92.31, 256.0, 9.0], [-92.31, 256.0, 24.75], [-92.31, 248.875, 24.75], [-92.31, 248.875, 25.2433]],
                 # (east of F.E. 50's shaft wall, not where the hoistway doors slide)
                 ('ERPCSL5A-2, FD-E at -9, 12', "the receptacle F.E. 50's pit"): [[-8.725, 250.5416, 14.2867], [-4.4878, 250.5416, 14.2867], [-4.4878, 247.9, 14.2867], [-3.7378, 247.9, 14.2867], [-3.7378, 247.9, 9.0], [-3.1, 247.9, 9.0], [-3.1, 247.9, 1.75], [-3.7378, 247.9, 1.75], [-3.7378, 243.175, 1.75]]})
    for j in J:
        if (j['u']['n'], j['v']['n']) == ('LPC-3, FH at -73, -42', 'LPC-3, FD at -96, -53'): j['u'] = next(n for n in N if n['n'] == 'LPC-9, FD at -97, -54')
    for j in J:
        nm = f"{j['u']['n']} to {j['v']['n']}"; P = HAND.get((j['u']['n'], j['v']['n'])) or HAND.get((j['v']['n'], j['u']['n']))
        if P: q = dict(name=nm, size='0.75', **({'own': j['o']['own']} if j['o'].get('own') else {}), pts=P, **({'fa': 1} if j['o'].get('fa') else {'lb': P[4:-1] if 'pit' in nm else P[1:-1]}))
        elif j['o'].get('own'): continue   # (the casings' lights: as they are, below)
        else: left.append(j); continue
        keep(q)
        for n in (j['u'], j['v']):
            for t in n['T']:
                if min(math.dist(t[0], q['pts'][0]), math.dist(t[0], q['pts'][-1])) < .03: n['used'].add(str(t))
    # (REDO: only the ways so named are laid again, all the others stay)
    if REDO := os.environ.get('REDO'):
        GO = re.compile(REDO); FRESH = {q['name']: q for q in RUNS}; RUNS.clear(); left = [j for j in left if GO.search(f"{j['u']['n']} to {j['v']['n']}")]; print('again:', [f"{j['u']['n']} to {j['v']['n']}" for j in left])
        AGAIN = {f"{j['u']['n']} to {j['v']['n']}" for j in left}
        for q in R('data/tower_a/b6_lightpower.json')['runs']:
            if q['name'] in AGAIN: continue
            if GO.search(q['name']): q = FRESH.get(q['name'], q); print('fresh' if q['name'] in FRESH else 'KEPT', q['name'])
            keep(q)
            for n in N + [p2 for p2 in (p1, p2)] + EXTRA:
                for t in n['T']:
                    if min(math.dist(t[0], q['pts'][0]), math.dist(t[0], q['pts'][-1])) < .03: n['used'].add(str(t))
    left.sort(key=lambda j: (0, [TURN.index(n['n']) for n in (j['u'], j['v']) if n['n'] in TURN][0]) if any(n['n'] in TURN for n in (j['u'], j['v'])) else (1, far(j['u'], j['v'])))   # (the ways home first, then the shortest)
    def parts(j):   # (its circuit's lights on either side of the gap)
        ADJ = {}
        for q in left + DONE:
            if q is not j and q not in GONE: ADJ.setdefault(id(q['u']), []).append(q['v']); ADJ.setdefault(id(q['v']), []).append(q['u'])
        def side(n):
            out, G = [n], [n]
            while G:
                for m in ADJ.get(id(G.pop()), []):
                    if not any(m is x for x in out): out.append(m); G.append(m)
            return out
        return side(j['u']), side(j['v'])
    low = lambda *Y: [round(y - o, 3) for y in Y if y < 255.5 for o in (-1.3, -.95, .4, .6, .8, 1.0, 1.3, 1.6, 2.0)]
    def seek(S, u, v, o, back=()):   # (nothing is changed here: several are looked for at once)
        r = R_[o.get('size', '0.75')]; pl = u['zone'] == v['zone'] == 'P'; F = lambda n, wide=0: [t for t in (n.get('T2') or n['T'] if wide else n['T']) if str(t) not in n['used']] or n.get('T2') or n['T']; T = [F(u), F(v)]; pit = v['at'][1] < 243.2; got = None
        if pit: x, _, z = v['at']; T[1] = [[[x, 243.25, z], 'y+']]
        ya, yb = u['at'][1], 243.25 if pit else v['at'][1]; lv = PLEN if pl else sorted(set([262.62, 261.3, 261.0, 260.25, 259.2, 258.0, 256.0] + ([254.0, 252.0, 250.3] if min(ya, yb) < 255.5 else []) + low(ya, max(yb, 249.5))), reverse=True); home = any(n['n'] in TURN for n in (u, v))
        for side, grid, limit, near in ((4, 0, 1.5e5, .42), (6, 2, 3e5, .42), (12, 2, 1e6, .2), (20, 2, 2e6, .1))[home * 1:]:
            if side == 12: T = [F(u, 1), T[1] if pit else F(v, 1)]
            got = way(S, T[0], T[1], r + .018, lv, side, 5, limit=limit, near=near, grid=grid, mine=next((n['n'] for n in (u, v) if n['n'] in TURN), None))
            if got: break
        else:   # (out of a crowd: any way at all, a finer grid)
            if home: got = way(S, T[0], T[1], r + .018, lv, 14, 4, limit=5e6, near=.1, grid=1, loose=1.4, wall=6, hurry=1.8, mine=next((n['n'] for n in (u, v) if n['n'] in TURN), None))
        return got and (*got, T)
    def lay(u, v, o, got=None):
        r = R_[o.get('size', '0.75')]; pit = v['at'][1] < 243.2; nm = f"{u['n']} to {v['n']}"; got = got or seek(S.S[0], u, v, o)
        if not got: return False
        c, P, a, e, LB, T = got; P = [[round(float(v_), 4) for v_ in p] for p in P]; u['used'].add(str(T[0][a])); v['used'].add(str(T[1][e])); more = dict(size=o.get('size', '0.75'), **({'fa': 1} if o.get('fa') else {})); name = nm
        if pit:   # (down into a pit; another receptacle's box in its way: in at its top, on from its bottom)
            x, z, y0, y1 = P[-1][0], P[-1][2], P[-1][1], v['T'][0][0][1]
            for t, q0 in sorted(((t, b) for t, b in B if t == 'arch:light:device:box' and b[0] < x < b[3] and b[2] < z < b[5] and b[1] > y1 + .1 and b[4] < y0), key=lambda q: -q[1][4]):
                P[-1] = [x, q0[4], z]; keep(dict(name=name, **more, pts=P)); z = round(z + .025, 4); P, name = [[x, q0[1], z], None], name + ', on from the box over it'
            P[-1] = [x, y1, z]
        keep(dict(name=name, **more, pts=P, **({'lb': LB} if LB else {}))); print(f'{len(P) - 2} bends, {sum(math.dist(a, b) for a, b in zip(P, P[1:])):.0f} ft', name, flush=True); return True
    if os.environ.get('HOMES'): left = [j for j in left if any(n['n'] in TURN for n in (j['u'], j['v']))]   # (only the ways home: a try)
    LOST, GONE, DONE = [], [], []; light = lambda n: not any(n is e for e in EXTRA) and re.match('E?[LR]PC', n['c'])
    import functools
    SOON = {}
    while left:
        j = left[0]; key = lambda j: (id(j['u']), id(j['v']))
        if key(j) not in SOON:
            L = left[:len(S.S)]; n0, got = S.ahead([functools.partial(seek, u=q['u'], v=q['v'], o=q['o']) for q in L]); SOON = {key(q): (n0, g, len(q['u']['used']), len(q['v']['used'])) for q, g in zip(L, got)}
        n0, g, a_, e_ = SOON.pop(key(j)); r = R_[j['o'].get('size', '0.75')]
        if g and (str(g[5][0][g[2]]) in j['u']['used'] or str(g[5][1][g[3]]) in j['v']['used'] or S.clash(n0, g[1], r, next((n['n'] for n in (j['u'], j['v']) if n['n'] in TURN), None))): S.S[0].flush(); g = seek(S.S[0], j['u'], j['v'], j['o'])
        ok = bool(g) and lay(j['u'], j['v'], j['o'], g)
        if not ok:
            A, E = parts(j); pairs = []
            if j['v']['n'] == 'the terminal cabinet' and j['v']['c'] == 'FA': pairs = [(j['u'], PULL(b)) for b in sorted(R('data/tower_a/b6_fire.json')['boxes'], key=lambda b: math.dist(b['at'], j['u']['at']))[:4]]
            else:
                full = lambda n: len(n['used']) >= len(n['T']); own = [(a, e) for a in A for e in E if a['c'] == e['c'] == j['u']['c'] and not full(a) and not full(e)]; own = [q for q in own if light(q[0]) and light(q[1])]; other = [(a, e) for a in N for e in ([j['v']] if len(E) < len(A) or not light(j['u']) else [j['u']]) if light(a) and (any(a is m for m in A) if e['c'] == 'P' else fam(a['c']) == fam(e['c'])) and not full(a) and not any(a is m for m in (E if e is j['v'] else A))]
                pairs = sorted(own, key=lambda q: far(*q))[:7] + sorted(other, key=lambda q: far(*q))[:5]   # (the next nearest of its circuit; else its wires with the nearest of the same kind of panel)
            pairs = [q for q in pairs if not (q[0] is j['u'] and q[1] is j['v'])]; n0, G = S.ahead([functools.partial(seek, u=u, v=v, o=j['o']) for u, v in pairs[:len(S.S)]])
            for (u, v), g in zip(pairs, G):
                if g and lay(u, v, j['o'], g): ok = True; print('   (in place of', j['u']['n'], 'to', j['v']['n'] + ')'); left[0] = dict(j, u=u, v=v); break
        j = left.pop(0)
        if ok: DONE.append(j)
        else: LOST.append(f"{j['u']['n']} to {j['v']['n']}"); print('NO WAY', LOST[-1], flush=True)
    top = {}
    def root(x):
        while top.setdefault(x, x) != x: x = top[x]
        return x
    for q in RUNS:
        if q.get('drop'): continue
        x, y = q['name'].replace(', on from the box over it', '').split(' to ', 1); top[root(x)] = root(y)
    top[root('the pull box P, in')] = root('the pull box P, out'); home = {root(x) for x in list(top) if x.startswith(('closet C', 'the switch of', 'the pull box', 'the terminal cabinet', 'the detectors'))}; print('no way home:', [n['n'] for n in N if n['n'] not in ('the pull box P, in',) and root(n['n']) not in home and 'terminal strip cabinet' not in n['n']])
    print('no way:', LOST); print('%.0f ft, %d bends in %d' % (sum(math.dist(a, b) for q in RUNS for a, b in zip(q['pts'], q['pts'][1:])), sum(len(q['pts']) - 2 for q in RUNS), len(RUNS)))
    for q in [q for q in RUNS if q['name'].startswith('LPC-9, FD at -97, -54 to LPC-3')]:   # (over B5's floor the bend stands clear of the slab: the hole is cut round the straight pipe alone)
        for e in q['pts']: e[1] = 250.86 if 250.5 < e[1] < 250.86 else e[1]
    json.dump(dict(src='tools/plans/b6_lightpower.py', p=Pb, boxes=BOXES, concealed=[n['n'] for n in STAIRS], runs=RUNS), open('data/tower_a/b6_lightpower.json', 'w', newline='\n'), indent=1)
