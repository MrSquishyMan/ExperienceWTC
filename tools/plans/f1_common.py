"""What Floor 1's two framing generators share (v2.9.1): the shapes, and the step from placed members to data/tower_a/<level>_framing.json.
f1_framing.py: SA-8 rev 4 (Floor 1, El 310); f1i_framing.py: SA-9 rev 6 (the intermediate level, El 324 / 328.5).  Rows: f1_book5.py."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import place as P
from place import ROOT, IN, E, S, CB, CORE_P, kind
from f1_book5 import R as B5
REF = 310.0

# ---------------------------------------------------------------- shapes (inches: d, bf, tf, tw), the 1966 Manual (= src/gen/steel.ts SHAPES where it has them)
SH = {
    '8B13': (8.0, 4.0, 0.254, 0.23), '8WF58': (8.75, 8.222, 0.808, 0.51), '10B15': (10.0, 4.0, 0.27, 0.23), '10WF21': (9.9, 5.75, 0.34, 0.24),
    '12B16.5': (12.0, 4.0, 0.269, 0.23), '12B19': (12.16, 4.0, 0.35, 0.235), '12WF31': (12.09, 6.525, 0.465, 0.265), '12WF58': (12.19, 10.014, 0.641, 0.359),
    '14B22': (13.72, 5.0, 0.335, 0.23), '14B26': (13.89, 5.025, 0.418, 0.255), '14WF30': (13.84, 6.73, 0.385, 0.27),
    '16B26': (15.65, 5.5, 0.345, 0.25), '16B31': (15.84, 5.525, 0.44, 0.275), '16WF36': (15.85, 6.99, 0.428, 0.299), '16WF40': (16.0, 7.0, 0.503, 0.307), '16WF45': (16.12, 7.04, 0.563, 0.346),
    '16WF50': (16.25, 7.073, 0.628, 0.38), '16WF64': (16.0, 8.5, 0.715, 0.443), '16WF78': (16.32, 8.586, 0.875, 0.529), '18WF45': (17.86, 7.477, 0.499, 0.335), '18WF50': (18.0, 7.5, 0.57, 0.358),
    '21WF55': (20.8, 8.215, 0.522, 0.375), '21WF62': (20.99, 8.24, 0.615, 0.4), '21WF68': (21.13, 8.27, 0.685, 0.43), '24WF68': (23.71, 8.961, 0.582, 0.416), '24WF76': (23.91, 8.985, 0.682, 0.44),
    '24WF84': (24.09, 9.015, 0.772, 0.47), '27WF84': (26.69, 9.963, 0.636, 0.463), '33WF130': (33.1, 11.51, 0.855, 0.58), '33WF220': (33.25, 15.81, 1.275, 0.775),
    '24I79.9': (24.0, 7.0, 0.871, 0.5), '24I90.0': (24.0, 7.124, 0.871, 0.624),
    '5CH6.7': (5.0, 1.75, 0.32, 0.19), '6CH12': (6.0, 2.497, 0.375, 0.31), '6CH15.1': (6.0, 2.941, 0.475, 0.316), '7CH17.6': (7.0, 3.0, 0.475, 0.375), '9CH13.4': (9.0, 2.43, 0.413, 0.23),
    '12CH20.7': (12.0, 2.942, 0.501, 0.28), '12CH25.0': (12.0, 3.047, 0.501, 0.387), '15CH33.9': (15.0, 3.4, 0.65, 0.4), '15CH40.0': (15.0, 3.52, 0.65, 0.52),
    # the boxes (5-AB2-2 type 200's section: d, bf = the outside width, tf = PL1, tw = PL2) and the 6 x 4 x 1/4 tubing (type 600)
    'BX16x5.5h': (16.0, 5.5, 0.375, 0.875), 'BX16x5.5': (16.0, 5.5, 0.25, 0.75), 'BX16x5.5t': (16.0, 5.5, 0.375, 0.75), 'BX16x4': (16.0, 4.0, 0.75, 0.75), 'BX6x4': (6.0, 4.0, 0.25, 0.25),
}
for q in B5.values():
    if q['shape'] == '6BX15.4': q.update(shape=None, size='6BX15.4', pl1=(3.5, .25), pl2=(6, .25))
def sh(s): return dict(zip(('d', 'bf', 'tf', 'tw'), (v * IN for v in SH[s])))
def box_shape(no):
    r = B5[no]
    if r['type'] == 600: return 'BX6x4'
    return {(2.5, .75): 'BX16x4', (3.75, .375): 'BX16x5.5h', (4, .25): 'BX16x5.5', (4, .375): 'BX16x5.5t'}[tuple(r['pl1'])]

class Plan:
    """the members of one sheet"""
    def __init__(s, typ): s.M = []; s.typ = typ
    def m(s, no, a, b, at, src, top=None, **k):
        if no and B5[no]['shape'] is None and 'shape' not in k: k['shape'] = box_shape(no)
        s.M.append(dict(no=no, a=a, b=b, at=at, src=src, top=s.typ if top is None else top, **k))
def C(cid): return ('c', cid)
def G(no, n=None): return ('g', no, n)
def X(v, what='a splice'): return ('x', v, what)
def SD(no, n=None): return ('side', no, n)

BEAM = ('172', '450', '464', '472', '170', '175', '451', '481', '515', '335', '235', '307', '310', '287', '474', '405', '406')
COL = ('101', '102', '105', '111', '283', '765', '766', '767', '769', '770', '363', '247', '254', '206', '372')
def want(det): return 'beam' if det.endswith('K') and '.' in det or det[:3] in BEAM else 'col' if det[:3] in COL else 'splice' if det in ('401B', '414A') else None

KIN = {'8B13': 9 / 16, '10B15': 9 / 16, '10WF21': .69, '12B16.5': 5 / 8, '12B19': 11 / 16, '12WF31': .88, '14B22': 13 / 16, '14B26': 13 / 16, '14WF30': .88, '16B26': 13 / 16, '16B31': 13 / 16,
       '16WF36': .94, '16WF40': 1., '16WF45': 1.06, '18WF50': 1.06, '24I79.9': 1.625, '24I90.0': 1.625}

def connect(out, hang, mk=None):
    """v2.9.2: every end's plates, angles and bolts (connections.py with conn_f1's, conn_b1's and conn_b2's own details)"""
    import connections, conn_f1
    from place import piece, is_box, col_face, col_span
    axis_ = lambda q: 0 if abs(q['b'][0] - q['a'][0]) > abs(q['b'][1] - q['a'][1]) else 1
    el = max(o['top'] for o in out) - .5
    pc = lambda cid: piece(CORE_P[cid], el) if cid in CORE_P and is_box(cid, el) else {}
    r = connections.build(out, [], sh, axis_, CB, col_face, extra=dict(k=KIN, x73=1e9, span=col_span, lap=True, hang=hang, hook=(mk or conn_f1.make)(dict(piece=pc))))
    fl = connections.fills(out, r['parts'], r['bolts'], sh, axis_)
    r['notes'].append(f'{len(fl)} fills under a shallower beam on a shared seat or splice plate')
    return r['parts'] + fl, r['bolts'], r['notes']

def studs(out, parts, notes):
    """Book 5's studs (5-AB1's count; 5-AB3-2: one row on the centre line of a flange 9" wide or less, two at a quarter of a wider one; 5-AB3-3 placement A: evenly between the
    connections, the end ones 3" past a connection's end); none where a plate, a column or a crossing beam stands.  Written a beam a row: src, El of the flange, the points"""
    rows, n, skip = [], 0, 0
    for i, m in enumerate(out):
        k = (m.get('sched') or {}).get('studs') or 0
        if not k: continue
        ax = 0 if abs(m['b'][0] - m['a'][0]) > abs(m['b'][1] - m['a'][1]) else 1; lat = m['a'][1 - ax]; T = m['top']; S_ = sh(m['shape']); W = S_['bf']; sg = 1 if m['b'][ax] > m['a'][ax] else -1; en = []
        for e, s in (('a', sg), ('b', -sg)):
            u = max([(m['ends'][e].get('tf') or 0) + 3 * IN, 6 * IN] + [max((p['lo'][2 * ax] - m[e][ax]) * s, (p['hi'][2 * ax] - m[e][ax]) * s) + 3 * IN for p in parts if p['g'] == f'm{i}{e}' and p['hi'][1] > T + 1e-4 and not p['tag'].endswith((':cover', ':wallpl'))]); en.append(m[e][ax] + s * u)
        t0, t1 = sorted(en); two = W > 9 * IN + 1e-6; kk = (k + 1) // 2 if two else k; note = ''
        if m['sched']['type'] == 404:                       # 5-AB2-13: from 7'-9" off the centre of 702 / 707, over 10'-9"
            c = min((CB[q]['x'] for q in ('702', '707')), key=lambda x: min(abs(m['a'][0] - x), abs(m['b'][0] - x))); d = 1 if (m['a'][0] + m['b'][0]) / 2 > c else -1; t0, t1 = sorted((c + d * 7.75, c + d * 18.5)); note = '; type 404 (5-AB2-13): the first 7\'-9" from the column\'s centre, over 10\'-9"'
        cov = next((p for p in parts if p['tag'].endswith(':cover') and p['lo'][1] < T + 1e-3 < p['hi'][1] and abs(p['lo'][2 * (1 - ax)] + p['hi'][2 * (1 - ax)] - 2 * lat) < .02 and p['hi'][2 * ax] > min(m['a'][ax], m['b'][ax]) and p['lo'][2 * ax] < max(m['a'][ax], m['b'][ax])), None)      # (v2.12.2: on a cover plate the studs stand on it)
        near = [p for p in parts if p is not cov and p['hi'][1] > T + 1e-4 and p['lo'][1] < T + 3 * IN and p['hi'][2 * (1 - ax)] > lat - W and p['lo'][2 * (1 - ax)] < lat + W]
        cross = [o for o in out if o is not m and T - 1e-4 < o['top'] and o['top'] - sh(o['shape'])['d'] < T + 3 * IN]
        pts = []
        for j in range(kk):
            t = t0 + (t1 - t0) * (j / (kk - 1) if kk > 1 else .5)
            for o_ in ((-W / 4, W / 4) if two and not (j == kk - 1 and k % 2) else (-W / 4,) if two else (0.,)):
                p = [0, 0]; p[ax], p[1 - ax] = t, lat + o_; r = .7 * IN; bad = any(q['lo'][0] < p[0] + r and q['hi'][0] > p[0] - r and q['lo'][2] < p[1] + r and q['hi'][2] > p[1] - r for q in near)
                bad = bad or any(abs(c['x'] - p[0]) < c['sx'] / 2 + r and abs(c['z'] - p[1]) < c['sz'] / 2 + r for c in CB.values())
                for o in cross:
                    if bad: break
                    b_ = sh(o['shape'])['bf'] / 2 + r; x0, x1 = sorted((o['a'][0], o['b'][0])); z0, z1 = sorted((o['a'][1], o['b'][1]))
                    if o['top'] < T + 1e-3: continue                # (level with this one: its flange stops at this one's)
                    if x1 - x0 > z1 - z0: bad = x0 - r < p[0] < x1 + r and abs(p[1] - z0) < b_
                    else: bad = z0 - r < p[1] < z1 + r and abs(p[0] - x0) < b_
                if bad: skip += 1
                else: pts.append([round(p[0], 4), round(p[1], 4)])
        n += len(pts); q = B5[m['no']].get('stud') or (.75, 3)
        if cov:
            on = [p for p in pts if cov['lo'][2 * ax] + .06 < p[ax] < cov['hi'][2 * ax] - .06]; pts = [p for p in pts if not cov['lo'][2 * ax] - .06 < p[ax] < cov['hi'][2 * ax] + .06]
            rows.append(dict(top=round(cov['hi'][1], 5), d=q[0], h=q[1], pts=on, src=f'{m["no"]} ({m["shape"]}): Book 5 5-AB1 studs {k} - 3/4" x {q[1]}", these on its cover plate (type {m["sched"]["type"]}); evenly between the connections'))
        rows.append(dict(top=T, d=q[0], h=q[1], pts=pts, src=f'{m["no"]} ({m["shape"]}): Book 5 5-AB1 studs {k} - {"5/8" if q[0] < .7 else "3/4"}" x {q[1]}" on the top flange; 5-AB3-2: {"two rows at a quarter of the flange" if two else "one row"}; 5-AB3-3 placement A (evenly between the connections){note}'))
    if n: notes.append(f'Book 5 studs: {n} built on {len(rows)} beams, {skip} left out where a connection, column or beam stands')
    return rows

def finish(plan, level, name, sheet, source, parts=None, notes=None, hook=None, hang=(), after=None, mk=None):
    """place the members, give the boxes their plates, write the level"""
    members, n0 = P.place(plan.M, SH, B5); notes = n0 + (notes or []); parts = parts if parts is not None else []
    def part(lo, hi, g, src): parts.append(dict(lo=[round(min(a, b), 5) for a, b in zip(lo, hi)], hi=[round(max(a, b), 5) for a, b in zip(lo, hi)], g=g, src=src, tag=g.split('@')[0]))
    out = []
    for d in members:
        r = B5.get(d['no']) if d['no'] else None; no = d['no']; ax = d['ax']; bt = r['type'] if r else None
        sched = (dict(type=bt, fy=r['fy'], shape=r['shape'] or r['size'], left=r['left'], right=r['right'], remark=r['remark'], page='5-AB1 ' + r['page'], studs=r['studs']) if r
                 else dict(type=100, fy=36, shape=d['shape'], left=d['plan'][0], right=d['plan'][1], remark=f'on {sheet.split()[0]} itself', page=sheet, studs=None) if d.get('plan') else None)
        if r:
            for e, k in (('a', 'left'), ('b', 'right')):
                w = want(r[k]); to = d['ends'][e]['to']
                if w and to != w and not (w == 'beam' and to in ('box', 'splice')) and not (w == 'col' and to == 'beside') and r[k][:3] != '287': notes.append(f'CHECK {no} ({d["src"]}) end {e}: Book 5 has {r[k]}, placed on {to} {d["ends"][e].get("id", "")}')
        S_ = sh(d['shape']); T = d['top']; lat = d['p']['a'][1 - ax]; k = kind(d['shape'])
        shown = '6 x 4 x 1/4 tube' if bt == 600 else d['shape'].replace('BX', 'box ').rstrip('ht') if k == 'box' else d['shape'].replace('CH', '[')
        o = dict(no=no, shape=d['shape'], a=[round(v, 4) for v in d['p']['a']], b=[round(v, 4) for v in d['p']['b']], top=round(T, 4),
                 src=f'{sheet} {"beam " + str(no) if no else "(no number)"} ({shown}): {d["src"]}', sched=sched, ends=d['ends'], pl=None)
        if k == 'box':
            p1, p2 = r['pl1'], r['pl2']; o['kind'] = 'box'; tube = bt == 600
            o['box'] = dict(recess_top=0 if tube or bt == 220 else 0.5 * IN, recess_bot=0 if tube or bt == 220 else 1.25 * IN, pl1=[v * IN for v in p1], pl2=[v * IN for v in p2],
                            src='5-AB2 type 600: 6 x 4 x 1/4 structural tubing, A501 (its rounded corners built square)' if tube else
                                f'5-AB2-2 type 220: PL2 {p2[0]} x {p2[1]} sides, PL1 {p1[0]} x {p1[1]} between them, flush with their edges (v2.10.1)' if bt == 220 else
                                f'5-AB2-2 type {bt}: PL2 {p2[0]} x {p2[1]} sides, PL1 {p1[0]} x {p1[1]} between them, 1/2" down from the top, 1 1/4" up from the bottom')
            if bt == 252: o['box'].update(recess_top=0, recess_bot=0, inset=1 * IN, src=f'5-AB2-4 type 252: PL1 {p1[0]} x {p1[1]} top and bottom, PL2 {p2[0]} x {p2[1]} between them, 1" in from their edges')
            if bt in (201, 202, 203, 204, 206, 207):
                z_, t_ = (S(134, 5.5), '"134\'-5 1/2""') if bt in (204, 206) else (S(72, 8.5), '"72\'-8 1/2""')
                o['box']['bplate'] = dict(at=z_, w=4.75 * IN, t=0.25 * IN, len=2.0, src=f'5-AB2-2.1 type {bt}: PL 4 3/4 x 1/4 x 2\'-0" on top, centred on {t_}')
                bot = T - S_['d']; g = f'plate:{bt}@{no}@{lat:.2f}'
                if bt == 202: part((lat - 4.75 / 2 * IN, bot - .25 * IN, z_ - 1), (lat + 4.75 / 2 * IN, bot, z_ + 1), g, f'{no}: 5-AB2-2.1 type 202: PL 4 3/4 x 1/4 x 2\'-0" under the box too, centred on {t_}')
                if bt in (203, 206, 207):                    # the bracket under the box: 8" (203, 206) or 10" (207) deep, 2'-0" long
                    H = 10 if bt == 207 else 8; h = 4.25 / 2 * IN; w = 5.5 / 2 * IN
                    src = f'{no}: 5-AB2-2.1 type {bt}: the bracket under the box at {t_}, {H}" deep: 2 PL {H - .25:g} x 1/4 x 2\'-0", PL 5 1/2 x 1/4 x 2\'-0" across their edges, 3 PL 4 1/4 x 1/4 between'
                    for q in (-1, 1): part((lat + q * h, bot - (H - .25) * IN, z_ - 1), (lat + q * (h + .25 * IN), bot, z_ + 1), g, src)
                    part((lat - w, bot - H * IN, z_ - 1), (lat + w, bot - (H - .25) * IN, z_ + 1), g, src)
                    for j in (-1, 0, 1): part((lat - h, bot - (H - .25) * IN, z_ + j * .95 - .125 * IN), (lat + h, bot, z_ + j * .95 + .125 * IN), g, src)
        elif k == 'chan': o['kind'] = 'chan'; o['back'] = d.get('back', 1)
        sg = 1 if o['b'][ax] > o['a'][ax] else -1
        if sched:                                            # the clearances the details give (as B1): 364's 1/2" off the piece's web, 234's 1/4" off the column's centre
            for e_, k_ in (('a', 'left'), ('b', 'right')):
                det = sched[k_]
                if o['ends'][e_]['to'] != 'beside' or 'at' in o['ends'][e_] or det[:3] not in ('364', '234'): continue
                g_, w_ = {'364C': ((0.375 / 2 + .5) * IN, '1/2" off the 14WF61 piece\'s web (364C, ASSUMED clearance)'), '364D': ((0.25 / 2 + .5) * IN, '1/2" off the 16B26 piece\'s web (364D, ASSUMED clearance)')}.get(det) or (
                    0.25 * IN, f'1/4" off the column\'s centre line: the butt of {det}\'s two beams (ASSUMED gap)')
                o[e_][ax] = round(o[e_][ax] + (sg if e_ == 'a' else -sg) * g_, 4); o['ends'][e_]['held'] = w_
        for at_, k_ in d.get('set', ()):                      # an end whose cut a detail draws: (about where along the member, what to set)
            o['ends'][min('ab', key=lambda e_: abs(o[e_][ax] - at_))].update(k_)
        for e_ in ('a', 'b'):                                # flanges cut back at a free end as its detail asks (518 / 520: 4 1/2")
            if d.get('cutback') and o['ends'][e_]['to'] == 'free': o['ends'][e_].update(tf=d['cutback'], bf=d['cutback'], cope_top=0.0, cope_bot=0.0)
        out.append(o)
    if hook: hook(out, part, parts, notes)
    bolts, rows_ = [], []
    if 'noconn' not in sys.argv:
        cp, bolts, cn = connect(out, list(hang), mk); parts += cp; notes += cn
        if after: after(out, part, parts, bolts, notes)
        rows_ = studs(out, parts, notes)
    nos = sorted({d['no'] for d in members if d['no']})
    notes.append(f'{level} ({sheet}): {len(members)} members, {len(nos)} numbers')
    J = dict(level=level, name=name, ref=REF, typ=plan.typ, shapes={k: dict(zip(('d', 'bf', 'tf', 'tw'), v)) for k, v in SH.items() if any(o['shape'] == k for o in out)},
             source=source, members=out, posts=[], angles=[], conn_parts=parts, bolts=bolts, stud_rows=rows_, notes=notes)
    json.dump(J, open(os.path.join(os.environ.get('OUT') or os.path.join(ROOT, 'data', 'tower_a'), level.lower() + '_framing.json'), 'w', newline='\n'), indent=1)
    print(len(out), 'members;', len(nos), 'numbers;', len(parts), 'parts'); [print(' ', n) for n in notes]
    return J
