#!/usr/bin/env python3
"""Tower A's columns below Floor 1, plate by plate -> data/tower_a/columns.json

Sources (the originals govern, RULES 55; the user's Revit B6 plan is the check):
  Drawing Book 1, 1-A2-2 .. 5   exterior column schedules (walls 100 .. 400): every column in two pieces, El 240.67 - 287 - 318,
                                 its type per piece (the user's transcription Drawing_Book_1.xlsx, checked against the sheets)
  Drawing Book 1, 1-A2-18 .. 22 column types: T1 (side plates PL1), T2 (face plates PL2, full width); 8000: T1A / T2A above the
                                 corner splice (1-A2-20, 21)
  Drawing Book 3, 3-A1-2 .. 48  core column schedule, one sheet per column: rows "274 242" (El 241 - 277), "1 274" (277 - 313),
                                 "242 227" (227 - 245, the columns in pits); type, B, D, T1/W1 (PL1), T2/W2 (PL2), T3/W3 (PL3),
                                 lower splice / base detail.  Transcribed here by eye from the scans (refs/v215/a1q*.png).
  Drawing Book 3, 3-AB2-18 (type 567), 3-AB2-20 / 21 (base details 601A / 602A / 603A), 3-AB2-22 (splices 3'-0" over the floor),
                                 3-A2-23 (floor 1 = El 310.00, "274" = El 274.00)
  Drawing Book 6, 6-A6-2 .. 4   interior columns to Floor 1 (500A, 509A, 1000A, 1009A, 1100A .. 1209A): 14WF, two pieces
  AISC Manual 6th ed. (1966) pp. 1-12 .. 1-15: 14WF dimensions (decimal properties table, k from the detailing table)
  TowerA_B6framing.pdf (the user's Revit, B6 plan): every plate of the El 241 - 277 pieces, used to check the transcription and
                                 for the columns' positions and orientation (each must match to 1/64").
usage: b6_columns.py <TowerA_B6framing.pdf> <Drawing_Book_1.xlsx> <out.json>
"""
import sys, json, re, math
import pdfplumber, openpyxl
from fractions import Fraction

pdf_path, db1_path, out_path = sys.argv[1:4]

def fr(v):
    """'4-3/8' -> 4.375, '15/16' -> 0.9375, '5' -> 5"""
    v = str(v).replace('"', '').strip()
    m = re.match(r'^(\d+)-(\d+)/(\d+)$', v)
    if m: return int(m.group(1)) + int(m.group(2)) / int(m.group(3))
    m = re.match(r'^(\d+)/(\d+)$', v)
    if m: return int(m.group(1)) / int(m.group(2))
    return float(v)

# ------------------------------------------------------------------ core: Drawing Book 3, 3-A1 (rows: type, B, D, T1, W1, T2, T3, W3, det)
# per column: '274' = the El 241 (base) - 277 piece, '1' = 277 - 313, '242' = 227 - 245 (pits); W2 = D always
CORE = {
 '501': {'274': ('567', 22, 52, '5', '12', '5', '3-1/4', 39, '601A'), '1': ('567', 22, 52, '5', '12', '5', '3-1/4', 39, '501A')},
 '502': {'274': ('354', 22, 52, '4-3/4', '12-1/2', '4-3/4', None, None, '602A'), '1': ('354', 22, 52, '4-5/8', '13', '4-1/2', None, None, '301L')},
 '503': {'274': ('354', 22, 52, '4-3/8', '13-1/4', '4-3/8', None, None, '602A'), '1': ('354', 22, 52, '4-1/4', '13-3/4', '4-1/8', None, None, '301K')},
 '504': {'274': ('354', 22, 52, '3', '16-1/8', '2-15/16', None, None, '602A'), '1': ('354', 22, 52, '2-7/8', '16-3/8', '2-13/16', None, None, '301H')},
 '505': {'274': ('342', 18, 52, '3-3/8', '11-1/4', '3-3/8', None, None, '602A'), '1': ('342', 18, 52, '3-1/4', '11-1/2', '3-1/4', None, None, '301H')},
 '506': {'274': ('354', 22, 52, '5', '12', '5', None, None, '602A'), '1': ('354', 22, 52, '4-5/8', '12-3/4', '4-5/8', None, None, '301L')},
 '507': {'274': ('354', 22, 52, '4-5/8', '12-3/4', '4-5/8', None, None, '602A'), '1': ('354', 22, 52, '4-1/2', '13-1/4', '4-3/8', None, None, '301K')},
 '508': {'274': ('567', 22, 52, '5', '12', '5', '3-1/8', 39, '601A'), '1': ('567', 22, 52, '5', '12', '5', '3-1/4', 39, '501A')},
 '601': {'274': ('375', 14, 43, '3-5/8', '6-3/4', '3-5/8', None, None, '602A'), '1': ('375', 14, 43, '3-3/8', '7-1/4', '3-3/8', None, None, '301H')},
 '602': {'274': ('327', 16, 36, '3-3/8', '9-1/4', '3-3/8', None, None, '602A'), '1': ('327', 16, 36, '3-1/8', '9-3/4', '3-1/8', None, None, '301H')},
 '603': {'274': ('327', 16, 36, '3-1/8', '9-3/4', '3-1/8', None, None, '602A'), '1': ('327', 16, 36, '3', '10', '3', None, None, '301H')},
 '604': {'274': ('373', 14, 36, '2-3/8', '9-1/4', '2-3/8', None, None, '602A'), '1': ('373', 14, 36, '2-1/4', '9-1/2', '2-1/4', None, None, '301F')},
 '605': {'274': ('373', 14, 36, '2-9/16', '8-7/8', '2-9/16', None, None, '602A'), '1': ('373', 14, 36, '2-7/16', '9-1/8', '2-7/16', None, None, '301G')},
 '606': {'274': ('327', 16, 36, '3-1/8', '9-3/4', '3-1/8', None, None, '602A'), '1': ('327', 16, 36, '3', '10', '3', None, None, '301H')},
 '607': {'274': ('327', 16, 36, '3-1/4', '9-3/4', '3-1/8', None, None, '602A'), '1': ('327', 16, 36, '3-1/8', '10', '3', None, None, '301H')},
 '608': {'274': ('375', 14, 43, '3-1/8', '7-3/4', '3-1/8', None, None, '602A'), '1': ('375', 14, 43, '2-7/8', '8-1/4', '2-7/8', None, None, '301H')},
 '701': {'274': ('381', 15, 37, '4-1/4', '6-1/2', '4-1/4', None, None, '602A'), '1': ('381', 15, 37, '3-7/8', '7-1/4', '3-7/8', None, None, '301J')},
 '702': {'274': ('356', 26, 30, '3-1/2', '19', '3-1/2', None, None, '602A'), '1': ('356', 26, 30, '3-1/4', '19-1/2', '3-1/4', None, None, '301H')},
 '703': {'242': ('382', 16, 34, '2-9/16', '11', '2-1/2', None, None, '603A'), '274': ('382', 16, 34, '2-9/16', '11', '2-1/2', None, None, '301G'),
         '1': ('382', 16, 34, '2-7/16', '11-1/8', '2-7/16', None, None, '301G')},
 '704': {'242': '14WF550', '274': '14WF500', '1': '14WF455'},   # 603A / 101K / 101K
 '705': {'274': ('328', 17, 28, '1-1/4', '14-1/2', '1-1/4', None, None, '602A'), '1': ('328', 17, 28, '1-1/8', '14-3/4', '1-1/8', None, None, '301C')},
 '706': {'274': ('329', 17, 30, '3-1/8', '11', '3', None, None, '602A'), '1': ('329', 17, 30, '2-13/16', '11-3/8', '2-13/16', None, None, '301G')},
 '707': {'274': ('356', 26, 30, '3-1/2', '19-1/4', '3-3/8', None, None, '602A'), '1': ('356', 26, 30, '3-1/8', '19-3/4', '3-1/8', None, None, '301H')},
 '708': {'274': ('381', 15, 37, '4-1/4', '6-3/4', '4-1/8', None, None, '602A'), '1': ('381', 15, 37, '3-7/8', '7-1/4', '3-7/8', None, None, '301J')},
 '801': {'274': ('380', 15, 34, '4-1/2', '6', '4-1/2', None, None, '602A'), '1': ('380', 15, 34, '4-1/8', '6-3/4', '4-1/8', None, None, '301K')},
 '802': {'274': ('356', 26, 30, '3-1/2', '19-1/4', '3-3/8', None, None, '602A'), '1': ('356', 26, 30, '3-1/8', '19-3/4', '3-1/8', None, None, '301H')},
 '803': {'242': ('380', 15, 34, '2-11/16', '9-5/8', '2-11/16', None, None, '603A'), '274': ('380', 15, 34, '2-11/16', '9-5/8', '2-11/16', None, None, '301G'),
         '1': ('380', 15, 34, '2-9/16', '9-7/8', '2-9/16', None, None, '301G')},
 '804': {'274': ('328', 17, 28, '1-15/16', '13-1/4', '1-7/8', None, None, '602A'), '1': ('328', 17, 28, '1-13/16', '13-1/2', '1-3/4', None, None, '301E')},
 '805': {'274': ('330', 17, 34, '2-3/8', '12-1/4', '2-3/8', None, None, '602A'), '1': ('330', 17, 34, '2-3/16', '12-5/8', '2-3/16', None, None, '301F')},
 '806': {'274': ('356', 26, 30, '3-1/4', '19-1/2', '3-1/4', None, None, '602A'), '1': ('356', 26, 30, '3', '20', '3', None, None, '301H')},
 '807': {'274': ('380', 15, 34, '4-1/4', '6-1/2', '4-1/4', None, None, '602A'), '1': ('380', 15, 34, '3-7/8', '7-1/4', '3-7/8', None, None, '301J')},
 '901': {'274': ('375', 14, 43, '2-5/8', '8-3/4', '2-5/8', None, None, '602A'), '1': ('375', 14, 43, '2-7/16', '9-1/8', '2-7/16', None, None, '301G')},
 '902': {'274': ('327', 16, 36, '3-1/8', '9-3/4', '3-1/8', None, None, '602A'), '1': ('327', 16, 36, '2-15/16', '10-1/8', '2-15/16', None, None, '301H')},
 '903': {'274': ('327', 16, 36, '3-1/8', '10', '3', None, None, '602A'), '1': ('327', 16, 36, '2-7/8', '10-1/4', '2-7/8', None, None, '301H')},
 '904': {'274': ('373', 14, 36, '2', '10', '2', None, None, '602A'), '1': ('373', 14, 36, '1-7/8', '10-1/4', '1-7/8', None, None, '301E')},
 '905': {'274': ('371', 14, 22, '3-3/4', '6-3/4', '3-5/8', None, None, '602A'), '1': ('371', 14, 22, '3-3/8', '7-1/2', '3-1/4', None, None, '301H')},
 '906': {'274': ('327', 16, 36, '2-13/16', '10-3/8', '2-13/16', None, None, '602A'), '1': ('327', 16, 36, '2-11/16', '10-3/4', '2-5/8', None, None, '301G')},
 '907': {'274': ('327', 16, 36, '3-1/4', '9-1/2', '3-1/4', None, None, '602A'), '1': ('327', 16, 36, '3-1/8', '10', '3', None, None, '301H')},
 '908': {'274': ('375', 14, 43, '2-5/8', '8-3/4', '2-5/8', None, None, '602A'), '1': ('375', 14, 43, '2-7/16', '9-1/4', '2-3/8', None, None, '301G')},
 '1001': {'274': ('567', 22, 52, '5', '12', '5', '3-1/8', 39, '601A'), '1': ('567', 22, 52, '5', '12', '5', '3-1/4', 39, '501A')},
 '1002': {'274': ('354', 22, 52, '4-3/4', '12-3/4', '4-5/8', None, None, '602A'), '1': ('354', 22, 52, '4-1/2', '13', '4-1/2', None, None, '301K')},
 '1003': {'274': ('463', 22, 52, '5', '12', '5', '15/16', 39, '602A'), '1': ('463', 22, 52, '5', '12', '5', '15/16', 39, '401B')},
 '1004': {'274': ('342', 18, 52, '3-1/4', '11-1/2', '3-1/4', None, None, '602A'), '1': ('342', 18, 52, '3-1/8', '11-3/4', '3-1/8', None, None, '301H')},
 '1005': {'274': ('354', 22, 52, '3', '16', '3', None, None, '602A'), '1': ('354', 22, 52, '2-7/8', '16-1/4', '2-7/8', None, None, '301H')},
 '1006': {'274': ('463', 22, 52, '5', '12-1/2', '4-3/4', '15/16', 39, '602A'), '1': ('463', 22, 52, '5', '12-1/2', '4-3/4', '15/16', 39, '401B')},
 '1007': {'274': ('354', 22, 52, '4-7/8', '12-1/4', '4-7/8', None, None, '602A'), '1': ('354', 22, 52, '4-5/8', '12-3/4', '4-5/8', None, None, '301L')},
 '1008': {'274': ('567', 22, 52, '5', '12', '5', '2-7/8', 39, '601A'), '1': ('567', 22, 52, '5', '12', '5', '3-1/4', 39, '501A')},
}
# ------------------------------------------------------------------ interior columns to Floor 1: Drawing Book 6, 6-A6-2 .. 4 (lower El 241 - 277, upper 277 - 309'-1 1/2": 6-AB2-2.2 / 3.2 draw the column's top level with the beams' (v2.9.1; 310 before, ASSUMED))
INTERIOR = {
 '500': ('14WF87', '14WF43'), '509': ('14WF95', '14WF43'), '1000': ('14WF95', '14WF43'), '1009': ('14WF103', '14WF48'),
 '1100': ('14WF103', '14WF48'), '1101': ('14WF136', '14WF68'), '1102': ('14WF142', '14WF68'), '1103': ('14WF142', '14WF68'),
 '1104': ('14WF142', '14WF68'), '1105': ('14WF142', '14WF68'), '1106': ('14WF142', '14WF68'), '1107': ('14WF142', '14WF68'),
 '1108': ('14WF150', '14WF78'), '1109': ('14WF119', '14WF61'), '1200': ('14WF119', '14WF61'), '1201': ('14WF142', '14WF68'),
 '1202': ('14WF142', '14WF68'), '1203': ('14WF142', '14WF68'), '1204': ('14WF142', '14WF68'), '1205': ('14WF142', '14WF68'),
 '1206': ('14WF142', '14WF68'), '1207': ('14WF142', '14WF68'), '1208': ('14WF119', '14WF61'), '1209': ('14WF136', '14WF61'),
}
# ------------------------------------------------------------------ 14WF (AISC 6th ed. 1-13 / 1-15 decimals; k 1-12 / 1-14), inches
WF = {   # d, bf, tf, tw, k
 '14WF167': (15.12, 15.600, 1.248, .780, 1 + 7 / 8), '14WF158': (15.00, 15.550, 1.188, .730, 1 + 13 / 16), '14WF150': (14.88, 15.515, 1.128, .695, 1.75),
 '14WF142': (14.75, 15.500, 1.063, .680, 1 + 11 / 16), '14WF136': (14.75, 14.740, 1.063, .660, 1 + 11 / 16), '14WF127': (14.62, 14.690, .998, .610, 1.625),
 '14WF119': (14.50, 14.650, .938, .570, 1 + 9 / 16), '14WF111': (14.37, 14.620, .873, .540, 1.5), '14WF103': (14.25, 14.575, .813, .495, 1 + 7 / 16),
 '14WF95': (14.12, 14.545, .748, .465, 1.375), '14WF87': (14.00, 14.500, .688, .420, 1 + 5 / 16), '14WF84': (14.18, 12.023, .778, .451, 1.375),
 '14WF78': (14.06, 12.000, .718, .428, 1 + 5 / 16), '14WF74': (14.19, 10.072, .783, .450, 1.375), '14WF68': (14.06, 10.040, .718, .418, 1 + 5 / 16),
 '14WF61': (13.91, 10.000, .643, .378, 1.25), '14WF53': (13.94, 8.062, .658, .370, 1.25), '14WF48': (13.81, 8.031, .593, .339, 1 + 3 / 16),
 '14WF43': (13.68, 8.000, .528, .308, 1.125),
 # the heavy 14WF (Bethlehem, "by negotiation": not in the 1966 Manual): 500 off the user's Revit B6 plan (19 5/8 x 17); 455, 550 ASSUMED
 # at the producers' published sizes
 '14WF455': (19.02, 16.835, 3.210, 2.015, 3.92), '14WF500': (19.625, 17.0, 3.50, 2.19, 4.19), '14WF550': (20.24, 17.20, 3.82, 2.38, 4.52),
}
WF_SRC = {k: 'AISC Manual 6th ed. (1966) pp. 1-12 .. 1-15' for k in WF}
WF_SRC['14WF500'] = "the user's Revit B6 plan (19 5/8\" x 17\"); tf, tw, k ASSUMED at Bethlehem's published 14WF500"
WF_SRC['14WF455'] = WF_SRC['14WF550'] = "ASSUMED: Bethlehem's published size (heavier than the 1966 Manual lists)"

# ------------------------------------------------------------------ the B6 plan: every plate, grouped by column
pg = pdfplumber.open(pdf_path).pages[0]
X0, Y0 = pg.bbox[0], pg.bbox[1]
items = [('rect', o) for o in pg.rects] + [('curve', o) for o in pg.curves if o['fill'] and o['non_stroking_color'] == (1.0, 1.0, 1.0)]
bb = [(o['x0'], o['top'], o['x1'], o['bottom']) for _, o in items]
par = list(range(len(items)))
def f(i):
    while par[i] != i: par[i] = par[par[i]]; i = par[i]
    return i
for i in range(len(items)):
    for j in range(i + 1, len(items)):
        a, b = bb[i], bb[j]
        if a[0] - 1 <= b[2] and b[0] - 1 <= a[2] and a[1] - 1 <= b[3] and b[1] - 1 <= a[3]: par[f(i)] = f(j)
groups = {}
for i in range(len(items)): groups.setdefault(f(i), []).append(i)
PT = 158.61135 / 32   # pt per inch: the perimeter columns' 2'-8" face plates
cols = []
for g in groups.values():
    x0 = min(bb[i][0] for i in g); x1 = max(bb[i][2] for i in g); y0 = min(bb[i][1] for i in g); y1 = max(bb[i][3] for i in g)
    cols.append({'c': ((x0 + x1) / 2, (y0 + y1) / 2), 'w': (x1 - x0) / PT, 'h': (y1 - y0) / PT, 'parts': [(items[i][0], bb[i]) for i in g]})
# tower centre: the perimeter columns' (the ring of 84 farthest out)
far = sorted(cols, key=lambda c: -max(abs(c['c'][0]), abs(c['c'][1])))
cx = sum(c['c'][0] for c in cols) / len(cols)   # refined below
ring = [c for c in cols if (c['w'] > 18 and c['h'] > 18) and len(c['parts']) == 4 and all(k == 'rect' for k, _ in c['parts'])]
xs = [c['c'][0] for c in cols]; ys = [c['c'][1] for c in cols]
cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
per = [c for c in cols if max(abs(c['c'][0] - cx), abs(c['c'][1] - cy)) / PT / 12 > 100]
assert len(per) == 84, len(per)
cx = sum(c['c'][0] for c in per) / 84; cy = sum(c['c'][1] for c in per) / 84
for c in cols: c['t'] = ((c['c'][0] - cx) / PT / 12, (c['c'][1] - cy) / PT / 12)   # ft, +x east, +z south (the plan's y is down = south)
def at(x, z, tol=0.05):
    c = min(cols, key=lambda c: (c['t'][0] - x) ** 2 + (c['t'][1] - z) ** 2)
    assert math.hypot(c['t'][0] - x, c['t'][1] - z) < tol, (x, z, c['t'])
    return c
def plates(c):   # each plate's x0, z0, x1, z1 in inches from the column's centre
    ox, oz = c['t'][0] * 12, c['t'][1] * 12
    return sorted([((b[0] - cx) / PT - ox, (b[1] - cy) / PT - oz, (b[2] - cx) / PT - ox, (b[3] - cy) / PT - oz) for _, b in c['parts']])

rvt = json.load(open('data/tower_a/b6b5_rvt.json'))
notes = []
# ------------------------------------------------------------------ perimeter (1-A2-2 .. 5 via the user's transcription; checked against the B6 plan)
wb = openpyxl.load_workbook(db1_path, data_only=True)
TYPES = {}
for r in wb['Column Types'].iter_rows(min_row=4, values_only=True):
    if r[0] and re.match(r'^\d{4}$', str(r[0])):
        TYPES[str(r[0])] = {'t1': fr(r[3]), 't2': fr(r[4]), **({'t1a': fr(r[7]), 't2a': fr(r[8])} if r[7] not in (None, '-') else {})}
assert TYPES['2019'] == {'t1': 5, 't2': 3} and TYPES['8003']['t1a'] == 1.75
S_COL = [-96.667] + [-90 + 10 * i for i in range(19)] + [96.667]
NUM = [1, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 45, 48, 51, 54, 57, 59]
WP = {100: lambda s: (s, -103.5838), 200: lambda s: (103.5835, s), 300: lambda s: (-s, 103.5838), 400: lambda s: (-103.5835, -s)}
perimeter = []
for W in (100, 200, 300, 400):
    sched = {}
    for r in wb[f'{W}A Wall - Column Schedule'].iter_rows(min_row=4, values_only=True):
        if r[0] and re.match(r'^\d{3}A$', str(r[0])): sched.setdefault(str(r[0])[:3], []).append((float(r[1]), float(r[2]), str(r[4]), r[5]))
    for s, n in zip(S_COL, NUM):
        cid = str(W + n); x, z = WP[W](s)
        lo = next(p for p in sched[cid] if p[0] == 240.67); up = next(p for p in sched[cid] if p[0] == 287)
        c = at(x, z); pl = plates(c); along_x = W in (100, 300)
        t1, t2 = TYPES[lo[2]]['t1'], TYPES[lo[2]]['t2']
        for p in pl:   # the B6 plan's plates: face plates (the long ones, along the wall) t2, side plates t1
            w_, h_ = p[2] - p[0], p[3] - p[1]
            along, across = (w_, h_) if along_x else (h_, w_)
            assert abs((across if along > 15 else along) - (t2 if along > 15 else t1)) < 1 / 64, (cid, lo, p)
        perimeter.append({'id': cid, 'wall': W, 's': s, 'x': round(x, 4), 'z': round(z, 4),
                          'pieces': [{'el0': 240 + 8 / 12, 'el1': 287, 'type': lo[2], 'fy': lo[3], **TYPES[lo[2]]},
                                     {'el0': 287, 'el1': 318, 'type': up[2], 'fy': up[3], **TYPES[up[2]]}]})
notes.append('perimeter: 84 columns, every plate of the El 240.67 - 287 pieces matches its type on the B6 plan')
# ------------------------------------------------------------------ core
core = []
mism = 0
for cc in rvt['core_columns']:
    cid = cc['id']; d = CORE[cid]; c = at(cc['x'], cc['z'])
    pieces = []
    for key, el0, el1 in (('242', 227, 245), ('274', 241 if '242' not in d else 245, 277), ('1', 277, 313)):
        if key not in d: continue
        v = d[key]
        if isinstance(v, str):
            pieces.append({'el0': el0, 'el1': el1, 'shape': v, 'row': key}); continue
        typ, B, D, T1, W1, T2, T3, W3, det = v
        t1, w1, t2 = fr(T1), fr(W1), fr(T2)
        assert abs(w1 + 2 * t2 - B) < 1e-6, (cid, key, v)   # PL1 fits between the PL2s
        p = {'el0': el0, 'el1': el1, 'type': typ, 'B': B, 'D': D, 'T1': t1, 'W1': w1, 'T2': t2, 'W2': D, 'det': det, 'row': key}
        if T3: p.update({'T3': fr(T3), 'W3': W3, 'n3': 2 if typ == '567' else 1})
        pieces.append(p)
    # check the El 241 - 277 piece against the B6 plan: PL2 the full D along z at +-(B/2 - T2/2); PL1 between, 1 1/2" in from the ends
    lo = next(p for p in pieces if p['row'] == '274')
    pl = plates(c)
    if 'shape' in lo:
        dd = WF[lo['shape']]; assert abs(c['w'] - dd[0]) < 0.05 and abs(c['h'] - dd[1]) < 0.05, (cid, c['w'], c['h'])   # 704: d along x
    else:
        exp = [(-lo['B'] / 2, -lo['D'] / 2, -lo['B'] / 2 + lo['T2'], lo['D'] / 2), (lo['B'] / 2 - lo['T2'], -lo['D'] / 2, lo['B'] / 2, lo['D'] / 2),
               (-lo['W1'] / 2, -lo['D'] / 2 + 1.5, lo['W1'] / 2, -lo['D'] / 2 + 1.5 + lo['T1']), (-lo['W1'] / 2, lo['D'] / 2 - 1.5 - lo['T1'], lo['W1'] / 2, lo['D'] / 2 - 1.5)]
        if lo.get('T3'):
            t3 = lo['T3']; zz = lo['D'] / 2 - 1.5 - lo['T1']
            exp += [(-t3, -zz, 0, zz), (0, -zz, t3, zz)] if lo['n3'] == 2 else [(-t3 / 2, -zz, t3 / 2, zz)]
        for e in exp:
            if not any(all(abs(e[k] - q[k]) < 1 / 64 for k in range(4)) for q in pl): mism += 1; print('MISMATCH', cid, e, pl)
    core.append({'id': cid, 'x': cc['x'], 'z': cc['z'], 'pieces': pieces})
assert mism == 0
notes.append('core: 47 columns; every plate of the El 241 - 277 pieces (3-A1 rows "274 242") matches the B6 plan')
# ------------------------------------------------------------------ interior (Book 6), positions and orientation off the B6 plan
interior = []
for ic in rvt['intermediate_columns']:
    cid = ic['id']; lo, up = INTERIOR[cid]; c = at(ic['x'], ic['z'])
    d, bf = WF[lo][0], WF[lo][1]
    drawn = (round(c['w'], 3), round(c['h'], 3))
    if abs(c['w'] - bf) > 0.07 or abs(c['h'] - d) > 0.07: notes.append(f'interior {cid}: Book 6 gives {lo}, the B6 plan draws {drawn[0]}" x {drawn[1]}" (Book 6 taken)')
    interior.append({'id': cid, 'x': ic['x'], 'z': ic['z'], 'flangesAlong': 'x',
                     'pieces': [{'el0': 241, 'el1': 277, 'shape': lo}, {'el0': 277, 'el1': 309.125, 'shape': up}]})
json.dump({'source': __doc__.split('\n')[0], 'notes': notes, 'frame': rvt['frame'],
           'wf': {k: {'d': v[0], 'bf': v[1], 'tf': v[2], 'tw': v[3], 'k': v[4], 'src': WF_SRC[k]} for k, v in WF.items()},
           'perimeter': perimeter, 'core': core, 'interior': interior}, open(out_path, 'w'), indent=1)
print('\n'.join(notes)); print('wrote', out_path)
