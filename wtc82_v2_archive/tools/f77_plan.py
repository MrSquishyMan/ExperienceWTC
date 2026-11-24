# FLOOR 77 PLAN DATA: the core of a blank floor of the sky lobby block (f7x_base.py: 81's south core, shaft row and end stairs;
# B-13x core plan): the shuttle hoistway band (no entrances -- their pits), two closets each side between it and the corridor,
# bank A's lobby with PE 78 / 79 only (the two cars that also serve 77 and 79).
from f7x_base import *
_ns = base()
shuttle_band(_ns, False)
lobby_walls(_ns, 'A', None if 77 == 80 else ['PE 78', 'PE 79'])
H, V, M, R = _ns['H'], _ns['V'], _ns['M'], _ns['R']
# corridor north wall: a closet door in each closet; the closets' dividing walls
H(-15.1, -67.4, -4.03, D(-55.0, -52.0, 'E', 'N'), D(-23.0, -20.0, 'W', 'N'))
H(-14.95, 3.24, 67.4, D(20.0, 23.0, 'E', 'N'), D(52.0, 55.0, 'W', 'N'))
V(-67.4, -24.22, -15.1, t=C); V(-35.7, -24.22, -15.1); V(-4.03, -43.65, -15.1, t=C)
V(3.24, -43.3, -14.95, t=C); V(35.4, -24.22, -14.95); V(67.4, -24.22, -14.95, t=C)
H(-23.7, -84.4, -73.54); H(-23.38, 73.39, 81.68)
R('closet NW', 'concrete', (-67.4, -24.22, -35.7, -15.1)); R('closet NWC', 'concrete', (-35.7, -24.22, -4.03, -15.1))
R('closet NEC', 'concrete', (3.24, -24.22, 35.4, -14.95)); R('closet NE', 'concrete', (35.4, -24.22, 67.4, -14.95))
# 77 has a fire alarm closet (E-077-2 / -3: the small room with the TSC; E-42: its detector, FIRE ALARM CLOSET) -- a PSR floor
fa_closet(_ns)
WALLS, MASSES, ROOMS = _ns['WALLS'], _ns['MASSES'], _ns['ROOMS']
TOILETS = _ns['TOILETS']
from f81_plan import TENANT_CEIL, OPEN_AREA, CEIL_BREAKS, CEIL_EDGES, EXITS, PUBLIC, CORE_COLS, PANELS, RISERS, CPB, RELAY, CALLS, DRYWALL, INLAYS
CALLS = [dict(c, dirs=[1]) if 'passenger' in c['note'] else c for c in CALLS]      # 77: the bottom of PE 78 / 79's run -- UP only
from f81_plan import CORE_LIGHTS as _CL
CORE_LIGHTS = [q for q in _CL if q[:3] != ('R', 7.8, 33.7)] + FA_LIGHTS + [('R', x, -19.7) for x in (-51.5, -19.8, 19.3, 51.4)]
