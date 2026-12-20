"""v2.7.4, the Unreal trial: builds /Game/Maps/Site from unreal/import/site.glb + site.json (tools/unreal/export.mjs), inside Unreal.

    set WTC_QUIT=1 & UnrealEditor.exe unreal/WTC1/WTC1.uproject -ExecutePythonScript="<repo>/unreal/scripts/build_site.py"

(In the editor, not as a commandlet: placing actors needs the editor's world, which -run=pythonscript does not have.  WTC_QUIT=1 closes the
editor when done.)

Imports the meshes (Interchange glTF), turns Nanite on and complex collision for walking, reads how Unreal mapped glTF's axes from the
three axis probes, then places the sun (2001-09-11 08:00 EDT, its illuminance in lux), the sky atmosphere, a real-time sky light, height
fog and the player start at the viewer's spawn; saves the level.  Nothing is placed by hand: run it again after a new export.
Writes its log to unreal/import/build_log.txt.
"""
import json, math, os, time, traceback
import unreal

HERE = os.path.dirname(os.path.abspath(__file__))
IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import'))
LOG = open(os.path.join(IMPORT, 'build_log.txt'), 'w', encoding='utf-8')
T0 = time.time()
def log(*a):
    s = f'[{time.time() - T0:7.1f}s] ' + ' '.join(str(x) for x in a)
    unreal.log(s); LOG.write(s + '\n'); LOG.flush()

info = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))
MAP, MESHES = '/Game/Maps/Site', '/Game/Site'
eas = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
les = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
tools = unreal.AssetToolsHelpers.get_asset_tools()
eal = unreal.EditorAssetLibrary

def step(name, f):
    log('--', name)
    try: return f()
    except Exception: log('FAILED', name, traceback.format_exc()); raise

# ---------------------------------------------------------------- the level and the meshes
def new_level():
    # the level is kept and emptied (deleting the open map fails); the meshes are imported again
    if eal.does_asset_exist(MAP):
        ok = les.load_level(MAP); n = 0
        for a in eas.get_all_level_actors(): eas.destroy_actor(a); n += 1
        log('level', MAP, 'loaded', ok, '- actors removed', n)
    else: log('new level', MAP, les.new_level(MAP))
    if eal.does_directory_exist(MESHES): log('old meshes deleted', eal.delete_directory(MESHES))
step('new level', new_level)

def import_glb():
    t = unreal.AssetImportTask()
    t.filename = os.path.join(IMPORT, 'site.glb'); t.destination_path = MESHES
    t.automated = True; t.replace_existing = True; t.save = False
    tools.import_asset_tasks([t])
    paths = list(t.imported_object_paths or [])
    log('imported objects', len(paths))
    return paths
paths = step('import site.glb (Interchange glTF)', import_glb)
if not paths:   # Interchange may leave imported_object_paths empty: list what is there
    paths = [p for p in eal.list_assets(MESHES, recursive=True, include_folder=False)]
    log('listed in', MESHES, len(paths))
meshes = {}
for p in paths:
    a = eal.load_asset(p)
    if isinstance(a, unreal.StaticMesh): meshes[a.get_name()] = a
log('static meshes', len(meshes), 'e.g.', sorted(meshes)[:3])

# ---------------------------------------------------------------- how glTF's axes came in: the three probes
def axis_map():
    M = []
    for ax, d in (('x', 10.0), ('y', 20.0), ('z', 30.0)):
        m = next(v for k, v in meshes.items() if k.lower().endswith('axisprobe_' + ax))
        c = m.get_bounds().origin
        M.append((c.x / d, c.y / d, c.z / d))
        log(f'probe {ax}: centre ({c.x:.1f}, {c.y:.1f}, {c.z:.1f}) cm for {d} m along +{ax}')
    return M   # M[i] = where glTF's unit axis i lands in Unreal, in cm per metre
M = step('axis map', axis_map)
def ue(v):   # a glTF-metre vector to Unreal (cm)
    return unreal.Vector(*(sum(v[i] * M[i][j] for i in range(3)) for j in range(3)))
def ue_dir(v):
    u = ue(v); n = math.sqrt(u.x * u.x + u.y * u.y + u.z * u.z) or 1.0
    return unreal.Vector(u.x / n, u.y / n, u.z / n)

# ---------------------------------------------------------------- Nanite, collision, actors
sms = unreal.get_editor_subsystem(unreal.StaticMeshEditorSubsystem)
def setup_meshes():
    n = nan = tris = 0; t = time.time()
    with unreal.ScopedSlowTask(len(meshes), 'Nanite and collision') as task:
        for name, m in sorted(meshes.items()):
            task.enter_progress_frame(1)
            if 'axisprobe' in name.lower(): continue
            ns = sms.get_nanite_settings(m)
            if not ns.get_editor_property('enabled'):
                ns.set_editor_property('enabled', True); sms.set_nanite_settings(m, ns, True)
            if m.has_valid_nanite_data(): nan += 1; tris += m.get_num_nanite_triangles()
            sms.set_collision_complexity(m, unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
            a = eas.spawn_actor_from_object(m, unreal.Vector(0, 0, 0), unreal.Rotator(0, 0, 0))
            if a is None: raise RuntimeError('no editor world to place actors in (run in the editor, not as a commandlet)')
            a.set_actor_label(name); a.set_folder_path('Site/' + name.split('__')[0]); n += 1
    log('actors placed', n, f'- Nanite on {nan} meshes, {tris / 1e6:.2f} M Nanite triangles ({time.time() - t:.0f} s)')
step('Nanite, collision, actors', setup_meshes)

# ---------------------------------------------------------------- sun, sky, fog, exposure, player start
def rot_from(fwd):
    return unreal.MathLibrary.make_rot_from_x(fwd)
def lights():
    sun = info['sun']; to_sun = ue_dir(sun['towardSun'])
    d = eas.spawn_actor_from_class(unreal.DirectionalLight, unreal.Vector(0, 0, 50000), rot_from(unreal.Vector(-to_sun.x, -to_sun.y, -to_sun.z)))
    d.set_actor_label('Sun 2001-09-11 08:00 EDT'); lc = d.get_component_by_class(unreal.DirectionalLightComponent)
    lc.set_editor_property('intensity', float(sun['illuminanceLux']))
    c = sun['color']; lc.set_editor_property('light_color', unreal.Color(*(int(max(0, min(255, round(255 * (x / max(c)) ** (1 / 2.2))))) for x in c), 255))
    lc.set_editor_property('atmosphere_sun_light', True); lc.set_editor_property('mobility', unreal.ComponentMobility.MOVABLE)
    lc.set_editor_property('light_source_angle', 0.533)   # the sun's disc: soft shadow edges (virtual shadow maps)
    log(f"sun: {sun['label']}; {sun['illuminanceLux']:.0f} lux; forward ({-to_sun.x:.3f}, {-to_sun.y:.3f}, {-to_sun.z:.3f})")
    eas.spawn_actor_from_class(unreal.SkyAtmosphere, unreal.Vector(0, 0, 0)).set_actor_label('Sky atmosphere')
    s = eas.spawn_actor_from_class(unreal.SkyLight, unreal.Vector(0, 0, 20000)); s.set_actor_label('Sky light (real-time capture)')
    sc = s.get_component_by_class(unreal.SkyLightComponent)
    sc.set_editor_property('mobility', unreal.ComponentMobility.MOVABLE); sc.set_editor_property('real_time_capture', True)
    f = eas.spawn_actor_from_class(unreal.ExponentialHeightFog, unreal.Vector(0, 0, 0)); f.set_actor_label('Height fog (the morning air)')
    fc = f.get_component_by_class(unreal.ExponentialHeightFogComponent)
    fc.set_editor_property('fog_density', 0.002)   # light: a visual range of tens of miles ("severe clear"), as v2.0.41's haze
    sp = info['spawn']; p = ue(sp['eye'])
    ps = eas.spawn_actor_from_class(unreal.PlayerStart, unreal.Vector(p.x, p.y, p.z - 60), rot_from(ue_dir(sp['forward'])))
    ps.set_actor_label('Player start (the viewer\'s spawn, B6)')
    log('spawn', p)
step('sun, sky, fog, player start', lights)

def save():
    les.save_current_level()
    unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True, True)
    log('saved')
step('save', save)
json.dump({'axis_map': M, 'meshes': len(meshes)}, open(os.path.join(IMPORT, 'axis_map.json'), 'w'))
log('done')
if os.environ.get('WTC_QUIT') == '1': unreal.SystemLibrary.quit_editor()
