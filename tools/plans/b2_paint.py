"""v2.22.1: B2's finishes (A-A-4 rev 19, El 284; T-A-A-284's "existing" and "new glazed masonry") -> data/tower_a/b2_paint.json.  How: level_paint.py.
usage: python tools/plans/b2_paint.py [picture.png]
Glazed face block where the sheets draw the 2" of tile: the N - S corridor, corridors #1 and #2, the recess by 1105, the old wide part's walls (two of them now in the janitor's store).  The corridors of T-A-A-284 without it (#3, #4, #5, the way to
the south) and the janitors' and police rooms on #4: painted block, the finish A-A-4 has for walls without tile.  Shops, storages, closets, shafts: bare (the user's word on B4, 2026-12-28; A-A-4 has them painted).  The restrooms: code 3 is tile there (b2_walls.ts)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from level_paint import BARE, CORR, E_, PAINTED, PARGE, paint
IN = 1 / 12
SEEDS = [('N - S corridor, corridors 1 and 2, the old wide part', CORR, [(103.6, 150), (110, 91)]), ('reveal of the lobby\'s doors', CORR, [(98.6, 207.3)]), ('janitor\'s store, the old corridor\'s tiled walls', CORR, [(112, 82.5)]),
         ('corridor 3', PAINTED, [(140, 93.5)]), ('corridor 4', PAINTED, [(60, 93.5)]), ('corridor 5 and the way to the south', PAINTED, [(150, 57), (103.6, 70)]), ("janitor's closet (spray glazed coating)", PAINTED, [(122, 83)]),
         ('Stair 3', PAINTED, [(95, 112)]), ('Stair J-4', PAINTED, [(28, 200)]), ('vestibule to the parking', PAINTED, [(58.6, 1)]),
         ('janitors\' men\'s lockers', PAINTED, [(94, 86)]), ('janitors\' women\'s lockers', PAINTED, [(50, 86)]), ('police register room', PAINTED, [(36, 86)]),
         ('the restrooms (code 3 is ceramic tile there, b2_walls.ts)', PARGE, [(82, 86), (72, 86), (62, 86), (40, 118), (161, 45), (146, 45)]), ('air plenums', PARGE, [(180, 190), (185, 15)]),
         ('electrical shop', BARE, [(70, 160)]), ('storage', BARE, [(140, 175)]), ('security lockers', BARE, [(75, 115)]), ('west of the core', BARE, [(190, 120)]), ('room south of corridor 3', BARE, [(140, 85)]), ('pump room', BARE, [(25, 185)])]
t = IN
SHUT = [(E_(136), E_(96, 6), E_(125), E_(96, 5)),                                                                            # corridor #3, its north side open between hoistways 42 and 47
        (E_(114, 4), E_(96, 7.5), E_(109, 8), E_(95, 11.5)),                                                                 # F.E. 50's entrance
        (E_(118, 3), E_(96, 6), E_(118, 3) + t, E_(86, 10)), (E_(126), E_(86, 10) - t, E_(118, 3) + t, E_(86, 10)),            # corridor #3 from the tiled wide part
        (E_(100, 3) - t, E_(96, 8), E_(100, 3), E_(90, 3)), (E_(107), E_(80, .5), E_(100, 3), E_(80, .5) + t),                # corridor #4; the way to the south
        (E_(139, 7), E_(54, 3) - t, E_(99, 11), E_(54, 3)), (E_(100) - t, E_(60, 9), E_(100), E_(54, 2)),                     # corridor #5 and the open floor
        (E_(118, 4), E_(86), E_(117, 6), E_(80)),                                                                              # the opening between the janitor's closet and his store
        (E_(117, 8), E_(85, 7), E_(107, 6) + t, E_(85, 7) + t), (E_(107, 6), E_(85, 7), E_(107, 6) + t, E_(80)),              # the store's two new walls: tiled on the corridor's side only
        (E_(33, 6), E_(96, 6), E_(32, 10), E_(90, 5)), (E_(37), E_(96, 6), E_(28), E_(96, 5)), (E_(28, 1), E_(96, 6), E_(28), E_(90, 3))]      # corridor #4's east end
paint('data/tower_a/b2_walls.json', 'data/tower_a/b2_paint.json', 284., SEEDS, SHUT, 'A-A-4 rev 19, El 284 (tools/plans/b2_paint.py)')
