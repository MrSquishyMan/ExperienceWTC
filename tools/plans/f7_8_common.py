"""What Floors 7, 8 and 9 (v2.13.1) share (v2.12.1): the shapes, the columns above El 393, and what Book 5's beam types ask of a beam once it is placed: cover plates, web holes, the cut ends and their plates
(5-AB2-28 - -36), the plan's own sections D-D ... H-H, 20-AB-7's cut.  Read: docs/readings/f7_8_framing.md, f7_8_details.md."""
import sys, os, json
import f1_book5, f2_book5, f7_8_book5, f9_book5
f1_book5.R.clear(); f1_book5.R.update(f2_book5.R)
import place as P, f1_common, f2_outer as O                          # (f2_outer lays Floor 2's own beams when it is read: they are taken out again)
from f1_common import *
FL = next((int(a) for a in sys.argv[1:] if a in ('7', '8', '9')), 7)
R_ = f1_book5.R; R_.clear(); R_.update(f9_book5.R if FL == 9 else f7_8_book5.R)
for q in R_.values():
    if q['shape'] == '6BX15.4': q.update(shape=None, size='6BX15.4', pl1=(3.5, .25), pl2=(6, .25))
F7 = 390.0; REF = f1_common.REF = {7: 390.0, 8: 402.0, 9: 414.0}[FL]            # Floor 8's strings are given over Floor 7's line: the core's (+12'-0"), the arms' (+13'-8")
U = json.load(open(os.path.join(ROOT, 'data', 'upper.json')))['core']['A']
for cid, c in CORE_P.items(): c['pieces'] = c['pieces'] + U[cid]
P.WF.update({'14WF730': dict(d=22.375, bf=17.875, tf=4.9375, tw=3.0625, k=5.5625), '14WF287': dict(d=16.8125, bf=16.125, tf=2.25, tw=1.3125, k=2.9375), '14WF426': dict(d=18.6875, bf=16.6875, tf=3.0625, tw=1.875, k=3.75)})
if FL >= 8:                                                          # above the splice at El 393 (3-AB2-13) the rolled columns' own outline, their web along the box's long side; 704's depth along x
    for cid, c in CORE_P.items():
        r = P.rolled(cid, REF - 1)
        if r: w, ax = r; o = [w['bf'], w['bf']]; o[ax] = w['d'] + 2 * w['cov']; CB[cid].update(sx=o[0] * IN, sz=o[1] * IN)
O.M.clear(); O.cols.clear(); O.COLEL[:] = {7: [370., 393.], 8: [393., 416.], 9: [405., 417.]}[FL]; SHEET = {7: 'SA-15 rev 6', 8: 'SA-16 rev 5', 9: 'SA-17 rev 4'}[FL]; O.SHEET = SHEET
SH.update({'4CH5.4': (4.0, 1.58, .296, .18), '4CH7.25': (4.0, 1.72, .296, .32), '6B12': (6.0, 4.0, .279, .23), '8WF24': (7.93, 6.5, .398, .245), '10WF25': (10.08, 5.76, .43, .252), '12B22': (12.31, 4.03, .425, .26),
           '12WF27': (11.96, 6.5, .4, .24), '14WF30': (13.84, 6.73, .385, .27), '16WF58': (15.86, 8.464, .645, .407), '18WF60': (18.25, 7.558, .695, .416), '18WF77': (18.16, 8.787, .831, .475), '24WF94': (24.29, 9.061, .872, .516),
           '27WF94': (26.91, 9.99, .747, .49), '30WF99': (29.64, 10.458, .67, .522), '30WF108': (29.82, 10.484, .76, .548), '30WF172': (29.88, 14.985, 1.065, .655), '33WF200': (33.0, 15.75, 1.15, .715),
           'BX16x4t': (16.0, 4.0, .375, .75), 'BX16x8': (16.0, 8.0, 1.25, .375)})
if FL == 9:                                                          # Floor 9's own (the 1966 Manual); 1892 is built of plates (type 321)
    SH.update({'14WF34': (14.0, 6.75, .453, .287), '24WF100': (24.0, 12.0, .775, .468), '24WF130': (24.25, 14.0, .9, .565), '8JR6.5': (8.0, 2.281, .189, .135), '6CH8.2': (6.0, 1.92, .343, .2), '8CH8.5': (8.0, 1.875, .311, .18),
               '18CH45.8': (18.0, 4.0, .625, .5), '18CH58': (18.0, 4.2, .625, .7), '18I54.7': (18.0, 6.0, .691, .46), '24I90': SH['24I90.0'], 'BU33x5.5': (33.0, 5.5, 1.0, .5), 'BX18x5': (18.0, 5.0, .5, .5)}); R_[1892]['shape'] = 'BU33x5.5'
_box = f1_common.box_shape
f1_common.box_shape = lambda no: 'BX16x8' if B5[no]['type'] == 220 else 'BX18x5' if B5[no]['type'] == 252 else 'BX16x4t' if tuple(B5[no]['pl1']) == (2.5, .375) else _box(no)
W = 103.583                                                          # the wall columns' reference lines
WALLD = ('159', '160', '161', '161A', '163', '152', '153', '155', '157')
q = lambda f, i=0: f'"{f}\'-{i:g}""'.replace('.5"', ' 1/2"')
back = lambda shape, at, bk: round(at - bk * SH[shape][1] / 2 * IN, 4)
cz = lambda c: CB[c]['z']; cx = lambda c: CB[c]['x']; q8 = .125 * IN; cut = lambda v, w: X(round(v, 4), w)
wcol = lambda n: E(200, 3 - ((n % 100) - 1) * 40) if n < 200 else S(200, 3 - ((n % 100) - 1) * 40) if n < 300 else E(6, 11 + ((n % 100) - 1) * 40) if n < 400 else S(6, 11 + ((n % 100) - 1) * 40)

# ---- what a member's type asks after it is placed --------------------------------------------------------------------------------------------------------------------------------------------------------------
def axis(o): return 0 if abs(o['b'][0] - o['a'][0]) > abs(o['b'][1] - o['a'][1]) else 1
class Along:
    """a placed member's own coordinates: t from its end a, l across it (+z on an east-west member, +x on a north-south one), heights down from its top"""
    def __init__(s, o, i, parts): s.o, s.i, s.parts = o, i, parts; s.ax = axis(o); s.sg = 1 if o['b'][s.ax] > o['a'][s.ax] else -1; s.L = abs(o['b'][s.ax] - o['a'][s.ax]); s.lat = o['a'][1 - s.ax]; s.T = o['top']; s.d, s.bf, s.tf, s.tw = (v * IN for v in SH[o['shape']])
    def u(s, t): return s.o['a'][s.ax] + s.sg * t
    def t(s, world): return (world - s.o['a'][s.ax]) * s.sg
    def box(s, t0, t1, l0, l1, y0, y1, tag, src):
        u0, u1 = sorted((s.u(t0), s.u(t1))); l0, l1 = sorted((s.lat + l0, s.lat + l1)); e0, e1 = sorted((s.T - y0, s.T - y1)); lo, hi = ((u0, e0, l0), (u1, e1, l1)) if s.ax == 0 else ((l0, e0, u0), (l1, e1, u1))
        s.parts.append(dict(lo=[round(v, 5) for v in lo], hi=[round(v, 5) for v in hi], g=f'm{s.i}{"a" if (t0 + t1) / 2 < s.L / 2 else "b"}', src=f'{SHEET} beam {s.o["no"]}: {src}', tag=f'beam:{s.o["no"] or "x"}:{tag}'))
    def halves(s, t0, t1, w, y0, y1, tag, src):                      # a slotted plate where it laps the web: a half each side
        for k in (-1, 1): s.box(t0, t1, k * s.tw / 2, k * w / 2, y0, y1, tag, src)
    def poly(s, pts, y0, y1, tag, src):                              # a level plate of its own outline [t, l]
        P_ = [[round(v, 5) for v in ((s.u(t), s.lat + l) if s.ax == 0 else (s.lat + l, s.u(t)))] for t, l in pts]; xs, zs = [p[0] for p in P_], [p[1] for p in P_]
        s.parts.append(dict(lo=[min(xs), round(s.T - y1, 5), min(zs)], hi=[max(xs), round(s.T - y0, 5), max(zs)], g=f'm{s.i}{"a" if pts[0][0] < s.L / 2 else "b"}', src=f'{SHEET} beam {s.o["no"]}: {src}', tag=f'beam:{s.o["no"]}:{tag}', poly=P_))
ROW = [20.25 + k * 80 / 12 for k in range(5)]
def dress(o, i, parts, notes):
    """the wall's end, the web holes, the cover plates, the core's end of the numbered floor beams"""
    r = B5.get(o['no']) if o['no'] else None
    if not r: return
    A = Along(o, i, parts); T_ = r['type']; e = next((e_ for e_, k in (('a', 'left'), ('b', 'right')) if r[k] in WALLD), None); inch = lambda v: v * IN
    t = (lambda s: s) if e != 'b' else (lambda s: A.L - s)           # s: from the wall's end
    off = 0.
    if e:
        det = r['left' if e == 'a' else 'right']; off = W - abs(o[e][A.ax])
        if det in ('159', '160'):                                   # (v2.13.8: the web stops behind the PL 1/2 on the end, the 10" are measured from that plate's inner face)
            w, th = {27: (10., .625), 30: (10.5, .75), 33: (12., 1.)}[round(SH[o['shape']][0] / 3) * 3]; o['ends'][e].update(bf=inch(10.5), web=inch(.5), cope_bot=round(A.d - inch(15 - th), 5), tf=0., cope_top=0.); s_ = f'{det} (6-AB2-55): cut to 1\'-3" at the wall, 10" long, PL {w:g} x {th:g} as its lower flange, slotted, lapping 1\'-0"'
            A.box(t(0), t(inch(10.5)), -inch(w) / 2, inch(w) / 2, inch(15 - th), inch(15), 'wallpl', s_); A.halves(t(inch(10.5)), t(inch(22.5)), inch(w), inch(15 - th), inch(15), 'wallpl', s_)
    B = {426: (10.75, 0), 435: (10.75, 0), 427: (16.25, 0), 432: (16.25, 0), 433: (16.25, 0), 428: (10.75, 11.), 431: (10.75, 12.), 429: (16.25, 11.), 430: (16.25, 12.)}.get(T_); hs = []
    if B:
        row = [h for k, h in enumerate(ROW) if not (T_ == 435 and k == 3) and not (o['no'] == 5086 and k == 4 and abs(A.lat - wcol(151)) < .1)]
        hs = [(13 + 7 / 12, 13., 6.)] + [(h, B[0], 6.) for h in row] + ([(5., B[1], 6.)] if B[1] else [])
    elif T_ == 455: hs = [(h, 12., 6.) for h in (6 + 11 / 12, 13 + 7 / 12, 16 + 11 / 12, 23 + 7 / 12)]
    elif T_ == 456: hs = [(2 * W - (195 + 5 / 12), 8., 4.)]
    if hs: o['holes'] = [dict(t=round(t(h - off), 5), y=round(-inch(y), 5), r=inch(rr)) for h, y, rr in sorted(hs)]; o['holes_src'] = f'5-AB2 type {T_}: ' + ', '.join(f'{int(h)}\'-{round((h % 1) * 12, 1):g}"' for h, _, _ in sorted(hs)) + f' from the wall\'s line, {2 * hs[0][2]:g}" dia.'
    if T_ in (432, 433):                                             # the core's end cut to 1'-7"
        ln, back_ = (12., 6.) if T_ == 432 else (10., 24.); c = r['dimA'] + r['plLen']; rest = A.L - c; ce = 'a' if e == 'b' else 'b'; s_ = f'5-AB2-{29 if T_ == 432 else 30} type {T_}: the core\'s end 1\'-7" deep over {ln:g}\'-0", PL 12 x 2 its lower flange'
        o['ends'][ce].update(bf=round(rest, 5), cope_bot=round(A.d - inch(17), 5)); cl = inch(1)
        A.box(t(c), t(A.L - cl), -.5, .5, inch(17), inch(19), 'corepl', s_); A.halves(t(c - inch(back_)), t(c), 1., inch(17), inch(19), 'corepl', s_ + (', to the second stiffener' if T_ == 432 else ', slotted, lapping 2\'-0"'))
        if T_ == 432:
            for s in (6, 27):
                for k in (-1, 1): A.box(t(c - inch(s)), t(c - inch(s + .5)), k * A.tw / 2, k * A.bf / 2, A.tf, A.d - A.tf, 'stiff', s_ + '; stiffeners PL 1/2 either side of the last hole')
    if r['pl1'] and o.get('kind') != 'box' and T_ in (400, 402, 426, 427, 428, 429, 430, 431, 432, 433, 435, 455, 456, 409) and (r['plLen'] or o['no'] == 4364):
        w, th = (inch(v) for v in r['pl1']); ln = r['plLen'] or A.L; s0 = r['dimA'] if r['dimA'] is not None and T_ != 409 else (A.L - ln) / 2; s_ = f'5-AB1, type {T_}: cover plate {r["pl1"][0]:g} x {r["pl1"][1]:g} x {ln:.2f} ft, {"dim. A " + str(round(r["dimA"], 2)) + " ft from its wall end" if r["dimA"] is not None and T_ != 409 else "centred on the beam"}'
        hw = w / 2; cuts = [(s0, s0 + ln, -hw, hw)]
        if o.get('fcuts') and o['no'] == 5097:                       # 20-AB-7 Det. A: the plate cut with the flange
            f = o['fcuts'][0]; tt = f['t0']; cuts = [(s0, tt, -hw, hw), (tt, s0 + ln, -hw if f['l'] > 0 else -f['keep'], hw if f['l'] < 0 else f['keep'])] if s0 < tt < s0 + ln else cuts
        for a_, b_, l0, l1 in cuts:
            A.box(t(a_), t(b_), l0, l1, A.d, A.d + th, 'cover', s_)
            if T_ in (435, 455, 402) or o['no'] == 4364: A.box(t(a_), t(b_), l0, l1, -th, 0., 'cover', s_ + ', top and bottom')
