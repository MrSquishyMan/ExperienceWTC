#!/usr/bin/env python3
"""Tower B's PATH side floor (v2.1.9) -> data/tower_b/path_floor.json, in Tower A's frame (x east, z south, the tower's centre the
origin; src/world/frame.ts turns it a quarter to Tower B), like tools/plans/foundations_b.py.

The user (v2.1.9): build the architectural floor east of the core's mini retaining wall (walls later), only inside Tower B's footprint
(about 5 ft out where needed, as the foundations).  Unassigned Area #4: dustproof concrete, El 245'-0".  Unoccupied Area #6 (the
crawl space under the El 250 platform slab): a slab at El 245'-0" (the user: 243 or 245, 245 more likely).  Between the tracks:
dustproof gravel fill (ballast), El 244'-11", on filter stone (6") over the rock at El 243.  The tracks on concrete slabs: top of rail
El 246'-6", the slab's top El 245'-10" for now (A-P-87 at the match line: "Conc slab H.P. El 245'-10 1/2", L.P. El 245'-9 3/4"").
Tracks 5 and 3 / 4 (3 and 4 one track at the west, splitting inside the footprint).  Rails, ties, third rail, restraining rails:
match the photos (the user's, of the tracks under Tower B).  The piers round the free-standing columns between the tracks: to the
height of the concrete walls, "around El 249' and some change".  Vestibule and Stair K-7: the floor slab only.

Sources:
  A-P-87 rev. 14 (PATH terminal floor plan, south area El 250'-0", received 1988): registered on 11 columns (Tower B's foundation data,
    their positions from A-B-8 / A-B-9 dimensions): an affine fit, 12.4 px / ft, residuals to 0.5 ft; its printed N / W coordinates
    agree (N 4398.62 W 9841.33 falls on the pilaster wall's knee at 801).  The track centrelines followed pixel by pixel
    (tools/plans/path_b_traces.json), smoothed, resampled every foot.  The walls' lines (900 row, 1200 row, the El 250 area's block
    wall), the Area #4 west wall, Stair K-7, the piers' outlines read on it.
  A-B-8 / A-B-9 (Sub-levels 5 and 4): the column dimensions; "Unassigned space El 245'-0""; the El 250 slab's extent ("Unassigned
    space top of slab El 250'-0"", "Corridor top of slab 250'-0"").
  A-K-21 / A-K-23 (subgrade architectural, the user's photos): Area #4 "concrete surface fin. fl. El 246'-0"" (the user: 245'-0"),
    "Areas between tracks fin. El 244'-11"".
"""
import json, os
import numpy as np
from scipy.interpolate import splprep, splev
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
F = json.load(open(f'{ROOT}/data/tower_b/foundations.json'))
PL = {p['col']: (p['x'], p['z']) for p in F['plates']}
R, H = F['ref'], F['half']
O = R + H                     # the strip footing's outer edge: the tracks end there (about 5 ft out)

# ---------------------------------------------------------------- A-P-87 registration (column centres measured on the scan, px)
REG = {'1201': (2521, 1289), '1202': (2725, 1458), '1203': (2959, 1538), '1405': (3323, 2015), '1406': (3504, 2077),
       '1407': (3912, 2174), '401': (1975, 1578), '424': (2286, 679), '902': (2940, 980), '906': (3767, 1267), '1208': (4334, 1770)}
A_ = np.array([[*PL[c], 1] for c in REG]); B_ = np.array([REG[c] for c in REG], float)
M, *_ = np.linalg.lstsq(A_, B_, rcond=None)          # [x, z, 1] @ M = px
res = np.abs(A_ @ M - B_).max() / np.linalg.norm(M[0])
def p2w(px, py): return np.linalg.solve(M[:2].T, np.array([px, py]) - M[2])
def W(*pts): return [p2w(*p).round(3).tolist() for p in pts]

# ---------------------------------------------------------------- the tracks
TR = json.load(open(f'{HERE}/path_b_traces.json'))
def track(key):
    P = np.array([p2w(*p) for p in TR[key]])
    P = P[(np.abs(P[:, 0]) < 114) & (P[:, 1] < 114)]
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; P = P[np.r_[True, np.diff(d) > 1e-6]]
    tck, _ = splprep(P.T, s=len(P) * 0.08 ** 2)
    Q = np.array(splev(np.linspace(0, 1, 4000), tck)).T
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]
    ss = np.arange(0, s[-1], 1.0); Q = np.c_[np.interp(ss, s, Q[:, 0]), np.interp(ss, s, Q[:, 1])]
    if Q[0, 0] > Q[-1, 0]: Q = Q[::-1]
    # out to the strip's outer edge: extended along its end tangent where the trace stops short (track 5 at the match line)
    for end in (0, 1):
        a, b = (Q[1], Q[0]) if end == 0 else (Q[-2], Q[-1])
        t = (b - a) / np.hypot(*(b - a)); ext = []
        p = b.copy()
        while abs(p[0]) < O + 1:
            p = p + t; ext.append(p.copy())
        if ext: Q = np.vstack([np.array(ext[::-1]), Q]) if end == 0 else np.vstack([Q, np.array(ext)])
    # cut at x = +- O exactly
    def cut(Q, x, first):
        i = np.where(np.abs(Q[:, 0]) <= x)[0]; i0, i1 = i[0], i[-1]
        out = Q[i0:i1 + 1]
        def at(a, b): t = (np.sign(a[0]) * x - a[0]) / (b[0] - a[0]); return a + (b - a) * t
        if i0 > 0: out = np.vstack([at(Q[i0 - 1], Q[i0]), out])
        if i1 < len(Q) - 1: out = np.vstack([out, at(Q[i1], Q[i1 + 1])])
        return out
    return cut(Q, O, True)

T5, T3, T4 = track('5'), track('3'), track('4')
# track 4 shares track 3's line west of the switch: its own trace from where the two part (sep > 0.15 ft and growing)
from scipy.spatial import cKDTree
sep = cKDTree(T3).query(T4)[0]
k = next(i for i in range(len(T4) - 20) if T4[i, 0] > -60 and all(sep[i + j] > 0.15 for j in range(15)))
T4 = T4[k - 5:]

tracks = [
    dict(id='5', pts=T5.round(3).tolist(), third=-1,
         src='A-P-87: "Track No. 5, top El 246\'-6"", its centreline traced; the third rail on its north side (toward the 800 row, ASSUMED)'),
    dict(id='3', pts=T3.round(3).tolist(), third=1,
         src='A-P-87: "Track No. 3, top El 246\'-6"", its centreline traced (one track with 4 west of the switch, the user); the third rail on its south side (ASSUMED)'),
    dict(id='4', pts=T4.round(3).tolist(), third=1, branch_of='3',
         src='A-P-87: "Track No. 4, top El 246\'-6"", its centreline traced from where it leaves track 3 (the switch); the third rail on its south side, between the tracks (the user\'s photo)'),
]

# ---------------------------------------------------------------- the floor's areas (polygons, wall centrelines)
I = R - H
area4 = [[-51.167, 25.58], [66.083, 25.58], *W((4480, 1490), (4650, 1520)), [R - 1.583, 20.35],
         [R - 1.583, 40.53], [80.0, 48.5], [59.083, 56.583], [26.083, 65.083], [10.0, 67.583], [-51.167, 67.583]]
crawl = [*W((2512, 1625)), [10.0, 93.92], [26.083, 94.083], *W((3912, 2174), (4100, 2200), (4300, 2205), (4450, 2210)),
         [R - 1.583, 78.7], [R - 1.583, R - 1.583], [-61.0, R - 1.583], [-61.0, 86.2]]
# v2.1.16: Stair K-7 and its vestibule from A-B-19 rev. 12 (the user's sheet; plan at El 245'-0"), registered on 354 / 357 / 359 and
# 403 / 401 (23.5 px / ft down the sheet, 23.9 across): the stair room along the 300 wall, its 6" west wall's inner face 94.03 (11'-0 3/4"
# clear to the vestibule's outer wall), its north end wall at -79.6, the west wall down to the 400 wall's columns; the vestibule in the
# corner past 359 / 401, its 4" walls off 401's face, along the 400 wall's outer line and the 300 side (open between -101.1 and 359)
k7 = [[-(R - 1.583), 94.03], [-79.85, 94.03], [-79.85, R - 1.583], [-(R - 1.583), R - 1.583]]
zones = [
    dict(name='Unassigned Area #4', kind='floor', poly=area4,
         src='A-P-87: "Unassigned Area #4, fin. fl. El 245\'-0"", "conc. floor"; A-K-21 "concrete surface" (the user: dustproof concrete, El 245\'-0"); between the 900 and 1200 rows\' walls and its west wall 4\'-8" west of 902 (A-P-87), to the 200 row'),
    dict(name='Unoccupied Area #6', kind='floor', poly=crawl,
         src='A-B-9 / A-P-87: the El 250\'-0" platform level\'s slab ("Unassigned Area #10 fin. fl. El 250\'-0"", "Corridor top of slab 250\'-0"") over it, its edge the concrete block wall from the corner by 1301 through 1405 / 1406 / 1407 to the 200 row ("Conc. bl. wall continues below El 250\'-0""); the crawl space\'s slab at El 245\'-0" (the user)'),
    dict(name='Vestibule and Stair K-7', kind='floor', poly=k7,
         src='A-B-19 rev. 12 (plan at El 245\'-0", "Vest. El 245\'-0""): Stair K-7 and its vestibule, the floor slab (the stair itself held with the architecture: the user)'),
]

# ---------------------------------------------------------------- the piers round the free-standing columns between the tracks
def lozenge(t0, t1, w):
    a, b = p2w(*t0), p2w(*t1); u = (b - a) / np.hypot(*(b - a)); n = np.array([-u[1], u[0]]); h = w / 2
    return [p.round(3).tolist() for p in (a, a + u * h + n * h, b - u * h + n * h, b, b - u * h - n * h, a + u * h - n * h)]
piers = [
    dict(col='1301', poly=lozenge((2386, 1549), (2470, 1592), 2.0)),
    dict(col='1308', poly=lozenge((4207, 1984), (4301, 1990), 1.9)),
    dict(col='248', poly=lozenge((4521, 1985), (4616, 1999), 3.6)),
]
for p in piers:
    p['src'] = f'A-P-87 / A-B-9 (rev. 5): the concrete pier round {p["col"]} between the tracks, its outline scaled; to El 249\'-6" ASSUMED (the user: the concrete walls\' height, "around El 249\' and some change"; the user\'s photo)'

# ---------------------------------------------------------------- the walls (v2.1.10): centrelines, west to east / north to south
# A-P-87: "Conc. core & block pilaster (typical), for details see dwg AK-21"; A-B-8 "Plan @ concrete pilaster" (8-AB4-6.2) and its
# section: an 8" wall, pilasters 1'-4" x 8" (block shells round a concrete core), block coursing to El 260'-5 3/8", a concrete cap
# (8-AB4-6.5) to the slab's underside, El 262'-9"; the concrete wall below (dowels, 8-AB4-6.2) to about El 249'-6" (the user:
# "around El 249' and some change").  The piers between the columns equally spaced (A-P-87: "EQ." 10'-0" apart along the 1200 row;
# A-K-21 note: "masonry piers where not dimensioned shall be equally spaced between structural columns").
Ru = R - 1.583
walls = [
    dict(name='900 row', pts=[[-51.5, 25.58], [66.083, 25.58], [83.981, 23.569], [97.66, 21.35], [Ru, 20.33]], ext=[R, 19.92],
         cols=['902', '903', '904', '905', '906', '907', '908'], piers=-1, src='A-P-87: the 900 row\'s wall (Area #4 / track 5), through 902 .. 908, angled from 908 to 236'),
    dict(name='1200 row', pts=[[-51.5, 67.583], [10.0, 67.583], [26.083, 65.083], [59.083, 56.583], [80.0, 48.5], [Ru, 40.53]], ext=[R, 40.0],
         cols=['1202', '1203', '1204', '1205', '1206', '1207', '1208'], piers=1, src='A-P-87: the 1200 row\'s wall (Area #4 / tracks 3 and 4), through 1202 .. 1208 to 242'),
    # v2.1.20 (the user): no door leaves, the opening only; the pilasters on the wall's outer (west) face.  A-P-87's strings: 902's
    # centreline 4'-8" to the wall's east face, the wall 8" (its centre 5'-0" west of 902: v2.1.9 - 2.1.19 had 4'-10"); along it, the
    # 900 row's centreline 8'-0", 9'-0", 8'-0", 9'-0", 8'-0" to the 1200 row's (42'-0") to the pilasters' centres, the two middle ones
    # the opening's jambs (the opening centred between them, 5'-0" x 7'-0": the user).  The concrete buffer wall base west of 1202 on the
    # 1200 row's line, from the wall's west face (A-P-87, 1'-4" thick, its west end scaled)
    dict(name='Area #4 west', pts=[[-51.167, 25.917], [-51.167, 67.25]], cols=[], piers=1, pier_at=[33.583, 42.583, 50.583, 59.583],
         doors=[dict(c=46.583, w=5.0, h=7.0, src='A-P-87 / the user: the opening into Area #4 from the west between the jamb pilasters, 5\'-0" x 7\'-0" (the user), centred between them')],
         src='A-P-87: Area #4\'s west wall, 8", its east face 4\'-8" west of 902\'s centreline; pilasters on its west face at the string\'s stations'),
    dict(name='Buffer at 1202', pts=[[-53.75, 67.583], [-51.5, 67.583]], t=16 / 12, top=249.5, cols=[], piers=0,
         src='A-P-87: the concrete buffer wall base west of 1202 on the 1200 row\'s line (the user), 3\'-5" x 1\'-4" scaled; to the walls\' concrete top El 249\'-6" ASSUMED'),
    dict(name='El 250 area', pts=[[-61.633, 85.97], [10.0, 93.92], [26.083, 94.083], [59.04, 90.68], [73.98, 87.68], [89.27, 82.77], [100.77, 79.17], [Ru, 78.75]], ext=[R, 78.27],
         cols=['1405', '1406', '1407'], piers=0, src='A-P-87: the El 250 area\'s concrete block wall ("Conc. bl. wall continues below El 250\'-0"", acoustical spray on its track side), from the corner by 1301 through 1405 .. 1407 to the 200 row'),
    dict(name='El 250 area west', pts=[[-61.3, 86.34], [-61.3, Ru]], ext=[-61.3, R], cols=[], piers=0,
         doors=[dict(c=91.3, w=2.0, h=4.0, src='A-P-87: "Access door below" (into the crawl space under the El 250 slab), 2\'-0" x 4\'-0" ASSUMED (crouched only, as the elevator pit\'s)')],
         src='A-P-87 / A-B-9: the El 250 area\'s west wall (by 348) under the slab'),
    dict(name='Stair K-7 west', pts=[[-Ru, 93.745], [-79.595, 93.745]], t=0.5, cols=[], piers=0,
         src='A-B-19 rev. 12, plan at El 245\'-0": Stair K-7\'s 6" west wall, 11\'-0 3/4" clear of the vestibule\'s outer wall, from its north end to the 400 wall\'s columns'),
    dict(name='Stair K-7 north', pts=[[-79.595, 93.495], [-79.595, Ru]], ext=[-79.595, R], t=0.5, cols=[], piers=0,
         src='A-B-19 rev. 12: Stair K-7\'s 6" north end wall, to the 300 wall\'s columns'),
    dict(name='Vestibule by 401', pts=[[-Ru, 98.09], [-104.95, 98.09]], t=1 / 3, cols=[], piers=0,
         src='A-B-19 rev. 12: the vestibule\'s wall off 401\'s face (4" ASSUMED from the drawn lines)'),
    dict(name='Vestibule outer (400)', pts=[[-104.95, 97.92], [-104.95, 105.27]], t=1 / 3, cols=[], piers=0,
         src='A-B-19 rev. 12: the vestibule\'s outer wall on the 400 wall\'s outer line (4" ASSUMED)'),
    dict(name='Vestibule outer (300)', pts=[[-104.95, 105.27], [-101.1, 105.27]], t=1 / 3, cols=[], piers=0,
         src='A-B-19 rev. 12: the vestibule\'s outer wall on the 300 side, to "207\'-4"" (4" ASSUMED); open from there to 359'),
]
wall = dict(t=8 / 12, conc_top=249.5, block_top=260 + 5.375 / 12, top=262.75, pier_w=16 / 12, pier_d=8 / 12, pier_sp=10.5, fp=3 / 12, base=6 / 12,
            src='A-P-87 "Conc. core & block pilaster (typical)"; A-B-8 plan @ concrete pilaster and section (8-AB4-6.2, 6.5): 8" wall, pilasters 1\'-4" x 8", block coursing to El 260\'-5 3/8", concrete cap to the slab\'s underside El 262\'-9"; the concrete wall below to El 249\'-6" ASSUMED (the user)',
            src_col='A-B-8 concrete base details A / B / C: 3" block fireproofing round the columns over their concrete bases (the wall\'s columns: a concrete base 6" round the steel to the concrete wall\'s top, ASSUMED)')

out = dict(
    source='tools/plans/path_b.py (v2.1.9): Tower B\'s PATH side floor; A-P-87 rev. 14 registered on 11 columns (residual %.2f ft)' % res,
    ballast_top=244 + 11 / 12, floor_top=245.0, floor_t=0.5, stone_bottom=243.0, stone_top=243.5,
    rail=dict(tor=246.5, gauge=4 + 8.5 / 12, head_w=2.719 / 12, head_h=1.875 / 12, web_w=0.75 / 12, base_w=5.5 / 12, base_h=1.0 / 12, h=6.625 / 12,
              src='115 RE rail (ASSUMED: PATH running rail), standard gauge 4\'-8 1/2"; top El 246\'-6" (A-P-87)'),
    slab=dict(top=245 + 10 / 12, half=4.0, half_third=4.75,
              src='A-P-87 (at the match line): "Conc. slab H.P. El 245\'-10 1/2", L.P. El 245\'-9 3/4"" (the user: 245\'-10" for now); 8\'-0" wide ASSUMED, 9\'-6" with the third rail (the user\'s photos: a little wider than the ties)'),
    tie=dict(len=7.5, w=0.75, d=7 / 12, sp=2.0, src='timber ties 7" x 9" x 7\'-6", 2\'-0" on centres, set in the slab (ASSUMED from the user\'s photos)'),
    third=dict(off=4.25, rail_w=4 / 12, rail_h=0.5, ins=5 / 12, ins_h=4 / 12, ins_sp=10.0, board_w=10 / 12, board_t=2 / 12, board_gap=3 / 12,
               brk_sp=5.0, src='the third rail (600 V DC, top contact, ASSUMED: the user\'s photos): its centre 4\'-3" off the track\'s, on insulators every 10 ft, a wooden cover board on brackets every 5 ft'),
    guard=dict(r_max=250.0, off=0.383, src='restraining rail inside the inner rail of curves sharper than 250 ft (ASSUMED: the user\'s photo), 1 7/8" flangeway'),
    pier_top=249.5,
    tracks=tracks, zones=zones, piers=piers, walls=walls, wall=wall,
    # v2.1.16: the vestibule in the tower's corner (A-B-19): its floor beyond the upstand's inner face, and where the upstand gives way
    vest=dict(floor=[[-104.783, 98.257, -Ru, 105.103], [-Ru, Ru, -97.95, 105.103]], clear=[[-105.3, 97.92, -102.0, 105.3], [-102.2, 102.0, -97.95, 105.3]],
              src='A-B-19 rev. 12: the vestibule (El 245\'-0") in the corner past 359 / 401; the grade beam\'s upstand ends at the last columns (the user)'),
    nic=dict(top=253.0, ledge_t=0.5, ledge_w=14 / 12,
             src='A-P-87: along the 800 row "Conc. bl. wall (N.I.C.)" and "Conc. ledge at El 253\'-0"": 8" block on the pilaster wall (El 246\'-6") to the ledge, the ledge 6" x 1\'-2" beyond the wall\'s face toward track 5 (ASSUMED from the scale); the FE 50 pit\'s wall (to El 253) takes its place along the pit'),
    cases=dict(fp=3 / 12, base=6 / 12, bases={'1001': 249.0, '1008': 248.5},   # (v2.1.19, the user: 1008's was far too tall: "(13'-6")" read for 3'-6")
               src='A-B-8 concrete base details A / B / C: 3" block fireproofing round the columns, on concrete bases where noted: 1001 "top of conc. base El (4\'-0")", 1008 "(13\'-6")" (in relation to the finish floor, El 245); 6" round the steel ASSUMED; to the slab\'s underside El 262\'-9"'),
    slab250=dict(top=250.0, t=8 / 12, src='A-B-9 / A-P-87: the PATH platform level\'s slab over the crawl space, top El 250\'-0" ("Unassigned space top of slab El 250\'-0"", "Corridor top of slab 250\'-0""); 8" ASSUMED; its edge the El 250 area\'s walls, out to the perimeter column lines'),
)
json.dump(out, open(f'{ROOT}/data/tower_b/path_floor.json', 'w'), indent=None)
print('residual ft', round(res, 2), {t['id']: (len(t['pts']), t['pts'][0], t['pts'][-1]) for t in tracks})
print('area4', area4[:4]); print('crawl', crawl[:3]); print('piers', [p['poly'][0] for p in piers])
