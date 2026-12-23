"""Tower A, Floor 7 (El 390'-0", SA-15 rev 6 with 19-AB-925 and 20-AB-7) and Floor 8 (SA-16 rev 5), v2.12.1: steel in place.  f7_plan.py / f8_plan.py the members, f7_8_common.py what their types ask
(cover plates, web holes, cut ends), f7_walls.py the wall trusses and the bridging.  Readings: docs/readings/f7_8_framing.md, f7_8_details.md.

usage: python tools/plans/f7_8_framing.py [7|8] [noconn]      writes data/tower_a/f<n>_framing.json; without a floor both, side by side"""
import sys, os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
if __name__ == '__main__' and not any(a in ('7', '8') for a in sys.argv[1:]):
    ps = [(n, subprocess.Popen([sys.executable, os.path.abspath(__file__), str(n)] + sys.argv[1:], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, env={**os.environ, 'PYTHONIOENCODING': 'utf-8'})) for n in (7, 8)]; bad = 0
    for n, p in ps: o = p.communicate()[0].decode('utf-8', 'replace'); bad |= p.returncode; print(f'======== Floor {n}\n{o}')
    sys.exit(bad)
from f7_8_common import *
if FL == 7: import f7_plan as V
else: import f8_plan as V
NAME = {7: 'Floor 7 (El 390), SA-15 rev 6', 8: 'Floor 8 (El 402 / 403\'-8"), SA-16 rev 5'}[FL]
if __name__ == '__main__':
    J = finish(V.pl, f'F{FL}', NAME, SHEET, f'tools/plans/f7_8_framing.py {FL} ({SHEET}{"; 19-AB-925, 20-AB-7" if FL == 7 else ""}; Book 5 5-AB1, 5-AB2; Book 6)', hook=V.hook)
    O.add(J)
    if FL == 7:
        import f7_walls; f7_walls.add(J, V.BR, V.MEM)
    else: J['pipes'] = V.PIPES; J['skew']['plates'] += V.SKP
    O.write(J)
