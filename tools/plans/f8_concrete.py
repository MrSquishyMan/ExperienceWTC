"""Tower A, Floor 8 (inside the lower mechanical floors; its levels are counted from Floor 7's finish, El 390'-0"): the concrete (v2.12.3): SCA-19 rev 2 (the core, 1/4"),
SCA-143 rev 3 (the roofs over the electric sub-stations), 8-AB3-2.1 / 2.2 (casings), 8-AB3-3 (narrow slabs on bare beams), 8-AB3-13 (sections at Floor 8).  There is no floor
plate: casings to (+12'-2"), two roofs at (+14'-0"), the stairs' landings and the space by 804 at (+12'-4"), two small platforms.  Every line from its own string
(docs/readings/f7_8_concrete.md).  Each piece is cut round those laid before it: slabs, then walls, then the casings, the deepest first.
  ONLY=F8 Q="$(python tools/plans/f8_concrete.py --query)" OUT=band8.json node band_dump.mjs
usage: python tools/plans/f8_concrete.py band8.json   -> data/tower_a/f8_concrete.json"""
import json, os, sys
from collections import Counter, defaultdict
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); DATA = lambda f: os.path.join(ROOT, 'data', 'tower_a', f)
IN = 1 / 12; REF = 103.583; el = lambda i: round(390 + i * IN, 5); rd = lambda v, n=4: round(float(v), n)
def s_(ft, inch=0.0): return round(REF - (ft + inch / 12), 4)
v_ = lambda v: v if isinstance(v, float) else s_(*v)
if sys.argv[1] == '--query': print(json.dumps([[-75, -50, 75, 50, 400, 404.2, 'cols', '^col:core']])); sys.exit(0)
Q = json.load(open(sys.argv[1])); L = json.load(open(DATA('f8_framing.json'), encoding='utf-8')); SH, ms = L['shapes'], L['members']
COL, PROF = {}, defaultdict(list)
for d in Q['cols']:
    t = d['tag'].split(':')
    if t[-1] in ('fillet', 'weld', 'lug', 'dia', 'splice', 'cap') or 'bolt' in t or 'angle' in t: continue
    b = COL.setdefault(t[2], [1e9, -1e9, 1e9, -1e9]); r = (d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2]); PROF[t[2]].append(r)
    for k in (0, 2): b[k] = min(b[k], r[k]); b[k + 1] = max(b[k + 1], r[k + 1])
assert len(COL) == 47, len(COL)
def less3(B, h):                                           # a box less another: up to six boxes (x0, x1, z0, z1, y0, y1)
    o = [max(B[i], h[i]) if i % 2 == 0 else min(B[i], h[i]) for i in range(6)]
    if any(o[i + 1] - o[i] < 1e-4 for i in (0, 2, 4)): return [B]
    out = [(*B[:4], B[4], o[4]), (*B[:4], o[5], B[5]), (B[0], B[1], B[2], o[2], o[4], o[5]), (B[0], B[1], o[3], B[3], o[4], o[5]), (B[0], o[0], o[2], o[3], o[4], o[5]), (o[1], B[1], o[2], o[3], o[4], o[5])]
    return [q for q in out if all(q[i + 1] - q[i] > 2e-3 for i in (0, 2, 4))]
slabs, casings, boxes, polys = [], [], [], []; LAID = [(*c, 300., 500.) for ps in PROF.values() for c in ps]; HOL = [(c[0], c[1], c[2], c[3], 300., 500.) for c in COL.values()]
def lay(w, e, n, s, bot, top, put, holes=()):
    """the box between the strings, less the columns (their whole outline: nothing is cast in them here) and what is laid already"""
    B = [(v_(w), v_(e), v_(n), v_(s), bot, top)]; assert B[0][1] > B[0][0] and B[0][3] > B[0][2] and top > bot, (w, e, n, s, bot, top)
    for h in (*HOL, *[(v_(a), v_(b), v_(c), v_(d), 300., 500.) for a, b, c, d in holes], *LAID): B = [q for a in B for q in less3(a, h)]
    for q in B: put(q)
    LAID.extend(B)
def slab(w, e, n, s, top, src, holes=(), t=4.5): lay(w, e, n, s, el(top - t), el(top), lambda q: slabs.append(dict(x0=rd(q[0]), z0=rd(q[2]), x1=rd(q[1]), z1=rd(q[3]), top=rd(q[5], 5), t=rd(q[5] - q[4], 5), src=src)), holes)
def box(w, e, n, s, bot, top, tag, src, mat='concrete'): lay(w, e, n, s, el(bot), el(top), lambda q: boxes.append(dict(x0=rd(q[0]), x1=rd(q[1]), z0=rd(q[2]), z1=rd(q[3]), bot=rd(q[4], 5), top=rd(q[5], 5), tag=tag, mat=mat, src=src)))
CASE = []
S8 = (95, 10.375)                                          # 95'-10 1/2" on the sheet; 1/8" on, so that the hangers' tees (their ends on that very line) are cast in
W5 = (100, 8.625)                                          # likewise 100'-8 1/2" at 1005: the 16B31 ends on it
def case(no, w, e, n, s, top=146., at=None, bot=None, shape=None):
    """a casing (8-AB3-2.1 section D: 2" over the steel; A: up to (+12'-4")), 3" under it"""
    m = next(m for m in ms if m['no'] == no and (shape is None or m['shape'] == shape) and (at is None or abs(m['a'][0] - at) < .2)); b = bot if bot is not None else (m['top'] - 390) * 12 - SH[m['shape']]['d'] - 3; CASE.append((b, top, m, w, e, n, s))
T8 = 148.1                                                 # (+12'-4") by 804: 0.1" up, over the tees and plates that end level with it
# ================================================================ the slabs, 4 1/2"
r19, r143 = 'SCA-19: "4 1/2" sl. El. (+14\'-0")", the roof over the electric sub-station', 'SCA-143: its openings and curbs'
F2 = lambda n: (0, 2486 - (n[0] * 12 + n[1]))              # the north roof is the south one "opposite hand": strings that add up to 207'-2"
S_big, S_two = ((48, 4), (45, 8)), ((12, 4.5), (10, .5))
def roof(w, e, n, s, holes): slab(w, e, n, s, 168., f'{r19}; {r143}', holes)
SO = [((110, 0), (109, 5), (65, 1), (59, 9)), ((116, 10), (112, 10), (65, 1), (64, 3.5)), ((121, 5), (115, 1), *S_big), ((126, 11), (123, 3), *S_two), ((113, 3), (109, 7), *S_two)]
NO = [((97, 9), (97, 2), (147, 5), (142, 1)), ((94, 4), (90, 4), (142, 10.5), (142, 1)), ((92, 1), (85, 9), F2(S_big[1]), F2(S_big[0])), ((97, 7), (93, 11), F2(S_two[1]), F2(S_two[0])), ((83, 11), (80, 3), F2(S_two[1]), F2(S_two[0]))]
roof((129, 6), (107, 0), (65, 10.5), (5, 6), SO); roof((100, 2), (77, 8), (201, 8), (141, 3.5), NO)
ld = 'SCA-19, 8-AB3-2.2 G-G / J-J: "4 1/2" sl. El. (+12\'-4")", '; WX, EX = (171, .5), (36, 1.5)
slab(WX, (164, 2), (89, 1), (79, 6.5), 148., ld + 'the landing of Stair 2'); slab((43, 0), EX, (89, 1), (79, 6.5), 148., ld + 'the landing of Stair 1')
slab((174, 7), WX, (88, 6.5), (84, 2.5), 148., ld + 'the platform west of the landing (Tower A: 174\'-7", 4\'-4" wide)'); slab(EX, (32, 7), (88, 6.5), (84, 2.5), 134., 'SCA-19 part plan Tower A, 8-AB3-13 D-D: the platform east of the landing, 4 1/2", El. (+11\'-2")')
sp = 'the transformer\'s space by 804'; slab((100, 9), (89, 2), (127, 7.5), (120, 5), T8, ld + 'north of the 12[20.7')
nar = '8-AB3-3.1 A-A / B-B, SCA-19: the narrow slab on the bare beam, El. (+12\'-4"), '
slab((99, 9), (90, 0), (101, 10.5), (95, 9.5), T8, ld + sp, [((92, 2), (90, 0), (101, 3.5), (96, 11.5))]); slab((100, 4), (99, 9), (101, 10.5), (101, 5), T8, ld + sp); slab((100, 1), (99, 9), (99, 5), (95, 9.5), T8, ld + sp)
slab((100, 4), (98, 3), (104, 9), (101, 10.5), T8, nar + '4395'); slab((99, 11), (98, 3), (107, 6), (104, 9), T8, nar + '4395'); slab((90, 0), (89, 2), (107, 6), (95, 9.5), T8, nar + '4414'); slab((89, 2), (81, 1.75), (96, 7.5), (95, 9.5), T8, nar + '4433', t=4.65)
# v2.12.4: the transformer's space (A-A-32 / -34): the 4" curb round the shaft beside it, and its guard rail up to the ladder
cs = 'A-A-32: "4\" high conc. curb" round the shaft by 805'; box((92, 6), (92, 2), (101, 3.5), (96, 7.5), T8, T8 + 4, 'curb', cs, 'slab'); box((92, 2), (90, 0), (96, 11.5), (96, 7.5), T8, T8 + 4, 'curb', cs, 'slab')
GUARDS = [dict(pts=[[v_((98, 2)), v_((96, 1.5))], [v_((94, 9)), v_((96, 1.5))]], base=round(390 + T8 / 12, 5), h=3.0, mat='safety_yellow', src='A-A-32: "3\'-0\" high guard rail" along the transformer\'s space, up to the ladder (1 1/2" std pipe, ASSUMED make; yellow as a rule, the user)')]
# the curbs round the south and north roofs' pairs of openings, 6", (+14'-8") (SCA-143)
for o in (SO[3], SO[4], NO[3], NO[4]):
    w, e, n, s = map(v_, o); h = .5
    for q in ((w - h, e + h, n - h, n), (w - h, e + h, s, s + h), (w - h, w, n, s), (e, e + h, n, s)): box(*q, 168., 176., 'curb', 'SCA-143: "Curb El. (+14\'-8") typ.", 6" round the roof\'s opening', 'slab')
# ================================================================ the walls between the casings and the roofs (8-AB3-13)
bb = '8-AB3-13 B-B: the wall on the casing of the 16B31, up to the roof'; ae = '8-AB3-13 A-A: the casing\'s upstand to the roof\'s edge'; ee = '8-AB3-12.2 E-E (SCA-19 "sim. to"): the concrete square round the hanger, between the casing at (+12\'-2") and the one at (+14\'-0")'
N0, N1, S0, S1 = (156, 8.75), (155, 11.25), (51, 2.75), (50, 5.25)
box((100, 9), (79, 4), (142, 1), (141, 3.5), 146., 168., 'casing', bb); box((127, 10), (107, 0), (65, 10.5), (65, 1), 146., 168., 'casing', bb)
box((78, 8), (77, 8), N0, N1, 146., 163.5, 'casing', ae); box((129, 6), (128, 6), S0, S1, 146., 163.5, 'casing', ae)
box((107, 4), (106, 6), N0, N1, 146., 168., 'casing', ee); box((100, 5), (99, 4), S0, S1, 146., 168., 'casing', ee)
# ================================================================ the casings
# (v2.12.6: the 500, 600, 900 and 1000 lines' casings, deeper than the ring's, run on under it to its outer face: their beams end 1/2" inside the column's side, bare before;
#  the 12WF31 and 4396 end 5 1/2" past their posts, detail 516, 1 7/8" outside SCA-19's 95'-10 1/2": cased to 2" past their ends)
S16 = (95, 6.5)
A = 143.5                                                  # under a slab at (+12'-4"): the casing up to its underside
for no, w, e in ((4457, WX, (149, 3)), (4458, (149, 3), (128, 3)), (4459, (128, 3), (106, 5)), (4460, (100, 9), (78, 10)), (4461, (78, 10), (57, 11)), (4462, (57, 11), EX)): case(no, w, e, (142, 1), (141, 3.5))
for no, w, e in ((4399, WX, (149, 9)), (4400, (149, 9), (128, 9)), (4401, (128, 9), (106, 5)), (4402, (100, 9), (78, 5)), (4403, (78, 5), (57, 5)), (4404, (57, 5), EX)): case(no, w, e, (127, 7.5), (126, 9.5))
for no, w, e in ((4443, WX, (149, 9)), (4444, (149, 9), (128, 3)), (4445, (128, 3), (106, 5)), (4446, W5, (79, 5)), (4447, (79, 5), (58, 5)), (4448, (58, 5), EX)): case(no, w, e, (80, 5.5), (79, 6.5))
for no, w, e in ((4457, WX, (149, 3)), (4458, (149, 3), (128, 4)), (4465, (128, 4), (106, 5)), (4466, W5, (78, 11)), (4461, (78, 11), (57, 11)), (4462, (57, 11), EX)): case(no, w, e, (65, 10.5), (65, 1))
for no, w, e in ((4435, WX, (150, 3)), (4410, (150, 3), (127, 3)), (4419, (127, 3), (106, 6)), (4420, (78, 8), (56, 11)), (4421, (56, 11), EX)): case(no, w, e, N0, N1)
for no, w, e in ((4425, WX, (150, 3)), (4426, (150, 3), (128, 6)), (4427, (100, 5), (79, 11)), (4408, (79, 11), (56, 11)), (4413, (56, 11), EX)): case(no, w, e, S0, S1)
case(4637, (106, 6), (100, 2), N0, N1, 168.); case(4428, (107, 0), (100, 5), S0, S1, 168.)
for (w, e), x in ((((171, .5), (170, 2.5)), s_(170, 7.5)), (((36, 11.5), EX), s_(36, 6.5))):
    for no, n, s in ((4423, N0, (144, 1.5)), (4452, (144, 1.5), (129, 5.5)), (4451, (129, 5.5), (108, 4)), (4453, (108, 4), S8), (4450, (89, 1), (77, 8.5)), (4452, (77, 8.5), (63, .5)), (4566, (63, .5), S1)): case(no, w, e, n, s, at=x)
case(4450, (36, 11.5), EX, (88, 6.5), (84, 2.5), at=s_(36, 6.5), bot=129.5)      # 8-AB3-13 D-D: down to the platform's underside
case(2364, (107, 10), (107, 0), N1, (146, 3.5)); case(2365, (100, 2), (99, 4), (60, 10), S0); case(4636, (118, 6.5), (117, 8.5), N1, (142, 1)); case(4424, (128, 8), (127, 10), N1, (146, 3.5), at=s_(128, 3)); case(4525, (127, 10), (118, 6.5), (148, 5), (147, 9))
case(4459, (107, 0), (106, 5), (147, 8), (142, 1)); case(4466, W5, COL['1005'][0], (65, 1), (60, 0))
case(4379, (107, 3), (106, 5), (141, 3.5), (127, 7.5), at=s_(106, 10)); case(4385, (107, 3), (106, 5), (126, 9.5), (107, 3)); case(4396, (107, 3), (106, 5), (107, 3), S16); case(4439, (107, 3), (106, 5), (79, 6.5), (65, 10.5))
case(4379, (100, 9), (99, 11), (141, 3.5), (127, 7.5), T8, at=s_(100, 4)); case(4387, (100, 9), (99, 11), (126, 9.5), (104, 9), T8); case(4441, W5, (99, 11), (79, 6.5), (65, 10.5))
case(4388, (90, 0), (89, 2), (126, 9.5), (108, 4), T8); case(4386, (99, 11), (90, 0), (121, 0), (120, 5), T8); case(4411, (99, 11), (89, 2), (108, 4), (107, 6), T8)
case(4384, (117, 5), (116, 8), (126, 9.5), (107, 3)); case(4383, (116, 8), (107, 3), (116, 10.5), (116, 2)); case(4394, (117, 5), (116, 9), (107, 3), (96, 7.5))
for x, w, e in (((162, 3), (162, 8), (161, 9.75)), ((151, 10), (152, 3.25), (151, 5)), ((136, 0), (136, 5), (135, 6.75)), ((125, 0), (125, 5.25), (124, 7)), ((81, 7), (82, 0), (81, 1.75)), ((71, 2), (71, 7.25), (70, 9)), ((55, 4), (55, 9), (54, 10.75)), ((44, 11), (45, 4.25), (44, 6))): case(4380, w, e, (126, 9.5), S16, at=s_(*x))
case(4381, (144, 3), (143, 7), (126, 9.5), (108, 8), at=s_(143, 11)); case(4381, (63, 7), (62, 11), (126, 9.5), (108, 8), at=s_(63, 3))
case(4431, (170, 2.5), (162, 8), (96, 7.5), S8); case(4970, (151, 5), (136, 5), (96, 7.5), S8); case(4432, (124, 7), COL['803'][1], (96, 7.5), S8); case(4432, COL['803'][1], (107, 3), (97, 1), S8); case(4970, (70, 9), (55, 9), (96, 7.5), S8, at=None); case(4976, (44, 6), (36, 11.5), (96, 7.5), S8)
case(4417, WX, (152, 4), (89, 1), (88, 4.5)); case(4417, (54, 10), EX, (89, 1), (88, 4.5)); case(4418, (164, 10), (164, 2), (88, 4.5), (80, 5.5), at=s_(164, 6)); case(4418, (43, 0), (42, 4), (88, 4.5), (80, 5.5), at=s_(42, 8)); case(4429, (153, 1), (152, 4), (88, 4.5), (80, 5.5), at=s_(152, 8.5)); case(4429, (54, 10), (54, 1), (88, 4.5), (80, 5.5), at=s_(54, 5.5))
# v2.12.6: two casings that meet and whose undersides are under 3/4" apart (a 12WF27 beside a 12WF31) are formed level, at the deeper one's (not the one that ends on the platform's underside)
R3 = [(v_(c[3]), v_(c[4]), v_(c[5]), v_(c[6])) for c in CASE]; B3 = [c[0] for c in CASE]; again = True
while again:
    again = False
    for i, p in enumerate(R3):
        for j, q in enumerate(R3):
            if .01 < B3[i] - B3[j] < .75 and 129.5 not in (B3[i], B3[j]) and p[0] < q[1] + .01 and q[0] < p[1] + .01 and p[2] < q[3] + .01 and q[2] < p[3] + .01: B3[i] = B3[j]; again = True
CASE = [(b, *c[1:]) for b, c in zip(B3, CASE)]
near_col = 0
for b, top, m, w, e, n, s in sorted(CASE, key=lambda c: c[0]):
    w, e, n, s = map(v_, (w, e, n, s)); R_ = [(w, e, n, s)]
    for c in COL.values():                                 # on to a column's face within 1 1/2" of its side
        if min(e, c[1]) - max(w, c[0]) > .02:
            for g0, g1 in ((c[3], n), (s, c[2])):
                if 1e-3 < g1 - g0 < 1.51 * IN: R_.append((max(w, c[0]), min(e, c[1]), g0, g1)); near_col += 1
        if min(s, c[3]) - max(n, c[2]) > .02:
            for g0, g1 in ((c[1], w), (e, c[0])):
                if 1e-3 < g1 - g0 < 1.51 * IN: R_.append((g0, g1, max(n, c[2]), min(s, c[3]))); near_col += 1
    for r in R_: lay(*r, el(b), el(top), lambda q: casings.append(dict(x0=rd(q[0]), z0=rd(q[2]), x1=rd(q[1]), z1=rd(q[3]), bot=rd(q[4], 5), top=rd(q[5], 5), no=m['no'], shape=m['shape'], cov=.25)))
# v2.12.4a: the transformer areas on the roofs (A-A-34; SCA-19 "for curb around opng see Archt. dwgs"): 6" curbs round the conduits' slots, (+14'-8") as SCA-143's; 4" high ones, 6" wide,
# round the 4'-0" slots; 3'-0" guard rails along the open edges; the fans' pads (E-7-20, E-7-21: M-A-20) round the 6'-4" x 2'-8" openings, 1'-6" and 6" past them
sl_, s4, pd = 'A-A-34: "conc. curb", 6", round the conduits\' slot', 'A-A-34: "4\" high conc. curb", 6" wide, round the 4\'-0" slot', 'A-A-34: "conc. pad, for details see mech. dwg.", round the A.C. duct\'s opening, for the fan (M-A-20, M-A-22 7-8; its height ASSUMED as SCA-143\'s curbs)'
for w, e, n, s, tp, src in (((97, 2), (96, 8), (147, 5), (142, 1), 176., sl_), ((99, 11), (96, 8), (147, 11), (147, 5), 176., sl_), ((94, 10), (94, 4), (143, 4.5), (142, 1), 174., s4), ((90, 4), (89, 10), (143, 4.5), (142, 1), 174., s4), ((94, 4), (90, 4), (143, 4.5), (142, 10.5), 174., s4)):
    box(w, e, n, s, 168., tp, 'curb', src, 'slab')
for w, e, n, s, tp, src in (((110, 6), (110, 0), (65, 1), (59, 9), 176., sl_), ((110, 6), (107, 3), (59, 9), (59, 3), 176., sl_), ((117, 4), (116, 10), (65, 1), (63, 9.5), 174., s4), ((112, 10), (112, 4), (65, 1), (63, 9.5), 174., s4), ((116, 10), (112, 10), (64, 3.5), (63, 9.5), 174., s4)):
    box(w, e, n, s, 168., tp, 'curb', src, 'slab')
for o in (SO[2], NO[2]):
    w, e, n, s = map(v_, o)
    for q in ((w - 1.5, w, n - .5, s + .5), (e, e + 1.5, n - .5, s + .5), (w, e, n - .5, n), (w, e, s, s + .5)): box(*q, 168., 176., 'pad', pd, 'slab')
gt = 'A-A-34: "3\'-0\" high guard rail" along the transformer area\'s open edges, 15\'-9 1/2" from the shaft\'s wall, turned back to the corner of the plenum\'s wall at its end (v2.12.8, the user; the wall is not built yet) (1 1/2" std pipe, ASSUMED make; yellow as a rule, the user)'
for P in (((99, 11), (148, 3)), ((99, 11), (156, 11)), ((87, 2), (156, 11)), ((87, 2), (156, 2))), (((107, 3), (58, 11)), ((107, 3), (50, 3)), ((119, 10), (50, 3)), ((119, 10), (51, 0))): GUARDS.append(dict(pts=[[v_(x), v_(z)] for x, z in P], base=round(el(168), 5), h=3.0, mat='safety_yellow', src=gt))
out = dict(level='F8', source='SCA-19 rev 2 (Concrete plan, Floor 8, core), SCA-143 rev 3; 8-AB3-2, 3, 12, 13', slabs=slabs, casings=casings, boxes=boxes, polys=polys, slopes=[], rakes=[], studs=[], prisms=[], guards=GUARDS, ladders=[], walls=[], stairs=[], steps=[], ramps=[], bays=[], openings=[], zones=[])
json.dump(out, open(DATA('f8_concrete.json'), 'w', newline='\n'), indent=0)
print('F8:', len(slabs), 'slab pieces,', len(casings), 'casing pieces for', len(CASE), 'casings,', len(boxes), 'curbs and walls,', near_col, 'fills beside columns')
