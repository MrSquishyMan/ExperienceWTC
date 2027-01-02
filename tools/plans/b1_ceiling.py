"""v2.23.1: B1's suspended ceilings (El 294'-0") with their light fixtures -> data/tower_a/b1_ceiling.json (acoustic tile), b1_pan.json (the toilets' metal pans).  How: level_ceiling.py.  No floor finish: the floors are dustproof concrete (the user, docs/readings/b1_plan.md).
usage: python tools/plans/b1_ceiling.py <b1_solids.json> [<over.tsv>]   (tools/plans/ceil_dump.ts <out> b1); checked by tools/plans/ceil_check.py;   ... --gaps: only the outlines against the built walls
Heights: the table at the end of docs/readings/b1_architecture.md (A-A-16 rev 24, A-A-17 rev 20, A-AB-238 rev 9, SP-7, SP-8; the user, 2027-01-01: inside the core 9'-0", outside it 9'-6").
Grids (RULES 231: whole tiles or balanced cut ones, no strip under 3"): one joint in x and one in z for the whole area at +9'-6" (E x'-7", N x'-11") and for the main corridor (E x'-1", N x'-1").  The four passenger lobbies and the corridor south of the main one have their own, so that they
have whole tiles from wall to wall and their lights stand in the middle: a tee on the border in their mouths.
Fixtures: E-A-7 rev 1: 1'-0" x 4'-0", "8'" two in line, each in the place of four whole tiles (moved by 6" at most).  Two stood where Freight Elevator 5 was built later: one moved north of its closet, one before its door, on the smooth ceiling's face, as the user's picture shows (ASSUMED).
The smooth white ceiling: before Freight Elevator 5 (the user's picture) over the whole of A-A-17's "escalator pit above", which calls for its own finished ceiling there: E 29'-6" - 15'-0", N 113'-0" - 92'-11" (its limits ASSUMED)."""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from level_ceiling import E, IN, N, ROOT, ceiling, less, lies_over
FL = 294.; H = lambda f, i=0.: round(FL + f + i * IN, 5)
def R(e0, n0, e1, n1): return tuple(round(v, 5) for v in (E(*e0), N(*n0), E(*e1), N(*n1)))      # (west, north, east, south, each (feet, inches))
# ---- +9'-6": the corridor by the sub-station, the passage to Stair J-4, the northeast and the east corridor; one grid
G96 = (round(E(88, 7), 5), round(N(100, 11), 5))
SSP, PAS, NEC = R((91, 7), (205, 5), (85, 7), (156, 8.5)), R((85, 7), (205, 5), (32, 8), (201, 3)), R((91, 7), (156, 8.5), (36, 6), (146, 10))
EA = [R((36, 6), (156, 8.5), (1, 9), (135, 5)), R((36, 6), (135, 5), (29, 6), (92, 11)), R((18, 6), (135, 5), (1, 9), (123, 6.9)), R((15, 0), (123, 6.9), (1, 9), (92, 11)), R((36, 6), (92, 11), (1, 9), (80, 2.5)), R((24, 2), (80, 2.5), (1, 9), (76, 6.5)), R((1, 9), (156, 8.5), (-1, -3), (155, 2))]
SMOOTH = [R((29, 6), (113, 0), (15, 0), (92, 11)), R((28, 10), (113, 7.1), (15, 8), (113, 0))]
ECS = R((31, 10), (80, 2.5), (25, 2), (8, 5))                  # the east corridor, south part: six whole tiles, 4" at both walls
WCO, WCN = R((205, 5), (85, 5.5), (201, 6), (35, 10)), [R((208, 5), (72, 0), (205, 5), (65, 2)), R((208, 11), (41, 10), (205, 5), (35, 10))]      # the west corridor; the recess between columns 421 and 418; the way out to Stair K-1
# ---- +9'-0"
MG = (round(E(103, 1), 5), round(N(95, 1), 5))
MAIN = [R((169, 10), (95, 11.5), (36, 6), (80, 8)), R((169, 10), (80, 8), (128, 7), (80, 2.5)), R((78, 7), (80, 8), (36, 6), (80, 2.5))]
BW = [R((161, 8), (111, 0), (152, 5), (95, 11.5)), R((135, 5), (111, 0), (125, 7), (95, 11.5)), R((81, 0), (111, 0), (71, 9), (95, 11.5)), R((54, 9), (111, 0), (45, 6), (95, 11.5))]
BAYS = [q if k == 1 else (round(q[0] + 1.5 * IN, 5), q[1], round(q[2] - 1.5 * IN, 5), q[3]) for k, q in enumerate(BW)]      # (9'-3" wide: nine whole tiles, the metal edge 1 1/2" wide; the janitor's closet's, 9'-10": 5" of cut tile at both walls)
SCO = R((106, 7), (80, 8), (100, 7), (54, 2))
VE1, CO2, CO2N = R((178, 7), (95, 11.5), (170, 8), (85, 5.5)), R((205, 7), (102, 0), (179, 1), (85, 5.5)), R((203, 9), (102, 3), (194, 6), (102, 0)); CO2W = [R((208, 5), (102, 0), (205, 7), (95, 2)), R((208, 5), (92, 0), (205, 7), (85, 2))]
SVE, SVN = R((51, 10), (7, 9), (25, 2), (1, 9)), R((51, 10), (1, 9), (45, 4), (-1, -3))
# ---- +8'-4": the N - S corridor north of the main one, the freight elevators' lobby, the cross corridor
NCO, FEL, CRO = R((106, 7), (152, 11.5), (100, 7), (95, 11.5)), R((116, 8), (126, 6), (106, 7), (117, 2)), R((108, 8), (158, 11.5), (91, 10), (152, 11.5)); G84 = (round(E(103, 7), 5), round(N(152, 11.5), 5))
# ---- the rooms
JAN, MAI, MAN, MAM = R((84, 8), (200, 7), (44, 7), (157, 4.5)), R((99, 11), (60, 6), (32, 6), (30, 2)), R((77, 9), (65, 4.5), (43, 2.5), (60, 6)), R((78, 0), (60, 10.5), (77, 9), (60, 6))
AL1, AL2 = R((24, 2), (75, 6.5), (12, 11), (56, 7)), R((11, 11), (75, 6.5), (1, 9), (56, 7)); LDV, LDS = R((24, 2), (55, 7), (1, 9), (25, 3.5)), R((24, 2), (25, 3.5), (12, 5), (22, 6)); LDO = [R((1, 9), (51, 10.5), (-1, -3), (45, 3.5)), R((1, 9), (31, 10.5), (-1, -3), (25, 3.5))]      # (A-AB-238, C-1: on through the two trimmed openings, to the platform's wall)
JCL = R((135, 11), (127, 1.5), (125, 1), (111, 8)); V215 = R((5, 9), (161, 6), (-1, -3), (157, 4.5))
# ---- the toilets: metal pans
MEN, MENV = [R((81, 6), (125, 10), (72, 0), (117, 9.5)), R((77, 0), (117, 9.5), (72, 0), (111, 8))], [R((81, 6), (117, 5.5), (77, 4), (111, 8)), R((77, 4), (117, 5.5), (77, 0), (115, 1))]
WOM, WOMV = [R((54, 0), (127, 1.5), (45, 0), (121, 4)), R((48, 0), (121, 4), (45, 0), (120, 9.5)), R((54, 6), (120, 9.5), (45, 0), (115, 9)), R((54, 6), (115, 9), (49, 6), (111, 8))], R((49, 2), (115, 5), (45, 0), (111, 8))
mid2 = lambda a, b, odd=0: round((a + b) / 2 + .5 * odd, 5)
def bal(r, ix=None, iz=None):
    """the joints of a room's own grid: as many whole tiles as leave 3" or more at both walls (or none)"""
    o = []
    for a, b in ((r[0], r[2]), (r[1], r[3])):
        L = b - a; n = math.floor(L + 1e-6); c = (L - n) / 2
        if 1e-3 < c < 4 * IN: n -= 1; c = (L - n) / 2
        o.append(round(a + c, 5))
    return tuple(o)
S16, S17 = 'A-A-16 rev 24', 'A-A-17 rev 20'
ZONES = [('corridor by the sub-station, passage to Stair J-4, northeast and east corridors', H(9, 6), [SSP, PAS, NEC, *EA, ECS], f'{S17}, A-AB-238 rev 9, SP-7: acoustic tile +9\'-6"'), ('west corridor', H(9, 6), [WCO, *WCN], f'{S16}, SP-8: acoustic tile +9\'-6"'),
         ('main corridor, the passenger lobbies, N - S corridor, south part', H(9), [*MAIN, *BAYS, SCO], f'{S17}: acoustic tile +9\'-0"'), ('Vestibule #1', H(9), [VE1], f'{S17}: acoustic tile +9\'-0"'), ('Corridor #2', H(9), [CO2, CO2N, *CO2W], f'{S16}: acoustic tile +9\'-0"'),
         ('south vestibule', H(9), [SVE, SVN], f'{S16}: acoustic tile +9\'-0"'), ('N - S corridor, north part, freight elevators\' lobby, cross corridor', H(8, 4), [NCO, FEL, CRO], f'{S17}: acoustic tile +8\'-4"'), ('janitorial office', H(8), [JAN], f'{S16}: acoustic tile +8\'-0"'), ('U.S. mail room', H(8), [MAI, MAN, MAM], f'{S17}, SP-8: acoustic tile +8\'-0"'),
         ('air locks', H(10), [AL1, AL2], 'SP-8: acoustic tile +10\'-0"'), ('loading dock vestibule', H(10), [LDV, LDS, *LDO], f'{S16}, A-AB-238 rev 9, C-1: acoustic tile +10\'-0"'), ('janitor\'s closet', H(8), [JCL], f'{S17}: acoustic tile +8\'-0"'), ('vestibule by column 215', H(8, 6), [V215], f'{S16}: suspended ceiling, its height worn: +8\'-6" ASSUMED')]
PANS = [('men\'s toilet', H(8), MEN, f'{S17}: metal pan +8\'-0"'), ('women\'s toilet', H(8), WOM, f'{S17}: metal pan +8\'-0"'), ('toilets\' vestibules', H(8, 6), [*MENV, WOMV], f'{S17}: metal pan +8\'-6"')]
gm = (round(E(99, 2.5), 5), round(N(59, 10), 5)); gl = (round(E(23, 5.5), 5), round(N(55, 0), 5)); bz = round(N(95, 11.5), 5)
OWN = {**{q: G96 for q in (SSP, PAS, NEC, *EA)}, ECS: (round(E(28, 6), 5), round(N(80, 2.5), 5)), **{q: (round(E(204, 11.5), 5), round(N(85, 6), 5)) for q in (WCO, *WCN)}, **{q: MG for q in MAIN}, **{q: (mid2(q[0], q[2], 1), bz) for q in BAYS}, SCO: (round(E(103, 7), 5), round(N(80, 8), 5)), VE1: bal(VE1), **{q: bal(CO2) for q in (CO2, CO2N, *CO2W)}, **{q: (round(E(51), 5), round(N(7, 9), 5)) for q in (SVE, SVN)},
       **{q: G84 for q in (NCO, FEL, CRO)}, JAN: bal(JAN), MAI: gm, MAN: gm, MAM: gm, AL1: bal(AL1), AL2: bal(AL2), LDV: gl, LDS: gl, **{q: gl for q in LDO}, JCL: (round(E(135, 6), 5), round(N(126, 4.75), 5)), V215: bal(V215)}
g_m, g_w = (round(E(76, 8), 5), round(N(125, 4), 5)), (round(E(49, 6), 5), round(N(126, 4), 5))
OWNP = {**{q: g_m for q in MEN}, **{q: g_w for q in WOM}, **{q: bal(MENV[0]) for q in MENV}, WOMV: bal(WOMV)}
# ---- the lights of E-A-7 rev 1: (x, z, long along z?, how many in line), set on four whole tiles each of their zone's grid
ALONG, ACROSS = 1, 0
SHEET = [*[(x, -100.3, 0, 1) for x in (35, 45, 54.9, 64.8)], (25, -100.3, 0, 1), (15, -90.2, 0, 1), (15, -80.2, 0, 1), (15, -69.2, 0, 1), (15, -58.2, 0, 1), *[(x, -48.2, 1, 2) for x in (20, 33.2, 46.3, 59, 71, 84.6, 97)],
         (71.3, -32, 1, 2), (97.2, -32, 1, 2), (84.8, -36.4, 1, 2), (71.3, -16, 1, 2), (97.2, -16, 1, 2), (71.3, 0, 1, 2), (97.2, 0, 1, 2), (71.3, 15, 1, 2), (84.8, 15.2, 1, 2), (97.2, 15, 1, 2), *[(75.08, z, 0, 1) for z in (27, 38, 49, 60, 71, 82, 93)],
         *[(-99.9, z, 1, 1) for z in (25, 35, 45, 55, 65.3)], *[(x, 15.3, 1, 2) for x in (-58.8, -46, -33, -20, -7.3, 7.2, 20, 33, 46, 59)], *[((q[0] + q[2]) / 2, .5, 1, 2) for q in BAYS], *[(0, z, 0, 1) for z in (26.3, 36.3, 46.2)], *[(x, 13.1, 1, 1) for x in (-99.6, -89.5, -79.6, -71.0)],
         *[(x, 98.83, 1, 1) for x in (55, 65.5, 75.5)], (0, -52.4, 0, 1), (7.9, -52.4, 0, 1), *[(0, z, 0, 1) for z in (-40.4, -29.5, -18.9, -8., 2.9)], (-8.1, -18.4, 0, 1), *[(x, z, 0, 2) for z in (-91, -83, -75, -67, -59) for x in (26.5, 34.5, 42.5, 50.5)],
         *[(x, z, 0, 2) for z in (45.5, 53.5, 61, 68.5) for x in (11, 24, 37.5, 51, 64.5)], (84.8, 37.5, 1, 2), (96.5, 37.5, 1, 2), *[(x, z, 1, 2) for z in (55, 70.5) for x in (84.8, 96.5)]]
SHEETP = [(28.17, -15.4, 1, 2), (57.6, -16.8, 1, 2), (51.8, -14.8, 1, 1)]
SURFACE = [(81.33, -6.5, 0), (84.8, -1.9, 1), (84.8, 2.1, 1)]                       # on the smooth ceiling's face: before the elevator's door; the sheet's pair
def lights(zones, own, L):
    out, far = [], []
    for x, z, al, n in L:
        r = next((q for q_ in zones for q in q_[2] if q[0] - .01 < x < q[2] + .01 and q[1] - .01 < z < q[3] + .01), None)
        if r is None: print('LIGHT in no ceiling', x, z); continue
        o = own[r]; s = lambda v, o_, h: o_ + round(v - o_ - h) + h
        cx, cz = (s(x, o[0], .5), s(z, o[1], 0)) if al else (s(x, o[0], 0), s(z, o[1], .5))
        if n == 2 and 0: pass
        if max(abs(cx - x), abs(cz - z)) > .52: far.append((x, z, round(cx - x, 2), round(cz - z, 2)))
        for k in ((-2, 2) if n == 2 else (0,)): out.append((round(cx + (0 if al else k), 5), round(cz + (k if al else 0), 5), *((1,) if al else ())))
    for q in far: print('light moved by more than 6":', q)
    return out
# level_ceiling's fixtures: (x, z): long along x; with a third figure along z
T = 1 * IN
def steps():
    z95, e36, e91, z85 = N(95, 11.5), E(36, 6), E(91, 10), N(85, 5.5)
    S = [('x', z95, NCO[0], NCO[2], -1, H(8, 4), H(9), NCO[0] + T, NCO[2] - T), ('z', e36, z95, N(80, 2.5), -1, H(9), H(9, 6), z95 + T, N(80, 2.5) - T), ('z', e91, CRO[1], CRO[3], -1, H(8, 4), H(9, 6), CRO[1] + T, CRO[3] - T), ('x', z85, WCO[0], WCO[2], -1, H(9), H(9, 6), WCO[0] + T, WCO[2] - T)]
    S += [('z', WCN[1][0], WCN[1][1], WCN[1][3], 1, H(9, 6), H(9, 11), WCN[1][1] + T, WCN[1][3] - T)]      # (the last: its open end toward Stair K-1, outside the columns: up to what stands over it)
    return [tuple(round(v, 5) if isinstance(v, float) else v for v in s) for s in S]
FILL = {ZONES[0][0]: [(round(E(91, 10), 5), SSP[1], SSP[0], SSP[3]), (SSP[2], PAS[3], round(E(85, 4), 5), SSP[3]), (round(E(91, 10), 5), NEC[1], NEC[0], NEC[3])],
        ZONES[2][0]: [r for k, (q, b) in enumerate(zip(BW, BAYS)) if k != 1 for r in ((q[0], q[1], b[0], q[3]), (b[2], q[1], q[2], q[3]))], "U.S. mail room": [(MAN[2], MAN[1], round(E(43), 5), MAN[3])]}      # (3" wide at the walls of the corridor by the sub-station: six whole tiles between)
def gaps():
    """every side of every outline against the built walls at the ceiling's height: how far the next wall stands behind it, or in front"""
    D = json.load(open(ROOT + 'data/tower_a/b1_walls.json')); B = [b for b in D['boxes'] if b[6] in ('cmu', 'parge') or b[6] == 'grout']
    P = [(z[0], z[1], r) for z in ZONES + PANS for r in z[2]]; allr = [r for _, _, r in P] + SMOOTH + [f for q in FILL.values() for f in q]
    for nm, h, r in P:
        W = [b for b in B if b[1] < h < b[4]]
        for k, side in enumerate('WNES'):
            ax = k % 2; o = 1 - ax; sg = -1 if k < 2 else 1; n = r[k]; u0, u1 = r[o], r[o + 2]; miss = []
            for j in range(40):
                u = u0 + (u1 - u0) * (j + .5) / 40; p = n + sg * .02
                if any(q[ax] - .03 < p < q[ax + 2] + .03 and q[o] < u < q[o + 2] for q in allr if q != r): continue
                d = [((b[0], b[2])[ax] - n if sg > 0 else n - (b[3], b[5])[ax]) for b in W if (b[0], b[2])[o] < u < (b[3], b[5])[o] and ((b[3], b[5])[ax] > n - 1.5 if sg > 0 else (b[0], b[2])[ax] < n + 1.5)]
                d = min(d, key=abs, default=99.); miss.append((u, d))
            bad = [(u, d) for u, d in miss if abs(d) > .012]
            if bad: print(f'{nm[:34]:34} {side} at {"EN"[ax]} {103.583 - n:.3f}: {len(bad)}/{len(miss)} from {103.583 - bad[0][0]:.1f} to {103.583 - bad[-1][0]:.1f}: {min(d for _, d in bad):.3f} .. {max(d for _, d in bad):.3f}')
def round_what_stands(zones, own):
    """the outlines less the shafts and the columns' block that stand in them (each lump of wall at the ceiling's height, its own space with it)"""
    B = [b for b in json.load(open(ROOT + 'data/tower_a/b1_walls.json'))['boxes'] if b[6] in ('cmu', 'parge')]; out = []
    for nm, h, rs, src in zones:
        L = [[b[0], b[2], b[3], b[5]] for b in B if b[1] < h + .05 and b[4] > h and any(min(b[3], r[2]) - max(b[0], r[0]) > .02 and min(b[5], r[3]) - max(b[2], r[1]) > .02 for r in rs)]; go = True
        while go:
            go = False
            for i in range(len(L)):
                for j in range(len(L) - 1, i, -1):
                    p, q = L[i], L[j]
                    if p[0] < q[2] + .02 and p[2] > q[0] - .02 and p[1] < q[3] + .02 and p[3] > q[1] - .02: L[i] = [min(p[0], q[0]), min(p[1], q[1]), max(p[2], q[2]), max(p[3], q[3])]; del L[j]; go = True
        new = []
        for r in rs:
            o = own.pop(r, None); cut = [tuple(round(v, 5) for v in q) for q in less([r], L) if min(q[2] - q[0], q[3] - q[1]) > .03]; new += cut
            for q in cut: own[q] = o
        for q in L: print(f'   {nm[:28]}: round E {103.583 - q[0]:.2f} - {103.583 - q[2]:.2f}, N {103.583 - q[1]:.2f} - {103.583 - q[3]:.2f}')
        out.append((nm, h, new, src))
    return out
if __name__ == '__main__':
    if '--gaps' in sys.argv: gaps(); sys.exit()
    over = lies_over(sys.argv[2], 301.5, 309.05) if len(sys.argv) > 2 else ()
    LZ, LP = lights(ZONES, OWN, SHEET), lights(PANS, OWNP, SHEETP) + [((WOMV[0] + WOMV[2]) / 2, (WOMV[1] + WOMV[3]) / 2)]      # (the women's vestibule's, E 47', wall to wall within 1")
    ZONES, PANS = round_what_stands(ZONES, OWN), round_what_stands(PANS, OWNP)
    ceiling(sys.argv[1], 'data/tower_a/b1_walls.json', 'data/tower_a/b1_ceiling.json', FL, *MG, ZONES, LZ, OWN, steps(), [], [], 'A-A-16 rev 24, A-A-17 rev 20, A-AB-238 rev 9, SP-7, SP-8, E-A-7 rev 1, A-AB-218 rev 5 (tools/plans/b1_ceiling.py)', 'arch:b1c', over=over, fill=FILL, ends=(len(steps()) - 1,))
    ceiling(sys.argv[1], 'data/tower_a/b1_walls.json', 'data/tower_a/b1_pan.json', FL, *MG, PANS, LP, OWNP, [('z', MENV[1][2], MENV[1][1], MENV[1][3], 1, H(8), H(8, 6), MENV[1][1] + T, MENV[1][3] - T)], [(q, FL) for q in (*MEN, *MENV, *WOM)], [], 'A-A-17 rev 20, E-A-7 rev 1 (tools/plans/b1_ceiling.py)', 'arch:b1c', over=over)
    # the smooth ceiling: its hangers and carriers from the kit, one sheet in place of the tiles; its lights on its face
    ceiling(sys.argv[1], 'data/tower_a/b1_walls.json', 'data/tower_a/b1_smooth.json', FL, *MG, [('before Freight Elevator 5', H(9, 6), SMOOTH, f'the user\'s picture; {S17}: "escalator pit above", finished suspended ceiling')], [], {q: G96 for q in SMOOTH}, [], [], [], 'the user\'s picture, A-A-17 rev 20 (tools/plans/b1_ceiling.py)', 'arch:b1c', over=over)
    p = ROOT + 'data/tower_a/b1_ceiling.json'; D = json.load(open(p)); q = ROOT + 'data/tower_a/b1_smooth.json'; Z = json.load(open(q))['zones'][0]; os.remove(q)
    Z.update(tiles=[list(r) for r in SMOOTH], edge=[], run=[], web=[], cross=[], mat='paint', what='smooth gypsum board, painted white'); D['zones'].append(Z)
    D['fixtures'] += [[round(v, 4) for v in (x - (.5 if al else 2), z - (2 if al else .5), x + (.5 if al else 2), z + (2 if al else .5), H(9, 6))] + [2.] for x, z, al in SURFACE]
    json.dump(D, open(p, 'w', newline='\n'))
    p = ROOT + 'data/tower_a/b1_pan.json'; D = json.load(open(p))
    for Z in D['zones']: Z.update(mat='white', what='metal pans 12" x 12", white (A-A-4 rev 19: metal pan; their size ASSUMED)')
    json.dump(D, open(p, 'w', newline='\n'))
