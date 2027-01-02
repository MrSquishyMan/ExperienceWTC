"""v2.7.4, the Unreal trial: one command for each step, from the repository's root.

    python unreal/run.py compile       the game code (WTC1/Source: the walking body ...) with Unreal's build tool and Visual Studio's
                                       compiler (v2.7.6, about 1 min; first, and after any change to Source/)
    python unreal/run.py export        the world model -> unreal/import/site.glb + site.json (tools/unreal/export.mjs, about 1 min); the
                                       scans -> unreal/import/textures (PNG); v2.7.9: the sounds -> unreal/import/sounds (WAV)
    python unreal/run.py build         Unreal imports them into /Game/Maps/Site (unreal/scripts/build_site.py, the editor opens and
                                       closes by itself); v2.13.9: only the blocks that changed since the last build   [--full: every one, 25 min]; then the plain-colour view's materials and the sounds (v2.7.9), the ways (v2.7.10)
    python unreal/run.py check         the map held against the export, block by block (unreal/scripts/check_site.py, v2.13.9; every build ends with it)
    python unreal/run.py plain         the plain-colour view's materials alone (unreal/scripts/build_plain.py, v2.7.9)
    python unreal/run.py audio         the sounds and their volumes alone (unreal/scripts/build_audio.py, v2.7.9)
    python unreal/run.py sound [--editor]   what the speakers are given: the menus' sounds and nothing else, by Windows' own level meter (v2.7.14)
    python unreal/run.py ways          the ladders, steep stairs and sounding metal put in the map alone (unreal/scripts/build_ways.py, v2.7.10)
    python unreal/run.py bench         the six stops in the game window, 1600 x 900 (unreal/scripts/bench.py): pictures in
                                       unreal/import/shots/game, numbers in unreal/import/bench_game.txt   [--editor] [--warm S]
                                       [--cvars "scalability 2; r.LumenScene.SurfaceCache.AtlasSize 6144"] [--options "view=1"]
    python unreal/run.py finish        a build that saved its blocks but broke off in a later step: those steps and the check (v2.14.5)
    python unreal/run.py menu          the menu test in the game window (unreal/scripts/menu.py, v2.7.7): the menus' states by the
                                       buttons' own calls, the live panorama measured; unreal/import/menu_log.txt and menu.json
    python unreal/run.py walk          the walk test in the game window (unreal/scripts/walk.py): the walking body driven by a script,
                                       measured against the viewer's numbers; unreal/import/walk_log.txt and walk.json
    python unreal/run.py clock         v2.8.9: the clock's test in the game window (unreal/scripts/clock.py): the time of day dragged by a pointer
                                       on the menus and in the walk, the sun's place, the night; unreal/import/clock_log.txt and clock.json
    python unreal/run.py look <views.json> [--tag NAME]
                                       v2.7.12: pictures from given points in the game window, the eye's exposure at each, and traces down
                                       through the collision (unreal/scripts/look.py): unreal/import/look[_tag].json, shots/look[_tag]/
    python unreal/run.py figure [clips | light]   v2.20.16: the player's figure made (/Game/Figure): once after a fresh checkout and after any change to tools/figure, 5 min (clips: its movements alone; light, v2.22.11: its materials' light for the mirrors added, a minute)
    python unreal/run.py figures       v2.20.16: the figure looked at in the game window (unreal/scripts/figures.py): unreal/import/shots/figures
    python unreal/run.py steady [spec.json] [--tag NAME]
                                       v2.10.11: how steady the bounced light is, standing and after a walk (unreal/scripts/steady.py), a fixed
                                       step a frame, beside the user's own game if need be: unreal/build/runs/steady[_tag]/steady.txt, 1 min a set
    python unreal/run.py all           compile, export, build, bench
    python unreal/run.py package       v2.7.11: the standalone game (Unreal's BuildCookRun: the code built for the game alone, the site cooked):
                                       unreal/build/Shipping/Windows, the folder a player is given (WTC1.exe; 650 MB; 2 - 5 min)  [--development]
    python unreal/run.py standalone    v2.7.11: the packaged game started by itself, its own benchmark in it (Source/WTC1/WTCBench, as bench.py),
                                       its RAM and GPU memory; unreal/build/runs/bench_<config>[tag]/ (bench.txt, the pictures)   [--development]
                                       [--editor: the same in the editor's build] [--smoke: the menu, Explore, a walk, the plain view and what
                                       was cooked] [--warm S] [--options "preset=2"] [--cvars ...] [--tag NAME]
    python unreal/run.py open          the editor, on the site (to look around: right mouse + WASD in the viewport; Alt+P plays)
    python unreal/run.py play          the game window on the main menu: Explore walks as in the viewer (WASD, mouse, Shift runs, Space
                                       jumps, Ctrl or C crouches, G flies; Tab frees the mouse; Esc pauses); Options are kept between
                                       sessions (v2.7.8: unreal/WTC1/Saved/Config/WindowsEditor/GameUserSettings.ini)

The scripted runs (menu, walk, clock, bench) start from the default settings, as a new player's first run: the player's settings file is set aside
while they run and put back after (v2.7.8).

Unreal is found from UE_ROOT, else the registry (HKCU\\SOFTWARE\\Epic Games\\Unreal Engine\\Builds, the version the .uproject names).
Nothing Unreal writes is committed (.gitignore): the project is rebuilt from the world model with these steps.  The packaged game and its runs are in
unreal/build (not committed either); the packaged game run by a player keeps its settings in %LOCALAPPDATA%\\WTC1 (Unreal's place for an installed game),
the scripted runs in unreal/build/user.
"""
import contextlib, csv, datetime, glob, json, math, os, re, shutil, subprocess, sys, time

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
PROJ = os.path.join(ROOT, 'unreal', 'WTC1', 'WTC1.uproject')
IMPORT = os.path.join(ROOT, 'unreal', 'import')
BUILD = os.path.join(ROOT, 'unreal', 'build')   # v2.7.11: the standalone builds and what they write (not committed)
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

def alone():
    """v2.20.13: one Unreal at a time: two together hung the test game on 2026-12-29, and Windows could not end it"""
    # (v2.20.16: one that has ended but that Windows does not let go (a run cut short from outside: never do that, let it end by itself) is not counted: another starts beside it; the user's End task in Task Manager clears it away)
    r = subprocess.run(['powershell', '-NoProfile', '-Command', "Get-Process -Name 'UnrealEditor*' -ErrorAction SilentlyContinue | Where-Object { -not $_.HasExited } | ForEach-Object { $_.Id }"], capture_output=True, text=True, errors='replace').stdout
    on = r.split()
    if on: sys.exit(f'Unreal is already running (process {", ".join(on)}): close it first')

def editor(args, env=None, wait=True):
    alone()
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

def folder_mb(d):
    return sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(d) for f in fs) / 2**20

def package(config='Shipping', cook=True):
    """v2.7.11: the standalone game (Unreal's BuildCookRun): the game code built for it alone (no editor), the site and what the code
    loads by name cooked, put in IoStore containers and copied to unreal/build/<config>/Windows: the folder a player is given (WTC1.exe)"""
    alone()
    uat = os.path.join(engine(), 'Engine', 'Binaries', 'DotNET', 'AutomationTool', 'AutomationTool.exe')   # (RunUAT.bat stumbles on the "(x86)" in the path)
    out = os.path.join(BUILD, config); os.makedirs(BUILD, exist_ok=True)
    args = [uat, 'BuildCookRun', f'-project={PROJ}', '-noP4', '-platform=Win64', f'-clientconfig={config}', '-build', '-stage', '-pak', '-iostore',
            '-compressed', '-archive', f'-archivedirectory={out}', '-unattended', '-utf8output', '-nocompileeditor', '-cook' if cook else '-skipcook']
    # v2.10.11: Microsoft's runtime (msvcp140, vcruntime140 ...) in the folder itself, beside the game: another computer needs no installer for it
    args.append('-applocaldirectory=' + os.path.join(engine(), 'Engine', 'Binaries', 'ThirdParty', 'AppLocalDependencies'))
    game = os.path.join(out, 'Windows', 'WTC1', 'Binaries', 'Win64', 'WTC1.exe' if config == 'Development' else 'WTC1-Win64-Shipping.exe')
    if os.path.exists(game):   # v2.13.9: open, its folder cannot be written over (Unreal would retry each file for minutes)
        try: open(game, 'r+b').close()
        except PermissionError: sys.exit(f'the packaged game is open: close it first ({game})')
    if config == 'Shipping': args.append('-nodebuginfo')   # the player's folder without the debugger's symbol file (240 MB)
    logf = os.path.join(BUILD, f'package_{config}.log'); t = time.time(); print('> AutomationTool BuildCookRun', config, '->', out, flush=True)
    with open(logf, 'w', encoding='utf-8', errors='replace') as f: r = subprocess.run(args, stdout=f, stderr=subprocess.STDOUT)
    took = time.time() - t; game = os.path.join(out, 'Windows')
    print(f'  exit {r.returncode} after {took:.0f} s; log {logf}')
    if r.returncode: sys.exit('the package failed: see its log')
    size = folder_mb(game) if os.path.isdir(game) else 0
    print(f'  {game}: {size:.0f} MB')
    json.dump({'config': config, 'seconds': round(took), 'mb': round(size, 1), 'cooked': cook}, open(os.path.join(BUILD, f'package_{config}.json'), 'w'))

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
    user = os.path.join(ROOT, 'unreal', 'user_scans')   # v2.10.9: the user's own (tools/materials/user_textures.py), on this computer only
    for f in sorted(os.listdir(user)) if os.path.isdir(user) else []:
        if f.endswith('.png'): shutil.copyfile(os.path.join(user, f), os.path.join(dst, 'T_' + f)); n += 1
    print(f'textures: {n} converted into {dst}')

def build(full=False):
    """v2.13.9: only the blocks that changed since the last build that ended well (unreal/blocks.py); every one if the recipe changed, or with --full"""
    import blocks
    p = blocks.plan(json.load(open(PROJ, encoding='utf-8'))['EngineAssociation'], full); t0 = time.time()
    if p.get('instances'): build_one('instances')      # (v2.20.18: a new scanned material's instance, before the blocks that wear it)
    editor([f'-ExecutePythonScript={os.path.join(ROOT, "unreal", "scripts", "build_site.py")}', '-nosplash', '-unattended'], {'WTC_QUIT': '1'})
    print(open(os.path.join(IMPORT, 'build_log.txt'), encoding='utf-8').read())
    for f in ('build_plain_log.txt', 'build_audio_log.txt', 'build_ways_log.txt', 'check_site_log.txt'): print(open(os.path.join(IMPORT, f), encoding='utf-8').read())
    if not re.search(r'\] done\s*$', open(os.path.join(IMPORT, 'build_log.txt'), encoding='utf-8').read()) or os.path.getmtime(os.path.join(IMPORT, 'check.json')) < t0:
        sys.exit('the build did not end well (its log above): the next one builds every block')
    blocks.done(p)

def finish():
    """v2.14.5: a build whose blocks were all imported and saved (its log says "saved") but whose later steps broke off: those steps alone, then the closing
    check of every block against the plan the build wrote.  Only if that finds no fault is the build recorded as one that ended well"""
    import blocks; log = open(os.path.join(IMPORT, 'build_log.txt'), encoding='utf-8').read(); p = json.load(open(blocks.PLAN, encoding='utf-8')); t0 = time.time()
    if not re.search(r'\] saved\s', log) or os.path.getmtime(blocks.PLAN) > os.path.getmtime(os.path.join(IMPORT, 'build_log.txt')): sys.exit('the last build did not save its blocks: run.py build')
    for n in ('plain', 'audio', 'ways'): build_one(n)
    build_one('site', 'check'); c = os.path.join(IMPORT, 'check.json')
    if os.path.getmtime(c) < t0 or json.load(open(c, encoding='utf-8'))['bad']: sys.exit('the check found faults: not recorded, the next build does every block')
    blocks.done(p); print('recorded as built')

def build_one(name, kind='build'):
    """v2.7.9: one of the build's later steps alone (plain: the plain-colour view's materials; audio: the sounds; v2.7.10 ways: the ladders, steep
    stairs and sounding metal put in the map), the site not imported again"""
    editor([f'-ExecutePythonScript={os.path.join(ROOT, "unreal", "scripts", f"{kind}_{name}.py")}', '-nosplash', '-unattended'])
    print(open(os.path.join(IMPORT, f'{kind}_{name}_log.txt'), encoding='utf-8').read())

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

def doors():
    """v2.15.15: doors opened by the body and shut by their closers (scripts/doors.py); v2.22.12: the new and changed ones and one of each kind (door_memory.py); WTC_ALL=1: every one, 50 min"""
    env = {'UE_PYTHONPATH': os.path.join(ROOT, 'unreal', 'scripts', 'startup'), 'WTC_RUN': 'doors.py'}
    with defaults(): editor(GAME, env)
    print(open(os.path.join(IMPORT, 'doors_log.txt'), encoding='utf-8').read())

def lift():
    """v2.16.0: the elevator's controls (scripts/lift.py)"""
    env = {'UE_PYTHONPATH': os.path.join(ROOT, 'unreal', 'scripts', 'startup'), 'WTC_RUN': 'lift.py'}
    with defaults(): editor(GAME, env)
    print(open(os.path.join(IMPORT, 'lift_log.txt'), encoding='utf-8').read())

def trial():
    """v2.21.11: what is new tried alone: F.E. 5, the basins, F.E. 50's sump hole and pit filling, the water in three dimensions, the mop and the broom (scripts/trial.py; WTC_ONLY=lift,bath,pit,body,hand)"""
    env = {'UE_PYTHONPATH': os.path.join(ROOT, 'unreal', 'scripts', 'startup'), 'WTC_RUN': 'trial.py'}
    with defaults(): editor(GAME, env)
    print(open(os.path.join(IMPORT, 'trial_log.txt'), encoding='utf-8').read())

def plant():
    """v2.17.0: the valves, their log, the fans and the air at the grilles (scripts/plant.py)"""
    env = {'UE_PYTHONPATH': os.path.join(ROOT, 'unreal', 'scripts', 'startup'), 'WTC_RUN': 'plant.py'}
    with defaults(): editor(GAME, env)
    print(open(os.path.join(IMPORT, 'plant_log.txt'), encoding='utf-8').read())

def figure(only=''):
    """v2.20.16: the player's figure: a man's body and Epic's movements out of the engine's install (scripts/figure_out.py), dressed and painted (tools/figure), made into the game's mesh, materials and clips (scripts/build_figure.py)"""
    exe = os.path.join(engine(), 'Engine', 'Binaries', 'Win64', 'UnrealEditor-Cmd.exe'); tools = os.path.join(ROOT, 'tools', 'figure'); out = os.path.join(IMPORT, 'figure'); os.makedirs(out, exist_ok=True)
    def inside(script, plugins, log):
        alone(); subprocess.run([exe, PROJ, '-ExecutePythonScript=' + os.path.join(ROOT, 'unreal', 'scripts', script).replace('\\', '/'), '-nosplash', '-unattended', '-RenderOffscreen', '-EnablePlugins=' + plugins], env=dict(os.environ, FIGURE_ONLY=only), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=900); T = open(os.path.join(out, log), encoding='utf-8').read(); print(T[-900:])
        if not T.rstrip().endswith('done'): sys.exit(script + ' did not finish')
    # (the mannequin's movements: Epic's own template, which only lies beside the engine)
    src, dst = (os.path.join(engine(), 'Templates', 'TemplateResources', 'High', 'Characters', 'Content', 'Mannequins'), os.path.join(ROOT, 'unreal', 'WTC1', 'Content', 'Characters', 'Mannequins'))
    if not only:
        subprocess.run([sys.executable, '-c', "import dress, json, os; json.dump(dress.BONES, open(os.path.join(dress.D, 'wanted_bones.json'), 'w'))"], cwd=tools, check=True)
        for d in ('Anims/Unarmed/Walk', 'Anims/Unarmed/Jog', 'Anims/Unarmed/Jump'): shutil.copytree(os.path.join(src, d), os.path.join(dst, d), dirs_exist_ok=True)
        os.makedirs(os.path.join(dst, 'Meshes'), exist_ok=True); shutil.copy(os.path.join(src, 'Meshes', 'SK_Mannequin.uasset'), os.path.join(dst, 'Meshes')); shutil.copy(os.path.join(src, 'Anims', 'Unarmed', 'MM_Idle.uasset'), os.path.join(dst, 'Anims', 'Unarmed'))
        try: inside('figure_out.py', 'MetaHumanCharacter,GeometryScripting,Mover,MoverExamples', 'out_log.txt')
        finally: shutil.rmtree(dst, ignore_errors=True)
        subprocess.run([sys.executable, os.path.join(tools, 'dress.py')], check=True)
    if only != 'light': subprocess.run([sys.executable, os.path.join(tools, 'moves.py')], check=True)
    inside('build_figure.py', 'MetaHumanCharacter,GeometryScripting', 'build_log.txt')

def figures():
    """v2.20.16: the figure looked at in the game window (scripts/figures.py)"""
    env = {'UE_PYTHONPATH': os.path.join(ROOT, 'unreal', 'scripts', 'startup'), 'WTC_RUN': 'figures.py'}
    with defaults(): editor(GAME, env)
    print(open(os.path.join(IMPORT, 'figures_log.txt'), encoding='utf-8').read())

def clock():
    """v2.8.9: the clock's test (scripts/clock.py): the time of day dragged by a pointer on the menus and in the walk, the sun, the night"""
    env = {'UE_PYTHONPATH': os.path.join(ROOT, 'unreal', 'scripts', 'startup'), 'WTC_RUN': 'clock.py'}
    with defaults(): editor(GAME, env)
    print(open(os.path.join(IMPORT, 'clock_log.txt'), encoding='utf-8').read())

def lan(script='lan.py'):
    """v2.14.11: the LAN's test (scripts/lan.py): two games on this computer, a host and its visitor, over 127.0.0.1; settings folders of their own"""
    for f in glob.glob(os.path.join(IMPORT, 'lan_*')): os.remove(f)
    exe, ps = os.path.join(engine(), 'Engine', 'Binaries', 'Win64', 'UnrealEditor.exe'), []
    for i, part in enumerate(('host', 'visitor')):
        user = os.path.join(BUILD, 'user', 'lan_' + part); shutil.rmtree(user, ignore_errors=True)
        e = dict(os.environ, UE_PYTHONPATH=os.path.join(ROOT, 'unreal', 'scripts', 'startup'), WTC_RUN=script, WTC_PART=part)
        ps.append(subprocess.Popen([exe, PROJ, '-game', '-windowed', '-ResX=960', '-ResY=540', f'-WinX={40 + 600 * i}', f'-WinY={60 + 200 * i}', '-nosplash', '-multihome=127.0.0.1', '-lanport=7877', f'-userdir={user}', f'-abslog={os.path.join(BUILD, "lan_" + part + ".log")}'], env=e))
    for p in ps:
        try: p.wait(420)
        except subprocess.TimeoutExpired: p.kill(); print('stopped after 7 minutes')
    for part in ('host', 'visitor'): print(open(os.path.join(IMPORT, f'lan_{part}.txt'), encoding='utf-8').read())

def look(spec, tag=''):
    """v2.7.12: pictures from given points with the exposure there, and traces down through the collision (scripts/look.py)"""
    env = {'UE_PYTHONPATH': os.path.join(ROOT, 'unreal', 'scripts', 'startup'), 'WTC_RUN': 'look.py', 'WTC_QUIT': '1', 'WTC_LOOK': os.path.abspath(spec), 'WTC_TAG': tag}
    with defaults(): editor(GAME, env)
    print(open(os.path.join(IMPORT, 'look_log.txt'), encoding='utf-8').read())

STEADY = {'views': [{'name': 'B6 hall', 'eye': [-60, 247.5, 60], 'at': [20, 246, 40], 'time': '9:30'}, {'name': 'B2 core', 'eye': [-52, 289.5, -15], 'at': [-20, 287, -30]},
                    {'name': 'Plaza Level', 'eye': [-20, 337.4, 95], 'at': [30, 334, 60]}, {'name': 'Floor 2 core', 'eye': [-1.5, 337.4, -31], 'at': [30, 334, -10]}],
          'sets': [{'name': 'now', 'cvars': []}]}

def steady(spec='', tag=''):
    """v2.10.11: how steady the bounced light is (scripts/steady.py): pictures by the frame standing still and after a walk, against the settled
    light; the numbers here.  Its settings and pictures are in a folder of its own: it may run beside the user's own game."""
    import numpy as np
    from PIL import Image
    d = json.load(open(spec, encoding='utf-8')) if spec else STEADY
    out = os.path.join(BUILD, 'runs', 'steady' + (f'_{tag}' if tag else '')); user = os.path.join(BUILD, 'user', 'steady')
    for x in (out, user): shutil.rmtree(x, ignore_errors=True)
    os.makedirs(out); f = os.path.join(out, 'spec.json'); json.dump({'views': d.get('views', STEADY['views']), 'sets': d.get('sets', STEADY['sets']), **({'settle': d['settle']} if 'settle' in d else {})}, open(f, 'w'))
    editor(GAME + ['-UseFixedTimeStep', '-FPS=120', f'-userdir={user}'], {'UE_PYTHONPATH': os.path.join(ROOT, 'unreal', 'scripts', 'startup'), 'WTC_RUN': 'steady.py', 'WTC_OUT': out, 'WTC_STEADY': f})
    j = json.load(open(os.path.join(out, 'shots.json'))); got = []
    for r, _, fs in os.walk(j['dir']): got += [os.path.join(r, x) for x in fs if x.lower().endswith('.png')]
    got.sort(key=lambda x: (os.path.getmtime(x), x))
    if len(got) != len(j['shots']): sys.exit(f"pictures: {len(j['shots'])} asked, {len(got)} found in {j['dir']}")
    # each picture as the light's level (linear), averaged over 20 pixel squares: a blotch is wider than that, the texture's grain and the edges' crawl are not
    pic = {}
    for g, name in zip(got, j['shots']):
        a = np.asarray(Image.open(g).convert('RGB'), float) / 255; a = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4) @ [.2126, .7152, .0722]
        h, w = a.shape[0] // 20 * 20, a.shape[1] // 20 * 20; pic[name] = a[:h, :w].reshape(h // 20, 20, w // 20, 20).mean((1, 3)); shutil.move(g, os.path.join(out, name.replace(' ', '_') + '.png'))
    rows = []; lines = [f"{'set':22s} {'place':14s} {'standing':>9s} {'worst':>6s} | off the settled light, % (95th percentile of the squares), frames after the walk: 0, 4, 8, 16, 32, 64, 128"]
    for s, v in dict.fromkeys(tuple(n.split('~')[:2]) for n in j['shots']):
        P = lambda t: np.stack([x for n, x in pic.items() if n.startswith(f'{s}~{v}~{t}')]); still, last = P('still'), P('last'); ref = last.mean(0); m = ref + .01
        swim = 100 * still.std(0) / m; aft = [100 * float(np.percentile(abs(x - ref) / m, 95)) for x in P('after')]
        rows.append({'set': s, 'place': v, 'standing': float(np.percentile(swim, 95)), 'worst': float(np.percentile(swim, 99.5)), 'after': aft, 'level': float(ref.mean())})
        r = rows[-1]; lines.append(f"{s:22s} {v:14s} {r['standing']:9.2f} {r['worst']:6.2f} | " + ' '.join(f'{x:6.1f}' for x in aft) + f"   level {r['level']:.3f}   {j['ms'].get(f'{s}~{v}', 0):.1f} ms a frame")
    json.dump(rows, open(os.path.join(out, 'steady.json'), 'w'), indent=1); open(os.path.join(out, 'steady.txt'), 'w').write('\n'.join(lines) + '\n'); print('\n'.join(lines))

def bench(mode='game', warm=60, cvars='', options=''):
    env = {'UE_PYTHONPATH': os.path.join(ROOT, 'unreal', 'scripts', 'startup'), 'WTC_RUN': 'bench.py', 'WTC_QUIT': '1', 'WTC_WARM': str(warm), 'WTC_CVARS': cvars,
           'WTC_OPTIONS': options}
    with defaults(): editor(GAME if mode == 'game' else ['-nosplash'], env)
    d = json.load(open(os.path.join(IMPORT, f'bench_{mode}.json'), encoding='utf-8'))
    txt = table(d, f"Unreal {os.path.basename(engine())} · {mode} · 1600x900 · Lumen (hardware ray tracing), Nanite, virtual shadow maps · warm {d['warm_s']:.0f} s · " +
                f"field of view {d['hfov']:.1f} deg horizontal (the viewer's 62 vertical)")
    open(os.path.join(IMPORT, f'bench_{mode}.txt'), 'w', encoding='utf-8').write(txt); print(txt)

def table(d, head):
    """the benchmark's table: a row per phase, then the preset, Lumen's atlas and the GPU's memory at each stop"""
    f = lambda v: f'{v:6.2f}' if isinstance(v, (int, float)) and v == v else '     -'
    lines = [head, '',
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
                         f"{g('dropped_res_levels', '{}'):>8s} {g('gpu_dedicated_mb', '{:.0f}'):>8s}" +
                         (f" {g('working_set_mb', '{:.0f}'):>8s}" if any('working_set_mb' in x for x in d['lumen'].values()) else ''))
        if any('working_set_mb' in x for x in d['lumen'].values()): lines[lines.index(next(l for l in lines if l.startswith('stop') and 'atlas used' in l))] += f" {'RAM MB':>8s}"
    return '\n'.join(lines) + '\n'

def game_exe(config):
    d = os.path.join(BUILD, config, 'Windows', 'WTC1', 'Binaries', 'Win64')
    return os.path.join(d, 'WTC1.exe' if config == 'Development' else f'WTC1-Win64-{config}.exe')

def standalone(config='Shipping', what='bench', warm=60, options='', cvars='', tag=''):
    """v2.7.11: the packaged game (unreal/build/<config>) run by itself, its own benchmark or smoke check in it (Source/WTC1/WTCBench: a
    packaged game has no Python); config 'Editor': the same code in the editor's build (-game), for the comparison.  The game saves (its
    settings, its log) under unreal/build/user/<config>, emptied first: each run is a new player's first run, and nothing is written in the
    user's own folders (a packaged game's own place is %LOCALAPPDATA%\\WTC1).  Its GPU memory is read from outside (Windows' counter, every
    second); its RAM it reads itself.  Writes unreal/build/runs/<what>_<config><tag>/ (bench.json or smoke.json, the pictures, gpumem.csv)."""
    out = os.path.join(BUILD, 'runs', f'{what}_{config}{tag}'); user = os.path.join(BUILD, 'user', config)
    for d in (out, user): shutil.rmtree(d, ignore_errors=True)
    os.makedirs(out)
    args = ['-windowed', '-ResX=1600', '-ResY=900', '-nosplash', f'-wtc{what}', f'-wtcout={out}', f'-wtcwarm={warm:g}', f'-userdir={user}']
    if options: args.append(f'-wtcoptions={options}')
    if cvars: args.append(f'-wtcexec={cvars}')
    exe = os.path.join(engine(), 'Engine', 'Binaries', 'Win64', 'UnrealEditor.exe') if config == 'Editor' else game_exe(config)
    cmd = [exe, PROJ, '-game', *args] if config == 'Editor' else [exe, *args]
    if not os.path.exists(exe): sys.exit(f'{exe} is missing: python unreal/run.py package')
    t = time.time(); print('>', os.path.basename(exe), ' '.join(args), flush=True)
    game = subprocess.Popen(cmd); mem = os.path.join(out, 'gpumem.csv'); tp = None
    while game.poll() is None:
        if tp is None and time.time() - t > 12:   # (the counter's instance is there once the game has its graphics device)
            tp = subprocess.Popen(['typeperf', f'\\GPU Process Memory(pid_{game.pid}_*)\\Dedicated Usage', '-si', '1', '-o', mem, '-y'],
                                  stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, creationflags=0x08000000)
        time.sleep(0.5)
        if time.time() - t > 1800: game.kill(); sys.exit('the game ran 30 min: stopped')
    if tp: tp.terminate(); tp.wait(10)
    took = time.time() - t; print(f'  exit {game.returncode} after {took:.0f} s')
    fn = os.path.join(out, f'{what}.json')
    if not os.path.exists(fn): sys.exit(f'{fn} was not written: see {user}')
    d = json.load(open(fn, encoding='utf-8')); d['run_s'] = round(took, 1); d['command'] = ' '.join(args).replace(ROOT, '<repo>')
    # the GPU's memory at each reading: the counter's sample nearest the time the game wrote
    samples = []
    try:
        rows = list(csv.reader(open(mem, encoding='utf-8', errors='replace')))
        for r in rows[1:]:
            try: samples.append((datetime.datetime.strptime(r[0], '%m/%d/%Y %H:%M:%S.%f').timestamp(), sum(float(x) for x in r[1:] if x.strip()) / 2**20))
            except ValueError: pass
    except OSError as e: print('  gpu memory:', e)
    d['gpu_peak_mb'] = round(max((v for _, v in samples), default=0), 1)
    log = os.path.join(user, 'Saved', 'Logs', 'WTC1.log'); text = open(log, encoding='utf-8', errors='replace').read() if os.path.exists(log) else ''
    lumen = {}
    for m in d.get('memory', []):
        x = lumen.setdefault(m['stop'], {}); x['working_set_mb'] = m['working_set_mb']
        near = min(samples, key=lambda s: abs(s[0] - m['at']), default=None)
        if near and abs(near[0] - m['at']) < 2.5: x['gpu_dedicated_mb'] = round(near[1], 1)
    for part in text.split('WTC_LUMEN ')[1:]:
        stop = part.split('\n', 1)[0].strip(); x = lumen.setdefault(stop, {})
        a = re.search(r'Physical texels: ([\d.]+)M, usage: ([\d.]+)%', part); v = re.search(r'Virtual texels: ([\d.]+)M', part); r = re.search(r'Dropped res levels: (\d+)', part)
        if a: x['physical_mtexels'], x['usage_pct'] = float(a.group(1)), float(a.group(2))
        if v: x['virtual_mtexels'] = float(v.group(1))
        if r: x['dropped_res_levels'] = int(r.group(1))
    d['lumen'] = lumen; d['cvars'] = cvars; d['options'] = options
    json.dump(d, open(fn, 'w', encoding='utf-8'), indent=1)
    if what == 'bench':
        txt = table(d, f"Unreal {os.path.basename(engine())} · {config} ({'the editor' if config == 'Editor' else 'packaged'}) · 1600x900 · warm {d['warm_s']:.0f} s · " +
                    f"the first frame {d['first_frame_s']:.1f} s after the start · peak RAM {d['memory_end']['peak_working_set_mb']:.0f} MB, GPU {d['gpu_peak_mb']:.0f} MB")
        open(os.path.join(out, 'bench.txt'), 'w', encoding='utf-8').write(txt); print(txt)
    else: print(json.dumps({k: v for k, v in d.items() if k not in ('phases',)}, indent=1))
    return d

def sound(config='Shipping', options='', tag=''):
    """v2.7.14: what the speakers are given: the packaged game plays the menus' two sounds, by call and with a real pointer, then walks, sprints and jumps on B6 (-wtcsound,
    Source/WTC1/WTCBench), while Windows' own level meter of its audio session is read from outside (scripts/meter.ps1).  (Unreal mutes a game
    whose window has not the focus; this check turns that off for itself, so it need not take the focus.)  Writes unreal/build/runs/sound_<config><tag>/ (sound.json, meter.json);
    prints each one's loudest level (dB under full scale).  v2.7.15: the menus sound, nothing else does."""
    out = os.path.join(BUILD, 'runs', f'sound_{config}{tag}'); user = os.path.join(BUILD, 'user', config)
    for d in (out, user): shutil.rmtree(d, ignore_errors=True)
    os.makedirs(out)
    exe = os.path.join(engine(), 'Engine', 'Binaries', 'Win64', 'UnrealEditor.exe') if config == 'Editor' else game_exe(config)
    args = ['-windowed', '-ResX=1280', '-ResY=720', '-nosplash', '-wtcsound', f'-wtcout={out}', f'-userdir={user}'] + ([f'-wtcoptions={options}'] if options else [])
    game = subprocess.Popen([exe, PROJ, '-game', *args] if config == 'Editor' else [exe, *args])
    meter = subprocess.Popen(['powershell', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', os.path.join(ROOT, 'unreal', 'scripts', 'meter.ps1'), '-Name',
                              'UnrealEditor' if config == 'Editor' else 'WTC1', '-Seconds', '240', '-Out', os.path.join(out, 'meter.json')], stdout=subprocess.DEVNULL)
    t = time.time()
    while game.poll() is None:
        time.sleep(0.5)
        if time.time() - t > 600: game.kill(); sys.exit('the game ran 10 min: stopped')
    try: meter.wait(260)
    except subprocess.TimeoutExpired: meter.kill()
    d = json.load(open(os.path.join(out, 'sound.json'), encoding='utf-8')); m = json.load(open(os.path.join(out, 'meter.json'), encoding='utf-8'))
    if 'error' in m: sys.exit(f'the meter: {m}')
    db = lambda v: f'{20 * math.log10(v):6.1f} dB' if v > 1e-6 else '  silent'
    print(f"the output device at {m['device_volume'] * 100:.0f}%{', MUTED' if m['device_muted'] else ''}; the game in Windows' volume mixer at {m['session_volume'] * 100:.0f}%{', MUTED' if m['session_muted'] else ''}")
    for r in d['rows']:
        L = [v for x, v in m['levels'] if r['at'] <= m['utc0'] + x < r['until']]; r['peak'] = max(L, default=0); r['mean'] = sum(L) / max(1, len(L))
        print(f"  {r['kind']:9s} {r['name']:38s} peak {db(r['peak'])}  mean {db(r['mean'])}" + ('' if r['app_volume'] > 0 else '   (muted: the window had no focus)'))
    for n in d.get('notes', []): print('  note:', n)
    # what must hold (dB between one row and another)
    P = {f"{r['kind']} {r['name']}": 20 * math.log10(max(r['peak'], 1e-6)) for r in d['rows']}; M = {f"{r['kind']} {r['name']}": 20 * math.log10(max(r['mean'], 1e-6)) for r in d['rows']}; checks = []
    def check(what, ok, detail): checks.append(bool(ok)); print('  ok  ' if ok else '  FAIL', what, f'({detail})')
    near = lambda a, b: abs(P[a] - P[b]) < 2
    check("the pointer on to a menu button plays the tick, a press the click", near('hover the pointer on to a menu button', 'ui tick') and near('press a menu button pressed', 'ui click') and P['ui tick'] > -30,
          f"{P['hover the pointer on to a menu button']:.1f} / {P['ui tick']:.1f}, {P['press a menu button pressed']:.1f} / {P['ui click']:.1f} dB")
    S = [k for k in P if k.split(' ')[0] in ('quiet', 'walk', 'run', 'jump')]; loud = max(S, key=P.get)
    check(f'silence everywhere else ({len(S)}: the menu, B6, walking, sprinting, a jump)', all(P[k] < -80 for k in S), f'the loudest {loud} {P[loud]:.1f} dB')
    if any('buttons found' in n for n in d.get('notes', [])): print('  DISTURBED: someone used the window meanwhile (its menu was gone): run it again'); checks.append(False)
    print(f'  {sum(checks)} of {len(checks)} ok'); d['checks'] = [sum(checks), len(checks)]
    json.dump(d, open(os.path.join(out, 'sound.json'), 'w', encoding='utf-8'), indent=1); return d

if __name__ == '__main__':
    a = sys.argv[1:] or ['help']
    warm = float(a[a.index('--warm') + 1]) if '--warm' in a else 60
    cvars = a[a.index('--cvars') + 1] if '--cvars' in a else ''   # v2.7.8: console settings for the benchmark (';' between them)
    options = a[a.index('--options') + 1] if '--options' in a else ''   # v2.7.9: the game's options ('view=1': the plain-colour view)
    mode = 'editor' if '--editor' in a else 'game'
    if a[0] == 'compile': compile_code()
    elif a[0] == 'export': export()
    elif a[0] == 'build': build('--full' in a)
    elif a[0] in ('plain', 'audio', 'ways'): build_one(a[0])
    elif a[0] == 'check': build_one('site', 'check')
    elif a[0] == 'finish': finish()
    elif a[0] == 'package': package('Development' if '--development' in a else 'Shipping', '--skipcook' not in a)
    elif a[0] == 'bench': bench(mode, warm, cvars, options)
    elif a[0] == 'standalone':   # v2.7.11: [--development | --editor] [--smoke] [--warm S] [--options ...] [--cvars ...] [--tag NAME]
        standalone('Development' if '--development' in a else 'Editor' if '--editor' in a else 'Shipping', 'smoke' if '--smoke' in a else 'bench',
                   warm, options, cvars, a[a.index('--tag') + 1] if '--tag' in a else '')
    elif a[0] == 'sound': sound('Development' if '--development' in a else 'Editor' if '--editor' in a else 'Shipping', options, a[a.index('--tag') + 1] if '--tag' in a else '')
    elif a[0] == 'all': compile_code(); export(); build(); figure(); bench(mode, warm)
    elif a[0] == 'open': editor([], wait=False)
    elif a[0] == 'play': put_back_settings(); editor(['-game'], wait=False)   # v2.7.8: the window as the player's settings keep it
    elif a[0] == 'walk': walk()
    elif a[0] == 'doors': doors()
    elif a[0] == 'lift': lift()
    elif a[0] == 'plant': plant()
    elif a[0] == 'trial': trial()
    elif a[0] == 'figure': figure('clips' if 'clips' in a else 'light' if 'light' in a else '')
    elif a[0] == 'figures': figures()
    elif a[0] == 'clock': clock()
    elif a[0] == 'lan': lan()
    elif a[0] == 'ride': lan('ride.py')   # v2.19.15: two players in F.E. 50
    elif a[0] == 'look': look(a[1], a[a.index('--tag') + 1] if '--tag' in a else '')
    elif a[0] == 'menu': menu()
    elif a[0] == 'steady': steady(a[1] if len(a) > 1 and a[1].endswith('.json') else '', a[a.index('--tag') + 1] if '--tag' in a else '')
    else: print(__doc__)
