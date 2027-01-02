"""v2.22.4: B2's plumbing -> data/tower_a/b2_plumb.json (rows as b6_pipes.json's, built with them by src/building/b6_pipes.ts) and the restrooms' fixtures (src/building/b2_sanitary.ts): python tools/plans/b2_plumb.py (after b3_plumb.py)
P-A-7 rev 7 (10-16-67 to 1-9-74), laid on the tower's columns, with its part plan of the wet columns and details 2, 3 and 4 (the restrooms); every line E, N as drawn, moved some inches or a foot where a duct of M-A-11's, a beam or another line stands.
Heights: "in sub-level #1 fl. clg.", "drop tight under telephone ducts", "over duct", "set down under duct": else ASSUMED, right under B1's steel (El 292.4), under the ducts where those lie as high.  Not built: what revision 6 marks "HOLD"; the showers, the
kitchen unit and the janitor's closet by 1204 with their lines (details 1 and 5: tenants' rooms), so neither the 2" indirect waste that spills into that closet's sink (revision 7: "4" sleeves, c.l. el. +9'-2"", through the webs of B1's beams)."""
import json, math, os, re
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'tower_a')); OUT = []; RISERS = []; C = 103.583; FROM, UP = 285.2, 295.2; PITCH = 1 / 192; A7 = 'P-A-7 rev 7'
def pipe(name, sys, size, pts, ins=0, valves=(), src='', **k):
    """points: E, N, El (None: as before)"""
    P = []; last = [None] * 3; pts = [tuple(v) for v in pts]
    for i in (0, -1):      # a branch begins, or a line ends, on a riser's own axis
        for a, b in RISERS:
            if None not in pts[i][:2] and math.hypot(pts[i][0] - a, pts[i][1] - b) < .012: pts[i] = (a, b, pts[i][2])
    for e, n, el in pts: last = [last[0] if e is None else C - e, last[1] if el is None else float(el), last[2] if n is None else C - n]; P.append([round(v, 5) for v in last])
    assert not any(max(abs(u - v) for u, v in zip(a, b)) < 1e-4 for a, b in zip(P, P[1:])), name
    assert name not in [q['name'] for q in OUT], name
    OUT.append(dict(name=name, sys=sys, size=size, ins=ins, pts=P, valves=[dict(v) for v in valves], red=[], src=src or A7, **k)); return P
gate = lambda leg, at, up, id, label, open=True, high=None: dict(leg=leg, at=at, up=up, id=id, label=label, open=open, **({'high': high} if high else {}))
U_ = [0, 1, 0]
def on(P, e, m):
    """the height of a line's axis over a place"""
    x, z = C - e, C - m; best = (9, 0)
    for a, b in zip(P, P[1:]):
        L = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2
        if L < 1e-6: continue
        t = max(0, min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[2]) * (b[2] - a[2])) / L)); d = math.hypot(a[0] + t * (b[0] - a[0]) - x, a[2] + t * (b[2] - a[2]) - z); best = min(best, (d, a[1] + t * (b[1] - a[1])))
    assert best[0] < .01, (e, m, best); return best[1]
# ================================================================ up from B3: the wet columns, the mains, the standpipes ("up & dn")
CONT = json.load(open(f'{ROOT}/b3_plumb.json'))['pipes']; n = 0; RISERS = [(round(C - q['pts'][-1][0], 5), round(C - q['pts'][-1][2], 5)) for q in CONT if q['pts'][-1][1] > 283.8]
BIG = {'1" cold water from SL-2, B3': 2, '1" cold water from SL-4, B3': 2, '1" hot water SL-3, B3': 1.25, '3/4" cold water from SL-1, B3': 2, '3/4" cold water from SL-3, B3': 2, '1" hot water SL-1, B3': 1.25, '1" hot water SL-2, B3': 1.25, '1" hot water SL-4, B3': 1.25}      # (the size B2's own lines need from there up; v2.23.3: and P-A-75 rev 11's, 2" cold and 1 1/4" hot water down from B1)
for q in CONT:
    p = q['pts'][-1]
    if p[1] < 283.8 or p[1] in (284.85, 284.55, 283.86, 283.93) or 'basins' in q['name']: continue
    if q['sys'] in ('S', 'V', 'W') and not any(s in q['name'] for s in ('stack', 'column 903', 'floor drain')): continue
    n += 1; nm = q['name'].replace(', B3', '') + ', B2'; k = {}
    if q['name'] in BIG: nm = nm.replace(nm.split(' cold')[0].split(' hot')[0], {2: '2"', 1.25: '1 1/4"'}[BIG[q['name']]], 1); k = dict(joins=q['name'])
    if q['sys'] == 'FSP': continue
    jan = "janitor's closet" in q['name'] or 'column 903' in q['name'] or 'mop' in q['name']
    if jan: continue
    pipe(nm, q['sys'], BIG.get(q['name'], q['size']), [(C - p[0], C - p[2], p[1] + (.3 if k else 0)), (None, None, UP if q['name'] != '2 1/2" cold water to SL-3, B3' else 291.5)], ins=1 if q['sys'] in ('CW', 'HW', 'HWC') else 0, src=A7 + ': "up & dn"', end='blind', **k)
# ================================================================ the standpipes: over the hose cabinets' tees and Stair J-4's station
HF = 291.86
pipe('4" fire standpipe SL-1, over to Stairway B', 'FSP', 4, [(107.9, 126.27, 290.25), (None, None, HF), (101.08, None, None), (None, 109.75, None), (98.2, None, None), (None, None, 292.92), (91.3, None, None), (None, None, UP)], src=A7 + ': "4" F.S.P. dn.", "4" F", "4" F.S.P. up"', end='blind', r=1.0)
pipe('4" fire standpipe SL-2, over to column 1005', 'FSP', 4, [(98.33, 80.91, 290.25), (None, None, 291.8), (None, 82.6, None), (101.05, None, None), (None, 60.2, 292.08), (95.4, None, None), (None, 64.55, None), (97.35, None, None), (None, None, UP)], src=A7 + ': "4" F.S.P. dn.", "4" F", "4" F.S.P. up"', end='blind', r=1.0)
pipe('4" fire standpipe SL-3, B2', 'FSP', 4, [(C - 72.05, C + 94.5, 293.4583), (None, None, UP)], src=A7 + ': "4" F.S.P. up & dn. w/ 125\' of 1 1/2" hose on rack"', end='blind')
# ================================================================ SL-2's lines to the security toilet (detail 4): out of the wet column northward, over the return duct, south beside the hoistways, into the chase by 608
H = 292.12; D4 = A7 + ', part plan SL-2, detail 4'; CH = 284.85      # (what lies in the chases: the soil or waste line on the stack, the water over it, the vent over that, which comes down onto the line's far end: level, ASSUMED)
# v2.22.12 (the user: "I know the bathrooms can all be done right with the proper connections from the pipes to the toilets/sinks"): every fixture's branches as the details draw them, sizes and heights P-A-1 rev 6's ("Fixture Connection Schedule"): closets on the wall, soil 4", vent 1 1/2", cold water 1 1/4" 24" over them;
#   urinals waste 2", vent 1 1/2", cold water 1"; lavatories waste 1 1/2", vent 1 1/2", cold and hot water 1/2".  So the soils lie as high as the closets' outlets, 5 1/2" over the floor (CS), the cold water by the closets as high as their flush valves (HV); each chase has its planes: the drains' and vents', the cold water's, the hot water's
FF = 284 + .125 / 12; CS, HV, HU, BW, BS = (round(FF + v / 12, 4) for v in (5.5, 39, 55.1, 19.4, 18.4))      # (closet's outlet, its valve's supply, the urinal's, the basin's waste, its stops)
pipe('3/4" hot water to the security toilet', 'HW', .75, [(40.72, 144.65, H), (41.15, 145.08, None), (None, 150.95, None), (30.75, None, None), (None, 121.75, None), (34.4, None, None), (None, None, 286.6), (None, 113.2, None)], ins=.5, src=D4, end='plug', valves=[gate(1, 4.4, [-1, 0, 0], 'HW-B2-SEC', 'hot water to the security toilet')])
pipe('2" cold water to the security toilet', 'CW', 2, [(40.71, 145.28, H - .025), (None, 150.55, None), (31.2, None, None), (None, 122.2, None), (34.03, None, None), (None, None, HV)], ins=1, src=D4, valves=[gate(2, 12.4, U_, 'CW-B2-SEC', 'cold water to the security toilet')])
pipe('3/4" hot water circulation from the security toilet', 'HWC', .75, [(30.75, 129.0, H), (None, None, H + .35), (31.6, None, None), (None, None, H), (None, 150.15, None), (40.2, None, None), (None, 144.0, None), (40.78, 143.42, None)], ins=.5, src=D4, fits=[[3, 1.6, 'check']], valves=[gate(3, 2.9, U_, 'HWC-B2-SEC', "the security toilet's circulation")])
pipe('2" cold water along the security toilet\'s chase', 'CW', 2, [(34.03, 126.8, HV), (None, 112.9, None)], ins=1, src=D4, begin='plug', end='plug'); pipe('4" soil of the security toilet', 'S', 4, [(33.65, 126.5, CS), (None, 113.0, None)], src=D4, begin='plug', end='plug')
pipe('2 1/2" vent to the security toilet', 'V', 2.5, [(39.41, 143.88, H), (39.84, 144.31, None), (None, 149.8, None), (31.97, None, None), (None, 122.75, None), (33.65, None, None), (None, None, 288.6), (None, 113.5, None), (None, None, CS)], src=D4, r=1.0)
# the west chase, behind the urinals: across the room under the ducts
pipe('2 1/2" waste of the urinals of the security toilet', 'W', 2.5, [(45.95, 126.4, CH), (None, 121.0, None)], src=D4, begin='plug', end='plug')
pipe('1 1/4" cold water to the urinals of the security toilet', 'CW', 1.25, [(34.03, 122.2, 291.2), (45.74, None, None), (None, None, 287.0)], src=D4); pipe('1 1/4" cold water along the urinals of the security toilet', 'CW', 1.25, [(45.74, 126.0, 287.0), (None, 121.0, None)], src=D4, begin='plug', end='plug')
pipe('2" vent to the urinals of the security toilet', 'V', 2, [(33.65, 122.75, 291.2), (45.95, None, None), (None, None, CH)], src=D4)
pipe('2" vent of B3\'s basins, on', 'V', 2, [(45.95, 115.42, 285.2), (None, None, 288.6), (None, 122.75, None)], src=D4 + ': the vent of B3\'s toilet by column 608, on up in this chase to the urinals\' (ASSUMED)')
# ================================================================ SL-3's lines to the men's toilets (detail 2): out of the wet column southward over corridor no. 5, the regulating station of the cold water in it, along the toilets' north wall to the three chases,
#   and over the stalls to the chase in the south wall
H3, D2 = 291.0, A7 + ', part plan SL-3, detail 2'
CWM = pipe('2 1/2" cold water to the men\'s toilets', 'CW', 2.5, [(165.78, 64.38, H3), (165.25, 63.85, None), (None, 53.72, None), (151.95, None, None)], ins=1, src=D2 + ': "set P.R.V. to deliver 140 g.p.m. @ 100 p.s.i.", "set P.R.V. to maintain 65# at max. flow of 140 g.p.m., inlet press. = 150 p.s.i."', r=1.0,
     fits=[[1, 5.2, 'strainer'], [1, 6.22, 'prv'], [1, 7.42, 'prv']], valves=[gate(1, 4.22, [-.70710678, .70710678, 0], 'CW-B2-MEN-1', "cold water to the men's toilets, before the regulators"), gate(1, 8.36, U_, 'CW-B2-MEN-2', "cold water to the men's toilets, behind the regulators")])
pipe('2 1/2" by-pass of the regulators, the men\'s toilets', 'CW', 2.5, [(165.25, 60.2, H3), (164.45, None, None), (None, 54.9, None), (165.25, None, None)], ins=1, src=D2, r=1.0, valves=[gate(1, 2.7, U_, 'CW-B2-MEN-BY', "the regulators' by-pass, the men's toilets", False)])
pipe('1 1/4" cold water to the lavatories of the men\'s toilets', 'CW', 1.25, [(151.6, 53.72, H3), (140.255, None, None), (None, None, 286.6), (None, 41.4, None)], ins=.5, src=D2, end='plug', joins='2 1/2" cold water to the men\'s toilets', r=1.0)
HWM = pipe('1 1/4" hot water to the men\'s toilets', 'HW', 1.25, [(165.93, 62.48, H3), (166.15, 62.26, None), (None, 53.3, None), (140.46, None, None), (None, None, 290.2), (None, 53.6, None), (None, None, 287.2), (None, 41.4, None)], ins=.5, src=D2, end='plug', r=1.0, valves=[gate(1, 4.4, U_, 'HW-B2-MEN', "hot water to the men's toilets")])
pipe('3/4" hot water circulation from the men\'s toilets', 'HWC', .75, [(141.2, 53.3, H3), (None, 52.97, None), (166.5, None, None), (None, 63.26, None), (165.93, 63.83, None)], ins=.5, src=D2, r=1.0, fits=[[1, 1.0, 'check']], valves=[gate(1, 2.0, U_, 'HWC-B2-MEN', "the men's toilets' circulation")])
pipe('4" soil of the men\'s toilets, west', 'S', 4, [(169.74, 53.5, CS), (None, 38.6, None)], src=D2, begin='plug', end='plug'); pipe('4" soil of the men\'s toilets, middle', 'S', 4, [(153.055, 53.5, CS), (None, 38.6, None)], src=D2, begin='plug', end='plug')
pipe('2" waste of the men\'s toilets, east', 'W', 2, [(140.055, 53.4, CH), (None, 40.7, None)], src=D2, begin='plug', end='plug')
pipe('2 1/2" vent along the men\'s toilets', 'V', 2.5, [(169.74, 38.95, CS), (None, None, 288.6), (None, 52.62, None), (None, None, H3), (141.6, None, None)], src=D2, r=1.0); pipe('2" vent of the lavatories, east', 'V', 2, [(141.25, 52.62, H3), (140.055, None, None), (None, None, 288.6), (None, 41.0, None), (None, None, CH)], src=D2, r=1.0, joins='2 1/2" vent along the men\'s toilets')
pipe('3" vent to the men\'s toilets', 'V', 3, [(167.38, 64.18, H3), (166.85, 63.65, None), (None, 53.75, None)], src=D2, r=1.0); pipe('2 1/2" vent to the men\'s toilets, its end', 'V', 2.5, [(166.85, 53.4, H3), (None, 52.62, None)], src=D2, joins='3" vent to the men\'s toilets')
pipe('2" vent of the men\'s toilets, middle', 'V', 2, [(153.055, 52.62, H3), (None, None, 288.6), (None, 38.95, None), (None, None, CS)], src=D2, r=1.0)
pipe('2" cold water to the closets, west', 'CW', 2, [(164.75, 53.72, H3), (None, None, H3 + .46), (169.479, None, None), (None, None, HV), (None, 39.0, None)], ins=.5, src=D2, end='plug', r=1.0)
pipe('2" cold water to the closets, middle', 'CW', 2, [(153.66, 53.72, H3), (None, None, HV), (None, 39.4, None)], ins=.5, src=D2, end='plug', r=1.0); pipe('3/4" hot water to the lavatories, middle', 'HW', .75, [(152.905, 53.3, H3), (None, None, 286.6), (None, 41.4, None)], src=D2, end='plug', r=1.0)
LO = 290.62; SS, SC, SH = 29.335, 29.555, 29.74; pipe('2" waste of the urinals, south, from the west', 'W', 2, [(169.3, SS, CH + .25), (166.7, None, None)], src=D2, begin='plug'); pipe('2" waste of the urinals and lavatories, south', 'W', 2, [(141.6, SS, CH + .25), (166.7, None, None)], src=D2 + ': "4" W. dn."', begin='plug')
pipe('2" vent to the south wall', 'V', 2, [(166.45, 52.62, H3), (None, SS, None), (None, None, 289.0)], src=D2, r=1.0); pipe('2" vent along the south wall', 'V', 2, [(169.05, SS, CH + .25), (None, None, 289.0), (142.1, None, None), (None, None, CH + .25)], src=D2, r=1.0)
pipe('1 1/2" cold water to the south wall', 'CW', 1.5, [(163.9, 53.72, H3), (None, None, LO), (None, SC, None), (None, None, 286.6)], ins=.5, src=D2, r=1.0); pipe('1 1/2" cold water along the south wall', 'CW', 1.5, [(169.1, SC, 286.6), (141.9, None, None)], ins=.5, src=D2, begin='plug', end='plug')
pipe('3/4" hot water to the south wall', 'HW', .75, [(163.45, 53.3, H3), (None, None, LO), (None, SH, None), (None, None, 287.2), (141.6, None, None)], src=D2, end='plug', r=1.0)
# ================================================================ SL-4's lines to the restrooms of corridor no. 4 (detail 3): out of the wet column southward, east, north along the way by the splice room, west under the telephone's conduits and the ducts, into the chase
H4, L4, D3 = 292.13, 290.62, A7 + ', part plan SL-4, detail 3 ("drop tight under telephone ducts")'
V4 = [(39.68, 63.08, H4), (40.15, 62.61, None), (None, 60.15, None), (27.72, None, None), (None, 78.9, None), (None, 80.4, L4), (None, 81.35, None), (54.35, None, None), (None, 80.675, None), (56.3, None, None), (None, None, 288.6), (87.3, None, None), (None, None, CS)]
pipe('4" soil of the restrooms of corridor no. 4', 'S', 4, [(56.7, 80.675, CS), (87.5, None, None)], src=D3, begin='plug', end='plug')
pipe('2 1/2" vent to the restrooms of corridor no. 4', 'V', 2.5, V4, src=D3 + ' (3" on the plan, 2 1/2" in the detail)', r=1.0, close=True)
pipe('3/4" hot water to the restrooms of corridor no. 4', 'HW', .75, [(40.88, 63.43, H4), (41.45, 62.86, None), (None, 59.02, None), (26.58, None, None), (None, 78.9, None), (None, 80.4, L4), (None, 82.6, None), (55.02, None, None), (None, 82.2, None), (None, None, 290.15), (None, 80.43, None), (56.7, None, None), (None, None, 286.6), (87.0, None, None)], ins=.5, src=D3, end='plug', r=1.0, close=True, valves=[gate(3, 3.4, U_, 'HW-B2-WC', 'hot water to the restrooms of corridor no. 4')])
pipe('2" cold water to the restrooms of corridor no. 4', 'CW', 2, [(40.98, 61.88, H4), (None, 59.42, None), (26.98, None, None), (None, 78.9, None), (None, 80.4, L4), (None, 82.2, None), (54.68, None, None), (None, 80.94, None), (58.183, None, None), (None, None, HV), (66.883, None, None), (67.083, 80.74, None), (70.383, None, None), (70.583, 80.94, None), (86.233, None, None)], ins=.5, src=D3, end='plug', r=1.0, close=True, valves=[gate(2, 2.2, U_, 'CW-B2-WC', 'cold water to the restrooms of corridor no. 4')])
pipe('3/4" hot water circulation from the restrooms of corridor no. 4', 'HWC', .75, [(52.5, 82.6, L4), (None, None, L4 - .4), (None, 81.75, None), (None, None, L4), (27.38, None, None), (None, 80.4, None), (None, 78.9, H4), (None, 59.8, None), (40.5, None, None), (None, 63.9, None), (40.88, 64.28, None)], ins=.5, src=D3, r=1.0, fits=[[3, 1.6, 'check']], valves=[gate(3, 2.7, U_, 'HWC-B2-WC', "the circulation of corridor no. 4's restrooms")])
# ================================================================ each fixture's branches: from the plate on the wall (or the closet's back) straight through the wall into its chase
UD = {'sec': D4, 'men': D2, 'row': D3}; TIES = []; FIXTURES = []
def rough(D, ax, face, s, a, b, main, vent, cw, hw, closets=(), urinals=(), basins=(), waste=None):
    """ax: 'n': the chase runs north, its faces at an E; 'e': the other way.  face, s, a, b: the wall's face, the planes of the drains and vents, of the cold and of the hot water; main, vent, cw, hw: how high those lie.  closets (name, place, the flush valve's side), with the place of its vent (None: another's is near);
    urinals the same; basins (name, place, the cold tap's side, the place its waste goes down at (the same), False: on a riser that stands there)"""
    at = (lambda p, n, el: (p, n, el)) if ax == 'n' else (lambda p, n, el: (n, p, el)); src = D + '; P-A-1 rev 6, fixture connection schedule'
    for nm, n, g, v in closets:
        pipe(f'4" soil, {nm}', 'S', 4, [at(face, n, CS), at(s, n, CS)], src=src); pipe(f'1 1/4" cold water, {nm}', 'CW', 1.25, [at(a, n + g * 4.75 / 12, HV), at(face, n + g * 4.75 / 12, HV)], src=src)
        if v: pipe(f'1 1/2" vent, {nm}', 'V', 1.5, [at(s, v, main), at(s, v, vent)], src=src)
    for nm, n, g, v in urinals:
        k = n + g * 4.75 / 12; pipe(f'2" waste, {nm}', 'W', 2, [at(face, n, waste[0]), *([at(s, n, waste[0])] if abs(waste[0] - main) < 1e-3 else [at(s, n, waste[0]), at(s, n, main)])], src=src, r=1.0); pipe(f'1" cold water, {nm}', 'CW', 1, [at(a, k, cw), at(a, k, HU), at(face, k, HU)], src=src, r=1.0)
        if v: pipe(f'1 1/2" vent, {nm}', 'V', 1.5, [at(s, v, main), at(s, v, vent)], src=src)
    for nm, n, g, v in basins:
        c, h = n + g / 3, n - g / 3; w = n if not v else v
        if v is not False: pipe(f'1 1/2" waste and vent, {nm}', 'W', 1.5, [at(s, w, main), at(s, w, vent)], src=src)
        pipe(f'1 1/2" waste, {nm}', 'W', 1.5, [at(face, n, BW), *([at(s, n, BW)] if abs(w - n) > 1e-3 else []), at(s, w, BW)], src=src, r=1.0)
        pipe(f'1/2" cold water, {nm}', 'CW', .5, [at(a, c, cw), at(a, c, BS), at(face, c, BS)], src=src, r=1.0); pipe(f'1/2" hot water, {nm}', 'HW', .5, [at(b, h, hw), at(b, h, BS), at(face, h, BS)], src=src, r=1.0)
n_ = lambda T, what, k: f'{what} {k} of {T}'
T = "B2's security toilet"; rough(D4, 'n', 34 + 11 / 12, 33.65, 34.03, 34.4, CS, 288.6, HV, 286.6, [(n_(T, 'closet', 1), 125.9, 1, None), (n_(T, 'closet', 2), 123.2, 1, 122.3), (n_(T, 'closet', 3), 120.6, 1, 120.15)], (), [(n_(T, 'basin', k + 1), n, -1, False if k == 2 else None) for k, n in enumerate((117.75, 115.75, 113.5))])
pipe(f'1 1/2" vent, {n_(T, "closet", 1)}', 'V', 1.5, [(33.65, 125.45, CS), (None, None, 289.2), (None, 122.75, None)], src=D4, r=1.0)
rough(D4, 'n', 45 + 2 / 12, 45.95, 45.74, None, CH, 289.2, 287.0, None, (), [(n_(T, 'urinal', 1), 125.9, -1, None), (n_(T, 'urinal', 2), 123.85, -1, 124.25), (n_(T, 'urinal', 3), 121.7, -1, None)], waste=(CH,))
pipe(f'1 1/2" vent, {n_(T, "urinal", 1)}', 'V', 1.5, [(45.95, 125.5, CH), (None, None, 289.2), (None, 122.75, None)], src=D4, r=1.0); pipe(f'1 1/2" vent, {n_(T, "urinal", 3)}', 'V', 1.5, [(45.95, 121.3, CH), (None, None, 288.6)], src=D4)
T = "B2's restrooms off corridor no. 4"; rough(D3, 'e', 81 + 5 / 12, 80.675, 80.94, 80.43, CS, 288.6, HV, 286.6, [(n_(T, 'closet', 4), 77.65, -1, 78.1), (n_(T, 'closet', 5), 74.5, -1, 74.95), (n_(T, 'closet', 6), 66.65, -1, 66.2), (n_(T, 'closet', 7), 63.95, -1, 64.4)], [(n_(T, 'urinal', 4), 80.7, -1, None)],
    [(n_(T, 'basin', k), e, 1, None) for k, e in (('M1', 85.55), ('M2', 83.55), ('X1', 71.5), ('W1', 61.1), ('W2', 59.05))], waste=(CH + .275,))
pipe(f'1 1/2" vent, {n_(T, "urinal", 4)}', 'V', 1.5, [(81.1, 80.675, CS), (None, None, 288.6)], src=D3)
T = "B2's men's toilets"; NS = (52.69, 50.06, 47.4, 44.8, 42.2, 39.6); NB = (52.8, 50.65, 48.5, 46.35, 44.2, 42.05)
rough(D2, 'n', 169, 169.74, 169.479, None, CS, 288.6, HV, None, [(n_(T, 'closet', 8 + k), n, -1, None if k == 5 else n - .45) for k, n in enumerate(NS)])
rough(D2, 'n', 154 + 2 / 12, 153.055, 153.66, None, CS, 288.6, HV, None, [(n_(T, 'closet', 14 + k), n, 1, 47.85 if k == 2 else None) for k, n in enumerate(NS)])
rough(D2, 'n', 152.5, 153.055, 153.66, 152.905, CS, 288.6, HV, 286.6, (), (), [(n_(T, 'basin', k + 1), n, 1, {0: 52.3, 5: 41.7}.get(k)) for k, n in enumerate(NB)])
rough(D2, 'n', 140 + 11 / 12, 140.055, 140.255, 140.46, CH, 288.6, 286.6, 287.2, (), (), [(n_(T, 'basin', k + 7), n, -1, 52.3 if k == 0 else None) for k, n in enumerate(NB)])
rough(D2, 'e', 30 + 2 / 12, SS, SC, SH, CH + .25, 289.0, 286.6, 287.2, (), [(n_(T, 'urinal', 5 + k), 166.7 if k == 1 else round(168.75 - 2.07 * k, 4), -1, None if k == 0 else 167.05 if k == 1 else round(169.05 - 2.07 * k, 4)) for k in range(7)], [(n_(T, 'basin', 13 + k), e, 1, False if k == 4 else None) for k, e in enumerate((151.1, 148.8, 146.5, 144.3, 142.1))], waste=(CH + .25,))
# the water hammer arrestors at the heads of the branches ("see schedule on dwg. no. P-A-1": Zurn Shoktrol, by the branch's size): a shut cylinder on the line, 9" high (ASSUMED)
for nm, e, m, el, z in (("the security toilet", 34.03, 125.1, HV, 2), ("the security toilet's urinals", 45.74, 124.9, 287.0, 1.25), ("the restrooms of corridor no. 4", 60.083, 80.94, HV, 2), ("the men's toilets, west", 169.479, 53.1, HV, 2), ("the men's toilets, middle", 153.66, 52.6, HV, 2), ("the men's toilets, east", 140.255, 53.2, 286.6, 1.25), ("the men's toilets, south", 162.8, SC, 286.6, 1.5)):
    pipe(f'water hammer arrestor of {nm}', 'CW', z, [(e, m, el), (None, None, el + .9)], src='P-A-7 rev 7: "water hammer arrestor, see schedule on dwg. no. P-A-1"', end='plug')
# ================================================================ the pump room's mains: from column 1109 west over the rooms to the rack by the corridor, with the 4" vent and the 3/4" circulation "up" by the duct space, north along the storage's wall and out
RK = A7 + ': "rack piping", "for cont. see below grade dwgs."'; D, TOP = 291.58, 292.165; W0, W1 = 38.0, 47.0      # (under B1's 3" waste between W0 and W1, over the ducts else)
def rack(name, sys, size, start, m, e, ins, el, step=False, n=210.4):      # el: what it lies at on the wall; step: down to it before the wall's strut, else where it turns north
    a, b = TOP - D, HI - D; P = [*start, *([(W0 - b, m, None), (W0, None, D)] if step else []), (W1, start[-1][1] if size in (4, .75) else m, None), (W1 + a, m, TOP), (e, None, None), *([(None, 200, None), (None, 200 + TOP - el, el)] if step else [(None, None, el)]), (None, n, None)]; pipe(name, sys, size, P, ins=ins, src=RK, end='blind', r=1.0)
HI = 292.03; rack('2" cold water of the rack', 'CW', 2, [(14.83, 177.63, HI), (15.75, None, None), (None, 165.1, None)], 165.1, 107.56, 1, 291.95, True); rack('1 1/4" hot water of the rack', 'HW', 1.25, [(12.23, 177.63, HI), (None, 164.4, None)], 164.4, 107.96, .5, 291.95, True)
rack('4" vent of the rack', 'V', 4, [(30.8, 157.9, UP), (None, None, D), (None, 163.25, None)], 163.1, 107.66, 0, 291.4); rack('3/4" hot water circulation of the rack', 'HWC', .75, [(31.7, 157.9, UP), (None, None, D), (None, 162.9, None)], 162.35, 108.02, .5, 291.4, n=209.9)
# ================================================================ the drains of B1's rooms, under its slab: on to SL-2's stack
D1 = A7 + ': "3" W. up to F.D."'
S0 = 291.915; W = [(39.41, 152.3), (39.41, 168.8), (38.41, 169.8), (23.4, 169.8), (22.4, 170.8), (22.4, 188.0), (21.4, 189.0), (11.6, 189.0)]; P = [(39.41, 145.18, S0 - .33), (None, 151.9, S0 - .30)]; el = S0
for k, (e, m) in enumerate(W):
    if k: el += math.dist(W[k - 1], (e, m)) * PITCH
    P.append((e, m, el))
M = pipe('3" waste of B1 to SL-2', 'W', 3, [*P, (None, None, el - .55), (11.0, None, None), (None, None, UP)], src=D1, end='blind', r=1.0)
def fd(k, P, a, pts, trap, name):
    """a floor drain of B1's: from the line P at a, level but for the pitch, a trap in it, up; k: which"""
    q, el, p = [], on(P, *a), a
    for e, m in [a, *pts]: el += math.dist(p, (e, m)) * PITCH; p = (e, m); q.append((e, m, el))
    return pipe(f'3" waste of B1, {name}', 'W', 3, [*q, (None, None, UP)], src=D1, end='blind', r=1.0, fits=[[trap[0], trap[1], 'trap']])
B0 = fd(0, M, (39.41, 167.9), [(49.0, 167.9), (49.9, 168.8), (49.9, 172.0)], (2, 1.6), 'floor drain by 1105'); B1 = fd(1, M, (39.41, 165.2), [(37.9, 166.71), (35.7, 166.71), (35.7, 168.4)], (2, .85), 'floor drain by 1106')
B2 = fd(2, M, (28.4, 169.8), [(28.4, 178.5), (27.5, 179.4)], (0, 7.7), 'floor drain in the pump room, west'); B3 = fd(3, M, (22.4, 173.5), [(16.5, 173.5)], (0, 5.15), 'floor drain in the pump room, east')
# their vents: up between B1's beams where the sheet takes them on over the other pipes (the last one's line to its neighbour would lie in the waste main: up by itself, ASSUMED)
y = on(B0, 49.9, 171.0); pipe('1 1/2" vent of B1, the first drain', 'V', 1.5, [(49.9, 171.0, y), (52.2, None, None), (None, 173.9, None), (None, None, UP)], src=D1 + ', "1 1/2" V. up"', end='blind')
y = on(B1, 37.5, 166.71); pipe('1 1/2" vent of B1, the second drain', 'V', 1.5, [(37.5, 166.71, y), (None, None, 292.95), (None, 161.0, None), (40.5, None, None), (None, None, UP)], src=D1 + ', "1 1/2" V. up"', end='blind')
y = on(B2, 28.4, 174.9); pipe('1 1/2" vent of B1, the third drain', 'V', 1.5, [(28.4, 174.9, y), (35.1, None, None), (None, None, UP)], src=D1 + ', "1 1/2" V. up"', end='blind', r=1.0)
y = on(B3, 18.6, 173.5); pipe('1 1/2" vent of B1, the fourth drain', 'V', 1.5, [(18.6, 173.5, y), (None, None, 292.9), (None, 174.1, None), (18.0, None, None), (None, None, UP)], src=D1 + ', "1 1/2" V. up"', end='blind', r=1.0)
y = on(M, 12.6, 189.0); pipe('2" vent of B1, the last drain', 'V', 2, [(12.6, 189.0, y), (None, 195.8, None), (27.3, None, None), (None, 196.7, None), (None, None, UP)], src=D1 + ', "2" V. up"', end='blind', r=1.0)
# ================================================================ column 903: the janitor's closet as B3's, one floor up; its lines go no higher here, but north under the ducts to column 603 ("set down under duct"), the waste from a trap under B1
JA = A7 + ' (its details, P-A-17, not at hand: ASSUMED as B3\'s)'; FZ = C - 20.77; LL, LH = 290.55, 290.82; A6R = A7 + ': "3" V., 3/4" C.W., H.W., H.W.C. up"'; W9 = lambda n: round(291.596 + (n - 95.133) / 96, 4)      # (v2.22.11: over corridor #3's ceiling, under the telephone company's conduits, west of TX S7-1A, whose duct fills the room over the ceiling east of there; before it they hung under the duct, below the ceiling's tile)
pipe('3" waste by column 903, B2', 'W', 3, [(128.08, 80.88, 283.9), (None, None, 291.452), (128.483, 81.283, None), (None, 88.53, W9(88.53)), (134.083, None, None), (None, 98.6, W9(98.6)), (132.0, 100.683, W9(100.9)), (None, 126.125, W9(126)), (None, None, UP)], src=A7 + ': "3" W. dn."', end='blind', r=1.0, fits=[[6, 24.5, 'trap']])
pipe('3" vent by column 903, B2', 'V', 3, [(128.143, 81.53, 283.9), (None, None, 291.6), (None, 88.95, None), (133.633, None, None), (None, 97.9, None), (None, 98.5, 291.935), (None, 98.95, None), (135.5, None, None), (None, 121.1, None), (None, None, UP)], src=A6R, end='blind', r=1.0, close=True)
pipe('1" cold water, the janitor\'s closet, B2', 'CW', 1, [(128.0, 81.9, 283.9), (None, None, 288.0)], src=A7); pipe('1" hot water, the janitor\'s closet, B2', 'HW', 1, [(128.38, 81.78, 283.9), (None, None, 288.0)], src=A7)
pipe('3/4" cold water to column 603', 'CW', .75, [(128.0, 81.9, 288.35), (None, None, 288.8), (127.873, 82.1, None), (None, None, LL), (None, 85.463, None), (None, None, 291.9), (134.533, None, None), (None, None, 291.56), (None, 123.2, None), (133.5, None, None), (None, None, UP)], ins=.5, src=A6R, end='blind', joins='1" cold water, the janitor\'s closet, B2', r=1.0, valves=[gate(7, 21.1, U_, 'CW-B2-603', 'cold water to column 603')])
pipe('3/4" hot water to column 603', 'HW', .75, [(128.38, 81.78, 288.35), (None, None, 289.3), (128.113, 82.047, None), (None, None, LL), (None, 85.733, None), (127.873, None, None), (None, None, 291.9), (134.833, None, None), (None, None, 291.56), (None, 122.2, None), (None, None, UP)], ins=.5, src=A6R, end='blind', joins='1" hot water, the janitor\'s closet, B2', r=1.0, valves=[gate(8, 21.9, U_, 'HW-B2-603', 'hot water to column 603')])
pipe('3/4" hot water circulation from column 603', 'HWC', .75, [(134.833, 99.5, 291.56), (None, None, 291.89), (135.15, None, None), (None, 101.5, None), (None, 101.9, 291.56), (None, 119.0, None), (None, 119.4, 291.89), (None, 119.9, None), (None, None, UP)], ins=.5, src=A6R, end='blind', r=1.0, fits=[[4, 3.6, 'check']], valves=[gate(4, 4.9, U_, 'HWC-B2-603', "column 603's circulation")])
pipe('1" cold water, the mop basin of B2', 'CW', 1, [(128.0, 81.9, 287), (None, FZ, None)], src=JA, r=1); pipe('1" hot water, the mop basin of B2', 'HW', 1, [(128.38, 81.78, 286.74), (None, 82.12, None), (C + 23.7467, None, None), (None, None, 287), (None, FZ, None)], src=JA, r=1)
pipe('3" waste of the mop basin, B2', 'W', 3, [(C + 24.083, C - 19.208, 284.07), (None, None, 282.36), (127.765, 83.4, None), (None, None, 282.96), (None, C - 22.7 + .318, None), (128.08, 80.88, None)], src=JA, r=1)
# ---- the 4" soil of 1974 (bulletin A-372: "4" S. up, offset & dn"): from B1's slab over to column 1004, 45 degrees, down onto B3's
pipe('4" soil of 1974, B2', 'S', 4, [(111.95, 53.6, 283.93), (None, None, 291.76), (110.215, 55.335, 291.77), (107.95, None, 291.78), (None, None, UP)], src=A7 + ' (1-9-74, bulletin A-372): "4" S. up, offset & dn"', r=1.0, end='blind')
# ================================================================ the hose bibb at the cold water by 1109 (P-A-7: "3/4" H.B.")
pipe('3/4" cold water to the hose bibb by column 1109, B2', 'CW', .75, [(14.83, 177.63, 287.5), (None, 178.5, None), (None, None, 287.075)], src=A7 + ': "3/4" H.B."', r=1.0)
for q in OUT:   # (v2.23.4: B1's go on from there)
    if q['pts'][-1][1] > 293.9 and q.get('end') == 'blind': q.pop('end')
    if re.match(r'.*vent of (B1, the (third|fourth|last) drain|floor drain [12])|3/4" hot water circulation of the rack', q['name']): q['close'] = True      # (up through the pump room's floor in a hole alone)
    if q['name'].startswith('3" waste of B1') and q['pts'][-1][1] > 295: q['pts'][-1][1] = 293.862      # (into the body of B1's floor drain)
    if q['name'] == '3" waste by column 903, B2': q['pts'][-1][1] = 293.75      # (into the drain of the mop receptor)
json.dump(dict(src='tools/plans/b2_plumb.py', pipes=OUT, bibbs=[dict(n='by column 1109, B2', at=[C - 14.83, 287.0, C - 178.5], way=[0, 0, -1], id='HB-1109-B2', sheet=A7, lv='b2')]), open(f'{ROOT}/b2_plumb.json', 'w', newline='\n'), indent=1); print(len(OUT), 'pipes,', n, "of them B3's risers on up")
