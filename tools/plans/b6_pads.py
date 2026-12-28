"""The mechanical rooms' concrete pads at B6, El 242 (v2.14.9, the user's item 20): Tower A off A-A-8 rev 6, Tower B off A-B-8 rev 6, traced on the sheets registered on their columns
(within about 3"); heights off the sections M-A-4 rev 4 and M-A-5 rev 5 (S5-1 ... S5-11).  -> data/tower_a/b6_pads.json, data/tower_b/b6_pads.json
usage: python tools/plans/b6_pads.py      Coordinates: ft from the tower's middle, x to the right and z down as the sheet lies (Tower B's sheet has its wall 100, the west one, on top)."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
C, F, S = 10, 4, 8            # inches over the floor: a casing, an open fan (its spring base over it), the angle iron frames of ACS-S5-2 / 3
#   name, outline, height, [the part under the open fan: axis, side, from]
A = [
    ('VS-S5-1', [(-90.62, -94.25), (-77.19, -94.25), (-74.5, -96.06), (-62.12, -96.06), (-62.12, -81.19), (-90.62, -81.19)], C),
    ('E-S5-7', [(-47.62, -100.94), (-41.62, -100.94), (-41.62, -94.0), (-47.62, -94.0)], F),
    ('VS-S5-2', [(-90.62, -70.88), (-70.75, -70.88), (-70.75, -62.81), (-90.62, -62.81)], C, (0, 1, -76.06)),
    ('ACS-S5-1', [(-90.62, -56.44), (-64.56, -56.44), (-64.56, -48.25), (-90.62, -48.25)], C, (0, 1, -69.56)),
    ('VS-S5-3', [(-57.0, -63.0), (-49.0, -63.0), (-49.0, -43.44), (-57.0, -43.44)], C, (1, -1, -58.19)),
    ('VS-S5-4', [(-44.5, -70.69), (-26.31, -70.69), (-26.31, -58.81), (-28.44, -56.0), (-28.44, -43.44), (-42.31, -43.44), (-42.31, -56.0), (-44.5, -58.81)], C),
    ('ACS-S5-2', [(-19.06, -62.12), (-11.06, -62.12), (-11.06, -43.44), (-19.06, -43.44)], S),
    ('VS-S5-5', [(4.62, -71.31), (20.56, -71.31), (20.56, -61.19), (19.69, -57.38), (19.69, -43.44), (5.69, -43.44), (5.69, -57.38), (4.62, -61.19)], C),
    ('ACR-S5-3', [(31.62, -72.94), (35.75, -72.94), (35.75, -68.88), (31.62, -68.88)], F),
    ('ACS-S5-3', [(27.88, -62.19), (38.06, -62.19), (38.06, -52.94), (37.12, -50.62), (37.12, -43.44), (29.0, -43.44), (29.0, -50.62), (27.88, -52.94)], S),
    ('E-S5-8', [(46.06, -101.19), (54.0, -101.19), (54.0, -92.19), (46.06, -92.19)], F),
    # (v2.19.13: after M-J-35 rev 1, M-J-36 S5-2, PATH's own contract, which A-A-8 did not have: the casing's, and the fan's by itself)
    ('VS-S5-S11', [(45.1, -69.6), (64.38, -69.6), (64.38, -43.44), (45.1, -43.44)], C), ('VS-S5-S11 fan', [(44.7, -84.35), (61.5, -84.35), (61.5, -75.05), (44.7, -75.05)], C),
    ('VS-S5-6', [(68.88, -67.19), (86.88, -67.19), (86.88, -43.44), (68.88, -43.44)], C, (1, -1, -60.69)),
    # (v2.19.2, the user's 64b, 63b: -11 as M-A-2 rev 4 draws it, 3 1/2 ft from -10; -10 7" east: 1" between it and column 1001's concrete base)
    ('VS-S5-11', [(-98.85, 41.0), (-90.52, 41.0), (-90.52, 52.76), (-89.31, 52.76), (-89.31, 62.26), (-99.33, 62.26), (-99.33, 52.76), (-98.85, 52.76)], C),
    ('VS-S5-10', [(-86.25, 41.0), (-67.88, 41.0), (-67.88, 54.62), (-67.0, 58.1), (-67.0, 69.5), (-87.13, 69.5), (-87.13, 58.1), (-86.25, 54.62)], C),
    # (v2.15.5, the user: its south edge in line with the south faces of 1202 - 1205's block, N 30'-1 5/8"; its ends with the masonry openings' over it, E 162'-5" and 90'-10": strings, not traced)
    ('VS-S5-9A-C', [(-58.833, 43), (12.75, 43), (12.75, 73.448), (-58.833, 73.448)], C),
    ('ACS-S5-5', [(27.69, 43.0), (39.56, 43.0), (39.56, 67.81), (27.69, 67.81)], C, (1, 1, 63.25)),
    ('VS-S5-8', [(47.0, 43.0), (64.31, 43.0), (64.31, 71.44), (47.0, 71.44)], C),
    ('VS-S5-7', [(70.62, 40.0), (78.75, 40.0), (78.75, 59.75), (70.62, 59.75)], C, (1, 1, 54.69)),
    ('ACS-S5-S6', [(43.5, -10.69), (61.25, -10.69), (61.25, 16.94), (43.5, 16.94)], C, (1, -1, -6.94)),
    ('ACS-S5-S7', [(72.05, -27.25), (82.31, -27.25), (82.31, 3.81), (72.05, 3.81)], C),   # (v2.19.2: M-J-35 rev 1 has its casing as wide at the fan as at the filters)
    ('ACR-S5-S6', [(89.88, -8.69), (101.88, -8.69), (101.88, 8.19), (89.88, 8.19)], C),
    ('ACR-S5-S7', [(93.5, 11.81), (101.38, 11.81), (101.38, 17.94), (93.5, 17.94)], F),
]
B = [
    ('VS-S5-1', [(-55.69, -91.5), (-27.56, -91.5), (-27.56, -74.38), (-35.75, -74.38), (-38.62, -75.5), (-55.69, -75.5)], C),
    ('ACR-S5-S6', [(-53.69, -65.0), (-48.5, -65.0), (-48.5, -60.94), (-53.69, -60.94)], F),
    ('ACR-S5-1', [(-30.0, -67.88), (-23.81, -67.88), (-23.81, -63.06), (-30.0, -63.06)], F),
    ('VS-S5-2', [(-18.81, -77.12), (-10.81, -77.12), (-10.81, -59.19), (-18.81, -59.19)], C),
    ('ACS-S5-1', [(-1.12, -85.44), (8.75, -85.44), (8.75, -54.19), (-1.12, -54.19)], C),
    ('ACS-S5-2', [(19.69, -75.62), (27.56, -75.62), (27.56, -54.19), (19.69, -54.19)], C),
    ('ACS-S5-3', [(32.62, -75.62), (38.69, -75.62), (38.69, -64.06), (39.62, -61.12), (39.62, -54.19), (31.69, -54.19), (31.69, -61.12), (32.62, -64.06)], C),
    ('ACS-S5-4', [(50.69, -78.06), (56.75, -78.06), (56.75, -64.06), (57.75, -61.12), (57.75, -54.19), (49.69, -54.19), (49.69, -61.12), (50.69, -64.06)], C),
    ('ACR-S5-2', [(81.81, -96.12), (87.62, -96.12), (87.62, -91.0), (81.81, -91.0)], F),
    ('ACR-S5-4', [(86.88, -86.0), (93.06, -86.0), (93.06, -80.0), (86.88, -80.0)], F),
    ('VS-S5-6', [(-98.69, -39.06), (-90.38, -39.06), (-90.38, -25.06), (-98.69, -25.06)], C),
    ('ACS-S5-S7', [(-82.5, -39.06), (-72.56, -39.06), (-72.56, -17.12), (-82.5, -17.12)], C),
    ('VS-S5-5', [(-62.19, -37.38), (-49.06, -37.38), (-49.06, -31.06), (-50.0, -27.0), (-50.0, -18.94), (-61.25, -18.94), (-61.25, -27.0), (-62.19, -31.06)], C),
    ('VS-S5-S4', [(-44.44, -37.38), (-38.38, -37.38), (-38.38, -20.62), (-44.44, -20.62)], C, (1, 1, -24.0)),
    ('ACS-S5-S6', [(-32.5, -37.38), (-26.31, -37.38), (-26.31, -10.44), (-32.5, -10.44)], C, (1, 1, -13.62)),
    ('ACS-S5-5', [(-18.56, -37.38), (-10.5, -37.38), (-10.5, -31.38), (-10.06, -31.38), (-10.06, -18.25), (-19.0, -18.25), (-19.0, -31.38), (-18.56, -31.38)], C),
    ('E-S5-2', [(-87.12, -7.38), (-81.0, -7.38), (-81.0, -3.12), (-87.12, -3.12)], F),
    ('VS-S5-3', [(10.38, -42.38), (17.56, -42.38), (17.56, -29.5), (10.38, -29.5)], C),
    ('ACR-S5-3', [(25.81, -37.19), (30.19, -37.19), (30.19, -33.62), (25.81, -33.62)], F),
]
def strips(p, ax):
    """a simple outline in strips between its corners' coordinates along ax"""
    v = sorted({q[ax] for q in p}); out = []
    for a, b in zip(v, v[1:]):
        if b - a < 1e-6: continue
        def cut(t, m):         # the outline's crossings at t, just inside the strip (m = its middle)
            r = []
            for q, s in zip(p, p[1:] + p[:1]):
                lo, hi = sorted((q[ax], s[ax]))
                if lo < m < hi: r.append(q[1 - ax] + (s[1 - ax] - q[1 - ax]) * (t - q[ax]) / (s[ax] - q[ax]))
            return sorted(r)
        m = (a + b) / 2; c0, c1 = cut(a, m), cut(b, m)
        for i in range(0, len(c0), 2):
            s = [(a, c0[i]), (a, c0[i + 1]), (b, c1[i + 1]), (b, c1[i])]; out.append([(x, z) if ax == 0 else (z, x) for x, z in s])
    return out
def half(p, ax, sd, v):
    out = []
    for q, s in zip(p, p[1:] + p[:1]):
        a, b = (q[ax] - v) * sd, (s[ax] - v) * sd
        if a >= 0: out.append(q)
        if a * b < 0: t = a / (a - b); out.append(tuple(q[i] + (s[i] - q[i]) * t for i in (0, 1)))
    return out
def write(t, rows, sheet):
    out = []
    for name, p, h, *fan in rows:
        parts = [(p, h)] if not fan else [(half(p, fan[0][0], -fan[0][1], fan[0][2]), h), (half(p, fan[0][0], fan[0][1], fan[0][2]), F)]
        for q, k in parts:
            for s in min((strips(q, 0), strips(q, 1)), key=len):
                s = [v for i, v in enumerate(s) if max(abs(v[0] - s[i - 1][0]), abs(v[1] - s[i - 1][1])) > 1e-3]
                out.append(dict(name=name, pts=[[round(v[0], 3), round(v[1], 3)] for v in s], h=k))
    # v2.15.1 (the user: "check that the pads aren't covering the trenches"): no pad on a condensate trench or its cover's edge angle (2" in the floor)
    FD = json.load(open(os.path.join(ROOT, f'data/tower_{t}/foundations.json'), encoding='utf-8'))
    for r in FD.get('trenches') or []:
        h, e = FD['trench']['inner_w'] / 2, 2 / 12; w = (r['w'] / 2 if 'w' in r else h)
        for a, b in zip(r['path'], r['path'][1:]):
            lo, hi = [], []
            for k in (0, 1):
                d = (w if a[k] == b[k] else h) + e; lo.append(min(a[k], b[k]) - d); hi.append(max(a[k], b[k]) + d)
            for p in out:
                q = p['pts']
                for k in (0, 1): q = half(q, k, 1, lo[k]) and half(half(q, k, 1, lo[k]), k, -1, hi[k])
                if len(q) > 2 and abs(sum(q[i - 1][0] * q[i][1] - q[i][0] * q[i - 1][1] for i in range(len(q)))) / 2 > 1e-4: raise SystemExit(f"Tower {t.upper()}: the pad {p['name']} lies on a trench ({r['src']})")
    f = os.path.join(ROOT, f'data/tower_{t}/b6_pads.json')
    with open(f, 'w', encoding='utf-8', newline='\n') as o: json.dump(dict(sheet=sheet, floor=242.0, pads=out), o, indent=0)
    print(t, len(rows), 'pads in', len(out), 'pieces')
# v2.19.2 (the user's item 27): a pad against the plenum's wall is cast against it: its edge on the wall's face (-90 8", 42'-11 1/2" ...), where the tracing stopped short of it by up to 6"
WALLS = {0: {-90.62: -90.667}, 1: {-43.44: -42.959, 43.0: 42.958, 43: 42.958, 41.0: 40.84, 40.0: 39.9997, 16.94: 17.083, -27.25: -26.917}}
A = [(n, [(WALLS[0].get(x, x), WALLS[1].get(z, z)) for x, z in p], *r) for n, p, *r in A]
write('a', A, 'A-A-8 rev 6 "conc. pad"; M-A-4 rev 4, M-A-5 rev 5'); write('b', B, 'A-B-8 rev 6 "conc. pad"; heights as Tower A\'s sections (M-A-4, M-A-5)')
