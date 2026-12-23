"""The Book 6 details Floor 9 (SA-17) brings in, v2.13.2, on top of conn_f7.py's: asked first; what it does not know goes on.  Only what is a beam's own end is here (its angles, a splice, a seat beside a column);
the joints of several members are in f9_joints.py.  Read on the page images: docs/readings/f9_details.md."""
import re
import connections, conn_b2, conn_f1, conn_f7
from conn_f1 import SPL
IN = 1 / 12
# the reactions no level had: Table I-A's friction values as conn_f7's (3/4" 13.25 k a bolt in double shear, 7/8" 18.0, 1" 23.6, 1 1/8" 29.8); the angles as KIPN's (ASSUMED)
KIPN = {'28.5K': (3, .75, 5 / 16), '30.6K': (3, .75, 5 / 16), '164.0K': (7, 1.0, 7 / 16)}
connections.KIPN.update(KIPN); connections.KIPS = connections.KIPS + tuple(k for k in KIPN if k not in connections.KIPS)
P2 = lambda n, k: f'6-AB2-81 detail {n}: PL P 1/2 each side of the web, K 6 - 7/8" @ 3", PL Q 1/2 on both flanges (shimmed), L 6 - 7/8" @ 3" each side, 5" across the joint'
SPL.update({'401A': (2, 3, 9, .875, .5, True, 3, .875, .5, True, P2('401A', 0)), '402A': (2, 3, 9, .875, .5, True, 3, .875, .5, True, P2('402A', 0))})
conn_b2.PASS['205F'] = dict(tp=.625, tq=1., A=12, kb=((-4, 0, 4), 'both', .75), ang=(6, 3.5, 5 / 16, 6), kt=((-1.5, 1.5), 'near', .75),
                            src='6-AB1-9.1 / 9.2 detail 205F: P 5/8 (two), Q 1, A 1\'-0", K 6 - 3/4" @ 4", top L6 x 3 1/2 x 5/16 x 0\'-6", L 2 - 3/4"')
connections.PLANX.update({'473A': (4, .75), '482A': (4, .75), '482C': (7, .75), '235F': (2, .75), '216A': (2, .75), '307J': (3, .75), '310B': (3, .75)})
BSTD = {'20B15': (2, .75, 5 / 16, 1, 15), '20B20': (2, .75, 5 / 16, 1, 20), '20B50': (4, .75, 5 / 16, 1, 50), '20B90': (5, .875, 3 / 8, 1, 90), '20D150': (4, 1., 7 / 16, 2, 150)}      # rows, bolts, angles, lines
ASTD = {'20A15': (False, 3.5, 3 / 8, 6., 4.), '20A20': (False, 3.5, 3 / 8, 6., 4.), '20A90': (True, 7., .5, 8., 15.), '20A200': (True, 9., .75, 12., 21.)}                                      # stiffened, out, thick, wide, deep
LATER = {'202D', '251A', '251B', '251C', '317A', '317B', '419A', '433A', '435B', '335C', '335G', '335M', '307J', '310B', '274A', '282A', '208C', '287E', '201A', '216A', '214A', '105A', '105D', '296A', '247A', '220K', '458B', '467C',
         '152', '153', '155', '157', '158', '163A', 'DD', '20-AB-10 A', '20-AB-10 B'}

def make(extra):
    f7 = conn_f7.make(extra); f1 = conn_f1.make(extra)
    def hook(n, i, m, end, det, e, fr, tag, src0):
        d, bf, tf, tw = n.dims(m); T = m['top']; S = lambda txt: f'{src0}: {txt}'; kind = e.get('to')
        def std(nr, db, t, txt, **k):
            pl = n.PLANOF.get((i, end)); pl = k.pop('plan', None) or (pl if pl and pl['k'] >= 2 else None)
            n.web_angles(fr, m, end, nr, t, k.pop('lb', 3.5), k.pop('lo', 4), db, S(txt), tag, gird=n.girder_of(m, end), plan=pl, **k); return True
        k_ = re.search(r'\((\d{3}[A-Z]?)\)$', e.get('what') or '') if kind == 'splice' else None
        if det == '205F':
            f1(n, i, m, end, det, e, fr, tag, src0); return f7(n, i, m, end, k_[1], e, fr, tag, src0)
        if det in ('235C', '235F') and kind == 'beam' and (pc := n.passed_column(fr, m, end)):      # beside a column: the seat 4 1/2" in from its FAR edge (section d-d; plan a-a), six bolts in each flange
            cid, gap, sd, alo, ahi = pc; F_ = det == '235F'; tp, A = (.625, 16) if F_ else (.5, 12); B = T - d * IN; g = n.gage(bf) / 2; src = S(f'6-AB1-42 / 42.1 detail {det}: P {"5/8" if F_ else "1/2"}, Q, R 5/8, B {"1-4" if F_ else "1-0"}", K 6 - 3/4" each flange (4", then 3"); at its end L 4 x 4 x 5/16, 2 - 3/4", on the side away from the column (at {cid})'.replace('1-', '1\'-')); s0, s1 = sorted((sd * gap, -sd * bf / 2)); a0, a1 = ahi - 11, ahi - 1
            fr.box(a0, a1, s0, s1, B - .625 * IN, B, src, tag + ':seatPL'); fr.box(a0, a1, s0, s1, T, T + .625 * IN, src, tag + ':topPL'); fr.box(ahi - 4.5 - tp / 2, ahi - 4.5 + tp / 2, s0, s1, B - (A + .625) * IN, B - .625 * IN, src, tag + ':stiffener')
            for a in (ahi - 2.5, ahi - 6.5, ahi - 9.5):
                for s_ in (-g, g): fr.bolt(a, s_, None, 'e', B - .625 * IN, B + tf * IN, .75, src); fr.bolt(a, s_, None, 'e', T + .625 * IN, T - tf * IN, .75, src)
            pl = n.PLANOF.get((i, end)); n.web_angles(fr, m, end, 2, 5 / 16, 4, 4, .75, src, tag, gird=n.girder_of(m, end), single=-sd, plan=pl if pl and pl['k'] >= 2 else None); return True
        if det == '26.5K' and m['shape'] == '12WF27': return std(2, .75, 5 / 16, '6-AB3-10 detail M: std. conn. 26.5 K, one angle, on the side away from the trusses\' gusset, as the sheet draws it', one=-1 if m['a'][0] > 0 else 1)
        if kind == 'beam' and m['shape'].startswith('24WF') and det in connections.KIPN and abs(abs(m['a'][0]) - 23.3333) < .05:
            nr, db, t = connections.KIPN[det]; return std(nr, db, t, connections.kip_name(det) + '; one angle, on the side away from the box bracket at the column, whose own angle\'s bolts take the other side (ASSUMED)', one=1 if m['a'][0] < 0 else -1)
        if det == '26.5K' and m['shape'] == '12B16.5' and abs(abs(m[end][1]) - 93.35) < .2: return std(2, .75, 5 / 16, 'std. conn. 26.5 K, one angle, back to back with the 12WF27\'s: the trusses\' gusset M takes the other side (ASSUMED)', one=-1 if m['a'][0] > 0 else 1)
        if m['no'] == 537 and end == 'a': return std(2, .75, 5 / 16, 'std. conn. 26.5 K: one angle, the side away from 6951, whose box stands 5 1/2" off behind the web (ASSUMED)', one=1)
        if kind == 'beam' and det == '216A': return std(2, .75, 5 / 16, '6-AB1-23 detail 216A: "std. connection 26.5 K", 2 L 4 x 3 1/2 x 5/16, 2 - 3/4" @ 3"')
        if kind == 'beam' and det == '307J': return std(3, .75, 5 / 16, '6-AB1-114.4 detail 307J: "std. conn. 39.8 k", 2 L 4 x 3 1/2 x 5/16, 3 - 3/4" @ 3"')
        if kind == 'beam' and det == '310B': return std(3, .75, 5 / 16, '6-AB1-117.1 / 117.2 detail 310B: angles V 2 L 4 x 3 1/2 x 5/16, K, L 3 - 3/4" @ 3" ea. leg')
        if det == '335G' and kind == 'beam': return std(2, .75, 5 / 16, '6-AB1-142.2 / 142.3 detail 335G: angles W 2 L 4 x 3 1/2 x 5/16 x 0\'-6", N 2 - 3/4" @ 3" ea. leg', Lmax=6)
        if det == '335M' and kind == 'beam': return std(4, .75, 5 / 16, '6-AB1-142.9 detail 335M: "std. conn. 53.0 K", 2 L 4 x 3 1/2 x 5/16, 3/4" @ 3"')
        sc = -m.get('back', 1) * (bf / 2 - tw / 2) if m.get('kind') == 'chan' else 0.      # a channel's flanges' middle, off its web
        if det in BSTD and kind in ('beam', 'col'):                                 # Book 20: two angles, bolted to the added beam's web, welded to what it meets
            nr, db, t, cols, k_ = BSTD[det]; lo, hi = n.web_zone(m, end); L = 3 * (nr - 1) + 2.5; em = (lo + hi) / 2; lb = 4. if cols == 1 else 6.5; sheet = '20-AB-8.1 detail D: "std. connection for 150 K with slotted holes"' if cols == 2 else f'20-AB-16 detail B ({k_}K)'
            src = S(f'Book 20 {sheet}: 2 L {lb:g} x 3 x {conn_f1.FR(t)}, {nr * cols} - {conn_f1.FR(db)}" in the web, welded to {"the column" if kind == "col" else "the beam it meets"} (Table I-A\'s bolts for {k_} kips: ASSUMED)')
            for q in (-1, 1): fr.box(0, t, *sorted((q * tw / 2, q * (tw / 2 + 3))), em - L / 2 * IN, em + L / 2 * IN, src, tag + ':angle'); fr.box(t, lb, *sorted((q * tw / 2, q * (tw / 2 + t))), em - L / 2 * IN, em + L / 2 * IN, src, tag + ':angle')
            for a in (2.4, 5.2)[:cols]:
                for el in n.rows(nr, 3, em): fr.bolt(a, 0, el, 's', -tw / 2 - t, tw / 2 + t, db, src)
            return True
        if det in ASTD and kind == 'col':                                           # Book 20: a welded seat and a top angle, no bolts
            stiff, w_, t, wide, A = ASTD[det]; B = T - d * IN; k_ = det[3:]; txt = f'Book 20 20-AB-16 detail A ({k_}K), ' + (f'stiffened seat: PL {conn_f1.FR(t)} x {w_:g} on PL {conn_f1.FR(t)} x {w_:g} x {A:g}"' if stiff else f'unstiffened seat: L {A:g} x {w_:g} x {conn_f1.FR(t)} x 0\'-6"') + ', a top angle L 4 x 3 x 1/4 x 0\'-4", all welded (the sizes ASSUMED from the AISC tables)'; src = S(txt)
            fr.box(0, w_, sc - wide / 2, sc + wide / 2, B - t * IN, B, src, tag + ':seat')
            if stiff: fr.box(0, w_, sc - t / 2, sc + t / 2, B - (t + A) * IN, B - t * IN, src, tag + ':stiffener')
            else: fr.box(0, t, sc - wide / 2, sc + wide / 2, B - A * IN, B - t * IN, src, tag + ':seat')
            h = min(2., bf / 2); fr.box(0, 3, sc - h, sc + h, T, T + .25 * IN, src, tag + ':topL'); fr.box(0, .25, sc - h, sc + h, T + .25 * IN, T + 4 * IN, src, tag + ':topL'); return True
        if det == '254D' and m['no'] == 1892: conn_f7.later.append((m['no'], end, det)); return True
        if det in LATER:
            conn_f7.later.append((m['no'], end, det))
            if k_ and k_[1] in SPL: f7(n, i, m, end, '406S' if k_[1] == '406' else k_[1], e, fr, tag, src0)          # (406: on top the 1/4" shear plate makes the splice)
            return True
        if det == 'T' and kind == 'beam':                                          # 6-AB3-11: as R, the two tops level: the angle under the other beam's flange and fillet
            gd = n.girder_of(m, end); q = m.get('back', 1); t = 5 / 16; src = f'{src0[:src0.index(",")]}: 6-AB3-11 detail T: L 6 x 3 1/2 x 5/16 x 0\'-3" on the beam\'s web under its flange, on the back of the channel\'s web, 2 - 5/8" A307 in the channel\'s web'
            aw = -abs(fr.F - (gd['m']['a'][fr.ax] - fr.sg * gd['tw'] / 2 * IN)) / IN; y1 = max(.95, n.K.get(gd['m']['shape'], .8) + .05); sd = lambda a, b: sorted((q * a, q * b))
            fr.box(aw, aw + t, *sd(tw / 2, tw / 2 + 3.5), T - (y1 + 3) * IN, T - y1 * IN, src, tag + ':angle'); fr.box(aw + t, aw + 6, *sd(tw / 2, tw / 2 + t), T - (y1 + 3) * IN, T - y1 * IN, src, tag + ':angle')
            for a in (2.1, 4.35): fr.bolt(a, 0, T - 2.2 * IN, 's', -q * tw / 2, q * (tw / 2 + t), .625, src)
            return True
        if kind == 'beam':
            if det in ('237A', '237B'):
                if m['shape'] == '27WF145': return std(7, 1.125, .5, f'6-AB1-44 detail {det}: "std. conn. 198 K", 2 L 4 x 3 1/2 x 1/2, 7 - 1 1/8" @ 3" (Table I-A)')
                return std(7, .75, 5 / 16, f'6-AB1-44 / 44.2 detail {det}: angles A 2 L 4 x 3 1/2 x 5/16 x 1\'-8 1/2", N 7 - 3/4" @ 3" ea. leg')
            if det == '473A':
                if m['shape'] == '24WF84': return std(4, .75, 3 / 8, '6-AB2-124 detail 473A: 1 L 4 x 3 1/2 x 3/8 x 0\'-11 1/2", 4 - 3/4" @ 3" ea. leg', one=1)
                return std(4, .75, 5 / 16, '6-AB2-124 detail 473A: "std. conn. 53.0 K", 2 L 4 x 3 1/2 x 5/16, 4 - 3/4" @ 3"')
            if det in ('482A', '482C'):
                if m['shape'] == '24WF84':
                    pl = dict(n.PLANOF[(i, end)]); k = {}
                    if pl['n'] == 7:                                                    # four of the longer beam's seven rows, the upper ones
                        lo, hi = pl['lo'], pl['hi']; pl.update(n=4, lo=(lo + hi) / 2 + 1.5 * IN - 6.5 * IN, hi=(lo + hi) / 2 + 1.5 * IN + 6.5 * IN)
                    return std(4, .75, 3 / 8, f'6-AB2-133 detail {det}: 2 L 4 x 3 1/2 x 3/8 x 0\'-11 1/2" on the shorter beam, 4 - 3/4" @ 3" ea. leg', plan=pl)
                return std(*((4, .75, 5 / 16, '6-AB2-133 detail 482A: "std. conn. 53.0 K", 2 L 4 x 3 1/2 x 5/16, 4 - 3/4" @ 3"') if det == '482A' else (7, .75, 5 / 16, '6-AB2-133 detail 482C: "std. conn. 92.8 K", 2 L 4 x 3 1/2 x 5/16, 7 - 3/4" @ 3"')))
        return f7(n, i, m, end, det, e, fr, tag, src0)
    return hook
