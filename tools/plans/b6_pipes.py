"""v2.17.0: the heating, chilled water and steam pipes of B6 and B5 -> data/tower_a/b6_pipes.json.
Places: M-A-3 rev 7 (read on its own grid, ma3_cal.json); heights: the sections M-A-4 rev 4 and M-A-5 rev 5; the coils' connections: M-A-156 rev 2.  Points: x, El, z (feet; x east, z south of the
tower's middle).  A point that lies on another pipe's axis is a branch: its end is fitted to that pipe.  None = as the point before it.  What no sheet says is marked ASSUMED in the note."""
import json
OUT = []
W3, W4, W5 = 'M-A-3 rev 7', 'M-A-4 rev 4', 'M-A-5 rev 5'
def pipe(name, sys, size, pts, ins=2, valves=(), src=W3, red=(), **k):
    P = []; last = [None] * 3
    for p in pts: last = [last[i] if v is None else round(float(v), 4) for i, v in enumerate(p)]; P.append(last)
    if len(set(map(tuple, P))) < len(P): raise SystemExit(f'{name}: a point twice {P}')
    OUT.append(dict(name=name, sys=sys, size=size, ins=ins, pts=P, valves=[dict(v) for v in valves], red=[list(q) for q in red], src=src, **k)); return P
def gate(leg, at, up, id, label, open=True, high=None):
    d = dict(leg=leg, at=at, up=up, id=id, label=label, open=open)
    if high: d['high'] = high
    return d
E_, W_, N_, S_, UP, DN = [1, 0, 0], [-1, 0, 0], [0, 0, -1], [0, 0, 1], [0, 1, 0], [0, -1, 0]
TOP = 265.2; C = 260.0; ROOM = 243.75; H = 258.5; LOW = 252.2; WALL = 106.83   # (v2.18.0, the user: what goes beyond the perimeter walls stops "a foot or two out": the outer block's face is at 105.33)
# ---------------------------------------------------------------- chilled water, low zone: 30" from the refrigeration room, up, north and down on the plenum's roof along the west wall (S5-6, S5-10)
S56 = f'{W3}, {W5} S5-6'
pipe('30" CHWR-L', 'CHWR-L', 30, [(-86.9, ROOM, WALL), (None, None, 98), (None, H, None), (None, None, 53.7), (-90.2, None, None), (-95.6, LOW, None), (-98.9, None, None), (None, None, 38.6), (-99.9, None, 36.0), (None, None, -13.7)], r=0.9, src=S56, end='blind',
     valves=[gate(1, 7.6, [-0.7071, 0, -0.7071], 'CHWR-L-30', 'low zone chilled water return, from the building', high=60)])
pipe('30" CHWS-L', 'CHWS-L', 30, [(-83.4, ROOM, WALL), (None, None, 93.9), (None, H, None), (None, None, 50.6), (-86.8, None, None), (-90.56, LOW, None), (-94.1, None, None), (None, None, -13.7)], r=0.85, src=S56, end='blind',
     valves=[gate(1, 7.6, [-0.7071, 0, -0.7071], 'CHWS-L-30', 'low zone chilled water supply, to the building', high=60)])
S510 = f'{W3}, {W4} S5-10'
for a, z, to, pts in (('R', -11.6, 'El 310 and this room', [(-34.7, None, None), (-10.6, None, -25.5), (None, None, -36)]), ('S', -8.8, 'El 310 and this room', [(-34.5, None, None), (-8.0, None, -24.1), (None, None, -38)]),
                      ('R', -1.3, 'the Northeast Plaza Building', [(-39.0, None, None), (-1.6, None, -22.9), (None, None, -99.7), (21.4, None, None), (None, TOP, None)]), ('S', 1.6, 'the Northeast Plaza Building', [(-38.9, None, None), (1.0, None, -21.4), (None, None, -95.6), (17.6, None, None), (20.0, None, -98.0), (22.8, None, None), (24.2, None, -99.4), (None, TOP, None)]),
                      ('R', 8.8, 'the Customs building', [(-1.5, None, None), (None, None, -14.0), (14.2, None, -29.7), (None, C, -40.0), (None, 259.34, -62.0), (None, None, -77.4), (41.8, None, None), (54.5, None, -90.1), (93.3, None, None), (None, None, -WALL)]), ('S', 11.7, 'the Customs building', [(1.1, None, None), (None, None, -12.5), (17.1, None, -28.5), (None, C, -40.0), (None, 259.34, -62.0), (None, None, -74.95), (42.95, None, None), (55.3, None, -87.3), (99.2, None, None), (None, None, -WALL)])):
    x = -99.9 if a == 'R' else -94.1; k = {'El': '310', 'th': ''}; short = 'EL310' if '310' in to else 'NE' if 'North' in to else 'CUST'
    pipe(f'16" CHW{a}-L to {to}', f'CHW{a}-L', 16, [(x, LOW, z), (None, C, None)] + pts, ins=1.5, src=S510, r=1.0 if short != 'NE' else 0.9,
         valves=[gate(0, 3.75, E_ if a == 'R' else W_, f'CHW{a}-L-{short}', f'chilled water {"return from" if a == "R" else "supply to"} {to}', high=48)], flanges=[[1, x * -1 - 63.5]] if a == 'S' else [])
pipe('12" CHWR-L', 'CHWR-L', 12, [(-10.6, C, -37.2), (None, None, -55.6), (-7.9, None, -61.2), (None, None, -97.9), (-8.45, None, -100.2), (None, TOP, None)], ins=1.5, joins='16" CHWR-L to El 310 and this room')
pipe('12" CHWS-L', 'CHWS-L', 12, [(-8.0, C, -39.2), (None, None, -54.8), (-5.3, None, -59.8), (None, None, -100.3), (None, TOP, None)], ins=1.5, joins='16" CHWS-L to El 310 and this room')
for a, x, z, riser, zv, zr in (('R', -99.9, 14.7, (-19.4, 40.0), 23.9, 26.5), ('S', -94.1, 17.4, (-22.1, 40.3), 20.9, 28.4)):
    pipe(f'24" CHW{a}-L to the 7th floor', f'CHW{a}-L', 24, [(x, LOW, zr), (None, 259.33, None), (None, None, z), (riser[0], None, None), (None, None, riser[1]), (None, TOP, None)], ins=1.5, r=0.9, src=f'{W3}, {W5} S5-4 (v2.19.7: 8" lower than the 16" beside them, just over VS-S5-4\'s duct: the emergency feeders of E-A-3 run between them and the steel)',
         valves=[gate(1, zr - zv, E_ if a == 'R' else W_, f'CHW{a}-L-24', f'chilled water {"return from" if a == "R" else "supply to"} the 7th floor\'s mechanical room', high=31)], flanges=[[2, -x - 63.5]] if a == 'S' else [])
# ---------------------------------------------------------------- chilled water, high zone: 24"
H24 = 258.5
pipe('24" CHWR-H', 'CHWR-H', 24, [(-76.3, ROOM, WALL), (None, None, 94.0), (None, H24, None), (-59.3, None, None), (None, None, 53.7), (7.0, None, None), (None, None, 34.8), (None, TOP, None)], r=1.0, src=S56, valves=[gate(1, 7.6, [0.7071, 0, -0.7071], 'CHWR-H-24', 'high zone chilled water return', high=54)])
pipe('24" CHWS-H', 'CHWS-H', 24, [(-73.7, ROOM, WALL), (None, None, 98.0), (None, H24, None), (-55.9, None, None), (None, None, 57.8), (11.4, None, None), (None, None, 34.8), (None, TOP, None)], r=1.0, src=S56, flanges=[[4, 38.4]], valves=[gate(1, 7.6, [0.7071, 0, -0.7071], 'CHWS-H-24', 'high zone chilled water supply', high=54)])
# the fill connections, 4", their valves for the hose
for n, a, b, v in (('CHWR-L', (-86.9, H, 89.8), [(None, 260.6, None), (-79.6, None, None)], [1, -0.9]), ('CHWS-L', (-83.4, H, 91.3), [(-79.6, None, None)], [0, -0.9]), ('CHWR-H', (-70.6, H24, 94.0), [(None, None, 90.4)], [0, -0.9]), ('CHWS-H', (-69.0, H24, 98.0), [(None, 260.6, None), (None, None, 90.4)], [1, -0.9])):
    pipe(f'4" fill connection, {n}', n, 4, [a] + b, ins=1.5, end='blind', valves=[gate(v[0], v[1], UP if n[-1] == 'L' else E_, f'{n}-FILL', f'fill connection of the {n} main', open=False)], r=1.0)
# ---------------------------------------------------------------- the room's own chilled water: 8" over the plenum's roof (S5-8, S5-3), 6", 5", 4" to the coils
K = 256.7
pipe('8" CHWS-L', 'CHWS-L', 8, [(-8.0, C, -35.55), (None, K, None), (34.5, None, None), (None, None, -20.0)], src=f'{W3}, {W5} S5-8, S5-3', valves=[gate(1, 8.0, N_, 'CHWS-L-8', "this level's chilled water supply")])
pipe('8" CHWR-L', 'CHWR-L', 8, [(-10.6, C, -34.2), (None, K, None), (33.1, None, None), (None, None, -20.0)], src=f'{W3}, {W5} S5-8, S5-3', valves=[gate(1, 6.0, S_, 'CHWR-L-8', "this level's chilled water return", high=28)])
for a, x, z0 in (('S', 34.5, 11.2), ('R', 33.1, 12.4)):
    pipe(f'6" CHW{a}-L', f'CHW{a}-L', 6, [(x, K, -19.0), (None, None, z0)], ins=1.5, joins=f'8" CHW{a}-L')
    e, zz = (40.5, 36.3) if a == 'S' else (39.2, 37.5)
    pipe(f'4" CHW{a}-L to ACS-S5-5', f'CHW{a}-L', 4, [(x, K, z0 + 0.8), (None, None, zz), (e, None, None), (None, None, 46.4), (None, 251.4, None), (None, None, zc := 58.95 if a == 'S' else 57.05), (None, 244.1, None), (38.42, None, None), (None, 251.3, None)], ins=1.5, joins=f'6" CHW{a}-L', coil='ACS-S5-5 cooling', r=1.0, end='blind', valves=[gate(5, 3.9, E_, f'CHW{a}-L-ACS5', f'chilled water {"supply" if a == "S" else "return"}, ACS-S5-5')])
    pipe(f'3" CHW{a}-L, east', f'CHW{a}-L', 3, [(x, K, 10.2 if a == 'S' else 11.8)] + ([(None, 255.82, None)] if a == 'R' else []) + [(65.6, None, None)], ins=1.5, end='blind', valves=[gate(0 if a == 'S' else 1, 42 - x, UP if a == 'S' else S_, f'CHW{a}-L-EAST', f'chilled water {"supply" if a == "S" else "return"}, east side')])
pipe('5" CHWS-L', 'CHWS-L', 5, [(8.0, K, -35.55), (None, 257.9, None), (None, None, -50.1), (None, 256.5, None), (3.0, None, None)], ins=1.5)
pipe('6" CHWR-L, north', 'CHWR-L', 6, [(6.4, K, -34.2), (None, 257.9, None), (None, None, -49.05), (None, 256.38, None), (3.9, None, None)], ins=1.5, r=1.15)
# ---------------------------------------------------------------- high pressure steam: 16" from the east wall through the core, two 12" risers by 503 (S5-3, S5-9), 8" along the north side
HP, HK = 259.9, 258.28
pipe('16" HPS', 'HPS', 16, [(WALL, HP, 33.1), (36.5, None, None), (None, None, 27.0), (None, HK, 19.0), (None, None, -8.2), (11.5, None, None), (None, None, -31.0), (-20.6, None, None)], ins=3, r=1.0, end='blind', src=f'{W3}, {W5} S5-3, S5-9 (the step between the two sections\' heights ASSUMED)', posts=[[4, 1.6], [6, 1.6]])
pipe('12" HPS riser 1', 'HPS', 12, [(-18.8, HK, -31.0), (None, None, -40.3), (None, TOP, None)], ins=2.5, r=1.0, valves=[gate(0, 2.7, W_, 'HPS-1', 'high pressure steam riser 1', high=42)])
pipe('12" HPS riser 2', 'HPS', 12, [(-16.7, HK, -31.0), (None, None, -40.3), (None, TOP, None)], ins=2.5, r=1.0, valves=[gate(0, 2.7, E_, 'HPS-2', 'high pressure steam riser 2', high=42)])
pipe('1 1/4" drip of the 16" HPS', 'HPR', 1.25, [(-20.0, HK, -31.0), (None, 256.35, None), (-21.6, None, None), (None, None, -37.0), (None, 257.2, None), (-22.46, None, None)], ins=1, r=1.0, src=f'{W3}: "drip & trap end of HPS", "1 1/4\" HPR" to the flash tank', fits=[[2, 1.2, 'trap']], valves=[gate(2, 3.0, W_, 'HPS-DRIP', 'drip of the 16\" high pressure steam main')])
pipe('8" HPS', 'HPS', 8, [(32.7, 260.668, -WALL), (None, None, -82.9), (97.4, None, None), (100.4, 260.91, -83.15), (WALL, None, None)], ins=2, src=f'{W3}, {W4} S5-2')
# ---------------------------------------------------------------- low pressure steam, the north main (S5-2, S5-3, S5-8)
L = 256.6
pipe('14" LPS, north main', 'LPS', 14, [(WALL, L + 0.85, -47.4), (100.4, None, None), (97.0, L, None), (49.6, None, None)], src=f'{W3}, {W4} S5-2, {W5} S5-3')
pipe('10" LPS, north main', 'LPS', 10, [(48.6, L, -47.4), (-28.6, None, None)], joins='14" LPS, north main')
pipe('8" LPS, north main', 'LPS', 8, [(-29.4, L, -47.4), (-83.5, None, None), (None, 258.5, None), (None, None, -58.6)], joins='10" LPS, north main', r=1.0, src=f'{W3}, {W4} S5-1')
pipe('6" LPS to VS-S5-1 and VS-S5-2', 'LPS', 6, [(-83.5, 258.5, -59.4), (None, None, -79.3)], joins='8" LPS, north main', r=1.0, end='blind')
# ---------------------------------------------------------------- the coils (b6_units.ts), their steam and condensate after M-A-156 rev 2: gate, strainer and control valve on each supply, headers behind the coil,
# a branch to each section, float and thermostatic traps on the return
S1 = 258.75                                       # the 12" south main, over ACR-S5-5's 58 x 44 (El 254 - 257.9) and VS-S5-7's 72 x 24 (v2.19.3)
LS = L + 0.06                                     # the south main, clear of the seams of VS-S5-9's roof
RH, TR, PIT = 243.42, 240.75, 82.2                # the returns' height over the floor (S5-3, S5-4: headers just over the casings' base), in the trenches
M2 = f'{W3}, M-A-2 rev 4, M-A-156 rev 2'
# (v2.18.0: the sections' connections go in to the coil's fins, behind its frame's face: how far, the fins as built less a hair)
FINS = {'VS-S5-1': .05, 'VS-S5-2': .1, 'ACS-S5-1': .05, 'VS-S5-3': .049, 'VS-S5-4': .049, 'VS-S5-5': .049, 'VS-S5-6': .124, 'VS-S5-10': .093, 'VS-S5-11': .043, 'VS-S5-7': .059, 'VS-S5-S11': .208}
class Coil:
    """axis: the way the coil runs ('x' or 'z'); face: its side the air leaves, d: that way; lo, hi: its ends; y0: its foot; dl, dr: the supply's and the return's header behind the face"""
    def __init__(o, unit, axis, face, d, lo, hi, y0, n, dl=1.25, dr=0.5, hy=243.5): o.__dict__.update(unit=unit, axis=axis, face=face, d=d, lo=lo, hi=hi, y0=y0, n=n, dl=dl, dr=dr, hy=hy)
    def q(o, c, e, dd): p = o.face + o.d * dd; return (p, e, c) if o.axis == 'z' else (c, e, p)
    def supply(o, c, size, over, end=None, half=False, drop=None, up=None, ins=1.5, away=None, lift=None, **k):
        """over: the branch's points before the one over the drop, which stands at c along the coil's line"""
        lowside = c < (o.lo + o.hi) / 2; end = end if end is not None else ((o.lo + o.hi) / 2 + (-0.3 if lowside else 0.3) if half else (o.hi if lowside else o.lo)); el = over[-1][1]; over = list(over); top = (drop[0], el, drop[1]) if drop else o.q(c, el, o.dl); foot = [(drop[0], lift or o.hy, drop[1])] + ([o.q(c, lift, o.dl)] if lift else []) if drop else []; over = over[:-1] if all(abs(p - q) < 1e-6 for p, q in zip(over[-1], top)) else over; m = len(over)
        up2 = max(0.0, o.hy - 243.62) + (1.3 if lift else 0); side = (N_ if lowside else S_) if o.axis == 'z' else (W_ if lowside else E_); w = {'z': 'NS', 'x': 'WE'}[o.axis][0 if lowside else 1]; short = o.unit.replace('VS-S5-', 'VS').replace('ACS-S5-', 'ACS')
        away = away or ([o.d, 0, 0] if o.axis == 'z' else [0, 0, o.d])
        pipe(f'{size}" LPS to {o.unit}, {w}', 'LPS', size, over + [top] + foot + [o.q(c, o.hy, o.dl), o.q(end, o.hy, o.dl)], ins=ins, r=1.0, end='blind', src=M2, fits=[[m, el - 249.6 - up2 * 0.4, 'strainer', away], [m, el - 245.35 - up2, 'control', away]],
             valves=[gate(m, el - 247.4 - up2 * 0.7, up or side, f'LPS-{short}-{w}'.replace(', reheat', 'R'), f'steam to the {"reheat" if "reheat" in o.unit else "preheat"} coil of {o.unit.split(",")[0]}')], **k)
    def ret(o, size, frm, to, on, trap=None, **k):
        """frm, to: along the coil's line, from the far end to the point outside; on: the points after it"""
        pipe(f'{size}" LPR of {o.unit}', 'LPR', size, [o.q(frm, RH, o.dr), o.q(to, RH, o.dr)] + list(on), ins=0, r=1.0, begin='blind', src=M2, fits=[trap] if trap else [], **k)
    def stubs(o, at=None):
        FIN = .0015 - FINS.get(o.unit, .075); yl = max(o.y0 + 0.28, RH); ys = max(yl, o.hy) + (1.0 if o.hy < 244 else 1.7)
        for k, c in enumerate(at or [o.lo + (o.hi - o.lo) * (k + 0.5) / o.n for k in range(o.n)]):
            if not at and abs(c - (o.lo + o.hi) / 2) < 0.5: c -= 0.7
            pipe(f'2" supply {k + 1} of {o.unit}', 'LPS', 2, [o.q(c, o.hy, o.dl), o.q(c, ys, o.dl), o.q(c, ys, FIN)], ins=0, r=1.0, small=True, src=M2); e = c + 0.45
            pipe(f'1 1/2" return {k + 1} of {o.unit}', 'LPR', 1.5, [o.q(e, RH, o.dr), o.q(e, yl, o.dr), o.q(e, yl, FIN)] if yl > RH + 0.35 else [o.q(e, RH, o.dr), o.q(e, RH, FIN)], ins=0, r=1.0, small=True, src=M2)
# --- the cooling coils' vertical headers, a branch to each tier (M-A-156, "chilled water coil piping connections")
for a, zc in (('S', 58.95), ('R', 57.05)):
    for k, e in enumerate((245.2, 248.0, 250.7)): pipe(f'2 1/2" CHW{a}-L, tier {k + 1} of ACS-S5-5', f'CHW{a}-L', 2.5, [(38.42, e, zc), (37.615, None, None)], ins=1, r=1.0, small=True, end='flange', src=M2)
# --- the north side
V1 = Coil('VS-S5-1', 'z', -79.5, 1, -91.2, -84.3, 242.9, 4, dr=0.62)
pipe('6" LPS to VS-S5-1', 'LPS', 6, [(-83.5, 258.5, -77.7), (-81.6, None, None)], r=1.0)
V1.supply(-96.5, 4, [(-81.0, 258.5, -77.7), (-80.0, 258.5, -77.7), (-80.0, 253.3, -77.7), (-80.0, 253.3, -96.5)], half=True, joins='6" LPS to VS-S5-1')
V1.supply(-78.95, 4, [(-80.0, 253.3, -78.95)], half=True); V1.stubs()
V1.ret(3, -91.0, -79.2, [(-86.0, RH, -79.2)], trap=(1, 2.0))
V2 = Coil('VS-S5-2', 'z', -79.7, 1, -70.5, -63.1, 244.0, 2, dl=0.63, dr=0.24, hy=244.2); V2.supply(-62.34, 4, [(-83.5, 258.5, -62.34)], end=-70.05, ins=1); V2.stubs(); V2.ret(2.5, -70.2, -61.0, [(-90.34, RH, -61.0)], trap=(1, 2.0))
A1 = Coil('ACS-S5-1', 'z', -78.8, 1, -55.6, -49.1, 243.9, 2, dl=0.82, dr=0.3); A1.supply(-57.6, 3, [(-83.5, 258.5, -57.6)]); A1.stubs(); A1.ret(1.5, -49.4, -56.9, [(-90.34, RH, -56.9)], trap=(1, 2.0))
pipe('4" LPR, north side, west', 'LPR', 4, [(-86.0, RH, -79.2), (-90.4, None, None), (None, None, -74.4), (-88.0, None, None), (None, None, -71.2), (-90.34, None, None), (None, None, -43.5), (-67.4, None, None), (None, None, -45.12), (-64.1, None, None), (None, None, -43.5), (-21.0, None, None), (None, None, -61.15), (None, TR, None), (None, None, -76.0)], ins=0, r=1.0, src=M2)
pipe('5" LPR, north trench', 'LPR', 5, [(-21.0, TR, -76.5), (None, None, -77.583), (12.25, None, None), (None, None, -87.6), (None, 239.355, None)], ins=0, r=1.0, src=M2, joins='4" LPR, north side, west')
V3 = Coil('VS-S5-3', 'x', -53.8, -1, -56.8, -49.4, 244.0, 3); V3.supply(-47.9, 5, [(-46.5, L, -47.4), (-46.5, L, -55.05)]); V3.stubs(); V3.ret(3, -56.4, -48.3, [(-48.3, RH, -43.5)], trap=(1, 2.0))
pipe('6" LPS to VS-S5-4', 'LPS', 6, [(-27.0, L, -47.4), (None, 253.25, None), (None, None, -56.9)], src=M2, valves=[gate(1, 3.0, W_, 'LPS-N-VS4', 'steam branch to VS-S5-4', high=22)])
V4 = Coil('VS-S5-4', 'x', -54.6, -1, -41.8, -29.0, 244.0, 6, dl=1.21); V4.supply(-43.8, 4, [(-27.0, 253.25, -57.5), (-27.0, 253.25, -58.6), (-43.8, 253.25, -58.6)], half=True, joins='6" LPS to VS-S5-4'); V4.supply(-27.0, 4, [(-27.0, 253.25, -55.81)], half=True); V4.stubs()
V4.ret(3, -41.4, -25.4, [(-25.4, RH, -61.75), (-23.2, RH, -61.75), (-23.2, TR, -61.75), (-21.0, TR, -61.75)], trap=(1, 2.0))
pipe('6" LPS to VS-S5-5', 'LPS', 6, [(20.0, L, -47.4), (None, None, -48.8), (None, 253.6, None), (None, None, -57.0)], src=M2, valves=[gate(2, 2.9, [.8660254, -.5, 0], 'LPS-N-VS5', 'steam branch to VS-S5-5', high=22)])
V5 = Coil('VS-S5-5', 'x', -54.7, -1, 9.0, 16.4, 242.9, 4, dr=0.77, dl=1.4); V5.supply(3.6, 4, [(20.0, 253.6, -57.6), (20.0, 253.6, -58.7), (3.6, 253.6, -58.7)], half=True, joins='6" LPS to VS-S5-5'); V5.supply(21.2, 4, [(20.0, 253.6, -55.95)], half=True); V5.stubs()
V5.ret(3, 9.9, 22.75, [(22.75, RH, -64.417), (22.75, 241.35, -64.417), (24.0, 241.35, -64.417), (24.0, 241.35, -66.3)], trap=(1, 2.0))
pipe('6" LPS to VS-S5-6', 'LPS', 6, [(86.7, L, -47.4), (None, 254.65, None), (None, None, -56.2)], src=M2, valves=[gate(1, 3.0, E_, 'LPS-N-VS6', 'steam branch to VS-S5-6', high=22)])
V6 = Coil('VS-S5-6', 'x', -54.1, -1, 70.5, 85.3, 243.7, 6, dl=1.05, hy=244.1); V6.supply(68.2, 4, [(86.7, 254.65, -55.35)], half=True); V6.supply(88.6, 4, [(86.7, 254.65, -56.8), (86.7, 254.65, -57.7), (88.6, 254.65, -57.7)], half=True, joins='6" LPS to VS-S5-6'); V6.stubs()
V6.ret(3, 84.9, 67.9, [(67.9, RH, -43.5)], trap=(1, 2.0))
pipe('4" LPR, north side, east', 'LPR', 4, [(89.4, RH, -43.5), (67.4, None, None), (None, None, -45.12), (63.8, None, None), (None, None, -43.5), (26.3, None, None), (None, None, -62.4), (24.0, None, -64.7), (None, None, -66.3), (None, TR, None), (None, None, -76.0)], ins=0, r=1.0, begin='blind', src=M2)
pipe('5" LPR, north trench, east', 'LPR', 5, [(24.0, TR, -76.5), (None, None, -78.0), (12.25, None, None)], ins=0, r=0.9, src=M2, joins='4" LPR, north side, east')
# --- the risers by 503 and 508, the flash tank's vent, the blind branches for what was not in the contract
pipe('4" LPS riser LPS-2', 'LPS', 4, [(-22.0, L, -47.4), (None, None, -40.3), (None, TOP, None)], ins=1.5, r=1.0, valves=[gate(0, 1.9, UP, 'LPS-RISER-2', 'steam riser LPS-2')])
pipe('6" LPS riser LPS-1', 'LPS', 6, [(61.58, L, -47.4), (None, None, -38.95), (None, TOP, None)], ins=1.5, r=1.0, valves=[gate(0, 2.3, UP, 'LPS-RISER-1', 'steam riser LPS-1', high=26)])
pipe('2 1/2" LPR riser LPR-2', 'LPR', 2.5, [(-22.87, TOP, -40.6), (None, 256.7, None), (None, None, -43.5), (None, RH, None)], ins=0, r=1.0, src=M2)
pipe('3" LPR riser LPR-1', 'LPR', 3, [(63.2, TOP, -39.6), (None, 255.4, None), (None, None, -43.5), (None, RH, None)], ins=0, r=1.0, src=M2)
# ---------------------------------------------------------------- the south side
pipe('12" LPS, south main', 'LPS', 12, [(99.7, S1, 70.0), (43.8, None, None), (None, None, 49.7)], r=1.0, src=f'{W3}, {W4} S5-2, {W5} S5-9')
pipe('10" LPS, south main', 'LPS', 10, [(43.8, S1, 49.1), (None, None, 47.8), (None, LS, None), (38.35, None, None), (None, 253.5, None), (27.0, None, None), (None, LS, None), (-68.8, None, None)], r=0.85, joins='12" LPS, south main', src=f'{W3}, {W5} S5-3, S5-4')
pipe('6" LPS, west', 'LPS', 6, [(-69.8, LS, 47.8), (-81.0, None, None), (None, None, 62.0), (None, 257.4, 63.5), (None, None, 79.7), (None, 253.25, None), (-98.08, None, 97.0), (None, 248.5, None), (None, None, WALL)], r=1.0, joins='10" LPS, south main', valves=[gate(7, 2.6, E_, 'LPS-PLAZA-W', 'steam to the west', high=26)])
V9 = {}
for nm, x, lo, hi, stub in (('VS-S5-9A', -49.3, -57.6, -37.7, [-57.0, -54.4, -52.2, -47.2, -44.6, -42.0, -39.2]), ('VS-S5-9B', -23.2, -33.6, -13.7, [-32.6, -30.0, -27.4, -20.6, -18.0, -15.2]), ('VS-S5-9C', 0.9, -9.1, 10.7, [-8.4, -5.8, -3.2, 3.2, 5.8, 8.4])):
    c = Coil(nm, 'x', 53.8, 1, lo, hi, 243.2, 0, dl=2.3, dr=1.2, hy=243.62); V9[nm] = c
    pipe(f'8" LPS to {nm}', 'LPS', 8, [(x, LS, 47.8), (None, 260.95, None), (None, None, 56.1), (None, 243.1, None)], r=1.0, end='blind', src=f'{M2}, {W5} S5-4', valves=[gate(2, 13.4, E_, f'LPS-{nm.replace("VS-S5-", "VS")}', f'steam to the preheat coils of {nm}', high=26)], fits=[[1, 3.0, 'strainer'], [2, 11.4, 'control']])
    for s, e in ((-1, lo + 0.2), (1, hi - 0.2)): pipe(f'6" steam header of {nm}, {"W" if s < 0 else "E"}', 'LPS', 6, [(x, 243.62, 56.1), (e, None, None)], ins=1.5, end='blind', src=M2)
    c.stubs(at=stub)
pipe('4" LPR of VS-S5-9, west half', 'LPR', 4, [(-14.4, RH, 55.0), (-62.4, None, None), (None, TR, None), (-64.0, None, None), (None, None, 72.0)], ins=0, r=1.0, begin='blind', src=M2, fits=[[0, 46.6, 'trap']])
pipe('5" LPR, south trench', 'LPR', 5, [(-64.0, TR, 72.6), (None, None, 76.583), (-9.75, None, None), (None, None, 84.9), (None, 239.355, None)], ins=0, r=1.0, src=M2, joins='4" LPR of VS-S5-9, west half')
pipe('4" LPR of VS-S5-9, east half', 'LPR', 4, [(-12.2, RH, 55.0), (15.9, None, None), (None, TR, None), (20.333, None, None), (None, None, 72.0)], ins=0, r=1.0, begin='blind', src=M2, fits=[[0, 26.0, 'trap']])
pipe('5" LPR, south trench, east', 'LPR', 5, [(20.333, TR, 72.6), (None, None, 77.4), (-9.75, None, None)], ins=0, r=1.0, src=M2, joins='4" LPR of VS-S5-9, east half')
pipe('6" LPS to VS-S5-10', 'LPS', 6, [(-67.22, LS, 47.8), (None, None, 51.0)], src=M2, valves=[gate(0, 1.7, UP, 'LPS-S-VS10', 'steam branch to VS-S5-10', high=24)])
V10 = Coil('VS-S5-10', 'x', 51.9, 1, -84.65, -68.85, 244.0, 6); V10.supply(-67.22, 5, [(-67.22, LS, 51.6)], half=True, joins='6" LPS to VS-S5-10'); V10.supply(-85.49, 4, [(-67.22, 255.6, 53.15)], half=True, up=N_); V10.stubs()
V10.ret(3, -84.25, -66.6, [(-66.6, RH, 54.0)], trap=None); V11 = Coil('VS-S5-11', 'x', 51.6, 1, -98.34, -91.04, 242.9, 3, dl=0.82, dr=0.35, hy=244.62); V11.supply(-89.0, 4, [(-81.0, LS, 52.42)], up=E_, away=[0, 0, -1]); V11.stubs()
V11.ret(2.5, -97.7, -90.15, [(-90.15, RH, 41.5), (-67.2, RH, 41.5), (-67.2, RH, 45.25), (-66.05, RH, 45.25), (-66.05, RH, 53.3), (-66.6, RH, 53.3)], trap=(1, 2.0))
pipe('4" LPR, south side, west', 'LPR', 4, [(-66.6, RH, 54.6), (None, None, 56.1), (-65.0, None, None), (None, TR, None), (-64.0, None, None)], ins=0, r=1.0, src=M2, joins='3" LPR of VS-S5-10')
A5 = Coil('ACS-S5-5', 'x', 53.6, 1, 28.2, 37.1, 242.9, 3); A5.supply(38.3, 3, [(41.6, LS, 47.8), (41.6, 250.6, 47.8), (38.3, 250.6, 47.8)]); A5.stubs(); A5.ret(2, 28.6, 38.2, [(38.2, RH, 43.6)], trap=(1, 2.0))
pipe('6" LPS to VS-S5-8', 'LPS', 6, [(43.8, S1, 60.2), (47.6, None, None)], src=M2, valves=[gate(0, 1.9, (0, -0.2, -0.98), 'LPS-S-VS8', 'steam branch to VS-S5-8', high=21.5)])
V8 = Coil('VS-S5-8', 'x', 53.6, 1, 47.7, 63.6, 243.9, 6, dl=1.62); V8.supply(46.05, 4, [(48.2, S1, 60.2), (49.2, S1, 60.2), (49.2, S1, 48.6), (46.05, S1, 48.6)], half=True, ins=1, drop=(46.05, 48.6), lift=245.0, joins='6" LPS to VS-S5-8'); V8.supply(66.0, 4, [(49.2, S1, 51.4), (66.0, S1, 51.4), (66.0, S1, 48.6)], half=True, ins=1, drop=(66.0, 48.6)); V8.stubs(); V8.ret(3, 63.2, 45.2, [(45.2, RH, 43.6)], trap=(1, 2.0))
V7 = Coil('VS-S5-7', 'x', 50.7, 1, 71.5, 77.9, 244.0, 2); pipe('6" LPS to VS-S5-7', 'LPS', 6, [(81.2, S1, 70.0), (None, 260.92, None), (None, None, 54.0)], src=f'{W3}, {W4} S5-2', r=1.0, valves=[gate(1, 5.0, E_, 'LPS-S-VS7', 'steam branch to VS-S5-7', high=24)])
V7.supply(70.0, 4, [(81.2, 260.92, 55.0)], ins=1, drop=(70.0, 55.0)); V7.stubs(); V7.ret(3, 77.6, 69.6, [(69.6, RH, 41.95)], trap=(1, 2.0))
pipe('4" LPR, south side, east', 'LPR', 4, [(69.5, RH, -16.2), (None, None, 26.52), (82.15, None, None), (None, None, 41.95), (68.3, None, None), (None, None, 45.12), (63.6, None, None), (None, None, 43.6), (24.7, None, None), (None, None, 56.1), (None, TR, None), (20.333, None, None)], ins=0, r=1.0, begin='blind', src=M2)
# ---------------------------------------------------------------- the reducing station by the east wall (S5-9)
P9 = f'{W5} S5-9, M-A-2 rev 4'; X, R1, R2 = 99.7, 249.35, 244.8
pipe('10" HPS to the reducing station', 'HPS', 10, [(WALL, HP, 35.2), (X, None, None), (None, None, 39.8), (None, 242.2, None)], ins=2.5, r=1.0, end='floor', src=P9)
pipe('10" HPS, upper', 'HPS', 10, [(X, R1, 39.8), (None, None, 45.8)], ins=2.5, src=P9, valves=[gate(0, 2.5, UP, 'PRV-HPS-1', 'high pressure steam to PRV S5-1', high=40)], fits=[[0, 4.5, 'strainer']])
pipe('8" HPS at PRV S5-1', 'HPS', 8, [(X, R1, 46.3), (None, None, 48.9)], ins=2, src=P9, joins='10" HPS, upper', fits=[[0, 1.2, 'prv']])
pipe('12" medium pressure steam', 'HPS', 12, [(X, R1, 50.3), (None, None, 57.2)], ins=2, src=P9, joins='8" HPS at PRV S5-1')
pipe('10" steam at PRV S5-2', 'LPS', 10, [(X, R1, 57.9), (None, None, 60.8)], ins=2, src=P9, joins='12" medium pressure steam', fits=[[0, 1.4, 'prv']])
pipe('16" LPS, upper', 'LPS', 16, [(X, R1, 61.5), (None, None, 70.0)], src=P9, joins='10" steam at PRV S5-2', valves=[gate(0, 1.3, UP, 'PRV-LPS-1', 'low pressure steam from PRV S5-2', high=52)])
pipe('5" HPS, lower', 'HPS', 5, [(X, R2, 39.8), (None, None, 44.8)], ins=2, src=P9, valves=[gate(0, 2.3, UP, 'PRV-HPS-2', 'high pressure steam to PRV S5-3')], fits=[[0, 4.0, 'strainer']])
pipe('4" HPS at PRV S5-3', 'HPS', 4, [(X, R2, 45.2), (None, None, 47.2)], ins=2, src=P9, joins='5" HPS, lower', fits=[[0, 0.9, 'prv']])
pipe('8" medium pressure steam', 'HPS', 8, [(X, R2, 48.4), (None, None, 55.9)], ins=2, src=P9, joins='4" HPS at PRV S5-3')
pipe('6" steam at PRV S5-4', 'LPS', 6, [(X, R2, 56.6), (None, None, 58.8)], ins=2, src=P9, joins='8" medium pressure steam', fits=[[0, 1.0, 'prv']])
pipe('10" LPS, lower', 'LPS', 10, [(X, R2, 59.6), (None, None, 70.0)], src=P9, joins='6" steam at PRV S5-4', valves=[gate(0, 1.2, UP, 'PRV-LPS-2', 'low pressure steam from PRV S5-4', high=34)])
pipe('16" LPS riser of the reducing station', 'LPS', 16, [(X, 242.2, 70.0), (None, 259.5, None)], begin='floor', end='blind', src=P9)
pipe('14" LPS to the east', 'LPS', 14, [(X, 247.35, 70.0), (None, None, 73.0), (WALL, None, None)], r=0.9, src=P9)
# ---------------------------------------------------------------- the condensate pumps' discharge, 2 1/2" (its height is on no sheet: ASSUMED)
pipe('2 1/2" PD of CP-S5-1', 'PD', 2.5, [(14.76, 236.9, -87.15), (18.4, None, None), (None, 252.95, None), (None, None, -27.2), (2.9, None, -11.7), (None, None, 13.3), (-49.9, None, None), (None, None, 40.1), (-62.8, None, None), (None, None, 98.0), (None, 253.85, None), (None, None, WALL)], ins=1, r=1.0, src=f'{W3}, M-A-2 rev 4, M-A-158', valves=[gate(0, 2.55, UP, 'CP1-B', "condensate pump CP-S5-1, pump 2's discharge")], fits=[[0, 1.4, 'check']])
pipe('2 1/2" PD of CP-S5-1, pump 1', 'PD', 2.5, [(14.76, 236.9, -88.55), (18.4, None, None), (None, 250.0, None), (None, None, -87.15)], ins=1, r=1.0, src=f'{W3}, M-A-2 rev 4, M-A-158', valves=[gate(0, 2.55, UP, 'CP1-A', "condensate pump CP-S5-1, pump 1's discharge")], fits=[[0, 1.4, 'check']])
pipe('2 1/2" PD of CP-S5-2', 'PD', 2.5, [(-7.09, 236.9, 86.75), (-4.0, None, None), (None, 252.45, None), (2.8, None, None), (None, None, 92.7), (None, 256.87, None), (None, None, 94.2), (-31.2, None, None), (None, 252.95, None), (-62.8, None, None)], ins=1, r=1.0, src=f'{W3}, M-A-2 rev 4, M-A-158', valves=[gate(0, 2.3, UP, 'CP2-B', "condensate pump CP-S5-2, pump 2's discharge")], fits=[[0, 1.25, 'check']])
pipe('2 1/2" PD of CP-S5-2, pump 1', 'PD', 2.5, [(-7.09, 236.9, 85.05), (-4.0, None, None), (None, 250.0, None), (None, None, 86.75)], ins=1, r=1.0, src=f'{W3}, M-A-2 rev 4, M-A-158', valves=[gate(0, 2.3, UP, 'CP2-A', "condensate pump CP-S5-2, pump 1's discharge")], fits=[[0, 1.25, 'check']])
# ---------------------------------------------------------------- the chilled water to ACS-S5-1, 2, 3, the coil pumps' loops (M-A-156: "chilled water coil piping connections", with a pump against frost), the 2" lines north
M6 = f'{W3}, M-A-2 rev 4, M-A-156 rev 2'
# ---------------------------------------------------------------- PATH's machines (v2.18.3): "not in contract" on M-A-3 rev 7, which draws their pipes on from the blind flanges.  Where they run in plan: M-A-3; El 253.6 of the
#   4" chilled water: M-A-4 rev 4 S5-11; the other heights, the coils' connections (like M-A-156's), the steam's way over the plenum west of the return duct: ASSUMED
# VS-S5-S11 (v2.19.13): M-J-35 rev 1's ways and sizes, M-J-36 S5-2.  Steam: an 8" tap off the main by the casing's east side, under VS-S5-3's duct, 5" to either end of the preheat coil, the west one over the roof; 2 1/2" back
#   under the coil, 4" down the west side to the main under the casing.  Chilled water: 6" off the 12" mains by 130, east along z -85 / -83, south by the casing's west side, 4" on across its roof; a header at each end of the
#   coil, a branch to each tier; the two coil pumps' loops like M-A-156's.  Their heights 6" under the section's El 258 (ACR-S5-3's return passes there), the step up over VS-S5-5's duct, the headers' places: ASSUMED
MJ = 'M-J-35 rev 1, M-J-36 S5-2, M-A-156 rev 2'; XE = 65.6
pipe('8" LPS to VS-S5-S11', 'LPS', 8, [(XE, L, -47.4), (None, None, -49.3), (None, 254.8, None), (None, None, -55.6)], ins=1.5, r=1.0, src=MJ, valves=[gate(2, 2.0, E_, 'LPS-N-VSS11', "steam branch to VS-S5-S11", high=26)])
P11 = Coil('VS-S5-S11', 'x', -55.809, -1, 45.35, 64.13, 244.0, 8, hy=243.985, dr=0.3, dl=0.79)
P11.supply(XE, 5, [(XE, 254.8, -56.0)], half=True, joins='8" LPS to VS-S5-S11')
P11.supply(42.9, 5, [(XE, 254.8, -55.05), (XE, 256.45, -55.05), (XE, 256.45, -56.599), (42.9, 256.45, -56.599)], half=True); P11.stubs()
P11.ret(2.5, 63.7, 43.8, [(43.8, RH, -52.6)], trap=(1, 1.7)); pipe('4" LPR of VS-S5-S11', 'LPR', 4, [(43.8, RH, -52.3), (None, None, -43.5)], ins=0, r=1.0, src=MJ, joins='2.5" LPR of VS-S5-S11')
for a, xm, zn, zc, xs, zx, zb, xb in (('S', -5.3, -85.15, -62.0, 44.2, -63.4, -65.0, 40.3), ('R', -7.9, -83.3, -61.15, 43.0, -60.2, -66.3, 39.2)):
    nm = 'supply' if a == 'S' else 'return'; K1 = dict(ins=1, r=1.0, src=MJ); fc = (lambda leg, at, w: [[leg, at, 'control', w]]) if a == 'R' else (lambda *q: [])
    pipe(f'6" CHW{a}-L to VS-S5-S11', f'CHW{a}-L', 6, [(xm, C, zn), (None, 258.64, None), (19.0, None, None), (20.0, 258.95, None), (36.2, None, None), (37.9, 257.5, None), (xs, None, None), (None, None, zx), (45.4, None, None)],
         valves=[gate(1, 2.7 if a == 'S' else 4.3, N_ if a == 'S' else S_, f'CHW{a}-L-VSS11', f'chilled water {nm}, VS-S5-S11', high=30)], **K1)
    pipe(f'4" CHW{a}-L to VS-S5-S11, E', f'CHW{a}-L', 4, [(45.8, 257.5, zx), (XE, None, None), (None, None, zc), (None, 244.2, None)], joins=f'6" CHW{a}-L to VS-S5-S11', end='blind', fits=fc(2, 3.0, E_), **K1)
    pipe(f'4" CHW{a}-L to VS-S5-S11, W', f'CHW{a}-L', 4, [(xs, 257.5, zb), (None, 256.1, None), (xb, None, None), (None, None, zc), (44.1, None, None), (None, 244.2, None)], end='blind', fits=fc(4, 3.7, W_), **K1)
    for w, xh, xe in (('W', 44.1, 45.07), ('E', XE, 64.41)):
        for k, e in enumerate((244.45, 247.47, 250.5, 253.5)): pipe(f'2 1/2" CHW{a}-L, {w} tier {k + 1} of VS-S5-S11', f'CHW{a}-L', 2.5, [(xh, e, zc), (xe, None, None)], ins=1, r=1.0, small=True, end='flange', src=MJ)
for n, w, sp, dp in (('W', 'west', [(42.7, 243.0167, -68.2), (None, None, -67.2), (None, 244.9, None), (None, None, -62.0), (44.1, None, None)], [(42.883, 243.72, -68.705), (None, 246.4, None), (None, None, -61.15), (44.1, None, None)]),
                     ('E', 'east', [(64.7, 243.0167, -72.45), (63.6, None, None), (None, 249.7, None), (None, None, -70.7), (XE, None, None), (None, None, -62.0)], [(65.205, 243.72, -72.267), (None, 250.5, None), (66.8, None, None), (None, None, -61.15), (XE, None, None)])):
    pipe(f'2" suction of coil pump FP-S5-S1{n}', 'CHWS-L', 2, sp, ins=1, r=1.0, src=MJ); pipe(f'2" discharge of coil pump FP-S5-S1{n}', 'CHWR-L', 2, dp, ins=1, r=1.0, src=MJ)
SO, SH = 254.97, 255.95   # (over the plenum's slab, under its guard's middle rail; over the concrete round the beams on its west side)
pipe('6" LPS to PATH\'s units', 'LPS', 6, [(48.205, L, -47.4), (None, SO, None), (None, None, -29.6), (42.6, None, None), (None, SH, None), (None, None, -20.0)], ins=1.5, r=0.95, valves=[gate(1, 11.4, [-.8, .6, 0], 'LPS-N-PATH', "steam branch to PATH's units", high=22)])
P6 = Coil('ACS-S5-S6', 'x', 6.983, -1, 43.96, 60.79, 242.957, 4); P6.supply(62.9, 2.5, [(81.2, 260.92, 53.9), (81.2, 260.92, 37.4), (81.2, 252.37, 37.4), (81.2, 252.37, 27.73), (70.4, 252.37, 27.73), (70.4, 252.37, 3.2), (62.9, 252.37, 3.2)], joins='6" LPS to VS-S5-7'); P6.stubs()
P6.ret(2, 44.4, 63.7, [(63.7, RH, 3.0), (69.5, RH, 3.0)], trap=(1, 1.4))
R6 = Coil('ACS-S5-S6, reheat', 'x', -2.017, -1, 43.96, 60.79, 242.957, 4, dl=0.75, hy=243.985); R6.supply(42.6, 5, [(42.6, SH, -19.2)], away=[0, 0, 1], joins='6" LPS to PATH\'s units'); R6.stubs(); R6.ret(2, 44.4, 69.5, [], trap=(0, 20.5))
P7 = Coil('ACS-S5-S7', 'x', -15.917, 1, 73.15, 81.2, 243.69, 2); P7.supply(70.9, 4, [(42.6, SH, -16.45), (44.6, SH, -16.45), (44.6, SO + 0.03, -16.45), (70.9, SO + 0.03, -16.45)]); P7.stubs(); P7.ret(2, 80.85, 69.5, [], trap=(0, 9.95))
R7 = Coil('ACS-S5-S7, reheat', 'x', -6.717, 1, 73.15, 81.2, 243.69, 2); R7.supply(70.9, 2.5, [(70.9, 251.0, -14.667)]); R7.stubs(); R7.ret(1.5, 80.85, 69.5, [], trap=(0, 9.95))
for a, E, zt in (('S', 255.95, -0.85), ('R', 254.6, 1.15)):   # 5" to ACS-S5-S6's cooling coil, a header at each end of it
    nm = 'supply' if a == 'S' else 'return'; x = 34.5 if a == 'S' else 33.1; zh = 2.15 if a == 'S' else 3.1; C5 = dict(ins=1, r=0.8, src=f'{W3}, M-A-156 rev 2')
    pipe(f'5" CHW{a}-L to ACS-S5-S6', f'CHW{a}-L', 5, [(x, K, zt)] + ([(None, E, None)] if a == 'S' else [(None, 255.93, None), (41.7, None, None), (None, E, None)]) + ([(62.0, None, None), (None, None, zh), (None, 244.0, None)] if a == 'S' else [(63.1, None, None), (None, None, zh), (62.0, None, None), (None, 244.0, None)]), end='blind', valves=[gate(1, 37.6 - x, [0, .5, -.8660254] if a == 'S' else [0, .5, .8660254], f'CHW{a}-L-PACS6', f'chilled water {nm}, ACS-S5-S6')], **C5)
    pipe(f'4" CHW{a}-L to ACS-S5-S6, W', f'CHW{a}-L', 4, ([(42.9, E, zt), (None, None, zh)] if a == 'S' else [(45.8, E, zt), (None, None, 4.8), (42.9, None, None), (None, None, zh)]) + [(None, 244.0, None)], end='blind', **C5)
    for w, xh, xe in (('W', 42.9, 43.47), ('E', 62.0, 61.28)):
        for k, e in enumerate((244.52, 247.64, 250.76)): pipe(f'2 1/2" CHW{a}-L, {w} tier {k + 1} of ACS-S5-S6', f'CHW{a}-L', 2.5, [(xh, e, zh), (xe, None, None)], ins=1, r=1.0, small=True, end='flange', src=M2)
CP = dict(ins=1.5, r=1.0, src=f'{W3}, {W4} S5-11, M-A-156 rev 2'); PE = 254.95   # (S5-11 has them at 253.6, which is inside the plenum: over its slab)
pipe('4" CHWS-L to ACS-S5-S7', 'CHWS-L', 4, [(34.5, K, -17.6), (40.6, None, None), (None, PE, None), (71.9, None, None), (None, None, -13.9), (None, 251.6, None), (None, None, -11.95), (None, 244.8, None)], end='blind', valves=[gate(0, 3.1, UP, 'CHWS-L-PACS7', 'chilled water supply, ACS-S5-S7')], **CP)
pipe('4" CHWR-L to ACS-S5-S7', 'CHWR-L', 4, [(33.1, K, -18.4), (None, 255.9, None), (40.6, None, None), (None, PE, None), (69.9, None, None), (None, 252.0, None), (None, None, -11.05), (71.9, None, None), (None, 244.8, None)], end='blind', valves=[gate(1, 4.2, UP, 'CHWR-L-PACS7', 'chilled water return, ACS-S5-S7')], **CP)
for a, zh in (('S', -11.95), ('R', -11.05)):
    for k, e in enumerate((245.25, 248.37)): pipe(f'2 1/2" CHW{a}-L, tier {k + 1} of ACS-S5-S7', f'CHW{a}-L', 2.5, [(71.9, e, zh), (72.67, None, None)], ins=1, r=1.0, small=True, end='flange', src=M2)
def cw(a, size, name, pts, **k): return pipe(name, f'CHW{a}-L', size, pts, ins=1.5 if size > 3 else 1, r=1.0, src=M6, **k)
cw('S', 4, '4" CHWS-L to ACS-S5-1', [(2.7, 256.5, -50.1), (1.2, None, None), (None, 257.3, None), (None, None, -50.1), (-0.8, None, -49.78), (-72.9, None, None), (None, None, -47.5), (None, 244.2, None), (-74.25, None, None), (None, 249.0, None)][:3] + [(-0.8, None, -49.78), (-72.9, None, None), (None, 252.6, None), (None, None, -47.5), (None, 244.2, None), (-74.25, None, None), (None, 249.0, None)], joins='5" CHWS-L', end='blind', valves=[gate(6, 3.9, S_, 'CHWS-L-ACS1', "chilled water supply to ACS-S5-1's cooling coil")])
cw('R', 4, '4" CHWR-L to ACS-S5-1', [(3.4, 256.38, -49.05), (0.6, None, None), (None, 254.6, None), (-77.2, None, None), (None, None, -47.5), (None, 244.2, None), (-75.35, None, None), (None, 249.0, None)], joins='6" CHWR-L, north', end='blind', valves=[gate(4, 6.4, S_, 'CHWR-L-ACS1', "chilled water return from ACS-S5-1's cooling coil")], fits=[[4, 4.4, 'control', S_]])
for a, x in (('S', -74.25), ('R', -75.35)):
    for k, e in enumerate((245.3, 246.8, 248.3)): cw(a, 2, f'2" CHW{a}-L, tier {k + 1} of ACS-S5-1', [(x, e, -47.5), (None, None, -48.237)], small=True, end='flange')
cw('S', 3, '3" CHWS-L to ACS-S5-2', [(-6.2, 257.3, -49.78), (None, 254.6, None), (None, None, -56.6), (None, 246.4, None), (-9.4, None, None), (None, 249.0, None)], end='blind', valves=[gate(2, 4.3, E_, 'CHWS-L-ACS2', "chilled water supply to ACS-S5-2's cooling coil")])
cw('R', 3, '3" CHWR-L to ACS-S5-2', [(-7.4, 254.6, -49.05), (None, None, -55.75), (None, 246.4, None), (-9.4, None, None), (None, 249.0, None)], end='blind', valves=[gate(1, 5.75, S_, 'CHWR-L-ACS2', "chilled water return from ACS-S5-2's cooling coil")], fits=[[1, 3.6, 'control', S_]])
for a, z in (('S', -56.6), ('R', -55.75)):
    for k, e in enumerate((247.1, 248.3)): cw(a, 1.5, f'1 1/2" CHW{a}-L, tier {k + 1} of ACS-S5-2', [(-9.4, e, z), (-10.056, None, None)], small=True, end='flange')
cw('S', 3, '3" CHWS-L to ACS-S5-3', [(8.0, 257.9, -43.4), (9.3, None, None), (None, 253.9, None), (25.7, None, None), (None, 244.2, None), (None, None, -55.9), (27.4, None, None), (None, 249.0, None)], end='blind', valves=[gate(3, 4.6, N_, 'CHWS-L-ACS3', "chilled water supply to ACS-S5-3's cooling coil")])
cw('R', 3, '3" CHWR-L to ACS-S5-3', [(6.4, 257.9, -43.4), (None, 253.4, None), (24.8, None, None), (None, 244.9, None), (None, None, -55.05), (27.4, None, None), (None, 249.0, None)], end='blind', valves=[gate(2, 5.4, W_, 'CHWR-L-ACS3', "chilled water return from ACS-S5-3's cooling coil")], fits=[[2, 3.6, 'control', W_]])
for a, z in (('S', -55.9), ('R', -55.05)):
    for k, e in enumerate((247.1, 248.3)): cw(a, 1.5, f'1 1/2" CHW{a}-L, tier {k + 1} of ACS-S5-3', [(27.4, e, z), (27.925 if a == 'S' else 28.006, None, None)], small=True, end='flange')
cw('S', 2, '2" CHWS-L, north', [(2.0, 256.5, -50.1), (None, 254.4, None), (None, None, -92.4), (-4.2, None, None), (None, None, -WALL)])
cw('R', 2, '2" CHWR-L, north', [(3.0, 256.38, -49.05), (None, 254.4, None), (None, None, -93.4), (-3.2, None, None), (None, None, -WALL)])
for n, suc, dis, sp, dp in (('1', (-77.7, -45.0), (-78.205, -45.183), [(-72.9, None, None), (None, 246.2, None), (None, None, -47.5)], [(None, 247.6, None), (-77.2, None, None), (None, None, -47.5)]),
                            ('2', (-10.6, -63.2), (-11.105, -63.383), [(-6.2, None, None), (None, 251.9, None), (None, None, -56.6)], [(None, 244.9, None), (-7.4, None, None), (None, 249.87, None), (None, None, -55.75)]),
                            ('3', (28.35, -64.6), (28.855, -64.417), [(27.4, None, None), (None, 245.35, None), (None, None, -55.9)], [(None, 244.75, None), (None, None, -65.15), (26.6, None, None), (None, 246.6, None), (None, None, -55.05), (27.4, None, None)]),
                            ('5', (40.5, 63.75), (40.317, 64.255), [(None, None, 61.4), (None, 245.4, None), (None, None, 58.95)], [(None, 247.4, None), (39.2, None, None), (None, None, 57.05)])):
    y = 243.0167; cw('S', 2, f"2\" suction of coil pump FP-S5-{n}", [(suc[0], y, suc[1])] + sp, valves=[]); cw('R', 2, f"2\" discharge of coil pump FP-S5-{n}", [(dis[0], 243.72, dis[1])] + dp, valves=[])
# (v2.19.13, items 49d, 50c: M-J-35 rev 1's coil pumps of ACS-S5-S6, one at each side, and of ACS-S5-S7; their loops like M-A-156's)
for n, sp, dp in (('2W', [(41.85, 243.0167, -7.95), (None, None, 2.15), (None, 244.9, None), (42.9, None, None)], [(42.033, 243.72, -8.455), (None, 246.4, None), (None, None, 3.1), (42.9, None, None)]),
                  ('2E', [(66.6, 243.0167, 10.95), (None, None, 12.2), (64.9, None, None), (None, 249.2, None), (None, None, 2.15), (62.0, None, None)], [(66.783, 243.72, 10.445), (None, 249.95, None), (64.9, None, None), (None, None, 3.1), (62.0, None, None)]),
                  ('3', [(69.1, 243.0167, -23.55), (None, None, -22.3), (71.2, None, None), (None, 246.9, None), (None, None, -17.5), (71.9, None, None), (None, None, -11.95)], [(69.283, 243.72, -24.055), (None, 249.6, None), (70.3, None, None), (None, None, -11.05), (71.9, None, None)])):
    cw('S', 2, f"2\" suction of coil pump FP-S5-S{n}", sp, valves=[]); cw('R', 2, f"2\" discharge of coil pump FP-S5-S{n}", dp, valves=[])
# ---------------------------------------------------------------- the flash tanks: vent to the main, safety valve blowing down into the plenum (M-A-3 rev 7), drains
pipe('3" vent of the flash tank by 503', 'LPS', 3, [(-28.4, L, -47.4), (None, 258.8, None), (None, None, -37.0), (-24.75, None, None), (None, 257.86, None)], ins=1.5, r=1.0, end='flange', src=M6, valves=[gate(1, 4.0, W_, 'FT-N-VENT', 'vent of the flash tank by 503')])
pipe('3" safety valve of the flash tank by 503', 'LPS', 3, [(-28.4, 258.8, -40.4), (-30.4, None, None), (None, 253.6, None)], ins=1.5, r=1.0, end='spill', src=M6, fits=[[0, 1.05, 'safety']], safety=['SV-N', 'safety valve of the flash tank by 503, its test lever'])
pipe('1 1/2" drain of the flash tank by 503', 'LPR', 1.5, [(-22.87, 257.2, -37.75), (None, None, -40.6)], ins=0, r=1.0, src=M6, fits=[[0, 1.3, 'trap']])
pipe('3" vent of the flash tank by 610', 'LPS', 3, [(96.6, S1, 70.0), (None, 252.72, None), (None, None, 31.7), (99.75, None, None), (None, 246.06, None)], ins=1, r=1.0, end='flange', src=M6, valves=[gate(1, 28.4, W_, 'FT-S-VENT', 'vent of the flash tank by 610')])
pipe('3" safety valve of the flash tank by 610', 'LPS', 3, [(96.6, 252.72, 38.4), (76.3, None, None), (None, 248.9, None)], ins=1, r=1.0, end='spill', src=M6, fits=[[0, 1.0, 'safety']], safety=['SV-S', 'safety valve of the flash tank by 610, its test lever'])
pipe('1 1/2" trap of the 10" HPS', 'HPR', 1.5, [(99.7, 243.3, 39.8), (None, None, 34.7), (None, 245.2, None), (99.75, None, 33.95)][:3] + [(None, None, 33.685)], ins=1, r=1.0, src=M6, fits=[[0, 2.6, 'trap']], valves=[gate(0, 3.9, UP, 'HPS-TRAP', 'high pressure drip trap at the reducing station')])
# (v2.19.6, the user's 31: the trap rigs of M-A-5 rev 5 S5-9 and the flash tank's own, M-A-2 rev 4: "1 1/4" MPR", "1" to LPR"; their fall and their way overhead ASSUMED)
pipe('1 1/4" drip of the 12" medium pressure steam', 'HPR', 1.25, [(X, R1, 54.0), (None, 246.9, None), (101.0, None, None), (None, None, 32.9), (99.75, None, None), (None, 245.965, None)], ins=1, r=1.0, src=P9, fits=[[2, 3.0, 'trap']], valves=[gate(2, 6.5, W_, 'MPS-TRAP-1', 'drip trap between PRV S5-1 and PRV S5-2')])
pipe('1 1/4" drip of the 8" medium pressure steam', 'HPR', 1.25, [(X, R2, 52.0), (None, 243.3, None), (101.0, None, None), (None, None, 49.0), (None, 246.9, None)], ins=1, r=1.0, src=P9, fits=[[2, 1.0, 'trap']], valves=[gate(2, 2.1, UP, 'MPS-TRAP-2', 'drip trap between PRV S5-3 and PRV S5-4')])
pipe('1" LPR of the flash tank by 610', 'LPR', 1, [(99.75, 245.0, 29.71), (None, None, 28.2), (None, 252.5, None), (82.15, None, None), (None, RH, None)], ins=0, r=1.0, src=f'{W3}: "1\" LPR"', fits=[[0, 0.75, 'trap']])
pipe('1" trap of the 16" LPS', 'LPR', 1, [(X, 243.0, 70.0), (None, None, 74.1), (None, 251.6, None), (68.3, None, None), (None, None, 44.6), (None, RH, None)], ins=0, r=1.0, src=f'{P9}: "trap rig", "1\" to LPR"', fits=[[0, 2.6, 'trap']], valves=[gate(0, 3.5, UP, 'LPS-TRAP', 'low pressure drip trap at the reducing station')])
# the end of the 6" main by VS-S5-1 (M-A-3 rev 7: "drip & trap end of main") and the 3" branch of the 4" return under it (M-A-2 rev 4: cut there)
pipe('1 1/4" drip at the end of the 6" LPS', 'LPR', 1.25, [(-83.5, 258.5, -78.7), (None, 257.5, None), (-85.4, None, None), (None, None, -79.2), (None, RH, None)], ins=0, r=1.0, src=f'{W3}: "drip & trap end of main"', fits=[[1, 1.2, 'trap']], valves=[gate(3, 11.6, S_, 'LPS-NW-DRIP', 'drip at the end of the 6\" low pressure steam main')])
pipe('3" LPR, branch by VS-S5-1', 'LPR', 3, [(-83.0, RH, -79.2), (None, 244.5, None), (None, None, -78.3), (-81.0, None, None)], ins=0, r=1.0, end='blind', src='M-A-2 rev 4 (its rise ASSUMED)')
# ---------------------------------------------------------------- the reheat coils in the ducts: steam from the mains, condensate down to the returns
RC = {k: (v['steam'][0], v['steam'][2], v['steam'][1], v['condensate'][1]) for k, v in json.load(open('data/tower_a/b6_coils.json')).items()}   # x, z, El of the steam's end, of the condensate's (tools/plans/ducts_check.ts)
def rcs(n, size, pts, last, ret, g, extra=()):
    pipe(f'{size}" LPS to RCS-S5-{n}', 'LPS', size, pts, ins=1, r=1.0, src=f'{W3}, M-A-156 rev 2', valves=[gate(g[0], g[1], g[2], f'LPS-RCS{n}', f'steam to reheat coil RCS-S5-{n}')], fits=[list(q) for q in extra]); last and pipe(f'1 1/2" LPS at RCS-S5-{n}', 'LPS', 1.5, last, ins=1, r=1.0, src=f'{W3}, M-A-156 rev 2', joins=f'{size}" LPS to RCS-S5-{n}')
    P, t = ret; pipe(f'1 1/2" LPR of RCS-S5-{n}', 'LPR', 1.5, P, ins=0, r=1.0, src=f'{W3}, M-A-2 rev 4', fits=[[t[0], t[1], 'trap']])
x, z, e, c = RC['1']; rcs('1', 2.5, [(-55.8, L, -47.4), (None, None, z - 0.6), (None, e, None), (None, None, z), (x - 0.95, None, None)], [(x - 0.65, e, z), (x, None, None)], ([(x, c, z), (-58.4, None, None), (None, None, -44.2), (None, RH, None), (None, None, -43.5)], (0, 1.2)), (0, 0.92, W_), [(1, 1.7, 'control', W_)])
x, z, e, c = RC['2']; rcs('2', 1.5, [(x + 0.78, L, -47.4), (None, e, None), (x, None, None), (None, None, z)], None, ([(x, c, z), (None, None, z - 0.4), (x - 2.2, None, None), (None, None, -45.95), (None, RH, None), (None, None, -43.5)], (3, 2.0)), (0, 1.35, E_))
x, z, e, c = RC['3']; rcs('3', 2, [(x - 1.05, L, -47.4), (None, e, None), (x, None, None)], None, ([(x, c, z), (x - 0.5, None, None), (None, None, -46.2), (None, RH, None), (None, None, -43.5)], (2, 2.0)), (0, 1.0, W_), [(0, 2.1, 'control', W_)])
x, z, e, c = RC['5']; x, z = x + 0.06 * 0.7682, z - 0.06 * 0.6402; rcs('5', 2, [(29.9, L, -47.4), (None, None, -45.6), (None, e, None), (None, None, z - 0.7042), (x + 0.845, None, None), (x + 0.4302, None, z - 0.3585)], [(x + 0.2766, e, z - 0.2305), (x - 0.0307, e, z + 0.0256)], ([(x, c, z), (None, None, z - 0.7), (27.6, None, None), (None, None, -44.08), (None, RH, None), (None, None, -43.5)], (2, 3.0)), (0, 0.95, UP), [(2, 1.4, 'control', UP)])
x, z, e, c = RC['6']; rcs('6', 2, [(39.9, LS, 47.8), (None, None, 45.4), (None, e, None), (x, None, None), (None, None, z + 0.65)], [(x, e, z + 0.45), (None, None, z)], ([(x, c, z), (None, None, 44.4), (44.2, None, None), (None, RH, None), (None, None, 43.6)], (1, 2.4)), (0, 1.2, UP), [(1, 1.4, 'control', S_)])
x, z, e, c = RC['7']; rcs('7', 1.5, [(x + 0.65, L, -47.4), (None, None, z + 0.5), (None, e, None), (x, None, None), (None, None, z)], None, ([(x, c, z), (None, None, z + 0.8), (87.9, None, None), (None, 254.3, None), (None, None, -44.2), (None, RH, None), (None, None, -43.5)], (3, 3.0)), (0, 1.2, UP), [(0, 2.4, 'control', UP)])
x, z, e, c = RC['8']; rcs('8', 1.5, [(47.6, L, -47.4), (None, None, -45.6), (None, e, None), (None, None, z), (x, None, None)], None, ([(x, c, z), (47.15, None, None), (None, None, -44.2), (44.55, None, None), (None, RH, None), (None, None, -43.5)], (1, 5.4)), (0, 0.9, UP), [(2, 1.4, 'control', UP)])
x, z, e, c = RC['9']; x9 = RC['9'][0]; xs, xc = max(json.load(open('data/tower_a/b6_coils.json'))['9'][k][0] for k in ('steam', 'condensate')), min(json.load(open('data/tower_a/b6_coils.json'))['9'][k][0] for k in ('steam', 'condensate'))
rcs('9', 2.5, [(43.8, S1, 66.6), (38.9, None, None), (None, e - 1.0, None), (None, None, z), (xs, None, None), (None, e - 0.6, None)], [(xs, e - 0.45, z), (None, e, None)], ([(xc, e, z), (None, e - 1.3, None), (20.333, None, None), (None, None, 74.95), (None, TR, None)], (3, 3.0)), (0, 2.4, UP), [(2, 2.4, 'control', UP)])
x, z, e, c = RC['10']; rcs('10', 2.5, [(22.77, LS, 47.8), (None, None, z - 1.2), (None, e, None), (x + 0.35, None, None)], [(x + 0.2, e, z - 1.2), (x, None, None), (None, None, z)], ([(x, c, z), (None, None, z - 0.72), (None, 255.95, None), (25.99, None, None), (None, None, 44.3), (None, RH, None), (None, None, 43.6)], (3, 6.0)), (0, 1.3, UP), [(0, 2.9, 'control', UP)])
# v2.19.6 (the user's 34, 56c, 60b, 68, 69b): "represent as drawn, where direction not shown, face the most accessible and non-intrusive direction": at the units along their own side, to the walkway or the plenum's wall,
# never across the passage to the next unit; the high ones to a side; what stands in their way there checked with every other thing in the room
TURN = {**dict.fromkeys('LPS-VS3-E LPS-VS5-W LPS-VS5-E LPS-VS6-W LPS-VS6-E LPS-ACSS6R-W LPS-ACSS7-W LPS-ACSS7R-W LPS-VS11-E LPS-VSS11-E LPS-VSS11-W CHWR-L-FILL CHWS-L-EAST'.split(), N_),
        **dict.fromkeys('LPS-VS4-W LPS-VS4-E LPS-VS9A LPS-VS9B LPS-VS9C LPS-VS10-E LPS-ACS5-E LPS-VS8-W LPS-VS8-E LPS-VS7-W CHWS-L-FILL CHWS-L-PACS7 LPS-RCS9'.split(), S_),
        **dict.fromkeys('LPS-VS1-N LPS-VS1-S LPS-VS2-S LPS-ACS1-N LPS-RISER-2 LPS-RISER-1 LPS-S-VS10 LPS-RCS10'.split(), E_), **dict.fromkeys('LPS-RCS5 LPS-RCS7 LPS-RCS8'.split(), W_), 'CHWR-L-PACS7': [0, .5, -.8660254]}
GATES = {v['id']: v for q in OUT for v in q['valves']}
for k, u in TURN.items(): GATES[k]['up'] = u
GATES['LPS-RCS6'].update(leg=1, at=2.7, up=S_)
json.dump(dict(src='M-A-3 rev 7; M-A-4 rev 4; M-A-5 rev 5; M-A-156 rev 2 (tools/plans/b6_pipes.py)', pipes=OUT), open('data/tower_a/b6_pipes.json', 'w'), indent=0)
print(len(OUT), 'pipes')
