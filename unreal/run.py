"""v2.7.4, the Unreal trial: one command for each step, from the repository's root.

    python unreal/run.py compile       the game code (WTC1/Source: the walking body ...) with Unreal's build tool and Visual Studio's
                                       compiler (v2.7.6, about 1 min; first, and after any change to Source/)
    python unreal/run.py export        the world model -> unreal/import/site.glb + site.json (tools/unreal/export.mjs, about 1 min); the
                                       scans -> unreal/import/textures (PNG); v2.7.9: the sounds -> unreal/import/sounds (WAV)
    python unreal/run.py build         Unreal imports them into /Game/Maps/Site (unreal/scripts/build_site.py, about 2 min; the editor
                                       opens and closes by itself); then the plain-colour view's materials and the sounds (v2.7.9), the ways (v2.7.10)
    python unreal/run.py plain         the plain-colour view's materials alone (unreal/scripts/build_plain.py, v2.7.9)
    python unreal/run.py audio         the sounds and their volumes alone (unreal/scripts/build_audio.py, v2.7.9)
    python unreal/run.py ways          the ladders, steep stairs and sounding metal put in the map alone (unreal/scripts/build_ways.py, v2.7.10)
    python unreal/run.py bench         the six stops in the game window, 1600 x 900 (unreal/scripts/bench.py): pictures in
                                       unreal/import/shots/game, numbers in unreal/import/bench_game.txt   [--editor] [--warm S]
                                       [--cvars "scalability 2; r.LumenScene.SurfaceCache.AtlasSize 6144"] [--options "view=1"]
    python unreal/run.py menu          the menu test in the game window (unreal/scripts/menu.py, v2.7.7): the menus' states by the
                                       buttons' own calls, the live panorama measured; unreal/import/menu_log.txt and menu.json
    python unreal/run.py walk          the walk test in the game window (unreal/scripts/walk.py): the walking body driven by a script,
                                       measured against the viewer's numbers; unreal/import/walk_log.txt and walk.json
    python unreal/run.py all           compile, export, build, bench
    python unreal/run.py open          the editor, on the site (to look around: right mouse + WASD in the viewport; Alt+P plays)
    python unreal/run.py play          the game window on the main menu: Explore walks as in the viewer (WASD, mouse, Shift runs, Space
                                       jumps, Ctrl or C crouches, G flies; Tab frees the mouse; Esc pauses); Options are kept between
                                       sessions (v2.7.8: unreal/WTC1/Saved/Config/WindowsEditor/GameUserSettings.ini)

The scripted runs (menu, walk, bench) start from the default settings, as a new player's first run: the player's settings file is set aside
while they run and put back after (v2.7.8).

Unreal is found from UE_ROOT, else the registry (HKCU\\SOFTWARE\\Epic Games\\Unreal Engine\\Builds, the version the .uproject names).
Nothing Unreal writes is committed (.gitignore): the project is rebuilt from the world model with these steps.
"""
import contextlib, json, os, subprocess, sys, time

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
PROJ = os.path.join(ROOT, 'unreal', 'WTC1', 'WTC1.uproject')
IMPORT = os.path.join(ROOT, 'unreal', 'import')
# v2.7.8: the player's settings (Options), as the game window run from the editor's build keeps them
SETTINGS = os.path.join(ROOT, 'unreal', 'WTC1', 'Saved', 'Config', 'WindowsEditor', 'GameUserSettings.ini')
KEPT, NONE = SETTINGS + '.player', SETTINGS + '.none'

def put_back_settings():
    """the player's settings file back in its place (also after a scripted run that was stopped before it could do it)"""
    if os.path.exists(KEPT):
        if os.path.exists(SETTINGS): os.remove(SETTINGS)
        os.replace(KEPT, SETTINGS)
    elif os.path.exists(NONE):
        if os.path.exists(SETTINGS): os.remove(SETTINGS)
        os.remove(NONE)

@contextlib.contextmanager
def defaults():
    """v2.7.8: a scripted run (the tests, the benchmark) starts from the defaults, as a new player's first run, and what it changes is not
    the player's: their settings file is set aside and put back after"""
    put_back_settings()
    if os.path.exists(SETTINGS): os.replace(SETTINGS, KEPT)
    else: os.makedirs(os.path.dirname(SETTINGS), exist_ok=True); open(NONE, 'w').close()
    try: yield
    finally: put_back_settings()

def engine():
    if os.environ.get('UE_ROOT'): return os.environ['UE_ROOT']
    ver = json.load(open(PROJ, encoding='utf-8'))['EngineAssociation']
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r'SOFTWARE\Epic Games\Unreal Engine\Builds') as k: return winreg.QueryValueEx(k, ver)[0]
    except OSError: pass
    for base in (os.path.expanduser(r'~\Epic Games'), r'C:\Program Files\Epic Games'):
        p = os.path.join(base, f'UE_{ver}')
        if os.path.isdir(p): return p
    sys.exit(f'Unreal {ver} not found: set UE_ROOT to its folder')

def editor(args, env=None, wait=True):
    exe = os.path.join(engine(), 'Engine', 'Binaries', 'Win64', 'UnrealEditor.exe')
    e = dict(os.environ, **(env or {}))
    t = time.time(); print('>', os.path.basename(exe), ' '.join(args), flush=True)
    if not wait: subprocess.Popen([exe, PROJ, *args], env=e); return
    r = subprocess.run([exe, PROJ, *args], env=e)
    print(f'  exit {r.returncode} after {time.time() - t:.0f} s')
    return r.returncode

def compile_code():
    """v2.7.6: the game module (WTC1/Source) for the editor, which the game window and the scripts run in"""
    # v2.7.7: the version the menu shows, from package.json (the one version of the project), into Config/DefaultGame.ini
    ver = json.load(open(os.path.join(ROOT, 'package.json'), encoding='utf-8'))['version']
    ini = os.path.join(ROOT, 'unreal', 'WTC1', 'Config', 'DefaultGame.ini'); lines = open(ini, encoding='utf-8').read().splitlines()
    lines = [l for l in lines if not l.startswith('ProjectVersion=')]
    lines.insert(lines.index('[/Script/EngineSettings.GeneralProjectSettings]') + 1, f'ProjectVersion={ver}')
    open(ini, 'w', encoding='utf-8', newline='\n').write('\n'.join(lines) + '\n'); print('version', ver)
    ubt = os.path.join(engine(), 'Engine', 'Binaries', 'DotNET', 'UnrealBuildTool', 'UnrealBuildTool.exe')
    t = time.time(); print('> UnrealBuildTool WTC1Editor Win64 Development', flush=True)
    r = subprocess.run([ubt, 'WTC1Editor', 'Win64', 'Development', f'-Project={PROJ}', '-WaitMutex'])
    print(f'  exit {r.returncode} after {time.time() - t:.0f} s')
    if r.returncode: sys.exit('the game code did not compile (Visual Studio: unreal/README.md)')

def export():
    subprocess.run(['node', os.path.join(ROOT, 'tools', 'unreal', 'export.mjs')], check=True, cwd=ROOT)
    textures()

def textures():
    """v2.7.5: the scans (assets/scans/*.webp) as PNG for Unreal's importer, unchanged (rows as stored: see build_site.py)."""
    from PIL import Image
    src, dst = os.path.join(ROOT, 'assets', 'scans'), os.path.join(IMPORT, 'textures'); os.makedirs(dst, exist_ok=True); n = 0
    for f in sorted(os.listdir(src)):
        if not f.endswith('.webp'): continue
        out = os.path.join(dst, 'T_' + f[:-5] + '.png')
        if os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(os.path.join(src, f)): continue
        Image.open(os.path.join(src, f)).save(out); n += 1
    print(f'textures: {n} converted into {dst}')

def build():
    editor([f'-ExecutePythonScript={os.path.join(ROOT, "unreal", "scripts", "build_site.py")}', '-nosplash', '-unattended'], {'WTC_QUIT': '1'})
    print(open(os.path.join(IMPORT, 'build_log.txt'), encoding='utf-8').read())
    for f in ('build_plain_log.txt', 'build_audio_log.txt', 'build_ways_log.txt'): print(open(os.path.join(IMPORT, f), encoding='utf-8').read())

def build_one(name):
    """v2.7.9: one of the build's later steps alone (plain: the plain-colour view's materials; audio: the sounds; v2.7.10 ways: the ladders, steep
    stairs and sounding metal put in the map), the site not imported again"""
    editor([f'-ExecutePythonScript={os.path.join(ROOT, "unreal", "scripts", f"build_{name}.py")}', '-nosplash', '-unattended'])
    print(open(os.path.join(IMPORT, f'build_{name}_log.txt'), encoding='utf-8').read())

GAME = ['-game', '-windowed', '-ResX=1600', '-ResY=900', '-nosplash']

def menu():
    """v2.7.7: the menu test (scripts/menu.py): the main menu over the live panorama, the panels, Explore, pause, Tab, Exit.
    v2.7.8: the Options too, and a second start of the game that finds what the first one chose (kept between sessions)"""
    env = {'UE_PYTHONPATH': os.path.join(ROOT, 'unreal', 'scripts', 'startup'), 'WTC_RUN': 'menu.py'}
    with defaults():
        editor(GAME, dict(env, WTC_PART='1'))
        editor(GAME + ['-DeterministicAudio'], dict(env, WTC_PART='2'))   # v2.7.9: its sounds recorded (see menu.py)
    print(open(os.path.join(IMPORT, 'menu_log.txt'), encoding='utf-8').read())

def walk():
    """v2.7.6: the walk test (scripts/walk.py): the walking body driven by a script, measured against the viewer's numbers"""
    env = {'UE_PYTHONPATH': os.path.join(ROOT, 'unreal', 'scripts', 'startup'), 'WTC_RUN': 'walk.py', 'WTC_QUIT': '1'}
    with defaults(): editor(GAME, env)
    print(open(os.path.join(IMPORT, 'walk_log.txt'), encoding='utf-8').read())

def bench(mode='game', warm=60, cvars='', options=''):
    env = {'UE_PYTHONPATH': os.path.join(ROOT, 'unreal', 'scripts', 'startup'), 'WTC_RUN': 'bench.py', 'WTC_QUIT': '1', 'WTC_WARM': str(warm), 'WTC_CVARS': cvars,
           'WTC_OPTIONS': options}
    with defaults(): editor(GAME if mode == 'game' else ['-nosplash'], env)
    d = json.load(open(os.path.join(IMPORT, f'bench_{mode}.json'), encoding='utf-8'))
    f = lambda v: f'{v:6.2f}' if isinstance(v, (int, float)) and v == v else '     -'
    lines = [f"Unreal {os.path.basename(engine())} · {mode} · 1600x900 · Lumen (hardware ray tracing), Nanite, virtual shadow maps · warm {d['warm_s']:.0f} s · " +
             f"field of view {d['hfov']:.1f} deg horizontal (the viewer's 62 vertical)", '',
             f"{'stop':42s} {'phase':7s} {'fps':>6s} {'p50':>5s} {'p95':>5s} {'p99':>5s} {'max':>6s} | ms per frame: {'frame':>6s} {'game':>6s} {'render':>6s} {'rhi':>6s} {'gpu':>6s}"]
    for r in d['rows']:
        lines.append(f"{r['stop'][:42]:42s} {r['phase']:7s} {r['fps']:6.1f} {r['p50']:5.1f} {r['p95']:5.1f} {r['p99']:5.1f} {r['max']:6.1f} |               "
                     f"{f(r.get('FrameTime'))} {f(r.get('GameThreadTime'))} {f(r.get('RenderThreadTime'))} {f(r.get('RHIThreadTime'))} {f(r.get('GPUTime'))}")
    # v2.7.8: the preset and Lumen's surface cache at each stop (the picture pass), the game's dedicated GPU memory there
    if d.get('scalability'):
        lines += ['', 'scalability ' + ' '.join(f'{k} {v}' for k, v in d['scalability'].items()) + f" · Lumen atlas {d.get('atlas')}" +
                  (f" · console: {d['cvars']}" if d.get('cvars') else '') + (f" · options: {d['options']}" if d.get('options') else ''), '',
                  f"{'stop':42s} {'atlas used':>10s} {'Mtexels':>8s} {'virtual':>8s} {'dropped':>8s} {'GPU MB':>8s}"]
        for k, v in (d.get('lumen') or {}).items():
            g = lambda n, fmt: (fmt.format(v[n]) if v.get(n) is not None else '-')
            lines.append(f"{k[:42]:42s} {g('usage_pct', '{:.1f}%'):>10s} {g('physical_mtexels', '{:.2f}'):>8s} {g('virtual_mtexels', '{:.2f}'):>8s} "
                         f"{g('dropped_res_levels', '{}'):>8s} {g('gpu_dedicated_mb', '{:.0f}'):>8s}")
    txt = '\n'.join(lines) + '\n'; open(os.path.join(IMPORT, f'bench_{mode}.txt'), 'w', encoding='utf-8').write(txt); print(txt)

if __name__ == '__main__':
    a = sys.argv[1:] or ['help']
    warm = float(a[a.index('--warm') + 1]) if '--warm' in a else 60
    cvars = a[a.index('--cvars') + 1] if '--cvars' in a else ''   # v2.7.8: console settings for the benchmark (';' between them)
    options = a[a.index('--options') + 1] if '--options' in a else ''   # v2.7.9: the game's options ('view=1': the plain-colour view)
    mode = 'editor' if '--editor' in a else 'game'
    if a[0] == 'compile': compile_code()
    elif a[0] == 'export': export()
    elif a[0] == 'build': build()
    elif a[0] in ('plain', 'audio', 'ways'): build_one(a[0])
    elif a[0] == 'bench': bench(mode, warm, cvars, options)
    elif a[0] == 'all': compile_code(); export(); build(); bench(mode, warm)
    elif a[0] == 'open': editor([], wait=False)
    elif a[0] == 'play': put_back_settings(); editor(['-game'], wait=False)   # v2.7.8: the window as the player's settings keep it
    elif a[0] == 'walk': walk()
    elif a[0] == 'menu': menu()
    else: print(__doc__)
