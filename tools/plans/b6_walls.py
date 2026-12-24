"""v2.15.1: the masonry of B6 (El 242) and of B5's rooms and shafts in Tower A -> data/tower_a/b6_walls.json (src/building/b6_walls.ts builds it).
usage: python tools/plans/b6_walls.py <b6_solids.json from tools/plans/b6_dump.ts>

What is read and where: docs/readings/b6_b5_architecture.md.  x = 103.583 - E, z = 103.583 - N (the sheets' strings); y in elevations.
  double walls (the plenum's and the A.C. shafts'): 6" block on the plenum's side with 1" parging on it, 2" rigid insulation, 4" block (A-A-6 buck Z, the strings on
  A-A-8 / 9 / 11); single walls 6" block; every column in 3" block (A/8 - C/8).
Every wall is cut round the concrete it meets (slabs, casings, pads, the step walls); steel that passes through it (posts, beams, the bracing, a stair's wall anchors)
stays in it, the block laid up tight round it (qa/embed.ts), as the steel in its casings.
"""
import json, sys
import numpy as np
ROOT = __file__.replace('\\', '/').rsplit('/tools/', 1)[0] + '/'
CONC = {'concrete', 'slab', 'slab_trowel', 'concrete_rough', 'cmu', 'rigid_insul'}
SOL = [q for q in json.load(open(sys.argv[1], encoding='utf-8')) if q[7] in CONC and not q[6].startswith('arch:stair') and not q[6].endswith(':collar')]
IN = 1 / 12
LT = 5 / 16 * IN    # a lintel's flat leg
LO = np.array([q[0:3] for q in SOL]); HI = np.array([q[3:6] for q in SOL]); TAG = [q[6] for q in SOL]; OBB = [q[8] for q in SOL]
RVT = json.load(open(ROOT + 'data/tower_a/b6b5_rvt.json', encoding='utf-8'))
boxes, polys, doors, srcs = [], [], [], []
done = []          # what is built here already: later pieces stop at it
def src(s):
    if s not in srcs: srcs.append(s)
    return srcs.index(s)

def sat(lo, hi, B):
    """cells (n x 3 lo, hi) against one box standing askew: True where they meet"""
    c, h, A = np.array(B[0:3]), np.array(B[3:6]), np.array(B[6:15]).reshape(3, 3)
    m, e = (lo + hi) / 2 - c, (hi - lo) / 2 - 1e-4
    hit = np.ones(len(lo), bool)
    axes = [*np.eye(3), *A] + [np.cross(u, v) for u in np.eye(3) for v in A]
    for a in axes:
        n = np.linalg.norm(a)
        if n < 1e-6: continue
        a = a / n; hit &= np.abs(m @ a) < e @ np.abs(a) + (h * np.abs(A @ a)).sum()
    return hit

def trim(b, A):
    """the cuts closer than 0.004 ft to each other were made one above: take the box back to the very faces it meets"""
    b = [float(v) for v in b]
    for a0, a1 in A:
        d = [(min(b[k + 3], a1[k]) - max(b[k], a0[k]), k) for k in range(3)]
        if min(d)[0] <= 1e-6: continue
        w, k = min(d)
        if w > 0.0045: continue
        if b[k] < a0[k]: b[k + 3] = float(a0[k])
        else: b[k] = float(a1[k])
    return b

def fit(lo, hi, thru=True, skip=(), ignore=lambda i: False, extra=()):
    """the box lo..hi less all that is built, as boxes; thru False: only what stands on its foot (up to the first thing over it)"""
    lo, hi = np.array(lo, float), np.array(hi, float)
    if (hi - lo).min() < 0.02: return []
    near = np.where(((LO < hi - 1e-4) & (HI > lo + 1e-4)).all(1))[0]
    ax, ob = [], []
    for i in near:
        if ignore(i): continue
        (ob if OBB[i] else ax).append(i)
    A = [(LO[i], HI[i]) for i in ax] + [(np.array(b[0:3]), np.array(b[3:6])) for b in list(done) + list(extra) if all(b[k] < hi[k] - 1e-4 and b[k + 3] > lo[k] + 1e-4 for k in range(3))]
    cut = []
    for k in range(3):
        v = [lo[k], hi[k]]
        for a, b in A: v += [a[k], b[k]]
        v = np.array(sorted(x for x in v if lo[k] <= x <= hi[k]))
        st = (2 * IN, 4 * IN, 2 * IN)[k]
        for i in ob:
            a, b = max(LO[i][k], lo[k]), min(HI[i][k], hi[k]); v = np.r_[v, lo[k] + st * np.arange(np.floor((a - lo[k]) / st), np.ceil((b - lo[k]) / st) + 1)]
        v = np.unique(np.clip(v, lo[k], hi[k])); keep = [v[0]]
        for x in v[1:]:
            if x - keep[-1] > 0.004: keep.append(x)
            elif x == hi[k]: keep[-1] = x
        cut.append(np.array(keep))
    n = [len(c) - 1 for c in cut]; full = np.zeros(n, bool); mid = [(c[:-1] + c[1:]) / 2 for c in cut]
    for a, b in A:
        s = [(m > a[k]) & (m < b[k]) for k, m in enumerate(mid)]; full[np.ix_(*s)] = True
    if ob:
        for i in ob:
            s = [np.where((cut[k][1:] > LO[i][k] + 1e-4) & (cut[k][:-1] < HI[i][k] - 1e-4))[0] for k in range(3)]
            g = np.stack(np.meshgrid(*s, indexing='ij'), -1).reshape(-1, 3)
            if not len(g): continue
            g = g[~full[g[:, 0], g[:, 1], g[:, 2]]]
            if not len(g): continue
            cl = np.stack([cut[k][g[:, k]] for k in range(3)], 1); ch = np.stack([cut[k][g[:, k] + 1] for k in range(3)], 1); t = g[sat(cl, ch, OBB[i])]
            full[t[:, 0], t[:, 1], t[:, 2]] = True
    if not thru:   # (what stands on the floor within its first foot -- a pad, a base plate, a trench's cover -- does not end it)
        foot = mid[1] < lo[1] + 1.0; shut = np.zeros((n[0], n[2]), bool)
        for j in range(n[1]):
            if not foot[j]: shut |= full[:, j, :]
            full[:, j, :] |= shut
    out = []
    order = np.argwhere(~full)
    used = full.copy(); long = 0 if hi[0] - lo[0] >= hi[2] - lo[2] else 2; oth = 2 - long
    for j, i, k in sorted((c[1], c[long], c[oth]) for c in order):
        p = [0, 0, 0]; p[1], p[long], p[oth] = j, i, k; p = list(p)
        if used[tuple(p)]: continue
        q = [p[0] + 1, p[1] + 1, p[2] + 1]
        for d in (long, 1, oth):
            while q[d] < n[d]:
                s = [slice(p[e], q[e]) for e in range(3)]; s[d] = slice(q[d], q[d] + 1)
                if used[tuple(s)].any(): break
                q[d] += 1
        used[tuple(slice(p[e], q[e]) for e in range(3))] = True
        b = [cut[0][p[0]], cut[1][p[1]], cut[2][p[2]], cut[0][q[0]], cut[1][q[1]], cut[2][q[2]]]
        d = sorted((b[3] - b[0], b[4] - b[1], b[5] - b[2]))
        if d[0] > 0.02 and d[0] * d[1] > 0.007: out.append(trim(b, A))      # (no crumbs)
    return out

def put(lo, hi, kind, s, **o):
    r = fit(lo, hi, **o); k = src(s)
    for b in r: boxes.append([round(float(v), 5) for v in b] + [kind, k]); done.append(b)
    return r

def wall(name, axis, n0, n1, u0, u1, bot, top, plenum=0, e0=None, e1=None, holes=(), thru=True, s='', parge=True, extra=()):
    """a wall along `axis` ('x' or 'z') from u0 to u1, its faces at n0 < n1; plenum -1 / +1: the side the plenum is on (0: a single 6" wall); e0, e1: how it ends at a
    corner: 'p' the corner stands out into the plenum, 'm' away from it (each layer goes on to the same layer of the wall it meets), None square.
    holes: (u0, u1, bottom, top)"""
    if plenum == 0: L = [('cmu', n0, n1, 0, 0, '6" block' if n1 - n0 > .45 else '4" block' if n1 - n0 > .3 else '3" block')]
    else:
        t = [('parge', -IN, 0., '1" cement parging'), ('cmu', 0., .5, '6" block'), ('insul', .5, 8 * IN, '2" rigid insulation'), ('cmu', 8 * IN, 1., '4" block')]
        L = []
        for k, a, b, w in t:
            if k == 'parge' and not parge: continue
            lo, hi = (n0 + a, n0 + b) if plenum < 0 else (n1 - b, n1 - a); L.append((k, lo, hi, a, 1 - b, w))   # distance of the layer from the plenum's face, and from the other
    for k, a, b, dp, dm, w in L:
        d = {'p': dp, 'm': dm, None: 0}; ua, ub = u0 + d[e0], u1 - d[e1]
        cutu = sorted({ua, ub, *[min(max(v, ua), ub) for h in holes for v in h[:2]]})
        for p, q in zip(cutu[:-1], cutu[1:]):
            if q - p < .02: continue
            spans = [(bot, top)]
            for h in holes:
                if h[0] <= p + 1e-6 and h[1] >= q - 1e-6: spans = [t for a_, b_ in spans for t in ((a_, min(b_, h[2])), (max(a_, h[3] + (LT if len(h) > 4 else 0)), b_)) if t[1] - t[0] > .02]
            for i, (y0, y1) in enumerate(spans):
                lo, hi = ((p, y0, a), (q, y1, b)) if axis == 'x' else ((a, y0, p), (b, y1, q))
                # (over an opening the block stands on its lintel: what is over it ends it the same way)
                put(lo, hi, k, f'{name}: {w}. {s}', thru=thru, extra=extra)
    for h in holes:   # the loose lintels (A-A-6: angles 5 x 3 1/2 x 5/16, one under each wythe): the flat leg, all that shows, in the head of the opening
        if len(h) < 5: continue
        for k, a, b, *_ in L:
            if k != 'cmu': continue
            lo, hi = ((h[0], h[3], a + .02), (h[1], h[3] + 5 / 16 * IN, b - .02))
            if axis == 'z': lo, hi = (lo[2], lo[1], lo[0]), (hi[2], hi[1], hi[0])
            r = src(f'{name}: lintel over the opening, L 5 x 3 1/2 x 5/16 under each wythe (A-A-6, loose lintel schedule; note 3 on A-A-8: "provide loose lintels as required over all fan, pipe and duct openings in masonry partitions")')
            for c in fit(lo, hi, extra=extra): boxes.append([round(float(v), 5) for v in c] + ['lintel', r]); done.append(c)
def lint(u0, u1, sill, high): return (u0, u1, 242 + sill, 242 + sill + high, 1)
# (the block over an opening begins over the lintel's leg)

# ------------------------------------------------------------------------------------------------ columns: 3" block round each, 2" clear (drawn 5" from the steel to its face)
OUT = 104.8333       # the outer wall's inside face (N 208'-5": A-A-18's strings)
WR = 5 * IN
WALLFACE = {'500': {}, '1100': {0: -90.6667}, '706': {3: 15.5}, '805': {3: 15.5}, '803': {0: -14.875, 3: -13.1667, 5: 7.375}, '707': {0: 39.5}, '806': {0: 39.5}, '608': {3: 67.}, '908': {3: 67.}, '509': {0: 88.9167}, '703': {}, '705': {}, '804': {0: 3.4167}}
BASE = {'501': 3 + 8 * IN, '508': 3 + 8 * IN, '1001': 3 + 7 * IN, '1008': 3 + 8 * IN}
wraps = {}
def wrapbox(c, wall=None):
    b = [c['x'] - c['sx'] / 2 - WR, c['z'] - c['sz'] / 2 - WR, c['x'] + c['sx'] / 2 + WR, c['z'] + c['sz'] / 2 + WR]
    b = [b[0], 0, b[1], b[2], 0, b[3]]
    for k, v in WALLFACE.get(c['id'], {}).items(): b[k] = v
    return b
def corebox(c): return [c['x'] - c['sx'] / 2, c['z'] - c['sz'] / 2, c['x'] + c['sx'] / 2, c['z'] + c['sz'] / 2]
TOP5 = 262.75      # the underside of B4's 15" slab
for c in RVT['core_columns'] + RVT['intermediate_columns']:
    if c['id'] == '704': continue        # (the shaft's corner column: its walls close round it)
    b = wrapbox(c); wraps[c['id']] = (b, None); open_ = set(k for k in WALLFACE.get(c['id'], {}) if c['id'] in ('707', '806', '1100', '509'))
    y0 = 242.
    s = f"A-A-8 / A-A-11, details A/8 - C/8: column {c['id']}"
    if c['id'] in BASE:
        h = BASE[c['id']]; lo = (c['x'] - c['sx'] / 2 - 4 * IN, 242, c['z'] - 3.5); hi = (c['x'] + c['sx'] / 2 + 4 * IN, 242 + h, c['z'] + 3.5)
        inner = [c['x'] - c['sx'] / 2, 242, c['z'] - c['sz'] / 2, c['x'] + c['sx'] / 2, 242 + h, c['z'] + c['sz'] / 2]
        put(lo, hi, 'concrete', f"{s}: its concrete base, top El (+{int(h)}'-{round((h % 1) * 12)}\"), 4\" round the column and its wing plates (detail A/8)", extra=[inner])
        y0 = 242 + h
    x0, _, z0, x1, _, z1 = b; t = 3 * IN; T = f'{s}: 3" block round it'
    if 0 not in open_: put((x0, y0, z0), (x0 + t, TOP5, z1), 'cmu', T)
    put((x1 - t, y0, z0), (x1, TOP5, z1), 'cmu', T)
    a = x0 + (0 if 0 in open_ else t)
    put((a, y0, z0), (x1 - t, TOP5, z0 + t), 'cmu', T); put((a, y0, z1 - t), (x1 - t, TOP5, z1), 'cmu', T)
    wraps[c['id']] = ([x0, 242, z0, x1, TOP5, z1], s)
# the perimeter's: three sides, closed by the outer wall behind (their inside faces at 102'-0" from the middle: drawn, and J-4's strings: N 205'-7")
for c in RVT['perimeter_columns']:
    w = c['wall']; along = 'x' if w in (100, 300) else 'z'; sg = -1 if w in (100, 400) else 1; h = (1.5619 if along == 'x' and c['sx'] < 2 else 1.5619 if along == 'z' and c['sz'] < 2 else 2.6667) / 2 + WR
    m = c['x'] if along == 'x' else c['z']; f = 102.0; t = 3 * IN; s = f"A-A-8, A-A-9: column {c['id']}: 3\" block round it, to the outer wall"
    for a, b, p, q in ((m - h, m - h + t, f, OUT), (m + h - t, m + h, f, OUT), (m - h + t, m + h - t, f, f + t)):
        n0, n1 = sorted((sg * p, sg * q)); lo, hi = ((a, 242, n0), (b, TOP5, n1)) if along == 'x' else ((n0, 242, a), (n1, TOP5, b)); put(lo, hi, 'cmu', s)
    n0, n1 = sorted((sg * f, sg * OUT)); wraps[c['id']] = ([m - h, 242, n0, m + h, TOP5, n1] if along == 'x' else [n0, 242, m - h, n1, TOP5, m + h], s)
INSIDE = [w[0] for w in wraps.values()]        # the walls stop at the block round the columns: none in the space between it and the steel
def W(*a, **k): wall(*a, extra=INSIDE, **k)

# ------------------------------------------------------------------------------------------------ the plenum's walls
P8 = 'A-A-8 rev 6: 1\'-0" double wall of the A.C. transfer plenum'
W('North end of the plenum', 'x', -95.3333, -94.3333, -97.8333, -90.6667, 242, 250.125, 1, 'm', 'm', s=P8, thru=False)
W('Northwest pocket, west wall', 'z', -97.8333, -96.8333, -95.3333, -80.9167, 242, 250.125, 1, 'm', 'p', s=P8 + ' (E 201\'-5")', thru=False)
W('Northwest pocket, south wall', 'x', -81.9167, -80.9167, -OUT, -96.8333, 242, 250.125, 1, None, 'p', s=P8 + ' (N 184\'-6")', thru=False)
W('West wall of the machine room', 'z', -91.6667, -90.6667, -95.3333, -42.125, 242, 250.8333, -1, 'm', 'p', s=P8 + ' (E 195\'-3" / 194\'-3")', thru=False,
  holes=[lint(-94.25, -81.25, 10 * IN, 6.5), lint(-69.25, -63.25, 2 + 2 * IN, 4), lint(-55.25, -49.25, 1 + 10 * IN, 5.5)])
D8 = 8 * IN        # the curb under the plenum's doors
C13 = 249.6567     # the underside of 5913's casing (SCA-2): the head of the door west of 501 stands right under it, its 1/2" within the 8" + 7'-0"
D8N = C13 - .5 * IN - 7 - 242
def mo(m, w): return (m - w / 2 - .5 * IN, m + w / 2 + .5 * IN)
def dr(m, w, h, base=242.): a, b = mo(m, w); return (a, b, base, base + h + .5 * IN, 1)
N5 = P8 + ' (N 145\'-8 1/2" / 146\'-8 1/2")'
W('North wall of the plenum, west of 501', 'x', -43.125, -42.125, -91.6667, -65.75, 242, 251.3333, 1, 'p', None, s=N5, holes=[(*mo(-69.42, 3), 242., C13, 1)])
W('North wall of the plenum, 501 to 506', 'x', -43.125, -42.125, -65.75, 39.5, 242, 255.125, 1, s=N5, thru=False,
  holes=[lint(-57, -50, 2.5, 6.5), lint(-40.92, -28.92, 2.5, 7), lint(-17.83, -11.83, 2.5, 4), lint(7.08, 19.08, 1.5, 8), lint(29.35, 34.35, 2.5, 4.5)])
W('North wall of the plenum, 507 to 508', 'x', -43.125, -42.125, 39.5, 65.75, 242, 254.125, 1, s=N5, thru=False, holes=[lint(48.23, 63.23, 2 + 2 * IN, 8.5)])
W('North wall of the plenum, 508 to 509', 'x', -43.125, -42.125, 65.75, 88.9167, 242, 252.125, 1, None, 'm', s=N5, thru=False, holes=[lint(71.92, 86.92, 1.5, 7.5)])
W('East step of the plenum by 509', 'z', 87.9167, 88.9167, -43.125, -27.0833, 242, 252.125, -1, 'm', 'm', s=P8 + ' (E 15\'-8")', thru=False)
W('South wall of the plenum\'s bay by 608', 'x', -28.0833, -27.0833, 66, 88.9167, 242, 252.125, -1, None, 'm', s=P8 + ' (N 130\'-8")', thru=False, holes=[lint(71.75, 80.75, 3, 5)])
W('Plenum wall, 608 to the alcove', 'z', 66, 67, -27.0833, -17, 242, 254.125, -1, None, 'm', s=P8 + ' (E 36\'-7")', thru=False)
W('North wall of the alcove', 'x', -18, -17, 38.5, 67, 242, 254.125, -1, 'p', 'm', s=P8 + ' (N 120\'-7")', thru=False)
W('West wall of the alcove', 'z', 38.5, 39.5, -18, 18, 242, 255.125, -1, 'p', 'p', s=P8 + ' (E 64\'-1", then 27\'-6" to E 36\'-7")', thru=False)
W('South wall of the alcove', 'x', 17, 18, 38.5, 67, 242, 254.125, 1, 'p', 'm', s=P8 + ' (N 86\'-7")', thru=False, holes=[lint(45.37, 60.37, 2.5, 7.5)])
W('Plenum wall, the alcove to 908', 'z', 66, 67, 17, 27.0833, 242, 254.125, -1, 'm', None, s=P8 + ' (E 36\'-7")', thru=False)
W('North wall of the plenum\'s bay by 908', 'x', 27.0833, 28.0833, 66, 81, 242, 250.125, 1, None, 'm', s=P8, thru=False, holes=[lint(74.06, 79.06, 2, 4)])
W('East wall of the bay by 1009', 'z', 80, 81, 27.0833, 40, 242, 250.125, -1, 'm', None, s=P8 + ' (E 22\'-7")', thru=False)
W('South wall of the bay by 1009', 'x', 39, 40, 65.75, 80, 242, 250.125, -1, s=P8 + ' (N 63\'-7")', thru=False, holes=[lint(71.2, 78.2, 1.5, 6)])
W('South wall of the plenum, west', 'x', 40, 41, -OUT, -90.6667, 242, 249.125, -1, s=P8 + ' (N 62\'-7")', thru=False, holes=[lint(-98.12, -92.62, 1 + 8 * IN, 4.5)])
W('South wall of the plenum, 1000 to 1001', 'x', 40, 41, -90.6667, -65.75, 242, 251.3333, -1, s=P8 + ' (N 62\'-7")', holes=[lint(-84.17, -69.17, 1 + 8 * IN, 6)])
S10 = P8 + ' (N 61\'-5 1/2")'
W('South wall of the plenum, 1001 to the corridor', 'x', 42.125, 43.125, -65.75, 14.5, 242, 255.125, -1, s=S10, thru=False,
  holes=[(-58.75, 12.4, 244, 254)])
W('South wall of the plenum, the corridor to 1007', 'x', 42.125, 43.125, 20.5, 39.5, 242, 255.125, -1, s=S10, thru=False, holes=[lint(27.96, 36.96, 2.5, 7)])
W('South wall of the plenum, 1006 to 1008', 'x', 42.125, 43.125, 39.5, 65.75, 242, 254.125, -1, s=S10, thru=False, holes=[dr(42.3, 3, 7 + D8), lint(48.25, 63.25, 2, 8)])
W('Over the corridor\'s south doors', 'x', 42.125, 43.125, 14.5, 20.5, 242, 250.625, -1, s=S10, thru=False, parge=False, holes=[dr(17.5, 5, 7)])
W('Plenum\'s inside west wall', 'z', -102.6667, -102.1667, -80.9167, 40, 242, 249.125, 0, s='A-A-8: 6" block inside the perimeter columns, parged (E 205\'-9")', thru=False)
wall('Plenum\'s inside west wall', 'z', -102.1667, -102.0833, -80.8333, 39.9167, 242, 249.125, 0, s='A-A-8', thru=False)
for b in boxes:    # (its 1" layer is parging)
    if b[7] == src('Plenum\'s inside west wall: 3" block. A-A-8'): b[6] = 'parge'
srcs[src('Plenum\'s inside west wall: 3" block. A-A-8')] = 'Plenum\'s inside west wall: 1" cement parging. A-A-8'

# ------------------------------------------------------------------------------------------------ the core (A-A-11, 1/4")
C11 = 'A-A-11 rev 9'
CS = 250.625       # the corridor's slab, its underside (top El (+9'-0"))
W('North wall of the core', 'x', -5.5833, -4.5833, -13, 14.6, 242, 255.125, -1, s=C11 + ' (N 108\'-2")', thru=False)
W('Stair 3, north wall', 'x', -7.0833, -6.0833, 13.5, 26.4167, 242, 255.125, -1, 'p', 'p', s=C11 + ' (N 109\'-8")')
W('Stair 3, east wall', 'z', 25.4167, 26.4167, -7.0833, 11.7917, 242, 255.125, 1, 'p', 'p', s=C11 + ' (E 78\'-2" / 77\'-2")')
W('Stair 3, south wall', 'x', 10.7917, 11.7917, 19.65, 26.4167, 242, 255.125, 1, None, 'p', s=C11 + ' (N 92\'-9 1/2")')
W('Corridor, east wall', 'z', 20.5, 21.5, 11.7917, 42.125, 242, CS, 1, s=C11 + ', B/9 (E 82\'-1")', thru=False)
W('Corridor, west wall', 'z', 13.5, 14.5, 17.2917, 42.125, 242, CS, -1, 'm', None, s=C11 + ', B/9 (E 89\'-1")', thru=False)
W('Corridor, south wall', 'x', 17.2917, 18.2917, -14.875, 14.5, 242, CS, 1, 'p', 'm', s=C11, thru=False)
W('Corridor, west end', 'z', -14.875, -13.875, 7, 18.2917, 242, CS, -1, None, 'p', s=C11 + ' (E 117\'-5 1/2")', thru=False)
W('F.E. 50 shaft, west wall', 'z', -14.1667, -13.1667, -3.6, 4, 242, 255.125, -1, s=C11 + ' (E 116\'-9")')
SG = C11 + ': 6" block'
W('F.E. 50 shaft, north wall', 'x', -3.9167, -3.4167, -13.1667, -5.4, 242, 262.75, 0, s=SG + ' (N 107\'-0")')
W('F.E. 50 shaft, south wall', 'x', 6.5, 7, -13.1667, -3.6667, 242, 255.125, 0, s=SG + ' (N 97\'-1" on L-A-14)', holes=[(-8.4167 - 2.4167, -8.4167 + 2.4167, 242, 250.2083, 1)])
W('Closet, west wall', 'z', -3.6667, -3.1667, -4.5833, 11.2917, 242, 255.125, 0, s=SG + ' (E 106\'-9")')
W('Electric closet, west wall', 'z', 3.4167, 3.9167, 1.2917, 10.7917, 242, 255.125, 0, s=SG + ' (E 99\'-8")')
W('Electric closet, north wall', 'x', 1.2917, 1.7917, 3.9167, 15, 242, 255.125, 0, s=SG + ' (N 101\'-9 1/2")')
W('Stair 3, west wall', 'z', 15, 15.5, -6.0833, 10.7917, 242, 262.75, 0, s=SG + ' (E 88\'-7")')
W('Closets\' south wall', 'x', 10.7917, 11.2917, -3.1667, 19.65, 242, 255.125, 0, s=SG + ' (N 92\'-9 1/2")', thru=False, holes=[dr(1.18, 3, 7), dr(5.72, 2.5, 7), dr(17.655, 3.75, 7)])
U11 = 'A-A-11 (dashed: "line of wall above"), sections A/11 and C/9: the plenum\'s 1\'-0" wall over the corridor\'s slab'
W('Plenum over the corridor, by the shaft', 'x', 6.5, 7.5, -14.875, -3.1667, 251, 255.125, 1, 'p', None, s=U11)
W('Plenum over the corridor, by the closet', 'z', -4.1667, -3.1667, 7.5, 11.7917, 251, 255.125, -1, None, 'p', s=U11)
W('Plenum over the corridor, by the closets', 'x', 10.7917, 11.7917, -3.1667, 25.4167, 251, 255.125, 1, s=U11)
ST = '"4" block part. up to under side of stair"'
W('Under Stair 3\'s north platform', 'x', -1.8333, -1.5, 20.65, 25.3, 242, 248.2, 0, s=C11 + ': ' + ST)

# ------------------------------------------------------------------------------------------------ B5: the rooms and shafts over the plenum's roof
B9 = 'A-A-9 rev 9, A-A-11 (sub-level 4): 6" block'
W('B5, F.E. 50 shaft, west wall', 'z', -13.6667, -13.1667, -3.6, 4, 255.125, TOP5, 0, s=B9)
W('B5, F.E. 50 shaft, south wall', 'x', 6.5, 7, -13.1667, -3.1667, 255.125, TOP5, 0, s=B9)
W('B5, F.E. 50 shaft, east wall', 'z', -3.6667, -3.1667, -4.5, 6.5, 255.125, TOP5, 0, s=B9)
W('B5, electric closet, west wall', 'z', 3.4167, 3.9167, 1.2917, 10.7917, 255.5, TOP5, 0, s=B9)
W('B5, electric closet, north wall', 'x', 1.2917, 1.7917, 3.9167, 15, 255.5, TOP5, 0, s=B9)
W('B5, electric closet, south wall', 'x', 10.7917, 11.2917, 3.4167, 15.5, 255.5, TOP5, 0, s=B9, holes=[dr(9.2, 2.5, 4, 255.5)])
W('B5, Stair 3, north wall', 'x', -6.5833, -6.0833, 15, 25.9167, 255.125, TOP5, 0, s=B9)
W('B5, Stair 3, east wall', 'z', 25.4167, 25.9167, -6.0833, 11.2917, 255.125, TOP5, 0, s=B9 + ' (E 77\'-8")')
W('B5, Stair 3, south wall', 'x', 10.7917, 11.2917, 15.5, 25.4167, 255.125, TOP5, 0, s=B9)
CB = 'A-A-11, sub-level 4: "2" high conc. curb", 5" wide, round the conduits\' opening in Electric Closet C\'s slab, from the north wall to 805'
put((11.4163 - 5 * IN, 255.5, 1.7917), (11.4163, 255.5 + 2 * IN, 6.6247 + 5 * IN), 'curb', CB); put((11.4163, 255.5, 6.6247), (wraps['805'][0][0], 255.5 + 2 * IN, 6.6247 + 5 * IN), 'curb', CB)
A9 = 'A-A-9 rev 9: 1\'-0" double wall of the A.C. shaft, 1" parging inside'
for sg, nm in ((-1, 'northwest'), (1, 'southwest')):
    f = lambda a, b: tuple(sorted((sg * a, sg * b)))
    ends = lambda a, b: (a, b) if sg > 0 else (b, a)
    n = 'B5, ' + nm + ' A.C. shaft, '
    if sg < 0: W(n + 'north wall', 'x', -43.125, -42.125, -91.6667, -65.75, 251.3333, TOP5, 1, 'm', None, s=A9 + ' (N 146\'-8 1/2")')
    else: W(n + 'south wall', 'x', 40, 41, -91.6667, -65.75, 251.3333, TOP5, -1, 'm', None, s=A9 + ' (N 62\'-7")')
    far = 43.125 if sg < 0 else 41
    W(n + 'west wall', 'z', -91.6667, -90.6667, *f(19.5, far), 249.8333 if sg > 0 else 250.8333, TOP5, 1, 'm', 'm', s=A9 + ' (E 195\'-3")')
    W(n + 'inner wall', 'x', *f(19.5, 20.5), -91.6667, -51.0833, 255.125, TOP5, sg, 'm', 'm', s=A9)
    W(n + 'east wall', 'z', -52.0833, -51.0833, *f(19.5, 38.5), 255.125, TOP5, -1, 'm', 'm', s=A9 + ' (E 154\'-8")')
    W(n + 'wall by 60' + '1' if sg < 0 else n + 'wall by 1001', 'x', *f(37.5, 38.5), -65.75, -51.0833, 255.125, TOP5, -sg, None, 'm', s=A9)

# ------------------------------------------------------------------------------------------------ the tower's outer wall
OW = 'A-A-8, A-A-9: the tower\'s outer wall, 6" block outside the perimeter columns (N 208\'-5" / 208\'-11", A-A-18)'
F = OUT + .5; CR = 97.865
W('Outer wall, north, west part', 'x', -F, -OUT, -CR, 1.75, 242, TOP5, 0, s=OW)
W('Outer wall, north, east part', 'x', -F, -OUT, 8.25, F, 242, TOP5, 0, s=OW, holes=[dr(73.6, 3, 7), dr(66.42, 3, 7, 253.)])
W('Outer wall, east', 'z', OUT, F, -OUT, F, 242, TOP5, 0, s=OW, holes=[dr(85, 6, 8)])
W('Outer wall, south, east part', 'x', OUT, F, -41.75, OUT, 242, TOP5, 0, s=OW + '; glazed block toward the refrigeration room')
W('Outer wall, south, west part', 'x', OUT, F, -F, -48.25, 242, TOP5, 0, s=OW + '; glazed block toward the refrigeration room')
W('Outer wall, west, north part', 'z', -F, -OUT, -CR, 83.9167, 242, TOP5, 0, s=OW)
W('Outer wall, west, south part', 'z', -F, -OUT, 88.25, OUT, 242, TOP5, 0, s=OW)
W('At the elevator lobby\'s door', 'x', -102.5, -102, 1.75, 8.25, 242, TOP5, 0, s='A-A-8 rev 6: the wall set in between 130 and 133', holes=[dr(5.45, 3.75, 7)])
W('At the refrigeration room\'s door', 'x', 102, 102.5, -48.25, -41.75, 242, TOP5, 0, s='A-A-8: the wall set in between 345 and 342', holes=[dr(-43.95, 3.75, 7)])
W('Stair K-1\'s vestibule, north side', 'x', 83.4167, 83.9167, -OUT, -102.5, 242, TOP5, 0, s='A-A-8, A-A-18')
W('Stair K-1\'s vestibule, east side', 'z', -102.5, -102, 81.75, 88.25, 242, TOP5, 0, s='A-A-8, A-A-18', holes=[dr(86.6, 3, 7)])
# the northwest corner's diagonal, from 101's block to 459's
c0, c1 = -(CR + 102.75), -(CR + 102.75) + .5 * 2 ** .5
P = [[-CR, c0 + CR], [-CR, c1 + CR], [c1 + CR, -CR], [c0 + CR, -CR]]
hit = sorted((max(LO[i][1], 242), min(HI[i][1], TOP5), TAG[i]) for i in np.where((LO[:, 0] < -CR) & (LO[:, 2] < -CR) & (HI[:, 0] > -102.75) & (HI[:, 2] > -102.75) & (HI[:, 1] > 242.02) & (LO[:, 1] < TOP5 - .02))[0]
             if 'slurry' not in TAG[i] and LO[i][0] + LO[i][2] < c1 and HI[i][0] + HI[i][2] > c0)
print('in the way of the diagonal:', hit[:6])
polys.append({'pts': [[round(v, 4) for v in p] for p in P], 'bot': 242, 'top': TOP5, 'kind': 'cmu', 'src': src('A-A-8: the 6" wall across the northwest corner, from 101 to 459')})

# ------------------------------------------------------------------------------------------------ Stair J-4 (A-A-18 rev 11)
J = 'A-A-18 rev 11: 6" block'
W('Stair J-4, west wall', 'z', 71.0833, 71.5833, -OUT, -93.6667, 242, 252.625, 0, s=J + ' (E 32\'-6" / 32\'-0")', holes=[dr(-97.17, 3, 7)])
W('Stair J-4, vestibule', 'z', 75.5833, 76.0833, -OUT, -94.1667, 242, 252.625, 0, s=J + ' (E 27\'-6")', holes=[dr(-96.21, 3, 7)])
W('Stair J-4, south wall', 'x', -94.1667, -93.6667, 71.5833, 90, 242, TOP5, 0, s=J + ' (N 197\'-3")')
W('Stair J-4, east wall', 'z', 89.5, 90, -102, -94.1667, 242, TOP5, 0, s=J + ' (E 13\'-7")')
W('Stair J-4, north side', 'x', -102.25, -102, 76.0833, 89.5, 242, TOP5, 0, s='A-A-18 rev 11: 3" block before the bracing')
W('B5, Stair J-4, vestibule\'s west wall', 'z', 63.9167, 64.4167, -OUT, -97.4167, 253, TOP5, 0, s=J)
W('B5, Stair J-4, vestibule\'s south wall', 'x', -97.9167, -97.4167, 64.4167, 71.0833, 253, TOP5, 0, s=J)
W('B5, Stair J-4, west wall', 'z', 71.0833, 71.5833, -102, -94.1667, 253, TOP5, 0, s=J, holes=[dr(-99.96, 3, 7, 253.)])
W('B5, Stair J-4, southwest corner', 'z', 71.0833, 71.5833, -94.1667, -93.6667, 253, TOP5, 0, s=J)
W('Under Stair J-4\'s east platform', 'z', 85.5417, 85.875, -98, -94.25, 242, 246.46, 0, s='A-A-18: ' + ST + ' (E 17\'-8 1/2")')

# ------------------------------------------------------------------------------------------------ 2" rigid insulation under the plenum's roof slabs (A-A-8's note)
SL = json.load(open(ROOT + 'data/tower_a/b5_concrete.json', encoding='utf-8'))['slabs']
ROOMS = [[-13.2, 200, -4.6, 15.5, 300, 10.8], [15, 200, -6.1, 25.45, 300, 10.8], [39.4, 200, -17, 90, 300, 17]]
for q in SL:
    if q.get('part') or q['top'] == 253 or q['top'] < 249 or q['x0'] > 60 and q['z0'] < -90: continue
    if q['x0'] < -91 and q['z0'] < -89.8: continue
    y = q['top'] - q['t']; put((q['x0'], y - 2 * IN, q['z0']), (q['x1'], y, q['z1']), 'insul', 'A-A-8: "2" rigid insulation" under the plenum\'s roof slabs', extra=ROOMS + INSIDE)

# ------------------------------------------------------------------------------------------------ doors (A-A-6 rev 33): flush hollow metal, 1 3/4"
def door(name, axis, n0, n1, m, w, h, base, hinge, swing, mark, sheet, sill=0., curb=0., leaves=1, louvre=0, push=0, lip=1.25 * IN):
    """n0, n1: the masonry's faces (its parging in); m: the opening's middle; hinge: -1 / +1 the end the leaf hangs at; swing: -1 / +1 the side it opens to"""
    doors.append({'name': name, 'axis': axis, 'n': [round(n0, 4), round(n1, 4)], 'm': m, 'w': w, 'h': h, 'base': base, 'curb': round(curb, 5), 'sill': round(sill, 4), 'hinge': hinge, 'swing': swing, 'leaves': leaves,
                  'louvre': louvre, 'push': push, 'lip': round(lip, 5), 'src': f'{sheet}: door {mark} (A-A-6 rev 33): {name}'})
g = 1.25 * IN      # the gasketed sill of bucks Y and Z1
door('the A.C. transfer plenum', 'x', -43.125, -42.0417, -69.42, 3, 7, 242, 1, 1, 'A-3 / Z1, 1', 'A-A-8', g, D8N, lip=.5 * IN)
door('the A.C. transfer plenum', 'x', 42.0417, 43.125, 42.3, 3, 7, 242, 1, -1, 'A-3 / Z1, 1', 'A-A-8', g, D8)
door('the corridor', 'x', 42.125, 43.125, 17.5, 5, 7, 242, 0, -1, 'B-1 / Y, 3', 'A-A-8', g, 0, 2)
door('the elevator lobby', 'x', -102.5, -102, 5.45, 3.75, 7, 242, 1, -1, 'A-8 / Y, 3', 'A-A-8', g)
door('the refrigeration room', 'x', 102, 102.5, -43.95, 3.75, 7, 242, 1, 1, 'A-7 / P, 10', 'A-A-8')
door('the refrigeration room\'s maintenance shop', 'z', OUT, F, 85, 6, 8, 242, 0, -1, 'B-7 / P, 8', 'A-A-8', 0, 0, 2)
door('the closet', 'x', 10.7917, 11.2917, 1.18, 3, 7, 242, -1, 1, 'A-5 / P, 10', 'A-A-11')
door('Electric Closet C', 'x', 10.7917, 11.2917, 5.72, 2.5, 7, 242, -1, -1, 'C-18 / P, 1', 'A-A-11', louvre=1)
door('Stair 3', 'x', 10.7917, 11.2917, 17.655, 3.75, 7, 242, -1, -1, 'A-7 / P, 7', 'A-A-11', push=1)
door('the space north of Stair J-4', 'x', -F, -OUT, 73.6, 3, 7, 242, -1, 1, 'A-2 / P, 11', 'A-A-18')
door('Stair J-4\'s vestibule', 'z', 71.0833, 71.5833, -97.17, 3, 7, 242, 1, 1, 'A-2 / P, 6', 'A-A-18', push=1)
door('Stair J-4', 'z', 75.5833, 76.0833, -96.21, 3, 7, 242, 1, 1, 'A-2 / P, 7', 'A-A-18', push=1)
door('the space north of Stair J-4', 'x', -F, -OUT, 66.42, 3, 7, 253, -1, 1, 'A-2 / P, 11', 'A-A-18')
door('Stair J-4', 'z', 71.0833, 71.5833, -99.96, 3, 7, 253, -1, 1, 'A-2 / P, 7', 'A-A-18', push=1)
door('Electric Closet C', 'x', 10.7917, 11.2917, 9.2, 2.5, 4, 255.5, -1, -1, 'C-10 / P, 1', 'A-A-11, A-A-9', louvre=1)
door('Stair K-1', 'z', -102.5, -102, 86.6, 3, 7, 242, 1, -1, 'A-2 / P, 6', 'A-A-18', push=1)

out = {'_source': 'tools/plans/b6_walls.py (docs/readings/b6_b5_architecture.md)', 'srcs': srcs, 'boxes': boxes, 'polys': polys, 'doors': doors}
open(ROOT + 'data/tower_a/b6_walls.json', 'w', encoding='utf-8', newline='\n').write(json.dumps(out, separators=(',', ':'), ensure_ascii=True).replace('],[', '],\n['))
import collections
print(len(boxes), 'boxes', collections.Counter(b[6] for b in boxes), len(doors), 'doors')
