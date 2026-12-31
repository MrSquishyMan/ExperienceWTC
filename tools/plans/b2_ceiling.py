"""v2.22.1: B2's corridors (El 284'-0"): the suspended ceiling with its light fixtures, the vinyl asbestos floor -> data/tower_a/b2_ceiling.json; the restrooms' ceramic floor -> data/tower_a/b2_toilets.json.  How: level_ceiling.py.
usage: python tools/plans/b2_ceiling.py <b2_solids.json>   (tools/plans/b6_dump.ts <out> 282 296)
Heights: A-A-15 rev 12: "susp. ceil. (+7'-4")" in the corridor through the core and in corridor #2; T-A-A-284 rev 15: "susp. ceil. (+7'-4")" and at the passage's foot "(+7'-1")"; the survey of about 2001: 7'-4" over the lobby's raised floor and in the
passage's leg, 7'-2" at its foot.  A-A-14 rev 18 has a step in the N - S corridor's ceiling at N 176', its two figures worn: +8'-0" over the lobby and the two ramps (7'-6" over the raised floor), as B3's and B4's (ASSUMED); in the passage it steps where its
ramp ends, E 83'-8" (ASSUMED: none is drawn).  M-A-11 rev 7: "hung ceiling ends" at the wall across the corridor, N 99'-2": south of it, in corridors #3, #4, #5 and in the restrooms the slab is exposed (the survey says so of all of them).
Janitor's closet: "hung ceil. (+8'-0")" (A-A-15), acoustic tile (A-A-4).
Fixtures: T-A-A-284 rev 15, 10'-0" apart: the N - S corridor N 193'-7" - 153'-7", and from N 141'-11" on (set 4" south, on the tiles' joints, so that each takes four whole tiles, the user, v2.20.7); corridor #2 from E 113'-9" ("6'-6"" from the corridor's
wall); the passage from E 99'-7", its leg N 192'-6 1/2" and 182'-6 1/2", its foot one.  They lie across the corridors, in the passage's leg along it, in its foot along it."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from level_ceiling import E, IN, N, ROOT, ceiling
FL = 284.
W, X = E(106, 7), E(100, 7)                                   # the N - S corridor's faces
T0, T1 = N(176), N(99, 2)                                     # where its ceiling steps; the wall across it
NN, PS, PN, FN, FS = N(205, 7), N(199, 6), N(197, 10), N(175, 1), N(170, 11)      # the passage: its north wall, its south wall, the pump room's wall; its foot
G0, L0, L1, FE_, PE_ = E(83, 8), E(47, 11), E(43, 9), E(37, 4), E(35, 8)          # where it steps; its leg; its foot's east end; its own
C0, C1, CW, CO, CB = N(152, 10), N(146, 10), E(205, 7), E(208, 5), N(152, 1)      # corridor #2; its west end between the wall columns' blocks
R0, R1, RE_ = N(175, 2), N(169, 2), E(97, 8)                  # the recess by 1105
HI, MID_, LO = FL + 8, FL + 7 + 4 * IN, FL + 7 + 1 * IN
LOB, PAS, TURN, LEG, FOOT = (W, NN, G0, PS), (G0, NN, L0, PS), (L0, NN, PE_, PN), (L0, PN, L1, FN), (L0, FN, FE_, FS)
COR2, WEST = (CW, C0, W, C1), (CO, CB, CW, C1)
S14, S15, S284 = 'A-A-14 rev 18: suspended ceiling (its height ASSUMED: +8\'-0")', 'A-A-15 rev 12, T-A-A-284 rev 15: "susp. ceil. (+7\'-4")"', 'T-A-A-284 rev 15: "susp. ceil. (+7\'-1")"'
if __name__ == '__main__':
    WALLS = json.load(open(ROOT + 'data/tower_a/b2_walls.json'))
    # (the columns' block at corridor #2's west end, as the walls have it)
    b445 = max(b[5] for b in WALLS['boxes'] if WALLS['srcs'][b[7]].startswith('A-A-14: column 445') and b[1] < 291 < b[4]); WEST = (CO, max(C0, b445), CW, C1); print('corridor 2, west end: N', round(103.583 - WEST[1], 3), '-', round(103.583 - C1, 3))
ZONES = [('lobby, corridor to N 176\', passage over its ramp', HI, [LOB, (W, PS, X, T0)], S14), ('N - S corridor, the recess by 1105, corridor 2', MID_, [(W, T0, X, T1), (X, R0, RE_, R1), COR2, WEST], S15),
         ('passage, east part and its leg', MID_, [PAS, TURN, LEG], S15), ('passage, its foot', LO, [FOOT], S284),
         ('janitor\'s closet', HI, [(E(128, 8), N(85, 10.5), E(118, 3), N(82, 10.5)), (E(125, 11), N(82, 10.5), E(118, 3), N(80, .5))], 'A-A-15 rev 12: the janitor\'s closet: "hung ceil. (+8\'-0")"; A-A-4 rev 19: acoustic tile')]
mid = E(103, 7); NS = [N(193, 7) + 10 * k for k in range(5)] + [N(141, 7) + 10 * k for k in range(5)]
ZP, Z2 = (NN + PS) / 2, (C0 + C1) / 2
gp = (E(100, 1), ZP)
OWN = {LOB: gp, PAS: gp, TURN: gp, LEG: (E(46, 4), N(194, 6.5)), FOOT: (E(46), N(173, 6)), COR2: (E(114, 3), Z2), WEST: (E(114, 3), Z2)}
FIX = [(mid, z) for z in NS] + [(E(99, 7) + 10 * k, ZP, 1) for k in range(7)] + [(E(113, 9) - 10 * k, Z2, 1) for k in range(10)] + [(E(45, 10), N(192, 6.5), 1), (E(45, 10), N(182, 6.5), 1), (E(44), N(173))]
T, S = 1 * IN, .7 * IN                                       # (a T: an inch under the low side, 0.7" under the board; it ends at a wall's edge channel)
STEPS = [('x', T0, W, X, 1, MID_, HI, W + T, X - T), ('z', G0, NN, PS, 1, MID_, HI, NN + T, PS - T), ('x', FN, L0, L1, 1, LO, MID_, L0 + T, L1 - T)]
RA0, RA1, RQ0, RQ1 = PS, N(181, 6), E(95, 2), G0             # the two ramps, 6" each (data/tower_a/b2_concrete.json)
A3 = N(96, 5.5); A4 = N(90, 5.5); S86, S80 = N(86, 6.5), N(80, .5); P5N, P5S = N(60, 6), N(54, 6)
def floors(): return [((W, RA1, X, T1), FL), ((X, R0, RE_, R1), FL), (COR2, FL), (WEST, FL), (PAS, FL), (TURN, FL), (LEG, FL), (FOOT, FL), ((W, NN, RQ0, PS), FL + .5),
    ((E(106, 7), N(98, 6), X, N(95, 11.5)), FL), ((E(118, 3), N(95, 11.5), E(100, 7), S86), FL), ((E(125, 1), A3, E(118, 3), S86), FL), ((E(125, 8), A3, E(125, 1), S86), FL), ((E(151, 5), A3, E(125, 8), A4), FL),   # (before F.E. 50, the old wide part, corridor #3)
    ((W, S86, X, N(79, 6.5)), FL), ((E(106, 9), N(79, 6.5), E(100, 5), P5N), FL), ((E(167, 7), P5N, E(99, 11), P5S), FL),                          # (the way to the south, corridor #5)
    ((X, A3, E(28), A4), FL)]                                                                                                                   # (corridor #4)
if __name__ == '__main__':
    F = [q for q in floors()]; J = 'data/tower_a/b2_ceiling.json'
    ceiling(sys.argv[1], 'data/tower_a/b2_walls.json', J, FL, mid, N(194, 1), ZONES, FIX, OWN, STEPS, F, [('x', W, X, RA0, RA1, FL + .5, FL), ('z', NN, PS, RQ0, RQ1, FL + .5, FL)],
            'A-A-14 rev 18, A-A-15 rev 12, T-A-A-284 rev 15, A-A-4 rev 19, A-AB-218 rev 5 (tools/plans/b2_ceiling.py)', 'arch:b2c')
    D = json.load(open(ROOT + J)); r = lambda v: round(v, 4)
    # (where the tile ends in the open, at bare concrete: the same strip: corridor #3's side between hoistways 42 and 47, corridor #4's east end, corridor #5's open side and the way to the south)
    # (2" wide, just outside the tile: 'x': its middle z, x)
    I1 = 1 * IN + .0005; line = lambda ax, n, a, b, what: [ax, r(n), r((a + b) / 2), r(abs(b - a)), what]
    D['saddles'] += [line('x', A3 - I1, E(135, 11), E(125, 1), 'Corridor 3, its open side'), line('z', E(28) + I1, A3, A4, 'Corridor 4, its open end'), line('x', P5S + I1, E(139, 5), E(99, 11), 'Corridor 5, its open side'), line('z', E(99, 11) + I1, P5N, P5S + 2 * I1, 'Corridor 5, its open end')]
    json.dump(D, open(ROOT + J, 'w', newline='\n'))
    ZS, Z0 = N(81, 5), N(89, 11.5); q1 = N(54); k1 = N(37, 10); ks = N(29, 10)
    ceiling(sys.argv[1], 'data/tower_a/b2_walls.json', 'data/tower_a/b2_toilets.json', FL, mid, N(90), [], [], {}, [], [(q, FL) for q in [
        (E(87, 11), Z0, E(75, 11), ZS), (E(75, 5), Z0, E(68, 5), ZS), (E(67, 11), Z0, E(55, 11), ZS),                                             # men's, secretaries', women's
        (E(45, 2), N(127, 1.5), E(34, 11), N(114, 8)), (E(44, 8), N(114, 8), E(34, 11), N(110, 6)),                                              # security
        (E(169), q1, E(154, 2), k1), (E(152, 6), q1, E(140, 7), k1), (E(170, 1), k1, E(139, 11), ks)]], [],
        'T-A-A-284 rev 15 (tools/plans/b2_ceiling.py): the restrooms\' floors', 'arch:b2c')
    T = json.load(open(ROOT + 'data/tower_a/b2_toilets.json')); had = {(q[0], q[1], q[2]) for q in D['saddles']}; T['saddles'] = [q for q in T['saddles'] if (q[0], q[1], q[2]) not in had]; json.dump(T, open(ROOT + 'data/tower_a/b2_toilets.json', 'w', newline='\n'))
