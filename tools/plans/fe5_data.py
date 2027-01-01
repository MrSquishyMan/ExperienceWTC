"""v2.21.6: what B3's and B2's slab, B4's lights, their conduits and B4's sprinklers have different for Freight Elevator 5 (by column 708; docs/readings/b3_pits.md): on the files that b3_concrete.py,
b2_concrete.py, b4_elec_place.ts, b4_wires.py and b4_sprink.ts made.  Run after any of them; a second run finds nothing to do.
  the hoistway: E 28'-10" - 15'-8" (v2.22.11: as the survey of B2, S-002, has it; until then from E 28'-4"), N 122'-10 7/8" - 114'-3 1/8", between the casings of 5348 and 5705 (B3), 5670 and 5671 (B2): the slab cut out
  B4: the light over the hoistway to the machine room; the one before the machine room's west wall 1'-11" to the west, the one by the hoistway's east wall 11" to the east; the conduit across the hoistway left out (its two lights keep
  their feeds: LPC-10 goes round by the north); the sprinkler lines at E 28'-6" and 17'-6" end before it, the second goes on into the pit: "1" dn. to elev. pit" as at the others
  (the two sheets, E-A-4 and SP-J-8, are from before it: how its contract moved them is not known: ASSUMED)"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/data/tower_a/'; C = 103.583
X0, X1, Z0, Z1 = C - 28 - 10 / 12, C - 15 - 8 / 12, -19.323, -10.677
def load(f): raw = open(ROOT + f, encoding='utf-8', newline='').read(); return raw, json.loads(raw)
def save(f, t): open(ROOT + f, 'w', encoding='utf-8', newline='').write(t)
for f in ('b3_concrete.json', 'b2_concrete.json', 'b1_concrete.json'):      # (B1's: v2.21.10: it goes up to B1)
    raw, d = load(f)
    own = [o for o in d['openings'] if 'Freight Elevator 5' in o['what']]
    if own and abs(own[0]['x0'] - X0) < 1e-3: continue
    d['openings'] = [o for o in d['openings'] if o not in own]      # (v2.22.11: wider than it was: cut again)
    out = []
    for q in d['slabs']:
        a0, a1, b0, b1 = max(q['x0'], X0), min(q['x1'], X1), max(q['z0'], Z0), min(q['z1'], Z1)
        if a1 - a0 < 1e-3 or b1 - b0 < 2e-3: out.append(q); continue
        for v in ((q['x0'], q['x1'], q['z0'], b0), (q['x0'], q['x1'], b1, q['z1']), (q['x0'], a0, b0, b1), (a1, q['x1'], b0, b1)):
            if v[1] - v[0] > 2e-3 and v[3] - v[2] > 2e-3: out.append({**q, 'x0': round(v[0], 4), 'x1': round(v[1], 4), 'z0': round(v[2], 4), 'z1': round(v[3], 4)})
    print(f, len(d['slabs']), '->', len(out)); d['slabs'] = out
    d['openings'].append(dict(what='the hoistway of Freight Elevator 5 by column 708 (the lease exhibits, WTC-581 M-3, the survey S-002; between the two beams\' casings; cut into the slab later)', x0=round(X0, 4), x1=round(X1, 4), z0=Z0, z1=Z1, bay=None, strings={}))
    save(f, json.dumps(d, indent=0))
def swap(f, pairs):
    raw, _ = load(f); n = 0
    for a, b in pairs:
        if a in raw: assert raw.count(a) == 1, (f, raw.count(a), a); raw = raw.replace(a, b); n += 1
        else: assert not b or b in raw, (f, a)
    json.loads(raw); save(f, raw); print(f, n, 'changed')
swap('b4_elec.json', [('{"x":60,"z":-16.4,"n":2,"circuit":"LPCSL3A-10"', '{"x":58.4,"z":-16.4,"n":1,"circuit":"LPCSL3A-10"'), ('"x":58.4,"z":-16.4,"n":1,"circuit":"LPCSL3A-10","y":271.5,"stems":[[-3.5,273.5833],[3.5,273.5833]]', '"x":58.4,"z":-16.4,"n":1,"circuit":"LPCSL3A-10","y":271.5,"stems":[[-1.56,273.5833],[1.56,273.5833]]'), ('{"x":76,"z":-16.2333,"n":2,"circuit":"LPCSL3A-10"', '{"x":68.483,"z":-16.2333,"n":2,"circuit":"LPCSL3A-10"'),
                      ('{"x":91.95,"z":-16.4,"n":2,"circuit":"LPCSL3A-10"', '{"x":92.88,"z":-16.4,"n":2,"circuit":"LPCSL3A-10"')])
# (v2.21.10: VS-S5-4's register had stood 8 1/2" to the west here, clear of the machine room's west wall; that wall stands farther east now, and the register at its place)
raw, d = load('b4_wires.json'); BX = C - 36.3
if any(n == 'LPC-10: 73, -17 to 89, -17' for n, _ in d['runs']):
    d['runs'] = [r for r in d['runs'] if r[0] != 'LPC-10: 73, -17 to 89, -17']
    r = next(r for r in d['runs'] if r[0] == 'LPC-10: 57, -17 to 73, -17'); r[1][-1][0] = round(BX - 2 / 12, 4); k = min(d['lights'], key=lambda v: abs(v[1] - 73.2) + abs(v[2] + 17.2)); print('box', k); k[1] = round(BX, 4); k[3] = 273.5833
    save('b4_wires.json', json.dumps(d, indent=0, ensure_ascii=False)); print('b4_wires.json: the box of the machine room\'s light, its run; one run left out')
raw, d = load('b4_sprink.json'); near = lambda p, e, n: abs(C - p[0] - e) < .1 and abs(C - p[2] - n) < .1; F2 = 272.265
if any(h['line'] == 'x 75.05' and near(h['at'], 28.53, 120.58) for h in d['heads']):
    d['heads'] = [h for h in d['heads'] if not (h['line'] in ('x 75.05', 'x 86.083') and abs(C - h['at'][2] - 120.58) < .1)]; d['pipes'] = [p for p in d['pipes'] if not (p['line'] in ('x 75.05', 'x 86.083') and near(p['a'], C - p['a'][0], 120.58) or p['line'] in ('x 75.05', 'x 86.083') and near(p['b'], C - p['b'][0], 120.58))]
    x = 86.083; z0, z1 = next(h['at'][2] for h in d['heads'] if h['line'] == 'x 86.083' and abs(C - h['at'][2] - 111.58) < .1), round(C - 114.62, 3); y = next(h['at'][1] for h in d['heads'] if h['line'] == 'x 86.083')
    d['pipes'] += [dict(line='x 86.083', size=1, a=[x, y, z0], b=[x, y, -9.2]), dict(line='x 86.083', size=1, a=[x, y, -9.2], b=[87.55, y, -9.2]), dict(line='x 86.083', size=1, a=[87.55, y, -9.2], b=[87.55, y, z1]), dict(line='x 86.083', size=1, a=[87.55, y, z1], b=[87.55, 266, z1])]; d['heads'].append(dict(line='x 86.083', at=[87.55, 266, z1], kind='S', dir=[0, 0, -1]))      # (down in the pit's corner, clear of the lower door panel: v2.21.10)
    save('b4_sprink.json', json.dumps(d, separators=(',', ':'), ensure_ascii=False)); print('b4_sprink.json: two lines ended, one on into the pit')
