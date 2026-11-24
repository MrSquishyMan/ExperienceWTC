# ---------------------------------------------------------------------------------------------------------------
# furnish82.py -> data/furn_f82.json: the 2001 fit-out furniture on 82 (the user, 2026-11-13: 82 only; "BE EXTREMELY AWARE OF WHERE
# YOU PLACE IT. not in doorways, not in hallway sections, keep it room-specific/accurate"; chairs face desks, sittable, solid).
#
# Rooms as E-082-4 labels them (f82_plan ROOMS): offices, conference rooms, the computer room, the model shop, files, storage; the
# open office areas (the plan's OPEN OFFICE AREA / THE PORT AUTHORITY OF NY & NJ / NEW YORK CITY TRANSIT AUTHORITY) in 8' x 8'
# workstations, two rows back to back, 5' aisles, a 4' aisle along the glass; the two RECEPTIONs a desk and waiting seats.
#
# Every item is checked here before it is kept (a failing workstation is dropped, a failing room item is an error):
#   - its footprint clear of every wall, mass, column and the glass line (+1.4' convector / sill zone), the corner chamfers
#   - clear of every door's opening and swing, both sides (the leaf's width + 1.5' out, the opening + 0.6' along the wall)
#   - not in a public corridor, a core room, a toilet room, a stair, a lobby, a closet that is not a tenant room
#   - nothing tall (over 3') within 3' in front of a wall device (pull stations, FA / power panels, the warden phone)
#   - not overlapping another item (a chair may tuck under its own desk's edge only)
#   - then a walk test: from the core corridor a player (radius 0.75' + 0.25') reaches both sides of every door, every chair's
#     front, every wall device
# Items: [kind, x, z, ry, params] -- the item's front faces local +z, turned by ry (world = x + lx cos ry + lz sin ry,
# z - lx sin ry + lz cos ry).  A chair's sitter faces its front.
# ---------------------------------------------------------------------------------------------------------------
import json, math, os, sys
D = os.path.dirname(os.path.abspath(__file__)) + '/..'
F = json.load(open(D + '/data/f82.json')); FIRE = json.load(open(D + '/data/fire.json'))['82']
WH = 102.03; PITCH = 40 / 12; QC = 29 * PITCH + 1.0; SILLF = 1.37; K = WH + QC - SILLF
PI = math.pi
ITEMS = []; FOOT = []; PROB = []; SEATS = []

# ---- footprints (local rect x0, z0, x1, z1 and height) of each kind -- the JS (src/25_furn.js) builds to these
def fp(kind, p):
    w = p.get('w'); l = p.get('l')
    return {
        'desk': lambda: (-p.get('w', 6) / 2, -1.25, p.get('w', 6) / 2, 1.25, 2.5),
        'ret': lambda: (-.85, -1.75, .85, 1.75, 2.5),
        'credenza': lambda: (-p.get('w', 6) / 2, -.85, p.get('w', 6) / 2, .85, 2.45),
        'bookcase': lambda: (-1.5, -.55, 1.5, .55, 6.0),
        'lateral': lambda: (-1.5, -.8, 1.5, .8, 1.15 * p.get('n', 2) + .1),
        'chair': lambda: (-1.0, -1.0, 1.0, 1.0, 3.6),
        'ctable': lambda: (-p['l'] / 2, -p['w'] / 2, p['l'] / 2, p['w'] / 2, 2.5),
        'rtable': lambda: (-p.get('r', 1.75), -p.get('r', 1.75), p.get('r', 1.75), p.get('r', 1.75), 2.5),
        'cube': lambda: (-4.0, -4.0, 4.0, 4.0, 5.2),
        'recdesk': lambda: (-4.5, -1.6, 4.5, 1.6, 3.7),
        'sofa': lambda: (-3.5, -1.4, 3.5, 1.4, 2.7),
        'ctab2': lambda: (-2.0, -1.1, 2.0, 1.1, 1.5),
        'endtable': lambda: (-1.0, -1.0, 1.0, 1.0, 1.9),
        'rack': lambda: (-1.0, -1.75, 1.0, 1.75, 6.6),
        'console': lambda: (-p.get('w', 8) / 2, -1.25, p.get('w', 8) / 2, 1.25, 2.6),
        'printer': lambda: (-2.0, -1.3, 2.0, 1.3, 3.4),
        'shelf': lambda: (-p.get('w', 3) / 2, -.65, p.get('w', 3) / 2, .65, 7.0),
        'bench': lambda: (-p.get('w', 8) / 2, -1.5, p.get('w', 8) / 2, 1.5, 3.1),
        'modeltable': lambda: (-p.get('w', 8) / 2, -p.get('d', 4) / 2, p.get('w', 8) / 2, p.get('d', 4) / 2, 4.5),
        'toolcab': lambda: (-1.4, -.95, 1.4, .95, 4.6),
        'tablesaw': lambda: (-1.6, -1.4, 1.6, 1.4, 3.0),
        'whiteboard': lambda: (-p.get('w', 6) / 2, -.05, p.get('w', 6) / 2, .3, 7.0),
    }[kind]()

def solids(kind, p):       # the parts a player walks into (the JS colliders): the footprint, except a workstation (its panels and work surfaces)
    if kind == 'cube':
        S = [(-4.0, -4.0, -3.82, 4.0), (-3.82, -3.82, 3.82, -1.3), (-3.82, -1.3, -1.3, 3.7)]
        if not p.get('nb'): S.append((-3.82, -4.0, 4.0, -3.82))
        if p.get('end'): S.append((3.82, -4.0, 4.0, 4.0))
        return S
    r = fp(kind, p); return [r[:4]]
def toW(x, z, ry, lx, lz): return (x + lx * math.cos(ry) + lz * math.sin(ry), z - lx * math.sin(ry) + lz * math.cos(ry))
def corners(x, z, ry, r): return [toW(x, z, ry, a, b) for a, b in ((r[0], r[1]), (r[2], r[1]), (r[2], r[3]), (r[0], r[3]))]

# ---- the floor's obstacles (axis rects x0, z0, x1, z1)
WALLS = []
for w in F['walls']:
    (ax, az), (bx, bz) = w['a'], w['b']; t = w['t'] / 2
    WALLS.append((min(ax, bx) - (t if ax == bx else 0), min(az, bz) - (t if az == bz else 0), max(ax, bx) + (t if ax == bx else 0), max(az, bz) + (t if az == bz else 0)))
MASSES = [(m['x0'], m['z0'], m['x1'], m['z1']) for m in F['masses']]
DOORS = []          # (x0, z0, x1, z1) keep-clear rect, centre, normal, width
for w in F['walls']:
    (ax, az), (bx, bz) = w['a'], w['b']; L = math.hypot(bx - ax, bz - az); ux, uz = (bx - ax) / L, (bz - az) / L
    for o in w['ops']:
        if o['type'] not in ('door', 'pair'): continue
        cx, cz = ax + ux * o['c'], az + uz * o['c']; hw = o['w'] / 2; out = (o['w'] if o['type'] == 'door' else o['w'] / 2) + 1.5
        if abs(uz) < .5: DOORS.append(((cx - hw - .6, cz - out, cx + hw + .6, cz + out), (cx, cz), (0, 1), o['w']))
        else: DOORS.append(((cx - out, cz - hw - .6, cx + out, cz + hw + .6), (cx, cz), (1, 0), o['w']))
NOGO = [tuple(r) for r in F['public']]
for rm in F['rooms']:
    if rm['kind'] != 'tenant' and not rm['name'].startswith('storage 82'): NOGO += [tuple(r) for r in rm['rects']]
TENANT = {rm['name']: rm['rects'] for rm in F['rooms'] if rm['kind'] == 'tenant' or rm['name'].startswith('storage 82')}
DEV = [(x, z, nx, nz) for x, z, nx, nz, *_ in FIRE['pulls']] + [(x, z, nx, nz) for x, z, nx, nz in FIRE['warden']] + \
      [(x, z, nx, nz) for x, z, nx, nz, *_ in FIRE['panels']]
for p in F.get('panels', []):
    if isinstance(p, (list, tuple)) and len(p) >= 4: DEV.append(tuple(p[1:5]) if isinstance(p[0], str) else tuple(p[:4]))

def poly_rect(P, r):          # a convex quad vs an axis rect: separating axes
    xs = [p[0] for p in P]; zs = [p[1] for p in P]
    if max(xs) <= r[0] or min(xs) >= r[2] or max(zs) <= r[1] or min(zs) >= r[3]: return False
    R = [(r[0], r[1]), (r[2], r[1]), (r[2], r[3]), (r[0], r[3])]
    for i in range(4):
        ex, ez = P[(i + 1) % 4][0] - P[i][0], P[(i + 1) % 4][1] - P[i][1]; nx, nz = -ez, ex
        a = [nx * p[0] + nz * p[1] for p in P]; b = [nx * p[0] + nz * p[1] for p in R]
        if max(a) <= min(b) + 1e-9 or max(b) <= min(a) + 1e-9: return False
    return True
def poly_poly(A, B):
    for P_ in (A, B):
        for i in range(4):
            ex, ez = P_[(i + 1) % 4][0] - P_[i][0], P_[(i + 1) % 4][1] - P_[i][1]; nx, nz = -ez, ex
            a = [nx * p[0] + nz * p[1] for p in A]; b = [nx * p[0] + nz * p[1] for p in B]
            if max(a) <= min(b) + 1e-6 or max(b) <= min(a) + 1e-6: return False
    return True
def grow(r, m): return (r[0] - m, r[1] - m, r[2] + m, r[3] + m)

def check(kind, x, z, ry, p, room=None, tuck=None):
    r = fp(kind, p); P = corners(x, z, ry, r); h = r[4]; why = []
    if any(abs(px) > WH - 1.4 or abs(pz) > WH - 1.4 or abs(px) + abs(pz) > K - 1.0 for px, pz in P): why.append('glass')
    wall_ok = kind == 'whiteboard'
    for o in WALLS + MASSES:
        if not wall_ok and poly_rect(P, grow(o, -.01)): why.append('wall %s' % (o,)); break
    for d in DOORS:
        if poly_rect(P, d[0]): why.append('door at %.1f,%.1f' % d[1]); break
    for o in NOGO:
        if poly_rect(P, grow(o, -.05)): why.append('corridor / core %s' % (o,)); break
    if room:
        Rr = TENANT[room]
        if not all(any(Rr_[0] - .01 <= px <= Rr_[2] + .01 and Rr_[1] - .01 <= pz <= Rr_[3] + .01 for Rr_ in Rr) for px, pz in P): why.append('outside %s' % room)
    else:
        for nm, Rr in TENANT.items():
            if any(poly_rect(P, q) for q in Rr): why.append('in room ' + nm); break
    if h > 3:
        for dx, dz, nx, nz in DEV:
            if poly_rect(P, (min(dx, dx + nx * 3) - 1.2, min(dz, dz + nz * 3) - 1.2, max(dx, dx + nx * 3) + 1.2, max(dz, dz + nz * 3) + 1.2)): why.append('in front of a wall device'); break
    if kind == 'whiteboard':   # on a wall: its back face on a wall's face
        bx, bz = toW(x, z, ry, 0, -.12)
        if not any(o[0] <= bx <= o[2] and o[1] <= bz <= o[3] for o in WALLS): why.append('no wall behind the whiteboard')
    else:
        for i, (k2, Q, t2) in enumerate(FOOT):
            if k2 == 'whiteboard': continue
            if tuck is not None and i == tuck: continue
            if poly_poly(P, Q): why.append('overlaps item %d (%s)' % (i, k2)); break
    return why

def put(kind, x, z, ry, room=None, soft=False, tuck=None, **p):
    why = check(kind, x, z, ry, p, room, tuck)
    if why:
        if not soft: PROB.append('%s at %.1f,%.1f (%s): %s' % (kind, x, z, room or 'open', '; '.join(why)))
        return None
    ITEMS.append([kind, round(x, 3), round(z, 3), round(ry, 4), p]); FOOT.append((kind, corners(x, z, ry, fp(kind, p)), p)); return len(ITEMS) - 1
def face(x, z, tx, tz): return math.atan2(tx - x, tz - z)                  # ry turning local +z toward (tx, tz)
def chair(x, z, tx, tz, t='task', room=None, soft=False, tuck=None):
    i = put('chair', x, z, face(x, z, tx, tz), room, soft, tuck, t=t)
    return i

# ---- an office: desk (user side toward the room / door), exec chair, two guest chairs, credenza behind, bookcase, lateral file
#      ax: the side of the room the desk's user has his back to: 'N','S','E','W' (his back to that wall, facing the room)
def office(room, rect, back, depth=6.0, guests=2, extras=('credenza', 'bookcase', 'lateral'), w=6, along=0.0):
    x0, z0, x1, z1 = rect; cx, cz = (x0 + x1) / 2 + (along if back in 'NS' else 0), (z0 + z1) / 2 + (along if back in 'EW' else 0)
    ux, uz = {'N': (0, -1), 'S': (0, 1), 'W': (-1, 0), 'E': (1, 0)}[back]                  # toward the back wall
    bx, bz = {'N': (cx, z0), 'S': (cx, z1), 'W': (x0, cz), 'E': (x1, cz)}[back]
    ry = math.atan2(ux, uz)                                                                    # the desk's user side (+z) toward it
    off = lambda d: (bx - ux * d, bz - uz * d)
    if 'credenza' in extras:
        x, z = off(1.0); put('credenza', x, z, ry + PI, room, w=w)                              # its front toward the desk
    x, z = off(depth); di = put('desk', x, z, ry, room, w=w, pc=1, phone=1)
    if di is not None:
        cxs, czs = off(depth - 2.3); chair(cxs, czs, x, z, 'exec', room, tuck=di)
        sx, sz = (-uz, ux)                                                                      # along the desk
        for k in range(guests):
            g = (k - (guests - 1) / 2) * 2.8; gx, gz = off(depth + 3.1); chair(gx + sx * g, gz + sz * g, x + sx * g * .3, z + sz * g * .3, 'guest', room)
    return di

# =========================================================================================== the rooms
RECT = lambda n: TENANT[n][0]
# 8201: the NW corner office (18' x 25'): desk with the user's back to the west glass, facing east (door on the east wall at z -86)
office('office 8201', (-100.6, -100.6, -84.25, -76.9), 'W', extras=('credenza',), along=-2.0)
put('bookcase', -94.0, -77.5, PI, 'office 8201'); put('bookcase', -90.9, -77.5, PI, 'office 8201')
put('lateral', -86.5, -77.75, PI, 'office 8201', n=2)
put('rtable', -88.6, -98.2, 0, 'office 8201', r=1.75)
for a in (PI * .5, PI * 1.5): chair(-88.6 + math.sin(a) * 3.0, -98.2 + math.cos(a) * 3.0, -88.6, -98.2, 'guest', 'office 8201')
# 8202 (20' x 13.7', door on the south wall at x -65.9): back to the north glass
office('office 8202', (-83.75, -100.6, -64.2, -88.55), 'N', guests=1, along=-2.5)
put('lateral', -82.6, -91.0, PI / 2, 'office 8202', n=2)
# 8203 (10.5' x 20', door on the east wall at z -74.5): back to the west glass, the desk at the south end of the room
office('office 8203', (-100.6, -76.45, -91.78, -57.0), 'W', depth=4.0, guests=1, extras=(), along=4.5, w=5)                 # (10.5' wide: no credenza)
put('bookcase', -97.2, -57.6, PI, 'office 8203'); put('lateral', -93.4, -57.85, PI, 'office 8203', n=2)
# 8204 (13.5' x 15.5', door on the south wall at x 4.55): back to the north glass
office('office 8204', (-6.67, -100.6, 6.35, -86.75), 'N', along=-1.0, w=5.5)
put('bookcase', -5.95, -91.5, PI / 2, 'office 8204')
# 8209: the NE corner office (24.5' x 15.6', door on the west wall at z -88.5): back to the east glass
office('office 8209', (77.69, -100.6, 100.6, -86.64), 'E', along=0.0)
put('bookcase', 84.5, -87.2, PI, 'office 8209'); put('lateral', 88.0, -87.5, PI, 'office 8209', n=2)
put('rtable', 82.4, -96.4, 0, 'office 8209', r=1.75)
for a in (PI * .5, PI * 1.5): chair(82.4 + math.sin(a) * 3.0, -96.4 + math.cos(a) * 3.0, 82.4, -96.4, 'guest', 'office 8209')
# 8210 (14' x 16.7', pair doors on the west wall at z -53.4): back to the east glass
office('office 8210', (88.23, -66.24, 100.6, -50.03), 'E', guests=1, along=-2.8, w=5.5)
put('bookcase', 91.5, -65.6, 0, 'office 8210')
# 8212 (16' x 10.4', door on the west wall at z 16.7): back to the east wall (the core)
office('office 8212', (-83.37, 8.59, -67.63, 18.56), 'E', guests=1, along=-1.3, w=5.5)
put('lateral', -82.2, 10.6, PI / 2, 'office 8212', n=2)
# 8217 (the plan's OFFICE by the model shop, 18.5' x 16'): two desks, backs to the south and east walls
office('office 8217', (43.39, 27.13, 61.48, 42.82), 'E', guests=1, along=-3.0, w=5.5)
office('office 8217', (43.39, 27.13, 53.5, 42.82), 'S', guests=1, extras=('credenza',), along=1.5, w=5.5)
put('lateral', 53.0, 24.6, 0, 'office 8217', n=2)
# 8218 (14' x 12.6', door on the west wall at z 67.3): back to the east wall
office('office 8218', (15.91, 65.65, 29.4, 77.79), 'E', guests=1, along=1.6, w=5.5)
put('bookcase', 17.45, 77.2, PI, 'office 8218')
# 8220: the SE corner office (17' x 10.3', door on the north wall at x 85.6): back to the east glass, clear of the corner
office('office 8220', (83.82, 90.31, 100.6, 100.6), 'E', along=-1.8, w=5.5)

# ---- conference rooms: a table to the room, chairs round it (all facing the table), a whiteboard on the end wall, a credenza
def conference(room, rect, l, w, n_side, ends=(-1, 1), wb=None, cred=None, shift=0.0):
    x0, z0, x1, z1 = rect; along_ = (x1 - x0) >= (z1 - z0); cx, cz = (x0 + x1) / 2 + (shift if along_ else 0), (z0 + z1) / 2 + (0 if along_ else shift); along_x = (x1 - x0) >= (z1 - z0)
    ry = 0 if along_x else PI / 2; L, Wd = (l, w)
    ti = put('ctable', cx, cz, ry, room, l=L, w=Wd)
    if ti is None: return
    ux, uz = (1, 0) if along_x else (0, 1); vx, vz = -uz, ux
    for s in (-1, 1):
        for k in range(n_side):
            u = -L / 2 + L * (k + .5) / n_side
            chair(cx + ux * u + vx * s * (Wd / 2 + .5), cz + uz * u + vz * s * (Wd / 2 + .5), cx + ux * u, cz + uz * u, 'conf', room, tuck=ti)
        if s in ends: chair(cx + ux * s * (L / 2 + .55), cz + uz * s * (L / 2 + .55), cx, cz, 'conf', room, tuck=ti)
    if wb: put('whiteboard', wb[0], wb[1], wb[2], room, w=6)
    if cred: put('credenza', cred[0], cred[1], cred[2], room, w=cred[3] if len(cred) > 3 else 6)
conference('conference 8205', (-14.17, -70.36, -3.98, -54.48), 8.5, 3.4, 3, ends=(-1,), wb=(-9.1, -70.33, 0), shift=-1.2)    # (the door at the south end)
conference('conference 8207', (38.28, -70.32, 79.57, -43.53), 22.0, 6.0, 7, wb=(59.0, -43.52, PI), cred=(70.0, -69.4, 0, 6))
conference('conference 8211', (-62.0, 23.6, -35.79, 40.85), 14.0, 5.0, 5, wb=(-35.82, 32.2, -PI / 2), cred=(-55.0, 24.45, 0, 6))
conference('conference 8213', (-83.37, 19.02, -67.63, 28.62), 8.0, 3.5, 2, ends=(1,), wb=(-67.65, 23.8, -PI / 2), shift=1.0)    # (the door at the west end)
conference('conference 8214', (-83.37, 29.08, -67.63, 38.96), 8.0, 3.5, 2, ends=(1,), wb=(-67.65, 34.0, -PI / 2), shift=1.0)

# ---- computer room 8206 (35' x 27', doors on the north wall at x 35.8, the west wall at z -64.2): rows of racks, an operator's
#      console facing them, a line printer; the tenant FA panels on the west wall kept clear
for row, zr in enumerate((-64.0, -57.5)):
    for k in range(6):
        put('rack', 16.0 + k * 2.05, zr, 0, 'computer room 8206')
ci = put('console', 21.0, -51.0, 0, 'computer room 8206', w=10)
for k in range(3): chair(17.5 + k * 3.5, -48.4, 17.5 + k * 3.5, -51.0, 'task', 'computer room 8206', tuck=ci)
put('printer', 31.5, -62.0, -PI / 2, 'computer room 8206')
put('lateral', 36.8, -52.0, -PI / 2, 'computer room 8206', n=4); put('shelf', 36.9, -57.0, -PI / 2, 'computer room 8206', w=4)

# ---- model shop 8216 (18' x 19.5'): workbenches on the walls, a model table in the middle with an architectural model, a table
#      saw, a tool cabinet, stools at the benches
bi = put('bench', 33.0, 25.6, 0, 'model shop 8216', w=7)       # (on the core wall)
for k in range(2): chair(31.4 + k * 3.2, 28.1, 31.4 + k * 3.2, 25.6, 'stool', 'model shop 8216', tuck=bi)
bi = put('bench', 25.2, 32.5, PI / 2, 'model shop 8216', w=8)
for k in range(2): chair(27.7, 30.6 + k * 3.8, 25.2, 30.6 + k * 3.8, 'stool', 'model shop 8216', tuck=bi)
put('modeltable', 35.5, 33.8, 0, 'model shop 8216', w=7, d=4)
put('tablesaw', 41.3, 31.0, -PI / 2, 'model shop 8216')
put('toolcab', 41.9, 38.6, -PI / 2, 'model shop 8216')

# ---- files 8215 / 8219, storage 8208: lateral files / steel shelving on the walls
put('lateral', -80.9, 40.25, 0, 'files 8215', n=4); put('lateral', -77.8, 40.25, 0, 'files 8215', n=4); put('lateral', -71.2, 40.25, 0, 'files 8215', n=4)
for k in range(5): put('lateral', 42.1, 66.3 + k * 3.05, -PI / 2, 'files 8219', n=4)
for k in range(4): put('lateral', 32.55, 68.0 + k * 3.05, PI / 2, 'files 8219', n=4)
put('shelf', 37.3, 89.75, PI, 'files 8219', w=4)                      # (storage 8208: its door swings into all of it -- left empty)

# =========================================================================================== reception
# west: the corridor's pair doors at (-75.4, -10.9) open onto it; the desk faces them, seats along the north
def reception(x, z, ry, sofas):
    put('recdesk', x, z, ry); fx, fz = toW(x, z, ry, 0, -2.4); chair(fx, fz, x, z, 'task', tuck=len(ITEMS) - 1)
    for sx, sz, sry in sofas: put('sofa', sx, sz, sry)
reception(-92.0, -12.0, PI / 2, [(-95.0, -30.5, 0)])
put('ctab2', -95.0, -26.6, 0)
# east: the pair doors at (81.45, -11.3) and (84.5, -3.6)
reception(95.0, -16.0, -PI / 2, [])
for x in (90.0, 92.6): chair(x, -8.4, x, -16.0, 'guest')                    # waiting chairs against the south wall, facing the desk

# =========================================================================================== open office workstations
# blocks of 8' x 8' workstations, rows back to back (2 x n), 5' aisles round each block; a cube that fails a check is left out
def block(x0, z0, n, rows=2, ry=0.0):
    for r in range(rows):
        prev, gap = None, False                     # a cube left out opens its neighbour's side: that one gets an end panel
        for k in range(n):
            rr = ry if r == 0 else ry + PI; cx, cz = toW(x0, z0, ry, 4 + k * 8, -4 - r * 8)
            i = put('cube', cx, cz, rr, soft=True, nb=1 if r == 1 else 0, end=1 if k == (n - 1 if r == 0 else 0) else 0)   # (row 1 is turned: its end panel at k = 0)
            if i is None:
                if r == 0 and prev is not None: ITEMS[prev][4]['end'] = 1
                gap = True; prev = None; continue
            if r == 1 and gap: ITEMS[i][4]['end'] = 1
            prev, gap = i, False
            if i is not None:
                sx, sz = toW(cx, cz, rr, .6, .9); chair(sx, sz, *toW(cx, cz, rr, .6, -2.6), 'task', soft=True, tuck=i)
# north open office (z -102 .. -70.5): the glass aisle at z -98, blocks between the rooms; the core-side aisle along z -50 left open
for x0 in (-63.0, -42.0, -21.0): block(x0, -77.0, 2)        # glass aisle z -98.6 .. -93, aisle -77 .. -72
for x0 in (10.0, 31.0, 52.0): block(x0, -77.0, 2)             # aisle -77 .. -70.55 past the computer / conference rooms' doors
block(-63.0, -56.0, 2); block(-42.0, -56.0, 2); block(-88.0, -56.0, 2)
# (no workstations between 8209 and 8210: that strip is the passage from the north open office to 8210 and the east reception -- the user, 037)
# instead a round table with four chairs on its east side, the passage (x 77.7 .. 87) left clear
put('rtable', 92.5, -78.0, 0, r=2.0)
for a in (0, PI * .5, PI, PI * 1.5): chair(92.5 + math.sin(a) * 3.1, -78.0 + math.cos(a) * 3.1, 92.5, -78.0, 'guest')
# east open office (x 67.3 .. 102, z -7 .. 26.65) -- the reception's doors and the pair to the south left clear
block(86.0, 1.0, 1, ry=0); block(86.0, 21.0, 1, ry=0)
# SW: the Port Authority open office
for x0 in (-96.0, -76.0): block(x0, 66.0, 2)
for x0 in (-56.0, -36.0): block(x0, 66.0, 2)
for x0 in (-96.0, -76.0, -56.0, -36.0): block(x0, 88.0, 2)
block(-12.0, 66.0, 2)
# SE: the New York City Transit Authority open office
for x0 in (50.0, 70.0): block(x0, 66.0, 2)
for x0 in (50.0, 70.0): block(x0, 86.0, 2)

# =========================================================================================== the walk test
G = .5; X0 = -WH; N = int(2 * WH / G) + 1
def blocked_grid(rad):
    import array
    B = bytearray(N * N)
    def mark(P, m):
        xs = [p[0] for p in P]; zs = [p[1] for p in P]
        i0 = max(0, int((min(xs) - m - X0) / G)); i1 = min(N - 1, int((max(xs) + m - X0) / G) + 1)
        j0 = max(0, int((min(zs) - m - X0) / G)); j1 = min(N - 1, int((max(zs) + m - X0) / G) + 1)
        for i in range(i0, i1 + 1):
            for j in range(j0, j1 + 1):
                x, z = X0 + i * G, X0 + j * G
                if poly_rect(P, (x - m, z - m, x + m, z + m)): B[i * N + j] = 1
    for o in WALLS + MASSES:
        mark([(o[0], o[1]), (o[2], o[1]), (o[2], o[3]), (o[0], o[3])], rad)
    for (k, P, p), it in zip(FOOT, ITEMS):
        if k in ('whiteboard',): continue
        for r in solids(k, p): mark(corners(it[1], it[2], it[3], r), rad)
    for i in range(N):
        for j in range(N):
            x, z = X0 + i * G, X0 + j * G
            if abs(x) > WH - rad or abs(z) > WH - rad or abs(x) + abs(z) > K - rad: B[i * N + j] = 1
    return B
def walk():
    rad = 1.0; B = blocked_grid(rad)
    for d in DOORS:     # door openings are passable (the leaf swings out of the way)
        (cx, cz), (nx, nz), w = d[1], d[2], d[3]
        for t in [k * G for k in range(-int(1.2 / G), int(1.2 / G) + 1)]:
            for s in [k * G for k in range(-int(w / 2 / G), int(w / 2 / G) + 1)]:
                x, z = cx + nx * t + (nz) * s, cz + nz * t + (nx) * s
                i, j = int(round((x - X0) / G)), int(round((z - X0) / G))
                if 0 <= i < N and 0 <= j < N: B[i * N + j] = 0
    from collections import deque
    s = (int(round((0 - X0) / G)), int(round((-11 - X0) / G))); seen = bytearray(N * N); q = deque([s]); seen[s[0] * N + s[1]] = 1
    while q:
        i, j = q.popleft()
        for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            a, b = i + di, j + dj
            if 0 <= a < N and 0 <= b < N and not seen[a * N + b] and not B[a * N + b]: seen[a * N + b] = 1; q.append((a, b))
    def ok(x, z, r=1.2):
        i0, j0 = int(round((x - X0) / G)), int(round((z - X0) / G)); k = int(r / G)
        return any(seen[(i0 + a) * N + j0 + b] for a in range(-k, k + 1) for b in range(-k, k + 1) if 0 <= i0 + a < N and 0 <= j0 + b < N)
    def okc(x, z, r):        # a reachable spot within r (a chair is used from up to ~7' off: src/12_power pickTarget, a seat's far = 8)
        i0, j0 = int(round((x - X0) / G)), int(round((z - X0) / G)); k = int(r / G)
        return any(seen[(i0 + a) * N + j0 + b] for a in range(-k, k + 1) for b in range(-k, k + 1) if 0 <= i0 + a < N and 0 <= j0 + b < N and (a * a + b * b) * G * G <= r * r)
    bad = []
    for d in DOORS:
        (cx, cz), (nx, nz) = d[1], d[2]
        for sd in (1, -1):
            x, z = cx + nx * sd * 1.6, cz + nz * sd * 1.6
            inside_core = any(o[0] <= x <= o[2] and o[1] <= z <= o[3] for o in NOGO) or any(o[0] <= x <= o[2] and o[1] <= z <= o[3] for o in MASSES)
            if not ok(x, z): bad.append('door %.1f,%.1f side %d' % (cx, cz, sd))
    for k, (kind, P, p) in enumerate(FOOT):
        if kind != 'chair': continue
        it = ITEMS[k]
        if not okc(it[1], it[2], 6.5): bad.append('chair %d at %.1f,%.1f' % (k, it[1], it[2]))
    for x, z, nx, nz in DEV:
        if not ok(x + nx * 1.5, z + nz * 1.5, 1.5): bad.append('device %.1f,%.1f' % (x, z))
    return bad, seen

bad, seen = walk()
# a door that cannot be reached because of the furniture: compare with the empty floor
FOOT_SAVE, ITEMS_SAVE = FOOT[:], ITEMS[:]
FOOT.clear(); bad0, _ = walk(); FOOT.extend(FOOT_SAVE)
newbad = [b for b in bad if b not in bad0]
print('items', len(ITEMS), 'cubes', sum(1 for i in ITEMS if i[0] == 'cube'), 'chairs', sum(1 for i in ITEMS if i[0] == 'chair'))
print('problems', len(PROB)); [print('  ', p) for p in PROB]
print('walk: blocked by the furniture', len(newbad)); [print('  ', b) for b in newbad]
print('walk: (already unreachable on the bare floor: %d)' % len(bad0))
json.dump({'items': ITEMS}, open(D + '/data/furn_f82.json', 'w'), separators=(',', ':'))
json.dump([[[(sum(p[0] for p in P) / 4, sum(p[1] for p in P) / 4, 0, 0, 0, k)] for k, P, _ in FOOT]], open('/tmp/claude-0/sp37/foot.json', 'w'))
json.dump({'foot': [[k, P] for k, P, _ in FOOT], 'solid': [[k, corners(it[1], it[2], it[3], r)] for (k, P, p), it in zip(FOOT, ITEMS) for r in solids(k, p)],
           'seen': [[X0 + (n // N) * G, X0 + (n % N) * G] for n in range(N * N) if seen[n]][::1], 'chairs': [[it[1], it[2], it[3]] for it in ITEMS if it[0] == 'chair'],
           'bad': [b for b in newbad]}, open('/tmp/claude-0/sp37/polys.json', 'w'))
if PROB or newbad: sys.exit(1)
