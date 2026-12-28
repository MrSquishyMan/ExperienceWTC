"""v2.15.3: the masonry of B6 (El 242) and of B5's rooms and shafts in Tower A -> data/tower_a/b6_walls.json (src/building/b6_walls.ts builds it).  Written anew: v2.15.1's walls had
places scaled off the scan, figures misread by 1" - 4", a second base round four columns and block running through steel.
usage: python tools/plans/b6_walls.py <b6_solids.json from tools/plans/b6_dump.ts>

The rules (the user, 2026-12-24): nothing traced or scaled; every face from its dimension string; the columns' 3" block first, tight on the steel, the walls up to it; no block in steel.
E(ft, in), N(ft, in) are the sheets' strings, from the east and the south; which figure comes from where, and what is worn: docs/readings/b6_b5_architecture.md ("v2.15.3").
  double walls: 6" block on the plenum's side with 1" parging on it, 2" rigid insulation, 4" block (sections A/9 - C/9); single walls 6"; how block is cut: tools/plans/block_cut.py.
"""
import collections, json, os, re, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from block_cut import Body, corners, layer
ROOT = __file__.replace('\\', '/').rsplit('/tools/', 1)[0] + '/' if '/tools/' in __file__.replace('\\', '/') else './'
IN, C = 1 / 12, 103.583          # (the site's own middle, to the thousandth)
LT = 5 / 16 * IN                                    # a lintel's flat leg
def E(ft, i=0.): return round(C - ft - i / 12, 5)    # east string -> x
def N(ft, i=0.): return round(C - ft - i / 12, 5)    # north string -> z
def El(ft, i=0.): return 242 + ft + i / 12           # height over El 242
CONC = {'concrete', 'slab', 'slab_trowel', 'concrete_rough', 'cmu', 'rigid_insul', 'slurry'}
RVT = json.load(open(ROOT + 'data/tower_a/b6b5_rvt.json', encoding='utf-8'))

# ------------------------------------------------------------------------------------------------ what is built
B, pipes, shaft = [], {}, collections.defaultdict(list)
for q in json.load(open(sys.argv[1], encoding='utf-8')):
    t = q[6]
    if re.search(r':(anchor|collar)(:|$)', t) and not t.startswith('fdn:') or t.startswith('slurry'): continue
    if t.startswith('arch:stair') and q[7] in CONC: continue
    if t.startswith('arch:b5:guard'): continue          # (the rails end at the block: b5_rails.py)
    if t.startswith('str:b5:post:pipe'):             # (a pipe's 96 facets as the round they make)
        k = round((q[0] + q[3]) / 2), round((q[2] + q[5]) / 2)
        pipes.setdefault(k, []).append(q[:6]); continue
    B.append(Body(q[:3], q[3:6], t, q[7] not in CONC, q[8] or None, q[9] if len(q) > 9 else None))
    m = re.match(r'col:(?:core|interior|perimeter):(\w+)', t)
    if m and q[1] < 250 < q[4]: shaft[m[1]].append(q[:6])
ends = []
for v in pipes.values():                             # (posts nearer than a foot share a key's facets with none: they stand 10 ft apart)
    a = np.array(v); ends.append((*a[:, :3].min(0), *a[:, 3:].max(0)))
used = []
for i, p in enumerate(ends):                         # a post whose facets fell on both sides of a whole foot: put together again
    for u in used:
        if abs(u[0] - p[0]) < .5 and abs(u[2] - p[2]) < .5:
            for k in range(3): u[k] = min(u[k], p[k]); u[k + 3] = max(u[k + 3], p[k + 3])
            break
    else: used.append(list(p))
for p in used: B.append(Body(p[:3], p[3:], 'post', True))
# the channels bolted outside the south and the east columns (6-AB2-25: "10[15.3", their flat side to the tower, toes out to the plaza; 19-A-926: the 18[ over the 20I seats) stand in the outer wall's
# depth: nothing is laid into them (the user, v2.15.5: "i doubt they put brick in the channels of the steel on the outer face of the tower")
for b in [b for b in B if re.match(r'str:b5:(chan:(200|300|\w+):web|19a926:18c)$', b.tag)]:
    k = 2 if b.hi[0] - b.lo[0] > b.hi[2] - b.lo[2] else 0
    if b.planes is not None or b.hi[k] - b.lo[k] > .1: continue                    # (the web alone, square to the walls)
    hi = b.hi.copy(); hi[k] = C + 5.4; B.append(Body(b.lo, hi, 'channel', True))
print(len(B), 'bodies;', len(used), 'posts')
LO, HI = np.array([b.lo for b in B]), np.array([b.hi for b in B])
SH = {k: (min(q[0] for q in v), min(q[2] for q in v), max(q[3] for q in v), max(q[5] for q in v)) for k, v in shaft.items()}

boxes, prisms, polys, doors, srcs, done = [], [], [], [], [], []
def src(s):
    if s not in srcs: srcs.append(s)
    return srcs.index(s)

FILLED = 'the user, v2.15.4 ("meet the top of the concrete with the CMU and fill that one sliver with concrete"); A-A-9 A/9, B/9, C/9: the beam\'s and the slab\'s concrete out to the wall\'s face'
GROUT = 'the joint round the steel where it stands in or passes through the block, filled with grout, 1/8" behind the face (the user, v2.15.5); no sheet: ASSUMED'
def put(axis, n0, n1, u0, u1, y0, y1, kind, s, lid=False, extra=(), beside=True):
    """one layer, cut round all that is in its way"""
    if min(n1 - n0, u1 - u0, y1 - y0) < .02: return
    lo, hi = np.array((u0, y0, n0) if axis == 'x' else (n0, y0, u0)), np.array((u1, y1, n1) if axis == 'x' else (n1, y1, u1))
    near = [B[i] for i in np.where(((LO < hi + .05) & (HI > lo - .05)).all(1))[0]] + [b for b in list(done) + list(extra) if (b.lo < hi - 1e-5).all() and (b.hi > lo + 1e-5).all()]
    k = src(s)
    k0, kind0 = k, kind
    for a, b, q, what in layer(near, axis, n0, n1, u0, u1, y0, y1, lid, beside, kind == 'cmu'):
        kind, k = ('edge', src(FILLED)) if what == 'conc' else ('grout', src(GROUT)) if what else (kind0, k0)
        (ua, ya), (ub, yb), (_, yc), (_, yd) = q
        if abs(ya - yb) < 1e-4 and abs(yc - yd) < 1e-4:
            v = [ua, ya, a, ub, yc, b] if axis == 'x' else [a, ya, ua, b, yc, ub]
            boxes.append([round(float(t), 5) for t in v] + [kind, k]); done.append(Body(v[:3], v[3:], 'here', False))
        else:
            p = [q[i] for i in range(4) if abs(q[i][0] - q[(i + 1) % 4][0]) + abs(q[i][1] - q[(i + 1) % 4][1]) > 1e-4]
            if len(p) < 3: continue
            prisms.append({'axis': axis, 'n': [round(a, 5), round(b, 5)], 'pts': [[round(float(t), 5) for t in c] for c in p], 'kind': kind, 'src': k}); done.append(prism(axis, a, b, p))

def prism(axis, a, b, p):
    P = np.array(p); k, u = (2, 0) if axis == 'x' else (0, 2)
    lo, hi = np.zeros(3), np.zeros(3); lo[u], lo[1] = P.min(0); hi[u], hi[1] = P.max(0); lo[k], hi[k] = a, b
    o = Body(lo, hi, 'here', False); e = np.zeros(3); e[k] = 1; n, d = [e, -e], [b, -a]
    for i in range(len(P)):
        s, t = P[i], P[(i + 1) % len(P)]; v = np.zeros(3); v[u], v[1] = t[1] - s[1], s[0] - t[0]; v /= np.linalg.norm(v); w = np.zeros(3); w[u], w[1] = s; n.append(v); d.append(v @ w)
    o.planes = (np.array(n), np.array(d)); return o

# ------------------------------------------------------------------------------------------------ 1. the columns' 3" block, tight on the steel (A/8 - C/8; the strings over it on A-A-8)
TOP5 = 262.75                                         # the underside of B4's 15" slab
OUT, OUTF = -N(208, 5), -N(208, 11)                   # the outer wall's faces (A-A-8, A-A-9: 6" block, N 208'-5" / 208'-11")
IF = -N(205, 8)                                       # the perimeter block's inside face: 1 1/2" clear of the steel for the bracing's plates, 3" block (the user's draft A-A-8)
JF = -N(205, 7)                                       # at Stair J-4 (A-A-18: 1'-4" and 3" off the columns' line)
CAS = El(3, 2)                                        # the concrete bases of 501, 508, 1001, 1008: El (+3'-2") (8-AB4-2.2, built with the foundations; the block stands on them)
T3, wraps = 3 * IN, {}
def col(c, sides=None, y0=242., y1=TOP5, **at):
    """sides: which of W, E, N, S; at: a face where a wall's string puts it, not 3" off the steel"""
    a, b, p, q = SH[c]; sides = sides or 'WENS'
    f = {'W': a - T3, 'E': p + T3, 'N': b - T3, 'S': q + T3}; f.update(at); s = f'A-A-8 / A-A-9 / A-A-11, details A/8 - C/8: column {c}: 3" block round it, tight on the steel'
    x0, x1 = f['W'] if 'W' in sides else a, f['E'] if 'E' in sides else p
    if 'N' in sides: put('x', f['N'], b, x0, x1, y0, y1, 'cmu', s)
    if 'S' in sides: put('x', q, f['S'], x0, x1, y0, y1, 'cmu', s)
    if 'W' in sides: put('z', f['W'], a, b, q, y0, y1, 'cmu', s)
    if 'E' in sides: put('z', p, f['E'], b, q, y0, y1, 'cmu', s)
    wraps.setdefault(c, []).append(Body((x0, y0, f['N'] if 'N' in sides else b), (x1, y1, f['S'] if 'S' in sides else q), 'column', False))
AT = {'803': dict(E=E(116, 9)), '804': dict(W=E(100, 2)), '706': {}, '703': {}}
for c in sorted(SH):
    if len(c) == 3 and c[0] in '1234' or c not in {k['id'] for k in RVT['core_columns'] + RVT['intermediate_columns']}: continue
    if c in ('1100', '509'): y = 250.5 if c == '1100' else 252.5; col(c, 'ENS', 242, y); col(c, 'WENS', y)            # (their west side is on the plenum's wall; over its roof they stand free: A-A-9)
    elif c == '500': col(c, 'WENS', 242, El(8, 10)); col(c, 'ENS', El(8, 10))          # (over the roof the A.C. shaft's west wall stands on that side)
    elif c == '1000': col(c, 'WENS', 242, El(7, 10)); col(c, 'ENS', El(7, 10))
    elif c == '704':                                   # (at B6 it stands open between the core's north wall and the shaft's; its flanges' tips stand bare in the shaft, its block only north of the shaft's wall: A-A-11)
        a, b, p, q = SH[c]; s7 = 'A-A-11, sub-level 4: column 704: 3" block on its north and west sides, outside the shaft'
        # (v2.15.25, the user: "random slit on a wall at fe50 on col. 704": on to the shaft's east wall, 11/16" past the steel)
        put('x', b - T3, b, a - T3, E(107, 3), El(13, 6), TOP5, 'cmu', s7); put('z', a - T3, a, b, N(107, 6), El(13, 6), TOP5, 'cmu', s7)
        wraps[c] = [Body((a - T3, El(13, 6), b - T3), (p, TOP5, N(107, 6)), 'column', False)]
    else: col(c, y0=CAS if c in ('501', '508', '1001', '1008') else 242., **AT.get(c, {}))
# the wall columns: three sides, closed by the outer wall behind; along the plenum the inside block wall closes them (A-A-8)
PW = (N(184, 2), N(62, 9))                            # the plenum's inside west wall, from the pocket's wall to the south wall
for c in sorted(SH):
    if not (len(c) == 3 and c[0] in '1234'): continue
    a, b, p, q = SH[c]; w = c[0]; ax = 'x' if w in '13' else 'z'; sg = -1 if w in '14' else 1; u0, u1 = (a, p) if ax == 'x' else (b, q); s = f'A-A-8, A-A-9: column {c}: 3" block round it, to the outer wall'
    f = JF if c in ('151', '154', '157') else IF; hid = w == '4' and u0 > PW[0] and u1 < PW[1]
    def band(n0, n1, v0, v1, y0, y1): put(ax, *sorted((sg * n0, sg * n1)), v0, v1, y0, y1, 'cmu', s)
    def side(v0, v1, y0, y1, f=f): put('z' if ax == 'x' else 'x', v0, v1, *sorted((sg * f, sg * OUT)), y0, y1, 'cmu', s)
    spans = [(242., TOP5, f, True)]
    if hid: h = El(8, 3) if u1 < -49.5 else El(7, 3); spans = [(242., h, -E(205, 11), False), (h, TOP5, f, True)]          # (the roof over it at El (+8'-6") north of N 153'-1", else (+7'-6"))
    for y0, y1, g, front in spans:
        side(u0 - T3, u0, y0, y1, g); side(u1, u1 + T3, y0, y1, g)
        if front: band(g, g + T3, u0, u1, y0, y1)
        lo, hi = sorted((sg * g, sg * OUT)); v = (u0 - T3, lo, u1 + T3, hi) if ax == 'x' else (lo, u0 - T3, hi, u1 + T3)
        wraps.setdefault(c, []).append(Body((v[0], y0, v[1]), (v[2], y1, v[3]), 'column', False))
INSIDE = [b for v in wraps.values() for b in v]       # the walls end at the columns' block
def U(c, side): b = wraps[c][0]; return float({'W': b.lo[0], 'E': b.hi[0], 'N': b.lo[2], 'S': b.hi[2]}[side])
print(len(wraps), 'columns in block')

# ------------------------------------------------------------------------------------------------ the walls
def lintel(axis, a, b, u0, u1, y, s, extra=()):
    """(v2.15.26) the flat leg, laid whole between what stands in its way (the columns' block, the roofs' concrete): too thin for the cutter, which had dropped them all"""
    k = 2 if axis == 'x' else 0; w = 2 - k; near = [q for q in INSIDE + globals().get('EDGE', []) + [B[i] for i in np.where((LO[:, 1] < y + .2) & (HI[:, 1] > y))[0]] if q.lo[1] < y + LT and q.hi[1] > y and q.lo[k] < b and q.hi[k] > a and q.lo[w] < u1 and q.hi[w] > u0]
    X = [(u0, u1)]
    for q in near: X = [t for p0, p1 in X for t in ((p0, min(p1, float(q.lo[w]))), (max(p0, float(q.hi[w])), p1)) if t[1] - t[0] > 1.2]      # (where a floor's concrete is the head there is none, nor a stub beside it)
    for p0, p1 in X:
        v = [p0, y, a, p1, y + LT, b] if axis == 'x' else [a, y, p0, b, y + LT, p1]; boxes.append([round(float(t), 5) for t in v] + ['lintel', src(s)]); done.append(Body(v[:3], v[3:], 'here', False))

def W(name, axis, n0, n1, u0, u1, bot, top, plenum=0, e0=None, e1=None, holes=(), lid=False, s='', parge=True):
    """a wall along `axis` from u0 to u1, its faces n0, n1; plenum -1 / +1: the side the plenum is on (0: a single wall); e0, e1: how it ends at a corner: 'p' the corner stands out into the
    plenum, 'm' away from it (each layer runs on to the same layer of the wall it meets), None square.  holes: (u0, u1, bottom, top, 1 = on a lintel)"""
    n0, n1 = sorted((n0, n1)); u0, u1 = sorted((u0, u1))
    if plenum == 0: L = [('cmu', n0, n1, 0, 0, f'{round((n1 - n0) * 12)}" block')]
    else:
        assert abs(n1 - n0 - 1) < 1e-4, name; L = []
        for k, a, b, w in (('parge', -IN, 0., '1" cement parging'), ('cmu', 0., .5, '6" block'), ('insul', .5, 8 * IN, '2" rigid insulation'), ('cmu', 8 * IN, 1., '4" block')):
            if k == 'parge' and not parge: continue
            lo, hi = (n0 + a, n0 + b) if plenum < 0 else (n1 - b, n1 - a); L.append((k, lo, hi, a, 1 - b, w))
    for k, a, b, dp, dm, w in L:
        d = {'p': dp, 'm': dm, None: 0}; ua, ub = u0 + d[e0], u1 - d[e1]; cut = [Body((h[0], h[2], a) if axis == 'x' else (a, h[2], h[0]), (h[1], h[3] + (LT if len(h) > 4 else 0), b) if axis == 'x' else (b, h[3] + (LT if len(h) > 4 else 0), h[1]), 'hole', False) for h in holes]
        put(axis, a, b, ua, ub, bot, top, k, f'{name}: {w}. {s}', lid, INSIDE + cut)
    for h in holes:       # the loose lintels (A-A-6: angles 5 x 3 1/2 x 5/16, one under each wythe): the flat leg, all that shows, in the head of the opening
        if len(h) < 5: continue
        for k, a, b, *_ in L:
            if k == 'cmu': lintel(axis, a + .02, b - .02, h[0], h[1], h[3], f'{name}: lintel over the opening, L 5 x 3 1/2 x 5/16 under each wythe (A-A-6, loose lintel schedule; note 3 on A-A-8: "provide loose lintels as required over all fan, pipe and duct openings in masonry partitions")', extra=INSIDE)
def op(a, b, sill, high): a, b = sorted((a, b)); return (a, b, 242 + sill, 242 + sill + high, 1)
def mo(m, w): return (m - w / 2 - .5 * IN, m + w / 2 + .5 * IN)
def dr(m, w, h, base=242.): a, b = mo(m, w); return (a, b, base, base + h + .5 * IN, 1)

# ---------------------------------------------------------------- 1b. the roofs' concrete out to the walls' faces (v2.15.4, the user: "expand the concrete slabs to the edges of those walls so they are covered")
# A-A-9 sections A/9, B/9, C/9: over each 1'-0" wall the edge beam's casing is as wide as the wall and flush with both its faces, the slab runs over it to the outer face, the block goes up to it;
# the wall over a roof stands on the slab.  The casings were built round the beams alone, the slabs to the beams' lines: here the rest, up to the walls' faces.
CASED = [b for b in B if b.tag.startswith(('arch:b5:slab', 'arch:b5:casing', 'arch:b5:hh', 'arch:b5:band'))]
CAST = re.compile(r'^(str:b5:|col:|brace:|arch:b5:(guard|stair|ladder|rail))')      # (what is cast in: the framing; the rails and stairs stand on it)
SOLID = [b for b in B if not CAST.match(b.tag)]
def cast(lo, hi, s):
    """a box of concrete less what stands in it"""
    lo, hi = np.array(lo, float), np.array(hi, float); obs = [b for b in SOLID + INSIDE + EDGE if (b.lo < hi - 2e-3).all() and (b.hi > lo + 2e-3).all()]; ax = []
    for k in range(3):
        v = sorted({float(lo[k]), float(hi[k])} | {float(q) for b in obs for q in (b.lo[k], b.hi[k]) if lo[k] < q < hi[k]}); c = [v[0]]
        for q in v[1:]:
            if q - c[-1] > 2.5e-3: c.append(q)
        c[-1] = float(hi[k]); ax.append(np.array(c))
    m = [(a[:-1] + a[1:]) / 2 for a in ax]; free = np.ones([len(q) for q in m], bool)
    for b in obs: free[np.ix_(*[(m[k] > b.lo[k]) & (m[k] < b.hi[k]) for k in range(3)])] = False
    k = src(s); n = free.shape
    for i, j, l in np.argwhere(free):
        if not free[i, j, l]: continue
        i1 = i + 1
        while i1 < n[0] and free[i1, j, l]: i1 += 1
        l1 = l + 1
        while l1 < n[2] and free[i:i1, j, l1].all(): l1 += 1
        j1 = j + 1
        while j1 < n[1] and free[i:i1, j1, l:l1].all(): j1 += 1
        free[i:i1, j:j1, l:l1] = False; v = [ax[0][i], ax[1][j], ax[2][l], ax[0][i1], ax[1][j1], ax[2][l1]]
        if min(v[3] - v[0], v[4] - v[1], v[5] - v[2]) < .004: continue
        boxes.append([round(float(q), 5) for q in v] + ['edge', k]); e = Body(v[:3], v[3:], 'edge', False); EDGE.append(e); done.append(e)
EDGE = []
def over(axis, n0, n1, u0, u1, roof, what='', slab=True):
    """the concrete over a wall: the casings along it across its whole width, the slab over it"""
    n0, n1 = sorted((n0, n1)); u0, u1 = sorted((u0, u1)); k, u = (2, 0) if axis == 'x' else (0, 2)
    at = lambda ua, ub, y0, y1: ((ua, y0, n0), (ub, y1, n1)) if axis == 'x' else ((n0, y0, ua), (n1, y1, ub))
    s = f'A-A-9 sections A/9, B/9, C/9: the roof\'s concrete out to the faces of the wall under it, the edge beam\'s casing as wide as the wall{what}'
    for b in CASED:
        if b.hi[1] > roof + .4 or b.hi[1] < roof - .5 or b.lo[k] > n1 - .02 or b.hi[k] < n0 + .02 or b.hi[k] - b.lo[k] > 2 or b.hi[u] < u0 + .01 or b.lo[u] > u1 - .01 or 'slab' in b.tag: continue
        cast(*at(max(u0, b.lo[u]), min(u1, b.hi[u]), b.lo[1], b.hi[1]), s)
    if slab: cast(*at(u0, u1, roof - 4.5 * IN, roof), s)
# the floor runs on through a door in the tower's outer wall (A-A-18, El 253: "warp fin. fl. up to El. 253'-0 1/2\""): concrete in the doorway, no block under the door
_a, _b = mo(66.42, 3); cast((_a, 253 - 4.5 * IN, -105.3337), (_b, 253, -104.7), 'A-A-18, plan at El 253: the floor on through the door by 151 ("warp fin. fl. up to El. 253\'-0 1/2\"")')
n5, n6, s5, s6, d5, d6 = N(146, 6.5), N(145, 6.5), N(61, 7.5), N(60, 7.5), N(63, 9), N(62, 9)      # (the west end of the 1000 row)
t5, t6 = N(64, 7), N(63, 7)                           # the bay by 1009 (v2.15.6: 11'-1" clear from N 75'-8", not 11'-11": A-A-8; 13'-1" over all on A-A-9; the pad south of it begins on N 63'-7")
w0, w1, m0, m1, a0, a1 = E(195, 3), E(194, 3), E(37, 8), E(36, 8), E(64, 7), E(63, 7); e9, e10 = SH['509'][0], E(22, 8.75); wg = E(64, 1)
for a in (('x', N(199), N(198), E(201, 5), w1, 250.5), ('z', E(201, 5), E(200, 5), N(199), N(184, 2), 250.5), ('x', N(185, 2), N(184, 2), -OUT, E(200, 5), 250.5),
          ('z', w0, w1, N(199), -49.5, 250.5), ('z', w0, w1, -49.5, N(124, 1), 249.5), ('z', w0, w1, N(124, 1), N(83, 1), 249.5), ('z', w0, w1, N(83, 1), d6, 249.5),
          ('x', n5, n6, U('501', 'E'), wg, 255.5), ('x', n5, n6, wg, U('508', 'W'), 254.5), ('x', n5, n6, U('508', 'E'), e9, 252.5), ('z', e9 - 1, e9, n5, N(130, 6), 252.5),
          ('x', N(131, 6), N(130, 6), m0, e9, 252.5), ('z', m0, m1, N(131, 6), N(120, 2), 254.5), ('x', N(121, 2), N(120, 2), a0, m1, 254.5), ('z', a0, a1, N(121, 2), N(85, 6), 255.5),
          ('x', N(86, 6), N(85, 6), a0, m1, 254.5), ('z', m0, m1, N(86, 6), N(75, 8), 254.5), ('x', N(76, 8), N(75, 8), m0, e10, 250.5), ('z', e10 - 1, e10, N(76, 8), t6, 250.5),
          ('x', t5, t6, U('1008', 'E'), e10, 250.5), ('x', d5, d6, -OUT, w1, 249.5), ('x', s5, s6, U('1001', 'E'), wg, 255.5), ('x', s5, s6, wg, U('1008', 'W'), 254.5),
          ('z', m0, m1, n5, N(131, 6), 252.5), ('z', m0, m1, n5, N(131, 6), 254.5), ('z', m0, m1, N(76, 8), s6, 250.5), ('z', m0, m1, N(76, 8), s6, 254.5), ('z', w0, w1, N(124, 1), N(83, 1), 255.5)): over(*a)
for a in (('x', n5, n6, w0, U('501', 'W'), 251.3333), ('x', d5, d6, w0, U('1001', 'W'), 251.3333)): over(*a, slab=False)
for sg in (-1, 1):                                     # under the A.C. shafts' walls
    i0, i1 = (N(124, 1), N(123, 1)) if sg < 0 else (N(84, 1), N(83, 1)); b0, b1 = (U('501', 'S'), U('501', 'S') + 1) if sg < 0 else (U('1001', 'N') - 1, U('1001', 'N'))
    for a in (('x', i0, i1, w0, E(154, 8), 255.5), ('z', E(155, 8), E(154, 8), min(b0, i0), max(b1, i1), 255.5), ('x', b0, b1, U('501' if sg < 0 else '1001', 'W'), E(154, 8), 255.5)): over(*a, ' (the A.C. shaft)')
q0, q1 = N(92, 9.5), N(91, 9.5)
for a in (('x', N(109, 2), N(108, 2), E(116, 9), U('706', 'W')), ('x', N(110, 8), N(109, 8), E(90, 1), E(77, 2)), ('z', E(78, 2), E(77, 2), N(110, 8), q1), ('x', q0, q1, E(107, 9), E(77, 2)), ('z', E(88, 7), E(88, 1), N(109, 8), q0),
          ('z', E(117, 9), E(116, 9), N(109, 2), N(96, 1)), ('x', N(107, 6), N(107), E(116, 9), SH['704'][0]), ('z', E(107, 3), E(106, 9), N(108, 2), N(96, 1)), ('x', N(97, 1), N(96, 1), E(117, 9), E(106, 9)), ('z', E(107, 9), E(106, 9), N(97, 1), q1)):
    over(*a, 255.5, ' (the core; A-A-11 sections A/11, B/11)')
for a in (('z', E(83, 1), E(82, 1), q0, s6), ('z', E(90, 1), E(89, 1), N(86, 3.5), s6), ('x', N(86, 3.5), N(85, 3.5), E(118, 5.5), E(89, 1)), ('z', E(118, 5.5), E(117, 5.5), N(96, 7), N(85, 3.5)),
          ('x', N(97, 1), N(96, 1), E(117, 9), E(106, 9)), ('z', E(107, 9), E(106, 9), N(97, 1), q1), ('x', q0, q1, E(106, 9), E(83, 1))): over(*a, 251., ' (the corridor\'s slab, El (+9\'-0"))')
SR = 'A-A-9: "roof over plenum, top of slab El (+8\'-6")": over the whole of the northwest pocket, to its walls'
cast((E(201, 5), 250.125, N(199)), (w1, 250.5, N(184, 2)), SR)
SG4 = 'A-A-9: the west strip\'s roof on to the tower\'s outer wall (E 208\'-5"), round the columns\' block and the bracing (the user, v2.15.4); 4 1/2" as the roof'
cast((-OUT, 250.125, N(185, 2)), (-102.4, 250.5, -49.5), SG4); cast((-OUT, 249.125, -49.5), (-102.4, 249.5, d6), SG4)
# the ends of the encased beams in one plane: what stood back is brought out to what stands out (the user, v2.15.5: "if some sticks out a little further, then bring the rest out with it")
FL = 'the user, v2.15.5: the concrete at the encased beam\'s end in one plane'
for sg in (-1, 1): cast(*zip(*[sorted(t) for t in ((-91.75, -91.58), (253.5, 255.5), (sg * 19.5, sg * 20.6667))]), FL)
cast((63.1875, 252.0833, -102.4583), (63.3542, 253., -102.), FL + '; the slit between the slab under Stair J-4 and the band north of it closed')
print(len(EDGE), 'pieces of concrete out to the walls')

# ---------------------------------------------------------------- 2. the plenum's walls, 1'-0" (A-A-8 rev 6)
P8 = 'A-A-8 rev 6: 1\'-0" double wall of the A.C. transfer plenum'
NW0, NW1 = N(146, 6.5), N(145, 6.5)                   # the 500 row: its columns' faces N 146'-3 1/2", 3" block over them
SW0, SW1 = N(61, 7.5), N(60, 7.5)                     # the 1000 row: 83'-11" clear between the two (A-A-8)
W('North end of the plenum', 'x', N(199), N(198), E(201, 5), E(194, 3), 242, El(8, 1.5), 1, 'm', 'm', s=P8 + ' (N 199\'-0" / 198\'-0")', lid=True)
W('Northwest pocket, west wall', 'z', E(201, 5), E(200, 5), N(199), N(184, 2), 242, El(8, 1.5), 1, 'm', 'p', s=P8 + ' (E 201\'-5" / 200\'-5")', lid=True)
W('Northwest pocket, south wall', 'x', N(185, 2), N(184, 2), -OUT, E(200, 5), 242, El(8, 1.5), 1, None, 'p', s=P8 + ' (N 185\'-2" / 184\'-2")', lid=True)
W('West wall of the machine room', 'z', E(195, 3), E(194, 3), N(199), NW1, 242, El(8, 10), -1, 'm', 'p', s=P8 + ' (E 195\'-3" / 194\'-3")', lid=True,
  holes=[op(N(197, 10), N(184, 10), 10 * IN, 6.5), op(N(172, 10), N(166, 10), 2 + 2 * IN, 4), op(N(158, 10), N(152, 10), 1 + 10 * IN, 5.5)])
D8 = 8 * IN                                           # the curb under the plenum's doors
C13 = 249.6567                                        # the underside of 5913's casing (SCA-2): the head of the door west of 501 stands right under it, its 1/2" within the 8" + 7'-0"
D8N = C13 - .5 * IN - 7 - 242
N5 = P8 + ' (N 146\'-6 1/2" / 145\'-6 1/2")'
DW, DS = -69.42, 42.3                                 # (the plenum's two doors: no string; read as drawn)
W('North wall of the plenum, its west end', 'x', NW0, NW1, E(195, 3), E(194, 3), 242, El(7, 1.5), 1, 'p', None, s=N5, lid=True)
W('North wall of the plenum, its west end over the roof', 'x', NW0, NW1, E(195, 3), E(194, 3), 249.5, El(9, 4), 1, 'm', None, s=N5)      # (over the west strip's roof the corner is the A.C. shaft's)
W('North wall of the plenum, west of 501', 'x', NW0, NW1, E(194, 3), U('501', 'W'), 242, El(9, 4), 1, s=N5, holes=[(*mo(DW, 3), 242., C13, 1)])
W('North wall of the plenum, 501 to 506', 'x', NW0, NW1, U('501', 'E'), E(64, 1), 242, El(13, 1.5), 1, s=N5, lid=True,
  holes=[op(E(160, 7), E(153, 7), 2.5, 6.5), op(E(144, 6), E(132, 6), 2.5, 7), op(E(121, 5), E(115, 5), 2.5, 4), op(E(96, 6), E(84, 6), 1.5, 8), op(E(74, 2), E(69, 2), 2.5, 4.5)])
W('North wall of the plenum, 507 to 508', 'x', NW0, NW1, E(64, 1), U('508', 'W'), 242, El(12, 1.5), 1, s=N5, lid=True, holes=[op(E(55, 4), E(40, 4), 2 + 2 * IN, 8.5)])
E9 = SH['509'][0]                                       # the bay's east wall: against 509's steel
W('North wall of the plenum, 508 to 509', 'x', NW0, NW1, U('508', 'E'), E9, 242, El(10, 1.5), 1, None, 'm', s=N5, lid=True, holes=[op(E(31, 8), E(16, 8), 1.5, 7.5)])
W('East step of the plenum by 509', 'z', E9 - 1, E9, NW0, N(130, 6), 242, El(10, 1.5), -1, 'm', 'm', s=P8 + ' (its east face on 509\'s steel, E 14\'-2 1/4")', lid=True)
W('South wall of the plenum\'s bay by 608', 'x', N(131, 6), N(130, 6), E(37, 8), E9, 242, El(10, 1.5), -1, None, 'm', s=P8 + ' (N 131\'-6" / 130\'-6": 14\'-0 1/2" clear)', lid=True, holes=[op(E(31, 10), E(22, 10), 3, 5)])
W('Plenum wall, 608 to the alcove', 'z', E(37, 8), E(36, 8), N(131, 6), N(120, 2), 242, El(12, 1.5), -1, None, 'm', s=P8 + ' (E 37\'-8" / 36\'-8")', lid=True)
W('North wall of the alcove', 'x', N(121, 2), N(120, 2), E(64, 7), E(36, 8), 242, El(12, 1.5), -1, 'p', 'm', s=P8 + ' (N 121\'-2" / 120\'-2")', lid=True)
W('West wall of the alcove', 'z', E(64, 7), E(63, 7), N(121, 2), N(85, 6), 242, El(13, 1.5), -1, 'p', 'p', s=P8 + ' (E 64\'-7" / 63\'-7")', lid=True)
W('South wall of the alcove', 'x', N(86, 6), N(85, 6), E(64, 7), E(36, 8), 242, El(12, 1.5), 1, 'p', 'm', s=P8 + ' (N 86\'-6" / 85\'-6": 23\'-10 1/2" to the south wall)', lid=True, holes=[op(E(58, 3), E(43, 3), 2.5, 7.5)])
W('Plenum wall, the alcove to 908', 'z', E(37, 8), E(36, 8), N(86, 6), N(75, 8), 242, El(12, 1.5), -1, 'm', None, s=P8 + ' (E 37\'-8" / 36\'-8")', lid=True)
E10 = E(22, 8.75)                                     # the bay by 1009: its east face over 1009's block
W('North wall of the plenum\'s bay by 908', 'x', N(76, 8), N(75, 8), E(37, 8), E10, 242, El(8, 1.5), 1, None, 'm', s=P8 + ' (N 76\'-8" / 75\'-8"); A-A-8\'s opening left out, its fan was never put there (M-A-4 cancels the unit; the user, v2.15.5)', lid=True)
W('East wall of the bay by 1009', 'z', E10 - 1, E10, N(76, 8), t6, 242, El(8, 1.5), -1, 'm', 'm', s=P8 + ' (E 23\'-8 3/4" / 22\'-8 3/4")', lid=True)
W('South wall of the bay by 1009', 'x', t5, t6, U('1008', 'E'), E10, 242, El(8, 1.5), -1, None, 'm', s=P8 + ' (N 64\'-7" / 63\'-7": 11\'-1" clear)', lid=True, holes=[op(E(32, 5), E(25, 5), 1.5, 6)])
W('South wall of the plenum, west', 'x', N(63, 9), N(62, 9), -OUT, E(194, 3), 242, El(7, 1.5), -1, s=P8 + ' (N 63\'-9" / 62\'-9")', lid=True, holes=[op(E(201, 8), E(196, 2), 1 + 8 * IN, 4.5)])
W('South wall of the plenum, its west end over the roof', 'x', N(63, 9), N(62, 9), E(195, 3), E(194, 3), 249.5, El(9, 4), -1, 'm', None, s=P8 + ' (N 63\'-9" / 62\'-9")')
W('South wall of the plenum, 1000 to 1001', 'x', N(63, 9), N(62, 9), E(194, 3), U('1001', 'W'), 242, El(9, 4), -1, s=P8 + ' (N 63\'-9" / 62\'-9")', holes=[op(E(187, 9), E(172, 9), 1 + 8 * IN, 6)])
S10 = P8 + ' (N 61\'-7 1/2" / 60\'-7 1/2")'
CW, CE = E(89, 1), E(83, 1)                           # the corridor: 6'-0" clear (B/9)
# 1001 to the corridor: 12'-0", 2'-4", 18'-7", 2'-4", 18'-2", 2'-0", 6'-10", 2'-4", 7'-0" (the strings over the openings and the columns' block)
CS = El(8, 7.5)                                       # the corridor's slab, its underside (top El (+9'-0"))
C11 = 'A-A-11 rev 9'
# (the corridor's side walls first: the plenum's parging stops at them, none of it shows in the corridor)
W('Corridor, east wall', 'z', E(83, 1), E(82, 1), N(92, 9.5) + 4 * IN, SW0, 242, CS, 1, s=C11 + ', B/9 (E 83\'-1" / 82\'-1")', lid=True)
W('Corridor, west wall', 'z', E(90, 1), E(89, 1), N(86, 3.5), SW0, 242, CS, -1, 'm', None, s=C11 + ', B/9 (E 90\'-1" / 89\'-1")', lid=True)
W('South wall of the plenum, 1001 to the corridor', 'x', SW0, SW1, U('1001', 'E'), CW, 242, El(13, 1.5), -1, s=S10, lid=True, holes=[op(E(162, 5), E(90, 10), 2, 10)])
W('South wall of the plenum, the corridor to 1007', 'x', SW0, SW1, CE, E(64, 1), 242, El(13, 1.5), -1, s=S10, lid=True, holes=[op(E(75, 8), E(66, 8), 2.5, 7)])
W('South wall of the plenum, 1006 to 1008', 'x', SW0, SW1, E(64, 1), U('1008', 'W'), 242, El(12, 1.5), -1, s=S10, lid=True, holes=[dr(DS, 3, 7 + D8), op(E(55, 4), E(40, 4), 2, 8)])
# (where the wall is the corridor's own face it is a single 6" block, flush with the outer face: A-A-8's plan, "6\""; A-A-9 C/9; the user, v2.15.4; the 1'-0" wall on either side and over the corridor's slab)
W('At the corridor\'s south doors', 'x', SW1 - .5, SW1, CW, CE, 242, El(8, 7.5), 0, s=S10 + ', A-A-9 C/9', lid=True, holes=[dr((CW + CE) / 2, 5, 7)])
W('Plenum over the corridor\'s south doors', 'x', SW0, SW1, E(90, 1), E(82, 1), El(9), El(13, 1.5), -1, s=S10 + ': on over the corridor\'s slab (A-A-9: the wall runs through; B/9: the plenum over the corridor)', lid=True)
for za, zb, h in ((PW[0], -49.5, El(8, 1.5)), (-49.5, PW[1], El(7, 1.5))): W('Plenum\'s inside west wall', 'z', E(205, 11), E(205, 5), za, zb, 242, h, 0, s='A-A-8: 6" block before the perimeter columns, 2\'-6" clear of the outer wall (E 205\'-11" / 205\'-5")', lid=True)
for za, zb, h in ((N(184, 1), -49.5, El(8, 1.5)), (-49.5, N(63, 10), El(7, 1.5))): put('z', E(205, 5), E(205, 4), za, zb, 242, h, 'parge', 'Plenum\'s inside west wall: 1" cement parging. A-A-8', True, INSIDE)
# the step walls between two roofs (A/9: on the lower slab, up to the upper one's edge casing; the 6" block and the parging on the plenum's side)
S9 = 'A-A-9 section A/9: the 1\'-0" wall between two roofs over the plenum'
W('Step wall on the 608 line', 'z', E(37, 8), E(36, 8), NW0, N(131, 6), 252.5, El(12, 1.5), -1, s=S9 + ' (E 37\'-8" / 36\'-8")', lid=True)
W('Step wall on the 908 line', 'z', E(37, 8), E(36, 8), N(75, 8), U('1008', 'N'), 250.5, El(12, 1.5), -1, s=S9 + ' (E 37\'-8" / 36\'-8")', lid=True)
W('Step wall over the west strip', 'z', E(195, 3), E(194, 3), N(123, 1), N(84, 1), 249.5, El(13, 1.5), 1, s=S9 + ' (E 195\'-3" / 194\'-3")', lid=True)

# ---------------------------------------------------------------- 3. the core (A-A-11 rev 9, 1/4")
W('North wall of the core', 'x', N(109, 2), N(108, 2), E(116, 9), U('706', 'W'), 242, El(13, 1.5), -1, s=C11 + ' (N 109\'-2" / 108\'-2")', lid=True)
RET = 'Stair 3, north wall: its return at 706: 6" block. ' + C11
put('x', N(110, 8), N(109, 8), E(90, 1), E(89, 7), 242, El(13, 1.5), 'cmu', RET, extra=INSIDE)
put('x', N(110, 9), N(110, 8), E(90, 2), E(89, 7), 242, El(13, 1.5), 'parge', RET.replace('6" block', '1" cement parging'), extra=INSIDE)
put('z', E(90, 2), U('706', 'W'), N(110, 8), N(109, 2), 242, El(13, 1.5), 'parge', RET.replace('6" block', '1" cement parging'), extra=INSIDE)
W('Stair 3, north wall', 'x', N(110, 8), N(109, 8), E(89, 7), E(77, 2), 242, El(13, 1.5), -1, None, 'p', s=C11 + ' (N 110\'-8" / 109\'-8")')
W('Stair 3, east wall', 'z', E(78, 2), E(77, 2), N(110, 8), N(91, 9.5), 242, El(13, 1.5), 1, 'p', 'p', s=C11 + ' (E 78\'-2" / 77\'-2")')
W('Stair 3, south wall', 'x', N(92, 9.5), N(91, 9.5), E(83, 1), E(77, 2), 242, El(13, 1.5), 1, 'm', 'p', s=C11 + ' (N 92\'-9 1/2" / 91\'-9 1/2")')
W('Corridor, south wall', 'x', N(86, 3.5), N(85, 3.5), E(118, 5.5), E(89, 1), 242, CS, 1, 'p', 'm', s=C11 + ' (N 86\'-3 1/2" / 85\'-3 1/2")', lid=True)
W('Corridor, west end', 'z', E(118, 5.5), E(117, 5.5), N(96, 7), N(85, 3.5), 242, CS, -1, None, 'p', s=C11 + ' (E 117\'-5 1/2")', lid=True)
W('F.E. 50 shaft, west wall', 'z', E(117, 9), E(116, 9), N(109, 2), N(96, 7), 242, El(13, 1.5), -1, s=C11 + ' (E 116\'-9")')
SG = C11 + ': 6" block'
W('F.E. 50 shaft, north wall', 'x', N(107, 6), N(107), E(116, 9), SH['704'][0], 242, TOP5, 0, s=SG + ' (N 107\'-0")')
S50 = U('803', 'S')                                   # (the wall's face to the corridor in one plane with 803's block, as A-A-11 draws it; 803's steel reaches to 1/2" behind N 96'-7": the user, v2.15.5)
W('F.E. 50 shaft, south wall', 'x', S50 - .5, S50, E(117, 9), E(107, 3), 242, CS, 0, lid=True, s=SG + ' (A-A-11\'s chain: pit\'s edge N 97\'-1", 2" for the doors, 6", 10\'-1 1/2" to N 86\'-3 1/2": its face N 96\'-5", here in 803\'s block\'s, 1/2" on; v2.15.8)', holes=[(E(112) - 2.2625, E(112) + 2.2625, 242, 250)])
W('Closet, west wall', 'z', E(107, 3), E(106, 9), N(108, 2), N(92, 3.5), 242, El(13, 1.5), 0, s=SG + ' (E 106\'-9": the shaft 9\'-6" clear)')
W('Electric closet, west wall', 'z', E(100, 2), E(99, 8), N(102, 3.5), N(92, 9.5), 242, El(13, 1.5), 0, s=SG + ' (E 99\'-8": the closet 6\'-7" wide)')
W('Electric closet, north wall', 'x', N(102, 3.5), N(101, 9.5), E(99, 8), E(88, 7), 242, El(13, 1.5), 0, s=SG + ' (N 101\'-9 1/2": 9\'-0" clear)')
W('Stair 3, west wall', 'z', E(88, 7), E(88, 1), N(109, 8), N(92, 9.5), 242, TOP5, 0, s=SG + ' (E 88\'-7" / 88\'-1": the closet 11\'-1" clear; flush with 706\'s and 805\'s block)')
W('Closets\' south wall', 'x', N(92, 9.5), N(92, 3.5), E(106, 9), E(83, 1), 242, CS, 0, s=SG + ' (N 92\'-9 1/2"; up to the corridor\'s slab, C/9)', lid=True, holes=[dr(1.18, 3, 7), dr(5.72, 2.5, 7), dr(17.655, 3.75, 7)])
U11 = 'A-A-11 (dashed: "line of wall above"), sections A/11 and C/9: the plenum\'s 1\'-0" wall over the corridor\'s slab'
W('Plenum over the corridor, by the shaft', 'x', N(97, 1), N(96, 1), E(117, 9), E(106, 9), El(9), El(13, 1.5), 1, None, None, s=U11)
W('Plenum over the corridor, by the closet', 'z', E(107, 9), E(106, 9), N(96, 1), N(91, 9.5), El(9), El(13, 1.5), -1, None, 'p', s=U11)
W('Plenum over the corridor, by the closets', 'x', N(92, 9.5), N(91, 9.5), E(107, 9), E(82, 1), El(9), El(13, 1.5), 1, 'p', None, s=U11)      # (from the corner: its 6" meets the 6" by the closet)
ST = '"4" block part. up to under side of stair"'
# the lower flights are closed off under their inner strings too (A-A-11: the dashed pair 4" west of Stair 3's string, from the partition down to the first riser; A-A-18: the same line under Stair J-4's
# lower flight, its section A-A draws the block's courses under the string): up to the string's underside (the user: "is it properly enclosed")
def under(name, axis, n0, n1, u0, u1, foot, head, s):
    """4" block under a flight's inner string, one sloped piece; foot, head: two points (along, El) of the string's bottom edge (nothing of the stair hangs under it)"""
    m = (head[1] - foot[1]) / (head[0] - foot[0]); y = lambda u: foot[1] + m * (u - foot[0]) - IN / 16; u0, u1 = sorted((u0, u1)); n0, n1 = sorted((n0, n1))
    q = [(u0, 242.), (u1, 242.), (u1, y(u1)), (u0, y(u0))]
    prisms.append({'axis': axis, 'n': [round(n0, 5), round(n1, 5)], 'pts': [[round(float(v), 5) for v in c] for c in q], 'kind': 'cmu', 'src': src(f'{name}: 4" block. {s}')}); done.append(prism(axis, n0, n1, q))
under('Under Stair 3\'s lower flight', 'z', E(83, 3.5) - 4 * IN, E(83, 3.5), N(104, 11), 5.5, (5.875, 242.318), (-1.417, 248.108), C11 + ': ' + ST + ' (dashed, 4" west of the string at E 83\'-3 1/2")')
W('Under Stair 3\'s north platform', 'x', N(105, 3), N(104, 11), E(83, 3.5) - 4 * IN, E(78, 2), 242, 248.2, 0, s=C11 + ': ' + ST + ' (N 105\'-3" / 104\'-11": 4\'-5" and 4" off the north wall)')

# ---------------------------------------------------------------- 4. B5: the rooms and shafts over the plenum's roof (A-A-9 rev 9, A-A-11's sub-level 4)
B9 = 'A-A-9 rev 9, A-A-11 (sub-level 4): 6" block'; R0 = R1 = El(13, 6)          # (on the roof's slab: C/9)
W('B5, F.E. 50 shaft, west wall', 'z', E(117, 3), E(116, 9), N(107, 6), N(96, 7), R0, TOP5, 0, s=B9 + ' (E 116\'-9")')
W('B5, F.E. 50 shaft, south wall', 'x', N(97, 1), S50, E(116, 9), E(106, 9), R0, TOP5, 0, s=B9 + ' (N 97\'-1")')
W('B5, F.E. 50 shaft, east wall', 'z', E(107, 3), E(106, 9), N(108, 2.5), N(97, 1), R0, TOP5, 0, s=B9 + ' (E 106\'-9")')
W('B5, electric closet, west wall', 'z', E(100, 2), E(99, 8), N(102, 3.5), N(92, 9.5), R1, TOP5, 0, s=B9)
W('B5, electric closet, north wall', 'x', N(102, 3.5), N(101, 9.5), E(99, 8), E(88, 7), R1, TOP5, 0, s=B9)
W('B5, electric closet, south wall', 'x', N(92, 9.5), N(92, 3.5), E(100, 2), E(88, 1), R1, TOP5, 0, s=B9, holes=[dr(9.2, 2.5, 4, 255.5)])
W('B5, Stair 3, north wall', 'x', N(110, 2), N(109, 8), E(88, 1), E(77, 8), R0, TOP5, 0, s=B9 + ' (N 109\'-8")')
W('B5, Stair 3, east wall', 'z', E(78, 2), E(77, 8), N(109, 8), N(92, 3.5), R0, TOP5, 0, holes=[(11.05, 11.4, 261.4, TOP5)], s=B9 + ' (E 77\'-8")')
W('B5, Stair 3, south wall', 'x', N(92, 9.5), N(92, 3.5), E(88, 1), E(78, 2), R0, TOP5, 0, s=B9)
CB = 'A-A-11, sub-level 4: "2" high conc. curb", 5" wide, round the conduits\' opening in Electric Closet C\'s slab, from the north wall to 805'
put('z', 11.4163 - 5 * IN, 11.4163, N(101, 9.5), 6.6247 + 5 * IN, 255.5, 255.5 + 2 * IN, 'curb', CB, extra=INSIDE); put('x', 6.6247, 6.6247 + 5 * IN, 11.4163, U('805', 'W'), 255.5, 255.5 + 2 * IN, 'curb', CB, extra=INSIDE)
A9 = 'A-A-9 rev 9: 1\'-0" double wall of the A.C. shaft, 1" parging inside'
for sg, nm in ((-1, 'northwest'), (1, 'southwest')):
    n = 'B5, ' + nm + ' A.C. shaft, '; so = lambda a, b: (a, b) if sg > 0 else (b, a); y0 = 249.5          # (down on the west strip's roof and its ledge: the user, v2.15.4)
    if sg < 0: W(n + 'north wall', 'x', NW0, NW1, E(195, 3), U('501', 'W'), El(9, 4), TOP5, 1, 'm', None, s=A9 + ' (N 146\'-6 1/2" / 145\'-6 1/2")'); far = NW0
    else: W(n + 'south wall', 'x', N(63, 9), N(62, 9), E(195, 3), U('1001', 'W'), El(9, 4), TOP5, -1, 'm', None, s=A9 + ' (N 63\'-9" / 62\'-9")'); far = N(62, 9)
    inn = (N(124, 1), N(123, 1)) if sg < 0 else (N(84, 1), N(83, 1)); by = (U('501', 'S'), U('501', 'S') + 1) if sg < 0 else (U('1001', 'N') - 1, U('1001', 'N'))
    W(n + 'west wall, on under the main roof', 'z', E(195, 3), E(194, 3), *inn, y0, El(13, 1.5), 1, s=A9 + ' (E 194\'-3"): straight on to the step wall', lid=True)      # (the corner is over the roof only)
    co = -19.5 if sg < 0 else 19.5; W(n + 'west wall', 'z', E(195, 3), E(194, 3), min(co, far), max(co, far), y0, TOP5, 1, 'm', 'm', s=A9 + ' (E 194\'-3")')
    W(n + 'inner wall', 'x', *inn, E(195, 3), E(154, 8), R1, TOP5, sg, 'm', 'm', s=A9)
    W(n + 'east wall', 'z', E(155, 8), E(154, 8), inn[1] if sg < 0 else by[1], by[0] if sg < 0 else inn[0], R1, TOP5, -1, 'm', 'm', holes=[(*sorted((sg * 37.95, sg * 38.4)), 261.44, TOP5)], s=A9 + ' (E 155\'-8": 13\'-6" clear)')
    c = '501' if sg < 0 else '1001'
    W(n + 'wall by ' + ('601' if sg < 0 else '1001'), 'x', *by, U(c, 'W'), E(154, 8), R1, TOP5, -sg, None, 'm', s=A9 + f' (against {c}\'s block)')

# ---------------------------------------------------------------- 5. the tower's outer wall, and where a door stands between two of its columns
OW = 'A-A-8, A-A-9: the tower\'s outer wall, 6" block outside the perimeter columns (N 208\'-5" / 208\'-11")'
CR = -U('101', 'W')                                     # the northwest corner's diagonal begins at 101's and 459's block
F, O = OUTF, OUT
# (between the two columns' block: E 102'-0" - 95'-2", E 152'-0" - 145'-2", N 22'-0" - 15'-2")
REC = [('x', -1, U('130', 'E'), U('133', 'W'), 5.45, 3.75, 'At the elevator lobby\'s door', 'A-A-8 rev 6: the wall set in between 130 and 133'),
       ('x', 1, U('345', 'E'), U('342', 'W'), -43.95, 3.75, 'At the refrigeration room\'s door', 'A-A-8: the wall set in between 345 and 342'),
       ('z', -1, U('406', 'S'), U('403', 'N'), 86.6, 3, 'Stair K-1\'s vestibule, east side', 'A-A-8, A-A-18 (E 205\'-8")')]
CAPT = 11 * IN                                        # the slab over the recess: as the bands at 148 - 151 and 154 - 157 (8-AB4-8.4)
CB9 = 'A-A-9: "slab to face of col. fireproofing over door & recess below": concrete, top El 253\'-0", 11" as the bands of 8-AB4-8.4'
for ax, sg, u0, u1, m, w, nm, s in REC:
    a, b = sorted((sg * IF, sg * F)); cast(*(((u0, 253 - CAPT, a), (u1, 253., b)) if ax == 'x' else ((a, 253 - CAPT, u0), (b, 253., u1))), f'{nm}: {CB9}')      # (v2.15.5: whole, the steel cast in; cut round the bracing only a strip was left)
    W(nm, ax, sg * IF, sg * (IF + .5), u0, u1, 242, 253 - CAPT, 0, s=s, holes=[dr(m, w, 7)])
# (the outer wall below El 253 leaves the recesses open; over the slab it goes on: the user)
def rec(ax, sg): return [(u0, u1, 242., 253.) for a, g, u0, u1, *_ in REC if (a, g) == (ax, sg)]
W('Outer wall, north', 'x', -F, -O, -CR, F, 242, TOP5, 0, s=OW, holes=[dr(73.6, 3, 7), dr(66.42, 3, 7, 253.)] + rec('x', -1))
W('Outer wall, east', 'z', O, F, -O, F, 242, TOP5, 0, s=OW, holes=[dr(85, 6, 8)])
W('Outer wall, south', 'x', O, F, -F, O, 242, TOP5, 0, s=OW + '; glazed block toward the refrigeration room', holes=rec('x', 1))
W('Outer wall, west', 'z', -F, -O, -CR, O, 242, TOP5, 0, s=OW, holes=rec('z', -1))
put('x', N(20, 6), N(19, 10), -F, E(206, 2), 242, 253 - CAPT, 'concrete', 'Stair K-1: its 8" concrete wall (N 20\'-6" / 19\'-10"), in as far as the vestibule\'s wall (A-A-18, El 242)', extra=INSIDE)
# (v2.15.5, the user: "you had it on the outer corner instead of inner": A-A-8 and A-A-9 draw it from the inner corner of 101's block to the inner corner of 459's, its 6" outward; it stands under the
# corner's diagonal strut.  Its two ends lie on the columns' block; up to the first steel in its line one piece, over that cut round it: the wall's own plane, turned 45 deg)
I = -IF; k = .5 * 2 ** .5; assert abs(U('101', 'S') - I) < 1e-3 and abs(U('459', 'E') - I) < 1e-3 and abs(U('459', 'N') + CR) < 1e-3
P = [[-CR, I - k], [-CR, I], [I, -CR], [I - k, -CR]]; R2 = 2 ** -.5; NWS = 'A-A-8: the 6" wall across the northwest corner, from 101 to 459'
def turned(b):
    if b.planes is None: n, d = np.vstack([np.eye(3), -np.eye(3)]), np.r_[b.hi, -b.lo]
    else: n, d = b.planes
    M = np.array([[R2, 0, -R2], [0, 1, 0], [R2, 0, R2]]); n = n @ M.T; v = corners(np.vstack([n]), d)      # (u along the wall, height, depth)
    if len(v) < 4: return None
    o = Body(v.min(0), v.max(0), b.tag, b.soft); o.planes = (n, d); return o
n0 = (I - CR) * R2 - .5; ue = (-CR - I) * R2          # (its outer face; half its length on the inner face)
near = [t for t in (turned(B[i]) for i in np.where((LO[:, 0] < -CR + .1) & (LO[:, 2] < -CR + .1) & (HI[:, 0] > -F - 1) & (HI[:, 2] > -F - 1) & (HI[:, 1] > 242) & (LO[:, 1] < TOP5))[0]) if t is not None and t.lo[2] < n0 + .5 - 1e-3 and t.hi[2] > n0 + 1e-3 and t.lo[0] < ue + .5 and t.hi[0] > -ue - .5]
top = min([TOP5] + [t.lo[1] - IN for t in near if t.lo[1] > 243]); print('the corner wall in one piece up to', round(top, 2), 'then round', sorted({t.tag for t in near}))
polys.append({'pts': [[round(v, 4) for v in p] for p in P], 'bot': 242, 'top': round(top, 5), 'kind': 'cmu', 'src': src(NWS)})
for a, b, q, what in layer(near, 'x', n0, n0 + .5, -ue, ue, top, TOP5, grout=True):
    p = [q[i] for i in range(4) if abs(q[i][0] - q[(i + 1) % 4][0]) + abs(q[i][1] - q[(i + 1) % 4][1]) > 1e-4]
    if not what and q[2][1] - q[0][1] > .5 and q[1][0] - q[0][0] > 2 * ue - .1:       # (its two slanted ends, up to the columns' block; their tips end 1/2" short of the seats there)
        A_, B_ = [(ue + a) * R2, (a - ue) * R2], [(ue + b) * R2, (b - ue) * R2]      # (the square end of the piece, at its two depths)
        tip = [B_, A_, [-CR - .06, a / R2 + CR + .06], [-CR, a / R2 + CR + .06], [-CR, b / R2 + CR]]
        for t_ in (tip, [[z, x] for x, z in tip][::-1]): polys.append({'pts': [[round(float(v), 4) for v in c] for c in t_], 'bot': round(float(q[0][1]), 5), 'top': round(float(q[2][1]), 5), 'kind': 'cmu', 'src': src(NWS)})
    if len(p) > 2: prisms.append({'axis': 'd', 'n': [round(a, 5), round(b, 5)], 'pts': [[round(float(t), 5) for t in c] for c in p], 'kind': 'grout' if what else 'cmu', 'src': src(GROUT if what else NWS)})

# ---------------------------------------------------------------- 6. Stair J-4 (A-A-18 rev 11: 32'-0", 4'-0", 6", 4'-0", 5'-6 1/2", 3'-10 1/2", 6" = 13'-7")
J = 'A-A-18 rev 11: 6" block'; J1 = El(10, 7.5)
W('Stair J-4, west wall', 'z', E(32, 6), E(32), -O, N(197, 2), 242, J1, 0, s=J + ' (E 32\'-6" / 32\'-0")', holes=[dr(-97.17, 3, 7)])
W('Stair J-4, vestibule', 'z', E(28), E(27, 6), -O, N(197, 8), 242, J1, 0, s=J + ' (E 28\'-0" / 27\'-6")', holes=[dr(-96.21, 3, 7)])
W('Stair J-4, south wall', 'x', N(197, 8), N(197, 2), E(32), E(13, 7), 242, TOP5, 0, s=J + ' (N 197\'-8" / 197\'-2": the stair 7\'-11" wide from N 205\'-7")')
W('Stair J-4, east wall', 'z', E(14, 1), E(13, 7), -JF, N(197, 8), 242, TOP5, 0, s=J + ' (E 14\'-1" / 13\'-7")')
W('Stair J-4, north side', 'x', N(205, 10), N(205, 7), E(27, 6), U('157', 'W'), 242, TOP5, 0, s='A-A-18 rev 11: 3" block before the bracing (N 205\'-10" / 205\'-7")')
W('B5, Stair J-4, vestibule\'s west wall', 'z', E(39, 8), E(39, 2), -O, N(201), 253, TOP5, 0, s=J)
W('B5, Stair J-4, vestibule\'s south wall', 'x', N(201, 6), N(201), E(39, 2), E(32, 6), 253, TOP5, 0, s=J)
W('B5, Stair J-4, north side', 'x', N(205, 10), N(205, 7), E(32), E(27, 6), 253, TOP5, 0, s='A-A-18 rev 11, plan at El 253, and A-A-9: 3" block before the bracing, on from column 151 (N 205\'-10" / 205\'-7"; v2.15.6)')
W('B5, Stair J-4, west wall', 'z', E(32, 6), E(32), -JF, N(197, 2), 253, TOP5, 0, s=J, holes=[dr(-99.96, 3, 7, 253.)])
under('Under Stair J-4\'s lower flight', 'x', -98.208 - 4 * IN, -98.208, 81.2, 85.5417, (80.792, 242.343), (85.708, 246.361), 'A-A-18, plan at El 242 (dashed) and section A-A ("4" block wall below stair")')
W('Under Stair J-4\'s east platform', 'z', 85.5417, 85.875, -98.208 - 4 * IN, N(197, 8), 242, 246.46, 0, s='A-A-18: ' + ST + ' (E 17\'-8 1/2")')

# ---------------------------------------------------------------- 6b. the parging goes on round the columns that stand in the plenum (v2.15.5, the user's thought; A-A-11, sub-level 5: the note "parging"
# west of the F.E. 50 shaft has two leaders, one to the wall, one to 803's block)
PG = 'A-A-11 rev 9, sub-level 5: "parging", its second leader on column 803\'s block: 1" cement parging on the block of the columns, where it stands in the plenum'
G = .25; ng = int(2 * 106 / G); at = lambda v: int((v + 106) / G)
solid = np.zeros((ng, ng), bool)
def fill(x0, z0, x1, z1): solid[max(0, at(x0)):at(x1 - 1e-4) + 1, max(0, at(z0)):at(z1 - 1e-4) + 1] = True
for v in boxes:
    if v[1] < 242.5 < v[4]: fill(v[0], v[2], v[3], v[5])
for b in INSIDE:
    if b.lo[1] < 246 < b.hi[1]: fill(b.lo[0], b.lo[2], b.hi[0], b.hi[2])
fill(DW - 2, NW0, DW + 2, NW1); fill(DS - 2, SW0, DS + 2, SW1); fill(CW, SW0, CE, SW1)          # (the doors shut)
air = np.zeros_like(solid); go = [(at(-60.), at(0.))]; air[go[0]] = True
while go:
    i, j = go.pop()
    for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
        if 0 <= a < ng and 0 <= b < ng and not solid[a, b] and not air[a, b]: air[a, b] = True; go.append((a, b))
assert not air[0].any() and not air[at(80.), at(-60.)] and not air[at(17.), at(30.)], 'the plenum is not closed'
print('the plenum:', round(air.sum() * G * G), 'sq ft; columns parged:', end=' ')
def parged(c, h, y0, y1, PG):
    b = next((q for q in wraps[c] if q.lo[1] < h < q.hi[1]), None); on = {}
    if b is None: return
    if y0 is None: y0 = float(b.lo[1])
    for f, k, face, sg in (('W', 0, b.lo[0], -1), ('E', 0, b.hi[0], 1), ('N', 2, b.lo[2], -1), ('S', 2, b.hi[2], 1)):
        u = 2 - k; run = []
        for v in np.arange(b.lo[u] + .05, b.hi[u], .1):
            p = (face + sg * .3, v) if k == 0 else (v, face + sg * .3)
            if air[at(p[0]), at(p[1])]: run.append(v)
        if run: on[f] = (k, u, face, sg, max(b.lo[u], min(run) - .4), min(b.hi[u], max(run) + .4))      # (.4: the plan's squares by a wall count as wall; what runs into it is cut)
    for f, (k, u, face, sg, u0, u1) in on.items():
        if k == 0:                                      # (the corners: the west and the east sides run on over the ends of the others)
            if 'N' in on and u0 < b.lo[u] + .11: u0 = b.lo[u] - IN
            if 'S' in on and u1 > b.hi[u] - .11: u1 = b.hi[u] + IN
        put('z' if k == 0 else 'x', *sorted((face, face + sg * IN)), float(u0), float(u1), y0, y1, 'parge', PG, True, INSIDE)
    if on: print(c + ':' + ''.join(on), end=' ')
FREE = [c for c in sorted(wraps) if not (c[0] in '1234' and len(c) == 3 or c == '704')]
for c in FREE: parged(c, 246, None, El(13, 1.5), PG)
# (v2.15.25, the user: "CMU not parged": on up round the columns that stand in the two A.C. shafts, to B4)
solid[:] = False
for v in boxes:
    if v[1] < 258.3 < v[4]: fill(v[0], v[2], v[3], v[5])
for b in INSIDE:
    if b.lo[1] < 258.3 < b.hi[1]: fill(b.lo[0], b.lo[2], b.hi[0], b.hi[2])
air = np.zeros_like(solid); go = [(at(-75.), at(-36.)), (at(-75.), at(36.))]
for a in go: assert not solid[a]; air[a] = True
while go:
    i, j = go.pop()
    for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
        if 0 <= a < ng and 0 <= b < ng and not solid[a, b] and not air[a, b]: air[a, b] = True; go.append((a, b))
assert not air[0].any() and not air[at(0.), at(-60.)] and not air[at(-50.), at(0.)], 'the A.C. shafts are not closed'
print('| the shafts:', round(air.sum() * G * G), 'sq ft;', end=' ')
for c in FREE: parged(c, 258.3, El(13, 1.5), TOP5, 'A-A-9 rev 9, the A.C. shafts, "1\" parging inside": 1" cement parging on the block of the columns that stand in them, on up from the plenum')
print()

# ---------------------------------------------------------------- 7. 2" rigid insulation under the plenum's roof slabs (A-A-8's note)
SL = json.load(open(ROOT + 'data/tower_a/b5_concrete.json', encoding='utf-8'))['slabs']
ROOMS = [Body(r[:3], r[3:], 'room', False) for r in ([-13.2, 200, -5.6, 15.5, 300, 10.8], [15, 200, -6.6, 25.45, 300, 10.8], [39.4, 200, -17, 90, 300, 17])]
def flatput(x0, z0, x1, z1, y0, y1, kind, s):
    """a board lying flat: cut on the plan (the cutter's height stands for z)"""
    turn = lambda b: Body((b.lo[0], b.lo[2] + 500, b.lo[1]), (b.hi[0], b.hi[2] + 500, b.hi[1]), b.tag, b.soft)
    lo, hi = np.array((x0, y0, z0)), np.array((x1, y1, z1))
    near = [turn(B[i]) for i in np.where(((LO < hi) & (HI > lo)).all(1))[0]] + [turn(b) for b in list(done) + INSIDE + ROOMS if (b.lo < hi - 1e-4).all() and (b.hi > lo + 1e-4).all()]
    k = src(s)
    for a, b, q, *_ in layer(near, 'x', y0, y1, x0, x1, z0 + 500, z1 + 500, False, False):
        v = [q[0][0], a, q[0][1] - 500, q[1][0], b, q[2][1] - 500]; boxes.append([round(float(t), 5) for t in v] + [kind, k])
for q in SL:
    if q.get('part') or q['top'] == 253 or q['top'] < 249 or q['x0'] > 60 and q['z0'] < -90: continue
    if q['x0'] < -91 and q['z0'] < -89.8: continue
    y = q['top'] - q['t']; flatput(q['x0'], q['z0'], q['x1'], q['z1'], y - 2 * IN, y, 'insul', 'A-A-8: "2" rigid insulation" under the plenum\'s roof slabs')

flatput(E(200, 5), N(198), w0, -90.5, 250.125 - 2 * IN, 250.125, 'insul', 'A-A-8: "2" rigid insulation" under the plenum\'s roof slabs')

# ---------------------------------------------------------------- 8. doors (A-A-6 rev 33): flush hollow metal, 1 3/4"
def door(name, axis, n0, n1, m, w, h, base, hinge, swing, mark, sheet, sill=0., curb=0., leaves=1, louvre=0, push=0, lip=1.25 * IN):
    """n0, n1: the masonry's faces (its parging in); m: the opening's middle; hinge: -1 / +1 the end the leaf hangs at; swing: -1 / +1 the side it opens to"""
    n0, n1 = sorted((n0, n1))
    doors.append({'name': name, 'axis': axis, 'n': [round(n0, 4), round(n1, 4)], 'm': m, 'w': w, 'h': h, 'base': base, 'curb': round(curb, 5), 'sill': round(sill, 4), 'hinge': hinge, 'swing': swing, 'leaves': leaves,
                  'louvre': louvre, 'push': push, 'lip': round(lip, 5), 'src': f'{sheet}: door {mark} (A-A-6 rev 33): {name}'})
g = 1.25 * IN                                          # the gasketed sill of bucks Y and Z1
door('the A.C. transfer plenum', 'x', NW0, NW1 + IN, DW, 3, 7, 242, 1, 1, 'A-3 / Z1, 1', 'A-A-8', g, D8N, lip=.5 * IN)
door('the A.C. transfer plenum', 'x', SW0 - IN, SW1, DS, 3, 7, 242, 1, -1, 'A-3 / Z1, 1', 'A-A-8', g, D8)
door('the corridor', 'x', SW1 - .5, SW1, (CW + CE) / 2, 5, 7, 242, 0, -1, 'B-1 / Y, 3', 'A-A-8', g, 0, 2)
door('the elevator lobby', 'x', -IF, -IF - .5, 5.45, 3.75, 7, 242, 1, -1, 'A-8 / Y, 3', 'A-A-8', g)
door('the refrigeration room', 'x', IF, IF + .5, -43.95, 3.75, 7, 242, 1, 1, 'A-7 / P, 10', 'A-A-8')
door('the refrigeration room\'s maintenance shop', 'z', O, F, 85, 6, 8, 242, 0, -1, 'B-7 / P, 8', 'A-A-8', 0, 0, 2)
door('the closet', 'x', N(92, 9.5), N(92, 3.5), 1.18, 3, 7, 242, -1, 1, 'A-5 / P, 10', 'A-A-11')
door('Electric Closet C', 'x', N(92, 9.5), N(92, 3.5), 5.72, 2.5, 7, 242, -1, -1, 'C-18 / P, 1', 'A-A-11', louvre=1)
door('Stair 3', 'x', N(92, 9.5), N(92, 3.5), 17.655, 3.75, 7, 242, -1, -1, 'A-7 / P, 7', 'A-A-11', push=1)
door('the space north of Stair J-4', 'x', -F, -O, 73.6, 3, 7, 242, -1, 1, 'A-2 / P, 11', 'A-A-18')
door('Stair J-4\'s vestibule', 'z', E(32, 6), E(32), -97.17, 3, 7, 242, 1, 1, 'A-2 / P, 6', 'A-A-18', push=1)
door('Stair J-4', 'z', E(28), E(27, 6), -96.21, 3, 7, 242, 1, 1, 'A-2 / P, 7', 'A-A-18', push=1)
door('the space north of Stair J-4', 'x', -F, -O, 66.42, 3, 7, 253, -1, 1, 'A-2 / P, 11', 'A-A-18')
door('Stair J-4', 'z', E(32, 6), E(32), -99.96, 3, 7, 253, -1, 1, 'A-2 / P, 7', 'A-A-18', push=1)
door('Electric Closet C', 'x', N(92, 9.5), N(92, 3.5), 9.2, 2.5, 4, 255.5, -1, -1, 'C-10 / P, 1', 'A-A-11, A-A-9', louvre=1)
door('Stair K-1', 'z', -IF - .5, -IF, 86.6, 3, 7, 242, 1, -1, 'A-2 / P, 6', 'A-A-18', push=1)

# ------------------------------------------------------------------------------------------------ the last slots at the walls' faces (v2.15.6's audit)
def fill(lo, hi, ref, s):
    """grout in what is left open of a wall between lo and hi: where the same wall stands at the height `ref`, less the block and the steel there"""
    lo, hi = np.array(lo, float), np.array(hi, float); w = [b for b in boxes if b[1] < ref < b[4] and b[0] < hi[0] and b[3] > lo[0] and b[2] < hi[2] and b[5] > lo[2]]
    obs = [(np.array(b[:3]), np.array(b[3:6])) for b in boxes if all(b[k] < hi[k] - 1e-6 and b[k + 3] > lo[k] + 1e-6 for k in range(3))]
    obs += [(b.lo - .003, b.hi + .003) for b in B if (b.lo < hi).all() and (b.hi > lo).all()]; ax = []
    for k in range(3):
        v = {float(lo[k]), float(hi[k])} | {float(q[k]) for o in obs for q in o if lo[k] < q[k] < hi[k]}
        if k != 1: v |= {float(b[k + i]) for b in w for i in (0, 3) if lo[k] < b[k + i] < hi[k]}
        ax.append(np.array(sorted(v)))
    m = [(a[:-1] + a[1:]) / 2 for a in ax]; free = np.zeros([len(a) for a in m], bool); at = lambda k, p, q: (m[k] > p) & (m[k] < q)
    for b in w: free[np.ix_(at(0, b[0], b[3]), np.ones(len(m[1]), bool), at(2, b[2], b[5]))] = True
    for p, q in obs: free[np.ix_(*[at(k, p[k], q[k]) for k in range(3)])] = False
    n = 0
    for i, j, l in np.argwhere(free):
        if not free[i, j, l]: continue
        I, J_, K = i + 1, j + 1, l + 1
        while J_ < free.shape[1] and free[i, J_, l]: J_ += 1
        while I < free.shape[0] and free[I, j:J_, l].all(): I += 1
        while K < free.shape[2] and free[i:I, j:J_, K].all(): K += 1
        free[i:I, j:J_, l:K] = False; v = [ax[0][i], ax[1][j], ax[2][l], ax[0][I], ax[1][J_], ax[2][K]]
        if min(v[3] - v[0], v[4] - v[1], v[5] - v[2]) > .008: boxes.append([round(float(t), 5) for t in v] + ['grout', src(s)]); n += 1
    return n
n = [0, 0, 0]
for p in [b for b in B if b.tag == 'fdn:pp:plate']:      # (the pipe posts' anchors in the plenum's corners)
    n[0] += fill((p.lo[0] - .15, 242, p.lo[2] - .15), (p.hi[0] + .15, 242.7, p.hi[2] + .15), 243.2, GROUT + '; the wall\'s foot closed round the pipe posts\' anchors')
for c, v in sorted(wraps.items()):                       # (the columns' block over the beams' ends in the roofs' slabs)
    for f in (250.5, 254.5, 255.5): n[1] += fill((v[-1].lo[0], f, v[-1].lo[2]), (v[-1].hi[0], f + .07, v[-1].hi[2]), f + .3, GROUT + '; under the column\'s block, over the beam\'s end in the slab')
n[2] = fill((-13.38, 252.9, 6.03), (-13.16, 255.12, 6.5), 252.5, GROUT + '; column 803\'s corner in the shaft closed over its beam seat'); print('slots closed: at the pipe posts, columns, 803', n)

from b6_skins import skins, CAST as CASTTAG
for _ in range(3):                                     # (small ends of a wythe shut in by concrete)
    thin = skins(boxes, [[float(v) for v in (*b.lo, *b.hi)] for b in B if CASTTAG.match(b.tag)])
    for i, _t in thin: boxes[i][6:] = ['edge', src(FILLED)]
    if not thin: break
# (v2.15.12: the outer wall behind Stair J-4's vestibule at B5: the room's below, the vestibule's above: two pieces, parted within B5's floor, each with its own paint)
for v in [v for v in boxes if srcs[v[7]].startswith('Outer wall, north') and v[1] < 251.5 and v[4] > 254 and 60 < v[0] and v[3] < 70]: boxes.append([*v[:4], 252.8, *v[5:]]); v[1] = 252.8
for name, z in (("B5, Stair J-4, vestibule's west wall", -97.917), ('B5, Stair 3, east wall', 10.79133)):      # (and where a cross wall meets them, 1/2" and 1" in)
    for v in [v for v in boxes if srcs[v[7]].startswith(name) and v[2] < z - .02 and v[5] > z + .02 and v[5] - v[2] < 1]: boxes.append([*v[:5], z, *v[6:]]); v[2] = z
# ---------------------------------------------------------------- 9. (v2.15.25, the user: "There's some random spots with walls in beams still"; "the cmu wouldnt fill in a gap like that") no block in a
# beam's own depth: between its flanges, in the pockets beside its web, and the short stubs between a beam's end and the next steel: these are packed and sprayed with the beam
PACK = 'the pocket beside the beam, between its flanges or at its end, packed and sprayed with the fireproofing of the beam (the user, 2026-12-25; no sheet: ASSUMED)'
beams = collections.defaultdict(lambda: [np.full(3, 1e9), np.full(3, -1e9)])
for b in B:
    m = re.match(r'(str:b[45]:(?:beam|chan):\w+):(web|tf|bf)', b.tag)
    if m: beams[m[1]][0] = np.minimum(beams[m[1]][0], b.lo); beams[m[1]][1] = np.maximum(beams[m[1]][1], b.hi)
BM = [(lo, hi, 0 if hi[0] - lo[0] > hi[2] - lo[2] else 2) for lo, hi in beams.values() if min(hi[0] - lo[0], hi[2] - lo[2]) < 1.6 and hi[1] - lo[1] > .5 and hi[1] < 266]
bl, bh = np.array([b[0] for b in BM]), np.array([b[1] for b in BM]); bk = np.array([b[2] for b in BM]); npack = [0, 0, 0]
def pocket(lo, hi, stub):
    e = .02
    if ((bl < lo + e) & (bh > hi - e)).all(1).any(): return 1
    if not stub or hi[1] - lo[1] < .3: return 0
    u = 0 if hi[0] - lo[0] > hi[2] - lo[2] else 2
    if hi[u] - lo[u] > 1.6: return 0
    k = 2 - u; near = (bk == u) & (bl[:, k] < hi[k]) & (bh[:, k] > lo[k]) & (bl[:, 1] < lo[1] + .06) & (bh[:, 1] > lo[1] + .3)
    return 2 if (near & ((np.abs(bh[:, u] - lo[u]) < .12) | (np.abs(bl[:, u] - hi[u]) < .12))).any() else 0
for v in boxes:
    if v[6] in ('cmu', 'grout'):
        n = pocket(np.array(v[:3]), np.array(v[3:6]), srcs[v[7]].startswith(('B5,', 'Stair', 'Outer', 'F.E.', 'Closet', 'Plenum')) and v[6] == 'cmu')
        if n: v[6:] = ['fire', src(PACK)]; npack[n - 1] += 1
for p in prisms:
    if p['kind'] in ('cmu', 'grout') and p['axis'] != 'd':
        P = np.array(p['pts']); a, b = P.min(0), P.max(0); lo, hi = (np.array((a[0], a[1], p['n'][0])), np.array((b[0], b[1], p['n'][1]))) if p['axis'] == 'x' else (np.array((p['n'][0], a[1], a[0])), np.array((p['n'][1], b[1], b[0])))
        if pocket(lo, hi, False): p['kind'] = 'fire'; p['src'] = src(PACK); npack[2] += 1
print(len(BM), 'beams; packed: pieces in a beam\'s pocket', npack[0], ', stubs at a beam\'s end', npack[1], ', cut pieces', npack[2])
# (v2.19.13, the user: "there is brick in some of the steel channels again outside": what the cutter left in a channel's own depth beyond its web, a facing before its open side or a stub at its end, goes, or is packed as at its other end)
CH = [(b, 0 if b.hi[0] - b.lo[0] < b.hi[2] - b.lo[2] else 2) for b in B if re.match(r'str:b5:(chan:(200|300):web|19a926:18c)$', b.tag) and min(b.hi[0] - b.lo[0], b.hi[2] - b.lo[2]) < .1]; ngone = 0
for v in list(boxes):
    if v[6] not in ('cmu', 'grout'): continue
    for b, k in CH:
        o = 2 - k
        if v[1] < b.lo[1] + .06 or v[4] > b.hi[1] - .06 or v[3 + o] < b.lo[o] - .4 or v[o] > b.hi[o] + .4: continue
        if v[k] > b.hi[k] + .02: boxes.remove(v); ngone += 1; break
        if v[k] > b.lo[k] - .3 and v[3 + k] > b.hi[k] + .1 and v[3 + o] - v[o] < .4: v[6:] = ['fire', src(PACK)]; ngone += 1; break
print(ngone, 'pieces out of the outer channels')
out = {'_source': 'tools/plans/b6_walls.py (docs/readings/b6_b5_architecture.md)', 'srcs': srcs, 'boxes': boxes, 'prisms': prisms, 'polys': polys, 'doors': doors}
open(ROOT + 'data/tower_a/b6_walls.json', 'w', encoding='utf-8', newline='\n').write(json.dumps(out, separators=(',', ':'), ensure_ascii=True).replace('],[', '],\n['))
print(len(boxes), 'boxes', len(prisms), 'cut pieces', dict(collections.Counter(b[6] for b in boxes)), len(doors), 'doors')
