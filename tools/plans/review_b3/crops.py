import os, sys, json, cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sa5reg as S, reg2
L = json.load(open('/home/claude/experiencewtc/data/tower_a/b3_framing.json'))
base = cv2.cvtColor(S.G, cv2.COLOR_GRAY2BGR)
ov = base.copy()
for m in L['members']:
    pa = tuple(int(round(v)) for v in reg2.P(*m['a'])); pb = tuple(int(round(v)) for v in reg2.P(*m['b']))
    cv2.line(ov, pa, pb, (0, 0, 255), 1)
IMG = cv2.addWeighted(base, 0.55, ov, 0.45, 0)
def crop(x0, z0, x1, z1, sc=3, label=''):
    (u0, v0), (u1, v1) = reg2.P(x0, z0), reg2.P(x1, z1)
    c = IMG[int(v0):int(v1), int(u0):int(u1)].copy()
    c = cv2.resize(c, None, fx=sc, fy=sc, interpolation=cv2.INTER_CUBIC)
    cv2.putText(c, label, (6, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (200, 0, 0), 2)
    return c
def sheet(specs, out, sc=3):
    tiles = [crop(*s[:4], sc=sc, label=s[4]) for s in specs]
    h = max(t.shape[0] for t in tiles); w = max(t.shape[1] for t in tiles)
    tiles = [cv2.copyMakeBorder(t, 0, h - t.shape[0], 0, w - t.shape[1], cv2.BORDER_CONSTANT, value=(255, 255, 255)) for t in tiles]
    rows = [np.hstack(tiles[i:i + 2] + ([np.full_like(tiles[0], 255)] if len(tiles[i:i + 2]) == 1 else [])) for i in range(0, len(tiles), 2)]
    cv2.imwrite(out, np.vstack(rows))
if __name__ == '__main__':
    specs = json.loads(sys.argv[1]); sheet(specs, sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 3)
