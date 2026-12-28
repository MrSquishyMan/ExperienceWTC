"""v2.19.14 (the user: "add the MCC and everything with it associated"): PATH's own motor control center MCC-ME-S5 by the east wall and what hangs on it, set into b6_power.json, b6_fire.json and b6_lightpower.json.
E-P-43 rev 7 (detail "A": the plan), E-P-39 rev 10 (feeders, fuses, its panel LP-MES5), E-P-38 rev 7 (F-SNA-1), M-JK-42 rev 8 (its front), M-J-35 rev 1 (its place), E-P-42 rev 6 (the smoke detectors' riser), and the state of 1999, WTC-861.082
E-2, E-3 (PATH's nine detectors on loops 6 and 7, the shut-downs' 1" to "existing MCC-ME-S5-PATH", "existing high voltage smoke detection panel").
Run after b6_schedules.py, b6_power.py, b6_fire.py and mep_check.ts (needs SITE); it takes its own work out first and lays it anew.  ONLY='regex': these runs alone."""
import json, math, os, re, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from straight import Pool, Space, way
SITE = os.environ['SITE'].rstrip('/') + '/'; R = lambda p: json.load(open(p, encoding='utf-8')); OD = {'0.75': 1.05, '1': 1.315, '1.25': 1.66, '1.5': 1.9, '2': 2.375, '2.5': 2.875, '3': 3.5, '3.5': 4, '4': 4.5, '2x3.5': 9}
PW, FA, LP = (R(f'data/tower_a/b6_{k}.json') for k in ('power', 'fire', 'lightpower')); SC = R('data/tower_a/b6_schedules.json'); ONLY = re.compile(os.environ.get('ONLY', '')); KEEP = bool(os.environ.get('ONLY')); r4 = lambda p: [round(float(v), 4) for v in p]; i_ = lambda v: v / 12
OURS = lambda n: bool(re.search(r'-S5-S\d|MES5|ME-S5|SNA-1|ERPN|PATH|^7[jk]\b|7d-7j|7j-7k|00[67]-0(49|52|4[1-7])$|TCP 1[13]$', n))
OLD = {q['name']: q for q in PW['runs'] + FA['runs'] + LP['runs'] if OURS(q['name'])}
PW['runs'] = [q for q in PW['runs'] if not OURS(q['name'])]; FA['runs'] = [q for q in FA['runs'] if not OURS(q['name']) or re.match('^(6j|7e|7f|7h|7i)', q['name'])]; LP['runs'] = [q for q in LP['runs'] if not OURS(q['name'])]
# ---- the center: 6'-8", four sections of 20" (M-JK-42's sketch by its scale, E-P-43's plan; the 4'-8" written on the sketch is a slip), its front to the west, its north end by column 224 as M-J-35 has it, 1'-5 1/2" off the columns' block; its depth like the tower's
MCC = dict(id='MCC-PATH', name='MCC-ME-S5', x=[98.95, 100.6167], z=[-19.0333, -12.3667], face='W'); TOP = 242 + .33 + 9
PW['mcc'] = [m for m in PW['mcc'] if m['name'] != 'MCC-ME-S5'] + [MCC]
import b6_power as P   # (its search: hits, stand, inside, on_face)
MINE_TAG = re.compile(r'^elec:b6:(stand:(ACS|ACR|VS|FP)-S5-S\d|mcc:MCC-ME|pullbox|filter:VS-S5-S11|switch|light$|jbox)|^fa:b6:(detector|box|bell)|:(wire(?!way)|conduit)|:hanger|:hub$|:body$'); B0 = []
for l in open(SITE + 'all.tsv', encoding='utf-8'):
    p = l.rstrip('\n').split('\t'); b = [float(p[2]), float(p[3]) + 302, float(p[4]), float(p[5]), float(p[6]) + 302, float(p[7])]
    if p[0].startswith('mech:ahu:VS-S5-S11:') and b[1] > 254 and b[4] - b[1] > .5 and b[2] > -54.8 and b[5] < -49.9 and b[5] - b[2] > 3:   # (the sloped roof's sheet, whose box in the list is as high as its rise: in slices)
        n = 16; t_ = max(.09, b[4] - b[1] - .8)
        for k in range(n): B0.append((p[0], [b[0], b[1] + (b[4] - b[1] - t_) * k / n, b[5] - (b[5] - b[2]) * (k + 1) / n, b[3], b[1] + (b[4] - b[1] - t_) * (k + 1) / n + t_, b[5] - (b[5] - b[2]) * k / n]))
        continue
    B0.append((p[0], b))
def solid(t, b):   # (what the search is not to stand in, beside b6_power's own list)
    for a in range(int(b[0] // 4), int(b[3] // 4) + 1):
        for c in range(int(b[2] // 4), int(b[5] // 4) + 1): P.CELL.setdefault((a, c), []).append((t, b))
for t, b in B0:
    if re.match('^(elec:b6|fa:b6)', t) and not MINE_TAG.search(t) and b[4] > 240: solid(t, b)
line = lambda q: [[min(a[k], b[k]) - OD[q['size']] / 24 for k in range(3)] + [max(a[k], b[k]) + OD[q['size']] / 24 for k in range(3)] for a, b in zip(q['pts'], q['pts'][1:])]
for q in PW['runs'] + FA['runs'] + FA['own'] + LP['runs']:
    for b in line(q): solid('laid', b)
bad = P.hits(MCC['x'][0], 242.02, MCC['z'][0], MCC['x'][1], TOP, MCC['z'][1]); print('the center, in its way:', sorted(bad)); front = P.hits(MCC['x'][0] - 3.5, 242.6, MCC['z'][0], MCC['x'][0], 248.5, MCC['z'][1]); print('before it, 3 1/2 ft:', sorted(front))
P.MINE.append([MCC['x'][0], 242, MCC['z'][0], MCC['x'][1], TOP, MCC['z'][1]])
# ---- the stands: E-P-43 has a lock-out beside each motor: as they stood (v2.18.3, v2.19.13); the two whose motors are others now, anew; the conduits' sizes E-P-39's
F = {'ACS-S5-S6': ('2A', '1.5', 60), 'ACS-S5-S7': ('2B', '1', 25), 'ACR-S5-S7': ('2C', '1', 15), 'VS-S5-S11': ('3A', '2', 100), 'ACR-S5-S6': ('3C', '1', 20), 'FP-S5-S2': ('4A', '0.75', 3), 'FP-S5-S3': ('4B', '0.75', 3), 'FP-S5-S1W': ('4C', '0.75', 3), 'FP-S5-S1E': ('4D', '0.75', 3)}
if not KEEP:
    for s in PW['stands']:
        if s['unit'] in F and s['unit'] not in ('ACR-S5-S6', 'ACR-S5-S7'): x, y, z = s['at']; P.MINE.append([x - .3, y, z - .3, x + .3, y + 5.45, z + .3])
    P.STANDS.clear()
    for u, want, ins in (('ACR-S5-S6', [88.0, 3.0], True), ('ACR-S5-S7', [91.0, 14.0], False)): (P.inside if ins else P.stand)(u, P.boxes(f'mech:fan:{u}:conduit_box')[0], want, F[u][2], 'F-MES5-' + F[u][0])
    for s in P.STANDS:
        x, y, z = s['at']; q = P.SEES(x, z); away = [k for k, v in enumerate(((1, 0), (-1, 0), (0, 1), (0, -1))) if v == (-s['side'][0], -s['side'][2])]; k = away[0] if away and next(c for c, j in q if j == away[0]) <= q[0][0] + .1 else q[0][1]; s['face'] = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]][k]
        n = next(n for n, o in enumerate(PW['stands']) if o['unit'] == s['unit']); print(s['unit'], 'stood at', PW['stands'][n]['at'], 'now', s['at'], 'hits', P.hits(x - .3, y + .01, z - .3, x + .3, y + 5.45, z + .3) - {'mine'}); PW['stands'][n] = s
for s in PW['stands']:
    if s['unit'] in F: s.update(feeder='F-MES5-' + F[s['unit']][0], size=F[s['unit']][1], hp=F[s['unit']][2])
# ---- the pull box: E-P-43: at column 1109's east side; as near the slab as it can hang
if not KEEP:
    best = None
    for dx in range(-8, 25):
        for dz in range(-16, 17):
            for y1 in (261.0, 260.5, 260.0, 259.0):   # (under the beams: its conduits go straight in)
                x, z = 93.0 + dx * .25 - 1, -71.7 + dz * .25; c = math.hypot(x - 93, z + 71.7) + (261 - y1) * 1.2
                if best and c >= best[0] or P.hits(x - 1.0, y1 - .85, z - 1.25, x + 1.0, y1, z + 1.25) or P.hits(x - 1.0, y1 - .8, z - 2.4, x + 1.0, y1 - .05, z + 2.4): continue
                best = (c, [x - 1.0, y1 - .85, z - 1.25, x + 1.0, y1, z + 1.25])
    PW['pathbox'] = r4(best[1]); print('the pull box', best)
BX = PW['pathbox']; P.MINE.append(BX)
# ---- the filter's switch (E-P-43: "auto roll filter motor", 1/6, at the casing's east side): on the casing beside its drive
if not KEEP:
    L = [b for t, b in B0 if t == 'mech:ahu:VS-S5-S11:filter' and min(abs(b[4] - b[1] - v) for v in (10 / 12, .75)) < .01 and max(b[3] - b[0], b[5] - b[2]) < .9]; print('drives', L); d = L[0]; w = 0 if d[3] - d[0] < d[5] - d[2] else 2; al = 2 - w; c = [(d[k] + d[k + 3]) / 2 for k in range(3)]; best = None
    for g in (1, -1):
        for off, dn in ((1.0, 0), (1.25, 0), (1.5, 0), (.8, 0), (2.0, 0), (2.5, 0), (1.0, -1.2), (1.5, -1.2), (2.0, -1.2), (1.0, -2.4), (2.0, -2.4)):
            for out in (1, -1):
                q = list(c); q[al] += g * off; q[1] += dn; face = d[w] if out > 0 else d[w + 3]; lo, hi = sorted((face + out * .005, face + out * .21)); r = [q[0] - .19, q[1] - .27, q[2] - .19, q[0] + .19, q[1] + .27, q[2] + .19]; r[w], r[w + 3] = lo, hi
                back = list(r); back[w], back[w + 3] = sorted((face - out * .3, face - out * .02))
                if P.hits(*r) or not any('casing' in t for t in P.hits(*back)): continue
                k = off + abs(dn)
                if not best or k < best[0]: best = (k, r, out, g)
    _, r, out, g = best; PW['filters'] = [f for f in PW['filters'] if f['unit'] != 'VS-S5-S11'] + [dict(unit='VS-S5-S11', drive=r4(d), feeder='LP-MES5-1', box=r4(r), out=out, axis=w, side=g)]; print('the filter\'s switch', r4(r), out)
FS = next(f for f in PW['filters'] if f['unit'] == 'VS-S5-S11'); P.MINE.append(FS['box'])
# ---- the casings' lights, vaportight, with their switch and receptacle outside (E-P-43: circuits 7 and 5, receptacles 3; ACS-S5-S7's and ACR-S5-S6's lights: which of the two is not readable: 5)
ROOM = [('VS-S5-S11', 7, [(55.1, -65.5), (55.1, -57.9), (55.1, -52.2), (47.2, -45.3), (62.2, -45.3)], (64.4, -68.2)), ('ACS-S5-S6', 5, [(52.0, -4.9), (52.0, -.4), (52.0, 5.3), (52.0, 8.8), (46.8, 15.3), (57.7, 15.3)], (61.3, -5.2)),
        ('ACS-S5-S7', 5, [(74.4, -24.8), (77.5, -18.8), (77.5, -14.8), (77.5, -9.3), (77.5, -2.9)], (82.3, -2.9)), ('ACR-S5-S6', 5, [(98.2, -6.0), (98.2, 5.6)], (94.2, 8.2))]
N9 = ('006-049', '006-052', '007-041', '007-042', '007-043', '007-044', '007-045', '007-046', '007-047')
OLDR = {r['unit']: r for r in PW['rooms']}
if not KEEP or os.environ.get('LIGHTS'):   # (LIGHTS=1 with ONLY: the lights placed again, their switches kept; clear of the detectors on the same roofs)
    for d in FA['devices']:
        if d['n'] in N9: q = d['at']; P.MINE.append([q[0] - .4, q[1] - 1.2, q[2] - .4, q[0] + .4, q[1] + .8, q[2] + .4])
    PW['rooms'] = [r for r in PW['rooms'] if not re.search(r'-S5-S\d', r['unit'])]
    for u, k, LL, want in ROOM:
        like = f'^mech:ahu:{u}:casing$'; G_ = [b for t, b in B0 if re.match(like, t)]; P.MINE.append([min(b[k] for b in G_) + (.28 if k != 1 else 0) for k in range(3)] + [max(b[k] for b in G_) - (.28 if k != 1 else 0) for k in range(3, 6)]) if u != 'x' else None; inner = P.MINE.pop(); C = [b for t, b in B0 if re.match(like, t)]; L_ = []
        for lx, lz in LL:
            if u == 'VS-S5-S11' and lz == -52.2: L_.append([lx, round(242 + 12.3 + .8 * ((-42.96 - lz - .2 - 7.15) / 4.45), 4), lz]); P.MINE.append([lx - .3, L_[-1][1] - .75, lz - .3, lx + .3, L_[-1][1] - .01, lz + .3]); continue   # (under the roof's slope)
            best = None
            for ix in range(-20, 21):
                for iz in range(-20, 21):
                    x, z = lx + ix * .125, lz + iz * .125; cost = math.hypot(ix, iz)
                    if best and cost >= best[0]: continue
                    roof = [b[1] for b in C if b[0] < x - .3 and b[3] > x + .3 and b[2] < z - .3 and b[5] > z + .3 and b[4] - b[1] < .5 and b[1] > 246.5]
                    if not roof or P.hits(x - .3, min(roof) - .75, z - .3, x + .3, min(roof) - .01, z + .3) or P.hits(x - .5, min(roof) - .75, z - .5, x + .5, min(roof) - .3, z + .5): continue
                    best = (cost, [round(x, 3), round(min(roof), 4), round(z, 3)])
            if best: L_.append(best[1]); x, y, z = best[1]; P.MINE.append([x - .3, y - .75, z - .3, x + .3, y - .01, z + .3]); print(u, 'a light', best[1], 'off %.1f' % (best[0] / 8))
            else: print('NO PLACE for a light of', u, lx, lz)
        P.MINE.append(inner); s = OLDR[u]['switch'] if KEEP else P.on_face(want, 246.6, .36, .4, .18, like, 5.0, down=False) or P.on_face(want, 247.6, .36, .4, .18, like, 8.0, down=False); P.MINE.remove(inner); print(u, 'its switch', s)
        PW['rooms'].append(dict(unit=u, circuit=f'MCC-ME-S5-LP-{k}', receptacle='MCC-ME-S5-LP-3', lights=L_, switch=s, sheet=True))
RM = {r['unit']: r for r in PW['rooms'] if re.search(r'-S5-S\d', r['unit'])}
# ---- PATH's first smoke detection panel and its terminal cabinet, across the braced bay between columns 221 and 224 (E-P-43; E-3), on channels; the two bells on column 224's block
XB = 102.08 - .133; W_ = dict(panel=dict(at=[XB, 246.6, -23.75], out=[-1, 0, 0]), terminals=dict(at=[XB, 246.6, -27.15], out=[-1, 0, 0]), bells=[dict(at=[102.08, 249.3, z], out=[-1, 0, 0]) for z in (-21.0, -20.1)]); FA['walls']['path'] = W_
for n, r in (('panel', [XB - .58, 245, -25.25, 102.08, 248.2, -22.25]), ('terminals', [XB - .48, 245.6, -27.7, 102.08, 247.6, -26.6]), ('bells', [101.7, 249.0, -21.3, 102.08, 249.6, -19.8]), ('before the panel', [98.4, 242.1, -27.7, 101.3, 248.3, -22.25])): print('in the way of', n, sorted(P.hits(*r) - {'mine'}))
P.MINE += [[XB - .58, 245, -25.25, 102.08, 248.2, -22.25], [XB - .48, 245.6, -27.7, 102.08, 247.6, -26.6]]
# ---- PATH's nine detectors (E-3), by b6_fire.py's own search
if not KEEP:
    import io, contextlib
    if os.environ.get('NEWFIRE') or not os.path.exists(SITE + 'fire9.json'):   # (b6_fire.py's whole search takes half a minute: kept in SITE)
        with contextlib.redirect_stdout(io.StringIO()): import b6_fire as FP
        json.dump([d for d in FP.DEV if d['n'] in N9], open(SITE + 'fire9.json', 'w')); json.dump({q['name']: dict(a=q['a'], b=q['b'], da=q['da'], db=q['db']) for q in FP.JOBS}, open(SITE + 'jobs_fire9.json', 'w'))
    FA['devices'] = sorted([d for d in FA['devices'] if d['n'] not in N9] + R(SITE + 'fire9.json'), key=lambda d: ['005', '006', '007', '008'].index(d['n'][:3]))
JF = R(SITE + 'jobs_fire9.json'); print([d['n'] for d in FA['devices'] if d['n'] in N9])
# (two more pull boxes on the slab, west of 7d, for ACS-S5-S6: E-3)
def over(x, z, y): return min((b[1] for t, b in P.CELL.get((int(x // 4), int(z // 4)), ()) if re.match('(arch|str):b[45]:(slab|beam|casing)|arch:b[45]:(downstand|band)', t) and b[0] < x < b[3] and b[2] < z < b[5] and b[1] > y), default=None)
if not KEEP:
    FA['boxes'] = [b for b in FA['boxes'] if b['n'] not in ('7j', '7k')]
    for n, x, z in (('7j', 71.6, 8.2), ('7k', 55.0, 8.2)):
        best = None
        for a in range(-24, 25):
            for c in range(-24, 25):
                p = [x + a * .125, 0, z + c * .125]; k = math.hypot(a, c); s = over(p[0], p[2], 258)
                if best and k >= best[0] or s is None or s < 262 or any(over(p[0] + e, p[2] + f, 258) != s for e in (-.6, .6) for f in (-.6, .6)) or P.hits(p[0] - .55, s - .35, p[2] - .55, p[0] + .55, s - .01, p[2] + .55): continue
                best = (k, r4([p[0], s - .13, p[2]]))
        FA['boxes'].append(dict(n=n, at=best[1], slab=1)); p = best[1]; P.MINE.append([p[0] - .2, p[1] - .1, p[2] - .2, p[0] + .2, p[1] + .13, p[2] + .2]); print('box', n, best)
for d in FA['devices']:   # (its box on the slope of the casing's roof, over the way between filter and coil)
    if d['n'] == '006-049': x, z, y = 56.5, -50.36, lambda a: 242 + 12.3 + .8 * ((a - 7.15) / 4.45); d.update(at=r4([x, y(-42.96 - z - .2), z]), roof=round(y(-42.96 - z + .18) + .17, 4)); JF['6f-006-049']['b'] = r4([x, d['roof'] + .19, z])
BXS = {b['n']: b['at'] for b in FA['boxes']}
# (the casings' circuits 3, 5 and 7 part in a junction box on the slab by ACS-S5-S7, whose home run E-P-43 shows; the user: "junction boxes are for multi-way splits")
if not KEEP:
    LP['boxes'] = [b for b in LP['boxes'] if b != PW.get('pathjb')]; best = None
    for a in range(-32, 33):
        for c in range(-32, 33):
            p = [84.0 + a * .125, 0, -4.0 + c * .125]; k = math.hypot(a, c); t = over(p[0], p[2], 258)
            if best and k >= best[0] or t is None or t < 262 or any(over(p[0] + e, p[2] + f, 258) != t for e in (-.7, .7) for f in (-.7, .7)) or P.hits(p[0] - .7, t - .35, p[2] - .7, p[0] + .7, t - .01, p[2] + .7): continue
            best = (k, r4([p[0], t - .13, p[2]]))
    PW['pathjb'] = best[1]; LP['boxes'].append(best[1]); p = best[1]; P.MINE.append([p[0] - .2, p[1] - .1, p[2] - .2, p[0] + .2, p[1] + .13, p[2] + .2]); print('the junction box', best)
BXS['JB'] = PW['pathjb']

# ---- the conduits
HIGH = [262.6, 261.3, 261.2, 261.1, 261.0, 260.85, 260.7, 260.5, 260.2, 259.9, 259.5, 259.0, 258.5, 258.0, 257.0, 256.35, 256.2, 256.05, 256.0, 255.5, 255.0, 254.5, 254.0, 253.4, 253.0, 252.6, 252.0, 251.0, 250.0]; JOBS = []
def solids(own=None):   # (a unit's own casing is gone through squarely, like a wall)
    o = []
    for t, b in B0:
        if re.match(r'^(elec|fa):b6', t) and MINE_TAG.search(t): continue
        if own and re.match(f'^mech:ahu:{own}:(casing|flange|frame|stiffener|rib|safing)', t): t = 'arch:b6w:own'
        o.append((t, b))
    return o
LAID = []
def outfit(S):   # what stands and hangs of the electrical and alarm work, the lights, the lines there are
    for t, b in B0:
        if re.match('^elec:b6|^fa:|^arch:(light|sign)', t) and not MINE_TAG.search(t): S.put(b, 2)
    for q in PW['runs'] + FA['runs'] + FA['own'] + LP['runs']:
        for b in line(q): S.put(b, 2)
    for b in LP['boxes']: S.put([b[0] - .167, b[1] - .08, b[2] - .167, b[0] + .167, b[3] if len(b) > 3 else b[1] + .13, b[2] + .167], 2)
    for b in FA['boxes']: p = b['at']; S.put([p[0] - .195, p[1] - .06, p[2] - .195, p[0] + .195, p[1] + .13, p[2] + .195], 2)
    for b in ([MCC['x'][0], 242, MCC['z'][0], MCC['x'][1], TOP, MCC['z'][1]], BX, FS['box'], [XB - .58, 245, -25.25, 102.08, 248.2, -22.25], [XB - .48, 245.6, -27.7, 102.08, 247.6, -26.6]): S.put(b, 2)
    for z in (-21.0, -20.1): S.put([101.8, 249.05, z - .25, 102.08, 249.55, z + .25], 2)
    for s in PW['stands']: x, y, z = s['at']; S.put([x - .2, y, z - .2, x + .2, y + 5.4, z + .2], 2)
    for r in RM.values():
        for x, y, z in r['lights']: S.put([x - .2, y - .5, z - .2, x + .2, y, z + .2], 2)
        if r['switch']: c = r['switch']['at']; o = r['switch']['out']; q = [c[k] + o[k] * .09 for k in range(3)]; S.put([q[0] - (.09 if o[0] else .18), q[1] - .2, q[2] - (.09 if o[2] else .18), q[0] + (.09 if o[0] else .18), q[1] + .2, q[2] + (.09 if o[2] else .18)], 2)
    for d in FA['devices']:
        if d['n'] in N9: p = d['at']; o = d.get('out') or [0, 0, 0]; S.put([p[k] - ([.24, .6, .24][k] if not o[k] else .02) + min(0, o[k]) * .34 for k in range(3)] + [p[k] + ([.24, .6, .24][k] if not o[k] else .02) + max(0, o[k]) * .34 if k != 1 or 'roof' not in d else d['roof'] + .13 for k in range(3)], 2)
    return S
AX = {'x': 0, 'y': 1, 'z': 2}; go = lambda p, d, s: r4([p[k] + (s if d[1] == '+' else -s) * (AX[d[0]] == k) for k in range(3)])
ways = lambda n: [[r4([p[0] + (g * .2 if a == 'x' else e), p[1], p[2] + (g * .2 if a == 'z' else e)]), a + ('+' if g > 0 else '-')] for p in [BXS[n]] for a in 'xz' for g in (1, -1) for e in (.09, -.09)]; gone = {}
def port(n): return [w for w in ways(n) if json.dumps(w) not in gone]
# (the center's top: two rows of knockouts, the long lines' at its north end, the first half)
SLOT = [[x, TOP, round(MCC['z'][0] + .3 + .45 * k, 3)] for k in range(10) for x in (99.3, 99.78, 100.26)]; used = set()
def top(lo=0, hi=10): return [[p, 'y+'] for n, p in enumerate(SLOT) if n not in used and lo <= n // 3 < hi]
STAND = {s['unit']: s for s in PW['stands']}
def job(name, size, A, E, to, **k): JOBS.append(dict(name=name, size=size, A=A, E=E, to=to, **k))
end = lambda u: [[r4([STAND[u]['at'][0], max(STAND[u]['at'][1] + 5.45, STAND[u]['jbox'] + .49), STAND[u]['at'][2]]), 'y+']]
xm, ym = (BX[0] + BX[3]) / 2, (BX[1] + BX[4]) / 2; bs = lambda dx: [r4([xm + dx, ym, BX[5]]), 'z+']; bn = lambda dx: [r4([xm + dx, ym, BX[2]]), 'z-']
WALLN = -104.8
# (its two sets, E-P-38: "2 sets of 3-350 MCM & 1#6 grd - 3 1/2" C.", each by its own way; out through the north wall between columns 157 and 159, where E-P-43 has them: the clear places there)
TAILS = []; OUT = [[round(91.9 + .125 * a, 3), round(260.3 + .1 * b, 2)] for a in range(28) for b in range(12)]; OUT = [q for q in OUT if not [t for t in P.hits(q[0] - .2, q[1] - .2, WALLN + .1, q[0] + .2, q[1] + .2, -100.4) if not re.match('^arch:b6w|^brace:|^strut:|^col:', t)]]; print(len(OUT), 'clear places in the north wall')
outs = lambda: [[r4([x, y, -100.6]), 'z+'] for x, y in OUT if all(math.hypot(x - q[0], y - q[1]) > .42 for q in TAILS)][::3]
for n, dx in (('F-SNA-1', .3), ('F-SNA-1, its second set', .72)): job(n, '3.5', lambda: top(0, 4), lambda dx=dx: [bs(dx)], 'power', long=1)
for n, dx in (('F-SNA-1, on from its pull box', .3), ('F-SNA-1, its second set, on from its pull box', .72)): job(n, '3.5', lambda dx=dx: [bn(dx)], outs, 'power', long=1, tail=1)
JOBS.append(dict(name='motor shut-downs to MCC-ME-S5-PATH', size='1', to='fire', long=1, via=1, A=lambda: [[JF['motor shut-downs to MCC-ME-S5-PATH']['a'], 'y+']], E=lambda: top(4, 10)))
job('VS-S5-S11, to the pull box', '2', lambda: top(2, 5), lambda: [bs(-.1)], 'power'); job('VS-S5-S11', '2', lambda: [bn(-.1)], lambda: end('VS-S5-S11'), 'power')
for u, dx in (('FP-S5-S1W', -.4), ('FP-S5-S1E', -.72)): job(u + ', to the pull box', '0.75', lambda: top(2, 6), lambda dx=dx: [bs(dx)], 'power'); job(u, '0.75', lambda dx=dx: [bn(dx)], lambda u=u: end(u), 'power')
for u in ('ACS-S5-S6', 'ACS-S5-S7', 'ACR-S5-S7', 'ACR-S5-S6', 'FP-S5-S3', 'FP-S5-S2'): job(u, F[u][1], lambda: top(3, 10), lambda u=u: end(u), 'power', high=1)   # (side by side across the room tight under ACR-S5-S6's return duct, El 253.65, the lowest there, or higher)
box = lambda u, e=0: (lambda s: [r4([s['at'][k] + s['out'][k] * i_(1) + (e if k == (2 if s['out'][0] else 0) else 0) for k in range(3)][:1] + [s['at'][1] + .2] + [[s['at'][k] + s['out'][k] * i_(1) + (e if k == (2 if s['out'][0] else 0) else 0) for k in range(3)][2]]), 'y+'])(RM[u]['switch'])
tz = {k: PW['tcp'][k] for k in (10, 11, 12)}; mid = lambda t: r4([sum(t['x']) / 2, 242 + .33 + 6.6, sum(t['z']) / 2])
job('LP-MES5-3, 5, 7 to its junction box', '0.75', lambda: top(3, 10), lambda: port('JB'), 'power')
for u, h in (('ACS-S5-S7', '3, 5'), ('ACS-S5-S6', '3, 5'), ('ACR-S5-S6', '3, 5'), ('VS-S5-S11', '3, 7')): job(f'LP-MES5-{h} to the switch of {u}', '0.75', lambda: port('JB'), lambda u=u: [box(u, -.1)], 'power')
job('LP VS-S5-S11', '0.75', lambda: top(3, 10), lambda: [[r4([(FS['box'][0] + FS['box'][3]) / 2, FS['box'][4], (FS['box'][2] + FS['box'][5]) / 2]), 'y+']], 'power')
job('TCP 13', '0.75', lambda: top(3, 10), lambda: [[[66.7, 248.93, -1.7], 'y+']], 'power', high=1); job('TCP 11', '0.75', lambda: [[[66.7, 248.93, -6.96], 'y+']], lambda: [[mid(tz[10]), 'y+']], 'power')
# (the alarm's: E-2: "14 #14 in 1" GSC to existing MCC-ME-S5-PATH motor shutdowns"; the loops' and the detectors')
for a, b in (('7d', '7j'), ('7j', '7k')): job(f'{a}-{b}', '0.75', lambda a=a: port(a), lambda b=b: port(b), 'fire')
for a, n in (('6f', '006-049'), ('6i', '006-052'), ('7a', '007-041'), ('7b', '007-042'), ('7b', '007-043'), ('7c', '007-044'), ('7d', '007-045'), ('7j', '007-046'), ('7k', '007-047')):
    q = JF[f'{a}-{n}']; job(f'{a}-{n}', '0.75', lambda a=a: port(a), lambda q=q: [[q['b'], q['db'][0] + ('-' if q['db'][1] == '+' else '+')]], 'fire')
job("PATH's smoke detection panel to MCC-ME-S5", '1', lambda: [[[101.65, 248.2, -22.6], 'y+']], lambda: top(0, 10), 'fire'); job("PATH's smoke detection panel to its terminal cabinet", '2', lambda: [[[101.65, 246.6, -25.25], 'z-']], lambda: [[[101.65, 246.6, -26.6], 'z+']], 'fire')
job("ERPN-18 to PATH's smoke detection panel", '0.75', lambda: [[[101.65, 248.2, -24.6], 'y+']], outs, 'fire', tail=1)
job("PATH's alarm bell", '0.75', lambda: [[[101.99, 248.2, -22.35], 'y+']], lambda: [[[101.99, 249.3, -21.29], 'z-']], 'fire'); job("PATH's trouble bell", '0.75', lambda: [[[101.99, 249.3, -20.71], 'z+']], lambda: [[[101.99, 249.3, -20.39], 'z-']], 'fire')
if __name__ == '__main__':
    HUG = dict(loose=2.5, fall=1.3); LOST = []; TRY = ((6, 2, 4e5, .42), (14, 1.5, 1.5e6, .3), (24, 2, 3e6, .1)); L = lambda q: sum(math.dist(a, b) for a, b in zip(q, q[1:]))
    S = outfit(Pool(solids(), 9))
    # ---- in the casings: from the switch's box through the sheet, light to light (each casing by itself, at the same time as the others)
    def lit(u):
        r = RM[u]; out = []; s = outfit(Space(solids(u))); [s.put([q[0] - .12, q[1], q[2] - .12, q[0] + .12, q[1] + 1.2, q[2] + .12], 2) for d in FA['devices'] if d['n'] in N9 for q in [d['at']]]; hi = max(l[1] for l in r['lights']); prev = last = top_ = None
        for k, l in enumerate(r['lights']):
            c = r4([l[0], l[1] - i_(.8), l[2]]); E = [[go(c, d, i_(2.3)), d] for d in ('x+', 'x-', 'z+', 'z-')]; up = lambda q, y: [[r4([q[0] + e, y, q[2] + f]), 'y+'] for e, f in ((.1, 0), (-.1, 0), (0, .1), (0, -.1))]; E += up(c, l[1]); A = [box(u, .1)] if k == 0 else [q for q in [[go(prev, d, i_(2.3)), d] for d in ('x+', 'x-', 'z+', 'z-')] + up(prev, top_) if q != last]   # (or up through the roof and along on it)
            lv = sorted({c[1], *[round(v, 3) for v in (hi + .235, hi + .3, hi + .5, hi - .4, hi + .8, c[1] - .8)], 249.0, 248.0, 247.4}, reverse=True); g = None
            if u == 'VS-S5-S11' and k in (2, 3):   # (by hand over the roof's slope)
                yo = 255.42 if k == 2 else 255.15; a_, e_ = ([55.2, top_, prev[2]], [55.2, l[1], l[2]]) if k == 2 else ([55.0, top_, prev[2]], [47.3, l[1], l[2]]); H = [a_, [a_[0], yo, a_[2]]] + ([[e_[0], yo, a_[2]]] if k == 3 else []) + [[e_[0], yo, e_[2]], e_]; g = (0, H, 0, 0, None); E = [[e_, 'y+']]; [print('by hand, meets', h) for v in line(dict(pts=H, size='0.75')) for h in [[t for t in P.hits(*v) if t != 'mine' and ':VS-S5-S11:' not in t]] if h]
            for side, grid, limit, near in () if g else ((3, 1, 2e5, .42), (6, 1, 8e5, .3), (10, 1, 2e6, .1)):
                g = way(s, A, E, .044 + .01, lv, side, 6, limit=limit, near=near, grid=grid, low=.02, loose=1.5, fall=1.2, wall=3)
                if g: break
            name = f"{'the switch of ' + u if k == 0 else f'the light of {u} at {prev[0]:.0f}, {prev[2]:.0f}'} to the casing's light at {c[0]:.0f}, {c[2]:.0f}"
            if not g: LOST.append(name); print('NO WAY', name, flush=True); prev, last, top_ = c, None, l[1]; continue
            q = dict(name=name, size='0.75', pts=[r4(p) for p in g[1]], own=u); g[4] and q.update(lb=g[4]); out.append(q); prev, last, top_ = c, E[g[3]], l[1]; [s.put(b, 2) for b in line(q)]; print(f"{name}: {len(q['pts']) - 2} bends, {sum(math.dist(a, b) for a, b in zip(q['pts'], q['pts'][1:])):.0f} ft", flush=True)
        return out
    again = [u for u in RM if not KEEP or ONLY.search('casing of ' + u)]; LIT = ThreadPoolExecutor(4); lits = {u: LIT.submit(lit, u) for u in again}
    def seek(j, s):
        A, E = j['A'](), j['E'](); r = OD[j['size']] / 24; ends = [p[1] for p, _ in A[:1] + E[:1]]; lv = sorted(set(HIGH + [round(y + o, 3) for y in ends for o in (0, .15, .5, .8, 1.2, 2.0, -.5, -.8) if 243 < y + o < 262.5]), reverse=True); lv = [253.3] + [y for y in lv if y >= 256] if j.get('high') else lv; got = None
        for side, grid, limit, near in TRY if not j.get('long') else ((14, 2, 2e6, .3), (24, 2, 4e6, .1), (30, 3, 4e6, .1)):
            got = way(s, A, E, r + .018, lv, side, 14, limit=limit, near=near, grid=grid, low=.1 if j.get('high') else .02, only=bool(j.get('high')), **HUG)
            if got: return got, A[got[2]], E[got[3]]
        return None
    def halves(j, s):   # (a long one in two: to a clear place under the slab half way, straight through it, and on)
        r = OD[j['size']] / 24; V = [[x, y, z] for x in range(66, 92, 2) for z in (-66.0, -60.0, -52.0) for y in (261.05, 260.8, 260.5, 260.2) if not P.hits(x - .15, y - .15, z - 1.5, x + .15, y + .15, z + 1.5)]; print(len(V), 'places half way', flush=True); best = None
        E = [[v, 'z-'] for v in V]; a = way(s, j['A'](), E, r + .018, sorted([y for y in HIGH if y >= 256] + [261.05, 260.8, 256.2, 253.3], reverse=True), 20, 14, limit=4e6, near=.15, grid=2, low=.05, only=True, **HUG)
        if not a: return None
        print('half way at', E[a[3]], [r4(p) for p in a[1]], flush=True)
        b = way(s, [[E[a[3]][0], 'z+']], j['E'](), r + .018, sorted([y for y in HIGH if y >= 256] + [261.05, 260.8, 256.2, 253.3], reverse=True), 20, 14, limit=4e6, near=.15, grid=2, low=.05, only=True, **HUG); print('the second half', bool(b), flush=True)
        return b and ((a[0] + b[0], a[1] + b[1], a[2], b[3], [*(a[4] or []), *(b[4] or [])] or None), j['A']()[a[2]], j['E']()[b[3]])
    DONE = {'power': [], 'fire': []}; todo = [j for j in JOBS if ONLY.search(j['name'])]
    for j in JOBS:
        if j not in todo and j['name'] in OLD: DONE[j['to']].append(OLD[j['name']]); [S.put(b, 2) for b in line(OLD[j['name']])]
    for j in [j for j in todo if j.get('hand')]:
        q = dict(name=j['name'], size=j['size'], pts=[r4(p) for p in j['hand']], path=1); used.update(j.get('slots', [])); DONE['power'].append(q)
        for n, b in enumerate(line(dict(q, size='2x3.5'))): S.put(b, 2); h = [t for t in P.hits(*[b[0], b[1] + .19, b[2], b[3], b[4] - .19, b[5]]) if t != 'mine']; h and print(j['name'], 'leg', n, 'meets', sorted(h)[:8])
    todo = [j for j in todo if not j.get('hand')]; at = 0
    while at < len(todo):
        part = todo[at:at + 9]; n0, G = S.ahead([lambda s, j=j: (halves if j.get('via') else seek)(j, s) for j in part]); at += len(part)
        for j, g in zip(part, G):
            stale = g and any(json.dumps(p) in gone for p in (g[1], g[2]))
            if g and (stale or S.clash(n0, g[0][1], OD[j['size']] / 24)): g = seek(j, S.S[0])
            if not g: LOST.append(j['name']); print('NO WAY', j['name'], j['A']()[:2], j['E']()[:2], flush=True); continue
            got, a, e = g; X = [r4(p) for p in got[1]]; X = [p for k, p in enumerate(X) if not k or math.dist(p, X[k - 1]) > .01]; X = [p for k, p in enumerate(X) if k in (0, len(X) - 1) or sum(abs(X[k + 1][c] - X[k - 1][c]) > .001 for c in range(3)) > 1]; q = dict(name=j['name'], size=j['size'], pts=X)
            for p in (a, e):
                if not (j.get('twin') and p is a): gone[json.dumps(p)] = 1; used.update(n for n, s in enumerate(SLOT) if math.dist(s, p[0]) < .01)
            used.update(j.get('slots', []))
            if j.get('tail'): TAILS.append(e[0][:2]); q['pts'][-1] = [*q['pts'][-1][:2], WALLN]
            if got[4]: q['lb'] = got[4]
            if j['to'] == 'power': q['path'] = 1
            DONE[j['to']].append(q); [S.put(b, 2) for b in line(q)]; print(f"{j['name']}: {len(q['pts']) - 2} bends, {L(q['pts']):.0f} ft", flush=True)
    PW['runs'] += DONE['power']; FA['runs'] += DONE['fire']
    for u in RM: LP['runs'] += lits[u].result() if u in lits else [q for q in OLD.values() if q.get('own') == u]
    print('lost:', LOST)
    for k, D in (('power', PW), ('fire', FA), ('lightpower', LP)): json.dump(D, open(f'data/tower_a/b6_{k}.json', 'w', newline='\n'), indent=1)
