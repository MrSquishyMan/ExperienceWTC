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
pawn.drive(0.0, 0.0, False, False, False)   # from the start: the keys and the mouse left out while the test runs
try:   # and the mouse not held by the window
    pc.set_editor_property('show_mouse_cursor', True)
    unreal.WidgetBlueprintLibrary.set_input_mode_game_and_ui(pc, None, unreal.MouseLockMode.DO_NOT_LOCK, False)
except Exception as e: log('mouse', e)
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

def begin(name):
    log('--', name)
    if name == 'walk':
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
    if name == 'jump' and t >= 0.15 and not st.get('jump_let_go'): st['jump_let_go'] = True; pawn.drive(1.0, 0.0, False, False, False)   # Space let go: one jump
    if name == 'shot_stand' and t >= 2.0 and 'shot_stand' not in asked: con('HighResShot 1'); asked.append('shot_stand')
    if name == 'shot_crouch' and t >= 2.0 and 'shot_crouch' not in asked: con('HighResShot 1'); asked.append('shot_crouch')

def end(name):
    S = [s for s in st['samples'] if s['phase'] == name]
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
    def later(dt, n=[0]):
        n[0] += 1
        if n[0] < 90: return
        unreal.unregister_slate_post_tick_callback(h2[0]); collect()
        json.dump({'results': R, 'samples': st['samples'][::4]}, open(os.path.join(IMPORT, 'walk.json'), 'w', encoding='utf-8'), indent=1, default=str)
        log('done'); LOG.close()
        if os.environ.get('WTC_QUIT') == '1': con('quit')
    h2 = [unreal.register_slate_post_tick_callback(later)]

log('plan', [p[0] for p in plan])
handle = unreal.register_slate_post_tick_callback(tick)
