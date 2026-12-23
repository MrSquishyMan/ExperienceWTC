"""Contact sheets of what connector_check.ts flags (its SHEET file): each family from two sides, the flagged piece in green.
usage: python tools/plans/connector_sheet.py SHEET.json OUTDIR [per sheet]"""
import json, sys, os, cv2
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(__file__)); import view as V
J = json.load(open(sys.argv[1])); OUT = sys.argv[2]; PER = int(sys.argv[3]) if len(sys.argv) > 3 else 9
os.makedirs(OUT, exist_ok=True)
def paint(t): return (90, 220, 60) if t == 'MARK' else (150, 175, 200)[::-1] if t.startswith('col') else (60, 160, 235) if ':conn:' in t and 'bolt' not in t else None
def go(q):
    k, j = q; x, y, z = j['c']; n = j['n']; T = V.tris(j['items'], paint=paint); ims = []
    a = (n[0], n[2]) if abs(n[1]) < .5 else (.7, .7); t = (-a[1], a[0])
    for s in (1, -1):
        e = (x + s * (a[0] * 1.5 + t[0] * .9), y + (.95 if s > 0 else -.8), z + s * (a[1] * 1.5 + t[1] * .9))
        ims.append(V.shot(T, e, (x, y, z), None, 62, (460, 400), None, .25))
    im = cv2.hconcat(ims)
    for i, l in enumerate((j['name'][:100], ','.join(f'{v:.1f}' for v in j['c']))):
        for c, w in (((255, 255, 255), 4), ((0, 0, 0), 1)): cv2.putText(im, f'{k}. ' * (i == 0) + l, (6, 16 + 16 * i), cv2.FONT_HERSHEY_SIMPLEX, .42, c, w, cv2.LINE_AA)
    return cv2.copyMakeBorder(im, 0, 4, 0, 4, cv2.BORDER_CONSTANT, value=(0, 0, 0))
with ThreadPoolExecutor(6) as ex: I = list(ex.map(go, enumerate(J)))
for s in range(0, len(I), PER):
    g = I[s:s + PER]; g += [g[0] * 0] * (-len(g) % 2); cv2.imwrite(f'{OUT}/cs_{s // PER:02d}.png', cv2.vconcat([cv2.hconcat(g[i:i + 2]) for i in range(0, len(g), 2)]))
print(len(I), 'families', -(-len(I) // PER), 'sheets')
