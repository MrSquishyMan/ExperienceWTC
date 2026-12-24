"""The Book 6 details Floor 1 (SA-8) and the intermediate level (SA-9) bring in, v2.9.2, on top of B1's and B2's (conn_b1.py, asked for what this
file does not know).  A hook for tools/plans/connections.py's build(): hook(ns, i, m, end, det, e, fr, tag, src0) -> True when it built the end, None
to leave it to build() itself.  In an end's frame a = inches from the end back into the beam, s = inches across (+ world), e = El.

Read on the page images: docs/readings/f1_details.md (each detail's sheet and page).
  Interior and wall columns   101C, 102C, 765 - 767, 769, 770, 772A
  Beside the core's columns   202B, 205A / D / I, 220D / F / G / H, 234A / C (with 19-A-907), 338D, 370D, 396A, 364C / D
  Beams into columns          105C / H, 111H / K / W, 218A, 283I / M / X, 214B, 287F, 368A, 363B
  Boxes                       206A / B, 225A, 247C / F / G / H, 254A / B, 282B, 328A, 372A, 384, 386A, 387A, 397A, 450 / 464, 451, 453A, 481, 483
  Beams on beams, splices     170B / C, 172A, 175A, 307D, 310C, 235B / E, 335A, 515A - D, 401B, 405, 406, 414A, 474A, 494A, 496 - 499, 518 - 522, 268A, 332A
  Book 19 / 20                19-A-905, 906, 907; 20-AB-4 Det. A / B, 20-AB-16 Dtl. B / C"""
import types, copy
import connections, conn_b1, conn_b2
IN = 1 / 12
def FR(v):
    """inches as the sheets write them"""
    w, r = int(v), round((v - int(v)) * 16)
    if not r: return str(w)
    q = 16
    while r % 2 == 0: r //= 2; q //= 2
    return (f'{w} ' if w else '') + f'{r}/{q}'

# the reactions SA-8's rows name that no level had: Table I-A's friction values (3/4" A325 13.25 k a bolt in two shears, 7/8" 18.0 k); 44.2K as B2 took it
KIPN = {'53.0K': (4, .75, 5 / 16), '44.2K': (5, .75, 5 / 16), '48.0K': (4, .875, 3 / 8), '48.1K': (4, .875, 3 / 8), '55K': (3, .875, 3 / 8)}
connections.KIPN.update(KIPN); connections.PLANX.update({'335A': (2, .75), '235E': (2, .75), '218A': (2, .75), '368A': (3, .75), '515A': (2, .75), '515B': (2, .75), '515C': (2, .75), '515D': (2, .75)}); connections.KIPS = connections.KIPS + tuple(k for k in KIPN if k not in connections.KIPS)

conn_b2.PASS.update({
    '220D': dict(tp=3 / 8, tq=.75, A=12, kb=((-4.5, -1.5, 1.5, 4.5), 'both', .75), tr=.75, kt=((-4.5, -1.5, 1.5, 4.5), 'both', .75),
                 src='6-AB1-142 detail 335A, "same as Det. 220D" (6-AB1-27.1 / 27.2): P 3/8 (two), Q 3/4, R 3/4 (top, shimmed), A 1\'-0"; the plan draws 8 bolts @ 3" each flange, the schedule none: 3/4" ASSUMED'),
    '205I': dict(tp=.5, tq=.5, A=14, kb=((-2, 2), 'both', .75), ang=(6, 3.5, 5 / 16, 6), kt=((-1.5, 1.5), 'near', .75), src='6-AB1-9 / 9.3 detail 205I: P 1/2, Q 1/2, A 1\'-2", K 4 - 3/4" @ 4", top L6 x 3 1/2 x 5/16 x 0\'-6", L 2 - 3/4"'),
})
SEAT101 = {'101C': {10: (6, 4, .5), 12: (9, 4, .5), 14: (9, 4, .5), 16: (9, 4, .5), 21: (10, 6, .5), 24: (16, 6, .5), 27: (18, 7, .625), 33: (20, 7.5, .75)},
           '102C': {10: (6, 4, .5), 12: (9, 4, .5), 14: (9, 4, .5), 16: (9, 4, .5), 21: (10, 6, .5), 24: (16, 6, .5)}}
WALL = {'767A': (.625, 10, 4.5, 1.125, ''), '767B': (.625, 11, 4.5, .875, ''), '767E': (1., 14, 6., .875, ''), '770': (.5, 10, 4.5, .875, '')}      # (v2.14.6: 765 and 769 have a sheet: 6-AB1-256, 1-AB3-15, below)
SPL = {      # web: columns each side, rows, height, bolts, PL P, both sides; flanges: rows each side (on both gauge lines), bolts, PL Q, top too
    '401B': (2, 3, 9, .875, .5, True, 3, .875, .5, True, '6-AB2-81 detail 401B: PL P 1/2 each side of the web, K 6 - 7/8", PL Q 1/2 on both flanges (shimmed), L 6 - 7/8" @ 3" each side, 5" across the joint'),
    '405': (2, 3, 9, .875, .5, True, 3, .875, .5, True, '6-AB2-81 detail 405: PL P 1/2 each side of the web, K 6 - 7/8", PL Q 1/2 on both flanges (shimmed), L 6 - 7/8" @ 3" each side'),
    '406': (1, 4, 12, .75, .375, False, 2, .75, .5, True, '6-AB2-81 detail 406: PL P 3/8 on one side of the web, K 4 - 3/4" in one row, PL Q 1/2 under the bottom flange, L 4 - 3/4" @ 3" each side; on top the sheet lets the 1/4" shear plate (6-AB7-2) make the splice, which SA-8 does not call for here: a strip of it the flange wide (ASSUMED)'),
    '414A': (2, 4, 12, 1., .375, True, 3, 1., .5, True, '6-AB2-81 detail 414A: PL P 3/8 each side of the web, K 8 - 1", PL Q 1/2 on both flanges (shimmed), L 6 - 1" @ 3" each side'),
    '408A': (2, 4, 12, 1., .375, True, 3, 1., .5, True, '6-AB2-81 detail 408A: PL P 3/8 each side of the web, K 8 - 1" in 2 rows @ 3", PL Q 1/2 on both flanges (shimmed), L 6 - 1" @ 3" each side, 5" across the joint'),
    '414B': (2, 4, 12, 1., .375, True, 3, 1., .5, True, '6-AB2-81 detail 414B: PL P 3/8 each side of the web, K 8 - 1" in 2 rows @ 3", PL Q 1/2 on both flanges (shimmed), L 6 - 1" @ 3" each side, 5" across the joint'),
    '401C': (2, 3, 9.5, 1.125, .5, True, 4, 1.125, .75, True, '6-AB2-81 detail 401C: PL P 1/2 each side of the web, K 6 - 1 1/8" in 2 rows @ 3", PL Q 3/4 on both flanges (shimmed), L 8 - 1 1/8" @ 3" each side, 5" across the joint'),
    '474A/B': (2, 3, 10, 1., .5, True, 3, .75, .5, True, '6-AB2-125 detail 474A (16B): PL P 1/2 x 0\'-10" each side of the web, K 1" in 4 rows, PL Q 1/2 on both flanges, L 3/4" @ 3"; no third beam frames in here'),
    '474A/WF': (2, 3, 10, 1.125, .625, True, 3, 1., .5, True, '6-AB2-125 detail 474A (16WF): PL P 5/8 x 0\'-10" each side of the web, K 1 1/8" in 4 rows, PL Q 1/2 on both flanges, L 1" @ 3"; no third beam frames in here'),
}
COLDET = {'335A': '220D'}        # on a beam passing the column

def make(extra):
    piece = extra['piece']; b1 = conn_b1.make(extra); done = set()

    def hook(n, i, m, end, det, e, fr, tag, src0):
        C = n.CB; dims, gage, rows = n.dims, n.gage, n.rows
        d, bf, tf, tw = dims(m); T = m['top']; B = T - d * IN; g = gage(bf); kind = e['to']; chan = m.get('kind') == 'chan'; bx = m.get('kind') == 'box'
        S = lambda txt: f'{src0}: {txt}'
        wax = 0 if fr.ax == 0 else 2
        k = n.K.get(m['shape'], tf + .5)
        two = (-g / 2, g / 2)
        sd2 = lambda q, a, b: sorted((q * a, q * b))

        def bolts(aa, ss, top, plate, db, src, low=None, high=None, fl=None):
            for a in aa:
                for s in ss:
                    if top: fr.bolt(a, s, None, 'e', (T if high is None else high) + plate * IN, T - (fl or tf) * IN, db, src)
                    else: fr.bolt(a, s, None, 'e', (B if low is None else low) - plate * IN, B + (fl or tf) * IN, db, src)

        def upright(pts, s0, s1, src, tg):
            """a plate standing along the beam, its outline (a inches, El), s0 .. s1 across"""
            q = [(fr.w(a * IN, 0)[fr.ax], el) for a, el in pts]; l0, l1 = sorted((fr.lat + s0 * IN, fr.lat + s1 * IN))
            us, es = [v[0] for v in q], [v[1] for v in q]; lo, hi = [0, min(es), 0], [0, max(es), 0]
            lo[wax], hi[wax], lo[2 - wax], hi[2 - wax] = min(us), max(us), l0, l1
            n.parts.append(dict(lo=[round(v, 5) for v in lo], hi=[round(v, 5) for v in hi], up=2 - wax, poly=[[round(u, 5), round(el, 5)] for u, el in q], g=fr.g, src=src, tag=tg))

        def pc_of(cid):
            """the column's side as passed_column gives it, for a column named: (cid, gap in, sd, its face along the beam a_lo .. a_hi)"""
            c = C[cid]; ca, cl = (c['x'], c['z'])[fr.ax], (c['x'], c['z'])[1 - fr.ax]; half = (c['sx'] if fr.ax == 1 else c['sz']) / 2; hal = (c['sx'] if fr.ax == 0 else c['sz']) / 2
            a_ = sorted([(fr.F - ca + hal) * fr.sg / IN, (fr.F - ca - hal) * fr.sg / IN]); return cid, (abs(cl - fr.lat) - half) / IN, 1 if cl > fr.lat else -1, a_[0], a_[1]
        def passes():
            """the core column this beam passes beside nearest to this end (its centre within the beam's length)"""
            u0, u1 = sorted((m['a'][fr.ax], m['b'][fr.ax])); best = None
            for cid, c in C.items():
                if not piece(cid) and cid not in ('704',): continue
                ca, cl = (c['x'], c['z'])[fr.ax], (c['x'], c['z'])[1 - fr.ax]; half = (c['sx'] if fr.ax == 1 else c['sz']) / 2
                if u0 - .2 < ca < u1 + .2 and 0 <= abs(cl - fr.lat) - half < 1.0 and (best is None or abs(ca - m[end][fr.ax]) < best[0]): best = (abs(ca - m[end][fr.ax]), cid)
            return best and best[1]

        def recess(cid, s):
            """how far on past this end (inches) the column's steel stands at s across (its end plate set back 1 1/2" between the side plates)"""
            c = C[cid]; p = piece(cid)
            if fr.ax == 0 or not p.get('W1'): return 0.
            lip = abs(fr.F - c['z']) / IN - c['sz'] / 2 / IN
            return lip + (1.5 if abs((fr.lat + s * IN - c['x']) / IN) < p['W1'] / 2 else 0.)

        def clip(src, em=None, sides=(1,), af=0., L=5.5, t=5 / 16):
            """the top clip beside the web: L4 x 3 1/2 x 5/16 x 0'-5 1/2" welded to the column, 2 - 3/4" through the web (6-AB1-1: 5/16" min., 2 - 3/4"; its size ASSUMED)"""
            e1 = T - (max(k, (e.get('cope_top') or 0) / IN) + .75) * IN; e0 = e1 - L * IN; em = (e0 + e1) / 2
            for q in sides:
                s0, s1 = sd2(q, tw / 2, tw / 2 + 3.5); fr.box(af, af + t, s0, s1, e0, e1, src, tag + ':clip')
                s0, s1 = sd2(q, tw / 2, tw / 2 + t); fr.box(af + t, 4, s0, s1, e0, e1, src, tag + ':clip')
            for el in rows(2, 3, em): fr.bolt(2.4, 0, el, 's', -tw / 2 - (t if -1 in sides else 0), tw / 2 + (t if 1 in sides else 0), .75, src)

        def girder_face():
            gd = n.girder_of(m, end); gm = gd['m']; gl = gm['a'][1 - n.axis(gm)] + (gm.get('back', 1) * (dims(gm)[1] / 2 - dims(gm)[3] / 2) * IN if gm.get('kind') == 'chan' else 0)
            hw = dims(gm)[1] - 2 * ((gm.get('box') or {}).get('inset') or 0) / IN if gm.get('kind') == 'box' else gd['tw']          # (v2.11.5: a box's web, set in from its flanges' edges)
            return min(0., fr.sg * (fr.F - (gl - fr.sg * hw / 2 * IN)) / IN), gd

        def splice(key):
            """the joint with the beam in line whose end meets this one, once for the two"""
            nc, nr, H, dk, tp, both, nl, dl, tq, _top, txt = SPL[key]
            for j, o in enumerate(n.members):
                if j == i or n.axis(o) != fr.ax: continue
                for oe in 'ab':
                    if abs(o[oe][fr.ax] - m[end][fr.ax]) > .06 or abs(o[oe][1 - fr.ax] - fr.lat) > .02 or abs(o['top'] - T) > .02: continue
                    kk = ('spl', min(i, j), round((m[end][fr.ax] + o[oe][fr.ax]) / 2, 2))
                    if kk in done: return True
                    done.add(kk); src = f'{m["no"]} / {o["no"]}: {txt}'; d2, bf2, tf2, tw2 = dims(o); bB = min(B, o['top'] - d2 * IN); ww = min(bf, bf2); gg = gage(ww); tm = max(tw, tw2) / 2
                    cb = m['ends'][end].get('cope_bot') or 0; low = key == '405' and T < 390 and cb > .3 and (m['ends'][end].get('bf') or 0) > 1      # (v2.12.2: 4297 / 4298 are 12" deep there, PL 7 x 3/4 their lower flange)
                    if low: B_, tf_ = B + cb - .75 * IN, .75; bB = B_
                    c9 = {q_: (o_['ends'][x_].get('cope_bot') or 0) if (o_['ends'][x_].get('bf') or 0) > 1 else 0 for q_, o_, x_ in ((1, m, end), (-1, o, oe))} if T > 410 and key in ('405', '406S') else {}; th9 = .75 if key == '405' else 1.      # (v2.13.2: 548 and 1892, 16" deep there: PL 7 x 3/4, 5 1/2 x 1 their lower flanges)
                    if any(c9.values()): bB = min(B + (c9[1] - th9 * IN if c9[1] else 0), o['top'] - d2 * IN + (c9[-1] - th9 * IN if c9[-1] else 0))
                    L = 2.5 + 3 * (nl - 1) + 1.5; tt = .25 if key == '406' else tq
                    [fr.box(-L, L, -ww / 2, ww / 2, T, T + tt * IN, src, tag + ':flangePL')] if _top else None; fr.box(-L, L, -ww / 2, ww / 2, bB - tq * IN, bB, src, tag + ':flangePL')
                    lo, hi = n.web_zone(m, end); lo2, hi2 = n.web_zone(o, oe); em = (max(lo, lo2) + min(hi, hi2)) / 2; Lw = 2. + 3 * (nc - 1) + 1.5
                    if T > 410 and abs(tw - tw2) > .04:                                               # (v2.13.2: webs of two thicknesses: a shim on the thinner)
                        q0, t_ = (1, tw) if tw < tw2 else (-1, tw2)
                        for q in ((-1, 1) if both else (1,)): fr.box(*sorted((q0 * .15, q0 * Lw)), *sd2(q, t_ / 2, tm), em - H / 2 * IN, em + H / 2 * IN, src + '; shim on the thinner web', tag + ':shim')
                    for q in ((-1, 1) if both else (1,)): s0, s1 = sd2(q, tm, tm + tp); fr.box(-Lw, Lw, s0, s1, em - H / 2 * IN, em + H / 2 * IN, src, tag + ':splice')
                    for q, bB_, tfb, tfq in ((1, B_, tf_, tf), (-1, B_, tf_, tf2)) if low else tuple((q_, b_ + (c9[q_] - th9 * IN if c9.get(q_) else 0), th9 if c9.get(q_) else t_, t_) for q_, b_, t_ in ((1, B, tf), (-1, o['top'] - d2 * IN, tf2))):
                        for r in range(nl):
                            for s in (-gg / 2, gg / 2):
                                [fr.bolt(q * (2.5 + 3 * r), s, None, 'e', T + tt * IN, T - tfq * IN, dl, src)] if _top else None; fr.bolt(q * (2.5 + 3 * r), s, None, 'e', bB - tq * IN, bB_ + tfb * IN, dl, src)
                        for c_ in range(nc):
                            for el in rows(nr, 3, em): fr.bolt(q * (2. + 3 * c_), 0, el, 's', -(tm if T < 410 or both else (tw if q > 0 else tw2) / 2) - (tp if both else 0), tm + tp, dk, src)
                    return True
            n.notes.append(f'{m["no"]} {end}: {key} finds no partner'); return False

        # ================================================================ the kip reactions: build()'s own standard connection
        if det == '126.0K':
            aw, gd = girder_face(); src = S('19-A-907 (Book 19, a revision after fabrication, Tower A only): 2L6 x 6 x 3/8 x 1\'-5 1/2", 10 - 3/4" A325 in the web in two lines (the outer one without its middle two), the same through the girder\'s web each side')
            lo, hi = n.web_zone(m, end); lo, hi = max(lo, gd['lo']), min(hi, gd['hi']); em = (lo + hi) / 2; t = .375
            for q in (-1, 1):
                s0, s1 = sd2(q, tw / 2, tw / 2 + 6); fr.box(0, t, s0, s1, em - 8.75 * IN, em + 8.75 * IN, src, tag + ':angle'); s0, s1 = sd2(q, tw / 2, tw / 2 + t); fr.box(t, 6, s0, s1, em - 8.75 * IN, em + 8.75 * IN, src, tag + ':angle')
            for c_, a in enumerate((2.25, 4.75)):
                for r, el in enumerate(rows(6, 3, em)):
                    if c_ and r in (2, 3): continue
                    fr.bolt(a, 0, el, 's', -tw / 2 - t, tw / 2 + t, .75, src)
                    for q in (-1, 1): fr.bolt(0, q * (tw / 2 + 2.25 + 2.5 * c_), el, 'a', t, -gd['tw'], .75, src)
            return True
        if det.endswith('K') and '.' in det and m['no'] == 5288:
            aw, gd = girder_face(); gm = gd['m']; ec = T - e['cope_top']; cut = e['tf'] / IN; t = .375
            src = S('19-A-906 (Book 19, a revision after fabrication): the end blocked under the girder\'s top flange, PL 1/2 on the cut\'s edge, slotted over the web, to 6" past it (6" wide, ASSUMED), 2L6 x 4 x 3/8 x 0\'-5 1/2", 4 - 3/4" A325 in the web, 2 in each leg on the girder')
            for q in (-1, 1): s0, s1 = sd2(q, tw / 2, 3); fr.box(.3, cut + 6, s0, s1, ec - .5 * IN, ec, src, tag + ':cutPL')
            e1 = ec - 1.1 * IN; e0 = e1 - 5.5 * IN
            for q in (-1, 1):
                s0, s1 = sd2(q, tw / 2, tw / 2 + 4); fr.box(0, t, s0, s1, e0, e1, src, tag + ':angle'); s0, s1 = sd2(q, tw / 2, tw / 2 + t); fr.box(t, 6, s0, s1, e0, e1, src, tag + ':angle')
            for el in (e0 + 1.25 * IN, e0 + 4.25 * IN):
                for a in (1.9, 4.75): fr.bolt(a, 0, el, 's', -tw / 2 - t, tw / 2 + t, .75, src)
                for q in (-1, 1): fr.bolt(0, q * (tw / 2 + 2.5), el, 'a', t, -gd['tw'], .75, src)
            return True
        if det.endswith('K') and kind == 'beam' and n.members[e['gi']].get('kind') == 'box':
            nr, db, t = connections.KIPN[det]; n.web_angles(fr, m, end, nr, t, 3.5, 4, db, S(connections.kip_name(det) + '; welded to the box'), tag); return True
        if det.endswith('K') and ('.' in det or det == '55K'): return None

        # ================================================================ interior and wall columns
        if det in SEAT101 and kind == 'col':
            A, Bo, t = SEAT101[det][int(''.join(ch for ch in m['shape'].split('WF')[0].split('B')[0]))]
            lo_, hi_ = n.extra['span'](e['id'], fr.ax, fr.sg, fr.lat, bf / 2 * IN, T - d / 2 * IN); wm = ((lo_ - fr.lat) / IN + 1 / 16, (hi_ - fr.lat) / IN - 1 / 16)
            src = S(f'6-AB2-{"2.2 detail 101C (into the column\'s flange)" if det == "101C" else "3.2 detail 102C (into its web)"}: seat PL {FR(t)} on PL {FR(t)} {Bo}" out, A {A // 12}\'-{A % 12}", 2 - 3/4"; a top clip beside the web, 2 - 3/4" (L4 x 3 1/2 x 5/16 x 0\'-5 1/2", ASSUMED); the column\'s top level with the beam\'s')
            n.stiff_seat(fr, m, dict(Pa=Bo, tp=t, Qw=None, Qa=Bo, tq=t, A=A, top=None, nb=2), src, tag, wm, wface=wm); clip(src); return True
        if det in ('765', '769') and kind == 'col':        # v2.14.6 (found reading Tower A's columns again): 1-AB3-15 and 6-AB1-256 draw 759, 765 and 769 as one: the angle upright beside the web; built after 770A before
            return b1(n, i, m, end, '759', e, fr, tag, f'{src0} (detail {det}A: 1-AB3-15, 6-AB1-256, drawn as one with 759)')
        if det in WALL and kind == 'col':
            t, A, Bo, db, note = WALL[det]
            src = S(f'6-AB1-259 / 259.1 detail {det if det[:3] == "767" else "770A"}: PL Q {FR(t)} under the flange, slotted, on PL P {FR(t)} (A {A // 12}\'-{A % 12}", B {Bo:g}", tapered), K 4 - {FR(db)}" 1 1/2" and 4 1/2" from the end; a top clip beside the web, 2 - 3/4" slotted (L4 x 3 1/2 x 5/16 x 0\'-5 1/2", ASSUMED){note}')
            w = min(bf / 2 + .25, 6.5); fr.box(0, 6, -w, w, B - t * IN, B, src, tag + ':seatPL')
            upright([(0, B - t * IN), (Bo, B - t * IN), (1.25, B - A * IN), (0, B - A * IN)], -t / 2, t / 2, src, tag + ':stiffener')
            bolts((1.6, 4.6), two, False, t, db, src); clip(src); return True
        if det in ('766A', '766B') and kind == 'col':
            db = .875 if det == '766A' else 1.
            n.tab(fr, m, end, dict(n=4, p=3, t=.687, d=db, a=1.5, cols=2), S(f'6-AB1-258 detail {det}: a piece of 12I50 welded 5/16 to the column, K 8 - {FR(db)}" @ 3" in two lines through its web, slotted; built as its web (0.687")'), tag); return True
        if det == '772A':
            src = S('6-AB1-261 detail 772A: PL 5/8 welded C.P. to the spandrel\'s inner plate, 5 - 7/8" @ 3" through the web, the first 3" down, slotted 1 1/2" in the plate')
            e0, e1 = T - 16.4 * IN, T - 1.6 * IN; fr.box(-.5, 3.9, tw / 2, tw / 2 + .625, e0, e1, src, tag + ':plate')
            for r in range(5): fr.bolt(2.25, 0, T - (3 + 3 * r) * IN, 's', -tw / 2, tw / 2 + .625, .875, src)
            return True

        # ================================================================ beside the core's columns
        if kind == 'beside' and e.get('at') == 'outer face' and e.get('held'):          # (the end stops 1/2" off the 24I: its details stand from the column's edge)
            c_ = C[e['id']]; fr = copy.copy(fr); fr.F = (c_['x'] if fr.ax == 0 else c_['z']) + fr.sg * (c_['sx'] if fr.ax == 0 else c_['sz']) / 2
        dt = COLDET.get(det, det)
        if dt in conn_b2.PASS and kind in ('splice', 'beside', 'free'):
            cid = e['id'] if kind == 'beside' else passes(); n2 = types.SimpleNamespace(**vars(n)); pc = pc_of(cid); n2.passed_column = lambda *_: pc
            old = conn_b2.PASS[dt]
            if kind == 'beside' and e.get('at') == 'outer face' and e.get('held'):      # PL P in from the column's side plate's middle, clear of the 24I's bottom flange
                P_ = dict(old, pe=1.57 + old['tp'] / 2); ox, ln, db_ = P_['kb']; P_['kb'] = (tuple(max(v, 3.25 - (c_['sx'] / 2 / IN)) for v in ox), ln, db_); ot, lt_, dt_ = P_['kt']; P_['kt'] = (tuple(max(v, 3.25 - (c_['sx'] / 2 / IN)) for v in ot), lt_, dt_); P_['src'] = old['src'] + '; PL P moved in clear of the 24I\'s flange (ASSUMED)'; conn_b2.PASS[dt] = P_
            try: b1(n2, i, m, end, dt, dict(e, to='splice'), fr, tag, src0)
            finally: conn_b2.PASS[dt] = old
            if kind == 'free' and m['no'] in (4956, 4216):             # 521: the L 4 x 4 hanger on the web
                q = 1 if fr.lat < 0 else -1; src = S('6-AB2-168 detail 521: 2 - 3/4" @ 3" through the web and the L4 x 4 x 5/16 down to the edge channel')
                for v in (8.5, 11.5): fr.bolt(2.6, 0, T - v * IN, 's', -q * tw / 2, q * (tw / 2 + 5 / 16), .75, src)
            if kind == 'splice':
                key = next((x for x in ('414A', '405', '406') if f'detail {x} ' in (m['sched'].get('remark') or '')), None) or ('474A/B' if 'B' in m['shape'] else '474A/WF' if 'detail 474 ' in (m['sched'].get('remark') or '') else None)
                if 'detail' not in (m['sched'].get('remark') or '') or abs(m[end][0]) > .1 and key != '414A': key = None
                # (the splice 3'-0" off the column is the next beam's own detail: 401B / 414A in its row)
                if key and (abs(m[end][0]) < .1 or key == '414A' and abs(m[end][0]) < 5): splice(key)
            return True
        if kind == 'splice' and any(f'{q})' in (e.get('what') or '') for q in ('401C', '408A', '414B')): return splice(next(q for q in ('401C', '408A', '414B') if f'{q})' in e['what']))
        if kind == 'splice' and 'the splice at the middle (' in (e.get('what') or '') and any(q in e['what'] for q in ('(474A)', '(405)')): return splice('405' if '(405)' in e['what'] else '474A/WF')      # (v2.11.2: Floors 3 - 6)
        if kind == 'splice' and det in SPL: return splice(det)
        if det == '202B' and kind == 'beside':
            cid, gap, sd, alo, ahi = pc_of(e['id']); o = -sd * g / 2; s0, s1 = sorted((sd * gap, -sd * (bf / 2 + .5)))
            src = S(f'6-AB1-5 / 5.1 detail 202B at {cid}: PL Q 3/4 on PL P 5/8 (A 1\'-4", 4 1/2" from the end), PL R 3/4 on top (shimmed), C.P. to the column, L 4 - 3/4" top and bottom, 2 1/2" each way of P and @ 3"')
            fr.box(0, 14.5, s0, s1, B - .75 * IN, B, src, tag + ':seatPL'); fr.box(0, 14.5, s0, s1, T, T + .75 * IN, src, tag + ':topPL'); fr.box(4.5 - .3125, 4.5 + .3125, s0, s1, B - 16 * IN, B - .75 * IN, src, tag + ':stiffener')
            bolts((2, 7, 10, 13), (o,), False, .75, .75, src); bolts((2, 7, 10, 13), (o,), True, 1. if cid in ('501', '1001') else .75, .75, src); return True          # (at 501 and 1001 through the 1/4" shear plate too)
        if det in ('234A', '234C') and kind == 'beside':
            cid, gap, sd, alo, ahi = pc_of(e['id']); o = -sd * g / 2; s0, s1 = sorted((sd * gap, -sd * (bf / 2 + .5))); q = -sd; em = (T + B) / 2; c0 = -.25; key = ('butt', cid, m['top'])
            hw = 2 if det == '234A' else 3; hh, tr = (6, 3 / 8) if det == '234A' else (10, 3 / 8)
            r907 = det == '234C' and m['no'] in (1841, 1842)
            if det == '234A':
                src = S(f'6-AB1-41 / 41.1 detail 234A at {cid}: PL Q 1 on PL P 7/8 (A 0\'-10", 4 1/2" from the column\'s end), K 4 - 1 1/8" 2 1/2" each way of P and @ 3"; angle S 6 x 4 x 5/16 on top (7 1/2" long, as 19-A-907 draws it), M 2 - 3/4"; PL R 4 x 3/8 x 1\'-0" across the butt on the webs')
                fr.box(ahi - 14.5, ahi, s0, s1, B - 1 * IN, B, src, tag + ':seatPL'); fr.box(ahi - 4.5 - .4375, ahi - 4.5 + .4375, s0, s1, B - 10 * IN, B - 1 * IN, src, tag + ':stiffener')
                bolts([ahi - v for v in (2, 7, 10, 13)], (o,), False, 1., 1.125, src)
                h0, h1 = sorted((sd * gap, sd * (gap - 6))); v0, v1 = sorted((sd * gap, sd * (gap - 5 / 16))); fr.box(ahi - 7.6, ahi - .1, h0, h1, T, T + 5 / 16 * IN, src, tag + ':topL'); fr.box(ahi - 7.6, ahi - .1, v0, v1, T + 5 / 16 * IN, T + 4 * IN, src, tag + ':topL')
                bolts((ahi - 1.35, ahi - 6.35) if cid != '701' else (ahi - 3.9, ahi - 6.7), (o,), True, 1. if cid in ('601', '701') else 5 / 16, .75, src)          # (at 601 and 701 through the 1/4" shear plate over it)          # (at 701 5328's web comes in at the first one's place)
            else:
                A = 14 if r907 else 10
                src = S(f'6-AB1-41.3 detail 234C at {cid}: PL 7/8 top and bottom across the butt, C.P. to the column, 7 - 1" @ 3" each beam top and bottom, on PL 7/8 (A {"1\'-2" if A == 14 else "0\'-10"}", 4 1/2" from the column\'s end); PL 6 x 3/8 x 1\'-8" on the webs')
                fr.box(c0, 22, s0, s1, B - .875 * IN, B, src, tag + ':seatPL'); fr.box(c0, 22, s0, s1, T, T + .875 * IN, src, tag + ':topPL')
                fr.box(ahi - 4.5 - .4375, ahi - 4.5 + .4375, s0, s1, B - A * IN, B - .875 * IN, src, tag + ':stiffener')
                ro = [v for v in (2.25 + 3 * j for j in range(7)) if abs(v - ahi + 4.5) > 1.3] if A == 0 else [2.25 + 3 * j for j in range(7)]
                bolts(ro, (o,), False, .875, 1., src); bolts(ro, (o,), True, .875, 1., src)
                if r907:
                    s9 = S('6-AB1-41.3 detail 234C (the longer span beam) and 19-A-907: a 1/2" stiffener in the web over PL P, and PL 6 x 7/8 x 0\'-6" added under it')
                    a_ = ahi - 4.5; r = k - tf; qq = -sd
                    for q0, q1, e0, e1 in ((tw / 2 + r, bf / 2, B + tf * IN, T - tf * IN), (tw / 2, tw / 2 + r, B + k * IN, T - k * IN)): z0, z1 = sd2(qq, q0, q1); fr.box(a_ - .25, a_ + .25, z0, z1, e0, e1, s9, tag + ':stiffenerW')
                    z0, z1 = sorted((sd * gap, sd * (gap - 6))); fr.box(a_ - .4375, a_ + .4375, z0, z1, B - (A + 6) * IN, B - A * IN, s9, tag + ':stiffener')
            if key not in done:
                done.add(key); w_ = max([tw] + [dims(o_)[3] for o_ in n.members for x_ in 'ab' if o_['ends'][x_].get('id') == cid and o_['ends'][x_]['to'] == 'beside' and n.axis(o_) == fr.ax]) / 2; z0, z1 = sd2(q, w_, w_ + tr); fr.box(c0 - hw, c0 + hw, z0, z1, em - hh * IN, em + hh * IN, src, tag + ':R')
            return True
        if det == '338D':
            cid, gap, sd, alo, ahi = pc_of(e['id'] if kind == 'beside' else passes()); p = piece(cid); al = max(alo, 0.); o = -sd * g / 2; s0, s1 = sorted((sd * gap, -sd * (bf / 2 + .5)))
            src = S(f'6-AB1-145 / 145.1 detail 338D at {cid}: PL Q 1/2 the column\'s width along on PL P 1/2 (A 0\'-8") under its side plate, K 4 - 3/4" @ 3" from 2 1/2" off the end; L4 x 3 x 5/16 across the top flange against the column\'s side, 2 - 3/4", shimmed')
            fr.box(al, ahi, s0, s1, B - .5 * IN, B, src, tag + ':seatPL'); a = ahi - p['T2'] / 2; fr.box(a - .25, a + .25, s0, s1, B - 8 * IN, B - .5 * IN, src, tag + ':stiffener')
            bolts([v for v in (3.25, 6., 8.75, 11.2) if v < ahi - .8], (o,), False, .5, .75, src)
            fr.box(ahi, ahi + 4, -bf / 2, bf / 2, T, T + 5 / 16 * IN, src, tag + ':topL'); fr.box(ahi, ahi + 5 / 16, -bf / 2, bf / 2, T + 5 / 16 * IN, T + 3 * IN, src, tag + ':topL'); bolts((ahi + 2.4,), two, True, 5 / 16, .75, src)
            return True
        if det == '396A' and kind == 'beside':
            cid, gap, sd, alo, ahi = pc_of(e['id']); p = piece(cid); s0, s1 = sorted((sd * gap, -sd * (bf / 2 + .25))); c0 = abs(C[cid]['x'] - m[end][0]) / IN; a = ahi - p['T2'] / 2
            src = S(f'6-AB1-203 detail 396A at {cid}: PL 1/2 top and bottom across the two beams, C.P. to the column, on PL 3/8 (A 1\'-0") under its side plates; 4 - 3/4" each end, top and bottom')
            fr.box(-c0, ahi + .5, s0, s1, B - .5 * IN, B, src, tag + ':seatPL'); fr.box(-c0, ahi + .5, s0, s1, T, T + .5 * IN, src, tag + ':topPL'); fr.box(a - 3 / 16, a + 3 / 16, s0, s1, B - 12 * IN, B - .5 * IN, src, tag + ':stiffener')
            rr = (1.1, 4.2); bolts(rr, two, False, .5, .75, src); bolts(rr, two, True, .5, .75, src); return True
        if det in ('364C', '364D') and kind == 'beside':
            cid, gap, sd, alo, ahi = pc_of(e['id']); D4 = det == '364D'; cl = .5; dw, bw, tfw, tww = (15.65, 5.5, .345, .25) if D4 else (13.89, 9.995, .645, .375); far = -sd * (3.4 if D4 else bf / 2 + .75)
            src = S(f'6-AB1-171{".2" if D4 else ""} / 171.1 detail {det} at {cid}: ' + ('a piece of 16B26 welded to the column, angles P 4 x 3 1/2 x 3/8 x 0\'-11 1/2" (the 16B) and Q x 0\'-5 1/2" (the 8B), 3/4" bolts @ 3"' if D4 else 'a piece of 14WF61 welded to the column, angles P / Q 6 x 6 x 3/8 x 0\'-8 1/2", K, L, M 6 - 3/4"'))
            if ('stub', cid) not in done:
                done.add(('stub', cid)); s0, s1 = sorted((sd * (gap + 1.5), far)); c_ = -cl - tww / 2
                fr.box(c_ - tww / 2, c_ + tww / 2, s0, s1, T - (dw - tfw) * IN, T, src + '; its top flange cut and chipped', tag + ':stub'); s0, s1 = sorted((sd * gap, sd * ((2.9 if D4 else tw / 2 + .6)))); fr.box(c_ - bw / 2, c_ + bw / 2, s0, s1, T - dw * IN, T - (dw - tfw) * IN, src + '; its bottom flange short of the beams', tag + ':stub'); s0, s1 = sorted((sd * (2.9 if D4 else tw / 2 + .6), far)); fr.box(c_ - tww / 2, c_ + tww / 2, *sorted((sd * gap, sd * (gap + 1.5))), T - dw * IN, T - (dw - tfw) * IN, src, tag + ':stub'); fr.box(c_ - tww / 2, c_ + tww / 2, s0, s1, T - dw * IN, T - (dw - tfw) * IN, src, tag + ':stub')
            deep = d > 10; Lb, Lo, t, nr = (4, 3.5, .375, 4 if deep else 2) if D4 else (6, 6, .375, 3); H = 3 * (nr - 1) + 2.5
            lo, hi = n.web_zone(m, end); em = (hi - H / 2 * IN - .1 * IN) if D4 else (lo + hi) / 2; e0, e1 = em - H / 2 * IN, em + H / 2 * IN
            if D4: o_ = T - 4 * IN; em = o_ - (nr - 2) * 1.5 * IN; e0, e1 = em - H / 2 * IN, em + H / 2 * IN
            z0, z1 = sd2(sd, tw / 2, tw / 2 + Lo); fr.box(-cl, -cl + t, z0, z1, e0, e1, src, tag + ':angle'); z0, z1 = sd2(sd, tw / 2, tw / 2 + t); fr.box(-cl + t, -cl + Lb, z0, z1, e0, e1, src, tag + ':angle')
            for el in rows(nr, 3, em):
                for a in ((2.4,) if D4 else (2.25, 4.75)): fr.bolt(-cl + a, 0, el, 's', -sd * tw / 2, sd * (tw / 2 + t), .75, src)
                for s in ((tw / 2 + 2.2,) if D4 else (tw / 2 + 2.25, tw / 2 + 4.75)): fr.bolt(-cl, sd * s, el, 'a', -cl + t, -cl - tww, .75, src)
            return True
        if det == '370D':
            pc = pc_of(e.get('id') or passes()); n2 = pc; cid, gap, sd, alo, ahi = pc; s0, s1 = sorted((sd * gap, -sd * (bf / 2 + .5)))
            src = S(f'6-AB1-177 / 177.1 detail 370D at {cid}: PL R 5/8 (C 0\'-9") on PL S 5/8 (A 1\'-0", 5" from the column\'s edge) where the beam comes to it, K 4 - 3/4"; angles P / Q 6 x 4 x 5/16 x 0\'-6" on top at both ends of the column, L 2 - 3/4" each')
            fr.box(ahi - 9, ahi, s0, s1, B - .625 * IN, B, src, tag + ':seatPL'); fr.box(ahi - 5 - .3125, ahi - 5 + .3125, s0, s1, B - 12 * IN, B - .625 * IN, src, tag + ':stiffener'); bolts((ahi - 2, ahi - 7.75), two, False, .625, .75, src)
            for a in (max(alo, 0) + 3.25, ahi - 3.25): n.top_face_angle(fr, m, sd, gap, a, 6, 4, 5 / 16, 6, .75, 2, src, tag)
            return True

        # ================================================================ beams into columns
        if det == '111K' and kind == 'col':
            c = C[e['id']]; lo, hi = ((c['z'] - c['sz'] / 2 - fr.lat) / IN + .1, (c['z'] + c['sz'] / 2 - fr.lat) / IN - .1) if fr.ax == 0 else (-99, 99); mid = min(max(0., lo + 2.5), hi - 2.5)
            src = S('6-AB2-13.3 / 13.4 detail 111K: seat L8 x 4 x 1 x 0\'-5", PL R 3/8 on the top flange (shimmed), K / L 4 - 3/4" @ 3" each flange')
            fr.box(0, 8, mid - 2.5, mid + 2.5, B - 1 * IN, B, src, tag + ':seat'); fr.box(0, 1, mid - 2.5, mid + 2.5, B - 4 * IN, B - 1 * IN, src, tag + ':seat'); fr.box(0, 8, mid - 2.5, mid + 2.5, T, T + .375 * IN, src, tag + ':topPL')
            bolts((3., 6.), two, False, 1., .75, src); bolts((3., 6.), two, True, .375, .75, src); return True
        if det == '105C' and kind == 'col':
            src = S('6-AB2-7.2 / 7.4 detail 105C: PL P 3/8 on the top flange (shimmed), seat L7 x 4 x 3/4 x 0\'-5", K / L 4 - 3/4" @ 3" each flange')
            fr.box(0, 7, -2.5, 2.5, B - .75 * IN, B, src, tag + ':seat'); fr.box(0, .75, -2.5, 2.5, B - 4 * IN, B - .75 * IN, src, tag + ':seat'); fr.box(0, 7, -2.5, 2.5, T, T + .375 * IN, src, tag + ':topPL')
            bolts((2.5, 5.5), two, False, .75, .75, src); bolts((2.5, 5.5), two, True, .375, .75, src); return True
        if det == '111W' and kind == 'col':
            src = S('6-AB2-13.3 detail 111W: PL P on the web, C.P. to the column, bolts @ 3" (3/8", 2 - 3/4" in two lines: the schedule\'s copy illegible, ASSUMED)')
            n.tab(fr, m, end, dict(n=2, p=3, t=.375, d=.75, a=2., cols=2), src, tag); return True
        if det == '218A' and kind == 'col':
            src = S('6-AB1-25 detail 218A: PL 3/4 on the web, C.P. to the column, 4 - 1" @ 3" (the middle two through the leg of the beam framing in there)'); em = (T + B) / 2; fr.box(0, 4.3, tw / 2, tw / 2 + .75, em - 5.75 * IN, em + 5.75 * IN, src, tag + ':plate')
            for el in rows(4, 3, em): fr.bolt(2.88, 0, el, 's', -tw / 2, tw / 2 + .75, 1., src)
            return True
        if det == '218A' and kind == 'beam':
            aw, gd = girder_face(); gm = gd['m']; em = gm['top'] - dims(gm)[0] / 2 * IN; t = 5 / 16; e0, e1 = em - 2.75 * IN, em + 2.75 * IN; q0 = 1 if C['705']['x'] > fr.lat else -1
            src = S('6-AB1-25 detail 218A (the beam framing in): L4 x 3 1/2 x 5/16 x 0\'-5 1/2" each side, 3/4" bolts; the leg on the column\'s side under the column plate\'s own 1" bolts')
            for q in (-1, 1): z0, z1 = sd2(q, tw / 2, tw / 2 + 4); fr.box(0, t, z0, z1, e0, e1, src, tag + ':angle'); z0, z1 = sd2(q, tw / 2, tw / 2 + t); fr.box(t, 3.5, z0, z1, e0, e1, src, tag + ':angle')
            for el in rows(2, 3, em): fr.bolt(2.25, 0, el, 's', -tw / 2 - t, tw / 2 + t, .75, src); fr.bolt(0, -q0 * (tw / 2 + 2.5), el, 'a', t, -gd['tw'], .75, src)
            return True
        if det == '283M' and m['no'] == 658 and end == 'b':       # (at 706 the 700 line's beam comes in at the seat's side)
            src = S('6-AB1-90.6 / 90.7 detail 283M: seat L7 x 4 x 7/8 x 0\'-6", 4 - 3/4" @ 3"; PL R 3/4 on the top flange (B 0\'-7" wide, shimmed), L 6 - 7/8" @ 3"; the seat cut to 5 1/2", clear of 701\'s foot (ASSUMED)')
            n.seat_angle(fr, m, dict(h=7, v=4, t=7 / 8, L=5.5, top=None, nb=4), src, tag, (-99, 99)); fr.box(-recess(e['id'], 0.), 10.5, -2.75, 2.75, T, T + .75 * IN, src, tag + ':topPL'); bolts((2.5, 5.5), two, True, .75, .875, src); bolts((8.9,), two, True, .75, .875, src); return True
        if det == '368A' and kind == 'col':
            # the cross beams' line and the plates level under them all
            cr = [(o, oe) for o in n.members for oe in 'ab' if o['ends'][oe].get('to') == 'beam' and o['ends'][oe].get('id') == m['no'] and (o['sched'] or {}).get('left' if oe == 'a' else 'right') == '368A']
            ac = abs(cr[0][0][cr[0][1]][fr.ax] - fr.F) / IN; bc = max(dims(o)[1] for o, _ in cr); hs = bf / 2 + 10.6
            src = S('6-AB1-175 / 175.1 detail 368A: PL Q 5/8 under this beam and the two framing in, on PL P 8 1/2 x 5/8 (A 1\'-2"), PL R 5/16 over them (shimmed), C.P. to the column, M 6 - 7/8" each flange')
            for e0, e1, tg in ((B - .625 * IN, B, ':seatPL'), (T, T + 5 / 16 * IN, ':topPL')):
                a0, a1 = max(ac - bc / 2 - .2, 1.), ac + bc / 2 + .2; fr.poly([(0, -4.5), (0, 4.5), (a0, hs), (a0, -hs)], e0, e1, src, tag + tg); fr.box(a0, a1, -hs, hs, e0, e1, src, tag + tg); fr.box(a1, ac + 9, -bf / 2 - .2, bf / 2 + .2, e0, e1, src, tag + tg)
            fr.box(0, 8.5, -.3125, .3125, B - 14 * IN, B - .625 * IN, src, tag + ':stiffener')
            ra = [v for v in (ac - 3.2, ac + 3.6, ac + 7.0)]; bolts(ra, two, False, .625, .875, src); bolts(ra, two, True, 5 / 16, .875, src); return True
        if det == '368A' and kind == 'beam':
            aw, gd = girder_face(); gm = gd['m']; gB = gm['top'] - dims(gm)[0] * IN
            src = S('6-AB1-175 / 175.1 detail 368A (a beam framing in): angles T 4 x 3 1/2 x 5/16 x 0\'-8 1/2", K 3 - 3/4" each leg, L 6 - 7/8" each flange through PL Q and PL R')
            n.web_angles(fr, m, end, 3, 5 / 16, 3.5, 4, .75, src, tag, gird=gd, Lmax=8.5, plan=n.PLANOF.get((i, end)))
            r0 = dims(gm)[1] / 2 + 1.3; ra = (r0, r0 + 3, r0 + 6); Bs = B if abs(B - gB) < .05 * IN else gB
            if B < gB - .05 * IN:                                # the deeper beam: its foot cut off to the seat's level, PL S on the cut's edge, slotted over the web, 1'-0" on past the cut
                cut = e['bf'] / IN; s9 = src + '; PL S 7 x 5/8 slotted over the web at the seat\'s level, 1\'-0" on past the cut (this beam is deeper)'
                a_ = dims(gm)[1] / 2 - dims(gm)[3] / 2 + .1; fr.box(a_, cut, -3.5, 3.5, gB, gB + .625 * IN, s9, tag + ':S')
                for q in (-1, 1): z0, z1 = sd2(q, tw / 2, 3.5); fr.box(cut, cut + 12, z0, z1, gB, gB + .625 * IN, s9, tag + ':S')
                for a in ra:
                    for s in (-2, 2): fr.bolt(a, s, None, 'e', gB - .625 * IN, gB + .625 * IN, .875, src)
            else: bolts(ra, two, False, .625, .875, src, low=gB)
            bolts(ra, two, True, 5 / 16, .875, src); return True
        if det == '287F' and kind == 'col':
            cid = e['id']; cr = [(o, oe) for o in n.members for oe in 'ab' if o['ends'][oe].get('to') == 'beam' and o['ends'][oe].get('id') == m['no'] and abs(o[oe][1 - fr.ax] - fr.lat) < .3 and abs(o[oe][fr.ax] - fr.F) < 1.5]
            ac = abs(cr[0][0][cr[0][1]][fr.ax] - fr.F) / IN; bc = max(dims(o)[1] for o, _ in cr); low = min([B] + [o['top'] - dims(o)[0] * IN for o, _ in cr]); hs = bf / 2 + 6.6
            src = S(f'6-AB1-94.2 / 94.3 detail 287F at {cid}: PL Q 3/4 under this beam and the two of the 800 line, C.P. to the column, on PL P 6 x 3/4 (A 1\'-4"); PL R 3/4 on top (shimmed); F 4 - 1" top, L 4 - 1" bottom, J 2 - 1" beyond, G / H 4 - 7/8" in each cross beam\'s bottom flange')
            a0, a1 = max(ac - bc / 2 - .2, 1.), ac + bc / 2 + .2; hc = min(hs, 7.)
            rc = recess(cid, 0.); p_ = piece(cid); wi = p_['W1'] / 2 - .06; ci = (C[cid]['x'] - fr.lat) / IN; fr.box(-rc, 1.55, max(-hc, ci - wi), min(hc, ci + wi), low - .75 * IN, low, src, tag + ':seatPL'); fr.poly([(1.55, -hc), (1.55, hc), (max(a0, 1.6), hs), (max(a0, 1.6), -hs)], low - .75 * IN, low, src, tag + ':seatPL'); a0 = max(a0, 1.6); fr.box(a0, a1, -hs, hs, low - .75 * IN, low, src, tag + ':seatPL'); fr.box(a1, ac + 7.2, -bf / 2, bf / 2, low - .75 * IN, low, src, tag + ':seatPL')
            fr.box(-rc, 6, -.375, .375, low - 16 * IN, low - .75 * IN, src, tag + ':stiffener')
            fr.box(0, ac + 7.2, -bf / 2, bf / 2, T, T + .75 * IN, src, tag + ':topPL')
            ra = (max(ac - 3.1, 1.6), ac + 3.1, ac + 5.9); bolts(ra, two, False, .75, 1., src, low=low); bolts(ra, two, True, .75, 1., src)
            for o, oe in cr:
                q = 1 if o['b' if oe == 'a' else 'a'][1 - fr.ax] > fr.lat else -1; do, bo, to, wo = dims(o); go = gage(bo); Bo = o['top'] - do * IN
                for a in (ac - go / 2, ac + go / 2):
                    if a < 1.: continue
                    for s in (bf / 2 + 1.5, bf / 2 + 4.8): fr.bolt(a, q * s, None, 'e', low - .75 * IN, Bo + to * IN, .875, src)
            return True
        if det in ('283X', '214B') and kind == 'free':
            cid = '604' if det == '283X' else '704'; c = C[cid]; db_, bb_, tf_, tw_ = (12., 3.302, .501, .687) if det == '283X' else (12., 3.047, .501, .387)
            sd = 1 if c['x'] > fr.lat else -1; gap = (abs(c['x'] - fr.lat) - c['sx'] / 2) / IN
            if det == '214B': gap = (abs(c['x'] - fr.lat) / IN - 19.02 / 2)
            src = S(f'6-AB1-{"90.10" if det == "283X" else "21.1"} detail {det}: a piece of 12[{"50" if det == "283X" else "25.0"} welded 3/8 to {cid}\'s {"side" if det == "283X" else "flange"}, its back to this beam, L4 x 3 1/2 x 3/8 x 0\'-8 1/2", 3 - 7/8" each leg')
            f = -.5; s0, s1 = sorted((sd * gap, -sd * 1.0)); top = T - .9 * IN                    # the piece's back flush with the column's end, 1/2" off this beam's
            fr.box(f - tw_, f, s0, s1, top - 12 * IN, top, src, tag + ':piece')
            for e0, e1 in ((top - tf_ * IN, top), (top - 12 * IN, top - (12 - tf_) * IN)): fr.box(f - bb_, f - tw_, s0, s1, e0, e1, src, tag + ':piece')
            em = top - 6 * IN; t = .375
            z0, z1 = sd2(sd, tw / 2, tw / 2 + 3.5); z1_, z0_ = (min(z1, sd * gap - .1) if sd > 0 else z1), (max(z0, sd * gap + .1) if sd < 0 else z0); fr.box(f, f + t, z0_, z1_, em - 4.25 * IN, em + 4.25 * IN, src, tag + ':angle'); z0, z1 = sd2(sd, tw / 2, tw / 2 + t); fr.box(f + t, f + 4, z0, z1, em - 4.25 * IN, em + 4.25 * IN, src, tag + ':angle')
            for el in rows(3, 3, em): fr.bolt(f + 2.5, 0, el, 's', -sd * tw / 2, sd * (tw / 2 + t), .875, src); fr.bolt(0, sd * (tw / 2 + 2.1), el, 'a', f + t, f - tw_, .875, src)
            return True
        if det in ('363A', '363B') and kind == 'col':
            q = -m.get('back', 1)                                     # the plate on the web's inner face, among the flanges
            if det == '363A': src = S('6-AB1-170 detail 363A: PL P 1/2 welded C.P. to the column, 2 - 7/8" @ 3" through the channel\'s web'); H, t, L, bt = 6., .5, 3.4, ((1.9, -1.5), (1.9, 1.5)); db = .875
            else: src = S('6-AB1-170 detail 363B: PL P 6 x 3/8 x 0\'-6" welded C.P. to the column, 2 - 3/4" through the channel\'s web, one over the other pair\'s place (its bottom flange cut and chipped at the plate)'); H, t, L, bt = min(d - 2 * tf - .5, 4.), .375, 6., ((1.5, 0.), (4.5, 0.)); db = .75
            em = (T + B) / 2; z0, z1 = sd2(q, tw / 2, tw / 2 + t); fr.box(0, L, z0, z1, em - H / 2 * IN, em + H / 2 * IN, src, tag + ':plate')
            for a, v in bt: fr.bolt(a, 0, em + v * IN, 's', -q * tw / 2, q * (tw / 2 + t), db, src)
            return True

        # ================================================================ the boxes
        if det in ('225A', '328A') and bx:
            cid = next(c for c in C if piece(c) and 0 <= (abs(C[c]['x'] - fr.lat) - C[c]['sx'] / 2) / IN + .1 < 6 and abs(C[c]['z'] - fr.F) < C[c]['sz'] / 2 + .2); cid, gap, sd, alo, ahi = pc_of(cid); gap = max(gap, 0.); h = bf / 2; s0, s1 = sorted((sd * gap, -sd * h)); a1 = ahi if det == '328A' else ahi
            tq = .375 if det == '328A' else .625; a = 6.
            src = S(f'6-AB1-{"135 detail 328A" if det == "328A" else "32 detail 225A"}: beside {cid}, on PL {FR(tq)} over PL 5/8 x 1\'-0" (6" from the box\'s end), 2 - 3/4" erection bolts; L3 x 3 x 5/16 x 1\'-0" in the corner at the column\'s edge')
            fr.box(a - 3, a + 3, s0, s1, B - tq * IN, B, src, tag + ':seatPL'); fr.box(a - .3125, a + .3125, s0, s1, B - (12 + tq) * IN, B - tq * IN, src, tag + ':stiffener')
            pb = m['box']['recess_bot'] * 12; pt_ = m['box']['pl1'][1] * 12
            for v in (-1.75, 1.75): fr.bolt(a + v, 0, None, 'e', B - tq * IN, B + (pb + pt_) * IN, .75, src)
            fr.box(a - 3, a + 3, -h + m['box']['pl2'][1] * 12 + .02, h - m['box']['pl2'][1] * 12 - .02, B, B + pb * IN, src + '; the fill between the box\'s sides, from the seat to its bottom plate ("Fill PL", 328A section c-c: ASSUMED at both)', tag + ':fill')
            em = (T + B) / 2; z0, z1 = sorted((sd * h, sd * (h + 3))); w0, w1 = sorted((sd * h, sd * (h + 5 / 16)))
            if gap < 2.5: fr.box(ahi, ahi + 5 / 16, z0, z1, em - 6 * IN, em + 6 * IN, src, tag + ':L'); fr.box(ahi + 5 / 16, ahi + 3, w0, w1, em - 6 * IN, em + 6 * IN, src, tag + ':L')
            return True
        if det == '397A' and bx:
            cid = next(c for c in ('501', '508', '1001', '1008') if abs(C[c]['x'] - fr.lat) < 1.5 and abs(C[c]['z'] - fr.F) < 3); c = C[cid]; sd = 1 if c['x'] > fr.lat else -1; h = bf / 2; o = -sd; f = -.5; em = (T + B) / 2
            src = S(f'6-AB1-204 detail 397A at {cid}\'s corner: PL 1/2 C.P. on the column\'s side plate\'s edge, out past the box, L4 x 3 1/2 x 3/8 on its outer side, 3 - 3/4" @ 5"; L3 x 3 x 5/16 x 0\'-6" inside, welded 1/4')
            z0, z1 = sorted((-sd * (h + 3.75), sd * (h + .5))); fr.box(f - 0., f + .5, z0, z1, em - 7 * IN, em + 7 * IN, src, tag + ':PL')
            z0, z1 = sd2(o, h, h + 3.5); fr.box(f + .5, f + .875, z0, z1, em - 6.25 * IN, em + 6.25 * IN, src, tag + ':angle'); z0, z1 = sd2(o, h, h + .375); fr.box(f + .875, f + 4.5, z0, z1, em - 6.25 * IN, em + 6.25 * IN, src, tag + ':angle')
            for el in rows(3, 5, em): fr.bolt(0, o * (h + 2.1), el, 'a', f + .875, f, .75, src)
            z0, z1 = sd2(sd, h, h + 3); fr.box(f, f + 5 / 16, z0 if sd > 0 else z0, z1, em + 3 * IN, em + 9 * IN, src, tag + ':L') if False else None
            z0, z1 = sd2(sd, h, h + 5 / 16); fr.box(f + .5, f + 3.5, z0, z1, em - 3 * IN, em + 3 * IN, src, tag + ':L'); z0, z1 = sd2(sd, h + 5 / 16, h + 3); fr.box(f, f + 5 / 16, z0 + (.2 if sd > 0 else 0), z1 - (.2 if sd < 0 else 0), em - 3 * IN, em + 3 * IN, src, tag + ':L')
            return True
        if det == '247G' and kind == 'col':
            cid = e['id']; h = bf / 2; src = S('6-AB1-53 / 53.2 detail 247G: PL P 3/8 x 1\'-4" deep each side of the box, 0\'-4" out from the column, C.P. to it; angle S 5 x 3 x 5/16 x 0\'-6" under it; 2 - 3/4" erection bolts (left out after the weld)')
            for q in (-1, 1): z0, z1 = sd2(q, h, h + .375); fr.box(-recess(cid, q * (h + .375)), 4, z0, z1, B, T, src, tag + ':sidePL')
            rc = recess(cid, 0.); fr.box(-rc, 3 - rc, -3, 3, B - 5 / 16 * IN, B, src, tag + ':seat'); fr.box(-rc, 5 / 16 - rc, -3, 3, B - 5 * IN, B - 5 / 16 * IN, src, tag + ':seat'); return True
        if det == '247H' and kind == 'col' or det in ('384A', '384B') and kind == 'col':
            cid = e['id']; h = bf / 2; rc = recess(cid, 0.); L = 12; p = piece(cid); w = min(6, p['W1'] / 2 - .1) if p.get('W1') else 6
            src = S(f'6-AB1-{"53.3 detail 247H" if det == "247H" else "191 detail " + det}: seat L8 x 6 x 1 x 1\'-0" welded 5/8 to the column, 2L4 x 3 1/2 x 5/16 x 0\'-6" on the box\'s foot, 4 - 3/4"; 2L3 x 3 x 5/16 x 0\'-4" at its top, welded 1/4')
            fr.box(-rc, 8 - rc, -w, w, B - 1 * IN, B, src, tag + ':seat'); fr.box(-rc, 1 - rc, -w, w, B - 6 * IN, B - 1 * IN, src, tag + ':seat')
            for q in (-1, 1):
                z0, z1 = sd2(q, h, h + 3.5); fr.box(.4, 6.4, z0, z1, B, B + 5 / 16 * IN, src, tag + ':footL'); z0, z1 = sd2(q, h, h + 5 / 16); fr.box(.4, 6.4, z0, z1, B + 5 / 16 * IN, B + 4 * IN, src, tag + ':footL')
                for a in (1.9, 4.9): fr.bolt(a, q * (h + 2.1), None, 'e', B - 1 * IN, B + 5 / 16 * IN, .75, src)
                z0, z1 = sd2(q, h, h + 3); r2 = recess(cid, q * (h + 1)); fr.box(-r2, 5 / 16 - r2, z0, z1, T - 5 * IN, T - 1 * IN, src, tag + ':topL'); z0, z1 = sd2(q, h, h + 5 / 16); fr.box(5 / 16 - r2, 3 - r2, z0, z1, T - 5 * IN, T - 1 * IN, src, tag + ':topL')
            return True
        if det in ('384A', '384B') and kind != 'col':                # the tubes on the 16 x 4 box
            aw = 0.; h = bf / 2; src = S(f'6-AB1-191 detail {det}: 2L3 x 3 x 5/16 x 0\'-4" beside the tube, welded 1/4 to it and the box; an erection seat L3 x 3 x 5/16 under it')
            for q in ((-1, 1) if m['no'] != 4689 else (1,)): z0, z1 = sd2(q, h, h + 3); fr.box(0, 5 / 16, z0, z1, B + 1 * IN, B + 5 * IN, src, tag + ':L'); z0, z1 = sd2(q, h, h + 5 / 16); fr.box(5 / 16, 3, z0, z1, B + 1 * IN, B + 5 * IN, src, tag + ':L')
            fr.box(0, 3, -1.5, 1.5, B - 5 / 16 * IN, B, src, tag + ':seat')
            bxT = n.girder_of(m, end)['m']; bB = bxT['top'] - dims(bxT)[0] * IN; fr.box(0, 5 / 16, -1.5, 1.5, max(B - 3 * IN, bB), B - 5 / 16 * IN, src, tag + ':seat'); return True
        if det == '386A' and kind == 'col':
            cid = e['id']; src = S('6-AB1-193 detail 386A: PL P 4 x 1/2 x 0\'-6" on the column in line with its side plate, C.P. (Detail 1), 2 - 3/4" @ 3" through the 8B13\'s web, a filler PL 4 x 1/2'); q = 1
            em = (T + B) / 2; fr.box(-recess(cid, tw / 2 + .25), 3.5, tw / 2, tw / 2 + .5, em - 2.75 * IN, em + 2.75 * IN, src, tag + ':plate')
            for el in rows(2, 3, em): fr.bolt(1.9, 0, el, 's', -tw / 2, tw / 2 + .5, .75, src)
            return True
        if det == '386A':
            aw, gd = girder_face(); src = S('6-AB1-193 detail 386A: PL 6 x 3/8 x 0\'-10" on the tube\'s end, C.P., 4 - 3/4" to the 8B13\'s web'); em = (T + B) / 2; fr.box(-.375, 0, -4.4, 5, em - 2.75 * IN, em + 2.75 * IN, src, tag + ':endPL')
            for q in (-1, 1):
                for el in rows(2, 3, em): fr.bolt(0, q * 3.4, el, 'a', 0, -.375 - gd['tw'], .75, src)
            return True
        if det == '387A':
            c = min((c for c in C.values() if c['id'] in ('701', '708')), key=lambda c: abs(c['x'] - fr.F)); sd = 1 if c['z'] > fr.lat else -1
            src = S(f'6-AB1-194 detail 387A at {c["id"]}: PL 6 x 3/8 x 1\'-0" on the column\'s side at its end, welded 3/8; a plate 3/8 on the tube\'s end, 2 - 3/4" @ 9" through both'); em = (T + B) / 2
            fr.box(-.75, -.375, -3, 3, em - 6 * IN, em + 6 * IN, src, tag + ':PL'); fr.box(-.375, 0, -3, 3, em - 6 * IN, em + 6 * IN, src, tag + ':endPL')
            for v in (-4.5, 4.5): fr.bolt(0, -sd * .75, em + v * IN, 'a', 0, -.75, .75, src)
            return True
        if det == '451':
            aw, gd = girder_face(); gm = gd['m']; h = bf / 2; src = S('6-AB2-102 detail 451: 2L3 x 3 x 5/16 x 0\'-6" on the tube\'s sides, welded 1/4, 2 - 3/4" @ 3" each to the web'); em = (T + B) / 2; t = 5 / 16; Hh = 2.75
            if gm.get('kind') == 'box': src = src.replace(', 2 - 3/4" @ 3" each to the web', ' to it and the box')
            lo, hi = max(gd['lo'], B + .1 * IN), min(gd['hi'], T - .1 * IN); lo, hi = max(lo, em - Hh * IN), min(hi, em + Hh * IN)
            for q in (-1, 1):
                z0, z1 = sd2(q, h, h + 3); fr.box(aw, aw + t, z0, z1, lo, hi, src, tag + ':angle'); z0, z1 = sd2(q, h, h + t); fr.box(aw + t, aw + 3, z0, z1, lo, hi, src, tag + ':angle')
                if gm.get('kind') != 'box':
                    for el in rows(2, min(3, (hi - lo) / IN - 2.4), (lo + hi) / 2): fr.bolt(aw, q * (h + 1.75), el, 'a', aw + t, aw - gd['tw'], .75, src)
            return True
        if det in ('498',) and kind == 'free':
            gm = next(o for o in n.members if o['no'] == 4943); src = S('6-AB2-148 detail 498: a piece of 12B14 standing on the beam below, welded 1/4 to its flange; PL 6 1/2 x 3/8 x 0\'-10" on the tube\'s end, 4 - 3/4" through the piece\'s web'); f = -.375; e0 = gm['top']; hw = 11.91 / 2; w_ = .2
            fr.box(f, 0, -5, 5, B - .25 * IN, B + 6.25 * IN, src, tag + ':endPL'); fr.box(f - w_, f, -hw + .225, hw - .225, e0, T + .4 * IN, src, tag + ':piece')
            for q in (-1, 1): z0, z1 = sd2(q, hw - .225, hw); fr.box(f - w_ / 2 - 1.985, f - w_ / 2 + 1.985, z0, z1, e0, T + .4 * IN, src, tag + ':piece')
            for q in (-1, 1):
                for el in rows(2, 3, B + 3 * IN): fr.bolt(0, q * 3.6, el, 'a', 0, f - w_, .75, src)
            return True
        if det == '499':
            # the beam over the tube's end: the nearest one whose foot is at the tube's top
            gm = min((o for o in n.members if n.axis(o) != fr.ax and not o.get('kind') and abs(o['top'] - dims(o)[0] * IN - T) < .06 and min(o['a'][1 - fr.ax], o['b'][1 - fr.ax]) - .1 < fr.lat < max(o['a'][1 - fr.ax], o['b'][1 - fr.ax]) + .1), key=lambda o: abs(o['a'][fr.ax] - fr.F))
            gd_, gb, gf, gw = dims(gm); gB = gm['top'] - gd_ * IN; gg = gage(gb); t = .4375; a0 = -t; src = S(f'6-AB2-150 detail 499: L8 x 4 x 7/16 x 1\'-0" under {gm["no"]}\'s bottom flange, 2 - 3/4" 6" apart, the tube\'s end welded 1/4 to its 8" leg')
            top = gB; fr.box(a0, 0, -6, 6, top - 8 * IN, top, src, tag + ':L'); fr.box(-4, a0, -6, 6, top - t * IN, top, src, tag + ':L')
            if T > top + 1e-4: n.notes.append(f'{m["no"]} {end}: the tube stands {(T - top) / IN:.2f}" over {gm["no"]}\'s foot')
            for s in (-3, 3): fr.bolt(-(gb / 2 - gg / 2) - t, s, None, 'e', top - t * IN, gB + gf * IN, .75, src)
            return True
        if det == '453A' and kind == 'box':
            b_ = n.members[e['bi']]; hb = dims(b_)[1] / 2; c0 = -m.get('off_', .5) - hb; src = S('6-AB2-104 detail 453A: PL 1/2 top and bottom across the two beams and the box between them, C.P. to it, 7/8" bolts 2" off the box and @ 3"; PL 3/8 on the box\'s side, 3/4" @ 3" through the web')
            bT, bB = b_['top'], b_['top'] - dims(b_)[0] * IN; low = min(B, bB); ra = (1.5, 4.5, 7.5); f_ = -.5
            fr.box(f_, 9.2, -bf / 2, bf / 2, T, T + .5 * IN, src, tag + ':topPL'); fr.box(c0, 9.2, -bf / 2, bf / 2, low - .5 * IN, low, src, tag + ':seatPL')
            if bB - low > 1e-4: fr.box(c0, c0 + hb, -bf / 2, bf / 2, low, bB, src + '; a fill under the box (the beams are deeper)', tag + ':fill')
            bolts(ra, two, False, .5, .875, src, low=low); bolts(ra, two, True, .5, .875, src); n.tab(fr, m, end, dict(n=4, p=3, t=.375, d=.75, a=2.25), src, tag, a_from=f_); return True
        if det == '282B' and kind == 'box':
            b_ = n.members[e['bi']]; cid = '703'; c = C[cid]; p = piece(cid); hb = dims(b_)[1] / 2; sd = 1 if c['z'] > fr.lat else -1; gap = (abs(c['z'] - fr.lat) - c['sz'] / 2) / IN; s0, s1 = sorted((sd * gap, -sd * (bf / 2 + .5)))
            w0, w1 = [(fr.F - v) * fr.sg / IN for v in (c['x'] + c['sx'] / 2, c['x'] - c['sx'] / 2)]; w0, w1 = sorted((w0, w1)); st = w1 - p['T2'] / 2; low = min(B, b_['top'] - dims(b_)[0] * IN)
            src = S('6-AB1-89 / 89.1 detail 282B at 703: PL Q 7/8 under this beam and the box at the column\'s corner, on PL P 5/8 (A 1\'-3") under each of the column\'s side plates, PL R 7/8 on top (shimmed), both 0\'-9" past the column, C.P. to it; PL S 3 x 7/8 in its recess; K 8 - 1 1/8" each flange, 2 1/2" each way of P and 3" on')
            fr.box(w0, w1 + 9, s0, s1, low - .875 * IN, low, src, tag + ':seatPL'); fr.box(w0, w1 + 9, s0, s1, T, T + .875 * IN, src, tag + ':topPL')
            bB = b_['top'] - dims(b_)[0] * IN
            if bB - low > 1e-4: fr.box(-m.get('off_', .5) - 2 * hb, -m.get('off_', .5), s0, s1, low, bB, src + '; a fill under the box', tag + ':fill')
            for a in (w0 + p['T2'] / 2, st): fr.box(a - .3125, a + .3125, s0, s1, low - 15 * IN, low - .875 * IN, src, tag + ':stiffener')
            cc = (w0 + w1) / 2; W = p['W1'] / 2 - .75; z0, z1 = sorted((sd * (gap + 1.5), sd * (gap - 1.5)))
            fr.box(cc - W, cc + W, z0, z1, T + .875 * IN, T + 1.75 * IN, src, tag + ':S'); fr.box(cc - W, cc + W, z0, z1, low - 1.75 * IN, low - .875 * IN, src, tag + ':S')
            ra = [st + v for v in (-5.5, -2.5, 2.5, 5.5)]; bolts([a for a in ra if a > 1], two, False, .875, 1.125, src, low=low); bolts([a for a in ra if a > 1], two, True, .875, 1.125, src); return True
        if det == '282B' and kind == 'col': return True            # (the box stands on the 700 line's plates: built with 662's end)
        if det == '254A' and kind == 'beside':
            c = C[e['id']]; hb = c['sx'] / 2 / IN; off = abs(m[end][0] - c['x']) / IN; ed = hb - off; low = min(B, T - 16 * IN); fill = (B - low) / IN; gap = (abs(c['z'] - fr.lat) - c['sz'] / 2) / IN; sd = 1 if c['z'] > fr.lat else -1
            src = S('6-AB1-59 / 59.1 detail 254A: PL P 3/8 (A 1\'-0") under the column\'s side plate, K 4 - 3/4" each flange through PL Q 1/2')
            s0, s1 = sorted((sd * gap, -sd * (bf / 2 + .05))); fr.box(ed - .4375, ed - .0625, s0, s1, low - 12.5 * IN, low - .5 * IN, src, tag + ':stiffener')
            if fill > 1e-3: fr.box(0, ed + 6.25, -bf / 2, bf / 2, low, B, src + f'; a fill {fill:.2f}" under the flange (the box\'s bottom is lower)', tag + ':fill')
            bolts((ed + 2, ed + 5), two, False, .5, .75, src, low); bolts((ed + 2, ed + 5), two, True, .5, .75, src); return True
        if det == '481' and bx is False:
            src = S('6-AB2-132 detail 481A: a piece of ST6WF22.5 welded to the box\'s side, 4 - 3/4" through its stem and the web'); f = -1.1; em = (T + B) / 2; hh = 5.6
            fr.box(f, f + .576, -4.02, 4.02, em - hh * IN, em + hh * IN, src, tag + ':T'); fr.box(f + .576, f + 6.03, tw / 2, tw / 2 + .336, em - 4.75 * IN, em + 4.75 * IN, src, tag + ':T')
            for a in (1.6, 3.9):
                for el in rows(2, 3, em): fr.bolt(a, 0, el, 's', -tw / 2, tw / 2 + .336, .75, src)
            return True
        if det == '483' and bx:
            up = next(o for o in n.members if o['no'] in (4956, 4957, 4214, 4215, 4216, 4114, 4131) and abs(o['a'][1] - fr.F) < .6 and min(o['a'][0], o['b'][0]) < fr.lat < max(o['a'][0], o['b'][0])); ud, ub, uf, uw = dims(up); uB = up['top'] - ud * IN; f = -.02; h = bf / 2
            src = S(f'6-AB2-134 detail 483: hung from {up["no"]}: a piece of 15[33.9 down from its flange, C.P. / 3/8, 3/8" stiffeners in its web over the piece\'s flanges, 2L4 x 3 1/2 x 3/8 on the box, 3 - 3/4" @ 5" each'); em = (T + B) / 2; bot = B + 1.2 * IN
            fr.box(f - .4, f, -7.5, 7.5, bot, uB, src, tag + ':piece')
            for q in (-1, 1): z0, z1 = sd2(q, 6.85, 7.5); fr.box(f - 3.4, f - .4, z0, z1, bot, uB, src, tag + ':piece')
            for q in (-1, 1):
                z0, z1 = sd2(q, 6.99, 7.365); fr.box(f - ub / 2 - .02 + uw / 2, f - .1, z0, z1, uB + uf * IN + .9 * IN * 0, up['top'] - uf * IN, src, tag + ':stiffenerW') if False else None
                z0, z1 = sd2(q, h, h + 3.5); fr.box(f, f + .375, z0, z1, em - 6.25 * IN, em + 6.25 * IN, src, tag + ':angle'); z0, z1 = sd2(q, h, h + .375); fr.box(f + .375, f + 4, z0, z1, em - 6.25 * IN, em + 6.25 * IN, src, tag + ':angle')
                for el in rows(3, 5, em): fr.bolt(0, q * (h + 2.1), el, 'a', f + .375, f - .4, .75, src)
                # the stiffeners in the hanging beam's web, on this side, over the piece's flanges
                r = .37; z0, z1 = sd2(q, 7.0, 7.375); w1 = -.02 - ub / 2 + uw / 2
                fr.box(w1 + r, -.02, z0, z1, uB + uf * IN, up['top'] - uf * IN, src, tag + ':stiffenerW'); fr.box(w1, w1 + r, z0, z1, uB + (uf + r) * IN, up['top'] - (uf + r) * IN, src, tag + ':stiffenerW')
            return True
        if det == '494A' and kind == 'free':
            up = next(o for o in n.members if o['no'] == 4215 and abs(o['a'][1] - fr.F) < .6); ud, ub, uf, uw = dims(up); uB = up['top'] - ud * IN; f = -.02
            src = S('6-AB2-145 detail 494A: hung from 4215: a piece of 12[20.7 down from its flange, C.P. / 5/16, 3/8" stiffeners in its web over the piece\'s flanges, the 26.5K standard connection (2L4 x 3 1/2 x 5/16, 2 rows of 3/4") to the piece\'s web'); em = (T + B) / 2; bot = em - 4.5 * IN; t = 5 / 16
            fr.box(f - .28, f, -6, 6, bot, uB, src, tag + ':piece')
            for q in (-1, 1):
                z0, z1 = sd2(q, 5.5, 6); fr.box(f - 2.942, f - .28, z0, z1, bot, uB, src, tag + ':piece')
                z0, z1 = sd2(q, tw / 2, tw / 2 + 4); fr.box(f, f + t, z0, z1, em - 2.75 * IN, em + 2.75 * IN, src, tag + ':angle'); z0, z1 = sd2(q, tw / 2, tw / 2 + t); fr.box(f + t, 3.5, z0, z1, em - 2.75 * IN, em + 2.75 * IN, src, tag + ':angle')
                r = .37; z0, z1 = sd2(q, 5.56, 5.94); w1 = -.02 - ub / 2 + uw / 2
                fr.box(w1 + r, -.02, z0, z1, uB + uf * IN, up['top'] - uf * IN, src, tag + ':stiffenerW'); fr.box(w1, w1 + r, z0, z1, uB + (uf + r) * IN, up['top'] - (uf + r) * IN, src, tag + ':stiffenerW')
            for el in rows(2, 3, em):
                fr.bolt(2.25, 0, el, 's', -tw / 2 - t, tw / 2 + t, .75, src)
                for q in (-1, 1): fr.bolt(0, q * (tw / 2 + 2.5), el, 'a', f + t, f - .28, .75, src)
            return True
        if det == '497' and kind == 'free':
            up = min((o for o in n.members if o['no'] in (4960, 4480, 4476)), key=lambda o: abs(o['a'][fr.ax] - fr.F)); ud, ub, uf, uw = dims(up); uB = up['top'] - ud * IN; src = S(f'6-AB2-148 detail 497: hung under {up["no"]} by two pieces of 18[42.7 back to back, a flange of each bolted under its bottom flange (4 - 3/4"), their webs each side of this beam\'s, 4 - 3/4" 1 1/2" and 4 1/2" under the cut'); cu = T - e.get('cope_top', 0); bot = cu - 6. * IN
            for q in (-1, 1):
                z0, z1 = sd2(q, tw / 2, tw / 2 + .45); fr.box(0, ub, z0, z1, bot, uB - .625 * IN, src, tag + ':piece'); z0, z1 = sd2(q, tw / 2, tw / 2 + 3.95); fr.box(0, ub, z0, z1, uB - .625 * IN, uB, src, tag + ':piece')
                for a in (ub / 2 - gage(ub) / 2, ub / 2 + gage(ub) / 2): fr.bolt(a, q * 2.4, None, 'e', uB - .625 * IN, uB + uf * IN, .75, src)
            for a in (1.25, 4.25):
                for v in (1.5, 4.5): fr.bolt(a, 0, cu - v * IN, 's', -tw / 2 - .45, tw / 2 + .45, .75, src)
            return True
        if det in ('518', '520'):
            f = 'hang'
            if m.get('kind') == 'box':                               # a tube's end: a piece of 8I18.4 (8 x 4, tf 0.425, tw 0.27) across it, its web on the hanger's leg (518) / on a plate (520)
                hx = min((h_ for h_ in n.extra['hang']), key=lambda h_: abs(h_[0] - fr.F)); src = S('6-AB2-165 detail 518: a piece of 8I18.4 on the tube\'s end, C.P. / 1/4, 2 - 3/4" @ 3" through its web and the hanger\'s leg' if det == '518' else '6-AB2-167 detail 520: a piece of 8I18.4 on the tube\'s end, 2 - 3/4" @ 3" through its web and a PL 4 x 3/8 x 0\'-10" on the hanger')
                em = (T + B) / 2; s_ = hx[2]; ls = (hx[1] - fr.lat) / IN          # the leg's outer face across the tube
                fr.box(-.425, 0, -2, 2, em - 3.5 * IN, em + 3.5 * IN, src, tag + ':piece')
                L = abs(hx[0] - fr.F) / IN
                if det == '518': q = 1; w0 = ls; fr.box(-L + .25, -.425, w0, w0 + .27, em - 3.5 * IN, em + 3.5 * IN, src, tag + ':piece'); a_ = -L + 2.0 + .25; [fr.bolt(a_, 0, el, 's', w0 + .27, w0 - .375, .75, src) for el in rows(2, 3, em)]
                else:
                    w0 = ls + .375; fr.box(-4.5, -.425, w0, w0 + .27, em - 3.5 * IN, em + 3.5 * IN, src, tag + ':piece')
                    for el in rows(2, 3, em): fr.bolt(-L + 2., 0, el, 's', w0 + .27, ls - (.375 if fr.sg < 0 else 0), .75, src)          # (on the east side through the hanger's leg too)
                    kk = ('520', 1)
                    if kk not in done: done.add(kk); c_ = -L; fr.box(-L - 4.6, -L + 4.6, ls, ls + .375, em - 3.5 * IN, em + 3.5 * IN, src, tag + ':PL')
                return True
            hx = min((h_ for h_ in n.extra['hang']), key=lambda h_: abs(h_[0] - (m[end][0] + (m.get('back', 1) * (bf / 2) * IN if chan else 0)))); src = S(f'6-AB2-{"165 detail 518: 3 - 7/8\"" if det == "518" else "167 detail 520: 3 - 3/4\""} @ 3" through the web and the hanger\'s leg, the flanges cut 4 1/2" back')
            db = .875 if det == '518' else .75; em = (T + B) / 2; q = hx[2]; w = tw / 2
            for el in rows(3, 3, em): fr.bolt(1.9, 0, el, 's', -q * w, q * (w + .375), db, src)
            return True
        if det == '519':
            src = S('6-AB2-166 detail 519: L6 x 4 x 3/8 x 0\'-3" in the corner, welded 5/16 to the tube, 2 - 3/4" through the channel\'s web')
            if chan:
                q = -m.get('back', 1); em = T - 3 * IN; z0, z1 = sd2(q, tw / 2, tw / 2 + 2.4); fr.box(-.5, -.125, z0, z1, em - 1.5 * IN, em + 1.5 * IN, src, tag + ':L'); z0, z1 = sd2(q, tw / 2, tw / 2 + .375); fr.box(-.125, 5.5, z0, z1, em - 1.5 * IN, em + 1.5 * IN, src, tag + ':L')
                for a in (1.6, 4.3): fr.bolt(a, 0, em, 's', -q * tw / 2, q * (tw / 2 + .375), .75, src)
            return True
        if det == '496':
            q = -m.get('back', 1); em = (T + B) / 2; src = S('6-AB2-147 detail 496: L6 x 4 x 3/8 x 0\'-3" in the corner, welded 1/4 to the tube, 2 - 3/4" 2 1/4" apart through the channel\'s web'); z0, z1 = sd2(q, tw / 2, tw / 2 + 1.5); fr.box(-.5, -.125, z0, z1, em - 1.5 * IN, em + 1.5 * IN, src + ' (its 4" leg cut to the channel\'s toes)', tag + ':L'); z0, z1 = sd2(q, tw / 2, tw / 2 + .375); fr.box(-.125, 5.5, z0, z1, em - 1.5 * IN, em + 1.5 * IN, src, tag + ':L')
            for a in (1.75, 4.25): fr.bolt(a, 0, em, 's', -q * tw / 2, q * (tw / 2 + .375), .75, src)
            return True
        if det == '332A':
            src = S('6-AB1-139 detail 332A: a piece of ST8WF20 on 704\'s flange under the channel, welded 1/4, 2 - 3/4" through its foot; L4 x 3 x 5/16 x 0\'-6" on top, welded'); c = C['704']; sd = 1 if c['x'] > fr.lat else -1; fx = (abs(c['x'] - fr.lat) / IN - 19.02 / 2); ac = abs(c['z'] - fr.F) / IN; far = -sd * (bf - tw / 2)
            s0, s1 = sorted((sd * fx, far)); fr.box(ac - 3.5, ac + 3.5, s0, s1, B - .505 * IN, B, src, tag + ':seat'); fr.box(ac - .16, ac + .16, s0, s1, B - 8 * IN, B - .505 * IN, src, tag + ':seat')
            for a in (ac - 1.75, ac + 1.75): fr.bolt(a, -sd * (tw / 2 + 1.3), None, 'e', B - .505 * IN, B + tf * IN, .75, src)
            h0, h1 = sorted((sd * fx, sd * (fx - 4))); v0, v1 = sorted((sd * fx, sd * (fx - 5 / 16))); fr.box(ac - 3, ac + 3, h0, h1, T, T + 5 / 16 * IN, src, tag + ':topL'); fr.box(ac - 3, ac + 3, v0, v1, T + 5 / 16 * IN, T + 3 * IN, src, tag + ':topL'); return True
        if det == '268A':
            if m['shape'] == '16B26':
                return True                                     # the piece itself: welded C.P. to the column, the beams' angles on its web
            # v2.12.6 (the user, F1I: "make sure connectors are on the correct side"): section a-a: the outer channels (15[, 6[) stand with their backs flush with the piece's end, their angles INSIDE, between the
            # toes, back along the piece's web: L 4 x 4 x 3/8 x 0'-8 1/2" (3 rows, 2 1/2" from the end), L 7 x 4 x 3/8 x 0'-4" (2 bolts, 2 1/2" and 5 1/2"); sections b-b / c-c: welded 5/16 to the beams, the bolts only through the
            # piece's web, shared by the two sides.  The inner line's (12WF31, 5[): on the side away from the column, both 0'-8 1/2" long.
            aw, gd = girder_face(); wg = gd['tw']; t = .375; outer = m['shape'].startswith(('15CH', '6CH')); top3 = [T - v * IN for v in ((3, 6, 9) if outer else (2.5, 5.5, 8.5))]
            if outer:
                q = -m['back']; b0 = m['back'] * tw / 2; base = b0 + q * tw
                big = m['shape'].startswith('15CH')
                src = S('6-AB1-73 detail 268A, section a-a: ' + ('L 4 x 4 x 3/8 x 0\'-8 1/2", 3 - 3/4" @ 3", 2 1/2" from the piece\'s end' if big else 'L 7 x 4 x 3/8 x 0\'-4", 2 - 3/4" at 2 1/2" and 5 1/2" from the piece\'s end') + '; inside the channel, welded 5/16 to its web')
                e0, e1 = (top3[1] - 4.25 * IN, top3[1] + 4.25 * IN) if big else (top3[0] - 2 * IN, top3[0] + 2 * IN); Lp = 4 if big else 7
                if big: [fr.bolt(0, b0 + q * 2.5, y, 'a', t, -wg - (t if y == top3[0] else 0), .75, src) for y in top3]
                else: fr.bolt(0, b0 + q * 5.5, top3[0], 'a', t, -wg, .75, src)
            else:
                q = -1 if fr.lat < 0 else 1; b0 = base = q * tw / 2; Lp = 4; e0, e1 = top3[1] - 4.25 * IN, top3[1] + 4.25 * IN
                src = S('6-AB1-73 detail 268A, section b-b: L 4 x 4 x 3/8 x 0\'-8 1/2", 3 - 3/4" @ 3" through the piece\'s web, welded 5/16 to the beam\'s web, on the side away from the column')
                if not chan: [fr.bolt(0, b0 + q * 2.25, y, 'a', t, -wg - t, .75, src) for y in top3]
            z0, z1 = sorted((base, base + q * Lp)); fr.box(0, t, z0, z1, e0, e1, src, tag + ':angle'); z0, z1 = sorted((base, base + q * t)); fr.box(t, 3.5, z0, z1, e0, e1, src, tag + ':angle'); return True
        if det in ('521', '522'):
            if kind == 'beam':
                aw, gd = girder_face(); src = S('6-AB2-168 detail 522: L7 x 4 x 3/8 x 0\'-4" / L4 x 3 1/2 x 3/8 x 1\'-0" on the channel\'s web, welded 5/16, 7/8" bolts to the beam\'s web' if det == '522' else '6-AB2-168 detail 521: L4 x 4 x 5/16, welded 5/16 to the channel, 2 - 3/4" @ 3" to the beam\'s web')
                q = -m.get('back', 1); nr = 4 if d > 10 else 1; t = .375 if det == '522' else 5 / 16; lo, hi = n.web_zone(m, end); lo, hi = max(lo, gd['lo']), min(hi, gd['hi']); H = min(12 if nr == 4 else 4, (hi - lo) / IN); em = (lo + hi) / 2; Lo = min(3.5 if nr == 4 else 4, 4)
                if det == '521': nr = 2; H = min(5., (hi - lo) / IN)
                z0, z1 = sd2(q, tw / 2, tw / 2 + Lo); fr.box(0, t, z0, z1, em - H / 2 * IN, em + H / 2 * IN, src, tag + ':angle'); z0, z1 = sd2(q, tw / 2, tw / 2 + t); fr.box(t, 4, z0, z1, em - H / 2 * IN, em + H / 2 * IN, src, tag + ':angle')
                for el in rows(nr, min(3, (H - 2.2) / max(nr - 1, 1)), em): fr.bolt(0, q * (tw / 2 + 2.3), el, 'a', t, -gd['tw'], .875 if det == '522' else .75, src)
            return True                                           # (on the L 4 x 4 hanger: the channel's end welded to it)

        # ================================================================ beams on beams
        if det == '170E':
            aw, gd = girder_face(); n.tab(fr, m, end, dict(n=4, p=3, t=7 / 16, d=.75, a=aw + 2.5, cols=2), S('6-AB2-73 / 73.1 detail 170E: PL P 7/16 welded to the girder\'s web, K 8 - 3/4" @ 3" in two lines 3" apart, the beam coped'), tag, a_from=aw); return True
        if det in ('170B', '170C'):
            aw, gd = girder_face(); nr = 3
            n.tab(fr, m, end, dict(n=nr, p=3, t=3 / 8, d=.875, a=aw + 2.5, cols=2), S(f'6-AB2-73 / 73.1 detail {det}: PL P 3/8 welded to the girder\'s web, K 6 - 7/8" @ 3" in two lines 3" apart, the beam coped'), tag, a_from=aw); return True
        if det == '172A':
            aw, gd = girder_face(); nr, db = (7, 1.) if d > 20 else (4, .875)
            n.tab(fr, m, end, dict(n=nr, p=2.75 if d > 20 else 3, t=.5, d=db, a=2.4), S(f'6-AB2-74 detail 172A: PL P 4 x 1/2 welded 3/8 to the girder\'s web, {nr} - {FR(db)}" in one line through this one'), tag, a_from=aw); return True
        if det in ('175', '175A'):
            aw, gd = girder_face(); n.tab(fr, m, end, dict(n=3, p=3, t=.375, d=.875, a=2.4), S('6-AB2-77 detail 175A: PL 4 x 3/8 welded 5/16 to the girder\'s web, 3 - 7/8" @ 3" through this one'), tag, a_from=aw); return True
        if det == '335A' and kind == 'beam':
            aw, gd = girder_face(); n.web_angles(fr, m, end, 2, 5 / 16, 3.5, 4, .75, S('6-AB1-142 detail 335A: "Std. conn. 26.5K" into the beam passing the column (2L4 x 3 1/2 x 5/16, 2 rows 3/4" A325 @ 3")'), tag, gird=gd, plan=n.PLANOF.get((i, end))); return True
        if det[:3] == '515' and kind == 'beam':
            aw, gd = girder_face(); gm = gd['m']; gdp, gb, gf, gw = dims(gm); deep = d > 10; kc = '26.5K' if deep else '17.4K'
            n.web_angles(fr, m, end, 2, 5 / 16, 3.5, 4, .75, S(f'6-AB2-162 detail {det}: the {kc} standard connection (2L4 x 3 1/2 x 5/16, 3/4" A325 @ 3")'), tag, gird=gd, plan=n.PLANOF.get((i, end)))
            opp = next((o for o in n.members for oe in 'ab' if o is not m and n.axis(o) == fr.ax and o['ends'][oe].get('gi') == e['gi'] and abs(o[oe][1 - fr.ax] - fr.lat) < .05 and abs(o[oe][fr.ax] - fr.F) < .3), None)
            if not opp: return True
            c0 = -gw / 2; low = min(B, opp['top'] - dims(opp)[0] * IN); r0 = gb / 2 + 1.4 - gw / 2; ra = (r0, r0 + 3, r0 + 6); a1 = ra[-1] + 1.5
            src = S(f'6-AB2-162 detail {det}: the two beams made continuous: PL 8 x 3/4 over the top flanges and the girder\'s, 6 - 1" A490 each side; PL 8 x 3/4 under each bottom flange, C.P. to the girder\'s web, 6 - 1" A490')
            fr.box(c0, a1, -4, 4, T, T + .75 * IN, src, tag + ':topPL'); fr.box(0, a1, -4, 4, low - .75 * IN, low, src, tag + ':seatPL')
            gg = 5.5 if bf > 7 else g; bolts(ra, (-gg / 2, gg / 2), True, .75, 1., src)
            if B - low > .5 * IN:                                   # the 8WF58 opposite a 12WF58: a piece of 12I50 between its flange and the plate, level with the other beam's
                H = (B - low) / IN; s9 = src + f'; a piece of 12I50, {H:.2f}" high, under this shallower beam, its flange (5.477 x 0.659) on the beam\'s, its web on the plate'
                fr.box(r0 - 1.5, a1, -4, 4, B - .659 * IN, B, s9 + ' (its flange taken as wide as the plate for the bolts, ASSUMED)', tag + ':piece'); fr.box(r0 - 1.5, a1, -.3435, .3435, low, B - .659 * IN, s9, tag + ':piece')
                bolts(ra, (-gg / 2, gg / 2), False, .659, 1., src)
            else: bolts(ra, (-gg / 2, gg / 2), False, .75, 1., src, low=low)
            return True
        # ================================================================ 20-AB-4, the frames of 788
        if det == '20-AB-4 B':
            cid = '604' if fr.lat < 0 else '605'; o = m.get('back', 1); src = S(f'20-AB-4 Det. B at {cid}: PL 5/8 C.P. to the column behind the channel\'s web, 4 - 1" @ 3"'); em = (T + B) / 2; z0, z1 = sd2(o, tw / 2, tw / 2 + .625)
            fr.box(-.5 - recess(cid, o) * 0, 3.4, z0, z1, em - 5.75 * IN, em + 5.75 * IN, src, tag + ':plate')
            for el in rows(4, 3, em): fr.bolt(1.8, 0, el, 's', -o * tw / 2, o * (tw / 2 + .625), 1., src)
            return True
        if det == '20-AB-4 A':
            cid = '504' if fr.lat < 0 else '505'; c = C[cid]; o = m.get('back', 1); zf = abs(c['z'] + c['sz'] / 2 - fr.F) / IN; e7 = T - 7 * IN; src = S(f'20-AB-4 Det. A at {cid}: the 7" deep end on a piece of 15[40.0 (a seat 3 1/2" out, 6" wide, 5" down the column\'s end), welded 9/16; a 5/8" stiffener in its web; 1 - 3/4" erection bolt through a lug on the column')
            f_ = -zf                                                  # the column's end face
            z0, z1 = sorted((o * tw / 2 - o * tw, o * tw / 2 - o * 5.5)); z0, z1 = sd2(-o, -tw / 2, 5.5); fr.box(f_, f_ + 3.25, z0, z1, e7 - .65 * IN, e7, src, tag + ':seat') if False else None
            w0, w1 = sorted((o * (tw / 2 + 2.4), -o * 3.5)); fr.box(f_, f_ + 1.4, w0, w1, e7 - .65 * IN, e7, src + '; the seat\'s leg down the column left off: 335A\'s plate and the inner line\'s flange stand there (ASSUMED)', tag + ':seat')
            q = -o; z0, z1 = sd2(q, tw / 2, bf - tw / 2); fr.box(f_ + .1, f_ + .725, z0, z1, e7 + tf * IN, T - tf * IN, src, tag + ':stiffener'); return True
        if det == '788':
            if kind != 'col' and kind != 'beam': return True
            q = -m.get('back', 1); em = (T + B) / 2; t = 5 / 16; src = S('6-AB1-301 detail 788: L3 1/2 x 3 x 5/16, 2 - 3/4" each leg' + (' (welded 5/16 to the column)' if kind == 'col' else ''))
            L_ = 2.2 if bf < 3 else 3; z0, z1 = sd2(q, tw / 2, tw / 2 + L_); fr.box(0, t, z0, z1, em - 3 * IN, em + 3 * IN, src, tag + ':angle'); z0, z1 = sd2(q, tw / 2, tw / 2 + t); fr.box(t, 3.5, z0, z1, em - 3 * IN, em + 3 * IN, src, tag + ':angle')
            gd = n.girder_of(m, end) if kind == 'beam' else None
            for el in rows(2, 3, em):
                fr.bolt(2.1, 0, el, 's', -q * tw / 2, q * (tw / 2 + t), .75, src)
                if gd: fr.bolt(0, q * (tw / 2 + 1.35), el, 'a', t, -gd['tw'], .75, src)
            return True
        return b1(n, i, m, end, det, e, fr, tag, src0)
    return hook
