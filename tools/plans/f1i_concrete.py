"""Tower A, the intermediate level over Floor 1's core (El 324) concrete (v2.9.3): SCA-13 rev 3 ("Concrete plan, intermediate level, El 324'-2""), Book 8's 8-AB3-2 (casings), 3
(narrow slabs over a beam) and 17 (the (+18'-6") lines).  No floor there: casings, strips and one slab, each from its strings.  Readings: docs/readings/f1_concrete.md.
usage: python tools/plans/f1i_concrete.py f1band.json   (f1_concrete.py's query)   -> data/tower_a/f1i_concrete.json"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); IN = 1 / 12; REF = 103.583
def s_(ft, inch=0.0): return round(REF - (ft + inch / 12), 4)
Q = json.load(open(sys.argv[1])); L = json.load(open(os.path.join(ROOT, 'data', 'tower_a', 'f1i_framing.json'))); SH = L['shapes']; ms = L['members']
COL, PLS = {}, {}
for d in Q['cols']:
    t = d['tag'].split(':')
    if t[-1] in ('fillet', 'weld'): continue
    b = COL.setdefault(t[2], [1e9, -1e9, 1e9, -1e9]); b[0] = min(b[0], d['lo'][0]); b[1] = max(b[1], d['hi'][0]); b[2] = min(b[2], d['lo'][2]); b[3] = max(b[3], d['hi'][2]); PLS.setdefault(t[2], []).append((d['lo'][0], d['hi'][0], d['lo'][2], d['hi'][2]))
INT, UP = 324 + 2 * IN, 324.5                              # SCA-13 note 3: (+14'-2") unless shown; "(+14'-6")"
LOW, LOWU = 322 + 2 * IN, 322.5                            # "(+12'-2")", "(+12'-6")"
b3 = lambda no: round(min(m['top'] - SH[m['shape']]['d'] * IN for m in ms if m['no'] == no) - 3 * IN, 4)       # 3" under the steel (8-AB3-2.1 note 1)
boxes = []; DONE = []
def less(a, h):
    b = (max(a[0], h[0]), min(a[1], h[1]), max(a[2], h[2]), min(a[3], h[3]), max(a[4], h[4]), min(a[5], h[5]))
    if min(b[1] - b[0], b[3] - b[2], b[5] - b[4]) < 1e-4: return [a]
    out = [(a[0], a[1], a[2], a[3], a[4], b[4]), (a[0], a[1], a[2], a[3], b[5], a[5])]
    out += [(a[0], a[1], a[2], b[2], b[4], b[5]), (a[0], a[1], b[3], a[3], b[4], b[5]), (a[0], b[0], b[2], b[3], b[4], b[5]), (b[1], a[1], b[2], b[3], b[4], b[5])]
    return [q for q in out if min(q[1] - q[0], q[3] - q[2], q[5] - q[4]) > 1e-3]
def put(x0, x1, z0, z1, bot, top, tag, src, mat='concrete'):
    """a piece less the columns and what is cast before it (the deeper first: where two casings cross, the deeper runs through)"""
    x0, x1 = sorted((x0, x1)); z0, z1 = sorted((z0, z1)); P = [(x0, x1, z0, z1, bot, top)]
    for h in [(c[0], c[1], c[2], c[3], 0, 999) for c in COL.values()] + DONE: P = [q for a in P for q in less(a, h)]
    DONE.append((x0, x1, z0, z1, bot, top))
    for a in P: boxes.append(dict(x0=round(a[0], 4), x1=round(a[1], 4), z0=round(a[2], 4), z1=round(a[3], 4), bot=round(a[4], 4), top=round(a[5], 4), tag=tag, mat=mat, src=src))
XE = round(68.958 + 2 * IN, 4); ZE = s_(96, 4.5); E0, E1 = s_(107, 3), s_(99, 11)
cas = lambda no, t='': f'SCA-13, 8-AB3-2.1 D-D: casing of {no}, 2" over the steel, 3" under{t}'
nar = lambda no, t: f'SCA-13 "(+14\'-6")", 8-AB3-3 A-A / B-B: the narrow slab over {no}, {t}, El 324\'-0" to 324\'-6"'
# the 600 and 900 lines, edge to edge of the core
Z6, Z9 = (s_(127, 7.5), s_(126, 9.5)), (s_(80, 4), s_(79, 6.5))
for (z0, z1), a, b in ((Z6, 4958, 4961), (Z9, 4972, 4974)):
    put(-XE, E0, z0, z1, b3(a), INT, 'casing', cas('the 16B31s of the line')); put(E1, XE, z0, z1, b3(a), INT, 'casing', cas('the 16B31s of the line')); put(E0, E1, z0, z1, b3(b), INT if a == 4972 else 324.0, 'casing', cas(f'{b} (8B13)'))
# the hung 12WF31s, 5" each side, on past the tubes' line, 2" over them; the dividers at 702 / 802 and 707 / 806
for f, i in ((162, 3), (151, 10), (136, 0), (125, 0), (81, 7), (71, 2), (55, 4), (44, 11)): x = s_(f, i); put(x - 5 * IN, x + 5 * IN, Z6[0], ZE + 4 * IN, b3(4941), INT, 'casing', cas('4941', ', 5" each side'))
for f, i, c7, c8, no in ((143, 11, '702', '802', 4947), (63, 3, '707', '806', 4781)):
    x = s_(f, i); put(x - 4 * IN, x + 4 * IN, Z6[0], COL[c7][2], b3(4942), INT, 'casing', cas('4942', ', 4" each side')); put(x - 4 * IN, x + 4 * IN, COL[c7][3], COL[c8][2], b3(no), INT, 'casing', cas(f'{no} (the box beam)', ', 4" each side'))
# between 703 and 706
put(s_(107, 3), s_(106, 6), COL['604'][3], s_(116, 10.5), b3(4944), LOW, 'casing', 'SCA-13 "(+12\'-2")", ' + cas('4944')); put(s_(107, 3), s_(106, 6), s_(116, 10.5), COL['704'][2], b3(4944), LOWU, 'casing', 'SCA-13 "(+12\'-6")", 8-AB3-2.1 A-A: casing of 4944 south of 4966')
put(s_(117, 5), s_(116, 8), Z6[0], COL['703'][2], b3(4943), LOW, 'casing', 'SCA-13 "(+12\'-2")", ' + cas('4943'))
put(s_(116, 8), s_(107, 3), s_(116, 10.5), s_(116, 2.5), 322.0, LOWU, 'strip', 'SCA-13 "(+12\'-6")", 8-AB3-3 B-B: the narrow slab over 4966, "116\'-2 1/2"", 8" wide', 'slab')
put(s_(100, 8), E1, Z6[0], COL['705'][3] + IN / 2, b3(4945), INT, 'casing', cas('4945', '; drawn to 705\'s middle and narrower from there ("100\'-1""): carried on over the beam to its end at 705\'s south face, ASSUMED')); put(s_(90, 0), s_(89, 2), Z6[0], COL['706'][2], b3(4946), INT, 'casing', cas('4946'))
put(s_(117, 5), s_(116, 9), COL['703'][3], COL['803'][2], b3(4948), INT, 'casing', cas('4948')); put(s_(107, 3), s_(106, 6), COL['704'][2] - IN / 2, ZE + 4 * IN, b3(4949), INT, 'casing', cas('4949'))
put(s_(100, 1), s_(98, 10.5), COL['705'][3], s_(101, 5), b3(4950), INT, 'casing', cas('4950', ', "100\'-1"" - "98\'-10 1/2""')); put(s_(99, 9), s_(98, 10.5), s_(101, 5), COL['804'][2], b3(4950), INT, 'casing', cas('4950', ', "99\'-9"" - "98\'-10 1/2"" south of "101\'-5""'))
put(s_(90, 0), s_(89, 2), COL['706'][3], COL['805'][2], b3(4951), INT, 'casing', cas('4951')); put(E1, s_(90, 0), s_(108, 4.5), s_(107, 8.5), b3(4968), INT, 'casing', cas('4968 (5[6.7)', ', "108\'-4 1/2""'))
put(COL['803'][0], s_(107, 3), s_(97, 1), ZE + 4 * IN, b3(4971), INT, 'casing', cas('4971 (the tube)', ', "97\'-1""'))
# the strips and the slab at (+14'-6") between 504 / 604 and 505 / 605, 904 / 1004 and 905 / 1005
S6 = '8" wide'; W8 = 8 * IN
xa, xb, za, zb = s_(102, 1), s_(100, 7), s_(129, 2), s_(127, 7.5)      # (the slab's opening by 605)
sl = 'SCA-13 "6" sl. El (+14\'-6")", 8-AB3-2.2 G-G: the slab from "132\'-6"" over the 600 line, its opening "102\'-1"", "129\'-2"" - "127\'-7 1/2""'
for x0, x1, z0, z1 in ((E0, E1, s_(132, 6), za), (E0, xa, za, zb), (xb, E1, za, zb), (E0, E1, zb, Z6[1])): put(x0, x1, z0, z1, 324.0, UP, 'slab', sl, 'slab')
zn = s_(143, 10); put(E0, E1, zn - 4.25 * IN, zn + 4.25 * IN, 324.0 - IN / 8, UP, 'strip', nar('4217', S6), 'slab')
for x0, x1, no in ((E0, E0 + W8, 4936), (E1 - W8, E1, 4218)): put(x0, x1, zn + 4.25 * IN, s_(132, 6), 324.0, UP, 'strip', nar(no, S6), 'slab')
z = s_(138, 1.5); put(E0 + W8, E1 - W8, z - 4 * IN, z + 4 * IN, 324.0, UP, 'strip', nar('the 8B13 at "138\'-1 1/2""', S6), 'slab')
zs = s_(63, 4); put(E0, E1, zs - 4.25 * IN, zs + 4.25 * IN, 324.0 - IN / 8, UP, 'strip', nar('4217', S6), 'slab')
for x0, x1, no in ((E0, E0 + W8, 4113), (E1 - W8, E1, 4954)): put(x0, x1, Z9[1], zs - 4.25 * IN, 324.0, UP, 'strip', nar(no, S6), 'slab')
z = s_(73, .5); put(E0 + W8, E1 - W8, z - 4 * IN, z + 4 * IN, 324.0, UP, 'strip', nar('2948', S6), 'slab')
xw = s_(170, 1.5)
for s in (-1, 1):                                          # the west and east boxes, 501 - 601 ...
    x0, x1 = sorted((s * abs(xw), s * (abs(xw) + 8.5 * IN)))
    put(x0, x1, s_(142, 1), Z6[0], 324.0, UP, 'strip', nar(4938, '8 1/2" wide from "170\'-1 1/2""'), 'slab'); put(x0, x1, Z9[1], s_(65, 1), 324.0, UP, 'strip', nar(4227, '8 1/2" wide from "170\'-1 1/2""'), 'slab')
# the (+18'-6") lines: 6 1/2" on the shaft's side, from 2" under the steel to the backings' joint, El 328'-10" (v2.9.5: one top; Floor 2's own from there)
b18 = 328.5 - SH['16B31']['d'] * IN; t18 = 'SCA-13 "6 1/2"", 8-AB3-17.2 B-B: the (+18\'-6") line\'s concrete on the shaft\'s side, 2" under the steel, up to the joint at El 328\'-10" as the marble backings\' (ASSUMED; it goes on up to Floor 2\'s beam, not built)'
xc = 6.0                                                   # (the conduits' casing at 505 and 1004: 10" past the column)
for z0, z1, w, e in ((s_(141, 10), s_(141, 3.5), E0 + 2 * IN, xc), (s_(65, 10.5), s_(65, 4), -xc, E1 - 2 * IN)): put(xw, w, z0, z1, b18 - 2 * IN, 328 + 10 * IN, 'casing', t18); put(e, -xw, z0, z1, b18 - 2 * IN, 328 + 10 * IN, 'casing', t18)
# ... and on past 505 and 1004 as past 504 and 1005 (SCA-13 dots it to the column's far side; v2.10.7, the user: the beam's end was bare there)
for z0, z1, c, e in ((s_(141, 10), s_(141, 3.5), '505', E1 - 2 * IN), (s_(65, 10.5), s_(65, 4), '1004', E0 + 2 * IN)): put(e, COL[c][1] if e > 0 else COL[c][0], z0, z1, b18 - 2 * IN, 328 + 10 * IN, 'casing', t18)

# v2.9.5, as on Floor 1: a casing beside a column is cast against its steel: 4" or less between them, and the recess behind it between the flanges' tips (no slot; it could not be formed)
def runs_(c, ax, sg):
    """the column's steel as a casing on its side (ax, sg) meets it: (from, to along the side, the first plate's face), a sliver under 2 1/2" between two flanges left out"""
    r = COL[c]; a0, a1 = (r[2], r[3]) if ax == 0 else (r[0], r[1]); T = sorted({q for p in PLS[c] for q in ((p[2], p[3]) if ax == 0 else (p[0], p[1]))}); out_ = []
    for u, v in zip(T, T[1:]):
        if v - u < 1e-3: continue
        m = (u + v) / 2; f = [(p[0], p[1]) if ax == 0 else (p[2], p[3]) for p in PLS[c] if ((p[2] < m < p[3]) if ax == 0 else (p[0] < m < p[1]))]
        if f: out_.append([u, v, (max(q[1] for q in f) if sg > 0 else min(q[0] for q in f))])
    m_ = []
    for q in out_:
        if m_ and abs(m_[-1][2] - q[2]) < 1e-3: m_[-1][1] = q[1]
        else: m_.append(q)
    face = r[1] if ax == 0 and sg > 0 else r[0] if ax == 0 else r[3] if sg > 0 else r[2]
    return face, [q for q in m_ if abs(q[2] - face) < 1e-3 or q[1] - q[0] >= 2.5 * IN]
nfill = 0
for c in COL:
    for ax in (0, 1):
        for sg in (-1, 1):
            face, R_ = runs_(c, ax, sg)
            for b in [b for b in boxes if b['tag'] != 'fill']:
                lo, hi, a0, a1 = (b['x0'], b['x1'], b['z0'], b['z1']) if ax == 0 else (b['z0'], b['z1'], b['x0'], b['x1']); near = lo if sg > 0 else hi; g = (near - face) * sg
                if not -1e-3 <= g <= 4 * IN + 1e-3: continue
                for u, v, f in R_:
                    c0, c1 = (COL[c][2], COL[c][3]) if ax == 0 else (COL[c][0], COL[c][1]); u, v = max(u - (IN / 4 if abs(u - c0) < 1e-3 else 0), a0), min(v + (IN / 4 if abs(v - c1) < 1e-3 else 0), a1)      # (1/4" past the column's corners: a seat as wide as the column ends inside it)
                    top_ = b['top'] - (IN / 8 if b['src'] == t18 else 0)      # (the top angles' legs come up to the lines' own top)
                    if v - u < .02 or abs(near - f) < 1e-3: continue
                    w0, w1 = sorted((f, near)); P = [(w0, w1, u, v, b['bot'], top_) if ax == 0 else (u, v, w0, w1, b['bot'], top_)]
                    for h in [(q['x0'], q['x1'], q['z0'], q['z1'], q['bot'], q['top']) for q in boxes] + [(*q, 0, 999) for q in PLS[c]]: P = [q for a in P for q in less(a, h)]
                    for a in P: boxes.append(dict(x0=round(a[0], 4), x1=round(a[1], 4), z0=round(a[2], 4), z1=round(a[3], 4), bot=round(a[4], 4), top=round(a[5], 4), tag='fill', mat=b['mat'], src=b['src'] + '; cast against the column\'s steel (ASSUMED)', of=b['tag'])); nfill += 1
for b in boxes:
    if b['tag'] == 'fill': b['tag'] = b.pop('of')
print('cast against the columns:', nfill)

out = dict(level='F1I', source='SCA-13 rev 3 (Concrete plan, intermediate level, El 324\'-2")', slabs=[], casings=[], boxes=boxes, polys=[], prisms=[], guards=[], walls=[], stairs=[], steps=[], ramps=[], bays=[], openings=[], zones=[])
import casing_ends; casing_ends.apply('f1i', out, ms)
json.dump(out, open(os.path.join(ROOT, 'data', 'tower_a', 'f1i_concrete.json'), 'w', newline='\n'), indent=0)
print(len(boxes), 'pieces:', dict(Counter(b['tag'] for b in boxes)))
