"""v2.20.16, the last step of `python unreal/run.py figure` (in the editor, without a window; plugin GeometryScripting): the figure made of what tools/figure wrote into unreal/import/figure: /Game/Figure/SKM_Figure (four levels of
detail), its skeleton, materials and pictures, and its clips /Game/Figure/Clips/A_*.  WTCFigure.cpp poses it.
"""
import unreal, json, array, os, traceback
D = unreal.Paths.convert_relative_path_to_full(unreal.Paths.project_dir()) + '../import/figure/'; L = open(D + 'build_log.txt', 'w', encoding='utf-8'); G = '/Game/Figure'; ML = unreal.MaterialEditingLibrary; eal = unreal.EditorAssetLibrary; tools = unreal.AssetToolsHelpers.get_asset_tools()
def log(*a): s = ' '.join(str(x) for x in a); unreal.log('figure: ' + s); L.write(s + '\n'); L.flush()
def fresh(name, cls, factory, folder=G):
    p = f'{folder}/{name}'
    if eal.does_asset_exist(p): eal.delete_asset(p)
    return tools.create_asset(name, folder, cls, factory)
def picture(name, srgb=True, normal=False, file=None):
    t = unreal.AssetImportTask(); t.filename = D + (file or name) + '.png'; t.destination_path = G; t.destination_name = name; t.replace_existing = True; t.automated = True; t.save = False; tools.import_asset_tasks([t]); a = unreal.load_asset(f'{G}/{name}'); a.set_editor_property('srgb', srgb and not normal); a.set_editor_property('compression_settings', unreal.TextureCompressionSettings.TC_NORMALMAP if normal else unreal.TextureCompressionSettings.TC_DEFAULT if srgb else unreal.TextureCompressionSettings.TC_MASKS); return a
class Mat:
    """a material written in a few lines"""
    def __init__(s, name, **props):
        s.m = fresh(name, unreal.Material, unreal.MaterialFactoryNew()); s.n = 0; [s.m.set_editor_property(k, v) for k, v in {'used_with_skeletal_mesh': True, **props}.items()]
    @classmethod
    def on(c, m): s = c.__new__(c); s.m = m; s.n = 40; return s      # (one that is there already)
    def node(s, cls, **p): e = ML.create_material_expression(s.m, cls, -400 - 180 * (s.n % 6), 120 * s.n); s.n += 1; [e.set_editor_property(k, v) for k, v in p.items()]; return e
    def tex(s, t, uv=None, normal=False, mask=False):
        e = s.node(unreal.MaterialExpressionTextureSample, texture=t, sampler_type=unreal.MaterialSamplerType.SAMPLERTYPE_NORMAL if normal else unreal.MaterialSamplerType.SAMPLERTYPE_MASKS if mask else unreal.MaterialSamplerType.SAMPLERTYPE_COLOR)
        if uv: c = s.node(unreal.MaterialExpressionTextureCoordinate, u_tiling=uv, v_tiling=uv); ML.connect_material_expressions(c, '', e, 'UVs')
        return e
    def num(s, v): return s.node(unreal.MaterialExpressionConstant, r=v)
    def col(s, c): return s.node(unreal.MaterialExpressionConstant3Vector, constant=unreal.LinearColor(*c))
    def hlsl(s, code, size, **ins):
        e = s.node(unreal.MaterialExpressionCustom, code=code, output_type=getattr(unreal.CustomMaterialOutputType, f'CMOT_FLOAT{size}')); P = []
        for k in ins: i = unreal.CustomInput(); i.set_editor_property('input_name', k); P.append(i)
        e.set_editor_property('inputs', P); [ML.connect_material_expressions(v[0] if isinstance(v, tuple) else v, v[1] if isinstance(v, tuple) else '', e, k) for k, v in ins.items()]; return e
    def out(s, **w): [ML.connect_material_property(v[0] if isinstance(v, tuple) else v, v[1] if isinstance(v, tuple) else '', getattr(unreal.MaterialProperty, 'MP_' + k.upper())) for k, v in w.items()]; ML.recompile_material(s.m); return s.m
def lit(m):
    """v2.22.11 (the user: "cant see myself in mirrors when in first person"): how the body looks to a ray, in a mirror: Lumen keeps the lamps' light only on what stands still, so a moving body was black there.  The game tells it what light falls
    on it from six sides (UWTCSite::LightAt, lux); what it gives back of that, its colour times the light over pi, is its glow to rays alone (RayTracingQualitySwitch): the picture itself is lit by the lamps as ever"""
    P = unreal.MaterialProperty; b = ML.get_material_property_input_node(m, P.MP_BASE_COLOR); o = ML.get_material_property_input_node_output_name(m, P.MP_BASE_COLOR); q = Mat.on(m)
    if 'LightXP' in [str(x) for x in ML.get_vector_parameter_names(m)]: log('lit already:', m.get_name()); return
    six = {k: (q.node(unreal.MaterialExpressionVectorParameter, parameter_name='Light' + k, default_value=unreal.LinearColor(0, 0, 0, 1)), '') for k in ('XP', 'XN', 'YP', 'YN', 'ZP', 'ZN')}
    e = q.hlsl('float3 n = normalize(N), s = n * n; return C.rgb * ((n.x > 0 ? XP.rgb : XN.rgb) * s.x + (n.y > 0 ? YP.rgb : YN.rgb) * s.y + (n.z > 0 ? ZP.rgb : ZN.rgb) * s.z) * 0.318310;', 3, C=(b, o), N=q.node(unreal.MaterialExpressionPixelNormalWS), **six)
    w = q.node(unreal.MaterialExpressionRayTracingQualitySwitch); ok = [ML.connect_material_expressions(q.col((0, 0, 0)), '', w, 'Normal'), ML.connect_material_expressions(e, '', w, 'RayTraced'), ML.connect_material_property(w, '', P.MP_EMISSIVE_COLOR)]
    if not all(ok): raise RuntimeError(f'{m.get_name()}: its light for the mirrors was not connected: {ok}')
    ML.recompile_material(m); log('lit for the mirrors:', m.get_name())
def materials():
    M = {}; face, hands, rough, eye, hair, micro, weave, lash = picture('T_FigureFace'), picture('T_FigureHands'), picture('T_FigureFaceRough', False), picture('T_FigureEye'), picture('T_FigureHair', False), picture('T_FigureMicro', normal=True, file='tex/T_SkinMicroNormal'), picture('T_FigureWeave', normal=True), picture('T_FigureLash', False, file='tex/T_Eyelashes_S_Fine_Coverage')
    skin = {'shading_model': unreal.MaterialShadingModel.MSM_SUBSURFACE_PROFILE}; ao = lambda m: m.node(unreal.MaterialExpressionVertexColor)
    for k, t in (('skin', face), ('hands', hands)):
        m = Mat('M_Figure_' + k, **skin); n = m.hlsl('return normalize(float3(N.xy * 0.45, N.z));', 3, N=m.tex(micro, 24 if k == 'skin' else 30, normal=True)); m.out(base_color=m.hlsl('return C * lerp(1.0, V, 0.55);', 3, C=m.tex(t), V=(ao(m), 'R')), roughness=(m.tex(rough, mask=True), 'R') if k == 'skin' else m.num(0.55), specular=m.num(0.4), normal=n, opacity=m.num(0.8)); M[k] = m.m
    m = Mat('M_Figure_eye'); m.out(base_color=m.hlsl('return C * lerp(0.6, 1.0, V);', 3, C=m.tex(eye), V=(ao(m), 'R')), roughness=m.num(0.06), specular=m.num(0.6)); M['eye'] = m.m
    cut = {'blend_mode': unreal.BlendMode.BLEND_MASKED, 'two_sided': True, 'opacity_mask_clip_value': 0.33}
    m = Mat('M_Figure_lash', **cut); m.out(base_color=m.col((0.012, 0.009, 0.007)), roughness=m.num(0.7), opacity_mask=(m.tex(lash, mask=True), 'R')); M['lash'] = m.m
    m = Mat('M_Figure_hair', **cut, dither_opacity_mask=True); t = m.tex(hair, mask=True); m.out(base_color=m.hlsl('float3 dark = float3(0.0105, 0.0062, 0.0040), light = float3(0.062, 0.036, 0.021); return lerp(dark, light, saturate(pow(S, 1.5) * 1.25)) * lerp(0.55, 1.0, UV.y) * lerp(1.0, V, 0.5);', 3, S=(t, 'R'), UV=m.node(unreal.MaterialExpressionTextureCoordinate), V=(ao(m), 'R')), roughness=m.num(0.8), specular=m.num(0.05), opacity_mask=(t, 'A')); M['hair'] = m.m
    def cloth(name, colour, rough_, weave_uv=2.5, strength=0.5, spec=0.25, param=False):
        m = Mat('M_Figure_' + name, two_sided=True); c = m.node(unreal.MaterialExpressionVectorParameter, parameter_name='Colour', default_value=unreal.LinearColor(*colour)) if param else m.col(colour); w = m.tex(weave, weave_uv, normal=True)
        n = m.hlsl(f'return normalize(float3(N.xy * {strength}, N.z));', 3, N=w); b = m.hlsl('float3 c = lerp(C.rgb, dot(C.rgb, float3(0.3, 0.59, 0.11)).xxx, 0.16) + 0.006; return c * lerp(0.86, 1.04, saturate(N.x * 0.5 + 0.5)) * lerp(1.0, V, 0.5);', 3, C=c, N=w, V=(ao(m), 'R')); m.out(base_color=b, roughness=m.num(rough_), specular=m.num(spec), normal=n); M[name] = m.m
    cloth('shirt', (0.05, 0.09, 0.2, 1), 0.86, param=True); cloth('trousers', (0.026, 0.028, 0.034), 0.9, 2.0, 0.7); cloth('button', (0.62, 0.6, 0.55), 0.3, 0.1, 0.0, 0.5); cloth('leather', (0.014, 0.0105, 0.0085), 0.34, 1.1, 0.12, 0.5); cloth('sole', (0.012, 0.011, 0.010), 0.75, 0.4, 0.1)
    m = Mat('M_Figure_metal'); m.out(base_color=m.col((0.55, 0.54, 0.5)), roughness=m.num(0.32), metallic=m.num(1.0)); M['metal'] = m.m; [lit(x) for x in M.values()]; return M
def body(M):
    info = json.load(open(D + 'engine.json')); f = open(D + 'engine.bin', 'rb'); sk = f'{G}/SK_Figure'; BW, A = unreal.GeometryScript_BoneWeights, unreal.GeometryScript_AssetUtils; [eal.delete_asset(p) for p in (f'{G}/SKM_Figure', sk) if eal.does_asset_exist(p)]
    bones = eal.duplicate_asset('/MetaHumanCharacter/Female/Medium/NormalWeight/Body/metahuman_base_skel', sk); made = unreal.load_asset('/Game/FigureMake/MH_Body'); assert made, 'the first step has not run'; src, dm = unreal.DynamicMesh(), unreal.DynamicMesh(); lod = unreal.GeometryScriptMeshReadLOD(); A.copy_mesh_from_skeletal_mesh(made, src, unreal.GeometryScriptCopyMeshFromAssetOptions(), lod)
    read = lambda t, n: (lambda a: (a.fromfile(f, n), a)[1])(array.array(t)); W = []
    for k, s in enumerate(info['slots']):
        n, nt = s['points'], s['triangles']; V, N, U, T = read('f', 3 * n), read('f', 3 * n), read('f', 2 * n), read('i', 3 * nt); b = unreal.GeometryScriptSimpleMeshBuffers(); three = lambda a: [unreal.Vector(*a[i:i + 3]) for i in range(0, len(a), 3)]
        b.vertices = three(V); b.normals = three(N); b.uv0 = [unreal.Vector2D(*U[i:i + 2]) for i in range(0, len(U), 2)]; b.triangles = [unreal.IntVector(T[i], T[i + 1], T[i + 2]) for i in range(0, len(T), 3)]; unreal.GeometryScript_MeshEdits.append_buffers_to_mesh(dm, b, k); W += info['weights'][s['name']]
    n = unreal.GeometryScript_MeshQueries.get_vertex_count(dm); log('points', n, 'weights', len(W)); BW.copy_bones_from_mesh(src, dm); known = lambda q: {str(b.name): b.index for b in [x for x in (lambda r: r if isinstance(r, tuple) else (r,))(BW.get_all_bones_info(q)) if isinstance(x, unreal.Array)][0]}; log('bones', len(known(src)), len(known(dm))); BW.mesh_create_bone_weights(dm); ix = known(dm) or known(src); to = [ix[b] for b in info['bones']]
    for v, w in enumerate(W): BW.set_vertex_bone_weights(dm, v, [unreal.GeometryScriptBoneWeight(to[b], x) for b, x in w])
    # how open each point is to the air: in the folds, under the collar, under the arms a little darker
    try:
        B = unreal.GeometryScript_Bake; o = unreal.GeometryScriptBakeVertexOptions(); ao = B.make_bake_type_ambient_occlusion(48, 16.0, 120.0, 12.0) if hasattr(B, 'make_bake_type_ambient_occlusion') else None; src_o = unreal.GeometryScriptBakeSourceMeshOptions(); tg = unreal.GeometryScriptBakeTargetMeshOptions(); ch = unreal.GeometryScriptBakeOutputType(); ch.set_editor_property('output_mode', unreal.GeometryScriptBakeOutputMode.RGBA); ch.set_editor_property('rgba', ao); B.bake_vertex(dm, unreal.Transform(), tg, dm, unreal.Transform(), src_o, ch, o); log('its shadows baked')
    except Exception as e: log('no baked shadows:', e, [x for x in dir(unreal.GeometryScript_Bake) if 'bake' in x])
    o = unreal.GeometryScriptCreateNewSkeletalMeshAssetOptions(); o.set_editor_property('materials', {k['name']: M[k['name']] for k in info['slots']})
    for p in ('use_mesh_bone_proportions', 'enable_recompute_normals', 'enable_recompute_tangents'):
        try: o.set_editor_property(p, p != 'enable_recompute_normals'); log('  option', p)
        except Exception as e: log('  no option', p)
    r = unreal.GeometryScript_NewAssetUtils.create_new_skeletal_mesh_asset_from_mesh(dm, bones, f'{G}/SKM_Figure', o); m = [x for x in (r if isinstance(r, tuple) else (r,)) if isinstance(x, unreal.SkeletalMesh)][0]; unreal.WTCFigure.fit_skeleton(bones, m); se = unreal.get_editor_subsystem(unreal.SkeletalMeshEditorSubsystem); log('levels', se.regenerate_lod(m, 4, False, False), [se.get_num_verts(m, i) for i in range(se.get_lod_count(m))]); log('slots', [str(x.material_slot_name) for x in m.materials], m.get_bounds().box_extent)
    m.set_editor_property('post_process_anim_blueprint', None); return bones, m
def clips(bones):
    C = json.load(open(D + 'clips.json')); eal.make_directory(G + '/Clips')
    for n, c in C['clips'].items():
        F = unreal.AnimSequenceFactory(); F.set_editor_property('target_skeleton', bones); a = fresh('A_' + n, unreal.AnimSequence, F, G + '/Clips'); q = a.get_editor_property('controller') if not hasattr(a, 'get_controller') else a.get_controller(); m = len(c['pos']) - 1; q.open_bracket('figure', False); q.set_frame_rate(unreal.FrameRate(30, 1), False); q.set_number_of_frames(unreal.FrameNumber(m), False)
        for k, b in enumerate(C['bones']): q.add_bone_curve(b, False); q.set_bone_track_keys(b, [unreal.Vector(*x[k]) for x in c['pos']], [unreal.Quat(*x[k]) for x in c['rot']], [unreal.Vector(1, 1, 1)] * (m + 1), False)
        q.close_bracket(False); log(n, round(a.get_play_length(), 3), 's', m, 'frames')
try:
    only = os.environ.get('FIGURE_ONLY')
    if only == 'light': [lit(unreal.load_asset(p)) for p in eal.list_assets(G, recursive=False) if p.split('/')[-1].startswith('M_Figure_')]      # (v2.22.11: the materials as they are, their light for the mirrors added)
    elif only != 'clips': M = materials(); log('materials', len(M)); body(M); log('kept', eal.save_directory(G, False, True))      # (FIGURE_ONLY=clips: the body as it is)
    if only != 'light': clips(unreal.load_asset(f'{G}/SK_Figure'))
    eal.save_directory(G, False, True)
    # (/Game/FigureMake/MH_Body, the bones, stays for the next time: nothing of the game leans on it, so it is not cooked)
    reg = unreal.AssetRegistryHelpers.get_asset_registry(); out = set(); [out.update(str(d) for d in (reg.get_dependencies(p.split('.')[0], unreal.AssetRegistryDependencyOptions(include_soft_package_references=True, include_hard_package_references=True)) or [])) for p in eal.list_assets(G)]; log('leans on', sorted(d for d in out if not d.startswith(('/Game/Figure', '/Script')))); log('done')
except Exception: log('FAIL', traceback.format_exc())
L.close()
