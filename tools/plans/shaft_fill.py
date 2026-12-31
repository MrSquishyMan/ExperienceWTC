"""The floors' concrete in shafts and stairs, B6 to B4, out to the faces of the block over and under it (v2.20.3; RULES 174), and the block's slits there closed.
The user: "in shafts and stairs, make sure the encasements are flush with the walls. if they sit proud into the shaft slightly thats fine too, but they dont need to be inset at all."
usage: python tools/plans/shaft_fill.py <all.json>     (ALL=1 tools/plans/b6_dump.ts <all.json> 240 276)  -> data/tower_a/shaft_fill.json
Each entry: the wall's face toward the shaft (the one of the walls over and under the floor that stands farther in), which way the wall lies, how long, from which height to which: filled there up to `deep` ft behind the
face wherever nothing stands.  Then tools/plans/shaft_flush.ts measures what is left."""
import sys
from fill_kit import Fill
K = Fill(sys.argv[1]); out = K.out
F = 'the floor\'s concrete out to the face of the block over and under it (the user, 2026-12-28); '
SL = (262.75, 264.)
# ---------------------------------------------------------------- Stair 3 at B4's floor
s = F + 'Stair 3, B4\'s floor'; out('x', 15.5, -1, -6.08, 10.666, *SL, s); out('x', 25.416, 1, -6.08, 10.666, *SL, s); out('z', 10.666, 1, 15.5, 25.416, *SL, s)
J = 'the block\'s joint at a beam closed flush with its face (the user, 2026-12-28); Stair 3'
out('x', 15.5, -1, -6.08, 10.79, 260.4, 262.75, J, 'cmu_yellow'); out('x', 25.416, 1, -6.08, 10.79, 260.4, 262.75, J, 'cmu_yellow'); out('z', 10.791, 1, 15.5, 25.416, 260.4, 262.75, J, 'cmu_yellow')
# ---------------------------------------------------------------- Stair J-4 at B4's and B3's floors
s = F + 'Stair J-4, B4\'s floor'; out('x', 89.5, 1, -102., -94.084, *SL, s); out('z', -94.084, 1, 71.583, 89.5, 261.57, 264., s)
s = F + 'Stair J-4, B3\'s floor'; out('z', -94.084, 1, 71.6, 89.5, 272.72, 274., s)
# ---------------------------------------------------------------- the two A.C. shafts: the casings out to the parging of the wall under them, the slab's edge to that of the wall over it (their openings stand on
# different strings); round the columns that stand in the openings' edges; and the roof of the plenum
CA = (260.95, 262.75)
for g, n in ((-1, 'northwest'), (1, 'southwest')):
    s = F + f'the {n} A.C. shaft, B4\'s floor'; P = lambda a: g * a
    out('z', P(37.042), g, -65.65, -52.167, *CA, s, deep=.2); out('z', P(37.417), g, -65.65, -52.167, *SL, s, deep=.2); out('x', -52.167, 1, *sorted((P(20.583), P(37.417))), *SL, s, deep=.2); out('x', -52.167, 1, *sorted((P(20.583), P(37.042))), *CA, s, deep=.2)
    out('z', P(20.75), -g, -65.65, -52.167, 260.95, 264., s, deep=.2)
    out('z', P(39.08), g, -90.4, -89.0, 260.95, 264., s)
    out('z', P(28.), -g, -67., -65.167, 260.95, 264., s); out('z', P(23.75), g, -67., -65.167, 260.95, 264., s)
    for f, w, a, b in ((-67., 1, 23.75, 28.), (-65.167, -1, 23.75, 28.), (-66.917, 1, 37.042, 41.875 if g < 0 else 39.75)): out('x', f, w, *sorted((P(a), P(b))), 260.95, 264., s)
    s = F + f'the {n} A.C. shaft, the plenum\'s roof'; Y = (253.92, 255.5)
    for f, w, u0, u1 in ((37.042, g, -65.65, -52.167), (20.583, -g, -66.4, -52.167)): out('z', P(f), w, u0, u1, *Y, s, deep=.09)
    out('x', -52.167, 1, *sorted((P(20.583), P(37.042))), *Y, s, deep=.09)
# ---------------------------------------------------------------- the perimeter's openings by the southwest plenum and the fan room
out('z', 20.75, -1, -101.9, -99.8, *SL, F + 'the southwest plenum\'s north wall'); out('z', -79.5, -1, 97.85, 101.95, *SL, F + 'the A.C. fan room\'s south wall'); out('z', -50.459, 1, 97.85, 101.95, 272.7, 273.33, F + 'shaft 206 - 215', deep=.08)
# ---------------------------------------------------------------- B3's floor (v2.21.1): where B3's block stands farther in than the opening's edge
out('z', -20.75, 1, -101.95, -100.5, 272.4, 274., F + 'shaft 436 - 439, B3\'s floor', deep=.12)
K.write('shaft_fill.json')
