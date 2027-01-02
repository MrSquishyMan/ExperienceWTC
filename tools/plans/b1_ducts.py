"""v2.23.3: B1's ducts, Tower A -> data/tower_a/b1_ducts.json: python tools/plans/b1_ducts.py [another file to write]
Where and how big: M-A-12 rev 4 (7-31-73, WTC-546), read on the tower's columns (docs/readings/b1_mep.md 1.1 - 1.10), every wall crossed on a straight length; the window plenums stand under SCA-12's slots.
How high: section SL-1 (M-A-112 rev 1) for the west mains; the words "duct tight to steel", "rise into haunch", "set dn", "drop"; else ASSUMED within what is written for the sprinklers (SP-7, SP-8 as installed) and under Floor 1's steel less its fireproofing.
The diffusers (M-A-146 rev 10: A1 12 x 12, A2 24 x 24, DFE) lie in whole tiles of b1_ceiling.json, the nearest to the sheet's place that no lamp takes."""
import sys
import math
from level_ducts import Level, load, C, IN
L = Level(); duct = L.duct
GIR, TOP = 306.95, 307.2                                  # (under the girders and the 33" beams, El 307.13; under all else, 307.38: less the spray)
T = lambda h, top=TOP: round(top - h * IN / 2, 4)         # (the middle of a duct h inches high, its top at top)
B = lambda h, bot: round(bot + h * IN / 2, 4)             # (... its underside at bot)
B2 = {d['name']: d for d in load('b2_ducts.json')['ducts']}; CE = [load('b1_ceiling.json'), load('b1_pan.json')]
def r(at, n, ways, w, h, cfm): return [(a, n, y, w, h, cfm) for a in (at if isinstance(at, (list, tuple)) else [at]) for y in ways]
def parts(mid, whole, *w):
    """where a duct's end parts into two or three side by side (.3" between them): their middles in ft from the side of the larger ordinate"""
    o, a = [], mid + whole * IN / 2 + .15 * IN
    for q in w: o.append(round(a - (q / 2 + .15) * IN, 4)); a -= (q + .3) * IN
    return o
def low(n):
    """a riser of B2's where it ends: E, N, El, its size E - W and N - S (in)"""
    d = B2.get(n + ', B2, up') or B2[n + ', B2']; p = d['pts'][-1]; s = [v * 12 for v in d['size'][-1][1:]]; return round(C - p[0], 4), round(C - p[2], 4), round(p[1] + 302, 3), round(s[0], 2), round(s[1], 2)
SD = dict(side=[1, 0, 0])
# ---------------------------------------------------------------- the ceiling diffusers and registers
WHOLE, LAMPS = [], []
for D in CE:
    for z in D['zones']:
        if z.get('mat') == 'paint': continue
        WHOLE += [(z['h'], *t[:4]) for t in z['tiles'] if abs(t[2] - t[0] - 1) < .03 and abs(t[3] - t[1] - 1) < .03]
    LAMPS += [f[:5] for f in D['fixtures']]
CDS, CRS, bad, TAKEN = [], [], [], []
def tiles(e, n, k):
    """the middle of the k x k whole tiles nearest to a place, and their ceiling's height"""
    x, z = C - e, C - n; best = None; near = [t for t in WHOLE if abs((t[1] + t[3]) / 2 - x) < 4 and abs((t[2] + t[4]) / 2 - z) < 4]; at = {(round(t[1], 1), round(t[2], 1)): t for t in near}
    for t in near:
        g = [at.get((round(t[1] + i, 1), round(t[2] + j, 1))) for i in range(k) for j in range(k)]
        if any(q is None or abs(q[0] - t[0]) > .01 for q in g): continue
        b = (min(q[1] for q in g), min(q[2] for q in g), max(q[3] for q in g), max(q[4] for q in g))
        if any(b[0] < f[2] - .05 and b[2] > f[0] + .05 and b[1] < f[3] - .05 and b[3] > f[1] + .05 for f in LAMPS + TAKEN): continue
        m = ((b[0] + b[2]) / 2, (b[1] + b[3]) / 2); d = abs(m[0] - x) + abs(m[1] - z)
        if best is None or d < best[0]: best = (d, m, t[0], b)
    if best is None: bad.append(('no whole tiles', e, n, k)); return e, n, 303.0
    if best[0] > 1.6: bad.append(('moved %.1f ft' % best[0], e, n, k))
    TAKEN.append(best[3]); return round(C - best[1][0], 4), round(C - best[1][1], 4), best[2]
def over(x, z, half):
    """the lowest level duct over a place, its underside's El - 302"""
    best = None
    for d in L.out:
        for i, (a, b) in enumerate(zip(d['pts'], d['pts'][1:])):
            if abs(a[1] - b[1]) > .02 or abs(a[0] - b[0]) > .02 and abs(a[2] - b[2]) > .02: continue
            s = [q for q in d['size'] if q[0] <= i][-1]; al = abs(b[0] - a[0]) > abs(b[2] - a[2]); lo, hi = sorted((a[0], b[0]) if al else (a[2], b[2])); off = abs((z - a[2]) if al else (x - a[0])); t = x if al else z
            if lo <= t <= hi and off <= s[1] / 2 - half + .02: y = a[1] - s[2] / 2; best = (y, d, i, abs(t - (a[0] if al else a[2])), s[1] * 12 - 24 * off) if best is None or y < best[0] else best
    return best
def cd(e, n, kind, cfm, frm=None, size=(13, 8), el=None, name='', vd=True):
    """a ceiling diffuser "A2-10": A1 12 x 12, A2 24 x 24, its neck's diameter in inches; frm: where its tap leaves the main's side (E or N, the other ordinate the diffuser's own), el: the tap's middle"""
    t, neck = kind.split('-'); neck = int(neck); k = 2 if t == 'A2' else 1; e1, n1, h = tiles(e, n, k); w = max(size[0], 0)
    if frm:
        ax, v = frm; far = .5 * max(neck, w) * IN + .12; p0 = (v, n1) if ax == 'E' else (e1, v); m = e1 if ax == 'E' else n1; sg = 1 if m > v else -1; p1 = (m + sg * far, None) if ax == 'E' else (None, m + sg * far)
        if abs(m - v) < far + .3: bad.append(('tap too short', name, e, n, round(abs(m - v), 2)))
        duct(f'{name}, tap {len(CDS) + 1}, B1', f'the tap of the diffuser {kind}, {cfm} cfm ({size[0]} x {size[1]})', [(*p0, el), (*p1, None)], [(0, *size)], end='cap', plain=[0], **({'vds': [(0, min(1.0, abs(m - v) * .4))]} if vd and abs(m - v) > 2.2 else {}))
    x, z = C - e1, C - n1; b = over(x, z, neck * IN / 2)
    if b is None: bad.append(('no duct over the diffuser', name, e, n, round(e1, 2), round(n1, 2))); return
    b[1].setdefault('bare', []).append([b[2], round(max(0, b[3] - .9), 3), round(b[3] + .9, 3)])
    CDS.append(dict(at=[round(x, 4), round(b[0], 4), round(z, 4)], side=24 if t == 'A2' else 12, neck=neck, cfm=cfm, kind=kind, low=round(h - 302, 4), duct=b[1]['name']))
def cr(e, n, w, h, what, at, k=None, snap=True):
    """a register in the ceiling, its neck up into the underside of the duct over it"""
    if snap: e, n, el = tiles(e, n, k or max(1, round(w / 12)))
    else: el = k
    x, z = C - e, C - n; b = over(x, z, min(w, h) * IN / 2 - .1)
    if b is None: bad.append(('no duct over the register', at, e, n)); return
    b[1].setdefault('bare', []).append([b[2], round(max(0, b[3] - h * IN / 2 - .3), 3), round(b[3] + h * IN / 2 + .3, 3)]); CRS.append(dict(at=[round(x, 4), round(el - 302, 4), round(z, 4)], w=w, h=h, what=what, where=at, up=round(b[0], 4), into=b[1]['name']))

# ================================================================ 1.1 the west perimeter, IS S7-20 (north) and IS S7-25 (south): down from the 7th floor through the corner shafts; "duct covered with 2 separate layers of wire lath & 1" vermiculite plaster"
LOM, HIM, PLE, EE = 304.66, 306.67, 307.95, 195.2; cov = lambda *k: dict(cover=1, r=.1, plain=list(range(40)), hang=False)
mw = lambda w: round(EE + w * IN / 2, 4)                  # (its east side runs straight)
W20, W25 = 'IS S7-20, B1', 'IS S7-25, B1'; WP = "the Concourse's west windows, from the 7th floor"
S = 1 / 2 ** .5
duct(W20, WP + ': riser and main (54, 46, 42, 36 x 10; "set dn" 32, 26, 22 x 10)', [(202.82, 203.07, 311.0), (None, None, HIM), (mw(54), round(203.07 - (202.82 - mw(54)), 4), None), (None, 190.5, None), (mw(46), 185.5, None), (None, 174.0, None), (mw(42), 171.0, None), (None, 166.8, None), (mw(36), 163.8, None), (None, 154.6, None), (None, 151.4, LOM), (None, 151.0, None), (mw(32), 149.9, None), (None, 147.0, None), (mw(26), 143.8, None), (None, 137.2, None), (mw(22), 133.8, None), (None, 117.0, None)],
     [(0, 54, 10), (4, 46, 10), (6, 42, 10), (8, 36, 10), (12, 32, 10), (14, 26, 10), (16, 22, 10)], side=[S, 0, -S], shift=[3, 5, 7, 9, 11, 13, 15], vds=[(2, 2.2)], **cov())
duct(W20 + ', its foot', WP + ' (20 x 6), west under its last plenum', [(mw(22), 117.0, LOM), (mw(20), 116.0, None), (None, 115.9, None), (None, 114.9, None), (None, 108.9, None), (200.2, None, None)], [(0, 22, 10), (1, 20, 10), (3, 20, 6)], shift=[0], vds=[(3, 1.2)], **cov())
duct(W25, WP + ': riser and main (54, 42, 36 x 10; "set dn" 32, 26, 22 x 10)', [(202.82, 4.08, 311.0), (None, None, HIM), (mw(54), round(4.08 + (202.82 - mw(54)), 4), None), (None, 29.9, None), (mw(42), 33.6, None), (None, 39.6, None), (mw(36), 41.8, None), (None, 51.6, None), (None, 54.8, LOM), (None, 55.4, None), (mw(32), 56.6, None), (None, 60.0, None), (mw(26), 61.8, None), (None, 70.0, None), (mw(22), 71.7, None), (None, 79.9, None)],
     [(0, 54, 10), (4, 42, 10), (6, 36, 10), (10, 32, 10), (12, 26, 10), (14, 22, 10)], side=[S, 0, S], shift=[3, 5, 7, 9, 11, 13], vds=[(2, 18.5)], **cov())
duct(W25 + ', its foot', WP + ' (22 x 8; 20 x 6), plain behind the vestibule\'s wall', [(mw(22), 79.9, LOM), (None, 81.0, None), (None, 92.0, None), (None, 93.2, None), (mw(20), 94.2, None), (None, 98.4, None), (200.2, None, None)], [(0, 22, 10), (1, 22, 8), (3, 22, 6), (4, 20, 6)], shift=[3], r=.1, plain=[0], vds=[(4, 1.2)])
def last(main, n, nb):
    """the 20 x 6 at the main's foot turned west and up into the last plenum"""
    plenum(n, 'T', main, LOM); e1 = CEN - 7 * IN - .005; c = cov() if main == W20 else dict(r=.1)
    duct(f'{main}, branch at N {n:.0f}', f'{WP}: 20 x 6, "set up"', [(200.2, nb, LOM), (round(e1 - .15 - 3.29, 3), None, None) if e1 - 3.44 > 200.25 else (200.4, None, None), (round(e1 - .15, 3), None, PLE), (round(e1, 3), None, None)], [(0, 20, 6)], shift=[1], **c)
CEN = 205.14                                              # (SCA-12's slots, E 205.21 - 205.96: the plenum under them, its collar against the spandrel)
PL = dict(R=(74, 72, 432), S=(38, 36, 216), T=(50, 48, 432)); PLEN = []
def plenum(n, kind, main, y, nb=None, w=20):
    """a linear grille plenum and its branch "20 x 6 set up": off the main's west side, level, at 45 degrees up, level into the plenum"""
    nb = nb or n; l, col, cfm = PL[kind]; rise = PLE - y; t = f'type {kind}, {cfm} cfm: {col // 12}\'-0" x 1\'-0" x 10" inside its 1" lining'
    duct(f'{main}, plenum at N {n:.0f}', f'{WP}: a linear grille plenum {t}', [(CEN, n + l * IN / 2, PLE), (None, n - l * IN / 2, None)], [(0, 14, 12)], start='cap', end='cap', plain=[0], hang=False, cover=1)
    PLEN.append(dict(at=[round(C - 205.52, 4), round(PLE + .5 - 302, 4), round(C - n, 4)], l=col, cut=kind == 'T'))
    return rise
def branch(n, kind, main, e0, y, nb=None, w=20):
    nb = nb or n; rise = plenum(n, kind, main, y); e1 = CEN - 7 * IN - .005; es = max(e0 + .45, e1 - .25 - rise)
    P = [(e0 + .005, nb, y), (round(es, 3), None, None), (round(e1 - .2, 3), None, PLE), (round(e1, 3), None, None)]
    duct(f'{main}, branch at N {n:.0f}', f'{WP}: {w} x 6, "set up"', P, [(0, w, 6)], shift=[1], vds=[(0, .47)] if es - e0 > .9 else [], **cov(), **(dict(cut=[(204.1, 203.56, nb + w * IN / 2 + .25, nb - w * IN / 2 - .25, 306.4, 308.3)]) if main == W20 and kind == 'T' else dict(cut=[(201.58, 200.72, nb + w * IN / 2 + .25, nb - w * IN / 2 - .25, y + 200.72 - es - .62, y + 201.58 - es + .62)]) if main == W25 and y == LOM else {}))
SIDE20 = {188.58: 54, 178.58: 46, 168.58: 42, 158.58: 36}
for n in (188.58, 178.58, 168.58, 158.58): branch(n, 'R', W20, EE + SIDE20[n] * IN, HIM)
branch(148.58, 'R', W20, EE + 32 * IN, LOM); branch(138.58, 'R', W20, EE + 26 * IN, LOM, nb=138.83); branch(129.62, 'T', W20, EE + 22 * IN, LOM, nb=128.63)
for n, w in ((28.58, 54), (38.58, 42), (48.58, 36)): branch(n, 'R', W25, EE + w * IN, HIM)
branch(58.58, 'R', W25, EE + 32 * IN, LOM); branch(68.58, 'R', W25, EE + 26 * IN, LOM); branch(76.9, 'T', W25, EE + 22 * IN, LOM)

branch(18.58, 'R', W25, EE + 54 * IN, HIM)   # (M-A-12 feeds it, the last one and the two "S" by a 24 x 6 split off the main's top; here each off the main beside it: the same plenums, ASSUMED)
def small(n, main):
    """(it begins where the main turns aslant: cut along that one's side)"""
    e1 = CEN - 7 * IN - .005; plenum(n, 'S', main, HIM); duct(f'{main}, branch at N {n:.0f}', f'{WP}: 11 x 6, "set up"', [(EE + 54 * IN + .035, n, HIM), (round(e1 - .2 - (PLE - HIM), 3), None, None), (round(e1 - .2, 3), None, PLE), (round(e1, 3), None, None)], [(0, 11, 6)], shift=[1], trim=[main, 1], **cov())
small(197.1667, W20); small(10.0, W25)
def round_door(nd, main, e0):
    """over a revolving door: 20 x 6 split into two 12 x 6, each under a small plenum (type "U", curved on the sheet, straight here) below SCA-12's curved slot"""
    q = dict(zip((1, -1), parts(nd, 20, 9.85, 9.85))); ew = 203.2; c = cov() if main == W20 else dict(r=.1, plain=list(range(9)), hang=False)
    duct(f'{main}, branch to the revolving door at N {nd:.0f}', f"{WP}: 20 x 6, equal split", [(e0 + .005, nd, LOM), (201.9, None, None)], [(0, 20, 6)], **c)
    for sg, nm in ((1, 'north'), (-1, 'south')):
        duct(f'{main}, revolving door at N {nd:.0f}, {nm}', f'{WP}: 12 x 6', [(201.9, q[sg], LOM), (ew, None, None), (None, round(nd + sg * 3.95, 3), None)], [(0, 9.85, 6), (1, 12, 6)], swell=[1], end='cap', split='L' if sg > 0 else 'R', **c); top = LOM + 3 * IN + .004
        duct(f'{main}, revolving door at N {nd:.0f}, {nm}, its plenum', f'{WP}: a linear grille plenum type U, 212 cfm', [(ew, nd + sg * 3.45, top), (None, None, top + .3), (None, None, top + 1.3), (None, None, 308.45)], [(0, 11, 10), (2, 24, 10)], side=[1, 0, 0], end='cap', plain=[0, 1, 2], hang=False, noriser=1)
        PLEN.append(dict(at=[round(C - ew, 4), round(308.62 - 302, 4), round(C - nd - sg * 3.45, 4)], l=22, x=1, cut=False))
last(W20, 109.7, 108.72); last(W25, 97.6, 98.4)
round_door(118.5833, W20, EE + 22 * IN) ; round_door(88.5833, W25, EE + 22 * IN)
# ================================================================ 1.3 the substation: IS S7-1 and RA S7-1, shaft S7-1 in its north wall
SB = 'the main substation'; e, m, el, w, d = low('ACS-S5-2'); HS = T(18); NS = 190.6
duct('IS S7-1, B1', SB + ': riser IS S7-1, its head and the 66 x 18 out of it, tight to the steel', [(e, m, el), (None, None, HS), (None, 203.1, None), (118.65, 201.3, None), (None, 194.0, None)], [(0, w, d), (1, 46, 18), (3, 66, 18)], swell=[1], square=[], r=.05, shift=[2], plain=[0, 1], access=[(118.65, 199.6, HS)], **SD)
a, b = parts(118.65, 66, 32.85, 32.85)
duct('IS S7-1, west, B1', SB + ' (34, 25 x 18, 18 x 16)', [(a, 194.0, HS), (None, NS, None), (128.3, None, None), (129.8, None, None), (136.8, None, None), (138.8, None, None), (147.0, None, None)], [(0, 32.85, 18), (1, 34, 18), (3, 25, 18), (5, 18, 16)], swell=[1], r=.1, plain=[0], end='cap', insul=1, split='L', regs=r([125.9, 134.0, 145.0], NS, 'NS', 30, 12, 915))
duct('IS S7-1, east, B1', SB + ' (34, 25 x 18, 18 x 16)', [(b, 194.0, HS), (None, NS, None), (109.0, None, None), (107.5, None, None), (101.9, None, None), (100.0, None, None), (94.0, None, None)], [(0, 32.85, 18), (1, 34, 18), (3, 25, 18), (5, 18, 16)], swell=[1], r=.1, plain=[0], end='cap', insul=1, split='R', regs=r([111.6, 104.6, 96.8], NS, 'NS', 30, 12, 915))
e, m, el, w, d = low('ACR-S5-2, return')
duct('RA S7-1, B1', SB + ': riser RA S7-1, its register in the shaft\'s wall at the floor, type "H", 48 x 36, with a fusible link fire damper', [(e, m, el), (None, None, 296.6), (None, 203.1, None), (None, 201.6, None), (None, 200.66, None)], [(0, w, d), (1, 46, 24), (3, 46, 36)], square=[1], plain=[0, 1, 2, 3], end='grille', hang=False, cfm='11,600 cfm', **SD)

# ================================================================ 1.7 IS S7-13 by column 507: the corridors, the east area, the lobbies
e, m, el, w, d = low('ACS-S5-3'); I13 = 'IS S7-13, B1'; H0 = 305.35; BOT = 304.77          # (its head under the sprinklers' 6" main, +12'-7 1/2"; from N 151 over their 4" main, +10'-5 1/2")
duct(I13, 'the corridors: riser IS S7-13, its head (70 x 20)', [(e, m, el), (None, None, H0), (None, 148.0, None)], [(0, w, d)], square=[1], plain=[0, 1], **SD)
a, b = parts(e, 70, 24.85, 44.85); NW_, NE_, NM, PASS = 155.05, 152.05, 88.0833, 103.8; HE = 305.25
duct(I13 + ', west', 'the corridor behind the pump room (25 x 20, 30 x 18, 30 x 16)', [(a, 148.0, H0), (None, 149.2, None), (None, 151.4, B(20, BOT)), (None, NW_, None), (68.2, None, None), (69.6, None, B(18, BOT)), (78.3, None, None), (80.9, None, B(16, BOT)), (86.4, None, None)], [(0, 24.85, 20), (3, 30, 20), (5, 30, 18), (7, 30, 16)], swell=[3], shift=[1, 4, 6], r=.2, plain=[0, 2], vds=[(5, 1.6)])
yb, yt = B(10.85, BOT), round(BOT + (16 - 2.425) * IN, 4)
duct(I13 + ', north', "the corridor north of the substation's east side: the split's upper 5\" (30 x 5), 12 x 10, 10 x 8", [(86.4, NW_, yt), (88.5833, None, None), (None, 157.0, None), (None, 158.6, None), (None, 179.6, None), (None, 180.8, None), (None, 202.9, None)], [(0, 30, 4.85), (3, 12, 10), (5, 10, 8)], square=[1], plain=[0, 1], end='cap', vds=[(3, 1.9)])
H10, L12 = B(10, 303.08), B(12, 303.08)
duct(I13 + ', west, on', 'the passage between 504 and 505: the split\'s lower 11" (30 x 11), 37 x 12, 44 x 10 under the steam pipes, 34 x 12, 30 x 12', [(86.4, NW_, yb), (90.6, None, None), (93.9, 155.45, B(12, BOT)), (PASS, None, None), (None, 153.0, None), (None, 150.0, H10), (None, 135.6, None), (None, 133.6, L12), (None, 122.0, None), (None, 120.8, None), (None, 94.0, None)],
     [(0, 30, 10.85), (2, 37, 12), (5, 44, 10), (7, 34, 12), (9, 30, 12)], shift=[1, 4, 6], r=.2, plain=[0])
SUP = 306.1; H12W, H10W = T(12, SUP), T(10, SUP)           # (west of the passage the main corridor's supply keeps under the janitor's exhaust that crosses it)
duct(I13 + ', main corridor, west', 'the main corridor and the west vestibule (28 x 12, 19 x 12, 16 x 10, 10 x 10)', [(PASS, 94.0, L12), (None, 92.9, None), (round(PASS + 92.9 - NM, 3), NM, None), (110.4, None, None), (115.4, None, H12W), (122.5, None, None), (124.3, None, None), (158.2, None, None), (159.8, None, None), (172.2, None, None), (176.6, 86.7292, None), (201.4, None, None)], [(0, 30, 12), (3, 28, 12), (6, 19, 12), (8, 16, 10), (10, 10, 10)], shift=[3, 9], r=.15, plain=[0, 1, 2], end='cap')
EX = 12.5833; DG = 120.1                                    # (beside Freight Elevator 5's shaft, cut in later: the sheet has the main on E 17 and a diffuser where the shaft is; the slant 2 ft northeast of the sheet's, clear of the elevator's closet: ASSUMED)
duct(I13 + ', east', "the corridor behind the pump room, the east area (45 x 20, 54 x 16, 50 x 16, 44 x 16)", [(b, 148.0, H0), (None, NE_, None), (57.0, None, None), (55.0, None, HE), (47.0, None, None), (44.0, None, None), (round(NE_ - DG, 4), None, None), (EX, round(DG + EX, 4), None), (None, 127.0, None), (None, 125.6, None), (None, 118.0, None)], [(0, 44.85, 20), (3, 54, 16), (5, 50, 16), (9, 44, 16)], shift=[2], r=.2, plain=[0])
H14 = T(14, GIR)
duct(I13 + ', east, on', "the east area beside the escalators' pit (48 x 14, 42 x 14, 38 x 14)", [(EX, 118.0, HE), (None, 115.6, None), (None, 101.6, None), (None, 100.2, None), (None, 97.4, 304.6333), (None, NM, None), (25.75, None, None), (29.8, None, T(12, GIR)), (43.5, None, None)], [(0, 44, 16), (1, 48, 14), (3, 42, 14), (5, 38, 14), (7, 32, 12)], shift=[3, 6], swell=[5], r=.2, plain=[0])
duct(I13 + ', main corridor, east', 'the main corridor (32 x 12, 18 x 14, 18 x 10)', [(43.5, NM, T(12, GIR)), (45.0, None, H14), (78.5, None, None), (79.7, None, T(10, GIR)), (97.0, None, None)], [(0, 32, 12), (1, 18, 14), (3, 18, 10)], shift=[0, 2], plain=[0])
n1, n2 = parts(NM, 18, 11.85, 5.85); HM = T(10, GIR)
duct(I13 + ', main corridor, its end', "the main corridor's middle (12 x 10 of the split; 16 x 10 over the 15\" neck)", [(97.0, n1, HM), (100.0, None, None), (101.4, NM, None), (104.6, None, None)], [(0, 11.85, 10), (2, 16, 10)], shift=[1], plain=[0], end='cap')
duct(I13 + ', south passage', "the passage between 904 and 905: 6 x 10 of the split, 14 x 6 under the toilets' exhaust, 10 x 6", [(97.0, n2, HM), (97.6, None, None), (101.5, 86.55, 303.8), (104.0833, None, None), (None, 69.0, None), (None, 68.0, None), (None, 59.8, None)], [(0, 5.85, 10), (2, 14, 6), (6, 10, 6)], shift=[1], r=.2, plain=[0], end='cap')
for q in ((88.5, 201, None), (88.5, 179, None)): cd(q[0], q[1], 'A2-10', 255, name=I13 + ', north')
cd(88.5, 155.05, 'A2-10', 255, name=I13 + ', west, on')
cd(77.0, 151.7, 'A2-15', 670, ('N', NW_ - 15 * IN - .005), (17, 8), B(8, BOT + .05), I13 + ', west'); cd(51.5, 151.7, 'A2-15', 670, name=I13 + ', east')
for q in ((102.5, 137), (105.7 - 2.1, 105.7)): cd(*q, 'A2-10', 270, name=I13 + ', west, on')
cd(108.0, 122.3, 'A2-10', 270, ('E', PASS + 17 * IN + .005), (13, 8), B(8, 303.1), I13 + ', west, on')
for e_ in (156, 130): cd(e_, NM, 'A2-15', 690, name=I13 + ', main corridor, west')
for e_ in (103.5, 77.3, 50.2): cd(e_, NM, 'A2-15', 690, name=I13 + ', main corridor, east')
for e_ in (200.3, 179.9): cd(e_, 86.7292, 'A1-8', 175, name=I13 + ', main corridor, west')
for n_ in (71.3, 61.0): cd(103.6, n_, 'A1-8', 150, name=I13 + ', south passage')
for n_ in (120.0, 104.0, 91.9): cd(11.8, n_, 'A2-10', 360, name=I13 + (', east' if n_ > 118 else ', east, on'))   # (the sheet's southernmost at N 88.4, under the elbow)
duct(I13 + ', over the white ceiling, B1', "under the escalators' pit: 22 x 5", [(EX + 2.0 + .005, 104.0, 304.75), (25.9, None, None)], [(0, 22, 5)], end='cap', plain=[0])
def aslant(name, e0, side, n1_, e2, *q):
    """a 13 x 8 off the slanting 50 x 16, square to it, then straight along N n1_ to E e2, over the diffusers q"""
    k = 25 * IN * S + .003; a0, a1 = e0 - side * k, DG + e0 + side * k; l = (n1_ - a1) * side; duct(f'{I13}, {name}, B1', 'a tap of the slanting 50 x 16 (13 x 8)', [(round(a0, 4), round(a1, 4), HE), (round(a0 - side * l, 4), n1_, None), (e2, None, None)], [(0, 13, 8)], r=.2, end='cap', plain=[0])
    for e_ in q: cd(e_, n1_, 'A2-10', 360, name=f'{I13}, {name}')
aslant('the northeast corridor', 29.0, 1, 151.9167, 10.9, 24.6, 11.6); aslant('the east area, west', 19.5, -1, 136.9167, 25.7, 24.6); aslant('the east area, north', 15.2, 1, 137.9167, 10.5, 11.3)
def fixed(e_, n_, kind, cfm, h):
    """a diffuser in a plaster ceiling: exactly at its place"""
    t, neck = kind.split('-'); x, z = C - e_, C - n_; b_ = over(x, z, int(neck) * IN / 2); CDS.append(dict(at=[round(x, 4), round(b_[0], 4), round(z, 4)], side=24 if t == 'A2' else 12, neck=int(neck), cfm=cfm, kind=kind, low=round(h - 302, 4), duct=b_[1]['name'], plaster=1))
fixed(24.8, 104.0, 'A2-10', 360, 303.5); cd(24.8, NM, 'A2-10', 360, name=I13 + ', east, on')
# the southeast corridor and the south vestibule
SE = 28.5; H6 = 304.95
duct(I13 + ', southeast corridor', 'the southeast corridor and the south vestibule (40, 34, 26, 18 x 6)', [(22.3, NM - 19 * IN - .005, H6), (None, 83.6, None), (SE, None, None), (None, 79.5, None), (None, 78.0, None), (None, 60.0, None), (None, 58.5, None), (None, 38.0, None), (None, 36.5, None), (None, 7.2, None), (None, 5.2, None), (31.2, None, None), (32.3, None, None), (44.6, None, None)], [(0, 40, 6), (4, 34, 6), (6, 26, 6), (8, 18, 6), (12, 10, 6)], r=.1, end='cap', plain=[0, 1], vds=[(4, 1.0)])
for n_ in (70.8, 49.0, 26.7): cd(SE, n_, 'A2-10', 290, name=I13 + ', southeast corridor')
for e_ in (43.5, 33.7): cd(e_, 5.2, 'A1-8', 175, name=I13 + ', southeast corridor')
# the four passenger lobbies, each on a branch off the main's underside that passes under the fire main and the sprinklers' 3" main
for e_, off, top, w_, h_ in ((157.0, 2.4, SUP - 1, 12, 4), (130.3, 2.4, SUP - 1, 12, 4), (76.5, -2.2, H14 - 7 * IN, 10, 7), (50.5, 2.4, H14 - 7 * IN, 10, 7)):
    y = round(304.68 + h_ * IN / 2, 4); e1, n1_, _ = tiles(e_, 108.5, 1); TAKEN.pop(); es = e_ + off
    duct(f'{I13}, lobby at E {e_:.0f}', f"the passenger elevators' lobby ({w_} x {h_})", [(es, NM, top - .004), (None, None, y), (None, 90.6, None), (e1, 95.0, None), (None, 109.8, None)], [(0, w_, h_ if h_ > 4 else 4)], square=[1], shift=[2], plain=[0, 1], end='cap', vds=[(3, 1.0)], **SD)
    for n_ in (97.8, 108.5): cd(e1, n_, 'A1-6', 115, name=f'{I13}, lobby at E {e_:.0f}')
for e_, at in ((157.3, 'over the door of the elevator pad storage'), (130.3, "over the door of the janitor's closet")):
    duct(f'transfer register, {at}, B1', 'transfer air: a top register, type E, 10 x 6, 120 cfm', [(e_, 111.67, 301.55), (None, 111.0, None)], [(0, 10, 6)], start='grille', end='grille', plain=[0], hang=False)
duct('transfer duct across the west vestibule, B1', 'transfer air from the commissary to the maintenance storage: 24 x 12, open at both ends', [(190.1, 84.79, 304.5), (None, 92.8, None)], [(0, 24, 12)], start='grille', end='grille', plain=[0])

# ================================================================ 1.5 the janitorial office: IS S7-12 by column 507, RA S7-10's way out of it, the ceiling transfer grilles
JO = 'the janitorial office'; e, m, el, w, d = low('ACS-S5-5, by 507'); ET = 68.5; H10J = T(10, GIR); HH = 308.0
duct('IS S7-12, B1', JO + ': riser IS S7-12, its head; over the corridor in the haunch between two beams (36 x 10), 24 x 10', [(e, m, el), (None, None, 305.85), (None, 147.6, None), (ET, 151.6, HH), (None, 158.5, None), (None, 161.4, H10J), (None, 181.3, None)], [(0, w, d), (4, 36, 10), (5, 24, 10)], square=[1], shift=[2, 4], plain=[0], access=[(e, 145.0, 305.85)], **SD)
a, b, c = parts(ET, 24, 6.85, 9.85, 6.7); JN = 182.9792
duct('IS S7-12, west, B1', JO + ' (7 x 10 of the split)', [(a, 181.3, H10J), (None, JN, None), (70.6, None, None), (71.8, None, None), (75.0, None, None)], [(0, 6.85, 10), (3, 13, 7)], r=.15, plain=[0, 1, 3], end='cap', vds=[(3, .8)])
duct('IS S7-12, east, B1', JO + ' (7 x 10 of the split)', [(c, 181.3, H10J), (None, JN, None), (66.4, None, None), (65.2, None, None), (53.5, None, None)], [(0, 6.7, 10), (3, 13, 7)], r=.15, plain=[0, 1], end='cap', vds=[(3, 1.4)])
duct('IS S7-12, north, B1', JO + ' (10 x 10 of the split, 20 x 6)', [(b, 181.3, H10J), (None, 184.4, None), (None, 185.8, None), (None, 195.2, None)], [(0, 9.85, 10), (2, 20, 6)], plain=[0])
a, b = parts(b, 20, 9.85, 9.85); NJ = 196.9792
duct('IS S7-12, northwest, B1', JO + ' (12 x 6)', [(a, 195.2, H10J), (None, NJ, None), (75.0, None, None)], [(0, 9.85, 6), (1, 12, 6)], swell=[1], r=.15, plain=[0], end='cap', vds=[(1, 1.4)]); duct('IS S7-12, northeast, B1', JO + ' (12 x 5)', [(b, 195.2, H10J), (None, NJ, None), (57.5, None, None)], [(0, 9.85, 6), (1, 12, 5)], swell=[1], r=.15, plain=[0], end='cap', vds=[(1, 1.4)])
for e_, n_, cfm, nm in ((74.3, NJ, 250, 'northwest'), (58.2, NJ, 160, 'northeast'), (74.3, JN, 330, 'west'), (54.2, JN, 330, 'east')): cd(e_, n_, 'A2-8', cfm, name='IS S7-12, ' + nm)
cd(74.3, 166.0, 'A2-8', 330, ('E', ET + 1.005), (13, 7), H10J, 'IS S7-12'); cd(54.2, 166.0, 'A2-8', 330, ('E', ET - 1.005), (13, 7), H10J, 'IS S7-12')
# its return, 24 x 14: in the haunch over the corridor, along the core's east wall, over the main corridor and down into the toilets' exhaust (so on the sheet)
ER, NR, HR = 51.2, 148.75, 307.95; HR2 = T(14, TOP); HR3 = T(14, 306.2); TXT = 306.98   # (along the core's wall under the 33 WF 220)
duct('RA S7-10, the office, B1', "return air of the janitorial office (24 x 14, two register bodies 18 x 12): in the haunch over the corridor, along the core's east wall, over the main corridor and down into the toilets' exhaust TX S7-1", [(ER, 162.6, HR), (None, 151.6, None), (None, 150.9, None), (None, NR, None), (48.9, None, None), (45.4, None, HR2), (41.0, None, None), (37.9, None, HR3), (34.15, None, None), (None, 111.0, None), (None, 105.0, T(14, 307.05)), (None, 94.83, None), (38.5, None, None), (None, 93.5, None), (None, 90.8, HR), (None, 85.0, None), (None, None, TXT + .004)], [(0, 24, 14)], shift=[4, 6, 9, 13], plain=[10, 11, 12], r=.15, start='cap', vds=[(8, 1.5)], square=[15], regs=r(ER, 161.2, 'EW', 18, 12, 860))

# ================================================================ 1.6 the pump room: IS S7-2 by column 1107 down the office's east wall; RA S7-10
PR = 'the pump room'; e, m, el, w, d = low('ACS-S5-2, 28 x 13'); H13 = T(13, GIR); EP2 = 46.45
duct('IS S7-2, B1', PR + ': riser IS S7-2, its head; along the janitorial office\'s east wall (28 x 13), fireproofed over its first 8 ft', [(e, m, el), (None, None, H13), (None, 195.9, None), (EP2, round(195.9 - (e - EP2), 4), None), (None, 172.05, None), (36.6, None, None), (35.0, None, None), (24.2, None, None), (22.6, None, None), (14.9, None, None)], [(0, w, d), (6, 20, 13), (8, 16, 10)], square=[1], r=.1, plain=[0, 1], end='cap', insul=1, regs=r([38.6], 172.05, 'NS', 12, 8, 385) + r([26.1, 16.8], 172.05, 'NS', 12, 8, 385), **SD)
e, m, el, w, d = low('ACR-S5-3, return'); H18 = T(18); H18L = B(18, 304.64); R10 = 'RA S7-10, B1'
duct(R10, "return from the corridor behind the pump room: riser RA S7-10, its head; along the pump room's south wall (36 x 18), to its register in the corridor's ceiling", [(e, m, el), (None, None, H18), (20.5, None, None), (None, 149.6, None), (17.4, None, None), (11.0, None, H18L), (5.0833, None, None), (None, 142.3, None)], [(0, 36, 18)], r=.1, square=[1], shift=[4], plain=[0, 2, 3, 4, 5, 6], end='cap', access=[(37.3, m, H18)], side=[0, 0, 1])
cr(5.08, 144.0, 34, 34, 'return air: a ceiling register, type E, 36 x 36, 5,500 cfm', 'the corridor behind the pump room, east', k=3)

# ================================================================ 1.7 the toilets' exhaust: TX S7-1 and S7-1A join over the main corridor and go up between 1004 and 1005
TX = "the toilets' exhaust"; e, m, el, w, d = low('TX S7-1'); H17, H22, H28 = T(17, TXT), T(22, TXT), T(28, TXT); XT, NT = 28.05, 83.7; NP = 64.95; XP = 103.5833
duct('TX S7-1, B1', TX + ' TX S7-1: riser, its head; 66 x 17, 66 x 22, 54 x 28 along the main corridor', [(e, m, el), (None, None, 297.0), (None, NP, 299.5), (None, None, H17), (XT, None, None), (None, NT, None), (40.5, None, None), (42.5, None, H22), (76.0, None, None), (79.6, 83.45, H28), (parts(XP, 66, 11.85, 53.85)[1], None, None), (None, 80.6, None)], [(0, d, w), (4, 66, 17), (7, 66, 22), (9, 54, 28), (10, 53.85, 28)], side=[0, 0, 1], shift=[1, 6, 8], square=[3, 4, 5], r=.15, plain=[0, 1, 2, 3, 10], swell=[10], vds=[(9, 15.7)], cut=[(33.1, 31.7, NP + 2.64, NP - 2.64, 305.4, 307.15)])
e, m, el, w, d = low('TX S7-1A, on'); HA = T(12, 307.2); XA = 127.6
duct('TX S7-1A, B1', TX + " TX S7-1A: riser, its head; over the janitor's closet (50 x 12), 18 x 28", [(e, m, el), (None, None, HA), (None, 84.15, None), (115.7, None, None), (112.0, 83.45, H28), (parts(XP, 66, 11.85, 53.85)[0], None, None), (None, 80.6, None)], [(0, w, d), (1, 49.8, 12), (4, 18, 28), (5, 11.85, 28)], swell=[1, 5], r=.1, shift=[3], plain=[0, 3, 4, 5], vds=[(2, 9.0)], **SD)
duct('TX, the two together, B1', TX + ': the two together (66 x 28, 66 x 22) south between 904 and 905 and up, shaft S7-45', [(XP, 80.6, H28), (None, 77.8, None), (None, 76.2, H22), (None, 70.35, None), (None, None, 311.2)], [(0, 66, 28), (2, 66, 22)], shift=[1], square=[3], plain=[0, 3], end='cap')
for nm, e0, n0_, w_ in (("men's toilet", 73.9, 124.5, 75.0), ("women's toilet", 53.0, 124.5, 54.0)):
    duct(f"TX S7-1, the {nm}, B1", f"{TX} from the {nm} (14 x 6): in the haunch over the main corridor, down into the 66 x 22", [(e0, n0_, T(6)), (None, 94.6, None), (None, 92.0, 307.72), (None, 85.0, None), (None, None, TXT + .004)], [(0, 14, 6)], start='cap', shift=[1], square=[3], r=.15, vds=[(0, 20.0)])
cr(73.9, 122.8, 10, 10, 'toilet exhaust: a register, type F, 10 x 10, 150 cfm', "the men's toilet, east"); cr(53.0, 123.9, 10, 10, 'toilet exhaust: a register, type F, 10 x 10, 150 cfm', "the women's toilet, north"); cr(53.0, 118.2, 10, 10, 'toilet exhaust: a register, type F, 10 x 10, 150 cfm', "the women's toilet, south")
duct("TX S7-1, the men's toilet, west, B1", TX + " from the men's toilet (9 x 6)", [(73.9 + 7 * IN + .005, 123.8333, T(6)), (79.0, None, None)], [(0, 9, 6)], end='cap', plain=[0]); cr(78.3, 124.0, 8, 10, 'toilet exhaust: a register, type F, 10 x 10, 150 cfm', "the men's toilet, west", k=1)
cr(127.6, 113.6, 10, 10, 'toilet exhaust: a register, type F, 10 x 10, 120 cfm', "the janitor's closet")

# ================================================================ 1.7 the mail room: IS S7-15 by column 1006, its transfer out
MR = 'the U.S. mail room'; e, m, el, w, d = low('ACS-S5-5, by 1006'); H12M, I15 = T(12, TOP), 'IS S7-15, B1'
duct(I15, MR + ': riser IS S7-15, its head (26 x 12)', [(e, m, el), (None, None, H12M), (None, 63.0, None), (None, 62.0, None), (None, 55.5, None)], [(0, w, d), (3, 26, 12)], square=[1], plain=[0], vds=[(3, 3.0)], access=[(e, 59.3, H12M)], **SD)
a, b, c = parts(e, 26, 4.85, 12.85, 7.7); H9 = T(9, TOP)
duct(I15 + ', north row, west', MR + ' (12 x 9)', [(a, 55.5, H12M), (None, 53.8333, None), (84.0, None, None), (85.2, None, None), (87.4, None, None)], [(0, 4.85, 12), (3, 12, 9)], r=.1, plain=[0, 1, 3], end='cap')
duct(I15 + ', north row, east', MR + ' (15 x 10, 12 x 9)', [(c, 55.5, H12M), (None, 53.8333, None), (78.4, None, None), (77.0, None, None), (64.0, None, None), (62.8, None, None), (45.2, None, None)], [(0, 7.7, 12), (3, 15, 10), (5, 12, 9)], r=.1, plain=[0], end='cap', vds=[(1, 1.0)])
duct(I15 + ', south', MR + ' (20 x 10)', [(b, 55.5, H12M), (None, 53.4, None), (None, 52.0, None), (None, 40.4, None)], [(0, 12.85, 12), (2, 20, 10)], plain=[0])
a, c = parts(b, 20, 6.85, 12.85)
duct(I15 + ', south row, west', MR + ' (12 x 9)', [(a, 40.4, H12M), (None, 38.8333, None), (83.8, None, None), (85.0, None, None), (87.4, None, None)], [(0, 6.85, 10), (3, 12, 9)], r=.1, plain=[0, 1, 3], end='cap')
duct(I15 + ', south row, east', MR + ' (15 x 10, 12 x 9)', [(c, 40.4, H12M), (None, 38.8333, None), (78.6, None, None), (77.2, None, None), (64.0, None, None), (62.8, None, None), (45.2, None, None)], [(0, 12.85, 10), (3, 15, 10), (5, 12, 9)], r=.1, plain=[0], end='cap', vds=[(1, 1.0)])
for e_, y in ((86.7, 'west'), (66.2, 'east'), (46.2, 'east')):
    cd(e_, 53.83, 'A2-10', 400, name=f'{I15}, north row, {y}'); cd(e_, 38.83, 'A2-10', 400, name=f'{I15}, south row, {y}')
duct("transfer duct, the mail room's south wall, B1", "transfer air from the mail room to the commissary (30 x 12), open at its end", [(86.3, 33.2, T(12, GIR)), (None, 27.5, None)], [(0, 30, 12)], start='cap', end='grille')
cr(86.3, 31.7, 24, 24, 'transfer air: a ceiling register, type F, 24 x 24, 2,040 cfm', 'the U.S. mail room')

# ================================================================ 1.1, 1.7 what goes to the two storage spaces and out of the tower: stubs, their ends open behind a mesh ("for continuation see tenant's dwgs.")
e, m, el, w, d = low('ACS-S5-1, to the shaft by 502'); duct('IS S7-9, B1', 'the maintenance storage: riser IS S7-9, its head (40 x 17)', [(e, m, el), (None, None, T(17)), (None, 149.5, None)], [(0, w, d)], square=[1], plain=[0, 1], end='grille', **SD)
e, m, el, w, d = low('ACS-S5-1, west'); duct('IS S7-8, B1', 'the commissary: riser IS S7-8, its head (10 x 10)', [(e, m, el), (None, None, 302.6), (194.0, None, None)], [(0, d, w)], square=[1], plain=[0], end='grille', side=[0, 0, 1])
e, m, el, w, d = low('ACR-S5-1, spill'); duct('RA S7-7, B1', 'return from the maintenance storage: riser RA S7-7, its head (66 x 12)', [(e, m, el), (None, None, 302.5), (202.0, None, None), (200.0, None, None)], [(0, d, w)], square=[1], plain=[0, 1, 2], end='grille', side=[0, 0, 1], hang=False)
for n, sheet, e2, hN, nN in (('ACR-S5-5, plaza', 'RA S7-6', 88.6, 13, 14.5), ('ACS-S5-5, south', 'IS S7-7', 78.6, 12, 11.0)):
    e, m, el, w, d = low(n); duct(f'{sheet}, B1', f'the commissary: riser {sheet}, its head (76 x {hN})', [(e, m, el), (None, None, 296.6), (e2, None, 299.0), (None, None, T(hN)), (None, nN, None)], [(0, w, d)] + ([(3, w, hN)]), shift=[1], swell=[3], square=[], r=.1, plain=[0, 1, 2], end='grille', access=[(e2, 6.2, T(hN))], **SD)
    duct(f'{sheet}, south, B1', f'the plaza buildings: 76 x 12 out of the riser {sheet}, south under the spandrel and through the outer wall (on beyond: not in this contract)', [(e2, m - 10 * IN - .004, 303.5), (None, -1.75, None)], [(0, 76, 12)], end='cap', plain=[0], hang=False)
e, m, el, w, d = low('VS-S5-8'); TS = 304.05
duct('VS S7-10, B1', "the truck dock's ventilation: riser VS S7-10, its head; through the duct transfer space (78 x 90)", [(e, m, el), (None, None, B(90, TS - 7.5)), (None, 13.4, None), (5.0, 11.6, None), (None, 9.6, None)], [(0, w, d), (1, 66, 90), (3, 78, 90)], square=[], swell=[1], shift=[2], r=.02, plain=[0, 1, 2, 3], hang=False, **SD)
a, b = parts(5.0, 78, 39.85, 37.85); YS = B(90, TS - 7.5)
duct('VS S7-10, west half, B1', "the truck dock's ventilation: 40 x 90 round column 301 and out (on beyond: not in this contract)", [(a, 9.6, YS), (None, 8.6, None), (9.8, 4.2, None), (None, -1.75, None)], [(0, 39.85, 90)], shift=[1], plain=[0, 1, 2], end='cap', hang=False)
duct('VS S7-10, east half, B1', "the truck dock's ventilation: 38 x 90, its way down the outer wall's inside and out not in this contract", [(b, 9.6, YS), (None, 7.4, None)], [(0, 37.85, 90)], plain=[0], end='cap', hang=False)
e, m, el, w, d = low('VS-S5-6, top'); TE = 305.95
# ---- VS SL-1: from its fan (b1_fans.ts: TAU 30 degrees) south under S7-20's main, then west through the outer wall, 23 x 66, "F.D. & A.D." at the wall
duct('VS SL-1, B1', 'the garage\'s fresh air from fan VS-SL-1, 23 x 66, through the outer wall (on beyond: not in this contract), 15,000 cfm', [(197.73, 186.081, 301.513), (None, 184.95, 302.166), (None, 181.1, 301.3), (None, 177.46, None), (210.0, None, None)], [(0, 36, 47.7), (2, 23, 66)], start='flex', shift=[1], r=.5, square=[3], plain=[0, 1], end='cap', access=[(203.6, 177.46, 'L')])
duct('VS S7-9, B1', "the truck dock's ventilation: riser VS S7-9, its head; north along the east wall (42 x 58, 42 x 86, 42 x 58) and out (on beyond: not in this contract)", [(e, m, el), (None, None, T(58, TE)), (None, 184.0, None), (None, 186.0, T(86, TE)), (None, 191.0, None), (None, 193.0, T(58, TE)), (None, 205.9, None)], [(0, w, d), (1, 42, 58), (3, 42, 86), (5, 42, 58)], square=[1], plain=[0, 1, 2, 3, 4, 5], end='cap', **SD)
if bad: print('**', *bad, sep='\n   ')
def nojoint(name, e, n, half):
    """no standing joint of a duct's where another lies close over or under it, a tap leaves it or a wall stands by it"""
    d = next(d for d in L.out if d['name'] == name); best = None
    for i, (a, b) in enumerate(zip(d['pts'], d['pts'][1:])):
        l = math.hypot(b[0] - a[0], b[2] - a[2])
        if l < .2: continue
        t = ((C - e - a[0]) * (b[0] - a[0]) + (C - n - a[2]) * (b[2] - a[2])) / l; off = math.hypot(a[0] + (b[0] - a[0]) * t / l - C + e, a[2] + (b[2] - a[2]) * t / l - C + n)
        if -.5 < t < l + .5 and (best is None or off < best[0]): best = (off, i, t)
    assert best and best[0] < 1.5, (name, e, n, best); d.setdefault('bare', []).append([best[1], round(max(0, best[2] - half), 3), round(best[2] + half, 3)])
WEST, EAST = I13 + ', main corridor, west', I13 + ', main corridor, east'
nojoint(WEST, XA, NM, 2.5); nojoint('TX S7-1A, B1', XA, NM, 1.6); nojoint('TX S7-1A, B1', XA, 103.5, 7.6); nojoint('TX S7-1, B1', 38.5, 83.7, 1.3)
for e_, nm in ((159.4, WEST), (132.7, WEST), (74.3, EAST), (52.9, EAST)): nojoint(nm, e_, NM, .9)
L.write(sys.argv[1] if len(sys.argv) > 1 else 'data/tower_a/b1_ducts.json', "M-A-12 rev 4, M-A-112 rev 1, M-A-146 rev 10 by tools/plans/b1_ducts.py; heights ASSUMED within the sheets' words and figures", diffusers=CDS, ceilings=CRS, plenums=PLEN)
