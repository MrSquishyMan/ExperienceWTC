"""v2.7.7: the menu test.  The game window opens on the main menu over the live panorama (the camera circling the site); this goes
through what the buttons and keys do, by the same calls (WTCPlayerController): the panels, Explore, the pause menu, Resume, Tab's free mouse,
Main menu, and last Exit (the game closes itself).  Measured: the panorama's frame times (the light drawn live as the camera turns, the menu
over it) and how fast the camera turns (v2.0.22: once in about five minutes).  Pictures with the menus on them (`shot showui`) to
unreal/import/shots/menu/.  Writes unreal/import/menu.json and menu_log.txt.
v2.7.8: the Options (WTCSettings), by the panel's own calls (set_option): a first run starts from the defaults; the frame-rate limits,
measured; the presets reaching the renderer (Low keeps Lumen and the shadows: Config/DefaultScalability.ini); the field of view and the
walking speed reaching the body; the info overlay.  Part 1 leaves choices that are not the defaults; part 2, a second start of the game
(WTC_PART=2), must find them, then sets the defaults back (the panel's Defaults).
Run through the launcher: python unreal/run.py menu   (it sets the player's own settings aside meanwhile)
"""
import glob, json, math, os, shutil, time
import unreal

HERE = os.path.dirname(os.path.abspath(__file__))
IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import'))
SHOTS = os.path.join(IMPORT, 'shots', 'menu'); os.makedirs(SHOTS, exist_ok=True)
PART = int(os.environ.get('WTC_PART', '1'))
WARM, MEASURE = float(os.environ.get('WTC_WARM', 30)), 15.0
LOG = open(os.path.join(IMPORT, 'menu_log.txt'), 'w' if PART == 1 else 'a', encoding='utf-8'); T0 = time.time()
def log(*a):
    s = f'[{PART}:{time.time() - T0:6.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOG.write(s + '\n'); LOG.flush()

world = unreal.find_object(None, '/Game/Maps/Site.Site')
pc = unreal.GameplayStatics.get_player_controller(world, 0); pawn = pc.get_controlled_pawn()
con = lambda c: unreal.SystemLibrary.execute_console_command(world, c)
cvi = lambda n: unreal.SystemLibrary.get_console_variable_int_value(n)
cvf = lambda n: unreal.SystemLibrary.get_console_variable_float_value(n)
R = json.load(open(os.path.join(IMPORT, 'menu.json'), encoding='utf-8')) if PART == 2 else {'checks': []}
def check(name, ok, got=''):
    R['checks'].append({'part': PART, 'check': name, 'ok': bool(ok), 'got': str(got)}); log('ok  ' if ok else 'FAIL', name, got)
def state(): return pc.get_menu_state()
def view(): t = pc.get_view_target(); return t.get_class().get_name() if t else None
def cam(): v = pc.player_camera_manager.get_camera_location(); return (v.x, v.y, v.z)
def paused(): return unreal.GameplayStatics.is_game_paused(world)
def cursor(): return pc.get_editor_property('show_mouse_cursor')
def opt(n): return round(pc.get_option(n), 3)
def hfov(v): return math.degrees(2 * math.atan(math.tan(math.radians(v) / 2) * 16 / 9))

if not hasattr(pc, 'set_option'):
    log('not the v2.7.8 controller: the module is not loaded'); con('quit'); raise SystemExit

asked = []
def shot(name): con('shot showui'); asked.append(name); log('picture', name)

DEFAULTS = {'preset': 3, 'resolution': 100, 'fps': 60, 'display': 0, 'fov': 62, 'bob': 0.5, 'info': 1, 'walk': 5.3, 'sensitivity': 1, 'invert': 0,
            'gi': 3, 'reflections': 3, 'shadows': 3, 'textures': 3, 'distance': 3, 'aa': 3, 'effects': 3, 'post': 3}
CHOSEN = {'preset': 2, 'fps': 120, 'fov': 75, 'bob': 0.25, 'info': 0, 'walk': 7.0, 'sensitivity': 1.5, 'invert': 1}   # part 1's, found by part 2
def same(want):
    got = {k: opt(k) for k in want}
    return all(abs(got[k] - v) < 0.01 for k, v in want.items()), {k: v for k, v in got.items() if abs(v - want[k]) >= 0.01} or 'all as expected'
def renderer(level):
    """what a preset sets in the renderer (sg.* and what they set: Config/DefaultScalability.ini keeps Lumen and the shadows at Low)"""
    return {'sg.GlobalIlluminationQuality': cvi('sg.GlobalIlluminationQuality'), 'r.Lumen.DiffuseIndirect.Allow': cvi('r.Lumen.DiffuseIndirect.Allow'),
            'r.ShadowQuality': cvi('r.ShadowQuality'), 'r.ScreenPercentage': round(cvf('r.ScreenPercentage'), 1),
            'r.LumenScene.SurfaceCache.AtlasSize': cvi('r.LumenScene.SurfaceCache.AtlasSize'), 't.MaxFPS': round(cvf('t.MaxFPS'), 1)}

# ------------------------------------------------------------------------------------------------ part 1
st = {'i': -1, 't': 0.0, 'frames': {}, 'cam': []}
def start():
    check('the game opens on the main menu', state() == 'menu', state())
    check('behind it, the circling camera', view() == 'CameraActor', view())
    check('the mouse is shown on the menu', cursor(), cursor())
    ok, got = same(DEFAULTS); check('a first run: the default settings (Epic at 100%, 60 fps, 62 deg ...)', ok, got)
    r = renderer(3); R['renderer_epic'] = r
    check('Epic in the renderer: Lumen on, at 100%, the frame-rate limit 60', r['r.Lumen.DiffuseIndirect.Allow'] == 1 and r['r.ScreenPercentage'] == 100 and r['t.MaxFPS'] == 60, r)
    pc.set_option('fps', 0)   # the panorama measured without a limit (as the benchmark)
def measure_start(): st['cam'] = [cam()]
def measure_end():
    a, b = st['cam'][0], cam()
    ang = lambda p: math.atan2(p[0] - 108 * 30.48, p[1] - 168 * 30.48)
    d = (ang(b) - ang(a)) % (2 * math.pi); d = min(d, 2 * math.pi - d)
    R['orbit_rad_per_s'] = d / MEASURE
    check('the camera turns about once in five minutes (0.021 rad/s)', abs(R['orbit_rad_per_s'] - 0.021) < 0.003, f"{R['orbit_rad_per_s']:.4f} rad/s")
    r = math.hypot(b[0] - 108 * 30.48, b[1] - 168 * 30.48) / 30.48
    check('560 ft out, 150 ft up', abs(r - 560) < 1 and abs(b[2] / 30.48 - 150) < 1, f'{r:.1f} ft, {b[2] / 30.48:.1f} ft')
def limit(fps): pc.set_option('fps', fps); log('frame-rate limit', fps)
def limit_check(key, fps):
    def f():
        s = stats(st['frames'][key]); R['frames_' + key] = s
        check(f'Frame rate limit {fps}: {fps} fps', abs(s['fps'] - fps) < fps * 0.04, s['fps'])
    return f
def open_panel(p): pc.open_menu_panel(p); check(f'the {p} panel opens', state() == f'menu/{p}', state())
def close_panel(): pc.open_menu_panel(''); check('Back closes it', state() == 'menu', state())
def preset(level, name):
    def f():
        pc.set_option('preset', level); r = renderer(level); R[f'renderer_{name.lower()}'] = r
        res = {0: 50, 1: 71, 2: 87, 3: 100}[level]
        ok = r['sg.GlobalIlluminationQuality'] == level and r['r.ScreenPercentage'] == res and r['r.Lumen.DiffuseIndirect.Allow'] == 1 and r['r.ShadowQuality'] > 0
        check(f'preset {name}: the groups at {level}, {res}%, Lumen and the shadows kept', ok and opt('preset') == level, r)
    return f
def custom():
    pc.set_option('shadows', 1); check('one group changed: the preset reads Custom', opt('preset') == -1, opt('preset'))
    pc.set_option('preset', 3); check('Epic chosen again: every group back', opt('preset') == 3 and opt('shadows') == 3, f"preset {opt('preset')}, shadows {opt('shadows')}")
def explore():
    pc.set_option('fov', 75); pc.set_option('walk', 7.0)
    pc.explore()
    check('Explore: into the walk', state() == 'play', state())
    check('the view is the body\'s eyes', view() == 'WTCCharacter', view())
    check('the mouse is held (no cursor)', not cursor(), cursor())
    starts = unreal.GameplayStatics.get_all_actors_of_class(world, unreal.PlayerStart)
    if starts:
        d = (pawn.get_actor_location() - starts[0].get_actor_location()).length()
        check('the walk starts at the spawn', d < 5, f'{d:.1f} cm from the player start')
    check('Field of view 75 deg: the eyes at 75 vertical', abs(pawn.get_eyes_fov() - hfov(75)) < 0.05, f'{pawn.get_eyes_fov():.2f} deg horizontal (75 vertical: {hfov(75):.2f})')
    pawn.drive(0.0, 0.0, False, False, False)
def walking():
    mws = pawn.get_movement_component().max_walk_speed / 30.48
    check('Walking speed 7.0 ft/s: the body walks at 7.0', abs(mws - 7.0) < 0.01, f'{mws:.2f} ft/s')
    t = pc.get_info_text(); R['info_text'] = t
    check('the info overlay: version, frame rate, elevation', 'v2.7.8' in t and 'fps' in t and 'El ' in t and 'B6' in t, t.replace('\n', ' | '))
def pause():
    pawn.stop_driving(); pc.pause_walk()
    check('Esc: the pause menu', state() == 'pause', state())
    check('the walk is frozen (the game paused)', paused(), paused())
    check('the mouse is shown', cursor(), cursor())
def pause_fov():
    pc.set_option('fov', 70); check('on the pause menu, the field of view changes at once', abs(pawn.get_eyes_fov() - hfov(70)) < 0.05, f'{pawn.get_eyes_fov():.2f}')
    pc.set_option('fov', 75)
def resume():
    pc.resume()
    check('Resume: back into the walk', state() == 'play' and not paused(), f'{state()}, paused {paused()}')
def free():
    pc.set_mouse_free(True); check('Tab: the mouse freed, still walking', state() == 'play/free' and cursor() and not paused(), f'{state()}, cursor {cursor()}')
    pc.set_mouse_free(False); check('Tab again: the mouse taken back', state() == 'play' and not cursor(), f'{state()}, cursor {cursor()}')
def main_menu():
    pc.pause_walk(); pc.show_main_menu()
    check('Main menu (from the pause menu): back to the menu, the game running', state() == 'menu' and not paused(), f'{state()}, paused {paused()}')
    check('behind it, the circling camera again', view() == 'CameraActor', view())
def leave_choices():
    for k, v in CHOSEN.items(): pc.set_option(k, v)
    ok, got = same(CHOSEN); check('part 1 leaves its choices (High, 120 fps, 75 deg, 7.0 ft/s, inverted ...)', ok, got)
    R['renderer_high'] = renderer(2)

if PART == 1:
    plan = [(1.0, start), (WARM, None), ('measure', MEASURE),
            (1.0, lambda: limit(60)), ('fps60', 4.0), (0.1, limit_check('fps60', 60)),
            (1.0, lambda: limit(120)), ('fps120', 4.0), (0.1, limit_check('fps120', 120)), (0.5, lambda: limit(0)),
            (2.0, lambda: shot('1_main_menu')),
            (0.5, lambda: open_panel('experience')), (1.5, lambda: shot('2_experience')),
            (0.5, lambda: open_panel('options/graphics')), (1.5, lambda: shot('3_options_graphics')),
            (0.5, lambda: open_panel('options/controls')), (1.5, lambda: shot('4_options_controls')),
            (0.5, lambda: open_panel('credits')), (1.5, lambda: shot('5_credits')), (1.0, close_panel),
            (3.0, preset(0, 'Low')), (3.0, preset(1, 'Medium')), (3.0, preset(2, 'High')), (3.0, preset(3, 'Epic')), (1.0, custom),
            (4.0, explore), ('walk', 5.0), (0.5, walking), (1.0, lambda: shot('6_walk_info_overlay')),
            (1.0, pause), (0.5, pause_fov), (2.0, lambda: shot('7_pause')), (1.0, resume), (1.0, free), (2.0, main_menu), (1.0, leave_choices)]

# ------------------------------------------------------------------------------------------------ part 2: a second start of the game
def found():
    check('a second start: the main menu', state() == 'menu', state())
    ok, got = same(CHOSEN); check('the choices of the first start are kept', ok, got)
    r = renderer(2); R['renderer_high_kept'] = r
    check('High in the renderer at the start: the groups at 2, 87%, the limit 120', r['sg.GlobalIlluminationQuality'] == 2 and r['r.ScreenPercentage'] == 87 and r['t.MaxFPS'] == 120, r)
def found_walk():
    pc.explore(); pawn.drive(0.0, 0.0, False, False, False)
    check('the eyes at the kept 75 deg', abs(pawn.get_eyes_fov() - hfov(75)) < 0.05, f'{pawn.get_eyes_fov():.2f}')
def found_walk2():
    mws = pawn.get_movement_component().max_walk_speed / 30.48
    check('the body at the kept 7.0 ft/s', abs(mws - 7.0) < 0.01, f'{mws:.2f}')
    pawn.stop_driving(); pc.show_main_menu()
def defaults():
    pc.reset_options()
    ok, got = same({k: v for k, v in DEFAULTS.items() if k != 'display'}); check('Defaults: every setting back to its default', ok, got)
    r = renderer(3); check('Epic in the renderer again, the limit 60', r['sg.GlobalIlluminationQuality'] == 3 and r['r.ScreenPercentage'] == 100 and r['t.MaxFPS'] == 60, r)

if PART == 2:
    plan = [(5.0, found), (2.0, found_walk), (1.0, found_walk2), (1.0, defaults)]

def tick(dt):
    if st['i'] < 0 or st['t'] >= st['dur']:
        st['i'] += 1
        if st['i'] >= len(plan): finish(); return
        a, b = plan[st['i']]
        if isinstance(a, str):
            st['dur'] = b; st['kind'] = a; st['frames'][a] = []
            if a == 'measure': measure_start()
        else:
            st['dur'] = a; st['kind'] = None
            if b: b()
        st['t'] = 0.0; return
    st['t'] += dt
    if st['kind'] and st['t'] > 0.5: st['frames'][st['kind']].append(dt)   # (the first half second: settling)
    if st['kind'] == 'measure' and st['t'] >= st['dur']: measure_end()

def stats(fr):
    ms = sorted(d * 1000 for d in fr)
    return {'n': len(ms), 'fps': round(len(ms) / (sum(ms) / 1000), 1), 'p50': round(ms[len(ms) // 2], 2), 'p99': round(ms[int(len(ms) * 0.99)], 2), 'max': round(ms[-1], 2)}

def collect():
    got = sorted([f for f in glob.glob(os.path.join(unreal.Paths.convert_relative_path_to_full(unreal.Paths.project_saved_dir()), 'Screenshots', '**', '*.png'), recursive=True)
                  if os.path.getmtime(f) >= T0], key=os.path.getmtime)
    for f, name in zip(got, asked): shutil.move(f, os.path.join(SHOTS, name + '.png'))
    if asked: check('every picture taken', len(got) == len(asked), f'{len(got)} of {len(asked)}')

def finish():
    unreal.unregister_slate_post_tick_callback(handle)
    for k, fr in st['frames'].items():
        if fr and k in ('measure', 'walk'): R['frames_' + k] = stats(fr); log('frames', k, R['frames_' + k])
    def later(dt, n=[0]):
        n[0] += 1
        if n[0] < 60: return
        unreal.unregister_slate_post_tick_callback(h2[0]); collect()
        R['all_ok'] = all(c['ok'] for c in R['checks'])
        json.dump(R, open(os.path.join(IMPORT, 'menu.json'), 'w', encoding='utf-8'), indent=1, default=str)
        log('ALL OK' if R['all_ok'] else 'SOME FAILED', f"({len(R['checks'])} checks so far); Exit next: the game should close itself")
        LOG.close()
        pc.exit_game()
    h2 = [unreal.register_slate_post_tick_callback(later)]

log('part', PART, ':', len(plan), 'steps; warm', WARM, 's')
handle = unreal.register_slate_post_tick_callback(tick)
