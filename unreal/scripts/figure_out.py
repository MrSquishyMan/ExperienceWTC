"""v2.20.16, the first step of `python unreal/run.py figure` (in the editor, without a window; plugins MetaHumanCharacter, GeometryScripting, MoverExamples): what the figure is made from, out of the engine's own install into
unreal/import/figure (not committed): a man's body and head shaped by Epic's MetaHuman tool, the pictures its skin is painted by, and the walking, running, falling and crouching of Epic's mannequin, bone by bone.
"""
import unreal, json, array, os, traceback
OUT = unreal.Paths.convert_relative_path_to_full(unreal.Paths.project_dir()) + '../import/figure/'; os.makedirs(OUT + 'tex', exist_ok=True); L = open(OUT + 'out_log.txt', 'w', encoding='utf-8')
def log(*a): s = ' '.join(str(x) for x in a); unreal.log('figure: ' + s); L.write(s + '\n'); L.flush()
eal = unreal.EditorAssetLibrary; A, Q, BW, LI = unreal.GeometryScript_AssetUtils, unreal.GeometryScript_MeshQueries, unreal.GeometryScript_BoneWeights, unreal.GeometryScript_List; MAKE = '/Game/FigureMake'
# a man of 5'-10 1/2", ordinary build (ASSUMED: nobody's likeness)
MAN = {'Height': 179.0, 'Inseam': 82.0, 'Masculine/Feminine': -1.3, 'Muscularity': 0.25, 'Fat': -1.0}      # (the inseam: the tool's own is 73, legs too short for him)
def one(r, t): return [x for x in (r if isinstance(r, tuple) else (r,)) if isinstance(x, t)][0]
def seven(t): return [t.translation.x, t.translation.y, t.translation.z, t.rotation.x, t.rotation.y, t.rotation.z, t.rotation.w]
def mesh(path, name):
    dm = unreal.DynamicMesh(); lod = unreal.GeometryScriptMeshReadLOD(); lod.set_editor_property('lod_type', unreal.GeometryScriptLODType.RENDER_DATA); lod.set_editor_property('lod_index', 0); A.copy_mesh_from_skeletal_mesh(unreal.load_asset(path), dm, unreal.GeometryScriptCopyMeshFromAssetOptions(), lod); f = OUT + name + '_'
    V = one(LI.convert_vector_list_to_array(one(Q.get_all_vertex_positions(dm, False), unreal.GeometryScriptVectorList)), unreal.Array); a = array.array('f'); [a.extend((p.x, p.y, p.z)) for p in V]; a.tofile(open(f + 'pos.f32', 'wb'))
    T = one(LI.convert_triangle_list_to_array(one(Q.get_all_triangle_indices(dm, False), unreal.GeometryScriptTriangleList)), unreal.Array); a = array.array('i'); [a.extend((t.x, t.y, t.z)) for t in T]; a.tofile(open(f + 'tri.i32', 'wb')); uv, mt = array.array('f'), array.array('i')
    for t in range(len(T)): [uv.extend((q.x, q.y)) for q in Q.get_triangle_u_vs(dm, 0, t) if isinstance(q, unreal.Vector2D)]; r = unreal.GeometryScript_Materials.get_triangle_material_id(dm, t); mt.append([x for x in (r if isinstance(r, tuple) else (r,)) if type(x) is int][0])
    uv.tofile(open(f + 'uv.f32', 'wb')); mt.tofile(open(f + 'mat.i32', 'wb')); B = one(BW.get_all_bones_info(dm), unreal.Array); json.dump([{'index': b.index, 'name': str(b.name), 'parent_index': b.parent_index, 'local_transform': seven(b.local_transform), 'world_transform': seven(b.world_transform)} for b in B], open(f + 'bones.json', 'w'))
    with open(f + 'weights.txt', 'w') as W: [W.write(' '.join(f'{q.bone_index}:{q.weight:.4f}' for q in one(BW.get_vertex_bone_weights(dm, v), unreal.Array)) + '\n') for v in range(len(V))]
    log(name, len(V), 'points', len(T), 'triangles', len(B), 'bones')
def body():
    if eal.does_directory_exist(MAKE): eal.delete_directory(MAKE)
    ch = unreal.AssetToolsHelpers.get_asset_tools().create_asset('MH', MAKE, unreal.MetaHumanCharacter, unreal.new_object(unreal.MetaHumanCharacterFactoryNew)); sub = unreal.get_editor_subsystem(unreal.MetaHumanCharacterEditorSubsystem); assert sub.try_add_object_to_edit(ch); C = list(sub.get_body_constraints(ch))
    for c in C:
        if str(c.name) in MAN: c.is_active = True; c.target_measurement = MAN[str(c.name)]
    sub.set_body_constraints(ch, C); sub.commit_body_state(ch); log({str(c.name): round(c.target_measurement, 1) for c in sub.get_body_constraints(ch)}); g = unreal.MetaHumanGeometryExportParams(); g.project_path = MAKE; g.head_skeletal_mesh = True; g.body_skeletal_mesh = True; g.full_body_skeletal_mesh = False; g.overwrite_existing_assets = True
    unreal.MetaHumanCharacterExportBlueprintLibrary.export_geometry(ch, g); json.dump([[p.x, p.y, p.z] for p in sub.get_face_landmarks(ch)], open(OUT + 'landmarks.json', 'w')); [mesh(f'{MAKE}/{n}', n) for n in ('MH_Body', 'MH_Head')]
def pictures():
    D = '/MetaHumanCharacter/'; T = [D + 'Lookdev_UHM/Eye/Textures/T_EyeSclera_D', D + 'Lookdev_UHM/Eye/Textures/T_Iris001_01_D', D + 'Lookdev_UHM/Skin/Textures/T_SkinMicroNormal', D + 'Textures/T_MH_BentNormal_AO', D + 'Textures/Eyelashes/T_Eyelashes_S_Fine_Coverage'] + [D + f'Lookdev_UHM/Skin/Textures/T_SkinAccentRegions_00{k}' for k in (1, 2)] + [D + f'Lookdev_UHM/Skin/Textures/Skin_Regions/T_region_face_{k}' for k in 'AG']
    for p in T: t = unreal.AssetExportTask(); t.object = unreal.load_asset(p); t.filename = OUT + 'tex/' + p.split('/')[-1] + '.png'; t.automated = True; t.prompt = False; t.replace_identical = True; t.exporter = unreal.TextureExporterPNG(); log(p.split('/')[-1], unreal.Exporter.run_asset_export_task(t))
def moves(bones):
    M, X = '/Game/Characters/Mannequins/Anims/Unarmed/', '/MoverExamples/Characters/Mannequins/Animations/Manny/MM_Unarmed_Crouch_'; unreal.AssetRegistryHelpers.get_asset_registry().scan_paths_synchronous(['/Game/Characters'], True); C = {'Idle': M + 'MM_Idle', 'Fall': M + 'Jump/MM_Fall_Loop', 'Crouch': X + 'Idle'}
    for k, a, b in (('F', 'Fwd', 'Fwd'), ('B', 'Bwd', 'Bwd'), ('L', 'Left', 'Left'), ('R', 'Right', 'Right')): C[f'Walk_{k}'] = M + f'Walk/MF_Unarmed_Walk_{a}'; C[f'Jog_{k}'] = M + f'Jog/MF_Unarmed_Jog_{a}'; C[f'Sneak_{k}'] = X + f'Walk_{b}'
    ref = unreal.load_asset('/Game/Characters/Mannequins/Meshes/SK_Mannequin').get_reference_pose(); W, O = unreal.AnimPoseSpaces.WORLD, unreal.AnimPoseEvaluationOptions(); O.set_editor_property('evaluation_type', unreal.AnimDataEvalType.RAW); out = {'bones': bones, 'ref': [seven(ref.get_ref_bone_pose(b, W)) for b in bones], 'clips': {}}
    for n, p in C.items():
        a = unreal.load_asset(p); T = a.get_play_length(); m = max(2, round(T * 30)); F = []
        for k in range(m + 1): q = unreal.AnimPoseExtensions.get_anim_pose_at_time(a, min(T, T * k / m), O); F.append([[round(v, 5) for v in seven(q.get_bone_pose(b, W))] for b in bones])
        out['clips'][n] = {'length': T, 'frames': F}; log(n, round(T, 3), 's', m + 1, 'frames')
    json.dump(out, open(OUT + 'moves.json', 'w'))
try:
    B = json.load(open(OUT + 'wanted_bones.json')); body(); pictures(); moves(B)
    [eal.delete_asset(f'{MAKE}/{n}') for n in ('MH', 'MH_Head')]      # (MH_Body stays for its bones: build_figure.py)
    log('kept', eal.save_asset(f'{MAKE}/MH_Body', False)); log('done')
except Exception: log('FAIL', traceback.format_exc())
L.close()
