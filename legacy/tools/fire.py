# FIRE ALARM + SPRINKLER LAYOUT -> data/fire.json (DATA_FIRE)
# 82: the devices as drawn on E-082-2 (speakers), -3 (smoke detectors), -4 (strobes), located by registering the marked sheets to
#     the plan (tools/fa/register.py: chamfer fit of the floor's walls to the drawing's linework, ~1 px residual) and reading each
#     device's rating off the sheet (candela / watt tap); the janitor-closet cabinets (ATC, TSC) and the tenant panel (TFA + TD) where
#     the sheets draw them.
# 81 / 83: no device plans -- 82's core devices carried to the same room (same name) or the same public corridor where the core is
#     the same, closets / service room / lobby by room, plus the rooms 83 has of its own.
# every floor: a manual pull station at each stair door (latch side, corridor face) and across from the local elevator lobby, the
#     floor warden station in the main corridor by the cross corridor, the fire department telephone in stair B (placed in the JS
#     beside the standpipe).
# Mounting: wall devices on a real face (core walls, shaft / column masses, the perimeter column covers), slid clear of door frames
#     and wall ends; ceiling devices centred in a lay-in tile that holds no fixture or other device (or on the drywall clear of the
#     cans; on the slab where a room has no ceiling).
# Sprinklers (Reliable G4 concealed, light hazard): every lay-in / drywall ceiling covered at <= 15 ft spacing (no point farther than
#     15/sqrt(2) from a head), heads >= 6 ft apart where the ceiling allows, each in its own free tile; the floor control valve
#     assembly (SP-19 / SP-21) at the riser in each janitor closet.
import json, math, os, re
import numpy as np
D0 = '/home/claude/v2'
FA = D0 + '/tools/fa/'
CEIL = 8.625
WH, PITCH, CWC, CW = 102.03, 40 / 12, 2.0, 1.5625
EL = {77: 1250, 78: 1262, 79: 1276, 80: 1288, 81: 1300, 82: 1312, 83: 1324, 84: 1336}   # the Tower A floor table (src/01_core.js EL_A)
FY = lambda f: EL[f] - 302
FTOP_ = lambda f: EL[f + 1] - EL[f] - .33                 # slab top to the underside of the slab above
FLOORS = (77, 78, 79, 80, 81, 82, 83)
F = {f: json.load(open(D0 + '/data/f%d.json' % f)) for f in FLOORS}
def _minus(r, cuts):
    out = [list(r)]
    for c in cuts:
        nxt = []
        for a in out:
            if c[0] >= a[2] or c[2] <= a[0] or c[1] >= a[3] or c[3] <= a[1]: nxt.append(a); continue
            if c[0] > a[0]: nxt.append([a[0], a[1], c[0], a[3]])
            if c[2] < a[2]: nxt.append([c[2], a[1], a[2], a[3]])
            x0, x1 = max(a[0], c[0]), min(a[2], c[2])
            if c[1] > a[1]: nxt.append([x0, a[1], x1, c[1]])
            if c[3] < a[3]: nxt.append([x0, c[3], x1, a[3]])
        out = nxt
    return out
for f, D in F.items():
    for r, h in [(r, D['tile_h']) for r in D.get('ends', [])] + [(D[k], D['alcove_h']) for k in ('alcove', 'cross_n') if k in D]:
        tees = [['z', x, r[1], r[3]] for x in range(math.ceil(r[0] / 2) * 2, math.ceil(r[2]), 2)] + [['x', z, r[0], r[2]] for z in range(math.ceil(r[1] / 2) * 2, math.ceil(r[3]), 2)]
        D['ceilings'].append(dict(kind='layin', rects=_minus(r, D.get('end_cut', [])), bbox=list(r), tees=tees, h=h,
                                  lights=[[x, z, 's', 'Q'] for x, z in D['end_cans'] if r[0] < x < r[2] and r[1] < z < r[3]]))
CORE = (-81.7, -43.7, 81.7, 43.1)
inr = lambda x, z, r, m=0: r[0] + m <= x <= r[2] - m and r[1] + m <= z <= r[3] - m
def room_at(f, x, z):
    for rm in F[f]['rooms']:
        if any(inr(x, z, r) for r in rm['rects']): return rm
    return None
def _zones(f):
    z = F[f]['zones']; n = z['n']; g = np.zeros((n, n), np.uint8)
    for j, row in enumerate(z['rows']):
        c = 0
        for i in range(0, len(row), 2): g[j, c:c + row[i + 1]] = row[i]; c += row[i + 1]
    return z['x0'], z['res'], n, g
ZG = {f: _zones(f) for f in F}
def zone(f, x, z):
    """the light zone at a point (walls and doors bound them): what one sprinkler head can cover"""
    x0, res, n, g = ZG[f]; i, j = int((x - x0) / res), int((z - x0) / res)
    if not (0 <= i < n and 0 <= j < n): return 0
    v = g[j, i]
    if v: return int(v)
    for r in (.3, .6, 1.0):
        for a in range(8):
            ii, jj = int((x + r * math.cos(a * math.pi / 4) - x0) / res), int((z + r * math.sin(a * math.pi / 4) - x0) / res)
            if 0 <= ii < n and 0 <= jj < n and g[jj, ii]: return int(g[jj, ii])
    return 0
def in_wall(f, x, z, m=0):
    for w in F[f]['walls']:
        (ax, az), (bx, bz) = w['a'], w['b']; L = math.hypot(bx - ax, bz - az)
        if L < .05: continue
        ux, uz = (bx - ax) / L, (bz - az) / L; t = (x - ax) * ux + (z - az) * uz; d = abs((x - ax) * uz - (z - az) * ux)
        if -m <= t <= L + m and d <= w['t'] / 2 + m: return True                      # (its openings too: nothing mounts in a doorway)
    return False
def public(f, x, z): return any(inr(x, z, r) for r in F[f].get('public', []))
def in_mass(f, x, z, m=0):
    D = F[f]; L = D['masses'] + D['typical'].get('shafts', [])
    return any(q['x0'] - m < x < q['x1'] + m and q['z0'] - m < z < q['z1'] + m for q in L)
# ---------------------------------------------------------------- wall faces
def faces(f):
    D = F[f]; out = []
    for w in D['walls']:
        (ax, az), (bx, bz) = w['a'], w['b']; L = math.hypot(bx - ax, bz - az)
        if L < .2: continue
        ux, uz = (bx - ax) / L, (bz - az) / L; nx, nz = uz, -ux
        gaps = [(o['c'] - o['w'] / 2 - .45, o['c'] + o['w'] / 2 + .45) for o in w['ops']]   # the opening, its frame and a hand's width
        for s in (1, -1):
            out.append(dict(a=(ax + s * nx * w['t'] / 2, az + s * nz * w['t'] / 2), u=(ux, uz), L=L, n=(s * nx, s * nz), gaps=gaps, kind='wall'))
    for q in D['masses'] + D['typical'].get('shafts', []):
        x0, z0, x1, z1 = q['x0'], q['z0'], q['x1'], q['z1']
        for a, u, L, n in [((x0, z0), (1, 0), x1 - x0, (0, -1)), ((x0, z1), (1, 0), x1 - x0, (0, 1)), ((x0, z0), (0, 1), z1 - z0, (-1, 0)), ((x1, z0), (0, 1), z1 - z0, (1, 0))]:
            out.append(dict(a=a, u=u, L=L, n=n, gaps=[], kind='mass'))
    # the perimeter column covers (interior face on the WH line; 40" grid)
    for ox, oz, tx, tz, nx, nz in [(0, -WH, 1, 0, 0, 1), (WH, 0, 0, 1, -1, 0), (0, WH, -1, 0, 0, -1), (-WH, 0, 0, -1, 1, 0)]:
        for i in range(-28, 29):
            u = i * PITCH; out.append(dict(a=(ox + tx * (u - CW / 2), oz + tz * (u - CW / 2)), u=(tx, tz), L=CW, n=(nx, nz), gaps=[], kind='cover'))
    return out
FACES = {f: faces(f) for f in F}
WALLDEV = {f: [[c['x'], c['z'], c['nx'], c['nz'], .8 if c.get('sign') else .3, 3.1, 6.6 if c.get('sign') else 5.3] for c in F[f].get('calls', [])] for f in F}   # [x, z, nx, nz, half width, y0, y1] of every wall
                                        # device placed (no two overlap); the hall stations with their floor signs are there already
def snap_wall(f, x, z, hw, y0, y1, n_pref=None, maxd=4.5, m=.12):
    """nearest face in front of (x, z) within maxd; slide along it clear of its openings, its ends and other devices.
    hw = the device's half width along the wall, y0..y1 its height above the slab."""
    best = None
    for fc in FACES[f]:
        (ax, az), (ux, uz), (nx, nz) = fc['a'], fc['u'], fc['n']
        if n_pref and nx * n_pref[0] + nz * n_pref[1] < .9: continue
        t = (x - ax) * ux + (z - az) * uz; d = (x - ax) * nx + (z - az) * nz
        if d < -.05 or d > maxd: continue
        if fc['kind'] == 'cover': t = fc['L'] / 2          # centred on the cover
        tt = min(max(t, hw + m), fc['L'] - hw - m)
        if fc['L'] < 2 * (hw + m): continue
        # off the openings: the nearest spot clear of every gap (and of the other wall devices on this face)
        occ = list(fc['gaps']) + [(((p[0] - ax) * ux + (p[1] - az) * uz) - p[4] - .15, ((p[0] - ax) * ux + (p[1] - az) * uz) + p[4] + .15)
               for p in WALLDEV[f] if abs((p[0] - ax) * nx + (p[1] - az) * nz) < .2 and p[2] * nx + p[3] * nz > .9 and not (p[6] < y0 or p[5] > y1)]
        cands = [tt] + [g[0] - hw - .01 for g in occ] + [g[1] + hw + .01 for g in occ]
        ok = [c for c in cands if hw + m <= c <= fc['L'] - hw - m and all(c + hw <= g[0] or c - hw >= g[1] for g in occ)]
        if not ok: continue
        c = min(ok, key=lambda c: abs(c - t))
        px, pz = ax + ux * c, az + uz * c
        # the face must not be buried (inside or right behind another mass / wall): test the space in front of it, across the device
        if any(in_mass(f, px + ux * s + nx * d, pz + uz * s + nz * d) or in_wall(f, px + ux * s + nx * d, pz + uz * s + nz * d)
               for d in (.08, .3, .55) for s in (-hw, 0, hw)): continue
        cost = math.hypot(px - x, pz - z)
        if best is None or cost < best[0]: best = (cost, px, pz, nx, nz)
    if best is None: raise RuntimeError('no wall for device at %s %.2f,%.2f' % (f, x, z))
    _, px, pz, nx, nz = best; WALLDEV[f].append([px, pz, nx, nz, hw, y0, y1]); return [round(px, 3), round(pz, 3), nx, nz]
# ---------------------------------------------------------------- ceilings: the tile grid, what is in it
def foot(l):
    x, z, o, k = l[:4]
    if k == 'R': return None
    w, d = (4, 1) if k == 'N' else (4, 2) if o in ('x', 'z') else (2, 2)
    if o == 'z': w, d = d, w
    return (x - w / 2, z - d / 2, x + w / 2, z + d / 2)
def ceil_at(f, x, z):
    for c in F[f]['ceilings']:
        if c['kind'] in ('layin', 'drywall') and any(inr(x, z, r) for r in c['rects']): return c
    return None
def lobby_at(f, x, z):
    rm = room_at(f, x, z); return rm if rm and rm['kind'] == 'lobby' else None
OCC = {f: [] for f in F}                # ceiling items placed: [x, z, r]
def tile(c, x, z):
    xs = sorted({k for o, k, a, b in c['tees'] if o == 'z' and a <= z <= b}); zs = sorted({k for o, k, a, b in c['tees'] if o == 'x' and a <= x <= b})
    # no tee on a side: the tile runs to the edge of the ceiling there (the wall) -- the piece of the ceiling the point is in
    bb = next((r for r in c['rects'] if inr(x, z, r)), c['bbox'])
    lo_x = max([v for v in xs if v <= x] + [bb[0]]); hi_x = min([v for v in xs if v > x] + [bb[2]])
    lo_z = max([v for v in zs if v <= z] + [bb[1]]); hi_z = min([v for v in zs if v > z] + [bb[3]])
    return lo_x, lo_z, hi_x, hi_z
def tile_free(f, c, t, r):
    cx, cz = (t[0] + t[2]) / 2, (t[1] + t[3]) / 2
    if t[2] - t[0] < 2 * r + .3 or t[3] - t[1] < 2 * r + .3: return False
    if not any(inr(cx, cz, rr, r + .1) for rr in c['rects']): return False
    for l in c.get('lights', []):
        fp = foot(l)
        if fp is None:                                  # a lampholder: its whole tile
            if inr(l[0], l[1], t): return False
        elif fp[0] < t[2] - .05 and fp[2] > t[0] + .05 and fp[1] < t[3] - .05 and fp[3] > t[1] + .05: return False
    for x, z, rr in OCC[f]:
        if inr(x, z, t) or math.hypot(x - cx, z - cz) < rr + r + .4: return False
    return True
def place_ceiling(f, x, z, r, search=6.0, kind=''):
    """a ceiling device of radius r near (x, z): (x, z, y of the mounting surface, surface kind)"""
    Y = FY(f); c = ceil_at(f, x, z)
    if lobby_at(f, x, z):                                # the passenger lobby: its own drywall ceiling (downlights 3.2 in from the sides, 2.2 off the back)
        lb = lobby_at(f, x, z)['rects'][0]; cans = [(lb[0] + .25 + 3.2, lb[3] - .25 - 2.2), (lb[2] - .25 - 3.2, lb[3] - .25 - 2.2)]
        px = min(max(x, lb[0] + 1.6 + r), lb[2] - 1.6 - r); pz = min(max(z, lb[1] + .5 + r), lb[3] - .5 - r)
        for i in range(40):
            if all(math.hypot(px - a, pz - b) > r + .9 for a, b in cans) and all(math.hypot(px - a, pz - b) > rr + r + .5 for a, b, rr in OCC[f]): break
            pz -= .5
        OCC[f].append([px, pz, r]); return [round(px, 3), round(pz, 3), Y + CEIL, 'dry']
    if c is None:                                       # no ceiling: on the slab above
        OCC[f].append([x, z, r]); return [round(x, 3), round(z, 3), Y + FTOP_(f), 'slab']
    if c['kind'] == 'drywall':
        cans = [(x0, z0) for x0, z0 in c.get('cans', [])]
        best = None
        for dx in np.arange(-search, search + .01, .5):
            for dz in np.arange(-search, search + .01, .5):
                px, pz = x + dx, z + dz
                if not any(inr(px, pz, rr, r + .3) for rr in c['rects']): continue
                if any(math.hypot(px - a, pz - b) < r + .7 for a, b in cans): continue
                if any(math.hypot(px - a, pz - b) < rr + r + .5 for a, b, rr in OCC[f]): continue
                d = math.hypot(dx, dz)
                if best is None or d < best[0]: best = (d, px, pz)
        _, px, pz = best; OCC[f].append([px, pz, r]); return [round(px, 3), round(pz, 3), Y + CEIL, 'dry']
    best = None; seen = set()
    for dx in np.arange(-search, search + .01, 1.0):
        for dz in np.arange(-search, search + .01, 1.0):
            t = tile(c, x + dx, z + dz); key = tuple(round(v, 2) for v in t)
            if key in seen: continue
            seen.add(key)
            if not tile_free(f, c, t, r): continue
            cx, cz = (t[0] + t[2]) / 2, (t[1] + t[3]) / 2; d = math.hypot(cx - x, cz - z)
            if best is None or d < best[0]: best = (d, cx, cz)
    if best is None: raise RuntimeError('no free tile near %s %.1f,%.1f %s' % (f, x, z, kind))
    _, px, pz = best; OCC[f].append([px, pz, r]); return [round(px, 3), round(pz, 3), Y + c.get('h', CEIL), 'tile']
# ---------------------------------------------------------------- the devices
STR_Y, PULL_Y = 7.0, 4.0                              # strobe centre (lens bottom >= 80" AFF); pull handle 48" AFF
R_SPK, R_SD, R_SPR = .31, .25, .14                    # E90 grille 7-1/4"; FP-11 base 6"; G4 cover plate 3-5/16"
STR = json.load(open(FA + 'strobe_rings.json')); SPK = json.load(open(FA + 'speaker_marks.json')); SD = json.load(open(FA + 'smoke_marks.json'))
def sd_kind(f, x, z):
    rm = room_at(f, x, z)
    if rm and re.search(r'(tel|elec) cl', rm['name'].lower()): return 'area'
    if rm and rm['kind'] in ('lobby', 'freight'): return 'elev'
    if rm and rm['kind'] == 'mr': return 'area'
    return 'hvac'                                     # return-air detector on a relay base (the tenant ceiling, near the returns)
def in_core(x, z): return inr(x, z, CORE)
def same_place(f, x, z):
    """82's device point carried to floor f: the same room (by name) or the same public corridor there"""
    a, b = room_at(82, x, z), room_at(f, x, z)
    if a and b: return a['name'] == b['name']
    if a or b: return False
    return public(82, x, z) and public(f, x, z) and not in_mass(f, x, z, .3)
OUT = {f: dict(strobes=[], speakers=[], detectors=[], pulls=[], warden=[], panels=[], sprinklers=[], riser=None) for f in F}
# ---- stair doors / lobby / cross corridor, per floor: (label, x, z, normal) -- the latch side of each stair door, its corridor face
PULLS = {81: [('STAIR C', -73.29, -38.6, (1, 0)), ('STAIR A', 73.14, -38.6, (-1, 0)), ('STAIR B', 2.95, 19.6, (-1, 0)), ('ELEV LOBBY', 53.6, -14.0, (0, 1))],
         82: [('STAIR C', -73.29, -38.6, (1, 0)), ('STAIR A', 73.14, -38.6, (-1, 0)), ('STAIR B', 2.95, 19.6, (-1, 0)), ('ELEV LOBBY', 53.6, -14.0, (0, 1)),
              ('CORRIDOR W', -66.2, -14.6, (0, 1)), ('CORRIDOR E', 66.2, -14.5, (0, 1))],   # and in the main corridor where the transfer passages to C / A leave it
         78: [('STAIR C', -73.29, -38.6, (1, 0)), ('STAIR A', 73.14, -38.6, (-1, 0)), ('STAIR B', 2.95, 19.6, (-1, 0)), ('SKY LOBBY', 36.0, -24.0, (0, 1))],
         83: [('STAIR C', -16.6, -14.85, (0, 1)), ('STAIR A', 27.4, -14.7, (0, 1)), ('STAIR B', 2.95, 19.6, (-1, 0)), ('ELEV LOBBY', 46.6, -7.5, (0, -1))]}   # 83: no wall across from the lobby (the corridor is open to the floor there): beside its entrance
WARDEN = {81: (-9.5, -14.6, (0, 1)), 82: (-6.5, -14.6, (0, 1)), 83: (-6.5, -14.6, (0, 1))}   # (none on 78: the user)
for f in (77, 79, 80): PULLS[f] = PULLS[81]; WARDEN[f] = WARDEN[81]     # the blank floors of the sky lobby block: 81's core
# the floor's fire alarm cabinets: ATC (the ALD terminal cabinet: a 12" x 12" x 6" box, no keys -- E-3) in the janitor closet, TSC
# (terminal strip cabinet, the speaker / strobe circuits) there too on a floor without a fire alarm closet (E-082-3 / -4)
CAB = {81: [('ATC', 11.0, 29.5, (0, -1), .6, 4.5, 5.5), ('TSC', 7.6, 29.5, (0, -1), 1.0, 3.95, 6.45)],   # 81: the janitor closet behind stair B (south wall)
       82: [('ATC', -10.85, -32.0, (1, 0), .6, 4.5, 5.5), ('TSC', -6.64, -26.57, (0, -1), .5, 3.95, 6.45)],
       # 83, a PSR floor: the janitor closet split (E-083-3 / -4) -- the ATC stays on the sprinkler side, the fire alarm closet holds the
       # PSR and what serves it (NIST NCSTAR 1-4C fig. 5-20), set out as the user's photo of a PSR closet (mirrored: its hinge side is north
       # here): the TSC high on the hinge-side wall by the door over the tall amplifier cabinet; the PSR on the back wall, its battery
       # cabinet and battery box under it, the NTC up beside it.  Strobe circuits STR-A..F run to TSC-M (E-083-4)
       83: [('ATC', -11.15, -32.0, (1, 0), .6, 4.5, 5.5), ('TSC-M', -6.4, -30.2, (0, 1), 1.0, 5.15, 7.65), ('AMP', -6.95, -30.2, (0, 1), .95, 0.0, 5.0),
            ('PSR', -11.0, -28.4, (1, 0), 1.1, 2.3, 5.4), ('BAT', -11.0, -28.4, (1, 0), 1.0, 0.0, 2.2), ('NTC', -11.0, -27.5, (1, 0), 1.0, 5.6, 7.6)]}
# 77 / 79, PSR floors: the fire alarm closet off the closet behind the janitor closet (f7x_base.fa_closet; E-077-2 / -3 put the TSC
# there), its door hinged south: the photo's order -- the amplifier cabinet with the TSC over it on the hinge-side (south) wall, the
# PSR stack on the back (east) wall, the NTC up beside it; the ATC stays in the janitor closet
FA_CL = [('TSC', 5.0, 34.15, (0, -1), 1.0, 5.15, 7.65), ('AMP', 5.0, 34.15, (0, -1), .95, 0.0, 5.0),
         ('PSR', 7.35, 31.6, (-1, 0), 1.1, 2.3, 5.4), ('BAT', 7.35, 31.6, (-1, 0), 1.0, 0.0, 2.2), ('NTC', 7.35, 32.9, (-1, 0), 1.0, 5.6, 7.6)]
for f in (77, 79): CAB[f] = [CAB[81][0]] + FA_CL
CAB[80] = CAB[81]
# 78: the 75 MER's regional panel lineups (E-14 / E-15, elevations A-A / B-B) standing in on its freight lobby's west wall until the MER
# is built (the user): XL3 CAB.1-3 with their wireway, main pull box, alarm bell and trouble horn; the interface cabinet, XNET CAB.1
# (the MXL-VR: its display and keys) over the NTC-X2, XNET CAB.2 -- each lineup on its concrete curb
CAB[78] = CAB[81] + [('XL3', -13.95, 10.6, (1, 0), 2.9, 0.0, 6.2), ('XNET', -13.95, 17.6, (1, 0), 3.3, 0.0, 7.2)]
TENANT = {82: [('TFA', 3.49, -57.9, (1, 0), .34, 4.2, 5.85), ('TD', 3.49, -61.8, (1, 0), .2, 4.7, 5.3)]}
for f in F:
    for lab, x, z, n in PULLS[f]:
        p = snap_wall(f, x, z, .21, PULL_Y - .35, PULL_Y + .3, n); OUT[f]['pulls'].append(p + [lab])
    if f in WARDEN: x, z, n = WARDEN[f]; OUT[f]['warden'].append(snap_wall(f, x, z, .45, 3.9, 5.3, n))
    for lab, x, z, n, hw, y0, y1 in CAB.get(f, []) + TENANT.get(f, []):
        OUT[f]['panels'].append(snap_wall(f, x, z, hw, y0, y1, n) + [lab, round((y0 + y1) / 2, 3)])   # (+ its centre height)
# ---- strobes, speakers, detectors: 82 as drawn; 81 / 83 where the core matches
ADD = {  # rooms of 83's own (B-146 north core): the women's room #1 and its powder room -- a strobe in each, a speaker in the toilet room
    # and the corridor west of the spine, which 82's devices do not reach (a strobe within 15 ft of its end, speakers ~40 ft apart)
    83: dict(strobes=[(19.25, -37.6, 15), (8.4, -37.2, 15), (-14.0, -8.2, 15)], speakers=[(19.25, -30.5, .25), (-14.0, -10.9, 1), (40.0, -10.9, 1)]),
    # 81: the passages to stairs C / A (public here, rooms on 82) and the long run of corridor between the passage and the spine
    81: dict(strobes=[(-25.0, -8.2, 15), (-71.5, -41.2, 15), (70.5, -39.8, 15)], speakers=[(-70.5, -30.0, .5), (70.4, -30.0, .5)])}
SD_AT = {(83, 'fire alarm closet'): (-9.5, -27.4)}   # closet detectors drawn off the middle (E-083-3: the fire alarm closet's, address 011)
def add_strobe(f, x, z, cd):
    p = snap_wall(f, x, z, .2, STR_Y - .25, STR_Y + .25); OUT[f]['strobes'].append(p + [cd])
def lobbies(f): return [r['rects'][0] for r in F[f]['rooms'] if r['kind'] == 'lobby']
def lobby_geo(f, lb=None):
    """a passenger lobby (default: the floor's first): its rect, the centre line (the mouth's middle), the call button's z, the cars' z (the carpet diamonds)"""
    D = F[f]; lb = lb or lobbies(f)[0]
    mx = next((w['a'][0] + o['c'] for w in D['walls'] for o in w['ops'] if o['type'] == 'open' and abs(w['a'][1] - w['b'][1]) < 1e-6 and lb[0] - .5 <= w['a'][0] + o['c'] <= lb[2] + .5), (lb[0] + lb[2]) / 2)
    cz = next((c['z'] for c in D.get('calls', []) if inr(c['x'] + .5, c['z'], lb)), (lb[1] + lb[3]) / 2)
    cars = sorted(w['a'][1] + o['c'] for w in D['walls'] for o in w['ops'] if o['type'] == 'elev' and abs(w['a'][0] - lb[0]) < .1)
    return lb, mx, cz, cars
def add_speaker(f, x, z, w):
    if lobby_at(f, x, z): lb, mx, cz, cars = lobby_geo(f, lobby_at(f, x, z)['rects'][0]); x, z = mx, cz   # on the hall's centre line, in line with the call button
    OUT[f]['speakers'].append(place_ceiling(f, x, z, R_SPK, kind='speaker') + [w])
def add_sd(f, x, z, kind):
    if lobby_at(f, x, z): lb, mx, cz, cars = lobby_geo(f, lobby_at(f, x, z)['rects'][0]); x, z = lb[0] + 1.25 + .4, cz   # elevator recall: on the ceiling over the call button, just past the luminous panel
    OUT[f]['detectors'].append(place_ceiling(f, x, z, R_SD, kind='detector') + [kind])
for d in STR: add_strobe(82, d['x'], d['z'], d['cd'])
for d in SPK: add_speaker(82, d['x'], d['z'], d['w'])
for d in SD: add_sd(82, d['x'], d['z'], sd_kind(82, d['x'], d['z']))
ADD[77] = ADD[79] = ADD[80] = ADD[81]
for f in (81, 83, 77, 79, 80, 78):
    for d in STR:
        if in_core(d['x'], d['z']) and same_place(f, d['x'], d['z']): add_strobe(f, d['x'], d['z'], d['cd'])
    for x, z, cd in ADD.get(f, {}).get('strobes', []): add_strobe(f, x, z, cd)
    for d in SPK:
        if in_core(d['x'], d['z']) and same_place(f, d['x'], d['z']): add_speaker(f, d['x'], d['z'], d['w'])
    for x, z, w in ADD.get(f, {}).get('speakers', []): add_speaker(f, x, z, w)
    # detectors: every electrical / telephone closet (82's spot where the closet is the same, else its middle), the service room
    # and the elevator lobby (recall), a pair in each machine room
    done = set()
    for d in SD:
        k = sd_kind(82, d['x'], d['z'])
        if k == 'hvac': continue
        rm = room_at(82, d['x'], d['z']); rf = next((r for r in F[f]['rooms'] if rm and r['name'] == rm['name']), None)
        if not rf: continue
        x, z = (d['x'], d['z']) if any(inr(d['x'], d['z'], r) for r in rf['rects']) else ((rf['rects'][0][0] + rf['rects'][0][2]) / 2, (rf['rects'][0][1] + rf['rects'][0][3]) / 2)
        add_sd(f, x, z, sd_kind(f, x, z)); done.add(rf['name'])
    for rm in F[f]['rooms']:
        r = rm['rects'][0]; cx, cz = (r[0] + r[2]) / 2, (r[1] + r[3]) / 2
        if re.search(r'(tel|elec) cl|fire alarm', rm['name'].lower()) and rm['name'] not in done:
            add_sd(f, *SD_AT.get((f, rm['name']), (cx, cz)), 'area')
        if rm['kind'] == 'mr':
            for t in (.3, .7): add_sd(f, r[0] + (r[2] - r[0]) * t, cz, 'area')
# ---- 78, the sky lobby: no device plan read yet (F-1-78 to come): laid out by the same rules on its own rooms -- strobes along the
#      main corridor's walls and in the ends, a speaker + recall detector in each lobby, speakers over the ends' tile; in the vault
#      (no hung ceiling) the speakers and heads on the plaster crown's centre line, clear of the chandeliers
VAULT_Y = 11.396
Y78 = FY(78)
for x, z, n in [(-56.35, -23.5, (0, 1)), (-35.4, -23.5, (0, 1)), (35.4, -23.5, (0, 1)), (56.7, -23.5, (0, 1)), (-85, -23.0, (0, 1)), (85, -22.8, (0, 1)),   # (on the piers between the shuttles' bays)
                (-77.5, 10, (1, 0)), (77.0, 10, (-1, 0)), (-83.3, 8, (1, 0)), (82.8, 8, (-1, 0))]:   # (the escalator halls, the corridors south)
    OUT[78]['strobes'].append(snap_wall(78, x, z, .2, STR_Y - .25, STR_Y + .25, n) + [15])
for lb in lobbies(78):
    _, mx, cz, cars = lobby_geo(78, lb)
    OUT[78]['strobes'].append(snap_wall(78, lb[0] + 1, (cars[1] + cars[2]) / 2 if len(cars) > 2 else lb[3] - 3, .2, STR_Y - .25, STR_Y + .25, (1, 0)) + [15])
    add_speaker(78, mx, cz, .25); add_sd(78, mx, cz, 'elev')
for x in (-47, -20, 20, 47): OUT[78]['speakers'].append([x, -15.628, Y78 + VAULT_Y, 'dry', 1])
for x, z in [(-85, -11), (85, -11), (-72, 13), (-80.65, 8), (72, -2), (80.1, 8), (-69, -33), (69, -33), (1, -35)]: add_speaker(78, x, z, .5)
for x in (-61, -34, -8, 8, 34, 61): OUT[78]['sprinklers'].append([x, -15.628, Y78 + VAULT_Y])
for k in ('strobes', 'pulls', 'warden'):                       # on the corridor's 3/4" verde: out by its thickness
    for p in OUT[78][k]:
        if -67.5 < p[0] < 67.5 and -24.4 < p[1] < -6.8 and abs(p[2]) < .5: p[0] = round(p[0] + p[2] * .06, 3); p[1] = round(p[1] + p[3] * .06, 3)
# ---------------------------------------------------------------- sprinklers
from scipy.spatial import cKDTree
from scipy import sparse
RCOV, SMIN = 15 / math.sqrt(2) - .9, 6.0          # (the sampling is 1.5 ft: aim a little inside 15/sqrt2 so no point between samples is left over)
def hall(f, c):
    """a core hall's ceiling: its biggest piece is in a public corridor or a transfer passage / vestibule"""
    if c['kind'] != 'layin': return False
    r = max(c['rects'], key=lambda r: (r[2] - r[0]) * (r[3] - r[1])); cx, cz = (r[0] + r[2]) / 2, (r[1] + r[3]) / 2
    if not inr(cx, cz, CORE): return False
    rm = room_at(f, cx, cz)
    return public(f, cx, cz) or bool(rm and re.search(r'transfer|vestibule', rm['name'].lower()))
def arms(c):
    """the straight pieces of a hall's ceiling (at least 6 ft long, 3 ft wide), biggest first"""
    return sorted([r for r in c['rects'] if max(r[2] - r[0], r[3] - r[1]) >= 6 and min(r[2] - r[0], r[3] - r[1]) >= 3], key=lambda r: -(r[2] - r[0]) * (r[3] - r[1]))
def hall_heads(f, c, bb, heads):
    """heads on the hall's centre line (the middle of the band of tiles its fixtures sit in), evenly spaced <= 15 ft, each in the
    free tile nearest its even spot"""
    along = 'x' if bb[2] - bb[0] >= bb[3] - bb[1] else 'z'; cx, cz = (bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2
    t = tile(c, cx, cz); band = (t[1] + t[3]) / 2 if along == 'x' else (t[0] + t[2]) / 2
    L_in = [l for l in c.get('lights', []) if inr(l[0], l[1], bb)]                  # the hall's own fixtures set the line the eye reads as its middle
    if L_in: band = float(np.median([l[1] if along == 'x' else l[0] for l in L_in]))
    a0, a1 = (bb[0], bb[2]) if along == 'x' else (bb[1], bb[3]); L = a1 - a0; n = max(1, math.ceil(L / 14.0)); out = []
    for i in range(n):
        tgt = a0 + (i + .5) * L / n; best = None
        for d in np.arange(0, 4.01, .5):
            for sg in (1, -1):
                u = tgt + sg * d; x, z = (u, band) if along == 'x' else (band, u)
                if not any(inr(x, z, r) for r in c['rects']): continue
                tt = tile(c, x, z)
                if not tile_free(f, c, tt, R_SPR): continue
                p = ((tt[0] + tt[2]) / 2, band) if along == 'x' else (band, (tt[1] + tt[3]) / 2)
                if any(math.hypot(p[0] - h[0], p[1] - h[1]) < SMIN for h in heads + out): continue
                best = p; break
            if best: break
        if best: out.append(best)
    return out
TENANT_HALLS = {82: [(-3.75, -70.3, 3.24, -49.9), (81.9, -66.5, 88.0, -37.7)]}
def sprinkle(f):
    Y = FY(f); D = F[f]; heads_all = []
    def put(x, z, y):
        OUT[f]['sprinklers'].append([round(float(x), 3), round(float(z), 3), y]); OCC[f].append([float(x), float(z), R_SPR]); heads_all.append((float(x), float(z)))
    # the passenger lobby: one over each car's carpet diamond, on the hall's centre line
    for lb in lobbies(f):
        _, mx, cz, cars = lobby_geo(f, lb)
        for z in cars: put(mx, z, Y + CEIL)
    # the core halls: on their centre lines
    halls = [c for c in D['ceilings'] if hall(f, c)]
    for c in halls:
        for bb in arms(c):
            for x, z in hall_heads(f, c, bb, heads_all): put(x, z, Y + c.get('h', CEIL))
    # the tenant corridors laid out with their own lights (82: north from the north double doors, east of the core): the same
    for bb in TENANT_HALLS.get(f, []):
        c = ceil_at(f, (bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2)
        if c:
            for x, z in hall_heads(f, c, bb, heads_all): put(x, z, Y + CEIL)
    # a small drywall ceiling (the cross-corridor confluence): one head in its middle, clear of the cans
    for c in D['ceilings']:
        if c['kind'] == 'drywall':
            bb = c['bbox']
            if (bb[2] - bb[0]) * (bb[3] - bb[1]) < 120: put((bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2, Y + CEIL)
    # everything else: coverage at <= 15 ft (greedy, each head in a free tile)
    for c in D['ceilings']:
        if c['kind'] not in ('layin', 'drywall'): continue          # (a hall's pieces not reached from its centre lines are filled here too)
        bb = c['bbox']
        if c['kind'] == 'drywall' and (bb[2] - bb[0]) * (bb[3] - bb[1]) < 120: continue
        rects = c['rects']
        if c['kind'] == 'drywall':
            cands = [(x, z) for r in rects for x in np.arange(r[0] + .5, r[2] - .49, .5) for z in np.arange(r[1] + .5, r[3] - .49, .5)
                     if all(math.hypot(x - a, z - b) > .9 for a, b in c.get('cans', []))]
        else:
            seen = {}
            for x in np.arange(bb[0] + .5, bb[2], 1.0):
                for z in np.arange(bb[1] + .5, bb[3], 1.0):
                    if not any(inr(x, z, r) for r in rects): continue
                    t = tile(c, x, z); seen[tuple(round(v, 2) for v in t)] = t
            cands = [((t[0] + t[2]) / 2, (t[1] + t[3]) / 2) for t in seen.values() if tile_free(f, c, t, R_SPR)]
        S = [(x, z) for r in rects for x in np.arange(r[0] + .25, r[2], 1.5) for z in np.arange(r[1] + .25, r[3], 1.5)]
        if not S or not cands: continue
        S = np.array(S); C = np.array(cands); tree = cKDTree(S); rows = tree.query_ball_point(C, RCOV)
        zS = np.array([zone(f, x, z) for x, z in S]); zC = np.array([zone(f, x, z) for x, z in C])   # a head covers only its own room (zone)
        A = sparse.lil_matrix((len(C), len(S)), dtype=np.float32)
        for i, rr in enumerate(rows):
            rr = [k for k in rr if zS[k] == zC[i]]
            if rr: A[i, rr] = 1
        A = A.tocsr(); unc = np.ones(len(S), np.float32)
        if heads_all:                                   # what the heads already placed cover
            zH = [zone(f, hx, hz) for hx, hz in heads_all]
            for i, (sx, sz) in enumerate(S):
                if any(math.hypot(sx - hx, sz - hz) <= RCOV and zH[k] == zS[i] for k, (hx, hz) in enumerate(heads_all)): unc[i] = 0
        while unc.sum() > 0:
            gain = A @ unc; H = np.array(heads_all) if heads_all else None
            if H is not None:
                dmin = np.min(np.hypot(C[:, None, 0] - H[None, :, 0], C[:, None, 1] - H[None, :, 1]), axis=1)
                g = np.where(dmin >= SMIN, gain, -1)
                if g.max() <= 0: g = np.where(dmin >= 3.0, gain, -1)    # tight corners: a closer head rather than an uncovered patch
                if g.max() <= 0: break
            else: g = gain
            i = int(np.argmax(g)); put(C[i][0], C[i][1], Y + c.get('h', CEIL)); unc[A[i].indices] = 0
for f in F: sprinkle(f)
# the riser + floor control valve assembly (SP-19 "82nd floor thru 106th", SP-21): the 3" riser up the janitor closet's north-west
# corner out of the pipe shaft behind, the valve assembly along the north wall, the 2-1/2" main up through the ceiling
for f in F:
    jc = next((r for r in F[f]['rooms'] if r['name'].lower().startswith('janitor')), None)
    if jc:
        r = jc['rects'][0]; east = f in (77, 78, 79, 80, 81)
        OUT[f]['riser'] = dict(room=r, x=round((r[2] - .62) if east else (r[0] + .62), 3), z=round(r[1] + .5, 3), dir=-1 if east else 1)
for f in F:
    o = OUT[f]; print(f, {k: len(v) for k, v in o.items() if isinstance(v, list)}, 'riser' if o['riser'] else '')
# ---- the fire alarm network (NIST NCSTAR 1-4C sec. 5.2, figs. 5-18..5-22 / 5-32): the whole system as nodes, so every panel not built yet
# (the FCS, the other regional panels and floor transponders) is already a place for it to plug in.  The MXL-V head end at the fire
# command station (its network command centres); five MXL-VR regional panels (B6, 7, 41, 75, 108), each the master of up to 8 PSR
# floor transponders, running its protection area's sequence on its own if cut off from the head end; each PSR serving its own and
# neighbouring floors (the floors' TSCs labelled with it in figs. 5-22 / 5-32), its amplifiers and strobe supplies driving them, and
# in degrade mode (cut off from its MXL-VR) sounding a general alarm, tone only, over them on any alarm from them; each floor's ATC
# (its devices' address loop) and TSC (its circuits).  serves: the floors a node's own outputs / devices cover; built: drawn in 3D;
# assumed: not on a drawing or in the report (to correct)
NET = [dict(id='MXL-V', type='MXL-V', at='fire command station, lobby (NCCs)', parent=None, built=False)]
NET += [dict(id='VR-' + r, type='MXL-VR', at=r if r == 'B6' else 'MER ' + r, parent='MXL-V', built=False) for r in ('B6', '7', '41', '75', '108')]
# the PSRs round the 75 MER: in the fire alarm closets on 74 and 77 (E-42: those floors' FIRE ALARM CLOSET detectors; E-077-2 / -3),
# serving the floors above, their own and below (sec. 5.2: PS-35 #1-3) -- figs. 5-22 / 5-32 draw it in the MER, serving 74-78; 79 and
# 83 as the figures (79-81, 82-84)
PSRS = {74: range(73, 76), 77: range(76, 79), 79: range(79, 82), 83: range(82, 85)}
NET[NET.index(next(n for n in NET if n['id'] == 'VR-75'))].update(at='MER 75 (E-14 / E-15); standing in: 78 freight lobby', built=True)
NET += [dict(id='XL3-75', type='XL3', at='MER 75 (E-14 / E-15: the MER smoke detection, its shutdowns); standing in: 78', parent='VR-75',
             serves=[75, 76], built=True)]
NET += [dict(id='PSR-%d' % k, type='PSR', at='fire alarm closet, %d' % k, parent='VR-75', serves=list(v),
             built=k in F and any(c[0] == 'PSR' for c in CAB.get(k, [])), assumed=['parent'] + (['serves'] if k in (74, 77) else []),
             **({'power': 'psr%d' % k} if k in F else {})) for k, v in PSRS.items()]   # power: its POWER circuit (24_electric.js: ERPC -> FC -> PSR + AMP, on its battery cabinet)
PSR_OF = {f: 'PSR-%d' % k for k, v in PSRS.items() for f in v}
for f in F:
    NET.append(dict(id='ATC-%d' % f, type='ATC', at='janitor / sprinkler closet, %d' % f, parent=PSR_OF[f], serves=[f], built=True))
    NET.append(dict(id='TSC-%d' % f, type='TSC', at='%d' % f, parent=PSR_OF[f], serves=[f], built=True))
json.dump(dict({str(f): OUT[f] for f in F}, net=NET), open(D0 + '/data/fire.json', 'w'), separators=(',', ':'))
