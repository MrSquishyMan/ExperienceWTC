"""v2.10.11: how steady the bounced light is.  The light Lumen gathers is a running mean over frames; what it has not yet averaged is seen as soft
blotches that swim or pop up as one walks.  At each place the eye stands, walks and turns, and stops, by the frame (a fixed step of 1/120 s,
whatever the computer manages), and pictures are taken by the frame:
  * standing: SHOTS pictures, STEP frames apart: the blotches that swim with nothing moving;
  * after a walk of 2 s with a quarter turn: 0, 4, 8 ... frames after the stop, against the settled light: the blotches that follow one about.
Run through unreal/run.py steady; the numbers are worked out there (outside Unreal).  WTC_STEADY: the json {"views": [{name, eye, at, time}],
"sets": [{"name", "cvars": [...]}]}; each set's console commands are given in turn, the first one's being nothing (as the game is).
"""
import json, math, os, time
import unreal

OUT = os.environ['WTC_OUT']; SPEC = json.load(open(os.environ['WTC_STEADY'], encoding='utf-8'))
FT, DT = 30.48, 1 / 120
SETTLE, SHOTS, STEP, WALK, AFTER = SPEC.get('settle', 360), 10, 12, 240, [0, 4, 8, 16, 32, 64, 128]
LAST = [300 + 12 * i for i in range(8)]    # the settled light: the mean of these
LOG = open(os.path.join(OUT, 'log.txt'), 'w', encoding='utf-8'); T0 = time.time()
def log(*a):
    s = f'[{time.time() - T0:6.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOG.write(s + '\n'); LOG.flush()
world = unreal.find_object(None, '/Game/Maps/Site.Site')
pc = unreal.GameplayStatics.get_player_controller(world, 0); pawn = pc.get_controlled_pawn()
con = lambda c: unreal.SystemLibrary.execute_console_command(world, c)
pc.explore(); pc.set_mouse_free(True); pawn.drive(0.0, 0.0, False, False, False); pc.set_option('info', 0)
for c in ('t.MaxFPS 0', 'r.VSync 0', 'DisableAllScreenMessages'): con(c)
# the eye put where it belongs at once: its adapting over seconds is right, and not what is measured
vol = next(v for v in unreal.GameplayStatics.get_all_actors_of_class(world, unreal.PostProcessVolume) if v.get_editor_property('priority') < 1)
def eye_at_once():   # (again each frame: the clock's code takes it off, 3 s after the time was set)
    p = vol.get_editor_property('settings')
    if p.get_editor_property('override_auto_exposure_speed_up'): return
    for k in ('auto_exposure_speed_up', 'auto_exposure_speed_down'): p.set_editor_property('override_' + k, True); p.set_editor_property(k, -1.0)
    vol.set_editor_property('settings', p)
views, sets = SPEC['views'], SPEC['sets']
jobs = [(s, v) for s in sets for v in views]   # (each set starts on the first place anew)
shots = []; ms = {}; st = {'j': 0, 'f': -1, 'set': None}

def cam(v, u):
    """u: 0 at the walk's start, 1 at its end (the view's own place): 10.6 ft along the view's right hand, a quarter turn"""
    e, a = v['eye'], v['at']; yaw = math.atan2(a[2] - e[2], a[0] - e[0]); pitch = math.atan2(a[1] - e[1], math.hypot(a[0] - e[0], a[2] - e[2]))
    d = -5.3 * 2 * (1 - u); x, z = e[0] - math.sin(yaw) * d, e[2] + math.cos(yaw) * d
    pawn.set_eye_at(unreal.Vector(x * FT, z * FT, (e[1] - 302) * FT), unreal.Rotator(roll=0, pitch=math.degrees(pitch), yaw=math.degrees(yaw) - 90 * (1 - u)))
def shot(tag):
    s, v = jobs[st['j']]; con('Shot'); shots.append(f"{s['name']}~{v['name']}~{tag}")
def tick(_dt):
    try: step()
    except Exception as e: log('FAILED', repr(e)); end()
def step():
    if st['j'] >= len(jobs):
        st['f'] += 1
        if st['f'] > 240: end()
        return
    s, v = jobs[st['j']]; st['f'] += 1; f = st['f']; eye_at_once()
    if f == 0:
        if st['set'] != s['name']:
            st['set'] = s['name']
            for c in s.get('cvars', []): con(c)
            log('set', s['name'], s.get('cvars'))
        if 'time' in v and st['j'] < len(views): h, m = v['time'].split(':'); pc.set_time_of_day(int(h) * 3600 + int(m) * 60)
    a = SETTLE + (420 if st['j'] == 0 or ('time' in v and st['j'] < len(views)) else 0); b = a + SHOTS * STEP; c = b + WALK   # (all of Lumen's light is made anew while the time is set and 3 s after)
    if f < b:
        cam(v, 1)
        if f == a - 150: st['t'] = time.time()
        if f == a - 1: ms[f"{s['name']}~{v['name']}"] = (time.time() - st['t']) / 149 * 1000   # (real time a frame, standing: rough, whatever else runs)
        if f >= a and (f - a) % STEP == 0: shot(f'still{(f - a) // STEP:02d}')
    elif f < c: cam(v, (f - b + 1) / WALK)
    else:
        cam(v, 1); n = f - c
        if n in AFTER: shot(f'after{n:03d}')
        if n in LAST: shot(f'last{n:03d}')
        if n == LAST[-1] + 2: unreal.log(f"WTC_LUMEN {s['name']} {v['name']}"); con('r.LumenScene.DumpStats 1')   # (v2.19.9: how full Lumen's store of lit surfaces is there: in the log)
        if n >= LAST[-1] + 4: st['j'] += 1; st['f'] = -1; log(s['name'], v['name'])
def end():
    unreal.unregister_slate_post_tick_callback(H)
    json.dump({'shots': shots, 'ms': ms, 'dir': unreal.Paths.convert_relative_path_to_full(unreal.Paths.screen_shot_dir())}, open(os.path.join(OUT, 'shots.json'), 'w'))
    log('done', len(shots)); LOG.close(); con('quit')
H = unreal.register_slate_post_tick_callback(tick)
