"""v2.22.1: B2's floor in the shafts out to the faces of the block and the parging over it (RULES 174) -> data/tower_a/b2_fill.json (src/building/shaft_fill.ts).  How: fill_kit.py; measured by shaft_flush.ts, LEVEL=B2.
usage: python tools/plans/b2_fill.py <all.json>     (ALL=1 tools/plans/b6_dump.ts <all.json> 279 296)"""
import sys
from fill_kit import Fill
K = Fill(sys.argv[1]); out = K.out
F = 'the floor\'s concrete out to the face of the block over and under it (the user, 2026-12-28); '
for g, n in ((-1, 'northwest'), (1, 'southwest')):      # (the plenums: the slab's edge and the casing under it stand an inch behind the parging)
    s = F + f'the {n} plenum, B2\'s floor'; P = lambda a, b: sorted((g * a, g * b))
    out('x', -70.667, 1, *P(80.42, 101.92), 282.38, 284., s, deep=.09); out('x', -101.917, -1, *P(80.42, 97.42), 283.14, 284., s, deep=.09); out('z', g * 101.917, g, -97.4, -70.667, 283.14, 284., s, deep=.09)
out('z', -23.125, -1, 16.75, 17.3, 280.7, 282.14, 'Stair 3\'s north wall: the pit\'s wall under it out to its face (ASSUMED)')
out('x', 80.666, -1, -93.42, -91.33, 282.38, 283.64, F + 'the A.C. shaft south of Stair J-4, B2\'s floor', deep=.68)
s = 'B1\'s concrete out to the face of B2\'s block (the user, 2026-12-28); '
out('x', 39.916, 1, -2.98, 3.98, 292.5, 294., s + 'the hoistway of elevator 30', deep=.09); out('z', -94.084, 1, 80.0, 82.0, 292.6, 293.5, s + 'Stair J-4', deep=.1)
K.write('b2_fill.json')
