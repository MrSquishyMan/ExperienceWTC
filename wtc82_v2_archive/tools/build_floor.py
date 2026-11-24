# One floor's plan data (tools/fN_plan.py) -> trimmed walls + validated openings + ceilings + light zones -> data/fN.json;
# prints every problem it finds.   usage: python3 build_floor.py N
import json, math, sys, copy, importlib, re
sys.path.insert(0, '/home/claude/v2/tools')
FLOOR = int(sys.argv[1]) if len(sys.argv) > 1 else 82
PL = importlib.import_module('f%d_plan' % FLOOR)
opt = lambda k, d: getattr(PL, k, d)
WH, TOL, FT = PL.WH, .6, .17      # FT = hollow-metal frame face width (matches 04_walls.js frameT)
W = copy.deepcopy(PL.WALLS); M = copy.deepcopy(PL.MASSES)
PROB = []
for i, w in enumerate(W): w['id'] = i
# ---------------------------------------------------------------- 1. cross junctions: the H wall runs through, the V wall is split
def split_cross():
    out = []
    for w in W:
        if w['o'] != 'V': out.append(w); continue
        cuts = sorted(h['k'] for h in W if h['o'] == 'H' and h['a'] + TOL < w['k'] < h['b'] - TOL and w['a'] + TOL < h['k'] < w['b'] - TOL)
        if not cuts: out.append(w); continue
        edges = [w['a']] + cuts + [w['b']]
        for j in range(len(edges) - 1):
            p = dict(w, a=edges[j], b=edges[j + 1], ops=[o for o in w['ops'] if edges[j] <= o[1] and o[2] <= edges[j + 1]],
                     free=[f for f in w['free'] if (f == 'a' and j == 0) or (f == 'b' and j == len(edges) - 2)])
            out.append(p)
        lost = [o for o in w['ops'] if not any(e0 <= o[1] and o[2] <= e1 for e0, e1 in zip(edges, edges[1:]))]
        for o in lost: PROB.append('OPENING CROSSED BY A WALL: V x=%.2f %s' % (w['k'], o))
    return out
W = split_cross()
for i, w in enumerate(W): w['id'] = i
# ---------------------------------------------------------------- 2. junction trimming
def inmass(x, z, m=.05):
    return any(q['x0'] - m <= x <= q['x1'] + m and q['z0'] - m <= z <= q['z1'] + m for q in M)
def pt(w, v): return (v, w['k']) if w['o'] == 'H' else (w['k'], v)
new = {}
for w in W:
    for end in ('a', 'b'):
        v = w[end]; out = -1 if end == 'a' else 1          # direction pointing out of the wall body at this end
        best = None
        for p in W:
            if p['o'] == w['o'] or p is w: continue
            if abs(p['k'] - v) < TOL and p['a'] - TOL <= w['k'] <= p['b'] + TOL:
                d = abs(p['k'] - v)
                if best is None or d < best[0]: best = (d, p)
        if best:
            p = best[1]
            through = p['a'] + TOL < w['k'] < p['b'] - TOL
            if through: nv = p['k'] - out * p['t'] / 2                       # T: stem stops at the near face
            elif w['o'] == 'H': nv = p['k'] + out * p['t'] / 2                # L: H runs to the V wall's outer face
            else: nv = p['k'] - out * p['t'] / 2                              # L: V stops at the H wall's inner face
            new[(w['id'], end)] = (nv, ('T' if through else 'L'), p['id'])
        else:
            x, z = pt(w, v)
            if abs(v) >= WH - .05: new[(w['id'], end)] = (math.copysign(WH, v), 'facade', None)
            elif inmass(x, z): new[(w['id'], end)] = (v, 'mass', None)
            elif end in w['free']: new[(w['id'], end)] = (v, 'free', None)
            else:
                new[(w['id'], end)] = (v, 'DANGLING', None)
                PROB.append('DANGLING END: %s %s=%.2f end %s at %.2f %s' % (w['o'], 'z' if w['o'] == 'H' else 'x', w['k'], end, v, w['note']))
for w in W:
    w['a0'], w['b0'] = w['a'], w['b']
    w['ja'], w['jb'] = new[(w['id'], 'a')][1], new[(w['id'], 'b')][1]
    w['a'], w['b'] = new[(w['id'], 'a')][0], new[(w['id'], 'b')][0]
# ---------------------------------------------------------------- 2b. after the junctions: an end still inside a crossing wall's body, or run on to its far face
# while that wall goes past (a tee the junction step read as a corner), stops at that wall's near face -- two walls never fill the same space.  Only where
# the crossing wall runs past both of this wall's faces (it closes the corner alone)
def trim_ends():
    n = 0
    for w in W:
        for end in ('a', 'b'):
            u, other = w[end], w['b' if end == 'a' else 'a']
            for v in W:
                if v is w or v['o'] == w['o'] or not (v['a'] - .02 <= w['k'] - w['t'] / 2 and w['k'] + w['t'] / 2 <= v['b'] + .02): continue
                lo, hi = v['k'] - v['t'] / 2, v['k'] + v['t'] / 2
                if lo < other < hi: continue
                if (lo + .01 < u < hi + .005) if other < v['k'] else (lo - .005 < u < hi - .01): w[end] = lo if other < v['k'] else hi; n += 1; break   # (inside it, or run on to its far face)
    return n
TRIMMED = trim_ends()
def butts(w, u):                                # the whole end face lies against another wall or a mass (it is never seen: not built)
    for off in (-w['t'] / 2 + .01, w['t'] / 2 - .01):
        x, z = (u, w['k'] + off) if w['o'] == 'H' else (w['k'] + off, u)
        if not (any((v['a'] - .005 <= x <= v['b'] + .005 and abs(z - v['k']) <= v['t'] / 2 + .005) if v['o'] == 'H' else (v['a'] - .005 <= z <= v['b'] + .005 and abs(x - v['k']) <= v['t'] / 2 + .005) for v in W if v is not w)
                or any(q['x0'] - .005 <= x <= q['x1'] + .005 and q['z0'] - .005 <= z <= q['z1'] + .005 for q in M if 'shaft' in q['kind'] and not q['kind'].startswith('shaft (X') or 'hoistway' in q['kind'] or 'duct' in q['kind'])): return False
    return True
# an end flush with the face of a mass the wall is partly built into (a wall along a shaft's edge, ending at its corner): held back 1/8" so
# the wall's end and the mass's face are not one plane
def covered(x, z, w):                           # a point inside another wall or a mass
    return any((v['a'] - .005 <= x <= v['b'] + .005 and abs(z - v['k']) <= v['t'] / 2 + .005) if v['o'] == 'H' else (v['a'] - .005 <= z <= v['b'] + .005 and abs(x - v['k']) <= v['t'] / 2 + .005) for v in W if v is not w) \
        or any(q['x0'] - .005 <= x <= q['x1'] + .005 and q['z0'] - .005 <= z <= q['z1'] + .005 for q in M if not q['kind'].startswith(('shaft (X', 'steel')))
def clear_mass_faces():
    for w in W:
        for end, d in (('a', 1), ('b', -1)):
            u = w[end]
            for q in M:
                if q['kind'].startswith(('shaft (X', 'steel')): continue
                lo, hi, c0, c1 = (q['x0'], q['x1'], q['z0'], q['z1']) if w['o'] == 'H' else (q['z0'], q['z1'], q['x0'], q['x1'])
                if not (min(abs(u - lo), abs(u - hi)) < .005 and lo - .01 < u + d * .05 < hi + .01 and c0 < w['k'] + w['t'] / 2 - .01 and c1 > w['k'] - w['t'] / 2 + .01): continue
                p0, p1 = max(c0, w['k'] - w['t'] / 2) + .01, min(c1, w['k'] + w['t'] / 2) - .01     # the part of the end face in the mass's plane
                if all(covered(*((u - d * .03, c) if w['o'] == 'H' else (c, u - d * .03)), w) for c in (p0, p1)): continue   # (something stands against it: nothing to see)
                w[end] = round(u + d * .012, 4); break
clear_mass_faces()
# ---------------------------------------------------------------- 3. openings: inside the wall, clear of every wall that meets this one
for w in W:
    for o in w['ops']:
        ty, s, e = o[0], o[1], o[2]
        tag = '%s %s=%.2f %s %.2f..%.2f' % (w['o'], 'z' if w['o'] == 'H' else 'x', w['k'], ty, s, e)
        if s < w['a'] - .01 or e > w['b'] + .01: PROB.append('OPENING OUTSIDE ITS WALL: ' + tag + ' (wall %.2f..%.2f)' % (w['a'], w['b']))
        for p in W:
            if p['o'] == w['o']: continue
            if not (p['a'] - .05 <= w['k'] + w['t'] / 2 and w['k'] - w['t'] / 2 <= p['b'] + .05): continue   # p doesn't reach this wall's line
            if p['k'] + p['t'] / 2 > s + .01 and p['k'] - p['t'] / 2 < e - .01: PROB.append('OPENING HIT BY A MEETING WALL: ' + tag + ' wall at %.2f' % p['k'])
        for q in M:
            lo, hi = (q['x0'], q['x1']) if w['o'] == 'H' else (q['z0'], q['z1'])
            c0, c1 = (q['z0'], q['z1']) if w['o'] == 'H' else (q['x0'], q['x1'])
            if c0 < w['k'] < c1 and hi > s + .01 and lo < e - .01: PROB.append('OPENING INTO A SOLID MASS: ' + tag + ' ' + q['kind'])
        wd = e - s - (0 if ty in ('open', 'elev') else 2 * FT)
        if ty == 'door' and not 2.4 <= wd <= 3.9: PROB.append('ODD DOOR WIDTH %.2f: ' % wd + tag)
        if ty == 'pair' and not 4.6 <= wd <= 6.6: PROB.append('ODD PAIR WIDTH %.2f: ' % wd + tag)
# ---------------------------------------------------------------- 4. door swings: the swept quarter circle must be clear of walls and masses
def rects():
    R = []
    for w in W:
        if w['o'] == 'H': R.append((w['a'], w['k'] - w['t'] / 2, w['b'], w['k'] + w['t'] / 2, w))
        else: R.append((w['k'] - w['t'] / 2, w['a'], w['k'] + w['t'] / 2, w['b'], w))
    for q in M: R.append((q['x0'], q['z0'], q['x1'], q['z1'], q))
    return R
RS = rects()
SW = {'H': {'N': -1, 'S': 1}, 'V': {'W': -1, 'E': 1}}          # swing letter -> sign along the normal axis (z for H, x for V)
HG = {'H': {'W': 'a', 'E': 'b'}, 'V': {'N': 'a', 'S': 'b'}}
def in_r(x, z, r): return r[0] <= x <= r[2] and r[1] <= z <= r[3]
def in_rect(x, z, r, m=0): return r[0] + m < x < r[2] - m and r[1] + m < z < r[3] - m
def room_at(x, z):
    for rm in PL.ROOMS:
        if any(in_rect(x, z, r) for r in rm['rects']): return rm
    return None
for w in W:
    for o in w['ops']:
        ty, s, e, hg, sw = o
        if ty not in ('door', 'pair'): continue
        tag = '%s %s=%.2f %s %.2f..%.2f' % (w['o'], 'z' if w['o'] == 'H' else 'x', w['k'], ty, s, e)
        both = sw == 'B'
        if both and ty != 'pair': PROB.append('DOUBLE-ACTING ONLY FOR PAIRS: ' + tag); continue
        sws = list(SW[w['o']]) if both else (list(sw) if len(sw) == 2 else [sw, sw])
        if any(c not in SW[w['o']] for c in sws) or (ty == 'door' and hg not in HG[w['o']]): PROB.append('BAD HINGE/SWING LETTER: ' + tag); continue
        cases = [[c, c] for c in sws] if both else [sws]                  # a double-acting pair must clear both ways
        for sw2 in cases:
            leaves = [(s + FT, e - FT, 'a' if HG[w['o']][hg] == 'a' else 'b', SW[w['o']][sw2[0]])] if ty == 'door' else [(s + FT, (s + e) / 2, 'a', SW[w['o']][sw2[0]]), ((s + e) / 2, e - FT, 'b', SW[w['o']][sw2[1]])]
            for l0, l1, he, sg in leaves:
                L = l1 - l0; hx = l0 if he == 'a' else l1; dirn = 1 if he == 'a' else -1
                hit = None
                for i in range(1, 13):
                    for j in range(0, 10):
                        r = L * i / 12 * .97; ang = (math.pi / 2) * j / 9 * .95 + .03
                        u = hx + dirn * r * math.cos(ang); nn = w['k'] + sg * (w['t'] / 2 + r * math.sin(ang))
                        x, z = (u, nn) if w['o'] == 'H' else (nn, u)
                        for R in RS:
                            if R[4] is w: continue
                            if R[0] + .03 < x < R[2] - .03 and R[1] + .03 < z < R[3] - .03: hit = R[4]; break
                        if hit: break
                    if hit: break
                if hit: PROB.append('DOOR SWING BLOCKED: ' + tag + ' by ' + (hit.get('kind') or ('%s %.2f' % (hit['o'], hit['k']))))
# ---------------------------------------------------------------- 5. wall face finishes: each face takes the finish of the room it faces;
# a wall whose face changes room along its length is split there (never inside an opening)
FACE = {'restroom': 'tile', 'lobby': 'trav', 'plenum': 'plen', 'stair': 'plen', 'mr': 'mr'}   # plen: no ceiling, the wall runs to the slab
OPEN_RM = lambda rm: rm and re.match(r'elec cl [nsc]$', rm['name'].lower())   # Elec Cl N / S / C: no hung ceiling, open to the slab (E-A-83 sections)
def face_kind(w, u, side):                      # side +1 = the +n side (north for H, east for V)
    off = w['k'] + (-side if w['o'] == 'H' else side) * (w['t'] / 2 + .3)
    x, z = (u, off) if w['o'] == 'H' else (off, u)
    rm = room_at(x, z)
    if rm and rm['kind'] == 'lobby' and w['o'] == 'H' and w['k'] > rm['rects'][0][3] - 1: return 'panel'   # the lobby's back wall gets the wood paneling
    if any(r[0] - .05 <= x <= r[2] + .05 and r[1] - .05 <= z <= r[3] + .05 for r in opt('FULL_FACES', [])) and not (rm and rm['kind'] == 'lobby'): return 'skyw' if opt('SKY_CREAM', None) and PL.SKY_CREAM(w, x, z) else 'sky'   # (skyw: to the slab, in the typical cream)
    if OPEN_RM(rm): return 'plen'
    if rm: return FACE.get(rm['kind'], 'paint')
    if not opt('TENANT_CEIL', True) and not any(r[0] <= x <= r[2] and r[1] <= z <= r[3] for r in opt('PUBLIC', [])): return 'bare'   # blank tenant space: to the slab
    return 'paint'
def free_end(w, u):                             # a wall's end stands free (and takes an end cap and base) unless it butts another wall or a mass
    x, z = (u, w['k']) if w['o'] == 'H' else (w['k'], u)
    for v in W:
        if v is w: continue
        x0, z0, x1, z1 = (v['a'], v['k'] - v['t'] / 2, v['b'], v['k'] + v['t'] / 2) if v['o'] == 'H' else (v['k'] - v['t'] / 2, v['a'], v['k'] + v['t'] / 2, v['b'])
        if x0 - .005 <= x <= x1 + .005 and z0 - .005 <= z <= z1 + .005: return False
    return not any(q['x0'] - .005 <= x <= q['x1'] + .005 and q['z0'] - .005 <= z <= q['z1'] + .005 for q in M if not q['kind'].startswith(('shaft (X', 'steel')))
def split_faces():
    out = []
    for w in W:
        base = 'core' if w['t'] >= .5 else 'paint'
        n = max(2, int((w['b'] - w['a']) / .25))
        us = [w['a'] + (w['b'] - w['a']) * (i + .5) / n for i in range(n)]
        cls = [tuple((lambda k: base if k == 'paint' else k)(face_kind(w, u, sd)) for sd in (1, -1)) for u in us]
        cuts = []
        for i in range(1, n):
            if cls[i] != cls[i - 1]:
                c = (us[i] + us[i - 1]) / 2
                for o in w['ops']:
                    if o[1] - .01 < c < o[2] + .01: c = o[1] if c - o[1] < o[2] - c else o[2]
                cuts.append((c, cls[i]))
        edges = [w['a']] + [c for c, _ in cuts] + [w['b']]; fins = [cls[0]] + [k for _, k in cuts]
        for j in range(len(edges) - 1):
            if edges[j + 1] - edges[j] < .01: continue
            p = dict(w, a=edges[j], b=edges[j + 1], ops=[o for o in w['ops'] if edges[j] - .01 <= o[1] and o[2] <= edges[j + 1] + .01], fin=fins[j],
                     capa=(j == 0 and free_end(w, w['a'] - .03)), capb=(j == len(edges) - 2 and free_end(w, w['b'] + .03)),
                     butta=(j > 0 or butts(w, w['a'] - .03)), buttb=(j < len(edges) - 2 or butts(w, w['b'] + .03)))
            out.append(p)
    return out
W = split_faces()
# ---------------------------------------------------------------- 6. masses: shafts and hoistways are hollow (open through the slab); the X box beside the
# janitor closet is only an opening in the slab; chases, column enclosures and casework stay solid
def mass_type(q):
    k = q['kind']
    if k.startswith('shaft (X'): return 'opening'
    if k.startswith('steel'): return 'steel'
    return 'hollow' if ('shaft' in k or 'hoistway' in k or 'duct' in k) else 'solid'
def walled(q, edge):                             # authored walls (in one or more pieces) already form this side of the shaft
    o, k, a, b = edge; c = a + .6
    for lo, hi in sorted((w['a'], w['b']) for w in W if w['o'] == o and abs(w['k'] - k) < .3):
        if lo <= c + .05: c = max(c, hi)
    return c >= b - .6
for q in M:
    q['type'] = mass_type(q)
    q['tile'] = ''; q['plen'] = ''
    for k, (x0, z0, x1, z1) in {'n': (q['x0'], q['z0'] - .4, q['x1'], q['z0'] - .4), 's': (q['x0'], q['z1'] + .4, q['x1'], q['z1'] + .4),
                                'w': (q['x0'] - .4, q['z0'], q['x0'] - .4, q['z1']), 'e': (q['x1'] + .4, q['z0'], q['x1'] + .4, q['z1'])}.items():
        pts = [(x0 + (x1 - x0) * f, z0 + (z1 - z0) * f) for f in (.25, .5, .75)]
        if any((lambda rm: rm and rm['kind'] == 'restroom')(room_at(x, z)) for x, z in pts): q['tile'] += k
        if any((lambda rm: rm and rm['kind'] == 'plenum')(room_at(x, z)) for x, z in pts): q['plen'] += k
    if q['type'] == 'hollow':
        E = {'n': ('H', q['z0'], q['x0'], q['x1']), 's': ('H', q['z1'], q['x0'], q['x1']), 'w': ('V', q['x0'], q['z0'], q['z1']), 'e': ('V', q['x1'], q['z0'], q['z1'])}
        q['walled'] = ''.join(c for c, ed in E.items() if walled(q, ed))
# ---------------------------------------------------------------- 6b. the typical-floor core (shared by every floor 79-105 until a floor's own plan says
# otherwise): hollow shafts, core columns with the box each one's steel is built in, light zones for a floor with no partitions
def col_host(x, z):
    hs = [q for q in M if q['x0'] <= x <= q['x1'] and q['z0'] <= z <= q['z1'] and q['type'] != 'opening']
    return sorted(hs, key=lambda q: (q['type'] != 'steel', q['type'] != 'hollow'))[0] if hs else None
COLS = []
for x, z in opt('CORE_COLS', []):
    h = col_host(x, z)
    if not h: PROB.append('CORE COLUMN NOT HOUSED: %.2f %.2f' % (x, z)); continue
    if h['type'] == 'steel': COLS.append(dict(x=x, z=z, host='steel')); continue
    hw = 0.65; x0, x1 = max(h['x0'] + .05, x - hw), min(h['x1'] - .05, x + hw); z0, z1 = max(h['z0'] + .05, z - hw), min(h['z1'] - .05, z + hw)
    COLS.append(dict(x=x, z=z, host=h['type'], box=[round(v, 3) for v in (x0, z0, x1, z1)]))
SHAFTS = [q for q in M if q['type'] == 'hollow']
TYPICAL = dict(shafts=SHAFTS, cols=COLS)
# ---------------------------------------------------------------- 7. output for the engine
def side_room(w, u, sd, off=.6):  # the room on side sd (+1 = +n) of wall w at u
    o = w['k'] + (-sd if w['o'] == 'H' else sd) * (w['t'] / 2 + off)
    x, z = (u, o) if w['o'] == 'H' else (o, u)
    return room_at(x, z), (x, z)
LOUVERED = lambda rm: rm and re.search(r'elec cl|tel cl|fire alarm', rm['name'].lower())   # (the fire alarm closet: its door louvered at the bottom -- the photo)
def door_style(w, s, e):          # (style, the side the louvers face away from: the toilet room / closet; toward the toilet room when both are)
    u = (s + e) / 2; found = []
    x, z = (u, w['k']) if w['o'] == 'H' else (w['k'], u)
    if any(abs(x - g[0]) < 1.5 and abs(z - g[1]) < 1.5 for g in opt('GLASS_DOORS', [])): return ('glass', 0)   # stainless and glass (the plan lists them)
    for sd in (1, -1):
        rm, _ = side_room(w, u, sd)
        if rm and rm['kind'] in ('restroom', 'powder'): found.append((2 if rm['kind'] == 'restroom' else 1, sd, 'restroom'))
        elif LOUVERED(rm): found.append((0, sd, 'louver'))
    return (max(found)[2], max(found)[1]) if found else ('tenant', 0)
# room identification signs on core doors: (pattern on the room name, line 1, line 2); placed on the other side's wall face, latch side
SIGNS = [(r'elec cl', 'ELECTRICAL', ''), (r'tel cl', 'COMMUNICATIONS', ''), (r'^women|powder', 'WOMEN', 'NO SMOKING'), (r'^men', 'MEN', 'NO SMOKING'),
         (r'plenum', 'MECHANICAL', ''), (r'janitor', 'JANITORIAL', ''), (r'fire alarm', 'FIRE ALARM', ''), (r'machine room', 'ELEVATOR', 'MACHINE ROOM'), (r'service room', 'SERVICE ROOM', '')]
def sign_of(rm):
    if not rm: return None
    m = re.match(r'(.*?)\s+(\d{4})$', rm['name'])  # a numbered tenant room: its name on the plate, its number under it ('conference 8205')
    if m: return (m.group(1).upper(), m.group(2))
    for pat, a, b in SIGNS:
        if re.search(pat, rm['name'].lower()): return (a, b)
    return None
DSIGNS = []
for w in W:
    for ty, s0, e0, hg, sw in w['ops']:
        if ty not in ('door', 'pair'): continue
        u = (s0 + e0) / 2
        for sd in (1, -1):
            rm, _ = side_room(w, u, sd); txt = sign_of(rm); other, _ = side_room(w, u, -sd)
            if not txt or sign_of(other) or (other and other['kind'] == 'stair'): continue
            latch = e0 if ty == 'pair' or HG[w['o']].get(hg) != 'b' else s0          # the end away from the hinges (a pair: its +u end)
            n = (0, sd) if w['o'] == 'H' else (-sd, 0)                                # out of the wall face on the other side (-sd)
            k = w['k'] + (-sd if w['o'] == 'H' else sd) * -(w['t'] / 2 + .01)
            # beside the latch, else beside the hinges, else further along: the first spot where the plate (0.8' wide) lies on clear wall
            # (on this wall's solid, no other wall / mass / opening in front of it)
            def solid_wall(px, pz, skip=None):                                        # inside a wall's solid (any piece; not in an opening)
                for o in W:
                    if o is skip: continue
                    u_, d_ = (px, pz - o['k']) if o['o'] == 'H' else (pz, px - o['k'])
                    if o['a'] - .01 <= u_ <= o['b'] + .01 and abs(d_) <= o['t'] / 2 + .005 and not any(s1 < u_ < e1 for _, s1, e1, _, _ in o['ops']): return True
                return False
            def clear(us):
                if any(s1 - .15 < us + .45 and e1 + .15 > us - .45 for _, s1, e1, _, _ in w['ops']): return False
                sgn = (-sd if w['o'] == 'H' else sd)
                for du in (-.42, 0, .42):
                    P_ = lambda dn: (us + du, k + sgn * dn) if w['o'] == 'H' else (k + sgn * dn, us + du)
                    if not solid_wall(*P_(.1)): return False                           # wall behind the whole plate
                    for dn in (-.1, -.4):
                        px, pz = P_(dn)
                        if inmass(px, pz, 0) or solid_wall(px, pz): return False       # nothing in front of it
                return True
            other_end = s0 if latch == e0 else e0; sg = 1 if latch == e0 else -1
            us = next((c for c in (latch + sg * .75, other_end - sg * .75, latch + sg * 1.3, other_end - sg * 1.3) if clear(c)), None)
            if us is None:                                                            # no clear wall beside it (a closet door filling its wall): on the leaf
                x, z = (u, k) if w['o'] == 'H' else (k, u); DSIGNS.append([round(x, 3), round(z, 3), n[0], n[1], txt[0], txt[1], 'leaf']); continue
            x, z = (us, k) if w['o'] == 'H' else (k, us)
            DSIGNS.append([round(x, 3), round(z, 3), n[0], n[1], txt[0], txt[1]])
print('door signs', len(DSIGNS), [d[4] for d in DSIGNS])
def conv(w):
    if w['o'] == 'H': A, B = [w['a'], w['k']], [w['b'], w['k']]
    else: A, B = [w['k'], w['a']], [w['k'], w['b']]
    ops = []
    for ty, s, e, hg, sw in w['ops']:
        c = (s + e) / 2 - w['a']; wd = e - s - (0 if ty in ('open', 'elev') else 2 * FT)
        d = dict(type=ty, c=round(c, 3), w=round(wd, 3), h=PL.ELEV_H if ty == 'elev' else (opt('CEIL', 8.625) if hg == 'full' else 7.0))
        if ty in ('door', 'pair'):
            k = -1 if w['o'] == 'H' else 1                                  # +n is north (-z) for an H wall, east (+x) for a V wall
            d['style'], side = door_style(w, s, e)
            if d['style'] == 'glass':                                        # (x, z, door height, frame jambs' height)
                gx, gz, gh, gj = next(g for g in opt('GLASS_DOORS', []) if abs(((s + e) / 2 if w['o'] == 'H' else w['k']) - g[0]) < 1.5 and abs((w['k'] if w['o'] == 'H' else (s + e) / 2) - g[1]) < 1.5)
                d['h'], d['jh'] = gh, gj
            if side: d['inside'] = side
            if sw == 'B': d['swing'] = 1; d['both'] = True
            else:
                d['swing'] = SW[w['o']][sw[0]] * k
                if ty == 'pair': d['swing2'] = SW[w['o']][sw[-1]] * k
            if ty == 'door': d['hinge'] = -1 if HG[w['o']][hg] == 'a' else 1
            if ty == 'door' and sw != 'B':                                   # an exit door: push bar on the side it is pushed from.  It swings into a
                into, _ = side_room(w, (s + e) / 2, d['swing'])              # stair, or along the transfer route to one (into a stair vestibule /
                frm, _ = side_room(w, (s + e) / 2, -d['swing'])              # transfer corridor) -- not the mechanical rooms' doors onto it
                route = into and re.search(r'vestibule|transfer', into['name'].lower()) and not (frm and frm['kind'] == 'plenum')
                if into and (into['kind'] == 'stair' or route): d['panic'] = True
        if ty == 'elev':                                                   # the lobby side = the side without the hoistway mass; the car it serves
            if hg: d['car'] = hg
            u = (s + e) / 2; side = 1
            for sg in (1, -1):
                off = w['k'] + (-sg if w['o'] == 'H' else sg) * 1.0
                x, z = (u, off) if w['o'] == 'H' else (off, u)
                if inmass(x, z, 0): side = -sg
            d['face'] = side
        ops.append(d)
    return dict(a=[round(v, 3) for v in A], b=[round(v, 3) for v in B], t=w['t'], ops=ops, fp=w['fin'][0], fm=w['fin'][1],
                capa=w['capa'], capb=w['capb'], **({'butt': ('a' if w['butta'] else '') + ('b' if w['buttb'] else '')} if w['butta'] or w['buttb'] else {}))
rooms = [dict(name=r['name'], kind=r['kind'], rects=r['rects']) for r in PL.ROOMS]
# exit signs: the plan's core signs + one over every door from a tenant area straight into the corridors (flat, on the tenant face)
EXITS = list(opt('EXITS', []))
for w in W:
    for ty, s0, e0, hg, sw in w['ops']:
        if ty not in ('door', 'pair'): continue
        u = (s0 + e0) / 2; side = {}
        for sd in (1, -1):                                  # +n: north for H, east for V
            off = w['k'] + (-sd if w['o'] == 'H' else sd) * 1.2
            x, z = (u, off) if w['o'] == 'H' else (off, u)
            side[sd] = 'pub' if any(in_r(x, z, r) for r in opt('PUBLIC', [])) else 'room' if room_at(x, z) else 'ten'
        if sorted(side.values()) != ['pub', 'ten']: continue
        sd = [k for k, v in side.items() if v == 'ten'][0]
        n = (0, -sd) if w['o'] == 'H' else (sd, 0)
        fx, fz = (u, w['k'] + n[1] * w['t'] / 2) if w['o'] == 'H' else (w['k'] + n[0] * w['t'] / 2, u)   # flush on the wall face over the door
        gd = [g for g in opt('GLASS_DOORS', []) if abs(fx - g[0]) < 1.5 and abs(fz - g[1]) < 1.5]
        EXITS.append(dict(x=round(fx, 3), z=round(fz, 3), n=n, mount='flat', d=None, over=True, **({'y': gd[0][2] + .65} if gd else {})))   # (over a taller door: over its head)
print('exit signs', len(EXITS), [(e['x'], e['z']) for e in EXITS if e.get('over')])
# ---------------------------------------------------------------- 8. ceilings room by room (tools/f82_ceiling.py)
from f82_ceiling import plan_ceilings, light_zones
QC, SILLF = 29 * 40 / 12 + 1.0, 1.37              # corner-column outer edge (u), convector face inside WH -- same as 01_core.js / 10_floor.js
lob = ([r for r in PL.ROOMS if r['kind'] == 'lobby'] or [dict(rects=[(0, 0, 0, 0)])])[0]['rects'][0]
EXPOSED = [r for rm in PL.ROOMS if rm['kind'] in ('plenum', 'stair', 'mr') or OPEN_RM(rm) for r in rm['rects']]   # rooms open to the structure above
# CEIL_EDGES: where a ceiling simply stops (no wall: a passage open to a blank floor); a barrier for the planner, built as a fascia
CEILS = plan_ceilings(W, M, WH, QC, SILLF, lob, opt('CEIL_BREAKS', []) + opt('CEIL_EDGES', []), opt('DRYWALL', []), EXPOSED,
                      [(f[0], f[1], f[2]) for f in opt('CORE_LIGHTS', [])], opt('OPEN_AREA', 1200.), opt('EXTRA_LIGHTS', [])) if opt('CEILINGS', True) else []
if opt('CEIL_SKIP', []):                         # rooms finished by the floor's own code (the sky lobby)
    CEILS = [c for c in CEILS if not any(r[0] - .1 <= (c['bbox'][0] + c['bbox'][2]) / 2 <= r[2] + .1 and r[1] - .1 <= (c['bbox'][1] + c['bbox'][3]) / 2 <= r[3] + .1 for r in opt('CEIL_SKIP', []))]
if not opt('TENANT_CEIL', True):                  # a blank floor: ceilings in the core only
    CEILS = [c for c in CEILS if c['bbox'][0] > -86 and c['bbox'][2] < 86 and c['bbox'][1] > -45 and c['bbox'][3] < 45]
ZONES = light_zones(W, M, WH, QC, SILLF)
print('light zones', ZONES['count'], 'with windows', len(ZONES['windows']))
# FB-E: the corridor fixtures the electrical plan marks emergency
for px, pz in opt('FB_E', []):
    c, i = min(((c, i) for c in CEILS for i in range(len(c.get('lights', [])))), key=lambda ci: (ci[0]['lights'][ci[1]][0] - px) ** 2 + (ci[0]['lights'][ci[1]][1] - pz) ** 2)
    c['lights'][i][3] = 'FE'
print('ceilings', len(CEILS), 'lights', sum(len(c.get('lights', [])) for c in CEILS), 'tees', sum(len(c.get('tees', [])) for c in CEILS), 'rects', sum(len(c['rects']) for c in CEILS))
OUT = dict(walls=[conv(w) for w in W], masses=M, rooms=rooms, ceilings=CEILS, zones=ZONES, typical=TYPICAL, exits=EXITS, signs=DSIGNS)
OUT['blank'] = not opt('TENANT_CEIL', True)
if hasattr(PL, 'TOILETS'): OUT['toilets'] = list(PL.TOILETS.values())
for k in ('CALLS', 'CEIL_BREAKS', 'CEIL_EDGES', 'PUBLIC', 'DRYWALL', 'INLAYS', 'LAMPS', 'PANELS', 'RISERS', 'CPB', 'RELAY', 'MR', 'STAIRS', 'ENDS', 'ALCOVE', 'END_CUT', 'END_CANS', 'TILE_H', 'ALCOVE_H', 'CROSS_N', 'OWN', 'GREEN_Z', 'END_BAYS'):      # optional per-floor data
    if hasattr(PL, k): OUT[{'CEIL_BREAKS': 'breaks', 'CEIL_EDGES': 'edges'}.get(k, k.lower())] = getattr(PL, k)
json.dump(OUT, open('/home/claude/v2/data/f%d.json' % FLOOR, 'w'))
json.dump(W, open('/home/claude/v2/tools/f%d_trimmed.json' % FLOOR, 'w'))
from collections import Counter
print(len(W), 'wall pieces,', sum(len(w['ops']) for w in W), 'openings,', len(M), 'masses', Counter(q['type'] for q in M), '; junctions', Counter(j for w in W for j in (w['ja'], w['jb'])))
print('door styles', Counter(o['style'] for w in OUT['walls'] for o in w['ops'] if 'style' in o), '; faces', Counter(f for w in OUT['walls'] for f in (w['fp'], w['fm'])))
print('hollow shafts walled sides', [(q['kind'], q['walled']) for q in M if q['type'] == 'hollow'][:40])
print(len(PROB), 'problems'); [print(' ', p) for p in PROB]
