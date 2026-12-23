"""Tower A, Floor 9 (El 414'-0", SA-17 rev 4 with 20-AB-8, 20-A-9, 20-AB-10), v2.13.1: steel in place.  f9_plan.py the members and what their types cut, f9_walls.py the wall trusses and the bridging, f7_8_common.py
and f7_walls.py what the floor shares with Floors 7 and 8.  Readings: docs/readings/f9_framing.md, f9_details.md.

usage: python tools/plans/f9_framing.py [noconn]      writes data/tower_a/f9_framing.json"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.argv.insert(1, '9')
from f7_8_common import *
import conn_f9, f9_plan as V
if __name__ == '__main__':
    J = finish(V.pl, 'F9', 'Floor 9 (El 414), SA-17 rev 4', SHEET, 'tools/plans/f9_framing.py (SA-17 rev 4; Book 20 20-AB-8, 8.1, 20-A-9, 20-AB-10; Book 5 5-AB1, 5-AB2; Book 6)', hook=V.hook, mk=conn_f9.make)
    O.add(J)
    if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'f9_walls.py')): import f9_walls; f9_walls.add(J, V)
    if 'noconn' not in sys.argv: import f9_joints; f9_joints.add(J, V)
    J.pop('_wall', None); O.write(J)
