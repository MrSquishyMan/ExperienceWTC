"""v2.13.9: the finished map held against the export, block by block.  Run by build_site.py at its end (every block or only the changed ones), or
alone (python unreal/run.py check: a minute).  From unreal/import/plan.json (unreal/blocks.py): every block is there once, nothing else is, each lies
where the export has it (its box to 0.5 cm), wears its material, has its Nanite mesh and is walked on by its own triangles.  What it finds of each block goes to
unreal/import/check.json, so that two builds can be compared.  Its log: unreal/import/check_site_log.txt.
"""
import json, os, time
import unreal

HERE = os.path.dirname(os.path.abspath(__file__))
IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import'))
LOGF = open(os.path.join(IMPORT, 'check_site_log.txt'), 'w', encoding='utf-8'); T0 = time.time()
def log(*a):
    s = f'[{time.time() - T0:7.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOGF.write(s + '\n'); LOGF.flush()

MAP, FOLDER = '/Game/Maps/Site', '/Game/Site/site/StaticMeshes'
eas = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
les = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
ues = unreal.get_editor_subsystem(unreal.UnrealEditorSubsystem)
sms = unreal.get_editor_subsystem(unreal.StaticMeshEditorSubsystem)

def check():
    world = ues.get_editor_world()
    if not world or world.get_name() != 'Site': log('level', MAP, 'loaded', les.load_level(MAP))
    B = json.load(open(os.path.join(IMPORT, 'plan.json'), encoding='utf-8'))['blocks']; info = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))
    M = json.load(open(os.path.join(IMPORT, 'axis_map.json'), encoding='utf-8'))['axis_map']
    ue = lambda v: [sum(v[i] * M[i][j] for i in range(3)) for j in range(3)]
    bad, found, seen = [], {}, {}
    assets = {p.split('.')[-1] for p in unreal.EditorAssetLibrary.list_assets(FOLDER, recursive=True, include_folder=False)}
    for n in sorted(assets - set(B)): bad.append(f'{n}: a mesh the export has not got')
    for n in sorted(set(B) - assets): bad.append(f'{n}: no mesh')
    for a in eas.get_all_level_actors():
        c = a.get_component_by_class(unreal.StaticMeshComponent) if isinstance(a, (unreal.StaticMeshActor, unreal.WTCCover, unreal.WTCDoorPiece)) else None
        if c is None: continue
        m, label = c.get_editor_property('static_mesh'), a.get_actor_label(); name = m.get_name() if m else None
        if name != label or name in seen or name not in B: bad.append(f'{label}: an actor with the mesh {name}' + (', twice' if name in seen else '')); continue
        seen[name] = a; b = B[name]; o = a.get_actor_location(); at = ue(b.get('at', [0, 0, 0])); box = m.get_bounding_box()
        lo, hi = ue(b['min']), ue(b['max']); lo, hi = [min(p, q) for p, q in zip(lo, hi)], [max(p, q) for p, q in zip(lo, hi)]
        far = max(abs(p - q) for p, q in zip([box.min.x, box.min.y, box.min.z, box.max.x, box.max.y, box.max.z, o.x, o.y, o.z], [*lo, *hi, *at]))
        if far > (0.5 if max(map(abs, lo + hi)) < 1e6 else 200): bad.append(f'{name}: {far:.2f} cm from its place')
        if 'yaw' in b and abs((a.get_actor_rotation().yaw - b['yaw'] + 180) % 360 - 180) > 0.05: bad.append(f"{name}: turned {a.get_actor_rotation().yaw:.2f}, not {b['yaw']:.2f}")
        mat = m.get_material(0); path = mat.get_path_name().split('.')[0] if mat else None
        want = f"/Game/Materials/MI_{b['mat']}" if info['materials'].get(b['mat'], {}).get('scanned') else f"/Game/Site/site/Materials/{b['mat']}"
        if path != want: bad.append(f'{name}: the material {path}, not {want}')
        nan = m.get_num_nanite_triangles() if m.has_valid_nanite_data() else 0; col = str(sms.get_collision_complexity(m))
        if not nan: bad.append(f'{name}: no Nanite mesh')
        kind = (name.split('__') + ['', ''])[3]; flat = 'flat' in kind; bolt = 'bolt' in kind or flat   # (v2.18.5: `flat`: painted words, as a bolt, and without a shadow)  # v2.14.2: bolts and studs: no rays, no collision, drawn to 300 ft
        ink = b['mat'].startswith('ink_')   # (v2.20.6: painted words, those on moving pieces too)
        if (flat or ink) and c.get_editor_property('cast_shadow'): bad.append(f'{name}: painted words throw a shadow')
        if ('SIMPLE_AS_COMPLEX' if bolt else 'COMPLEX_AS_SIMPLE') not in col: bad.append(f'{name}: collision {col}')
        if (bolt or ink or b['mat'] in ('lamp', 'lamp_lens', 'lamp_lens_m', 'lamp_lens_e', 'exit_red', 'lamp_green', 'lamp_white', 'glass')) == c.get_editor_property('visible_in_ray_tracing') or bolt != (c.get_editor_property('ld_max_draw_distance') > 0): bad.append(f'{name}: rays or drawing distance not as for {"a bolt" if bolt else "the rest"}')
        bs, ns = sms.get_lod_build_settings(m, 0), sms.get_nanite_settings(m)
        found[name] = {'nanite': nan, 'tris': m.get_num_triangles(0), 'verts': sms.get_number_verts(m, 0), 'box': [round(v, 2) for v in (box.min.x, box.min.y, box.min.z, box.max.x, box.max.y, box.max.z)],
                       'at': [round(v, 2) for v in (o.x, o.y, o.z)], 'mat': path, 'class': a.get_class().get_name(), 'folder': str(a.get_folder_path()),
                       'uv32': bs.get_editor_property('use_full_precision_u_vs'), 'fallback': [str(ns.get_editor_property('fallback_target')), ns.get_editor_property('fallback_relative_error')]}
    # v2.15.15: the doors: each there once, carrying its own pieces
    D = {d.get_editor_property('index'): d for d in eas.get_all_level_actors() if isinstance(d, unreal.WTCDoor)}
    if sorted(D) != list(range(len(info.get('doors', [])))): bad.append(f"doors {sorted(D)}, the export has {len(info.get('doors', []))}")
    for i, d in enumerate(info.get('doors', [])):
        if i not in D: continue
        got = [[p.get_actor_label() if p else None for p in m.get_editor_property('pieces')] for m in D[i].get_editor_property('movers')]
        if got != [m['meshes'] for m in d['movers']]: bad.append(f"door {i} ({d['label']}): its pieces {got}")
    log(f'{len(D)} doors with their pieces')
    for n in sorted(set(B) - set(seen)):
        if not n.startswith('axisprobe_'): bad.append(f'{n}: not in the map')
    json.dump({'blocks': found, 'bad': bad}, open(os.path.join(IMPORT, 'check.json'), 'w', encoding='utf-8'), indent=0)
    for b in bad[:40]: log('FAIL', b)
    log(f'{len(found)} blocks in the map, {sum(f["tris"] for f in found.values()) / 1e6:.2f} M triangles: ' + (f'{len(bad)} FAULTS' if bad else 'each once, in its place, with its material, Nanite and collision'))
    if bad: raise RuntimeError(f'{len(bad)} faults: check_site_log.txt')

try: check()
finally: LOGF.close()
