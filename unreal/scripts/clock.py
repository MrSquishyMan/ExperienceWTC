"""v2.8.9: the clock's test.  The time of day top left (SWTCClock, WTCClock), dragged by a real pointer (the interface's own mouse events:
WTCPlayerController.point_at_clock) on the main menu, in the walk with the mouse freed (Tab) and on the pause menu: 10 s for each count of the
mouse, whole steps only, round at midnight; in the walk the keys stay the view's and the mouse stays free.  The sun's place against the browser
viewer's own formula (src/world/sky.ts) at ten hours, and the light's direction against the export's at 8:00.  The light: day, night, and no
day left on the surfaces after a jump into the night.  Frame times: standing at 8:00, the day turned end to end in 10 s, standing at night.
Pictures with the clock on them (the last two, the plain-colour view at 10 at night and 8 in the morning, are to be alike but for the clock) to unreal/import/shots/clock/.  Writes unreal/import/clock.json and clock_log.txt.
Run through the launcher: python unreal/run.py clock
"""
import glob, json, math, os, shutil, time
import unreal

HERE = os.path.dirname(os.path.abspath(__file__)); IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import'))
SHOTS = os.path.join(IMPORT, 'shots', 'clock'); os.makedirs(SHOTS, exist_ok=True)
LOG = open(os.path.join(IMPORT, 'clock_log.txt'), 'w', encoding='utf-8'); T0 = time.time()
def log(*a):
    s = f'[{time.time() - T0:6.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOG.write(s + '\n'); LOG.flush()
world = unreal.find_object(None, '/Game/Maps/Site.Site')
pc = unreal.GameplayStatics.get_player_controller(world, 0); pawn = pc.get_controlled_pawn()
con = lambda c: unreal.SystemLibrary.execute_console_command(world, c)
R = {'checks': [], 'frames': {}}
def check(name, ok, got=''):
    R['checks'].append({'check': name, 'ok': bool(ok), 'got': str(got)}); log('ok  ' if ok else 'FAIL', name, got)
def at(h, m=0, s=0): return h * 3600 + m * 60 + s
def now(): return pc.get_time_of_day()
def pt(kind, n=0): return pc.point_at_clock(kind, float(n))
asked = []
def shot(name): con('shot showui'); asked.append(name)
SUN = unreal.GameplayStatics.get_all_actors_of_class(world, unreal.DirectionalLight)[0]
INFO = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))
# the viewer's solarPosition (src/world/sky.ts) on 2001-09-11, EDT: seconds after midnight: bearing, height
VIEWER = {0: (341.828, -43.143), 10800: (40.653, -36.212), 21600: (77.958, -6.933), 23760: (83.911, 0.269), 28800: (97.749, 15.674), 46260: (179.332, 53.647),
          57600: (241.94, 34.474), 68940: (275.909, 0.188), 72000: (284.389, -9.832), 84600: (332.14, -41.3)}

def start():
    check('the game starts at 8:00 in the morning', now() == at(8) and pc.get_clock_text() == '8:00:00 AM', pc.get_clock_text())
    f = SUN.get_actor_forward_vector(); t = INFO['sun']['towardSun']   # (Unreal's X, Y, Z are the model's x, z, y)
    a = math.degrees(math.acos(max(-1, min(1, -(f.x * t[0] + f.y * t[2] + f.z * t[1]))))); check('its light from where the export has the sun', a < 0.05, f'{a:.3f} deg off')
def sun():
    worst = 0
    for s, (az, el) in VIEWER.items():
        pc.set_time_of_day(s); g = pc.get_sun_angles(); worst = max(worst, abs((g.x - az + 180) % 360 - 180), abs(g.y - el))
    check('the sun at ten hours of the day where the viewer has it', worst < 0.01, f'{worst:.4f} deg the most')
    texts = []
    for s in (0, at(0, 0, 10), at(11, 59, 50), at(12), at(13, 5, 20), at(23, 59, 50)): pc.set_time_of_day(s); texts.append(pc.get_clock_text())
    check('the text', texts == ['12:00:00 AM', '12:00:10 AM', '11:59:50 AM', '12:00:00 PM', '1:05:20 PM', '11:59:50 PM'], texts)
    pc.set_time_of_day(at(8))
def drags(where, focus, state):
    """the pointer on the clock, as a hand has it"""
    def f():
        pc.set_time_of_day(at(8)); h = pt('hover'); p = pt('press')
        check(f'{where}: the pointer on the clock lights it, a press holds it, the keys stay with the {focus}', 'hovered 1' in h and 'held 1' in p and p.endswith(focus), f'{h}; {p}')
        a = now(); pt('drag', 1); b = now(); pt('drag', 359); c = now(); pt('drag', -720); d = now()
        check(f'{where}: 1 count to the right 10 s later, 360 an hour, 720 to the left two hours earlier', (b - a, c, d) == (10, at(9), at(7)), f'{a} {b} {c} {d}')
        for k in range(200): pt('drag', (k % 7) - 2.625)   # (the sum a whole number: no part of a step left over)
        check(f'{where}: whole steps of 10 s', now() % 10 == 0 and now() != d, pc.get_clock_text())
        pc.set_time_of_day(at(23, 59)); pt('drag', 12); e = now(); pt('drag', -13); g = now()
        check(f'{where}: round at midnight, both ways', (e, g) == (at(0, 1), at(23, 58, 50)), f'{e} {g}')
        r = pt('release'); pt('drag', 50); check(f'{where}: let go, it holds no more, the time stays', 'held 0' in r and now() == g and r.endswith(focus), f'{r}, {pc.get_clock_text()}')
        pt('wheel', 1); a = now(); pt('wheel', -2); check(f'{where}: the wheel over it 10 s a notch', (a - g, now() - a) == (10, -20), f'{a - g} {now() - a}')
        pt('leave'); check(f'{where}: nothing else happened', pc.get_menu_state() == state, pc.get_menu_state()); pc.set_time_of_day(at(8))
    return f
def walk():
    pc.explore(); pc.set_mouse_free(True); pawn.drive(0.0, 0.0, False, False, False); pawn.set_eye_at(unreal.Vector(-300 * 30.48, 430 * 30.48, 60 * 30.48), unreal.Rotator(roll=0, pitch=-1.8, yaw=-34.4))
def sensitivity():
    pc.set_option('sensitivity', 0.5); pt('hover'); pt('press'); a = now(); pt('drag', 100); b = now(); pt('release'); pt('leave'); pc.set_option('sensitivity', 1)
    check('at half the mouse sensitivity, half as far', b - a == 500, b - a); pc.set_time_of_day(at(8))
ev = {}
def read(k):
    def f(): e = pc.get_exposure(); ev[k] = (round(e.x, 2), e.y); log('exposure', k, ev[k], pc.get_clock_text())
    return f
def pause(): pc.set_mouse_free(False); pc.pause_walk()
def paused_check():
    check('turned to night on the pause menu: the eye follows at once, the game paused', unreal.GameplayStatics.is_game_paused(world) and ev['paused_day'][0] - ev['paused_night'][0] > 8, ev)
def lights():
    day, night = ev['day'], ev['night_3s']
    check('night: the site ten thousand times darker than the day, not black', day[1] / night[1] > 1e4 and night[1] > 0.005, (day, night))
    check('the sun under the horizon casts nothing', not SUN.light_component.get_editor_property('cast_shadows'))
    late = ev['night_12s']; check('no day left on the surfaces 3 s after a jump from noon to 11 at night (against 12 s)', abs(night[1] / late[1] - 1) < 0.1, f'{night[1]:.4g} and {late[1]:.4g} cd/m2')
def back(): check('8:00 again: the sun up, its shadows back', SUN.light_component.get_editor_property('cast_shadows') and pc.get_clock_text() == '8:00:00 AM', pc.get_clock_text())
# v2.14.10: the day runs by itself in the walk (from Explore on, until a script holds the body), not on the menus
run = {}
def free_walk(): pc.explore(); pc.set_mouse_free(True); pc.set_option('day', 60); pc.set_time_of_day(at(8)); run['a'] = (time.time(), now())
def ran(name, speed):
    def f():
        t, a = run['a']; real = time.time() - t; went = now() - a
        check(f'the day {name}', abs(went - speed * real) <= max(2, 0.1 * speed * real) if speed else went == 0, f'{went} s in {real:.2f} s'); run['a'] = (time.time(), now())
    return f
def speed(v): return lambda: (pc.set_option('day', v), run.update(a=(time.time(), now())))
def held(): pc.resume(); pc.set_mouse_free(True); pawn.drive(0.0, 0.0, False, False, False); pc.set_option('day', 300); run['a'] = (time.time(), now())
def ended(): pc.set_option('day', 1); pc.set_time_of_day(at(8))
def turn(frac): pc.set_time_of_day(int(at(8) + frac * 86400))

P = [(6.0, None), (0.5, start), (0.5, sun), (0.5, drags('the main menu', 'menu', 'menu')), (1.0, lambda: pt('hover')), (1.0, lambda: shot('1_menu_hovered')), (0.5, lambda: pt('leave')),
     (0.5, lambda: pc.open_menu_panel('options/controls')), (1.5, lambda: shot('2_controls')), (0.5, lambda: pc.open_menu_panel('')),
     (3.0, walk), (0.5, drags('the walk', 'viewport', 'play/free')), (0.5, sensitivity), (6.0, None), (1.0, lambda: shot('3_walk_8am')),
     (0.1, lambda: con('t.MaxFPS 0')), ('still 8:00', 4.0), ('the day turned in 10 s', 10.0), (4.0, lambda: pc.set_time_of_day(at(12, 50))), (0.2, read('day')), (3.0, lambda: pc.set_time_of_day(at(23))), (0.2, read('night_3s')),
     (9.0, None), (0.2, read('night_12s')), (0.5, lights), (1.0, lambda: shot('4_walk_11pm')), ('still 11 at night', 4.0), (4.0, lambda: pc.set_time_of_day(at(8))), (0.5, back),
     (2.0, pause), (0.5, drags('the pause menu', 'menu', 'pause')), (2.0, None), (0.2, read('paused_day')), (1.5, lambda: pc.set_time_of_day(at(22))), (0.2, read('paused_night')), (0.5, paused_check),
     (1.0, lambda: shot('5_pause_10pm')), (1.0, lambda: pc.set_option('view', 1)), (1.0, lambda: shot('6_plain_10pm')), (1.0, lambda: pc.set_time_of_day(at(8))), (1.0, lambda: shot('7_plain_8am')),
     (0.5, lambda: pc.set_option('view', 0)), (3.0, None),
     (4.0, free_walk), (0.1, ran('at 60 times', 60)), (3.0, speed(1)), (0.1, ran('in real time', 1)), (2.0, speed(0)), (0.1, ran('stopped', 0)), (0.5, speed(60)), (0.1, pc.pause_walk), (2.0, speed(60)),
     (0.1, ran('on the pause menu', 0)), (2.0, held), (0.1, ran('while a script holds the body', 0)), (0.5, ended)]
st = {'i': -1, 't': 0.0, 'dur': 0.0, 'kind': None}
def tick(dt):
    if st['i'] < 0 or st['t'] >= st['dur']:
        st['i'] += 1
        if st['i'] >= len(P): unreal.unregister_slate_post_tick_callback(H); finish(); return
        a, b = P[st['i']]; st['t'] = 0.0
        if isinstance(a, str): st.update(kind=a, dur=b); R['frames'][a] = []
        else:
            st.update(kind=None, dur=a)
            if b: b()
        return
    st['t'] += dt
    if st['kind']:
        if st['kind'].startswith('the day'): turn(st['t'] / st['dur'])
        if st['t'] > 0.25: R['frames'][st['kind']].append(dt * 1000)
def finish():
    for k, f in R['frames'].items():
        f.sort(); R['frames'][k] = {'fps': round(1000 * len(f) / sum(f), 1), 'p50': round(f[len(f) // 2], 2), 'p99': round(f[int(len(f) * .99)], 2), 'max': round(f[-1], 2)}; log('frames', k, R['frames'][k])
    got = sorted((f for f in glob.glob(os.path.join(unreal.Paths.convert_relative_path_to_full(unreal.Paths.project_saved_dir()), 'Screenshots', '**', '*.png'), recursive=True) if os.path.getmtime(f) >= T0), key=os.path.getmtime)
    for f, name in zip(got, asked): shutil.move(f, os.path.join(SHOTS, name + '.png'))
    check('every picture taken', len(got) == len(asked), f'{len(got)} of {len(asked)}')
    n = sum(c['ok'] for c in R['checks']); json.dump(R, open(os.path.join(IMPORT, 'clock.json'), 'w', encoding='utf-8'), indent=1, default=str)
    log(f"{'ALL OK' if n == len(R['checks']) else 'SOME FAILED'}: {n} of {len(R['checks'])}"); LOG.close(); con('quit')
con('t.MaxFPS 0'); con('r.VSync 0')
H = unreal.register_slate_post_tick_callback(tick)
