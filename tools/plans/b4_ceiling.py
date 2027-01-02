"""v2.20.2: B4's corridor and its two lobbies (E.L. 264'-0"): the suspended ceiling with its light fixtures, and the vinyl asbestos floor -> data/tower_a/b4_ceiling.json.  How: level_ceiling.py.
usage: OVER=<over.tsv> python tools/plans/b4_ceiling.py <b4_solids.json>   (tools/plans/b6_dump.ts <out> 262 276; tools/plans/ceil_dump.ts <out> b4)
Sources: A-A-10 rev 14, plan and sections A, C, D: +7'-6" between N 177'-6" and the core's north side and from N 56'-2" to the south lobby, +8'-0" elsewhere; the fixtures 1'-0" x 4'-0" across the corridor, 10'-0"
apart (north) and 11'-0" (south); A-A-4 rev 19."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import os
from level_ceiling import E, IN, N, ceiling, lies_over
FL = 264.
W, X = E(106, 7), E(100, 7)                                   # the corridor's faces
# rectangles x0, z0, x1, z1 of the clear floor (walls' faces: tools/plans/b4_walls.py)
LOBN = (W, N(205), E(84, 10), N(197, 7)); LOBS = (E(114, 6), N(14, 3), X, N(8, 3)); WIDE = (E(117, 9.5), N(96, 1), W, N(80, 2.5))
B1, B2, B3, B4 = N(177, 6), N(146, 11.5), N(56, 2), N(14, 3)   # where the ceiling steps
HI, LO = FL + 8, FL + 7.5
S177 = f'A-A-10 rev 14: "susp. ceil. (+8\'-0"), 2 hr. rated"'; S176 = 'A-A-10 rev 14, plan and sections A, C, D: "susp. ceil. (+7\'-6"), 2 hr. rated"'
REV = [(E(92), -104.8333, E(85, 2), -102.0837), (E(91, 7), N(208, 10), E(85, 7), -104.8333)]; REVF = [REV[0], (E(91, 7), N(208, 11), E(85, 7), -104.8333)]      # v2.22.11: the doorway to the lobby of elevators J-1 to J-3, out to the outer wall's face
ZONES = [('the lobby\'s doorway, its outer side', HI, REV, S177 + '; the user, 2027-01-01'), ('north lobby and the corridor to N 177\'-6"', HI, [LOBN, (W, N(197, 7), X, B1)], S177), ('corridor, north leg', LO, [(W, B1, X, B2)], S176), ('corridor through the core', HI, [(W, B2, X, B3), WIDE], S177),
         ('corridor, south leg', LO, [(W, B3, X, B4)], S176), ('south lobby', HI, [LOBS], S177),
         ('janitor\'s closet', HI, [(E(128, 8), N(85, 6.5), E(118, 5.5), N(82, 6.5)), (E(125, 11), N(82, 6.5), E(118, 5.5), N(80, .5))], 'A-A-11: the janitor\'s closet: "hung ceil. (+8\'-0")"; A-A-4 rev 19: acoustic tile')]
mid = E(103, 7); NS = [N(192 - 10 * k, 8) for k in range(10)]                       # the northern row: 192'-8" ... 102'-8" (measured within 4")
# v2.20.7 (the user: "center the light fixtures at the north end ... they should fit into the grid (similarly, the ones at the south end need to fit into the grid too)"): every fixture takes four whole tiles.  The wide part's
# two rows 4'-5 1/2" from its walls (written 4'-0"), the southern row 11'-0" on from there; each lobby has a grid of its own, its row in the lobby's middle; the south lobby's two 8'-0" apart (the string reads 8'-0" or 8'-8")
SS = [N(84, 8) + 11 * k for k in range(1, 7)]
MN, MS = (LOBN[1] + LOBN[3]) / 2, (LOBS[1] + LOBS[3]) / 2; OWN = {LOBN: MN - .5, LOBS: MS - .5}      # (where a rectangle's cross joints begin, if not with the corridor's)
# v2.22.11 (RULES 231: no strip of a tile under 3" at a wall where it can be helped, the same at both, no joint that jogs in one plane, the lights on it; moved by 7" at most from where the sheets draw them):
#   the north lobby's grid goes on in the corridor to its step; the north leg 9 1/4" at both steps; the janitor's closet 7 1/4" and 9" at its walls
ZM = round((B1 + B2) / 2 - .5, 5); on = lambda z, o: round(o + (z - o) // 1 + .5, 5); NS = [on(z, MN - .5 if z < B1 else ZM) if z < B2 else z for z in NS]
OWN |= {(W, N(197, 7), X, B1): MN - .5, (W, B1, X, B2): ZM, **{q: (round((E(128, 8) + E(118, 5.5)) / 2 + .5, 5), N(85, 6.5) + .75) for q in ZONES[-1][2]}}
FIX = [(mid, z) for z in NS + SS] + [(x, MN) for x in (mid, mid + 7, mid + 14)] + [(x, z) for x in (mid, mid - 10) for z in (N(91, 8), N(84, 8))] + [(mid, MS), (mid - 8, MS)]
R0, R1 = N(197, 7), N(185, 7)                                # the ramp: 6" over 12'-0" (data/tower_a/b4_concrete.json)
ceiling(sys.argv[1], 'data/tower_a/b4_walls.json', 'data/tower_a/b4_ceiling.json' if len(sys.argv) < 3 else sys.argv[2], FL, mid, N(193, 2), ZONES, FIX, OWN | {q: (15., REV[1][1] + 7 * IN) for q in REV}, [('x', REV[1][1], REV[1][0], REV[1][2], 1, HI, 273.08, REV[1][0] + 1 / 12, REV[1][2] - 1 / 12)] + [('x', z, W, X, s, LO, HI, W + 1 / 12, X - 1 / 12) for z, s in ((B1, 1), (B2, -1), (B3, 1), (B4, -1))],
        [(r, FL) for r in ((W, R1, X, N(14, 3)), WIDE, LOBS)] + [(LOBN, FL + .5)] + [(r, FL + .5) for r in REVF], [('x', W, X, R0, R1, FL + .5, FL)], 'A-A-10 rev 14, A-A-4 rev 19, A-AB-218 rev 5 (tools/plans/b4_ceiling.py)', 'arch:b4c', over=lies_over(os.environ['OVER'], 270.7, 273.7) if os.environ.get('OVER') else (), ends=(0,))
