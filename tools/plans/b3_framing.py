"""Tower A, B3 framing (SA-5 rev 5, "Framing Plan Sub-Level 2 (Elev. 274)"), round 1 of 3 (v2.5.1: steel in place; v2.5.3 the
connections; v2.5.4 the concrete).  Every member at the position its dimension string gives (RULES 111), its shape, type and supports
from Book 5, its ends carried to the column face or girder web it frames into (coped where it meets a girder's flanges).
Readings: docs/readings/b3_framing.md (the strings, member by member, and how each was placed).

Sources (the user's, 2026-12-16; refs/v25):
  SA-5 rev 5 (scan, 199 dpi; registered on 108 columns, quadratic fit, then each reading checked against the line measured beside
    its nearest columns): numbers, sizes, offsets, strings, note 1 ("Beams at -4" below reference floor line except as noted"), Y-Y
  Book 5 (WTCI-000016-L): 5-AB1 rows (pages listed per row in book5 rows below); 5-AB2-2 (type 200 box), -6 (300 built-up), -10 (400
    cover plate), -33 (445), -38 (467 web holes)
  Book 20 (WTCI-001046-L): 20-A-1 (S-2 at 503), 20-A-2 (S-2 at 1003, the post), 20-AB-16 (their connections)
  the 1966 AISC Manual (6th ed.) for the shapes; the user's Revit S-A-5 (p7, preliminary: the floor outside the core only) as a check
  The user's answers (2026-12-16): "(+4)" = at El 274 (4" over the typical -4"); 20-A-1's channels flat side to what they are mounted
  on; 20-A-1 / 20-A-2 / Y-Y are pipe-shaft framing: best guess where a size or purpose is not drawn.

Coordinates: feet, tower centre, +x east, +z south; strings run from the east / south reference lines: x = 103.583 - d, z = 103.583 - d.

usage: python3 tools/plans/b3_framing.py      writes data/tower_a/b3_framing.json"""
import sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REF = 274.0
IN = 1 / 12
TYP = REF - 4 * IN                     # note 1
UP4 = REF + 4 * IN                     # "(+4)": 4" OVER the reference floor line, El 274'-4" (v2.6.1, the user: "yes 4\" a.f.f."; SA-6 V-V, SA-4 Z-Z, 8-AB3-8.1 A-A, 472A - G)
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
    # Book 5 type 300 (5-AB2-6, welded built-up I): 2731 "18X4 BU" PL1 4 x 1 1/4 flanges, PL2 15 1/2 x 3/8 web; 2667 "16X6-1/2BU" PL1 6 1/2 x 1 1/8, PL2 13 3/4 x 3/8
    'BU18x4b': (18.0, 4.0, 1.25, 0.375), 'BU16x6.5': (16.0, 6.5, 1.125, 0.375),
    # channels (the Manual's tables: d, bf, tf, tw): 9[13.4; the 8 x 1 7/8 [8.5 (20-A-1's "8[8.5", the only 8" shape of 8.5 lb with a channel's symbol)
    '9CH13.4': (9.0, 2.43, 0.413, 0.23), '8CH8.5': (8.0, 1.875, 0.311, 0.18),
    # type 200 box (5-AB2-2): 16 x 5 1/2: PL2 16 x 3/4 sides, PL1 4 x 3/8 top and bottom between them (d, bf = the outside width, tf, tw = PL2)
    'BX16x5.5': (16.0, 5.5, 0.375, 0.75),
}
def sh(s): d, bf, tf, tw = SH[s]; return dict(d=d * IN, bf=bf * IN, tf=tf * IN, tw=tw * IN)

# ---------------------------------------------------------------- Book 5 rows (read on the page images: tools/plans/b3_book5.py)
from b3_book5 import R as B5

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

# ---------------------------------------------------------------- the members, read off SA-5 (docs/readings/b3_framing.md)
# Each: (number, end a, end b, top of steel, how its line was placed, options).  An end is ('c', column) -> the column's face (or its
# centre line where the member passes beside it, 'b'), ('g', number[, which]) -> that member's web, or ('x', coordinate) as drawn.
# The line's own coordinate (z for an east-west member, x for a north-south one) is the `at` option, from its string; a member with
# two strings (one at each column) runs from one to the other (`at` a pair).
M = []
def m(no, a, b, at, src, top=TYP, **k): M.append(dict(no=no, a=a, b=b, at=at, src=src, top=top, **k))
def C(cid, how='c'): return (how, cid)
def G(no, n=None): return ('g', no, n)
X = lambda v: ('x', v)

# --- north band: the wall to the 1100 girders (z -103.583 .. -72.583) -------------------------------------------------------------
NJ = {-90: (5695, '103'), -80: (5696, '106'), -70: (5697, '109'), -60: (5696, '112'), -50: (5697, '115'), -40: (5696, '118'), -30: (5697, '121'),
      -20: (5696, '124'), -10: (5697, '127'), 0: (5696, '130'), 10: (5697, '133'), 20: (5696, '136'), 30: (5697, '139'), 40: (5696, '142'),
      50: (5697, '145'), 60: (5696, '148'), 70: (5697, '151'), 80: (5696, '154')}
ICOL_N = {-90: '1100', -70: '1101', -50: '1102', -30: '1103', -10: '1104', 10: '1105', 30: '1106', 50: '1107', 70: '1108', 90: '1109'}
ICOL_S = {-90: '1200', -70: '1201', -50: '1202', -30: '1203', -10: '1204', 10: '1205', 30: '1206', 50: '1207', 70: '1208', 80: '1209'}
for x, (no, wc) in NJ.items():
    if x == 80:
        # v2.5.12 (the B3 review): SA-5 draws 5696 by the NE stair 8" west of 154's line, on its own string "24'-3"" (the stair's west
        # side), not on the column's line as the rest of the row
        m(no, C(wc), G('N1100', x), E(24, 3), '"24\'-3"" (the NE stair\'s west side; v2.5.12: had been on 154\'s line)'); continue
    m(no, C(wc), C(ICOL_N[x]) if x in ICOL_N else G('N1100', x), x, f'on column {wc}\'s line (its string)')
m(5333, C('157'), C('1109'), E(13, 5), '"13\'-5"" (2" east of 157\'s centre line)')
GN = [('1100', '1101', 5690)] + [(ICOL_N[x], ICOL_N[x + 20], 5703) for x in range(-70, 70, 20)] + [('1108', '1109', 5691)]
for c0, c1, no in GN: m(no, C(c0), C(c1), S(176, 2), '"176\'-2"" (the 1100 row)', tag='N1100')
# west wall, north
for z, no, wc in [(-96.667, 5673, '459'), (-90, 5674, '457'), (-80, 5675, '454')]:
    m(no, C(wc), G(5695), z, f'column {wc}\'s line')
m(5677, C('101'), G(5673), E(200, 3), '"200\'-3"" (101\'s line)')
for z in (-90, -80):
    m(5332, G(5695), G(5696, -80), z, f'with 5674 / 5675 on {z:+g} (its row\'s string)'); m(5332, G(5696, -80), G(5697, -70), z, f'with 5674 / 5675 on {z:+g}')
# the headers by the north wall (8B13 5332), each on its string
for x0, x1, z, txt in [(-50, -40, S(201, 7), '201\'-7"'), (-40, -30, S(202, 11), '202\'-11"'), (-20, -10, S(200, 9), '200\'-9"'),
                       (-10, 0, S(202, 3), '202\'-3"'), (20, 30, S(201, 5), '201\'-5"'), (20, 30, S(198, 5), '198\'-5"'), (40, 50, S(201, 11), '201\'-11"')]:
    m(5332, G(NJ[x0][0], x0), G(NJ[x1][0], x1), z, f'"{txt}"')
m(5332, G(5696, E(24, 3)), G(5333), S(197, 2), '"197\'-2""')
# north-east corner
m(5340, C('159'), G(5679), E(6, 11), '"6\'-11"" (159\'s line)', shape=None)
m(5678, G(5333), G(5340), S(199, 11), '"199\'-11""')
m(5349, G(5340), C('201'), S(200, 3), '"200\'-3"" (201\'s line)')
m(5679, G(5333), C('203'), -90.0, '203\'s line ("193\'-7"")')
m(5710, G(5333), C('206'), -80.0, '206\'s line ("183\'-7"")')
m(5332, G(5710), G(5680, -70), E(6, 1), '"6\'-1""'); m(5332, G(5680, -70), G(5329), E(6, 1), '"6\'-1""')

# --- north middle: the 1100 girders to the core's north beams / 5692 / 5694 (z -72.583 .. -40) ----------------------------------------
m(5698, C('1100'), C('500'), -90.0, '1100 / 500\'s line')
m(5699, G('N1100', -80), G(5692), -80.0, 'column 106\'s line'); m(5700, C('1101'), G(5692), -70.0, '1101\'s line')
for x in range(-60, 70, 10):
    no = 5701 if x % 20 == 0 else 5702
    tgt = {-60: 2739, -50: 2740, -40: 2740, -30: 2740, -20: 2741, -10: 2741, 0: 2554, 10: 2742, 20: 2742, 30: 2743, 40: 2743, 50: 2744, 60: 2744}[x]
    m(no, C(ICOL_N[x]) if x in ICOL_N else G('N1100', x), G('O50'), float(x), 'its wall column\'s line')
m(5700, C('1108'), G(5694), 70.0, '1108\'s line'); m(5699, G('N1100', 80), G(5694), 80.0, '154\'s line'); m(5331, C('1109'), C('509'), 90.0, '1109 / 509\'s line')
m(5692, C('500'), C('501'), -40.0, '500\'s row ("143\'-7"")'); m(5694, C('508'), C('509'), -40.0, '509\'s row')
for z, no, wc in [(-70, 5708, '451'), (-60, 5675, '448'), (-50, 5708, '445')]: m(no, C(wc), G(5698), float(z), f'column {wc}\'s line')
m(5676, C('442'), C('500'), -40.0, '442 / 500\'s line')
for z, no, wc in [(-70, 5680, '209'), (-60, 5329, '212'), (-50, 5680, '215')]: m(no, G(5331), C(wc), float(z), f'column {wc}\'s line')
m(5681, C('509'), C('218'), -40.0, '509 / 218\'s line')

# --- the west and east bands (z -40 .. 40) -------------------------------------------------------------------------------------------
WB = {-30: (5580, '439', 2733), -20: (5568, '436', 2732), -10: (5704, '433', 2732), 0: (5709, '430', 2708), 10: (5704, '427', 2730), 20: (5568, '424', 2730), 30: (5580, '421', 2729)}
for z, (no, wc, tgt) in WB.items(): m(no, C(wc), G(tgt), float(z), f'column {wc}\'s line ("{103.583 - z:.0f}\'-7"" less 7")'.replace(' less 7"', ''))
for z0, z1 in [(-40, -30), (-30, -20), (20, 30), (30, 40)]:
    m(5337, G(5692 if z0 == -40 else WB[z0][0], z0), G(5692 if z1 == 40 else WB[z1][0], z1), E(187, 7), '"187\'-7""')
m(5332, G(5580, -30), G(5568, -20), E(203, 9), '"203\'-9""')
for z0, z1, n0, n1 in [(20, 30, 5568, 5580), (30, 40, 5580, 5676), (40, 50, 5676, 5708)]: m(5332, G(n0, z0), G(n1, z1), E(203, 3), '"203\'-3""')
EB = {-30: (5705, '221', 2738), -20: (5348, '224', 2737), -10: (5705, '227', 2737), 0: (5348, '230', 2708), 10: (5705, '233', 2735), 20: (5348, '236', 2735), 30: (5705, '239', 2734)}
for z, (no, wc, tgt) in EB.items():
    m(no, G(tgt), C(wc), float(z), f'column {wc}\'s line', btype=(467 if no == 5705 and z == 30 else None))
m(5332, G(5681), G(5705, -30), E(4, 3), '"4\'-3""'); m(5332, G(5705, -10), G(5348, 0), E(4, 3), '"4\'-3""')
m(5332, G(5705, -30), G(5348, -20), E(33, 1), '"33\'-1""'); m(5332, G(5705, 30), G(5345), E(32, 2), '"32\'-2""')

# --- south middle (z 40 .. 72.583) ------------------------------------------------------------------------------------------------------
m(5692, C('1000'), C('1001'), 40.0, '1000\'s row ("63\'-7"")'); m(5676, C('418'), C('1000'), 40.0, '418 / 1000\'s line')
m(5345, C('1008'), C('1009'), 40.0, '1009\'s row'); m(5335, C('1009'), C('242'), 40.0, '1009 / 242\'s line', btype=467)
m(5685, C('1000'), C('1200'), -90.0, '1000 / 1200\'s line'); m(5686, G(5692, 40.0), G('S1200', -80), -80.0, '354\'s line')
m(5687, C('1201'), G(5692, 40.0), -70.0, '1201\'s line')
for x in range(-60, 70, 10):
    no = 5688 if x % 20 == 0 else 5689
    tgt = {-60: 2745, -50: 2745, -40: 2746, -30: 2746, -20: 2747, -10: 2747, 0: 2968, 10: 2748, 20: 2748, 30: 2749, 40: 2749, 50: 2750, 60: 2750}[x]
    m(no, C(ICOL_S[x]) if x in ICOL_S else G('S1200', x), G('O100'), float(x), 'its wall column\'s line')
m(5687, C('1208'), G(5345), 70.0, '1208\'s line'); m(5334, C('1009'), C('1209'), 80.0, '1009 / 1209\'s line')
GS = [('1200', '1201', 5690)] + [(ICOL_S[x], ICOL_S[x + 20], 5693) for x in range(-70, 70, 20)] + [('1208', '1209', 5346)]
for c0, c1, no in GS: m(no, C(c0), C(c1), S(31, 0), '"31\'-0"" (the 1200 row)', tag='S1200')
for z, no, wc in [(50, 5708, '415'), (60, 5675, '412'), (70, 5708, '409')]: m(no, C(wc), G(5685), float(z), f'column {wc}\'s line')
for z, no, wc in [(50, 5339, '245'), (60, 5336, '248'), (70, 5339, '251')]:
    m(no, G(5334), C(wc), float(z), f'column {wc}\'s line', btype=(467 if (no == 5339 and z == 50) else None))

# --- south band: the 1200 girders to the wall ------------------------------------------------------------------------------------------
SJ = {-90: (5682, '357'), -80: (5683, '354'), -70: (5684, '351'), -60: (5683, '348'), -50: (5684, '345'), -40: (5683, '342'), -30: (5684, '339'),
      -20: (5683, '336'), -10: (5684, '333'), 0: (5683, '330'), 10: (5684, '327'), 20: (5683, '324'), 30: (5684, '321'), 40: (5683, '318'),
      50: (5684, '315'), 60: (5683, '312'), 70: (5684, '309'), 80: (5343, '306')}
for x, (no, wc) in SJ.items():
    m(no, C(ICOL_S[x]) if x in ICOL_S else G('S1200', x), C(wc), float(x), f'column {wc}\'s line',
      cover=((10 * IN, 0.5 * IN, 20.0) if no == 5343 else None))
for z, no, wc in [(80, 5675, '406'), (90, 5674, '403'), (96.667, 5673, '401')]: m(no, C(wc), G(5682), z, f'column {wc}\'s line')
m(5672, C('359'), G(5673, 'S'), E(200, 3), '"200\'-3"" (359\'s line)')
for z in (80, 90):
    m(5332, G(5682), G(5683, -80), float(z), f'with 5675 / 5674 on {z:+g}'); m(5332, G(5683, -80), G(5684, -70), float(z), f'with 5675 / 5674 on {z:+g}')
for x0, x1, z, txt in [(-50, -40, S(7, 11), '7\'-11"'), (-40, -30, S(7, 11), '7\'-11"'), (-10, 0, S(7, 11), '7\'-11"'), (0, 10, S(7, 11), '7\'-11"'),
                       (10, 20, S(4, 7), '4\'-7"'), (20, 30, S(4, 7), '4\'-7"'), (30, 40, S(7, 11), '7\'-11"'), (40, 50, S(7, 11), '7\'-11"'),
                       (70, 80, S(7, 11), '7\'-11"')]:
    m(5332, G(SJ[x0][0], x0), G(SJ[x1][0], x1), z, f'"{txt}"')
m(5332, G(5343), G('5674S'), S(7, 11), '"7\'-11""')
m(5336, G(5343), C('254'), 80.0, '254\'s line'); m(5341, G(5343), C('257'), 90.0, '257\'s line')
m(5674, C('303'), G(5341), 90.0, '303\'s line ("13\'-7"")', tag='5674S')
m(5342, G('5674S'), C('259'), S(6, 11), '"6\'-11"" (259\'s line)'); m(5672, C('301'), G(5342), E(6, 11), '"6\'-11"" (301\'s line)')
m(5332, G(5336, 80), G(5341), E(8, 7), '"8\'-7"" (SA-5 writes "8B92": 5332 is 8B13 in Book 5)')

# --- the core ----------------------------------------------------------------------------------------------------------------------------
ZN_O, ZN_I = S(146, 10), S(141, 8.75)            # north: the outer beams 6 1/4" off the columns' faces ("146'-10""), the inner "141'-8 3/4""
ZS_O, ZS_I = S(60, 4), S(65, 5.75)               # south: "60'-4"", "65'-5 3/4"" (circled)
CORE_ROW = ['1', '2', '3', '4', '5', '6', '7', '8']
for row, zo, zi, nos_o, nos_i in [('50', ZN_O, ZN_I, [2739, 2740, 2741, 2554, 2742, 2743, 2744], [2658, 2659, 2660, None, 2661, 2662, 2663]),
                                  ('100', ZS_O, ZS_I, [2745, 2746, 2747, 2968, 2748, 2749, 2750], [2664, 2665, 2666, None, 2667, 2668, 2709])]:
    ids = [f'50{k}' if row == '50' else f'100{k}' for k in CORE_ROW]
    for k in range(7):
        # v2.8.8 (the user: the splices "were actually merged when they should match the beams above them"): the 12WF79s run on past 502 / 503 / 506 / 507 (1002 / 1003 /
        # 1006 / 1007) on their 329A seats and are spliced to the 12WF65s 3'-0" beyond, in the 12WF65's bay (445A): SA-5's breaks, "3'-0" Typ." at 1007 (measured on
        # 7 of the 8, +-1/2"); as B2 and B1 above.  They had met at the columns' centres
        spl_ = {1: ids[1], 2: ids[2], 5: ids[5], 6: ids[6]}          # the joint k: between nos_o[k - 1] and nos_o[k]
        at_ = lambda q: X(CB[spl_[q]]['x'] + (3.0 if q in (1, 5) else -3.0))
        a = at_(k) if k in spl_ else ('b', ids[k]) if k else ('xo', ids[k])
        b = at_(k + 1) if k + 1 in spl_ else ('b', ids[k + 1]) if k < 6 else ('xo', ids[k + 1])
        m(nos_o[k], a, b, zo, f'the core\'s outer {"north" if row == "50" else "south"} line ("{"146\'-10" if row == "50" else "60\'-4"}"")', tag=f'O{ids[k]}', ax=0)
        # v2.5.6: beside the gap at 504 (1004) the inner beam is Book 5's 220A there: the 16B31 passing the box column's face (its 5 1/2"
        # flange's edge on the face), its end at the column's centre line (6-AB1-27, as at 603 / 903), not on the face.  At 505 (1005) the
        # 220A beam is 6 1/2" wide (12WF27, 16 x 6 1/2 BU): beside the column its flange would cut 1/2" into it, so it stays on the face
        # (left bare: 220A draws no end on a face; asked)
        bes = lambda no: no in (2660, 2666)
        # (the 16B31's flange is 5.525" (the Manual): on the string its edge is 1/64" into 504's / 1004's plate; moved 1/32" off the column,
        # inside the string's precision)
        if nos_i[k]: m(nos_i[k], ('b', ids[k]) if k and not nos_i[k - 1] and bes(nos_i[k]) else C(ids[k]),
                       ('b', ids[k + 1]) if k < 6 and not nos_i[k + 1] and bes(nos_i[k]) else C(ids[k + 1]),
                       zi + ((IN / 32 if row == '50' else -IN / 32) if bes(nos_i[k]) else 0.0), f'the inner line ("{"141\'-8 3/4" if row == "50" else "65\'-5 3/4"}"")', shape=('BU16x6.5' if nos_i[k] == 2667 else None))
m(2702, G(2683), G(2684), ZN_I, 'the inner line ("141\'-8 3/4""), between 2683 and 2684')
m(2702, G(2699), G(2706), ZS_I, 'the inner line ("65\'-5 3/4""), between 2699 and 2706')
# the west and east lines (columns 501 .. 1001, 508 .. 1008)
m(2733, C('501'), C('601'), (E(169, 4), E(169, 8)), '"169\'-4"" at 501, "169\'-8"" at 601 (two strings: from one to the other)')
m(2732, C('601'), C('701'), E(169, 7.5), '"169\'-7 1/2"" (701\'s centre line)')
m(2708, C('701'), C('801'), E(169, 2), '"169\'-2"" (+4)', top=UP4)
m(2730, C('801'), C('901'), E(169, 8), '"169\'-8" CL col."')
m(2729, C('901'), C('1001'), (E(169, 8), E(169, 4)), '"169\'-8"" / "169\'-4"" (two strings)')
m(2738, C('508'), C('608'), (E(37, 10), E(37, 6)), '"37\'-10"" at 508, "37\'-6"" at 608 (two strings)')
m(2737, C('608'), C('708'), E(37, 6.5), '"37\'-6 1/2" CL col."')
m(2708, C('708'), C('807'), E(38, 0), '"38\'-0"" (+4)', top=UP4)
m(2735, C('807'), C('908'), E(37, 6.5), '"37\'-6 1/2"" (807 / 908\'s centre line)')
m(2734, C('908'), C('1008'), (E(37, 6), E(37, 10)), '"37\'-6"" / "37\'-10"" (two strings)')
# 500 - 600
m(2548, G(2658), G(2617), E(162, 3.5), '"162\'-3 1/2""'); m(2614, C('502'), C('602'), E(149, 3), '"149\'-3"" (502\'s centre line)')
m(2700, C('503'), C('603'), E(128, 4.5), '"128\'-4 1/2" CL beam"')
m(91, G(2660), G(2619), E(117, 9), '"117\'-9""', shape='BX16x5.5', bplate=S(134, 5.5))
m(2683, G('O504'), G(2688), E(106, 7), '"106\'-7"" ("108\'-2"" is 504\'s centre line)')
m(2684, G('O504'), G(2688), E(100, 4.5), '"100\'-4 1/2"" (with 2685; "99\'-2"" is 505\'s centre line)')
m(2614, C('506'), C('606'), E(78, 10), '"78\'-10""'); m(2614, C('507'), C('607'), E(57, 11), '"57\'-11""')
# 20-A-1 (Book 20, 9-5-68, rev 10-9-68; SA-5's cloud at 503, revision 5): the pipe shaft east of 503, 8 x 1 7/8 [8.5 at (-6)
m(None, G('O503'), G(2660), E(118, 5), '20-A-1: 8[8.5 (-6) "118\'-5"", 20-AB-16 Det. B (15K) each end', top=REF - 6 * IN, shape='8CH8.5', back=-1, ref20='20-A-1', tag='20A1')
m(None, C('503'), G('20A1'), S(145, 6), '20-A-1: 8[8.5 (-6) "145\'-6"", 20-AB-16 Det. A (15K) at 503, Det. B at the other', top=REF - 6 * IN, shape='8CH8.5', back=1, ref20='20-A-1')
m(None, C('503'), G('20A1'), S(142, 0), '20-A-1: 8[8.5 (-6) "142\'-0"", 20-AB-16 Det. A (15K) at 503, Det. B at the other', top=REF - 6 * IN, shape='8CH8.5', back=-1, ref20='20-A-1')
# Y-Y at 508 (SA-5 section Y-Y): an L 5 x 3 x 3/8 across the tops of 2744 and 2663, 3/4" bolts, "40'-0"" and "41'-8""
YY = [E(41, 8), E(40, 0)]
# 600 row and 600 - 700
m(2617, C('601'), C('602'), S(129, 2), '602\'s row ("129\'-2""; 601 at "129\'-5 1/2"")'); m(2618, C('602'), C('603'), S(129, 2), '"129\'-2""')
m(2619, ('b', '603'), G(2754), S(126, 11.5), '"126\'-11 1/2"" (beside 603 / 604, 8 1/2" off their faces)', ax=0)
m(2688, C('604'), C('605'), S(129, 2.5), '"129\'-2 1/2""')
m(2620, C('605'), C('606'), S(129, 2), '"129\'-2""'); m(2621, C('606'), C('607'), S(129, 2), '"129\'-2""'); m(2622, C('607'), C('608'), S(129, 2), '607\'s row')
m(2609, G(2617), G(2711), E(162, 3.5), 'on 2548\'s line ("162\'-3 1/2"")'); m(2609, G(2617), G(2711), E(152, 6), '"152\'-6""')
m(2701, G(2609, 'W'), G(2609, 'E'), S(123, 5.5), '"123\'-5 1/2""')
m(2610, G(2618), C('702'), E(143, 11), '"143\'-11"" (702\'s centre line)'); m(2609, G(2618), G(2712), E(134, 11), '"134\'-11""')
m(2611, G(2619), G(2712), E(126, 1), '"126\'-1""'); m(2753, G(2619), C('703'), E(117, 0.5), '"117\'-0 1/2"" (to 703, 6" east of its centre line)')
m(2752, G(2753), G(2754), S(116, 6), '"116\'-6""'); m(2751, G(2753), G(2754), S(111, 7), '"111\'-7"" (+4)', top=UP4)
m(2754, G(2688), G(2616), E(106, 7), 'on 2683\'s line "106\'-7"" (SA-5\'s "107\'-10"" / "108\'-1 1/2"" are 604 / 704\'s centre lines)')
m(2685, G(2688), G(2616), E(100, 4.5), '"100\'-4 1/2""')
m(2629, G(2685), G(2613), S(127, 0.5), '"127\'-0 1/2"" (8B13; its number not written: Book 5\'s 8B13 2629, 17.4K / 17.4K, ASSUMED)')
m(3121, G(2685), G(2613), S(116, 1.5), '"116\'-1 1/2"" (9[13.4)', shape='9CH13.4', back=-1)
m(2613, G(2620), C('706'), E(89, 6.5), '"89\'-6 1/2""'); m(2609, G(2620), G(2713), E(81, 8), 'no string: on 2687\'s line "81\'-8"" across 2713 (measured 81\'-7 1/2" off 606\'s centre line), ASSUMED')
m(2609, G(2621), G(2713), E(73, 0), '"73\'-0""'); m(2610, G(2621), C('707'), E(63, 3), '"63\'-3"" (707\'s centre line)')
m(2609, G(2622), G(2714), E(55, 0), '"55\'-0""'); m(2609, G(2622), G(2714), E(46, 1), '"46\'-1""')
# 700 row, the elevator pits (+4), 800 beam line
Z7 = S(108, 8)                                    # "108'-8"": 2711 .. 2714 on 702 / 707's row
m(2711, C('701'), C('702'), Z7, '"108\'-8""', tag='R7a'); m(2712, C('702'), C('703'), Z7, '"108\'-8""', tag='R7b')
m(2713, C('706'), C('707'), Z7, '"108\'-8""', tag='R7c'); m(2714, C('707'), C('708'), Z7, '"108\'-8""', tag='R7d')
m(2645, C('705'), C('706'), S(108, 4), '"108\'-4""')
m(2616, C('704'), C('705'), S(107, 3), '"107\'-3"" (704\'s row)')
m(2695, C('703'), C('704'), S(108, 2.25), '"108\'-2 1/4"" (+4): SA-5 writes "2893(+4)" (Book 5\'s 2893 is a 16 x 8 BU; the user, v2.5.5: 2695, the 12WF50 '
  'from 703 (111A) to 704 (357A)); its string read "106\'-2 1/4"" in v2.5.1 (the scan\'s 6 / 8): 108\'-2 1/4" is the line SA-5 draws across 703\'s south part to 704\'s north edge', top=UP4, ax=0)
Z8 = S(95, 11.5)                                  # "95'-11 1/2"": 2715 .. 2718 beside the 800 columns
# (beside the 800 columns, 8" off their faces: framed into the north-south members that run from those columns' faces)
m(2715, G(2730), G(2725, E(143, 11)), Z8, '"95\'-11 1/2""', tag='R8a'); m(2716, G(2725, E(143, 11)), G(2726, E(117, 9)), Z8, '"95\'-11 1/2""', tag='R8b')
m(2641, G(2726, E(117, 9)), G(2655), Z8, '"95\'-11 1/2""', tag='R8c'); m(2642, G(2655), G(2727, E(89, 0.5)), Z8, '"95\'-11 1/2""', tag='R8d')
m(2717, G(2727, E(89, 0.5)), G(2728, E(63, 3)), Z8, '"95\'-11 1/2""', tag='R8e'); m(2718, G(2728, E(63, 3)), G(2735), Z8, '"95\'-11 1/2""', tag='R8f')
PIT = [  # (no, x, how): between the 700 row and the 800 beam line
    (2691, E(165, 6), 'witness "165\'-6"" on 2715'), (2687, E(162, 3.5), '"162\'-3 1/2""'), (2687, E(151, 9), 'no string: as 2687 "55\'-5"" across the tower\'s centre line (measured 151\'-7"), ASSUMED'),
    (2691, E(148, 7), 'witness "148\'-7"" on 2715'), (2691, E(139, 3), 'witness "139\'-3"" on 2716'), (2687, E(136, 1), '"136\'-1""'),
    (2687, E(124, 11), 'witness "124\'-11"" on 2716'), (2691, E(121, 9), '"121\'-9""'),
    (2691, E(85, 5), 'no string: as 2691 "121\'-9"" across the centre line (measured 85\'-8"), ASSUMED'), (2687, E(81, 8), '"81\'-8""'),
    (2687, E(71, 1), '"71\'-1""'), (2691, E(67, 11), 'no string: as 2691 "139\'-3"" across the centre line (measured 67\'-9"), ASSUMED'),
    (2691, E(58, 7), '"58\'-7""'), (2687, E(55, 5), '"55\'-5""'), (2687, E(44, 10), 'witness "44\'-10"" on 2714'), (2691, E(41, 8), 'witness "41\'-8"" on 2718')]
for no, x, how in PIT:
    m(no, G('R7'), G('R8'), x, how + (' (+4)' if no == 2691 else ''), top=(UP4 if no == 2691 else TYP), btype=(445 if no == 2691 else None))
# beside 702 / 802 and 707 / 806, 2'-0" apart (the columns' faces): 12WF50 2690 (+4)
for x, how in [(round(2 * CB['702']['x'] - E(142, 8), 4), 'no string legible: the mirror of "142\'-8"" about 702\'s centre line (the plan draws the pair on its two faces), ASSUMED'), (E(142, 8), '"142\'-8""')]:
    m(2690, C('702'), C('802'), x, how + ' (+4)', top=UP4)
for x, how in [(E(64, 3), '"64\'-3""'), (E(62, 3), 'no string legible: 2\'-0" east of "64\'-3"" (measured 62\'-1 1/2"), ASSUMED')]:
    m(2690, C('707'), C('806'), x, how + ' (+4)', top=UP4)
m(2690, C('703'), C('803'), E(118, 4), '"118\'-4"" (SA-5\'s number here "3084"? read as 2690, the 12WF50 (+4) of this band)', top=UP4)
m(2694, C('703'), C('803'), E(117, 1), '"117\'-1""')
m(2696, G(2616), G(2641, Z8), E(106, 7), 'on 2683\'s line "106\'-7""'); m(2697, C('705'), C('804'), E(99, 2), '"99\'-2"" (705 / 804\'s centre line)')
m(2698, C('706'), C('805'), E(89, 7), '"89\'-7""'); m(2601, C('706'), C('805'), E(88, 6), '"88\'-6"" (+4)', top=UP4)
m(2701, G(2697), G(2698), S(101, 7.5), '"101\'-7 1/2""')
# 800 - 900
m(2725, G(2720), C('802'), E(143, 11), '"143\'-11"" (802\'s centre line)'); m(2726, G(2721), C('803'), E(117, 9), '"117\'-9""')
m(2655, C('804'), G(2722), (E(99, 2), E(99, 4)), '"99\'-2"" at 804 / "99\'-4" CL col" at 905 (two strings); v2.5.8: its south end on 2722 over 905 (SA-5 draws it down to the "80\'-2 1/2"" line, Book 5 307A: 6-AB1-114 plan, the beam framing onto the one passing the column)')
m(2727, G(2722), C('805'), E(89, 0.5), '"89\'-0 1/2"" (805\'s centre line)'); m(2728, G(2723), C('806'), E(63, 3), '"63\'-3"" (806\'s centre line)')
m(2704, G('R8a'), G(2719), E(162, 3.5), 'on 2548\'s line (no string)'); m(2704, G('R8a'), G(2719), E(153, 1), '"153\'-1""')
m(2704, G('R8b'), G(2720), E(134, 11), '"134\'-11""'); m(2693, G('R8b'), G(2721), E(126, 1), '"126\'-1"" (v2.6.1: read "126\'-11"" before; SCA-5 draws the two small openings by 903 each side of its 8" casing, "128\'-8"" | 8" | 8"; SA-6 has its own 2693 on "126\'-1"")')
m(2689, G(2641, Z8), G(2721), -4.2505, '904\'s centre line (v2.5.12, the B3 review: SA-5 draws 2689 on it and SCA-5 cases it there; Book 5\'s 310A frames it into 2721 over 904; the "106\'-7"" witness on 2641 is 2696\'s line, north of the row)'); m(2703, G('R8e'), G(2722), 24.1665, '906\'s centre line (v2.5.12, the B3 review: SA-5 draws 2703 on it, onto 2722\'s end over 906, and SCA-5 cases it there; the "84\'-10"" tick under 2717 is not 2703\'s line)')
m(2704, G('R8e'), G(2723), E(71, 4), '"71\'-4""'); m(2704, G('R8f'), G(2724), E(54, 8), '"54\'-8""'); m(2704, G('R8f'), G(2724), E(46, 1), '"46\'-1""')
# 900 row
Z9 = S(78, 0)                                     # "78'-0"": 902 / 903, 906 / 907's row
m(2719, C('901'), C('902'), Z9, '902\'s row ("77\'-8 1/2"" is 901\'s)'); m(2720, C('902'), C('903'), Z9, '"78\'-0""')
# v2.5.8 (the user, on v2.5.7: "it has 2721 and 2722 at each end ... those two are mounted to the column and then their ends hold up
# 2707"): SA-5 draws 2721, 2707 and 2722 on one line, "80'-2 1/2"", 8 1/2" north of 903 - 906's faces ("78'-7"" is 905's centre line, not
# 2707's).  2721 passes 904 (310A, 2689 framing in over 904's centre line: v2.5.12) and runs on past 2699's line to a break in the drawn line 8" east of it; 2722 passes 905 (307A)
# and runs west past 2706's line; 2707 hangs between their ends on 436A web splices.  The breaks measured on the scan at about -2'-4" and
# +3'-0" (+-4"); 2722's end set 8" west of 2706's line as 2721's is east of 2699's (v2.5.8 had 2689 on that line too) (ASSUMED: 3'-0" would put the splice on 2706's angle)
X_E1, X_E2 = round(-3.0003 + 8 * IN, 4), round(3.1663 - 8 * IN, 4)
m(2721, ('b', '903'), X(X_E1), S(80, 2.5), '"80\'-2 1/2"" (beside 903, past 904, to the splice 8" past 2699\'s line)', ax=0)
m(2707, X(X_E1), X(X_E2), S(80, 2.5), '"80\'-2 1/2"" (2721 / 2722\'s line, between their ends: 436A splices)', ax=0)
m(2722, X(X_E2), ('b', '906'), S(80, 2.5), '"80\'-2 1/2"" (from the splice 8" west of 2706\'s line, past 905, beside 906)', ax=0)
m(2723, C('906'), C('907'), Z9, '"78\'-0""'); m(2724, C('907'), C('908'), Z9, '907\'s row ("77\'-8 1/2"" is 908\'s)')
# 900 - 1000
m(2548, G(2719), G(2664), E(162, 3.5), '"162\'-3 1/2""')
m(2615, C('902'), C('1002'), (E(149, 9), E(149, 3)), '"149\'-9"" at 902 / "149\'-3"" at 1002 (two strings)')
m(2705, C('903'), C('1003'), E(128, 4), '"128\'-4"" (1003\'s centre line; "128\'-3"" is 903\'s)')
m(93, G(2721), G(2666), E(117, 9), '"117\'-9""', shape='BX16x5.5', bplate=S(72, 8.5))
m(2699, G(2721), G('O1004'), E(106, 7), '"106\'-7"" ("108\'-0"" is 1004\'s centre line)')
m(2706, G(2722), G('O1004'), E(100, 5), '"100\'-5"" (beside 905\'s west face to 2722, v2.5.8)')
m(2736, G(2706), G(2731), S(76, 2.5), '"76\'-2 1/2"" (+4)', top=UP4); m(2692, G(2706), G(2731), S(72, 0.5), '"72\'-0 1/2"" (+4)', top=UP4)
m(2731, G(2722), G(2667), E(89, 6), '"89\'-6"" (18 x 4 BU)', shape='BU18x4b')
m(2550, C('906'), C('1006'), E(78, 10), '"78\'-10"" ("79\'-5"" / "78\'-11"" are 906 / 1006\'s centre lines)')
m(2615, C('907'), C('1007'), (E(58, 5), E(57, 11)), '"58\'-5"" at 907 / "57\'-11"" at 1007 (two strings)')
# 20-A-2 (Book 20, 7-17-68 .. 11-20-68; SA-5's cloud at 1003): the member over the post, "120'-1"", two 10WF21 (-5) into it
m(None, G(2666), G('O1003'), E(120, 1), '20-A-2: the member over the 6" post at "120\'-1"": 8I23.0 (-5) (the user\'s read of 20-A-2, v2.5.5); '
  '20-AB-16 Det. B (30K) each end', top=REF - 5 * IN, shape='8I23.0', ref20='20-A-2', tag='S2post')
m(None, C('1003'), G('S2post'), S(64, 10), '20-A-2: 10WF21 (-5) "64\'-10"", 20-AB-16 Det. A (30K) at 1003, Det. B into the post\'s member', top=REF - 5 * IN, shape='10WF21', ref20='20-A-2')
m(None, C('1003'), G('S2post'), S(61, 7), '20-A-2: 10WF21 (-5) "61\'-7"", 20-AB-16 Det. A (30K) at 1003, Det. B into the post\'s member', top=REF - 5 * IN, shape='10WF21', ref20='20-A-2')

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
    if k in ('c', 'b', 'xo'): c = CB[e[1]]; return (c['x'], c['z'])
    return None
def tagged(key):
    return [d for d in members if d.get('tag') == key or d.get('tag', '').startswith(key) or d['no'] == key]

# first pass: members whose ends are columns give their axis directly; the rest follow from the line they lie on
for d in members:
    pa, pb = rough(d['a']), rough(d['b'])
    if pa and pb: d['ax'] = 0 if abs(pb[0] - pa[0]) > abs(pb[1] - pa[1]) else 1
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
    if e[0] in ('c', 'b', 'xo'):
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
        if oe[0] in ('c', 'b', 'xo'): c = CB[oe[1]]; ref = (c['x'], c['z'])[ax]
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
        elif e[0] == 'b':
            E_[end] = dict(to='beside', id=e[1])          # its web butts on the column's centre line (a side connection)
        elif e[0] == 'xo':
            c = CB[e[1]]; r = box(c)
            p[ax] = round(r[ax] if sgn < 0 else r[2 + ax], 4); E_[end] = dict(to='beside', id=e[1], at='outer face')
        elif e[0] == 'g':
            g = target(d, end); G_ = sh(g['shape']); wc, side = web(g, lat)
            face = wc - sgn * G_['tw'] / 2
            # flanges on the approach side? (a channel's back is flat)
            flanged = side == 0 or side == -sgn
            gt, gb = g['top'], g['top'] - G_['d']; top, bot = d['top'], d['top'] - S_['d']
            hits = flanged and (top > gt - G_['tf'] + 1e-4 or bot < gb + G_['tf'] - 1e-4)
            if kind(d) == 'box' and hits:
                face = wc - sgn * (G_['bf'] - G_['tw'] / 2 if side else G_['bf'] / 2)     # a box: to the flange's tip (a channel is coped, v2.5.4)
            gsk = abs(g['p0']['b'][1 - g['ax']] - g['p0']['a'][1 - g['ax']]) / max(1e-6, abs(g['p0']['b'][g['ax']] - g['p0']['a'][g['ax']]))
            p[ax] = round(face - sgn * (S_['bf'] / 2 * (skew + gsk)), 4); relat(d, p)
            E_[end] = dict(to='beam', id=g['no'], gi=g['i'], flanged=flanged, gskew=gsk, approach_flanges=G_['bf'] - G_['tw'] / 2 if side else G_['bf'] / 2)
        elif e[0] == 'x':
            E_[end] = dict(to='free')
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
             if r else None)
    o = dict(no=d['no'], shape=d['shape'], a=[round(v, 4) for v in d['p']['a']], b=[round(v, 4) for v in d['p']['b']], top=round(d['top'], 4),
             src=f'SA-5 rev 5 {"beam " + str(d["no"]) if d["no"] else "(no number)"} ({d["shape"]}{", (+4)" if abs(d["top"] - UP4) < 1e-6 else ""}): {d["src"]}',
             sched=sched, ends=d['ends'], pl=None)
    if d['shape'].startswith('BX'):
        o['kind'] = 'box'; o['box'] = dict(recess_top=0.5 * IN, recess_bot=1.25 * IN, pl1=[4 * IN, 0.375 * IN], pl2=[16 * IN, 0.75 * IN],
                                           src='5-AB2-2 type 200: PL2 16 x 3/4 sides, PL1 4 x 3/8 between them, 1/2" down from the top, 1 1/4" up from the bottom')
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
    out_m.append(o)
# Y-Y: the two angles on the tops of 2744 and 2663
g1 = next(d for d in members if d['no'] == 2744); g2 = next(d for d in members if d['no'] == 2663)
# (v2.5.3, the user's Y-Y section: the 3" leg flat across both beams' top flanges, out to their outer flange edges, 3/4" bolts through
# the flanges; the 5" leg down between the beams, cut short of the flanges' tips; each angle's 5" leg on its outer side: ASSUMED)
z0g, z1g = g1['p']['a'][1], g2['p']['a'][1]
bf1, bf2 = sh('12WF79')['bf'], sh('12WF27')['bf']
angles = [dict(x=x, side=sd, top=TYP, flat=[z0g - bf1 / 2, z1g + bf2 / 2], down=[z0g + bf1 / 2 + 0.5 * IN, z1g - bf2 / 2 - 0.5 * IN],
               leg=[3 * IN, 5 * IN], t=0.375 * IN,
               src=f'SA-5 section Y-Y: L 5 x 3 x 3/8 at "{t}": the 3" leg flat on the top flanges of 2744 and 2663 (out to their outer edges, 3/4" bolts '
                   f'with the connections), the 5" leg down between the beams, cut 1/2" short of their flanges\' tips; the 5" leg on the angle\'s {"west" if sd < 0 else "east"} side (ASSUMED)')
          for x, t, sd in zip(YY, ['41\'-8"', '40\'-0"'], (-1, 1))]

# ---------------------------------------------------------------- v2.6.1: the (+4) members' ends (6-AB2-123 472A - G; 5-AB2-33 type 445)
# 472A - E, G: the beam stands over the girder's top ("(+4)" over the floor, the girder at -4"): its top flange and the web under it cut
# away at the girder ("8"" 472A, "6"" 472C, 9" type 445's left end, off the girder's centre line), a 1/2" plate on the cut's edge, from the
# girder's web to 6" past the cut, where it is slotted over the web (drawn as two halves), 1/8" under the girder's top flange.
# 472F, type 445's right end: the top cut away 2'-6" back from the support, PL 8 x 5/8 its new top, 10" over the beam's bottom (which comes
# to the typical beams' tops: the floor runs over it), from 6 1/2" off the support to 10" past the cut; PL 6 x 3/8 under the bottom flange.
END472 = {'472A': 8.0, '472B': 8.0, '472C': 6.0, '472D': 6.0, '472E': 9.0}      # (B / D: not dimensioned, as their pair's A / C: ASSUMED)
plates = []
def slab_(ax, u0, u1, v0, v1, e0, e1, src, g):
    lo, hi = [0, e0, 0], [0, e1, 0]; k, l = (0, 2) if ax == 0 else (2, 0)
    lo[k], hi[k] = sorted((u0, u1)); lo[l], hi[l] = v0, v1
    plates.append(dict(lo=[round(v, 4) for v in lo], hi=[round(v, 4) for v in hi], g=g, src=src, tag=g + ':endPL'))
for i, o in enumerate(out_m):
    if not o['sched']: continue
    S_ = sh(o['shape']); ax = 0 if abs(o['b'][0] - o['a'][0]) > abs(o['b'][1] - o['a'][1]) else 1
    for end in ('a', 'b'):
        det = o['sched']['left' if end == 'a' else 'right']; e = o['ends'][end]
        if e.get('to') != 'beam' or not (det in END472 or det == '472F'): continue
        gm = members[e['gi']]; G_ = sh(gm['shape']); u = o[end][ax]; sg = 1 if o['b' if end == 'a' else 'a'][ax] > u else -1
        lat = o[end][1 - ax]; cl = u - sg * G_['tw'] / 2; under = gm['top'] - G_['tf']; tag = f'conn:{o["no"]}{end}:{i}'
        at = lambda inch: cl + sg * inch * IN
        bot = o['top'] - S_['d']; hw = S_['tw'] / 2
        if det == '472F':
            ptop = bot + 10 * IN; wtop = under - 0.5 * IN; cut = 30.0
            s8 = f'{o["no"]} ({o["shape"]}) right end, 5-AB2-33 type 445 / 6-AB2-123 472F: PL 8 x 5/8, its top 10" over the beam\'s bottom, from 6 1/2" off the support to 10" past the 2\'-6" cut (slotted over the web there)'
            slab_(ax, at(6.5), at(cut), lat - 4 * IN, lat + 4 * IN, ptop - 0.625 * IN, ptop, s8, tag)
            for sd in (-1, 1): slab_(ax, at(cut), at(cut + 10), min(lat + sd * hw, lat + sd * 4 * IN), max(lat + sd * hw, lat + sd * 4 * IN), ptop - 0.625 * IN, ptop, s8, tag)
            slab_(ax, at(6.5), at(cut), lat - hw, lat + hw, wtop, ptop - 0.625 * IN, f'{o["no"]} right end, type 445: the web up to the PL 8 x 5/8', tag)
            slab_(ax, at(6.5), at(cut + 10), lat - 3 * IN, lat + 3 * IN, bot - 0.375 * IN, bot, f'{o["no"]} right end, 5-AB2-33 type 445: PL 6 x 3/8 under the bottom flange', tag)
        else:
            cut = END472[det]; ptop = under - 0.125 * IN; wtop = ptop - 0.5 * IN
            s2 = f'{o["no"]} ({o["shape"]}) {"left" if end == "a" else "right"} end, 6-AB2-123 {det}: the 1/2" PL on the cut web\'s edge, from the girder\'s web to 6" past the cut {cut:.0f}" off its centre line (slotted over the web there), 8" wide (scaled off section a-a: ASSUMED)'
            slab_(ax, at(G_['tw'] / 2 / IN + 0.6), at(cut), lat - 4 * IN, lat + 4 * IN, wtop, ptop, s2, tag)
            for sd in (-1, 1): slab_(ax, at(cut), at(cut + 6), min(lat + sd * hw, lat + sd * 4 * IN), max(lat + sd * hw, lat + sd * 4 * IN), wtop, ptop, s2, tag)
        e['tf'] = round(abs(at(cut) - u), 4); e['cope_top'] = round(o['top'] - wtop, 4)
        e['note'] = f'{det}: the top flange cut {cut:.0f}" off the girder\'s centre line' 

# ---------------------------------------------------------------- the connections (Book 6 / Book 20; tools/plans/connections.py), v2.5.4
import connections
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
    cm.append(q)
conns = connections.build(cm, [], sh, axis_, CB, col_face, extra=dict(k=KIN, x73=1e9, span=col_span))
# ---------------------------------------------------------------- v2.12.6: 348A / B, 349A (6-AB1-155 / 156 and their schedules .1): the two beams along the
# column's face run on before its side plates to the web of the beam framing in between them, each on one angle T L 4 x 4 x 3/8 x 0'-9" (on the side away from
# the column: "bolts L each leg", through that web shared by the pair), their flanges coped at its flanges; PL V 7/8 under each bottom flange (C.P. to the side
# plate's edge, 2 - 3/4") and PL R 2 1/2 x 7/8 on each top flange (C.P. to the edge, 1/2 to the flange), both 8" long from B 2" past the column's side.
# (Until then the beams stopped at the column's sides, their angles against nothing.)
def beams349():
    P, Bo = conns['parts'], conns['bolts']; ends = {}
    for i, o in enumerate(out_m):
        for e, k in (('a', 'left'), ('b', 'right')):
            if o['sched'] and o['sched'][k] in connections.ANG34 and axis_(o) == 0 and o['ends'][e]['to'] == 'col': ends.setdefault(o['ends'][e]['id'], []).append((i, e))
    for cid, lst in ends.items():
        c = CB[cid]; r = piece(CORE_P[cid], 273); z0 = c['z'] + math.copysign(max(r['D'], r['W2']) / 2 * IN, -c['z']); away = math.copysign(1, -c['z']); half = r['B'] / 2 * IN     # z0: the side plates' edge; away: from the column
        gi, ge = next((j, f) for j, q in enumerate(out_m) for f in 'ab' if axis_(q) == 1 and q['ends'][f].get('to') == 'col' and q['ends'][f].get('id') == cid and abs(q[f][1] - z0) < .4 and abs(q[f][0] - c['x']) < .5)
        G = out_m[gi]; Gs = sh(G['shape']); gt, gb = G['top'], G['top'] - Gs['d']; ga, gz = G['a'], G['b']; sl = (gz[0] - ga[0]) / (gz[1] - ga[1])
        Q = next(p for p in P if p['g'] == f'm{gi}{ge}' and p['tag'].endswith(':seatPL')); n_, db, txt = connections.ANG34[out_m[lst[0][0]]['sched']['left' if lst[0][1] == 'a' else 'right']]
        em = gt - Gs['d'] / 2; rows_ = [em + (k - 1) * 3 * IN for k in range(3)]; det = txt.split('detail ')[1].split(' ')[0]; ref_ = txt.split(' detail')[0]; web = {}
        for i, e in lst:
            o = out_m[i]; S_ = sh(o['shape']); oth = o['b' if e == 'a' else 'a']; sg = 1 if o[e][0] > oth[0] else -1; lat = o[e][1]; top, bot = o['top'], o['top'] - S_['d']; g = f'm{i}{e}'
            face = ga[0] + (lat + away * 2 * IN - ga[1]) * sl - sg * Gs['tw'] / 2; o[e][0] = round(face - sg * .5 * IN, 4); xe = o[e][0]                    # (the web's near face; the end 1/2" off it)
            fl = Gs['bf'] / 2 - Gs['tw'] / 2; deep = bot < gb - IN; b_ = max(fl, sg * (face - (Q['lo'][0] if sg > 0 else Q['hi'][0]))) if deep else fl
            en = dict(to='beam', id=G['no'], gi=gi, girder_top=gt, girder_bot=gb, tf=round(fl, 4), bf=round(b_, 4), cope_top=round(max(0, top - (gt - Gs['tf'])) + .5 * IN, 4),
                      cope_bot=round(max(0, gb + Gs['tf'] - bot) + .5 * IN, 4), at=cid, note=f'{det}: before {cid}, to the web of {G["no"]}'); o['ends'][e] = en
            t0 = abs(c['x'] - sg * (half + .25 * IN) - oth[0]) if e == 'b' else 0.0; L_ = abs(o['b'][0] - o['a'][0])
            if (lat - z0) * away < S_['bf'] / 2 + .25 * IN: o.setdefault('fcuts', []).append(dict(t0=round(t0, 4), t1=round(L_ if e == 'b' else abs(c['x'] - sg * (half + .25 * IN) - xe), 4), side=-away, keep=round((lat - z0) * away - .125 * IN, 4)))
            P[:] = [p for p in P if p['g'] != g]; Bo[:] = [b for b in Bo if b['g'] != g]
            k = 'left' if e == 'a' else 'right'; h = f'{o["no"]} ({o["shape"]}) {k} end, Book 5 support {det}: {ref_} detail {det} (the beam before the column, to the web of {G["no"]}): '; tag = f'conn:{o["no"]}{e}'
            def bx(x0, x1, z_0, z_1, e0, e1, what, t): P.append(dict(lo=[round(min(x0, x1), 5), round(e0, 5), round(min(z_0, z_1), 5)], hi=[round(max(x0, x1), 5), round(e1, 5), round(max(z_0, z_1), 5)], g=g, src=h + what, tag=f'{tag}:{t}'))
            wz = lat + away * S_['tw'] / 2; t = 3 / 8 * IN; T_ = f'angle T L 4 x 4 x 3/8 x 0\'-9", 3 - {"7/8" if db == .875 else "3/4"}" A325 @ 3" each leg'
            fT = face - sg * abs(sl) * 2.1 * IN      # (2615 runs a little off square: the leg clear of its web)
            bx(fT, fT - sg * t, wz, wz + away * 4 * IN, em - 4.5 * IN, em + 4.5 * IN, T_, 'angle'); bx(fT - sg * t, fT - sg * 4 * IN, wz, wz + away * t, em - 4.5 * IN, em + 4.5 * IN, T_, 'angle')
            for y in rows_: Bo.append(dict(ax=2, p=[round(face - sg * 2.5 * IN, 5), round(y, 5)], c0=round(lat - away * S_['tw'] / 2, 5), c1=round(wz + away * t, 5), d=db, flat='y', g=g, src=h + T_))
            web[sg] = (g, h + T_, fT, wz)
            x0 = c['x'] - sg * (half + 2 * IN); x1 = x0 + sg * 8 * IN; edge = lat + away * S_['bf'] / 2
            tp = [p for p in P if p['g'] == f'm{gi}{ge}' and p['tag'].endswith('topPL')]; stop = lambda p, y0, y1: sg * min(sg * x1, sg * (p['lo'][0] if sg > 0 else p['hi'][0]) - .125 * IN) if p['lo'][1] < y1 - 1e-4 and p['hi'][1] > y0 + 1e-4 else x1
            xv = stop(Q, bot - 7 / 8 * IN, bot); xr = min((stop(p, top, top + 7 / 8 * IN) for p in tp), key=lambda v: v * sg, default=x1)
            bx(x0, xv, z0, edge, bot - 7 / 8 * IN, bot, 'PL V 7/8 under the bottom flange, 8" long from B 2" past the column, C.P. to its side plate, 2 - 3/4" (in the flange\'s outer half)', 'V')
            bx(x0, xr, z0, z0 + away * 2.5 * IN, top, top + 7 / 8 * IN, 'PL R 2 1/2 x 7/8 on the top flange, 8" long, C.P. to the side plate, 1/2 to the flange', 'R')
            gg = connections.gage(S_['bf'] / IN) if hasattr(connections, 'gage') else 3.5
            for q in (1.75, 4.75): Bo.append(dict(ax=1, p=[round(x0 + sg * q * IN, 5), round(lat + away * gg / 2 * IN, 5)], c0=round(bot - 7 / 8 * IN, 5), c1=round(bot + S_['tf'], 5), d=.75, flat='z', g=g, src=h + 'PL V, 2 - 3/4"'))
        # the beam between's own flange bolts straddle the two webs (1 5/8" each side), the rest on at 3"; its plates as long as that asks
        mine = [b for b in Bo if b['g'] == f'm{gi}{ge}' and b['ax'] == 1]; rz = sorted({round(b['p'][1], 4) for b in mine}, key=lambda v: v * away)
        nz = [lat - away * 1.625 * IN, lat + away * 1.625 * IN] + [lat + away * (4.625 + 3 * k) * IN for k in range(9)]
        if det == '349A': Bo[:] = [b for b in Bo if not (b['g'] == f'm{gi}{ge}' and b['ax'] == 1 and max(b['c0'], b['c1']) > gt)]                # (349A's schedule has no bolts K: angle U is welded, 5/16)
        for b in mine: b['p'][1] = round(nz[min(range(len(rz)), key=lambda k: abs(rz[k] - b['p'][1]))], 5)
        far = nz[len(rz) - 1] + away * 1.25 * IN
        for p in P:
            if p['g'] == f'm{gi}{ge}' and p['tag'].endswith(('seatPL', 'topPL')): k_ = 'hi' if away > 0 else 'lo'; p[k_][2] = round(max(p[k_][2] * away, far * away) * away, 5)
        ks = sorted(web); g, h, f0, wz = web[ks[-1]]; zb = wz + away * 2.5 * IN
        for y in rows_:
            a_ = web[1][2] - 3 / 8 * IN if 1 in web else f0 - Gs['tw']; b_ = web[-1][2] + 3 / 8 * IN if -1 in web else f0 + Gs['tw']
            Bo.append(dict(ax=0, p=[round(y, 5), round(zb, 5)], c0=round(a_, 5), c1=round(b_, 5), d=db, flat='y', g=g, src=h + ' (through both angles and the web between them)'))
    return sum(map(len, ends.values()))
def side357(no='2695', cid='704'):
    """v2.12.6: 357A (6-AB1-164): the beam runs on before both the column's flanges, to the far one's outer face: PL Q 7 1/2 x 1/2 under it (3 - 7/8" @ 3"), a PL P 7 1/2 x 1/2 x 1'-0" under each flange of the column;
    angle S 4 x 4 x 1/4 x 0'-6" upright in the corner of its web and the near flange's outer face, welded; the flange cut where it meets the column's"""
    i = next(j for j, o in enumerate(out_m) if o['no'] == int(no)); o = out_m[i]; g = f'm{i}b'; S_ = sh(o['shape']); W_ = WF[piece(CORE_P[cid], 273)['shape']]; c = CB[cid]; lat = o['b'][1]; top, bot = o['top'], o['top'] - S_['d']
    P, Bo = conns['parts'], conns['bolts']; P[:] = [p for p in P if p['g'] != g]; Bo[:] = [b for b in Bo if b['g'] != g]
    xs = (c['x'] - W_['d'] / 2 * IN, c['x'] + W_['d'] / 2 * IN); tf = W_['tf'] * IN; aw = 1 if lat > c['z'] else -1; tip = c['z'] + aw * W_['bf'] / 2 * IN; o['b'][0] = round(xs[1], 4); L_ = o['b'][0] - o['a'][0]
    if (lat - tip) * aw < S_['bf'] / 2: o.setdefault('fcuts', []).append(dict(t0=round(xs[0] - .5 * IN - o['a'][0], 4), t1=round(L_, 4), side=-aw, keep=round((lat - tip) * aw - .0625 * IN, 4)))
    src = f'{no} ({o["shape"]}) right end, Book 5 support 357A: 6-AB1-164 / 164.1 detail 357A (before {cid}\'s two flanges): '; tag = f'conn:{no}b'; o['ends']['b'] = dict(to='free', at=cid, what=f'before {cid}, to its far flange (357A)')
    def bx(x0, x1, z0, z1, e0, e1, w, t): P.append(dict(lo=[round(x0, 5), round(e0, 5), round(min(z0, z1), 5)], hi=[round(x1, 5), round(e1, 5), round(max(z0, z1), 5)], g=g, src=src + w, tag=f'{tag}:{t}'))
    bx(xs[0], xs[1], tip, tip + aw * 7.5 * IN, bot - .5 * IN, bot, 'Q 7 1/2 x 1/2, 3 - 7/8" @ 3"', 'seatPL')
    for x in (xs[0] + tf / 2, xs[1] - tf / 2): bx(x - .25 * IN, x + .25 * IN, tip, tip + aw * 7.5 * IN, bot - 12.5 * IN, bot - .5 * IN, 'P 7 1/2 x 1/2, 1\'-0" deep, under each flange of the column', 'stiffener')
    wz = lat - aw * S_['tw'] / 2; em = (top + bot) / 2; w = 'angle S 4 x 4 x 1/4 x 0\'-6" upright, welded to the web and the column\'s flange'
    bx(xs[0] - .25 * IN, xs[0], wz, wz - aw * 4 * IN, em - 3 * IN, em + 3 * IN, w, 'angle'); bx(xs[0] - 4 * IN, xs[0] - .25 * IN, wz, wz - aw * .25 * IN, em - 3 * IN, em + 3 * IN, w, 'angle')
    for k in (-3, 0, 3): Bo.append(dict(ax=1, p=[round((xs[0] + xs[1]) / 2 + k * IN, 5), round(lat + aw * 2 * IN, 5)], c0=round(bot - .5 * IN, 5), c1=round(bot + S_['tf'], 5), d=.875, flat='z', g=g, src=src + 'K 3 - 7/8" @ 3"'))
side357()
# 2703's left end on 2722's web just at its end by 906 (its own web 1/16" off it): one angle, on 2722's side
i_ = next(j for j, o in enumerate(out_m) if o['no'] == 2703); lat_ = out_m[i_]['a'][0]
conns['parts'][:] = [p for p in conns['parts'] if not (p['g'] == f'm{i_}a' and p['tag'].endswith(':angle') and p['lo'][0] > lat_)]
for b in list(conns['bolts']):
    if b['g'] != f'm{i_}a': continue
    if b['ax'] == 2 and b['p'][0] > lat_: conns['bolts'].remove(b)
    elif b['ax'] == 0: k_ = 'c1' if b['c1'] > b['c0'] else 'c0'; b[k_] = round(lat_ + sh('12WF36')['tw'] / 2, 5)
notes.append(f'{beams349()} beam ends before the box columns (348A / B, 349A) run to the web of the beam between them on angle T, PL V and PL R (v2.12.6)')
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

nos = sorted({d['no'] for d in members if d['no']})
notes.append(f'B3 (SA-5 rev 5): {len(members)} members, {len(nos)} numbers; Book 5 rows not on SA-5: {sorted(set(B5) - set(nos))}')
out = dict(level='B3', name='Sub-Level 2 framing (El 274), SA-5 rev 5', ref=REF, typ=TYP,
           shapes={k: dict(zip(('d', 'bf', 'tf', 'tw'), v)) for k, v in SH.items()},
           source='tools/plans/b3_framing.py (SA-5 rev 5; Book 5 5-AB1 / 5-AB2; Book 20 20-A-1, 20-A-2)',
           members=out_m, posts=[], angles=angles, conn_parts=conns['parts'] + plates, bolts=conns['bolts'], notes=notes)
p = os.path.join(ROOT, 'data', 'tower_a', 'b3_framing.json')
json.dump(out, open(p, 'w', newline='\n'), indent=1)
print(len(out_m), 'members;', len(nos), 'numbers'); [print(' ', n) for n in notes]
