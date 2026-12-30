"""Tower A, B4 (sub-level 3) concrete (v2.2.21; reviewed and corrected v2.3.2): the 15" slab, top El 264'-0" (SCA-4 note 1: "slab
thickness = 15", stone concrete, f'c = 4000 psi"; the beams 15" under the reference floor line, SA-4 note 1, so the slab's underside is
on their tops, RULES 62), the openings the sheets cross, SCA-3's 13" slab (-2) in the south core, A-A-10's ramp, and (v2.3.2):
  * the band over the perimeter wall (8-AB4-10.1 section A-A, El 264): the slab runs on over the wall to 1'-9" outside the exterior
    column reference line (|x|, |z| = 105.333), on round the corners; under it the concrete fills between the F strut's face
    plates (their inner faces) down to the strut's stems (A-A: the slab's underside steps down inside the plates to the stems), and over
    the plates' tops to the slab (the plates' tops are 2" under the slab's underside); where an opening adjoins, its outer edge is
    1'-7" in from the reference line (|x|, |z| = 102.0, section B-B)
  * section H-H (8-AB4-10.4; "H" at each (+4) member on SCA-3): the (+4) members' bottom flanges encased in a down-stand under the slab,
    2" round the flange (ASSUMED, the casing rule of 8-AB4-8.1 / 8.2: H-H draws it, no figure)
  * the 6" curbs, El +0'-8" (SCA-4 notes, section G-G), round the two A/C plenum openings
  * the corridor north of the core at El 264'-6" from the ramp's top to the band over the wall (the user, v2.3: "the end of that hallway
    inside tower 1s footprint *should* also be that elevation"; the elevator lobby beyond is subgrade, not the Tower A contract: skipped,
    the user, v2.3.3), a 6" topping on the slab
  * v2.5.10: along the south wall east of x -45 (half way between 345 and 342) the slab stops on the columns' outer plates: the
    refrigeration plant (M-R-3) stands there; west of it the RP switchgear level at El 264 (the user)
Held with the architecture (the user, v2.3): walls, doors, ceilings, lights, railings.

Sources (refs/v22 and the user's uploads; registered on the columns with tools/plans/register_auto.py):
  SCA-3 rev 1 (core, 1/4"; fit [24.882, 3249.2, 24.908, 1651.7], 26 core columns, rms 2.8"; locally the scan sits 3" - 6" off: each
    edge read off it is taken relative to the nearest column or beam drawn beside it, noted)
  SCA-4 rev 2 (whole floor, 1/8"; fit [12.396, 3036.2, 12.483, 1636.5], 35 columns, rms 1.6")
  A-A-10 rev 14 (sub-level 3 plan, El 264'-0"), A-A-11 rev 9 (core plans), Book 8 8-AB4-9.1 .. 10.9 (sections at sub-level 3)
Each opening's edges: the dimension string where the sheet gives one (noted), else the beam flange or column face it is drawn on, else
measured off the registered scan (lines found by tools, noted "measured", within about 1").

What passes through the slab is read from the built site, each solid's own footprint inside the band (tools/plans/band_dump.ts):
  npx esbuild tools/plans/band_dump.ts --bundle --platform=node --format=esm --outfile=/tmp/band_dump.mjs --loader:.json=json
  Q="$(python3 tools/plans/b4_concrete.py --query)" OUT=/tmp/b4band.json node /tmp/band_dump.mjs
usage: python3 tools/plans/b4_concrete.py /tmp/b4band.json  -> data/tower_a/b4_concrete.json"""
import json, os, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
IN = 1 / 12
TOP, T = 264.0, 15 * IN
BOT = TOP - T                       # 262.75
REF = 103.583            # the dimension strings: x = 103.583 - d (east reference), z = 103.583 - d (south reference)
OUT_E = REF + 21 * IN    # 105.333: the slab's edge 1'-9" outside the reference line (A-A "1'-9" (unless noted)")
BAND = REF - 19 * IN     # 102.0: an opening's outer edge, 1'-7" in from the reference line (B-B)
CC = 97.448              # the corner columns' outer faces along each wall (101 .. 459: 96.667 + 0.781)
WIN, WOUT = 102.45875, 104.70825   # the F strut's face plates' inner faces (the fill between them; as built, tower_a_ext_wall.ts)
PIN, POUT = 102.35458, 104.81242   # their outer faces (the cap over their tops)
STEM, PLTOP = 262 + 1.375 / 12, 262 + 7 / 12   # the stems' top (El 262'-1 3/8"); the plates' top (El 262'-7")
def s(ft, inch=0.0): return REF - (ft + inch / 12)

QUERY = [[-106, -106, 106, 106, BOT, TOP, 'slab', '^col:'],
         [-106, -106, 106, 106, STEM, BOT, 'fill', '^col:'],
         [-4, -106, 22, -94, TOP, TOP + 0.5, 'pad', '^col:']]
if len(sys.argv) > 1 and sys.argv[1] == '--query':
    print(json.dumps(QUERY)); sys.exit(0)

# ------------------------------------------------------------------ the openings (x0, x1, z0, z1, what)
CW506, CW507, CW1004, CW1006, CW1007 = 23.5833, 44.5, -5.4167, 23.5, 44.5      # 3" off those columns' west faces
RN, RS = (-42.583, -38.5), (38.5, 42.583)    # between the 18WF45 rows and the 16WF36 rows (SCA-3 strings "146'-1"" / "142'-1"", "61'-0"" / "65'-1"")
OPEN = [
    # (v2.20.18, the user: "the opening extends out from under the wall": it had been missing here, the slab was cut round the duct alone)
    (s(36, 8), s(33, 5), -27.1667, -24.334, 'SCA-4 rev 2: the shaft east of 608, "36\'-8"" to "33\'-5"", "130\'-9"" to "127\'-7 1/2""; its south edge run out 3 1/2" to the shaft\'s south wall, which stands flush with 608\'s block (ASSUMED)'),
    # SCA-3, the north rows (A-A-11: the steam shaft at 503, the shafts by 506 / 507 / 508)
    (-64.583, s(164, 8), *RN, 'SCA-3: the shaft east of 501, 3" off 501\'s face (8-AB1-6) to "164\'-8"", "146\'-2""'),
    (-44.5, s(144, 1), *RN, 'SCA-3: the shaft east of 502 (v2.3.2: it had been left out), 3" off 502 to "144\'-1""'),
    (-23.5, s(118, 3), *RN, 'SCA-3: the steam shaft by 503 ("For pipe supports see 20-AB-13"), 3" off 503\'s east face (8-AB1-6) to "118\'-3""'),
    (s(84, 10), CW506, *RN, 'SCA-3: the shaft west of 506, "84\'-10"" to 3" off 506'),
    (s(65, 7), CW507, *RN, 'SCA-3: the shaft west of 507, "65\'-7"" to 3" off 507'),
    # the openings at 508, v2.6.1: the chain from 508's centre line "37'-10"": 11" | 3" | 10" | 7" | 7" | 6" | 1'-0" (SCA-7 writes it whole: "42'-6"",
    # "41'-0""), "146'-2"" | 1'-10" | 8": the same on SCA-3, SCA-5 and SCA-7
    (s(42, 6), s(41, 6), RN[0], RN[0] + 22 * IN, 'SCA-3: the openings at col 508 (the chain, "146\'-2"", 1\'-10")'),
    (s(42, 6), s(41, 6), RN[0] + 30 * IN, RN[1], 'SCA-3: the openings at col 508 (the chain, 8" past the one north of it)'),
    (s(41, 0), s(40, 5), *RN, 'SCA-3: the openings at col 508 (the chain, "41\'-0"", 7")'),
    (s(39, 10), s(39, 0), *RN, 'SCA-3: the openings at col 508 (the chain, 10", 3" off 508)'),
    # SCA-3, the corners of the core (A-A-10: the A/C shafts)
    (s(169, 2), -51.92, s(141, 1), -26.08, 'SCA-3: the shaft between 3924 and 3952, "169\'-2"" (A-A-10, v2.20.1; "169\'-4"" is 501\'s centre line) to 3999\'s flange, "141\'-1""'),
    (s(169, 2), s(155, 8), s(128, 6), -s(82, 11), 'SCA-3: the shaft between 3952 and 5365, to "155\'-8"", from "128\'-6"" to "124\'-3""'),
    (s(169, 2), s(155, 8), s(82, 11), -s(128, 6), 'SCA-3: the shaft between 5365 and 3952 (south), to "155\'-8"", from "82\'-11""'),
    (s(169, 2), s(155, 8), 26.08, s(66, 1), 'SCA-3: the shaft between 3952 and 3924 (south), to "66\'-1""'),
    # SCA-3, the middle of the core
    (s(89, 1), s(87, 4), s(126, 8.5), s(121, 4.5), 'SCA-3: the opening east of 3937, "89\'-1"" to "87\'-4"", "126\'-8 1/2"" / "121\'-4 1/2""'),
    # v2.6.1 (the user: "FE50 opening on b4 isn't fully open yet"): east to "107'-3"", past 704 (it had stopped at 704's face), as SCA-2's and SCA-5's
    (s(116, 9), s(107, 3), s(107, 0), s(97, 1), 'SCA-3 / A-A-11: FE 50\'s hoistway by 704 / 803, "116\'-9"" to "107\'-3"" (704 stands in its corner), "107\'-0"" to "97\'-1""; the 8" sill strip (-2") south of it'),
    (s(88, 1), s(78, 2), s(108, 1.5), s(92, 11), 'SCA-3, A-A-11: Stair 3, "88\'-1"" to its walls\' east face, "108\'-1 1/2"" to "92\'-11"" (v2.20.3: it had been scaled, up to 3" back of the walls)'),
    (s(92, 2), s(90, 0), round(103.583 - (101 + 3.5 / 12), 4), round(103.583 - (96 + 11.5 / 12), 4), 'SCA-3: the small opening west of 805, on B5\'s strings ("92\'-2"", "90\'-0"", "101\'-3 1/2"", "96\'-11 1/2"", the user\'s clip, v2.6.4; B3 has the same): SCA-3 gives none, drawn 2 1/2 - 4" further south'),
    # SCA-3, the south rows
    (-64.583, s(164, 8), *RS, 'SCA-3: the shaft east of 1001 (v2.3.2: it had been left out), 3" clear of 1001\'s face (measured off 1001 drawn beside it) to "164\'-8"", "65\'-1"" / "61\'-0""'),
    (-44.5, s(144, 1), *RS, 'SCA-3: the shaft east of 1002, to "144\'-1""'),
    (-23.5833, s(120, 5), *RS, 'SCA-3: the shafts between 1003 and 1004, the west one: 3" off 1003 (8-AB1-6), to the 8" strip ("8"", J-J), whose east face is "119\'-9"" (v2.20.1; A-A-11: 6\'-9", 120\'-5"; it had been read as its west one)'),
    (s(119, 9), CW1004, *RS, 'SCA-3: the shafts between 1003 and 1004, the east one: from the 8" strip to 3" off 1004 (8-AB1-6)'),
    (s(96, 10) - 1.0, s(96, 10), *RS, 'SCA-3: the opening east of 1005, "1\'-0"" wide to "96\'-10""'),
    (s(89, 7), CW1006, *RS, 'SCA-3: the shaft under 3911, "89\'-7"" to 3" off 1006 ("3" x 15" typ.", 8-AB1-6)'),
    (s(63, 1), CW1007, *RS, 'SCA-3: the shaft west of 1007, "63\'-1"" to 3" off 1007'),
    (s(42, 6), 64.583, *RS, 'SCA-3: the shaft west of 1008, "42\'-6"" to 3" off 1008'),
    # SCA-4, the A/C transfer plenums (A-A-10) west of the core: west edge "194'-2"" (5347's centre line "194'-7 1/2""); north, east and
    # south measured (the curb's two lines, 6" apart, each side), corrected by the beams drawn beside them
    # v2.20.1: on A-A-10's strings: 194'-2", 24'-0", 170'-2"; N 143'-1", 18'-10", 124'-3" and its mirror 82'-11" ... 64'-1" (they had been measured, 4" and 2" short)
    (s(194, 2), s(170, 2), s(143, 1), s(124, 3), 'SCA-4, A-A-10: the north-west A/C plenum opening, "194\'-2"" to "170\'-2"", "143\'-1"" to "124\'-3"" (6" curbs on two sides)'),
    (s(194, 2), s(170, 2), s(82, 11), s(64, 1), 'SCA-4, A-A-10: the south-west A/C plenum opening (as the north-west one), "82\'-11"" to "64\'-1""'),
    (s(23, 7), s(14, 1), -BAND, s(197, 8), 'SCA-4: stair J-4 (the north-east stair), "23\'-7"" to "14\'-1"" (v2.20.3), "197\'-8"", to the band (B-B)'),
]
# SCA-4, the openings along the perimeter wall (inner edges from the strings, z or x = 103.583 - d; outer edges the band, B-B)
for x0, x1, zi, w in [(-59.5, -50.5, s(201, 11), '"201\'-11""'), (-49.5, -40.5, s(201, 11), '"201\'-11""'), (-39.5, -30.5, s(203, 3), '"203\'-3""'),
                      (-19.5, -10.5, s(201, 1), '"201\'-1""'), (-9.5, s(107, 3), s(202, 7), '"202\'-7"", "107\'-3""'), (40.5, 49.5, s(202, 9), '"202\'-9""'),
                      (50.5, 59.5, s(201, 1), '"201\'-1""')]:
    OPEN.append((x0, x1, -BAND, zi, f'SCA-4: opening along the north wall, 6" off the column lines, inner edge {w}'))
OPEN.append((20.5, 29.5, -BAND, s(201, 9), 'SCA-4: opening along the north wall, north of 5161, "201\'-9""'))
OPEN.append((20.5, 29.5, s(201, 1), s(198, 9), 'SCA-4: opening along the north wall, south of 5161, "201\'-1"" / "198\'-9""'))
for x0, x1, zi, w in [(-49.5, -40.5, 97.333, '6\'-3"'), (-39.5, -30.5, 97.333, '6\'-3"'), (-9.5, -0.5, 97.333, '6\'-3"'), (0.5, 9.5, 97.333, '6\'-3"'),
                      (30.5, 39.5, 97.333, '6\'-3"'), (40.5, 49.5, 97.333, '6\'-3"'), (70.458, 79.458, 97.333, '6\'-3"'), (80.542, 89.542, 97.333, '6\'-3"'),
                      (10.5, 19.5, s(4, 3), '4\'-3"'), (20.5, 29.5, s(4, 3), '4\'-3"')]:
    OPEN.append((x0, x1, zi, BAND, f'SCA-4: opening along the south wall, inner edge {w} from the reference line'))
for z0, z1, xi, w in [(-79.54, -70.46, 97.833, '5\'-9"'), (-69.54, -60.46, 97.833, '5\'-9"'), (-59.54, -50.46, 97.833, '5\'-9"'), (-39.54, -30.5, 100.0, '3\'-7"'),
                      (-29.5, -20.5, 98.333, '5\'-3"'), (-19.5, -10.5, 98.333, '5\'-3"'), (10.5, 19.5, 98.833, '4\'-9"'), (20.5, 29.5, 98.833, '4\'-9"'),
                      (60.5, 69.5, 98.167, '5\'-5"'), (80.5, 89.5, 95.333, '8\'-3"')]:
    OPEN.append((xi, BAND, z0, z1, f'SCA-4: opening along the east wall, inner edge {w} from the reference line'))
OPEN.append((-BAND, s(204, 1), -29.5, -20.5, 'SCA-4: opening along the west wall, "204\'-1""'))
for z0, z1 in [(20.46, 29.54), (30.46, 39.54), (40.46, 49.54)]:
    OPEN.append((-BAND, s(203, 3), z0, z1, 'SCA-4: opening along the west wall, "203\'-3"" (v2.20.1: read in its clouded note; it had been measured 2" off)'))
for z0, z1 in [(s(47, 8.5), s(44, .5)), (s(43, 1.5), s(39, 5.5))]:
    OPEN.append((-BAND, s(203, 3), z0, z1, 'SCA-4, A-A-10: opening along the west wall, "47\'-8 1/2"", 3\'-8", 11", 3\'-8", "39\'-5 1/2""; "203\'-3""'))
# SCA-3's 13" slab, its top 2" down ("13" sl., #5 @ 11" T&B", "(-2)"), between "128'-8"" and 3965, "85'-6 3/8"" and 3991
# FE 50's sill: an 8" strip across the hoistway's south side, its top 2" down ("(-2)")
LOW = [(s(116, 9), s(107, 3), s(97, 1), s(97, 1) + 8 * IN, TOP - 2 * IN, 13 * IN, 'SCA-3: FE 50\'s sill strip, 8" wide, its top 2" down ("(-2)")'),
       (s(128, 8), s(118, 5.5), s(85, 6.5), s(80, .5), TOP - 2 * IN, 13 * IN, 'SCA-3, A-A-11: 13" slab, top 2" down ("(-2)"): the janitor\'s closet, "128\'-8"" to "118\'-5 1/2"", "85\'-6 1/2"" to "80\'-0 1/2"" (v2.20.1)')]
# A-A-10: the ramp, 6" over 12'-0" between the corridor's 6" CMU walls, its top (El 264'-6") at the corridor's north end
# v2.20.1: between the glazed block's faces (E 106'-7" / 100'-7"), its top on the lobby's south wall (N 197'-7"), 12'-0" down to N 185'-7" (A-A-10 draws its two lines there; it had stood 2" east and 4" north)
RAMP = dict(x0=s(106, 7), x1=s(100, 7), z_low=s(185, 7), z_high=s(197, 7), bot=TOP, rise=0.5,
            src='A-A-10 (the user, v2.2.21): concrete ramp 6" over 12\'-0", the corridor\'s width ("106\'-7"", 6\'-0", "100\'-7""), up to El 264\'-6" at the lobby\'s south wall (N 197\'-7")')

def q(v): return round(v * 192) / 192          # every edge on a 1/16" grid: no slivers between faces a hair apart
def qo(lo, hi):                                  # a blocker's extent, rounded outward onto the grid
    a, b = q(lo), q(hi)
    return a - (1 / 192 if a > lo + 1e-9 else 0), b + (1 / 192 if b < hi - 1e-9 else 0)
OPEN = [(q(o[0]), q(o[1]), q(o[2]), q(o[3]), o[4]) for o in OPEN]
LOW = [(q(l[0]), q(l[1]), q(l[2]), q(l[3]), *l[4:]) for l in LOW]
band = json.load(open(sys.argv[1]))
def blockers(name):
    """the columns through the band: a box column (its plates pl1 / pl2) blocks its whole outline (the concrete never inside it); a wide
    flange its flanges and web (the concrete cast between the flanges; the fillets, a hair, left inside it: cast in)"""
    from collections import defaultdict
    g = defaultdict(list)
    for d in band[name]: g[':'.join(d['tag'].split(':')[:3])].append(d)
    out = []
    for n, P in g.items():
        if any(d['tag'].endswith((':pl1', ':pl2')) for d in P):
            P = [dict(tag=n, lo=[min(d['lo'][k] for d in P) for k in range(3)], hi=[max(d['hi'][k] for d in P) for k in range(3)])]
        else:
            P = [d for d in P if not d['tag'].endswith(':fillet')]
        for d in P:
            x0, x1 = qo(d['lo'][0], d['hi'][0]); z0, z1 = qo(d['lo'][2], d['hi'][2]); out.append((x0, x1, z0, z1, d['tag']))
    return out

def rects(region, holes, val=None):
    """region: [(x0, x1, z0, z1, v)] painted in order (v 0 clears); holes: [(x0, x1, z0, z1, ...)] cleared last.
    The cells left, merged into rectangles (runs along x, then down the rows while identical): [(x0, x1, z0, z1, v)]"""
    xs, zs = set(), set()
    for r in list(region) + list(holes):
        xs.update(r[:2]); zs.update(r[2:4])
    X0, X1 = min(r[0] for r in region), max(r[1] for r in region); Z0, Z1 = min(r[2] for r in region), max(r[3] for r in region)
    xs = np.array(sorted({round(v, 6) for v in xs if X0 - 1e-9 <= v <= X1 + 1e-9})); zs = np.array(sorted({round(v, 6) for v in zs if Z0 - 1e-9 <= v <= Z1 + 1e-9}))
    cx = (xs[:-1] + xs[1:]) / 2; cz = (zs[:-1] + zs[1:]) / 2
    K = np.zeros((len(cz), len(cx)), np.int8)
    def mark(x0, x1, z0, z1, v):
        i0, i1 = np.searchsorted(cx, x0), np.searchsorted(cx, x1); j0, j1 = np.searchsorted(cz, z0), np.searchsorted(cz, z1)
        K[j0:j1, i0:i1] = v
    for r in region: mark(*r[:4], r[4])
    for h in holes: mark(*h[:4], 0)
    out = []; openrun = {}
    for j in range(len(cz) + 1):
        runs = []
        if j < len(cz):
            i = 0
            while i < len(cx):
                v = K[j, i]
                if v == 0: i += 1; continue
                k = i
                while k < len(cx) and K[j, k] == v: k += 1
                runs.append((i, k, int(v))); i = k
        nxt = {r: openrun.get(r, j) for r in runs}
        for r, j0 in openrun.items():
            if r not in nxt: out.append((r, j0, j))
        openrun = nxt
    res = []
    for (i0, i1, v), j0, j1 in out:
        if xs[i1] - xs[i0] < 1e-4 or zs[j1] - zs[j0] < 1e-4: continue
        res.append((round(float(xs[i0]), 4), round(float(xs[i1]), 4), round(float(zs[j0]), 4), round(float(zs[j1]), 4), v))
    return res

# ------------------------------------------------------------------ the slab: the square to the band's outer edge, its corners square
# (the user, v2.3.3: the band goes on round each corner, the two edges meeting at 90 degrees; the corner channel, its top flange 1" up
# into the slab, and the braces cast in)
E = q(OUT_E); C = q(CC)
region = [(-E, E, -E, E, 1)]
region += [(*l[:4], 2) for l in LOW]
# v2.5.10 (the user, with M-R-3 rev 1, the refrigeration plant's operating level plan): "half way between 345 and 342 is where the slab
# stops.  everything east is the ref. plant" -- the plant, several floors tall, stands against the south wall east of x -45 (345 at
# x -50, 342 at x -40); west of it the RP switchgear level (Power Centers 4 - 7, "Fin. Fl. El. 264'-0"") meets the slab.  East of the
# midpoint the slab goes between the columns, its edge on their outer plates' faces, not the 1'-9" past the line.
X_RP = -45.0
region += [(q(X_RP), E, q(POUT), E, 0)]
COLS = blockers('slab')
slab = rects(region, [o[:4] for o in OPEN] + [b[:4] for b in COLS])
out_s = []
for x0, x1, z0, z1, v in slab:
    top, t = (TOP, T) if v == 1 else (LOW[0][4], LOW[0][5])
    out_s.append(dict(x0=x0, x1=x1, z0=z0, z1=z1, top=top, t=round(t, 5), low=v == 2))

polys = []

# ------------------------------------------------------------------ the band's underside: the fill between the F strut's face plates, the cap over their tops
FCOL = blockers('fill')
boxes = []
def wall_regions(lo, hi):
    """the four walls' strips between |n| in [lo, hi], along the wall between the corner columns' outer faces (x0, x1, z0, z1)"""
    return [(-C, C, -hi, -lo), (-C, C, lo, hi), (lo, hi, -C, C), (-hi, -lo, -C, C)]
for (e0, e1, lo, hi, what) in [(STEM, PLTOP, WIN, WOUT, 'the concrete between the F strut\'s face plates, from the stems\' top (El 262\'-1 3/8") up'),
                                (PLTOP, BOT, PIN, POUT, 'the concrete over the F strut\'s face plates\' tops (El 262\'-7"), 2" under the slab')]:
    for r in wall_regions(lo, hi):
        for x0, x1, z0, z1, v in rects([(*r, 1)], [b[:4] for b in FCOL]):
            boxes.append(dict(x0=x0, x1=x1, z0=z0, z1=z1, bot=e0, top=e1, tag='band', mat='concrete',
                              src=f'8-AB4-10.1 section A-A: {what}, between the columns, under the slab\'s band over the wall'))

# ------------------------------------------------------------------ H-H: the (+4) members' bottom flanges in a down-stand
F = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'b4_framing.json')))
PLUS4 = [m for m in F['members'] if abs(m['top'] - (TOP + 4 * IN)) < 1e-3]
COV = 2 * IN
ds = []
for m in PLUS4:
    sh = F['shapes'][m['shape']]; hw = sh['bf'] * IN / 2 + COV; bot = m['top'] - sh['d'] * IN - COV
    (ax, az), (bx, bz) = m['a'], m['b']
    if abs(ax - bx) < 1e-6: r = [ax - hw, ax + hw, min(az, bz), max(az, bz)]
    else: r = [min(ax, bx), max(ax, bx), az - hw, az + hw]
    ds.append(dict(no=m['no'], shape=m['shape'], r=r, bot=bot, along=0 if abs(az - bz) < 1e-6 else 2))
# a member ending inside another's down-stand stops at its face
for a in ds:
    for b in ds:
        if a is b: continue
        ra, rb = a['r'], b['r']
        if a['along'] == 0 and b['along'] == 2 and rb[2] - 1e-6 <= (ra[2] + ra[3]) / 2 <= rb[3] + 1e-6:
            if rb[0] < ra[0] < rb[1]: ra[0] = rb[1]
            if rb[0] < ra[1] < rb[1]: ra[1] = rb[0]
        if a['along'] == 2 and b['along'] == 0 and rb[0] - 1e-6 <= (ra[0] + ra[1]) / 2 <= rb[1] + 1e-6:
            if rb[2] < ra[2] < rb[3]: ra[2] = rb[3]
            if rb[2] < ra[3] < rb[3]: ra[3] = rb[2]
for d in ds:
    x0, x1, z0, z1 = (q(v) for v in d['r'])
    if str(d['no']) == '3922': z1 = -27.3125      # (v2.20.1: as built since v2.15: B6's block closes against it here; the beam's end was corrected by 2" after)
    boxes.append(dict(x0=x0, x1=x1, z0=z0, z1=z1, bot=round(d['bot'], 4), top=BOT, tag='downstand', mat='concrete',
                      src=f'8-AB4-10.4 section H-H ("H" at the (+4) members on SCA-3): {d["shape"]} {d["no"]}\'s bottom flange encased under the slab, 2" round it (ASSUMED, the casing rule of 8-AB4-8.1 / 8.2)'))

# ------------------------------------------------------------------ the casings (v2.20.3; RULES 177)
# The user, 2026-12-28, with SCA-3 rev 1 and SCA-4 rev 2: "you definitely missed some of the encasements on B4 ... around the plenums / FAI shafts, stairs in the core, and maybe a couple others are not encased as they
# should be, and its caused you to put walls in the webbing of tons of beams which is not allowed."
#   8-AB4-9.1 section A-A: "concrete encasement where shown in plan", 2" round the steel.  Shown: the dashed line round Stair 3 (SCA-3: sections "A 8-AB1-5", "J 8-AB3-2") and Stair J-4 (SCA-4: the same two).
#   The A.C. shafts by the plenums: SCA-3 / SCA-4 (rev. of 1-17-69) mark their beams G and J, bare under a 15" strip; 8-AB4-10.9 (8-5-69, later than both) draws the beam at an opening's edge encased (S-S), and at B5 A-A-9's
#   sections A/9 - C/9 draw the edge beam's casing as wide as the 1'-0" wall under it, flush with both its faces: 5338 and 5365 stand in the middle of theirs.  The user's word decides.
#   Each: 2" past the flange, or out to the face of the wall under or over it / the opening's edge where that is within some inches ("make sure the encasements are flush with the walls"), 2" under the steel, up to the slab
CASED = []
def cas(no, x0, x1, z0, z1, src): CASED.append((no, x0, x1, z0, z1, src))
for g, n in ((-1, 'north-west'), (1, 'south-west')):
    P = f'the {n} A.C. shaft: the user, 2026-12-28; 8-AB4-10.9 S-S (8-5-69), A-A-9 A/9: as wide as the wall under it, flush with both its faces'
    def z(a, b): return (g * a, g * b) if g > 0 else (-b, -a)
    W0, IW = (s(195, 3) if g > 0 else -91.4896), s(155, 8)      # (the west beam's outer face; the shaft's inside east face)
    cas(5353, W0, s(194, 2), *z(19.5, 40.83 if g > 0 else 40.48), P); cas(5269, W0, s(170, 2) + 1, *z(39.5, 40.83 if g > 0 else 40.48), P); cas(5338, W0, s(169, 8), *z(19.5, 20.667), P); cas(5365, s(169, 8), IW + 1, *z(19.5, 20.667), P)
    cas(3999, IW, IW + 1, *z(19.5, 38.5), P); cas(3924, s(170, 2), IW + 1, *z(37.125, 38.5), P); cas(3952, s(170, 2), IW + 1, *(z(24.917, 26.08) if g > 0 else z(25.083, 26.083)), P + '; "1\'-0""')
    cas(4013 if g > 0 else 4017, s(170, 2), s(169, 2), *z(25., 38.5), P + '; "6"" each side of the beam\'s line'); cas(4014 if g > 0 else 4016, s(170, 2), s(169, 2), *z(19.5, 25.6), P + '; "6"" each side of the beam\'s line')
P = 'SCA-3: the dashed line round Stair 3, section "A 8-AB1-5" (and "J 8-AB3-2")'; X0, X1, Z0, Z1 = s(88, 1), s(78, 2), s(108, 1.5), s(92, 11)
cas(3945, 14.5625, X0, Z0, 5.2, P); cas(3968, 14.08, X0, 4.9, 11.585, P); cas(3960, 14.5625, 26.32, -5.557, Z0, P); cas(3990, X1, 26.32, -5.557, 11.585, P); cas(3974, 14.08, 26.32, Z1, 11.585, P)
P = 'SCA-4: the dashed line round Stair J-4, sections "A 8-AB1-5" and "8-AB3-2"'
cas(5160, 78.875, s(23, 7), -BAND, -93.4167, P); cas(5161, s(32), 90.65, s(197, 8), -93.4167, P); cas(5168, s(14, 1), 90.65, -BAND, -93.4167, P)
# (v2.20.5: 5161's on to the stair's west wall: it stands in the south wall there too, and its flanges showed as two gray lines with a strip of block between them: ASSUMED so far west)
BOTS = {}
for m in F['members']: BOTS.setdefault(int(str(m['no'])) if str(m['no']).isdigit() else m['no'], m['top'] - F['shapes'][m['shape']]['d'] * IN - COV)
laid = []
for no, x0, x1, z0, z1, src in sorted(CASED, key=lambda c: BOTS[c[0]]):      # the deepest first: where two cross, the deeper shows
    r = (q(x0), q(x1), q(z0), q(z1)); cut = [(c[0], c[1], c[2], c[3]) for c in laid]
    for a0, a1, b0, b1, v in rects([(*r, 1)], cut + [b[:4] for b in FCOL]):
        boxes.append(dict(x0=a0, x1=a1, z0=b0, z1=b1, bot=round(BOTS[no], 4), top=BOT, tag='casing', mat='concrete', src=f'{no}\'s casing.  {src}; 2" round the steel at least, El {BOTS[no]:.3f}'))
    laid.append(r)

# ------------------------------------------------------------------ G-G: the 6" curbs, El +0'-8", on the plenum openings' outer sides
CW = 6 * IN
for o in OPEN:
    if 'plenum' not in o[4]: continue
    x0, x1, z0, z1 = o[:4]
    # v2.6.9 (the user asked; SCA-4 read again): its two "6" Curb El +0'-8"" notes point at the sides away from the core only, the NW opening's
    # north and west and the SW opening's south and west, the sides A-A-10 gives the curb and rail; the other sides' second line is the
    # slab's edge, 6" off the beam.  (v2.3 - v2.6.8 ran the curb round all four)
    out = (z0 - CW, z0) if z0 < 0 else (z1, z1 + CW)
    for c in [(x0 - CW, x1 + CW, *out), (x0 - CW, x0, z0, z1)]:      # (its east end under the rail's end post, where the plenum's wall will stand)
        for r in rects([(q(c[0]), q(c[1]), q(c[2]), q(c[3]), 1)], [b[:4] for b in COLS]):      # cast tight to the columns it meets
            boxes.append(dict(x0=r[0], x1=r[1], z0=r[2], z1=r[3], bot=TOP, top=TOP + 8 * IN, tag='curb', mat='concrete',
                              src='SCA-4: "6" Curb El +0\'-8"" on the A/C plenum opening\'s north / south and west sides (8-AB4-10.4 section G-G: on the slab, flush with its edge)'))

# v2.6.8 (A-A-10): "8" high conc. curb with 3'-0" high guard rail over" on the two sides of each shaft open to the plenum (the NW one's north and west, the SW
# one's west and south; the other sides are the plenum's block walls), between the walls and columns 500 / 1000, 501 / 1001.  Unpainted (the user, v2.6.7)
gs = 'A-A-10: "8" high conc. curb with 3\'-0" high guard rail over" (1 1/2" std pipe, ASSUMED make; unpainted inside the plenums, the user, v2.6.7)'
GUARDS = [dict(pts=p_, base=round(TOP + 8 * IN, 4), h=3.0, mat='steel', src=gs) for sg in (-1, 1)
          for p_ in ([[-90.8333, sg * 20.94], [-90.8333, sg * 38.9]], [[-88.88, sg * 39.75], [-67.185, sg * 39.75]])]      # (v2.20.1: the end posts 2 1/4" off the wall's parging and the columns' block; v2.20.7: off the columns' parging)

# ------------------------------------------------------------------ the corridor's north end and the lobby over the wall at El 264'-6"
# v2.6.1 (A-A-10 in hand again; the user, v2.5.10: "same for b4"): the (+6") floor runs on east of the corridor as A-A-10 draws the room there: to
# its east wall's face, 15'-9" past the corridor's (the string read "15'-9"", and so by scale), south to the wall on the ramp's top line
PAD = (RAMP['x0'], s(84, 10), -q(BAND), RAMP['z_high'])      # (v2.20.1: the lobby 21'-9" wide, its walls' faces: E 106'-7" / 84'-10")
for x0, x1, z0, z1, v in rects([(*PAD, 1)], [b[:4] for b in blockers('pad')]):
    boxes.append(dict(x0=x0, x1=x1, z0=z0, z1=z1, bot=TOP, top=TOP + 0.5, tag='pad', mat='slab',
                      src='the corridor north of the core at El 264\'-6", from the ramp\'s top to the band over the wall, 1\'-7" in from the line (the user, v2.3: the hallway\'s end inside the tower; the elevator lobby beyond the wall is subgrade, not the Tower A contract: not built; 8-AB4-10.6 M-M draws its step about there), a 6" topping (ASSUMED), its width the corridor\'s (A-A-10, scaled)'))

# v2.20.5 (the user: "jan closet - slab lower make wall float"): A-A-11 in the closet: "top of slab el. (-0'-2"), fin. fl. el. (+0'-0"), membrane waterproofing at top of slab": the 2" over it had been left out
JR = (s(128, 8), s(118, 5.5), s(85, 6.5), s(80, .5)); PS = (s(128, 8), s(125, 11), s(82, 6.5), s(80, .5))
for x0, x1, z0, z1 in ((JR[0], JR[1], JR[2], PS[2]), (PS[1], JR[1], PS[2], JR[3])):
    boxes.append(dict(x0=x0, x1=x1, z0=z0, z1=z1, bot=TOP - 2 * IN, top=TOP, tag='pad', mat='slab', src='A-A-11, the janitor\'s closet: "top of slab el. (-0\'-2")", "fin. fl. el. (+0\'-0")": 2" of concrete over the waterproofing membrane'))

out = dict(guards=GUARDS, level='B4', source='SCA-4 rev 2 / SCA-3 rev 1 (concrete plan sub-level 3, El 264\'): 15" slab, f\'c 4000 psi',
           slabs=out_s, polys=polys, boxes=boxes, casings=[], walls=[], stairs=[], steps=[], bays=[], ramps=[RAMP],
           openings=[dict(x0=o[0], x1=o[1], z0=o[2], z1=o[3], what=o[4]) for o in OPEN], low=[dict(zip(('x0', 'x1', 'z0', 'z1', 'top', 't', 'what'), l)) for l in LOW])
# v2.20.5: cast shut, flush, once what goes through them stands (the user, RULES 163; A-A-10 / A-A-11: "slab over after cond. are in place", "slab over shaft after pipes are in place"): Electric Closet C, the shafts by 508 and 1008
# (4 1/2", as B5's; src/gen/openings.ts opens it round each pipe and conduit)
SHUT = {'small opening west of 805': 'Electric Closet C: "slab over after cond. are in place"', 'openings at col 508': 'by 508: "slab over shaft after pipes are in place"', 'shaft west of 1008': 'by 1008: "slab over shaft after pipes are in place"'}; shut = 0
for o in OPEN:
    w_ = next((v for k, v in SHUT.items() if k in o[4]), None)
    if not w_: continue
    out['slabs'].append(dict(x0=o[0], x1=o[1], z0=o[2], z1=o[3], top=TOP, t=.375, src=f'A-A-10 rev 14 / A-A-11 rev 9, {w_} (RULES 163): cast shut, flush with the slab, 4 1/2" (ASSUMED)')); shut += 1
print('cast shut:', shut, 'pieces')
json.dump(out, open(os.path.join(ROOT, 'data', 'tower_a', 'b4_concrete.json'), 'w', newline='\n'), indent=0)
from collections import Counter
print(len(out_s), 'slab pieces;', len(polys), 'corner pieces;', dict(Counter(b['tag'] for b in boxes)), ';', len(OPEN), 'openings;', len(COLS), 'column pieces through the slab')
