# FLOOR 78 PLAN DATA: the Zone III sky lobby (A-B-137 core plan, A-AB-227 sky lobby plan, A-AB-229 elevations, A-AB-231 ceiling).
# f7x_base.py's core with the sky lobby's own: the shuttles' entrances along the main corridor's north side (PE 12-17 + CE 17 west of
# the north cross corridor, PE 18-23 east), the main corridor (z -24.22..-6.96, 134'-10" between the core's end walls), the four
# local lobbies open off its south side (banks B, C, D, A: their toilet rooms and chases on the office floors are lobbies here),
# the cross corridors north and south with their stainless-and-glass doors, and at each end a vestibule with the stair corridor
# north to stair #2 (west) / #1 (east) and the escalator hall south of it (west: E-7 / E-8 down to 77; east: E-9 / E-10 up to 79).
# The sky lobby's finishes, ceilings and lights are its own (21_f78.js): no planner ceilings here.
from f7x_base import *
_ns = base()
H, V, M, R = _ns['H'], _ns['V'], _ns['M'], _ns['R']
shuttle_band(_ns, True)
for b in 'ABCD': lobby_walls(_ns, b)
# the office floors' toilet rooms / chases / TE shaft in banks B, C, D: lobbies here
inB = lambda x0, x1: (lambda w: w['o'] == 'H' and x0 - .01 <= w['a'] and w['b'] <= x1 + .01 and -6.5 < w['k'] < 23)
drop(_ns, pred_w=lambda w: inB(-59.52, -48.76)(w) or inB(-32.83, -22.07)(w) or inB(21.38, 32.63)(w) or (w['o'] == 'V' and abs(w['k'] + 26.27) < .01)
                       or (w['o'] == 'H' and abs(w['k'] + 6.96) < .01 and w['a'] < -60) or (w['o'] == 'H' and abs(w['k'] + 6.9) < .01 and w['a'] > 3),
     pred_m=lambda q: q['kind'] in ('plumbing chase', 'TE & pipe shaft'),
     pred_r=lambda r: r['kind'] in ('restroom', 'powder', 'lobby'))
# the main corridor's south side: open into each lobby (full height to the corridor's vault spring), the wall between
# (the lobby mouths as the office floors': a winglet each side out to the lens band's edge, 1'-3" in from the lobby's wall line)
H(-6.96, -67.4, -4.03, O(-59.52 + 1.25, -48.76 - 1.25, full=True), O(-32.83 + 1.25, -22.07 - 1.25, full=True))
H(-6.9, 3.2, 67.3, O(21.38 + 1.25, 32.63 - 1.25, full=True), O(48.2 + 1.25, 58.8 - 1.25, full=True))
# the north cross corridor: walls each side from the shaft row to the shuttle face, its pair of doors at the north end (to the tenant floor)
V(-4.03, -43.65, SH_FACE, t=C)
V(3.24, -43.3, SH_FACE, t=C)
# the north alcove: the south alcove mirrored across the main corridor (the user) -- its own walls inside the cross corridor's, 8'-5 1/2" deep,
# the same stainless and glass pair at its far end; beyond it the cross corridor runs on north, open to the floor
NAZ = -24.22 - (1.25 + 6.93)
V(-3.62, NAZ, -24.22, t=.25)
V(2.79, NAZ, -24.22, t=.25)
H(NAZ, -4.03, 3.24, P(-2.98, 2.19, 'N'), t=.35)
# ends (F-1-78, 1998; the user's markup of the east end, 2026-11-11): the end corridor carries the main corridor's full width out to the
# windows -- its north wall from the AC shaft / chase (passing in front of their faces) to the glass, a door (7803) beside the shaft into the
# office north of it; its south wall on the main corridor's south line, from the glass in to the corridor that runs south.  Between the core's
# end wall and that corridor the escalators open off it (the escalator hall: the core's end wall, a wall beyond the escalators' outer edge, the
# hall's south wall); the corridor (5'-9") runs south between that wall and the offices' wall to the hall's south line.  The stair corridor runs
# north from it to stair #2 / #1, a door (7803) at its north end.
ECN, SL, HS = {-1: -23.7, 1: -23.38}, {-1: -6.96, 1: -6.9}, 23.6
EW, EC = {-1: -77.75, 1: 77.2}, {-1: -83.55, 1: 83.0}            # the wall beyond the escalators; the corridor's outer wall
for s in (-1, 1):
    xe = 67.3 if s > 0 else -67.4
    H(ECN[s], *((-WH, -73.54) if s < 0 else (73.39, WH)), D(*((-87.15, -84.4, 'E') if s < 0 else (81.95, 84.7, 'W')), 'N'), t=.45)   # north wall, door 7803 beside the shaft
    H(SL[s], *((-WH, EC[s]) if s < 0 else (EC[s], WH)), t=.45)                  # south wall: the offices beyond
    V(EW[s], SL[s], HS, t=.45, free=('a',))                                      # beyond the escalators (its north end free: the hall open to the end corridor)
    V(EC[s], SL[s], HS, t=.45)                                                   # the corridor's outer wall (the offices)
    H(HS, *((EC[s], xe) if s < 0 else (76.9, EC[s])), t=.45, **({} if s < 0 else dict(free=('a',))))   # the hall's / corridor's south wall (east: from 79's well;
                                                                                 # under the escalators' truss a low wall of its own, 21_f78.js)
    V(xe, -24.22, -23.07, t=.5, free=('b',))                                     # the corridor end: wall stubs to the lens bands (SF + 1'-0", SB - 1'-0")
    V(xe, -8.21, -6.96, t=.5, free=('a',))
# the stair corridors' north ends: the door 7803 out to the offices (hinged at the core's end wall, swinging out)
for k, x0, x1, hg in ((-43.3, 68.3, 71.1, 'W'), (-43.65, -71.1, -68.3, 'E')):
    w = next(w for w in _ns['WALLS'] if w['o'] == 'H' and abs(w['k'] - k) < .01 and w['a'] < x0 and w['b'] > x1)
    w['ops'].append(D(x0, x1, hg, 'N'))
# the south cross corridor: a 6'-6" alcove in marble 8'-5 1/2" deep off the main corridor, its stainless and glass pair at the far end
# (A-AB-227 / 229, F / 233), the cross corridor beyond to stair #3
V(-3.62, -6.96, 1.25, t=.25)
V(2.79, -6.9, 1.25, t=.25)
H(1.25, -4.03, 3.2, P(-3.0, 2.17, 'S'), t=.35)
R('main corridor', 'corridor', (-67.4, SH_FACE, 67.4, -6.96))
R('bank B lobby', 'lobby', (-59.52, -6.96, -48.76, 23.37))
R('bank C lobby', 'lobby', (-32.83, -6.96, -22.07, 23.8))
R('bank D lobby', 'lobby', (21.38, -6.9, 32.63, 23.52))
R('bank A lobby', 'lobby', (48.2, -6.9, 58.8, 23.52))
R('west end corridor', 'corridor', (-WH, -23.7, -67.4, -6.96), (-73.54, -43.65, -67.4, -23.7))
R('east end corridor', 'corridor', (67.3, -23.38, WH, -6.9), (67.3, -43.3, 73.39, -23.38))
R('west escalator hall', 'corridor', (-77.75, -6.96, -67.4, HS))
R('east escalator hall', 'corridor', (67.3, -6.9, 77.2, HS))
R('west south corridor', 'corridor', (-83.55, -6.96, -77.75, HS))
R('east south corridor', 'corridor', (77.2, -6.9, 83.0, HS))
R('south alcove', 'corridor', (-3.62, -6.96, 2.79, 1.25))
R('north alcove', 'corridor', (-3.62, NAZ, 2.79, SH_FACE))
R('cross corridor north', 'corridor', (-4.03, -43.5, 3.24, NAZ))
WALLS, MASSES, ROOMS = _ns['WALLS'], _ns['MASSES'], _ns['ROOMS']
for q in MASSES:                  # the core columns in the shuttle wall: furred behind the corridor's marble face (no bump in the verde)
    if q['kind'] == 'column' and q['z0'] < -24.22 < q['z1'] and -68 < q['x0'] < 68: q['z1'] = -24.22
TOILETS = {}
TENANT_CEIL = False
OPEN_AREA = 1e9
# the areas under suspended tile (21_f78.js builds it; tools/fire.py lays its devices out on it): the end corridors, stair corridors,
# escalator halls and the north cross corridor at 9'-8", the alcove at the lens line; a recessed downlight every 6' from 3' in,
# none where 79's escalator well opens the ceiling
import json as _json
TILE_H, ALCOVE_H = 9.67, 9.646
CROSS_N = (-3.62, NAZ, 2.79, -24.07)                   # the north alcove (finished as the south alcove, 21_f78.js)
ENDS = [(-WH, ECN[-1], -67.4, SL[-1]), (-73.54, -43.65, -67.4, ECN[-1]), (EW[-1], SL[-1], -67.67, HS), (EC[-1], SL[-1], EW[-1], HS),
        (67.3, ECN[1], WH, SL[1]), (67.3, -43.3, 73.39, ECN[1]), (67.57, SL[1], EW[1], HS), (EW[1], SL[1], EC[1], HS)]   # (the halls beside the wells: to the wall's base)
ALCOVE = (-3.62, -7.185, 2.79, 1.25)
_w = _json.load(open('/home/claude/v2/data/esc.json'))['wells']['79']
END_CUT = [(_w[0], _w[1], _w[2], min(_w[3], HS))]
def _frange(a, b, st):
    while a < b: yield round(a, 3); a += st
def _centred(a, b, st):                            # as many as fit at st centres, centred in a..b
    n = max(1, int((b - a - 2) // st) + 1)
    return [round((a + b) / 2 + (i - (n - 1) / 2) * st, 3) for i in range(n)]
END_CANS = [(x, z) for r in ENDS + [ALCOVE, CROSS_N] for x in _centred(r[0], r[2], 6) for z in _centred(r[1], r[3], 6)
            if not any(c[0] - 1 < x < c[2] + 1 and c[1] - 1 < z < c[3] + 1 for c in END_CUT)]
SKY = [(-67.4, -24.3, 67.3, -6.9), (-59.52, -6.96, -48.76, 23.4), (-32.83, -6.96, -22.07, 23.8), (21.38, -6.9, 32.63, 23.52), (48.2, -6.9, 58.8, 23.52)] + ENDS + [ALCOVE, CROSS_N]
OWN = SKY                        # the floors 21_f78.js lays itself (the other public corridors take the typical carpet)
CEIL_SKIP = SKY                  # (21_f78.js: the vault, the lobbies' drywall, the tile at the ends and cross corridors)
FULL_FACES = SKY                 # walls facing them run to the slab (finished by 21_f78.js)
# paint at the ends: light green only on the two walls that carry the main corridor's sides out to the windows (the end corridor's north wall and
# shaft faces, its south wall); every wall running north or south off that strip -- the stubs at the corridor's ends, the escalator halls, the
# stair corridors -- is the typical cream
GREEN_Z = [(ECN[-1], SL[-1]), (ECN[1], SL[1])]      # (west, east)
def SKY_CREAM(w, x, z):
    if abs(x) < 66.5: return False                  # (the main corridor: verde over it)
    if w['o'] == 'V': return True
    return not (w['o'] == 'H' and any(abs(w['k'] - g) < .5 for g in GREEN_Z[0 if x < 0 else 1]))
# the window bays at the corridor's ends: two carpet diamonds on the axis, a backless wooden bench at the window, two plants each side of it
END_BAYS = [dict(s=s, z=round((ECN[s] + SL[s]) / 2, 3), diamonds=[s * 82.0, s * 93.0], bench=s * (WH - 3.6),
                 plants=[(s * (WH - 3.3), ECN[s] + 1.9), (s * (WH - 5.6), ECN[s] + 1.5), (s * (WH - 3.3), SL[s] - 1.9), (s * (WH - 5.6), SL[s] - 1.5)]) for s in (-1, 1)]
from f81_plan import CORE_COLS, PANELS, RISERS, CPB, RELAY, DRYWALL

INLAYS = []
GLASS_DOORS = [(-0.42, 1.25, 8.302, 9.646), (-0.395, NAZ, 8.302, 9.646)]   # the cross corridors' stainless and glass pairs (F / 233): 8'-3 5/8" doors,
                                                                       # the frame's jambs up to the ceiling (the alcove's tile at the lens line), the head between them
PUBLIC = SKY + [(-4.03, -6.9, 3.2, 43.05), (-4.03, -43.5, 3.24, NAZ)]
CEIL_EDGES = [('H', -43.5, -4.03, 3.24)]          # the north cross corridor's ceiling stops where it opens to the floor (a fascia)
EXITS = [dict(x=-73.29, z=-41.3, n=(1, 0), mount='side', over=True, note='stair #2 (C) door'),
         dict(x=73.14, z=-41.3, n=(-1, 0), mount='side', over=True, note='stair #1 (A) door'),
         dict(x=2.95, z=22.2, n=(-1, 0), mount='side', over=True, note='stair #3 (B) door'),
         dict(x=-75.2, z=-23.475, n=(0, 1), mount='side', note='end corridor W: on its north wall (over the AC shaft), north to stair #2'),
         dict(x=75.2, z=-23.155, n=(0, 1), mount='side', note='end corridor E: on the stair enclosure, north to stair #1'),
         dict(x=-0.42, z=1.015, n=(0, -1), mount='flat', y=8.96, note='flush on the marble over the alcove doors (to stair #3)')]
# hall stations: each local lobby's west wall between its north and middle cars (as bank A on 82), UP only (78 is the bottom of their run;
# bank A's both ways: PE 78 / 79 go on down to 77);
# the shuttles': at each end of each bank, on the marble between its last two cars (PE 12 / 13; PE 18 / 19; PE 22 / 23; the user) -- at the west
# bank's core end CE 17's station takes that pier, so the shuttles' is between PE 15 / 16; DOWN only (the top of their run), the firemen's key
# over the two nearer the corridor's centre; CE 17 its own beside it; FE 50 and CE 6 as on 82 (the recall key: 78 is designated).  Only the local banks'
# stations carry the floor sign over them (sign)
SKY_FACE = -24.07 + .065                   # the shuttle face's marble
CALLS = [dict(x=x, z=3.6, nx=1, nz=0, sign=True, **({} if b == 'A' else dict(dirs=[1])), note='bank ' + b) for b, x in (('B', -59.27), ('C', -32.58), ('D', 21.63), ('A', 48.45))] + \
        [dict(x=x, z=SKY_FACE, nx=0, nz=1, dirs=[-1], key=abs(x) < 30, note='shuttles') for x in (-56.53, -25.0, 14.19, 56.7)] + \
        [dict(x=-14.4, z=SKY_FACE, nx=0, nz=1, dirs=[-1], key=False, note='CE 17'),
         dict(x=-5.3, z=7.25, nx=0, nz=1, note='freight FE#50'),
         dict(x=-6.2, z=23.25, nx=0, nz=-1, note='freight CE#6')]
