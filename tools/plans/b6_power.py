"""v2.17.2: the power and lighting work of B6 and B5 -> data/tower_a/b6_power.json (built by src/building/b6_elec.ts).
Readings: b6_elec.json (E-A-2 rev 1: motors, stations, switches, receptacles, floats), b6_power_read.json (E-A-3 rev 1: wireways, feeders), b6_schedules.json (M-A-150 rev 3: the control centres),
E-A-115 rev 1 (the panels), E-A-86 rev 1 (closet C), E-A-130 (motor connections).
A motor's stand (its supporting pipe, junction box and lock-out station) goes to the clear spot nearest where E-A-2 has its box; its conduit from the wireway along E-A-3's way, round what stands
between (tools/plans/route3d.mjs).  Needs SITE: a folder with all.tsv, every solid's box (tools/plans/mep_check.ts writes it)."""
import json, math, os, re, subprocess, sys
SITE = os.environ.get('SITE', '.').rstrip('/') + '/'; HERE = os.path.dirname(os.path.abspath(__file__))
R = lambda p: json.load(open(p, encoding='utf-8'))
EL, PW, SC = R('data/tower_a/b6_elec.json'), R('tools/plans/b6_power_read.json'), R('data/tower_a/b6_schedules.json')
SKIP = re.compile(r'^slurry|^rock|^terrain|^tieback|:paint|^arch:(b6p|paint)|^elec:b6|:hanger|:(rib|shut)$|^arch:(light|sign)'); B = []
for l in open(SITE + 'all.tsv', encoding='utf-8'):
    p = l.rstrip('\n').split('\t')
    if SKIP.search(p[0]): continue
    b = [float(v) for v in p[2:8]]; b[1] += 302; b[4] += 302
    if b[4] > 236 and b[1] < 264: B.append((p[0], b))
CELL = {}
for t, b in B:
    for i in range(int(b[0] // 4), int(b[3] // 4) + 1):
        for k in range(int(b[2] // 4), int(b[5] // 4) + 1): CELL.setdefault((i, k), []).append((t, b))
MINE = R(SITE + 'doors.json')   # what this script has set down already; first of all the room the access doors swing in (v2.19.2)
def hits(x0, y0, z0, x1, y1, z1, but=None, e=.005):
    S = set()
    for i in range(int(x0 // 4), int(x1 // 4) + 1):
        for k in range(int(z0 // 4), int(z1 // 4) + 1):
            for t, b in CELL.get((i, k), ()):
                if b[0] < x1 - e and b[3] > x0 + e and b[2] < z1 - e and b[5] > z0 + e and b[1] < y1 - e and b[4] > y0 + e and not (but and re.search(but, t)): S.add(t)
    for b in MINE:
        if b[0] < x1 - e and b[3] > x0 + e and b[2] < z1 - e and b[5] > z0 + e and b[1] < y1 - e and b[4] > y0 + e: S.add('mine')
    return S

# ---- the control centres and the temperature control panels, faces and all (face: the way the front looks)
MCC = [dict(id='MCC-N', name='MCC-MN-S5', x=[-5.75, 5.9167], z=[-85.0, -83.3333], face='N'), dict(id='MCC-S', name='MCC-MS-S5', x=[27.2, 38.8667], z=[75.35, 77.0167], face='S')]
TCP = [dict(units=['VS-S5-1', 'VS-S5-2', 'VS-S5-3', 'VS-S5-4', 'E-S5-7'], x=[-61.95, -60.75], z=[-86.0, -79.8], face='E'), dict(units=['ACS-S5-1', 'ACR-S5-1'], x=[-63.9, -60.1], z=[-45.0, -43.98], face='N'),
       dict(units=['ACS-S5-2', 'ACR-S5-2'], x=[-19.0, -16.0], z=[-63.6, -62.4], face='N'), dict(units=['VS-S5-5'], x=[11.7, 14.7], z=[-72.5, -71.45], face='N'), dict(units=['ACS-S5-3', 'ACR-S5-3'], x=[28.6, 32.6], z=[-77.2, -76.0], face='N'),
       dict(units=['VS-S5-6', 'E-S5-8'], x=[71.4, 75.4], z=[-73.4, -72.4], face='N'), dict(units=['VS-S5-10', 'VS-S5-11'], x=[-85.1, -81.1], z=[69.7, 70.8], face='S'), dict(units=['VS-S5-9A', 'VS-S5-9B', 'VS-S5-9C'], x=[-52.0, -49.0], z=[78.1, 79.2], face='S'),
       dict(units=['ACS-S5-5', 'ACR-S5-5'], x=[20.3, 24.3], z=[45.8, 47.0], face='S'), dict(units=['VS-S5-7', 'VS-S5-8'], x=[60.8, 64.8], z=[72.0, 73.0], face='S'),
       dict(units=['VS-S5-S11'], x=[47.55, 48.55], z=[-73.25, -71.5], face='W'),
       dict(units=['ACS-S5-S7', 'ACR-S5-S7'], x=[65.25, 67.05], z=[-7.36, -6.56], face='N'), dict(units=['ACS-S5-S6', 'ACR-S5-S6'], x=[65.25, 67.05], z=[-2.1, -1.3], face='S')]   # (v2.19.13: M-J-35 rev 1: "T.C.P.")
for q, h, base in [(m, 9.0, .33) for m in MCC] + [(t, 6.6, .33) for t in TCP]:
    bad = hits(q['x'][0], 242.02, q['z'][0], q['x'][1], 242 + h + base, q['z'][1], '^arch:fdn:pad' if q.get('units') == ['VS-S5-5'] else None)
    if bad: print('IN THE WAY', q.get('id', q.get('units')), sorted(bad)[:5])
    MINE.append([q['x'][0], 242, q['z'][0], q['x'][1], 242 + h + base, q['z'][1]])

# ---- the wireways, 12" x 6" (their middles; El = the note's height to their underside)
NW, SW = 252.0, 250.5
WAYS = [dict(name='wireway, north', pts=[[-70.7, NW, -76.6], [46.9, NW, -76.6]]), dict(name='wireway, north, down to MCC-MN-S5', pts=[[.3, NW, -77.1], [.3, NW, -84.1667], [.3, 251.33, -84.1667]]),
        dict(name='wireway, south', pts=[[-81.7, 252.15, 77.6], [-39.8, 252.15, 77.6], [-29.0, 256.65, 77.6], [-15.8, 256.65, 77.6], [-5.2, SW, 77.6], [-1.5, SW, 77.6], [8.5, SW, 87.5], [80.5, SW, 87.5], [91.3, SW, 77.0], [91.3, SW, 9.2]]),
        dict(name='wireway, south, up to MCC-MS-S5', pts=[[32.0, SW, 87.0], [32.0, SW, 84.6], [32.0, NW, 78.4], [32.0, NW, 76.18], [32.0, 251.33, 76.18]])]
for w in WAYS:
    for a, b in zip(w['pts'], w['pts'][1:]):
        n = max(1, int(math.dist(a, b) / 1.0)) if sum(abs(a[i] - b[i]) > .01 for i in range(3)) > 1 else 1
        for j in range(n):
            p, q = ([a[i] + (b[i] - a[i]) * f / n for i in range(3)] for f in (j, j + 1)); r = [min(p[0], q[0]) - (.52 if abs(p[2] - q[2]) > .01 or abs(p[1] - q[1]) > .01 and abs(p[0] - q[0]) < .01 else 0), min(p[1], q[1]), min(p[2], q[2]) - (.52 if abs(p[0] - q[0]) > .01 else 0),
                max(p[0], q[0]) + (.52 if abs(p[2] - q[2]) > .01 or abs(p[1] - q[1]) > .01 and abs(p[0] - q[0]) < .01 else 0), max(p[1], q[1]) + .52, max(p[2], q[2]) + (.52 if abs(p[0] - q[0]) > .01 else 0)]
            bad = hits(*r); bad.discard('mine')
            if bad: print('IN THE WAY', w['name'], [round(v, 2) for v in r], sorted(bad)[:4])
            w.setdefault('boxes', []).append(r)
MINE += [r for w in WAYS for r in w['boxes']]

# ---- the motors' stands
def boxes(tag): return [b for t, b in B if t == tag]
# v2.19.13 (the user: "ACR-S5-S7 needs it's lock-out switch more accessible"): where a person can stand (16" wide, 6 ft high, stepping over what is under 14", on 12 sq ft at least): a station with nowhere to stand before its plate is dearer the farther that place is, and its plate faces it
import numpy as np
from scipy.ndimage import distance_transform_edt, label
def standing(f0):
    C, X0, N, R_ = .25, -106, 848, .7; g = np.zeros((N, N), bool); n = lambda v: min(N, max(0, int((v - X0) // C) + 1))
    for t, b in B:
        if b[1] < f0 + 6 and b[4] > f0 + 1.2 and not re.search('mark|:door|conduit_box', t): g[n(b[2] - R_):n(b[5] + R_), n(b[0] - R_):n(b[3] + R_)] = True
    L, _ = label(~g); big = np.bincount(L.ravel()) > 200; big[0] = False; D_ = distance_transform_edt(~big[L]) * C; return lambda x, z: D_[min(N - 1, max(0, int((z - X0) // C))), min(N - 1, max(0, int((x - X0) // C)))]
FAR = standing(242.0); SEES = lambda x, z: sorted((max(0, FAR(x + 1.5 * a, z + 1.5 * b) - .15), k) for k, (a, b) in enumerate(((1, 0), (-1, 0), (0, 1), (0, -1)))); ARM = lambda x, z, fl: 2.5 * SEES(x, z)[0][0] if 241 < fl < 243.5 else 0
STANDS = []; HP = lambda h: '0.75' if h <= 7.5 else '1' if h <= 20 else '1.5' if h <= 50 else '2'
def bez(p, c1, c2, q, n=9): return [[round((1 - t) ** 3 * p[i] + 3 * (1 - t) ** 2 * t * c1[i] + 3 * (1 - t) * t * t * c2[i] + t ** 3 * q[i], 4) for i in range(3)] for t in (k / n for k in range(n + 1))]
ON_TOP = {'ACS-S5-2', 'ACR-S5-1'}   # (its motor on its cabinet: the junction box on the conduit over the station, at the motor's height)
def stand(unit, cb, want, hp, feeder, floor=242.0, up=250.4):
    base = boxes(f'mech:fan:{unit}:base'); base = [min(b[0] for b in base), min(b[2] for b in base), max(b[3] for b in base), max(b[5] for b in base)] if base else None   # (v2.19.2: beside the fan's steel base, which stands on springs, not in it)
    for off in ((True, False) if base else (False,)):
        if stand1(unit, cb, want, hp, feeder, floor, up, base if off else None): return
        print('no room beside the base of', unit)
    raise SystemExit(f'NO STAND {unit}')
def stand1(unit, cb, want, hp, feeder, floor, up, base):
    c = [(cb[i] + cb[i + 3]) / 2 for i in range(3)]; best = None; own = '^mech:(fan|ahu|pump):.*(conduit_box)$'; rf = .045 if hp <= 7.5 else .06
    for ix in range(-56, 57):
        for iz in range(-56, 57):
            x, z = round(c[0] + ix * .125, 3), round(c[2] + iz * .125, 3); d = math.hypot(x - c[0], z - c[2])
            if not .9 < d < 7.0 or base and base[0] - .3 < x < base[2] + .3 and base[1] - .3 < z < base[3] + .3: continue
            cost = d + .35 * math.hypot(x - want[0], z - want[1])
            cost += 0 if unit in WITHIN or unit.startswith('VS-S5-9') else ARM(x, z, floor)
            if best and cost >= best[0]: continue
            fl = floor; pad = [b for t, b in CELL.get((int(x // 4), int(z // 4)), ()) if re.match(r'^arch:(fdn:pad|b5:slab)|^fdn:pad', t) and b[0] < x - .3 and b[3] > x + .3 and b[2] < z - .3 and b[5] > z + .3 and b[1] < floor + 1 and b[4] > floor - .2]
            if pad: fl = max(b[4] for b in pad)
            if hits(x - .3, fl + .01, z - .3, x + .3, fl + 5.45, z + .3) or hits(x - .08, fl + 5.4, z - .08, x + .08, max(fl + 7.5, up), z + .08): continue   # (and its conduit has its way up)
            jy = min(max(c[1] + .35, fl + 1.5), fl + 2.75) if unit not in ON_TOP else c[1] + .15
            if unit in ON_TOP and hits(x - .3, jy - .35, z - .3, x + .3, jy + .35, z + .3): continue
            u = [(c[0] - x) / d, 0, (c[2] - z) / d]
            ax = (0, 1 if u[0] > 0 else -1) if abs(u[0]) >= abs(u[2]) else (2, 1 if u[2] > 0 else -1); P = [x, jy, z]; P[ax[0]] += .26 * ax[1]; D = [0, 0, 0]; D[ax[0]] = ax[1]
            for f in ((0, 1), (0, -1), (2, 1), (2, -1), (1, 1)):   # the box's face it goes in at
                n = [0, 0, 0]; n[f[0]] = f[1]; Q = list(c); Q[f[0]] = cb[f[0] + 3] if f[1] > 0 else cb[f[0]]
                if (P[f[0]] - Q[f[0]]) * f[1] < .15: continue
                L = math.dist(P, Q); k = min(.45 * L, 1.6); C = bez(P, [P[i] + D[i] * k for i in range(3)], [Q[i] + n[i] * k for i in range(3)], Q)
                if any(hits(min(a[0], b[0]) - rf, min(a[1], b[1]) - rf, min(a[2], b[2]) - rf, max(a[0], b[0]) + rf, max(a[1], b[1]) + rf, max(a[2], b[2]) + rf, own) for a, b in zip(C, C[1:])): continue
                best = (cost + (.0 if f[0] != 1 else .3), dict(unit=unit, at=[x, round(fl, 4), z], jbox=round(jy, 4), side=D, flex=C, size=HP(hp), hp=hp, feeder=feeder)); break
    if not best: return False
    s = best[1]; STANDS.append(s); x, f, z = s['at']; MINE.append([x - .3, f, z - .3, x + .3, f + 5.45, z + .3]); s['cost'] = round(best[0], 2)
    for a, b in zip(s['flex'], s['flex'][1:]): MINE.append([min(a[i], b[i]) - rf for i in range(3)] + [max(a[i], b[i]) + rf for i in range(3)])
    return True
def sheets(K, P, a, g):
    """the casing's sheets a conduit from P meets on its way: sheet a hand's breadth off on all four sides counts as sheet there too (the last run's own hole, v2.18.4: without this a stand changed its place at every run)"""
    n, m = [i for i in range(3) if i != a]; T = [b for b in K if b[a + 3] - b[a] < .35 and (b[a] - P[a]) * g > .02 and b[n] < P[n] + .5 and b[n + 3] > P[n] - .5 and b[m] < P[m] + .5 and b[m + 3] > P[m] - .5]; out = []
    for v in {round(b[a] if g > 0 else b[a + 3], 3) for b in T}:
        L = [b for b in T if abs((b[a] if g > 0 else b[a + 3]) - v) < .01]; at = lambda q, r: any(b[n] - .001 <= q <= b[n + 3] + .001 and b[m] - .001 <= r <= b[m + 3] + .001 for b in L)
        if all(at(P[n] + s * .22, P[m]) and at(P[n], P[m] + s * .22) for s in (-1, 1)): out.append(v)
    return out
def inside(unit, cb, want, hp, feeder, arch=None):
    arch = unit in TURNED if arch is None else arch
    """a motor inside its casing (E-A-2 has its box outside): the stand outside, a conduit through the sheet at the junction box's height, the flexible conduit from there"""
    c = [(cb[i] + cb[i + 3]) / 2 for i in range(3)]; own = f'^mech:ahu:{unit}:(casing|seam)$|^mech:fan:{unit}:conduit_box$'; rf = .045 if hp <= 7.5 else .06; best = None; K = [b for t, b in B if t == f'mech:ahu:{unit}:casing']
    for ix in range(-80, 81):
        for iz in range(-80, 81):
            x, z = round(want[0] + ix * .125, 3), round(want[1] + iz * .125, 3); cost = .6 * math.hypot(x - want[0], z - want[1]) + .5 * math.hypot(x - c[0], z - c[2])
            if best and cost >= best[0]: continue
            cost += ARM(x, z, 242.0)
            if best and cost >= best[0]: continue
            fl = 242.0; pad = [b for t, b in CELL.get((int(x // 4), int(z // 4)), ()) if re.match(r'^arch:fdn:pad|^fdn:pad', t) and b[0] < x - .3 and b[3] > x + .3 and b[2] < z - .3 and b[5] > z + .3]
            if pad: fl = max(b[4] for b in pad)
            if hits(x - .3, fl + .01, z - .3, x + .3, fl + 5.45, z + .3) or hits(x - .08, fl + 5.4, z - .08, x + .08, 251.2, z + .08): continue
            for (a, g), jy in ((q, min(max(c[1] + e, fl + 1.5), fl + 2.75)) for e in ((.45, .2, -.15) if arch else (.2, -.15)) for q in ((0, 1), (0, -1), (2, 1), (2, -1))):
                if best and cost >= best[0]: break
                if (c[a] - (x, 0, z)[a]) * g < .8: continue
                P = [x, jy, z]; P[a] += .26 * g; f0 = sheets(K, P, a, g)
                if not f0: continue
                q = min(f0, key=lambda v: (v - P[a]) * g); N = list(P); N[a] = round(q + g * .55, 4)
                if (c[a] - N[a]) * g < .2 or abs(N[a] - P[a]) > 3 or hits(*[min(P[i], N[i]) - .06 for i in range(3)], *[max(P[i], N[i]) + .06 for i in range(3)], own): continue
                D = [0, 0, 0]; D[a] = g
                for f in ((0, 1), (0, -1), (2, 1), (2, -1), (1, 1)):
                    n = [0, 0, 0]; n[f[0]] = f[1]; Q = list(c); Q[f[0]] = cb[f[0] + 3] if f[1] > 0 else cb[f[0]]
                    if (N[f[0]] - Q[f[0]]) * f[1] < .12 and f[0] != 1 or unit in TURNED and f[0] != 1: continue
                    L = math.dist(N, Q)
                    if L > 7: continue
                    # (v2.18.4: it may arch over the motor into its box: longer pulls at either end; a fan turned in plan has boxes too large for its own motor and guard: mep_check, which knows their true shapes, has the last word)
                    k = min(.45 * L, 1.6); skip = f'^mech:fan:{unit}:(conduit_box{"|motor|guard|side|base|belt|foot|pedestal|isolator" if unit in TURNED else ""})$'
                    for k1, k2 in ((k, 2.2), (.8, 2.8), (k, 3.0), (1.2, 3.2), (.6, 3.6), (1.6, 3.8), (2.2, 3.2), (2.2, 4.2)) if arch else ((k, k),):
                        C = bez(N, [N[i] + D[i] * k1 for i in range(3)], [Q[i] + n[i] * k2 for i in range(3)], Q, 9 if k1 == k2 else 14)
                        if not any(hits(*[min(u[i], v[i]) - rf for i in range(3)], *[max(u[i], v[i]) + rf for i in range(3)], skip if math.hypot(v[0] - Q[0], v[2] - Q[2]) < .62 else skip.replace('|motor', '')) for u, v in zip(C, C[1:])): break
                    else: continue
                    best = (cost, dict(unit=unit, at=[x, round(fl, 4), z], jbox=round(jy, 4), side=D, nipple=[[round(v, 4) for v in P], [round(v, 4) for v in N]], flex=C, size=HP(hp), hp=hp, feeder=feeder)); break
    if not best and not arch: return inside(unit, cb, want, hp, feeder, True)   # (nothing goes straight in: over the motor, then)
    assert best, ('NO STAND (inside)', unit, cb)
    s = best[1]; STANDS.append(s); x, f, z = s['at']; MINE.append([x - .3, f, z - .3, x + .3, f + 5.45, z + .3]); s['cost'] = round(best[0], 2)
    for a, b in zip(s['flex'], s['flex'][1:]): MINE.append([min(a[i], b[i]) - rf for i in range(3)] + [max(a[i], b[i]) + rf for i in range(3)])
INSIDE = {'VS-S5-11'}; TURNED = set()   # (WITHIN: with its set of names below)
WITHIN = {'VS-S5-1', 'VS-S5-4', 'VS-S5-5', 'VS-S5-8', 'VS-S5-10'}   # (deep in their casings: the stand beside the motor, its conduit through the casing's sheet)
TAG = {'CP-S5-1A': ('CP-S5-1', 1), 'CP-S5-1B': ('CP-S5-1', 0), 'CP-S5-2A': ('CP-S5-2', 0), 'CP-S5-2B': ('CP-S5-2', 1)}
for m in EL['motors']:
    n, k = TAG.get(m['unit'], (m['unit'], 0)); cb = [b for kind in ('fan', 'ahu', 'pump') for b in boxes(f'mech:{kind}:{n}:conduit_box')]
    if not cb: print('NO MOTOR', m['unit']); continue
    cb.sort(key=lambda b: b[2]); m['cb'] = cb[k]
    if m['unit'] in INSIDE: inside(m['unit'], cb[k], m['box'], m['hp'], m['feeder']); continue
    stand(m['unit'], cb[k], m.get('box') or m['motor'], m['hp'], m['feeder'], 236.4167 if n.startswith('CP') else 242.0, 250.4 if m['unit'] not in WITHIN else 249.0)
# (v2.18.3: PATH's five, on none of the electrical sheets: the same stands beside them, where there is room; their conduits go up through the floor over the room, to PATH's own panels: ASSUMED)
for u, want, ins in (('VS-S5-S11', [43.4, -78.5], False), ('ACS-S5-S6', [61.0, -17.0], False), ('ACS-S5-S7', [84.0, 2.0], True), ('ACR-S5-S6', [88.0, 3.0], True), ('ACR-S5-S7', [91.0, 14.0], False)):
    cb = boxes(f'mech:fan:{u}:conduit_box')
    if not cb: print('NO MOTOR', u); continue
    (inside if ins else stand)(u, cb[0], want, SC['path'][u]['fan']['hp'], 'PATH')
# (v2.19.13: and PATH's coil pumps, the same way; 1 1/2 HP like the tower's)
for u in ('FP-S5-S1W', 'FP-S5-S1E', 'FP-S5-S2W', 'FP-S5-S2E', 'FP-S5-S3'):
    cb = boxes(f'mech:pump:{u}:conduit_box'); c = [(cb[0][i] + cb[0][i + 3]) / 2 for i in range(3)]; stand(u, cb[0], [c[0], c[2]], 1.5, 'PATH')
# (v2.19.6, the user's 14c: on the plenum's upper slab, El 249.5, beside the motor on its hung shelf; before, it stood in the air and led to no motor)
stand('ACR-S5-1', boxes('mech:fan:ACR-S5-1:conduit_box')[0], [-94.3, -37.5], 7.5, 'F-MNS5-2D', 249.5, 259.7)

# ---- the roll filters' drives: a toggle switch in a box on the casing, a yard along from the drive; the unit's name, its drive's box
FILTERS = []
for f in EL['filters']:
    own = 'VS-S5-9A' if f['unit'].startswith('VS-S5-9') else f['unit']; d = [b for t, b in B if t == f"mech:ahu:{own}:filter" and min(abs(b[4] - b[1] - v) for v in (10 / 12, .75)) < .01 and min(b[3] - b[0], b[5] - b[2]) < .9 and max(b[3] - b[0], b[5] - b[2]) < .9]
    if own != f['unit'] or own == 'VS-S5-9A': d = [b for b in d if abs((b[0] + b[3]) / 2 - f['motor'][0]) < 3]
    if len(d) != 1: print('NO DRIVE', f['unit'], len(d)); continue
    d = d[0]; FILTERS.append(dict(unit=f['unit'], drive=[round(v, 4) for v in d], feeder=f['feeder']))

# ---- the conduits: from the wireway's side, E-A-3's way, down to the stand
JOBS = []; SIZE = {'2x3.5': .376, '0.75': .044, '1': .055, '1.5': .079, '2': .099, '4': .1875}
UNIT = {**{s['unit']: s for s in STANDS}}
def tap(x, z):   # the wireway's side the feeder leaves by, and the way
    if z < 0: return lambda dn: ([x, NW + .25, -76.6 + (.52 if dn > 0 else -.52)], 'z+' if dn > 0 else 'z-')
    if x > 90: return lambda dn: ([90.76, SW + .25, z], 'x-')
    y = 252.4 if x < -40 else 256.9 if -29 < x < -15.8 else 252.4 if x < -29 else SW + .25
    if x < -29 and x > -40: y = round(252.15 + (x + 39.8) / 10.8 * 4.5 + .25, 3)
    if -15.8 < x < -5.2: y = round(256.65 - (x + 15.8) / 10.6 * 6.15 + .25, 3)
    zz = 77.6 if x < -1.5 else 87.5
    return lambda dn: ([x, y, zz + (.52 if dn > 0 else -.52)], 'z+' if dn > 0 else 'z-')
EXTRA = {'ACR-S5-2': (-3.0, -76.6), 'FP-S5-5': (39.0, 87.5), 'ACS-S5-5': (37.0, 87.5), 'VS-S5-8': (52.0, 87.5)}
FE = PW['feeders']; SLANT = {'VS-S5-9C': [4.0, 82.3], 'CP-S5-2A': [1.4, 80.5], 'CP-S5-2B': [2.7, 81.75], 'ACR-S5-5': [6.6, 85.6]}
OF = {'VS-S5-1': 'F-MNS5-2A', 'ACR-S5-1': 'F-MNS5-2D', 'FP-S5-1': 'F-MNS5-7C', 'VS-S5-2': 'F-MNS5-2B', 'ACS-S5-1': 'F-MNS5-2C', 'VS-S5-3': 'F-MNS5-3A', 'E-S5-7': 'F-MNS5-4D', 'VS-S5-4': 'F-MNS5-3B', 'ACS-S5-2': 'F-MNS5-3C', 'FP-S5-2': 'F-MNS5-7D', 'CP-S5-1A': 'F-MNS5-6A', 'CP-S5-1B': 'F-MNS5-6B',
      'VS-S5-5': 'F-MNS5-4A', 'FP-S5-3': 'F-MNS5-7E', 'ACS-S5-3': 'F-MNS5-4B', 'ACR-S5-3': 'F-MNS5-4C', 'E-S5-8': 'F-MNS5-5C', 'VS-S5-6': 'F-MNS5-5B', 'VS-S5-11': 'F-MSS5-6B', 'VS-S5-10': 'F-MSS5-5B', 'VS-S5-9A': 'F-MSS5-5A', 'VS-S5-9B': 'F-MSS5-6A', 'VS-S5-9C': 'F-MSS5-7A', 'CP-S5-2A': 'F-MSS5-6C', 'CP-S5-2B': 'F-MSS5-7C', 'ACR-S5-5': 'F-MSS5-4C', 'VS-S5-7': 'F-MSS5-3A'}
def job(name, a, da, b, size, guide, db='y-', **k): JOBS.append(dict(name=name, a=[round(v, 3) for v in a], b=[round(v, 3) for v in b], da=da, db=db, r=SIZE[size], guide=guide, size=size, **{**dict(w=6, lo=250.3, pref=252.25 if a[1] < 256 else 256.9, min=.5, hw=2, gap=.05), **k}))
for u, s in UNIT.items():
    x, f, z = s['at']; end = [x, round(max(f + 5.45, s['jbox'] + .49), 4) if f > 240 else 243.0, z]
    if s['feeder'] == 'PATH':   # (up to the slab's underside at the nearest clear place)
        r = .1; c = [(math.hypot(i, k), x + i, z + k) for i in [v * .5 for v in range(-14, 15)] for k in [v * .5 for v in range(-14, 15)]]; q = next((q for q in sorted(c) if not hits(q[1] - r, 260.5, q[2] - r, q[1] + r, 262.72, q[2] + r)), None)
        if not q: print('NO WAY UP', u); continue
        job(u, [q[1], 262.74, q[2]], 'y-', end, s['size'], [], lo=248.5, pref=257.0, w=5, gap=.14); continue
    if u in SLANT: p = SLANT[u]; job(u, [p[0], SW + .52, p[1]], 'y+', end, s['size'], [], **{'lo': 251.2, **({'pass': '^mech:ahu:VS-S5-9A:(casing|seam)$', 'lo': 249.0} if u == 'VS-S5-9C' else {})}); continue
    P = FE[OF[u]]['p'] if u in OF else [list(EXTRA[u]), [x, z]]
    if u in ('VS-S5-6',): a, da = [46.92, NW + .3, -76.8], 'x+'
    elif u == 'E-S5-8': a, da = [45.6, NW + .25, -77.12], 'z-'   # (v2.19.13: from the wireway's shortened end, round VS-S5-S11's fan)
    else: a, da = tap(*P[0])(P[1][1] - P[0][1] or z - P[0][1])
    if u == 'VS-S5-9B': a[1] = 255.45
    if u == 'E-S5-7': a[0] -= .8   # (clear of a light)
    if u in ('VS-S5-1', 'VS-S5-4'): a[1] = 252.1   # (through the casing's side, under its roof)
    job(u, a, da, end, s['size'], [q for q in P[1:-1]], **({'pass': f"^mech:ahu:{'VS-S5-9A' if u.startswith('VS-S5-9') else u}:(casing|seam)$", 'lo': 249.0, 'pref': 251.5} if u in WITHIN or u.startswith('VS-S5-9') else {'solid': True} if u == 'ACR-S5-1' else {'lo': 251.5} if u == 'ACS-S5-5' else {}), **({'gap': .16} if u == 'VS-S5-11' else {}))   # (v2.19.2: over the control centre's pull box; clear of column 1206)
E_ = {}
for f in FILTERS:
    u, d = f['unit'], f['drive']; w = 0 if d[3] - d[0] < d[5] - d[2] else 2   # the way the drive stands out from the casing
    P = FE[f['feeder']]['p']; c = [(d[i] + d[i + 3]) / 2 for i in range(3)]; al = 2 - w; best = None
    # the switch box: 4.5" x 2.5" x 6.5" high on the casing's face, beside the drive on the side the feeder comes from
    roof = own == 'VS-S5-9A' and f['unit'] == 'VS-S5-9B'
    for g in (1, -1):
        for off, dn in ((1.0, 0), (1.25, 0), (1.5, 0), (.8, 0), (2.0, 0), (2.5, 0), (1.0, -1.2), (1.5, -1.2), (2.0, -1.2), (1.0, -2.4), (2.0, -2.4)):
            q = list(c); q[al] += g * off; q[1] += dn
            out = 1 if hits(*[q[i] - .1 if i != w else c[w] - 1.2 for i in range(3)], *[q[i] + .1 if i != w else c[w] - .6 for i in range(3)]) & {f'mech:ahu:{own}:casing'} else -1
            face = (d[w] if out > 0 else d[w + 3]); lo, hi = sorted((face + out * .005, face + out * .21)); r = [q[0] - .19, q[1] - .27, q[2] - .19, q[0] + .19, q[1] + .27, q[2] + .19]; r[w], r[w + 3] = lo, hi
            col = [q[0] - .06, q[1] + .27, q[2] - .06, q[0] + .06, q[1] + 1.4, q[2] + .06]; col[w], col[w + 3] = (lo + hi) / 2 - .06, (lo + hi) / 2 + .06
            if hits(*r) or hits(*col): continue
            cost = abs(q[al] - P[-1][0 if al == 0 else 1])
            if not best or cost < best[0]: best = (cost, r, out, w, g)
    if not best: print('NO SWITCH', u, d); continue
    _, r, out, w, g = best; f.update(box=[round(v, 4) for v in r], out=out, axis=w, side=g); MINE.append(r); top = [(r[0] + r[3]) / 2, r[4], (r[2] + r[5]) / 2]
    a, da = ([46.0, NW + .3, -76.08], 'z+') if u == 'VS-S5-6' else tap(*P[0])(P[1][1] - P[0][1]); job('LP ' + u, a, da, top, '0.75', [q for q in P[1:-1]], free=.5, gap=.12, **({'lo': 257.0, 'pref': 257.0} if u == 'VS-S5-9B' else {}))

# ---- closet C's panels (E-A-86, E-A-115), the pull box over it, the two feeders of the control centres
CLOSET = dict(rpc=[5.85, 7.55], lpc=[7.9, 9.6], tsc=[10.6, 12.2], z=[2.05, 2.70], erpc=dict(x=[5.385, 5.935], z=[4.85, 6.5]), box=[6.6, 255.7, 2.3, 13.5, 261.35, 4.2])
MINE += [[CLOSET[k][0], 245.0, 2.05, CLOSET[k][1], 248.6, 2.7] for k in ('rpc', 'lpc', 'tsc')] + [[5.385, 245.0, 4.85, 5.935, 248.6, 6.5], CLOSET['box']]
for r in MINE[-5:]:
    bad = hits(*r) - {'mine'}
    if bad: print('IN THE WAY, the closet', r, sorted(bad)[:4])
WAY = [24.0, 260.8, 14.0]   # (south of stair 3: F-SPAR-1 is laid in two parts, that the search does not grow too long)
# v2.19.7 (the user's 92, 94): E-A-3 rev 1, "run up high against ceiling steel", its section A-A and legend: 18 conduits in two rows from the pull and splice box between columns 424 and 427 to the pull box over closet C, there
#   "feeders up to pull box above" through the electric shaft's opening; the sizes: E-X-10A rev 2's emergency switchboard schedule (ESB-3 two of 3", -6 two of 3 1/2", -10 six, -11 four, -13 one of 3", -14 one of 2"), the legend's two for controls.
#   The heights (between B4's beams and the 24" mains), the spacing, the splice box's depth and height: ASSUMED
TOPROW, LOWROW = 261.0, 260.65; Z0, X0, DZ = 12.97, 7.3, .385; SPLICE = [-102.25, 259.35, 12.1, -101.15, 261.45, 17.0]; FESB = []
for row, names in ((TOPROW, ['ESB-14', 'ESB-11', 'ESB-11', 'ESB-10', 'ESB-10', 'ESB-10', 'ESB-6', 'ESB-3', 'controls 22']), (LOWROW, ['ESB-13', 'ESB-11', 'ESB-11', 'ESB-10', 'ESB-10', 'ESB-10', 'ESB-6', 'ESB-3', 'controls 72'])):
    for k, n in enumerate(names):
        z, x = round(Z0 + DZ * k, 4), round(X0 + DZ * k, 4); FESB.append(dict(name=f'F-{n} {len(FESB) + 1}', size={'ESB-14': '2', 'ESB-13': '3', 'ESB-3': '3', 'controls 22': '2', 'controls 72': '3'}.get(n, '3.5'), pts=[[SPLICE[3], row, z], [x, row, z], [x, row, CLOSET['box'][5]]], bend=round(1.5 + DZ * k, 4), bank=1))
UPRUNS = [dict(name=f'{n} up', size=s, pts=[[round(11.42 + .45 * (k % 5), 3), CLOSET['box'][4], round(2.46 + .38 * (k // 5), 3)], [round(11.42 + .45 * (k % 5), 3), 265.2, round(2.46 + .38 * (k // 5), 3)]], bank=1) for k, (n, s) in enumerate([(q['name'], q['size']) for q in FESB] + [('F-SPAR-1', '3.5'), ('F-SPAR-1 2nd set', '3.5'), ('F-SPAL-3', '3.5'), ('F-SPAL-3 2nd set', '3.5')])]   # (v2.19.13: the two control centres' feeders come down from substation SS-PA at El 294, E-A-72 rev 1: "2-3 1/2\" C." each)
MINE += [SPLICE, [SPLICE[3], 260.4, 12.6, X0 + DZ * 8 + .4, 261.36, 16.4], [X0 - .3, 260.4, 4.2, X0 + DZ * 8 + .3, 261.36, 16.4]]
JOBS += [dict(name='F-SPAR-1', a=[5.0, 251.33, -84.1667], da='y+', b=WAY, db='z+', r=.355, w=9, lo=250.5, pref=259.5, min=1.6, hw=2.5, gap=.05, size='2x3.5', guide=FE['F-SPAR-1']['p'][1:] + [[27.2, -40.6], [26, 10]]),
         dict(name='F-SPAR-1 b', a=WAY, da='x-', b=[12.4, 260.8, 4.2], db='z-', r=.355, w=9, lo=259.4, pref=261, min=1.6, hw=2, gap=.05, size='2x3.5', guide=[[12.4, 14.0]]),
         dict(name='F-SPAL-3', a=[34.3, 251.33, 76.18], da='y+', b=[11.6, 260.8, 4.2], db='z-', r=.355, w=9, lo=250.5, pref=261, min=1.6, hw=2, gap=.05, size='2x3.5', guide=FE['F-SPAL-3']['p'][1:]),
         dict(name='ERPCSL5A', a=[5.66, 248.6, 5.66], da='y+', b=[7.2, 257.0, 4.2], db='z-', r=.1875, w=3, lo=249, pref=257, min=1.2, hw=2, gap=.03, size='4', guide=[])]

# ---- what hangs on walls and casings: the nearest clear place on a face to where the sheet has it; [middle on the face, its way out]
def on_face(want, y, w, h, d, like, reach=4.0, down=True, prefer=None):
    best = None
    for t, b in B:
        if not re.search(like, t) or b[4] < y + h / 2 + .05 or b[1] > y - h / 2 - .05: continue
        for a in (0, 2):
            o = 2 - a
            if b[o + 3] - b[o] < w + .1 or b[a + 3] - b[a] > 1.6: continue
            for g in (1, -1):
                f = b[a + 3] if g > 0 else b[a]
                if abs(f - (want[0] if a == 0 else want[1])) > reach: continue
                n = int((b[o + 3] - b[o] - w) / .125) + 1
                for k in range(n + 1):
                    u = min(b[o] + w / 2 + k * .125, b[o + 3] - w / 2); c = [0, y, 0]; c[a] = f; c[o] = u; dist = math.hypot(c[0] - want[0], c[2] - want[1])
                    if dist > reach or best and dist >= best[0]: continue
                    r = [0] * 6; r[a], r[a + 3] = sorted((f + g * .004, f + g * d)); r[o], r[o + 3] = u - w / 2, u + w / 2; r[1], r[4] = y - h / 2, y + h / 2
                    front = list(r); front[a], front[a + 3] = sorted((f + g * d, f + g * 1.5))
                    if hits(*r) or hits(*front, None, .02): continue
                    foot = None
                    if down:   # its conduit down to what it stands over (from there in the slab)
                        q = [0, 0, 0]; q[a] = f + g * d / 2; q[o] = u; lo = 241.9; under = [bb[4] for tt, bb in CELL.get((int(q[0] // 4), int(q[2] // 4)), ()) if bb[0] < q[0] + .05 and bb[3] > q[0] - .05 and bb[2] < q[2] + .05 and bb[5] > q[2] - .05 and bb[4] <= y - h / 2]
                        if not under: continue
                        foot = round(max(under), 4)
                        if y - h / 2 - foot > 5: continue
                    out = [0, 0, 0]; out[a] = g; best = (dist, dict(at=[round(v, 4) for v in c], out=out, foot=foot), r)
    if best: MINE.append(best[2]); return best[1]
ROOMS, seen = [], {}
for c in EL['casing']:
    q = seen.setdefault(c['unit'], dict(unit=c['unit'], circuit=c['circuit'], receptacle='', lights=[], switch=None)); q['lights'] += c['lights']; q['switch'] = q['switch'] or c['switch']; q['receptacle'] = q['receptacle'] or c['receptacle']
for u, q in seen.items():
    own = 'VS-S5-9A' if u.startswith('VS-S5-9') else u; like = f'^mech:ahu:{own}:casing$'; C_ = [b for t, b in B if re.match(like, t)]; L_ = []
    for l in q['lights']:
        best = None
        for ix in range(-16, 17):
            for iz in range(-16, 17):
                x, z = l['at'][0] + ix * .125, l['at'][1] + iz * .125; cost = math.hypot(ix, iz)
                if best and cost >= best[0]: continue
                roof = [b[1] for b in C_ if b[0] < x - .3 and b[3] > x + .3 and b[2] < z - .3 and b[5] > z + .3 and b[4] - b[1] < .5 and b[1] > 246.5]
                if not roof: continue
                y = min(roof)
                if hits(x - .3, y - .75, z - .3, x + .3, y - .01, z + .3): continue
                best = (cost, [round(x, 3), round(y, 4), round(z, 3)])
        if best: L_.append(best[1]); x, y, z = best[1]; MINE.append([x - .3, y - .75, z - .3, x + .3, y - .01, z + .3])
        else: print('NO PLACE for a casing light', u, l['at'])
    want = q['switch'] or min(([(b[0] + b[3]) / 2, (b[2] + b[5]) / 2] for t, b in B if re.match(f'^mech:ahu:{own}:door', t)), key=lambda p: math.dist(p, q['lights'][0]['at']))
    s_ = on_face(want, 246.6, .36, .4, .18, like, 6.0) or on_face(want, 247.6, .36, .4, .18, like, 9.0)
    if not s_: print('NO PLACE for the switch of', u, want)
    ROOMS.append(dict(unit=u, circuit=q['circuit'], receptacle=q['receptacle'] or q['circuit'], lights=L_, switch=s_, sheet=q['switch'] is not None))
RECEPT = []
for q in EL['receptacles']:
    pit = 'pit' in q['n']; s_ = on_face(q['at'], 239.0 if pit else 243.5, .25, .4, .16, '^arch:|^fdn:|^str:', 4.0, down=False)
    if s_: RECEPT.append(dict(n=q['n'], circuit=q['circuit'], **s_))
    else: print('NO PLACE for the receptacle', q['n'])
SUMPS = []
for q in EL['sump']:
    s_ = on_face(q['starter'], 246.3, .6, .85, .42, '^arch:b6w|^fdn:wall|^arch:fdn:wall|^str:col', 3.0, down=False); q2 = dict(n=q['n'], circuit=q['circuit'], wall=s_, post=None, floats=[])
    if not s_:
        best = None
        for ix in range(-24, 25):
            for iz in range(-24, 25):
                x, z = q['starter'][0] + ix * .125, q['starter'][1] + iz * .125; d = math.hypot(ix, iz)
                if (not best or d < best[0]) and not hits(x - .32, 242.02, z - .3, x + .32, 247, z + .3): best = (d, [round(x, 3), 242.0, round(z, 3)])
        if best: q2['post'] = best[1]; x, _, z = best[1]; MINE.append([x - .32, 242, z - .3, x + .32, 247, z + .3])
        else: print('NO PLACE for the sump starter', q['n'])
    SUMPS.append(q2)

# ---- the temperature control panels' lighting (circuit 8 of each control centre's own panel): from the wireway's nearest point (the way ASSUMED)
for k, t in enumerate(TCP):
    if t['units'][0] == 'ACS-S5-S7': continue   # (from the panel on the column's other side: TIE)
    x, z = sum(t['x']) / 2, sum(t['z']) / 2; top = [x, 242 + .33 + 6.6, z]; near = None
    for f in range(0, 200):
        if z < 0: px = -70 + f * .6; pz = -76.6; 
        else: px = -81 + f * .85; pz = 77.6 if px < -1.5 else 87.5
        if px > (46 if z < 0 else 80) or -41 < px < -4 and z > 0 or -1.5 <= px < 9 and z > 0: continue
        if any(math.hypot(px - j['a'][0], pz - j['a'][2]) < 1.1 for j in JOBS): continue
        d = abs(px - x) + abs(pz - z)
        if near is None or d < near[0]: near = (d, px, pz)
    a, da = tap(near[1], near[2])(z - near[2])
    if abs(z + 76.6) < .5: a, da = [x, NW, z], 'y-'   # (right under the wireway)
    job('TCP %d' % (k + 1), a, da, top, '0.75', [], w=8, free=.6)

TIE = dict(name='TCP 12', size='0.75', pts=[[65.6, 248.93, -1.7], [65.6, 250.5, -1.7], [64.5, 250.5, -1.7], [64.5, 250.5, -6.96], [65.6, 250.5, -6.96], [65.6, 248.93, -6.96]])   # (v2.19.13: round column 708, ASSUMED)

# (which way each station's plate looks: away from its motor where one can stand there, else to where one can)
for s in STANDS:
    x, y, z = s['at']; q = SEES(x, z); away = [k for k, v in enumerate(((1, 0), (-1, 0), (0, 1), (0, -1))) if v == (-s['side'][0], -s['side'][2])]; k = away[0] if away and next(c for c, j in q if j == away[0]) <= q[0][0] + .1 else q[0][1]; s['face'] = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]][k]
if __name__ == '__main__':
    # (no conduit through the block round columns 1201-1206)
    print(len(STANDS), 'stands,', len(FILTERS), 'filters,', len(JOBS), 'conduits'); json.dump([list(b) for b in MINE] + [[x - 1.6, 242, 71.0, x + 1.6, 262.7, 74.3] for x in (-70, -50, -30, -10, 10, 30)], open(SITE + 'laid_p.json', 'w')); JOBS.sort(key=lambda j: -j['r']); json.dump(JOBS, open(SITE + 'jobs_p.json', 'w'))
    r = subprocess.run(['node', '--max-old-space-size=6000', 'tools/plans/route3d.mjs', SITE + 'jobs_p.json', SITE + 'out_p.json', SITE + 'laid_p.json'], capture_output=True, text=True); print(r.stdout[-9000:], r.stderr[-600:]); O = R(SITE + 'out_p.json')
    print('no way:', [k for k, v in O.items() if not v])
    RUNS = [dict(name=j['name'], size=j['size'], pts=O[j['name']]) for j in JOBS if O[j['name']]]
    RUNS += FESB + UPRUNS + [TIE]
    for k in ('rpc', 'lpc'): RUNS.append(dict(name=k.upper() + 'SL5A', size='2' if k == 'rpc' else '2.5', pts=[[round(sum(CLOSET[k]) / 2, 3), 248.6, 2.5], [round(sum(CLOSET[k]) / 2, 3), CLOSET['box'][1], 2.5]]))
    one, two = (next((q for q in RUNS if q['name'] == n), None) for n in ('F-SPAR-1', 'F-SPAR-1 b'))
    if one and two: one['pts'] += two['pts'][1:]; RUNS.remove(two)
    # (v2.19.5: clear of ACS-S5-5's duct to 1007, which came after it: its drop 4" south)
    for q in RUNS:
        if q['name'] == 'F-SPAL-3': q['pts'] = [[p[0], p[1], 42.1 if p[2] == 41.75 else p[2]] for p in q['pts']]
    for q in RUNS:
        if q['name'] in UNIT and UNIT[q['name']]['at'][1] < 240: q['pts'][-1][1] = round(UNIT[q['name']]['at'][1] + 5.45, 4)
    json.dump(dict(src='tools/plans/b6_power.py', mcc=MCC, tcp=TCP, ways=[{k: v for k, v in w.items() if k != 'boxes'} for w in WAYS], splice=SPLICE, stands=STANDS, filters=FILTERS, closet=CLOSET, rooms=ROOMS, receptacles=RECEPT, sumps=SUMPS, runs=RUNS), open('data/tower_a/b6_power.json', 'w', newline='\n'), indent=1)
