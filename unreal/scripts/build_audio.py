"""v2.7.9: the sounds and their volumes (/Game/Audio), built inside Unreal.  Run by build_site.py after the import, or alone
(python unreal/run.py audio: a minute).

  S_UI_Tick, S_UI_Click   the viewer's interface sounds (src/ui/synth.ts; wave files from tools/unreal/sounds.ts, unreal/import/sounds)
  Steps/S_Step_<kind>_<n> v2.7.10: the feet on metal, four takes each of grate, stair, plate, steel, rung (their echo baked in), class SC_Player
  SC_Interface, SC_Player, SC_Environment, SC_Building, SC_Experience
                          one sound class for each of the Audio tab's categories (the viewer's src/ui/settings.ts vol), under SC_Master;
                          every sound belongs to one.  The game sets their volumes through SM_Options (a sound mix, pushed once); the
                          Master slider is the audio device's own volume
Writes its log to unreal/import/build_audio_log.txt.
"""
import os, time, traceback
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
SOUNDS = {'ui_tick.wav': ('S_UI_Tick', 'Interface', AUDIO), 'ui_click.wav': ('S_UI_Click', 'Interface', AUDIO)}
for kind in ('grate', 'stair', 'plate', 'steel', 'rung'):   # v2.7.10
    for n in range(1, 5): SOUNDS[f'step_{kind}_{n}.wav'] = (f'S_Step_{kind}_{n}', 'Player', AUDIO + '/Steps')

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
    folder = os.path.join(IMPORT, 'sounds'); tasks = []
    for f, (name, _, where) in SOUNDS.items():
        t = unreal.AssetImportTask(); t.filename = os.path.join(folder, f); t.destination_path = where; t.destination_name = name
        t.automated = True; t.replace_existing = True; t.save = False; tasks.append(t)
    tools.import_asset_tasks(tasks)
    saved = [master, mix, *classes.values()]
    for f, (name, cat, where) in SOUNDS.items():
        w = eal.load_asset(f'{where}/{name}')
        if not isinstance(w, unreal.SoundWave): raise RuntimeError(f'{f} did not import as a sound wave: {w}')
        w.set_editor_property('sound_class_object', classes[cat]); saved.append(w)
        if not name.startswith('S_Step_') or name.endswith('_1'):
            log(f'{name}: {w.get_editor_property("duration") * 1000:.0f} ms, {w.get_editor_property("num_channels")} channel(s), class SC_{cat}')
    log(f'{len(SOUNDS)} sounds')
    for a in saved: eal.save_loaded_asset(a)
    log('saved')

try: build()
except Exception: log('FAILED', traceback.format_exc()); raise
finally: LOGF.close()
