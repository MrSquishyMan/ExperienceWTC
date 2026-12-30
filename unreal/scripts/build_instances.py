"""v2.20.18: the instances of M_Scan for scanned materials that are new, or whose numbers changed, since the last build (unreal/blocks.py `additions`), made or set before a partial build imports the blocks that wear them; until then a new
color of glazed tile had every block built again, 45 minutes.  Run by `python unreal/run.py build`; their names stand in unreal/import/plan.json.  **The same settings as in build_site.py `scan_material`: change both.**
Writes its log to unreal/import/build_instances_log.txt.
"""
import json, os, time, traceback
import unreal

HERE = os.path.dirname(os.path.abspath(__file__)); IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import')); TEXTURES, MATERIALS = '/Game/Textures', '/Game/Materials'
LOGF = open(os.path.join(IMPORT, 'build_instances_log.txt'), 'w', encoding='utf-8'); T0 = time.time()
def log(*a): s = f'[{time.time() - T0:7.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOGF.write(s + '\n'); LOGF.flush()
eal, mel, tools = unreal.EditorAssetLibrary, unreal.MaterialEditingLibrary, unreal.AssetToolsHelpers.get_asset_tools()
try:
    info = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))['materials']; names = json.load(open(os.path.join(IMPORT, 'plan.json'), encoding='utf-8')).get('instances', []); m = eal.load_asset(f'{MATERIALS}/M_Scan')
    tex = lambda n: eal.load_asset(f'{TEXTURES}/T_{n}') or (_ for _ in ()).throw(RuntimeError(f'no texture T_{n}: a new scan wants a full build'))
    for name in names:
        sc = info[name]['scanned']; path = f'{MATERIALS}/MI_{name}'; mi = eal.load_asset(path) if eal.does_asset_exist(path) else tools.create_asset(f'MI_{name}', MATERIALS, unreal.MaterialInstanceConstant, unreal.MaterialInstanceConstantFactoryNew())
        mel.set_material_instance_parent(mi, m)
        for k, suffix in (('Albedo', 'a'), ('Normal', 'n'), ('AORough', 'd')):
            own = sc['scan'] if suffix == 'a' else sc.get('relief', sc['scan'])
            mel.set_material_instance_texture_parameter_value(mi, k, tex(f'{own}_{suffix}')); mel.set_material_instance_texture_parameter_value(mi, k + '2', tex(f"{sc.get('scan2', own)}_{suffix}"))
        lo_hi = sc.get('rough') or [0.0, 1.0]
        for k, v in (('TileMetres', sc['tile']), ('Bump', sc.get('bump', 1.0)), ('RoughLo', lo_hi[0]), ('RoughHi', lo_hi[1]), ('Specular', 0.5 * sc.get('spec', 1.0)),
                     ('MaskGain', sc.get('gain', 3.0)), ('MaskBias', sc.get('bias', 0.5)), ('MaskNear', sc.get('near', 0.0)), ('MacroStrength', sc.get('macro', 0.5))): mel.set_material_instance_scalar_parameter_value(mi, k, float(v))
        t = sc.get('tint') or [1, 1, 1]; mel.set_material_instance_vector_parameter_value(mi, 'Tint', unreal.LinearColor(t[0], t[1], t[2], 1)); mel.update_material_instance(mi)
        if not eal.save_asset(path, only_if_is_dirty=False): raise RuntimeError(f'{path} not saved')
        log(f'MI_{name}', 'tint', [round(v, 3) for v in t], 'tile', sc['tile'])
    log('done')
except Exception: log('FAILED', traceback.format_exc()); raise
finally: LOGF.close()
