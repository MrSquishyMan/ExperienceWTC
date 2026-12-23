"""Tower A: the pipe posts from Floor 7 to Floor 8 and Floor 8's hangers from Floor 9 (SA-16 rev 5; laid in v2.12.1, by themselves since v2.12.2): Floor 7's studs keep off their feet (f7_8_joints.py),
Floor 8 draws them and their plates (f8_plan.py, f8_joints.py)."""
from f7_8_common import *
TYP, ARM = F7 + 12, F7 + 13 + 8 / 12; NW, NE, SW_, SE = E(99, 8), E(78, 2), E(129), E(107, 6); ZN, ZS, Z8, ZST = S(156, 4), S(50, 10), S(96, 2.5), S(88, 9)
D = lambda s: SH[s][0] * IN; PIPES = []; F78, F71, F6, F9 = F7 - 7.75 * IN, F7 - 7.5 * IN, F7 - 6 * IN, F7 - 9.25 * IN
def post(x, z, e0, pl0, e1, pl1, what, tag='post'): PIPES.append(dict(x=round(x, 4), z=round(z, 4), e0=round(e0 + pl0 * IN, 5), e1=round(e1 - pl1 * IN, 5), od=4., wall=.318 if tag == 'post' else .226, tag=f'{tag}:pipe', src=f'{SHEET}, {what}'))
XS = '"All posts 3 1/2" x strong pipe, see detail 552 (6-AB2-197)": the post at '
under = ARM - D('10WF25')
for x, tx, zs in ((NW, '99\'-8"', ((188, 2), (182, 2), (175, 2), (168, 2), (162, 2))), (NE, '78\'-2"', ((188, 2), (175, 2), (162, 2))), (SW_, '129\'-0"', ((45, 0), (32, 0), (19, 0))), (SE, '107\'-6"', ((45, 0), (39, 0), (32, 0), (25, 0), (19, 0)))):
    b555 = x in (NW, SE)
    for f, i in zs: post(x, S(f, i), F78 if b555 else F9, .5, under, .5, XS + f'{tx} x {q(f, i)}, foot {"555, on the 33WF\'s flange and the 14WF30\'s end" if b555 else "552 on the 14WF30"}, head 507')
for f, i in ((162, 3), (151, 10), (136, 0), (125, 0), (106, 10), (81, 7), (71, 2), (55, 4), (44, 11)): post(E(f, i), Z8, F71, .5, TYP - D('14B22' if f == 106 else '12WF31'), .625, XS + f'{q(f, i)} on the 800 line, foot 552, head 516')
for f, i, k in ((170, 7.5, 1), (152, 8.5, 0), (54, 6.5, 0), (36, 6.5, 1)): post(E(f, i), ZST, F6 if k else F71, .875 if k else .5, TYP - D('12B19'), .5, XS + f'{q(f, i)} x "88\'-9"", foot {"553 on the edge girder" if k else "552"}, head 503A')
import f9_book5
D9 = {'24WF100': 24., '24WF120': 24.31, '24WF130': 24.25, '27WF145': 26.88, '14WF34': 14., '18WF45': 17.86, '12WF27': 11.96}
def width9(x, z):
    """how wide Floor 9's beam over a hanger is there: its cover plate, or its flange (v2.13.2: 551's plate is as wide)"""
    c = 100 * (1 if z < 0 else 3) + min(range(1, 60), key=lambda k: abs(wcol((100 if z < 0 else 300) + k) - x)); no = f9_book5.AT.get(c); r = f9_book5.R.get(no) if no else None
    return r['pl1'][0] if r and r['pl1'] else SH[r['shape']][1] if r else 6.5
def under9(c):
    """Floor 9's beam on a wall column's line (SA-17, Book 5): its name and its underside, the cover plate's; 103, 157, 303, 357: the corner trusses' 12WF27 (v2.13.1: read off its own rows)"""
    c = int(c); r = f9_book5.R[f9_book5.AT[c]] if c in f9_book5.AT else dict(shape='12WF27', pl1=None, size=''); sh_ = r['shape']
    return f'{r["size"] or sh_} {f9_book5.AT.get(c, "")}'.strip(), F7 + 24 - ((9.25 if sh_ in ('14WF34', '12WF27') else 7.75) + D9[sh_] + (r['pl1'][1] if r['pl1'] else 0)) * IN
H8 = F7 + 24 - 9.25 * IN - D('8B13')                                  # the 8B13s' underside at "156'-4"" (139 - 141, 143 - 145)
HS = '"3 1/2" std. pipe hangers (typical), see detail 512 (6-AB2-156)": '
for z, tz, xs, ex in ((ZN, '156\'-4"', ((173, 7), (166, 11), (153, 7), (140, 3), (126, 11), (120, 3), (106, 11), (68, 0), (57, 11), (46, 11), (33, 7)), (106, 11)), (ZS, '50\'-10"', ((173, 7), (166, 11), (153, 7), (140, 3), (100, 3), (93, 7), (80, 3), (66, 11), (53, 7), (40, 3), (33, 7)), (100, 3))):
    for f, i in xs:
        c9 = round((207 + 2 / 12 - f - i / 12 - 6 - 11 / 12) * .3) + 101 if z == ZN else round((f + i / 12 - 6 - 11 / 12) * .3) + 301; t9 = H8 if z == ZN and f in (68, 57) else under9(c9)[1]; e = (f, i) == ex
        post(E(f, i), z, TYP - 15 * IN if e else TYP, 0 if e else .75, t9, .75, HS + f'{q(f, i)} on {tz}, up to Floor 9\'s {"8B13" if t9 == H8 else "24 x 12WF"} (551)' + (', the two beams on plates on its side (509A)' if e else ''), 'hanger')
KINDS = []           # each pipe's foot and head details
for p_ in PIPES:
    s_ = p_['src']; hang = p_['tag'].startswith('hanger')
    KINDS.append(('509A' if '(509A)' in s_ else '512', '551') if hang else ('555' if 'foot 555' in s_ else '553' if 'foot 553' in s_ else '552', '516' if 'head 516' in s_ else '503A' if 'head 503A' in s_ else '507'))
POSTS = '103 111 119 125 131 138 145 151 157 202 210 217 223 231 237 243 250 258 303 311 319 325 331 338 345 351 357 402 410 417 423 429 437 443 450 458'.split()      # the louvre posts, by the wall column each stands at (SCA-17 ... -20)
FEET = [(p_['x'], p_['z'], .58) for p_, k_ in zip(PIPES, KINDS) if k_[0] in ('552', '553', '555')] + [((wcol(int(c)), z_, .88) if c[0] in '13' else (z_, wcol(int(c)), .88)) for c in POSTS for z_ in ((-1 if c[0] in '14' else 1) * S(6, 7),)]          # (x, z, half a square) no stud of Floor 7's stands in
