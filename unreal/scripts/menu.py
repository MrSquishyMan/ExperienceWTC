"""v2.7.7: the menu test.  The game window opens on the main menu over the live panorama (the camera circling the site); this goes
through what the buttons and keys do, by the same calls (WTCPlayerController): the panels, Explore, the pause menu, Resume, Tab's free mouse,
Main menu, and last Exit (the game closes itself).  Measured: the panorama's frame times (the light drawn live as the camera turns, the menu
over it) and how fast the camera turns (v2.0.22: once in about five minutes).  Pictures with the menus on them (`shot showui`) to
unreal/import/shots/menu/.  Writes unreal/import/menu.json and menu_log.txt.
Run through the launcher: python unreal/run.py menu
"""
import glob, json, math, os, shutil, time
import unreal

HERE = os.path.dirname(os.path.abspath(__file__))
IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import'))
SHOTS = os.path.join(IMPORT, 'shots', 'menu'); os.makedirs(SHOTS, exist_ok=True)
WARM, MEASURE = float(os.environ.get('WTC_WARM', 30)), 15.0
LOG = open(os.path.join(IMPORT, 'menu_log.txt'), 'w', encoding='utf-8'); T0 = time.time()
def log(*a):
    s = f'[{time.time() - T0:7.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOG.write(s + '\n'); LOG.flush()

world = unreal.find_object(None, '/Game/Maps/Site.Site')
pc = unreal.GameplayStatics.get_player_controller(world, 0); pawn = pc.get_controlled_pawn()
con = lambda c: unreal.SystemLibrary.execute_console_command(world, c)
con('t.MaxFPS 0'); con('r.VSync 0')
R = {'checks': []}
def check(name, ok, got=''):
    R['checks'].append({'check': name, 'ok': bool(ok), 'got': str(got)}); log('ok  ' if ok else 'FAIL', name, got)
def state(): return pc.get_menu_state()
def view(): t = pc.get_view_target(); return t.get_class().get_name() if t else None
def cam(): v = pc.player_camera_manager.get_camera_location(); return (v.x, v.y, v.z)
def paused(): return unreal.GameplayStatics.is_game_paused(world)
def cursor(): return pc.get_editor_property('show_mouse_cursor')

if not hasattr(pc, 'get_menu_state'):
    log('not the menus\' controller: the module is not loaded'); con('quit'); raise SystemExit

asked = []
def shot(name): con('shot showui'); asked.append(name); log('picture', name)

# the plan: (seconds, what to do at its start); measured phases keep their frame times
st = {'i': -1, 't': 0.0, 'p0': 0.0, 'frames': {}, 'cam': []}
def start():
    check('the game opens on the main menu', state() == 'menu', state())
    check('behind it, the circling camera', view() == 'CameraActor', view())
    check('the mouse is shown on the menu', cursor(), cursor())
def measure_start(): st['cam'] = [cam()]
def measure_end():
    a, b = st['cam'][0], cam()
    ang = lambda p: math.atan2(p[0] - 108 * 30.48, p[1] - 168 * 30.48)
    d = (ang(b) - ang(a)) % (2 * math.pi); d = min(d, 2 * math.pi - d)
    R['orbit_rad_per_s'] = d / MEASURE
    check('the camera turns about once in five minutes (0.021 rad/s)', abs(R['orbit_rad_per_s'] - 0.021) < 0.003, f"{R['orbit_rad_per_s']:.4f} rad/s")
    r = math.hypot(b[0] - 108 * 30.48, b[1] - 168 * 30.48) / 30.48
    check('560 ft out, 150 ft up', abs(r - 560) < 1 and abs(b[2] / 30.48 - 150) < 1, f'{r:.1f} ft, {b[2] / 30.48:.1f} ft')
def open_panel(p): pc.open_menu_panel(p); check(f'the {p} panel opens', state() == f'menu/{p}', state())
def close_panel(): pc.open_menu_panel(''); check('Back closes it', state() == 'menu', state())
def explore():
    pc.explore()
    check('Explore: into the walk', state() == 'play', state())
    check('the view is the body\'s eyes', view() == 'WTCCharacter', view())
    check('the mouse is held (no cursor)', not cursor(), cursor())
    starts = unreal.GameplayStatics.get_all_actors_of_class(world, unreal.PlayerStart)
    if starts:
        d = (pawn.get_actor_location() - starts[0].get_actor_location()).length()
        check('the walk starts at the spawn', d < 5, f'{d:.1f} cm from the player start')
def pause():
    pc.pause_walk()
    check('Esc: the pause menu', state() == 'pause', state())
    check('the walk is frozen (the game paused)', paused(), paused())
    check('the mouse is shown', cursor(), cursor())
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

plan = [(1.0, start), (WARM, None), ('measure', MEASURE), (2.0, lambda: shot('1_main_menu')),
        (0.5, lambda: open_panel('experience')), (1.5, lambda: shot('2_experience')),
        (0.5, lambda: open_panel('options')), (1.5, lambda: shot('3_options')),
        (0.5, lambda: open_panel('credits')), (1.5, lambda: shot('4_credits')), (1.0, close_panel),
        (4.0, explore), ('walk', 5.0), (1.0, pause), (2.0, lambda: shot('5_pause')), (1.0, resume), (1.0, free), (2.0, main_menu)]

def tick(dt):
    if st['i'] < 0 or st['t'] >= st['dur']:
        st['i'] += 1
        if st['i'] >= len(plan): finish(); return
        a, b = plan[st['i']]
        if a in ('measure', 'walk'):
            st['dur'] = b; st['kind'] = a; st['frames'][a] = []
            if a == 'measure': measure_start()
        else:
            st['dur'] = a; st['kind'] = None
            if b: b()
        st['t'] = 0.0; return
    st['t'] += dt
    if st['kind']: st['frames'][st['kind']].append(dt)
    if st['kind'] == 'measure' and st['t'] >= st['dur']: measure_end()

def stats(fr):
    ms = sorted(d * 1000 for d in fr)
    return {'n': len(ms), 'fps': round(len(ms) / (sum(ms) / 1000), 1), 'p50': round(ms[len(ms) // 2], 2), 'p99': round(ms[int(len(ms) * 0.99)], 2), 'max': round(ms[-1], 2)}

def collect():
    got = sorted([f for f in glob.glob(os.path.join(unreal.Paths.convert_relative_path_to_full(unreal.Paths.project_saved_dir()), 'Screenshots', '**', '*.png'), recursive=True)
                  if os.path.getmtime(f) >= T0], key=os.path.getmtime)
    for f, name in zip(got, asked): shutil.move(f, os.path.join(SHOTS, name + '.png'))
    check('every picture taken', len(got) == len(asked), f'{len(got)} of {len(asked)}')

def finish():
    unreal.unregister_slate_post_tick_callback(handle)
    for k, fr in st['frames'].items():
        if fr: R['frames_' + k] = stats(fr); log('frames', k, R['frames_' + k])
    def later(dt, n=[0]):
        n[0] += 1
        if n[0] < 60: return
        unreal.unregister_slate_post_tick_callback(h2[0]); collect()
        R['all_ok'] = all(c['ok'] for c in R['checks'])
        json.dump(R, open(os.path.join(IMPORT, 'menu.json'), 'w', encoding='utf-8'), indent=1, default=str)
        log('ALL OK' if R['all_ok'] else 'SOME FAILED', f"({len(R['checks'])} checks); Exit next: the game should close itself")
        LOG.close()
        pc.exit_game()
    h2 = [unreal.register_slate_post_tick_callback(later)]

log('plan', len(plan), 'steps; warm', WARM, 's')
handle = unreal.register_slate_post_tick_callback(tick)
