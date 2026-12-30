"""v2.21.5: which of B3's lights is joined to which, off E-A-5 rev 1 (12-18-67), read line by line -> data/tower_a/b3_wires.json (src/building/b3_elec.ts draws it); how they run: wire_kit.py (ASSUMED: the sheet draws curves).
  python tools/plans/b3_wires.py <site.tsv>      (site_dump.ts ... 280 284.2)"""
import sys
import wire_kit as K
C = 103.583
def at(e, n): return (round(C - e, 3), round(C - n, 3))
def row(n, *es): return [(at(a, n), at(b, n)) for a, b in zip(es, es[1:])]
def col(e, *ns): return [(at(e, a), at(e, b)) for a, b in zip(ns, ns[1:])]
def to(*p): return [(at(*a), at(*b)) for a, b in zip(p, p[1:])]
# (LPC-2: the southmost row is joined to the next at E 115'-2", over WTC-546's two 10" lines, an inch and a half under the steel's concrete: laid by hand in more())
LINKS = {
 'LPC-5': row(199.8, 161.6, 145.8, 129.9, 113.8) + to((113.8, 199.8), (113.7, 183.8), (113.7, 167.8), (113.6, 151.7)) + row(183.8, 161.6, 145.7) + to((145.7, 183.8), (145.7, 167.8), (145.6, 151.7)) + row(167.8, 161.5, 145.7, 129.8, 113.7) + row(151.7, 161.5, 145.6)
        + row(119.4, 196, 180, 164, 148.4, 130.4, 114.2) + to((196, 119.4), (195.9, 103.4)) + to((148.4, 119.4), (157, 103.4), (148.5, 87.8)) + row(87.8, 196.2, 180, 164.1, 148.5, 130.3),
 'LPC-2': to((104, 71.7), (103.8, 55.7)) + to((163.3, 55.7), (147.5, 55.7), (131.5, 55.7), (110.8, 51.8), (103.8, 55.7)) + to((110.8, 51.8), (115.2, 39.8), (115.2, 23.8)) + to((163.2, 39.8), (131.3, 39.8), (115.2, 39.8)) + row(23.8, 163.2, 147.4, 131.4, 115.2, 103.6) + row(9.8, 163.1, 147.3, 131.4, 115.2, 103.6),
 'LPC-4': to((103.8, 55.7), (91.5, 55.7), (76, 55.7), (60.4, 55.7), (44.4, 55.7), (28.3, 55.7), (12.3, 55.7)) + to((44.4, 55.7), (44.2, 39.8)) + to((115.2, 39.8), (91.5, 39.8), (76, 39.8)) + row(39.8, 44.2, 28.2, 12.2) + to((12.2, 39.8), (12.1, 27.5))
        + to((103.6, 23.8), (91.5, 23.8), (76.1, 23.8), (60.2, 23.8), (44, 23.8), (28.3, 23.8)) + to((103.6, 9.8), (91.4, 9.8), (76.1, 9.8), (60.4, 9.8), (44.1, 9.8), (28.4, 9.8), (12.1, 9.8)),
 'LPC-3': row(194.2, 60.4, 44.2, 28.6) + col(60.4, 194.2, 182.9) + row(182.9, 91.6, 76, 60.4, 44.3) + col(91.6, 182.9, 167, 151.1) + to((91.6, 167), (60.4, 167), (44.1, 167), (28.3, 167), (12, 167)) + to((12.1, 181.2), (12, 167)) + row(151.1, 91.6, 76, 60.2, 44.2, 28.5, 12) + to((28.5, 151.1), (28.4, 135.1)),
 'LPC-6': to((22.2, 110.4), (28.3, 103.5)) + to((14.1, 103.5), (10.7, 119.2)) + to((75.9, 119.2), (76, 103.5), (76.3, 87.5)) + to((48.5, 102.7), (44.5, 87.5)) + row(103.5, 28.3, 14.1) + to((28.3, 103.5), (28.4, 87.5), (28.4, 71.5)) + to((91.6, 87.5), (76.3, 87.5), (44.5, 87.5), (28.4, 87.5), (12.4, 87.5)),
 'ERPC-1': to((129.8, 183.8), (129.6, 151.7)) + to((180, 103.4), (130.6, 103.4)) + to((147.1, 39.8), (103.6, 39.8)),
 'ERPC-3': to((76, 167), (28.4, 182.9), (12.3, 135.1)) + to((60.4, 87.5), (12.3, 71.5), (60.4, 39.8), (103.6, 39.8))}
PITS = [(C - 28.333, C - 122.906, C - 15.667, C - 114.26)] + [(C - e1, C - n1, C - e0, C - n0) for e0, e1, n0, n1 in (*((e0, e1, 96.96, 106.58) for e0, e1 in ((162.67, 170), (144.17, 151.42), (136.42, 143.67), (117.25, 124.58), (82.17, 89.5), (63.67, 70.92), (55.92, 63.17), (37.33, 44.67))),
        (107.67, 117.08, 107.5, 116.17), (89.67, 99.92, 71.38, 79.54), (107.25, 128, 127.6, 141.3), (107.25, 128, 65.9, 79.5), (79.3, 90.2, 65.9, 79.5), (107.25, 116.75, 97.08, 107))]      # (36, 41, 42, 47, 35, 30, 29, 24; 49; 48; 16 / 17; 6 / 7; 5; F.E. 50)
def find(D, what): return next(n for n, w in enumerate(D) if w['what'] == what)
SW = [("the storage's lights, northwest", (113.6, 151.7)), ("the storage's lights, northeast", (91.6, 151.1)), ("the storage's lights, west", (130.3, 87.8)), ("the storage's lights, east", (91.6, 87.5)), ("the storage's lights, south", (104, 71.7)), ("the A.C. fan room's light", (3.3, 107.9))]
PLENUM = ["the A.C. transfer plenum's lights, north", "the A.C. transfer plenum's lights, south, west part", "the northeast A.C. plenum's lights"]
def more(a):
    W, CEIL, node, V = a['W'], a['CEIL'], a['node'], a['V']; q = lambda n: a['at'](n, a['BOX'][0] + .002)
    for what in [s[0] for s in SW] + PLENUM: n = find(W, what); node(1000 + n, q(n)[0], q(n)[2])
    vt = {}
    for k, c in enumerate(CEIL):
        if c['kind'] == 'vt': vt[round(C - c['at'][0]), round(C - c['at'][2])] = k
    b, k0, k1 = a['BOX'][0], a['light'](*at(115.2, 23.8)), a['light'](*at(115.2, 9.8)); x = a['X'][k1]; y, hi, yb = 282.044, 282.225, 282.12
    a['lay']('LPC-2: over the two 10" lines to the southmost row', [(x, y, a['Z'][k0] + b), (x, y, 91.0), (x, hi, 91.181), (x, hi, 93.72), (x, yb, 93.9), (x, yb, a['Z'][k1] - b)])
    V_ = lambda e, n: 2000 + min(vt.items(), key=lambda t: abs(t[0][0] - e) + abs(t[0][1] - n))[1]
    for g in ([(195.9, 180), (196, 164), (195.9, 148.5), (196, 133.7)], [(178.2, 180), (178.2, 164), (178.3, 148.4)], [(195.9, 73), (195.9, 55), (195.8, 40), (196, 25.6)], [(176.6, 55), (176.7, 40), (176.7, 25.7)]):
        m = sum(CEIL[V_(*p) - 2000]['at'][0] for p in g) / len(g)
        for p in g: node(V_(*p), m, CEIL[V_(*p) - 2000]['at'][2], V)
    for k in vt.values():
        if 2000 + k not in a['X']: node(2000 + k, CEIL[k]['at'][0], CEIL[k]['at'][2], V)
    S = lambda what: 1000 + find(W, what); way = lambda name, *p: [(name, V_(*x), V_(*y), 'col' if abs(a['X'][V_(*x)] - a['X'][V_(*y)]) < 1e-6 else 'ell') for x, y in zip(p, p[1:])]
    M = [('LPC to switch', a['light'](*at(*l)), S(what), 'ell') for what, l in SW] + [('LPC-6', a['light'](*at(14.1, 103.5)), a['light'](*at(3.3, 107.9)), 'ell')]
    M += way('RPC-11', (196, 180), (196, 164), (196, 148.5), (196, 133.7)) + way('RPC-11', (196, 148.5), (178, 148.4), (178, 164), (178, 180), (171, 194.8)) + way('RPC-13', (171, 194.8), (173.8, 204.7), (193.8, 204.6), (204.2, 200.3)) + [('RPC-11, 13, switched', V_(196, 133.7), S(PLENUM[0]), 'ell')]
    M += way('RPC-7', (196, 73), (196, 55), (196, 40), (196, 25.6)) + way('RPC-7', (196, 55), (176.6, 55), (176.7, 40)) + way('RPC-9', (176.7, 40), (176.7, 25.7), (171.4, 12), (174, 2.9), (193.8, 2.7), (204.4, 6.4)) + [('RPC-7, 9, switched', V_(196, 73), S(PLENUM[1]), 'ell')]
    M += way('RPC-5', (3.9, 186.4), (13.7, 186.4), (14.1, 194.6), (6.8, 199.2)) + [('RPC-5, switched', V_(13.7, 186.4), S(PLENUM[2]), 'ell')]
    a['V_'] = V_; return M
def home(a):
    l = lambda e, n: a['light'](*at(e, n)); V_ = a['V_']
    return [('ERPC-1', l(129.8, 183.8), -3.35), ('ERPC-1', l(129.6, 151.7), -3.35), ('ERPC-1', l(130.6, 103.4), -14.4), ('ERPC-3', l(60.4, 87.5), 3.35), ('RPC-11, 13', V_(196, 133.7), C - 187.3), ('RPC-7, 9', V_(196, 73), C - 187.3)]
def down(a):
    W, BOX, wall, F = a['W'], a['BOX'], a['wall'], 1 / 12; SB, LB, OV = 2.3 / 12, 2.04 / 12, 281.32
    for what in [s[0] for s in SW] + PLENUM: n = find(W, what); q = a['at'](n, F); wall(f'down to the switch: {what}', [(q[0], BOX[1], q[2]), (q[0], q[1] + SB, q[2])], (f'box:{1000 + n}',))
    # the pits: from the switch by the door up, along the walls round the corner, down to the lampholder ("exposed": short dashes)
    for n, w in enumerate(W):
        if w['kind'] != 'lamp': continue
        s = find(W, 'the light of the pit' + w['what'].split('in the pit')[1]); p, q = a['at'](s, F), a['at'](n, F); y = q[1]
        x, z = (p[0], q[2]) if abs(W[s]['out'][0]) > .5 else (q[0], p[2])      # (the corner of the two walls)
        if w['what'].endswith('48'): wall(w['what'], [(p[0], p[1] + SB, p[2]), (p[0], OV, p[2]), (x, OV, z), (q[0], OV, q[2]), (q[0], y + LB, q[2])]); continue      # (over its door)
        wall(w['what'], [(p[0], p[1] + SB, p[2]), (p[0], y, p[2]), (x, y, z), (q[0] + LB * (0 if abs(q[0] - x) < 1e-6 else 1 if x > q[0] else -1), y, q[2] + LB * (0 if abs(q[2] - z) < 1e-6 else 1 if z > q[2] else -1))])
    # the closets: up the wall from the switch, under the slab to the lampholder
    for what, lamp in (("electric closet C's light", 'electric closet C'), ("the closet's light", 'the closet north of it'), ("the light of the closet by columns 133 - 136", 'the closet by columns 133 - 136')):
        q = a['at'](find(W, what), F); c = next(v for v in a['CEIL'] if v['what'] == f'the lampholder of {lamp}')['at']; y = c[1] - F
        under = {"the closet's light": (282.2, 5.1), 'the light of the closet by columns 133 - 136': (282.29, 10.86)}.get(what)      # (under the steel's concrete over the switch, then up beside it)
        if under: u, x = under; wall(what, [(q[0], q[1] + SB, q[2]), (q[0], u, q[2]), (x, u, q[2]), (x, y, q[2])] + ([(x, y, c[2])] if abs(q[2] - c[2]) > .1 else []) + [(c[0] - LB, y, c[2])])
        elif abs(W[find(W, what)]['out'][2]) > .5: wall(what, [(q[0], q[1] + SB, q[2]), (q[0], y, q[2]), (q[0], y, c[2]), (c[0] + LB * (1 if q[0] > c[0] else -1), y, c[2])] if abs(q[0] - c[0]) > LB + .3 else [(c[0], q[1] + SB, q[2]), (c[0], y, q[2]), (c[0], y, c[2] + LB * (1 if q[2] > c[2] else -1))])
        else: wall(what, [(q[0], q[1] + SB, q[2]), (q[0], y, q[2]), (q[0], y, c[2]), (c[0] + LB * (1 if q[0] > c[0] else -1), y, c[2])] if abs(q[2] - c[2]) > LB + .3 else [(q[0], q[1] + SB, c[2]), (q[0], y, c[2]), (c[0] + LB * (1 if q[0] > c[0] else -1), y, c[2])])
S = {s[0]: s[1] for s in SW}
import json, os
D = json.load(open(os.path.join(K.ROOT, 'data/tower_a/b3_elec.json'), encoding='utf-8'))['wall']
sys.exit(K.lay(dict(floor=274, elec='b3_elec.json', out='b3_wires.json', src='tools/plans/b3_wires.py (E-A-5 rev 1: which light is joined to which; the ways ASSUMED)', site=sys.argv[1], links=LINKS, skip=r'^arch:(paint|b3p|sign)|^elec:b3:', walls=r'^arch:b3w', roof=r'arch:b2|str:b2', shut=PITS,
    beside={find(D, w): at(*S[w]) for w in ("the storage's lights, northwest", "the storage's lights, northeast", "the storage's lights, east")}, own_x={**{at(e, n): -1.3 for e, n in ((104, 71.7), (103.8, 55.7), (103.6, 39.8), (103.6, 23.8))}, at(115.2, 23.8): -8.517, at(115.2, 9.8): -8.517}, own_z={**{at(e, 9.8): 94.2 for e in (147.3, 131.4, 115.2, 103.6)}, at(12.1, 181.2): -76.74, at(14.1, 103.5): .27, at(28.3, 103.5): .27},      # (west of the two 10" lines, room to go over them)
    hand={(at(163.1, 9.8), at(147.3, 9.8)): [[(0, 'b')]], (at(14.1, 103.5), at(3.3, 107.9)): [[(None, None)]], (at(180, 103.4), at(130.6, 103.4)): [[(0, C - n)] for n in (108.4, 108, 108.8, 109.2, 110.6, 111, 112, 113, 114)]}, more=more, home=home, down=down)) and 0)
