"""The Book 6 details B1 (SA-7) brings in, v2.8.2, on top of B2's (conn_b2.py, asked for what this file does not know).  A hook for
tools/plans/connections.py's build(): hook(ns, i, m, end, det, e, fr, tag, src0) -> True when it built the end, None to leave it to build() itself.
In an end's frame a = inches from the end back into the beam, s = inches across (+ world), e = El.

Read on the page images (WTCI-20 / 21 / 22 / 38 / 40, pages in docs/readings/b1_sources.md):
  205A / B, 220G, 307D, 310C (6-AB1-9.2, 27.3 / 27.5, 114.1 / 114.2, 117.1 / 117.2)  the beam passing the column's end: rows in conn_b2.PASS
  206B, 247C, 372B (6-AB1-11, 53, 179)  the box beams' ends: conn_b2's, with their own sizes
  254B / C (6-AB1-59 / 59.1)  the box beam between two beams held 9" off the column's centre line (their flanges run on 3" past the web's cut): PL Q
        1/2 across both beams top and bottom, PL S 1/2 in the column's recess, PL R beside the box, PL P under the column's side plates
  294A (101 / 101.1), 331A (138), 337A (144)  the 700 line at 702, 703, 706 and 707: a box or a wide-flange at the column's end and the 12WF120s on it
  359A (166)  the 24I on its seat at the column's side and the (+4) 18WF cut to stand on it
  370G (177 / 177.2)  as 370F with PL T on top at the far end, bolts N and O
  409A (6-AB2-82; the bolts as 19-A-901 draws them), 170C (6-AB2-73), 472G / L (6-AB2-123 / 123.1, L as 19-A-910 revised it)
  759, 760A / B, 761A, 771B (6-AB1-256, 250, 257, 260)  the wall columns' ends
  20-AB-16 Det. A / B (Book 20)  the pipe shaft's channels, 35K"""
import conn_b2
IN = 1 / 12

conn_b2.PASS.update({
    '205A': dict(tp=1., tq=1., A=16, kb=((-2, 2), 'both', .75), ang=(6, 3.5, 5 / 16, 6), kt=((-1.5, 1.5), 'near', .75), src='6-AB1-9 / 9.2 detail 205A: P 1, Q 1, A 1\'-4", K 4 - 3/4" @ 4", top L6 x 3 1/2 x 5/16 x 0\'-6", L 2 - 3/4"'),
    '205B': dict(tp=1., tq=1., A=16, kb=((-4, 0, 4), 'both', .875), ang=(6, 3.5, 5 / 16, 6), kt=((-1.5, 1.5), 'near', .75), src='6-AB1-9 / 9.2 detail 205B: P 1, Q 1, A 1\'-4", K 6 - 7/8" @ 4", top L6 x 3 1/2 x 5/16 x 0\'-6", L 2 - 3/4"'),
    '220G': dict(tp=3 / 8, tq=.625, A=16, one=True, kb=((-3, 0, 3), 'near', .75), ang=(4, 4, 5 / 16, 6), kt=((-1.5, 1.5), 'near', .75),
                 src='6-AB1-27.3 / 27.5 detail 220G: P 3/8 (one, at the beam\'s end), Q 5/8, A 1\'-4", K 3 - 3/4" @ 3" (the near side), top L4 x 4 x 5/16 (6" long, ASSUMED), L 2 - 3/4"'),
    '307D': dict(tp=.625, tq=.625, A=14, pe=1., kb=((-4.5, -1.5, 1.5, 4.5), 'both', .75), tr=5 / 16, kt=((-4.5, -1.5, 1.5, 4.5), 'both', .75), S=5 / 16,
                 src='6-AB1-114.2 / 114.1 detail 307D: P 5/8 (1" in from the column\'s edges), Q 5/8, R 5/16 (top, shimmed), S / U 5/16 (3" out from the column\'s end plate), A 1\'-2", L 8 - 3/4" @ 3" top and bottom'),
    '310C': dict(tp=.75, tq=.75, A=14, pe=1., Pw=8, kb=((-4.5, -1.5, 1.5, 4.5), 'both', .75), tr=3 / 8, kt=((-4.5, -1.5, 1.5, 4.5), 'both', .75), S=3 / 8,
                 src='6-AB1-117.2 / 117.1 detail 310C: S 3/4, T 8 x 3/4 (two), R 3/8 (top, shimmed), Q 1/2 and U 3/8 (3" out from the column\'s end plate; both built 3/8"), A 1\'-2", P 8 - 3/4" @ 3" top and bottom'),
})


def make(extra):
    piece = extra['piece']; b2 = conn_b2.make(extra); spl = set(); done = set()

    def hook(n, i, m, end, det, e, fr, tag, src0):
        C = n.CB; dims, gage, rows = n.dims, n.gage, n.rows
        d, bf, tf, tw = dims(m); T = m['top']; B = T - d * IN; g = gage(bf); kind = e['to']
        S = lambda txt: f'{src0}: {txt}'
        wax = 0 if fr.ax == 0 else 2                  # the world axis along the beam

        def bolts(aa, ss, top, plate, db, src, low=None):
            for a in aa:
                for s in ss:
                    if top: fr.bolt(a, s, None, 'e', T + plate * IN, T - tf * IN, db, src)
                    else: fr.bolt(a, s, None, 'e', (B if low is None else low) - plate * IN, B + tf * IN, db, src)

        def upright(pts, s0, s1, src, tg):
            """a plate standing along the beam, its outline (a inches, El), s0 .. s1 across (a sloped end, a tapered stiffener)"""
            q = [(fr.w(a * IN, 0)[fr.ax], el) for a, el in pts]; l0, l1 = sorted((fr.lat + s0 * IN, fr.lat + s1 * IN))
            us, es = [v[0] for v in q], [v[1] for v in q]; lo, hi = [0, min(es), 0], [0, max(es), 0]
            lo[wax], hi[wax], lo[2 - wax], hi[2 - wax] = min(us), max(us), l0, l1
            n.parts.append(dict(lo=[round(v, 5) for v in lo], hi=[round(v, 5) for v in hi], up=2 - wax, poly=[[round(u, 5), round(el, 5)] for u, el in q], g=fr.g, src=src, tag=tg))

        def angles(nr, p, t, Lb, Lo, db, H, al, src, af=0.0, sides=(-1, 1), em=None, gd=None, L_line=2.5):
            """angles (Lb along the web, Lo out along the support, t thick, H high) from the support's face at a = af; nr rows @ p, bolts at the
            lines `al` (inches off the face) through the web; gd: bolted through that girder's web, one line L_line out each side"""
            lo, hi = n.web_zone(m, end)
            if gd: lo, hi = max(lo, gd['lo']), min(hi, gd['hi'])
            em = em if em is not None else (lo + hi) / 2; e0, e1 = em - H / 2 * IN, em + H / 2 * IN
            for q in sides:
                a_ = lambda v0, v1: sorted((q * v0, q * v1))
                s0, s1 = a_(tw / 2, tw / 2 + Lo); fr.box(af, af + t, s0, s1, e0, e1, src, tag + ':angle')
                s0, s1 = a_(tw / 2, tw / 2 + t); fr.box(af + t, af + Lb, s0, s1, e0, e1, src, tag + ':angle')
            c0 = -tw / 2 - (t if -1 in sides else 0); c1 = tw / 2 + (t if 1 in sides else 0)
            for el in rows(nr, p, em):
                for a in al: fr.bolt(af + a, 0, el, 's', c0, c1, db, src)
                if gd:
                    for q in sides: fr.bolt(af, q * (tw / 2 + L_line), el, 'a', af + t, af - gd['tw'], db, src)
            return em

        def girder_face():
            """the girder's web face as this end's a (0, or negative when the end is held off it), and the girder"""
            gd = n.girder_of(m, end); gm = gd['m']; gax = n.axis(gm); gl = gm['a'][1 - gax] + (fr.lat - gm['a'][gax]) * gd.get('slope', 0.0)
            return min(0., fr.sg * (fr.F - (gl - fr.sg * gd['tw'] / 2 * IN)) / IN), gd

        def framing_low(cid_near):
            """the lowest bottom flange of the members meeting at this one's end near a column (the seat runs level under them all)"""
            return min([B] + [o['top'] - dims(o)[0] * IN for o in n.members for oe in ('a', 'b') if o.get('shape') and o is not m and n.axis(o) != fr.ax
                              and abs(o[oe][1 - fr.ax] - fr.lat) < 1.2 and abs(o[oe][fr.ax] - fr.F) < 2.0 and o['ends'][oe].get('to') in ('box', 'beam', 'beside') and o['ends'][oe].get('id') in (m['no'], cid_near)])

        # ---------------------------------------------------------------- 254B / C: the box between the two beams at the column's end
        if det[:3] == '254' and kind == 'beside':
            c = C[e['id']]; hb = c['sx'] / 2 / IN; off = abs(m[end][0] - c['x']) / IN      # the flanges' end off the column's centre line
            ed = hb - off; bx = 16.0; low = min(B, T - bx * IN); fill = (B - low) / IN      # the box's bottom is a little lower: a fill under this flange
            src = S(f'6-AB1-59 / 59.1 detail {det}: PL P 3/8 (A 1\'-0") under the column\'s side plate, K 4 - 1" + L 2 - 1" each flange through PL Q (3" in from the column\'s edge, then 5", 3")')
            gap = (abs(c['z'] - fr.lat) - c['sz'] / 2) / IN; sd = 1 if c['z'] > fr.lat else -1
            s0, s1 = sorted((sd * gap, -sd * (bf / 2 + 0.05))); fr.box(ed - .4375, ed - .0625, s0, s1, low - 12.5 * IN, low - .5 * IN, src, tag + ':stiffener')
            if fill > 1e-3: fr.box(0, ed + 6.25, -bf / 2, bf / 2, low, B, src + f'; a fill {fill:.2f}" under the flange (the box\'s bottom is lower)', tag + ':fill')
            ln = (-g / 2, g / 2); bolts((ed - 3, ed + 2, ed + 5), ln, False, .5, 1., src, low); bolts((ed - 3, ed + 2, ed + 5), ln, True, .5, 1., src)
            return True
        if det[:3] == '254' and kind == 'col':
            cid = e['id']; c = C[cid]; p = piece(cid); W = p['W1'] / 2 - .75; h = bf / 2; hb = c['sx'] / 2 / IN; o0 = (c['x'] - fr.lat) / IN
            bm = [(o, oe) for o in n.members for oe in ('a', 'b') if o['ends'][oe].get('to') == 'beside' and o['ends'][oe].get('id') == cid and (o.get('sched') or {}).get('left' if oe == 'a' else 'right') == det]
            o, oe = bm[0]; al = abs(o[oe][1] - fr.F) / IN; bw = dims(o)[1]; ends = sorted((q[k][0] - fr.lat) / IN for q, k in bm)
            tr = .75 if det == '254B' else .625
            src = S(f'6-AB1-59 / 59.1 detail {det}: PL Q 1/2 across both beams and the box, top and bottom, C.P. to the column; PL S 1/2 over / under it in the column\'s recess, 3" out; PL R 4 x {"3/4" if tr == .75 else "5/8"} x 1\'-2" each side of the box; 2 - 3/4" erection bolts through 3/8" lugs')
            q0, q1, a1 = o0 - hb - 6.25, o0 + hb + 6.25, al + bw / 2 + .05
            for s_, e0, e1, tg in (('Q', B - .5 * IN, B, ':seatPL'), ('Q', T, T + .5 * IN, ':topPL')): fr.box(1.5, a1, q0, q1, e0, e1, src, tag + tg)
            for e0, e1 in ((B - 1. * IN, B - .5 * IN), (T + .5 * IN, T + 1. * IN)): fr.box(0, 3, o0 - W, o0 + W, e0, e1, src, tag + ':S')
            em = (T + B) / 2
            for q in (-1, 1):
                s0, s1 = sorted((q * h, q * (h + tr))); fr.box(0, 4, s0, s1, em - 7 * IN, em + 7 * IN, src, tag + ':R')
                lim = min(3., (ends[1] if q > 0 else -ends[0]) - .25 - h)         # the lug beside the box, short of the beam's flange
                s0, s1 = sorted((q * h, q * (h + lim))); fr.box(al - 1.5, al + 1.5, s0, s1, B, B + .375 * IN, src, tag + ':lug')
                fr.bolt(al, q * (h + max(lim / 2, .95)), None, 'e', B - .5 * IN, B + .375 * IN, .75, src)
            return True
        if det == '111N' and kind == 'col':
            # 3120 at 703: its line runs 2" inside the column's corner: the seat and the top plate slide in to end on the face, clear of the box beam beside it
            c = C[e['id']]; lo, hi = ((c['z'] - c['sz'] / 2 - fr.lat) / IN + .1, (c['z'] + c['sz'] / 2 - fr.lat) / IN - .1) if fr.ax == 0 else (-99, 99); mid = min(max(0., lo + 2.5), hi - 2.5)
            src = S('6-AB2-13.3 / 13.4 detail 111N: seat L8 x 4 x 1 x 0\'-5", PL R 3/8 on the top flange (shimmed), K / L 4 - 3/4" @ 3" each flange' + (f'; both moved {abs(mid):.2f}" along the face to stay on it (ASSUMED)' if abs(mid) > .05 else ''))
            fr.box(0, 8, mid - 2.5, mid + 2.5, B - 1 * IN, B, src, tag + ':seat'); fr.box(0, 1, mid - 2.5, mid + 2.5, B - 4 * IN, B - 1 * IN, src, tag + ':seat')
            fr.box(0, 8, mid - 2.5, mid + 2.5, T, T + .375 * IN, src, tag + ':topPL')
            bolts((3., 6.), (-g / 2, g / 2), False, 1., .75, src); bolts((3., 6.), (-g / 2, g / 2), True, .375, .75, src)
            return True
        # ---------------------------------------------------------------- 294A / 331A / 337A: the 700 line at its columns
        if det == '294A' and kind == 'col':
            cid = e['id']; low = framing_low(cid); h = bf / 2
            src = S('6-AB1-101 / 101.1 detail 294A: PL Q 1 (C 0\'-7" each side, B 0\'-6" out) on PL P 1 (A 1\'-8", tapered) at the column\'s end plate; angles S 2L4 x 4 x 5/16 x 0\'-6" at the box\'s sides (the leg along it 2 3/4", clear of angles R)')
            fr.box(0, 6, -7, 7, low - 1 * IN, low, src + '; under the box and the two 12WF120s beside it', tag + ':seatPL')
            if B - low > 1e-4: fr.box(0, 6, -h, h, low, B, src + f'; a fill {(B - low) / IN:.2f}" under the box (the 12WF120s are deeper)', tag + ':fill')
            upright([(0, low - 1 * IN), (6, low - 1 * IN), (1, low - 20 * IN), (0, low - 20 * IN)], -.5, .5, src, tag + ':stiffener')
            for q in (-1, 1):
                s0, s1 = sorted((q * h, q * (h + 4))); fr.box(0, 5 / 16, s0, s1, T - 7.5 * IN, T - 1.5 * IN, src, tag + ':angleS')
                s0, s1 = sorted((q * h, q * (h + 5 / 16))); fr.box(5 / 16, 2.75, s0, s1, T - 7.5 * IN, T - 1.5 * IN, src, tag + ':angleS')
            return True
        if det == '294A' and kind == 'box':
            src = S('6-AB1-101 / 101.1 detail 294A (a beam on the box): angles R 2L6 x 4 x 1 x 0\'-9 3/4" welded 7/8 to the box, K 6 - 7/8" @ 3" (two lines)')
            angles(3, 3, 1., 6, 4, .875, 9.75, (2.1, 5.), src, af=-.5); return True
        if det == '331A' and kind == 'col':
            cid = e['id']; c = C[cid]; p = piece(cid); low = framing_low(cid); h = bf / 2; x0, x1 = (c['x'] - c['sx'] / 2 - fr.lat) / IN, (c['x'] + c['sx'] / 2 - fr.lat) / IN
            src = S('6-AB1-138 detail 331A: PL 3/4 top and bottom under / over the box and the 12WF120 beside it, C.P. to the column, 6" past it onto the beam (8 1/2" out, scaled); PL 3 x 3/4 on top at the end plate; stiffeners 1" and 7/16", 1\'-3" deep, at the column\'s side plates')
            fr.box(0, 8.5, x0 - 6, x1 + .25, low - .75 * IN, low, src, tag + ':seatPL'); fr.box(0, 8.5, x0 - 6, x1 + .25, T, T + .75 * IN, src, tag + ':topPL')
            if B - low > 1e-4: fr.box(0, 8.5, -h, h, low, B, src + f'; a fill {(B - low) / IN:.2f}" under the box (the 12WF120 is deeper)', tag + ':fill')
            w = p['W1'] / 2 - .75; cc = (x0 + x1) / 2; fr.box(-1.5, 1.5, cc - w, cc + w, T + .75 * IN, T + 1.5 * IN, src, tag + ':S')
            for s, t in ((x0 + 1.25, 1.), (x1 - 1.25, 7 / 16)): fr.box(0, 8.5, s - t / 2, s + t / 2, low - 15.75 * IN, low - .75 * IN, src, tag + ':stiffener')
            return True
        if det == '331A' and kind == 'box':
            bx = next(n.members[j] for j in n.by_no[e['id']]); cid = next(bx['ends'][k]['id'] for k in 'ab' if (bx['sched'] or {}).get('left' if k == 'a' else 'right') == '331A'); c = C[cid]
            a = abs(m[end][0] - (c['x'] - c['sx'] / 2)) / IN - 1.25           # the 1" stiffener
            src = S('6-AB1-138 detail 331A (the beam beside the box): 6 - 1 1/8" through the bottom PL 3/4, 2 1/2" each side of the 1" stiffener and 3" on (its top flange welded 1/2 to the top PL); the column\'s face is 1 3/4" off the beam\'s line, so its three on that side stand beside the others on the far side (ASSUMED)')
            far = 1 if c['z'] < fr.lat else -1; low = B
            for a_, ss in ((a - 5.5, (far * 2.4, far * 5.)), (a - 2.5, (far * 2.4, far * 5.)), (a + 2.5, (far * 2.4, far * 5.))):
                for s in ss: fr.bolt(a_, s, None, 'e', low - .75 * IN, B + tf * IN, 1.125, src)
            return True
        if det == '337A' and kind == 'col':
            cid = e['id']; c = C[cid]; p = piece(cid); low = framing_low(cid); x0, x1 = (c['x'] - c['sx'] / 2 - fr.lat) / IN, (c['x'] + c['sx'] / 2 - fr.lat) / IN
            src = S('6-AB1-144 detail 337A: PL 3/4 seat across the column\'s width under this beam and the 12WF120 beside it (11" out, scaled) on stiffeners 5/8" and 1", 1\'-2" deep; PL 5/8 on top (shimmed), 4 - 7/8" each flange, 2 1/2" off the face and 3" on')
            fr.box(0, 11, min(x0 - .5, -bf / 2 - .25), x1 + 1, low - .75 * IN, low, src, tag + ':seatPL')
            if B - low > 1e-4: fr.box(0, 11, -bf / 2, bf / 2, low, B, src + f'; a fill {(B - low) / IN:.2f}" under this beam (the 12WF120 is deeper)', tag + ':fill')
            for s, t in ((x0 + p['T2'] - 1, .625), (x1 - 1.5, 1.)): fr.box(0, 10.5, s - t / 2, s + t / 2, low - 14.75 * IN, low - .75 * IN, src, tag + ':stiffener')
            fr.box(0, 6.75, -bf / 2, bf / 2, T, T + .625 * IN, src, tag + ':topPL')
            # (v2.8.5: 2 1/2" apart, their second pair short of the 12WF120's web, 5 3/4" out)
            bolts((2., 4.5), (-g / 2, g / 2), False, .75, .875, src, low); bolts((2., 4.5), (-g / 2, g / 2), True, .625, .875, src)
            return True
        if det == '337A' and kind == 'beam':
            gm = n.girder_of(m, end)['m']; cid = next(gm['ends'][k]['id'] for k in 'ab' if (gm['sched'] or {}).get('left' if k == 'a' else 'right') == '337A'); c = C[cid]
            aw, gd = girder_face(); sd = 1 if c['z'] > fr.lat else -1; gap = (abs(c['z'] - fr.lat) - c['sz'] / 2) / IN; ae = abs(c['x'] + c['sx'] / 2 - fr.F) / IN
            src = S('6-AB1-144 detail 337A (the beam into the north-south one\'s web): L4 x 3 1/2 x 5/8 x 0\'-9", 3 - 1 1/8" each leg; 4 - 3/4" through the seat PL 3/4; L4 x 4 x 5/16 x 0\'-6" on top at the column\'s side plate, 2 - 3/4" @ 3"')
            angles(3, 3, .625, 3.5, 4, 1.125, 9, (2.25,), src, af=aw, sides=(-sd,), gd=gd, L_line=2.8)
            bolts((ae - 6.75, ae - 3.5), (-g / 2, g / 2), False, .75, .75, src)
            n.top_face_angle(fr, m, sd, gap, ae - 1.5, 4, 4, 5 / 16, 6, .75, 2, src, tag)
            return True
        # ---------------------------------------------------------------- 359A: the 24I at the column's side, the (+4) beam standing on it
        if det == '359A' and kind == 'beside':
            cid = e['id']; c = C[cid]; p = piece(cid); wd = c['sx'] / IN; sd = 1 if c['z'] > fr.lat else -1; gap = (abs(c['z'] - fr.lat) - c['sz'] / 2) / IN
            src = S('6-AB1-166 detail 359A: PL 1 seat the column\'s width along on two PL 1 stiffeners 1\'-4" deep at its side plates, C.P. to the column, 6 - 3/4" in the bottom flange; L4 x 4 x 3/8 on top (5 1/2" long, ASSUMED), 2 - 3/4", shimmed; 1/2" stiffeners each side of the web under the beam above')
            s0, s1 = sorted((sd * gap, -sd * (bf / 2 + .75))); fr.box(0, wd, s0, s1, B - 1 * IN, B, src, tag + ':seatPL')
            for a in (p['T2'] / 2, wd - p['T2'] / 2): fr.box(a - .5, a + .5, s0, s1, B - 17 * IN, B - 1 * IN, src, tag + ':stiffener')
            bolts((wd / 2 - 3, wd / 2, wd / 2 + 3), (-g / 2, g / 2), False, 1., .75, src)
            n.top_face_angle(fr, m, sd, gap, 3., 4, 4, 3 / 8, 5.5, .75, 2, src, tag)
            up = next(o for o in n.members for k in 'ab' if o['ends'][k].get('over') == m['no'] and o['ends'][k].get('id') == cid)
            n.stiffeners(fr, m, abs(up['a'][0] - fr.F) / IN, .5, src, tag)
            return True
        if det == '359A' and kind == 'col':
            cid = e['id']; g2 = n.members[e['oi']]; gd2, gbf, gtf, gtw = dims(g2); zg = abs(g2['a'][1] - fr.F) / IN; e0 = g2['top']; cut = e['bf'] / IN; c = C[cid]
            src = S('6-AB1-166 detail 359A (the beam above): cut to stand on the 24I\'s top flange, PL 8 1/2 x 11/16 x 1\'-8" on the cut\'s edge, let over the web past it; PL 3/8 x 1\'-8" on the web each side; 4 - 3/4" into the flange below; L4 x 4 x 3/8 on top, 2 - 3/4"')
            fr.box(0, cut, -4.25, 4.25, e0, e0 + 11 / 16 * IN, src, tag + ':cutPL')
            k = n.K.get(m['shape'], tf + .5)
            for q in (-1, 1):
                s0, s1 = sorted((q * tw / 2, q * 4.25)); fr.box(cut, 20, s0, s1, e0, e0 + 11 / 16 * IN, src, tag + ':cutPL')
                s0, s1 = sorted((q * tw / 2, q * (tw / 2 + .375))); fr.box(.25, 20, s0, s1, e0 + 11 / 16 * IN, T - k * IN, src, tag + ':webPL')
            for a in (zg - gage(gbf) / 2, zg + gage(gbf) / 2):
                for s in (-2.75, 2.75): fr.bolt(a, s, None, 'e', e0 + 11 / 16 * IN, e0 - gtf * IN, .75, src)
            n.top_angle(fr, m, (4, 4, 3 / 8, 5.5), src, tag, ((c['x'] - c['sx'] / 2 - fr.lat) / IN + .25, (c['x'] + c['sx'] / 2 - fr.lat) / IN - .25))
            return True
        # ---------------------------------------------------------------- 370G: the beam along the column's side
        if det == '370G':
            cid, gap, sd, alo, ahi = n.passed_column(fr, m, end); alo = max(alo, 0.)
            src = S(f'6-AB1-177 / 177.2 detail 370G: at the far end PL R 1 (C 1\'-8") on PL S 3/4 (A 1\'-2", 5" in), K 4 - 1" and O 6 - 1", PL T 1 on top (D 1\'-6"), N 10 - 1" @ 3"; at this end PL U 1 (B 0\'-9") on PL V 3/4, M 4 - 3/4", angle Q 6 x 4 x 5/16 x 0\'-6" on top, L 2 - 3/4" (at {cid})')
            ln = (-g / 2, g / 2)
            n.face_seat(fr, m, sd, gap, ahi - 20, ahi, 1., ahi - 5, .75, 15, src, tag); bolts([ahi - v for v in (2, 8, 11, 14, 17)], ln, False, 1., 1., src)
            n.face_seat(fr, m, sd, gap, alo, alo + 9, 1., alo + 5, .75, 15, src, tag); bolts((alo + 2, alo + 8), ln, False, 1., .75, src)
            s0, s1 = sorted((sd * gap, -sd * (bf / 2 + .25))); fr.box(ahi - 18, ahi, s0, s1, T, T + 1 * IN, src, tag + ':topPL'); bolts([ahi - 2 - 3 * k for k in range(5)], ln, True, 1., 1., src)
            n.top_face_angle(fr, m, sd, gap, alo + 3, 6, 4, 5 / 16, 6, .75, 2, src, tag)
            return True
        # ---------------------------------------------------------------- the beams framing in on a passing beam at the column (307D, 310C)
        if det in ('307D', '310C') and kind == 'beam':
            aw, gd = girder_face(); gm = gd['m']; _, gbf, gtf, gtw = dims(gm); pl = n.PLANOF.get((i, end)); pl = pl if pl and pl['k'] >= 2 else None
            P = conn_b2.PASS[det]; near = min(C.values(), key=lambda c: abs(c['x'] - fr.lat) + abs(c['z'] - gm['a'][1 - n.axis(gm)])); hw = near['sx'] / 2 / IN; off = (near['x'] - fr.lat) / IN
            nm, nb = (4, .875) if det == '307D' else (6, .875)
            src = S('6-AB1-114.2 / 114.1 detail 307D (the beam framing in): angles V 2L4 x 3 1/2 x 5/16 x 0\'-9", N 3 - 3/4" @ 3"; PL R 5/16 runs on over it, M 4 - 7/8" @ 3"' if det == '307D' else
                    '6-AB1-117.2 / 117.1 detail 310C (the beam framing in): angles V 2L4 x 3 1/2 x 5/16, K / L 3 - 3/4" @ 3"; PL R 3/8 runs on over it, N 6 - 7/8" @ 3"')
            n.web_angles(fr, m, end, 3, 5 / 16, 3.5, 4, .75, src, tag, gird=gd, Lmax=9, plan=pl)
            a0 = -gtw / 2 + gbf / 2 + .75; r1 = a0 + 1.75; aa = [r1 + 3 * k for k in range(nm // 2)]; end_ = aa[-1] + 1.5
            fr.poly([(a0, off - hw), (a0, off + hw), (r1, bf / 2 + .5), (r1, -bf / 2 - .5)], T, T + P['tr'] * IN, src, tag + ':topPL')
            fr.box(r1, end_, -bf / 2 - .5, bf / 2 + .5, T, T + P['tr'] * IN, src, tag + ':topPL'); bolts(aa, (-g / 2, g / 2), True, P['tr'], nb, src)
            return True
        # ---------------------------------------------------------------- splices and the girders' webs
        if det == '409A':
            for j, o in enumerate(n.members):
                if j == i or n.axis(o) != fr.ax: continue
                for oe in 'ab':
                    if abs(o[oe][fr.ax] - m[end][fr.ax]) > .02 or abs(o[oe][1 - fr.ax] - fr.lat) > .02: continue
                    key = (min(i, j), round(m[end][fr.ax], 2))
                    if key in spl: return True
                    spl.add(key); src = f'{m["no"]} / {o["no"]}: 6-AB2-82 detail 409A: PL P 1/2 each side of the web, K 12 - 1" each side of the joint in two lines (6 rows @ 3", as 19-A-901 draws them)'
                    lo, hi = n.web_zone(m, end); em = (lo + hi) / 2
                    for q in (-1, 1): s0, s1 = sorted((q * tw / 2, q * (tw / 2 + .5))); fr.box(-6.25, 6.25, s0, s1, em - 9 * IN, em + 9 * IN, src, tag + ':splice')
                    for a in (-4.75, -1.75, 1.75, 4.75):
                        for el in rows(6, 3, em): fr.bolt(a, 0, el, 's', -tw / 2 - .5, tw / 2 + .5, 1., src)
                    return True
            n.notes.append(f'{m["no"]} {end}: 409A finds no partner'); return False
        if det == '170C':
            aw, gd = girder_face()
            n.tab(fr, m, end, dict(n=3, p=3, t=3 / 8, d=.875, a=aw + 2.5, cols=2), S('6-AB2-73 / 73.1 detail 170C: PL P 3/8 welded to the girder\'s web, K 6 - 7/8" @ 3" in two lines 3" apart, the beam coped'), tag, a_from=aw)
            return True
        if det in ('472G', '472L') and kind == 'beam':
            # the PL 1/2 on the cut's edge, let over the web: from the web's end to 6" past the cut; the angles are build()'s (BIG472)
            aw, gd = girder_face(); gm = gd['m']; ec = T - e['cope_top']; cut = e['tf'] / IN
            src = S(f'6-AB2-123{".1" if det == "472L" else ""} detail {det}: PL 1/2 on the edge of the cut, let over the web, to 6" past it (8" wide; both ASSUMED: drawn, not dimensioned)')
            for q in (-1, 1): s0, s1 = sorted((q * tw / 2, q * 4)); fr.box(.1, cut + 6, s0, s1, ec - .5 * IN, ec, src, tag + ':cutPL')
            if det == '472L':
                _, gbf, gtf, gtw = dims(gm); e0 = gm['top']; pb, pt, pw = 7.995, .433, .288; a1 = cut; at = 3.5 - gtw / 2; ab = -(gtw / 2 + 4)
                src = S('19-A-910 (Book 19, a revision after fabrication): a piece of 8WF31 welded to the cut end of the beam\'s upper part, its bottom flange on the girder\'s top flange to 4" past the web line, its top flange to 3 1/2" short of it, the end sloped between; 3/8" stiffeners both sides, 2 - 3/4"')
                fr.box(at, a1, -pb / 2, pb / 2, T - pt * IN, T, src, tag + ':8WF31'); fr.box(ab, a1, -pb / 2, pb / 2, e0, e0 + pt * IN, src, tag + ':8WF31')
                upright([(a1, e0 + pt * IN), (a1, T - pt * IN), (at, T - pt * IN), (ab + .5, e0 + pt * IN)], -pw / 2, pw / 2, src, tag + ':8WF31')
                for q in (-1, 1): s0, s1 = sorted((q * pw / 2, q * pb / 2)); fr.box(4.2, 4.575, s0, s1, e0 + pt * IN, T - pt * IN, src, tag + ':stiffener')
                for s in (-2.75, 2.75): fr.bolt(-gtw / 2 - 2.5, s, None, 'e', e0 + pt * IN, e0 - gtf * IN, .75, src)
            return None
        # ---------------------------------------------------------------- the wall columns' ends
        if det == '759' and kind == 'col':
            angles(2, 3, .375, 5, 3.5, 1., 6, (2.5,), S('6-AB1-256 detail 759: L5 x 3 1/2 x 3/8 x 0\'-6" welded 5/16 to the column, K 2 - 1" @ 3" (slotted 1 1/2" in the angle)'), sides=(1,)); return True
        if det in ('760A', '760B', '761A') and kind == 'col':
            sp = n.TAB['752A' if det == '760A' else '752B'] if det[:3] == '760' else dict(t=.687, n=2, p=3, d=1., a=1.5, cols=2)
            txt = {'760A': '6-AB1-250 detail 760A: PL P 3/4 welded C.P. to the column, K 4 - 1" (two lines 3" apart, 1 1/2" off the face), slotted holes in P',
                   '760B': '6-AB1-250 detail 760B: PL P 3/4 welded C.P. to the column, K 6 - 1 1/8" (two lines 3" apart, 1 1/2" off the face), slotted holes in P',
                   '761A': '6-AB1-257 detail 761A: a piece of 12I50 welded 5/16 to the column, K 4 - 1" through its web (slotted); built as its web (0.687"), the piece\'s flanges not built (ASSUMED, as 761B)'}[det]
            o = m['b' if end == 'a' else 'a']; ls = -fr.sg * (o[1 - fr.ax] - m[end][1 - fr.ax]) / (o[fr.ax] - m[end][fr.ax])
            if abs(ls) < 1e-4: n.tab(fr, m, end, sp, S(txt), tag); return True
            # 5557 at 215, skewed: the plate lies along the web, the bolts square to it
            nr = sp['n']; H = (nr - 1) * sp['p'] + 2.5; em = sum(n.web_zone(m, end)) / 2; t = sp['t']; a1 = sp['a'] + 4.5; src = S(txt + '; the beam is skewed: the plate along its web')
            k_ = (1 + ls * ls) ** .5; fr.poly([(0, tw / 2 * k_), (a1, tw / 2 * k_ + ls * a1), (a1, (tw / 2 + t) * k_ + ls * a1), (0, (tw / 2 + t) * k_)], em - H / 2 * IN, em + H / 2 * IN, src, tag + ':plate'); n.parts[-1]['skewed'] = 1
            for a in (sp['a'], sp['a'] + 3):
                for el in rows(nr, sp['p'], em): fr.skew_bolt(a, ls, el, -tw / 2, tw / 2 + t, sp['d'], src)          # (v2.8.5: square to the web)
            return True
        if det == '771B' and kind == 'col':
            c = C[e['id']]; q = 1 if (c['x'], c['z'])[1 - fr.ax] > fr.lat else -1; em = sum(n.web_zone(m, end)) / 2
            src = S('6-AB1-260 detail 771B: PL P 3/8 C.P. to the column\'s corner, on the web\'s side toward the column, 4 - 7/8" (3" x 3")'); s0, s1 = sorted((q * tw / 2, q * (tw / 2 + .375)))
            fr.box(0, 6.25, s0, s1, em - 2.9 * IN, em + 2.9 * IN, src, tag + ':plate')
            for a in (1.75, 4.75):
                for el in rows(2, 3, em): fr.bolt(a, 0, el, 's', -q * tw / 2, q * (tw / 2 + .375), .875, src)
            return True
        # ---------------------------------------------------------------- Book 20's: the pipe shaft's channels
        if det == '20A':
            src = S('20-AB-16 Det. A, unstiffened seat, 35K: L8 x 4 x 1 x 0\'-6" welded to the column under the channel, L4 x 4 x 1/4 x 0\'-4" on top, all welded (the angles\' sizes ASSUMED: "standard AISC connections")')
            w = m.get('back', 1); lo_, hi_ = sorted((-w * bf, 0.)); mid = (lo_ + hi_) / 2 + w * tw / 2
            fr.box(0, 4, mid - 3, mid + 3, B - 1 * IN, B, src, tag + ':seat'); fr.box(0, 1, mid - 3, mid + 3, B - 8 * IN, B - 1 * IN, src, tag + ':seat')
            fr.box(0, 4, mid - 1.9, mid + 1.9, T, T + .25 * IN, src, tag + ':top'); fr.box(0, .25, mid - 1.9, mid + 1.9, T + .25 * IN, T + 4 * IN, src, tag + ':top')
            return True
        if det == '20B':
            aw, gd = girder_face(); src = S('20-AB-16 Det. B, 35K: 2 angles, each side of the web, welded to the support, the standard bolted connection (2L4 x 3 1/2 x 3/8 x 0\'-5 1/2", 2 - 7/8" @ 3": the 1966 Manual, ASSUMED)')
            angles(2, 3, .375, 3.5, 4, .875, 5.5, (2.25,), src, af=aw); return True
        return b2(n, i, m, end, det, e, fr, tag, src0)
    return hook


def shelf_angles(beams, members, parts, bolts, sh, axis, boxes):
    """SA-6 section V-V (SA-7: "for Sect. V see SA-6"): L 3 x 2 x 5/16 each side of the web, the 3" leg out 8" under the beam's top (the slab's bottom
    between the (+4) beams), "hold clear of connections": each run stops 1/2" off whatever stands in its way"""
    out = []
    for m in beams:
        i = next(k for k, o in enumerate(members) if o is m); S_ = sh(m['shape']); ax = axis(m); u0, u1 = sorted((m['a'][ax], m['b'][ax])); lat = m['a'][1 - ax]; T = m['top']; e1, e0 = T - 8 * IN, T - 10 * IN
        src = (f'{m["no"]}: SA-6 section V-V (SA-7 sends there): L 3 x 2 x 5/16 each side of the web, its 3" leg out 8" under the beam\'s top, for the slab, held clear of the connections; '
               'the 3/4" holes @ 12" 5" under the top (for the slab\'s bars) not built')
        for sd in (-1, 1):
            l0, l1 = sorted((lat + sd * S_['tw'] / 2, lat + sd * (S_['tw'] / 2 + 3 * IN))); cut = []; wx, wl = 2 * ax, 2 - 2 * ax
            for q in parts:
                if q['lo'][1] < e1 + .25 * IN and q['hi'][1] > e0 - .25 * IN and q['lo'][wl] < l1 - 1e-4 and q['hi'][wl] > l0 + 1e-4: cut.append((q['lo'][wx] - .5 * IN, q['hi'][wx] + .5 * IN))
            for b in bolts:
                if b['ax'] == wl and abs(b['p'][1 if ax == 0 else 0] - (e0 + e1) / 2) < 2 * IN and min(b['c0'], b['c1']) - IN < l1 and max(b['c0'], b['c1']) + IN > l0:
                    v = b['p'][0 if ax == 0 else 1]; cut.append((v - 1.2 * IN, v + 1.2 * IN))
            for j, q in enumerate(members):
                if j == i: continue
                Q = sh(q['shape']); qa = axis(q); hq = Q['bf'] / 2 + .5 * IN; r = [0, 0, 0, 0]
                r[qa], r[2 + qa] = sorted((q['a'][qa], q['b'][qa])); r[1 - qa], r[3 - qa] = min(q['a'][1 - qa], q['b'][1 - qa]) - hq, max(q['a'][1 - qa], q['b'][1 - qa]) + hq
                if q['top'] > e0 and q['top'] - Q['d'] < e1 and r[1 - ax] < l1 and r[3 - ax] > l0: cut.append((r[ax], r[2 + ax]))
            for r in boxes:
                if r[1 - ax] < l1 + .25 * IN and r[3 - ax] > l0 - .25 * IN: cut.append((r[ax] - .5 * IN, r[2 + ax] + .5 * IN))
            pos = u0 + IN; seg = []
            for c0, c1 in sorted(cut) + [(u1 - IN, 1e9)]:
                c0 = min(c0, u1 - IN)
                if c0 - pos > .75: seg.append((pos, c0))
                pos = max(pos, c1)
            w0, w1 = sorted((lat + sd * S_['tw'] / 2, lat + sd * (S_['tw'] / 2 + 5 / 16 * IN)))
            for s0, s1 in seg:
                for a0, a1, b0, b1 in ((l0, l1, e1 - 5 / 16 * IN, e1), (w0, w1, e0, e1 - 5 / 16 * IN)):
                    lo, hi = [0, b0, 0], [0, b1, 0]; lo[wx], hi[wx], lo[wl], hi[wl] = s0, s1, a0, a1
                    out.append(dict(lo=[round(v, 5) for v in lo], hi=[round(v, 5) for v in hi], g=f'conn:vv{i}', src=src, tag=f'conn:vv{i}'))
    return out
