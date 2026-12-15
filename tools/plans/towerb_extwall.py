"""Tower B: the exterior wall below the trees, the struts, spandrels, bracing and the PATH trusses, plate by plate
-> data/tower_b/ext_wall.json  (v2.0.17; data: towerb_extwall_data.py, the trusses and columns: data/tower_b/columns.json)

Every member is set out in the wall's plane (s along the wall, El) from its workpoints; its face plates PL1 lie on the outside of
the columns (the user: as Tower A's, one unit across the columns), its web PL2 only between the column faces (3" short of each,
9 1/4" taper; F: two 4" stems, 4" taper; 1-B2-58 .. 68; restored v2.2.9, the user).  At each node the members are cut as the details show (1-B2-69 .. 99):
  - a member that runs through the node cuts every member that ends there along its edge (strut through: 7 .. 10, 36 .. 38, 47, 49,
    58, 62; brace through: 13, 14, 52, 53);
  - between a strut and a brace both ending there, the strut holds and the brace stops on its edge at E, D, Floor 1 and the trusses'
    lower nodes (11, 12, 32 .. 35, 42 .. 46, 48, 50, 51, 60, 61, 78, 79, 83 .. 87, 94 .. 97), and at every column carrying cover
    plates PL3 (69 .. 72, 74, 99, 100); the brace holds and the strut stops on it at H, X and the mid levels (17 .. 23, 56 .. 59, 67,
    68, 73) and the struts stop on the truss diagonals under the bearing plates (89, 90, 93, 98, 181, 182);
  - two braces ending on opposite sides meet on the column centre line (23, 67, 80, 88, 93, 98); on the same side, on the line
    halving them (54, 55); four arms crossing: one diagonal runs through, the other stops on it (17 / 20 and 52 / 57 rising,
    18 / 19 and 56 / 58 falling — read off the details' drawn edges, ASSUMED where faint);
  - members end on the column centre line, or on the edge of the cover plate of a column carrying PL3 (PL3 runs on, weld 3
    interrupted: 60, 61, 69 .. 72, 74, 99, 100; v2.1.16: on PL3's edge, over the column's face, not at the column's side) and 7" in from the corner face of the corner columns (11, 12, 21, 22, 63, 64);
  - braces at H stop at the finish line El 240'-8"; truss diagonals at the bearing plate's underside.
"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from towerb_extwall_data import STRUTS, SLEN, BRACES, STRUT_T, BRACE_T, SPANDREL_T

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
IN = 1 / 12
COL = json.load(open(os.path.join(ROOT, 'data/tower_b/columns.json')))
LV = {'H': 241 + 4 / 12, 'X': 262 + 1 / 12, 'E': 282 + 8 / 12, 'D': 292 + 11.5 / 12}
LV['L1'] = LV['H'] + (LV['X'] - LV['H']) / 2
LV['L2'] = LV['X'] + (LV['E'] - LV['X']) / 2
FINISH = 240 + 8 / 12
SP_TOP, SP_DEPTH = 309.25, 5.0
S_COL = [-96.667] + [-90 + 10 * i for i in range(19)] + [96.667]
NUM = [1, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 45, 48, 51, 54, 57, 59]
SPOS = {n: s for n, s in zip(NUM, S_COL)}
CORNER_CUT = 96.667 + 18.75 / 24 - 7 / 12      # 7" in from the corner column's corner-side face (details 11, 12, 21, 22, 63, 64)
CROSS = {17: 'rise', 20: 'rise', 52: 'rise', 57: 'rise', 59: 'rise', 18: 'fall', 19: 'fall', 56: 'fall', 58: 'fall'}

cols = {c['id']: c for c in COL['perimeter']}
def colS(c): return SPOS[int(c) % 100]


def colinfo(cid, e):
    """the column's half width along the wall at El e (ft) for the webs; its PL3 zone if El e is inside it"""
    c = cols[str(cid)]
    narrow = c['pieces'][0]['type'].startswith('1')
    hw = (18.75 if narrow else 32) / 2
    pl3 = None
    exists = c['pieces'][0]['el0'] - 1e-6 <= e <= 318
    for p in c['pieces']:
        if 't3' in p and p['el0'] - 1e-6 <= e <= p['pl3top'] + 1e-6:
            pl3 = (p['el0'], p['pl3top'], (hw + p.get('t4', 0)) * IN, p['w3'] / 2 * IN)
    t4 = next((p.get('t4', 0) for p in c['pieces'] if 't4' in p and p['el0'] <= e <= p['pl3top']), 0)
    return {'exists': exists, 'hw': (hw + t4) * IN, 'pl3': pl3}


def pl3zones(wall):
    out = []
    for c in COL['perimeter']:
        if c['wall'] != wall: continue
        for p in c['pieces']:
            if 't3' in p:
                # v2.1.16 (the user: the members floated beside these columns): the face plates stop on the cover plate's edge (PL3 is
                # narrower than the column: w3 28 - 29" on a 32" column) and so run over the column's face; they lie in PL3's plane
                hw = p['w3'] / 2 * IN
                out.append((c['id'], c['s'], hw, p['el0'], p['pl3top']))
    return out


# ------------------------------------------------------------------------------------------- 2D helpers
def clip(poly, n, c):
    out = []
    for i in range(len(poly)):
        a, b = poly[i], poly[(i + 1) % len(poly)]
        da, db = n[0] * a[0] + n[1] * a[1] - c, n[0] * b[0] + n[1] * b[1] - c
        if da <= 0: out.append(a)
        if (da < 0 < db) or (db < 0 < da):
            t = da / (da - db); out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    return out


def area(p): return sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))) / 2


class M:
    def __init__(s, name, kind, typ, A, B, depth, t1, t2, nA, nB, src, stem=False, wall=0):
        s.name, s.kind, s.typ, s.A, s.B, s.depth, s.t1, s.t2, s.nA, s.nB, s.src, s.stem, s.wall = name, kind, typ, A, B, depth, t1, t2, nA, nB, src, stem, wall
        dx, dy = B[0] - A[0], B[1] - A[1]; s.L = math.hypot(dx, dy); s.d = (dx / s.L, dy / s.L); s.e = (-s.d[1], s.d[0])
        s.clips = {0: [], 1: []}; s.why = set()
    horiz = property(lambda s: s.kind in ('strut', 'chord', 'span'))
    def end(s, k): return s.A if k == 0 else s.B
    def away(s, k): return s.d if k == 0 else (-s.d[0], -s.d[1])
    def q(s, k, dist=3.0):
        p, a = s.end(k), s.away(k); return (p[0] + a[0] * dist, p[1] + a[1] * dist)
    def outside(s, q):   # the half plane on q's side of this member's band (the band itself excluded)
        sg = math.copysign(1, (q[0] - s.A[0]) * s.e[0] + (q[1] - s.A[1]) * s.e[1])
        n = (-sg * s.e[0], -sg * s.e[1]); return (n, n[0] * s.A[0] + n[1] * s.A[1] - s.depth / 2)
    def through(s, p, tol=2e-3):
        t = (p[0] - s.A[0]) * s.d[0] + (p[1] - s.A[1]) * s.d[1]
        return 1e-3 < t < s.L - 1e-3 and abs((p[0] - s.A[0]) * s.e[0] + (p[1] - s.A[1]) * s.e[1]) < tol
    def band(s, c0, c1, ext=6.0):
        A, d, e = s.A, s.d, s.e
        return [(A[0] - d[0] * ext + e[0] * c0, A[1] - d[1] * ext + e[1] * c0), (A[0] + d[0] * (s.L + ext) + e[0] * c0, A[1] + d[1] * (s.L + ext) + e[1] * c0),
                (A[0] + d[0] * (s.L + ext) + e[0] * c1, A[1] + d[1] * (s.L + ext) + e[1] * c1), (A[0] - d[0] * ext + e[0] * c1, A[1] - d[1] * ext + e[1] * c1)]


def build_wall(W):
    trusses = [t for t in COL['trusses'] if t['wall'] == W]
    def tr_of(cid, cls):
        ts = [t for t in trusses if int(cid) in t['walls']]
        if cls == 'T': ts = [t for t in trusses if int(cid) in t['carried']]
        ts.sort(key=lambda t: t['eB'])
        return ts[-1] if cls == 'N2' else ts[0]
    def node(cid, lv, depth):
        """(point, node key, class) of a member end: column (or 'M<s>' between columns) and level"""
        if str(cid).startswith('M'):
            s = float(str(cid)[1:]); return (s, LV[lv]), (f'M{s:g}', lv), 'M'
        s = colS(cid)
        if lv in ('N', 'N2'):
            t = tr_of(cid, lv); return (s, t['eB']), (int(cid), f"N{t['eB']:.3f}"), 'N'
        if lv == 'T':
            t = tr_of(cid, 'T'); return (s, t['eT']), (int(cid), 'T'), 'T'
        if lv == 'F1':
            t = tr_of(cid, 'T') if any(int(cid) in t['carried'] for t in trusses) else None
            eP = t['eP'] if t else next(tt['eP'] for tt in trusses if tt['eP'] > 300)
            return (s, eP - depth / 2), (int(cid), 'T' if t else 'F1'), 'T' if t else 'F1'
        if lv == 'C': return (s, SP_TOP - SP_DEPTH / 2), (int(cid), 'C'), 'C'
        for t in trusses:   # a strut level that is a truss's lower workpoint at this column is that node
            if int(cid) in t['walls'] and abs(t['eB'] - LV[lv]) < 1e-3: return (s, t['eB']), (int(cid), f"N{t['eB']:.3f}"), 'N'
        return (s, LV[lv]), (int(cid), lv), lv
    mem, info, check = [], {}, []
    for (nm, ty, ca, cb, lv, dl, dr) in STRUTS[W]:
        la, lb = (lv.split('>') + [lv])[:2] if '>' in lv else (lv, lv)
        if ty.startswith('C'):
            t1, fw, ft, pipes = SPANDREL_T[ty]; depth = SP_DEPTH
            m = M(nm, 'span', ty, None or (colS(ca), SP_TOP - depth / 2), (colS(cb), SP_TOP - depth / 2), depth, t1, ft, (int(ca), 'C'), (int(cb), 'C'),
                  f'spandrel {nm} type {ty} (1-B2-{10 + 2 * (W // 100 - 1)}, 1-B2-55 .. 57)', wall=W)
            m.flange = (fw, ft); m.dets = (dl, dr); mem.append(m); info[nm] = ('C', 'C'); continue
        dep, t1, t2 = STRUT_T[ty]; depth = dep * IN
        pa, ka, ca_ = node(ca, la, depth); pb, kb, cb_ = node(cb, lb, depth)
        m = M(nm, 'strut', ty, pa, pb, depth, t1, t2, ka, kb, f'strut {nm} type {ty} (1-B2-{10 + 2 * (W // 100 - 1)}; type 1-B2-58 .. 65)', stem=ty.startswith('F'), wall=W)
        m.dets = (dl, dr); m.cls = (ca_, cb_); mem.append(m)
        L = SLEN[nm][0] + SLEN[nm][1] * IN; check.append((nm, m.L, L))
    for (nm, ty, (ca, la), (cb, lb), dl, dr, (lf, li)) in BRACES[W]:
        depth = 1.5
        pa, ka, ca_ = node(ca, la, depth); pb, kb, cb_ = node(cb, lb, depth)
        m = M(nm, 'brace', ty, pa, pb, depth, BRACE_T[ty], 0.75, ka, kb, f'brace {nm} type {ty} (1-B2-{11 + 2 * (W // 100 - 1)}; type 1-B2-66, 67)', wall=W)
        m.dets = (dl, dr); m.cls = (ca_, cb_); mem.append(m); check.append((nm, m.L, lf + li * IN))
    for t in trusses:
        for tm in t['members']:
            P, Q = tuple(tm['P']), tuple(tm['Q'])
            def key(pt):
                s, e = pt
                for c in t['walls']:
                    if abs(colS(c) - s) < 1e-6 and abs(e - t['eB']) < 1e-6: return (c, f"N{t['eB']:.3f}"), 'N'
                for c in t['carried']:
                    if abs(colS(c) - s) < 1e-6: return (c, 'T'), 'T'
                return (f'M{s:g}', f"N{t['eB']:.3f}"), 'M'
            if tm['role'] == 'top chord':
                ka, kb, ca_, cb_ = (t['carried'][0], 'T'), (t['carried'][1], 'T'), 'T', 'T'
            else:
                (ka, ca_), (kb, cb_) = key(P), key(Q)
            kind = 'chord' if 'chord' in tm['role'] else 'tdiag'
            m = M(tm['id'], kind, tm['type'], P, Q, tm['w'] * IN, tm['t1'], tm['t2'], ka, kb,
                  f"truss member {tm['id']} ({tm['len']} workpoint to workpoint, type {tm['type']}; 1-B2-18, 68), {tm['role']}", wall=W)
            m.cls = (ca_, cb_); m.truss = t; m.dets = (None, None); mem.append(m)
    # ---------------------------------------------------------------- the nodes
    nodes = {}
    for m in mem:
        for k in (0, 1):
            nodes.setdefault(m.nA if k == 0 else m.nB, []).append((m, k))
    def pl3_at(key, e):
        c = key[0]
        if isinstance(c, str): return None
        return colinfo(c, e)['pl3']
    for key, ends in nodes.items():
        P = ends[0][0].end(ends[0][1])
        thr = [o for o in mem if o.through(P) and all(o is not m for m, _ in ends)]
        cls = ends[0][0].cls[ends[0][1]] if hasattr(ends[0][0], 'cls') else 'C'
        colnode = not isinstance(key[0], str)
        sc = colS(key[0]) if colnode else P[0]
        pl3 = pl3_at(key, P[1]) if colnode else None
        corner = colnode and int(key[0]) % 100 in (1, 59)
        brs = [(m, k) for m, k in ends if not m.horiz]
        # four arms crossing: the through pair
        tpair = []
        if len(brs) >= 4:
            det = next((m.dets[k] for m, k in brs if m.dets[k] in CROSS), None)
            want = CROSS.get(det, 'rise')
            rising = [(m, k) for m, k in brs if (m.away(k)[0] * m.away(k)[1] > 0)]
            falling = [(m, k) for m, k in brs if (m.away(k)[0] * m.away(k)[1] < 0)]
            tpair = rising if want == 'rise' else falling
            if len(tpair) != 2: tpair = []
        for m, k in ends:
            q = m.q(k); aw = m.away(k); C = m.clips[k]
            for o in thr:   # a member running through cuts it
                C.append(o.outside(q)); m.why.add(f'{o.name} runs through')
            if (m, k) in tpair:   # the through pair: mitred on the line halving them
                (o, ko) = next(x for x in tpair if x[0] is not m)
                da, db = aw, o.away(ko); nn = (db[0] - da[0], db[1] - da[1]); l = math.hypot(*nn)
                C.append(((nn[0] / l, nn[1] / l), (nn[0] * P[0] + nn[1] * P[1]) / l)); m.why.add(f'runs through the crossing with {o.name}')
                continue
            for o, ko in ends:
                if o is m: continue
                oa = o.away(ko); same = aw[0] * oa[0] > 1e-9 or (abs(aw[0]) < 1e-9 and abs(oa[0]) < 1e-9)
                if (o, ko) in tpair and not m.horiz:
                    C.append(o.outside(q)); m.why.add(f'stops on {o.name} (the crossing)'); continue
                if m.horiz and o.horiz: continue
                if not m.horiz and not o.horiz:
                    if len(brs) == 2 and same:   # a V of two arms on one side: the line halving them (54, 55)
                        nn = (oa[0] - aw[0], oa[1] - aw[1]); l = math.hypot(*nn)
                        if l > 1e-9: C.append(((nn[0] / l, nn[1] / l), (nn[0] * P[0] + nn[1] * P[1]) / l)); m.why.add(f'mitred with {o.name}')
                    continue
                strut, brace = (m, o) if m.horiz else (o, m)
                if cls == 'T': hw = strut.kind == 'chord'
                else: hw = cls in ('E', 'D', 'N', 'C', 'F1') or pl3 is not None
                if not same: continue
                if m is brace and hw: C.append(o.outside(q)); m.why.add(f'stops on {o.name}')
                if m is strut and not hw: C.append(o.outside(q)); m.why.add(f'stops on {o.name}')
            # its own side of the node: the column's centre line, its side where it carries PL3, 7" in at the corner columns, or the
            # vertical through a node between columns (the V's, details 80, 88, 53)
            side = 1 if aw[0] > 1e-9 else (-1 if aw[0] < -1e-9 else 0)
            if side:
                if pl3 is not None:
                    x = sc + side * pl3[3]; m.why.add(f'the edge of column {key[0]}\'s cover plate PL3 (it runs on, weld 3 interrupted; v2.1.16: on its edge, over the column\'s face)')
                elif corner and not m.horiz:
                    x = math.copysign(CORNER_CUT, sc); m.why.add('7" in from the corner column\'s face')
                else:
                    x = sc; m.why.add('the column centre line' if colnode else 'the vertical through the node')
                C.append(((-side, 0), -side * x))
                if cls == 'T' and m.kind not in ('chord', 'tdiag'):   # struts stop short of the bearing plate (89, 90, 93, 98)
                    base = next(p['base'] for p in cols[str(key[0])]['pieces'] if 'base' in p)
                    C.append(((-side, 0), -side * (sc + side * base['along'] / 2 * IN))); m.why.add('the end of the bearing plate')
            if cls == 'H' and not m.horiz: C.append(((0, -1), -FINISH)); m.why.add('the finish line El 240\'-8"')
            if m.kind == 'tdiag' and cls == 'T': C.append(((0, 1), m.truss['eP'])); m.why.add('the bearing plate\'s underside')
    return mem, check


def split4(poly, d):
    """split a polygon (in its member's frame: along d) until no piece has more than 4 edges off the frame's axes"""
    def slanted(p):
        n = 0
        for i in range(len(p)):
            a, b = p[i], p[(i + 1) % len(p)]
            if abs(a[0] - b[0]) > 1e-7 and abs(a[1] - b[1]) > 1e-7: n += 1
        return n
    loc = poly
    if slanted(loc) <= 4: return [loc]
    xs = [p[0] for p in loc]; xm = (min(xs) + max(xs)) / 2
    return split4(clip(loc, (1, 0), xm), d) + split4(clip(loc, (-1, 0), -xm), d)


def emit(W, mem):
    out = []
    zones = pl3zones(W)
    colz = []   # column zones for the webs: (s, hw, e0, e1)
    for c in COL['perimeter']:
        if c['wall'] != W: continue
        narrow = c['pieces'][0]['type'].startswith('1')
        e0 = c['pieces'][0]['el0'] - (c['pieces'][0]['base']['t'] * IN if 'base' in c['pieces'][0] else 0)
        t4 = max((p.get('t4', 0) for p in c['pieces']), default=0)
        colz.append((c['s'], ((18.75 if narrow else 32) / 2 + t4) * IN, e0, 318.0))
    for m in mem:
        def toloc(p): return ((p[0] - m.A[0]) * m.d[0] + (p[1] - m.A[1]) * m.d[1], (p[0] - m.A[0]) * m.e[0] + (p[1] - m.A[1]) * m.e[1])
        poly = m.band(-m.depth / 2, m.depth / 2)
        for k in (0, 1):
            for n, c in m.clips[k]: poly = clip(poly, n, c)
        if len(poly) < 3 or abs(area(poly)) < 1e-6: print('  empty', m.name); continue
        # where it crosses a column carrying PL3 below the cover plates' top, it stops at the column's side
        pieces = [poly]
        for (cid, sc, hw, z0, z1) in zones:
            nxt = []
            for pc in pieces:
                xs = [p[0] for p in pc]; es = [p[1] for p in pc]
                if max(xs) <= sc - hw + 1e-6 or min(xs) >= sc + hw - 1e-6 or max(es) <= z0 + 1e-6 or min(es) >= z1 - 1e-6: nxt.append(pc); continue
                side = -1 if sum(xs) / len(xs) < sc else 1
                lo, hi = clip(pc, (0, 1), z1), clip(pc, (0, -1), -z1)
                lo = clip(lo, (-side, 0), -side * (sc + side * hw))
                nxt += [x for x in (lo, hi) if len(x) >= 3 and abs(area(x)) > 1e-6]
                m.why.add(f'the side of column {cid} below its cover plates\' top')
            pieces = nxt
        src = f"{m.src}; ends: {', '.join(sorted(m.why)) or 'workpoints'}"
        tag = f"towerB:wall{W}:{m.name}"
        if m.kind == 'span':
            out.append({'k': 'span', 'w': W, 'name': m.name, 'type': m.typ, 's0': m.A[0], 's1': m.B[0], 'top': SP_TOP, 'bot': SP_TOP - SP_DEPTH,
                        't1': m.t1, 'flange': m.flange, 'src': src, 'tag': tag})
            continue
        for pc in pieces:
            for sg in (1, -1):
                for part in split4([toloc(p) for p in pc], m.d):
                    out.append({'k': 'face', 'w': W, 'O': list(m.A), 'a': list(m.d), 'poly': [[round(x, 6), round(y, 6)] for x, y in part],
                                'd0': sg * 13.5 if sg > 0 else -13.5 - m.t1, 'd1': 13.5 + m.t1 if sg > 0 else -13.5,
                                'src': f"{src}; face plate PL1 {m.depth * 12:g}\" x {m.t1}\" {'outside' if sg > 0 else 'inside'} the columns", 'tag': tag + ':pl1'})
        # the web / stems: along the axis inside the face plates, between the column faces
        def span_at(off):
            ts = []
            for i in range(len(poly)):
                a, b = toloc(poly[i]), toloc(poly[(i + 1) % len(poly)])
                if (a[1] - off) * (b[1] - off) <= 0 and abs(b[1] - a[1]) > 1e-12: ts.append(a[0] + (b[0] - a[0]) * (off - a[1]) / (b[1] - a[1]))
            return (min(ts), max(ts)) if len(ts) >= 2 else None
        rng = [span_at(o) for o in (-m.t2 * IN, 0.0, m.t2 * IN)]
        if any(r is None for r in rng): continue
        ts = [max(r[0] for r in rng), min(r[1] for r in rng)]
        a0, a1 = min(ts), max(ts)
        cuts = []   # along-axis intervals inside a column
        for (sc, hw, e0, e1) in colz:
            ins = []
            for t in (a0, a1):
                pass
            # parametric intersection of the axis with the rectangle
            lo, hi = a0, a1
            for (n0, n1, c) in ((1, 0, sc + hw), (-1, 0, -(sc - hw)), (0, 1, e1), (0, -1, -e0)):
                # n . (A + t d) <= c
                den = n0 * m.d[0] + n1 * m.d[1]; num = c - (n0 * m.A[0] + n1 * m.A[1])
                if abs(den) < 1e-12:
                    if num < 0: lo, hi = 1, 0
                    continue
                t = num / den
                if den > 0: hi = min(hi, t)
                else: lo = max(lo, t)
            if hi - lo > 1e-6: cuts.append((lo, hi))
        cuts.sort(); segs, cur = [], a0
        for lo, hi in cuts:
            if lo > cur: segs.append((cur, lo, True if cur != a0 else False, True))
            cur = max(cur, hi)
        if cur < a1: segs.append((cur, a1, cur != a0, False))
        # segs: (start, end, start at a column face, end at a column face)
        segs = [(s0, s1, s0 in [h for _, h in cuts], s1 in [l for l, _ in cuts]) for (s0, s1, _, _) in segs]
        F = 13.5 * IN
        for (g0, g1, f0, f1) in segs:
            # v2.1.15 (the user): full depth to the column faces (the plans' 3" short and taper read as not meeting the columns)
            # (a sloping web's end is square to it: set back so its corner nearest the column lands on the face: (t/2) tan of its slope)
            # the typical plans (1-B2-58 .. 68, as Tower A's 1-A2-46 .. 57; the user, v2.2.9): at a column face each web half / stem
            # stands 3" (horizontally) off the face at its face plate, its corner cut back (webs 9 1/4" to the lap, F stems 4"); along a
            # sloping member's axis those are / cos of its slope, the end square to it with its nearest corner 3" off.  Elsewhere 1" short.
            cs = abs(m.d[0]) if abs(m.d[0]) > 1e-9 else 1.0
            ge = 3 * IN / cs + m.t2 * IN / 2 * abs(m.d[1] / cs)
            g0b, g1b = g0 + (ge if f0 else 1 * IN), g1 - (ge if f1 else 1 * IN)
            if g1b - g0b < 0.1: continue
            def cut(lt):   # the corner cut at each column end, kept inside the piece
                lt = min(lt / cs, max(0.0, (g1b - g0b) / 2 - 0.05))
                return (lt if f0 else 0), (lt if f1 else 0)
            if m.stem:   # F: two tees, 4" x 3/4" stems on the face plates, corners cut 4" (1-B2-63); no web
                l0, l1 = cut(4 * IN)
                for sg in (1, -1):
                    pl = [[g0b, sg * F], [g1b, sg * F], [g1b - l1, sg * (F - 4 * IN)], [g0b + l0, sg * (F - 4 * IN)]]
                    out.append({'k': 'web', 'w': W, 'O': list(m.A), 'a': list(m.d), 'off': 0, 'poly': pl, 't': m.t2 * IN,
                                'src': f'{m.src}; stem PL2 4" x {m.t2}" (two tees, no web: 1-B2-63), 3" off the column faces, corners cut 4"', 'tag': tag + ':stem'})
                continue
            Wd = F + 2.5 * IN
            l0, l1 = cut(9.25 * IN)
            # the lap's bolts (typical plans, as Tower A's): 3/4" A325 in slots on the centre line, the first 1'-3 1/4" (horizontally)
            # from each column face; struts 5 equal spaces for 10'-0" columns, 3 for 6'-8"; braces (G) 8 and 6.  Between two column faces only.
            if f0 and f1 and not m.name.startswith('T'):
                n = (8 if (g1 - g0) * cs > 6.2 else 6) if m.name.startswith('G') else (5 if (g1 - g0) * cs > 6.2 else 3)
                a0 = 15.25 * IN / cs; sp = (g1 - g0 - 2 * a0) / n
                if sp > 1.5 * IN:
                    for k in range(n + 1):
                        out.append({'k': 'bolt', 'w': W, 'O': list(m.A), 'a': list(m.d), 't': round(g0 + a0 + k * sp, 6), 'g': m.t2 * IN, 'd': 0.75,
                                    'src': f'{m.src}; web lap, 3/4" A325 in slotted holes (friction), {n} equal spaces (typical plan, as Tower A\'s)', 'tag': tag + ':bolt'})
            for sg in (1, -1):   # the two halves lapped 2 1/2" past the centre, one on the other (section b-b / a-a)
                pl = [[g0b, sg * F], [g1b, sg * F], [g1b - l1, sg * (F - Wd)], [g0b + l0, sg * (F - Wd)]]
                out.append({'k': 'web', 'w': W, 'O': list(m.A), 'a': list(m.d), 'off': -sg * m.t2 * IN / 2, 'poly': pl, 't': m.t2 * IN,
                            'src': f'{m.src}; web half PL2 {m.t2}" between the columns, lapped 2 1/2" past the centre, 3" off the column faces, corners cut 9 1/4"', 'tag': tag + ':web'})
    return out


PIPES = {   # spandrel pipe sleeves (1-B2-100 .. 102): wall -> [(s, depth of centre below the top (ft), O.D. (in))]
    100: [(-15, 2.5, 18)],
    200: [(-55, 34 / 12, 18), (13.333, 34 / 12, 18), (16.667, 34 / 12, 18)],
    300: [(-93.333, 2.5, 20), (-86.667, 2.5, 20), (-83.333, 2.5, 24), (-75, 2.5, 24), (3.333, 2.5, 18), (6.667, 2.5, 18), (13.333, 2.5, 18), (16.667, 2.5, 18),
          (73.333, 2.5, 18), (76.667, 2.5, 18)],
    400: [(-56.667, 2.5, 18), (-53.333, 2.5, 18), (-46.667, 2.5, 18), (-43.333, 2.5, 18), (-36.667, 2.5, 18), (-33.333, 2.5, 18), (-25, 34 / 12, 18),
          (-6.667, 2.5, 18), (-3.333, 2.5, 18), (15, 34 / 12, 18), (25, 34 / 12, 18)],
}

if __name__ == '__main__':
    allp, report = [], []
    for W in (100, 200, 300, 400):
        mem, check = build_wall(W)
        bad = [(n, a, b) for n, a, b in check if abs(a - b) > 0.25 * IN]
        for n, a, b in bad: report.append(f'wall {W} {n}: set out {a * 12:.2f}" vs scheduled {b * 12:.2f}" ({(a - b) * 12:+.2f}")')
        plates = emit(W, mem)
        for p in plates:
            if p['k'] == 'span': p['pipes'] = [pp for pp in PIPES[W] if min(p['s0'], p['s1']) < pp[0] < max(p['s0'], p['s1'])]
        allp += plates
        report.append(f'wall {W}: {len(mem)} members, {len(plates)} plates; lengths checked: {len(check)}, off by more than 1/4": {len(bad)}')
    json.dump({'source': __doc__.strip().split('\n')[0], 'levels': LV, 'plates': allp, 'report': report},
              open(os.path.join(ROOT, 'data/tower_b/ext_wall.json'), 'w'))
    print('\n'.join(report))
