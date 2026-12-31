"""TOWER A, B6 and B5: what the pipes join (v2.18.2), worked out from their own ways (b6_pipes.json, b6_plumb.json): each pipe is cut into stretches at its valves; a stretch joins another where its
end lies on that one's line; a coil, a hose bibb or a riser that leaves the level is a load.  The game (WTCPlant) goes along it from the sources through the open valves: what a shut valve cuts
off is what truly hangs on it.  Writes data/tower_a/b6_net.json: n (stretches), joins [a, b], valves [a, b, id], sources [a], loads [a, name].
The 14" steam main that leaves by the east wall by the reducing station is the one that comes back as the north main (the user, v2.19.13; it runs outside the level).
ASSUMED (it is outside the level): the cold water main going up feeds the
four risers SL-1 .. SL-4 that come back down.
"""
import json, math, os, re, collections
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'tower_a')
load = lambda f: json.load(open(os.path.join(D, f), encoding='utf-8'))
fluid = lambda s: 'STM' if s in ('LPS', 'HPS', 'MPS') else s if s.startswith('CHW') else 'CW' if s == 'CW' else None
rows = [p for f in ('b6_pipes.json', 'b6_plumb.json') for p in load(f)['pipes'] if fluid(p['sys'])]
sub = lambda a, b: [x - y for x, y in zip(a, b)]; ln = lambda v: math.sqrt(sum(x * x for x in v))
seg, where, valves, joins = 0, [], [], []          # where: a pipe's stretches: [(from, to, number)] along its line
for p in rows:
    P = p['pts']; L = [ln(sub(P[k + 1], P[k])) for k in range(len(P) - 1)]; at0 = [sum(L[:k]) for k in range(len(P))]
    cut = sorted((at0[v['leg']] + (v['at'] if v['at'] >= 0 else L[v['leg']] + v['at']), v['id']) for v in p.get('valves') or []); w, a = [], 0.0
    for s, i in cut: w.append((a, s, seg)); valves.append([seg, seg + 1, i]); seg += 1; a = s
    w.append((a, at0[-1], seg)); seg += 1; where.append(w)
def on(q, k):
    """the nearest point of pipe k's line: how far, how far along it"""
    P, best, s0 = rows[k]['pts'], (9e9, 0, None), 0
    for a, b in zip(P, P[1:]):
        d = sub(b, a); l = ln(d); t = max(0, min(1, sum(x * y for x, y in zip(sub(q, a), d)) / (l * l))); c = [x + t * y for x, y in zip(a, d)]; e = ln(sub(q, c)); best = min(best, (e, s0 + t * l, c)); s0 += l
    return best
of = lambda k, s: next(n for a, b, n in where[k] if s <= b + 1e-6)
outside = lambda q: max(abs(q[0]), abs(q[2])) > 104.5 or q[1] > 264.9
loads, sources, lone = [], [], []; ends = {}
for k, p in enumerate(rows):
    for e in (0, -1):
        q = p['pts'][e]; mine = where[k][e][2]; F = fluid(p['sys'])
        # (across a gap, a reducer's or a valve's body, only the way it goes on: its own header beside it is not what its far end joins)
        w = sub(q, p['pts'][1 if e == 0 else -2]); w = [x / ln(w) for x in w]; ahead = lambda c, d: d < 0.35 or sum(x * y for x, y in zip(sub(c, q), w)) > 0.7 * d
        near = sorted((d, j) for j in range(len(rows)) if j != k and fluid(rows[j]['sys']) == F for d, _, c in [on(q, j)] if d < 0.35 + rows[j]['size'] / 24 or d < 1.65 and ahead(c, d))
        got = [j for d, j in near if d < 0.35 + rows[j]['size'] / 24] or [j for d, j in near[:1]]
        for j in got: joins.append(sorted((mine, of(j, on(q, j)[1]))))
        if not got: ends[k, e] = mine
name = lambda k: rows[k]['name']
def end_of(n, e): k = next(k for k in range(len(rows)) if name(k) == n); return where[k][e][2]
# the loads: the coils (each of their pipes by itself), the bibbs, what leaves the level
unit = re.compile(r'(?:supply|tier) \d+ of ([A-Z]+-S5-S?\d+[A-C]?)(, reheat)?$')
for (k, e), n in ends.items():
    F, m = fluid(rows[k]['sys']), unit.search(name(k)); q = rows[k]['pts'][e]
    if m: loads.append([n, f"{F}-{m[1]}{'-REHEAT' if m[2] else ''}"]); continue
    if r := re.search(r'(RCS-S5-\d+)$', name(k)): loads.append([n, f'STM-{r[1]}']); continue
    if F == 'CW' and (c := re.search(r'column (\d+)$', name(k))): loads.append([n, f'HB-{c[1]}']); continue
    if F == 'CW' and 'from SL' in name(k) and not outside(q): loads.append([n, 'HB-1102' if 'SL-1' in name(k) else 'HB-1201']); continue
    if 'fill header' in name(k): loads.append([n, "=the four outlets for the chilled water's fill"]); continue
    if 'fill outlet' in name(k) or 'fill connection' in name(k): loads.append([n, "=the chilled water's fill connection"]); continue
    if 'vent of the flash tank' in name(k): loads.append([n, '=' + name(k)[3:]]); continue
    if ', east' in name(k): loads.append([n, '=the capped branch to the east side']); continue
    if outside(q): lone.append((n, k, e)); continue
    if rows[k].get('safety'): loads.append([n, rows[k]['safety'][0]]); continue   # (v2.19.13: a flash tank's safety valve blows only while its tank has steam)
    if 'coil pump' in name(k): continue   # (the pump stands between its two pipes)
    if rows[k].get('end') not in ('blind', 'spill', 'flange', 'floor'): print('  an end that joins nothing:', name(k), q)
src = lambda *names: [end_of(n, 0) for n in names]
sources = src('30" CHWS-L', '30" CHWR-L', '24" CHWS-H', '24" CHWR-H', '16" HPS', '10" HPS to the reducing station', '4" cold water main')
joins.append(sorted((end_of('14" LPS to the east', -1), end_of('14" LPS, north main', 0))))
for r in ('1" cold water from SL-2', '3/4" cold water from SL-1', '1" cold water from SL-4'): joins.append(sorted((end_of('4" cold water main', -1), end_of(r, 0))))
joins.append(sorted((end_of('2 1/2" cold water to SL-3', -1), end_of('3/4" cold water from SL-3', 0))))
AWAY = {'16" CHWS-L to El 310 and this room': 'El 310', '16" CHWS-L to the Northeast Plaza Building': 'the Northeast Plaza Building', '16" CHWS-L to the Customs building': 'the Customs building', '24" CHWS-L to the 7th floor': "the 7th floor's mechanical room",
        '12" CHWS-L': 'El 310', '12" CHWR-L': 'El 310', '24" CHWS-H': "the high zone's chilled water", '24" CHWR-H': "the high zone's chilled water", '4" LPS riser LPS-2': 'steam riser LPS-2', '6" LPS riser LPS-1': 'steam riser LPS-1', '6" LPS, west': 'the plaza buildings to the west', '12" HPS riser 1': 'high pressure steam riser 1',
        '12" HPS riser 2': 'high pressure steam riser 2', '4" cold water main': "the building's cold water", '2 1/2" cold water to SL-3': 'cold water riser SL-3', '16" CHWR-L to the Northeast Plaza Building': 'the Northeast Plaza Building', '16" CHWR-L to the Customs building': 'the Customs building', '24" CHWR-L to the 7th floor': "the 7th floor's mechanical room"}
for n, k, e in lone:
    if n not in sources and name(k) in AWAY: loads.append([n, '=' + AWAY[name(k)]])
loads += [[n, i] for n, l in list(loads) if l == "=the building's cold water" for i in ('CW-B4-JAN', 'HW-B4-JAN', 'CW-B3-JAN', 'HW-B3-JAN', 'CW-B2-JAN', 'HW-B2-JAN', 'HB-1109-B2')]   # (v2.20.11: B4's mop basin, v2.21.4: B3's: their two pipes come down from above, off this main; the hot water is heated from it (ASSUMED))
# v2.21.7: B3's toilets behind their two branch valves (b3_plumb.json): the closets', the urinals' and the basins' water
T3 = load('b3_plumb.json')['toilets']; main = next(n for n, l in loads if l == "=the building's cold water")
for i, L in (('CW-B3-WC', [f'CW-B3-C{k + 1}-FLUSH' for k in range(len(T3['women']) + len(T3['men']))] + [f'CW-B3-U{k + 1}-FLUSH' for k in range(len(T3['urinals']))]), ('HW-B3-WC', [])):
    valves.append([main, seg, i]); loads += [[seg, x] for x in L + [f'{i[:2]}-B3-{a}{k + 1}-TAP' for a, q in (('W', 'basins_w'), ('M', 'basins_m')) for k in range(len(T3[q]))]]; seg += 1
# v2.22.4: B2's restrooms (src/building/b2_sanitary.ts has the fixtures, in this order: the security toilet, the men's, secretaries', women's off corridor no. 4, the men's toilets), each behind its valves; the regulators' by-pass; the lines by column 603
def b2(ids, L, by=None):
    """behind the valves ids, one after the other, the loads L; by: a by-pass round them all, shut"""
    global seg
    a = main
    for i in ids: valves.append([a, seg, i]); a = seg; seg += 1
    if by: valves.append([main, a, by])
    for x in L: loads.append([a, x])
C2 = lambda p, a, b: [f'CW-B2-{p}{k}-FLUSH' for k in range(a, b + 1)]; T2 = lambda s, *q: [f'{s}-B2-{p}{k + 1}-TAP' for p, n in q for k in range(n)]
b2(['CW-B2-SEC'], C2('C', 1, 3) + C2('U', 1, 3) + T2('CW', ('S', 3))); b2(['HW-B2-SEC'], T2('HW', ('S', 3)))
b2(['CW-B2-WC'], C2('C', 4, 7) + C2('U', 4, 4) + T2('CW', ('M', 2), ('X', 1), ('W', 2))); b2(['HW-B2-WC'], T2('HW', ('M', 2), ('X', 1), ('W', 2)))
b2(['CW-B2-MEN-1', 'CW-B2-MEN-2'], C2('C', 8, 19) + C2('U', 5, 11) + T2('CW', ('L', 17)), 'CW-B2-MEN-BY'); b2(['HW-B2-MEN'], T2('HW', ('L', 17)))
b2(['CW-B2-603'], ["=the rooms over column 603, cold water"]); b2(['HW-B2-603'], ["=the rooms over column 603, hot water"])
joins = sorted({tuple(j) for j in joins if j[0] != j[1]})
# the walk, as the game does it; and that every valve that stands open has something hanging on it
G = collections.defaultdict(list)
for a, b in joins: G[a].append((b, None)); G[b].append((a, None))
for a, b, i in valves: G[a].append((b, i)); G[b].append((a, i))
normal = {v['id']: v['open'] for p in rows for v in p.get('valves') or []} | {'CW-B3-WC': True, 'HW-B3-WC': True} | {v['id']: v['open'] for p in load('b2_plumb.json')['pipes'] for v in p['valves']}
def live(shut=()):
    seen, todo = set(sources), list(sources)
    while todo:
        for b, i in G[todo.pop()]:
            if b not in seen and (i is None or normal[i] and i not in shut): seen.add(b); todo.append(b)
    return seen
base = live(); dry = [l for l in loads if l[0] not in base]; print(f'{seg} stretches, {len(joins)} joins, {len(valves)} valves, {len(sources)} sources, {len(loads)} loads ({len({l[1] for l in loads})} names); dry: {dry[:12]}')
for i, o in normal.items():
    if not o: continue
    cut = {l[1] for l in loads if l[0] in base} & {l[1] for l in loads if l[0] in base - live((i,))}
    if not cut: print('  nothing hangs on', i)
    elif os.environ.get('SHOW'): print(' ', i, sorted(cut)[:9], len(cut))
# v2.19.13 (the user: "when a pipe is cut off at any point, make sure nothing downstream ... has flow sounds. this is very very needed with the chilled water lines"): each large pipe's line, stretch by stretch: [stretch, water or steam, size, pipe, its points (El)]
lines = []
for k, p in enumerate(rows):
    if p['size'] < 4 or fluid(p['sys']) == 'CW': continue
    P = p['pts']; L = [ln(sub(P[j + 1], P[j])) for j in range(len(P) - 1)]; at0 = [sum(L[:j]) for j in range(len(P))]
    def pt(s): j = max(q for q in range(len(L)) if at0[q] <= s + 1e-9); t = (s - at0[j]) / L[j]; return [round(x + (y - x) * t, 3) for x, y in zip(P[j], P[j + 1])]
    for a, b, n in where[k]:
        if b - a > 0.3: lines.append([n, 'water' if p['sys'].startswith('CHW') else 'steam', p['size'], p['name'], [pt(a), *[P[j] for j in range(len(P)) if a + .01 < at0[j] < b - .01], pt(b)]])
print(len(lines), 'stretches of large pipe that are heard')
json.dump(dict(src='worked out by tools/plans/b6_net.py from b6_pipes.json and b6_plumb.json', n=seg, joins=[list(j) for j in joins], valves=valves, sources=sources, loads=loads, lines=lines), open(os.path.join(D, 'b6_net.json'), 'w', encoding='utf-8'), separators=(',', ':'))
