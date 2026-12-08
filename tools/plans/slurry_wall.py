"""The slurry wall (the bathtub) and the towers' footprints off the user's site plan 242.dxf ("Elevation 242'-0" Sub-Level No.5
(B6 Level)", Revit, inches).  Registered on Tower A: its perimeter columns' centre (DXF) is the tower centre (0, 0); 1/12; DXF y up =
north = -z.  The wall is drawn as two closed loops of lines (its two faces); they are chained, paired edge by edge (parallel, a wall
thickness apart) and written as the wall's centre line with a thickness per edge.  Tower B's perimeter columns: the closed PriSteel
outlines of the SE cluster.  -> data/site/slurry_wall.json
usage: python3 tools/plans/slurry_wall.py <242.dxf>"""
import ezdxf, json, math, os, sys
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
doc = ezdxf.readfile(sys.argv[1]); msp = doc.modelspace()
cols = []
for e in msp.query('LWPOLYLINE[layer=="PriSteel"]'):
    p = np.array([v[:2] for v in e.get_points()]); cols.append((p.min(0), p.max(0)))
A = [c for c in cols if c[0][1] > 5000]; B = [c for c in cols if c[0][1] < 5000]
def bb(cs): lo = np.min([c[0] for c in cs], 0); hi = np.max([c[1] for c in cs], 0); return lo, hi
alo, ahi = bb(A); CX, CY = (alo + ahi) / 2
X = lambda x: (x - CX) / 12; Z = lambda y: -(y - CY) / 12
def inA(p): return alo[0] - 200 < p[0] < ahi[0] + 200 and alo[1] - 200 < p[1] < ahi[1] + 200
blo, bhi = bb(B)
def inB(p): return blo[0] - 200 < p[0] < bhi[0] + 200 and blo[1] - 200 < p[1] < bhi[1] + 200
segs = []
for e in msp.query('LINE[layer=="0"]'):
    a = (e.dxf.start.x, e.dxf.start.y); b = (e.dxf.end.x, e.dxf.end.y)
    if inA(a) or inB(a) or math.dist(a, b) < 12: continue
    segs.append((a, b))
# the lines are its two faces, drafted with overlapping / crossing corners and a face broken where a box abuts it.  1) collinear
# pieces of one face (offset < 0.2 ft, gap < 8 ft) are one line; 2) each line pairs with its parallel twin (a wall thickness away,
# overlapping it along most of its length): the pair's centre line and their distance are one wall run; 3) run ends meet the nearest
# run end (an L corner: both run to where their centre lines cross) or, with none near, the run they stop against (a T: carried to
# its centre line)
F = [((X(a[0]), Z(a[1])), (X(b[0]), Z(b[1]))) for a, b in segs]
def line(e):
    (x0, z0), (x1, z1) = e; L = math.hypot(x1 - x0, z1 - z0); d = ((x1 - x0) / L, (z1 - z0) / L); n = (-d[1], d[0])
    return d, n, n[0] * x0 + n[1] * z0, L
merged = True
while merged:
    merged = False
    for i in range(len(F)):
        d, n, c, L = line(F[i])
        for j in range(len(F)):
            if j == i: continue
            d2, n2, c2, L2 = line(F[j])
            if abs(d[0] * d2[0] + d[1] * d2[1]) < 0.9999: continue
            if any(abs(n[0] * q[0] + n[1] * q[1] - c) > 0.2 for q in F[j]): continue
            ts = [(q[0] - F[i][0][0]) * d[0] + (q[1] - F[i][0][1]) * d[1] for q in F[j]]
            if min(ts) > L + 8 or max(ts) < -8: continue
            lo, hi = min(0, *ts), max(L, *ts); o = F[i][0]
            F[i] = ((o[0] + d[0] * lo, o[1] + d[1] * lo), (o[0] + d[0] * hi, o[1] + d[1] * hi)); del F[j]; merged = True; break
        if merged: break
runs, taken = [], set()
for i, e in enumerate(F):
    if i in taken: continue
    d, n, c, L = line(e); best = None
    for j, f in enumerate(F):
        if j == i or j in taken: continue
        d2, n2, c2, L2 = line(f)
        if abs(d[0] * d2[0] + d[1] * d2[1]) < 0.9995: continue
        mid = ((f[0][0] + f[1][0]) / 2, (f[0][1] + f[1][1]) / 2)
        dist = n[0] * mid[0] + n[1] * mid[1] - c
        t0 = (f[0][0] - e[0][0]) * d[0] + (f[0][1] - e[0][1]) * d[1]; t1 = (f[1][0] - e[0][0]) * d[0] + (f[1][1] - e[0][1]) * d[1]
        ov = min(L, max(t0, t1)) - max(0, min(t0, t1))
        if abs(dist) > 6 or abs(dist) < 0.5 or ov < 0.5 * min(L, L2): continue
        if best is None or abs(dist) < abs(best[0]): best = (dist, j, t0, t1)
    if best is None: raise SystemExit(f'unpaired face line {e}')
    dist, j, t0, t1 = best; taken |= {i, j}
    lo, hi = min(0, t0, t1), max(L, t0, t1)
    o = (e[0][0] + n[0] * dist / 2, e[0][1] + n[1] * dist / 2)
    runs.append({'p': (o[0] + d[0] * lo, o[1] + d[1] * lo), 'q': (o[0] + d[0] * hi, o[1] + d[1] * hi), 'd': d, 't': abs(dist)})
print(len(runs), 'runs')
ends = [(k, s_) for k in range(len(runs)) for s_ in ('p', 'q')]
def cross(r1, r2):
    (x1, z1), d1 = r1['p'], r1['d']; (x2, z2), d2 = r2['p'], r2['d']
    det = -d1[0] * d2[1] + d1[1] * d2[0]
    if abs(det) < 1e-9: return None
    u = (-(x2 - x1) * d2[1] + (z2 - z1) * d2[0]) / det
    return (x1 + d1[0] * u, z1 + d1[1] * u)
near = {}
for k, s_ in ends:
    P = runs[k][s_]
    near[(k, s_)] = min(((math.dist(P, runs[k2][s2]), k2, s2) for k2, s2 in ends if k2 != k))
newp, ext, kinds = {}, {}, {'L': 0, 'T': 0}
for (k, s_), (dd, k2, s2) in near.items():
    if dd < 10 and near[(k2, s2)][1:] == (k, s_):
        v = cross(runs[k], runs[k2]); newp[(k, s_)] = v or runs[k][s_]; kinds['L'] += 1
        # an L: both runs carried past the centre-line corner by t/2 tan(φ/2), so both faces reach their mitre (no notch either side)
        phi = math.acos(min(1, abs(runs[k]['d'][0] * runs[k2]['d'][0] + runs[k]['d'][1] * runs[k2]['d'][1])))
        ext[(k, s_)] = max(runs[k]['t'], runs[k2]['t']) / 2 * math.tan(phi / 2)
        continue
    # a T: the run it stops against (its centre line within a wall thickness and a bit of this end, the end within its length)
    P = runs[k][s_]; best = None
    for k3, r in enumerate(runs):
        if k3 == k: continue
        d3 = r['d']; n3 = (-d3[1], d3[0]); off = abs((P[0] - r['p'][0]) * n3[0] + (P[1] - r['p'][1]) * n3[1])
        along = (P[0] - r['p'][0]) * d3[0] + (P[1] - r['p'][1]) * d3[1]
        if off < r['t'] + 3 and -1 < along < math.dist(r['p'], r['q']) + 1 and (best is None or off < best[0]): best = (off, k3)
    if best is None: raise SystemExit(f'run end joins nothing: {P}')
    newp[(k, s_)] = cross(runs[k], runs[best[1]]); ext[(k, s_)] = 0.0; kinds['T'] += 1
print('joints', kinds)
walls = []
for k, r in enumerate(runs):
    p, q = newp[(k, 'p')], newp[(k, 'q')]
    walls.append({'a': [round(p[0], 4), round(p[1], 4)], 'b': [round(q[0], 4), round(q[1], 4)], 't': round(r['t'], 4), 'ea': round(ext[(k, 'p')], 4), 'eb': round(ext[(k, 'q')], 4)})
# what is inside the wall (dug out): the walls rasterised at 4 px/ft, filled from outside; the inside regions traced as polygons
import cv2
xs = [v for w in walls for v in (w['a'][0], w['b'][0])]; zs = [v for w in walls for v in (w['a'][1], w['b'][1])]
R = 4; x0, z0 = min(xs) - 20, min(zs) - 20; Wd, Hd = int((max(xs) + 20 - x0) * R), int((max(zs) + 20 - z0) * R)
m = np.zeros((Hd, Wd), np.uint8)
for w in walls:
    a = (int(round((w['a'][0] - x0) * R)), int(round((w['a'][1] - z0) * R))); b = (int(round((w['b'][0] - x0) * R)), int(round((w['b'][1] - z0) * R)))
    cv2.line(m, a, b, 255, max(1, int(round(w['t'] * R))))
ff = m.copy(); mask = np.zeros((Hd + 2, Wd + 2), np.uint8); cv2.floodFill(ff, mask, (0, 0), 128)
inside = (ff == 0).astype(np.uint8)
ins_exact = inside.copy()
# for the dig: the inside grown 1/2 ft into the wall (the 2-ft soil grid is dug wherever it reaches the inside: no soil may show
# through the wall's face)
inside = cv2.dilate(inside, np.ones((2 * R + 1, 2 * R + 1), np.uint8))
cs, _ = cv2.findContours(inside, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
I = []
for c in cs:
    if cv2.contourArea(c) < 4 * R * R: continue
    a = cv2.approxPolyDP(c, 0.6 * R, True)[:, 0, :]
    I.append([[round(px / R + x0, 3), round(pz / R + z0, 3)] for px, pz in a])
O = [p for poly in I for p in poly]
# which faces of each run look into a dug-out region (built); the others are against the soil (not built)
for w in walls:
    dx, dz = w['b'][0] - w['a'][0], w['b'][1] - w['a'][1]; L = math.hypot(dx, dz); n = (-dz / L, dx / L)
    mx, mz = (w['a'][0] + w['b'][0]) / 2, (w['a'][1] + w['b'][1]) / 2
    def ins(sg):
        px, pz = mx + sg * n[0] * (w['t'] / 2 + 1.5), mz + sg * n[1] * (w['t'] / 2 + 1.5)
        return bool(ins_exact[int(round((pz - z0) * R)), int(round((px - x0) * R))])
    w['inPos'], w['inNeg'] = ins(1), ins(-1)
print('inside regions', [len(p) for p in I])
Bu = {}
for c in B:
    k = (round((c[0][0] + c[1][0]) / 2), round((c[0][1] + c[1][1]) / 2))
    if k not in Bu or (c[1] - c[0]).prod() > (Bu[k][1] - Bu[k][0]).prod(): Bu[k] = c   # a box column is drawn twice (plate outline, inside): the outline
B = list(Bu.values())
tb = [{'x': round(X((c[0][0] + c[1][0]) / 2), 4), 'z': round(Z((c[0][1] + c[1][1]) / 2), 4), 'sx': round((c[1][0] - c[0][0]) / 12, 4), 'sz': round((c[1][1] - c[0][1]) / 12, 4)} for c in B]
out = {'source': "the user's site plan 242.dxf (Revit, El 242'-0\" Sub-Level No.5 / B6), registered on Tower A's perimeter columns; tools/plans/slurry_wall.py",
       'inside': I,
       'wall': walls, 'towerB_perimeter_columns': tb,
       'towerA_dxf_check': {'span_x_ft': round((ahi[0] - alo[0]) / 12, 4), 'span_z_ft': round((ahi[1] - alo[1]) / 12, 4)},
       'towerB_centre': [round(X((blo[0] + bhi[0]) / 2), 4), round(Z((blo[1] + bhi[1]) / 2), 4)]}
os.makedirs(os.path.join(ROOT, 'data/site'), exist_ok=True)
json.dump(out, open(os.path.join(ROOT, 'data/site/slurry_wall.json'), 'w'), indent=0)
print(len(walls), 'wall edges; thickness', sorted(set(round(w['t'] * 12, 1) for w in walls)), 'in')
print('tower B centre', out['towerB_centre'], len(tb), 'columns', 'A span', out['towerA_dxf_check'])
print('x range', min(p[0] for p in O), max(p[0] for p in O), 'z range', min(p[1] for p in O), max(p[1] for p in O), )
