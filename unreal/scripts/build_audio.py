"""v2.7.9: the sounds and their volumes (/Game/Audio), built inside Unreal.  Run by build_site.py after the import, or alone
(python unreal/run.py audio: a minute).

  S_*                     every sound in unreal/import/sounds/sounds.json (made in code: tools/unreal/sounds.ts); since v2.7.15 the
                          interface's two only; one no longer in the list is deleted here
  SC_Interface, SC_Player, SC_Environment, SC_Building, SC_Experience
                          one sound class for each of the Audio tab's categories (the viewer's src/ui/settings.ts vol), under SC_Master;
                          every sound belongs to one.  The game sets their volumes through SM_Options (a sound mix, pushed once); the
                          Master slider is the audio device's own volume
Writes its log to unreal/import/build_audio_log.txt.
"""
import json, os, time, traceback
import unreal

HERE = os.path.dirname(os.path.abspath(__file__))
IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import'))
LOGF = open(os.path.join(IMPORT, 'build_audio_log.txt'), 'w', encoding='utf-8'); T0 = time.time()
def log(*a):
    s = f'[{time.time() - T0:7.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOGF.write(s + '\n'); LOGF.flush()

AUDIO = '/Game/Audio'
tools = unreal.AssetToolsHelpers.get_asset_tools()
eal = unreal.EditorAssetLibrary
CATEGORIES = ['Interface', 'Player', 'Environment', 'Building', 'Experience']
# v2.7.14: the list tools/unreal/sounds.ts writes with the files: each one's name here, its folder, its category, whether it loops
SOUNDS = json.load(open(os.path.join(IMPORT, 'sounds', 'sounds.json'), encoding='utf-8'))

def fresh(name, cls, factory):
    """the asset, made if missing (v2.7.10: kept and set again if there: deleted assets stay in memory for the session, and one made again under
    the same name in it fails)"""
    path = f'{AUDIO}/{name}'
    if eal.does_asset_exist(path):
        a = eal.load_asset(path)
        if isinstance(a, cls): return a
        eal.delete_asset(path)
    a = tools.create_asset(name, AUDIO, cls, factory)
    if a is None: raise RuntimeError(f'{path} could not be made')
    return a

def build():
    if not eal.does_directory_exist(AUDIO): eal.make_directory(AUDIO)
    master = fresh('SC_Master', unreal.SoundClass, unreal.SoundClassFactory())
    classes = {}
    for c in CATEGORIES:
        sc = fresh(f'SC_{c}', unreal.SoundClass, unreal.SoundClassFactory())
        sc.set_editor_property('parent_class', master); classes[c] = sc
    master.set_editor_property('child_classes', list(classes.values()))
    log('sound classes: SC_Master over', ', '.join(f'SC_{c}' for c in CATEGORIES))
    mix = fresh('SM_Options', unreal.SoundMix, unreal.SoundMixFactory()); log('sound mix SM_Options')
    # what an older list left behind goes: its files, S_* under Content/Audio only (v2.7.15: Unreal's own delete_asset said yes and left them on disk, to be
    # cooked into the game)
    keep = {f"{e['folder']}/{e['name']}" for e in SOUNDS}; gone = 0
    top = os.path.join(unreal.Paths.convert_relative_path_to_full(unreal.Paths.project_content_dir()), 'Audio')
    for d, _, files in os.walk(top):
        at = os.path.relpath(d, top).replace(os.sep, '/'); at = '' if at == '.' else '/' + at
        for f in files:
            if f.startswith('S_') and f.endswith('.uasset') and f"{at}/{f[:-7]}" not in keep: os.remove(os.path.join(d, f)); gone += 1
    if gone: log(f'{gone} sounds no longer in the list deleted')
    folder = os.path.join(IMPORT, 'sounds'); tasks = []
    for e in SOUNDS:
        t = unreal.AssetImportTask(); t.filename = os.path.join(folder, e['file']); t.destination_path = AUDIO + e['folder']; t.destination_name = e['name']
        t.automated = True; t.replace_existing = True; t.save = False; tasks.append(t)
    tools.import_asset_tasks(tasks)
    saved = [master, mix, *classes.values()]; count = {}
    for e in SOUNDS:
        w = eal.load_asset(f"{AUDIO}{e['folder']}/{e['name']}")
        if not isinstance(w, unreal.SoundWave): raise RuntimeError(f"{e['file']} did not import as a sound wave: {w}")
        w.set_editor_property('sound_class_object', classes[e['category']])
        w.set_editor_property('looping', bool(e['loop']))
        if e['loop']: w.set_editor_property('virtualization_mode', unreal.VirtualizationMode.PLAY_WHEN_SILENT)   # (a loop turned down to nothing goes on)
        saved.append(w); count[e['category']] = count.get(e['category'], 0) + 1
        if e['loop'] or abs(w.get_editor_property('duration') - e['seconds']) > 0.02: log(f"{e['name']}: {w.get_editor_property('duration'):.2f} s ({e['seconds']:.2f} in the list), {w.get_editor_property('num_channels')} channel(s), class SC_{e['category']}")
    log(f'{len(SOUNDS)} sounds: ' + ', '.join(f'{n} {c}' for c, n in count.items()))
    for a in saved: eal.save_loaded_asset(a)
    log('saved')

try: build()
except Exception: log('FAILED', traceback.format_exc()); raise
finally: LOGF.close()
