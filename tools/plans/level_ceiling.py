"""v2.20.2 (as a module: v2.21.1): a level's corridor: the suspended ceiling with its light fixtures, and the vinyl asbestos floor -> data/tower_a/b4_ceiling.json, b3_ceiling.json (src/building/corridor_ceiling.ts
builds them).  The make: A-AB-218 rev 5 (typical floors, ASSUMED below grade): 12" x 12" tile on concealed splines, carrier channels, a metal edge 1" wide; A-A-4 rev 19: vinyl asbestos floor, acoustic tile
ceiling.  Whatever of the structure comes down to the ceiling (a beam's casing, a seat) is left where it is, the tile cut round it.  Used by b4_ceiling.py, b3_ceiling.py."""
import json, math, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))).replace('\\', '/') + '/'
C, IN = 103.583, 1 / 12
E = lambda f, i=0.: C - f - i / 12
N = E
def minus(r, o, e=1e-4):
    """rectangle r less o"""
    x0, z0, x1, z1 = r; a0, b0, a1, b1 = max(x0, o[0]), max(z0, o[1]), min(x1, o[2]), min(z1, o[3])
    if a1 - a0 < e or b1 - b0 < e: return [r]
    return [q for q in ((x0, z0, x1, b0), (x0, b1, x1, z1), (x0, b0, a0, b1), (a1, b0, x1, b1)) if q[2] - q[0] > e and q[3] - q[1] > e]
def less(rs, obs):
    for o in obs: rs = [q for r in rs for q in minus(r, o)]
    return rs
def origin(r, mid, z00, own):
    """where the tiles' joints of this rectangle begin: own: its z alone, or (v2.22.1) x and z"""
    o = own.get(tuple(r), z00); return o if isinstance(o, tuple) else (mid, o)
def whole(P):
    """pieces of one tile that stand side by side along a whole side: one"""
    P = list(P); go = True
    while go:
        go = False
        for a in range(len(P)):
            for b in range(len(P)):
                p, q = P[a], P[b]
                if a != b and ((abs(p[2] - q[0]) < 2e-3 and abs(p[1] - q[1]) < 1e-4 and abs(p[3] - q[3]) < 1e-4) or (abs(p[3] - q[1]) < 2e-3 and abs(p[0] - q[0]) < 1e-4 and abs(p[2] - q[2]) < 1e-4)):
                    P = [r for k, r in enumerate(P) if k not in (a, b)] + [(p[0], p[1], q[2], q[3])]; go = True; break
            if go: break
    return P
def grid(rects, mid, z00, own, joint=.03125 * IN):
    """12" tiles, their joints on whole feet from `mid` (x) and from z0, cut to the rectangles; own: rectangles whose cross joints begin elsewhere.  v2.22.12: a tile that lies over the border of two rectangles of one pattern is one piece"""
    cell = {}; mid0 = mid
    for r in rects:
        mid, z0 = origin(r, mid0, z00, own); m, n = round(mid % 1, 3) % 1, round(z0 % 1, 3) % 1
        for i in range(math.floor(r[0] - mid), math.ceil(r[2] - mid)):
            for j in range(math.floor(r[1] - z0), math.ceil(r[3] - z0)):
                t = (max(r[0], mid + i + joint), max(r[1], z0 + j + joint), min(r[2], mid + i + 1 - joint), min(r[3], z0 + j + 1 - joint))
                if t[2] - t[0] > 1e-3 and t[3] - t[1] > 1e-3: cell.setdefault((m, n, round(mid + i, 2), round(z0 + j, 2)), []).append(t)
    return [t for P in cell.values() for t in whole(P) if t[2] - t[0] > .02 and t[3] - t[1] > .02]
R4 = lambda v: [round(q, 4) for q in v]
TH, ED, CL = .75 * IN, 1 * IN, .03 * IN      # (v2.22.12: 1/32" beside what comes through; 1/8" before, a dark line round it)
E0, THIN = .0625 * IN, .14 * IN               # (the edge's and the tees' plates, under the tile; the least of a tile's thickness left under what lies on it)
MEP, WIRE = r'mech:(duct|pipe):|plumb:|elec:b\d:(bank|conduit)|fa:', r'elec:b\d:wire'      # (the wires are laid after the ceilings, over them: only the boards at the open ends are opened for them)
def lies_over(tsv, lo=290.7, hi=293.7):
    """v2.22.11: the ducts, pipes and conduits over a ceiling; v2.22.12: out of tools/plans/ceil_dump.ts's list, each at its true size (site_dump.ts's boxes of sloping pipes and tapered ducts reached into the tile where the thing itself does not), and the
    doors' bucks: [x0, El0, z0, x1, El1, z1, tag]"""
    out = []
    for l in open(tsv, encoding='utf-8'):
        q = l.rstrip('\n').split('\t')
        if len(q) < 7 or not re.match(f'{MEP}|{WIRE}' + r'|(brace|str|strut|col|elev):|arch:(door:buck|b\d:|b\dw:|stair:|pit\d)', q[0]) or re.search(r':(hanger|grille|neck|baffle|cone)(:|$)|sprinkler:head|:hanger:|speaker|station|light:|ceiling_transfer|exhaust_register', q[0]): continue
        b = [float(v) for v in q[1:7]]
        if b[4] < lo or b[1] > hi or b[4] - b[1] < 1e-3: continue
        out.append([*b, q[0]])
    return out
def bucks(near):
    """v2.22.12: a door's buck is a bent sheet, hollow: what is cut for it is the whole of its plan, not its sheet alone"""
    G = []
    for s in near:
        if not s[6].startswith('arch:door:buck'): continue
        b = list(s[:6]); on = [g for g in G if all(b[i] < g[i + 3] + .03 and b[i + 3] > g[i] - .03 for i in range(3))]
        for g in on: b = [min(b[i], g[i]) for i in range(3)] + [max(b[i], g[i]) for i in range(3, 6)]; G.remove(g)
        G.append(b)
    return [s for s in near if not s[6].startswith('arch:door:buck')] + [[*g, 'arch:door:buck', 'steel', ''] for g in G]
def rounds(near, h):
    """v2.22.12: the round pipes that go up through a ceiling: [x, z, radius] and their pieces: a round hole under a plate, no square one"""
    G, out, gone = [], [], set()
    for s in near:
        if s[6] == 'over' and re.match(r'plumb|mech:pipe|elec|fa', s[8]):
            t = s[8].rsplit(':', 1)[0]; on = [g for g in G if g[0] == t and any(s[0] < o[3] + .02 and s[3] > o[0] - .02 and s[2] < o[5] + .02 and s[5] > o[2] - .02 for o in g[1])]
            for g in on[1:]: on[0][1].extend(g[1]); G.remove(g)
            on[0][1].append(s) if on else G.append([t, [s]])
    for t, L in G:
        b = (min(s[0] for s in L), min(s[2] for s in L), max(s[3] for s in L), max(s[5] for s in L)); w, d = b[2] - b[0], b[3] - b[1]
        if abs(w - d) < .03 and w < .7 and min(s[4] for s in L) > h + TH + .03 and max(s[1] for s in L) < h - .05: out.append([(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, max(w, d) / 2]); gone |= {id(s) for s in L}
    return out, [s for s in near if id(s) not in gone]
def uneven(zones, own, mid, z00, doors=()):
    """v2.22.11 (RULES 231): what is not balanced in a ceiling's grid: a strip of cut tile at a wall that shows less than 3" beside the metal edge (one wholly behind the edge, 1" or less, does not show), and two rectangles of one height
    side by side whose joints do not meet"""
    say = []
    for name, h, rects, _ in zones:
        for r in rects:
            o = origin(r, mid, z00, own)
            for k, ax in ((0, 'x'), (1, 'z')):
                for side, at, sg in (('low', r[k], 1), ('high', r[k + 2], -1)):
                    if any(q != r and abs(q[k + 2 if sg > 0 else k] - at) < .02 and min(q[3 - k], r[3 - k]) - max(q[1 - k], r[1 - k]) > .3 for q in rects): continue
                    f = (o[k] - at) * sg; f -= math.floor(f + 1e-6)                                   # (the cut strip's width at this side: 0 a whole tile)
                    if ED + .01 < f < 3 * IN + ED: say.append(f'{name}: {ax} {at:.3f} ({side}): a strip of {f * 12:.1f}"')
        for a in rects:
            for b in rects:
                if a >= b: continue
                x, z = min(a[2], b[2]) - max(a[0], b[0]), min(a[3], b[3]) - max(a[1], b[1])
                if max(x, z) < .3 or min(x, z) < -.02: continue
                p, q = origin(a, mid, z00, own), origin(b, mid, z00, own); d = [abs((p[k] - q[k] + .5) % 1 - .5) for k in (0, 1)]
                if max(d) > .01: say.append(f'{name}: the joints jog between {R4(a)} and {R4(b)}: {d[0] * 12:.1f}", {d[1] * 12:.1f}"')
    return say
def ceiling(dump, walls, out_, FL, mid, z00, zones, fixtures, own, steps, floors, ramps, src, sheet_tag, holes=(), noh=(), over=(), under=(), fill=None, ends=()):
    """zones: (name, height, rectangles x0 z0 x1 z1 of the clear floor, source); fixtures: middles (x, z) of the 1'-0" x 4'-0" lights, long along x, or with a third figure along z (v2.22.1); mid, z00: where the tiles' joints begin; own: {rectangle: its own z0, or (x0, z0)};
    steps: (axis, n, u0, u1, s, El low, El high, t0, t1) where the ceiling steps: the board from u0 to u1, its T from t0 to t1; s: +1 the low ceiling lies toward + of n; floors: (rectangle, El); ramps: (the axis across it,
    c0, c1, the high end, the low end, El high, El low); holes: rectangles for the registers that hang in it; noh: where a duct lies over it, no strap (the carrier on the walls' angles); over: what is laid on it later, as boxes: its carriers, straps and the lights' boxes leave it room;
    fill (v2.22.12): {zone: rectangles} closed by the metal edge alone, wider than its 1" (a strip at a wall too narrow for a tile); ends (v2.22.12): the steps, by number, whose board closes a ceiling's open end: up to the concrete over it, whatever its height"""
    R = [r for z in zones for r in z[2]] or [r for r, _ in floors]; X0, Z0, X1, Z1 = min(r[0] for r in R) - 6, min(r[1] for r in R) - 6, max(r[2] for r in R) + 6, max(r[3] for r in R) + 6
    A = [s for s in json.load(open(dump)) if s[0] is not None and s[0] < X1 and s[3] > X0 and s[2] < Z1 and s[5] > Z0 and not s[6].startswith((sheet_tag, 'arch:light', 'slurry'))]; FW = json.load(open(ROOT + walls))
    out = {'src': src, 'zones': [], 'fixtures': [], 'floor': [], 'ramps': [], 'steps': []}; doors = FW['doors']
    for q in uneven(zones, own, mid, z00): print('UNEVEN', q)
    # (v2.21.2: concrete of the walls' own that stands out of their faces, a beam's end cased: each lump as one body)
    lumps = []
    for b in FW['boxes']:
        if b[6] == 'edge' and any(min(b[3], r[2]) - max(b[0], r[0]) > .03 and min(b[5], r[3]) - max(b[2], r[1]) > .03 for r in R):
            q = next((l for l in lumps if all(l[i] < b[i + 3] + .1 and l[i + 3] > b[i] - .1 for i in range(3))), None)
            if q: q[:6] = [min(q[i], b[i]) for i in range(3)] + [max(q[i], b[i]) for i in range(3, 6)]
            else: lumps.append([*b[:6], 'wall:lump', 'concrete'])
    # (v2.22.12: the building's own pieces that lean or are trimmed, as a brace's plates: their true shape, out of that list, in the place of the boxes round them)
    if over: A = [s for s in A if len(s) < 9 or not s[8]] + [[*b[:6], b[6], 'steel', ''] for b in over if len(b) > 6 and not re.match(f'{MEP}|{WIRE}', b[6])]
    A += lumps + [[*b[:6], 'over', 'steel', b[6] if len(b) > 6 else ''] for b in over if len(b) < 7 or re.match(MEP, b[6])]
    tees = []                                                # (a step's own T under the low ceiling's edge: no other tee there)
    for ax, n_, u0, u1, s_, lo, hi, t0, t1 in steps:
        a, b = sorted((n_ - s_ * .7 * IN, n_ + s_ * IN)); tees.append(((t0, a, t1, b) if ax == 'x' else (a, t0, b, t1), lo))
    for name, h, rects, src in zones:
        # v2.20.5: what clears the tile stays over it: the casing along N 80', 7/8" up.  v2.22.12: what lies in the upper part of the tile's 3/4" alone does not come through: the tile is thinner there; and nothing counts that only touches a wall's face
        near = [s for s in A if s[4] > h - E0 + 1e-4 and s[1] < h + TH - 1e-4 and any(s[0] < r[2] - 2e-3 and s[3] > r[0] + 2e-3 and s[2] < r[3] - 2e-3 and s[5] > r[1] + 2e-3 for r in rects)]
        plates, near = rounds(bucks(near), h)
        thin = [(s[0] - .01, s[2] - .01, s[3] + .01, s[5] + .01, s[1] - h - .03 * IN) for s in near if s[1] >= h + THIN + .03 * IN]
        ob = [(s[0] - CL, s[2] - CL, s[3] + CL, s[5] + CL, s[6] if s[6] != 'over' else s[8]) for s in near if s[1] < h + THIN + .03 * IN]
        if not any('door:buck' in str(s[6]) for s in A):
          for d in doors:                                          # (a buck that reaches the ceiling: the janitor's 7'-10 1/4" door; v2.22.12: the buck itself, out of `over`, where there is one: this is some 3/4" too wide)
            if d['base'] + d['curb'] + d['h'] + 2.2 * IN > h - .01:
                a = d['w'] / 2 + 2.2 * IN; f0, f1 = d['n'][0] - .7 * IN, d['n'][1] + .7 * IN; ob.append((f0, d['m'] - a, f1, d['m'] + a, 'buck ' + d['name']) if d['axis'] == 'z' else (d['m'] - a, f0, d['m'] + a, f1, 'buck ' + d['name']))
        print(f'{name}: El {h}; through it:', sorted({':'.join(o[4].split(':')[:4]) for o in ob}), '' if not thin else f'; {len(thin)} pieces lie in the tile\'s upper side')
        fx = [(x - 2, z - .5, x + 2, z + .5) if not k else (x - .5, z - 2, x + .5, z + 2) for x, z, *k in fixtures if any(r[0] <= x <= r[2] and r[1] <= z <= r[3] for r in rects)]
        top = lambda q, dz: max([0] + [h + dz - s[1] for s in A if s[1] < h + dz and s[4] > h and s[0] < q[2] and s[3] > q[0] and s[2] < q[3] and s[5] > q[1]])
        for q in fx:
            t = top(q, 5 * IN); print('   fixture', R4(q), 'N', round(C - (q[1] + q[3]) / 2, 2), f'** {t * 12:.1f}" of its 5" are taken' if t > 0 else ''); out['fixtures'].append([*R4(q), h, round(5 - max(0, t * 12) - (.25 if t > 0 else 0), 2)])
        fx = [q for q, o in zip(fx, out['fixtures'][-len(fx):] if fx else []) if o[5] >= 2.5]      # (v2.22.11: one with no room over it hangs on the ceiling's face, the tile whole)
        clear = [tuple(r) for r in rects]; fx = fx + [tuple(q) for q in holes if any(r[0] < (q[0] + q[2]) / 2 < r[2] and r[1] < (q[1] + q[3]) / 2 < r[3] for r in rects)]
        # the metal edge along the walls: strips of 1", where a rectangle's side is not another's
        fil = [tuple(q) for q in (fill or {}).get(name, ())]; E_ = []      # (v2.22.12: whole strips first, the steps taken out, then no piece twice: the corners stay closed beside a step)
        for r in clear:
            for s, nx in (((r[0], r[1], r[0] + ED, r[3]), 1), ((r[2] - ED, r[1], r[2], r[3]), 1), ((r[0], r[1], r[2], r[1] + ED), 0), ((r[0], r[3] - ED, r[2], r[3]), 0)):
                # the parts of it that stand against another rectangle of the zone are open
                opens = [(o[0] - .2, o[1], o[2] + .2, o[3]) if nx else (o[0], o[1] - .2, o[2], o[3] + .2) for o in clear + fil if o != r]
                E_ += less([s], opens)
        # (where the ceiling steps the board and its T close it, no edge)
        for ax, n_, u0, u1, *_ in steps:
            t, o = (1, 0) if ax == 'x' else (0, 1); cut = [None] * 4; cut[t], cut[t + 2], cut[o], cut[o + 2] = n_ - ED - .01, n_ + ED + .01, u0 - .1, u1 + .1
            E_ = [q for e in E_ for q in (less([e], [cut]) if e[t + 2] - e[t] < .1 and min(abs(e[t] - n_), abs(e[t + 2] - n_)) < 1e-3 else [e])]
        edge = []
        for e in E_ + fil: edge += less([e], edge)
        # v2.20.5 (the user: "you didnt add the seams around the pieces of concrete poking through"): the metal edge round whatever comes through the tile, where no wall stands
        inside = lambda o: not any(min(q[2] - q[0], q[3] - q[1]) > 2e-3 for r in clear for q in less([(max(o[0], r[0]), max(o[1], r[1]), min(o[2], r[2]), min(o[3], r[3]))] if min(o[2], r[2]) > max(o[0], r[0]) and min(o[3], r[3]) > max(o[1], r[1]) else [], edge_))
        edge_ = list(edge); edge = less(edge, [o[:4] for o in ob])
        for o in ob:
            if inside(o): continue                           # (v2.22.12: a door's buck or a steel's tip within the wall's own metal edge: that is cut close round it, no second one beside it)
            ring = less([(o[0] - ED, o[1] - ED, o[2] + ED, o[3] + ED)], [q[:4] for q in ob])
            for r in clear:
                for q in ring:
                    m = (max(q[0], r[0]), max(q[1], r[1]), min(q[2], r[2]), min(q[3], r[3]))
                    if m[2] - m[0] > 1e-3 and m[3] - m[1] > 1e-3: edge += less([m], edge)
        edge = [e for e in edge if min(e[2] - e[0], e[3] - e[1]) > .02 * IN]
        tiles = less(grid(clear, mid, z00, own), [o[:4] for o in ob] + fx); flat = []
        for o in thin: flat += [(*q, o[4]) for q in less([o[:4]], [f[:4] for f in flat if f[4] <= o[4]] + [p[:4] for p in ob])]
        if flat:      # (each tile once more, in parts: as thin as what lies on it asks)
            cut_ = []
            for t in tiles:
                over_ = sorted({(round(max(t[0], f[0]), 5), round(max(t[1], f[1]), 5), round(min(t[2], f[2]), 5), round(min(t[3], f[3]), 5), round(f[4], 5)) for f in flat if min(t[2], f[2]) - max(t[0], f[0]) > 1e-3 and min(t[3], f[3]) - max(t[1], f[1]) > 1e-3}, key=lambda f: f[4])
                if not over_: cut_.append(t); continue
                b = (min(f[0] for f in over_), min(f[1] for f in over_), max(f[2] for f in over_), max(f[3] for f in over_)); cut_ += [(*b, over_[0][4])] + less([t], [b])      # (one thin part round all that lies on this tile)
            tiles = cut_
        tiles = [t for t in tiles if min(t[2] - t[0], t[3] - t[1]) > .03 * IN]
        # v2.20.3 (the user: "make sure you have the separators on the AC Tile ceiling. the little metal grids, hangars, etc."): the metal tees between the tiles, both ways: the runners whole along the corridor (z), their
        # webs in the joints up to the carriers; the cross tees between them: 9/16" flanges, 1/16" thick, under the tiles
        FL2, WB = 9 / 32 * IN, .025 * IN; stop_ = [tuple(e) for e in edge] + [o[:4] for o in ob] + fx; run, web, cross = [], [], []
        # (v2.22.12: on every joint, up to the metal edge: till then none within an inch of a rectangle's side, where the next rectangle went on without an edge; where two patterns meet, a tee on the border)
        same = lambda a, b: all(abs((p - q + .5) % 1 - .5) < .002 for p, q in zip(origin(a, mid, z00, own), origin(b, mid, z00, own)))
        def put(L, q): L.extend(less([q], L))
        for r in clear:
            mx, z0 = origin(r, mid, z00, own)
            for i in range(math.floor(r[0] - mx), math.ceil(r[2] - mx) + 1):
                x = mx + i
                if r[0] - 1e-3 <= x <= r[2] + 1e-3: put(run, (max(x - FL2, r[0]), r[1], min(x + FL2, r[2]), r[3])); put(web, (max(x - WB, r[0]), r[1], min(x + WB, r[2]), r[3]))
            for j in range(math.floor(r[1] - z0), math.ceil(r[3] - z0) + 1):
                z = z0 + j
                if r[1] - 1e-3 <= z <= r[3] + 1e-3: put(cross, (r[0], max(z - FL2, r[1]), r[2], min(z + FL2, r[3])))
        for r in clear:                                          # (where two rectangles of a zone meet and their joints do not run on)
            for o in clear:
                if o == r or same(r, o): continue
                if abs(r[2] - o[0]) < 2e-3 and min(r[3], o[3]) - max(r[1], o[1]) > .1: put(run, (r[2] - FL2, max(r[1], o[1]), r[2] + FL2, min(r[3], o[3])))
                if abs(r[3] - o[1]) < 2e-3 and min(r[2], o[2]) - max(r[0], o[0]) > .1: put(cross, (max(r[0], o[0]), r[3] - FL2, min(r[2], o[2]), r[3] + FL2))
        Ts = [q for q, y in tees if abs(y - h) < .01]; run = less(run, stop_ + Ts); web = less(web, stop_ + [o[:4] for o in thin]); cross = less(cross, stop_ + Ts + run); ok_ = lambda q: min(q[2] - q[0], q[3] - q[1]) > .03 * IN and max(q[2] - q[0], q[3] - q[1]) > .1 * IN
        run, web, cross = ([q for q in L if ok_(q)] for L in (run, web, cross))
        # over it (seen through the walls' openings for air): carrier channels 4'-6" apart, a strap to the slab or the casing over it every 4'-0"
        car, hang = [], []; y0, y1 = h + TH, h + TH + 2 * IN; w_ = .75 * IN
        for r in clear:
            for k in range(-30, 31):
                x = origin(r, mid, z00, own)[0] + 2.25 + 4.5 * k
                for p in under:                                   # (v2.21.5: a pipe run along over it: the carrier beside it)
                    if p[0] < x < p[2] and min(p[3], r[3]) - max(p[1], r[1]) > .6 * (r[3] - r[1]): x = min((v for v in (p[0] - .08, p[2] + .08) if r[0] + .1 < v < r[2] - .1), key=lambda v: abs(v - x), default=x)
                if not r[0] + .1 < x < r[2] - .1: continue
                AX = [s for s in A if s[0] < x + .15 and s[3] > x - .15]      # (v2.23.4: what lies by this carrier alone)
                for q in less([(x - w_, r[1] + .1, x + w_, r[3] - .1)], [(s[0] - CL, s[2] - CL, s[3] + CL, s[5] + CL) for s in A if s[4] > y0 and s[1] < y1 + .01] + [(f[0] - .02, f[1] - .02, f[2] + .02, f[3] + .02) for f in fx]):
                    if q[2] - q[0] < 2 * w_ - 1e-3 or q[3] - q[1] < .5: continue
                    car.append([*R4(q), round(y0, 4), round(y1, 4)]); n = max(2, round((q[3] - q[1]) / 4) + 1)
                    for i in range(n):
                        z = q[1] + .15 + (q[3] - q[1] - .3) * i / (n - 1); z = next((min((v for v in (p[1] - .08, p[3] + .08) if q[1] < v < q[3]), key=lambda v: abs(v - z), default=z) for p in under if p[0] < x < p[2] and p[1] < z < p[3]), z); P = (x - .5 * IN, z - .5 * IN, x + .5 * IN, z + .5 * IN)
                        def free(z_):      # (v2.22.11: a strap beside what runs over the carrier)
                            P_ = (x - .6 * IN, z_ - .2 * IN, x + .6 * IN, z_ + .2 * IN); return q[1] + .05 < z_ < q[3] - .05 and not any(abs(h[0] - x) < .15 and abs(h[1] - z_) < .1 for Z_ in out['zones'] for h in Z_['hangers']) and not any(abs(h[0] - x) < .15 and abs(h[1] - z_) < .1 for h in hang) and not any(s[6] == 'over' and s[4] > y1 and s[0] < P_[2] and s[3] > P_[0] and s[2] < P_[3] and s[5] > P_[1] for s in AX)
                        z = next((z + d for d in (v * s for v in (0, .15, .3, .45, .6, .8, 1., 1.25, 1.5, 1.8) for s in (1, -1)) if free(z + d)), z); P = (x - .5 * IN, z - .2 * IN, x + .5 * IN, z + .2 * IN)
                        up = [s for s in AX if s[4] > y1 + .01 and s[0] < P[2] + .01 and s[3] > P[0] - .01 and s[2] < P[3] + .01 and s[5] > P[1] - .01]
                        if not up or any(r[0] < x < r[2] and r[1] < z < r[3] for r in noh) or any(abs(h[0] - x) < .1 and abs(h[1] - z) < .1 for h in hang): continue
                        b = min(up, key=lambda s: s[1])
                        if b[1] > y1 + .05 and ('slab' in b[6] or 'casing' in b[6]) and b[0] <= P[0] and b[3] >= P[2] and b[2] <= P[1] and b[5] >= P[3]: hang.append([round(x, 4), round(z, 4), round(y1, 4), round(b[1], 4)])
        out['zones'].append({'name': name, 'h': h, 'src': src, 'tiles': [R4(t) for t in tiles], 'edge': [R4(e) for e in edge], 'carriers': car, 'hangers': hang, 'run': [R4(q) for q in run], 'web': [R4(q) for q in web], 'cross': [R4(q) for q in cross], **({} if not plates else {'plates': [R4((x, z, r, max(r + .25 * IN, min([r + IN] + [abs(v) - .02 * IN for q in rects if q[0] <= x <= q[2] and q[1] <= z <= q[3] for v in (x - q[0], q[2] - x, z - q[1], q[3] - z)])))) for x, z, r in plates]})}); print('   tees', len(run), len(web), len(cross)); print('  ', len(tiles), 'tiles', len(edge), 'edges', len(car), 'carriers', len(hang), 'hangers')
    for Z_ in out['zones']:      # (v2.22.11: a wall's edge channel that comes to a step's T ends at it, not under it)
        for s in steps:
            if abs(s[5] - Z_['h']) > .01: continue
            k = 1 if s[0] == 'x' else 0
            for e in Z_['edge']:
                if e[3 - k] <= s[7] + .01 or e[1 - k] >= s[8] - .01 or e[k + 2] - e[k] < .2: continue      # (only where the T itself runs)
                if s[1] - .09 < e[k] < s[1] + .0834: e[k] = round(s[1] + .0835, 4)
                elif s[1] - .0834 < e[k + 2] < s[1] + .09 and e[k] < s[1] - .2: e[k + 2] = round(s[1] - .0835, 4)
    out['steps'] = [[round(v, 4) if isinstance(v, float) else v for v in s] for s in steps]
    for n, s in enumerate(out['steps']):                     # (v2.22.11: a board cut round what goes through it: its parts, u0, El, u1, El; v2.22.12: at an open end it goes up to the concrete over it; round pipes go through round holes: u, El, radius)
        ax, n_, u0, u1, sg, lo, hi = s[:7]; a, b = sorted((n_, n_ - sg * .625 * IN)); k = 2 if ax == 'x' else 0; B_ = [(u0, lo, u1, hi - .0625 * IN)]
        if n in ends:
            top = [o for o in A if re.search(r'slab|casing|band|beam|deck|edge', o[6]) and ':conn:' not in o[6] and o[6] != 'over' and o[k] < b - 2e-3 and o[k + 3] > a + 2e-3 and o[2 - k] < u1 and o[5 - k] > u0 and o[4] > lo + .3 and o[1] > lo + .05]
            us = sorted({u0, u1, *(round(v, 4) for o in top for v in (o[2 - k], o[5 - k]) if u0 < v < u1)}); B_ = []
            for p, q in zip(us, us[1:]):
                if q - p < 2e-3: continue
                y = min((o[1] for o in top if o[2 - k] < (p + q) / 2 < o[5 - k]), default=None)
                if y is None: print('** nothing over the open end', s[:7], p, q); y = hi
                if B_ and abs(B_[-1][3] - y) < 1e-3: B_[-1] = (*B_[-1][:2], q, y)
                else: B_.append((p, lo, q, y))
            s[6] = round(max(q[3] for q in B_) + .0625 * IN, 4)
        solid_ = B_; hole, by = [], {}
        for o in over:
            if o[k] < b and o[k + 3] > a and o[2 - k] < u1 and o[5 - k] > u0 and o[1] < s[6] and o[4] > lo: by.setdefault(o[6] if len(o) > 6 else id(o), []).append(o)
        for t, L_ in by.items():
            q = (min(o[2 - k] for o in L_), min(o[1] for o in L_), max(o[5 - k] for o in L_), max(o[4] for o in L_)); d = (q[2] - q[0], q[3] - q[1])
            if re.match(r'plumb|mech:pipe|elec|fa', str(t)) and abs(d[0] - d[1]) < .04 and d[0] < 1.2: hole.append([round((q[0] + q[2]) / 2, 4), round((q[1] + q[3]) / 2, 4), round(max(d) / 2 + .1 * IN, 4)])
            else: B_ = [p for r in B_ for p in minus(r, (q[0] - .1 * IN, q[1] - .1 * IN, q[2] + .1 * IN, q[3] + .1 * IN))]
        hole = [q for i, q in enumerate(hole) if not any(j != i and ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2) ** .5 + q[2] <= p[2] + .1 * IN and (q[2], i) < (p[2], j) for j, p in enumerate(hole))]      # (a pipe and its coupling, a hanger: one hole)
        if n in ends or hole or len(B_) != 1 or B_[0] != (u0, lo, u1, hi - .0625 * IN): s.append([R4(q) for q in B_ if min(q[2] - q[0], q[3] - q[1]) > .004])
        if hole or n in ends: s.append(hole)
        if n in ends: s.append(1)                            # (an open end's board: tagged apart, the pipes' makers do not go round it)
    # the floor: 1/8" tile to the walls, short of the bucks' feet
    feet = []
    for d in doors:
        a = d['w'] / 2 + 2.3 * IN; f0, f1 = d['n'][0] - .55 * IN, d['n'][1] + .55 * IN; feet.append((f0, d['m'] - a, f1, d['m'] + a) if d['axis'] == 'z' else (d['m'] - a, f0, d['m'] + a, f1))
    # v2.20.5 (the user: "normal doors where the floor changes should have a small one or something right? just to cover the change between floor types?"): the tile runs on into the doorway to the leaf, an aluminum strip 2" wide
    # and 3/16" high under the leaf covers its edge; no sheet of the set draws one: ASSUMED
    out['saddles'] = []; els = []
    for _, el in floors:
        if el not in els: els.append(el)
    for el in els:
        here = [r for r, e in floors if e == el]
        cols = {}                                    # (v2.22.1: the columns' block that stands in a room)
        for b in FW['boxes']:
            if 'column ' in FW['srcs'][b[7]] and b[1] < el + .01: q = cols.setdefault(b[7], list(b[:6])); q[:] = [min(q[i], b[i]) for i in range(3)] + [max(q[i], b[i]) for i in range(3, 6)]
        low = less(here, feet + [(q[0], q[2], q[3], q[5]) for q in cols.values()] + [(s[0], s[2], s[3], s[5]) for s in A if s[4] > el + .001 and s[1] < el + .01 and not any(k in s[6] for k in ('slab', 'ramp', ':pad'))])
        for d in doors:
            if d['base'] != el or d['curb'] or d['sill']: continue
            n0, n1 = d['n']; on = lambda n: any(r[0] < (d['m'] if d['axis'] == 'x' else n) < r[2] and r[1] < (n if d['axis'] == 'x' else d['m']) < r[3] for r in here)
            a, b = on(n0 - .3), on(n1 + .3)
            if not a and not b: continue
            sw = d['swing']; pull = (n1 + .5 * IN) if sw > 0 else (n0 - .5 * IN); deep = n1 - n0 + IN; at = lambda t: pull - sw * t * IN      # (t inches in from the face the leaf opens to)
            side = a if sw < 0 else b                         # is the corridor on the leaf's side?
            P = [(-.05, 0., d['w'] - .02)] if side else [(2., 3.75, d['w'] - 1.3 * IN), (3.75, deep / IN + .05, d['w'] - .02)]
            if a and b: P = [(-.05, 2., d['w'] - .02), (2., 3.75, d['w'] - 1.3 * IN), (3.75, deep / IN + .05, d['w'] - .02)]      # (v2.22.11: the same tile on both sides: it goes on through the doorway, no strip)
            for t0, t1, w in P:
                u, v = sorted((at(t0), at(t1))); r = (d['m'] - w / 2, u, d['m'] + w / 2, v) if d['axis'] == 'x' else (u, d['m'] - w / 2, v, d['m'] + w / 2); low.append(r)
            if not (a and b): out['saddles'].append([d['axis'], round(at(1.), 4), round(d['m'], 4), round(d['w'] - .125 * IN, 4), d['name'], *([] if el == FL else [el])])
        out['floor'] += [[*R4(r), el] for r in low if min(r[2] - r[0], r[3] - r[1]) > 2e-3]      # (no splinters where two rooms' figures differ by a hair: v2.22.4)
    print(len(out['saddles']), 'strips under doors:', [s[4] for s in out['saddles']])
    out['ramps'] = [[round(float(v), 4) if k else v for k, v in enumerate(r)] for r in ramps]
    print(len(out['fixtures']), 'fixtures', len(out['floor']), 'pieces of floor'); open(out_ if ':' in out_ else ROOT + out_, 'w', encoding='utf-8', newline='\n').write(json.dumps(out, separators=(',', ':')).replace('],[', '],\n[') + '\n')
