#!/usr/bin/env python3
"""v2.9.4: Stair No. 3 from the First Floor to B6 and stair J-4 from B1 to B6; v2.11.4: Stairs No. 1, 2 and 3 from Floor 2 up to Floor 6; v2.12.4: on up to Floor 9 -> data/tower_a/stairs.json (built by src/building/pan_stair.ts).
The strings are the sheets' (docs/readings/stairs.md): Stair 3 on A-A-20, 17, 15, 13, 11, stair J-4 on A-A-18 (its plans and Section A-A); the make A-AB-204 / 205.
Along a stair every line is a nosing: a platform's printed line is its departing flight's first nosing, the arriving one stands 1" before it; at a slab's edge
the flight up starts at the edge and the flight down's top nosing stands 1" past it (this is how the printed runs and the slabs' edges, 1" apart, both hold)."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); IN = 1 / 12
def ft(s):
    """"121'-11 1/2"" -> feet"""
    f, _, r = s.replace('"', '').partition("'"); v = float(f); r = r.strip('- ')
    if r:
        p = r.split(); v += (sum(float(q.split('/')[0]) / float(q.split('/')[1]) if '/' in q else float(q) for q in p)) / 12
    return v
E = lambda s: 103 + 7 / 12 - ft(s)      # an east string -> x
S = E                                    # a south string -> z
G = 9.5 * IN
def flight(id, what, dir, u1, n, bot, top, wall, gap, foot, head, rail=True, **k):
    return dict(id=id, what=what, dir=dir, u1=round(u1, 5), n=n, bot=bot, r=round((top - bot) / n, 6), g=G, wallT=round(wall, 5), gapT=round(gap, 5), foot=foot, head=head, rail=rail, **k)
def close(a, b, what, tol=0.012):
    assert abs(a - b) < tol, f'{what}: {a:.4f} against {b:.4f} ({(a - b) * 12:+.2f}")'

# ---------------------------------------------------------------- Stair No. 3, the upper well: El 310 -> 264 (axis z; the W flight goes up north)
s3 = dict(id='3', name='Stair No. 3', sheet="A-A-34 / 32 / 30 / 28 / 26 / 24 / 22 / 20 / 17 / 15 / 13 / 11", axis='z', flights=[], platforms=[], newels=[], guards=[])
Ww, Wg, Eg, Ew = E("99'-11"), E("95'-1 1/2"), E("94'-9 1/2"), E("90'-0") - 0.3 * IN; close(Eg - Wg, 4 * IN, 'the well'); mid = (Wg + Eg) / 2
NL, NW_, FL = S("121'-11"), S("126'-8 1/2"), S("116'-4 1/2")     # the north platform's line, the north wall, the floors' line
EDGE = FL + IN                                                     # the slabs' edge (116'-3 1/2", SCA-5 .. 9); the east side 1/4" in: El 294's slab stands so far past 90'-0"
A = NL + IN                                                        # the arriving nosing on the north platforms
LO, HI, HI_DN = 16 * IN, 46 * IN, 38.5 * IN
def newel(st, u, dir, t, el, hi=HI, stands=False, lo=LO):
    st['newels'].append(dict(u=round(u, 5), dir=dir, t=round(t, 5), lo=el - (0 if stands else lo), hi=el + hi, stands=stands))
for b, t in [(264, 274), (274, 284), (284, 294)]:
    m = (b + t) / 2; pid = f'{b}N'
    u1 = EDGE; close(u1 - 7 * G, A, f'{b}: the run up to the north platform')
    s3['flights'].append(flight(f'{b}a', f'El {b} up to the north platform', -1, A + 7 * G, 8, b, m, Ww, Wg, 'floor' if b == 264 else 'edge', 'plat', headPlat=pid, edge=EDGE))
    s3['flights'].append(flight(f'{b}b', f'the north platform up to El {t}', 1, NL, 8, m, t, Ew, Eg, 'plat', 'edge', footPlat=pid, edge=EDGE))
    s3['platforms'].append(dict(id=pid, kind='full', el=m, a=A, into=-1, end=NW_, t0=Ww, t1=Ew, rear='wall', what=f'the platform at El {m:g}'))
    newel(s3, NL - IN, 1, mid, m)
    if b == 264: newel(s3, A + 6 * G, -1, mid, b, 54 * IN, True)
    else: newel(s3, EDGE, -1, mid, b)
# El 294 -> 310: 25 risers, 6 + 7 + 7 + 5
r = 16 / 25; X0, SA, SE, T0, T1 = S("117'-11 1/2"), S("117'-2"), S("112'-3 1/2"), S("118'-9"), S("113'-1 1/2")
e1, e2, e3 = 294 + 6 * r, 294 + 13 * r, 294 + 20 * r
s3['platforms'].append(dict(id='294X', kind='strip', el=294, a=X0, into=1, end=EDGE, t0=Ww, t1=Wg, rear='slab', what='"stair constr." before the slab at El 294'))
D0 = X0 + IN; close(D0 - 5 * G, A, 'five treads up to the first north platform')
s3['flights'].append(flight('294a', 'El 294 up to the first north platform', -1, D0, 6, 294, e1, Ww, Wg, 'strip', 'plat', footPlat='294X', headPlat='294N'))
close(NL + 6 * G, SA, 'six treads up to the south platform')
s3['flights'].append(flight('294b', 'the first north platform up to the south platform', 1, NL, 7, e1, e2, Ew, Eg, 'plat', 'plat', footPlat='294N', headPlat='294S'))
D2 = SA + IN; close(D2 - 6 * G, A, 'six treads up to the second north platform')
s3['flights'].append(flight('294c', 'the south platform up to the second north platform', -1, D2, 7, e2, e3, Ww, Wg, 'plat', 'plat', footPlat='294S', headPlat='294M'))
close(NL + 4 * G, T0, 'four treads up to the first floor')
s3['flights'].append(flight('294d', 'the second north platform up to the First Floor', 1, NL, 5, e3, 310, Ew, Eg, 'plat', 'strip', rail=False, footPlat='294M', headPlat='310X'))
s3['platforms'] += [dict(id='294N', kind='full', el=round(e1, 5), a=A, into=-1, end=NW_, t0=Ww, t1=Ew, rear='wall', what=f'the first north platform, El {e1:.2f}'),
    dict(id='294S', kind='full', el=round(e2, 5), a=SA, into=1, end=SE, t0=Ww, t1=Ew, rear='guard', what=f'the south platform, El {e2:.2f}'),
    dict(id='294M', kind='full', el=round(e3, 5), a=A, into=-1, end=NW_, t0=Ww, t1=Ew, rear='wall', what=f'the second north platform, El {e3:.2f}'),
    dict(id='310X', kind='strip', el=310, a=T0, into=1, end=T1, t0=Eg, t1=Ew, rear='slab', what='"Stair 3 constr." before the slab at El 310')]
newel(s3, EDGE, -1, mid, 294, HI_DN)
for u, d, e in [(NL - IN, 1, e1), (SA + 2 * IN, -1, e2), (NL - IN, 1, e3)]: newel(s3, u, d, mid, round(e, 5))

# v2.10.4: El 310 -> 332, 35 risers, 12 + 12 + 11 (A-A-20 "UP 35 R", A-A-20a, A-A-22): the first flight starts at the First Floor's edge and goes up north on the west side
r = 22 / 35; e4, e5 = 310 + 12 * r, 310 + 24 * r; F1E, SB, SBE, F2E = S("113'-1 1/2"), S("113'-2 1/2"), S("108'-5 1/2"), S("121'-2 1/2")
close(F1E - 11 * G, A, 'eleven treads up to the first platform over El 310'); close(NL + 11 * G, SB, 'eleven treads up to the south platform over El 310')
s3['flights'].append(flight('310a', 'the First Floor up to the platform on the north side', -1, F1E, 12, 310, e4, Ww, Wg, 'edge', 'plat', rail=False, headPlat='310N', edge=F1E))
s3['flights'].append(flight('310b', 'the north platform up to the platform on the south side', 1, NL, 12, e4, e5, Ew, Eg, 'plat', 'plat', footPlat='310N', headPlat='310S'))
D4 = SB + IN; close(D4 - 10 * G - IN, F2E, 'ten treads up to the second floor (its top nosing 2" before the slab)', 0.09)
s3['flights'].append(flight('310c', 'the south platform up to the Second Floor', -1, D4, 11, e5, 332, Ww, Wg, 'plat', 'edge', footPlat='310S', edge=F2E))
s3['platforms'] += [dict(id='310N', kind='full', el=round(e4, 5), a=A, into=-1, end=NW_, t0=Ww, t1=Ew, rear='wall', what=f'the north platform, El {e4:.2f}'),
    dict(id='310S', kind='full', el=round(e5, 5), a=SB, into=1, end=SBE, t0=Ww, t1=Ew, rear='wall', what=f'the south platform, El {e5:.2f}')]
for u, d, e in [(NL - IN, 1, e4), (SB + 2 * IN, -1, e5), (F2E, 1, 332)]: newel(s3, u, d, mid, round(e, 5), HI_DN if e == 332 else HI)

# v2.11.4: Floor 2 up to Floor 6, the three stairs of the core (A-A-22 rev 18, A-A-24 rev 15, -26 rev 14, -28 rev 13, -30 rev 17); v2.12.4: Floor 6 up to Floor 9 (A-A-31, -32 rev 19, -34 rev 16)
# (Floor 7's stair floors are raised, (+0'-8"); Floor 8's landings are the slab itself, (+12'-4"); Floor 9 waits: its flights end at El 414)
EL = {2: 332, 3: 344, 4: 355.5, 5: 367, 6: 378.5, 7: 390 + 8 / 12, 8: 402 + 4 / 12, 9: 414}
def up(st, n, i, arrive, into, end, edge, lanes, n1, n2, foot='edge', head=None, **k):
    """floor i up to i + 1: the first flight (n1 risers) to the platform whose arriving nosing is `arrive`, the second (n2) back to the slab's edge; lanes: the first flight's wall and well, the well's middle, the second's well and wall; head: the upper slab's edge where it is not the lower one's"""
    head = edge if head is None else head; b, t = EL[i], EL[i + 1]; m = round(b + (t - b) * n1 / (n1 + n2), 5); w1, g1, md, g2, w2 = lanes; pid = f'{b:g}P'; line = arrive + into * IN; u1 = arrive - into * (n1 - 1) * G
    if foot == 'edge': close(u1, edge, f'{n}, Floor {i}: the first flight starts at the slab\'s edge')
    close(line - into * (n2 - 1) * G - into * IN, head, f'{n}, Floor {i}: the second flight ends 1" before the slab\'s edge')
    st['flights'].append(flight(f'{b:g}a', f'Floor {i} up to the platform', into, u1, n1, b, m, w1, g1, foot, 'plat', headPlat=pid, **({'edge': edge} if foot == 'edge' else {}), **k))
    st['flights'].append(flight(f'{b:g}b', f'the platform up to Floor {i + 1}', -into, line, n2, m, t, w2, g2, 'plat', 'edge', footPlat=pid, edge=head, **({'waits': True} if t == EL[9] else {})))
    st['platforms'].append(dict(id=pid, kind='full', el=m, a=arrive, into=into, end=end, t0=w1, t1=w2, rear='wall', what=f'the platform at El {m:.2f}'))
    newel(st, line + into * IN, -into, md, m); newel(st, head, into, md, t, HI_DN if t == EL[9] else 54 * IN if t == EL[7] else HI)     # (at Floor 7 the flight up starts on the floor, its second nosing at the edge: one newel for both)
    return u1
AS, SEND, F3E = S("113'-3 1/2"), SBE, S("119'-7 1/2")            # (the platforms' end: the sheets' line is 108'-4", but 705's steel stands to 108'-5": as the platform under Floor 2, 108'-5 1/2")
L3 = (Ew, Eg, mid, Wg, Ww)
u = up(s3, 'Stair 3', 2, AS, 1, SEND, F3E, L3, 10, 9, 'strip', footPlat='332X'); close(u + IN, S("120'-4"), 'Stair 3, Floor 2: "stair const." before the slab')
s3['platforms'].append(dict(id='332X', kind='strip', el=332, a=u + IN, into=-1, end=F2E, t0=Eg, t1=Ew, rear='slab', what='"stair const." before the slab at El 332'))
for i in (3, 4, 5): up(s3, 'Stair 3', i, AS, 1, SEND, F3E, L3, 9, 9)
Nl, Ngw, Sgw, Sl = S("88'-4 1/2"), S("84'-7"), S("84'-3"), S("80'-5 1/2"); close(Sgw - Ngw, 4 * IN, 'the well of stairs 1 and 2'); L12 = (Sl, Sgw, (Ngw + Sgw) / 2, Ngw, Nl)
def stair(n): return dict(id=n, name=f'Stair No. {n}', sheet='A-A-22 / 24 / 26 / 28 / 30 / 32 / 34', axis='x', flights=[], platforms=[], newels=[], guards=[])
s1, s2 = stair('1'), stair('2')
u = up(s1, 'Stair 1', 2, E("50'-1 1/2"), -1, E("54'-1"), E("43'-9 1/2"), L12, 10, 9, 'floor'); close(u, E("43'-0"), 'Stair 1, Floor 2: the first nosing (printed 43\'-1", 1" on as at every start)'); newel(s1, u - G, -1, L12[2], 332, 54 * IN, True)
u = up(s2, 'Stair 2', 2, E("154'-8"), 1, E("150'-8 1/2"), E("163'-4 1/2"), L12, 7, 12, 'floor', plain=True); close(u, E("159'-5"), 'Stair 2, Floor 2: the first nosing (printed 159\'-4")'); newel(s2, u, 1, L12[2], 332, HI, True)
for i in (3, 4, 5):
    up(s1, 'Stair 1', i, E("50'-1 1/2"), -1, E("54'-1"), E("43'-9 1/2"), L12, 9, 9); up(s2, 'Stair 2', i, E("157'-0 1/2"), 1, E("153'-1"), E("163'-4 1/2"), L12, 9, 9)
# v2.12.4: Floor 6 - 7 9 + 10 risers of 7.684", 7 - 8 and 8 - 9 10 + 9 of 7.368"; 1 is 2 the other hand (strings that add up to 207'-2")
F6, F7 = "163'-4 1/2", "164'-2"
for st, n, d, f in ((s2, 'Stair 2', 1, E), (s1, 'Stair 1', -1, lambda s: 103 + 7 / 12 - (ft("207'-2") - ft(s)))):
    up(st, n, 6, f("157'-0 1/2"), d, f("153'-1"), f(F6), L12, 9, 10, head=f(F7))
    u = up(st, n, 7, f("157'-10"), d, f("153'-1"), f(F7), L12, 10, 9, 'floor'); close(u, f("164'-11 1/2"), n + ', Floor 7: the first nosing (printed 164\'-10 1/2", 1" on as at every start)')
    up(st, n, 8, f("157'-0 1/2"), d, f("153'-1"), f(F7), L12, 10, 9, head=f(F6))
F7S = S("120'-5"); up(s3, 'Stair 3', 6, AS, 1, SEND, F3E, L3, 9, 10, head=F7S)
u = up(s3, 'Stair 3', 7, S("114'-1"), 1, SEND, F7S, L3, 10, 9, 'floor'); close(u, S("121'-2 1/2"), 'Stair 3, Floor 7: the first nosing')
up(s3, 'Stair 3', 8, AS, 1, SEND, F7S, L3, 10, 9, head=F3E)

# ---------------------------------------------------------------- Stair No. 3, the lower well: El 264 -> 242 (35 risers: 14 + 10 + 11)
s3b = dict(id='3L', name='Stair No. 3, El 264 to 242', sheet='A-A-11', axis='z', flights=[], platforms=[], newels=[], guards=[])
Ww, Wg, Eg, Ew = E("88'-1"), E("83'-3 1/2"), E("82'-11 1/2"), E("78'-2"); close(Eg - Wg, 4 * IN, 'the lower well'); mid = (Wg + Eg) / 2
r = 22 / 35; h1, h2 = 242 + 11 * r, 242 + 21 * r
B0, N1_, N1E, S1, S1E, TOP = S("96'-11"), S("104'-10"), S("109'-8"), S("97'-8 1/2"), S("92'-11"), S("108'-0"); SLAB = S("108'-1 1/2")
close(B0 - 10 * G, N1_, 'ten treads up to the lower platform')
s3b['flights'].append(flight('242a', 'El 242 up to the north platform', -1, B0, 11, 242, h1, Ww, Wg, 'floor', 'plat', headPlat='242N'))
D = N1_ - IN; close(D + 9 * G, S1 - IN, 'nine treads up to the south platform')
s3b['flights'].append(flight('242b', 'the north platform up to the south platform', 1, D, 10, h1, h2, Ew, Eg, 'plat', 'plat', footPlat='242N', headPlat='242S'))
close(S1 - 13 * G, TOP, 'thirteen treads up to El 264')
s3b['flights'].append(flight('242c', 'the south platform up to El 264', -1, S1, 14, h2, 264, Ww, Wg, 'plat', 'edge', footPlat='242S', edge=SLAB))
s3b['platforms'] += [dict(id='242N', kind='full', el=round(h1, 5), a=N1_, into=-1, end=N1E, t0=Ww, t1=Ew, rear='wall', what=f'the north platform, El {h1:.2f}'),
    dict(id='242S', kind='full', el=round(h2, 5), a=S1 - IN, into=1, end=S1E, t0=Ww, t1=Ew, rear='wall', what=f'the south platform, El {h2:.2f}')]
newel(s3b, B0 - G, -1, mid, 242, 54 * IN, True); newel(s3b, N1_ - 2 * IN, 1, mid, round(h1, 5)); newel(s3b, S1 + IN, -1, mid, round(h2, 5)); newel(s3b, SLAB, 1, mid, 264, HI_DN)
s3b['guards'].append(dict(u=round(SLAB, 5), dir=1, t0=Eg, t1=Ew, el=264, h=3, what='"3\'-0" high guard rail" at El 264'))

# ---------------------------------------------------------------- Stair J-4: El 294 -> 242 (axis x; the N flight goes up east)
j4 = dict(id='J4', name='Stair J-4', sheet='A-A-18', axis='x', flights=[], platforms=[], newels=[], guards=[])
Nw, Ng, Sg, Sw = S("205'-7"), S("201'-9 1/2"), S("201'-5 1/2"), S("197'-8"); close(Sg - Ng, 4 * IN, "J-4's well"); mid = (Ng + Sg) / 2
PL, PE = E("17'-11 1/2"), E("14'-1"); A = PL - IN
line = {242: E("23'-6"), 253: E("24'-3 1/2"), 264: E("23'-6"), 274: E("23'-6"), 284: E("23'-6"), 294: E("23'-6")}
# the slabs' and casings' edges as built; at El 253 the casing stands 1/4" before the slab
edge = {253: E("24'-4 1/4"), 264: E("23'-7"), 274: E("23'-6 7/8"), 284: E("23'-6 7/8"), 294: E("23'-6 7/8")}
for b, t, up, dn in [(242, 253, 8, 9), (253, 264, 9, 8), (264, 274, 8, 8), (274, 284, 8, 8), (284, 294, 8, 8)]:
    r = (t - b) / (up + dn); m = round(b + up * r, 5); pid = f'{b}E'; u1 = A - (up - 1) * G
    close(u1, line[b] - IN if b != 242 else line[b] - IN, f'J-4 {b}: the run up to the platform'); close(PL - (dn - 1) * G, line[t], f'J-4 {t}: the run down to the platform')
    j4['flights'].append(flight(f'{b}a', f'El {b} up to the east platform', 1, u1, up, b, m, Nw, Ng, 'floor' if b == 242 else 'edge', 'plat', headPlat=pid, edge=edge.get(b, 0)))
    j4['flights'].append(flight(f'{b}b', f'the east platform up to El {t}', -1, PL, dn, m, t, Sw, Sg, 'plat', 'edge', footPlat=pid, edge=edge[t], **({'slab': E("24'-4 1/2")} if t == 253 else {})))
    j4['platforms'].append(dict(id=pid, kind='full', el=m, a=A, into=1, end=PE, t0=Nw, t1=Sw, rear='wall', what=f'the platform at El {m:.2f}'))
    newel(j4, A + 2 * IN, -1, mid, m)
    if b == 242: newel(j4, u1 + G, 1, mid, b, 54 * IN, True)
    else: newel(j4, edge[b], 1, mid, b)
newel(j4, edge[294], 1, mid, 294)
# v2.10.4: El 294 up to the passage at El 300'-9", 10 risers (A-A-18's plan at El 294 and Section A-A); the passage runs east to E 1'-4 1/2", past the corner column 201
QL, QE, r = E("16'-4 1/2"), E("1'-4 1/2"), 6.75 / 10; A3 = QL - IN; close(A3 - 9 * G, edge[294], 'J-4 294: the run up to the passage')
j4['flights'].append(flight('294a', 'El 294 up to the passage at El 300\'-9"', 1, A3 - 9 * G, 10, 294, 300.75, Nw, Ng, 'edge', 'plat', headPlat='294E', edge=edge[294]))
j4['platforms'].append(dict(id='294E', kind='full', el=300.75, a=A3, into=1, end=QE, t0=Nw, t1=Ng, rear='wall', side=True, fill=round(4 * IN, 5), railTo=round(E("13'-7"), 5), what='the passage at El 300\'-9", 15\'-0" long'))
newel(j4, A3 + 2 * IN, -1, mid, 300.75)

def rnd(o):
    return round(o, 5) if isinstance(o, float) else [rnd(q) for q in o] if isinstance(o, list) else {k: rnd(v) for k, v in o.items()} if isinstance(o, dict) else o
out = os.path.join(HERE, '..', '..', 'data', 'tower_a', 'stairs.json')
json.dump(dict(_source='tools/plans/stairs.py: A-A-11, 13, 15, 17, 18, 20, 22, 24, 26, 28, 30, 32, 34; A-AB-204, 205', stairs=rnd([s3, s3b, j4, s1, s2])), open(out, 'w', newline='\n'), indent=1)
print('stairs.json:', [(s['name'], len(s['flights']), sum(f['n'] for f in s['flights'])) for s in (s3, s3b, j4, s1, s2)])
