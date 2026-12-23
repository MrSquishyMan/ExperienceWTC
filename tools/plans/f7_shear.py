"""Tower A, Floor 7: the 1/4" shear plates (v2.12.2) and the edge girders' ends along the corner columns.
6-AB7-2.4, 2.5 (at the 7th floor), 6-AB7-2.1: between 504 and 505, 1004 and 1005; 6-AB7-3: beside the west girder at 501, 701, 901 (SA-15's notes) and at 601 and 1001 (no note on SA-15; detail 812D's shelf and 463B's
shimmed splice at 601, 202C's shelf at 1001 are made for it).  202C (6-AB1-5.2) at 501, 1001; 370H (6-AB1-177) at 508, 1008."""
import f2_outer as F
from f2_outer import IN
from f2_core import Fr, shape
from f2_edge import member
from connections import gage
from place import CB
R7 = 390.; YS = R7 - 7.75 * IN; X16 = -69.2503
RAISED = (-36.667, -23.3337, -3.3337, 23.333, 36.6663)               # the floor beams where the 16WF58s' splice lies over a shear plate
S7 = '6-AB7-3'

def studs(s, f, P, top, why): s.studs = getattr(s, 'studs', []); s.studs.append(dict(top=round(top, 5), d=.75, h=3, pts=[[round(v, 4) for v in f.p(*q)] for q in P], src=f'{s.src}; {why}'))
def snip(f, a, t, c0, c1, y0, y1, part, why, k=.75):
    """a stiffener between the flanges, square to the web: its web side (c0) snipped at the corners, clear of the rolled fillets"""
    q = 1 if c1 > c0 else -1; f.stand(a, t, [(c0 + q * k, y0), (c1, y0), (c1, y1), (c0 + q * k, y1), (c0, y1 - k * IN), (c0, y0 + k * IN)], part, why)
def rows(f, al, c, y, d, grip, why, dn=True):
    for a in al: f.up(a, c, y, d, grip * IN, why, dn)

def between(s):
    """504 - 505, 1004 - 1005: a along x from the middle, c from the 16B31s' line to the core's girder"""
    for q, no, g_ in ((-1., 86, 4365), (1., 4343, 4372)):
        m = member(s, no); o = next(k for k in s.J['members'] if k['shape'] == '24WF76' and abs(k['a'][1] - q * 43.167) < .05 and min(k['a'][0], k['b'][0]) < 0 < max(k['a'][0], k['b'][0])); z = m['a'][1]; f = Fr(s, (0., z), (1., 0.), (0., q), '6-AB7-2.4', '6-AB7-2.4, 2.5', '504 - 505' if q < 0 else '1004 - 1005')
        T = m['top']; d, bf, tf, tw = shape(s, m); G = shape(s, o); cg = abs(o['a'][1] - z) * 12; g = gage(bf) / 2; yt = T + .25 * IN; w = 'the shear plate, PL 1/4"'
        f.cut([(-43.9, .15), (43.9, .15), (43.9, cg - 6.5), (39.8, cg - 1.3), (-39.8, cg - 1.3), (-43.9, cg - 6.5)], T, yt, 'shearplate', w, names=('part',))
        up = sorted({k * v for k in (-1, 1) for v in (42., 38., *(1.75 + i * 32.75 / 9 for i in range(10)))}); ww = '24 - 7/8" on the 16B31s, 2", 4", 3 1/2", 9 equal spaces from each column'
        rows(f, [a for a in up if abs(a) < 36], g, yt, .875, .25 + tf, ww); rows(f, [a for a in up if abs(a) > 36], g, yt + .75 * IN, .875, 1. + tf, ww)
        gb = o['top'] - G[2] * IN; f.flat(-39.5, 39.5, cg - 4.2, cg - 1.3, yt, gb, 'filler', f'fill PL {(gb - yt) / IN:.2f}" between the shear plate and the girder\'s flange (6-AB7-2.5 section d-d)'); rows(f, [-38 + 76 * i / 21 for i in range(22)], cg - 2.75, o['top'], .875, .25 + G[2] + (gb - yt) / IN, '22 - 7/8" equally spaced through the girder\'s top flange')
        for a in (-30, -18, -6, 6, 18, 30):
            f.flat(a - .125, a + .125, 3.3, 55.5, T - 2 * IN, T, 'angle', '6 L 2 x 1 1/2 x 1/4 under it, spaced equally'); f.flat(a + .125, a + 1.375, 3.3, 55.5, T - 2 * IN, T - 1.75 * IN, 'angle', '6 L 2 x 1 1/2 x 1/4 under it, spaced equally')
        studs(s, f, [(a, c) for c in (6, 50.5, 54.5) for a in (-30, -18, -6, 6, 18, 30)] + [(a, c) for c in (10.5, 22.5, 34.5, 46.5) for a in (-24, -12, 0, 12, 24)], yt, '38 - 3/4" x 3" studs: 6, 4 rows of 5 at 1\'-0", 12')
        for col in ((504, 505) if q < 0 else (1004, 1005)):
            c = CB[str(col)]; k = 1 if c['x'] > 0 else -1; cf = abs(c['z'] - z) * 12 - c['sz'] * 6; L = c['sz'] * 12; s.src = f'Book 6 6-AB7-2.1 (section a-a at {col})'; w = 'L 4 x 3 x 3/8 x 4\'-4" on the column\'s side, 15 - 1" through it, the shear plate and PL V'
            f.flat(*sorted((k * 40, k * 44)), cf, cf + L, T - .375 * IN, T, 'angle', w); f.flat(*sorted((k * 43.625, k * 44)), cf, cf + L, T - 3 * IN, T - .375 * IN, 'angle', w)
            rows(f, [], 0, 0, 1, 0, w); [f.up(k * 41.25, cf + L / 2 - 24.5 + 3.5 * i, T + 1 * IN, 1., 1.375 * IN, w, True) for i in range(15)]

def west(s):
    """beside the west girder: a along it from the column, c from the 16WF58s' web to the girder's"""
    M = s.J['members']; w = 'the shear plate, PL 1/4"'
    for col, zb in (('501', -36.667), ('1001', 36.6663)):
        g = member(s, 4357 if col == '501' else 4354); q = 1. if col == '501' else -1.; z0 = min(g['a'][1], g['b'][1]) if q > 0 else max(g['a'][1], g['b'][1]); f = Fr(s, (X16, z0), (0., q), (1., 0.), S7, S7, col); cg = (g['a'][0] - X16) * 12; ab = abs(zb - z0) * 12; b30 = next(m for m in M if m['no'] == 5813 and m['a'][1] * q < 0 and m['a'][0] < 0); a3 = (b30['a'][1] - z0) * q * 12
        t16, t30 = .645, shape(s, b30)[2]; f.cut((a3 + .8, ab - .3, .5, cg - 3.6), YS, YS + .25 * IN, 'shearplate', w, names=('part',)); y = YS + .25 * IN
        [f.up(-.3 + 3 * i, 2.75, y, .75, (.25 + t16) * IN, '16 + 3 - 3/4" on the 16WF58', True) for i in range(19)]; f.up(a3 + 2.75, 2.4 + 3.05 * 7, y, .75, (.25 + t30) * IN, 'the last of the 8 - 3/4" on the 30WF: its cover plate takes the others\' place, the plate cut to its edge and welded (ASSUMED)', True)
        [f.up(ab - 2.75, 5.5 + 3.05 * i, y, .75, (.25 + t16) * IN, '7 - 3/4" on the floor beam', True) for i in range(7)]; [f.up(a, cg - 5.2, y, .75, .625 * IN, '15 + 6 - 3/4" on the girder\'s shelf', True) for a in [2.5 + 3 * i for i in range(15)] + [50.3 + 3 * i for i in range(6)]]
    for col, q, zb in (('601', 1., -23.3337), ('701', 1., -3.3337), ('901', -1., 23.333)):
        c = CB[col]; f = Fr(s, (X16, c['z']), (0., q), (1., 0.), S7, S7, col); cg = (-66.792 - X16) * 12; ab = (zb - c['z']) * q * 12; h = c['sz'] * 6; f.cut((-h, ab - .3, .5, cg - 3.6), YS, YS + .25 * IN, 'shearplate', w, names=('part',)); y = YS + .25 * IN; se = ab - 17.2
        [f.up(-h + 1.3 + 3 * i, 2.75, y, .75, .895 * IN, '3/4" @ 3" on the 16WF58, to the splice', True) for i in range(11) if -h + 1.3 + 3 * i < se - 1.2]; [f.up(ab - 2.75, 5.5 + 3.05 * i, y, .75, .895 * IN, '7 - 3/4" on the floor beam', True) for i in range(7)]
        [f.up(k * (1.6 + 3 * i), cg - 5.2, y, .75, .625 * IN, '3/4" @ 3" on the girders\' shelves', True) for k in (-1, 1) for i in range(7) if 1.6 + 3 * i < (h - 1 if k < 0 else min(h - 1, ab - 5.8))]

def side202(s, col, m):
    """501, 1001: the 24I along the column's outer side to its far end (a 0), carried at both edges, the shelf for the shear plate on its web"""
    c = CB[col]; q = 1. if c['z'] < 0 else -1.; f = Fr(s, (m['a'][0], c['z'] - q * c['sz'] / 2), (0., q), (1., 0.), '202C', '6-AB1-5.2', col); d, bf, tf, tw = shape(s, m); T = m['top']; B = T - d * IN; L = c['sz'] * 12; cf = (c['x'] - c['sx'] / 2 - m['a'][0]) * 12; g = gage(bf) / 2; h = bf / 2
    for a0, a1, t, A, ab, why, al, D in ((.1, 8.7, .75, 9., 3.2, 'PL Q 3/4 at the column\'s far edge, 2 - 3/4"', (.95, 5.7), .75), (L - 24, L, 1., 15., L - 4.5, 'PL T 1 x 2\'-0" at its near edge, 7 - 1"', [L - 2] + [L - 7 - 3 * i for i in range(6)], 1.)):
        f.cut((a0, a1, -h, cf), B - t * IN, B, 'seat', why); f.stand(ab, t, [(cf, B - t * IN), (-h, B - t * IN), (-h, B - (t + A) * IN), (cf, B - (t + A) * IN)], 'bracket', f'PL {"P 3/4" if t < 1 else "S 1"} x {A:g}" under it, C.P. to the column'); rows(f, al, -g, B - t * IN, D, t + tf, why, False)
    f.cut((0, L, cf - 3.5, cf), T, T + .5 * IN, 'plate', 'PL U 1/2 on the girder over the column\'s whole width, C.P. to it')
    f.flat(L - 4.75, L - 4.25, -h, -tw / 2, B + tf * IN, T - tf * IN, 'stiffener', 'PL 1/2 over the near seat'); f.flat(L - 4.75, L - 4.25, tw / 2, cf - .25, B + tf * IN, T - tf * IN, 'stiffener', 'PL 1/2 over the near seat')
    for a0, a1 in ((.1, L - 4.75), (L - 4.25, L + 14.9)): f.flat(a0, a1, -tw / 2 - 6.5, -tw / 2, YS - .375 * IN, YS, 'shelf', 'PL 3/8 on the girder\'s web, C.P., for the shear plate')

def side370(s, col, m):
    """508, 1008: the 24WF76 along the column's side to its far end (a 0) on two brackets"""
    c = CB[col]; q = 1. if c['z'] < 0 else -1.; f = Fr(s, (m['a'][0], c['z'] - q * c['sz'] / 2), (0., q), (-1., 0.), '370H', '6-AB1-177', col); d, bf, tf, tw = shape(s, m); T = m['top']; B = T - d * IN; L = c['sz'] * 12; cf = (m['a'][0] - c['x'] - c['sx'] / 2) * 12; g = gage(bf) / 2; h = bf / 2
    for a0, a1, t, ab, tb, why, al, D in ((.1, 9., .75, 5., .75, 'PL U 3/4 x 9", 4 - 3/4"', (2, 8), .75), (L - 23, L, 1., L - 5, .75, 'PL R 1 x 1\'-11", K 4 - 1", O 8 - 1"', (L - 2, L - 8, L - 11, L - 14, L - 17, L - 20), 1.)):
        f.cut((a0, a1, -h, cf), B - t * IN, B, 'seat', why); f.stand(ab, tb, [(cf, B - t * IN), (-h, B - t * IN), (-h, B - (t + 14) * IN), (cf, B - (t + 14) * IN)], 'bracket', f'PL {"V" if t < 1 else "S"} 3/4 x 1\'-2" under it, 5" in from the column\'s edge'); [rows(f, al, k * g, B - t * IN, D, t + tf, why, False) for k in (-1, 1)]
    w = 'PL T 1 x 1\'-9" on the girder, C.P. to the column, 12 - 1"'; f.cut((L - 21, L, -h, cf), T, T + 1 * IN, 'gusset', w); [rows(f, [L - 2 - 3 * i for i in range(6)], k * g, T + 1 * IN, 1., 1. + tf, w) for k in (-1, 1)]
    w = 'L Q 6 x 4 x 5/16 x 0\'-6", 2 - 3/4"'; f.flat(1, 7, cf - 6, cf, T, T + 5 / 16 * IN, 'angle', w); f.flat(1, 7, cf - 5 / 16, cf, T + 5 / 16 * IN, T + 4 * IN, 'angle', w); rows(f, (2.5, 5.5), min(g, cf - 1.2), T + 5 / 16 * IN, .75, 5 / 16 + tf, w)

def add(s):
    side202(s, '501', member(s, 4357)); side202(s, '1001', member(s, 4354)); side370(s, '508', member(s, 4361)); side370(s, '1008', member(s, 4358)); between(s); west(s)
