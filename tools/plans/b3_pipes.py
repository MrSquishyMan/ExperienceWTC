"""v2.21.3: B3's pipes of the heating, ventilating and air conditioning -> data/tower_a/b3_pipes.json (rows as b6_pipes.json's, built with them by src/building/b6_pipes.ts): python tools/plans/b3_pipes.py (after b4_pipes.py)
M-A-10 rev 9: every riser of B4's on up; the 16" chilled water lines to the Northeast Plaza Building, which leave their risers here and go out through the north wall; WTC-546's 10" auxiliary cooling water lines and their 2" expansion line,
from the refrigeration plant in through the south wall by 346 - 348 (M-K-9 rev 16, section K-11: "c. l. el. 7'-8 1/2"" over El 274), through the corridor and up by 705; PATH's exhaust's steam and its nozzle.  Blanked over B2's floor until its own round.
Points: x, El, z.  The plumbing's: b3_plumb.json (v2.21.4)."""
import json, math, os
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'tower_a')); OUT = []; C = 103.583; FROM, UP = 275.2, 285.2
HVAC = ('CHWS-L', 'CHWR-L', 'CHWS-H', 'CHWR-H', 'LPS', 'LPR', 'HPS', 'HPR', 'ACWS', 'ACWR')
def pipe(name, sys, size, pts, ins=0, valves=(), src='', **k):
    """points: E, N, El (None: as before)"""
    P = []; last = [None] * 3
    for e, n, el in pts: last = [last[0] if e is None else round(C - e, 4), last[1] if el is None else round(float(el), 4), last[2] if n is None else round(C - n, 4)]; P.append(last)
    assert not any(a == b for a, b in zip(P, P[1:])), name
    OUT.append(dict(name=name, sys=sys, size=size, ins=ins, pts=P, valves=[dict(v) for v in valves], red=[], src=src, **k))
gate = lambda leg, at, up, id, label, open=True: dict(leg=leg, at=at, up=up, id=id, label=label, open=open)
E_, W_, N_, S_ = [1, 0, 0], [-1, 0, 0], [0, 0, -1], [0, 0, 1]; M = 'M-A-10 rev 9'
# ---- B4's risers on up
NEP = 'Northeast Plaza'; n = 0
for q in json.load(open(f'{ROOT}/b4_pipes.json'))['pipes']:
    if q['sys'] not in HVAC or NEP in q['name'] or 'PATH' in q['name']: continue
    for p in (q['pts'][0], q['pts'][-1]):
        if p[1] < 273.8: continue
        nm = q['name'].replace(', B4', ''); close = nm.startswith(('6" LPS riser LPS-1', '3" LPR riser LPR-1')); n += 1
        if nm.startswith('12" low pressure condensate'):      # (v2.23.3, M-A-117 rev 6, M-A-148 rev 7: 12" under the anchor at El 274, 10" over it)
            pipe('10" LPR riser LPR-1 of the steam shaft, B3', 'LPR', 10, [(C - p[0], C - p[2], p[1] + .3), (None, None, UP)], ins=1.5, src='M-A-117 rev 6, M-A-148 rev 7: "10"" over the anchor at El 274', end='blind', joins=q['name']); continue
        pipe(nm + ', B3', q['sys'], q['size'], [(C - p[0], C - p[2], p[1]), (None, None, UP)], ins=1 if nm.startswith('6" LPS') else q['ins'], src=M + ': up', end='blind')
# ---- the 16" chilled water lines to the Northeast Plaza Building ("DN": from it down to the machine rooms): each turns east over its riser, the return over the supply (the sheet breaks it off over the other), north by 142 and out (heights ASSUMED)
b4 = {q['name']: q for q in json.load(open(f'{ROOT}/b4_pipes.json'))['pipes']}
for s, el in (('CHWR-L', 281.2), ('CHWS-L', 279.2)):
    q = b4[f'16" {s} to the {NEP} Building, B4']; p = q['pts'][-1]; pipe(f'16" {s} to the {NEP} Building, B3', s, 16, [(C - p[0], C - p[2], FROM), (None, None, el), (66.4, None, None), (None, 2 * C + 3.247, None)], ins=1.3, src=M + ': "CHWR-L S7-2, CHWS-L S7-2, dn"', end='blind', **({'nomark': [1]} if s == 'CHWS-L' else {}))   # (v2.21.10: the supply's first level leg lies 1/8" from the wall: no arrows about it)
# ---- WTC-546: 10" ACWS-1 and ACWR-1, 2" expansion line "E".  In the corridor they lie on its low ceiling (+7'-1 1/2"), whose lights have shallow boxes there (b3_ceiling.py: ASSUMED)
H = 274 + 7 + 8.5 / 12; K9 = M + ", M-K-9 rev 16 (7-31-73, WTC-546): section K-11, \"c. l. el. 7'-8 1/2\"\""; SO = -3.247; XS, XR, XE = 103.2, 101.87, 104.45
pipe('10" ACWS-1', 'ACWS', 10, [(158.0, SO, H), (None, 11.8, None), (XS, None, None), (None, 104.6, None), (97.5, None, None), (94.7, 106.8, None), (None, None, UP)], src=K9, begin='blind', end='blind')
pipe('10" ACWR-1', 'ACWR', 10, [(156.4, SO, H), (None, 10.0, None), (XR, None, None), (None, 103.2, None), (96.3, None, None), (93.2, 106.8, None), (None, None, UP)], src=K9, begin='blind', end='blind')
pipe('2" expansion line of the auxiliary cooling water', 'EXP', 2, [(159.3, SO, H), (None, 12.9, None), (XE, None, None), (None, 104.1, None), (None, None, 282.265), (94.3, None, None), (91.5, 106.9, None), (None, None, UP)], src=K9 + '; M-A-10: "2" expansion line"', begin='blind', end='blind')
# ---- WTC-581.00 (Joseph R. Loring, 6-20-88; the user, 2026-12-30), M-3, M-5, M-7: a second pair, 10" ACWS-1A and ACWR-1A: out of closet C-35 on B2 into Stairway B, down through its landing, "15"" under B2's slab, east over the women's
#      room, south through the core's "unoccupied space" and out between columns 312 and 315 to the refrigeration room.  No string but the 15": the plan fitted to 21 core columns (a foot).  ASSUMED: at WTC-546's height (7'-8 1/8" over the floor, a third of an inch less, clear of the south wall's strut), not 15"
#      under the slab, which would cut the cased steel (its underside 1'-3" down); under B2's elevator pits and the beam below them (M-3 is a plan: it says nothing of them), there 1'-0 1/2" and south of them 2'-4" farther east, clear of VS-S5-4's duct, columns 1107 and 1207 and the 4" risers
#      by it; under VS-S5-4's duct, as the sheet has it under one farther on ("drop down below duct", "rise back up to original height"); all offsets at 45 degrees
H1, LO1, DU1 = 281.681, 278.35, 280.5; K5 = 'WTC-581.00 (6-20-88) M-3, M-7'; DN, RI = H1 - LO1, H1 - DU1; R1, R2 = math.hypot(1.05, DN), math.hypot(1.25, DN)
for s, n0, e in (('ACWS', 113.43, 51.6), ('ACWR', 111.9, 53.1)):
    pipe(f'10" {s}-1A', s, 10, [(91.28, n0, UP), (None, None, H1), (e, None, None), (None, 84.6, None), (e - 1.05, 84.6 - R1, LO1), (None, 59.7, None), (e - 2.3, 59.7 - R2, H1), (None, 36.9, None), (None, 36.9 - RI, DU1), (None, 30.7, None), (None, 30.7 - RI, H1), (None, SO, None)], src=K5, begin='blind', end='blind')
    # (v2.22.11, the user: "super long drain lines ... make it more normal": WTC-581 wants "1" drain piping, run to nearest floor drain", and no sheet has a floor drain on B3: a drain valve right under the main, its hose end plugged, in place of a pipe down to the floor that led nowhere; ASSUMED)
    pipe(f'1" drain of {s}-1A', s, 1, [(89.12, n0, H1), (None, None, H1 - 1.25)], src=K5 + ': "1" drain piping, run to nearest floor drain": B3 has none, so a hose is put to its valve (ASSUMED)', valves=[gate(0, .82, E_, f'{s}-1A-D', f'drain of {s}-1A', False)], end='plug')
def off(a, b, e): t = (a[0] - e) / (a[0] - b[0]); return e, a[1] + (b[1] - a[1]) * t
for s, a, b, e, to, el in (('ACWS', (97.5, 104.6), (94.7, 106.8), 96.6, 93.6, 280.75), ('ACWR', (96.3, 103.2), (93.2, 106.8), 95.4, 91.9, 280.75)):
    x, y = off(a, b, e); pipe(f'3" outlet of {s}-1', s, 3, [(x, y, H), (None, None, el), (to, None, None)], src=M + ': "3""', valves=[gate(1, 1.7, N_ if s == 'ACWS' else S_, f'{s}-1-3', f'3" outlet of {s}-1, for a later connection', False)], end='blind')
# ---- PATH's exhaust's steam: "2" LPS up & dn", "1/2" LPS to sprinkler nozzle in duct" (its height ASSUMED)
p = b4['2" low pressure steam of PATH\'s exhaust']['pts'][0]; e, m = C - p[0], C - p[2]
pipe('2" low pressure steam of PATH\'s exhaust, B3', 'LPS', 2, [(e, m, FROM), (None, None, 281.3), (6.63, None, None), (None, 69.9, None), (None, None, UP)], ins=1, r=1.0, close=True, src=M + ': "2" LPS up & dn"; over to its place on M-A-11, clear of the shaft\'s wall on B2 and, 10" south of the sheet\'s mark, of its access door A-28 (A-A-14)', end='blind')
pipe('1/2" low pressure steam to the nozzle in PATH\'s exhaust', 'LPS', .5, [(e, m, 280.4), (None, m + .42, None), (4.4, None, None)], src=M + ': "1/2" LPS to sprinkler nozzle in duct" (its height ASSUMED)', end='spill', valves=[])
for q in OUT:   # (v2.22.3: B2's go on from there)
    if q['pts'][-1][1] > 283.8: q.pop('end', None)
    if q['pts'][0][1] > 283.8: q.pop('begin', None)
json.dump(dict(src='tools/plans/b3_pipes.py', pipes=OUT), open(f'{ROOT}/b3_pipes.json', 'w', newline='\n'), indent=1); print(len(OUT), 'pipes,', n, "of them B4's risers on up")
