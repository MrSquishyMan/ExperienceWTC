"""Tower A, B5 (sub-level 4) concrete: the slab over the B5 framing and the beams' casings, from SCA-2 (rev. 1, "Concrete plan
sub-level #4, El. 253'") registered on the tower's columns, and the B5 framing (data/tower_a/b5_framing.json).
usage: python3 tools/plans/b5_concrete.py  -> data/tower_a/b5_concrete.json

The sheet's notes: 1. slab thickness 4 1/2" except as otherwise shown; 3. reference El 242'-0"; 4. slab El (+13'-6") unless otherwise
shown; 5. sections: detail 8-AB4-8.  Lower roofs over the fresh-air plenums (+12'-6", +10'-6", +8'-6", +7'-6": the user, v2.0.2; the
sheet's "slab el." notes) sit 4" over the tops of the beams that carry them, as the main slab sits 4" over the +13'-2" beams: so a bay's
slab top is the lowest top of the beams round it + 4", its underside 1/2" under those tops (the beams' top flanges in the slab, RULES 62).
Openings are the bays the sheet crosses (an X corner to corner), and the 2'-5" x 5'-0" holes it dimensions.  Casings (8-AB4-8.1 / 8.2):
2" round the steel, 1'-0" wide at least, up to the slab's underside, or 2" over the steel where no slab is over it (the sheet's
"el. (+9'-4")" over the +9'-2" beams at the west strip's openings).

Method: the plan is drawn into a 1" raster: every beam's casing strip and every column (and the posts and hangers that pass through
the slab) is a wall; the rest falls into bays (connected cells).  A bay with beams round at least half its edge is a slab bay; one the
scan crosses corner to corner is an opening; the office floor round the core (no slab at B5) is neither.  The strips over which a
slab bay lies take that slab (the higher where two meet), so the slab runs over its edge beams to their casings' outer faces."""
import json, os, sys
import numpy as np, cv2
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
IN = 1 / 12
SCAN = '/home/claude/refs/v22/SCA-2_revision-1.tif'
FIT = [12.44847031038745, 3006.8989288836588, 12.446802623550944, 1607.0049180803574]   # px = a x + b, py = c z + d (83 columns, rms 2.1 px)
T_SLAB, OVER = 4.5 * IN, 4 * IN      # slab thickness; slab top over the carrying beams' tops
COVER, MINW = 2 * IN, 1.0            # casing: cover round the steel, least width
R = IN                               # raster cell (1")

L = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'b5_framing.json')))
RVT = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'b6b5_rvt.json')))
SH = L['shapes']
COLS = RVT['perimeter_columns'] + RVT['core_columns'] + RVT['intermediate_columns']

ms = L['members']
def casing(m):
    s = SH[m['shape']]
    return max((s['bf'] + 4) * IN, MINW), m['top'] - s['d'] * IN - COVER

# a casing's ends (v2.2.15, the user: "encased beams ... extending past where they originally did"): 2" past the steel's end (the
# cover), never w/2 as v2.2.13 / 14 ran them; and where the end lands on another beam's casing strip (5914 / 5915 on the 14WF30
# line), flush with that strip's far face, not past it
def _band(m):
    w, _ = casing(m)
    (ax_, az_), (bx_, bz_) = m['a'], m['b']
    hz = abs(bx_ - ax_) > abs(bz_ - az_)
    return hz, (az_ if hz else ax_), w, sorted((ax_, bx_)) if hz else sorted((az_, bz_))
# a casing's sides: w/2 each side of the beam's line, widened on a side where another beam ends on it with its steel (or its post's
# cap plate) reaching that face, so its end has its 2" cover inside the band (v2.2.16, the user: on the 14WF30 line "the smaller one
# that runs along the edge should just have a slightly wider encasement" over 5914 / 5915's ends, kept flush)
BAND = []
for m in ms:
    hz, ln, w, (e0, e1) = _band(m)
    blo, bhi = ln - w / 2, ln + w / 2
    for o in ms:
        if o is m: continue
        hz2, ln2, w2, (f0, f1) = _band(o)
        if hz2 == hz or not (e0 - IN <= ln2 <= e1 + IN): continue           # o must cross this beam's line within its length
        if abs(f0 - ln) <= w / 2 + 0.5 * IN and f0 - COVER < blo: blo = f0 - COVER
        if abs(f1 - ln) <= w / 2 + 0.5 * IN and f1 + COVER > bhi: bhi = f1 + COVER
    BAND.append((blo, bhi))
for k, m in enumerate(ms):
    if BAND[k] != (_band(m)[1] - _band(m)[2] / 2, _band(m)[1] + _band(m)[2] / 2):
        print('casing band widened:', m['no'], m['shape'], [round(v, 4) for v in BAND[k]], file=sys.stderr)
SPAN = []
for m in ms:
    hz, ln, w, (e0, e1) = _band(m)
    lo, hi = e0 - COVER, e1 + COVER
    for oi, o in enumerate(ms):
        if o is m: continue
        hz2, ln2, w2, (f0, f1) = _band(o)
        if hz2 == hz: continue
        if not (f0 - COVER - IN <= ln <= f1 + COVER + IN): continue     # the other runs past this one's line
        b0, b1 = BAND[oi]
        for end, sgn in ((e0, -1), (e1, 1)):
            if b0 - 0.5 * IN <= end <= b1 + 0.5 * IN:                   # the end on the other's strip: no further than its far face
                face = b0 if sgn < 0 else b1
                if sgn < 0: lo = max(lo, min(face, end))
                else: hi = min(hi, max(face, end))
    SPAN.append((lo, hi))

through = []                                 # vertical steel through the slab: the hangers (to B4) and 20-A-2's post (to S-2)
for h in L.get('hangers', []):
    if 'p' in h: through.append((h['p'][0], h['p'][1], 'hanger'))
    elif 'x' in h: through.append((h['x'], h['z'], 'hanger'))
for p in L['posts']:
    if p['top'] > 255.5: through.append((p['x'], p['z'], 'post ' + p['base']))
# the concrete is cast tight round each pipe (the user, v2.2.15 review: "the concrete floor should surround it"): its square cut is the
# pipe's outside diameter, the corners between it and the pipe filled by collars (concrete.ts)
PIPE_OD = {'3': 3.5, '3.5': 4.0, '6xs': 6.625}
OD = []
for x_, z_, what in through:
    if what == 'hanger': OD.append(next(h['od'] for h in L['hangers'] if abs(h.get('x', h.get('p', [0, 0])[0]) - x_) < 1e-6 and abs(h.get('z', h.get('p', [0, 0])[1]) - z_) < 1e-6) * IN)
    else: OD.append(PIPE_OD[str(next(p['pipe'] for p in L['posts'] if abs(p['x'] - x_) < 1e-6 and abs(p['z'] - z_) < 1e-6))] * IN)
FACE_IN = 103.583 - 2.25 / 2 - 1.5 * IN   # (the inner face of the wall's brace / strut plates, 1 1/2" inside the columns' faces)
Z5355 = next(m['a'][1] for m in ms if m['no'] == 5355)   # (5355 on SA-3's line, v2.2.14: z -95.9)
# the 2'-5" x 5'-0" holes the sheet dimensions (ASSUMED placed on the scan)
HOLES = [(11.2, 2.2, 13.4, 8.8, 'a small crossed rectangle in the bay by 705 / 805, about 2\'-2" x 6\'-7" (read off the scan: ASSUMED size)')]
# the part plan's slab (SCA-2 "PART PLAN, slab El (+9'-0")"), see below
PART = dict(x0=-14.875, z0=6.5, x1=-3.0, z1=18.458, top=251.0, steel=242 + (8 * 12 + 10) / 12)
WALL_T = 8 * IN                              # the step walls (below)

# ---------------------------------------------------------------- the raster: 1" cells whose lines include every true face
# (columns' and sleeves' faces, each casing strip's sides and ends, the step walls' faces on every beam line, the wall's inner plates,
# the holes, the part slab): a piece's edge is then exactly the face it stops at, never a cell off it (the v2.2.13 slits and steps)
xs = [v for m in ms for v in (m['a'][0], m['b'][0])]; zs = [v for m in ms for v in (m['a'][1], m['b'][1])]
X0, Z0 = min(xs) - 3, min(zs) - 3
X1, Z1 = max(xs) + 3, max(zs) + 3
TX, TZ = [-FACE_IN, FACE_IN, 63.354], [-FACE_IN, FACE_IN, Z5355, -102.46]
for c in COLS: TX += [c['x'] - c['sx'] / 2, c['x'] + c['sx'] / 2]; TZ += [c['z'] - c['sz'] / 2, c['z'] + c['sz'] / 2]
for (x, z, _), d_ in zip(through, OD): TX += [x - d_ / 2, x + d_ / 2]; TZ += [z - d_ / 2, z + d_ / 2]
for k, m in enumerate(ms):
    w, _ = casing(m)
    (ax_, az_), (bx_, bz_) = m['a'], m['b']
    if abs(bx_ - ax_) > abs(bz_ - az_): TZ += [*BAND[k], az_ - WALL_T / 2, az_ + WALL_T / 2]; TX += list(SPAN[k])
    else: TX += [*BAND[k], ax_ - WALL_T / 2, ax_ + WALL_T / 2]; TZ += list(SPAN[k])
for x0_, z0_, x1_, z1_, _ in HOLES: TX += [x0_, x1_]; TZ += [z0_, z1_]
TX += [PART['x0'], PART['x1']]; TZ += [PART['z0'], PART['z1']]
def grid(T, a, b):
    T = sorted(v for v in T if a < v < b)
    t2 = []
    for v in T:                                  # (faces within 0.05" are one line)
        if not t2 or v - t2[-1] > 0.05 * IN: t2.append(v)
    u = np.arange(a, b + R / 2, R)
    keep = [v for v in u if not t2 or np.min(np.abs(np.array(t2) - v)) > 0.5 * IN]
    return np.array(sorted(keep + t2))
GX, GZ = grid(TX, X0, X1), grid(TZ, Z0, Z1)
NX, NZ = len(GX) - 1, len(GZ) - 1
def ix(x): return int(np.abs(GX - x).argmin())
def iz(z): return int(np.abs(GZ - z).argmin())
def fx(i): return float(GX[min(max(i, 0), NX)])
def fz(j): return float(GZ[min(max(j, 0), NZ)])
CX, CZ = (GX[:-1] + GX[1:]) / 2, (GZ[:-1] + GZ[1:]) / 2   # cell centres

# ---------------------------------------------------------------- walls: casings' strips (by depth, deepest first), columns, closures
mem = np.full((NZ, NX), -1, np.int32)        # the member owning each strip cell (deepest first: girders' casings run through)
topmax = np.full((NZ, NX), -1e9)              # the highest beam top over each cell (strips one over another: 5909 over 5908)
colm = np.zeros((NZ, NX), bool)
for c in COLS:
    colm[max(iz(c['z'] - c['sz'] / 2), 0):max(iz(c['z'] + c['sz'] / 2), 0), max(ix(c['x'] - c['sx'] / 2), 0):max(ix(c['x'] + c['sx'] / 2), 0)] = True
for (x, z, what), d_ in zip(through, OD):   # cut square to the pipe's O.D.; collars fill its corners
    colm[iz(z - d_ / 2):iz(z + d_ / 2), ix(x - d_ / 2):ix(x + d_ / 2)] = True
order = sorted(range(len(ms)), key=lambda i: -SH[ms[i]['shape']]['d'])
for i in order:
    m = ms[i]; w, _ = casing(m)
    (ax_, az_), (bx_, bz_) = m['a'], m['b']
    x0, x1 = sorted((ax_, bx_)); z0, z1 = sorted((az_, bz_))
    if abs(x1 - x0) > abs(z1 - z0): x0, x1, z0, z1 = SPAN[i][0], SPAN[i][1], BAND[i][0], BAND[i][1]
    else: z0, z1, x0, x1 = SPAN[i][0], SPAN[i][1], BAND[i][0], BAND[i][1]
    sl = (slice(iz(z0), iz(z1)), slice(ix(x0), ix(x1)))
    free = (mem[sl] < 0) & ~colm[sl]
    mem[sl][free] = i
    topmax[sl] = np.maximum(topmax[sl], m['top'])
wall = (mem >= 0) | colm
# the walls' inner faces close the bays against the perimeter (wall 400 for the west strip, wall 100 for the NE stair)
closure = np.zeros_like(wall)
closure[:, ix(-FACE_IN) - 1:ix(-FACE_IN) + 1] = True; closure[iz(-FACE_IN) - 1:iz(-FACE_IN) + 1, :] = True
# the NE stair's west edge: the slab ("conc. el. (+11'-0")", 2 - #5 along it) ends on the line of 5355's west end (no beam there)
closure[iz(-102.46):iz(Z5355), ix(63.354) - 1:ix(63.354) + 1] = True
wall |= closure

# ---------------------------------------------------------------- the reading (SCA-2, bay by bay off a contact sheet of the registered scan)
# the bays the sheet crosses corner to corner: openings (a point inside each)
OPEN_AT = [(-93.88, -96.42, 'NW corner bay by 101 (X; 2 - #5 round it)'), (84.46, -98.29, 'NE stair, east bay (X)'),
           (-99.75, -84.96, 'west strip under 5900 (X, "205\'-8"")'), (-78.62, -31.17, 'west strip by 501, between 5913 and 5914 (X, "146\'-0"")'),
           (-58.92, -32.21, 'by 601 (X, "169\'-8"" / "141\'-1"")'), (-58.92, -22.75, 'by 601, the narrow bay under 5885 (X)'),
           (20.12, 2.46, 'the stair by 704 / 705 (X, 8-AB1-5)'), (-8.63, 1.62, 'by 803 (X)'), (-78.58, 30.04, 'west strip by 1000, between 5914 and 5916 (X, "194\'-8"")'),
           (-58.88, 22.83, 'by 901, the narrow bay over 5885 (X, "169\'-8"")'), (-58.88, 32.25, 'by 901 (X, "169\'-4"")')]
# beams that do not carry the slab over them: 5908 runs under 5909 on the 14WF30 line (+7'-2" under +13'-2"); the part framing by 803
# (+8'-10": 5927, 5929, 5930, 5931) stands under the main slab, which the sheet runs across unchanged (#4 @ 12, no "slab el." note)
NONCARRY = {5908, 5927, 5929, 5930, 5931}


# bays the sheet gives no slab (the user's review of v2.2.13): the NW corner bay by 101, outside the corner's chamfer
NOSLAB_AT = [(-99.6, -96.3, 'NW corner by 101: no slab (the user, v2.2.13 review: "an extra slab in the NW corner")')]
# A-A-9 (rev. 9) "Roof over plenum, top of slab El (+12'-6")": the east wings' roofs run from 5840's line (x 39.0) to the 508 / 608 and
# 908 / 1008 lines (x 66.1), over the +12'-2" framing; east of those lines the lower roofs (+10'-6" north, +8'-6" south).  Read relative
# to the scan's own columns (A-A-9's fit is out 6 - 7 ft locally in the east): the contact rule below gives these without overrides.
# The wings' bays next to 5840 (x 39.5 - 45.7) are framed on three sides at +13'-2" but lie inside the roofs' outlines (the west wall
# dimensioned 64'-3" from the east reference line, on 5840's line; "STEP UP" at it): A-A-9 sets them, not their beams.
LEVEL_AT = [(42.6, -34.0, 254.5, 'A-A-9: inside the north wing\'s roof over the plenum (+12\'-6"), its west wall on 5840\'s line'),
            (42.2, 34.0, 254.5, 'A-A-9: inside the south wing\'s roof over the plenum (+12\'-6"), its west wall on 5840\'s line')]

# ---------------------------------------------------------------- bays
lab, nb = ndimage.label(~wall)
g = cv2.imread(SCAN, 0); ink = (g < 128).astype(np.uint8); ink = cv2.dilate(ink, np.ones((5, 5), np.uint8))
def px(x, z): return FIT[0] * x + FIT[1], FIT[2] * z + FIT[3]
def crossed(x0, z0, x1, z1):
    """the scan draws an X corner to corner over this rectangle"""
    hits = []
    for (ax_, az_, bx_, bz_) in ((x0, z0, x1, z1), (x0, z1, x1, z0)):
        n, k = 60, 0
        for t in np.linspace(0.12, 0.88, n):
            u, v = px(ax_ + (bx_ - ax_) * t, az_ + (bz_ - az_) * t)
            k += ink[int(round(v)), int(round(u))] > 0
        hits.append(k / n)
    return min(hits) > 0.75, hits
bays = []
sl_all = ndimage.find_objects(lab)
for k, s in enumerate(sl_all, start=1):
    if s is None: continue
    area = float(((lab[s] == k) * np.diff(GZ)[s[0]][:, None] * np.diff(GX)[s[1]][None, :]).sum())
    if area < 2: continue
    on_edge = s[0].start == 0 or s[1].start == 0 or s[0].stop == NZ or s[1].stop == NX
    bb = (s[0], s[1])
    s = (slice(max(s[0].start - 3, 0), min(s[0].stop + 3, NZ)), slice(max(s[1].start - 3, 0), min(s[1].stop + 3, NX)))
    m = lab[s] == k
    d = ndimage.binary_dilation(m, iterations=2) & ~m
    ring_mem = mem[s][d]
    touching = sorted(set(int(v) for v in ring_mem[ring_mem >= 0]))
    frac = (ring_mem >= 0).sum() / max(d.sum(), 1)
    if on_edge or frac < 0.5 or area > 2500 or not touching: continue
    zs_, xs_ = bb
    x0, x1, z0, z1 = fx(xs_.start), fx(xs_.stop), fz(zs_.start), fz(zs_.stop)
    _, hits = crossed(x0, z0, x1, z1)
    op = [w_ for (ox, oz, w_) in OPEN_AT if lab[iz(oz), ix(ox)] == k]
    no = [w_ for (ox, oz, w_) in NOSLAB_AT if lab[iz(oz), ix(ox)] == k]
    # the level: the beams round it weighted by how much of its edge each carries (a beam touching it at a corner does not set it;
    # v2.2.13 took the lowest and dropped two main-floor bays to a wing's +12'-6" and two wing bays to the roofs beyond them)
    wt = {}
    for v in ring_mem[ring_mem >= 0]:
        if ms[int(v)]['no'] in NONCARRY: continue
        t = round(ms[int(v)]['top'], 4); wt[t] = wt.get(t, 0) + 1
    if not wt:
        for v in ring_mem[ring_mem >= 0]: t = round(ms[int(v)]['top'], 4); wt[t] = wt.get(t, 0) + 1
    top = max(wt, key=lambda t: (wt[t], -t)) + OVER   # (a tie: the lower)
    ov = [(e, w_) for (ox, oz, e, w_) in LEVEL_AT if lab[iz(oz), ix(ox)] == k]
    if ov: top = ov[0][0]
    bays.append(dict(k=k, bbox=[round(x0, 3), round(z0, 3), round(x1, 3), round(z1, 3)], area=round(area, 1), opening=bool(op or no),
                     why=(op or no)[0] if (op or no) else '', xhits=[round(h, 2) for h in hits], top=round(top, 4),
                     beams=[ms[i]['no'] for i in touching], weights={str(round((t + OVER - 242) * 12, 1)): int(n) for t, n in sorted(wt.items())}))

inside = np.zeros_like(wall); inside[iz(-FACE_IN):iz(FACE_IN), ix(-FACE_IN):ix(FACE_IN)] = True   # (to the wall's inner plates)

# ---------------------------------------------------------------- the bays' slabs (each bay's own cells, and the closure line it meets)
bayk = {b['k']: b for b in bays}
NONE = -1.0                                         # a side with no slab (an opening, the office floor, outside)
levels = sorted(set(b['top'] for b in bays if not b['opening']))
lvmask = {t: np.zeros_like(wall) for t in levels}
for b in bays:
    if b['opening']: continue
    m = lab == b['k']
    lvmask[b['top']] |= m | (ndimage.binary_dilation(m, iterations=2) & closure)

# ---------------------------------------------------------------- the strips: each beam line (its casings' strip) and what is either side
# A strip is read along its axis: at each 1" position the nearest bay out from each of its edges (through no more than 1'-6" of other
# walls) gives the slab on that side; positions with nothing either side (crossings, column faces) take their neighbours'.  What covers
# the strip follows from the beams in it (RULES 62: a slab rides on a beam whose top is 4" under its top):
#   one slab (or the same each side): over the strip if every beam in it is under the slab's underside (+1/2"), else it stops at it;
#   two slabs (a step), the higher hi and the lower lo:
#     hi over the strip if every beam is under it: the whole strip if a beam carries it, else to the step wall's far face;
#     lo over the whole strip if a beam carries it; to the step wall's far face if every casing passes over or under it; else it
#       stops at the strip (against a casing that stands through it: the casing's face is the step)
#   the step wall (the user, v2.2.13 review: "the walls that fill the gap between the upper and lower parts of slab"): 8" block on the
#   beam line, from lo's top to hi's underside, less the casings and slabs in that height (ASSUMED 8", A-A-9 draws them heavy)
groups = []                                         # members on one line one over another (5908 under 5909) read as one strip
rect = {}
for i, m in enumerate(ms):
    w, _ = casing(m)
    (ax_, az_), (bx_, bz_) = m['a'], m['b']
    hz = abs(bx_ - ax_) > abs(bz_ - az_)
    if hz: rect[i] = (hz, az_, iz(BAND[i][0]), iz(BAND[i][1]), ix(SPAN[i][0]), ix(SPAN[i][1]))
    else: rect[i] = (hz, ax_, ix(BAND[i][0]), ix(BAND[i][1]), iz(SPAN[i][0]), iz(SPAN[i][1]))
seen = set()
for i in order:
    if i in seen: continue
    gi = [i]; seen.add(i)
    hz, ln, a0, a1, s0, s1 = rect[i]
    for j in order:
        if j in seen: continue
        hz2, ln2, b0, b1, t0, t1 = rect[j]
        ov = min(s1, t1) - max(s0, t0)
        if hz2 == hz and abs(ln2 - ln) < 2 * IN and ov > 0.5 * min(s1 - s0, t1 - t0): gi.append(j); seen.add(j)
    groups.append(gi)

TOL = 0.01
def sidelook(hz, a0, a1, s, sgn):
    """the slab on one side of a strip at position s (a cell index along it): its level, NONE, or None (walls all the way)"""
    for d in range(1, 19):
        c = a0 - d if sgn < 0 else a1 - 1 + d
        j, i = (c, s) if hz else (s, c)
        if not (0 <= j < NZ and 0 <= i < NX): return NONE
        if wall[j, i] or closure[j, i]: continue
        b = bayk.get(int(lab[j, i]))
        return NONE if (b is None or b['opening']) else b['top']
    return None
step = np.full(wall.shape, np.nan); stepLo = np.full(wall.shape, np.nan)   # at the step walls' cells: hi, lo
stepinfo = []
for gi in groups:
    hz, ln, _, _, _, _ = rect[gi[0]]
    a0 = min(rect[i][2] for i in gi); a1 = max(rect[i][3] for i in gi)
    s0 = min(rect[i][4] for i in gi); s1 = max(rect[i][5] for i in gi)
    s0, s1 = max(s0, 0), min(s1, NX if hz else NZ)
    sides = []
    for s in range(s0, s1): sides.append([sidelook(hz, a0, a1, s, -1), sidelook(hz, a0, a1, s, +1)])
    for k in (0, 1):                                 # fill the blind positions from the nearest seen
        known = [n for n in range(len(sides)) if sides[n][k] is not None]
        for n in range(len(sides)):
            if sides[n][k] is None: sides[n][k] = sides[min(known, key=lambda q: abs(q - n))][k] if known else NONE
    for n, s in enumerate(range(s0, s1)):
        A, B = sides[n]
        here = [i for i in gi if rect[i][4] <= s < rect[i][5]] or gi
        tops = [ms[i]['top'] for i in here]
        cells = (slice(a0, a1), s) if hz else (s, slice(a0, a1))
        own = ~colm[cells] & inside[cells]          # (the crossings too: what stands through a slab is cut out of it below)
        if not own.any(): continue
        nn = (CZ[a0:a1] if hz else CX[a0:a1]) - ln   # each cell's offset from the line
        under = lambda L: max(tops) <= L - T_SLAB + 0.5 * IN + TOL
        carried = lambda L: any(abs(t - (L - OVER)) <= 1.0 * IN for t in tops)
        S = sorted(set(v for v in (A, B) if v != NONE))
        if len(S) == 1:
            if under(S[0]): lvmask[S[0]][cells] |= own
        elif len(S) == 2:
            lo, hi = S; sh = -1 if A == hi else 1       # the side hi is on
            if under(hi):
                cov = np.ones_like(own)   # (to the wall's face, which is the casing's on the lower side: v2.2.16)
                lvmask[hi][cells] |= own & cov
            if carried(lo): lvmask[lo][cells] |= own
            elif all(ms[i]['top'] - SH[ms[i]['shape']]['d'] * IN - COVER >= lo - 1e-6 or ms[i]['top'] + COVER <= lo - T_SLAB + 1e-6 for i in here):
                lvmask[lo][cells] |= own & (nn * sh <= WALL_T / 2 + 1e-6)
            if under(hi):
                wc = own & (nn * sh < WALL_T / 2)    # flush with the casing's face on the lower side (v2.2.16, the user: "keeping it flush")
                step[cells] = np.where(wc, hi, step[cells]); stepLo[cells] = np.where(wc, lo, stepLo[cells])
# a casing standing through a slab it does not carry (neither under it nor over it) keeps the slab off its strip: the slab stops at its face
def rel(m, t):
    _, bot = casing(m)
    if abs(m['top'] - (t - OVER)) <= 1.0 * IN: return 'carry'
    if m['top'] <= t - T_SLAB + 0.5 * IN + TOL: return 'under'
    if bot >= t - TOL: return 'over'
    return 'block'
for t in levels:
    for i, m in enumerate(ms):
        if rel(m, t) != 'block': continue
        hz, ln, a0, a1, s0, s1 = rect[i]
        if hz: lvmask[t][max(a0, 0):a1, max(s0, 0):s1] = False
        else: lvmask[t][max(s0, 0):s1, max(a0, 0):a1] = False
for x0, z0, x1, z1, _ in HOLES:
    for t in levels: lvmask[t][iz(z0):iz(z1), ix(x0):ix(x1)] = False
for t in levels: lvmask[t] &= ~colm & inside

# ---------------------------------------------------------------- the slab's edge across the columns' fronts (the user, v2.2.14 review)
# Where a slab edge runs past a column's face (the main floor's edge over the plenum walls, row 500 / 1000, the west edge), the edge
# was notched round each column; the slab and its edge casing are filled out in front of it to the straight edge, as they were cast on
# the wall below ("they filled those in since the edge sat on the wall below"; the wall itself not built yet).  Found as the cells in
# a column's 9" round that a straight run of the same slab closes over (a 4 ft run along x or z), the holes and openings excepted.
near = ndimage.binary_dilation(colm, iterations=9) & ~colm & inside & (mem < 0) & ~closure
hole = np.zeros_like(wall)
for x0, z0, x1, z1, _ in HOLES: hole[iz(z0):iz(z1), ix(x0):ix(x1)] = True
FILL = {}
for t in levels:
    M = lvmask[t] | colm
    f = np.zeros_like(wall)
    for st in (np.ones((1, 49), bool), np.ones((49, 1), bool)):
        f |= ndimage.binary_closing(M, structure=st) & ~M
    f &= near & ~hole
    for t2 in levels:
        if t2 != t: f &= ~lvmask[t2]
    lf, nf_ = ndimage.label(f)
    for k, sl in enumerate(ndimage.find_objects(lf), start=1):      # (slivers under 3/4" across are the grid's, not notches)
        if min(fz(sl[0].stop) - fz(sl[0].start), fx(sl[1].stop) - fx(sl[1].start)) < 0.75 * IN: f[sl][lf[sl] == k] = False
    if f.any(): FILL[t] = f; lvmask[t] |= f

def rects(mask):
    """rectangles covering a raster mask: row runs merged down while identical"""
    out, open_ = [], {}
    for j in range(mask.shape[0] + 1):
        runs = set()
        if j < mask.shape[0]:
            row = np.r_[False, mask[j], False].astype(np.int8); dv = np.diff(row)
            st, en = np.where(dv == 1)[0], np.where(dv == -1)[0]
            runs = set(zip(st.tolist(), en.tolist()))
        for r_ in list(open_):
            if r_ not in runs: out.append((r_[0], open_.pop(r_), r_[1], j))
        for r_ in runs:
            if r_ not in open_: open_[r_] = j
    return out
slabs = []
for t in levels:
    for i0, j0, i1, j1 in rects(lvmask[t]):
        slabs.append(dict(x0=round(fx(i0), 4), z0=round(fz(j0), 4), x1=round(fx(i1), 4), z1=round(fz(j1), 4), top=t, t=T_SLAB))

# ---------------------------------------------------------------- the part plan's slab (SCA-2 "PART PLAN, slab El (+9'-0")")
# Over the +8'-10" part framing by 803 (5927, 5929, 5930, 5931), under the main slab: the user (v2.2.13 review) "the top of the concrete
# slab over that 8'-10 steel in the plenum is 9ft".  Its extent off the part plan's dimensions (from walls 200 / 300): 118'-5 1/2" ..
# 106'-7" x 97'-1" .. 85'-1 1/2".  Its underside 1/2" under the steel's top (RULES 62), so 2 1/2" thick (the sheet's 4 1/2" cannot sit
# at +9'-0" over +8'-10" steel: ASKED).  The part plan's other two pieces (on block walls) are not built: ASKED.
PART['t'] = PART['top'] - (PART['steel'] - 0.5 * IN)
pm = np.zeros_like(wall); pm[iz(PART['z0']):iz(PART['z1']), ix(PART['x0']):ix(PART['x1'])] = True
pm &= ~colm
for i, m in enumerate(ms):                          # any casing reaching below its top stands through it
    if m['no'] in NONCARRY - {5908}: continue
    w, bot = casing(m)
    if bot < PART['top']:
        hz, ln, a0, a1, s0, s1 = rect[i]
        if hz: pm[a0:a1, s0:s1] = False
        else: pm[s0:s1, a0:a1] = False
for i0, j0, i1, j1 in rects(pm):
    slabs.append(dict(x0=round(fx(i0), 4), z0=round(fz(j0), 4), x1=round(fx(i1), 4), z1=round(fz(j1), 4), top=PART['top'], t=round(PART['t'], 4), part=True))

# ---------------------------------------------------------------- casings: each member's own strip, cut in pieces where what is over it changes
under_of = {t: lvmask[t] for t in levels}
casings = []
done = []
cas_cells = []                                      # (member, mask, ceil) for the walls' gaps
for i in order:
    m = ms[i]; w, bot = casing(m)
    hz, ln, a0, a1, s0, s1 = rect[i]
    (j0, j1, i0_, i1_) = (a0, a1, s0, s1) if hz else (s0, s1, a0, a1)
    j0, i0_ = max(j0, 0), max(i0_, 0)
    SL = (slice(j0, j1), slice(i0_, i1_))
    own = ~colm[SL] & inside[SL]
    cap = np.full(own.shape, np.inf)
    for (k0, k1, l0, l1, b2, t2) in done:            # a casing stops at the faces of the deeper casings it meets at its own height;
        if b2 < m['top'] + 0.5 and t2 > bot:         # where the deeper one's soffit is higher than its own, it runs under it to that soffit
            q0, q1, r0, r1 = max(k0, j0), min(k1, j1), max(l0, i0_), min(l1, i1_)
            if q0 < q1 and r0 < r1:
                if b2 <= bot + 1e-3: own[q0 - j0:q1 - j0, r0 - i0_:r1 - i0_] = False
                else: cap[q0 - j0:q1 - j0, r0 - i0_:r1 - i0_] = np.minimum(cap[q0 - j0:q1 - j0, r0 - i0_:r1 - i0_], b2)
    done.append((j0, j1, i0_, i1_, bot, m['top'] + COVER))
    if not own.any(): continue
    # the ceiling: the underside of a slab the beam carries, else 2" over the steel, never into a slab over it
    ceil = np.full(own.shape, m['top'] + COVER)
    for t in sorted(levels, reverse=True):
        if abs(m['top'] - (t - OVER)) <= 1.0 * IN: ceil = np.where(lvmask[t][SL], t - T_SLAB, ceil)
    for t in levels:
        u = t - T_SLAB
        if u >= m['top'] - TOL: ceil = np.where(lvmask[t][SL] & (ceil > u), u, ceil)
    if m['top'] < PART['top']: ceil = np.where(pm[SL] & (ceil > PART['top'] - PART['t']), PART['top'] - PART['t'], ceil)
    ceil = np.minimum(ceil, cap)
    ceil = np.where(own, np.round(ceil, 4), np.nan)
    cas_cells.append((i, j0, i0_, own, ceil, bot))
    for c in sorted(set(ceil[own].tolist())):
        for i0, jj0, i1, jj1 in rects(own & (ceil == c)):
            casings.append(dict(x0=round(fx(i0 + i0_), 4), z0=round(fz(jj0 + j0), 4), x1=round(fx(i1 + i0_), 4), z1=round(fz(jj1 + j0), 4), bot=round(bot, 4), top=c, no=m['no'], shape=m['shape']))

# the fill's depth: down to the soffit of the edge casing beside it (the casings it closes between), up to the slab
for t, f in FILL.items():
    lab_f, nf = ndimage.label(f)
    for k in range(1, nf + 1):
        cm = lab_f == k
        ring = ndimage.binary_dilation(cm, iterations=2) & ~cm
        bots = []
        for (mi, j0, i0_, own, ceil, bot) in cas_cells:
            sl = (slice(j0, j0 + own.shape[0]), slice(i0_, i0_ + own.shape[1]))
            if (ring[sl] & own & (np.abs(ceil - (t - T_SLAB)) < 1e-3)).any(): bots.append((bot, ms[mi]))
        if not bots: continue
        b, m = min(bots, key=lambda q: q[0])
        for i0, j0, i1, j1 in rects(cm):
            casings.append(dict(x0=round(fx(i0), 4), z0=round(fz(j0), 4), x1=round(fx(i1), 4), z1=round(fz(j1), 4), bot=round(b, 4), top=round(t - T_SLAB, 4),
                                no=m['no'], shape=m['shape'], fill=True))

# ---------------------------------------------------------------- the step walls: the gap between lo's top and hi's underside, less what fills it
walls = []
key = np.full(wall.shape, -1, np.int32); keys = []
wc = ~np.isnan(step) & ~colm & inside
js, is_ = np.nonzero(wc)
for j, i in zip(js.tolist(), is_.tolist()):
    hi, lo = step[j, i], stepLo[j, i]
    occ = []
    for (mi, j0, i0_, own, ceil, bot) in cas_cells:
        jj, ii = j - j0, i - i0_
        if 0 <= jj < own.shape[0] and 0 <= ii < own.shape[1] and own[jj, ii]: occ.append((bot, ceil[jj, ii]))
    for t in levels:
        if lvmask[t][j, i]: occ.append((t - T_SLAB, t))
    gaps = [(lo, hi - T_SLAB)]
    for b0, b1 in sorted(occ):
        nxt = []
        for g0, g1 in gaps:
            if b1 <= g0 + 1e-6 or b0 >= g1 - 1e-6: nxt.append((g0, g1)); continue
            if b0 > g0 + 1e-6: nxt.append((g0, b0))
            if b1 < g1 - 1e-6: nxt.append((b1, g1))
        gaps = nxt
    gaps = tuple((round(a, 4), round(b, 4)) for a, b in gaps if b - a > 0.5 * IN)
    if not gaps: continue
    if gaps not in keys: keys.append(gaps)
    key[j, i] = keys.index(gaps)
for n, gaps in enumerate(keys):
    for i0, j0, i1, j1 in rects(key == n):
        for b0, b1 in gaps:
            walls.append(dict(x0=round(fx(i0), 4), z0=round(fz(j0), 4), x1=round(fx(i1), 4), z1=round(fz(j1), 4), bot=b0, top=b1))

# ---------------------------------------------------------------- the stairs to the lower roofs (A-A-9; the user: "the stairs to access them, but nothing more")
# (each against the step wall's face: the upper slab ends there)
# Iron stairs as A-A-9 draws them (boxes with their treads, "UP"), located on the scan relative to its own columns (its fit is out
# 1 - 7 ft locally): each stands on its lower roof against the step wall and rises to the roof over the wall.  Their notes read
# "_'-_" wide (iron) stair" (illegible): widths and runs as drawn, risers equal under 9" (ASSUMED).  Their make (src/building/iron_stair.ts)
# after the user's reference (v2.2.14 review: an industrial steel stair, painted safety yellow): C8 channel stringers, bar-grating
# treads with nosings, 1 1/2" pipe handrails both sides, clip angles anchored to the floor and to the wall face (ASSUMED).
STAIRS = [
    dict(name='west strip by 445 / 442: iron stair up to the main floor over the 194\'-8" line', x0=-95.0, x1=min(BAND[k][0] for k, m in enumerate(ms) if m['no'] == 5909), z0=-19.4, z1=-16.4,
         axis='x', up=+1, bot=249.5, top=255.5),
    dict(name='SE plenum roof by 908: iron stair from the +8\'-6" roof up to the +12\'-6" roof over the 908 line', x0=66.091 + 0.5, x1=69.4, z0=28.4, z1=31.4,
         axis='x', up=-1, bot=250.5, top=254.5),
    dict(name='NE plenum roof by 608: iron stair from the +10\'-6" roof up to the +12\'-6" roof over the 608 line (rising west, square to the wall: the user, v2.2.14 review)',
         x0=66.091 + 0.5, x1=66.091 + 0.5 + 2.5, z0=-31.45, z1=-28.45, axis='x', up=-1, bot=252.5, top=254.5),
]
# "STEP UP" (A-A-9, at 5840's line): the step itself, the 1'-0" from the wings' +12'-6" roofs up to the main floor (the casing's face);
# no extra step (the user, v2.2.15 review)
STEPS = []

# ---------------------------------------------------------------- collars round the pipes: the heights of the concrete beside each cut
collars = []
for (x, z, what), d_ in zip(through, OD):
    r_ = d_ / 2; iv = []
    for b in slabs + casings:
        bot_, top_ = (b['top'] - b['t'], b['top']) if 't' in b else (b['bot'], b['top'])
        if b['x0'] <= x + r_ + 1e-3 and b['x1'] >= x - r_ - 1e-3 and b['z0'] <= z + r_ + 1e-3 and b['z1'] >= z - r_ - 1e-3: iv.append((bot_, top_))
    iv.sort(); merged = []
    for a_, b_ in iv:
        if merged and a_ <= merged[-1][1] + 1e-4: merged[-1][1] = max(merged[-1][1], b_)
        else: merged.append([a_, b_])
    collars.append(dict(x=x, z=z, what=what, od=round(d_, 5), heights=[[round(a_, 4), round(b_, 4)] for a_, b_ in merged]))

out = dict(level='B5', source='SCA-2 rev. 1 (Concrete plan sub-level #4, El 253\'), registered on 83 columns (rms 2.1 px = 2"); A-A-9 rev. 9 (the roofs over the plenums, the stairs); the B5 framing',
           raster_in=R * 12, slabs=slabs, casings=casings, walls=walls, stairs=STAIRS, steps=STEPS, bays=bays,
           through=[dict(x=x, z=z, what=w_, od=round(d_, 5)) for (x, z, w_), d_ in zip(through, OD)], collars=collars, holes=HOLES, part=PART)
json.dump(out, open(os.path.join(ROOT, 'data', 'tower_a', 'b5_concrete.json'), 'w'), indent=0)
print(len(bays), 'bays', sum(b['opening'] for b in bays), 'open / no slab', 'levels', levels, len(slabs), 'slab boxes', len(casings), 'casing boxes',
      len(walls), 'wall boxes')
for b in sorted(bays, key=lambda b: (b['bbox'][1], b['bbox'][0])):
    print(('OPEN ' if b['opening'] else '     '), b['bbox'], b['area'], 'top', round((b['top'] - 242) * 12, 1), 'in', b['weights'], b['why'][:40])

if '--debug' in sys.argv:
    img = np.zeros(wall.shape + (3,), np.uint8)
    cmap = {t: tuple(int(v) for v in np.array(cv2.applyColorMap(np.uint8([[int(40 + 200 * (t - 249) / 7)]]), cv2.COLORMAP_JET)[0, 0])) for t in levels}
    for t in levels: img[lvmask[t]] = cmap[t]
    img[pm] = (img[pm] * 0.5 + 60).astype(np.uint8)
    img[key >= 0] = (255, 255, 255)
    img[colm] = (0, 0, 255)
    cv2.imwrite('/home/claude/work/b5c_lv.png', img)
