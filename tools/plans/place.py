"""The placement engine of a framing plan (v2.8.1), taken out of b2_framing.py (which came of b3_framing.py) for B1 and the levels after it: a
member is a number, two ends and the line its dimension string gives; the engine finds each end's point, carries it to the column face or
the girder web it meets, copes it clear of the girder's flanges and turns it so that 'a' is Book 5's left end (west, or south).

An end is one of
  ('c', col)            the column's face
  ('b', col[, gap])     beside the column, stopping at its centre line, or `gap` (ft) short of it (254B / C: 9")
  ('xo', col)           beside the column, to its far outer face
  ('g', no | tag, hint) the girder's web: hint 'N' / 'S' / 'E' / 'W', the girder's own line, or None (the nearest)
  ('side', no, hint)    beside a box beam (1/2" off it, or the member's `off` ft)
  ('over', col, tag)    359A: over the girder `tag` to the column's face behind it, the lower part cut off short of the girder
  ('x', v, what)        a splice or a free end as drawn
"""
import json, math, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
IN = 1 / 12
REF_E = 103.583
def E(ft, inch=0.0): return round(REF_E - (ft + inch / 12), 4)      # an east-west string (measured west of the east line) -> x
def S(ft, inch=0.0): return round(REF_E - (ft + inch / 12), 4)      # a north-south string (measured north of the south line) -> z

# ---------------------------------------------------------------- columns
_J = lambda f: json.load(open(os.path.join(ROOT, 'data', 'tower_a', f)))
RVT = _J('b6b5_rvt.json')
COLS = [dict(id=c['id'], x=c['x'], z=c['z'], sx=c['sx'], sz=c['sz']) for c in RVT['perimeter_columns'] + RVT['core_columns'] + RVT['intermediate_columns']]
CB = {c['id']: c for c in COLS}
def box(c): return (c['x'] - c['sx'] / 2, c['z'] - c['sz'] / 2, c['x'] + c['sx'] / 2, c['z'] + c['sz'] / 2)
COLJ = _J('columns.json')
CORE_P = {c['id']: c for c in COLJ['core']}; INT_P = {c['id']: c for c in COLJ['interior']}; WF = COLJ['wf']
def piece(c, el): return next(p for p in c['pieces'] if p['el0'] - 1e-6 <= el <= p['el1'] + 1e-6)
def is_box(cid, el): return cid in CORE_P and 'B' in piece(CORE_P[cid], el)
def rolled(cid, el):
    """a rolled column's shape and the axis its depth lies along, or None"""
    if cid in CORE_P and 'B' not in piece(CORE_P[cid], el):              # (on a box its web runs along the box's long side, 3-AB2-13, v2.12.1; 704, rolled all the way up, has its depth along x)
        p = piece(CORE_P[cid], el); return {**WF[p['shape']], 'cov': (p.get('cover') or {}).get('t', 0)}, 1 if any('B' in q for q in CORE_P[cid]['pieces']) else 0
    if cid in INT_P: return WF[piece(INT_P[cid], el)['shape']], 1 if INT_P[cid]['flangesAlong'] == 'x' else 0
    return None
def col_face(cid, ax, sgn, lat, half, el):
    """the face coordinate (along ax) a beam end of half-flange `half` at lateral `lat` meets coming along +-ax (sgn: +1 travelling +ax);
    a core box's PL2 / PL1 (1 1/2" in from the ends), a rolled column's flange or web, else the column's box"""
    c = CB[cid]; ctr = (c['x'], c['z'])
    if is_box(cid, el):
        p = piece(CORE_P[cid], el); B, D, T2 = p['B'] * IN, p['D'] * IN, p['T2'] * IN
        if ax == 0: return ctr[0] - sgn * B / 2
        inside = abs(lat - ctr[0]) + half <= B / 2 - T2 + 1e-6
        return ctr[1] - sgn * (D / 2 - (1.5 * IN if inside else 0))
    r = rolled(cid, el)
    if r:
        w, dax = r; d, bf, tf, tw = w['d'] * IN, w['bf'] * IN, w['tf'] * IN, w['tw'] * IN
        if ax == dax: return ctr[ax] - sgn * (d / 2 + w.get('cov', 0) * IN)
        if abs(lat - ctr[1 - ax]) + half <= d / 2 - tf + 1e-6: return ctr[ax] - sgn * tw / 2
        return ctr[ax] - sgn * bf / 2
    r = box(c); return r[ax] if sgn > 0 else r[2 + ax]
def col_span(cid, ax, sgn, lat, half, el):
    """the lateral extent a seat or angle welded to the face may take"""
    WIDE = (-1e9, 1e9); c = CB[cid]; ctr = (c['x'], c['z'])
    if is_box(cid, el):
        p = piece(CORE_P[cid], el); B, T2 = p['B'] * IN, p['T2'] * IN
        if ax == 0 or abs(lat - ctr[0]) + half > B / 2 - T2 + 1e-6: return WIDE
        return ctr[0] - (B / 2 - T2), ctr[0] + (B / 2 - T2)
    r = rolled(cid, el)
    if r:
        w, dax = r; d, tf, k = w['d'] * IN, w['tf'] * IN, w['k'] * IN; o = ctr[1 - ax]
        if ax != dax and abs(lat - o) + half <= d / 2 - tf + 1e-6: return o - (d / 2 - k), o + (d / 2 - k)
    return WIDE

def kind(shape): return 'box' if shape.startswith('BX') else 'chan' if 'CH' in shape else 'wf'

def place(M, SH, B5):
    """M: dicts of no, a, b, at (a line, or two: the member skewed), top, src and shape / tag / back / off; returns (members, notes).  Each comes
    back with ax, p = dict(a, b) of (x, z), ends = dict(a, b), 'a' at Book 5's left"""
    def sh(s): d, bf, tf, tw = SH[s]; return dict(d=d * IN, bf=bf * IN, tf=tf * IN, tw=tw * IN)
    members = []
    for i, d in enumerate(M):
        r = B5.get(d['no']) if d['no'] else None
        shp = d.get('shape') or (r and r['shape'])
        if not shp: raise SystemExit(f'no shape for {d["no"]}')
        if r and r['shape'] and r['shape'] != shp: raise SystemExit(f'{d["no"]}: {shp} against Book 5\'s {r["shape"]}')
        d['shape'] = shp; d['i'] = i; members.append(d)
    # ------------------------------------------------ the axis: from two column ends, the line of one, or across the girder it frames into
    COLK = ('c', 'b', 'xo', 'over')
    def rough(e): return (CB[e[1]]['x'], CB[e[1]]['z']) if e[0] in COLK else None
    def girders(e, d):
        key = e[1]
        c = [g for g in members if g is not d and ((g.get('tag') or '').startswith(key) if isinstance(key, str) else g['no'] == key)]
        return [g for g in c if g.get('ax') is not None]
    for d in members:
        d['mode'] = {}
        for end in ('a', 'b'):
            if d[end][0] == 'side': d['mode'][end] = 'side'; d[end] = ('g',) + tuple(d[end][1:])
        if d.get('axis') is not None: d['ax'] = d['axis']
        pa, pb = rough(d['a']), rough(d['b'])
        if pa and pb and 'ax' not in d: d['ax'] = 0 if abs(pb[0] - pa[0]) > abs(pb[1] - pa[1]) else 1
        if 'ax' not in d and (pa or pb):
            at = d['at'] if not isinstance(d['at'], tuple) else d['at'][0]; pa = pa or pb
            d['ax'] = 0 if abs(pa[1] - at) < abs(pa[0] - at) else 1
        d.setdefault('ax', None)
    for _ in range(4):
        for d in members:
            if d['ax'] is None:
                for e in (d['a'], d['b']):
                    if e[0] == 'g' and girders(e, d): d['ax'] = 1 - girders(e, d)[0]['ax']; break
    bad = [d for d in members if d['ax'] is None]
    if bad: raise SystemExit('axis unresolved: ' + '; '.join(f'{d["no"]} {d["src"]}' for d in bad))
    # ------------------------------------------------ the points
    def lat_at(d, end): return (d['at'][0] if end == 'a' else d['at'][1]) if isinstance(d['at'], tuple) else d['at']
    def gline(g, at=None):
        """a placed member's line coordinate (on a skewed member, where it passes `at`) and its extent along its axis"""
        A, B_ = g['p']['a'], g['p']['b']; ax = g['ax']; lc = A[1 - ax]
        if at is not None and abs(B_[ax] - A[ax]) > 1e-6:
            f = min(1.0, max(0.0, (at - A[ax]) / (B_[ax] - A[ax]))); lc = A[1 - ax] + f * (B_[1 - ax] - A[1 - ax])
        return lc, sorted([A[ax], B_[ax]])
    def end_point(d, end):
        e = d[end]; ax = d['ax']; lat = lat_at(d, end)
        if e[0] in COLK: return (CB[e[1]]['x'], CB[e[1]]['z'])[ax]
        if e[0] == 'x': return e[1]
        hint = e[2] if len(e) > 2 else None
        if isinstance(e[1], int) and isinstance(hint, (int, float)):
            d.setdefault('_hint', {})[end] = hint; return hint
        ok = []
        for g in girders(e, d):
            if g['ax'] == ax or 'p' not in g: continue
            gl, (lo, hi) = gline(g, lat)
            if lo - 1.0 <= lat <= hi + 1.0: ok.append((g, gl))
        if not ok: return None
        if hint in ('W', 'N'): ok.sort(key=lambda t: t[1])
        elif hint in ('E', 'S'): ok.sort(key=lambda t: -t[1])
        elif isinstance(hint, (int, float)): ok.sort(key=lambda t: abs(t[1] - hint))
        elif len(ok) > 1:
            other = 'b' if end == 'a' else 'a'; oe = d[other]; ref = None      # no hint: the girder nearest the member's other end
            if oe[0] in COLK: ref = (CB[oe[1]]['x'], CB[oe[1]]['z'])[ax]
            elif oe[0] == 'x': ref = oe[1]
            elif d.get('_tgt', {}).get(other) is not None: ref = gline(d['_tgt'][other])[0]
            if ref is None: return None
            ok = [t for t in ok if abs(t[1] - ref) > 0.3] or ok
            ok.sort(key=lambda t: abs(t[1] - ref))
        d.setdefault('_tgt', {})[end] = ok[0][0]
        return ok[0][1]
    for _ in range(12):
        left = 0
        for d in members:
            if 'p' in d: continue
            va, vb = end_point(d, 'a'), end_point(d, 'b')
            if va is None or vb is None: left += 1; continue
            ax = d['ax']; pa, pb = [0, 0], [0, 0]; pa[ax], pb[ax] = va, vb; pa[1 - ax], pb[1 - ax] = lat_at(d, 'a'), lat_at(d, 'b')
            d['p'] = dict(a=pa, b=pb)
        if not left: break
    bad = [d for d in members if 'p' not in d]
    if bad: raise SystemExit('unplaced: ' + '; '.join(f'{d["no"]} {d["src"]}' for d in bad[:12]))
    # ------------------------------------------------ each end carried to the face / web it meets
    notes = []
    def target(d, end):
        t = d.get('_tgt', {}).get(end)
        if t is not None: return t
        e = d[end]; hint = d['_hint'][end]; lat = d['p'][end][1 - d['ax']]
        c = [g for g in members if g is not d and g['no'] == e[1] and g['ax'] != d['ax']]
        c = [g for g in c if abs(gline(g, lat)[0] - hint) < 0.5 and gline(g)[1][0] - 1 <= lat <= gline(g)[1][1] + 1]
        if not c: raise SystemExit(f'{d["no"]} end {end}: no {e[1]} on {hint:.3f} at {lat:.3f}')
        return c[0]
    def web(g, lat):
        """a girder's web centre where it passes `lat`, and the side its flanges stand out on (0 both, +-1 a channel's)"""
        gl = gline(g, lat)[0]
        if kind(g['shape']) == 'chan':
            G_ = sh(g['shape']); bk = g.get('back', 1); return gl + bk * (G_['bf'] / 2 - G_['tw'] / 2), -bk
        return gl, 0
    for d in members: d['p0'] = dict(a=list(d['p']['a']), b=list(d['p']['b']))
    def relat(d, p):
        """a skewed member's lateral coordinate where it now ends, on the line between its two strings"""
        ax = d['ax']; A, B_ = d['p0']['a'], d['p0']['b']
        if abs(B_[ax] - A[ax]) < 1e-6: return
        f = (p[ax] - A[ax]) / (B_[ax] - A[ax]); p[1 - ax] = round(A[1 - ax] + f * (B_[1 - ax] - A[1 - ax]), 4)
    for d in members:
        ax = d['ax']; S_ = sh(d['shape']); el = d['top'] - S_['d'] / 2
        skew = abs(d['p']['b'][1 - ax] - d['p']['a'][1 - ax]) / max(1e-6, abs(d['p']['b'][ax] - d['p']['a'][ax]))
        for end in ('a', 'b'):
            e = d[end]; p = d['p'][end]; q = d['p']['b' if end == 'a' else 'a']; sgn = 1 if p[ax] > q[ax] else -1; lat = p[1 - ax]
            E_ = d.setdefault('ends', {})
            if e[0] in ('c', 'over'):
                f = col_face(e[1], ax, sgn, lat, S_['bf'] / 2, el)
                if skew > 1e-6:                              # where the skewed line actually reaches the face
                    pp = list(p); pp[ax] = f; relat(d, pp); f = col_face(e[1], ax, sgn, pp[1 - ax], S_['bf'] / 2 + S_['bf'] * skew, el)
                f -= sgn * (S_['bf'] / 2 * skew + (IN / 32 if skew > 1e-6 else 0))
                p[ax] = round(f, 4); relat(d, p); E_[end] = dict(to='col', id=e[1])
                r = rolled(e[1], el)
                if r and ax != r[1]:                         # onto a rolled column's web between its flanges: clear of its fillets
                    w_, c_ = r[0], (CB[e[1]]['x'], CB[e[1]]['z']); inner = (w_['d'] / 2 - w_['tf'] - (w_['k'] - w_['tf'])) * IN
                    if S_['bf'] / 2 > inner - abs(lat - c_[1 - ax]) and abs(f - c_[ax]) < w_['tw'] * IN:
                        r_ = (w_['k'] - w_['tf']) * IN + IN / 16
                        E_[end].update(tf=round(r_, 4), bf=round(r_, 4), fillet=f'the flanges held back {r_ * 12:.2f}" clear of {e[1]}\'s fillets')
                if e[0] == 'over':                           # 359A: the lower part cut off before the girder, a plate on the cut's edge on its flange
                    g = next(g for g in members if (g.get('tag') or '').startswith(e[2]) and g['ax'] != ax and gline(g)[1][0] - 1 <= lat <= gline(g)[1][1] + 1)
                    G_ = sh(g['shape']); reach = abs(gline(g, lat)[0] - f) + G_['bf'] / 2 + 0.5 * IN
                    E_[end].update(over=g['no'], oi=g['i'], bf=round(reach, 4), cope_bot=round(g['top'] - (d['top'] - S_['d']) + 11 / 16 * IN, 4),
                                   what='359A: cut to stand on the girder\'s top flange (PL 8 1/2 x 11/16 along the cut)')
            elif e[0] == 'b':
                gap = e[2] if len(e) > 2 else 0
                p[ax] = round(p[ax] - sgn * gap, 4); E_[end] = dict(to='beside', id=e[1])
                if gap: E_[end]['held'] = f'{gap * 12:.0f}" short of the column\'s centre line'
                if len(e) > 3: E_[end].update(web=e[3], held=f'its flanges {gap * 12:.0f}", its web {(gap + e[3]) * 12:.0f}" short of the column\'s centre line')
            elif e[0] == 'xo':
                r = box(CB[e[1]]); p[ax] = round(r[ax] if sgn < 0 else r[2 + ax], 4); E_[end] = dict(to='beside', id=e[1], at='outer face')
            elif e[0] == 'g':
                g = target(d, end); G_ = sh(g['shape']); wc, side = web(g, lat)
                if d['mode'].get(end) == 'side':
                    p[ax] = round(wc - sgn * (G_['bf'] / 2 + d.get('off', 0.5 * IN)), 4); E_[end] = dict(to='box', id=g['no'], bi=g['i']); continue
                face = wc - sgn * G_['tw'] / 2
                flanged = side == 0 or side == -sgn          # flanges on the approach side? (a channel's back is flat)
                gt, gb = g['top'], g['top'] - G_['d']; top, bot = d['top'], d['top'] - S_['d']
                hits = flanged and (top > gt - G_['tf'] + 1e-4 or bot < gb + G_['tf'] - 1e-4)
                if kind(g['shape']) == 'box': face = wc - sgn * G_['bf'] / 2; flanged = hits = False
                if kind(d['shape']) == 'box' and hits: face = wc - sgn * (G_['bf'] - G_['tw'] / 2 if side else G_['bf'] / 2)      # a box: to the flange's tip
                gsk = abs(g['p0']['b'][1 - g['ax']] - g['p0']['a'][1 - g['ax']]) / max(1e-6, abs(g['p0']['b'][g['ax']] - g['p0']['a'][g['ax']]))
                p[ax] = round(face - sgn * (max(S_['bf'] / 2, 4.6 * IN if gsk > 1e-4 else 0) * (skew + gsk)), 4); relat(d, p)
                E_[end] = dict(to='beam', id=g['no'], gi=g['i'], flanged=flanged, gskew=gsk, approach_flanges=G_['bf'] - G_['tw'] / 2 if side else G_['bf'] / 2)
            elif e[0] == 'x': E_[end] = dict(to='splice' if 'splice' in e[2] else 'free', what=e[2])
    # ------------------------------------------------ copes where a beam meets a girder's flanges
    for d in members:
        S_ = sh(d['shape']); top, bot = d['top'], d['top'] - S_['d']
        for end in ('a', 'b'):
            e = d['ends'][end]
            if e['to'] != 'beam': continue
            g = members[e['gi']]; G_ = sh(g['shape']); gt, gb = g['top'], g['top'] - G_['d']
            fl = e.pop('flanged'); out = e.pop('approach_flanges'); gsk = e.pop('gskew')
            back = max(0.0, out - G_['tw'] / 2) + (IN / 16 if fl else 0) + S_['bf'] * gsk
            own = abs(d['p0']['b'][1 - d['ax']] - d['p0']['a'][1 - d['ax']]) / abs(d['p0']['b'][d['ax']] - d['p0']['a'][d['ax']])
            if own > 1e-4: c_ = 1 / math.hypot(1, own); back = (back + S_['bf'] / 2 * (own * c_ - own)) / c_      # a skewed member's flange corner, measured along it
            e['girder_top'] = gt; e['girder_bot'] = gb
            if kind(d['shape']) == 'box' or not fl:
                e['tf'] = e['bf'] = e['cope_top'] = e['cope_bot'] = 0.0; continue
            e['tf'] = round(back, 4) if top > gt - G_['tf'] - IN / 8 else 0.0
            e['bf'] = round(back, 4) if bot < gb + G_['tf'] + IN / 8 else 0.0
            e['cope_top'] = round(max(0.0, top - (gt - G_['tf'])) + 0.5 * IN, 4) if e['tf'] else 0.0
            e['cope_bot'] = round(max(0.0, (gb + G_['tf']) - bot) + 0.5 * IN, 4) if e['bf'] else 0.0
            if e['cope_top'] + e['cope_bot'] > S_['d'] - 2 * S_['tf']:
                notes.append(f'{d["no"]} end {end}: copes leave no web ({e["cope_top"] * 12:.2f}" + {e["cope_bot"] * 12:.2f}") on {g["no"]}')
    # ------------------------------------------------ flanges cut back where an end runs along a core box closer than its half flange ("cut top & bott.
    # flange where req'd to clear col.", 6-AB1-27.3; the 700 line past 702, 703, 706 and 707)
    for d in members:
        if kind(d['shape']) != 'wf': continue
        ax = d['ax']; S_ = sh(d['shape']); lat = d['p']['a'][1 - ax]; u0, u1 = sorted((d['p']['a'][ax], d['p']['b'][ax]))
        if abs(lat - d['p']['b'][1 - ax]) > 1e-4: continue
        for cid in CORE_P:
            r = box(CB[cid]); c0, c1 = r[ax], r[2 + ax]; f0, f1 = r[1 - ax], r[3 - ax]
            if min(u1, c1) - max(u0, c0) < (1.6 * IN if ax == 1 else 1e-3) or f0 - S_['bf'] / 2 + IN / 16 >= lat or f1 + S_['bf'] / 2 - IN / 16 <= lat: continue
            if f0 < lat < f1: notes.append(f'{d["no"]}: its line runs through column {cid}'); continue
            sd = 1 if lat < f0 else -1; dist = (f0 - lat) if sd > 0 else (lat - f1); lo = c0 - u0 < u1 - c1
            end = next(e for e in ('a', 'b') if abs(d['p'][e][ax] - (u0 if lo else u1)) < 1e-6)
            d['ends'][end]['cut'] = dict(len=round((c1 - u0 if lo else u1 - c0) + 0.5 * IN, 4), side=sd, ax=1 - ax, keep=round(dist - 0.25 * IN, 4), at=cid)
    # ------------------------------------------------ Book 5's left / right: 'a' the west end of an east-west member, the south end of a north-south one
    for d in members:
        ax = d['ax']; A, B_ = d['p']['a'], d['p']['b']
        if (ax == 0 and A[0] > B_[0]) or (ax == 1 and A[1] < B_[1]):
            d['p']['a'], d['p']['b'] = B_, A; d['a'], d['b'] = d['b'], d['a']; d['ends']['a'], d['ends']['b'] = d['ends']['b'], d['ends']['a']
    return members, notes
