"""v2.21.1: what a level's walls script needs round its strings (B3, and the levels above it): the bodies read from the dump, the columns' 3" block, openings and doors, the shafts, the skins, the slanting corner, and
all that is done when the last wall is laid.  Taken over from b4_walls.py (its history is told there), with the floor's height, the slab over it and the levels' tags as arguments; b4_walls.py itself is left as it is."""
import bisect, collections, json, os, re, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import block_cut
from block_cut import Body
from wall_kit import FILLED, GROUT, IN, LT, Walls
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))).replace('\\', '/') + '/'
C, T3 = 103.583, 3 * IN
CONC = {'concrete', 'slab', 'slab_trowel', 'concrete_rough', 'cmu', 'rigid_insul', 'slurry'}
def E(ft, i=0.): return round(C - ft - i / 12, 5)
N = E

class Level:
    def __init__(self, dump, FL, TOP, here, over, frames):
        """here, over: the two levels' names in the tags ('b3', 'b2'); frames: the framing's tags that may stand in the walls ('[234]')"""
        self.FL, self.TOP, self.over, h = FL, TOP, over, f'(?:{here}|{over})'
        block_cut.CONC = re.compile(rf'^arch:{h}:(slab|casing|hh|band|collar|edge|corner)|^edge$')
        self.B, pipes, shape = [], {}, collections.defaultdict(list)
        for q in json.load(open(dump, encoding='utf-8')):
            t = q[6]
            if t.startswith('elev:'): continue                     # (v2.22.1: the elevators' hardware is fitted to the walls)
            if t.endswith(':ramp'): q = [q[0] + .003, q[1], q[2] + .003, q[3] - .003, q[4], q[5] - .003, *q[6:]]      # (v2.22.1: a ramp that only touches a wall's face does not cut its foot)
            if q[4] < FL - .3 or q[1] > TOP + .1 or re.search(r':(anchor|collar)(:|$)', t) or t.startswith('slurry') or re.match(rf'arch:{h}:guard', t): continue
            if t.startswith('arch:stair') and q[7] in CONC: continue
            if t.startswith('str:b5:post:pipe'): pipes.setdefault((round((q[0] + q[3]) / 2), round((q[2] + q[5]) / 2)), []).append(q[:6]); continue
            self.B.append(Body(q[:3], q[3:6], t, q[7] not in CONC, q[8] or None, q[9] if len(q) > 9 else None))
            m = re.match(r'col:(?:core|interior|perimeter):(\w+):(pl\d|flange|web)$', t)      # (a column's own plates, below and above its splice; its lugs, welds and splice plates stand out up to 1" more and are cut round)
            if m and q[1] < TOP - .5 and q[4] > FL + .2: shape[m[1]].append(q[:6])
        for v in pipes.values(): a = np.array(v); self.B.append(Body(a[:, :3].min(0), a[:, 3:].max(0), 'post', True))
        self.SH = {k: (min(q[0] for q in v), min(q[2] for q in v), max(q[3] for q in v), max(q[5] for q in v)) for k, v in shape.items()}
        self.kit = Walls(self.B, re.compile(rf'^(str:b{frames}:|col:|brace:|arch:{h}:(guard|stair|ladder|rail))')); self.wraps, self.skins = {}, []
        self.boxes, self.doors, self.srcs, self.INSIDE = self.kit.boxes, self.kit.doors, self.kit.srcs, self.kit.INSIDE
        print(len(self.B), 'bodies;', len(pipes), 'posts;', len(self.SH), 'columns')
    # ---------------------------------------------------------------- the columns' 3" block
    def col(self, c, s, sides='WENS', **at):
        """sides: which of W, E, N, S; at: a face where a wall's string puts it, not 3" off the steel"""
        a, b, p, q = self.SH[c]; f = {'W': a - T3, 'E': p + T3, 'N': b - T3, 'S': q + T3}; f.update(at); FL, TOP, put = self.FL, self.TOP, self.kit.put
        x0, x1 = f['W'] if 'W' in sides else a, f['E'] if 'E' in sides else p
        if 'N' in sides: put('x', f['N'], b, x0, x1, FL, TOP, 'cmu', s)
        if 'S' in sides: put('x', q, f['S'], x0, x1, FL, TOP, 'cmu', s)
        if 'W' in sides: put('z', f['W'], a, b, q, FL, TOP, 'cmu', s)
        if 'E' in sides: put('z', p, f['E'], b, q, FL, TOP, 'cmu', s)
        self.wraps.setdefault(c, []).append(Body((x0, FL, f['N'] if 'N' in sides else b), (x1, TOP, f['S'] if 'S' in sides else q), 'column', False))
    def wall_col(self, c, s, IF, OUT, back=False, **at):
        """a wall column: three sides, closed by the outer wall behind; back: its fourth side too, where no outer wall stands behind it; at: 'lo' / 'hi', the two faces across the wall"""
        a, b, p, q = self.SH[c]; w = c[0]; ax = 'x' if w in '13' else 'z'; sg = -1 if w in '14' else 1; u0, u1 = (a, p) if ax == 'x' else (b, q); lo, hi = at.get('lo', u0 - T3), at.get('hi', u1 + T3); FL, TOP, put = self.FL, self.TOP, self.kit.put
        end = sg * OUT; near = {'1': q, '3': b, '4': p, '2': a}[w]; far = {'1': b, '3': q, '4': a, '2': p}[w]
        for v0, v1 in ((lo, u0), (u1, hi)): put('z' if ax == 'x' else 'x', v0, v1, *sorted((sg * IF, end)), FL, TOP, 'cmu', s)
        put(ax, *sorted((sg * IF, near)), u0, u1, FL, TOP, 'cmu', s)
        if back: put(ax, *sorted((end, far)), u0, u1, FL, TOP, 'cmu', s + '; its back too: no outer wall stands behind it')
        k0, k1 = sorted((sg * IF, end)); v = (lo, k0, hi, k1) if ax == 'x' else (k0, lo, k1, hi); self.wraps.setdefault(c, []).append(Body((v[0], FL, v[1]), (v[2], TOP, v[3]), 'column', False))
    def close_columns(self): self.INSIDE.extend(b for v in self.wraps.values() for b in v); print(len(self.wraps), 'columns in block')
    def U(self, c, side): b = self.wraps[c][0]; return float({'W': b.lo[0], 'E': b.hi[0], 'N': b.lo[2], 'S': b.hi[2]}[side])
    # ---------------------------------------------------------------- walls, openings, doors
    def W(self, name, axis, n0, n1, u0, u1, *a, **k): self.kit.W(name, axis, n0, n1, u0, u1, self.FL, self.TOP, *a, **k)
    @staticmethod
    def mo(m, w): return (m - w / 2 - .5 * IN, m + w / 2 + .5 * IN)
    def dr(self, m, w=3., h=7., up=0.): return (*self.mo(m, w), self.FL, self.FL + up + h + .5 * IN, 1)
    @staticmethod
    def by(face, sg, w=3.): return round(face + sg * (.5 + w / 2), 5)          # a door 6" clear of a rough wall's face, on its sg side
    def door(self, name, axis, n0, n1, m, w, h, hinge, swing, mark, sheet, sill=0., curb=0., leaves=1, louvre=0, push=0, base=None, lip=1.25 * IN, key=None):
        """n0, n1: the masonry's faces; m: the opening's middle; hinge: -1 / +1 the end the leaf hangs at; swing: -1 / +1 the side it opens to; key: the side its lock's key is on (the room's outside)"""
        n0, n1 = sorted((n0, n1)); self.doors.append({'name': name, 'axis': axis, 'n': [round(n0, 4), round(n1, 4)], 'm': round(m, 5), 'w': w, 'h': h, 'base': self.FL if base is None else base, 'curb': round(curb, 5), 'sill': round(sill, 4),
            'hinge': hinge, 'swing': swing, 'leaves': leaves, 'louvre': louvre, 'push': push, 'lip': round(lip, 5), 'src': f'{sheet}: door {mark} (A-A-6 rev 33): {name}', **({'key': key} if key else {})})
    def shafts(self, nm, ax, sg, f, u0, u1, to, s, ends=(1, 1), t=.5):
        """f: the wall's inner face (toward the shaft); u0, u1: the outer faces of its two ends, walls out to the columns' block (to)"""
        u0, u1 = sorted((u0, u1)); self.W(nm, ax, *sorted((sg * f, sg * (f - t))), u0, u1, 0, s=s); o = 'z' if ax == 'x' else 'x'
        for k, (a, b) in enumerate(((u0, u0 + t), (u1 - t, u1))):
            if ends[k]: self.W(nm + ', its ends', o, a, b, *sorted((sg * f, sg * to)), 0, s=s)
    def box(self, c, side, far, z0, z1, what, s, t=.5, ns='NS'):
        """a shaft beside column c, whose block closes it; far: the inner face of its far wall; z0, z1: the outer faces of its north and south walls; ns: which of these two it has of its own"""
        x, o = self.U(c, side), (far + t if side == 'E' else far - t)
        for nm, k, a, b in (('north', 'N', z0, z0 + t), ('south', 'S', z1 - t, z1)):
            if k in ns: self.W(f'{what} by {c}, {nm} wall', 'x', a, b, *sorted((x, o)), 0, s=s)
        self.W(f'{what} by {c}, {"east" if side == "E" else "west"} wall', 'z', *sorted((far, o)), z0 + (t if 'N' in ns else 0), z1 - (t if 'S' in ns else 0), 0, s=s)
    def skin(self, a, b, face, s, t=.5):
        w = a[0]; sg = -1 if w in '14' else 1; ax = 'x' if w in '13' else 'z'; s0, s1 = ('E', 'W') if ax == 'x' else ('S', 'N'); u0, u1 = self.U(a, s0), self.U(b, s1)
        if u0 > u1: u0, u1 = self.U(b, s0), self.U(a, s1)
        n0, n1 = sorted((sg * face, sg * (face + t))); self.skins.append((u0, n0, u1, n1) if ax == 'x' else (n0, u0, n1, u1)); self.W(f'Skin, {a} - {b}', ax, n0, n1, u0, u1, 0, s=s)
    def stop(self, ax, n, u0, u1): self.kit.openings.append([ax, round(float(n), 4), *[round(float(u), 4) for u in sorted((u0, u1))]])
    def diagonal(self, sg, K, IF, what, s):
        """the 6" wall across a cut corner, from block to block, up to whatever concrete is over it, in pieces cut along that concrete's edges"""
        def clip(q, t, v, s):
            out = []
            for i in range(len(q)):
                a, b = q[i], q[(i + 1) % len(q)]; da, db = s * (a[t] - v), s * (b[t] - v)
                if da >= -1e-9: out.append(a)
                if (da > 1e-9 and db < -1e-9) or (da < -1e-9 and db > 1e-9): u = da / (da - db); out.append([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u])
            return out
        FL, TOP, R2 = self.FL, self.TOP, 2 ** .5; s0 = (K + IF) / R2      # (measured outward across the wall: its inner face at s0, its outer at s0 + 6")
        near = lambda b: all(-sg * (b.lo[t] + b.hi[t]) / 2 > K - 1 for t in (0, 2))
        CONC_ = lambda t: re.match(r'arch:[bf]\d:(slab|corner|band|casing)', t)
        strut, ends = {}, K                            # (ends: how far the strut's flanges stand out of the columns' block where they turn along the columns)
        # the strut between the two corner columns, if one runs over the wall: across it, its web's and its flanges' extent, and their heights
        for b in self.B:
            m = re.match(r'strut:corner:\w+:(web|fl)$', b.tag)
            if m and m[1] == 'fl':
                for t in (0, 2):
                    if b.hi[t] - b.lo[t] < .5 and max(-sg * b.lo[t], -sg * b.hi[t]) < K + .5 and min(-sg * b.lo[2 - t], -sg * b.hi[2 - t]) > K: ends = max(ends, float(max(-sg * b.lo[t], -sg * b.hi[t])))
            if not m or b.planes is None or not near(b): continue
            v = [d for n, d in zip(*b.planes) if abs(n[1]) < 1e-6 and n[0] * -sg > .7 and n[2] * -sg > .7], [-d for n, d in zip(*b.planes) if abs(n[1]) < 1e-6 and n[0] * -sg < -.7 and n[2] * -sg < -.7]
            if v[0] and v[1]: strut.setdefault(m[1], []).append((min(v[1]) if m[1] == 'fl' else max(v[1]), min(v[0]), float(b.lo[1]), float(b.hi[1])))
        def strip(a, b, y0, y1, kind, s, K=K):
            """the wall's part from a to b across it; y1 None: up to the concrete over it, in pieces cut along that concrete's edges"""
            q = lambda t: t * R2 - K; P = [[-sg * K, -sg * q(b)], [-sg * K, -sg * q(a)], [-sg * q(a), -sg * K], [-sg * q(b), -sg * K]]; k = self.kit.src(s)
            lo, hi = np.min(P, 0), np.max(P, 0); over = [o for o in self.B if not o.soft and TOP - 3 < o.lo[1] < TOP - .1 and o.lo[0] < hi[0] and o.hi[0] > lo[0] and o.lo[2] < hi[1] and o.hi[2] > lo[1]]
            if y1 is not None: y1 = min([y1] + [float(o.lo[1]) for o in over if CONC_(o.tag)])      # (v2.22.1: the strut's top flange stands in B1's slab)
            if y1 is not None and y1 - y0 < .004: return 0
            if y1 is not None: self.kit.polys.append({'pts': [[round(v, 4) for v in p] for p in P], 'bot': round(y0, 4), 'top': round(y1, 4), 'kind': kind, 'src': k}); return 1
            xs, zs = (sorted({round(float(lo[t]), 4), round(float(hi[t]), 4)} | {round(float(v), 4) for o in over for v in (o.lo[2 * t], o.hi[2 * t]) if lo[t] < v < hi[t]}) for t in (0, 1)); n = 0; low = min(float(o.lo[1]) for o in over)
            for x0, x1 in zip(xs, xs[1:]):
                for z0, z1 in zip(zs, zs[1:]):
                    c = P
                    for t, v, s_ in ((0, x0, 1), (0, x1, -1), (1, z0, 1), (1, z1, -1)): c = clip(c, t, v, s_)
                    if len(c) < 3 or abs(sum(c[i][0] * c[(i + 1) % len(c)][1] - c[(i + 1) % len(c)][0] * c[i][1] for i in range(len(c)))) / 2 < 4e-4: continue
                    m = ((x0 + x1) / 2, (z0 + z1) / 2); tops = [float(o.lo[1]) for o in over if o.lo[0] < m[0] < o.hi[0] and o.lo[2] < m[1] < o.hi[2]]
                    if (min(tops) if tops else low) < y0 + .004: continue      # (v2.22.1: B2's strut reaches up into B1's slab)
                    n += 1
                    self.kit.polys.append({'pts': [[round(v, 4) for v in p] for p in c], 'bot': round(y0, 4), 'top': round(min(tops) if tops else low, 4), 'kind': kind, 'src': k})
            return n
        if 'web' not in strut: print(what, 'corner:', strip(s0, s0 + .5, FL, None, 'cmu', s), 'pieces'); return
        w, f = strut['web'][0], sorted(strut['fl'], key=lambda v: v[2]); y0, y1, y2, y3 = f[0][2], f[0][3], f[1][2], f[1][3]; n = strip(s0, s0 + .5, FL, y0 - .001, 'cmu', s); gr = GROUT + '; beside the strut between the corner columns, which runs over the wall'
        A = .002                                         # (a hair off the steel)
        for a, b in ((s0, w[0] - A), (w[1] + A, s0 + .5)):
            if b - a > .02: n += strip(a, b, y1, y2, 'edge', gr)
        for u0, u1 in ((y0, y1), (y2, y3)):              # (each flange's own edges: the widest of its pieces there)
            F = [q for q in f if q[2] < u1 - .001 and q[3] > u0 + .001]
            for a, b in ((s0, min(q[0] for q in F) - A), (max(q[1] for q in F) + A, s0 + .5)):
                if b - a > .02: n += strip(a, b, u0, u1, 'edge', gr, ends + A)
        n += strip(s0, s0 + .5, y3, None, 'edge', gr); print(what, 'corner:', n, 'pieces; the strut over it: web', [round((v - s0) * 12, 2) for v in w[:2]], 'flange', [round((v - s0) * 12, 2) for v in f[0][:2]], 'in. from its inner face, El', round(y0, 3), '-', round(y3, 3))
    def shut(self, more=()):
        """what counts as wall when a room is flooded in plan: the doors, the openings to what is not built, the skins (the bracing runs through them)"""
        return [((d['m'] - d['w'] / 2 - .3, d['n'][0], d['m'] + d['w'] / 2 + .3, d['n'][1]) if d['axis'] == 'x' else (d['n'][0], d['m'] - d['w'] / 2 - .3, d['n'][1], d['m'] + d['w'] / 2 + .3)) for d in self.doors] + [((u0, n - .3, u1, n + .3) if ax == 'x' else (n - .3, u0, n + .3, u1)) for ax, n, u0, u1 in self.kit.openings] + self.skins + list(more)
    # ---------------------------------------------------------------- when all is laid
    def finish(self, out, source, tiled, col_src):
        """tiled: does the glazed block run over this wall (by its name)?  col_src: how the sources of the columns' block begin"""
        import b6_skins
        kit, B, FL, TOP, boxes, srcs, wraps, src = self.kit, self.B, self.FL, self.TOP, self.boxes, self.srcs, self.wraps, self.kit.src
        b6_skins.CAST = block_cut.CONC
        for _ in range(3):                             # (a wythe's thin strip against a casing is the casing's concrete, as at B6)
            thin = b6_skins.skins(boxes, [[float(v) for v in (*b.lo, *b.hi)] for b in B if b6_skins.CAST.match(b.tag)])
            for i, _t in thin: boxes[i][6:] = ['edge', src(FILLED)]
            if not thin: break
        # what steps by an inch or two beside a column's block (to be made flush, or drawn so)
        faces = [(v, k) for v in boxes if v[6] == 'cmu' and not srcs[v[7]].startswith(col_src) for k in (0, 2)]; steps = collections.Counter(); FA = {k: [q for q, k_ in faces if k_ == k and not (q[k + 3] - q[k] > 1.05 or q[5 - k] - q[2 - k] < .9 or q[1] > FL + 2 or q[4] < FL + 2)] for k in (0, 2)}; FN = {k: np.array([q[:6] for q in FA[k]]).reshape(-1, 6) for k in FA}
        for c, v in wraps.items():
            b = v[0]
            for q, k in [(FA[k][i], k) for k in (0, 2) for i in np.where(np.minimum(abs(FN[k][:, 2 - k] - b.hi[2 - k]), abs(FN[k][:, 5 - k] - b.lo[2 - k])) <= .03)[0]]:
                u = 2 - k
                if q[k + 3] - q[k] > 1.05 or q[u + 3] - q[u] < .9 or q[1] > FL + 2 or q[4] < FL + 2 or min(abs(q[u] - b.hi[u]), abs(q[u + 3] - b.lo[u])) > .03: continue
                for i, f in ((0, b.lo[k]), (3, b.hi[k])):
                    t = abs(q[k + i] - f) / IN
                    if .1 < t < 3.24: steps[(c, 'WE'[i // 3] if k == 0 else 'NS'[i // 3], round(t, 1), srcs[q[7]][:60])] += 1
        for k in sorted(steps): print('step', *k)
        for c in sorted(self.SH):                      # (the faces of the wall columns' own block: the bracing runs through its sides)
            if len(c) == 3 and c[0] in '1234':
                b = wraps[c][0]; x, z = (float(b.lo[0]), float(b.hi[0])), (float(b.lo[2]), float(b.hi[2]))
                for m0, m1, o in ((z[0], z[0] + T3, -1), (z[1] - T3, z[1], 1)): kit.walls.append([f'column {c} {o}', 'x', m0, m1, *x, FL, TOP, []])
                for m0, m1, o in ((x[0], x[0] + T3, -1), (x[1] - T3, x[1], 1)): kit.walls.append([f'column {c} {o}', 'z', m0, m1, *z, FL, TOP, []])
        kit.seal(tiled)
        CASTS = [b for b in B if b6_skins.CAST.match(b.tag)]; made = 0; CL, CH = np.array([b.lo for b in CASTS]), np.array([b.hi for b in CASTS]); ED = [(i, e) for i, e in enumerate(boxes) if e[6] == 'edge' and min(e[3] - e[0], e[5] - e[2]) < .03]       # (strips of grout before a casing, a quarter inch behind the wall's face: concrete, flush)
        for ig, g in enumerate(boxes):
            if g[6] != 'grout' or min(g[3] - g[0], g[5] - g[2]) > .0215: continue
            NC = [CASTS[i] for i in np.where(((CL < np.array(g[3:6]) + .01) & (CH > np.array(g[:3]) - .01)).all(1))[0]]
            for ax in (0, 2):
                if g[ax + 3] - g[ax] > .0215: continue
                o = 2 - ax; on = lambda a, b, k: a[k] < b[k + 3] - 1e-4 and b[k] < a[k + 3] - 1e-4
                side = next((1 if abs(c.hi[ax] - g[ax]) < .004 else -1 for c in NC if (abs(c.hi[ax] - g[ax]) < .004 or abs(c.lo[ax] - g[ax + 3]) < .004) and c.lo[o] < g[o + 3] and c.hi[o] > g[o] and c.lo[1] < g[4] and c.hi[1] > g[1]), 0)
                if not side: continue
                e = next((e for _, e in ED if e[ax + 3] - e[ax] < .03 and on(e, g, o) and min(abs(e[1] - g[4]), abs(e[4] - g[1])) < .02 and abs((e[ax + 3] - g[ax + 3]) if side > 0 else (e[ax] - g[ax])) < .014), None)
                if e is None: continue
                g[ax + 3 if side > 0 else ax] = e[ax + 3 if side > 0 else ax]; g[1], g[4] = round(g[1] - .0016, 5), round(g[4] + .0016, 5); g[6:] = ['edge', src(FILLED)]; made += 1; bisect.insort(ED, (ig, g), key=lambda q: q[0]); break
        print('strips of grout before a casing made its concrete:', made)
        PL = collections.defaultdict(dict)             # (a course that would run on under a flange's edge: grout, no block (RULES 177))
        for b in B:
            m = re.match(r'str:([bf]\d:beam:\w+):(tf|bf|web)$', b.tag)
            if m: PL[m[1]].setdefault(m[2], []).append((b.lo, b.hi))
        def carve(g, I):
            out, rest = [], [float(v) for v in g[:6]]
            for i in range(3):
                for far in (0, 1):
                    q = rest[:]
                    if far: q[i] = I[i + 3]
                    else: q[i + 3] = I[i]
                    if q[i + 3] - q[i] > 1e-3: out.append([round(v, 5) for v in q] + g[6:])
                rest[i], rest[i + 3] = I[i], I[i + 3]
            return out
        nweb = 0; CM = [b for b in boxes if b[6] == 'cmu']; CA = np.array([b[:6] for b in CM]); more = []      # (v2.23.1: the block, and what is cut of it on the way)
        for v in PL.values():
            for lo, hi in v.get('web', []):
                k = 0 if hi[0] - lo[0] > hi[2] - lo[2] else 2; o = 2 - k; fl = [f for f in v.get('bf', []) + v.get('tf', []) if f[0][o] < (lo[o] + hi[o]) / 2 < f[1][o] and f[0][k] < hi[k] and f[1][k] > lo[k]]
                if not fl: continue
                R = [0.] * 6; R[k], R[k + 3], R[1], R[4], R[o], R[o + 3] = lo[k], hi[k], lo[1], hi[1], min(f[0][o] for f in fl), max(f[1][o] for f in fl)
                R_ = np.array(R); hit = np.where(((CA[:, :3] < R_[3:] - 1e-3) & (CA[:, 3:] > R_[:3] + 1e-3)).all(1))[0]
                for g, im in [(CM[i], i) for i in hit]:
                    if any(g[i] >= R[i + 3] - 1e-3 or g[i + 3] <= R[i] + 1e-3 for i in range(3)): continue
                    I = [max(g[i], R[i]) for i in range(3)] + [min(g[i + 3], R[i + 3]) for i in range(3)]
                    if min(I[i + 3] - I[i] for i in range(3)) > .25: continue   # (a true course between flanges is not hidden here: web_block.py lists it)
                    boxes.remove(g); cv = carve(g, I); boxes.extend(cv); boxes.append([round(float(x), 5) for x in I] + ['grout', src(GROUT)]); nweb += 1; CA[im] = 1e9; CM += cv; more += [b[:6] for b in cv]
                if more: CA = np.vstack([CA, more]); more = []
        print('bits of block under a flange\'s edge, now grout:', nweb)
        for c in [b for b in boxes if b[6] == 'edge' and 'band run out' in srcs[b[7]]]:      # (where the band over it runs out to the outer wall, a wall that comes to it stops under it)
            for g in list(boxes):
                if g[6] not in ('cmu', 'parge', 'insul', 'grout') or any(g[i] >= c[i + 3] - 1e-3 or g[i + 3] <= c[i] + 1e-3 for i in range(3)): continue
                boxes.remove(g); boxes.extend(carve(g, [max(g[i], c[i]) for i in range(3)] + [min(g[i + 3], c[i + 3]) for i in range(3)]))
        kit.tile_over(tiled); kit.cast_skins(CASTS, tiled, src(FILLED)); boxes.extend([*[float(v) for v in q[:6]], q[6], src(FILLED)] for q in getattr(self, 'NOTCHES', []))
        thin_, cm = 0, [b for b in boxes if b[6] == 'cmu']; MA = np.array([b[:6] for b in cm])      # (v2.22.1: a hair of grout that lies in a course: the course)
        for g in [b for b in boxes if b[6] == 'grout' and min(b[3] - b[0], b[5] - b[2]) < .0125]:
            todo = [g]
            for c in [cm[i] for i in np.where(((MA[:, :3] > np.array(g[3:6]) - 1e-3) | (MA[:, 3:] < np.array(g[:3]) + 1e-3)).any(1) == False)[0]]:
                if any(g[i] >= c[i + 3] - 1e-3 or g[i + 3] <= c[i] + 1e-3 for i in range(3)): continue
                nx = []
                for q in todo:
                    if any(q[i] >= c[i + 3] - 1e-3 or q[i + 3] <= c[i] + 1e-3 for i in range(3)): nx.append(q)
                    else: nx += carve(q, [max(q[i], c[i]) for i in range(3)] + [min(q[i + 3], c[i + 3]) for i in range(3)])
                todo = nx
            if todo != [g]: boxes.remove(g); boxes.extend(todo); thin_ += 1
        print('hairs of grout in a course, cut away:', thin_)
        if getattr(self, 'under', None): self.top_out(self.under)
        kit.write(ROOT + out, source)
        print(len(boxes), 'boxes', len(kit.prisms), 'cut pieces', dict(collections.Counter(b[6] for b in boxes)), len(self.doors), 'doors')
    def top_out(self, U):
        """v2.22.11 (RULES 227; the user: walls "should not extend through the slab" over them, nor stand in its depressions): every wall ends at El U, the underside of the floor over it.  Where its thickness stands out past that
        floor's edge, in a shaft, the floor's concrete runs out to the wall's face (tag 'edge'); over a beam that runs in the wall, and where no floor comes to it, nothing: the next level's wall begins there"""
        kit, boxes, src = self.kit, self.boxes, self.kit.src; F = self.TOP; n = cut = 0; bare = []
        near = [b for b in self.B if b.hi[1] > U + .02 and b.lo[1] < F]; CO = [b for b in near if block_cut.CONC.match(b.tag)]; ST = [b for b in near if re.match(rf'str:{self.over}:beam', b.tag) and min(b.hi[0] - b.lo[0], b.hi[2] - b.lo[2]) > .2]
        co = [(float(b.lo[0]), float(b.lo[2]), float(b.hi[0]), float(b.hi[2])) for b in CO] + [(g[0], g[2], g[3], g[5]) for g in boxes if g[6] == 'edge' and g[4] > F - .02 and g[1] < F - .1]
        def less(rs, o, e=2e-3):
            out = []
            for x0, z0, x1, z1 in rs:
                a0, b0, a1, b1 = max(x0, o[0]), max(z0, o[1]), min(x1, o[2]), min(z1, o[3])
                if a1 - a0 < e or b1 - b0 < e: out.append((x0, z0, x1, z1)); continue
                out += [q for q in ((x0, z0, x1, b0), (x0, b1, x1, z1), (x0, b0, a0, b1), (a1, b0, x1, b1)) if q[2] - q[0] > e and q[3] - q[1] > e]
            return out
        for g in list(boxes):
            if g[6] not in ('cmu', 'grout', 'parge', 'insul') or g[4] < U + .003: continue
            r = [(g[0], g[2], g[3], g[5])]
            if g[6] in ('cmu', 'parge'):
                for o in co:
                    if o[0] < g[3] and o[2] > g[0] and o[1] < g[5] and o[3] > g[2]: r = less(r, o)
                bare += r
            n += 1; cut += (g[3] - g[0]) * (g[5] - g[2])
            if g[1] > U - .01: boxes.remove(g)
            else: g[4] = U
        for p in list(kit.prisms):
            P = p['pts']
            if max(q[1] for q in P) < U + .003: continue
            Q = []
            for a, b in zip(P, P[1:] + P[:1]):
                if a[1] <= U: Q.append(list(a))
                if (a[1] - U) * (b[1] - U) < 0: t = (U - a[1]) / (b[1] - a[1]); Q.append([round(a[0] + (b[0] - a[0]) * t, 5), U])
            Q = [q for i, q in enumerate(Q) if abs(q[0] - Q[i - 1][0]) + abs(q[1] - Q[i - 1][1]) > 1e-4]
            if len(Q) > 2: p['pts'] = Q
            else: kit.prisms.remove(p)
        xs = sorted({round(v, 4) for r in bare for v in (r[0], r[2])}); zs = sorted({round(v, 4) for r in bare for v in (r[1], r[3])}); cells = set()      # (the bare places, each once, in rectangles)
        for r in bare:
            for i in range(xs.index(round(r[0], 4)), xs.index(round(r[2], 4))):
                for j in range(zs.index(round(r[1], 4)), zs.index(round(r[3], 4))): cells.add((i, j))
        put, skip = 0., collections.Counter(); kit.INSIDE = self.INSIDE = []      # (the columns' block ends below)
        while cells:
            i, j = min(cells); i1, j1 = i + 1, j + 1
            while (i1, j) in cells: i1 += 1
            while all((k, j1) in cells for k in range(i, i1)): j1 += 1
            cells -= {(a, b) for a in range(i, i1) for b in range(j, j1)}; x0, x1, z0, z1 = xs[i], xs[i1], zs[j], zs[j1]; a = (x1 - x0) * (z1 - z0)
            if min(x1 - x0, z1 - z0) < .02: continue
            if any(min(b.hi[0], x1) - max(b.lo[0], x0) > .6 * (x1 - x0) and min(b.hi[2], z1) - max(b.lo[2], z0) > .6 * (z1 - z0) for b in ST): skip['over a beam'] += a; continue
            if not any(o[0] < x1 + .05 and o[2] > x0 - .05 and o[1] < z1 + .05 and o[3] > z0 - .05 for o in co): skip['no floor beside it'] += a; continue
            kit.cast((x0, U, z0), (x1, F, z1), f'the floor over it, its concrete run out to the face of the wall under it, {round(F - U, 2)} ft (RULES 227)'); put += a
        print(f'walls\' tops at El {U}: {n} pieces cut, {cut:.0f} sq ft in plan; the floor\'s concrete run out over {put:.1f} sq ft; left open', {k: round(v, 1) for k, v in skip.items()})
