"""v2.7.6: the walk test.  The walking body (Source/WTC1/WTCCharacter) driven by a script in place of the keys (Drive), in the game
window, measured against the viewer's numbers (src/engine/player.ts):
  land    from the player start, it stands on the floor (feet within 3 cm of the spawn's floor)
  walk    5.3 ft/s (161.5 cm/s); over a 30 cm test step (it steps up anything 1'-3" or lower) and stopped by a 45 cm test block
          (its side 0.9 ft = 27.4 cm from the block's face)
  jump    12 ft/s: up 2'-2 7/8" (68 cm), onto the block
  run     11 ft/s (335 cm/s), Shift
  crouch  2.2 ft/s (67 cm/s), the eyes 3.4 ft over the feet
  fly     G: 22 ft/s up (671 cm/s), no collisions; back to walking, it falls and lands
The test step and block are put on a clear, level stretch of floor found by tracing round the spawn.  The frame times of the whole walk
are kept (the walking body's collisions against the site's 4 M triangles).  A picture from the standing eyes at the spawn and one
crouched.  Writes unreal/import/walk.json and walk_log.txt; the pictures to unreal/import/shots/walk/.
v2.7.10, E and the ways (the viewer's src/engine/player.ts), each checked ok / FAIL:
  door    a test door across the lane stops the body; E (looking at it) opens it a quarter turn in 1.1 s; the body walks through
  ladder  two of the site's (from site.json's ways): one up from its foot and down again, one down from its head and up again; E takes
          hold (the hint first), W / S climb at 5.2 ft/s, off at each end on the step-off point
  stair   each steep stair, up from its foot and down from its head: on its nosing line at 0.4 of the walking pace, off on the floor at the
          other end; the body told to be on a 'stair' there
  hidden  with the architectural layer hidden, its ladder is not offered nor taken
Pictures (with the interface): the ladder's hint, on the ladder, on a steep stair, through the open door.
v2.7.12, the 16 / 17 shaft's grating (the user: on it the body slid one way and fell through; up its stair it fell through at once):
  grate   standing on its bars at three spots, 2 s each: still, the feet on the bars' top; walking 2 s across it: on top all the way, on
          'grate'; and beyond each steep stair's head the body stays on the floor there (the grating, for the shaft's stair)
v2.7.13, the trenches' cover plates (WTCCover): every one there, with a clear place to be set down; one looked at (the hint), lifted with E, set
          down flat on the floor beside the trench; the body walks into the open trench, is told to step out before the cover goes back, jumps
          out; the cover put back exactly, the body stood on it told to step off, and walked across it; then all of them set aside at once
v2.7.15, the walk is silent again: what the feet are on is read from the body itself (get_underfoot), not from the steps' sounds
Run through the launcher: python unreal/run.py walk
"""
import glob, json, math, os, shutil, time
import unreal

HERE = os.path.dirname(os.path.abspath(__file__))
IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import'))
SHOTS = os.path.join(IMPORT, 'shots', 'walk'); os.makedirs(SHOTS, exist_ok=True)
FT = 30.48
LOG = open(os.path.join(IMPORT, 'walk_log.txt'), 'w', encoding='utf-8'); T0 = time.time()
def log(*a):
    s = f'[{time.time() - T0:7.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOG.write(s + '\n'); LOG.flush()

world = unreal.find_object(None, '/Game/Maps/Site.Site')
pc = unreal.GameplayStatics.get_player_controller(world, 0); pawn = pc.get_controlled_pawn()
con = lambda c: unreal.SystemLibrary.execute_console_command(world, c)
log('pawn', pawn.get_class().get_name() if pawn else None)
if not pawn or not hasattr(pawn, 'drive'):
    log('not the walking body: the module is not loaded'); con('quit'); raise SystemExit
con('t.MaxFPS 0'); con('r.VSync 0')
if hasattr(pc, 'explore'): pc.explore()   # v2.7.7: past the main menu, into the walk from the spawn
# v2.14.3: the walk begins at the concourse now; the tests keep their place on B6 (site.json `spawn`, glTF metres; the body's centre 2.45 ft under its eyes)
_sp = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))['spawn']; _e, _f = _sp['eye'], _sp['forward']
pawn.respawn(unreal.Vector(_e[0] * 100, _e[2] * 100, _e[1] * 100 - (5.4 - 5.9 / 2) * 30.48), unreal.Rotator(roll=0.0, pitch=0.0, yaw=math.degrees(math.atan2(_f[2], _f[0]))))
pawn.drive(0.0, 0.0, False, False, False)   # from the start: the keys and the mouse left out while the test runs
if hasattr(pc, 'set_mouse_free'): pc.set_mouse_free(True)   # and the mouse not held by the window (Tab's)
cap = pawn.get_editor_property('capsule_component')
move = pawn.get_movement_component()
def half(): return cap.get_scaled_capsule_half_height()
def loc(): v = pawn.get_actor_location(); return (v.x, v.y, v.z)
def feet(): return loc()[2] - half()
def hspeed(): v = pawn.get_velocity(); return math.hypot(v.x, v.y)
def mode(): return str(move.get_editor_property('movement_mode')).split('.')[-1]
def eye_over_feet():
    cam = pawn.get_component_by_class(unreal.CameraComponent)
    return cam.get_world_location().z - feet() if cam else None

def trace(a, b):
    """distance along a -> b to the first blocking surface (the body left out), and the point; None if clear"""
    r = unreal.SystemLibrary.line_trace_single(world, unreal.Vector(*a), unreal.Vector(*b), unreal.TraceTypeQuery.TRACE_TYPE_QUERY1,
                                               True, [pawn], unreal.DrawDebugTrace.NONE, True)
    if isinstance(r, tuple): r = r[1] if r[0] else None
    if not r: return None
    t = r.to_tuple()
    if not t[0]: return None
    p = t[5]; return t[3], (p.x, p.y, p.z)

def box(base, size, yaw):
    """a test box (the engine's 1 m cube, placed by the body's PlaceTestBox: Python cannot spawn in a running game), size (along, across,
    height) cm, its bottom's centre at base"""
    a = pawn.place_test_box(unreal.Vector(*base), unreal.Vector(*size), yaw)
    log('test box', size, 'placed' if a else 'NOT placed')
    return a

def eye_over_floor():
    """the eyes over the floor under them (a trace down), as the viewer measures its eye height"""
    cam = pawn.get_component_by_class(unreal.CameraComponent)
    if not cam: return None
    p = cam.get_world_location(); h = trace((p.x, p.y, p.z), (p.x, p.y, p.z - 400))
    return h[0] if h else None

# ---- the plan: (name, seconds, what to do each frame)
R = {'expected': {'walk_cms': 5.3 * FT, 'run_cms': 11 * FT, 'crouch_cms': 2.2 * FT, 'jump_rise_cm': (12 * FT) ** 2 / (2 * 980),
                  'eye_cm': 5.4 * FT, 'eye_crouch_cm': 3.4 * FT, 'fly_up_cms': 22 * FT, 'step_cm': 1.25 * FT, 'radius_cm': 0.9 * FT}}
st = {'t': 0.0, 'i': 0, 'frames': [], 'samples': []}
lane = {}

def setup_lane():
    """a clear, level 11 m from the spawn: horizontal traces at 20 cm and 150 cm over the feet, and the floor's height every metre"""
    x, y, _ = loc(); f = feet(); best = None
    for k in range(24):
        yaw = k * 15.0; d = (math.cos(math.radians(yaw)), math.sin(math.radians(yaw)))
        if any(trace((x, y, f + h), (x + d[0] * 1100, y + d[1] * 1100, f + h)) for h in (20, 150)): continue
        zs = []
        for m in range(1, 12):
            h = trace((x + d[0] * m * 100, y + d[1] * m * 100, f + 100), (x + d[0] * m * 100, y + d[1] * m * 100, f - 100))
            zs.append(h[1][2] if h else None)
        if None in zs: continue
        dz = max(zs) - min(zs)
        if dz < 3 and (best is None or dz < best[1]): best = (yaw, dz, d)
    if best is None:
        log('no clear level 11 m round the spawn: the step test is left out'); return False
    yaw, dz, d = best; lane.update(yaw=yaw, d=d, x=x, y=y, floor=f)
    log(f'lane: yaw {yaw:.0f} deg, the floor level within {dz:.1f} cm over 11 m')
    # the test step: 30 cm high, from 3 m to 5 m; the test block: 45 cm high, from 8 m
    box((x + d[0] * 400, y + d[1] * 400, f), (200, 300, 30), yaw)
    box((x + d[0] * 900, y + d[1] * 900, f), (200, 300, 45), yaw)
    lane['block_face'] = 800
    pawn.set_look(unreal.Rotator(roll=0.0, pitch=-8.0, yaw=yaw))
    return True

def along(): return (loc()[0] - lane['x']) * lane['d'][0] + (loc()[1] - lane['y']) * lane['d'][1]

def sample(phase):
    st['samples'].append({'phase': phase, 't': round(st['t'], 3), 'along': round(along(), 1) if lane else None, 'feet': round(feet(), 1),
                          'speed': round(hspeed(), 1), 'vz': round(pawn.get_velocity().z, 1), 'half': round(half(), 2), 'mode': mode(),
                          'eye': round(eye_over_feet() or 0, 1)})

plan = [('land', 25.0), ('walk', 8.0), ('jump', 1.0), ('settle', 0.6), ('turn', 0.3), ('run', 3.0), ('stop', 0.8), ('crouch', 3.0),
        ('stand', 1.0), ('fly', 1.0), ('fall', 4.0), ('shot_stand', 2.5), ('shot_crouch', 2.5)]
asked = []

# ---- v2.7.10: E and the ways
WAYS = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))['ways']
CLIMB, PACE_WALK, STEP_CM = 5.2 * FT, 5.3 * FT, 1.25 * FT
checks = []
def check(what, ok, detail=''):
    checks.append((what, bool(ok))); log(('ok   ' if ok else 'FAIL ') + what + (f'   ({detail})' if detail else ''))
def shot(name): con('shot showui'); asked.append(name); log('picture', name)
def yaw_to(a, b): return math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
def half_stand(): return 5.9 * FT / 2
def put(xy, z, yaw, pitch=-8.0):
    """the body standing at a point (its feet at z), looking along yaw"""
    pawn.drive(0.0, 0.0, False, False, False)
    pawn.respawn(unreal.Vector(xy[0], xy[1], z + half_stand() + 3), unreal.Rotator(roll=0.0, pitch=pitch, yaw=yaw))
under = {}   # what the feet were on since last asked: frames by kind (get_underfoot, every frame)
def counts():
    c = dict(under); under.clear(); return c
def rungs(l): return (l['hang'][0] + l['wall'][0] * 1.15 * FT, l['hang'][1] + l['wall'][1] * 1.15 * FT)
LADDER_TESTS = [(i, start) for i, start in ((2, 'foot'), (0, 'head')) if i < len(WAYS['ladders'])]
for i, start in LADDER_TESTS:
    l = WAYS['ladders'][i]; t = (l['top'] - l['bottom']) / CLIMB + 1.6
    plan += [(f'ladder{i}_go', 1.2), (f'ladder{i}_leg1', t), (f'ladder{i}_turn', 0.6), (f'ladder{i}_leg2', t)]
for k, c in enumerate(WAYS['climbs']):
    ln = abs(c['max'][c['axis']] - c['min'][c['axis']]); t = ln / (0.4 * PACE_WALK * (2.2 / 5.3 if k == 0 else 1)) + 2.0   # (v2.19.10: under the duct of B5's west stair the body goes bent, slower)
    plan += [(f'stair{k}_go', 1.2), (f'stair{k}_up', t), (f'stair{k}_on', 0.8), (f'stair{k}_turn', 0.6), (f'stair{k}_down', t)]
plan += [('door_go', 1.0), ('door_walk', 2.5), ('door_use', 1.5), ('door_through', 3.0), ('hidden', 1.5)]
GRATE = next((g for g in WAYS['surfaces'] if g['kind'] == 'grate'), None)
if GRATE: plan += [('grate_find', 0.1), ('grate_stand0', 2.0), ('grate_stand1', 2.0), ('grate_stand2', 2.0), ('grate_walk', 2.3)]
W = {}   # the ways' results
SITE = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))
if SITE.get('covers'):
    plan += [('cover_find', 0.1), ('cover_look', 1.0), ('cover_lift', 2.0), ('cover_seen', 0.5), ('cover_drop', 2.5), ('cover_in', 0.6), ('cover_out', 1.6), ('cover_close', 0.6),
             ('cover_back', 2.0), ('cover_on', 0.8), ('cover_walk', 1.4), ('cover_all', 1.5), ('cover_allback', 0.3), ('pipe_in', 1.6), ('pipe_out', 1.8), ('pipe_back', 1.6)]

def sphere_down(x, y, z0, z1, r=15.0):
    """where a ball of radius r let down from z0 to z1 first touches (its contact's height, cm), or None"""
    h = unreal.SystemLibrary.sphere_trace_single(world, unreal.Vector(x, y, z0), unreal.Vector(x, y, z1), r, unreal.TraceTypeQuery.TRACE_TYPE_QUERY1,
                                                 False, [pawn], unreal.DrawDebugTrace.NONE, True)
    if isinstance(h, tuple): h = h[1] if h[0] else None
    t = h.to_tuple() if h else None
    return t[5].z if t and t[0] else None

def grate_spots():
    """spots on the grating 2 ft apart where a ball (15 cm) lets down on to the bars' top within 2 cm, there and 1 ft round; three apart, and a
    run of five along x for the walk"""
    top = GRATE['max'][2]; ok = set(); step = 2 * FT
    nx = int((GRATE['max'][0] - GRATE['min'][0] - 2 * FT) // step); ny = int((GRATE['max'][1] - GRATE['min'][1] - 2 * FT) // step)
    for i in range(nx + 1):
        for j in range(ny + 1):
            x, y = GRATE['min'][0] + FT + i * step, GRATE['min'][1] + FT + j * step
            if all((z := sphere_down(x + dx, y + dy, top + 100, top - 100)) is not None and abs(z - top) < 2 for dx, dy in ((0, 0), (FT, 0), (-FT, 0), (0, FT), (0, -FT))):
                ok.add((i, j))
    pts = sorted(ok); spread = [pts[0], pts[len(pts) // 2], pts[-1]] if pts else []
    run = next((p for p in pts if all((p[0] + k, p[1]) in ok for k in range(1, 5))), None)
    W['grate_spots'] = {'top': top, 'of': (nx + 1) * (ny + 1), 'ok': len(pts)}
    xy = lambda p: (GRATE['min'][0] + FT + p[0] * step, GRATE['min'][1] + FT + p[1] * step)
    return top, [xy(p) for p in spread], (xy(run) if run else None)

def xyz(v): return (v.x, v.y, v.z)
def look_at(p):
    """the view turned from the standing eyes to a point"""
    e = pawn.get_component_by_class(unreal.CameraComponent).get_world_location(); d = (p[0] - e.x, p[1] - e.y, p[2] - e.z)
    pawn.set_look(unreal.Rotator(roll=0.0, pitch=math.degrees(math.atan2(d[2], math.hypot(d[0], d[1]))), yaw=math.degrees(math.atan2(d[1], d[0]))))
    return math.sqrt(sum(x * x for x in d))
C = {}   # the cover tried
def begin_cover(name):
    if name == 'cover_find':
        # (v2.17.1: a machine or a pipe may stand by a plate now, and pipes lie in some trenches: the plates themselves are tried without them; that each plate without a place has a machine or a pipe
        #  by it is what comes out: with these away every one has its place; then the trench with the 4" return in it: a body that drops in there gets out again)
        A = unreal.GameplayStatics.get_all_actors_of_class(world, unreal.WTCCover); C['shut_in'] = sum(xyz(a.find_place()) == (0.0, 0.0, 0.0) for a in A); log('plates with no room to be set down while the machines and pipes stand:', C['shut_in'], 'of', len(A))
        for o in ('mechanical', 'plumbing', 'electrical', 'firealarm'): pc.set_option('show.' + o, 0)
        A = unreal.GameplayStatics.get_all_actors_of_class(world, unreal.WTCCover); t = time.time(); places = [a.find_place() for a in A]; ms = (time.time() - t) * 1000
        C['all'] = list(A); none = [xyz(a.get_home()) for a, p in zip(A, places) if xyz(p) == (0.0, 0.0, 0.0)]
        check('covers: every trench plate there, each with a clear place to be set down', len(A) == len(SITE['covers']) and not none,
              f'{len(A)} of {len(SITE["covers"])}, without a place {len(none)} {[[round(x / FT, 1) for x in n] for n in none[:4]]}; {ms / max(1, len(A)):.2f} ms each')
        # one with its trench along x, near the middle of the south run, plates on both sides of it
        pick = sorted((a for a in A if a.get_actor_bounds(False)[1].x > 55 and a.get_actor_bounds(False)[1].y < 40), key=lambda a: math.hypot(a.get_home().x + 35 * FT, a.get_home().y - 77.2 * FT))[0]
        h = xyz(pick.get_home()); p = xyz(pick.find_place()); side = 1 if p[1] > h[1] else -1
        C.update(it=pick, home=h, top=h[2] + pick.get_actor_bounds(False)[1].z, stand=(h[0], h[1] - side * 2.2 * FT), side=side)
        log('cover tried at (ft)', [round(x / FT, 2) for x in h], 'its place', [round(x / FT, 2) for x in p])
    elif name == 'cover_look': put(C['stand'], C['top'], 90.0 * C['side'])
    elif name == 'cover_lift': C['hint'] = pawn.get_hint(); C['used'] = pawn.use()
    elif name == 'cover_seen': look_at(xyz(C['it'].get_actor_location()))
    elif name == 'cover_drop':
        pawn.set_look(unreal.Rotator(roll=0.0, pitch=-30.0, yaw=90.0 * C['side'])); pawn.drive(1.0, 0.0, False, False, False)
    elif name == 'cover_in': p = xyz(C['it'].get_actor_location()); look_at((p[0], p[1] - C['side'] * 20, p[2]))
    elif name == 'cover_out': pawn.set_look(unreal.Rotator(roll=0.0, pitch=-20.0, yaw=-90.0 * C['side']))
    elif name == 'cover_close': put(C['stand'], C['top'], 90.0 * C['side'])
    elif name == 'cover_back': C['hint_back'] = pawn.get_hint(); C['used_back'] = pawn.use()
    elif name == 'cover_on': put(C['home'], C['top'], 0.0, -88.0)
    elif name == 'cover_walk': counts(); pawn.set_look(unreal.Rotator(roll=0.0, pitch=-20.0, yaw=0.0)); pawn.drive(1.0, 0.0, False, False, False)
    elif name == 'cover_all':
        put(C['stand'], C['top'], 90.0 * C['side']); t = time.time(); C['lifted'] = [a.lift(True) for a in C['all']]; C['all_ms'] = (time.time() - t) * 1000
        pawn.set_look(unreal.Rotator(roll=0.0, pitch=-22.0, yaw=30.0 * C['side']))
    elif name == 'cover_allback': C['backed'] = [a.lift(True) for a, l in zip(C['all'], C['lifted']) if l]
    elif name == 'pipe_in':
        for o in ('mechanical', 'plumbing', 'electrical', 'firealarm'): pc.set_option('show.' + o, 1)
        C['pipe_up'] = C['it'].lift(True); put(C['home'], C['top'], 90.0 * C['side'])
    elif name == 'pipe_out': C['deep'] = feet() - C['top']; pawn.set_look(unreal.Rotator(roll=0.0, pitch=-20.0, yaw=-90.0 * C['side'])); pawn.drive(1.0, 0.0, False, True, False)
    elif name == 'pipe_back': pawn.drive(0.0, 0.0, False, False, False); C['up'] = feet() - C['top']; put(C['stand'], C['top'], 90.0 * C['side']); C['pipe_shut'] = C['it'].lift(True)

def during_cover(name, t):
    if name == 'cover_look' and t >= 0.3 and not C.get('looked'): C['looked'] = True; C['far'] = look_at((C['home'][0], C['home'][1], C['top']))
    if name == 'cover_look' and t >= 0.6 and 'cover_hint' not in asked: shot('cover_hint')
    if name == 'cover_lift' and t >= 0.65 and 'cover_lift' not in asked: C['mid'] = xyz(C['it'].get_actor_location()); shot('cover_lift')
    if name == 'cover_drop' and feet() < C['top'] - 40: pawn.drive(0.0, 0.0, False, False, False)
    if name == 'cover_in' and t >= 0.3 and 'cover_in' not in asked: shot('cover_in')
    if name == 'cover_out' and t >= 0.2 and not C.get('jumped'): C['jumped'] = True; pawn.drive(1.0, 0.0, False, True, False)
    if name == 'cover_out' and t >= 1.1: pawn.drive(0.0, 0.0, False, False, False)
    if name == 'cover_close' and t >= 0.3 and not C.get('looked2'): C['looked2'] = True; p = xyz(C['it'].get_actor_location()); look_at((p[0], p[1] - C['side'] * 20, p[2]))
    if name == 'cover_all' and t >= 1.0 and 'cover_all' not in asked: shot('cover_all')

def end_cover(name, S):
    it, top = C['it'], C['top']; p = xyz(it.get_actor_location()); z = pawn and feet() - top
    if name == 'cover_look': check('cover: looked at within 7 ft, it is offered', pawn.get_hint() == 'E   lift the cover aside', f'{pawn.get_hint()!r} from {C["far"] / FT:.1f} ft')
    elif name == 'cover_lift':
        d = (p[0] - C['home'][0], p[1] - C['home'][1], p[2] - C['home'][2]); r = it.get_actor_rotation(); o = sphere_down(C['home'][0], C['home'][1], top + 50, top - 120)
        check('cover: E lifts it, carried over and set down flat on the floor beside the trench', C['used'] and it.is_aside() and not it.is_on_its_way() and
              max(abs(r.pitch), abs(r.roll), abs(r.yaw)) < 0.01 and math.hypot(d[0], d[1]) > 60 and 0 < d[2] < 2, f'moved {d[0] / FT:+.2f}, {d[1] / FT:+.2f} ft, {d[2]:+.2f} cm; at 0.65 s {C["mid"][2] - C["home"][2]:+.0f} cm up')
        check('cover: the trench open under it', o is not None and abs((top - o) - 25 * 2.54) < 1.0, f'{(top - o) / 2.54 if o is not None else None} in deep (2\'-1")')
    elif name == 'cover_drop': check('cover: the body walks into the open trench and stands on its floor', abs(z + 63.5) < 4 and mode().startswith('MOVE_WALKING'), f'feet {z:+.1f} cm, {(loc()[1] - C["home"][1]) * C["side"]:+.0f} cm from its middle, mode {mode()}')
    elif name == 'cover_in':
        h = pawn.get_hint(); u = pawn.use(); check('cover: not put back over the body in the trench', h == 'step out of the trench to put the cover back' and not u and it.is_aside(), f'{h!r}, use {u}')
    elif name == 'cover_out': check('cover: a jump out of the trench', (abs(z) < 4 or abs(z - 27.5) < 4) and   # (v2.14.9: or on the 10" pad beside it)
                                   mode().startswith('MOVE_WALKING'), f'feet {z:+.1f} cm, mode {mode()}')
    elif name == 'cover_back':
        e = math.dist(p, C['home']); check('cover: put back exactly where it lay', C['hint_back'] == 'E   put the cover back' and C['used_back'] and not it.is_aside() and e < 0.01, f'{C["hint_back"]!r}, {e:.4f} cm off')
    elif name == 'cover_on':
        h = pawn.get_hint(); u = pawn.use(); check('cover: not lifted from under the body', h == 'step off the cover to lift it' and not u and not it.is_aside(), f'{h!r}, use {u}')
    elif name == 'cover_walk':
        pawn.drive(0.0, 0.0, False, False, False); f = [s['feet'] - top for s in S]; n = counts()
        check('cover: walked across, level and solid, the feet on \'plate\'', -1 < min(f) and max(f) < 4 and n.get('plate', 0) >= 5, f'feet {min(f):+.1f} .. {max(f):+.1f} cm, {n}')
    elif name == 'cover_all': check('covers: all set aside at once, none on another', all(C['lifted']), f'{sum(C["lifted"])} of {len(C["lifted"])}, {C["all_ms"]:.0f} ms; not: {[[round(x / FT, 1) for x in xyz(a.get_home())] for a, l in zip(C["all"], C["lifted"]) if not l]}')
    elif name == 'pipe_back': check('cover: the trench with a pipe in it: a body that drops in jumps out again', C['pipe_up'] and C['pipe_shut'] and C['deep'] < -1 and C['up'] > -4, f"lay {C['deep']:+.1f} cm from the floor, came out at {C['up']:+.1f} cm; put back {C['pipe_shut']}")
    elif name == 'cover_allback':
        off = max(math.dist(xyz(a.get_actor_location()), xyz(a.get_home())) for a in C['all']); check('covers: all put back', all(C['backed']) and off < 0.01 and not any(a.is_aside() for a in C['all']), f'at most {off:.4f} cm off')

def begin(name):
    log('--', name)
    if name.startswith(('cover', 'pipe_')): return begin_cover(name)
    if name.startswith('grate'):
        if name == 'grate_find':
            W['grate'] = grate_spots(); log('grating: top', round(W['grate'][0], 1), 'spots', W['grate_spots'], 'walk from', W['grate'][2])
        elif name.startswith('grate_stand'):
            top, spots, _ = W['grate']; i = int(name[-1])
            if i < len(spots): put(spots[i], top, 0.0); W[name] = {'at': spots[i]}
        elif name == 'grate_walk' and W['grate'][2]:
            counts(); put(W['grate'][2], W['grate'][0], 0.0); W[name] = {'at': W['grate'][2]}
        return
    if name.startswith(('ladder', 'stair', 'door', 'hidden')): return begin_way(name)
    if name == 'walk':
        counts()
        if setup_lane():
            R['floor'] = lane['floor']; pawn.drive(1.0, 0.0, False, False, False)
        else: pawn.drive(1.0, 0.0, False, False, False)
    elif name == 'jump': R['jump_from'] = feet(); pawn.drive(1.0, 0.0, False, True, False)
    elif name == 'settle': pawn.drive(0.0, 0.0, False, False, False)
    elif name == 'turn':
        pawn.drive(0.0, 0.0, False, False, False)
        if lane: pawn.set_look(unreal.Rotator(roll=0.0, pitch=-8.0, yaw=lane['yaw'] + 180))
    elif name == 'run': pawn.drive(1.0, 0.0, True, False, False)
    elif name == 'stop': pawn.drive(0.0, 0.0, False, False, False)
    elif name == 'crouch': pawn.drive(1.0, 0.0, False, False, True)
    elif name == 'stand': pawn.drive(0.0, 0.0, False, False, False)
    elif name == 'fly': R['fly_from'] = feet(); pawn.set_god(True); pawn.drive(0.0, 0.0, False, True, False)
    elif name == 'fall': R['fly_top'] = feet(); pawn.drive(0.0, 0.0, False, False, False); pawn.set_god(False)
    elif name == 'shot_stand':
        pawn.drive(0.0, 0.0, False, False, False); pawn.set_god(True)
        sp = R['spawn']; pawn.set_eye_at(unreal.Vector(sp[0], sp[1], R['land_feet'] + 5.4 * FT), unreal.Rotator(roll=0.0, pitch=-4.0, yaw=lane.get('yaw', 0.0)))
        pawn.set_god(False)
    elif name == 'shot_crouch': pawn.drive(0.0, 0.0, False, False, True)

def during(name, t, dur):
    if name.startswith(('cover', 'pipe_')): return during_cover(name, t)
    if name == 'grate_walk' and t >= 0.3 and not st.get('grate_go'): st['grate_go'] = True; pawn.drive(1.0, 0.0, False, False, False)
    if name.startswith(('ladder', 'stair', 'door')): return during_way(name, t, dur)
    if name == 'jump' and t >= 0.15 and not st.get('jump_let_go'): st['jump_let_go'] = True; pawn.drive(1.0, 0.0, False, False, False)   # Space let go: one jump
    if name == 'shot_stand' and t >= 2.0 and 'shot_stand' not in asked: con('HighResShot 1'); asked.append('shot_stand')
    if name == 'shot_crouch' and t >= 2.0 and 'shot_crouch' not in asked: con('HighResShot 1'); asked.append('shot_crouch')

def end(name):
    S = [s for s in st['samples'] if s['phase'] == name]
    if name.startswith('grate'): return end_grate(name, S)
    if name.startswith(('cover', 'pipe_')): return end_cover(name, S)
    if name.startswith(('ladder', 'stair', 'door', 'hidden')): return end_way(name, S)
    if name == 'land':
        R['spawn'] = loc(); R['land_feet'] = feet(); R['land_mode'] = mode()
        R['land_eye'] = eye_over_feet(); R['eye_over_floor_cm'] = eye_over_floor()
        log(f'landed: feet z {feet():.1f} cm, mode {mode()}, eyes {R["land_eye"]:.1f} cm over the capsule\'s bottom, {R["eye_over_floor_cm"]:.1f} over the floor')
    elif name == 'walk':
        steady = [s['speed'] for s in S if 0.5 <= s['t'] - S[0]['t'] <= 1.4]
        R['walk_cms'] = sum(steady) / max(1, len(steady))
        if lane:
            on_step = [s['feet'] - lane['floor'] for s in S if 330 <= (s['along'] or 0) <= 470]
            R['step_up_cm'] = max(on_step) if on_step else None
            R['stopped_at'] = S[-1]['along']; R['gap_to_block_cm'] = lane['block_face'] - S[-1]['along']
            R['speed_at_block'] = S[-1]['speed']
            log(f"walk {R['walk_cms']:.1f} cm/s; on the 30 cm step: feet up {R['step_up_cm']} cm; stopped at {R['stopped_at']:.1f} cm along, "
                f"{R['gap_to_block_cm']:.1f} cm from the 45 cm block's face, speed {R['speed_at_block']:.1f}")
        c = counts(); check('the lane: the feet on \'concrete\', the test boxes nothing', c.get('concrete', 0) >= 20 and set(c) == {'concrete'}, c or 'none')
    elif name == 'jump':
        R['jump_rise_cm'] = max(s['feet'] for s in S) - R['jump_from']
        log(f"jump: up {R['jump_rise_cm']:.1f} cm")
    elif name == 'settle':
        R['on_block_cm'] = feet() - R.get('floor', R['land_feet'])
        log(f"after the jump, the feet {R['on_block_cm']:.1f} cm over the floor (the block is 45)")
    elif name == 'run':
        steady = [s['speed'] for s in S if 0.6 <= s['t'] - S[0]['t']]
        R['run_cms'] = sum(steady) / max(1, len(steady)); log(f"run {R['run_cms']:.1f} cm/s")
    elif name == 'crouch':
        steady = [s for s in S if 0.6 <= s['t'] - S[0]['t']]
        R['crouch_cms'] = sum(s['speed'] for s in steady) / max(1, len(steady)); R['crouch_half_cm'] = half(); R['eye_crouch_cm'] = eye_over_floor()
        R['crouch_radius_cm'] = cap.get_scaled_capsule_radius()
        log(f"crouch {R['crouch_cms']:.1f} cm/s, half height {half():.2f}, radius {R['crouch_radius_cm']:.2f}, eyes {R['eye_crouch_cm']:.1f} cm over the floor")
    elif name == 'stand':
        R['eye_stand_again_cm'] = eye_over_floor(); log(f"stood: eyes {R['eye_stand_again_cm']:.1f} cm over the floor, radius {cap.get_scaled_capsule_radius():.2f}")
    elif name == 'fly':
        ups = [s['vz'] for s in S if 0.3 <= s['t'] - S[0]['t']]
        R['fly_up_cms'] = sum(ups) / max(1, len(ups)); log(f"fly up {R['fly_up_cms']:.1f} cm/s, mode {mode()}")
    elif name == 'fall':
        R['fall_landed_mode'] = mode(); R['fall_feet'] = feet()
        log(f"flight left {R['fly_top'] - R['fly_from']:.0f} cm up: fell {R['fly_top'] - R['fall_feet']:.0f} cm and landed (mode {mode()}); "
            f"{R['fall_feet'] - R['fly_from']:.0f} cm over where it took off (on whatever it flew up through)")

# v2.15.18: a ladder with nothing to step off on to at its top (its head is its hang: F.E. 50's pit): the body stops there, still on it, and climbs down again
# (v2.15.19: or its way off is shut: the pit's, behind the hoistway doors: run.py doors tries it with them open)
def closed_top(l): return math.hypot(l['head'][0] - l['hang'][0], l['head'][1] - l['hang'][1]) < 1 or 'Freight Elevator 50' in l['name']
def begin_way(name):
    sample_hold.clear()
    if name.startswith('ladder'):
        i = int(name[6:].split('_')[0]); l = WAYS['ladders'][i]; start = dict(LADDER_TESTS)[i]; leg = name.split('_')[1]
        first, other = (l['foot'], l['head']) if start == 'foot' else (l['head'], l['foot'])
        z_first, z_other = (l['bottom'], l['top']) if start == 'foot' else (l['top'], l['bottom'])
        if leg == 'go': put(first, z_first, yaw_to(first, rungs(l)))
        elif leg == 'turn': pawn.drive(0.0, 0.0, False, False, False); pawn.set_look(unreal.Rotator(roll=0.0, pitch=-8.0, yaw=yaw_to(other, rungs(l))))
        else:
            keep = leg == 'leg2' and start == 'foot' and closed_top(l)   # (E would let go)
            W[name] = {'hint_before': pawn.get_hint(), 'keep': keep, 'used': keep or pawn.use(), 'hold': pawn.get_hold(), 'from': feet(), 't0': st['t'], 'seen_on': True}
            up = (leg == 'leg1') == (start == 'foot')
            pawn.drive(1.0 if up else -1.0, 0.0, False, False, False); W[name]['up'] = up
    elif name.startswith('stair'):
        k = int(name[5:].split('_')[0]); c = WAYS['climbs'][k]; leg = name.split('_')[1]; ax = c['axis']
        s_ = 1 if c['b'][0] > c['a'][0] else -1; mid = (c['min'][1 - ax] + c['max'][1 - ax]) / 2
        yaw_up = (0.0 if s_ > 0 else 180.0) if ax == 0 else (90.0 if s_ > 0 else -90.0)
        if leg == 'go':
            # the floors round its ends (traced down at its middle, from beyond each end to its first tread / last nosing)
            for end, e0, z0, sg in (('foot', c['a'][0], c['a'][1], -s_), ('head', c['b'][0], c['b'][1], s_)):
                got = []
                for off in (90, 60, 37, 20, 0):
                    al = e0 + sg * off; xy = (al, mid) if ax == 0 else (mid, al)
                    h = trace((xy[0], xy[1], z0 + 100), (xy[0], xy[1], z0 - 600)); got.append(f'{off}: {h[1][2] - z0:+.0f}' if h else f'{off}: none')
                log(f'stair {k}: the floor beyond its {end} (cm out: the floor over the line\'s end):', ', '.join(got))
            # on its line, inside its area at its foot (0.9 ft before the first tread)
            along = c['a'][0] - s_ * 0.9 * FT; xy = (along, mid) if ax == 0 else (mid, along)
            put(xy, c['a'][1], yaw_up)
        elif leg in ('up', 'down', 'on'): counts(); pawn.drive(1.0, 0.0, False, False, False); W[name] = {'from': feet(), 't0': st['t'], 'seen_on': leg != 'on' and bool(pawn.get_hold())}
        elif leg == 'turn':
            # back on its line at its head (0.9 ft beyond its last nosing), facing down
            along = c['b'][0] + s_ * 0.9 * FT; xy = (along, mid) if ax == 0 else (mid, along)
            put(xy, c['b'][1], yaw_up + 180)
    elif name == 'door_go':
        if not lane: return
        d = lane['d']; right = (-d[1], d[0]); A = 150.0; w_ = 3 * FT
        hinge = (lane['x'] + d[0] * A + right[0] * w_ / 2, lane['y'] + d[1] * A + right[1] * w_ / 2, lane['floor'])
        W['door'] = pawn.place_test_door(unreal.Vector(*hinge), lane['yaw'] - 90, w_, 7 * FT)
        put((lane['x'], lane['y']), lane['floor'], lane['yaw'], -4.0); W['door_face'] = A
    elif name == 'door_walk': pawn.drive(1.0, 0.0, False, False, False)
    elif name == 'door_use':
        pawn.drive(0.0, 0.0, False, False, False); W['door_hint'] = pawn.get_hint(); W['door_used'] = pawn.use()
    elif name == 'door_through': pawn.drive(1.0, 0.0, False, False, False)
    elif name == 'hidden':
        pc.set_option('show.architectural', 0)
        l = WAYS['ladders'][2] if len(WAYS['ladders']) > 2 else WAYS['ladders'][0]; put(l['foot'], l['bottom'], yaw_to(l['foot'], rungs(l))); W['hidden_ladder'] = l['layer']

sample_hold = []
def during_way(name, t, dur):
    h = pawn.get_hold(); sample_hold.append((round(t, 3), h, round(feet(), 1), round(hspeed(), 1), round(pawn.get_velocity().z, 1), bool(pawn.get_editor_property('is_crouched'))))
    # off a ladder (or a steep stair) at its end, the key let go, as a player would (else it walks on)
    if name.startswith(('ladder', 'stair')) and name.endswith(('_leg1', '_leg2', '_up', '_down')):
        r = W.setdefault(name, {})
        if h: r['seen_on'] = True
        elif r.get('seen_on') and not r.get('let_go'): r['let_go'] = round(t, 3); pawn.drive(0.0, 0.0, False, False, False)
    if name.startswith('ladder') and name.endswith('_go') and t >= 0.9 and name + '_hint' not in W:
        W[name + '_hint'] = pawn.get_hint()
        if name.startswith('ladder2'): shot('ladder_hint')
    if name.startswith('ladder') and name.endswith('_leg1') and name.startswith('ladder2') and 'ladder_on' not in asked and h.startswith('ladder ') and feet() > WAYS['ladders'][2]['bottom'] + 180:
        w_ = WAYS['ladders'][2]['wall']; pawn.set_look(unreal.Rotator(roll=0.0, pitch=25.0, yaw=math.degrees(math.atan2(w_[1], w_[0])))); shot('ladder_on')
    if name.startswith('stair') and name.endswith('_up') and 'stair_on' not in asked and h.startswith('stair ') and t > 1.2: shot('stair_on')
    if name == 'door_through' and t >= 0.2 and 'door_open' not in asked: shot('door_open')

def end_way(name, S):
    H = list(sample_hold)
    if name.startswith('ladder'):
        i = int(name[6:].split('_')[0]); l = WAYS['ladders'][i]; leg = name.split('_')[1]
        if leg == 'go':
            check(f'ladder {i} ({l["name"]}): offered from its {dict(LADDER_TESTS)[i]}', W[name + '_hint'] == 'E   climb the ladder', repr(W[name + '_hint']))
            return
        if leg == 'turn': return
        r = W[name]; up = r['up']; end_xy = l['head'] if up else l['foot']; end_z = l['top'] if up else l['bottom']
        on = [x for x in H if x[1] == f'ladder {i}']; off_at = next((x[0] for x in H if on and x[0] > on[-1][0] and x[1] == ''), None)
        speeds = sorted(abs(x[4]) for x in on[len(on) // 4: -len(on) // 4 or None])
        v = speeds[len(speeds) // 2] if speeds else 0
        p = loc(); dxy = math.hypot(p[0] - end_xy[0], p[1] - end_xy[1]); dz = feet() - end_z
        n = counts()
        what = f'ladder {i} {"up" if up else "down"}'
        check(f'{what}: E takes hold (the hint {r["hint_before"]!r})', r['used'] and r['hold'] == f'ladder {i}' and (r['hint_before'].endswith('E let go') if r['keep'] else r['hint_before'] == 'E   climb the ladder'), r['hold'])
        check(f'{what}: climbed at {v:.1f} cm/s (5.2 ft/s = {CLIMB:.1f})', abs(v - CLIMB) < 3, f'{len(on)} frames on it')
        # (off at the step-off point at the end's height; where that is over a lower floor, as behind a pit's curb, the body drops on to it)
        if up and closed_top(l):
            check(f'{what}: it ends there: the body stops on it, on this side of the wall', pawn.get_hold() == f'ladder {i}' and math.hypot(p[0] - l['hang'][0], p[1] - l['hang'][1]) < 1 and abs(dz) < 1, f'{math.hypot(p[0] - l["hang"][0], p[1] - l["hang"][1]):.1f} cm from its line, feet {dz:+.1f} cm, hold {pawn.get_hold()!r}')
        else: check(f'{what}: off at its {"top" if up else "foot"} on the step-off point', off_at is not None and dxy < 15 and -35 < dz < 8 and pawn.get_hold() == '',
              f'{dxy:.1f} cm from it, feet {dz:+.1f} cm, mode {mode()}, off {off_at} s into the leg')
        check(f'{what}: the feet on its rungs', n.get('rung', 0) >= 20, n)
        W[name].update(v=v, dxy=dxy, dz=dz, under=n)
    elif name.startswith('stair'):
        k = int(name[5:].split('_')[0]); c = WAYS['climbs'][k]; leg = name.split('_')[1]
        if leg in ('go', 'turn'): return
        n = counts()
        if leg == 'on':
            W[name] = {'under': n}; dz = feet() - c['b'][1]; log(f'stair {k}: on beyond its head {n}')
            # v2.7.12: and still up there (up the shaft's stair the body fell through the grating at once, the user)
            check(f'stair {k}: beyond its head the body stays on the floor there', -STEP_CM < dz < 6 and mode().startswith('MOVE_WALKING'), f'feet {dz:+.1f} cm, mode {mode()}')
            return
        on = [x for x in H if x[1] == f'stair {k}']
        end_z = c['b'][1] if leg == 'up' else c['a'][1]; dz = feet() - end_z
        what = f'stair {k} {leg}'
        # (v2.17.1: a duct hangs low over the head of B5's west stair (M-A-2; the user, 2026-12-25: "it's fine"): the body goes bent there, at the pace of one that crouches; v2.17.3: upright and bent
        #  each held to its own pace, wherever on the stair it bends; on every other stair nothing makes it bend)
        for bent in (False, True):
            part = [x[3] for x in on if x[5] == bent]; hs = sorted(part[len(part) // 4: -len(part) // 4 or None]); pace = 0.4 * PACE_WALK * (2.2 / 5.3 if bent else 1)
            if bent and k != 0: check(f'{what}: nothing hangs so low that the body bends', not part, f'{len(part)} frames bent'); continue
            if len(part) < 12: continue
            v = hs[len(hs) // 2]; check(f'{what}: on its line{", bent under the duct," if bent else ""} at {v:.1f} cm/s (0.4 x {"2.2" if bent else "5.3"} ft/s = {pace:.1f})', abs(v - pace) < 4, f'{len(part)} frames on it')
        check(f'{what}: it was on its line', len(on) >= 12, f'{len(on)} frames')
        # (the floor there at the line's height; where it is lower by less than a step, the body steps down on to it, as the viewer's)
        check(f'{what}: off on the floor at its {"head" if leg == "up" else "foot"}', on and pawn.get_hold() == '' and -STEP_CM < dz < 6 and mode().startswith('MOVE_WALKING'),
              f'feet {dz:+.1f} cm from the line\'s end, mode {mode()}')
        check(f'{what}: the feet on \'stair\'', n.get('stair', 0) >= 20, n)
        W[name].update({'v': v, 'dz': dz, 'under': n, 'frames_on': len(on)})
    elif name == 'door_walk':
        a = along(); W['door_stopped'] = a
        check('door: closed, it stops the body', W.get('door') and abs((W['door_face'] - a) - 0.9 * FT) < 6, f'stopped {W["door_face"] - a:.1f} cm from its face (the body\'s radius {0.9 * FT:.1f})')
    elif name == 'door_use':
        o = W['door'].get_open() if W.get('door') else 0
        check('door: E looking at it opens it', W.get('door_used') and W.get('door_hint') == 'E   open the door' and o > 0.99, f'hint {W.get("door_hint")!r}, open {o:.2f} after 1.5 s')
    elif name == 'door_through':
        a = along() if lane else 0; check('door: open, the body walks through', lane and a > W.get('door_face', 0) + 100, f'{a - W.get("door_face", 0):.0f} cm past it')
    elif name == 'hidden':
        h = pawn.get_hint(); u = pawn.use()
        check(f'hidden: the architectural layer hidden, its ladder neither offered nor taken', h == '' and not u and pawn.get_hold() == '', f'hint {h!r}, use {u}')
        pc.set_option('show.architectural', 1)

def end_grate(name, S):
    top = W['grate'][0]
    if name == 'grate_find':
        check('grating: spots to stand on found (a ball let down lands on the bars\' top)', len(W['grate'][1]) == 3 and W['grate'][2], W['grate_spots']); return
    r = W.get(name)
    if not r: check(f'{name}: (no spot)', False); return
    p = loc(); drift = math.hypot(p[0] - r['at'][0], p[1] - r['at'][1]); dz = feet() - top
    if name.startswith('grate_stand'):
        late = [s for s in S if s['t'] - S[0]['t'] >= 1.0]; v = max((s['speed'] for s in late), default=0)
        check(f'grating: stands still on its bars ({name[-1]})', abs(dz) < 3 and drift < 5 and v < 1 and mode().startswith('MOVE_WALKING'),
              f'feet {dz:+.1f} cm from the bars\' top, moved {drift:.1f} cm, speed {v:.1f} in its last second, mode {mode()}')
    else:
        pawn.drive(0.0, 0.0, False, False, False); st.pop('grate_go', None)
        go = [s for s in S if s['t'] - S[0]['t'] >= 0.6]; lo = min((s['feet'] for s in go), default=0) - top; hi = max((s['feet'] for s in go), default=0) - top
        v = sorted(s['speed'] for s in go)[len(go) // 2] if go else 0; n = counts()
        check('grating: walks across it on its bars', -3 < lo and hi < 3 and abs(v - PACE_WALK) < 8 and mode().startswith('MOVE_WALKING'),
              f'feet {lo:+.1f} .. {hi:+.1f} cm from the top, {v:.1f} cm/s, {drift:.0f} cm walked, mode {mode()}')
        check('grating: the feet on \'grate\'', n.get('grate', 0) >= 20, n)

def collect():
    got = sorted([f for f in glob.glob(os.path.join(unreal.Paths.convert_relative_path_to_full(unreal.Paths.project_saved_dir()), 'Screenshots', '**', '*.png'), recursive=True)
                  if os.path.getmtime(f) >= T0], key=os.path.getmtime)
    for f, name in zip(got, asked): shutil.move(f, os.path.join(SHOTS, name + '.png'))
    log('pictures', len(got), 'of', len(asked))

def tick(dt):
    st['frames'].append(dt)
    name, dur = plan[st['i']]
    if 'p0' not in st: st['p0'] = st['t']; begin(name)
    st['t'] += dt; t = st['t'] - st['p0']
    sample(name); during(name, t, dur)
    if on := str(pawn.get_underfoot()): under[on] = under.get(on, 0) + 1
    if t >= dur:
        end(name); st['i'] += 1; st.pop('p0')
        if st['i'] >= len(plan): finish()

def finish():
    unreal.unregister_slate_post_tick_callback(handle)
    walking = [d for s, d in zip(st['samples'], st['frames']) if s['phase'] in ('walk', 'jump', 'run', 'crouch')]
    ms = sorted(d * 1000 for d in walking)
    if ms:
        R['frames_walking'] = {'n': len(ms), 'fps': round(len(ms) / (sum(ms) / 1000), 1), 'p50': round(ms[len(ms) // 2], 2),
                               'p99': round(ms[int(len(ms) * 0.99)], 2), 'max': round(ms[-1], 2)}
        log('frames while walking', R['frames_walking'])
    # v2.19.1: the steps heard on the whole way, by what they were on
    heard = {k.rsplit(' ', 1)[0]: int(k.rsplit(' ', 1)[1]) for k in str(pawn.take_steps()).split(', ') if ' ' in k}
    check('the steps are heard, each on its own ground', sum(heard.values()) > 20 and len(heard) >= 3, heard)
    def later(dt, n=[0]):
        n[0] += 1
        if n[0] < 90: return
        unreal.unregister_slate_post_tick_callback(h2[0]); collect()
        bad = [w for w, ok in checks if not ok]
        log(f'ways: {len(checks) - len(bad)} of {len(checks)} ok' + (f'; FAILED: {bad}' if bad else ''))
        R['ways'] = {k: v for k, v in W.items() if k != 'door'}; R['checks'] = checks
        json.dump({'results': R, 'samples': st['samples'][::4]}, open(os.path.join(IMPORT, 'walk.json'), 'w', encoding='utf-8'), indent=1, default=str)
        log('done'); LOG.close()
        if os.environ.get('WTC_QUIT') == '1': con('quit')
    h2 = [unreal.register_slate_post_tick_callback(later)]

log('plan', [p[0] for p in plan])
handle = unreal.register_slate_post_tick_callback(tick)
