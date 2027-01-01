"""v2.20.1: the masonry of B4 (Sub-level 3, El 264'-0") in Tower A -> data/tower_a/b4_walls.json (src/building/b4_walls.ts builds it).
usage: python tools/plans/b4_walls.py <b4_solids.json from tools/plans/b6_dump.ts ... 262 276>

The rules are B6's (b6_walls.py): every face from its dimension string, nothing traced or scaled; the columns' 3" block first, tight on the steel, the walls up to it; no block in steel; where a wall and a
column's block would step by an inch or two they are flush (the user: no small jut-outs).  E(ft, in), N(ft, in) are the sheets' strings; which figure comes from where: docs/readings/b4_architecture.md.
A wall with facing tile is one course of glazed face block, 6" + 2" = 8" (A-A-10 note 8, A-A-11 note 7).  Doors without a string stand 6" clear of the rough wall beside them, as the plans draw them to within
2" (A-A-5's general note); the few others as drawn, said so."""
import collections, json, os, re, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import block_cut
from block_cut import Body, corners, layer
block_cut.CONC = re.compile(r'^arch:b[34]:(slab|casing|hh|band|collar|edge)|^edge$')      # (the floor over it is B3's)
from wall_kit import FILLED, GROUT, IN, LT, Walls
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))).replace('\\', '/') + '/'
C, FL, TOP = 103.583, 264., 274.                      # (up to B3's floor: the cutter ends the block under its slab and casings)
def E(ft, i=0.): return round(C - ft - i / 12, 5)
def N(ft, i=0.): return round(C - ft - i / 12, 5)
CONC = {'concrete', 'slab', 'slab_trowel', 'concrete_rough', 'cmu', 'rigid_insul', 'slurry'}
RVT = json.load(open(ROOT + 'data/tower_a/b6b5_rvt.json', encoding='utf-8'))

B, pipes, shaft = [], {}, collections.defaultdict(list)
for q in json.load(open(sys.argv[1], encoding='utf-8')):
    t = q[6]
    if q[4] < FL - .3 or q[1] > TOP + .1 or re.search(r':(anchor|collar)(:|$)', t) or t.startswith(('slurry', 'arch:b4:guard', 'arch:b3:guard')): continue
    if t.startswith('arch:stair') and q[7] in CONC: continue
    if t.startswith('str:b5:post:pipe'): pipes.setdefault((round((q[0] + q[3]) / 2), round((q[2] + q[5]) / 2)), []).append(q[:6]); continue
    B.append(Body(q[:3], q[3:6], t, q[7] not in CONC, q[8] or None, q[9] if len(q) > 9 else None))
    m = re.match(r'col:(?:core|interior|perimeter):(\w+)', t)
    if m and q[1] < 268 < q[4]: shaft[m[1]].append(q[:6])
used = []
for v in pipes.values():
    a = np.array(v); p = [*a[:, :3].min(0), *a[:, 3:].max(0)]
    for u in used:
        if abs(u[0] - p[0]) < .5 and abs(u[2] - p[2]) < .5:
            for k in range(3): u[k] = min(u[k], p[k]); u[k + 3] = max(u[k + 3], p[k + 3])
            break
    else: used.append(p)
for p in used: B.append(Body(p[:3], p[3:], 'post', True))
SH = {k: (min(q[0] for q in v), min(q[2] for q in v), max(q[3] for q in v), max(q[5] for q in v)) for k, v in shaft.items()}
kit = Walls(B, re.compile(r'^(str:b[345]:|col:|brace:|arch:b[34]:(guard|stair|ladder|rail))'))
put, W, src, boxes, prisms, polys, doors, srcs, INSIDE = kit.put, kit.W, kit.src, kit.boxes, kit.prisms, kit.polys, kit.doors, kit.srcs, kit.INSIDE
print(len(B), 'bodies;', len(used), 'posts;', len(SH), 'columns')

# ------------------------------------------------------------------------------------------------ 1. the columns' 3" block
OUT, OUTF, IF, JF, T3 = -N(208, 5), -N(208, 11), -N(205, 8), -N(205, 7), 3 * IN        # (as B6: the outer wall's faces; the perimeter block's inside face; at Stair J-4)
EC, WC = E(99, 11), E(107, 3)                         # the corridor walls' far faces: the core columns' steel stands on them, the 8" wall itself covers that side
wraps = {}
def col(c, sides='WENS', **at):
    """sides: which of W, E, N, S; at: a face where a wall's string puts it, not 3" off the steel"""
    a, b, p, q = SH[c]; f = {'W': a - T3, 'E': p + T3, 'N': b - T3, 'S': q + T3}; f.update(at); s = f'A-A-10 / A-A-11: column {c}: 3" block round it, tight on the steel (A-A-5)'
    x0, x1 = f['W'] if 'W' in sides else a, f['E'] if 'E' in sides else p
    if 'N' in sides: put('x', f['N'], b, x0, x1, FL, TOP, 'cmu', s)
    if 'S' in sides: put('x', q, f['S'], x0, x1, FL, TOP, 'cmu', s)
    if 'W' in sides: put('z', f['W'], a, b, q, FL, TOP, 'cmu', s)
    if 'E' in sides: put('z', p, f['E'], b, q, FL, TOP, 'cmu', s)
    wraps.setdefault(c, []).append(Body((x0, FL, f['N'] if 'N' in sides else b), (x1, TOP, f['S'] if 'S' in sides else q), 'column', False))
n5, s5 = N(146, 8), N(141, 7)                         # the 500 row's walls: their outer faces
n10, s10 = N(65, 4.5), N(60, 6)                       # the 1000 row's
AT = {'501': ('WENS', dict(N=n5)), '503': ('WENS', dict(N=n5, S=s5)), '504': ('WNS', dict(N=n5, S=s5)), '505': ('ENS', {}), '506': ('WENS', dict(N=n5, S=s5)),
      '601': ('WENS', {}), '603': ('WENS', dict(E=E(127, 11), S=N(127, 1.5))), '604': ('WNS', dict(S=N(127, 1.5))), '605': ('ENS', dict(S=N(127, 2.5))),
      '703': ('WENS', dict(E=E(116, 9))), '705': ('ENS', {}), '706': ('WENS', {}), '803': ('WENS', dict(E=E(116, 9), S=N(96, 1))), '804': ('ENS', dict(S=N(96, 1.5))), '805': ('WENS', dict(S=N(96, 1.5))),
      '903': ('WENS', dict(E=E(127, 11), N=N(80, .5))), '904': ('WNS', dict(N=N(80, 2.5))), '905': ('ENS', {}), '906': ('WENS', dict(N=N(80, .5))),
      '1003': ('WENS', dict(N=n10, S=s10)), '1004': ('WNS', dict(N=n10, S=s10)), '1005': ('ENS', dict(N=n10, S=s10)), '1006': ('WENS', dict(N=n10, S=s10)), '1001': ('WENS', dict(S=s10)),
      '502': ('WENS', dict(N=n5, S=s5)), '507': ('WENS', dict(N=n5, S=s5)), '508': ('WENS', dict(N=n5, S=s5)), '1002': ('WENS', dict(N=N(65, 7), S=s10)), '1007': ('WENS', dict(N=N(65, 7), S=s10)), '1008': ('WENS', dict(N=N(65, 7), S=s10))}
CORE = {k['id'] for k in RVT['core_columns'] + RVT['intermediate_columns']}
for c in sorted(SH):
    if len(c) == 3 and c[0] in '1234' or c not in CORE: continue
    if c == '704':                                    # (it stands in the hoistway's corner, its flanges' tips bare in it, as at B5: A-A-11)
        a, b, p, q = SH[c]; s = 'A-A-11, sub-level 3: column 704: 3" block on its north and west sides, outside the shaft'
        put('x', b - T3, b, a - T3, E(107, 3), FL, TOP, 'cmu', s); put('z', a - T3, a, b, N(107, 6), FL, TOP, 'cmu', s); wraps[c] = [Body((a - T3, FL, b - T3), (p, TOP, N(107, 6)), 'column', False)]
    else: k, at = AT.get(c, ('WENS', {})); col(c, k, **at)
for c in sorted(SH):                                  # the wall columns: three sides, closed by the outer wall behind; standing free at an open bay they have their fourth side
    if not (len(c) == 3 and c[0] in '1234'): continue
    a, b, p, q = SH[c]; w = c[0]; ax = 'x' if w in '13' else 'z'; sg = -1 if w in '14' else 1; u0, u1 = (a, p) if ax == 'x' else (b, q); s = f'A-A-10: column {c}: 3" block round it, to the outer wall'
    f = JF if c in ('151', '154', '157') else IF
    for v0, v1 in ((u0 - T3, u0), (u1, u1 + T3)): put('z' if ax == 'x' else 'x', v0, v1, *sorted((sg * f, sg * OUT)), FL, TOP, 'cmu', s)
    put(ax, *sorted((sg * f, sg * (f + T3))), u0, u1, FL, TOP, 'cmu', s)
    if c in ('459', '436', '401'):                    # (no outer wall behind them)
        put(ax, -OUT, a, u0, u1, FL, TOP, 'cmu', s + '; its back too: no outer wall stands behind it')
    lo, hi = sorted((sg * f, sg * OUT)); v = (u0 - T3, lo, u1 + T3, hi) if ax == 'x' else (lo, u0 - T3, hi, u1 + T3); wraps.setdefault(c, []).append(Body((v[0], FL, v[1]), (v[2], TOP, v[3]), 'column', False))
INSIDE.extend(b for v in wraps.values() for b in v)
def U(c, side): b = wraps[c][0]; return float({'W': b.lo[0], 'E': b.hi[0], 'N': b.lo[2], 'S': b.hi[2]}[side])
print(len(wraps), 'columns in block')

# ------------------------------------------------------------------------------------------------ openings
def mo(m, w): return (m - w / 2 - .5 * IN, m + w / 2 + .5 * IN)
def dr(m, w=3., h=7., up=0.): a, b = mo(m, w); return (a, b, FL, FL + up + h + .5 * IN, 1)
def by(face, sg, w=3.): return round(face + sg * (.5 + w / 2), 5)          # a door 6" clear of a rough wall's face, on its sg side
def door(name, axis, n0, n1, m, w, h, hinge, swing, mark, sheet, sill=0., curb=0., leaves=1, louvre=0, push=0, base=FL, lip=1.25 * IN, key=None):
    """n0, n1: the masonry's faces; m: the opening's middle; hinge: -1 / +1 the end the leaf hangs at; swing: -1 / +1 the side it opens to; key: the side its lock's key is on (the room's outside)"""
    n0, n1 = sorted((n0, n1)); doors.append({'name': name, 'axis': axis, 'n': [round(n0, 4), round(n1, 4)], 'm': round(m, 5), 'w': w, 'h': h, 'base': base, 'curb': round(curb, 5), 'sill': round(sill, 4), 'hinge': hinge, 'swing': swing, 'leaves': leaves,
                  'louvre': louvre, 'push': push, 'lip': round(lip, 5), 'src': f'{sheet}: door {mark} (A-A-6 rev 33): {name}', **({'key': key} if key else {})})
A10, A11, A18, GL = 'A-A-10 rev 14', 'A-A-11 rev 9, sub-level 3', 'A-A-18 rev 11, plan at El 264', 'glazed face block on the corridor\'s side, 6" + 2" (A-A-10 note 8)'
g = 1.25 * IN

# ------------------------------------------------------------------------------------------------ 2. the corridor (E 107'-3" / 106'-7" and 100'-7" / 99'-11": 6'-0" clear)
WT, ET = E(106, 7), E(100, 7)                         # its two tiled faces
SLN, SLS, SLW = N(14, 3), N(8, 3), E(114, 6)          # the south lobby's faces
NLS, NLE, NLN = N(197, 7), E(84, 10), N(205)          # the north lobby's
LOW, HIGH = N(58, 6), N(148, 8)                       # the four doors by 504 / 505 and 1004 / 1005: 6" clear of the walls N 146'-8" and 60'-6"
D35, DCL, D80 = by(N(108, 8), -1, 3.75), by(N(102, 1.5), -1), by(N(96, 1.5), 1)      # Stair 3, the closet, the storage south of the electric closet
AIR = [(N(170, 2), N(164, 2), 272., TOP), (N(160, 2), N(154, 2), 272., TOP), (N(49, 2), N(43, 2), 272., TOP), (N(38, 2), N(32, 2), 272., TOP)]      # "openings in masonry wall for air transfer", from (+8'-0") to the slab (sections A, B, C)
HOSE = [(N(126, 4.5), N(123, 11.5), FL + 3., FL + 6., 1), (N(83, 1), N(80, 8), FL + 3., FL + 6., 1)]      # v2.20.6: the two hose cabinets (A-A-11: 2'-5" wide; A-AB-269 rev 4: 3'-0" high, their head 6'-0" over the floor); what is in them: src/building/hose_station.ts
AS = ' (E 107\'-3" / 106\'-7"); its openings over the ceiling: "openings in masonry wall for air transfer" (sections A - C)'
W('Corridor, west wall, north leg', 'z', WC, WT, -IF, N(96, 9), FL, TOP, 0, s=f'{A10}, {A11}: {GL}' + AS, holes=[dr(HIGH), HOSE[0]] + AIR[:2])
W('Corridor, west wall, south leg', 'z', WC, WT, N(80, 2.5), SLN, FL, TOP, 0, s=f'{A10}, {A11}: {GL}' + AS, holes=[dr(LOW)] + AIR[2:])
W('Corridor, east wall', 'z', ET, EC, NLS, N(7, 7), FL, TOP, 0, s=f'{A10}, {A11}: {GL} (E 100\'-7" / 99\'-11"); its openings over the ceiling: for air transfer', holes=[dr(HIGH), dr(LOW), dr(D35, 3.75), dr(DCL), dr(D80), HOSE[1]] + AIR)
WD = by(N(96, 1), 1)                                  # the door by 803: 6" clear of the landing's tiled wall
# (v2.20.5, the user: "its too tall": A-A-6 has a C-8 of 7'-10 1/4", but the same mark stands on A-A-13 and A-A-15 under corridor ceilings of +7'-6" and +7'-9", where such a door cannot be: 7'-0", as C-18, 2'-6" x 7'-0"; the
#  width is the plan's own "2'-6"")
JD = N(83, 6.5)                                       # the janitor's closet's door: as drawn (2'-0" of block south of it)
W('Corridor, wide part, west wall', 'z', E(118, 5.5), E(117, 9.5), N(96, 1), N(80, 2.5), FL, TOP, 0, s=f'{A11}: {GL} (E 118\'-5 1/2" / 117\'-9 1/2")', holes=[dr(WD), dr(JD, 2.5)])
W('South lobby, north wall', 'x', N(14, 11), SLN, SLW, WC, FL, TOP, 0, s=f'{A10}: {GL} (N 14\'-11" / 14\'-3")')
VD = (SLN + SLS) / 2                                 # as drawn: in the middle of the lobby's 6'-0"
W('South lobby, west wall', 'z', E(115, 2), SLW, N(14, 11), N(7, 7), FL, TOP, 0, s=f'{A10}: {GL} (E 115\'-2" / 114\'-6")', holes=[dr(VD, 3.75)])
W('South lobby, south wall', 'x', SLS, N(7, 7), SLW, ET, FL, TOP, 0, s=f'{A10}: {GL} (N 8\'-3" / 7\'-7")')
door('Tenant Storage', 'z', WC, WT, HIGH, 3, 7, 1, -1, 'A-2 / R, 11', A11, key='push'); door('Tenant Storage', 'z', ET, EC, HIGH, 3, 7, 1, 1, 'A-2 / R, 11', A11, key='push')
door('Tenant Storage', 'z', WC, WT, LOW, 3, 7, -1, -1, 'A-2 / R, 11', A11, key='push'); door('Tenant Storage', 'z', ET, EC, LOW, 3, 7, -1, 1, 'A-2 / R, 11', A11, key='push')
door('Stair 3', 'z', ET, EC, D35, 3.75, 7, 1, 1, 'A-7 / R, 5', A11, push=1); door('the closet', 'z', ET, EC, DCL, 3, 7, 1, -1, 'A-4 / R, 10', A11)
door('Tenant Storage', 'z', ET, EC, D80, 3, 7, -1, 1, 'A-2 / R, 11', A11, key='push'); door('Tenant Storage', 'z', E(118, 5.5), E(117, 9.5), WD, 3, 7, -1, -1, 'A-2 / R, 11', A11, key='push')
door('Janitor\'s Closet', 'z', E(118, 5.5), E(117, 9.5), JD, 2.5, 7, 1, 1, 'C-8 / R, 10', A11, louvre=1, key='pull')
door('the vestibule', 'z', E(115, 2), SLW, VD, 3.75, 7, -1, 1, 'A-7 / R, 10', A10)      # (v2.20.18, the user: no crossbar: its hardware set, 10, is the closets', the stairs' are 5 and 7)

# ------------------------------------------------------------------------------------------------ 3. the north lobby (El 264'-6"): its floor is the pad's, its door opens north to the elevator lobby, another contract's
BE = (E(91, 7), E(85, 7))                             # "6'-0"" between 133 and 136
W('North lobby, north wall', 'x', -IF, NLN, WC, E(84, 2), FL, TOP, 0, s=f'{A10}: {GL} (N 205\'-8" / 205\'-0")', holes=[(sum(BE) / 2 - 2.5 - .5 * IN, sum(BE) / 2 + 2.5 + .5 * IN, FL, FL + .5 + 7 + .5 * IN, 1)])
W('North lobby, south wall', 'x', NLS, N(196, 11), EC, NLE, FL, TOP, 0, s=f'{A10}: {GL} (N 197\'-7" / 196\'-11")')
W('North lobby, east wall', 'z', NLE, E(84, 2), NLN, N(196, 11), FL, TOP, 0, s=f'{A10}: {GL} (E 84\'-10" / 84\'-2")')
door('the elevator lobby', 'x', -IF, NLN, sum(BE) / 2, 5, 7, 0, -1, 'B-8 / S, 12', A10, leaves=2, louvre=1, base=FL + .5)
REV = f'{A10}: the reveal of the door to the elevator lobby, "6\'-0""'
for n_, a, b in (('west', U('133', 'E'), BE[0]), ('east', BE[1], U('136', 'W'))): W(f'North lobby, the door\'s {n_} reveal', 'x', -OUTF, -OUT, a, b, FL, TOP, 0, s=REV)

# ------------------------------------------------------------------------------------------------ 4. the core north of the wide corridor: the pit of PE 16 / CE 17, the shafts by it, F.E. 50's hoistway
B6_ = f'{A11}: 6" block'
W('Steam shaft, north wall', 'x', n5, N(146, 2), U('503', 'E'), E(117, 9), FL, TOP, 0, s=B6_ + ' (N 146\'-8" / 146\'-2")')
W('Steam shaft, east wall', 'z', E(118, 3), E(117, 9), n5, N(142, 1), FL, TOP, 0, s=B6_ + ' (E 118\'-3" / 117\'-9")')
W('Pipe shaft by 504, north wall', 'x', n5, N(146, 2), E(110, 10), U('504', 'W'), FL, TOP, 0, s=B6_); W('Pipe shaft by 504, west wall', 'z', E(110, 10), E(110, 4), n5, N(142, 1), FL, TOP, 0, s=B6_ + ' (1\'-0" clear)')
PD = by(E(117, 9), 1)
W('North pit, north wall', 'x', N(142, 1), s5, E(128, 5), WC, FL, TOP, 0, s=B6_ + ' (N 142\'-1" / 141\'-7")', holes=[dr(PD)])
W('North pit, west wall', 'z', E(128, 5), E(127, 11), N(142, 1), N(127, 7.5), FL, TOP, 0, s=B6_ + ' (E 128\'-5" / 127\'-11": 20\'-8" clear)')
W('North pit, south wall', 'x', N(127, 7.5), N(127, 1.5), E(128, 5), WC, FL, TOP, 0, s=B6_ + ' (N 127\'-7 1/2" / 127\'-1 1/2": 13\'-11 1/2" clear)')
door('the pit of elevators 16 and 17', 'x', N(142, 1), s5, PD, 3, 7, -1, -1, 'A-3 / Y, 1', A11, sill=g)
HC = f'{A11}: the standpipe\'s hose cabinet: 6" block behind it'
W('Hose cabinet by 604, west wall', 'z', E(109, 4), E(108, 10), N(127, 1.5), N(123, 5.5), FL, TOP, 0, s=HC + ' (E 109\'-4" / 108\'-10": 1\'-7" clear)'); W('Hose cabinet by 604, south wall', 'x', N(123, 11.5), N(123, 5.5), E(109, 4), WC, FL, TOP, 0, s=HC)
FE = f'{A11}: F.E. 50\'s hoistway, 6" block'
W('F.E. 50 shaft, north wall', 'x', N(107, 6), N(107), U('703', 'E') - .5, SH['704'][0], FL, TOP, 0, s=FE + ' (N 107\'-6" / 107\'-0")')
W('F.E. 50 shaft, west wall', 'z', E(117, 3), E(116, 9), N(107, 6), N(96, 9), FL, TOP, 0, s=FE + ' (E 117\'-3" / 116\'-9": 9\'-6" clear)')
W('F.E. 50 shaft, south wall', 'x', N(96, 9), N(96, 1), E(117, 9.5), WT, FL, TOP, 0, s=f'{A11}: {GL} (N 96\'-9" / 96\'-1": 9\'-11" and 4" for the doors)', holes=[(E(112) - 2.2625, E(112) + 2.2625, FL, FL + .125 * IN + 7 + 11.5 * IN, 1)])   # (v2.20.3: head G: the lantern box, 7'-6" + 5 1/2" over the tile, under two loose angles 5 x 3 1/2 x 5/16: src/building/fe50.ts)

# ------------------------------------------------------------------------------------------------ 5. the shaft by 506; Stair 3, the closets
W('A.C. shaft by 506, north wall', 'x', n5, N(146, 2), E(85, 4), U('506', 'W'), FL, TOP, 0, s=B6_); W('A.C. shaft by 506, south wall', 'x', N(142, 1), s5, E(85, 4), U('506', 'W'), FL, TOP, 0, s=B6_)
W('A.C. shaft by 506, west wall', 'z', E(85, 4), E(84, 10), n5, s5, FL, TOP, 0, s=B6_ + ' (E 85\'-4" / 84\'-10": 4\'-10" clear)')
W('Stair 3, north wall', 'x', N(127, 2.5), N(126, 8.5), EC, E(86, 10), FL, TOP, 0, s=B6_ + ' (N 127\'-2 1/2" / 126\'-8 1/2")')
W('Stair 3, east wall of the flight up', 'z', E(90), E(89, 6), N(126, 8.5), N(115, 2), FL, TOP, 0, s=B6_ + ' (E 90\'-0" / 89\'-6")')
W('A.C. shaft by Stair 3, east wall', 'z', E(87, 4), E(86, 10), N(126, 8.5), N(120, 10.5), FL, TOP, 0, s=B6_ + ' (E 87\'-4" / 86\'-10": 1\'-9" clear and a 5" ledge)')
W('A.C. shaft by Stair 3, south wall', 'x', N(121, 4.5), N(120, 10.5), E(89, 6), E(86, 10), FL, TOP, 0, s=B6_ + ' (N 121\'-4 1/2" / 120\'-10 1/2")')
W('Stair 3, north wall of the flights down', 'x', N(115, 8), N(115, 2), E(89, 6), E(77, 8), FL, TOP, 0, s=B6_ + ' (N 115\'-8" / 115\'-2")')
W('Stair 3, east wall', 'z', E(78, 2), E(77, 8), N(115, 8), N(92, 5), FL, TOP, 0, s=B6_ + ' (E 78\'-2" / 77\'-8")')
W('Stair 3, south wall', 'x', N(92, 11), N(92, 5), E(88, 7), E(77, 8), FL, TOP, 0, s=B6_ + ' (N 92\'-11" / 92\'-5")')
W('Stair 3, west wall of the flights down', 'z', E(88, 7), E(88, 1), U('706', 'S') - .25, N(92, 5), FL, TOP, 0, s=B6_ + ' (E 88\'-7" / 88\'-1")')
W('Closet, north wall', 'x', N(108, 8), N(108, 2), EC, U('706', 'W'), FL, TOP, 0, s=B6_ + ' (N 108\'-8" / 108\'-2")')
W('Electric closet, north wall', 'x', N(102, 1.5), N(101, 7.5), EC, E(88, 7), FL, TOP, 0, s=B6_ + ' (N 102\'-1 1/2" / 101\'-7 1/2")')
ED = E(95, 4.5)                                       # its door: as drawn
W('Electric closet, south wall', 'x', N(96, 7.5), N(96, 1.5), U('804', 'E'), U('805', 'W'), FL, TOP, 0, s=B6_ + ' (N 96\'-7 1/2" / 96\'-1 1/2")', holes=[dr(ED, 2.5)])
door('Electric Closet C', 'x', N(96, 7.5), N(96, 1.5), ED, 2.5, 7, -1, 1, 'C-13 / P, 1', A11, louvre=1, key='pull')
CB = f'{A11}: "2" high conc. curb", 4" wide, round the conduits\' opening in Electric Closet C\'s slab'
put('z', E(92, 6), E(92, 2), N(101, 7.5), N(96, 7.5), FL, FL + 2 * IN, 'curb', CB, extra=INSIDE)
# the 4" partition under the flight up (N 121'-11" and on under its inner string): up to the string's underside
def under(name, axis, n0, n1, u0, u1, foot, head, s):
    m = (head[1] - foot[1]) / (head[0] - foot[0]); y = lambda u: foot[1] + m * (u - foot[0]) - IN / 16; u0, u1 = sorted((u0, u1)); n0, n1 = sorted((n0, n1)); q = [(u0, FL), (u1, FL), (u1, y(u1)), (u0, y(u0))]
    prisms.append({'axis': axis, 'n': [round(n0, 5), round(n1, 5)], 'pts': [[round(float(v), 5) for v in c] for c in q], 'kind': 'cmu', 'src': src(f'{name}: 4" block. {s}')}); kit.done.append(kit.prism(axis, n0, n1, q))
PT = f'{A11}: "4" block partition up to under side of stair"'
# (v2.20.3, the user: "this is b6s stair wall vs b4. b4 isnt set under the steps correctly": as B6's: the 4" on the treads' side of the string, E 95'-1 1/2", under the flight, not on its open side; on to the platform's wall
#  behind the newel; that one up to its channel, El 268.281)
under('Under Stair 3\'s flight up', 'z', E(95, 1.5) - 4 * IN, E(95, 1.5), N(121, 11), N(117, 5.5), (N(117, 5), 264.576), (N(121, 8), 267.932), PT + ' (dashed, 4" west of the inner string at E 95\'-1 1/2")')
W('Under Stair 3\'s north platform', 'x', N(122, 3), N(121, 11), E(95, 1.5) - 4 * IN, E(90), FL, 268.281, 0, s=PT + ' (N 122\'-3" / 121\'-11")')

# ------------------------------------------------------------------------------------------------ 6. the core south of the wide corridor
JC = f'{A11}: the janitor\'s closet, 6" block'
W('Janitor\'s closet, west wall', 'z', E(129, 2), E(128, 8), N(86, .5), U('903', 'N'), FL, TOP, 0, s=JC + ' (E 129\'-2" / 128\'-8": 10\'-2 1/2" clear)')
W('Janitor\'s closet, north wall', 'x', N(86, .5), N(85, 6.5), E(129, 2), E(118, 5.5), FL, TOP, 0, s=JC + ' (N 86\'-0 1/2" / 85\'-6 1/2")')
W('A.C. and pipe space, north wall', 'x', N(82, 6.5), N(82, .5), E(128, 8), E(125, 11), FL - 2 * IN, TOP, 0, s=JC + ': "A.C. & pipe space" (3\'-0", 6", 2\'-0")'); W('A.C. and pipe space, east wall', 'z', E(126, 5), E(125, 11), N(82, .5), N(80, .5), FL - 2 * IN, TOP, 0, s=JC + ': "A.C. & pipe space" (2\'-3" wide, its figure worn)')
SD = by(E(117, 9.5), 1)
W('South pit, north wall, at the janitor\'s closet', 'x', N(80, .5), N(79, 6.5), U('903', 'E'), E(118, 5.5), FL, TOP, 0, s=B6_ + ' (N 80\'-0 1/2" / 79\'-6 1/2")')
W('South pit, north wall', 'x', N(80, 2.5), N(79, 6.5), E(118, 5.5), WT, FL, TOP, 0, s=f'{A11}: {GL} (N 80\'-2 1/2" / 79\'-6 1/2")', holes=[dr(SD)])
door('the pit of elevators 7 and 6', 'x', N(80, 2.5), N(79, 6.5), SD, 3, 7, -1, -1, 'A-3 / R1, 1', A11, sill=g)
W('South pit, west wall', 'z', E(128, 5), E(127, 11), N(80, .5), N(65, 4.5), FL, TOP, 0, s=B6_ + ' (E 128\'-5" / 127\'-11")')
W('South pit, south wall', 'x', N(65, 10.5), N(65, 4.5), E(128, 5), WC, FL, TOP, 0, s=B6_ + ' (N 65\'-10 1/2" / 65\'-4 1/2": 13\'-8" clear)')
W('Shafts by 1003 and 1004, south wall', 'x', N(61), s10, U('1003', 'E'), U('1004', 'W'), FL, TOP, 0, s=B6_ + ' (N 61\'-0" / 60\'-6")')
W('Pit of elevator 5, north wall', 'x', N(80, .5), N(79, 6.5), E(89, 8), U('906', 'W'), FL, TOP, 0, s=B6_, holes=[dr(by(U('906', 'W'), -1))])
door('the pit of elevator 5', 'x', N(80, .5), N(79, 6.5), by(U('906', 'W'), -1), 3, 7, 1, -1, 'A-3 / Y, 1', A11, sill=g)
W('Pit of elevator 5, west wall', 'z', E(89, 8), E(89, 2), N(80, .5), N(65, 4.5), FL, TOP, 0, s=B6_ + ' (E 89\'-8" / 89\'-2": 9\'-11" clear)'); W('Pit of elevator 5, east wall', 'z', E(79, 3), E(78, 9), N(79, 6.5), N(65, 4.5), FL, TOP, 0, s=B6_ + ' (E 79\'-3" / 78\'-9")')
W('Pit of elevator 5 and A.C. pipe shaft, south wall', 'x', N(65, 10.5), N(65, 4.5), EC, E(78, 9), FL, TOP, 0, s=B6_ + ' (N 65\'-10 1/2" / 65\'-4 1/2")')
W('A.C. pipe shaft, north wall', 'x', N(71, 3.5), N(70, 9.5), EC, E(89, 8), FL, TOP, 0, s=B6_ + ' (N 71\'-3 1/2" / 70\'-9 1/2": 4\'-11" clear)')
W('Pipe shaft by 1005, east wall', 'z', E(96, 10), E(96, 4), N(65, 4.5), s10, FL, TOP, 0, s=B6_ + ' (1\'-0" clear)'); W('Pipe shaft by 1005, south wall', 'x', N(61), s10, U('1005', 'E'), E(96, 4), FL, TOP, 0, s=B6_)
W('A.C. shaft by 1006, west wall', 'z', E(90, 1), E(89, 7), N(65, 4.5), s10, FL, TOP, 0, s=B6_ + ' (E 90\'-1" / 89\'-7": 9\'-6" clear)'); W('A.C. shaft by 1006, south wall', 'x', N(61), s10, E(90, 1), U('1006', 'W'), FL, TOP, 0, s=B6_)
W('Hose cabinet by 905, east wall', 'z', E(97, 11), E(97, 5), N(83, 7), U('905', 'S'), FL, TOP, 0, s=HC + ' (E 97\'-11" / 97\'-5": 2\'-0" clear)'); W('Hose cabinet by 905, north wall', 'x', N(83, 7), N(83, 1), EC, E(97, 11), FL, TOP, 0, s=HC)
for a, b in ((U('905', 'N'), U('905', 'N') + T3), (U('905', 'S') - T3, U('905', 'S'))): W('Hose cabinet by 905, by the column', 'x', a, b, U('905', 'E'), E(97, 11), FL, TOP, 0, s=HC)

# ------------------------------------------------------------------------------------------------ 7. the plenums (the fresh air intake's: M-A-9) and the two A.C. shafts: 6" on the plenum's side, 2" insulation, 4", 1" parging
P10 = f'{A10}: 1\'-0" double wall of the A.C. transfer plenum'; e0, e1 = E(169, 2), E(168, 2); a0, a1 = E(155, 8), E(154, 8); w0, w1 = E(194, 8), E(193, 8)
W('Northwest plenum, the strip by 101', 'z', E(200, 5), E(199, 5), -OUT, N(193, 4), FL, TOP, -1, None, 'p', s=P10 + ' (E 200\'-5" / 199\'-5")')
W('Northwest plenum, north wall', 'x', N(194, 4), N(193, 4), E(200, 5), e1, FL, TOP, 1, 'p', 'm', s=P10 + ' (N 194\'-4" / 193\'-4")')
W('Northwest plenum, east wall', 'z', e0, e1, N(194, 4), U('501', 'N'), FL, TOP, -1, 'm', None, s=P10 + ' (E 169\'-2" / 168\'-2": 36\'-3" from the west skin)')
AC = f'{A10}: 1\'-0" double wall of the A.C. shaft'
DN, DS_ = by(N(105, 1), -1), by(E(202, 9), 1)         # the plenums' two doors: 6" clear of the south wall, and of the shaft's wall south of it (drawn within 4" of it)
W('Northwest A.C. shaft, south wall', 'x', N(124, 3), N(123, 3), w0, a1, FL, TOP, -1, 'p', 'm', s=AC + ' (N 124\'-3" / 123\'-3")')
W('Northwest A.C. shaft, east wall', 'z', a0, a1, N(142, 1), N(123, 3), FL, TOP, -1, 'm', 'm', s=AC + ' (E 155\'-8" / 154\'-8": 13\'-6" clear)')
W('Northwest A.C. shaft, north wall', 'x', N(142, 1), N(141, 1), U('501', 'W'), a1, FL, TOP, 1, None, 'm', s=AC + ' (N 142\'-1" / 141\'-1"), on past 501 to the west side of its block, as drawn')      # (v2.20.7: it had ended at its east side)
W('Northwest plenum, west wall south of the shaft', 'z', w0, w1, N(124, 3), N(104, 1), FL, TOP, -1, None, 'm', s=P10 + ' (E 194\'-8" / 193\'-8")', holes=[dr(DN, up=8 * IN)])
W('Northwest plenum, south wall', 'x', N(105, 1), N(104, 1), -IF, w1, FL, TOP, -1, None, 'm', s=P10 + ' (N 105\'-1" / 104\'-1")')
door('the fresh air intake plenum', 'z', w0 - IN, w1, DN, 3, 7, 1, -1, 'A-3 / Z1, 1', A10, sill=g, curb=8 * IN)
W('Southwest plenum, north wall', 'x', N(83, 11), N(82, 11), -IF, a1, FL, TOP, 1, None, 'm', s=P10 + ' (N 83\'-11" / 82\'-11")', holes=[dr(DS_, up=8 * IN)])
door('the fresh air intake plenum', 'x', N(83, 11), N(82, 11) + IN, DS_, 3, 7, 1, 1, 'A-3 / Z1, 1', A10, sill=g, curb=8 * IN)
W('Southwest A.C. shaft, east wall', 'z', a0, a1, N(83, 11), N(65, 1), FL, TOP, -1, 'm', 'm', s=AC + ' (E 155\'-8" / 154\'-8")')
W('Southwest A.C. shaft, south wall', 'x', N(66, 1), N(65, 1), U('1001', 'W'), a1, FL, TOP, -1, None, 'm', s=AC + ' (N 66\'-1" / 65\'-1"), on past 1001 to the west side of its block, as drawn')
W('Southwest plenum, east wall', 'z', e0, e1, U('1001', 'S'), OUT, FL, TOP, -1, s=P10 + ' (E 169\'-2" / 168\'-2")')
for c, a, b, f0, f1 in (('501', n5, N(142, 1), n5, N(146, 2)), ('1001', N(65, 1), s10, N(61), s10)):
    W(f'Pipe shaft by {c}, outer wall', 'x', f0, f1, U(c, 'E'), E(164, 2), FL, TOP, 0, s=f'{A10}: 6" block'); W(f'Pipe shaft by {c}, east wall', 'z', E(164, 8), E(164, 2), a, b, FL, TOP, 0, s=f'{A10}: 6" block (3\'-6" clear)')

# the shafts that stand alone by the core's columns (each round its opening in the floor)
BOX = f'{A10}: 6" block round the shaft'
def box_(c, side, far, z0, z1, what, t=.5):
    """c: its column, whose block closes it; side: the side of the column it is on; far: the inner face of its far wall; z0, z1: the outer faces of its north and south walls"""
    x, o = U(c, side), (far + t if side == 'E' else far - t)
    for nm, a, b in (('north', z0, z0 + t), ('south', z1 - t, z1)): W(f'{what} by {c}, {nm} wall', 'x', a, b, x, o, FL, TOP, 0, s=BOX)
    W(f'{what} by {c}, {"east" if side == "E" else "west"} wall', 'z', *sorted((far, o)), z0 + t, z1 - t, FL, TOP, 0, s=BOX)
box_('502', 'E', E(144, 1), n5, s5, 'A.C. shaft'); box_('507', 'W', E(65, 7), n5, s5, 'A.C. shaft'); box_('508', 'W', E(42, 6), n5, s5, 'Pipe and steam shaft')
# (v2.21.10, the user: the sheet's wall goes round the steam shaft only, an L at the shaft's south-west corner; the rest is one pipe shaft)
W('Pipe and steam shaft by 508, division', 'z', E(41, 6), E(41), N(144, 3), N(142, 1), FL, TOP, 0, s=BOX + ' (from 508: 10", 7", 7", 6", 1\'-0", 6")'); W('Pipe and steam shaft by 508, division of the west part', 'x', N(144, 3), N(143, 9), E(42, 6), E(41, 6), FL, TOP, 0, s=BOX + ' (over the floor\'s 8" strip)')
box_('1002', 'E', E(144, 1), N(65, 7), s10, 'A.C. shaft'); box_('1007', 'W', E(63, 1), N(65, 7), s10, 'A.C. shaft'); box_('1008', 'W', E(42, 6), N(65, 7), s10, 'Pipe shaft')
box_('608', 'E', E(33, 5), U('608', 'N'), U('608', 'S'), 'A.C. shaft')          # (on the strings of its opening, SCA-4 and SCA-6: N 130'-9" / 127'-7 1/2", E 33'-5"; its north wall flush with the column's block, as drawn: 3" clear of the opening.  v2.20.18, the user: "col 608 shaft walls don't line up with the core column CMU walls": its south wall too, by the string it stood 3 1/2" out)

# ------------------------------------------------------------------------------------------------ 8. the tower's outer wall, the skins before the bracing, what stands in its bays
OW = f'{A10}: the tower\'s outer wall, 6" block outside the perimeter columns (N 208\'-5" / 208\'-11")'; SK = f'{A10}: the 6" wall before the diagonal bracing, flush with the columns\' block (as at B6)'; F, O = OUTF, OUT; CR = -U('101', 'W')
NE1, NE2 = U('159', 'E'), U('201', 'N')               # the re-entrant northeast corner: its walls flush with the two columns' block (A-A-18, M-A-9)
JN = by(U('151', 'W'), -1)                            # J-4's outer door, 6" clear of 151's block
R0, R1 = U('336', 'E'), E(117, 9)                     # the recess at the refrigeration plant's stair
W('Outer wall, north, west part', 'x', -F, -O, -CR, U('133', 'E'), FL, TOP, 0, s=OW); W('Outer wall, north, east part', 'x', -F, -O, U('136', 'W'), NE1, FL, TOP, 0, s=OW, holes=[dr(JN)])
# (v2.20.6, the user: "at the southern wall, there is a portion of the CMU that is butted outward") A-A-10 rev 14 and A-A-12 rev 17 draw it, A-A-9 rev 9 in its cloud: "line of wall above at El. 257'-0\"", from E 149'-10 1/2" on.
# Its string is worn on both sheets: its inner face 1'-8" from the columns' line read, 6" block; drawn it stands 5" to 7" out on three sheets: 5" by the string.  It starts on 348's line.
J0, JP, JO, JFO = E(163, 7), E(149, 10.5), O + 5 * IN, F + 5 * IN
JW = f'{A10}, A-A-12, A-A-9 rev 9 ("line of wall above at El. 257\'-0\""): from column 348\'s line to the plant\'s stair the outer wall stands 5" further out, 6" block; glazed block on its outer face'
W('Outer wall, south, the part standing out', 'x', JO, JFO, J0, JP, 262.75, TOP, 0, s=JW); W('Outer wall, south, the part standing out, from El 257', 'x', JO, JFO, JP, R0, 257., TOP, 0, s=JW + '; from E 149\'-10 1/2" east it starts at El 257\'-0", over the plant\'s operating platform')
W('Recess at the plant\'s stair, west wall', 'z', R0 - .5, R0, O, JO, FL, TOP, 0, s=JW + ': its return beside 336')
kit.cast((-45., 262.75, O - .02), (R0, FL, JO), 'The floor\'s edge run out to the wall that stands out: without it a slot of 5" would stand open down to B5 (ASSUMED: no sheet draws the edge here)')
# (v2.20.7, the user: "got gaps in between the slab and CMU wall at the south perimeter now": over B4 it is B3's 18" band that ends on the columns' outer plates, 1 1/2" short of the wall and 6 1/2" of the part that stands out)
B3E = min(float(b.hi[2]) for b in B if b.tag == 'arch:b3:band' and b.hi[2] > O - .3); B3B = min(float(b.lo[1]) for b in B if b.tag == 'arch:b3:band' and b.hi[2] > O - .3)
for a, b, z in ((U('359', 'W'), J0, O), (J0, R0 - .5, JO), (E(117, 3), U('301', 'E'), O)): kit.cast((a, B3B, B3E - .02), (b, TOP, z), 'B3\'s 18" band run out to the outer wall: its edge stands on the columns\' outer plates (SCA-6 "G"), the slot between was open (ASSUMED: no sheet draws the joint)')
W('Outer wall, south, down past the slab\'s edge', 'x', O + .01, F, R0, F, 262.75, FL, 0, s=OW + ': down to B6\'s, the slab stopping on the columns\' outer plates here (the user, v2.5.10: the refrigeration plant stands beyond)')
W('Outer wall, east', 'z', O, F, NE2, U('259', 'S'), FL, TOP, 0, s=OW)
W('Outer wall, south, west part', 'x', O, F, U('359', 'W'), J0, FL, TOP, 0, s=OW + '; glazed block on its outer face, toward the refrigeration plant'); W('Outer wall, south, east part', 'x', O, F, E(117, 3), U('301', 'E'), FL, TOP, 0, s=OW + '; glazed block on its outer face, toward the refrigeration plant')
for a, b in (('457', '439'), ('433', '427'), ('424', '403')): W(f'Outer wall, west, {a} - {b}', 'z', -F, -O, U(a, 'N'), U(b, 'S'), FL, TOP, 0, s=OW)
W('Northeast corner, the wall south of 159', 'z', NE1 - .5, NE1, -IF, NE2 + .5, FL, TOP, 0, s=f'{A18}, M-A-9: 6" block, flush with 159\'s block'); W('Northeast corner, the wall west of 201', 'x', NE2, NE2 + .5, NE1, F, FL, TOP, 0, s=f'{A10}, M-A-9: 6" block, flush with 201\'s block')
door('the space north of Stair J-4', 'x', -F, -O, JN, 3, 7, -1, 1, 'A-2 / P, 3', A18)
def skin(a, b, face=IF):
    w = a[0]; sg = -1 if w in '14' else 1; ax = 'x' if w in '13' else 'z'; s0, s1 = ('E', 'W') if ax == 'x' else ('S', 'N'); u0, u1 = U(a, s0), U(b, s1)
    if u0 > u1: u0, u1 = U(b, s0), U(a, s1)
    W(f'Skin, {a} - {b}', ax, *sorted((sg * face, sg * (face + .5))), u0, u1, FL, TOP, 0, s=SK)
for r in ('103 106 109', '139 142', '203 206', '215 218', '230 233', '239 242 245', '251 254', '348 345', '339 336', '359 357 354 351', '409 406 403', '433 430 427', '457 454 451 448 445 442 439 436'):
    r = r.split()
    for a, b in zip(r, r[1:]): skin(a, b)
W('Skin, the shaft\'s end to 409', 'z', -IF - .5, -IF, N(39, 5.5), U('409', 'N'), FL, TOP, 0, s=SK)
W('Skin, 351 to the plenum\'s wall', 'x', IF, IF + .5, U('351', 'E'), e0, FL, TOP, 0, s=SK); W('Skin, the plenum\'s wall to 348', 'x', IF, IF + .5, e1, U('348', 'W'), FL, TOP, 0, s=SK)
J3 = 'A-A-18: 3" block before the bracing (N 205\'-10" / 205\'-7")'
for a, b in (('151', '154'), ('154', '157')): W(f'Stair J-4, north side, {a} - {b}', 'x', -JF - T3, -JF, U(a, 'E'), U(b, 'W'), FL, TOP, 0, s=J3)
# across the two cut corners, from block to block (as B6's)
R2 = 2 ** -.5
def clip(q, t, v, s):
    out = []
    for i in range(len(q)):
        a, b = q[i], q[(i + 1) % len(q)]; da, db = s * (a[t] - v), s * (b[t] - v)
        if da >= -1e-9: out.append(a)
        if (da > 1e-9 and db < -1e-9) or (da < -1e-9 and db > 1e-9): u = da / (da - db); out.append([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u])
    return out
def diagonal(sg, a, b, what):
    I = sg * -IF; K = CR; k = sg * .5 * 2 ** .5; P = [[-sg * K, I - k], [-sg * K, I], [I, -sg * K], [I - k, -sg * K]]
    # (v2.20.6, the user: "opening above the NW corner?": it ended level at El 271'-9", 1'-4" under the floor's edge.  Now up to whatever concrete is over it, in pieces cut along that concrete's edges)
    lo, hi = np.min(P, 0), np.max(P, 0); over = [b_ for b_ in B if not b_.soft and b_.lo[1] > 271 and b_.lo[1] < 273.6 and b_.lo[0] < hi[0] and b_.hi[0] > lo[0] and b_.lo[2] < hi[1] and b_.hi[2] > lo[1]]
    xs, zs = (sorted({round(float(lo[t]), 4), round(float(hi[t]), 4)} | {round(float(v), 4) for b_ in over for v in (b_.lo[2 * t], b_.hi[2 * t]) if lo[t] < v < hi[t]}) for t in (0, 1)); n = 0
    for x0, x1 in zip(xs, xs[1:]):
        for z0, z1 in zip(zs, zs[1:]):
            q = P
            for t, v, s_ in ((0, x0, 1), (0, x1, -1), (1, z0, 1), (1, z1, -1)): q = clip(q, t, v, s_)
            if len(q) < 3 or abs(sum(q[i][0] * q[(i + 1) % len(q)][1] - q[(i + 1) % len(q)][0] * q[i][1] for i in range(len(q)))) / 2 < 4e-4: continue
            m = ((x0 + x1) / 2, (z0 + z1) / 2); tops = [float(b_.lo[1]) for b_ in over if b_.lo[0] < m[0] < b_.hi[0] and b_.lo[2] < m[1] < b_.hi[2]]; assert tops, ('no concrete over the wall', what, m); n += 1
            polys.append({'pts': [[round(v, 4) for v in p] for p in q], 'bot': FL, 'top': round(min(tops), 4), 'kind': 'cmu', 'src': src(f'{A10}: the 6" wall across the {what} corner, from {a} to {b}, up to the floor over it')})
    print(what, 'corner:', n, 'pieces')
diagonal(1, '101', '459', 'northwest'); diagonal(-1, '301', '259', 'southeast')

# ------------------------------------------------------------------------------------------------ 9. the shafts along the outer wall (each opening of the floor walled round; A-A-10's strings, SCA-4's openings)
SF = f'{A10}: A.C. shaft along the outer wall, 6" block'
def shafts(nm, ax, sg, f, u0, u1, ends=(1, 1), t=.5, to=IF):
    """f: the wall's inner face (toward the shaft); u0, u1: the outer faces of its two ends, 6" walls out to the columns' block"""
    u0, u1 = sorted((u0, u1)); n0, n1 = sorted((sg * f, sg * (f - t))); W(nm, ax, n0, n1, u0, u1, FL, TOP, 0, s=SF); o = 'z' if ax == 'x' else 'x'
    for k, (a, b) in enumerate(((u0, u0 + .5), (u1 - .5, u1))):
        if ends[k]: W(nm + ', its ends', o, a, b, *sorted((sg * f, sg * to)), FL, TOP, 0, s=SF)
d = lambda ft, i=0.: -N(ft, i); e = lambda ft, i=0.: E(ft, i)      # (distances from the middle, for the west and north / the east and south walls)
shafts('Shaft 112 - 121', 'x', -1, d(201, 11), E(165, 2), E(132)); shafts('Shaft 124 - 127', 'x', -1, d(201, 1), E(125, 2), E(113, 7)); W('Shaft by 130', 'x', N(202, 7), N(202, 3), E(113, 7), WC, FL, TOP, 0, s=f'{A10}: 4" block (N 202\'-7" / 202\'-3")')
W('A.C. and pipe shaft 136 - 139, south wall', 'x', N(197, 5), N(196, 11), E(84, 2), E(73, 7), FL, TOP, 0, s=SF + ' (N 197\'-5" / 196\'-11")'); W('A.C. and pipe shaft 136 - 139, east wall', 'z', E(74, 1), E(73, 7), -IF, N(197, 5), FL, TOP, 0, s=SF + ' (E 74\'-1" / 73\'-7")')
shafts('Shaft 142 - 148', 'x', -1, d(201, 1), E(63, 7), E(42), (1, 0))
FD = by(E(6, 3), -1, 2.5)                             # the fan room's door: 6" clear of the shaft's wall south of it
W('A.C. fan room, south wall', 'x', N(183, 7), N(183, 1), E(14, 1), IF, FL, TOP, 0, s=f'{A10}: the A.C. fan room, 6" block (N 183\'-7" / 183\'-1")', holes=[dr(FD, 2.5, up=4 * IN)])
door('A.C. Fan Room', 'x', N(183, 7), N(183, 1), FD, 2.5, 7, 1, 1, 'A-1 / P, 4', A10, curb=4 * IN)
shafts('Shaft 206 - 215', 'z', 1, e(5, 9), N(183, 7), N(153, 6.5), (0, 1)); shafts('Shaft 218 - 230', 'z', 1, e(5, 7), N(143, 7.5), N(103, 7)); shafts('Shaft 233 - 239', 'z', 1, e(4, 9), N(93, 7), N(73, 7))
shafts('Shaft 245 - 251', 'z', 1, e(5, 5), N(45, 2), N(33, 7)); shafts('Shaft 254 - 257', 'z', 1, e(8, 3), N(23, 7), N(13, 7))
shafts('Shaft 345 - 339', 'x', 1, N(7, 7), E(153, 7), E(133, 7)); shafts('Shaft 333 - 315, east of the lobby', 'x', 1, N(7, 7), EC, E(52), (0, 1)); shafts('Shaft 309 - 303', 'x', 1, N(7, 7), E(35, 2), E(12))
W('Shaft 333 - 315, west end', 'z', E(115, 2), E(114, 8), N(7, 7), IF, FL, TOP, 0, s=SF + ' (E 115\'-2" / 114\'-8")')
shafts('Shaft 436 - 439', 'z', -1, d(204, 1), N(133, 7), N(123, 7)); shafts('Shaft 424 - 409', 'z', -1, d(203, 3), N(82, 11), U('409', 'N') + .5, (0, 1))   # v2.20.13 (the user, 2026-12-29: "mechanical"): its south end by column 409, as M-A-9 rev 7 has shaft S7-13 round VS S7-19; A-A-10 rev 14 has it at N 39'-5 1/2"
# the vestibule before the refrigeration plant's stair
VS = f'{A10}: the vestibule, 6" block'
W('Vestibule by 336, west wall', 'z', E(123, 8), E(123, 2), N(14, 11), IF, FL, TOP, 0, s=VS + ' (E 123\'-8" / 123\'-2": 8\'-0" clear)'); W('Vestibule by 336, north wall', 'x', N(14, 11), N(14, 5), E(123, 8), E(115, 2), FL, TOP, 0, s=VS + ' (N 14\'-11" / 14\'-5")')
RD = (R0 + R1) / 2
W('Vestibule by 336, south wall', 'x', IF, IF + .5, R0, U('333', 'W'), FL, TOP, 0, s=VS, holes=[dr(RD, 3.)]); W('Recess at the plant\'s stair, east wall', 'z', R1, R1 + .5, IF, OUT + .5, FL, TOP, 0, s=VS + ' (4\'-0" stair)')
door('the refrigeration plant', 'x', IF, IF + .5, RD, 3, 7, 1, -1, 'A-2 / P, 11', A10)

# ------------------------------------------------------------------------------------------------ 10. the fan room and Stair J-4
LV = (N(194, 8), N(185, 8)); over_ = min([b.lo[1] for b in B if b.tag.startswith('arch:b3:casing') and b.lo[0] < E(13, 7) and b.hi[0] > E(14, 1) and b.lo[2] < LV[1] and b.hi[2] > LV[0]] or [272.5]); print('the louvre\'s head, under the beam over it: El', round(over_, 3))
W('Stair J-4 and fan room, wall between', 'z', E(14, 1), E(13, 7), -JF, N(183, 1), FL, TOP, 0, s=f'{A18}, {A10}: 6" block (E 14\'-1" / 13\'-7"); "louver", 9\'-0" long, "top of louver frame to underside of beam above", its foot 8" over the floor (ASSUMED)', holes=[(*LV, FL + 8 * IN, over_)])
W('Stair J-4, vestibule, west wall', 'z', E(42, 6), E(42), -O, N(197, 2), FL, TOP, 0, s=f'{A18}: 6" block (E 42\'-6" / 42\'-0")')
VS2 = by(E(42), 1); SJ = by(N(205, 7), 1)
W('Stair J-4, south wall', 'x', N(197, 8), N(197, 2), E(42, 6), E(13, 7), FL, TOP, 0, s=f'{A18}: 6" block (N 197\'-8" / 197\'-2")', holes=[dr(VS2)])
W('Stair J-4, vestibule, east wall', 'z', E(32, 6), E(32), -JF, N(197, 8), FL, TOP, 0, s=f'{A18}: 6" block (E 32\'-6" / 32\'-0": 9\'-6" clear)', holes=[dr(SJ)])
door('Tenant Storage', 'x', N(197, 8), N(197, 2), VS2, 3, 7, -1, -1, 'A-2 / P, 11', A18, push=1); door('Stair J-4', 'z', E(32, 6), E(32), SJ, 3, 7, -1, 1, 'A-2 / P, 7', A18, push=1)

# ------------------------------------------------------------------------------------------------ 10b. Freight Elevator 5's pit and its machine room (v2.21.6, the user: "that should be added to the elevator
# round ... We did forget the pit on b4 for the hydraulic freight elevator"): on no construction sheet; the lease exhibit and the REOA plan of B4 fitted to the columns (half a foot): docs/readings/b3_pits.md
F2 = 'the later plans of B4 (the lease exhibit, the REOA plan), the survey of B2 (S-002)'; F2N, F2S, F2W, F2E = N(122.906), N(114.26), E(28, 10), E(15, 8)      # (its clear hoistway: north - south between the casings of B3's beams 5348 and 5705) (v2.22.11: 6" farther west: the survey S-002 laid on its columns (0.7") has the shaft E 28'-10" - 15'-10" inside, E 29'-5" over all, the opening E 27'-3" - 17'-3")
FP = f'{F2}: Freight Elevator 5\'s pit: 8" block (ASSUMED), its inside faces in line with the beams\' concrete over them'; FM = f'{F2}: its machine room, right west of the pit; 6" block (ASSUMED)'
NMR = -20.6771   # (v2.21.10, the user: "unusually close to that column; the plan's gap is wider": N 124'-3", under beam 5348, flush with its concrete, 3'-2" from the shaft by 608; it had stood at N 127'-1", 4" from it, to take VS-S5-4's duct in)
FS, FN, FR = E(23, 7), E(25, 4), E(35, 4)             # the pit's south and north doors, the machine room's
W('Freight Elevator 5\'s pit and machine room, south wall', 'x', F2S, F2S + 8 * IN, E(41, 2), E(15), FL, TOP, 0, s=FP, holes=[dr(FS), dr(FR)]); W('Freight Elevator 5\'s pit, north wall', 'x', F2N - 8 * IN, F2N, F2W, E(15), FL, TOP, 0, s=FP, holes=[dr(FN)])
W('Freight Elevator 5\'s pit, west wall', 'z', F2W - 8 * IN, F2W, NMR, F2S, FL, TOP, 0, s=FP); W('Freight Elevator 5\'s pit, east wall', 'z', F2E, F2E + 8 * IN, F2N, F2S, FL, TOP, 0, s=FP)
W('Freight Elevator 5\'s machine room, north wall', 'x', NMR, NMR + .5, E(41, 2), F2W, FL, TOP, 0, s=FM); W('Freight Elevator 5\'s machine room, west wall', 'z', E(41, 2), E(40, 8), NMR + .5, F2S, FL, TOP, 0, s=FM)
door('the pit of Freight Elevator 5', 'x', F2S, F2S + 8 * IN, FS, 3, 7, 1, 1, 'A-3 / Y, 1', F2 + ' (its mark as the other pits\': ASSUMED)', sill=g); door('the pit of Freight Elevator 5', 'x', F2N - 8 * IN, F2N, FN, 3, 7, -1, -1, 'A-3 / Y, 1', F2 + ' (its mark as the other pits\': ASSUMED)', sill=g)
door('Freight Elevator 5\'s machine room', 'x', F2S, F2S + 8 * IN, FR, 3, 7, 1, 1, 'A-4 / R, 10', F2 + ' (its mark ASSUMED)', louvre=1)

# ------------------------------------------------------------------------------------------------ 11. where the floor is open to the sub-grade, which is not built: open (v2.20.3, the user, on the plywood that stood in
# them: "not sure what this is that youre doing at wall openings but do not": RULES 175); b4_paint.py ends the rooms' air there
def stop(ax, n, u0, u1, y0=FL): kit.openings.append([ax, round(float(n), 4), *[round(float(u), 4) for u in sorted((u0, u1))]])
stop('x', -OUT, BE[0], BE[1], FL + .5); stop('x', -(F + .6 * IN), JN - 2.5, JN + 2.5); stop('x', OUT, R0, R1)
for a, sa, b in (('459', 'N', '457'), ('436', 'N', '433'), ('427', 'S', '424')): stop('z', -OUT, U(a, sa), U(b, 'N'))
stop('z', -OUT, U('403', 'S'), OUT + .75 * IN); stop('x', OUT, -OUT, U('359', 'W'))

# ------------------------------------------------------------------------------------------------ 12. 1" cement parging on the columns' block in the plenums and the two A.C. shafts (v2.20.7: B5's had it, B4's faces were
# only coloured so: each column stepped in by 1" at the floor; A-A-10: "parging" on both shafts' walls)
SHUT = [((d['m'] - d['w'] / 2 - .3, d['n'][0], d['m'] + d['w'] / 2 + .3, d['n'][1]) if d['axis'] == 'x' else (d['n'][0], d['m'] - d['w'] / 2 - .3, d['n'][1], d['m'] + d['w'] / 2 + .3)) for d in doors] + [((u0, n - .3, u1, n + .3) if ax == 'x' else (n - .3, u0, n + .3, u1)) for ax, n, u0, u1 in kit.openings] + [(-106.9, -106.9, -97.6, -97.6)]      # (the last: the slanting wall across the northwest corner)
kit.parge_columns(wraps, [c for c in sorted(wraps) if not (len(c) == 3 and c[0] in '1234')], [(E(180), N(170)), (E(190), N(30)), (E(200), N(78))], 268.2, FL, TOP, f'{A10}, "parging": 1" cement parging on the block of the columns that stand in the plenums and the A.C. shafts, as on B5\'s', SHUT, [(E(140), N(100)), (0., 0.), (E(60), N(100))])

import b6_skins
b6_skins.CAST = re.compile(r'arch:b[34]:(slab|casing|hh|band|collar)')
for _ in range(3):                                     # (a wythe's thin strip against a casing is the casing's concrete, as at B6)
    thin = b6_skins.skins(boxes, [[float(v) for v in (*b.lo, *b.hi)] for b in B if b6_skins.CAST.match(b.tag)])
    for i, _t in thin: boxes[i][6:] = ['edge', src(FILLED)]
    if not thin: break
# ------------------------------------------------------------------------------------------------ what steps by an inch or two beside a column's block (to be made flush, or drawn so)
faces = [(v, k) for v in boxes if v[6] == 'cmu' and not srcs[v[7]].startswith(('A-A-10 / A-A-11: column', 'A-A-10: column')) for k in (0, 2)]; steps = collections.Counter()
for c, v in wraps.items():
    b = v[0]
    for q, k in faces:
        u = 2 - k
        if q[k + 3] - q[k] > 1.05 or q[u + 3] - q[u] < .9 or q[1] > 266 or q[4] < 266 or min(abs(q[u] - b.hi[u]), abs(q[u + 3] - b.lo[u])) > .03: continue
        for i, f in ((0, b.lo[k]), (3, b.hi[k])):
            t = abs(q[k + i] - f) / IN
            if .1 < t < 3.24: steps[(c, 'WE'[i // 3] if k == 0 else 'NS'[i // 3], round(t, 1), srcs[q[7]][:46])] += 1
for k in sorted(steps): print('step', *k)
# (v2.20.6, the user: "grout around openings in the perimeter CMU where cross-bracing is visible": the faces of the wall columns' own block, which the walls' list left out: the bracing runs through its sides)
for c in sorted(SH):
    if len(c) == 3 and c[0] in '1234':
        b = wraps[c][0]; x, z = (float(b.lo[0]), float(b.hi[0])), (float(b.lo[2]), float(b.hi[2]))
        for m0, m1, o in ((z[0], z[0] + T3, -1), (z[1] - T3, z[1], 1)): kit.walls.append([f'column {c} {o}', 'x', m0, m1, *x, FL, TOP, []])
        for m0, m1, o in ((x[0], x[0] + T3, -1), (x[1] - T3, x[1], 1)): kit.walls.append([f'column {c} {o}', 'z', m0, m1, *z, FL, TOP, []])
TILED = lambda name: name.startswith(('Corridor', 'North lobby', 'South lobby', 'South pit, north'))
kit.seal(TILED)      # (v2.20.3: the walls with the glazed block)
# (v2.20.5, the user on Stair 3's east side at El 274: "missed an encasement": it stood there, 1/4" behind the wall's face, the strip before it part concrete, part grout and painted as block: one strip of concrete, flush)
CASTS = [b for b in B if b6_skins.CAST.match(b.tag)]; made = 0
for g in boxes:
    if g[6] != 'grout': continue
    for ax in (0, 2):
        if g[ax + 3] - g[ax] > .0215: continue
        o = 2 - ax; on = lambda a, b, k: a[k] < b[k + 3] - 1e-4 and b[k] < a[k + 3] - 1e-4
        side = next((1 if abs(c.hi[ax] - g[ax]) < .004 else -1 for c in CASTS if (abs(c.hi[ax] - g[ax]) < .004 or abs(c.lo[ax] - g[ax + 3]) < .004) and c.lo[o] < g[o + 3] and c.hi[o] > g[o] and c.lo[1] < g[4] and c.hi[1] > g[1]), 0)
        if not side: continue
        e = next((e for e in boxes if e[6] == 'edge' and e[ax + 3] - e[ax] < .03 and on(e, g, o) and min(abs(e[1] - g[4]), abs(e[4] - g[1])) < .02 and abs((e[ax + 3] - g[ax + 3]) if side > 0 else (e[ax] - g[ax])) < .014), None)
        if e is None: continue
        g[ax + 3 if side > 0 else ax] = e[ax + 3 if side > 0 else ax]; g[1], g[4] = round(g[1] - .0016, 5), round(g[4] + .0016, 5); g[6:] = ['edge', src(FILLED)]; made += 1; break
print('strips of grout before a casing made its concrete:', made)
# (v2.20.7: B4's beams stand some 2 1/2" out of the slab, B3's bottom flanges pass the ends of a wall or two: where a course would run on under a flange's edge there is grout, no block (RULES 177); no piece is wider or higher than 3")
PL = collections.defaultdict(dict)
for b in B:
    m = re.match(r'str:(b[34]:beam:\w+):(tf|bf|web)$', b.tag)
    if m: PL[m[1]].setdefault(m[2], []).append((b.lo, b.hi))
def carve(g, I):
    """box g less the box I inside it: up to six boxes with g's own make"""
    out, rest = [], [float(v) for v in g[:6]]
    for i in range(3):
        for far in (0, 1):
            q = rest[:]
            if far: q[i] = I[i + 3]
            else: q[i + 3] = I[i]
            if q[i + 3] - q[i] > 1e-3: out.append([round(v, 5) for v in q] + g[6:])
        rest[i], rest[i + 3] = I[i], I[i + 3]
    return out
nweb = 0
for v in PL.values():
    for lo, hi in v.get('web', []):
        k = 0 if hi[0] - lo[0] > hi[2] - lo[2] else 2; o = 2 - k; fl = [f for f in v.get('bf', []) + v.get('tf', []) if f[0][o] < (lo[o] + hi[o]) / 2 < f[1][o] and f[0][k] < hi[k] and f[1][k] > lo[k]]
        if not fl: continue
        R = [0.] * 6; R[k], R[k + 3], R[1], R[4], R[o], R[o + 3] = lo[k], hi[k], lo[1], hi[1], min(f[0][o] for f in fl), max(f[1][o] for f in fl)
        for g in list(boxes):
            if g[6] != 'cmu' or any(g[i] >= R[i + 3] - 1e-3 or g[i + 3] <= R[i] + 1e-3 for i in range(3)): continue
            I = [max(g[i], R[i]) for i in range(3)] + [min(g[i + 3], R[i + 3]) for i in range(3)]
            if min(I[i + 3] - I[i] for i in range(3)) > .25: continue   # (a true course between flanges is not hidden here: web_block.py lists it)
            boxes.remove(g); boxes.extend(carve(g, I))
            boxes.append([round(float(x), 5) for x in I] + ['grout', src(GROUT)]); nweb += 1
print('bits of block under a flange\'s edge, now grout:', nweb)
# (v2.20.7: where B3's band runs out to the outer wall, a wall that comes to it stops under it)
for c in [b for b in boxes if b[6] == 'edge' and srcs[b[7]].startswith('B3\'s 18" band run out')]:
    for g in list(boxes):
        if g[6] not in ('cmu', 'parge', 'insul', 'grout') or any(g[i] >= c[i + 3] - 1e-3 or g[i + 3] <= c[i] + 1e-3 for i in range(3)): continue
        boxes.remove(g); boxes.extend(carve(g, [max(g[i], c[i]) for i in range(3)] + [min(g[i + 3], c[i + 3]) for i in range(3)]))
# (v2.21.6: over the slab's strip that F.E. 50's sill on B3 lies in: the sill's own concrete, fe50.ts)
for g in [g for g in boxes if g[1] > 273.8 and g[4] < 274.01 and g[0] > -13.2 and g[3] < -3.6 and 6.7 < (g[2] + g[5]) / 2 < 7.3]: boxes.remove(g)
kit.cut_prisms('x', E(168, 8), lambda n: abs(n) > 100); kit.tile_over(TILED); kit.cast_skins(CASTS, TILED, src(FILLED)); kit.write(ROOT + 'data/tower_a/b4_walls.json', 'tools/plans/b4_walls.py (docs/readings/b4_architecture.md)')
print(len(boxes), 'boxes', len(prisms), 'cut pieces', dict(collections.Counter(b[6] for b in boxes)), len(doors), 'doors')
