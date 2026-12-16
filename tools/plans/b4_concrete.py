"""Tower A, B4 (sub-level 3) concrete, round 3 of 3 (the user, v2.2.21): the 15" slab, top El 264'-0" (SCA-4 note 1: "slab thickness
= 15", stone concrete, f'c = 4000 psi"; the beams 15" under the reference floor line, SA-4 note 1, so the slab's underside is on their
tops, RULES 62), no casings (SCA-3 / SCA-4 draw none round the beams), the openings the sheets cross, SCA-3's 13" slab (-2) in the
south core, and A-A-10's ramp at the north end of the corridor north of the core (the user: "a 6" rise over 12 ft ... the width of
the corridor between the 6" CMU walls").  No other architecture.

Sources (refs/v22 and the user's uploads; registered on the columns with tools/plans/register_auto.py):
  SCA-3 rev 1 (core, 1/4"; fit [24.882, 3249.2, 24.908, 1651.7], 26 core columns, rms 5.8 px = 2.8")
  SCA-4 rev 2 (whole floor, 1/8"; fit [12.396, 3036.2, 12.483, 1636.5], 35 columns, rms 1.6 px = 1.6")
  A-A-10 rev 14 (sub-level 3 plan, El 264'-0"; fit [11.746, 2137.6, 11.747, 1659.1], 33 columns, rms 1.7 px)
  A-A-11 rev 9 (core plans: the elevator pits, the shafts)
Each opening's edges: the dimension string where the sheet gives one (noted), else the beam flange or column face it is drawn on,
else scaled off the registered scan (noted "scaled", about +-3").

What passes through the slab (the columns, the perimeter wall's braces and corner struts) is read from the built site:
  npx esbuild tools/plans/dump_solids.ts --bundle --platform=node --format=esm --outfile=/tmp/dump_solids.mjs --loader:.json=json
  Q='[[-110,-39.3,-110,110,-37.95,110,"slab"]]' OUT=/tmp/b4slab_dump.json node /tmp/dump_solids.mjs
usage: python3 tools/plans/b4_concrete.py /tmp/b4slab_dump.json  -> data/tower_a/b4_concrete.json"""
import json, os, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
IN = 1 / 12
TOP, T = 264.0, 15 * IN
EDGE = 102.333           # the slab runs to the perimeter wall's braces (their inner face, |x|, |z| = 102.333)
REF = 103.583            # the dimension strings: x = 103.583 - d (east reference), z = 103.583 - d (south reference)
def s(ft, inch=0.0): return REF - (ft + inch / 12)

# ------------------------------------------------------------------ the openings (x0, x1, z0, z1, what)
RN, RS = (-42.583, -38.5), (38.5, 42.583)    # between the 18WF45 rows and the 16WF36 rows (SCA-3: "146'-1"" / "141'-1"" class strings; 61'-0" / 65'-1")
OPEN = [
    # SCA-3, the north rows (A-A-11: the steam shaft at 503, the shafts by 506 / 507 / 508)
    (-23.75, s(118, 3), *RN, 'SCA-3: the steam shaft by 503 ("For pipe supports see 20-AB-13"), 503\'s east face to "118\'-3""'),
    (s(84, 10), 23.833, *RN, 'SCA-3: the shaft west of 506, "84\'-10"" to 506\'s west face'),
    (s(65, 7), 44.75, *RN, 'SCA-3: the shaft west of 507, "65\'-7"" to 507\'s west face'),
    (60.92, 61.92, -42.4, -40.7, 'SCA-3 notes to the openings at col 508: the pipe shaft\'s openings between its narrow concrete strips (scaled; "1\'-0" | 7" | 7" | 10" | 11"")'),
    (60.92, 61.92, -40.4, -38.7, 'SCA-3, the openings at col 508 (scaled)'),
    (62.38, 63.08, -42.4, -38.7, 'SCA-3, the openings at col 508 (scaled)'),
    (63.62, 64.54, -42.4, -38.7, 'SCA-3, the openings at col 508 (scaled)'),
    # SCA-3, the corners of the core (A-A-10: the A/C shafts)
    (s(169, 4), -51.92, s(141, 1), -26.08, 'SCA-3: the shaft between 3924 and 3952, "169\'-4"" (501\'s centre line) to 3999\'s flange, "141\'-1""'),
    (s(169, 4), s(155, 8), s(128, 6), -20.29, 'SCA-3: the shaft between 3952 and 5365, to "155\'-8"", from "128\'-6""'),
    (s(169, 4), s(155, 8), 20.29, 24.92, 'SCA-3: the shaft between 5365 and 3952 (south), to "155\'-8"" (mirror of the north one, scaled)'),
    (s(169, 4), -51.92, 26.08, s(66, 1), 'SCA-3: the shaft between 3952 and 3924 (south), to "66\'-1""'),
    # SCA-3, the middle of the core
    (14.17, s(87, 4), s(126, 8.5), s(121, 4.5), 'SCA-3: the opening east of 3937, "87\'-4"", "126\'-8 1/2"" / "121\'-4 1/2""'),
    (s(116, 9), -5.36, -3.58, 7.08, 'SCA-3 / A-A-11: elevator FE #20\'s pit (zone III) by 704 / 803, "116\'-9"" to 704\'s face, 3947 to 3950'),
    (15.27, 25.6, s(108, 1.5), 10.83, 'SCA-3: the shaft between 3945 and 3990 (8-AB3-2), "108\'-1 1/2"" to 3974'),
    (11.4, 13.3, 2.7, 7.3, 'SCA-3: the small opening west of 805 (scaled)'),
    # SCA-3, the south rows
    (-44.75, s(144, 1), *RS, 'SCA-3: the shaft east of 1002, to "144\'-1""'),
    (-23.833, -16.333, *RS, 'SCA-3: the shafts between 1003 and 1004 (two, an 8" strip between; scaled)'),
    (-15.667, -5.833, *RS, 'SCA-3: the shafts between 1003 and 1004 (scaled)'),
    (5.3, 6.5, *RS, 'SCA-3: the opening east of 1005 (scaled)'),
    (s(89, 7), 23.17, *RS, 'SCA-3: the shaft under 3911, "89\'-7"" to 3984\'s flange ("3" x 15" typ." ledge, 8-AB1-6)'),
    (s(63, 1), 44.75, *RS, 'SCA-3: the shaft west of 1007, "63\'-1"" to 1007\'s face'),
    (s(42, 1), 64.833, *RS, 'SCA-3: the shaft west of 1008, "42\'-1"" to 1008\'s face'),
    # SCA-4, round the core
    (-91.2, -67.8, -40.5, -20.3, 'SCA-4: the north-west plenum opening ("6" curb El 10\'-8"", A-A-10\'s A/C transfer plenum; scaled)'),
    (-91.2, -67.8, 20.3, 40.5, 'SCA-4: the south-west plenum opening (scaled)'),
    (s(23, 7), 89.92, -101.3, s(197, 8), 'SCA-4: stair J-4 (the north-east stair), "23\'-7"" .. "197\'-8""'),
]
for x0, x1 in [(-60.7, -50.9), (-50.1, -40.7), (-40.3, -30.8), (-20.3, -11.0), (-10.6, -1.2), (20.4, 29.3), (40.6, 49.7), (50.3, 59.5)]:
    OPEN.append((x0, x1, -101.2, -97.4, 'SCA-4: the openings along the north wall ("2-#6 T&B bot opngs"; scaled)'))
for x0, x1 in [(-50.9, -40.7), (-40.3, -30.8), (-9.7, -0.4), (0.0, 9.3), (10.0, 19.7), (20.4, 29.7), (30.4, 39.9), (40.4, 49.7), (70.7, 79.9), (80.5, 89.6)]:
    OPEN.append((x0, x1, 97.4, 101.6, 'SCA-4: the openings along the south wall (scaled)'))
for z0, z1 in [(-39.5, -16.5), (9.0, 29.0)]:
    OPEN.append((97.5, 101.0, z0, z1, 'SCA-4: the openings along the east wall (scaled)'))
for z0, z1 in [(-40.0, -20.0), (20.0, 40.0)]:
    OPEN.append((-101.0, -97.5, z0, z1, 'SCA-4: the openings along the west wall (scaled)'))
# SCA-3's 13" slab, its top 2" down ("13" sl., #5 @ 11" T&B", "(-2)"), between "128'-8"" and 3965, "85'-6 3/8"" and 3991
LOW = [(s(128, 8), -13.97, s(85, 6.375), 23.25, TOP - 2 * IN, 13 * IN, 'SCA-3: 13" slab, top 2" down ("(-2)"), "128\'-8"" to 3965, "85\'-6 3/8"" to 3991')]
# A-A-10: the ramp, 6" over 12'-0" between the corridor's 6" CMU walls, its top (El 264'-6") at the corridor's north end
RAMP = dict(x0=-3.21, x1=2.58, z_low=-82.33, z_high=-94.33, bot=TOP, rise=0.5,
            src='A-A-10 (the user, v2.2.21): concrete ramp 6" over 12\'-0", the corridor\'s width between its 6" CMU walls, up to El 264\'-6" at the north end (scaled off the registered sheet)')

def q(v): return round(v * 192) / 192          # every edge on a 1/16" grid: no slivers between faces a hair apart
OPEN = [(q(o[0]), q(o[1]), q(o[2]), q(o[3]), o[4]) for o in OPEN]
LOW = [(q(l[0]), q(l[1]), q(l[2]), q(l[3]), *l[4:]) for l in LOW]
dump = json.load(open(sys.argv[1]))['slab']
BLOCK = []
for d in dump:
    t = d['tag']
    if t.startswith(('col:', 'brace', 'strut')):          # (the slurry wall is outside the tower: its box spans the site)
        BLOCK.append((q(d['lo'][0]) - (1 / 192 if q(d['lo'][0]) > d['lo'][0] else 0), q(d['hi'][0]) + (1 / 192 if q(d['hi'][0]) < d['hi'][0] else 0),
                      q(d['lo'][2]) - (1 / 192 if q(d['lo'][2]) > d['lo'][2] else 0), q(d['hi'][2]) + (1 / 192 if q(d['hi'][2]) < d['hi'][2] else 0), t))

# ------------------------------------------------------------------ the slab: compressed grid, every cell slab / blocked / open / low
xs = {-EDGE, EDGE}; zs = {-EDGE, EDGE}
for r in BLOCK + [o[:5] for o in OPEN] + [l[:4] + ('',) for l in LOW]:
    for v in r[:2]:
        if -EDGE < v < EDGE: xs.add(v)
    for v in r[2:4]:
        if -EDGE < v < EDGE: zs.add(v)
xs = np.array(sorted({round(v, 6) for v in xs})); zs = np.array(sorted({round(v, 6) for v in zs}))
cx = (xs[:-1] + xs[1:]) / 2; cz = (zs[:-1] + zs[1:]) / 2
K = np.ones((len(cz), len(cx)), np.int8)              # 1 main slab, 2 the low slab, 0 none
def mark(x0, x1, z0, z1, v):
    i0, i1 = np.searchsorted(cx, x0), np.searchsorted(cx, x1); j0, j1 = np.searchsorted(cz, z0), np.searchsorted(cz, z1)
    K[j0:j1, i0:i1] = v
for l in LOW: mark(*l[:4], 2)
for o in OPEN: mark(*o[:4], 0)
for b in BLOCK: mark(*b[:4], 0)
# rectangles: runs along x per row, merged down the rows while identical
slabs = []; openrun = {}
for j in range(len(cz)):
    runs = []; i = 0
    while i < len(cx):
        v = K[j, i]
        if v == 0: i += 1; continue
        k = i
        while k < len(cx) and K[j, k] == v: k += 1
        runs.append((i, k, int(v))); i = k
    nxt = {}
    for r in runs:
        if r in openrun: nxt[r] = openrun[r]
        else: nxt[r] = j
    for r, j0 in openrun.items():
        if r not in nxt: slabs.append((r, j0, j))
    openrun = nxt
for r, j0 in openrun.items(): slabs.append((r, j0, len(cz)))
out_s = []
for (i0, i1, v), j0, j1 in slabs:
    if xs[i1] - xs[i0] < 1e-4 or zs[j1] - zs[j0] < 1e-4: continue
    top, t = (TOP, T) if v == 1 else (LOW[0][4], LOW[0][5])
    out_s.append(dict(x0=round(float(xs[i0]), 4), x1=round(float(xs[i1]), 4), z0=round(float(zs[j0]), 4), z1=round(float(zs[j1]), 4), top=top, t=round(t, 5), low=v == 2))
out = dict(level='B4', source='SCA-4 rev 2 / SCA-3 rev 1 (concrete plan sub-level 3, El 264\'): 15" slab, f\'c 4000 psi',
           slabs=out_s, casings=[], walls=[], stairs=[], steps=[], bays=[], ramps=[RAMP],
           openings=[dict(x0=o[0], x1=o[1], z0=o[2], z1=o[3], what=o[4]) for o in OPEN], low=[dict(zip(('x0', 'x1', 'z0', 'z1', 'top', 't', 'what'), l)) for l in LOW])
json.dump(out, open(os.path.join(ROOT, 'data', 'tower_a', 'b4_concrete.json'), 'w'), indent=0)
print(len(out_s), 'slab pieces;', len(OPEN), 'openings;', len(BLOCK), 'pieces passing through')
