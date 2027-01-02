"""v2.21.4: B3's plumbing -> data/tower_a/b3_plumb.json (rows as b6_pipes.json's, built with them by src/building/b6_pipes.ts) and the toilets' fixtures (src/building/b3_toilets.ts): python tools/plans/b3_plumb.py (after b4_pipes.py)
P-A-6 rev 7 (10-16-67 to 1-9-74), laid on the tower's columns (1.3" at the median): the four wet columns, the 4" cold water main by 504, 4" and 2 1/2" by 1109 and the janitor's closet's lines "up & dn"; the drains of B2's rooms hung under its
slab, revisions 4, 5 and 7 (what revision 6 of 5-1-73 marks "HOLD", a 4" soil at SL-1 and an ejector by 351, is not built); its places as drawn, a few inches moved where something stands.  "Run below existing duct", "above duct", "drop tight to wall &
run under elev. pit"; heights else and the pitch (1/16" to the foot) ASSUMED.  The toilets east of Stairway B (REOA 2002): on no plumbing sheet: every line of theirs ASSUMED."""
import json, math, os
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'tower_a')); OUT = []; C = 103.583; FROM, UP, IN = 275.2, 285.2, 1 / 12; PITCH = 1 / 192
HVAC = ('CHWS-L', 'CHWR-L', 'CHWS-H', 'CHWR-H', 'LPS', 'LPR', 'HPS', 'HPR', 'ACWS', 'ACWR')
def pipe(name, sys, size, pts, ins=0, valves=(), src='', **k):
    """points: E, N, El (None: as before)"""
    P = []; last = [None] * 3
    for e, n, el in pts: last = [last[0] if e is None else C - e, last[1] if el is None else float(el), last[2] if n is None else C - n]; P.append([round(v, 5) for v in last])
    assert not any(max(abs(u - v) for u, v in zip(a, b)) < 1e-4 for a, b in zip(P, P[1:])), name
    OUT.append(dict(name=name, sys=sys, size=size, ins=ins, pts=P, valves=[dict(v) for v in valves], red=[], src=src, **k)); return P
gate = lambda leg, at, up, id, label, open=True, high=None: dict(leg=leg, at=at, up=up, id=id, label=label, open=open, **({'high': high} if high else {}))
E_, W_, N_, S_ = [1, 0, 0], [-1, 0, 0], [0, 0, -1], [0, 0, 1]; A6 = 'P-A-6 rev 7'
# ---- every riser of B4's on up
MOVED = {'4" fire standpipe SL-1, B4': 270.25, '4" fire standpipe SL-2, B4': 270.25}; n = 0
for q in json.load(open(f'{ROOT}/b4_pipes.json'))['pipes']:
    if q['sys'] in HVAC or q['sys'] == 'FSP': continue
    CLOSE = "janitor's closet" in q['name'] or 'by column 903' in q['name']   # (no room for blind flanges side by side)
    for p in (q['pts'][0], q['pts'][-1]):
        if p[1] < 273.8: continue
        n += 1; pipe(q['name'].replace(', B4', '').replace(', up by', ' by') + ', B3', q['sys'], q['size'], [(C - p[0], C - p[2], p[1]), (None, None, 283.9 if CLOSE else UP)], ins=q['ins'], src=A6 + ': "up & dn"', **({} if CLOSE else dict(end='blind')))
# the standpipes: over the hose cabinets' tees (hose_station.ts) and Stair J-4's station
for nm, e, m, a in (('SL-1', 107.9, 126.27, 280.25), ('SL-2', C - 5.25, C - 22.67, 280.25), ('SL-3', C - 72.05, C + 94.5, 283.4167)): pipe(f'4" fire standpipe {nm}, B3', 'FSP', 4, [(e, m, a), (None, None, 284.0 if nm == 'SL-3' else UP)], src=A6 + ': "4" F.S.P. up & dn."', end='blind')      # (SL-3: into the floor plate of B2's station)
# ---- the drains under B2's slab
CH2, CHS, FDR, CO = 284.85, round(284 + 5.625 / 12, 4), 283.86, 283.93      # (v2.22.4: up into a chase of B2's rooms, onto its line there, v2.22.12: the closets' soils 5 1/2" over the floor (CHS); up to a floor drain; to a plugged outlet flush in B2's floor, the sheet's "P.O." and "C.O.", where the tenants' room it is for is not built)
def drain(name, size, P, el, sys='S', up=True, rise=None, top=UP, **k):
    """from its low end, on a line or a stack (E, N; El there), rising at the pitch to its far end and up through the slab; rise: (point, El) from there on that high"""
    q, e = [(P[0][0], P[0][1], el)], el
    for i, (a, b) in enumerate(zip(P, P[1:])): e += math.dist(a, b) * PITCH; q.append((*b, e))
    if up: q.append((None, None, top))
    return pipe(name, sys, size, q, src=k.pop('src', A6), **k)
def on(P, e, m):
    """the height of a line's axis over a place"""
    x, z = C - e, C - m; best = (9, 0)
    for a, b in zip(P, P[1:]):
        L = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2
        if L < 1e-6: continue
        t = max(0, min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[2]) * (b[2] - a[2])) / L)); d = math.hypot(a[0] + t * (b[0] - a[0]) - x, a[2] + t * (b[2] - a[2]) - z); best = min(best, (d, a[1] + t * (b[1] - a[1])))
    assert best[0] < .01, (e, m, best); return best[1]
# SL-3: south along the plenum's wall; east; the rest off those
E3, N3 = C + 63.8, C - 40.9; R5 = A6 + ' (rev 5, 4-21-72)'; R7 = A6 + ' (rev 7, 1-9-74: "4" new soil connect to 4" exist. C.O.")'
M = drain('4" soil to SL-3, from the south', 4, [(E3, N3), (E3, 30.018), (166.7, 29.335)], 280.38, 'W', top=285.7, end='plug'); L1 = drain('4" soil to SL-3, from the east', 4, [(E3, 54.0), (165.78, 55.6), (112.2, 55.6)], on(M, E3, 54.0), up=False, end='blind')
drain('4" soil by column 1001', 4, [(E3, 52.0), (169.74, 52.0)], on(M, E3, 52.0), top=CHS, r=.85); F = 'P-A-6 rev 7: "frost proof, insulated"'
drain('2" waste by column 421', 2, [(E3, 58.2), (201.1, 58.2), (202.4, 59.5), (202.4, 72.5), (204.4, 72.5)], on(M, E3, 58.2), 'W', ins=1, src=F, top=CO)
drain('3" waste by column 1002', 3, [(162.0, 55.6), (159.6, 53.2)], on(L1, 162.0, 55.6), 'W', src=R5, top=FDR)
y = on(L1, 149.6, 55.6); pipe('4" soil, over the duct by column 1002', 'S', 4, [(149.6, 55.6, y), (148.9, 54.9, y + .005), (None, 53.1, y + .018), (None, None, 282.76), (152.8, None, 282.78), (None, None, 284.0), (153.055, None, CHS)], src=A6 + ': "4" soil above duct", "el. +7\'-7" bot. duct"', end='blind', close=True)
drain('2" waste by column 1002', 2, [(140.75, 55.6), (140.055, 54.905), (140.055, 52.6)], on(L1, 140.75, 55.6), 'W', top=CH2); drain('4" soil by column 1004', 4, [(113.95, 55.6), (111.95, 53.6)], on(L1, 113.95, 55.6), src=R7, top=CO)
L2 = drain('4" waste by column 1003, from the south', 4, [(127.25, 55.6), (126.25, 54.6), (126.25, 51.4)], on(L1, 127.25, 55.6), 'W', up=False); b = L2[-1][1] + .25 * PITCH
L3 = drain('3" waste by column 1003, from the south', 3, [(126.25, 51.15), (126.25, 38.25), (125.0, 37.0)], b, 'W', top=FDR, joins='4" waste by column 1003, from the south')
L4 = drain('3" waste by column 1004', 3, [(126.25, 50.5), (125.25, 49.5), (111.2, 49.5)], on(L3, 126.25, 50.5), 'W', src=R7, top=CO); drain('4" waste by column 1003', 3, [(126.25, 48.85), (124.9, 47.5)], on(L3, 126.25, 48.85), 'W', top=FDR, src=A6 + ': "4" W. up" (3" here: the line it joins)')
drain('2" vent by column 1203', 2, [(126.25, 39.35), (127.1, 40.2), (127.1, 41.0)], on(L3, 126.25, 39.35), 'V', top=CO)
y = on(L4, 112.4, 49.5); pipe('1 1/2" vent by column 1004', 'V', 1.5, [(112.4, 49.5, y), (None, None, y + .5), (None, 48.4, None), (None, None, CO)], src=R7 + ': "1 1/2" V. up"', end='blind')
# SL-4: through the closed space under the elevators' pits, under their beams and, "run below exist. duct", under the 32 x 10; down the storage's wall beside the beam's casing
q = 277.3 + 41.4 * PITCH; pipe('4" soil to SL-4', 'S', 4, [(C - 63.9, C - 41.6, 277.3), (40.28, C - 41.6 + 40.28 - C + 63.9, 277.305), (None, 74.1, 277.365), (41.28, 75.1, 277.373), (66.2, None, 277.503), (67.2, 76.1, 277.51), (None, 80.675, q + .02), (None, None, CHS)], src=A6 + ': "run below exist. duct"', end='blind', close=True)
# SL-2: from the south ("drop tight to wall & run under elev. pit": under the pits' beams), from the north to two floor drains of B2, their vents over it
X2 = 39.77; pipe('4" soil to SL-2, from the south', 'S', 4, [(C - 64.17, C + 41.6, 278.3), (X2, C + 41.6 - X2 + C - 64.17, 278.303), (None, 126.42, 278.4), (None, None, 280.3), (None, 121.0, 280.33), (38.79, 120.0, 280.337), (33.65, None, 280.36), (None, None, CHS)], src=A6 + ': "drop tight to wall & run under elev. pit"', end='blind')
pipe('2 1/2" waste by column 607', 'W', 2.5, [(X2, 123.4, 280.3175), (None, None, 281.38), (45.95, None, 281.4), (None, None, CH2)], src=A6 + ' ("run below existing duct")', end='blind', r=.8)
D = drain('3" waste to SL-2, from the north', 3, [(C - 64.17, C + 41.6), (C - 64.17, 188.2), (37.2, 190.4), (37.2, 191.6)], 280.38, 'W', src=A6 + ': "3" up to F.D."', top=FDR); D2 = drain('3" waste to SL-2, the second floor drain', 3, [(C - 64.17, 178.6), (37.2, 180.8), (37.2, 182.2)], on(D, C - 64.17, 178.6), 'W', src=A6 + ': "3" up to F.D."', top=FDR)
for k, P, e, m in ((1, D, 42.5, 191.0), (2, D2, 41.4, 181.4)): y = on(P, 37.2, m); pipe(f'1 1/2" vent of floor drain {k}', 'V', 1.5, [(37.2, m, y), (None, None, y + .5), (e, None, None), (None, 177.25, None), (None, None, UP)], src=A6 + ': "(2) 1 1/2" V. up"', end='blind')
# ---- the janitor's closet: the drop to the faucet, the basin's waste (as B4's)
J = A6 + ' (its details, P-A-17, not at hand: ASSUMED)'; FZ = C - 20.77
pipe('1" cold water, the mop basin of B3', 'CW', 1, [(C + 24.4133, C - 21.68, 277), (None, FZ, None)], src=J, r=1); pipe('1" hot water, the mop basin of B3', 'HW', 1, [(C + 24.8, C - 21.8, 276.74), (None, 82.12, None), (C + 23.7467, None, None), (None, None, 277), (None, FZ, None)], src=J, r=1)
pipe('3" waste of the mop basin, B3', 'W', 3, [(C + 24.083, C - 19.208, 274.07), (None, None, 272.36), (127.765, 83.4, None), (None, None, 272.96), (None, C - 22.7 + .318, None), (C + 24.5, C - 22.7, None)], src=J, r=1)
# ---- the toilets.  Floor-mounted closets (column 607 stands right behind the women's first), their 4" down through the slab and over B4's duct (N 124' - 126'-10") or beside it to one line under it, east and north to SL-2's stack;
# the basins' waste down the chase between the rooms, the urinals' along the wall's other side (B3's beam lies under that wall); the water from the two lines by 1109, into the chases (what lies in them, closed, is not built)
T = 'the toilets of B3 (REOA 2002): on no plumbing sheet: ASSUMED'; WW, MW = (57.83, 54.33), (125.45, 122.55, 119.95); LW, LM, UR = (118.92, 116 + 7 / 12), (117.25, 114.92, 112.5), (117.08, 114.83, 112.58)
FL, OV, NC, EM, EB, EN = 274.0, 272.64, 123.3, 49 + 8 / 12, 48.55, 40.06; NS = C + 41.6 - (EN - C + 64.17); Y = lambda e, n: 270.58 + (abs(e - EN) + NS - n) * PITCH      # (the line's fall to the stack)
pipe("4\" soil of B3's toilets, to SL-2", 'S', 4, [(WW[0], 126.125, FL), (None, None, OV), (None, NC, OV - .02), (None, None, Y(WW[0], NC)), (EN, None, Y(EN, NC)), (None, NS, Y(EN, NS)), (C - 64.17, C + 41.6, Y(EN, NS) - .005)], src=T, r=1.2)   # (its bends clear of Freight Elevator 5's machine room)
pipe("4\" soil, the women's second closet", 'S', 4, [(WW[1], 126.125, FL), (None, None, OV), (None, NC, OV - .02), (None, None, Y(WW[1], NC))], src=T)
pipe("4\" soil, the men's first closet", 'S', 4, [(EM, MW[0], FL), (None, None, OV), (None, NC, OV - .02), (None, None, Y(EM, NC))], src=T)
B = pipe("4\" soil, the men's third closet", 'S', 4, [(EM, MW[2], FL), (None, None, Y(EB, NC) + (NC - MW[2] + EM - EB) * PITCH), (EB, None, Y(EB, NC) + (NC - MW[2]) * PITCH), (None, NC, Y(EB, NC))], src=T); pipe("4\" soil, the men's second closet", 'S', 4, [(EM, MW[1], FL), (None, None, on(B[2:], EB, MW[1]) + .006), (EB, None, on(B[2:], EB, MW[1]))], src=T)
CH = 50.17; V = pipe("2\" waste of B3's basins", 'W', 2, [(CH, 112.3, 275.36), (None, 117.6, 275.33), (None, None, Y(CH, NC) + (NC - 117.6) * PITCH), (None, NC, Y(CH, NC))], src=T, begin='blind')
pipe("2\" vent of B3's basins", 'V', 2, [(CH, 113.6, on(V[:2], CH, 113.6)), (None, None, 282.75), (None, 115.42, None)], src=T, r=1.0)
SW = 37.63; U = pipe("2\" waste of B3's urinals", 'W', 2, [(SW, 112.1, 275.12), (None, 121.0, 275.07), (39.2, None, 275.065), (None, None, 270.86), (None, 125.0, 270.835), (EN, 125.86, Y(EN, 125.86))], src=T, begin='blind', r=1)
for i, m in enumerate(UR): pipe(f'2" waste, urinal {i + 1}', 'W', 2, [(38 + 5 / 12, m, on(U[:2], SW, m)), (SW, None, None)], src=T)
Q = pipe("2\" cold water to B3's toilets", 'CW', 2, [(C - 88.75, C + 74.05, 280.8), (30.5, None, None), (None, 119.4, None), (36.9, None, None), (None, None, 281.42), (51.9, None, 281.44), (None, 121.6, None), (None, None, 276.2)], ins=1, src=T, end='blind', valves=[gate(0, 8.0, [0, 1, 0], 'CW-B3-WC', "cold water to B3's toilets")])
pipe("1\" hot water to B3's toilets", 'HW', 1, [(C - 91.35, C + 74.05, 280.45), (None, 177.193, None), (30.95, None, None), (None, 118.95, None), (37.2, None, None), (None, None, 281.45), (C - 53.74, None, None), (None, 117.783, None), (None, None, 276.6), (None, 111.9, None)], ins=.25, src=T, end='plug', r=1.0, valves=[gate(1, 5.0, [0, 1, 0], 'HW-B3-WC', "hot water to B3's toilets")])
pipe("1\" cold water to B3's basins", 'CW', 1, [(C - 53.08, 119.4, on(Q, C - 53.08, 119.4)), (None, 118.0, None), (None, None, 276.6), (None, 112.6, None)], ins=.25, src=T, end='plug', r=1.0)
# ---- v2.22.12: each fixture's own branches, to the plate on its wall (sizes: P-A-1 rev 6; their ways ASSUMED as the toilets are): in the chases, and in the block where there is none behind the wall (the women's closets, their first basin, the men's third closet)
FF = 274 + .125 / 12; HV, HU, BW, BS = (round(FF + v / 12, 4) for v in (26.3, 55.1, 19.4, 18.4)); XC, XH, XV, XW = C - 53.08, C - 53.74, CH, C - 52.75; WF, MF, UF = 51.0, 49 + 4 / 12, 38 + 5 / 12; E9, N9 = C - 51.683, 121.6; BR = dict(src=T, r=1.0)
k = [e + 4.75 / 12 for e in WW]; W1 = 127.125 + .25; pipe("1 1/4\" cold water to the women's closets", 'CW', 1.25, [(E9, N9, 276.65), (None, W1, None), (k[0], None, None), (None, None, HV), (None, 127.125, None)], close=True, inblock=-1, **BR)
pipe("1 1/4\" cold water, the women's second closet", 'CW', 1.25, [(k[1], W1, 276.65), (None, None, HV), (None, 127.125, None)], close=True, inblock=-1, **BR)
g = [n - 4.75 / 12 for n in MW]
for i in (0, 1): pipe(f"1 1/4\" cold water, the men's {('first', 'second')[i]} closet", 'CW', 1.25, [(E9, g[i], 276.65), (51.3, None, None), (None, None, HV), (50 + 8 / 12, None, None)], **BR)
pipe("1 1/4\" cold water, the men's third closet", 'CW', 1.25, [(E9, N9, 277.1), (None, 120.7, None), (XW, None, None), (None, g[2], None), (None, None, HV), (50 + 8 / 12, None, None)], close=True, inblock=-1, **BR)
y = lambda m: on(V[:2], CH, m); TOP = 278.6; VENT = 113.6      # (the basins' wastes stand on the line in the chase and go on up as vents, to one line into the 2" vent)
def basin(nm, f, m, cold, hot):
    """cold, hot: where its taps' stops are (N)"""
    pipe(f'1 1/2" waste, {nm}', 'W', 1.5, [(f, m, BW), (XV, None, None)], **BR); pipe(f'1/2" cold water, {nm}', 'CW', .5, [(XC, cold, 276.6), (None, None, BS), (f, None, None)], **BR); hot and pipe(f'1/2" hot water, {nm}', 'HW', .5, [(XH, hot, 276.6), (None, None, BS), (f, None, None)], **BR)
for i, m in enumerate(LM): basin(f"the men's basin {i + 1}", MF, m, m + 1 / 3, i and m - 1 / 3)
basin("the women's basin 2", WF, LW[1], LW[1] - 1 / 3, 0); h = LW[1] + 1 / 3; pipe("1/2\" hot water, the women's basin 2 and the men's basin 1", 'HW', .5, [(WF, h, BS), (MF, None, None)], **BR); pipe("1/2\" hot water down to the two basins", 'HW', .5, [(XH, h, 276.6), (None, None, BS)], **BR)      # (their hot taps lie back to back)
pipe("1 1/2\" waste and vent, the men's basin 1", 'W', 1.5, [(XV, LM[0], y(LM[0])), (None, None, TOP), (None, VENT, None)], **BR); pipe("1 1/2\" waste and vent, the men's basin 3", 'W', 1.5, [(XV, LM[2], y(LM[2])), (None, None, TOP), (None, VENT, None)], **BR)
pipe("1 1/2\" waste and vent, the men's basin 2", 'W', 1.5, [(XV, LM[1], y(LM[1])), (None, None, TOP)], **BR); pipe("1 1/2\" waste and vent, the women's basin 2", 'W', 1.5, [(XV, LW[1], y(LW[1])), (None, None, TOP)], **BR)
m = LW[0]; pipe("1 1/2\" waste, the women's basin 1", 'W', 1.5, [(WF, m, BW), (XW, None, None), (None, None, 274.87), (None, 117.6, 274.862), (XV, None, 274.855)], close=True, inblock=0, **BR)
pipe("1/2\" cold water, the women's basin 1", 'CW', .5, [(XC, 118.0, 277.0), (XW, None, None), (None, m - 1 / 3, None), (None, None, BS), (WF, None, None)], close=True, inblock=-1, **BR); pipe("1/2\" hot water, the women's basin 1", 'HW', .5, [(XH, 117.783, 277.4), (XW, None, None), (None, m + 1 / 3, None), (None, None, BS), (WF, None, None)], close=True, inblock=-1, **BR)
US = C - 65.755; g = [n + 4.75 / 12 for n in UR]; pipe("1 1/4\" cold water to the men's urinals", 'CW', 1.25, [(C - 67.3, 119.4, 280.8), (None, None, HU), (US, None, None), (None, 112.3, None)], end='plug', **BR)
for i, m in enumerate(g): pipe(f"1\" cold water, the men's urinal {i + 1}", 'CW', 1, [(US, m, HU), (UF, None, None)], **BR)
pipe("2\" vent of B3's urinals", 'V', 2, [(SW, 115.42, on(U[:2], SW, 115.42)), (None, None, 282.1), (45.95, None, None), (None, None, UP)], src=T + ', up in the chase of B2\'s security toilet', r=1.0)
pipe("2\" vent of B3's closets", 'V', 2, [(C - 51.3, NC, Y(C - 51.3, NC)), (None, None, 282.75), (None, 115.42, None), (45.95, None, None)], **BR)
for q in OUT:      # (v2.22.4: what goes on up on B2 has no blank flange any more)
    if q['pts'][-1][1] > 283.8 and q.get('end') == 'blind': q.pop('end')
json.dump(dict(src='tools/plans/b3_plumb.py', pipes=OUT, toilets=dict(women=WW, men=MW, basins_w=LW, basins_m=LM, urinals=[[m, round(on(U[:2], SW, m), 4)] for m in UR])), open(f'{ROOT}/b3_plumb.json', 'w', newline='\n'), indent=1); print(len(OUT), 'pipes,', n, "of them B4's risers on up")
