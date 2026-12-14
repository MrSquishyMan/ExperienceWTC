"""Audit of B5's framing and connections (v2.2.5): runs tools/plans/b5_framing.py and checks every member, end and connection."""
import runpy, sys, json, math, collections
sys.argv = ['b5_framing.py', sys.argv[1] if len(sys.argv) > 1 else '/home/claude/refs/v22/TowerA_Structural_Modernized.pdf']
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import contextlib, io
with contextlib.redirect_stdout(io.StringIO()):
    G = runpy.run_path(__file__.replace('audit_b5.py', 'b5_framing.py'), run_name='__main__')
members, sh, axis, CB, col_face = G['members'], G['sh'], G['axis'], G['CB'], G['col_face']
IN = 1 / 12
D = json.load(open(__file__.rsplit('/', 3)[0] + '/data/tower_a/b5_framing.json'))
parts, bolts = D['conn_parts'], D['bolts']
issues = collections.defaultdict(list)
def add(cat, msg): issues[cat].append(msg)
# A. Book 5
for m in members:
    s = m.get('sched')
    if not s: add('A book5', f'{m["no"]}: no Book 5 row'); continue
    if s['shape'] != m['shape']: add('A book5', f'{m["no"]}: shape {m["shape"]} vs Book 5 {s["shape"]}')
# G duplicates
seen = collections.Counter((m['no'], tuple(m['a']), tuple(m['b'])) for m in members)
for k, v in seen.items():
    if v > 1: add('G dup', f'{k} x{v}')
# overlapping collinear members
for i, m in enumerate(members):
    for n in members[i + 1:]:
        if axis(m) != axis(n): continue
        ax = axis(m)
        if abs(m['a'][1 - ax] - n['a'][1 - ax]) > 0.05: continue
        a0, a1 = sorted([m['a'][ax], m['b'][ax]]); b0, b1 = sorted([n['a'][ax], n['b'][ax]])
        ov = min(a1, b1) - max(a0, b0)
        if ov > 0.01:
            dm, dn = sh(m['shape'])['d'], sh(n['shape'])['d']
            vo = min(m['top'], n['top']) - max(m['top'] - dm, n['top'] - dn)
            if vo > 0: add('G collinear overlap', f'{m["no"]} / {n["no"]} overlap {ov*12:.1f}" along, {vo*12:.1f}" in depth')
# B / C / D ends
grp = collections.defaultdict(lambda: [0, 0])
for p in parts: grp[p['g']][0] += 1
for b in bolts: grp[b['g']][1] += 1
COLDET = G['COLDET']
for i, m in enumerate(members):
    if not m.get('sched'): continue
    ax = axis(m); S = sh(m['shape']); T = m['top']; Bt = T - S['d']
    for end in ('a', 'b'):
        det = m['sched']['left' if end == 'a' else 'right']; e = m['ends'].get(end)
        lab = f'{m["no"]}{end} ({m["shape"]}, {det})'
        if det in ('-', None): continue
        if not e: add('B unresolved', lab); continue
        k = e['to']; q = m['b' if end == 'a' else 'a']; sg = 1 if m[end][ax] > q[ax] else -1; p = m[end]
        if k == 'beam':
            g = next((members[j] for j in range(len(members)) if members[j]['no'] == e['id'] and axis(members[j]) != ax
                      and min(members[j]['a'][1-ax], members[j]['b'][1-ax]) - 0.6 <= p[1-ax] <= max(members[j]['a'][1-ax], members[j]['b'][1-ax]) + 0.6
                      and abs(members[j]['a'][ax] - p[ax]) < 1.0), None)
            if not g: add('B end', f'{lab}: girder {e["id"]} not found'); continue
            GS = sh(g['shape']); face = g['a'][ax] - sg * GS['tw'] / 2
            if abs(p[ax] - face) > 1e-3: add('B end gap', f'{lab}: {abs(p[ax]-face)*12:.2f}" off {e["id"]}\'s web')
            lo, hi = sorted([g['a'][1-ax], g['b'][1-ax]])
            if not (lo - 1e-3 <= p[1-ax] <= hi + 1e-3): add('B past girder end', f'{lab}: {min(abs(p[1-ax]-lo),abs(p[1-ax]-hi))*12:.1f}" past {e["id"]}\'s end')
            # web overlap
            wov = min(T - S['tf'], g['top'] - GS['tf']) - max(Bt + S['tf'], g['top'] - GS['d'] + GS['tf'])
            if wov < 5.5 * IN: add('C web overlap', f'{lab} into {e["id"]} ({g["shape"]}): webs share {wov*12:.1f}" (tops {T:.3f} / {g["top"]:.3f})')
            if det in COLDET: add('D detail/kind', f'{lab}: a column detail on a beam end ({e["id"]})')
        elif k == 'col':
            if det not in COLDET and not det.endswith('K') and det not in ('755',): add('D detail/kind', f'{lab}: {det} at column {e["id"]}')
        elif k in ('post', 'pipe'):
            if det in COLDET: add('D detail/kind', f'{lab}: column detail at a {k}')
        elif k == 'beside':
            if det not in ('350A', '350B', '220A', '524A', '525A', '528A'): add('D detail/kind', f'{lab}: {det} beside {e["id"]}')
        g = f'm{i}{end}'
        if grp[g] == [0, 0]: add('E no hardware', lab)
        elif grp[g][1] == 0 and det not in ('283J',): add('E no bolts', f'{lab}: {grp[g][0]} parts, no bolts')
# F bolts
for b in bolts:
    grip = abs(b['c1'] - b['c0']) * 12
    if grip > 3.5 or grip < 0.3: add('F bolt grip', f'{b["src"][:60]}: grip {grip:.2f}"')
# H tops
tops = collections.Counter(round((m['top'] - 242) * 12, 2) for m in members)
add('H tops (inches over 242)', ', '.join(f'{k/12:.0f}\'-{k%12:.1f}" x{v}' for k, v in sorted(tops.items())))
for c, L in issues.items():
    print(f'== {c}: {len(L)}')
    for l in L[:60]: print('  ', l)
