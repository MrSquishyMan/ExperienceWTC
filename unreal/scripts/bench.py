"""v2.7.4, the Unreal trial: the benchmark's six stops (src/ui/diag.ts BENCH_STOPS, the same as the browser's B), held still 4 s and moved
3 s between, as qa/bench.py does; a picture of each stop; frame times from the tick, the GPU's and the threads' from Unreal's CSV profiler.

In the game (what a player sees: no editor around it), 1600 x 900 windowed like the browser's benchmark:
    set UE_PYTHONPATH=<repo>/unreal/scripts/startup & set WTC_RUN=bench.py & set WTC_QUIT=1
    UnrealEditor.exe <repo>/unreal/WTC1/WTC1.uproject -game -windowed -ResX=1600 -ResY=900
or in the editor's level viewport (the same without -game ...; its numbers include the editor's own work).
(Through the launcher in startup/init_unreal.py: -ExecutePythonScript closes the editor as soon as the script returns, before any frame
is measured.)

WTC_WARM (s, default 60): held at the spawn first while shaders finish compiling and Lumen settles.  Writes unreal/import/bench_<mode>.json,
bench_log.txt and shots/<mode>/<stop>.png.
v2.7.8: WTC_CVARS: console commands (';' between them) given before the warm-up (a preset: 'scalability 2'; Lumen's atlas:
'r.LumenScene.SurfaceCache.AtlasSize 6144').  In the picture pass (not timed) each stop also has Lumen's surface cache read
(r.LumenScene.DumpStats: the atlas in use, the resolution levels dropped for want of room) and the game's GPU memory (Windows' counter).
v2.7.9: WTC_OPTIONS: the game's own options, as the Options panel sets them (';' between them: 'view=1' the plain-colour view,
'show.architectural=0' ...), given before the warm-up.
"""
import csv, glob, json, math, os, re, shutil, subprocess, time
import unreal

HERE = os.path.dirname(os.path.abspath(__file__))
IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import'))
GAME = ' -game' in (' ' + unreal.SystemLibrary.get_command_line().lower())
MODE = 'game' if GAME else 'editor'
SHOTS = os.path.join(IMPORT, 'shots', MODE); os.makedirs(SHOTS, exist_ok=True)
info = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))
M = json.load(open(os.path.join(IMPORT, 'axis_map.json'), encoding='utf-8'))['axis_map']
WARM, HOLD, MOVE, SHOT_AT = float(os.environ.get('WTC_WARM', 60)), 4.0, 3.0, 2.5
HFOV = math.degrees(2 * math.atan(math.tan(math.radians(62 / 2)) * 16 / 9))   # the viewer's 62 deg vertical, at 16:9
LOG = open(os.path.join(IMPORT, 'bench_log.txt'), 'w', encoding='utf-8'); T0 = time.time()
def log(*a):
    s = f'[{time.time() - T0:7.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOG.write(s + '\n'); LOG.flush()

def ue(v): return [sum(v[i] * M[i][j] for i in range(3)) for j in range(3)]
def rot(fwd):
    f = ue(fwd); n = math.sqrt(sum(x * x for x in f)); f = [x / n for x in f]
    return unreal.Rotator(roll=0.0, pitch=math.degrees(math.asin(max(-1, min(1, f[2])))), yaw=math.degrees(math.atan2(f[1], f[0])))
stops = [(s['name'], ue(s['eye']), s['forward']) for s in info['stops']]

# ---- the camera: in the game the player's pawn (DefaultPawn: its eye at its centre), in the editor the level viewport
if GAME:
    world = unreal.find_object(None, '/Game/Maps/Site.Site')
    pc = unreal.GameplayStatics.get_player_controller(world, 0); pawn = pc.get_controlled_pawn()
    if hasattr(pc, 'explore'): pc.explore(); pc.set_mouse_free(True)   # v2.7.7: past the main menu, into the walk; the mouse not held
    log('game: pawn', pawn.get_class().get_name() if pawn else None)
    if pawn and hasattr(pawn, 'set_eye_at'):   # v2.7.6: the walking body (C++ WTCCharacter): flying, its eyes put at the point
        pawn.drive(0.0, 0.0, False, False, False)   # the keys and the mouse left out while the benchmark runs
        def set_cam(p, r): pawn.set_eye_at(unreal.Vector(*p), r)
    else:   # Unreal's DefaultPawn: its eye at its centre
        if pawn: pawn.set_actor_enable_collision(False)
        def set_cam(p, r):
            if pawn: pawn.set_actor_location(unreal.Vector(*p), False, True)
            pc.set_control_rotation(r)
    con = lambda c: unreal.SystemLibrary.execute_console_command(world, c)
    con(f'fov {HFOV:.2f}')
    suns = unreal.GameplayStatics.get_all_actors_of_class(world, unreal.DirectionalLight)
else:
    ues = unreal.get_editor_subsystem(unreal.UnrealEditorSubsystem)
    les = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
    def set_cam(p, r): ues.set_level_viewport_camera_info(unreal.Vector(*p), r)
    con = lambda c: unreal.SystemLibrary.execute_console_command(None, c)
    try: les.set_level_viewport_fov(HFOV); les.editor_set_game_view(True)
    except Exception as e: log('viewport', e)
    suns = [a for a in unreal.get_editor_subsystem(unreal.EditorActorSubsystem).get_all_level_actors() if isinstance(a, unreal.DirectionalLight)]
SUN = suns[0] if suns else None; SUN_ROT = SUN.get_actor_rotation() if SUN else None
def turn_sun(deg):   # the sun turned about the vertical by deg (its height kept): the real-time light's test
    if SUN: SUN.set_actor_rotation(unreal.Rotator(roll=SUN_ROT.roll, pitch=SUN_ROT.pitch, yaw=SUN_ROT.yaw + deg), False)
PRESET = 'scalability' in os.environ.get('WTC_CVARS', '')
for c in ('t.MaxFPS 0', 'r.VSync 0') + (() if PRESET else ('r.ScreenPercentage 100',)): con(c)   # (a preset sets its own resolution)
for c in [c.strip() for c in os.environ.get('WTC_CVARS', '').split(';') if c.strip()]: con(c); log('console:', c)
OPTIONS = os.environ.get('WTC_OPTIONS', '')
for o in [o.strip() for o in OPTIONS.split(';') if o.strip()]:
    n, v = o.split('='); ok = GAME and hasattr(pc, 'set_option') and pc.set_option(n.strip(), float(v)); log('option:', o, ok)
cv = lambda n: unreal.SystemLibrary.get_console_variable_int_value(n)
GROUPS = {g: cv('sg.' + g + 'Quality') for g in ('Resolution', 'ViewDistance', 'AntiAliasing', 'Shadow', 'GlobalIllumination', 'Reflection', 'PostProcess', 'Texture', 'Effects', 'Shading')}
ATLAS = cv('r.LumenScene.SurfaceCache.AtlasSize')
log(f'{MODE}; horizontal field of view {HFOV:.1f} deg; scalability', GROUPS, '; Lumen atlas', ATLAS)
LOGFILE = os.path.join(unreal.Paths.convert_relative_path_to_full(unreal.Paths.project_log_dir()), 'WTC1.log')
LOG_AT = os.path.getsize(LOGFILE) if os.path.exists(LOGFILE) else 0
PID = os.getpid(); MEM = []   # (stop, typeperf's process, its file)

def lerp(a, b, t): return [a[i] + (b[i] - a[i]) * t for i in range(3)]
# measured first (no pictures: taking one stalls a frame), then a second pass for the pictures
plan = [('warm', 'spawn', WARM)]
for i, (n, p, f) in enumerate(stops):
    plan.append(('still', n, HOLD)); plan.append(('moving', f'-> {stops[(i + 1) % len(stops)][0]}', MOVE))
plan.append(('sweep', 'pit edge, the sun turning 60 deg in 6 s', 6.0))   # the light changing every frame, measured
N_MEASURED = len(plan)
if GAME:   # (the editor's picture call drops requests a few seconds apart: in the editor, numbers only)
    for i, (n, p, f) in enumerate(stops): plan.append(('shot', n, SHOT_AT + 0.5))
    plan.append(('sunshot', 'pit edge, the sun turned 40 deg: 0.25 s later', 2.0))
state = {'i': 0, 't': 0.0, 'frames': 0, 'rows': [], 'dts': [], 'shot': False, 'csv': False, 'csv_t0': 0.0, 'phase_t0': 0.0}

def place(i, t):
    kind, name, dur = plan[i]
    if kind == 'warm':
        sp = info['spawn']; set_cam(ue(sp['eye']), rot(sp['forward'])); return
    if kind == 'shot': n, p, f = stops[i - N_MEASURED]; set_cam(p, rot(f)); turn_sun(0); return
    if kind in ('sweep', 'sunshot'):
        n, p, f = stops[1]; set_cam(p, rot(f))
        if kind == 'sweep': turn_sun(-30 + 60 * min(1.0, t / dur))
        else: turn_sun(0 if t < 1.0 else 40)
        return
    k = (i - 1) // 2; n, p, f = stops[k]
    if kind == 'still': set_cam(p, rot(f)); return
    n2, p2, f2 = stops[(k + 1) % len(stops)]; e = min(1.0, t / dur); e = e * e * (3 - 2 * e)
    set_cam(lerp(p, p2, e), rot(lerp(f, f2, e)))

SCREENS = os.path.join(unreal.Paths.convert_relative_path_to_full(unreal.Paths.screen_shot_dir()))
asked = []   # the game's pictures, in order: HighResShot writes them to Saved/Screenshots; moved to their names at the end
def picture(fn):   # (AutomationLibrary.take_high_res_screenshot is the editor's: in the game it returns without a picture)
    con('HighResShot 1'); asked.append(fn); return 'HighResShot, the window at its size'
def collect():
    got = sorted((f for f in glob.glob(os.path.join(SCREENS, '**', '*.png'), recursive=True) if os.path.getmtime(f) >= T0), key=os.path.getmtime)
    for src, dst in zip(got, asked): shutil.move(src, dst)
    log(f'pictures: {len(asked)} asked, {len(got)} found in {SCREENS}')

def pct(a, q): s = sorted(a); return s[min(len(s) - 1, int(q * len(s)))] if s else float('nan')
def tick(dt):
    st = state; st['frames'] += 1
    if st['i'] >= len(plan): return
    kind, name, dur = plan[st['i']]
    if kind == 'warm' and not st.get('warm_flushed'):   # v2.7.5: new materials' shaders compile first, so the warm-up is spent settling
        t = time.time(); st['warm_flushed'] = True
        try: unreal.AutomationLibrary.finish_loading_before_screenshot()
        except Exception as e: log('finish loading', e)
        log(f'shaders and streaming before the warm-up ({time.time() - t:.1f} s)')
    if kind != 'warm' and not st['csv']:
        # what is still compiling or streaming finishes before anything is measured (a first run compiles thousands of shaders)
        t = time.time()
        try: unreal.AutomationLibrary.finish_loading_before_screenshot()
        except Exception as e: log('finish loading', e)
        log(f'shaders and streaming flushed ({time.time() - t:.1f} s)')
        con('csvprofile start'); st['csv'] = True; st['csv_t0'] = st['phase_t0'] = time.time(); log('csv profile started')
    st['t'] += dt
    if kind in ('still', 'moving', 'sweep') and st['t'] > 0.25: st['dts'].append(dt)   # (the first quarter second of a phase: the move's first frames)
    if ((kind == 'shot' and st['t'] >= SHOT_AT - 0.5) or (kind == 'warm' and st['t'] >= dur - 1.5)) and not st.get('read'):
        # v2.7.8: Lumen's atlas and the GPU's memory at the stop (and at the spawn, on B6, where the walk starts)
        stop = 'spawn (B6, the walk\'s start)' if kind == 'warm' else name.split(',')[0]; unreal.log(f'WTC_LUMEN {stop}'); con('r.LumenScene.DumpStats 1')
        out = os.path.join(IMPORT, f"gpumem_{max(0, st['i'] - N_MEASURED + 1)}.csv")
        try: MEM.append((stop, subprocess.Popen(['typeperf', f'\\GPU Process Memory(pid_{PID}_*)\\Dedicated Usage', '-sc', '1', '-o', out, '-y'],
                                                 stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, creationflags=0x08000000), out))
        except Exception as e: log('gpu memory', e)
        st['read'] = True
    if kind == 'warm' and GAME and not st['shot'] and st['t'] >= dur - 0.5:   # v2.7.8: the spawn too (B6 among the columns: where the walk starts)
        fn = os.path.join(SHOTS, '0_spawn_B6.png'); log('picture', os.path.basename(fn), picture(fn)); st['shot'] = True
    if kind == 'shot' and not st['shot'] and st['t'] >= SHOT_AT:
        fn = os.path.join(SHOTS, f"{st['i'] - N_MEASURED + 1}_{name.split(',')[0].replace(' ', '_')}.png")
        log('picture', os.path.basename(fn), picture(fn)); st['shot'] = True
    if kind == 'sunshot' and not st['shot'] and st['t'] >= 1.25:   # the sun turned at 1.0 s; the picture a quarter second after
        fn = os.path.join(SHOTS, '7_sun_turned_40deg_0.25s_later.png'); log('picture', os.path.basename(fn), picture(fn)); st['shot'] = True
    if st['t'] >= dur:
        now = time.time()
        if kind in ('still', 'moving', 'sweep'):
            d = st['dts']; st['rows'].append({'stop': name, 'phase': kind, 'frames': len(d), 't0': st['phase_t0'] - st['csv_t0'] + 0.25, 't1': now - st['csv_t0'],
                'fps': len(d) / max(1e-6, sum(d)), 'p50': 1000 * pct(d, 0.5), 'p95': 1000 * pct(d, 0.95), 'p99': 1000 * pct(d, 0.99), 'max': 1000 * max(d) if d else float('nan')})
            r = st['rows'][-1]; log(f"{kind:6s} {name:40s} {r['fps']:6.1f} fps  p50 {r['p50']:.1f} ms  p95 {r['p95']:.1f} ms")
        st['i'] += 1; st['t'] = 0.0; st['dts'] = []; st['shot'] = False; st['read'] = False; st['phase_t0'] = now
        if st['i'] == N_MEASURED: con('csvprofile stop'); log('csv profile stopped' + ('; pictures' if GAME else ''))
        if st['i'] >= len(plan): finish(); return
    place(st['i'], st['t'])

def finish():
    unreal.unregister_slate_post_tick_callback(handle)
    def later(_dt, n=[0]):
        n[0] += 1
        if n[0] < 120: return   # the CSV is written a moment after stopping
        unreal.unregister_slate_post_tick_callback(h2[0])
        files = sorted(glob.glob(os.path.join(unreal.Paths.project_saved_dir(), 'Profiling', 'CSV', '*.csv')), key=os.path.getmtime)
        if files:
            with open(files[-1], newline='', encoding='utf-8', errors='replace') as f:
                def num(v):
                    try: float(v); return True
                    except (TypeError, ValueError): return False
                rows = [r for r in csv.DictReader(f) if num(r.get('FrameTime'))]   # (the file ends with its header again and metadata)
            cols = [c for c in (rows[0].keys() if rows else []) if c in ('FrameTime', 'GameThreadTime', 'RenderThreadTime', 'RHIThreadTime', 'GPUTime')]
            log('csv', os.path.basename(files[-1]), len(rows), 'rows; columns', cols)
            # each phase's rows by time: the profile's frames summed (its rows need not be one per tick of this script)
            cum, t = [0.0], 0.0   # (the first row's frame began before the profile did: its time is not counted)
            for x in rows[1:]:
                try: t += float(x.get('FrameTime') or 0) / 1000
                except ValueError: pass
                cum.append(t)
            for r in state['rows']:
                seg = [x for x, c in zip(rows, cum) if r['t0'] <= c <= r['t1']]
                for c in cols:
                    v = [float(x[c]) for x in seg if x.get(c) not in (None, '')]
                    r[c] = sum(v) / len(v) if v else None
        if asked: collect()
        lumen = lumen_and_memory()
        json.dump({'mode': MODE, 'rows': state['rows'], 'warm_s': WARM, 'hfov': HFOV, 'axis_map': M, 'csv': files[-1] if files else None,
                   'scalability': GROUPS, 'atlas': ATLAS, 'cvars': os.environ.get('WTC_CVARS', ''), 'options': OPTIONS, 'lumen': lumen},
                  open(os.path.join(IMPORT, f'bench_{MODE}.json'), 'w'), indent=1)
        log('done')
        if os.environ.get('WTC_QUIT') == '1':
            if GAME: con('quit')
            else: unreal.SystemLibrary.quit_editor()
    h2 = [unreal.register_slate_post_tick_callback(later)]

def lumen_and_memory():
    """v2.7.8: each stop's Lumen surface cache (from the log: r.LumenScene.DumpStats) and the game's dedicated GPU memory (typeperf)"""
    out = {}
    try:
        with open(LOGFILE, encoding='utf-8', errors='replace') as f: f.seek(LOG_AT); text = f.read()
        for part in text.split('WTC_LUMEN ')[1:]:
            stop = part.split('\n', 1)[0].strip()
            m = re.search(r'Physical texels: ([\d.]+)M, usage: ([\d.]+)%', part); d = re.search(r'Dropped res levels: (\d+)', part)
            v = re.search(r'Virtual texels: ([\d.]+)M', part)
            out[stop] = {'physical_mtexels': float(m.group(1)) if m else None, 'usage_pct': float(m.group(2)) if m else None,
                         'virtual_mtexels': float(v.group(1)) if v else None, 'dropped_res_levels': int(d.group(1)) if d else None}
    except Exception as e: log('lumen stats', e)
    for stop, proc, fn in MEM:
        try:
            proc.wait(timeout=10)
            rows = list(csv.reader(open(fn, encoding='utf-8', errors='replace')))
            out.setdefault(stop, {})['gpu_dedicated_mb'] = round(sum(float(x) for x in rows[-1][1:] if x.strip()) / 2**20, 1); os.remove(fn)
        except Exception as e: log('gpu memory', stop, e)
    for k, v in out.items(): log('lumen', k, v)
    return out

log('plan', len(plan), 'phases; warm', WARM, 's')
handle = unreal.register_slate_post_tick_callback(tick)
