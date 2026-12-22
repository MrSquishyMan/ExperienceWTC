"""Every scheduled end of a level's framing (v2.6.1; the review's numbers): its connection parts touch (a) the member and (b) what carries it
(the column's plates or the girder), within 1/16", and its bolts pass through both.   usage: python3 tools/plans/end_check.py b3"""
import json, os, sys, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import view as V
import numpy as np
lv = sys.argv[1]; ROOT = V.ROOT
L = json.load(open(f'{ROOT}/data/tower_a/{lv}_framing.json')); ref = L['ref']
V.bundle()
TOPS = [m['top'] for m in L['members']]; Y0, Y1 = (ref - 4, ref + 2) if ref > min(TOPS) - 6 else (min(TOPS) - 4, max(TOPS) + 2)          # (B5's file keeps B6's datum, El 242)
I = V.dump((-107, Y0, -107, 107, Y1, 107), f'^(str:{lv}|col:|strut|brace|spandrel)', None, f'{V.TMP}/ends_{lv}.json')
B = [(it['tag'], np.array([p for q in it['polys'] for p in q])) for it in I if it['polys']]
B = [(t, p.min(0), p.max(0)) for t, p in B]
par = [(t, a, b) for t, a, b in B if ':conn:' in t]
TOL = 1 / 16 / 12
def touch(a, b): return bool(np.all(a[1] <= b[2] + TOL) and np.all(b[1] <= a[2] + TOL))
num = lambda q: 'x' if q is None else q                 # (v2.9.5: a beam without a number is tagged x)
bad, n = [], 0
for i, m in enumerate(L['members']):
    if not m['sched']: continue
    ax = 0 if abs(m['a'][0] - m['b'][0]) > abs(m['a'][1] - m['b'][1]) else 1
    for e, side in (('a', 'left'), ('b', 'right')):
        det = m['sched'][side]
        if (m['ends'].get(e) or {}).get('to') in (None, 'free'): continue          # (B5: an end nothing carries has no entry)
        if (m['ends'].get(e) or {}).get('to') == 'splice': continue      # (v2.6.4: a joint to the beam in line; bolt_grip.ts holds it)
        n += 1; p = m[e]; y = m['top'] - 302
        near = [q for q in par if abs((q[1][0] + q[2][0]) / 2 - p[0]) < 2.2 and abs((q[1][2] + q[2][2]) / 2 - p[1]) < 2.2]
        mine = [q for q in near if re.search(rf':conn:{m["no"]}{e}(:|$)', q[0])] or near
        own = [b for b in B if f':beam:{num(m["no"])}:' in b[0] and abs(np.clip(p[0], b[1][0], b[2][0]) - p[0]) < .9 and abs(np.clip(p[1], b[1][2], b[2][2]) - p[1]) < .9]
        to = (m['ends'].get(e) or {}); key = f'col:' if to['to'] not in ('beam', 'hung', 'box') else f':beam:{num(to["id"])}:'
        sup = [b for b in B if key in b[0] and abs(np.clip(p[0], b[1][0], b[2][0]) - p[0]) < 2.2 and abs(np.clip(p[1], b[1][2], b[2][2]) - p[1]) < 2.2]
        if to['to'] not in ('beam', 'hung', 'box'): sup = ([b for b in sup if f':{to["id"]}:' in b[0] + ':'] or sup) + [b for b in B if b[0].startswith(('brace', 'strut', 'spandrel')) and np.all(b[1][[0, 2]] - .1 <= np.array(p)) and np.all(b[2][[0, 2]] + .1 >= np.array(p))]      # (a brace's face plate on the column: the end stands on it)
        g1 = any(touch(q, o) for q in mine for o in own); g2 = any(touch(q, o) for q in mine for o in sup) or any(touch(o, s) for o in own for s in sup)
        if not mine or not g1 or not g2: bad.append((m['no'], e, det, to, 'no parts' if not mine else ('off the member' if not g1 else 'off its support'), [round(v, 2) for v in p]))
print(n, 'ends;', len(bad), 'to look at'); [print(' ', b) for b in bad[:40]]
