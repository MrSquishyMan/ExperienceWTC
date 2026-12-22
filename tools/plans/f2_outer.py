"""Floor 2 outside the core (SA-10 rev 5), v2.10.1: the west and east floors, the balconies along the north and south walls and every skewed beam, the core's 18 diagonals too.
A member runs between two work points (docs/readings/f2_framing.md: how the skewed ones are found).  Where it meets others its end is cut square, 1/2" clear of whatever stands there (a column, a beam that
runs through, another end at the same node): each end is drawn back in 1/16" steps until it is.  An end that the details set otherwise says so.

Written to the level's json as `skew`: beams (rolled, any direction), plates in two kinds, all in feet, El:
  h  a level plate: its outline in plan [[x, z] ...], e0 - e1
  v  an upright one: a point o, a direction u in plan, its outline [[along u, El] ...], t thick about that line (a sloped flange: its edge as outline, its width as thickness)
and bolts: v (upright: p [x, z], e0 head's face, e1 nut's), h (level: p [x, El, z] the head's face, u the direction to the nut, grip)."""
import math, os, json
from place import ROOT, IN, E, S, CB, CORE_P
from f1_common import SH, REF, B5
TYP = 332.0 - 6.5 * IN
COLEL, SHEET = [300., 345.], 'SA-10 rev 5'                          # (f3_6_framing.py sets these and TYP, M, cols for its floors)
SH.update({'18WF96': (18.16, 11.75, .831, .512), '18WF105': (18.32, 11.792, .911, .554), '18WF114': (18.48, 11.833, .991, .595), '18WF85': (18.32, 8.838, .911, .526), '24WF110': (24.16, 12.042, .855, .51),
           '24WF120': (24.31, 12.088, .93, .556), '27WF94': (26.91, 9.99, .747, .49), '27WF102': (27.07, 10.018, .827, .518), '27WF145': (26.88, 13.965, .975, .6), '30WF108': (29.82, 10.484, .76, .548),
           '30WF116': (30.0, 10.5, .85, .564), '30WF132': (30.3, 10.551, 1.0, .615), '30WF172': (29.88, 14.985, 1.065, .655), '5WF16': (5.0, 5.0, .36, .24), '16WF40': (16.0, 7.0, .503, .307), '16WF45': (16.12, 7.04, .563, .346)})
WL, EL, CW, CE = E(173, 2), E(34, 0), E(170, 4.5), E(36, 9.5)
ZN, ZS_ = -103.584, 103.584                                         # the exterior columns' centre lines (Tower A's walls)
FACE = 102.459                                                      # their inner faces at this level (col318's plates)
cols = {}
for w in (1, 2, 3, 4):
    for k in range(3, 58, 3):
        v = (k - 30) / 3 * 10; cols[f'{w}{k:02d}'] = {1: (v, ZN), 2: (-ZN, v), 3: (-v, ZS_), 4: (ZN, -v)}[w]
cols.update({'101': (-96.667, -103.313), '159': (96.667, -103.313), '201': (103.313, -96.667), '259': (103.313, 96.667), '301': (96.667, 103.313), '359': (-96.667, 103.313), '401': (-103.313, 96.667), '459': (-103.313, -96.667)})
def colrect(c):
    x, z = cols[c]
    if c[1:] in ('01', '59'): h, d = .782, .854
    else: h, d = 1.334, 1.125
    return (x - h, z - d, x + h, z + d) if c[0] in '13' else (x - d, z - h, x + d, z + h)
def lerp(p, q, x=None, z=None):
    t = (x - p[0]) / (q[0] - p[0]) if x is not None else (z - p[1]) / (q[1] - p[1]); return (p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]))
def meet(p, q, r, s):
    a, b, c, d = q[0] - p[0], q[1] - p[1], s[0] - r[0], s[1] - r[1]; k = a * d - b * c; t = ((r[0] - p[0]) * d - (r[1] - p[1]) * c) / k; return (p[0] + t * a, p[1] + t * b)

M = []
def b(no, a, b_, src, ea='', eb='', top=TYP, **k):
    """a member: number, its two ends (a column's name or a point; Book 5's left first), what the sheet shows; ea / eb: '' cut clear of what stands there, 'web' in to the web of the beam it meets
    (less 1/2"), 'cp' welded to the column's face, a number: held back so many feet from the work point"""
    r = B5[no]; A, B_ = (cols[q] if isinstance(q, str) else q for q in (a, b_))
    M.append(dict(no=no, shape=r['shape'] or r['size'], a=A, b=B_, ca=a if isinstance(a, str) else None, cb=b_ if isinstance(b_, str) else None, src=src, top=top, ea=ea, eb=eb, **k)); return M[-1]

# ------------------------------------------------------------------------------------------------ nodes
A_, B_, C_, D_ = (WL, -70.), (WL, 70.), (EL, -70.), (EL, 70.)        # the 48 x 14s' (42 x 14's) points on the lines of 451, 409, 209, 251
c = cols
# west (north half, then south)
n1 = lerp(c['103'], A_, z=-90); n2 = lerp(c['103'], A_, z=-80); n3 = lerp(c['457'], A_, z=-80); n4 = lerp(c['442'], A_, z=-60); n5 = lerp(c['442'], A_, z=-50); n6 = lerp(c['436'], (WL, -40), z=-30)
z23 = lambda x: lerp(c['436'], (CW, S(127, 1.5)), x=x); w23 = z23(WL); n7 = lerp(c['430'], w23, z=-10)
z29 = (c['427'], (CW, S(96, 2))); z31 = (c['424'], (CW, S(80, .5))); w29, w31 = lerp(*z29, x=WL), lerp(*z31, x=WL)
n8 = meet(c['430'], w31, *z29); n9 = lerp(c['424'], (WL, 40), z=30)
s5, s4 = lerp(c['418'], B_, z=50), lerp(c['418'], B_, z=60); s3 = lerp(c['403'], B_, z=80); s1 = lerp(c['357'], B_, z=90); s2 = lerp(c['357'], B_, z=80)
# east
e1 = lerp(c['157'], C_, z=-90); e2 = lerp(c['157'], C_, z=-80); e3 = lerp(c['203'], C_, z=-80)
P508 = (65.75, -40.542 + 7.5 * IN)                                   # 879A: 7120's line passes 7 1/2" south of 508's centre
e4 = meet(c['209'], P508, C_, c['215'])                              # "162'-2"" within 0.2 ft
X30, X17 = E(30, 3), E(17, 5); e5 = lerp(c['209'], P508, x=X30); e6 = lerp(c['215'], e5, x=X17); e0 = lerp(c['209'], P508, x=EL)
z49 = S(113, 0); e7 = lerp(c['215'], (X17, -30), z=-40)
z58 = (c['233'], (CE, S(96, 2))); z62 = (c['236'], (CE, S(80, .5))); w58, w62 = lerp(*z58, x=EL), lerp(*z62, x=EL)
f1 = meet(c['227'], w62, *z58)                                       # the node of five on 7158 (871A)
f2, f3, f4 = lerp((EL, z49), f1, z=0), lerp((X17, z49), f1, z=0), lerp(c['227'], f1, z=0)
f5 = lerp(c['236'], (EL, 40), z=30); f6, f7 = lerp(c['242'], D_, z=50), lerp(c['242'], D_, z=60); f8 = lerp(c['257'], D_, z=80); g1 = lerp(c['303'], D_, z=90); g2 = lerp(c['303'], D_, z=80)

# ------------------------------------------------------------------------------------------------ the west floor
SKEW = 'its node where the straight diagonals of the sheet cross the column lines'
def h(no, col, x, z=None, **k): return b(no, col, (x, cols[col][1] if z is None else z), f'on {col}\'s line', **k)
for no, col, x in ((7003, '457', WL), (7009, '454', WL), (7011, '451', WL), (7014, '448', WL), (7017, '445', WL), (7021, '439', WL), (7025, '433', CW), (7027, '430', WL), (7033, '421', WL), (7037, '415', WL), (7040, '412', WL), (7043, '409', WL), (7045, '406', WL), (7048, '403', WL)): h(no, col, x)
b(7023, '436', (CW, S(127, 1.5)), 'from 436 to the 600 line at the core ("127\'-1 1/2"")'); b(7029, '427', z29[1], 'from 427 to the 800 line at the core ("96\'-2"")'); b(7031, '424', z31[1], 'from 424 to the 900 line at the core ("80\'-0 1/2"")')
ch1 = ((c['457'][0] + c['103'][0]) / 2, (c['457'][1] + c['103'][1]) / 2)
b(7002, '457', '103', 'the corner diagonal 457 - 103'); b(7000, '459', (ch1[0], c['459'][1]), '459 to the corner diagonal'); b(7001, (c['101'][0], ch1[1]), '101', '101 to the corner diagonal')
for no, a, e_ in ((7006, '103', n1), (7004, n1, n2), (7235, n2, A_), (7005, n1, '106'), (7007, '106', (WL, -90.)), (7236, '457', n3), (7008, n3, A_), (7010, '451', n3), (7012, '451', n4), (7013, n4, A_), (7015, '448', n5), (7016, n5, n4), (7018, '442', n5),
                  (7022, '436', n6), (7020, n6, (WL, -40.)), (7026, '430', n7), (7024, n7, w23), (7028, '430', n8), (7030, n8, w31), (7032, '424', n9), (7034, n9, (WL, 40.)),
                  (7036, '418', s5), (7039, s5, s4), (7042, s4, B_), (7038, '412', s5), (7041, '409', s4), (7044, '409', s3), (7046, s3, B_), (7233, '403', s3), (7049, '357', s1), (7047, s1, s2), (7234, s2, B_), (7052, s1, '354'), (7053, '354', (WL, 90.))):
    b(no, a, e_, SKEW)
b(7050, '403', '357', 'the corner diagonal 403 - 357'); ch4 = (-ch1[0], -ch1[1]); chW = (ch1[0], -ch1[1])
b(7051, '401', (chW[0], c['401'][1]), '401 to the corner diagonal (the sheet writes 7000 here; Book 5\'s 7051 is its other hand)') if False else b(7000, '401', (chW[0], c['401'][1]), '401 to the corner diagonal'); b(7051, '359', (c['359'][0], chW[1]), '359 to the corner diagonal')
# the "173'-2"" line, 18WFs between the 48 x 14s
tW = '"173\'-2""'
for no, z0, z1, w0, w1 in ((7059, -40., w23[1], 'web', ''), (7058, w23[1], -10., '', ''), (7057, -10., w29[1], '', ''), (7056, w29[1], w31[1], '', ''), (7055, w31[1], 40., '', 'web')): b(no, (WL, z1), (WL, z0), tW)
# ------------------------------------------------------------------------------------------------ the east floor
for no, col, x in ((7141, '203', EL), (7116, '206', EL), (7118, '209', EL), (7143, '218', X17), (7145, '221', X17), (7147, '224', X17), (7153, '230', EL), (7165, '239', EL), (7169, '245', EL), (7172, '248', EL), (7175, '251', EL), (7177, '254', EL), (7182, '257', EL)):
    b(no, (x, cols[col][1]), col, f'on {col}\'s line')
b(7149, (CE, z49), (c['227'][0], z49), '"113\'-0"", from 3010 to 227, 7" off its centre (870A)', col_b='227'); b(7158, z58[1], '233', 'from the 800 line at the core to 233'); b(7162, z62[1], '236', 'from the 900 line at the core to 236')
chE, chS = (-ch1[0], ch1[1]), ch4
b(7111, '157', '203', 'the corner diagonal 157 - 203'); b(7001, (c['159'][0], chE[1]), '159', '159 to the corner diagonal'); b(7113, (chE[0], c['201'][1]), '201', '201 to the corner diagonal')
b(7185, '303', '257', 'the corner diagonal 303 - 257'); b(7113, (chS[0], c['259'][1]), '259', '259 to the corner diagonal'); b(7051, '301', (c['301'][0], chS[1]), '301 to the corner diagonal')
for no, a, e_ in ((7110, e1, '157'), (7114, e2, e1), (7238, C_, e2), (7109, '154', e1), (7108, (EL, -90.), '154'), (7237, e3, '203'), (7115, C_, e3), (7117, e3, '209'), (7119, C_, e4), (7123, e4, '215'), (7122, e4, '212'), (7124, e6, e4), (7142, e7, '215'), (7144, (X17, -30.), e7),
                  (7146, (X17, -30.), '224'), (7148, (X17, z49), '224'), (7151, (EL, z49), f2), (7155, f2, f1), (7150, f3, (X17, z49)), (7156, f1, f3), (7152, f4, '227'), (7157, f1, f4), (7159, w62, f1), (7160, f1, '236'),
                  (7163, f5, '236'), (7166, (EL, 40.), f5), (7168, f6, '242'), (7170, f7, f6), (7173, D_, f7), (7171, f6, '248'), (7174, f7, '251'), (7176, f8, '251'), (7231, D_, f8), (7178, f8, '257'), (7181, g1, '303'), (7179, g2, g1), (7232, D_, g2), (7184, '306', g1), (7183, (EL, 90.), '306')):
    b(no, a, e_, SKEW)
b(7121, (EL, S(162, 2)), (e4[0], S(162, 2)), '"162\'-2""'); b(7125, (EL, S(162, 2)), e5, 'from 7099 at "162\'-2"" to 7120 at "149\'-6 1/2""'); b(7126, e5, '215', 'from 7120 at "149\'-6 1/2"" to 215')
b(7140, (X17, z49), e6, '"17\'-5""'); b(7139, (X30, z49), e5, '"30\'-3""')
z6 = S(127, 1.5); zA, zB, zC, zD = S(144, 4.5), S(136, 9), S(132, 0), S(118, 8); zn = -40.542 + 32 * IN      # 879A: the node of 7129 / 7130, 2'-0 1/2" south of 7120's point
for no, a, e_, t in ((7127, e0, (X30, zA), 'from 7120 at 7099 to "144\'-4 1/2""'), (7128, (CE, zA), (X30, zA), '"144\'-4 1/2""'), (7129, (CE, zn), (X30, zA), 'from its node on 508 (879A) to "144\'-4 1/2""'), (7130, (CE, zn), (X30, zB), 'to "136\'-9""'),
                     (7131, (CE, zC), (X30, zB), '"132\'-0"" to "136\'-9""'), (7132, (CE, zC), (X30, z6), '"132\'-0"" to "127\'-1 1/2""'), (7133, (CE, z6), (X30, z6), '"127\'-1 1/2""'), (7134, (CE, z6), (X30, zD), '"127\'-1 1/2"" to "118\'-8""'),
                     (7136, (CE, zD), (X30, zD), '"118\'-8""'), (7137, (CE, zD), (EL, z49), '"118\'-8"" to 7149 at the "34\'-0"" line'), (7138, (EL, z49), (X30, zD), '7149 at the "34\'-0"" line to "118\'-8""')):
    b(no, a, e_, t, ea='col508' if no == 7128 else '')
tE = '"34\'-0""'
for no, z0, z1 in ((7154, z49, w58[1]), (7161, w58[1], w62[1]), (7164, w62[1], 40.)): b(no, (EL, z1), (EL, z0), tE)
# ------------------------------------------------------------------------------------------------ the balconies: the cantilevers, the diagonals, the edge girders, the cross line
ZE1, ZE2, ZE3 = S(184, 5), S(185, 6), S(186, 7)                     # the edge's strings: at 115 / 145, 121 / 139, 130 (the south's "22'-9"", "21'-8"", "20'-7"" are the same)
KN = [(WL, -70.), (-50., ZE1), (-30., ZE2), (-10., ZE3), (10., ZE3), (30., ZE2), (50., ZE1), (EL, -70.)]
def edge(x):
    for p, q in zip(KN, KN[1:]):
        if p[0] - 1e-9 <= x <= q[0] + 1e-9: return lerp(p, q, x=x)
T5 = REF_ = 332. - 5 * IN; T22 = 332. - 22.5 * IN
def side(sg, W, canti, diag, edges, cross, tx):
    """one balcony: sg -1 the north (given west to east), +1 the south"""
    f = lambda p: (p[0], p[1] if sg < 0 else -p[1]); L = 'N' if sg < 0 else 'S'
    for no, x in canti: M_ = b(no, W(x), f(edge(x)), 'a cantilever of the balcony', ea='cp' if B5[no]['type'] in (422, 423, 424) else '', eb='web', pr=3)
    for no, x0, x1 in diag: b(no, W(x0) if abs(x0) < 70 else (math.copysign(-WL, x0), sg * ZS_), f(edge(x1)), f'from {W(x0)}{chr(32) + "(on the girder" + chr(39) + "s centre line: 842A)" if abs(x0) == 70 else ""} to {W(x1)}\'s free end', eb={0: 24.25, 10: 24.25, 20: 25.25, 30: 24.25, 40: 25.25 if no not in (7091, 7214) else 24.25, 50: 27.25, 60: 37.25}[abs(x1)] * IN, diag=1)
    for no, i, j in edges: b(no, f(KN[i]), f(KN[j]), 'the balcony\'s edge, "(-5)"', top=T5, pr=2)
    for no, x0, z0, x1, z1 in cross: b(no, (x0, z0 * -sg), (x1, z1 * -sg), tx, ea='web', eb='web', top=T22)
ZX = -S(11, 6)                                                       # the cross line "195'-8"" / "11'-6""
WN = lambda x: f'1{30 + round(x / 10) * 3:02d}'; WS = lambda x: f'3{30 - round(x / 10) * 3:02d}'
cl = lambda nos: [(n, -60 + 10 * i) for i, n in enumerate(nos)]
side(-1, WN, cl((7064, 7067, 7070, 7073, 7076, 7080, 7082, 7084, 7086, 7088, 7090, 7093, 7096)),
     [(7062, -70, -60), (7066, -60, -50), (7069, -50, -40), (7072, -40, -30), (7075, -30, -20), (7079, -20, -10), (7081, -10, 0), (7083, 10, 0), (7085, 20, 10), (7087, 30, 20), (7089, 40, 30), (7091, 50, 40), (7094, 60, 50), (7098, 70, 60)],
     [(7100, 0, 1), (7101, 1, 2), (7102, 2, 3), (7103, 3, 4), (7104, 4, 5), (7105, 5, 6), (7106, 6, 7)],
     [(7063, WL, -90., -60, ZX)] + [(n, -60 + 10 * i, ZX, -50 + 10 * i, ZX) for i, n in enumerate((7065, 7068, 7071, 7074, 7077, 7074, 7077, 7077, 7077, 7078, 7092, 7095))] + [(7097, 60, ZX, EL, -90.)], '"195\'-8"" "(-22 1/2)"')
side(1, WS, cl((7217, 7215, 7213, 7210, 7208, 7206, 7203, 7200, 7198, 7195, 7192, 7190, 7188)),
     [(7218, -70, -60), (7216, -60, -50), (7214, -50, -40), (7211, -40, -30), (7209, -30, -20), (7205, -20, -10), (7204, -10, 0), (7202, 10, 0), (7199, 20, 10), (7196, 30, 20), (7194, 40, 30), (7191, 50, 40), (7189, 60, 50), (7187, 70, 60)],
     [(7219, 0, 1), (7212, 1, 2), (7207, 2, 3), (7201, 3, 4), (7197, 4, 5), (7193, 5, 6), (7186, 6, 7)],
     [(7221, WL, -90., -60, ZX)] + [(n, -60 + 10 * i, ZX, -50 + 10 * i, ZX) for i, n in enumerate((7222, 7223, 7224, 7225, 7225, 7225, 7225, 7225, 7226, 7227, 7228, 7229))] + [(7230, 60, ZX, EL, -90.)], '"11\'-6"" "(-22 1/2)"')
# the ties back over the open edge: 16WF36 from the edge girder at 168'-7" / 38'-7" to the 48 x 14s
for no, a, e_, t in ((7061, (WL, -60.), lerp(*KN[:2], x=E(168, 7)), '"168\'-7"" on 7100 to 7060 on 448\'s line'), (7107, lerp(*KN[6:], x=E(38, 7)), (EL, S(162, 2)), '"38\'-7"" on 7106 to 7099 at "162\'-2""'),
                     (7220, (WL, 60.), tuple(v * s for v, s in zip(lerp(*KN[:2], x=E(168, 7)), (1, -1))), '"168\'-7"" on 7219 to 7054 on 412\'s line'), (7112, tuple(v * s for v, s in zip(lerp(*KN[6:], x=E(38, 7)), (1, -1))), (EL, 60.), '"38\'-7"" on 7186 to 7180 on 248\'s line')): b(no, a, e_, t)
# ------------------------------------------------------------------------------------------------ the core's diagonals
Z6, Z7, Z8, Z9 = S(127, 1.5), S(106, 8.5), S(96, 2), S(80, .5); Zt = S(116, 11); x_ = lambda f, i: E(f, i)
for no, p, q in ((3017, (x_(162, 1.5), Z6), (x_(151, 11.5), Zt)), (3016, (x_(162, 1.5), Z7), (x_(151, 11.5), Zt)), (4044, (x_(135, 10.5), Z6), (x_(125, 1.5), Zt)), (4043, (x_(135, 10.5), Z7), (x_(125, 1.5), Zt)),
                 (3029, (x_(106, 9), S(117, 3)), (x_(100, 5), Z6)), (3031, (x_(106, 9), S(117, 3)), (x_(100, 5), S(107, 3))), (4040, (x_(81, 5.5), Zt), (x_(71, 3.5), Z6)), (4041, (x_(81, 5.5), Zt), (x_(71, 3.5), Z7)),
                 (3022, (x_(55, 2.5), Zt), (x_(45, .5), Z6)), (3024, (x_(55, 2.5), Zt), (x_(45, .5), Z7)), (1934, (x_(162, 1.5), Z7), (x_(151, 11.5), Z8)), (1934, (x_(135, 10.5), Z7), (x_(125, 1.5), Z8)),
                 (3032, (x_(106, 9), Z8), (x_(100, 5), S(107, 3))), (3026, (x_(81, 5.5), Z8), (x_(71, 3.5), Z7)), (3026, (x_(55, 2.5), Z8), (x_(45, .5), Z7)),
                 (3019, (x_(162, 1.5), Z9), (x_(151, 11.5), Z8)), (3019, (x_(135, 10.5), Z9), (x_(125, 1.5), Z8)), (3028, (x_(81, 5.5), Z8), (x_(71, 3.5), Z9)), (3028, (x_(55, 2.5), Z8), (x_(45, .5), Z9))):
    b(no, p, q, 'a diagonal of the core\'s plan bracing, between the nodes the sheet draws it to', core=1)
# ------------------------------------------------------------------------------------------------ the built-up girders whose depth changes (5-AB2-26, -27)
def gird(no, a, b_, src, **k): m = b(no, a, b_, src, pr=1, **k); m['shape'] = None; return m
gird(7060, '109', (WL, -40.), '"173\'-2"", its centre 5" off 109\'s (842A), to 7019'); gird(7054, '351', (WL, 40.), '"173\'-2"", its centre 5" off 351\'s (842A), to 7035'); gird(7180, '309', (EL, 40.), '"34\'-0"", its centre 5" off 309\'s (842A), to 7167')
for m_ in M[-3:]: m_['a'] = (m_['b'][0], m_['a'][1])
gird(7099, '151', e0, '"34\'-0"", its centre 5" off 151\'s (842B), to 7120'); M[-1]['a'] = (EL, M[-1]['a'][1])
for no, col, k_, w_ in ((7019, '442', '501', '6 1/2" off its centre (886A)'), (7035, '418', '1001', '6 1/2" off its centre (886A)'), (7167, '242', '1008', '6 1/2" off its centre (886A)')):
    gird(no, col, (CB[k_]['x'], cols[col][1]), f'on {col}\'s line to {k_}, {w_}')['cb'] = k_
gird(7120, '209', P508, 'from 209 to 508, 7 1/2" south of its centre (879A)')['cb'] = '508'

# profile of a girder of plates: its stretches from end to end, s from a (ft): (s0, s1, El top, El bot at s0, El bot at s1, bf, t top, t bot, tw)
GT = {310: dict(D=48., d=24., slope=6., t=1.375, t2=2.25, tw=.875, st=1.), 311: dict(D=48., d=23., slope=5.25, t=1.25, t2=1.25, tw=.75, st=.875), 312: dict(D=42., d=27., slope=3.75, t=1.25, t2=1.25, tw=.75, st=.75), 313: dict(D=42., d=27., slope=3.75, t=1.75, t2=1.75, tw=.75, st=.875)}

# ------------------------------------------------------------------------------------------------ geometry
def unit(m): L = math.dist(m['a'], m['b']); return L, ((m['b'][0] - m['a'][0]) / L, (m['b'][1] - m['a'][1]) / L)
def prof(m):
    """a member's plates as stretches: (s0, s1, off, half width, El bottom, El top, part) in its own line; s from the work point a; s None: to the cut end"""
    r = B5[m['no']]; T = m['top']; t = r['type']; L, _ = unit(m); INF = 1e9
    if t in GT:
        g = {k: v * IN if k not in ('slope',) else v for k, v in GT[t].items()}; wall_a = m['ca'] is not None and m['ca'][0] in '1234' and len(m['ca']) == 3 and m['ca'][0] != '5'
        w = {310: 18 + 7.5 / 12, 312: 13 + 7 / 12, 313: None, 311: None}[t]
        if t == 311: x1 = L - 5 - 1 / 12; x0 = x1 - g['slope']                                    # from the core column's centre: 5'-1" deep, 5'-3" sloped
        elif t == 313: x0 = m['da'] + 20.5; x1 = x0 + g['slope']                                  # from the end at 209
        else: x0 = w; x1 = x0 + g['slope']
        m['bend'] = (x0, x1); up = .875 * IN if t == 310 else 0.; h = 7 * IN; out = []
        xt = x1 + 1. if t == 310 else INF                                                         # 310's thicker plate to 1'-0" past the deep bend (5-AB2-27)
        if t == 310: out += [(-INF, xt - 2.625 * IN, 0, h, T - g['t'], T + up, 'tf'), (xt, INF, 0, h, T - g['t'], T, 'tf')]
        else: out += [(-INF, INF, 0, h, T - g['t'], T, 'tf')]
        bs, bd = T + up - g['d'], T - g['D']
        out += [(-INF, x0, 0, h, bs, bs + g['t2'], 'bf'), (x1, INF, 0, h, bd, bd + g['t'], 'bf'), (x0, x1, 0, h, bd, bs + g['t2'], 'sl'), *((x - g['st'] / 2, x + g['st'] / 2, 0, 6.5 * IN, y, T - g['t'], 'stiff') for x, y in ((x0, bs + g['t2']), (x1, bd + g['t']))), (-INF, x0, 0, g['tw'] / 2, bs + g['t2'], T - g['t'], 'web'), (x0, INF, 0, g['tw'] / 2, bd + g['t'], T - g['t'], 'web')]
        return out
    if t == 307:
        h, tp, tw = 7 * IN, 1 * IN, .625 * IN; c = 9.0
        return [(-INF, INF, 0, h, T - tp, T, 'tf'), (-INF, c, 0, h, T - 32 * IN, T - 31 * IN, 'bf'), (c - 2, INF, 0, h, T - 23 * IN, T - 22 * IN, 'pl'), (-INF, c, 0, tw / 2, T - 31 * IN, T - tp, 'web'), (c, INF, 0, tw / 2, T - 22 * IN, T - tp, 'web')]
    d, bf, tf, tw = (v * IN for v in SH[m['shape']])
    if t in (422, 423):
        c, D2 = (13., 19 * IN) if t == 422 else (15., 27 * IN); w1, t1 = (v * IN for v in r['pl1'])
        return [(-INF, INF, 0, bf / 2, T - tf, T, 'tf'), (-INF, c, 0, bf / 2, T - d, T - d + tf, 'bf'), (c - 1.25, INF, 0, w1 / 2, T - D2, T - D2 + t1, 'pl'), (-INF, c, 0, tw / 2, T - d + tf, T - tf, 'web'), (c, INF, 0, tw / 2, T - D2 + t1, T - tf, 'web')]
    if m.get('cut'):                                                                              # an end cut to a shallower beam's depth: (end, length from the work point, depth, plate w, t, lap)
        e, l, D2, w1, t1, lap = m['cut']; D2, w1, t1 = D2 * IN, w1 * IN, t1 * IN; at = (lambda p, q: (p, q)) if e == 'a' else (lambda p, q: (L - q, L - p))
        return [(-INF, INF, 0, bf / 2, T - tf, T, 'tf'), (*at(l, INF), 0, bf / 2, T - d, T - d + tf, 'bf'), (*at(-INF, l + lap), 0, w1 / 2, T - D2, T - D2 + t1, 'pl'), (*at(l, INF), 0, tw / 2, T - d + tf, T - tf, 'web'), (*at(-INF, l), 0, tw / 2, T - D2 + t1, T - tf, 'web')]
    return [(-INF, INF, 0, bf / 2, T - tf, T, 'tf'), (-INF, INF, 0, bf / 2, T - d, T - d + tf, 'bf'), (-INF, INF, 0, tw / 2, T - d + tf, T - tf, 'web')]
def quads(m):
    """the plates as they stand now: (four corners in plan, El bottom, El top, part)"""
    L, u = unit(m); n = (-u[1], u[0]); s0, s1 = m['da'], L - m['db']; out = []
    for p0, p1, off, h, e0_, e1_, part in prof(m):
        p, q = max(p0, s0), min(p1, s1)
        if q - p < 1e-4: continue
        out.append(([(m['a'][0] + u[0] * s + n[0] * (off + r), m['a'][1] + u[1] * s + n[1] * (off + r)) for s, r in ((p, -h), (q, -h), (q, h), (p, h))], e0_, e1_, part))
    return out
def apart(P, Q):
    """the clear distance between two convex outlines along the best of their own normals (< 0: they overlap)"""
    best = -1e9
    for A, B__ in ((P, Q), (Q, P)):
        for i in range(len(A)):
            (x0, z0), (x1, z1) = A[i], A[(i + 1) % len(A)]; l = math.hypot(x1 - x0, z1 - z0)
            if l < 1e-9: continue
            nx, nz = (z1 - z0) / l, (x0 - x1) / l; a_ = [nx * x + nz * z for x, z in A]; b_ = [nx * x + nz * z for x, z in B__]
            best = max(best, min(b_) - max(a_), min(a_) - max(b_))
    return best
def box4(x0, z0, x1, z1): return [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
def bb(q): xs, zs = [p[0] for p in q], [p[1] for p in q]; return min(xs), min(zs), max(xs), max(zs)

def fixed(J):
    """what stands already: the columns and the core's own members, as (outline, El, El, name)"""
    F = [(box4(*colrect(c_)), *COLEL, 'col ' + c_) for c_ in cols] + [(box4(c_['x'] - c_['sx'] / 2, c_['z'] - c_['sz'] / 2, c_['x'] + c_['sx'] / 2, c_['z'] + c_['sz'] / 2), *COLEL, 'col ' + k) for k, c_ in CB.items() if k not in ('500', '509') and (k[0] in '56789' or k[:2] == '10' and len(k) == 4 and k not in ('1000', '1009'))]     # (500, 509, 1000, 1009: up to Floor 1 only)
    for o in J['members']:
        s_ = J['shapes'][o['shape']]; d, bf, tf, tw = (s_[k] * IN for k in ('d', 'bf', 'tf', 'tw')); T = o['top']; ax = 0 if abs(o['b'][0] - o['a'][0]) > abs(o['b'][1] - o['a'][1]) else 1; sg = 1 if o['b'][ax] > o['a'][ax] else -1; c_ = o['a'][1 - ax]
        def q(e0_, e1_, h, ka, kb):
            t0, t1 = sorted((o['a'][ax] + sg * ka, o['b'][ax] - sg * kb)); return (box4(t0, c_ - h, t1, c_ + h) if ax == 0 else box4(c_ - h, t0, c_ + h, t1), e0_, e1_, f'core {o["no"]}')
        up_ = J.get('level') != 'F2'                                                             # (v2.11.2: Floors 3 - 6 with the ends' cuts; Floor 2's joints stand as they were laid)
        if o.get('kind') == 'box' and (o.get('box') or {}).get('inset') is not None:             # type 252: its flanges and webs, without what is cut away along a column
            X_ = o['box']; t2, t1p, ins = X_['pl2'][1], X_['pl1'][1], X_['inset']; cu = [o['ends'][k].get('cut') for k in 'ab']; L_ = abs(o['b'][ax] - o['a'][ax]); la, lb = ((k or {}).get('len', 0) for k in cu)
            for k0, k1, k in ((0, la, cu[0]), (la, lb, None), (L_ - lb, 0, cu[1])):
                if L_ - k0 - k1 < 1e-6 or (k0, k1) != (la, lb) and not k: continue
                k1 = L_ - la if k is cu[0] and k else k1; h0, h1 = (-bf / 2, bf / 2) if not k else (-k['keep'], bf / 2) if k['side'] < 0 else (-bf / 2, k['keep'])
                def r(l0, l1, e0_, e1_): m0, c_0 = (l1 - l0) / 2, c_ + (l0 + l1) / 2; t0, t1 = sorted((o['a'][ax] + sg * k0, o['b'][ax] - sg * k1)); return (box4(t0, c_0 - m0, t1, c_0 + m0) if ax == 0 else box4(c_0 - m0, t0, c_0 + m0, t1), e0_, e1_, f'core {o["no"]}')
                F += [r(h0, h1, T - t1p, T), r(h0, h1, T - d, T - d + t1p)] + [r(*sorted((s_ * (bf / 2 - ins), s_ * (bf / 2 - ins - t2))), T - d + t1p, T - t1p) for s_ in (-1, 1) if not k or s_ != k['side']]
            continue
        if o.get('kind') == 'box': F.append(q(T - d, T, bf / 2, 0, 0)); continue
        if o.get('kind') == 'chan':                                                                 # the web on its back's side, the flanges to the toes
            k = c_; c_ += o.get('back', 1) * (bf - tw) / 2; F.append(q(T - d + tf, T - tf, tw / 2, 0, 0)); c_ = k; h_ = [(o['ends'][k_].get(f_) or 0) if up_ else 0 for f_ in ('tf', 'bf') for k_ in 'ab']; F += [q(T - tf, T, bf / 2, *h_[:2]), q(T - d, T - d + tf, bf / 2, *h_[2:])]; continue
        ea, eb = o['ends']['a'], o['ends']['b']
        if up_ and (ea.get('cut') or eb.get('cut')):                                              # a flange's side cut along a column's end (382A)
            for e0_, e1_, k_ in ((T - tf, T, 'tf'), (T - d, T - d + tf, 'bf')):
                for e_, w_, oth in (('a', ea, eb), ('b', eb, ea)):
                    if w_.get('cut'):
                        k = w_['cut']; s0 = o[e_][ax]; sq = sg if e_ == 'a' else -sg; t0, t1 = sorted((s0, s0 + sq * k['len'])); h0, h1 = (-k['keep'], bf / 2) if k['side'] < 0 else (-bf / 2, k['keep'])
                        F.append((box4(t0, c_ + h0, t1, c_ + h1) if ax == 0 else box4(c_ + h0, t0, c_ + h1, t1), e0_, e1_, f'core {o["no"]}'))
                F.append(q(e0_, e1_, bf / 2, (ea.get('cut') or {}).get('len') or ea.get(k_) or 0, (eb.get('cut') or {}).get('len') or eb.get(k_) or 0))
            F.append(q(T - d + tf, T - tf, tw / 2, ea.get('web') or 0, eb.get('web') or 0)); continue
        F += [q(T - tf, T, bf / 2, ea.get('tf') or 0, eb.get('tf') or 0), q(T - d, T - d + tf, bf / 2, ea.get('bf') or 0, eb.get('bf') or 0), q(T - d + tf, T - tf, tw / 2, ea.get('web') or 0, eb.get('web') or 0)]
    return F

GAP, KEEP, SQ = .5 * IN, .5 * IN, 3 * IN
def halfgap(poly, strip):
    """the edge of an outline that stands best between it and a strip: (normal toward the strip, the line past the gap)"""
    best = None
    for i in range(len(poly)):
        (x0, z0), (x1, z1) = poly[i], poly[(i + 1) % len(poly)]; l = math.hypot(x1 - x0, z1 - z0)
        if l < 1e-6: continue
        for s in (1, -1):
            n = (s * (z1 - z0) / l, s * (x0 - x1) / l); hi = max(n[0] * x + n[1] * z for x, z in poly)
            if n[0] * x0 + n[1] * z0 < hi - 1e-6: continue
            d = min(n[0] * x + n[1] * z for x, z in strip) - hi
            if best is None or d > best[0]: best = (d, n, hi)
    return best[1], best[2] + GAP
def clip(P, n, c):
    """the part of an outline with n . p >= c"""
    out = []
    for i in range(len(P)):
        a, b_ = P[i], P[(i + 1) % len(P)]; da, db = n[0] * a[0] + n[1] * a[1] - c, n[0] * b_[0] + n[1] * b_[1] - c
        if da >= 0: out.append(a)
        if da * db < 0: q = da / (da - db); out.append((a[0] + (b_[0] - a[0]) * q, a[1] + (b_[1] - a[1]) * q))
    return out

# ends that stop at a ledge welded to the exterior column (Book 6 6-AB5-41 - 68): (which ends, the ledge's reach from the column's centre, in)
LED = {'843A': ('*', 18.5), '848A': ('sq', 18.5), '850A': ('*', 15.25), **{'851' + c: ('*', 18.5) for c in 'ABCDEF'}, '852A': ('sq', 21.5), '852B': ('sq', 18.5), '854A': ('sq', 18.5), '855A': ('sq', 18.5), '858A': ('18WF85', 18.5), '870A': ('*', 18.5)}
def ledge(m, e, det, col):
    """the ledge as something in the way: the column's outline carried in to its edge"""
    if det not in LED or not col or col not in cols: return None
    k, q = LED[det]; q *= IN; u = m['u']
    if k == 'sq' and min(abs(u[0]), abs(u[1])) > .01 or k[0] == '1' and m['shape'] != k or k[0] == '2' and m['shape'] != k: return None
    x, z = cols[col]; r = colrect(col); w = 3.
    return {'1': box4(x - w, z, x + w, z + q), '3': box4(x - w, z - q, x + w, z), '2': box4(x - q, z - w, x, z + w), '4': box4(x, z - w, x + q, z + w)}[col[0]]

def solve(J):
    """each end's cut: the web and 1/2" of flange each side of its centre stop square, 1/2" clear of what stands there; a flange's corner still in the way is cut along its neighbour (as the 800 details draw it: 842A,
    840A, 836A, 853A), but an end that is clear within 3" more is cut square altogether.  Two ends at one node share the line that halves the angle between them."""
    F = fixed(J); notes = []
    for m in M:
        for e in 'ab':
            v = m['e' + e]; m['h' + e] = isinstance(v, float); m['d' + e] = v if m['h' + e] else 0.; m['k' + e] = []
        m.setdefault('pr', 5); r = B5[m['no']]
        # the ends two details cut to an 18WF's depth: 853A (27WF145, last 6'-0", PL 14 x 1 lapped 1'-6"), 867A (24WF120 at 215: 2'-10" from the column's centre, PL 10 x 3/4 lapped 9")
        for e, k in (('a', 'left'), ('b', 'right')):
            if m['shape'] == '27WF145' and r[k] == '853A': m['cut'] = (e, 6., 18.32, 14., 1., 1.5)
            if m['shape'] == '24WF120' and r[k] == '867A': m['cut'] = (e, 2 + 10 / 12, 18.16, 10., .75, .75)
        m['L'], m['u'] = unit(m)
    # a bracing beam under the balcony's 16WFs: at 22 1/2" under the floor, or on the underside of the deepest one it passes (30WF bays: 1/4" lower)
    for m in M:
        if abs(m['top'] - T22) < 1e-6:
            for k in M:
                if k.get('diag') and apart(box4(*bb([m['a'], m['b']]))[:4], [k['a'], k['b'], k['b']]) < 0: m['top'] = min(m['top'], k['top'] - SH[k['shape']][0] * IN)
    def rel(p, k): x, z = p[0] - k['a'][0], p[1] - k['a'][1]; return x * k['u'][0] + z * k['u'][1], abs(-x * k['u'][1] + z * k['u'][0])
    def strips(m, e, d, full):
        """the end's last 4 ft of plates, cut at d from the work point: (outline, El, El, part)"""
        u, n, L = m['u'], (-m['u'][1], m['u'][0]), m['L']; s0, s1 = (d, max(min(d + 4, L * .55), d + .1)) if e == 'a' else (min(max(L - d - 4, L * .45), L - d - .1), L - d); out = []
        for p0, p1, off, h, e0_, e1_, part in m['P']:
            p, q = max(p0, s0), min(p1, s1); h = h if full or part in ('web', 'stiff') else min(h, KEEP)
            if q - p > 1e-4: out.append(([(m['a'][0] + u[0] * s + n[0] * r_, m['a'][1] + u[1] * s + n[1] * r_) for s, r_ in ((p, -h), (q, -h), (q, h), (p, h))], e0_, e1_, part))
        return out
    for m in M: m['P'] = [] if B5[m['no']]['type'] in GT else prof(m)
    for m in sorted(M, key=lambda m: m['pr']):
        if B5[m['no']]['type'] == 313: m['da'] = 1.5                                               # (its bends hang on its end: a first value, set again below)
        for e in 'ab':
            if not m['P']: m['P'] = prof(m)
            if m['h' + e]: continue
            p, inw = m[e], m['u'] if e == 'a' else (-m['u'][0], -m['u'][1]); polys, planes = [], []
            cp = m['e' + e] == 'cp'
            for f in F:
                x0, z0, x1, z1 = bb(f[0])
                if math.hypot(max(x0 - p[0], 0, p[0] - x1), max(z0 - p[1], 0, p[1] - z1)) < 7: polys.append((*f[:3], cp and f[3] == 'col ' + str(m['c' + e]), f[3]))
            led = ledge(m, e, B5[m['no']]['left' if e == 'a' else 'right'], m['c' + e] or m.get('col_' + e))
            if led: polys.append((led, m['top'] - 4, m['top'] + 1, False, 'ledge'))
            for k in M:
                if k is m: continue
                s, r_ = rel(p, k)
                if not (-7 < s < k['L'] + 7 and r_ < 7): continue
                f = min('ab', key=lambda f: math.dist(p, k[f]))
                if math.dist(p, k[f]) < .75:
                    if k['pr'] > m['pr']: continue
                    if k['pr'] == m['pr']:
                        w = k['u'] if f == 'a' else (-k['u'][0], -k['u'][1]); n = (inw[0] - w[0], inw[1] - w[1]); l = math.hypot(*n)
                        if l > 1e-6: n = (n[0] / l, n[1] / l); q = ((p[0] + k[f][0]) / 2, (p[1] + k[f][1]) / 2); planes += [(n, n[0] * q[0] + n[1] * q[1] + GAP / 2, *z_[4:6], k['no']) for z_ in k['P']]
                        continue
                elif not (r_ < 1. and -.5 < s < k['L'] + .5):                                       # not on its run: it gives way if one of its ends is on this one's
                    if any(rel(k[g], m)[1] < 1. and -.5 < rel(k[g], m)[0] < m['L'] + .5 for g in 'ab'): continue
                if not k['P']: k['P'] = prof(k)
                polys += [(*q[:3], False, k['no']) for q in quads(k)]
            hit = lambda q, full: ([o for o in polys if q[1] < o[2] - 1e-4 and q[2] > o[1] + 1e-4 and apart(q[0], o[0]) < (0. if o[3] else GAP) - 1e-6], [w for w in planes if q[1] < w[3] - 1e-4 and q[2] > w[2] + 1e-4 and min(w[0][0] * x + w[0][1] * z for x, z in q[0]) < w[1] - 1e-6])
            def cut(full):
                d = 0.
                while d < m['L'] * .45 and any(any(hit(q, full)) for q in strips(m, e, d, full)): d += .0625 * IN
                return d
            ds, dq = cut(False), cut(True)
            if ds >= m['L'] * .45: notes.append(f'CHECK {m["no"]} end {e}: no clear cut found: {sorted({str(x) for q in strips(m, e, m["L"] * .4, False) for x in [o[4] for o in hit(q, False)[0]] + [w[4] for w in hit(q, False)[1]]})}'); ds = dq = 0.
            if dq - ds <= SQ or B5[m['no']]['type'] in GT or B5[m['no']]['type'] in (307, 422, 423, 424): m['d' + e] = dq; continue
            m['d' + e] = ds
            for q, st in zip(strips(m, e, ds, True), strips(m, e, ds, False)):
                if q[3] in ('web', 'stiff'): continue
                o, w = hit(q, True); m['k' + e] += [(*halfgap(x[0], st[0]), q[1], q[2]) for x in o] + [(x[0], x[1], q[1], q[2]) for x in w]
        if B5[m['no']]['type'] in GT: m['P'] = prof(m)
    # what is left in the way
    out = [[(flange(m, *q) if q[3] not in ('web', 'stiff') else q[0], *q[1:]) for q in quads(m)] for m in M]; B_ = [bb([p for q in o for p in q[0]]) for o in out]
    for i, m in enumerate(M):
        for q in out[i]:
            for f in F:
                if q[1] < f[2] - 1e-4 and q[2] > f[1] + 1e-4 and apart(q[0], f[0]) < -1e-3: notes.append(f'CROSS {m["no"]} {q[3]} / {f[3]}: {-apart(q[0], f[0]) * 12:.1f}"')
        for j in range(i + 1, len(M)):
            if B_[j][0] > B_[i][2] or B_[j][2] < B_[i][0] or B_[j][1] > B_[i][3] or B_[j][3] < B_[i][1]: continue
            for q in out[i]:
                for w in out[j]:
                    if q[1] < w[2] - 1e-4 and q[2] > w[1] + 1e-4 and apart(q[0], w[0]) < -1e-3: notes.append(f'CROSS {m["no"]} {q[3]} / {M[j]["no"]} {w[3]}: {-apart(q[0], w[0]) * 12:.1f}"')
    return notes + [f'{len(M)} members outside the core and skewed; {sum(bool(m["k" + e]) for m in M for e in "ab")} ends with their flanges\' corners cut along a neighbour']
def flange(m, P, e0_, e1_, part):
    """a flange's outline less its cut corners"""
    for e in 'ab':
        for n, c_, f0, f1_ in m['k' + e]:
            if abs(f0 - e0_) < 1e-6 and abs(f1_ - e1_) < 1e-6: P = clip(P, n, c_)
    return P

def add(J):
    log = solve(J); import f2_joints; log += f2_joints.setback(J); json_ = dict(beams=[], plates=[], flats=[], bolts=[])
    for m in M:
        L, u = unit(m); r = B5[m['no']]; t = r['type']; s0, s1 = m['da'], L - m['db']; P = lambda s: [round(m['a'][0] + u[0] * s, 4), round(m['a'][1] + u[1] * s, 4)]
        shown = {310: '48 x 14 BU', 311: '48 x 14 BU', 312: '42 x 14 BU', 313: '42 x 14 BU', 307: '32 x 14 BU'}.get(t) or m['shape']; src = f'{SHEET} beam {m["no"]} ({shown}): {m["src"]}'
        json_['beams'].append(dict(no=m['no'], shape=m['shape'], a=P(s0), b=P(s1), wa=[round(v, 4) for v in m['a']], wb=[round(v, 4) for v in m['b']], top=round(m['top'], 4), src=src, type=t, left=r['left'], right=r['right'], built='plates' if t in GT or t in (307, 422, 423, 436, 437) or m.get('cut') else 'rolled'))
        B_ = json_['beams'][-1]
        if B_['built'] == 'plates': plates(m, json_, src); continue
        # a rolled beam's flanges with cut corners: their last stretch as flat plates, the beam's own flanges starting after it
        d, bf, tf, tw = (v * IN for v in SH[m['shape']]); T = m['top']; n = (-u[1], u[0])
        for e in 'ab':
            for part, e0_, e1_ in (('tf', T - tf, T), ('bf', T - d, T - d + tf)):
                ks = [k for k in m['k' + e] if abs(k[2] - e0_) < 1e-6]
                if not ks: continue
                R_ = [(m['a'][0] + u[0] * s + n[0] * r_, m['a'][1] + u[1] * s + n[1] * r_) for s, r_ in ((s0, -bf / 2), (s1, -bf / 2), (s1, bf / 2), (s0, bf / 2))]
                for n_, c_, *_ in ks: R_ = clip(R_, n_, c_)
                loc = [((x - m['a'][0]) * u[0] + (z - m['a'][1]) * u[1], (x - m['a'][0]) * n[0] + (z - m['a'][1]) * n[1]) for x, z in R_]
                full = [s for s, r_ in loc if abs(abs(r_) - bf / 2) < 1e-6]
                K = max(min(s for s, r_ in loc if abs(r_ - sd * bf / 2) < 1e-6) for sd in (-1, 1)) - s0 if e == 'a' else s1 - min(max(s for s, r_ in loc if abs(r_ - sd * bf / 2) < 1e-6) for sd in (-1, 1))
                loc = [(s, r_) for s, r_ in local_clip(loc, s0 + K if e == 'a' else s1 - K, e)]
                json_['flats'].append(dict(o=[round(v, 5) for v in m['a']], u=[round(v, 7) for v in u], pts=[[round(s, 5), round(r_, 5)] for s, r_ in loc], e0=round(e0_, 5), e1=round(e1_, 5), g=f'{m["no"]}:{part}', src=f'{src}; the flange\'s corner cut along its neighbour'))
                B_['e' + e] = {**B_.get('e' + e, {}), part: round(K, 5)}
    J['skew'] = json_; J['notes'] += log
    for m in M:
        if m['shape'] in SH and m['shape'] not in J['shapes']: J['shapes'][m['shape']] = dict(zip(('d', 'bf', 'tf', 'tw'), SH[m['shape']]))
    print(len(M), 'members;', len(json_['plates']), 'plates;', len(json_['flats']), 'flat ones'); [print('  ', x) for x in log]
    lim = sorted(((round(m['d' + e] * 12, 1), m['no'], e, B5[m['no']]['left'], B5[m['no']]['right']) for m in M for e in 'ab' if not m['h' + e]), reverse=True)[:24]; print('  the longest cuts (in):', lim)

def few(js):
    """an outline with more than four slanted edges in two pieces (src/world/cutgeom.ts takes four)"""
    def sl(P): x0, z0, x1, z1 = bb(P); return sum(not any(abs(a[k] - v) < 2e-5 and abs(b_[k] - v) < 2e-5 for k, v in ((0, x0), (0, x1), (1, z0), (1, z1))) for a, b_ in zip(P, P[1:] + P[:1]) if math.dist(a, b_) > 2e-5)
    out = []
    for f in js['flats']:
        x0, z0, x1, z1 = bb(f['pts']); sn = lambda v, lo, hi: lo if abs(v - lo) < 4e-5 else hi if abs(v - hi) < 4e-5 else v; P = [(sn(a, x0, x1), sn(b_, z0, z1)) for a, b_ in f['pts']]; f = {**f, 'pts': [list(q) for q in P]}
        if sl(P) <= 4: out.append(f); continue
        x0, _, x1, _ = bb(P); k = min((x0 + (x1 - x0) * t / 40 for t in range(2, 39)), key=lambda k: max(sl(clip(P, (1., 0.), k)), sl(clip(P, (-1., 0.), -k))))
        out += [{**f, 'pts': [[round(a, 5), round(b_, 5)] for a, b_ in Q]} for Q in (clip(P, (1., 0.), k), clip(P, (-1., 0.), -k))]
    js['flats'] = out
def write(J):
    few(J['skew']); rec = lambda q: '\n' + ',\n'.join('  ' + json.dumps(r) for r in q) + '\n ' if q else ''       # one record a line: the file stays short enough to compare
    body = ',\n'.join(f' {json.dumps(k)}: ' + ('{\n' + ',\n'.join(f'  {json.dumps(k2)}: [{rec(v2)}]' for k2, v2 in v.items()) + '\n }' if k == 'skew' else f'[{rec(v)}]' if isinstance(v, list) else json.dumps(v)) for k, v in J.items())
    with open(os.path.join(os.environ.get('OUT') or os.path.join(ROOT, 'data', 'tower_a'), f'{J["level"].lower()}_framing.json'), 'w', newline='\n') as f: f.write('{\n' + body + '\n}\n')
def local_clip(P, s, e):
    """an outline in a member's own line, the part before (e = a) or after s"""
    return clip(P, (-1., 0.) if e == 'a' else (1., 0.), -s if e == 'a' else s)
def plates(m, js, src):
    """a girder of plates, plate by plate (upright ones: a point, a direction, an outline [along, El], a thickness)"""
    L, u = unit(m); n = (-u[1], u[0]); s0, s1 = m['da'], L - m['db']; r = B5[m['no']]; t = r['type']; T = m['top']; out = js['plates']
    def fl(p, q, h, e0_, e1_, part, why):
        """a level plate the member's width, its corners cut where an end's are"""
        R_ = [(m['a'][0] + u[0] * s + n[0] * r_, m['a'][1] + u[1] * s + n[1] * r_) for s, r_ in ((p, -h), (q, -h), (q, h), (p, h))]; R_ = flange(m, R_, e0_, e1_, part)
        js['flats'].append(dict(o=[round(q_, 5) for q_ in m['a']], u=[round(q_, 7) for q_ in u], pts=[[round((x - m['a'][0]) * u[0] + (z - m['a'][1]) * u[1], 5), round((x - m['a'][0]) * n[0] + (z - m['a'][1]) * n[1], 5)] for x, z in R_], e0=round(e0_, 5), e1=round(e1_, 5), g=f'{m["no"]}:{part}', src=f'{src}; {why}'))
    def v(pts, th, part, why, off=0., along=True):
        o = (m['a'][0] + n[0] * off, m['a'][1] + n[1] * off); out.append(dict(o=[round(q, 5) for q in o], u=[round(q, 7) for q in (u if along else n)], pts=[[round(a, 5), round(b_, 5)] for a, b_ in pts], t=round(th, 5), g=f'{m["no"]}:{part}', src=f'{src}; {why}'))
    rect = lambda a, b_, e0_, e1_: [(a, e0_), (b_, e0_), (b_, e1_), (a, e1_)]; clp = lambda p, q: (max(p, s0), min(q, s1))
    if t in GT:
        x0, x1 = m['bend']; g = {k: v_ * IN if k != 'slope' else v_ for k, v_ in GT[t].items()}; up = .875 * IN if t == 310 else 0.; w = 14 * IN; tag = f'type {t} (5-AB2-26, -27)'
        yi, yo = T + up - g['d'] + g['t2'], T - g['D'] + g['t']                                    # the bottom flange's inner face, shallow and deep
        k = (yo - yi) / (x1 - x0); c_ = math.sqrt(1 + k * k); lo = lambda th: (lambda s: yi + k * (s - x0) - th * c_)
        ma, mb = x0 + (g['t2'] - g['t2'] * c_) / k * -1 if k else x0, 0                            # (mitres: where the outer faces meet)
        ma = x0 + (-g['t2'] + g['t2'] * c_) / k; mb = x0 + (yo - g['t'] - yi + g['t'] * c_) / k
        if t == 310:
            xt = x1 + 1.; v([(s0, T - g['t']), (xt, T - g['t']), (xt, T), (xt - 2.625 * IN, T + up), (s0, T + up)], w, 'tf', f'{tag}: PL 14 x 2 1/4 on top, 24" deep to the wall, tapered 3 in 1 to the thinner one'); v(rect(xt, s1, T - g['t'], T), w, 'tf', f'{tag}: PL 14 x 1 3/8')
        else: v(rect(s0, s1, T - g['t'], T), w, 'tf', f'{tag}: its top plate, 14" wide')
        v([(s0, yi - g['t2']), (ma, yi - g['t2']), (x0, yi), (s0, yi)], w, 'bf', f'{tag}: the shallow part\'s bottom plate'); v([(x1, yo), (mb, yo - g['t']), (s1, yo - g['t']), (s1, yo)], w, 'bf', f'{tag}: the deep part\'s bottom plate')
        inn = lambda s: yi + k * (s - x0)
        if t == 310:                                                                               # its thickness changes 1'-0" from the deep bend, tapered 3 in 1 on the under side
            q1 = x1 - 1.; q0 = q1 - 2.625 * IN; v([(x0, yi), (ma, yi - g['t2']), (q0, lo(g['t2'])(q0)), (q0, inn(q0))], w, 'bf', f'{tag}: the sloped plate, 2 1/4"'); v([(q0, inn(q0)), (q0, lo(g['t2'])(q0)), (q1, lo(g['t'])(q1)), (q1, inn(q1))], w, 'bf', f'{tag}: tapered 3 in 1'); v([(q1, inn(q1)), (q1, lo(g['t'])(q1)), (mb, yo - g['t']), (x1, yo)], w, 'bf', f'{tag}: the sloped plate, 1 3/8"')
        else: v([(x0, yi), (ma, yi - g['t2']), (mb, yo - g['t']), (x1, yo)], w, 'bf', f'{tag}: the sloped plate')
        yt = T - g['t']; tw = g['tw']; v(rect(s0, x0, yi, yt), tw, 'web', f'{tag}: web'); v([(x0, yi), (x1, yo), (x1, yt), (x0, yt)], tw, 'web', f'{tag}: web'); v(rect(x1, s1, yo, yt), tw, 'web', f'{tag}: web')
        for x, y in ((x0, yi), (x1, yo)):                                                          # stiffeners each side at the bends, to 1/2" from the flanges' edges (ASSUMED)
            for sd in (-1, 1): q0, q1 = sorted((sd * tw / 2, sd * 6.5 * IN)); sv(m, out, x, q0, q1, y + (abs(k) * g['st'] / 2 if x == x1 else 0), yt, g['st'], 'stiff', f'{src}; {tag}: stiffener PL {GT[t]["st"]:g}" each side at the bend')
        return
    d, bf, tf, tw = (v_ * IN for v_ in SH[m['shape']]) if m['shape'] in SH else (32 * IN, 14 * IN, 1 * IN, .625 * IN)
    P_ = prof(m); web = next(p for p in P_ if p[6] == 'web')
    why = {307: 'type 307 (5-AB2-9): 2\'-8" deep to 9\'-0" from the exterior column line, 1\'-11" from there, the shallow bottom plate lapped 2\'-0" back', 422: 'type 422 (5-AB2-25): full depth to 13\'-0" from the exterior column line, then 1\'-7", its bottom PL 1 lapped 1\'-3" back',
           423: 'type 423 (5-AB2-25): full depth to 15\'-0" from the exterior column line, then 2\'-3", its bottom PL 1 lapped 1\'-3" back', 436: 'type 436 (5-AB2-32)', 437: 'type 437 (5-AB2-32)'}.get(t) or ('853A: cut to an 18WF\'s depth for its last 6\'-0", PL 14 x 1 lapped 1\'-6"' if m['shape'] == '27WF145' else '867A: cut to the 18WF\'s depth 2\'-10" from the column\'s centre, PL 10 x 3/4 lapped 9"')
    if t in (436, 437):                                                                            # web openings, stiffened by plates each side over and under
        z = lambda f, i=0: (S(f, i) - m['a'][1]) / u[1]; ops = [(82 + 1 / 12, 84 + 7 / 12)] if t == 436 else [(85 + 4 / 12, 87 + 4 / 12), (90.5, 92 + 10 / 12)]; pt = (.75 if t == 436 else .625) * IN; y1, y0 = T - 4 * IN, T - 14 * IN
        ops = sorted(tuple(sorted((z(p), z(q)))) for p, q in ops); ext = (10 / 12, 1.5) if t == 436 else (1.5, 1.5)
        fl(s0, s1, bf / 2, T - tf, T, 'tf', why); fl(s0, s1, bf / 2, T - d, T - d + tf, 'bf', why); s = s0
        for p, q in ops: v(rect(s, p, T - d + tf, T - tf), tw, 'web', why); v(rect(p, q, y1, T - tf), tw, 'web', why + ': over the opening'); v(rect(p, q, T - d + tf, y0), tw, 'web', why + ': under the opening'); s = q
        v(rect(s, s1, T - d + tf, T - tf), tw, 'web', why)
        sg = 1 if u[1] < 0 else -1; lo_, hi_ = ops[0][0] - (ext[0] if sg > 0 else ext[1]), ops[-1][1] + (ext[1] if sg > 0 else ext[0])      # Book 5's left is south: 10" past the opening there, 1'-6" north
        for sd in (-1, 1):
            for e0_ in (y1, y0 - pt): v(rect(lo_, hi_, e0_, e0_ + pt), 4 * IN, 'opl', f'{why}: PL 4 x {"3/4" if t == 436 else "5/8"} each side {"over" if e0_ == y1 else "under"} the opening', off=sd * (tw / 2 + 2 * IN))
        return
    for p0, p1, off, h, e0_, e1_, part in P_:
        p, q = clp(p0, p1)
        if part == 'web': v(rect(p, q, e0_, e1_), 2 * h, part, why); continue
        if part != 'pl': fl(p, q, h, e0_, e1_, part, why); continue
        wd = [w_ for w_ in P_ if w_[6] == 'web' and w_[4] < e0_ - 1e-6]                            # where it laps the deep web it is two halves, one each side
        dp0, dp1 = clp(wd[0][0], wd[0][1]); l0, l1 = max(p, dp0), min(q, dp1)
        for sd in (-1, 1): v(rect(l0, l1, e0_, e1_), h - tw / 2, 'pl', why, off=sd * (tw / 2 + (h - tw / 2) / 2))
        for a_, b_ in ((p, l0), (l1, q)):
            if b_ - a_ > 1e-3: fl(a_, b_, h, e0_, e1_, 'pl', why)
def sv(m, out, s, q0, q1, e0_, e1_, th, part, src):
    """a plate across a member at s, from q0 to q1 off its centre line"""
    L, u = unit(m); n = (-u[1], u[0]); o = (m['a'][0] + u[0] * s, m['a'][1] + u[1] * s)
    out.append(dict(o=[round(q, 5) for q in o], u=[round(q, 7) for q in n], pts=[[round(a, 5), round(b_, 5)] for a, b_ in ((q0, e0_), (q1, e0_), (q1, e1_), (q0, e1_))], t=round(th, 5), g=f'{m["no"]}:{part}', src=src))
