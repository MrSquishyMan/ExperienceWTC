"""v2.20.2: B4's corridor and its two lobbies (E.L. 264'-0"): the suspended ceiling with its light fixtures, and the vinyl asbestos floor -> data/tower_a/b4_ceiling.json (src/building/b4_ceiling.ts builds it).
usage: python tools/plans/b4_ceiling.py <b4_solids.json>   (tools/plans/b6_dump.ts <out> 262 276)
Sources: A-A-10 rev 14, plan and sections A, C, D: +7'-6" between N 177'-6" and the core's north side and from N 56'-2" to the south lobby, +8'-0" elsewhere; the fixtures 1'-0" x 4'-0" across the corridor, 10'-0"
apart (north) and 11'-0" (south); A-A-4 rev 19: vinyl asbestos floor, acoustic tile ceiling; A-AB-218 rev 5 (typical floors, ASSUMED for B4): 12" x 12" tile on concealed splines, carrier channels, a metal edge 1" wide.
Whatever of the structure comes down to the ceiling (a beam's casing, a seat) is left where it is, the tile cut round it."""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))).replace('\\', '/') + '/'
C, IN, FL = 103.583, 1 / 12, 264.
E = lambda f, i=0.: C - f - i / 12
N = E
W, X = E(106, 7), E(100, 7)                                   # the corridor's faces
# rectangles x0, z0, x1, z1 of the clear floor (walls' faces: tools/plans/b4_walls.py)
LOBN = (W, N(205), E(84, 10), N(197, 7)); LOBS = (E(114, 6), N(14, 3), X, N(8, 3)); WIDE = (E(117, 9.5), N(96, 1), W, N(80, 2.5))
B1, B2, B3, B4 = N(177, 6), N(146, 11.5), N(56, 2), N(14, 3)   # where the ceiling steps
HI, LO = FL + 8, FL + 7.5
S177 = f'A-A-10 rev 14: "susp. ceil. (+8\'-0"), 2 hr. rated"'; S176 = 'A-A-10 rev 14, plan and sections A, C, D: "susp. ceil. (+7\'-6"), 2 hr. rated"'
ZONES = [('north lobby and the corridor to N 177\'-6"', HI, [LOBN, (W, N(197, 7), X, B1)], S177), ('corridor, north leg', LO, [(W, B1, X, B2)], S176), ('corridor through the core', HI, [(W, B2, X, B3), WIDE], S177),
         ('corridor, south leg', LO, [(W, B3, X, B4)], S176), ('south lobby', HI, [LOBS], S177),
         ('janitor\'s closet', HI, [(E(128, 8), N(85, 6.5), E(118, 5.5), N(82, 6.5)), (E(125, 11), N(82, 6.5), E(118, 5.5), N(80, .5))], 'A-A-11: the janitor\'s closet: "hung ceil. (+8\'-0")"; A-A-4 rev 19: acoustic tile')]
mid = E(103, 7); NS = [N(192 - 10 * k, 8) for k in range(10)]                       # the northern row: 192'-8" ... 102'-8" (measured within 4")
# v2.20.7 (the user: "center the light fixtures at the north end ... they should fit into the grid (similarly, the ones at the south end need to fit into the grid too)"): every fixture takes four whole tiles.  The wide part's
# two rows 4'-5 1/2" from its walls (written 4'-0"), the southern row 11'-0" on from there; each lobby has a grid of its own, its row in the lobby's middle; the south lobby's two 8'-0" apart (the string reads 8'-0" or 8'-8")
SS = [N(84, 8) + 11 * k for k in range(1, 7)]
MN, MS = (LOBN[1] + LOBN[3]) / 2, (LOBS[1] + LOBS[3]) / 2; OWN = {LOBN: MN - .5, LOBS: MS - .5}      # (where a rectangle's cross joints begin, if not with the corridor's)
FIX = [(mid, z) for z in NS + SS] + [(x, MN) for x in (mid, mid + 7, mid + 14)] + [(x, z) for x in (mid, mid - 10) for z in (N(91, 8), N(84, 8))] + [(mid, MS), (mid - 8, MS)]
A = [s for s in json.load(open(sys.argv[1])) if s[0] < 20 and s[3] > -26 and not s[6].startswith(('arch:b4c', 'arch:light'))]
FW = json.load(open(ROOT + 'data/tower_a/b4_walls.json'))
def minus(r, o, e=1e-4):
    """rectangle r less o"""
    x0, z0, x1, z1 = r; a0, b0, a1, b1 = max(x0, o[0]), max(z0, o[1]), min(x1, o[2]), min(z1, o[3])
    if a1 - a0 < e or b1 - b0 < e: return [r]
    return [q for q in ((x0, z0, x1, b0), (x0, b1, x1, z1), (x0, b0, a0, b1), (a1, b0, x1, b1)) if q[2] - q[0] > e and q[3] - q[1] > e]
def less(rs, obs):
    for o in obs: rs = [q for r in rs for q in minus(r, o)]
    return rs
def grid(rects, z00, joint=.03125 * IN):
    """12" tiles, their joints on whole feet from the corridor's middle and from z0, cut to the rectangles"""
    import math
    out = []
    for r in rects:
        z0 = OWN.get(tuple(r), z00)
        for i in range(math.floor(r[0] - mid), math.ceil(r[2] - mid)):
            for j in range(math.floor(r[1] - z0), math.ceil(r[3] - z0)):
                t = (max(r[0], mid + i + joint), max(r[1], z0 + j + joint), min(r[2], mid + i + 1 - joint), min(r[3], z0 + j + 1 - joint))
                if t[2] - t[0] > .02 and t[3] - t[1] > .02: out.append(t)
    return out
R4 = lambda v: [round(q, 4) for q in v]
TH, ED, CL = .75 * IN, 1 * IN, .125 * IN
out = {'src': 'A-A-10 rev 14, A-A-4 rev 19, A-AB-218 rev 5 (tools/plans/b4_ceiling.py)', 'zones': [], 'fixtures': [], 'floor': [], 'ramp': None, 'fascias': []}
doors = [d for d in FW['doors']]
for name, h, rects, src in ZONES:
    ob = [(s[0] - CL, s[2] - CL, s[3] + CL, s[5] + CL, s[6]) for s in A if s[4] > h - ED * .1 and s[1] < h + TH + .002]   # (v2.20.5: what clears the tile stays over it: the casing along N 80', 7/8" up)
    ob = [o for o in ob if any(o[0] < r[2] - 1e-3 and o[2] > r[0] + 1e-3 and o[1] < r[3] - 1e-3 and o[3] > r[1] + 1e-3 for r in rects)]
    for d in doors:                                          # (a buck that reaches the ceiling: the janitor's 7'-10 1/4" door)
        if d['base'] + d['curb'] + d['h'] + 2.2 * IN > h - .01:
            a = d['w'] / 2 + 2.2 * IN; f0, f1 = d['n'][0] - .7 * IN, d['n'][1] + .7 * IN; ob.append((f0, d['m'] - a, f1, d['m'] + a, 'buck ' + d['name']) if d['axis'] == 'z' else (d['m'] - a, f0, d['m'] + a, f1, 'buck ' + d['name']))
    print(f'{name}: El {h}; through it:', sorted({':'.join(o[4].split(':')[:4]) for o in ob}))
    fx = [(x - 2, z - .5, x + 2, z + .5) for x, z in FIX if any(r[0] <= x <= r[2] and r[1] <= z <= r[3] for r in rects)]
    top = lambda q, dz: max([0] + [h + dz - s[1] for s in A if s[1] < h + dz and s[4] > h and s[0] < q[2] and s[3] > q[0] and s[2] < q[3] and s[5] > q[1]])
    for q in fx:
        t = top(q, 5 * IN); print('   fixture', R4(q), 'N', round(C - (q[1] + q[3]) / 2, 2), f'** {t * 12:.1f}" of its 5" are taken' if t > 0 else ''); out['fixtures'].append([*R4(q), h, round(5 - max(0, t * 12) - (.25 if t > 0 else 0), 2)])
    clear = [tuple(r) for r in rects]
    # the metal edge along the walls: strips of 1", where a rectangle's side is not another's
    edge = []
    for r in clear:
        for s in ((r[0], r[1], r[0] + ED, r[3]), (r[2] - ED, r[1], r[2], r[3]), (r[0] + ED, r[1], r[2] - ED, r[1] + ED), (r[0] + ED, r[3] - ED, r[2] - ED, r[3])):
            m = ((s[0] + s[2]) / 2, (s[1] + s[3]) / 2); nx = -1 if s[0] == r[0] and s[2] - s[0] < .1 else 1 if s[2] == r[2] and s[2] - s[0] < .1 else 0; nz = 0 if nx else (-1 if s[1] == r[1] else 1)
            # the parts of it that stand against another rectangle of the zone are open
            opens = [(o[0] - .2, o[1], o[2] + .2, o[3]) if nx else (o[0], o[1] - .2, o[2], o[3] + .2) for o in clear if o != r]
            edge += less([s], opens)
    ends = {B1, B2, B3, B4}
    edge = [e for e in edge if not (e[3] - e[1] < .1 and any(abs(e[1] - b) < 1e-3 or abs(e[3] - b) < 1e-3 for b in ends) and not (name == 'south lobby' and e[0] < W - .05))]
    if name == 'south lobby': edge = less(edge, [(W, B4 - .01, X, B4 + ED + .01)])
    # v2.20.5 (the user: "you didnt add the seams around the pieces of concrete poking through"): the metal edge round whatever comes through the tile, where no wall stands
    edge = less(edge, [o[:4] for o in ob])
    for o in ob:
        ring = less([(o[0] - ED, o[1] - ED, o[2] + ED, o[3] + ED)], [q[:4] for q in ob])
        for r in clear:
            for q in ring:
                m = (max(q[0], r[0]), max(q[1], r[1]), min(q[2], r[2]), min(q[3], r[3]))
                if m[2] - m[0] > 1e-3 and m[3] - m[1] > 1e-3: edge += less([m], edge)
    edge = [e for e in edge if min(e[2] - e[0], e[3] - e[1]) > .02 * IN]
    tiles = less(grid(clear, NS[0] - .5), [o[:4] for o in ob] + fx)
    tiles = [t for t in tiles if min(t[2] - t[0], t[3] - t[1]) > .25 * IN]
    # v2.20.3 (the user: "make sure you have the separators on the AC Tile ceiling. the little metal grids, hangars, etc."): the metal tees between the tiles, both ways: the runners whole along the corridor (z), their
    # webs in the joints up to the carriers; the cross tees between them: 9/16" flanges, 1/16" thick, under the tiles
    import math
    FL2, WB = 9 / 32 * IN, .025 * IN; stop_ = [tuple(e) for e in edge] + [o[:4] for o in ob] + fx; run, web, cross = [], [], []
    for r in clear:
        for i in range(math.floor(r[0] - mid), math.ceil(r[2] - mid) + 1):
            x = mid + i
            if r[0] + FL2 < x < r[2] - FL2: run += [(x - FL2, r[1], x + FL2, r[3])]; web += [(x - WB, r[1], x + WB, r[3])]
        z0 = OWN.get(tuple(r), NS[0] - .5)
        for j in range(math.floor(r[1] - z0), math.ceil(r[3] - z0) + 1):
            z = z0 + j
            if r[1] + FL2 < z < r[3] - FL2: cross += [(r[0], z - FL2, r[2], z + FL2)]
    for r in clear:                                          # (where two rectangles of a zone meet on a joint)
        for o in clear:
            if abs(r[2] - o[0]) < 2e-3 and min(r[3], o[3]) - max(r[1], o[1]) > .1: run.append((r[2] - FL2, max(r[1], o[1]), r[2] + FL2, min(r[3], o[3])))
            if abs(r[3] - o[1]) < 2e-3 and min(r[2], o[2]) - max(r[0], o[0]) > .1 and (abs((r[3] - NS[0] + .5) % 1 - .5) > .49 or tuple(r) in OWN): cross.append((max(r[0], o[0]), r[3] - FL2, min(r[2], o[2]), r[3] + FL2))
    run = less(run, stop_); web = less(web, stop_); cross = less(cross, stop_ + run); ok_ = lambda q: min(q[2] - q[0], q[3] - q[1]) > .04 * IN and max(q[2] - q[0], q[3] - q[1]) > .5 * IN
    run, web, cross = ([q for q in L if ok_(q)] for L in (run, web, cross))
    # over it (seen through the walls' openings for air): carrier channels 4'-6" apart, a strap to the slab or the casing over it every 4'-0"
    car, hang = [], []; y0, y1 = h + TH, h + TH + 2 * IN; w_ = .75 * IN
    for r in clear:
        for k in range(-4, 5):
            x = mid + 2.25 + 4.5 * k
            if not r[0] + .1 < x < r[2] - .1: continue
            for q in less([(x - w_, r[1] + .1, x + w_, r[3] - .1)], [(s[0] - CL, s[2] - CL, s[3] + CL, s[5] + CL) for s in A if s[4] > y0 and s[1] < y1 + .01] + [(f[0] - .02, f[1] - .02, f[2] + .02, f[3] + .02) for f in fx]):
                if q[2] - q[0] < 2 * w_ - 1e-3 or q[3] - q[1] < .5: continue
                car.append([*R4(q), round(y0, 4), round(y1, 4)]); n = max(2, round((q[3] - q[1]) / 4) + 1)
                for i in range(n):
                    z = q[1] + .15 + (q[3] - q[1] - .3) * i / (n - 1); P = (x - .5 * IN, z - .5 * IN, x + .5 * IN, z + .5 * IN)
                    up = [s for s in A if s[4] > y1 + .01 and s[0] < P[2] + .01 and s[3] > P[0] - .01 and s[2] < P[3] + .01 and s[5] > P[1] - .01]
                    if not up: continue
                    b = min(up, key=lambda s: s[1])
                    if b[1] > y1 + .05 and ('slab' in b[6] or 'casing' in b[6]) and b[0] <= P[0] and b[3] >= P[2] and b[2] <= P[1] and b[5] >= P[3]: hang.append([round(x, 4), round(z, 4), round(y1, 4), round(b[1], 4)])
    out['zones'].append({'name': name, 'h': h, 'src': src, 'tiles': [R4(t) for t in tiles], 'edge': [R4(e) for e in edge], 'carriers': car, 'hangers': hang, 'run': [R4(q) for q in run], 'web': [R4(q) for q in web], 'cross': [R4(q) for q in cross]}); print('   tees', len(run), len(web), len(cross)); print('  ', len(tiles), 'tiles', len(edge), 'edges', len(car), 'carriers', len(hang), 'hangers')
out['fascias'] = [[round(W, 4), round(z, 4), round(X, 4), s] for z, s in ((B1, 1), (B2, -1), (B3, 1), (B4, -1))]    # s: +1 the low ceiling is south of it
# the floor: 1/8" tile to the walls, short of the bucks' feet
FT = .125 * IN; feet = []
for d in doors:
    a = d['w'] / 2 + 2.3 * IN; f0, f1 = d['n'][0] - .55 * IN, d['n'][1] + .55 * IN; feet.append((f0, d['m'] - a, f1, d['m'] + a) if d['axis'] == 'z' else (d['m'] - a, f0, d['m'] + a, f1))
R0, R1 = N(197, 7), N(185, 7)                                # the ramp: 6" over 12'-0" (data/tower_a/b4_concrete.json)
low = less([(W, R1, X, N(14, 3)), WIDE, LOBS], feet + [(s[0], s[2], s[3], s[5]) for s in A if s[4] > FL + .001 and s[1] < FL + .01 and 'slab' not in s[6] and 'ramp' not in s[6]])
# v2.20.5 (the user: "normal doors where the floor changes should have a small one or something right? just to cover the change between floor types?"): the tile runs on into the doorway to the leaf, an aluminum strip 2" wide
# and 3/16" high under the leaf covers its edge; no sheet of the set draws one: ASSUMED
out['saddles'] = []
for d in doors:
    if d['base'] != FL or d['curb'] or d['sill']: continue
    n0, n1 = d['n']; on = lambda n: any(r[0] < (d['m'] if d['axis'] == 'x' else n) < r[2] and r[1] < (n if d['axis'] == 'x' else d['m']) < r[3] for r in [(W, R1, X, N(14, 3)), WIDE, LOBS])
    a, b = on(n0 - .3), on(n1 + .3)
    if a == b: continue
    sw = d['swing']; pull = (n1 + .5 * IN) if sw > 0 else (n0 - .5 * IN); deep = n1 - n0 + IN; at = lambda t: pull - sw * t * IN      # (t inches in from the face the leaf opens to)
    side = a if sw < 0 else b                                 # is the corridor on the leaf's side?
    P = [(-.05, 0., d['w'] - .02)] if side else [(2., 3.75, d['w'] - 1.3 * IN), (3.75, deep / IN + .05, d['w'] - .02)]
    for t0, t1, w in P:
        u, v = sorted((at(t0), at(t1))); r = (d['m'] - w / 2, u, d['m'] + w / 2, v) if d['axis'] == 'x' else (u, d['m'] - w / 2, v, d['m'] + w / 2); low.append(r)
    out['saddles'].append([d['axis'], round(at(1.), 4), round(d['m'], 4), round(d['w'] - .125 * IN, 4), d['name']])
print(len(out['saddles']), 'strips under doors:', [s[4] for s in out['saddles']])
out['floor'] = [[*R4(r), FL] for r in low] + [[*R4(r), FL + .5] for r in less([LOBN], feet)]; out['ramp'] = [round(W, 4), round(R0, 4), round(X, 4), round(R1, 4), FL + .5, FL]
print(len(out['fixtures']), 'fixtures', len(out['floor']), 'pieces of floor'); open(ROOT + 'data/tower_a/b4_ceiling.json', 'w', encoding='utf-8', newline='\n').write(json.dumps(out, separators=(',', ':')).replace('],[', '],\n[') + '\n')
