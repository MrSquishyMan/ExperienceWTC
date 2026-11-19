"""B2 (SA-6), B1 (SA-7), Floor 1 (SA-8) framing by repetition (framing_by_repetition.py): B3's (S-A-5 + the SA-5 core) and B4's core
repeated where each scan confirms them, then each level read becomes a template for the next one up; plus members only that scan
draws (whole span inked, >= 10 ft, not the wall's own line, not a second drawing of a kept member).
Writes data/tower_a/b2b1f1_scan.json.   usage: python3 read_b2b1f1.py <refs dir>"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from framing_by_repetition import repeat, same_line
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
R = sys.argv[1]
D = json.load(open(os.path.join(ROOT, 'data/tower_a/b4b3_rvt.json')))
core = lambda b: max(abs(b['x0']), abs(b['x1'])) < 67 and max(abs(b['z0']), abs(b['z1'])) < 43.5
h = lambda b: abs(b['z1'] - b['z0']) < 0.1
T0 = [dict(b, src='S-A-5 (B3, user Revit) repeated') for b in D['b3']['beams']] + \
     [dict(b, src='S-A-4 (B4, user Revit) core repeated') for b in D['b4']['beams'] if core(b)] + \
     [dict(b, src='SA-5 (B3) core repeated') for b in D['b3']['core_beams']]
LV = [('b2', 'v204/SA-6.png', [6.42658703192478, 1143.3938839582008, 6.425285718354523, 841.6074323291538], 'SA-6 Sub-Level 1 (El 284)'),
      ('b1', 'v204/SA-7.png', [6.396512600466283, 1151.9643106751823, 6.398966726190333, 841.7515529803178], 'SA-7 Service Level (El 294)'),
      ('f1', 'v205/SA-8.png', [6.416557922365893, 1139.7658996647453, 6.396788463773811, 848.2762987309276], 'SA-8 Floor 1 (El 310)')]
W = 101.7
def clean(bs):
    out = []
    for b in bs:
        c = b['z0'] if h(b) else b['x0']
        if abs(c) > 100.3: continue                                   # the exterior wall's own line
        lo, hi = sorted([b['x0'], b['x1']]) if h(b) else sorted([b['z0'], b['z1']])
        lo, hi = max(lo, -W), min(hi, W)
        if hi - lo < 3: continue
        nb = dict(b, x0=lo if h(b) else c, x1=hi if h(b) else c, z0=c if h(b) else lo, z1=c if h(b) else hi)
        # a second drawing of a kept member (parallel within 1'-7", overlapping): skipped
        if b.get('src') == 'scan only' and any(same_line(nb, o, tol=1.6) for o in out): continue
        out.append(nb)
    return out
FIX = {'16WF8': '16WF36', '18WF7': '18WF70'}   # labels the Revit extraction cut short (as tower_a_b4b3.ts)
def size_of(b, lv):
    if b.get('size') in FIX: b['size'] = FIX[b['size']]
    if b.get('size') and lv != 'f1': return b['size']   # Floor 1's members are deeper (SA-8: 21WF55 / 24WF68 ...): by class
    L = abs(b['x1'] - b['x0']) + abs(b['z1'] - b['z0'])
    if lv == 'f1': return ('18WF45' if core(b) else '21WF55') if L > 12 else '16WF36'
    if core(b): return '12WF27' if L < 12 else '12WF58'
    return '12WF79' if L > 22 else '12WF72' if L > 12 else '10WF21'
out = {'note': 'Framing by repetition (the user, v2.0.6): the clean sheets above repeated where each scan confirms them in ink, then members only that scan draws; registration ~3"; sizes from the repeated member, else ASSUMED by class and span.'}
T = T0
for lv, img, fit, sheet in LV:
    bs, nt = repeat(os.path.join(R, img), fit, T, keep=0.35)   # in doubt, repeat (the user)
    bs = clean(bs)
    for b in bs:
        b['size'] = size_of(b, lv); assumed = b['src'] == 'scan only' or lv == 'f1'
        if lv == 'f1':
            for r in D['f1']['beams']:
                if same_line(b, r): b['size'] = r['size']; assumed = False
        b['src'] = f"{sheet}: {b['src']}" + (' (size ASSUMED)' if assumed else '')
    out[lv] = {'sheet': sheet, 'fit': fit, 'beams': [{k: (round(v, 3) if isinstance(v, float) else v) for k, v in b.items() if k in ('x0', 'z0', 'x1', 'z1', 'size', 'src')} for b in bs]}
    print(lv, 'kept', len(bs), 'repeated', sum('repeated' in b['src'] for b in bs), 'scan only', sum('scan only' in b['src'] for b in bs))
    T = [dict(b, src=f'{lv.upper()} ({sheet.split()[0]}) repeated') for b in bs] + T0
# B2 once more with B1's read among the templates (repetition from the level above as well as below)
lv, img, fit, sheet = LV[0]
T2 = [dict(b, src=f"B1 ({LV[1][3].split()[0]}) repeated") for b in out['b1']['beams']] + T0
bs, nt = repeat(os.path.join(R, img), fit, T2, keep=0.35)
bs = clean(bs)
for b in bs:
    b['size'] = size_of(b, lv); assumed = b['src'] == 'scan only'
    b['src'] = f"{sheet}: {b['src']}" + (' (size ASSUMED)' if assumed else '')
out[lv]['beams'] = [{k: (round(v, 3) if isinstance(v, float) else v) for k, v in b.items() if k in ('x0', 'z0', 'x1', 'z1', 'size', 'src')} for b in bs]
print('b2 (2nd pass) kept', len(bs))
json.dump(out, open(os.path.join(ROOT, 'data/tower_a/b2b1f1_scan.json'), 'w'))
