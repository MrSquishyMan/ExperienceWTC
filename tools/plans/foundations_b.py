#!/usr/bin/env python3
"""Tower B's foundations (v2.1.3) -> data/tower_b/foundations.json, in Tower A's frame (the frame its drawings and our Tower A data
use: x east, z south, the tower's centre the origin); src/world/frame.ts turns it a quarter and moves it to Tower B's centre.

The user (v2.1): no structural foundation sheets exist for Tower B (SA-1 / SA-151 / SA-152 are Tower A's): assume a lot from Tower A,
not "just concrete" and not waiting on FOIL; keep Book 3's own Tower B base tops.  The user (v2.1.3): the eastern half is higher,
because of the PATH: its floor was ballast and the plans are not always right; build everything there but the backfill, the filter
stone and the slab, east of the mini retaining wall in the core; the FE 50 elevator pit and the condensate pit differ from Tower A's.

Sources:
  R-74 rev. 1 (Foundation Tower "B" excavation plan, rock trenches and pits for plumbing): the pits, their bottoms (the ( ) figures,
    the highest bottom allowed, as R-72), the strip's stretches and its gaps under the PATH trusses' columns, the truss posts'
    footings (N / S 507 .. 1007), the general excavation grades (El 239'-0" west, 243'-0" / 242'-8" east over the PATH), the
    boundary 3'-3" east of the 800 row (the grades' edge in the core).  Registered on its 8 corner columns (25.14 px / ft, residuals
    to 0.24 ft); the posts' pits measured on it (tools: the edge scan of v2.1.3, checked by overlay).
  Tower A's foundations (data/tower_a/foundations.json, SA-1 / SA-151 / SA-152): every column's footing size, grillage, base plate
    and anchor bolts, by column number, set on Tower B's column (core.json, columns.json, turned into this frame).
  Book 3 / Book 6: the base tops: core and interior columns El 241 (plates as Tower A's), 1000B and the 1200 .. 1400 rows El 243
    (their plates 2 ft higher than Tower A's, footings with them); 703B / 803B from El 241 (no pit: Tower B's FE 50 pit is at El 242,
    8-AB4-4.2); the posts of the core trusses on base plates at El 241 (detail 602A, not in hand: ASSUMED).
  8-AB4-6.1 section A-A (Book 8 p. 330): the pilaster wall (Tower B): 8" concrete wall to El 246'-6" on a 3'-0" x 8" footing whose
    top is the slab's underside, El 241'-6"; block pilasters above (by others); the track side NIC.  A-B-8 (Sub-level 5 plan) places
    it along the east faces of the 800 row, 6'-0" past 807, then angled to the perimeter (registered on 7 columns; the angled ends
    scaled), R-74's boundary 3'-3" east of the 800 line its east face.
"""
import json, os, math
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
A = json.load(open(f'{ROOT}/data/tower_a/foundations.json'))
CA = json.load(open(f'{ROOT}/data/tower_a/columns.json'))
CB = json.load(open(f'{ROOT}/data/tower_b/columns.json'))
KB = json.load(open(f'{ROOT}/data/tower_b/core.json'))
CX, CZ = CB['centre']
IN = 1 / 12
def fi(s):
    """feet-inches "236'-5"" -> feet"""
    s = s.replace('"', '').strip(); f, i = s.split("'-") if "'-" in s else (s.rstrip("'"), '0')
    tot = 0.0
    for part in i.split(' '):
        if '/' in part: a, b = part.split('/'); tot += float(a) / float(b)
        elif part: tot += float(part)
    return float(f) + tot / 12
toA = lambda x, z: (CZ - z, x - CX)        # world -> Tower A's frame
R, H = A['ref'], A['half']; I = R - H; O = R + H

# ---------------------------------------------------------------- Tower A's pieces by column
apos = {}
for k in ('perimeter', 'core', 'interior'):
    for q in CA.get(k, []): apos[q['id']] = (q['x'], q['z'])
apart = {q['col']: (q, p) for p in A['pits'] for q in p['parts']}
aplate = {p['col']: p for p in A['plates']}
agrill = {g['col']: g for g in A['grillages']}
aanch = {a['col']: a for a in A['anchors']}

# ---------------------------------------------------------------- Tower B's columns with a base, in Tower A's frame
bpos, base = {}, {}
for q in CB['perimeter']:
    bpos[q['id']] = toA(q['x'], q['z']); base[q['id']] = q['pieces'][0]['el0']
for k in ('core', 'interior'):
    for q in KB[k]: bpos[q['id']] = toA(q['x'], q['z']); base[q['id']] = q['pieces'][0]['el0']
posts = {}
for t in KB['trusses']:
    for s in 'SN':
        posts[s + t['col']] = dict(x=t['xa'][s], z=t['za'], P=t['members']['post' + s], truss=t['name'])
TRUSS_CARRIED = [c for c, e in base.items() if c[0] in '1234' and len(c) == 3 and e > 245]
ON_BASE = lambda c: abs(base.get(c, 0) - 241) < 0.01 or abs(base.get(c, 0) - 243) < 0.01 or abs(base.get(c, 0) - 240.6667) < 0.01
notes = []

# ---------------------------------------------------------------- R-74: bottoms, joins
BOT = {
    # core (R-74)
    '501': "232'-8", '601': "232'-8", '502': "234'-11", '602': "236'-0", '503': "234'-11", '603': "237'-0", '504': "235'-9",
    '505': "235'-9", '604': "238'-0", '605': "238'-0", '506': "234'-11", '606': "236'-0", '607': "234'-0", '508': "232'-8",
    '608': "232'-8", '701': "235'-5", '801': "235'-5", '702': "235'-10", '802': "235'-10", '703': "239'-0", '803': "239'-0",
    '704': "239'-0", '705': "239'-0", '804': "239'-0", '706': "239'-0", '805': "239'-0", '708': "234'-0", '807': "234'-0",
    '901': "232'-8", '1001': "232'-8", '902': "236'-0", '1002': "234'-11", '903': "236'-0", '1003': "234'-9", '904': "236'-0",
    '905': "236'-0", '1004': "235'-9", '1005': "235'-9", '906': "236'-0", '1006': "234'-1", '907': "234'-0", '908': "232'-8",
    '1008': "232'-8",
    # the core trusses' posts
    'N507': "232'-8", 'S507': "234'-11", 'N607': "234'-0", 'S607': "236'-0", 'N707': "237'-0", 'S707': "239'-0", 'N806': "237'-0",
    'S806': "239'-0", 'N907': "234'-0", 'S907': "236'-0", 'N1007': "233'-0", 'S1007': "234'-1",
    # interior: west (grade El 239) and east (over the PATH, grade 243 / 242'-8")
    '500': "239'-0", '509': "236'-0", '1100': "239'-0", '1101': "239'-0", '1102': "239'-0", '1103': "239'-0", '1104': "239'-0",
    '1105': "239'-0", '1106': "239'-6", '1107': "239'-6", '1108': "239'-0", '1109': "239'-0",
    '1000': "242'-1", '1200': "242'-1", '1201': "242'-1", '1202': "242'-0", '1203': "242'-0", '1204': "242'-0", '1205': "242'-0",
    '1206': "241'-11", '1207': "241'-10", '1208': "242'-1", '1300': "242'-1", '1301': "242'-1", '1308': "241'-11", '1405': "242'-0",
    '1406': "233'-6", '1407': "233'-5", '1408': "239'-0",
}
JOINED = [['504', '505'], ['604', '605'], ['904', '905'], ['1004', '1005'], ['701', '801'], ['702', '802'], ['703', '803'],
          ['705', '804'], ['706', '805'], ['708', '807'], ['508', 'N507'], ['506', 'S507'], ['S707', 'S806'], ['1006', 'S1007']]
# the posts' pits, measured on R-74 (ft from the post, the world's -x / +x / -z / +z: across the row / along it);
# values the scan took from a crossing line (<= 1.0) replaced by the drawn outline's
POST_PIT = {'S507': (4.76, 5.24, 2.08, None), 'N507': (5.32, 5.48, None, 2.72), 'S607': (3.08, 3.40, 1.84, 1.50), 'N607': (3.68, 4.12, 3.96, 1.44),
            'S707': (4.32, 4.92, 1.20, 2.68), 'N707': (3.40, 3.00, 2.76, 1.92), 'S806': (5.44, 3.20, 1.20, 2.72), 'N806': (3.00, 3.28, 2.16, 2.00),
            'S907': (3.12, 3.36, 2.52, 1.50), 'N907': (3.72, 4.12, 2.52, 1.12), 'S1007': (6.44, 6.60, 2.48, None), 'N1007': (5.60, 5.92, 5.24, 2.20)}
# a post's plate (detail 602A, not in hand): the post's outline + 8" all round, 6" thick, on 3" of grout (ASSUMED)
POST_PL = dict(m=8 * IN, t=6 * IN, grout=3 * IN)

def part_from_A(c, x, z, dtop=0.0):
    q, _ = apart[c]; ax, az = apos[c]
    return dict(col=c, x0=x + q['x0'] - ax, z0=z + q['z0'] - az, x1=x + q['x1'] - ax, z1=z + q['z1'] - az, top=round((q['top'] + dtop) * 12) / 12)

parts = {}
cores = [q['id'] for q in KB['core'] if ON_BASE(q['id'])]
for c in cores + ['607', '907']:
    x, z = bpos[c]; p = part_from_A(c, x, z)
    if c in ('703', '803', '704'):
        # Tower B's 703 / 803 / 704 stand at El 241 (no pit): the footing's top below a plate at El 241 as 602's (grout 3 1/4")
        pl = aplate[c]; p['top'] = round((241 - pl['t'] - 3.25 * IN) * 12) / 12
    parts[c] = p
for q in KB['interior']:
    c = q['id']; x, z = bpos[c]; d = 2.0 if abs(base[c] - 243) < 0.01 else 0.0
    src = c if c in apart else '1100'
    if c in apart: parts[c] = part_from_A(c, x, z, d)
    else:
        qa, _ = apart['1100']; s = 2.0   # R-74 draws them about 4'-0" square: ASSUMED 4'-0"
        parts[c] = dict(col=c, x0=x - s, z0=z - s, x1=x + s, z1=z + s, top=round((qa['top'] + d) * 12) / 12)
        notes.append(f'{c}: no Tower A counterpart: footing 4\'-0" square (R-74 scaled), top as 1100\'s + {d:.0f} ft')
for c, P in posts.items():
    x, z = P['x'], P['z']
    wxm, wxp, wzm, wzp = POST_PIT[c]   # world -x, +x, -z, +z
    # world x = cx + zA: zA extents = world x extents; world z = cz - xA: xA- = world +z, xA+ = world -z
    top = round((241 - POST_PL['t'] - POST_PL['grout']) * 12) / 12
    parts[c] = dict(col=c, x0=x - (wzp if wzp is not None else 0), x1=x + (wzm if wzm is not None else 0), z0=z - wxm, z1=z + wxp, top=top)
# the posts joined to a column's pit run to it (along the row, Tower A's x)
for a, b in JOINED:
    for P, Q in ((parts[a], parts[b]), (parts[b], parts[a])):
        if P['col'] in posts and Q['col'] not in posts:
            if (Q['x0'] + Q['x1']) / 2 < (P['x0'] + P['x1']) / 2: P['x0'] = Q['x1']
            else: P['x1'] = Q['x0']
# a post's pit holds its plate with 3" to spare (the plate is ASSUMED, the pit measured)
for c, P in posts.items():
    B, D = P['P']['B'] * IN, P['P']['D'] * IN; q = parts[c]
    hx, hz = B / 2 + POST_PL['m'] + 0.25, D / 2 + POST_PL['m'] + 0.25
    q['x0'] = min(q['x0'], P['x'] - hx); q['x1'] = max(q['x1'], P['x'] + hx); q['z0'] = min(q['z0'], P['z'] - hz); q['z1'] = max(q['z1'], P['z'] + hz)
pits = []
for grp in JOINED + [[c] for c in parts if not any(c in g for g in JOINED)]:
    ps = [parts[c] for c in grp]
    bot = fi(BOT[grp[0]] + '"')
    lo = min(p['top'] for p in ps)
    if bot > lo - 1.0 + 1e-6:
        notes.append(f'pit {"/".join(grp)}: R-74 bottom El {bot:.3f} leaves {round((lo - bot) * 12)}" under the footing\'s top {lo:.3f}: taken 1\'-0" down (SA-1 minimum)')
        bot = lo - 1.0
    pits.append(dict(cols=grp, x0=min(p['x0'] for p in ps), z0=min(p['z0'] for p in ps), x1=max(p['x1'] for p in ps), z1=max(p['z1'] for p in ps),
                     bottom=bot, parts=ps, src=f'R-74 (Tower B): pit for {", ".join(grp)}, bottom El {bot:.3f} ({BOT[grp[0]]}" on R-74); footing size and top: '
                     + ', '.join(f'{p["col"]} {"Tower A" if p["col"] in apart else "R-74"}' for p in ps)))
# overlaps between pits (R-74's separate pits that our sizes make touch): report
for i, a in enumerate(pits):
    for b in pits[i + 1:]:
        if min(a['x1'], b['x1']) - max(a['x0'], b['x0']) > 0.01 and min(a['z1'], b['z1']) - max(a['z0'], b['z0']) > 0.01:
            print('pits overlap:', a['cols'], b['cols'])

# ---------------------------------------------------------------- plates, grillages, anchors (Tower A's, set on Tower B's columns)
def moved(o, x, z, ax, az, dtop=0.0):
    o = json.loads(json.dumps(o)); o['x'] = x; o['z'] = z
    if 'top' in o: o['top'] += dtop
    if 'X' in o: o['X']['top'] += dtop
    return o
plates, grills, anchors = [], [], []
for c, (x, z) in bpos.items():
    if c in TRUSS_CARRIED or not ON_BASE(c): continue
    d = 2.0 if abs(base[c] - 243) < 0.01 else 0.0
    src = c if (c in aplate or c in agrill) else ('1100' if c[:2] in ('13', '14') else None)
    if src is None: continue
    ax, az = apos[src]
    if src in aplate:
        p = moved(aplate[src], x, z, ax, az, d); p['col'] = c
        if c in ('703', '803', '704'):
            p.pop('X', None); p['top'] = 241.0
        p['src'] = f'Tower A\'s {src} (ASSUMED for Tower B, the user): ' + p['src']
        plates.append(p)
    if src in agrill and c not in ('507', '1007', '707', '806'):
        g = moved(agrill[src], x, z, ax, az, d); g['col'] = c; g['src'] = f'Tower A\'s {src} (ASSUMED for Tower B): ' + g['src']; grills.append(g)
    if src in aanch:
        a = json.loads(json.dumps(aanch[src])); a['col'] = c
        a['pts'] = [[px - ax + x, pz - az + z] for px, pz in a['pts']]; a['top'] += d
        if c in ('703', '803', '704'): a['top'] = 241.0
        a['src'] = f'Tower A\'s {src} (ASSUMED for Tower B): ' + a['src']; anchors.append(a)
for c, P in posts.items():
    B, D = P['P']['B'] * IN, P['P']['D'] * IN
    plates.append(dict(col=c, x=P['x'], z=P['z'], sx=B + 2 * POST_PL['m'], sz=D + 2 * POST_PL['m'], t=POST_PL['t'], top=241.0, kind='post',
                       src=f'Book 3 (3-B3, 3-B1-49): truss {P["truss"]} post {c} ({P["P"]["B"]:.0f}" x {P["P"]["D"]:.0f}") on base plate 602A at El 241 (detail not in hand: the post + 8" all round, 6" thick, 3" grout, ASSUMED)'))
# the grillages that stood under columns Tower B does not set on the ground (507 / 1007 / 707 / 806: on the trusses) are left out
print(len(plates), 'plates,', len(grills), 'grillages,', len(anchors), 'anchor groups')

# ---------------------------------------------------------------- the strip footing (R-74): stretches by column, gaps under the trusses
STRETCH = {
    100: [(range(101, 113), "236'-7"), (range(115, 134), "237'-8"), (range(136, 140), "232'-5"), (range(148, 152), "232'-3"), (range(154, 160), "236'-5")],
    200: [(range(201, 210), "236'-5"), (range(212, 225), "237'-10"), (range(227, 228), "234'-0"), (range(236, 243), "234'-0"), (range(248, 249), "234'-0"), (range(254, 260), "237'-7")],
    300: [(range(301, 307), "237'-7"), (range(309, 313), "233'-5"), (range(321, 322), "233'-6"), (range(324, 346), "237'-8"), (range(348, 360), "236'-8")],
    400: [(range(401, 407), "236'-8"), (range(412, 419), "236'-9"), (range(421, 425), "234'-0"), (range(433, 434), "234'-0"), (range(436, 449), "237'-9"), (range(451, 460), "236'-7")],
}
TOP = {100: 239 + 8 / 12, 300: 239 + 8 / 12, 200: 239 + 10 / 12, 400: 239 + 10 / 12}
strip = []
def along(c):   # walls 100 / 300 run along x, 200 / 400 along z (Tower A's frame)
    x, z = bpos[c]; w = int(c) // 100 * 100
    return x if w in (100, 300) else z
ends = {}
for w, rows in STRETCH.items():
    ids = sorted([c for c in bpos if len(c) == 3 and c.isdigit() and int(c) // 100 * 100 == w], key=along)
    s = [along(c) for c in ids]
    for rg, b in rows:
        mine = [i for i, c in enumerate(ids) if int(c) in rg]
        i0, i1 = min(mine), max(mine)
        a0 = -I if i0 == 0 else (s[i0 - 1] + s[i0]) / 2
        a1 = I if i1 == len(ids) - 1 else (s[i1] + s[i1 + 1]) / 2
        a0, a1 = max(a0, -I), min(a1, I)
        wl = {100: -R, 300: R, 200: R, 400: -R}[w]
        if w in (100, 300): r = dict(x0=a0, x1=a1, z0=wl - H, z1=wl + H)
        else: r = dict(x0=wl - H, x1=wl + H, z0=a0, z1=a1)
        r.update(bottom=fi(b + '"'), top=TOP[w], src=f'R-74 (Tower B) wall {w}: columns {ids[i0]} .. {ids[i1]}, bottom El {b}"; 9\'-8" wide about the column line and its top as Tower A\'s (R-73: 239\'-8" / 239\'-10")')
        strip.append(r)
        if i0 == 0: ends[(w, 0)] = r['bottom']
        if i1 == len(ids) - 1: ends[(w, 1)] = r['bottom']
# the corner squares (all four chamfered on R-74), their bottoms the 100 / 300 wall's stretch's
for sx in (-1, 1):
    for sz in (-1, 1):
        w = 100 if sz < 0 else 300
        b = ends[(w, 0 if sx < 0 else 1)]
        strip.append(dict(x0=min(sx * I, sx * O), x1=max(sx * I, sx * O), z0=min(sz * I, sz * O), z1=max(sz * I, sz * O), bottom=b, top=TOP[200],
                          src=f'R-74 (Tower B): the corner\'s square of the strip, chamfered (all four corners on R-74), bottom as wall {w}\'s'))
CHAMFER = {'NW': [-1, -1], 'NE': [1, -1], 'SW': [-1, 1], 'SE': [1, 1]}

# ---------------------------------------------------------------- the east half and the pilaster wall
# its east face: the straight part 3'-3" east of the 800 row (R-74), from A-B-8's knees (6'-0" past 807; at 801) to the perimeter
z800 = bpos['801'][1]; ze = z800 + 3.25
kS, kN = -67.34, 73.08
sS, sN = 0.286, -0.278     # dz / dx of the angled parts (A-B-8, scaled)
east = [[-I, round(ze + sS * (-I - kS), 4)], [kS, ze], [kN, ze], [I, round(ze + sN * (I - kN), 4)]]
RETWALL = dict(east=east, t=8 * IN, top=246.5, foot_w=3.0, foot_t=8 * IN, foot_top=241.5,
               src="8-AB4-6.1 section A-A (Tower B's pilaster wall): 8\" concrete to El 246'-6\", 3'-0\" x 8\" footing under the slab (top El 241'-6\"); "
                   "A-B-8: along the 800 row's east faces, 6'-0\" past 807, angled to the perimeter (scaled); R-74: its east face 3'-3\" east of the 800 line")
EASTSIDE = dict(poly=[[-I, east[0][1]]] + [list(p) for p in east[1:3]] + [[I, east[3][1]], [I, I], [-I, I]], grade=243.0,
                src='R-74: general excavation grade El 243\'-0" (242\'-8" in parts) east of the line 3\'-3" east of the 800 row: the PATH side (the user: ballast; '
                    'no backfill, filter stone or slab built there)')

# ---------------------------------------------------------------- v2.1.4: the FE 50 pit, the condensate pit and its trench, the pipe
# posts, the east half's wall footings, the rock anchors (Tower A's frame; the sheets' H / V: x = 103.7 - H, z = 103.7 - V)
REF = 103.7
HV = lambda H, V: (round(REF - fi(H + '"'), 4), round(REF - fi(V + '"'), 4))
# 8-AB4-4.2 detail B, 8-AB4-4.3 sections D-D .. H-H: Tower B's elevator pit (FE 50) is not sunk: its floor is a 1'-0" slab at El 242'-0"
# on the filter stone ("Pit El 242'-0"", "1'-0" thick slab @ El 242'-0""), its walls stand on it (keyed, E-E / F-F) to El 253'-0" (the
# PATH side's slab SCB-2 at the top, G-G; the track support slab against the south wall, H-H).  Inside faces as Tower A's (116'-9",
# 107'-3", 107'-0" stepped to 106'-4" from 109'-3" round 704, 97'-1"); walls N 1'-2" (to 108'-2"), S 1'-0" (96'-1"), W / E 8"; 703's and
# 803's casings in the west wall (118'-5 1/2" .. 116'-8 1/2"; 110'-2" .. 106'-10" and 99'-8 1/2" .. 96'-1"); beam pockets 7 1/2" deep,
# 5'-6" long ending at 109'-9", in the N and S walls (2'-6" high from the floor: F-F, scaled).  No sump drawn (detail B).
(ix0, iz0), (ix1, iz1) = HV("116'-9", "107'-0"), HV("107'-3", "97'-1")
(cx0, _), (cx1, _) = HV("118'-5 1/2", "0"), HV("116'-8 1/2", "0")
c703 = [cx0, HV("0", "110'-2")[1], cx1, HV("0", "106'-10")[1]]
c803 = [cx0, HV("0", "99'-8 1/2")[1], cx1, HV("0", "96'-1")[1]]
WALLS = dict(N=fi("1'-2\""), S=1.0, W=8 * IN, E=8 * IN)
px0, px1 = HV("115'-3", "0")[0], HV("109'-9", "0")[0]
ELEVPIT = dict(kind='B', inner=[ix0, iz0, ix1, iz1], wall=8 * IN, walls=WALLS,
               notch=[HV("109'-3", "0")[0], iz0, ix1, HV("0", "106'-4")[1]],
               box=[cx0, c703[1], round(ix1 + WALLS['E'], 4), round(iz1 + WALLS['S'], 4)],
               casings={'703': c703, '803': c803}, floor_top=242.0, floor_t=1.0, top=253.0,
               pockets=[dict(r=[px0, iz0 - fi("0'-7 1/2\""), px1, iz0], top=244.5), dict(r=[px0, iz1, px1, iz1 + fi("0'-7 1/2\"")], top=244.5)],
               src='8-AB4-4.2 detail B (Elevator Pit - Tower B), 8-AB4-4.3 sections D-D .. H-H: the FE 50 pit for 703 / 704 / 803')
assert abs(ELEVPIT['box'][3] - HV("0", "96'-1")[1]) < 1e-3
# R-74: "Condensate Pit (El 235'-5")", 14'-9" x 10'-10" outside, 7'-2" east of 1108's line, its north edge 6'-6" north of 1108's; A-B-8
# (Sub-level 5): "Cond. Pump Pit", long side east-west, the "Condensate Pipe Trench" (2'-0" x 2'-0" deep, bottom El 240'-0") out of its
# south face and east toward 508 (scaled, registered on 6 columns, 0.25 ft).  8-AB4-3.1 detail A as Tower A's (inside 12'-9" x
# 8'-10", 1'-0" walls and floor, floor El 236'-5"): here turned with the pit (its long side across Tower A's x).  The trench leaves 3'-11"
# from the east end (detail A: 3'-11" / 2'-8" / 6'-2"); the sump (1'-2" deep, for location see Arch.) on the far face at that end, as
# detail A draws it (ASSUMED).
X1108, Z1108 = [q for q in KB['interior'] if q['id'] == '1108'][0]['x'], [q for q in KB['interior'] if q['id'] == '1108'][0]['z']
wx0, wx1 = X1108 + fi("7'-2\""), X1108 + fi("7'-2\"") + fi("14'-9\"")
wz0 = Z1108 - fi("6'-6\""); wz1 = wz0 + fi("10'-10\"")
ax0, az0 = toA(wx1, wz1); ax1, az1 = toA(wx0, wz0)          # the outside in Tower A's frame
ox0, oz0, ox1, oz1 = min(ax0, ax1), min(az0, az1), max(ax0, ax1), max(az0, az1)
cin = [round(ox0 + 1, 3), round(oz0 + 1, 3), round(ox1 - 1, 3), round(oz1 - 1, 3)]
t_at = round(cin[3] - fi("3'-11\"") - fi("2'-8\"") / 2, 3)
CONDPITS = [dict(inner=cin, wall=1.0, floor_top=242 - fi("5'-7\""), floor_t=1.0, side='W', trench_x=t_at, sump=dict(a=fi("2'-2\""), depth=fi("1'-2\""), floor=0.5, corner=[1, 1]),
                 src='R-74 (Condensate Pit, El 235\'-5", 14\'-9" x 10\'-10"), A-B-8 (Cond. Pump Pit), 8-AB4-3.1 detail A / 3.2 B-B (as Tower A\'s)')]
# the trench (A-B-8, scaled): from the pit's south face (Tower A's west) 3'-6" out, then east 10'-8" to its riser near 508
tz = toA(0, 274.9)[0]; tx_end = toA(166.5, 0)[1]     # its dead end short of 508's encasement
TRENCHES = [dict(path=[(cin[0], t_at), (round(tz, 3), t_at), (round(tz, 3), round(tx_end, 3))], src='A-B-8: the condensate pipe trench, out of the pit\'s south face and east to 508\'s encasement (scaled)')]
TRENCH = dict(inner_w=2.0, depth=2.0, wall=0.5, floor=0.5)
# R-74's P.P. (pipe posts): 18 squares found on it (template match, 0.25 ft), each pier's bottom its figure; the piers, grout, plates
# and bolts as Tower A's (8-AB4-2.3 E-E; ASSUMED for Tower B); the one on the PATH side (El 240'-11") with its plate at the east
# encasements' floor level, El 245'-0" (8-AB4-2.7, ASSUMED)
PPW = [(177.99, 239.14), (184.35, 239.17), (184.41, 249.92), (158.62, 247.52), (162.29, 277.91), (162.31, 297.02), (162.36, 307.05),
       (162.39, 327.2), (159.41, 342.11), (159.44, 362.02), (159.48, 382.72), (121.47, 388.17), (140.71, 394.04), (159.47, 394.11),
       (160.75, 407.08), (121.48, 412.61), (160.86, 426.99), (121.65, 430.77)]
PIPEPOSTS = [dict(x=round(toA(x, z)[0], 3), z=round(toA(x, z)[1], 3)) for x, z in PPW]
ex_, ez_ = toA(257.87, 322.51)
PIPEPOSTS.append(dict(x=round(ex_, 3), z=round(ez_, 3), bottom=fi("240'-11\""), top=245.0))
PP = dict(A['pp']); PP['src'] = 'R-74 P.P. (Tower B); 8-AB4-2.3 E-E as Tower A\'s'
# R-73 (Tower A's rock anchors; the user v2.1.4: "mimic tower 1", no sheet for Tower B): the same columns, Tower B's positions
ROCK = []
for r in A['rock']:
    if r['col'] in TRUSS_CARRIED or r['col'] not in bpos: continue
    q = dict(r); q['x'], q['z'] = bpos[r['col']]; q['src'] = 'Tower A\'s (R-73) for Tower B, the user v2.1.4 ("mimic tower 1"): ' + r['src']; ROCK.append(q)
# R-74's hatched bands on the PATH side: rock trenches 2'-6" wide (drawn 2'-5", ASSUMED 2'-6") for the footings of its 8" walls
# (8-AB4-6.2 section D-D: the footing's top El 242'-0", 8" min., on sound bearing; the walls to El 250'-0" come with the B6 level).
# World lines (measured on R-74: band centres to 0.05 ft): ('h' = along world x at world z; 'v' = along world z at world x), bottom.
WE = lambda zA: None
xv = 269.62                 # the band between the 1000 and 1200 rows (world x)
BANDS = [('h', 246.92, 'v', 'I', "241'-0"), ('h', 261.75, 'wall', 'I', "241'-0"), ('h', 293.09, 'v', 'I', "241'-0"),
         ('h', 319.77, 228.0, 'v', "240'-8"), ('h', 322.34, 'v', 'I', "241'-0"), ('h', 351.04, 227.6, 'v', "240'-8"),
         ('h', 352.09, 'v', 'I', "240'-8"), ('h', 371.68, 228.5, 'v', "240'-8"), ('h', 382.23, 'v', 'I', "240'-8"),
         ('h', 422.16, 'wall', 'I', "241'-0")]
BW = 2.5
def wall_z(xA):    # the pilaster wall's east face (Tower A's z) at Tower A's x
    for (xa, za), (xb, zb) in zip(east, east[1:]):
        if min(xa, xb) - 1e-6 <= xA <= max(xa, xb) + 1e-6: return za + (zb - za) * (xA - xa) / (xb - xa)
    raise ValueError(xA)
EWF = []
for o, zc, a, b, el in BANDS:
    xa0, xa1 = toA(0, zc + BW / 2)[0], toA(0, zc - BW / 2)[0]       # Tower A's x range
    # (a number: the west end measured on R-74, world x: those along the 800 row start past its pits)
    lo = a - CX if isinstance(a, float) else {'wall': max(wall_z(xa0), wall_z(xa1)), 'v': xv + BW / 2 - CX}[a]
    hi = {'v': xv - BW / 2 - CX, 'I': I}[b]
    bot = fi(el + '"'); top = 242.0
    EWF.append(dict(x0=round(xa0, 3), z0=round(lo, 3), x1=round(xa1, 3), z1=round(hi, 3), bottom=bot, top=top, el=el))
# the band at world x 269.6 (Tower A's z), from the north band to the south one, between the bands that cross it; its bottom by part
# (R-74: El 241'-0" north of the 261.75 band, 241'-8" to the 322 band, 240'-8" south)
crossing = sorted([e for e in EWF if e['z0'] < xv - CX < e['z1']], key=lambda e: e['x0'])
north, south = [e for e in EWF if abs(e['x0'] - toA(0, 246.92 + BW / 2)[0]) < 1e-3][0], [e for e in EWF if abs(e['x0'] - toA(0, 422.16 + BW / 2)[0]) < 1e-3][0]
xs = [south['x0'], north['x1']]
cuts = sorted(set([south['x0']] + [c for e in crossing for c in (e['x0'], e['x1'])] + [north['x1']]))
for a, b in zip(cuts, cuts[1:]):
    if any(e['x0'] - 1e-6 <= a and b <= e['x1'] + 1e-6 for e in crossing): continue
    zc = CZ - (a + b) / 2      # world z of the piece's middle
    # R-74: El 241'-0" north of the 261.75 band, 241'-8" from it to about the 322 band, 240'-8" south: one bottom, 240'-8", from
    # the 261.75 band south (241'-8" would leave 4" of footing under El 242; a step mid-run left a sliver of rock)
    el = "241'-0" if zc < 261.75 else "240'-8"
    EWF.append(dict(x0=round(a, 3), z0=round(xv - BW / 2 - CX, 3), x1=round(b, 3), z1=round(xv + BW / 2 - CX, 3), bottom=fi(el + '"'), top=242.0, el=el))
for e in EWF:
    if e['bottom'] > e['top'] - 8 * IN + 1e-6:
        notes.append(f'east wall footing at x {e["x0"]:.1f} .. {e["x1"]:.1f}: R-74 bottom El {e["el"]}" leaves less than 8" (D-D min.) under El 242: taken to El 241\'-4"')
        e['bottom'] = e['top'] - 8 * IN
    e['src'] = (f'R-74 (Tower B): the PATH side\'s hatched rock trench, bottom El {e["el"]}" (2\'-6" wide ASSUMED, drawn 2\'-5"); '
                '8-AB4-6.2 section D-D: the 8" wall\'s footing, top El 242\'-0" (the wall above comes with the B6 level)')
    del e['el']
# Tower B's grade beam (architectural): 8-AB4-2.3 D-D (Tower A's, El 242) on the west; on the PATH side 8-AB4-2.4 F-F: top El 243'-6",
# cast against the rock across the strip's trench, a 3'-2" upstand (1'-7" each side of the steel) to El 246'-0"; between them on the
# 200 / 400 walls 8-AB4-2.6 K1 .. K3: sloping from 243'-6" to 242'-0" ("varies, see plan" (SCB-1, not in hand): 10'-0" ASSUMED) west
# of where the pilaster wall meets the wall
GRADEBEAM = dict(east_top=243.5, up_half=fi("1'-7\""), up_top=246.0, slope_len=10.0, z_end={'N': east[3][1], 'S': east[0][1]},
                 src_east='8-AB4-2.4 section F-F (the PATH side): the grade beam, top El 243\'-6", against the rock, an upstand 1\'-7" each side of the steel to El 246\'-0"',
                 src_slope='8-AB4-2.6 sections K1 - K3 (transition between K1-K1 and D-D): its top sloping from El 243\'-6" to 242\'-0" over 10\'-0" (ASSUMED; "see plan")')
print(len(EWF), 'east wall footing pieces;', len(PIPEPOSTS), 'pipe posts;', len(ROCK), 'rock anchors')

# plan coordinates to 1/1000 ft: edges meant to meet are equal, others at least 1/1000 apart (the builder's grids merge closer lines)
r3 = lambda v: round(v, 3)
for p in pits:
    for k in ('x0', 'z0', 'x1', 'z1'): p[k] = r3(p[k])
    for q in p['parts']:
        for k in ('x0', 'z0', 'x1', 'z1'): q[k] = r3(q[k])
for q in strip:
    for k in ('x0', 'z0', 'x1', 'z1'): q[k] = r3(q[k])
out = dict(source=__doc__.strip().splitlines()[0], frame='Tower A\'s frame, turned a quarter to Tower B (src/world/frame.ts)', tower='B',
           shapes=A['shapes'], ref=R, half=H, webs={q['id']: KB['wf'][q['pieces'][0]['shape']]['tw'] for q in KB['interior']},
           chamfer=CHAMFER, excavation=239.0, pits=pits, strip=strip, plates=plates, grillages=grills, anchors=anchors,
           retwall=RETWALL, eastside=EASTSIDE, elevpit=ELEVPIT, condpits=CONDPITS, trenches=TRENCHES, trench=TRENCH, pp=PP,
           pipeposts=PIPEPOSTS, rock=ROCK, ewf=EWF, gradebeam=GRADEBEAM, notes=notes)
json.dump(out, open(f'{ROOT}/data/tower_b/foundations.json', 'w'), indent=1)
for n in notes: print(' ', n)
print(f'{len(pits)} pits ({sum(len(p["cols"]) for p in pits)} footings), {len(strip)} strip pieces')
