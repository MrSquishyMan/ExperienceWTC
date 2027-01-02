"""v2.22.3: B2's pipes of the heating, ventilating and air conditioning -> data/tower_a/b2_pipes.json (rows as b6_pipes.json's, built with them by src/building/b6_pipes.ts): python tools/plans/b2_pipes.py (after b3_pipes.py)
M-A-11 rev 7 (7-31-73): every riser of B3's on up; the 2 1/2" condensate line out of B1 to the steam shaft; the 6" steam and 2 1/2" condensate of LPS-1 and LPR-1, which move from shaft S7-19 to their place north of it; the 4" auxiliary cooling water lines ACWS-3
and ACWR-3 by the south wall (revision 7); PATH's exhaust's 2" steam with a 1/2" line to the open sprinkler head over each access door.  WTC-581.00 M-7 (Loring, 6-20-88): ACWS-1A and ACWR-1A from Stairway B's landing into closet C-35.
The sheets have places, no heights but M-7's: ASSUMED under B1's encased steel (El 292.40), over the ducts where they cross.  Blanked over B1's floor until its own round.  Points: x, El, z.  The plumbing's: b2_plumb.json."""
import json, os
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'tower_a')); OUT = []; C = 103.583; FROM, UP = 285.2, 295.2; M = 'M-A-11 rev 7'
HVAC = ('CHWS-L', 'CHWR-L', 'CHWS-H', 'CHWR-H', 'LPS', 'LPR', 'HPS', 'HPR', 'ACWS', 'ACWR', 'EXP')
def pipe(name, sys, size, pts, ins=0, valves=(), src='', **k):
    """points: E, N, El (None: as before)"""
    P = []; last = [None] * 3
    for e, n, el in pts: last = [last[0] if e is None else round(C - e, 4), last[1] if el is None else round(float(el), 4), last[2] if n is None else round(C - n, 4)]; P.append(last)
    assert not any(a == b for a, b in zip(P, P[1:])), name
    OUT.append(dict(name=name, sys=sys, size=size, ins=ins, pts=P, valves=[dict(v) for v in valves], red=[], src=src, **k))
OWN = ('LPS riser LPS-1', '3" LPR riser LPR-1', 'LPR riser LPR-2', 'ACWS-3', 'ACWR-3', 'ACWS-1A', 'ACWR-1A', 'PATH', 'Northeast')   # (which do more here than go straight on)
B3 = json.load(open(f'{ROOT}/b3_pipes.json'))['pipes']; n = 0
def end(part):
    q = next(q for q in B3 if part in q['name'] and max(p[1] for p in (q['pts'][0], q['pts'][-1])) > 283.8); p = max((q['pts'][0], q['pts'][-1]), key=lambda p: p[1]); return C - p[0], C - p[2], p[1]
# (v2.23.3, M-A-117 rev 6, M-A-148 rev 7: the expansion joints right under the anchors at El 294)
JOINT = {'12" HPS riser 1': (5.9, 'slip', 'EJ-15, a 12" slip joint (ADSCO type P, without base), 1" each way'), '12" HPS riser 2': (5.9, 'slip', 'EJ-21, a 12" slip joint (ADSCO type P, without base), 1" each way'), '10" LPR riser LPR-1 of the steam shaft': (4.9, 'bellows', 'EJ-35, a 10" bellows joint')}
for q in B3:
    if q['sys'] not in HVAC or any(o in q['name'] for o in OWN): continue
    for p in (q['pts'][0], q['pts'][-1]):
        if p[1] < 283.8: continue
        nm = q['name'].replace(', B3', ''); n += 1; pipe(nm + ', B2', q['sys'], q['size'], [(C - p[0], C - p[2], p[1]), (None, None, UP)], ins=2.06 if nm.startswith('12" HPS') else q['ins'], src=M + (': up; M-A-117 rev 6, M-A-148 rev 7: ' + JOINT[nm][2] if nm in JOINT else ': up'), end='blind', **(dict(fits=[[0, *JOINT[nm][:2]]]) if nm in JOINT else {}))   # (the two coverings a little thinner beside a gusset of B1's steel between them)
# ---- 2 1/2" condensate: down out of B1 in the storage, south and east under the beams (over VS S7-3's duct), over corridor no. 2's ceiling into the steam shaft: it falls all the way to its riser
e, m, el = end('LPR riser LPR-2'); HI, LO = 292.22, 291.8
pipe('2 1/2" LPR riser LPR-2, B2', 'LPR', 2.5, [(176.5, 177.25, 294.55), (None, None, HI), (None, 157.42, None), (None, 157.0, LO), (None, 154.5, None), (e, None, None), (None, m, None), (None, None, el)], src=M + ': "2 1/2" LPR up"', begin='blind')
# ---- LPS-1 and LPR-1: out of shaft S7-19, north along its west side, up by N 161 (the condensate over the steam and over return RA S7-10)
e, m, el = end('LPS riser LPS-1'); pipe('6" LPS riser LPS-1, B2', 'LPS', 6, [(e, m, el), (None, None, 291.55), (44.0, None, None), (None, 162.41, None), (42.2, None, None), (None, None, UP - .4)], ins=1, r=1.0, close=True, src=M + ': "6"", up', end='blind')
e, m, el = end('3" LPR riser LPR-1'); pipe('2 1/2" LPR riser LPR-1, B2', 'LPR', 2.5, [(e, m, el + .3), (None, None, 292.14), (43.4, None, None), (None, 156.6, None), (40.9, None, None), (None, 162.35, None), (None, None, UP - .4)], src=M + ': "2 1/2"", up', end='blind', r=1.0, joins='3" LPR riser LPR-1, B3')
# ---- ACWS-3, ACWR-3 (revision 7): up by column 315, north, east, up (the sheet has them at E 24.0, where B1's beam stands: close beside it, bare, before B1's wall: v2.23.3)
for s, nr, ex in (('ACWS', 13.55, None), ('ACWR', 12.6, 50.55)):
    e, m, el = end(s + '-3'); pipe(f'4" {s}-3, B2', s, 4, [(e, m, el), (None, None, 291.72)] + ([(ex, None, None)] if ex else []) + [(None, nr, None), (24.29, None, None), (None, None, UP)], src=M + ': "4" ACWS-3 & 4" ACWR-3 up"', end='blind', close=True)
# ---- WTC-581.00: ACWS-1A at 7'-10" and ACWR-1A at 6'-8" over the floor, one over the other: along the landing's east wall, before the closet's wall, into closet C-35, its risers 2'-2" and 3'-8" south of the first pair's return
r = next(q for q in B3 if q['name'] == '10" ACWR-1')['pts'][-1]; e1, n1 = C - r[0], C - r[2]; K = 'WTC-581.00 (6-20-88) M-7: "℄ 7\'-10" AFF", "℄ 6\'-8" AFF", risers 2\'-2" and 1\'-6" apart'
for s, h, d in (('ACWS', 284 + 7 + 10 / 12, 2 + 2 / 12 + 1.5), ('ACWR', 284 + 6 + 8 / 12, 2 + 2 / 12)):
    e, m, el = end(s + '-1A'); pipe(f'10" {s}-1A, B2', s, 10, [(e, m, el), (None, None, h), (None, 109.62, None), (95.66, None, None), (None, n1 - d, None), (e1, None, None), (None, None, UP)], src=K + ' (its elbows of the short radius: ASSUMED)', end='blind', r=1.0)
# ---- PATH's exhaust's steam: "2" LPS", "pitch"; a 1/2" line over the duct's covering and down through its top to each open head ("standard open sprinkler head in top of B.I. duct")
e, m, el = end("PATH's exhaust"); HL = 291.4; SP = 'section 284-1'
pipe('2" low pressure steam of PATH\'s exhaust, B2', 'LPS', 2, [(e, m, el), (None, None, HL), (7.45, None, None), (None, 33.3, None), (12.66, 28.09, None), (None, 7.25, None), (32.7, None, None)], ins=1, src=M + ': "2" LPS"', end='blind')
for k, (at, to, top, inn) in enumerate((((7.45, 66.4), (4.55, 66.4), 292.62, 291.75), ((7.45, 56.4), (4.55, 56.4), 292.62, 291.75), ((7.45, 47.4), (5.5, 47.4), 291.9, 291.07), ((7.45, 37.3), (4.55, 37.3), 292.62, 291.75), ((12.66, 17.7), (10.65, 17.7), 292.62, 291.75), ((12.66, 9.6), (10.65, 9.6), 292.62, 291.75), ((20.4, 7.25), (20.4, 4.87), 292.62, 291.75), ((31.8, 7.25), (31.8, 4.87), 292.62, 291.75))):
    pipe(f'1/2" low pressure steam to the head over access door {k + 1} of PATH\'s exhaust', 'LPS', .5, [(*at, HL), (None, None, top), (to[0], to[1], None), (None, None, inn)], src=f'{M}, {SP}: "standard open sprinkler head in top of B.I. duct. Typical"', end='spill')
for q in OUT:   # (v2.23.3: B1's go on from there)
    if q['pts'][-1][1] > 293.9: q.pop('end', None)
    if q['pts'][0][1] > 293.9: q.pop('begin', None)
json.dump(dict(src='tools/plans/b2_pipes.py', pipes=OUT), open(f'{ROOT}/b2_pipes.json', 'w', newline='\n'), indent=1); print(len(OUT), 'pipes,', n, "of them B3's risers on up")
