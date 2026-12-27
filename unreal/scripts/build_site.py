"""v2.7.4, the Unreal trial: builds /Game/Maps/Site from unreal/import/site.glb + site.json (tools/unreal/export.mjs), inside Unreal.

    set WTC_QUIT=1 & UnrealEditor.exe unreal/WTC1/WTC1.uproject -ExecutePythonScript="<repo>/unreal/scripts/build_site.py"

(In the editor, not as a commandlet: placing actors needs the editor's world, which -run=pythonscript does not have.  WTC_QUIT=1 closes the
editor when done.)

Imports the meshes (Interchange glTF), turns Nanite on and complex collision for walking, reads how Unreal mapped glTF's axes from the
three axis probes; v2.7.5: imports the scans (unreal/import/textures, from assets/scans) and gives each scanned material its scan (one
material, M_Scan, an instance per material: the repeat's real size, relief, roughness range, specular, tint); then places the sun (2001-09-11 08:00 EDT, its illuminance in lux), the sky atmosphere, a real-time sky light, height
fog and the player start at the viewer's spawn; saves the level.  Nothing is placed by hand: run it again after a new export.
v2.7.9: then the plain-colour view's materials (build_plain.py) and the sounds (build_audio.py); v2.7.10: and the ways (build_ways.py).
v2.13.9: from unreal/import/plan.json (unreal/blocks.py, written by run.py build): every block again, or only those that changed since the last build
(their actors and meshes taken away, unreal/import/part/site.glb imported in their place; the other blocks, the scans and the materials stay as they are);
the sun, the sky, the ways, the sounds always anew; at the end the whole map held against the export (check_site.py).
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
PLAN = json.load(open(os.path.join(IMPORT, 'plan.json'), encoding='utf-8')); FULL = PLAN['full']
if len(PLAN['blocks']) != info['meshes']: raise RuntimeError('plan.json is not of this export: run.py build')
MAP, MESHES, TEXTURES, MATERIALS = '/Game/Maps/Site', '/Game/Site', '/Game/Textures', '/Game/Materials'
mel = unreal.MaterialEditingLibrary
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
        keep = set() if FULL else set(PLAN['blocks']) - set(PLAN['imported'])
        for a in eas.get_all_level_actors():
            if isinstance(a, (unreal.StaticMeshActor, unreal.WTCCover, unreal.WTCDoorPiece)) and a.get_actor_label() in keep: continue
            eas.destroy_actor(a); n += 1
        log('level', MAP, 'loaded', ok, '- actors removed', n)
    else: log('new level', MAP, les.new_level(MAP))
    if not FULL:
        old = [p for p in (f'{MESHES}/site/StaticMeshes/{n}' for n in sorted({*PLAN['imported'], *PLAN['gone']})) if eal.does_asset_exist(p)]
        for p in old:
            if not eal.delete_asset(p): raise RuntimeError(f'{p} could not be deleted')
        log('old meshes deleted', len(old)); return
    for d in (MESHES, MATERIALS, TEXTURES):
        if eal.does_directory_exist(d): log('old', d, 'deleted', eal.delete_directory(d))
step('new level', new_level)

def import_glb():
    t = unreal.AssetImportTask()
    t.filename = os.path.join(IMPORT, 'site.glb') if FULL else os.path.join(IMPORT, 'part', 'site.glb'); t.destination_path = MESHES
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
    if isinstance(a, unreal.StaticMesh) and (FULL or a.get_name() in PLAN['imported']): meshes[a.get_name()] = a
if len(meshes) != len(PLAN['blocks'] if FULL else PLAN['imported']): raise RuntimeError(f'{len(meshes)} meshes came in')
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

# ---------------------------------------------------------------- v2.7.5: the scans, and a material for each scanned material
def import_textures():
    folder = os.path.join(IMPORT, 'textures'); tasks = []
    for f in sorted(os.listdir(folder)):
        if not f.endswith('.png'): continue
        t = unreal.AssetImportTask(); t.filename = os.path.join(folder, f); t.destination_path = TEXTURES
        t.automated = True; t.replace_existing = True; t.save = False; tasks.append(t)
    tools.import_asset_tasks(tasks)
    T = {}
    for t in tasks:
        name = os.path.basename(t.filename)[2:-4]   # T_<scan>_<a|n|d>.png -> <scan>_<a|n|d>
        tex = eal.load_asset(f'{TEXTURES}/T_{name}')
        kind = name[-1]
        if kind == 'n':   # OpenGL normals stored bottom-up: as Unreal reads them (top-down), the DirectX convention: no flip
            tex.set_editor_property('compression_settings', unreal.TextureCompressionSettings.TC_NORMALMAP)
            tex.set_editor_property('srgb', False); tex.set_editor_property('flip_green_channel', False)
        elif kind == 'd':   # R ambient occlusion, G roughness: data, not colour
            tex.set_editor_property('compression_settings', unreal.TextureCompressionSettings.TC_MASKS); tex.set_editor_property('srgb', False)
        else: tex.set_editor_property('srgb', True)
        T[name] = tex
    log('textures', len(T), sorted(T))
    return T
T = step('import the scans', import_textures) if FULL else {}

def scan_material():
    m = tools.create_asset('M_Scan', MATERIALS, unreal.Material, unreal.MaterialFactoryNew())
    X = lambda cls, x, y: mel.create_material_expression(m, cls, x, y)
    def param(cls, name, value, x, y):
        e = X(cls, x, y); e.set_editor_property('parameter_name', name); e.set_editor_property('default_value', value); return e
    link = mel.connect_material_expressions
    tc = X(unreal.MaterialExpressionTextureCoordinate, -2400, 0)
    tile = param(unreal.MaterialExpressionScalarParameter, 'TileMetres', 1.0, -2400, 150)
    uv = X(unreal.MaterialExpressionDivide, -2200, 0); link(tc, '', uv, 'A'); link(tile, '', uv, 'B')   # metres -> repeats
    def custom(code, out_type, inputs, x, y):
        e = X(unreal.MaterialExpressionCustom, x, y); e.set_editor_property('code', code); e.set_editor_property('output_type', out_type)
        ins = []
        for n, _ in inputs:
            ci = unreal.CustomInput(); ci.set_editor_property('input_name', n); ins.append(ci)
        e.set_editor_property('inputs', ins)
        for n, (src, out) in inputs: link(src, out, e, n)
        return e
    # v2.7.5: a second layer of the same scan, turned 37 degrees and shifted, blended in soft patches a few metres across, so that a short
    # repeat (1 - 2.5 m) never lines up into a grid (it did under the low sun)
    uv2 = custom('float c = 0.7986, s = 0.6018; return float2(UV.x * c - UV.y * s, UV.x * s + UV.y * c) + float2(0.371, 0.613);',
                 unreal.CustomMaterialOutputType.CMOT_FLOAT2, [('UV', (uv, ''))], -2000, 300)
    def tex(name, sampler, default, at, x, y, mip=None):
        e = X(unreal.MaterialExpressionTextureSampleParameter2D, x, y)
        e.set_editor_property('parameter_name', name); e.set_editor_property('texture', default); e.set_editor_property('sampler_type', sampler)
        if mip is not None: e.set_editor_property('mip_value_mode', unreal.TextureMipValueMode.TMVM_MIP_LEVEL); e.set_editor_property('const_mip_value', mip)
        link(at, '', e, 'UVs'); return e
    COL, NRM, MSK = (unreal.MaterialSamplerType.SAMPLERTYPE_COLOR, unreal.MaterialSamplerType.SAMPLERTYPE_NORMAL, unreal.MaterialSamplerType.SAMPLERTYPE_MASKS)
    a1, a2 = tex('Albedo', COL, T['concrete_a'], uv, -1600, -500), tex('Albedo2', COL, T['concrete_a'], uv2, -1600, -300)
    n1, n2 = tex('Normal', NRM, T['concrete_n'], uv, -1600, 0), tex('Normal2', NRM, T['concrete_n'], uv2, -1600, 200)
    d1, d2 = tex('AORough', MSK, T['concrete_d'], uv, -1600, 500), tex('AORough2', MSK, T['concrete_d'], uv2, -1600, 700)
    # the scan at 7.31 and 31.7 repeats, and its mean (smallest mip): the patches' mask, and a large-scale brightening and darkening
    def scaled(k, x, y):
        c = X(unreal.MaterialExpressionConstant, x - 400, y + 60); c.set_editor_property('r', k)
        d = X(unreal.MaterialExpressionDivide, x - 200, y); link(uv, '', d, 'A'); link(c, '', d, 'B'); return d
    b1 = tex('Albedo', COL, T['concrete_a'], scaled(7.31, -1600, -1000), -1600, -1000)
    b2 = tex('Albedo', COL, T['concrete_a'], scaled(31.7, -1600, -1250), -1600, -1250)
    mean = tex('Albedo', COL, T['concrete_a'], uv, -1600, -1500, mip=14)
    var = param(unreal.MaterialExpressionScalarParameter, 'Variation', 1.0, -1300, -800)
    # v2.10.9: the second layer may be another scan (the red steel's worn state); how sharply its patches part (3 before), how much they take (0.5) and at which
    # of the two scales they lie (0: 31.7 repeats, 1: 7.31)
    gain, bias, near = (param(unreal.MaterialExpressionScalarParameter, n, v, -1300, y) for n, v, y in (('MaskGain', 3.0, -700), ('MaskBias', 0.5, -620), ('MaskNear', 0.0, -540)))
    mask = custom('float3 w = float3(0.2126, 0.7152, 0.0722); return saturate((dot(lerp(Big, Small, Near), w) / max(dot(Mean, w), 0.01) - 1.0) * Gain + Bias) * Strength;',
                  unreal.CustomMaterialOutputType.CMOT_FLOAT1, [('Big', (b2, 'RGB')), ('Small', (b1, 'RGB')), ('Near', (near, '')), ('Gain', (gain, '')), ('Bias', (bias, '')), ('Mean', (mean, 'RGB')), ('Strength', (var, ''))], -1100, -900)
    ms = param(unreal.MaterialExpressionScalarParameter, 'MacroStrength', 0.5, -1300, -1100)
    macro = custom('float3 r = 0.5 * (B1 + B2) / max(Mean, 0.01); return lerp(float3(1, 1, 1), r, Strength);',
                   unreal.CustomMaterialOutputType.CMOT_FLOAT3, [('B1', (b1, 'RGB')), ('B2', (b2, 'RGB')), ('Mean', (mean, 'RGB')), ('Strength', (ms, ''))], -1100, -1150)
    def blend(p1, out1, p2, out2, x, y):
        e = X(unreal.MaterialExpressionLinearInterpolate, x, y); link(p1, out1, e, 'A'); link(p2, out2, e, 'B'); link(mask, '', e, 'Alpha'); return e
    alb, nrm, ard = blend(a1, 'RGB', a2, 'RGB', -900, -400), blend(n1, 'RGB', n2, 'RGB', -900, 100), blend(d1, 'RGB', d2, 'RGB', -900, 600)
    tint = param(unreal.MaterialExpressionVectorParameter, 'Tint', unreal.LinearColor(1, 1, 1, 1), -900, -650)
    bump = param(unreal.MaterialExpressionScalarParameter, 'Bump', 1.0, -900, 300)
    base = custom('return Albedo * Tint.rgb * Macro;', unreal.CustomMaterialOutputType.CMOT_FLOAT3,
                  [('Albedo', (alb, '')), ('Tint', (tint, '')), ('Macro', (macro, ''))], -600, -450)
    # the normal map's relief: its x and y scaled by Bump (v2.7.2's `bump`)
    nn = custom('return normalize(float3(N.xy * Bump, N.z));', unreal.CustomMaterialOutputType.CMOT_FLOAT3, [('N', (nrm, '')), ('Bump', (bump, ''))], -600, 100)
    # roughness: the scan's own (G) remapped into [RoughLo, RoughHi]; ambient occlusion (R) for the indirect light
    lo = param(unreal.MaterialExpressionScalarParameter, 'RoughLo', 0.0, -900, 800); hi = param(unreal.MaterialExpressionScalarParameter, 'RoughHi', 1.0, -900, 900)
    rough = custom('return lerp(Lo, Hi, D.g);', unreal.CustomMaterialOutputType.CMOT_FLOAT1, [('D', (ard, '')), ('Lo', (lo, '')), ('Hi', (hi, ''))], -600, 600)
    ao = custom('return D.r;', unreal.CustomMaterialOutputType.CMOT_FLOAT1, [('D', (ard, ''))], -600, 750)
    spec = param(unreal.MaterialExpressionScalarParameter, 'Specular', 0.5, -600, 900)
    P = unreal.MaterialProperty
    mel.connect_material_property(base, '', P.MP_BASE_COLOR); mel.connect_material_property(nn, '', P.MP_NORMAL)
    mel.connect_material_property(rough, '', P.MP_ROUGHNESS); mel.connect_material_property(ao, '', P.MP_AMBIENT_OCCLUSION)
    mel.connect_material_property(spec, '', P.MP_SPECULAR)
    mel.recompile_material(m)
    n = mel.get_num_material_expressions(m) if hasattr(mel, 'get_num_material_expressions') else '?'
    log('M_Scan built:', n, 'expressions')
    mis = {}
    for name, d in info['materials'].items():
        sc = d.get('scanned')
        if not sc: continue
        mi = tools.create_asset(f'MI_{name}', MATERIALS, unreal.MaterialInstanceConstant, unreal.MaterialInstanceConstantFactoryNew())
        mel.set_material_instance_parent(mi, m)
        for k, suffix in (('Albedo', 'a'), ('Normal', 'n'), ('AORough', 'd')):
            own = sc['scan'] if suffix == 'a' else sc.get('relief', sc['scan'])   # (v2.15.15: one scan's colour on another's relief)
            mel.set_material_instance_texture_parameter_value(mi, k, T[f'{own}_{suffix}'])
            mel.set_material_instance_texture_parameter_value(mi, k + '2', T[f"{sc.get('scan2', own)}_{suffix}"])
        lo_hi = sc.get('rough') or [0.0, 1.0]
        for k, v in (('TileMetres', sc['tile']), ('Bump', sc.get('bump', 1.0)), ('RoughLo', lo_hi[0]), ('RoughHi', lo_hi[1]), ('Specular', 0.5 * sc.get('spec', 1.0)),
                     ('MaskGain', sc.get('gain', 3.0)), ('MaskBias', sc.get('bias', 0.5)), ('MaskNear', sc.get('near', 0.0)), ('MacroStrength', sc.get('macro', 0.5))):
            mel.set_material_instance_scalar_parameter_value(mi, k, float(v))
        t = sc.get('tint') or [1, 1, 1]
        mel.set_material_instance_vector_parameter_value(mi, 'Tint', unreal.LinearColor(t[0], t[1], t[2], 1))
        mis[name] = mi
    log('material instances', len(mis), sorted(mis))
    return mis
MIS = step('the scanned materials', scan_material) if FULL else {n: eal.load_asset(f'{MATERIALS}/MI_{n}') for n, d in info['materials'].items() if d.get('scanned')}

# ---------------------------------------------------------------- Nanite, collision, actors
sms = unreal.get_editor_subsystem(unreal.StaticMeshEditorSubsystem)
COVERS = {c['mesh']: c['c'] for c in info.get('covers', [])}
DOORS = {d['mesh']: d for d in info.get('doorMeshes', [])}   # v2.15.15: a door's moving pieces, shut; build_ways.py puts up the doors that carry them (WTCDoor)
def setup_meshes():
    n = nan = tris = nmat = fb = ncov = nbolt = ndoor = 0; t = time.time(); took = []
    with unreal.ScopedSlowTask(len(meshes), 'Nanite and collision') as task:
        for name, m in sorted(meshes.items()):
            task.enter_progress_frame(1); t1 = time.time()
            if 'axisprobe' in name.lower(): continue
            # v2.7.5: texture coordinates are metres from the world's origin (to ~400 m): kept at full precision; tangents for the normal maps
            kind = (name.split('__') + ['', ''])[3]; flat = 'flat' in kind; bolt = 'bolt' in kind or flat   # (v2.18.5: `flat`: painted words)  # v2.14.2 (tools/unreal/export.ts): bolts and studs; `in`: inside the concrete
            bs = sms.get_lod_build_settings(m, 0)
            bs.set_editor_property('use_full_precision_u_vs', True); bs.set_editor_property('recompute_normals', False)
            bs.set_editor_property('recompute_tangents', True); bs.set_editor_property('use_mikk_t_space', True)
            mat = name.split('__')[1]
            if mat in MIS: m.set_material(0, MIS[mat]); nmat += 1
            # v2.7.12: Nanite's fallback mesh exact (Unreal's default keeps about 1% of the steel's triangles): it is what the body walks on
            # (complex collision) and what Lumen's rays hit; reduced, the grating's bars were holes and slopes (81% of points under it found
            # nothing, every hit tilted: the body slid and fell through)
            ns = sms.get_nanite_settings(m)
            ns.set_editor_property('enabled', True)
            # (v2.14.2: a bolt is neither walked on nor met by Lumen's rays: a hundredth of its fallback kept, no collision)
            ns.set_editor_property('fallback_target', unreal.NaniteFallbackTarget.PERCENT_TRIANGLES if bolt else unreal.NaniteFallbackTarget.RELATIVE_ERROR)
            ns.set_editor_property('fallback_relative_error', 0.0); ns.set_editor_property('fallback_percent_triangles', 0.01 if bolt else 1.0)
            sms.set_nanite_settings(m, ns, False); sms.set_lod_build_settings(m, 0, bs)   # (v2.14.2: the second builds the mesh, once, with both)
            if m.has_valid_nanite_data(): nan += 1; tris += m.get_num_nanite_triangles(); fb += m.get_num_triangles(0)
            sms.set_collision_complexity(m, unreal.CollisionTraceFlag.CTF_USE_SIMPLE_AS_COMPLEX if bolt else unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
            if name in COVERS:   # v2.7.13: a trench's cover plate, lifted aside in the game (Source/WTC1/WTCCover.h): its mesh is centred on it
                a = eas.spawn_actor_from_class(unreal.WTCCover, ue(COVERS[name]))
                if a: a.static_mesh_component.set_static_mesh(m); ncov += 1
            elif name in DOORS:
                d = DOORS[name]; a = eas.spawn_actor_from_class(unreal.WTCDoorPiece, ue(d['c']), unreal.Rotator(roll=0.0, pitch=0.0, yaw=d['yaw']))
                if a:
                    a.static_mesh_component.set_static_mesh(m); ndoor += 1
                    if not d['leaf']: a.static_mesh_component.set_collision_profile_name('NoCollision')   # (a closer's arms: the body passes them, as in the viewer)
            else: a = eas.spawn_actor_from_object(m, unreal.Vector(0, 0, 0), unreal.Rotator(0, 0, 0))
            if a and bolt:   # v2.14.2: 1.2" across at 300 ft: half a pixel at 2560 x 1440; the distance is measured to the middle of the block
                c = a.static_mesh_component; c.set_collision_profile_name('NoCollision')
                for k, v in (('visible_in_ray_tracing', False), ('affect_dynamic_indirect_lighting', False), ('affect_distance_field_lighting', False),
                             ('ld_max_draw_distance', 300 * 30.48 + m.get_bounds().sphere_radius)): c.set_editor_property(k, v)
                if flat: c.set_editor_property('cast_shadow', False)
                nbolt += 1
            if a is None: raise RuntimeError('no editor world to place actors in (run in the editor, not as a commandlet)')
            a.set_actor_label(name); a.set_folder_path('Site/' + name.split('__')[0]); n += 1; took.append((time.time() - t1, name))
    log('actors placed', n, f'- Nanite on {nan} meshes, {tris / 1e6:.2f} M Nanite triangles, {fb / 1e6:.2f} M in the fallback meshes (collision, ray tracing); {nmat} meshes given a scanned material ({time.time() - t:.0f} s)')
    log('meshes of bolts and studs (no rays, no collision, drawn to 300 ft)', nbolt)
    log('the longest:', '; '.join(f'{name} {s:.0f} s' for s, name in sorted(took, reverse=True)[:16]))
    want = len(set(COVERS) & set(meshes)); log('trench covers placed', ncov, 'of', want)
    dwant = len(set(DOORS) & set(meshes)); log('doors\' pieces placed', ndoor, 'of', dwant)
    if ndoor != dwant: raise RuntimeError(f'{ndoor} doors\' pieces placed, not {dwant}')
    if ncov != want: raise RuntimeError(f'{ncov} covers placed, not {want}')
step('Nanite, collision, actors', setup_meshes)

# ---------------------------------------------------------------- sun, sky, fog, exposure, player start
def rot_from(fwd):
    return unreal.MathLibrary.make_rot_from_x(fwd)
def lights():
    sun = info['sun']; to_sun = ue_dir(sun['towardSun'])
    d = eas.spawn_actor_from_class(unreal.DirectionalLight, unreal.Vector(0, 0, 50000), rot_from(unreal.Vector(-to_sun.x, -to_sun.y, -to_sun.z)))
    d.set_actor_label('Sun 2001-09-11 08:00 EDT'); lc = d.get_component_by_class(unreal.DirectionalLightComponent)
    lc.set_editor_property('intensity', float(sun['illuminanceLux']))
    # (v2.8.9: by name: unreal.Color takes blue, green, red in that order, and the sun was a pale blue, 205 227 255, instead of 255 227 205.  In the game
    #  WTCClock gives it the sun's own light outside the air; this is what the editor's view shows)
    c = sun['color']; r8, g8, b8 = (int(max(0, min(255, round(255 * (x / max(c)) ** (1 / 2.2))))) for x in c)
    lc.set_editor_property('light_color', unreal.Color(r=r8, g=g8, b=b8, a=255))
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
    # v2.7.6: the walking body's centre, 2.45 ft under its eyes (eyes 5.4 ft over the feet, the body 5.9 ft tall)
    ps = eas.spawn_actor_from_class(unreal.PlayerStart, unreal.Vector(p.x, p.y, p.z - (5.4 - 5.9 / 2) * 30.48), rot_from(ue_dir(sp['forward'])))
    ps.set_actor_label('Player start (the viewer\'s spawn, B6)')
    log('spawn', p)
step('sun, sky, fog, player start', lights)

def save():
    les.save_current_level()
    unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True, True)
    # v2.19.10: a file another program holds open for that instant (a scanner) is not written, and Unreal only says so in its own log: one needle was missing from
    # the map with every check content, as it was still in memory.  Every block is looked for on the disk, and written again if it is not there
    disk = os.path.join(unreal.Paths.convert_relative_path_to_full(unreal.Paths.project_content_dir()), 'Site', 'site', 'StaticMeshes')
    gone = lambda: [n for n in PLAN['blocks'] if not os.path.exists(os.path.join(disk, n + '.uasset'))]
    for t in range(5):
        g = gone()
        if not g: break
        log('not written, once more:', len(g), g[:5]); time.sleep(2)
        for n in g: eal.save_asset(f'{MESHES}/site/StaticMeshes/{n}', False)
    if gone(): raise RuntimeError(f'not on the disk: {gone()[:5]}')
    log('saved')
step('save', save)
json.dump({'axis_map': M, 'meshes': len(meshes)}, open(os.path.join(IMPORT, 'axis_map.json'), 'w'))
# v2.7.9: the plain-colour view's materials and the sounds, in the same session (each also runs alone: run.py plain, run.py audio);
# v2.7.10: the ladders, steep stairs and sounding metal (run.py ways)
for extra in ('build_plain.py', 'build_audio.py', 'build_ways.py', 'check_site.py'):
    log('--', extra); path = os.path.join(HERE, extra)
    exec(compile(open(path, encoding='utf-8').read(), path, 'exec'), {'__file__': path, '__name__': '__wtc__'})
log('done')
if os.environ.get('WTC_QUIT') == '1': unreal.SystemLibrary.quit_editor()
