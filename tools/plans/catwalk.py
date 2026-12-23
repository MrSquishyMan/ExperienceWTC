"""Tower A, the catwalks under Floor 7 (v2.12.5): every angle, plate, bolt and grating bar, from the plan (catwalk_plan.py) and Floor 7's steel (f7_framing.json).
A-AB-271 rev 3: typical run, intersection, ends, bracing, Detail A; A-AB-272 rev 2: the hangers' upper ends, details 1 - 5.  -> data/tower_a/f7_catwalk.json
parts [x0, y0, z0, x1, y1, z1, tag, src] (y = El - 302), bolts [x, y, z, axis, way, grip in, src], bars (gratings), prisms (what runs at an angle)."""
import json, math, os, sys
from collections import Counter
sys.path.insert(0, os.path.dirname(__file__))
import catwalk_plan as K
IN = K.IN; REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); P = K.P
F7, TOP = 390.0, 381.5                                    # the finished floor; the grating's top "(-8'-6") below 7th fl"
GB = TOP - .75 * IN; ST0 = GB - .25 * IN; ST1 = ST0 + 6 * IN          # the grating's underside; the stringers' L 6 x 3 1/2 x 1/4
RT = TOP + 3 + 4 * IN                                     # the handrail's top, 3'-4" over the grating
Q = .25 * IN
TAGS, SRCS, parts, bolts, prisms, notes = [], [], [], [], [], []
def ix(L, v):
    if v not in L: L.append(v)
    return L.index(v)
R = lambda v: round(v, 5)
def add(lo, hi, tag, src):
    lo, hi = [min(a, b) for a, b in zip(lo, hi)], [max(a, b) for a, b in zip(lo, hi)]
    if min(b - a for a, b in zip(lo, hi)) < 1e-4: return
    parts.append([R(lo[0]), R(lo[1] - 302), R(lo[2]), R(hi[0]), R(hi[1] - 302), R(hi[2]), ix(TAGS, tag), ix(SRCS, src)])
def fr(t, n, T, N, e): return (t[0] * T + n[0] * N, e, t[1] * T + n[1] * N)
class Fr:
    """a frame on a vertical plane: t along it, n out of it (both along x or z), its origin o"""
    def __init__(s, o, t, n): s.o, s.t, s.n = o, t, n
    def box(s, T0, T1, N0, N1, e0, e1, tag, src):
        a, b = fr(s.t, s.n, T0, N0, e0), fr(s.t, s.n, T1, N1, e1); add((s.o[0] + a[0], e0, s.o[1] + a[2]), (s.o[0] + b[0], e1, s.o[1] + b[2]), tag, src)
    def bolt(s, T, N0, N1, e, src, along='n'):
        """a 5/8" bolt, its head on the ply at N0, its nut at N1 (along n; along t: T is where on n, N0, N1 along t)"""
        if along == 'n': a, d, g = fr(s.t, s.n, T, N0, e), s.n, N1 - N0
        else: a, d, g = fr(s.t, s.n, N0, T, e), s.t, N1 - N0
        if g < 0: d, g = (-d[0], -d[1]), -g
        bolts.append([R(s.o[0] + a[0]), R(e - 302), R(s.o[1] + a[2]), 0 if d[0] else 2, int(d[0] + d[1]), round(g / IN, 4), ix(SRCS, src)])
S271, S272 = 'A-AB-271 rev 3', 'A-AB-272 rev 2'
BT = '5/8" A307 bolt with lock washer, 11/16" hole'
# ---------------------------------------------------------------- Floor 7's beams along a line
J = json.load(open(f'{REPO}/data/tower_a/f7_framing.json', encoding='utf-8')); SH = J['shapes']
COV = [(p['lo'], p['hi']) for p in J['conn_parts'] if p['tag'].endswith(':cover')]
def crossing(ax, c, lo, hi):
    """the beams a line along `ax` at c meets between lo and hi: dict(p the web's middle, bf, btf top of the bottom flange, bot its underside, tw, no, sh, chan)"""
    out = []
    for m in J['members']:
        (x0, z0), (x1, z1) = m['a'], m['b']; a0, a1, b0, b1 = (z0, z1, x0, x1) if ax == 'x' else (x0, x1, z0, z1)
        if abs(b1 - b0) > .05 or not min(a0, a1) - .02 <= c <= max(a0, a1) + .02 or not lo <= b0 <= hi: continue
        s = SH[m['shape']]; bot = m['top'] - s['d'] * IN; q = dict(p=b0, bf=s['bf'] * IN, btf=bot + s['tf'] * IN, bot=bot, tw=s['tw'] * IN, no=m['no'], sh=m['shape'], chan=0)
        if 'CH' in m['shape']: k = m.get('back') or 1; q.update(chan=k, p=b0 + k * (s['bf'] - s['tw']) / 2 * IN, mid=b0)
        if m['shape'].startswith('BX'): q['tw'] = s['bf'] * IN
        for l, h in COV:
            u0, u1, v0, v1 = (l[0], h[0], l[2], h[2]) if ax == 'x' else (l[2], h[2], l[0], h[0])
            if u0 - .02 <= b0 <= u1 + .02 and v0 <= c <= v1 and abs(h[1] - bot) < .01: q['bot'] = l[1]
        out.append(q)
    return sorted(out, key=lambda q: q['p'])
# ---------------------------------------------------------------- the edges and the hangers' places
class Edge: pass
EDGES = []
STEP = [(P(K.STEPW), -1), (P(K.STEPE), 1)]         # the steps' projections end at the stairs: no end angle there
for ring in K.RINGS:
    n = len(ring); own = []
    for k in range(n):
        a, b = ring[k], ring[(k + 1) % n]; e = Edge(); e.a, e.b = a, b; e.L = math.dist(a, b); e.t = ((b[0] - a[0]) / e.L, (b[1] - a[1]) / e.L); e.n = (-e.t[1], e.t[0]); e.H = []; own.append(e)
        e.open = any(abs(a[0] - x) < .01 and abs(b[0] - x) < .01 for x, _ in STEP)
    # the walk's side: outward normals
    A2 = sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(ring, ring[1:] + ring[:1]))
    e = own[0]; m = ((e.a[0] + e.b[0]) / 2 + e.n[0] * .05, (e.a[1] + e.b[1]) / 2 + e.n[1] * .05)
    inside = sum(1 for r in K.RINGS if (lambda c: c)(sum(((p[1] > m[1]) != (q[1] > m[1])) and m[0] < (q[0] - p[0]) * (m[1] - p[1]) / (q[1] - p[1]) + p[0] for p, q in zip(r, r[1:] + r[:1])) % 2)) % 2
    for k, e in enumerate(own):
        if inside: e.n = (-e.n[0], -e.n[1])
        e.prev, e.next = own[k - 1], own[(k + 1) % n]
    EDGES += own
for e in EDGES:
    c = e.t[0] * e.next.n[0] + e.t[1] * e.next.n[1]; e.cb = 'mitre' if abs(e.next.t[0] * e.t[0] + e.next.t[1] * e.t[1]) > .5 else 'out' if c > 0 else 'in'       # the corner at b: 'out' the walk's own corner, 'in' where two walks meet
    e.next.ca = e.cb
axis = lambda e: 'x' if abs(e.t[1]) < 1e-6 else 'z' if abs(e.t[0]) < 1e-6 else 'd'
line = lambda e: e.a[1] if axis(e) == 'x' else e.a[0]
class Hang: pass
HANG = []
def hanger(o, e, d, kind, e2=None, dA=0):
    """kind 's' on a stringer (its outstanding leg's back at o, its flat leg toward d along e), 'in' in the corner of two walks, 'out' round a walk's own corner"""
    h = Hang(); h.o, h.e, h.d, h.kind, h.e2, h.dA = o, e, d, kind, e2, dA; h.sq = 0; h.top = None; HANG.append(h); e.H.append(h)
    if e2: e2.H.append(h)
    return h
plats = {r[0]: r[1] for r in K.RUNS if 'loop platform' in r[0]}
def is_plat_end(p): return any(min(abs(p[0] - r['x0']), abs(p[0] - r['x1'])) < .01 and min(abs(p[1] - r['z0']), abs(p[1] - r['z1'])) < .01 for r in plats.values()) and abs(abs(p[0]) - abs(P((198, 2)))) < .02
for e in EDGES:
    if e.cb == 'mitre' or e.open or e.next.open: continue
    p = e.b
    if is_plat_end(p): continue
    hanger(p, e, None, e.cb, e.next)
# the far stringer opposite a side walk's corners, and the strings between
def near(e, s, tol=.35): return any(abs((h.o[0] - e.a[0]) * e.t[0] + (h.o[1] - e.a[1]) * e.t[1] - s) < tol for h in e.H)
def on(e, s): return (e.a[0] + e.t[0] * s, e.a[1] + e.t[1] * s)
corner = [h for h in HANG if h.kind == 'in']
for h in corner:
    for e, f in ((h.e, h.e2), (h.e2, h.e)):               # e: the walk's own stringer (it goes on past the mouth), f: the side walk's
        d = (e.t[0], e.t[1]) if math.dist(h.o, e.a) < 1e-6 else (-e.t[0], -e.t[1])                # away from the mouth
        for g in EDGES:
            if axis(g) != axis(e) or g.open or abs(abs(line(g) - line(e)) - 2) > .02 or g.n[0] * e.n[0] + g.n[1] * e.n[1] > -.5: continue
            if (line(g) - line(e)) * (e.n[0] + e.n[1]) > 0: continue                              # across this walk
            s = (h.o[0] - g.a[0]) * g.t[0] + (h.o[1] - g.a[1]) * g.t[1]
            if .3 < s < g.L - .3 and not near(g, s): hanger(on(g, s), g, d, 's').pair = h
for ax, lines, ss, name in K.ST:
    L = [P(v) for v in lines]
    for e in EDGES:
        if axis(e) != ax or min(abs(line(e) - l) for l in L) > .02: continue
        for q in ss:
            v = P(q); s = (v - (e.a[0] if ax == 'x' else e.a[1])) * (e.t[0] + e.t[1])
            if .2 < s < e.L - .2 and not near(e, s): hanger(on(e, s), e, None, 's').name = q
for e in EDGES:                                           # the stubs' own strings
    if axis(e) != 'z': continue
    x = e.a[0]; lo, hi = sorted((e.a[1], e.b[1]))
    if any(abs(x - P(v)) < .02 for v in ((176, 8), (174, 8), (32, 6), (30, 6), (107, 4), (105, 4), (203, 2), (201, 2), (6, 0), (4, 0))): continue
    for z, q in ((P((194, 5)), 0), (P((12, 9)), 0), (P((156, 11)), 1), (P((50, 3)), 1)):
        if lo + 1 < z < hi - .9 and not any(math.dist((x, z), q_) < .05 for q_ in K.NOSTR):
            s = (z - e.a[1]) * e.t[1]
            if not near(e, s): hanger(on(e, s), e, None, 's').typ = q
for nm, r in plats.items():                               # the loops' platforms: the hangers past the grating's end, on the floor's channels at 196'-11" / 10'-3"
    w = r['x0'] < 0; x = P((196, 11)) if w else P((10, 3)); dA = 0
    for e in EDGES:
        if axis(e) == 'x' and min(e.a[0], e.b[0]) > r['x0'] - .05 and max(e.a[0], e.b[0]) < r['x1'] + .05 and min(abs(line(e) - r['z0']), abs(line(e) - r['z1'])) < .01:
            h = hanger((x, line(e)), e, (1, 0) if w else (-1, 0), 's'); h.plat = 1; h.typ = 1
            if not w and min(abs(line(e) - P(v)) for v in ((187, 8), (164, 1), (159, 7))) < .02: h.dA = 1; h.d = (1, 0); h.o = (P((10, 2.5)), line(e)); h.typ = 0        # "see Det. A", 10'-2 1/2"
            elif not w and abs(line(e) - P((192, 2))) < .02: h.sq = 1                                                         # the note's first line has its own leader to this one: "... L 3 x 3 x .." (not readable whole)
for ax, x, z in K.HANG1:                                  # v2.12.8: the opening by 905 and the stubs beside it
    for e in EDGES:
        s = (P(z) - e.a[1]) * e.t[1]
        if axis(e) == ax and abs(line(e) - P(x)) < .02 and .2 < s < e.L - .2 and not near(e, s): hanger(on(e, s), e, None, 's')
HANG = [h for h in HANG if not any(math.dist(h.o, q) < .05 for q in K.NOHANG)]
for h in HANG:                                            # their legs on the back of the channel that passes under them
    if h.kind == 's' and axis(h.e) == 'z' and any(u[1] == 'x' and u[5] > 0 and abs(h.o[1] - u[2]) < .02 and u[3] < h.o[0] < u[4] for u in K.UNDER): h.d = (0, -1)
for ax, c, u, fd, out_ in K.HANGC:                        # ... and those that stand on the corners' channels themselves: on a line of their own
    e = Edge(); e.a, e.b = ((-104, c), (104, c)) if ax == 'x' else ((c, -104), (c, 104)); e.L = 208; e.t = (1, 0) if ax == 'x' else (0, 1); e.n = (0, out_) if ax == 'x' else (out_, 0); e.H = []; e.open = False
    h = hanger((u, c) if ax == 'x' else (c, u), e, e.t if fd > 0 else (-e.t[0], -e.t[1]), 's'); h.ps = 1; h.sq = 1
if __name__ == '__main__' and len(sys.argv) > 1 and sys.argv[1] == 'plan':
    json.dump([[h.o[0], h.o[1], h.kind] for h in HANG], open(sys.argv[2], 'w')); print(len(HANG), Counter(h.kind for h in HANG))

# ---------------------------------------------------------------- the pieces on an edge: T along it, N out of the walk
quads, obbs, panels = [], [], []
def pt(e, T, N): return (e.a[0] + e.t[0] * T + e.n[0] * N, e.a[1] + e.t[1] * T + e.n[1] * N)
def quad(e, T0, T1, N0, N1, y0, y1, tag, src, ma=0, mb=0):
    """a piece along an edge between N0 and N1; ma, mb: its ends' slopes (a mitre), T = T0 + ma N"""
    if axis(e) != 'd' and not ma and not mb:
        a, b = pt(e, T0, N0), pt(e, T1, N1); return add((a[0], y0, a[1]), (b[0], y1, b[1]), tag, src)
    q = [pt(e, T0 + ma * N0, N0), pt(e, T1 + mb * N0, N0), pt(e, T1 + mb * N1, N1), pt(e, T0 + ma * N1, N1)]
    quads.append([R(y0 - 302), R(y1 - 302), [[R(v) for v in p] for p in q], ix(TAGS, tag), ix(SRCS, src)])
def ebolt(e, T, N0, N1, y, src):
    """a bolt square to the edge's plane, head at N0, nut at N1"""
    a = pt(e, T, N0); s = 1 if N1 > N0 else -1; bolts.append([R(a[0]), R(y - 302), R(a[1]), 0 if abs(e.n[0]) > .5 else 2, int(round(s * (e.n[0] + e.n[1]))), round(abs(N1 - N0) / IN, 4), ix(SRCS, src)])
def tbolt(e, T0, T1, N, y, src):
    """a bolt along the edge"""
    a = pt(e, T0, N); s = 1 if T1 > T0 else -1; bolts.append([R(a[0]), R(y - 302), R(a[1]), 0 if abs(e.t[0]) > .5 else 2, int(round(s * (e.t[0] + e.t[1]))), round(abs(T1 - T0) / IN, 4), ix(SRCS, src)])
Tof = lambda e, p: (p[0] - e.a[0]) * e.t[0] + (p[1] - e.a[1]) * e.t[1]
for e in EDGES:
    e.pe = is_plat_end(e.a) and is_plat_end(e.b); e.H = []
for h in HANG:
    if h.kind == 's':
        if h.d is None: h.d = (abs(h.e.t[0]), abs(h.e.t[1]))
        h.th = (.5 if h.dA else .25) * IN; h.w = (3 if h.dA or h.sq else 2.5) * IN; h.sg = 1 if h.d[0] * h.e.t[0] + h.d[1] * h.e.t[1] > 0 else -1
        T = Tof(h.e, h.o); h.legs = [(h.e, T, h.sg)]; h.T = T
    elif h.kind == 'in': h.th = Q; h.w = 3 * IN; h.legs = [(h.e, h.e.L, -1), (h.e2, 0, 1)]
    else: h.th = Q; h.w = 3 * IN; h.legs = [(h.e, h.e.L + Q, -1), (h.e2, -Q, 1)]
def leg_on(h, e): return next((T, sg) for f, T, sg in h.legs if f is e)
for h in HANG:
    for e, T, sg in h.legs: e.H.append(h)
for e in EDGES: e.H.sort(key=lambda h: leg_on(h, e)[0])
# ---------------------------------------------------------------- the hangers' tops (A-AB-272)
MB = []                                                   # Floor 7's steel as boxes (El)
for m in J['members']:
    (x0, z0), (x1, z1) = m['a'], m['b']; sh = SH[m['shape']]; top, bot = m['top'], m['top'] - sh['d'] * IN; w, f, t = sh['bf'] / 2 * IN, sh['tf'] * IN, sh['tw'] / 2 * IN
    alx = abs(z1 - z0) < .05
    if not alx and abs(x1 - x0) > .05: continue
    if m['shape'].startswith('BX'): L = [(-w, w, bot, top)]
    elif 'CH' in m['shape']: k = m.get('back') or 1; L = [(-w, w, top - f, top), (-w, w, bot, bot + f), tuple(sorted((k * w, k * (w - 2 * t)))) + (bot, top)]
    else: L = [(-w, w, top - f, top), (-w, w, bot, bot + f), (-t, t, bot, top)]
    for u0, u1, y0, y1 in L:
        MB.append((min(x0, x1), y0, z0 + u0, max(x0, x1), y1, z0 + u1) if alx else (x0 + u0, y0, min(z0, z1), x0 + u1, y1, max(z0, z1)))
MB0 = list(MB)
for q in J['conn_parts']: MB.append((q['lo'][0], q['lo'][1], q['lo'][2], q['hi'][0], q['hi'][1], q['hi'][2]))
NM = len(MB)
def inpoly(p, x, y):
    c = False
    for a, b in zip(p, p[1:] + p[:1]):
        if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]: c = not c
    return c
for q in J['skew']['flats']:                              # what runs at an angle (the wall trusses, the column struts), in small boxes
    if q['e1'] < 384 or q['e0'] > 389.8: continue
    us, vs = [a for a, _ in q['pts']], [b for _, b in q['pts']]; ni, nj = math.ceil((max(us) - min(us)) / .12), math.ceil((max(vs) - min(vs)) / .12); si, sj = (max(us) - min(us)) / ni, (max(vs) - min(vs)) / nj; ew = lambda c, s: abs(c) * si / 2 + abs(s) * sj / 2
    for i in range(ni):
        for j in range(nj):
            a, b = min(us) + (i + .5) * si, min(vs) + (j + .5) * sj
            if inpoly([tuple(t) for t in q['pts']], a, b): x, z = q['o'][0] + q['u'][0] * a - q['u'][1] * b, q['o'][1] + q['u'][1] * a + q['u'][0] * b; wx, wz = ew(*q['u']), ew(q['u'][1], q['u'][0]); MB.append((x - wx, q['e0'], z - wz, x + wx, q['e1'], z + wz))
for q in J['skew']['plates']:
    ys = [b for _, b in q['pts']]; us = [a for a, _ in q['pts']]; st = .1
    if max(ys) < 384 or min(ys) > 389.8: continue
    n_ = int((max(us) - min(us)) / st) + 1
    for i in range(n_):
        a = min(us) + (max(us) - min(us)) * (i + .5) / n_; x, z = q['o'][0] + q['u'][0] * a, q['o'][1] + q['u'][1] * a; t = q['t'] / 2; w = (max(us) - min(us)) / n_ / 2
        yy = [y for k in range(24) for y in [min(ys) + (max(ys) - min(ys)) * (k + .5) / 24] if inpoly([tuple(t_) for t_ in q['pts']], a, y)]
        if yy: MB.append((x - abs(q['u'][0]) * w - abs(q['u'][1]) * t, min(yy) - .03, z - abs(q['u'][1]) * w - abs(q['u'][0]) * t, x + abs(q['u'][0]) * w + abs(q['u'][1]) * t, max(yy) + .03, z + abs(q['u'][1]) * w + abs(q['u'][0]) * t))
for q in J['bolts']:
    p, r = q['p'], q['d'] * IN * .95; c = sorted((q['c0'], q['c1'])); c = (c[0] - q['d'] * IN * .95, c[1] + q['d'] * IN * 1.2)
    MB.append((c[0], p[0] - r, p[1] - r, c[1], p[0] + r, p[1] + r) if q['ax'] == 0 else (p[0] - r, c[0], p[1] - r, p[0] + r, c[1], p[1] + r) if q['ax'] == 1 else (p[0] - r, p[1] - r, c[0], p[0] + r, p[1] + r, c[1]))
for q in J['skew']['bolts']:
    r = q['d'] * IN * .95; a = [q['p'][k] - q['a'][k] * q['d'] * IN for k in range(3)]; b = [q['p'][k] + q['a'][k] * (q['grip'] + q['d'] * IN * 1.2) for k in range(3)]
    MB.append(tuple(min(a[k], b[k]) - (r if abs(q['a'][k]) < .99 else 0) for k in range(3)) + tuple(max(a[k], b[k]) + (r if abs(q['a'][k]) < .99 else 0) for k in range(3)))
MB = [b for b in MB if b[1] < 389.8 and b[4] > 381]
CONN0 = sum(1 for b in MB0 if b[1] < 389.8 and b[4] > 381)
GR = {}
for i, b in enumerate(MB):
    for gx in range(int((b[0] + 110) // 4), int((b[3] + 110) // 4) + 1):
        for gz in range(int((b[2] + 110) // 4), int((b[5] + 110) // 4) + 1): GR.setdefault((gx, gz), []).append(i)
def hit(b, tol=.004):
    out = set()
    for gx in range(int((b[0] + 110) // 4), int((b[3] + 110) // 4) + 1):
        for gz in range(int((b[2] + 110) // 4), int((b[5] + 110) // 4) + 1):
            for i in GR.get((gx, gz), ()):
                m = MB[i]
                if all(b[k] < m[k + 3] - tol and m[k] < b[k + 3] - tol for k in range(3)): out.add(i)
    return out
OB = {}                                                   # what of the catwalk itself is already up: (box, owner)
def cells(b): return [(gx, gz) for gx in range(int((b[0] + 110) // 4), int((b[3] + 110) // 4) + 1) for gz in range(int((b[2] + 110) // 4), int((b[5] + 110) // 4) + 1)]
def put(b, own):
    for c in cells(b): OB.setdefault(c, []).append((b, own))
def who(b, own, tol=.004): return [(o if isinstance(o, tuple) else next(([round(v, 2) for v in h.o], h.kind) for h in HANG if id(h) == o)) for c in cells(b) for m, o in OB.get(c, ()) if o != own and all(b[k] < m[k + 3] - tol and m[k] < b[k + 3] - tol for k in range(3))]
def own_hit(b, own, tol=.004):
    return len({id(m) for c in cells(b) for m, o in OB.get(c, ()) if o != own and all(b[k] < m[k + 3] - tol and m[k] < b[k + 3] - tol for k in range(3))})
def bx(p, q, y0, y1): return (min(p[0], q[0]), y0, min(p[1], q[1]), max(p[0], q[0]), y1, max(p[1], q[1]))
def hboxes(h, y0, y1):
    if h.kind == 's':
        e, T, sg = h.legs[0]; return [bx(pt(e, T, 0), pt(e, T + sg * h.w, h.th), y0, y1), bx(pt(e, T, h.th), pt(e, T + sg * h.th, 3 * IN), y0, y1)]
    e, T, _ = h.legs[0]; f, U, _ = h.legs[1]
    return [bx(pt(e, T, 0), pt(e, T - 3 * IN, Q), y0, y1), bx(pt(f, U + (Q if h.kind == 'in' else Q), 0), pt(f, U + 3 * IN, Q), y0, y1)]
def planes(h, ax):
    """the contact with an angle along ax: its back's plane c, the side the angle's body is on, the leg's extent along ax and the bolts' place"""
    out = []
    for e, T, sg in h.legs:
        if axis(e) == ax:
            a, b = pt(e, T, 0), pt(e, T + sg * h.w, 0); i = 0 if ax == 'x' else 1
            g = pt(e, T + sg * 1.75 * IN * (h.w / (3 * IN) if h.w < 2.9 * IN else 1), 0)
            sn = e.n[1] if ax == 'x' else e.n[0]
            if h.kind == 'out': out.append((line(e) + sn * Q, sn, min(a[i], b[i]), max(a[i], b[i]), g[i], None)); c_ = pt(e, T - sg * 0 + sg * Q, 0)[i]; out.append((line(e), -sn, min(a[i], b[i]), max(a[i], b[i]), g[i], (c_, 1 if g[i] > c_ else -1))); continue
            out.append((line(e), -sn, min(a[i], b[i]), max(a[i], b[i]), g[i], None))
    if h.kind == 's' and axis(h.e) != ax:
        e = h.e; i = 0 if ax == 'x' else 1; a, b = pt(e, h.T, 0), pt(e, h.T, 3 * IN); c = a[1 - i]; g = pt(e, h.T, 1.75 * IN)
        out.append((c, -(h.d[1] if ax == 'x' else h.d[0]), min(a[i], b[i]), max(a[i], b[i]), g[i], None))
    return out
def typical(h):
    for e, T, sg in h.legs:
        if axis(e) == 'd': continue
        i = 0 if axis(e) == 'x' else 1; o = pt(e, T, 0); dd = sg * (e.t[0] + e.t[1])
        for q in crossing(axis(e), line(e), o[i] - .3, o[i] + .3):
            if not q['chan'] or abs(q['bot'] - 388.896) > .02: continue
            web = q['mid'] + q['chan'] * SH[q['sh']]['bf'] / 2 * IN; g = (o[i] - web) * dd
            if q['chan'] == round(dd) and -.006 < g < 2.6 * IN: return e, T, sg, g
    return None
def inhole(q, ax, n0, n1, y0, y1):
    """does a piece on the web of beam q (n0 to n1 along the beam) stand over one of the web's round holes?"""
    i = 1 if ax == 'x' else 0
    for m in J['members']:
        if m['no'] != q['no'] or m['shape'] != q['sh'] or abs(m['a'][1 - i] - q['p']) > .6: continue
        for h_ in m.get('holes') or []:
            u = m['a'][i] + (h_['t'] if m['b'][i] > m['a'][i] else -h_['t']); v = m['top'] + h_['y']
            if math.hypot(u - min(max(u, min(n0, n1)), max(n0, n1)), v - min(max(v, y0), y1)) < h_['r'] + .5 * IN: return True
    return False
class Opt: pass
def options(h, ax, kind):
    for c, side, u0, u1, g, lim in planes(h, ax):
        if lim: u0, u1 = (lim[0], u1) if lim[1] > 0 else (u0, lim[0])               # (inside the corner's angle: it starts at the angle's other leg)
        B = crossing(ax, c + side * .06, u0 - 9, u1 + 9); o = Opt(); o.ax, o.c, o.side, o.kind, o.g, o.h = ax, c, side, min(kind, 2), g, h; one = kind in (3, 4, 5); half = kind - 4 if kind in (4, 5) else None; cant = kind in (6, 7); low = kind == 7; kind = min(kind, 2)       # (3: a short one under the one beam the hanger stands at)
        if kind == 1:
            B = [q for q in B if not q['chan']]; lo = [q for q in B if q['p'] + q['bf'] / 2 < u0 - .01]; hi = [q for q in B if q['p'] - q['bf'] / 2 > u1 + .01]
            if not lo or not hi or any(q['p'] + q['bf'] / 2 >= u0 - .01 and q['p'] - q['bf'] / 2 <= u1 + .01 for q in B): continue
            S = [lo[-1], hi[0]]; o.e = max(q['btf'] for q in S); o.y0, o.y1 = o.e, o.e + 5 * IN
        else:
            on_ = [q for q in B if q['p'] + q['bf'] / 2 >= u0 - .01 and q['p'] - q['bf'] / 2 <= u1 + .01]; lo = [q for q in B if q['p'] < u0 and q not in on_]; hi = [q for q in B if q['p'] > u1 and q not in on_]
            if cant:                                      # hung beside one beam, welded under its flange: the next one is too high or in the way
                nb = [q for q in B if (low or not q['chan'] or h.o[0] < -94 and h.o[1] < -99) and max(q['p'] - q['bf'] / 2 - u1, u0 - q['p'] - q['bf'] / 2) < 1.4]; lo, hi, on_ = [], [], sorted(nb, key=lambda q: abs(q['p'] - (u0 + u1) / 2))[:1]
                if not nb: continue
            S = on_ if one or cant else lo[-1:] + on_ + hi[:1]
            if not on_ and (one or cant or len(S) < 2): continue
            o.e = max(q['bot'] for q in S); near_ = [q for q in S if q['bot'] > o.e - 1.1 * IN]; o.e = min(q['bot'] for q in near_); o.y0, o.y1 = o.e - 5 * IN, o.e
        o.S = []; ok = True
        for q in S:
            topf = next(m['top'] for m in J['members'] if m['no'] == q['no'] and m['shape'] == q['sh']) if q['no'] else 389.2292
            if kind == 1 and abs(q['btf'] - o.e) < .021: md = 'flange'
            elif kind == 2 and q['bot'] >= o.e - 1e-6: md = 'under'
            elif q['btf'] < o.y0 + .001 and o.y1 < topf - SH[q['sh']]['tf'] * IN - .02 and not q['chan']: md = 'clip'
            else: md = None
            if md: o.S.append((q, md))
            elif q in lo[-1:] + hi[:1] and kind == 2 and any(m == 'under' for _, m in o.S) or kind == 2: pass
            else: ok = False
        if not ok or not o.S: continue
        ends = []
        for q, md in o.S:
            w = q['tw'] / 2; k = 1 if q['p'] > (u0 + u1) / 2 else -1
            if md == 'under': ends.append((q['p'] - q['bf'] / 2 - 2 * IN, q['p'] + q['bf'] / 2 + 2 * IN))
            else: v = q['p'] - k * (w + (1.25 if md == 'flange' else .5) * IN); ends.append((v, v))
        o.lo, o.hi = min([v[0] for v in ends] + [u0 - IN]), max([v[1] for v in ends] + [u1 + IN])
        if half is not None: o.lo, o.hi = (max(o.lo, o.S[0][0]['p'] + .8 * IN), o.hi) if half else (o.lo, min(o.hi, o.S[0][0]['p'] - .8 * IN))        # (a gusset or a stiffener stands under the web)
        for q, md in o.S:                                 # it cannot run through a web it stops at
            if md != 'under':
                if q['p'] > (u0 + u1) / 2: o.hi = min(o.hi, ends[o.S.index((q, md))][0])
                else: o.lo = max(o.lo, ends[o.S.index((q, md))][0])
        if lim:
            if lim[1] > 0: o.lo = max(o.lo, lim[0])
            else: o.hi = min(o.hi, lim[0])
            o.S = [t for t in o.S if o.lo - t[0]['bf'] / 2 - .02 < t[0]['p'] < o.hi + t[0]['bf'] / 2 + .02]
            if not o.S: continue
        if o.lo > u0 + 1e-6 or o.hi < u1 - 1e-6: continue
        o.low = 0
        if low:                                           # hung under what is under the beam there: a strut's gusset, the wall truss
            a = (o.lo, c) if ax == 'x' else (c, o.lo); b = (o.hi, c + side * 3 * IN) if ax == 'x' else (c + side * 3 * IN, o.hi); m_ = [MB[i_][1] for i_ in hit(bx(a, b, o.y0 - 2 * IN, o.y1))]
            if os.environ.get('WHY') and h in NOTOP: print('       low', ax, round(o.e, 3), sorted(round(v, 2) for v in m_)[:6])
            if not m_ or o.e - min(m_) > 1.6: continue
            o.e = min(m_); o.y0, o.y1 = o.e - 5 * IN, o.e; o.low = 1
        o.cant = max(0, u0 - max(q['p'] for q, _ in o.S), min(q['p'] for q, _ in o.S) - u1)
        if len(o.S) < 2 and o.cant > (1.8 if cant else .5): continue
        a = (o.lo, c) if ax == 'x' else (c, o.lo); b = (o.hi, c + side * 3 * IN) if ax == 'x' else (c + side * 3 * IN, o.hi); m = (o.hi, c + side * Q) if ax == 'x' else (c + side * Q, o.hi)
        o.top = o.y1 - (.25 * IN if kind == 2 else 0)
        key = (ax, round(c, 2), side, kind); o.key = key; ab = [bx(a, m, o.y0, o.y1), bx(a, b, *((o.y0, o.y0 + Q) if kind == 1 else (o.y1 - Q, o.y1)))]; o.boxes = ab
        gb = (g - .055, c - side * h.th) ; ge = (g + .055, c - side * (h.th + .075)); gb, ge = (gb, ge) if ax == 'x' else (gb[::-1], ge[::-1]); o.nut = bx(gb, ge, o.y0 + .05, o.y1 - .05)
        o.own = sum(own_hit(q_, key) for q_ in ab) + own_hit(o.nut, id(h)) + sum(own_hit(q_, id(h)) for q_ in hboxes(h, 386.6, o.top)); o.cope = 0
        if lim and all(k_ == key for q_ in hboxes(h, 386.6, o.top) for k_ in who(q_, id(h))): o.cope = 1; o.own -= sum(own_hit(q_, id(h)) for q_ in hboxes(h, 386.6, o.top))        # (the neighbour's angle in the same line runs over its other leg: coped)
        o.bad = o.own + len(hit(bx(a, m, o.y0, o.y1))) + len(hit(bx(a, b, *((o.y0, o.y0 + Q) if kind == 1 else (o.y1 - Q, o.y1))))) + sum(len(hit(b_)) for b_ in hboxes(h, 382, o.top))
        cl = 0
        for q, md in o.S:
            if md != 'clip': continue
            sd = -1 if q['p'] > (u0 + u1) / 2 else 1; w = q['p'] + sd * q['tw'] / 2; L_ = sorted((w, w + sd * 4 * IN)); best_ = []
            for n_ in ((-3 * IN, 0), (Q, 3 * IN + Q)):
                a, b = (L_[0], c + side * n_[0]), (L_[1], c + side * n_[1]); a, b = (a, b) if ax == 'x' else (a[::-1], b[::-1]); a2, b2 = (sorted((w, w + sd * 5 / 16 * IN))[0], c + side * n_[0]), (sorted((w, w + sd * 5 / 16 * IN))[1], c + side * n_[1]); a2, b2 = (a2, b2) if ax == 'x' else (a2[::-1], b2[::-1])
                f_ = sorted((c + side * (-5 / 16 * IN if n_[0] < 0 else Q), c + side * (0 if n_[0] < 0 else Q + 5 / 16 * IN))); a1, b1 = (L_[0], f_[0]), (L_[1], f_[1]); a1, b1 = (a1, b1) if ax == 'x' else (a1[::-1], b1[::-1])
                best_.append((3 if inhole(q, ax, c + side * n_[0], c + side * n_[1], o.y0, o.y1) else 0) + len(hit(bx(a2, b2, o.y0 + .02, o.y1 - .02), .008)) + len(hit(bx(a1, b1, o.y0 + .02, o.y1 - .02), .008)))
            cl += min(best_); q.setdefault('clipside', {})[(ax, round(c, 2), side, kind)] = 0 if best_[0] <= best_[1] else 1
        o.bad += cl
        yield o
def region(h):
    x, z = map(abs, h.o)
    if 74 < x < 93 and z < 3: return [('x', 2), ('z', 1), ('z', 2), ('x', 1)]
    if x > 97 or z > 97: ax = 'z' if x > 97 and z < 94.6 else 'x'; inner = (x if ax == 'z' else z) < 98.5; return [(ax, k) for k in ((2, 1) if inner else (1, 2))] + [('x' if ax == 'z' else 'z', k) for k in (2, 1)]
    if 44.8 < z < 47.2 and x < 76.7: return [('z', 2), ('x', 2), ('x', 1), ('z', 1)]
    if z > 43.5: return [('x', 1), ('x', 2), ('z', 2), ('z', 1)]
    if 70.9 < x < 73.2: return [('x', 2), ('x', 1), ('z', 2), ('z', 1)]
    return [('z', 1), ('z', 2), ('x', 2), ('x', 1)]
NOTOP = []; FIRST = []
for ROUND in range(6):
    OB.clear(); NOTOP = []
    for h in HANG:
        h.col = hboxes(h, 382, 386.6)
        for b in h.col: put(b, id(h))
    for h in HANG:
        h.typ_ = None if h.dA else typical(h); h.opt = None
        if not h.typ_: continue
        e, T, sg, g = h.typ_; w = T - sg * g; sn = 1 if h.kind == 'out' else -1; cb = bx(pt(e, w, 0), pt(e, T + sg * h.w, sn * 5 / 16 * IN + (Q if sn > 0 else 0)), 388.94, 389.18); cb2 = bx(pt(e, w, 0), pt(e, w + sg * 5 / 16 * IN, sn * 2.3 * IN), 388.94, 389.18)
        if any(hit(b) for b in hboxes(h, 382, 388.89)) or any({i for i in hit(b) if i >= CONN0} for b in hboxes(h, 388.8, 389.2) + [cb, cb2]): h.typ_ = None; continue
        h.top = 389.2
        for b in hboxes(h, 382, 389.2): put(b, id(h))
    for h in FIRST + [h for h in HANG if h not in FIRST]:
        if h.typ_: continue
        best = None
        for ax, k in region(h) + [(a, k) for k in (3, 4, 5, 6, 7) for a in ('xz' if abs(h.o[1]) > 43.5 or abs(h.o[0]) < 97 and abs(h.o[0]) > 90 else 'zx')]:
            for o in options(h, ax, k):
                if best is None or o.bad < best.bad: best = o
            if best and best.bad == 0: break
        if not best: NOTOP.append(h); h.top = 389; continue
        h.opt = best; h.top = best.top
        for b in best.boxes: put(b, best.key)
        put(best.nut, id(h))
        for b in hboxes(h, 386.6, h.top): put(b, id(h))
        if best.bad: NOTOP.append(h)
    if not NOTOP or ROUND == 5: break
    FIRST = NOTOP + [h for h in FIRST if h not in NOTOP]
if __name__ == '__main__':
    print(len(HANG), 'hangers;', Counter('typical' if h.typ_ else f'{h.opt.ax}{h.opt.kind}' if h.opt else 'none' for h in HANG), 'not clear:', len(NOTOP)); 
    for h in NOTOP[:60]: print('  ', [round(v, 2) for v in h.o], h.kind, h.opt and (h.opt.ax, h.opt.kind, h.opt.bad))
# ---------------------------------------------------------------- the auxiliary angles, put together
def abox(o, u0, u1, n0, n1, y0, y1, tag, src):
    """a box on an auxiliary angle: u along it, n from its back into its body"""
    a, b = (u0, o.c + o.side * n0), (u1, o.c + o.side * n1)
    if o.ax == 'z': a, b = a[::-1], b[::-1]
    add((a[0], y0, a[1]), (b[0], y1, b[1]), tag, src)
def abolt(o, u, n0, n1, y, src):
    p = (u, o.c + o.side * n0) if o.ax == 'x' else (o.c + o.side * n0, u); s = o.side * (1 if n1 > n0 else -1)
    bolts.append([R(p[0]), R(y - 302), R(p[1]), 2 if o.ax == 'x' else 0, s, round(abs(n1 - n0) / IN, 4), ix(SRCS, src)])
grp = {}
for h in HANG:
    if h.opt: grp.setdefault((h.opt.ax, round(h.opt.c, 2), h.opt.side, h.opt.kind), []).append(h.opt)
CH_ = []
for key, L in sorted(grp.items(), key=lambda t: str(t[0])):
    L.sort(key=lambda o: o.lo); cur = None
    for o in L:
        if cur and o.lo < cur.hi + .02 and abs(o.e - cur.e) < .06:
            cur.hi = max(cur.hi, o.hi); cur.e = min(cur.e, o.e); cur.hs.append(o); cur.S += [s for s in o.S if all(abs(s[0]['p'] - t[0]['p']) > .02 or s[1] != t[1] for t in cur.S)]
        else:
            if cur and o.lo < cur.hi + .02 and abs(o.e - cur.e) < 5 * IN: notes.append(f'two levels meet: {key} at {o.lo:.2f}: {cur.e:.3f} / {o.e:.3f}'); o.lo = cur.hi + .04 if min(x.g for x in [o]) > cur.hi + .2 else o.lo
            cur = Opt(); cur.__dict__.update(o.__dict__); cur.S = list(o.S); cur.hs = [o]; CH_.append(cur)
nsp = 0
for o in CH_:
    k = o.kind; y0, y1 = (o.e, o.e + 5 * IN) if k == 1 else (o.e - 5 * IN, o.e); o.y0, o.y1 = y0, y1
    for q in o.hs: q.h.top = y1 - (.25 * IN if k == 2 else 0); q.h.aux = o
    src = f'{S272}: auxiliary L 5 x 3 x 1/4, ' + ('welded under the steel that stands under the beam here (ASSUMED: detail 2 has no room)' if o.low else 'toed down, its ends on the beams\' bottom flanges, 1/4 weld (detail 1)' if k == 1 else 'toed up, welded 1/4 - 3 each side under the beams\' bottom flanges (detail 2)')
    pcs, a = [], o.lo
    if o.hi - o.lo > 14 + 8 * IN:                         # detail 2: the splice 8" from a beam's web, no piece over 14'-8"
        ps = sorted(q['p'] + q['tw'] / 2 for q, m in o.S if m == 'under')
        while o.hi - a > 14 + 8 * IN:
            c = None
            for p in reversed(ps):
                for v in (p + 8 * IN, p + 10 * IN, p + 12 * IN, p + 14 * IN, p - 9 * IN, p - 11 * IN, p - 13 * IN, p - 15 * IN):
                    if a + 2 < v < min(a + 14 + 8 * IN, o.hi - 1.5) and all(abs(x.g - v) > 7 * IN for x in o.hs) and all(abs(q_['p'] - v) > .8 for q_, m_ in o.S if m_ != 'under'): c = v; break
                if c: break
            if not c and o.hi - a < 15.5: break                                            # (a few inches over)
            if not c: notes.append(f'no place for a splice: {o.ax} {o.c:.2f} from {a:.1f}'); break
            pcs.append((a, c)); a = c + .5 * IN; nsp += 1; sp = f'{S272}: detail 2: splice PL 5 x 3/8 x 6 1/2", welded to one length, 2 bolts in the other'
            abox(o, c - 3 * IN, c + 3.5 * IN, -3 / 8 * IN, 0, y0, y1, 'splice', sp)
            for y in (y1 - 1.75 * IN, y1 - 3.75 * IN): abolt(o, c + 1.75 * IN, -3 / 8 * IN, Q, y, f'{sp}; {BT}')
    pcs.append((a, o.hi)); o.pcs = pcs
    for a, b in pcs:
        abox(o, a, b, 0, Q, y0, y1, 'aux', src); abox(o, a, b, Q, 3 * IN, *((y0, y0 + Q) if k == 1 else (y1 - Q, y1)), 'aux', src)
    for q, m in o.S:
        if m == 'under' and q['bot'] - o.e > .004 and not o.low: abox(o, q['p'] - q['bf'] / 2 + .02, q['p'] + q['bf'] / 2 - .02, 0, 3 * IN, o.e, q['bot'], 'fill', f'{S272}: filler between the auxiliary angle and beam {q["no"] or q["sh"]}\'s underside (ASSUMED: the beams\' undersides differ)')
        if m == 'flange' and o.e - q['btf'] > .004: abox(o, *sorted((q['p'] + (1 if q['p'] < (o.lo + o.hi) / 2 else -1) * (q['tw'] / 2 + 1.5 * IN), q['p'] + (1 if q['p'] < (o.lo + o.hi) / 2 else -1) * q['bf'] / 2)), 0, 3 * IN, q['btf'], o.e, 'fill', f'{S272}: filler on beam {q["no"]}\'s flange (ASSUMED)')
        if m != 'clip': continue
        for end, sd in ((o.hi, -1), (o.lo, 1)):           # details 3 and 4
            w = q['p'] + sd * q['tw'] / 2
            if abs(end - w) > .06: continue
            t = 5 / 16 * IN; cs = f'{S272}: detail {3 if k == 1 else 4}: clip L 4 x 3 x 5/16 x 0\'-5" welded to beam {q["no"] or q["sh"]}\'s web, 2 bolts, slotted holes'
            near_ = any(abs(x.g - w) < 5.5 * IN for x in o.hs) or q.get('clipside', {}).get((o.ax, round(o.c, 2), o.side, o.kind)) == 1; lo_, hi_ = (y0, y1) if not near_ else (y0 + Q, y1) if k == 1 else (y0, y1 - Q)
            holes_ = [inhole(q, o.ax, o.c + o.side * v0, o.c + o.side * v1, lo_, hi_) for v0, v1 in ((-3 * IN, 0), (Q, 3 * IN + Q))]
            if any(holes_): notes.append(f'clip by a web hole: beam {q["no"]} {o.ax} {o.c:.2f}, sides {holes_}, on the {"other" if near_ else "near"} one')
            n = (-t, 0) if not near_ else (Q, Q + t); m_ = (-3 * IN, -t) if not near_ else (Q + t, Q + 3 * IN)
            abox(o, *sorted((w, w + sd * 4 * IN)), *n, lo_, hi_, 'clip', cs); abox(o, *sorted((w, w + sd * t)), *m_, lo_, hi_, 'clip', cs)
            for y in ((y0 + 1.75 * IN, y0 + 3.75 * IN) if k == 1 else (y1 - 1.75 * IN, y1 - 3.75 * IN)): abolt(o, w + sd * 2.25 * IN, *((-t, Q) if not near_ else (Q + t, 0)), y, f'{cs}; {BT}')
    for x in o.hs:
        for y in ((y0 + 1.75 * IN, y0 + 3.75 * IN) if k == 1 else (y1 - 1.75 * IN, y1 - 3.75 * IN)): abolt(o, x.g, Q, -x.h.th, y, f'{S272}: hanger to the auxiliary angle, 2 bolts 2" apart, 1 3/4" gauge; {BT}')
# ---------------------------------------------------------------- the channels at the catwalk's level
CD = {'4CH5.4': (4, 1.58, .296, .18), '6CH8.2': (6, 1.92, .343, .2), '6CH10.5': (6, 2.034, .343, .314)}; CH4 = []
UC = []                                                   # those under the stringers from hanger to hanger: (ax, c, a, b, the flanges' side, bf, box)
def chan(sh, ax, c, a, b, k, src, cope=None):
    """a channel under the stringers: its back at c, its flanges toward k; cope: the web of the channel it runs up to at b"""
    d, bf, tf, tw = (v * IN for v in CD[sh]); y1 = ST0; y0 = y1 - d
    bxs = lambda n0, n1, e0, e1, u, v: add((u, e0, c + k * n0), (v, e1, c + k * n1), 'chan', src) if ax == 'x' else add((c + k * n0, e0, u), (c + k * n1, e1, v), 'chan', src)
    f = b if not cope else cope - bf - IN / 16
    bxs(0, tw, y0, y1, a, f); bxs(tw, bf, y0, y0 + tf, a, f); bxs(tw, bf, y1 - tf, y1, a, f)
    if cope: bxs(0, tw, y0 + tf, y1 - tf, f, cope - tw)   # (its web coped in between the other one's flanges, up to its web)
    return bf, tw
for sh, ax, c, a, b, k, meet in K.UNDER:
    a, b = sorted((a, b)) if not meet else (a, b)
    src = f'{S271}: {sh.replace("CH", "[")}, across under the stringers from hanger to hanger (its height by the sheet\'s line over both stringers: the ties\' place, ASSUMED)'
    bf, tw = chan(sh, ax, c, a, b, k, src, b if meet else None)
    q = (min(a, b), max(a, b), min(c, c + k * bf), max(c, c + k * bf)); UC.append((ax, c, min(a, b), max(a, b), k, tw, (q[0], ST0 - 6 * IN, q[2], q[1], ST0, q[3]) if ax == 'x' else (q[2], ST0 - 6 * IN, q[0], q[3], ST0, q[1])))
    if ax == 'x': CH4.append((c, a, b))
for sh, ax, c, a, b in K.CHAN:
    c, a, b = P(c), P(a), P(b); d, bf, tf, tw = (v * IN for v in CD[sh]); y0 = ST0 - d; y1 = ST0
    if ax == 'x': CH4.append((c, a, b))
    cr = sorted(v[0] for v in CH4 if a - .1 <= v[0] <= b + .1 and v[1] - .1 < c < v[2] + .1) if ax == 'z' else []
    src = f'{S271}: {sh.replace("CH", "[")} at the catwalk\'s level round the crossed bay (under the stringers in the tie\'s place); its level ASSUMED'
    for n0, n1, e0, e1 in ((0, tw, y0, y1), (tw, bf, y0, y0 + tf), (tw, bf, y1 - tf, y1)):
        if ax == 'x': add((a, e0, c - n0), (b, e1, c - n1), 'chan', src); continue
        L_ = cr + ([b + bf] if not cr or cr[-1] < b - .1 else [])
        for u, v in zip(L_, L_[1:]): add((c - n0, e0, u), (c - n1, e1, v - bf), 'chan', src)
        if not n0:                                        # its web coped in between the flanges, up to the other channel's web
            for v in L_[1:]:
                if v in cr: add((c, y0 + tf, v - bf), (c - tw, y1 - tf, v - tw), 'chan', src)
# where a hanger's leg lies on such a channel's back: the leg goes down to it, two bolts
FEET = {}
for h in HANG:
    for ax, c, a, b, k, tw, bx_ in UC:
        i = 0 if ax == 'x' else 1
        if abs(h.o[1 - i] - c) > .02 or not a - .02 < h.o[i] < b + .02: continue
        h.uc = 1
        for e, T, sg in h.legs:
            if axis(e) == ax:                             # the flat leg along the channel
                p, q = pt(e, T, 0), pt(e, T + sg * h.w, h.th); g = pt(e, T + sg * (1.75 if h.w > 2.9 * IN else 1.5) * IN, 0)[i]; n_ = e.n[1 - i]
            elif h.kind == 's':                           # its outstanding leg
                p, q = pt(e, T, 0), pt(e, T + sg * h.th, 3 * IN); g = pt(e, T, 1.75 * IN)[i]; n_ = sg * e.t[1 - i]
            else: continue
            if n_ * k > 0: notes.append(f'hanger {h.o} on the channel\'s flange side: {ax} {c:.2f}'); continue
            FEET.setdefault(id(h), []).append((bx(p, q, ST0 - 5.5 * IN, ST0), ax, c, g, -k, tw))
print(len(UC), 'channels under the walks,', len(FEET), 'hangers on them') if __name__ == '__main__' else None
# ---------------------------------------------------------------- the braced bays
def inbay(e, a, b):
    """hangers of edge e nearest to the bay's two ends"""
    return min(e.H, key=lambda h: abs(leg_on(h, e)[0] - a)), min(e.H, key=lambda h: abs(leg_on(h, e)[0] - b))
BAYS = []
served = set()
for ax, lines, bs in K.BRACE:
    for e in EDGES:
        if axis(e) != ax or not e.H or min(abs(line(e) - P(v)) for v in lines) > .02: continue
        for lo, hi in bs:
            i = 0 if ax == 'x' else 1; s = e.t[i]; a, b = sorted(((lo - e.a[i]) * s, (hi - e.a[i]) * s)); A, B = inbay(e, a, b)
            if A is B or abs(leg_on(A, e)[0] - a) > .45 or abs(leg_on(B, e)[0] - b) > .45: continue
            served.add((ax, round(line(e), 1), lo)); BAYS.append((e, A, B))
for ax, l_, bs in K.BRACE1:                               # v2.12.8: those drawn on one line
    for lo, hi in bs:
        done_ = 0
        for e in EDGES:
            i = 0 if ax == 'x' else 1
            if axis(e) != ax or not e.H or abs(line(e) - P(l_)) > .02 or not min(e.a[i], e.b[i]) - .1 < (lo + hi) / 2 < max(e.a[i], e.b[i]) + .1: continue
            s = e.t[i]; a, b = sorted(((lo - e.a[i]) * s, (hi - e.a[i]) * s)); A, B = inbay(e, a, b)
            if A is B or abs(leg_on(A, e)[0] - a) > .5 or abs(leg_on(B, e)[0] - b) > .5: continue
            done_ = 1; BAYS.append((e, A, B))
        if not done_: notes.append(f'single brace {ax} {P(l_):.2f} {(lo, hi)}: no hangers there')
BAYS = [t for t in BAYS if not any(axis(t[0]) == u[0] and abs(line(t[0]) - P(u[1])) < .02 and all(abs(min(abs(h.o[0 if u[0] == 'x' else 1] - v) for v in u[2:])) < .3 for h in t[1:]) for u in K.UNBRACE)]
notes += [f'brace {ax} {P(v):.2f} {b}: no hangers there' for ax, L, bs in K.BRACE for v in L for b in bs if (ax, round(P(v), 1), b[0]) not in served]
NB = [P(v) for v in K.NOBRACE]
for e in EDGES:
    if axis(e) != 'z' or not e.H or min(abs(e.a[0] - v) for v in NB) < .02 and 44 < min(e.a[1], e.b[1]) and max(e.a[1], e.b[1]) < 61 or 8 < e.a[0] < 16 and 44 < min(e.a[1], e.b[1]) and max(e.a[1], e.b[1]) < 61 or abs(e.a[0]) > 91.2 or 71 < abs(e.a[0]) < 73.2 or min(abs(e.a[0] - P(v)) for v in ((107, 4), (105, 4))) < .02: continue
    for z0 in (-97.58, 97.58, -47, 47):
        for h in (e.H[0], e.H[-1]):
            if abs(h.o[1] - z0) < .03:
                H = e.H if h is e.H[0] else e.H[::-1]; g = next((x for x in H[1:] if 3.5 < abs(x.o[1] - h.o[1]) < 7.2), None)
                if g: BAYS.append((e, g, h))              # the gusset on the stub's own hanger, the brace up toward the walk
seen = set(); BAYS = [b for b in BAYS if not ((id(b[0]), id(b[1]), id(b[2])) in seen or seen.add((id(b[0]), id(b[1]), id(b[2]))))]
GUS = {}; BB = []
def hull(p):
    p = sorted(set(p)); 
    def half(q):
        o = []
        for v in q:
            while len(o) > 1 and (o[-1][0] - o[-2][0]) * (v[1] - o[-2][1]) - (o[-1][1] - o[-2][1]) * (v[0] - o[-2][0]) <= 1e-9: o.pop()
            o.append(v)
        return o[:-1]
    return half(p) + half(p[::-1])
def obar(e, p, q, w, N0, N1, tag, src):
    """a flat bar from p to q (T, El) in an edge's plane, w wide"""
    L = math.dist(p, q); u = ((q[0] - p[0]) / L, (q[1] - p[1]) / L); m = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); c = pt(e, m[0], (N0 + N1) / 2)
    X = (e.t[0] * u[0], u[1], e.t[1] * u[0]); V = (-e.t[0] * u[1], u[0], -e.t[1] * u[1])
    obbs.append([[R(c[0]), R(m[1] - 302), R(c[1])], [R(L / 2), R(w / 2), R(abs(N1 - N0) / 2)], [round(v, 7) for v in X], [round(v, 7) for v in V], ix(TAGS, tag), ix(SRCS, src)])
def span(h, e): T, sg = leg_on(h, e); return tuple(sorted((T, T + sg * h.w)))
bw = 2.5 * IN; polys = []
def poly(e, pts, N0, N1, tag, src):
    c = pt(e, 0, (N0 + N1) / 2); polys.append([[R(c[0]), -302, R(c[1])], [R(e.t[0]), 0, R(e.t[1])], [[R(a), R(b)] for a, b in pts], R(N1 - N0), ix(TAGS, tag), ix(SRCS, src)])
sbr = f'{S271}: typical catwalk bracing: L 2 1/2 x 2 1/2 x 1/4'; sgu = f'{S271}: typical catwalk bracing: gusset PL 5/16 welded to the hanger, 2 bolts in each handrail and brace'
OB0 = dict(OB); OB = {}
for q in parts:
    if TAGS[q[6]] in ('aux', 'clip', 'splice'): put((q[0], q[1] + 302, q[2], q[3], q[4] + 302, q[5]), 'aux')
def clearbar(e, p, q, par):
    n = max(2, int(math.dist(p, q) / .15)); k = 0
    for i in range(n):
        t, y = p[0] + (q[0] - p[0]) * (i + .5) / n, p[1] + (q[1] - p[1]) * (i + .5) / n; b = bx(pt(e, t - .06, 0), pt(e, t + .06, 2.5 * IN), y - .12, y + .12); k += bool(hit(b, .01) or own_hit(b, 0, .01))
    sg_ = 1 if p[0] > q[0] else -1; b = bx(pt(e, q[0] - sg_ * .2, -5 / 16 * IN), pt(e, q[0] + sg_ * .7, 0), q[1] - .3, q[1] + .42)
    return k + (bool(hit(b, .01) or own_hit(b, 0, .01)) if not par else 0)
def par_side(x, e, B, F_):
    i = 0 if axis(e) == 'x' else 1; u_ = pt(e, sum(span(B, e)) / 2, 0)[i]; f_ = pt(e, sum(span(F_, e)) / 2, 0)[i]; v = u_ + (.62 if f_ > u_ else -.62)
    return any(a_ < min(u_, v) + .1 and b_ > max(u_, v) for a_, b_ in x.pcs)              # (its bolts, on the side the brace comes from)
def btop(e, B, F_):
    x = getattr(B, 'aux', None); m_ = sum(span(B, e)) / 2; u_ = pt(e, m_, 0)[0 if axis(e) == 'x' else 1]
    par_ = bool(x and x.ax == axis(e) and abs(x.c - line(e)) < .01 and any(a_ - .02 < u_ < b_ + .02 for a_, b_ in x.pcs) and par_side(x, e, B, F_))
    return par_, (B.aux.y0 + 2.6 * IN) if par_ else (min(B.aux.y0, B.top) if getattr(B, 'aux', None) else 388.88) - 4 * IN
best_ = []
for e, A, B in BAYS:
    c = []
    for i, (F_, G_) in enumerate(((A, B), (B, A))):
        par_, y = btop(e, G_, F_); f0, g0_ = sum(span(F_, e)) / 2, sum(span(G_, e)) / 2
        for dn in (0, .4, .8, 1.2, 1.6, 2, 2.4):
            if y - dn > 385.6: c.append((clearbar(e, (f0, RT), (g0_, y - dn), par_ and dn == 0) * 10 + dn + i * .3, i, F_, G_, par_ and dn == 0, y - dn))
    m = min(c, key=lambda t: t[:2]); best_.append((e, m[2], m[3], m[4], m[5]))
    if m[0] >= 10: notes.append(f'brace not clear: {axis(e)} {line(e):.2f} at {m[2].o}')
BAYS = [t[:3] for t in best_]
for e, A, B, par_, ytop in best_:
    a0, a1 = span(A, e); b0, b1 = span(B, e); s = 1 if b0 > a0 else -1; am, bm = (a0 + a1) / 2, (b0 + b1) / 2; wp = (am, RT - 1.5 * IN); cor = []
    lim0 = (a1 if s > 0 else a0) + s * .3 * IN; lim1 = (b0 if s > 0 else b1) - s * .3 * IN
    for up in (1, 0):
        band = (B.aux.y0 + .9 * IN, B.aux.y1 - .9 * IN) if up and par_ else (ST0 + .9 * IN, ST1 - .6 * IN) if not up else None; pick = None
        for dy in ((0,) if up and not par_ else [v * .4 * IN for v in range(-12, 16)]):
            tgt = (bm, ytop + dy) if up else (bm, ST0 + 1 * IN + dy)
            L = math.dist(wp, tgt); u = ((tgt[0] - wp[0]) / L, (tgt[1] - wp[1]) / L); v = (-u[1], u[0]); C4 = lambda r: [(wp[0] + u[0] * r + v[0] * k * bw / 2, wp[1] + u[1] * r + v[1] * k * bw / 2) for k in (1, -1)]
            ok0 = lambda r: all((c[0] - lim0) * s > 0 and (c[1] > RT + .3 * IN if up else c[1] < RT - 3.3 * IN) for c in C4(r))
            ok1 = lambda r: all((lim1 - c[0]) * s > 0 and (up or c[1] > ST0 + Q + .2 * IN) for c in C4(r))
            r0 = 0
            while not ok0(r0) and r0 < L: r0 += .01
            r1 = L + .5
            while not ok1(r1) and r1 > r0: r1 -= .01
            k = 1 if (v[1] > 0) == bool(up) else -1; ys = [wp[1] + u[1] * r - v[1] * k * .2 * IN for r in (r1 - 1.25 * IN, r1 - 3.25 * IN)]
            sc = 0 if band is None else sum(max(0, band[0] - y, y - band[1]) for y in ys) + abs(dy) * .001
            if pick is None or sc < pick[0]: pick = (sc, L, u, v, r0, r1)
        sc, L, u, v, r0, r1 = pick; inb = lambda y: band is None or band[0] - .03 * IN < y < band[1] + .03 * IN
        if r1 - r0 < 1.2: notes.append(f'brace too short at {A.o}'); continue
        at = lambda r, o=0: (wp[0] + u[0] * r + v[0] * o, wp[1] + u[1] * r + v[1] * o)
        if not up or par_: BB.append(sum(inb(at(r, -k * .2 * IN)[1]) for r in (r1 - 1.25 * IN, r1 - 3.25 * IN)))
        obar(e, at(r0), at(r1), bw, 0, Q, 'brace', sbr); k = 1 if (v[1] > 0) == bool(up) else -1; obar(e, at(r0, k * (bw - Q) / 2), at(r1, k * (bw - Q) / 2), Q, Q, bw, 'brace', sbr)
        cor += [at(r0 + 4.2 * IN, k_ * bw * .5) for k_ in (1, -1)]
        for r in (r0 + 1.25 * IN, r0 + 3.25 * IN): c = at(r, -k * .2 * IN); ebolt(e, c[0], -5 / 16 * IN, Q, c[1], f'{sgu}; {BT}')
        if up and not par_:
            sp = f'{S271}: PL 5/16 welded to the hanger under its cross angle, 2 bolts in the brace (ASSUMED: the detail shows the auxiliary angle along the catwalk)'
            q1 = [at(r1 - 4.2 * IN, k_ * bw * .5) for k_ in (1, -1)]; far = b1 if s > 0 else b0; near__ = b0 if s > 0 else b1; cb_ = {'T0': 0, 'T1': e.L}
            far = max(0, min(e.L, far)); y_ = ytop + 3.6 * IN
            poly(e, hull([(R(x), R(min(y, y_))) for x, y in q1 + [at(r1, bw / 2), at(r1, -bw / 2)]] + [(R(far), R(min(y_, ytop + 2 * IN))), (R(far), R(ytop - 2 * IN))]), -5 / 16 * IN, 0, 'gusset', sp)
            for r in (r1 - 1.25 * IN, r1 - 3.25 * IN): c = at(r, -k * .2 * IN); ebolt(e, c[0], -5 / 16 * IN, Q, c[1], f'{sp}; {BT}')
        elif up:
            for r in (r1 - 1.25 * IN, r1 - 3.25 * IN):
                c = at(r, -k * .2 * IN)
                if inb(c[1]): ebolt(e, c[0], -Q, Q, c[1], f'{sbr}, to the auxiliary angle; {BT}')
        else:
            for r in (r1 - 1.25 * IN, r1 - 3.25 * IN): c = at(r, -k * .2 * IN); inb(c[1]) and ebolt(e, c[0], -Q, Q, c[1], f'{sbr}, to the stringer; {BT}')
    GUS[id(A), id(e)] = cor
braced = {(id(e), id(h)) for e, A, B in BAYS for h in (A, B)}
# ---------------------------------------------------------------- the stringers, the hangers' feet, the handrails
sst = f'{S271}: stringer L 6 x 3 1/2 x 1/4'; srl = f'{S271}: handrail L 3 x 2 x 1/4, its top 3\'-4" over the grating'; stp = f'{S271}: handrail tie PL 2 1/2 x 1/4 welded 3/16 to the hanger, 2 bolts each side'
spl = f'{S271}: splice PL A 6 x 5/16 x 0\'-6", welded to one length, 2 bolts in the other'; NS = 0
hole_e = lambda e: all(K.HOLE['x0'] - .01 < p[0] < K.HOLE['x1'] + .01 and K.HOLE['z0'] - .01 < p[1] < K.HOLE['z1'] + .01 for p in (e.a, e.b))
STP = []                                                  # splices: for their ties
for e in EDGES:
    if e.open: continue
    tn = lambda f, g: math.tan(math.acos(max(-1, min(1, f.t[0] * g.t[0] + f.t[1] * g.t[1]))) / 2) * (1 if f.t[0] * g.n[0] + f.t[1] * g.n[1] > 0 else -1)
    ma = -tn(e.prev, e) if e.ca in ('out', 'mitre') else 0; mb = tn(e, e.next) if e.cb in ('out', 'mitre') else 0; T0, T1 = 0, e.L; rT0, rT1 = 0, e.L
    if e.prev.open or e.next.open: ma, mb = (0, mb) if e.prev.open else (ma, 0)
    if e.pe:                                              # a platform's end: the angle between its two stringers
        quad(e, Q, e.L - Q, -Q, 0, ST0 + Q, ST1, 'stringer', sst + ', the end angle'); quad(e, 3.5 * IN, e.L - 3.5 * IN, -3.5 * IN, -Q, ST0, GB, 'stringer', sst + ', the end angle'); continue
    for h in e.H:
        if getattr(h, 'plat', 0):
            v = h.T + h.sg * h.w; 
            if h.T < 0: T0 = min(h.T, v) - .5 * IN; ma = 0
            else: T1 = max(h.T, v) + .5 * IN; mb = 0
    # splices
    cuts = []; a = T0; br = [(min(leg_on(A, e)[0], leg_on(B, e)[0]), max(leg_on(A, e)[0], leg_on(B, e)[0])) for f, A, B in BAYS if f is e]
    while T1 - a > 20 and axis(e) != 'd':
        c = None
        for gd, h in [(1, h) for h in reversed(e.H)] + [(-1, h) for h in reversed(e.H)]:       # (on the hanger's other side where a braced bay is in the way)
            if h.kind != 's': continue
            v = h.T + h.sg * gd * 6.75 * IN
            if a + 5 < v < a + 20 and T1 - v > 3 and not any(p - .1 < v < q + .1 for p, q in br) and all(g is h or not span(g, e)[0] - .75 < v < span(g, e)[1] + .75 for g in e.H): c = (v, h, h.sg * gd); break
        if not c: notes.append(f'no splice: {axis(e)} {line(e):.2f} from {pt(e, a, 0)}'); break
        cuts.append(c); a = c[0]
    ends = [(T0, ma)] + [x for v, h, _ in cuts for x in ((v - .25 * IN, 0), (v + .25 * IN, 0))] + [(T1, mb)]
    for (a, m0), (b, m1) in zip(ends[::2], ends[1::2]):
        quad(e, a, b, -Q, 0, ST0, ST1, 'stringer', sst, m0, m1); quad(e, a, b, -3.5 * IN, -Q, ST0, GB, 'stringer', sst, m0, m1)
    for v, h, g in cuts:
        NS += 1; e0 = v - g * .25 * IN                                                    # the gap's edge by the hanger
        quad(e, *sorted((e0 - g * 3 * IN, e0 + g * 3 * IN)), 0, 5 / 16 * IN, ST0, ST1, 'splice', spl); STP.append((e, v, g))
        for y in (ST1 - 1.75 * IN, ST1 - 4.25 * IN): ebolt(e, v + g * 1.5 * IN, 5 / 16 * IN, -Q, y, f'{spl}; {BT}')
    # the handrail
    F = [(span(h, e), h) for h in e.H]; F.sort(key=lambda t: t[0][0]); gp = .5 * IN; pos = T0 if e.ca == 'mitre' or e.prev.open else None; rails = []
    for (a, b), h in F:
        if pos is not None and a - gp - pos > .02: rails.append([pos, a - gp])
        pos = b + gp
    if (e.cb == 'mitre' or e.next.open) and pos is not None: rails.append([pos, e.L])
    for a, b in rails:
        if b - a < .05: continue
        m0, m1 = (ma if e.ca == 'mitre' and a == T0 else 0), (mb if e.cb == 'mitre' and b == e.L else 0)
        quad(e, a, b, 0, Q, RT - 3 * IN, RT, 'rail', srl, m0, m1); quad(e, a, b, Q, 2 * IN, RT - Q, RT, 'rail', srl, m0, m1)
    prev_end = -9
    for j, ((a, b), h) in enumerate(F):
        g = GUS.get((id(h), id(e))); L0, L1 = a - 4.5 * IN, b + 4.5 * IN
        has = lambda t: any(p - .001 < t < q + .001 for p, q in rails)
        lo_, hi_ = has(a - 1 * IN), has(b + 1 * IN)
        pl_ = getattr(h, 'plat', 0)
        if not lo_: L0 = a if pl_ else max(a, 0) if h.kind != 'out' or a > 1 else max(a, 0) + 5 / 16 * IN
        if not hi_: L1 = b if pl_ else min(b, e.L) if h.kind != 'out' or b < e.L - 1 else min(b, e.L) - 5 / 16 * IN
        if j and lo_ and F[j - 1][0][1] + 9.6 * IN > a: L0 = (F[j - 1][0][1] + a) / 2 + .1 * IN
        if j + 1 < len(F) and hi_ and b + 9.6 * IN > F[j + 1][0][0]: L1 = (F[j + 1][0][0] + b) / 2 - .1 * IN
        L0 = max(L0, T0 if getattr(h, 'plat', 0) else 0); L1 = min(L1, T1 if getattr(h, 'plat', 0) else e.L)
        if g: poly(e, hull([(R(x), R(y)) for x, y in g] + [(R(L0), R(RT - 2.75 * IN)), (R(L0), R(RT - .25 * IN)), (R(L1), R(RT - 2.75 * IN)), (R(L1), R(RT - .25 * IN))]), -5 / 16 * IN, 0, 'gusset', sgu)
        else: quad(e, L0, L1, -Q, 0, RT - 2.75 * IN, RT - .25 * IN, 'railpl', stp)
        for sd, ok, edge, lim in ((-1, lo_, a, L0), (1, hi_, b, L1)):
            if not ok: continue
            for v in (1.75 * IN, 3.25 * IN):
                t = edge + sd * v
                if (lim - t) * sd > .8 * IN and has(t): ebolt(e, t, -(5 / 16 if g else .25) * IN, Q, RT - 1.5 * IN, f'{sgu if g else stp}; {BT}')
sh_ = f'{S271}: hanger L 3 x 2 1/2 x 1/4'; sh3 = f'{S271}: hanger L 3 x 3 x 1/4 at a corner'; shB = f'{S271}: hanger L 3 x 3 x 1/4 at N 192\'-2" ("L 3 x 3" by its note; the thickness ASSUMED)'; shA = f'{S271}: Detail A: hanger L 3 x 3 x 1/2, its east leg cut to 1" between (-2\'-4") and (-5\'-0")'
def hbox(b, src): add(b[:3], b[3:], 'hanger', src)
for h in HANG:
    bot = ST0 - (0 if getattr(h, 'uc', 0) else 3 if h.kind == 's' else 3.5 if h.kind == 'in' else 0) * IN; src = shA if h.dA else shB if h.sq else sh_ if h.kind == 's' else sh3
    L = hboxes(h, bot, h.top)
    if h.opt and h.opt.cope and h.kind == 'out':
        i_ = next(k for k, (e, T, sg) in enumerate(h.legs) if axis(e) != h.opt.ax); b_ = L[i_]; L[i_] = b_[:4] + (h.aux.y0 - .01,) + b_[5:]
    if h.dA:
        f = L[0]; cut = (F7 - 5, F7 - 2 - 4 * IN); e = h.e; m = bx(pt(e, h.T, 0), pt(e, h.T + h.sg * IN, h.th), *cut)
        hbox((f[0], f[1], f[2], f[3], cut[0], f[5]), src); hbox(m, src); hbox((f[0], cut[1], f[2], f[3], f[4], f[5]), src); hbox(L[1], src)
    else:
        for b in L: hbox(b, src)
    for e, T, sg in h.legs:
        if abs(T - h.legs[0][1]) > 1e9: continue
        g = T + sg * (1.75 if h.w > 2.9 * IN else 1.5) * IN
        if not getattr(h, 'ps', 0):
            for y in (ST0 + 2.25 * IN, ST0 + 4.75 * IN): ebolt(e, g, -Q, h.th, y, f'{src}, 2 bolts in the stringer, 2 1/2" apart; {BT}')
    for b_, ax_, c_, g_, sn_, tw_ in FEET.get(id(h), ()):  # its foot on the channel under the stringers
        hbox((b_[0], b_[1], b_[2], b_[3], min(b_[4], L[0][1]) if L[0][1] < ST0 else ST0, b_[5]), src + ', its foot down on the channel')
        for y in (ST0 - 1.75 * IN, ST0 - 4.25 * IN):
            q_ = (g_, c_ - sn_ * tw_) if ax_ == 'x' else (c_ - sn_ * tw_, g_); bolts.append([R(q_[0]), R(y - 302), R(q_[1]), 2 if ax_ == 'x' else 0, int(sn_), round((tw_ + h.th) / IN, 4), ix(SRCS, f'{src}, 2 bolts in the channel (ASSUMED); {BT}')])
    if h.typ_:
        e, T, sg, g = h.typ_; w = T - sg * g; t = 5 / 16 * IN; cs = f'{S272}: hanger on the floor\'s 4[5.4: clip L 5/16 welded 1/4 to its web, 2 bolts 2" apart in the hanger'
        y0, y1 = 388.896 + .35 * IN, 389.2292 - .35 * IN
        (n0_, n1_, m0_, m1_) = (-2 * IN, 0, -t, 0) if h.kind != 'out' else (Q, Q + 2 * IN, Q, Q + t)                # (at a walk's own corner on the hanger's outer face)
        quad(e, *sorted((w, w + sg * t)), n0_, n1_, y0, y1, 'clip', cs); quad(e, *sorted((w + sg * t, T + sg * (h.w - .01))), m0_, m1_, y0, y1, 'clip', cs)
        for y in ((y0 + y1) / 2 + IN * .9, (y0 + y1) / 2 - IN * .9): ebolt(e, T + sg * (1.75 if h.w > 2.9 * IN else 1.5) * IN, *((-t, h.th) if h.kind != 'out' else (Q + t, 0)), y, f'{cs}; {BT}')
# ---------------------------------------------------------------- the ties, the mouths' shelves
stt = f'{S271}: tie L 3 x 2 x 1/4 under the stringers'; done = set(); LEFT = []
rects = [(n, r, a) for n, r, a in K.RUNS]
def tie(e, T, sg, W, far, near='bolt', dep=3, tag='tie', src=stt, inset=0):
    """an angle under the stringers across the walk at T, its back at T, its body on the -sg side; W to the other edge"""
    n0 = 3 * IN if near == 'bolt' else -inset; n1 = -(W + 3 * IN) if far == 'bolt' else -(W - inset) if far == 'in' else -(W - 2.5 * IN - .02)
    quad(e, *sorted((T, T - sg * Q)), n1, n0, ST0 - dep * IN, ST0, tag, src); quad(e, *sorted((T - sg * Q, T - sg * 2 * IN)), n1, n0, ST0 - Q, ST0, tag, src)
    if far == 'shelf': quad(e, *sorted((T, T - sg * Q)), -(W - .5 * IN), n1, ST0 - dep * IN, ST0 - Q, tag, src + ', coped at the shelf and welded to it')
def across(e, T):
    """the edge over the walk at T: (edge, width)"""
    p = pt(e, T, -.3); best = None
    for g in EDGES:
        if axis(g) != axis(e) or g is e or g.n[0] * e.n[0] + g.n[1] * e.n[1] > -.5: continue
        w = (line(e) - line(g)) * (e.n[0] + e.n[1]); s = Tof(g, p)
        if w > .5 and -.02 < s < g.L + .02 and (best is None or w < best[1]): best = (g, w)
    return best
MOUTH = {}; ssh = f'{S271}: plan at catwalk intersection: shelf L 3 1/2 x 2 1/2 x 1/4 under the stringers across the side walk\'s mouth'
inr = lambda r, p, d=0: r['x0'] - d < p[0] < r['x1'] + d and r['z0'] - d < p[1] < r['z1'] + d
for h in corner:
    if inr(K.HOLE, h.o, .01): continue                    # (the opening's own corners)
    e, f = h.e, h.e2; q = (h.o[0] - .1 * (e.n[0] + f.n[0]), h.o[1] - .1 * (e.n[1] + f.n[1])); best = None
    for n, r, a in rects:
        if not inr(r, q): continue
        m = e if axis(e) == a else f; ok = min(abs(line(m) - r[a_]) for a_ in (('z0', 'z1') if a == 'x' else ('x0', 'x1'))) < .02; L = max(r['x1'] - r['x0'], r['z1'] - r['z0']) 
        if ok and (best is None or L > best[0]): best = (L, m, n)
    if not best: notes.append(f'no main walk at the corner {h.o}'); continue
    m = best[1]; u = m.t if m is e else (-m.t[0], -m.t[1]); h.main = m; far = None
    for g in corner:
        w = (g.o[0] - h.o[0]) * u[0] + (g.o[1] - h.o[1]) * u[1]
        if .5 < w < 7 and abs((g.o[0] - h.o[0]) * u[1] - (g.o[1] - h.o[1]) * u[0]) < .02 and (far is None or w < far[0]): far = (w, g)
    q = (h.o[0] + .1 * u[0] + .1 * m.n[0], h.o[1] + .1 * u[1] + .1 * m.n[1]); c = [r for n, r, a in rects if inr(r, q)]
    if not c: notes.append(f'no side walk at {h.o}'); continue
    ends = [max((r['x0' if u[0] < 0 else 'x1'] - h.o[0]) * u[0], (r['z0' if u[1] < 0 else 'z1'] - h.o[1]) * u[1]) for r in c]; w = max(ends)
    if far and far[0] <= w + .1: w, two = far[0], 1
    else: two = 0
    key = (round(h.o[0] + u[0] * w / 2, 1), round(h.o[1] + u[1] * w / 2, 1), axis(m))
    if key in MOUTH: continue
    T = m.L if m is e else 0; sg = 1 if m is e else -1; MOUTH[key] = (m, T, sg, w)
    X = lambda v: T + sg * v
    a, b = -3 * IN, w + (3 * IN if two else 0)
    quad(m, *sorted((X(a), X(b))), -2.5 * IN, 0, ST0 - Q, ST0, 'shelf', ssh); quad(m, *sorted((X(a), X(b))), -Q, 0, ST0 - 3.5 * IN, ST0 - Q, 'shelf', ssh)
    quad(m, *sorted((X(1 * IN), X(w - (1 if two else 4) * IN))), -2.25 * IN, -.75 * IN, ST0, GB, 'shelf', ssh.replace('shelf L 3 1/2 x 2 1/2 x 1/4', 'fill bar 1 1/2 x 1/4 on the shelf').replace(' under the stringers', ''))
    for v in (-1.75 * IN,) + ((w + 1.75 * IN,) if two else ()): ebolt(m, X(v), -Q, Q, ST0 - 2 * IN, f'{ssh}, 1 bolt in each hanger; {BT}')
    # the side walk's first tie, 8" from the main one's back
    side = max(((r['x0' if m.n[0] < 0 else 'x1'] - h.o[0]) * m.n[0] if m.n[0] else (r['z0' if m.n[1] < 0 else 'z1'] - h.o[1]) * m.n[1]) for r in c)
    if side > 1.3: quad(m, *sorted((X(.5 * IN), X(w - .5 * IN))), 8 * IN, 8.25 * IN, ST0 - 3 * IN, ST0, 'tie', stt + ', 8" from the main walk'); quad(m, *sorted((X(.5 * IN), X(w - .5 * IN))), 8.25 * IN, 10 * IN, ST0 - Q, ST0, 'tie', stt + ', 8" from the main walk')
for h in sorted(HANG, key=lambda h: -h.dA):
    if h.kind != 's' or id(h) in done or getattr(h, 'uc', 0) or inr(K.HOLE, h.o, .01): continue
    e = h.e; done.add(id(h)); p = pt(e, h.T, 0)
    if axis(e) == 'x' and False: continue
    ch = [c for c in CH4 if axis(e) == 'z' and abs(c[0] - p[1]) < .03 and c[1] - .1 < p[0] < c[2] + .1]
    if ch: tbolt(e, h.T - h.sg * .18 * IN, h.T + h.sg * h.th, 1.75 * IN, ST0 - 1.75 * IN, f'{S271}: channel to the hanger; {BT}'); continue
    o = next((g for g in HANG if g is not h and g.kind == 's' and axis(g.e) == axis(e) and abs((g.o[0] - h.o[0]) * e.t[0] + (g.o[1] - h.o[1]) * e.t[1]) < .04 and .5 < (line(e) - line(g.e)) * (e.n[0] + e.n[1]) < 6 and g.e.n[0] * e.n[0] + g.e.n[1] * e.n[1] < -.5), None)
    if o and o.d == h.d: W = (line(e) - line(o.e)) * (e.n[0] + e.n[1]); done.add(id(o)); tie(e, h.T, h.sg, W, 'bolt'); tbolt(e, h.T - h.sg * Q, h.T + h.sg * h.th, 1.75 * IN, ST0 - 1.75 * IN, f'{stt}; {BT}'); tbolt(e, h.T - h.sg * Q, h.T + h.sg * h.th, -(W + 1.75 * IN), ST0 - 1.75 * IN, f'{stt}; {BT}'); continue
    ci = next((g for g in corner if abs((g.o[0] - h.o[0]) * e.t[0] + (g.o[1] - h.o[1]) * e.t[1]) < .06 and .5 < (h.o[0] - g.o[0]) * e.n[0] + (h.o[1] - g.o[1]) * e.n[1] < 6), None)
    if ci and getattr(ci, 'main', None) is not None and axis(ci.main) != axis(e): continue            # (the mouth's shelf lies there, welded under this stringer)
    if ci: W = (h.o[0] - ci.o[0]) * e.n[0] + (h.o[1] - ci.o[1]) * e.n[1]; tie(e, h.T, h.sg, W, 'shelf')
    else:
        g = across(e, h.T)
        if not g or g[1] > 7: LEFT.append((h, 'no far side')); continue
        for o_ in HANG:
            if h.dA and getattr(o_, 'plat', 0) and abs(o_.o[0] - h.o[0]) < .1 and .5 < abs(o_.o[1] - h.o[1]) < 6: done.add(id(o_))
        if g[1] > 2.1 and any(abs(line(e) - line(m) - 0) and axis(m) == axis(e) and abs(abs(line(e) - line(m)) - 2) < .02 and min(m.a[i_ := (0 if axis(e) == 'x' else 1)] + m.t[i_] * T_, m.a[i_] + m.t[i_] * (T_ + sg_ * w_)) < pt(e, h.T, 0)[i_] < max(m.a[i_] + m.t[i_] * T_, m.a[i_] + m.t[i_] * (T_ + sg_ * w_)) for m, T_, sg_, w_ in MOUTH.values()): tie(e, h.T, h.sg, 2, 'shelf')
        else: tie(e, h.T, h.sg, g[1], 'in', inset=.5 * IN)
    tbolt(e, h.T - h.sg * Q, h.T + h.sg * h.th, 1.75 * IN, ST0 - 1.75 * IN, f'{stt}; {BT}')
for e, v, g in STP:                                       # the tie by a splice, 8" past the hanger
    T = v + g * 3.25 * IN; W = across(e, T); s2 = f'{S271}: tie L 2 1/2 x 2 x 1/4 8" past the hanger at the splice, welded'
    if W and not any(q[6] == ix(TAGS, 'tie2') and False for q in parts): tie(e, T, g, W[1], 'in', 'in', 2.5, 'tie', s2, inset=.5 * IN) if (round(pt(e, T, 0)[0 if axis(e) == 'x' else 1], 1), round(min(line(e), line(W[0])), 1)) not in done else None; done.add((round(pt(e, T, 0)[0 if axis(e) == 'x' else 1], 1), round(min(line(e), line(W[0])), 1)))
# ---------------------------------------------------------------- the opening by 905 (v2.12.8): the angles across it, the shelves its strips' and the south strip's gratings meet on
H_ = K.HOLE; so = f'{S271}: L 6 x 3 1/2 x 1/4 across the opening by 905, welded between the two stringers (the sheet\'s line and label)'
for z, k in K.CROSS:
    x0_, x1_ = H_['x0'] + (Q + IN / 16 if k > 0 else 0), H_['x1']
    add((x0_, ST0, z), (x1_, ST1, z + k * Q), 'stringer', so); add((x0_, ST0, z + k * Q), (x1_, GB, z + k * 3.5 * IN), 'stringer', so)
for x0_, x1_ in ((P((94, 9)), H_['x0']), (H_['x1'], P((88, 2.5)))):
    z = H_['z1']; ss = f'{S271}: the line across the strip by 905: shelf L 3 1/2 x 2 1/2 x 1/4 and a fill bar under the gratings\' joint (make ASSUMED as at a mouth)'
    add((x0_, ST0 - Q, z - 1.25 * IN), (x1_, ST0, z + 1.25 * IN), 'shelf', ss); add((x0_, ST0 - 3.5 * IN, z + IN), (x1_, ST0 - Q, z + 1.25 * IN), 'shelf', ss); add((x0_ + 3.6 * IN, ST0, z - .75 * IN), (x1_ - 3.6 * IN, GB, z + .75 * IN), 'shelf', ss)
# what lies where a channel runs is cut back to it: a shelf's piece shorter than 4" is left out, with the bolts in it
cutaway = []; keep = []
for q in parts:
    tg_ = TAGS[q[6]]; hits = [b_ for *_, b_ in UC if tg_ in ('shelf', 'tie') and all(q[k] < v1 - 1e-3 and v0 < q[k + 3] - 1e-3 for k, v0, v1 in ((0, b_[0], b_[3]), (1, b_[1] - 302, b_[4] - 302), (2, b_[2], b_[5])))]
    if not hits: keep.append(q); continue
    b_ = hits[0]; i = 0 if q[3] - q[0] > q[5] - q[2] else 2
    for u, v in ((q[i], b_[i] - IN / 16), (b_[i + 3] + IN / 16, q[i + 3])):
        n_ = list(q); n_[i], n_[i + 3] = R(u), R(v)
        if v - u > 4 * IN: keep.append(n_)
        elif u < v: cutaway.append(n_)
    n_ = list(q); n_[i], n_[i + 3] = max(q[i], b_[i]), min(q[i + 3], b_[i + 3]); cutaway.append(n_)
parts[:] = keep
nb_ = len(bolts); bolts[:] = [t for t in bolts if not (('shelf' in SRCS[t[6]] or 'tie L' in SRCS[t[6]]) and 'channel' not in SRCS[t[6]] and any(all(c[k] - .06 < t[k] < c[k + 3] + .06 for k in range(3)) for c in cutaway))]
notes.append(f'{len(cutaway)} pieces cut away at the channels, {nb_ - len(bolts)} bolts')
# ---------------------------------------------------------------- the grating: convex panels [(x, z) ...] and their bars' direction, drawn in 1/2" from a stringer's back, 1/8" from another panel
def clip(p, n, c):
    o = []
    for a, b in zip(p, p[1:] + p[:1]):
        da, db = n[0] * a[0] + n[1] * a[1] - c, n[0] * b[0] + n[1] * b[1] - c
        if da <= 1e-9: o.append(a)
        if (da < -1e-9 and db > 1e-9) or (da > 1e-9 and db < -1e-9): t = da / (da - db); o.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    return o
def through(p, a, b, keep):
    """keep the side of the line a - b that `keep` is on"""
    n = (-(b[1] - a[1]), b[0] - a[0]); c = n[0] * a[0] + n[1] * a[1]
    if n[0] * keep[0] + n[1] * keep[1] > c: n, c = (-n[0], -n[1]), -c
    return clip(p, n, c)
raw = []; took = [K.HOLE]
for nm, r, a in sorted(K.RUNS, key=lambda t: -max(t[1]['x1'] - t[1]['x0'], t[1]['z1'] - t[1]['z0'])):
    fr_ = [r]
    for t in took:
        nx = []
        for q in fr_:
            if q['x1'] <= t['x0'] + 1e-6 or q['x0'] >= t['x1'] - 1e-6 or q['z1'] <= t['z0'] + 1e-6 or q['z0'] >= t['z1'] - 1e-6: nx.append(q); continue
            if a == 'x': c = [(q['x0'], t['x0'], q['z0'], q['z1']), (t['x1'], q['x1'], q['z0'], q['z1']), (max(q['x0'], t['x0']), min(q['x1'], t['x1']), q['z0'], t['z0']), (max(q['x0'], t['x0']), min(q['x1'], t['x1']), t['z1'], q['z1'])]
            else: c = [(q['x0'], q['x1'], q['z0'], t['z0']), (q['x0'], q['x1'], t['z1'], q['z1']), (q['x0'], t['x0'], max(q['z0'], t['z0']), min(q['z1'], t['z1'])), (t['x1'], q['x1'], max(q['z0'], t['z0']), min(q['z1'], t['z1']))]
            nx += [dict(x0=u, x1=v, z0=w, z1=y) for u, v, w, y in c if v - u > .02 and y - w > .02]
        fr_ = nx
    took.append(r)
    raw += [([(q['x0'], q['z0']), (q['x1'], q['z0']), (q['x1'], q['z1']), (q['x0'], q['z1'])], (0, 1) if a == 'x' else (1, 0), 'loop' in nm and 'platform' not in nm) for q in fr_]
Lo, Li, Co = P((4, 0)), P((6, 0)), abs(K.CH); Ci = Co - 2 * (2 ** .5 - 1); fin = []; Lo, Li = abs(Lo), abs(Li)
for p, d, loop in raw:
    if loop:
        for sx in (-1, 1):
            for sz in (-1, 1):
                if not any(abs(x) > 97 and abs(z) > 90 and x * sx > 0 and z * sz > 0 for x, z in p) and not any(abs(z) > 97 and abs(x) > 90 and x * sx > 0 and z * sz > 0 for x, z in p): continue
                if d == (0, 1): p = through(p, (sx * Co, sz * Lo), (sx * Ci, sz * Li), (0, sz * Lo))
                else: p = through(p, (sx * Lo, sz * Co), (sx * Li, sz * Ci), (sx * Lo, 0))
                if len(p) < 3: break
            if len(p) < 3: break
    if len(p) > 2: fin.append((p, d))
for sx in (-1, 1):
    for sz in (-1, 1):
        q = [(sx * Co, sz * Lo), (sx * Lo, sz * Co), (sx * Li, sz * Ci), (sx * Ci, sz * Li)]; d = (sx * .5 ** .5, sz * .5 ** .5)
        fin.append((q, d))
        for (x0, z0), (x1, z1) in ((q[0], q[3]), (q[1], q[2])):                                       # an angle under each joint, from the outer corner to the inner one
            f = Edge(); f.a, f.b = (x0, z0), (x1, z1); f.L = math.dist(f.a, f.b); f.t = ((x1 - x0) / f.L, (z1 - z0) / f.L); f.n = (-f.t[1], f.t[0])
            sc = f'{S271}: the line from corner to corner: L 3 1/2 x 2 1/2 x 1/4 and a fill bar under the gratings\' joint (its make ASSUMED as the shelf at a mouth)'; g0, g1 = .5 * IN, f.L - .5 * IN
            if sx < 0 and sz < 0 and abs(z0) > abs(x0): g0 = (abs(x0) - 94.21) / abs(f.t[0])          # (past the 6[8.2 that crosses under it)
            w_ = 1 if f.n[0] * -sx + f.n[1] * -sz > 0 else -1
            quad(f, g0, g1, -1.25 * IN, 1.25 * IN, ST0 - Q, ST0, 'shelf', sc); quad(f, g0, g1, *sorted((w_ * 1.25 * IN, w_ * IN)), ST0 - 3.5 * IN, ST0 - Q, 'shelf', sc); quad(f, max(g0, 4.2 * IN), f.L - 4.2 * IN, -.75 * IN, .75 * IN, ST0, GB, 'shelf', sc)
def shrink(p):
    ar = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])); q = p
    for a, b in zip(p, p[1:] + p[:1]):
        L = math.dist(a, b)
        if L < 1e-3: continue
        n = ((b[1] - a[1]) / L, -(b[0] - a[0]) / L); n = n if ar > 0 else (-n[0], -n[1]); c = n[0] * a[0] + n[1] * a[1]; ins = IN / 16
        for e in EDGES:
            if e.open or abs(abs(e.t[0] * n[0] + e.t[1] * n[1])) > .01 or abs(n[0] * e.a[0] + n[1] * e.a[1] - c) > .01: continue
            u = sorted((Tof(e, a), Tof(e, b)))
            if min(u[1], e.L) - max(u[0], 0) > .15: ins = .5 * IN; break
        q = clip(q, n, c - ins)
    return q
area = 0
for p, d in fin:
    q = shrink(p)
    if len(q) < 3: continue
    A = abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(q, q[1:] + q[:1]))) / 2; area += A
    if A > .02: panels.append([[[R(x), R(z)] for x, z in q], [round(v, 6) for v in d]])
# ---------------------------------------------------------------- the steps from Floor 6 (A-A-30 rev 17: "60 deg. iron stair", 4 risers, 3'-0" wide, in the recess of the lobby's wall)
STEPS = []; s30 = 'A-A-30 rev 17'
for x, up in ((P(K.STEPW), -1), (P(K.STEPE), 1)):
    z0, z1 = P((96, 2.5)), P((93, 2.5)); foot = x - up * 4 * K.GO * IN; t = 3 / 8 * IN; STEPS.append(dict(name="3'-0\" wide 60° iron steps up to the catwalk, from Floor 6", x0=R(min(x, foot)), x1=R(max(x, foot)), z0=R(z0), z1=R(z1), axis='x', up=up, bot=378.5, top=TOP, grip=R(t)))
    add((x, ST0 - 8 * IN, z0), (x + up * t, ST0, z1), 'header', f'{S271}, {s30}: header PL 3/8 x 8" under the walk\'s end, the steps\' stringers bolted to it (ASSUMED make)')
    add((x + up * t, ST0 - 2.5 * IN, z0 + 4 * IN), (x + up * (t + Q), ST0, z1 - 4 * IN), 'shelf', f'{S271}: angle L 2 1/2 x 2 1/2 x 1/4 on the header under the grating\'s end (ASSUMED)'); add((x + up * (t + Q), ST0 - Q, z0 + 4 * IN), (x + up * (t + 2.5 * IN), ST0, z1 - 4 * IN), 'shelf', f'{S271}: angle L 2 1/2 x 2 1/2 x 1/4 on the header under the grating\'s end (ASSUMED)')
SLAB = []                                                 # Floor 6 in the recess under the steps: SCA-16's slab stops at 170'-10" / 36'-4", 7" short of their first riser
for sg in (-1, 1):
    for x0, x1, z0, z1, e0 in ((67.25, 67.6667, 6.9583, 7.6667, 378.2085), (67.6667, 68.9583, 6.9583, 7.6667, 378.1667), (67.25, 68.9583, 7.6667, 10.75, 378.1667)):
        SLAB.append([*sorted((sg * x0, sg * x1)), e0, 378.5, z0, z1])
OUT = dict(slab=SLAB, what='Tower A, the catwalks under Floor 7 (v2.12.5)', source=[S271, S272, 'A-A-30 rev 17 (the steps)'], tags=TAGS, srcs=SRCS, parts=parts, quads=quads, bars=obbs, plates=polys, bolts=bolts,
           grating=dict(top=TOP - 302, depth=.75, thick=.125, pitch=1.1875, rods=4, panels=panels, src=f'{S271}: grating 3/4" x 1/8" bearing bars 1 3/16" apart, cross bars 4" (Irving type AA), top 8\'-6" below Floor 7'),
           steps=STEPS, notes=notes)
if __name__ == '__main__' and not sys.argv[1:]:
    json.dump(OUT, open(f'{REPO}/data/tower_a/f7_catwalk.json', 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, separators=(',', ':')); print('grating', round(area), 'sq ft,', len(panels), 'panels')
if __name__ == '__main__':
    print(len(CH_), 'auxiliary angles', nsp, 'splices;', len(BAYS), 'braced bays;', NS, 'stringer splices;', len(MOUTH), 'mouths;', len(LEFT), 'hangers without a tie'); print(Counter(TAGS[p[6]] for p in parts), len(quads), len(obbs), len(polys), len(bolts)); print('brace ends with 0, 1, 2 bolts', Counter(BB)); print('\n'.join(notes[:60])); print([h.o for h, _ in LEFT][:20])

if __name__ == '__main__' and os.environ.get('WHY'):
    OB = OB0
    for h in NOTOP:
        print([round(v, 2) for v in h.o], h.kind, h.d)
        for ax, k in region(h) + [(a, k) for k in (3, 4, 5, 6, 7) for a in 'xz']:
            for o in options(h, ax, k): print('    ', ax, k, 'bad', o.bad, 'own', o.own, 'El', round(o.y0, 2), round(o.y1, 2), round(o.lo, 2), round(o.hi, 2), [(q['sh'], round(q['p'], 2), m) for q, m in o.S], [who(b, o.key) for b in o.boxes], who(o.nut, id(h)), [who(b, id(h)) for b in hboxes(h, 386.6, o.top)])
