"""v2.21.1: B3's corridor, lobby and passage (El 274'-0"): the suspended ceiling with its light fixtures, and the vinyl asbestos floor -> data/tower_a/b3_ceiling.json.  How: level_ceiling.py.
usage: OVER=<over.tsv> python tools/plans/b3_ceiling.py <b3_solids.json>   (tools/plans/b6_dump.ts <out> 272 286; tools/plans/ceil_dump.ts <out> b3)
Sources: A-A-13 rev 9: "fin. susp. ceil. (+7'-6"), 2 hr. rated"; south of N 108'-8" the corridor's own strip (E 106'-7" - 100'-7") at +7'-1 1/2"; before F.E. 50's doors +8'-0", 5'-0" x 2'-0"; the janitor's "hung ceil. (+8'-0")".
A-A-12 rev 17: the step at N 178'-7", its two figures worn: +8'-0" over the lobby and the ramps (7'-6" over the lobby's raised floor) and +7'-6" south of it, as B4's step (ASSUMED); the passage's step at E 73'-7", where its
ramp ends and it widens (ASSUMED).  Fixtures: A-A-12 and E-A-5, 10'-0" apart in the corridor, measured on both within 3"; each takes four whole tiles, as B4's (the user, v2.20.7).
v2.21.2: the toilets east of Stairway B and their vestibules -> data/tower_a/b3_toilets.json: the same ceiling, +7'-0" in the toilets (M-A-10's 22 x 10 duct runs over them), +7'-6" in the men's vestibule, +7'-0" in the women's (v2.21.5: under WTC-581's 10" lines), a light over each part, ceramic mosaic on the floor: all ASSUMED (no sheet; b3_walls.py)."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from level_ceiling import E, IN, N, ROOT, ceiling, lies_over
FL = 274.
W, X = E(106, 7), E(100, 7)                                   # the corridor's faces
T0, T1, T2 = N(178, 7), N(108, 8), N(80, 2.5)                 # where its ceiling steps; its south wall
NN, PS, PN, PM, PE_ = N(205, 7), N(193, 5), N(197, 7), N(201, 7), N(197, 4)      # the lobby's and the passage's faces
L0, G0, G1, G2, G3 = E(95, 4), E(73, 7), E(69, 1), E(53, 7), E(32, 8)
LOB, PAS = (W, NN, L0, PS), (L0, PN, G0, PS)
FE = (E(114, 6), N(95, 11.5), E(109, 6), N(93, 11.5)); W0 = E(117, 7)       # before F.E. 50's doors: 5'-0" x 2'-0"; the wide part's west face
HI, MID_, LO = FL + 8, FL + 7.5, FL + 7 + 1.5 * IN
S12, S13 = 'A-A-12 rev 17: suspended ceiling, fire rated', 'A-A-13 rev 9: "fin. susp. ceil., 2 hr. rated"'
REV, REVF = (1.75, N(208, 10), 8.25, N(206, 5)), (1.75, N(208, 11), 8.25, N(206, 5))      # v2.22.11: the doorway to the lobby of elevators J-1 to J-3, out to the outer wall's face
ZONES = [('the lobby\'s doorway, its outer side', HI, [REV], S12 + '; the user, 2027-01-01'), ('lobby, corridor to N 178\'-7", passage over its ramp', HI, [LOB, (W, PS, X, T0), PAS], S12), ('passage, east part', MID_, [(G0, PM, G1, PS), (G1, PM, G2, PE_), (G2, NN, G3, PE_)], S12),
         ('corridor, north leg', MID_, [(W, T0, X, T1)], S13), ('corridor through the core', LO, [(W, T1, X, T2)], S13 + ' (+7\'-1 1/2")'),
         ('wide part', MID_, [(W0, FE[1], FE[0], FE[3]), (FE[2], FE[1], W, FE[3]), (W0, FE[3], W, T2)], S13), ('before F.E. 50\'s doors', HI, [FE], 'A-A-13 rev 9: "susp. ceil. (+8\'-0") @ door of F.E. #50"'),
         ('janitor\'s closet', HI, [(E(128, 8), N(85, 10.5), E(118, 3), N(82, 10.5)), (E(125, 11), N(82, 10.5), E(118, 3), N(80, .5))], 'A-A-13 rev 9: the janitor\'s closet: "hung ceil. (+8\'-0")"; A-A-4 rev 19: acoustic tile')]
# v2.22.11 (RULES 231: no strip of a tile under 3" at a wall where it can be helped, the same at both, no joint that jogs in one plane, the lights on it; moved by 7" at most from where the sheets draw them):
#   the lobby, the corridor to the step and the passage one grid, the passage's lights in its middle (ZP); the north leg 6" and 5" at its two steps; the core and its wide part 8 3/4" at both ends (ZC)
mid = E(103, 7); ZP, ZM, ZC = (PN + PS) / 2, -75.5, round(T1 + 8.75 * IN, 5); ZQ, ZR = (PM + PE_) / 2, (NN + PE_) / 2; on = lambda z, o: round(o + (z - o) // 1 + .5, 5)     # (on: the middle of the tile z lies in)
NS = [on(N(191, 10) + 10 * k, ZP - .5) for k in range(2)] + [on(N(171, 10) + 10 * k, ZM) for k in range(7)] + [on(N(101, 10) + 10 * k, ZC) for k in range(2)]; ZL = on((NN + PN) / 2, ZP - .5)
JC = [(E(128, 8), N(85, 10.5), E(118, 3), N(82, 10.5)), (E(125, 11), N(82, 10.5), E(118, 3), N(80, .5))]; jc = (round((E(128, 8) + E(118, 3)) / 2 + .5, 5), round(N(85, 10.5) + 5 * IN, 5))
OWN = {REV: (5., REV[1] + 8.5 * IN), LOB: ZP - .5, (W, PS, X, T0): ZP - .5, PAS: ZP - .5, (W, T0, X, T1): ZM, **{q: ZC for z in ZONES if z[0] in ('corridor through the core', 'wide part') for q in z[2]}, FE: (FE[0], FE[1]), **{q: jc for q in JC}, (G0, PM, G1, PS): ZQ - .5, (G1, PM, G2, PE_): ZQ - .5, (G2, NN, G3, PE_): ZR - .5}
at = lambda ft: mid + round(E(ft) - mid)                      # (on the grid's joints)
LOWL = [z for z in NS + [NS[-1] + 8] if z > T1]              # v2.22.12 (the user: "light fixtures not in the ceiling"): under WTC-546's 10" lines a light across the corridor has 1 3/8" and hung on the ceiling's face: these three along it, in the tiles west of the lines (ASSUMED)
FIX = [(mid, z) for z in NS if z < T1] + [(mid - 1.5, round(z - .5, 5), 1) for z in LOWL] + [(mid - 10, NS[-1]), (mid - 10, NS[-1] + 8)] + [(mid, ZL), (mid + 4, ZL)] + [(at(90.6), ZP), (at(76.6), ZP), (at(62.6), ZQ), (at(48.6), ZR), (at(36.6), ZR)]
T, S = 1 * IN, .7 * IN                                       # (a T: an inch under the low side, 0.7" under the board; it ends at a wall's edge channel)
STEPS = [('x', REV[1], REV[0], REV[2], 1, HI, 283.08, REV[0] + T, REV[2] - T), ('x', T0, W, X, 1, MID_, HI, W + T, X - T), ('x', T1, W, X, 1, LO, MID_, W + T, X - T), ('z', W, FE[1], T2, 1, LO, MID_, FE[1], T2 - T), ('z', G0, PN, PS, 1, MID_, HI, PN, PS - T),
         ('z', FE[0], FE[1], FE[3] - .625 * IN, -1, MID_, HI, FE[1] + T, FE[3] - S), ('z', FE[2], FE[1], FE[3] - .625 * IN, 1, MID_, HI, FE[1] + T, FE[3] - S), ('x', FE[3], FE[0], FE[2], 1, MID_, HI, FE[0] - T, FE[2] + T)]
R0, R1, Q0, Q1 = PS, N(181, 5), L0, E(73, 9)                  # the two ramps, 6" each (data/tower_a/b3_concrete.json)
LOWF = [(W, R1, X, T2), (W0, N(95, 11.5), W, T2), (Q1, PN, G0, PS), (G0, PM, G1, PS), (G1, PM, G2, PE_), (G2, NN, G3, PE_)]
S6, XA, XB, XC, XD, XP = N(127, 1.5), E(59, 5), E(51), E(50, 8), E(38, 5), E(40, 4)      # the toilets' faces (b3_walls.py, 6b)
WO = [(XA, S6, E(53, 1), N(120)), (XA, N(120), XB, N(115, 2))]; ME = [(XC, S6, E(49, 4), N(118, 8)), (E(49, 4), S6, XP, N(118, 6)), (E(49, 4), N(118, 6), XD, N(111, 2))]
VW, VM = [(XA, N(114, 8), XB, N(107, 1)), (E(55, 5), N(107, 1), XB, N(104, 2))], [(E(50, 6), N(110, 8), XD, N(107, 1)), (E(50, 6), N(107, 1), E(45, 2), N(104, 2))]
TS = 'REOA plan of September 16, 2002: the toilets east of Stairway B; their ceiling as the corridor\'s (ASSUMED)'
LOWT = FL + 7; TZ = [('women\'s toilet', LOWT, WO, TS), ('men\'s toilet', LOWT, ME, TS), ('women\'s vestibule', LOWT, VW, TS + '; lowered under WTC-581\'s 10" lines (M-3, 6-20-88: "lower ceiling so as to conceal all new piping")'), ('men\'s vestibule', MID_, VM, TS)]
TF = [(round(XA + (x - XA + .5) // 1, 5), on(z, S6)) for x, z in ((E(56, 2), N(118, 6)), (E(45), N(122, 6)), (E(44), N(114, 9)), (E(56, 2), N(109, 10)), (E(44, 6), N(108, 10)))]
# WTC-546's 10" lines over the corridor's low ceiling (b3_pipes.py; v2.21.3): the lights there have boxes only as deep as the pipes leave them (ASSUMED)
OVER = [[min(a[i], b[i]) - r for i in range(3)] + [max(a[i], b[i]) + r for i in range(3)] for q in json.load(open(ROOT + 'data/tower_a/b3_pipes.json'))['pipes'] if q['sys'] in ('ACWS', 'ACWR', 'EXP') for r in [{10: 5.375, 2: 1.19}.get(q['size'], 1.75) * IN] for a, b in zip(q['pts'], q['pts'][1:]) if sum(abs(u - v) > .01 for u, v in zip(a, b)) == 1 and a[1] == b[1]]
X5, Z3 = (next(q for q in json.load(open(ROOT + 'data/tower_a/b3_pipes.json'))['pipes'] if q['name'] == '10" ACWR-1')['pts'][2][0], N(103.2)); OVER.append([X5, OVER[0][1], Z3, X5 + 1.4, OVER[0][4], Z3 + 1.4])   # (its elbow by the closet)
if os.environ.get('OVER'): OVER = lies_over(os.environ['OVER'], 280.7, 283.7)      # (v2.22.12: all that runs over it, those lines with it, each at its true size: ceil_dump.ts's list)
if __name__ == '__main__':
    ceiling(sys.argv[1], 'data/tower_a/b3_walls.json', 'data/tower_a/b3_ceiling.json', FL, mid, ZM, ZONES, FIX, OWN, STEPS, [(r, FL) for r in LOWF] + [(LOB, FL + .5), (REVF, FL + .5)], [('x', W, X, R0, R1, FL + .5, FL), ('z', PN, PS, Q0, Q1, FL + .5, FL)],
            'A-A-12 rev 17, A-A-13 rev 9, E-A-5 rev 1, A-A-4 rev 19, A-AB-218 rev 5 (tools/plans/b3_ceiling.py)', 'arch:b3c', noh=[(E(81.8), N(198), E(76), N(187))], over=OVER, ends=(0,))   # (v2.21.3: the 68 x 12 duct in the haunch over the passage)
    ceiling(sys.argv[1], 'data/tower_a/b3_walls.json', 'data/tower_a/b3_toilets.json', FL, XA, S6, TZ, TF, {}, [], [(r, FL) for z in TZ for r in z[2]], [], 'REOA plan of September 16, 2002 (tools/plans/b3_ceiling.py): ASSUMED', 'arch:b3c',
        holes=[(E(e) - w * IN / 2 - .14 * IN, N(n) - d * IN / 2 - .14 * IN, E(e) + w * IN / 2 + .14 * IN, N(n) + d * IN / 2 + .14 * IN) for e, n, w, d in ((51.9, 125.5, 16, 6), (56.4, 117, 14, 8), (45, 117, 14, 8))],
        under=[(min(a[0], b[0]) - .5, min(a[2], b[2]) - .5, max(a[0], b[0]) + .5, max(a[2], b[2]) + .5) for q in json.load(open(ROOT + 'data/tower_a/b3_pipes.json'))['pipes'] if q['name'].startswith('10') and q['name'].endswith('-1A') for a, b in zip(q['pts'], q['pts'][1:]) if a[1] == b[1]], over=lies_over(os.environ['OVER'], 280.7, 283.7) if os.environ.get('OVER') else ())   # (v2.21.3: the registers of b3_ducts.py)
