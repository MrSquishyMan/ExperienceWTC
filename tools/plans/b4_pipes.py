"""v2.20.8: B4's pipes -> data/tower_a/b4_pipes.json (rows as b6_pipes.json's, built with them by src/building/b6_pipes.ts): python tools/plans/b4_pipes.py
M-A-9 rev 7 (every riser of the machine rooms on up; the 12" condensate main across the floor), P-A-5 rev 5 (the four wet columns, the domestic lines by 1109), M-A-3 rev 7 and M-A-9 rev 7 for contract WTC-546's 4" lines by column 315
(7-31-73, dimensioned; at B5 they had been missed).  Places: the sheets laid on the model by its columns; what a sheet dimensions, from its strings.  No heights on them but WTC-546's: ASSUMED where said.  Points: x, El, z."""
import json, os
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'tower_a')); OUT = []; UP = 275.2; FROM = 265.2; IN_SLAB = 273.9; CLOSE = ('6" LPS riser LPS-1', '3" LPR riser LPR-1', '4" cold water main')   # (v2.21.1: what B3's walls stand close to ends in its slab, without a blind flange; B3's own pipes go on)
HVAC = ('CHWS-L', 'CHWR-L', 'CHWS-H', 'CHWR-H', 'LPS', 'LPR', 'HPS', 'HPR')   # (v2.21.3: these go on through B3: b3_pipes.py)
def pipe(name, sys, size, pts, ins=0, valves=(), src='', **k):
    P = []; last = [None] * 3
    for p in pts: last = [last[i] if v is None else round(float(v), 4) for i, v in enumerate(p)]; P.append(last)
    assert not any(a == b for a, b in zip(P, P[1:])), name
    OUT.append(dict(name=name, sys=sys, size=size, ins=ins, pts=P, valves=[dict(v) for v in valves], red=[], src=src, **k))
def gate(leg, at, up, id, label, open=True, high=None):
    d = dict(leg=leg, at=at, up=up, id=id, label=label, open=open)
    if high: d['high'] = high
    return d
E_, W_, N_, S_ = [1, 0, 0], [-1, 0, 0], [0, 0, -1], [0, 0, 1]
# ---- every riser that stopped at El 265.2, straight on through B3's slab
n = 0
for f in ('b6_pipes', 'b6_plumb'):
    for q in json.load(open(f'{ROOT}/{f}.json'))['pipes']:
        for p in (q['pts'][0], q['pts'][-1]):
            if q['sys'] == 'FSP' and abs(p[1] - FROM) < .01: n += 1; pipe(q['name'] + ', B4', 'FSP', 4, [(p[0], 270.25, p[2]), (None, IN_SLAB, None)], src='P-A-5 rev 5: "4" F.S.P. up & dn."; from the hose cabinet\'s tee'); continue
            if abs(p[1] - FROM) < .01 and not (q['size'] <= 1 and q['sys'] == 'CW' and False):
                n += 1; pipe(q['name'].replace(', to the building', '') + ', B4', q['sys'], q['size'], [p, (None, IN_SLAB if q['name'].startswith(CLOSE) else UP, None)], ins=.15 if 'LPS-1' in q['name'] else q['ins'],   # (LPS-1's covering is left thin where it passes B3's edge angle: ASSUMED)
                     src=('M-A-9 rev 7' if f == 'b6_pipes' else 'P-A-5 rev 5') + ': on up through this floor', **({} if q['name'].startswith(CLOSE) or q['sys'] in HVAC else dict(end='blind')))
pipe('4" fire standpipe SL-3, B4', 'FSP', 4, [(72.05, 273.333, -94.5), (None, UP, None)], src='P-A-5 rev 5: "4" F.S.P. up", Stair J-4', end='blind')
# ---- the 12" low pressure condensate return: down out of the steam shaft (LPR 1), west, south across the floor, "pitch dn.", out through the south wall.  "Insulate condensate main in accordance with specification".
# v2.20.9: M-A-9 rev 7 runs it by the plenums' wall (x -49) and out by 348; the sprinklers' contractor, who had to offset his mains over it, found it elsewhere (SP-2, "revised to suit as installed", 6-14-71; "as installed" 2-7-75):
# "12" H.V.A.C. main, EL. 7'-10"", straight south, at 130'-6" east in the south wall; SP-1 draws its way out of the shaft (up out of LPR-1's circle, west, south past column 503).  Pitch 1/8" in 10 ft (ASSUMED)
XY = [(-20.3, -40.8), (-20.3, -44.5), (-26.917, -44.5), (-26.917, 106.83)]; e = 271.865; P = [(XY[0][0], UP, XY[0][1]), (XY[0][0], e, XY[0][1])]
for (a, b), (c, d) in zip(XY, XY[1:]): e -= (abs(a - c) + abs(b - d)) / 960; P.append((c, round(e, 4), d))
pipe('12" low pressure condensate return main', 'LPR', 12, P, ins=1.5, r=1.2, src='SP-2 rev 7, as installed: "12" H.V.A.C. main, EL. 7\'-10""; M-A-9 rev 7: "12" L.P.R.", "pitch dn."', end='blind')
# ---- 4" ACWS-3 and ACWR-3 (WTC-546): in through the south wall from the refrigeration plant (M-R-5) at El 254'-3", up 1'-0" inside the columns' line to 259'-3", to 2'-0" east of column 315's middle, 3'-9" and 4'-9" inside the line, up
CL = 103.58333; src = 'M-A-3 rev 7, M-A-9 rev 7 (7-31-73, WTC-546)'
for nm, x, z in (('ACWS', 60 - 2.75, CL - 4.75), ('ACWR', 60 - 3.75, CL - 3.75)):
    pipe(f'4" {nm}-3', nm, 4, [(x, 254.25, 106.83), (None, None, CL - 1), (None, 259.25, None), (None, None, z), (52, None, None), (None, UP, None)], ins=1, r=1.0, src=src, begin='blind', noclamp=True)      # (v2.20.18, the user: no clamps on these two)
# ---- domestic: 4" cold and 2" hot in through the east wall by 230 (from below grade), north along the shafts' wall and up on both sides of column 1109's north face
D = 'P-A-5 rev 5 (its height ASSUMED)'
pipe('4" cold water, up by column 1109', 'CW', 4, [(106.83, 271.35, 2.15), (92.95, None, None), (None, None, -75.0), (88.75, None, None), (None, None, -74.05), (None, UP, None)], ins=1, r=1.0, src=D, end='blind', begin='blind', valves=[gate(1, 6.0, E_, 'CW-B4-1109', 'cold water, up by column 1109')])
pipe('2" hot water, up by column 1109', 'HW', 2, [(106.83, 271.35, 2.9), (92.05, None, None), (None, None, -74.05), (91.35, None, None), (None, UP, None)], ins=1, r=1.0, src=D, end='blind', begin='blind', valves=[gate(1, 7.6, W_, 'HW-B4-1109', 'hot water, up by column 1109')])
# ---- the wet columns: the hot water and its circulation begin here ("1" H.W. up", "3/4" H.W.C. up"), their plugged outlets outside the shaft and between them a gate, a check and a gate (P-A-5 draws the three)
for nm, xh, zh, xc, zc, xo, s, col in (('SL-1', -62.35, -40.85, -62.35, -40.1, -59.4, 1, 501), ('SL-2', 62.86, -41.07, 62.8, -39.84, 59.4, -1, 508), ('SL-3', -62.35, 41.1, -62.35, 39.75, -59.4, 1, 1001), ('SL-4', 62.7, 40.15, 62.7, 39.3, 59.4, -1, 1008)):
    src = f'P-A-5 rev 5, P {nm}: "1" H.W. P.O.", "3/4" H.W.C. P.O." (their heights ASSUMED)'; a, b = 269.6, 266.9
    pipe(f'1" hot water {nm}', 'HW', 1, [(xh, UP, zh), (None, a, None), (xo + .45 * s, None, None)], src=src, end='blind', begin='blind'); pipe(f'3/4" hot water circulation {nm}', 'HWC', .75, [(xc, UP, zc), (None, b, None), (xo + .45 * s, None, None)], src=src, end='blind', begin='blind')
    pipe(f'3/4" bypass {nm}', 'HWC', .75, [(xo, a, zh), (None, b, None), (None, None, zc)], src=src, valves=[gate(0, .55, [s, 0, 0], f'HW-{nm}-1', f'hot water circulation, riser {nm}: the gate before the check', high=6), gate(0, 1.95, [s, 0, 0], f'HW-{nm}-2', f'hot water circulation, riser {nm}: the gate after the check', high=6)], fits=[[0, 1.25, 'check']])
# ---- the janitor's closet (P-A-5 rev 5, by column 903: "1" C.W., 1" H.W. up & drop to fixture; 3" W., 3" V. up & dn."; P-A-3 rev 6: "3" V. up, conn. to 3" W. in vertical"; its details' sheet P-A-17 is not at hand: heights and the trap ASSUMED).
# The lines stand west in the shaft, beside the exhaust duct's drop (M-A-9 rev 7)
J = 'P-A-5 rev 5, P-A-3 rev 6 (its details, P-A-17, not at hand: ASSUMED)'
pipe('1" cold water, the janitor\'s closet', 'CW', 1, [(-24.4133, UP, 21.68), (None, 267, None), (None, None, 21.1)], src=J, r=1)
pipe('1" hot water, the janitor\'s closet', 'HW', 1, [(-24.8, UP, 21.8), (None, 267, None), (-23.7467, None, None), (None, None, 21.1)], src=J, r=1)
pipe('3" vent by column 903', 'V', 3, [(-24.5, UP, 22.05), (None, 262.3, None), (None, None, 22.7)], src=J, r=1)
pipe('3" waste of the mop basin', 'W', 3, [(-24.08, 264.07, 19.54), (None, 261.15, None), (None, None, 20.16), (None, 261.7, None), (-24.5, None, 22.7)], src=J, r=1)
# ---- PATH's exhaust's steam (v2.20.16; M-A-9 rev 7, read off by the columns 239 and 242): "2" L.P.S. up" beside the duct, inside B3's shaft E 5'-11" (A-A-12, v2.21.1) (on B3 "up & dn", with a 1/2" line to a nozzle in the duct: the steam that puts out a fire in it), north past its
# valve, east into shaft S7-7, "2" L.P.S. dn, terminate at floor" (6" east of its place, which the sprinklers' line of 1971 took; its height ASSUMED: under B3's encased beam and the sprinklers' line)
pipe('2" low pressure steam of PATH\'s exhaust', 'LPS', 2, [(98.0, UP, 32.4), (None, 271.3, None), (None, None, 28.56), (99.94, None, None), (None, 264.02, None)], ins=1, r=1.5, src='M-A-9 rev 7, M-A-10 rev 6: "2" L.P.S. up", "2" L.P.S. dn, terminate at floor"', end='blind',
     valves=[gate(1, 2.0, W_, 'LPS-PATH-EXH', "steam to put out a fire in PATH's exhaust duct")])
json.dump(dict(src='tools/plans/b4_pipes.py', pipes=OUT), open(f'{ROOT}/b4_pipes.json', 'w'), indent=1); print(len(OUT), 'pipes,', n, 'of them B6\'s risers on up')
