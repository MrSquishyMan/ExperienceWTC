"""The Book 6 details B2 (SA-6) brings in, v2.6.4: the seats of beams passing a column, the pit beams', the box beams' and the flange splices.
A hook for tools/plans/connections.py's build(): hook(ns, i, m, end, det, e, fr, tag, src0) -> True when it built the end.  ns carries build()'s
own helpers.  In an end's frame a = inches from the end back into the beam, s = inches across (+ world), e = El.

Read on the page images (WTCI-20 / 21 / 22, pages in docs/readings/b2_sources.md):
  205C / D / E (6-AB1-9 / 9.1 / 9.2)  the beam passing the column's end: PL Q under it the column's width, PL P at each of the column's side plates, A
        deep; K @ 4" on the bottom flange about the column's centre line; L6 x 3 1/2 x 5/16 x 0'-6" (C, D) or PL R (E) on top, bolts L
  220E / F / H (6-AB1-27.2 / 27.3, schedules 27.1 / 27.5)  the same at the beam's end: one PL P, under the side plate at the beam's end
  307E (6-AB1-114.2), 310D (6-AB1-117.2, its alternate)  the same with a beam framing in on the centre line
  317A (6-AB1-124)  the beam along the column's side on a seat at each end of the column, top angles L4 x 4 x 5/16 x 0'-6"
  370D / F (6-AB1-177): see seat370 in connections.py;  350C (6-AB1-157): two beams butting at the column's centre line, a seat each
  312A (6-AB1-119)  the pit beam hung under the girder (PL 3/8, 2L4 x 3 x 5/16) and held to the column by a piece of 27WF84
  323A, 325A, 326A (6-AB1-130 / 132 / 133)  the pit beams on the columns, the 12WF27s beside them
  206A, 247E / F, 265A, 372A (6-AB1-11, 53, 70, 179)  the box beams' ends
  401B (6-AB2-81), 435A (6-AB2-90)  splices"""
import math
import connections
IN = 1 / 12

PASS = {     # tq / tp: PL Q, PL P; A; kb / kt: (offsets about the column's centre line, lines, d) bottom / top; tr: PL R; ang: top angle (on the flange, up, t, length)
    '205C': dict(tp=.5, tq=.5, A=16, kb=((-2, 2), 'both', .75), ang=(6, 3.5, 5 / 16, 6), kt=((-1.5, 1.5), 'near', .75), src='6-AB1-9 / 9.2 detail 205C: P 1/2, Q 1/2, A 1\'-4", K 4 - 3/4" @ 4", top L6 x 3 1/2 x 5/16 x 0\'-6", L 2 - 3/4"'),
    '205D': dict(tp=.5, tq=1., A=16, kb=((-4, 0, 4), 'both', .875), ang=(6, 3.5, 5 / 16, 6), kt=((-1.5, 1.5), 'near', .75), src='6-AB1-9 / 9.2 detail 205D: P 1/2, Q 1, A 1\'-4", K 6 - 7/8" @ 4", top L6 x 3 1/2 x 5/16 x 0\'-6", L 2 - 3/4"'),
    '205E': dict(tp=1., tq=1., A=16, kb=((-4, 0, 4), 'both', .875), tr=1., kt=((-4, 0, 4), 'both', .875), src='6-AB1-9.1 / 9.2 detail 205E: P 1, Q 1, R 1 (top, shimmed), A 1\'-4", K 6 - 7/8" and L 6 - 7/8" @ 4"'),
    '220E': dict(tp=3 / 8, tq=.75, A=12, one=True, kb=((-4.5, -1.5, 1.5, 4.5), 'both', .75), tr=.75, kt=((-4.5, -1.5, 1.5, 4.5), 'both', .75),
                 src='6-AB1-27.1 / 27.2 detail 220E: P 3/8 (one, at the beam\'s end), Q 3/4, R 3/4, A 1\'-0"; the plan draws 8 bolts @ 3" each flange, the schedule none: 3/4" ASSUMED'),
    '220F': dict(tp=.625, tq=1.25, A=16, one=True, kb=((-4.5, -1.5, 1.5, 4.5), 'both', 1.), tr=1.25, kt=((-4.5, -1.5, 1.5, 4.5), 'both', 1.), S=1.25,
                 src='6-AB1-27.1 / 27.2 detail 220F: P 5/8 (one, at the beam\'s end), Q 1 1/4, R 1 1/4, S 1 1/4 (into the column\'s recess, 3" over R / under Q), A 1\'-4", M 8 - 1" @ 3" each flange'),
    '220H': dict(tp=.625, tq=.75, A=16, one=True, kb=((-3, 0, 3), 'far', .75), ang=(7, 4, 3 / 8, 6), kt=((-1.5, 1.5), 'near', .75),
                 src='6-AB1-27.3 / 27.5 detail 220H: P 5/8 (one, at the beam\'s end), Q 3/4, A 1\'-4", K 3 - 3/4" @ 3", top L7 x 4 x 3/8 (6" long, ASSUMED), L 2 - 3/4"'),
    '307E': dict(tp=.625, tq=.625, A=16, kb=((-1.5, 1.5), 'far', .75), tr=5 / 16, kt=((-1.5, 1.5), 'far', .75), src='6-AB1-114.2 / 114.1 detail 307E: P 5/8, Q 5/8, R 5/16 (top, cut at the flange\'s edge: no bolts M), A 1\'-4", L 2 - 3/4" @ 3" top and bottom'),
    '310D': dict(tp=.75, tq=.75, A=14, Pw=8, kb=((-1.5, 1.5), 'both', .75), tr=5 / 16, kt=((-1.5, 1.5), 'both', .75),
                 src='6-AB1-117.2 (the alternate sheet: "beam no. 857 col. 906 elev. 284\' & beam no. 1811 col. 904") detail 310D: S 3/4, T 8 x 3/4 (two), R 5/16 (top), A 1\'-2", P 4 - 3/4" @ 3" top and bottom'),
}

def make(extra):
    piece = extra['piece']                 # column id -> its plates at this level ({} for a rolled one)
    spl_done = set()

    def hook(n, i, m, end, det, e, fr, tag, src0):
        C = n.CB; dims, gage, web_angles, rows = n.dims, n.gage, n.web_angles, n.rows
        d, bf, tf, tw = dims(m); T = m['top']; B = T - d * IN; g = gage(bf); kind = e['to']
        S = lambda txt: f'{src0}: {txt}'

        def bolts(aa, ss, top, plate, db, src):
            """through a flange and the plate on it (top) or under it"""
            for a in aa:
                for s in ss:
                    if top: fr.bolt(a, s, None, 'e', T + plate * IN, T - tf * IN, db, src)
                    else: fr.bolt(a, s, None, 'e', B - plate * IN, B + tf * IN, db, src)

        def slot(cid, s):
            """a plate at s across stands between the column's side plates (its end plate set back 1 1/2")"""
            p = piece(cid); c = C[cid]
            return fr.ax == 1 and bool(p.get('W1')) and abs((fr.lat + s * IN - c['x']) / IN) < p['W1'] / 2
        def recess(cid, s):
            """how far on past this end (inches) the column's steel stands at s across: its end plate between the side plates, else their ends"""
            c = C[cid]
            if fr.ax == 0 or not piece(cid).get('W1'): return 0.0
            lip = abs(fr.F - c['z']) / IN - c['sz'] / 2 / IN           # the end off the side plates' ends (-1 1/2": on the end plate)
            return lip + (1.5 if slot(cid, s) else 0.0)
        def flat(pts, e0, e1, src, tg):
            """an outline symmetrical about the beam, (a, half width) from the column out, as convex pieces"""
            for (a0, w0), (a1, w1) in zip(pts, pts[1:]):
                if a1 - a0 > 1e-3: fr.poly([(a0, -w0), (a0, w0), (a1, w1), (a1, -w1)], e0, e1, src, tg)

        def passing(sp, src):
            pc = n.passed_column(fr, m, end)
            if not pc: n.notes.append(f'{m["no"]} {end}: {det} finds no column beside it'); return False
            cid, gap, sd, alo, ahi = pc; p = piece(cid); src = f'{src} (at {cid})'
            alo = max(alo, 0.0); ac = (alo + ahi) / 2 if not sp.get('one') else ahi - (C[cid]['sx'] if fr.ax == 0 else C[cid]['sz']) / 2 / IN
            t2 = sp['pe'] if 'pe' in sp else (p.get('T2') or 2.0) / 2 if fr.ax == 0 else (1.5 + (p.get('T1') or 2.0) / 2)
            s0, s1 = sorted([sd * gap, -sd * (bf / 2 + 0.75)])
            fr.box(alo, ahi, s0, s1, B - sp['tq'] * IN, B, src, tag + ':seatPL')
            w0, w1 = (s0, s1) if not sp.get('Pw') else sorted([sd * gap, sd * (gap - sp['Pw'])])
            for a in ((alo + t2,) if sp.get('one') else (alo + t2, ahi - t2)):
                fr.box(a - sp['tp'] / 2, a + sp['tp'] / 2, w0, w1, B - sp['A'] * IN, B - sp['tq'] * IN, src, tag + ':stiffener')
            near, far = sd * min(g / 2, gap - 0.9), -sd * g / 2
            line = {'both': (-g / 2, g / 2), 'far': (far,), 'near': (near,)}
            o, ln, db = sp['kb']; bolts([ac + v for v in o], line[ln], False, sp['tq'], db, src)
            o, ln, db = sp['kt']
            if sp.get('tr'):
                fr.box(alo, ahi, s0, s1, T, T + sp['tr'] * IN, src, tag + ':topPL'); bolts([ac + v for v in o], line[ln], True, sp['tr'], db, src)
            else:
                # the top angle up the column's end plate where the beam crosses its end (set back 1 1/2" between the side plates), else its side
                Lh, Lv, t, L = sp['ang']; rc = 1.5 if fr.ax == 0 and p.get('W1', 0) > L else 0.0; g0 = gap + rc
                h0, h1 = sorted([sd * g0, sd * (g0 - Lh)]); v0, v1 = sorted([sd * g0, sd * (g0 - t)])
                fr.box(ac - L / 2, ac + L / 2, h0, h1, T, T + t * IN, src, tag + ':topL'); fr.box(ac - L / 2, ac + L / 2, v0, v1, T + t * IN, T + Lv * IN, src, tag + ':topL')
                lo, hi = max(g0 - Lh + connections.FINE['toe'], tw / 2 + 0.95), min(g0 - t - 0.9, bf / 2 - 0.75)
                sb = min(max(g / 2, lo), max(lo, hi)); bolts([ac + v for v in o], (sd * sb,), True, t, db, src)
            if sp.get('S'):
                w = p.get('W1', 8) / 2 - 1; q0, q1 = sorted([sd * (gap + 1.5), sd * (gap - 3)])
                fr.box(ac - w, ac + w, q0, q1, T + sp['tr'] * IN, T + (sp['tr'] + sp['S']) * IN, src, tag + ':S')
                fr.box(ac - w, ac + w, q0, q1, B - (sp['tq'] + sp['S']) * IN, B - sp['tq'] * IN, src, tag + ':S')
            return True

        def gird(): return n.girder_of(m, end)
        def std(nr=2, db=.75, t=5 / 16, txt='', **k):
            pl = n.PLANOF.get((i, end)); pl = pl if pl and pl['k'] >= 2 else None
            web_angles(fr, m, end, nr, t, 3.5, 4, db, S(txt), tag, gird=gird(), plan=k.pop('plan', pl), **k); return True

        # ---------------------------------------------------------------- the beams passing a column
        if det in PASS and kind in ('splice', 'beside'): return passing(PASS[det], S(PASS[det]['src']))
        if det == '307E' and kind == 'beam':
            return std(3, txt='6-AB1-114.2 / 114.1 detail 307E (the beam framing in): angles V 2L4 x 3 1/2 x 5/16 x 0\'-9", N 3 - 3/4" @ 3"', Lmax=9)
        if det == '310D' and kind == 'beam':
            return std(2, .875, txt='6-AB1-117.2 alternate detail 310D (the beam framing in): angles V 2L4 x 3 1/2 x 5/16, 2 - 7/8" each leg as the alternate writes (its 5/16" plates each side of the web not built: no size given)')
        if det[:3] == '370' and kind == 'beside': return n.seat370(fr, m, end, det, f'{src0}: {n.TXT370[det]}', tag)
        if det == '317A':
            pc = n.passed_column(fr, m, end)
            if not pc: n.notes.append(f'{m["no"]} {end}: 317A finds no column beside it'); return False
            cid, gap, sd, alo, ahi = pc
            src = S(f'6-AB1-124 / 124.1 detail 317A: at each end of the column PL Q 1 1/4 (B 0\'-9") on PL P 1 (A 1\'-0"), K 4 - 7/8" 2 1/2" each way of P, L4 x 4 x 5/16 x 0\'-6" on top, 2 - 3/4" @ 3" (at {cid})')
            for a0 in (alo, ahi - 9):
                n.face_seat(fr, m, sd, gap, a0, a0 + 9, 1.25, a0 + 4.5, 1., 12, src, tag); bolts((a0 + 2, a0 + 7), (-g / 2, g / 2), False, 1.25, .875, src)
                n.top_face_angle(fr, m, sd, gap, a0 + 4.5, max(4, gap - tw / 2 - 1.5 + 0.0) if gap > 6.5 else 4, 4, 5 / 16, 6, .75, 2, src, tag)
            return True
        if det == '350C' and kind == 'beside':
            pc = n.passed_column(fr, m, end); cid, gap, sd, alo, ahi = pc
            src = S(f'6-AB1-157 / 157.2 detail 350C: at the column\'s end PL 1/2 seat on PL 1/2 (A 1\'-0", 3 1/2" in from the edge), 6 - 3/4" (2" + 2" about it, then 3"), L6 x 4 x 5/16 x 0\'-6" on top, 2 - 3/4" (at {cid})')
            n.face_seat(fr, m, sd, gap, ahi - 10, ahi, .5, ahi - 3.5, .5, 12, src, tag)
            bolts((ahi - 1.5, ahi - 5.5, ahi - 8.5), (-g / 2, g / 2), False, .5, .75, src)
            n.top_face_angle(fr, m, sd, gap, ahi - 3.5, 6, 4, 5 / 16, 6, .75, 2, src, tag)
            for j, o in enumerate(n.members):
                if j == i or n.axis(o) != fr.ax: continue
                for oe in ('a', 'b'):
                    if o['ends'][oe].get('id') == cid and o['ends'][oe]['to'] == 'beside' and abs(o[oe][fr.ax] - m[end][fr.ax]) < .1 and abs(o[oe][1 - fr.ax] - fr.lat) < .05 and (min(i, j), cid) not in spl_done:
                        spl_done.add((min(i, j), cid))
                        n.splice(fr, m, end, o, oe, dict(n=3, p=3, t=3 / 8, d=.75), sd, f'{m["no"]} / {o["no"]} at {cid}: 6-AB1-157 / 157.2 detail 350C: PL P 3/8 across the butt, K 3 - 3/4" @ 3" each side', tag)
            return True
        # ---------------------------------------------------------------- splices
        if kind == 'splice' and det in ('401B', '435A', '445A'):
            for j, o in enumerate(n.members):
                if j == i or n.axis(o) != fr.ax: continue
                for oe in ('a', 'b'):
                    if abs(o[oe][fr.ax] - m[end][fr.ax]) > .02 or abs(o[oe][1 - fr.ax] - fr.lat) > .02: continue
                    key = (min(i, j), round(m[end][fr.ax], 2))
                    if key in spl_done: return True
                    spl_done.add(key); h = f'{m["no"]} / {o["no"]}: '
                    if det == '445A': n.splice(fr, m, end, o, oe, dict(n.SPLICE['445A'], g8=5.0), 1, h + n.SPLICE['445A']['src'], tag)
                    elif det == '435A': n.splice(fr, m, end, o, oe, dict(t=3 / 8, n=3, p=3, d=.75, both=True, L=6., H=9., ab=1.75), 1, h + '6-AB2-90 / 90.1 detail 435A: PL P 6 x 3/8 x 0\'-9" each side of the web, K 3 - 3/4" A325 @ 3" each side of the joint, 1 3/4" off it', tag)
                    else:
                        src = h + '6-AB2-81 detail 401B: PL P 1/2 each side of the web, K 6 - 7/8" in 2 rows @ 3" each side; PL Q 1/2 on both flanges (shimmed), L 6 - 7/8" @ 3" each side, 5" across the joint'
                        d2, bf2, tf2, tw2 = dims(o); tT, bB = max(T, o['top']), min(B, o['top'] - d2 * IN); ww = min(bf, bf2); gg = gage(ww)
                        for el0, el1 in ((tT, tT + .5 * IN), (bB - .5 * IN, bB)): fr.box(-10, 10, -ww / 2, ww / 2, el0, el1, src, tag + ':flangePL')
                        lo, hi = n.web_zone(m, end); lo2, hi2 = n.web_zone(o, oe); em = (max(lo, lo2) + min(hi, hi2)) / 2; tm = max(tw, tw2) / 2
                        for q in (-1, 1): s0, s1 = sorted([q * tm, q * (tm + .5)]); fr.box(-7, 7, s0, s1, em - 4.5 * IN, em + 4.5 * IN, src, tag + ':splice')
                        for q, tT_, bB_, tfq in ((1, T, B, tf), (-1, o['top'], o['top'] - d2 * IN, tf2)):
                            for k in range(3):
                                for s in (-gg / 2, gg / 2):
                                    fr.bolt(q * (2.5 + 3 * k), s, None, 'e', tT + .5 * IN, tT_ - tfq * IN, .875, src); fr.bolt(q * (2.5 + 3 * k), s, None, 'e', bB - .5 * IN, bB_ + tfq * IN, .875, src)
                            for a in (2., 5.):
                                for el in rows(3, 3, em): fr.bolt(q * a, 0, el, 's', -tm - .5, tm + .5, .875, src)
                    return True
            n.notes.append(f'{m["no"]} {end}: {det} finds no partner'); return False
        # ---------------------------------------------------------------- the pit beams
        if det == '325A' and kind == 'pass':
            cid = e['id']; c = C[cid]; sd = e['cut']['side']; ctr = (c['x'], c['z'])[1 - fr.ax]; half = (c['sx'] if fr.ax == 1 else c['sz']) / 2
            gap = (abs(ctr - fr.lat) - half) / IN; a = 6.0       # P: 4" in from the column's corner, 6" from the beam's end
            src = S(f'6-AB1-132 detail 325A: beside {cid}\'s corner, PL 1 seat (10", to the beam\'s end) on PL 1 stiffener 1\'-4" deep, 2 - 1" 2 1/2" each way of it; L7 x 4 x 3/8 on top, 2 - 3/4" 2" each way; 1/2" stiffener in the web over the seat')
            out = -sd * bf / 2; s0, s1 = sorted([sd * gap, out]); fr.box(0, 10, s0, s1, B - 1 * IN, B, src, tag + ':seatPL'); fr.box(a - .5, a + .5, s0, s1, B - 16 * IN, B - 1 * IN, src, tag + ':stiffener')
            bolts((a - 2.5, a + 2.5), (-sd * g / 2,), False, 1., 1., src)
            # the top angle: its 4" leg up the column's face, its 7" leg out over the flange; 7" long (drawn), the bolts outside the web
            t = 3 / 8; h0, h1 = sorted([sd * gap, sd * (gap - 7)]); v0, v1 = sorted([sd * gap, sd * (gap - t)])
            fr.box(a - 3, a + 4, h0, h1, T, T + t * IN, src, tag + ':topL'); fr.box(a - 3, a + 4, v0, v1, T + t * IN, T + 4 * IN, src, tag + ':topL')
            sb = min(g / 2, 7 - gap - 1.0); bolts((a - 2, a + 2), (-sd * max(sb, tw / 2 + 1.4),), True, t, .75, src)
            k = n.K.get(m['shape'], tf + .5); r = k - tf; q = -sd
            for q0, q1, e0, e1 in ((tw / 2 + r, bf / 2, B + tf * IN, T - tf * IN), (tw / 2, tw / 2 + r, B + k * IN, T - k * IN)):
                s0, s1 = sorted([q * q0, q * q1]); fr.box(a - .25, a + .25, s0, s1, e0, e1, src, tag + ':stiffenerW')
            return True
        if det in ('325A', '323A') and kind == 'beam':
            return std(2, txt=f'6-AB1-{"132" if det == "325A" else "130"} detail {det}: "Std. conn. 26.5K" into the pit beam (2L4 x 3 1/2 x 5/16, 2 rows 3/4" A325 @ 3")')
        if det == '323A' and kind == 'col':
            cid = e['id']; src = S(f'6-AB1-130 detail 323A: PL 1 seat on PL 7 x 1, 1\'-4" deep, 2 - 7/8"; L6 x 4 x 3/8 on top, 2 - 3/4"; a 5/8" stiffener in the web over the seat, on the side away from the beam framing in (at {cid})')
            rc = recess(cid, 0.0); fr.box(0, 8.4, -bf / 2, bf / 2, B - 1 * IN, B, src, tag + ':seatPL'); fr.box(-rc, 7, -.5, .5, B - 16 * IN, B - 1 * IN, src, tag + ':stiffener')
            bolts((6.3,), (-g / 2, g / 2), False, 1., .875, src)
            fr.box(0, 6, -3, 3, T, T + 3 / 8 * IN, src, tag + ':top'); fr.box(0, 3 / 8, -3, 3, T + 3 / 8 * IN, T + 4 * IN, src, tag + ':top'); bolts((2.8,), (-2, 2), True, 3 / 8, .75, src)      # (its bolts column-side of the stiffener, section b-b)
            k = n.K.get(m['shape'], tf + .5); r = k - tf
            q = next((-1 if o['b' if oe == 'a' else 'a'][1 - fr.ax] > fr.lat else 1) for o in n.members for oe in ('a', 'b')
                     if n.axis(o) != fr.ax and o['ends'][oe].get('id') == m['no'] and o['ends'][oe].get('to') == 'beam' and abs(o[oe][fr.ax] - fr.F) < 1)
            for q0, q1, e0, e1 in ((tw / 2 + r, bf / 2, B + tf * IN, T - tf * IN), (tw / 2, tw / 2 + r, B + k * IN, T - k * IN)):
                s0, s1 = sorted([q * q0, q * q1]); fr.box(3.86 - .3125, 3.86 + .3125, s0, s1, e0, e1, src, tag + ':stiffenerW')      # (on the line of the beam's web framing in)
            return True
        if det == '326A' and kind == 'col':
            cid = e['id']; src = S(f'6-AB1-133 detail 326A: PL 3/4 seat on PL 3/4 stiffener 1\'-4" deep (9" / 8 1/2" out, scaled), 4 - 3/4"; L6 x 4 x 3/8 x 0\'-5 1/2" on top, 2 - 3/4" (at {cid})')
            rc = recess(cid, 0.0); fr.box(0, 9, -bf / 2 - .5, bf / 2 + .5, B - .75 * IN, B, src, tag + ':seatPL'); fr.box(-rc, 8.5, -.375, .375, B - 16 * IN, B - .75 * IN, src, tag + ':stiffener')
            bolts((3., 6.), (-g / 2, g / 2), False, .75, .75, src)
            # (the top angle stands on the column's end plate, set back between its side plates)
            p = piece(cid); c = C[cid]; w = p.get('W1', 12) / 2 - .0625; cc = (c['x'] - fr.lat) / IN; s0, s1 = max(-2.75, cc - w), min(2.75, cc + w); t = 3 / 8
            fr.box(-rc, 6 - rc, s0, s1, T, T + t * IN, src, tag + ':topL'); fr.box(-rc, t - rc, s0, s1, T + t * IN, T + 4 * IN, src, tag + ':topL')
            bolts((4.25 - rc,), [v for v in (-1.75, 1.75) if s0 + .6 <= v <= s1 - .6], True, t, .75, src)
            return True
        if det == '326A' and kind == 'beam':
            # the 12WF27 beside the pit beam, on its own seat on the column's side plate's end
            gm = gird()['m']; ge = min(('a', 'b'), key=lambda k: abs(gm[k][1 - fr.ax] - fr.lat)); cid = gm['ends'][ge]['id']; c = C[cid]; p = piece(cid)
            sd = 1 if c['z'] > fr.lat else -1; gap = (abs(c['z'] - fr.lat) - c['sz'] / 2) / IN
            # the side plate on this beam's side: its centre, as a from this end
            plc = c['x'] - fr.sg * (p['B'] / 2 - p['T2'] / 2) * IN; a = (fr.F - plc) * fr.sg / IN
            src = S(f'6-AB1-133 detail 326A (the beam beside the pit beam): PL 3/8 seat on PL 3/8 stiffener 8" deep at {cid}\'s side plate, 2 - 3/4" 2 1/2" each way of it; L5 x 3 x 5/16 x 0\'-5 1/2" on top, 2 - 3/4"; 3/8" stiffener in the web')
            s0, s1 = sorted([sd * gap, -sd * (bf / 2 + .5)]); a0 = max(0.25, a - 4)
            fr.box(a0, a + 4, s0, s1, B - 3 / 8 * IN, B, src, tag + ':seatPL'); fr.box(a - 3 / 16, a + 3 / 16, s0, s1, B - 8 * IN, B - 3 / 8 * IN, src, tag + ':stiffener')
            bolts([v for v in (a - 2.5, a + 2.5) if v > a0 + .6], (-sd * g / 2,), False, 3 / 8, .75, src)
            t = 5 / 16; h0, h1 = sorted([sd * gap, sd * (gap - 5)]); v0, v1 = sorted([sd * gap, sd * (gap - t)]); l0 = max(a0, a - 2.75)
            fr.box(l0, l0 + 5.5, h0, h1, T, T + t * IN, src, tag + ':topL'); fr.box(l0, l0 + 5.5, v0, v1, T + t * IN, T + 3 * IN, src, tag + ':topL')
            bolts((l0 + 1.25, l0 + 4.25), (sd * min(max(g / 2, tw / 2 + .95), gap - t - .8),), True, t, .75, src)
            k = n.K.get(m['shape'], tf + .5); r = k - tf
            for q0, q1, e0, e1 in ((tw / 2 + r, bf / 2, B + tf * IN, T - tf * IN), (tw / 2, tw / 2 + r, B + k * IN, T - k * IN)):
                s0, s1 = sorted([sd * q0, sd * q1]); fr.box(a - 3 / 16, a + 3 / 16, s0, s1, e0, e1, src, tag + ':stiffenerW')
            return True
        if det == '312A':
            gs = [q for j in n.by_no[e['id']] for q in (n.members[j],) if n.axis(q) != fr.ax and min(q['a'][1 - fr.ax], q['b'][1 - fr.ax]) - .1 <= fr.lat <= max(q['a'][1 - fr.ax], q['b'][1 - fr.ax]) + .1]
            q = min(gs, key=lambda q: abs(q['a'][fr.ax] - fr.F)); gd, gbf, gtf, gtw = dims(q); gB = q['top'] - gd * IN
            src = S(f'6-AB1-119 / 119.1 detail 312A: hung under {q["no"]}: PL 3/8 welded on the top flange, 2L4 x 3 x 5/16 at its head, K 4 - 3/4" through the girder\'s bottom flange')
            fr.box(0, gbf, -3 / 16, 3 / 16, T, gB, src, tag + ':hangPL')
            for sd in (-1, 1):
                s0, s1 = sorted([sd * 3 / 16, sd * (3 / 16 + 4)]); v0, v1 = sorted([sd * 3 / 16, sd * .5])
                fr.box(0, gbf, s0, s1, gB - 5 / 16 * IN, gB, src, tag + ':hangL'); fr.box(0, gbf, v0, v1, gB - 3 * IN, gB - 5 / 16 * IN, src, tag + ':hangL')
                for a in (gbf / 2 - gage(gbf) / 2, gbf / 2 + gage(gbf) / 2): fr.bolt(a, sd * 2.5, None, 'e', gB - 5 / 16 * IN, gB + gtf * IN, .75, src)
            # the bracket: a piece of 27WF84 (26.69 x 9.963, tf 0.636, tw 0.463) from the column's side at its far end plate to the web
            pc = n.passed_column(fr, m, end)
            if not pc: n.notes.append(f'{m["no"]} {end}: 312A finds no column beside it'); return True
            cid, gap, sd, alo, ahi = pc; p = piece(cid); a = ahi - 1.5 - p.get('T1', 3) / 2; top = T - 1.5 * IN; bot = top - 26.69 * IN
            src = S(f'6-AB1-119 / 119.1 detail 312A: a piece of 27WF84 welded to {cid}\'s side at its end plate, 1 1/2" under the beam\'s top, angles S 2L4 x 3 1/2 x 5/16 on the beam\'s web, L 8 - 7/8" @ 3" each leg')
            s0, s1 = sorted([sd * gap, sd * (tw / 2 + .5)])
            fr.box(a - 4.98, a + 4.98, s0, s1, top - .636 * IN, top, src, tag + ':bracket'); fr.box(a - 4.98, a + 4.98, s0, s1, bot, bot + .636 * IN, src, tag + ':bracket')
            fr.box(a - .2315, a + .2315, s0, s1, bot + .636 * IN, top - .636 * IN, src, tag + ':bracket')
            em = (top + bot) / 2; L = 23.5; e0, e1 = em - L / 2 * IN, em + L / 2 * IN; t = 5 / 16
            for q_ in (-1, 1):
                x0, x1 = sorted([a + q_ * .2315, a + q_ * (.2315 + 4)]); y0, y1 = sorted([a + q_ * .2315, a + q_ * (.2315 + t)])
                z0, z1 = sorted([sd * tw / 2, sd * (tw / 2 + t)]); fr.box(x0, x1, z0, z1, e0, e1, src, tag + ':angle')
                z0, z1 = sorted([sd * (tw / 2 + t), sd * (tw / 2 + 3.5)]); fr.box(y0, y1, z0, z1, e0, e1, src, tag + ':angle')
                for el in rows(8, 3, em): fr.bolt(a + q_ * 2.75, 0, el, 's', -sd * tw / 2, sd * (tw / 2 + t), .875, src)
            for el in rows(8, 3, em): fr.bolt(0, sd * (tw / 2 + 2.25), el, 'a', a - .2315 - t, a + .2315 + t, .875, src)
            return True
        if det == '44.2K':
            # 5 rows of 3/4" (the 1966 Manual) set at the top of the web, 19-AB-912's two angles under them (Book 5's remark, both supports)
            gd = gird(); lo, hi = n.web_zone(m, end); lo, hi = max(lo, gd['lo']), min(hi, gd['hi']); cut = hi - 14.5 * IN
            web_angles(fr, m, end, 5, 5 / 16, 3.5, 4, .75, S('the standard framed connection for 44.2K (the 1966 Manual: 5 rows of 3/4" @ 3", 2L4 x 3 1/2 x 5/16)'), tag, gird=gd, plan=dict(lo=cut, hi=hi, n=5, d=.75, k=1))
            L = min(9., (cut - .25 * IN - lo) / IN); src = S(f'19-AB-912 (Book 5\'s remark: both supports): 2 new L3 x 3 x 1/2 x 0\'-{L:g}" under the schedule\'s connection, welded 3/8')
            for q in (-1, 1):
                s0, s1 = sorted([q * tw / 2, q * (tw / 2 + 3)]); w0, w1 = sorted([q * tw / 2, q * (tw / 2 + .5)])
                fr.box(0, .5, s0, s1, cut - (.25 + L) * IN, cut - .25 * IN, src, tag + ':raf912'); fr.box(.5, 3, w0, w1, cut - (.25 + L) * IN, cut - .25 * IN, src, tag + ':raf912')
            return True
        if det == '283P':
            cid = e['id']; src = S(f'6-AB1-90.8 / 90.7 detail 283P: PL P 5/8 welded C.P. to the column\'s end plate, K 8 - 1" @ 3" in one line through the web (at {cid})')
            em = sum(n.web_zone(m, end)) / 2; fr.box(-recess(cid, tw / 2 + .3), 4.5, tw / 2, tw / 2 + .625, em - 12 * IN, em + 12 * IN, src, tag + ':plate')
            for el in rows(8, 3, em): fr.bolt(2.5, 0, el, 's', -tw / 2, tw / 2 + .625, 1., src)
            return True
        if det == '283M':
            src = S('6-AB1-90.6 / 90.7 detail 283M: seat L7 x 4 x 7/8 x 0\'-6", 4 - 3/4" @ 3"; PL R 3/4 on the top flange (B 0\'-7" wide, shimmed), L 6 - 7/8" @ 3"')
            n.seat_angle(fr, m, dict(h=7, v=4, t=7 / 8, L=6, top=None, nb=4), src, tag, (-99, 99))
            fr.box(-recess(e['id'], 3.5 if C[e['id']]['x'] < fr.lat else -3.5), 10.5, -3.5, 3.5, T, T + .75 * IN, src, tag + ':topPL'); bolts((2.5, 5.5, 8.5), (-g / 2, g / 2), True, .75, .875, src)
            return True
        # ---------------------------------------------------------------- the box beams
        if det in ('247C', '247E', '247F', '206A', '206B', '265A', '372A', '372B') and kind == 'col':
            cid = e['id']; c = C[cid]; p = piece(cid); h = bf / 2; off = (fr.lat - c['x']) / IN; em = (T + B) / 2
            if det[:3] == '247':
                t, A, Bx, L = {'247C': (.75, 18, 11, 8), '247E': (.75, 12, 11, 8), '247F': (.625, 16, 6, 6)}[det]
                src = S(f'6-AB1-53 / 53.1 detail {det}: PL {"5/8" if det == "247F" else "3/4"} x {A}" deep each side of the beam, {Bx}" out from the column, C.P. to it; angle S 5 x 3 x 5/16 x 0\'-{L}" under it; 2 - 3/4" erection bolts')
                # (v2.8.2: 247C's 1'-6" from 1" over the box's bottom to 3" over its top; 247F's 1'-4" on 3105's 12" box from the seat to 1/8" under the floor, ASSUMED)
                e0_, e1_ = (B + 1 * IN, B + 19 * IN) if det == '247C' else (B, min(B + A * IN, T + 3.875 * IN)) if A > d + .1 else (em - A / 2 * IN, em + A / 2 * IN)
                for q in (-1, 1): s0, s1 = sorted([q * h, q * (h + t)]); fr.box(-recess(cid, q * (h + t)), Bx, s0, s1, e0_, e1_, src, tag + ':sidePL')
                Ls, up = (3, 5, 5 / 16), t
            elif det == '265A':
                t, A, Bx, L = 3 / 8, 12, 6, 0; up = t
                src = S('6-AB1-70 detail 265A (the box beam): 2 PL 6 x 3/8 x 1\'-0" on its sides, C.P. / 3/8 to the column; PL 5/16 seat under it and the beam beside it, on PL 5/16 stiffeners 0\'-10" deep')
                for q in (-1, 1): s0, s1 = sorted([q * h, q * (h + t)]); fr.box(-recess(cid, q * (h + t)), Bx, s0, s1, em - 6 * IN, em + 6 * IN, src, tag + ':sidePL')
                return True          # (the seat is built with the beam beside it)
            elif det[:3] == '206':
                # P on the side outside the column, over a fill on its side plate; Q on the other, between the side plates; A 8" out on the beam
                tq, on, back = (.75, 8, 11) if det == '206A' else (1., 10, 14)          # (206B, v2.8.2: P 14 x 1 x 2'-0", Q 14 x 1, A 0'-10")
                o = 1 if off > 0 else -1; out = o * h; fill = abs(o * p['B'] / 2 - (off + out)); src = S(f'6-AB1-11 / 11.1 detail {det}: PL P 14 x {"3/4 x 1" if det == "206A" else "1 x 2"}\'-{"7" if det == "206A" else "0"}" along the beam\'s outer side and the column\'s (a fill {fill:.2g}" on it), PL Q 14 x {"3/4" if det == "206A" else "1"} inside, C.P. to the column; {on}" out on the beam; L7 x 4 x 1/2 under it; 2 - 3/4" erection bolts')
                s0, s1 = sorted([out, out + o * tq]); fr.box(-back, on, s0, s1, em - 7 * IN, em + 7 * IN, src, tag + ':sidePL')
                if fill > .05: s0, s1 = sorted([out, out - o * fill]); fr.box(-back - 1, -recess(cid, 99), s0, s1, em - 8 * IN, em + 8 * IN, src, tag + ':fill')
                s0, s1 = sorted([-out, -out - o * tq]); fr.box(-recess(cid, -out - o * tq), on, s0, s1, em - 7 * IN, em + 7 * IN, src, tag + ':sidePL')
                Ls, L, up = (4, 7, .5), bf + 2.5, tq
            else:
                o = 1 if off > 0 else -1; out = o * h; t_ = abs(o * p['B'] / 2 - (off + out)); hp = d / 2 - 1          # (the plates 1" short of the box top and bottom: 14" on a 16" box, 10" on 3110's 12")
                src = S(f'6-AB1-179 / 179.1 detail {det}: PL P 6 x 1/2 on the beam\'s outer side (flush with the column\'s), PL Q 6 x 1 1/4 over it and the column\'s side (3" on each), PL R 7 1/2 x 1/2 inside, C.P. to the column; angle S 4 x 4 x 5/16 across the column under it; 2 - 3/4" erection bolts')
                s0, s1 = sorted([out, out + o * .5]); fr.box(max(0, -recess(cid, 99)), 6, s0, s1, em - hp * IN, em + hp * IN, src, tag + ':P')
                side_ = o * p['B'] / 2 - off; q0 = o * max(abs(out) + .5, abs(side_)); lp = -recess(cid, 99)
                s0, s1 = sorted([q0, q0 + o * 1.25]); fr.box(lp - 3, lp + 3, s0, s1, em - hp * IN, em + hp * IN, src, tag + ':Q')
                if abs(q0) - abs(side_) > .05: s0, s1 = sorted([side_, q0]); fr.box(lp - 3.5, lp, s0, s1, em - hp * IN, em + hp * IN, src + f'; a fill {abs(q0) - abs(side_):.2g}" under Q on the column', tag + ':fill')
                rc = min(recess(cid, -out - o * .02), recess(cid, -out - o * .48)); s0, s1 = sorted([-out, -out - o * .5]); fr.box(-rc, 7.5 - rc, s0, s1, em - hp * IN, em + hp * IN, src, tag + ':R')
                fr.box(lp, lp + 4, -p['B'] / 2 - off, p['B'] / 2 - off, B - 5 / 16 * IN, B, src, tag + ':S'); fr.box(lp, lp + 5 / 16, -p['B'] / 2 - off, p['B'] / 2 - off, B - 4 * IN, B - 5 / 16 * IN, src, tag + ':S')
                for el in (T - 4 * IN, B + 4 * IN): fr.bolt(4.5, 0, el, 's', -h - .5, h + .5, .75, src)
                return True
            out_, vl, t = Ls; inn = slot(cid, -L / 2) and slot(cid, L / 2); rc = recess(cid, 0.0 if inn else 99)
            s0, s1 = -L / 2, L / 2
            fr.box(-rc, out_ - rc, s0, s1, B - t * IN, B, src, tag + ':S'); fr.box(-rc, t - rc, s0, s1, B - vl * IN, B - t * IN, src, tag + ':S')
            for el in (T - 4 * IN, B + 4 * IN): fr.bolt(2.5, 0, el, 's', -h - up, h + up, .75, src)
            return True
        if det == '265A' and kind == 'box':
            bx = n.members[min((j for j in n.by_no[e['id']]), key=lambda j: min(abs(n.members[j][k][0] - fr.F) + abs(n.members[j][k][1] - fr.lat) for k in ('a', 'b')))]
            ce = min(('a', 'b'), key=lambda k: abs(bx[k][1] - fr.lat)); cid = bx['ends'][ce]['id']; c = C[cid]; p = piece(cid); bd, bbf, _, _ = dims(bx)
            sd = 1 if c['z'] > fr.lat else -1; gap = (abs(c['z'] - fr.lat) - c['sz'] / 2) / IN; bB = bx['top'] - bd * IN
            ab = (fr.F - bx[ce][0]) * fr.sg / IN                        # the box's centre line, as a (negative)
            a = (fr.F - (c['x'] - fr.sg * (p['B'] / 2 - p['T2'] / 2) * IN)) * fr.sg / IN     # the column's side plate on this side
            src = S(f'6-AB1-70 detail 265A: PL 5/16 seat under the beam and {bx["no"]} beside it, on PL 5/16 stiffeners 0\'-10" deep at the box\'s and {cid}\'s side plate\'s centres, a fill, 2 - 3/4" 2 1/2" each way; L4 x 4 x 5/16 x 0\'-5 1/2" on top, 2 - 3/4"')
            s0, s1 = sorted([sd * gap, -sd * (bf / 2 + .5)]); fr.box(ab - bbf / 2 - 1, a + 4, s0, s1, bB - 5 / 16 * IN, bB, src, tag + ':seatPL')
            if B - bB > 1e-4: fr.box(0, a + 4, -bf / 2, bf / 2, bB, B, src, tag + ':fill')
            rc = 1.5 if abs(bx[ce][0] - c['x']) / IN < p['W1'] / 2 else 0
            z0, z1 = sorted([sd * (gap + rc), -sd * (bf / 2 + .5)]); fr.box(ab - 5 / 32, ab + 5 / 32, z0, z1, bB - 10 * IN, bB - 5 / 16 * IN, src, tag + ':stiffener')
            fr.box(a - 5 / 32, a + 5 / 32, s0, s1, bB - 10 * IN, bB - 5 / 16 * IN, src, tag + ':stiffener')
            pl = (B - bB) / IN + 5 / 16; bolts((a - 2.5, a + 2.5), (-sd * g / 2,), False, pl, .75, src)
            t = 5 / 16; h0, h1 = sorted([sd * gap, sd * (gap - 4)]); v0, v1 = sorted([sd * gap, sd * (gap - t)])
            fr.box(a - 2.75, a + 2.75, h0, h1, T, T + t * IN, src, tag + ':topL'); fr.box(a - 2.75, a + 2.75, v0, v1, T + t * IN, T + 4 * IN, src, tag + ':topL')
            bolts((a - 1.5, a + 1.5), (sd * min(max(g / 2, tw / 2 + .95), gap - t - .8),), True, t, .75, src)
            return True
        # ---------------------------------------------------------------- the girders with a beam each side beside the column
        if det in ('287F', '208E') and kind == 'col':
            sp = dict(P=6, tp=.75, tq=.75, tr=.75, A=16) if det == '287F' else dict(P=6, tp=.625, tq=.75, tr=.75, A=12)
            cid = e['id']; c = C[cid]; fr_in = []
            for o in n.members:
                for oe in ('a', 'b'):
                    q = o['ends'][oe]
                    if q.get('to') == 'beam' and n.axis(o) != fr.ax and o.get('shape') and abs(o[oe][fr.ax] - fr.F) < 1.6 and abs(o[oe][1 - fr.ax] - fr.lat) < .3: fr_in.append((o, oe))
            al = abs(fr_in[0][0][fr_in[0][1]][fr.ax] - fr.F) / IN; bb = max(dims(o)[1] for o, _ in fr_in)     # the beams' line, as a
            low = min([B] + [o['top'] - dims(o)[0] * IN for o, _ in fr_in])
            lip = -recess(cid, 99) if piece(cid) else 0.0
            hw = ((c['sx'] if fr.ax == 1 else c['sz']) / 2 - (1 if piece(cid) else .5) * IN) / IN
            if det == '287F':
                src = S('6-AB1-94.2 / 94.3 detail 287F: P 6 x 3/4 (A 1\'-4"), Q 3/4 under the girder and both beams (an outline from the column\'s width out along the beams, scaled), R 3/4 on the girder (top, shimmed), F / L 4 - 1" and J 2 - 1" in the girder\'s flanges, G / H 4 - 7/8" in each beam\'s bottom flange')
                W = bf / 2 + 7.5; Rp = [(lip, hw), (lip + 4, bf / 2), (al + 4.5, bf / 2)]
            else:
                src = S('6-AB1-13.2 / 13.1 detail 208E: P 6 x 5/8 (B 1\'-0"), Q / R 3/4 across the girder and both beams (top shimmed; their outline scaled), N 4 - 1", M 2 - 1" in the girder\'s flanges, K / L 8 - 1" @ 3" in each beam\'s')
                W = bf / 2 + 13; Rp = None
            Qp = [(lip, hw), (max(al - bb / 2, lip + 1), W), (al + bb / 2, W)]
            flat(Qp, low - sp['tq'] * IN, low, src, tag + ':seatPL'); flat(Rp or Qp, T, T + sp['tr'] * IN, src, tag + ':topPL')
            if lip > .1:      # their tongue between the side plates, to the end plate
                wt = min(piece(cid)['W1'] / 2 - 1, hw) - abs(C[cid]['x'] - fr.lat) / IN
                fr.box(0, lip, -wt, wt, low - sp['tq'] * IN, low, src, tag + ':seatPL'); fr.box(0, lip, -wt, wt, T, T + sp['tr'] * IN, src, tag + ':topPL')
            fr.box(0, sp['P'], -sp['tp'] / 2, sp['tp'] / 2, low - sp['A'] * IN, low - sp['tq'] * IN, src, tag + ':stiffener')
            inner = al - 1.6                                             # clear of the beams' webs and angles
            rw = [v for v in (inner - 3, inner)] if inner > 5.5 else [inner]
            if inner <= 5.5: rw = [max(1.6, inner - 3), inner]
            bq = (B - low) / IN + sp['tq']; jr = min(al + 1.6 + .6, al + bb / 2 - 1.2)
            bolts(rw + [jr], (-g / 2, g / 2), False, bq, 1., src); bolts(rw + [jr], (-g / 2, g / 2), True, sp['tr'], 1., src)
            for o, oe in fr_in:
                od, obf, otf, otw = dims(o); q = 1 if o['b' if oe == 'a' else 'a'][1 - fr.ax] > fr.lat else -1; og = gage(obf); oB, oT = o['top'] - od * IN, o['top']
                nrow, db, s00 = (2, .875, bf / 2 + 2.75) if det == '287F' else (4, 1., bf / 2 + 2.5)
                if db == 1. and og < 2.6: og = 2.6          # (v2.8.2: 1" bolts on 3109's 4" flange, clear of the web's fillet)
                for k in range(nrow):
                    for v in (-og / 2, og / 2):
                        fr.bolt(al + v, q * (s00 + 3 * k), None, 'e', low - sp['tq'] * IN, oB + otf * IN, db, src)
                        if det == '208E': fr.bolt(al + v, q * (s00 + 3 * k), None, 'e', T + sp['tr'] * IN, oT - otf * IN, db, src)
            return True
        if det == '105C' or det == '111N':
            t, Ls, txt = (3 / 8, (7, 4, 7 / 8), '6-AB2-7.2 / 7.4 detail 105C: seat L7 x 4 x 7/8 x 0\'-5", PL P 3/8 on the top flange, K / L 4 - 3/4" @ 3" each flange') if det == '105C' else \
                (3 / 8, (8, 4, 1.), '6-AB2-13.3 / 13.4 detail 111N: seat L8 x 4 x 1 x 0\'-5", PL R 3/8 on the top flange (shimmed), K / L 4 - 3/4" @ 3" each flange')
            src = S(txt); n.seat_angle(fr, m, dict(h=Ls[0], v=Ls[1], t=Ls[2], L=5, top=None, nb=4), src, tag, (-99, 99))
            fr.box(0, 8, -2.5, 2.5, T, T + t * IN, src, tag + ':topPL'); bolts((3., 6.), (-g / 2, g / 2), True, t, .75, src)
            return True
        if det == '217A' and kind == 'col':
            # (2710 at 705: 2648's bottom flange, 1/8" deeper, lies on the same seat: the seat down to it, a fill under this beam)
            low = min([B] + [o['top'] - dims(o)[0] * IN for o in n.members for oe in ('a', 'b') if o['ends'][oe].get('to') == 'beam' and o['ends'][oe].get('id') == m['no']
                             and n.axis(o) != fr.ax and abs(o[oe][fr.ax] - fr.F) < 10 * IN and o.get('shape')])
            if low > B - 1e-5: return None
            src = S(n.SEAT_L['217A']['src'] + '; a fill under this beam (the beam framing in over the seat is deeper)')
            n.seat_angle(fr, m, dict(n.SEAT_L['217A'], Blow=low), src, tag, (-99, 99)); fr.box(0, 8, -bf / 2, bf / 2, low, B, src, tag + ':fill')
            return True
        if det == '111E':
            src = S('6-AB2-13 / 13.1 detail 111E: PL Q 7 x 1 3/4, 0\'-4" wide (no stiffener), 4 - 3/4" A325 @ 3" (a 2 1/4" gage to stay on it); top clip L4 x 3 x 5/16 x 0\'-4", 2 - 3/4"')
            fr.box(0, 7, -2, 2, B - 1.75 * IN, B, src, tag + ':seatPL'); bolts((2.5, 5.5), (-1.125, 1.125), False, 1.75, .75, src)
            fr.box(0, 4, -2, 2, T, T + 5 / 16 * IN, src, tag + ':top'); fr.box(0, 5 / 16, -2, 2, T + 5 / 16 * IN, T + 3 * IN, src, tag + ':top'); bolts((2.25,), (-1.125, 1.125), True, 5 / 16, .75, src)
            return True
        if det == '172A' and kind == 'beam':
            big = float(m['shape'].split('WF')[1]) >= 65; t, db = (.75, 1.) if big else (.5, .75); gd = gird(); gm = gd['m']; gl = gm['a'][1 - n.axis(gm)]
            aw = min(0., fr.sg * (fr.F - (gl - fr.sg * gd['tw'] / 2 * IN)) / IN)
            n.tab(fr, m, end, dict(n=3, p=3, t=t, d=db, a=aw + 2., cols=2), S(f'6-AB2-74 detail 172A ({"12WF65 & heavier: PL 7 x 3/4, 6 - 1" if big else "12WF58 & lighter: PL 7 x 1/2, 6 - 3/4"}"): the plate welded to the girder\'s web'), tag, a_from=aw)
            return True
        if det == '514':
            # Book 6 has no 514 (its index goes 513, 515): built as its nearest, 6-AB2-158's 510C, a piece of 8B13 hung under the girder (ASSUMED)
            q = next(n.members[j] for j in n.by_no[e['id']] if n.axis(n.members[j]) != fr.ax and min(n.members[j]['a'][0], n.members[j]['b'][0]) < fr.lat < max(n.members[j]['a'][0], n.members[j]['b'][0]) and abs(n.members[j]['a'][1] - fr.F) < 1)
            gB = q['top'] - dims(q)[0] * IN; src = S(f'detail 514 is not in Book 6: built as 6-AB2-158 detail 510C (ASSUMED): a piece of 8B13 hung under {q["no"]}, welded 1/4; one L4 x 3 1/2 x 5/16, 2 - 3/4" each leg')
            fr.box(-.23, 0, -4 + .254, 4 - .254, B, gB, src, tag + ':hangPL')
            for k in (-1, 1): s0, s1 = sorted([k * (4 - .254), k * 4]); fr.box(-2.115, 1.885, s0, s1, B, gB, src, tag + ':hangPL')
            em = (T + B) / 2; t = 5 / 16; fr.box(0, t, tw / 2, tw / 2 + 3., em - 2.75 * IN, em + 2.75 * IN, src, tag + ':angle'); fr.box(t, 3.5, tw / 2, tw / 2 + t, em - 2.75 * IN, em + 2.75 * IN, src, tag + ':angle')
            for el in rows(2, 3, em): fr.bolt(2.25, 0, el, 's', -tw / 2, tw / 2 + t, .75, src); fr.bolt(0, tw / 2 + 1.75, el, 'a', t, -.23, .75, src)
            return True
        return None
    return hook
