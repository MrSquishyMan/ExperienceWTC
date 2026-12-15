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
xs = [v for m in ms for v in (m['a'][0], m['b'][0])]; zs = [v for m in ms for v in (m['a'][1], m['b'][1])]
X0, Z0 = min(xs) - 3, min(zs) - 3
NX, NZ = int((max(xs) + 3 - X0) / R) + 1, int((max(zs) + 3 - Z0) / R) + 1
ix = lambda x: int(round((x - X0) / R)); iz = lambda z: int(round((z - Z0) / R))
fx = lambda i: X0 + i * R; fz = lambda j: Z0 + j * R

def casing(m):
    s = SH[m['shape']]
    return max((s['bf'] + 4) * IN, MINW), m['top'] - s['d'] * IN - COVER

# ---------------------------------------------------------------- walls: casings' strips (by depth, deepest first), columns, closures
mem = np.full((NZ, NX), -1, np.int32)        # the member owning each strip cell (deepest first: girders' casings run through)
topmax = np.full((NZ, NX), -1e9)              # the highest beam top over each cell (strips one over another: 5909 over 5908)
colm = np.zeros((NZ, NX), bool)
for c in COLS:
    colm[max(iz(c['z'] - c['sz'] / 2), 0):max(iz(c['z'] + c['sz'] / 2), 0), max(ix(c['x'] - c['sx'] / 2), 0):max(ix(c['x'] + c['sx'] / 2), 0)] = True
through = []                                 # vertical steel through the slab: the hangers (to B4) and 20-A-2's post (to S-2)
for h in L.get('hangers', []):
    if 'p' in h: through.append((h['p'][0], h['p'][1], 'hanger'))
for p in L['posts']:
    if p['top'] > 255.5: through.append((p['x'], p['z'], 'post ' + p['base']))
for x, z, what in through:   # a 1'-0" square sleeve round each (ASSUMED: no sleeve size on SCA-2)
    colm[iz(z - 0.5):iz(z + 0.5), ix(x - 0.5):ix(x + 0.5)] = True
order = sorted(range(len(ms)), key=lambda i: -SH[ms[i]['shape']]['d'])
for i in order:
    m = ms[i]; w, _ = casing(m)
    (ax_, az_), (bx_, bz_) = m['a'], m['b']
    x0, x1 = sorted((ax_, bx_)); z0, z1 = sorted((az_, bz_))
    if abs(x1 - x0) > abs(z1 - z0): x0, x1, z0, z1 = x0 - w / 2, x1 + w / 2, z0 - w / 2, z0 + w / 2
    else: z0, z1, x0, x1 = z0 - w / 2, z1 + w / 2, x0 - w / 2, x0 + w / 2
    sl = (slice(iz(z0), iz(z1)), slice(ix(x0), ix(x1)))
    free = (mem[sl] < 0) & ~colm[sl]
    mem[sl][free] = i
    topmax[sl] = np.maximum(topmax[sl], m['top'])
wall = (mem >= 0) | colm
# the walls' inner faces close the bays against the perimeter (wall 400 for the west strip, wall 100 for the NE stair)
FACE_IN = 103.583 - 2.25 / 2 - 1.5 * IN   # (the inner face of the wall's brace / strut plates, 1 1/2" inside the columns' faces)
closure = np.zeros_like(wall)
closure[:, ix(-FACE_IN) - 1:ix(-FACE_IN) + 1] = True; closure[iz(-FACE_IN) - 1:iz(-FACE_IN) + 1, :] = True
# the NE stair's west edge: the slab ("conc. el. (+11'-0")", 2 - #5 along it) ends on the line of 5355's west end (no beam there)
closure[iz(-102.46):iz(-97.6), ix(63.354) - 1:ix(63.354) + 1] = True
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
    area = (lab[s] == k).sum() * R * R
    if area < 2: continue
    on_edge = s[0].start == 0 or s[1].start == 0 or s[0].stop == NZ or s[1].stop == NX
    bb = (s[0], s[1])
    s = (slice(max(s[0].start - 3, 0), min(s[0].stop + 3, NZ)), slice(max(s[1].start - 3, 0), min(s[1].stop + 3, NX)))
    m = lab[s] == k
    # its edge: what the cells round it are
    d = ndimage.binary_dilation(m, iterations=2) & ~m
    ring_mem = mem[s][d]; ring_cl = closure[s][d]; ring_col = colm[s][d]
    touching = sorted(set(int(v) for v in ring_mem[ring_mem >= 0]))
    frac = (ring_mem >= 0).sum() / max(d.sum(), 1)
    if on_edge or frac < 0.5 or area > 2500 or not touching: continue
    zs_, xs_ = bb
    x0, x1, z0, z1 = fx(xs_.start), fx(xs_.stop), fz(zs_.start), fz(zs_.stop)
    _, hits = crossed(x0, z0, x1, z1)
    op = [w_ for (ox, oz, w_) in OPEN_AT if lab[iz(oz), ix(ox)] == k]
    tops = [ms[i]['top'] for i in touching if ms[i]['no'] not in NONCARRY] or [ms[i]['top'] for i in touching]
    bays.append(dict(k=k, bbox=[round(x0, 3), round(z0, 3), round(x1, 3), round(z1, 3)], area=round(area, 1), opening=bool(op), why=op[0] if op else '',
                     xhits=[round(h, 2) for h in hits], top=round(min(tops) + OVER, 4), beams=[ms[i]['no'] for i in touching]))

# ---------------------------------------------------------------- the 2'-5" x 5'-0" holes the sheet dimensions (ASSUMED placed on the scan)
HOLES = [(11.2, 2.2, 13.4, 8.8, 'a small crossed rectangle in the bay by 705 / 805, about 2\'-2" x 6\'-7" (read off the scan: ASSUMED size)')]

# ---------------------------------------------------------------- slab masks by level; the strips under them take the higher
levels = sorted(set(b['top'] for b in bays if not b['opening']))
lvmask = {t: np.zeros_like(wall) for t in levels}
for b in bays:
    if not b['opening']: lvmask[b['top']] |= lab == b['k']
strip = mem >= 0
reach = int(round(0.8 / R))                  # a strip is at most ~1'-6" wide: its cells lie within 0.8' of a bay's edge
taken = np.zeros_like(wall)
for t in sorted(levels, reverse=True):       # the higher slab first: where two meet over a beam, the higher rides over it
    # only over beams under it (a beam whose top stands above this slab's underside keeps its casing's side to it: a lower roof
    # stops against a higher beam's casing)
    under = topmax <= t - T_SLAB + 0.5 * IN + 0.01   # (0.01 ft: the tops are rounded to 4 places)
    grow = ndimage.binary_dilation(lvmask[t], iterations=reach, mask=(strip & ~taken & under) | lvmask[t])
    add = grow & strip & ~taken
    lvmask[t] |= add; taken |= add
for x0, z0, x1, z1, _ in HOLES:
    for t in levels: lvmask[t][iz(z0):iz(z1), ix(x0):ix(x1)] = False
inside = np.zeros_like(wall); inside[iz(-FACE_IN):iz(FACE_IN), ix(-FACE_IN):ix(FACE_IN)] = True   # (to the wall's inner plates)
for t in levels: lvmask[t] &= ~colm & inside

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

# ---------------------------------------------------------------- casings: each member's own strip, cut in pieces where what is over it changes
over = np.full(wall.shape, np.nan)
for t in levels: over[lvmask[t]] = t - T_SLAB
casings = []
done = []                                      # (strip slice, mask, bot, top) of the casings built: deepest first
def stripOf(m):
    w, _ = casing(m)
    (ax_, az_), (bx_, bz_) = m['a'], m['b']
    x0, x1 = sorted((ax_, bx_)); z0, z1 = sorted((az_, bz_))
    if abs(x1 - x0) > abs(z1 - z0): return (iz(z0 - w / 2), iz(z0 + w / 2), ix(x0 - w / 2), ix(x1 + w / 2))
    return (iz(z0 - w / 2), iz(z1 + w / 2), ix(x0 - w / 2), ix(x0 + w / 2))
for i in order:
    m = ms[i]; w, bot = casing(m)
    j0, j1, i0_, i1_ = stripOf(m)
    own = np.zeros_like(wall); own[j0:j1, i0_:i1_] = True; own &= ~colm & inside   # (stops at the wall's plates)
    # a casing stops at the faces of the deeper casings it meets at its own height (one over another, as 5908 under 5909, both stay)
    for (k0, k1, l0, l1, b2, t2) in done:
        if b2 < m['top'] + 0.5 and t2 > bot: own[k0:k1, l0:l1] = False
    done.append((j0, j1, i0_, i1_, bot, m['top'] + COVER))
    if not own.any(): continue
    # the strip's cells in pieces of one ceiling each: the slab's underside where the beam carries it (its top within 1" of it),
    # else 2" over the steel (a beam under the slab but not carrying it, or nothing over it)
    carries = ~np.isnan(over) & (np.abs(over - m['top']) < 1.0 * IN)
    ceil = np.where(carries, over, m['top'] + COVER)
    ceil = np.where(own, np.round(ceil, 4), np.nan)
    for c in sorted(set(ceil[own].tolist())):
        for i0, j0, i1, j1 in rects(own & (ceil == c)):
            casings.append(dict(x0=round(fx(i0), 4), z0=round(fz(j0), 4), x1=round(fx(i1), 4), z1=round(fz(j1), 4), bot=round(bot, 4), top=c, no=m['no'], shape=m['shape']))

out = dict(level='B5', source='SCA-2 rev. 1 (Concrete plan sub-level #4, El 253\'), registered on 83 columns (rms 2.1 px = 2"); the B5 framing',
           raster_in=R * 12, slabs=slabs, casings=casings, bays=bays, through=[dict(x=x, z=z, what=w_) for x, z, w_ in through], holes=HOLES)
json.dump(out, open(os.path.join(ROOT, 'data', 'tower_a', 'b5_concrete.json'), 'w'), indent=0)
print(len(bays), 'bays', sum(b['opening'] for b in bays), 'openings', 'levels', levels, len(slabs), 'slab boxes', len(casings), 'casing boxes')
for b in sorted(bays, key=lambda b: (b['bbox'][1], b['bbox'][0])):
    print(('OPEN ' if b['opening'] else '     '), b['bbox'], b['area'], 'top', round((b['top'] - 242) * 12, 1), 'in', b['beams'][:6], b['why'])

if '--debug' in sys.argv:
    rng = np.random.RandomState(1); pal = rng.randint(60, 255, (nb + 1, 3)).astype(np.uint8); pal[0] = 0
    img = pal[lab]; img[wall] = (0, 0, 0); img[colm] = (0, 0, 255)
    cv2.imwrite('/home/claude/work/b5c_lab.png', img[::-1, :][::-1, :])
