"""v2.10.4: the ledges along the north wall (columns 103 - 124) and the south one (357 - 336) that carry the wall side of the plaza's stairs: Book 8 8-AB3-47.2 (C, D-D), 47.3 (E-E, F-F, G-G), 47.4 (H).
Tower A's own concrete, cast on the seats of the columns; the stairs themselves are the plaza contract's (A-A-21: "for plans, dimensions and details see Plaza contract drawings") and are not built.
rakes() -> pieces for src/building/concrete.ts: a bar along the stair (x east, El), its top's line from (x0, e0) with the slope k, `t` thick square to it, z0 - z1 across, its ends cut by planes in the x - El plane."""
import math
IN = 1 / 12; REF = 103 + 7 / 12
K = 5.5 / 12; TH = math.atan(K); COS = math.cos(TH)
COLX = [-90 + 10 * i for i in range(8)]                    # 103 / 357 ... 124 / 336
HW, FACE = 1 + 4 * IN, 104.7088                            # a column's half width and its outer face (steel)
EL0 = 310 - 1.5 * IN                                       # the stone stringer's line (dash-dot): 309'-10 1/2" at the foot, 5'-6" a flight in 12'-0"
CN = round(REF + 33.5 * IN, 4); WO = 103.6667
END = -20 + (22 + 24) * IN                                 # Detail Plan C: the ledge's level end, "(-6 1/2)", 1'-10" + 2'-0" past 124's line
F1E = 105.2083                                             # Floor 1's slab over the spandrel: its edge (8-AB4-14.3 F-F)
def lines(off_f, off_l):
    """the bent line `off_f` square under the flights' dash-dot line and `off_l` plumb under the landings': segments (x0, x1, e0, slope) and the bends"""
    S, B = [], []; x = -1e9
    for i in range(4):
        a, b = COLX[2 * i] - 11.625 * IN, COLX[2 * i + 1] + 12.375 * IN; e = EL0 + 5.5 * i
        d = off_l - off_f / COS                            # (how far under the landing's line the flight's stands)
        lo, hi = a - d / K, b - d / K
        S += [('flight', i, a, e - off_f / COS, K), ('landing', i, b, e + 5.5 - off_l, 0.0)]; B += [lo, hi]
    return S, B
def rakes():
    top, Bt = lines(6 * IN, 5 * IN); bot, Bb = lines(12 * IN, 11 * IN); up, Bu = lines(-6 * IN, -7 * IN); out = []
    lev = lambda L, k, x: L[k][3] + L[k][4] * (x - L[k][2])
    def cut(k, X0, X1, z0, z1, what, src, tag='ledge', T=top, B=bot, bt=Bt, bb=Bb, t=6 * IN, cham=0):
        """the part of segment k between the plumb planes X0 and X1"""
        lo = (bt[k], bb[k]) if k else (-1e9, -1e9); hi = (bt[k + 1], bb[k + 1]) if k + 1 < len(bt) else (1e9, 1e9)
        a0, a1 = max(X0, min(lo)), min(X1, max(hi))
        if a1 - a0 < .02 * IN: return
        C = []
        if X0 > min(lo): C.append(((X0, 0.0), (-1.0, 0.0)))
        if X1 < max(hi): C.append(((X1, 0.0), (1.0, 0.0)))
        for (q, sg, i) in ((lo, -1, k), (hi, 1, k + 1)):   # the mitre through the bends of the two lines
            if abs(q[0]) > 1e8 or (sg < 0 and X0 >= max(q)) or (sg > 0 and X1 <= min(q)): continue
            p0, p1 = (q[0], lev(T, k, q[0])), (q[1], lev(B, k, q[1])); dx, dy = p1[0] - p0[0], p1[1] - p0[1]; n = (-dy, dx); l = math.hypot(*n); n = (n[0] / l, n[1] / l)
            if n[0] * sg < 0: n = (-n[0], -n[1])
            C.append((p0, n))
        s = T[k]
        out.append(dict(x=round((a0 + a1) / 2, 5), el=round(lev(T, k, (a0 + a1) / 2), 5), slope=round(s[4], 6), half=round((a1 - a0) / 2 / math.cos(math.atan(s[4])) + 1.0, 5), t=round(t, 5), z0=round(z0, 4), z1=round(z1, 4),
                        cuts=[[round(v, 5) for v in (*p, *n)] for p, n in C], cham=cham, tag=tag, src=f'{src}: {what}, {"the flight" if s[0] == "flight" else "the landing"} {"up to" if s[0] == "flight" else "at"} the stringer\'s El {EL0 + 5.5 * (s[1] + 1):.3f}'))
    X0 = COLX[0] + HW                                      # to the side of 103 / 357 (G-G; v2.10.4 stopped it 4" short, where its soffit turns down)
    for sd, nm, ab in ((-1, 'north', '103 - 124'), (1, 'south', '357 - 336')):
        n0 = len(out)
        for k in range(8):
            f = f'8-AB3-47.3 G-G ({ab})'
            cut(k, X0, END, FACE, CN, '6" ledge past the columns, 2\'-9 1/2" out, its edge\'s foot cut off 3" x 3"', f, cham=1)
            for b in range(7):                             # between the columns
                xa, xb = max(COLX[b] + HW, X0), COLX[b + 1] - HW
                if b <= 4: zi, u, s = REF - 5.5 * IN, (REF - 5.5 * IN, REF + 5.5 * IN), 'F-F'
                elif b == 5: zi, u, s = REF - 2.5 * IN, None, 'E-E'
                else: zi, u, s = WO, (WO, WO + 5 * IN), '8-AB3-47.2 D-D'
                cut(k, xa, xb, zi, FACE, f'6" slab between the columns ({s})', f)
                if u: cut(k, xa, xb, *u, f'the upstand, 1\'-0" ({s})', f, 'ledgecurb', up, top, Bu, Bt, 12 * IN)
            cut(k, COLX[7] + HW, END, REF + 8 * IN, FACE, 'its level end at the floor, "(-6 1/2)"', '8-AB3-47.2 detail plan C')
        # its foot (G-G): from the column's side to 4" past it the soffit turns plumb down into Floor 1's slab, whose underside is (-11 1/2"): on the slab over the spandrel, El 309'-6", and down past the slab's edge
        xf = X0 + 4 * IN; e_, b_ = min(soffit(X0 + .01, xf - .01))
        for za, zb, el_ in ((REF - 5.5 * IN, F1E, 309.5), (F1E, CN - 3 * IN, 309 + .5 * IN)):
            out.append(dict(x=round((X0 + xf) / 2, 5), el=round(e_ + b_ * (X0 + xf) / 2, 5), slope=round(b_, 6), half=1.5, t=2.0, z0=round(za, 4), z1=round(zb, 4), cham=0, tag='ledge',
                            cuts=[[round(X0, 5), 0.0, -1.0, 0.0], [round(xf, 5), 0.0, 1.0, 0.0], [0.0, round(el_, 5), 0.0, -1.0]], src=f'8-AB3-47.3 G-G ({ab}): the ledge\'s foot, 4" wide, its soffit turned down into Floor 1\'s slab'))
        for r in out[n0:]:
            a, b = sorted((sd * r['z0'], sd * r['z1'])); r['z0'], r['z1'] = a, b; r['cham'] *= sd
    return out
def soffit(xa, xb):
    """the ledge's soffit over xa - xb: [(El, slope) through x = 0], one plane or two (then the lower of the two), and the bend"""
    B, bb = lines(12 * IN, 11 * IN); ks = [k for k in range(8) if (bb[k] if k else -1e9) < xb - 1e-6 and (bb[k + 1] if k + 1 < len(bb) else 1e9) > xa + 1e-6]
    return [(B[k][3] - B[k][4] * B[k][2], B[k][4]) for k in ks]
SEATF = {0: 1.0, 1: 2.5, 2: 1 + 4 * IN}                    # "Top of seat & of encasement this face": under the landing's soffit, at the high column 2'-6", at the low one 1'-4" (G-G, scaled)
def casing(i, P, bot, cover, src):
    """column COLX[i]'s casing under the ledge (G-G, detail H): the outer face to the stair's seat, the others up to the ledge's soffit.  P: the pieces (x0, x1, z0, z1) -> boxes, rakes"""
    X, land = COLX[i], EL0 + 5.5 * ((i + 1) // 2) - 11 * IN; bx, rk = [], []
    Q = []
    for x0, x1, z0, z1 in P:                               # (the tower's side of a low column: in two where the soffit bends up)
        pl = soffit(x0, x1); out = x1 - x0 > 1.0 and min(abs(z0), abs(z1)) > REF
        if not out and len(pl) == 2 and pl[0][1] == 0: m = round((pl[1][0] - pl[0][0]) / -pl[1][1], 4); Q += [(x0, m, z0, z1, 0), (m, x1, z0, z1, 0)]
        else: Q.append((x0, x1, z0, z1, out))
    for x0, x1, z0, z1, out in Q:
        if out: bx.append((x0, x1, z0, z1, bot, round(land - SEATF[2 if i % 2 == 0 else 1], 4), src + ', this face to the top of the stair\'s seat (scaled)')); continue
        pl = soffit(x0, x1); e = lambda x: min(a + b * x for a, b in pl); h = min(e(x0), e(x1))
        if len(pl) == 1 and pl[0][1] == 0: bx.append((x0, x1, z0, z1, bot, round(h, 4), src + ', up to the ledge')); continue
        h0 = round(h - .5, 4); bx.append((x0, x1, z0, z1, bot, h0, src + ', up to the ledge')); a, b = next(p for p in pl if p[1] > 0); xm = (x0 + x1) / 2
        C = [[x0, 0.0, -1.0, 0.0], [x1, 0.0, 1.0, 0.0], [0.0, h0, 0.0, -1.0]] + [[0.0, round(q[0], 5), 0.0, 1.0] for q in pl if q[1] == 0]
        rk.append(dict(x=round(xm, 5), el=round(a + b * xm, 5), slope=round(b, 6), half=2.0, t=2.0, z0=z0, z1=z1, cuts=C, cham=0, tag='colcase', mat='concrete', src=src + ', up to the ledge\'s soffit'))
    return bx, rk
def seats():
    """what the ledge hangs on (detail H, F-F: dashed, sizes scaled): two angles L4 x 3 x 1/2 x 0'-6" on the column's face, a stud in each, along the ledge; a 4" channel on each side"""
    rk, st = [], []; B, bb = lines(12 * IN, 11 * IN); g = .25 * IN; s1, s2 = '8-AB3-47.4 detail H, 47.3 F-F: angle L4 x 3 x 1/2 x 0\'-6" on the column\'s face, the ledge cast round it (size scaled)', '8-AB3-47.4 detail H: 4" channel 5.4 lb, 0\'-6" long, on the column\'s side, in the ledge (size and length scaled / ASSUMED)'
    pc = lambda x, el, sl, half, t, z0, z1, src, cuts=(): rk.append(dict(x=round(x, 5), el=round(el, 5), slope=round(sl, 6), half=round(half, 5), t=round(t, 5), z0=round(min(z0, z1), 4), z1=round(max(z0, z1), 4), cuts=[], cham=0, tag='ledge:seat', mat='steel_primer', src=src))
    for sd in (-1, 1):
        for i in range(1, 8):
            for q in (-11.5 * IN, 11.5 * IN):
                x = COLX[i] + q; e, b = min(soffit(x - .01, x + .01)); c = math.sqrt(1 + b * b); y = lambda up: e + b * x + (up + g) * c
                pc(x, y(4 * IN), b, 3 * IN, 4 * IN, sd * FACE, sd * (FACE + .5 * IN), s1); pc(x, y(.5 * IN), b, 3 * IN, .5 * IN, sd * (FACE + .5 * IN), sd * (FACE + 3 * IN), s1)
                st.append(dict(ax=2, p=[round(x, 4), round(y(2.4 * IN), 4)], c0=round(sd * (FACE + .5 * IN), 4), c1=round(sd * (FACE + 5.5 * IN), 4), d=.75, head=[1.25, .375], src=s1.replace('angle', '3/4" x 5" stud in the angle')))
            for k in (-1, 1):
                if i == 7 and k > 0: continue                # (124's east side: the level end only)
                f = COLX[i] + k * HW; m = f + k * 1.584 * IN; bt = max(max(a + b * v for a, b in soffit(v - .001, v + .001)) for v in (f, m)) + g; zz = (sd * (REF - 2 * IN), sd * (REF + 4 * IN)) if i < 6 else (sd * (WO + IN), sd * (WO + 7 * IN)); zc = lambda d: zz
                pc(f + k * .092 * IN, bt + 4 * IN, 0, .092 * IN, 4 * IN, *zz, s2)
                for top in (4, .296): pc((f + k * .184 * IN + m) / 2, bt + top * IN, 0, .7 * IN, .296 * IN, *zz, s2)
    return rk, st
if __name__ == '__main__':
    R = rakes(); print(len(R)); [print({k: v for k, v in r.items() if k != 'src'}) for r in R[:12]]
