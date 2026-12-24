"""Tower A, the catwalks under Floor 7 (v2.12.5): the plan, off A-AB-271 rev 3 (framing) and A-AB-272 rev 2 (hanger supports); docs/readings/f7_8_catwalk.md.
Strings: x from the east line, z from the south line; model x = 103.583 - string (east +), z = 103.583 - string (north -)."""
IN = 1 / 12
def s_(f, i=0): return round(103.583 - f - i * IN, 4)
def P(t): return s_(*t) if isinstance(t, tuple) else s_(t)
def R(w, e, n, s): return dict(x0=P(w), x1=P(e), z0=P(n), z1=P(s))

CH = P((198, 2))                                          # the corners' chamfers: 198'-2" (8'-11" / 9'-0" on the east), 45 deg
GO = 9 / 3 ** .5                                          # the 60 deg. steps' going; their top tread, level with the walk, ends at 172'-9 1/4" / 34'-4 3/4" (A-A-30 rev 17), the walk one going before
STEPW, STEPE = (172, 9.25 + GO), (34, 4.75 - GO)
RUNS = [                                                  # name, rectangle, the way it runs
    ('north loop', R((203, 2), (4, 0), (203, 2), (201, 2)), 'x'), ('south loop', R((203, 2), (4, 0), (6, 0), (4, 0)), 'x'),
    ('west loop', R((203, 2), (201, 2), (203, 2), (4, 0)), 'z'), ('east loop', R((6, 0), (4, 0), (203, 2), (4, 0)), 'z'),
    ('north core walk', R((179, 6), (30, 6), (150, 7), (148, 7)), 'x'), ('south core walk', R((185, 0), (27, 8), (58, 7), (56, 7)), 'x'),
    ('west core walk', R((176, 8), (174, 8), (150, 7), (56, 7)), 'z'), ('east core walk', R((32, 6), (30, 6), (150, 7), (56, 7)), 'z'),
    ('west middle walk', R((201, 2), (174, 8), (101, 4), (99, 4)), 'x'), ('east middle walk', R((32, 6), (6, 0), (101, 4), (99, 4)), 'x'),
    ('north middle walk', R((107, 4), (105, 4), (201, 2), (148, 7)), 'z'), ('south middle walk', R((107, 4), (105, 4), (58, 7), (6, 0)), 'z'),
    ('subway bay by 602', R((153, 7.5), (148, 6.5), (159, 6), (157, 6)), 'x'),
    ('walk by 604', R((105, 4), (96, 4), (158, 1), (156, 1)), 'x'), ('walk by 606', R((58, 7.5), (54, 7.5), (159, 6), (157, 6)), 'x'),
    ('walk by 607', R((39, 6.5), (27, 8), (161, 6), (159, 6)), 'x'), ('end by 607', R((29, 8), (27, 8), (163, 9), (159, 6)), 'z'),
    ('walk by 902', R((153, 2.5), (148, 6.5), (49, 8), (47, 8)), 'x'), ('walk by 903', R((130, 11.5), (124, 7), (50, 0), (48, 0)), 'x'),
    ('walk by 906', R((62, 0), (55, 1.5), (51, 0), (49, 0)), 'x'), ('walk by 907', R((41, 4.5), (39, 6.5), (51, 0), (49, 0)), 'x'),
    ('west strip by 905', R((94, 9), (92, 8.5), (56, 7), (54, 8.5)), 'z'), ('east strip by 905', R((90, 3.5), (88, 2.5), (56, 7), (54, 8.5)), 'z'), ('south strip by 905', R((94, 9), (88, 2.5), (54, 8.5), (52, 8.5)), 'x'),
    ('west stub by 701', R((194, 8), (192, 8), (105, 7), (99, 4)), 'z'), ('west stub by 701, inner', R((185, 0), (183, 0), (105, 10), (99, 4)), 'z'),
    ('east stub by 708', R((14, 6), (12, 6), (105, 7), (99, 4)), 'z'), ('east stub by 708, inner', R((24, 2), (22, 2), (105, 10), (99, 4)), 'z'),
    ('east stub by 608', R((14, 0), (6, 0), (121, 3), (119, 3)), 'x'),
    ('west core platform by 601', R((179, 6), (174, 8), (135, 1.5), (130, 7.5)), 'x'), ('west core platform by 901', R((179, 6), (174, 8), (76, 2.5), (72, 2.5)), 'x'),
    ('east core platform by 608', R((32, 6), (27, 8), (135, 1.5), (130, 8.5)), 'x'), ('east core platform by 908', R((32, 6), (27, 7.75), (76, 2.5), (72, 1.5)), 'x'),
    ('west steps', R((176, 8), STEPW, (96, 2.5), (93, 2.5)), 'x'), ('east steps', R(STEPE, (30, 6), (96, 2.5), (93, 2.5)), 'x')]
W2 = lambda a, b: (a, (a[0] - 2, a[1]), b)
for a in ((179, 6), (164, 1.5), (148, 6.5), (132, 11.5), (117, 4.5), (91, 9.5), (76, 2.5), (60, 7.5), (45, .5), (29, 8)): RUNS.append((f"north stub at {a[0]}'-{a[1]:g}\"", R(a, (a[0] - 2, a[1]), (201, 2), (187, 5)), 'z'))
for a in ((194, 8), (179, 6), (164, 1.5), (148, 6.5), (132, 11.5), (117, 4.5), (91, 9.5), (76, 2.5), (60, 7.5), (45, .5), (29, 8), (14, 6)): RUNS.append((f"south stub at {a[0]}'-{a[1]:g}\"", R(a, (a[0] - 2, a[1]), (19, 2), (6, 0)), 'z'))
for a, e in (((179, 6), (163, 9)), ((169, 7.5), (163, 5)), ((148, 6.5), (163, 5)), ((132, 11.5), (163, 5)), ((126, 8.5), (155, 1)), ((117, 4.5), (163, 5)), ((86, 3.5), (162, 5)), ((76, 2.5), (163, 5)),
             ((60, 7.5), (163, 5)), ((45, 9.5), (159, 6)), ((39, 6.5), (163, 5))): RUNS.append((f"north core stub at {a[0]}'-{a[1]:g}\"", R(a, (a[0] - 2, a[1]), e, (148, 7)), 'z'))
for a, e in (((185, 0), (43, 5)), ((164, 1.5), (43, 9)), ((148, 6.5), (43, 9)), ((132, 11.5), (43, 9)), ((117, 4.5), (43, 9)), ((91, 9.5), (43, 9)), ((81, 6), (48, 8)), ((70, 8.5), (43, 9)),
             ((55, 1.5), (43, 9)), ((39, 6.5), (43, 9)), ((29, 8), (43, 9))): RUNS.append((f"south core stub at {a[0]}'-{a[1]:g}\"", R(a, (a[0] - 2, a[1]), (52, 8.5) if a == (91, 9.5) else (58, 7), e), 'z'))
PLAT = [('w', (164, 2), (159, 6)), ('w', (134, 9.5), (130, 8.5)), ('w', (76, 5.5), (71, 11.5)), ('w', (47, 8), (43, 0)),
        ('e', (192, 2), (187, 8)), ('e', (164, 1), (159, 7)), ('e', (134, 11.5), (130, 11.5)), ('e', (76, 5.5), (71, 11.5)), ('e', (47, 8), (43, 0))]       # the loops' platforms: grating to 198'-2" / 9'-0", the stringers on to the hangers at 196'-11" / 10'-3"
for sd, n, s in PLAT: RUNS.append((f"{'west' if sd == 'w' else 'east'} loop platform at {n[0]}'-{n[1]:g}\"", R((201, 2), (198, 2), n, s) if sd == 'w' else R((9, 0), (6, 0), n, s), 'x'))
HOLE = R((92, 8.5), (90, 3.5), (58, 7), (54, 8.5))                            # the crossed bay in the south core walk by 905: open up to the walk's north edge (v2.12.8, the user; A-AB-258A's plan of the walks steps round it), two angles across it
CROSS = [(P((58, 7)), 1), (P((57, 9.5)), -1)]                                 # the angles L 6 x 3 1/2 across the opening: their backs, the way the 3 1/2" leg lies
def trace(rects, holes=()):
    """the union of rectangles as closed rings [(x, z), ...], the walk always on the left hand: outer rings and the holes in them"""
    X = sorted({v for r in [*rects, *holes] for v in (r['x0'], r['x1'])}); Z = sorted({v for r in [*rects, *holes] for v in (r['z0'], r['z1'])})
    ins = lambda x, z: any(r['x0'] < x < r['x1'] and r['z0'] < z < r['z1'] for r in rects) and not any(r['x0'] < x < r['x1'] and r['z0'] < z < r['z1'] for r in holes)
    G = {(i, j) for i in range(len(X) - 1) for j in range(len(Z) - 1) if ins((X[i] + X[i + 1]) / 2, (Z[j] + Z[j + 1]) / 2)}
    E = {}
    for i, j in G:
        for (di, dj), p, q in (((0, -1), (i + 1, j), (i, j)), ((1, 0), (i + 1, j + 1), (i + 1, j)), ((0, 1), (i, j + 1), (i + 1, j + 1)), ((-1, 0), (i, j), (i, j + 1))):
            if (i + di, j + dj) not in G: E.setdefault(p, []).append(q)
    rings = []
    while E:
        p0 = next(iter(E)); ring = [p0]; p = p0; prev = None
        while True:
            qs = E[p]; q = qs[0] if len(qs) == 1 or prev is None else min(qs, key=lambda q: (q[0] - p[0]) * (p[0] - prev[0]) + (q[1] - p[1]) * (p[1] - prev[1]) if True else 0)
            qs.remove(q)
            if not qs: del E[p]
            prev, p = p, q
            if p == p0: break
            ring.append(p)
        n = len(ring); cor = [ring[k] for k in range(n) if (ring[k][0] - ring[k - 1][0]) * (ring[(k + 1) % n][1] - ring[k][1]) != (ring[k][1] - ring[k - 1][1]) * (ring[(k + 1) % n][0] - ring[k][0])]
        rings.append([(X[i], Z[j]) for i, j in cor])
    return rings
def chamfer(ring):
    out = []; c = abs(CH); ci = c - 2 * (2 ** .5 - 1)
    for k, (x, z) in enumerate(ring):
        for lim, cc in ((P((4, 0)), c), (P((6, 0)), ci)):
            if abs(abs(x) - lim) < .01 and abs(abs(z) - lim) < .01:
                px = ring[k - 1]; alongx = abs(px[1] - z) < 1e-6; pts = [(cc if x > 0 else -cc, z), (x, cc if z > 0 else -cc)]        # (v2.12.8: all four corners cut on both sides, rev 3)
                out += pts if alongx else pts[::-1]; break
        else: out.append((x, z))
    return out
RINGS = [chamfer(r) for r in trace([r for n, r, a in RUNS], [HOLE])]
# ---------------------------------------------------------------- the hangers' strings, by walk: what stands between the corners (the corners' own come from the outline)
NX = [(192, 8), (186, 0), (170, 10.5), (155, 3.5), (139, 6), (124, 1.5), (99, 7), (83, .5), (67, 8), (51, 10.5), (36, 3.5), (21, 2)]
WN = [(195, 11), (191, 11), (187, 11), (184, 7), (177, 11), (171, 3), (152, 10), (145, 11), (141, 3), (127, 11), (121, 3), (114, 7), (107, 10), (92, 7), (86, 1), (79, 3), (65, 11), (61, 3), (54, 4), (35, 11), (29, 3), (22, 7), (15, 11), (10, 8)]
EN = [(196, 11), (184, 7), (177, 11), (171, 3), (152, 10), (145, 11), (141, 3), (127, 11), (114, 7), (107, 10), (92, 7), (86, 1), (79, 3), (65, 11), (61, 3), (54, 4), (35, 11), (29, 3), (22, 7), (15, 11), (10, 8)]
CW = [(140, 2), (126, 10), (120, 2), (113, 11.5), (110, 10.5), (105, 10), (87, 0), (80, 4), (67, 0)]
ST = [  # lines (strings) the stations stand on, the axis, the strings
    ('x', [(203, 2), (201, 2)], NX + [(197, 11), (16, 11), (10, 3)], 'north loop'), ('x', [(6, 0), (4, 0)], NX + [(196, 11), (10, 3)], 'south loop'),
    ('z', [(203, 2), (201, 2)], WN, 'west loop'), ('z', [(6, 0), (4, 0)], EN, 'east loop'),
    ('x', [(150, 7), (148, 7)], [(162, 1.5), (153, 2.5), (139, 4.5), (100, 10), (94, 9.5), (67, 9.5), (54, 7.5), (41, 1.5)], 'north core walk'),
    ('x', [(58, 7), (56, 7)], [(169, 4), (153, 2.5), (139, 4.5), (124, 6), (100, 9), (62, 0), (49, 2), (41, 4.5)], 'south core walk'),
    ('z', [(176, 8), (174, 8)], CW, 'west core walk'), ('z', [(32, 6), (30, 6)], CW, 'east core walk'),
    ('z', [(107, 4), (105, 4)], [(194, 5), (187, 5), (181, 3), (173, 5), (163, 9)], 'north middle walk'), ('z', [(107, 4), (105, 4)], [(49, 8), (44, 4), (39, 3), (33, 9), (25, 9), (19, 5), (12, 9)], 'south middle walk')]
# the braced bays ("dashed line indicates plane of vertical bracing"), model feet: the line's axis, the lines (strings), the bays; and every stub in its bay next to the loop or to the core's walk
BRACE = [('x', [(203, 2), (201, 2)], [(-89.1, -82.4), (82.4, 87)]), ('x', [(6, 0), (4, 0)], [(-89.1, -82.4), (82.4, 89.1)]), ('z', [(203, 2), (201, 2), (6, 0), (4, 0)], [(-84.3, -81), (-42.3, -37.7), (11, 17.5), (37.7, 42.3), (81, 87.7)]), ('z', [(203, 2), (201, 2)], [(-17.7, -11)]), ('z', [(6, 0), (4, 0)], [(-15.7, -11)]),
         ('x', [(101, 4), (99, 4)], [(-89.1, -81.4), (81.4, 89.1)]), ('z', [(107, 4), (105, 4)], [(-90.8, -83.8), (77.8, 84.2), (90.8, 97.6)]),
         ('z', [(176, 8), (174, 8), (32, 6), (30, 6)], [(-23.3, -16.6), (31.4, 36.6)]), ('x', [(58, 7), (56, 7)], [(-65.8, -60.5), (2.8, 8.8), (41.6, 48.5)])]
NOBRACE = [(81, 6), (79, 6), (91, 9.5), (89, 9.5)]           # the south core stubs beside the crossed bay: no dashes (these four alone, v2.12.8: the loops' stubs on the same strings have them)
# v2.12.8, the user's "one last check over 271 for the faint dotted lines": every line of the walks measured for the second, broken line beside it (docs/readings/f7_8_catwalk.md).
# one line each: the axis, the line (string), the bays
BRACE1 = [('z', (179, 6), [(-53.33, -47)]), ('z', (185, 0), [(47, 53.33), (-2.25, 2.25)]), ('z', (27, 8), [(47, 53.33)]), ('z', (22, 2), [(-2.25, 2.25)]), ('z', (14, 6), [(-2, 2.25)]), ('z', (192, 8), [(-2, 2.25)]),
          ('z', (203, 2), [(-92.33, -88.33), (-88.33, -84.3), (-60.58, -55.9), (-31.2, -27.1), (27.1, 31.6), (55.9, 60.6), (87.7, 92.9)]),
          ('z', (4, 0), [(-88.6, -84.1), (-60.5, -56), (27.1, 31.6), (55.9, 60.6), (87.7, 92.9)]),
          ('z', (107, 4), [(-83.8, -77.7)]), ('z', (105, 4), [(-83.8, -77.7)]),
          ('x', (203, 2), [(35.9, 43)]), ('x', (201, 2), [(-43, -35.9), (-11.8, -3.75), (-1.75, 4), (35.9, 43)]), ('x', (6, 0), [(-43, -35.9), (-11.8, -3.75), (-1.75, 4), (35.9, 43)])]
UNBRACE = [('z', (4, 0), -84.1, -81)]                       # braced till v2.12.7, no dashes there
# the floor's small channels under the stringers, in the ties' place: (shape, ax, line, from, to), strings
CHAN = [('4CH5.4', 'x', (140, 2), (34, 0), (27, 8)), ('4CH5.4', 'x', (120, 2), (34, 0), (27, 8)), ('4CH5.4', 'x', (113, 11.5), (34, 0), (27, 8)),
        ('4CH5.4', 'z', (27, 8), (140, 2), (135, 1.5)), ('4CH5.4', 'z', (27, 8), (120, 2), (113, 11.5)),
        ('4CH5.4', 'x', (191, 11), (204, 6), (198, 2)), ('4CH5.4', 'x', (187, 11), (204, 6), (198, 2)), ('4CH5.4', 'z', (198, 2), (195, 11), (187, 11))]
# v2.12.8: the 6[8.2 and the 6[10.5: the sheet draws them across the walks from hanger to hanger, past the last ones, so they lie under the stringers and carry those that have no hanger of their own:
# (shape, ax, its back's line, from, to, the side its flanges are on, what it meets at its south end)
UNDER = [('6CH8.2', 'x', P((105, 10)), P((185, 0)) - .25, P((174, 8)) + .25, 1, None), ('6CH8.2', 'x', P((101, 4)), P((185, 0)) - .25, P((174, 8)) + .25, 1, None),
         ('6CH8.2', 'x', P((105, 10)), P((32, 6)) - .25, P((22, 2)) + .25, 1, None), ('6CH8.2', 'x', P((101, 4)), P((32, 6)) - .25, P((22, 2)) + .25, 1, None),
         ('6CH10.5', 'x', P((52, 8.5)), P((94, 9)) - .25, P((79, 6)) + .25, -1, None), ('6CH8.2', 'x', P((48, 8)), P((91, 9.5)) - .25, P((79, 6)) + .25, -1, None),
         ('6CH8.2', 'x', P((10, 8)), P((203, 2)) - .25, P((192, 8)) + .25, -1, None), ('6CH8.2', 'x', P((10, 8)), P((14, 6)) - .25, P((4, 0)) + .25, -1, None),
         ('6CH8.2', 'x', P((195, 11)), P((203, 2)) - .25, P((197, 11)) + .125, -1, None), ('6CH8.2', 'z', P((197, 11)), P((203, 2)) - .25, P((195, 11)), -1, 'x'),
         ('6CH8.2', 'x', P((196, 11)), P((10, 3)) - .21, P((4, 0)) + .25, -1, None), ('6CH8.2', 'z', P((10, 3)), P((203, 2)) - .25, P((196, 11)), -1, 'x')]
# hangers the sheet does not draw: the channels carry the walk there
# (v2.14.4, the user: "missing bracing / hangers / railings at east and west cross-walk and inner projection": the inner stubs' corners at 183'-0" / 24'-2", where the sheet's
#  crossed bay hides the ticks, have their hangers as the typical details have them at every inside and outside corner; opposite the mouth, at 99'-4", none)
NOHANG = [(P(x), P((99, 4))) for x in ((183, 0), (24, 2))] + [(P((91, 9.5)), P((52, 8.5))), (P((89, 9.5)), P((52, 8.5))), (P((88, 2.5)), P((52, 8.5))), (P((90, 3.5)), P((58, 7)))]
NOSTR = [(P(x), P((50, 3))) for x in ((91, 9.5), (89, 9.5), (81, 6), (79, 6))]
HANG1 = [('z', (91, 9.5), (48, 8)), ('z', (89, 9.5), (48, 8)), ('z', (81, 6), (52, 8.5)), ('z', (79, 6), (52, 8.5)), ('z', (90, 3.5), (57, 9.5))]        # and those it draws there: axis, line, string
HANGC = [('x', P((195, 11)), -94.56, 1, 1), ('z', P((197, 11)), -96.5, 1, 1), ('x', P((196, 11)), 93.42, 1, 1)]                         # on the channels of the north corners themselves: axis, the channel's back, where, the way the flat leg lies, outward
if __name__ == '__main__':
    print(len(RUNS), 'runs,', len(RINGS), 'rings,', sum(map(len, RINGS)), 'corners; edges', round(sum(((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** .5 for r in RINGS for a, b in zip(r, r[1:] + r[:1]))), 'ft')
