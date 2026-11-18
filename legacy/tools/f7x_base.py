# FLOORS 77-80 (Zone III sky lobby block): the core below the shuttle machine rooms.  Every one of them shares 81's south core,
# north shaft row and end stairs (B-135 / B-137 / B-139 / B-141 against B-143); what differs is the north band -- the shuttle
# hoistways (PE 12-17, CE 17 west of the north cross corridor, PE 18-23 east) run from the shaft row down to their entrance face at
# z -24.22 (B-137): pits at 77, the sky lobby entrances at 78, the runby and overhead at 79 / 80 -- and the local lobbies.
# base(f) -> the 81 core's carried walls / masses / rooms (exec of f81_plan.py up to its "81 only" part) for floor f's own edits.
import re
from f82_plan import WH, D, P, O, E, C, CEIL, ELEV_H
SRC = open('/home/claude/v2/tools/f81_plan.py').read()
CARRIED = SRC[:SRC.index('# ================================================================ 81 only')]
def base():
    ns = {}
    exec(CARRIED, ns)
    return ns
# the shuttle hoistway band: bays between these x lines (B-137), the car in each, its entrance 5'-2" wide centred in the bay
SH_W = [-67.4, -56.35, -46.0, -35.4, -25.0, -14.4, -4.03]
SH_E = [3.24, 14.25, 25.0, 35.4, 46.0, 56.7, 67.4]
CARS_W = ['PE 12', 'PE 13', 'PE 14', 'PE 15', 'PE 16', 'CE 17']
CARS_E = ['PE 18', 'PE 19', 'PE 20', 'PE 21', 'PE 22', 'PE 23']
SH_FACE, SH_BACK = -24.22, -38.38
def shuttle_band(ns, entrances):
    """hoistway masses + the entrance face wall; entrances: True at the sky lobby (78), False elsewhere"""
    H, V, M = ns['H'], ns['V'], ns['M']
    for xs, cars, back, nm in ((SH_W, CARS_W, -38.38, 'hoistways PE#12-17'), (SH_E, CARS_E, -37.95, 'hoistways PE#18-23')):
        ops = []
        if entrances:
            for i, car in enumerate(cars):
                c = (xs[i] + xs[i + 1]) / 2
                ops.append(E(round(c - 2.585, 3), round(c + 2.585, 3), car))
        H(SH_FACE, xs[0], xs[-1], *ops, t=.3)
        M(xs[0], back, xs[-1], SH_FACE, nm)
# the local banks' entrances on their lobby walls (z: north / middle / south car, as bank A on 82)
EZ = [(-3.83, 0.55), (6.7, 10.62), (16.73, 20.7)]
BANKS = {'B': ((-59.52, ['PE 83', 'PE 82', 'PE 81']), (-48.76, ['PE 84', 'PE 85', 'PE 86'])),
         'C': ((-32.83, ['PE 87', 'PE 88', 'PE 89']), (-22.07, ['PE 90', 'PE 91', 'PE 92'])),
         'D': ((21.38, ['PE 95', 'PE 94', 'PE 93']), (32.63, ['PE 96', 'PE 97', 'PE 98'])),
         'A': ((48.2, ['PE 78', 'PE 79', 'PE 80']), (58.8, ['PE 77', 'PE 76', 'PE 75']))}
def lobby_walls(ns, bank, cars=None):
    """replace the bank's two side walls with ones carrying the entrances of `cars` (default: all six)"""
    for x, ids in BANKS[bank]:
        ns['WALLS'][:] = [w for w in ns['WALLS'] if not (w['o'] == 'V' and abs(w['k'] - x) < .01 and w['a'] < 0 < w['b'])]
        ops = [E(a, b, c) for (a, b), c in zip(EZ, ids) if cars is None or c in cars]
        z0 = -6.96 if x < 0 else -6.9
        ns['V'](x, z0, 23.8 if bank == 'C' else 23.52 if x > 0 else 23.37, *ops, t=.5)
def fa_closet(ns):
    """the fire alarm (PSR) closet of 77 / 79: cut from the north-west corner of the closet behind the janitor closet (E-077-2 / -3 on
    77, the user's plan of it for 79; a little larger than drawn), its own door onto the corridor between the janitor closet's and
    the closet's -- hinged south, swinging out, as the closet's door now is, moved south past it.  Returns the closet rect"""
    V, H, R = ns['V'], ns['H'], ns['R']
    ns['WALLS'][:] = [w for w in ns['WALLS'] if not (w['o'] == 'V' and abs(w['k'] - 3.2) < .01 and w['a'] < 0 < w['b'])]
    ns['ROOMS'][:] = [r for r in ns['ROOMS'] if r['name'] != 'closet S']
    V(3.2, -6.9, 43.05, D(1.87, 4.83, 'S', 'W'), D(20.7, 23.7, 'S', 'E'), D(26.5, 29.4, 'N', 'E'), D(30.3, 33.1, 'S', 'W'), D(34.8, 37.6, 'S', 'W'),
      t=0.5)   # stair B, janitor closet, fire alarm closet, closet S
    H(34.4, 3.2, 7.6, t=.42); V(7.6, 29.9, 34.4, t=.42)
    R('fire alarm closet', 'concrete', (3.2, 29.9, 7.6, 34.4))
    R('closet S', 'concrete', (7.6, 29.9, 13.19, 34.4), (3.2, 34.4, 13.19, 38.66))
FA_LIGHTS = [('R', 5.4, 32.15), ('R', 8.2, 36.5)]          # the fire alarm closet's; closet S's, moved off the partition
def drop(ns, pred_w=None, pred_m=None, pred_r=None):
    if pred_w: ns['WALLS'][:] = [w for w in ns['WALLS'] if not pred_w(w)]
    if pred_m: ns['MASSES'][:] = [q for q in ns['MASSES'] if not pred_m(q)]
    if pred_r: ns['ROOMS'][:] = [r for r in ns['ROOMS'] if not pred_r(r)]
