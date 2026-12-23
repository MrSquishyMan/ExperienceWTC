"""Tower A, B5 framing (SA-3 rev 7, "Framing Plan Sub-Level 4", El 253): every member, its Book 5 schedule row, its ends resolved
to what it frames into, the pipe posts and the 10C15.3 channels outside walls 300 / 200.  Readings: docs/readings/b5_framing.md.

Sources (v2.2.1, filed by the user in the session as refs/v22):
  SA-3 rev 7 (scan, 199 dpi): beam numbers, sizes, offsets, posts, the part framing plan, notes 1 - 3
  TowerA_Structural_Modernized.pdf p5 (the user's Revit S-A-3, vector): the core beams' plan positions (1.8 pt centre lines)
  WTCI-000016-L (Drawing Book 5, 5-AB1-160, 161, 175 - 178): shape, type, Fy, supports, remarks per beam number
  WTCI-000022-L (Book 6): 6-AB2-25 (P02A - E, the channels), 6-AB2-197 (550 / 550A / 551 / 552, posts and hangers)
  WTCI-000038-L (Book 19): 19-A-908 (the part plan: beam 166 voided, post C-7 removed, 5931 onto the block wall), 19-A-909 (5890)
  WTCI-001046-L (Book 20): 20-A-73 (3" pipe posts under the +7'-2" 8B13s)
  the 1966 AISC Manual (6th ed.) for the B shapes, the channel and the pipes (src/gen/steel.ts SHAPES)

Coordinates: feet, tower centre = PA N4800 W10063, +x east, +z south.  Elevations: El feet; S-A-3 note 1: beams at +13'-2" above the
reference floor line El 242 except as noted (the user, v2.2: the beams overlap the 4 1/2" slabs by 1/2"; a beam with two offsets slopes).

usage: python3 tools/plans/b5_framing.py <TowerA_Structural_Modernized.pdf>     writes data/tower_a/b5_framing.json"""
import sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rvt_svg import to_svg, paths

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PDF = sys.argv[1]
REF = 242.0
TYP = 13 + 2 / 12                      # note 1
IN = 1 / 12

# ---------------------------------------------------------------- shapes (inches: d, bf, tf, tw) — kept equal to src/gen/steel.ts SHAPES
SH = {
    '8B13': (8.0, 4.0, 0.254, 0.23), '8WF17': (8.0, 5.25, 0.308, 0.23), '8WF28': (8.06, 6.54, 0.463, 0.285), '10B15': (10.0, 4.0, 0.27, 0.23),
    '10WF21': (9.9, 5.75, 0.34, 0.24), '10WF25': (10.08, 5.76, 0.43, 0.252), '10WF29': (10.22, 5.8, 0.5, 0.289), '10WF33': (9.73, 7.96, 0.435, 0.29),
    '12B14': (11.91, 3.97, 0.225, 0.2), '12B16.5': (12.0, 4.0, 0.269, 0.23), '12B19': (12.16, 4.0, 0.35, 0.235), '12B22': (12.31, 4.03, 0.425, 0.26),
    '12WF27': (11.96, 6.5, 0.4, 0.24), '12WF36': (12.24, 6.56, 0.54, 0.305), '14B22': (13.72, 5.0, 0.335, 0.23), '14WF30': (13.84, 6.73, 0.385, 0.27),
    '16B26': (15.65, 5.5, 0.345, 0.25), '16WF36': (15.85, 6.99, 0.428, 0.299), '16WF40': (16.0, 7.0, 0.503, 0.307), '16WF45': (16.12, 7.04, 0.563, 0.346),
    '18WF50': (18.0, 7.5, 0.57, 0.358),
}
def sh(s): d, bf, tf, tw = SH[s]; return dict(d=d * IN, bf=bf * IN, tf=tf * IN, tw=tw * IN)

# ---------------------------------------------------------------- Book 5 (5-AB1), the rows SA-3 uses: number -> (shape, type, Fy, left, right, remark)
B5 = {}
def row(no, shape, left, right, rem='', typ=100, fy=36): B5[no] = dict(shape=shape, type=typ, fy=fy, left=left, right=right, remark=rem)
for no, s, l, r in [
    (5834, '12B16.5', '111H', '283J'), (5835, '12B16.5', '283J', '111H'), (5836, '12B16.5', '26.5K', '26.5K'), (5837, '12B16.5', '238B', '238B'),
    (5838, '12B16.5', '26.5K', '26.5K'), (5839, '12B16.5', '111H', '111H'), (5840, '10B15', '17.4K', '17.4K'), (5841, '10WF21', '17.4K', '17.4K'),
    (5842, '10WF21', '503B', '513A'), (5843, '12B16.5', '26.5K', '26.5K'), (5844, '12B19', '26.5K', '26.5K'), (5845, '12B16.5', '26.5K', '111H'),
    (5846, '12B16.5', '111H', '26.5K'), (5847, '12B16.5', '111H', '26.5K'), (5848, '12B16.5', '26.5K', '111H'), (5849, '12B16.5', '26.5K', '26.5K'),
    (5850, '12B16.5', '106C', '111H'), (5851, '12B16.5', '217A', '217A'), (5852, '14B22', '283I', '26.5K'), (5853, '14B22', '111A', '26.5K'),
    (5854, '14B22', '26.5K', '283J'), (5855, '12B16.5', '111H', '26.5K'), (5856, '14B22', '111H', '111H'), (5857, '14B22', '26.5K', '111H'),
    (5858, '12B16.5', '111H', '26.5K'), (5859, '12WF27', '26.5K', '350B'), (5860, '12B16.5', '26.5K', '111H'), (5861, '12B16.5', '350B', '350A'),
    (5862, '12WF27', '350A', '26.5K'), (5863, '10WF33', '457A', '503B'), (5864, '8B13', '503B', '283I'), (5865, '8B13', '111H', '503B'),
    (5866, '8B13', '17.4K', '17.4K'), (5867, '8B13', '529A', '503B'), (5868, '8WF17', '111H', '503B'), (5869, '8WF17', '111H', '529A'),
    (5870, '16WF40', '111A', '353A'), (5871, '16WF40', '353A', '111A'), (5872, '14WF30', '353A', '353A'), (5873, '12B16.5', '111H', '111H'),
    (5874, '12B16.5', '26.5K', '213B'), (5875, '12WF27', '111H', '111H'), (5876, '12B16.5', '283J', '283J'), (5878, '12B16.5', '26.5K', '26.5K'),
    (5879, '12B16.5', '26.5K', '26.5K'), (5880, '12B16.5', '260C', '260C'), (5881, '12B22', '260C', '260C'), (5882, '12B16.5', '260C', '260C'),
    (5883, '10WF29', '260B', '513A'), (5884, '10WF29', '111H', '504'), (5885, '12B16.5', '111H', '111H'), (5886, '14WF30', '111A', '111H'),
    (5887, '12B16.5', '111H', '217A'), (5888, '10WF33', '111H', '111H'), (5889, '16WF36', '111A', '111H'), (5891, '12B16.5', '213B', '217A'),
    (5892, '12B16.5', '220A', '111H'), (5893, '16WF36', '343A', '350A'), (5894, '16B26', '238A', '238A'), (5895, '12B16.5', '26.5K', '26.5K'),
    (5896, '16WF36', '26.5K', '26.5K'), (5897, '12B16.5', '111H', '111H'), (5898, '8B13', '17.4K', '753'),
    (5900, '8B13', '753', '17.4K'), (5901, '8B13', '753', '17.4K'), (5902, '8B13', '753', '17.4K'), (5903, '8B13', '753', '525A'),
    (5904, '8B13', '753', '527A'), (5905, '8B13', '753', '526A'), (5906, '8B13', '753', '528A'), (5907, '14WF30', '528A', '527A'),
    (5908, '8B13', '526A', '526A'), (5909, '8B13', '503B', '503B'), (5910, '14WF30', '527A', '525A'), (5911, '14WF30', '525A', '524A'),
    (5912, '14WF30', '524A', '756A'), (5913, '16WF45', '26.5K', '260A'), (5914, '18WF50', '503B', '26.5K'), (5915, '18WF50', '503B', '26.5K'),
    (5916, '16WF45', '528A', '111A'), (5917, '10WF33', '457A', '503B'), (5918, '10WF21', '17.4K', '17.4K'), (5919, '10WF25', '260B', '260B'),
    (5920, '12B22', '260C', '260C'), (5922, '12WF36', '111H', '111A'), (5923, '10WF21', '283J', '111H'), (5924, '10WF21', '111H', '283J'),
    (1939, '12B16.5', '26.5K', '26.5K'), (5925, '8WF28', '283H', '111H'), (5927, '12B16.5', '26.5K', '26.5K'), (5929, '12B16.5', '503A', '283J'),
    (5332, '8B13', '17.4K', '17.4K'), (5355, '8B13', '508', '17.4K'), (5356, '12B14', '170G', '755'), (5357, '8B13', '17.4K', '753'),
    (5358, '8B13', '170G', '755'), (5359, '12B19', '508', '508')]:
    row(no, s, l, r)
row(5890, '12B16.5', '111H', '105H', 'end supports revised after fabrication, see 19-A-909 (5-AB1-177 remark 1)')
row(5930, '12B16.5', '503A', '507', 'detail 178A right end; left end sits on post (5-AB1-178 remarks 3, 4)')
row(5931, '12B16.5', '27.0K', '-', 'left end revised after fabrication, see 19-A-908 (5-AB1-178 remark 6)')

# ---------------------------------------------------------------- columns at this level (the user's Revit S-A-1 / S-A-2 outlines, true size)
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

# ---------------------------------------------------------------- the Revit centre lines (S-A-3), registered as extract_b6b5.py does
P5 = list(paths(to_svg(PDF, 5, '/tmp/wtc_svg_m5.svg')))
F = dict(x0=1457.583, y0=1187.88574, k=9.004771)   # (v2.12.6: registered again on the printout in Dropbox, as B4) the S-A-1 frame (the same view placement on every sheet of the set)
SEG = []
for sw, col, cl, pts in P5:
    if abs(sw - 1.8) > 0.01: continue
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        s = ((ax - F['x0']) / F['k'], (ay - F['y0']) / F['k'], (bx - F['x0']) / F['k'], (by - F['y0']) / F['k'])
        if math.hypot(s[2] - s[0], s[3] - s[1]) > 2.5 and abs(s[0]) < 110: SEG.append(s)
def find(x0, z0, x1, z1):
    best = min(SEG, key=lambda s: min(math.hypot(s[0] - x0, s[1] - z0) + math.hypot(s[2] - x1, s[3] - z1), math.hypot(s[0] - x1, s[1] - z1) + math.hypot(s[2] - x0, s[3] - z0)))
    d = min(math.hypot(best[0] - x0, best[1] - z0) + math.hypot(best[2] - x1, best[3] - z1), math.hypot(best[0] - x1, best[1] - z1) + math.hypot(best[2] - x0, best[3] - z0))
    if d > 0.1: raise SystemExit(f'no Revit line at {x0, z0, x1, z1} (nearest {best}, {d:.2f})')
    return best

# Each Revit line with the number read off SA-3 at its place (docs/readings/b5_framing.md has the crops' reading); offsets read off the
# original (the Revit labels carry few), feet above El 242 (None = note 1, +13'-2").
# 5355 and its hanger (v2.2.14, the user: "make sure those are sitting IN THEIR PLACE"): SA-3 draws them 2'-1" north of 5359 (and SA-4
# its hanger's dot ~2'-6" north), where the scan registered on 83 columns (rms 4 px) puts them at z -95.9; the "201'-3"" dimension (and
# the Revit, which followed it) would put them 3'-11" north (z -97.67): taken as drawn until v2.3.4
# v2.3.4 (the user: "match the ordinate string on the most updated/revised plan we have for it"): SA-3 rev 7 and SA-4 rev 6 both carry
# "201'-3"" (SA-4 for 5161 over the hanger): 5355, its hanger and 5161 on z = 103.583 - 201'-3" = -97.667
Z5355 = 103.583 - (201 + 3 / 12)
CORE = [  # (x0, z0, x1, z1) as drawn in the Revit (2 decimals), number, offset
    ((-66.09, -28.42, -66.09, -37.62), 5834, None), ((-66.09, -7.04, -66.09, -23.33), 5871, None), ((-66.03, -2.46, -66.03, 3.38), 5872, None),
    ((-66.06, 7.71, -66.06, 23.33), 5870, None), ((-66.06, 28.42, -66.06, 37.63), 5835, None), ((-42.16, -5.08, -64.66, -5.08), 5889, None),
    ((-38.49, -5.08, -15.37, -5.08), 5889, None), ((-42.16, 5.54, -64.66, 5.54), 5889, None), ((-38.49, 5.54, -15.37, 5.54), 5889, None),
    ((12.97, -5.08, 4.42, -5.08), 5892, None), ((-40.33, -7.08, -40.33, -24.83), 5847, None), ((-40.33, -3.08, -40.33, 3.54), 5873, None),
    ((-40.33, 7.54, -40.33, 24.83), 5848, None), ((-47.58, -25.58, -64.74, -25.58), 5885, None), ((-44.74, -25.58, -26.58, -25.58), 5886, None),
    ((-23.74, -25.58, -5.58, -25.58), 5886, None), ((-2.91, -25.58, 2.92, -25.58), 5887, None), ((23.76, -25.58, 5.59, -25.58), 5886, None),
    ((44.76, -25.58, 26.59, -25.58), 5922, None), ((47.59, -25.58, 64.76, -25.58), 5888, 12 + 2 / 12),
    ((-31.49, -5.83, -31.49, -24.83), 5849, None), ((-22.66, -5.83, -22.66, -24.83), 5849, None), ((-13.95, -7.08, -13.95, -24.83), 5853, None),
    ((-13.99, 3.38, -13.99, -2.75), 5873, None), ((-46.16, -27.83, -46.16, -37.62), 5834, None), ((-46.16, -23.33, -46.16, -5.83), 5845, None),
    ((-46.16, 23.33, -46.16, 6.29), 5846, None), ((-46.16, 27.83, -46.16, 37.63), 5835, None), ((-47.58, 25.58, -64.74, 25.58), 5885, None),
    ((-26.08, 25.58, -44.74, 25.58), 5886, None), ((-5.58, 25.58, -23.24, 25.58), 5886, None), ((-2.91, 25.58, 2.92, 25.58), 5897, None),
    ((22.76, 25.58, 5.59, 25.58), 5886, None), ((25.59, 25.58, 43.76, 25.58), 5922, None), ((46.59, 25.58, 64.76, 25.58), 5888, 12 + 2 / 12),
    ((-32.49, 6.29, -32.49, 24.83), 5849, None), ((-24.66, 6.29, -24.66, 23.33), 5847, None), ((-24.66, 27.83, -24.66, 37.63), 5839, None),
    ((-14.37, 7.71, -14.37, 24.83), 5854, None), ((-46.91, -20.0, -65.34, -20.0), 5844, None), ((-46.91, 20.0, -65.31, 20.0), 5844, None),
    ((-56.16, -19.25, -56.16, -5.83), 5843, None), ((-56.16, 19.25, -56.16, 6.29), 5843, None),
    ((-25.16, -27.83, -25.16, -37.62), 5834, None), ((-4.24, -27.83, -4.24, -37.62), 5839, None), ((-4.24, -23.33, -4.24, -5.12), 5850, None),
    ((-4.24, 23.33, -4.24, 7.67), 5855, None), ((-4.24, 27.83, -4.24, 37.63), 5839, None), ((4.26, -27.83, 4.26, -37.62), 5839, None),
    ((4.26, 23.33, 4.26, 7.58), 5856, None), ((4.26, 26.67, 4.26, 37.63), 5839, None), ((-6.1, -3.75, -12.53, -3.75), 5890, None),
    ((-2.97, -3.67, 2.97, -3.67), 5891, None), ((3.26, -24.83, 3.26, -4.42), 5851, None), ((-12.62, 6.92, 2.97, 6.92), 5894, None),
    ((14.42, 7.71, 14.42, 24.83), 5857, None), ((-3.33, -2.92, -3.33, 6.17), 5874, None), ((4.42, -1.75, 4.42, 3.75), 5875, None),
    ((13.67, 11.42, 5.01, 11.42), 5895, None), ((38.26, 11.42, 15.17, 11.42), 5896, None), ((15.01, -3.08, 15.01, 3.38), 5876, None),
    ((38.26, -6.54, 14.42, -6.54), 5893, None), ((39.01, -5.83, 39.01, -24.83), 5862, None), ((39.01, 4.79, 39.01, -4.33), 5861, None),
    ((39.01, 6.29, 39.01, 24.83), 5859, None), ((31.84, -7.29, 31.84, -24.83), 5849, None), ((25.17, -23.33, 25.17, -7.29), 5860, None),
    ((24.17, 23.33, 24.17, 12.17), 5858, None), ((25.76, 10.67, 25.76, -5.79), 5878, None), ((32.34, 10.67, 32.34, -5.79), 5879, None),
    ((31.84, 12.17, 31.84, 24.83), 5840, None), ((24.17, 27.83, 24.17, 37.63), 5835, None), ((14.01, -7.08, 14.01, -24.83), 5852, None),
    ((25.17, -27.83, 25.17, -37.62), 5834, None), ((39.01, 17.58, 65.34, 17.58), 5917, 12 + 2 / 12), ((66.09, 23.33, 66.09, 17.58), 5865, 12 + 2 / 12),
    ((66.09, 28.42, 66.09, 37.63), 5925, 8 + 2 / 12), ((39.01, -17.08, 65.84, -17.08), 5863, 12 + 2 / 12), ((66.59, -17.83, 66.59, -23.33), 5864, 12 + 2 / 12),
    ((-64.08, 42.63, -47.33, 42.63), 5880, None), ((-43.99, 42.63, -26.41, 42.63), 5881, None), ((-23.08, 42.63, -5.91, 42.63), 5881, None),
    ((2.92, 42.63, -2.91, 42.63), 5882, None), ((23.01, 42.63, 6.26, 42.63), 5881, None), ((44.01, 42.63, 26.34, 42.63), 5920, None),
    ((64.09, 42.54, 47.34, 42.54), 5919, 12 + 2 / 12), ((-64.08, 38.33, -47.33, 38.33), 5837, None), ((-51.74, 26.33, -51.74, 37.58), 5836, None),
    ((-35.16, 26.33, -35.16, 41.88), 5838, None), ((-14.58, 26.33, -14.58, 41.88), 5838, None), ((14.17, 41.88, 14.17, 26.33), 5838, None),
    ((31.84, 26.33, 31.84, 41.88), 5840, None), ((39.01, 26.33, 39.01, 41.88), 5840, None), ((45.17, 27.83, 45.17, 37.63), 5923, 12 + 2 / 12),
    ((55.76, 26.33, 55.76, 41.79), 5918, 12 + 2 / 12), ((67.42, 27.38, 79.61, 27.38), 5868, 8 + 2 / 12), ((80.67, 38.65, 80.67, 28.26), 5867, 8 + 2 / 12),
    ((73.51, 39.25, 73.51, 28.13), 5866, 8 + 2 / 12), ((67.42, 40.0, 78.65, 40.0), 5869, 8 + 2 / 12),
    ((-64.08, -38.33, -47.33, -38.33), 5837, None), ((-64.08, -42.62, -47.33, -42.62), 5880, None), ((-51.74, -26.33, -51.74, -37.58), 5836, None),
    ((-43.99, -42.62, -26.33, -42.62), 5881, None), ((-22.99, -42.62, -6.24, -42.62), 5881, None), ((-2.91, -42.62, 2.92, -42.62), 5882, None),
    ((5.92, -42.62, 23.09, -42.62), 5881, None), ((26.42, -42.62, 44.01, -42.62), 5920, None), ((47.34, -42.62, 64.09, -42.62), 5919, 12 + 2 / 12),
    ((67.42, -42.54, 88.13, -42.54), 5883, 10 + 2 / 12), ((-35.16, -26.33, -35.16, -41.87), 5838, None), ((-14.58, -26.33, -14.58, -41.87), 5838, None),
    ((14.17, -25.87, 14.17, -41.87), 5838, None), ((31.84, -25.87, 31.84, -41.87), 5840, None), ((39.01, -26.33, 39.01, -41.87), 5840, None),
    ((55.76, -26.33, 55.76, -41.87), 5918, 12 + 2 / 12), ((46.17, -27.83, 46.17, -37.62), 5924, 12 + 2 / 12),
    ((67.42, -27.33, 87.87, -27.33), 5884, 10 + 2 / 12), ((88.88, -28.3, 88.88, -42.54), 5842, 10 + 2 / 12), ((77.34, -28.08, 77.34, -41.79), 5841, 10 + 2 / 12),
    ((66.09, -37.62, 66.09, -28.42), 5924, 10 + 2 / 12),
    # the NE stair (SA-3, all +10'-8"): to the north wall's columns, 5359 across their feet, 5355 to the west
    ((90.01, -101.71, 90.01, -94.63), 5358, 10 + 8 / 12), ((78.88, -101.71, 78.88, -94.5), 5357, 10 + 8 / 12), ((71.09, -101.71, 71.09, -94.5), 5356, 10 + 8 / 12),
    ((70.34, -97.67, 63.76, -97.67), 5355, 10 + 8 / 12), ((89.28, -93.75, 71.84, -93.75), 5359, 10 + 8 / 12),
    # the two short 12B16.5s by 601 / 901 between 5885 and 5844: 1939 (the user's crops of SA-3, v2.2.2; 5-AB1: 12B16.5, 26.5K / 26.5K)
    ((-51.74, -24.83, -51.74, -20.75), 1939, None), ((-51.74, 24.83, -51.74, 20.75), 1939, None),
]

members = []
def mem(no, a, b, top, src, shape=None, ends=None, fix=''):
    r = B5.get(no) if no else None
    shp = shape or (r['shape'] if r else None)
    members.append(dict(no=no, shape=shp, a=[round(a[0], 4), round(a[1], 4)], b=[round(b[0], 4), round(b[1], 4)], top=round(REF + top, 4), src=src,
                        sched=r, fix=fix, ends=ends or {}))
for (x0, z0, x1, z1), no, off in CORE:
    s = find(x0, z0, x1, z1)
    # orient a -> b by the schedule's convention: a = the LEFT end (the end nearer the sheet's left; on vertical lines the one nearer the bottom)
    a, b = (s[0], s[1]), (s[2], s[3])
    if no == 5355: a, b = (a[0], Z5355), (b[0], Z5355)   # where SA-3 draws it (see Z5355)
    # v2.2.18, SA-3's strings read beam by beam (docs/readings/b5_strings.md): the north 5919's "146'-1 1/2"" (z -42.542, as 5883 beside
    # it); the Revit line was 1" south of it
    if no == 5919 and a[1] < 0: a, b = (a[0], 103.583 - (146 + 1.5 / 12)), (b[0], 103.583 - (146 + 1.5 / 12))
    if abs(a[0] - b[0]) > abs(a[1] - b[1]): (a, b) = (a, b) if a[0] < b[0] else (b, a)
    else: (a, b) = (a, b) if a[1] > b[1] else (b, a)
    shape = None if no else '12B16.5'
    mem(no, a, b, off if off is not None else TYP, f'SA-3 rev 7 beam {no or "(number illegible)"} ({(B5[no]["shape"] if no else "12B16.5")}'
        f'{", +%d\'-%d\"" % (int(off), round((off % 1) * 12)) if off is not None else ", +13\'-2\" (note 1)"}); plan position: the user\'s Revit S-A-3', shape=shape)

# ---------------------------------------------------------------- every line on its string (v2.4.1, RULES 111 / 118: "even 1" is too much")
# The Revit lines above give each member's place to within a fraction of an inch; the place itself is the string's (the SA-3 strings read
# beam by beam in v2.2.18, docs/readings/b5_strings_log.txt; 5847's "143'-11"" read in v2.4.1), or, for a line with no string of its own,
# the centre line of the columns it runs between (columns.json, themselves on their strings).  Each line is set exactly; a residual over
# 0.35" from its string is a move.  v2.4.1 read three of the log's strings again at 8 - 10x: 5849's is "135'-1"" (logged 135'-1 1/2"),
# the south row's "78'-0"" (logged 78'-0 1/2"), 5890's "107'-4"" (19-A-909 dimensions it; logged 107'-4 1/2"): the Revit had all three.  Lines between two columns whose centres differ (5870 / 5835 on
# 701 / 901, the v2.2.19 "columns' own strings" lines) keep the Revit's place: no string of their own.
def ft_in(s):
    import re
    m_ = re.fullmatch(r"(\d+)'-(\d+)(?: (\d+)/(\d+))?\"", s); f_, i_, n_, d_ = m_.groups()
    return int(f_) + (int(i_) + (int(n_) / int(d_) if n_ else 0)) / 12
EREF = 103.583                                   # the east / south reference lines (x, z = 103.583 - string)
STRINGS = {  # member number -> [(axis of the value, string)]: the strings that touch the member's own line (b5_strings_log.txt)
    5836: [('x', "155'-4\"")], 5838: [('x', "138'-9\""), ('x', "118'-2\""), ('x', "89'-5\"")], 5840: [('x', "71'-9\""), ('x', "64'-7\"")],
    5881: [('z', "146'-2 1/2\""), ('z', "60'-11 1/2\"")], 5880: [('z', "146'-2 1/2\""), ('z', "60'-11 1/2\"")], 5882: [('z', "146'-2 1/2\""), ('z', "60'-11 1/2\"")],
    5920: [('z', "146'-2 1/2\""), ('z', "60'-11 1/2\"")], 5845: [('x', "149'-9\"")], 5834: [('x', "149'-9\"")], 5846: [('x', "149'-9\"")],
    5886: [('z', "129'-2\""), ('z', "78'-0\"")], 5885: [('z', "129'-2\""), ('z', "78'-0\"")], 5887: [('z', "129'-2\"")], 5897: [('z', "78'-0\"")],
    5922: [('z', "129'-2\""), ('z', "78'-0\"")], 5888: [('z', "129'-2\""), ('z', "78'-0\"")],
    5849: [('x', "135'-1\""), ('x', "126'-3\""), ('x', "136'-1\""), ('x', "71'-9\"")], 5844: [('z', "123'-7\"")],
    5851: [('x', "100'-4\"")], 5852: [('x', "89'-7\"")], 5862: [('x', "64'-7\"")], 5861: [('x', "64'-7\"")], 5859: [('x', "64'-7\"")],
    5890: [('z', "107'-4\"")], 5891: [('z', "107'-3\"")], 5853: [('x', "117'-6 1/2\"")], 5876: [('x', "88'-7\"")], 5874: [('x', "106'-11\"")],
    5878: [('x', "77'-10\"")], 5879: [('x', "71'-3\"")], 5893: [('z', "110'-1 1/2\"")], 5854: [('x', "117'-11 1/2\"")],
    5896: [('z', "92'-2\"")], 5895: [('z', "92'-2\"")], 5894: [('z', "96'-8\"")], 5924: [('x', "57'-11\""), ('x', "37'-10\"")],
    5918: [('x', "47'-10\"")], 5841: [('x', "26'-3\"")], 5842: [('x', "14'-8 1/2\"")], 5919: [('z', "146'-1 1/2\"")], 5883: [('z', "146'-1 1/2\"")],
    5884: [('z', "130'-11\"")], 5863: [('z', "120'-8\"")], 5864: [('x', "37'-0\"")], 5866: [('x', "30'-1\"")], 5867: [('x', "22'-11\"")],
    5868: [('z', "76'-2 1/2\"")], 5837: [('z', "141'-11\""), ('z', "65'-3\"")], 5843: [('x', "159'-9\"")], 5847: [('x', "143'-11\"")],
    # v2.4.1, read on SA-3 for the lines the log had left on the Revit's place
    5917: [('z', "86'-0\"")], 5919: [('z', "146'-1 1/2\""), ('z', "61'-0 1/2\"")], 1939: [('x', "155'-4\"")],
    5356: [('x', "32'-6\"")], 5357: [('x', "24'-8 1/2\"")], 5358: [('x', "13'-7\"")], 5359: [('z', "197'-4\"")], 5355: [('z', "201'-3\"")],
}
SNAPLOG = []
_core_ids = [c['id'] for c in COLJ['core'] + COLJ['interior']]
_cxyz = {c['id']: (c['x'], c['z']) for c in COLJ['core'] + COLJ['interior']}
COLMOVED = {'706': 14.4164, '805': 14.4164}   # the Revit's x of the columns moved in v2.4.6
def snap(m):
    ax = 0 if abs(m['b'][0] - m['a'][0]) > abs(m['b'][1] - m['a'][1]) else 1; k = 1 - ax; lax = 'xz'[k]; lat = m['a'][k]
    best = None
    for a_, s_ in STRINGS.get(m['no'], []):
        if a_ != lax: continue
        v = round(EREF - ft_in(s_), 4)
        if abs(v - lat) < 0.75 * IN and (best is None or abs(v - lat) < abs(best[0] - lat)): best = (v, f'string "{s_}"')
    if best is None:
        for cid in _core_ids:
            v = round(_cxyz[cid][k], 4)
            if abs(v - lat) < 0.35 * IN and (best is None or abs(v - lat) < abs(best[0] - lat)): best = (v, f'column {cid}\'s centre line')
            # v2.4.6: 706 / 805 moved to "89'-0 1/2"" (SA-1 / SA-3 / SA-4); a line the Revit drew on their old centre line goes with them
            o_ = COLMOVED.get(cid)
            if o_ is not None and k == 0 and abs(o_ - lat) < 0.35 * IN: best = (v, f'column {cid}\'s centre line ("89\'-0 1/2"", moved v2.4.6)')
    if best is None: SNAPLOG.append(f'{m["no"]} ({lax} {lat:.4f}): no string or column line within reach, the Revit\'s place kept'); return
    SNAPLOG.append(f'{m["no"]} {lax} {lat:.4f} -> {best[0]:.4f} ({(best[0] - lat) * 12:+.2f}"), {best[1]}')
    m['a'][k] = m['b'][k] = best[0]
    m['src'] = m['src'].replace("plan position: the user's Revit S-A-3", f"plan position: {best[1]} (SA-3; the Revit's line {(best[0] - lat) * 12:+.2f}\")")
for m in members: snap(m)

# ---------------------------------------------------------------- the west strip (SA-3 only; the Revit does not draw it)
LINE = 103.583 - (194 + 8 / 12)           # the 14WF30s' and the posts' line, "194'-8"" west of the east reference line
POSTZ = [-20.0, -10.0, 0.0, 10.0, 20.0]   # the posts on it (S-A-1 / SA-2 550A)
W400 = {c['id']: c for c in RVT['perimeter_columns'] if c['wall'] == 400}
S_W = "SA-3 rev 7, the west strip (not in the user's Revit)"
for cid, no, off in [('457', 5900, 8 + 2 / 12), ('454', 5901, 8 + 2 / 12), ('451', 5902, 8 + 2 / 12), ('448', 5901, 8 + 2 / 12), ('445', 5902, 8 + 2 / 12),
                     ('442', 5903, 7 + 2 / 12), ('439', 5902, 7 + 2 / 12), ('436', 5904, 7 + 2 / 12), ('433', 5905, 7 + 2 / 12), ('430', 5904, 7 + 2 / 12),
                     ('427', 5905, 7 + 2 / 12), ('424', 5904, 7 + 2 / 12), ('421', 5906, 7 + 2 / 12), ('418', 5906, 7 + 2 / 12)]:
    c = W400[cid]
    mem(no, (c['x'], c['z']), (LINE, c['z']), off, f'{S_W}: 8B13 {no} from column {cid} to the 14WF30 line, +{int(off)}\'-{round((off % 1) * 12)}"'
        + (' (the last digit is under a 20-A-73 leader: 5906, the user v2.2.2: no 5908 runs here, a reused number)' if cid == '421' else '')
        + (' (5905: the user, v2.2.2; the scan\'s "5903" misread)' if cid == '433' else ''))
# the 14WF30 line: 5912 / 5911 (+8'-8") from 103 past 1100 to 500, 5910 (+7'-8") 500 -> the first post, 5907 (+7'-8") the last post -> 1000;
# they run beside 1100 / 500 / 1000 (the line is 0.48' west of the columns' faces) and butt at the columns' centre lines
C103 = CB['103']
mem(5912, (LINE, CB['1100']['z']), (LINE, C103['z'] + C103['sz'] / 2), 8 + 8 / 12, f'{S_W}: 14WF30 5912 (+8\'-8"), 103 to 1100', fix='ab',
    ends=dict(a=dict(to='beside', id='1100'), b=dict(to='col', id='103')))
mem(5911, (LINE, CB['500']['z']), (LINE, CB['1100']['z']), 8 + 8 / 12, f'{S_W}: 14WF30 5911 (+8\'-8"), 1100 to 500; at 500 coped 2 1/2" '
    'from the bottom clear of 5910 (v2.2.6, ASSUMED)', fix='ab',
    ends=dict(a=dict(to='beside', id='500', bf=round(6.5 * IN, 4), cope_bot=round(2.5 * IN, 4)), b=dict(to='beside', id='1100')))
# 500 (the user, v2.2.6: no detail found; our reading): 5910 and 5911 both name 525A and their tops differ by 12", so no splice: each
# has its own 525A plate on 500.  5903 frames into 5910's web exactly on 500's centre line, so 5910 runs 6" past it (its angles whole
# on 5910's web) and 5911's end there is coped 2 1/2" from its bottom, its bottom flange stopped 6 1/2" short, clear of 5910's top
PAST = 6.0
mem(5910, (LINE, POSTZ[0]), (LINE, CB['500']['z'] - PAST * IN), 7 + 8 / 12, f'{S_W}: 14WF30 5910 (+7\'-8"), 500 to the post at -20; '
    'run on 6" past 500\'s centre line to take 5903 (v2.2.6, ASSUMED)', fix='b', ends=dict(b=dict(to='beside', id='500', past=PAST)))
mem(5907, (LINE, CB['1000']['z']), (LINE, POSTZ[-1]), 7 + 8 / 12, f'{S_W}: 14WF30 5907 (+7\'-8"), the post at +20 to 1000', fix='a',
    ends=dict(a=dict(to='beside', id='1000')))
for z0, z1 in zip(POSTZ, POSTZ[1:]):
    mem(5908, (LINE, z1), (LINE, z0), 7 + 2 / 12, f'{S_W}: 8B13 5908 (+7\'-2") between the posts')
    mem(5909, (LINE, z1), (LINE, z0), TYP, f'{S_W}: 8B13 5909 (+13\'-2", no offset) between the posts, framing into the 18WF50s over the posts')
for z, no in zip(POSTZ, [5914, 5915, 5914, 5915, 5914]):
    mem(no, (LINE, z), (CB['701']['x'], z), TYP, f'{S_W}: 18WF50 {no} from the post at ({LINE:.2f}, {z:.0f}) to the 16WF40 line (sits on the post, 503B)')
# 5913 (v2.2.5, the audit's overlay on SA-3): on "146'-0"" (z -42.417), the core's north face line as 5880 beyond 501, from the 14WF30
# 5911 on the west line (26.5K) to 501 (260A); v2.2.1 - 4 had it on 500 / 501's centre line z -40
Z5913 = 103.583 - 146.0
mem(5913, (LINE, Z5913), (CB['501']['x'], Z5913), 9 + 2 / 12, f'{S_W}: 16WF45 5913 (+9\'-2"), "146\'-0"", from the 14WF30 5911 to 501')
mem(5916, (CB['1000']['x'], 40.0), (CB['1001']['x'], 40.0), 9 + 2 / 12, f'{S_W}: 16WF45 5916 (+9\'-2"), 1000 to 1001 (the Revit draws it)')
C101 = CB['101']
mem(5898, (C101['x'], -90.0), (C101['x'], C101['z']), 8 + 2 / 12, f'{S_W}: 8B13 5898 (+8\'-2"), from 101 south to 5900')
mem(5332, (C101['x'], -80.0), (C101['x'], -90.0), 8 + 2 / 12, f'{S_W}: 8B13 5332 (+8\'-2"), 5900 to 5901 under 5898\'s line (5-AB1-160)')

# ---------------------------------------------------------------- the part framing plan by 803 (+8'-10"), after 19-A-908
PX0, PX1 = 103.583 - (117 + 11.5 / 12), 103.583 - (106 + 11 / 12)     # "117'-11 1/2"", "106'-11"" west of the east reference line
PZ1 = 103.583 - (85 + 7.5 / 12)                                           # "85'-7 1/2"" north of the south reference line
PZ0 = PZ1 - (9 + 1 / 12)                                                  # 5927, "9'-1"" north of 5930 (ASSUMED: the string's ends)
C803 = CB['803']
S_P = 'SA-3 rev 7 part framing plan (+8\'-10"), 19-A-908'
mem(5929, (PX0, PZ1), (PX0, C803['z'] + C803['sz'] / 2), 8 + 10 / 12, f'{S_P}: 12B16.5 5929 from 803 south into 5930 over the post', fix='b')
mem(5930, (PX0, PZ1), (PX1 + 2 * IN, PZ1), 8 + 10 / 12, f'{S_P}: 12B16.5 5930 on the posts (left end sits on its post); its right end at 5931 (detail 178A, with the connections)', fix='b')
mem(5927, (PX0, PZ0), (PX1, PZ0), 8 + 10 / 12, f'{S_P}: 12B16.5 5927; the inset\'s label reads "(+8\'-0")" with the "1" of "10" likely faded: at +8\'-0" its top would stand 2" over 5929 / 5931\'s bottoms, no web to take its 26.5K / 26.5K (5-AB1) standard connections: +8\'-10" as the other three and the Revit; "9\'-1"" north of 5930 (ASSUMED reading of the string)')
mem(5931, (PX1, PZ1), (PX1, C803['z']), 8 + 10 / 12, f'{S_P}: 12B16.5 5931; 19-A-908: its north end cut and carried on the 6" block wall at the voided beam 166 / removed post C-7 (803\'s centre line)', fix='b')

# ---------------------------------------------------------------- resolve the ends: carried to the column face or the girder's web (the user, v2.0.3 / v2.2)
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

notes = []
COLDET = {'111A', '111H', '260A', '260B', '260C', '283H', '283I', '283J', '213B', '217A', '238A', '238B', '343A', '353A', '529A', '753', '755', '756A', '105H', '106C'}
# beams that sit on a post run over its cap plate to the cap's far edge (detail 552); the rest of a post's beams frame into them or the pipe
R35, R3 = 2.0 * IN, 1.75 * IN            # 3 1/2" std pipe OD 4.000", 3" std OD 3.500" (1966 Manual)
X73 = 103.583 - (199 + 4 / 12)            # 20-A-73's posts, "199'-4"" on SA-3's cloud
HX = [103.583 - (32 + 8 / 12), 103.583 - (13 + 5 / 12), 103.583 - (39 + 10 / 12)]; HZ = [103.583 - (197 + 4 / 12), Z5355]
HANG = {(round(x, 4), round(z, 4)) for x, z in [(HX[0], HZ[0]), (HX[1], HZ[0]), (HX[2], HZ[1])]}
POSTS = [(LINE, z, R35, no, 1.0) for z, no in zip(POSTZ, [5914, 5915, 5914, 5915, 5914])] + [
    (88.7501, -27.4168, R35, 5884, 1.0), (66.4166, -17.0835, R35, 5863, 1.0), (66.4166, 17.5833, R35, 5917, 1.0), (80.5, 27.3749, R35, 5868, 1.0),
    (PX0, PZ1, R35, 5930, 1.0), (103.583 - (107 + 10 / 12), PZ1, R35, None, 1.0),
    # the NE stair's hangers (SA-3 / SA-4 circles, dimensioned on both: "32'-8"", "13'-5"", "39'-10"" west of the east reference line,
    # "197'-4"" / "201'-3"" north of the south one; note 3: 3 1/2" std pipe; 5355 / 5359 "508": the beam runs 4 3/4" past the pipe)
    (HX[0], HZ[0], R35, 5359, 9.5 * IN), (HX[1], HZ[0], R35, 5359, 9.5 * IN), (HX[2], HZ[1], R35, 5355, 9.5 * IN)] + [(X73, z, R3, None, 5 * IN) for z in (-10.0, 0.0, 10.0, 20.0, 30.0)]
def onpost(m, end):
    for (x, z, r, no, cw) in POSTS:
        if abs(m[end][0] - x) < 1.6 and abs(m[end][1] - z) < 1.6 and abs(m[end][1 - axis(m)] - (x, z)[1 - axis(m)]) < 0.6: return (x, z, r, no, cw)
for passno in (0, 1):
  for m in members:
    for end in ('a', 'b'):
        if end in m['fix']:
            # a fixed end stays where it is drawn, but what it meets is still named (5929 at 803, 283J; v2.2.5)
            if not m['ends'].get(end):
                h = hit(m, end)
                if h and abs(h[0]) < 0.05 and h[1] in ('col', 'beam'):
                    m['ends'][end] = dict(to=h[1], id=h[2] if h[1] == 'col' else h[2]['no'])
            continue
        ps = onpost(m, end)
        if ps and ps[3] == m['no']:
            ax = axis(m); q = m['b' if end == 'a' else 'a']; sgn = 1 if m[end][ax] > q[ax] else -1
            m[end][ax] = round((ps[0], ps[1])[ax] + sgn * ps[4] / 2, 4); m['ends'][end] = dict(to='post', at=[ps[0], ps[1]]); continue
        h = hit(m, end)
        det = (m['sched'] or {}).get('left' if end == 'a' else 'right')
        if h and h[1] == 'beam' and det in COLDET:
            # a column's detail on an end the lines take to a girder (5891 at 704, 213B; 5851 by 705 / 605, 217A): the column it names
            hc = hit(m, end, cols_only=True, side_gap=0.0)
            if hc and hc[0] < 2.0: h = hc
        if ps and ps[3] is not None and (round(ps[0], 4), round(ps[1], 4)) not in HANG:
            pr = next(g for g in members if g['no'] == ps[3])
            ptop = pr['top'] - sh(pr['shape'])['d'] - 0.75 * IN
            low = m['top'] - sh(m['shape'])['d'] < ptop - 1e-3   # the pipe reaches this beam's depth: it frames into the pipe's side
        else: low = False
        if ps and (h is None or h[1] == 'col' or low):
            ax = axis(m); q = m['b' if end == 'a' else 'a']; sgn = 1 if m[end][ax] > q[ax] else -1
            m[end][ax] = round((ps[0], ps[1])[ax] - sgn * ps[2], 4); m['ends'][end] = dict(to='pipe', at=[ps[0], ps[1]]); continue
        if h is None:
            if passno: notes.append(f'{m["no"]} at {m[end]}: nothing met, left as drawn')
            continue
        t, kind, what = h
        if abs(t) < 1e-4 and m['ends'].get(end): continue
        ax = axis(m); q = m['b' if end == 'a' else 'a']; sgn = 1 if m[end][ax] > q[ax] else -1
        m[end][ax] = round(m[end][ax] + sgn * t, 4)
        m['ends'][end] = dict(to=kind, id=what if kind in ('col', 'beside') else what['no'])

# copes: where a beam meets a girder's web, its flanges stop at the girder's flange edge when they would meet its flanges
for m in members:
    S = sh(m['shape']); top, bot = m['top'], m['top'] - S['d']
    for end in ('a', 'b'):
        e = m['ends'].get(end)
        if not e or e['to'] != 'beam': continue
        g = next(g for g in members if g['no'] == e['id'] and axis(g) != axis(m) and abs(g['a'][axis(m)] - m[end][axis(m)]) < 1.0
                 and min(g['a'][1 - axis(m)], g['b'][1 - axis(m)]) - 0.7 <= m[end][1 - axis(m)] <= max(g['a'][1 - axis(m)], g['b'][1 - axis(m)]) + 0.7)
        G = sh(g['shape']); gt, gb = g['top'], g['top'] - G['d']
        back = max(0.0, G['bf'] / 2 - G['tw'] / 2)
        e['girder_top'] = gt; e['girder_bot'] = gb
        e['tf'] = round(back, 4) if top > gt - G['tf'] - 1e-4 else 0.0              # top flange stops at the girder's flange edge
        e['bf'] = round(back, 4) if bot < gb + G['tf'] + 1e-4 else 0.0              # bottom flange likewise
        e['cope_top'] = round(max(0.0, top - (gt - G['tf'])) + (0.5 * IN if e['tf'] else 0), 4) if e['tf'] else 0.0
        e['cope_bot'] = round(max(0.0, (gb + G['tf']) - bot) + (0.5 * IN if e['bf'] else 0), 4) if e['bf'] else 0.0

# 'under' ends (5863 / 5917 under the 12WF27s, detail 457A): the lower beam runs on under the girder to its flange's far edge
for m in members:
    for end in ('a', 'b'):
        e = m['ends'].get(end)
        if not e or e['to'] != 'under': continue
        g = next(g for g in members if g['no'] == e['id'] and axis(g) != axis(m) and abs(g['a'][axis(m)] - m[end][axis(m)]) < 1.0)
        ax = axis(m); q = m['b' if end == 'a' else 'a']; sgn = 1 if m[end][ax] > q[ax] else -1
        m[end][ax] = round(g['a'][ax] + sgn * sh(g['shape'])['bf'] / 2, 4); e['girder'] = g['no']; e['at'] = g['a'][ax]
# 350A / 350B (6-AB1-157.1 / .3): the 12WF27s 5859 / 5862 run on beside 806 / 707 to the columns' centre lines, where they are spliced
# to 5861 (web PL P); their flange on the column's side is cut where it passes the column ("cut not chip"), 1/4" off its face
for no, end, cid in [(5859, 'b', '806'), (5862, 'a', '707')]:
    m = next(m for m in members if m['no'] == no); c = CB[cid]; ax = axis(m)
    q = m['b' if end == 'a' else 'a']; sgn = 1 if m[end][ax] > q[ax] else -1
    near = (c['x'], c['z'])[ax] - sgn * (c['sz'] if ax else c['sx']) / 2
    m[end][ax] = round((c['x'], c['z'])[ax], 4)
    lat = m[end][1 - ax]; face = (c['x'], c['z'])[1 - ax] - (c['sx'] if ax else c['sz']) / 2 * (1 if (c['x'], c['z'])[1 - ax] > lat else -1)
    side = 1 if face > lat else -1
    m['ends'][end] = dict(to='beside', id=cid, cut=dict(len=round(abs(m[end][ax] - near) + 0.25 * IN, 4), side=side, ax=1 - ax,
                                                        keep=round(abs(face - lat) - 0.25 * IN, 4)))

# 513A (6-AB2-160; the user left the reading to us, v2.2.6): the H in the sheet's plan is interior column 509 (x 90.0, z -40.0).
# 5842 (10WF21) passes beside 509's west flange tips, held there by PL 5/8 welded to the column's flange, 2 - 7/8" A325 @ 5" through
# its web; 5883 (10WF29) frames into 5842's web on the standard connection (17.4K) drawn
# 509 stands between 5884's line and 5883's: 5842 passes it on the way north and runs 6" past 5883's line, so 5883's angles meet its web
m = next(m for m in members if m['no'] == 5842); c = CB['509']; z5883 = next(g for g in members if g['no'] == 5883)['a'][1]
m['b'][1] = round(z5883 - 0.5, 4); m['ends']['b'] = dict(to='free', side='509', at=c['z'])

# ---------------------------------------------------------------- posts (S-A-1 / SA-2 550A, 3 1/2" standard pipe; 20-A-73 3")
def under(x, z, nos):
    """the bottom of the lowest beam among `nos` whose line passes over (x, z) or ends on it"""
    def on(m):
        ax = axis(m); lo, hi = sorted([m['a'][ax], m['b'][ax]]); v = (x, z)
        return abs(m['a'][1 - ax] - v[1 - ax]) < 0.6 and lo - 0.6 <= v[ax] <= hi + 0.6
    ms = [m for m in members if m['no'] in nos and on(m)]
    if not ms: raise SystemExit(f'post ({x}, {z}): no carried beam among {nos}')
    return min(m['top'] - sh(m['shape'])['d'] for m in ms)
PP = {(round(p['x'], 2), round(p['z'], 2)): p for p in RVT['pipe_posts']}
posts = []
def post(x, z, nos, pipe, base, cap, src):
    posts.append(dict(x=round(x, 4), z=round(z, 4), pipe=pipe, base=base, cap=cap, top=round(under(x, z, nos) - cap['t'], 4), carries=nos, src=src))
CAP552 = dict(t=0.75 * IN, w=12 * IN, src='6-AB2-197 detail 552 (post): PL 3/4 on the post under the beam, 12" (plan a-a); its 4 - 3/4" bolts with the connections')
CAP73 = dict(t=0.5 * IN, w=5 * IN, src='20-A-73 section b-b: PL 5 x 1/2 x 0\'-5" welded under the beam\'s bottom flange')
for z, no in zip(POSTZ, [5914, 5915, 5914, 5915, 5914]):
    post(LINE, z, [no], 3.5, '550A', CAP552, f'SA-3 / SA-2 (550A, 6-AB2-197): 3 1/2" std pipe post under 18WF50 {no} at "194\'-8""')
post(88.7501, -27.4168, [5884, 5842], 3.5, '550A', CAP552, 'SA-3 "14\'-10" / 131\'-0" post"; SA-2 550A: under 5884 / 5842 (+10\'-2")')
post(66.4166, -17.0835, [5863], 3.5, '550A', CAP552, 'SA-3 "37\'-2" post"; SA-2 550A: under 5863 / 5864 (+12\'-2")')
post(66.4166, 17.5833, [5917], 3.5, '550A', CAP552, 'SA-3 "37\'-2" post"; SA-2 550A: under 5917 / 5865 (+12\'-2")')
post(80.5, 27.3749, [5868], 3.5, '550A', CAP552, 'SA-3 "23\'-1" post"; SA-2 550A: under 5868 (+8\'-2")')
post(PX0, PZ1, [5930], 3.5, '550A', CAP552, 'SA-3 part plan; SA-2 550A (117\'-11 1/2", 85\'-7 1/2"): 5930\'s left end sits on it (remark 4)')
post(103.583 - (107 + 10 / 12), PZ1, [5930], 3.5, '550A', CAP552, 'SA-2 550A "107\'-10"": under 5930 by its east end')
for z, no in [(-10.0, 5905), (0.0, 5904), (10.0, 5905), (20.0, 5904), (30.0, 5906)]:
    post(X73, z, [no], 3.0, '20-A-73', CAP73, f'20-A-73 (SA-3 / SA-2 cloud, revision 5): 3" std pipe post under 8B13 {no} (+7\'-2"), "199\'-4"", on a 2\'-0" x 2\'-0" pier to rock')
# 20-A-2 (Book 20, 7-17-68, revised to 11-20-68): a 6" x-strong pipe post at "120'-1"" / "63'-2 1/2"", PL 10 x 3/4 x 0'-10" at El 242.00
# (anchor bolts 3 1/2" each way of the centre, sec. c-c), PL 7 x 3/4 x 0'-7" under the S-2 (El 274) member it carries at its "(-5)",
# web stiffeners 3/8 both sides in it.  That member's size is not legible on 20-A-2 (the two 10WF21 (-5) frame into it; SA-5 not at
# hand): its depth taken as 8" (ASSUMED, ASKED); the stiffeners come with B3's framing.
S2_BOT = 274.0 - 5 * IN - 8.0 * IN        # v2.5.5: the member over the post is 8I23.0 (-5) (the user's read of 20-A-2), 8" deep
posts.append(dict(x=-16.5, z=40.3955, pipe='6xs', base='20-A-2', cap=dict(t=0.75 * IN, w=7 * IN, src='20-A-2 Det. A: PL 7 x 3/4 x 0\'-7" welded to the pipe under the S-2 member'),
                  top=round(S2_BOT - 0.75 * IN, 4), carries=[], src='20-A-2 (Book 20): 6" x-strong pipe post at 120\'-1" / 63\'-2 1/4" (v2.5.1: re-read on 20-A-2, was 63\'-2 1/2") from El 242 to S-2 (El 274); the member over it 8I23.0 at (-5) (20-A-2, the user\'s read, v2.5.5)'))
# v2.4.1: the cap under the beam that sits on each 550A post is the plate its Book 5 detail names (6-AB2-153 503A / 503B, 504A; 6-AB2-155
# 507), on 552's plan (12" along the beam): 503B PL 5/8, 503A / 504 / 507 PL 1/2 (v2.2 had 552's PL 3/4 under every one)
def sitting_detail(px, pz):
    best = None
    for m in members:
        for end in ('a', 'b'):
            e = m['ends'].get(end) or {}
            if e.get('to') == 'post' and abs(e['at'][0] - px) < 0.05 and abs(e['at'][1] - pz) < 0.05:
                det = m['sched']['left' if end == 'a' else 'right']
                if best is None or sh(m['shape'])['d'] > best[1]: best = (det, sh(m['shape'])['d'], m['no'])
    return best
for p in posts:
    if p['base'] != '550A': continue
    sd = sitting_detail(p['x'], p['z'])
    det = sd[0] if sd else ('507' if any(m['sched'] and m['sched'].get('right') == '507' and abs(m['b'][0] - p['x']) < 2 and abs(m['b'][1] - p['z']) < 0.1 for m in members) else None)
    tP = {'503A': 0.5, '503B': 0.625, '504': 0.5, '507': 0.5}.get(det)
    if tP:
        old_t = p['cap']['t']; p['cap'] = dict(t=round(tP * IN, 6), w=12 * IN, src=f'6-AB2-{"155 detail 507" if det == "507" else "153 detail " + det}: PL {"5/8" if tP > 0.6 else "1/2"} on the post under {sd[2] if sd else "the beam"} (552\'s 12" plan), 5/16 weld to the pipe')
        p['top'] = round(p['top'] + old_t - p['cap']['t'], 4)
for p in posts:
    if p['base'] not in ('550A',): continue
    if p['base'] == '550A' and not any(abs(p['x'] - q['x']) < 0.05 and abs(p['z'] - q['z']) < 0.05 for q in RVT['pipe_posts']): raise SystemExit(f'post {p} not on S-A-1')

# ---------------------------------------------------------------- the 10C15.3 outside walls 300 / 200 (SA-3 "+11'-0"", 6-AB2-25: by others, top El 253'-0")
W = {c['id']: c for c in RVT['perimeter_columns']}
def wall(ids): return [W[i] for i in ids]
south = sorted((c for c in RVT['perimeter_columns'] if c['wall'] == 300), key=lambda c: c['x'])
east = sorted((c for c in RVT['perimeter_columns'] if c['wall'] == 200), key=lambda c: c['z'])
chan = dict(shape='10C15.3', top=253.0, d=10.0 * IN, bf=2.6 * IN, tf=0.436 * IN, tw=0.24 * IN, gap=3 * IN,
            src='SA-3 rev 7 "10[15.3 (+11\'-0")" along walls 300 / 200 and the SE corner; 6-AB2-25 sections / plans P02A - E: the channel (by others) on the '
                'plaza side of the columns, its web 3" off the column face and the toes out to the plaza, top El 253\'-0", L8 x 4 x 7/16 top and bottom (P02A), 2 - 3/4" bolts each flange')
out_s = max(c['z'] + c['sz'] / 2 for c in south)        # the columns' outer faces
out_e = max(c['x'] + c['sx'] / 2 for c in east)
runs = []
# 20-ft pieces, spliced at every second column's centre line (the labels stand once in two bays; ASSUMED)
def pieces(cols, key):
    xs = [c[key] for c in cols]
    k = 0; out = []
    while k < len(xs) - 1:
        j = min(k + 2, len(xs) - 1); out.append((xs[k], xs[j])); k = j
    return out
# the chain turns at the corner columns' outer corners: across the chamfer from 301's to 259's (the face line touching both)
cs, ce = south[-1]['x'] + south[-1]['sx'] / 2, east[-1]['z'] + east[-1]['sz'] / 2
for a, b in pieces(south, 'x'): runs.append(dict(wall=300, a=[a, out_s], b=[cs if abs(b - south[-1]['x']) < 1e-6 else b, out_s]))
for a, b in pieces(east, 'z'): runs.append(dict(wall=200, a=[out_e, a], b=[out_e, ce if abs(b - east[-1]['z']) < 1e-6 else b]))
runs.append(dict(wall='SE', a=[cs, out_s], b=[out_e, ce]))
# The angles only where SA-3's P02 tags point (the user, v2.2.8: "ONLY AT THE POINTS SHOWN", "Typ." to those points): wall 300 P02D at
# 359, P02B at 315, P02A at 306, P02E at 301; wall 200 P02C at 201, P02A at 236, P02B at 251.  Under 19-A-926's tees (342, 330, 318, 312;
# 301 has P02E) its section draws the "Exist. L" on the channel: the same L8 x 4 x 7/16 top and bottom (as P02A).
P02 = {'359': 'P02D', '315': 'P02B', '306': 'P02A', '301': 'P02E', '201': 'P02C', '236': 'P02A', '251': 'P02B',
       '342': 'P02A', '330': 'P02A', '318': 'P02A', '312': 'P02A'}
P02_SRC = {'342': '19-A-926', '330': '19-A-926', '318': '19-A-926', '312': '19-A-926'}
angles = []
for c in south + east:
    if c['id'] not in P02: continue
    angles.append(dict(col=c['id'], wall=c['wall'], x=c['x'], z=c['z'], width=(c['sx'] if c['wall'] == 300 else c['sz']), kind=P02[c['id']],
                       by=P02_SRC.get(c['id'], 'SA-3 tag')))
assert len(angles) == len(P02), sorted(set(P02) - {a['col'] for a in angles})

# ---------------------------------------------------------------- the connections (Book 6 / Book 20; tools/plans/connections.py)
import connections
KIN = {'16B26': 13 / 16, '14B22': 13 / 16, '12B22': 3 / 4, '12B19': 11 / 16, '12B16.5': 5 / 8, '12B14': 9 / 16, '10B15': 9 / 16, '8B13': 9 / 16, '8B15': 5 / 8,
       '8WF17': 11 / 16, '8WF28': 0.84, '10WF21': 0.69, '10WF25': 0.81, '10WF29': 0.88, '10WF33': 0.94, '12WF27': 0.88, '12WF36': 1.0, '14WF30': 0.88,
       '16WF36': 0.94, '16WF40': 1.0, '16WF45': 1.06, '18WF50': 1.06}      # = src/gen/steel.ts KIN
# v2.12.6: 283J's beams end at the side plates' edges (its section b-b), not between them (5835 at 1001)
for m in members:
    for e_, k_ in (('a', 'left'), ('b', 'right')):
        if m.get('sched') and m['sched'][k_] == '283J' and m['ends'][e_].get('to') == 'col':
            c_ = CB[m['ends'][e_]['id']]; ax_ = axis(m); q_ = m['b' if e_ == 'a' else 'a']; sg_ = 1 if m[e_][ax_] > q_[ax_] else -1
            if ax_ == 1: m[e_][1] = round(min(m[e_][1] * sg_, (c_['z'] - sg_ * c_['sz'] / 2) * sg_) * sg_, 4)
conns = connections.build(members, posts, sh, axis, CB, col_face, extra=dict(k=KIN, x73=X73, span=col_span))
def side343(no, cid, det, spec):
    """v2.12.6: 343A (6-AB1-150): the beam runs before the edge of the column's side plate, its end 3" past that plate's middle: the seat PL 1/2 x 5" on PL 1/2 x 1'-0" under the
    plate's middle, L 6 x 4 x 3/8 x 0'-6" on the top flange against the edge (2 - 3/4"), 3 - 3/4" through the bottom flange; the flange cut where it meets the edge"""
    i = next(j for j, m in enumerate(members) if m['no'] == no); m = members[i]; g = f'm{i}a'; S_ = sh(m['shape']); c = CB[cid]; lat = m['a'][1]; T = m['top']; B = T - S_['d']; h = S_['bf'] / 2
    P, Bo = conns['parts'], conns['bolts']; P[:] = [p for p in P if p['g'] != g]; Bo[:] = [b for b in Bo if b['g'] != g]
    pl = min(c['x'] + c['sx'] / 2, 1e9); t2 = spec['t2'] * IN; aw = 1 if lat > c['z'] else -1; tip = c['z'] + aw * c['sz'] / 2; xm = pl - t2 / 2; x0 = xm - 3 * IN; oe = lat + aw * h
    old = m['a'][0]; m['a'][0] = round(x0, 4); src = f'{no} ({m["shape"]}) left end, Book 5 support {det}: 6-AB1-150 detail {det} (before the edge of {cid}\'s side plate): '; tag = f'conn:{no}a'
    m.setdefault('fcuts', []).append(dict(t0=0, t1=round(pl + .5 * IN - x0, 4), side=-aw, keep=round((lat - tip) * aw - .0625 * IN, 4)))
    def bx(X0, X1, z0, z1, e0, e1, w, t): P.append(dict(lo=[round(X0, 5), round(e0, 5), round(min(z0, z1), 5)], hi=[round(X1, 5), round(e1, 5), round(max(z0, z1), 5)], g=g, src=src + w, tag=f'{tag}:{t}'))
    bx(x0, x0 + 5 * IN, tip, oe, B - .5 * IN, B, 'seat PL 1/2, 5" long', 'seatPL'); bx(xm - .25 * IN, xm + .25 * IN, tip, tip + aw * 8 * IN, B - 12.5 * IN, B - .5 * IN, 'PL 1/2 x 1\'-0" under it, on the side plate\'s middle', 'stiffener')
    w = 'L 6 x 4 x 3/8 x 0\'-6" on the top flange, 2 - 3/4"'; bx(x0, x0 + 6 * IN, tip, tip + aw * 6 * IN, T, T + .375 * IN, w, 'top'); bx(x0, x0 + 6 * IN, tip, tip + aw * .375 * IN, T + .375 * IN, T + 4 * IN, w, 'top')
    zg = lat + aw * 1.75 * IN
    for q in (1.5, 4.5): Bo.append(dict(ax=1, p=[round(x0 + q * IN, 5), round(zg, 5)], c0=round(T + .375 * IN, 5), c1=round(T - S_['tf'], 5), d=.75, flat='z', g=g, src=src + w))
    for q, z in ((1.25, zg), (4.25, zg), (4.25, lat - aw * 1.75 * IN)):
        if (z - tip) * aw > .7 * IN: Bo.append(dict(ax=1, p=[round(x0 + q * IN, 5), round(z, 5)], c0=round(B - .5 * IN, 5), c1=round(B + S_['tf'], 5), d=.75, flat='z', g=g, src=src + '3 - 3/4" in the bottom flange (one left out where the column\'s edge stands)'))
side343(5893, '706', '343A', dict(t2=3.0))
for m in members:                                               # 528A's plan: the 14WF30 runs on past the 8B13's centre line, room for both its angles
    if m['no'] == 5907:
        e_ = max('ab', key=lambda k: m[k][1]); m[e_][1] = round(m[e_][1] + 4.5 * IN, 4)
_fl = connections.fills(members, conns['parts'], conns['bolts'], sh, axis); conns['parts'] += _fl; conns['notes'].append(f'{len(_fl)} fills between a plate and the shallower of two beams (v2.8.8)')
# the hangers' tops (SA-4, framing plan Sub Level 3, El 264; note 1: beams at -15" below the reference floor line): under 12B16.5 5161
# (5-AB1: type 700, supports 739 / 739) at the two west hangers, under 18WF55 5168 ("13'-5"", the Revit S-A-4's line) at the east one;
# detail 551: PL 3/4 on the pipe's top, 4 - 3/4" bolts to the beam's bottom flange (with B4's framing)
# (v2.2.17, B4 framed: both are Book 5 type 700, the plan's top of steel the top of their PL 1 - 3/8 on 5161, 1/2 on 5168 - so the beams' own
# bottoms are those plates lower; the west hanger's line is ASKED: SA-4 puts 5161 on "201'-3"" (z -97.67), SA-3 draws 5355 and the pipe on z -95.9)
UP = {round(HX[0], 3): (262.75 - (0.375 + 12.0) * IN, 'x', '12B16.5 5161'), round(HX[1], 3): (262.75 - (0.5 + 18.12) * IN, 'z', '18WF55 5168'), round(HX[2], 3): (262.75 - (0.375 + 12.0) * IN, 'x', '12B16.5 5161')}
for h in conns['pipes']:
    bot, run, nm = UP[round(h['x'], 3)]
    h.update(e1=round(bot - 0.75 * IN, 5), plate=dict(t=0.75 * IN, along=12 * IN, across=6 * IN, run=run), od=4.0, wall=0.226,
             src=f'SA-3 / SA-4 note 3 hanger: 3 1/2" std pipe (O.D. 4.000", wall 0.226") from {h["carries"]}\'s PL 3/4 (508) up to {nm}\'s bottom flange (SA-4, El {bot:.3f}); '
                 f'6-AB2-197 detail 551: PL 3/4 (12" along the beam; its width ASSUMED 6"), its 4 - 3/4" bolts with B4\'s framing')
notes += conns['notes']

out = dict(level='B5', name='Sub-Level 4 framing (El 253), SA-3 rev 7', ref=REF, typ=REF + TYP, shapes={k: dict(zip(('d', 'bf', 'tf', 'tw'), v)) for k, v in SH.items()},
           source='tools/plans/b5_framing.py (SA-3 rev 7; the user\'s Revit S-A-3; Book 5 5-AB1; Book 6 6-AB2-25 / 197; 19-A-908 / 909; 20-A-73)',
           members=members, posts=posts, conn_parts=conns['parts'], bolts=conns['bolts'], hangers=conns['pipes'], channel=chan, channel_runs=runs, channel_angles=angles, notes=notes)
for m in out['members']: m.pop('fix', None)
p = os.path.join(ROOT, 'data', 'tower_a', 'b5_framing.json')
json.dump(out, open(p, 'w', newline='\n'), indent=1)
print(len(members), 'members', len(posts), 'posts', len(runs), 'channel pieces', len(angles), 'angle pairs')
print('\n'.join(notes))
print('\n'.join(SNAPLOG))
nos = sorted({m['no'] for m in members if m['no']})
print('numbers used', len(nos), 'not in Book 5:', [n for n in nos if n not in B5])
