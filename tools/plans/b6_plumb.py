"""v2.17.1: the fire standpipe, cold water, soil, vent and sump pump lines of B6 and B5 -> data/tower_a/b6_plumb.json (the rows of b6_pipes.json; built by src/building/b6_pipes.ts, the pumps,
drains and hose bibbs by src/building/b6_plumb.ts).
Places: P-A-2 rev 4 and P-A-3 rev 6 (risers, columns, sizes); the station: P-A-68 rev 6; materials P-A-1, the sump pumps P-A-94 rev 5.  No sheet gives a height or the way round what stands between:
the ways were found with tools/plans/route3d.mjs, square to the building, high under B4's floor, clear of all that is built (ASSUMED).  Points: x, El, z."""
import json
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
pipe('4" fire standpipe SL-1', 'FSP', 4, [(-68.4694, 257, -71.344), (None, 261, None), (None, None, -46), (-6.25, None, None), (None, 260, None), (None, None, -23.57), (-3.5, None, None), (None, TOP, None)], r=1.2, src=f'{WHERE}; {P68}', valves=[gate(2, 6.0, UP, 'FSP-1101', 'fire standpipe, to the hose station by column 1101', high=18)])
pipe('4" fire standpipe to column 509', 'FSP', 4, [(-6.25, 260, -43.5), (-2.75, None, None), (None, None, -45), (None, 257.25, None), (44.25, None, None), (None, 260, None), (91.25, None, None), (None, None, -38.787), (90.125, None, None), (None, 257, None)], r=1.2, src=f'{WHERE}; {P68}', valves=[gate(3, 30.0, S_, 'FSP-509', 'fire standpipe, to the hose station by column 509')])
pipe('4" fire standpipe SL-2', 'FSP', 4, [(29.1873, 257, 74.1147), (None, 260.25, None), (None, None, 75.05), (21.5, None, None), (None, None, 68), (None, 259, None), (None, None, 41.75), (None, 257.5, None), (None, None, 26.5), (None, 258.5, None), (16.75, None, None), (None, None, 22.9), (3.75, None, None), (None, TOP, None)], r=1.2, src=f'{WHERE}; {P68}', valves=[gate(5, 20.0, UP, 'FSP-1206', 'fire standpipe, to the hose station by column 1206')])

# ---- cold water: the 4" main in through the south wall by column 348 (from the garage, P-K-6), up, over the plenum and up by column 504; 1" insulation, jacketed
CW = dict(ins=1, r=1.2)
pipe('4" cold water main', 'CW', 4, [(-64.1, 247.5, 106.83), (None, None, 99.0), (-64.6, None, 98.5), (None, None, 90.75), (None, 258.5, None), (-61, None, None), (None, None, 44.75), (-40, None, None), (None, 259.5, None), (None, None, 19.5), (-42.25, None, None), (None, 258.5, None), (None, None, -3.5), (-43.25, None, None), (None, None, -13.75), (-39, None, None), (None, 261.5, None), (-19.75, None, None),
     (None, 257.5, None), (None, None, -20.5), (-5.5, None, None), (None, None, -29.5), (None, 260.75, None), (-6.4, None, None), (None, None, -42), (None, TOP, None)], valves=[gate(2, 1.1, UP, 'CW-4', 'cold water main, to the building'), gate(6, 9.0, UP, 'CW-4-CORE', 'cold water main, to the core')], **CW)
pipe('2 1/2" cold water to SL-3', 'CW', 2.5, [(-59.4, 258.5, 44.75), (None, None, 43.25), (None, 259.25, None), (None, None, 39.2), (-62.2, None, None), (None, TOP, None)], valves=[gate(2, 1.9, UP, 'CW-SL3', 'cold water to riser SL-3', high=11)], **CW)
# the fill station for the chilled water, on the floor by column 351: the 4" down, a double check backflow preventer 2 1/2" between two gates, four 2 1/2" valved outlets
B = 243.5
pipe('3" cold water down to the backflow preventer', 'CW', 3, [(-64.6, 247.5, 100.35), (None, B, None), (-65.6, None, None)], src=f'{P2}: "4" C.W. DN. to backflow preventer at floor"', **CW)
pipe('2 1/2" backflow preventer', 'CW', 2.5, [(-65.9, B, 100.35), (-70.5, None, None)], joins='3" cold water down to the backflow preventer', src=f'{P2}: "2 1/2" backflow preventer"', 
     valves=[gate(0, .55, UP, 'CW-BFP-1', 'backflow preventer, the gate before it', high=11), gate(0, 4.05, UP, 'CW-BFP-2', 'backflow preventer, the gate after it', high=11)], fits=[[0, 1.75, 'check'], [0, 2.9, 'check']])
pipe('4" chilled water fill header', 'CW', 4, [(-70.8, B, 100.35), (-71.5, None, None), (None, None, 93.0), (None, 245.6, None)], joins='2 1/2" backflow preventer', src=f'{P2}: "(4) 2 1/2" C.W. V.O. for ch. water fill"', end='blind', **CW)
for k, (z, y) in enumerate(((94.55, B), (93.0, 244.35), (93.0, 245.2), (95.9, B))):
    pipe(f'2 1/2" fill outlet {k + 1}', 'CW', 2.5, [(-71.5, y, z), (-69.7, None, None)], src=f'{P2}: "(4) 2 1/2" C.W. V.O. for ch. water fill"', end='blind', valves=[gate(0, 1.1, UP if y == B else N_ if y < 245 else UP, f'CW-FILL-{k + 1}', f'cold water outlet {k + 1} for the chilled water\'s fill', open=False, high=9)])
# ---- the 1" and 3/4" lines from the core's risers to the hose bibbs by the columns; bare copper
CU = dict(); HB = 245.075
def drop(name, pts, **k): pipe(name, 'CW', .75, pts, **CU, **k)
pipe('1" cold water from SL-2', 'CW', 1, [(62.87, TOP, -41.7), (None, 259.5, None), (None, None, -86.25), (62.4, None, None), (None, 260.5, None), (None, None, -93)], valves=[gate(1, 4.0, UP, 'CW-SL2', "cold water from riser SL-2 to this room's hose bibbs", high=6)], **CU)
drop('3/4" cold water to column 1108', [(62.87, 259.5, -73.6), (68.9, None, None), (None, None, -72.6), (None, HB, None)])
drop('3/4" cold water to column 130', [(62.4, 260.5, -93.25), (None, None, -94), (None, 259, None), (1.9, None, None), (None, None, -101.7), (None, HB, None)], joins='1" cold water from SL-2')
drop('3/4" cold water to column 1105', [(8.9, 259, -94), (None, None, -72.6), (None, HB, None)])
drop('3/4" cold water from SL-1', [(-62.4, TOP, -41.8), (None, 255.75, None), (None, None, -72.6), (-51.1, None, None), (None, HB, None)], valves=[gate(1, 3.0, UP, 'CW-SL1', 'cold water from riser SL-1 to the hose bibb by column 1102', high=5.5)])
drop('3/4" cold water from SL-3', [(-62.2, TOP, 41.7), (None, 258.75, None), (None, None, 72.6), (-68.9, None, None), (None, HB, None)], valves=[gate(1, 5.0, UP, 'CW-SL3-HB', 'cold water from riser SL-3 to the hose bibb by column 1201', high=5.5)])
pipe('1" cold water from SL-4', 'CW', 1, [(62.6, TOP, 41.7), (None, 258.25, None), (None, None, 69), (None, 260.89, None), (None, None, 92.8)], valves=[gate(1, 2.2, UP, 'CW-SL4', "cold water from riser SL-4 to this room's hose bibbs", high=6)], **CU)
drop('3/4" cold water to column 327', [(62.6, 260.89, 93.05), (None, None, 93.75), (28, None, None), (None, 260.5, None), (8.1, None, None), (None, None, 101.7), (None, HB, None)], joins='1" cold water from SL-4')
drop('3/4" cold water to column 309', [(62.6, 260.89, 92.2), (63.75, None, None), (None, None, 93.25), (None, 260.64, None), (71.65, None, None), (None, None, 101.7), (None, HB, None)], r=1.0)
drop('3/4" cold water to column 807', [(62.6, 258.25, 45.6), (67.2, None, None), (None, None, 5.5), (None, HB, None)])

# ---- soil and vent stacks in the core: galvanized steel; under the floor they are another contract's (P-A-2, note 2)
for n, x, z, xv, zv in (('SL-1', -63.8, -41.3, -63.8, -39.6), ('SL-2', 64.17, -41.6, 64.17, -40.3), ('SL-3', -63.8, 40.9, -63.8, 39.4), ('SL-4', 63.9, 41.6, 63.9, 40.5)):
    pipe(f'4" soil stack {n}', 'S', 4, [(x, F, z), (None, TOP, None)], src=f'{P2}, {P3}'); pipe(f'3" vent stack {n}', 'V', 3, [(xv, F, zv), (None, TOP, None)], src=f'{P2}, {P3}')
pipe('3" vent by column 903', 'V', 3, [(-25.395, F, 22.8), (None, TOP, None)], src=f'{P2}, {P3}')

# ---- the sump pumps' discharges: copper, a check valve and a gate, over the curb, "spill to F.D." (P-A-2)
SUMPS = [dict(n='north condensate pit', at=[8.1, -91.5], el=235.25, gpm=30, hp='1/2', unit='SP-S5-1'), dict(n='south condensate pit', at=[-13.9, 88.6], el=235.25, gpm=30, hp='1/2', unit='SP-S5-2'), dict(n="Freight Elevator 50's pit", at=[-4.8958, -.2083], el=225.8333, gpm=20, hp='1/3', unit='SP-FE50')]
DRAINS = []
for s, spill, y, id in ((SUMPS[0], 5.6, 243.45, 'SD-N'), (SUMPS[1], -16.4, 243.45, 'SD-S')):
    x, z = s['at'][0], round(s['at'][1] + 6.2 / 12, 4); DRAINS.append([spill, F, z])
    pipe(f"1 1/2\" sump pump discharge, {s['n'].split()[0]}", 'SD', 1.5, [(x, s['el'] + .75, z), (None, y, None), (spill, None, None), (None, 242.25, None)], src=f'{P2}: "sump pump discharge, spill to F.D."; {P94}', end='spill', fits=[[0, 3.6, 'check']], valves=[gate(0, 5.0, E_, id, f"sump pump discharge, {s['n']}", high=7)])
z = round(SUMPS[2]['at'][1] + 6.2 / 12, 4)
pipe('1 1/4" sump pump discharge, F.E. 50', 'SD', 1.25, [(-4.8958, 225.8333 + .75, z), (None, 228.6, None), (None, None, -1.5), (-3.91, None, None), (None, 240.4, None), (-3.764, None, None)], src=f'{P94}: 20 gpm, 25 ft, 1/3 hp; its way out through the pit\'s wall to the drain under the slab ASSUMED', r=1.0, end='flange', fits=[[3, 3.0, 'check']], valves=[gate(3, 4.4, N_, 'SD-FE50', "sump pump discharge, Freight Elevator 50's pit", high=7)])

BIBBS = [dict(n=f'by column {c}', at=[x, 245.0, z], way=w, id=f'HB-{c}') for c, x, z, w in ((1102, -51.1, -72.6, N_), (1105, 8.9, -72.6, N_), (1108, 68.9, -72.6, N_), (1201, -68.9, 72.6, S_), (130, 1.9, -101.7, S_), (327, 8.1, 101.7, N_), (309, 71.65, 101.7, N_), (807, 67.2, 5.5, E_))]
if __name__ == '__main__':
    ids = [v['id'] for q in OUT for v in q['valves']]; assert len(set(ids)) == len(ids)
    json.dump(dict(src='tools/plans/b6_plumb.py', pipes=OUT, sumps=SUMPS, drains=DRAINS, bibbs=BIBBS), open('data/tower_a/b6_plumb.json', 'w'), indent=1); print(len(OUT), 'pipes,', len(ids), 'valves')
