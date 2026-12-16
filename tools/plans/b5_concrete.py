"""Tower A, B5 (sub-level 4) concrete: the slab over the B5 framing and the beams' casings, from SCA-2 (rev. 1, "Concrete plan
sub-level #4, El. 253'") registered on the tower's columns, and the B5 framing (data/tower_a/b5_framing.json).
What stands through the concrete is read off the built site, each solid's own footprint (RULES 117; tools/plans/band_dump.ts):
  npx esbuild tools/plans/band_dump.ts --bundle --platform=node --format=esm --outfile=/tmp/band_dump.mjs --loader:.json=json
  Q="$(python3 tools/plans/b5_concrete.py --query)" OUT=/tmp/b5band.json node /tmp/band_dump.mjs
usage: python3 tools/plans/b5_concrete.py /tmp/b5band.json  -> data/tower_a/b5_concrete.json

The sheet's notes: 1. slab thickness 4 1/2" except as otherwise shown; 3. reference El 242'-0"; 4. slab El (+13'-6") unless otherwise
shown; 5. sections: detail 8-AB4-8.  Lower roofs over the fresh-air plenums (+12'-6", +10'-6", +8'-6", +7'-6": the user, v2.0.2; the
sheet's "slab el." notes) sit 4" over the tops of the beams that carry them, as the main slab sits 4" over the +13'-2" beams: so a bay's
slab top is the lowest top of the beams round it + 4", its underside 1/2" under those tops (the beams' top flanges in the slab, RULES 62).
Openings are the bays the sheet crosses (an X corner to corner), and the 2'-5" x 5'-0" holes it dimensions.  Casings (8-AB4-8.1 / 8.2):
2" round the steel, 1'-0" wide at least, up to the slab's underside, or 2" over the steel where no slab is over it (the sheet's
"el. (+9'-4")" over the +9'-2" beams at the west strip's openings).
v2.4.4 (the B5 concrete review; the user: "janky encasements, not matching the concrete plan ... some of it should fully wrap columns
to make smooth openings"), from Book 8's 8-AB3-2.1 - 2.4 ("Concrete fireproofing", read this round) and 8-AB4-8.1 - 8.4:
  * the casings' bottom cover 3" in the core (8-AB3-2.1 note 1: "b = 3" in Tower A cores, floor 9 & below"), 2" elsewhere;
  * the concrete cut round each column's own section (the box columns' lips, the wide flanges' flanges and web) and the wall's
    steel (its columns' inner plates, the braces' plates), not their outlines: no bare connection left in a lip;
  * each column wrapped where casings meet it (8-AB3-2.4 detail Q: "conc. cover over steel members and conns 2" min."): 2" round
    the column and every connection part on it, from 2" under the lowest part up to the slab;
  * each opening's edges from its dimension strings where SCA-2 gives them, else 2" past the flange of the beam it is drawn on
    (RULES 118), and straight past a column standing in it (on the wrap's face: the user's "smooth openings");
  * the part plan's slab 4 1/2" with H-H's thickened edge, and its two pieces on 12" cavity walls; the step walls 12" cavity walls
    (8-AB4-8.1 B-B; the user: 4" CMU, 2" rigid insulation, 6" CMU); the bands across the wall (M-M, P-P, R-R); the channels' casing
    outside walls 200 / 300 (K-K / L-L).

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
COVER_CORE = 3 * IN                  # its bottom cover in the core (8-AB3-2.1 note 1, circled: "b = 3" in Tower A cores, floor 9 & below")
R = IN                               # raster cell (1")
REF = 103.583                        # the dimension strings: x = REF - d (east reference line), z = REF - d (south)
def s_(ft, inch=0.0): return REF - (ft + inch / 12)

# what stands through the concrete, read off the built site (band_dump.ts): the columns (their own sections) and the wall's steel
QUERY = [[-106, -106, 106, 106, 246.0, 256.5, 'cols', '^col:(core|interior)'],
         [-106, -106, 106, 106, 246.0, 256.5, 'wall', '^(col:perimeter|brace:)'],
         # the bands across the wall (8-AB4-8.3 M-M, 8.4 P-P / R-R): what stands in each at its own height
         [-105.0, -9.0, -102.3, -1.0, 249.125, 249.5, 'mm', '^(col:perimeter|brace:|str:)'],
         [81.0, -105.0, 89.0, -102.3, 252.0833, 253.0, 'pp', '^(col:perimeter|brace:|str:)'],
         [61.0, -105.0, 69.0, -102.3, 252.0833, 253.0, 'rr', '^(col:perimeter|brace:|str:)'],
         [-106, -106, 106, 106, 250.0, 255.0, 'chang', '^str:b5:chan:angle']]
if len(sys.argv) > 1 and sys.argv[1] == '--query':
    print(json.dumps(QUERY)); sys.exit(0)
BANDQ = json.load(open(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else '/tmp/b5band.json'))

L = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'b5_framing.json')))
RVT = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'b6b5_rvt.json')))
SH = L['shapes']
# each column's own section through the concrete: a box column's plates with its inside (pl1 hull: never concrete inside it), the
# lips of its web plates past its flange plates open to the concrete; a wide flange's flanges and web (concrete between them); the
# wall's steel (its columns' plates, the braces' plates and webs) where the slab and the bands meet it
from collections import defaultdict
FP = defaultdict(list)                        # column id -> [(x0, x1, z0, z1)]
for d in BANDQ['cols']:
    t = d['tag'].split(':')
    if t[-1] in ('fillet', 'wing'): continue
    FP[t[2]].append((d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2], t[-1]))
COLFP = {}
for cid, P in FP.items():
    r = [p[:4] for p in P]
    p1 = [p for p in P if p[4] == 'pl1']
    if p1: r.append((min(p[0] for p in p1), max(p[1] for p in p1), min(p[2] for p in p1), max(p[3] for p in p1)))
    COLFP[cid] = r
WALLFP = [(d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2], d['tag']) for d in BANDQ['wall'] if not d['tag'].endswith((':head', ':nut', ':end', ':shank'))]
WALLFP = [w_ for w_ in WALLFP if max(abs(w_[0]), abs(w_[1])) < 106 and max(abs(w_[2]), abs(w_[3])) < 106]
COLBOX = {cid: (min(r[0] for r in v), max(r[1] for r in v), min(r[2] for r in v), max(r[3] for r in v)) for cid, v in COLFP.items()}

ms = L['members']
def in_core(m):
    x_, z_ = (m['a'][0] + m['b'][0]) / 2, (m['a'][1] + m['b'][1]) / 2
    return abs(x_) <= 66.8 and abs(z_) <= 42.8
def cover_b(m): return COVER_CORE if in_core(m) else COVER
def casing(m):
    s = SH[m['shape']]
    return max((s['bf'] + 4) * IN, MINW), m['top'] - s['d'] * IN - cover_b(m)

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
# the wall's inner face: its columns' inner plates (v2.4.4: the slab and casings run to them, cut round the braces' plates 1 1/2"
# inside them; v2.2.13 - v2.4.3 stopped everything on the plates' line, leaving the beams' end connections bare between)
_fi = [min(abs(w_[0]), abs(w_[1])) for w_ in WALLFP if 'col:perimeter' in w_[4] and min(abs(w_[0]), abs(w_[1])) > 102] + \
      [min(abs(w_[2]), abs(w_[3])) for w_ in WALLFP if 'col:perimeter' in w_[4] and min(abs(w_[2]), abs(w_[3])) > 102]
FACE_IN = min(_fi)
Z5355 = next(m['a'][1] for m in ms if m['no'] == 5355)   # (5355 on SA-3's line, v2.2.14: z -95.9)
# the 2'-5" x 5'-0" holes the sheet dimensions (ASSUMED placed on the scan)
HOLES = [(11.2, 2.2, 13.4, 8.8, 'a small crossed rectangle in the bay by 705 / 805, about 2\'-2" x 6\'-7" (read off the scan: ASSUMED size)')]
# the part plan's slab (SCA-2 "PART PLAN, slab El (+9'-0")"), see below
PART = dict(x0=-14.875, z0=6.5, x1=-3.0, z1=18.458, top=251.0, steel=242 + (8 * 12 + 10) / 12)
# v2.4.4 (the user: "4 1/2" at +9'-0"", as 8-AB4-8.2 H-H draws it; "its two pieces on block walls: built"): the part plan's three pieces
# off its strings (from walls 200 / 300): over the part framing 118'-5 1/2" .. 106'-7" x 97'-1" .. 85'-1 1/2"; the middle piece 106'-7" ..
# 90'-1" x 92'-7 1/2" .. 85'-1 1/2"; the L's leg 90'-1" .. 82'-1" x 92'-7 1/2" .. 60'-7 1/2"
PARTS3 = [(s_(118, 5.5), s_(106, 7), s_(97, 1), s_(85, 1.5), "over the part framing by 803 (118'-5 1/2\" .. 106'-7\" x 97'-1\" .. 85'-1 1/2\")"),
          (s_(106, 7), s_(90, 1), s_(92, 7.5), s_(85, 1.5), "the middle piece, on block walls (106'-7\" .. 90'-1\" x 92'-7 1/2\" .. 85'-1 1/2\")"),
          (s_(90, 1), s_(82, 1), s_(92, 7.5), s_(60, 7.5), "the L's leg, on block walls (90'-1\" .. 82'-1\" x 92'-7 1/2\" .. 60'-7 1/2\")")]
# its block walls (SCA-2: "For block wall see Arch. Dwgs.", drawn dashed 1'-0" inside the pieces' long edges; 12" cavity walls as the step
# walls, the user), outer faces flush with the slab's edges, from the floor under (B6, El 242'-0") to the slab's underside; the 4" wythe
# inside (ASSUMED, asked with the step walls).  (x0, x1, z0, z1, the inside face: 'x0' / 'x1' / 'z0' / 'z1', what)
_m, _l = PARTS3[1], PARTS3[2]
PARTWALLS = [(_m[0], _l[0], _m[2], _m[2] + 1.0, 'z1', "the middle piece's north wall"),
             (_m[0], _l[0], _m[3] - 1.0, _m[3], 'z0', "the middle piece's south wall"),
             (_l[0], _l[1], _l[2], _l[2] + 1.0, 'z1', "the L's north wall"),
             (_l[1] - 1.0, _l[1], _l[2] + 1.0, _l[3], 'x0', "the L's east wall"),
             (_l[0], _l[1] - 1.0, _l[3] - 1.0, _l[3], 'z0', "the L's south wall"),
             (_l[0], _l[0] + 1.0, _m[3], _l[3] - 1.0, 'x1', "the L's west wall")]
PARTWALL_BOT = 242.0
# H-H (8-AB4-8.2): the slab's north edge on "97'-1"", thickened: 1'-0" deep for 1'-0" from 803's face (its south face) and 6" deep in
# front of the column, 1'-5 1/2" in all (the sheet's "4"" from the column's face to the edge: the user's Revit puts 803's face 1 1/2"
# further south, so the face is the built column's)
HH_Z0, HH_Z2 = s_(97, 1), s_(97, 1) + 17.5 * IN
HH_Z1 = COLBOX['803'][3]
# the step walls (below): 12" cavity walls (8-AB4-8.1 B-B "12" cavity wall, see Archt. Dwgs."; the user, v2.4: "4" CMU, 2" rigid insul,
# 6" CMU"), the 4" wythe on the lower (plenum) side, the 6" on the upper (the user, v2.4.5: "the 6" CMU is typically the interior
# face"); layers from the lower side's face
WALL_T = 12 * IN
CAV = (4 * IN, 6 * IN, 12 * IN)
LAYERS = ((0, 4 * IN, 'cmu4'), (4 * IN, 6 * IN, 'insul'), (6 * IN, 12 * IN, 'cmu6'))

# the bays the sheet crosses corner to corner: openings (a point inside each)
OPEN_AT = [(-93.88, -96.42, 'NW corner bay by 101 (X; 2 - #5 round it)'), (84.46, -98.29, 'NE stair, east bay (X)'),
           (-99.75, -84.96, 'west strip under 5900 (X, "205\'-8"")'), (-78.62, -31.17, 'west strip by 501, between 5913 and 5914 (X, "146\'-0"")'),
           (-58.92, -32.21, 'by 601 (X, "169\'-8"" / "141\'-1"")'), (-58.92, -22.75, 'by 601, the narrow bay under 5885 (X)'),
           (20.12, 2.46, 'the stair by 704 / 705 (X, 8-AB1-5)'), (-8.63, 1.62, 'by 803 (X)'), (-78.58, 30.04, 'west strip by 1000, between 5914 and 5916 (X, "194\'-8"")'),
           (-58.88, 22.83, 'by 901, the narrow bay over 5885 (X, "169\'-8"")'), (-58.88, 32.25, 'by 901 (X, "169\'-4"")')]
# ---------------------------------------------------------------- v2.4.4: the columns' wraps (8-AB3-2.4 detail Q) and the openings' edges
# A column is wrapped where beams frame into it: 2" round its own section and every part of every connection on it (seats, angles,
# stiffeners, tees, bolts), from 2" under the lowest part (never higher than the casings meeting it) up to the slab.
PARTS, BOLTS = L['conn_parts'], L['bolts']
def bolt_box(b):
    lo_, hi_ = min(b['c0'], b['c1']) - 0.11, max(b['c0'], b['c1']) + 0.13; r_ = 0.08
    if b['ax'] == 1: return (b['p'][0] - r_, b['p'][0] + r_, b['p'][1] - r_, b['p'][1] + r_, lo_, hi_)
    if b['ax'] == 0: return (lo_, hi_, b['p'][1] - r_, b['p'][1] + r_, b['p'][0] - r_, b['p'][0] + r_)
    return (b['p'][0] - r_, b['p'][0] + r_, lo_, hi_, b['p'][1] - r_, b['p'][1] + r_)
def rdist(a, b):                               # plan distance between two (x0, x1, z0, z1) rectangles (0 if they touch)
    dx = max(a[0] - b[1], b[0] - a[1], 0); dz = max(a[2] - b[3], b[2] - a[3], 0); return max(dx, dz)
WRAPS = []
PERBOX = {}                                    # the wall's columns: their beams' end connections on the inner face wrapped too
for w_ in WALLFP:
    if not w_[4].startswith('col:perimeter:'): continue
    cid = w_[4].split(':')[2]; b_ = PERBOX.get(cid, (1e9, -1e9, 1e9, -1e9))
    PERBOX[cid] = (min(b_[0], w_[0]), max(b_[1], w_[1]), min(b_[2], w_[2]), max(b_[3], w_[3]))
for cid, CB in sorted(COLBOX.items()) + sorted(PERBOX.items()):
    G = sorted({p_['g'] for p_ in PARTS if p_['hi'][1] > 246 and rdist(CB, (p_['lo'][0], p_['hi'][0], p_['lo'][2], p_['hi'][2])) <= IN / 16})
    if not G: continue
    # one wrap for each height the connections are at (5913 at +9'-2" under 501's core beams at +13'-2": two wraps, not one block)
    per = []
    for g in G:
        bx = [(p_['lo'][0], p_['hi'][0], p_['lo'][2], p_['hi'][2], p_['lo'][1], p_['hi'][1]) for p_ in PARTS if p_['g'] == g]
        bx += [bolt_box(b) for b in BOLTS if b['g'] == g]
        m = ms[int(g[1:-1])]
        per.append(dict(g=[g], bx=bx, lo=min(b[4] for b in bx) - COVER, hi=m['top'] + COVER, beams=[m['no']], ptop=max(b[5] for b in bx) + COVER))
    per.sort(key=lambda q: q['lo'])
    cl = []
    for q in per:
        if cl and q['lo'] < cl[-1]['hi'] - 1e-6:
            c = cl[-1]; c['g'] += q['g']; c['bx'] += q['bx']; c['hi'] = max(c['hi'], q['hi']); c['beams'] += q['beams']; c['ptop'] = max(c['ptop'], q['ptop'])
        else: cl.append(dict(q))
    for c in cl:
        bx = c['bx']
        WRAPS.append(dict(col=cid, x0=min([CB[0]] + [b[0] for b in bx]) - COVER, x1=max([CB[1]] + [b[1] for b in bx]) + COVER,
                          z0=min([CB[2]] + [b[2] for b in bx]) - COVER, z1=max([CB[3]] + [b[3] for b in bx]) + COVER,
                          low=c['lo'], top_est=c['hi'], ptop=c['ptop'], groups=c['g'], beams=sorted(set(c['beams'])), mi=sorted({int(g[1:-1]) for g in c['g']})))

# The openings' edges (RULES 118): each side from its dimension string on SCA-2 where the sheet gives one (read v2.4.4 at 3x off the
# registered scan; the scan's fit is a foot out locally, so the strings, not the drawn lines, place them), else 2" past the flange of
# the beam the side is drawn on; a column standing in a side moves that side to its wrap's face, so the edge runs straight (the user:
# "fully wrap columns to make smooth openings").  {side: (value, how)}; sides not given take the beam rule.
OPEN_EDGES = {
    'by 601 (X': dict(W=(s_(169, 4), '"169\'-4""'), N=(s_(141, 1), '"141\'-1"" (5837 on "141\'-11"")'), S=(s_(129, 6.5), '"129\'-6 1/2""')),
    'by 901 (X': dict(W=(s_(169, 4), '"169\'-4""'), E=(s_(155, 8), '"4"" off 5836 ("155\'-4"")')),
    'west strip by 501': dict(W=(s_(194, 2), '"6"" off the 14WF30 line ("194\'-8"")'), N=(s_(146, 0) + 5.5 * IN, '"5 1/2"" off 5913 ("146\'-0"")'),
                              S=(-20.0 - 8 * IN, '"8"" off 5914')),
    'west strip by 1000': dict(W=(s_(194, 2), '"6"" off the 14WF30 line ("194\'-8"")'), N=(20.0 + 8 * IN, '"8"" off 5914'),
                               S=(40.0 - 5.5 * IN, '"5 1/2"" off 5916 ("63\'-7"")')),
    'the stair by 704': dict(W=(s_(88, 1), '"88\'-1""'), E=(s_(78, 2), '"78\'-2""'), N=(s_(109, 8), '"109\'-8""'), S=(s_(92, 7.5), '"92\'-7 1/2""')),
    'by 803 (X': dict(W=(s_(116, 9), '"116\'-9""'), N=(s_(107, 0), '"107\'-0""'), E=(s_(107, 3), '"107\'-3"" (4" off 5874)')),
}
def side_beam(px_, pz_, side):
    """the beam a side of the opening round (px_, pz_) is drawn on: the nearest parallel member on that side whose span covers it"""
    best = None
    for m in ms:
        (ax_, az_), (bx_, bz_) = m['a'], m['b']
        vert = abs(ax_ - bx_) < 0.05
        if side in 'WE' and vert and min(az_, bz_) - 0.6 <= pz_ <= max(az_, bz_) + 0.6:
            d = (px_ - ax_) if side == 'W' else (ax_ - px_)
        elif side in 'NS' and not vert and abs(az_ - bz_) < 0.05 and min(ax_, bx_) - 0.6 <= px_ <= max(ax_, bx_) + 0.6:
            d = (pz_ - az_) if side == 'N' else (az_ - pz_)
        else: continue
        if 0 < d < 25 and (best is None or d < best[0]): best = (d, m)
    return best[1] if best else None
OPENR = []
for (ox, oz, why) in OPEN_AT:
    key_ = next((k for k in OPEN_EDGES if why.startswith(k)), None)
    E_ = OPEN_EDGES.get(key_, {})
    R_ = {}
    for side in 'WENS':
        if side in E_: R_[side] = (E_[side][0], 'string ' + E_[side][1]); continue
        m = side_beam(ox, oz, side)
        if m is None: R_[side] = (None, 'the bay\'s own edge'); continue
        h = SH[m['shape']]['bf'] / 2 * IN + COVER
        ln_ = m['a'][0] if side in 'WE' else m['a'][1]
        R_[side] = (ln_ + h if side in 'WN' else ln_ - h, f'2" past {m["no"]}\'s flange ({m["shape"]})')
    # a column's wrap standing into the opening at its level: that side on the wrap's face, straight
    sb = [side_beam(ox, oz, k) for k in 'WENS']; lvl_ = max([m['top'] for m in sb if m is not None] or [0])
    for W_ in WRAPS:
        if W_['top_est'] < lvl_ + COVER - IN: continue
        r = [R_[k][0] for k in 'WENS']
        x0r = r[0] if r[0] is not None else -1e9; x1r = r[1] if r[1] is not None else 1e9
        z0r = r[2] if r[2] is not None else -1e9; z1r = r[3] if r[3] is not None else 1e9
        if not (W_['x1'] > x0r + 1e-6 and W_['x0'] < x1r - 1e-6 and W_['z1'] > z0r + 1e-6 and W_['z0'] < z1r - 1e-6): continue
        if abs(ox - (W_['x0'] + W_['x1']) / 2) > 30 or abs(oz - (W_['z0'] + W_['z1']) / 2) > 30: continue
        pen = {'W': W_['x1'] - x0r, 'E': x1r - W_['x0'], 'N': W_['z1'] - z0r, 'S': z1r - W_['z0']}
        side = min(pen, key=pen.get)
        # along most of that side: the side moves to the wrap's face (straight); at a corner only: the wrap stands in the corner
        # (the opening notched round the wrapped column, the slab over the wrap)
        if side in 'WE': ln0, ln1, a, b = W_['z0'], W_['z1'], max(z0r, -200), min(z1r, 200)
        else: ln0, ln1, a, b = W_['x0'], W_['x1'], max(x0r, -200), min(x1r, 200)
        if (min(ln1, b) - max(ln0, a)) < 0.5 * (b - a): continue
        val = {'W': W_['x1'], 'E': W_['x0'], 'N': W_['z1'], 'S': W_['z0']}[side]
        R_[side] = (val, R_[side][1] + f'; on {W_["col"]}\'s wrap ({pen[side] * 12:.1f}" in)')
    OPENR.append(dict(at=(ox, oz), why=why, R=R_, lvl=lvl_))

# ---------------------------------------------------------------- the raster: 1" cells whose lines include every true face
# (columns' and sleeves' faces, each casing strip's sides and ends, the step walls' faces on every beam line, the wall's inner plates,
# the holes, the part slab): a piece's edge is then exactly the face it stops at, never a cell off it (the v2.2.13 slits and steps)
xs = [v for m in ms for v in (m['a'][0], m['b'][0])]; zs = [v for m in ms for v in (m['a'][1], m['b'][1])]
X0, Z0 = min(xs) - 3, min(zs) - 3
X1, Z1 = max(xs) + 3, max(zs) + 3
TX, TZ = [-FACE_IN, FACE_IN, 63.354], [-FACE_IN, FACE_IN, Z5355, -102.46]
for r_ in [r for v in COLFP.values() for r in v] + [w_[:4] for w_ in WALLFP if w_[4].startswith('col:')]: TX += [r_[0], r_[1]]; TZ += [r_[2], r_[3]]
for (x, z, _), d_ in zip(through, OD): TX += [x - d_ / 2, x + d_ / 2]; TZ += [z - d_ / 2, z + d_ / 2]
for k, m in enumerate(ms):
    w, _ = casing(m)
    (ax_, az_), (bx_, bz_) = m['a'], m['b']
    lay = [BAND[k][0] + o for o in CAV] + [BAND[k][1] - o for o in CAV]      # (the cavity walls' layers from either face)
    if abs(bx_ - ax_) > abs(bz_ - az_): TZ += [*BAND[k], *lay]; TX += list(SPAN[k])
    else: TX += [*BAND[k], *lay]; TZ += list(SPAN[k])
for x0_, z0_, x1_, z1_, _ in HOLES: TX += [x0_, x1_]; TZ += [z0_, z1_]
for W_ in WRAPS: TX += [W_['x0'], W_['x1']]; TZ += [W_['z0'], W_['z1']]
for o in OPENR:
    for k, (v, _) in o['R'].items():
        if v is not None: (TX if k in 'WE' else TZ).append(v)
for P_ in PARTS3: TX += [P_[0], P_[1]]; TZ += [P_[2], P_[3]]
for w_ in PARTWALLS: TX += [w_[0], w_[1]]; TZ += [w_[2], w_[3]]
TZ += [HH_Z0, HH_Z1, HH_Z2, -(REF - 19 * IN)]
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
# (the braces' plates and webs, 1 1/2" inside the columns' faces at some heights, are cast in: 8-AB4-8.4's note, EMBED in the checks)
for r_ in [r for v in COLFP.values() for r in v] + [w_[:4] for w_ in WALLFP if w_[4].startswith('col:')]:
    colm[max(iz(r_[2]), 0):max(iz(r_[3]), 0), max(ix(r_[0]), 0):max(ix(r_[1]), 0)] = True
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
stepOff = np.full(wall.shape, np.nan)                                       # and the distance in from the lower side's face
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
        cc = (CZ[a0:a1] if hz else CX[a0:a1])
        under = lambda L: max(tops) <= L - T_SLAB + 0.5 * IN + TOL
        carried = lambda L: any(abs(t - (L - OVER)) <= 1.0 * IN for t in tops)
        S = sorted(set(v for v in (A, B) if v != NONE))
        if len(S) == 1:
            if under(S[0]): lvmask[S[0]][cells] |= own
        elif len(S) == 2:
            lo, hi = S; sh = -1 if A == hi else 1       # the side hi is on
            lof = fz(a0) if hz else fx(a0)
            if sh < 0: lof = fz(a1) if hz else fx(a1)
            off = (cc - lof) * sh                        # each cell's distance in from the strip's face on the lower side
            if under(hi):
                cov = np.ones_like(own)   # (to the wall's face, which is the casing's on the lower side: v2.2.16)
                lvmask[hi][cells] |= own & cov
            if carried(lo): lvmask[lo][cells] |= own
            elif all(ms[i]['top'] - SH[ms[i]['shape']]['d'] * IN - COVER >= lo - 1e-6 or ms[i]['top'] + COVER <= lo - T_SLAB + 1e-6 for i in here):
                lvmask[lo][cells] |= own & (off <= WALL_T + 1e-6)
            if under(hi):
                wc = own & (off < WALL_T)            # flush with the casing's face on the lower side (v2.2.16, the user: "keeping it flush"), 12"
                step[cells] = np.where(wc, hi, step[cells]); stepLo[cells] = np.where(wc, lo, stepLo[cells])
                stepOff[cells] = np.where(wc, off, stepOff[cells])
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
# ---------------------------------------------------------------- the part plan's slab (SCA-2 "PART PLAN, slab El (+9'-0")")
# Over the +8'-10" part framing by 803 (5927, 5929, 5930, 5931), under the main slab: the user (v2.2.13 review) "the top of the concrete
# slab over that 8'-10 steel in the plenum is 9ft"; v2.4.4 (the user): 4 1/2" as H-H draws it, the steel's tops 2 1/2" up into it, and its
# two pieces on block walls (PARTS3 / PARTWALLS above)
PART['t'] = T_SLAB
pm = np.zeros_like(wall)
for P_ in PARTS3: pm[iz(P_[2]):iz(P_[3]), ix(P_[0]):ix(P_[1])] = True
pm &= ~colm & inside
for i, m in enumerate(ms):                          # any casing reaching below its top stands through it
    if m['no'] in NONCARRY - {5908}: continue
    w, bot = casing(m)
    if bot < PART['top']:
        hz, ln, a0, a1, s0, s1 = rect[i]
        if hz: pm[a0:a1, s0:s1] = False
        else: pm[s0:s1, a0:a1] = False

# ---------------------------------------------------------------- casings: each member's own strip, cut in pieces where what is over it changes
under_of = {t: lvmask[t] for t in levels}
done = []
cas_cells = []                                      # (member, j0, i0, own, ceil, bot): emitted once the openings are cut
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
CASOF = {}
for e in cas_cells: CASOF.setdefault(e[0], []).append(e)

# ---------------------------------------------------------------- the openings: cut to their edges (OPENR), the bay outside them cast
# as the casing on that side (to its own soffit and ceiling), so each opening is the rectangle its strings give
OPENM = np.zeros_like(wall)
openfill, openlog = [], []
for o in OPENR:
    (ox, oz), Rr = o['at'], o['R']
    k = int(lab[iz(oz), ix(ox)]); bay = bayk.get(k)
    if bay is None or not bay['opening']:
        print('opening not a bay:', o['why'][:50], file=sys.stderr); continue
    bx0, bz0, bx1, bz1 = bay['bbox']
    x0r = Rr['W'][0] if Rr['W'][0] is not None else bx0; x1r = Rr['E'][0] if Rr['E'][0] is not None else bx1
    z0r = Rr['N'][0] if Rr['N'][0] is not None else bz0; z1r = Rr['S'][0] if Rr['S'][0] is not None else bz1
    Rm = np.zeros_like(wall); Rm[iz(z0r):iz(z1r), ix(x0r):ix(x1r)] = True
    Rm &= inside
    OPENM |= Rm
    o['Rm'] = Rm
    for t in levels:
        if t >= o['lvl'] + OVER - 1.0 * IN: lvmask[t] &= ~Rm
    for n, (i, j0, i0_, own, ceil, bot) in enumerate(cas_cells):      # the casings at the opening's level (not those under it)
        if ms[i]['top'] < o['lvl'] - 1.0 * IN: continue
        sl = (slice(j0, j0 + own.shape[0]), slice(i0_, i0_ + own.shape[1]))
        own &= ~Rm[sl]
        cas_cells[n] = (i, j0, i0_, own, np.where(own, ceil, np.nan), bot)
    openlog.append(dict(why=o['why'], x0=round(x0r, 4), x1=round(x1r, 4), z0=round(z0r, 4), z1=round(z1r, 4),
                        sides={k_: v[1] for k_, v in Rr.items()}, built_before=[round(v, 3) for v in bay['bbox']]))
    bm = (lab == k) & ~Rm & ~colm & inside
    jj, ii = np.nonzero(bm)
    for side in 'WENS':
        if side == 'W': sel = CX[ii] < x0r
        elif side == 'E': sel = CX[ii] > x1r
        elif side == 'N': sel = (CZ[jj] < z0r) & (CX[ii] > x0r) & (CX[ii] < x1r)
        else: sel = (CZ[jj] > z1r) & (CX[ii] > x0r) & (CX[ii] < x1r)
        if not sel.any(): continue
        cm = np.zeros_like(wall); cm[jj[sel], ii[sel]] = True
        for f_ in FILL.values(): cm &= ~f_                 # (the slab's edge filled in front of a column there already)
        mb = side_beam(ox, oz, side)
        if mb is None: continue
        mi = ms.index(mb)
        ent = CASOF.get(mi)
        if not ent: continue
        near = ndimage.binary_dilation(cm, iterations=3)
        cvals = []
        for (_, j0, i0_, own, ceil, bot) in ent:
            sl = (slice(j0, j0 + own.shape[0]), slice(i0_, i0_ + own.shape[1]))
            v = ceil[near[sl] & own]
            cvals += v[~np.isnan(v)].tolist()
        if not cvals: cvals = [mb['top'] + COVER]
        c = max(set(cvals), key=cvals.count)
        openfill.append((cm, ent[0][5], c, mb))
pm &= ~OPENM
for t in list(FILL): FILL[t] &= ~OPENM
step[OPENM] = np.nan

slabs = []
for t in levels:
    for i0, j0, i1, j1 in rects(lvmask[t]):
        slabs.append(dict(x0=round(fx(i0), 4), z0=round(fz(j0), 4), x1=round(fx(i1), 4), z1=round(fz(j1), 4), top=t, t=T_SLAB))
for i0, j0, i1, j1 in rects(pm):
    slabs.append(dict(x0=round(fx(i0), 4), z0=round(fz(j0), 4), x1=round(fx(i1), 4), z1=round(fz(j1), 4), top=PART['top'], t=round(PART['t'], 4), part=True))
casings = []
for (i, j0, i0_, own, ceil, bot) in cas_cells:
    m = ms[i]
    for c in sorted(set(ceil[own].tolist())):
        for i0, jj0, i1, jj1 in rects(own & (ceil == c)):
            casings.append(dict(x0=round(fx(i0 + i0_), 4), z0=round(fz(jj0 + j0), 4), x1=round(fx(i1 + i0_), 4), z1=round(fz(jj1 + j0), 4), bot=round(bot, 4), top=c,
                                no=m['no'], shape=m['shape'], cov=round(cover_b(m), 4)))
for (cm, bot, c, mb) in openfill:
    for i0, j0, i1, j1 in rects(cm):
        casings.append(dict(x0=round(fx(i0), 4), z0=round(fz(j0), 4), x1=round(fx(i1), 4), z1=round(fz(j1), 4), bot=round(bot, 4), top=round(c, 4),
                            no=mb['no'], shape=mb['shape'], cov=round(cover_b(mb), 4), edge=True))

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
                                no=m['no'], shape=m['shape'], cov=round(cover_b(m), 4), fill=True))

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
    o = stepOff[j, i]; layer = next((n_ for a_, b_, n_ in LAYERS if a_ - 1e-6 <= o < b_ + 1e-6), 'cmu6')
    kk = (gaps, layer)
    if kk not in keys: keys.append(kk)
    key[j, i] = keys.index(kk)
for n, (gaps, layer) in enumerate(keys):
    for i0, j0, i1, j1 in rects(key == n):
        for b0, b1 in gaps:
            walls.append(dict(x0=round(fx(i0), 4), z0=round(fz(j0), 4), x1=round(fx(i1), 4), z1=round(fz(j1), 4), bot=b0, top=b1, layer=layer))

# ---------------------------------------------------------------- v2.4.4: what is added round what is already cast (each only where nothing is)
def _iv(B): return (B['top'] - B['t'], B['top']) if 't' in B else (B['bot'], B['top'])
def free_pieces(mask, b, t, boxes, extra=None):
    """the cells of mask between El b and t not already filled by any of boxes: rectangles [(x0, x1, z0, z1, bot, top)]"""
    js, is_ = np.nonzero(mask)
    if not len(js): return []
    j0, j1, i0, i1 = js.min(), js.max() + 1, is_.min(), is_.max() + 1
    sub = mask[j0:j1, i0:i1]
    X0w, X1w, Z0w, Z1w = fx(i0), fx(i1), fz(j0), fz(j1)
    lists = {}
    for B in boxes:
        bb, bt = _iv(B)
        if bt <= b + 1e-6 or bb >= t - 1e-6: continue
        if B['x1'] <= X0w + 1e-6 or B['x0'] >= X1w - 1e-6 or B['z1'] <= Z0w + 1e-6 or B['z0'] >= Z1w - 1e-6: continue
        a0, a1, c0, c1 = max(ix(B['x0']), i0), min(ix(B['x1']), i1), max(iz(B['z0']), j0), min(iz(B['z1']), j1)
        for j in range(c0, c1):
            for i in range(a0, a1):
                if sub[j - j0, i - i0]: lists.setdefault((j, i), []).append((bb, bt))
    key = np.full(sub.shape, -1, np.int32); keys = []
    for jj, ii in zip(*np.nonzero(sub)):
        gaps = [(b, t)]
        for p0, p1 in sorted(lists.get((jj + j0, ii + i0), [])):
            nxt = []
            for g0, g1 in gaps:
                if p1 <= g0 + 1e-6 or p0 >= g1 - 1e-6: nxt.append((g0, g1)); continue
                if p0 > g0 + 1e-6: nxt.append((g0, p0))
                if p1 < g1 - 1e-6: nxt.append((p1, g1))
            gaps = nxt
        g = tuple((round(a, 4), round(c, 4)) for a, c in gaps if c - a > IN / 16)
        if not g: continue
        if g not in keys: keys.append(g)
        key[jj, ii] = keys.index(g)
    out = []
    for n, g in enumerate(keys):
        for a0, c0, a1, c1 in rects(key == n):
            for g0, g1 in g: out.append((fx(a0 + i0), fx(a1 + i0), fz(c0 + j0), fz(c1 + j0), g0, g1))
    return out
def cellmask(x0, x1, z0, z1):
    M = np.zeros_like(wall); M[iz(z0):iz(z1), ix(x0):ix(x1)] = True; return M & ~colm & inside
boxes = []
def addbox(r, tag, mat, src):
    boxes.append(dict(x0=round(r[0], 4), x1=round(r[1], 4), z0=round(r[2], 4), z1=round(r[3], 4), bot=round(r[4], 4), top=round(r[5], 4), tag=tag, mat=mat, src=src))
def cast(): return slabs + casings + walls + boxes

# H-H: the part slab's thickened north edge (in front of 803 6" deep, then 1'-0" deep for 1'-0"; to the slab's underside)
p0 = PARTS3[0]
for (za, zb, dep, what) in ((HH_Z0, HH_Z1, 6 * IN, '6" deep in front of 803'), (HH_Z1, HH_Z2, 1.0, '1\'-0" deep')):
    for r in free_pieces(cellmask(p0[0], p0[1], za, zb) & pm, PART['top'] - dep, PART['top'] - T_SLAB, cast()):
        addbox(r, 'hh', 'concrete', f'8-AB4-8.2 section H-H: the part slab\'s edge on "97\'-1"" thickened, {what} (2 - #5 top, 3 - #5 bottom, #3 ties @ 8"), cut round 803 and the part framing')
# the part plan's block walls under its two other pieces: 12" cavity walls, El 242'-0" to the slab's underside
partwalls = []
for (x0, x1, z0, z1, face, what) in PARTWALLS:
    M = cellmask(x0, x1, z0, z1)
    jj, ii = np.nonzero(M)
    dist = {'x0': CX[ii] - x0, 'x1': x1 - CX[ii], 'z0': CZ[jj] - z0, 'z1': z1 - CZ[jj]}[face]   # from the inside face
    for a_, b_, layer in LAYERS:
        sel = (dist >= a_ - 1e-6) & (dist < b_ + 1e-6)
        LM = np.zeros_like(wall); LM[jj[sel], ii[sel]] = True
        for r in free_pieces(LM, PARTWALL_BOT, PART['top'] - T_SLAB, cast()):
            walls.append(dict(x0=round(r[0], 4), z0=round(r[2], 4), x1=round(r[1], 4), z1=round(r[3], 4), bot=r[4], top=r[5], layer=layer, part=what))

# the columns' wraps (8-AB3-2.4 detail Q): from 2" under the lowest connection part (and never above the casings' soffits meeting the
# column) up to the highest ceiling of those casings by the column; only where nothing is cast already
wraplog = []
for W_ in WRAPS:
    idx = W_['mi']
    bots = [casing(ms[k])[1] for k in idx]
    M = cellmask(W_['x0'], W_['x1'], W_['z0'], W_['z1'])
    near = ndimage.binary_dilation(M, iterations=2)
    tops = []
    for k in idx:
        for (_, j0, i0_, own, ceil, bot) in CASOF.get(k, []):
            sl = (slice(j0, j0 + own.shape[0]), slice(i0_, i0_ + own.shape[1]))
            v = ceil[near[sl] & own]; tops += v[~np.isnan(v)].tolist()
    if not tops: tops = [ms[k]['top'] + COVER for k in idx]
    wb = min([W_['low']] + bots); wt = max(tops) if tops else W_['top_est']
    # 2" over the highest part (a top angle standing over a casing that does not carry a slab), never over a slab above the column
    cap_ = [t for t in levels if (lvmask[t] & near).any() and t >= wt - 1e-6]
    wt = max(wt, W_['ptop'])
    if cap_: wt = min(wt, min(cap_))
    n0 = len(boxes)
    # in an opening's corner (at its level) the wrap rises to the slab's top, the slab cut out of the opening going on over it
    for o in OPENR:
        if 'Rm' not in o or W_['top_est'] < o['lvl'] + COVER - IN: continue
        Mi = M & o['Rm']
        if not Mi.any(): continue
        M = M & ~Mi
        for r in free_pieces(Mi, wb, o['lvl'] + OVER, cast()):
            addbox(r, 'wrap', 'concrete', f'8-AB3-2.4 detail Q: column {W_["col"]} wrapped in the opening\'s corner ("{o["why"][:40]}"), up to the slab\'s top')
    for r in free_pieces(M, wb, wt, cast()):
        addbox(r, 'wrap', 'concrete', f'8-AB3-2.4 detail Q ("conc. cover over steel members and conns 2" min."): column {W_["col"]} wrapped 2" round its section and its connections ({", ".join(str(b) for b in W_["beams"])}), El {wb:.3f} - {wt:.3f}')
    wraplog.append(dict(col=W_['col'], x0=round(W_['x0'], 4), x1=round(W_['x1'], 4), z0=round(W_['z0'], 4), z1=round(W_['z1'], 4), bot=round(wb, 4), top=round(wt, 4), pieces=len(boxes) - n0, beams=W_['beams']))

# the bands across the wall (8-AB4-8.3 M-M, 8.4 P-P / R-R), between the wall's columns (their plates' faces), cut round the braces
def colface(cid, k):
    v = [w_ for w_ in WALLFP if w_[4].startswith(f'col:perimeter:{cid}:')]
    return (min if k in (0, 2) else max)(w_[k] for w_ in v)
def wallband(x0, x1, z0, z1, b, t, what, q):
    """a band between two of the wall's columns, cut round each solid standing in it at its height (band_dump query q)"""
    FPq = [(d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2]) for d in BANDQ[q] if not d['tag'].endswith((':head', ':nut', ':end', ':shank'))]
    FPq = [f for f in FPq if f[1] > x0 + 1e-4 and f[0] < x1 - 1e-4 and f[3] > z0 + 1e-4 and f[2] < z1 - 1e-4]
    def lines(a, b, vals):                       # (faces within 1/32" of each other or of the band's own edges are one line)
        out = [a, b]
        for v in sorted(vals):
            if a < v < b and min(abs(v - u) for u in out) > IN / 32: out.append(v)
        return sorted(out)
    xs_ = lines(x0, x1, [v for f in FPq for v in f[:2]]); zs_ = lines(z0, z1, [v for f in FPq for v in f[2:]])
    K = np.zeros((len(zs_) - 1, len(xs_) - 1), bool)
    for c in range(len(zs_) - 1):
        for a in range(len(xs_) - 1):
            cx_, cz_ = (xs_[a] + xs_[a + 1]) / 2, (zs_[c] + zs_[c + 1]) / 2
            K[c, a] = not any(f[0] < cx_ < f[1] and f[2] < cz_ < f[3] for f in FPq)
    for a0, c0, a1, c1 in rects(K):
        addbox((xs_[a0], xs_[a1], zs_[c0], zs_[c1], b, t), 'band', 'slab', what + (f'; cut round {len(FPq)} solids in it' if FPq else ''))
OUTF = REF + 13.5 * IN                     # the columns' outer faces (1'-1 1/2" outside the reference line)
# M-M at 433: the +7'-6" slab on across wall 400 between 430 and 433 to 1'-3" past the reference line
wallband(-(REF + 15 * IN), fx(ix(-FACE_IN)), colface('433', 3), colface('430', 2), 249.5 - T_SLAB, 249.5,
         '8-AB4-8.3 section M-M (SCA-2 at 433): the +7\'-6" slab on across wall 400 between 430 and 433, to 1\'-3" past the column reference line (the plaza\'s El 253\'-0" beyond, "see subgrade dwgs": not the tower\'s)', 'mm')
# P-P at 157 (between 154 and 157, the NE stair's east bay open behind it): an 11" band, top El 253'-0" ("El 250'-0" or 253'-0", see
# plan": the NE stair's +11'-0"), across the wall to the columns' outer faces (beyond: "see below grade dwgs")
wallband(colface('154', 1), colface('157', 0), -OUTF, fz(iz(-FACE_IN)), 253.0 - 11 * IN, 253.0,
         '8-AB4-8.4 section P-P (SCA-2 at 157): an 11" band across wall 100 between 154 and 157, top El 253\'-0" (the NE stair\'s +11\'-0"), round the brace G126A ("replace any reinforcing bars interrupted by structural steel diagonals")', 'pp')
# R-R at 151 (between 148 and 151): the same band, on 1'-7" into the tower under the NE stair's slab, which goes on from it
wallband(colface('148', 1), colface('151', 0), -OUTF, fz(iz(-FACE_IN)), 253.0 - 11 * IN, 253.0,
         '8-AB4-8.4 section R-R (SCA-2 at 151): an 11" band across wall 100 between 148 and 151, top El 253\'-0" with the NE stair\'s slab', 'rr')
for r in free_pieces(cellmask(63.354, colface('151', 0), -FACE_IN, -(REF - 19 * IN)), 253.0 - 11 * IN, 253.0, cast()):
    addbox(r, 'band', 'concrete', '8-AB4-8.4 section R-R: the 11" band on 1\'-7" inside the reference line under the NE stair\'s 4 1/2" slab (from the slab\'s west edge, 5355\'s line)')

# K-K / L-L (8-AB4-8.3): the 10C15.3's casing outside walls 300 / 200 and across the SE corner, 7 1/2" from the columns' outer faces,
# 1'-2" deep, top El 253'-2"; to 2" past the channel's ends (on 359's and 201's centre lines); square across the corner's chamfer
CH = L['channel_runs']; KT, KB, KW = 253 + 2 * IN, 253 + 2 * IN - 14 * IN, 7.5 * IN
s300 = [r for r in CH if r['wall'] == 300]; s200 = [r for r in CH if r['wall'] == 200]; se = next(r for r in CH if r['wall'] == 'SE')
zf, xf = s300[0]['a'][1], s200[0]['a'][0]                  # the columns' outer faces (the channel's runs: its back line)
xa, xc = min(r['a'][0] for r in s300) - COVER, se['a'][0]; za, zc = min(r['a'][1] for r in s200) - COVER, se['b'][1]
polys = []
addbox((xa, xc, zf, zf + KW, KB, KT), 'chcasing', 'concrete', '8-AB4-8.3 sections K-K / L-L: the 10C15.3\'s casing outside wall 300, 7 1/2" x 1\'-2", top El 253\'-2" (the channel and its angles cast in; 19-A-926\'s 20Is bear on it)')
addbox((xf, xf + KW, za, zc, KB, KT), 'chcasing', 'concrete', '8-AB4-8.3 sections K-K / L-L: the 10C15.3\'s casing outside wall 200, 7 1/2" x 1\'-2", top El 253\'-2"')
d_ = KW * 2 ** 0.5; s0_ = se['a'][0] + se['a'][1]
xo = s0_ + d_ - (zf + KW)                                   # where the outer face of the chamfer meets the walls' outer lines
# the P02 angles (their legs on the columns' faces 2" over and under the casing, their long legs 1/2" past its face): the casing
# thickened round each pair, 2" over every part of it (8-AB3-2.4 detail Q's 2" over the connections)
def box_minus(a, b):
    if not all(a[2 * k] < b[2 * k + 1] - 1e-6 and b[2 * k] < a[2 * k + 1] - 1e-6 for k in range(3)): return [a]
    out, cur = [], list(a)
    for k in range(3):
        lo_, hi_ = cur[2 * k], cur[2 * k + 1]
        if b[2 * k] > lo_ + 1e-6: p_ = list(cur); p_[2 * k + 1] = b[2 * k]; out.append(tuple(p_)); cur[2 * k] = b[2 * k]
        if b[2 * k + 1] < hi_ - 1e-6: p_ = list(cur); p_[2 * k] = b[2 * k + 1]; out.append(tuple(p_)); cur[2 * k + 1] = b[2 * k + 1]
    return out
CAS = [(xa, xc, zf, zf + KW, KB, KT), (xf, xf + KW, za, zc, KB, KT)]     # (x0, x1, z0, z1, bot, top)
AG = defaultdict(lambda: [1e9, -1e9, 1e9, -1e9, 1e9, -1e9])
for d in BANDQ['chang']:
    f = AG[d['tag'].split(':')[4]]
    f[0] = min(f[0], d['lo'][0]); f[1] = max(f[1], d['hi'][0]); f[2] = min(f[2], d['lo'][2]); f[3] = max(f[3], d['hi'][2]); f[4] = min(f[4], d['lo'][1] + 302); f[5] = max(f[5], d['hi'][1] + 302)   # (band_dump's y: El - 302)
for cid, f in sorted(AG.items()):
    on300 = f[2] > 104.0
    if on300: cv = (max(f[0] - COVER, -200), min(f[1] + COVER, xc), zf, f[3] + COVER, f[4] - COVER, f[5] + COVER)
    else: cv = (xf, f[1] + COVER, f[2] - COVER, min(f[3] + COVER, zc), f[4] - COVER, f[5] + COVER)
    pieces = [cv]
    for c_ in CAS: pieces = [q for p_ in pieces for q in box_minus(p_, c_)]
    for q in pieces:
        if min(q[1] - q[0], q[3] - q[2], q[5] - q[4]) > IN / 32:
            addbox(q, 'chcasing', 'concrete', f'8-AB4-8.3 K-K / L-L and 8-AB3-2.4 detail Q: the channel\'s casing thickened round the P02 angles at {cid}, 2" over them')
polys.append(dict(pts=[[se['a'][0], se['a'][1]], [se['b'][0], se['b'][1]], [xf + KW, se['b'][1]], [xf + KW, xo], [xo, zf + KW], [se['a'][0], zf + KW]],
                  bot=round(KB, 4), top=round(KT, 4), tag='chcasing', src='8-AB4-8.3 sections K-K / L-L: the channel\'s casing across the SE corner\'s chamfer, square at both ends'))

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
    for b in slabs + casings + boxes:
        bot_, top_ = (b['top'] - b['t'], b['top']) if 't' in b else (b['bot'], b['top'])
        if b['x0'] <= x + r_ + 1e-3 and b['x1'] >= x - r_ - 1e-3 and b['z0'] <= z + r_ + 1e-3 and b['z1'] >= z - r_ - 1e-3: iv.append((bot_, top_))
    iv.sort(); merged = []
    for a_, b_ in iv:
        if merged and a_ <= merged[-1][1] + 1e-4: merged[-1][1] = max(merged[-1][1], b_)
        else: merged.append([a_, b_])
    collars.append(dict(x=x, z=z, what=what, od=round(d_, 5), heights=[[round(a_, 4), round(b_, 4)] for a_, b_ in merged]))

out = dict(level='B5', source='SCA-2 rev. 1 (Concrete plan sub-level #4, El 253\'), registered on 83 columns (rms 2.1 px = 2"); A-A-9 rev. 9 (the roofs over the plenums, the stairs); the B5 framing',
           raster_in=R * 12, slabs=slabs, casings=casings, walls=walls, boxes=boxes, polys=polys, openings=openlog, wraps=wraplog, stairs=STAIRS, steps=STEPS, bays=bays,
           through=[dict(x=x, z=z, what=w_, od=round(d_, 5)) for (x, z, w_), d_ in zip(through, OD)], collars=collars, holes=HOLES, part=PART)
json.dump(out, open(os.path.join(ROOT, 'data', 'tower_a', 'b5_concrete.json'), 'w'), indent=0)
print(len(bays), 'bays', sum(b['opening'] for b in bays), 'open / no slab', 'levels', levels, len(slabs), 'slab boxes', len(casings), 'casing boxes',
      len(walls), 'wall boxes', len(boxes), 'added boxes (H-H, wraps, bands, channel casing)', len(wraplog), 'wraps')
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
