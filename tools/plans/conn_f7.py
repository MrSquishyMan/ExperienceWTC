"""The Book 6 details Floors 7 and 8 (SA-15, SA-16) bring in, v2.12.2, on top of conn_f1.py's: a hook for connections.py's build(), asked first; what it does not know goes on to conn_f1's.
Read on the page images: docs/readings/f7_8_details.md.  The joints of several members (the core girders' splices, the columns' brackets under them, the wall trusses, the bridging) are in f7_8_joints.py."""
import re
import connections, conn_f1, conn_b2
from conn_f1 import FR, SPL
IN = 1 / 12
# the reactions SA-15's rows name that no level had: Table I-A's friction values (A325 in double shear: 3/4" 13.25 k, 7/8" 18.0 k, 1" 23.6 k a bolt); the angles as KIPN's (ASSUMED)
KIPN = {'13.3K': (1, .75, 5 / 16), '28.0K': (3, .75, 5 / 16), '28.3K': (3, .75, 5 / 16), '29.8K': (3, .75, 5 / 16), '35.3K': (3, .75, 5 / 16), '39.6K': (3, .75, 5 / 16), '50.0K': (3, .875, 3 / 8), '66.7K': (4, .875, 3 / 8), '68.7K': (4, .875, 3 / 8),
        '84.3K': (5, .875, 3 / 8), '99.6K': (6, .875, 3 / 8), '131.5K': (6, 1.0, 7 / 16)}
connections.KIPN.update(KIPN); connections.KIPS = connections.KIPS + tuple(k for k in KIPN if k not in connections.KIPS)
SPL['406S'] = (*SPL['406'][:9], False, SPL['406'][10].split('; on top')[0] + '; on top the 1/4" shear plate (6-AB7-2) makes the splice'); SPL.update({'430A': (2, 7, 20.5, .875, .5, True, 3, 1.125, .625, True, '6-AB2-81 detail 430A: PL P 1/2 each side of the web, K 14 - 7/8" in 2 rows @ 3", PL Q 5/8 on both flanges (shimmed), L 6 - 1 1/8" @ 3" each side, 5" across the joint'),
            '418A': (1, 3, 9, .875, .375, True, 3, .875, .625, True, '6-AB2-85 detail 418A: PL P 3/8 each side of the web, K 3 - 7/8" in one row, PL Q 5/8 on both flanges, L 6 - 7/8" @ 3" each side')})
conn_b2.PASS['220I'] = dict(tp=.5, tq=.5, A=16, one=True, kb=((-3, 0, 3), 'far', .75), ang=(7, 4, 3 / 8, 6), kt=((-1.5, 1.5), 'near', .75),
                            src='6-AB1-27.3 / 27.5 detail 220I: P 1/2 (one, at the beam\'s end), Q 1/2, A 1\'-4", K 3 - 3/4" @ 3", top L7 x 4 x 3/8 (6" long, ASSUMED), L 2 - 3/4"')
connections.PLANX.update({'235C': (2, .75), '335B': (2, .75), '812C': (4, .875), '812D': (4, .875), '812E': (4, .875)})
# whose joint f7_8_joints.py builds: detail -> the kinds of end (None: every one)
LATER = {k: None for k in ('814B', '378C', '463A', '463B', '261A', '271A', '390A', '419A', '449A', '279A', '208B', '217B', '338F', '294B', '337B', '282A', '247A', 'DD', 'MM', '812G')}
LATER.update({'272A': ('splice',), '234B': ('splice',), '812C': None, '812D': None, '812E': None, '335E': ('beam',), '307H': ('beam',)})
later = []           # (member, end, detail): f7_8_joints.py strikes off what it builds

def make(extra):
    f1 = conn_f1.make(extra)
    def hook(n, i, m, end, det, e, fr, tag, src0):
        d, bf, tf, tw = n.dims(m); T = m['top']; B = T - d * IN; S = lambda txt: f'{src0}: {txt}'
        def sd2(q, a, b): return sorted((q * a, q * b))
        if det == 'R' and m.get('kind') == 'chan' and e['to'] == 'beam':          # 6-AB3-11: the bridging channels between the floor beams
            gd = n.girder_of(m, end); q = m.get('back', 1); t = 5 / 16; em = T - 2 * IN; src = f'{src0[:src0.index(",")]}: 6-AB3-11 detail R: L 6 x 3 1/2 x 5/16 x 0\'-3" on the beam\'s web, on the back of the channel\'s web between its flanges, 2 - 5/8" A307 in the channel\'s web'
            z0, z1 = sd2(q, tw / 2, tw / 2 + 3.5); aw = -abs(fr.F - (gd['m']['a'][fr.ax] - fr.sg * gd['tw'] / 2 * IN)) / IN; lg = 3.25 if abs(fr.lat + 93.3988) < .01 and 10 < min(m['a'][1], m['b'][1]) < 17 else 3.5; z0, z1 = sd2(q, tw / 2, tw / 2 + lg); fr.box(aw, aw + t, z0, z1, T - 3.6 * IN, T - .6 * IN, src, tag + ':angle'); z0, z1 = sd2(q, tw / 2, tw / 2 + t); fr.box(aw + t, aw + 6, z0, z1, T - 3.6 * IN, T - .6 * IN, src, tag + ':angle')
            for a in (2.1, 4.35): fr.bolt(a, 0, em, 's', -q * tw / 2, q * (tw / 2 + t), .625, src)
            return True
        kind = e.get('to')
        if kind == 'splice':                                                       # the splice at 103'-7" whose number the plan gives, the ends' own details being the columns' beside it
            k = re.search(r'\((\d{3}[A-Z]?)\)$', e.get('what') or '')
            if k and k[1] in SPL and det not in SPL: return f1(n, i, m, end, '406S' if k[1] == '406' and m['top'] < 390 else k[1], e, fr, tag, src0)
        if det in LATER and (LATER[det] is None or kind in LATER[det]): later.append((m['no'], end, det)); return True
        def std(nr, db, t, txt, **k):
            pl = n.PLANOF.get((i, end)); pl = pl if pl and pl['k'] >= 2 else None
            n.web_angles(fr, m, end, nr, t, k.pop('lb', 3.5), k.pop('lo', 4), db, S(txt), tag, gird=n.girder_of(m, end), plan=pl, **k); return True
        if kind == 'beam':
            if det == '303A': return std(3, .75, 5 / 16, '6-AB1-110 detail 303A: std. conn. 26.5 K, 2 L 4 x 3 1/2 x 5/16, 3 - 3/4" @ 3"')
            if det == '17.4K':                                                     # 1167, 4691: 7" from the louvre post, the deeper beam's own angle (103A) on that side: one angle, away from it
                g_ = n.girder_of(m, end); gm = g_['m'] if g_ else {}; k_ = 0 if gm and abs(gm['b'][0] - gm['a'][0]) > abs(gm['b'][1] - gm['a'][1]) else 1; q_ = next((q for q, s_ in (('a', 'left'), ('b', 'right')) if gm and (gm.get('sched') or {}).get(s_) == '103A' and abs(gm[q][k_] - m[end][k_]) < 1), None)
                if q_: return std(2, .75, 5 / 16, '6-AB1-1: std. conn. 17.4 K; one angle, the other side taken by 103A\'s at the louvre post (ASSUMED)', one=1 if m[end][k_] > gm[q_][k_] else -1)
            if det == '103A':                                                      # beside the louvre post: one angle, on the side away from it
                n.web_angles(fr, m, end, 2, 5 / 16, 4, 4, 1., S('6-AB2-4 detail 103A: 1 L 4 x 4 x 5/16 x 0\'-8", welded to this beam, 2 - 1"'), tag, gird=n.girder_of(m, end), one=-1, Lmax=8); return True
            if det == '503A':                                                      # its one angle on the side of the span: the deeper beam ends just past the post
                g_ = n.girder_of(m, end); gm = g_['m']; k_ = 0 if abs(gm['b'][0] - gm['a'][0]) > abs(gm['b'][1] - gm['a'][1]) else 1
                n.web_angles(fr, m, end, 3, 7 / 16, 4, 4, 1., S('6-AB2-153 detail 503A: L 4 x 4 x 7/16 on this beam (welded), 3 - 1" @ 3" through the deeper beam\'s web'), tag, gird=g_, one=1 if (gm['a'][k_] + gm['b'][k_]) / 2 > m[end][k_] else -1); return True
            if det == '20-AB-16 B': return std(2, .75, 5 / 16, 'Book 20 20-AB-16 Det. B: "std. bolted conn." (25K), 2 L 4 x 3 1/2 x 5/16, 2 - 3/4"', Lmax=4.75)
            if det == '272A': return std(6, .875, 3 / 8, '6-AB1-77 detail 272A (section b-b): "std. connection 108 K", 2 L 4 x 3 1/2 x 3/8, 6 - 7/8" @ 3"')
            if det == '335B': return std(2, .75, 5 / 16, '6-AB1-142.1 / 142.2 detail 335B: angles W 2 L 4 x 3 1/2 x 5/16 x 0\'-6", N 2 - 3/4" @ 3" ea. leg', Lmax=6)
            if det in ('234B', '170F'):
                deep = det == '234B'
                n.tab(fr, m, end, dict(n=4, p=3, t=.5 if deep else 7 / 16, d=.875 if deep else .75, a=2.5, cols=2), S('6-AB1-41.2 detail 234B (section a-a): PL 1/2 welded to the girder, 8 - 7/8"' if deep else '6-AB2-73 / 73.1 detail 170F: PL P 7/16 welded to the girder\'s web, K 8 - 3/4" @ 3" in two lines 3" apart'), tag); return True
        return f1(n, i, m, end, det, e, fr, tag, src0)
    return hook
