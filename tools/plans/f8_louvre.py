"""Tower A: the joints of the louvre frame between Floors 7 and 9 (Book 6 6-AB4-18 ... -24, the corners as 19-AB-915 has them), v2.12.2; the frame itself is f8_plan.py's.  Floor 9's own bolts come with its steel."""
import math
from f2_outer import IN
from f2_core import Fr
from connections import gage
from f8_joints import over
from f7_shear import snip
import f8_plan as V
from f7_8_common import S, F7, wcol, SH

L0 = S(6, 7); C_T, B_T, B_D, B_W = .45, .349, 12.16, .237                  # the frame's line; the channel's web, the 12B19's flange, depth, web
def at(c, u_r=False):
    """a post's centre in plan; the way along its wall (toward the higher numbers' or the lower's), the way out"""
    k, a = c[0], wcol(int(c)); return {'1': ((a, -L0), (1., 0.), (0., -1.)), '3': ((a, L0), (1., 0.), (0., 1.)), '2': ((L0, a), (0., 1.), (1., 0.)), '4': ((-L0, a), (0., 1.), (-1., 0.))}[k]
def post(c): d, bf, tf, tw = V.S18[V.LP.get(c, '18WF45')]; return d, bf, tf, tw / 2

def foot(s, J7, c):
    """details G, K and J: the base plate on Floor 7's beam, its deck shelves, the plate for the brace"""
    o, al, out = at(c); d, bf, tf, hw = post(c); j = c in ('138', '338'); k = c in V.LP and not j; end = c[1:] in ('03', '57') and c[0] in '13'; code = 'J' if j else 'K' if k else 'G'; t = .75 if j else .5
    y = (V.F9 + .75 * IN) if j else (V.F9 + .5 * IN) if end else V.F78 + (1.5625 if c in ('217', '243', '417', '443') else 0) * IN + .5 * IN; f = Fr(s, o, al, out, code, {'G': '6-AB4-20', 'K': '6-AB4-22', 'J': '6-AB4-21'}[code], f'the louvre post {c}'); yb = y - t * IN; r = over(J7, *o, yb, True)
    if not r: return s.note('nothing under the post')
    m, ax, off, _, _ = r; sh = J7['shapes'][m['shape']]; T = m['top']; cov = (yb - T) / IN; g = gage(sh['bf']) / 2; w2 = 3.75 if j else 4.75; w = f'base PL {w2 * 2:g} x {"3/4" if j else "1/2"} x 1\'-8", 4 - 3/4"'
    f.flat(-w2, w2, -10, 10, yb, y, 'plate', w); ba, br = (2.75, g) if j else (g, 3.)
    for a in (-ba, ba):
        for r_ in (-br, br): f.up(a, r_, y, .75, (t + max(cov, 0) + sh['tf']) * IN, w)
    if end:
        for q in (-1, 1): f.flat(*sorted((q * (w2 - 1), q * (w2 + 2))), -11, 11, yb - .375 * IN, yb, 'plate', 'deck shelf PL 3 x 3/8 x 1\'-10" (103, 157, 303, 357)')
    if j:
        for q in (-1, 1):
            f.flat(-4.5, 4.5, *sorted((q * 9, q * 12)), yb - .375 * IN, yb, 'plate', 'deck shelf PL 3 x 3/8 x 0\'-9"'); snip(f, 0, .5, q * sh['tw'] / 2, q * sh['bf'] / 2, T - (sh['d'] - sh['tf']) * IN, T - sh['tf'] * IN, 'stiffener', 'stiffener PL 1/2" each side in the 12WF27')
    if j or k:                                                                                       # the brace comes from the middle of the arm's 12WF27
        q = 1. if wcol(int(V_PAIR[c])) > wcol(int(c)) else -1.; g2 = Fr(s, o, out, (q * al[0], q * al[1]), code, '6-AB4-21' if j else '6-AB4-22', f'the louvre post {c}\'s brace'); w = 'PL 1/2" for the brace, 2 - 3/4"'
        g2.stand(0., .5, [(hw, y), (w2, y), (12.5, y + 5.5 * IN), (12.5, y + 8.5 * IN), (8., y + 13 * IN), (hw, y + 13 * IN)], 'gusset', w)
        top = (abs(wcol(int(V_PAIR[c])) - wcol(int(c))) / 2, V.ARM - V.D('12WF27') - y); L = math.hypot(*top); u = (top[0] / L, top[1] / L)
        for i in (9.6, 12.6): s.bolt((*[g2.p(-.625, u[0] * i)[0]], y + u[1] * i * IN, g2.p(-.625, u[0] * i)[1]), (out[0], 0, out[1]), (0, 1, 0), 1.25 * IN, .75, w + ' through the two angles')
V_PAIR = {'131': '138', '138': '131', '338': '331', '331': '338'}

def apex(s, a, b):
    """detail P: PL 1/2 under the 12WF27, 2 - 3/4" in each pair of angles"""
    o, al, out = at(a); xm = (wcol(int(a)) + wcol(int(b))) / 2; o = (xm, o[1]); f = Fr(s, o, out, al, 'P', '6-AB4-24', f'the braces from {a} and {b}'); yt = V.ARM - V.D('12WF27'); w = 'PL 1/2" under the 12WF27, 2 - 3/4" in each brace'
    f.stand(0., .5, [(-10, yt), (10, yt), (10, yt - 6.5 * IN), (6, yt - 10.5 * IN), (-6, yt - 10.5 * IN), (-10, yt - 6.5 * IN)], 'gusset', w)
    for c in (a, b):
        fy = (V.F9 + .75 * IN) if c in ('138', '338') else V.F78 + .5 * IN; dx, dy = wcol(int(c)) - xm, fy - yt; L = math.hypot(dx, dy)
        for i in (6.4, 9.4): p = f.p(-.625, dx / L * i); s.bolt((p[0], yt + dy / L * i * IN, p[1]), (out[0], 0, out[1]), (0, 1, 0), 1.25 * IN, .75, w)

def head(s, c):
    """details C and F: two slotted angles on the post's web; F: on a 15[33.9 between Floor 9's beams"""
    o, al, out = at(c); d, bf, tf, hw = post(c); j = c in ('138', '338'); ud = V.H9 if j else V.head9(c)[1]; f = Fr(s, o, al, out, 'F' if j else 'C', '6-AB4-20' if j else '6-AB4-19', f'the louvre post {c}'); y = ud - .4 * IN if j else ud; h = 6 if j else 4
    w = f'2 L 6 x {h} x 5/16 x 0\'-10", vertical slots, 3 - 3/4" A307 @ 3" in the post\'s web'
    for q in (-1, 1): f.flat(*sorted((q * hw, q * (hw + .3125))), -5, 5, y - 6 * IN, y, 'angle', w); f.flat(*sorted((q * (hw + .3125), q * (hw + h))), -5, 5, y - .3125 * IN, y, 'angle', w)
    for r in (-3, 0, 3): f.side(-(hw + .3125), r, y - 3.5 * IN, .75, .625 + 2 * hw, w, 'a', 1)
    if j:
        e = 40 + 4.5; w = '15[33.9 between Floor 9\'s beams, 3\'-4" each side, 4 - 3/4" to each (with Floor 9\'s steel)'; f.flat(-e, e, -7.5, 7.5, y, ud, 'channel', w)
        for p in [p for p in s.J['conn_parts'] if p['tag'] == f'louvre:{c}:web']:                   # the post's web notched round the channel's flanges
            s.J['conn_parts'].remove(p); r0, r1 = sorted((p['lo'][2], p['hi'][2])); m = (r0 + r1) / 2; h_ = 6.6 * IN
            for z0, z1, top in ((r0, m - h_, ud - 3.65 * IN), (m - h_, m + h_, p['hi'][1]), (m + h_, r1, ud - 3.65 * IN)): s.J['conn_parts'].append(dict(p, lo=[p['lo'][0], p['lo'][1], round(z0, 5)], hi=[p['hi'][0], round(top, 5), round(z1, 5)]))
            for cell in s.W.g.values(): cell[:] = [(it[0], it[1], ud - 3.65 * IN, *it[3:]) if it[3] == f'part louvre:{c}:web' else it for it in cell]
        for q in (-1, 1): f.flat(-e, e, *sorted((q * 6.85, q * 7.5)), ud - 3.4 * IN, y, 'channel', w)
        for q in (-1, 1):
            for r in (-3, 3): f.up(q * (hw + 3.75), r, y - .3125 * IN, .75, .7125 * IN, 'the angles to the 15[33.9, 3/4" (their number ASSUMED 4)', False)

def pick(stop, c, q, y1):
    """the clip's two bolts through the post's web, inches under the clip's top: clear of what stands on the web's other side"""
    free = lambda e: not any(lo - .75 * IN < e < hi + .75 * IN for lo, hi in stop.get((c, q), [])); e0 = sorted((1. + .1 * k for k in range(34)), key=lambda a: abs(a - 1.25))
    return next(((a, a + g_) for g_ in (3., 2.5, 2.1, 1.9) for a in (1.25, *e0) if a + g_ <= 4.6 and free(y1 - a * IN) and free(y1 - (a + g_) * IN)), None)

def ends(s):
    """details B and E: each girt's end on a stiffened seat angle, a clip angle at the 12B19's web; the clips back to back on one post share their bolts"""
    clip, stop = {}, {}                                                                                  # stop: what stands on the other side of a post's web, El from - to
    cnt = {}
    for lay in (0, 1):                                                                                   # first what stands in the way at each post, then the steel
        for k, rows in V.GIRTS.items():
            cs = [c for c in V.POSTS if c[0] == k]
            for a, b, low in zip(cs, cs[1:], rows):
                for h, up in [(18 + 7 / 12, 1)] + ([low] if low else []):
                    for c, e in ((a, b), (b, a)):
                        o, al, out = at(c); hw = post(c)[3]; q = 1. if wcol(int(e)) > wcol(int(c)) else -1.; y = F7 + h; ys = y if up > 0 else y - (C_T + B_D) * IN; near = c == '338' and abs(h - 13) < .1; y1 = y + (C_T + B_D - (.9 if near else 1.5)) * IN if up > 0 else y - (C_T + 1.5) * IN          # near: behind the seat and the clip here 1173's angles on the same web (102A), 13'-8"
                        if not lay:
                            stop.setdefault((c, -q), []).extend([(ys - 6 * IN, ys + B_T * IN), (y - B_T * IN, y + (C_T + B_T) * IN) if up > 0 else (y - (C_T + B_T) * IN, y), (ys + (C_T + B_D - B_T) * IN, ys + (C_T + B_D) * IN)] + ([(V.ARM - .45 * IN, V.ARM), (V.ARM - 10.4 * IN, V.ARM - 1.6 * IN)] if near else []))
                            if near: stop.setdefault((c, q), []).extend([(V.ARM - .45 * IN, V.ARM), (V.ARM - 10.4 * IN, V.ARM - 1.6 * IN)])
                            cnt[c, round(y1, 3)] = cnt.get((c, round(y1, 3)), 0) + 1; continue
                        if cnt[c, round(y1, 3)] < 2 and not pick(stop, c, q, y1): y1 = next((y1 - .02 * i for i in range(1, 25) if pick(stop, c, q, y1 - .02 * i)), y1)          # (clear of the seat across the web: ASSUMED)
                        f = Fr(s, o, out, (q * al[0], q * al[1]), 'B' if up > 0 else 'E', '6-AB4-18' if up > 0 else '6-AB4-19', f'the louvre girt {a} - {b} at {c}'); g = gage(4.005) / 2; t = .4375
                        w = 'seat L 8 x 6 x 7/16 x 0\'-8" on two PL 3/8", welded to the post\'s web, 4 - 3/4"'; f.flat(-4, 4, hw, hw + 8, ys - t * IN, ys, 'seat', w); s.flat(f.box(-4, 4, hw, hw + t), ys - 6 * IN, ys - t * IN, 'seat', w, quiet=c == '338' and abs(h - 13) < .1)
                        for r in (-3.8, 3.8): f.stand(r, .375, [(hw + t, ys - t * IN), (hw + 7.5, ys - t * IN), (hw + 7.5, ys - (t + .75) * IN), (hw + t + .75, ys - 6 * IN), (hw + t, ys - 6 * IN)], 'gusset', w)
                        for r in (-g, g):
                            for v in (2.75, 5.75): f.up(r, hw + v, ys - t * IN, .75, (t + B_T + (C_T if up > 0 else 0)) * IN, w, False)
                        w = 'the clip angle, L 4 x 3 1/2 x 5/16 x 0\'-5 1/2" (6-AB1-1), 2 - 3/4" each leg'; r0 = B_W / 2
                        f.flat(r0, r0 + .3125, hw, hw + 4, y1 - 5.5 * IN, y1, 'angle', w); f.flat(r0 + .3125, r0 + 3.5, hw, hw + .3125, y1 - 5.5 * IN, y1, 'angle', w)
                        for i in (1.25, 4.25): f.side(-r0, hw + 2.6, y1 - i * IN, .75, .3125 + B_W, w, 'a', 1)
                        clip.setdefault((c, round(y1, 3)), []).append((f, hw, r0, y1, w, q))
    for (c, _), v in clip.items():
        f, hw, r0, y1, w, q = v[0]; 
        for i in (pick(stop, c, q, y1) if len(v) == 1 else None) or (1.25, 4.25): f.s.src = f'Book 6 6-AB4-18 (detail B at the louvre post {c})'; f.side(r0 + 2.1, hw + .3125, y1 - i * IN, .75, .3125 * len(v) + 2 * hw, w + (', the two girts\' together' if len(v) > 1 else ''), 'c', -1)

def corners(s):
    """details M (the stubs' ends) and L (where two walls' meet)"""
    for c in ('103', '157', '202', '258', '303', '357', '402', '458'):
        for h in (10., 18 + 7 / 12):
            o, al, out = at(c); hw = post(c)[3]; q = 1. if wcol(int(c)) > 0 else -1.; y = F7 + h; f = Fr(s, o, out, (q * al[0], q * al[1]), 'M', '6-AB4-23', f'the louvre post {c}'); g = gage(4.005) / 2; yt = y + (C_T + B_D) * IN
            w = 'PL 3/8" x 0\'-6" on top (shimmed), 4 - 3/4"'; f.flat(-3, 3, hw, hw + 8, yt, yt + .375 * IN, 'plate', w); w2 = 'PL 3/8" x 0\'-6" x 0\'-8" on PL 3/8", C.P. to the post\'s web, 4 - 3/4"'; f.flat(-3, 3, hw, hw + 8, y - .375 * IN, y, 'seat', w2)
            f.stand(0., .375, [(hw, y - .375 * IN), (hw + 8, y - .375 * IN), (hw + 8, y - 1.375 * IN), (hw + 1.5, y - 8 * IN), (hw, y - 8 * IN)], 'bracket', w2)
            for r in (-g, g):
                for v in (2.75, 5.75): f.up(r, hw + v, yt + .375 * IN, .75, (.375 + B_T) * IN, w); f.up(r, hw + v, y - .375 * IN, .75, (.375 + C_T + B_T) * IN, w2, False)
    for sx in (-1., 1.):
        for sz in (-1., 1.):
            for h in (10., 18 + 7 / 12):
                y = F7 + h; f = Fr(s, (sx * L0, sz * L0), (sx, 0.), (0., -sz), 'L', '6-AB4-22', 'the corner'); w = '2 L 3 x 3 x 3/8 x 0\'-6", welded to the one 12B19, 2 - 3/4" in the other\'s web'; ym = y + (C_T + B_D / 2) * IN      # a out along x, c in along z
                f.flat(-15.5, -3.5, -7, 7, y - .375 * IN, y, 'plate', 'PL 3/8" under both channels, 5/16 welds')
                r0 = B_W / 2
                for q in (-1, 1): f.flat(*sorted((q * r0, q * (r0 + .375))), r0, r0 + 3, ym - 3 * IN, ym + 3 * IN, 'angle', w); f.flat(*sorted((q * (r0 + .375), q * (r0 + 3))), r0, r0 + .375, ym - 3 * IN, ym + 3 * IN, 'angle', w); f.side(q * (r0 + 1.8), r0 + .375, ym, .75, .375 + B_W, w, 'c', -1)

def add(s, J7):
    for c in V.POSTS: foot(s, J7, c); head(s, c)
    apex(s, '131', '138'); apex(s, '338', '331'); ends(s); corners(s)
