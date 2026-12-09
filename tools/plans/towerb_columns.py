"""Tower B: the perimeter columns below Floor 1 and the PATH trusses in the exterior wall  ->  data/tower_b/columns.json

Sources (Drawing Book 1, section 1-B2, "Exterior wall to El. 363", Tower B; read off the sheets, v2.0.16):
  1-B2-2 .. 5   column schedules, walls 100 .. 400: per column its pieces (splice elevations), type, lower connection / seat details
                and the detail that ends the cover plates ("detail top PL 3 or 4")
  1-B2-19       types 1000 / 8000 / 2000: T1 (side plates PL1), T2 (face plates PL2); 8000 T1A / T2A above the corner splice
  1-B2-24..26   types 3000 / 4000: the 2000 box plus PL3 (T3 x W3) outside both face plates, and for 4000 PL4 (T4 x 18") outside
                both side plates; PL3 / PL4 from the bottom of the piece up to the detail named in the schedule
  1-B2-18       truss schedule: T101B .. T416B, length workpoint to workpoint, type, PL1 width x thickness, PL2 thickness,
                connection details left / right
  1-B2-68       truss type T: PL1 the two face plates, flush with the columns' faces (2'-3" overall), PL2 the web in two halves
                lapped 2 1/2" at the centre (slotted holes, bolted)
  1-B2-92 .. 99 connection details 78 .. 98, 181, 182: the bearing plates under the columns the trusses carry (81/82 PL 42x10x3'-1",
                181/182 PL 42x8x3'-1", 89/90 PL 36x7x2'-11", 93 PL 38x7x2'-11", 98 PL 40x6x2'-7"), the diagonals finished
                against them; 80 / 88 the V of two diagonals on the bottom chord
  SB-125 .. 128 elevations of walls 100 .. 400 (where each truss member sits)
Tower B's frame is Tower A's turned a quarter (the 11 columns with no lower piece match the 11 the site plan 242.dxf leaves out):
  wall 100 faces west, 200 north, 300 east, 400 south.
Truss geometry: the columns at their 10'-0" spacing, the V apexes midway; the diagonals' upper workpoints at the underside of the
bearing plate (detail 93, and so the wall-200 truss under 245 lands its bottom chord on El 300 exactly, detail 91's elevation); the
lower workpoints follow from the schedule's lengths (every diagonal of a truss gives the same rise to 1/8").  ASSUMED where noted.
"""
import json, math, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
IN = 1 / 12


def fr(s):   # '2-3/8' -> 2.375
    s = str(s).strip()
    if '-' in s: a, b = s.split('-'); return float(a) + fr(b)
    if '/' in s: a, b = s.split('/'); return float(a) / float(b)
    return float(s)


# ---------------------------------------------------------------- types (1-B2-19, 1-B2-24)
T = {  # type: (T1, T2, extra)
    '1001': ('1-1/8', '3/4'), '1002': ('1-3/8', '3/4'), '1024': ('1-3/16', '13/16'), '1025': ('1-1/2', '13/16'),
    '8003': ('1-3/8', '3/4', '1-3/4', '5/8'), '8023': ('1-1/8', '3/4', '1-7/16', '5/8'),
    '2004': ('2-1/4', '1'), '2005': ('2-3/8', '1'), '2006': ('2-5/8', '1-1/8'), '2007': ('3-1/4', '1-3/8'), '2008': ('3-3/8', '1-3/8'),
    '2009': ('3-3/8', '1-1/2'), '2010': ('3-1/2', '1-1/2'), '2011': ('3-5/8', '1-1/2'), '2013': ('4-1/4', '1-7/8'), '2014': ('4-1/4', '2-1/2'),
    '2015': ('4-1/2', '2-1/2'), '2016': ('4-3/4', '2-1/4'), '2017': ('5', '2-3/4'), '2018': ('5', '2-7/8'), '2019': ('5', '3'),
    '2020': ('6', '5'), '2021': ('6', '5-3/8'), '2022': ('4', '3-3/4'),
}
T34 = {  # type: T1, T2, (T3, W3), (T4, W4)
    '3005': ('2-3/8', '1', ('1-3/4', 28)), '3006': ('2-5/8', '1-1/8', ('1-3/4', 28)), '3106': ('2-5/8', '1-1/8', ('2', 28)),
    '3208': ('3-3/8', '1-3/8', ('4-1/2', 28)), '3311': ('3-5/8', '1-1/2', ('2-1/4', 28)), '3012': ('4', '2-3/8', ('1-3/4', 28)),
    '4017': ('5', '2-3/4', ('5', 29), ('2-1/4', 18)), '4119': ('5', '3', ('5', 29), ('2-1/2', 18)),
}


def typ(t):
    if t in T34:
        v = T34[t]; d = {'t1': fr(v[0]), 't2': fr(v[1]), 't3': fr(v[2][0]), 'w3': v[2][1]}
        if len(v) > 3: d.update({'t4': fr(v[3][0]), 'w4': v[3][1]})
        return d
    v = T[t]; d = {'t1': fr(v[0]), 't2': fr(v[1])}
    if len(v) > 2: d.update({'t1a': fr(v[2]), 't2a': fr(v[3])})
    return d


# ---------------------------------------------------------------- schedules (1-B2-2 .. 5)
# id: lower type or None, upper type, {options}; lower 240.67 - 287, upper 287 - 318 unless given
LO, SPL, TOP = 240 + 8 / 12, 287.0, 318.0
S = {}
def col(i, lo, up, **k): S[str(i)] = (lo, up, k)
# wall 100
col(101, '1025', '8003'); col(103, '2009', '2009'); col(106, '2013', '2013'); col(109, '2016', '2016')
for i in (112, 115, 118, 121, 124): col(i, '2017', '2017')
col(127, '2018', '2018')
for i in (130, 133, 136): col(i, '2019', '2019')
col(139, '4119', '2019', spl=290.0, det_lo='78'); col(142, None, '2020', bot=299 + 6.5 / 12, base='81'); col(145, None, '2020', bot=299 + 6.5 / 12, base='82')
col(148, '4017', '2017', spl=290.0, det_lo='79'); col(151, '2016', '2016'); col(154, '2013', '2013'); col(157, '2009', '2009'); col(159, '1002', '8003')
# wall 200
col(201, '1024', '8023'); col(203, '2004', '2004'); col(206, '2005', '2005'); col(209, '2005', '2005'); col(212, '2006', '2006'); col(215, '2007', '2007')
col(218, '2011', '2011'); col(221, '2010', '2010'); col(224, '2008', '2008'); col(227, '3208', '2008', det_lo='85')
col(230, None, '2015', bot=283.25, base='89'); col(233, None, '2015', bot=283.25, base='90'); col(236, '3208', '2008', det_lo='87'); col(239, '2010', '2010')
col(242, '2022', '3311', det_up='91'); col(245, None, '2014', bot=309.25, base='93'); col(248, '3012', '3106', det_lo='94', det_up='92')
col(251, None, '2011', bot=283 + 2 / 12, base='98'); col(254, '3005', '2005', det_lo='96'); col(257, '2004', '2004'); col(259, '1001', '8023')
# wall 300
col(301, '1002', '8003'); col(303, '2009', '2009'); col(306, '2013', '2013'); col(309, '2016', '2016'); col(312, '4017', '4017', det_up='83')
col(315, None, '2021', bot=309 + 2 / 12, base='181'); col(318, None, '2021', bot=309 + 2 / 12, base='182'); col(321, '4017', '4017', det_up='84')
col(324, '2017', '2017'); col(327, '2018', '2018')
for i in (330, 333, 336, 339): col(i, '2019', '2019')
col(342, '2018', '2018'); col(345, '2017', '2017'); col(348, '2017', '2017'); col(351, '2016', '2016'); col(354, '2013', '2013'); col(357, '2009', '2009'); col(359, '1002', '8003')
# wall 400
col(401, '1001', '8023'); col(403, '2004', '2004'); col(406, '3005', '2005', det_lo='95'); col(409, None, '2011', bot=283 + 2 / 12, base='98')
col(412, '3006', '2006', det_lo='97'); col(415, '2007', '2007'); col(418, '2011', '2011'); col(421, '2010', '2010'); col(424, '3208', '2008', det_lo='85')
col(427, None, '2015', bot=283.25, base='89'); col(430, None, '2015', bot=283.25, base='90'); col(433, '3208', '2008', det_lo='86'); col(436, '2008', '2008')
col(439, '2010', '2010'); col(442, '2011', '2011'); col(445, '2007', '2007'); col(448, '2006', '2006'); col(451, '2005', '2005'); col(454, '2005', '2005')
col(457, '2004', '2004'); col(459, '1001', '8023')
assert len(S) == 84

# bearing plates under the columns the trusses carry (1-B2-93, 96, 97, 99): along the wall x thick x across the wall (in)
BASE = {'81': (42, 10, 37, 36), '82': (42, 10, 37, 36), '181': (42, 8, 37, 55), '182': (42, 8, 37, 42), '89': (36, 7, 35, 42), '90': (36, 7, 35, 42),
        '93': (38, 7, 35, 42), '98': (40, 6, 31, 42)}
SHEET = {'78': '1-B2-92', '79': '1-B2-92', '80': '1-B2-92', '81': '1-B2-93', '82': '1-B2-93', '181': '1-B2-93', '182': '1-B2-93', '83': '1-B2-94', '84': '1-B2-94',
         '85': '1-B2-95', '86': '1-B2-95', '87': '1-B2-95', '88': '1-B2-96', '89': '1-B2-96', '90': '1-B2-96', '91': '1-B2-97', '92': '1-B2-97', '93': '1-B2-97',
         '94': '1-B2-98', '95': '1-B2-98', '96': '1-B2-98', '97': '1-B2-98', '98': '1-B2-99'}

# ---------------------------------------------------------------- frames
S_COL = [-96.667] + [-90 + 10 * i for i in range(19)] + [96.667]
NUM = [1, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 45, 48, 51, 54, 57, 59]
SPOS = {n: s for n, s in zip(NUM, S_COL)}
site = json.load(open(os.path.join(ROOT, 'data/site/slurry_wall.json')))
CX, CZ = site['towerB_centre']
# Tower A's wall frames turned a quarter: B100 = A400, B200 = A100, B300 = A200, B400 = A300 (u along the wall, n outward)
FR = {100: ((0, -1), (-1, 0), 103.5835), 200: ((1, 0), (0, -1), 103.5838), 300: ((0, 1), (1, 0), 103.5835), 400: ((-1, 0), (0, 1), 103.5838)}
def pos(W, s):
    u, n, R = FR[W]; return (CX + s * u[0] + R * n[0], CZ + s * u[1] + R * n[1])

# ---------------------------------------------------------------- trusses (1-B2-18)
#            id      len ft, in     type   PL1 w, t    PL2 t   from -> to (column number or 'M' the V apex)
TR = {
    100: [('T101B', 10, 0, 'T71', 24, '4', '1-1/2', 142, 145), ('T102B', 18, 9 + 9 / 16, 'T30', 42, '5', '2', 139, 142), ('T103B', 16, 8 + 3 / 16, 'T80', 15, '3/4', '3/4', 142, 'M'),
          ('T104B', 16, 8 + 3 / 16, 'T80', 15, '3/4', '3/4', 'M', 145), ('T105B', 18, 9 + 9 / 16, 'T30', 42, '5', '2', 145, 148), ('T106B', 30, 0, 'T20', 28, '5', '1-1/2', 139, 148)],
    300: [('T301B', 10, 0, 'T71', 24, '4-3/4', '1-1/2', 315, 318), ('T302B', 18, 9 + 9 / 16, 'T30', 40, '5', '2', 312, 315), ('T303B', 16, 8 + 3 / 16, 'T80', 15, '3/4', '3/4', 315, 'M'),
          ('T304B', 16, 8 + 3 / 16, 'T80', 15, '3/4', '3/4', 'M', 318), ('T305B', 18, 9 + 9 / 16, 'T30', 40, '5', '2', 318, 321), ('T306B', 30, 0, 'T20', 28, '5', '1-5/8', 312, 321)],
    200: [('T201B', 10, 0, 'T70', 16, '3-1/2', '3/4', 230, 233), ('T202B', 22, 9 + 11 / 16, 'T40', 36, '4', '3/4', 227, 230), ('T203B', 21, 1 + 3 / 16, 'T90', 15, '3/4', '3/4', 230, 'M'),
          ('T204B', 21, 1 + 3 / 16, 'T90', 15, '3/4', '3/4', 'M', 233), ('T205B', 22, 9 + 11 / 16, 'T40', 36, '4', '3/4', 233, 236), ('T206B', 30, 0, 'T20', 21, '4', '1-1/4', 227, 236),
          ('T211B', 13, 3 + 7 / 16, 'T50', 42, '4', '2', 242, 245), ('T212B', 13, 3 + 7 / 16, 'T50', 42, '4', '2', 245, 248), ('T213B', 20, 0, 'T11', 30, '4', '2', 242, 248),
          ('T221B', 22, 10 + 5 / 8, 'T60', 32, '2', '3/4', 248, 251), ('T222B', 22, 10 + 5 / 8, 'T60', 32, '2', '3/4', 251, 254), ('T223B', 20, 0, 'T10', 13, '2', '3/4', 248, 254)],
    400: [('T401B', 22, 10 + 5 / 8, 'T60', 32, '2', '3/4', 406, 409), ('T402B', 22, 10 + 5 / 8, 'T60', 32, '2', '3/4', 409, 412), ('T403B', 20, 0, 'T10', 13, '2', '3/4', 406, 412),
          ('T411B', 10, 0, 'T70', 16, '4', '3/4', 427, 430), ('T412B', 22, 9 + 11 / 16, 'T40', 36, '4', '3/4', 424, 427), ('T413B', 21, 1 + 3 / 16, 'T90', 15, '3/4', '3/4', 427, 'M'),
          ('T414B', 21, 1 + 3 / 16, 'T90', 15, '3/4', '3/4', 'M', 430), ('T415B', 22, 9 + 11 / 16, 'T40', 36, '4', '3/4', 430, 433), ('T416B', 30, 0, 'T20', 21, '4', '1-1/4', 424, 433)],
}
# the trusses: (wall, members, carried columns, the diagonal that sets the rise)
GROUPS = [(100, ['T101B', 'T102B', 'T103B', 'T104B', 'T105B', 'T106B'], 'T102B'), (300, ['T301B', 'T302B', 'T303B', 'T304B', 'T305B', 'T306B'], 'T302B'),
          (200, ['T201B', 'T202B', 'T203B', 'T204B', 'T205B', 'T206B'], 'T202B'), (200, ['T211B', 'T212B', 'T213B'], 'T211B'),
          (200, ['T221B', 'T222B', 'T223B'], 'T221B'), (400, ['T401B', 'T402B', 'T403B'], 'T401B'),
          (400, ['T411B', 'T412B', 'T413B', 'T414B', 'T415B', 'T416B'], 'T412B')]
MEM = {m[0]: (W, m) for W, ms in TR.items() for m in ms}


def colS(c): return SPOS[c % 100]


def halfwidth(cid, e):   # the column's half width along the wall at elevation e (in), its PL4 included where it is
    lo, up, k = S[str(cid)]
    return 16.0


LOWER = {'T101B': 282 + 8 / 12, 'T301B': 282 + 8 / 12 + math.sqrt((13 + (10 + 3 / 16) / 12) ** 2 - 100), 'T201B': 262 + 1 / 12, 'T211B': 292 + 11.5 / 12 + math.sqrt((12 + 2.75 / 12) ** 2 - 100),
         'T221B': 262 + 1 / 12, 'T401B': 262 + 1 / 12, 'T411B': 262 + 1 / 12}
trusses, pl3top, notes = [], {}, []
for W, names, ref in GROUPS:
    mems = {n: MEM[n][1] for n in names}
    carried = sorted({c for m in mems.values() for c in m[7:9] if c != 'M' and S[str(c)][0] is None})
    walls = sorted({c for m in mems.values() for c in m[7:9] if c != 'M' and S[str(c)][0] is not None})
    k = S[str(carried[0])][2]; bp = BASE[k['base']]
    eP = k['bot'] - bp[1] * IN                       # the underside of the bearing plates
    for c in carried: assert abs(S[str(c)][2]['bot'] - BASE[S[str(c)][2]['base']][1] * IN - eP) < 1e-9
    m = mems[ref]; L = m[1] + m[2] * IN; ds = abs(colS(m[7]) - colS(m[8]))
    rise = math.sqrt(L * L - ds * ds)
    # the lower workpoints (v2.0.17): where the exterior wall's bracing and struts (1-B2-10 .. 17) meet the truss: their scheduled
    # lengths put them on the strut levels (E 282.667, X 262.083), at El 300.0 under 245 (G212B, G224B) and at El 292.248 on wall 300
    # (G310B, G311B, D302B, D303B); the upper workpoints follow from the diagonals' lengths, within 4" of the plates' underside
    eB = LOWER[names[0]]; eT = eB + rise
    # every diagonal's length against the rise (a check on the reading)
    for n, mm in mems.items():
        a = colS(mm[7]) if mm[7] != 'M' else None; b = colS(mm[8]) if mm[8] != 'M' else None
        if a is None or b is None:
            sm = (colS(carried[0]) + colS(carried[1])) / 2; a = sm if a is None else a; b = sm if b is None else b
        Lm = mm[1] + mm[2] * IN
        if abs(a - b) < Lm - 1e-6 and not (mm[7] in carried and mm[8] in carried) and abs(Lm - abs(a - b)) > 1e-6:
            calc = math.hypot(a - b, rise); assert abs(calc - Lm) < 0.25 / 12, (n, calc, Lm)
        elif abs(Lm - abs(a - b)) > 1e-6: raise AssertionError((n, Lm, a, b))
    chord = next(n for n, mm in mems.items() if mm[7] in walls and mm[8] in walls)      # the bottom chord, column to column
    top = next((n for n, mm in mems.items() if mm[7] in carried and mm[8] in carried), None)
    Wc = mems[chord][4] * IN; cTop = eB + Wc / 2; cBot = eB - Wc / 2
    Wt = mems[top][4] * IN if top else 0
    sM = (colS(carried[0]) + colS(carried[1])) / 2 if len(carried) == 2 else None
    out = []
    for n, mm in mems.items():
        _, lf, li, ty, w1, t1, t2, A, B = mm
        P = [sM if A == 'M' else colS(A), None]; Q = [sM if B == 'M' else colS(B), None]
        clips = []   # (ns, ne, c): keep ns*s + ne*e <= c
        if n == chord:
            P[1] = Q[1] = eB
            lo_, hi_ = sorted((P[0], Q[0]))
            t4 = lambda c: typ(S[str(c)][0]).get('t4', 0) if S[str(c)][0] else 0
            cA, cB = (A, B) if colS(A) < colS(B) else (B, A)
            clips += [((-1, 0), -(lo_ + 16 * IN), 'the column face (weld 1)', -(lo_ + (16 + t4(cA)) * IN)), ((1, 0), hi_ - 16 * IN, 'the column face (weld 1)', hi_ - (16 + t4(cB)) * IN)]
            role = 'bottom chord'
        elif n == top:
            P[1] = Q[1] = eP - Wt / 2     # its top against the bearing plates (T70 / T71: workpoints on the face plates, 1-B2-68)
            lo_, hi_ = sorted((P[0], Q[0]))
            clips += [((-1, 0), -lo_, 'the diagonal under the bearing plate, at the column centre line'), ((1, 0), hi_, 'the diagonal under the bearing plate, at the column centre line')]
            role = 'top chord'
        else:
            for end, other in ((A, B), (B, A)):
                pass
            # each end: a wall column (lower node), a carried column (upper node, bearing plate) or the V apex
            for end, pt, far in ((A, P, Q), (B, Q, P)):
                sf = sM if (B if end == A else A) == 'M' else colS(B if end == A else A)
                s0 = pt[0]; side = 1 if sf > s0 else -1   # the member leaves this end towards +side
                if end == 'M':
                    pt[1] = eB
                    clips += [((0, -1), -cTop, 'the bottom chord (V on the chord, detail 80 / 88)'), ((-side, 0), -side * s0, 'the other arm of the V, at the apex')]
                elif end in carried:
                    pt[1] = eT
                    if top and (B if end == A else A) == 'M':
                        clips.append(((0, 1), eT - Wt, 'the top chord\'s underside (detail 81 / 89)'))
                    else:
                        clips.append(((0, 1), eT, 'the bearing plate (finished against it)'))
                    clips.append(((-side, 0), -side * s0, 'the other diagonal / the top chord, at the column centre line'))
                else:
                    pt[1] = eB
                    clips += [((0, -1), -cTop, 'the bottom chord\'s top'), ((-side, 0), -side * (s0 + side * 16 * IN), 'the column face (weld 1)')]
            role = 'diagonal'
        # drop a redundant top-chord-underside clip (the plate clip at the same end is then looser)
        out.append({'id': n, 'type': ty, 'len': f"{lf}'-{li:g}\"", 'role': role, 'w': w1, 't1': fr(t1), 't2': fr(t2), 'P': [round(P[0], 6), round(P[1], 6)], 'Q': [round(Q[0], 6), round(Q[1], 6)],
                    'clips': [[cl[0][0], cl[0][1], round(cl[1], 6), cl[2], round(cl[3] if len(cl) > 3 else cl[1], 6)] for cl in clips]})
        # cover plates PL3 / PL4 end at the top of the bottom chord at their node (ASSUMED: the detail named shows the node, no dimension)
    for c in walls:
        pl3top.setdefault(c, []).append(cBot)
    trusses.append({'wall': W, 'members': out, 'carried': carried, 'walls': walls, 'eT': round(eT, 6), 'eB': round(eB, 6), 'eP': round(eP, 6), 'rise': round(rise, 6),
                    'chordTop': round(cTop, 6), 'chord': chord, 'top': top, 'sM': sM})
    notes.append(f"wall {W} truss {names[0]}..{names[-1]}: carries {carried}, lower workpoints El {eB:.3f} (the bracing's), rise {rise:.3f}' -> upper El {eT:.3f}; bearing plates' underside El {eP:.3f}")

# ---------------------------------------------------------------- the perimeter
perimeter = []
dxf = site['towerB_perimeter_columns']
miss = 0
for W in (100, 200, 300, 400):
    for n in NUM:
        cid = str(W + n); lo, up, k = S[cid]; s = SPOS[n]; x, z = pos(W, s)
        pieces = []
        spl = k.get('spl', SPL)
        if lo:
            p = {'el0': LO, 'el1': spl, 'type': lo, **typ(lo)}
            if lo[0] in '34': p['pl3top'] = round(next(e for e in pl3top[int(cid)] if LO < e <= spl), 6) if 'det_lo' in k else spl; p['det'] = k.get('det_lo', 'full length (the node is in the upper piece)')
            pieces.append(p)
        u = {'el0': spl if lo else k['bot'], 'el1': TOP, 'type': up, **typ(up)}
        if up[0] in '34':
            u['pl3top'] = round(next(e for e in pl3top[int(cid)] if spl < e <= TOP), 6); u['det'] = k['det_up']
        if not lo:
            b = BASE[k['base']]; u['base'] = {'det': k['base'], 'sheet': SHEET[k['base']], 'along': b[0], 't': b[1], 'across': b[2], 'fy': b[3]}
        pieces.append(u)
        # the cover plates end at their node: the node must lie in the piece
        for p in pieces:
            if 'pl3top' in p: assert p['el0'] < p['pl3top'] <= p['el1'], (cid, p)
        if lo:   # the site plan draws every column that stands on the bathtub floor
            d = min(math.hypot(c['x'] - x, c['z'] - z) for c in dxf)
            if d > 0.05: miss += 1; print('no DXF column at', cid, round(d, 3))
        perimeter.append({'id': cid, 'wall': W, 's': s, 'x': round(x, 4), 'z': round(z, 4), 'u': FR[W][0], 'n': FR[W][1], 'pieces': pieces})
assert miss == 0 and len(dxf) == 73 and sum(1 for c in perimeter if len(c['pieces']) == 2) == 73
notes.append('perimeter: 84 columns; the 73 that stand on the bathtub floor each on a column of the site plan 242.dxf (to 0.05 ft), the 11 others on trusses')

out = {'source': __doc__.strip().split('\n')[0], 'centre': [CX, CZ], 'frames': {str(k): {'u': v[0], 'n': v[1], 'R': v[2]} for k, v in FR.items()},
       'perimeter': perimeter, 'trusses': trusses, 'notes': notes}
os.makedirs(os.path.join(ROOT, 'data/tower_b'), exist_ok=True)
json.dump(out, open(os.path.join(ROOT, 'data/tower_b/columns.json'), 'w'), indent=1)
print('\n'.join(notes))
