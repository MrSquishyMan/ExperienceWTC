"""v2.21.1: B3's finishes (A-A-4 rev 19, El 274) -> data/tower_a/b3_paint.json.  How: level_paint.py.
usage: python tools/plans/b3_paint.py [picture.png]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from level_paint import BARE, CORR, E_, PAINTED, PARGE, paint
# (storages and shafts bare block, the plenums parged: the user's word on B4, 2026-12-28; A-A-4 has the storage painted)
SEEDS = [('corridor and passage', CORR, [(103.6, 150)]), ('reveal of the lobby\'s doors', CORR, [(98.6, 207.3)]), ("janitor's closet (spray glazed coating)", PAINTED, [(122, 84.5)]), ('tenant storage', BARE, [(140, 90), (60, 90), (20, 100)]),
         ('Stair 3', PAINTED, [(95, 112)]), ('Stair J-4', PAINTED, [(28, 200)]), ('fresh air plenums', PARGE, [(180, 170), (180, 40)]),
         ('the toilets (v2.21.2: in them code 3 is ceramic tile, b3_walls.ts)', PARGE, [(56, 118), (45, 115)]), ('their vestibules', PAINTED, [(56, 111), (44, 109)])]
SHUT = [(E_(114, 4), E_(96, 7.5), E_(109, 8), E_(95, 11.5))]      # (F.E. 50's entrance)
paint('data/tower_a/b3_walls.json', 'data/tower_a/b3_paint.json', 274., SEEDS, SHUT, 'A-A-4 rev 19, El 274 (tools/plans/b3_paint.py)')
