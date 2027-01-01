"""v2.7.7: the menu test.  The game window opens on the main menu over the live panorama (the camera circling the site); this goes
through what the buttons and keys do, by the same calls (WTCPlayerController): the panels, Explore, the pause menu, Resume, Tab's free mouse,
Main menu, and last Exit (the game closes itself).  Measured: the panorama's frame times (the light drawn live as the camera turns, the menu
over it) and how fast the camera turns (v2.0.22: once in about five minutes).  Pictures with the menus on them (`shot showui`) to
unreal/import/shots/menu/.  Writes unreal/import/menu.json and menu_log.txt.
v2.7.8: the Options (WTCSettings), by the panel's own calls (set_option): a first run starts from the defaults; the frame-rate limits,
measured; the presets reaching the renderer (Low keeps Lumen and the shadows: Config/DefaultScalability.ini); the field of view and the
walking speed reaching the body; the info overlay.  Part 1 leaves choices that are not the defaults; part 2, a second start of the game
(WTC_PART=2), must find them, then sets the defaults back (the panel's Defaults).
v2.7.9: the Layers (a hidden layer neither drawn nor stopping the body; the viewer's rule between shown and working), the plain-colour view
(every piece's material, the light off; the colours read off pictures: a face's against the export's colours, the sky's), and the sounds:
the volumes the audio device is given, and what it plays, recorded from its output (part 2, run with -DeterministicAudio: the audio rendered
a fixed amount per frame, nothing to the speakers, the window's focus not muting it), a click and a tick at several volumes, and on the pause
menu.
Run through the launcher: python unreal/run.py menu   (it sets the player's own settings aside meanwhile)
"""
import glob, json, math, os, re, shutil, struct, time, zlib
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
LAYERS = ['site', 'structural', 'concrete', 'architectural', 'elevators', 'mechanical', 'plumbing', 'electrical', 'firealarm']
SYSTEMS = ['elevators', 'mechanical', 'plumbing', 'electrical', 'firealarm']
CATEGORIES = ['master', 'interface', 'player', 'environment', 'building', 'experience']
DEFAULTS.update({'view': 0, **{f'show.{l}': 1 for l in LAYERS}, **{f'work.{w}': 1 for w in SYSTEMS}, **{f'vol.{c}': 0.8 for c in CATEGORIES}})
CHOSEN = {'preset': 2, 'fps': 120, 'fov': 75, 'bob': 0.25, 'info': 0, 'walk': 7.0, 'sensitivity': 1.5, 'invert': 1,   # part 1's, found by part 2
          'view': 1, 'show.architectural': 0, 'vol.master': 0.6, 'vol.interface': 0.5}

# ---- v2.7.9: the site's pieces (WTCSite), the plain colours (the export's, site.json), pictures read back
INFO = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))
PLAIN = INFO.get('plain', {})
def lit(): return [a for a in unreal.GameplayStatics.get_all_actors_of_class(world, unreal.RectLight) if a.get_component_by_class(unreal.RectLightComponent).is_visible()]   # the lamps and EXIT signs that throw light
def pieces(layer='', what=0): return pc.count_site_pieces(layer, what)   # what: 0 all, 1 shown, 2 stopping the body, 3 in the plain colour
def sun_shown():
    s = unreal.GameplayStatics.get_all_actors_of_class(world, unreal.DirectionalLight)
    return s[0].light_component.is_visible() if s else None
def rgb(h): return ((h >> 16) & 255, (h >> 8) & 255, h & 255)
def read_png(path):
    """a PNG's pixels (8-bit RGB or RGBA, not interlaced: what Unreal's screenshots are) as (width, height, rows of bytes, bytes a pixel)"""
    d = open(path, 'rb').read(); i = 8; idat = b''; w = h = bpp = 0
    while i < len(d):
        n, kind = struct.unpack('>I4s', d[i:i + 8]); body = d[i + 8:i + 8 + n]; i += 12 + n
        if kind == b'IHDR': w, h, depth, ctype = struct.unpack('>IIBB', body[:10]); bpp = {2: 3, 6: 4}[ctype]
        elif kind == b'IDAT': idat += body
    raw = zlib.decompress(idat); stride = w * bpp; rows = []; prev = bytearray(stride); p = 0
    for _ in range(h):
        f = raw[p]; line = bytearray(raw[p + 1:p + 1 + stride]); p += 1 + stride
        for x in range(stride):
            a = line[x - bpp] if x >= bpp else 0; b = prev[x]; c = prev[x - bpp] if x >= bpp else 0
            if f == 1: line[x] = (line[x] + a) & 255
            elif f == 2: line[x] = (line[x] + b) & 255
            elif f == 3: line[x] = (line[x] + (a + b) // 2) & 255
            elif f == 4:
                pa, pb, pc_ = abs(b - c), abs(a - c), abs(a + b - 2 * c)
                line[x] = (line[x] + (a if pa <= pb and pa <= pc_ else b if pb <= pc_ else c)) & 255
        rows.append(line); prev = line
    return w, h, rows, bpp
def colour_at(path, fx, fy, r=4):
    """the median colour of the (2r+1)^2 pixels round a point of a picture (fractions of its width and height)"""
    w, h, rows, bpp = read_png(path); cx, cy = int(fx * w), int(fy * h)
    px = [rows[y][x * bpp:x * bpp + 3] for y in range(cy - r, cy + r + 1) for x in range(cx - r, cx + r + 1)]
    return tuple(sorted(p[k] for p in px)[len(px) // 2] for k in range(3))
pixels = []   # (picture, x, y, the colour wanted, what it is): read once the pictures are collected
def near(a, b, tol=4): return all(abs(x - y) <= tol for x, y in zip(a, b))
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
    ok, got = same(DEFAULTS); check('a first run: the default settings (Epic at 100%, 60 fps, 62 deg, lit, every layer, volumes 80 ...)', ok, got)
    R['pieces'] = {l: pieces(l) for l in ['', *LAYERS]}
    # (v2.20.15, v2.20.16: some are made to stop nobody: the sprinkler heads, a mop's cloth, the water in a bucket, F.E. 50's counterweight while it is out of its shaft's view: these and no others)
    free = [str(a.static_mesh_component.static_mesh.get_name()) for a in unreal.GameplayStatics.get_all_actors_of_class(world, unreal.StaticMeshActor) if a.static_mesh_component.static_mesh and not a.get_editor_property('hidden') and not a.get_actor_enable_collision()]
    strange = [x for x in free if not re.search(r'TA_Sprinklers__.*head_|__item_\d+_(hang|splay|water)$|_car_cw(eight|over)$', x)]; FREE = len(free); log('stop nobody:', FREE, 'others among them:', strange[:6])
    n = pieces(); check('the site\'s pieces found by their layers, all shown and stopping the body but for those made not to', n > 400 and pieces('', 1) == n and pieces('', 2) + FREE == n and not strange and
                        sum(R['pieces'][l] for l in LAYERS) == n, R['pieces'])
    check('lit: not the True-Color view, the sun shown', not pc.is_plain_view() and sun_shown(), f'sun {sun_shown()}')
    vols = {c: round(pc.get_played_volume(c), 3) for c in ('master', 'interface', 'player')}
    check('the sounds at Master 80 x their category\'s 80', abs(vols['master'] - 0.8) < 1e-3 and abs(vols['interface'] - 0.64) < 1e-3 and abs(vols['player'] - 0.64) < 1e-3, vols)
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
    check('the info overlay: version, frame rate, elevation', ('v' + json.load(open(os.path.join(HERE, '..', '..', 'package.json'), encoding='utf-8'))['version']) in t and 'fps' in t and 'El ' in t and 'Concourse' in t, t.replace('\n', ' | '))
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
def systems_open():
    pc.show_systems(True); check('V: the systems over the walk, which goes on, the mouse free', pc.are_systems_open() and state() == 'play/free' and cursor() and not paused(), state())
def systems_shut():
    pc.show_systems(False); check('and shut: the mouse taken back', not pc.are_systems_open() and state() == 'play' and not cursor(), state())
def main_menu():
    pc.pause_walk(); pc.show_main_menu()
    check('Main menu (from the pause menu): back to the menu, the game running', state() == 'menu' and not paused(), f'{state()}, paused {paused()}')
    check('behind it, the circling camera again', view() == 'CameraActor', view())
def layers():
    n_arch, n_str = pieces('architectural'), pieces('structural')
    pc.set_option('show.architectural', 0)
    check('Architectural hidden: its pieces neither drawn nor stopping the body', pieces('architectural', 1) == 0 and pieces('architectural', 2) == 0,
          f"shown {pieces('architectural', 1)}, stopping {pieces('architectural', 2)} of {n_arch}")
    check('the structure stays', pieces('structural', 1) == n_str and pieces('structural', 2) == n_str, f"{pieces('structural', 1)} of {n_str}")
    n_el = pieces('elevators'); check('the elevators stay, working', n_el > 5 and pieces('elevators', 1) == n_el and opt('work.elevators') == 1, f"{pieces('elevators', 1)} of {n_el}"); pc.set_option('show.architectural', 1)   # v2.18.0
    check('and shown again', pieces('architectural', 1) == n_arch and pieces('architectural', 2) == n_arch, f"{pieces('architectural', 1)} of {n_arch}")
    n_lit = len(lit()); pc.set_option('show.electrical', 0)   # v2.18.4 (the user): the lighting fixtures are the electrical layer's
    check('Electrical hidden: the lighting fixtures with it, their light out, the architecture stays', pieces('electrical', 1) == 0 and not lit() and n_lit > 100 and pieces('architectural', 1) == n_arch, f"{n_lit} lamps lit before, {len(lit())} after; {pieces('electrical', 1)} pieces shown")
    pc.set_option('work.electrical', 1); check('and shown and lit again', pieces('electrical', 1) == pieces('electrical', 0) and len(lit()) == n_lit, f"{len(lit())} of {n_lit}")
    # v2.18.5 (the user): the systems under the layers, each with its switch, in a menu of the walk's own
    ONE, GRP, VAC = 'mechanical-TA_VAC_VSS511', 'mechanical-TA_VAC_VSS59', 'mechanical-TA_VAC'; n1, n9, nv, nm = pieces(ONE), pieces(GRP), pieces(VAC), pieces('mechanical')
    check('VS-S5-11, VS-S5-9 and the whole ventilation have pieces of their own', 0 < n1 < nv and 0 < n9 < nv < nm, f'{n1}, {n9}, {nv} of {nm}')
    pc.set_option('show.' + ONE, 0); check('one unit hidden: it alone', pieces(ONE, 1) == 0 and pieces(ONE, 2) == 0 and pieces('mechanical', 1) == nm - n1 and opt('work.mechanical') == 1, f"{pieces('mechanical', 1)} of {nm}")
    pc.set_option('show.' + ONE, 1); pc.set_option('show.' + GRP, 0); check('a group hidden: all under it, the rest stays', pieces(GRP, 1) == 0 and pieces('mechanical', 1) == nm - n9, f"{pieces('mechanical', 1)} of {nm}")
    KID = GRP + '_VSS59A'; check('its units\' switches off with it, the group over it on', opt('show.' + KID) == 0 and opt('show.' + VAC) == 1, opt('show.' + KID))
    pc.set_option('show.' + KID, 1); check('one unit on again out of a group that is off: it alone, the group\'s switch on', opt('show.' + GRP) == 1 and opt('show.' + GRP + '_VSS59B') == 0 and 0 < pieces(GRP, 1) == pieces(KID, 1) < n9, f'{pieces(GRP, 1)} of {n9}')
    pc.set_option('show.' + GRP, 0); pc.set_option('show.' + GRP, 1); check('and all shown again', pieces('mechanical', 1) == nm, f"{pieces('mechanical', 1)} of {nm}")
    n_bolt = pieces('structural-Connections'); pc.set_option('show.structural-Connections', 0); check('the framing without its connections', n_bolt > 0 and pieces('structural-Connections', 1) == 0 and pieces('structural-Columns', 1) > 0, n_bolt); pc.set_option('show.structural-Connections', 1)
    pc.set_option('show.elevators', 0); check('the elevators hidden by themselves: their system off, the architecture stays', opt('work.elevators') == 0 and pieces('elevators', 1) == 0 and pieces('architectural', 1) == n_arch, opt('work.elevators'))
    pc.set_option('work.elevators', 1); check('a system switched on shows its layer again', opt('show.elevators') == 1 and pieces('elevators', 1) == n_el, opt('show.elevators'))
    n_con = pieces('concrete'); pc.set_option('show.concrete', 0)   # v2.14.1
    check('the structure\'s concrete hidden by itself: its framing and the architecture stay', n_con > 50 and pieces('concrete', 1) == 0 and pieces('concrete', 2) == 0
          and pieces('structural', 1) == n_str and pieces('architectural', 1) == n_arch, f"shown {pieces('concrete', 1)} of {n_con}, framing {pieces('structural', 1)} of {n_str}")
    check('what the concrete covers of the steel is shown while it is hidden', pieces('', 3) > 20 and pieces('', 4) == pieces('', 3), f"{pieces('', 4)} of {pieces('', 3)}")   # v2.14.2
    check('the feet of the columns, under the site\'s and the structure\'s concrete, stay hidden', pieces('', 5) > 5 and pieces('', 6) == 0, f"{pieces('', 6)} of {pieces('', 5)}")   # v2.18.0
    pc.set_option('show.concrete', 1); check('and not drawn under it', pieces('', 4) == 0, pieces('', 4)); check('and shown again', pieces('concrete', 1) == n_con and pieces('concrete', 2) == n_con, f"{pieces('concrete', 1)} of {n_con}")
    pc.set_option('show.structural', 0)   # v2.18.0: every layer has its switch
    check('the framing hidden by itself: the concrete and the ground stay', opt('show.structural') == 0 and pieces('structural', 1) == 0 and pieces('structural', 2) == 0 and pieces('concrete', 1) == n_con and pieces('site', 1) == pieces('site') and pieces('', 4) > 0, f"shown {pieces('structural', 1)}; of what it covers {pieces('', 4)}")
    pc.set_option('show.structural', 1); check('and shown again, what it covers away', pieces('structural', 1) == n_str and pieces('', 4) == 0, pieces('', 4))
    pc.set_option('show.site', 0); check('the ground and the slurry wall hidden by themselves', pieces('site', 1) == 0 and pieces('structural', 1) == n_str, pieces('site', 1)); pc.set_option('show.site', 1)
    pc.set_option('show.mechanical', 0); a = opt('work.mechanical'); pc.set_option('work.mechanical', 1); b = opt('show.mechanical')
    check('Mechanical: hiding it stops it working, working shows it', a == 0 and b == 1, f'working after hiding {a}, shown after working {b}')
def plain(on, where):
    def f():
        pc.set_option('view', 1 if on else 0)
        if on: check(f'True-Color ({where}): the light off', pc.is_plain_view() and sun_shown() is False,
                     f'sun shown {sun_shown()}; the swap {pc.get_view_swap_ms():.1f} ms')
        else: check(f'Lit again ({where}): the sun back', not pc.is_plain_view() and sun_shown(),
                    f'sun shown {sun_shown()}; the swap {pc.get_view_swap_ms():.1f} ms')
        R.setdefault('swap_ms', []).append(round(pc.get_view_swap_ms(), 1))
    return f
def look_down():
    pawn.set_look(unreal.Rotator(roll=0.0, pitch=-55.0, yaw=pc.get_control_rotation().yaw))
def plain_face():
    """what the view's centre falls on, and the colour it must show there: its material's own (the texture's mean: within 40, a small patch of it is lighter or darker)"""
    at = pc.get_looked_at().split(); R['plain_face'] = at
    if len(at) < 5: check('the view\'s centre falls on a piece', False, at); return
    mat = at[0].split('__')[1] if '__' in at[0] else None; n = [float(x) for x in at[1:4]]
    col = PLAIN.get('materials', {}).get(mat)
    if col is None: check('the view\'s centre falls on a piece of a known material', False, at); return
    pixels.append(('10_plain_floor', 0.5, 0.5, rgb(col), f'{mat} ({at[0]})', 40))
    shot('10_plain_floor')
def look_back():
    starts = unreal.GameplayStatics.get_all_actors_of_class(world, unreal.PlayerStart)
    if starts: pawn.set_look(starts[0].get_actor_rotation())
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
            (0.5, lambda: open_panel('options/layers')), (1.5, lambda: shot('4_options_layers')),
            (0.5, lambda: open_panel('options/audio')), (1.5, lambda: shot('5_options_audio')),
            (0.5, lambda: open_panel('options/controls')), (1.5, lambda: shot('6_options_controls')),
            (0.5, lambda: open_panel('credits')), (1.5, lambda: shot('7_credits')), (1.0, close_panel),
            (3.0, preset(0, 'Low')), (3.0, preset(1, 'Medium')), (3.0, preset(2, 'High')), (3.0, preset(3, 'Epic')), (1.0, custom), (1.0, layers),
            (4.0, explore), ('walk', 5.0), (0.5, walking), (1.0, lambda: shot('8_walk_info_overlay')),
            (0.5, plain(True, 'in the walk')), (3.0, lambda: shot('9_plain_walk')), ('walk_plain', 4.0), (0.5, look_down), (2.0, plain_face),
            (0.5, look_back), (1.0, plain(False, 'in the walk')),
            (1.0, pause), (0.5, pause_fov), (2.0, lambda: shot('11_pause')), (1.0, resume), (1.0, free), (1.0, systems_open), (1.5, lambda: shot('systems')), (1.0, systems_shut), (2.0, main_menu),
            (0.5, plain(True, 'on the main menu')), (3.0, lambda: (shot('12_plain_panorama'), pixels.append(('12_plain_panorama', 0.86, 0.06, rgb(PLAIN.get('sky', 0)), 'the sky')))),
            (1.0, plain(False, 'on the main menu')), (1.0, leave_choices)]

# ------------------------------------------------------------------------------------------------ part 2: a second start of the game
def found():
    check('a second start: the main menu', state() == 'menu', state())
    ok, got = same(CHOSEN); check('the choices of the first start are kept', ok, got)
    check('the kept view from the start: True-Color, the light off', pc.is_plain_view() and sun_shown() is False, f'sun shown {sun_shown()}')
    check('the kept layers from the start: architectural hidden, the elevators with their own switch still there', pieces('architectural', 1) == 0 and pieces('architectural', 2) == 0 and opt('work.elevators') == 1,
          f"shown {pieces('architectural', 1)}, elevators {opt('work.elevators')}")
    v = round(pc.get_played_volume('interface'), 3); check('the kept volumes from the start: the interface at 60 x 50', abs(v - 0.3) < 1e-3, v)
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
    check('Defaults: lit, every layer shown, the sounds at 80 x 80', not pc.is_plain_view() and pieces('', 1) == pieces() and abs(pc.get_played_volume('interface') - 0.64) < 1e-3,
          f"plain {pc.is_plain_view()}, shown {pieces('', 1)} of {pieces()}, interface {pc.get_played_volume('interface'):.3f}")
    r = renderer(3); check('Epic in the renderer again, the limit 60', r['sg.GlobalIlluminationQuality'] == 3 and r['r.ScreenPercentage'] == 100 and r['t.MaxFPS'] == 60, r)

# ---- v2.7.9: the sounds, recorded from the audio device's output: each played alone into its own recording (Saved/BouncedWavFiles)
BOUNCED = os.path.join(unreal.Paths.convert_relative_path_to_full(unreal.Paths.project_saved_dir()), 'BouncedWavFiles')
WAVES = {e['name']: e['peak'] for e in json.load(open(os.path.join(IMPORT, 'sounds', 'sounds.json'), encoding='utf-8'))}   # v2.7.14: each wave's own peak
CK, TK = WAVES['S_UI_Click'], WAVES['S_UI_Tick']
SOUNDS = [   # (name, Master, Interface, 0 the tick / 1 the click, paused, the level it should peak at: the wave's own peak x Master x Interface)
    ('click_kept', None, None, 1, False, CK * 0.6 * 0.5), ('click_interface_100', 0.6, 1.0, 1, False, CK * 0.6),
    ('click_master_0', 0.0, 1.0, 1, False, 0.0), ('click_100', 1.0, 1.0, 1, False, CK), ('click_paused', 1.0, 1.0, 1, True, CK),
    ('tick_100', 1.0, 1.0, 0, False, TK)]
def sound(i, part):
    name, m, v, which, paused_, _ = SOUNDS[i]
    def f():
        try:
            if part == 0:
                if m is not None: pc.set_option('vol.master', m); pc.set_option('vol.interface', v)
                if paused_: unreal.GameplayStatics.set_game_paused(world, True)
                unreal.AudioMixerLibrary.start_recording_output(world, 2.0)
            elif part == 1: pc.play_interface_sound(which); log('sound', name, 'played', 'paused' if paused() else '')
            else:
                unreal.AudioMixerLibrary.stop_recording_output(world, unreal.AudioRecordingExportType.WAV_FILE, f'wtc_{name}', '')
                if paused_: unreal.GameplayStatics.set_game_paused(world, False)
        except Exception as e: log('sound', name, part, 'error:', repr(e))
    return f
def wav_peak(path):
    """a wave file's peak (0 .. 1), 16-bit or 32-bit float"""
    d = open(path, 'rb').read(); i = 12; fmt = bits = None; peak = 0.0
    while i + 8 <= len(d):
        kind, n = d[i:i + 4], struct.unpack('<I', d[i + 4:i + 8])[0]; body = d[i + 8:i + 8 + n]; i += 8 + n + (n & 1)
        if kind == b'fmt ': fmt, bits = struct.unpack('<H', body[:2])[0], struct.unpack('<H', body[14:16])[0]
        elif kind == b'data':
            if fmt == 3 and bits == 32: v = struct.unpack(f'<{len(body) // 4}f', body[:len(body) // 4 * 4]); peak = max((abs(x) for x in v), default=0.0)
            elif bits == 16: v = struct.unpack(f'<{len(body) // 2}h', body[:len(body) // 2 * 2]); peak = max((abs(x) for x in v), default=0) / 32768
    return peak
def sound_checks():
    peaks = {}
    for name, *_ in SOUNDS:
        f = os.path.join(BOUNCED, f'wtc_{name}.wav'); peaks[name] = round(wav_peak(f), 4) if os.path.exists(f) and os.path.getmtime(f) >= T0 else None
    R['sound_peaks'] = peaks; want = {s[0]: s[5] for s in SOUNDS}
    check('every sound recorded', all(v is not None for v in peaks.values()), peaks)
    if any(v is None for v in peaks.values()): return
    k = peaks['click_100'] / CK if peaks['click_100'] else 0   # what the output does to a sound at full volume
    R['sound_output_gain'] = round(k, 3)
    check('a click at full volume plays', peaks['click_100'] > 0.05, f"peak {peaks['click_100']}, the output's gain {k:.3f}")
    rel = {n: round(p / k, 3) if k else None for n, p in peaks.items()}
    ok = all(abs(rel[n] - want[n]) <= 0.02 + 0.05 * want[n] for n in rel)
    check('each sound at the wave\'s peak x Master x Interface (kept 60 x 50, 60 x 100, Master 0, 100 x 100, paused, the tick)', ok,
          {n: f'{rel[n]} (want {want[n]:.3f})' for n in rel})

if PART == 2:
    plan = [(5.0, found), (2.0, lambda: shot('13_plain_kept')), (1.0, lambda: pixels.append(('13_plain_kept', 0.86, 0.06, rgb(PLAIN.get('sky', 0)), 'the sky (the kept plain view)')))]
    for i in range(len(SOUNDS)): plan += [(0.3, sound(i, 0)), (0.6, sound(i, 1)), (0.3, sound(i, 2))]
    plan += [(1.0, lambda: (pc.set_option('vol.master', 0.6), pc.set_option('vol.interface', 0.5), pc.set_option('vol.player', 0.8))), (2.0, found_walk), (1.0, found_walk2), (1.0, defaults)]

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
        if fr and k in ('measure', 'walk', 'walk_plain'): R['frames_' + k] = stats(fr); log('frames', k, R['frames_' + k])
    def later(dt, n=[0]):
        n[0] += 1
        if n[0] < 60: return
        unreal.unregister_slate_post_tick_callback(h2[0]); collect()
        for name, fx, fy, want, what, *tol in pixels:   # v2.7.9: the True-Color view's colours, read off its pictures
            f = os.path.join(SHOTS, name + '.png')
            got = colour_at(f, fx, fy) if os.path.exists(f) else None
            R.setdefault('pixels', []).append({'picture': name, 'what': what, 'want': want, 'got': got})
            check(f'{name}: {what} in its own colour', got is not None and near(got, want, *tol), f'{got} (want {want})')
        if PART == 2: sound_checks()
        R['all_ok'] = all(c['ok'] for c in R['checks'])
        json.dump(R, open(os.path.join(IMPORT, 'menu.json'), 'w', encoding='utf-8'), indent=1, default=str)
        log('ALL OK' if R['all_ok'] else 'SOME FAILED', f"({len(R['checks'])} checks so far); Exit next: the game should close itself")
        LOG.close()
        pc.exit_game()
    h2 = [unreal.register_slate_post_tick_callback(later)]

log('part', PART, ':', len(plan), 'steps; warm', WARM, 's')
handle = unreal.register_slate_post_tick_callback(tick)
