"""v2.17.3: the fire alarm work of B6 and B5 -> data/tower_a/b6_fire.json (built by src/building/b6_fire.ts).
Its sheets: WTC-861.082 (Fire Alarm System Phase III, XL3 Conversion; Port Authority 5-20-99, in force 2-3-00): E-3 (B6's plan, elevation A-A of the cabinets), E-2 (riser diagram: which device is
which unit's), E-5 (the fans it stops), E-1 (legend, notes: boxes red with a white "1"), E-55 and E-56 (how a detector hangs); MXL-NT-B6 (the interface cabinet's size).  From the originals: E-A-98,
E-A-107, E-A-130 (horns, emergency station, telephone, the first smoke detection panel, which E-3 keeps).
E-3 says of its own ways "for general information": a duct's detector goes to the nearest straight, clear piece of the unit's own duct, a casing's under its roof between filter and coil (E-56's
detail A), the pull boxes to the nearest clear spot, the conduits along E-3's lines round what stands between (route3d.mjs).  Needs SITE (tools/plans/mep_check.ts)."""
import json, math, os, re, subprocess, sys
SITE = os.environ.get('SITE', '.').rstrip('/') + '/'
R = lambda p: json.load(open(p, encoding='utf-8'))
EL, PW = R('data/tower_a/b6_elec.json'), R('data/tower_a/b6_power.json')
SKIP = re.compile(r'^slurry|^rock|^terrain|^tieback|:paint|^arch:(b6p|paint)|^fa:|:hanger|:(rib|shut)$|^arch:(light|sign)'); B, CELL, MINE = [], {}, []
for l in open(SITE + 'all.tsv', encoding='utf-8'):
    p = l.rstrip('\n').split('\t')
    if SKIP.search(p[0]): continue
    b = [float(v) for v in p[2:8]]; b[1] += 302; b[4] += 302
    if b[4] > 236 and b[1] < 264: B.append((p[0], b))
for t, b in B:
    for i in range(int(b[0] // 4), int(b[3] // 4) + 1):
        for k in range(int(b[2] // 4), int(b[5] // 4) + 1): CELL.setdefault((i, k), []).append((t, b))
def hits(x0, y0, z0, x1, y1, z1, but=None, e=.005):
    S = set()
    for i in range(int(x0 // 4), int(x1 // 4) + 1):
        for k in range(int(z0 // 4), int(z1 // 4) + 1):
            for t, b in CELL.get((i, k), ()):
                if b[0] < x1 - e and b[3] > x0 + e and b[2] < z1 - e and b[5] > z0 + e and b[1] < y1 - e and b[4] > y0 + e and not (but and re.search(but, t)): S.add(t)
    for b in MINE:
        if b[0] < x1 - e and b[3] > x0 + e and b[2] < z1 - e and b[5] > z0 + e and b[1] < y1 - e and b[4] > y0 + e: S.add('mine')
    return S
r3 = lambda p: [round(v, 4) for v in p]

# ---- the devices (E-3's places in the model's feet, E-2's units); v2.19.14: PATH's nine with them, whose units stand since v2.18.3 (E-3 calls ACS-S5-S6, -S7 and VS-S5-S11 ACS-S5-6, -7 and -11); those of ACS-S5-4 not: the unit was removed during planning (the user)
D = [('005-039', 'ACS-S5-2', -16.5, -88), ('005-040', 'VS-S5-4', -20.8, -76), ('005-041', 'E-S5-7', -31.5, -98.5), ('005-042', 'VS-S5-4', -35.5, -81), ('005-045', 'VS-S5-4', -34.7, -47.3), ('005-047', 'ACS-S5-1', -60, -49.3),
     ('005-048', 'VS-S5-3', -48.2, -61.8), ('005-049', 'VS-S5-2', -56.8, -82.7), ('005-054', 'ACR-S5-1', -95.7, -54), ('006-042', 'ACR-S5-2', 35.4, -91.3), ('006-043', 'VS-S5-5', 25.5, -83.3), ('006-044', 'VS-S5-5', -2.5, -71),
     ('006-047', 'ACS-S5-3', 39.3, -53.3), ('006-048', 'ACR-S5-3', 51.8, -73), ('006-051', 'VS-S5-6', 90, -63), ('006-053', 'E-S5-8', 64, -99), ('006-054', 'E-S5-8', 52.7, -98.7), ('007-048', 'VS-S5-7', 80.3, 53.3),
     ('007-050', 'VS-S5-8', 71.7, 78.5), ('007-053', 'ACS-S5-5', 31, 61.5), ('007-054', 'ACS-S5-5', 28.5, 95.3), ('008-043', 'ACR-S5-5', 20.5, 63.3), ('008-044', 'VS-S5-9C', 5, 80.3), ('008-046', 'VS-S5-9B', -21, 82.7),
     ('008-048', 'VS-S5-9A', -42.7, 81.7), ('008-050', 'VS-S5-10', -74.3, 79), ('008-051', 'VS-S5-10', -74, 55.5), ('008-052', 'VS-S5-11', -88.2, 77.3),
     ('006-052', 'VS-S5-S11', 74, -83.8), ('007-041', 'ACS-S5-S6', 89, -23.6), ('007-043', 'ACS-S5-S7', 91, -19.4), ('007-044', 'ACR-S5-S6', 88.9, -5.4), ('007-045', 'ACR-S5-S7', 92, 12.7), ('007-046', 'ACS-S5-S6', 75.7, 10.8)]
C = [('005-043', 'VS-S5-4', -34.3, -65.7), ('005-044', 'ACS-S5-2', -10.2, -51), ('005-046', 'VS-S5-3', -51.5, -53), ('005-052', 'VS-S5-2', -82.3, -61.7), ('005-053', 'ACS-S5-1', -82.3, -51.3), ('006-045', 'VS-S5-5', 21.5, -51),
     ('006-046', 'ACS-S5-3', 36, -56.8), ('006-050', 'VS-S5-6', 72.3, -57), ('007-049', 'VS-S5-7', 74.2, 45.5), ('007-051', 'VS-S5-8', 54.7, 47.5), ('007-052', 'ACS-S5-5', 28.9, 53.5), ('008-045', 'VS-S5-9C', .8, 58.7),
     ('008-047', 'VS-S5-9B', -23.4, 58.3), ('008-049', 'VS-S5-9A', -47.5, 58.5), ('008-053', 'VS-S5-10', -79.3, 43.5), ('008-054', 'VS-S5-11', -92, 43.5), ('006-049', 'VS-S5-S11', 57, -57), ('007-042', 'ACS-S5-S7', 77.4, -19.7), ('007-047', 'ACS-S5-S6', 52, 11.1)]
DEV, POS = [], {}
W2, H2, DP = .23, .6, .36   # a duct detector's housing: 5 1/2" x 14 1/2" x 4 1/4" (ASSUMED: E-55's detail D has no figures)
for n, u, x, z in D:
    best = None
    for t, b in B:
        if not re.match(rf'^mech:duct:{u}(_[^:]*)?:duct$', t) or b[4] - b[1] < .5: continue
        y = (b[1] + b[4]) / 2
        if b[1] - .3 > y - H2 and b[4] - b[1] > 2 * H2: continue
        for a in (0, 2):
            o = 2 - a
            if b[o + 3] - b[o] < 2 * W2 + .1: continue
            for g in (1, -1):
                f = b[a + 3] if g > 0 else b[a]; m = max(1, int((b[o + 3] - b[o] - 2 * W2) / .25))
                for k in range(m + 1):
                    v = b[o] + W2 + .04 + (b[o + 3] - b[o] - 2 * W2 - .08) * k / m; c = [0, y, 0]; c[a] = f; c[o] = v
                    cost = math.hypot(c[0] - x, c[2] - z) + .6 * abs(k / m - .5) + (3 if b[o + 3] - b[o] < 1.6 else 0)   # (note 3: in a straight piece; note 4: at mid height, clear of the bends)
                    if best and cost >= best[0]: continue
                    q = [0] * 6; q[a], q[a + 3] = sorted((f + g * .012, f + g * DP)); q[o], q[o + 3] = v - W2, v + W2; q[1], q[4] = y - H2, y + H2; free = list(q); free[a], free[a + 3] = sorted((f + g * .012, f + g * (DP + .5)))
                    if hits(*free): continue
                    # (it is on the duct's side, not over a taken-off end: the duct itself behind all of its width)
                    out = [0, 0, 0]; out[a] = g; best = (cost, r3(c), out, q, t)
    if not best or best[0] > 25: print('NO PLACE for the duct detector', n, u, best and best[0]); continue
    MINE.append(best[3]); DEV.append(dict(n=n, unit=u, kind='duct', at=best[1], out=best[2])); POS[n] = best[1]; print(n, u, 'off its place on E-3 by %.1f ft,' % math.hypot(best[1][0] - x, best[1][2] - z), best[4], best[1])
for n, u, x, z in C:
    own = 'VS-S5-9A' if u.startswith('VS-S5-9') else u; F = [b for t, b in B if t == f'mech:ahu:{own}:filter']; K = [b for t, b in B if re.match(f'^mech:ahu:{own}:(coil|coils?_.*)$', t)]; best = None
    if not F or not K: print('NO filter or coil', n, u); continue
    f, k = ([min(b[i] for b in L) for i in range(3)] + [max(b[i] for b in L) for i in range(3, 6)] for L in (F, K)); gap = {a: max(k[a] - f[a + 3], f[a] - k[a + 3]) for a in (0, 2)}; a = max(gap, key=gap.get); m = (f[a + 3] + k[a]) / 2 if k[a] > f[a + 3] else (k[a + 3] + f[a]) / 2
    for t, b in B:
        if t != f'mech:ahu:{own}:casing' or b[4] - b[1] > .6 or b[1] < 246: continue
        for ix in range(int((b[3] - b[0] - .7) / .25) + 1):
            for iz in range(int((b[5] - b[2] - .7) / .25) + 1):
                c = [b[0] + .35 + ix * .25, b[1], b[2] + .35 + iz * .25]; cost = 4 * abs(c[a] - m) + abs(c[2 - a] - (x if a == 2 else z))
                if best and cost >= best[0] or hits(c[0] - .24, b[1] - .45, c[2] - .24, c[0] + .24, b[1] - .004, c[2] + .24) or hits(c[0] - .24, b[4] + .004, c[2] - .24, c[0] + .24, b[4] + 1.6, c[2] + .24): continue
                best = (cost, c, b[4])
    if not best: print('NO PLACE for the casing detector', n, u); continue
    c = best[1]; MINE.append([c[0] - .24, c[1] - .45, c[2] - .24, c[0] + .24, best[2] + .3, c[2] + .24]); DEV.append(dict(n=n, unit=u, kind='casing', at=r3(c), roof=round(best[2], 4))); POS[n] = [c[0], best[2], c[2]]; print(n, u, 'under the roof', r3(c), 'cost %.1f' % best[0], 'gap %.1f' % gap[a])

# ---- the cabinets (E-3's elevation A-A, looking north; its scale from the 24" cabinets and the 10 ft of the columns 124 and 127: 57.8 to a foot), hung on channels across the two columns
X = lambda p: round(30.2 + (p - 372) / 57.8, 3); Y = lambda p: round(242 + (675 - p) / 57.8, 3); BK, FR = -101.94, -101.44
CAB = [dict(n=n, x=[X(a), X(b)], y=[Y(d), Y(c)]) for n, a, b, c, d in (('XL3-1', 322, 443, 325, 597), ('XL3-2', 444, 563, 325, 597), ('XL3-3', 566, 685, 325, 494), ('XNET-1', 730, 852, 325, 518), ('XNET-2', 865, 985, 325, 518), ('NTC-X4', 741, 838, 528, 625), ('INTERFACE', 1093, 1212, 328, 607))]
TROUGH = [dict(x=[X(295), X(322)], y=[Y(568), Y(285)]), dict(x=[X(322), X(462)], y=[Y(314), Y(285)]), dict(x=[X(563.5), X(590)], y=[Y(668), Y(525)]), dict(x=[X(1062), X(1092)], y=[Y(668), Y(525)]), dict(x=[X(815), X(931)], y=[Y(299), Y(267)])   # (its west end 4" short of the sheet's: VS-S5-5's duct to the wall stands there, v2.19.4)
]
ZC = (BK + FR) / 2; bad = hits(X(295), 242.02, BK, X(1212), 248.95, FR + 1.5); print('the cabinets', X(295), X(1212), 'in the way:', sorted(bad))
MINE.append([X(265), 242, BK, X(1212), 248.95, FR + .1])
# their own 2" conduits (elevation A-A): between the cabinets in front, the network's risers behind them, up to B4's slab
ZN, ZR, SLAB, ON = -101.58, -101.835, 262.75, 283.9; x_ = lambda *q: [[X(a), y if y in (SLAB, ON) else Y(y), z] for a, y, z in q]   # (ON: on up through B4's and B3's openings for E-S5-8's ducts, into B2's slab: v2.21.10)
OWN = [dict(name=n, size='2', pts=r) for n, r in (('XL3-3 to XNET-1, upper', x_((685, 383, ZN), (730, 383, ZN))), ('XL3-3 to XNET-1, lower', x_((685, 470, ZN), (730, 470, ZN))), ('XNET-2 to the interface cabinet', x_((985, 350, ZN), (1093, 350, ZN))),
       ('wireway to wireway 1', x_((590, 638, ZN), (1062, 638, ZN))), ('wireway to wireway 2', x_((590, 656, ZN), (1062, 656, ZN))), ('NTC-X4 to XNET-1', x_((800, 528, ZN), (800, 518, ZN))), ('XNET-1 to XNET-2', x_((852, 420, ZN), (865, 420, ZN))),
       ('NTC-X4 up, west', x_((741, 573, ZR), (706, 573, ZR)) + [[X(706), 248.3, ZR], [40.95, 248.3, ZR], [40.95, ON, ZR]]), ('NTC-X4 up, east 1', x_((838, 563, ZR), (1012, 563, ZR), (1012, ON, ZR))), ('NTC-X4 up, east 2', x_((838, 611, ZR), (1032, 611, ZR), (1032, ON, ZR))))]
for q in OWN:
    if 'up' in q['name']:
        a = q['pts'][-1]; bad = hits(a[0] - .1, 249, a[2] - .1, a[0] + .1, a[1], a[2] + .1); MINE.append([a[0] - .1, 248.9, a[2] - .1, a[0] + .1, a[1], a[2] + .1])
        if bad: print('IN THE WAY of', q['name'], a, sorted(bad)[:5])

# ---- the pull boxes on E-3's lines, and the ways between them
P = {'5a': (-16, -84), '5b': (-31, -84.3), '5c': (-31, -68.3), '5d': (-31.2, -50), '5e': (-14.3, -50), '5f': (-56, -50), '5g': (-56, -61), '5h': (-56, -79), '5i': (-65.5, -80.5), '5j': (-86.3, -82.7), '5k': (-86.3, -61.8), '5l': (-86.3, -50),
     '58': (30.3, -88.5), '6a': (33, -85.8), '6b': (21.9, -85.8), '6c': (21.9, -73.7), '6d': (21.9, -60), '6e': (40.3, -60), '6f': (56.7, -60), '6g': (69.2, -60), '6h': (87, -60), '6i': (69.2, -81.8), '6j': (69.2, -95.5),
     '7a': (87, -27.7), '7b': (87, -19), '7c': (87, -4), '7d': (87, 8.2), '7j': (71.6, 8.2), '7k': (55, 8.2), '7e': (86.7, 50.2), '7f': (74, 50.2), '7g': (57.7, 50.2), '7h': (33.7, 50.2), '7i': (33.7, 65.5),
     '8a': (17, 46.5), '8b': (17, 61.5), '8c': (3.7, 61.5), '8d': (-21.2, 61.5), '8e': (-45, 61.5), '8f': (-80, 61.5), '8g': (-80, 75), '8h': (-93, 75), '8i': (-93, 48.3), '8j': (-80, 48.3)}
BOX = {}
for n, (x, z) in P.items():
    best = None; x, z = (round((v - .125) * 4) / 4 + .125 for v in (x, z))   # (between the router's lines: its drops leave 3" apart)
    for ix in range(-20, 21):
        for iz in range(-20, 21):
            for iy in range(0, 22):
                c = [x + ix * .25, 261.25 - iy * .25, z + iz * .25]; cost = math.hypot(c[0] - x, c[2] - z) + .3 * abs(c[1] - 259)
                if best and cost >= best[0] or hits(c[0] - .75, c[1] - .3, c[2] - .75, c[0] + .75, c[1] + .3, c[2] + .75) or hits(c[0] - .36, c[1] - 1.75, c[2] - .36, c[0] + .36, c[1], c[2] + .36): continue   # (and its drop has a way down)
                best = (cost, c)
    if not best: print('NO PLACE for the pull box', n); continue
    c = BOX[n] = r3(best[1]); MINE.append([c[0] - .22, c[1] - .11, c[2] - .22, c[0] + .22, c[1] + .11, c[2] + .22])
JOBS = []; SZ = {'0.75': .044, '1': .055, '1.25': .07, '2': .099}
def job(name, a, b, size='0.75', guide=(), **k): JOBS.append(dict(name=name, a=r3(a), b=r3(b), r=SZ[size], size=size, guide=[list(g) for g in guide], **{**dict(w=7, lo=250.0, hi=262.2, pref=259, min=.5, hw=2, gap=.05, bend=60), **k}))
def side(c, to):   # a box's side towards the other end
    d = [to[0] - c[0], 0, to[2] - c[2]]; a = 0 if abs(d[0]) >= abs(d[2]) else 2; g = 1 if d[a] > 0 else -1; q = list(c); q[a] += .2 * g; return q, 'xz'[a // 2] + ('+' if g > 0 else '-')
def link(a, b, guide=()):
    if a not in BOX or b not in BOX: return print('no link', a, b)
    kw = dict(solid=1) if (a, b) == ('58', '8a') else {}
    A, B_ = BOX[a], BOX[b]; g0 = guide[0] if guide else (B_[0], B_[2]); g1 = guide[-1] if guide else (A[0], A[2]); p, da = side(A, [g0[0], 0, g0[1]]); q, db = side(B_, [g1[0], 0, g1[1]]); job(f'{a}-{b}', p, q, guide=guide, free=.45, **kw, da=da, db=db[0] + ('-' if db[1] == '+' else '+'))
TAKEN = {}
def drop(a, n):
    if a not in BOX or n not in POS: return
    v = next(d for d in DEV if d['n'] == n); A = list(BOX[a]); T = TAKEN.setdefault(a, []); g = min(((i, k) for i in (-1, 1) for k in (-1, 1) if (i, k) not in T), key=lambda q: math.dist((A[0] + q[0] * .125, A[2] + q[1] * .125), (POS[n][0], POS[n][2])) + (.05 if T and q[0] == T[0][0] else 0)); T.append(g); A[0] += .125 * g[0]; A[2] += .125 * g[1]
    if v['kind'] == 'casing': q = [v['at'][0], v['roof'] + .19, v['at'][2]]; job(f'{a}-{n}', [A[0], A[1] - .1, A[2]], q, da='y-', db='y-', lo=q[1] - .1, pref=257, w=8, free=.55)
    else:   # into the side of the housing's foot (E-55's detail D: a hole for 3/4" at both sides)
        o = v['out']; al = 2 if o[0] else 0; c = [v['at'][i] + o[i] * .2 for i in range(3)]; c[1] -= H2 - .12; best = None
        for g in (1, -1):
            q = list(c); q[al] += g * W2; t = list(q); t[al] += g * .8; lo, hi = [min(q[i], t[i]) - .06 for i in range(3)], [max(q[i], t[i]) + .06 for i in range(3)]; lo[al] = min(t[al], q[al] + g * .02); hi[al] = max(t[al], q[al] + g * .02); f = len(hits(*lo, *hi)) * 50 + math.dist(t, A)
            if best is None or f < best[0]: best = (f, q, g)
        q, g = best[1], best[2]; job(f'{a}-{n}', [A[0], A[1] - .1, A[2]], q, da='y-', db='xz'[al // 2] + ('-' if g > 0 else '+'), lo=min(q[1] - .2, 250), pref=min(257, q[1] + 1), w=max(6, math.hypot(q[0] - A[0], q[2] - A[2]) * .6), free=.65)
top = Y(267); a58, a67 = [X(848), top, ZC], [X(904), top, ZC]
for n, a in (('58', a58), ('6a', a67)): job('loops 5 and 8' if n == '58' else 'loops 6 and 7', a, [BOX[n][0], BOX[n][1], BOX[n][2] - .2], da='y+', db='z+', free=.6)
for q in (('58', '5a', [(-9, -88.8)]), ('5a', '5b'), ('5b', '5c'), ('5c', '5d'), ('5d', '5e'), ('5d', '5f'), ('5f', '5g'), ('5g', '5h'), ('5h', '5i'), ('5i', '5j'), ('5j', '5k'), ('5k', '5l'), ('6a', '6b'), ('6b', '6c'), ('6c', '6d'), ('6d', '6e'), ('6e', '6f'), ('6f', '6g'), ('6g', '6h'),
          ('6g', '6i'), ('6i', '6j'), ('6h', '7a'), ('7a', '7b'), ('7b', '7c'), ('7c', '7d'), ('7d', '7j'), ('7j', '7k'), ('7d', '7e'), ('7e', '7f'), ('7f', '7g'), ('7g', '7h'), ('7h', '7i'), ('58', '8a', [(29.9, -60), (29.9, 38), (17, 38)]), ('8a', '8b'), ('8b', '8c'), ('8c', '8d'), ('8d', '8e'), ('8e', '8f'), ('8f', '8g'), ('8g', '8h'), ('8h', '8i'), ('8i', '8j')): link(*q)
for a, n in (('5a', '005-039'), ('5a', '005-040'), ('5b', '005-041'), ('5b', '005-042'), ('5c', '005-043'), ('5d', '005-045'), ('5e', '005-044'), ('5f', '005-046'), ('5f', '005-047'), ('5g', '005-048'), ('5h', '005-049'), ('5k', '005-052'), ('5l', '005-053'), ('5l', '005-054'), ('6a', '006-042'), ('6b', '006-043'), ('6c', '006-044'),
             ('6d', '006-045'), ('6e', '006-046'), ('6e', '006-047'), ('6f', '006-048'), ('6g', '006-050'), ('6h', '006-051'), ('6f', '006-049'), ('6i', '006-052'), ('7a', '007-041'), ('7b', '007-042'), ('7b', '007-043'), ('7c', '007-044'), ('7d', '007-045'), ('7j', '007-046'), ('7k', '007-047'), ('6j', '006-053'), ('6j', '006-054'), ('7e', '007-048'), ('7f', '007-049'), ('7f', '007-050'), ('7g', '007-051'), ('7h', '007-052'), ('7i', '007-053'), ('7i', '007-054'), ('8b', '008-043'),
             ('8c', '008-044'), ('8c', '008-045'), ('8d', '008-046'), ('8d', '008-047'), ('8e', '008-048'), ('8e', '008-049'), ('8f', '008-051'), ('8g', '008-050'), ('8h', '008-052'), ('8i', '008-054'), ('8j', '008-053')): drop(a, n)

B.append(('wall:south', [20.6, 242, 42.46, 27.9, 250.6, 42.958]))   # (its small pieces' one face)
# ---- what the originals have on the walls (E-A-98, E-A-107): the first smoke detection panel and its terminal cabinet, the horns, the emergency station, the telephone; E-3's interface box TD, E-4's fuse cut-out
def on_face(want, y, w, h, d, like, reach=4.0, axis=None, sign=None):
    best = None
    for t, b in B:
        if not re.search(like, t) or b[4] < y + h / 2 + .02 or b[1] > y - h / 2 - .02: continue
        for a in (0, 2):
            o = 2 - a
            if axis is not None and a != axis or b[o + 3] - b[o] < w + .04 or b[a + 3] - b[a] > 1.6: continue
            for g in (1, -1):
                if sign and g != sign: continue
                f = b[a + 3] if g > 0 else b[a]
                if abs(f - want[a // 2]) > reach: continue
                n = int((b[o + 3] - b[o] - w) / .125) + 1
                for k in range(n + 1):
                    u = min(b[o] + w / 2 + k * .125, b[o + 3] - w / 2); c = [0, y, 0]; c[a] = f; c[o] = u; dist = math.hypot(c[0] - want[0], c[2] - want[1])
                    if dist > reach or best and dist >= best[0]: continue
                    q = [0] * 6; q[a], q[a + 3] = sorted((f + g * .004, f + g * d)); q[o], q[o + 3] = u - w / 2, u + w / 2; q[1], q[4] = y - h / 2, y + h / 2; front = list(q); front[a], front[a + 3] = sorted((f + g * d, f + g * 1.5))
                    if hits(*q) or hits(*front, None, .02): continue
                    out = [0, 0, 0]; out[a] = g; best = (dist, dict(at=r3(c), out=out), q)
    if best: MINE.append(best[2]); print('on a wall', want, 'off by %.1f' % best[0], best[1]); return best[1]
    print('NO PLACE on a wall for', want)
WALLS = '^arch:(b6w|wall|b5w)|^arch:fdn:wall|^fdn:wall'; F0 = EL['fire']; mid = lambda q: [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2]
ON = dict(panel=on_face(mid(F0['smoke_panel']), 246.6, 3.0, 3.2, .6, '^wall:south', 3), terminals=on_face(mid(F0['terminal_cabinet']), 246.6, 1.1, 2.0, .5, '^wall:south', 3), horns=[dict(n=h['n'], **(on_face(h['horn'], 249.2 if h['n'] == 'corridor' else 250.2, .7, .7, .7, WALLS, 5) or {})) for h in F0['horns']],
          station=on_face(F0['station'], 246.6, .75, 1.0, .4, WALLS, 5), phone=on_face(F0['phone'], 246.6, .7, .9, .4, WALLS, 5), td=on_face([13.3, 46.0], 246.6, .52, .52, .35, WALLS, 6), fuse=on_face([PW['closet']['erpc']['x'][0], sum(PW['closet']['erpc']['z']) / 2], 246.8, .5, .7, .35, WALLS, 9))
# v2.19.8 (the user's 89; NIST NCSTAR 1-4C 3.7: "Manual stations located at every stairway entrance"): a pull station beside each stair's door and the core's, 4'-0" up (their places ASSUMED)
PULLS = []      # (v2.20.18, the user: the new alarm's manual stations had not come to the subgrade: 1-4C, 1.3)
tr = lambda p: [X(p), Y(285), ZC]   # (out of the wireway over the XL3 cabinets, E-2: 20 and 28 No. 14 in 1 1/4", 4 No. 10 in 3/4")
job('motor shut-downs to MCC-ME-S5-PATH', tr(406), [99.6, 251.33, -15.2], '1', [(90, -88)], da='y+', db='y-', w=14, free=.6, bend=30, max=3e7); job('motor shut-downs to MCC-MN-S5', tr(340), [-4.5, 251.33, -84.1667], '1.25', da='y+', db='y-', w=10, free=.6); job('motor shut-downs to MCC-MS-S5', tr(362), [37.6, 251.33, 76.18], '1.25', [(26, -88), (26, 10)], da='y+', db='y-', w=12, free=.6, bend=30, max=3e7)
fu = ON['fuse']; job('power, from the fuse cut-out in closet C', tr(384), [fu['at'][0] + fu['out'][0] * .275, fu['at'][1] + .35, fu['at'][2] + fu['out'][2] * .17 + .03], guide=[(24, -88), (24, -10)], da='y+', db='y-', w=12, free=.6, bend=30, max=3e7)
td = ON['td']
if td and '8a' in BOX: job('8a-TD', [BOX['8a'][0] - .125, BOX['8a'][1] - .1, BOX['8a'][2] - .125], [td['at'][0], td['at'][1] + .26, td['at'][2] + .242], da='y-', db='y-', lo=247, pref=255, w=6, free=.5)
if __name__ == '__main__':
    print(len(DEV), 'detectors,', len(BOX), 'pull boxes,', len(JOBS), 'conduits'); json.dump(MINE + [b for t, b in B if (t.startswith('elec:b6') or t.endswith(':mark')) and max(b[i + 3] - b[i] for i in range(3)) > .08], open(SITE + 'laid_f.json', 'w'))   # (route3d.mjs passes over the electrical work by itself)
    json.dump(JOBS, open(SITE + 'jobs_f.json', 'w'))
    if '--dry' in sys.argv: sys.exit()
    r = subprocess.run(['node', '--max-old-space-size=6000', 'tools/plans/route3d.mjs', SITE + 'jobs_f.json', SITE + 'out_f.json', SITE + 'laid_f.json'], capture_output=True, text=True); print(r.stdout[-14000:], r.stderr[-600:]); O = R(SITE + 'out_f.json'); print('no way:', [k for k, v in O.items() if not v])
    # v2.22.11: the corridor's pair of horns (E-A-2 rev 1, E-A-98 rev 1: two on one box), the first panel's alarm and trouble bell (E-A-107; their places ASSUMED), closet C's communication pull box (E-A-2 rev 1); the conduits of these devices: tools/plans/fa_ways.ts
    ON['horns'].append(dict(n='corridor, the other of the pair', at=[12.7, 249.2, 17.291], out=[0, 0, -1])); ON['bells'] = [dict(at=[x, 249.8, 42.958], out=[0, 0, 1]) for x in (25.0, 25.7)]; ON['cpb'] = dict(at=[13.3, 249.1, 10.79], out=[0, 0, -1])
    json.dump(dict(src='tools/plans/b6_fire.py', devices=DEV, boxes=[dict(n=n, at=c) for n, c in BOX.items()], cabinets=CAB, troughs=TROUGH, depth=[BK, FR], walls=ON, pulls=PULLS, own=OWN, runs=[dict(name=j['name'], size=j['size'], pts=O[j['name']]) for j in JOBS if O[j['name']]]), open('data/tower_a/b6_fire.json', 'w', newline='\n'), indent=1)
