"""v2.22.1: B2's corridors (El 284'-0"): the suspended ceiling with its light fixtures, the vinyl asbestos floor -> data/tower_a/b2_ceiling.json; the restrooms' ceramic floor -> data/tower_a/b2_toilets.json.  How: level_ceiling.py.
usage: python tools/plans/b2_ceiling.py <b2_solids.json> <over.tsv>   (tools/plans/b6_dump.ts <out> 282 296; tools/plans/ceil_dump.ts <out> b2); held by tools/plans/ceil_check.py
Heights: A-A-15 rev 12: "susp. ceil. (+7'-4")" in the corridor through the core and in corridor #2; T-A-A-284 rev 15: "susp. ceil. (+7'-4")" and at the passage's foot "(+7'-1")"; the survey of about 2001: 7'-4" over the lobby's raised floor and in the
passage's leg, 7'-2" at its foot.  A-A-14 rev 18 has a step in the N - S corridor's ceiling at N 176', its two figures worn: +8'-0" over the lobby and the two ramps (7'-6" over the raised floor), as B3's and B4's (ASSUMED); in the passage it steps where its
ramp ends, E 83'-8" (ASSUMED: none is drawn).
v2.22.11 (the user: "Much of the main B2 corridor lacks yellow tile and drop ceilings ... bathrooms missing ceilings too"): on through corridors #3 and #4, the wide part before Freight Elevator 50 and the way to the south, and in the three restrooms on #4 (until then bare after M-A-11
rev 7, "hung ceiling ends" at N 99'-2", and the survey of about 2001, "exposed slab").  +7'-4", T-A-A-284's height: A-A-15's "+7'-9"" for the wide part has no room under E-A-6's thirteen telephone conduits and SP-5's main, both laid "hard to underside of steel" there.  One grid of whole tiles from
wall to wall (RULES 231).  Lower, +6'-10 1/4", round what hangs lower and goes across: the toilets' exhaust TX S7-1A in #3 ("dn to pass between spr. and beam"), TX S7-1 over the restrooms' fixtures; a pocket, +8'-1", before Freight Elevator 50's frame.  Corridor #5 (40 ft of its south side are open) and the two large
toilets, whose ducts and registers hang lower than their doors' heads, stay open.
Janitor's closet: "hung ceil. (+8'-0")" (A-A-15), acoustic tile (A-A-4).
Fixtures: T-A-A-284 rev 15, 10'-0" apart: the N - S corridor N 193'-7" - 153'-7", and from N 141'-11" on (set 4" south, on the tiles' joints, so that each takes four whole tiles, the user, v2.20.7); corridor #2 from E 113'-9" ("6'-6"" from the corridor's
wall); the passage from E 99'-7", its leg N 192'-6 1/2" and 182'-6 1/2", its foot one.  They lie across the corridors, in the passage's leg along it, in its foot along it.
v2.22.12 (the user: "There are gaps, a big smeared section by a duct ... a couple light fixtures not in the ceiling"): the way to the south is 2" wider on both sides south of N 79'-6 1/2" than the ceiling was: the metal edge is 3" wide there (six whole tiles need 6'-0");
the low part under the exhaust one tile larger (the duct comes through the higher ceiling no more); a ceiling's open end has its board up to the concrete; the three lights that hung on the ceiling's face stand in it, along the way, beside the telephone conduits."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from level_ceiling import E, IN, N, ROOT, ceiling, lies_over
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
# ---- v2.22.11: corridors #3 and #4, the wide part, the way to the south: the grid: OWN below
Y4, LOW, POC = FL + 7 + 4 * IN, FL + 6 + 9.5 * IN, FL + 8 + 1 * IN      # (v2.22.12: LOW 3/4" lower: the collar of the exhaust in the south wall stood under it)
j = lambda k: round(W - k, 5)                                  # (a joint k ft west of the corridor's west face)
ZN, ZS, ZB, Z86 = N(96, 5.5), N(90, 5.5), N(95, 11.5), N(86, 6.5); X3, XE = E(151, 5), E(28)
ZA = round(ZN + 4, 5)                                           # (v2.22.11: the exhaust's two ducts: one climbs from N 93 on, the other goes on low to the south wall: the low part is an L, clear of the door beside it)
C3A, SOF, SOFB, C3M, C3B, NUB = (X3, ZN, j(26), ZS), (j(26), ZN, j(19), ZA), (j(22), ZA, j(19), ZS), (j(26), ZA, j(22), ZS), (j(19), ZN, j(12), ZS), (j(12), ZN, E(118, 5.5), ZB)
ZE = round(N(60, 6) - .625 * IN, 5)                            # (v2.22.12: its board flush with corridor #5's wall)
WIDE, C3S, LONG, COR4 = (j(12), ZB, W, ZS), (E(125, 8), ZS, W, Z86), (W, N(98, 6), X, ZE), (X, ZN, XE, ZS)
PO, PZ = (j(9), j(2)), round(ZB + .5, 5)                       # (the pocket: seven tiles wide, half a tile deep)
WIDE_ = [(j(12), ZB, PO[0], PZ), (PO[1], ZB, W, PZ), (j(12), PZ, W, ZS)]; PK = (PO[0], ZB, PO[1], PZ)
# ---- the restrooms on #4: men's, secretaries', women's: their own grids, the cut tiles alike at both sides; the exhaust along their fixtures boxed in
RH, RL, RN, RM, RS = FL + 7 + 3.5 * IN, FL + 6 + 10.25 * IN, N(89, 11.5), N(83, 5.5), N(81, 5)
ROOMS = [(E(87, 11), E(75, 11)), (E(75, 5), E(68, 5)), (E(67, 11), E(55, 11))]; RO = [0, .5, 0]
U4 = 'the user, 2027-01-01: corridors #3, #4, the way to the south and the restrooms on #4 too, at T-A-A-284 rev 15\'s "(+7\'-4")"; A-A-4 rev 19, El 284: acoustic tile'
S14, S15, S284 = 'A-A-14 rev 18: suspended ceiling (its height ASSUMED: +8\'-0")', 'A-A-15 rev 12, T-A-A-284 rev 15: "susp. ceil. (+7\'-4")"', 'T-A-A-284 rev 15: "susp. ceil. (+7\'-1")"'
if __name__ == '__main__':
    WALLS = json.load(open(ROOT + 'data/tower_a/b2_walls.json'))
    # (the columns' block at corridor #2's west end, as the walls have it)
    b445 = max(b[5] for b in WALLS['boxes'] if WALLS['srcs'][b[7]].startswith('A-A-14: column 445') and b[1] < 291 < b[4]); WEST = (CO, max(C0, b445), CW, C1); print('corridor 2, west end: N', round(103.583 - WEST[1], 3), '-', round(103.583 - C1, 3))
REV, REVF = (1.75, N(208, 10), 8.25, N(206, 5)), (1.75, N(208, 11), 8.25, N(206, 5))      # v2.22.11: the doorway to the lobby of elevators J-1 to J-3, out to the outer wall's face (the user: "not prepared for the lobby")
ZONES = [('lobby, corridor to N 176\', passage over its ramp', HI, [LOB, (W, PS, X, T0)], S14), ('N - S corridor, the recess by 1105, corridors 2, 3 and 4, the wide part, the way to the south', MID_, [(W, T0, X, T1), LONG, (X, R0, RE_, R1), COR2, WEST, C3A, C3M, C3B, NUB, *WIDE_, C3S, COR4], S15 + '; corridors 3 and 4 and south of N 98\'-6": ' + U4),
         ('passage, east part and its leg', MID_, [PAS, TURN, LEG], S15), ('passage, its foot', LO, [FOOT], S284),
         ('the lobby\'s doorway, its outer side', HI, [REV], S14 + '; the user, 2027-01-01'), ('janitor\'s closet', HI, [(E(128, 8), N(85, 10.5), E(118, 3), N(82, 10.5)), (E(125, 11), N(82, 10.5), E(118, 3), N(80, .5))], 'A-A-15 rev 12: the janitor\'s closet: "hung ceil. (+8\'-0")"; A-A-4 rev 19: acoustic tile'),
         ('corridor 3, under the exhaust', LOW, [SOF, SOFB], U4), ("before Freight Elevator 50's frame", POC, [PK], U4),
         ('restrooms on corridor 4', RH, [(a, RN, b, RM) for a, b in ROOMS], U4), ('restrooms on corridor 4, under the exhaust', RL, [(a, RM, b, RS) for a, b in ROOMS], U4)]
# v2.22.11 (the user: "ceiling grids: avoid imperfections, balance cut tiles at the edges"; RULES 231): one grid in x, whole tiles from the corridor's west face, for every corridor; in z one for what hangs at +8'-0" and in the passage (whole tiles across the passage) and one
# for the corridors at +7'-4" (whole tiles across #3 and #4; 6 1/2" and 7 1/2" at corridor #2's walls); they meet only at a step.  The lights stand on it: each 1'-0" x 4'-0" in the place of four tiles (moved by 6" at most from where the sheets draw them).
mid = E(103, 7); ZP = (NN + PS) / 2; on = lambda z, o: round(o + int((z - o) // 1) + .5, 5)                       # (the middle of the tile z lies in)
NS = [on(N(193, 7) + 10 * k, ZP) for k in range(2)] + [on(N(173, 7) + 10 * k, ZN) for k in range(3)] + [on(N(141, 7) + 10 * k, ZN) for k in range(5)]; Z2 = round(ZN - 53, 5)
gp, gm = (mid, ZP), (mid, ZN)
JC = [(E(128, 8), N(85, 10.5), E(118, 3), N(82, 10.5)), (E(125, 11), N(82, 10.5), E(118, 3), N(80, .5))]; jc = (round((E(128, 8) + E(118, 3)) / 2 + .5, 5), round(N(85, 10.5) + 5 * IN, 5))   # (the janitor's closet: 8 1/2" at the walls east and west, 5" north and south)
OWN = {REV: (5., REV[1] + 8.5 * IN), LOB: gp, (W, PS, X, T0): gp, PAS: gp, TURN: gp, LEG: gp, FOOT: (E(46), N(173, 6)), **{q: jc for q in JC}, **{q: gm for z in ZONES if z[1] in (MID_, LOW, POC) and z[0][:4] in ('N - ', 'corr', 'befo') for q in z[2]},
       **{(a, RN, b, RM): (a + o, RN + .75) for (a, b), o in zip(ROOMS, RO)}, **{(a, RM, b, RS): (a + o, (RM + RS) / 2 - .5) for (a, b), o in zip(ROOMS, RO)}}
FIX = [(mid, z) for z in NS] + [(mid + 3.5 + 10 * k, ZP, 1) for k in range(7)] + [(mid - 10.5 - 10 * k, Z2, 1) for k in range(10)] + [(mid + 57.5, N(192, 6.5), 1), (mid + 57.5, N(182, 6.5), 1), (E(44), N(173))]
# T-A-A-284's fixtures on the grid: across #3, #4 and the wide part, in whole tiles; those of #3 that would stand in the low part beside it; their circuit's wires come to them from over the ceiling (b2_elec_place.ts reads them here)
Z4 = round(ZN + 3, 5); HUNG = [(round(j(k) + .5, 5), Z4, 1) for k in (41, 31, 18)] + [(round(j(k) + .5, 5), round(ZN + d, 5), 1) for k in (12, 2) for d in (3, 7)] + [(round(j(-k) - .5, 5), Z4, 1) for k in (9, 19, 29, 39, 49, 59, 69)] + [(mid + 1.5, round(ZN + k, 5), 1) for k in (13, 23)]      # (v2.22.12: those two along the way, east of its middle: the telephone conduits lie on the tile in it and the supply west of it; 10'-0" apart from corridor #4's)
HUNG += [(round((a + b) / 2, 5) + d, round(RN + 4.25, 5)) for (a, b), D_ in zip(ROOMS, ((-2, 2), (0,), (-2, 2))) for d in D_]
T, S, BD = 1 * IN, .7 * IN, .6251 * IN                                       # (a T: an inch under the low side, 0.7" under the board; it ends at a wall's edge channel)
STEPS = [('x', T0, W, X, 1, MID_, HI, W + T, X - T), ('z', G0, NN, PS, 1, MID_, HI, NN + T, PS - T), ('x', FN, L0, L1, 1, LO, MID_, L0 + T, L1 - T),
         ('z', SOF[0], ZN, ZA, 1, LOW, Y4, ZN + T, ZA - T), ('x', ZA, SOF[0] - BD, SOFB[0], -1, LOW, Y4, SOF[0] - S, SOFB[0] + T), ('z', SOFB[0], ZA + BD, ZS, 1, LOW, Y4, ZA + S, ZS - T), ('z', SOF[2], ZN, ZS, -1, LOW, Y4, ZN + T, ZS - T),
         ('x', PZ, *PO, 1, Y4, POC, *PO), ('z', PO[0], ZB, PZ - BD, -1, Y4, POC, ZB + T, PZ - S), ('z', PO[1], ZB, PZ - BD, 1, Y4, POC, ZB + T, PZ - S)] + [('x', RM, a, b, 1, RL, RH, a + T, b - T) for a, b in ROOMS]
WW, XX, ZW = E(106, 9), E(100, 5), N(79, 6.5)                # v2.22.12: the way to the south between its walls, 2" wider each side from here on
FILL = {ZONES[1][0]: [(WW, ZW, W + 9 / 32 * IN, ZE), (X - 9 / 32 * IN, ZW, XX, ZE)]}
# where a ceiling ends in the open: a board up behind its last tiles, 5" high (#3 between hoistways 42 and 47, the ends of #4 and of the way to the south)
NOPEN = 70.666                                               # (corridor #4's north side is open from the block of hoistway 30's corner to its end: b2_walls.json)
STEPS += [('x', REV[1], REV[0], REV[2], 1, HI, 293.08, REV[0] + T, REV[2] - T)]
STEPS += [('x', ZN, E(135, 11), SOF[0], 1, Y4, Y4 + 5 * IN, E(135, 11), SOF[0]), ('x', ZN, SOF[0], SOF[2], 1, LOW, Y4 + 5 * IN, SOF[0], SOF[2]), ('x', ZN, SOF[2], E(125, 1), 1, Y4, Y4 + 5 * IN, SOF[2], E(125, 1)), ('z', XE, ZN, ZS, -1, Y4, Y4 + 5 * IN, ZN + T, ZS), ('x', ZN, NOPEN, XE, 1, Y4, Y4 + 5 * IN, NOPEN, XE + S), ('x', LONG[3], WW, XX, -1, Y4, Y4 + 5 * IN, WW, XX)]
ENDS = range(len(STEPS) - 7, len(STEPS))                     # (v2.22.12: these seven, the lobby's doorway with them: up to what stands over them)
RA0, RA1, RQ0, RQ1 = PS, N(181, 6), E(95, 2), G0             # the two ramps, 6" each (data/tower_a/b2_concrete.json)
A3 = N(96, 5.5); A4 = N(90, 5.5); S86, S80 = N(86, 6.5), N(80, .5); P5N, P5S = N(60, 6), N(54, 6)
def floors(): return [(REVF, FL + .5), ((W, RA1, X, T1), FL), ((X, R0, RE_, R1), FL), (COR2, FL), (WEST, FL), (PAS, FL), (TURN, FL), (LEG, FL), (FOOT, FL), ((W, NN, RQ0, PS), FL + .5),
    ((E(106, 7), N(98, 6), X, N(95, 11.5)), FL), ((E(118, 3), N(95, 11.5), E(100, 7), S86), FL), ((E(125, 1), A3, E(118, 3), S86), FL), ((E(125, 8), A3, E(125, 1), S86), FL), ((E(151, 5), A3, E(125, 8), A4), FL),   # (before F.E. 50, the old wide part, corridor #3)
    ((W, S86, X, N(79, 6.5)), FL), ((E(106, 9), N(79, 6.5), E(100, 5), P5N), FL), ((E(167, 7), P5N, E(99, 11), P5S), FL),                          # (the way to the south, corridor #5)
    ((X, A3, E(28), A4), FL)]                                                                                                                   # (corridor #4)
if __name__ == '__main__':
    F = [q for q in floors()]; J = 'data/tower_a/b2_ceiling.json'
    ceiling(sys.argv[1], 'data/tower_a/b2_walls.json', J, FL, mid, N(194, 1), ZONES, FIX + HUNG, OWN, STEPS, F, [('x', W, X, RA0, RA1, FL + .5, FL), ('z', NN, PS, RQ0, RQ1, FL + .5, FL)],
            'A-A-14 rev 18, A-A-15 rev 12, T-A-A-284 rev 15, A-A-4 rev 19, A-AB-218 rev 5 (tools/plans/b2_ceiling.py)', 'arch:b2c', over=lies_over(sys.argv[2]) if len(sys.argv) > 2 else (), fill=FILL, ends=ENDS)
    D = json.load(open(ROOT + J)); r = lambda v: round(v, 4)
    # (where the tile ends in the open, at bare concrete: the same strip: corridor #3's side between hoistways 42 and 47, corridor #4's east end, corridor #5's open side and the way to the south)
    # (2" wide, just outside the tile: 'x': its middle z, x)
    I1 = 1 * IN + .0005; line = lambda ax, n, a, b, what: [ax, r(n), r((a + b) / 2), r(abs(b - a)), what]
    D['saddles'] += [line('x', A3 - I1, E(135, 11), E(125, 1), 'Corridor 3, its open side'), line('z', E(28) + I1, A3, A4, 'Corridor 4, its open end'), line('x', A3 - I1, NOPEN, E(28) + 2 * I1, 'Corridor 4, its open side'), line('x', P5S + I1, E(139, 5), E(99, 11), 'Corridor 5, its open side'), line('z', E(99, 11) + I1, P5N, P5S + 2 * I1, 'Corridor 5, its open end')]
    json.dump(D, open(ROOT + J, 'w', newline='\n'))
    ZS, Z0 = N(81, 5), N(89, 11.5); q1 = N(54); k1 = N(37, 10); ks = N(30, 2)
    ceiling(sys.argv[1], 'data/tower_a/b2_walls.json', 'data/tower_a/b2_toilets.json', FL, mid, N(90), [], [], {}, [], [(q, FL) for q in [
        (E(87, 11), Z0, E(75, 11), ZS), (E(75, 5), Z0, E(68, 5), ZS), (E(67, 11), Z0, E(55, 11), ZS),                                             # men's, secretaries', women's
        (E(45, 2), N(127, 1.5), E(34, 11), N(114, 8)), (E(44, 8), N(114, 8), E(34, 11), N(110, 6)),                                              # security
        (E(169), q1, E(154, 2), k1), (E(152, 6), q1, E(140, 11), k1), (E(170, 1), k1, E(139, 11), ks)]], [],
        'T-A-A-284 rev 15 (tools/plans/b2_ceiling.py): the restrooms\' floors', 'arch:b2c')
    T = json.load(open(ROOT + 'data/tower_a/b2_toilets.json')); had = {(q[0], q[1], q[2]) for q in D['saddles']}; T['saddles'] = [q for q in T['saddles'] if (q[0], q[1], q[2]) not in had]; json.dump(T, open(ROOT + 'data/tower_a/b2_toilets.json', 'w', newline='\n'))
