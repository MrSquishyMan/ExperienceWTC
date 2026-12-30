"""v2.17.1: the fire standpipe, cold water, soil, vent and sump pump lines of B6 and B5 -> data/tower_a/b6_plumb.json (the rows of b6_pipes.json; built by src/building/b6_pipes.ts, the pumps,
drains and hose bibbs by src/building/b6_plumb.ts).
Places: P-A-2 rev 4 and P-A-3 rev 6 (risers, columns, sizes); the station: P-A-68 rev 6; materials P-A-1, the sump pumps P-A-94 rev 5.  No sheet gives a height or the way round what stands between:
the ways were found with tools/plans/route3d.mjs, square to the building, high under B4's floor, clear of all that is built (ASSUMED).  Points: x, El, z."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import p_j_2
OUT = []
P2, P3, P68, P94 = 'P-A-2 rev 4', 'P-A-3 rev 6', 'P-A-68 rev 6', 'P-A-94 rev 5'
WHERE = f'{P2}, {P3} (its height and its way round the ducts ASSUMED)'
def pipe(name, sys, size, pts, ins=0, valves=(), src=WHERE, **k):
    P = []; last = [None] * 3
    for p in pts: last = [last[i] if v is None else round(float(v), 4) for i, v in enumerate(p)]; P.append(last)
    if any(a == b for a, b in zip(P, P[1:])): raise SystemExit(f'{name}: a point twice {P}')
    for a, b, c in zip(P, P[1:], P[2:]):
        d = [sum((q[i] - p[i]) ** 2 for i in range(3)) ** .5 for p, q in ((a, b), (b, c))]
        if min(d) < .12: raise SystemExit(f'{name}: a leg of {min(d):.2f} at {b}')
    for v in valves:
        a, b = P[v['leg']], P[v['leg'] + 1]; ax = max(range(3), key=lambda i: abs(b[i] - a[i])); assert not v['up'][ax] and v['at'] < abs(b[ax] - a[ax]), f"{name}: the valve {v['id']}"
    OUT.append(dict(name=name, sys=sys, size=size, ins=ins, pts=P, valves=[dict(v) for v in valves], red=[], src=src, **k)); return P
def gate(leg, at, up, id, label, open=True, high=None):
    d = dict(leg=leg, at=at, up=up, id=id, label=label, open=open)
    if high: d['high'] = high
    return d
E_, W_, N_, S_, UP, DN = [1, 0, 0], [-1, 0, 0], [0, 0, -1], [0, 0, 1], [0, 1, 0], [0, -1, 0]
TOP, F = 265.2, 242.0

# ---- the fire standpipe: 4" black steel, red; from the hose stations' heads (src/building/hose_station.ts, El 257) to the risers in the core
pipe('4" fire standpipe SL-1', 'FSP', 4, [(-68.4694, 257, -71.344), (None, 261.1, None), (None, None, -46), (-6.25, None, None), (None, 260, None), (None, None, -22.69), (-4.9, None, None), (None, TOP, None)], r=1.2, src=f'{WHERE}; {P68}', valves=[gate(2, 6.0, S_, 'FSP-1101', 'fire standpipe, to the hose station by column 1101', high=18)])
pipe('4" fire standpipe to column 509', 'FSP', 4, [(-6.25, 260, -43.5), (-2.75, None, None), (None, None, -45), (None, 257.25, None), (44.25, None, None), (None, 260, None), (91.25, None, None), (None, None, -38.787), (90.125, None, None), (None, 257, None)], r=1.2, src=f'{WHERE}; {P68}', valves=[gate(3, 30.0, S_, 'FSP-509', 'fire standpipe, to the hose station by column 509')])
pipe('4" fire standpipe SL-2', 'FSP', 4, [(29.1873, 257, 74.1147), (None, 260.25, None), (None, None, 75.05), (21.5, None, None), (None, None, 66.75), (None, 262.25, None), (None, None, 43.75), (None, 256.5, None), (None, None, 32.35), (20.6, None, None), (None, 258.5, None), (None, None, 26.5), (16.5, None, None), (None, None, 22.67), (5.25, None, None), (None, TOP, None)], r=1.2, src=f'{WHERE}; {P68}', valves=[gate(6, 2.6, W_, 'FSP-1206', 'fire standpipe, to the hose station by column 1206')])

pipe('4" fire standpipe SL-3, out to the garage', 'FSP', 4, [(72.05, 261.15, -94.72), (None, None, -100.7), (67.2, None, None), (None, None, -106.6), (72.0, None, None), (None, None, -110.6)], r=1.2, end='blind', src='P-A-3 rev 6: 5\'-0" out of the north wall, "for cont. see below grade dwg. P-J-5" (its height ASSUMED: over the doors)')
# ---- cold water: the 4" main in through the south wall by column 348 (from the garage, P-K-6), up, over the plenum and up by column 504; 1" insulation, jacketed
CW = dict(ins=1, r=1.2)
# (v2.19.6, the user's 14b, 23: P-A-2 rev 4's piece: in at x -64 1/2, up at (-65, 90 1/2); P-A-3 rev 6 from there: x -61, z 43, x -36, the slant to (-5 1/2, -23); it rises all the way, a step where a duct or main asks for it)
pipe('4" cold water main', 'CW', 4, [(-64.5, 248.1, 106.83), (None, None, 103.2), (-65.1, None, 102.6), (None, None, 90.6), (None, 257.8, None), (-61, None, None), (None, None, 43.3), (-36.2, None, None), (None, None, 9.4), (None, 258.68, 8.6), (None, None, -4.2), (-5.5, None, -23.2), (None, None, -29.5), (None, 260.75, None), (-6.4, None, None), (None, None, -42), (None, TOP, None)],
     valves=[gate(2, 4.0, E_, 'CW-4', 'cold water main, to the building'), gate(6, 6.0, S_, 'CW-4-CORE', 'cold water main, to the core')], **CW)
pipe('2 1/2" cold water to SL-3', 'CW', 2.5, [(-59.4, 257.8, 43.3), (None, 259.25, None), (None, None, 39.2), (-62.2, None, None), (None, TOP, None)], valves=[gate(1, 1.9, W_, 'CW-SL3', 'cold water to riser SL-3', high=11)], **CW)
# the fill station for the chilled water, on the floor by column 351: the 4" down, a double check backflow preventer 2 1/2" between two gates, four 2 1/2" valved outlets
B = 243.5; ZB, XR, HF = 101.4, -71.35, 249.0   # (the preventer stands at the floor, the header to the outlets runs overhead: HF, the outlets' heights ASSUMED)
pipe('4" cold water down to the backflow preventer', 'CW', 4, [(-65.1, 248.1, ZB), (None, B, None), (-66.3, None, None)], src=f'{P2}: "4" C.W. DN. to backflow preventer at floor"', **CW)
pipe('2 1/2" backflow preventer', 'CW', 2.5, [(-66.6, B, ZB), (-70.4, None, None)], joins='4" cold water down to the backflow preventer', src=f'{P2}: "2 1/2" backflow preventer"',
     valves=[gate(0, .45, N_, 'CW-BFP-1', 'backflow preventer, the gate before it', high=11), gate(0, 3.2, N_, 'CW-BFP-2', 'backflow preventer, the gate after it', high=11)], fits=[[0, 1.4, 'check'], [0, 2.3, 'check']])
pipe('4" chilled water fill header', 'CW', 4, [(-70.7, B, ZB), (XR, None, None), (None, HF, None), (None, None, 93.1), (None, 244.7, None)], joins='2 1/2" backflow preventer', src=f'{P2}: "(4) 2 1/2" C.W. V.O. for ch. water fill"', end='blind', valves=[gate(1, 2.6, N_, 'CW-FILL', 'cold water to the fill outlets')], **CW)
pipe('4" chilled water fill header, 2', 'CW', 4, [(XR, HF, 94.4), (None, 244.7, None)], src=f'{P2}: "(4) 2 1/2" C.W. V.O. for ch. water fill"', end='blind', **CW)
for k, (z, y) in enumerate(((93.1, 246.7), (93.1, 245.4), (94.4, 246.7), (94.4, 245.4))):
    pipe(f'2 1/2" fill outlet {k + 1}', 'CW', 2.5, [(XR, y, z), (-69.75, None, None)], src=f'{P2}: "(4) 2 1/2" C.W. V.O. for ch. water fill"', end='blind', valves=[gate(0, 1.0, N_ if z < 94 else S_, f'CW-FILL-{k + 1}', f'cold water outlet {k + 1} for the chilled water\'s fill', open=False, high=9)])
# ---- the 1" and 3/4" lines from the core's risers to the hose bibbs by the columns; bare copper
CU = dict(); HB = 245.075
def drop(name, pts, **k): pipe(name, 'CW', .75, pts, **CU, **k)
pipe('1" cold water from SL-2', 'CW', 1, [(62.87, TOP, -41.7), (None, 261.05, None), (None, None, -74.6), (None, 261.4, None), (None, None, -93)], valves=[gate(1, 4.0, W_, 'CW-SL2', "cold water from riser SL-2 to this room's hose bibbs", high=6)], **CU)
drop('3/4" cold water to column 1108', [(62.87, 261.05, -73.4), (68.9, None, None), (None, None, -72.6), (None, HB, None)])
drop('3/4" cold water to column 130', [(62.87, 261.4, -93.25), (None, None, -94), (None, 259, None), (1.9, None, None), (None, None, -101.7), (None, HB, None)], joins='1" cold water from SL-2')
drop('3/4" cold water to column 1105', [(8.9, 259, -94), (None, None, -90.5), (None, 259.33, -88.5), (None, None, -72.6), (None, HB, None)])
drop('3/4" cold water from SL-1', [(-62.4, TOP, -41.8), (None, 255.75, None), (None, None, -72.6), (-51.1, None, None), (None, HB, None)], valves=[gate(1, 3.0, E_, 'CW-SL1', 'cold water from riser SL-1 to the hose bibb by column 1102', high=5.5)])
drop('3/4" cold water from SL-3', [(-62.2, TOP, 41.7), (None, 258.75, None), (None, None, 72.6), (-68.9, None, None), (None, HB, None)], valves=[gate(1, 5.0, W_, 'CW-SL3-HB', 'cold water from riser SL-3 to the hose bibb by column 1201', high=5.5)])
pipe('1" cold water from SL-4', 'CW', 1, [(62.6, TOP, 41.7), (None, 260.89, None), (None, None, 92.8)], valves=[gate(1, 2.2, W_, 'CW-SL4', "cold water from riser SL-4 to this room's hose bibbs", high=6)], **CU)
drop('3/4" cold water to column 327', [(62.6, 260.89, 93.05), (None, None, 93.75), (8.42, None, None), (None, None, 101.7), (8.1, None, None), (None, HB, None)], joins='1" cold water from SL-4')
drop('3/4" cold water to column 309', [(62.6, 260.89, 92.2), (63.75, None, None), (None, None, 93.35), (71.65, None, None), (None, None, 101.7), (None, HB, None)], r=1.0)
drop('3/4" cold water to column 807', [(62.6, 260.89, 45.6), (67.2, None, None), (None, 258.25, None), (None, None, 5.5), (None, HB, None)])

# ---- soil and vent stacks in the core: galvanized steel; under the floor they are another contract's (P-A-2, note 2)
for n, x, z, xv, zv in (('SL-1', -63.8, -41.3, -63.8, -39.6), ('SL-2', 64.17, -41.6, 64.17, -40.3), ('SL-3', -63.8, 40.9, -63.8, 39.4), ('SL-4', 63.9, 41.6, 63.9, 40.5)):
    pipe(f'4" soil stack {n}', 'S', 4, [(x, F, z), (None, TOP, None)], src=f'{P2}, {P3}'); pipe(f'3" vent stack {n}', 'V', 3, [(xv, F, zv), (None, TOP, None)], src=f'{P2}, {P3}')
# (v2.20.1: both standpipes come up inside B4's hose cabinets' boxes and the vent in the janitor's pipe space, as P-A-5 rev 5 draws them)
# (v2.20.8: P-A-3 rev 6: "3\" W. up & dn.; 3\" V. up, conn. to 3\" W. in vertical": the riser is the waste; the vent comes down to it from B4, b4_pipes.py)
pipe('3" waste by column 903', 'W', 3, [(-25.395, F, 22.7), (None, 258.5, None), (-24.5, None, None), (None, TOP, None)], src=f'{P2}, {P3}')

# ---- the sump pumps' discharges: copper, a check valve and a gate, over the curb, "spill to F.D." (P-A-2)
SUMPS = [dict(n='north condensate pit', at=[8.1, -91.5], el=235.25, gpm=30, hp='1/2', unit='SP-S5-1'), dict(n='south condensate pit', at=[-13.9, 88.6], el=235.25, gpm=30, hp='1/2', unit='SP-S5-2'), dict(n="Freight Elevator 50's pit", at=[-4.8958, -.2083], el=225.8333, gpm=20, hp='1/3', unit='SP-FE50')]
DRAINS = []
for s, spill, y, id in ((SUMPS[0], 5.6, 243.45, 'SD-N'), (SUMPS[1], -16.4, 243.45, 'SD-S')):
    x, z = s['at'][0], round(s['at'][1] + 6.2 / 12, 4); DRAINS.append([spill, F, z, 'B', 3])
    pipe(f"1 1/2\" sump pump discharge, {s['n'].split()[0]}", 'SD', 1.5, [(x, s['el'] + .75, z), (None, y, None), (spill, None, None), (None, 242.25, None)], src=f'{P2}: "sump pump discharge, spill to F.D."; {P94}', end='spill', fits=[[0, 3.6, 'check']], valves=[gate(0, 5.0, E_, id, f"sump pump discharge, {s['n']}", high=7)])
z = round(SUMPS[2]['at'][1] + 6.2 / 12, 4)
# (v2.20.16: P-J-2 rev 3: out of the pit to the east, north, up and "2" W. spill to F.D." in the space beside the shaft)
pipe('1 1/4" sump pump discharge, F.E. 50', 'SD', 1.25, [(-4.8958, 225.8333 + .75, z), (None, 228.6, None), (None, None, -1.5), (-3.91, None, None), (None, 240.4, None), (-2.85, None, None), (None, None, -3.42), (None, 243.2, None), (-2.3, None, None), (None, 242.25, None)], src=f'{P94}: 20 gpm, 25 ft, 1/3 hp; P-J-2 rev 3: spill to the floor drain beside the shaft (its heights ASSUMED)', r=.6, end='spill', fits=[[3, 3.0, 'check']], valves=[gate(3, 4.4, N_, 'SD-FE50', "sump pump discharge, Freight Elevator 50's pit", high=7)])
# ---- v2.20.16 (the user: "make sure the drain line of that jan closet tub has a proper destination"): everything under the slab: tools/plans/p_j_2.py
OUT += p_j_2.lines(lambda kind, x, zz, size: DRAINS.append([round(x, 4), F, round(zz, 4), kind, size]))

BIBBS = [dict(n=f'by column {c}', at=[x, 245.0, z], way=w, id=f'HB-{c}') for c, x, z, w in ((1102, -51.1, -72.6, N_), (1105, 8.9, -72.6, N_), (1108, 68.9, -72.6, N_), (1201, -68.9, 72.6, S_), (130, 1.9, -101.7, S_), (327, 8.1, 101.7, N_), (309, 71.65, 101.7, N_), (807, 67.2, 5.5, E_))]
if __name__ == '__main__':
    ids = [v['id'] for q in OUT for v in q['valves']]; assert len(set(ids)) == len(ids)
    json.dump(dict(src='tools/plans/b6_plumb.py', pipes=OUT, sumps=SUMPS, drains=DRAINS, bibbs=BIBBS), open('data/tower_a/b6_plumb.json', 'w', newline='\n'), indent=1); print(len(OUT), 'pipes,', len(ids), 'valves')
