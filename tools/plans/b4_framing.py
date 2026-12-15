"""Tower A, B4 framing (SA-4 rev 6, "Framing Plan Sub Level 3", El 264), round 1 of 3 (the user, v2.2.17: steel in place, then the
connections, then the concrete): every member at its plan position, shape and elevation, its ends carried to the column face or
girder web it frames into (coped where it meets a girder's flanges).  Readings: docs/readings/b4_framing.md.

Sources (the user's, refs/v22):
  SA-4 rev 6 (scan, 199 dpi): beam numbers, sizes, offsets, dimension strings, note 1 ("Beams at -15" below reference floor line except
    as noted"), sections X-X / Z-Z; registered on 111 of the 155 columns with a quadratic fit (rms 1.3 px = 1.3")
  TowerA_Structural_Modernized.pdf p6 (the user's Revit S-A-4, vector): the plan positions (1.8 pt centre lines) and shapes of the 240
    lines it draws; its notes "ADD 30WF108 BEAMS / ADD OTHER BEAM TYPES": the core's heavy members and the NE stair's 12B16.5s are not
    drawn there and are placed off SA-4's dimension strings
  WTCI-000016-L (Book 5): 5-AB1-118 .. 121 (39xx, 40xx), 153 .. 161 (51xx, 52xx, 53xx): shape, type, Fy, plate 1, supports, studs;
    5-AB2-24 (beam type 700: PL 1 on the top flange, its top the top of beam on the framing plan, bolted 3/4" A325 in 1 1/4" holes,
    the studs on the plate)
  the 1966 AISC Manual (6th ed.) for the shapes (src/gen/steel.ts SHAPES)

Coordinates: feet, tower centre, +x east, +z south.  El: feet.  Top of steel = El 264 - 15" = 262.75 (note 1); type 700: the plate's top.

usage: python3 tools/plans/b4_framing.py <TowerA_Structural_Modernized.pdf>     writes data/tower_a/b4_framing.json"""
import sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rvt_svg import to_svg, paths

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PDF = sys.argv[1]
REF = 264.0
IN = 1 / 12
TYP = REF - 15 * IN                    # note 1: top of steel 15" under the reference floor line
REF_E = 103.583                        # the east / south reference lines (dimension strings run from them)

# ---------------------------------------------------------------- shapes (inches: d, bf, tf, tw) = src/gen/steel.ts SHAPES; the two built-ups
SH = {
    '12B16.5': (12.0, 4.0, 0.269, 0.23), '12WF27': (11.96, 6.5, 0.4, 0.24), '14WF30': (13.84, 6.73, 0.385, 0.27), '14WF34': (14.0, 6.75, 0.453, 0.287),
    '16B26': (15.69, 5.5, 0.345, 0.25), '16WF36': (15.85, 6.99, 0.428, 0.299), '16WF40': (16.0, 7.0, 0.503, 0.307), '16WF45': (16.12, 7.04, 0.563, 0.346),
    '18WF45': (17.86, 7.477, 0.499, 0.335), '18WF50': (18.0, 7.5, 0.57, 0.358), '18WF55': (18.12, 7.532, 0.63, 0.39), '18WF60': (18.24, 7.558, 0.695, 0.416),
    '18WF64': (17.87, 8.715, 0.686, 0.403), '18WF70': (18.0, 8.75, 0.751, 0.438), '18WF85': (18.32, 8.838, 0.911, 0.526), '24WF68': (23.71, 8.961, 0.582, 0.416),
    '30WF108': (29.82, 10.484, 0.76, 0.548), '10WF21': (9.9, 5.75, 0.34, 0.24),
    # Book 5 type 300 (5-AB2-6, welded built-up I): "16X6 BU" PL1 6 x 1 flanges, PL2 14 x 1/2 web; "18X4 BU" PL1 4 x 1 3/8, PL2 15 1/4 x 1/2
    'BU16x6': (16.0, 6.0, 1.0, 0.5), 'BU18x4': (18.0, 4.0, 1.375, 0.5),
}
def sh(s): d, bf, tf, tw = SH[s]; return dict(d=d * IN, bf=bf * IN, tf=tf * IN, tw=tw * IN)

# ---------------------------------------------------------------- Book 5 (5-AB1), the rows SA-4 uses: number -> type, Fy, shape, PL 1 (in), supports, studs, remark
B5 = {}
def row(no, typ, fy, shape, pl, left, right, studs=None, rem=''):
    B5[no] = dict(type=typ, fy=fy, shape=shape, pl=pl, left=left, right=right, studs=studs, remark=rem)
P = lambda w, t: (w, t)
for r in [
    # 5-AB1-118
    (3910, 700, 36, '16WF36', P(9, .5), '719', '705', 48, 'Tower A El 264: detail 719A for the left support (remark 4)'),
    (3911, 300, 36, 'BU16x6', None, '720', '719', 48, '16 x 6 BU: PL1 6 x 1, PL2 14 x 1/2; Tower A El 264: detail 719A for the right support (remark 5)'),
    (3912, 700, 36, '16WF36', P(9, .5), '704', '705', 40, ''), (3913, 700, 36, '16WF45', P(9, .5), '704', '713', 58, ''),
    (3915, 100, 36, '30WF108', None, '44.2K', '44.2K', None, 'Towers A & B El 264: detail 19-AB-912 for both supports (remark 6)'),
    (3916, 100, 36, '30WF108', None, '44.2K', '44.2K', None, 'Towers A & B El 264: detail 19-AB-912 for both supports (remark 7)'),
    (3920, 700, 36, '16WF36', P(9, .5), '705', '702', 48, ''),
    (3922, 100, 36, '30WF108', None, '715', '706', None, 'row overprinted on the sheet (ASSUMED reading)'),
    (3923, 700, 36, '16WF36', P(9, .5), '705', '705', None, 'row overprinted on the sheet (ASSUMED reading)'),
    (3924, 100, 36, '16WF36', None, '701', '705', 48, 'row overprinted on the sheet (ASSUMED reading)'),
    (3925, 700, 36, '16WF36', P(9, .5), '705', '707', 48, ''), (3926, 100, 36, '16WF36', None, '707', '706', 48, 'row overprinted (ASSUMED reading)'),
    (3927, 700, 36, '16WF36', P(9, .5), '705A', '705', 48, 'row overprinted (ASSUMED reading)'), (3929, 700, 36, '16WF36', P(9, .5), '714', '715', 24, ''),
    (3931, 700, 50, '16WF45', P(9, .5), '710', '739', 58, ''), (3933, 700, 50, '16WF36', P(9, .5), '722', '739', 48, ''),
    # 5-AB1-119
    (3934, 700, 50, '16WF36', P(9, .5), '727', '714', 48), (3936, 700, 50, '16WF36', P(9, .5), '726', '715', 48),
    (3937, 700, 50, '16WF36', P(9, .5), '723', '739', 48), (3939, 700, 50, '16WF36', P(9, .5), '710', '739', 48),
    (3941, 700, 36, '16WF36', P(9, .5), '710', '710', 26), (3942, 700, 36, '12WF27', P(8.5, .5), '721', '722', 36),
    (3943, 700, 36, '16B26', P(7.5, .5), '739', '727', 30), (3944, 700, 36, '12WF27', P(8.5, .5), '725', '726', 36),
    (3945, 700, 36, '12WF27', P(8.5, .5), '724', '723', 36), (3946, 700, 36, '16WF36', P(9, .5), '709', '710', 25),
    (3947, 700, 36, '12WF27', P(8.5, .5), '722', '727', 36), (3948, 700, 36, '16WF36', P(9, .5), '727', '726', 25),
    (3949, 700, 36, '12WF27', P(8.5, .5), '726', '723', 36), (3950, 700, 50, '16WF40', P(9, .5), '721', '725', 52),
    (3951, 700, 36, '16WF36', P(9, .5), '725', '724', 24), (3952, 425, 36, '16WF40', None, '708', '704', 15, 'type 425, dim. A 4 ft 0'),
    (3953, 700, 36, '16WF45', P(9, .5), '704', '712', 52), (3954, 700, 36, '18WF45', P(9.5, .5), '712', '714', 58),
    (3955, 700, 36, '16WF40', P(9, .5), '715', '711A', 52), (3956, 700, 36, '16WF40', P(9, .5), '711A', '711A', 52),
    (3957, 700, 36, '16WF40', P(9, .5), '711A', '709', 52), (3958, 700, 50, '18WF45', P(9.5, .5), '709', '710', 58),
    (3959, 700, 50, '18WF45', P(9.5, .5), '710', '722', 58), (3960, 700, 50, '18WF45', P(9.5, .5), '723', '710', 58),
    (3961, 700, 50, '18WF45', P(9.5, .5), '710', '709', 58), (3963, 700, 50, '16WF45', P(9, .5), '739', '710', 58),
    (3965, 700, 36, '16WF36', P(9, .5), '739', '721', 48),
    # 5-AB1-120
    (3967, 700, 36, '16WF36', P(9, .5), '717', '725', 48), (3968, 700, 36, '16WF45', P(9, .5), '739', '724', 58),
    (3970, 700, 50, '16WF45', P(9, .5), '739', '709', 48), (3972, 700, 36, '16WF36', P(9, .5), '715', '705A', 40),
    (3973, 700, 50, '18WF45', P(9.5, .5), '710', '721', 58), (3974, 700, 50, '16WF45', P(9, .5), '739', '739', 58),
    (3975, 700, 50, '18WF45', P(9.5, .5), '709', '709', 58),
    (3977, 100, 36, '30WF108', None, '44.2K', '44.2K', None, 'Towers A & B El 264: detail 19-AB-912 for both supports (remark 4)'),
    (3979, 700, 36, '16WF36', P(9, .5), '705', '704', 40), (3981, 100, 36, '30WF108', None, '706', '716', None, ''),
    (3982, 700, 36, '16WF36', P(9, .5), '720', '717', 40),
    (3983, 300, 36, 'BU18x4', None, '35.3K', '35.3K', 58, '18 x 4 BU: PL1 4 x 1 3/8, PL2 15 1/4 x 1/2'),
    (3984, 100, 36, '24WF68', None, '719', '718', None, 'Tower A El 264: detail 719A for the left support (remark 5)'),
    (3985, 100, 36, '30WF108', None, '707', '713', None, 'Towers A & B El 264: detail 713A for the right support (remark 6)'),
    (3988, 100, 36, '18WF50', None, '487A', '30.0K', None, 'Towers A & B El 264: detail 19-AB-912 for the right support (remark 7)'),
    (3989, 100, 36, '12WF27', None, '26.5K', '26.5K', 36),
    (3990, 700, 36, '14WF30', P(8.75, .5), '739', '739', 40, 'Tower A: revised after fabrication, see 19-A-900 for the end supports (remarks 2, 3)'),
    (3991, 700, 36, '18WF45', P(9.5, .5), '713', '716', 58), (3992, 700, 36, '18WF50', P(9.5, .5), '717', '718', 58),
    (3993, 700, 36, '16WF40', P(9, .5), '718', '711', 52), (3994, 700, 36, '16WF40', P(9, .5), '711', '709', 52),
    (3995, 700, 36, '16WF36', P(9, .5), '706', '720', 25), (3996, 700, 36, '16WF36', P(9, .5), '716', '717', 24),
    (3997, 700, 36, '16WF36', P(9, .5), '706', '705A', 25), (3998, 700, 36, '12WF27', P(8.5, .5), '739', '739', 36),
    (3999, 100, 36, '12WF27', None, '26.5K', '26.5K', 36),
    # 5-AB1-121
    (4001, 700, 50, '18WF45', P(9.5, .5), '701', '703', 58), (4002, 700, 50, '18WF45', P(9.5, .5), '703', '703', 58),
    (4003, 700, 50, '18WF45', P(9.5, .5), '703', '703A', 58), (4004, 700, 50, '18WF45', P(9.5, .5), '703A', '703', 58),
    (4005, 700, 50, '18WF45', P(9.5, .5), '703', '703', 58), (4006, 700, 50, '18WF45', P(9.5, .5), '703', '702', 58),
    (4007, 700, 36, '18WF45', P(9.5, .5), '703A', '703A', 30), (4010, 700, 36, '16WF36', P(9, .5), '711A', '705', 40),
    (4011, 700, 36, '16WF36', P(9, .5), '705', '711', 40), (4013, 100, 36, '16WF45', None, '701', '708'),
    (4014, 700, 50, '18WF85', P(9.5, .5), '708', '709', 64), (4015, 700, 36, '18WF45', P(9.5, .5), '709', '709', 30),
    (4016, 700, 50, '18WF85', P(9.5, .5), '709', '708', 64), (4017, 100, 36, '16WF45', None, '708', '701'),
    (4018, 700, 36, '16WF45', P(9, .5), '702', '709', 45), (4019, 700, 50, '18WF45', P(9.5, .5), '709', '709', 58),
    (4020, 700, 36, '18WF45', P(9.5, .5), '709', '709', 30), (4021, 700, 50, '18WF45', P(9.5, .5), '709', '709', 58),
    (4022, 700, 36, '16WF45', P(9, .5), '709', '702', 45),
    # 5-AB1-153 .. 161
    (5085, 700, 50, '18WF55', P(9.5, .5), '735B', '739', 80), (5087, 700, 36, '16WF36', P(9, .5), '729', '728', 24),
    (5114, 700, 36, '12WF27', P(8.5, .5), '736', '739', 36), (5123, 700, 36, '12WF27', P(8.5, .5), '739', '738', 36),
    (5155, 700, 36, '14WF30', P(8.75, .5), '739', '734B', 40), (5156, 700, 36, '16WF36', P(9, .5), '731', '735A', 48),
    (5157, 700, 36, '14WF30', P(8.75, .5), '739', '733A', 40), (5160, 700, 50, '16WF40', P(9, .5), '740', '734B', 52),
    (5161, 700, 36, '12B16.5', P(6, .375), '739', '739', 15), (5167, 700, 36, '12WF27', P(8.5, .5), '739', '738', 36),
    (5168, 700, 50, '18WF55', P(9.5, .5), '730', '733A', 72), (5169, 700, 50, '18WF50', P(9.5, .5), '729', '730', 60),
    (5177, 700, 36, '12WF27', P(8.5, .5), '739', '737', 36), (5189, 700, 36, '12WF27', P(8.5, .5), '739', '736', 36),
    (5190, 700, 50, '18WF55', P(9.5, .5), '739', '735B', 72),
    (5251, 700, 36, '12WF27', P(8.5, .5), '738', '739', 22), (5252, 700, 36, '12WF27', P(8.5, .5), '739', '738', 22),
    (5253, 700, 36, '12WF27', P(8.5, .5), '738', '739', 36), (5254, 700, 36, '12WF27', P(8.5, .5), '739', '738', 22),
    (5255, 700, 36, '12WF27', P(8.5, .5), '736', '739', 36), (5256, 700, 36, '12WF27', P(8.5, .5), '739', '736', 36),
    (5257, 700, 36, '12WF27', P(8.5, .5), '737', '739', 36), (5258, 700, 50, '16WF40', P(9, .5), '740', '735A', 52),
    (5259, 700, 36, '16WF36', P(9, .5), '735A', '732', 24), (5260, 700, 36, '16WF36', P(9, .5), '731', '735A', 24),
    (5261, 700, 50, '18WF45', P(9.5, .5), '728', '733A', 58), (5262, 700, 50, '16WF40', P(9, .5), '740', '733A', 52),
    (5263, 700, 50, '16WF40', P(9, .5), '729', '733A', 52), (5264, 700, 50, '18WF45', P(9.5, .5), '732', '728', 58),
    (5265, 700, 50, '18WF45', P(9.5, .5), '739', '740', 58), (5266, 700, 50, '18WF45', P(9.5, .5), '739', '729', 58),
    (5267, 700, 50, '16WF36', P(9, .5), '739', '740', 48), (5268, 700, 50, '16WF36', P(9, .5), '739', '729', 48),
    (5269, 700, 50, '18WF60', P(9.5, .5), '732', '701', 82), (5270, 700, 50, '18WF64', P(10.75, .5), '702', '731', 82),
    (5271, 700, 50, '18WF45', P(9.5, .5), '733', '728', 58), (5272, 700, 50, '16WF40', P(9, .5), '734B', '740', 52),
    (5273, 700, 50, '16WF40', P(9, .5), '733A', '729', 52), (5274, 700, 50, '18WF45', P(9.5, .5), '728', '732', 58),
    (5275, 700, 50, '18WF45', P(9.5, .5), '740', '739', 52), (5276, 700, 50, '18WF45', P(9.5, .5), '729', '739', 52),
    (5277, 700, 50, '16WF36', P(9, .5), '740', '739', 48), (5278, 700, 50, '16WF36', P(9, .5), '729', '739', 48),
    (5279, 700, 50, '18WF55', P(9.5, .5), '733B', '739', 80), (5280, 700, 50, '18WF55', P(9.5, .5), '739', '733B', 72),
    (5281, 700, 50, '18WF50', P(9.5, .5), '728', '729', 60), (5282, 700, 50, '18WF50', P(9.5, .5), '729', '729', 60),
    (5283, 700, 50, '18WF64', P(10.75, .5), '734A', '728', 58), (5284, 700, 50, '16WF40', P(9, .5), '735A', '740', 52),
    (5285, 700, 50, '18WF55', P(9.5, .5), '702', '731', 30), (5287, 700, 50, '18WF70', P(10.75, .5), '728', '731', 64),
    (5338, 700, 50, '18WF45', P(9.5, .5), '733B', '740', 60), (5347, 700, 36, '14WF34', P(8.75, .5), '739', '739', 44),
    (5353, 700, 36, '14WF34', P(8.75, .5), '739', '739', 44), (5365, 700, 50, '16WF40', P(9, .5), '740', '739', 52),
]:
    row(*r)

RVT = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'b6b5_rvt.json')))
COLS = [dict(id=c['id'], x=c['x'], z=c['z'], sx=c['sx'], sz=c['sz']) for c in RVT['perimeter_columns'] + RVT['core_columns'] + RVT['intermediate_columns']]
CB = {c['id']: c for c in COLS}
def box(c): return (c['x'] - c['sx'] / 2, c['z'] - c['sz'] / 2, c['x'] + c['sx'] / 2, c['z'] + c['sz'] / 2)

# what a beam end meets on each column, from the columns as built plate by plate (data/tower_a/columns.json):
#   core boxes (3-AB2-18): PL2 the full depth D along z at x = +-(B/2 - T2/2); PL1 1 1/2" in from the ends -> an end along z that fits
#     between the PL2s stops on PL1, 1 1/2" inside the outline; along x it meets PL2's face
#   704 (rolled, its depth along x): along x the flange faces; along z, between the flanges, the web
#   interior 14WF (flanges along x: flange faces at z = +-d/2): along z the flange faces; along x, between the flanges, the web
COLJ = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'columns.json')))
CORE_P = {c['id']: c for c in COLJ['core']}; INT_P = {c['id']: c for c in COLJ['interior']}; WF = COLJ['wf']
def piece(c, el): return next(p for p in c['pieces'] if p['el0'] - 1e-6 <= el <= p['el1'] + 1e-6)
def col_face(cid, ax, sgn, lat, half, el):
    """the face coordinate (along ax) a beam end of half-flange `half` at lateral `lat` meets coming along +-ax (sgn: +1 travelling +ax)"""
    c = CB[cid]; ctr = (c['x'], c['z'])
    if cid in CORE_P and 'B' in piece(CORE_P[cid], el):
        p = piece(CORE_P[cid], el); B, D, T2 = p['B'] * IN, p['D'] * IN, p['T2'] * IN
        if ax == 0: return ctr[0] - sgn * B / 2
        inside = abs(lat - ctr[0]) + half <= B / 2 - T2 + 1e-6
        return ctr[1] - sgn * (D / 2 - (1.5 * IN if inside else 0))
    rolled = None
    if cid in CORE_P: rolled = (WF[piece(CORE_P[cid], el)['shape']], 0)          # 704: depth along x
    elif cid in INT_P: rolled = (WF[piece(INT_P[cid], el)['shape']], 1 if INT_P[cid]['flangesAlong'] == 'x' else 0)
    if rolled:
        w, dax = rolled; d, bf, tf, tw = w['d'] * IN, w['bf'] * IN, w['tf'] * IN, w['tw'] * IN
        if ax == dax: return ctr[ax] - sgn * d / 2                                  # onto a flange's face
        if abs(lat - ctr[1 - ax]) + half <= d / 2 - tf + 1e-6: return ctr[ax] - sgn * tw / 2   # between the flanges, onto the web
        return ctr[ax] - sgn * bf / 2
    r = box(c); return r[ax] if sgn > 0 else r[2 + ax]

def col_span(cid, ax, sgn, lat, half, el):
    """the lateral extent (world, along the other axis) a seat or angle welded to the face col_face gives may take: a face recessed
    between plates standing out past it (a box's PL1 between its PL2s, a rolled column's web between its flanges) holds it between
    them; a flush face lets it run past the face's edge (343A / 238B: the seat under a beam passing the column's corner, v2.2.5)"""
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


# ---------------------------------------------------------------- the Revit centre lines (S-A-4, p6), registered with the S-A-1 frame
P6 = list(paths(to_svg(PDF, 6, '/tmp/wtc_svg_m6.svg')))
F = dict(x0=1457.665, y0=1187.5375, k=9.0021389)
SEG = []
for sw, col, cl, pts in P6:
    if abs(sw - 1.8) > 0.01: continue
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        s = ((ax - F['x0']) / F['k'], (ay - F['y0']) / F['k'], (bx - F['x0']) / F['k'], (by - F['y0']) / F['k'])
        if math.hypot(s[2] - s[0], s[3] - s[1]) > 2.0 and abs(s[0]) < 110: SEG.append(s)
def find(x0, z0, x1, z1):
    best = min(SEG, key=lambda s: min(math.hypot(s[0] - x0, s[1] - z0) + math.hypot(s[2] - x1, s[3] - z1), math.hypot(s[0] - x1, s[1] - z1) + math.hypot(s[2] - x0, s[3] - z0)))
    d = min(math.hypot(best[0] - x0, best[1] - z0) + math.hypot(best[2] - x1, best[3] - z1), math.hypot(best[0] - x1, best[1] - z1) + math.hypot(best[2] - x0, best[3] - z0))
    if d > 0.1: raise SystemExit(f'no Revit line at {x0, z0, x1, z1} (nearest {best}, {d:.2f})')
    return best

# Each Revit line with the number read off SA-4 at its place (the reading tiles: docs/readings/b4_framing.md), and the Revit's shape label
CORE = [
    ((-96.66, -101.7, -96.66, -97.41), 5252, '12WF27'),
    ((-90.0, -101.7, -90.0, -73.92), 5261, '18WF45'),
    ((-80.0, -101.7, -80.0, -73.33), 5160, '16WF40'),
    ((-70.0, -101.7, -70.0, -73.94), 5263, '16WF40'),
    ((-60.0, -101.7, -60.0, -73.33), 5262, '16WF40'),
    ((-50.0, -101.7, -50.0, -73.94), 5263, '16WF40'),
    ((-40.0, -101.7, -40.0, -73.33), 5258, '16WF40'),
    ((-30.0, -101.7, -30.0, -73.94), 5263, '16WF40'),
    ((-20.0, -101.7, -20.0, -73.33), 5262, '16WF40'),
    ((-10.0, -101.7, -10.0, -73.94), 5263, '16WF40'),
    ((0.0, -101.7, 0.0, -73.33), 5258, '16WF40'),
    ((10.0, -101.7, 10.0, -73.94), 5263, '16WF40'),
    ((20.0, -101.7, 20.0, -73.33), 5262, '16WF40'),
    ((30.0, -101.7, 30.0, -73.94), 5263, '16WF40'),
    ((40.0, -101.7, 40.0, -73.33), 5258, '16WF40'),
    ((50.0, -101.7, 50.0, -73.94), 5263, '16WF40'),
    ((60.0, -101.7, 60.0, -73.33), 5262, '16WF40'),
    ((70.0, -101.7, 70.0, -73.95), 5263, '16WF40'),
    ((79.34, -101.7, 79.34, -73.33), 5160, '16WF40'),
    ((90.17, -101.7, 90.17, -73.93), 5168, '18WF55'),
    ((96.67, -101.7, 96.67, -90.75), 5167, '12WF27'),
    ((-101.71, -96.66, -90.75, -96.66), 5253, '12WF27'),
    ((101.71, -96.66, 97.42, -96.66), 5254, '12WF27'),
    ((-101.71, -90.0, -90.75, -90.0), 5255, '12WF27'),
    ((101.71, -90.0, 90.92, -90.0), 5256, '12WF27'),
    ((-101.71, -80.0, -90.75, -80.0), 5257, '12WF27'),
    ((101.71, -80.0, 90.92, -80.0), 5177, '12WF27'),
    ((-88.64, -72.58, -71.36, -72.58), 5281, '18WF50'),
    ((-68.63, -72.58, -51.39, -72.58), 5282, '18WF50'),
    ((-48.6, -72.58, -31.39, -72.58), 5282, '18WF50'),
    ((-28.6, -72.58, -11.39, -72.58), 5282, '18WF50'),
    ((-8.6, -72.58, 8.61, -72.58), 5282, '18WF50'),
    ((11.4, -72.58, 28.61, -72.58), 5282, '18WF50'),
    ((31.4, -72.58, 48.61, -72.58), 5282, '18WF50'),
    ((51.4, -72.58, 68.61, -72.58), 5282, '18WF50'),
    ((71.4, -72.58, 88.64, -72.58), 5169, '18WF50'),
    ((-80.0, -71.83, -80.0, -40.74), 5265, '18WF45'),
    ((-60.0, -71.83, -60.0, -43.83), 5267, '16WF36'),
    ((-40.0, -71.83, -40.0, -43.83), 5267, '16WF36'),
    ((-20.0, -71.83, -20.0, -43.83), 5267, '16WF36'),
    ((0.0, -71.83, 0.0, -43.83), 5267, '16WF36'),
    ((20.0, -71.83, 20.0, -43.83), 5267, '16WF36'),
    ((40.0, -71.83, 40.0, -43.83), 5267, '16WF36'),
    ((60.0, -71.83, 60.0, -43.83), 5267, '16WF36'),
    ((80.0, -71.83, 80.0, -40.74), 5265, '18WF45'),
    ((-70.0, -71.21, -70.0, -40.74), 5266, '18WF45'),
    ((-50.0, -71.21, -50.0, -43.83), 5268, '16WF36'),
    ((-30.0, -71.21, -30.0, -43.83), 5268, '16WF36'),
    ((-10.0, -71.21, -10.0, -43.83), 5268, '16WF36'),
    ((10.0, -71.21, 10.0, -43.83), 5268, '16WF36'),
    ((30.0, -71.21, 30.0, -43.83), 5268, '16WF36'),
    ((50.0, -71.21, 50.0, -43.83), 5268, '16WF36'),
    ((70.0, -71.21, 70.0, -40.74), 5266, '18WF45'),
    ((-101.71, -70.0, -90.75, -70.0), 5255, '12WF27'),
    ((101.71, -70.0, 90.75, -70.0), 5189, '12WF27'),
    ((-101.71, -59.99, -90.75, -59.99), 5255, '12WF27'),
    ((101.71, -59.99, 90.75, -59.99), 5189, '12WF27'),
    ((-101.71, -49.99, -90.75, -49.99), 5255, '12WF27'),
    ((101.71, -49.99, 90.75, -49.99), 5189, '12WF27'),
    ((-45.66, -43.08, -65.75, -43.08), 4001, '18WF45'),
    ((-25.41, -43.08, -44.91, -43.08), 4002, '18WF45'),
    ((-5.33, -43.08, -24.66, -43.08), 4003, '18WF45'),
    ((4.42, -43.08, -4.58, -43.08), 4007, '18WF45'),
    ((24.75, -43.08, 5.17, -43.08), 4004, '18WF45'),
    ((44.92, -43.08, 25.5, -43.08), 4005, '18WF45'),
    ((65.75, -43.08, 45.67, -43.08), 4006, '18WF45'),
    ((90.0, -41.34, 90.0, -71.22), 5264, '18WF45'),
    ((-90.0, -41.33, -90.0, -71.23), 5264, '18WF45'),
    ((-101.71, -39.99, -91.35, -39.99), 5259, '16WF36'),
    ((-88.64, -39.99, -67.41, -39.99), 5269, '18WF60'),
    ((88.64, -39.99, 67.42, -39.99), 5270, '18WF64'),
    ((101.71, -39.99, 91.36, -39.99), 5260, '16WF36'),
    ((-91.04, -39.24, -91.04, -20.75), 5347, '14WF34'),
    ((-64.08, -38.37, -47.33, -38.37), 3924, '16WF36'),
    ((-26.33, -38.37, -44.0, -38.37), 3925, '16WF36'),
    ((-23.0, -38.37, -6.25, -38.37), 3926, '16WF36'),
    ((-2.91, -38.37, 2.92, -38.37), 3997, '16WF36'),
    ((5.92, -38.37, 23.09, -38.37), 3927, '16WF36'),
    ((44.0, -38.37, 26.42, -38.37), 3923, '16WF36'),
    ((64.09, -38.37, 47.34, -38.37), 3920, '16WF36'),
    ((-45.66, -37.62, -45.66, -27.83), 3912, '16WF36'),
    ((4.42, -37.62, 4.42, -27.83), 3972, '16WF36'),
    ((24.75, -37.62, 24.75, -27.83), 4010, '16WF36'),
    ((45.67, -37.62, 45.67, -27.83), 4010, '16WF36'),
    ((-101.71, -30.0, -91.79, -30.0), 5255, '12WF27'),
    ((101.71, -30.0, 66.84, -30.0), 5280, '18WF55'),
    ((-66.08, -28.41, -66.08, -37.62), 4017, '16WF45'),
    ((66.09, -28.41, 66.09, -37.62), 4022, '16WF45'),
    ((-51.33, -26.33, -51.33, -37.62), 3999, '12WF27'),
    ((-47.58, -25.58, -64.75, -25.58), 3952, '16WF40'),
    ((-44.75, -25.58, -26.58, -25.58), 3953, '16WF45'),
    ((2.92, -25.58, -2.91, -25.58), 3929, '16WF36'),
    ((5.59, -25.58, 23.75, -25.58), 3955, '16WF40'),
    ((26.59, -25.58, 44.75, -25.58), 3956, '16WF40'),
    ((47.59, -25.58, 64.75, -25.58), 3957, '16WF40'),
    ((-23.75, -24.08, -5.58, -24.08), 3954, '18WF45'),
    ((-66.08, -23.33, -66.08, -7.04), 4016, '18WF85'),
    ((-4.25, -23.33, -4.25, -5.12), 3934, '16WF36'),
    ((3.67, -23.33, 3.67, -5.58), 3936, '16WF36'),
    ((66.09, -23.33, 66.09, -7.04), 4021, '18WF45'),
    ((-101.71, -20.0, -66.83, -20.0), 5338, '18WF45'),
    ((-65.33, -20.0, -41.08, -20.0), 5365, '16WF40'),
    ((101.71, -20.0, 66.84, -20.0), 5280, '18WF55'),
    ((-101.71, -9.99, -66.83, -9.99), 5279, '18WF55'),
    ((101.71, -9.99, 66.84, -9.99), 5280, '18WF55'),
    ((-40.33, -7.08, -40.33, -24.83), 3931, '16WF45'),
    ((-13.96, -7.08, -13.96, -23.33), 3933, '16WF36'),
    ((13.71, -7.08, 13.71, -24.83), 3937, '16WF36'),
    ((40.34, -7.08, 40.34, -24.83), 3939, '16WF36'),
    ((-42.16, -5.08, -64.66, -5.08), 3958, '18WF45'),
    ((-38.5, -5.08, -15.37, -5.08), 3959, '18WF45'),
    ((38.5, -5.08, 15.88, -5.08), 3960, '18WF45'),
    ((42.17, -5.08, 64.67, -5.08), 3961, '18WF45'),
    ((12.96, -4.75, 5.88, -4.75), 3949, '12WF27'),
    ((22.34, -4.33, 22.34, 10.96), 3990, '14WF30'),
    ((-12.54, -3.91, -6.11, -3.91), 3947, '12WF27'),
    ((-2.97, -3.66, 2.96, -3.66), 3948, '16WF36'),
    ((14.42, -3.08, 14.42, 3.38), 3945, '12WF27'),
    ((-2.96, -2.91, -2.96, 7.8), 3943, 'None'),
    ((-13.96, -2.75, -13.96, 3.38), 3942, '12WF27'),
    ((66.04, -2.45, 66.04, 3.38), 4020, '18WF45'),
    ((4.42, -1.75, 4.42, 3.75), 3944, '12WF27'),
    ((-101.71, 0.01, -66.79, 0.01), 5085, '18WF55'),
    ((101.71, 0.01, 66.79, 0.01), 5190, '18WF55'),
    ((13.67, 1.09, 5.17, 1.09), 3998, '12WF27'),
    ((-66.04, 3.38, -66.04, -2.45), 4015, '18WF45'),
    ((-40.33, 3.55, -40.33, -3.08), 3941, '16WF36'),
    ((40.34, 3.55, 40.34, -3.08), 3946, '16WF36'),
    ((-42.16, 5.55, -64.66, 5.55), 3958, '18WF45'),
    ((-38.5, 5.55, -15.37, 5.55), 3973, '18WF45'),
    ((42.17, 5.55, 64.67, 5.55), 3975, '18WF45'),
    ((-40.33, 7.55, -40.33, 24.84), 3963, '16WF45'),
    ((40.34, 7.55, 40.34, 24.84), 3970, '16WF45'),
    ((4.42, 7.59, 4.42, 23.34), 3967, '16WF36'),
    ((-14.0, 7.71, -14.0, 23.34), 3965, '16WF36'),
    ((14.42, 7.71, 14.42, 23.34), 3968, '16WF45'),
    ((-13.25, 8.55, 3.67, 8.55), 3950, '16WF40'),
    ((5.17, 8.55, 13.67, 8.55), 3951, '16WF36'),
    ((-101.71, 10.01, -66.83, 10.01), 5279, '18WF55'),
    ((101.71, 10.01, 66.84, 10.01), 5280, '18WF55'),
    ((15.17, 11.71, 39.59, 11.71), 3974, '16WF45'),
    ((-101.71, 20.0, -66.83, 20.0), 5338, '18WF45'),
    ((-65.33, 20.0, -41.08, 20.0), 5365, '16WF40'),
    ((101.71, 20.0, 66.84, 20.0), 5280, '18WF55'),
    ((-66.08, 23.34, -66.08, 7.71), 4014, '18WF85'),
    ((66.09, 23.34, 66.09, 7.71), 4019, '18WF45'),
    ((-23.25, 24.09, -5.58, 24.09), 3991, '18WF45'),
    ((5.59, 24.09, 22.75, 24.09), 3992, '18WF50'),
    ((-47.58, 25.59, -64.75, 25.59), 3952, '16WF40'),
    ((-26.08, 25.59, -44.75, 25.59), 3913, '16WF45'),
    ((-2.91, 25.59, 2.92, 25.59), 3996, '16WF36'),
    ((25.59, 25.59, 43.75, 25.59), 3993, '16WF40'),
    ((46.59, 25.59, 64.75, 25.59), 3994, '16WF40'),
    ((-51.9, 26.34, -51.9, 37.63), 3999, '12WF27'),
    ((3.5, 26.34, 3.5, 37.63), 3982, '16WF36'),
    ((-45.9, 27.84, -45.9, 37.63), 3979, '16WF36'),
    ((-66.08, 28.42, -66.08, 37.63), 4013, '16WF45'),
    ((66.09, 28.42, 66.09, 37.63), 4018, '16WF45'),
    ((-101.71, 30.0, -91.79, 30.0), 5255, '12WF27'),
    ((101.71, 30.0, 66.84, 30.0), 5280, '18WF55'),
    ((4.25, 34.09, 14.63, 34.09), 3989, '12WF27'),
    ((45.34, 37.63, 45.34, 27.84), 4011, '16WF36'),
    ((-47.33, 38.38, -64.08, 38.38), 3924, '16WF36'),
    ((-44.0, 38.38, -26.41, 38.38), 3925, '16WF36'),
    ((-23.08, 38.38, -5.92, 38.38), 3926, '16WF36'),
    ((-2.91, 38.38, 2.92, 38.38), 3995, '16WF36'),
    ((44.0, 38.38, 26.34, 38.38), 3910, '16WF36'),
    ((64.09, 38.38, 47.34, 38.38), 3920, '16WF36'),
    ((-91.04, 39.26, -91.04, 20.75), 5353, '14WF34'),
    ((-101.71, 40.01, -91.35, 40.01), 5259, '16WF36'),
    ((-88.64, 40.01, -67.41, 40.01), 5269, '18WF60'),
    ((78.64, 40.01, 67.42, 40.01), 5285, '18WF55'),
    ((101.71, 40.01, 81.36, 40.01), 5156, '16WF36'),
    ((-45.66, 43.09, -65.75, 43.09), 4001, '18WF45'),
    ((-25.5, 43.09, -44.91, 43.09), 4002, '18WF45'),
    ((-5.16, 43.09, -24.75, 43.09), 4003, '18WF45'),
    ((4.59, 43.09, -4.41, 43.09), 4007, '18WF45'),
    ((24.67, 43.09, 5.33, 43.09), 4004, '18WF45'),
    ((44.92, 43.09, 25.42, 43.09), 4005, '18WF45'),
    ((65.75, 43.09, 45.67, 43.09), 4006, '18WF45'),
    ((-101.71, 50.01, -90.75, 50.01), 5255, '12WF27'),
    ((101.71, 50.01, 80.75, 50.01), 5157, '14WF30'),
    ((-101.71, 60.01, -90.75, 60.01), 5255, '12WF27'),
    ((101.71, 60.01, 80.75, 60.01), 5157, '14WF30'),
    ((-101.71, 70.0, -90.75, 70.0), 5255, '12WF27'),
    ((101.71, 70.0, 80.75, 70.0), 5157, '14WF30'),
    ((-50.0, 71.22, -50.0, 43.84), 5278, '16WF36'),
    ((-30.0, 71.22, -30.0, 43.84), 5278, '16WF36'),
    ((-10.0, 71.22, -10.0, 43.84), 5278, '16WF36'),
    ((10.0, 71.22, 10.0, 43.84), 5278, '16WF36'),
    ((30.0, 71.22, 30.0, 43.84), 5278, '16WF36'),
    ((50.0, 71.22, 50.0, 43.84), 5278, '16WF36'),
    ((80.0, 71.22, 80.0, 41.36), 5287, '18WF70'),
    ((-90.0, 71.23, -90.0, 41.34), 5274, '18WF45'),
    ((-70.0, 71.23, -70.0, 40.76), 5276, '18WF45'),
    ((70.0, 71.23, 70.0, 40.76), 5276, '18WF45'),
    ((-80.0, 71.84, -80.0, 40.76), 5275, '18WF45'),
    ((-60.0, 71.84, -60.0, 43.84), 5277, '16WF36'),
    ((-40.0, 71.84, -40.0, 43.84), 5277, '16WF36'),
    ((-20.0, 71.84, -20.0, 43.84), 5277, '16WF36'),
    ((0.0, 71.84, 0.0, 43.84), 5277, '16WF36'),
    ((20.0, 71.84, 20.0, 43.84), 5277, '16WF36'),
    ((40.0, 71.84, 40.0, 43.84), 5277, '16WF36'),
    ((60.0, 71.84, 60.0, 43.84), 5277, '16WF36'),
    ((-88.64, 72.59, -71.36, 72.59), 5281, '18WF50'),
    ((-68.64, 72.59, -51.39, 72.59), 5282, '18WF50'),
    ((-48.6, 72.59, -31.39, 72.59), 5282, '18WF50'),
    ((-28.6, 72.59, -11.39, 72.59), 5282, '18WF50'),
    ((-8.6, 72.59, 8.61, 72.59), 5282, '18WF50'),
    ((11.4, 72.59, 28.61, 72.59), 5282, '18WF50'),
    ((31.4, 72.59, 48.61, 72.59), 5282, '18WF50'),
    ((51.4, 72.59, 68.64, 72.59), 5282, '18WF50'),
    ((71.36, 72.59, 78.64, 72.59), 5087, '16WF36'),
    ((-101.71, 80.0, -90.75, 80.0), 5257, '12WF27'),
    ((101.71, 80.0, 80.75, 80.0), 5155, '14WF30'),
    ((-101.71, 90.0, -90.75, 90.0), 5253, '12WF27'),
    ((101.71, 90.0, 80.75, 90.0), 5157, '14WF30'),
    ((-101.71, 96.67, -90.75, 96.67), 5253, '12WF27'),
    ((101.71, 96.67, 90.75, 96.67), 5123, '12WF27'),
    ((-96.66, 101.71, -96.66, 97.42), 5251, '12WF27'),
    ((-90.0, 101.71, -90.0, 73.94), 5271, '18WF45'),
    ((-80.0, 101.71, -80.0, 73.34), 5272, '16WF36'),
    ((-70.0, 101.71, -70.0, 73.94), 5273, '16WF40'),
    ((-60.0, 101.71, -60.0, 73.34), 5272, '16WF40'),
    ((-50.0, 101.71, -50.0, 73.95), 5273, '16WF40'),
    ((-40.0, 101.71, -40.0, 73.34), 5284, '16WF40'),
    ((-30.0, 101.71, -30.0, 73.95), 5273, '16WF40'),
    ((-20.0, 101.71, -20.0, 73.34), 5272, '16WF40'),
    ((-10.0, 101.71, -10.0, 73.95), 5273, '16WF40'),
    ((0.0, 101.71, 0.0, 73.34), 5284, '16WF40'),
    ((10.0, 101.71, 10.0, 73.95), 5273, '16WF40'),
    ((20.0, 101.71, 20.0, 73.34), 5272, '16WF40'),
    ((30.0, 101.71, 30.0, 73.95), 5273, '16WF40'),
    ((40.0, 101.71, 40.0, 73.34), 5284, '16WF40'),
    ((50.0, 101.71, 50.0, 73.95), 5273, '16WF40'),
    ((60.0, 101.71, 60.0, 73.34), 5272, '16WF40'),
    ((70.0, 101.71, 70.0, 73.94), 5273, '16WF40'),
    ((80.0, 101.71, 80.0, 73.95), 5283, '18WF64'),
    ((90.0, 101.71, 90.0, 90.75), 5114, '12WF27'),
    ((96.67, 101.71, 96.67, 97.42), 5251, '12WF27'),
]
# The scan-only members (SA-4 rev 6, not drawn in the Revit), off SA-4's dimension strings: east-west strings are measured west of the east
# reference line (x = 103.583 - d), north-south strings north of the south one (z = 103.583 - d).  Each is given from what it frames into
# to what it frames into; the ends are then carried to the faces as every other line's.
def W(d): return REF_E - d
UP4 = 4 * IN     # "(+4)": top of steel 4" above the reference floor line (as B5's "(-5)": 5" below it): El 264.333 (ASKED)
X3915 = W(127 + 1.5 / 12); X3922 = W(108 + 5.5 / 12); X3985 = X3915; X3981 = W(108.0); X3984 = W(80 + 0.5 / 12); X3983 = W(89.5)
Z3916 = -(134 + 5.5 / 12 - REF_E); Z3977 = W(72 + 8.5 / 12)        # "134'-5 1/2"" (north, its string read upside down) / "72'-8 1/2""
CF = lambda cid, s: CB[cid]['z'] + s * CB[cid]['sz'] / 2           # a core column's north (-1) / south (+1) face
SCAN = [
    # north core, between 503 / 504 and 603 / 604: 3915 and 3922 north-south, 3916 between them (19-AB-912: 3915's and 3916's supports)
    (3915, (X3915, CF('603', -1)), (X3915, CF('503', 1)), REF + UP4, '"127\'-1 1/2"", 30WF108 3915 (+4), 503 to 603'),
    (3922, (X3922, CF('604', -1)), (X3922, CF('504', 1)), REF + UP4, '"108\'-5 1/2"", 30WF108 3922 (+4), 504 to 604'),
    (3916, (X3915, Z3916), (X3922, Z3916), REF + UP4, '"134\'-5 1/2"", 30WF108 3916 (+4), 3915 to 3922'),
    # south core, between 903 / 904 and 1003 / 1004; 3977 between them; 3984 by 906 / 1006, 3988 from 3983 to it, 3911 across 1005 / 1006
    (3985, (X3985, CF('1003', -1)), (X3985, CF('903', 1)), REF + UP4, '"127\'-1 1/2"", 30WF108 3985 (+4), 903 to 1003'),
    (3981, (X3981, CF('1004', -1)), (X3981, CF('904', 1)), REF + UP4, '"108\'-0"", 30WF108 3981 (+4), 904 to 1004'),
    (3977, (X3985, Z3977), (X3981, Z3977), REF + UP4, '"72\'-8 1/2"", 30WF108 3977 (+4), 3985 to 3981'),
    (3984, (X3984, CF('1006', -1)), (X3984, CF('906', 1)), REF + UP4, '"80\'-0 1/2"", 24WF68 3984 (+4), 906 to 1006'),
    (3911, (CB['1005']['x'], 38.38), (CB['1006']['x'], 38.38), TYP, '16 x 6 BU ("16X6 I") 3911, 1005 to 1006, on the 16WF36s\' line (the Revit\'s 3910 / 3925 at z 38.38)'),
    (3983, (X3983, 38.38), (X3983, 24.088), TYP, '"89\'-6"", 18 x 4 BU ("18X4 I") 3983, from 3992 (18WF50) south to 3911'),
    (3988, (X3983, Z3977), (X3984, Z3977), REF + UP4, '"72\'-8 1/2"", 18WF50 3988 (+4), 3983 to 3984 (19-AB-912 its right support)'),
    # the NE stair (SA-4 "12B16.5 5161", the Revit's four labels without lines): north of 5265 / 5266 between the 16WF40s, the hangers under them
    (5161, (20.0, W(201 + 5 / 12)), (30.0, W(201 + 5 / 12)), TYP, '"201\'-5"", 12B16.5 5161 between 5262 (x 20) and 5263 (x 30)'),
    (5161, (60.0, W(201 + 3 / 12)), (70.0, W(201 + 3 / 12)), TYP, '"201\'-3"", 12B16.5 5161 between 5262 (x 60) and 5263 (x 70), over the "39\'-10"" hanger'),
    (5161, (70.0, W(197 + 4 / 12)), (79.34, W(197 + 4 / 12)), TYP, '"197\'-4"", 12B16.5 5161 from 5263 (x 70) to 5160, over the "32\'-8"" hanger'),
    (5161, (79.34, W(197 + 4 / 12)), (90.17, W(197 + 4 / 12)), TYP, '"197\'-4"", 12B16.5 5161 from 5160 to 5168, the "13\'-5"" hanger under 5168'),
]

members = []
def mem(no, a, b, top, src, shape=None):
    """top: the top of the steel as SA-4 gives it (type 700: the top of PL 1 on the top flange, 5-AB2-24); the beam's own top under it"""
    r = B5[no]; shp = shape or r['shape']
    pl = None
    if r['type'] == 700 and r['pl']:
        w, t = r['pl']
        pl = dict(w=round(w * IN, 5), t=round(t * IN, 5), top=round(top, 4),
                  src=f'5-AB2-24 beam type 700: PL 1 {w:g} x {t:g} (5-AB1 row {no}) on the top flange, its top the top of beam on the framing plan '
                      f'(El {top:.3f}); bolted to the flange, 3/4" A325 in 1 1/4" holes (with the connections), the {r["studs"]} studs on the plate (with the concrete)')
        top = top - t * IN
    members.append(dict(no=no, shape=shp, a=[round(a[0], 4), round(a[1], 4)], b=[round(b[0], 4), round(b[1], 4)], top=round(top, 4), pl=pl, src=src,
                        sched=dict(type=r['type'], fy=r['fy'], shape=r['shape'], left=r['left'], right=r['right'], remark=r['remark']), fix='', ends={}))

def orient(a, b):
    # a = the LEFT end (the sheet's left; on vertical lines the one nearer the bottom)
    if abs(a[0] - b[0]) > abs(a[1] - b[1]): return (a, b) if a[0] < b[0] else (b, a)
    return (a, b) if a[1] > b[1] else (b, a)
for (x0, z0, x1, z1), no, shp in CORE:
    s = find(x0, z0, x1, z1)
    a, b = orient((s[0], s[1]), (s[2], s[3]))
    rv = '' if shp == B5[no]['shape'] else f'; the Revit labels it {shp}, Book 5 {B5[no]["shape"]} (Book 5 governs)'
    mem(no, a, b, TYP, f'SA-4 rev 6 beam {no} ({B5[no]["shape"]}, -15" note 1); plan position: the user\'s Revit S-A-4{rv}')
for no, a, b, top, s in SCAN:
    a, b = orient(a, b)
    mem(no, a, b, top, f'SA-4 rev 6 (not in the user\'s Revit: "ADD 30WF108 BEAMS / ADD OTHER BEAM TYPES"): {s}')
def axis(m): return 0 if abs(m['b'][0] - m['a'][0]) > abs(m['b'][1] - m['a'][1]) else 1
def hit(m, end, cols_only=False, side_gap=0.21):
    """the distance (ft) from the drawn end, outward, to the face it meets; (t, kind, what)"""
    ax = axis(m); p = m[end]; q = m['b' if end == 'a' else 'a']
    sgn = 1 if p[ax] > q[ax] else -1
    S = sh(m['shape']); lat = p[1 - ax]; bot = m['top'] - S['d']
    best = None; weak = []
    for c in COLS:
        r = box(c)
        lo, hi = r[1 - ax], r[3 - ax]
        gap = max(lo - (lat + S['bf'] / 2), (lat - S['bf'] / 2) - hi)
        if gap > 1e-3:
            # a line running beside the column, its flange within 2 1/2" of the face, its drawn end along the column: the beams on it
            # butt at the column's centre line (a side connection: 5911 / 5912 at 1100, 5861 / 5862 at 707, 5861 / 5859 at 806)
            if gap < side_gap and r[ax] - 1.0 < p[ax] < r[2 + ax] + 1.0:
                t = ((c['x'], c['z'])[ax] - p[ax]) * sgn
                if -1.5 < t < 3.0 and (best is None or t < best[0]): best = (t, 'beside', c['id'])
            continue
        face = col_face(c['id'], ax, sgn, lat, S['bf'] / 2, m['top'] - S['d'] / 2)
        t = (face - p[ax]) * sgn
        if -1.5 < t < 3.0 and (best is None or t < best[0]): best = (t, 'col', c['id'])
    if cols_only: return best
    for g in members:
        if g is m or axis(g) == ax: continue
        G = sh(g['shape']); gl = g['a'][ax]
        lo, hi = sorted([g['a'][1 - ax], g['b'][1 - ax]])
        if lat < lo - 0.6 or lat > hi + 0.6: continue
        if abs(g['top'] - G['d'] - m['top']) < 0.02:
            # its top at the girder's underside (5863 / 5917, +12'-2", under the 12WF27s at +13'-2"): carried to the girder's centre line
            t = (gl - p[ax]) * sgn
            if -1.5 < t < 3.0 and (best is None or t < best[0]): best = (t, 'under', g)
            continue
        if g['top'] - G['d'] > m['top'] + 1e-3 or g['top'] < bot - 1e-3: continue   # no common depth: not a girder to this end
        t = (gl - sgn * G['tw'] / 2 - p[ax]) * sgn
        if lat < lo - 0.01 or lat > hi + 0.01:
            # past the girder's drawn end (a line stops short of what it meets): only if no column face lies just beyond it
            if -1.5 < t < 3.0: weak.append((t, 'beam', g))
            continue
        if -1.5 < t < 3.0 and (best is None or t < best[0]): best = (t, 'beam', g)
    for w in weak:
        if best is None or (w[0] < best[0] and not (best[1] == 'col' and best[0] - w[0] < 0.25)): best = w
    return best

# ---------------------------------------------------------------- resolve the ends: carried to the column face or the girder's web (as B5)
notes = []
def over(m, end):
    """a beam whose bottom stands just over a girder's top where its line ends (3988 on 3983, detail 487A): (girder, gap)"""
    ax = axis(m); p = m[end]; S = sh(m['shape']); bot = m['top'] - S['d']
    for g in members:
        if g is m or axis(g) == ax: continue
        lo, hi = sorted([g['a'][1 - ax], g['b'][1 - ax]])
        if not (lo - 0.6 <= p[1 - ax] <= hi + 0.6) or abs(g['a'][ax] - p[ax]) > 1.0: continue
        gap = bot - (g['top'] + (g['pl']['t'] if g['pl'] else 0))
        if -1e-4 < gap < 2.5 * IN: return g, gap
for passno in (0, 1):
    for m in members:
        for end in ('a', 'b'):
            o = over(m, end)
            if o:
                g, gap = o; ax = axis(m); q = m['b' if end == 'a' else 'a']; sgn = 1 if m[end][ax] > q[ax] else -1
                m[end][ax] = round(g['a'][ax] + sgn * sh(g['shape'])['bf'] / 2, 4)
                m['ends'][end] = dict(to='over', id=g['no'], gap=round(gap, 5), at=g['a'][ax]); continue
            h = hit(m, end)
            if h is None:
                if passno: notes.append(f'{m["no"]} at {m[end]}: nothing met, left as drawn')
                continue
            t, kind, what = h
            if abs(t) < 1e-4 and m['ends'].get(end): continue
            ax = axis(m); q = m['b' if end == 'a' else 'a']; sgn = 1 if m[end][ax] > q[ax] else -1
            m[end][ax] = round(m[end][ax] + sgn * t, 4)
            m['ends'][end] = dict(to=kind, id=what if kind in ('col', 'beside') else what['no'])

def girder_of(m, end):
    e = m['ends'][end]; ax = axis(m)
    return next(g for g in members if g['no'] == e['id'] and axis(g) != ax and abs(g['a'][ax] - m[end][ax]) < 1.0
                and min(g['a'][1 - ax], g['b'][1 - ax]) - 0.7 <= m[end][1 - ax] <= max(g['a'][1 - ax], g['b'][1 - ax]) + 0.7)
# copes: where a beam meets a girder's web, its flanges stop at the girder's flange edge when they would meet the girder's flanges
for m in members:
    S = sh(m['shape']); top, bot = m['top'], m['top'] - S['d']
    for end in ('a', 'b'):
        e = m['ends'].get(end)
        if not e or e['to'] != 'beam': continue
        g = girder_of(m, end); G = sh(g['shape']); gt, gb = g['top'], g['top'] - G['d']
        back = max(0.0, G['bf'] / 2 - G['tw'] / 2)
        # over the girder's own PL 1 (a beam without one, or with a thinner one, framing into a type-700 girder): the cope runs the plate's width
        tb = max(back, g['pl']['w'] / 2 - G['tw'] / 2) if g['pl'] and top > gt + 1e-4 else back
        e['girder_top'] = gt; e['girder_bot'] = gb
        e['tf'] = round(tb, 4) if top > gt - G['tf'] - 1e-4 else 0.0
        e['bf'] = round(back, 4) if bot < gb + G['tf'] + 1e-4 else 0.0
        e['cope_top'] = round(max(0.0, top - (gt - G['tf'])) + (0.5 * IN if e['tf'] else 0), 4) if e['tf'] else 0.0
        e['cope_bot'] = round(max(0.0, (gb + G['tf']) - bot) + (0.5 * IN if e['bf'] else 0), 4) if e['bf'] else 0.0
# type 700's plate: the length of the beam, stopped at the girder's plate (or its top flange) where the beam frames into one at the
# same height, so the two plates butt; at a column it runs to the beam's end
for m in members:
    P = m['pl']
    if not P: continue
    p0, p1 = P['top'] - P['t'], P['top']
    for end in ('a', 'b'):
        e = m['ends'].get(end); back = 0.0
        if e and e['to'] == 'beam':
            g = girder_of(m, end); G = sh(g['shape']); gt = g['top']
            if g['pl'] and p0 < g['pl']['top'] - 1e-4 and p1 > gt + 1e-4: back = max(back, g['pl']['w'] / 2 - G['tw'] / 2)
            if p0 < gt - 1e-4 and p1 > gt - G['tf'] + 1e-4: back = max(back, G['bf'] / 2 - G['tw'] / 2)
        if e and e['to'] in ('col', 'beside'):
            # a plate wider than the flange meets the column where the flange passes inside its outline (a core box's PL1 between its
            # PL2s, a rolled column's web between its flanges): it stops at the face its own width meets, 1/4" off
            c = CB[e['id']]; r = box(c); ax = axis(m); q = m['b' if end == 'a' else 'a']; sgn = 1 if m[end][ax] > q[ax] else -1
            lat = m[end][1 - ax]
            if lat + P['w'] / 2 > r[1 - ax] + 1e-4 and lat - P['w'] / 2 < r[3 - ax] - 1e-4:
                f = col_face(e['id'], ax, sgn, lat, P['w'] / 2, m['top'] - sh(m['shape'])['d'] / 2)
                back = max(back, (m[end][ax] - f) * sgn + 0.25 * IN)
        P['back_' + end] = round(back + (0.25 * IN if back and e and e['to'] == 'beam' else 0), 5)
# two plates on one level meet where one beam's end comes to another's side (3996 at 905 beside 3982's plate): the one whose end
# reaches into the other stops 1/4" short of its edge
def prect(m):
    P = m['pl']; ax = axis(m); lat = m['a'][1 - ax]
    t = sorted([m['a'][ax] + (P['back_a'] if m['b'][ax] > m['a'][ax] else -P['back_a']), m['b'][ax] - (P['back_b'] if m['b'][ax] > m['a'][ax] else -P['back_b'])])
    lo = [0, 0]; hi = [0, 0]; lo[ax], hi[ax] = t; lo[1 - ax], hi[1 - ax] = lat - P['w'] / 2, lat + P['w'] / 2
    return lo, hi
PLS = [m for m in members if m['pl']]
for _ in range(2):
    for m in PLS:
        for g in PLS:
            if g is m or axis(g) == axis(m) or abs(g['pl']['top'] - m['pl']['top']) > 1e-4: continue
            (l1, h1), (l2, h2) = prect(m), prect(g)
            if not all(l1[k] < h2[k] - 1e-4 and l2[k] < h1[k] - 1e-4 for k in (0, 1)): continue
            ax = axis(m)
            for end in ('a', 'b'):
                v = m[end][ax]
                if l2[ax] - 0.5 < v < h2[ax] + 0.5:
                    sgn = 1 if v > m['b' if end == 'a' else 'a'][ax] else -1
                    edge = l2[ax] if sgn > 0 else h2[ax]
                    m['pl']['back_' + end] = round(max(m['pl']['back_' + end], (v - edge) * sgn + 0.25 * IN), 5)

# ---------------------------------------------------------------- what came of the readings: every number placed, every row used
nos = sorted({m['no'] for m in members})
unused = sorted(set(B5) - set(nos))
notes.append(f'Book 5 rows not on SA-4 at B4: {unused}')
for m in members:
    for end in ('a', 'b'):
        if not m['ends'].get(end): notes.append(f'{m["no"]} end {end} at {m[end]}: free')

out = dict(level='B4', name='Sub-Level 3 framing (El 264), SA-4 rev 6', ref=REF, typ=TYP, shapes={k: dict(zip(('d', 'bf', 'tf', 'tw'), v)) for k, v in SH.items()},
           source='tools/plans/b4_framing.py (SA-4 rev 6; the user\'s Revit S-A-4; Book 5 5-AB1 / 5-AB2-24; 19-AB-912)',
           members=members, posts=[], notes=notes)
for m in out['members']: m.pop('fix', None)
p = os.path.join(ROOT, 'data', 'tower_a', 'b4_framing.json')
json.dump(out, open(p, 'w'), indent=1)
print(len(members), 'members;', sum(1 for m in members if m['pl']), 'with PL 1')
print('\n'.join(notes))
