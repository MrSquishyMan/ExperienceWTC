"""v2.23.3: B1's pipes of the heating, ventilating and air conditioning -> data/tower_a/b1_pipes.json (rows as b6_pipes.json's, built with them by src/building/b6_pipes.ts): python tools/plans/b1_pipes.py (after b2_pipes.py)
M-A-12 rev 4 (7-31-73): the three steam shaft lines turn out at the ceiling, cross to the passage between 504 and 505 and go up there (S7-44); the low zone's 24" chilled water out of shaft S7-25, through the commissary and up between 904 and 905 (S7-45); the high zone's and the
auxiliary cooling water straight through; the plaza buildings' 12" out by the north wall; the steam and condensate of the garage's fresh air unit VS SL-1 and of the three hot water heaters; ACWS-3 and ACWR-3 end here with valved, plugged outlets (revision 4).
M-A-116 rev 5, M-A-117 rev 6: sizes and risers (LPR-1 is 10" over El 274).  The sheets have places, no heights: ASSUMED under the Concourse's steel (El 307.38), over the ducts where they cross.  Blanked over the Concourse's floor until its own round."""
import json, os
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'tower_a')); OUT = []; C = 103.583; UP = 311.2; M = 'M-A-12 rev 4'; U_ = [0, 1, 0]
gate = lambda leg, at, up, id, label, open=True, high=None: dict(leg=leg, at=at, up=up, id=id, label=label, open=open, **({'high': high} if high else {}))
def pipe(name, sys, size, pts, ins=0, valves=(), src='', **k):
    """points: E, N, El (None: as before)"""
    P = []; last = [None] * 3
    for e, n, el in pts: last = [last[0] if e is None else round(C - e, 4), last[1] if el is None else round(float(el), 4), last[2] if n is None else round(C - n, 4)]; P.append(last)
    assert not any(a == b for a, b in zip(P, P[1:])), name
    OUT.append(dict(name=name, sys=sys, size=size, ins=ins, pts=P, valves=[dict(v) for v in valves], red=[], src=src or M, **k))
B2 = json.load(open(f'{ROOT}/b2_pipes.json'))['pipes']
def end(part):
    q = next(q for q in B2 if part in q['name'] and max(p[1] for p in (q['pts'][0], q['pts'][-1])) > 293.8); p = max((q['pts'][0], q['pts'][-1]), key=lambda p: p[1]); return (C - p[0], C - p[2], p[1])
# ---- straight through: the high zone's chilled water (S7-24), the auxiliary cooling water by 705 / 706
for q in B2:
    p = q['pts'][-1]
    if p[1] > 295 and any(s in q['name'] for s in ('24" CHWR-H', '24" CHWS-H', 'ACWS-1, ', 'ACWR-1, ', 'expansion line', 'ACWS-1A', 'ACWR-1A')): pipe(q['name'].replace(', B2', '') + ', B1', q['sys'], q['size'], [(C - p[0], C - p[2], p[1]), (None, None, UP)], ins=q['ins'], src=M + ': up', end='blind')
# ---- the steam shaft S7-16: high pressure steam and condensate, side by side under the Concourse's steel, east and south to S7-44
NU, SJ = 139.6, M + ': shaft S7-16, over to shaft S7-44; M-A-117 rev 6'; HI = 306.66
pipe('12" HPS riser 1, B1', 'HPS', 12, [end('HPS riser 1'), (None, None, HI), (None, 150.4, None), (103.6, None, None), (None, NU, None), (None, None, UP)], ins=2.06, src=SJ, end='blind', r=1.0, close=True)
pipe('12" HPS riser 2, B1', 'HPS', 12, [end('HPS riser 2'), (None, None, HI), (None, 148.75, None), (105.85, None, None), (None, NU, None), (None, None, UP)], ins=2.06, src=SJ, end='blind', r=1.0, close=True)
pipe('10" LPR riser LPR-1 of the steam shaft, B1', 'LPR', 10, [end('LPR riser LPR-1 of the steam shaft'), (None, None, 306.7), (None, 151.7, None), (101.9, None, None), (None, NU, None), (None, None, UP)], ins=1.5, src=SJ, end='blind', r=1.0, close=True)
# ---- shaft S7-25: the low zone's chilled water to the 7th floor
CH = 306.2; SC = M + ': shaft S7-25, over to shaft S7-45'
pipe('24" CHWS-L to the 7th floor, B1', 'CHWS-L', 24, [end('24" CHWS-L'), (None, None, CH), (None, 48.0, None), (102.62, None, None), (None, 67.35, None), (None, None, UP)], ins=1.5, src=SC, end='plug', r=1.0)
pipe('24" CHWR-L to the 7th floor, B1', 'CHWR-L', 24, [end('24" CHWR-L'), (None, None, CH), (None, 50.7, None), (105.08, None, None), (None, 67.35, None), (None, None, UP)], ins=1.5, src=SC, end='plug', r=1.0)
# ---- the plaza buildings' 12" pair: out of shaft S7-2 through the north wall, under the spandrel
for k, e1 in (('S', 107.5), ('R', 110.63)):
    a = end(f'12" CHW{k}-L'); pipe(f'12" CHW{k}-L of the plaza buildings, B1', f'CHW{k}-L', 12, [a, (None, None, 303.5), (e1, 209.6, None)], ins=1.5, src=M + ': "to plaza buildings" (N.I.C. outside the tower)', end='blind', r=1.0)
# ---- VS SL-1, the garage's fresh air: LPS-2 along the storage's ceiling to its preheat coil, LPR-2 from the coil's traps
COIL = (190.95, 183.55)
pipe('4" LPS riser LPS-2, B1', 'LPS', 4, [end('LPS riser LPS-2'), (None, None, 305.85), (None, 172.8, None), (181.0, None, None), (None, COIL[1], None), (COIL[0], None, None), (None, None, 299.2), (None, 184.2 - 1.1 / 12, None)], ins=1.5, r=1.0, src=M + ': "4" LPS", "gate valve"; into the coil\'s header through the casing (ASSUMED)', end='flange', valves=[gate(4, 1.6, U_, 'LPS-SL1', "steam to the preheat coil of VS SL-1")])
e, m, el = end('LPR riser LPR-2')
pipe('2 1/2" LPR of VS SL-1, B1', 'LPR', 2.5, [(189.7, 184.2 - 1.1 / 12, 295.7), (None, 183.58, None), (None, None, 295.05), (179.4, None, None), (None, m, None), (e, None, None), (None, None, el)], ins=1, src=M + ': "2 1/2" LPR", from the coil\'s trap to riser LPR-2 (the trap\'s place ASSUMED)', begin='flange', r=1.0, nohang=[0, 1, 2, 3, 4], posts=[[2, 3.6], [2, 8.9], [3, 3.2]], fits=[[2, 4.9, 'strainer'], [2, 6.0, 'trap']])
# ---- ACWS-3, ACWR-3: 7'-0" up, "terminate with valved outlets (plugged)"
for s in ('ACWS', 'ACWR'):
    a = end(s + '-3'); pipe(f'4" {s}-3, B1', s, 4, [a, (None, None, 295.6), (23.85, None, 296.04), (None, None, 301.0)], src=M + ': "4" ACWS-3 & ACWR-3 up thru 294\'-0" slab and terminate with valved outlets (plugged)"', end='blind', valves=[gate(2, 3.2, [1, 0, 0], f'{s}-3-B1', f'the outlet {s}-3 (plugged)', False, 20)])
json.dump(dict(src='tools/plans/b1_pipes.py', pipes=OUT), open(f'{ROOT}/b1_pipes.json', 'w', newline='\n'), indent=1); print(len(OUT), 'pipes')
