"""Floor 8 (SA-16 rev 5), v2.12.1: the plan, member by member (docs/readings/f7_8_framing.md).  Its strings are over Floor 7's line (El 390'-0"): note 1, "Core beams at + 12'-0" above reference floor line, floor 7,
except as noted"; the two arms and what frames them (+13'-8"); the tubes on 116'-11" and the 700 line (+11'-11"); the 6B12s (+12'-10").  Its posts stand on Floor 7's beams, its hangers hang from Floor 9's (SA-17 rev 4)."""
import math
from f7_8_common import *
TYP, ARM, TUBE, B12 = F7 + 12, F7 + 13 + 8 / 12, F7 + 11 + 11 / 12, F7 + 12 + 10 / 12
pl = Plan(TYP); m = pl.m; ft = lambda i: f'{int(i // 12)}\'-{i % 12:g}"'
b254 = lambda c_: ('b', c_, 6 * IN, 3 * IN); at_ = lambda no, f, i=0: G(no, E(f, i)); az_ = lambda no, f, i=0: G(no, S(f, i))
ZN, ZS, Z5, Z10, Z6, Z7, Z8, Z9, ZST = S(156, 4), S(50, 10), S(141, 8.25), S(65, 5.75), S(127, 2.5), S(106, 8.5), S(96, 2.5), S(80), S(88, 9)
XW, XE_ = E(170, 7.5), E(36, 6.5); Zt = S(116, 11)

# --- the outer line, hung from Floor 9 ---------------------------------------------------------------------------------------------------------------------------------------------------------------
sp = lambda f, i, s: cut(E(f, i) + s * q8, f'the splice 1\'-0" past the column\'s line, "{f}\'-{i:g}"" (418A)'); hend = lambda f, i, s: cut(E(f, i) + s * 4.75 * IN, f'4 3/4" past the hanger at "{f}\'-{i}"" (508)')
pip = lambda f, i, s: cut(E(f, i) + s * 2.5 * IN, f'on the hanger at "{f}\'-{i}"" (509A: a PL 3/8 on the pipe, 5 - 3/4")'); und = lambda f, i, s, no: cut(E(f, i) + s * 3.25 * IN, f'under {no} at "{f}\'-{i}"" (497)')
P5 = dict(tf=3.5 * IN, bf=3.5 * IN, cope_top=.75 * IN, cope_bot=.75 * IN); U4 = dict(tf=7 * IN, cope_top=.6 * IN)
t = '"156\'-4"", the outer line'
m(4435, hend(173, 7, -1), sp(150, 3, -1), ZN, t, tag='ON1', axis=0); m(4410, sp(150, 3, 1), sp(127, 3, -1), ZN, t, tag='ON2', axis=0); m(4419, sp(127, 3, 1), pip(106, 11, -1), ZN, t, tag='ON3', axis=0, set=[(E(106, 11), P5)])
m(4637, pip(106, 11, 1), at_(4480, 99, 8), ZN, t + ' "(+13\'-8")"', top=ARM, axis=0, set=[(E(106, 11), P5)])
m(4420, und(78, 2, -1, 4480), sp(56, 11, -1), ZN, t, tag='ON4', axis=0, set=[(E(78, 2), U4)]); m(4421, sp(56, 11, 1), hend(33, 7, 1), ZN, t, tag='ON5', axis=0)
t = '"50\'-10"", the outer line'
m(4425, hend(173, 7, -1), sp(150, 3, -1), ZS, t, tag='OS1', axis=0); m(4426, sp(150, 3, 1), und(129, 0, 1, 4476), ZS, t, tag='OS2', axis=0, set=[(E(129), U4)])
m(4428, at_(4476, 107, 6), pip(100, 3, -1), ZS, t + ' "(+13\'-8")"', top=ARM, axis=0, set=[(E(100, 3), P5)]); m(4427, pip(100, 3, 1), sp(79, 11, -1), ZS, t, tag='OS3', axis=0, set=[(E(100, 3), P5)])
m(4408, sp(79, 11, 1), sp(56, 11, -1), ZS, t, tag='OS4', axis=0); m(4413, sp(56, 11, 1), hend(33, 7, 1), ZS, t, tag='OS5', axis=0)
# from it to the columns, and the core's sides: 10WFs along the corner columns, joints on the columns' centres (350C)
j = lambda c, s: cut(cz(c) + s * .25 * IN, f'the joint on {c}\'s centre (350C)')
for w, x, c5, c6, c7, c8, c9, c10, n, s_, tx in (('W', XW, '501', '601', '701', '801', '901', '1001', 'ON1', 'OS1', q(170, 7.5)), ('E', XE_, '508', '608', '708', '807', '908', '1008', 'ON5', 'OS5', q(36, 6.5))):
    v = lambda no, a, b: m(no, a, b, x, tx, axis=1, tag=f'D{w}{no}{len(pl.M)}')
    v(4423, j(c5, -1), G(n)); v(4452, j(c6, -1), j(c5, 1)); v(4451, j(c7, -1), j(c6, 1)); v(4453, cut(cz(c8) + CB[c8]['sz'] / 2, f'past {c8}, to its far edge (370D)'), j(c7, 1)); v(4450, j(c9, -1), G('J4417' + w)); v(4452, j(c10, -1), j(c9, 1)); v(4566, G(s_), j(c10, 1))
for c, f, i, g in (('502', 149, 3, 'ON2'), ('503', 128, 3, 'ON2'), ('507', 57, 11, 'ON4')): m(4424, C(c), G(g), E(f, i), q(f, i), axis=1)
m(4636, G('K50'), G('ON3'), E(118, 1.5), q(118, 1.5), axis=1); m(2364, C('504'), G('ON3'), E(107, 5), q(107, 5), axis=1); m(4525, at_(4424, 128, 3), G(4636), S(148, 1), q(148, 1), axis=0)
for c, f, i, g in (('1002', 149, 3, 'OS2'), ('1006', 78, 11, 'OS4'), ('1007', 57, 11, 'OS4')): m(4694, G(g), C(c), E(f, i), q(f, i), axis=1)
m(2365, G('OS3'), C('1005'), E(99, 9), q(99, 9), axis=1)

# --- the east - west lines: 500, 600, 900, 1000 ------------------------------------------------------------------------------------------------------------------------------------------------------
past = lambda x, s, no: cut(x + s * 4.5 * IN, f'just past {no}\'s web (303A)')
for r, z, tz, nos, no_ in (('50', Z5, q(141, 8.25).replace('8.25"', '8 1/4"'), (4457, 4458, 4459, 4460, 4461, 4462), 4379), ('100', Z10, q(65, 5.75).replace('5.75"', '5 3/4"'), (4457, 4458, 4465, 4466, 4461, 4462), '4439 / 4441')):
    c = lambda k: r + str(k); e = [(('xo', c(1)), b254(c(2))), (b254(c(2)), b254(c(3))), (b254(c(3)), past(E(106, 10), 1, no_)), (past(E(100, 4), -1, no_), b254(c(6))), (b254(c(6)), b254(c(7))), (b254(c(7)), ('xo', c(8)))]
    for i, no in enumerate(nos): m(no, *e[i], z, f'{tz}, along the columns\' inner ends', axis=0, tag=f'K{r}{i}')
for tag, r, z, tz, nos in (('L6', '60', Z6, '"127\'-2 1/2"", the 600 line', (4399, 4400, 4401, 4402, 4403, 4404)), ('L9', '90', Z9, '"80\'-0"", the 900 line', (4443, 4444, 4445, 4446, 4447, 4448))):
    c = lambda k: r + str(k); e = [(('xo', c(1)), ('b', c(2))), (('b', c(2)), ('b', c(3))), (('b', c(3)), ('xo', c(4))), (('xo', c(5)), ('b', c(6))), (('b', c(6)), ('b', c(7))), (('b', c(7)), ('xo', c(8)))]
    for i, no in enumerate(nos): m(no, *e[i], z, tz, axis=0, tag=tag + 'abcdef'[i])
L6, L9, KN, KS = (G(k) for k in ('L6', 'L9', 'K50', 'K100'))
# 500 - 600, 900 - 1000
for a, b, f, i in (('602', '502', 149, 3), ('603', '503', 128, 3), ('606', '506', 78, 11), ('607', '507', 57, 11)): m(4378, C(a), C(b), E(f, i), q(f, i))
for f, i in ((159, 9), (138, 9), (117, 9), (89, 5), (68, 5), (47, 5)): m(91, L6, KN, E(f, i), q(f, i))
mid = lambda c, s: cut(cz(c) + s * .25 * IN, f'the joint beside {c}, on its centre (301A)'); edge = lambda c, s: cut(cz(c) + s * CB[c]['sz'] / 2, f'past {c}, to its far edge (370D)')
for f, i, c in ((106, 10, '604'), (100, 4, '605')): m(4379, mid(c, -1), KN, E(f, i), q(f, i) + f', beside {c}', axis=1)
for a, b, f, i in (('1002', '902', 149, 3), ('1006', '906', 78, 11), ('1007', '907', 57, 11)): m(4438, C(a), C(b), E(f, i), q(f, i))
m(4530, C('1003'), C('903'), E(128, 4), q(128, 4))
for f, i in ((159, 9), (138, 9), (117, 9), (68, 5), (47, 5)): m(93, KS, L9, E(f, i), q(f, i))
m(4439, KS, edge('904', -1), E(106, 10), q(106, 10) + ', beside 904', axis=1); m(4441, KS, edge('905', -1), E(100, 4), q(100, 4) + ', beside 905', axis=1); m(4442, KS, L9, E(89, 6), q(89, 6)); m(4440, G(4441), G(4442), S(71, 1.5), q(71, 1.5))

# --- 600 - 800: from the 600 line to the posts on the 800 line -----------------------------------------------------------------------------------------------------------------------------------------
end516 = cut(Z8 + 6 * IN, '6" past the post under it (516)')
for f, i in ((162, 3), (151, 10), (136, 0), (125, 0), (81, 7), (71, 2), (55, 4), (44, 11)): m(4380, end516, L6, E(f, i), q(f, i), axis=1)
g80 = lambda f, i=0: at_(4380, f, i)
m(4381, C('702'), L6, E(143, 11), q(143, 11)); m(4381, C('707'), L6, E(63, 3), q(63, 3)); m(4384, C('703'), L6, E(117, .5), q(117, .5)); m(4388, C('706'), L6, E(89, 7), q(89, 7))
stub = .27 / 2 * IN + .5 * IN
m(4385, cut(cz('704') - stub, '1/2" off the 14WF30 piece on 704 (280A)'), mid('604', 1), E(106, 10), q(106, 10) + ', beside 704 and 604', axis=1); m(4396, end516, cut(cz('704') + stub, '1/2" off the 14WF30 piece on 704 (280A)'), E(106, 10), q(106, 10) + ', from 704\'s side to the post', axis=1)
m(4387, cut(cz('705') + CB['705']['sz'] / 2, 'past 705, to its far edge (357B)'), mid('605', 1), E(100, 4), q(100, 4) + ', beside 705 and 605', axis=1)
m(4386, G(4387), G(4388), back('12CH20.7', S(120, 7), 1), q(120, 7) + ' (12[20.7)', back=1); m(4383, G(4384), G(4385), S(116, 6.5), q(116, 6.5))
tt = '"116\'-11"" "(+11\'-11")"'
for no, a, b in ((68, G('DW4451'), g80(162, 3)), (66, g80(151, 10), at_(4381, 143, 11)), (66, at_(4381, 143, 11), g80(136)), (66, g80(125), G(4384)), (66, G(4388), g80(81, 7)), (66, g80(71, 2), at_(4381, 63, 3)), (66, at_(4381, 63, 3), g80(55, 4)), (67, g80(44, 11), G('DE4451'))): m(no, a, b, Zt, tt, top=TUBE, axis=0)
tt = '"106\'-8 1/2"" "(+11\'-11")"'; f387 = lambda c, s: cut(cx(c) + s * (CB[c]['sx'] / 2 + .75 * IN), f'3/4" off {c}, two PL 3/8 between (387A)')
for no, a, b in ((4405, f387('701', 1), g80(162, 3)), (4449, g80(151, 10), SD(4412, E(143, 11))), (4463, SD(4412, E(143, 11)), g80(136)), (4469, g80(125), G(4394)), (66, G(4414), g80(81, 7)), (4449, g80(71, 2), SD(4412, E(63, 3))), (4463, SD(4412, E(63, 3)), g80(55, 4)), (4529, g80(44, 11), f387('708', -1))): m(no, a, b, Z7, tt, top=TUBE, axis=0)
m(4409, C('703'), C('704'), S(107, 3), q(107, 3)); m(4411, cut(cx('705') + CB['705']['sx'] / 2 + .5 * IN, 'beside 705, on the PL 1/2 on its flange (214A)'), C('706'), S(107, 11.5), q(107, 11.5))
m(4412, C('802'), C('702'), E(143, 11), q(143, 11)); m(4412, C('806'), C('707'), E(63, 3), q(63, 3)); m(4394, C('803'), C('703'), E(117, 1), q(117, 1)); m(4395, C('804'), C('705'), E(99, 2), q(99, 2)); m(4414, C('805'), C('706'), E(89, 7), q(89, 7))
m(1936, G(4395), G(4414), S(101, 7), q(101, 7))
t8 = '"96\'-2 1/2"", the 800 line'; p516 = lambda f, i, s: cut(E(f, i) + s * 4.25 * IN, f'the tee on {q(f, i)}\'s beam, over its post (516)')
for no, a, b in ((4431, ('xo', '801'), p516(162, 3, -1)), (4970, p516(151, 10, 1), p516(136, 0, -1)), (4432, p516(125, 0, 1), p516(106, 10, -1)), (4433, ('xo', '804'), p516(81, 7, -1)), (4970, p516(71, 2, 1), p516(55, 4, -1)), (4976, p516(44, 11, 1), ('xo', '807'))): m(no, a, b, Z8, t8, axis=0)
# --- round stairs 1 and 2 -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
p503 = lambda f, i, s: cut(E(f, i) + s * 2.5 * IN, f'2 1/2" past the post at {q(f, i)} (503A)')
m(4417, p503(170, 7.5, -1), p503(152, 8.5, 1), ZST, q(88, 9), axis=0, tag='J4417W'); m(4417, p503(54, 6.5, -1), p503(36, 6.5, 1), ZST, q(88, 9), axis=0, tag='J4417E')
for no, f, i in ((4418, 164, 6), (4429, 152, 8.5), (4429, 54, 5.5), (4418, 42, 8)): m(no, L9, G('J4417W' if f > 100 else 'J4417E'), E(f, i), q(f, i), axis=1)
# --- the 6B12s over the corridor ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sit = lambda f, i, s, no: cut(E(f, i) + s * 2 * IN, f'on {no}\'s flange, on a piece of ST4WF8.5 (530)'); by = lambda f, i, s, no: cut(E(f, i) + s * (3.25 + .375) * IN, f'beside {no}, a L 3 x 2 x 1/4 under its flange (531)')
b12 = lambda a, b, z, tz, ax=0, **k: m(None, a, b, z, f'{tz} "(+12\'-10")": 6B12', shape='6B12', top=B12, axis=ax, **k)
A_, B_ = lambda no: sit(106, 10, -1, no), lambda no: sit(100, 4, 1, no)
b12(sit(107, 5, -1, 2364), by(99, 8, -1, 4480), S(147), q(147), plan=('530', '531'))
for f, i, a, b in ((137, 0, 4379, 4379), (126, 9, 4385, 4387), (117, 6, 4385, 4387), (109, 3, 4385, 4387), (78, 6, 4439, 4441), (75, 6, 4439, 4441), (66, 3, 4439, 4441)): b12(A_(a), B_(b), S(f, i), q(f, i), plan=('530', '530'))
b12(A_(4396), sit(99, 2, 1, 4395), S(101, 9), q(101, 9), plan=('530', '530')); b12(A_(4396), C('804'), S(98, 9), q(98, 9), plan=('530', '532'), tag='J98')
b12(cut(E(106, 10.5) - 1 * IN, 'on the hanger\'s PL 3/8 (533)'), cut(E(99, 2) + 1 * IN, 'on the hanger\'s PL 3/8 (533)'), S(88, 8), q(88, 8), plan=('533', '533'), tag='J88')
for f, i in ((106, 0), (100, 9.5)): b12(G('J88'), G('J98'), E(f, i), q(f, i), 1, plan=('13.3K', '13.3K'))
b12(by(107, 6, 1, 4476), sit(99, 9, 1, 2365), S(60, 2), q(60, 2), plan=('531', '530'))

# --- the two arms (+13'-8") -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
t_ = lambda f, i=0: q(f, i) + ' "(+13\'-8")"'; a_ = lambda no, x, y, z, s, **k: m(no, x, y, z, s, top=ARM, **k); NW, NE, SW_, SE = E(99, 8), E(78, 2), E(129), E(107, 6)
WEB18 = {'18WF64': .403 / 2, '18WF45': .335 / 2}; LP = {'131': '18WF64', '138': '18WF64', '338': '18WF45', '331': '18WF64'}; off_ = lambda c, s: cut(wcol(int(c)) + s * (WEB18[LP[c]] + .5) * IN, f'1/2" off the {LP[c]} louvre post\'s web at {c} (102A)')
a_(4736, off_('131', 1), off_('138', -1), S(200, 7), t_(200, 7), axis=0); a_(4826, at_(1167, 99, 8), at_(1167, 78, 2), S(194, 5), t_(194, 5) + ', relocated (R)', axis=0)
run = lambda x, d, s: cut(x + s * d, f'{ft(round(d * 12))} past the post (505B, 506B)'); e5 = lambda x, s: cut(x + s * 5 * IN, '5" past the post (505A, 506A)')
for no, f, d in ((4700, 188, 5 + 2 / 12), (4571, 182, 5 + 2 / 12), (4700, 175, 7 + 2 / 12), (4571, 168, 7 + 2 / 12), (4478, 162, 7 + 2 / 12)):
    a_(no, run(NW, d, -1), (e5(NE, 1) if no != 4571 else G(1167, NE) if f == 182 else G(4709)), S(f, 2), t_(f, 2), axis=0, tag=f'A{f}')
for f, i in ((156, 4), (152, 1), (147, 10.5)): a_(4479, at_(4480, 99, 8), at_(4480, 78, 2), S(f, i), t_(f, i), axis=0)
for no, x, s, n in ((1167, NW, 188, 4736), (4577, NW, 182, 188), (4577, NW, 175, 182), (4577, NW, 168, 175), (4577, NW, 162, 168), (1167, NE, 188, 4736), (1167, NE, 175, 188), (4709, NE, 162, 175)): a_(no, G(f'A{s}'), G(n if n > 999 else f'A{n}'), x, t_(99, 8) if x == NW else t_(78, 2), axis=1)
a_(4480, C('505'), G('A162'), NW, t_(99, 8), axis=1); a_(4480, C('506'), G('A162'), NE, t_(78, 2), axis=1)
for f, i in ((57, 3.5), (54, 6), (50, 10)): a_(4479, at_(4476, 129), at_(4476, 107, 6), S(f, i), t_(f, i), axis=0)
for no, f, d in ((4477, 45, 7 + 2 / 12), (4686, 39, 7 + 2 / 12), (1172, 32, 7 + 2 / 12), (4686, 25, 5 + 2 / 12), (1172, 19, 5 + 2 / 12)): a_(no, (e5(SW_, -1) if no != 4686 else G(4705) if f == 39 else G(1167, SW_)), run(SE, d, 1), S(f), t_(f), axis=0, tag=f'A{f}')
a_(4826, at_(1167, 129), G(4691), S(12, 9), t_(12, 9) + ', relocated (R)', axis=0); a_(1173, off_('338', 1), off_('331', -1), S(6, 7), t_(6, 7), axis=0)
for no, x, s, n in ((4705, SW_, 32, 45), (1167, SW_, 19, 32), (1167, SW_, 1173, 19), (4577, SE, 39, 45), (4577, SE, 32, 39), (4577, SE, 25, 32), (4577, SE, 19, 25), (4691, SE, 1173, 19)): a_(no, G(s if s > 999 else f'A{s}'), G(f'A{n}'), x, t_(129) if x == SW_ else t_(107, 6), axis=1)
a_(4476, G('A45'), C('1003'), SW_, t_(129), axis=1); a_(4476, G('A45'), C('1004'), SE, t_(107, 6), axis=1)

# --- the posts, the hangers, the louvre posts the arms end on --------------------------------------------------------------------------------------------------------------------------------------------------
D = lambda s: SH[s][0] * IN; PIPES = []; F78, F71, F6, F9 = F7 - 7.75 * IN, F7 - 7.5 * IN, F7 - 6 * IN, F7 - 9.25 * IN
def post(x, z, e0, pl0, e1, pl1, what, tag='post'): PIPES.append(dict(x=round(x, 4), z=round(z, 4), e0=round(e0 + pl0 * IN, 5), e1=round(e1 - pl1 * IN, 5), od=4., wall=.318 if tag == 'post' else .226, tag=f'{tag}:pipe', src=f'{SHEET}, {what}'))
XS = '"All posts 3 1/2" x strong pipe, see detail 552 (6-AB2-197)": the post at '
under = ARM - D('10WF25')
for x, tx, zs in ((NW, '99\'-8"', ((188, 2), (182, 2), (175, 2), (168, 2), (162, 2))), (NE, '78\'-2"', ((188, 2), (175, 2), (162, 2))), (SW_, '129\'-0"', ((45, 0), (32, 0), (19, 0))), (SE, '107\'-6"', ((45, 0), (39, 0), (32, 0), (25, 0), (19, 0)))):
    b555 = x in (NW, SE)
    for f, i in zs: post(x, S(f, i), F78 if b555 else F9, .5, under, .5, XS + f'{tx} x {q(f, i)}, foot {"555, on the 33WF\'s flange and the 14WF30\'s end" if b555 else "552 on the 14WF30"}, head 507')
for f, i in ((162, 3), (151, 10), (136, 0), (125, 0), (106, 10), (81, 7), (71, 2), (55, 4), (44, 11)): post(E(f, i), Z8, F71, .5, TYP - D('14B22' if f == 106 else '12WF31'), .625, XS + f'{q(f, i)} on the 800 line, foot 552, head 516')
for f, i, k in ((170, 7.5, 1), (152, 8.5, 0), (54, 6.5, 0), (36, 6.5, 1)): post(E(f, i), ZST, F6 if k else F71, .875 if k else .5, TYP - D('12B19'), .5, XS + f'{q(f, i)} x "88\'-9"", foot {"553 on the edge girder" if k else "552"}, head 503A')
H9, H8 = F7 + 24 - (24 - 21.35) , F7 + 24 - 9.25 * IN - D('8B13')     # Floor 9 (SA-17): the 24 x 12WFs' undersides, the 8B13s'
HS = '"3 1/2" std. pipe hangers (typical), see detail 512 (6-AB2-156)": '
for z, tz, xs, ex in ((ZN, '156\'-4"', ((173, 7), (166, 11), (153, 7), (140, 3), (126, 11), (120, 3), (106, 11), (68, 0), (57, 11), (46, 11), (33, 7)), (106, 11)), (ZS, '50\'-10"', ((173, 7), (166, 11), (153, 7), (140, 3), (100, 3), (93, 7), (80, 3), (66, 11), (53, 7), (40, 3), (33, 7)), (100, 3))):
    for f, i in xs:
        t9 = H8 if z == ZN and f in (68, 57) else H9; e = (f, i) == ex
        post(E(f, i), z, TYP - 15 * IN if e else TYP, 0 if e else .75, t9, .75, HS + f'{q(f, i)} on {tz}, up to Floor 9\'s {"8B13" if t9 == H8 else "24 x 12WF"} (551)' + (', the two beams on plates on its side (509A)' if e else ''), 'hanger')
S18 = {'18WF64': (17.87, 8.715, .686, .403), '18WF45': (17.86, 7.477, .499, .335)}
# --- the louvre frame, all four walls (v2.12.1a) -----------------------------------------------------------------------------------------------------------------------------------------------------
POSTS = '103 111 119 125 131 138 145 151 157 202 210 217 223 231 237 243 250 258 303 311 319 325 331 338 345 351 357 402 410 417 423 429 437 443 450 458'.split(); ELEV = {'1': 2, '2': 3, '3': 4, '4': 5}
u_, n_ = (lambda f, i: (f + i / 12, 1)), (lambda f, i: (f + i / 12, -1))      # the channel's toes up, the 12B19 standing in it; or toes down, the 12B19 under it: the height is its back's
GIRTS = {'1': [u_(10, 0), u_(13, 0), u_(10, 0), u_(7, 0), None, u_(11, 6), u_(10, 0), u_(10, 0)], '2': [n_(12, 7), n_(11, 7), n_(13, 1), n_(13, 1), n_(12, 7), n_(12, 7), n_(12, 7), n_(12, 7)],
         '3': [u_(13, 0), u_(13, 0), u_(10, 0), u_(10, 0), None, u_(13, 0), u_(10, 0), u_(13, 0)], '4': [n_(12, 7), n_(12, 7), n_(12, 7), n_(12, 7), n_(13, 1), n_(13, 1), n_(13, 7), n_(12, 7)]}
C18, B19 = (18., 3.95, .625, .45), (12.16, 4.005, .349, .237)      # d, b, mean flange, web
def head9(c):
    """Floor 9's beam over a post (SA-17; Book 5): its name and its underside, the cover plate's"""
    n = int(c[1:])
    if c[0] in '13': nm, top, d, pl_ = ('12WF27', 9.25, 11.96, 0) if n in (3, 57) else ('24x12WF 5134', 7.75, 24.31, .75) if c == '131' else ('24x12WF', 7.75, 24., .375)
    else: nm, top, d, pl_ = ('27x14WF 5536', 7.75, 26.88, 1.5) if c in ('417', '443') else ('27x14WF', 7.75, 26.88, .5) if n in (17, 43) else ('14WF34', 9.25, 14., 0) if n in (2, 10, 50, 58) else ('18x7 1/2WF', 7.75, 17.86, .375)
    return nm, F7 + 24 - (top + d + pl_) * IN
def lbox(parts, k, a0, a1, r0, r1, y0, y1, g, src, tag):
    """a box of the frame on wall k: a along the wall, r outward from the frame's line"""
    o = S(200, 7) if k in '14' else S(6, 7); s = -1 if k in '14' else 1; a0, a1 = sorted((a0, a1)); r0, r1 = sorted((o + s * r0, o + s * r1)); lo, hi = ([a0, y0, r0], [a1, y1, r1]) if k in '13' else ([r0, y0, a0], [r1, y1, a1])
    parts.append(dict(lo=[round(v, 5) for v in lo], hi=[round(v, 5) for v in hi], g=g, src=src, tag=tag))
def section(parts, k, y, up, g, src, ch, b12):
    """the channel's and the 12B19's boxes: ch = (web, flange in, flange out) and b12 = (web, flanges) as runs along the wall; web runs may carry a half width"""
    d, b, tf, tw = (v * IN for v in C18); D_, B_, T_, W_ = (v * IN for v in B19); Y = lambda v0, v1: sorted((y + up * v0, y + up * v1))
    for a0, a1, h in ch[0]: lbox(parts, k, a0, a1, -h, h, *Y(0, tw), g, src, g + ':channel')
    for sd, run in ((-1, ch[1]), (1, ch[2])): lbox(parts, k, *run, sd * (d / 2 - tf), sd * d / 2, *Y(0, b), g, src, g + ':channel')
    a0, a1 = b12[1]
    lbox(parts, k, a0, a1, -B_ / 2, B_ / 2, *Y(tw, tw + T_), g, src, g + ':12B19'); lbox(parts, k, a0, a1, -B_ / 2, B_ / 2, *Y(tw + D_ - T_, tw + D_), g, src, g + ':12B19'); lbox(parts, k, *b12[0], -W_ / 2, W_ / 2, *Y(tw + T_, tw + D_ - T_), g, src, g + ':12B19')
hw_ = lambda c: S18[LP.get(c, '18WF45')][3] / 2 * IN; in_ = lambda c: min(16.5, S18[LP.get(c, '18WF45')][0] - 2 * S18[LP.get(c, '18WF45')][2] - .25) / 2 * IN      # a post's half web; the half width of the channel's web between its flanges
def girt(parts, a, b, y, up, src):
    A_, B_ = wcol(int(a)), wcol(int(b)); s = 1 if B_ > A_ else -1; e0, e1 = A_ + s * (hw_(a) + .5 * IN), B_ - s * (hw_(b) + .5 * IN); f0, f1 = A_ + s * (hw_(a) + 6 * IN), B_ - s * (hw_(b) + 6 * IN); h = (C18[0] / 2 - C18[2]) * IN
    section(parts, a[0], y, up, f'louvre:{a}-{b}', src, ([(e0, f0, in_(a)), (f0, f1, h), (f1, e1, in_(b))], (f0, f1), (f0, f1)), ((e0, e1), (e0, e1)))
def stub(parts, c, y, src):
    """detail L: walls 200 and 400's channel runs through to the corner, its inner flange cut back 1'-0"; walls 100 and 300's stops 1/2" short of it, its 12B19 running on over it, and the other 12B19 stops at that one's web"""
    A_ = wcol(int(c)); s = 1 if A_ > 0 else -1; L0 = S(6, 7); e0, f0 = A_ + s * (hw_(c) + .5 * IN), A_ + s * (hw_(c) + 6 * IN); h = (C18[0] / 2 - C18[2]) * IN; g = f'louvre:{c}-corner'; P = lambda v: s * v
    if c[0] in '13': e = P(L0 - 9.5 * IN); o = P(L0 + (9 - .625 - .5) * IN); section(parts, c[0], y, 1, g, src, ([(e0, f0, in_(c)), (f0, e, h)], (f0, e), (f0, e)), ((e0, o), (e0, o)))
    else: e = P(L0 + 9 * IN); section(parts, c[0], y, 1, g, src, ([(e0, f0, in_(c)), (f0, e, h)], (f0, P(L0 - 3 * IN)), (f0, e)), ((e0, P(L0 - .625 * IN)), (e0, P(L0 - 2.5 * IN))))
def louvre(parts, skp):
    """the frame behind the mechanical floors' louvres (6-AB4-2 ... -5): nine 18WF posts on each wall, 6'-7" in, from Floor 7's beams to Floor 9's; two rows of girts between them (an 18[42.7 laid flat and a
    12B19 on its middle) and the stubs that meet at the corners; and each arm's V of 2 L 3 x 2 x 3/8 under its 12WF27"""
    for c in POSTS:
        s = LP.get(c, '18WF45'); d, bf, tf, tw = (v * IN for v in S18[s]); k = c[0]; j_ = c in ('138', '338'); end_ = c[1:] in ('03', '57') and k in '13'
        foot, fd = (F9 + .75 * IN, 'J, on the 12WF27') if j_ else (F9 + .5 * IN, 'G, on the 12WF27') if end_ else (F78 + (1.5625 if c in ('217', '243', '417', '443') else 0) * IN + .5 * IN, 'K' if c in LP else 'G')
        nm, ud = head9(c); y1 = H9 - 1.5 * IN if j_ else ud - 1 * IN
        src = f'6-AB4-{ELEV[k]}: the {s} louvre post at {c}, 6\'-7" in from the wall\'s line; its foot detail {fd}, its head detail {"F" if j_ else "C"} under Floor 9\'s {nm} (SA-17)'
        for r0, r1, w, t in ((-d / 2, -d / 2 + tf, bf, 'flange'), (d / 2 - tf, d / 2, bf, 'flange'), (-d / 2 + tf, d / 2 - tf, tw, 'web')): lbox(parts, k, wcol(int(c)) - w / 2, wcol(int(c)) + w / 2, r0, r1, foot, y1, f'louvre:{c}', src, f'louvre:{c}:{t}')
    for k, rows in GIRTS.items():
        cs = [c for c in POSTS if c[0] == k]
        for a, b, low in zip(cs, cs[1:], rows):
            for h, up, row in [(18 + 7 / 12, 1, 'upper')] + ([(low[0], low[1], 'lower')] if low else []): girt(parts, a, b, F7 + h, up, f'6-AB4-{ELEV[k]}: the {row} louvre girt {a} - {b}, 18[42.7 + 12B19 at {ft(round(h * 12))} over Floor 7, detail {"A" if up > 0 else "D"}; its ends detail {"B" if up > 0 else "E"}')
        for c in (cs[0], cs[-1]):
            for h in (10., 18 + 7 / 12): stub(parts, c, F7 + h, f'6-AB4-{ELEV[k]}: the louvre girt\'s end past {c} to the corner, 18[42.7 + 12B19 at {ft(round(h * 12))} over Floor 7, details L and M (19-AB-915)')
    for a, b, z in (('131', '138', S(200, 7)), ('338', '331', S(6, 7))):
        xm = (wcol(int(a)) + wcol(int(b))) / 2; yt = ARM - D('12WF27')
        for c in (a, b):
            foot = (wcol(int(c)), (F9 + .75 * IN) if c in ('138', '338') else (F78 + .5 * IN)); top = (xm, yt); L = math.dist(foot, top); u = ((top[0] - foot[0]) / L, (top[1] - foot[1]) / L); nr = (-u[1], u[0]) if u[0] > 0 else (u[1], -u[0])
            p = lambda s, r: [round(foot[0] + u[0] * s + nr[0] * r, 5), round(foot[1] + u[1] * s + nr[1] * r, 5)]; s0, s1 = 8 * IN, L - 5 * IN; src = f'6-AB4-{2 if a[0] == "1" else 4}: 2 L 3 x 2 x 3/8 from the foot of {c}\'s post to the middle of the 12WF27 (details K, J, P), 1/2" apart'
            for k in (-1, 1):
                for r0, r1, a0, a1, w_ in ((-1.5, 1.5, .25, .625, 'its 3" leg'), (1.125, 1.5, .625, 2.25, 'its 2" leg')):
                    z0, z1 = sorted((k * a0 * IN, k * a1 * IN)); skp.append(dict(o=[0., round(z + (z0 + z1) / 2, 5)], u=[1., 0.], pts=[p(s0, r0 * IN), p(s1, r0 * IN), p(s1, r1 * IN), p(s0, r1 * IN)], t=round(z1 - z0, 5), g='louvre', src=f'{src}, {w_}', tag=f'louvre:{c}:brace'))
MEM = {}
def hook(out, part, parts, notes):
    assert len(out) == len(pl.M)
    for i, (o, d) in enumerate(zip(out, pl.M)):
        A = Along(o, i, parts)
        if o['no'] in (1167, 4691) and min(abs(o[e][1] - z) for e in 'ab' for z in (S(200, 7), S(6, 7))) < 1 and abs(A.lat - (NW if A.lat > -5 and o['a'][1] < 0 else SE)) < .1:       # 103A: its flange beside the louvre post's cut back
            e = 'a' if min(abs(o['a'][1] - S(200, 7)), abs(o['a'][1] - S(6, 7))) < 1 else 'b'; c = '131' if o['a'][1] < 0 else '331'; tip = S18[LP[c]][1] / 2 * IN; sd = 1 if wcol(int(c)) > A.lat else -1; keep = abs(wcol(int(c)) - A.lat) - tip - .5 * IN
            r = (0., 10.5 * IN) if e == 'a' else (A.L - 10.5 * IN, A.L); o['fcuts'] = [dict(t0=round(r[0], 5), t1=round(r[1], 5), side=sd, keep=round(keep, 5))]
        dress(o, i, parts, notes)
    louvre(parts, SKP)
    for f, i, k in ((106, 10.5, 1), (99, 2, -1)):                      # 533: the angle hangers of the 6B12 at 88'-8"
        x, z = E(f, i), S(88, 8); y0, y1 = B12 + .375 * IN, (F7 + 24 - 7.5 * IN - (D('14B22') if k > 0 else D('16WF36'))) - .5 * IN; src = f'{SHEET}: "L 3 x 3 x 5/16 hangers, see detail 533 (6-AB2-175)" at {q(f, i)} x "88\'-8"", up to Floor 9\'s {"14B22 (516)" if k > 0 else "16WF36 (525)"}'; t = .3125 * IN
        for (xa, xb), (za, zb) in (((x, x + k * 3 * IN), (z - t, z)), ((x, x + k * t), (z - 3 * IN, z - t))): xa, xb = sorted((xa, xb)); parts.append(dict(lo=[round(xa, 5), round(y0, 5), round(za, 5)], hi=[round(xb, 5), round(y1, 5), round(zb, 5)], g=f'hang:{f}', src=src, tag='hanger:angle'))
        xa, xb = sorted((x - k * 1 * IN, x + k * 3.5 * IN)); parts.append(dict(lo=[round(xa, 5), round(B12, 5), round(z - 2 * IN, 5)], hi=[round(xb, 5), round(B12 + .375 * IN, 5), round(z + 2 * IN, 5)], g=f'hang:{f}', src=src + '; its PL 3/8 on the 6B12', tag='hanger:plate'))
SKP = []
