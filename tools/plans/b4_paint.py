"""v2.20.2: B4's finishes (A-A-4 rev 19, El 264) -> data/tower_a/b4_paint.json.  How: level_paint.py.
usage: python tools/plans/b4_paint.py [picture.png]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from level_paint import BARE, CORR, E_, PAINTED, PARGE, paint
# (the user, 2026-12-28: "the random areas on the floor aren't painted, only the central corridor and stairs. you did right in the plenum areas though with the parging. So just leave all the "vacant" areas and
# individual shafts as unpainted CMU for now": A-A-4 has the storage painted; tenants' layouts come later)
SEEDS = [('corridor, north lobby and south lobby', CORR, [(103.6, 150)]), ('reveal of the lobby\'s doors', CORR, [(88.6, 207.1)]), ("janitor's closet (spray glazed coating)", PAINTED, [(122, 83.5)]),
         ('tenant storage', BARE, [(140, 100), (60, 100)]), ('Stair 3', PAINTED, [(92, 112)]), ('under Stair 3', PAINTED, [(92, 125)]), ('Stair J-4 and its vestibule', PAINTED, [(37, 200), (22, 200)]), ('vestibule by 336', PAINTED, [(119, 11)]),
         ('fresh air plenums', PARGE, [(180, 170), (190, 30), (200, 78)])]   # (the two A.C. openings by the core are one space with the plenums: no wall between)
SHUT = [(E_(114, 4), E_(96, 9), E_(109, 8), E_(96, 1)), (E_(14, 1), E_(194, 8), E_(13, 7), E_(185, 8))]      # (F.E. 50's entrance; the fan room's louver)
paint('data/tower_a/b4_walls.json', 'data/tower_a/b4_paint.json', 264., SEEDS, SHUT, 'A-A-4 rev 19, El 264 (tools/plans/b4_paint.py)')
