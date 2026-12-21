"""Tower A, B2 framing (SA-6 rev 5, "Framing Plan Sub-Level 1 (Elev. 284')"), v2.6.3: steel in place; v2.6.4 the connections; v2.6.5 the
concrete.  Every member at the position its dimension string gives (RULES 111), its shape, type and supports from Book 5 (b2_book5.py).
Readings: docs/readings/b2_framing.md.  The engine (how a line and its ends become a placed member) is b3_framing.py's.

Sources: SA-6 rev 5 (scan, 199 dpi, registered on 118 columns, quadratic, rms 0.26 ft; read in rectified crops at 24 - 60 px a foot); SCA-8
rev 2 (2602 at 1001: the user, v2.6.0); Book 5 5-AB1 (pages in b2_book5.py), 5-AB2-40 (type 469); Book 6 325A, 326A, 323A, 312A, 283L, 283P
(where the pit beams stop), 265A, 350C, 370D, 235, 220, 310D, 435A; Book 20 20-A-1 / 20-A-2 (SCA-7: "For slab channels see 20-A-1", "For
steel beams see 20-A-2").

usage: python3 tools/plans/b2_framing.py      writes data/tower_a/b2_framing.json"""
import sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REF = 284.0
IN = 1 / 12
TYP = REF - 4 * IN                     # note 1
PIT = REF - 2 - 8 * IN                 # "(-2'-8)": the elevator pits' 30WF108s
PIT2 = REF - 3 - 4 * IN                # "(-3'-4)": the 12WF27s across the pits' ends
REF_E = 103.583
def E(ft, inch=0.0): return round(REF_E - (ft + inch / 12), 4)      # an east-west string (measured west of the east line) -> x
def S(ft, inch=0.0): return round(REF_E - (ft + inch / 12), 4)      # a north-south string (measured north of the south line) -> z

# ---------------------------------------------------------------- shapes (inches: d, bf, tf, tw), the 1966 Manual (= src/gen/steel.ts SHAPES)
SH = {
    '8B13': (8.0, 4.0, 0.254, 0.23), '8B15': (8.12, 4.015, 0.314, 0.245), '8WF20': (8.14, 5.268, 0.378, 0.248), '8I23.0': (8.0, 4.171, 0.426, 0.441),
    '10WF21': (9.9, 5.75, 0.34, 0.24), '10WF25': (10.08, 5.76, 0.43, 0.252), '10WF45': (10.12, 8.022, 0.618, 0.35),
    '12B19': (12.16, 4.0, 0.35, 0.235), '12B22': (12.31, 4.03, 0.425, 0.26),
    '12WF27': (11.96, 6.5, 0.4, 0.24), '12WF31': (12.09, 6.525, 0.465, 0.265), '12WF36': (12.24, 6.56, 0.54, 0.305),
    '12WF40': (11.94, 8.0, 0.516, 0.294), '12WF45': (12.06, 8.042, 0.576, 0.336), '12WF50': (12.19, 8.077, 0.641, 0.371),
    '12WF53': (12.06, 9.995, 0.576, 0.345), '12WF58': (12.19, 10.014, 0.641, 0.359), '12WF65': (12.12, 12.0, 0.606, 0.39),
    '12WF72': (12.25, 12.04, 0.671, 0.43), '12WF79': (12.38, 12.08, 0.736, 0.47), '12WF85': (12.5, 12.105, 0.796, 0.495),
    '12WF92': (12.62, 12.155, 0.856, 0.545), '12WF99': (12.75, 12.192, 0.921, 0.582), '12WF106': (12.88, 12.22, 0.986, 0.61),
    '16B31': (15.84, 5.525, 0.44, 0.275), '16WF40': (16.0, 7.0, 0.503, 0.307), '16WF45': (16.12, 7.04, 0.563, 0.346),
    '18WF45': (17.86, 7.477, 0.499, 0.335), '18WF50': (18.0, 7.5, 0.57, 0.358), '18WF60': (18.24, 7.558, 0.695, 0.416),
    '12WF120': (13.12, 12.32, 1.106, 0.71), '16B26': (15.65, 5.5, 0.345, 0.25), '14B22': (13.72, 5.0, 0.335, 0.23), '30WF108': (29.82, 10.484, 0.76, 0.548),
    # type 200, 16 x 4 (Book 5 2630 / 2631: PL1 2 1/2 x 3/4, PL2 16 x 3/4)
    'BX16x4': (16.0, 4.0, 0.75, 0.75),
    # Book 5 type 300 (5-AB2-6, welded built-up I): 2731 "18X4 BU" PL1 4 x 1 1/4 flanges, PL2 15 1/2 x 3/8 web; 2667 "16X6-1/2BU" PL1 6 1/2 x 1 1/8, PL2 13 3/4 x 3/8
    'BU18x4b': (18.0, 4.0, 1.25, 0.375), 'BU16x6.5': (16.0, 6.5, 1.125, 0.375),
    # channels (the Manual's tables: d, bf, tf, tw): 9[13.4; the 8 x 1 7/8 [8.5 (20-A-1's "8[8.5", the only 8" shape of 8.5 lb with a channel's symbol)
    '9CH13.4': (9.0, 2.43, 0.413, 0.23), '8CH8.5': (8.0, 1.875, 0.311, 0.18),
    # type 200 box (5-AB2-2): 16 x 5 1/2: PL2 16 x 3/4 sides, PL1 4 x 3/8 top and bottom between them (d, bf = the outside width, tf, tw = PL2)
    'BX16x5.5': (16.0, 5.5, 0.375, 0.75),
}
def sh(s): d, bf, tf, tw = SH[s]; return dict(d=d * IN, bf=bf * IN, tf=tf * IN, tw=tw * IN)

# ---------------------------------------------------------------- Book 5 rows (read on the page images: tools/plans/b2_book5.py)
from b2_book5 import R as B5

# ---------------------------------------------------------------- columns
RVT = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'b6b5_rvt.json')))
COLS = [dict(id=c['id'], x=c['x'], z=c['z'], sx=c['sx'], sz=c['sz']) for c in RVT['perimeter_columns'] + RVT['core_columns'] + RVT['intermediate_columns']]
CB = {c['id']: c for c in COLS}
def box(c): return (c['x'] - c['sx'] / 2, c['z'] - c['sz'] / 2, c['x'] + c['sx'] / 2, c['z'] + c['sz'] / 2)
COLJ = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'columns.json')))
CORE_P = {c['id']: c for c in COLJ['core']}; INT_P = {c['id']: c for c in COLJ['interior']}; WF = COLJ['wf']
def piece(c, el): return next(p for p in c['pieces'] if p['el0'] - 1e-6 <= el <= p['el1'] + 1e-6)
def col_face(cid, ax, sgn, lat, half, el):
    """the face coordinate (along ax) a beam end of half-flange `half` at lateral `lat` meets coming along +-ax (sgn: +1 travelling +ax);
    as tools/plans/b4_framing.py: a core box's PL2 / PL1 (1 1/2" in from the ends), a rolled column's flange or web"""
    c = CB[cid]; ctr = (c['x'], c['z'])
    if cid in CORE_P and 'B' in piece(CORE_P[cid], el):
        p = piece(CORE_P[cid], el); B, D, T2 = p['B'] * IN, p['D'] * IN, p['T2'] * IN
        if ax == 0: return ctr[0] - sgn * B / 2
        inside = abs(lat - ctr[0]) + half <= B / 2 - T2 + 1e-6
        return ctr[1] - sgn * (D / 2 - (1.5 * IN if inside else 0))
    rolled = None
    if cid in CORE_P: rolled = (WF[piece(CORE_P[cid], el)['shape']], 0)
    elif cid in INT_P: rolled = (WF[piece(INT_P[cid], el)['shape']], 1 if INT_P[cid]['flangesAlong'] == 'x' else 0)
    if rolled:
        w, dax = rolled; d, bf, tf, tw = w['d'] * IN, w['bf'] * IN, w['tf'] * IN, w['tw'] * IN
        if ax == dax: return ctr[ax] - sgn * d / 2
        if abs(lat - ctr[1 - ax]) + half <= d / 2 - tf + 1e-6: return ctr[ax] - sgn * tw / 2
        return ctr[ax] - sgn * bf / 2
    r = box(c); return r[ax] if sgn > 0 else r[2 + ax]

def col_span(cid, ax, sgn, lat, half, el):
    """the lateral extent a seat or angle welded to the face may take (as tools/plans/b4_framing.py)"""
    WIDE = (-1e9, 1e9)
    c = CB[cid]; ctr = (c['x'], c['z'])
    if cid in CORE_P and 'B' in piece(CORE_P[cid], el):
        p = piece(CORE_P[cid], el); B, T2 = p['B'] * IN, p['T2'] * IN
        if ax == 0: return WIDE
        inside = abs(lat - ctr[0]) + half <= B / 2 - T2 + 1e-6
        return (ctr[0] - (B / 2 - T2), ctr[0] + (B / 2 - T2)) if inside else WIDE
    rolled = None
    if cid in CORE_P: rolled = (WF[piece(CORE_P[cid], el)['shape']], 0)
    elif cid in INT_P: rolled = (WF[piece(INT_P[cid], el)['shape']], 1 if INT_P[cid]['flangesAlong'] == 'x' else 0)
    if rolled:
        w, dax = rolled; d, tf, k = w['d'] * IN, w['tf'] * IN, w['k'] * IN
        o = ctr[1 - ax]
        if ax == dax: return WIDE
        if abs(lat - o) + half <= d / 2 - tf + 1e-6: return (o - (d / 2 - k), o + (d / 2 - k))
        return WIDE
    return WIDE

# ---------------------------------------------------------------- the members, read off SA-6 (docs/readings/b2_framing.md)
# Each: (number, end a, end b, line, how it was placed, options).  Ends: ('c', column) its face; ('b', column) its centre line (beside it);
# ('xo', column) its far outer face (beside it); ('g', number / tag[, which]) that member's web; ('x', v[, what]) a splice or a free end as
# drawn; ('pass', column) 325A: run 10" along the column's side, the near half of the flanges cut; ('under', tag) 312A: under the girder to its far
# flange edge, hung from it; ('side', number) 265A: 1/2" beside a box beam.
M = []
def m(no, a, b, at, src, top=TYP, **k): M.append(dict(no=no, a=a, b=b, at=at, src=src, top=top, **k))
def C(cid, how='c'): return (how, cid)
def G(no, n=None): return ('g', no, n)
def X(v, what='a splice'): return ('x', v, what)

ICOL_N = {-90: '1100', -70: '1101', -50: '1102', -30: '1103', -10: '1104', 10: '1105', 30: '1106', 50: '1107', 70: '1108', 90: '1109'}
ICOL_S = {-90: '1200', -70: '1201', -50: '1202', -30: '1203', -10: '1204', 10: '1205', 30: '1206', 50: '1207', 70: '1208', 80: '1209'}
# --- north band: the wall to the 1100 row -----------------------------------------------------------------------------------------------
NJ = {-90: (5658, '103'), -80: (5659, '106'), -70: (5658, '109'), -60: (5934, '112'), -50: (5658, '115'), -40: (5659, '118'), -30: (5658, '121'), -20: (5934, '124'),
      -10: (5660, '127'), 0: (5935, '130'), 10: (5660, '133'), 20: (5934, '136'), 30: (5658, '139'), 40: (5659, '142'), 50: (5658, '145'), 60: (5714, '148'),
      70: (5388, '151'), 80: (5713, '154'), 90: (5388, '157')}
for x, (no, wc) in NJ.items():
    at, how = float(x), f'on column {wc}\'s line (its string)'
    if x == 80: at, how = E(24, 3), '"24\'-3"" (the NE stair\'s west side)'
    if x == 90: at, how = E(13, 5), '"13\'-5"" (2" east of 157\'s centre line)'
    m(no, C(wc), C(ICOL_N[x]) if x in ICOL_N else G('N1100', at), at, how)
for c0, c1, no in [(ICOL_N[x], ICOL_N[x + 20], 5668 if x == -10 else 5375 if x >= 50 else 5669) for x in range(-90, 90, 20)]: m(no, C(c0), C(c1), S(176, 2), '"176\'-2"" (the 1100 row)', tag='N1100')
NB = lambda x: G(NJ[x][0], E(24, 3) if x == 80 else E(13, 5) if x == 90 else x)
for x0, x1, z, txt in [(-40, -30, S(202, 11), '202\'-11"'), (-30, -20, S(202, 11), '202\'-11"'), (-20, -10, S(200, 9), '200\'-9"'), (-10, 0, S(202, 3), '202\'-3"'),
                       (-80, -70, S(197, 5), '197\'-5"'), (-90, -80, -80.0, 'with 5639 on 454\'s line')]: m(5332, NB(x0), NB(x1), z, f'"{txt}"' if txt[0].isdigit() else txt)
for x0, x1, z, txt in [(50, 60, S(199, 2), '199\'-2"'), (50, 60, S(192, 11), '192\'-11"'), (80, 90, S(197, 4), '197\'-4"')]:
    m(None, NB(x0), NB(x1), z, f'"{txt}", 8B15, no number: "17.4K Std. conn. ea. end"', shape='8B15', plan=('17.4K', '17.4K'))
m(5636, C('101'), G(5637, 'N'), E(200, 3), '"200\'-3"" (101\'s line)'); m(5637, C('459'), NB(-90), -96.667, '459\'s line ("200\'-3"")')
m(5636, C('159'), G(5641), E(6, 11), '"6\'-11"" (159\'s line)'); m(5641, NB(90), C('201'), S(200, 3), '"200\'-3"" (201\'s line)')
# --- west and east of the north middle --------------------------------------------------------------------------------------------------------
for z, no, wc in [(-90, 5639, '457'), (-80, 5639, '454')]: m(no, C(wc), NB(-90), float(z), f'column {wc}\'s line')
for z, no, wc in [(-70, 5639, '451'), (-60, 5638, '448'), (-50, 5639, '445')]: m(no, C(wc), G(5661), float(z), f'column {wc}\'s line')
m(5640, C('442'), C('500'), -40.0, '442 / 500\'s line')
for z, no, wc in [(-90, 5642, '203'), (-80, 5642, '206')]: m(no, NB(90), C(wc), float(z), f'column {wc}\'s line')
for z, no, wc in [(-70, 5643, '209'), (-60, 5653, '212'), (-50, 5643, '215')]: m(no, G(5948), C(wc), float(z), f'column {wc}\'s line')
m(5644, C('509'), C('218'), -40.0, '509 / 218\'s line')
m(5332, G(5642, -80), G(5643, -70), E(6, 1), '"6\'-1""'); m(5332, G(5643, -70), G(5653), E(6, 1), '"6\'-1""')
m(5332, G(5644), G(5671, -30), E(3, 11), '"3\'-11""'); m(5332, G(5671, -30), G(5670, -20), E(33, 1), '"33\'-1""')
# --- north middle: the 1100 row to the core's outer line / 5666 / 5667 ------------------------------------------------------------------------
m(5661, C('1100'), C('500'), -90.0, '1100 / 500\'s line'); m(5662, G('N1100', -80), G(5666), -80.0, '106\'s line'); m(5663, C('1101'), G(5666), -70.0, '1101\'s line')
for x in range(-60, 70, 10):
    no = {-10: 5936, 0: 5937, 10: 5936}.get(x, 5664 if x % 20 == 0 else 5665)
    m(no, C(ICOL_N[x]) if x in ICOL_N else G('N1100', x), G('O50'), float(x), 'its wall column\'s line')
m(5663, C('1108'), G(5667), 70.0, '1108\'s line'); m(5662, G('N1100', 80), G(5667), 80.0, '154\'s line'); m(5948, C('1109'), C('509'), 90.0, '1109 / 509\'s line')
m(5666, C('500'), G('WL'), -40.0, '500\'s row ("143\'-7"")'); m(5667, G('EL'), C('509'), -40.0, '509\'s row')
# --- the west and east bands --------------------------------------------------------------------------------------------------------------------
for z, no, wc in [(-30, 5938, '439'), (-20, 5939, '436'), (-10, 5938, '433'), (0, 5938, '430'), (10, 5938, '427'), (20, 5939, '424'), (30, 5938, '421')]: m(no, C(wc), G('WL'), float(z), f'column {wc}\'s line')
for z, no, wc in [(-30, 5671, '221'), (-20, 5670, '224'), (-10, 5671, '227'), (0, 5671, '230'), (10, 5671, '233'), (20, 5670, '236'), (30, 5671, '239')]: m(no, G('EL'), C(wc), float(z), f'column {wc}\'s line')
m(5332, G(5938, -30), G(5939, -20), E(203, 9), '"203\'-9""'); m(5332, G(5939, 20), G(5938, 30), E(203, 7), '"203\'-7""')
m(5332, G(5671, 30), G(5344), E(32, 1), '"32\'-1""')
# --- south middle ---------------------------------------------------------------------------------------------------------------------------------
m(5640, C('418'), C('1000'), 40.0, '418 / 1000\'s line'); m(5655, C('1000'), G('WL'), 40.0, '1000\'s row'); m(5344, G('EL'), C('1009'), 40.0, '1009\'s row'); m(5940, C('1009'), C('242'), 40.0, '1009 / 242\'s line')
m(5648, C('1200'), C('1000'), -90.0, '1000 / 1200\'s line'); m(5649, G('S1200', -80), G(5655), -80.0, '354\'s line'); m(5650, C('1201'), G(5655), -70.0, '1201\'s line')
for x in range(-60, 70, 10): m(5651 if x % 20 == 0 else 5652, C(ICOL_S[x]) if x in ICOL_S else G('S1200', x), G('O100'), float(x), 'its wall column\'s line')
m(5650, C('1208'), G(5344), 70.0, '1208\'s line'); m(5946, C('1209'), C('1009'), 80.0, '1009 / 1209\'s line')
for c0, c1, no in [(ICOL_S[x], ICOL_S[x + 20], 5654) for x in range(-90, 70, 20)] + [('1208', '1209', 5947)]: m(no, C(c0), C(c1), S(31, 0), '"31\'-0"" (the 1200 row)', tag='S1200')
for z, no, wc in [(50, 5639, '415'), (60, 5638, '412'), (70, 5639, '409')]: m(no, C(wc), G(5648), float(z), f'column {wc}\'s line')
for z, no, wc in [(50, 5941, '245'), (60, 5942, '248'), (70, 5941, '251')]: m(no, G(5946), C(wc), float(z), f'column {wc}\'s line')
# --- south band -------------------------------------------------------------------------------------------------------------------------------------
SJ = {-90: (5647, '357'), -80: (5646, '354'), -70: (5647, '351'), -60: (5645, '348'), -50: (5647, '345'), -40: (5646, '342'), -30: (5647, '339'), -20: (5645, '336'), -10: (5647, '333'),
      0: (5646, '330'), 10: (5647, '327'), 20: (5645, '324'), 30: (5647, '321'), 40: (5646, '318'), 50: (5647, '315'), 60: (5645, '312'), 70: (5647, '309'), 80: (5945, '306')}
for x, (no, wc) in SJ.items():
    m(no, C(wc), C(ICOL_S[x]) if x in ICOL_S else G('S1200', x), float(x), f'column {wc}\'s line' + (' (SA-6 writes "5645", whose north end is a standard connection on a beam (54.1K); it lands on column 1205 as its '
      'neighbours 5647 (101B) do on theirs: the same 12WF58, built as 5647)' if x == 10 else ''))
SB = lambda x: G(SJ[x][0], x)
for z, no, wc in [(80, 5639, '406'), (90, 5639, '403'), (96.667, 5637, '401')]: m(no, C(wc), SB(-90), z, f'column {wc}\'s line')
m(5635, C('359'), G(5637, 'S'), E(200, 3), '"200\'-3"" (359\'s line)')
for x in (-90, -80): m(5332, SB(x), SB(x + 10), S(23, 7), '"23\'-7""')
for x in (10, 20): m(5332, SB(x), SB(x + 10), S(4, 7), '"4\'-7""')
for z, no, wc in [(80, 5941, '254'), (90, 5941, '257'), (96.667, 5943, '259')]: m(no, SB(80), C(wc), z, f'column {wc}\'s line')
m(5332, G(5941, 80), G(5941, 90), E(8, 7), '"8\'-7""')
m(5944, C('303'), G(5943), 90.0, '303\'s line ("13\'-7"")'); m(5635, C('301'), G(5943), E(6, 11), '"6\'-11"" (301\'s line)')

# --- the core ----------------------------------------------------------------------------------------------------------------------------------------
cx = lambda c: CB[c]['x']
cz = lambda c: CB[c]['z']
# the outer lines ("146'-10"", "60'-4""): spliced 3'-0" from 502 / 503, 506 / 507 (445A)
for row, z, txt in (('50', S(146, 10), '146\'-10"'), ('100', S(60, 4), '60\'-4"')):
    c = lambda k: row + str(k)
    sp = [cx(c(2)) + 3, cx(c(3)) - 3, cx(c(6)) + 3, cx(c(7)) - 3]
    t = f'the core\'s outer line "{txt}"'; T = lambda k: f'O{row}{k}'
    m(2675, ('xo', c(1)), X(sp[0], 'splice 445A with 2676, 3\'-0" east of 502\'s row'), z, t, tag=T(1)); m(2676, X(sp[0], 'splice 445A with 2675'), X(sp[1], 'splice 445A with 2677'), z, t, tag=T(2))
    m(2677, X(sp[1], 'splice 445A with 2676'), ('b', c(4)), z, t, tag=T(3)); m(4909, ('b', c(4)), ('b', c(5)), z, t, tag=T(4)); m(2678, ('b', c(5)), X(sp[2], 'splice 445A with 2679'), z, t, tag=T(5))
    m(2679, X(sp[2], 'splice 445A with 2678'), X(sp[3], 'splice 445A with 2680'), z, t, tag=T(6)); m(2680, X(sp[3], 'splice 445A with 2679'), ('xo', c(8)), z, t, tag=T(7))
# the west and east lines ("170'-9 1/2"", "36'-4 1/2""), 1'-5 1/2" outside the columns' centres: spliced 3'-9 1/2" from 601 / 901, 3'-0" from 701 / 801
d1, d2 = 3 + 9.5 * IN, 3.0
zs = [cz('601') + d1, cz('701') - d2, cz('801') + d2, cz('901') - d1]
for x, txt, cn, cs, nos, tag in ((E(170, 9.5), '170\'-9 1/2"', '501', '1001', (2605, 2604, 2606, 2638, 2637), 'WL'), (E(36, 4.5), '36\'-4 1/2"', '508', '1008', (2608, 2607, 2606, 2638, 2635), 'EL')):
    t = f'"{txt}", beside the columns'
    ends = [('xo', cn)] + [X(v, 'splice 445A') for v in zs] + [('xo', cs)]
    for k, no in enumerate(nos): m(no, ends[k], ends[k + 1], x, t + (f'; its splices {["3\'-9 1/2 in. from 601 / 608", "3\'-0 in. from 701 / 708", "3\'-0 in. from 801 / 807", "3\'-9 1/2 in. from 901 / 908"][min(k, 3)]}'), tag=tag)
# the elevator pits (nine): 30WF108 at (-2'-8"), 12WF27 at (-3'-4") across their outer ends
PN, PS = S(134, 5.5), S(72, 8.5)
ZN2, ZS2 = S(141, 7.75), S(65, 6.25)
P = lambda no, a, b, at, t, **k: m(no, a, b, at, t, top=PIT, **k)
P(3928, C('501'), C('601'), E(169, 1.5), '"169\'-1 1/2"" (-2\'-8)', tag='n1'); P(3928, C('508'), C('608'), E(38, 0.5), '"38\'-0 1/2"" (-2\'-8)', tag='n8')
P(3930, ('pass', '502'), C('602'), E(150, 4.5), '"150\'-4 1/2"" (-2\'-8)', tag='n2W'); P(3932, ('pass', '502'), ('under', 'R6a'), E(148, 1.5), '"148\'-1 1/2"" (-2\'-8)', tag='n2E')
P(3930, ('pass', '503'), C('603'), E(129, 4.5), '"129\'-4 1/2"" (-2\'-8)', tag='n3'); P(3940, C('505'), C('605'), E(99, 0.5), '"99\'-0 1/2"" (-2\'-8), type 469', tag='n5')
P(3932, ('pass', '506'), ('under', 'R6d'), E(80, 0.5), '"80\'-0 1/2"" (-2\'-8)', tag='n6W'); P(3930, ('pass', '506'), C('606'), E(77, 9.5), '"77\'-9 1/2"" (-2\'-8)', tag='n6E')
P(3932, ('pass', '507'), ('under', 'R6f'), E(59, 0.5), '"59\'-0 1/2"" (-2\'-8)', tag='n7W'); P(3930, ('pass', '507'), C('607'), E(56, 9.5), '"56\'-9 1/2"" (-2\'-8)', tag='n7E')
P(3918, C('901'), C('1001'), E(169, 1.5), '"169\'-1 1/2"" (-2\'-8)', tag='s1'); P(3918, C('908'), C('1008'), E(38, 0.5), '"38\'-0 1/2"" (-2\'-8)', tag='s8')
P(3917, C('902'), ('pass', '1002'), E(150, 4.5), '"150\'-4 1/2"" (-2\'-8)', tag='s2W'); P(3919, ('under', 'R9a'), ('pass', '1002'), E(148, 1.5), '"148\'-1 1/2"" (-2\'-8)', tag='s2E')
P(3919, ('under', 'R9c'), ('pass', '1003'), E(129, 4.5), '"129\'-4 1/2"" (-2\'-8)', tag='s3'); P(3919, ('under', 'R9d'), ('pass', '1006'), E(77, 9.5), '"77\'-9 1/2"" (-2\'-8)', tag='s6')
P(3917, C('907'), ('pass', '1007'), E(59, 0.5), '"59\'-0 1/2"" (-2\'-8)', tag='s7W'); P(3919, ('under', 'R9f'), ('pass', '1007'), E(56, 9.5), '"56\'-9 1/2"" (-2\'-8)', tag='s7E')
for a, b, no2 in [('n1', 'n2W', 4877), ('n2E', 'n3', 4878), ('n5', 'n6W', 4879), ('n6E', 'n7W', 4880), ('n7E', 'n8', 4881)]:
    P(3916, G(a), G(b), PN, '"134\'-5 1/2"" (-2\'-8)'); m(no2, G(a), G(b), ZN2, '"141\'-7 3/4"" (-3\'-4)', top=PIT2)
for a, b, no2 in [('s1', 's2W', 4882), ('s2E', 's3', 4883), ('s6', 's7W', 4885), ('s7E', 's8', 4886)]:
    P(597, G(a), G(b), PS, '"72\'-8 1/2"" (-2\'-8)'); m(no2, G(a), G(b), ZS2, '"65\'-6 1/4"" (-3\'-4)', top=PIT2)
# the inner lines at 503 - 506 and 1003 - 1006
ZN, ZS = S(141, 8.25), S(65, 5.75)
m(2681, ('side', 2627), ('xo', '504'), ZN, '"141\'-8 1/4"", past 504\'s face (220E)'); m(3986, G(2628, 'W'), G(2628, 'E'), ZN, '2681\'s line ("141\'-8 1/4"")')
m(4893, ('side', 2652), ('xo', '1004'), ZS, '"65\'-5 3/4"", past 1004\'s face (220E)'); m(4908, G(2952), G(2650), ZS, '4893\'s line ("65\'-5 3/4"")'); m(4884, ('xo', '1005'), ('side', 2682), ZS, '"65\'-5 3/4"", past 1005\'s face (220E)')
# between the 500 and the 600 rows
XW, XE = E(106, 9.5), E(100, 4.5)
m(2627, C('503'), C('603'), E(128, 3), '"128\'-3"" (503\'s centre line)', shape='BX16x5.5'); m(91, G(2681), G('R6'), E(117, 9), '"117\'-9""', shape='BX16x5.5', bplate=PN)
for x, t, c5, c6, tg in ((XW, '"106\'-9 1/2""', '504', '604', 'W'), (XE, '"100\'-4 1/2""', '505', '605', 'E')): m(2628, ('xo', c5), ('b', c6), x, f'{t}, beside {c5} / {c6}; butts on the north-south beam past it at {c6}\'s centre line (350C)')
# the 600 line ("127'-2""), beside the columns' south faces, and the 900 line ("80'-0"")
Z6, Z9 = S(127, 2), S(80, 0)
p6 = [cx('602') + 3, cx('603') - 3, cx('606') + 3, cx('607') - 3]; p9 = [cx('902') + 3, cx('903') - 3, cx('906') + 3, cx('907') - 3]
SPL = lambda v, n: X(v, f'splice 401B with {n}, 3\'-0" from the column')
m(4887, ('xo', '601'), SPL(p6[0], 4888), Z6, '"127\'-2""', tag='R6a'); m(4888, SPL(p6[0], 4887), SPL(p6[1], 4889), Z6, '"127\'-2""', tag='R6b'); m(4889, SPL(p6[1], 4888), ('xo', '604'), Z6, '"127\'-2""', tag='R6c')
m(4890, ('xo', '605'), SPL(p6[2], 4891), Z6, '"127\'-2""', tag='R6d'); m(4891, SPL(p6[2], 4890), SPL(p6[3], 4892), Z6, '"127\'-2""', tag='R6e'); m(4892, SPL(p6[3], 4891), ('xo', '608'), Z6, '"127\'-2""', tag='R6f')
m(4906, G(2647), G(2648), Z6, 'on the "127\'-2"" line')
e9W, e9E = XW + 8 * IN, XE - 8 * IN
m(2669, ('xo', '901'), SPL(p9[0], 2670), Z9, '"80\'-0""', tag='R9a'); m(2670, SPL(p9[0], 2669), SPL(p9[1], 2671), Z9, '"80\'-0""', tag='R9b')
m(2671, SPL(p9[1], 2670), X(e9W, 'splice 435A with 4907, 8" past 2952\'s line (as 436A on B3: ASSUMED)'), Z9, '"80\'-0""', tag='R9c')
m(4907, X(e9W, 'splice 435A with 2671'), X(e9E, 'splice 435A with 2672'), Z9, 'on the "80\'-0"" line', tag='R9x')
m(2672, X(e9E, 'splice 435A with 4907, 8" past 2650\'s line (ASSUMED)'), SPL(p9[2], 2673), Z9, '"80\'-0""', tag='R9d'); m(2673, SPL(p9[2], 2672), SPL(p9[3], 2674), Z9, '"80\'-0""', tag='R9e'); m(2674, SPL(p9[3], 2673), ('xo', '908'), Z9, '"80\'-0""', tag='R9f')
# 600 - 700
m(4897, G('R6'), G(2623), E(162, 4), '"162\'-4""', tag='a1'); m(4897, G('R6'), G(2623), E(153, 4), '"153\'-4""', tag='a2'); m(2969, G('a1'), G('a2'), S(123, 5.5), '"123\'-5 1/2""')
m(4896, G('R6'), C('702'), E(143, 11), '"143\'-11"" (702\'s centre line)'); m(4897, G('R6'), G(2624), E(134, 11), '"134\'-11""'); m(4897, G('R6'), G(2624), E(126, 1), '"126\'-1""')
m(2612, G('R6'), C('703'), E(117, 0), '"117\'-0"" (to 703, 6 1/2" east of its centre line)')
m(2647, ('b', '604'), G(2710), XW, '"106\'-9 1/2"" (SA-6 reads 2547, a 12B22: 2647 is the 12WF27 it draws)'); m(2648, ('b', '605'), G(2710), XE, '"100\'-4 1/2""')
m(2646, G(2612), G(2647), S(116, 6), '"116\'-6""'); m(3121, G(2648), G(4894), S(116, 1.5), '"116\'-1 1/2"" (9[13.4)', shape='9CH13.4', back=-1)
m(4894, G('R6'), C('706'), E(89, 6.5), '"89\'-6 1/2""'); m(4897, G('R6'), G(2625), E(81, 8), '"81\'-8""', tag='a5'); m(2969, G(4894), G('a5'), S(121, 0.5), '"121\'-0 1/2""')
m(4897, G('R6'), G(2625), E(72, 11), '"72\'-11""'); m(4896, G('R6'), C('707'), E(63, 3), '"63\'-3"" (707\'s centre line)'); m(4897, G('R6'), G(2626), E(54, 4), '"54\'-4""'); m(4897, G('R6'), G(2626), E(45, 4), '"45\'-4""')
# the 700 line
m(2623, C('701'), C('702'), S(108, 8), '"108\'-8"" (702\'s centre line)'); m(2624, C('702'), C('703'), (S(108, 8), S(108, 6)), '"108\'-8"" at 702, "108\'-6"" at 703 (two strings)')
m(3120, C('703'), C('704'), S(107, 3), '"107\'-3"" (-7)', top=REF - 7 * IN); m(2710, C('704'), C('705'), S(107, 3), '"107\'-3"" (704 / 705\'s row)')
m(2645, C('705'), C('706'), S(108, 4), '"108\'-4""'); m(2625, C('706'), C('707'), S(108, 8), '"108\'-8""'); m(2626, C('707'), C('708'), S(108, 8), '"108\'-8""')
# 700 - 800
for x, t, g in [(E(162, 4), '"162\'-4""', 2623), (E(151, 9), '"151\'-9""', 2623), (E(136, 1), '"136\'-1""', 2624), (E(124, 11), '"124\'-11""', 2624),
                (E(81, 8), 'no string: on the 4897 north of it, "81\'-8"", as drawn (ASSUMED)', 2625), (E(71, 1), '"71\'-1""', 2625), (E(55, 5), '"55\'-5""', 2626), (E(44, 10), '"44\'-10""', 2626)]: m(2629, G(g), G('R8'), x, t)
m(2630, C('702'), C('802'), E(143, 11), '702 / 802\'s centre line ("143\'-11"")', shape='BX16x4'); m(2630, C('707'), C('806'), E(63, 3), '707 / 806\'s centre line ("63\'-3"")', shape='BX16x4')
m(2631, C('703'), C('803'), E(117, 1), '"117\'-1""', shape='BX16x4'); m(2632, G(2710), G('R8c'), XW, 'on 2647\'s line "106\'-9 1/2"", as drawn')
m(2633, C('705'), C('804'), E(99, 2), '"99\'-2"" (705 / 804\'s centre line)'); m(2634, C('706'), C('805'), E(89, 7), '"89\'-7""'); m(2701, G(2633), G(2634), S(101, 7.5), '"101\'-7 1/2""')
# the 800 line ("95'-11 1/2""), between the north-south beams south of the 800 columns
Z8 = S(95, 11.5)
m(2639, ('xo', '801'), G(4899), Z8, '"95\'-11 1/2""', tag='R8a'); m(2640, G(4899), G(4900), Z8, '"95\'-11 1/2""', tag='R8b'); m(836, G(4900), G(3068), Z8, '"95\'-11 1/2""', tag='R8c')
m(835, G(3068), G(834), Z8, '"95\'-11 1/2""', tag='R8d'); m(2643, G(834), G(4905), Z8, '"95\'-11 1/2""', tag='R8e'); m(2644, G(4905), ('xo', '807'), Z8, '"95\'-11 1/2""', tag='R8f')
# 800 - 900
for x, t in [(E(161, 10), '"161\'-10""'), (E(152, 10), '"152\'-10""'), (E(134, 11), '"134\'-11""'), (E(126, 1), '"126\'-1""'), (E(71, 4), '"71\'-4""'), (E(54, 4), '"54\'-4""'), (E(45, 4), '"45\'-4""')]: m(2693, G('R8'), G('R9'), x, t)
m(4899, C('802'), G('R9'), E(143, 11), '"143\'-11"" (802\'s centre line)'); m(4900, C('803'), G('R9'), E(117, 9), '"117\'-9""'); m(1811, G('R8'), G('R9'), cx('904'), 'on 904\'s centre line, as drawn (no string)')
m(3068, C('804'), G('R9'), E(99, 2), '"99\'-2"" (804\'s centre line)'); m(834, C('805'), G('R9'), E(89, 0.5), '"89\'-0 1/2"" (805\'s centre line)'); m(857, G('R8'), G('R9'), E(79, 5), '"79\'-5"" (906\'s centre line)')
m(4905, C('806'), G('R9'), E(63, 3), '"63\'-3"" (806\'s centre line)')
# 900 - 1000
m(2652, C('903'), C('1003'), E(128, 4), '"128\'-4" CL col." (1003\'s; "128\'-3"" is 903\'s)', shape='BX16x5.5'); m(93, G('R9'), G(4893), E(117, 9), '"117\'-9""', shape='BX16x5.5', bplate=PS)
m(2952, G('R9c'), ('xo', '1004'), XW, '"106\'-9 1/2"", beside 904 / 1004'); m(2650, G('R9d'), ('xo', '1005'), XE, '"100\'-4 1/2"", beside 905 / 1005')
m(2651, G('R9'), G(4884), E(89, 6), '"89\'-6""'); m(2649, G(2650), G(2651), S(71, 1.5), '"71\'-1 1/2""'); m(2682, C('906'), C('1006'), E(78, 11), '1006\'s centre line ("78\'-11""; 906\'s is "79\'-5"")', shape='BX16x5.5')
m(2552, G(4884), G('O1005'), E(89, 11), '"89\'-11"" (SA-6 reads 2582: 2552 is the 8B13 it draws)')
m(2602, G(4882), ('under', 'O1001'), E(164, 8) + 2 * IN, 'SCA-8: 8B13 2602 (-3\'-4) on the east edge of the shaft by 1001, "164\'-8"" (the user, v2.6.0: SCA-8 is later than SA-6); its west flange edge on that edge (ASSUMED)', top=PIT2)
# the pipe shafts: 110 at (-6) is SA-6's; the rest from Book 20 as SCA-7 sends there (the user, v2.6.0: "build what is called for and shown"; no post)
m(110, G(4893), G('O1003'), E(120, 1), '"120\'-1"" (-6) (its number the user\'s reading, v2.6.0)', top=REF - 6 * IN, tag='S110')
for z, t in ((S(64, 10), '64\'-10"'), (S(61, 7), '61\'-7"')): m(None, C('1003'), G('S110'), z, f'SCA-7 "For steel beams see 20-A-2": 10WF21 (-5) "{t}", into 110', top=REF - 5 * IN, shape='10WF21', ref20='20-A-2')
m(None, G('O503'), G(2681), E(118, 5), 'SCA-7 "For slab channels see 20-A-1": 8[8.5 (-6) "118\'-5""', top=REF - 6 * IN, shape='8CH8.5', back=-1, ref20='20-A-1', tag='20A1')
for z, t, bk in ((S(145, 6), '145\'-6"', 1), (S(142, 0), '142\'-0"', -1)): m(None, C('503'), G('20A1'), z, f'SCA-7 "For slab channels see 20-A-1": 8[8.5 (-6) "{t}"', top=REF - 6 * IN, shape='8CH8.5', back=bk, ref20='20-A-1')

# ---------------------------------------------------------------- place the lines
members = []
for i, d in enumerate(M):
    r = B5.get(d['no']) if d['no'] else None
    shp = d.get('shape') or (r and r['shape']) or ('BX16x5.5' if r and r['type'] in (200, 201, 202, 204) else None)
    if not shp: raise SystemExit(f'no shape for {d["no"]}')
    d['shape'] = shp; d['i'] = i
    members.append(d)

def coord(m_, end):
    """the drawn point of an end, before it is carried: a column's centre (along the member) or a girder's line"""
    return None
# the axis of each member: from its two ends' rough positions
def rough(e, lat_ax_hint=None):
    k = e[0]
    if k in ('c', 'b', 'xo', 'pass'): c = CB[e[1]]; return (c['x'], c['z'])
    return None
def tagged(key):
    return [d for d in members if d.get('tag') == key or d.get('tag', '').startswith(key) or d['no'] == key]

# 'under' and 'side' ends find their member as 'g' ends do; `mode` keeps what they are
for d in members:
    d['mode'] = {}
    for end in ('a', 'b'):
        if d[end][0] in ('under', 'side'): d['mode'][end] = d[end][0]; d[end] = ('g', d[end][1], None)
    t = d.get('tag') or ''
    if t[:2] in ('R6', 'R8', 'R9') or t.startswith('O'): d['ax'] = 0
    if t in ('WL', 'EL'): d['ax'] = 1
# first pass: members whose ends are columns give their axis directly; the rest follow from the line they lie on
for d in members:
    pa, pb = rough(d['a']), rough(d['b'])
    if pa and pb and 'ax' not in d: d['ax'] = 0 if abs(pb[0] - pa[0]) > abs(pb[1] - pa[1]) else 1
for d in members:
    if 'ax' in d: continue
    # a member framed between beams: the line it lies on is x (north-south, ax 1) where `at` is an x the walls / columns use
    pa = rough(d['a']) or rough(d['b'])
    at = d['at'] if not isinstance(d['at'], tuple) else d['at'][0]
    if pa: d['ax'] = 0 if abs(pa[1] - at) < abs(pa[0] - at) else 1
for d in members:
    if 'ax' not in d: d['ax'] = None
AXIS_FIX = {}
def need_axis(d):
    if d['ax'] is not None: return d['ax']
    # both ends on girders: the girders' own axis is the other one
    for e in (d['a'], d['b']):
        if e[0] == 'g':
            gs = find_girders(e, d)
            if gs: return 1 - gs[0]['ax']
    raise SystemExit(f'no axis for {d}')
def find_girders(e, d):
    key = e[1]
    if isinstance(key, str): c = [g for g in members if g is not d and (g.get('tag') == key or (g.get('tag') or '').startswith(key))]
    else: c = [g for g in members if g is not d and g['no'] == key]
    return [g for g in c if g.get('ax') is not None]
for _ in range(4):
    for d in members:
        if d['ax'] is None:
            try: d['ax'] = need_axis(d)
            except SystemExit: pass
for d in members:
    if d['ax'] is None: raise SystemExit(f'axis unresolved: {d["no"]} {d["src"]}')

def lat_at(d, end):
    at = d['at']
    if isinstance(at, tuple): return at[0] if end == 'a' else at[1]
    return at
def gline(g, at=None):
    """a placed member's line coordinate (the one across its axis; on a skewed member, where it passes `at`) and extent along its axis"""
    A, B_ = g['p']['a'], g['p']['b']; ax = g['ax']
    lc = A[1 - ax]
    if at is not None and abs(B_[ax] - A[ax]) > 1e-6:
        f = min(1.0, max(0.0, (at - A[ax]) / (B_[ax] - A[ax]))); lc = A[1 - ax] + f * (B_[1 - ax] - A[1 - ax])
    return lc, sorted([A[ax], B_[ax]])

# second pass: the points.  Column ends at the column's centre along the axis; girder ends at the girder's line (found by number /
# tag, the one whose extent covers this line's coordinate), iterated until every member has both points
def end_point(d, end):
    e = d[end]; ax = d['ax']; lat = lat_at(d, end)
    if e[0] in ('c', 'b', 'xo', 'pass'):
        c = CB[e[1]]; v = (c['x'], c['z'])[ax]
        return v
    if e[0] == 'x': return e[1]
    hint = e[2]
    if isinstance(e[1], int) and isinstance(hint, (int, float)) and not isinstance(hint, bool):
        d.setdefault('_hint', {})[end] = hint
        return hint
    cands = find_girders(e, d)
    cands = [g for g in cands if g['ax'] != ax and 'p' in g]
    ok = []
    for g in cands:
        gl, (lo, hi) = gline(g, lat)
        if lo - 1.0 <= lat <= hi + 1.0: ok.append((g, gl))
    if not ok: return None
    if hint in ('W', 'N'): ok.sort(key=lambda t: t[1])
    elif hint in ('E', 'S'): ok.sort(key=lambda t: -t[1])
    elif isinstance(hint, (int, float)): ok.sort(key=lambda t: abs(t[1] - hint))
    elif len(ok) > 1:
        # no hint: the girder nearest the member's other end (a column, a drawn point, or a girder already found)
        oe = d['b' if end == 'a' else 'a']; ref = None
        if oe[0] in ('c', 'b', 'xo', 'pass'): c = CB[oe[1]]; ref = (c['x'], c['z'])[ax]
        elif oe[0] == 'x': ref = oe[1]
        elif d.get('_tgt', {}).get('b' if end == 'a' else 'a') is not None: ref = gline(d['_tgt']['b' if end == 'a' else 'a'])[0]
        if ref is None: return None
        ok = [t for t in ok if abs(t[1] - ref) > 0.3] or ok
        ok.sort(key=lambda t: abs(t[1] - ref))
    d.setdefault('_tgt', {})[end] = ok[0][0]
    return ok[0][1]
for d in members:
    if d['ax'] is None: continue
for it in range(12):
    left = 0
    for d in members:
        if 'p' in d: continue
        va, vb = end_point(d, 'a'), end_point(d, 'b')
        if va is None or vb is None: left += 1; continue
        ax = d['ax']; la, lb = lat_at(d, 'a'), lat_at(d, 'b')
        pa = [0, 0]; pb = [0, 0]; pa[ax], pb[ax] = va, vb; pa[1 - ax], pb[1 - ax] = la, lb
        d['p'] = dict(a=pa, b=pb)
    if not left: break
bad = [d for d in members if 'p' not in d]
if bad: raise SystemExit('unplaced: ' + '; '.join(f'{d["no"]} {d["src"]}' for d in bad[:12]))

# ---------------------------------------------------------------- carry each end to the face / web it meets
notes = []
def kind(d): return 'box' if d['shape'].startswith('BX') else 'chan' if 'CH' in d['shape'] else 'wf'
def target(d, end):
    """the girder an end frames into: found when its line was resolved, or by number and line (a hint) once all are placed"""
    t = d.get('_tgt', {}).get(end)
    if t is not None: return t
    e = d[end]; hint = d['_hint'][end]; lat = d['p'][end][1 - d['ax']]
    c = [g for g in members if g is not d and g['no'] == e[1] and g['ax'] != d['ax']]
    c = [g for g in c if abs(gline(g, lat)[0] - hint) < 0.5 and gline(g)[1][0] - 1 <= lat <= gline(g)[1][1] + 1]
    if not c: raise SystemExit(f'{d["no"]} end {end}: no {e[1]} on {hint:.3f} at {lat:.3f}')
    return c[0]
def web(g, lat):
    """a girder's web: its centre (across the girder) where it passes `lat`, and the side its flanges stand out on (0 both, +-1 a channel's)"""
    gl = gline(g, lat)[0]
    if kind(g) == 'chan':
        G_ = sh(g['shape']); bk = g.get('back', 1)
        return gl + bk * (G_['bf'] / 2 - G_['tw'] / 2), -bk
    return gl, 0
for d in members: d['p0'] = dict(a=list(d['p']['a']), b=list(d['p']['b']))
def relat(d, p):
    """a skewed member's lateral coordinate where it now ends: on the line between its two strings (column centre to column centre)"""
    ax = d['ax']; A, B_ = d['p0']['a'], d['p0']['b']
    if abs(B_[ax] - A[ax]) < 1e-6: return
    f = (p[ax] - A[ax]) / (B_[ax] - A[ax]); p[1 - ax] = round(A[1 - ax] + f * (B_[1 - ax] - A[1 - ax]), 4)
for d in members:
    ax = d['ax']; S_ = sh(d['shape'])
    skew = abs(d['p']['b'][1 - ax] - d['p']['a'][1 - ax]) / max(1e-6, abs(d['p']['b'][ax] - d['p']['a'][ax]))
    for end in ('a', 'b'):
        e = d[end]; p = d['p'][end]; q = d['p']['b' if end == 'a' else 'a']; sgn = 1 if p[ax] > q[ax] else -1; lat = p[1 - ax]
        E_ = d.setdefault('ends', {})
        if e[0] == 'c':
            el = d['top'] - S_['d'] / 2
            f = col_face(e[1], ax, sgn, lat, S_['bf'] / 2, el)
            if skew > 1e-6:                              # where the skewed line actually reaches the face (in a box's slot or not)
                pp = list(p); pp[ax] = f; relat(d, pp); f = col_face(e[1], ax, sgn, pp[1 - ax], S_['bf'] / 2 + S_['bf'] * skew, el)
            # a skewed member (two strings): its flange's corner reaches the face first; held back by half its flange's run across
            f -= sgn * (S_['bf'] / 2 * skew + (IN / 32 if skew > 1e-6 else 0))
            p[ax] = round(f, 4); relat(d, p); E_[end] = dict(to='col', id=e[1])
            # onto a rolled column's web between its flanges: the flanges held back clear of the column's fillets (k - tf) where they
            # are wider than the space between them
            cid = e[1]; rolled = None
            if cid in CORE_P and 'B' not in piece(CORE_P[cid], el): rolled = (WF[piece(CORE_P[cid], el)['shape']], 0)
            elif cid in INT_P: rolled = (WF[piece(INT_P[cid], el)['shape']], 1 if INT_P[cid]['flangesAlong'] == 'x' else 0)
            if rolled and ax != rolled[1]:
                w_, _ = rolled; inner = (w_['d'] / 2 - w_['tf'] - (w_['k'] - w_['tf'])) * IN
                if S_['bf'] / 2 > inner - abs(lat - (CB[cid]['x'], CB[cid]['z'])[1 - ax]) and abs(f - (CB[cid]['x'], CB[cid]['z'])[ax]) < w_['tw'] * IN:
                    r_ = (w_['k'] - w_['tf']) * IN + IN / 16
                    E_[end].update(tf=round(r_, 4), bf=round(r_, 4), fillet=f'the flanges held back {r_ * 12:.2f}" clear of {cid}\'s fillets')
        elif e[0] == 'pass':
            # 325A: past the corner, 10" along the column's side (its seat 4" + 6", the beam to the seat's end), the half of the flanges on the
            # column's side cut back to 1/4" off it
            c = CB[e[1]]; r_ = box(c); f = r_[ax] if sgn > 0 else r_[2 + ax]
            p[ax] = round(f + sgn * 10 * IN, 4); sd = 1 if (c['x'], c['z'])[1 - ax] > lat else -1
            face = r_[1 - ax] if sd > 0 else r_[2 + 1 - ax]
            E_[end] = dict(to='pass', id=e[1], cut=dict(len=round(10.25 * IN, 4), side=sd, ax=1 - ax, keep=round(abs(lat - face) - 0.25 * IN, 4)))
        elif e[0] == 'b':
            E_[end] = dict(to='beside', id=e[1])          # its web butts on the column's centre line (a side connection)
        elif e[0] == 'xo':
            c = CB[e[1]]; r = box(c)
            p[ax] = round(r[ax] if sgn < 0 else r[2 + ax], 4); E_[end] = dict(to='beside', id=e[1], at='outer face')
        elif e[0] == 'g':
            g = target(d, end); G_ = sh(g['shape']); wc, side = web(g, lat)
            if d['no'] == 2602 and d['mode'].get(end) == 'under':     # 514: to the web of the 8B13 piece hung under 2675 (conn_b2.py)
                p[ax] = round(wc - sgn * 0.115 * IN, 4); E_[end] = dict(to='hung', id=g['no']); continue
            if d['mode'].get(end) == 'under':        # 312A: hung under the girder, to its far flange edge
                p[ax] = round(wc + sgn * G_['bf'] / 2, 4); E_[end] = dict(to='hung', id=g['no']); continue
            if d['mode'].get(end) == 'side':         # 265A: 1/2" beside the box beam
                p[ax] = round(wc - sgn * (G_['bf'] / 2 + 0.5 * IN), 4); E_[end] = dict(to='box', id=g['no']); continue
            face = wc - sgn * G_['tw'] / 2
            # flanges on the approach side? (a channel's back is flat)
            flanged = side == 0 or side == -sgn
            gt, gb = g['top'], g['top'] - G_['d']; top, bot = d['top'], d['top'] - S_['d']
            hits = flanged and (top > gt - G_['tf'] + 1e-4 or bot < gb + G_['tf'] - 1e-4)
            if kind(d) == 'box' and hits:
                face = wc - sgn * (G_['bf'] - G_['tw'] / 2 if side else G_['bf'] / 2)     # a box: to the flange's tip (a channel is coped, v2.5.4)
            gsk = abs(g['p0']['b'][1 - g['ax']] - g['p0']['a'][1 - g['ax']]) / max(1e-6, abs(g['p0']['b'][g['ax']] - g['p0']['a'][g['ax']]))
            p[ax] = round(face - sgn * (max(S_['bf'] / 2, 4.6 * IN if gsk > 1e-4 else 0) * (skew + gsk)), 4); relat(d, p)
            E_[end] = dict(to='beam', id=g['no'], gi=g['i'], flanged=flanged, gskew=gsk, approach_flanges=G_['bf'] - G_['tw'] / 2 if side else G_['bf'] / 2)
        elif e[0] == 'x':
            E_[end] = dict(to='splice' if 'splice' in e[2] else 'free', what=e[2])
# 3120 at 703: 372A's PL Q 1 1/4 (2631's end, on the column's side) stands where the sheet brings this 8B13 in: it ends and is seated on Q (ASSUMED)
for d in members:
    if d['no'] == 3120:
        for end in ('a', 'b'):
            if d['ends'][end].get('id') == '703': d['p'][end][0] = round(d['p'][end][0] + 1.25 * IN, 4)
# copes where a beam meets a girder's flanges (as B4)
for d in members:
    S_ = sh(d['shape']); top, bot = d['top'], d['top'] - S_['d']
    for end in ('a', 'b'):
        e = d['ends'][end]
        if e['to'] != 'beam': continue
        g = members[e['gi']]; G_ = sh(g['shape']); gt, gb = g['top'], g['top'] - G_['d']
        fl = e.pop('flanged'); out = e.pop('approach_flanges'); gsk = e.pop('gskew')
        back = max(0.0, out - G_['tw'] / 2) + (IN / 16 if fl else 0) + S_['bf'] * gsk
        e['girder_top'] = gt; e['girder_bot'] = gb
        if kind(d) == 'box' or not fl:
            e['tf'] = e['bf'] = e['cope_top'] = e['cope_bot'] = 0.0; continue
        e['tf'] = round(back, 4) if top > gt - G_['tf'] - IN / 8 else 0.0
        e['bf'] = round(back, 4) if bot < gb + G_['tf'] + IN / 8 else 0.0
        e['cope_top'] = round(max(0.0, top - (gt - G_['tf'])) + (0.5 * IN if e['tf'] else 0), 4) if e['tf'] else 0.0
        e['cope_bot'] = round(max(0.0, (gb + G_['tf']) - bot) + (0.5 * IN if e['bf'] else 0), 4) if e['bf'] else 0.0
        if e['cope_top'] + e['cope_bot'] > S_['d'] - 2 * S_['tf']:
            notes.append(f'{d["no"]} end {end}: copes leave no web ({e["cope_top"] * 12:.2f}" + {e["cope_bot"] * 12:.2f}") on {g["no"]}')

# ---------------------------------------------------------------- Book 5's left / right: an east-west member's left end west, a north-south
# member's left end south (the plan's text read from below / from the right; as B5 / B4), so 'a' is the left end
for d in members:
    ax = d['ax']; A, B_ = d['p']['a'], d['p']['b']
    if (ax == 0 and A[0] > B_[0]) or (ax == 1 and A[1] < B_[1]):
        d['p']['a'], d['p']['b'] = B_, A; d['a'], d['b'] = d['b'], d['a']
        d['ends']['a'], d['ends']['b'] = d['ends']['b'], d['ends']['a']

# ---------------------------------------------------------------- output
out_m = []
for d in members:
    r = B5.get(d['no']) if d['no'] else None
    btype = d.get('btype') or (r['type'] if r else None)
    sched = (dict(type=btype, fy=r['fy'], shape=r['shape'] or r['size'], left=r['left'], right=r['right'], remark=r['remark'], page=r['page'], studs=r['studs'])
             if r else dict(type=100, fy=36, shape=d['shape'], left=d['plan'][0], right=d['plan'][1], remark='on SA-6 itself', page='SA-6', studs=None) if d.get('plan') else None)
    o = dict(no=d['no'], shape=d['shape'], a=[round(v, 4) for v in d['p']['a']], b=[round(v, 4) for v in d['p']['b']], top=round(d['top'], 4),
             src=f'SA-6 rev 5 {"beam " + str(d["no"]) if d["no"] else "(no number)"} ({d["shape"]}): {d["src"]}',
             sched=sched, ends=d['ends'], pl=None)
    if d['shape'].startswith('BX'):
        o['kind'] = 'box'; o['box'] = dict(recess_top=0.5 * IN, recess_bot=1.25 * IN, pl1=[2.5 * IN, 0.75 * IN] if d['shape'] == 'BX16x4' else [4 * IN, 0.375 * IN], pl2=[16 * IN, 0.75 * IN],
                                           src=f'5-AB2-2 type 200: PL2 16 x 3/4 sides, PL1 {"2 1/2 x 3/4" if d["shape"] == "BX16x4" else "4 x 3/8"} between them, 1/2" down from the top, 1 1/4" up from the bottom')
        if d.get('bplate'):
            o['box']['bplate'] = dict(at=d['bplate'], w=4.75 * IN, t=0.25 * IN, len=2.0, src=f'5-AB2-2 type {btype}: PL 4 3/4 x 1/4 x 2-0 on top, centred on ' + ('"134\'-5 1/2""' if btype == 204 else '"72\'-8 1/2""'))
    elif d['shape'].endswith('CH8.5') or d['shape'].startswith('9CH'):
        o['kind'] = 'chan'; o['back'] = d.get('back', 1)
    if d.get('cover'):
        w_, t_, L_ = d['cover']; o['cover'] = dict(w=w_, t=t_, len=L_, src='5-AB2-10 type 400: PL 10 x 1/2 x 20\'-0" (5-AB1 5343) under the bottom flange, centred on the beam (no dimension A)')
    if btype == 467:
        # the right support is the member's east end (the wall column); the holes' centres 9'-3", 10'-3" .. 13'-3" back from its centre line
        e = d['b'] if d['p']['b'][0] > d['p']['a'][0] else d['a']; xr = CB[e[1]]['x']
        ax_ = d['ax']; a_ = d['p']['a'][ax_]; sg = 1 if d['p']['b'][ax_] > a_ else -1
        o['holes'] = [dict(t=round(abs((xr - 9.25 - k) - a_), 4), y=round(-6 * IN, 4), r=0.25) for k in range(5)]
        o['holes_src'] = ('5-AB2-38 type 467 (a revision after fabrication): 5 - 6" dia. holes through the web, centred 6" down, 4 spaces @ 12" = 4\'-0", '
                          f'the last 9\'-3" from the right support\'s centre line (column {e[1]})')
    if btype == 445:
        o['note445'] = '5-AB2-33 type 445: its end detail (the 10" deep end, 8 x 5/8 / 6 x 3/8 plates) built with its 472E / 472F ends (v2.6.1)'
    if d.get('ref20'): o['ref20'] = d['ref20']
    if d.get('tag') == 'S2post':
        o['stiff'] = dict(at=round(40.3955, 4), t=0.375 * IN, clip=round(0.875 * IN - sh('8I23.0')['tf'] + IN / 16, 4),
                          src='20-A-2: 3/8" web stiffeners both sides over the post, between the flanges, out to their edges (clipped clear of the fillets)')
    # v2.5.7: 364A / B (6-AB1-171, two beams butting beside a box column on a piece of 14WF61 welded to its face): each end stands 1/2"
    # off the piece's web (3/8, centred on the column's centre line), not on the centre line
    if sched:
        for e_, k_ in (('a', 'left'), ('b', 'right')):
            if o['ends'][e_].get('to') == 'beside' and sched[k_] in ('364A', '364B'):
                ax_ = d['ax']; oth = o['b' if e_ == 'a' else 'a']; sg_ = 1 if oth[ax_] > o[e_][ax_] else -1
                o[e_][ax_] = round(o[e_][ax_] + sg_ * (0.375 / 2 + 0.5) * IN, 4)
                o['ends'][e_]['held'] = '1/2" off the 14WF61 piece\'s web (364A / B, ASSUMED clearance)'
            if o['ends'][e_].get('to') == 'beside' and sched[k_] == '350C':
                ax_ = d['ax']; oth = o['b' if e_ == 'a' else 'a']; sg_ = 1 if oth[ax_] > o[e_][ax_] else -1
                o[e_][ax_] = round(o[e_][ax_] + sg_ * 0.25 * IN, 4); o['ends'][e_]['held'] = '1/4" off the column\'s centre line: the butt of 350C\'s two beams (ASSUMED gap)'
    out_m.append(o)

# ---------------------------------------------------------------- the connections (Book 6 / Book 20; tools/plans/connections.py), v2.6.4
import connections, conn_b2
KIN = {'16B26': 13 / 16, '14B22': 13 / 16, '12B22': 3 / 4, '12B19': 11 / 16, '12B16.5': 5 / 8, '12B14': 9 / 16, '10B15': 9 / 16, '8B13': 9 / 16, '8B15': 5 / 8,
       '8WF17': 11 / 16, '8WF28': 0.84, '10WF21': 0.69, '10WF25': 0.81, '10WF29': 0.88, '10WF33': 0.94, '12WF27': 0.88, '12WF36': 1.0, '14WF30': 0.88,
       '16WF36': 0.94, '16WF40': 1.0, '16WF45': 1.06, '18WF50': 1.06, '12WF40': 1.0, '10WF45': 1.06, '8WF20': 0.69, '8I23.0': 0.875}      # = src/gen/steel.ts KIN
def axis_(m): return 0 if abs(m['b'][0] - m['a'][0]) > abs(m['b'][1] - m['a'][1]) else 1
# the connection builder sees each member with its Book 5 row (20-A-1 / 20-A-2's: Book 20's 20-AB-16 Det. A / B by their kips: built
# with the standard connection, v2.5.4); members without a row are left to it
cm = []
for o in out_m:
    q = dict(o)
    if not q['sched'] and q.get('ref20'):
        k_ = '17.4K' if q['ref20'] == '20-A-1' else '26.5K'
        q['sched'] = dict(type=100, fy=36, shape=q['shape'], left=k_, right=k_, remark='Book 20 20-AB-16 Det. A / B (standard connection, ASSUMED its kips)', page='', studs=None)
    if q['no'] == 2602: q['sched'] = dict(q['sched'], left='514', right='17.4K')      # its south end is the hung one: Book 5's left / right the other way round (as v2.6.3)
    cm.append(q)
conns = connections.build(cm, [], sh, axis_, CB, col_face, extra=dict(k=KIN, x73=1e9, span=col_span, hook=conn_b2.make(dict(piece=lambda cid: piece(CORE_P[cid], 283.5) if cid in CORE_P and 'B' in piece(CORE_P[cid], 283.5) else {}))))
_fl = connections.fills(out_m, conns['parts'], conns['bolts'], sh, axis_); conns['parts'] += _fl; conns['notes'].append(f'{len(_fl)} fills between a plate and the shallower of two beams (v2.8.8)')
built = {}
for p_ in conns['parts']: built.setdefault(p_['g'], 0); built[p_['g']] += 1
todo = {}
for i, q in enumerate(cm):
    if not q['sched']: continue
    for e in ('a', 'b'):
        if f'm{i}{e}' not in built and q['ends'][e]['to'] != 'free':
            det = q['sched']['left' if e == 'a' else 'right']
            if connections.SIDE.get(det, {}).get('splice_only'): continue      # the pair's one splice is built on its partner's end
            todo.setdefault(det, []).append(f'{q["no"]}{e}')
notes += conns['notes']
notes.append(('connection details not yet read (ends left without hardware, next round): ' + '; '.join(f'{k} ({len(v)})' for k, v in sorted(todo.items(), key=lambda t: -len(t[1])))) if todo else 'every scheduled end has its connection (v2.5.8)')

# ---------------------------------------------------------------- v2.6.4: section Y-Y by 508, type 469's stiffeners on 3940, section V-V's angles
extra_p, extra_b = [], []
def xbox(x0, x1, e0, e1, z0, z1, g, src): extra_p.append(dict(lo=[round(min(x0, x1), 5), round(e0, 5), round(min(z0, z1), 5)], hi=[round(max(x0, x1), 5), round(e1, 5), round(max(z0, z1), 5)], g=g, src=src, tag=g))
def xbolt(ax, p_, c0, c1, g, src, flat, d=0.75): extra_b.append(dict(ax=ax, p=[round(v, 5) for v in p_], c0=round(c0, 5), c1=round(c1, 5), d=d, flat=flat, g=g, src=src))
def by(no, f): return next(o for o in out_m if o['no'] == no and f(o))
up = by(2680, lambda o: o['a'][1] < 0); dn = by(4881, lambda o: True)
zu, zd, Tu, Td = up['a'][1], dn['a'][1], up['top'] - sh(up['shape'])['d'], dn['top']; Sd = sh(dn['shape'])
for k, (x, t_) in enumerate(((E(41, 2), '41\'-2"'), (E(40, 0), '40\'-0"'))):
    g = f'conn:yy{k}'; src = f'SA-6 section Y-Y at "{t_}" by 508: '
    ze = zu + 3 / 16 * IN                                       # the hanger's near face; the angle 1/16" off it
    s1 = src + 'L 5 x 3 x 3/8, its 3" leg on 4881\'s top flange (1 - 3/4"; the leg to the west as the plan draws it), its 5" leg down, coped at the flange; its back on the string (ASSUMED)'
    xbox(x - 3 * IN, x, Td, Td + .375 * IN, zd, ze + IN / 16, g, s1); xbox(x - .375 * IN, x, Td - 4.625 * IN, Td, zd - Sd['bf'] / 2 - .5 * IN, ze + IN / 16, g, s1)
    xbolt(1, (x - 1.75 * IN, zd - 1.75 * IN), Td + .375 * IN, Td - Sd['tf'], g, s1, 'x')
    s2 = src + f'PL 4 x 3/8 hung from the web line of 2680 (welded 1/4 to its bottom flange)'
    xbox(x - .75 * IN, x + 3.25 * IN, Td - 5 * IN, Tu, zu - 3 / 16 * IN, zu + 3 / 16 * IN, g, s2)
    s3 = src + 'L 3 1/2 x 3 x 3/8 x 0\'-4" between the angle\'s 5" leg and the hanger, 1 - 3/4" each leg (the sheet\'s "2 L": one at each of the two places, ASSUMED)'
    e0, e1 = Td - 4.375 * IN, Td - .375 * IN
    xbox(x, x + .375 * IN, e0, e1, ze, ze + 3.5 * IN, g, s3); xbox(x + .375 * IN, x + 3 * IN, e0, e1, ze, ze + .375 * IN, g, s3)
    xbolt(0, ((e0 + e1) / 2, ze + 2.25 * IN), x - .375 * IN, x + .375 * IN, g, s3, 'y'); xbolt(2, (x + 1.75 * IN, (e0 + e1) / 2), ze + .375 * IN, zu - 3 / 16 * IN, g, s3, 'y')
o = by(3940, lambda o: True); S_ = sh('30WF108'); xw = o['a'][0]; T = o['top']; kf = (S_['tf'] + .5 * IN)
for k, (st, t_) in enumerate(((S(139, 11.25), '139\'-11 1/4"'), (S(135, 5.25), '135\'-5 1/4"'))):
    g = f'conn:469{k}'; src = f'3940, 5-AB2-40 type 469 (a revision after fabrication, Tower A): PL 3/4 x 8" deep on the east side at "{t_}", 1 1/2" past the flange, with a 3/4" x 3" tab at the flange\'s edge'
    x0, xf, hw = xw + S_['tw'] / 2, xw + S_['bf'] / 2, .375 * IN
    xbox(x0 + .5 * IN, xf, T - 8 * IN, T - S_['tf'], st - hw, st + hw, g, src); xbox(x0, x0 + .5 * IN, T - 8 * IN, T - kf, st - hw, st + hw, g, src)
    xbox(xf, xf + 1.5 * IN, T - 8 * IN, T - .75 * IN, st - hw, st + hw, g, src); xbox(xf, xf + 1.5 * IN, T - .75 * IN, T, st - 1.5 * IN, st + 1.5 * IN, g, src)
nvv = 0
for i, o in enumerate(out_m):
    if o['shape'] != '30WF108': continue
    ax = axis_(o); u0, u1 = sorted((o['a'][ax], o['b'][ax])); lat = o['a'][1 - ax]; T = o['top']; e1, e0 = T - 8 * IN, T - 10 * IN
    src = f'{o["no"]}: SA-6 section V-V (and 19-A-903): L 3 x 2 x 5/16 each side of the web, its 3" leg out 8" under the beam\'s top (for the pit\'s slab), held clear of the connections; the 3/4" holes @ 12" 5" under the top (for the slab\'s bars) not built'
    for sd in (-1, 1):
        l0, l1 = sorted((lat + sd * S_['tw'] / 2, lat + sd * (S_['tw'] / 2 + 3 * IN))); cut = []
        for q in conns['parts'] + extra_p:
            if q['lo'][1] < e1 + .25 * IN and q['hi'][1] > e0 - .25 * IN and q['lo'][2 - 2 * ax] < l1 - 1e-4 and q['hi'][2 - 2 * ax] > l0 + 1e-4: cut.append((q['lo'][2 * ax] - .5 * IN, q['hi'][2 * ax] + .5 * IN))
        for b in conns['bolts']:
            if b['ax'] == 2 * (1 - ax) and abs(b['p'][1 if ax == 0 else 0] - (e0 + e1) / 2) < 2 * IN and min(b['c0'], b['c1']) - IN < l1 and max(b['c0'], b['c1']) + IN > l0: v = b['p'][0 if ax == 0 else 1]; cut.append((v - 1.2 * IN, v + 1.2 * IN))
        for j, q in enumerate(out_m):
            if j == i: continue
            Q = sh(q['shape']); qa = axis_(q); hq = Q['bf'] / 2 + .5 * IN
            r_ = [0, 0, 0, 0]; r_[2 * qa], r_[2 * qa + 1] = sorted((q['a'][qa], q['b'][qa])); r_[2 - 2 * qa], r_[3 - 2 * qa] = q['a'][1 - qa] - hq, q['a'][1 - qa] + hq
            if q['top'] > e0 and q['top'] - Q['d'] < e1 and r_[2 - 2 * ax] < l1 and r_[3 - 2 * ax] > l0: cut.append((r_[2 * ax], r_[2 * ax + 1]))
        for c in COLS:
            r_ = box(c)
            if r_[1 - ax] < l1 + .25 * IN and r_[3 - ax] > l0 - .25 * IN: cut.append((r_[ax] - .5 * IN, r_[2 + ax] + .5 * IN))
        pos = u0 + 1 * IN; seg = []
        for c0, c1 in sorted(cut) + [(u1 - 1 * IN, 1e9)]:
            c0 = min(c0, u1 - 1 * IN)                       # (cuts past this beam's end belong to the bays beyond)
            if c0 - pos > .75: seg.append((pos, c0))
            pos = max(pos, c1)
        for s0_, s1_ in seg:
            nvv += 1; w0, w1 = sorted((lat + sd * S_['tw'] / 2, lat + sd * (S_['tw'] / 2 + 5 / 16 * IN)))
            for (a0, a1, b0, b1) in ((l0, l1, e1 - 5 / 16 * IN, e1), (w0, w1, e0, e1 - 5 / 16 * IN)):
                if ax == 0: xbox(s0_, s1_, b0, b1, a0, a1, f'conn:vv{i}', src)
                else: xbox(a0, a1, b0, b1, s0_, s1_, f'conn:vv{i}', src)
notes.append(f'section V-V: {nvv} lengths of L 3 x 2 x 5/16; Y-Y: 2 hung angles; type 469: 2 stiffeners')
nos = sorted({d['no'] for d in members if d['no']})
notes.append(f'B2 (SA-6 rev 5): {len(members)} members, {len(nos)} numbers')
out = dict(level='B2', name='Sub-Level 1 framing (El 284), SA-6 rev 5', ref=REF, typ=TYP,
           shapes={k: dict(zip(('d', 'bf', 'tf', 'tw'), v)) for k, v in SH.items()},
           source='tools/plans/b2_framing.py (SA-6 rev 5; SCA-8 rev 2 for 2602; Book 5 5-AB1; Book 20 20-A-1, 20-A-2)',
           members=out_m, posts=[], angles=[], conn_parts=conns['parts'] + extra_p, bolts=conns['bolts'] + extra_b, notes=notes)
p = os.path.join(ROOT, 'data', 'tower_a', 'b2_framing.json')
json.dump(out, open(p, 'w', newline='\n'), indent=1)
print(len(out_m), 'members;', len(nos), 'numbers'); [print(' ', n) for n in notes]
