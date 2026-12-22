"""Tower A, the intermediate level over Floor 1's core (SA-9 rev 6, "Framing Plan Intermediate Level"), v2.9.1: steel in place, as f1_framing.py.
Note 1: "All framing at +14'-0" from reference floor line, floor 1, except as noted" (El 324'-0"); the inner lines at (+18'-6").

A channel's string is taken to its back, the side its sign's web is drawn on (20-AB-4's plan and section show the same; the core's edge lines, "172'-6 1/2"" / "34'-7 1/2"", are one string for four sizes of channel: the back is
what they share; 521 / 522 draw the back flush with the beams' ends).
The hangers: L 3 1/2 x 3 1/2 x 3/8 from the south ends (518 / 520) up to Floor 2's 18WF60 line (SA-10 draws them under it; El 332 - 6 1/2" - 18 1/4"),
L 4 x 4 x 5/16 from the (+18'-6") beams' ends down to the edge channels (521).  Detail 788's frames at 501, 508, 1001, 1008: 9[13.4 at (+9'-4").

usage: python tools/plans/f1i_framing.py      writes data/tower_a/f1i_framing.json"""
from f1_common import *
U = json.load(open(os.path.join(ROOT, 'data', 'upper.json')))['core']['A']      # the core columns above the El 313 splice
for cid, c in CORE_P.items(): c['pieces'] = c['pieces'] + U[cid]
TYP, INNER = REF + 14.0, REF + 18.5
pl = Plan(TYP); m = pl.m
cz = lambda c: CB[c]['z']
def back(shape, at, bk): return round(at - bk * SH[shape][1] / 2 * IN, 4)      # the string on the channel's back: its centre line
half = lambda s: SH[s][1] / 2 * IN

XCW, XCE = E(172, 6.5), E(34, 7.5)                                 # the core's west and east edge lines
ZN, ZS, Z6, Z9 = S(141, 8.25), S(65, 5.75), S(127, 2.5), S(79, 11)
EDGE = '"172\'-6 1/2""', '"34\'-7 1/2""'
b6 = lambda c: ('b', c, 6 * IN)                                    # 396A: the two beams end 5" inside a 22" column's edges
cb = lambda c: ('b', c)
XE_ = lambda v: X(v, 'its end on the edge channels\' line')
# --- the inner lines at (+18'-6") -----------------------------------------------------------------------------------------------------------
for row, z, txt, nos in (('50', ZN, '141\'-8 1/4"', (4956, 4957, 4214, 4215, 4957, 4216)), ('100', ZS, '65\'-5 3/4"', (4956, 4114, 4131, 4215, 4957, 4216))):
    c = lambda k: row + str(k)
    for no, a, b in zip(nos, (XE_(XCW), b6(c(2)), b6(c(3)), ('xo', c(5)), b6(c(6)), b6(c(7))), (b6(c(2)), b6(c(3)), ('xo', c(4)), b6(c(6)), b6(c(7)), XE_(XCE))):
        m(no, a, b, z, f'"{txt}" "(+18\'-6")", beside the columns\' ends', top=INNER, tag='J' + row, axis=0)
# --- the 600 line and the 900 line ----------------------------------------------------------------------------------------------------------
for tag, z, txt, nos, r in (('J6', Z6, '127\'-2 1/2"', (4958, 4959, 4960, 4961, 4962, 4963, 4964), '60'), ('J9', Z9, '79\'-11"', (4972, 4973, 4219, 4974, 4221, 4973, 4228), '90')):
    e = [XE_(XCW)] + [cb(r + str(k)) for k in range(2, 8)] + [XE_(XCE)]
    for i, no in enumerate(nos): m(no, e[i], e[i + 1], z, f'"{txt}"', tag=tag, axis=0)
J6, J9 = G('J6'), G('J9')
# --- 500 - 600 ------------------------------------------------------------------------------------------------------------------------------
hz = lambda z, s: z - s * half('16B31')                            # a hung end: on the hanger piece's back, flush with the (+18'-6") beam's flange edge (483, 494A)
hung = lambda z, s, det: X(round(hz(z, s) - s * .02 * IN, 4), f'on the hanger piece\'s back ({det})')
for f, i in ((159, 9), (138, 9), (117, 9), (89, 5), (68, 5), (47, 5)): m(4744, hung(ZN, -1, '483'), J6, E(f, i), f'"{f}\'-{i}""')
for c5, c6, f, i in (('502', '602', 149, 3), ('503', '603', 128, 3), ('506', '606', 78, 11), ('507', '607', 57, 11)): m(4935, C(c5), C(c6), E(f, i), f'"{f}\'-{i}""')
past = lambda c, s: X(round(cz(c) + s * (CB[c]['sz'] / 2 - IN), 4), f'beside {c}, 1" short of its far end (328A)')
into = lambda c, s: X(round(cz(c) - s * (CB[c]['sz'] / 2 - 18.5 * IN), 4), f'beside {c}, 1\'-6 1/2" past its near end (225A)')
atc = lambda c, s: X(round(cz(c) + s * (CB[c]['sz'] / 2 + .5 * IN), 4), f'at {c}\'s corner, 1/2" off (397A)')
for x, t, c5, c6 in ((E(170, 5.75), '"170\'-5 3/4""', '501', '601'), (E(36, 8.25), '"36\'-8 1/4""', '508', '608')): m(4938, atc(c5, 1), past(c6, 1), x, f'{t}, {c5}\'s corner to beside {c6}', axis=1)
for no, x, t, c5, c6 in ((4936, E(106, 11), '"106\'-11""', '504', '604'), (4218, E(100, 3), '"100\'-3""', '505', '605')): m(no, into(c5, -1), past(c6, 1), x, f'{t}, beside {c5} and {c6}', axis=1)
# channels on the edge lines: 4937 from the (+18'-6") beam's hanger (521) to the 600 line, 4223 on the south
for x, t, bk in ((XCW, EDGE[0], -1), (XCE, EDGE[1], 1)):
    m(4937, X(round(ZN + SH['16B31'][3] / 2 * IN, 4), 'on the L 4 x 4 hanger (521)'), J6, back('6CH12', x, bk), t, back=bk)
    m(4223, J9, X(round(ZS - SH['16B31'][3] / 2 * IN, 4), 'on the L 4 x 4 hanger (521)'), back('7CH17.6', x, bk), t, back=bk)
# between 504 and 505, 1004 and 1005
t17 = '8B13, no number, "Std. conn. 17.4K ea. end"'
m(4217, C('504'), C('505'), S(143, 10), '"143\'-10""'); m(4217, C('1004'), C('1005'), S(63, 4), '"63\'-4""')
m(None, G(4936), G(4218), S(138, 1.5), f'"138\'-1 1/2"", {t17}', shape='8B13', plan=('17.4K', '17.4K'), axis=0); m(None, G(4936), G(4218), S(132, 2), f'"132\'-2"", {t17}, "Add beam"', shape='8B13', plan=('17.4K', '17.4K'), axis=0)
t6 = '6[12, no number, "(+9\'-4")" (clear on SCA-13; 788\'s level), detail 363 (6-AB1-170)'
m(None, C('504'), C('505'), back('6CH12', S(146, 2.5), -1), f'"146\'-2 1/2"", {t6}', shape='6CH12', back=-1, top=REF + 9 + 4 * IN, plan=('363B', '363B'))
m(None, C('1004'), C('1005'), back('6CH12', S(60, 11.5), 1), f'"60\'-11 1/2"", {t6}', shape='6CH12', back=1, top=REF + 9 + 4 * IN, plan=('363B', '363B'))
# --- 600 - 800: the edge strips at the 700 columns (268A) and the hung south edge at "96'-4 1/2"" ------------------------------------------------
ZE = S(96, 4.5); tE = '"96\'-4 1/2""'
s268 = 'a piece of 16B26 off the column to the edge line (268A, 6-AB1-73; SA-9 also writes "Detail 791, 6-AB1-302" here)'
m(None, XE_(XCW), C('701'), cz('701'), f'701\'s line, {s268}', shape='16B26', plan=('268A', '268A'), tag='STW', axis=0); m(None, C('708'), XE_(XCE), cz('708'), f'708\'s line, {s268}', shape='16B26', plan=('268A', '268A'), tag='STE', axis=0)
XT = 4.75 * IN                                                     # 518: the tube ends 4 3/4" from the hung beam's line, a piece of 8I18.4 on it reaching the hanger
D9 = ((162, 3), (151, 10), (136, 0), (125, 0), (81, 7), (71, 2), (55, 4), (44, 11))
s518 = lambda f, i, s: X(round(E(f, i) + s * XT, 4), f'4 3/4" from the hanger at "{f}\'-{i}"" (518)')
s520 = lambda s: X(round(E(107, 1) + s * 5.5 * IN, 4), 'at 4949\'s hanger (520)')
for no, a, b in ((4969, XE_(XCW), s518(162, 3, -1)), (4965, s518(151, 10, 1), s518(136, 0, -1)), (4971, s518(125, 0, 1), s520(-1)), (4278, s520(1), s518(81, 7, -1)), (4965, s518(71, 2, 1), s518(55, 4, -1)), (4699, s518(44, 11, 1), XE_(XCE))):
    m(no, a, b, ZE, f'{tE}, the hung south edge', tag='ED', axis=0)
for x, t, bk, st in ((XCW, EDGE[0], -1, 'STW'), (XCE, EDGE[1], 1, 'STE')):
    m(4939, J6, G(st), back('15CH33.9', x, bk), t, back=bk); m(4953, G(st), SD('ED'), back('6CH15.1', x, bk), t, back=bk)
for x4, t4, x5, t5, bk, st in ((E(170, 5.25), '"170\'-5 1/4""', E(170, 5.5), '"170\'-5 1/2""', -1, 'STW'), (E(36, 8.75), '"36\'-8 3/4""', E(36, 8.5), '"36\'-8 1/2""', 1, 'STE')):
    m(4940, J6, G(st), x4, t4); m(4952, G(st), SD('ED'), back('5CH6.7', x5, bk), t5, back=bk)
for f, i in D9: m(4941, J6, X(ZE, 'on the hanger L 3 1/2 x 3 1/2 x 3/8 (518)'), E(f, i), f'"{f}\'-{i}""', cutback=4.5 * IN)
m(4942, J6, C('702'), E(143, 11), '702\'s line ("143\'-11"")'); m(4942, J6, C('707'), E(63, 3), '707\'s line ("63\'-3"")')
LOW = REF + 12.0; tL = '"(+12\'-0")"'
m(4943, X(round(Z6 - half('16B31'), 4), 'under 4960, between two pieces of 18[42.7 (497)'), C('703'), E(117, .5), f'"117\'-0 1/2"" {tL}', top=LOW)
m(4944, X(round(cz('604') + CB['604']['sz'] / 2 + .5 * IN, 4), 'on a piece of 12[50 off 604 (283X)'), X(round(cz('704') - 17 / 2 * IN - .5 * IN, 4), 'on a piece of 12[25 off 704 (214B)'), E(106, 10.5), f'"106\'-10 1/2"" {tL}', top=LOW, axis=1)
m(4945, J6, ('xo', '705'), E(100, 3), '"100\'-3"", beside 705 (370D)'); m(4946, J6, C('706'), E(89, 7), '"89\'-7""')
m(4966, G(4943), G(4944), S(116, 6.5), f'"116\'-6 1/2"" {tL}', top=LOW)
# the 6 x 4 tubes on "116'-11"" and "106'-8 1/2""
T11, T0 = REF + 13 + 11 * IN, REF + 13.0
Zt, Z7 = S(116, 11), S(106, 8.5); t1, t7 = '"116\'-11""', '"106\'-8 1/2""'; h11, h0 = '"(+13\'-11")"', '"(+13\'-0")"'
g1 = lambda f, i: G(4941, E(f, i)); w2, e2 = G(4942, E(143, 11)), G(4942, E(63, 3))
def s499(x, s, shp): return X(round(x + s * (half(shp) + 7 / 16 * IN), 4), 'on the L 8 x 4 x 7/16 under the beam\'s flange (499)')
for no, a, b in ((68, G(4940, E(170, 5.25)), g1(162, 3)), (66, g1(151, 10), w2), (66, w2, g1(136, 0)), (4276, g1(125, 0), X(round(E(117, .5) - (.2 / 2 + 3 / 8) * IN, 4), 'on the piece of 12B14 standing on 4943 (498)')), (66, G(4946), g1(81, 7)), (66, g1(71, 2), e2)):
    m(no, a, b, Zt, f'{t1} {h11}', top=T11, axis=0)
m(4279, s499(E(63, 3), 1, '12B16.5'), s499(E(55, 4), -1, '12WF31'), Zt, f'{t1} {h0}', top=T0, axis=0); m(4279, s499(E(44, 11), 1, '12WF31'), s499(E(36, 8.75), -1, '12WF31'), Zt, f'{t1} {h0}', top=T0, axis=0)
fc = lambda c, s: X(round(CB[c]['x'] + s * (CB[c]['sx'] / 2 + 3 / 4 * IN), 4), f'on the PL 6 x 3/8 on {c}\'s side (387A)')
m(4405, fc('701', 1), g1(162, 3), Z7, f'{t7} {h11}', top=T11, axis=0); m(4274, g1(151, 10), G(4947), Z7, f'{t7} {h11}', top=T11, axis=0); m(4275, G(4947), g1(136, 0), Z7, f'{t7} {h11}', top=T11, axis=0)
m(4277, g1(125, 0), G(4948), Z7, f'{t7} {h11}', top=T11, axis=0); m(66, G(4951), g1(81, 7), Z7, f'{t7} {h11}', top=T11, axis=0); m(4674, g1(71, 2), G(4781), Z7, f'{t7} {h11}', top=T11, axis=0)
m(4689, G(4781), s499(E(55, 4), -1, '12WF31'), Z7, f'{t7} {h0}', top=T0, axis=0); m(4280, s499(E(44, 11), 1, '12WF31'), fc('708', -1), Z7, f'{t7} {h0}', top=T0, axis=0)
# the 700 row and 700 - 800
m(4967, C('703'), C('704'), S(107, 3), '704 / 705\'s row, "107\'-3""'); m(4968, C('705'), C('706'), back('5CH6.7', S(108, 1.5), -1), '"108\'-1 1/2"" (5[6.7)', back=-1)
m(4947, C('702'), C('802'), E(143, 11), '702 / 802\'s centre line ("143\'-11"")'); m(4781, C('707'), C('806'), E(63, 3), '707 / 806\'s centre line ("63\'-3"")'); m(4948, C('703'), C('803'), E(117, 1), '"117\'-1""')
m(4949, X(round(cz('704') - 17 / 2 * IN, 4), 'beside 704, to its flange\'s far tip (332A)'), X(ZE, 'on the hanger L 3 1/2 x 3 1/2 x 3/8 (520)'), back('12CH20.7', E(107, 1), -1), '"107\'-1"" (12[20.7), its back to 704', back=-1, axis=1)
m(4950, C('705'), C('804'), E(99, 5.5), '"99\'-5 1/2"" (drawn east of 705\'s line; SCA-13 repeats the string, its slab edge at 98\'-10 1/2")'); m(4951, C('706'), C('805'), E(89, 7), '"89\'-7""'); m(1936, G(4950), G(4951), S(101, 7), '"101\'-7""')
# --- 900 - 1000 -----------------------------------------------------------------------------------------------------------------------------
for f, i in ((159, 9), (138, 9), (68, 5), (47, 5)): m(4764, J9, hung(ZS, 1, '483'), E(f, i), f'"{f}\'-{i}""')
m(4934, J9, hung(ZS, 1, '483'), E(117, 9), '"117\'-9""')
for no, c9, c10, f, i in ((4111, '902', '1002', 149, 3), (4112, '903', '1003', 128, 3), (4111, '906', '1006', 78, 11), (4111, '907', '1007', 57, 11)): m(no, C(c9), C(c10), E(f, i), f'"{f}\'-{i}""')
for x, t, c9, c10 in ((E(170, 5.75), '"170\'-5 3/4""', '901', '1001'), (E(36, 8.25), '"36\'-8 1/4""', '908', '1008')): m(4227, past(c9, -1), atc(c10, -1), x, f'{t}, beside {c9} to {c10}\'s corner', axis=1)
for no, x, t, c9, c10 in ((4113, E(106, 11), '"106\'-11""', '904', '1004'), (4954, E(100, 3), '"100\'-3""', '905', '1005')): m(no, past(c9, -1), into(c10, 1), x, f'{t}, beside {c9} and {c10}', axis=1)
m(4955, J9, hung(ZS, 1, '494A'), E(89, 6), '"89\'-6""')
m(2948, G(4113), G(4954), S(73, .5), '"73\'-0 1/2""'); m(4975, SD(4954), G(4955), S(71, 1.5), '"71\'-1 1/2""', off=1.1 * IN)
# --- detail 788's frames at the core's four corners, 9[13.4, their tops at 9'-4" over the floor ------------------------------------------------------
F9 = REF + 9 + 4 * IN; s788 = 'detail 788 (6-AB1-301), 9[13.4 at 9\'-4" above Floor 1'; pF = ('788', '788')
FR = []
for c, sx, sz_ in (('501', -1, -1), ('508', 1, -1), ('1001', -1, 1), ('1008', 1, 1)):
    xo = E(172, .5) if sx < 0 else E(35, 1.5); zo = S(146, 4.5) if sz_ < 0 else S(60, 9.5); tz = '"146\'-4 1/2""' if sz_ < 0 else '"60\'-9 1/2""'; tx = '"172\'-0 1/2""' if sx < 0 else '"35\'-1 1/2""'
    zi = cz(c) - sz_ * CB[c]['sz'] / 2                                    # the column's inner end
    m(None, C(c), X(xo, 'the frame\'s outer corner'), back('9CH13.4', zo, sz_), f'{tz} at {c}: {s788}', shape='9CH13.4', back=sz_, top=F9, plan=pF, tag='N' + c, axis=0)
    m(None, G('N' + c), X(round(zi - sz_ * 2 * IN, 4), '2" past the column\'s inner end'), back('9CH13.4', xo, sx), f'{tx} at {c}: {s788}', shape='9CH13.4', back=sx, top=F9, plan=pF, tag='F' + c, axis=1)
    m(None, C(c), G('F' + c), back('9CH13.4', round(zi + sz_ * IN, 4), -sz_), f'1" inside {c}\'s inner end: {s788}', shape='9CH13.4', back=-sz_, top=F9, plan=pF, tag='S' + c, axis=0)
    FR.append((c, sx, sz_, xo, zi))

HANG = [(E(f, i) + s * SH['12WF31'][3] / 2 * IN, ZE, s) for (f, i), s in zip(D9, (-1, 1, -1, 1, -1, 1, -1, 1))] + [(E(107, 1) + SH['12CH20.7'][3] * IN, ZE, 1)]      # each hanger's corner, its web's side
def hangers(out, part, parts, notes):
    g0 = 'hanger'
    def ang(x, z, ex, ez, leg, t, e0, e1, g, src):
        """a vertical angle, its corner at (x, z), its legs reaching ex along x and ez along z"""
        part((x, e0, z), (x + ex * leg, e1, z + ez * t), g, src); part((x, e0, z + ez * t), (x + ex * t, e1, z + ez * leg), g, src)
    # the ends the hangers and the pieces pass: the (+18'-6") beams' bottom flanges and the edge channels' top flanges cut round the L 4 x 4 (521), 4949's flanges
    # 4 1/2" back at its hanger (520), 4939's foot clear of the 16B26 piece's fillet (268A)
    for o in out:
        for e in ('a', 'b'):
            q = o['ends'][e]
            if o['no'] in (4956, 4216) and q['to'] == 'free': q.update(bf=4.5 * IN, cope_bot=.5 * IN)
            if o['no'] in (4937, 4223) and q['to'] == 'free': q.update(tf=4.5 * IN, cope_top=.5 * IN)
            if o['no'] == 4949 and abs(o[e][1] - ZE) < .01: q.update(tf=4.5 * IN, bf=4.5 * IN, cope_top=0.0, cope_bot=0.0)
            if o['no'] == 4943 and q['to'] == 'free': q.update(tf=6.2 * IN, cope_top=1.0 * IN)
            if o['no'] == 4277 and q.get('id') == 4948: o[e][0] = round(o[e][0] - .375 * IN, 4)          # (386A: a plate on the tube's end)
            if o['no'] == 4939 and q['to'] == 'beam' and q['id'] is None: q.update(bf=.55 * IN, cope_bot=.55 * IN)
    F2 = {**{k: 329.855 - 1.25 * IN for k in ((162, 3), (136, 0), (71, 2), (44, 11))}, **{k: 329.8758 - 1.25 * IN for k in ((151, 10), (125, 0), (81, 7), (55, 4))}, (107, 1): 329.907 - 1.25 * IN}; n = 0      # under Floor 2's joints' lower plates (800B, 802B, 805B: v2.10.2)
    tw = SH['12WF31'][3] / 2 * IN
    src = 'SA-9 "L 3 1/2 x 3 1/2 x 3/8 hangers typ." (518, 6-AB2-165): from the hung beam\'s end up to the bracket under Floor 2\'s joint (6-AB1-306.1, -308.1, -311.1: details 800B, 802B, 805B)'
    ends = {(162, 3): -1, (151, 10): 1, (136, 0): -1, (125, 0): 1, (81, 7): -1, (71, 2): 1, (55, 4): -1, (44, 11): 1}      # the side its tube comes from
    for (f, i), s in ends.items():                          # one leg on the beam's web, the other along the tube, its corner on the web's face
        x = E(f, i) + s * tw; b = TYP - SH['12WF31'][0] * IN
        ang(x, ZE, s, -1, 3.5 * IN, .375 * IN, b + .5 * IN, F2[f, i], f'{g0}@{f}.{i}', src); n += 1
    x = E(107, 1) + SH['12CH20.7'][3] * IN; ang(x, ZE, 1, -1, 3.5 * IN, .375 * IN, TYP - 12 * IN + .55 * IN, F2[107, 1], f'{g0}@107.1', src.replace('518, 6-AB2-165', '520, 6-AB2-167').replace('beam\'s', 'channel\'s')); n += 1
    # 521: from the (+18'-6") beams' webs down to the edge channels' ends; on the 900 line the channel meets the beam at its own level
    s521 = '521 (6-AB2-168): L 4 x 4 x 5/16, 2-3/4" bolts at 3" in the beam\'s web, the channel\'s end welded to it'
    for z, s, no, low in ((ZN, 1, '6CH12', TYP - 6 * IN), (ZS, -1, '7CH17.6', TYP - 7 * IN)):
        for xe, sx in ((XCW, 1), (XCE, -1)):
            ang(xe + sx * SH[no][3] * IN, z + s * SH['16B31'][3] / 2 * IN, sx, s, 4 * IN, .3125 * IN, low + SH[no][2] * IN, INNER - 7 * IN, f'{g0}@{z:.0f}.{xe:.0f}', s521); n += 1
    # 788's diagonals: 2 L 3 x 2 x 1/4 each side of 5/16" gussets, from the channel down to the column at 2'-3" under the channels' tops
    for c, sx, sz_, xo, zi in FR:
        xf = CB[c]['x'] + sx * CB[c]['sx'] / 2; xi = xo - sx * SH['9CH13.4'][3] * IN; zf = cz(c) + sz_ * CB[c]['sz'] / 2; lo = F9 - 27 * IN
        for z, w in ((zf - sz_ * 5 * IN, 'outer'), (zi + sz_ * (1 + 8.6) * IN, 'inner')):
            g = f'diag788@{c}{w}'; src = f'detail 788 (6-AB1-301) at {c}: '
            t = 5 / 32 * IN
            part((xf, lo, z - t), (xf + sx * 4.5 * IN, lo + 6 * IN, z + t), g, src + 'PL 4 1/2 x 5/16 x 0\'-6" on the column, C.P.')
            part((xi - sx * 5 * IN, F9 - 9 * IN + .413 * IN, z - t), (xi, F9 - .413 * IN, z + t), g, src + 'PL 5 x 5/16 in the channel')
            # the pair rises from 1/2" off the column to 1/4" off the channel's web, its ends cut plumb: `v` = how far under the upper edge
            x0_, x1_, e0_, e1_ = xf + sx * .5 * IN, xi - sx * .25 * IN, lo + 5.2 * IN, F9 - .6 * IN; c_ = abs(x1_ - x0_) / ((x1_ - x0_) ** 2 + (e1_ - e0_) ** 2) ** .5
            def quad(a, b): return [[round(x0_, 5), round(e0_ - a / c_, 5)], [round(x1_, 5), round(e1_ - a / c_, 5)], [round(x1_, 5), round(e1_ - b / c_, 5)], [round(x0_, 5), round(e0_ - b / c_, 5)]]
            for q in (-1, 1):
                for (a, b), z0, z1 in (((0, 3 * IN), t, t + .25 * IN), ((0, .25 * IN), t + .25 * IN, t + 2 * IN)):
                    P_ = quad(a, b); e = [v[1] for v in P_]; X_ = [v[0] for v in P_]; zz = sorted((z + q * z0, z + q * z1))
                    parts.append(dict(lo=[round(min(X_), 5), round(min(e), 5), round(zz[0], 5)], hi=[round(max(X_), 5), round(max(e), 5), round(zz[1], 5)], g=g, src=src + '2 L 3 x 2 x 1/4, 2-3/4" bolts each end', tag='diag788', poly=P_, up=2))
    notes.append(f'{n} hanger angles; 8 pairs of 788\'s diagonals')

if __name__ == '__main__':
    finish(pl, 'F1I', 'The intermediate level (El 324), SA-9 rev 6', 'SA-9 rev 6', 'tools/plans/f1i_framing.py (SA-9 rev 6; Book 5 5-AB1; Book 6)', hook=hangers, hang=HANG)
