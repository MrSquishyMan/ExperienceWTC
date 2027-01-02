"""v2.7.10: the ways the walking body climbs, and where the metal underfoot is a grating or a stair, put in the map (/Game/Maps/Site) as one
actor, AWTCWays (Source/WTC1/WTCWays.h), from site.json's `ways` (tools/unreal/export.ts: the viewer's world.ladders and world.climbs, and the
boxes round the gratings' and the stairs' pieces; Unreal's centimetres and axes).  Run by build_site.py after the import, or alone (python
unreal/run.py ways: a minute; after an export, when only the ways changed).  Writes its log to unreal/import/build_ways_log.txt.
v2.7.11: also the benchmark's six stops and the walk's spawn (site.json `stops`, `spawn`: the viewer's, in glTF metres) as one actor, AWTCStops
(Source/WTC1/WTCBench.h), for the standalone game's own benchmark (-wtcbench): placed as bench.py places its camera.
"""
import json, math, os, time, traceback
import unreal

HERE = os.path.dirname(os.path.abspath(__file__))
IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import'))
LOGF = open(os.path.join(IMPORT, 'build_ways_log.txt'), 'w', encoding='utf-8'); T0 = time.time()
def log(*a):
    s = f'[{time.time() - T0:7.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOGF.write(s + '\n'); LOGF.flush()

MAP = '/Game/Maps/Site'
eas = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
les = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
ues = unreal.get_editor_subsystem(unreal.UnrealEditorSubsystem)

def struct(cls, **values):
    s = cls()
    for k, v in values.items(): s.set_editor_property(k, v)
    return s
v2 = lambda p: unreal.Vector2D(float(p[0]), float(p[1]))
v3 = lambda p: unreal.Vector(float(p[0]), float(p[1]), float(p[2]))
M = json.load(open(os.path.join(IMPORT, 'axis_map.json'), encoding='utf-8'))['axis_map']
def ue(v): return [sum(v[i] * M[i][j] for i in range(3)) for j in range(3)]
def rot(fwd):   # as bench.py: the forward vector (glTF) -> Unreal's rotation
    f = ue(fwd); n = math.sqrt(sum(x * x for x in f)); f = [x / n for x in f]
    return unreal.Rotator(roll=0.0, pitch=math.degrees(math.asin(max(-1, min(1, f[2])))), yaw=math.degrees(math.atan2(f[1], f[0])))
def stop(name, s): return struct(unreal.WTCStop, name=name, eye=v3(ue(s['eye'])), look=rot(s['forward']))

def lamps(info):
    """v2.15.16: the fixtures' light: one rectangular light to each (its place, size, way, lumens and colour from site.json `emitters`), its shadows and its share of the frame MegaLights';
    the tubes themselves shine as bright as such a tube is (T12, 40 W, 2,900 lm: about 6,400 cd/m2; v2.15.22 a tenth less, the user), by one switch for all (MPC_Lamps `On`: WTCSite, the Options' electrical system).
    The tubes are out of the bounced light's rays: that light is the rectangles' already."""
    eal, mel, tools = unreal.EditorAssetLibrary, unreal.MaterialEditingLibrary, unreal.AssetToolsHelpers.get_asset_tools(); F = '/Game/Lamps'
    if True:   # (made anew each time, 3 s: their values are the ones written here)
        c = eal.load_asset(f'{F}/MPC_Lamps') if eal.does_asset_exist(f'{F}/MPC_Lamps') else tools.create_asset('MPC_Lamps', F, unreal.MaterialParameterCollection, unreal.MaterialParameterCollectionFactoryNew())
        ps = []
        for k in ('On', 'Exit', 'Plain'): p = unreal.CollectionScalarParameter(); p.set_editor_property('parameter_name', k); p.set_editor_property('default_value', 0.0 if k == 'Plain' else 1.0); ps.append(p)      # (Plain, v2.21.11: the True-Color view is on: WTCSite)
        c.set_editor_property('scalar_parameters', ps); eal.save_loaded_asset(c); M = {}; COLL = c
        # (v2.20.7, the user: "the painted stair stripes are glow in the dark": the luminous paint of the stairs' stripes and rails, 0.3 cd/m2, yellow-green: what such paint gives a few minutes after its light goes (ASSUMED); by
        #  no switch: under the lamps nobody sees it)
        # (v2.15.17: the EXIT boxes' letters, a deep red, 18 cd/m2: ASSUMED; brighter, the picture washes them out to salmon: v2.15.22; by their own switch)
        for mat, name, sw, light, own, rough in (('lamp', 'M_Lamp', 'On', (5625.0, 5760.0, 6030.0), (0.90, 0.91, 0.92), 0.3), ('lamp_lens', 'M_LampLens', 'On', (1550.0, 1500.0, 1180.0), (0.80, 0.78, 0.66), 0.4), ('exit_red', 'M_Exit', 'Exit', (85.0, 0.0, 0.0), (0.45, 0.02, 0.025), 0.5), ('exit_off', 'M_ExitOff', 'On', (0.0, 0.0, 0.0), (0.035, 0.004, 0.004), 0.3), ('glow_paint', 'M_GlowPaint', '', (0.20, 0.36, 0.10), (0.72, 0.65, 0.32), 0.5), ('off', 'M_LampOff', 'On', (0.0, 0.0, 0.0), (0.90, 0.91, 0.92), 0.3),
                ('lamp_green', 'M_LampGreen', 'On', (16.0, 78.0, 4.0), (0.25, 0.70, 0.06), 0.3), ('lamp_white', 'M_LampWhite', 'On', (95.0, 70.0, 58.0), (0.92, 0.75, 0.68), 0.3)):      # (v2.22.5: "Big Blue"'s little lamps, as bright as the EXIT letters: ASSUMED)
            if eal.does_asset_exist(f'{F}/{name}'): m = eal.load_asset(f'{F}/{name}'); mel.delete_all_material_expressions(m)
            else: m = tools.create_asset(name, F, unreal.Material, unreal.MaterialFactoryNew())
            X = lambda cls, x, y: mel.create_material_expression(m, cls, x, y)
            on = X(unreal.MaterialExpressionCollectionParameter, -600, 200); on.set_editor_property('collection', c); on.set_editor_property('parameter_name', sw or 'On')
            glow = X(unreal.MaterialExpressionConstant3Vector, -600, 0); glow.set_editor_property('constant', unreal.LinearColor(*light, 1.0))
            if mat == 'lamp_lens':   # v2.21.10 (the user: "smoother, not like 4 shaded rectangular lines"): brightest under its one tube, fading to its sides: edge + (middle - edge) (1 - u^2)^1.4, u across the lens (tools/unreal/export.ts)
                C3 = unreal.MaterialExpressionConstant3Vector; u = X(unreal.MaterialExpressionTextureCoordinate, -1500, 0); uu = X(unreal.MaterialExpressionComponentMask, -1350, 0); uu.set_editor_property('r', True); uu.set_editor_property('g', False); mel.connect_material_expressions(u, '', uu, '')
                sq = X(unreal.MaterialExpressionMultiply, -1200, 0); mel.connect_material_expressions(uu, '', sq, 'A'); mel.connect_material_expressions(uu, '', sq, 'B'); one = X(unreal.MaterialExpressionOneMinus, -1080, 0); mel.connect_material_expressions(sq, '', one, ''); sat = X(unreal.MaterialExpressionSaturate, -980, 0); mel.connect_material_expressions(one, '', sat, '')
                pw = X(unreal.MaterialExpressionPower, -880, 0); pw.set_editor_property('const_exponent', 1.4); mel.connect_material_expressions(sat, '', pw, 'Base'); edge = X(C3, -880, 150); edge.set_editor_property('constant', unreal.LinearColor(430.0, 405.0, 290.0, 1.0)); mid = glow
                glow = X(unreal.MaterialExpressionLinearInterpolate, -700, 0); mel.connect_material_expressions(edge, '', glow, 'A'); mel.connect_material_expressions(mid, '', glow, 'B'); mel.connect_material_expressions(pw, '', glow, 'Alpha')
            mul = X(unreal.MaterialExpressionMultiply, -300, 100); mel.connect_material_expressions(glow, '', mul, 'A'); mel.connect_material_expressions(on, '', mul, 'B')
            base = X(unreal.MaterialExpressionConstant3Vector, -300, -200); base.set_editor_property('constant', unreal.LinearColor(*own, 1.0)); r = X(unreal.MaterialExpressionConstant, -300, 300); r.set_editor_property('r', rough)
            P = unreal.MaterialProperty; mel.connect_material_property(base, '', P.MP_BASE_COLOR); mel.connect_material_property(mul if sw else glow, '', P.MP_EMISSIVE_COLOR); mel.connect_material_property(r, '', P.MP_ROUGHNESS)
            m.set_editor_property('used_with_nanite', True); mel.recompile_material(m); eal.save_loaded_asset(m); M[mat] = m
        # (v2.20.6: painted and printed words: their shapes off the sheet of letters, a field of distances to each letter's edge (tools/plans/letter_sheet.py): sharp however near one comes)
        inks = {k: d for k, d in info['materials'].items() if k.startswith('ink_')}
        if inks:
            t = unreal.AssetImportTask(); [t.set_editor_property(k, v) for k, v in (('filename', os.path.join(os.path.dirname(HERE), 'letters.png')), ('destination_path', F), ('destination_name', 'T_Letters'), ('automated', True), ('replace_existing', True), ('save', False))]; tools.import_asset_tasks([t])
            tex = eal.load_asset(f'{F}/T_Letters'); tex.set_editor_property('srgb', False); tex.set_editor_property('compression_settings', unreal.TextureCompressionSettings.TC_GRAYSCALE); tex.set_editor_property('filter', unreal.TextureFilter.TF_TRILINEAR); tex.set_editor_property('address_x', unreal.TextureAddress.TA_CLAMP); tex.set_editor_property('address_y', unreal.TextureAddress.TA_CLAMP); eal.save_loaded_asset(tex)
        for mat, d in sorted(inks.items()):
            name = 'M_I' + mat[1:]
            if eal.does_asset_exist(f'{F}/{name}'): m = eal.load_asset(f'{F}/{name}'); mel.delete_all_material_expressions(m)
            else: m = tools.create_asset(name, F, unreal.Material, unreal.MaterialFactoryNew())
            m.set_editor_property('blend_mode', unreal.BlendMode.BLEND_MASKED); m.set_editor_property('opacity_mask_clip_value', 0.5); X = lambda cls, x, y: mel.create_material_expression(m, cls, x, y); P = unreal.MaterialProperty
            q = X(unreal.MaterialExpressionTextureSample, -500, 200); q.set_editor_property('texture', tex); q.set_editor_property('sampler_type', unreal.MaterialSamplerType.SAMPLERTYPE_LINEAR_GRAYSCALE)
            base = X(unreal.MaterialExpressionConstant3Vector, -300, -200); base.set_editor_property('constant', unreal.LinearColor(*d['base'], 1.0)); r = X(unreal.MaterialExpressionConstant, -300, 0); r.set_editor_property('r', d['rough'])
            mel.connect_material_property(base, '', P.MP_BASE_COLOR); mel.connect_material_property(r, '', P.MP_ROUGHNESS); mel.connect_material_property(q, 'R', P.MP_OPACITY_MASK)
            m.set_editor_property('used_with_nanite', True); m.set_editor_property('used_with_instanced_static_meshes', True); mel.recompile_material(m); eal.save_loaded_asset(m); M[mat] = m
        # (v2.22.11: "Big Blue"'s buttons and lights (WTCBoard): instances: 0 - 2 their own colour, 3 how bright they burn (0 .. 1), 4 how much of the colour is left unlit; brightest in the middle (the stills of 1996): the lens is
        #  some 3.3 cm wide and its texture's places run in metres from its middle; 110 cd/m2 at the most, as the EXIT letters: ASSUMED)
        name = 'M_Board'
        if eal.does_asset_exist(f'{F}/{name}'): m = eal.load_asset(f'{F}/{name}'); mel.delete_all_material_expressions(m)
        else: m = tools.create_asset(name, F, unreal.Material, unreal.MaterialFactoryNew())
        X = lambda cls, x, y: mel.create_material_expression(m, cls, x, y); P = unreal.MaterialProperty
        def datum(i, y): e = X(unreal.MaterialExpressionPerInstanceCustomData, -1200, y); e.set_editor_property('const_default_value', 0.0); e.set_editor_property('data_index', i); return e
        def sums(text, ins, kind, y):
            e = X(unreal.MaterialExpressionCustom, -700, y); e.set_editor_property('code', text); e.set_editor_property('output_type', kind); L = []
            for n in ins: q = unreal.CustomInput(); q.set_editor_property('input_name', n); L.append(q)
            e.set_editor_property('inputs', L); return e
        T3, D5 = unreal.CustomMaterialOutputType.CMOT_FLOAT3, [datum(k, 100 * k) for k in range(5)]; on = X(unreal.MaterialExpressionCollectionParameter, -1200, 600); on.set_editor_property('collection', c); on.set_editor_property('parameter_name', 'On'); uv = X(unreal.MaterialExpressionTextureCoordinate, -1200, 700)
        own = sums('return float3(R, G, B) * lerp(U, 1.0, sqrt(saturate(L)));', ['R', 'G', 'B', 'L', 'U'], T3, 0); lit = sums('float2 q = UV / 0.0165; return float3(R, G, B) * L * On * 110.0 * lerp(0.45, 1.0, exp(-1.3 * dot(q, q)));', ['R', 'G', 'B', 'L', 'On', 'UV'], T3, 300)
        for k, n in enumerate(('R', 'G', 'B', 'L', 'U')): mel.connect_material_expressions(D5[k], '', own, n)
        for k, n in enumerate(('R', 'G', 'B', 'L')): mel.connect_material_expressions(D5[k], '', lit, n)
        mel.connect_material_expressions(on, '', lit, 'On'); mel.connect_material_expressions(uv, '', lit, 'UV'); r = X(unreal.MaterialExpressionConstant, -300, 500); r.set_editor_property('r', 0.25)
        mel.connect_material_property(own, '', P.MP_BASE_COLOR); mel.connect_material_property(lit, '', P.MP_EMISSIVE_COLOR); mel.connect_material_property(r, '', P.MP_ROUGHNESS)
        for k in ('used_with_nanite', 'used_with_instanced_static_meshes'): m.set_editor_property(k, True)
        mel.recompile_material(m); eal.save_loaded_asset(m)
        # (v2.20.6: the glass of the hose cabinets' doors: clear; Nanite draws no clear material: its plain mesh is drawn instead, below)
        name = 'M_Glass'
        if eal.does_asset_exist(f'{F}/{name}'): m = eal.load_asset(f'{F}/{name}'); mel.delete_all_material_expressions(m)
        else: m = tools.create_asset(name, F, unreal.Material, unreal.MaterialFactoryNew())
        for k, v in (('blend_mode', unreal.BlendMode.BLEND_TRANSLUCENT), ('translucency_lighting_mode', unreal.TranslucencyLightingMode.TLM_SURFACE_PER_PIXEL_LIGHTING)): m.set_editor_property(k, v)
        X = lambda cls, x, y: mel.create_material_expression(m, cls, x, y); P = unreal.MaterialProperty; base = X(unreal.MaterialExpressionConstant3Vector, -300, -200); base.set_editor_property('constant', unreal.LinearColor(0.55, 0.62, 0.58, 1.0)); mel.connect_material_property(base, '', P.MP_BASE_COLOR)
        for v, y, to in ((0.08, 0, P.MP_ROUGHNESS), (0.10, 100, P.MP_OPACITY)): r = X(unreal.MaterialExpressionConstant, -300, y); r.set_editor_property('r', v); mel.connect_material_property(r, '', to)
        mel.recompile_material(m); eal.save_loaded_asset(m); M['glass'] = m
        # (v2.16.0: an elevator's small lamps, lit: their light and own colour set by each (WTCLift); on while the electricity is)
        for name in ('M_Glow', 'M_GlowInk'):   # (v2.20.13: M_GlowInk: a lit button's number or word: the letters shine, not the square they are printed on)
            if eal.does_asset_exist(f'{F}/{name}'): m = eal.load_asset(f'{F}/{name}'); mel.delete_all_material_expressions(m)
            else: m = tools.create_asset(name, F, unreal.Material, unreal.MaterialFactoryNew())
            X = lambda cls, x, y: mel.create_material_expression(m, cls, x, y); P = unreal.MaterialProperty
            on = X(unreal.MaterialExpressionCollectionParameter, -600, 200); on.set_editor_property('collection', c); on.set_editor_property('parameter_name', 'On')
            glow, base = X(unreal.MaterialExpressionVectorParameter, -600, 0), X(unreal.MaterialExpressionVectorParameter, -300, -200)
            for e, k, v in ((glow, 'Light', (500.0, 450.0, 350.0)), (base, 'Own', (0.8, 0.79, 0.75))): e.set_editor_property('parameter_name', k); e.set_editor_property('default_value', unreal.LinearColor(*v, 1.0))
            mul = X(unreal.MaterialExpressionMultiply, -300, 100); mel.connect_material_expressions(glow, '', mul, 'A'); mel.connect_material_expressions(on, '', mul, 'B'); r = X(unreal.MaterialExpressionConstant, -300, 300); r.set_editor_property('r', 0.35)
            mel.connect_material_property(base, '', P.MP_BASE_COLOR); mel.connect_material_property(mul, '', P.MP_EMISSIVE_COLOR); mel.connect_material_property(r, '', P.MP_ROUGHNESS)
            if name == 'M_GlowInk':
                m.set_editor_property('blend_mode', unreal.BlendMode.BLEND_MASKED); m.set_editor_property('opacity_mask_clip_value', 0.5); q = X(unreal.MaterialExpressionTextureSample, -600, 400); q.set_editor_property('texture', eal.load_asset(f'{F}/T_Letters')); q.set_editor_property('sampler_type', unreal.MaterialSamplerType.SAMPLERTYPE_LINEAR_GRAYSCALE); mel.connect_material_property(q, 'R', P.MP_OPACITY_MASK)
            m.set_editor_property('used_with_nanite', True); mel.recompile_material(m); eal.save_loaded_asset(m)
        # (v2.17.0: the dust in the air at a grille (WTCPlant): each speck an instance no larger than a point, spread before the eye to a small streak along its way and moved along its way by the
        # time, all in the vertex shader; 0 - 2 its way (cm/s), 3 its start in its time, 4 its size (cm); soft at its edge, faint at the two ends of its way)
        name = 'M_Motes'
        if eal.does_asset_exist(f'{F}/{name}'): m = eal.load_asset(f'{F}/{name}'); mel.delete_all_material_expressions(m)
        else: m = tools.create_asset(name, F, unreal.Material, unreal.MaterialFactoryNew())
        for k, v in (('blend_mode', unreal.BlendMode.BLEND_TRANSLUCENT), ('translucency_lighting_mode', unreal.TranslucencyLightingMode.TLM_VOLUMETRIC_NON_DIRECTIONAL), ('two_sided', True), ('used_with_instanced_static_meshes', True), ('max_world_position_offset_displacement', 400.0)): m.set_editor_property(k, v)
        def data(i, y): e = X(unreal.MaterialExpressionPerInstanceCustomData, -900, y); e.set_editor_property('const_default_value', 0.0); e.set_editor_property('data_index', i); return e
        def code(text, ins, kind, y):
            e = X(unreal.MaterialExpressionCustom, -500, y); e.set_editor_property('code', text); e.set_editor_property('output_type', kind); L = []
            for n in ins: q = unreal.CustomInput(); q.set_editor_property('input_name', n); L.append(q)
            e.set_editor_property('inputs', L); return e
        def plainly(e, much=1.0):      # (v2.21.11: what is seen through takes no colour from the True-Color view, which has no light: there it shines in its own; the restroom taps' stream was black)
            on = X(unreal.MaterialExpressionCollectionParameter, -300, -500); on.set_editor_property('collection', COLL); on.set_editor_property('parameter_name', 'Plain'); k = X(unreal.MaterialExpressionMultiply, -150, -500); mel.connect_material_expressions(e, '', k, 'A'); mel.connect_material_expressions(on, '', k, 'B')
            j = X(unreal.MaterialExpressionMultiply, -50, -500); mel.connect_material_expressions(k, '', j, 'A'); j.set_editor_property('const_b', much); mel.connect_material_property(j, '', P.MP_EMISSIVE_COLOR)
        FL = unreal.CustomMaterialOutputType; d = [data(i, -600 + 80 * i) for i in range(5)]; uv = X(unreal.MaterialExpressionTextureCoordinate, -900, 0); t = X(unreal.MaterialExpressionTime, -900, 80)
        flow = X(unreal.MaterialExpressionScalarParameter, -900, 160); flow.set_editor_property('parameter_name', 'Flow'); flow.set_editor_property('use_custom_primitive_data', True); flow.set_editor_property('primitive_data_index', 0)
        wet = X(unreal.MaterialExpressionScalarParameter, -900, 240); wet.set_editor_property('parameter_name', 'Wet'); wet.set_editor_property('use_custom_primitive_data', True); wet.set_editor_property('primitive_data_index', 1)
        move = code('float L = 1.3; float a = frac(T / L + P); float V = length(float3(DX, DY, DZ)) + 1e-3; float3 D = float3(DX, DY, DZ) / V; float s = V * L * (V > 0 ? (a - 0.32 * a * a) : 0) * 0.42;\n'
                    'float3 w = float3(sin(6.1 * a + 40 * P), cos(5.3 * a + 71 * P), sin(4.7 * a + 23 * P)) * 5 * a;\n'
                    'float3 f = ResolvedView.ViewForward, x = D - f * dot(D, f); float k = length(x); x = k > 0.05 ? x / k : ResolvedView.ViewRight; float3 y = cross(x, f); float2 q = UV - 0.5; return D * s + w + (x * q.x * (1 + 9 * k * saturate(V / 250)) + y * q.y) * S;', ('DX', 'DY', 'DZ', 'P', 'S', 'T', 'UV'), FL.CMOT_FLOAT3, -300)
        fade = code('float a = frac(T / 1.3 + P); float r = length(UV - 0.5) * 2; return saturate(1 - r) * saturate(a * 6) * saturate((1 - a) * 2.5) * (0.5 + 0.1 * W) * F;', ('T', 'P', 'UV', 'F', 'W'), FL.CMOT_FLOAT1, 200)
        for e, n in zip((*d, t, uv), ('DX', 'DY', 'DZ', 'P', 'S', 'T', 'UV')): mel.connect_material_expressions(e, '', move, n)
        for e, n in zip((t, d[3], uv, flow, wet), ('T', 'P', 'UV', 'F', 'W')): mel.connect_material_expressions(e, '', fade, n)
        # (v2.20.11: the dust dark: the light in the air is reckoned without the lamps' shadows, pale specks shone there like leaks of light; a hose bibb's drops (`Wet`) as pale as before)
        base = code('return lerp(float3(0.28, 0.285, 0.29), float3(0.75, 0.73, 0.68), W);', ('W',), FL.CMOT_FLOAT3, 0); mel.connect_material_expressions(wet, '', base, 'W')
        plainly(base); mel.connect_material_property(base, '', P.MP_BASE_COLOR); mel.connect_material_property(fade, '', P.MP_OPACITY); mel.connect_material_property(move, '', P.MP_WORLD_POSITION_OFFSET)
        mel.recompile_material(m); eal.save_loaded_asset(m)
        # (v2.19.6: the steam out of a safety valve's discharge (WTCPlant): soft puffs before the eye, driven out hard, slowed by the air, growing and thinning as they rise; 4 its size (cm))
        name = 'M_Steam'
        if eal.does_asset_exist(f'{F}/{name}'): m = eal.load_asset(f'{F}/{name}'); mel.delete_all_material_expressions(m)
        else: m = tools.create_asset(name, F, unreal.Material, unreal.MaterialFactoryNew())
        for k, v in (('blend_mode', unreal.BlendMode.BLEND_TRANSLUCENT), ('translucency_lighting_mode', unreal.TranslucencyLightingMode.TLM_VOLUMETRIC_NON_DIRECTIONAL), ('two_sided', True), ('used_with_instanced_static_meshes', True), ('max_world_position_offset_displacement', 700.0)): m.set_editor_property(k, v)
        d = [data(i, -600 + 80 * i) for i in range(5)]; uv = X(unreal.MaterialExpressionTextureCoordinate, -900, 0); t = X(unreal.MaterialExpressionTime, -900, 80)
        flow = X(unreal.MaterialExpressionScalarParameter, -900, 160); flow.set_editor_property('parameter_name', 'Flow'); flow.set_editor_property('use_custom_primitive_data', True); flow.set_editor_property('primitive_data_index', 0)
        move = code('float L = 2.4; float a = frac(T / L + P); float n = floor(T / L + P); float3 D = float3(DX, DY, DZ); float3 s = D * 0.32 * (1 - exp(-3.2 * a * L));\n'
                    'float3 w = float3(sin(5.3 * a + 40 * P + 2.1 * n), cos(4.7 * a + 71 * P + 3.7 * n), 0) * 70 * a * a + float3(0, 0, 1) * 90 * a * a;\n'
                    'float g = 40 * P + n; float2 q = UV - 0.5; q = float2(q.x * cos(g) - q.y * sin(g), q.x * sin(g) + q.y * cos(g)); return s + w + (ResolvedView.ViewRight * q.x + ResolvedView.ViewUp * q.y) * S * (0.3 + 3.9 * sqrt(a));', ('DX', 'DY', 'DZ', 'P', 'S', 'T', 'UV'), FL.CMOT_FLOAT3, -300)
        fade = code('float a = frac(T / 2.4 + P); float2 q = (UV - 0.5) * 2; float r = length(q); float e = 0.5 + 0.25 * sin(7 * q.x + 40 * P) * cos(6 * q.y + 23 * P) + 0.25 * sin(3 * q.y - 4 * q.x + 71 * P); float b = saturate(1 - r); return b * b * (3 - 2 * b) * (0.45 + 0.55 * e) * saturate(a * 14) * pow(1 - a, 1.4) * 0.5 * F;', ('T', 'P', 'UV', 'F'), FL.CMOT_FLOAT1, 200)
        for e, n in zip((*d, t, uv), ('DX', 'DY', 'DZ', 'P', 'S', 'T', 'UV')): mel.connect_material_expressions(e, '', move, n)
        for e, n in zip((t, d[3], uv, flow), ('T', 'P', 'UV', 'F')): mel.connect_material_expressions(e, '', fade, n)
        base = X(unreal.MaterialExpressionConstant3Vector, -300, 0); base.set_editor_property('constant', unreal.LinearColor(0.86, 0.87, 0.88, 1.0))
        plainly(base); mel.connect_material_property(base, '', P.MP_BASE_COLOR); mel.connect_material_property(fade, '', P.MP_OPACITY); mel.connect_material_property(move, '', P.MP_WORLD_POSITION_OFFSET)
        mel.recompile_material(m); eal.save_loaded_asset(m)
        # (v2.20.15, made anew in v2.20.16 (the user: "all the particles ... should be a little more realistic, full, and visible"): drops of water and the mist about them (WTCWater): thrown out and falling, a drop drawn long
        #  along its way as the eye sees it, the longer the faster; 0 - 2 its way (cm/s), 3 its start in its time, or for one thrown once when that was, 4 its size (cm), 5 how long it flies, 6 which: 0 a drop, 1 a puff of
        #  mist, again and again; 2, 3 these once)
        name = 'M_Spray'
        if eal.does_asset_exist(f'{F}/{name}'): m = eal.load_asset(f'{F}/{name}'); mel.delete_all_material_expressions(m)
        else: m = tools.create_asset(name, F, unreal.Material, unreal.MaterialFactoryNew())
        for k, v in (('blend_mode', unreal.BlendMode.BLEND_TRANSLUCENT), ('translucency_lighting_mode', unreal.TranslucencyLightingMode.TLM_VOLUMETRIC_NON_DIRECTIONAL), ('two_sided', True), ('used_with_instanced_static_meshes', True), ('max_world_position_offset_displacement', 1400.0)): m.set_editor_property(k, v)
        d = [data(i, -700 + 80 * i) for i in range(7)]; uv = X(unreal.MaterialExpressionTextureCoordinate, -900, 0); t = X(unreal.MaterialExpressionTime, -900, 80); NUM = ('DX', 'DY', 'DZ', 'P', 'S', 'L', 'K')
        # (a drop is 2 - 6 mm: some yards off less than a dot of the picture, and not seen at all; it is drawn a dot and a half wide at least and the thinner for it)
        WIDE = 'float W = max(S, 0.0019 * length(GetTranslatedWorldPosition(Parameters) - ResolvedView.TranslatedWorldCameraOrigin + OFF));\n'
        AGE = 'float a = K > 1.5 ? T - P : frac(T / max(L, 0.01) + P) * L; bool mist = K == 1 || K == 3; '
        move = code(AGE + 'if (a < 0 || a > L) return float3(0, 0, 0);\nfloat3 D = float3(DX, DY, DZ); float2 q = UV - 0.5; float3 Vr = ResolvedView.ViewRight, Vu = ResolvedView.ViewUp;\n'
                    'if (mist) { float u = a / L, g = 6.28 * frac(P * 7.31 + DX * 0.013); q = float2(q.x * cos(g) - q.y * sin(g), q.x * sin(g) + q.y * cos(g)); return D * L * 0.62 * (1 - exp(-1.6 * u)) + (Vr * q.x + Vu * q.y) * S * (0.6 + 0.9 * u); }\n'
                    'float3 s = D * a + float3(0, 0, -490.7 * a * a), v = D + float3(0, 0, -981.5 * a); float V = length(v); v /= max(V, 1); float3 y = cross(v, ResolvedView.ViewForward); y /= max(length(y), 0.08);\n'
                    + WIDE.replace('OFF', 's') + 'return s + v * q.x * min(max(clamp(V * 0.021, S * 1.6, 30), W), 0.4 + 2 * length(D) * a) + y * q.y * W;', (*NUM, 'T', 'UV'), FL.CMOT_FLOAT3, -300)
        fade = code(AGE + 'float2 q = (UV - 0.5) * 2; if (mist) { float r = length(q), e = 0.6 + 0.4 * sin(5 * q.x + 31 * P) * cos(4 * q.y + 17 * P), b = saturate(1 - r), u = a / max(L, 0.01); return b * b * (3 - 2 * b) * e * saturate(u * 6) * saturate((1 - u) * 1.8) * 0.11; }\n'
                    + WIDE.replace('OFF', '0') + 'q = abs(q); return saturate(1.15 - q.x * q.x * 1.15) * saturate(1.6 - 1.6 * q.y) * 0.9 * pow(saturate(S / W), 0.45);', (*NUM, 'T', 'UV'), FL.CMOT_FLOAT1, 200)
        # (a drop shines at its middle, darker to its edge: it is seen against light and dark alike)
        base = code('float2 q = abs(UV - 0.5) * 2; return (K == 1 || K == 3) ? float3(0.86, 0.89, 0.92) : lerp(float3(0.96, 0.98, 1.0), float3(0.5, 0.56, 0.6), smoothstep(0.35, 1.0, q.y));', ('K', 'UV'), FL.CMOT_FLOAT3, 0)
        for x in (move, fade):
            for e, n in zip((*d, t, uv), (*NUM, 'T', 'UV')): mel.connect_material_expressions(e, '', x, n)
        mel.connect_material_expressions(d[6], '', base, 'K'); mel.connect_material_expressions(uv, '', base, 'UV')
        plainly(base); mel.connect_material_property(base, '', P.MP_BASE_COLOR); mel.connect_material_property(fade, '', P.MP_OPACITY); mel.connect_material_property(move, '', P.MP_WORLD_POSITION_OFFSET)
        mel.recompile_material(m); eal.save_loaded_asset(m)
        # (... and the water on the floor (WTCWater's mesh over the wet places, laid into the picture as a decal; U: how wet, V: how deep, ft): the floor darker, itself showing through; and over it the water's own surface.
        #  Each foot set down in it (`Ring0` .. 11: x, y, how old, how strong; `Foot0` ..: the way it points) leaves its outline, and one ring runs out from that; where water falls (`Fall0` .. 5: x, y, how far about, how
        #  much) each drop makes its own small ring, and a stream sends waves out from its foot.  Its edge is broken up finer than its half foot)
        NR, NF = 12, 6; TREAD = """
struct S_ { float2 grad(float2 d, float4 F, out float sd) {   // (a sole: wide at the ball, narrow at the heel; how far from its edge, and the way there)
  float2 p = float2(-d.x * F.y + d.y * F.x, d.x * F.x + d.y * F.y + 0.28); float s = p.x < 0 ? -1 : 1; p.x = abs(p.x); const float b = -0.093, a = 0.9957, r1 = 0.115, r2 = 0.165, h = 0.54; float k = -b * p.x + a * p.y; float2 g;
  if (k < 0) { float l = length(p) + 1e-4; sd = l - r1; g = p / l; } else if (k > a * h) { float2 q = p - float2(0, h); float l = length(q) + 1e-4; sd = l - r2; g = q / l; } else { sd = dot(p, float2(a, b)) - r1; g = float2(a, b); }
  g.x *= s; return float2(-g.x * F.y + g.y * F.x, g.x * F.x + g.y * F.y); } };
S_ sole;
"""
        rings = 'float4 R[%d] = {%s}, B[%d] = {%s};\n' % (NR, ', '.join(f'Ring{k}' for k in range(NR)), NR, ', '.join(f'Foot{k}' for k in range(NR)))
        for name in ('M_WetDark', 'M_WetGloss'):
            if eal.does_asset_exist(f'{F}/{name}'): m = eal.load_asset(f'{F}/{name}'); mel.delete_all_material_expressions(m)
            else: m = tools.create_asset(name, F, unreal.Material, unreal.MaterialFactoryNew())
            m.set_editor_property('blend_mode', unreal.BlendMode.BLEND_TRANSLUCENT); m.set_editor_property('material_domain', unreal.MaterialDomain.MD_DEFERRED_DECAL); dark = name == 'M_WetDark'
            wp = X(unreal.MaterialExpressionWorldPosition, -1100, 0); uv = X(unreal.MaterialExpressionTextureCoordinate, -1100, 200)
            how = code('float2 q = W.xy / 30.48; float e = 0.5 + 0.2 * sin(q.x * 7.1 + 2.1 * sin(q.y * 5.3)) + 0.2 * sin(q.y * 8.7 + 1.9 * sin(q.x * 6.1)) + 0.1 * sin(q.x * 19 + q.y * 23); float a = saturate(A.x * 1.5 - 0.5 * e); return ' + ('A.y < 0 ? smoothstep(0.02, 0.5, A.x) * (0.05 + 0.5 * saturate(-A.y)) + 0.2 * smoothstep(0.02, 0.2, A.x) * (1 - smoothstep(0.2, 0.55, A.x)) : smoothstep(0.02, 0.9, a) * (0.5 + 0.3 * saturate(Z * 4));' if dark else 'smoothstep(0.12, 0.3, A.y < 0 ? A.x : a) * 0.96;'), ('W', 'A', *(('Z',) if dark else ())), FL.CMOT_FLOAT1, 300)
            if dark:      # (v2.21.11: how deep it is under each point itself: a round hole in the floor shows round, though the water is reckoned in half feet)
                sd = X(unreal.MaterialExpressionSceneTexture, -1300, 400); sd.set_editor_property('scene_texture_id', unreal.SceneTextureId.PPI_SCENE_DEPTH); pd, cv = X(unreal.MaterialExpressionPixelDepth, -1300, 500), X(unreal.MaterialExpressionCameraVectorWS, -1300, 600)
                z = code('return max(0, D.r - Q) * abs(C.z) / max(0.05, dot(C, -ResolvedView.ViewForward)) / 30.48;', ('D', 'Q', 'C'), FL.CMOT_FLOAT1, 450); mel.connect_material_expressions(sd, 'Color', z, 'D'); mel.connect_material_expressions(pd, '', z, 'Q'); mel.connect_material_expressions(cv, '', z, 'C'); mel.connect_material_expressions(z, '', how, 'Z')
            mel.connect_material_expressions(wp, '', how, 'W'); mel.connect_material_expressions(uv, '', how, 'A'); mel.connect_material_property(how, '', P.MP_OPACITY)
            names = [f'{n}{k}' for n in ('Ring', 'Foot') for k in range(NR)]
            if dark:      # (the crest of a ring catches the light: seen in the plain colours too)
                c = code(TREAD + rings + 'float2 q = W.xy / 30.48; float c = 0; for (int k = 0; k < %d; k++) { if (R[k].w <= 0) continue; float2 d = q - R[k].xy / 30.48; if (dot(d, d) > 9) continue; float s; sole.grad(d, B[k], s); float e = (s - R[k].z * 1.5) / 0.035, f = s / 0.022; c += (exp(-e * e) * exp(-R[k].z * 2.1) + 0.8 * exp(-f * f) * exp(-R[k].z * 1.0)) * R[k].w; }\n' % NR
                         + 'return lerp(float3(0.03, 0.032, 0.033), float3(0.42, 0.45, 0.47), saturate(c * 0.75));', ('W', *names), FL.CMOT_FLOAT3, 0); mel.connect_material_property(c, '', P.MP_BASE_COLOR); mel.connect_material_expressions(wp, '', c, 'W'); on = c
            else:
                c = X(unreal.MaterialExpressionConstant, 0, 0); c.set_editor_property('r', 0.035); mel.connect_material_property(c, '', P.MP_ROUGHNESS); tm = X(unreal.MaterialExpressionTime, -900, 600); names += [f'Fall{k}' for k in range(NF)]
                body = 'float2 q = W.xy / 30.48, g = 0;\nfor (int k = 0; k < %d; k++) { if (R[k].w <= 0) continue; float2 d = q - R[k].xy / 30.48; if (dot(d, d) > 9) continue; float s; float2 n = sole.grad(d, B[k], s); float e = (s - R[k].z * 1.5) / 0.05, f = s / 0.028; g += n * (e * exp(-e * e) * exp(-R[k].z * 1.9) * 16 + f * exp(-f * f) * exp(-R[k].z * 0.9) * 13) * R[k].w; }\n' % NR
                body += 'float4 Z[%d] = {%s}; float rain = 0;\n' % (NF, ', '.join(f'Fall{k}' for k in range(NF)))
                body += 'for (int j = 0; j < %d; j++) { if (Z[j].w <= 0) continue; float2 d = q - Z[j].xy / 30.48; float r = length(d) + 0.01, F = Z[j].z / 30.48, n = Z[j].w * saturate(1.3 - 1.1 * r / F); if (F < 3) { float o = Z[j].w / (1 + 1.3 * r) * saturate(1.6 - r * 0.22); g += d / r * sin(r * 13 - T * 15) * o * 7 * saturate(r * 6); } rain = max(rain, n); }\n' % NF
                body += ('if (rain > 0) for (int l = 0; l < 5; l++) { float c = 0.34 + 0.13 * l; float2 u = q / c + l * float2(3.71, 1.93), i = floor(u), t = u - i - 0.5; float3 h = frac(sin(float3(dot(i, float2(127.1, 311.7)), dot(i, float2(269.5, 183.3)), dot(i, float2(419.2, 371.9))) + l * 17.3) * 43758.5453);\n'
                         ' if (h.y > rain * 1.15) continue; float per = 0.3 + 0.3 * h.z, z = T / per + h.x, a = frac(z), v = floor(z); float2 o = (frac(sin(float2(dot(i + v * 0.37, float2(12.98, 78.23)), dot(i + v * 0.61, float2(39.34, 11.13)))) * 24634.63) - 0.5) * 0.5, r = (t - o) * c; float d = length(r) + 1e-3, e = (d - a * 0.24 * c) / 0.021; g += r / d * e * exp(-e * e) * (1 - a) * (1 - a) * 15; }\n')
                n = code(TREAD + rings + body + 'return normalize(float3(g * 0.03, 1));', ('W', 'T', *names), FL.CMOT_FLOAT3, 600)
                mel.connect_material_expressions(wp, '', n, 'W'); mel.connect_material_expressions(tm, '', n, 'T'); mel.connect_material_property(n, '', P.MP_NORMAL); on = n
            for k, nm in enumerate(names): p = X(unreal.MaterialExpressionVectorParameter, -1100, 700 + 90 * k); p.set_editor_property('parameter_name', nm); p.set_editor_property('default_value', unreal.LinearColor(1.0 if nm.startswith('Foot') else 0.0, 0, 0, 0)); mel.connect_material_expressions(p, 'RGBA', on, nm)
            mel.recompile_material(m); eal.save_loaded_asset(m)
        # (v2.21.11: water as a body (WTCFluid's surface): clear, looked through before one, a mirror at a slant; a little light of its own, that the plain colours, which have no lamps, show it too)
        name = 'M_Water'
        if eal.does_asset_exist(f'{F}/{name}'): m = eal.load_asset(f'{F}/{name}'); mel.delete_all_material_expressions(m)
        else: m = tools.create_asset(name, F, unreal.Material, unreal.MaterialFactoryNew())
        for k, v in (('blend_mode', unreal.BlendMode.BLEND_TRANSLUCENT), ('translucency_lighting_mode', unreal.TranslucencyLightingMode.TLM_SURFACE_PER_PIXEL_LIGHTING), ('two_sided', False)): m.set_editor_property(k, v)
        nw, cv = X(unreal.MaterialExpressionVertexNormalWS, -900, 0), X(unreal.MaterialExpressionCameraVectorWS, -900, 100)
        see = code('float f = pow(1 - saturate(dot(normalize(N), normalize(C))), 3); return 0.27 + 0.62 * f;', ('N', 'C'), FL.CMOT_FLOAT1, 200); own = code('float3 n = normalize(N); float f = pow(1 - saturate(dot(n, normalize(C))), 3); float s = pow(saturate(dot(reflect(-normalize(C), n), normalize(float3(0.3, 0.4, 1)))), 40); return lerp(lerp(float3(0.07, 0.09, 0.1), float3(0.3, 0.35, 0.37), saturate(n.z * 0.5 + 0.5)), float3(0.55, 0.61, 0.65), f) + s * 0.8;', ('N', 'C'), FL.CMOT_FLOAT3, 0)
        for x in (see, own): mel.connect_material_expressions(nw, '', x, 'N'); mel.connect_material_expressions(cv, '', x, 'C')
        base = code('float f = pow(1 - saturate(dot(normalize(N), normalize(C))), 3); return lerp(float3(0.03, 0.04, 0.045), float3(0.5, 0.52, 0.53), saturate(f * 1.4));', ('N', 'C'), FL.CMOT_FLOAT3, -200); mel.connect_material_expressions(nw, '', base, 'N'); mel.connect_material_expressions(cv, '', base, 'C')      # (its rims take the light of what stands round, which a surface seen through does not mirror here)
        for v, p in ((0.05, P.MP_ROUGHNESS), (0.26, P.MP_SPECULAR)): r = X(unreal.MaterialExpressionConstant, -300, 400); r.set_editor_property('r', v); mel.connect_material_property(r, '', p)
        mel.connect_material_property(base, '', P.MP_BASE_COLOR); plainly(own); mel.connect_material_property(see, '', P.MP_OPACITY); mel.recompile_material(m); eal.save_loaded_asset(m)
        log('M_Lamp, M_Exit, M_Glow, M_Motes, M_Steam, M_Spray, M_WetDark, M_WetGloss, M_Water and MPC_Lamps built')
    n = 0
    for a in eas.get_all_level_actors():
        mat = a.get_actor_label().split('__')[1] if isinstance(a, unreal.StaticMeshActor) and a.get_actor_label().count('__') >= 2 else ''
        if mat == 'glow_paint': a.static_mesh_component.set_material(0, M[mat]); continue   # (v2.20.7: a rail, a stripe: it casts its shadow and is seen in the bounced light as any)
        if mat in M:
            c = a.static_mesh_component; c.set_material(0, M[mat]); c.set_editor_property('visible_in_ray_tracing', False); c.set_editor_property('affect_dynamic_indirect_lighting', False); c.set_editor_property('cast_shadow', False); n += 1
            if mat == 'glass': c.set_editor_property('disallow_nanite', True)
            if '_c_' in a.get_actor_label(): a.set_editor_property('tags', [t for t in a.get_editor_property('tags') if str(t) != 'glass'] + ['glass', a.get_actor_label().split('_c_')[1].split('_h')[0]])   # (v2.17.2: its circuit, for the plant)
    old = [a for a in eas.get_all_level_actors() if isinstance(a, unreal.RectLight)]
    for a in old: eas.destroy_actor(a)
    E = info['emitters']; CM = 100.0; ln = lambda v: math.sqrt(sum(x * x for x in v))
    for e in E:
        u, v = ue(e['u']), ue(e['v']); a = eas.spawn_actor_from_class(unreal.RectLight, v3(ue(e['c'])), unreal.MathLibrary.make_rot_from_xy(v3(ue(e['n'])), v3(u)))
        a.set_actor_label(f"Lamp {e['id']:03d} {e['circuit']}"); a.set_folder_path('Lamps'); a.set_editor_property('tags', ['exit' if 'X-2' in e['src'] else 'lamp', e['circuit']]); c = a.get_component_by_class(unreal.RectLightComponent)
        top = max(e['color'])
        for k, x in (('mobility', unreal.ComponentMobility.MOVABLE), ('intensity_units', unreal.LightUnits.LUMENS), ('intensity', float(e['lumens'])), ('source_width', 2 * ln(u)), ('source_height', 2 * ln(v)),
                     ('barn_door_angle', 88.0), ('barn_door_length', 0.0), ('attenuation_radius', 3000.0 if e['lumens'] > 1000 else 600.0), ('cast_shadows', True)): c.set_editor_property(k, x)
        c.set_light_color(unreal.LinearColor(*[x / top for x in e['color']], 1.0), True)
    log(f'lamps: {len(E)} lights placed (old ones {len(old)}), {n} pieces of tubes shine')

def build():
    world = ues.get_editor_world()
    if not world or world.get_name() != 'Site': log('level', MAP, 'loaded', les.load_level(MAP))
    site = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8')); ways = site['ways']
    old = [a for a in eas.get_all_level_actors() if isinstance(a, unreal.WTCWays)]
    for a in old: eas.destroy_actor(a)
    a = eas.spawn_actor_from_class(unreal.WTCWays, unreal.Vector(0, 0, 0))
    a.set_actor_label('Ways (ladders, steep stairs, the sounding metal)')
    a.set_editor_property('ladders', [struct(unreal.WTCLadder, name=l['name'], layer=l['layer'], hang=v2(l['hang']), wall=v2(l['wall']), bottom=float(l['bottom']),
                                             top=float(l['top']), foot=v2(l['foot']), head=v2(l['head']), rung=float(l['rung'])) for l in ways['ladders']])
    a.set_editor_property('climbs', [struct(unreal.WTCClimb, layer=c['layer'], min=v2(c['min']), max=v2(c['max']), axis=int(c['axis']), a=v2(c['a']), b=v2(c['b']),
                                            pace=float(c['pace'])) for c in ways['climbs']])
    a.set_editor_property('surfaces', [struct(unreal.WTCSurface, kind=s['kind'], layer=s['layer'], min=v3(s['min']), max=v3(s['max'])) for s in ways['surfaces']])
    a.set_editor_property('systems', [f"{s['name']}|{s['path']}" for s in site['systems']]); log(f"{len(site['systems'])} systems under the layers")
    got = [len(a.get_editor_property(k)) for k in ('ladders', 'climbs', 'surfaces')]
    log(f'old ways removed {len(old)}; placed: {got[0]} ladders, {got[1]} steep stairs, {got[2]} boxes round gratings and stairs')
    for l in a.get_editor_property('ladders'): log('  ladder', l.get_editor_property('name'), round(l.get_editor_property('bottom')), '->', round(l.get_editor_property('top')), 'cm')
    if got != [len(ways['ladders']), len(ways['climbs']), len(ways['surfaces'])]: raise RuntimeError(f'placed {got}, site.json has more')
    # v2.7.11: the benchmark's stops and the spawn
    info = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))
    # v2.15.15: the doors: each carries its pieces (put in the map, shut, by build_site.py), by its pivots' places and turns at the steps of its opening
    for o in [a for a in eas.get_all_level_actors() if isinstance(a, unreal.WTCDoor)]: eas.destroy_actor(o)
    piece = {a.get_actor_label(): a for a in eas.get_all_level_actors() if isinstance(a, unreal.WTCDoorPiece)}; D = []
    for i, d in enumerate(info.get('doors', [])):
        a = eas.spawn_actor_from_class(unreal.WTCDoor, v3(d['hinge'])); a.set_actor_label(f"Door {i:02d} ({d['label']})"); a.set_folder_path('Doors')
        for k, v in (('index', i), ('label', d['label']), ('layer', d['layer']), ('locked', d['locked']), ('closer', d['closer']), ('lift', bool(d.get('lift'))), ('rate', float(d.get('rate', 0.9))), ('reach', float(d['reach'])), ('lock_at', v3(d['lock']['at'] if d.get('lock') else (0, 0, 0))), ('lock_out', v3(d['lock']['out'] if d.get('lock') else (0, 0, 0))), ('lock_back', v3((d.get('lock') or {}).get('back') or (0, 0, 0))), ('bar', bool((d.get('lock') or {}).get('bar'))), ('latch', bool((d.get('lock') or {}).get('latch'))), ('start_keyed', bool(d.get('keyed'))),
                     ('valve_axis', v3(d['valve']['axis'] if d.get('valve') else (0, 0, 0))), ('turns', float(d['valve']['turns']) if d.get('valve') else 0.0), ('rest', float(d['valve'].get('rest', 0)) if d.get('valve') else 0.0), ('push', float(d['valve'].get('push', 0)) if d.get('valve') else 0.0),
                     ('start_open', bool(d.get('start'))), ('plant_id', (d.get('plant') or {}).get('id', 'None')), ('plant_kind', (d.get('plant') or {}).get('kind', 'None')), ('plant_system', (d.get('plant') or {}).get('system', '')),
                     ('movers', [struct(unreal.WTCDoorMover, pieces=[piece[n] for n in m['meshes']], at=[v3(p) for p in m['at']], yaw=[float(y) for y in m['yaw']], press=float(m.get('press', 0)), roll=float(m.get('roll', 0)), key=float(m.get('key', 0)), slide=v3(m.get('slide', (0, 0, 0))), car=bool(m.get('car')), cord=v3(m.get('cord', (0, 0, 0))), snap_axis=v3(m.get('snap', {}).get('axis', (0, 0, 0))), snap_drop=v3(m.get('snap', {}).get('drop', (0, 0, 0))), snap_turns=float(m.get('snap', {}).get('turns', 0)), snap_from=float(m.get('snap', {}).get('from', 0))) for m in d['movers']])): a.set_editor_property(k, v)
        for m in a.get_editor_property('movers'):
            for p in m.get_editor_property('pieces'): p.set_editor_property('door', a)
        D.append(a)
    for i, d in enumerate(info.get('doors', [])):
        if d['mate'] >= 0: D[i].set_editor_property('mate', D[d['mate']])
    log(f'doors: {len(D)}, {len(piece)} pieces on them and on the elevators')
    # v2.16.0: the elevators: their controls' and lamps' pieces, by the export's list
    for o in [a for a in eas.get_all_level_actors() if isinstance(a, unreal.WTCLift)]: eas.destroy_actor(o)
    for l in info.get('lifts', []):
        a = eas.spawn_actor_from_class(unreal.WTCLift, v3(l['controls'][0]['at'])); a.set_actor_label(l['name']); a.set_folder_path('Elevators'); names = sorted({p['glow'] for p in l['pieces'] if p['glow']})
        for k, v in (('label', l['name']), ('circuit', l['circuit']), ('fast', float(l.get('fast', 20))), ('power', l.get('power') or 'None'), ('half', float(l.get('half', 2.6))), ('lights', l.get('lights') or 'None'), ('oil_valve', l.get('oil') or 'None'), ('lower_valve', l.get('lower') or 'None'), ('pump_at', v3(l.get('pump') or (0, 0, 0))), ('car', [struct(unreal.WTCLiftPart, piece=piece[q['mesh']], a=float(q['a']), b=float(q['b']), z0=float(q['z0']), z1=float(q['z1'])) for q in l['car']]), ('doors', [D[i] for i in l['doors']]),
                     ('controls', [struct(unreal.WTCLiftControl, id=c['id'], label=c['label'], move=c['move'], at=v3(c['at']), out=v3(c['out']), r=float(c['r']), pieces=[piece[p['mesh']] for p in l['pieces'] if p['control'] == i], way=float(c['way']), far=float(c['far']), both=bool(c['both']), slide=v3(c['slide']), rides=c.get('rides', ''),
                                          pivot=v3(c['pivot']), axis=v3(c['axis']), swing=float(c['swing']), cord=[piece[n] for n in c['cord']], cord_a=v3(c['cord_a']), cord_b=v3(c['cord_b']), through=[v3(p) for p in c['through']]) for i, c in enumerate(l['controls'])]),
                     ('floors', [struct(unreal.WTCLiftFloor, name=f['n'], y=float(f['y']), stop=bool(f['stop'])) for f in l['floors']]),   # v2.19.13
                     ('landings', [struct(unreal.WTCLiftLanding, floor=int(q['floor']), doors=[D[i] for i in q['doors']]) for q in l.get('landings', [])]),   # v2.20.3
                     *([('weight', struct(unreal.WTCLiftWeight, body=[piece[n] for n in l['weight']['meshes']], under=[piece[n] for n in l['weight']['under']], over=[piece[n] for n in l['weight']['over']], **{k: float(l['weight'][k]) for k in ('low', 'foot', 'head', 'top')}))] if l.get('weight') else []),   # v2.20.18
                     ('spins', [struct(unreal.WTCLiftSpin, pieces=[piece[n] for n in q['meshes']], axis=v3(q['axis']), r=float(q['r']), up=bool(q.get('up'))) for q in l.get('spins', [])]),
                     ('glows', [struct(unreal.WTCLiftGlow, name=g, pieces=[piece[p['mesh']] for p in l['pieces'] if p['glow'] == g]) for g in names])): a.set_editor_property(k, v)
        log(f"elevator: {l['name']}, {len(l['controls'])} controls, {len(names)} kinds of lamps ({', '.join(names)}), {len(l['pieces'])} pieces")
    # v2.17.0: the plant: the valves and switches by name, the machines' turning parts, the air at the grilles, what feeds what
    for o in [a for a in eas.get_all_level_actors() if isinstance(a, unreal.WTCPlant)]: eas.destroy_actor(o)
    a = eas.spawn_actor_from_class(unreal.WTCPlant, unreal.Vector(0, 0, 0)); a.set_actor_label('Plant (valves, switches, machines, air)'); a.set_folder_path('Plant')
    a.set_editor_property('items', [D[i] for i, d in enumerate(info.get('doors', [])) if d.get('plant')])
    a.set_editor_property('rotors', [struct(unreal.WTCRotor, unit=r['unit'], pieces=[piece[m] for m in r['meshes']], at=v3(r['at']), axis=v3(r['axis']), rpm=float(r['rpm']), reach=float(r.get('reach', 60)), layer=r.get('layer', '')) for r in info.get('rotors', [])])
    a.set_editor_property('vents', [struct(unreal.WTCVent, unit=v['unit'], at=v3(v['at']), out=v3(v['out']), side=v3(v['side']), half=v2(v['half']), speed=float(v['speed']), layer=v.get('layer', ''), drain=v3(v.get('drain', (0, 0, 0)))) for v in info.get('vents', [])])
    a.set_editor_property('feeds', [struct(unreal.WTCFeed, load=f['to'], source=f['from']) for f in info.get('feeds', [])])
    a.set_editor_property('alarms', [struct(unreal.WTCAlarm, id=q['id'], unit=q['unit'], casing=bool(q['casing']), stops=q['stops'], cross=q['cross']) for q in info.get('alarms', [])])   # v2.17.3
    # v2.18.2: the gauges' pointers, what sounds, the pipes' net
    a.set_editor_property('needles', [struct(unreal.WTCNeedle, unit=q['unit'], reads=q['reads'], pieces=[piece[m] for m in q['meshes']], at=v3(q['at']), axis=v3(q['axis'])) for q in info.get('needles', [])])
    a.set_editor_property('sounders', [struct(unreal.WTCSounder, kind=q['kind'], of=q['of'], at=v3(q['at']), out=v3(q.get('out', (0, 0, 0))), layer=q.get('layer', ''), size=float(q.get('size', 0))) for q in info.get('sounders', [])]); net = info.get('net') or dict(joins=[], valves=[], sources=[], loads=[])
    a.set_editor_property('net_joins', [struct(unreal.WTCNetJoin, a=j[0], b=j[1]) for j in net['joins']] + [struct(unreal.WTCNetJoin, a=v[0], b=v[1], valve=v[2]) for v in net['valves']])
    # v2.19.1: what is heard along its length, and where the air is
    a.set_editor_property('lines', [struct(unreal.WTCLine, kind=q['kind'], unit=q['unit'], layer=q['layer'], size=float(q['size']), node=int(q.get('node', -1)), pts=[v3(p) for p in q['pts']]) for q in info.get('lines', [])])
    a.set_editor_property('zones', [struct(unreal.WTCZone, kind=q['kind'], min=v3(q['min']), max=v3(q['max'])) for q in info.get('zones', [])])
    a.set_editor_property('screens', [struct(unreal.WTCScreen, of=q['of'], own=q['own'], at=v3(q['at']), right=v3(q['right']), out=v3(q['out']), w=float(q['w']), h=float(q['h']), line=float(q['line']), layer=q.get('layer', '')) for q in info.get('screens', [])])   # v2.19.13
    a.set_editor_property('net_sources', net['sources']); a.set_editor_property('net_loads', [struct(unreal.WTCNetLoad, at=l[0], name=l[1]) for l in net['loads']])
    log(f"the plant: {len(a.get_editor_property('items'))} valves and switches, {len(a.get_editor_property('rotors'))} machines, {len(a.get_editor_property('vents'))} grilles, {len(a.get_editor_property('feeds'))} feeds")
    # v2.22.11: "Big Blue" (WTCBoard): its buttons and lights on its five leaves
    for o in [a for a in eas.get_all_level_actors() if isinstance(a, unreal.WTCBoard)]: eas.destroy_actor(o)
    for b in info.get('boards', []):
        L = [D[k] for k in b['leaves']]; mid = [sum(info['doors'][k]['hinge'][j] for k in b['leaves']) / len(L) for j in range(3)]; mid[2] += 120.0
        a = eas.spawn_actor_from_class(unreal.WTCBoard, v3(mid)); a.set_actor_label(f"{b['name']} (remote central control panel)"); a.set_folder_path('Plant')
        for k, v in (('label', b['name']), ('layer', b['layer']), ('feed', b['feed']), ('leaves', L), ('right', v3(b['right'])), ('out', v3(b['out'])), ('up_to', float(b['up'])),
                     ('kinds', [struct(unreal.WTCBoardKind, what=q['what'], push=bool(q['push']), shows=q['shows'], looks=[unreal.LinearColor(*c) for c in q['looks']], burns=[float(x) for r in q['burns'] for x in r], states=q['states']) for q in b['kinds']]),   # (v2.22.12: what each colour does: big_blue.ts MEANING)
                     ('items', [struct(unreal.WTCBoardItem, leaf=int(q['leaf']), kind=int(q['kind']), at=v3(q['at']), on=bool(q['on']), unit=q['unit'] or 'None', name=q['name'], where=q['where'], purges=q['purges']) for q in b['items']]),
                     ('parts', [struct(unreal.WTCBoardPart, kind=int(q['kind']), role=q['role'], off=v3(q['off']), half=v2(q['half']), pieces=[piece[m] for m in q['meshes']]) for q in b['parts']])): a.set_editor_property(k, v)
        log(f"{b['name']}: {len(b['items'])} controls and keys on {len(L)} leaves")
    # v2.20.15: the sprinkler heads, and the water on the floor
    for o in [a for a in eas.get_all_level_actors() if isinstance(a, unreal.WTCWater)]: eas.destroy_actor(o)
    a = eas.spawn_actor_from_class(unreal.WTCWater, unreal.Vector(0, 0, 0)); a.set_actor_label('Water (sprinkler heads, wet floors)'); a.set_folder_path('Plant')
    a.set_editor_property('heads', [struct(unreal.WTCHead, at=v3(h['at']), out=v3(h['out']), land=v3(h['land']), needs=h['needs'], label=h['label'], layer=h['layer'], pieces=[piece[m] for m in h['meshes']], roles=h['roles']) for h in info.get('heads', [])])
    a.set_editor_property('torch', [piece[m] for m in info['torch']['meshes']])
    q = info.get('water') or {}
    for k in ('drains', 'sumps', 'gates'): a.set_editor_property(k, [struct(unreal.WTCWaterPlace, unit=p['unit'] or 'None', at=v3(p['at']), size=float(p['size'])) for p in q.get(k, [])])
    a.set_editor_property('items', [struct(unreal.WTCItem, name=t['name'], kind=t['kind'], home=v3(t['home']), pieces=[piece[m] for m in t['meshes']], roles=t['roles'], marks={k: v3(v) for k, v in t['marks'].items()}, holds=float(t['holds']), reach=float(t['reach']), height=float(t['height']), layer=t['layer']) for t in info.get('items', [])]); log(f"{len(a.get_editor_property('items'))} things to take in hand, {len(a.get_editor_property('gates'))} doorways")
    log(f"sprinklers: {len(a.get_editor_property('heads'))} heads")
    olds = [a for a in eas.get_all_level_actors() if isinstance(a, unreal.WTCStops)]
    for o in olds: eas.destroy_actor(o)
    st = eas.spawn_actor_from_class(unreal.WTCStops, unreal.Vector(0, 0, 0))
    st.set_actor_label('Stops (the benchmark\'s, and the spawn)')
    st.set_editor_property('spawn', stop('spawn', info['spawn']))
    # v2.14.3: the player starts at the concourse's west entrance (build_site.py puts the start at `spawn`, B6: the benchmark's and the tests' place)
    s0 = stop('start', info['start']); q = s0.get_editor_property('eye')
    for ps in [a for a in eas.get_all_level_actors() if isinstance(a, unreal.PlayerStart)]:
        ps.set_actor_location(unreal.Vector(q.x, q.y, q.z - (5.4 - 5.9 / 2) * 30.48), False, False)
        ps.set_actor_rotation(s0.get_editor_property('look'), False); ps.set_actor_label("Player start (the concourse's west entrance)")
        log('the player starts at', [round(x) for x in (q.x, q.y, q.z)])
    st.set_editor_property('stops', [stop(s['name'], s) for s in info['stops']])
    n = len(st.get_editor_property('stops')); log(f'old stops removed {len(olds)}; placed: {n} stops and the spawn')
    for s in st.get_editor_property('stops'): log('  stop', s.get_editor_property('name'), [round(x) for x in (s.get_editor_property('eye').x, s.get_editor_property('eye').y, s.get_editor_property('eye').z)])
    if n != len(info['stops']): raise RuntimeError(f'placed {n} stops, site.json has {len(info["stops"])}')
    lamps(info)
    les.save_current_level()
    log('saved')

try: build()
except Exception: log('FAILED', traceback.format_exc()); raise
finally: LOGF.close()
